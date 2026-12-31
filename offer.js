'use strict';
// The blue platform by the Library. By day it is bare. In the haunted hours somebody is getting it ready: after every catch
// one thing more stands there, and nobody is ever seen bringing it. First a pole; then the cloth and the flowers; then two
// lamps, a blue one and a red one, and the shoes of everybody who is coming; and at last a ring of candles around a place
// that is still empty, a rope, and what the one before them wore: dark glasses and a white cane (trap.js, dawn.js).
const Offering = {
  at: undefined, seen: 0, BLUE: [.10, .27, .66], WHITE: [.74, .76, .78], FLOWERS: [[.95, .46, .06], [.95, .74, .12], [.95, .46, .06], [.46, .13, .50], [.95, .74, .12], [.70, .08, .08]],
  /** The platform: its middle, and how high it is. False where a campus has none. */
  place() {
    if (this.at) return this.at;
    if (typeof Own === 'undefined' || !Own.L?.objects?.length) return false;
    const h = typeof Trap !== 'undefined' ? Trap.house : null;
    const o = (h && Own.L.objects.find(o => o.m === 's_box' && o.f === 0 && o.c === '#2f73b4' && Trap.within(h.plan, o.x, o.v)))
      || Own.L.objects.find(o => o.m === 's_box' && o.f === 0 && o.c === '#2f73b4');
    return this.at = o ? {x: o.x, v: o.v, y: footOf(Own.L, o, Own.ys), top: footOf(Own.L, o, Own.ys) + scaleOf(o)[1], w: scaleOf(o)[0] / 2, d: scaleOf(o)[2] / 2} : false;
  },
  /** How many things are there by now, 0 … 4. */
  get stage() { return Trap.on && this.place() ? Dawn.on ? 4 : min(4, Trap.cracks) : 0; },
  /** They see it again, and there is more of it. */
  tick(w) { const n = this.stage, p = this.at; if (n <= this.seen || w.f !== 0 || Haunt.frozen || Haunt.her || Trap.hide || Trap.line > 0 || !Trap.near(w, p.x, p.v, 7) || !Haunt.inView(w, {x: p.x, v: p.v - p.d - .3, y: w.y}, .5)) return; this.seen = n; Trap.say(...['This was not here before.', 'Now there is more.', 'Whose shoes are these?', 'In the middle something is not there.'].slice(n - 1, n)); },
  /** The place in front of it that everything is arranged around: what lies there in the end is the phone. */
  middle(r = 1.62, a = .02) { const p = this.place(), h = PI + .45 + a; return [p.x + .02 + sin(h) * r, p.v - .06 + cos(h) * r]; },
  /** The two lamps on the floor beside it: blue on one side, red on the other. As many numbers for each as a shader wants. */
  lamps() {
    const w = Haunt.w, endOn = typeof Endings !== 'undefined' && Endings.on && Endings.s?.ritualLamps;
    const p = ((Trap.on && this.stage > 2) || endOn) && w && w.f === 0 && this.place();
    if (!p) return [[0, 0, 0, 0], [0, 0, 0, 0]];
    const calm = Haunt.calm, d = Dawn.on, t = endOn ? Endings.t : Haunt.t;
    const k = (d || endOn ? 2.1 : 1.35) * sm((26 - hypot(p.x - w.x, p.v - w.v)) / 6) * (d ? Dawn.dusk() : 1);
    const low = calm ? 1 : .94 + .06 * sin(t * 1.3), q = calm ? 1 : .90 + .10 * sin(t * 1.9 + 1);
    const L = (r, a, s) => { const [x, v] = this.middle(r, a); return [x, p.y + .95, -v, s]; };
    return [L(1.55, .80, k * low), L(1.42, -.64, k * .95 * q)];
  },
  /** Everybody's shoes, the way people leave them: here a heap, there a pair by itself, kicked off, one on its side, and one that has lost the other. Different in every game, the same all through it. */
  shoes() {
    if (this.pairs) return this.pairs; const out = this.pairs = [], C = [[.20, .13, .09], [.09, .09, .10], [.42, .30, .20], [.55, .12, .12], [.30, .32, .36], [.62, .58, .50], [.12, .16, .28]], rnd = (a, b) => a + (b - a) * random(), bell = k => (random() + random() + random() - 1.5) * k, m = this.middle(), polar = (r, a) => this.middle(r, a);
    const free = (x, v) => { const d = hypot(x - m[0], v - m[1]); return d > .95 && !Own.place.hit(x, v, .13, this.at.y) && room(...m, atan2(x - m[0], v - m[1]), d + .2) > d + .1 && out.every(q => hypot(q.x - x, q.v - v) > .125) && this.lamps_().every(q => hypot(q[0] - x, q[1] - v) > .30); };
    const heaps = Array.from({length: 4}, () => [...polar(rnd(2.7, 4.3), rnd(-.75, 1.0)), rnd(.28, .55)]), lost = 3 + floor(random() * 12); for (let i = 0, n = 0; i < 19 && n < 900; n++) {
      const z = random() < .6 && heaps[floor(random() ** 1.6 * 4)], [x, v] = z ? [z[0] + bell(z[2] * 1.7), z[1] + bell(z[2] * 1.7)] : polar(rnd(2.5, 5.2), rnd(-.85, 1.1)), k = floor(random() * 7), s = (k === 3 ? .74 : k === 5 ? .88 : 1) * rnd(.94, 1.06), h = atan2(m[0] - x, m[1] - v) + (random() < .3 ? rnd(-PI, PI) : bell(1.5)), c = C[k].map(q => q * rnd(.8, 1.15)), wild = random(), two = [];
      for (const e of i === lost ? [1] : [-1, 1]) { const apart = wild < .45 ? rnd(.055, .085) : wild < .85 ? rnd(.07, .14) : rnd(.16, .34), on = bell(wild < .45 ? .07 : .22), roll = random() < (wild < .45 ? .02 : .20) ? (random() < .65 ? PI / 2 * e : PI) : 0; two.push({x: x + (cos(h) * e * apart + sin(h) * on) * s, v: v + (-sin(h) * e * apart + cos(h) * on) * s, h: h + bell(wild < .45 ? .35 : 1.5), roll, side: e, c, s, n: k}); }
      if (two.every(q => free(q.x, q.v)) && (!two[1] || hypot(two[0].x - two[1].x, two[0].v - two[1].v) > .10 * s)) { out.push(...two); i++; } } return out;
  },
  /** Where the two lamps stand. */
  lamps_() { return [[1.55, .80], [1.42, -.64]].map(q => this.middle(...q)); },
  /** The light of a candle: beside the register once the phone is dead, or the ring of them here. */
  fire() {
    const w = Haunt.w, endOn = typeof Endings !== 'undefined' && Endings.on && Endings.s?.candlesOn;
    if ((!Trap.on && !endOn) || !w || w.f !== 0) return null;
    const p = this.place(), all = [];
    if (p && (endOn || this.stage > 3)) {
      const [a, b] = this.middle(), t = endOn ? Endings.t : Haunt.t;
      const base = endOn && Endings.id === 'pintu' ? (1.55 + (Endings.s?.fireBoost || 0) * .55) : .34;
      const flick = endOn && Endings.id === 'pintu' ? (Haunt.calm ? 1 : .90 + .10 * sin(t * 9.5) * sin(t * 5.7)) : (Haunt.calm ? 1 : (.34 + .03 * sin(t * 8) * sin(t * 5.1)) / .34);
      all.push([a, p.y + (endOn ? .72 : .55), -b, base * flick, hypot(a - w.x, b - w.v)]);
    }
    const d = Trap.on && Glass.dead && Trap.desk(); if (d) all.push([...this.candle(d), hypot(d.x - w.x, d.v - w.v)]);
    if (!all.length) return null; all.sort((a, b) => a[4] - b[4]); const [x, y, z, k, l] = all[0]; return [x, y, z, k * (all[1] ? cl((all[1][4] - l) / 1.2) : 1)];
  },
  candle(d) { return [d.x + .36, d.y + .30, -(d.v + .10), .55 + (Haunt.calm ? 0 : .05 * sin(Haunt.t * 9) * sin(Haunt.t * 5.3))]; },
  SHAPES: {wax: [[1, 0], [1, .94], [.82, 1], [0, 1]], flame: [[0, 0], [.62, .06], [1, .24], [.92, .42], [.58, .66], [.22, .88], [0, 1]]},
  /** Something round that glows by itself, one wide and one high: 'wax' or a pointed 'flame'. */
  glow(gl, kind) {
    if (this.gl !== gl) { this.gl = gl; this.made = {}; } if (this.made[kind]) return this.made[kind]; const s = this.SHAPES[kind], p = [], n = [], N = 12, put = (i, a) => { const [r, y] = s[i], h = a / N * 2 * PI; p.push(r * cos(h), y, r * sin(h)); n.push(cos(h), 0, sin(h)); };
    for (let i = 1; i < s.length; i++) for (let a = 0; a < N; a++) for (const [j, b] of [[i - 1, a], [i, a], [i, a + 1], [i - 1, a], [i, a + 1], [i - 1, a + 1]]) put(j, b);
    const k = p.length / 3, vao = gl.createVertexArray(); gl.bindVertexArray(vao); [[p, 3], [n, 3], [Array(k * 3).fill(1), 3], [Array(k * 2).fill(0), 2], [Array(k).fill(31), 1]].forEach(([d, c], at) => { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, c, gl.FLOAT, false, 0, 0); }); gl.bindVertexArray(null); return this.made[kind] = {vao, n: k};
  },
  /** A candle with its flame. */
  light(r, x, y, v, tall, n = 0, z = 1) { const wax = this.glow(r.gl, 'wax'), fire = this.glow(r.gl, 'flame'), t = Haunt.t, k = Haunt.calm ? 1 : .88 + .12 * sin(t * 11 + n) * sin(t * 6.3 + n * 2), lean = Haunt.calm ? 0 : .007 * sin(t * 4 + n); r.bar([x, y, v], [x, y + tall, v], .019 * z, [.62, .55, .42]); r.bar([x, y + tall * .6, v], [x, y + tall + .002, v], .0195 * z, [.62, .32, .12], .0195 * z, wax); r.bar([x, y + tall + .008, v], [x + lean, y + tall + .008 + .070 * k * z, v + lean], .0125 * z, [1.5, .62, .14], .0125 * z, fire); r.bar([x, y + tall + .012, v], [x + lean * .6, y + tall + .010 + .042 * k * z, v + lean * .6], .0132 * z, [1.7, 1.35, .72], .0066 * z, fire); },
  drawSet(r, opts = {}) {
    const p = this.place(); if (!p) return;
    r.rise = 0;
    const {x, v, y, top} = p, n = opts.stage ?? 4, t = opts.t ?? Haunt.t;
    const L = x - 1.12, R = x + .80, B = v + .60, F = v - .92, H = y + 2.34, move = (i, k) => Haunt.calm ? 0 : k * .012 * sin(t * .7 + i * .35);
    if (opts.pole) {
      const h = PI + .45, a = x + .02 - .265 * sin(h), c = v - .06 - .265 * cos(h);
      r.bar([a, top, c], [a, top + 2.15, c], .036, [.52, .47, .24]);
      for (const q of [.35, .72, 1.1, 1.5, 1.9]) r.bar([a, top + q, c], [a, top + q + .018, c], .041, [.40, .35, .17]);
      if (opts.rope) {
        const rope = [.56, .43, .26]; let was = null;
        for (let i = 0; i <= 60; i++) { const u = i / 60, b = u * 5.2 * 2 * PI, q = [a + sin(b) * .049, top + .98 + .115 * u + .006 * sin(i * 1.7), c + cos(b) * .049]; if (was) r.bar(was, q, .0125, i % 2 ? rope : rope.map(z => z * .72)); was = q; }
        for (const q of [[a - .07, top + .92, c - .06], [a - .10, top + .55, c - .08], [a - .09, top + .16, c - .10], [a - .16, top + .015, c - .16], [a - .30, top + .014, c - .12]]) { r.bar(was, q, .0125, rope); was = q; }
      }
    }
    if (n < 2) return;
    // The cloth: blue in the middle, white to the sides, in folds down to the floor
    const fold = (a, b, i, c) => r.bar([a, H - .03, b], [a + move(i, 1), y + .03, b + move(i + 4, 1)], .047, c, .036);
    for (let i = 0; i < 28; i++) { const k = i / 27, a = mix(L, R, k), c = k > .22 && k < .80 ? this.BLUE : this.WHITE; fold(a, B - (i % 2 ? .035 : 0), i, c.map(q => q * (i % 2 ? 1 : .74))); }
    for (let i = 0; i < 20; i++) { const k = i / 19; fold(R + .04 - (i % 2 ? .035 : 0), mix(B, F, k), i + 30, (k < .5 ? this.BLUE : this.WHITE).map(q => q * (i % 2 ? 1 : .74))); }
    { // two posts and what is wound around them
      const flower = (a, b, c, i) => { const z = this.FLOWERS[(i * 7 + (i >> 2)) % 6], s = .034 + .012 * ((i * 5) % 3) / 2; r.orb(a, b, c, s, s * .8, z); }, post = (a, c, m) => { r.bar([a, y, c], [a, H, c], .022, [.55, .56, .58]); for (let i = 0; i < 36; i++) flower(a + .035 * sin(i * 1.9), y + .10 + i * .063, c + .035 * cos(i * 1.9), i + m); };
      post(L, F, 0); post(R, F, 9);
      r.bar([L, H, F], [R, H, F], .022, [.55, .56, .58]);
      for (let i = 0; i < 36; i++) flower(mix(L, R, (i + .5) / 36), H + .03 * sin(i * 1.7), F + .02 * cos(i * 2.1), i + 4);
      for (const q of [.30, .72]) for (let i = 0; i < 9; i++) flower(mix(L, R, q) + move(i, i * .25), H - .10 - i * .085, F + .02, i * 2 + 1);
    }
    if (opts.rug) {
      const [rx, rv] = this.middle(2.22, -.035), a = PI + .45 - .035;
      r.cube(rx, y, rv, .92, .014, .72, a, [.46, .06, .07]);
      r.cube(rx, y + .002, rv, .80, .015, .60, a, [.60, .12, .10]);
    }
    if (opts.lamps) {
      const lamp = this.glow(r.gl, 'wax'), pts = this.lamps_();
      [[[.30, .72, 2.0], pts[0]], [[2.0, .20, .12], pts[1]]].forEach(([c, [a, b]]) => {
        const k = [x - .1 - a, v - .1 - b], l = hypot(...k), g = [-k[0] / l, -k[1] / l], h = atan2(g[0], g[1]), on = Dawn.on ? Dawn.dusk() : 1, dim = c.map(q => q * (.1 + .9 * on));
        r.cube(a, y, b, .22, .03, .16, h, [.05, .05, .06]);
        for (const s of [-1, 1]) r.bar([a + cos(h) * .105 * s, y + .02, b - sin(h) * .105 * s], [a + cos(h) * .105 * s, y + .17, b - sin(h) * .105 * s], .009, [.07, .07, .08]);
        r.cube(a, y + .09, b, .19, .15, .09, h, [.06, .06, .07]);
        r.bar([a + g[0] * .046, y + .165, b + g[1] * .046], [a + g[0] * .056, y + .167, b + g[1] * .056], .066, dim, .066, lamp);
        r.bar([a - g[0] * .05, y + .10, b - g[1] * .05], [a - g[0] * .22, y + .012, b - g[1] * .22], .006, [.03, .03, .03]);
      });
    }
    if (opts.shoes) {
      for (const q of this.shoes()) {
        const S = q.s, s = q.side, sn = sin(q.h), cs = cos(q.h), cr = cos(q.roll), sr = sin(q.roll), mid = !q.roll ? .035 : abs(sr) > .5 ? .046 : .040;
        const P = (a, b, f) => { const A = a * cr - (b - .035) * sr, H = mid + a * sr + (b - .035) * cr; return [q.x + (A * cs + f * sn) * S, y + H * S, q.v + (-A * sn + f * cs) * S]; };
        r.bar(P(0, .012, -.10), P(s * .006, .012, .10), .042 * S, q.c.map(z => z * .5), .046 * S);
        if (q.n === 2 || q.n === 5) { r.bar(P(-.038, .02, .035), P(0, .062, .062), .010 * S, q.c); r.bar(P(.038, .02, .035), P(0, .062, .062), .010 * S, q.c); }
        else { r.bar(P(0, .040, -.075), P(s * .006, .034, .095), .040 * S, q.c, .038 * S); if (!q.roll) r.orb(...P(0, .072, -.062), .026 * S, .012 * S, [.03, .03, .03], .040 * S, q.h); }
      }
    }
    if (opts.bowls) {
      for (const [d, a, c] of [[1.42, -.34, [.93, .55, .10]], [1.80, -.24, [.80, .76, .66]], [1.38, .40, [.72, .10, .09]], [2.05, -.06, [.95, .74, .12]]]) {
        const [bx, bv] = this.middle(d, a);
        r.orb(bx, y + .035, bv, .105, .040, [.56, .40, .16]);
        for (let i = 0; i < 7; i++) { const b = i * .9; r.orb(bx + (i ? .052 : 0) * sin(b), y + .070 + (i ? 0 : .025), bv + (i ? .052 : 0) * cos(b), .032, .026, c.map(q => q * (.8 + .06 * (i % 4)))); }
      }
      if (typeof Photos !== 'undefined' && Photos.luck) for (let i = 0; i < 46; i++) {
        const [px, pv] = this.middle(1.0 + 1.7 * Photos.luck(i * 3.7), mix(-.62, 1.15, Photos.luck(i * 1.3 + 5)));
        r.orb(px, y + .004, pv, .017 + .008 * Photos.luck(i), .004, this.FLOWERS[i % 6], .012, i);
      }
    }
    if (opts.candles) {
      const [mx, mv] = this.middle();
      for (let i = 0; i < 11; i++) { const b = i / 11 * 2 * PI, l = .33 + .03 * sin(i * 2.7); this.light(r, mx + sin(b) * l, y, mv + cos(b) * l, .10 + .055 * ((i * 5) % 4), i * 1.7, 1.7); }
      if (typeof Endings !== 'undefined' && Endings.on && Endings.id === 'pintu') {
        const rim = [
          [L + .18, F + .18], [L + .58, F + .14], [x + .02, F + .14], [R - .16, F + .18],
          [L + .18, B - .22], [R - .16, B - .22], [L + .18, v - .18], [R - .16, v - .18],
        ];
        rim.forEach(([cx, cv], i) => this.light(r, cx, top, cv, .20 + .04 * (i % 3), i * 2.3 + 4, 1.85));
      }
      const a = PI + .45 + .35, c = [cos(a), -sin(a)], f = [sin(a), cos(a)], at = (p, q) => [mx + c[0] * p + f[0] * q, y + .004, mv + c[1] * p + f[1] * q], CH = [.95, .93, .86];
      for (const [p, q, u, w_] of [[-.05, -.095, .05, -.095], [.05, -.095, .05, .095], [.05, .095, -.05, .095], [-.05, .095, -.05, -.095]]) r.bar(at(p, q), at(u, w_), .008, CH);
    }
    if (opts.glassesCane) {
      const gx = x - .34, gv = v - .30, g = top + .062, dark = [.012, .012, .016];
      r.cube(gx, top, gv + .03, .30, .030, .22, .2, [.74, .72, .66]);
      r.cube(gx, top + .030, gv + .03, .27, .018, .20, .2, [.66, .64, .58]);
      for (const s of [-1, 1]) { r.orb(gx + s * .036, g, gv, .031, .027, dark, .006); r.bar([gx + s * .066, g + .012, gv], [gx + s * .062, top + .054, gv + .12], .0028, dark); }
      r.bar([gx - .012, g + .008, gv - .002], [gx + .012, g + .008, gv - .002], .0028, dark);
      const lo = [x + .46, y + .01, v - p.d - .16], up = [x + .40, top + .62, v - p.d + .22], on = k => lo.map((q, i) => mix(q, up[i], k));
      r.bar(on(0), on(.20), .0085, [.72, .08, .07]); r.bar(on(.20), on(.86), .0085, [.92, .92, .90]); r.bar(on(.86), on(1), .0125, [.05, .05, .06]);
    }
  },
  draw(r) {
    const w = Haunt.w, p = this.place(); if (!Trap.on || w.f > 1) return; r.rise = 0; const d = Glass.dead && Trap.desk(); if (d) this.light(r, d.x + .36, d.y, d.v + .10, .16);
    const n = this.stage; if (!n || !p || hypot(p.x - w.x, p.v - w.v) > 24) return;
    this.drawSet(r, {stage: n, pole: !Dawn.on, rope: n > 3 && !Dawn.on, lamps: n > 2, shoes: n > 2, candles: n > 3 && !Dawn.on, glassesCane: n > 3 && !Dawn.on});
  },
};
