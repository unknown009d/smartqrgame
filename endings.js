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
    {name: 'Bystander', text: 'Be happy it’s not you.'},
    {name: 'Bystander', text: 'Stay back. Don’t make it worse.'},
    {name: 'Watcher', text: 'Every year the chair has to be filled. You stayed inside… so he walked in.'},
    {name: 'Watcher', text: 'He came looking for you. Let it finish.'},
    {name: 'Figure', text: ''},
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
  cinema(on, lock = false) {
    document.body.classList.toggle('cinema', !!on);
    document.body.classList.toggle('cinema-lock', !!on && (lock || !this.freeWalk));
  },
  CALL_LINES: [
    'They have found another one.',
    'Come downstairs. Quickly. They caught someone.',
    'By the library—hurry, before sunrise.',
    'Move, move. It’s starting already.',
    'Everyone’s already gathered downstairs.',
    'Go check—do you know who it is?',
    'You need to come see this.',
  ],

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
    if (!text) { e.hidden = true; e.textContent = ''; delete e.dataset.sung; Murmur?.stop?.(); return; }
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
  /** Italic sung ritual chant subtitle (does not override an active spoken line). */
  sung(text, dur = 3.0) {
    if (!this.s) return;
    if (this.s.lineClearAt && this.t < this.s.lineClearAt) return;
    const e = this.el('lines'); if (!e) return;
    e.dataset.sung = '';
    e.textContent = text;
    e.hidden = false;
    this.s.sungClearAt = this.t + dur;
  },
  /** Walking resistance when pressing into the Ending 4 ritual crowd. */
  crowdSlow(w) {
    if (!this.on || this.id !== 'pintu' || this.s?.stage !== 'gather' || !w) return 1;
    if (hypot(w.x - this.s.px, w.v - this.s.pv) < 5.05) return .30;
    for (const a of this.actors) {
      if (a.show && a.id.startsWith('crowd') && hypot(a.x - w.x, a.v - w.v) < .95) return .30;
    }
    return 1;
  },
  ritualChantSpots(s) {
    const {px, pv} = s, fH = PI + .45;
    const at = (r, a) => [px + sin(fH + a) * r, pv + cos(fH + a) * r];
    return [[2.1, .3], [2.9, -.35], [2.9, .75], [3.6, .1]].map(q => at(...q));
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
    if (sl.from === 'hide' && document.body.classList.contains('raised')) {
      this.cancelSleep();
      return;
    }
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
    this.use?.lowerPhone?.();
    if (typeof Desk !== 'undefined') Desk.clearPing?.();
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
    this.actors = [];
    if (sl.targetId === 'pintu' && typeof Desk !== 'undefined') Desk.recordPintuNight?.();
  },

  prepScene(w, {hauntLit = false, freeWalk = false, keepHide = false} = {}) {
    if (typeof Wheel !== 'undefined') Wheel.close?.();
    if (typeof Bag !== 'undefined') Bag.close?.();
    if (typeof Inspect !== 'undefined') Inspect.end?.();
    if (typeof Desk !== 'undefined' && Desk.app) Desk.leave?.();
    if (typeof Desk !== 'undefined' && Desk.on) Desk.close?.(keepHide);
    if (typeof Desk !== 'undefined') Desk.clearPing?.();
    this.use?.lowerPhone?.();
    const st = Den.el?.('stage'); if (st) st.style.filter = '';
    Den.s = null;
    document.body.classList.remove('dragged', 'wasted', 'waking', 'pried', 'low');
    if (!keepHide) document.body.classList.remove('hiding');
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
    if (typeof Bag !== 'undefined') { Bag.hasNote = false; Bag.drop?.('note'); Bag.unequipAll?.({quiet: true}); }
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
    if (this.id === 'pintu' && typeof Choir !== 'undefined') Choir.hush?.();
    if (typeof Loop !== 'undefined') Loop.suppress = false;
    Sky.override = null; Sky.keptAt = -1e9;
    const sfx = this.el('shift-fx'); if (sfx) sfx.hidden = true;
    const lEl = this.el('lids'); if (lEl) lEl.classList.remove('soft-wake');
    const stEl = Den.el?.('stage'); if (stEl) stEl.style.filter = '';
    this.on = false; this.id = ''; this.s = null; this.camFn = null; this.lift = undefined;
    this.actors = []; this.ended = false; this.hauntLit = false; this.freeWalk = false; this.t = 0;
    this.sleep = null; this.warnBlink = 0; this.lids(1);
    this.cinema(false);
    document.body.classList.remove('cinema-lock');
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
    if (Trap.hide || (Trap.lateHideTime >= 210 && Trap.lateHideTime / max(1, Trap.lateTotalTime) >= .70)) {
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
      if (Trap.hide || !Haunt.sees(w, {x: this.s.px, v: this.s.pv})) return null;
      let best = null, bestD = 3.6;
      for (const a of this.actors) {
        if (!a.show) continue;
        if (a.id === 'pintu') {
          const d = hypot(a.x - w.x, a.v - w.v);
          if (d < 6.4 && abs(ang(atan2(a.x - w.x, a.v - w.v) - w.h)) < 1.15 && d < bestD + 2.8) {
            bestD = d;
            best = {p: [a.x, a.y + 1.25, a.v], text: 'Try to push through', do: () => this.beginClimax(w)};
          }
          continue;
        }
        if (a.askLine === undefined || this.s.asked.has(a.id)) continue;
        const d = hypot(a.x - w.x, a.v - w.v);
        if (d < bestD && abs(ang(atan2(a.x - w.x, a.v - w.v) - w.h)) < 1.15 && Haunt.sees(w, a)) {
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
    if (this.id === 'pintu' && this.s?.stage === 'tray' && this.s.tray && !this.s.gearPlaced) {
      const [tx, tv] = this.s.tray, d = hypot(tx - w.x, tv - w.v);
      if (d < 3.6) return {p: [tx, this.s.baseY + .25, tv], text: 'Place phone & stick on tray', do: () => this.placeOnTray(w)};
    }
    if (this.id === 'willing' && (this.s?.stage === 'walk' || this.s?.stage === 'meet')) {
      const {px, pv, py} = this.s;
      const d = hypot(px - w.x, pv - w.v);
      if (d < 3.6 && Haunt.sees(w, {x: px, v: pv})) return {p: [px, py + 1.3, pv], text: 'Take your place', do: () => this.beginAccept(w)};
    }
    return null;
  },

  goalText() {
    if (!this.on || !this.freeWalk || this.ended) return '';
    if (this.id === 'pintu') {
      if (this.s?.stage === 'rush') return 'Run to the Library platform';
      if (this.s?.stage === 'call') return 'Follow the voices · Library platform';
      if (this.s?.stage === 'gather') return 'Library platform';
      if (this.s?.stage === 'tray') return 'Place your phone and cane on the tray';
    }
    if (this.id === 'willing') return 'Follow the candles · Library platform';
    return '';
  },

  buildRitualCrowd(plat, {ask = false, prefix = 'crowd', openAngle = null} = {}) {
    const px = plat.x + .02, pv = plat.v - .06, fH = PI + .45;
    const at = (r, a) => [px + sin(fH + a) * r, pv + cos(fH + a) * r];
    const cast = (typeof Dawn !== 'undefined' && Dawn.CAST) || [];
    const more = (typeof Photos !== 'undefined' && Photos.all) ? Photos.all().filter(p => p.to >= Photos.FROM + Photos.N - 1 && !p.taken) : [];
    const srcPool = [...cast, ...more];
    const out = [];
    const luck = typeof Photos !== 'undefined' && Photos.luck ? Photos.luck : k => ((Math.sin(k * 127.1) * 43758.5) % 1 + 1) % 1;
    const rings = [
      [2.75, [-.60, -.38, .28, .50, .72, .94, 1.16]],
      [3.35, [-.62, -.44, -.24, -.04, .16, .36, .56, .76, .96, 1.16]],
      [4.00, [-.58, -.40, -.22, -.04, .14, .32, .50, .68, .86, 1.04]],
      [4.55, [-.46, -.22, .02, .26, .66, .90]],
    ];
    let n = 0, askedIdx = 0;
    for (const [rBase, list] of rings) {
      for (const aBase of list) {
        if (openAngle !== null && openAngle !== undefined && abs(aBase - openAngle) < .36 && rBase <= 3.4) continue;
        const a = aBase + .035 * (luck(n * 7) - .5);
        const r = rBase + .09 * (luck(n * 5) - .5);
        const [cx, cv] = at(r, a);
        const src = srcPool.length ? srcPool[n % srcPool.length] : this.CULT[n % this.CULT.length];
        n++;
        if (Own.place?.hit?.(cx, cv, .16, plat.y)) continue;
        const cy = Own.place?.ground ? Own.place.ground(cx, cv, plat.y + .2) : plat.y;
        const actor = {
          id: prefix + (n - 1), look: src, x: cx, y: cy, v: cv, h: atan2(px - cx, pv - cv),
          r0: r, a0: a, go: 0, gait: 0, bare: true, show: true,
          hold: ((n * 37) % 100) < 68,
        };
        if (ask && askedIdx < 5 && r <= 3.45) actor.askLine = askedIdx++;
        out.push(actor);
      }
    }
    const [lx, lv] = (typeof Offering !== 'undefined' && Offering.middle) ? Offering.middle(2.22, -.035) : at(2.22, -.035);
    const lead = {
      id: 'lead', look: Photos.LEAD, x: lx, y: plat.y, v: lv,
      h: atan2(px - lx, pv - lv), go: 0, gait: 0, bare: true, lead: true, show: true,
    };
    return {lead, crowd: out};
  },

  beginClimax(w) {
    if (!this.s || this.s.stage === 'climax' || this.s.stage === 'tray' || this.s.stage === 'placing' || this.s.stage === 'aftermath') return;
    const s = this.s, fH = PI + .45, {px, pv, py} = s;
    s.stage = 'climax';
    s.climaxT = 0;
    s.fireBoost = 0;
    s.sungClearAt = 0;
    s.lineClearAt = 0;
    const hl = this.actors.find(a => a.id === 'holderL');
    const hr = this.actors.find(a => a.id === 'holderR');
    if (hl) { hl.x = px - cos(fH) * .48; hl.v = pv + sin(fH) * .48; hl.y = py; hl.h = atan2(px - hl.x, pv - hl.v); hl.show = true; }
    if (hr) { hr.x = px + cos(fH) * .48; hr.v = pv - sin(fH) * .48; hr.y = py; hr.h = atan2(px - hr.x, pv - hr.v); hr.show = true; }
    this.freeWalk = false;
    Haunt.frozen = 1;
    this.use?.free?.();
    this.cinema(true);
    this.line('', '');
    this.lift = 0;
    this.camFn = aspect => this.pintuCam(aspect);
  },

  enterTray(w) {
    const s = this.s; if (!s) return;
    const fH = PI + .45, {px, pv, py, baseY} = s;
    s.stage = 'tray';
    s.trayT = 0;
    s.trayPrompted = false;
    s.gearPlaced = false;
    s.trayHasGear = false;
    s.candlesOn = false;
    s.ritualLamps = false;
    s.ritualShoes = false;
    s.tray = (typeof Offering !== 'undefined' && Offering.middle) ? Offering.middle(1.52, .02) : [px + sin(fH + .02) * 1.52, pv + cos(fH + .02) * 1.52];
    const [leadTX, leadTV] = (typeof Offering !== 'undefined' && Offering.middle) ? Offering.middle(1.12, -.38) : [px + sin(fH - .38) * 1.12, pv + cos(fH - .38) * 1.12];
    const [plX, plV] = (typeof Offering !== 'undefined' && Offering.middle) ? Offering.middle(2.65, .06) : [px + sin(fH + .06) * 2.65, pv + cos(fH + .06) * 2.65];
    if (w) {
      w.x = plX; w.v = plV; w.f = 0; w.y = Own.place?.ground ? Own.place.ground(plX, plV, baseY + .2) : baseY;
      w.h = atan2(s.tray[0] - plX, s.tray[1] - plV);
    }
    const pintu = this.actors.find(a => a.id === 'pintu');
    if (pintu) {
      pintu.tied = false; pintu.shut = false; pintu.dark = true; pintu.sit = 'floor';
      pintu.x = px; pintu.v = pv; pintu.y = py; pintu.h = fH;
      pintu.nod = .35; pintu.mouth = 0; pintu.hasCanePhone = false; pintu.show = true;
    }
    const lead = this.actors.find(a => a.id === 'lead');
    if (lead) {
      lead.x = leadTX; lead.v = leadTV; lead.y = baseY;
      lead.h = atan2(plX - leadTX, plV - leadTV);
      lead.leadClimaxK = 0; lead.trayGesture = true; lead.nod = 0; lead.mouth = 0; lead.show = true;
    }
    for (const hid of ['holderL', 'holderR']) { const hA = this.actors.find(a => a.id === hid); if (hA) hA.show = false; }
    let kept = 0;
    for (const a of this.actors) {
      if (!a.id.startsWith('crowd')) continue;
      if (kept < 7 && (a.r0 ?? 0) >= 3.7 && abs((a.a0 ?? 0) - .06) > .45) {
        a.show = true; a.mouth = 0; a.lean = 0; a.h = atan2(s.tray[0] - a.x, s.tray[1] - a.v);
        kept++;
      } else {
        a.show = false;
      }
    }
    Sky.choose('05:35', true, false);
    Haunt.k = .25; Haunt.alive = 0; Haunt.torch = 0;
    this.freeWalk = false; Haunt.frozen = 1; this.use?.free?.();
    this.cinema(true);
    this.line('', '');
    this.lift = 0;
    this.camFn = aspect => this.pintuCam(aspect);
  },

  placeOnTray(w) {
    const s = this.s; if (!s || s.gearPlaced || s.stage === 'placing') return;
    s.stage = 'placing';
    s.placeT = 0;
    this.freeWalk = false;
    Haunt.frozen = 1;
    this.use?.free?.();
    this.cinema(true);
    this.line('', '');
    this.lift = 0;
    this.camFn = aspect => this.pintuCam(aspect);
  },

  enterAftermath(w) {
    const s = this.s; if (!s) return;
    s.stage = 'aftermath';
    s.handT = 0;
    s.swapped = false;
    this.freeWalk = false;
    Haunt.frozen = 1;
    this.use?.free?.();
    this.cinema(true);
    this.line('', '');
    this.lift = 0;
    this.camFn = aspect => this.pintuCam(aspect);
  },

  beginAccept(w) {
    if (!this.s || this.s.stage === 'accept') return;
    this.s.stage = 'accept';
    this.s.acceptT = 0;
    this.freeWalk = false;
    Haunt.frozen = 1;
    this.use?.free?.();
    this.cinema(true, true);
    this.line('', '');
    this.lift = 0;
    const {px, pv, py} = this.s, fH = PI + .45;
    const youBody = this.actors.find(a => a.id === 'youBody');
    if (youBody) {
      youBody.x = px; youBody.v = pv; youBody.y = py; youBody.h = fH; youBody.show = true;
    }
    for (const a of this.actors) {
      if (a.id.startsWith('wcult')) {
        a.face = 0;
        a.h = atan2(px - a.x, pv - a.v);
      }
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
    if (id === 'pintuSnatch') {
      this.prepScene(w, {hauntLit: true, freeWalk: false});
      Trap.clock = max(Trap.clock || 208, 208); Sky.pick = 'story'; Sky.since = Sky.keptAt = -1e9;
      Haunt.on = true; Haunt.k = 1; Haunt.alive = 0; Haunt.torch = 1; Haunt.frozen = 1;
      if (Own.place) Own.place.empty = true;
      if (typeof Desk !== 'undefined') Desk.recordPintuNight?.(false);
      const y0 = Own.place?.ground ? Own.place.ground(.4, 6.2, .6) : (Own.ys?.[0] || .45);
      // Place player in a clear lobby spot ~2.2 m southwest of Pintu facing him
      let px0 = -.3, pv0 = 4.1;
      if (Own.place?.hit?.(px0, pv0, .28, y0)) { px0 = .4; pv0 = 4.1; }
      w.x = px0; w.v = pv0; w.f = 0; w.y = Own.place?.ground ? Own.place.ground(px0, pv0, y0 + .2) : y0;
      w.h = atan2(.4 - px0, 6.2 - pv0);
      const dragPath = [[.4, 6.2], [2.4, 7.6], [4.6, 9.0], [6.4, 10.0], [7.8, 10.3]];
      this.actors = [
        {id: 'pintu', look: this.PINTU, x: .4, y: y0, v: 6.2, h: atan2(px0 - .4, pv0 - 6.2), go: 0, gait: 0, mouth: 0, show: true},
      ];
      this.s = {y0, px0, pv0, dragPath, dragDist: 0, braceK: 0, cues: new Set()};
      this.lift = 0;
      this.camFn = aspect => this.snatchCam(aspect);
      return;
    }
    if (id === 'pintu') {
      const fromSnatch = !!this.s?.fromSnatch, keepHide = !!this.s?.keepHide, wokeFromSleep = !!this.s?.wokeFromSleep;
      this.prepScene(w, {hauntLit: true, freeWalk: true, keepHide});
      if (typeof Choir !== 'undefined') Choir.near?.();
      Trap.clock = fromSnatch ? 212 : 240; Sky.pick = 'story'; Sky.since = Sky.keptAt = -1e9;
      Haunt.on = false; Haunt.k = .78; Haunt.alive = .18; Haunt.torch = .32;
      if (Own.place) Own.place.empty = true;
      if (typeof Desk !== 'undefined') Desk.recordPintuNight?.(false);
      const plat = (typeof Offering !== 'undefined' && Offering.place()) || {x: 6.2, v: 14.1, y: .45, top: .67};
      const px = plat.x + .02, pv = plat.v - .06, py = plat.top, fH = PI + .45;
      const {lead, crowd} = this.buildRitualCrowd(plat, {ask: true, prefix: 'crowd', openAngle: .42});
      const holderL = {id: 'holderL', look: this.CULT[0], x: px - cos(fH) * .48, y: py, v: pv + sin(fH) * .48, h: atan2(cos(fH), -sin(fH)), go: 0, gait: 0, bare: true, holdGrip: true, show: false};
      const holderR = {id: 'holderR', look: this.CULT[2], x: px + cos(fH) * .48, y: py, v: pv - sin(fH) * .48, h: atan2(-cos(fH), sin(fH)), go: 0, gait: 0, bare: true, holdGrip: true, show: false};
      this.actors = [
        {id: 'pintu', look: this.PINTU, x: px, y: py, v: pv, h: fH, go: 0, gait: 0, tied: true, shut: true, bare: true, show: true},
        lead,
        holderL,
        holderR,
        ...crowd,
      ];
      this.s = {stage: fromSnatch ? 'rush' : 'call', fromSnatch, px, pv, py, baseY: plat.y, ritualSet: true, pole: true, candlesOn: true, ritualLamps: false, ritualShoes: true, fireBoost: 0, chantT: 0, chantK: 0, chantPhase: 0, pushCd: 0, pushIdx: 0, gatherT: 0, climaxT: 0, trayT: 0, placeT: 0, handT: 0, tray: null, trayHasGear: false, gearPlaced: false, asked: new Set(), cues: new Set(), lineClearAt: 0, sungClearAt: 0, wokeFromSleep, callWait: 0, shoutT: wokeFromSleep ? 3.2 : 1.0, shoutIdx: 0, stepsT: 2.2, cutT: 0, cutStart: null, cutEnd: null};
      return;
    }
    if (id === 'willing') {
      this.prepScene(w, {hauntLit: false, freeWalk: false});
      Den.dark(0);
      this.s = {stage: 'fadeOut', fadeT: 0, cues: new Set()};
      return;
    }
    if (id === 'retry') {
      this.prepScene(w, {hauntLit: false, freeWalk: false});
      Den.dark(0);
      this.s = {stage: 'fadeOut', fadeT: 0, cues: new Set()};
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

  snatchCam(aspect) {
    const s = this.s, t = this.t, calm = Haunt.calm;
    const pintu = this.actors.find(a => a.id === 'pintu');
    const px = pintu?.show ? pintu.x : 6.4, pv = pintu?.show ? pintu.v : 10.0;
    let ex = s.px0, ev = s.pv0, ey = s.y0 + 1.56, roll = 0, fov = 60;
    let tx = px, tv = pv, ty = s.y0 + 1.48;
    if (t < 2.55) {
      ey = s.y0 + 1.56 + (calm ? 0 : .018 * sin(t * 2.1));
    } else if (t < 3.05) {
      const k = sm((t - 2.55) / .50);
      ey = mix(s.y0 + 1.56, s.y0 + .42, k);
      ty = mix(s.y0 + 1.48, s.y0 + 1.15, k);
      roll = calm ? 0 : 14 * k * RAD;
      fov = mix(60, 72, sin(k * PI * .75));
    } else if (t < 4.75) {
      ey = s.y0 + .42;
      tx = mix(px, 6.4, sm((t - 4.2) / .55));
      tv = mix(pv, 10.0, sm((t - 4.2) / .55));
      ty = s.y0 + .96;
      roll = calm ? 0 : 14 * RAD * (1 - .25 * sm((t - 3.05) / 1.7));
      fov = mix(70, 62, sm((t - 3.05) / 1.7));
    } else {
      const u = cl((t - 4.75) / 2.45, 0, 1);
      const rise = u < .45 ? sm(u / .45) * .62 : .62 + sm((u - .45) / .55) * .38;
      ey = mix(s.y0 + .42, s.y0 + 1.60, rise);
      tx = 6.4; tv = 10.0; ty = mix(s.y0 + .96, s.y0 + 1.38, rise);
      roll = calm ? 0 : 10.5 * RAD * (1 - sm(u));
      fov = mix(62, 64, u);
    }
    const dx = tx - ex, dv = tv - ev, dy = ty - ey;
    return Renderer.camera(ex, ey, ev, atan2(dx, dv), -atan2(dy, hypot(dx, dv)), fov * RAD, aspect, 0, 0, .06, 420);
  },

  pintuCam(aspect) {
    const s = this.s, {px, pv, py, baseY} = s, fH = PI + .45, calm = Haunt.calm;
    if (s.stage === 'climax') {
      const ct = s.climaxT || 0;
      const push = calm ? 0 : sm(ct / 6.2);
      const r = mix(2.90, 2.45, push), a = mix(.42, .36, push);
      const ex = px + sin(fH + a) * r, ev = pv + cos(fH + a) * r;
      const jolt = (!calm && ct >= 5.75 && ct < 6.2) ? .035 * sin((ct - 5.75) * 46) : 0;
      const ey = baseY + 1.48 + jolt;
      const lead = this.actors.find(q => q.id === 'lead');
      const tx = mix(px, lead ? lead.x : px, .34), tv = mix(pv, lead ? lead.v : pv, .34), ty = baseY + 1.30;
      const dx = tx - ex, dv = tv - ev, dy = ty - ey;
      return Renderer.camera(ex, ey, ev, atan2(dx, dv), -atan2(dy, hypot(dx, dv)), mix(52, 46, push) * RAD, aspect, 0, 0, .06, 420);
    }
    if (s.stage === 'tray' || s.stage === 'placing') {
      const [plX, plV] = (typeof Offering !== 'undefined' && Offering.middle) ? Offering.middle(2.65, .06) : [px + sin(fH + .06) * 2.65, pv + cos(fH + .06) * 2.65];
      const [tx0, tv0] = s.tray || [px + sin(fH + .02) * 1.52, pv + cos(fH + .02) * 1.52];
      const pk = s.stage === 'placing' ? sin(cl((s.placeT || 0) / 2.2, 0, 1) * PI) : 0;
      const ey = baseY + mix(1.52, 1.38, pk);
      const dx = tx0 - plX, dv = tv0 - plV, dy = (baseY + mix(.42, .12, pk)) - ey;
      return Renderer.camera(plX, ey, plV, atan2(dx, dv), -atan2(dy, hypot(dx, dv)), mix(56, 52, pk) * RAD, aspect, 0, 0, .06, 420);
    }
    // aftermath
    const ht = s.handT || 0;
    const u = calm ? 1 : sm(max(0, ht - 2.6) / 9.5);
    const d = mix(2.05, 1.70, u), a = mix(.12, .08, u);
    const ex = px + sin(fH + a) * d, ev = pv + cos(fH + a) * d;
    const ey = py + .92, ty = py + .66;
    const dx = px - ex, dv = pv - ev, dy = ty - ey;
    return Renderer.camera(ex, ey, ev, atan2(dx, dv), -atan2(dy, hypot(dx, dv)), 46 * RAD, aspect, 0, 0, .06, 420);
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
          this.cinema(false);
    document.body.classList.remove('cinema-lock'); this.line('', '');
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
        if (sl.t >= 1.8) {
          const target = sl.targetId, keepHide = sl.keepHide;
          this.sleep = null; this.lids(1); Den.dark(0);
          this.on = false;
          this.s = {keepHide, wokeFromSleep: true};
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

    if (this.id === 'pintuSnatch') {
      Waves.tick?.(dt);
      const pintu = this.actors.find(a => a.id === 'pintu');
      if (t >= .2) this.once('ps1', () => this.line('', 'Pintu! What are you doing here—get out, run!'));
      if (pintu && t >= 1.35 && t < 2.55) pintu.mouth = .5 + .5 * sin(t * 13);
      if (t >= 1.35) this.once('ps2', () => this.line('Pintu', 'Bro? Why are all the lights off—wait, what’s behind—', 1.2, w));
      if (t >= 2.55) this.once('snatch', () => {
        Haunt.her = {
          state: 'watch', x: .4, v: 6.95, y: s.y0, h: PI, b: 0, hidden: false, fear: 1,
          how: {b: 0, hair: 'open', bow: .04, reach: .92, raise: .65, wave: 0},
        };
        if (typeof Her !== 'undefined' && Her.ready) Haunt.show(0, true);
        Night?.scream?.(); Waves?.scream?.(); Night?.knock?.(.95);
        Haunt.torch = 1.65; Haunt.fear = 1;
        this.line('Pintu', 'BRO—HELP—!', 1.8, w);
        if (pintu) { pintu.sit = 'floor'; pintu.snatchArms = true; pintu.mouth = .9; }
      });
      if (t >= 2.80 && t < 4.55 && pintu) {
        s.dragDist += dt * 4.4;
        const pt = this.followPath(s.dragPath, s.dragDist);
        pintu.x = pt.x; pintu.v = pt.v;
        pintu.y = Own.place?.ground ? Own.place.ground(pt.x, pt.v, s.y0 + .2) : s.y0;
        pintu.h = pt.h + PI; pintu.mouth = .8 + .2 * sin(t * 18);
        const g = Haunt.her;
        if (g) {
          g.x = pt.x + sin(pt.h) * .78; g.v = pt.v + cos(pt.h) * .78; g.y = pintu.y; g.h = pt.h;
          g.how = {b: .22, heavy: true, hair: 'open', reach: .90, bow: .18, gait: s.dragDist * .9, go: 1, back: 1};
          if (typeof Her !== 'undefined' && Her.ready) Haunt.show(dt);
        }
      }
      if (t >= 2.95) this.once('psDrag', () => Night?.drag?.());
      if (t >= 3.20 && pintu) this.once('psFar', () => Night?.farScream?.(pintu.x, pintu.v, s.y0, 2200));
      if (t >= 4.55) this.once('psGone', () => {
        if (pintu) pintu.show = false;
        Haunt.her = null; Waves.on = false;
      });
      if (t >= 4.35 && t < 4.75) {
        Den.dark(sin(cl((t - 4.35) / .40, 0, 1) * PI) * .75);
      } else {
        Den.dark(0);
      }
      const st = Den.el?.('stage');
      if (st) {
        if (t >= 2.55 && t < 5.1) {
          const bk = 8.5 * (1 - sm((t - 2.55) / 2.55));
          st.style.filter = bk > .2 && !calm ? `blur(${bk.toFixed(1)}px)` : '';
        } else st.style.filter = '';
      }
      s.braceK = t >= 4.80 && t < 6.20 ? sin(cl((t - 4.80) / 1.40, 0, 1) * PI) : 0;
      if (t >= 5.30) this.once('psChant', () => {
        Night?.chant?.(0, 7, 1);
        this.line('', '…Pintu! Hold on—!');
      });
      if (t >= 7.20) {
        if (st) st.style.filter = '';
        Den.dark(0);
        Haunt.her = null; Waves.on = false;
        this.on = false;
        this.s = {fromSnatch: true};
        this.start('pintu', w);
      }
      return;
    }

    if (this.id === 'pintu') {
      Night?.ears?.(w);
      if (s.sungClearAt && t >= s.sungClearAt) {
        s.sungClearAt = 0;
        const e = this.el('lines');
        if (e && e.dataset.sung !== undefined) { e.hidden = true; e.textContent = ''; delete e.dataset.sung; }
      }
      const spots = this.ritualChantSpots(s);
      const VERSES = (typeof Dawn !== 'undefined' && Dawn.VERSES?.length) ? Dawn.VERSES : [['gu', 'te ', 'ra', 'dim ', 'vi', 'la'], ['to', 'la ', 'ki', 've ', 'ga', 'dim'], ['shva', 'gu ', 'ki', 'to ', 'la', 'shi']];
      if (s.stage === 'call' || s.stage === 'rush') {
        const dist = hypot(w.x - s.px, w.v - s.pv);
        const seesPlat = !Trap.hide && w.f === 0 && Haunt.sees(w, {x: s.px, v: s.pv});
        // Ambient hurried walking footsteps around the building (replaces wall-phasing passers)
        s.stepsT = (s.stepsT ?? 2.2) - dt;
        if (s.stepsT <= 0 && dist > 7.5) {
          s.stepsT = 4.8 + random() * 2.4;
          this.sound('steps', w);
        }
        // Only begin chanting when almost close on the ground floor
        if (w.f === 0 && dist <= 15 && !Trap.hide) {
          const cg = cl(1 - (dist - 5) / 10, .14, 1.0);
          s.chantT = (s.chantT || 0) - dt;
          if (s.chantT <= 0) {
            s.chantT = 7.0;
            const v = VERSES[(s.chantK++) % VERSES.length];
            Night?.verse?.(v, .58, spots, .42 * cg, min(3, s.chantK));
          }
        } else {
          // Far / upstairs / hiding: urgent shouting & passing voices instead of chanting
          s.shoutT = (s.shoutT ?? 1.2) - dt;
          if (s.shoutT <= 0 && (!s.lineClearAt || t >= s.lineClearAt)) {
            const msg = this.CALL_LINES[(s.shoutIdx++) % this.CALL_LINES.length];
            this.line('Voice', msg, 3.0, w);
            s.lineClearAt = this.t + 3.2;
            s.shoutT = 4.8 + random() * 1.6;
          }
        }
        if (s.stage === 'rush') {
          if (t >= .4) this.once('pr1', () => { this.line('', 'Pintu!'); s.lineClearAt = this.t + 2.8; });
        }
        if (s.lineClearAt && t >= s.lineClearAt) { s.lineClearAt = 0; this.line('', ''); }
        // Auto-cutaway if player stays hidden or ignores the urgent shouts for ~20 s
        if (s.stage === 'call') {
          if (Trap.hide || w.f > 0 || dist > 14) s.callWait = (s.callWait || 0) + dt;
          else if (w.f === 0 && dist <= 12) s.callWait = max(0, (s.callWait || 0) - dt * .5);
          if ((s.callWait || 0) >= 20) {
            s.stage = 'cutaway'; s.cutT = 0; s.cutSwapped = false;
            this.freeWalk = false; Haunt.frozen = 1; this.use?.free?.();
            this.cinema(true, true); this.line('', '');
            return;
          }
        }
        if (seesPlat && dist < 6.8) {
          s.stage = 'gather'; s.gatherT = 0; s.chantT = .4; s.chantPhase = 0;
        }
        return;
      }
      if (s.stage === 'cutaway') {
        const ct = s.cutT += dt, fH = PI + .45;
        if (!s.cutSwapped) {
          Den.dark(cl(ct / .16));
          if (ct >= .22) {
            s.cutSwapped = true; s.cutT = 0;
            if (Trap.hide) Trap.come(true);
            const pickApproach = (r, angOff = .42) => {
              const tx = s.px + sin(fH + angOff) * r, tv = s.pv + cos(fH + angOff) * r;
              const ty = Own.place ? Own.place.ground(tx, tv, s.baseY + .25) : s.baseY;
              if (Own.place?.hit?.(tx, tv, .26, ty + .15)) return null;
              return {x: tx, v: tv, y: ty};
            };
            let st = null, en = null;
            for (const off of [.42, .18, -.18, .66, -.42, 1.0, -1.0, PI]) {
              const a = pickApproach(8.2, off), b = pickApproach(5.1, off);
              if (a && b) { st = a; en = b; break; }
            }
            if (!st || !en) {
              const fallback = pickApproach(5.2, .42) || {x: s.px + sin(fH + .42) * 5.2, v: s.pv + cos(fH + .42) * 5.2, y: s.baseY};
              st = en = fallback;
            }
            s.cutStart = st; s.cutEnd = en;
            const aimH = atan2(s.px - en.x, s.pv - en.v);
            Object.assign(w, {x: st.x, v: st.v, y: st.y, f: 0, h: aimH, go: 0, path: null, turnTo: undefined});
            this.lift = 0;
            this.camFn = aspect => {
              const u = sm(cl(this.s.cutT / 2.8, 0, 1));
              const cx = mix(st.x, en.x, u), cv = mix(st.v, en.v, u), cy = mix(st.y, en.y, u);
              const bob = Haunt.calm ? 0 : .026 * sin(this.s.cutT * 7.2) * (1 - u * .4);
              const h = atan2(s.px - cx, s.pv - cv);
              return Renderer.camera(cx, cy + 1.62 + bob, cv, h, .04, 62 * RAD, aspect, 0, 0, .06, 180);
            };
            const v = VERSES[(s.chantK++) % VERSES.length];
            Night?.verse?.(v, .56, spots, .58, 1);
            Den.dark(1);
          }
          return;
        }
        const u = cl(ct / 2.8, 0, 1), k = sm(u);
        Den.dark(1 - sm(ct / 1.05));
        if (s.cutStart && s.cutEnd) {
          w.x = mix(s.cutStart.x, s.cutEnd.x, k);
          w.v = mix(s.cutStart.v, s.cutEnd.v, k);
          w.y = mix(s.cutStart.y, s.cutEnd.y, k);
          w.h = atan2(s.px - w.x, s.pv - w.v);
        }
        if (ct >= 2.85) {
          Den.dark(0);
          this.lift = undefined;
          this.camFn = null;
          this.freeWalk = true; Haunt.frozen = 0;
          this.cinema(false);
          this.use?.back?.();
          s.stage = 'gather'; s.gatherT = 0; s.chantT = .4; s.chantPhase = 0;
        }
        return;
      }
      if (s.stage === 'gather') {
        const gt = s.gatherT += dt;
        s.pushCd = max(0, (s.pushCd || 0) - dt);
        const fH = PI + .45;
        const canSee = !Trap.hide && w.f === 0 && Haunt.sees(w, {x: s.px, v: s.pv});
        // Hard outer crowd wall only when actually outside with the crowd (never shove through walls!)
        let pushing = false;
        const dx = w.x - s.px, dv = w.v - s.pv, dist = hypot(dx, dv);
        if (canSee && dist < 4.25 && dist > .01) {
          const nx = s.px + dx / dist * 4.25, nv = s.pv + dv / dist * 4.25;
          if (!Own.place?.hit?.(nx, nv, .24, w.y + .15)) { w.x = nx; w.v = nv; }
          pushing = true;
        } else if (canSee && dist < 4.85) {
          pushing = true;
        }
        // Per-cultist circle separation + subtle friction/head-turn
        const nearCrowd = [];
        for (const a of this.actors) {
          if (!a.show || !a.id.startsWith('crowd')) continue;
          const cx = w.x - a.x, cv = w.v - a.v, cd = hypot(cx, cv);
          if (canSee && cd < .56 && cd > .001) {
            const nx = a.x + cx / cd * .56, nv = a.v + cv / cd * .56;
            if (!Own.place?.hit?.(nx, nv, .24, w.y + .15)) { w.x = nx; w.v = nv; }
            pushing = true;
          }
          if (cd < 2.2) nearCrowd.push([cd, a]);
        }
        nearCrowd.sort((p, q) => p[0] - q[0]);
        for (const a of this.actors) {
          if (!a.show || !a.id.startsWith('crowd')) continue;
          a.face = 0;
          a.lean = 0;
        }
        if (pushing) {
          for (const [, a] of nearCrowd.slice(0, 3)) {
            a.face = cl(ang(atan2(w.x - a.x, w.v - a.v) - a.h), -.95, .95);
            a.lean = .06;
          }
          if (s.pushCd <= 0 && (!s.lineClearAt || t >= s.lineClearAt)) {
            s.pushCd = 4.5;
            const lines = ['Stay back.', 'Don’t push. Be happy it’s not you.', 'Let it finish.', 'Wait your turn, or leave.'];
            const txt = lines[(s.pushIdx++) % lines.length];
            this.line('Bystander', txt, 2.8, w);
            s.lineClearAt = this.t + 3.1;
          }
        }
        const pintu = this.actors.find(a => a.id === 'pintu');
        if (pintu && !calm) pintu.lean = .04 * sin(t * 7.5);
        const lead = this.actors.find(a => a.id === 'lead');
        if (lead) lead.mouth = .35 + .25 * sin(t * 6);
        // Repeating call-and-response gibberish chant loop (lead solo -> 4-spot crowd -> short maaao)
        s.chantT = (s.chantT || 0) - dt;
        if (s.chantT <= 0) {
          const k = min(3, 1 + (s.chantK % 3));
          const v = VERSES[s.chantK % VERSES.length];
          const text = v.join('').replace(/ /g, '…  ') + '…';
          const leadSpot = [s.px + sin(fH - .035) * 2.22, s.pv + cos(fH - .035) * 2.22];
          if (s.chantPhase === 0) {
            Night?.verse?.(v, .52, [leadSpot], .48, k);
            this.sung(text, 3.0);
            s.chantPhase = 1; s.chantT = 3.2;
          } else if (s.chantPhase === 1) {
            Night?.verse?.(v, .48, spots, .86 + .06 * k, k);
            this.sung(text, 2.8);
            s.chantPhase = 2; s.chantT = 2.95;
          } else {
            Night?.maaao?.(2.2, spots, .92 + .06 * k, k);
            this.sung('maaao…', 2.0);
            s.chantPhase = 0; s.chantK++; s.chantT = 3.2;
          }
        }
        if (s.lineClearAt && t >= s.lineClearAt) { s.lineClearAt = 0; this.line('', ''); }
        if (gt >= .3) this.once('pg1', () => { this.line('', 'Pintu! Let him go—!'); s.lineClearAt = this.t + 3.0; });
        if ((s.asked.size >= 2 && gt > 11) || gt > 22) this.beginClimax(w);
        return;
      }
      if (s.stage === 'climax') {
        const ct = s.climaxT += dt, fH = PI + .45;
        const pintu = this.actors.find(a => a.id === 'pintu');
        const lead = this.actors.find(a => a.id === 'lead');
        const hl = this.actors.find(a => a.id === 'holderL');
        const hr = this.actors.find(a => a.id === 'holderR');
        if (ct >= .05) this.once('pmVerse', () => {
          Night?.verse?.(VERSES[3] || VERSES[0], .42, spots, 1.05, 4);
        });
        if (ct >= 1.2) this.once('pmMaa', () => {
          Night?.maaao?.(5.4, spots, 1.35, 4);
        });
        s.fireBoost = ct >= 1.2 && ct < 6.6 ? sm((ct - 1.2) / 4.2) : 0;
        if (ct >= .3) this.once('pm1', () => this.line('Pintu', 'Wait—you’re here? Bro, tell them I’m not even supposed to be here—', 2.9, w));
        if (ct >= 3.4) this.once('pm2', () => this.line('Pintu', 'Bro, please! Don’t just stand there—!', 2.0, w));
        if (ct >= 5.5) this.once('pm3', () => this.line('Pintu', 'Why aren’t you doing anything—', 1.3, w));
        if (pintu) {
          if (ct < 6.6) {
            pintu.mouth = .55 + .45 * sin(ct * 15);
            pintu.lean = calm ? 0 : .11 * sm(ct / 1.4) + .06 * sin(ct * 13);
            pintu.face = calm ? 0 : cl(ang(atan2(w.x - pintu.x, w.v - pintu.v) - pintu.h), -.45, .45) * (1 - sm((ct - 4.8) / 1.4));
            pintu.nod = 0;
          } else {
            pintu.mouth = 0; pintu.lean = 0; pintu.face = 0;
            pintu.nod = .42 * sm((ct - 6.6) / .25);
          }
        }
        if (hl && hr) {
          const gripK = sm((ct - .8) / 1.2);
          hl.x = s.px - cos(fH) * mix(.68, .44, gripK); hl.v = s.pv + sin(fH) * mix(.68, .44, gripK);
          hr.x = s.px + cos(fH) * mix(.68, .44, gripK); hr.v = s.pv - sin(fH) * mix(.68, .44, gripK);
          hl.y = hr.y = s.py;
          hl.lean = .14 * gripK; hr.lean = .14 * gripK;
        }
        if (lead) {
          const stepK = sm((ct - 2.4) / 3.4);
          const rL = mix(2.22, .82, stepK);
          const [lx, lv] = (typeof Offering !== 'undefined' && Offering.middle) ? Offering.middle(rL, -.035) : [s.px + sin(fH - .035) * rL, s.pv + cos(fH - .035) * rL];
          lead.x = lx; lead.v = lv; lead.y = mix(s.baseY, s.py, sm((stepK - .35) / .45));
          lead.h = atan2(s.px - lx, s.pv - lv);
          lead.leadClimaxK = sm((ct - 3.2) / 3.0);
          lead.mouth = ct < 6.5 ? .45 + .4 * sin(ct * 8) : 0;
        }
        for (const a of this.actors) {
          if (!a.id.startsWith('crowd') || !a.show) continue;
          const inK = sm((ct - 2.2) / 3.4);
          const rC = (a.r0 ?? 3.4) - .30 * inK;
          a.x = s.px + sin(fH + (a.a0 ?? 0)) * rC;
          a.v = s.pv + cos(fH + (a.a0 ?? 0)) * rC;
          a.mouth = ct < 6.6 ? .55 + .35 * sin(ct * 6 + (a.a0 ?? 0) * 5) : 0;
          a.lean = .10 * inK;
        }
        Haunt.k = ct < 6.6 ? mix(.78, .96, sm(ct / 5.8)) : .25;
        if (ct >= 6.6) this.once('pmCry', () => {
          Night?.farScream?.(s.px, s.pv, s.baseY, 2400);
          Night?.puff?.(s.px, s.pv);
          Choir?.hush?.();
          s.candlesOn = false;
          s.fireBoost = 0;
          this.line('', '');
        });
        Den.dark(ct < 6.6 ? 0 : ct < 6.85 ? sm((ct - 6.6) / .25) : 1);
        if (ct >= 7.6) this.once('pmSteps', () => {
          for (let i = 0; i < 14; i++) Night?.patter?.(s.px + rnd(-2, 2), s.pv + rnd(-2, 2), i * .20, 1.35);
        });
        if (ct >= 10.2) this.enterTray(w);
        return;
      }
      if (s.stage === 'tray') {
        const tt = s.trayT += dt;
        const lead = this.actors.find(a => a.id === 'lead');
        if (lead) lead.mouth = tt >= 1.1 && tt < 4.0 ? .5 + .5 * sin(tt * 11) : 0;
        if (!s.trayPrompted) {
          Den.dark(tt < 1.2 ? 1 - sm(tt / 1.2) : 0);
          if (tt >= 1.1) this.once('pt1', () => this.line('Man in yellow', 'Put the phone and the stick on the tray. He will need them now.', 3.2, w));
          if (tt >= 4.2) {
            s.trayPrompted = true;
            this.freeWalk = true; Haunt.frozen = 0; this.camFn = null;
            this.cinema(false);
            this.line('', '');
            this.use?.back?.();
          }
        }
        return;
      }
      if (s.stage === 'placing') {
        const pt = s.placeT += dt;
        const lead = this.actors.find(a => a.id === 'lead');
        if (pt >= 1.25) this.once('plDrop', () => {
          s.gearPlaced = true;
          s.trayHasGear = true;
          if (s.tray) Night?.latch?.(s.tray[0], s.tray[1]);
          Night?.click?.();
          this.use?.hideGear?.();
          if (typeof Bag !== 'undefined') { Bag.hasNote = false; Bag.drop?.('note'); Bag.unequipAll?.({quiet: true}); }
        });
        if (lead && pt >= 1.3) {
          lead.nod = .28 * sin(cl((pt - 1.3) / 1.0, 0, 1) * PI);
        }
        if (pt >= 2.5) this.enterAftermath(w);
        return;
      }
      if (s.stage === 'aftermath') {
        const ht = s.handT += dt;
        if (ht >= 2.6 && !s.swapped) {
          s.swapped = true;
          Sky.choose('05:55', true, false);
          Haunt.k = 0;
          s.trayHasGear = false;
          for (const a of this.actors) if (a.id !== 'pintu') a.show = false;
          const pintu = this.actors.find(a => a.id === 'pintu');
          if (pintu) {
            pintu.hasCanePhone = true; pintu.handK = 1; pintu.nod = .16; pintu.mouth = 0; pintu.show = true;
          }
        }
        const fade = ht < 1.8 ? 0 : ht < 2.6 ? sm((ht - 1.8) / .8) * .88 : ht < 3.4 ? .88 * (1 - sm((ht - 2.6) / .8)) : ht >= 14.8 ? sm((ht - 14.8) / 1.7) : 0;
        Den.dark(fade);
        const pintu = this.actors.find(a => a.id === 'pintu');
        if (pintu && s.swapped) {
          pintu.mouth = ((ht >= 3.6 && ht < 6.4) || (ht >= 6.8 && ht < 9.9) || (ht >= 10.2 && ht < 12.7) || (ht >= 13.0 && ht < 15.6)) ? .45 + .45 * sin(ht * 10) : 0;
          if (ht >= 13.0) pintu.nod = mix(.16, .26, sm((ht - 13.0) / 1.6));
        }
        if (ht >= 3.6) this.once('pa1', () => this.line('Pintu', '…Still here? I can hear you breathing.', 2.8, w));
        if (ht >= 6.8) this.once('pa2', () => this.line('Pintu', 'I saw the light from outside. Thought you fell asleep at your desk again.', 3.1, w));
        if (ht >= 10.2) this.once('pa3', () => this.line('Pintu', 'Didn’t even bring my charger… just walked right in.', 2.6, w));
        if (ht >= 13.0) this.once('pa4', () => this.line('Pintu', 'Leave, bro. I don’t want you watching me figure this out.', 3.2, w));
        if (ht >= 16.5) {
          this.setPintuTaken(true);
          this.record('pintu');
          this.toAftermathMorning('09:30 · IN YOUR PLACE');
        }
      }
      return;
    }

    if (this.id === 'willing') {
      if (s.stage === 'fadeOut') {
        const ft = s.fadeT += dt;
        Den.dark(sm(ft / 1.0));
        if (ft >= 1.35) {
          Den.dark(1);
          Trap.clock = 225; Sky.choose('midnight', true, false);
          Haunt.k = 0; Haunt.on = false;
          if (Own.place) Own.place.empty = true;
          const plat = (typeof Offering !== 'undefined' && Offering.place()) || {x: 6.2, v: 14.1, y: .45, top: .67};
          const px = plat.x + .02, pv = plat.v - .06, py = plat.top;
          if (w) {
            w.x = 0; w.v = -11.5; w.f = 0; w.h = 0; w.y = Own.place.ground(w.x, w.v, .5);
          }
          const {lead, crowd} = this.buildRitualCrowd(plat, {ask: false, prefix: 'wcult', openAngle: .42});
          // Walkable candle aisle strictly along real walkways: entrance -> porch -> open glass door -> lobby -> east corridor -> Library blue platform
          const route = [[0, -9.8], [0, -6.2], [0, -2.5], [0, 1.4], [0, 4.4], [0, 7.6], [1.8, 8.6], [3.8, 8.9], [5.0, 10.6], [5.4, 12.1]];
          const candles = [];
          route.forEach(([rx, rv], i) => {
            const nxt = route[min(route.length - 1, i + 1)], prv = route[max(0, i - 1)];
            const tx = nxt[0] - prv[0], tv = nxt[1] - prv[1], tl = hypot(tx, tv) || 1;
            const side = i % 2 ? 1 : -1, off = .78;
            const cx = rx - tv / tl * side * off, cv = rv + tx / tl * side * off;
            if (!Own.place?.hit?.(cx, cv, .12, .5)) {
              candles.push([cx, Own.place.ground(cx, cv, .25), cv, i]);
            } else {
              candles.push([rx, Own.place.ground(rx, rv, .25), rv, i]);
            }
          });
          const pintuPath = [[-1.35, -7.2], [-.6, -12.2], [-1.8, -18.5], [1.2, -26.5], [5.8, -36.5], [6.6, -50.5]];
          this.actors = [
            {id: 'safePintu', look: this.PINTU, x: -1.35, y: Own.place.ground(-1.35, -7.2, .5), v: -7.2, h: atan2(1.35, -4.3), go: 0, gait: 0, show: true},
            {id: 'youBody', look: this.YOU, x: px, y: py, v: pv, h: PI + .45, go: 0, gait: 0, show: false},
            lead,
            ...crowd,
          ];
          Object.assign(s, {stage: 'fadeIn', fadeT: 0, px, pv, py, baseY: plat.y, ritualSet: true, pole: true, candles, candlesOn: true, ritualLamps: true, ritualShoes: true, acceptT: 0, meetT: 0, meetStarted: false, pintuLeaving: false, pintuIdx: 1, pintuPath});
        }
        return;
      }
      if (s.stage === 'fadeIn') {
        const ft = s.fadeT += dt;
        Den.dark(1 - sm(ft / 1.0));
        if (ft >= 1.0) {
          Den.dark(0);
          s.stage = 'meet'; s.meetT = 0; s.meetStarted = false;
          this.t = 0;
          this.freeWalk = true; Haunt.frozen = 0;
          this.cinema(false);
        }
        return;
      }
      const sp = this.actors.find(a => a.id === 'safePintu');
      // Pintu waits near the entrance, exchanges a brief goodbye, then walks out along the real road
      if (sp && sp.show) {
        if (s.pintuLeaving && s.pintuPath) {
          const tgt = s.pintuPath[s.pintuIdx];
          if (tgt) {
            const dx = tgt[0] - sp.x, dv = tgt[1] - sp.v, d = hypot(dx, dv);
            if (d < .45) s.pintuIdx++;
            else {
              const step = min(d, dt * 1.28);
              sp.x += dx / d * step; sp.v += dv / d * step;
              sp.h = ang(sp.h + cl(ang(atan2(dx, dv) - sp.h), -3.2 * dt, 3.2 * dt));
              sp.y = Own.place.ground(sp.x, sp.v, .5); sp.gait += step; sp.go = 1; sp.face = 0; sp.mouth = 0;
            }
          } else {
            sp.show = false;
          }
        } else {
          sp.h = ang(sp.h + cl(ang(atan2(w.x - sp.x, w.v - sp.v) - sp.h), -2.4 * dt, 2.4 * dt));
          sp.go = 0;
        }
      }
      // Crowd silently turns heads & bodies to watch the player walk down the parted aisle
      const dPlat = hypot(w.x - s.px, w.v - s.pv);
      if (s.stage === 'walk' && w.f === 0 && dPlat < 13.5) {
        for (const a of this.actors) {
          if (!a.show || !a.id.startsWith('wcult')) continue;
          const wantH = atan2(w.x - a.x, w.v - a.v);
          const diff = ang(wantH - a.h);
          a.h = ang(a.h + cl(diff, -.75 * dt, .75 * dt));
          a.face = cl(diff, -.85, .85);
        }
      }
      if (s.stage === 'meet') {
        if (!s.meetStarted && (t >= .9 || (sp && hypot(w.x - sp.x, w.v - sp.v) < 6.5) || w.v > -9.2)) {
          s.meetStarted = true; s.meetT = 0;
        }
        if (s.meetStarted) {
          const mt = s.meetT += dt;
          if (sp) sp.mouth = ((mt >= .1 && mt < 2.3) || (mt >= 4.9 && mt < 7.0)) ? .45 + .35 * sin(mt * 12) : 0;
          if (mt >= .1) this.once('wm1', () => this.line('Pintu', 'Wait… bro? Why are you here?', 2.4, w));
          if (mt >= 2.7) this.once('wm2', () => this.line('Me', 'Go home, Pintu. Don’t look back.', 2.1, w));
          if (mt >= 4.9) this.once('wm3', () => this.line('Pintu', 'Bro, what did you do? Come with me—', 2.2, w));
          if (mt >= 7.3) this.once('wm4', () => this.line('Me', 'I’m fine. Just go.', 2.0, w));
          if (mt >= 9.4) {
            this.once('wm5', () => { this.line('', ''); s.pintuLeaving = true; s.stage = 'walk'; });
          }
        }
        if (w.f === 0 && w.v > 2.2) { s.pintuLeaving = true; s.stage = 'walk'; }
        return;
      }
      if (s.stage === 'walk') {
        if (t >= 11.0 && s.pintuLeaving) this.once('w2', () => this.line('', 'He made it out.'));
        if (t >= 14.5 && s.pintuLeaving) this.once('w3', () => this.line('', ''));
        if (w.f === 0 && dPlat < 2.6 && Haunt.sees(w, {x: s.px, v: s.pv})) this.beginAccept(w);
        return;
      }
      if (s.stage === 'accept') {
        const at = s.acceptT += dt;
        const lead = this.actors.find(a => a.id === 'lead');
        if (lead) lead.mouth = at >= 2.6 && at < 5.8 ? .5 + .5 * sin(t * 10) : 0;
        if (at >= 2.6) this.once('wa2', () => this.line('Man in yellow', 'Thank you. He gets to go home.', 3.2, w));
        Den.dark(at > 5.8 ? sm((at - 5.8) / 1.6) : 0);
        if (at >= 7.6) {
          Choir?.hush?.();
          this.setPintuTaken(false);
          this.record('willing');
          this.stop();
          if (typeof Dawn !== 'undefined' && typeof Offering !== 'undefined' && Offering.place()) {
            if (typeof Haunt !== 'undefined') Haunt.stir?.();
            if (typeof Trap !== 'undefined') Trap.find?.();
            if (Own.place) Own.place.empty = true;
            Dawn.begin(w, 'willing');
          } else {
            this.toBlindMorning();
          }
        }
      }
      return;
    }

    if (this.id === 'retry') {
      if (s.stage === 'fadeOut') {
        const ft = s.fadeT += dt;
        Den.dark(sm(ft / 1.0));
        if (ft >= 1.25) {
          Den.dark(1);
          s.stage = 'black';
          s.blackT = 0;
        }
        return;
      }
      if (s.stage === 'black') {
        Den.dark(1);
        const bt = s.blackT += dt;
        if (bt >= .5) this.once('rt1', () => {
          this.sound('tap');
          if (typeof Desk !== 'undefined') {
            const p = Desk.ensureChats?.().pintu;
            if (p) p.log.push(['You', '02:50', 'Don’t come inside tonight, Pintu. I’m fine.']);
          }
          this.line('Me', 'Don’t come inside tonight, Pintu.');
        });
        if (bt >= 3.3) {
          this.retryRun = true;
          this.line('', '');
          Trap.stop(); Trap.over = false;
          if (w && typeof Hostel !== 'undefined' && Hostel.go) Hostel.go(w, [2.2, -64.4, 4]);
          Sky.choose('midnight', true, false);
          Haunt.k = 1; Haunt.on = true; Haunt.reset(); Haunt.frozen = 1;
          Trap.clock = Haunt.START; // 02:50 AM (170)
          if (Own.place) { Own.place.gone = true; Own.place.empty = true; }
          this.use?.syncGear?.();
          this.use?.hours?.();
          s.stage = 'fadeIn';
          s.fadeT = 0;
        }
        return;
      }
      if (s.stage === 'fadeIn') {
        const ft = s.fadeT += dt;
        Den.dark(1 - sm(ft / 1.0));
        if (ft >= 1.0) {
          Den.dark(0);
          this.stop();
          if (w) Trap.tick(0, w, true);
          this.use?.back?.();
        }
      }
      return;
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
    if (s?.tray && (s.stage === 'tray' || s.stage === 'placing' || (s.stage === 'aftermath' && !s.swapped))) {
      const [tx, tv] = s.tray, ty = s.baseY, fH = PI + .45;
      // Red offering cloth + hammered brass tray
      r.cube(tx, ty, tv, .84, .012, .62, fH, [.48, .07, .08]);
      r.cube(tx, ty + .004, tv, .74, .013, .52, fH, [.62, .12, .10]);
      r.orb(tx, ty + .020, tv, .24, .016, [.72, .56, .20], .18, fH);
      r.orb(tx, ty + .024, tv, .21, .012, [.58, .44, .14], .15, fH);
      if (s.trayHasGear) {
        // SmartQrNav phone + folded white cane lying neatly on the brass tray
        r.cube(tx - .06, ty + .038, tv - .02, .074, .014, .142, fH + .22, [.08, .09, .13]);
        r.cube(tx - .06, ty + .046, tv - .02, .062, .004, .120, fH + .22, [.14, .17, .23]);
        r.bar([tx + .04, ty + .036, tv - .10], [tx + .10, ty + .036, tv + .12], .009, [.94, .94, .92]);
        r.bar([tx + .10, ty + .036, tv + .12], [tx + .12, ty + .036, tv + .18], .010, [.76, .12, .10]);
        r.bar([tx + .02, ty + .036, tv - .10], [tx + .04, ty + .036, tv - .16], .011, [.06, .06, .07]);
      }
    }
    for (const a of this.actors) {
      if (!a.show) continue;
      const hk = a.handK ?? 1;
      const ck = a.leadClimaxK || 0;
      const handArms = a.hasCanePhone
        ? q => q < 0
          ? [[-.20, mix(1.24, 1.30, hk), mix(.30, .34, hk)], [-.27, 1.12, .10]]
          : [[.18, mix(1.24, 1.32, hk), mix(.30, .36, hk)], [.26, 1.12, .10]]
        : a.snatchArms
          ? q => [[q * .26, 1.48 + .08 * sin(this.t * 16 + q), .38], [q * .32, 1.24, .18]]
          : a.holdGrip
            ? q => [[q * .12, 1.18, .36], [q * .24, 1.16, .14]]
          : a.lead && ck > .01
            ? q => [[q * mix(.34, .06, ck), mix(1.48, 1.62, ck), mix(.24, .56, ck)], [q * .32, mix(1.30, 1.44, ck), .18]]
            : a.lead && a.trayGesture
              ? q => q > 0 ? [[.14, 1.06, .34], [.26, 1.18, .12]] : [[-.24, 1.12, .12], [-.28, 1.22, .02]]
              : a.hold
                ? q => [[q * .026, 1.13, .205], [q * .29, 1.10, .05]]
                : a.lead && s?.stage === 'accept'
                  ? q => [[q * .36, 1.72, .28], [q * .38, 1.38, .12]]
                  : null;
      Photos.figure(r, a.x, a.y, a.v, a.look, {
        h: a.h, gait: a.gait || 0, go: a.go || 0, mouth: a.mouth || 0, face: a.face || 0,
        sit: a.sit, dark: a.dark, shut: a.shut, bare: a.bare, lean: a.lean || 0, nod: a.nod || 0,
        ...(handArms ? {arms: handArms} : null),
      });
      if (a.hold && s?.candlesOn && typeof Offering !== 'undefined' && Offering.light) {
        const sn = sin(a.h), cs = cos(a.h), tall = .95 + .10 * (a.look?.tall ?? .5);
        Offering.light(r, a.x + sn * .22, a.y + 1.04 * tall, a.v + cs * .22, .14, (a.r0 || 1) * 5 + (a.a0 || 0) * 7, .92);
      }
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
        const sn = sin(a.h), cs = cos(a.h), low = a.sit === 'floor' ? -.76 : a.sit ? -.42 : 0;
        const pAt = ([aa, bb, ff]) => [a.x + aa * cs + ff * sn, a.y + (bb + low), a.v - aa * sn + ff * cs];
        // White cane (grip + shaft + red tip) glued right inside Pintu's left ball hand
        const lg = pAt([-.20, mix(1.24, 1.30, hk), mix(.30, .34, hk)]);
        const lt = [lg[0] - cs * .14 + sn * .44, a.y + .06, lg[2] + sn * .14 + cs * .44];
        const on = u => lg.map((q, i) => mix(q, lt[i], u));
        r.bar(lg, on(.22), .013, [.06, .06, .07]);
        r.bar(on(.22), on(.86), .010, [.94, .94, .92]);
        r.bar(on(.86), lt, .011, [.76, .12, .10]);
        // Sleek dark slate SmartQrNav phone nestled right inside Pintu's right ball hand
        const rh = pAt([.18, mix(1.24, 1.32, hk), mix(.30, .36, hk)]);
        r.cube(rh[0], rh[1] - .055, rh[2], .072, .135, .016, a.h, [.08, .09, .13]);
        r.cube(rh[0] - sn * .009, rh[1] - .046, rh[2] - cs * .009, .060, .114, .004, a.h, [.14, .17, .23]);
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
    if (this.id === 'pintu' && s?.stage === 'placing' && r.fpArm && !Haunt.calm) {
      const pt = s.placeT || 0;
      const ext = pt < 1.25 ? sm(pt / 1.25) : 1 - sm((pt - 1.25) / .95);
      const hy = mix(-.38, -.18, ext), hz = mix(.22, .48, ext);
      r.fpArm([-.36, -.50, -.04], [-.28, mix(-.40, -.26, ext), mix(.12, .30, ext)], [-.16, hy, hz], 0, 1.05);
      r.fpArm([.36, -.50, -.04], [.28, mix(-.40, -.26, ext), mix(.12, .30, ext)], [.16, hy, hz], 0, 1.05);
      if (!s.trayHasGear && r.cam) {
        const c = r.cam, e = c.eye, fw = c.f, rt = c.r, up = c.u;
        const vp = (x, y, z) => [e[0] + rt[0] * x + up[0] * y + fw[0] * z, e[1] + rt[1] * x + up[1] * y + fw[1] * z, -(e[2] + rt[2] * x + up[2] * y + fw[2] * z)];
        const ph = vp(.14, hy + .03, hz + .04);
        r.cube(ph[0], ph[1], ph[2], .070, .126, .014, c.yaw, [.08, .09, .13]);
        const c1 = vp(-.14, hy + .01, hz - .04), c2 = vp(-.10, hy - .02, hz + .18), c3 = vp(-.09, hy - .03, hz + .24);
        r.bar(c1, c2, .010, [.94, .94, .92]);
        r.bar(c2, c3, .011, [.76, .12, .10]);
      }
    }
    if (this.id === 'pintuSnatch' && r.fpArm && !Haunt.calm && s?.braceK > .02) {
      const bk = sm(s.braceK);
      r.fpArm([-.36, mix(-.50, -.36, bk), -.04], [-.28, mix(-.40, -.24, bk), .14], [-.18, mix(-.34, -.14, bk), .30], 0, 1.05);
      r.fpArm([.36, mix(-.50, -.36, bk), -.04], [.28, mix(-.40, -.24, bk), .14], [.18, mix(-.34, -.14, bk), .30], 0, 1.05);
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
