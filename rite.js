'use strict';
// What she does with whoever she has caught: "Wasted" stands there, the word fades, and candles light by themselves around her.
// A few seconds of it, then every flame goes out at once.
const Rite = {
  s: null, SAVE: 1.0, FROM: 1.0, WORD: 3.0, TURN: 7.0, OUT: 7.9, R: .56,
  /** They lie on the floor and look at her. [back]: as far from her as the room allows. */
  begin(w, h) {
    const g = Haunt.her; if (!g) return; const calm = Haunt.calm, clear = (a, l) => max(0, room(w.x, w.v, a, l) - .22), long = a => { const b = min(1.3, clear(a + PI, 1.6)), c = cos(a), s = sin(a), x = w.x - s * b, v = w.v - c * b, free = min(...[-.36, -.18, 0, .18, .36].map(o => { let l = .4; while (l < 2.6 && !solidAt(x + s * l + c * o * cl(l / 1.2), v + c * l - s * o * cl(l / 1.2))) l += .08; return l; })); return min(2.35, free); }; for (let i = 1, best = long(h) + .12, h0 = h; i < 16; i++) { const a = h0 + i * PI / 8, l = long(a); if (l > best) { best = l; h = a; } } const back = min(clear(h + PI, 1.6), 1.3); w.x -= sin(h) * back; w.v -= cos(h) * back; w.h = h; const d = cl(long(h) - .36, .8, 2.0), y = w.y;
    const free = room(w.x + sin(h) * d, w.v + cos(h) * d, h, 2.4), lean = z => Math.asin(cl((z - .12) / 1.3)), back_ = cl(free - .72, 0, .8); // how far she can bend back, and be thrown, before there is a wall
    Object.assign(g, {x: w.x + sin(h) * d, v: w.v + cos(h) * d, y, h, up: undefined, fw: undefined, ly: 0, b: 0, age: 0}); g.how = {b: 0, hair: 'over', bow: .7, raise: 0};
    const c = [g.x, g.v], lights = []; for (let i = 0; i < 11; i++) { const a = h + PI + (i - 5) / 11 * 2 * PI + rnd(-.09, .09), l = this.R + rnd(.10, .17); if (abs(i - 5) < 1) continue; let k = l; while (k > .3 && solidAt(c[0] + sin(a) * (k + .06), c[1] + cos(a) * (k + .06))) k -= .05; if (k > .32) lights.push({x: c[0] + sin(a) * k, v: c[1] + cos(a) * k, tall: rnd(.07, .24), r: rnd(.017, .026), at: 0, n: rnd(0, 9)}); }
    lights.sort((p, q) => hypot(q.x - w.x, q.v - w.v) - hypot(p.x - w.x, p.v - w.v)); lights.forEach((q, i) => { q.at = this.FROM + .25 + i * .19 + rnd(-.05, .05); });
    const star = [0, 1, 2, 3, 4, 5].map(i => { const a = h + i * 2 * 2 * PI / 5; return [c[0] + sin(a) * this.R, c[1] + cos(a) * this.R]; }), ring = Array.from({length: 33}, (_, i) => { const a = h + i / 32 * 2 * PI, l = this.R + .012 * sin(i * 2.3); return [c[0] + sin(a) * l, c[1] + cos(a) * l]; }), dry = (a, b) => !solidAt(...a) && !solidAt(...b);
    const n = Trap.on ? Glass.hurt : 9; // every time there is a little more of it
    this.s = {t: 0, lean: min(.75, lean(free)), thrown: min(.9, lean(free - back_)), left: back_, back: back_, last: Trap.on && Glass.hurt >= Glass.LAST, saved: Trap.on && Glass.hurt < Glass.LAST, lights, y, c, h, lines: [...(n < 2 ? [] : ring.slice(1)).map((q, i) => ({a: ring[i], b: q, at: 1.5 + i * .045})), ...(n < 3 ? [] : star.slice(1)).map((q, i) => ({a: star[i], b: q, at: 2.4 + i * .28, slow: .3}))].filter(q => dry(q.a, q.b)), was: Haunt.torch}; Den.ride = {y: .46, pitch: -(.27 + .11 * (2 - d)), roll: 3}; Haunt.show(0, true); Night.chant(this.FROM + .4, this.OUT - this.FROM - .5, n);
  },
  /** How much a candle burns at the moment, 0 … about 1.2. */
  burn(q) { const {t} = this.s; if (t < q.at || t >= this.OUT + (this.s.last ? 1 : 0)) return 0; const f = Haunt.calm ? 1 : .86 + .14 * sin(t * 11 + q.n) * sin(t * 6.3 + q.n * 2); return min(1, (t - q.at) / .22) * f * (1 + .9 * sm((t - this.TURN) / .5)); },
  /** When it goes black: at once, or after the phone has had its say. */
  get end_() { return this.OUT + (this.s?.saved ? this.SAVE : 0); },
  tick(dt, t) {
    const s = this.s, g = Haunt.her; if (!s || !g) return; s.t = t; const calm = Haunt.calm, up = sm((t - 2.5) / 2.0), fit = calm ? 0 : sm((t - 4.4) / 1.6), end = calm ? 0 : sm((t - this.TURN) / .16), twitch = fit * (1 - end); s.jerk = (s.jerk || 0) * Math.exp(-dt * 9); if (twitch > .2 && (s.wait = (s.wait ?? .3) - dt) <= 0) { s.wait = rnd(.16, .5); s.jerk = rnd(-1, 1); }
    for (const q of s.lights) if (!q.lit && t >= q.at) { q.lit = true; Night.flame(q.x, q.v); } if (!s.blown && t >= this.OUT) { s.blown = true; if (!s.last) Night.puff(s.c[0], s.c[1]); if (s.saved) Night.shield(); } if (s.last && !s.tried && t >= this.OUT - 1.5) { s.tried = true; Night.shield(true); } if (!s.seen && !calm && t >= this.TURN) { s.seen = true; Night.stare(); }
    const slow = sin(t * 1.5), turn = .30 * up * slow * (1 - end) + .5 * twitch * s.jerk; Object.assign(g.how, {b: .13 * fit * (1 - end), hair: end > .5 ? 'open' : up > .5 ? 'back' : 'over', raise: up * (1 - end), reach: .92 * end, low: end, bow: mix(mix(.7, -s.lean, up), -.12 * end, end), sway: .55 * up * sin(t * 1.5 + .8) * (1 - end) + .5 * twitch * s.jerk, tip: .28 * twitch * sin(t * 2.3) + .22 * end + .3 * twitch * s.jerk, turn});
    const safe = s.saved ? sm((t - this.OUT) / .14) : 0; if (safe) { Object.assign(g.how, {reach: .92 * (1 - safe), raise: .55 * safe, bow: mix(-.12, -s.thrown, safe), tip: .5 * safe * (calm ? 0 : sin(t * 23)), hair: 'back'}); const l = calm ? 0 : min(s.left, dt * 1.6 * safe * (.15 + s.left)); s.left -= l; g.x += sin(s.h) * l; g.v += cos(s.h) * l; } // it throws her back
    g.y = s.y + (calm ? 0 : .26 * sm((t - 4.4) / 2.2) * (1 - .4 * end) + .012 * fit * sin(t * 3) + .20 * safe * (1 - s.back / .8)); g.age += dt; Haunt.show(dt); Den.ride.roll = 3 + 1.6 * sin(t * .7) * (calm ? 0 : 1);
    // The light comes from below, out of the candles, and grows with them
    const all = s.lights.length || 1, glow = s.lights.reduce((k, q) => k + this.burn(q), 0) / all; Haunt.torch = .55 * (1 - sm((t - this.FROM) / .8)); const w = Haunt.w, a = atan2(w.x - g.x, w.v - g.v) - .5, wob = calm ? 0 : .02 * sin(t * 9.7); s.from = [s.c[0] + sin(a) * (.50 + wob), s.y + .58, s.c[1] + cos(a) * (.50 + wob)]; s.glow = t >= this.OUT && !s.last ? 0 : 1.9 * glow; { const cold = safe ? 3.4 * safe * (calm ? 1 : .82 + .18 * sin(t * 61)) : s.last && !calm && (t > this.OUT - 1.45 && t < this.OUT - 1.38 || t > this.OUT - 1.1 && t < this.OUT - 1.06) ? 1.1 : 0; if (cold) { s.from = [w.x + sin(s.h + .5) * .55, s.y + .22, w.v + cos(s.h + .5) * .55]; s.glow = -cold; } }
  },
  /** For the renderer: where the firelight stands and how strong it is. */
  fire() { if (Dawn.on) return Dawn.fire(); const s = this.s; return s?.from ? [s.from[0], s.from[1], -s.from[2], s.glow] : Offering.fire() || Folk.light() || [0, 0, 0, 0]; },
  draw(r) {
    const s = this.s; if (!s || Haunt.view !== 'eyes') return; r.rise = 0; const wax = Offering.glow(r.gl, 'wax'), fire = Offering.glow(r.gl, 'flame'), t = s.t, floor = s.y + .006;
    for (const q of s.lines) { const k = cl((t - q.at) / (q.slow || .08)); if (k > 0) r.bar([q.a[0], floor, q.a[1]], [mix(q.a[0], q.b[0], k), floor, mix(q.a[1], q.b[1], k)], .013, t < this.OUT ? [.34, .018, .014] : [.05, .01, .01], .0035); }
    for (const q of s.lights) {
      { const k = this.burn(q), o = .06 + .5 * k; r.bar([q.x, s.y, q.v], [q.x, s.y + q.tall, q.v], q.r, [.62, .55, .42]); if (k > .02) r.bar([q.x, s.y + q.tall * .55, q.v], [q.x, s.y + q.tall + .002, q.v], q.r * 1.02, [.95 * o, .52 * o, .20 * o], q.r * 1.02, wax); } r.orb(q.x, s.y + .004, q.v, q.r * 1.9, .008, [.52, .46, .35]); r.bar([q.x, s.y + q.tall, q.v], [q.x, s.y + q.tall + .014, q.v], .0022, [.03, .02, .02]);
      const k = this.burn(q); if (k > .02) { const lean = Haunt.calm ? 0 : .008 * sin(t * 5 + q.n), y = s.y + q.tall + .010, h = .072 * k; r.bar([q.x, y, q.v], [q.x + lean, y + h, q.v + lean], .0125 * min(1.1, k), [1.5, .62, .14], .0125 * min(1.1, k), fire); r.bar([q.x, y + .004, q.v], [q.x + lean * .6, y + h * .62, q.v + lean * .6], .0132 * min(1, k), [1.7, 1.35, .72], .0066, fire); }
    }
  },
  end() { this.s = null; Choir.hush(); document.body.classList.remove('rite'); },
};

// The phone they carry. Every time she takes them its glass breaks a little further; the fourth time the orb turns red, the
// app says one last word, and the phone dies. Without the charger it can do that only once: saving them takes the last of
// its battery. The next morning it is as good as new.
const Glass = {
  hurt: 0, dead: false, marks: [], LAST: 4, t: 9, el: id => document.getElementById(id), AT: [[1, .13, PI * .80], [0, .71, -PI * .16], [1, .88, -PI * .80], [.30, 0, PI * .42]],
  /** She has them again: it falls on the floor. */
  drop() { if (this.dead) return; this.hurt++; if (this.hurt >= this.LAST) Voice.only = 'Run!'; Night.shatter(.8); this.fresh = this.mark(this.hurt); },
  /** One blow, always at the rim: a small chip there, and from it a few thin cracks that wander off, thin out and now and then
   *  fork. No rings, no web. In shares of the screen's width. */
  mark(n) {
    const T = 19.3 / 9, [ex, ey, into] = this.AT[(n - 1) % 4], x = ex, y = ey * T + (ex % 1 ? 0 : rnd(-.05, .05)), cracks = [], run = (x, y, a, long, w, from, deep) => {
      const p = [[x, y, from, 1]]; let l = 0, bend = rnd(-.05, .05), lit = random() * 9, fork = rnd(.35, .7) * long; while (l < long) { const d = rnd(.010, .026); bend = bend * .85 + rnd(-.024, .024); a += bend + (random() < .10 ? rnd(-.5, .5) : 0); l += d; lit += .35; x += cos(a) * d; y += sin(a) * d; p.push([x, y, from + l, .30 + .70 * abs(sin(lit) * sin(lit * .37 + 1))]); if (deep && l > fork) { fork = 9; run(x, y, a + (random() < .5 ? -1 : 1) * rnd(.35, .8), long * rnd(.2, .45), w * .7, from + l, false); } if (x < -.02 || x > 1.02 || y < -.02 || y > T + .02) break; } cracks.push({p, w, far: from + l}); };
    const long = [[.52, .24], [.74, .40, .16], [1.15, .46, .22], [1.7, .62, .30, .14]][min(n, 4) - 1]; long.forEach((l, i) => run(x, y, into + (i ? (i % 2 ? 1 : -1) * rnd(.28, .60) * Math.ceil(i / 2) : rnd(-.12, .12)), l * rnd(.85, 1.15), i ? rnd(.55, .8) : 1, 0, i < 2));
    for (let i = 0; i < n; i++) run(rnd(.1, .9), rnd(.15, .85) * T, random() * 6.28, rnd(.05, .13), .5, .3, false); // hairlines on their own
    const chips = Array.from({length: 6 + 2 * n}, () => { const a = into + rnd(-1.45, 1.45), l = .046 * random() ** .7; return [x + cos(a) * l, y + sin(a) * l, rnd(.004, .014), random() * PI, random()]; }), rim = Array.from({length: 7}, (_, i) => { const a = into - 1.5 + i * .5, l = rnd(.016, .042); return [x + cos(a) * l, y + sin(a) * l]; });
    const m = {x, y, far: max(...cracks.map(q => q.far)), cracks, chips, rim, k: 0}; if (n > 2) { m.lines = [[rnd(.80, .95), .003, random()]]; const a = random() * 6, b = random() * 6; m.blot = Array.from({length: 44}, (_, i) => { const u = i / 44 * 2 * PI; return .10 + .028 * sin(u * 2 + a) + .014 * sin(u * 3 + b) + rnd(-.002, .002); }); } this.marks.push(m); return m;
  },
  /** It shows only when the phone is in their hand again. */
  tick(dt) {
    if (this.bye) this.low(dt); if (!this.fresh) return; const w = Haunt.frozen && Den.s ? Den.s : null; if (w && !(w.act === 'wake' && w.t > 4.6)) return; if (this.t > 8) this.t = 0; const was_ = this.t; this.t += dt; const m = this.fresh, was = m.k; m.k = max(m.k, .3 + .7 * sm(this.t / .7)); if (floor(was * 7) !== floor(m.k * 7)) Night.shatter(.16); if (this.hurt < this.LAST) { this.paint(); if (this.t > .9) { this.fresh = null; this.t = 9; } return; }
    if (!this.dead) this.paint(); if (Haunt.frozen) this.t = min(this.t, .75); const t = this.t; if (t > .8 && !App.dying && !this.dead) { App.reset(); App.phase = 'idle'; App.shut = -99; App.dying = true; Aura.assemble(); } if (t > 2.5 && was_ <= 2.5) Voice.say('Run!'); if (t > 4.0 && was_ <= 4.0) { Voice.rate = .66; Voice.say('Run!'); } if (t > 5.0 && !this.dead) { this.die(); this.fresh = null; this.t = 9; }
  },
  die() { this.dead = true; document.body.classList.add('phonedead'); Voice.stop(); App.reset(); App.shut = -99; App.dying = false; Voice.dead = true; Voice.rate = 1; Night.shut(); const e = this.el('last'); e.hidden = false; e.classList.add('on'); this.paint(); },
  /** It has saved them, and there was no charger to feed it. Once they're awake it says so, and goes off for the night. */
  spent() { if (!this.dead && !this.bye) this.bye = 1e-6; },
  low(dt) {
    const was = this.bye, t = this.bye += dt, at = q => was <= q && t > q; if (this.dead || Haunt.frozen) { if (this.dead) this.bye = 0; return; }
    if (at(.1)) { this.up = !document.body.matches('.away, .raised'); if (this.up) this.raise(true); /* they look at it */ document.body.classList.add('low'); App.reset(); App.phase = 'idle'; App.shut = -99; Voice.stop(); } if (at(.9)) { Voice.rate = .94; Voice.say("Charge is low, I'm sorry."); } if (at(3.0)) { App.dying = true; Aura.assemble(); } if (t > 3.9) { this.bye = 0; this.flat(); this.spentAll = true; if (this.up) setTimeout(() => this.raise(false), 1400); }
  },
  /** Not broken, only empty: they left without the charger. */
  flat() { if (this.dead) return; this.empty = true; this.fresh = null; this.t = 9; this.die(); },
  heal() { if (!this.hurt && !this.dead) return; this.hurt = this.bye = 0; this.empty = this.spentAll = false; this.dead = Voice.dead = App.dying = false; document.body.classList.remove('phonedead'); Voice.only = ''; Voice.rate = 1; this.marks = []; this.fresh = null; this.t = 9; const e = this.el('last'); e.hidden = true; e.classList.remove('on'); this.paint(); },
  paint() {
    const c = this.el('cracked'), s = this.el('screen'), d = min(2, devicePixelRatio || 1), W = round(s.clientWidth * d), H = round(s.clientHeight * d); if (!W) return; if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } s.dataset.hurt = this.dead ? 'dead' : this.hurt; s.style.setProperty('--phone', s.clientWidth + 'px'); const g = c.getContext('2d'); g.clearRect(0, 0, W, H); g.lineJoin = 'round'; g.lineCap = 'round'; const u = W / 340;
    for (const m of this.marks) {
      const reach = m.far * m.k; if (m.lines && !this.dead) for (const [x, w, k] of m.lines) { g.fillStyle = ['#3cf2ff', '#ff3cc8', '#e9ffe0', '#5a6bff'][k * 4 | 0] + 'a0'; g.fillRect(x * W, 0, max(1, w * W), H); }
      if (m.blot && !this.dead) { const R = i => m.blot[i % 44] * W * m.k; for (const [grow, col] of [[1.10, '#4a1c8690'], [1, '#050308']]) { g.fillStyle = col; g.beginPath(); for (let i = 0; i <= 44; i++) { const a = i / 44 * 2 * PI, l = R(i) * grow; g.lineTo(m.x * W + cos(a) * l, m.y * W + sin(a) * l); } g.fill(); } } // where the picture has died
      for (const {p, w, far} of m.cracks) for (let i = 1; i < p.length && p[i][2] <= reach; i++) { // a dark split, and light only where its edge catches it
        const thin = w * u * (1.15 - .85 * p[i][2] / far), a = p[i - 1], b = p[i], go = (off, col, by) => { g.strokeStyle = col; g.lineWidth = max(.45, thin * by); g.beginPath(); g.moveTo(a[0] * W + off * u, a[1] * W + off * u); g.lineTo(b[0] * W + off * u, b[1] * W + off * u); g.stroke(); }; go(.55, 'rgba(0,0,6,.60)', 1.7); go(0, `rgba(226,234,246,${(b[3] * (this.dead ? .50 : .95)).toFixed(2)})`, .85); }
      g.fillStyle = 'rgba(8,9,14,.82)'; g.beginPath(); g.moveTo(m.x * W, m.y * W); for (const [x, y] of m.rim) g.lineTo(x * W, y * W); g.fill(); // the chip itself
      for (const [x, y, r, a, k] of m.chips) { g.fillStyle = k < .45 ? 'rgba(14,16,24,.8)' : `rgba(214,224,238,${((this.dead ? .14 : .26) + .34 * (k - .45)).toFixed(2)})`; g.beginPath(); for (let i = 0; i < 3; i++) g.lineTo(x * W + cos(a + i * 2.1) * r * W, y * W + sin(a + i * 2.1) * r * W * (.45 + .6 * k)); g.fill(); }
    }
  },
};
