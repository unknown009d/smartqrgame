'use strict';
// The time of day: where the sun really stands over the campus, and the colours of sky, light and shade that go with it.
// It follows the campus's clock, whatever the device it's opened on says; the menu, or ?time=17:30 in the address, picks another time.
const Sky = {
  LAT: 23.8755, LON: 91.3554, ZONE: 5.5, AHEAD: -36, // [AHEAD]: where 'ahead' on the drawing points, in degrees from north
  pick: 'now', began: 0, pickAt: 0, from: 0, // [began]: 'midnight' starts at ten to three and runs on, twenty seconds to the minute; [pickAt]: when a fixed HH:MM started running
  since: -1e9, SWEEP: 3200, still: false, kept: null, keptAt: -1e9, override: null,

  off: 0, // [off]: how far this device's clock is behind the server's, in milliseconds
  ms() { return Date.now() + this.off; },
  /** Date and time on the campus now, to be read like any local date. */
  today() { const d = new Date(this.ms() + this.ZONE * 36e5); return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), d.getUTCHours(), d.getUTCMinutes(), d.getUTCSeconds()); },
  /** Every answer of a server says what time it is there. Without one, this device's clock has to do. */
  async set() { try { const from = Date.now(), q = await fetch(location.pathname, {method: 'HEAD', cache: 'no-store'}), t = Date.parse(q.headers.get('date')), to = Date.now(); if (t && to - from < 4000) { const off = t + 500 - (from + to) / 2, next = abs(off) > 2000 ? off : 0; if (next !== this.off) { this.off = next; this.keptAt = -1e9; } } } catch {} },
  minutes() { const d = this.today(); return d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60; },
  /** Which minute of the day a choice stands for. Morning and evening move with the seasons. */
  goal(p) {
    const tick = () => max(0, performance.now() - this.pickAt) / 6e4;
    if (/^\d{1,2}:\d\d$/.test(p)) { const [h, m] = p.split(':').map(Number); return (h * 60 + m + tick()) % 1440; }
    if (p === 'story') return Trap.clock; if (p === 'midnight') return min(212, 170 + max(0, performance.now() - this.began - this.SWEEP) / 2e4); if (p === 'night') return (21 * 60 + tick()) % 1440; if (p === 'noon') return (12 * 60 + 15 + tick()) % 1440;
    const morning = p === 'morning', up = morning ? 11 : 5; if (!morning && p !== 'evening') return this.minutes();
    for (let i = 0; i < 720; i += 2) { const m = morning ? 240 + i : 1200 - i; if (this.sun(m).up > up) return (m + tick()) % 1440; } return ((morning ? 450 : 990) + tick()) % 1440;
  },
  /** Minute of the day shown now. After another choice the time runs there in a few seconds. */
  shown() { const k = min(1, (performance.now() - this.since) / this.SWEEP), to = this.goal(this.pick); return k < 1 ? (this.from + ((to - this.from + 1440) % 1440) * sm(k)) % 1440 : to; },
  date() { const d = this.today(); if (this.pick === 'now' && performance.now() - this.since > this.SWEEP) return d; const m = this.shown(); d.setHours(0, floor(m), floor(m % 1 * 60), 0); return d; },
  /** After midnight (00:00–04:59) or during the haunt/dawn: all campus electronics lose power; only the player's phone works. */
  powerOff() {
    return (typeof Haunt !== 'undefined' && (Haunt.on || Haunt.k > .1))
      || (typeof Dawn !== 'undefined' && Dawn.on)
      || this.shown() < 300;
  },
  /** What the power cut does to the light. [cut]: how far the lamps are gone, [hand]: the phone's light. The haunted hours have a darkness of their own (haunt.js) and take over from here. */
  cut: 0, hand: 0, gone_: null,
  power(dt, hand) {
    const off = Own.on && !(typeof Endings !== 'undefined' && Endings.on && Endings.id !== 'willing') && this.powerOff(), calm = Haunt.calm;
    if (this.gone_ === null) this.cut = +off; // whoever comes in later finds it dark already
    else if (this.gone_ !== off && off && !Haunt.on && !App.quietly) Night.click?.();
    if (this.gone_ !== off) { this.gone_ = off; this.fell = 0; } this.fell = (this.fell || 0) + dt;
    const k = this.fell, to = !off ? 0 : calm ? sm(k / 1.2) : k < .07 || k > .16 && k < .24 ? .55 : k < .5 ? .85 : 1; // the lamps catch once more, then they're gone
    this.cut = off ? max(to, this.cut > .99 ? 1 : 0) : max(0, this.cut - dt / (calm ? 1.2 : .4)); this.hand += ((off ? hand : 0) - this.hand) * min(1, dt * 8);
  },
  /** Dark because the power is gone, and nothing else. */
  get dark() { return this.cut > .5 && !Haunt.on; },
  choose(p, quick, save = true) { const at = this.shown(), now = performance.now(); this.pick = p; this.from = at; this.since = quick || matchMedia('(prefers-reduced-motion:reduce)').matches ? -1e9 : now; this.keptAt = -1e9; this.began = this.pickAt = now; if (save && /^(now|morning|noon|evening|night|midnight)$/.test(p)) try { const v = p === 'midnight' ? 'now' : p; localStorage.setItem('time-of-day', v); if (v === 'now') localStorage.removeItem('time-of-day-at'); else localStorage.setItem('time-of-day-at', String(Date.now())); } catch {} },
  /** Height of the sun and where it stands (from north, clockwise), in degrees, at a minute of today by the campus's clock. */
  sun(m) {
    const t = this.today(), d = (Date.UTC(t.getFullYear(), t.getMonth(), t.getDate()) - Date.UTC(2000, 0, 1, 12)) / 864e5 + (m / 60 - this.ZONE) / 24, g = (357.529 + .98560028 * d) * RAD, l = (280.459 + .98564736 * d + 1.915 * sin(g) + .02 * sin(2 * g)) * RAD, e = 23.439 * RAD;
    const ra = atan2(cos(e) * sin(l), cos(l)), dec = Math.asin(sin(e) * sin(l)), h = (280.4606 + 360.9856473 * d + this.LON) * RAD - ra, la = this.LAT * RAD;
    return {up: Math.asin(sin(la) * sin(dec) + cos(la) * cos(dec) * cos(h)) / RAD, at: atan2(-sin(h), Math.tan(dec) * cos(la) - sin(la) * cos(h)) / RAD};
  },
  //        far, far by the sun, overhead, overhead by the sun, glow around it, its light, shade from below, from above, clouds' shade, clouds' light
  KEYS: [
    [-17, [.085, .135, .225], [.10, .15, .24], [.022, .045, .12], [.03, .055, .14], [0, 0, 0], [.17, .24, .37], [.16, .21, .30], [.22, .29, .43], [.05, .08, .16], [.13, .18, .29]],
    [-9, [.15, .20, .32], [.33, .27, .34], [.05, .08, .19], [.08, .11, .23], [.05, .02, .02], [0, 0, 0], [.16, .20, .28], [.22, .28, .41], [.09, .12, .21], [.19, .21, .32]],
    [-3, [.42, .42, .54], [.93, .52, .35], [.14, .21, .38], [.28, .28, .44], [.18, .09, .05], [0, 0, 0], [.26, .28, .35], [.36, .39, .52], [.28, .27, .39], [.76, .45, .42]],
    [3, [.62, .61, .66], [1, .70, .44], [.25, .36, .56], [.47, .48, .60], [.36, .21, .10], [1.02, .56, .27], [.36, .37, .42], [.52, .54, .62], [.56, .48, .55], [1, .74, .55]],
    [12, [.71, .76, .80], [1, .90, .74], [.27, .45, .66], [.44, .58, .74], [.25, .20, .11], [1.10, .83, .52], [.42, .43, .45], [.64, .68, .73], [.66, .67, .73], [1, .94, .84]],
    [25, [.70, .79, .86], [.97, .95, .89], [.27, .46, .67], [.42, .60, .77], [.18, .156, .108], [1.05, .90, .66], [.44, .45, .45], [.70, .73, .75], [.66, .72, .78], [1, .99, .96]],
  ],
  /** The small campus of the start page has a softer day of its own. */
  SOFT: [[.47, .65, .67], [1, .80, .56], [.17, .34, .43], [.36, .53, .58], [.385, .224, .098], [1.45, .94, .55], [.29, .40, .46], [.54, .70, .74], [.66, .72, .78], [1, .99, .96]],
  mixed(up, soft) {
    const K = this.KEYS.map((k, i) => soft && i > 3 ? [k[0], ...this.SOFT] : k); let i = 0; while (i < K.length - 2 && up > K[i + 1][0]) i++; const a = K[i], b = K[i + 1], t = sm(cl((up - a[0]) / (b[0] - a[0])));
    return new Float32Array(a.slice(1).flatMap((c, j) => c.map((q, n) => mix(q, b[j + 1][n], t))));
  },
  /** All there is to know for drawing. [still]: the light one builds in, always the same clear day. */
  now(still = this.still) { return this.override && !still ? this.override : still ? this.day ??= this.made(25, null) : Weather.over(this.bare()); },
  bare() {
    if (this.override) return this.override;
    const t = performance.now(); if (this.kept && t - this.keptAt < (t - this.since < this.SWEEP + 200 ? 0 : 4000)) return this.kept;
    const s = this.sun(this.shown()); this.keptAt = t; return this.kept = this.made(s.up, s.at, this.shown());
  },
  made(up, at, m = 720) {
    const unit = d => { const l = hypot(...d); return d.map(q => q / l); }, to = (h, a) => { const b = (a - this.AHEAD) * RAD; return [sin(b) * cos(h * RAD), sin(h * RAD), -cos(b) * cos(h * RAD)]; };
    const orb = at === null ? unit(SUN) : to(up, at), moon = up < -8.5, sun = at === null ? orb : moon ? to(48, at + 150) : to(max(up, 5), at), day = cl((up + 6) / 14), lamps = cl((5 - up) / 7);
    return {orb, sun, up, K: this.mixed(up), S: this.mixed(up, true), f: [sm(day), sm(lamps), cl((-6 - up) / 8), moon ? 1 : 0], mist: 1 + (m < 660 ? 1.6 * cl(1 - abs(up - 5) / 11) : 0) + .35 * sm(lamps), cover: at === null ? 0 : .035 * sin(m / 97 + this.today().getDate() * 2.4)};
  },
  /** Hands it to a program on the graphics card. */
  give(gl, u, q, soft, time = 0) { gl.uniform3fv(u.sun, q.sun); gl.uniform3fv(u.orb, q.orb); gl.uniform3fv(u.SK, soft ? q.S : q.K); if (u.hour) gl.uniform4fv(u.hour, q.f); if (u.drift) gl.uniform2f(u.drift, time, q.cover); if (u.wx) gl.uniform4fv(u.wx, q.wx ?? [0, 0, 0, 0]); if (u.snow) gl.uniform2fv(u.snow, q.wx ? Weather.snow : [0, 0]); if (typeof Haunt !== 'undefined') Haunt.give(gl, u); },
};
{ let p = null, at = 0; try { p = localStorage.getItem('time-of-day'); at = +localStorage.getItem('time-of-day-at') || 0; if (p && !/^(now|morning|noon|evening|night)$/.test(p)) { localStorage.removeItem('time-of-day'); localStorage.removeItem('time-of-day-at'); p = null; at = 0; } } catch {} const q = new URLSearchParams(location.search).get('time'); if (q && /^(now|morning|noon|evening|night|midnight|\d{1,2}:\d\d)$/.test(q)) { Sky.pick = q; Sky.pickAt = Sky.began = performance.now(); } else if (p) { Sky.pick = p; Sky.began = performance.now(); Sky.pickAt = p !== 'now' && at > 0 ? Sky.began - max(0, Date.now() - at) : Sky.began; } }
if (location.protocol !== 'file:') { Sky.set(); document.addEventListener('visibilitychange', () => { if (!document.hidden) Sky.set(); }); }
/** The night the chair is filled: always the one after today. Whatever is written or said about it, and about the years before, takes its dates from here. */
const Eve = (() => {
  const a = Sky.today(), b = new Date(a.getFullYear(), a.getMonth(), a.getDate() + 1), two = n => String(n).padStart(2, '0'), M = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const nth = n => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th'), m = M[a.getMonth()], md = `${two(a.getMonth() + 1)}-${two(a.getDate())}`;
  return {eve: nth(a.getDate()), day: nth(b.getDate()), eveLong: `${a.getDate()} ${m}`, eveShort: `${a.getDate()} ${m.slice(0, 3)}`, month: m, dayMonth: M[b.getMonth()], md, year: b.getFullYear(), iso: `${a.getFullYear()}-${md}`, file: `${two(b.getDate())}/${two(b.getMonth() + 1)}/${b.getFullYear()}`, weekday: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][b.getDay()]};
})();
/** Times as everybody says them: '17:34' → '5:34 PM'. */
const h12 = s => String(s ?? '').replace(/\b([01]\d|2[0-3]):([0-5]\d)\b/g, (_, h, m) => `${h % 12 || 12}:${m} ${h < 12 ? 'AM' : 'PM'}`);
