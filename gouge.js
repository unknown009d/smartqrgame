'use strict';
// The end of the ceremony (dawn.js). Nobody stands before them. Two hands come round their head from behind and lie down over
// both eyes, and the lids shut under them. A while in the dark. Then for two seconds they see once more, but not from where
// their eyes belong: something hangs, turns and swings, and in it everybody sings, lying on their side. Then only red.
// The hands are flesh.js, painted into the same picture as the hall. With less motion on there is no swinging.
const Gouge = {
  // On the clock of the end (dawn.js): a last blink; the hands; they lie down, and it's dark; out; and nothing but red
  NEAR: 51.75, HANDS: 52.7, SHUT: 55.0, OUT: 56.9, RED: 59.3,
  z: 0, on: false, q: null, runs: [], spots: [],
  /** Which sounds and words belong to it, as [when, what]. */
  cues() {
    const calm = Haunt.calm, at = (t, f) => [t, f]; return [at(this.NEAR, () => { Night.heart(1); }), at(this.HANDS + .75, () => { Trap.lines = []; Trap.line = 0; Trap.say('No. Not my eyes.'); }), at(this.SHUT + .05, () => { Night.heart(1); Night.squelch(.35); }), at(this.SHUT + .75, () => Night.squelch(.7)), at(this.SHUT + .95, () => Night.agony(0)), at(this.SHUT + 1.4, () => Night.squelch(1)),
      ...(calm ? [] : [at(this.OUT, () => { Night.torn(); Night.agony(1); this.wet_(); }), at(this.OUT + .85, () => Night.squelch(.4)), at(this.OUT + 1.7, () => Night.squelch(.35))]), at(this.RED, () => { Night.torn(.8); Night.heart(1); if (!calm) Night.agony(3); }), at(this.RED + 2.6, () => Night.drops())];
  },
  /** Worked out before it's needed, and used once while it's still dark: the first time takes the graphics card a while. */
  ready(R) { if (!R || !Dawn.on) return; Flesh.make(R); },
  tick(z, dt) {
    const T = this, calm = Haunt.calm; this.z = z; this.warm = Dawn.on && Dawn.s.t < 5 && Flesh.gl && !Flesh.used; const on = z > T.NEAR && z < T.RED; if (!on) { if (this.on) this.clear(); return; } this.on = true; if (Haunt.her) Haunt.her = null;
    const u = z - T.OUT, hands = z > T.HANDS && z < T.SHUT + .5; this.hanging = !calm && u >= 0; if (this.hanging) this.bleed(dt); this.q = hands ? this.pose(z) : this.hanging ? {t: z, hands: [null, null], light: 1, wet: this.wet} : null;
  },
  /** The two hands at [z]: from beside the head slowly into the picture, wait there, and lie down over the eyes. */
  pose(z) {
    const T = this, calm = Haunt.calm, a = sm((z - T.HANDS) / 1.7), b = sm((z - T.SHUT + .42) / .46), live = calm ? 0 : 1 - b, mixed = (p, q, k) => p.map((v, i) => mix(v, q[i], k)), at = (x, y, d) => [x * d / 1.75 * innerWidth / innerHeight, y * d / 1.75, d];
    const one = (q, n) => { const s = i => live * (.018 * sin(z * 1.9 + i + n) + .005 * sin(z * 17 + i * 2 + n)), late = n ? 0 : .05, k = sm((z - T.HANDS - late * 3) / 1.7), tall = innerWidth < innerHeight ? 1.6 : 1, tip = mixed(mixed(at(q * 1.45 * tall, -.75, .21), at(q * (.20 + s(0)) * tall, -.02 + .10 * n + s(1), .185), k), at(-q * .16, .10 - .20 * n, .070), b);
      return Flesh.reach(tip, {side: -q, yaw: q * (mix(mix(.80, 1.12, k), 1.48, b) + s(2)), pitch: mix(mix(.55, .22, k), .06, b), roll: PI, curl: [0, 1, 2, 3].map(i => mix(.42 + .07 * i + s(i + 3) * 3, .20 + .02 * i, b)).concat(mix(.45, .30, b)), spread: mix(mix(.95, .70, k), .12, b)}); };
    return {t: z, hands: [one(1, 0), one(-1, 1)], light: calm ? 1 : .94 + .06 * sin(z * 11) * sin(z * 6.7)};
  },
  /** What their head does, and then what hangs beside it. */
  head(ride) {
    const T = this, z = this.z, s = Dawn.s, home = () => { Haunt.w.x = s.x; Haunt.w.v = s.v; }; if (!this.on || Haunt.calm) { home(); return; } const back = sm((z - T.HANDS - .5) / 1.6), hit = z > T.SHUT - .1 ? Math.exp(-(z - T.SHUT + .1) * 5) : 0; if (!this.hanging) { home(); ride.pitch -= .05 * back + .05 * hit; ride.roll += .5 * back * sin(z * 9); ride.fov = 70 - 4 * back; return; }
    // It falls out forwards, is held, and swings: long at first, then shorter. Its own weight turns it on its side
    const u = z - T.OUT, fall = sm(u / .34), sw = Math.exp(-u * .75), a = sw * sin(u * 4.6 + .3), tw = sw * sin(u * 3.3 - .5), kick = Math.exp(-u * 7), f = .05 + .17 * fall + .03 * a, side = .10 * a + .03 * fall; Haunt.w.x = s.x + sin(s.h) * f + cos(s.h) * side; Haunt.w.v = s.v + cos(s.h) * f - sin(s.h) * side;
    ride.y = 1.53 - .20 * fall + .05 * a * a; ride.roll = 12 * kick + 104 * fall + 36 * a; ride.pitch = -.02 + .19 * fall + .70 * sm(u / .16) * (1 - sm((u - .20) / .42)) + .10 * tw; ride.turn = -.55 * sm(u / .2) * (1 - sm((u - .24) / .5)) + .30 * tw; ride.fov = (innerWidth < innerHeight ? 112 : 78) + 10 * kick + 2.5 * sin(u * 9);
  },
  /** How much out of focus, in pixels: while it falls, and whenever it swings fastest. */
  get blur() { if (!this.on || !this.hanging) return 0; const u = this.z - this.OUT; return 7 * Math.exp(-u * 5) + 1.1 * Math.exp(-u * .75) * abs(cos(u * 4.6 + .3)) + 5 * sm((this.z - this.RED + .35) / .35); },
  /** How dark: it only hangs by a thread, and goes out for moments. */
  get out() { if (!this.on || !this.hanging) return 0; const u = this.z - this.OUT, gone = (a, l) => sm((u - a) / .05) * (1 - sm((u - a - l) / .09)); return max(.92 * gone(.78, .07), .75 * gone(1.52, .05), .9 * gone(1.98, .10)); },
  /** How open the lids are. They shut under the hands; and then it isn't they that open. */
  lids(z) { const T = this; if (z < T.NEAR) return 1; const b = z - T.NEAR; if (this.hanging) return 1; if (z >= T.RED) return 0; const flinch = Haunt.calm ? 0 : .34 * sm((z - T.SHUT + .95) / .10) * (1 - sm((z - T.SHUT + .80) / .30)); return (1 - sm(b / .11) * (1 - sm((b - .28) / .18))) * (1 - flinch) * (1 - sm((z - T.SHUT + .30) / .36)); },
  /** Everything red: at once and glaring, then as the heart beats, then slowly the red that stays. 0 … 1 */
  red(z) { const u = z - this.RED; if (this.hanging) return .10 + .42 * sm((z - this.OUT - .3) / 1.9) ** 1.5; if (u < 0) return 0; return Haunt.calm ? sm(u / 2.5) : 1; },
  glare(z) { const u = z - this.RED; if (this.hanging) return .30; if (u < 0 || Haunt.calm) return 0; const beat = Math.exp(-((u % 1.05) * 3.4)); return max(Math.exp(-u * 1.1), .42 * beat * (1 - sm((u - 3.5) / 3))); },
  /** Into the hall's picture, before the ink goes over it (main.js, level.js). */
  over(gl, w, h, ink) { if (this.warm) { Flesh.draw({...this.pose(this.HANDS + 1), wet: this.wet || this.blank()}, w, h, ink); return; } if (this.q) Flesh.draw(this.q, w, h, ink); },

  // ---- Blood on what still sees ----
  blank() { const c = this.wet = document.createElement('canvas'); c.width = 640; c.height = 400; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 640, 400); return c; },
  wet_() { this.spots = []; for (let i = 0; i < 20; i++) { const a = random() * 6.28, far = .27 + .20 * random(), big = random() < .4, v = rnd(.01, .05); for (let j = 0; j < (big ? 9 : 3); j++) { const l = random() ** 1.5 * (big ? .055 : .03), b = random() * 6.28; this.spots.push({x: .5 + cos(a) * far + cos(a) * l * 1.4 + cos(b) * l * .35, y: .5 + sin(a) * far + sin(a) * l * 1.8 + sin(b) * l * .5, r: (big ? .012 : .005) * rnd(.35, 1.1) * (1 - 8 * l), long: rnd(1, 2.4), a, v}); } } } /* splashes, thrown outwards */,
  /** How thick it lies, as a grey picture: round the rim, slowly creeping inwards. */
  bleed(dt) {
    if (!this.wet) this.blank(); const c = this.wet, g = c.getContext('2d'), W = c.width, H = c.height, soft = (x, y, r, l, q = 1, a = 0) => { for (const [k, m] of [[1.5, 90], [1, 80], [.5, 70]]) { const n = m * l | 0; g.fillStyle = `rgb(${n},${n},${n})`; g.beginPath(); g.ellipse(x, y, r * k * q, r * k, a, 0, 7); g.fill(); } };
    g.globalCompositeOperation = 'source-over'; g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'lighter'; g.filter = 'blur(2px)'; for (const q of this.spots) { q.x += (.5 - q.x) * q.v * dt; q.y += (.5 - q.y) * q.v * dt; soft(q.x * W, q.y * H, q.r * H * 2.1, 1, q.long, q.a); } g.filter = 'none';
  },
  clear() { this.on = this.hanging = this.warm = false; this.q = null; this.spots = []; if (Dawn.s && Haunt.w) { Haunt.w.x = Dawn.s.x; Haunt.w.v = Dawn.s.v; } },
};

// ---- Its sounds ----
Object.assign(Night, {
  /** Their own voice. 0: it begins; 1: the worst of it; 2: again; 3: the last, and it breaks off. */
  agony(n) {
    if (!this.c) return; const o = this.loud_(.35), g = Haunt.calm ? .4 : 1, open = [[880, 5, 1], [1320, 6, .85], [2850, 6, .5]], shut = [[600, 5, 1], [1050, 6, .6], [2500, 7, .25]], go = q => this.voice(o, {wob: .02, air: .22, ...q, gain: q.gain * g});
    if (n === 0) { go({len: 1.75, f: [215, 330, 300, 430, 390, 520, 600], loud: [.1, .8, .6, .95, .7, 1, 1], form: shut, rough: .6, gain: 1.2}); go({at: .5, len: 1.25, f: [330, 470, 540, 640], loud: [0, .7, .8, 1], form: open, rough: .9, gain: .9, det: 18}); }
    if (n === 1) { go({len: 2.25, f: [560, 850, 910, 860, 930, 880, 760, 520], loud: [.8, 1, 1, .95, 1, .9, .7, 0], form: open, rough: .85, gain: 1.7}); go({at: .02, len: 1.9, f: [420, 640, 690, 650, 700, 560], loud: [.5, 1, .9, 1, .8, 0], form: open, rough: 1.2, gain: .9, det: 35, wob: .035}); for (const at of [2.35, 2.72, 3.02]) go({at, len: .26, f: [420, 520, 380], loud: [0, .8, 0], form: shut, rough: .7, gain: 1.0}); }
    if (n === 2) go({len: 1.5, f: [360, 520, 480, 640, 700, 780], loud: [0, .8, .7, 1, .9, 1], form: open, rough: .9, gain: 1.3});
    if (n === 3) { go({len: 1.0, f: [700, 980, 1010, 930, 700, 300], loud: [1, 1, 1, .9, .7, 0], form: open, rough: 1.1, gain: 1.7}); for (const [at, f] of [[1.5, 230], [2.1, 210], [2.9, 185]]) go({at, len: .42, f: [f, f * 1.25, f * .8], loud: [0, .45, 0], form: shut, rough: .5, gain: .7}); }
  },
  /** Something wet that gives way. */
  squelch(k) { if (!this.c) return; const o = this.from(undefined, undefined, .12); for (let i = 0; i < 7; i++) { const at = i * .035 + rnd(0, .03), f = rnd(260, 900); this.rush(o, f, f * rnd(1.5, 2.6), rnd(.05, .11), .55 * k, {q: 3.2, at, soft: .008}); } this.tone(o, 150, 60, .16, .30 * k, {type: 'triangle', cut: 420, at: .02, soft: .01}); },
  torn(k = 1) { if (!this.c) return; const o = this.from(undefined, undefined, .15); this.rush(o, 3400, 500, .20, .75 * k, {q: .8, soft: .002}); for (let i = 0; i < 10; i++) this.rush(o, rnd(900, 2600), rnd(400, 900), .03, .5 * k, {q: 4, at: i * .016 + rnd(0, .012), soft: .001}); this.tone(o, 420, 55, .17, .6 * k, {type: 'triangle', at: .13, soft: .002}); this.tone(o, 62, 34, .5, .5 * k, {at: .12, soft: .004}); this.squelch(k); },
  /** And then only this: drop after drop on the platform. */
  drops() { if (!this.c) return; const o = this.from(undefined, undefined, .7); let at = 0; for (let i = 0; i < 9; i++) { const f = rnd(620, 800); this.tone(o, f, f * 1.7, .05, .10, {at, soft: .002}); this.rush(o, 1400, 900, .03, .10, {q: 2, at, soft: .001}); at += .5 + .11 * i + rnd(0, .2); } },
});
