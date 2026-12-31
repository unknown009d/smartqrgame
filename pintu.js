'use strict';
// Pintu's night. At 3:24 he writes that he is coming in to look for them, and that can still be stopped: a message in time and
// he turns round. Otherwise he stands in the lobby at 3:28 and calls. Told to go, he hears something, and both run for the door; she
// is there first. She screams into their face, they are thrown down and faint, and when their eyes open she is pulling him away by
// the ankles: down the corridor and up the stairs into the store room. Left standing there too long, it is the same. He knocks from inside for a while; its door can be broken open from
// outside, and then he runs. Nobody comes for him: the ritual by the Library is his. Two people together keep her away.
// He never comes while they are hidden, held, locked in or hunted: that only waits.
const Pal = {
  s: null, saved: '', texted: false, hurry: false, met: false, wrote: 0,
  TEXT: 204, COME: 208, LOOKS: 110, HOLDS: 105,
  CALLS: ['Bro? You are here? Why are all the lights off?', 'Hello? Anybody is there?', 'Bro, don’t joke like this. Where are you?', 'Bro? It’s me only. Pintu.'],
  FAR: ['…Bro? You are upstairs?', '…Bro, I’m standing in the lobby.', '…Hello?', '…Bro, I’m getting scared now.'],
  CRIES: ['BRO! Open it! OPEN IT!', 'She is inside! Bro, please!', 'I can’t see anything! BRO!', 'Anybody! Upstairs! Store room!', 'Bro… you are there, no?', '…please…', '…it’s so cold here…', '…bro…'],
  GO: 'Pintu, don’t come in! Go back!', HELP: 'I’m inside. Help.',

  /** A new night: what they wrote each other in the last one was never written. */
  reset() {
    const c = typeof Desk !== 'undefined' && Desk.ensureChats?.().pintu, i = c ? c.log.findIndex(q => q[0] === 'Pintu' && q[1] === '03:24') : -1; if (i >= 0) { c.log.length = i; c.unread = 0; Desk.saveChats?.(); } if (c?.chips?.includes(this.GO)) c.chips = null;
    this.clear(); Object.assign(this, {saved: '', texted: false, hurry: false, met: false, wrote: 0});
  },
  /** Whatever was going on with him is over; whether he got away is kept for the endings. */
  clear() {
    const s = this.s; this.s = null; if (!s) return; if (s.main) s.main.by = false; if (s.cane && !Sprint.dropped.cane && App.you) App.you.cane = true; if (s.faint) Den.lids(1); document.body.classList.remove('struck'); if (Haunt.her?.state === 'pal') Haunt.her = null;
    if (s.den && !Den.locked && !Den.s) Den.door(s.den.d, false);
  },
  /** He is safe tonight: he never came, or he got out. */
  safe() { return !!this.saved || typeof Endings !== 'undefined' && Endings.retryRun; },
  /** Something is happening to him that four o'clock has to wait for. */
  busy() { return !!this.s && !this.s.gone; },
  /** They walk out of the gate while he's still in there. */
  left() { return this.busy() && !this.saved && !/^(free|run)$/.test(this.s.act); },

  /** The line at the top of the screen, while it is about him. */
  goal() {
    const s = this.s, a = s?.act; if (!s || this.saved || Trap.hide) return ''; if (a === 'seek' || a === 'enter' && s.t > 2) return 'Pintu is in the lobby · Get him out';
    if (a === 'bolt') return 'Get out with Pintu';
    return /^(dark|haul_|stairs|haul2_)$/.test(a) ? 'Go after Pintu' : a === 'held' ? `Break Pintu out · Store room, floor ${s.den.f}` : '';
  },

  // ---- Where all of it is ----
  /** The store room, the stairs that lead to it, and the ways between. Null on a map without them: there he never comes. */
  ways() {
    if (this.map_?.L === Own.L) return this.map_.w; const h = Trap.house; if (!Den.rooms || !h) return null; let w = null;
    const den = Den.rooms.slice().sort((a, b) => a.f - b.f)[0], [lx, lv] = h.lobby, y = Own.place.ground(lx, lv, Own.ys[0] + .6), o = h.main.o, out = [o.x + (o.x - lx) * 3, o.v + (o.v - lv) * 3], on = f => ({f, y: Own.ys[f]}), walk = (a, b, f) => { const p = Own.walk(...a, ...b, on(f)); return p?.length ? [a, ...p] : null; };
    if (den) {
      const st = f => Object.values(NODES).filter(n => n.type === 'STAIRCASE' && (n.f ?? 0) === f), up = den.f ? st(den.f).sort((a, b) => hypot(a.x - den.out[0], a.v - den.out[1]) - hypot(b.x - den.out[0], b.v - den.out[1]))[0] : null, low = up && st(0).sort((a, b) => hypot(a.x - up.x, a.v - up.v) - hypot(b.x - up.x, b.v - up.v))[0];
      const spot = [lx + .4, lv + .2], inn = walk(out, spot, 0), one = low ? walk(spot, [low.x, low.v], 0) : null, two = up ? walk([up.x, up.v], den.out, den.f) : walk(spot, den.out, 0); if (inn && two && (one || !den.f)) w = {den, spot, inn, one, two: [...two, [den.d.o.x, den.d.o.v], den.in], main: h.main, foot: low && [low.x, low.v], y};
    }
    this.map_ = {L: Own.L, w}; return w;
  },
  line(who, text, long, w) { if (typeof Endings === 'undefined') return; Trap.lines = []; Endings.line(who, text, long, w); Trap.line = long; },
  near(w, r) { const s = this.s; return !!s && s.f === w.f && hypot(s.x - w.x, s.v - w.v) < r; },
  go_(act) { Object.assign(this.s, {act, t: 0, d: 0, cue: 0}); },
  once(t) { const s = this.s; if (s.t < t || s.cue >= t) return false; s.cue = t; return true; },

  // ---- The night ----
  /** True when an ending has begun. */
  tick(dt, w) {
    if (typeof Endings === 'undefined') return false; if (Endings.retryRun) { this.saved = 'home'; return false; } const c = Trap.clock;
    if (c >= this.TEXT && !this.texted) { this.texted = true; if (typeof Desk !== 'undefined') { Desk.recordPintuNight?.(!Glass.dead); if (!Glass.dead) Desk.ping?.('Pintu', 'guard is saying light is on. coming inside to see', 'pintu', true); } }
    const held = Haunt.frozen || Den.locked || Den.s || Stray.on; if (!this.s) { if (Den.rooms && !this.saved && c >= (this.hurry ? this.COME - 2 : this.COME) && c < 237 && !held && !Trap.hide && !Trap.deskSit && !Haunt.chase && !Haunt.her && !Trap.free) this.come(); return false; }
    const s = this.s; if (s.gone) { if (this.wrote === 1 && (s.t += dt) > 22) { this.wrote = 2; this.write('bro i’m outside. guard is calling everybody. COME OUT'); } return false; }
    if (held) return false; s.t += dt; if (s.wake && !s.up) this.up_(dt, w); this[s.act](dt, w); if (!this.s) return true;
    // Beside him, or while she has him, she isn't after them
    if (!/^(gone|walk)$/.test(s.act) && (this.near(w, 14) || !/^(enter|seek)$/.test(s.act))) { Haunt.next = max(Haunt.next, 8); Haunt.grace = max(Haunt.grace, 1); if (Haunt.her && Haunt.her.state !== 'pal' && !Trap.hide) { Haunt.chase = false; Haunt.her = null; Haunt.ambush = null; Haunt.gone(.8); } }
    return false;
  },
  come() { const q = this.ways(); if (!q) { this.saved = 'home'; return; } const [x, v] = q.inn[0]; this.s = {...q, act: 'enter', t: 0, d: 0, cue: 0, x, v, y: q.y, f: 0, h: 0, gait: 0, go: 0, mouth: 0, call: 1.5, n: floor(random() * 4)}; },
  write(text, chips) { if (Glass.dead || typeof Desk === 'undefined') return; Desk.pushFrom?.('pintu', text, {chips}); Desk.ping?.('Pintu', text, 'pintu', true); },
  /** Along [p] at [k] metres a second. True at its end. */
  step(dt, p, k) { const s = this.s; s.d += k * dt; const q = Endings.followPath(p, s.d); s.x = q.x; s.v = q.v; s.y = Own.place.ground(q.x, q.v, Own.ys[s.f] + .6); s.h += cl(ang(q.h - s.h), -7 * dt, 7 * dt); s.gait += k * dt; s.go = 1; s.main.by = !s.f && hypot(s.x - s.main.o.x, s.v - s.main.o.v) < 1.9; return q.done; },
  calls(dt, w) {
    const s = this.s; s.mouth = max(0, s.mouth - dt); if ((s.call -= dt) > 0 || Trap.line > 0 || Trap.lines.length) return; s.call = (w.f ? 14 : 9) + 5 * random(); s.mouth = 1.4;
    this.line('Pintu', (w.f ? this.FAR : this.CALLS)[s.n++ % 4], 2.8, w);
  },
  /** He sees them. */
  meet(w) {
    const s = this.s; if (this.met || !this.near(w, 4.2) || Trap.hide || !Haunt.sees(w, s)) return; this.met = true; s.call = 14; s.mouth = 2.6; s.wait = min(s.wait ?? 1e9, s.t + 32);
    this.line('Pintu', 'Arre bro, you are here! Why are you in the dark? Come, let’s go.', 3.6, w);
  },
  enter(dt, w) { this.meet(w); this.calls(dt, w); if (this.step(dt, this.s.inn, 1.35)) { this.s.main.by = false; this.go_('seek'); if (this.met) this.s.wait = 28; } },
  seek(dt, w) {
    const s = this.s; s.go = 0; this.meet(w); this.calls(dt, w); s.h += ang((this.met && this.near(w, 9) ? atan2(w.x - s.x, w.v - s.v) : 1.2 * sin(s.t * .35) + PI) - s.h) * min(1, dt * 3);
    if (this.once(40) && !this.met) this.write('bro where are you'); if (s.leave && (s.leave -= dt) <= 0) { this.go_('turn'); return; }
    if (s.t > (s.wait ?? this.LOOKS) && !Haunt.chase && !Trap.hide) { if (this.met && this.near(w, 6)) this.go_('hear'); else this.snatch(w); }
  },
  /** Told to his face. */
  offer(w, at) {
    const s = this.s; if (!s) return null; if (/^(enter|seek)$/.test(s.act) && s.f === w.f && at(s.x, s.v, 2.6, .6)) return {p: [s.x, s.y + 1.32, s.v], text: 'Tell him to leave', do: () => this.warn(w)};
    if (s.act === 'held' && w.f === s.f) { const {o} = s.den.d; if (at(o.x, o.v, 2, .7)) return {p: [o.x, s.den.d.y + 1.12, o.v], text: 'Break open', down: s.jolt > .55, do: () => this.push(w)}; }
    return null;
  },
  warn(w) { this.met = true; this.go_('told'); this.line('Me', 'Pintu, go. Go out from here. Now.', 2.4, w); },
  told(dt, w) { const s = this.s; s.go = 0; s.h += ang(atan2(w.x - s.x, w.v - s.v) - s.h) * min(1, dt * 5); s.mouth = s.t > 2.4 ? 1 : 0; if (this.once(2.4)) this.line('Pintu', 'What happened? …Okay, okay. I’m calling the guard. You also come fast.', 3.4, w); if (s.t > 5.6) this.go_('hear'); },
  /** Something behind them, that only he can see. */
  hear(dt, w) {
    const s = this.s, [x, v] = s.inn.at(-1); s.go = 0; s.h += ang(atan2(w.x - s.x, w.v - s.v) - s.h) * min(1, dt * 6); s.mouth = s.t > 1 && s.t < 2.6 || s.t > 3.3 ? 1 : 0;
    if (this.once(.1)) { Haunt.dim = 1.1; Night.scrape(2 * w.x - s.x || x, 2 * w.v - s.v || v); } if (this.once(1)) this.line('Pintu', 'Bro… who is that behind you?', 2.1, w); if (this.once(3.3)) { this.line('Pintu', 'RUN! BRO, RUN!', 1.8, w); Night.heart(1); } if (s.t > 3.6) { s.back = null; this.go_('bolt'); }
  },
  way_() { const s = this.s, o = s.main.o, p = Own.walk(s.x, s.v, 2 * o.x - s.inn.at(-1)[0], o.v + (o.v - s.v) * .5, {f: 0, y: s.y}); return [[s.x, s.v], ...(p?.length ? p : [s.inn[0]])]; },
  /** To the door, both of them; he holds it open for them. */
  bolt(dt, w) {
    const s = this.s, o = s.main.o; s.back ??= this.way_(); if (!s.wait_) { if (!this.step(dt, s.back, 3.7) && hypot(s.x - o.x, s.v - o.v) > 1.5) return; s.wait_ = .001; }
    s.go = 0; s.main.by = true; s.h += ang(atan2(w.x - s.x, w.v - s.v) - s.h) * min(1, dt * 9); s.mouth = 1; if ((s.wait_ += dt) > .5 && !s.said_ && !this.near(w, 3.4)) { s.said_ = true; this.line('Pintu', 'COME! COME FAST!', 1.8, w); } if (s.wait_ > .25 && this.near(w, 3.4) || s.wait_ > 7) this.snatch(w);
  },
  /** On his way out. */
  turn(dt, w) { const s = this.s; s.mouth = 0; s.back ??= this.way_(); const end = this.step(dt, s.back, 1.5); if (end || hypot(s.x - s.main.o.x, s.v - s.main.o.v) < 1.15) this.snatch(w); },

  // ---- She has him ----
  snatch(w) {
    const s = this.s; s.main.by = false; this.go_('dark'); s.go = 0; { const p = s.one ? Own.walk(s.x, s.v, ...s.foot, {f: 0, y: s.y}) : null; s.haul = Den.line([[s.x, s.v], ...(p?.length ? p : (s.one || s.two).slice(1))]); } Haunt.out = .75; Haunt.torch = min(Haunt.torch, .1); Haunt.alive = 0; Night.slam(s.main.o.x, s.main.o.v);
    if (this.near(w, 9) && Her.ready && !Trap.hide && !Trap.deskSit && !Desk.on) { this.scare(w); return; }
    if (this.near(w, 22)) { Night.scream(); if (typeof Waves !== 'undefined') Waves.scream?.(); Haunt.fear = 1; } else Night.farScream(s.x, s.v, s.y);
  },
  /** She is there before them: in their face, wherever they look. */
  scare(w) {
    this.go_('scare_'); Glass.raise(false); document.body.classList.add('struck'); Haunt.out = Haunt.dim = 0; Haunt.torch = Trap.lamp ? 1.6 : Haunt.torch; Haunt.fear = 1; Haunt.chase = false; Voice.stop(); Trap.lines = []; Trap.line = 0;
    Haunt.her = {state: 'pal', close: true, x: w.x + sin(w.h) * 1.2, v: w.v + cos(w.h) * 1.2, y: w.y, h: w.h, b: 0, age: 0, seen: 0, fear: 1, how: {b: 0, heavy: true, hair: 'back', bow: .2, reach: .3}}; Haunt.show(0, true); Night.scream(); Waves.scream();
  },
  FALL: .62, SHUT: 1.35, D: .98, BOW: .95,
  scare_(dt, w) {
    const s = this.s, calm = Haunt.calm, g = Haunt.her, k = calm ? 0 : sm(s.t / .4), m = min(calm ? 1.9 : mix(1.2, .64, k), max(.6, room(w.x, w.v, w.h, 2.2) - .25)); s.go = 0; s.mouth = 1; s.h += ang(atan2(w.x - s.x, w.v - s.v) - s.h) * min(1, dt * 8); Sprint.look(0, min(1, dt * 9)); if (Trap.lamp) Haunt.torch = 1.6 + 1.2 * k;
    if (g) { Object.assign(g, {x: w.x + sin(w.h) * m, v: w.v + cos(w.h) * m, y: w.y - .13 * k, h: w.h, how: {b: 0, heavy: true, hair: 'back', bow: mix(.2, .02, k) + (calm ? 0 : .03 * sin(s.t * 23)), reach: mix(.3, .85, k), tip: .22 * sm((s.t - .3) / .6)}}); }
    if (this.once(this.FALL)) Sprint.trip(true, {keep: true}); // the sound itself throws them
    if (s.t > this.FALL && !calm) { const d = 4.2 * exp(-5 * (s.t - this.FALL)) * dt; if (room(w.x, w.v, w.h + PI, 1) > d + .4) { w.x -= sin(w.h) * d; w.v -= cos(w.h) * d; } }
    s.faint = true; Den.lids(1 - sm((s.t - this.FALL - .2) / (this.SHUT - this.FALL - .2))); if (s.t < this.SHUT) return; Haunt.her = null; Waves.on = false; Den.lids(0); this.go_('faint_');
  },
  /** Nothing to see. Only what can be heard: she has him already. */
  faint_(dt, w) {
    const s = this.s; s.down = true; s.cane ??= w.cane; w.cane = false; Sprint.rise = 0; Sprint.down = 1; Den.lids(0); if (this.once(.5)) Night.heart(1); if (this.once(.8)) { Night.drag(); this.line('Pintu', 'BRO! My legs! BRO!', 1.7, w); } if (this.once(1.5)) Night.heart(.8); if (this.once(2)) Night.drag(); if (s.t < 2.5) return;
    let from = this.seen_(w); if (from === null) { [w.x, w.v] = [s.x, s.v]; from = this.seen_(w) ?? 2.4; } Den.door(s.den.d, true); this.go_('haul_'); s.wake = true; s.d = from; const q = Endings.followPath(s.haul, from); Object.assign(s, {x: q.x, v: q.v, h: q.h}); w.h = this.eyes_(w); Sprint.look(-.36); Sprint.mild = true; Sprint.daze = .7; Haunt.torch = Trap.lamp ? 1 : Haunt.torch;
  },
  /** How far along his way he is when their eyes open: in sight, a few steps off and going away. */
  seen_(w) { const p = this.s.haul, far = q => hypot(q[0] - w.x, q[1] - w.v); for (let i = 1, d = 0; i < p.length - 16 && d < 15; i++) { d += hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (far(p[i]) > 2.5 && far(p[i + 15]) > far(p[i]) && [p[i], p[i + 15]].every(([x, v]) => Haunt.sees(w, {x, v}))) return d; } return null; },
  /** On their feet again: the cane in the hand, the head level. */
  up_(dt, w) { const s = this.s; if (Sprint.down > 0) return; if (s.cane && !Sprint.dropped.cane) w.cane = true; s.cane = false; Sprint.look(0, min(1, dt * 6)); if ((s.upT = (s.upT || 0) + dt) > .7) s.up = true; },
  /** Which way they lie looking: at him, a little to the left of the hand with the phone. */
  eyes_(w) { const s = this.s; return atan2(s.x + .5 * sin(s.h) - w.x, s.v + .5 * cos(s.h) - w.v) + (innerWidth > 900 ? .10 : 0); },
  /** Their eyes: open, once more shut, and open; and they follow him. */
  wake_(dt, w) {
    const s = this.s, t = s.t; if (!s.faint) return; w.h = ang(w.h + ang(this.eyes_(w) - w.h) * min(1, dt * 5)); Sprint.look(-.36, min(1, dt * 5)); document.body.classList.toggle('struck', t < 1.9);
    Den.lids(cl(.72 * sm(t / .9) - .72 * sm((t - 1.7) / .22) + sm((t - 2.05) / .9))); if (t > 3.2) { s.faint = false; Den.lids(1); }
  },
  /** Her, pulling him along behind her by the ankles: only for whoever is on that storey. */
  her(dt, w, h, go) {
    const s = this.s, g = Haunt.her; if (w.f !== s.f || !Her.ready) { if (g?.state === 'pal') Haunt.her = null; return; } const tug = go ? max(0, sin(s.d * 2.6)) : 0, x = s.x + sin(h) * this.D, v = s.v + cos(h) * this.D, fresh = g?.state !== 'pal'; if (fresh) { Haunt.chase = false; Haunt.her = {state: 'pal', x, v, y: s.y, h, b: 0, age: 0, seen: 0, fear: .8, how: {b: 0}}; }
    Object.assign(Haunt.her, {x, v, y: s.y, h, how: {b: 0, heavy: true, hair: 'back', low: 1, reach: .78 + .10 * tug, bow: this.BOW + .10 * tug, tip: .12 * sin(s.d * 1.3), sway: .4 * sin(s.d * 1.3), gait: s.d * .7, go, back: go}}); if (fresh) Haunt.show(0, true);
  },
  dark(dt, w) { const s = this.s; s.down = true; if (s.t < .7) return; this.her(dt, w, Endings.followPath(s.haul, 0).h, 0); s.mouth = 1; if (this.once(.8)) this.line('Pintu', 'BRO—HELP—!', 1.8, w); if (s.t > 1.35) { Den.door(s.den.d, true); this.go_('haul_'); } },
  /** One stretch of it. True at its end. */
  pull(dt, w, p) { const s = this.s, t = s.wake ? s.t - 3.6 : s.t, end = this.step(dt, p, t < 0 ? .5 + 1.5 * max(0, sin(s.t * 5.6)) ** .7 : min(4.3, (s.wake ? 1.2 : 1.6) + 1.7 * t)), h = s.h; s.go = 0; s.mouth = .6 + .4 * sin(s.t * 18); this.her(dt, w, h, 1); if ((s.rub = (s.rub || 0) - dt) <= 0) { s.rub = 1.1; if (this.near(w, 14)) Night.drag(); } return end; },
  haul_(dt, w) {
    const s = this.s; if (s.wake) this.wake_(dt, w); if (this.once(s.wake ? .7 : 1.6)) this.line('Pintu', s.wake ? 'BRO! HELP! Hold me! HOLD ME!' : 'BRO! BROOO—', 1.8, w); if (s.wake && this.once(3.4)) this.line('Pintu', 'BROOO—', 1.8, w); if (!this.pull(dt, w, s.haul)) return;
    if (!s.one) { this.shut(w); return; } if (this.near(w, 20)) Haunt.gone(.7); if (Haunt.her?.state === 'pal') Haunt.her = null; if (s.faint) { s.faint = false; Den.lids(1); document.body.classList.remove('struck'); } this.go_('stairs'); Night.farScream(s.x, s.v, Own.ys[s.den.f]);
  },
  stairs(dt) { const s = this.s; s.off = true; if (s.t < 2.6) return; s.off = false; s.f = s.den.f; s.haul2 = Den.line(s.two); [s.x, s.v] = s.haul2[0]; this.go_('haul2_'); },
  haul2_(dt, w) { if (this.pull(dt, w, this.s.haul2)) this.shut(w); },
  shut(w) { const s = this.s, {o} = s.den.d; if (Haunt.her?.state === 'pal') Haunt.her = null; Den.door(s.den.d, false); Night.slam(o.x, o.v); Haunt.bells = 0; Object.assign(s, {p: 0, jolt: 0, cry: 1.6, k: 0}); this.go_('held'); s.h = atan2(o.x - s.x, o.v - s.v); },
  held(dt, w) {
    const s = this.s, {o} = s.den.d; s.go = 0; s.p = max(0, s.p - dt * .04); s.jolt = max(0, s.jolt - dt * 5); s.mouth = max(0, s.mouth - dt); if ((s.cry -= dt) <= 0) { // weaker and weaker, and further apart
      const far = s.t / this.HOLDS; s.cry = 9 + 5 * far + 2 * random(); s.mouth = 1.5; Night.bash(o.x, o.v, .45 * (1 - far)); if (s.f === w.f && !s.p) Own.place.swing.set(o.id, .03); this.line('Pintu', this.CRIES[min(7, s.k++)], 2.4, w); }
    if (s.t > this.HOLDS) this.lose(w);
  },
  /** One blow against the door, from outside. */
  push(w) {
    const s = this.s, {d} = s.den, {o} = d; if (s.act !== 'held') return; s.p += .15; s.jolt = 1; const b = Own.place.inLift({o, c: cos(o.r * RAD), s: sin(o.r * RAD)}, w.x, w.v)[1]; d.side = b > 0 ? -1 : 1; Own.place.swing.set(o.id, .035 + .075 * s.p); Night.bash(o.x, o.v, s.p); Den.burst(1 + floor(2.5 * s.p), d); if (s.p < 1) return;
    Den.burst(9, d); Den.door(d, true); Night.crash(o.x, o.v); this.go_('free'); s.mouth = 0; if (!Haunt.calm && Her.ready) { const h = atan2(w.x - o.x, w.v - o.v); Haunt.chase = false; Haunt.her = {state: 'pal', x: o.x - sin(h) * .35, v: o.v - cos(h) * .35, y: s.y, h, b: 0, age: 0, seen: 0, fear: 1, how: {b: 0, hair: 'open', reach: .85, bow: .05}}; Haunt.show(0, true); } Night.scream();
  },

  // ---- Out again ----
  free(dt, w) {
    const s = this.s; if (this.once(.45)) { if (Haunt.her?.state === 'pal') Haunt.her = null; Haunt.gone(1.1); } s.h += ang(atan2(w.x - s.x, w.v - s.v) - s.h) * min(1, dt * 4); if (s.t > 2.2) s.down = false; s.mouth = s.t > 2.2 && s.t < 4.6 ? 1 : 0;
    if (this.once(2.2)) this.line('Pintu', 'Bro… bro, what was THAT…', 2.4, w); if (this.once(4.7)) this.line('Me', 'Run. Don’t stop anywhere.', 2.2, w);
    if (s.t > 5.6) { this.saved = 'out'; s.home = s.two.slice().reverse(); this.go_('run'); }
  },
  run(dt, w) {
    const s = this.s; if (s.off) { if (s.t < 2.4) return; s.off = false; s.f = 0; s.home = [...s.one.slice().reverse(), ...s.inn.slice().reverse().slice(1)]; [s.x, s.v] = s.home[0]; s.d = 0; }
    if (!this.step(dt, s.home, 4.2)) return; if (s.f) { s.off = true; s.t = 0; s.d = 0; return; } s.main.by = false; this.go_('gone'); s.off = s.gone = true; this.wrote = 1; Haunt.grace = max(Haunt.grace, 10);
  },
  /** Too late: it goes quiet in there. Then they sing by the Library. */
  lose(w) { this.go_('lost'); this.s.off = true; Den.door(this.s.den.d, true); Night.creak(this.s.den.d.o.x, this.s.den.d.o.v); },
  lost(dt, w) { if (this.once(4)) Night.chant(0, 7, 1); if (this.s.t < 8) return; this.taken(w); },
  taken(w) { this.clear(); Endings.s = {fromSnatch: true}; Endings.start('pintu', w); },

  // ---- On the phone ----
  /** What he answers tonight, or null when he doesn't. */
  reply(text) {
    const t = text.toLowerCase(), no = /\b(don.?t|no|stop|go|back|home|leave|run|out|away|danger|outside)\b/.test(t), yes = /\b(help|come|inside|please|save|stuck|locked)\b/.test(t), s = this.s;
    if (this.saved === 'home') return this.wrote++ ? null : {text: Endings.retryRun ? 'i’m sleeping only bro. you also go home' : 'reached hostel. you also come fast na', chips: null}; if (this.saved || !this.texted) return null;
    if (!s) { if (no) { this.saved = 'home'; return {text: 'ok ok going back. now i’m scared bro. come out fast', chips: null}; } if (yes) this.hurry = true; return {text: yes ? 'stay there. coming in 2 mins' : 'what?? network is not there. i’m coming inside only', chips: [this.GO]}; }
    if (/^(enter|seek)$/.test(s.act)) { if (no) s.leave = 5; return {text: no ? 'i’m inside admin already bro, why? all lights are off' : 'i’m in the lobby. where are you', chips: no ? null : [this.GO]}; } return null;
  },

  draw(r) {
    const s = this.s, w = Haunt.w; if (!s || s.off || s.gone || s.f !== w.f || typeof Photos === 'undefined') return; r.rise = 0; const t = Trap.t, shake = Haunt.calm ? 0 : .08; if (s.down && /dark|haul/.test(s.act)) { this.prone(r, t, shake); return; } if (/scare/.test(s.act)) { Photos.figure(r, s.x, s.y, s.v, Photos.PINTU_LOOK, {h: s.h, mouth: .8, arms: q => [[q * .13, 1.62, .25], [q * .30, 1.34, .17]]}); return; }
    Photos.figure(r, s.x, s.y, s.v, Photos.PINTU_LOOK, {h: s.down && /haul/.test(s.act) ? s.h + PI : s.h, gait: s.gait, go: s.go, sit: s.down ? 'floor' : undefined, face: s.act === 'seek' && !this.met ? .35 * sin(t * 1.4) : 0, mouth: s.mouth > .05 ? .35 + .35 * sin(t * 14) : 0, ...(s.down && s.act !== 'free' ? {arms: q => [[q * .26, 1.48 + shake * sin(t * 16 + q), .38], [q * .32, 1.24, .18]]} : null)});
  },
  /** On his belly, pulled by the ankles: head last, looking back at them, and his hands at the floor. Drawn standing and laid down as a whole. */
  prone(r, t, shake) {
    const s = this.s, h = (/dark/.test(s.act) ? Endings.followPath(s.haul, 0).h : s.h) + PI, sn = sin(h), cs = cos(h), HIP = .93, UP = .15, T = [cs, 0, sn, 0, sn, 0, -cs, 0, 0, 1, 0, 0, s.x - sn * HIP, s.y + UP, -s.v + cs * HIP, 1], q = Object.create(r), g = Haunt.her; q.cam = null; q.put = (mesh, m, stretch, c) => r.put(mesh, times(T, m), stretch, c);
    const feet = g?.state === 'pal' && Her.ready ? Her.hands().map(p => { const x = p[0] - s.x, v = p[2] - s.v; return [x * cs - v * sn, x * sn + v * cs + HIP, UP - (p[1] + (g.y ?? 0) - s.y)]; }).sort((a, b) => a[0] - b[0]) : [[-.10, .30, -.42], [.10, .30, -.42]];
    const claw = k => sin(t * 5.2 + (k > 0 ? 0 : 2.6)), kick = k => shake * .5 * sin(t * 13 + 2 * k);
    Photos.figure(q, 0, 0, 0, Photos.PINTU_LOOK, {h: 0, nod: -1.05 + .10 * sin(t * 7) * (shake ? 1 : 0), face: .22 * sin(t * 3.1), mouth: s.mouth > .05 ? .45 + .4 * sin(t * 14) : .2,
      legs: k => { const f = feet[k > 0 ? 1 : 0], n = [f[0] * .5 + k * .06 + kick(k), (f[1] + .92) / 2, f[2] * .42 + .02]; return [n, f, [f[0], f[1] - .13, f[2] - .10]]; },
      arms: k => { const c = shake ? claw(k) : 0; return [[k * (.30 + .05 * c), 1.90 + .13 * c, .09 - .06 * max(0, c)], [k * .36, 1.62 + .05 * c, .03]]; }});
  },
};
