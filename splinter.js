'use strict';
// The door of a cupboard somebody hides in, when she comes through it. It stands in the scene itself, a hand's breadth before
// their eyes, in the light of their own phone. One crack through the middle, and that is all: the first blow makes it, the
// second drives both halves in, and then hands take hold of them and they are gone. Tin tears from top to bottom and bends;
// a wooden door snaps across, at the height of their eyes.
const Splinter = {
  on: false, D: .34, WIDE: .46, TALL: 1.92, LOW: .06, dim: .07, tin: [.38, .46, .49], blow: 0, t: 0,
  noise(x, y) { const h = (a, b) => { const q = sin(a * 127.1 + b * 311.7) * 43758.5453; return q - floor(q); }, i = floor(x), j = floor(y), u = sm(x - i), v = sm(y - j); return mix(mix(h(i, j), h(i + 1, j), u), mix(h(i, j + 1), h(i + 1, j + 1), u), v); },
  /** Where a point of the screen (0..1, from the top left) lies on the door. */
  onDoor(px, py, q, pitch) { const T = Math.tan(31 * RAD), a = (px * 2 - 1) * T * innerWidth / innerHeight, b = (1 - py * 2) * T, f = cos(pitch) + b * sin(pitch); return [this.D * a / f, q.y + this.D * (b * cos(pitch) - sin(pitch)) / f]; },
  /** [q]: the hiding place, [w]: who is in it. The new door has its slits where the still one before their eyes had them. */
  begin(q, w, steel) {
    const e = document.getElementById('peep'), probe = e.appendChild(document.createElement('div')); probe.style.cssText = 'position:absolute;height:calc(100*var(--h));visibility:hidden'; const u = probe.getBoundingClientRect().height / 100 / innerHeight || .01; probe.remove(); e.classList.add('moves');
    const stall = q.kind === 'stall', wide = stall ? scaleOf(q.o)[0] : 1; Object.assign(this, stall ? {D: .365, WIDE: .33 * wide, TALL: 2.02, LOW: .23, dim: .19, tin: colour(q.o.c || '#85a3a8').map(z => z * .95)} : {D: .34, WIDE: .46, TALL: 1.92, LOW: .06, dim: .07, tin: [.38, .46, .49]});
    this.seed = random() * 90; Object.assign(this, {on: true, q, y: w.y, steel, blow: 0, t: 0, at: [0, 0, 0], jolt: 0, pull: 0, rip: [0, 0], hit_: [[-.05, q.y - .01], [.05, q.y - .09]]}); const p = Trap.eyes(q.tilt).pitch, to = (x, y) => this.onDoor(x, y, q, p);
    if (stall) this.sheet([], .2); else if (steel) this.sheet([[24, 35.1], [42, 53.1], [60, 70.1]].map(([a, b]) => [to(.22, b * u)[1], to(.22, a * u)[1]]), min(.40, -to(.22, .5)[0])); else this.boards(min(.2, -to(.35, .5)[0]));
  },
  // ---- Tin ----
  sheet(slits, half) {
    const xs = new Set([0, .004]), ys = new Set(), Y = this.q.y, put = (set, a, b, d) => { const n = max(1, Math.round((b - a) / d)); for (let i = 0; i <= n; i++) set.add(+(a + (b - a) * i / n).toFixed(5)); }; put(xs, .004, half, .017); put(xs, half, this.WIDE, .022); let y = Y - .42; put(ys, this.LOW, y, .09); for (const [a, b] of [...slits].sort((p, q) => p[0] - q[0])) { put(ys, y, a, .018); put(ys, a, b, .02); y = b; } put(ys, y, Y + .28, .018); put(ys, max(y, Y + .28), this.TALL, .04);
    const X = [...xs].sort((a, b) => a - b), Q = [...ys].sort((a, b) => a - b), nx = X.length + 1, V = this.V = [], I = [];
    for (const s of [-1, 1]) for (const y of Q) for (let i = 0; i < nx; i++) { // the first column is the edge, folded back as such doors are
      const x = X[max(0, i - 1)], n = (a, k) => this.noise(s * x * a + this.seed + k, y * a + k * 1.7), ridge = (a, k) => 1 - abs(2 * n(a, k) - 1), near = this.hit_.map(([hx, hy], j) => { const dx = s * x - hx, dy = y - hy, r = hypot(dx, dy * .85) / [.15, .21][j]; return {f: exp(-r * r)}; });
      V.push({s, x, y, jag: .020 * (n(26, 50) * .35 + this.noise(y * 11, this.seed) + .5 * this.noise(y * 31, this.seed) - .92), near, folds: n(5, 3) - .5, side: n(9, 21) - .5, up: n(9, 33) - .5, line: .25 + .07 * (n(4, 40) - .5), scratch: ridge(23, 5)}); }
    const m = X.length + 1; for (let l = 0; l < 2; l++) for (let j = 0; j + 1 < Q.length; j++) for (let i = 0; i + 1 < m; i++) { const x = i ? (X[i - 1] + X[i]) / 2 : 0, y = (Q[j] + Q[j + 1]) / 2; if (i && x < half && slits.some(([a, b]) => y > a && y < b)) continue; const k = (l * Q.length + j) * m + i, o = [k, k + 1, k + m + 1, k + m]; I.push(...((i + j) % 2 ? [o[0], o[1], o[2], o[0], o[2], o[3]] : [o[0], o[1], o[3], o[1], o[2], o[3]])); }
    this.I = new Uint32Array(I); this.P = new Float32Array(V.length * 3); this.C = new Float32Array(V.length * 3); this.fresh = true;
  },
  /** Every point of both doors, as they are bent now. */
  bend() {
    const {V, P, C} = this, ring = i => { const t = this.blow > i ? this.t - this.at[i] : -1; return t < 0 ? 0 : sm(t / .045) + .22 * exp(-t * 8) * sin(t * 58); }, a = ring(0), b = ring(1), shake = Haunt.calm ? 0 : this.jolt * sin(this.t * 66), Y = this.q.y, open = .07 * a + .36 * b + .34 * this.pull;
    for (let k = 0; k < V.length; k++) {
      const v = V[k], [p, q] = v.near, r = this.rip[v.s < 0 ? 0 : 1], crush = min(1, a * p.f + b * q.f + .30 * b + .35 * this.pull), high = (v.y - Y + .06) / .36;
      let x = v.x + .022 * crush * v.side, y = v.y + .020 * crush * v.up, z = a * .052 * p.f + b * .058 * q.f + crush * .040 * v.folds + .006 * shake * (1 - v.x / this.WIDE);
      // Folded in along the lock, most where she hit it; when she pulls, it goes the other way
      let fold = open * (1.10 * exp(-high * high) + .20) * (1 - 1.6 * sm(r / .22)), d = v.line - v.x; if (d > 0) { const more = d > .10 ? (d - .10) * .5 * fold : 0; x = v.line - d * cos(fold) + .3 * more; z += d * sin(fold) * .86 + more; }
      x += v.s * v.jag * max(0, 1 - v.x / .09); let X = v.s * x; if (r > 0) { // off its hinges, the top one first
        const turn = 2.15 * sm((r - .09 * (1 - v.y / this.TALL)) / .40), g = this.WIDE - x, free = max(0, r - .30); X = v.s * (this.WIDE - g * cos(turn) - z * sin(turn)); z = -g * sin(turn) + z * cos(turn); if (free) { const tip = 2.6 * free, c = cos(tip), s = sin(tip), h = y - 1; y = 1 + h * c - z * s; z = h * s * .8 + z * c; X += v.s * 1.5 * free; z -= 1.1 * free; y -= 4.6 * free * free; } }
      P[k * 3] = X; P[k * 3 + 1] = y; P[k * 3 + 2] = z; const bare = .8 * sm((crush * (.5 + v.folds ) - .50) / .3), l = (.80 + .16 * v.scratch) * (1 - .35 * crush * max(0, -v.folds) * 2); C[k * 3] = mix(this.tin[0] * l, .72, bare); C[k * 3 + 1] = mix(this.tin[1] * l, .74, bare); C[k * 3 + 2] = mix(this.tin[2] * l, .74, bare);
    } this.shine(.75);
  },
  /** Their phone's light on it, so near that the scene's own torch is no use: from below the eyes, brightest where it points, and in tin the glint of it. */
  shine(gloss) {
    const {P, C, I} = this, n = P.length / 3, N = this.N ??= new Float32Array(P.length), many = I ? I.length : n, L = [.07, this.q.y - .16, this.D + .05], E = [0, this.q.y, this.D]; N.fill(0);
    for (let i = 0; i < many; i += 3) { const [a, b, c] = I ? [I[i] * 3, I[i + 1] * 3, I[i + 2] * 3] : [i * 3, i * 3 + 3, i * 3 + 6], x = P[b] - P[a], y = P[b + 1] - P[a + 1], z = P[b + 2] - P[a + 2], u = P[c] - P[a], v = P[c + 1] - P[a + 1], w = P[c + 2] - P[a + 2], q = y * w - z * v, r = z * u - x * w, s = x * v - y * u; for (const k of [a, b, c]) { N[k] += q; N[k + 1] += r; N[k + 2] += s; } }
    const lamp = Haunt.torch * (Trap.lamp ? 1 : .25); for (let k = 0; k < P.length; k += 3) { const nl = hypot(N[k], N[k + 1], N[k + 2]) || 1, x = L[0] - P[k], y = L[1] - P[k + 1], z = L[2] - P[k + 2], d = hypot(x, y, z) || 1, e = hypot(E[0] - P[k], E[1] - P[k + 1], E[2] - P[k + 2]) || 1, face = abs(N[k] * x + N[k + 1] * y + N[k + 2] * z) / nl / d, hx = x / d + (E[0] - P[k]) / e, hy = y / d + (E[1] - P[k + 1]) / e, hz = z / d + (E[2] - P[k + 2]) / e, hh = hypot(hx, hy, hz) || 1, glint = gloss * (abs(N[k] * hx + N[k + 1] * hy + N[k + 2] * hz) / nl / hh) ** 26, near = 1 / (1 + 7 * d * d), l = this.dim + lamp * near * (.12 + 1.05 * face ** 1.6); for (let i = 0; i < 3; i++) C[k + i] = C[k + i] * l * [1.02, 1, .92][i] + glint * near * lamp * .55; }
  },
  // ---- Wood ----
  /** Each door is already two pieces that fit into one another. */
  boards(gap) {
    const p = [], c = [], list = this.parts = [], n = 1, T = .009, wide = (this.WIDE - gap) / n, WOOD = [.46, .29, .16], RAW = [.86, .66, .42], tri = (a, b, d, col) => { for (const q of [a, b, d]) { p.push(...q); c.push(...col); } }, quad = (a, b, d, e, col) => { tri(a, b, d, col); tri(a, d, e, col); };
    for (const s of [-1, 1]) for (let i = 0; i < n; i++) {
      const x0 = gap + i * wide + .0012, x1 = gap + (i + 1) * wide - .0012, m = 60, mid = this.q.y - .035, teeth = Array.from({length: m + 1}, (_, j) => { const X = s * mix(x0, x1, j / m); return mid + .10 * (this.noise(X * 7 + 40, this.seed) - .5) + .034 * (this.noise(X * 38 + 40, this.seed + 7) - .5) + (j % 2 ? 1 : -1) * .012 * this.noise(X * 90 + 40, this.seed) ** 2; }), dye = Array.from({length: m}, (_, j) => .78 + .34 * this.noise(j * .3, s * 9 + this.seed) + (j % 20 === 19 ? -.22 : 0));
      for (const up of [1, 0]) { const from = p.length / 3, end = up ? this.TALL : .06, cy = (mid + end) / 2, cx = s * (x0 + x1) / 2, at = (j, y, z) => [s * mix(x0, x1, j / m) - cx, y - cy, z]; for (let j = 0; j < m; j++) { const a = teeth[j], b = teeth[j + 1], col = WOOD.map(q => q * dye[j]); for (const z of [0, -T]) quad(at(j, a, z), at(j + 1, b, z), at(j + 1, end, z), at(j, end, z), z ? RAW.map(q => q * .7) : col); quad(at(j, a, 0), at(j + 1, b, 0), at(j + 1, b, -T), at(j, a, -T), RAW); } for (const j of [0, m]) quad(at(j, teeth[j], 0), at(j, end, 0), at(j, end, -T), at(j, teeth[j], -T), RAW.map(q => q * .55));
        list.push({s, i, up, from, n: p.length / 3 - from, x: cx, y: cy, long: abs(end - mid) / 2, a: 0, far: random(), v: [s * 1.5, up ? .5 : -.1, -1.2], w: [up ? 1.6 : -1.2, s * 2.2, s * (up ? -1.2 : .8)]}); } }
    this.P0 = new Float32Array(p); this.C0 = new Float32Array(c); this.P = this.P0.slice(); this.C = this.C0.slice(); this.I = null; this.fresh = true;
  },
  /** [x, y, z] of its middle and how it's turned, for one piece of wood. */
  piece(o) {
    const age = i => this.blow > i ? this.t - this.at[i] : -1, go = i => { const t = age(i); return t < 0 ? 0 : sm(t / .05) + .25 * exp(-t * 9) * sin(t * 52); }, in_ = .85 + .3 * o.far, a = go(0) * .035 * in_ + go(1) * .15 * in_ + .08 * this.pull * in_, k = o.up ? 1 : -1, t = this.rip[o.s < 0 ? 0 : 1] - (o.up ? 0 : .10); // bent in, held at the far end
    let x = o.x, y = o.y + k * o.long * (1 - cos(a)), z = o.long * sin(a), rx = -k * a, ry = o.s * .25 * a, rz = o.s * k * .10 * a * o.far + .0008 * this.jolt * sin(this.t * 60); if (t > 0) { const e = t * sm(t / .25); x += o.v[0] * e; y += o.v[1] * e - 3 * t * t; z += o.v[2] * e; rx += o.w[0] * e; ry += o.w[1] * e; rz += o.w[2] * e; } return [x, y, z, rx, ry, rz];
  },
  move() { const {P, C, P0, C0} = this; C.set(C0); for (const o of this.parts) { const [x, y, z, a, b, d] = this.piece(o), [ca, sa, cb, sb, cd, sd] = [cos(a), sin(a), cos(b), sin(b), cos(d), sin(d)], M = [cb * cd, -cb * sd, sb, sa * sb * cd + ca * sd, -sa * sb * sd + ca * cd, -sa * cb, -ca * sb * cd + sa * sd, ca * sb * sd + sa * cd, ca * cb]; for (let k = o.from * 3; k < (o.from + o.n) * 3; k += 3) { const p = P0[k], q = P0[k + 1], r = P0[k + 2]; P[k] = M[0] * p + M[1] * q + M[2] * r + x; P[k + 1] = M[3] * p + M[4] * q + M[5] * r + y; P[k + 2] = M[6] * p + M[7] * q + M[8] * r + z; } } this.shine(0); },
  // ---- What she does to it ----
  /** The first two blows. */
  hit(n) { this.blow = n; this.at[n - 1] = this.t; this.jolt = 1; },
  /** [s]: which door goes, 0 or 1. */
  tear(s) { this.rip[s] = 1e-6; this.jolt = 1; },
  tick(dt) { if (!this.on) return; this.t += dt; this.jolt = max(0, this.jolt - dt * 3.6); for (const i of [0, 1]) if (this.rip[i]) this.rip[i] += dt * (Haunt.calm ? .6 : 1); },
  draw(r) {
    if (!this.on || Haunt.lens) return; const {gl} = r, u = r.lit.u, h = this.q.h, s = sin(h), c = cos(h), ox = this.q.x + s * this.D, oz = -(this.q.v + c * this.D), base = [c, 0, s, 0, 0, 1, 0, 0, -s, 0, c, 0, ox, this.y, oz, 1]; if (this.steel) this.bend(); else this.move();
    if (this.fresh || this.gl !== gl) { this.fresh = false; this.gl = gl; this.drop(); this.vao = gl.createVertexArray(); gl.bindVertexArray(this.vao); this.buf = [this.P, this.N, this.C].map((d, i) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 0, 0); return b; }); gl.vertexAttrib2f(3, 0, 0); gl.vertexAttrib1f(4, 31); if (this.I) { this.buf.push(gl.createBuffer()); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.buf[3]); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, this.I, gl.STATIC_DRAW); } }
    else { gl.bindVertexArray(this.vao); [this.P, this.N, this.C].forEach((d, i) => { gl.bindBuffer(gl.ARRAY_BUFFER, this.buf[i]); gl.bufferSubData(gl.ARRAY_BUFFER, 0, d); }); }
    gl.vertexAttrib2f(3, 0, 0); gl.vertexAttrib1f(4, 31); gl.uniform1f(u.facet, 0); gl.uniform3f(u.stretch, 1, 1, 1); gl.uniform4f(u.paint, 0, 0, 0, 0);
    gl.uniformMatrix4fv(u.model, false, base); if (this.I) gl.drawElements(gl.TRIANGLES, this.I.length, gl.UNSIGNED_INT, 0); else gl.drawArrays(gl.TRIANGLES, 0, this.P.length / 3);
    gl.uniform1f(u.facet, 0); gl.bindVertexArray(null);
  },
  drop() { const gl = this.gl; if (!this.vao || !gl) return; gl.deleteVertexArray(this.vao); for (const b of this.buf) gl.deleteBuffer(b); this.vao = null; },
  clear() { if (!this.on) return; this.on = false; this.drop(); this.V = this.P = this.C = this.P0 = this.C0 = this.N = this.I = this.parts = null; document.getElementById('peep').classList.remove('moves'); },
};
