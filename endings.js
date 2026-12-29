'use strict';
// Shared cinematic endings engine (Phase 2 & 3 — see ENDINGS_SLENDER_PLAN.md).
// Handles top/bottom letterbox bars, subtitle + muffled Murmur playback (never synthetic speech),
// camera overrides, WebAudio SFX (obeying silent mode Q and reduced motion Haunt.calm),
// end cards, and persistent discovery tracking in localStorage.
const Endings = {
  on: false, id: '', t: 0, s: null, camFn: null, lift: undefined, actors: [], use: null, ended: false, hauntLit: false, freeWalk: false, mysticKnown: false, retryRun: false, sleep: null, warnBlink: 0,
  get GUARD() { return (typeof Photos !== 'undefined' && Photos.GUARD_LOOK) || {hair: 'short', cap: '#152038', skin: '#94603a', c: '#24385c', wear: 'guardShirt', moustache: true, legs: '#162038', shoes: 'formal', wide: 1.18, tall: .62}; },
  DIPU: {hair: 'short', skin: '#9c6238', c: '#d8a62c', wear: 'shirt', legs: '#23304a', tall: .8},
  get PINTU() { return (typeof Photos !== 'undefined' && Photos.PINTU_LOOK) || {hair: 'short', skin: '#b87a4c', c: '#dedbd0', wear: 'pintuTee', beard: true, legs: '#36537a', shoes: 'sport', tall: .6}; },
  get YOU() { return (typeof Photos !== 'undefined' && Photos.YOU_LOOK) || {hair: 'yours', skin: '#b87a4c', c: '#2c3824', jacket: '#2c3824', wear: 'coat', legs: '#17191e', shoes: 'formal'}; },
  MYSTIC: {hair: 'bald', skin: '#9a6842', c: '#5a1e1c', c2: '#3e1414', wear: 'kurta', legs: '#2b1212', tall: .82},
  CULT: [
    {hair: 'short', skin: '#8d5b37', c: '#22242c', wear: 'kurta', legs: '#191b22', tall: .68},
    {hair: 'bun', she: true, skin: '#a8724b', c: '#2b2024', c2: '#1b1416', wear: 'saree', tall: .48},
    {hair: 'bald', skin: '#9c643c', c: '#1f2229', wear: 'kurta', legs: '#16181e', tall: .72},
    {hair: 'scarf', she: true, skin: '#b8825a', c: '#292128', c2: '#191518', wear: 'kurta', tall: .52},
  ],
  CROWD_LINES: [
    {name: 'Figure', text: ''},
    {name: 'Figure', text: ''},
    {name: 'Bystander', text: 'Be happy it’s not you.'},
    {name: 'Watcher', text: 'Every year the chair has to be filled. How else do you think this institute keeps running?'},
    {name: 'Watcher', text: 'Why didn’t you go out? You stayed inside… so he walked in instead.'},
  ],
  bannerT1: 0, bannerT2: 0,
  revealBanner(text, ms = 5400) {
    clearTimeout(this.bannerT1); clearTimeout(this.bannerT2);
    const e = this.el('ending-tag'); if (!e) return;
    document.body.classList.add('cinema-soft');
    e.textContent = text;
    e.hidden = false;
    e.classList.remove('on');
    void e.offsetWidth;
    e.classList.add('on');
    this.bannerT1 = setTimeout(() => {
      e.classList.remove('on');
      this.bannerT2 = setTimeout(() => {
        e.hidden = true;
        document.body.classList.remove('cinema-soft');
      }, 900);
    }, ms);
  },

  init(use) { this.use = use; },
  el(id) { return document.getElementById(id); },
  cinema(on) { document.body.classList.toggle('cinema', !!on); },

  isPintuTaken() {
    try { return localStorage.getItem('pintu_taken') === '1'; } catch { return false; }
  },
  setPintuTaken(on) {
    try {
      if (on) localStorage.setItem('pintu_taken', '1');
      else { localStorage.removeItem('pintu_taken'); localStorage.removeItem('pintu_regret_seen'); localStorage.removeItem('pintu_night_msg'); }
    } catch {}
    if (!on) this.mysticKnown = false;
    if (typeof Photos !== 'undefined') { Photos.tex?.clear?.(); Photos.shots?.clear?.(); }
    if (typeof Desk !== 'undefined') Desk.syncPintuAftermath?.();
    if (typeof Folk !== 'undefined') Folk.due = true;
    this.use?.syncGear?.();
  },
  isRegretReady() {
    if (!this.isPintuTaken()) return false;
    try { return localStorage.getItem('pintu_regret_seen') === '1'; } catch { return false; }
  },
  markRegretSeen() {
    if (!this.isPintuTaken()) return;
    try { localStorage.setItem('pintu_regret_seen', '1'); } catch {}
  },

  record(id) {
    try {
      const list = JSON.parse(localStorage.getItem('sim_endings') || '[]');
      if (!list.includes(id)) { list.push(id); localStorage.setItem('sim_endings', JSON.stringify(list)); }
    } catch {}
  },

  /** Subtitles only; NPC dialogue adds muffled Murmur (never synthetic Voice.say). */
  line(who, text, long = 2.8, w = null) {
    const e = this.el('lines'); if (!e) return;
    if (!text) { e.hidden = true; e.textContent = ''; Murmur?.stop?.(); return; }
    delete e.dataset.sung;
    e.replaceChildren();
    if (who) {
      const b = document.createElement('b');
      b.textContent = who;
      e.append(b, text);
      if (Voice.on && !App.quietly && typeof Murmur !== 'undefined' && Murmur.say) {
        Murmur.near?.();
        Murmur.say(who, text, long, w);
      }
    } else {
      e.textContent = text;
    }
    e.hidden = false;
  },

  /** Soft WebAudio SFX obeying silent mode Q. */
  sound(kind, w) {
    if (kind === 'cry') { if (Voice.on && !App.quietly) Night?.callOut?.(w, Trap.house ? [0, 4] : [w.x, w.v + 40]); return; }
    const c = Voice?.ctx; if (!c || !Voice.on || App.quietly || c.state !== 'running') return;
    const now = c.currentTime;
    if (kind === 'key') {
      const count = 6;
      for (let i = 0; i < count; i++) {
        const at = now + i * .078 + random() * .035;
        const len = .024;
        const n = max(1, (c.sampleRate * len) | 0);
        const buf = c.createBuffer(1, n, c.sampleRate);
        const d = buf.getChannelData(0);
        for (let j = 0; j < n; j++) d[j] = (random() * 2 - 1) * (1 - j / n) ** 3;
        const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
        src.buffer = buf; f.type = 'bandpass'; f.frequency.value = 1850 + random() * 1350; f.Q.value = 2.4;
        g.gain.value = .034; src.connect(f).connect(g).connect(c.destination); src.start(at);
      }
    } else if (kind === 'tap') {
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(620, now); o.frequency.exponentialRampToValueAtTime(880, now + .06);
      g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(.04, now + .008); g.gain.exponentialRampToValueAtTime(.0005, now + .09);
      o.connect(g).connect(c.destination); o.start(now); o.stop(now + .1);
    } else if (kind === 'done') {
      [[520, 0, .14], [780, .12, .24]].forEach(([freq, dt, dur]) => {
        const o = c.createOscillator(), g = c.createGain();
        o.type = 'sine'; o.frequency.value = freq;
        g.gain.setValueAtTime(0, now + dt); g.gain.linearRampToValueAtTime(.042, now + dt + .01); g.gain.exponentialRampToValueAtTime(.0005, now + dt + dur);
        o.connect(g).connect(c.destination); o.start(now + dt); o.stop(now + dt + dur + .02);
      });
    } else if (kind === 'vibe') {
      [0, .24].forEach(dt => {
        const o = c.createOscillator(), g = c.createGain();
        o.type = 'triangle'; o.frequency.value = 140;
        g.gain.setValueAtTime(0, now + dt); g.gain.linearRampToValueAtTime(.06, now + dt + .015); g.gain.linearRampToValueAtTime(.05, now + dt + .12); g.gain.exponentialRampToValueAtTime(.0005, now + dt + .15);
        o.connect(g).connect(c.destination); o.start(now + dt); o.stop(now + dt + .16);
      });
    } else if (kind === 'sigh') {
      const len = 1.15, n = max(1, (c.sampleRate * len) | 0);
      const buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
      for (let j = 0; j < n; j++) { const u = j / n; d[j] = (random() * 2 - 1) * sin(u * PI) * (1 - u * .45); }
      const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
      src.buffer = buf; f.type = 'bandpass'; f.frequency.setValueAtTime(620, now); f.frequency.exponentialRampToValueAtTime(340, now + len); f.Q.value = 1.1;
      g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(.036, now + .22); g.gain.exponentialRampToValueAtTime(.0005, now + len);
      src.connect(f).connect(g).connect(c.destination); src.start(now);
    } else if (kind === 'steps') {
      for (let i = 0; i < 10; i++) {
        const at = now + i * .21 + random() * .07;
        const len = .07, n = max(1, (c.sampleRate * len) | 0);
        const buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
        for (let j = 0; j < n; j++) d[j] = (random() * 2 - 1) * (1 - j / n) ** 3;
        const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
        src.buffer = buf; f.type = 'bandpass'; f.frequency.value = 260 + random() * 220; f.Q.value = 1.0;
        g.gain.value = .032 + .022 * (i / 10);
        src.connect(f).connect(g).connect(c.destination); src.start(at);
      }
    }
  },

  lids(open) {
    const e = this.el('lids'); if (!e) return;
    if (open >= .995) { e.hidden = true; e.style.setProperty('--open', '1'); return; }
    if (Haunt.calm) { e.hidden = true; return; }
    e.hidden = false;
    e.style.setProperty('--open', cl(open, 0, 1).toFixed(3));
  },

  /** 5D: subtle early heavy-lid dip at ~70% stillness threshold. */
  blinkWarn() {
    if (this.on || this.sleep || Haunt.calm) return;
    this.warnBlink = 1.6;
  },

  /** Cancel Stage 1 interruptible nod-off cleanly. */
  cancelSleep() {
    if (!this.sleep || this.sleep.stage !== 'drowsy') return;
    this.sleep = null;
    this.lids(1);
    Den.ride = null;
    this.line('', '');
  },

  /** Advance 5D warning blink and Stage 1 interruptible drowsy nod-off. */
  tickSleep(dt, w) {
    if (this.warnBlink > 0 && !this.sleep && !this.on) {
      this.warnBlink = max(0, this.warnBlink - dt);
      const u = 1 - this.warnBlink / 1.6;
      const open = u < .45 ? 1 - .78 * sm(u / .45) : .22 + .78 * sm((u - .45) / .55);
      this.lids(this.warnBlink > 0 ? open : 1);
    }
    const sl = this.sleep;
    if (!sl || sl.stage !== 'drowsy') return;
    if (sl.from === 'desk') {
      if (!Trap.deskSit) { this.cancelSleep(); return; }
      sl.t += dt;
      const k = sm(sl.t / 4.0);
      if (Haunt.calm) Den.dark(k * .9);
      else {
        this.lids(mix(1, .02, k));
        Den.dark(k * .9);
      }
      if (sl.t >= 4.0) this.commitSleep(w);
      return;
    }
    const movedH = abs(ang(w.h - sl.h0)) > .22;
    const leftSpot = !Trap.hide;
    const toggled = Trap.lamp !== sl.lamp0;
    if (w.go > .08 || movedH || leftSpot || toggled || Haunt.frozen) {
      this.cancelSleep();
      return;
    }
    sl.t += dt;
    const k = sm(sl.t / 3.5);
    if (Haunt.calm) Den.dark(k * .75);
    else {
      this.lids(mix(1, .05, k));
      Den.ride = {y: (Trap.hide ? Trap.hide.y : 1.28) - .06 * k, pitch: .22 * k, roll: 0, fov: mix(64, 58, k)};
    }
    if (sl.t >= 3.5) this.commitSleep(w);
  },

  /** Stage 1 (interruptible nod-off) -> Stage 2 blackout loading curtain -> wake. */
  sleepTo(targetId, w, {from = 'hide'} = {}) {
    if (this.on || this.sleep) return;
    this.warnBlink = 0;
    this.sleep = {
      targetId, from, stage: 'drowsy', t: 0, h0: w.h, lamp0: Trap.lamp,
      keepHide: from === 'hide' && !!Trap.hide,
      cues: new Set(), passers: [],
    };
    if (from !== 'desk') this.line('', 'Just… five minutes. Stay quiet…');
  },

  /** Stage 2 committed blackout loading curtain: clear haunt, set wake time, pre-spawn actors. */
  commitSleep(w) {
    const sl = this.sleep; if (!sl) return;
    sl.stage = 'curtain'; sl.t = 0;
    const isCalm = sl.targetId === 'calm';
    if (isCalm && typeof Desk !== 'undefined' && Desk.on) Desk.close(true);
    this.prepScene(w, {hauntLit: false, freeWalk: false, keepHide: sl.keepHide});
    this.id = 'sleep';
    Den.dark(1);
    this.lids(0);
    if (isCalm) {
      this.cinema(true);
      Trap.clock = 595; Sky.choose('09:55', true, false);
      if (typeof Bag !== 'undefined') Bag.unequipAll?.({quiet: true});
      const ke = this.el('keys'); if (ke) ke.classList.add('gone');
      Haunt.k = 0; Haunt.on = false;
      if (Own.place) Own.place.empty = false;
      return;
    }
    // Keep canonical 04:00 AM wake time — never skip to 09:00 AM
    Trap.clock = 240; Sky.pick = 'story'; Sky.since = Sky.keptAt = -1e9;
    Haunt.k = 0; Haunt.on = false;
    if (Own.place) Own.place.empty = true;
    // 5B: Pre-spawn 2-3 hurried passers just outside hiding spot door/stall gap (only in clear space)
    if (sl.keepHide && Trap.hide?.out) {
      const [ox, ov] = Trap.hide.out, h = Trap.hide.h, rightX = cos(h), rightV = -sin(h);
      const gy = Own.place.ground(ox, ov, w.y + .2);
      sl.passers = [0, 1, 2].map(i => {
        const sx = ox - rightX * (1.2 + i * .9), sv = ov - rightV * (1.2 + i * .9);
        const dir = !Own.place.hit(sx, sv, .22, gy) ? 1 : -1;
        const px = ox - dir * rightX * (1.2 + i * .9), pv = ov - dir * rightV * (1.2 + i * .9);
        if (Own.place.hit(px, pv, .22, gy)) return null;
        return {
          id: 'passer' + i, look: this.CULT[i % this.CULT.length],
          x: px, v: pv, y: gy,
          dx: dir * rightX * (1.35 + i * .15), dv: dir * rightV * (1.35 + i * .15),
          h: atan2(dir * rightX, dir * rightV), go: 1, gait: i * .4, show: true, life: 4.8 + i * .9,
        };
      }).filter(Boolean);
      this.actors = [...sl.passers];
    }
    if (sl.targetId === 'pintu' && typeof Desk !== 'undefined') Desk.recordPintuNight?.();
  },

  prepScene(w, {hauntLit = false, freeWalk = false, keepHide = false} = {}) {
    if (typeof Wheel !== 'undefined') Wheel.close?.();
    if (typeof Bag !== 'undefined') Bag.close?.();
    if (typeof Inspect !== 'undefined') Inspect.end?.();
    if (typeof Desk !== 'undefined' && Desk.app) Desk.leave?.();
    if (typeof Desk !== 'undefined' && Desk.on) Desk.close?.(keepHide);
    const st = Den.el?.('stage'); if (st) st.style.filter = '';
    Den.s = null;
    document.body.classList.remove('dragged', 'wasted', 'waking', 'pried', 'hiding', 'low');
    Object.assign(Haunt, {chase: false, her: null, ambush: null, safe: 1, grace: 9999, fear: 0, trail: []});
    Shades.clear(); Kid.clear(); Still.clear(); Stare.clear(); Stray.stop(); Wash.stop?.();
    Night.drone(0); App.stop?.(); App.caption = ''; Voice.stop?.(); Murmur?.stop?.();
    Trap.lines = []; Trap.line = 0; Trap.deskSit = false;
    if (Trap.hide && !keepHide) Trap.come(true);
    if (w && Own.place) w.y = Own.place.ground(w.x, w.v, w.y + .2);
    this.el('morning').hidden = true;
    this.el('home-ui').hidden = true;
    if (!freeWalk) this.use?.free?.();
    this.on = true; this.ended = false; this.hauntLit = hauntLit; this.freeWalk = freeWalk; this.t = 0;
    this.camFn = null; this.lift = undefined; this.actors = [];
    Haunt.frozen = freeWalk ? 0 : 1;
    Den.ride = null;
    this.cinema(!freeWalk);
    this.line('', '');
  },

  showCard(title, sub, btns) {
    clearTimeout(this.bannerT1); clearTimeout(this.bannerT2);
    document.body.classList.remove('cinema-soft');
    if (btns?.[0]?.fn) btns[0].fn();
    else this.stop();
    if (title && !document.body.classList.contains('cinema-soft')) this.revealBanner(title);
  },

  toMorning(timeStr = '06:45', banner = '', keepPos = false) {
    this.stop();
    Trap.stop(); Trap.over = true;
    Haunt.on = false; Haunt.k = 0; Haunt.reset();
    if (Own.place) Own.place.empty = false;
    Sky.choose(timeStr, true, false);
    if (typeof Folk !== 'undefined') Folk.due = true;
    this.use?.hours?.();
    if (!keepPos) this.use?.startAgain?.();
    this.use?.syncGear?.();
    this.use?.back?.();
    if (banner) this.revealBanner(banner);
  },

  toAftermathMorning(banner = '09:30 · IN YOUR PLACE') {
    this.stop();
    Trap.stop(); Trap.over = true;
    Haunt.on = false; Haunt.k = 0; Haunt.reset();
    if (Own.place) Own.place.empty = false;
    Sky.choose('09:30', true, false);
    if (typeof Folk !== 'undefined') Folk.due = true;
    this.use?.hours?.();
    this.use?.startAgain?.();
    this.use?.syncGear?.();
    if (typeof Desk !== 'undefined') Desk.syncPintuAftermath?.();
    this.use?.back?.();
    if (banner) this.revealBanner(banner);
  },

  toBlindMorning(banner = '06:45 · THE WILLING WALK') {
    this.stop();
    if (typeof Photos !== 'undefined') Photos.keep(true);
    this.setPintuTaken(false);
    this.record('willing');
    if (typeof Blind !== 'undefined') Blind.show?.(0);
    Trap.stop(); Trap.over = true;
    Haunt.on = false; Haunt.k = 0; Haunt.reset();
    if (Own.place) Own.place.empty = false;
    Sky.choose('06:45', true, false);
    if (typeof Folk !== 'undefined') Folk.due = true;
    this.use?.hours?.();
    this.use?.startAgain?.();
    this.use?.syncGear?.();
    if (typeof Led !== 'undefined') Led.begin();
    this.use?.back?.();
    if (banner) this.revealBanner(banner);
  },

  toMidnight(banner = '', keepPos = false) {
    const w = Haunt.w;
    this.stop();
    Trap.stop(); Trap.over = false;
    if (!keepPos && w && typeof Hostel !== 'undefined' && Hostel.go) Hostel.go(w, [2.2, -64.4, 4]);
    Sky.choose('midnight', true, false);
    Haunt.k = 1; Haunt.on = true; Haunt.reset();
    Trap.clock = Haunt.START; // 02:50 AM (170)
    if (Own.place) { Own.place.gone = true; Own.place.empty = true; }
    if (w) Trap.tick(0, w, true);
    this.use?.syncGear?.();
    this.use?.hours?.();
    this.use?.back?.();
    if (banner) this.revealBanner(banner);
  },

  followPath(pts, dist) {
    if (!pts?.length) return {x: 0, v: 0, h: 0, done: true, end: 0};
    let acc = 0, total = 0;
    for (let i = 1; i < pts.length; i++) total += hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    const d = cl(dist, 0, total);
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], seg = hypot(b[0] - a[0], b[1] - a[1]);
      if (acc + seg >= d || i === pts.length - 1) {
        const u = seg > 1e-4 ? cl((d - acc) / seg, 0, 1) : 1;
        return {x: mix(a[0], b[0], u), v: mix(a[1], b[1], u), h: atan2(b[0] - a[0], b[1] - a[1]), done: d >= total - 1e-3, end: total};
      }
      acc += seg;
    }
    const last = pts.at(-1), prev = pts.at(-2) || last;
    return {x: last[0], v: last[1], h: atan2(last[0] - prev[0], last[1] - prev[1]), done: true, end: total};
  },

  stop() {
    if (!this.on) return;
    const wasLoop = this.id === 'loop';
    if (this.s?.hiddenBlind) { this.s.hiddenBlind.hidden = false; this.s.hiddenBlind = null; }
    if (this.s?.hiddenRoad) { for (const o of this.s.hiddenRoad) o.hidden = false; this.s.hiddenRoad = null; }
    if (this.s?.lockedDoors) { for (const {d, shut, open} of this.s.lockedDoors) { d.shut = shut; d.open = open; } this.s.lockedDoors = null; }
    if (typeof Loop !== 'undefined') Loop.suppress = false;
    Sky.override = null; Sky.keptAt = -1e9;
    const sfx = this.el('shift-fx'); if (sfx) sfx.hidden = true;
    const lEl = this.el('lids'); if (lEl) lEl.classList.remove('soft-wake');
    const stEl = Den.el?.('stage'); if (stEl) stEl.style.filter = '';
    this.on = false; this.id = ''; this.s = null; this.camFn = null; this.lift = undefined;
    this.actors = []; this.ended = false; this.hauntLit = false; this.freeWalk = false; this.t = 0;
    this.sleep = null; this.warnBlink = 0; this.lids(1);
    this.cinema(false);
    if (wasLoop) document.body.classList.remove('cinema-soft');
    if (!Haunt.on) Haunt.k = 0;
    Haunt.alive = 1;
    const ui = this.el('home-ui'); if (ui) { ui.hidden = true; ui.replaceChildren(); }
    this.line('', '');
    Den.ride = null; Den.dark(0);
    if (typeof Blind !== 'undefined') Blind.show?.(0);
    Haunt.frozen = 0;
  },

  key(e) {
    if (!this.on || (this.freeWalk && !this.ended)) return;
    if (this.ended && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      this.el('home-ui')?.querySelector('button')?.click();
    } else if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'ArrowDown' || e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'Tab') {
      e.preventDefault();
    }
  },

  /** Decide which 04:00 AM survival ending triggers. */
  atFour(w) {
    if (Trap.deskSit || (Trap.deskTime > 90 && typeof Lore !== 'undefined' && hypot(w.x - Lore.mine[0], w.v - Lore.mine[1]) < 3.2)) {
      this.start('calm', w);
      return;
    }
    if (Trap.hide || (Trap.roomStayTime || 0) >= 45 || (Trap.lateTotalTime > 20 && Trap.lateHideTime / max(1, Trap.lateTotalTime) >= .45)) {
      this.start('pintu', w);
      return;
    }
    this.start('shift', w);
  },

  /** Prompt shown during free-walk endings (Ending 4 crowd confrontation, Ending 4B self-sacrifice). */
  offer(w) {
    if (!this.on || !this.freeWalk || this.ended || !w) return null;
    if (this.id === 'pintu' && Trap.hide) return {fixed: true, text: 'Come out', do: () => Trap.come()};
    if (w.f !== 0) return null;
    if (this.id === 'pintu' && this.s?.stage === 'gather') {
      let best = null, bestD = 3.2;
      for (const a of this.actors) {
        if (!a.show) continue;
        if (a.id === 'pintu') {
          const d = hypot(a.x - w.x, a.v - w.v);
          if (d < 3.5 && d < bestD + .4) {
            bestD = d;
            best = {p: [a.x, a.y + 1.25, a.v], text: 'Step up to Pintu', do: () => this.beginHandover(w)};
          }
          continue;
        }
        if (a.askLine === undefined || this.s.asked.has(a.id)) continue;
        const d = hypot(a.x - w.x, a.v - w.v);
        if (d < bestD && abs(ang(atan2(a.x - w.x, a.v - w.v) - w.h)) < 1.15) {
          bestD = d;
          best = {
            p: [a.x, a.y + 1.35, a.v],
            text: 'Ask',
            do: () => {
              this.s.asked.add(a.id);
              const q = this.CROWD_LINES[a.askLine];
              if (!q.text) this.line(q.name, '…', 1.8, w);
              else this.line(q.name, q.text, 3.8, w);
              this.s.lineClearAt = this.t + (q.text ? 4.2 : 2.1);
            },
          };
        }
      }
      return best;
    }
    if (this.id === 'willing' && this.s?.stage === 'walk') {
      const {px, pv, py} = this.s;
      const d = hypot(px - w.x, pv - w.v);
      if (d < 3.6) return {p: [px, py + 1.3, pv], text: 'Take your place', do: () => this.beginAccept(w)};
    }
    return null;
  },

  goalText() {
    if (!this.on || !this.freeWalk || this.ended) return '';
    if (this.id === 'pintu') return this.s?.stage === 'call' ? 'Follow the voices · Library platform' : 'Library platform · Step up to Pintu';
    if (this.id === 'willing') return 'Follow the candles · Library platform';
    return '';
  },

  buildRitualCrowd(plat, {ask = false, prefix = 'crowd'} = {}) {
    const px = plat.x + .02, pv = plat.v - .06, fH = PI + .45;
    const at = (r, a) => [px + sin(fH + a) * r, pv + cos(fH + a) * r];
    const cast = (typeof Dawn !== 'undefined' && Dawn.CAST) || [];
    const more = (typeof Photos !== 'undefined' && Photos.all) ? Photos.all().filter(p => p.to >= Photos.FROM + Photos.N - 1 && !p.taken) : [];
    const out = [];
    const raw = cast.map((p, i) => ({...p, n: i}));
    let n = 0;
    for (const [r, list] of [[3.58, [-.33, .33, .56, .80, 1.04]], [4.12, [-.56, -.37, -.18, .02, .30, .48, .67, .86, 1.05]]]) {
      for (const a of list) {
        const src = more.length ? more[n % more.length] : this.CULT[n % this.CULT.length];
        const luck = typeof Photos !== 'undefined' && Photos.luck ? Photos.luck : k => ((Math.sin(k * 127.1) * 43758.5) % 1 + 1) % 1;
        raw.push({...src, n: 20 + n, a: a + .05 * (luck(n * 7) - .5), r: r + .16 * luck(n * 5)});
        n++;
      }
    }
    let askedIdx = 0;
    for (let i = 0; i < raw.length; i++) {
      const q = raw[i];
      const [cx, cv] = at(q.r, q.a);
      if (Own.place?.hit?.(cx, cv, .18, plat.y)) continue;
      const cy = Own.place?.ground ? Own.place.ground(cx, cv, plat.y + .2) : plat.y;
      const actor = {
        id: prefix + i, look: q, x: cx, y: cy, v: cv, h: atan2(px - cx, pv - cv),
        go: 0, gait: 0, bare: true, show: true,
        hold: ((i * 37) % 100) < 68,
      };
      if (ask && askedIdx < 5 && q.r <= 3.1) actor.askLine = askedIdx++;
      out.push(actor);
    }
    const [lx, lv] = (typeof Offering !== 'undefined' && Offering.middle) ? Offering.middle(2.22, -.035) : at(2.22, -.035);
    const lead = {
      id: 'lead', look: Photos.LEAD, x: lx, y: plat.y, v: lv,
      h: atan2(px - lx, pv - lv), go: 0, gait: 0, bare: true, lead: true, show: true,
    };
    return {lead, crowd: out};
  },

  beginHandover(w) {
    if (!this.s || this.s.stage === 'handover') return;
    this.s.stage = 'handover';
    this.s.handT = 0;
    this.s.candlesOn = false;
    this.s.ritualLamps = false;
    this.s.ritualShoes = false;
    this.freeWalk = false;
    Haunt.frozen = 1;
    this.use?.free?.();
    this.cinema(true);
    this.line('', '');
    Den.dark(1);
    this.lift = 0;
    const {px, pv, py} = this.s, fH = PI + .45;
    const pintu = this.actors.find(a => a.id === 'pintu');
    if (pintu) {
      pintu.tied = false; pintu.shut = false; pintu.dark = true; pintu.sit = 'floor';
      pintu.x = px; pintu.v = pv; pintu.y = py; pintu.h = fH;
      pintu.hasCanePhone = true; pintu.handK = 0;
    }
    this.camFn = aspect => {
      const ht = this.s?.handT || 0;
      const d = Haunt.calm ? 1.85 : mix(2.20, 1.58, sm(ht / 7.5));
      const ex = px + sin(fH) * d, ev = pv + cos(fH) * d;
      const ey = py + .96, ty = py + .62;
      const dx = px - ex, dv = pv - ev, dy = ty - ey;
      return Renderer.camera(ex, ey, ev, atan2(dx, dv), -atan2(dy, hypot(dx, dv)), 46 * RAD, aspect, 0, 0, .06, 420);
    };
  },

  beginAccept(w) {
    if (!this.s || this.s.stage === 'accept') return;
    this.s.stage = 'accept';
    this.s.acceptT = 0;
    this.freeWalk = false;
    Haunt.frozen = 1;
    this.use?.free?.();
    this.cinema(true);
    this.line('', '');
    this.lift = 0;
    const {px, pv, py} = this.s, fH = PI + .45;
    const youBody = this.actors.find(a => a.id === 'youBody');
    if (youBody) {
      youBody.x = px; youBody.v = pv; youBody.y = py; youBody.h = fH; youBody.show = true;
    }
    this.camFn = aspect => {
      const at = this.s?.acceptT || 0;
      const d = Haunt.calm ? 2.75 : mix(3.25, 2.40, sm(at / 7.5));
      const ex = px + sin(fH + .14) * d, ev = pv + cos(fH + .14) * d;
      const ey = py + 1.48, ty = py + 1.05;
      const dx = px - ex, dv = pv - ev, dy = ty - ey;
      return Renderer.camera(ex, ey, ev, atan2(dx, dv), -atan2(dy, hypot(dx, dv)), 50 * RAD, aspect, 0, 0, .06, 420);
    };
  },

  /** Start a named ending sequence: 'lastday' | 'shift' | 'calm' | 'loop' | 'pintu' | 'willing' | 'retry'. */
  start(id, w) {
    if (this.on) return;
    this.id = id;
    if (id === 'lastday') {
      this.prepScene(w, {hauntLit: true});
      if (w.v > -59 || abs(w.x - 6.2) > 10) {
        w.x = 6.2; w.v = -61.5; w.f = 0; w.y = Own.place.ground(6.2, -61.5, .5);
      }
      const path = [[w.x, w.v], [6.2, -66.5], [9.8, -71.2], [17.5, -73.8], [29.5, -75.6], [44.5, -78.2], [62.5, -81.4], [82.0, -84.6]];
      w.h = atan2(path[1][0] - path[0][0], path[1][1] - path[0][1]);
      const savedPintu = this.retryRun || this.isPintuTaken();
      this.s = {path, dist: 0, gait: 0, cues: new Set(), said: '', savedPintu, doneRedirect: false};
      return;
    }
    if (id === 'shift') {
      this.prepScene(w, {hauntLit: true});
      Trap.clock = 240; Sky.pick = 'story'; Sky.since = Sky.keptAt = -1e9;
      Haunt.on = false; Haunt.k = .62; Haunt.alive = .45; Haunt.torch = .25;
      if (Own.place) Own.place.empty = true;
      const y2 = Own.ys[2] || 7;
      // Step-check 12 rays with BOTH room() and Own.place.hit() so the Guard never spawns inside or phases through a wall
      const rays = [0, .3, -.3, .6, -.6, 1.0, -1.0, 1.5, -1.5, 2.2, -2.2, PI];
      let bestA = w.h, bestD = 0;
      for (const a of rays) {
        const ang_ = w.h + a, lim = min(3.6, room(w.x, w.v, ang_, 3.6));
        let clear = 0;
        for (let r = .25; r <= lim; r += .25) {
          const nx = w.x + sin(ang_) * r, nv = w.v + cos(ang_) * r;
          if (Own.place.hit?.(nx, nv, .30, w.y)) break;
          clear = r;
        }
        if (clear > bestD) { bestD = clear; bestA = ang_; }
      }
      const d0 = max(1.2, bestD - .25), d1 = min(1.5, d0 * .58);
      const gx0 = w.x + sin(bestA) * d0, gv0 = w.v + cos(bestA) * d0;
      const gx1 = w.x + sin(bestA) * d1, gv1 = w.v + cos(bestA) * d1;
      const gy0 = Own.place.ground(gx0, gv0, w.y + .2);
      const isIndoors = !!Own.place.indoors?.(w.x, w.v, w.y);
      const atGate = w.f === 0 && w.v <= -55;
      this.actors = [
        {id: 'guard', look: this.GUARD, x: gx0, y: gy0, v: gv0, h: atan2(w.x - gx0, w.v - gv0), go: 1, gait: 0, stick: true, show: true},
      ];
      this.s = {
        stage: 'guard', dirT: 0, fadeT: 0, px: w.x, py: w.y, pv: w.v, gx0, gv0, gx1, gv1, y2,
        isIndoors, atGate, startOut: w.f === 0 && w.v <= -59.5, outX: w.x, outV: w.v,
        hiddenBlind: null, lockedDoors: null, leadX: 9.78, leadV: .78, cues: new Set(),
      };
      this.lift = 0;
      this.camFn = aspect => this.shiftCam(aspect);
      return;
    }
    if (id === 'calm') {
      this.prepScene(w, {hauntLit: false});
      this.cinema(true);
      if (typeof Bag !== 'undefined') Bag.unequipAll?.({quiet: true});
      const ke = this.el('keys'); if (ke) ke.classList.add('gone');
      Trap.clock = 595; Sky.choose('09:55', true, false);
      Haunt.k = 0; Haunt.on = false;
      if (Own.place) Own.place.empty = false;
      const pool = this.COLLEAGUES;
      const pick = pool[floor(random() * pool.length)];
      const look = (typeof Folk !== 'undefined' && Folk.by?.[pick.id]?.look) || pick.look;
      // Player wakes up at NE Startup cabin desk ([-8.08, 3.18]) looking slightly up at a random colleague
      const [mx, mv] = typeof Lore !== 'undefined' ? Lore.mine : [-8.08, 3.18];
      const py = Own.place.ground(-9.0, 3.9, .6);
      const sx = -8.12, sv = 3.22;
      const colX = -9.05, colV = 3.95;
      const colH = atan2(sx - colX, sv - colV);
      w.x = mx; w.v = mv; w.y = py; w.f = 0; w.h = atan2(colX - sx, colV - sv);
      // Clear floor spot beside the chair to stand up onto
      let q = null;
      const pref = [-8.32, 3.72];
      if (!Own.place.hit?.(...pref, .26, (Own.ys?.[0] || 0) + .5) && hypot(pref[0] - colX, pref[1] - colV) >= .62) {
        q = pref;
      } else {
        for (let r = .55; r < 1.8 && !q; r += .1) for (let i = 0; i < 16 && !q; i++) {
          const a = PI * 1.5 + (i % 2 ? 1 : -1) * i * .2, p = [mx + sin(a) * r, mv + cos(a) * r];
          if (!Own.place.hit?.(...p, .26, (Own.ys?.[0] || 0) + .5) && hypot(p[0] - colX, p[1] - colV) >= .62) q = p;
        }
      }
      const lEl = this.el('lids'); if (lEl) lEl.classList.add('soft-wake');
      this.actors = [
        {id: 'colleague', look, x: colX, y: py, v: colV, h: colH, go: 0, gait: 0, lean: .24, nod: .48, mouth: .24, show: true},
      ];
      this.s = {py, mx, mv, sx, sv, colX, colV, colleague: pick, deskOut: q || [-8.32, 3.72], rubK: 0, braceK: 0, walkDist: 0, cues: new Set()};
      this.lift = 0;
      this.camFn = aspect => this.calmCam(aspect);
      return;
    }
    if (id === 'loop') {
      this.prepScene(w, {hauntLit: true, freeWalk: true});
      this.use?.hideGear?.();
      if (typeof Sprint !== 'undefined') Sprint.reset?.();
      Trap.clock = Haunt.START;
      Haunt.on = false; Haunt.k = .85; Haunt.torch = 1;
      document.body.classList.add('cinema-soft');
      if (w.v > -60) {
        w.x = 6.2; w.v = -63.5; w.f = 0; w.y = Own.place.ground(6.2, -63.5, .5); w.h = PI;
      }
      if (Trap.gate) { Own.place.swing.set(Trap.gate.o.id, 0); Trap.gate.wing.off = false; Trap.gate.bar.off = false; }
      const hiddenRoad = (Own.L?.objects || []).filter(o => /^(person|motorbike|dog)$/.test(o.m) && o.x >= -64 && o.x <= -50 && o.v >= -75 && o.v <= -63);
      for (const o of hiddenRoad) o.hidden = true;
      if (typeof Loop !== 'undefined') Loop.suppress = true;
      this.s = {stage: 'leadin', startX: w.x, startV: w.v, walkT: 0, dir: 1, pathOut: null, pathBack: null, hiddenRoad, cues: new Set()};
      return;
    }
    if (id === 'pintu') {
      this.prepScene(w, {hauntLit: false, freeWalk: true, keepHide: !!this.s?.keepHide});
      Trap.clock = 240; Sky.pick = 'story'; Sky.since = Sky.keptAt = -1e9;
      Haunt.k = 0; Haunt.on = false;
      if (Own.place) Own.place.empty = true;
      if (typeof Desk !== 'undefined') Desk.recordPintuNight?.();
      const plat = (typeof Offering !== 'undefined' && Offering.place()) || {x: 6.2, v: 14.1, y: .45, top: .67};
      const px = plat.x + .02, pv = plat.v - .06, py = plat.top, fH = PI + .45;
      const {lead, crowd} = this.buildRitualCrowd(plat, {ask: true, prefix: 'crowd'});
      const prevPassers = this.s?.passers || [];
      this.actors = [
        {id: 'pintu', look: this.PINTU, x: px, y: py, v: pv, h: fH, go: 0, gait: 0, tied: true, shut: true, bare: true, show: true},
        lead,
        ...crowd,
        ...prevPassers,
      ];
      this.s = {stage: 'call', px, pv, py, baseY: plat.y, ritualSet: true, pole: true, candlesOn: true, ritualLamps: true, ritualShoes: true, gatherT: 0, handT: 0, asked: new Set(), cues: new Set(), lineClearAt: 0, wokeFromSleep: !!this.s?.wokeFromSleep, passers: prevPassers};
      return;
    }
    if (id === 'willing') {
      this.prepScene(w, {hauntLit: false, freeWalk: true});
      Trap.clock = 225; Sky.choose('midnight', true, false);
      Haunt.k = 0; Haunt.on = false;
      if (Own.place) Own.place.empty = true;
      const plat = (typeof Offering !== 'undefined' && Offering.place()) || {x: 6.2, v: 14.1, y: .45, top: .67};
      const px = plat.x + .02, pv = plat.v - .06, py = plat.top;
      if (w) {
        w.x = -.4; w.v = -12.5; w.f = 0; w.h = 0; w.y = Own.place.ground(w.x, w.v, .5);
      }
      const {lead, crowd} = this.buildRitualCrowd(plat, {ask: false, prefix: 'wcult'});
      const candles = [];
      for (let i = 0; i < 10; i++) {
        const k = i / 9;
        const cx = mix(-.2, px - .4, k), cv = mix(-9.5, pv - 2.6, k);
        candles.push([cx, Own.place.ground(cx, cv, .2), cv, i]);
      }
      this.actors = [
        {id: 'safePintu', look: this.PINTU, x: -2.8, y: Own.place.ground(-2.8, -11.5, .5), v: -11.5, h: PI, go: 1, gait: 0, show: true},
        {id: 'youBody', look: this.YOU, x: px, y: py, v: pv, h: PI + .45, go: 0, gait: 0, show: false},
        lead,
        ...crowd,
      ];
      this.s = {stage: 'walk', px, pv, py, baseY: plat.y, ritualSet: true, pole: true, candles, candlesOn: true, ritualLamps: true, ritualShoes: true, acceptT: 0, cues: new Set()};
      return;
    }
    if (id === 'retry') {
      this.prepScene(w, {hauntLit: false});
      Den.dark(1);
      this.s = {cues: new Set()};
    }
  },

  COLLEAGUES: [
    {id: 'Joy', male: true, look: {hair: 'curly', skin: '#a8693e', c: '#c2542e', wear: 'shirt', legs: '#2c3448', tall: .4}},
    {id: 'Tuli', male: false, look: {she: true, hair: 'long', skin: '#b87f52', c: '#6b4a8c', c2: '#d8c9e6', wear: 'kurta', tall: .45}},
    {id: 'Mampi', male: false, look: {she: true, hair: 'plait', skin: '#c08a5c', c: '#2f7f7a', c2: '#e7c25a', wear: 'kurta', tall: .3}},
    {id: 'Bikram', male: true, look: {hair: 'short', skin: '#a8693e', c: '#6f7a3c', wear: 'shirt', legs: '#3a3a3e', tall: .7}},
  ],

  calmCam(aspect) {
    const s = this.s, t = this.t, calm = Haunt.calm, out = s.deskOut || [-8.32, 3.72];
    const col = this.actors.find(a => a.id === 'colleague');
    let ex = s.sx, ey = s.py + 1.06, ev = s.sv, yawOff = 0, pitchOff = 0, fov = 56;
    if (calm) {
      const standK = t < 11.9 ? 0 : sm((t - 11.9) / 1.6);
      ex = mix(s.sx, out[0], standK);
      ey = mix(s.py + 1.06, s.py + 1.62, standK);
      ev = mix(s.sv, out[1], standK);
      fov = mix(56, 64, standK);
    } else if (t < 11.9) {
      // Subtle groggy wake drift & downward dip while rubbing eyes
      if (t < 4.5) {
        const dk = 1 - sm(t / 4.5);
        yawOff += .035 * sin(t * 1.1) * dk;
        pitchOff += .028 * cos(t * .9) * dk;
      }
      if (t >= 10.6) {
        const rk = sin(cl((t - 10.6) / 1.4, 0, 1) * PI);
        pitchOff += .16 * rk;
        yawOff += .08 * rk;
      }
    } else if (t < 12.4) {
      // Push-off brace dip before standing
      const bk = sm((t - 11.9) / .5);
      const dip = sin(bk * PI * .72);
      ey = s.py + 1.06 - .055 * dip;
      pitchOff += .15 * dip;
      yawOff += -.045 * dip;
      fov = mix(56, 57.5, bk);
    } else {
      // Two-step uneven heave with lateral friction & groggy head wobble
      const u = cl((t - 12.4) / 1.3, 0, 1);
      const rise = u < .45 ? sm(u / .45) * .68 : .68 + sm((u - .45) / .55) * .32;
      const dx0 = out[0] - s.sx, dv0 = out[1] - s.sv, len0 = hypot(dx0, dv0) || 1;
      const px0 = -dv0 / len0, pv0 = dx0 / len0;
      const side = .055 * sin(u * PI * 2) * (1 - u * .4);
      const bob = -.025 * sin(u * PI * 2);
      ex = mix(s.sx, out[0], rise) + px0 * side;
      ev = mix(s.sv, out[1], rise) + pv0 * side;
      ey = mix(s.py + 1.005, s.py + 1.62, rise) + bob;
      yawOff += .085 * sin(u * PI * 2.4) * (1 - u);
      pitchOff += .11 * (1 - u) * Math.cos(u * PI * 1.4);
      fov = u < .4 ? mix(57.5, 59, sm(u / .4)) : mix(59, 64, sm((u - .4) / .6));
    }
    const followK = col && t >= 11.2 ? sm((t - 11.2) / 1.8) : 0;
    const tx = mix(s.colX, col ? col.x : s.colX, followK);
    const tv = mix(s.colV, col ? col.v : s.colV, followK);
    const ty = mix(s.py + 1.50, s.py + 1.52, followK);
    const dx = tx - ex, dy = ty - ey, dv = tv - ev;
    return Renderer.camera(ex, ey, ev, atan2(dx, dv) + yawOff, -atan2(dy, hypot(dx, dv)) + pitchOff, fov * RAD, aspect, 0, 0, .06, 420);
  },

  shiftCam(aspect) {
    const s = this.s, {px, py, pv, y2, leadX, leadV} = s;
    if (s.stage === 'guard') {
      const guard = this.actors.find(a => a.id === 'guard');
      const tx = guard ? guard.x : px, ty = guard ? guard.y + 1.48 : py + 1.48, tv = guard ? guard.v : pv;
      const dx = tx - px, dy = ty - (py + 1.54), dv = tv - pv;
      return Renderer.camera(px, py + 1.54, pv, atan2(dx, dv), -atan2(dy, hypot(dx, dv)), 58 * RAD, aspect, 0, 0, .06, 420);
    }
    const dt_ = s.dirT || 0;
    // One continuous cut-free, shake-free shot: rock-still over right shoulder -> slow single-axis pull-back along +v
    const u = dt_ <= 4.4 ? 0 : (Haunt.calm ? 1 : sm((dt_ - 4.4) / 11.4));
    const k = dt_ <= 4.4 ? 0 : (Haunt.calm ? 1 : sm((dt_ - 4.4) / 5.0));
    const ex = 10.12, ey = mix(y2 + 1.58, y2 + 1.62, u), ev = mix(1.26, 4.58, u);
    const yaw0 = PI + .20, yaw1 = atan2(leadX - ex, leadV - ev);
    const yaw = yaw0 + ang(yaw1 - yaw0) * k;
    const pitch = mix(.08, .043, k);
    const fov = mix(46, 54, u) * RAD;
    return Renderer.camera(ex, ey, ev, yaw, pitch, fov, aspect, 0, 0, .06, 420);
  },

  once(key, fn) { if (this.s.cues.has(key)) return; this.s.cues.add(key); fn(); },

  tick(dt, w) {
    if (!this.on || this.ended) return;
    const t = this.t += dt, s = this.s, calm = Haunt.calm;
    if (this.id === 'lastday') {
      const walking = t < 15.0;
      if (walking) {
        const pace = 1.65 * (t < 1.0 ? sm(t) : 1), q = pace * dt;
        s.dist += q;
        const pt = this.followPath(s.path, s.dist);
        w.x = pt.x; w.v = pt.v; w.y = Own.place.ground(pt.x, pt.v, w.y + .2);
        w.h += ang(pt.h - w.h) * min(1, dt * 4);
        s.gait += q;
        Den.ride = {y: 1.60 + (calm ? 0 : .018 * abs(cos(s.gait * PI / .72))), pitch: .02, roll: calm ? 0 : .4 * sin(s.gait * PI / .72), fov: 64};
      }
      if (t >= 2.6 && t <= 4.2 && Trap.gate) Own.place.swing.set(Trap.gate.o.id, 1 - sm((t - 2.6) / 1.5));
      if (t >= 2.6) this.once('creak', () => Night?.creak?.(Trap.gate.x, Trap.gate.v, 1.1));
      if (t >= 4.1) this.once('shut', () => { Trap.link?.(1.1, w); Night?.thud?.(Trap.gate.x, Trap.gate.v); });
      if (t >= 5.4) this.once('cry', () => this.sound('cry', w));
      if (t >= 6.8 && t < 10.8) this.once('l1', () => this.line('', 'I didn’t hear that. Let’s just head back home.'));
      else if (t >= 10.8 && t < 15.0) this.once('l1c', () => this.line('', ''));
      Den.dark(t < 11.4 ? 0 : sm((t - 11.4) / 3.4));
      if (t >= 15.2 && t < 19.8) this.once('l2', () => this.line('', 'What a crazy night… damn that. Thank god it’s my last day. I’m over working with this app.'));
      const d = s.savedPintu ? 3.2 : 0;
      if (s.savedPintu && t >= 20.0) this.once('pback', () => { this.sound('tap'); this.line('', 'Pintu texted back: ‘Reached home bro, see you tomorrow.’'); });
      if (t >= 20.2 + d && t < 23.0 + d) this.once('l3', () => { this.sound('key'); this.line('', 'Subject: Resignation — Effective Immediately.'); });
      if (t >= 23.2 + d && t < 25.4 + d) this.once('l4', () => { this.sound('key'); this.line('', 'Thank you for the opportunity. Today will be my last working day.'); });
      if (t >= 25.6 + d && t < 27.0 + d) this.once('l5', () => { this.sound('tap'); this.line('', 'Mail sent.'); });
      if (t >= 27.3 + d && t < 28.6 + d) this.once('l6', () => { this.sound('tap'); this.line('', 'Uninstall SmartQrNav?'); });
      if (t >= 28.8 + d && t < 30.1 + d) this.once('l7', () => { this.sound('tap'); this.line('', 'Uninstalling…'); });
      if (t >= 30.3 + d && t < 31.4 + d) this.once('l8', () => { this.sound('done'); this.line('', 'SmartQrNav uninstalled.'); });
      if (t >= 31.5 + d && !s.doneRedirect) {
        s.doneRedirect = true;
        if (s.savedPintu) { this.retryRun = false; this.setPintuTaken(false); }
        this.record('lastday');
        try {
          sessionStorage.setItem('uninstalled_sim', '1');
          sessionStorage.setItem('ending_banner', 'LAST DAY · SMARTQRNAV UNINSTALLED');
        } catch {}
        location.href = 'index.html?campus=simulator';
      }
      return;
    }

    if (this.id === 'shift') {
      const guard = this.actors.find(a => a.id === 'guard');
      if (s.stage === 'guard') {
        if (guard && t < 1.8) {
          const k = sm(t / 1.8);
          guard.x = mix(s.gx0, s.gx1, k); guard.v = mix(s.gv0, s.gv1, k);
          guard.y = Own.place.ground(guard.x, guard.v, s.py + .2); guard.gait += dt * 1.4; guard.go = 1 - sm((t - 1.5) / .3);
        } else if (guard) {
          guard.go = 0; guard.mouth = (t >= 1.8 && t < 4.4) || (t >= 6.6 && t < 11.8) ? .5 + .5 * sin(t * 13) : 0;
        }
        const g1 = s.atGate ? 'Hey… what are you still doing out here at four in the morning?' : s.isIndoors ? 'Hey… what are you still doing inside? It’s four in the morning.' : 'Hey… why are you still on campus at four in the morning?';
        if (t >= 1.8) this.once('s1', () => this.line('Guard', g1, 2.7, w));
        if (t >= 4.6) this.once('s2', () => this.line('', 'The gate was locked—someone was upstairs, the lights went out—'));
        if (t >= 6.6) this.once('s3', () => this.line('Guard', 'Locked? No, the gate wasn’t locked at all. Nobody’s inside either.', 2.8, w));
        if (t >= 9.4) this.once('s3b', () => this.line('Guard', 'No worries, you can walk out now. It’s safe… you look kinda worried.', 2.8, w));
        Den.dark(t < .6 ? 1 - sm(t / .6) : 0);
        if (t >= 12.2) {
          // Hand control back so player walks freely out the Main Gate (Director's Room doors locked!)
          s.stage = 'walkout';
          s.outX = w.x; s.outV = w.v;
          this.lift = undefined;
          this.freeWalk = true; Haunt.frozen = 0; this.camFn = null;
          this.cinema(false); this.line('', '');
          if (Trap.gate) { Own.place.swing.set(Trap.gate.o.id, 1); Trap.gate.wing.off = false; Trap.gate.bar.off = true; }
          const lockedDoors = [];
          for (const d of Own.place.doors || []) {
            if (d.f === 2 && d.o.x > 6 && d.o.v < 6.5) {
              lockedDoors.push({d, shut: d.shut, open: d.open});
              d.shut = true; d.open = false;
            }
          }
          s.lockedDoors = lockedDoors;
          this.use?.back?.();
        }
        return;
      }
      if (s.stage === 'walkout') {
        const walkedOut = s.startOut ? hypot(w.x - s.outX, w.v - s.outV) >= 4.0 : (w.f === 0 && w.v < -59.5);
        if (walkedOut) {
          s.stage = 'fadeOut'; s.fadeT = 0;
          this.freeWalk = false; Haunt.frozen = 1; this.use?.free?.();
          this.cinema(true); this.line('', '');
        }
        return;
      }
      if (s.stage === 'fadeOut') {
        const ft = s.fadeT += dt;
        if (ft < .85) {
          w.x += sin(w.h) * dt * .85; w.v += cos(w.h) * dt * .85;
          if (Own.place) w.y = Own.place.ground(w.x, w.v, w.y + .2);
        }
        Den.dark(sm(ft / .85));
        if (ft >= 1.15) {
          // Switch behind solid black (Den.dark === 1) — zero 1-frame snap/flash
          Den.dark(1);
          s.stage = 'director'; s.dirT = 0;
          this.lift = 0;
          Trap.clock = 352;
          Sky.override = Sky.made(8.0, 112, 352);
          Haunt.on = false; Haunt.k = .88; Haunt.alive = 0; Haunt.torch = 0;
          const hiddenBlind = Own.L?.objects?.find(o => o.f === 2 && o.m === 'blind' && abs(o.x - 9.66) < .5 && abs(o.v - .13) < .5) || null;
          if (hiddenBlind) hiddenBlind.hidden = true;
          s.hiddenBlind = hiddenBlind;
          const y2 = s.y2, leadX = s.leadX, leadV = s.leadV;
          const baseCast = typeof Dawn !== 'undefined' && Dawn.CAST?.length ? Dawn.CAST : this.CULT;
          const moreCast = typeof Photos !== 'undefined' && Photos.all ? Photos.all().filter(p => p.to >= Photos.FROM + Photos.N - 1 && !p.taken) : [];
          const cast = [...baseCast, ...moreCast];
          const leadLook = typeof Photos !== 'undefined' && Photos.LEAD ? Photos.LEAD : this.MYSTIC;
          // 23 believers placed strictly inside natural south-wall shadow & |ax - 10.12| >= 0.72 corridor
          const roomSpots = [
            // Left wing (strictly inside natural south-wall shadow, north of the diagonal sunbeam)
            [9.28, 2.84],
            [8.82, 3.46], [9.34, 3.52],
            [8.46, 4.08], [9.22, 4.14],
            [8.08, 4.66], [8.68, 4.72], [9.30, 4.76],
            [7.86, 5.02], [8.44, 5.05],
            // Right wing (east of the sunbeam & visitor chairs, 100% in natural wall shadow)
            [10.92, 1.38], [11.72, 1.44],
            [10.90, 2.02], [11.76, 2.08],
            [10.88, 2.66], [11.74, 2.62],
            [10.88, 3.36], [10.92, 3.98],
            [11.76, 4.04], [12.56, 3.96],
            [13.42, 3.74], [14.12, 4.18], [13.38, 4.46],
          ];
          this.actors = [
            {id: 'youBody', look: this.YOU, x: 6.2, y: Own.place.ground(6.2, -62.0, .5), v: -62.0, h: atan2(20, -12), go: 1, gait: 0, show: true},
            {id: 'lead', look: leadLook, x: leadX, y: y2, v: leadV, h: PI, go: 0, gait: 0, show: true},
            ...roomSpots.map(([ax, av], i) => ({id: 'cult' + i, look: cast[i % cast.length], x: ax, y: y2, v: av, h: atan2(leadX - ax, leadV - av), go: 0, gait: 0, show: true})),
          ];
          this.camFn = aspect => this.shiftCam(aspect);
        }
        return;
      }
      // Stage 3: 'director' — locked anger shot over shoulder -> slow single-axis pull-back to last person -> fade to black
      const dt_ = s.dirT += dt;
      const youA = this.actors.find(a => a.id === 'youBody');
      if (youA) {
        const u = cl(dt_ / 16.4, 0, 1);
        youA.x = mix(6.2, 26.0, u); youA.v = mix(-62.0, -74.0, u);
        youA.y = Own.place.ground(youA.x, youA.v, .5);
        youA.gait += dt * 1.45; youA.go = .9;
      }
      const lead = this.actors.find(a => a.id === 'lead');
      if (lead && dt_ >= 4.4) {
        const k = calm ? 1 : sm((dt_ - 4.4) / 2.4);
        lead.h = PI + ang(.58 - PI) * k;
        lead.mouth = (dt_ >= 6.6 && dt_ < 10.0) || (dt_ >= 10.8 && dt_ < 14.0) ? .5 + .5 * sin(dt_ * 10) : 0;
      }
      if (dt_ >= 6.6) this.once('s4', () => this.line('Man in yellow', 'Let him go. The gate never lets them leave for long.', 3.4, w));
      if (dt_ >= 10.8) this.once('s5', () => this.line('Man in yellow', 'When he returns… the chair will still be warm.', 3.2, w));
      Den.dark(dt_ < .25 ? 1 : dt_ < 1.65 ? 1 - sm((dt_ - .25) / 1.4) : dt_ > 14.6 ? sm((dt_ - 14.6) / 2.0) : 0);
      if (dt_ >= 16.6) {
        this.record('shift');
        this.toMorning('09:30', '09:30 · SHIFT CHANGE');
      }
      return;
    }

    if (this.id === 'sleep' && this.sleep) {
      const sl = this.sleep;
      sl.t += dt;
      if (sl.targetId === 'calm') {
        Den.dark(1);
        this.lids(0);
        if (sl.t >= 1.4) {
          this.sleep = null;
          this.on = false;
          this.start('calm', w);
        }
        return;
      }
      if (sl.stage === 'curtain') {
        Den.dark(1);
        this.lids(0);
        if (sl.t >= 1.4 && !sl.cues.has('wakeSnd')) {
          sl.cues.add('wakeSnd');
          this.sound('steps', w);
          this.line('Voice', 'Come downstairs. Quickly. They caught someone.', 2.6, w);
        }
        if (sl.t >= 2.6 && !sl.cues.has('wakeSnd2')) {
          sl.cues.add('wakeSnd2');
          this.line('Voice', 'By the library—hurry, before sunrise!', 2.6, w);
        }
        if (sl.t >= 3.2) {
          sl.stage = 'open'; sl.t = 0;
          this.sound('sigh', w); // 5C: soft exhale on wake-up
          // 5A: Missed 03:24 AM message from Pintu (also persisted to Xhatsapp)
          this.sound('vibe', w);
          if (typeof Desk !== 'undefined') {
            Desk.recordPintuNight?.();
            Desk.ping?.('Pintu · 03:24 AM', 'guard said light is on. coming inside to check');
          }
        }
        return;
      }
      if (sl.stage === 'open') {
        const k = sm(sl.t / 1.8);
        Den.dark(1 - k);
        this.lids(k);
        // 5B: stride hurried passers right outside the hiding spot door / stall floor gap
        for (const p of sl.passers) {
          p.x += p.dx * dt; p.v += p.dv * dt; p.gait += hypot(p.dx, p.dv) * dt;
          if ((p.life -= dt) <= 0) p.show = false;
        }
        if (sl.t >= 1.8) {
          const target = sl.targetId, keepHide = sl.keepHide, passers = sl.passers;
          this.sleep = null; this.lids(1); Den.dark(0);
          this.on = false;
          this.s = {keepHide, wokeFromSleep: true, passers};
          this.start(target, w);
        }
      }
      return;
    }

    if (this.id === 'calm') {
      const col = this.actors.find(a => a.id === 'colleague');
      Den.dark(t < .45 ? 1 - sm(t / .45) : 0);
      // Soft blurry eye-opening with squint against morning light (0.0 .. 4.0 s)
      let open = 1, blur = 0, bright = 1;
      if (t < 4.0) {
        if (calm) {
          open = sm(t / 1.8); blur = 10 * (1 - open); bright = 1;
        } else if (t < 1.35) {
          const k = sm(t / 1.35);
          open = mix(.02, .56, k); blur = mix(18, 8, k); bright = mix(1.22, 1.16, k);
        } else if (t < 1.85) {
          const k = sm((t - 1.35) / .50);
          open = mix(.56, .14, k); blur = mix(8, 11.5, k); bright = mix(1.16, 1.10, k);
        } else if (t < 2.45) {
          const k = sm((t - 1.85) / .60);
          open = mix(.14, .64, k); blur = mix(11.5, 5.5, k); bright = mix(1.10, 1.05, k);
        } else if (t < 2.90) {
          open = t < 2.67 ? mix(.64, .28, sm((t - 2.45) / .22)) : mix(.28, .82, sm((t - 2.67) / .23));
          const k = sm((t - 2.45) / .45);
          blur = mix(5.5, 3.0, k); bright = mix(1.05, 1.02, k);
        } else {
          const k = sm((t - 2.90) / 1.10);
          open = mix(.82, 1, k); blur = mix(3.0, 0, k); bright = mix(1.02, 1.0, k);
        }
      }
      if (t >= 10.6 && t < 12.0) {
        s.rubK = sin(cl((t - 10.6) / 1.4, 0, 1) * PI);
        const rubOpen = 1 - .92 * sm(s.rubK);
        open = min(open, rubOpen);
        blur = max(blur, 7.5 * s.rubK);
      } else {
        s.rubK = 0;
      }
      s.braceK = t >= 11.9 && t < 12.7 ? sin(cl((t - 11.9) / .8, 0, 1) * PI) : 0;
      if (t >= 12.4 && t < 13.8) {
        const rush = sin(cl((t - 12.4) / 1.35, 0, 1) * PI);
        blur = max(blur, 5.2 * rush);
        if (t >= 12.75 && t < 13.6) {
          const bk = t < 13.0 ? mix(1, .22, sm((t - 12.75) / .25)) : mix(.22, 1, sm((t - 13.0) / .6));
          open = min(open, bk);
        }
      }
      this.lids(open);
      const st = Den.el?.('stage');
      if (st) st.style.filter = blur > .15 || bright > 1.005 ? `blur(${blur.toFixed(1)}px) brightness(${bright.toFixed(2)})` : '';
      // Title appears right on wake-up and stays until standing up cleanly
      if (t >= .60) this.once('c0', () => this.revealBanner('09:55 · JUST ANOTHER SHIFT', 13600));
      if (col) {
        if (t < 4.4) { col.mouth = .24; col.lean = .24; col.nod = .48; }
        else if (t < 7.2) { const k = sm((t - 4.4) / 2.2); col.mouth = .5 + .5 * sin(t * 12); col.lean = mix(.24, .18, k); col.nod = mix(.48, .34, k); }
        else if (t < 9.0) { col.mouth = 0; }
        else if (t < 11.2) { const k = sm((t - 9.0) / 1.8); col.mouth = .5 + .5 * sin(t * 12); col.lean = mix(.18, 0, k); col.nod = mix(.34, 0, k); }
        else {
          col.mouth = 0; col.lean = 0; col.nod = 0;
          s.walkDist += dt * 1.15;
          const pt = this.followPath([[-9.05, 3.95], [-10.45, 4.32], [-11.85, 4.55]], s.walkDist);
          col.x = pt.x; col.v = pt.v; col.y = Own.place.ground(pt.x, pt.v, s.py + .2);
          col.h += ang(pt.h - col.h) * min(1, dt * 6);
          col.go = pt.done ? 0 : .85;
          col.gait += dt * 1.15;
        }
      }
      if (t >= 4.4) this.once('c1', () => this.line(s.colleague.id, 'Hey… wake up. You looked super tensed—did you work the whole night here?', 2.8, w));
      if (t >= 7.4) this.once('c2', () => this.line('', '…Yeah. Almost done.'));
      if (t >= 9.0) this.once('c3', () => this.line(s.colleague.id, s.colleague.male ? 'Man, it’s almost ten. Go get some coffee or something.' : 'It’s almost ten already. Go get some coffee or something.', 2.6, w));
      if (t >= 11.6) this.once('c3c', () => this.line('', ''));
      if (t >= 14.2) {
        this.record('calm');
        const out = s.deskOut || [-8.32, 3.72];
        const cx = col ? col.x : s.colX, cv = col ? col.v : s.colV, cy = col ? col.y : s.py, ch = col ? col.h : PI;
        w.x = out[0]; w.v = out[1]; w.y = Own.place.ground(out[0], out[1], w.y + .2);
        w.h = atan2(cx - out[0], cv - out[1]);
        if (typeof Folk !== 'undefined') {
          Folk.calmWalk = {id: s.colleague.id, x: cx, v: cv, y: cy, h: ch};
          Folk.due = true;
        }
        if (typeof Bag !== 'undefined') Bag.unequipAll?.({quiet: true});
        this.toMorning('09:55', '', true);
        w.cane = false;
      }
      return;
    }

    if (this.id === 'loop') {
      if (typeof Sprint !== 'undefined') Sprint.reset?.();
      if (s.stage === 'leadin') {
        if (hypot(w.x - s.startX, w.v - s.startV) >= 6.5) {
          s.stage = 'walk'; s.walkT = 0;
          s.dir = (w.x - s.startX) >= 0 ? 1 : -1;
          s.pathOut = s.dir > 0
            ? [[w.x, w.v], [18, -73.8], [32, -76.2], [48, -79.2]]
            : [[w.x, w.v], [-14, -71.8], [-32, -72.2], [-50, -73.2]];
          s.pathBack = s.dir > 0
            ? [[-24, -73.0], [-8, -72.2], [3.5, -67.5], [5.6, -63.8]]
            : [[34, -76.5], [16, -73.4], [7.8, -68.0], [6.2, -63.8]];
          this.freeWalk = false; Haunt.frozen = 1; this.use?.free?.();
          document.body.classList.remove('cinema-soft');
          this.cinema(true);
        }
        return;
      }
      const wt = s.walkT += dt;
      if (wt < 4.5) {
        const pt = this.followPath(s.pathOut, sm(wt / 4.5) * 14.0);
        w.x = pt.x; w.v = pt.v; w.y = Own.place.ground(pt.x, pt.v, w.y + .2);
        w.h += ang(pt.h - w.h) * min(1, dt * 4);
        Den.ride = {y: 1.60 + (calm ? 0 : .016 * abs(cos(wt * 1.45 * PI / .72))), pitch: .02, roll: calm ? 0 : .35 * sin(wt * 1.45 * PI / .72), fov: 64};
      } else if (wt < 6.0) {
        Den.dark(sm((wt - 4.5) / 1.0) * .85);
        if (wt >= 5.2 && !s.wrapped) {
          s.wrapped = true;
          if (Trap.gate) { Own.place.swing.set(Trap.gate.o.id, 1); Trap.gate.wing.off = false; Trap.gate.bar.off = true; }
          const pt = s.pathBack[0];
          w.x = pt[0]; w.v = pt[1]; w.y = Own.place.ground(pt[0], pt[1], w.y + .2);
          w.h = atan2(s.pathBack[1][0] - pt[0], s.pathBack[1][1] - pt[1]);
        }
      } else {
        Den.dark(max(0, .85 * (1 - sm((wt - 6.0) / 1.4))));
        const u = sm((wt - 6.0) / 5.2), total = this.followPath(s.pathBack, 0).end;
        const pt = this.followPath(s.pathBack, u * total);
        w.x = pt.x; w.v = pt.v; w.y = Own.place.ground(pt.x, pt.v, w.y + .2);
        const targetH = u > .82 ? mix(pt.h, 0, sm((u - .82) / .18)) : pt.h;
        w.h += ang(targetH - w.h) * min(1, dt * 4.5);
        const bob = u < .95 && !calm ? .016 * abs(cos(wt * 1.45 * PI / .72)) : 0;
        Den.ride = {y: 1.60 + bob, pitch: .02, roll: u < .95 && !calm ? .32 * sin(wt * 1.45 * PI / .72) : 0, fov: 64};
      }
      if (wt >= 1.2) this.once('v1', () => { this.sound('vibe'); this.line('', 'Reminder: Charger left inside.'); });
      if (wt >= 4.4) this.once('v1c', () => this.line('', ''));
      if (wt >= 9.0) this.once('v2', () => this.line('', '…Wait. Didn’t I just pass that?'));
      if (wt >= 12.0) {
        this.record('loop');
        this.toMidnight('02:50 · THE GATE WAS OPEN', true);
      }
      return;
    }

    if (this.id === 'pintu') {
      if (s.passers?.length) {
        for (const p of s.passers) if (p.show) {
          p.x += p.dx * dt; p.v += p.dv * dt; p.gait += hypot(p.dx, p.dv) * dt;
          if ((p.life -= dt) <= 0) p.show = false;
        }
      }
      if (s.stage === 'call') {
        if (!s.wokeFromSleep) {
          if (t >= .8) this.once('pc1', () => this.line('Voice', 'Come downstairs. Quickly. They caught someone.', 3.4, w));
          if (t >= 4.6) this.once('pc2', () => this.line('Voice', 'By the library. Before sunrise.', 3.4, w));
          if (t >= 8.4) this.once('pc3', () => this.line('', ''));
        } else if (t >= 2.2) {
          this.once('pc_w', () => this.line('', ''));
        }
        if (w.f === 0 && hypot(w.x - s.px, w.v - s.pv) < 6.8) {
          s.stage = 'gather'; s.gatherT = 0;
        }
        return;
      }
      if (s.stage === 'gather') {
        const gt = s.gatherT += dt;
        if (s.lineClearAt && t >= s.lineClearAt) { s.lineClearAt = 0; this.line('', ''); }
        if (gt >= .3) this.once('pg1', () => this.line('', '…No. Pintu?'));
        if (gt >= 3.6) this.once('pg2', () => this.line('', 'He came looking for me. Without a phone.'));
        if (gt >= 7.2) this.once('pg3', () => this.line('', 'It was always going to be someone. Me, or whoever walked in.'));
        if (gt >= 11.2) this.once('pg4', () => this.line('', 'Poor Pintu…'));
        if (gt >= 14.2) this.once('pg5', () => this.line('', ''));
        if ((s.asked.size >= 2 && gt > 13) || gt > 28) this.beginHandover(w);
        return;
      }
      if (s.stage === 'handover') {
        const ht = s.handT += dt;
        if (ht >= .1) this.once('ph0', () => {
          Sky.choose('05:55', true, false);
          for (const a of this.actors) if (a.id !== 'pintu') a.show = false;
        });
        Den.dark(ht < 1.1 ? 1 - sm(ht / 1.1) : ht > 7.6 ? sm((ht - 7.6) / 1.4) : 0);
        const pintu = this.actors.find(a => a.id === 'pintu');
        if (pintu) {
          pintu.handK = sm((ht - .5) / 2.2);
          pintu.mouth = ((ht >= 2.1 && ht < 4.5) || (ht >= 5.0 && ht < 7.5)) ? .5 + .5 * sin(t * 11) : 0;
        }
        if (ht >= 2.1) this.once('ph1', () => this.line('Pintu', '…Bro? Your stick? And your phone?', 2.6, w));
        if (ht >= 5.0) this.once('ph2', () => this.line('Pintu', '…It’s okay, bro. Just go home.', 3.4, w));
        if (ht >= 8.8) {
          this.setPintuTaken(true);
          this.record('pintu');
          this.showCard('In Your Place', 'You stayed hidden until dawn. Pintu walked in looking for you.', [
            {label: 'Next morning (09:30 AM)', fn: () => this.toAftermathMorning()},
          ]);
        }
      }
      return;
    }

    if (this.id === 'willing') {
      const sp = this.actors.find(a => a.id === 'safePintu');
      if (sp && sp.show) {
        if (sp.v > -36) {
          sp.v -= dt * 1.15; sp.x = mix(-2.8, -1.2, cl((-11.5 - sp.v) / 24.5));
          sp.y = Own.place.ground(sp.x, sp.v, .5); sp.gait += dt * 1.15; sp.go = 1;
        } else { sp.show = false; }
      }
      if (s.stage === 'walk') {
        if (t >= .6) this.once('w1', () => this.line('', '03:45 AM. The glass door stands open.'));
        if (t >= 4.2) this.once('w2', () => this.line('', 'He made it out.'));
        if (t >= 7.8) this.once('w3', () => this.line('', ''));
        if (w.f === 0 && hypot(w.x - s.px, w.v - s.pv) < 2.3) this.beginAccept(w);
        return;
      }
      if (s.stage === 'accept') {
        const at = s.acceptT += dt;
        const lead = this.actors.find(a => a.id === 'lead');
        if (lead) lead.mouth = at >= 2.8 && at < 6.0 ? .5 + .5 * sin(t * 10) : 0;
        if (at >= 2.8) this.once('wa2', () => this.line('Man in yellow', 'Thank you. He gets to go home.', 3.2, w));
        if (typeof Blind !== 'undefined') Blind.show?.(at > 5.0 ? sm((at - 5.0) / 2.2) : 0, at, dt);
        Den.dark(at > 6.2 ? sm((at - 6.2) / 1.8) : 0);
        if (at >= 8.2) this.toBlindMorning();
      }
      return;
    }

    if (this.id === 'retry') {
      Den.dark(1);
      if (t >= .6) this.once('rt1', () => {
        this.sound('tap');
        if (typeof Desk !== 'undefined') {
          const p = Desk.ensureChats?.().pintu;
          if (p) p.log.push(['You', '02:50', 'Don’t come inside tonight, Pintu. I’m fine.']);
        }
        this.line('Me', 'Don’t come inside tonight, Pintu.');
      });
      if (t >= 3.4) {
        this.retryRun = true;
        this.toMidnight();
      }
    }
  },

  draw(r) {
    if (!this.on) return;
    r.rise = 0;
    const s = this.s;
    if (s?.ritualSet && typeof Offering !== 'undefined' && Offering.drawSet) {
      Offering.drawSet(r, {
        stage: 4, pole: !!s.pole, rope: false, t: this.t,
        candles: !!s.candlesOn, lamps: !!s.ritualLamps, shoes: !!s.ritualShoes,
        bowls: !!s.candlesOn, rug: true, glassesCane: false,
      });
    } else if (s?.pole) {
      const a = s.px - .265 * sin(PI + .45), c = s.pv - .265 * cos(PI + .45);
      r.bar([a, s.py, c], [a, s.py + 2.15, c], .036, [.52, .47, .24]);
      for (const q of [.35, .72, 1.1, 1.5, 1.9]) r.bar([a, s.py + q, c], [a, s.py + q + .018, c], .041, [.40, .35, .17]);
    }
    if (s?.candlesOn && s?.candles && typeof Offering !== 'undefined' && Offering.light) {
      for (const [cx, cy, cv, n] of s.candles) Offering.light(r, cx, cy, cv, .15, n);
    }
    for (const a of this.actors) {
      if (!a.show) continue;
      const hk = a.handK ?? 1;
      const handArms = a.hasCanePhone
        ? q => q < 0
          ? [[-.20, mix(.48, .54, hk) + .76, mix(.30, .34, hk)], [-.27, 1.12, .10]]
          : [[.18, mix(.48, .56, hk) + .76, mix(.30, .36, hk)], [.26, 1.12, .10]]
        : a.hold
          ? q => [[q * .026, 1.13, .205], [q * .29, 1.10, .05]]
          : a.lead && s?.stage === 'accept'
            ? q => [[q * .36, 1.72, .28], [q * .38, 1.38, .12]]
            : null;
      Photos.figure(r, a.x, a.y, a.v, a.look, {
        h: a.h, gait: a.gait || 0, go: a.go || 0, mouth: a.mouth || 0,
        sit: a.sit, dark: a.dark, shut: a.shut, bare: a.bare, lean: a.lean || 0, nod: a.nod || 0,
        ...(handArms ? {arms: handArms} : null),
      });
      if (a.tied) {
        const rope = [.56, .43, .26];
        for (const ry of [.78, .92, 1.06]) {
          let prev = null;
          for (let i = 0; i <= 14; i++) {
            const ang_ = i / 14 * PI * 2, q = [a.x + sin(ang_) * .24, a.y + ry, a.v + cos(ang_) * .24];
            if (prev) r.bar(prev, q, .0125, rope);
            prev = q;
          }
        }
      }
      if (a.hasCanePhone) {
        const sn = sin(a.h), cs = cos(a.h), k = cl(a.handK ?? 1, 0, 1);
        const reach = mix(.66, .34, k), lift = mix(.08, 0, k);
        // White cane (grip + shaft + red tip) placed into Pintu's left hand
        const lg = [a.x - cs * .20 + sn * reach, a.y + .54 + lift, a.v + sn * .20 + cs * reach];
        const lt = [a.x - cs * .32 + sn * (reach + .52), a.y + .06, a.v + sn * .32 + cs * (reach + .52)];
        const on = t => lg.map((q, i) => mix(q, lt[i], t));
        r.bar(lg, on(.22), .013, [.06, .06, .07]);
        r.bar(on(.22), on(.86), .010, [.94, .94, .92]);
        r.bar(on(.86), lt, .011, [.76, .12, .10]);
        // SmartQrNav phone with faint glowing screen placed into Pintu's right hand
        const px = a.x + cs * .18 + sn * (reach + .02), py = a.y + .52 + lift, pv = a.v - sn * .18 + cs * (reach + .02);
        r.cube(px, py, pv, .072, .135, .016, a.h, [.08, .09, .13]);
        r.cube(px + sn * .009, py + .008, pv + cs * .009, .062, .118, .004, a.h, [.36, .30, .72]);
      }
      if (a.stick) {
        const sn = sin(a.h), cs = cos(a.h);
        r.bar([a.x + cs * .28 + sn * .08, a.y + .96, a.v - sn * .28 + cs * .08], [a.x + cs * .30 + sn * .22, a.y + .06, a.v - sn * .30 + cs * .22], .014, [.24, .16, .10]);
      }
      if (a.cup) {
        const sn = sin(a.h), cs = cos(a.h);
        r.orb(a.x + cs * .26 + sn * .22, a.y + 1.02, a.v - sn * .26 + cs * .22, .036, .048, [.94, .92, .88]);
      }
    }
    if (this.id === 'calm' && r.fpArm && !Haunt.calm && s) {
      if (s.rubK > .02) {
        const rk = sm(s.rubK), rub = .042 * sin((this.t - 10.6) * 11);
        r.fpArm(
          [mix(.38, .33, rk), mix(-.52, -.32, rk), mix(-.04, -.02, rk)],
          [mix(.32, .25 + rub * .4, rk), mix(-.44, -.17, rk), .14],
          [mix(.22, .05 + rub, rk), mix(-.34, .03 + .015 * cos((this.t - 10.6) * 11), rk), mix(.28, .23, rk)],
          0, 1.05
        );
      }
      if (s.braceK > .02) {
        const bk = sm(s.braceK);
        r.fpArm(
          [-.36, mix(-.50, -.38, bk), -.04],
          [-.28, mix(-.40, -.26, bk), .14],
          [-.18, mix(-.34, -.16, bk), .30],
          0, 1.05
        );
      }
    }
  },

  syncFx(cam) {
    const e = this.el('shift-fx'); if (!e) return;
    const on = this.on && this.id === 'shift' && this.s?.stage === 'director' && !!cam;
    if (!on) { e.hidden = true; return; }
    const n = Renderer.project(cam, 10.22, this.s.y2 + 1.65, 0);
    if (!n || n[2] < .15) { e.hidden = true; return; }
    e.hidden = false;
    const sx = ((n[0] + 1) * 50).toFixed(2) + '%';
    const sy = ((1 - n[1]) * 50).toFixed(2) + '%';
    const rad = cl(52 / max(n[2], .9), 18, 54).toFixed(1) + 'vmin';
    const bo = '0.88';
    e.style.setProperty('--sx', sx);
    e.style.setProperty('--sy', sy);
    e.style.setProperty('--br', rad);
    e.style.setProperty('--bo', bo);
  },
};
