'use strict';
// The bus: at some minute between a quarter to ten and ten it comes round the bend, stops before the gate and lets a few people out;
// at six it takes them home again. And whoever has had enough of that day may go home too (Home).
const Bus = {
  // It keeps to the left of the road (campus.js, Road), which is the gate's side
LANE: 1.9, STOP: 1.5, L: 8.6, W: 2.35, EVE: 1081, FAST: 9, SEATS: 7,
  s: null, wait: 0, done: '', folk: [],
  get line() {
    if (this.line_) return this.line_; const {N} = Road.all, from = Road.EXTRA + 10; /* from the middle of one bend to the middle of the other */ const p = Road.beside(this.LANE).slice(from, from + N + 1), m = [0]; for (let i = 1; i < p.length; i++) m.push(m[i - 1] + hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    let stop = 0; for (let i = 1; i < p.length; i++) if (p[i - 1][0] <= this.STOP && p[i][0] > this.STOP) stop = mix(m[i - 1], m[i], (this.STOP - p[i - 1][0]) / (p[i][0] - p[i - 1][0])); return this.line_ = {p, m, stop, end: m.at(-1) - 7};
  },
  /** [x, v] so many metres along the road. */
  along(s) { const {p, m} = this.line; let i = 0; while (i < m.length - 2 && m[i + 1] < s) i++; const t = (s - m[i]) / (m[i + 1] - m[i]); return [mix(p[i][0], p[i + 1][0], t), mix(p[i][1], p[i + 1][1], t)]; },
  /** Its two axles are on the road, so that it swings through the bends. */
  where(s) { const a = this.along(s - 2.6), b = this.along(s + 2.8); return {x: (a[0] + b[0]) / 2, v: (a[1] + b[1]) / 2, h: atan2(b[0] - a[0], b[1] - a[1])}; },
  /** Where its door is, on the left. */
  door(d = 0) { const {x, v, h} = this.where(this.line.stop), a = 3.1, b = -(this.W / 2 + .55 + d); return [x + sin(h) * a + cos(h) * b, v + cos(h) * a - sin(h) * b]; },
  /** Those who come with it. */
  start() { const [x, v] = this.door(); Folk.AT.bus = [x, v, 180]; Folk.AT.within = [Folk.AT.up[0], Folk.AT.up[1], 0]; this.folk = Array.from({length: this.SEATS}, (_, i) => ({name: i % 3 ? 'Student' : 'Colleague', look: Photos.someone(1700 + i * 9), n: 100 + i, plain: 60 + i, bus: true, x, v, y: 0, f: 0, h: 0, go: 0, gait: 0, off: true, path: null, kind: 'person', day: [[0, ''], [Folk.busAt + 4, 'within'], [this.EVE - 1.3 + i * .15, '']]})); return this.folk; },
  tick(dt, w) {
    const m = Sky.shown(), am = m >= 585 && m < 602, pm = m >= this.EVE - 2 && m < this.EVE + 14, when = am ? 'am' : pm ? 'pm' : ''; if (performance.now() - Sky.since < Sky.SWEEP) { this.s = null; this.done = ''; this.wait = 0; return; } if (!when) { if (!this.s) { this.done = ''; this.wait = 0; } } else if (this.done !== when && !this.s) { this.wait += dt; const at = am ? Folk.busAt : this.EVE; if (m >= at - .3 && m < at + 2 || this.wait > (am ? 30 : 14)) { this.s = {at: 9, go: this.FAST, t: 0, when, mode: 'in', left: 0}; this.done = when; this.wait = 0; } }
    const s = this.s; if (!s) return; const {stop, end} = this.line; s.t += dt; let room = s.mode === 'in' ? stop - s.at : 99; const q = this.where(s.at), dx = w.x - q.x, dv = w.v - q.v, a = dx * sin(q.h) + dv * cos(q.h), b = dx * cos(q.h) - dv * sin(q.h);
    if (!w.f && abs(b) < 1.9 && a > 0 && a < 26) { room = min(room, a - this.L / 2 - 1.6); if (room < 1 && !s.horn) { s.horn = 1; Folk.say(['Driver', 'Off the road!']); } }
    if (s.mode === 'stop') { s.go = 0; if (s.when === 'am') { if (s.left < this.folk.length && s.t > 1.6 + s.left * 1.1) { const p = this.folk[s.left++]; p.off = true; p.was = ''; p.day[1][0] = min(p.day[1][0], m); } if (s.t > 4 + this.folk.length * 1.1) this.off(); } else if (s.t > 25 && this.folk.every(p => p.off) || s.t > 150) this.off(); }
    else { const want = min(this.FAST, sqrt(2 * 1.5 * max(0, room))); s.go += cl(want - s.go, -6 * dt, 1.4 * dt); s.at += s.go * dt; if (s.mode === 'in' && stop - s.at < .15) { s.mode = 'stop'; s.t = 0; s.at = stop; const [x, v] = this.door(); Night.puff(x, v); } if (s.at > end) { this.s = null; return; } }
    // Nobody walks through it
    if (!w.f && abs(a) < this.L / 2 + .3 && abs(b) < this.W / 2 + .3) { const X = q.x + sin(q.h) * a + cos(q.h) * sign(b || 1) * (this.W / 2 + .32), V = q.v + cos(q.h) * a - sin(q.h) * sign(b || 1) * (this.W / 2 + .32); w.x = X; w.v = V; }
    if ((s.hum = (s.hum || 0) - dt) < 0 && hypot(dx, dv) < 60 && Night.c && Voice.on) { s.hum = .45; const o = Night.from(q.x, q.v, 1.2), f = 38 + s.go * 4.5; Night.tone(o, f, f * 1.01, .62, .16, {type: 'sawtooth', cut: 190, soft: .12}); }
  },
  off() { const s = this.s, [x, v] = this.door(); s.mode = 'out'; s.t = 0; Night.puff(x, v); },
  draw(r) {
    const s = this.s; if (!s) return; const {x, v, h} = this.where(s.at), c = cos(h), z = sin(h), at = (a, b) => [x + a * c + b * z, v - a * z + b * c], y = Haunt.calm ? 0 : .012 * sin(s.at * 2.3) * min(1, s.go / 4) + .006 * sin(s.t * 40), C = [.93, .74, .26], GLASS = [.14, .22, .26], RED = [.62, .13, .10], W = this.W, L = this.L, lit = Sky.shown() > 1050;
    const box = (a, b0, b, w, t, d, col) => { const [X, V] = at(a, b); r.cube(X, b0 + y, V, w, t, d, h, col); }; r.rise = 0; box(0, .4, 0, W, 2.3, L, C); box(0, 1.35, 0, W + .02, .85, L - 1, GLASS); box(0, 1.25, L / 2, W - .2, 1.05, .03, GLASS); box(0, 1.45, -L / 2, W - .5, .75, .03, GLASS); for (let i = 0; i < 7; i++) box(0, 1.35, -3.6 + i * 1.18, W + .035, .85, .09, C); box(0, 2.7, 0, W - .2, .08, L - .3, C.map(q => q * .9)); box(0, 1.06, 0, W + .03, .1, L + .01, RED);
    for (const q of [-1, 1]) { for (const b of [-2.6, 2.8]) { const [a0, b0] = at(q * (W / 2 - .27), b), [a1, b1] = at(q * (W / 2 + .01), b); r.bar([a0, .46, b0], [a1, .46, b1], .46, [.05, .05, .055]); const [a2, b2] = at(q * (W / 2 + .025), b), t = s.at / .46; r.bar([a1, .46, b1], [a2, .46, b2], .24, [.5, .52, .54]); r.cube(a2, .46 - .03 + sin(t) * .12, b2 , .03, .06, .06, h, [.2, .2, .22]); } box(q * .9, .66, L / 2 + .01, .3, .18, .04, lit ? [1.7, 1.6, 1.3] : [1, .97, .86]); box(q, .8, -L / 2 - .01, .2, .25, .04, s.mode === 'stop' || s.mode === 'in' && s.go < 6 ? [1.6, .16, .10] : RED); }
    if (s.mode === 'stop') box(-W / 2 - .012, .5, 3.1, .02, 2.05, .85, [.05, .06, .07]); // its door is open
  },
};
/** Home in the evening. And then, ten to three. */
const Home = {
  offers(w, try_) {
    if (Hostel.fade || w.f || Sky.shown() < Folk.CLOSE || Trap.past(w) > -4) return; const s = Bus.s, d = Bus.door(.3); if (s?.when === 'pm' && s.mode === 'stop') try_(...d, w.y, 2.2, {p: [d[0], w.y + 1.3, d[1]], text: 'Take the bus home', do: () => this.go(w)}); else if (!s && w.x > -30 && w.x < 40) try_(w.x + sin(w.h) * .9, w.v + cos(w.h) * .9, w.y, 2, {p: [w.x + sin(w.h) * 1.6, w.y + 1.15, w.v + cos(w.h) * 1.6], text: 'Go home', do: () => this.go(w)});
  },
  go(w) {
    Folk.lines = []; Folk.line = 0; Hostel.cut(() => { Folk.hush(); Haunt.stir(); Hostel.go(w, [2.2, -64.4, 4]); Sky.choose('midnight', true); hours(); }, .9, {stay: 9.5, said: () => Folk.say(.7, ['', 'Home. Shoes off. Something to eat. Bed.'], 1.1, ['', 'Four percent.'], .6, ['', 'Where’s my charger?'])});
  },
};
