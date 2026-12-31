'use strict';
// What is broken stays broken until morning: the cupboard she has torn open, the doors she has come through, and the store
// room's own door, which gives way a little more every time they are locked in there. First the lock is all that holds it, then
// a chain through the hole where the lock was, then boards nailed across what is left; and the last time it only leans there.
// A thing is cut once, when it breaks, out of the model that stood there, and is then drawn like any other; what has fallen off
// lies on the floor as one single shape. So a wreck costs no more than what it was. The campus itself is never touched.
const Wreck = {
  R: [0, .24, .46, .70, .74], doors: new Map(), changed: new Map(), rubble: [], bodies: [], fall: null, soon: 0,
  RAW: [.64, .45, .27], BARE: [.52, .58, .59], PLANK: [.50, .37, .23],

  // ---- Cutting ----
  /** Triangles that x1 … x2, y1 … y2 falls into, long along the grain. [score]: how far from the blow, 0 …; [root]: which edge it hangs on. */
  cells(x1, x2, y1, y2, NX, NY, score, root) {
    const at = (i, j) => [i === 0 ? x1 - .02 : i === NX ? x2 + .02 : x1 + (x2 - x1) * (i + (random() - .5) * .62) / NX, j === 0 ? y1 - .02 : j === NY ? y2 + .02 : y1 + (y2 - y1) * (j + (random() - .5) * .85) / NY], P = Array.from({length: NX + 1}, (_, i) => Array.from({length: NY + 1}, (_, j) => at(i, j))), all = [], edges = new Map();
    for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) { const q = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]]; for (const t of random() < .5 ? [[0, 1, 2], [0, 2, 3]] : [[0, 1, 3], [1, 2, 3]]) {
      const k = t.map(n => q[n]), p = k.map(([a, b]) => P[a][b]), c = [0, 1].map(n => (p[0][n] + p[1][n] + p[2][n]) / 3), e = {p, c, far: score(...c) * rnd(.86, 1.14), root: k.filter(([a, b]) => root(a, b, NX, NY)).length > 1, x: [min(...p.map(z => z[0])), max(...p.map(z => z[0]))], y: [min(...p.map(z => z[1])), max(...p.map(z => z[1]))]}; all.push(e);
      for (let n = 0; n < 3; n++) { const a = k[n].join(), b = k[(n + 1) % 3].join(), id = a < b ? a + '|' + b : b + '|' + a; if (!edges.has(id)) edges.set(id, {a: p[n], b: p[(n + 1) % 3], of: [], luck: random()}); edges.get(id).of.push(e); }
    } }
    all.box = [x1, x2, y1, y2]; all.edges = [...edges.values()]; for (const g of all.edges) if (g.of.length > 1) for (const [a, b] of [[0, 1], [1, 0]]) (g.of[a].by ??= []).push(g.of[b]); return all;
  },
  /** Those that are left when everything as far as [r] is gone, and what hung only on that. */
  keep(cells, r) { const on = new Set(cells.filter(c => c.root && c.far >= r)), todo = [...on]; while (todo.length) for (const q of todo.pop().by || []) if (q.far >= r && !on.has(q)) { on.add(q); todo.push(q); } return on; },
  /** Of the triangles for which [cut] says so, only what lies within these cells. */
  clip(a, on, cut) {
    const out = []; for (let i = 0; i < a.length; i += 36) {
      const t = [0, 12, 24].map(k => a.subarray(i + k, i + k + 12)); if (!cut(t)) { for (let k = 0; k < 36; k++) out.push(a[i + k]); continue; } const lo = n => min(t[0][n], t[1][n], t[2][n]), hi = n => max(t[0][n], t[1][n], t[2][n]), [x1, x2, y1, y2] = [lo(0), hi(0), lo(1), hi(1)];
      for (const c of on) { if (c.x[0] > x2 || c.x[1] < x1 || c.y[0] > y2 || c.y[1] < y1) continue; let p = t; for (let e = 0; e < 3 && p.length > 1; e++) { const [ax, ay] = c.p[e], [bx, by] = c.p[(e + 1) % 3], side = q => (bx - ax) * (q[1] - ay) - (by - ay) * (q[0] - ax), n = []; for (let j = 0; j < p.length; j++) { const q = p[j], z = p[(j + 1) % p.length], d = side(q), f = side(z); if (d >= 0) n.push(q); if (d * f < 0) n.push(Array.from(q, (v, k) => v + (z[k] - v) * d / (d - f))); } p = n; } for (let j = 1; j + 1 < p.length; j++) for (const q of [p[0], p[j], p[j + 1]]) for (let k = 0; k < 12; k++) out.push(q[k]); }
    } return out;
  },
  /** Where it's broken off one sees the bare wood; and cracks go on from there. [reach]: how far; [glow]: light from behind comes through them. */
  edge(b, cells, on, r, z1, z2, raw, reach, glow = 0) {
    for (const e of cells.edges) { if (e.of.length < 2) continue; const n = e.of.filter(c => on.has(c)).length, B = cells.box, [a, z] = [e.a, e.b].map(q => [cl(q[0], B[0], B[1]), cl(q[1], B[2], B[3])]); if (n === 1) b.quad([a[0], a[1], z1], [z[0], z[1], z1], [z[0], z[1], z2], [a[0], a[1], z2], raw.map(q => q * (.72 + .5 * e.luck)));
      if (n < 2 || min(e.of[0].far, e.of[1].far) > r + reach * (.35 + .9 * e.luck) || abs(z[1] - a[1]) < 1.3 * abs(z[0] - a[0])) continue; /* wood splits along its grain */ const l = hypot(z[0] - a[0], z[1] - a[1]) || 1, nx = (a[1] - z[1]) / l, ny = (z[0] - a[0]) / l, strip = (w, at, c, m) => { const p = [[a, -1], [z, -1], [z, 1], [a, 1]].map(([q, s]) => [q[0] + nx * w * s, q[1] + ny * w * s, at]); b.quad(...p, c, m); }, w = .0018 + .0035 * e.luck; for (const [s, q] of [[-1, z1], [1, z2]]) { strip(w, q + s * .0072, [.020, .014, .010], 0); if (glow > .05 && e.luck > .35) strip(w * .4, q + s * .0082, [1.1, .82, .48].map(q => q * glow), 31); } }
  },

  // ---- What takes the place of a thing ----
  /** [o] is drawn like this from now on: [parts] instead of its own. */
  dress(o, a, parts = {}) {
    const S = Own.scene; if (!S) return; this.S = S; this.L = Own.L; let q = this.changed.get(o); if (!q) { const p = S.at(o); this.changed.set(o, q = {o, was: p, mine: {}}); } const make = (k, a) => { S.drop(q.mine[k]); return q.mine[k] = a.length ? S.send(new Float32Array(a)) : null; }, e = {...(S.pose.get(o)?.e || q.was.e)}; e.parts = {...e.parts};
    if (a) e.gpu = make('', a) || {n: 0}; for (const k in parts) e.parts[k] = {...q.was.e.parts[k], gpu: make(k, parts[k]) || {n: 0}}; S.pose.set(o, {...q.was, e});
  },
  /** Everything as it was. */
  heal() {
    if (!this.changed.size && !this.rubble.length && !this.doors.size && !this.bodies.length) return; const S = this.S || Own.scene; this.S = this.L = null; for (const {o, mine} of this.changed.values()) { for (const k in mine) S.drop(mine[k]); S.touch(o); } for (const s of this.doors.values()) S.drop(s.gear); for (const q of this.rubble) if (q) S.drop(q.gpu); if (this.fall) S.drop(this.fall.gpu);
    this.changed.clear(); this.doors.clear(); this.rubble = []; this.bodies = []; this.fall = null; this.soon = 0; Den.chips = []; Den.mine = null; for (const q of Trap.hides || []) q.gone = false; for (const st of Own.place?.stalls || []) if (st.torn) { st.torn = false; Own.place.swing.set(st.o.id, 0); st.bar.off = false; }
  },

  // ---- What lies on the floor ----
  /** Triangles, already where they lie, to what lies on storey [f]. */
  pour(f, a) { if (!a.length) return; const q = this.rubble[f] ??= {a: []}; for (const z of a) q.a.push(z); q.new = true; },
  /** The same, from a thing's own measures. */
  moved(a, m) { const out = new Array(a.length); for (let i = 0; i < a.length; i += 12) { for (let k = 0; k < 3; k++) { out[i + k] = m[k] * a[i] + m[4 + k] * a[i + 1] + m[8 + k] * a[i + 2] + m[12 + k]; out[i + 3 + k] = m[k] * a[i + 3] + m[4 + k] * a[i + 4] + m[8 + k] * a[i + 5]; } for (let k = 6; k < 12; k++) out[i + k] = a[i + k]; } return out; },
  /** A piece of board, seen from its middle: a flat outline with the thickness [t]. */
  chunk(p, c, t, col, raw) { const b = new Kit(), q = p.map(z => [z[0] - c[0], z[1] - c[1]]), mid = [0, 0, 0]; for (const s of [-1, 1]) b.face(q.map(z => [z[0], z[1], s * t]), col, mid); q.forEach((z, i) => { const y = q[(i + 1) % q.length]; b.face([[z[0], z[1], -t], [y[0], y[1], -t], [y[0], y[1], t], [z[0], z[1], t]], raw, mid); }); return b.a; },
  /** It flies off: from [x, y, v], turned by [r], with the speed [u, w, k]. */
  throw_(a, f, x, y, v, r, u, w, k, t = .022) { this.bodies.push({a, f, x, y, v, r, p: 0, q: 0, u, w, k, t, low: Own.place.ys[f] + upAt(Own.L, f, x, v), dr: rnd(-3, 3), dp: rnd(2, 7) * (random() < .5 ? -1 : 1), dq: rnd(-2, 2), at: 0, rest: 0}); if (this.bodies.length > 60) { const b = this.bodies.shift(); this.lie(b); } },
  lie(b) { this.pour(b.f, this.moved(b.a, matrixOf(b.x, b.y, b.v, b.r, b.p, b.q))); },
  tick(dt) {
    if (this.S && (this.S !== Own.scene || this.L !== Own.L)) this.heal(); // another campus
    if (this.soon && !Haunt.frozen && (this.soon -= dt) <= 0) { this.soon = 0; const w = Haunt.w; if (!Haunt.her && !Haunt.chase && !Trap.hide && !Haunt.outside(w)) { Haunt.grace = 0; Trap.quiet = 0; Haunt.hunt(w, Den.say); } }
    if (this.bodies.length) { const P = Own.place; for (const b of this.bodies) {
      b.at += dt; if (b.rest) { b.rest += dt; const k = min(1, dt * 14); b.p += (b.lay - b.p) * k; b.q += (0 - b.q) * k; b.y += (b.low + b.t + b.up - b.y) * k; b.u *= 1 - min(1, dt * 7); b.k *= 1 - min(1, dt * 7); } else { b.w -= 9.8 * dt; b.y += b.w * dt; b.r += b.dr * dt; b.p += b.dp * dt; b.q += b.dq * dt; }
      const x = b.x + b.u * dt, v = b.v + b.k * dt; if (P.hit(x, v, .04, b.y, .1)) { b.u *= -.25; b.k *= -.25; } else { b.x = x; b.v = v; } if (!b.rest && b.y < b.low + .07) { if (b.w < -2.4) { b.w *= -.22; b.y = b.low + .07; b.dp *= .6; } else { b.rest = 1e-6; b.up = .004 + .03 * random(); b.lay = (round(b.p / PI - .5) + .5) * PI; } }
    } if (this.bodies.every(b => b.rest > .7)) { this.bodies.forEach(b => this.lie(b)); this.bodies = []; } }
    const q = this.fall; if (q) { q.w += (3 + 13 * sin(min(1.5, q.p))) * dt; q.p += q.w * dt; if (q.p >= PI / 2) { if (q.w > 1.6 && !q.hit) { q.hit = true; q.w *= -.13; q.p = PI / 2; Night.slam(q.x, q.v); Night.crash(q.x, q.v); Haunt.dim = max(Haunt.dim, .15); } else { this.pour(q.f, this.moved(q.a, this.fallen(q, PI / 2))); Own.scene.drop(q.gpu); this.fall = null; } } }
    const c = Den.chips; if (c?.length && c.every(q => q.t > 2.2)) { const a = []; for (const q of c) this.splint(a, q); this.pour(c[0].f ?? Haunt.w.f, a); Den.chips = []; }
  },
  fallen: (q, p) => times(q.m, matrixOf(0, .012, 0, 0, p * q.out)),
  /** A splinter: three thin sides. */
  splint(a, c) { const d = c.d, s = abs(d[1]) > .9 ? [1, 0, 0] : [0, 1, 0], u = [d[1] * s[2] - d[2] * s[1], d[2] * s[0] - d[0] * s[2], d[0] * s[1] - d[1] * s[0]], l = hypot(...u) || 1, y = [d[1] * u[2] - d[2] * u[1], d[2] * u[0] - d[0] * u[2], d[0] * u[1] - d[1] * u[0]].map(q => q / l), z = u.map(q => q / l), A = [c.x, c.y, c.v], at = (i, k) => A.map((q, n) => q + (z[n] * cos(i * 2.094) + y[n] * sin(i * 2.094)) * c.r * (k ? .5 : 1) + d[n] * c.l * k); for (let i = 0; i < 3; i++) { const n = z.map((q, m) => q * cos((i + .5) * 2.094) + y[m] * sin((i + .5) * 2.094)); for (const p of [at(i, 0), at(i + 1, 0), at(i + 1, 1), at(i, 0), at(i + 1, 1), at(i, 1)]) a.push(p[0], p[1], -p[2], n[0], n[1], -n[2], ...c.c, 0, 0, 0); } },
  /** One shape that is another one in every picture. */
  stream(r, k, a) { const gl = r.gl; if (!a.length) return null; const S = this.live ??= {}, q = S[k]; if (!q || q.gl !== gl) return S[k] = Object.assign(r.send(new Float32Array(a)), {gl}); gl.bindBuffer(gl.ARRAY_BUFFER, q.buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(a), gl.DYNAMIC_DRAW); q.n = a.length / 12; return q; },
  show(r, q, m = ONE) { if (!q?.n) return; const gl = r.gl, {u} = r.lit; gl.uniformMatrix4fv(u.model, false, m); gl.uniform3f(u.stretch, 1, 1, 1); gl.uniform4f(u.paint, 0, 0, 0, 0); gl.bindVertexArray(q.vao); gl.drawArrays(gl.TRIANGLES, 0, q.n); },
  draw(r) {
    if (!Own.on || !r.send) return; const w = Haunt.w, z = this.rubble[w.f]; if (z) { if (z.new) { z.new = false; r.drop(z.gpu); z.gpu = r.send(new Float32Array(z.a)); } this.show(r, z.gpu); }
    const a = []; for (const b of this.bodies) for (const q of this.moved(b.a, matrixOf(b.x, b.y, b.v, b.r, b.p, b.q))) a.push(q); for (const c of Den.chips || []) this.splint(a, c); if (a.length) this.show(r, this.stream(r, 'loose', a));
    const f = this.fall; if (f) this.show(r, f.gpu, this.fallen(f, min(PI / 2, f.p))); const s = Den.locked || Den.s?.act === 'wake' ? this.doors.get((Den.locked?.d || Den.s.den?.d)?.o.id) : null; if (s?.gear) { const j = Haunt.calm ? 0 : (Den.locked?.jolt || 0) * (s.n === 1 ? .012 : .007); this.show(r, s.gear, j ? times(s.m, matrixOf(0, j * sin(Haunt.t * 90), j * sin(Haunt.t * 71), 0)) : s.m); }
  },

  // ---- A cupboard ----
  FRONT: {cupboard: .24, steelcupboard: .24, lockers: .21},
  /** One bent leaf: [at](x, y, k) says where its point x … (from the hinge), y … ends up; [cut](y) is where it ends, [low] and [top](x) how far down and up it goes. */
  sheet(b, W, low, top, cut, t, col, raw, at) {
    const N = 10, M = 22, P = Array.from({length: M + 1}, (_, j) => Array.from({length: N + 1}, (_, i) => { const x = W * i / N, y = mix(low(x), top(x), j / M), q = i === N ? x + cut(y) : x; return [at(q, y, -t), at(q, y, t)]; })), dark = col.map(q => q * .72);
    for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const q = [P[j][i], P[j][i + 1], P[j + 1][i + 1], P[j + 1][i]]; b.quad(...q.map(z => z[1]), col); b.quad(...q.map(z => z[0]), dark); }
    const rim = (p, q, c) => b.quad(p[0], q[0], q[1], p[1], c); for (let j = 0; j < M; j++) { rim(P[j][N], P[j + 1][N], raw); rim(P[j][0], P[j + 1][0], dark); } for (let i = 0; i < N; i++) { rim(P[0][i], P[0][i + 1], low.raw ? raw : dark); rim(P[M][i], P[M][i + 1], top.raw ? raw : dark); }
  },
  /** One crack through the middle, two halves, as splinter.js shows it from inside: tin is bent, wood is snapped across. No splinters. */
  cupboard(o) {
    const S = Own.scene, F = this.FRONT[o.m]; if (!S || !F || this.changed.has(o)) return; const q = S.at(o), e = q.e, steel = o.m !== 'cupboard', raw = steel ? this.BARE : this.RAW, [x1, , , x2, y2] = e.box, X = min(-x1, x2) || .5, C = k => [-k, -k, -k], a = [], P = Own.place, floorAt = P.ys[o.f] + upAt(Own.L, o.f, o.x, o.v);
    for (let i = 0; i < e.a.length; i += 36) if (![2, 14, 26].every(k => -e.a[i + k] >= F - .03)) for (let k = 0; k < 36; k++) a.push(e.a[i + k]); const b = new Kit(), i = .022, w = X - i, D = -F + .10, y0 = .05, W = w - .004, H = y2 - i;
    for (const s of [-1, 1]) { b.quad([s * w, 0, F], [s * X, 0, F], [s * X, y2, F], [s * w, y2, F], C(.95)); b.quad([s * w, i, D], [s * w, i, F], [s * w, H, F], [s * w, H, D], C(.20)); } for (const [u, z] of [[0, y0], [H, y2]]) b.quad([-X, u, F], [X, u, F], [X, z, F], [-X, z, F], C(.95));
    b.quad([-w, i, D], [w, i, D], [w, H, D], [-w, H, D], C(.24)); b.quad([-w, y0, F], [w, y0, F], [w, y0, D], [-w, y0, D], C(.26)); b.quad([-w, H, F], [w, H, F], [w, H, D], [-w, H, D], C(.12)); b.b(0, y2 * .80, -.02, w * 2, .018, F * 1.6, C(.55)); b.rod([-w, y2 * .74, 0], [w * .55, y2 * .60, .06], .011, steel ? this.BARE : [.55, .55, .53], .011, 5); // hollow, its shelf, and the rail that came down on one side
    const seed = random() * 90, n = (x, k) => Splinter.noise(x + seed, k), jag = y => .030 * (n(y * 9, 1) - .5) + .022 * (n(y * 27, 5) - .5), all = () => H - .01, up = () => y0 + .012, none = () => 0, sides = [-1, 1]; if (random() < .5) sides.reverse(); const [near, off] = sides, t = steel ? .0025 : .008, col = C(.95);
    /* on its hinge at side s, turned out by r, sunk by k at the free end */ const hang = (s, r, k) => (x, y, z) => { const c = cos(r), u = sin(r); return [s * (w - x * c + z * u), y - k * x, F + .004 + x * u + z * c]; };
    /* on the floor: its middle at [mx, mz], turned by r */ const lie = (mx, mz, r, my, f) => (x, y, z) => { const p = x - W / 2, g = y - my, c = cos(r), u = sin(r); return [mx + p * c + g * u, .012 + t + z + f(x, y), mz - p * u + g * c]; };
    const free = (mx, mz) => { for (const k of [1, .8, .6]) { const at = local(o, mx * q.s[0], mz * k * q.s[2]); if (!P.hit(...at, .3, floorAt, .4)) return mz * k; } return mz * .6; };
    if (steel) {
      const Y = 1.36, dent = (x, y) => .13 * exp(-(((y - Y) / .20) ** 2)) * sm(x / W * 1.2) + .05 * exp(-(((y - Y + .30) / .16) ** 2)) * (x / W), wave = (x, y) => .018 * (n(x * 6, y * 5 + 40) - .5) * sm(x / W * 2), h = hang(near, 1.18, .055); this.sheet(b, W, up, all, jag, t, col, raw, (x, y, z) => h(x - .5 * dent(x, y), y - .03 * sm((y - Y) / .3) * x, z - dent(x, y) - wave(x, y)));
      const mz = free(off * .1, F + .78), r = rnd(.35, .7) * (random() < .5 ? -1 : 1) + PI / 2; this.sheet(b, W, up, all, jag, t, col, raw, lie(off * .10, mz, r, H / 2, (x, y) => .16 * max(0, 1 - abs(y - Y) / .42) + .03 * x / W + 1.4 * max(0, wave(x, y)))); // torn off, still folded where she took hold of it
    } else {
      const crack = k => x => 1.34 + .10 * (n(x * 7, k) - .5) + .034 * (n(x * 38, k + 7) - .5), l1 = crack(20), l2 = crack(60); l1.raw = l2.raw = true; const edge = y => .004 * (n(y * 9, 3) - .5);
      this.sheet(b, W, up, l1, edge, t, col, raw, hang(near, 1.25, .035)); this.sheet(b, W, l2, all, edge, t, col, raw, hang(off, .55, .10)); // one's lower half, the other's upper half
      const m1 = free(near * .3, F + .60), m2 = free(off * .3, F + .72); this.sheet(b, W, l1, all, edge, t, col, raw, lie(near * -.05, m1, rnd(-.5, .5), (1.34 + H) / 2, () => 0)); this.sheet(b, W, up, l2, edge, t, col, raw, lie(off * .22, m2, PI / 2 + rnd(-.3, .3), .70, (x, y) => .021 + .035 * sm((y - .6) / .6)));
    }
    this.dress(o, [...a, ...b.a]); const g = S.pose.get(o).e; g.box = [e.box[0] - .5, e.box[1], min(e.box[2], -F - 1.6), e.box[3] + .5, e.box[4], max(e.box[5], F + 1.6)];
  },

  // ---- A door ----
  /** What is known of a door: how it is cut, and how often it has been broken open. Only for one plain leaf. */
  of(d) {
    let s = this.doors.get(d.o.id); if (s) return s; const S = Own.scene, q = S?.at(d.o), l = q?.e.parts.leaf; if (!l || q.e.parts.leaf2 || Object.keys(q.e.parts).some(k => /glass/.test(k)) || !l.a.length) return null; const box = [9e9, 9e9, -9e9, -9e9]; for (let i = 0; i < l.a.length; i += 12) { box[0] = min(box[0], l.a[i]); box[1] = min(box[1], l.a[i + 1]); box[2] = max(box[2], l.a[i]); box[3] = max(box[3], l.a[i + 1]); }
    const [x1, y1, x2, y2] = box; if (x1 < -.05 || x2 - x1 < .6) return null; let t = .01; for (let i = 0; i < l.a.length; i += 12) if (l.a[i] < x1 + .001) t = max(t, abs(l.a[i + 2])); const W = x2 - x1, hx = x2 - .08, hy = 1.05;
    s = {d, o: d.o, q, W, box, t, a: l.a, n: 0, p: 0, r: 0, out: 1, cells: this.cells(x1, x2, y1, y2, 9, 7, (x, y) => hypot((x - hx) / W, (y - hy) / 1.5), a => a === 0)}; s.m = this.shutAs(s); this.doors.set(d.o.id, s); return s;
  },
  /** Where the leaf hangs when it's shut. */
  shutAs(s) { const at = s.q.e.parts.leaf.at; return times(s.q.m, s.o.o?.hinge ? matrixOf(-at[0], at[1], at[2], PI) : matrixOf(at[0], at[1], at[2], 0)); },
  /** Outwards is away from [x, v]. */
  away(s, x, v) { const l = z => { const p = Den.on_(s.m, s.W / 2, 1, z); return hypot(p[0] - x, p[2] - v); }; s.out = l(.3) > l(-.3) ? 1 : -1; },
  /** How much of it is left. What wasn't gone before flies off. */
  carve(s, r, {reach = .1, glow = 0, sag = 0, fly = 1} = {}) {
    const had = s.on, on = s.on = this.keep(s.cells, r), b = new Kit(); s.r = r; this.edge(b, s.cells, on, r, -s.t, s.t, this.RAW, reach, glow); let a = [...this.clip(s.a, on, () => true), ...b.a]; if (sag) a = this.moved(a, matrixOf(0, .035, 0, .05 * s.out, 0, -sag)); s.now = a; this.dress(s.o, null, {leaf: a}); if (!had || !fly) return;
    const L = Den.leaf(Own.scene, s.d), h = atan2(L[2], L[0]), k = hypot(L[0], L[1], L[2]) || 1, o = s.out, col = s.q.tint; for (const c of had) if (!on.has(c)) { const [x, y, v] = Den.on_(L, c.c[0], c.c[1], 0), f = rnd(.5, 2.3) * fly * (random() < .16 ? -.5 : 1), g = rnd(.7, 1.1); this.throw_(this.chunk(c.p, c.c, s.t * .9, col, this.RAW.map(q => q * g)), s.d.f, x, y, v, h, sin(h) * o * f + rnd(-.5, .5), rnd(-.4, 1.6), cos(h) * o * f + rnd(-.5, .5)); }
  },
  /** She has come through it: the lock torn out, the wood split. */
  torn(d, from) { for (const q of d.pair || [d]) { const s = this.of(q); if (!s || s.n) continue; this.away(s, from.x, from.v); s.on = new Set(s.cells); this.carve(s, .40, {reach: .22, fly: 1.5}); s.n = 1; } },

  // ---- The store room, once more ----
  /** What holds it this time: 0 its lock, 1 a chain, 2 boards, 3 nothing. */
  holds(d) { return Den.locked?.d === d || this.doors.has(d.o.id) ? this.of(d)?.n ?? 0 : 0; },
  PER: [.09, .12, .11, .54],
  /** Shut behind them. [den]: the room (den.js). */
  lock(den) {
    const s = this.of(den.d); if (!s) return; if (s.n || Glass.dead) s.n = min(3, max(s.n, Glass.dead ? 3 : 0)); s.p = s.top = 0; this.away(s, ...den.in); s.on = new Set(s.cells); s.snapped = []; this.fall = null; Own.scene.drop(s.gear); s.gear = null; if (s.n) this.carve(s, this.R[s.n], {reach: .12 + .06 * s.n, sag: s.n > 2 ? .05 : 0, fly: 0}); this.fasten(s);
  },
  fasten(s) { const b = new Kit(); if (s.n === 1) this.chain(b, s); else if (s.n === 2) for (let i = 0; i < 3; i++) this.board(b, s, i, s.snapped.includes(i)); Own.scene.drop(s.gear); s.gearA = b.a.slice(); s.gear = b.a.length ? Own.scene.send(new Float32Array(b.a)) : null; },
  links(b, pts, step = .031) { const IRON = [.42, .41, .39], RUST = [.42, .26, .16], P = []; for (let i = 1, left = 0; i < pts.length; i++) { const a = pts[i - 1], z = pts[i], l = hypot(...z.map((q, k) => q - a[k])) || 1; while (left <= l) { P.push(a.map((q, k) => mix(q, z[k], left / l))); left += step; } left -= l; } for (let i = 1; i < P.length; i++) { const a = P[i - 1], z = P[i], d = z.map((q, k) => q - a[k]), l = hypot(...d) || 1, up = abs(d[1] / l) > .8 ? [1, 0, 0] : [0, 1, 0], n = [d[1] * up[2] - d[2] * up[1], d[2] * up[0] - d[0] * up[2], d[0] * up[1] - d[1] * up[0]], m = hypot(...n) || 1, s = i % 2 ? up : n.map(q => q / m), c = i % 4 ? IRON : RUST; for (const k of [-1, 1]) b.rod(a.map((q, j) => q - d[j] * .16 + s[j] * k * .011), z.map((q, j) => q + d[j] * .16 + s[j] * k * .011), .0052, c, .0052, 4); } },
  /** Through the hole where the lock was, round what's left of the wood, and out through the frame; the padlock hangs outside. */
  chain(b, s) { const o = s.out, X = s.box[2]; for (const z of [-o, o]) { const f = z === o ? .8 : 1; this.links(b, [[X + .045, 1.20, 0], [X + .012, 1.19, z * .045 * f], [X - .16, 1.12, z * .062 * f], [X - .32, 1.10, z * .050 * f], [X - .385, 1.13, 0]]); this.links(b, [[X + .045, .98, 0], [X + .012, .97, z * .045 * f], [X - .15, .90, z * .066 * f], [X - .31, .96, z * .050 * f], [X - .385, 1.0, 0]]); } const x = X - .13, y = .93, z = o * .085; b.b(x, y - .075, z, .062, .07, .026, [.66, .50, .20]); for (const k of [-1, 1]) b.rod([x + k * .02, y - .01, z], [x + k * .02, y + .03, z], .005, [.62, .62, .62], .005, 5); b.rod([x - .02, y + .03, z], [x + .02, y + .03, z], .005, [.62, .62, .62], .005, 5); },
  BOARDS: [[1.10, -.075, .165], [.50, .055, .15], [1.66, .045, .155]],
  /** One board across the frame, from outside. [off]: broken in two; the ends hang on their nails. */
  board(b, s, i, off) {
    const [y, tilt, h] = this.BOARDS[i], o = s.out, z = o * .148, X = s.W, c = this.PLANK.map(q => q * (.86 + .1 * i)), put = (x1, x2, jag, drop) => b.at(x1 < 0 ? -.09 : X + .09, y, z, 0, 0, tilt + drop, () => { const u = x1 < 0 ? -.09 : X + .09, L = x1 - u, R = x2 - u, pts = [[L, -h / 2], [R, -h / 2], [R, h / 2], [L, h / 2]]; if (jag) { const k = jag > 0 ? 1 : 0, e = k ? R : L, J = [[e, -h / 2], [e + jag * .10, -h * .28], [e - jag * .03, -h * .10], [e + jag * .15, h * .08], [e + jag * .02, h * .24], [e + jag * .07, h / 2]]; pts.splice(k ? 1 : 0, k ? 2 : 1, ...(k ? J : J.slice().reverse())); if (!k) pts.splice(pts.length - 1, 1); }
      const xs = pts, n = xs.length; for (const q of [-.012, .012]) { const t = ears(xs); for (const k of t) b.face(k.map(m => [...xs[m], q]), c, [0, 0, 0]); } for (let k = 0; k < n; k++) { const p = xs[k], q = xs[(k + 1) % n]; b.quad([p[0], p[1], -.012], [q[0], q[1], -.012], [q[0], q[1], .012], [p[0], p[1], .012], jag && hypot(p[0] - q[0], p[1] - q[1]) < .12 ? this.RAW : c.map(q => q * .8)); } for (const k of [-.04, .04]) b.rod([0, k, 0], [0, k, o * .018], .007, [.35, .34, .33], .009, 5); });
    if (!off) put(-.17, X + .17, 0, 0); else { put(-.17, .10 + .05 * i, 1, -.10 - .12 * (i % 2)); put(X - .08 - .04 * i, X + .17, -1, .14); }
  },
  /** One blow from inside. [p]: how far it has given way, 0 … 1. */
  blow(d, p) {
    const s = this.of(d); if (!s) return; s.top = max(s.top || 0, p); const n = s.n, r = mix(this.R[n], this.R[n + 1], .72 * sm((s.top - .30) / .70)), {x, v} = d.o; this.carve(s, max(r, s.r), {reach: .12 + .06 * n + .34 * s.top, glow: n ? 0 : .9 * cl(s.top - .15), sag: n > 2 ? .05 : 0});
    if (n === 1) { this.clank(x, v, .8); return; } if (n !== 2) return; const all = min(3, floor(s.top * 3 + .02)); while (s.snapped.length < all) this.snap(s, s.snapped.length);
  },
  snap(s, i) { s.snapped.push(i); this.fasten(s); const [y, , h] = this.BOARDS[i], L = s.m, r = atan2(L[2], L[0]), o = s.out; for (const [c, w] of [[.34, .17], [.62, .15]]) { const [x, Y, v] = Den.on_(L, c * s.W, y, o * .16); this.throw_(this.chunk([[-w, -h / 2], [w - .06, -h / 2], [w, -.01], [w - .09, h / 2], [-w - .07, h / 2]], [0, 0], .012, this.PLANK, this.RAW), s.d.f, x, Y, v, r, sin(r) * o * rnd(.8, 1.9), rnd(.3, 1.4), cos(r) * o * rnd(.8, 1.9), .012); } if (Night.c) Night.crack(s.o.x, s.o.v, 1.6); Night.crash(s.o.x, s.o.v); },
  /** It's open. */
  open(d) {
    const s = this.of(d); if (!s) return 0; const n = s.n, {x, v} = d.o, L = s.m; if (n === 2) while (s.snapped.length < 3) this.snap(s, s.snapped.length); if (n < 3) this.carve(s, this.R[n + 1], {reach: .16 + .06 * n, fly: 1.3});
    if (n === 1) { const b = new Kit(), o = s.out, X = s.box[2]; this.links(b, [[X + .04, 1.2, o * .03], [X + .035, .92, o * .04]]); let pts = []; for (let i = 0; i < 26; i++) pts.push([X - .3 + .16 * cos(i * .8) + .05 * sin(i * 2.1), .012 + .006 * (i % 3), o * (.42 + .11 * sin(i * .8))]); this.links(b, pts); b.b(X - .12, .002, o * .60, .062, .028, .07, [.66, .50, .20]); this.pour(d.f, this.moved(b.a, L)); this.clank(x, v, 1.4); }
    else if (n === 2) this.pour(d.f, this.moved(s.gearA, L)); else if (n > 2) { const m = Den.leaf(Own.scene, d); this.fall = {m, a: s.now, gpu: Own.scene.send(new Float32Array(s.now)), p: .02, w: .5, out: s.out, f: d.f, x, v}; this.dress(s.o, null, {leaf: []}); }
    Own.scene.drop(s.gear); s.gear = null; s.n = min(4, n + 1); if (n > 2) s.n = 3; return n;
  },

  // ---- What that sounds like from inside ----
  clank(x, v, k = 1) { if (!Night.c) return; const o = Night.from(x, v, .5); for (let i = 0; i < 6; i++) { const f = 1400 + 1700 * random(), at = i * .032 + .02 * random(); Night.rush(o, f, f * .7, .045, .30 * k, {q: 6, at, soft: .001}); Night.tone(o, f * .8, f * .78, .11, .05 * k, {type: 'triangle', at, soft: .001}); } },
  nail(x, v) { if (!Night.c) return; const o = Night.from(x, v, .8); Night.tone(o, 900, 620, .07, .22, {type: 'triangle', soft: .001}); Night.rush(o, 3000, 1800, .04, .42, {q: 3, soft: .001}); Night.tone(o, 150, 60, .12, .55, {soft: .002}); Waves.add(x, v, {k: .5, reach: 5, speed: 7, h: 1.2}); },
  /** While they lie there in the dark: [when, what], for den.js. */
  cues(d) { const {x, v} = d.o, n = this.holds(d); return [[[9.15, () => Night.lock(x, v)]], [[8.35, () => this.clank(x, v, 1)], [8.75, () => this.clank(x, v, .8)], [9.25, () => { this.clank(x, v, 1.1); Night.latch(x, v); }]], [8.3, 8.62, 9.0, 9.3, 9.75].map(t => [t, () => this.nail(x, v)]), [[9.1, () => Night.creak(x, v, .7)], [9.7, () => Night.thud(x, v)]]][n]; },
  SAYS: [null, ['The same room.', .4, 'A chain. Now there’s a chain on it.'], ['Boards. Somebody nailed boards over it.'], ['There’s hardly a door left.', .4, 'And no light. When it falls, I run.']],
};
