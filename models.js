'use strict';
// The models one can put into a campus: each is a short recipe of boxes, rods and balls, in metres.
// A model stands on y = 0 around its middle, with its front towards +v. A negative colour is the one that can be chosen.

/** The thick wood of the old tree, for its model here and for the light in its bark (bender.js). */
const XAG = {trunk: [[0, -.3, .2], [.05, .8, .2], [-.05, 2.0, .2], [0, 2.9, .2]], limbs: [-1, 1].map(s => [[s * .35, 2.3, .2], [s * 1.15, 3.5, .1], [s * 2.1, 4.3, -.2], [s * 3.5, 4.9, -.6], [s * 5.1, 5.3, -1.2], [s * 6.6, 5.9, -1.5]]), stem: [[0, 2.7, .2], [.25, 4.2, .45], [-.15, 5.8, .2], [.2, 7.4, .35], [0, 9.0, .1], [.15, 10.2, .2]]};
/** Cuts any flat outline into triangles. pts: [[a, b], …]; gives indices. */
function ears(pts) {
  const area = pts.reduce((t, p, i) => { const q = pts[(i + 1) % pts.length]; return t + p[0] * q[1] - q[0] * p[1]; }, 0), ix = pts.map((_, i) => i), out = []; if (area < 0) ix.reverse();
  const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  for (let guard = 0; ix.length > 3 && guard < 4000; guard++) {
    let cut = false;
    for (let i = 0; i < ix.length; i++) {
      const p = ix[(i + ix.length - 1) % ix.length], q = ix[i], r = ix[(i + 1) % ix.length], [a, b, c] = [pts[p], pts[q], pts[r]]; if (cross(a, b, c) <= 1e-9) continue;
      if (ix.some(k => k !== p && k !== q && k !== r && cross(a, b, pts[k]) >= 0 && cross(b, c, pts[k]) >= 0 && cross(c, a, pts[k]) >= 0)) continue;
      out.push([p, q, r]); ix.splice(i, 1); cut = true; break;
    }
    if (!cut) ix.splice(0, 1);
  }
  if (ix.length === 3) out.push(ix); return out;
}
/** Turned right by r, then leaning forward by p and to the side by q (radians); in x, y, v. */
function turning(r, p = 0, q = 0) {
  const a = cos(r), b = sin(r), c = cos(p), d = sin(p), e = cos(q), f = sin(q);
  const Y = [[a, 0, b], [0, 1, 0], [-b, 0, a]], X = [[1, 0, 0], [0, c, -d], [0, d, c]], Z = [[e, -f, 0], [f, e, 0], [0, 0, 1]], mul = (A, B) => A.map(R => [0, 1, 2].map(j => R[0] * B[0][j] + R[1] * B[1][j] + R[2] * B[2][j]));
  return mul(mul(Y, X), Z);
}

class Kit extends Mesh {
  constructor() { super(); this.T = null; this.tags = []; this.parts = {}; this.solid = []; }
  /** Something that moves by itself or is see-through: 'glass', 'leaf', 'leaf2', 'spin'. */
  part(name, at) { return this.parts[name] ??= Object.assign(new Kit(), {pos: at}); }
  v(p, n, c, m, u, w) { const t = this.T; if (t) { const {R, o} = t; p = R.map((q, i) => q[0] * p[0] + q[1] * p[1] + q[2] * p[2] + o[i]); n = R.map(q => q[0] * n[0] + q[1] * n[1] + q[2] * n[2]); } super.v(p, n, c, m, u, w); }
  /** Whatever [draw] makes, moved to x, y, v and turned. */
  at(x, y, v, r, p, q, draw) {
    const was = this.T, R = turning(r, p, q); let o = [x, y, v], N = R;
    if (was) { o = was.R.map((k, i) => k[0] * x + k[1] * y + k[2] * v + was.o[i]); N = was.R.map(k => [0, 1, 2].map(j => k[0] * R[0][j] + k[1] * R[1][j] + k[2] * R[2][j])); }
    this.T = {R: N, o}; draw(this); this.T = was;
  }
  face(pts, col, mid, m = 0) {
    const [a, b, c] = pts, e = b.map((q, i) => q - a[i]), f = c.map((q, i) => q - a[i]); let n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]]; const l = hypot(...n); if (l < 1e-9) return; n = n.map(q => q / l);
    if (n.reduce((t, q, i) => t + q * (a[i] - mid[i]), 0) < 0) n = n.map(q => -q); for (let i = 1; i + 1 < pts.length; i++) for (const p of [pts[0], pts[i], pts[i + 1]]) this.v(p, n, col, m);
  }
  box(x1, v1, x2, v2, y1, y2, col, m = 0, top = col, topM = m) { super.box(x1, v1, x2, v2, y1, y2, col, m, top, topM); this.under(x1, v1, x2, v2, y1, col, m); }
  /** A box standing at x, v from y up: width, height, depth. */
  b(x, y, v, w, h, d, col, m = 0) { this.box(x - w / 2, v - d / 2, x + w / 2, v + d / 2, y, y + h, col, m); }
  /** The same, narrower or wider at the top, which may be moved by dv. */
  taper(x, y, v, w, d, w2, d2, h, col, dv = 0, m = 0) {
    const r = (W, D, Y, o) => [[x - W / 2, Y, v + o - D / 2], [x + W / 2, Y, v + o - D / 2], [x + W / 2, Y, v + o + D / 2], [x - W / 2, Y, v + o + D / 2]], a = r(w, d, y, 0), b = r(w2, d2, y + h, dv), mid = [x, y + h / 2, v + dv / 2];
    this.face(a, col, mid, m); this.face(b, col, mid, m); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; this.face([a[i], a[j], b[j], b[i]], col, mid, m); }
  }
  /** Round, from a to b (x, y, v). */
  rod(a, b, r, col, r2 = r, sides = 8, m = 0) {
    if (LOOK && sides > 5 && max(r, r2) > .03) sides = max(sides, max(r, r2) > .1 ? 20 : 12);
    const d = b.map((q, i) => q - a[i]), l = hypot(...d) || 1, y = d.map(q => q / l), s = abs(y[1]) > .9 ? [1, 0, 0] : [0, 1, 0], x = [y[1] * s[2] - y[2] * s[1], y[2] * s[0] - y[0] * s[2], y[0] * s[1] - y[1] * s[0]], k = hypot(...x), X = x.map(q => q / k), Z = [X[1] * y[2] - X[2] * y[1], X[2] * y[0] - X[0] * y[2], X[0] * y[1] - X[1] * y[0]];
    const ring = (o, R) => Array.from({length: sides}, (_, i) => { const t = 2 * PI * i / sides, c = cos(t), e = sin(t); return {p: o.map((q, j) => q + R * (X[j] * c + Z[j] * e)), n: X.map((q, j) => q * c + Z[j] * e)}; }), A = ring(a, r), B = ring(b, r2), mid = a.map((q, i) => (q + b[i]) / 2);
    for (let i = 0; i < sides; i++) { const j = (i + 1) % sides; for (const q of [A[i], A[j], B[j], A[i], B[j], B[i]]) this.v(q.p, q.n, col, m); }
    if (r > .004) this.face(A.map(q => q.p), col, mid, m); if (r2 > .004) this.face(B.map(q => q.p), col, mid, m);
  }
  up(x, v, r, y1, y2, col, r2 = r, sides = 10, m = 0) { this.rod([x, y1, v], [x, y2, v], r, col, r2, sides, m); }
  /** A side view, [v, y] points, from x1 to x2. */
  prism(out, x1, x2, col, m = 0) {
    const area = out.reduce((t, p, i) => { const q = out[(i + 1) % out.length]; return t + p[0] * q[1] - q[0] * p[1]; }, 0), s = area > 0 ? 1 : -1;
    for (let i = 0; i < out.length; i++) { const [a, b] = [out[i], out[(i + 1) % out.length]], l = hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [0, -s * (b[0] - a[0]) / l, s * (b[1] - a[1]) / l], p = [[x1, a[1], a[0]], [x2, a[1], a[0]], [x2, b[1], b[0]], [x1, b[1], b[0]]]; for (const k of [0, 1, 2, 0, 2, 3]) this.v(p[k], n, col, m); }
    for (const t of ears(out)) for (const [x, n] of [[x1, -1], [x2, 1]]) for (const k of t) this.v([x, out[k][1], out[k][0]], [n * sign(x2 - x1), 0, 0], col, m);
  }
  ring(x, y, v, R, r, col, axis = 'x', n = 14, k = 5) { // a tyre: round the x axis, facing ahead (z), or lying flat round y
    const at = (i, j) => { const a = 2 * PI * i / n, b = 2 * PI * j / k, d = R + r * cos(b), e = r * sin(b), q = axis === 'x' ? [e, d * cos(a), d * sin(a)] : axis === 'z' ? [d * cos(a), d * sin(a), e] : [d * cos(a), e, d * sin(a)], w = axis === 'x' ? [sin(b), cos(b) * cos(a), cos(b) * sin(a)] : axis === 'z' ? [cos(b) * cos(a), cos(b) * sin(a), sin(b)] : [cos(b) * cos(a), sin(b), cos(b) * sin(a)]; return {p: [x + q[0], y + q[1], v + q[2]], n: w}; };
    for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) { const q = at(i + a, j + b); this.v(q.p, q.n, col); }
  }
  round(x, y, v, rx, ry, col, rv = rx, P = 6, Q = 10, m = 0) { const at = (i, j) => { const a = PI * i / P, b = 2 * PI * j / Q, n = [sin(a) * cos(b), cos(a), sin(a) * sin(b)]; return {p: [x + n[0] * rx, y + n[1] * ry, v + n[2] * rv], n}; }; for (let i = 0; i < P; i++) for (let j = 0; j < Q; j++) for (const [a, b] of [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]]) { const q = at(i + a, j + b); this.v(q.p, q.n, col, m); } }
  /** Where words or a picture go: the middle, how large; its front looks to +v unless it's turned. [fit]: as wide as the words need, up to w. */
  tag(x, y, v, w, h, more = {}) { const t = this.T; let p = [x, y, v], r = more.r || 0; if (t) { p = t.R.map((q, i) => q[0] * x + q[1] * y + q[2] * v + t.o[i]); r += atan2(t.R[0][2], t.R[2][2]); } this.tags.push({...more, x: p[0], y: p[1], v: p[2], r, w, h}); }
  /** What can't be walked through. step: may be stepped onto. */
  stop(x1, v1, x2, v2, y1, y2, step = false) { this.solid.push([x1, v1, x2, v2, y1, y2, step]); }
}

const MODELS = {}, GROUPS = [];
{
const C = (k = 1) => [-k, -k, -k], DARK = [.15, .17, .20], BLACK = [.07, .08, .10], WHITE = [.93, .92, .88], GREY = [.55, .58, .60], STEEL = [.66, .70, .72], TYRE = [.10, .10, .12], SCREEN = [.10, .16, .20], GLASS = [.62, .82, .86], RED = [.80, .20, .15], YEL = [.96, .74, .22], LEAF = [.18, .42, .34], BARK = [.30, .24, .22], SKIN = [.60, .42, .31], PAPER = [.95, .93, .87], LIT = [1, .93, .76], GOLD = [.84, .70, .40], BRICK = [.70, .34, .24], CEMENT = [.72, .70, .66], LAMP = [1, .90, .68], GREENLIT = [.35, .95, .62], BLUELIT = [.42, .72, .92];
/** id, name, group, what it is, how it's made. on: 'floor' (else), 'wall', 'ceiling', 'top' (on whatever is below), 'opening' (cuts a wall). c: its own colour. solid: 0 for nothing in the way. */
const add = (id, name, group, more, make) => { if (!GROUPS.includes(group)) GROUPS.push(group); MODELS[id] = {id, name, group, on: 'floor', c: [.7, .7, .7], tags: '', ...more, make}; };
const legs = (b, w, d, h, t, col) => { for (const x of [-1, 1]) for (const v of [-1, 1]) b.b(x * (w / 2 - t), 0, v * (d / 2 - t), t, h, t, col); };
const wheel = (b, x, v, R, r, col = TYRE) => { b.rod([x - r, R, v], [x + r, R, v], R, col, R, 14); b.rod([x - r - .012, R, v], [x + r + .012, R, v], R * .55, STEEL, R * .55, 8); };

// ---- The building itself ----
const B = 'Building';
const rail = (b, a, z, col = STEEL) => { const n = max(1, round(hypot(z[0] - a[0], z[2] - a[2]) / 1)); for (let i = 0; i <= n; i++) { const p = a.map((q, k) => mix(q, z[k], i / n)); b.rod(p, [p[0], p[1] + .95, p[2]], .02, col, .02, 6); } for (const h of [.5, .95]) b.rod([a[0], a[1] + h, a[2]], [z[0], z[1] + h, z[2]], h > .9 ? .03 : .014, h > .9 ? C() : col, h > .9 ? .03 : .014, 6); };
const TREAD = [.76, .72, .66];
add('stairs', 'Stairs, straight', B, {c: [.62, .30, .20], tall: true, hole: [1.6, 4.6], tags: 'steps staircase floor up'}, (b, o, H) => {
  const W = 1.6, D = 4.6, n = round(H / .17), h = H / n, d = D / n;
  for (let i = 0; i < n; i++) { const v = -D / 2 + i * d, y = (i + 1) * h; b.box(-W / 2 + .04, v, W / 2 - .04, v + d, max(0, y - .34), y, TREAD); b.box(-W / 2 + .04, v - .005, W / 2 - .04, v + .035, y - .02, y + .004, YEL); b.stop(-W / 2, v, W / 2, v + d, max(0, y - .34), y, true); for (const s of [-1, 1]) b.stop(s * W / 2 - .04, v, s * W / 2 + .04, v + d, max(0, y - .34), y + .95); }
  for (const s of [-1, 1]) { rail(b, [s * (W / 2 - .04), h, -D / 2 + .1], [s * (W / 2 - .04), H, D / 2 - .02]); rail(b, [s * (W / 2 - .02), H, -D / 2], [s * (W / 2 - .02), H, D / 2]); b.stop(s * W / 2 - .04, -D / 2, s * W / 2 + .04, D / 2, H, H + 1); }
  if (!o.on) { rail(b, [-W / 2, H, -D / 2 + .02], [W / 2, H, -D / 2 + .02]); b.stop(-W / 2, -D / 2, W / 2, -D / 2 + .06, H, H + 1); }
});
const turningStairs = (b, o, H, W = 2.6, F = W / 2 - .06) => { // F: how wide a flight is; what's left between the two stays open
  const D = 3.6, L = 1.15, n = round(H / 2 / .17), h = H / 2 / n, d = (D - L) / n, e_ = W / 2 - F, well = e_ > .1, tread = o.dark ? [.30, .31, .32] : TREAD, edge = o.dark ? [.62, .62, .60] : YEL;
  for (const s of [-1, 1]) for (let i = 0; i < n; i++) { // the left one up to the landing, the right one on from there
    const v = s < 0 ? -D / 2 + i * d : D / 2 - L - (i + 1) * d, y = (s < 0 ? 0 : H / 2) + (i + 1) * h, x1 = s < 0 ? -W / 2 : W / 2 - F, x2 = x1 + F, low = max(0, y - .34), pale = [.86, .85, .80];
    if (o.sides) { const a = max(0, y - h - .2), z = max(0, y - .2), [p, q] = s < 0 ? [a, z] : [z, a], mid = [(x1 + x2) / 2, y, v + d / 2]; b.box(x1, v, x2, v + d, y - h, y, pale, 0, tread); b.face([[x1, p, v], [x2, p, v], [x2, q, v + d], [x1, q, v + d]], pale, mid); for (const x of [x1, x2]) b.face([[x, p, v], [x, q, v + d], [x, y - h, v + d], [x, y - h, v]], pale, mid); }
    else b.box(x1, v, x2, v + d, low, y, tread, 0, tread); const e = s < 0 ? v : v + d; b.box(x1, e - .035, x2, e + .005, y - .02, y + .004, edge); b.stop(x1, v, x2, v + d, low, y, true); b.stop(s * e_ - .03, v, s * e_ + .03, v + d, low, y + .95);
  }
  b.box(-W / 2, D / 2 - L, W / 2, D / 2, H / 2 - .2, H / 2, o.sides ? [.86, .85, .80] : tread, 0, tread); b.stop(-W / 2, D / 2 - L, W / 2, D / 2, H / 2 - .2, H / 2, true);
  rail(b, [-e_, h, -D / 2 + .1], [-e_, H / 2, D / 2 - L]); rail(b, [e_, H / 2 + h, D / 2 - L], [e_, H, -D / 2 + .1]); if (well) { rail(b, [-e_, H / 2, D / 2 - L + .03], [e_, H / 2, D / 2 - L + .03]); b.stop(-e_, D / 2 - L, e_, D / 2 - L + .06, H / 2, H / 2 + 1); }
  for (const s of [-1, 1]) { rail(b, [s * (W / 2 - .03), H, -D / 2], [s * (W / 2 - .03), H, D / 2]); b.stop(s * W / 2 - .04, -D / 2, s * W / 2 + .04, D / 2, H, H + 1); b.stop(s * W / 2 - .03, s > 0 ? -D / 2 + max(0, (H - 2.6) / (H / 2)) * (D - L) : -D / 2, s * W / 2 + .03, D / 2, 0, H); } rail(b, [-W / 2, H, D / 2 - .03], [W / 2, H, D / 2 - .03]); if (o.back) rail(b, [-W / 2 + .03, H / 2, D / 2 - .05], [W / 2 - .03, H / 2, D / 2 - .05]); b.stop(-W / 2, D / 2 - .05, W / 2, D / 2, 0, H + 1);
  const z = well ? e_ : 0; if (!o.on || well) { rail(b, [o.on ? -z : -W / 2, H, -D / 2 + .03], [z - (well ? 0 : .02), H, -D / 2 + .03]); b.stop(o.on ? -z : -W / 2, -D / 2, z, -D / 2 + .06, H, H + 1); } // [on]: there are more stairs right above
};
add('stairs2', 'Stairs, turning back', B, {c: [.62, .30, .20], tall: true, hole: [2.6, 3.6], opts: {dark: 'Dark steps', sides: 'White sides', back: 'Rail at the landing'}, tags: 'steps staircase floor up landing'}, (b, o, H) => turningStairs(b, o, H));
add('stairs4', 'Stairs, turning back, open in the middle', B, {c: [.62, .30, .20], tall: true, hole: [4.3, 3.6], opts: {dark: 'Dark steps', sides: 'White sides', back: 'Rail at the landing'}, tags: 'steps staircase floor up landing lobby'}, (b, o, H) => turningStairs(b, o, H, 4.3, 1.75));
/** The same, seen in a mirror: up on the right, and on from there on the left. */
add('stairs3', 'Stairs, turning back to the left', B, {c: [.62, .30, .20], tall: true, hole: [2.6, 3.6], opts: {dark: 'Dark steps', sides: 'White sides', back: 'Rail at the landing'}, tags: 'steps staircase floor up landing'}, (b, o, H) => turningStairs({box: (x1, v1, x2, v2, ...q) => b.box(-x2, v1, -x1, v2, ...q), stop: (x1, v1, x2, v2, ...q) => b.stop(-x2, v1, -x1, v2, ...q), rod: (a, z, ...q) => b.rod([-a[0], a[1], a[2]], [-z[0], z[1], z[2]], ...q), face: (ps, col, m) => b.face(ps.map(p => [-p[0], p[1], p[2]]), col, [-m[0], m[1], m[2]])}, o, H));
add('lift', 'Lift', B, {c: [.52, .64, .68], tall: true, lift: true, hole: [1.7, 1.7], opts: {dark: 'Dark front'}, tags: 'elevator floor up shaft'}, (b, o, H, ys = [0, H]) => { // ys: the floors it stops at, and the top
  const W = 1.7, D = 1.7, w = .5, wall = [.86, .82, .75], face = o.dark ? [.467, .451, .427] : wall, side = o.dark ? [.25, .24, .23] : STEEL, top = ys[ys.length - 1];
  b.box(-W / 2, -D / 2, W / 2, -D / 2 + .08, 0, top - .02, wall); for (const s of [-1, 1]) { b.box(s > 0 ? W / 2 - .08 : -W / 2, -D / 2, s > 0 ? W / 2 : -W / 2 + .08, D / 2 - .1, 0, top - .02, wall); b.box(s > 0 ? w : -W / 2, D / 2 - .1, s > 0 ? W / 2 : -w, D / 2, 0, top - .02, face); }
  b.stop(-W / 2, -D / 2, W / 2, -D / 2 + .08, 0, top); for (const s of [-1, 1]) { b.stop(s > 0 ? W / 2 - .08 : -W / 2, -D / 2, s > 0 ? W / 2 : -W / 2 + .08, D / 2, 0, top); b.stop(s > 0 ? w : -W / 2, D / 2 - .1, s > 0 ? W / 2 : -w, D / 2, 0, top); }
  for (let k = 0; k + 1 < ys.length; k++) { const y = ys[k]; b.box(-w, D / 2 - .1, w, D / 2, y + 2.1, ys[k + 1] - .02, face); for (const s of [-1, 1]) b.b(s * (w + .03), y, D / 2 - .03, .07, 2.14, .1, side); b.b(0, y + 2.1, D / 2 - .03, 1.13, .07, .1, side); b.b(w + .2, y + 1.0, D / 2 + .012, .09, .2, .025, STEEL); b.b(w + .2, y + 1.09, D / 2 + .026, .052, .052, .010, [.26, .28, .31]); b.tag(w + .2, y + 1.116, D / 2 + .034, .046, .046, {of: k, call: k, top: ys.length - 2}); b.b(0, y + 2.22, D / 2 + .012, .34, .16, .03, BLACK); b.tag(0, y + 2.3, D / 2 + .03, .3, .13, {of: k, ink: '#ffb347', ground: '#111417'}); }
  const f = b.part('leaf', [0, 0, 0]), g = b.part('leaf2', [0, 0, 0]); f.box(-w, D / 2 - .075, -.004, D / 2 - .035, 0, 2.1, C()); g.box(.004, D / 2 - .075, w, D / 2 - .035, 0, 2.1, C());
  const c = b.part('cabin', [0, 0, 0]); c.box(-W / 2 + .09, -D / 2 + .09, W / 2 - .09, D / 2 - .11, -.06, 0, [.45, .47, .48]); c.box(-W / 2 + .09, -D / 2 + .09, W / 2 - .09, D / 2 - .11, 2.3, 2.36, WHITE); c.b(0, 2.28, -.02, .8, .02, .8, LAMP, 5); c.box(-W / 2 + .09, -D / 2 + .09, W / 2 - .09, -D / 2 + .11, 0, 2.3, [.72, .76, .78]); for (const s of [-1, 1]) c.b(s * (W / 2 - .1), 0, -.02, .02, 2.3, 1.48, [.68, .72, .74]); c.rod([-.6, .95, -D / 2 + .16], [.6, .95, -D / 2 + .16], .018, STEEL); const nf = max(1, ys.length - 1); c.b(-(W / 2 - .12), .98, .35, .03, .18 + nf * .13, .22, DARK); c.b(-(W / 2 - .136), 1.00, .35, .008, .14 + nf * .13, .185, [.28, .30, .33]); for (let k = 0; k < nf; k++) { c.b(-(W / 2 - .145), 1.06 + k * .13, .35, .014, .086, .086, STEEL); b.tag(-(W / 2 - .155), 1.103 + k * .13, .35, .080, .080, {r: PI / 2, btn: k}); }
});
add('ramp', 'Ramp', B, {c: CEMENT, opts: {plain: 'Without railings'}, tags: 'wheelchair slope'}, (b, o) => { const D = 3.6, h = .45, W = 1.5; b.prism([[-D / 2, 0], [D / 2, 0], [D / 2, h]], -W / 2, W / 2, C()); if (!o.plain) for (const s of [-1, 1]) rail(b, [s * (W / 2 - .04), 0, -D / 2 + .1], [s * (W / 2 - .04), h, D / 2 - .05], GREY); for (let i = 0; i < 12; i++) b.stop(-W / 2, -D / 2 + i * D / 12, W / 2, -D / 2 + (i + 1) * D / 12, 0, h * (i + .6) / 12, true); });
add('steps', 'Front steps', B, {c: CEMENT, opts: {pale: 'White edges', marble: 'Dark marble risers, pale marble treads'}, tags: 'stairs entrance'}, (b, o) => {
  if (o.marble) {
    const RISER = [.23, .31, .29], TREAD = [.85, .84, .81], LIP = [.91, .90, .87];
    for (let i = 0; i < 3; i++) {
      const v = -.6 + i * .4, y1 = i * .15, y2 = (i + 1) * .15;
      b.box(-1.2, v, 1.2, .6, y1, y2 - .015, RISER, 37, TREAD, 37);
      b.box(-1.2, v, 1.2, .6, y2 - .015, y2, TREAD, 37, TREAD, 37);
      b.box(-1.2, v - .004, 1.2, v + .035, y2 - .018, y2 + .002, LIP, 37);
      b.stop(-1.2, v, 1.2, .6, 0, y2, true);
    }
    return;
  }
  for (let i = 0; i < 3; i++) { b.box(-1.2, -.6 + i * .4, 1.2, .6, i * .15, (i + 1) * .15, C()); b.box(-1.2, -.605 + i * .4, 1.2, -.57 + i * .4, (i + 1) * .15 - .02, (i + 1) * .15 + .003, o.pale ? PAPER : YEL); b.stop(-1.2, -.6 + i * .4, 1.2, .6, 0, (i + 1) * .15, true); }
});
add('pillar', 'Pillar, round', B, {c: WHITE, tall: true, seen: 'Post', tags: 'column'}, (b, o, H) => { b.up(0, 0, .2, 0, H - .2, C(), .2, 14); b.up(0, 0, .27, 0, .16, C(.82), .24, 14); b.up(0, 0, .22, H - .36, H - .2, C(.88), .28, 14); });
add('pillar2', 'Pillar, square', B, {c: WHITE, tall: true, seen: 'Post', opts: {stone: 'Grey stone foot', skirt: 'Dark marble skirting'}, tags: 'column'}, (b, o, H) => { b.b(0, 0, 0, .4, H - .2, .4, C()); if (o.stone) b.b(0, 0, 0, .44, .42, .44, [.24, .31, .29], 37); else if (o.skirt) b.b(0, 0, 0, .42, .13, .42, [.18, .25, .23], 37); else b.b(0, 0, 0, .5, .14, .5, C(.82)); });
add('beam', 'Beam', B, {c: WHITE, on: 'ceiling', solid: 0}, b => b.b(0, -.3, 0, 4, .3, .25, C()));
const JAMB = [.20, .29, .33], frame = (b, w, h, y = 0, t = .26, col = JAMB) => { for (const s of [-1, 1]) b.b(s * (w / 2 + .03), y, 0, .07, h - y + .06, t, col); b.b(0, h, 0, w + .13, .07, t, col); };
const over = (b, h, r = 0) => { for (const s of [0, PI]) b.tag(0, h, (s ? -1 : 1) * .135, 2.6, .24, {r: s, fit: true}); };
const DOOR = {on: 'opening', solid: 0, door: true, text: '', words: 'Name over the door', opts: {locked: 'Locked', open: 'Stands open'}};
const doorBadge = (b, l, o, cx, zOff = .029, isGlass = false) => {
  const raw = o.badge; if (!raw) return;
  const lines = Array.isArray(raw) ? raw : [raw];
  const wantSide = o.badgeSide ? (o.hinge ? -o.badgeSide : o.badgeSide) : 0;
  const sides = isGlass ? [1, -1] : wantSide ? [wantSide] : [1, -1];
  const two = lines.length > 1;
  const specs = two
    ? [[lines[0], 1.66, .38, .17, '#e4e0d8'], [lines[1], 1.44, .38, .17, '#d8d3c9']]
    : [[lines[0], 1.56, .46, .18, '#e0dcd3']];
  const partName = isGlass ? 'leaf2' : 'leaf';
  for (const [text, cy, w, h, ground] of specs) {
    if (isGlass) {
      l.b(cx, cy - h / 2 - .007, 0, w + .018, h + .014, .018, [.56, .54, .49]);
      for (const s of sides) b.tag(cx, cy, s * .011, w, h, {part: partName, r: s < 0 ? PI : 0, text, ground, ink: '#1d1b18', plain: true, etched: true});
    } else {
      for (const s of sides) {
        l.b(cx, cy - h / 2 - .007, s * (zOff + .001), w + .018, h + .014, .006, [.56, .54, .49]);
        b.tag(cx, cy, s * (zOff + .0055), w, h, {part: partName, r: s < 0 ? PI : 0, text, ground, ink: '#1d1b18', plain: true, etched: true});
      }
    }
  }
};
add('door', 'Door', B, {...DOOR, c: [.78, .42, .28], cut: [.95, 0, 2.1], opts: {...DOOR.opts, wood: 'Wooden frame'}, tags: 'room wood'}, (b, o) => { if (o.wood) frame(b, .95, 2.1, 0, .12, C(.72)); else frame(b, .95, 2.1); const l = b.part('leaf', [-.475, 0, 0]); l.box(0, -.022, .95, .022, .01, 2.09, C()); for (const y of [.25, 1.15]) for (const s of [-1, 1]) l.b(.475, y, s * .023, .66, .7, .008, C(.86)); for (const s of [-1, 1]) { l.rod([.87, 1, 0], [.87, 1, s * .07], .012, GOLD); l.rod([.87, 1, s * .07], [.75, 1, s * .07], .012, GOLD); } if (o.badge) doorBadge(b, l, o, .475); else over(b, 2.33); });
add('door2', 'Double door', B, {...DOOR, c: [.78, .42, .28], cut: [1.7, 0, 2.1], tags: 'hall wide'}, b => { frame(b, 1.7, 2.1); for (const s of [-1, 1]) { const l = b.part(s < 0 ? 'leaf' : 'leaf2', [s * .85, 0, 0]); l.box(min(0, -s * .845), -.022, max(0, -s * .845), .022, .01, 2.09, C()); l.part('glass').box(min(-s * .25, -s * .62), -.026, max(-s * .25, -s * .62), .026, 1.1, 1.85, GLASS, 15); for (const q of [-1, 1]) l.rod([-s * .77, .85, q * .06], [-s * .77, 1.25, q * .06], .014, STEEL); } over(b, 2.33); });
add('doorglass', 'Glass doors', B, {...DOOR, c: DARK, cut: [2.2, 0, 2.4], tags: 'entrance main'}, b => { frame(b, 2.2, 2.4); for (const s of [-1, 1]) { const l = b.part(s < 0 ? 'leaf' : 'leaf2', [s * 1.1, 0, 0]), e = -s * 1.095; for (const [a, c] of [[0, .06], [1.035, 1.095]]) l.box(min(-s * a, -s * c), -.025, max(-s * a, -s * c), .025, .01, 2.39, C()); for (const y of [.01, 2.3]) l.box(min(0, e), -.025, max(0, e), .025, y, y + .09, C()); l.part('glass').box(min(-s * .06, -s * 1.035), -.008, max(-s * .06, -s * 1.035), .008, .1, 2.3, GLASS, 15); for (const q of [-1, 1]) l.rod([-s * .97, .8, q * .06], [-s * .97, 1.4, q * .06], .016, STEEL); } over(b, 2.68); });
const pair = (b, W, make) => { for (const s of [-1, 1]) { const l = b.part(s < 0 ? 'leaf' : 'leaf2', [s * W / 2, 0, 0]), at = (a, c, y1, y2, t, col, kit = l, m = 0) => kit.box(min(-s * a, -s * c), -t / 2, max(-s * a, -s * c), t / 2, y1, y2, col, m); make(l, at, W / 2 - .006, s); } };
add('doorfree', 'Glass doors without a frame', B, {...DOOR, c: STEEL, cut: [2.2, 0, 2.4], tags: 'entrance main recessed'}, b => { b.b(0, 2.4, 0, 2.2, .06, .08, DARK); pair(b, 2.2, (l, at, w) => { at(.01, w, .02, 2.38, .014, [.66, .84, .86], l.part('glass'), 15); at(.02, .16, .02, .09, .05, C()); at(.02, .16, 2.3, 2.37, .05, C()); for (const q of [-1, 1]) for (const x of [w - .1, w - .2]) { const s = l === b.parts.leaf ? 1 : -1; l.rod([s * x, .75, q * .06], [s * x, 1.45, q * .06], .013, C()); if (x === w - .1) for (const y of [.95, 1.25]) l.rod([s * x, y, q * .06], [s * (x - .1), y, q * .06], .01, C()); } }); over(b, 2.68); });
add('dooralu', 'Aluminium double door with glass', B, {...DOOR, opts: {...DOOR.opts, bars: 'Black bars across the glass', bar: 'Long upright handles'}, c: [.66, .68, .70], cut: [1.7, 0, 2.2], tags: 'metal office incubation'}, (b, o) => { b.b(0, 2.2, 0, 1.84, .08, .28, C(.9)); for (const s of [-1, 1]) b.b(s * .89, 0, 0, .08, 2.28, .28, C(.9)); pair(b, 1.7, (l, at, w, s) => { for (const [a, c] of [[0, .1], [w - .1, w]]) at(a, c, .01, 2.19, .045, C()); for (const [y1, y2] of [[.01, .16], [.88, 1.02], [2.06, 2.19]]) at(0, w, y1, y2, .045, C()); for (const [y1, y2] of [[.16, .88], [1.02, 2.06]]) at(.1, w - .1, y1, y2, .012, GLASS, l.part('glass'), 15); for (const q of [-1, 1]) if (o.bar) { const x = -s * (w - .05); l.rod([x, .72, q * .075], [x, 1.38, q * .075], .013, STEEL); for (const y of [.80, 1.30]) l.rod([x, y, q * .02], [x, y, q * .075], .010, STEEL); } else l.b(-s * (w - .08), .82, q * .045, .09, .24, .05, C(.8)); if (o.bars) for (const q of [-1, 1]) for (let y = .26; y < 2.05; y += .12) if (y < .87 || y > 1.04) l.rod([-s * .09, y, q * .016], [-s * (w - .09), y, q * .016], .008, [.05, .05, .06]); }); over(b, 2.46); });
add('irongate', 'Black iron bar security gate', B, {on: 'floor', solid: 0, door: true, cut: [1.7, 0, 2.2], c: [.10, .11, .12], opts: {locked: 'Locked', open: 'Stands open'}, tags: 'gate iron bars exit security'}, b => { pair(b, 1.7, (l, at, w, s) => { for (const [a, c] of [[0, .04], [w - .04, w], [w * .48, w * .52]]) at(a, c, .02, 2.18, .034, C()); for (const [y1, y2] of [[.02, .06], [2.14, 2.19]]) at(0, w, y1, y2, .034, C()); for (let y = .17; y < 2.12; y += .14) at(.03, w - .03, y, y + .022, .02, C(1.2)); l.b(-s * (w - .06), 1.02, -.03, .08, .04, .05, C(.8)); }); });
add('doorply', 'Double door, half wood, half frosted glass', B, {...DOOR, c: [.80, .54, .25], cut: [1.7, 0, 2.1], tags: 'library partition office'}, (b, o) => { frame(b, 1.7, 2.1, 0, .12, C(.72)); pair(b, 1.7, (l, at, w, s) => { at(0, w, .01, .98, .036, C()); for (const [a, c] of [[0, .08], [w - .08, w]]) at(a, c, .98, 2.09, .04, C(.85)); for (const [y1, y2] of [[.98, 1.05], [2.02, 2.09]]) at(0, w, y1, y2, .04, C(.85)); at(.08, w - .08, 1.05, 2.02, .012, [.86, .92, .92], l.part('glass'), 21); for (const q of [-1, 1]) l.rod([-s * (w - .06), .85, q * .05], [-s * (w - .06), 1.15, q * .05], .011, STEEL); if (o.badge && s > 0) doorBadge(b, l, o, -w / 2, .011, true); }); if (!o.badge) over(b, 2.33); });
add('opening', 'Doorway without a door', B, {on: 'opening', solid: 0, text: '', words: 'Name over it', cut: [1.4, 0, 2.1], tags: 'gap passage arch'}, b => { frame(b, 1.4, 2.1); over(b, 2.33); });
add('posh_curtain', 'Executive sheer curtain doorway', B, {on: 'opening', solid: 0, text: '', cut: [.95, 0, 2.1], c: WHITE, tags: 'pantry curtain doorway sheer'}, b => {
  frame(b, .95, 2.1, 0, .26, [.18, .19, .21]);
  b.b(0, 2.04, .03, .98, .016, .024, GOLD);
  b.rod([-.50, 2.06, .04], [.50, 2.06, .04], .012, GOLD, .012, 8);
  for (let i = 0; i < 6; i++) b.ring(-.38 + i * .152, 2.06, .04, .018, .004, GOLD, 'x', 8, 4);
  const g = b.part('glass_curtain', [0, 2.06, .04]);
  const cols = [[.97, .97, .96], [.93, .94, .95]];
  for (const s of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const lx = s * (.43 - i * .076), z = (i % 2 ? 1 : -1) * .018;
      g.b(lx, -1.86, z, .082, 1.86, .012, cols[i % 2], 21);
    }
    g.b(s * .36, -1.16, .024, .18, .032, .018, GOLD);
  }
});
add('shutter', 'Rolling shutter', B, {...DOOR, opts: {open: 'Rolled up'}, c: STEEL, cut: [2.6, 0, 2.4], rolls: true, tags: 'garage shop'}, (b, o) => { frame(b, 2.6, 2.4); b.b(0, 2.35, 0, 2.6, .3, .36, C(.8)); if (!o.open) for (let i = 0; i < 16; i++) b.b(0, i * .15, 0, 2.6, .14, i % 2 ? .05 : .07, C(.95)); over(b, 2.8); });
/** Windows one can look through, in a panel [w] wide from [y] up: [skins] are its layers (where, how thick, colour), [wins] the windows' middles, each [ww] by [wh] from [wy] up, framed at [z]. */
const windowed = (b, w, y, h, skins, wins, ww, wy, wh, z) => { for (const [at, d, col] of skins) { b.b(0, y, at, w, wy - y, d, col); b.b(0, wy + wh, at, w, y + h - wy - wh, d, col); let from = -w / 2; for (const to of [...wins.map(x => x - ww / 2), w / 2]) { if (to > from + .001) b.b((from + to) / 2, wy, at, to - from, wh, d, col); from = to + ww; } } const g = b.part('glass'); for (const x of wins) { for (const s of [-1, 1]) b.b(x + s * (ww / 2 - .035), wy, z, .07, wh, .13, WHITE); for (const q of [wy, wy + wh - .07]) b.b(x, q, z, ww - .14, .07, .13, WHITE); g.box(x - ww / 2 + .06, z - .008, x + ww / 2 - .06, z + .008, wy + .06, wy + wh - .06, GLASS, 15); } };
const pane = (b, w, y, h, bars, col = WHITE) => { for (const s of [-1, 1]) b.b(s * (w / 2 - .03), y, 0, .07, h, .12, col); for (const q of [y, y + h - .07]) b.b(0, q, 0, w, .07, .12, col); for (let i = 1; i < bars; i++) b.b(-w / 2 + w * i / bars, y, 0, .05, h, .07, col); b.b(0, y - .05, 0, w + .14, .05, .34, C()); b.part('glass').box(-w / 2 + .05, -.008, w / 2 - .05, .008, y + .06, y + h - .06, GLASS, 15); };
add('window', 'Window', B, {on: 'opening', solid: 0, c: CEMENT, cut: [1.3, .9, 2.2], wide: true}, b => pane(b, 1.3, .9, 1.3, 2));
add('window2', 'Window, wide', B, {on: 'opening', solid: 0, c: CEMENT, cut: [2.6, .9, 2.2], wide: true}, b => pane(b, 2.6, .9, 1.3, 4));
add('window3', 'Window with grille', B, {on: 'opening', solid: 0, c: CEMENT, cut: [1.3, .9, 2.2], tags: 'bars iron'}, b => { pane(b, 1.3, .9, 1.3, 2); for (let i = 1; i < 9; i++) b.rod([-.65 + i * .144, .92, .09], [-.65 + i * .144, 2.18, .09], .008, DARK, .008, 5); for (const y of [1.3, 1.75]) b.b(0, y, .09, 1.24, .025, .012, DARK); });
add('vent', 'Small high window', B, {on: 'opening', solid: 0, c: CEMENT, cut: [.7, 1.9, 2.4], tags: 'ventilator toilet'}, b => pane(b, .7, 1.9, .5, 3));
add('rail', 'Handrail', B, {c: [.62, .30, .20], solid: [-1, -.05, 1, .05, 0, .95]}, b => rail(b, [-1, 0, 0], [1, 0, 0]));
add('canopy', 'Porch roof on pillars', B, {c: BRICK, solid: 0, tags: 'entrance portico'}, b => { b.box(-2.6, -1.2, 2.6, 1.2, 2.75, 2.95, C()); for (const x of [-2.35, 2.35]) { b.up(x, .95, .13, 0, 2.75, WHITE); b.stop(x - .14, .81, x + .14, 1.09, 0, 2.75); } });
add('shed', 'Parking shelter', B, {c: [.35, .52, .58], solid: 0, tags: 'roof bike stand'}, b => { b.at(0, 2.3, 0, 0, -.12, 0, () => b.b(0, 0, 0, 5, .06, 2.6, C(), 19)); for (const x of [-2.3, 0, 2.3]) { b.rod([x, 0, -1], [x, 2.36, -.9], .045, STEEL); b.rod([x, 1.4, -.95], [x, 2.25, .7], .03, STEEL); b.stop(x - .06, -1.06, x + .06, -.94, 0, 2.3); } });

// ---- Furniture ----
const F = 'Furniture';
add('table', 'Table', F, {c: PALE_WOOD, seen: 'Table'}, b => { b.b(0, .70, 0, 1.4, .04, .75, C()); legs(b, 1.36, .71, .7, .05, C(.7)); b.b(0, .62, 0, 1.28, .08, .62, C(.8)); });
add('table2', 'Round table', F, {c: PALE_WOOD, seen: 'Table', tags: 'canteen'}, b => { b.up(0, 0, .5, .71, .75, C(), .5, 18); b.up(0, 0, .04, .03, .71, DARK); b.up(0, 0, .3, 0, .03, DARK, .3, 14); });
add('table3', 'Meeting table', F, {c: WOOD, seen: 'Table', tags: 'conference long'}, b => { b.b(0, .70, 0, 3.2, .05, 1.2, C()); for (const x of [-1.1, 1.1]) b.b(x, 0, 0, .1, .7, .8, C(.7)); b.b(0, .3, 0, 2.2, .2, .04, C(.75)); });
add('desk', 'Office desk', F, {c: WOOD, seen: 'Table', back: true, tags: 'table drawers'}, b => { b.b(0, .72, 0, 1.4, .04, .7, C()); b.b(-.68, 0, 0, .04, .72, .66, C(.85)); b.b(.5, 0, 0, .4, .72, .64, C(.9)); for (let i = 0; i < 3; i++) { b.b(.5, .06 + i * .22, .325, .36, .2, .012, C(1.05)); b.b(.5, .15 + i * .22, .335, .12, .015, .015, STEEL); } b.b(-.1, .3, -.3, 1.1, .42, .02, C(.8)); });
add('pcdesk', 'Computer desk', F, {c: PALE_WOOD, seen: 'Table', back: true, tags: 'lab table'}, b => { b.b(0, .70, 0, 1, .035, .6, C()); for (const s of [-1, 1]) b.b(s * .485, 0, 0, .03, .7, .58, C(.85)); b.b(0, .6, .06, .62, .025, .36, C(.92)); b.b(0, .2, -.27, .94, .5, .02, C(.8)); b.b(.36, .08, 0, .2, .4, .42, DARK); });
add('schooldesk', 'Classroom bench and desk', F, {c: PALE_WOOD, seen: 'Bench', tags: 'student school class'}, b => { b.b(0, .72, .3, 1.2, .03, .38, C()); b.b(0, .5, .3, 1.1, .02, .34, C(.85)); b.b(0, .42, -.3, 1.2, .03, .3, C()); b.b(0, .72, -.46, 1.2, .16, .025, C()); for (const s of [-1, 1]) { b.b(s * .52, 0, .3, .035, .72, .035, DARK); b.b(s * .52, 0, -.3, .035, .42, .035, DARK); b.b(s * .52, .12, 0, .03, .03, .62, DARK); b.b(s * .52, .42, -.46, .03, .42, .03, DARK); } });
add('chair', 'Chair', F, {c: [.76, .36, .24], seen: 'Chair', tags: 'seat'}, b => { b.b(0, .43, 0, .43, .035, .42, C()); legs(b, .42, .41, .43, .03, C(.6)); for (const s of [-1, 1]) b.b(s * .19, .46, -.19, .03, .44, .03, C(.6)); b.b(0, .64, -.19, .4, .24, .03, C()); });
add('plasticchair', 'Plastic chair', F, {c: [.90, .90, .88], seen: 'Chair', tags: 'seat arms'}, b => { b.taper(0, .40, 0, .46, .44, .50, .46, .05, C()); for (const x of [-1, 1]) for (const v of [-1, 1]) b.rod([x * .26, 0, v * .25], [x * .2, .42, v * .18], .025, C(.92), .03, 6); b.at(0, .44, -.21, 0, -.18, 0, () => { for (let i = 0; i < 4; i++) b.b(-.165 + i * .11, 0, 0, .07, .42, .025, C()); b.b(0, .4, 0, .46, .06, .03, C()); }); for (const s of [-1, 1]) { b.b(s * .25, .62, 0, .05, .03, .44, C(.95)); b.b(s * .25, .43, .18, .04, .2, .04, C(.95)); } });
add('officechair', 'Office chair', F, {c: [.16, .20, .24], seen: 'Chair', tags: 'swivel wheels'}, b => { b.up(0, 0, .03, .1, .42, STEEL); for (let i = 0; i < 5; i++) { const a = i * 2 * PI / 5; b.rod([0, .12, 0], [sin(a) * .28, .07, cos(a) * .28], .02, DARK); b.round(sin(a) * .28, .035, cos(a) * .28, .035, .035, BLACK, .035, 4, 6); } const s = b.part('swivel', [0, 0, 0]); s.taper(0, .42, 0, .46, .46, .5, .5, .08, C(1.2)); s.at(0, .56, -.24, 0, -.1, 0, () => s.b(0, 0, 0, .44, .55, .06, C())); for (const k of [-1, 1]) { s.b(k * .27, .68, .02, .05, .03, .26, BLACK); s.b(k * .27, .46, 0, .03, .22, .04, BLACK); } });
add('stool', 'Stool', F, {c: PALE_WOOD, seen: 'Chair'}, b => { b.up(0, 0, .17, .43, .47, C(), .17, 14); for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2; b.rod([sin(a) * .18, 0, cos(a) * .18], [sin(a) * .11, .43, cos(a) * .11], .015, C(.65)); } });
add('bench', 'Bench', F, {c: WOOD, seen: 'Bench', back: true, tags: 'seat wait'}, b => { for (const v of [-.14, 0, .14]) b.b(0, .42, v, 1.7, .04, .12, C()); for (const y of [.6, .76]) b.b(0, y, -.24, 1.7, .11, .03, C()); for (const s of [-1, 1]) { b.b(s * .7, 0, 0, .05, .42, .4, METAL); b.b(s * .7, .42, -.21, .05, .46, .03, METAL); } });
add('waiting', 'Waiting chairs', F, {c: [.30, .46, .52], seen: 'Chair', back: true, tags: 'row seat airport'}, b => { b.b(0, .32, 0, 1.6, .04, .05, DARK); for (const x of [-.53, 0, .53]) { b.b(x, .38, .02, .48, .04, .42, C()); b.at(x, .42, -.2, 0, -.16, 0, () => b.b(0, 0, 0, .48, .42, .03, C())); } for (const s of [-1, 1]) { b.b(s * .6, 0, 0, .05, .34, .05, DARK); b.b(s * .6, 0, 0, .05, .04, .5, DARK); } });
add('sofa', 'Sofa', F, {c: CLOTH, seen: 'Sofa', back: true}, b => { b.b(0, .08, 0, 1.8, .3, .8, C(.8)); for (const s of [-1, 1]) { b.b(s * .41, .36, .06, .78, .14, .64, C(1.1)); b.b(s * .41, .46, -.27, .78, .36, .18, C(1.05)); b.b(s * .87, .08, 0, .14, .52, .82, C()); } b.b(0, .08, -.37, 1.88, .66, .12, C(.9)); });
add('armchair', 'Armchair', F, {c: CLOTH, seen: 'Sofa', back: true}, b => { b.b(0, .08, 0, .8, .3, .74, C(.8)); b.b(0, .36, .06, .56, .14, .58, C(1.1)); b.b(0, .08, -.33, .84, .72, .14, C(.95)); for (const s of [-1, 1]) b.b(s * .36, .08, 0, .13, .5, .76, C()); });
add('coffeetable', 'Low table', F, {c: WOOD, seen: 'Table'}, b => { b.b(0, .36, 0, 1, .04, .55, C()); legs(b, .96, .5, .36, .05, C(.7)); b.b(0, .14, 0, .86, .025, .42, C(.9)); });
add('counter', 'Reception counter', F, {c: WOOD, seen: 'Table', tags: 'desk front office'}, b => { b.b(0, 0, .2, 2.4, 1.02, .4, C()); b.b(0, 1.02, .2, 2.5, .05, .5, PAPER); b.b(0, .72, -.2, 2.4, .04, .45, C(.9)); for (const s of [-1, 1]) b.b(s * 1.18, 0, -.2, .04, .72, .42, C(.85)); for (let i = 0; i < 5; i++) b.b(-.96 + i * .48, .12, .405, .4, .78, .012, C(1.14)); });
add('podium', 'Lectern', F, {c: WOOD, tags: 'speech stage teacher'}, b => { b.taper(0, 0, 0, .6, .44, .52, .38, 1.02, C()); b.at(0, 1.06, 0, 0, .3, 0, () => b.b(0, 0, 0, .64, .03, .5, C(1.15))); b.rod([.1, 1.1, .1], [.1, 1.36, -.02], .008, BLACK); b.round(.1, 1.37, -.03, .022, .03, BLACK, .022, 4, 6); });
add('bookshelf', 'Bookshelf', F, {c: WOOD, back: true, tags: 'library books rack'}, b => { b.b(0, 0, -.17, 1.8, 1.95, .03, C(.75)); for (const x of [-.885, 0, .885]) b.b(x, 0, 0, .03, 1.95, .36, C()); for (let i = 0; i < 6; i++) b.b(0, .04 + i * .378, 0, 1.8, .025, .36, C()); let n = 5; const luck = () => (n = n * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 5; i++) for (let x = -.86; x < .82;) { const w = .025 + .045 * luck(), h = .2 + .11 * luck(); if (abs(x + w / 2) > .03 && luck() > .1) b.b(x + w / 2, .066 + i * .378, .02, w, h, .22, [[.78, .34, .22], [.20, .42, .48], [.90, .66, .36], [.30, .52, .48], [.86, .80, .70]][floor(luck() * 5)]); x += w + .006; } });
add('frontdesk', 'Desk with a closed front', F, {c: WOOD, seen: 'Table', tags: 'reception office counter long'}, b => { b.b(0, .72, 0, 2, .04, .72, C()); b.b(0, 0, .325, 1.98, .72, .03, C(.92)); for (const s of [-1, 1]) b.b(s * .975, 0, -.01, .03, .72, .64, C(.86)); });
add('lowcupboard', 'Low cupboard', F, {c: WOOD, back: true, seen: 'Cupboard', tags: 'sideboard cabinet storage reception row'}, b => { b.b(0, 0, -.01, 1, .98, .46, C(.9)); b.b(0, .98, 0, 1, .03, .5, C()); for (const s of [-1, 1]) { b.b(s * .247, .06, .226, .48, .89, .016, C(1.06)); b.b(s * .12, .84, .242, .1, .018, .02, STEEL); } });
add('cupboard', 'Cupboard', F, {c: WOOD, back: true, tags: 'wardrobe almirah'}, b => { b.b(0, 0, 0, 1, 1.95, .48, C()); for (const s of [-1, 1]) { b.b(s * .245, .08, .244, .47, 1.8, .015, C(1.12)); b.b(s * .05, .92, .26, .015, .16, .02, GOLD); } });
add('steelcupboard', 'Steel cupboard', F, {c: [.52, .60, .62], back: true, tags: 'almirah locker metal'}, b => { b.b(0, 0, 0, .92, 1.98, .48, C()); for (const s of [-1, 1]) { b.b(s * .226, .1, .243, .43, 1.8, .012, C(1.1)); for (let i = 0; i < 3; i++) b.b(s * .226, 1.6 + i * .05, .252, .2, .012, .006, C(.6)); } b.b(.06, .95, .262, .03, .13, .03, STEEL); });
add('drawers', 'Filing cabinet', F, {c: [.45, .52, .56], back: true, tags: 'files office'}, b => { b.b(0, 0, 0, .46, 1.32, .6, C()); for (let i = 0; i < 4; i++) { b.b(0, .04 + i * .32, .303, .42, .29, .014, C(1.14)); b.b(0, .22 + i * .32, .315, .14, .02, .02, STEEL); b.b(0, .26 + i * .32, .312, .1, .035, .006, PAPER); } });
add('lockers', 'Lockers', F, {c: [.30, .48, .54], back: true}, b => { b.b(0, 0, 0, 1.2, 1.85, .42, C(.85)); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { b.b(-.45 + i * .3, .06 + j * .9, .214, .27, .86, .012, C(1.1)); b.b(-.36 + i * .3, .48 + j * .9, .226, .02, .06, .015, STEEL); } });
add('rack', 'Open rack', F, {c: STEEL, back: true, tags: 'store shelf metal'}, b => { for (const x of [-.48, .48]) for (const v of [-.2, .2]) b.b(x, 0, v, .035, 1.9, .035, C(.8)); for (const y of [.12, .7, 1.28, 1.84]) b.b(0, y, 0, 1, .03, .44, C()); b.b(-.2, .15, 0, .4, .3, .34, [.76, .60, .42]); b.b(.22, .73, 0, .36, .26, .32, [.70, .54, .38]); b.b(-.1, 1.31, 0, .5, .2, .3, [.80, .66, .48]); });
add('bed', 'Bed', F, {c: [.82, .86, .86], tags: 'sick room hostel'}, b => { b.b(0, .2, 0, .95, .1, 2, WOOD); b.b(0, .3, 0, .9, .18, 1.94, C()); b.b(0, .48, -.75, .6, .1, .36, WHITE); b.b(0, .47, .3, .94, .04, 1.3, C(.7)); legs(b, .94, 1.98, .2, .06, WOOD); b.b(0, .2, -1, .95, .65, .05, WOOD); });
add('partition', 'Partition board', F, {c: [.74, .80, .80], tags: 'divider separate room plain screen office'}, b => { b.b(0, .08, 0, 1.6, 1.62, .05, C()); for (const s of [-1, 1]) { b.b(s * .8, 0, 0, .05, 1.74, .07, STEEL); b.b(s * .74, 0, 0, .06, .05, .46, STEEL); } b.b(0, 1.7, 0, 1.6, .04, .07, STEEL); });
add('cubicle', 'Office cubicle', F, {c: [.46, .60, .62], solid: 0, tags: 'divider desk workstation'}, b => { b.b(0, .05, -.72, 1.6, 1.25, .05, C()); for (const s of [-1, 1]) { b.b(s * .8, .05, -.02, .05, 1.25, 1.4, C(.94)); b.stop(s * .8 - .04, -.72, s * .8 + .04, .68, 0, 1.3); } b.b(0, .7, -.42, 1.55, .035, .56, PALE_WOOD); b.stop(-.8, -.74, .8, -.14, 0, 1.3); });
add('curtain', 'Curtain', F, {c: [.76, .46, .30], solid: 0, tags: 'cloth window'}, b => { b.rod([-.8, 2.3, 0], [.8, 2.3, 0], .015, GOLD); for (let i = 0; i < 12; i++) b.b(-.72 + i * .131, .12, (i % 2 ? 1 : -1) * .02, .13, 2.16, .05, C(i % 2 ? 1 : .86)); });
add('carpet', 'Carpet', F, {c: [.62, .24, .20], solid: 0, tags: 'rug mat'}, b => { b.b(0, 0, 0, 2.4, .012, 1.6, C(), 17); b.b(0, .001, 0, 2.2, .013, 1.4, C(1.3), 17); });
add('doormat', 'Doormat', F, {c: [.42, .30, .22], solid: 0}, b => b.b(0, 0, 0, .8, .015, .5, C(), 17));

// ---- Computers and machines ----
const E = 'Computers';
const monitor = (b, x, y, v, w = .54, r = 0) => b.at(x, y, v, r, 0, 0, () => { b.b(0, .12, 0, w, w * .6, .03, BLACK); b.b(0, 0, -.02, .05, .16, .03, DARK); b.b(0, 0, -.02, .22, .012, .16, DARK); b.b(0, .135, .012, w - .03, w * .6 - .03, .008, SCREEN); b.b(-w * .1, .12 + w * .2, .0165, w * .6, w * .25, .002, BLUELIT, 5); b.b(w * .28, .12 + w * .28, .0165, w * .16, w * .2, .002, GREENLIT, 5); });
add('computer', 'Computer', E, {on: 'top', c: DARK, tags: 'pc monitor screen keyboard mouse desktop'}, b => { monitor(b, 0, 0, -.08); b.b(0, 0, .16, .42, .018, .13, C(1.2)); for (let i = 0; i < 3; i++) b.b(0, .018, .125 + i * .034, .39, .006, .022, C(2)); b.b(.29, 0, .16, .06, .025, .1, C()); });
add('station', 'Desk with computer and chair', E, {c: PALE_WOOD, seen: 'Table', tags: 'pc lab workstation complete'}, b => { b.b(0, .70, -.15, 1, .035, .6, C()); for (const s of [-1, 1]) b.b(s * .485, 0, -.15, .03, .7, .58, C(.85)); b.b(0, .2, -.42, .94, .5, .02, C(.8)); b.b(.36, .08, -.15, .2, .4, .42, DARK); monitor(b, 0, .735, -.28); b.b(0, .735, -.02, .42, .018, .13, DARK); b.b(.29, .735, -.02, .06, .025, .1, DARK); b.b(0, .43, .42, .42, .04, .4, [.20, .30, .36]); b.b(0, .5, .62, .4, .42, .04, [.20, .30, .36]); b.up(0, .42, .025, .06, .43, STEEL); b.b(0, .03, .42, .5, .03, .05, BLACK); b.b(0, .03, .42, .05, .03, .5, BLACK); });
add('laptop', 'Laptop', E, {on: 'top', c: GREY, tags: 'pc'}, b => { b.b(0, 0, 0, .34, .018, .23, C()); b.b(0, .018, .02, .29, .003, .1, BLACK); b.at(0, .018, -.115, 0, -.28, 0, () => { b.b(0, 0, 0, .34, .23, .01, C(.9)); b.b(0, .012, .006, .315, .2, .002, SCREEN); b.b(-.03, .06, .008, .2, .1, .002, BLUELIT, 5); }); });
add('tower', 'Computer case', E, {c: DARK, tags: 'cpu pc'}, b => { b.b(0, 0, 0, .19, .42, .42, C()); b.b(0, .3, .212, .15, .03, .006, STEEL); b.b(.05, .2, .212, .02, .02, .006, BLUELIT, 5); });
add('server', 'Server rack', E, {c: DARK, tags: 'network data'}, b => { b.b(0, 0, 0, .62, 2, .8, C()); for (let i = 0; i < 14; i++) { b.b(0, .14 + i * .128, .403, .52, .105, .012, C(1.7)); for (let j = 0; j < 4; j++) b.b(-.2 + j * .05, .18 + i * .128, .411, .018, .018, .004, (i * 3 + j) % 4 ? GREENLIT : LAMP, 5); } });
add('printer', 'Printer', E, {on: 'top', c: WHITE}, b => { b.b(0, 0, 0, .42, .22, .36, C()); b.b(0, .22, -.04, .38, .05, .26, C(.86)); b.b(0, .08, .185, .32, .07, .02, BLACK); b.b(0, .09, .25, .24, .01, .14, PAPER); b.b(.13, .225, .13, .1, .012, .05, BLUELIT, 5); });
add('copier', 'Photocopier', E, {c: WHITE, back: true, tags: 'xerox printer'}, b => { b.b(0, 0, 0, .6, .9, .62, C()); b.b(0, .9, 0, .62, .1, .6, C(.8)); for (let i = 0; i < 3; i++) b.b(0, .08 + i * .22, .312, .54, .19, .012, C(.88)); b.b(.36, .96, .22, .22, .03, .16, BLUELIT, 5); b.b(-.36, .62, 0, .14, .02, .36, GREY); });
add('projector', 'Projector', E, {on: 'ceiling', solid: 0, c: WHITE, tags: 'beamer class'}, b => { b.up(0, 0, .02, -.45, 0, STEEL); b.b(0, -.58, 0, .34, .13, .28, C()); b.rod([.07, -.515, .14], [.07, -.515, .17], .045, BLACK); b.rod([.07, -.515, .168], [.07, -.515, .175], .033, BLUELIT, .033, 10, 5); });
add('screen', 'Projector screen', E, {on: 'wall', y: .95, c: WHITE, tags: 'class board'}, b => { b.b(0, 1.72, .05, 2.4, .1, .1, GREY); b.b(0, .02, .05, 2.3, 1.7, .012, C()); b.b(0, 0, .05, 2.34, .03, .03, BLACK); });
add('tv', 'Television', E, {on: 'wall', y: 1.3, c: BLACK, text: 'Welcome', words: 'On the screen', tags: 'display led monitor'}, b => { b.b(0, 0, .04, 1.24, .72, .06, C()); b.tag(0, .36, .074, 1.18, .66, {ink: '#eaf6f4', ground: '#17444f', glow: true}); });
add('kiosk', 'Information kiosk', E, {c: [.76, .36, .24], text: 'Where to?', words: 'On the screen', tags: 'touch screen help'}, b => { b.taper(0, 0, 0, .56, .4, .5, .16, 1.0, C()); b.at(0, 1, 0, 0, -.5, 0, () => { b.b(0, 0, 0, .56, .46, .06, BLACK); }); b.tag(0, 1.24, .02, .46, .3, {p: -.5, ink: '#eaf6f4', ground: '#17444f', glow: true}); });
add('phone', 'Telephone', E, {on: 'top', c: BLACK}, b => { b.taper(0, 0, 0, .18, .2, .16, .12, .06, C(2)); b.rod([-.09, .085, -.02], [.09, .085, -.02], .018, C(1.4)); for (const s of [-1, 1]) b.round(s * .085, .07, -.02, .03, .025, C(1.4), .03, 4, 6); });
add('ups', 'UPS', E, {c: BLACK, tags: 'battery power'}, b => { b.b(0, 0, 0, .15, .22, .34, C(1.5)); b.b(0, .14, .172, .05, .03, .004, GREENLIT, 5); });
add('ac', 'Air conditioner', E, {on: 'wall', y: 2.1, solid: 0, c: WHITE, tags: 'split cooling'}, b => { b.b(0, 0, .11, .9, .28, .21, C()); b.b(0, .03, .216, .82, .04, .01, GREY); b.b(.34, .2, .217, .08, .025, .004, GREENLIT, 5); });
add('cassette', 'Air conditioner in the ceiling', E, {on: 'ceiling', solid: 0, c: WHITE, tags: 'cassette cooling square'}, b => { b.b(0, -.09, 0, 1, .09, 1, C()); b.b(0, -.096, 0, .56, .008, .56, C(.78)); for (let i = 0; i < 7; i++) b.b(0, -.102, -.24 + i * .08, .54, .008, .018, C(.6)); for (const s of [-1, 1]) { b.b(0, -.096, s * .4, .66, .008, .07, DARK); b.b(s * .4, -.096, 0, .07, .008, .66, DARK); } });
add('socketbox', 'Socket box', E, {on: 'wall', y: .35, solid: 0, c: PAPER, tags: 'switch power plug electric'}, b => { b.b(0, 0, .035, .14, .2, .07, C()); b.b(-.03, .135, .072, .035, .04, .006, C(.75)); for (const x of [-.03, .03]) b.b(x, .07, .071, .018, .022, .004, DARK); b.b(0, .035, .071, .022, .026, .004, DARK); });
add('acout', 'Air conditioner, outside unit', E, {on: 'wall', y: 1.9, solid: 0, c: PAPER}, b => { b.b(0, 0, .2, .8, .56, .3, C()); b.rod([-.12, .28, .35], [-.12, .28, .36], .22, DARK, .22, 14); b.b(0, -.04, .16, .7, .04, .32, GREY); });
add('wifi', 'Wi-Fi access point', E, {on: 'ceiling', solid: 0, c: WHITE, tags: 'router network'}, b => { b.up(0, 0, .11, -.035, 0, C(), .13, 14); b.b(0, -.04, .05, .02, .006, .02, GREENLIT, 5); });
add('cctv', 'Security camera', E, {on: 'wall', y: 2.3, solid: 0, c: WHITE, tags: 'cctv'}, b => { b.b(0, 0, .02, .09, .09, .04, C()); b.rod([0, .04, .03], [0, .02, .12], .015, C(.8)); b.at(0, .02, .16, 0, .3, 0, () => { b.b(0, -.035, 0, .075, .075, .2, C()); b.rod([0, 0, .1], [0, 0, .11], .028, BLACK); }); });
add('speaker', 'Loudspeaker', E, {on: 'wall', y: 2.2, solid: 0, c: DARK}, b => { b.b(0, 0, .09, .22, .34, .17, C()); b.rod([0, .11, .175], [0, .11, .18], .08, C(1.8), .08, 12); b.rod([0, .25, .175], [0, .25, .18], .035, C(1.8), .035, 10); });
add('punch', 'Attendance machine', E, {on: 'wall', y: 1.2, solid: 0, c: BLACK, tags: 'biometric fingerprint card'}, b => { b.b(0, 0, .02, .16, .2, .04, C(1.5)); b.b(0, .11, .041, .12, .06, .004, BLUELIT, 5); b.b(0, .03, .041, .04, .05, .004, GREENLIT, 5); });

// ---- Lights and fans ----
const G = 'Lights and fans';
const LIGHT = {opts: {off: 'Switched off'}};
add('panel', 'Ceiling light', G, {...LIGHT, on: 'ceiling', solid: 0, c: WHITE, light: 1, tags: 'led lamp square'}, (b, o) => { b.b(0, -.03, 0, .64, .03, .64, C()); b.b(0, -.036, 0, .58, .008, .58, o.off ? GREY : LAMP, o.off ? 0 : 5); });
add('tube', 'Tube light', G, {...LIGHT, on: 'ceiling', solid: 0, c: WHITE, light: 1, tags: 'lamp'}, (b, o) => { b.b(0, -.05, 0, 1.24, .05, .07, C()); b.rod([-.58, -.065, 0], [.58, -.065, 0], .018, o.off ? GREY : [1, .97, .88], .018, 8, o.off ? 0 : 5); });
add('tubewall', 'Tube light on the wall', G, {...LIGHT, on: 'wall', y: 2.3, solid: 0, c: WHITE, light: .9}, (b, o) => { b.b(0, 0, .025, 1.24, .07, .05, C()); b.rod([-.58, .035, .065], [.58, .035, .065], .018, o.off ? GREY : [1, .97, .88], .018, 8, o.off ? 0 : 5); });
add('bulb', 'Hanging lamp', G, {...LIGHT, on: 'ceiling', solid: 0, c: [.76, .36, .24], light: .9, tags: 'pendant'}, (b, o) => { const q = o.low ? -.85 : 0; b.up(0, 0, .008, q - .7, 0, BLACK, .008, 5); b.up(0, 0, .2, q - .88, q - .7, C(), .04, 14); b.round(0, q - .87, 0, .06, .06, o.off ? GREY : LAMP, .06, 4, 8); if (!o.off) b.b(0, q - .89, 0, .16, .01, .16, LAMP, 5); });
add('downlight', 'Spotlight', G, {...LIGHT, on: 'ceiling', solid: 0, c: STEEL, light: .7, tags: 'recessed'}, (b, o) => { b.up(0, 0, .08, -.02, 0, C(), .08, 14); b.up(0, 0, .06, -.026, -.02, o.off ? GREY : LAMP, .06, 12, o.off ? 0 : 5); });
add('fan', 'Ceiling fan', G, {opts: {off: 'Standing still'}, on: 'ceiling', solid: 0, c: [.45, .28, .20], tags: 'blades air'}, b => { b.up(0, 0, .015, -.42, 0, STEEL); b.up(0, 0, .06, -.06, 0, C(1.2), .03, 10); const s = b.part('spin', [0, -.46, 0]); s.up(0, 0, .11, -.05, .05, C(), .09, 12); for (let i = 0; i < 3; i++) s.at(0, 0, 0, i * 2 * PI / 3, 0, 0, () => s.at(0, 0, .36, 0, 0, .12, () => s.b(0, 0, .02, .14, .01, .56, C(1.25)))); });
add('wallfan', 'Wall fan', G, {opts: {off: 'Standing still'}, on: 'wall', y: 2.1, solid: 0, c: WHITE}, b => { b.b(0, 0, .03, .12, .2, .06, C()); b.rod([0, .1, .05], [0, .16, .2], .02, C(.8)); b.ring(0, .16, .26, .22, .012, STEEL, 'z'); b.at(0, .16, .28, 0, 0, 0, () => { for (let i = 0; i < 10; i++) { const a = i * PI / 5; b.rod([0, 0, .02], [sin(a) * .22, cos(a) * .22, -.02], .004, STEEL, .004, 4); } }); const s = b.part('spin', [0, .16, .26, 'v']); s.rod([0, 0, -.05], [0, 0, .04], .045, C()); for (let i = 0; i < 3; i++) { const a = i * 2 * PI / 3; s.at(sin(a) * .11, cos(a) * .11, 0, 0, 0, -a, () => s.b(0, -.09, 0, .1, .18, .012, C(.8))); } });
add('standfan', 'Standing fan', G, {opts: {off: 'Standing still'}, c: WHITE, tags: 'pedestal'}, b => { b.up(0, 0, .2, 0, .04, C(), .18, 14); b.up(0, 0, .02, .04, 1.2, STEEL); b.rod([0, 1.25, -.12], [0, 1.25, .02], .07, C()); const s = b.part('spin', [0, 1.25, .07, 'v']); for (let i = 0; i < 3; i++) { const a = i * 2 * PI / 3; s.at(sin(a) * .11, cos(a) * .11, 0, 0, 0, -a, () => s.b(0, -.1, 0, .11, .2, .012, C(.8))); } for (let i = 0; i < 12; i++) { const a = i * PI / 6; b.rod([0, 1.25, .12], [sin(a) * .23, 1.25 + cos(a) * .23, .07], .004, STEEL, .004, 4); b.rod([sin(a) * .23, 1.25 + cos(a) * .23, .07], [sin(a + PI / 6) * .23, 1.25 + cos(a + PI / 6) * .23, .07], .008, STEEL, .008, 4); } });
add('exhaust', 'Exhaust fan', G, {on: 'wall', y: 2.1, solid: 0, c: DARK}, b => { b.b(0, 0, .03, .34, .34, .06, C(1.6)); b.rod([0, .17, .06], [0, .17, .065], .14, C(), .14, 14); for (let i = 0; i < 4; i++) { const a = i * PI / 2; b.at(sin(a) * .07, .17 + cos(a) * .07, .068, 0, 0, -a, () => b.b(0, -.06, 0, .05, .12, .006, C(2.4))); } });
add('tablelamp', 'Table lamp', G, {...LIGHT, on: 'top', c: [.76, .46, .30], light: .6}, (b, o) => { b.up(0, 0, .08, 0, .02, C(.6), .07, 12); b.up(0, 0, .012, .02, .3, GOLD); b.up(0, 0, .13, .26, .44, o.off ? C(.8) : LAMP, .08, 14, o.off ? 0 : 5); });
add('desklamp', 'Reading lamp', G, {...LIGHT, on: 'top', c: DARK, light: .5, tags: 'study'}, (b, o) => { b.up(0, 0, .08, 0, .02, C(), .08, 12); b.rod([0, .02, 0], [0, .24, -.1], .01, STEEL); b.rod([0, .24, -.1], [0, .4, .06], .01, STEEL); b.rod([0, .42, .04], [0, .34, .14], .025, C(), .07, 10); b.rod([0, .342, .137], [0, .336, .145], .06, o.off ? GREY : LAMP, .06, 10, o.off ? 0 : 5); });
add('floorlamp', 'Floor lamp', G, {...LIGHT, c: [.82, .70, .54], light: .8, tags: 'standing'}, (b, o) => { b.up(0, 0, .15, 0, .025, DARK, .14, 14); b.up(0, 0, .014, .02, 1.5, DARK); b.up(0, 0, .2, 1.38, 1.68, o.off ? C(.8) : LAMP, .13, 14, o.off ? 0 : 5); });
add('walllamp', 'Wall lamp', G, {...LIGHT, on: 'wall', y: 1.8, solid: 0, c: DARK, light: .6}, (b, o) => { b.b(0, 0, .015, .1, .2, .03, C()); b.rod([0, .1, .03], [0, .08, .12], .012, C()); b.up(0, .13, .05, .07, .22, o.off ? GREY : LAMP, .07, 10, o.off ? 0 : 5); });
add('streetlamp', 'Street lamp', G, {...LIGHT, c: DARK, light: 1.2, seen: 'Post', solid: [-.12, -.12, .12, .12, 0, 5], tags: 'road pole outdoor'}, (b, o) => { b.up(0, 0, .12, 0, .3, C(1.2), .1, 10); b.up(0, 0, .06, .3, 4.8, C(), .045, 8); b.rod([0, 4.75, 0], [0, 5.05, 1.1], .035, C()); b.b(0, 5.0, 1.25, .2, .08, .5, C(1.3)); b.b(0, 4.985, 1.25, .15, .02, .42, o.off ? GREY : LAMP, o.off ? 0 : 5); });
add('gardenlamp', 'Garden lamp', G, {...LIGHT, c: DARK, light: .6, seen: 'Post', tags: 'path outdoor bollard'}, (b, o) => { b.up(0, 0, .05, 0, .8, C(), .045, 10); b.up(0, 0, .09, .8, .98, o.off ? GREY : LAMP, .09, 12, o.off ? 0 : 5); b.up(0, 0, .13, .98, 1.04, C(), .03, 12); });

// ---- Signs and names ----
const S = 'Signs and names';
const SIGN = {on: 'wall', solid: 0, words: 'What it says', ink: '#ffffff'};
add('plate', 'Name plate', S, {...SIGN, y: 1.5, c: [.20, .31, .35], text: 'Room name', tags: 'door room label'}, b => b.tag(0, .1, .02, 3, .2, {fit: true, thick: true}));
add('platebig', 'Large name board', S, {...SIGN, y: 2.4, c: [.77, .31, .18], text: 'Department of Computer Science', tags: 'building sign'}, b => b.tag(0, .3, .03, 9, .6, {fit: true, thick: true}));
add('number', 'Room number', S, {...SIGN, y: 1.55, c: [.77, .31, .18], text: '101', tags: 'plate door'}, b => { b.b(0, 0, .008, .26, .2, .015, C(.7)); b.tag(0, .1, .018, .24, .18); });
add('person_plate', 'Name plate of a person', S, {...SIGN, y: 1.45, c: GOLD, ink: '#2a1c12', text: 'Name\nPost', tags: 'officer teacher boss'}, b => { b.b(0, 0, .01, .46, .19, .018, WOOD); b.tag(0, .095, .021, .42, .155); });
add('hangsign', 'Hanging sign', S, {...SIGN, on: 'ceiling', c: [.16, .40, .42], text: 'Library', arrows: true, tags: 'corridor direction'}, b => { for (const s of [-1, 1]) b.rod([s * .5, -.25, 0], [s * .5, 0, 0], .008, STEEL, .008, 5); b.b(0, -.55, 0, 1.4, .3, .04, C(.8)); for (const r of [0, PI]) b.tag(0, -.4, r ? -.022 : .022, 1.36, .27, {r}); });
add('direction', 'Direction sign', S, {...SIGN, y: 1.7, c: [.16, .40, .42], text: 'Reception', arrows: true, o: {arrow: 'left'}, tags: 'arrow way'}, b => { b.b(0, 0, .01, 1.1, .26, .02, C(.8)); b.tag(0, .13, .022, 1.06, .23); });
add('exit', 'Exit sign', S, {...SIGN, y: 2.25, c: [.10, .55, .36], text: 'EXIT', arrows: true, tags: 'emergency way out'}, b => { b.b(0, 0, .02, .5, .2, .04, C(.7)); b.tag(0, .1, .042, .47, .175, {glow: true}); });
add('toiletsign', 'Toilet sign', S, {...SIGN, y: 1.6, c: [.18, .36, .58], text: 'Toilet', tags: 'washroom men women'}, b => { b.b(0, 0, .008, .34, .16, .015, C(.7)); b.tag(0, .08, .018, .32, .145); });
add('notice', 'Notice', S, {...SIGN, y: 1.35, c: PAPER, ink: '#14222a', text: 'NOTICE\nThe library is closed on Saturday.', tags: 'paper poster read'}, b => b.tag(0, .22, .012, .32, .44));
add('noticeboard', 'Notice board', S, {...SIGN, y: 1, c: PAPER, ink: '#14222a', text: 'NOTICE BOARD', tags: 'paper cork'}, b => { b.b(0, 0, .02, 1.6, 1, .035, WOOD); b.b(0, .04, .03, 1.52, .92, .02, [.72, .55, .38]); b.tag(0, .84, .043, .8, .14); let n = 3; const luck = () => (n = n * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 8; i++) { const x = -.6 + (i % 4) * .4, y = .1 + floor(i / 4) * .34; b.b(x, y, .043, .2 + .06 * luck(), .27, .004, [[.95, .93, .87], [.96, .82, .52], [.72, .86, .86]][i % 3]); b.b(x, y + .25, .047, .02, .02, .008, RED); for (let j = 0; j < 4; j++) b.b(x, y + .05 + j * .045, .0455, .14, .008, .002, GREY); } });
add('whiteboard', 'Whiteboard', S, {...SIGN, y: .95, c: [.97, .97, .96], ink: '#1d4e89', text: '', tags: 'class teach marker'}, b => { b.b(0, 0, .02, 2.4, 1.2, .03, STEEL); b.tag(0, .6, .037, 2.32, 1.12, {always: true}); b.b(0, -.02, .06, .8, .02, .08, STEEL); b.b(-.2, 0, .06, .12, .015, .02, [.2, .3, .7]); b.b(0, 0, .06, .12, .015, .02, RED); });
add('blackboard', 'Green board', S, {...SIGN, y: .95, c: [.15, .32, .27], ink: '#eef3e6', text: '', tags: 'class chalk teach blackboard'}, b => { b.b(0, 0, .02, 3, 1.2, .03, WOOD); b.tag(0, .6, .037, 2.92, 1.12, {always: true}); b.b(0, -.02, .06, 2.4, .02, .08, WOOD); });
add('picture', 'Picture or poster', S, {on: 'wall', y: 1.2, solid: 0, c: WOOD, image: true, tags: 'photo image own frame'}, b => { b.b(0, 0, .012, 1.05, .75, .022, C()); b.tag(0, .375, .025, .99, .69, {always: true}); });
add('rollup', 'Tall banner, rolled up from its foot', S, {...SIGN, on: 'floor', solid: [-.45, -.12, .45, .12, 0, 2], c: '#f3f2ea', ink: '#23414a', text: 'Welcome', tags: 'standee stand advertisement'}, b => { b.b(0, 0, 0, .92, .08, .22, STEEL); b.b(0, .08, 0, .88, 2, .02, C()); b.tag(0, 1.86, .012, .8, .2); for (const [y, w] of [[1.62, .6], [1.5, .66], [1.38, .5], [1.2, .62], [1.08, .56], [.96, .64]]) b.b(0, y, .011, w, .025, .004, [.62, .66, .66]); b.b(0, .09, .011, .88, .14, .004, [.93, .77, .20]); b.rod([-.05, .5, .01], [-.05, .5, .015], .17, [.93, .77, .20], .17, 20); });
add('floorwords', 'Words on the floor', S, {...SIGN, on: 'floor', c: '#e8e4d8', text: 'WELCOME', tags: 'painted letters ground'}, b => { for (const x of [-1.9, 1.9]) for (const v of [-.2, .2]) b.b(x, 0, v, .01, .002, .01, C()); b.tag(0, .012, 0, 4, .5, {p: -PI / 2, bare: true, fit: true}); });
add('standboard', 'Standing board', S, {...SIGN, on: 'floor', solid: undefined, c: [.77, .31, .18], text: 'Please wait here', tags: 'a frame notice floor'}, b => { for (const s of [1, -1]) b.at(0, 0, s * .22, s > 0 ? 0 : PI, -.22, 0, () => { b.b(0, .04, 0, .6, .95, .025, WHITE); b.tag(0, .5, .016, .54, .86, {p: -.22}); }); });
add('hoarding', 'Board on posts', S, {...SIGN, on: 'floor', solid: undefined, c: [.16, .40, .42], text: 'XIELIT Agartala', tags: 'banner campus outdoor flex'}, b => { for (const s of [-1, 1]) b.up(s * 1.3, -.05, .045, 0, 2.6, STEEL); b.b(0, 1.2, 0, 3, 1.4, .05, C(.8)); for (const r of [0, PI]) b.tag(0, 1.9, r ? -.027 : .027, 2.92, 1.32, {r}); });
add('signpost', 'Signpost', S, {...SIGN, on: 'floor', solid: [-.05, -.05, .05, .05, 0, 2.4], seen: 'Post', c: [.16, .40, .42], text: 'Academic Building', arrows: true, o: {arrow: 'right'}, tags: 'direction outdoor way'}, b => { b.up(0, 0, .04, 0, 2.4, STEEL); b.b(0, 1.95, .05, 1.5, .3, .025, C(.8)); b.b(0, 1.95, -.05, 1.5, .3, .025, C(.8)); b.tag(0, 2.1, .064, 1.46, .27); b.tag(0, 2.1, -.064, 1.46, .27, {r: PI, mirror: true}); });
add('mapboard', 'Map board', S, {on: 'floor', solid: undefined, c: [.62, .30, .20], image: true, tags: 'plan you are here picture'}, b => { for (const s of [-1, 1]) b.up(s * .8, 0, .05, 0, 2.1, C()); b.b(0, .85, 0, 1.6, 1.1, .05, C(.8)); b.tag(0, 1.4, .028, 1.5, 1, {always: true}); });
add('tracing', 'Plan to trace', S, {c: WHITE, solid: 0, image: true, plan: true, tags: 'floor plan satellite map picture drawing ground'}, b => b.at(0, .03, 0, 0, -PI / 2, 0, () => b.tag(0, 0, 0, 20, 14, {always: true})));
add('logobanner', 'Tall banner of an event, with logos', S, {on: 'floor', solid: [-.48, -.12, .48, .12, 0, 2], c: [.12, .36, .62], tags: 'standee stand sponsors job fair'}, b => {
  const GREEN = [.16, .55, .34], INK = [.20, .24, .30]; b.b(0, 0, 0, .96, .07, .22, STEEL); b.b(0, .07, 0, .92, 1.95, .02, [.95, .95, .93]); const z = .0125, at = (x, y, w, h, c, d = 0) => b.b(x, y, z + d, w, h, .003, c);
  for (let i = 0; i < 6; i++) { const k = i / 5, c = [0, 1, 2].map(j => GREEN[j] * (1 - k) + [.12, .36, .62][j] * k); at(-.383 + i * .1533, 1.58, .1535, .44, c); at(-.383 + i * .1533, .07, .1535, .17, c); } at(0, 1.86, .74, .11, [.96, .96, .94], .002); for (const [x, c] of [[-.26, INK], [-.08, [.20, .48, .66]], [.10, [.74, .30, .22]], [.27, INK]]) at(x, 1.89, .09, .05, c, .004); at(0, 1.74, .50, .030, [.82, .88, .40], .002); at(0, 1.64, .66, .055, [.96, .96, .94], .002); at(0, .13, .4, .03, [.96, .96, .94], .002);
  for (let r = 0; r < 4; r++) for (let q = 0; q < 3; q++) { const x = -.30 + q * .30, y = .32 + r * .315, c = [[.20, .22, .26], [.93, .77, .22], [.82, .30, .20], [.24, .44, .66], [.36, .56, .40], [.74, .24, .26]][(r * 5 + q * 2) % 6]; if ((r + q) % 3) at(x, y + .07, .19, .075, c); else b.rod([x, y + .11, z], [x, y + .11, z + .004], .062, c, .062, 14); at(x, y, .16, .014, [.62, .65, .66]); } for (const y of [.265, .58, .895, 1.21, 1.525]) at(0, y, .90, .004, [.80, .82, .82]); for (const x of [-.15, .15]) at(x, .265, .004, 1.262, [.80, .82, .82]);
});
add('liftsheet', 'Blue notice beside a lift', S, {...SIGN, y: 1.0, c: '#2f86c4', ink: '#eef5f8', text: 'LIFT', tags: 'elevator instructions'}, b => { b.b(0, 0, .006, .30, .86, .010, C()); b.tag(0, .66, .0125, .24, .14); for (let i = 0; i < 6; i++) b.b(-.02 + (i % 2) * .008, .56 - i * .085, .0125, .20 - (i % 3) * .03, .016, .002, [.80, .90, .95]); });
add('smoking', 'Warning sign', S, {...SIGN, y: 1.5, c: YEL, ink: '#1c1a14', text: 'CAUTION\nWet floor', tags: 'danger no smoking'}, b => b.tag(0, .16, .012, .34, .32));
add('tag3d', 'Letters on a wall', S, {...SIGN, y: 2.2, c: [.77, .31, .18], ink: null, text: 'XIELIT', tags: 'text words building name'}, b => b.tag(0, .3, .055, 12, .6, {fit: true, bare: true, raised: .045}));
add('wallpaint', 'Painted wall writing', S, {...SIGN, y: 1.15, c: [.56, .20, .15], ink: null, text: 'PARKING', tags: 'graffiti stencil wall text'}, b => b.tag(0, .25, .012, 4.5, .5, {fit: true, bare: true, graffiti: true}));

// ---- Vehicles ----
const V = 'Vehicles';
const NUM = {text: 'TR 01 AB 1234', words: 'Number plate'}, num = (b, y, v, w = .5, r = 0, x = 0) => b.tag(x, y, v, w, w * .24, {r, ink: '#111', ground: '#f7f5ee', plain: true});
const car = (b, L, W, H, {hood = .9, boot = .4, belt = .82, R = .31, van = false, cabin = C()} = {}) => {
  const c = L / 2; b.prism([[-c + .05, .28], [c - .05, .28], [c, .5], [c - .06, belt - .1], [c - hood, belt], [-c + .1, belt], [-c, .55]], -W / 2, W / 2, C());
  const g0 = -c + (van ? .12 : boot * .5), g1 = c - hood + (van ? .3 : .12), m = (g0 + g1) / 2, d = g1 - g0, top = H - belt; b.taper(0, belt, m, W - .06, d, W - .32, d - (van ? .5 : 1.1), top - .04, [.13, .20, .24], van ? -.1 : -.08); b.taper(0, H - .05, m + (van ? -.1 : -.08), W - .3, d - (van ? .46 : 1.06), W - .36, d - (van ? .6 : 1.2), .06, cabin);
  for (const s of [-1, 1]) { for (const v of [-c + L * .2, c - L * .19]) wheel(b, s * (W / 2 - .09), v, R, .1); b.b(s * (W / 2 - .22), .58, c - .03, .26, .11, .06, [1, .97, .86], 5); b.b(s * (W / 2 - .2), .62, -c + .03, .24, .1, .06, RED); b.b(s * (W / 2 + .07), belt + .02, c - hood - .12, .14, .1, .08, C(.8)); b.b(s * (W / 2 + .003), .5, 0, .01, .03, L * .5, C(.75)); for (const v of [m - .1]) b.b(s * (W / 2 - .1), belt, v, .05, top - .1, .09, C(.9)); }
  b.b(0, .3, c - .01, W * .84, .16, .08, DARK); b.b(0, .3, -c + .01, W * .84, .16, .08, DARK); num(b, .40, c + .035); num(b, .5, -c - .01, .5, PI);
};
add('car', 'Car', V, {...NUM, c: [.72, .22, .18], seen: 'Car', tags: 'hatchback auto'}, b => car(b, 3.7, 1.62, 1.48));
add('sedan', 'Car, long', V, {...NUM, c: [.78, .80, .80], seen: 'Car', tags: 'sedan'}, b => car(b, 4.4, 1.7, 1.44, {hood: 1.05, boot: 1.5}));
add('suv', 'Car, tall', V, {...NUM, c: [.18, .26, .30], seen: 'Car', tags: 'suv jeep'}, b => { car(b, 4.2, 1.78, 1.75, {hood: 1, belt: 1, R: .37, van: true}); for (const s of [-1, 1]) b.b(s * .6, 1.76, -.35, .04, .05, 1.7, STEEL); });
add('jeep', 'White official jeep', V, {...NUM, c: [.94, .93, .90], seen: 'Car', tags: 'jeep gypsy official duty xielit'}, b => {
  const L = 3.76, W = 1.54, c = L / 2, W2 = W / 2, G = [.13, .20, .24];
  // Lower boxy body + flat bonnet (Gypsy King silhouette)
  b.prism([[-c + .04, .46], [c - .04, .46], [c, .56], [c - .04, .96], [.58, 1.08], [-c + .04, 1.08], [-c, .92]], -W2, W2, C());
  b.b(0, 1.00, 1.18, 1.08, .085, 1.12, C(1.02)); // slight raised hood center panel
  // Chassis underside, rocker trim & black steel bumpers
  b.b(0, .38, 0, W - .20, .12, L - .26, BLACK);
  for (const s of [-1, 1]) {
    b.b(s * (W2 + .005), .42, .03, .02, .07, L - .36, BLACK);
    for (const v of [-1.12, 1.18]) {
      wheel(b, s * (W2 - .10), v, .36, .11);
      b.b(s * (W2 + .018), .74, v, .05, .07, .64, C(.96)); // fender flare top arch
      for (const dv of [-.34, .34]) b.b(s * (W2 + .018), .52, v + dv, .05, .24, .06, C(.96));
    }
    b.b(s * (W2 - .08), .34, -1.52, .04, .22, .22, BLACK); // rear mudflaps
  }
  b.b(0, .38, c + .01, W + .08, .16, .15, DARK); // front bumper
  b.b(0, .38, -c - .01, W + .06, .16, .14, DARK); // rear bumper
  for (const s of [-1, 1]) b.b(s * (W2 - .22), .43, c + .085, .17, .075, .02, [.92, .48, .12]); // bumper indicators
  // Black recessed grille, round headlights (off/parked), rear tail lamps & side markers
  b.b(0, .56, c - .03, W - .24, .32, .05, DARK);
  for (const y of [.64, .72, .80]) b.b(0, y, c - .002, W - .64, .022, .012, [.08, .09, .10]);
  for (const s of [-1, 1]) {
    b.rod([s * .52, .72, c - .02], [s * .52, .72, c + .012], .115, STEEL, .115, 12);
    b.rod([s * .52, .72, c + .005], [s * .52, .72, c + .02], .092, [.84, .86, .88], .092, 12);
    b.b(s * (W2 + .01), .82, 1.38, .016, .06, .08, [.88, .44, .12]); // side repeater
    b.b(s * (W2 - .18), .60, -c - .015, .18, .10, .035, RED); // rear tail lamps
  }
  // Upper hardtop cabin shell (stepped fiberglass roof rising smoothly behind front windshield)
  b.prism([[.58, 1.08], [.34, 1.66], [-.12, 1.84], [-1.76, 1.84], [-1.86, 1.08]], -W2 + .04, W2 - .04, C());
  b.b(0, 1.66, .34, W - .08, .055, .10, C(1.02)); // windshield top brow
  // Raked front windshield glass, wipers & official duty banner across top
  b.at(0, 1.37, .46, 0, -.392, 0, () => {
    b.b(0, -.25, .018, W - .24, .50, .02, G);
    for (const sx of [-.26, .22]) b.rod([sx, -.22, .036], [sx + .28, -.16, .036], .009, BLACK, .009, 5);
  });
  b.tag(0, 1.565, .40, 1.18, .125, {p: -.392, text: 'XIELIT Official Duty', ground: '#f4f1e8', ink: '#a81f18', plain: true});
  // Side windows (front door window + large trapezoidal rear side window), door handles & wing mirrors
  for (const s of [-1, 1]) {
    b.b(s * (W2 - .032), 1.10, .02, .02, .50, .54, G); // front door window
    b.prism([[-.62, 1.12], [-.62, 1.64], [-1.62, 1.64], [-1.72, 1.12]], s * (W2 - .045), s * (W2 - .025), G); // rear side window
    b.b(s * (W2 + .005), .96, -.20, .022, .04, .11, BLACK); // door handle
    b.rod([s * W2, 1.08, .38], [s * (W2 + .08), 1.11, .34], .014, BLACK, .014, 5);
    b.b(s * (W2 + .095), 1.05, .32, .05, .17, .12, BLACK); // wing mirror
  }
  // Rear tailgate window & spare tyre
  b.b(0, 1.14, -1.845, W - .42, .48, .025, G);
  b.ring(0, .92, -1.91, .28, .085, TYRE, 'z');
  b.rod([0, .92, -1.86], [0, .92, -1.97], .18, STEEL, .18, 10);
  // Front & rear number plates
  num(b, .46, c + .09); num(b, .48, -c - .09, .5, PI);
});
add('van', 'Van', V, {...NUM, c: [.92, .91, .87], seen: 'Car', tags: 'omni minibus ambulance'}, b => car(b, 4.1, 1.66, 1.95, {hood: .45, belt: 1.02, van: true}));
add('bus', 'Bus', V, {...NUM, c: [.93, .74, .26], seen: 'Bus', tags: 'college'}, b => { const L = 8.6, W = 2.35; b.b(0, .4, 0, W, 2.3, L, C()); b.b(0, 1.35, 0, W + .02, .85, L - 1, [.14, .22, .26]); b.b(0, 1.25, L / 2, W - .2, 1.05, .03, [.14, .22, .26]); b.b(0, 1.45, -L / 2, W - .5, .75, .03, [.14, .22, .26]); for (let i = 0; i < 7; i++) b.b(0, 1.35, -3.6 + i * 1.18, W + .035, .85, .09, C()); b.b(0, 2.7, 0, W - .2, .08, L - .3, C(.9)); b.b(0, 1.06, 0, W + .03, .1, L + .01, RED); for (const s of [-1, 1]) { for (const v of [-2.6, 2.8]) wheel(b, s * (W / 2 - .13), v, .46, .14); b.b(s * .9, .66, L / 2 + .01, .3, .18, .04, [1, .97, .86], 5); b.b(s * 1, .8, -L / 2 - .01, .2, .25, .04, RED); } num(b, .56, L / 2 + .02); num(b, .62, -L / 2 - .02, .5, PI); });
add('truck', 'Small truck', V, {...NUM, c: [.24, .46, .56], seen: 'Truck', tags: 'pickup lorry delivery'}, b => { b.b(0, .5, 1.35, 1.6, .65, 1.3, C()); b.taper(0, 1.15, 1.3, 1.56, 1.15, 1.4, .8, .68, [.13, .20, .24], -.1); b.b(0, 1.82, 1.2, 1.42, .06, .86, C()); b.b(0, .55, -.75, 1.6, .1, 2.7, DARK); for (const s of [-1, 1]) { b.b(s * .78, .65, -.75, .05, .42, 2.7, C(.9)); for (const v of [-1.35, 1.35]) wheel(b, s * .7, v, .31, .1); b.b(s * .6, .7, 2, .22, .13, .04, [1, .97, .86], 5); } for (const v of [.58, -2.08]) b.b(0, .65, v, 1.6, .42, .05, C(.9)); num(b, .56, 2.015); num(b, .56, -2.12, .5, PI); });
add('auto', 'Auto-rickshaw', V, {...NUM, c: [.20, .48, .32], seen: 'Car', tags: 'tuk tuk three wheeler'}, b => { b.prism([[1.25, .35], [1.3, .62], [1.0, 1.05], [.85, 1.05], [.55, .4], [-.2, .35], [-.35, .75], [-1.2, .8], [-1.25, .35]], -.62, .62, C()); b.taper(0, 1.0, .95, 1.1, .1, .9, .08, .62, GLASS.map(q => q * .5), -.2); b.b(0, 1.64, -.2, 1.26, .08, 2.05, YEL); b.b(0, .8, -1.17, 1.24, .86, .06, YEL); for (const s of [-1, 1]) { b.rod([s * .56, 1, .95], [s * .54, 1.64, .72], .025, DARK); b.rod([s * .58, .75, -.35], [s * .58, 1.64, -.35], .025, DARK); wheel(b, s * .56, -.85, .23, .06); } wheel(b, 0, 1.0, .23, .06); b.b(0, .55, -.72, 1.1, .16, .5, DARK); b.b(0, .7, -.98, 1.1, .45, .1, DARK); b.b(0, .55, .3, .5, .14, .34, DARK); b.b(0, .72, 1.23, .16, .13, .06, [1, .97, .86], 5); num(b, .5, 1.31, .34); num(b, .52, -1.27, .4, PI); });
const spokes = (b, v, R) => { b.ring(0, R, v, R - .02, .018, TYRE); for (let i = 0; i < 6; i++) { const a = i * PI / 6; b.rod([0, R + cos(a) * R * .9, v + sin(a) * R * .9], [0, R - cos(a) * R * .9, v - sin(a) * R * .9], .004, STEEL, .004, 4); } };
add('motorbike', 'Motorbike', V, {...NUM, c: [.76, .20, .16], seen: 'Motorbike', tags: 'bike two wheeler'}, b => { for (const v of [-.66, .66]) { b.ring(0, .3, v, .245, .055, TYRE); b.rod([-.03, .3, v], [.03, .3, v], .2, STEEL, .2, 10); } b.b(0, .32, -.02, .24, .3, .42, [.36, .38, .40]); b.rod([.06, .3, .66], [.05, .95, .36], .025, STEEL); b.rod([-.06, .3, .66], [-.05, .95, .36], .025, STEEL); b.prism([[.36, .7], [.38, .9], [.1, .98], [-.12, .84], [-.1, .66]], -.14, .14, C()); b.prism([[-.1, .76], [-.12, .84], [-.7, .92], [-.82, .86], [-.6, .74]], -.12, .12, BLACK); b.prism([[-.45, .62], [-.4, .76], [-.86, .84], [-.8, .7]], -.09, .09, C(.9)); b.rod([-.34, 1.02, .28], [.34, 1.02, .28], .016, BLACK); for (const s of [-1, 1]) { b.rod([s * .22, 1.02, .28], [s * .26, 1.2, .3], .006, BLACK); b.b(s * .27, 1.18, .3, .1, .06, .015, DARK); b.rod([s * .05, .3, -.66], [s * .08, .7, -.4], .018, STEEL); } b.round(0, .9, .45, .09, .09, [1, .96, .84], .06, 5, 8); b.b(0, .56, .66, .1, .03, .4, C()); b.rod([.13, .3, -.1], [.15, .36, -.8], .035, STEEL, .045); b.b(0, .72, -.86, .08, .06, .04, RED); b.rod([-.1, .3, 0], [-.24, .02, .02], .012, DARK); num(b, .62, -.9, .24, PI); num(b, .74, .53, .2); });
add('scooter', 'Scooter', V, {...NUM, c: [.24, .52, .56], seen: 'Motorbike', tags: 'scooty activa two wheeler bike'}, b => { for (const v of [-.56, .58]) { b.ring(0, .22, v, .17, .05, TYRE); b.rod([-.03, .22, v], [.03, .22, v], .13, STEEL, .13, 10); } b.prism([[.5, .42], [.46, .92], [.38, .94], [.3, .34], [-.12, .28], [-.2, .62], [-.72, .74], [-.82, .56], [-.5, .3], [-.12, .2], [.36, .24]], -.17, .17, C()); b.prism([[-.14, .64], [-.16, .74], [-.72, .82], [-.76, .74]], -.14, .14, BLACK); b.rod([-.32, 1.0, .36], [.32, 1.0, .36], .016, BLACK); b.taper(0, .9, .42, .26, .12, .18, .08, .14, C()); b.b(0, .95, .49, .12, .08, .02, [1, .96, .84], 5); b.b(0, .38, .6, .14, .04, .34, C()); for (const s of [-1, 1]) { b.rod([s * .2, 1.02, .36], [s * .25, 1.16, .36], .006, BLACK); b.b(s * .26, 1.15, .36, .09, .06, .015, DARK); } b.b(0, .62, -.79, .16, .06, .04, RED); num(b, .48, -.84, .24, PI); num(b, .66, .52, .2); });
add('bicycle', 'Bicycle', V, {c: [.18, .42, .50], seen: 'Bicycle', tags: 'cycle bike'}, b => { spokes(b, -.52, .33); spokes(b, .52, .33); const r = (a, c, k = .016, q = C()) => b.rod([0, ...a], [0, ...c], k, q, k, 6); r([.33, .52], [.86, .36]); r([.82, .37], [.80, -.14]); r([.72, .38], [.3, -.06]); r([.3, -.06], [.9, -.18]); r([.33, -.52], [.3, -.06]); r([.33, -.52], [.8, -.14]); r([.86, .36], [1.0, .32], .012, STEEL); b.rod([-.27, 1.0, .3], [.27, 1.0, .3], .012, STEEL); for (const s of [-1, 1]) { b.rod([s * .27, 1, .3], [s * .27, .99, .2], .016, BLACK); b.b(s * .1, .28 - s * .12, -.06 + s * .1, .09, .02, .06, BLACK); } b.taper(0, .9, -.2, .14, .24, .1, .2, .05, BLACK); b.rod([-.02, .3, -.06], [.02, .3, -.06], .09, DARK, .09, 10); });
add('cyclestand', 'Bicycle stand', V, {c: STEEL, tags: 'parking'}, b => { for (let i = 0; i < 6; i++) { const x = -1.25 + i * .5; for (const v of [-.2, .2]) b.rod([x, 0, v], [x, .55, v], .016, C(), .016, 6); b.rod([x, .55, -.2], [x, .55, .2], .016, C(), .016, 6); } b.b(0, .02, -.2, 2.7, .03, .03, C(.8)); b.b(0, .02, .2, 2.7, .03, .03, C(.8)); });
add('wheelchair', 'Wheelchair', V, {c: [.18, .30, .42], tags: 'access disabled'}, b => { for (const s of [-1, 1]) { b.ring(s * .3, .3, -.08, .28, .016, TYRE); for (let i = 0; i < 4; i++) { const a = i * PI / 4; b.rod([s * .3, .3 + cos(a) * .27, -.08 + sin(a) * .27], [s * .3, .3 - cos(a) * .27, -.08 - sin(a) * .27], .004, STEEL, .004, 4); } b.ring(s * .24, .09, .34, .07, .018, TYRE); b.rod([s * .23, .48, -.24], [s * .23, .95, -.32], .014, STEEL); b.rod([s * .23, .95, -.32], [s * .23, .95, -.42], .016, BLACK); b.b(s * .24, .68, -.02, .05, .03, .34, BLACK); b.rod([s * .22, .46, .2], [s * .18, .1, .46], .012, STEEL); b.b(s * .1, .09, .48, .14, .015, .14, DARK); } b.b(0, .46, -.02, .44, .05, .44, C()); b.at(0, .5, -.25, 0, -.15, 0, () => b.b(0, 0, 0, .44, .42, .03, C())); });

// ---- Outdoors ----
const O = 'Outdoors';
add('maingate', 'Main gate with a name', O, {c: BRICK, text: 'XIELIT Agartala', words: 'Name over the gate', ink: '#fff1d6', opts: {closed: 'Closed'}, solid: 0, tags: 'entrance campus arch'}, (b, o) => { for (const s of [-1, 1]) { b.b(s * 3.6, 0, 0, 1, 3.4, 1, C()); b.b(s * 3.6, 3.4, 0, 1.1, .12, 1.1, PAPER); b.stop(s * 3.6 - .5, -.5, s * 3.6 + .5, .5, 0, 3.4); } b.b(0, 3.4, 0, 8, .95, .5, C(.9)); for (const r of [0, PI]) b.tag(0, 3.87, r ? -.26 : .26, 6.8, .8, {r}); for (const s of [-1, 1]) b.at(s * 3.08, 0, 0, o.closed ? 0 : s * 1.45, 0, 0, () => { for (const y of [.15, 1.9]) b.b(-s * 1.52, y, 0, 3, .07, .05, DARK); for (let i = 0; i <= 14; i++) b.rod([-s * (.03 + i * .213), .15, 0], [-s * (.03 + i * .213), 2.05, 0], .014, DARK, .014, 5); }); if (o.closed) b.stop(-3.1, -.05, 3.1, .05, 0, 2); });
add('gate', 'Iron gate', O, {c: DARK, opts: {open: 'Stands open'}, solid: 0, tags: 'metal bars'}, (b, o) => { for (const s of [-1, 1]) { b.b(s * 1.45, 0, 0, .28, 1.9, .28, BRICK); b.b(s * 1.45, 1.9, 0, .34, .08, .34, PAPER); b.stop(s * 1.45 - .15, -.15, s * 1.45 + .15, .15, 0, 2); b.at(s * 1.3, 0, 0, o.open ? s * 1.4 : 0, 0, 0, () => { for (const y of [.12, .85, 1.5]) b.b(-s * .64, y, 0, 1.27, .05, .04, C()); for (let i = 0; i <= 8; i++) b.rod([-s * (.03 + i * .154), .1, 0], [-s * (.03 + i * .154), 1.66, 0], .011, C(), .011, 5); }); } if (!o.open) b.stop(-1.3, -.04, 1.3, .04, 0, 1.6); });
add('slidegate', 'Sliding gate', O, {c: [.20, .36, .42], opts: {open: 'Stands open'}, solid: 0, tags: 'metal road'}, (b, o) => { const x = o.open ? 4 : 0; for (const y of [.12, 1.5]) b.b(x, y, 0, 4.4, .08, .06, C()); for (let i = 0; i < 11; i++) b.b(x - 2.15 + i * .43, .12, 0, .28, 1.4, .025, C(i % 2 ? 1 : 1.2)); b.b(1.8, 0, 0, 8.4, .03, .08, STEEL); b.stop(x - 2.2, -.05, x + 2.2, .05, 0, 1.6); });
add('barrier', 'Boom barrier', O, {c: YEL, opts: {open: 'Raised'}, solid: 0, tags: 'road parking toll'}, (b, o) => { b.b(-2, 0, 0, .34, 1.05, .34, C()); b.stop(-2.2, -.2, -1.8, .2, 0, 1.05); b.at(-2, .92, .2, 0, 0, o.open ? 1.3 : 0, () => { for (let i = 0; i < 8; i++) b.b(.3 + i * .5, 0, 0, .5, .1, .05, i % 2 ? RED : WHITE); }); if (!o.open) { b.b(2.1, 0, .2, .08, .9, .12, DARK); b.stop(-2, .15, 2.1, .25, .5, 1.1); } });
add('booth', 'Guard booth', O, {c: [.90, .86, .76], text: 'Security', words: 'Name', tags: 'watchman cabin'}, b => { b.b(0, 0, 0, 1.7, .95, 1.7, C()); for (const x of [-1, 1]) for (const v of [-1, 1]) b.b(x * .8, .95, v * .8, .1, 1.15, .1, C()); b.part('glass').box(-.78, -.78, .78, .78, .95, 2.1, GLASS, 15); b.b(0, 2.1, 0, 2.1, .12, 2.1, BRICK); b.tag(0, 2.32, .9, 1.4, .24, {fit: true, thick: true}); });
/** Leaves of one sort all round something, dark behind them. */
const leafy = (b, x, y, v, r, h, k, tile, many, size, i) => { let n = 1 + abs(round(i * 977)) % 9973; const luck = () => (n = n * 16807 % 2147483647) / 2147483647; for (let q = 0; q < 4; q++) luck(); b.ball(x, y, v, r * .74, h * .74, C(k * .45), .1, i); Leaves.mass(b, x, y, v, r * .95, h * .95, tile, C(k * 1.25), Leaves.few ? round(many * .6) : many, size, luck); };
const crown = (b, x, y, v, r, h, k, i) => leafy(b, x, y, v, r, h, k, i & 1 ? 1 : 0, max(9, round(13 * r * r + 5)), min(1.5, .45 + r * .62), i);
add('tree', 'Tree', O, {c: [.18, .42, .35], seen: 'Post', solid: [-.22, -.22, .22, .22, 0, 2], tags: 'plant green'}, b => { b.up(0, 0, .19, 0, 2.1, BARK, .13, 6); crown(b, 0, 2.9, 0, 1.5, 1.2, .92, 1); crown(b, .7, 2.5, .4, .95, .8, .82, 2); crown(b, -.5, 3.6, -.3, .9, .8, 1.14, 3); });
add('tree2', 'Tree, tall', O, {c: [.15, .38, .30], seen: 'Post', solid: [-.2, -.2, .2, .2, 0, 2], tags: 'ashoka polyalthia pine plant'}, b => { b.up(0, 0, .14, 0, 1.4, BARK, .11, 6); for (let i = 0; i < 4; i++) b.up(0, 0, .95 - i * .17, 1 + i * 1.15, 2.7 + i * 1.15, C(.86 + i * .08), .12, 8); });
add('flametree', 'Flame tree', O, {c: [.90, .32, .20], seen: 'Post', solid: [-.22, -.22, .22, .22, 0, 2], tags: 'gulmohar red flower'}, b => { b.up(0, 0, .19, 0, 2.3, BARK, .13, 6); b.rod([0, 1.6, 0], [.8, 2.6, .4], .09, BARK, .05, 5); crown(b, 0, 2.75, 0, 1.9, .62, .9, 4); crown(b, .9, 3.05, .5, 1.2, .5, 1.08, 5); crown(b, -.7, 3.3, -.4, 1.1, .5, 1.12, 6); });
add('palm', 'Palm', O, {c: [.20, .44, .34], seen: 'Post', solid: [-.2, -.2, .2, .2, 0, 2], tags: 'coconut betel tree'}, b => { let p = [0, 0, 0]; for (let k = 1; k <= 5; k++) { const q = [.5 * (k / 5) ** 2, 1.1 * k, .2 * (k / 5) ** 2]; b.rod(p, q, .17 - .015 * k, BARK, .155 - .015 * k, 6); p = q; } for (let k = 0; k < 9; k++) { const a = k * 2 * PI / 9 + .2, s = sin(a), c = cos(a), o = (d, y, w) => [p[0] + s * d + c * w, p[1] + y, p[2] + c * d - s * w], u = [p[0], -99, p[2]], e = C(k % 2 ? 1 : .84); b.tri(o(0, 0, 0), o(1.2, .42, -.3), o(1.2, .42, .3), e, u); b.tri(o(1.2, .42, -.3), o(1.2, .42, .3), o(2.4, -.6, 0), e, u); } });
add('banana', 'Banana plant', O, {c: [.30, .56, .30], seen: 'Plant', solid: [-.15, -.15, .15, .15, 0, 2], tags: 'tree'}, b => { b.up(0, 0, .11, 0, 1.7, [.55, .60, .36], .07, 7); for (let k = 0; k < 7; k++) { const a = k * 2 * PI / 7, s = sin(a), c = cos(a), o = (d, y, w) => [s * d + c * w, 1.65 + y, c * d - s * w], u = [0, -99, 0], e = C(k % 2 ? 1 : .86); b.tri(o(0, 0, 0), o(.8, .75, -.26), o(.8, .75, .26), e, u); b.tri(o(.8, .75, -.26), o(.8, .75, .26), o(1.7, .2, 0), e, u); } });
add('bush', 'Bush', O, {c: [.20, .44, .34], seen: 'Plant', tags: 'plant shrub'}, (b, o) => { if (o?.v) { const l = chance(o.v * 7907 + 5), r = (p, q) => p + (q - p) * l(), n = 2 + l() * 4 | 0; for (let i = 0; i < n; i++) { const k = r(.22, .62) * (i ? .85 : 1); crown(b, i ? r(-.6, .6) : 0, k * .7, i ? r(-.5, .5) : 0, k, k * r(.65, 1.1), r(.8, 1.12), 1 + (l() * 40 | 0)); } return; } crown(b, 0, .4, 0, .6, .5, 1, 1); crown(b, .4, .3, .2, .4, .34, .86, 2); });
add('hedge', 'Hedge', O, {c: [.18, .40, .30], tags: 'plant fence green'}, b => { for (let i = 0; i < 5; i++) b.taper(-.8 + i * .4, 0, 0, .44, .6, .38, .48, .86 + (i % 2) * .06, C(i % 2 ? 1 : .9)); });
add('flowers', 'Flower bed', O, {c: [.90, .36, .30], solid: 0, tags: 'garden plant'}, b => { b.b(0, 0, 0, 1.6, .12, .6, [.36, .26, .20]); let n = 9; const luck = () => (n = n * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 26; i++) { const x = -.72 + 1.44 * luck(), v = -.24 + .48 * luck(), h = .22 + .16 * luck(); b.rod([x, .1, v], [x, h, v], .008, LEAF, .008, 4); b.ball(x, h + .03, v, .05, .04, C(.8 + .4 * luck()), 0, i); } });
add('pot', 'Plant in a pot', O, {c: [.72, .36, .24], seen: 'Plant', back: true, tags: 'flower indoor'}, b => { b.up(0, 0, .13, 0, .32, C(), .19, 12); b.up(0, 0, .17, .31, .325, [.28, .20, .16], .17, 12); for (let k = 0; k < 9; k++) { const a = k * 2.4, s = sin(a), c = cos(a), r = .2 + .03 * (k % 4), o = (d, y, w) => [s * d + c * w, .32 + y, c * d - s * w], h = .4 + .06 * (k % 5); b.tri(o(0, 0, 0), o(r, h, -.07), o(r, h, .07), LEAF.map(q => q * (.8 + .1 * (k % 5))), [0, -9, 0]); b.tri(o(r, h, -.07), o(r, h, .07), o(r * 2, h * .8, 0), LEAF.map(q => q * (.9 + .1 * (k % 5))), [0, -9, 0]); } });
add('parkbench', 'Garden bench', O, {c: CEMENT, seen: 'Bench', tags: 'seat stone'}, b => { b.b(0, .38, 0, 1.6, .08, .42, C()); for (const s of [-1, 1]) b.b(s * .6, 0, 0, .16, .38, .36, C(.85)); });
add('lawnbench', 'Lawn bench', O, {c: [.33, .47, .40], seen: 'Bench', back: true, tags: 'seat garden park wood iron'}, b => {
  const IRON = [.13, .14, .15]; for (const v of [-.17, -.055, .06, .175]) b.b(0, .425, v, 1.62, .035, .095, C(v > .1 ? 1.08 : 1)); // four boards to sit on, three to lean on, paint gone thin at the front
  for (const [y, d] of [[.60, -.262], [.735, -.288], [.87, -.314]]) b.at(0, y, d, 0, -.19, 0, () => b.b(0, 0, 0, 1.62, .095, .03, C(y > .8 ? 1.08 : .96)));
  for (const s of [-1, 1]) { const x = s * .68; b.rod([x, 0, .24], [x, .42, .2], .026, IRON, .022, 6); b.rod([x, 0, -.27], [x, .42, -.2], .026, IRON, .022, 6); b.rod([x, .41, .23], [x, .41, -.24], .02, IRON, .02, 6); b.rod([x, .42, -.215], [x, .95, -.335], .024, IRON, .018, 6); b.rod([x, .42, .21], [x, .64, .22], .018, IRON, .018, 6); b.rod([x, .645, .25], [x, .645, -.25], .022, IRON, .018, 6); for (const v of [.24, -.27]) b.b(x, 0, v, .11, .03, .09, IRON); }
});
add('bin', 'Dustbin', O, {c: [.20, .48, .34], tags: 'waste trash garbage'}, b => {
  const N = 14, P = (r, y, i) => { const a = i / N * PI * 2; return [cos(a) * r, y, sin(a) * r]; };
  for (let i = 0; i < N; i++) {
    const j = (i + 1) % N, am = (i + .5) / N * PI * 2;
    // Outer tapered shell & wider rolled rim lip
    b.face([P(.17, 0, i), P(.17, 0, j), P(.21, .59, j), P(.21, .59, i)], C(), [0, .30, 0]);
    b.face([P(.222, .59, i), P(.222, .59, j), P(.222, .65, j), P(.222, .65, i)], C(.82), [0, .62, 0]);
    // Open annular rim lip (under-step + flat top)
    b.face([P(.21, .59, i), P(.21, .59, j), P(.222, .59, j), P(.222, .59, i)], C(.74), [0, 1, 0]);
    b.face([P(.192, .65, i), P(.192, .65, j), P(.222, .65, j), P(.222, .65, i)], C(.82), [0, 0, 0]);
    // Dark hollow inner cavity wall (normals facing inward)
    b.face([P(.152, .04, j), P(.152, .04, i), P(.192, .65, i), P(.192, .65, j)], C(.34), [cos(am) * 2, .34, sin(am) * 2]);
  }
  // Inner bottom floor & outer base disc
  b.face(Array.from({length: N}, (_, i) => P(.152, .04, i)), C(.22), [0, -1, 0]);
  b.face(Array.from({length: N}, (_, i) => P(.17, 0, i)), C(.55), [0, 1, 0]);
  b.stop(-.22, -.22, .22, .22, 0, .65);
});
add('bins', 'Two dustbins', O, {c: [.20, .48, .34], tags: 'waste trash dry wet'}, b => { for (const [x, c] of [[-.32, C()], [.32, [.22, .38, .62]]]) { b.taper(x, .05, 0, .42, .42, .5, .5, .75, c); b.b(x, .8, 0, .54, .06, .54, DARK); } });
add('flagpole', 'Flag pole', O, {c: [.95, .58, .22], solid: [-.7, -.7, .7, .7, 0, .5], tags: 'india tricolour'}, b => { b.b(0, 0, 0, 1.4, .18, 1.4, CEMENT); b.b(0, .18, 0, .9, .18, .9, CEMENT); b.up(0, 0, .045, .36, 7, STEEL, .03, 8); b.round(0, 7.05, 0, .07, .07, GOLD, .07, 4, 8); for (const [i, c] of [[2, C()], [1, WHITE], [0, [.12, .48, .24]]]) b.b(.68, 5.86 + i * .33, 0, 1.3, .33, .015, c); b.rod([.68, 6.35, -.012], [.68, 6.35, .012], .13, [.12, .20, .50], .13, 12); });
add('statue', 'Statue', O, {c: [.46, .42, .34], tags: 'bust monument'}, b => { b.b(0, 0, 0, 1, .2, 1, CEMENT); b.b(0, .2, 0, .66, 1.1, .66, CEMENT); b.taper(0, 1.3, 0, .5, .3, .34, .24, .34, C()); b.up(0, 0, .07, 1.62, 1.74, C()); b.round(0, 1.86, .01, .13, .17, C(1.1), .14); });
add('fountain', 'Fountain', O, {c: CEMENT, tags: 'water pond'}, b => { b.up(0, 0, 1.4, 0, .42, C(), 1.4, 20); b.up(0, 0, 1.24, .42, .425, [.30, .58, .64], 1.24, 20, 18); b.up(0, 0, .1, .4, 1.1, C(.9)); b.up(0, 0, .2, 1.05, 1.2, C(), .55, 14); b.up(0, 0, .48, 1.2, 1.205, [.30, .58, .64], .48, 14, 18); });
add('tank', 'Water tank', O, {c: [.14, .16, .18], tags: 'sintex roof'}, b => { b.up(0, 0, .6, 0, 1.1, C(), .6, 16); for (let i = 1; i < 5; i++) b.up(0, 0, .625, i * .22 - .02, i * .22 + .02, C(1.3), .625, 16); b.up(0, 0, .6, 1.1, 1.3, C(1.1), .24, 16); b.up(0, 0, .2, 1.3, 1.36, C(1.4), .2, 12); });
add('generator', 'Generator', O, {c: [.86, .66, .22], tags: 'power diesel'}, b => { b.b(0, .1, 0, 2.4, 1.3, 1, C()); b.b(0, 0, 0, 2.5, .1, 1.1, DARK); for (let i = 0; i < 6; i++) b.b(.6, .5 + i * .1, .505, .8, .05, .015, DARK); b.up(-.8, 0, .05, 1.4, 1.8, DARK); });
add('transformer', 'Transformer', O, {c: [.40, .48, .48], tags: 'electric power danger'}, b => { b.b(0, .3, 0, 1.2, 1.2, .8, C()); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) b.b(-.45 + i * .18, .4, s * .5, .04, .95, .22, C(.85)); for (let i = 0; i < 3; i++) { b.up(-.3 + i * .3, 0, .05, 1.5, 1.85, BRICK, .03); b.up(-.3 + i * .3, 0, .08, 1.6, 1.63, BRICK); } b.b(0, 0, 0, 1.4, .3, 1.1, CEMENT); });
add('pole', 'Electric pole', O, {c: CEMENT, seen: 'Post', solid: [-.13, -.13, .13, .13, 0, 6], tags: 'wire'}, b => { b.up(0, 0, .13, 0, 7, C(), .09, 8); b.b(0, 6.4, 0, 1.6, .09, .09, DARK); for (const x of [-.7, 0, .7]) b.up(x, 0, .035, 6.49, 6.62, WHITE); });
add('bollard', 'Bollard', O, {c: YEL, seen: 'Post', tags: 'post road'}, b => { b.up(0, 0, .07, 0, .85, C(), .07, 10); b.up(0, 0, .073, .55, .68, BLACK, .073, 10); b.round(0, .85, 0, .07, .05, C()); });
add('cone', 'Traffic cone', O, {c: [.93, .42, .16], tags: 'road work'}, b => { b.b(0, 0, 0, .36, .03, .36, C(.8)); b.up(0, 0, .13, .03, .6, C(), .03, 12); b.up(0, 0, .098, .26, .38, WHITE, .08, 12); });
add('barricade', 'Barricade', O, {c: [.84, .22, .16], tags: 'closed road police block'}, b => { for (const s of [-1, 1]) { b.rod([s * .85, 0, -.3], [s * .85, 1.05, 0], .025, STEEL); b.rod([s * .85, 0, .3], [s * .85, 1.05, 0], .025, STEEL); } for (const y of [.45, .82]) for (let i = 0; i < 6; i++) b.b(-.83 + i * .333, y, .02, .333, .18, .04, i % 2 ? C() : WHITE); });
add('bump', 'Speed breaker', O, {c: YEL, solid: 0, tags: 'road hump'}, b => { for (let i = 0; i < 9; i++) b.prism([[-.2, 0], [.2, 0], [.1, .06], [-.1, .06]], -2.2 + i * .489, -2.2 + (i + 1) * .489, i % 2 ? C() : BLACK); });
add('zebra', 'Zebra crossing', O, {c: WHITE, solid: 0, tags: 'road paint'}, b => { for (let i = 0; i < 6; i++) b.b(-1.9 + i * .76, 0, 0, .42, .008, 2.4, C()); });
add('parking', 'Parking bay', O, {c: WHITE, solid: 0, tags: 'paint car lines'}, b => { for (const s of [-1, 1]) b.b(s * 1.2, 0, 0, .1, .008, 4.8, C()); b.b(0, 0, -2.35, 2.4, .008, .1, C()); });
add('manhole', 'Manhole cover', O, {c: DARK, solid: 0, tags: 'drain'}, b => { b.up(0, 0, .34, 0, .01, C(1.3), .34, 16); for (let i = 0; i < 4; i++) b.b(0, .001, -.18 + i * .12, .4, .012, .03, C(.8)); });
add('drain', 'Open drain', O, {c: [.30, .32, .32], solid: 0, tags: 'gutter danger hole'}, b => { b.b(0, 0, 0, 3, .012, .5, C(.4)); for (const s of [-1, 1]) b.b(0, 0, s * .3, 3, .05, .1, CEMENT); });
add('tactile', 'Tactile paving', O, {c: YEL, solid: 0, tags: 'blind guide strip floor'}, b => { b.b(0, 0, 0, .4, .008, 2, C()); for (const x of [-.12, -.04, .04, .12]) for (let i = 0; i < 5; i++) b.b(x, .008, -.8 + i * .4, .03, .006, .34, C(1.12)); });
add('tactiledots', 'Tactile paving, dots', O, {c: YEL, solid: 0, tags: 'blind warning floor'}, b => { b.b(0, 0, 0, .8, .008, .4, C()); for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) b.b(-.35 + i * .1, .008, -.15 + j * .1, .045, .007, .045, C(1.12)); });
add('shrine', 'Small shrine', O, {c: [.90, .54, .26], tags: 'temple mandir'}, b => { b.b(0, 0, 0, 1.6, .3, 1.6, CEMENT); b.b(0, .3, -.1, 1.1, 1.2, 1.1, C()); b.b(0, .45, .46, .5, .8, .02, [.32, .16, .12]); b.taper(0, 1.5, -.1, 1.3, 1.3, .2, .2, 1.1, C(1.05)); b.round(0, 2.68, -.1, .12, .14, GOLD); });

// ---- Toilets and water ----
const W = 'Toilets and water';
add('toilet', 'Toilet seat', W, {c: WHITE, back: true, opts: {posh: 'Executive sensor flush'}, tags: 'wc commode washroom'}, (b, o) => {
  // Pedestal base
  b.taper(0, 0, .02, .22, .30, .28, .36, .22, C(.94));
  // Hollow recessed porcelain bowl (12-segment outer shell + inner sloped cavity + top rim + water pool)
  const S = 12, cx = 0, cz = .10, rxO = .185, rzO = .215, rxI = .135, rzI = .160, rxB = .072, rzB = .088;
  const yLo = .22, yHi = .405, yMid = .225;
  const ring = (rx, rz, y, signN = 1) => Array.from({length: S}, (_, i) => {
    const a = 2 * PI * i / S, ca = cos(a), sa = sin(a);
    return {p: [cx + ca * rx, y, cz + sa * rz], n: [ca * signN, signN < 0 ? .22 : 0, sa * signN]};
  });
  const o0 = ring(rxO * .78, rzO * .78, yLo, 1), o1 = ring(rxO, rzO, yHi, 1);
  const i1 = ring(rxI, rzI, yHi, -1), i0 = ring(rxB, rzB, yMid, -1);
  const norm = v => { const l = hypot(...v) || 1; return v.map(q => q / l); };
  for (let i = 0; i < S; i++) {
    const j = (i + 1) % S;
    for (const q of [o0[i], o0[j], o1[j], o0[i], o1[j], o1[i]]) b.v(q.p, norm(q.n), C());
    for (const q of [i1[i], i0[i], i0[j], i1[i], i0[j], i1[j]]) b.v(q.p, norm(q.n), C(.86));
    b.face([o1[i].p, o1[j].p, i1[j].p, i1[i].p], C(.98), [cx, yHi - .1, cz]);
  }
  b.up(cx, cz, .086, .212, .220, [.62, .78, .86], .086, 12);
  // Animated hinged lid (closed at 0 rad, flips UP & BACK around local X with negative pitch)
  const lid = b.part('lid', [0, .412, -.07]);
  lid.up(0, .17, .175, .002, .024, C(.97), .175, 14);
  lid.b(0, .002, .06, .34, .022, .12, C(.97));
  if (o.posh) {
    // Sleek executive back collar + wall-mounted brushed-chrome dual-flush plate & IR sensor eye
    b.b(0, .22, -.22, .34, .22, .22, C(.96));
    b.b(0, .86, -.32, .24, .17, .024, STEEL);
    b.b(0, .88, -.308, .20, .13, .010, DARK);
    b.b(-.045, .90, -.302, .072, .082, .012, [.82, .85, .88]);
    b.b(.045, .90, -.302, .072, .082, .012, [.82, .85, .88]);
    b.b(0, 1.07, -.32, .065, .042, .018, STEEL);
    b.b(0, 1.078, -.308, .042, .022, .010, [.06, .06, .08]);
  } else {
    // Classic cistern (preserves top at y = .79 for Xavlon handwash bottle on f = 0 Gents) + chrome side flush lever
    b.b(0, .36, -.25, .4, .4, .17, C());
    b.b(0, .76, -.25, .42, .03, .19, C(.92));
    const lev = b.part('lever', [.205, .69, -.21]);
    lev.rod([0, 0, 0], [.028, 0, 0], .011, STEEL, .011, 8);
    lev.rod([.028, 0, 0], [.028, -.004, .072], .009, STEEL, .008, 8);
  }
  b.stop(-.22, -.34, .22, .32, 0, o.posh ? .62 : .80);
});
add('squat', 'Indian toilet', W, {c: WHITE, solid: 0, tags: 'wc squat washroom'}, b => { b.b(0, 0, 0, .5, .03, .64, C()); b.b(0, .005, .02, .16, .028, .42, [.40, .44, .46]); for (const s of [-1, 1]) b.b(s * .18, .03, -.02, .1, .015, .26, C(.88)); });
add('urinal', 'Urinal', W, {on: 'wall', y: .5, c: WHITE, solid: undefined, opts: {posh: 'Executive IR sensor'}, tags: 'men washroom'}, (b, o) => {
  // Hollow recessed porcelain urinal: underside, back panel, side cheeks, front lip, sunken inner basin & drain grate
  b.taper(0, 0, .14, .26, .20, .34, .28, .15, C(.95));
  b.b(0, .15, .04, .36, .63, .05, C(.90));
  for (const s of [-1, 1]) b.b(s * .165, .15, .15, .045, .58, .22, C(.98));
  b.b(0, .15, .26, .36, .14, .05, C());
  b.b(0, .15, .15, .30, .025, .20, C(.84));
  b.up(0, .16, .038, .174, .182, [.28, .30, .32], .038, 10);
  if (o.posh) {
    // Wall-mounted brushed-steel IR sensor plate + dark glass sensor eye + LED bezel
    b.b(0, .86, .016, .15, .15, .022, STEEL);
    b.b(0, .878, .026, .122, .114, .008, [.24, .26, .29]);
    b.b(0, .912, .030, .078, .038, .008, [.05, .05, .07]);
    b.b(0, .966, .030, .024, .016, .008, [.14, .10, .10]);
  } else {
    // Manual chrome flush pipe + weathered push-button valve
    b.rod([0, .78, .06], [0, .96, .05], .016, STEEL);
    b.b(0, .93, .06, .058, .068, .052, [.62, .58, .48]);
    const btn = b.part('btn', [0, .962, .088]);
    btn.rod([0, 0, -.012], [0, 0, .016], .015, [.76, .74, .68], .015, 10);
  }
});
add('basin', 'Wash basin', W, {c: WHITE, back: true, tags: 'sink tap hand washroom'}, b => { b.taper(0, .68, 0, .34, .28, .54, .42, .16, C()); b.b(0, .835, .02, .4, .008, .27, [.72, .78, .80]); b.taper(0, 0, -.06, .2, .18, .14, .14, .7, C(.94)); b.rod([0, .84, -.15], [0, .98, -.15], .012, STEEL); b.rod([0, .98, -.15], [0, .96, -.02], .011, STEEL); });
add('basins', 'Row of wash basins', W, {c: WHITE, back: true, tags: 'sink tap washroom'}, b => { b.b(0, .78, 0, 2.2, .05, .52, [.36, .42, .44]); b.b(0, .1, -.05, 2.1, .68, .36, [.62, .66, .66]); for (const x of [-.7, 0, .7]) { b.up(x, .03, .19, .832, .836, C(), .19, 14); b.up(x, .03, .15, .836, .838, C(.72), .15, 14); b.rod([x, .83, -.2], [x, .98, -.2], .012, STEEL); b.rod([x, .98, -.2], [x, .96, -.06], .011, STEEL); } });
add('mirror', 'Mirror', W, {on: 'wall', y: 1.15, solid: 0, c: STEEL}, b => { b.b(0, 0, .01, .6, .8, .02, C()); b.b(0, .03, .021, .54, .74, .004, [.70, .82, .85]); });
add('stall', 'Toilet cubicle', W, {c: [.52, .64, .66], solid: 0, stall: true, opts: {open: 'Door stands open', dirty: 'Weathered hinges'}, tags: 'washroom stall wall'}, (b, o) => { for (const s of [-1, 1]) { b.b(s * .48, .20, 0, .03, 1.82, 1.5, C()); b.stop(s * .48 - .03, -.75, s * .48 + .03, .75, 0, 2); b.b(s * .4, 0, .73, .14, 2.05, .03, C(.9)); b.stop(s * .48 - .1, .7, s * .48 + .1, .76, 0, 2); } const l = b.part('leaf', [-.33, 0, .73]); l.b(.3225, .23, 0, .645, 1.79, .025, C(1.15)); /* open below, and a thin slit beside it */ const hc = o.dirty ? [.44, .34, .24] : STEEL; l.b(.58, 1.02, .02, .08, .034, .018, hc); l.b(.58, 1.02, -.02, .08, .034, .018, hc); });
add('grime_patch', 'Washroom grime patch', W, {solid: 0, c: [.34, .31, .25], opts: {wet: 'Damp sheen'}, tags: 'dirt stain puddle washroom'}, (b, o) => {
  const c0 = o.wet ? [.32, .36, .35] : C();
  const c1 = o.wet ? [.24, .29, .28] : C(.78);
  b.up(0, 0, .28, .001, .004, c0, .26, 9);
  b.up(.18, .10, .16, .0015, .0045, c1, .14, 8);
  b.up(-.16, -.08, .14, .0015, .004, c1, .12, 7);
});
add('towel_holder', 'Executive towel holder', W, {on: 'wall', y: 1.15, solid: 0, c: STEEL, tags: 'towel dispenser executive washroom'}, b => {
  b.b(0, 0, .05, .28, .04, .10, C());
  b.b(0, -.12, .06, .22, .12, .08, [.95, .94, .90]);
  b.b(0, -.01, .095, .22, .016, .014, GOLD);
});
add('dryer', 'Hand dryer', W, {on: 'wall', y: 1.15, solid: 0, c: WHITE}, b => { b.b(0, 0, .08, .26, .24, .15, C()); b.b(0, -.01, .1, .1, .02, .06, DARK); });
add('soap', 'Soap dispenser', W, {on: 'wall', y: 1.1, solid: 0, c: WHITE}, b => { b.b(0, 0, .05, .1, .2, .1, C()); b.b(0, .03, .101, .05, .1, .004, [.4, .7, .6]); });
add('watercooler', 'Water cooler', W, {c: STEEL, back: true, tags: 'drinking cold'}, b => { b.b(0, 0, 0, .6, 1.2, .5, C()); b.b(0, .82, .2, .54, .03, .2, C(.7)); for (const s of [-1, 1]) { b.rod([s * .14, 1.04, .25], [s * .14, 1.04, .32], .014, DARK); b.rod([s * .14, 1.04, .32], [s * .14, .98, .32], .012, DARK); } b.b(0, .95, .252, .52, .2, .006, C(1.15)); });
add('dispenser', 'Water dispenser', W, {c: WHITE, back: true, tags: 'drinking bottle'}, b => { b.b(0, 0, 0, .32, .95, .32, C()); b.b(0, .62, .162, .24, .22, .006, DARK); b.up(0, 0, .13, 1.0, 1.32, [.52, .74, .84], .13, 14); b.up(0, 0, .05, .94, 1.0, [.52, .74, .84], .11, 14); });
add('purifier', 'Water purifier', W, {on: 'wall', y: 1.15, solid: 0, c: WHITE, tags: 'ro filter drinking'}, b => { b.b(0, 0, .12, .32, .5, .23, C()); b.b(0, .06, .237, .24, .2, .004, [.42, .66, .78]); b.b(0, .02, .25, .03, .04, .04, DARK); });
add('bucket', 'Bucket', W, {c: [.22, .42, .62], tags: 'mop cleaning'}, b => { b.up(0, 0, .12, 0, .28, C(), .16, 12); b.up(0, 0, .14, .275, .285, C(.6), .14, 12); });

// ---- Safety and small things ----
const Z = 'Safety and small things';
add('extinguisher', 'Fire extinguisher', Z, {on: 'wall', y: .75, solid: 0, c: RED, tags: 'safety'}, b => { b.up(0, .1, .075, 0, .42, C(), .075, 12); b.round(0, .42, .1, .075, .05, C()); b.b(0, .46, .1, .04, .07, .04, BLACK); b.rod([.02, .5, .1], [.12, .3, .14], .012, BLACK); b.b(0, .18, .176, .1, .12, .004, PAPER); });
add('hosebox', 'Fire hose box', Z, {on: 'wall', y: .8, solid: 0, c: RED, text: 'FIRE HOSE', words: 'What it says', ink: '#ffffff', tags: 'safety'}, b => { b.b(0, 0, .1, .7, .8, .2, C()); b.b(0, .06, .202, .58, .5, .006, [.30, .40, .44]); b.tag(0, .68, .205, .56, .13); });
add('alarm', 'Fire alarm', Z, {on: 'wall', y: 1.3, solid: 0, c: RED, tags: 'button safety'}, b => { b.b(0, 0, .025, .13, .13, .05, C()); b.b(0, .035, .051, .06, .06, .004, WHITE); });
add('smoke', 'Smoke detector', Z, {on: 'ceiling', solid: 0, c: WHITE}, b => { b.up(0, 0, .05, -.05, 0, C(), .065, 12); b.b(.03, -.053, 0, .012, .006, .012, RED, 5); });
add('firstaid', 'First-aid box', Z, {on: 'wall', y: 1.3, solid: 0, c: WHITE, tags: 'medical'}, b => { b.b(0, 0, .06, .36, .3, .12, C()); b.b(0, .11, .122, .16, .055, .005, RED); b.b(0, .055, .122, .055, .16, .005, RED); });
add('switches', 'Switch board', Z, {on: 'wall', y: 1.2, solid: 0, c: WHITE, tags: 'electric light'}, b => { b.b(0, 0, .015, .24, .13, .03, C()); for (let i = 0; i < 4; i++) b.b(-.08 + i * .053, .04, .032, .03, .05, .012, C(.82)); });
add('clock', 'Clock', Z, {on: 'wall', y: 2, solid: 0, c: DARK, tags: 'time'}, b => { b.rod([0, .16, .005], [0, .16, .04], .16, C(), .16, 18); b.rod([0, .16, .04], [0, .16, .043], .14, PAPER, .14, 18); for (let i = 0; i < 12; i++) { const a = i * PI / 6; b.b(sin(a) * .12, .155 + cos(a) * .12, .045, .012, .012, .004, BLACK); } b.rod([0, .16, .043], [0, .16, .051], .009, BLACK, .009, 8); });
add('debris', 'Dust, plaster and paper on the floor', Z, {c: [.70, .66, .58], solid: 0, tags: 'dirt rubble dust messy old room'}, (b, o) => { const luck = lucky(900 + (o.v || 0) * 37); // fallen from the ceiling and never swept: grit, a few bigger pieces, crumpled and flat paper
  for (let i = 0; i < 34; i++) { const a = luck() * 6.28, d = .75 * luck() ** .7, k = .008 + .022 * luck() ** 3; b.at(cos(a) * d, 0, sin(a) * d * .8, luck() * 3, 0, 0, () => b.b(0, 0, 0, k * 2.2, k, k * 1.6, C(.72 + .4 * luck()))); }
  for (let i = 0; i < 4; i++) { const a = luck() * 6.28, d = .2 + .5 * luck(); b.at(cos(a) * d, 0, sin(a) * d, luck() * 3, .1, .12, () => b.b(0, 0, 0, .07 + .06 * luck(), .022, .05 + .04 * luck(), C(1.1))); }
  for (let i = 0; i < 3; i++) { const a = luck() * 6.28, d = .3 + .5 * luck(); b.at(cos(a) * d, .003 + i * .002, sin(a) * d, luck() * 3, 0, 0, () => b.b(0, 0, 0, .20, .003, .28, [.80, .77, .68])); }
  for (let i = 0; i < 2; i++) { const a = luck() * 6.28, d = .3 + .4 * luck(); b.round(cos(a) * d, .035, sin(a) * d, .042, .036, [.78, .75, .67]); } });
add('cobweb', 'Cobweb in a corner', Z, {c: [.62, .62, .58], solid: 0, y: 2.55, tags: 'spider old dust web'}, b => { const P = (k, r) => { const a = k / 5 * PI / 2; return [cos(a) * r, .34 - r * (.25 + .5 * sin(a * 2)), sin(a) * r]; }; for (let k = 0; k <= 5; k++) b.rod([0, .34, 0], P(k, .55), .0035, C(), .0025, 3); for (const r of [.16, .28, .40, .52]) for (let k = 0; k < 5; k++) b.rod(P(k, r), P(k + 1, r * .97), .0028, C(), .0028, 3); });
add('drinkfridge', 'Grey fridge with two doors, cold drinks', Z, {c: [.50, .52, .54], back: true, tags: 'refrigerator bottles cola shop store cold'}, b => { b.b(0, .08, -.27, 1.24, 1.86, .05, C(.8)); for (const s of [-1, 1]) { b.b(s * .60, .08, 0, .05, 1.86, .58, C(.9)); b.b(s * .5, 0, 0, .1, .08, .5, BLACK); } b.b(0, .08, 0, 1.2, .28, .58, C(.86)); b.b(0, 1.72, 0, 1.24, .24, .60, C(.95)); for (let i = 0; i < 9; i++) b.b(-.4 + i * .1, .16, .295, .06, .1, .008, C(.5));
  const K = [[.45, .12, .10], [.86, .46, .12], [.16, .34, .20], [.86, .80, .30], [.30, .18, .12]]; for (let q = 0; q < 4; q++) { const y = .37 + q * .335; b.b(0, y, -.02, 1.16, .014, .46, STEEL); for (let i = 0; i < 9; i++) for (const v of [-.08, .10]) { const x = -.5 + i * .125, c = K[(q * 2 + (i / 3 | 0)) % 5]; b.up(x, v, .038, y + .014, y + .19, c, .038, 7); b.up(x, v, .036, y + .19, y + .25, c, .014, 7); b.up(x, v, .016, y + .25, y + .272, [.86, .84, .78], .016, 6); } }
  for (const s of [-1, 1]) { const x = s * .305; for (const e of [-1, 1]) b.b(x + e * .275, .36, .275, .05, 1.36, .05, C(1.08)); for (const y of [.36, 1.67]) b.b(x, y, .275, .6, .05, .05, C(1.08)); b.b(s * .055, .80, .325, .022, .5, .03, STEEL); b.b(x, .41, .28, .5, 1.26, .008, GLASS, 15); } b.b(0, 1.77, .305, .8, .13, .006, [.80, .82, .84]); });
add('box', 'Carton', Z, {c: [.76, .58, .40], seen: 'Bag', tags: 'cardboard parcel'}, b => { b.b(0, 0, 0, .5, .38, .4, C()); b.b(0, .3801, 0, .07, .003, .4, [.86, .76, .56]); });
add('bag', 'Bag', Z, {c: [.28, .35, .55], seen: 'Bag', tags: 'backpack'}, b => { b.taper(0, 0, 0, .34, .2, .26, .15, .42, C()); b.b(0, .05, .11, .24, .18, .06, C(.8)); b.rod([-.05, .42, 0], [.05, .47, 0], .012, C(.6)); });
add('books', 'Books', Z, {on: 'top', c: [.78, .34, .22]}, b => { for (const [i, c] of [[0, C()], [1, [.20, .42, .48]], [2, [.90, .66, .36]]]) b.at(0, i * .035, 0, i * .25, 0, 0, () => b.b(0, 0, 0, .24, .033, .17, c)); });
add('papers', 'Papers', Z, {on: 'top', c: PAPER, tags: 'files'}, b => { for (let i = 0; i < 3; i++) b.at(i * .02, i * .004, 0, i * .18, 0, 0, () => b.b(0, 0, 0, .21, .003, .297, C(1 - i * .03))); });
add('cup', 'Cup', Z, {on: 'top', c: WHITE, tags: 'tea coffee mug'}, b => { b.up(0, 0, .03, 0, .09, C(), .038, 12); b.up(0, 0, .033, .085, .091, [.42, .24, .14], .033, 10); b.ring(.045, .045, 0, .022, .006, C(), 'z', 8, 4); });
add('vase', 'Flower vase', Z, {on: 'top', c: [.30, .50, .56]}, b => { b.up(0, 0, .04, 0, .14, C(), .055, 10); b.up(0, 0, .055, .14, .2, C(), .03, 10); for (let i = 0; i < 6; i++) { const a = i * 1.05; b.rod([0, .18, 0], [sin(a) * .07, .34 + (i % 3) * .03, cos(a) * .07], .004, LEAF, .004, 4); b.ball(sin(a) * .07, .35 + (i % 3) * .03, cos(a) * .07, .025, .022, i % 2 ? RED : YEL); } });
add('coatstand', 'Shoe rack', Z, {c: PALE_WOOD, back: true}, b => { for (const s of [-1, 1]) b.b(s * .44, 0, 0, .03, .7, .3, C(.8)); for (const y of [.12, .38, .66]) b.b(0, y, 0, .86, .025, .3, C()); for (let i = 0; i < 5; i++) b.b(-.32 + i * .16, .145, .02, .09, .07, .24, i % 2 ? BLACK : BRICK); });
add('trophy', 'Trophy', Z, {on: 'top', c: GOLD, tags: 'prize cup'}, b => { b.b(0, 0, 0, .1, .05, .1, WOOD); b.up(0, 0, .012, .05, .13, C()); b.up(0, 0, .025, .12, .24, C(), .065, 12); });
add('cash', 'Letter box', Z, {on: 'wall', y: 1.1, solid: 0, c: RED, text: 'COMPLAINTS', words: 'What it says', ink: '#ffffff', tags: 'suggestion post box'}, b => { b.b(0, 0, .08, .3, .4, .16, C()); b.b(0, .33, .162, .2, .02, .004, BLACK); b.tag(0, .18, .163, .26, .06); });

// ---- People and animals ----
const P = 'People and animals';
const body = (b, sit) => { const hair = [.12, .10, .10], pants = [.23, .24, .30]; const y = sit ? -.42 : 0; for (const s of [-1, 1]) { if (sit) { b.rod([s * .09, .5, 0], [s * .1, .5, .42], .08, pants, .065); b.rod([s * .1, .5, .42], [s * .1, .06, .44], .062, pants, .05); b.b(s * .1, 0, .5, .09, .07, .25, [.16, .13, .12]); } else { b.rod([s * .09, .9, 0], [s * .1, .08, 0], .085, pants, .055); b.b(s * .1, 0, .05, .09, .07, .25, [.16, .13, .12]); } b.rod([s * .2, 1.4 + y, 0], [s * .27, 1.1 + y, -.02], .055, C(), .045); b.rod([s * .27, 1.1 + y, -.02], [s * .24, .86 + y, sit ? .18 : .06], .04, SKIN, .035); } b.taper(0, .85 + y, 0, .32, .2, .42, .22, .5, C()); b.taper(0, 1.35 + y, 0, .42, .22, .16, .14, .1, C()); b.up(0, 0, .05, 1.42 + y, 1.55 + y, SKIN); b.round(0, 1.655 + y, .015, .098, .125, SKIN, .108); b.round(0, 1.70 + y, -.015, .106, .1, hair, .112); };
add('person', 'Person standing', P, {c: [.32, .50, .72], seen: 'Person', solid: [-.25, -.2, .25, .2, 0, 1.75], tags: 'man woman student'}, b => body(b, false));
add('sitting', 'Person sitting', P, {c: [.80, .45, .22], seen: 'Person', tags: 'student chair'}, b => body(b, true));
add('walker', 'Person walking to and fro', P, {c: [.55, .30, .50], solid: 0, walks: true, tags: 'moving student'}, b => body(b, false));
add('dog', 'Dog', P, {c: [.70, .52, .34], seen: 'Dog', tags: 'animal'}, b => { b.taper(0, .3, 0, .2, .56, .18, .5, .22, C()); for (const x of [-1, 1]) for (const v of [-1, 1]) b.rod([x * .07, .32, v * .22], [x * .07, 0, v * .23], .035, C(.9), .025, 6); b.rod([0, .45, .26], [0, .6, .36], .07, C()); b.taper(0, .56, .4, .15, .2, .13, .16, .14, C(1.05)); b.b(0, .57, .53, .08, .07, .1, C(.8)); for (const s of [-1, 1]) b.b(s * .06, .69, .36, .04, .08, .03, C(.7)); b.rod([0, .48, -.27], [0, .66, -.42], .022, C(.9), .012, 5); });
add('cow', 'Cow', P, {c: [.90, .87, .80], seen: 'Cow', tags: 'animal'}, b => { b.taper(0, .68, 0, .56, 1.5, .44, 1.4, .62, C()); for (const x of [-1, 1]) for (const v of [-1, 1]) b.rod([x * .19, .72, v * .58], [x * .19, 0, v * .6], .08, C(.92), .055, 6); b.rod([0, 1.12, .7], [0, 1.4, 1], .16, C(), .12); b.taper(0, 1.28, 1.12, .24, .4, .22, .26, .24, C()); b.b(0, 1.24, 1.32, .18, .16, .14, [.72, .54, .48]); for (const s of [-1, 1]) { b.rod([s * .1, 1.5, 1.0], [s * .2, 1.72, 1.02], .025, [.36, .30, .26], .01, 5); b.b(s * .2, 1.42, .98, .16, .06, .05, C(.8)); } b.rod([0, 1.22, -.74], [0, .55, -.84], .02, C(.8), .03, 5); b.b(.17, 1, .1, .22, .22, .5, [.42, .28, .20]); });

// ---- Plain shapes, for building with ----
const A = 'Shapes';
add('s_box', 'Block', A, {c: [.80, .74, .66], step: true, shape: true, tags: 'cube shape'}, b => b.b(0, 0, 0, 1, 1, 1, C()));
add('s_rod', 'Cylinder', A, {c: [.80, .74, .66], step: true, shape: true, tags: 'round pipe shape'}, b => b.up(0, 0, .5, 0, 1, C(), .5, 20));
add('s_ball', 'Ball', A, {c: [.76, .36, .24], shape: true, tags: 'sphere shape'}, b => b.round(0, .5, 0, .5, .5, C(), .5, 10, 16));
add('s_dome', 'Half ball', A, {c: [.76, .36, .24], shape: true, tags: 'dome shape'}, b => { const Pp = 5, Q = 16, at = (i, j) => { const a = PI / 2 * i / Pp, t = 2 * PI * j / Q, n = [sin(a) * cos(t), cos(a), sin(a) * sin(t)]; return {p: n.map(q => q * .5), n}; }; for (let i = 0; i < Pp; i++) for (let j = 0; j < Q; j++) for (const [c, d] of [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]]) { const q = at(i + c, j + d); b.v(q.p, q.n, C()); } });
add('s_cone', 'Cone', A, {c: [.76, .36, .24], shape: true, tags: 'shape'}, b => b.up(0, 0, .5, 0, 1, C(), .001, 20));
add('s_pyramid', 'Pyramid', A, {c: BRICK, shape: true, tags: 'roof shape'}, b => b.taper(0, 0, 0, 1, 1, .001, .001, 1, C()));
add('s_wedge', 'Wedge', A, {c: CEMENT, shape: true, tags: 'ramp slope triangle shape'}, b => b.prism([[-.5, 0], [.5, 0], [.5, 1]], -.5, .5, C()));
add('s_roof', 'Gable roof', A, {c: BRICK, shape: true, tags: 'house triangle shape'}, b => b.prism([[-.5, 0], [.5, 0], [0, .6]], -.5, .5, C()));
add('s_ring', 'Ring', A, {c: DARK, shape: true, tags: 'torus tyre wheel shape'}, b => b.ring(0, .5, 0, .4, .1, C(), 'x', 22, 8));
add('s_arch', 'Arch', A, {c: CEMENT, shape: true, solid: 0, tags: 'door round shape'}, b => { const n = 12, o = []; for (let i = 0; i <= n; i++) o.push([-.5 * cos(PI * i / n), .5 + .5 * sin(PI * i / n)]); const q = []; for (let i = n; i >= 0; i--) q.push([-.35 * cos(PI * i / n), .5 + .35 * sin(PI * i / n)]); b.at(0, 0, 0, PI / 2, 0, 0, () => b.prism([[-.5, 0], ...o, [.5, 0], [.35, 0], ...q, [-.35, 0]], -.15, .15, C())); for (const s of [-1, 1]) b.stop(s * .425 - .08, -.15, s * .425 + .08, .15, 0, .8); });
add('s_glass', 'Glass pane', A, {c: GLASS, shape: true, tags: 'window see through shape'}, b => b.part('glass').b(0, 0, 0, 1, 1, .02, GLASS, 15));
add('s_light', 'Glowing block', A, {c: [1, .90, .68], shape: true, solid: 0, tags: 'light lamp screen shape'}, b => b.b(0, 0, 0, .4, .1, .4, C(), 5));
add('s_text', 'Words', A, {c: [.20, .31, .35], ink: '#ffffff', text: 'Words', words: 'What it says', shape: true, solid: 0, tags: 'text letters label shape'}, b => b.tag(0, .1, 0, 4, .2, {fit: true, thick: true}));
// ---- As on the campus: from photographs of it ----
const N = 'Our campus', RB = [.56, .24, .17], BEIGE = [.86, .74, .55], TEAL = [.16, .50, .56];
const disc = (b, x, y, v, r, col, d = .02, m = 0) => b.rod([x, y, v - d], [x, y, v + d], r, col, r, 22, m);
add('biggate', 'Campus gate with arch', N, {c: RB, text: 'XIELIT AGARTALA\nMeitY, Govt. of India', words: 'On the arch', ink: '#2a2622', opts: {closed: 'Large gate closed', side: 'Small gate open'}, solid: 0, gate: true, tags: 'main entrance big nielit guard room mural'}, (b, o) => {
  const wave = []; for (let i = 0; i <= 18; i++) { const x = -5.9 + i * 11.8 / 18; wave.push([x, 5.75 + (abs(x) < 4.3 ? .95 * cos(x / 4.3 * PI / 2) : 0) + .1]); }
  b.at(0, 0, 0, PI / 2, 0, 0, () => { b.prism([[-5.9, 4.6], ...wave, [5.9, 4.6]], -.28, .28, C()); for (let i = 0; i < 18; i++) { const [p, q] = [wave[i], wave[i + 1]]; b.prism([[p[0], p[1]], [q[0], q[1]], [q[0], q[1] + .1], [p[0], p[1] + .1]], -.36, .36, PAPER); } });
  const CREAM = [.70, .66, .58]; b.at(0, 0, 0, PI / 2, 0, 0, () => b.prism([[-5.9, 4.6], ...wave, [5.9, 4.6]], .28, .31, CREAM)); b.b(0, 4.585, 0, 11.8, .02, .6, CREAM);
  for (const r of [0]) { const s = 1; b.b(0, 4.72, s * .29, 4.9, 1.12, .04, [.78, .66, .48]); b.tag(0, 5.27, s * .318, 4.7, .98, {r, ground: '#c7a87a'}); b.tag(0, 6.13, s * .29, 5.6, .3, {r, text: 'Xational Institute of Electronics & Information Technology', ink: '#f1e8dc'}); for (const x of [-1, 1]) b.b(x * 5, 5.0, s * .285, .62, .55, .03, [.78, .66, .48]); }
  for (const s of [-1, 1]) {
    for (const x of [3.1, 5.55]) { b.b(s * x, 0, 0, .52, 4.6, .52, C()); b.b(s * x, 0, -.275, .54, 4.6, .04, CREAM); b.stop(s * x - .26, -.26, s * x + .26, .26, 0, 4.6); }
    const PINK = [.90, .62, .62]; if (s > 0) { b.up(8.6, 0, 2.3, 0, 2.7, PINK, 2.3, 22); b.up(8.6, 0, 2.75, 2.7, 2.86, CREAM, 2.75, 22); b.up(8.6, 0, 2.4, 2.86, 3.2, C(), 2.4, 22); b.up(8.6, 0, 2.6, 3.2, 3.34, CREAM, 2.6, 22); } else { b.b(-8.6, 0, 0, 5.4, 3.3, 2.6, CREAM); b.b(-8.6, 3.3, 0, 6, .2, 3.2, PAPER); b.b(-8.6, .02, 1.3, 5.38, 3.2, .02, PINK); } if (s > 0) { b.b(6.08, 0, -.14, .7, 2.7, .22, PINK); b.b(6.02, 2.7, -.14, .5, .64, .2, CREAM); } else b.b(-5.86, 0, 0, .2, 3.3, .3, CREAM); /* no gap beside the pillars */ if (s < 0) b.stop(-11.4, -1.3, -5.8, 1.3, 0, 3.4); else { b.stop(5.8, -.3, 11.4, .3, 0, 3.4); /* round, as it looks: in slices */ for (let i = 0; i < 12; i++) { const u = [i, i + 1].map(k => 2.3 * sin(PI / 2 * k / 12)), w = 2.3 * cos(PI / 2 * (i + .5) / 12); b.stop(8.6 - w, -u[1], 8.6 + w, u[1], 0, 3.4); } } let n = 11 + s; const luck = () => (n = n * 16807 % 2147483647) / 2147483647; // the painted walls
    const PAINTS = [[.95, .72, .28], [.30, .70, .64], [.93, .44, .52], [.98, .86, .62], [.24, .28, .40]]; if (s < 0) for (let i = 0; i < 26; i++) { const x = s * 8.6 - 2.35 + 4.7 * luck(), y = .4 + 2.1 * luck(), q = .16 + .3 * luck(); disc(b, x, y, 1.31, q, PAINTS[i % 5], .012 + i * .0006); } else for (let i = 0, set = []; i < 160; i++) { const a = (i * 7 % 40 + luck()) * 2 * PI / 40, y = .4 + 1.95 * luck(), q = .14 + .2 * luck(), off = (m, w) => abs(((a - m + 3 * PI) % (2 * PI)) - PI) * 2.3 < w + q; if (off(PI, .55) || y + q > .95 && y - q < 2.3 && (off(0, .68) || off(-1.36, .66)) || off(-PI / 2 - .06, .16) || set.some(([c, h, r]) => hypot(abs(((a - c + 3 * PI) % (2 * PI)) - PI) * 2.3, y - h) < q + r + .03)) continue; set.push([a, y, q]); b.at(8.6 + 2.245 * sin(a), 0, 2.245 * cos(a), a, 0, 0, () => disc(b, 0, y, .06, q, PAINTS[set.length % 5], .014)); }
    if (s < 0) {
    b.b(s * 8.6, 1.1, 1.32, 1.5, 1.2, .08, [.40, .74, .74]); b.b(s * 8.6, 1.2, 1.36, 1.25, 1, .02, [.14, .20, .24]); for (let i = 0; i < 6; i++) b.b(s * 8.6 - .52 + i * .21, 1.2, 1.375, .03, 1, .015, STEEL); b.b(s * 8.6, 0, -1.32, .9, 2.05, .05, [.44, .28, .20]); } else { b.b(8.6, 1.05, 2.28, 1.2, 1.15, .14, [.22, .42, .66]); b.b(8.6, 1.13, 2.34, 1, .99, .04, [.14, .20, .24]); b.b(6.33, 1.0, .5, .1, 1.2, 1, [.22, .42, .66]); b.b(6.29, 1.08, .5, .04, 1.04, .84, [.14, .20, .24]); b.b(8.6, 0, -2.28, .9, 2.05, .1, [.44, .28, .20]); }
    const leaf = (x, w, a, d, k_ = b) => k_.at(x, 0, 0, a, 0, 0, () => { for (const y of [.12, 1.15, 2.0]) k_.b(d * w / 2, y, 0, w, .06, .05, DARK); const k = round(w / .17); for (let i = 0; i <= k; i++) k_.rod([d * w * i / k, .12, 0], [d * w * i / k, 2.25 + .25 * sin(PI * i / k), 0], .013, DARK, .008, 5); for (const q of [.45, .3, .16]) k_.at(d * w * .97, 1.15, 0, PI / 2, 0, 0, () => k_.ring(0, 0, 0, q, .014, DARK, 'x', 16, 4)); });
    leaf(0, 2.8, 0, -s, b.part(s > 0 ? 'bigR' : 'bigL', [s * 2.84, 0, 0])); { const open = s > 0 && o.side; if (s > 0) leaf(0, 1.9, 0, -1, b.part('leaf', [5.29, 0, 0])); /* the small one can move: GATE in level.js */ else leaf(-5.29, 1.9, 0, 1); if (!open) b.stop(s > 0 ? 3.3 : -5.4, -.05, s > 0 ? 5.4 : -3.3, .05, 0, 2.2); }
  }
});
add('porch', 'Large porch with a name', N, {c: RB, text: 'ADMIN BLOCK', words: 'Name on the porch', opts: {three: 'Three pillars'}, light: 1.2, wide: true, solid: 0, ink: '#e8e4da', tags: 'entrance canopy admin block'}, (b, o) => { const lo = o.three ? 2.9 : 3.15, hi = o.three ? 3.49 : 3.9; b.box(-7.6, -3.6, 7.6, 3.6, lo, hi, C()); b.box(-7.3, -3.3, 7.3, 3.3, lo - .05, lo + .01, WHITE); b.box(-7.5, -3.5, 7.5, 3.5, hi - .02, hi + .005, [.80, .79, .74]); b.box(-7.6, -3.63, 7.6, -3.6, lo + .01, hi + .005, [.80, .79, .74]); for (const x of o.three ? [-7.2, 0, 7.2] : [-7.2, -2.4, 2.4, 7.2]) { b.b(x, 0, 3.15, .55, lo, .55, o.three ? C(.76) : C()); b.b(x, 0, 3.15, .62, .35, .62, o.three ? [.92, .91, .88] : PAPER, o.three ? 37 : 0); b.stop(x - .28, 2.87, x + .28, 3.43, 0, lo); } if (o.three) for (const x of [-4.8, 0, 4.8]) for (const v of [-1.2, 1.5]) { b.up(x, v, .14, lo - .06, lo - .04, WHITE, .14, 16); b.up(x, v, .10, lo - .066, lo - .058, LAMP, .10, 14, 5); } else for (const x of [-4.8, 0, 4.8]) b.b(x, lo - .065, .6, 1.2, .03, .2, LAMP, 5); b.tag(o.three ? 0 : 2, (lo + hi) / 2 - .005, 3.665, 7, o.three ? .52 : .62, {bare: true, ground: '#d6d9d7', fit: true, raised: .06}); });
add('fin', 'Tall slanted wall with round holes', N, {c: [.70, .62, .52], opts: {left: 'Dark below, on the left', right: 'Dark below, on the right'}, tags: 'facade blade admin'}, (b, o) => {
  const W = .4, D = 5.4, K = 12, E = y => -D / 2 + 1.5 - .123 * y, /* its front edge leans out: a metre and a half back at the ground, so there's room to walk past, and a little over at the top */ holes = [[-.62, 1.85, .48], [-.62, 5.4, .52], [-.62, 8.5, .52]], half = ([v, y, r], up) => Array.from({length: K + 1}, (_, i) => { const a = PI * i / K; return [v + r * cos(a), y + (up ? 1 : -1) * r * sin(a)]; }); // half of a hole's edge, from the right to the left
  const part = (low, high, top, x1, x2, col, m) => b.prism([[E(low ? low[1] : 0), low ? low[1] : 0], ...(low ? half(low, true).reverse() : []), [D / 2, low ? low[1] : 0], ...(top || [[D / 2, high[1]], ...half(high, false), [E(high[1]), high[1]]])], x1, x2, col, m);
  holes.forEach((q, i) => part(holes[i - 1], q, null, -W / 2, W / 2, C(), 28)); part(holes[2], null, [[D / 2, 11.35], [D / 2 - 2.2, 11.55], [-D / 2 + 1.5, 11.95], [-D / 2 + .85, 12.6], [-D / 2 + .30, 13.3], [E(13.4), 13.4]], -W / 2, W / 2, C(), 28);
  for (const [v, y, r] of holes) for (let i = 0; i < 2 * K; i++) { const p = k => [v + (r - .006) * cos(PI * k / K), y + (r - .006) * sin(PI * k / K)], [a, z] = [p(i), p(i + 1)], X = W / 2 + .02; b.face([[-X, a[1], a[0]], [X, a[1], a[0]], [X, z[1], z[0]], [-X, z[1], z[0]]], WHITE, [0, y + 3 * (a[1] - y), v + 3 * (a[0] - v)]); }
  const ACP = [.59, .56, .52], SEAM = [.13, .13, .14], [hv, hy, hr] = holes[0];
  for (const s of [-1, 1]) if (s < 0 ? o.left : o.right) {
    const x = [s * (W / 2 - .01), s * (W / 2 + .02)], sx = s * (W / 2 + .024);
    part(null, holes[0], null, min(...x), max(...x), ACP);
    part(holes[0], null, [[D / 2, 3.12], [E(3.12), 3.12]], min(...x), max(...x), ACP);
    for (const y of [.98, 1.85, 2.85]) {
      const a = E(y), z = D / 2, dy = abs(y - hy);
      const segs = dy < hr ? [[a, hv - sqrt(hr * hr - dy * dy)], [hv + sqrt(hr * hr - dy * dy), z]] : [[a, z]];
      for (const [p0, p1] of segs) if (p1 - p0 > .02) b.box(sx - .006, p0, sx + .006, p1, y - .010, y + .010, SEAM);
    }
    for (const v of [-.62, .48, 1.58]) {
      const yMin = v < E(0) ? max(0, (-D / 2 + 1.5 - v) / .123) : 0, dv = abs(v - hv);
      const segs = dv < hr ? [[yMin, hy - sqrt(hr * hr - dv * dv)], [hy + sqrt(hr * hr - dv * dv), 3.12]] : [[yMin, 3.12]];
      for (const [y0, y1] of segs) if (y1 - y0 > .02) b.box(sx - .006, v - .010, sx + .006, v + .010, y0, y1, SEAM);
    }
  }
  b.stop(-W / 2, E(2.1), W / 2, D / 2, 0, 2.2); b.stop(-W / 2, E(13.4), W / 2, D / 2, 2.2, 13.4);
});
add('bay', 'Two windows with air conditioners', N, {on: 'opening', solid: 0, c: [.66, .27, .19], cut: [3.8, .75, 2.55], wide: true, tags: 'window red facade'}, b => { windowed(b, 3.8, .75, 1.8, [[.02, .06, C()], [-.05, .04, WHITE]], [-1.12, 1.12], 1.24, .92, 1.46, .02); for (const s of [-1, 1]) { const x = s * 1.12; for (const q of [-.19, .19]) b.b(x + q, .95, .02, .045, 1.4, .09, WHITE); b.b(x, 1.72, .02, 1.14, .045, .08, WHITE); } for (const [x, y] of [[0, 1.05], [0, 1.72]]) { b.b(x, y, .3, .78, .52, .32, PAPER); b.rod([x - .1, y + .26, .46], [x - .1, y + .26, .475], .2, DARK, .2, 14); } b.b(0, .68, .1, 3.9, .07, .3, BEIGE); });
add('solarlamp', 'Solar street lamp', N, {opts: {off: 'Switched off'}, c: STEEL, light: 1, seen: 'Post', solid: [-.12, -.12, .12, .12, 0, 5], tags: 'light panel road'}, (b, o) => { b.b(0, 0, 0, .5, .12, .5, CEMENT); b.up(0, 0, .055, .1, 5, C(), .045, 8); for (const s of [-1, 1]) b.at(s * .52, 4.9, 0, 0, .35, 0, () => { b.b(0, 0, 0, .95, .04, .62, [.12, .18, .34]); b.b(0, .041, 0, .02, .004, .6, STEEL); }); b.rod([-1, 4.86, 0], [1, 4.86, 0], .025, C()); b.b(0, 1.3, .06, .95, .42, .42, PAPER); b.b(0, 1.24, .06, 1, .05, .46, [.42, .22, .16]); for (const s of [-1, 1]) b.rod([s * .44, 1.25, .1], [0, .85, .04], .02, [.42, .22, .16], .02, 5); b.rod([0, 4.4, 0], [0, 4.55, .7], .025, C()); b.b(0, 4.5, .8, .18, .06, .4, C(.8)); b.b(0, 4.487, .8, .13, .015, .32, o.off ? GREY : LAMP, o.off ? 0 : 5); });
add('badmintonnet', 'Badminton net', N, {c: [.92, .91, .87], seen: 'Post', solid: 0, tags: 'badminton court net sport'}, b => {
  const Z = 3.1, sag = (z, drop) => -drop * (1 - (z / Z) ** 2);
  for (const s of [-1, 1]) {
    b.up(0, s * Z, .07, 0, .08, CEMENT, .06, 7);
    b.rod([0, 0, s * Z], [0, 1.76, s * (Z - .09)], .025, STEEL, .022, 7);
    b.stop(-.08, s * Z - .08, .08, s * Z + .08, 0, 1.85);
  }
  const N = 10;
  for (let i = 0; i < N; i++) {
    const z0 = mix(-Z + .09, Z - .09, i / N), z1 = mix(-Z + .09, Z - .09, (i + 1) / N);
    b.rod([0, 1.68 + sag(z0, .08), z0], [0, 1.68 + sag(z1, .08), z1], .017, C(), .017, 4);
    b.rod([0, .94 + sag(z0, .05), z0], [0, .94 + sag(z1, .05), z1], .013, C(.94), .013, 4);
    for (const f of [.25, .5, .75]) {
      const y0 = mix(.94 + sag(z0, .05), 1.68 + sag(z0, .08), f), y1 = mix(.94 + sag(z1, .05), 1.68 + sag(z1, .08), f);
      b.rod([0, y0, z0], [0, y1, z1], .006, [.20, .22, .25], .006, 4);
    }
  }
  for (let z = -Z + .34; z < Z - .24; z += .40) {
    b.rod([0, .94 + sag(z, .05), z], [0, 1.68 + sag(z, .08), z], .006, [.20, .22, .25], .006, 4);
  }
});
add('volleyballnet', 'Volleyball net', N, {c: [.92, .91, .87], seen: 'Post', solid: 0, tags: 'volleyball court net sport'}, b => {
  const Z = 4.45, sag = (z, drop) => -drop * (1 - (z / Z) ** 2);
  for (const s of [-1, 1]) {
    b.up(0, s * Z, .08, 0, .09, CEMENT, .07, 7);
    b.rod([0, 0, s * Z], [0, 2.38, s * (Z - .13)], .03, STEEL, .025, 7);
    b.stop(-.09, s * Z - .09, .09, s * Z + .09, 0, 2.42);
  }
  const N = 12;
  for (let i = 0; i < N; i++) {
    const z0 = mix(-Z + .13, Z - .13, i / N), z1 = mix(-Z + .13, Z - .13, (i + 1) / N);
    b.rod([0, 2.28 + sag(z0, .10), z0], [0, 2.28 + sag(z1, .10), z1], .02, C(), .02, 4);
    b.rod([0, 1.34 + sag(z0, .07), z0], [0, 1.34 + sag(z1, .07), z1], .015, C(.94), .015, 4);
    for (const f of [.25, .5, .75]) {
      const y0 = mix(1.34 + sag(z0, .07), 2.28 + sag(z0, .10), f), y1 = mix(1.34 + sag(z1, .07), 2.28 + sag(z1, .10), f);
      b.rod([0, y0, z0], [0, y1, z1], .006, [.20, .22, .25], .006, 4);
    }
  }
  for (let z = -Z + .38; z < Z - .28; z += .44) {
    b.rod([0, 1.34 + sag(z, .07), z], [0, 2.28 + sag(z, .10), z], .006, [.20, .22, .25], .006, 4);
  }
});
add('courtlight', 'Makeshift court bulb pole', N, {opts: {off: 'Switched off'}, c: [.48, .50, .52], light: .65, seen: 'Post', solid: [-.09, -.09, .09, .09, 0, 4.4], tags: 'light bulb pole court budget'}, (b, o) => {
  b.up(0, 0, .12, 0, .14, CEMENT, .10, 7);
  b.rod([0, 0, 0], [.06, 4.35, .04], .038, C(), .028, 7);
  b.rod([.06, 4.25, .04], [.06, 4.42, .52], .02, C(), .018, 6);
  b.rod([.03, 1.4, .05], [.08, 2.8, .08], .008, DARK, .008, 4);
  b.rod([.08, 2.8, .08], [.06, 4.38, .45], .008, DARK, .008, 4);
  b.taper(.06, 4.28, .54, .26, .26, .08, .08, .12, DARK);
  b.up(.06, .54, .11, 4.27, 4.282, o.off ? GREY : LAMP, .11, 10, o.off ? 0 : 5);
  b.round(.06, 4.22, .54, .068, .085, o.off ? GREY : LAMP, .068, 6, 10, o.off ? 0 : 5);
  b.b(.015, 1.24, .052, .085, .13, .055, WHITE);
  b.b(.015, 1.285, .082, .035, .045, .016, o.off ? DARK : [.78, .22, .16]);
  b.b(.015, 1.24, .048, .095, .022, .062, BLACK);
  b.b(.015, 1.35, .048, .095, .022, .062, BLACK);
});
add('islandlamp', 'Lamp post, shield shape', N, {opts: {off: 'Switched off'}, c: DARK, light: .8, seen: 'Post', solid: [-.08, -.08, .08, .08, 0, 3], tags: 'garden light'}, (b, o) => { b.up(0, 0, .035, 0, 2.7, WHITE); b.taper(0, 2.7, 0, .16, .16, .46, .46, .5, o.off ? GREY : LAMP, 0, o.off ? 0 : 5); for (const s of [-1, 1]) for (const v of [-1, 1]) b.rod([s * .09, 2.7, v * .09], [s * .24, 3.22, v * .24], .02, C()); b.b(0, 3.2, 0, .54, .06, .54, C()); });
add('arrowpost', 'Signpost with arrows', N, {c: [.12, .46, .42], ink: '#ffffff', text: 'Admin Block\nAcademic Block\nLibrary\nGate', words: 'One place on each line', perLine: true, seen: 'Post', solid: [-.05, -.05, .05, .05, 0, 2.6], tags: 'direction way'}, (b, o) => { const M = [.56, .59, .60], L = 1.16, N_ = o.to?.length || 4, T_P = 1.54 + N_ * .38; b.up(0, 0, .035, 0, T_P, STEEL); b.round(0, T_P + .02, 0, .05, .05, M, .05, 7, 12); b.up(0, 0, .075, 0, .05, M, .06, 12); for (let i = 0; i < N_; i++) { const y = T_P - .22 - i * .38, P = [[.05, y - .16], [L, y - .16], [L + .28, y], [L, y + .16], [.05, y + .16]].map(p => [p[0], p[1] - y]), mid = [.6, 0, 0]; b.at(0, y, 0, (o.to?.[i] ?? (i % 2 ? -90 : 90)) * PI / 180 - PI / 2, 0, 0, () => { for (const z of [-.022, .022]) b.face(P.map(p => [p[0], p[1], z]), C(), mid); P.forEach((p, k) => { const q = P[(k + 1) % 5]; b.face([[...p, -.022], [...q, -.022], [...q, .022], [...p, .022]], C(.7), mid); }); for (const r of [0, PI]) b.tag(.64, 0, r ? -.027 : .027, 1.02, .25, {r, line: i}); }); b.up(0, 0, .058, y - .19, y + .19, M, .058, 14); for (const e of [-.19, .17]) b.up(0, 0, .068, y + e, y + e + .02, M.map(c => c * .8), .068, 14); /* a round metal sleeve holds each board */ } });
add('standing', 'Statue, standing figure', N, {c: [.70, .66, .54], tags: 'monument silver leader'}, b => { b.b(0, 0, 0, 1.7, .5, 1.7, CEMENT); b.b(0, .5, 0, 1.15, 1.3, 1.15, WHITE); const y = 1.8; b.b(0, y, 0, .7, .06, .6, C(.8)); for (const s of [-1, 1]) { b.rod([s * .13, y + .06, 0], [s * .12, y + 1.05, 0], .11, C(.95), .13); b.b(s * .14, y + .06, .08, .14, .09, .32, C(.8)); b.rod([s * .33, y + 1.72, 0], [s * .4, y + 1.3, .04], .1, C(), .085); b.rod([s * .4, y + 1.3, .04], [s * .06, y + 1.12, .24], .08, C(), .06); } b.taper(0, y + .85, 0, .5, .34, .66, .34, .95, C()); b.b(0, y + .92, .175, .02, .8, .01, C(.7)); b.up(0, 0, .09, y + 1.78, y + 1.92, C()); b.round(0, y + 2.06, .02, .15, .19, C(1.08), .16); b.round(0, y + 2.12, -.04, .19, .2, C(.8), .18); b.round(0, y + 1.1, .27, .08, .06, C(1.1)); });
add('powerpole', 'Power pole of concrete', N, {opts: {lean: 'Leaning'}, c: [.60, .58, .54], seen: 'Post', solid: [-.16, -.16, .16, .16, 0, 5], tags: 'electric wire road street'}, (b, o) => b.at(0, 0, 0, 0, o.lean ? .03 : .008, o.lean ? .075 : -.012, () => { b.taper(0, -.2, 0, .30, .24, .19, .16, 8.4, C()); for (const [y, w] of [[7.7, 1.7], [7.0, 1.3]]) { b.b(0, y, .1, w, .09, .08, DARK); for (const x of [-.46, 0, .46]) { b.up(x * w, .1, .035, y + .09, y + .24, [.82, .80, .74], .028, 7); } } b.rod([-.6, 7.7, .1], [0, 7.05, .1], .018, DARK, .018, 5); b.rod([.6, 7.7, .1], [0, 7.05, .1], .018, DARK, .018, 5); b.b(0, 2.2, .13, .3, .4, .03, [.86, .84, .78]); }));
/** From one pole to the next: one metre long, to be pulled out as far as they stand apart. */
add('wires', 'Wires between two poles', N, {c: [.07, .07, .08], solid: 0, tags: 'electric power pole cable'}, b => { [[-.78, 7.94, .75], [0, 7.94, .85], [.78, 7.94, .7], [-.6, 7.24, 1.0], [.6, 7.24, 1.15], [.1, 6.3, 1.5]].forEach(([x, y, sag]) => { const at = k => [x, y - sag * 4 * k * (1 - k), k]; for (let i = 0; i < 10; i++) b.rod(at(i / 10), at(i / 10 + .1), .013, C(), .013, 4); }); });
add('steelpole', 'Power poles of steel, a pair', N, {c: [.42, .43, .42], seen: 'Post', solid: [-1.6, -.2, 1.6, .2, 0, 3], tags: 'electric lattice pylon wire'}, b => { for (const s of [-1, 1]) { for (const z of [-.09, .09]) b.rod([s * 1.4 + z, 0, 0], [s * 1.4 + z, 9.2, 0], .035, C(), .03, 5); for (let y = .4; y < 9; y += .8) b.rod([s * 1.4 - .09, y, 0], [s * 1.4 + .09, y + .6, 0], .016, C(), .016, 4); } for (const y of [8.7, 7.4]) b.b(0, y, 0, 4.2, .12, .1, C(.9)); b.rod([-1.4, 4.2, 0], [1.4, 7.3, 0], .025, C(), .025, 5); b.rod([1.4, 4.2, 0], [-1.4, 7.3, 0], .025, C(), .025, 5); });
add('scraps', 'Scraps at the roadside', N, {c: [.80, .78, .70], solid: 0, tags: 'litter rubbish waste paper bottle'}, b => { const Q = [[.82, .80, .72], [.24, .42, .62], [.72, .24, .18], [.86, .70, .28], [.90, .90, .88]]; [[0, 0], [.42, .2], [-.36, .34], [.18, -.44], [-.5, -.26]].forEach(([x, v], i) => b.at(x, .012, v, i * 1.9, .12 * (i % 3), .1, () => i === 3 ? b.rod([-.09, .03, 0], [.09, .03, 0], .032, Q[1], .026, 7) : b.b(0, 0, 0, .10 + .05 * (i % 3), .012, .13, Q[i]))); });
add('conifer', 'Tall tiered pine', N, {c: [.13, .32, .26], seen: 'Post', solid: [-.2, -.2, .2, .2, 0, 2], tags: 'araucaria christmas tree'}, b => { b.up(0, 0, .17, 0, 9.4, BARK, .04, 7); for (let i = 0; i < 9; i++) { const r = 2.1 * (1 - i / 10.5), y = 1.7 + i * .85; for (let k = 0; k < 7; k++) { const a = k * 2 * PI / 7 + i * .45, s = sin(a), c = cos(a), p = (d, h, w) => [s * d + c * w, y + h, c * d - s * w], e = C(.8 + .05 * i + (k % 2) * .1); b.tri(p(.05, 0, 0), p(r * .65, .06, -.26 * r * .7), p(r, .3, 0), e, [0, -99, 0]); b.tri(p(.05, 0, 0), p(r * .65, .06, .26 * r * .7), p(r, .3, 0), e.map(q => q * .85), [0, -99, 0]); } } });
add('ashoka', 'Weeping ashoka', N, {c: [.17, .36, .15], seen: 'Plant', solid: [-.3, -.3, .3, .3, 0, 2], tags: 'tree cone road'}, b => { b.up(0, 0, .07, 0, 1.1, BARK); [[.95, .5, .5], [1.5, .66, .55], [2.1, .68, .55], [2.7, .62, .55], [3.3, .54, .52], [3.85, .44, .5], [4.35, .33, .46], [4.8, .2, .42]].forEach(([y, r, h], i) => leafy(b, i % 2 ? .05 : -.05, y, i % 3 ? .04 : -.05, r, h, .84 + .05 * i, 5, 26, .62, i + 3)); });
add('roundtree', 'Round tree', N, {c: [.17, .40, .24], seen: 'Post', solid: [-.22, -.22, .22, .22, 0, 2], tags: 'jackfruit mango shade'}, b => { b.up(0, 0, .2, 0, 1.9, BARK, .15, 7); for (const [x, y, v, r, h, k] of [[0, 3.3, 0, 2.2, 1.7, 1], [1.1, 2.7, .6, 1.3, 1, .86], [-1.1, 2.8, .3, 1.4, 1.1, .9], [.2, 2.7, -1.1, 1.4, 1, .84], [-.3, 4.3, -.2, 1.4, .9, 1.12]]) crown(b, x, y, v, r, h, k, r * 7); });
add('croton', 'Croton, yellow and red', N, {c: [.80, .56, .20], seen: 'Plant', tags: 'plant bush colour'}, b => { let n = 5; const luck = () => (n = n * 16807 % 2147483647) / 2147483647; for (let k = 0; k < 34; k++) { const a = k * 2.4, s = sin(a), c = cos(a), y = .15 + 1.1 * k / 34, r = .28 + .1 * luck(), p = (d, h, w) => [s * d + c * w, y + h, c * d - s * w], e = [C(), [.68, .22, .16], [.30, .44, .20]][k % 3]; b.tri(p(0, 0, 0), p(r, .22, -.07), p(r * 1.5, .1, 0), e, [0, y - 9, 0]); b.tri(p(0, 0, 0), p(r, .22, .07), p(r * 1.5, .1, 0), e.map(q => q * .85), [0, y - 9, 0]); } });
add('solarpanels', 'Solar panels', N, {c: [.12, .18, .34], tags: 'roof power electricity'}, b => { for (const x of [-1.8, 1.8]) for (const v of [-.7, .7]) b.b(x, 0, v, .05, v < 0 ? .95 : .35, .05, STEEL); b.at(0, .62, 0, 0, .4, 0, () => { b.b(0, 0, 0, 4, .05, 2, C()); for (let i = 0; i <= 4; i++) b.b(-2 + i, .05, 0, .03, .006, 2, STEEL); for (const v of [-1, 0, 1]) b.b(0, .05, v * .985, 4, .006, .03, STEEL); }); });
add('glasscase', 'Bookcase with glass doors', N, {c: [.78, .64, .46], back: true, tags: 'library books cupboard'}, b => { b.b(0, 0, -.18, 1.8, 2.05, .03, C(.8)); for (const x of [-.885, 0, .885]) b.b(x, 0, 0, .04, 2.05, .4, C()); for (const y of [0, .5, .9, 1.3, 1.68, 2.03]) b.b(0, y, 0, 1.8, .03, .4, C()); b.b(0, .03, .19, 1.8, .47, .02, C(.95)); let n = 5; const luck = () => (n = n * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 4; i++) for (let x = -.85; x < .8;) { const w = .04 + .06 * luck(); if (abs(x + w / 2) > .06) b.b(x + w / 2, [.53, .93, 1.33, 1.71][i], -.02, w, .2 + .07 * luck(), .24, [[.70, .28, .20], [.18, .36, .46], [.88, .70, .40], [.32, .48, .42], [.84, .80, .72]][floor(luck() * 5)]); x += w + .008; } for (const x of [-.44, .44]) { for (const s of [-1, 1]) b.b(x + s * .4, .5, .2, .05, 1.54, .025, C(1.05)); b.b(x + .36, 1.2, .22, .015, .14, .02, GOLD); } b.part('glass').box(-.87, .195, .87, .203, .52, 2.02, GLASS, 15); });
add('redchair', 'Cushioned office chair, maroon', N, {c: [.52, .08, .16], seen: 'Chair', tags: 'library seat'}, b => { b.up(0, 0, .025, .1, .44, BLACK); for (let i = 0; i < 5; i++) { const a = i * 2 * PI / 5; b.rod([0, .1, 0], [sin(a) * .27, .05, cos(a) * .27], .02, BLACK); } const s = b.part('swivel', [0, 0, 0]); s.b(0, .44, .02, .46, .08, .46, C()); s.at(0, .58, -.22, 0, -.14, 0, () => { s.b(0, 0, 0, .44, .5, .07, C()); }); s.b(0, .3, -.24, .05, .34, .02, BLACK); for (const k of [-1, 1]) { s.rod([k * .26, .48, .1], [k * .27, .66, .08], .012, BLACK); s.b(k * .27, .66, -.02, .04, .025, .26, BLACK); } });
add('labpair', 'Lab table, two computers', N, {c: [.50, .78, .16], seen: 'Table', tags: 'computer lab green white student'}, b => { b.b(0, .72, 0, 1.2, .035, 1.3, WHITE); b.b(0, .756, .5, 1.2, .003, .3, C()); b.b(0, .756, -.5, 1.2, .003, .3, C()); b.b(0, .1, 0, 1.16, .62, .04, WHITE); for (const s of [-1, 1]) b.b(s * .57, 0, 0, .04, .72, 1.2, PAPER); for (const r of [0, PI]) b.at(0, .756, 0, r, 0, 0, () => { monitor(b, 0, 0, .14); b.b(0, 0, .42, .42, .02, .14, DARK); b.b(.3, 0, .42, .06, .025, .1, BLACK); }); });
add('tvstand', 'Television on a stand', N, {c: BLACK, text: 'Welcome', words: 'On the screen', ink: '#eaf6f4', tags: 'tv display led monitor screen'}, b => { for (const s of [-1, 1]) { b.b(s * .4, 0, 0, .06, .05, .7, C(2)); b.rod([s * .28, .04, 0], [s * .28, 1.5, 0], .025, STEEL); } b.b(0, .03, 0, .8, .04, .05, C(2)); b.b(0, .6, .05, .6, .03, .34, C(3)); b.b(0, 1.05, .05, 1.46, .86, .06, C()); b.tag(0, 1.48, .084, 1.4, .8, {ground: '#17444f', glow: true}); });
add('almira', 'Almirah, wood with glass', N, {c: [.72, .50, .28], back: true, tags: 'almirah cupboard wooden cabinet office files showcase'}, b => { const W = 1.25, H = 1.95; b.b(0, 0, -.2, W, H, .03, C(.8)); for (const s of [-1, 1]) b.b(s * (W / 2 - .02), 0, 0, .04, H, .43, C()); for (const y of [0, .62, 1.06, 1.48, H - .04]) b.b(0, y, 0, W, .04, .42, C()); b.b(0, H, 0, W + .06, .05, .47, C(.88)); for (const s of [-1, 1]) { const x = s * W / 4, w = W / 2 - .02; b.b(x, .05, .21, w, .56, .025, C(1.05)); b.b(x, .14, .225, w - .16, .38, .01, C(.88)); for (const q of [-1, 1]) b.b(x + q * (w / 2 - .035), .66, .21, .07, 1.25, .028, C(1.05)); for (const y of [.66, 1.84]) b.b(x, y, .21, w, .07, .028, C(1.05)); b.b(s * .05, 1.2, .232, .015, .14, .02, GOLD); } let n = 11; const luck = () => (n = n * 16807 % 2147483647) / 2147483647; for (const y of [.66, 1.1, 1.52]) for (let x = -.56; x < .5;) { const w = .05 + .05 * luck(); b.b(x + w / 2, y, -.02, w, .24 + .1 * luck(), .26, [[.24, .34, .46], [.62, .26, .20], [.86, .82, .70], [.30, .44, .38]][floor(luck() * 4)]); x += w + .01 + (luck() > .8 ? .1 : 0); } b.part('glass').box(-W / 2 + .08, .212, W / 2 - .08, .218, .73, 1.84, GLASS, 15); });
add('facepad', 'Biometric device', N, {on: 'wall', y: 1.2, solid: 0, c: [.13, .14, .16], text: '9:41 AM', words: 'On the screen', tags: 'attendance android tablet fingerprint face punch'}, b => { b.b(0, .03, .015, .11, .24, .03, STEEL); b.b(0, 0, .045, .22, .37, .035, C()); b.tag(0, .218, .065, .195, .266, {ink: '#eaf6f4', ground: '#1d6f8c', glow: true, bio: true}); b.b(0, .026, .066, .052, .044, .004, [.30, .75, .55], 5); b.rod([0, .358, .06], [0, .358, .068], .007, BLACK); });
add('sofa3', 'Sofa for three', N, {c: CLOTH, seen: 'Sofa', back: true, tags: 'couch seat reception'}, b => { b.b(0, .08, 0, 2.1, .3, .8, C(.8)); for (const x of [-.63, 0, .63]) { b.b(x, .36, .06, .61, .14, .64, C(1.1)); b.b(x, .46, -.27, .61, .36, .18, C(1.05)); } for (const s of [-1, 1]) b.b(s * 1.02, .08, 0, .14, .52, .82, C()); b.b(0, .08, -.37, 2.18, .66, .12, C(.9)); });
add('totem', 'Carved wooden pillar', N, {c: [.46, .28, .14], seen: 'Post', tags: 'totem sculpture lobby admin'}, b => {
  b.b(0, 0, 0, .86, .035, .86, [.18, .20, .21]);
  b.b(0, .035, 0, .82, .16, .82, [.62, .26, .20]);
  const y0 = .195;
  b.taper(0, y0, 0, .42, .38, .38, .34, .34, C(.82));
  b.taper(0, y0 + .34, 0, .38, .34, .34, .30, .56, C());
  b.b(0, y0 + .90, 0, .40, .08, .36, C(.74));
  b.taper(0, y0 + .98, 0, .34, .30, .30, .28, .58, C(1.06));
  b.b(0, y0 + 1.56, 0, .38, .09, .34, C(.72));
  b.taper(0, y0 + 1.65, 0, .30, .28, .38, .34, .48, C(1.04));
  b.taper(0, y0 + 2.13, 0, .38, .34, .44, .38, .30, C(.94));
  b.b(0, y0 + 2.43, 0, .46, .06, .40, C(.70));
  for (let r = 0; r < 4; r++) b.at(0, 0, 0, r * PI / 2, 0, 0, () => {
    for (const [y, w, h, d, k] of [[.36, .24, .18, .19, 1.12], [.70, .22, .24, .17, .88], [1.14, .26, .18, .16, 1.10], [1.46, .20, .24, .15, .86], [1.90, .26, .20, .16, 1.14], [2.26, .28, .16, .18, .92]]) {
      b.b(0, y0 + y, d, w, h, .045, C(k));
    }
    b.b(0, y0 + 1.98, .185, .20, .03, .025, C(.62));
    b.b(0, y0 + 2.08, .185, .05, .05, .025, C(.62));
  });
  b.ring(.02, y0 + 2.38, -.16, .15, .018, [.80, .74, .60], 'z', 14, 5);
  b.stop(-.42, -.42, .42, .42, 0, y0 + 2.5);
});
add('visitorchair', 'Visitor chair, maroon', N, {c: [.50, .14, .13], seen: 'Chair', tags: 'library seat office cantilever'}, b => { b.b(0, .42, .02, .47, .08, .45, C()); b.b(0, .40, .02, .43, .02, .41, BLACK); b.at(0, .55, -.23, 0, -.13, 0, () => { b.b(0, 0, 0, .42, .06, .06, C(.92)); b.b(0, .06, 0, .46, .36, .07, C()); b.b(0, .42, 0, .40, .05, .06, C(.92)); }); for (const s of [-1, 1]) { const x = s * .225; b.rod([x, .62, -.27], [x, .40, -.2], .013, BLACK); b.rod([x, .40, -.2], [x, .40, .2], .013, BLACK); b.rod([x, .40, .2], [x * 1.08, .02, .24], .013, BLACK); b.rod([x * 1.08, .02, .24], [x * 1.08, .02, -.26], .013, BLACK); } b.rod([-.243, .02, -.26], [.243, .02, -.26], .013, BLACK); });
add('plasticchair', 'Plastic chair', N, {c: [.09, .10, .11], seen: 'Chair', tags: 'seat shell'}, b => { b.b(0, .43, .02, .44, .03, .42, C()); b.at(0, .46, -.19, 0, -.2, 0, () => b.b(0, 0, 0, .43, .40, .03, C())); for (const s of [-1, 1]) for (const v of [-.17, .2]) b.rod([s * .18, .43, v], [s * .22, 0, v * 1.2], .011, STEEL, .011, 6); });
add('band', 'Long red band: two windows, two air conditioners', N, {on: 'opening', solid: 0, c: [.64, .25, .19], cut: [7.4, .72, 2.68], wide: true, tags: 'window red facade admin'}, b => { const H = 1.96; windowed(b, 7.4, .72, H, [[-.09, .06, C()], [-.13, .03, WHITE]], [-2.42, 2.42], 2.02, .84, 1.72, -.06);
  for (const s of [-1, 1]) { const x = s * 2.42; b.b(s * 3.69, .72, 0, .04, H, .26, C(.8)); for (const q of [-.33, .33]) b.b(x + q, .88, -.06, .05, 1.66, .09, WHITE); b.b(x, 1.98, -.06, 1.9, .05, .08, WHITE);
    b.b(s * .46, 1.98, .12, .8, .56, .32, PAPER); b.rod([s * .46 - .1, 2.26, .28], [s * .46 - .1, 2.26, .295], .21, DARK, .21, 14); b.b(s * .46, 1.92, .1, .7, .05, .36, [.55, .55, .54]); }
  for (const y of [.62, 2.68]) b.b(0, y, .08, 7.7, .1, .32, [.66, .56, .43]); });
add('roundlamp', 'Street lamp with a round head', N, {opts: {off: 'Switched off'}, c: [.62, .64, .65], light: 1, seen: 'Post', solid: [-.12, -.12, .12, .12, 0, 5], tags: 'road light pole led'}, (b, o) => { b.up(0, 0, .13, 0, .25, C(.9), .11, 10); b.up(0, 0, .075, .25, 4.1, C(), .055, 10); b.b(0, 3.75, .1, .34, .3, .2, C(.8)); let p = [0, 4.05, 0]; for (let i = 1; i <= 6; i++) { const a = i / 6 * PI * .62, q = [0, 4.05 + .75 * sin(a), .42 * (1 - cos(a))]; b.rod(p, q, .04, C()); p = q; } b.up(0, .12, .5, 4.72, 4.8, C(.95), .36, 14); b.up(0, .12, .36, 4.8, 4.9, C(1.05), .12, 14); b.up(0, .12, .4, 4.7, 4.72, o.off ? GREY : LAMP, .4, 14, o.off ? 0 : 5); });
add('sidewall', 'High side wall with four round holes', N, {c: [.62, .57, .51], tags: 'facade blade fin academic'}, b => {
  const W = .4, D = 7, K = 12, holes = [2.35, 5.85, 9.35, 12.85].map(y => [0, y, .66]), half = ([v, y, r], up) => Array.from({length: K + 1}, (_, i) => { const a = PI * i / K; return [v + r * cos(a), y + (up ? 1 : -1) * r * sin(a)]; });
  const part = (low, high, top) => b.prism([[-D / 2, low ? low[1] : 0], ...(low ? half(low, true).reverse() : []), [D / 2, low ? low[1] : 0], ...(top || [[D / 2, high[1]], ...half(high, false), [-D / 2, high[1]]])], -W / 2, W / 2, C(), 28);
  holes.forEach((q, i) => part(holes[i - 1], q)); part(holes[3], null, [[D / 2, 15], [D / 2 - 2.6, 15.2], [-D / 2 + 1.6, 15.7], [-D / 2 + .7, 16.6], [-D / 2, 16.9]]); for (const s of [-1, 1]) for (let v = -2.8; v < 3; v += 1.4) if (abs(v) > .7) b.b(s * (W / 2 + .002), 0, v, .006, 14.9, .02, C(.72));
  for (const [v, y, r] of holes) for (let i = 0; i < 2 * K; i++) { const p = k => [v + (r - .006) * cos(PI * k / K), y + (r - .006) * sin(PI * k / K)], [a, z] = [p(i), p(i + 1)], X = W / 2 + .02; b.face([[-X, a[1], a[0]], [X, a[1], a[0]], [X, z[1], z[0]], [-X, z[1], z[0]]], C(1.2), [0, y + 3 * (a[1] - y), v + 3 * (a[0] - v)]); }
  b.stop(-W / 2, -D / 2, W / 2, D / 2, 0, 15);
});
add('halfband', 'Red band: a window and an air conditioner', N, {on: 'opening', solid: 0, c: [.64, .25, .19], cut: [3.3, .72, 2.68], wide: true, tags: 'window red facade'}, b => { const H = 1.96; windowed(b, 3.3, .72, H, [[-.09, .06, C()], [-.13, .03, WHITE]], [.35], 1.72, .84, 1.72, -.06); for (const s of [-1, 1]) b.b(s * 1.64, .72, 0, .04, H, .26, C(.8)); for (const q of [-.28, .28]) b.b(.35 + q, .88, -.06, .05, 1.66, .09, WHITE); b.b(.35, 1.98, -.06, 1.6, .05, .08, WHITE); b.b(-1.08, 1.98, .12, .8, .56, .32, PAPER); b.rod([-1.18, 2.26, .28], [-1.18, 2.26, .295], .21, DARK, .21, 14); for (const y of [.62, 2.68]) b.b(0, y, .08, 3.5, .1, .32, [.66, .56, .43]); });
add('gap', 'Open window, no glass', N, {on: 'opening', solid: 0, c: [.60, .24, .18], cut: [3, .72, 2.68], wide: true, tags: 'hole facade'}, b => { for (const s of [-1, 1]) b.b(s * 1.48, .72, 0, .06, 1.96, .28, C()); for (const y of [.68, 2.66]) b.b(0, y, 0, 3, .05, .28, C(.9)); });
add('whitepane', 'White pane', N, {solid: 0, c: [.84, .93, .93], tags: 'glass facade academic front square'}, b => b.b(0, .6, 0, 2.2, 2.2, .02, C()));
add('bust', 'Statue, golden bust', N, {c: [.80, .54, .18], tags: 'monument head academic'}, b => { b.b(0, 0, 0, 1.3, .12, 1.0, CEMENT); b.b(0, .12, 0, 1.1, 1.25, .8, WHITE); b.b(0, 1.37, 0, 1.24, .1, .94, PAPER); b.b(0, .55, .405, .7, .5, .01, [.62, .60, .55]); const y = 1.47; b.taper(0, y, 0, .74, .34, .62, .3, .34, C()); b.taper(0, y + .34, 0, .62, .3, .2, .2, .12, C(1.05)); b.up(0, 0, .09, y + .42, y + .56, C(.95)); b.round(0, y + .72, .02, .15, .19, C(1.1), .17); b.round(0, y + .8, -.03, .17, .14, C(.7), .17); });
add('armpost', 'Signpost with an arrow and small boards', N, {c: [.10, .36, .36], ink: '#ffffff', text: 'LIBRARY', perLine: true, seen: 'Post', solid: [-.05, -.05, .05, .05, 0, 3], tags: 'direction way library'}, (b, o) => { const two = o.second !== undefined, M = [.56, .59, .60]; b.up(0, 0, .035, 0, two ? 2.95 : 4.4, [.24, .30, .30]); b.b(0, 0, 0, .5, .1, .5, CEMENT);
  const arm = (y, line) => { b.prism([[-.045, y - .21], [.045, y - .21], [.045, y + .21], [-.045, y + .21]], -1.2, .1, C()); b.quad([-1.2, y - .21, .045], [-1.2, y + .21, .045], [-1.5, y, .045], [-1.5, y, .045], C()); b.quad([-1.2, y - .21, -.045], [-1.5, y, -.045], [-1.5, y, -.045], [-1.2, y + .21, -.045], C()); for (const r of [0, PI]) b.tag(-.55, y, r ? -.05 : .05, 1.15, .32, {r, line}); };
  arm(1.93, 0); if (two) b.at(0, 0, 0, o.second * PI / 180, 0, 0, () => arm(2.48, 1)); // the second arm, turned so many degrees from the first
  for (const [y, h] of two ? [[1.93, .25], [2.48, .25]] : [[1.93, .25], [3.91, .13], [3.36, .13], [2.91, .13], [1.48, .13]]) { b.up(0, 0, .058, y - h, y + h, M, .058, 14); for (const e of [-h, h - .02]) b.up(0, 0, .068, y + e, y + e + .02, [.45, .47, .48], .068, 14); } // round metal sleeves hold the boards
  if (!two) for (const [x, y, a] of [[.24, 3.75, -.5], [-.2, 3.2, .4], [.2, 2.75, -.4], [.2, 1.32, 0]]) b.at(x, y, 0, 0, 0, a, () => { b.b(0, 0, 0, .44, .32, .02, [.62, .66, .64]); b.b(0, .03, 0, .38, .26, .03, C(.8)); }); });
add('stake', 'Small board on a stick', N, {c: [.36, .17, .13], solid: 0, tags: 'sign garden'}, b => { b.up(0, 0, .012, 0, .8, [.3, .3, .28]); b.at(0, .95, 0, 0, 0, PI / 4, () => b.b(0, -.16, 0, .32, .32, .015, C())); });
add('neem', 'Neem tree with an iron guard', N, {c: [.27, .42, .18], seen: 'Post', solid: [-.4, -.4, .4, .4, 0, 2], tags: 'plant green big'}, b => { const T = [.40, .27, .19]; b.rod([0, 0, 0], [-.12, 2.2, 0], .2, T, .15, 7); b.rod([-.12, 2.15, 0], [-.35, 2.9, .1], .14, T, .1, 6); for (const [x, y, v] of [[-2.2, 4.9, .5], [1.6, 5, -.6], [-.6, 5.4, 1.3], [-.9, 5.5, -1.4], [2.3, 4.2, .7]]) b.rod([-.25, 2.75, .05], [x, y, v], .085, T, .025, 5); let i = 0; for (const [x, y, v, r, m] of [[-2.3, 5.1, .5, 1.25, .92], [1.7, 5.2, -.6, 1.3, .9], [-.5, 5.7, 1.4, 1.2, 1], [-.9, 5.8, -1.5, 1.2, .86], [2.6, 4.5, .8, .95, 1.02], [0, 6.4, 0, 1.45, 1.12], [-3.2, 4.5, -.3, .75, .96], [1.1, 6.2, .9, .95, 1.18], [-1.6, 6.3, .3, .95, 1.12], [3.3, 5.1, -.2, .7, 1.06]]) crown(b, x, y, v, r * 1.1, r * .75, m, ++i * 5 + 1); for (let k = 0; k < 12; k++) { const a = k * PI / 6; b.rod([.38 * sin(a), 0, .38 * cos(a)], [.38 * sin(a), 1.35, .38 * cos(a)], .012, [.34, .16, .12], .012, 4); } for (const y of [.12, .7, 1.3]) b.ring(0, y, 0, .38, .014, [.34, .16, .12], 'y', 14, 4); });
add('planter', 'Round planter, yellow and white', N, {c: [.86, .72, .30], tags: 'brick plant bed'}, b => { const n = 28; for (let j = 0; j < 4; j++) for (let i = 0; i < n; i++) { const a = (i + (j % 2) * .5) * 2 * PI / n; b.at(2 * sin(a), j * .17, 2 * cos(a), a, 0, 0, () => b.b(0, 0, 0, .38, .165, .16, (i + j) % 2 ? C() : [.94, .92, .84])); } b.up(0, 0, 1.92, 0, .62, [.36, .28, .20], 1.92, 20); for (const [x, v, r] of [[0, 0, .8], [.9, .5, .55], [-.8, .6, .6], [.2, -1, .6]]) b.ball(x, .95, v, r, r * .7, [.22, .40, .18], .2, r * 20); b.stop(-1.9, -1.9, 1.9, 1.9, 0, .8); });
add('quarters', 'Two-storey building with balconies', N, {c: [.72, .58, .47], tags: 'hostel house block', opts: {hollow: 'Left wing can be walked in'}}, (b, o) => {
  const block = x => { b.b(x, 0, 0, 13, 7, 8.5, C()); b.b(x, 7, 0, 13.3, .3, 8.8, C(.72)); b.b(x + (x < 0 ? -4.6 : 4.6), 7, 1, 3.2, 1.7, 3.4, C(.95)); b.b(x + (x < 0 ? -4.6 : 4.6), 8.7, 1, 3.5, .16, 3.7, C(.7)); for (const y of [.35, 3.65]) { b.b(x, y, 4.26, 9.4, 2.7, .03, [.17, .13, .12]); for (let i = 0; i < 5; i++) { const q = x - 3.8 + i * 1.9; b.b(q, y, 4.28, .85, 2.1, .03, i % 2 ? [.30, .17, .13] : [.52, .56, .56]); } b.b(x, y - .15, 4.75, 9.6, .16, 1, C(.86)); for (let i = 0; i <= 4; i++) b.b(x - 4.7 + i * 2.35, y, 5.15, .22, 2.75, .2, C(1.04)); b.b(x, y + .95, 5.2, 9.4, .06, .05, C(.6)); for (let i = 0; i < 30; i++) b.b(x - 4.6 + i * .317, y, 5.2, .025, .95, .025, C(.55)); b.b(x, y + 2.7, 4.75, 9.6, .2, 1.05, C(.86)); } for (const y of [1.2, 4.6]) for (const s of [-1, 1]) { b.b(x + s * 5.7, y, 4.26, .9, 1.2, .05, [.44, .20, .16]); b.b(x + s * 5.7, y + .06, 4.28, .78, 1.08, .05, [.56, .62, .62]); } if (o.hollow && x < 0) for (const q of [[x - 6.5, -4.25, x + 6.5, -4.15], [x - 6.5, 4.15, x + 6.5, 5.3], [x - 6.5, -4.25, x - 6.4, 5.3], [x + 6.4, -4.25, x + 6.5, 5.3]]) b.stop(...q, 0, 7); else b.stop(x - 6.5, -4.25, x + 6.5, 5.3, 0, 7); };
  block(-11); block(11); b.b(0, 0, -.6, 9.2, 5.9, 6.6, C(.97)); b.b(0, 5.9, -.6, 9.4, .22, 6.8, C(.72)); for (const x of [-2.4, 0, 2.4]) { b.b(x, 4.1, 2.72, 1.9, 1, .04, WHITE); b.b(x, 4.18, 2.74, 1.74, .84, .04, [.50, .58, .60]); } b.b(1.4, 0, 4, 5.4, 3, 2.6, C(1.02)); b.b(1.4, 3, 4, 5.7, .2, 2.9, C(.75)); 
  { const X = -.35, V = 5.3, F = C(.62), D = [.36, .20, .15]; /* the front door: flat in the wall, with a frame, a pane, a handle, a step and a small roof (Hostel.DOOR) */ b.b(X, .1, V + .012, 1.0, 2.05, .03, D); for (const s of [-1, 1]) b.b(X + s * .55, 0, V + .03, .1, 2.25, .09, F); b.b(X, 2.15, V + .03, 1.2, .1, .09, F); b.b(X, 1.25, V + .03, .56, .66, .02, [.50, .58, .60]); b.b(X, .3, V + .03, .72, .66, .015, D.map(q => q * .8)); b.rod([X + .4, 1.0, V + .075], [X + .4, 1.2, V + .075], .016, STEEL); b.b(X, 0, V + .3, 1.5, .08, .6, C(.8)); b.b(X, 2.42, V + .32, 1.6, .09, .66, C(.72)); }
  b.stop(-4.6, -3.9, 4.6, 5.3, 0, 6);
});
// The hostels after the institute's film of them and the satellite picture: two wings of two storeys with railed balconies front and back, and between them,
// one storey high, the entrance with its deep flat roof and the mess. [solid]: nothing inside. Their middle is the middle of the block, the front looks to +v
{ const BEIGE = [.80, .71, .60], BAND = [.62, .31, .27], BAR = [.11, .11, .12], PANE = [.20, .24, .25], FRAME = [.80, .80, .77], bars = (b, x1, x2, y, v) => { const n = round((x2 - x1) / .17); b.b((x1 + x2) / 2, y + .92, v, x2 - x1, .05, .05, BAR); b.b((x1 + x2) / 2, y + .06, v, x2 - x1, .035, .035, BAR); b.b((x1 + x2) / 2, y + .62, v, x2 - x1, .025, .025, BAR); for (let i = 1; i < n; i++) b.b(mix(x1, x2, i / n), y + .06, v, .02, i % 4 === 2 ? .56 : .86, .02, BAR); },
    pane = (b, x, y, v, w, h, s = 1) => { b.b(x, y - .05, v + s * .02, w + .12, h + .1, .05, FRAME); b.b(x, y, v + s * .05, w, h, .02, PANE); b.b(x, y, v + s * .062, .05, h, .02, FRAME); for (let i = 1; i < 6; i++) b.b(x, y + h * i / 6, v + s * .075, w, .012, .012, BAR); };
  add('hostelwing', 'Hostel wing, two storeys with balconies', N, {c: BEIGE, tags: 'house block quarters', opts: {hollow: 'Ground floor can be walked in', solar: 'Solar panels on the roof'}}, (b, o) => {
    const W = 13 + (o.long || 0), D = 17, w = W / 2, d = D / 2, T = .12, H = 7, n_ = round(W / 4.4), U = W / n_, e = o.stair ? 1.3 : .65, q = w - 2.95, seen_ = (i, s) => o.hollow && o.rooms && i === 0; // [rooms]: the windows of the first room on either side can be looked through
    const N_ = o.stair ? 2.15 : 1.4; if (o.hollow) { if (o.stair) { const z1 = o.stair > 0 ? .25 : -5.85, z2 = z1 + 5.6; b.box(-w, -d, q, d, 3.5, H, C()); b.box(q, -d, w, z1, 3.5, H, C()); b.box(q, z2, w, d, 3.5, H, C()); b.box(w - T, z1, w, z2, 3.5, H, C()); b.box(q, z1, w - T, z2, H - .14, H, C()); } /* room for the stairs at the end of the corridor, on this side of it */ else b.b(0, 3.5, 0, W, H - 3.5, D, C()); for (const s of [-1, 1]) if (o.rooms) { const x = -w + U / 2 + .65, z = s * (d - T / 2); b.box(-w, z - T / 2, x - .7, z + T / 2, 0, 3.5, C()); b.box(x + .7, z - T / 2, w, z + T / 2, 0, 3.5, C()); b.box(x - .7, z - T / 2, x + .7, z + T / 2, 0, .9, C()); b.box(x - .7, z - T / 2, x + .7, z + T / 2, 2.05, 3.5, C()); } else b.b(0, 0, s * (d - T / 2), W, 3.5, T, C()); for (const s of [-1, 1]) { b.b(-w + T / 2, 0, s * (d + N_) / 2, T, 3.5, d - N_, C()); b.b(w - T / 2, 0, s * (d + e) / 2, T, 3.5, d - e, C()); } b.b(w - T / 2, 0, 0, T, .9, e * 2, C()); b.b(w - T / 2, 2.2, 0, T, 1.3, e * 2, C()); b.b(-w + T / 2, 3, 0, T, .5, N_ * 2, C()); for (const s of [-1, 1]) { b.stop(-w, s > 0 ? d - .2 : -d - 1.5, w, s > 0 ? d + 1.5 : -d + .2, 0, H); b.stop(w - .2, s > 0 ? e : -d, w, s > 0 ? d : -e, 0, H); } }
    else { b.b(0, 0, 0, W, H, D, C()); b.stop(-w, -d - 1.45, w, d + 1.45, 0, H); }
    if (o.raised) { b.b(0, -o.raised, 0, W + .06, o.raised, D + 2.9, C(.6)); for (const s of [-1, 1]) b.stop(-w, s > 0 ? d - .2 : -d - 1.5, w, s > 0 ? d + 1.5 : -d + .2, -o.raised, 0); } // on a plinth
    for (const s of [-1, 1]) for (let y = .85; y < H - .3; y += .88) { const v1 = o.stair && s < 0 && y < 3.4 ? N_ : o.hollow && s > 0 && y > .8 && y < 2.3 ? e + .1 : 0; if (v1) for (const z of [-1, 1]) b.b(s * (w + .002), y, z * (d + v1) / 2, .014, .022, d - v1, C(.70)); else b.b(s * (w + .002), y, 0, .014, .022, D, C(.70)); } // the grooves
    for (const s of [-1, 1]) for (const v of [-5.2, 5.2]) for (const y of [1.05, 4.55]) b.at(s * w, 0, v, s * PI / 2, 0, 0, () => { pane(b, 0, y, 0, 1.2, 1.25); b.b(0, y + 1.42, .22, 1.6, .06, .46, C(.9)); });
    for (const s of [-1, 1]) { // the balconies
      for (const y of [0, 3.5]) { b.b(0, y, s * (d + .70), W, y ? .16 : .34, 1.42, C(.82)); b.b(0, y ? y - .22 : 0, s * (d + 1.42), W + .04, y ? .50 : .36, .10, BAND); }
      b.b(0, H - .12, s * (d + .74), W + .3, .14, 1.62, C(.86)); b.b(0, H - .18, s * (d + 1.52), W + .32, .42, .08, BAND);
      for (const x of Array.from({length: n_ + 1}, (_, k) => k ? k < n_ ? -w + U * k : w - .08 : -w + .08)) b.b(x, .3, s * (d + .74), .16, H - .4, 1.40, C(.97));
      for (let k = 0; k < n_; k++) for (const y of [.34, 3.66]) { const i = k - 1, x = -w + U * (k + .5); bars(b, x - U / 2 + .08, x + U / 2 - .08, y, s * (d + 1.38)); b.b(x - 1.1, y, s * (d + .02), .92, 2.1, .05, [.16, .10, .08]); b.b(x - 1.1, y, s * (d + .01), 1.06, 2.17, .04, FRAME); if (y < 1 && seen_(k, s)) { for (const g of [-.73, 0, .73]) b.b(x + .65 + g, .85, s * d, .06, 1.22, .10, FRAME); for (const g of [.85, 2.02]) b.b(x + .65, g, s * d, 1.5, .06, .10, FRAME); for (let g = 1; g < 7; g++) b.b(x + .65, .85 + g * .172, s * (d + .05), 1.45, .012, .012, BAR); for (let g = 1; g < 10; g++) b.b(x - .08 + g * .146, .85, s * (d + .05), .012, 1.2, .012, BAR); } else pane(b, x + .65, y + .85, s * d, 1.45, 1.2, s); if ((i + (y > 1) + s) % 2) { b.rod([x - 1.9, y + 1.6, s * (d + 1.1)], [x + 1.9, y + 1.55, s * (d + 1.1)], .006, BAR, .006, 4); [[-.9, .5, .55, [.30, .42, .58]], [-.2, .42, .62, [.78, .74, .66]], [.7, .62, .48, [.66, .34, .22]]].forEach(([q, ww, h, col]) => b.b(x + q, y + 1.57 - h, s * (d + 1.1), ww, h, .015, col)); } }
    }
    b.b(0, H, 0, W + .1, .1, D + .1, C(.72)); for (const s of [-1, 1]) { b.b(s * (w - .06), H, 0, .16, .62, D, C(.92)); b.b(0, H, s * (d - .06), W, .62, .16, C(.92)); } b.b(-w + 2.4, H, -d + 2.6, 3.4, 2.5, 3.8, C(.94)); b.b(-w + 2.4, H + 2.5, -d + 2.6, 3.8, .16, 4.2, C(.70)); b.up(3.4, -5.6, .62, H + .1, H + 1.5, [.12, .13, .14], .62, 16); // the stairs' head and a water tank
    if (o.solar) for (const v of [-1.6, 1.4, 4.4]) for (const x of [-1.4, 2.8]) b.at(x, H + .5, v, 0, .36, 0, () => { b.b(0, 0, 0, 3.8, .05, 1.9, [.12, .18, .34]); for (let i = 0; i <= 4; i++) b.b(-1.9 + i * .95, .05, 0, .03, .006, 1.9, STEEL); });
  });
  add('hostelfront', 'Hostel entrance, with its deep flat roof', N, {c: BEIGE, text: 'BOYS HOSTEL', words: 'Its name', ink: '#4c4742', tags: 'porch canopy mess', opts: {solid: 'Nothing inside'}}, (b, o) => {
    const w = 5.9, d = 6.6, F = d + 3.4; // the block, and how far its roof reaches out over the porch
    if (o.solid) { b.b(0, 0, 0, w * 2, 3.3, d * 2, C()); for (const s of [-1, 1]) for (let y = .85; y < 3.2; y += .88) b.b(s * (w + .002), y, 0, .014, .022, d * 2, C(.70)); for (const s of [-1, 1]) for (const v of [-3.6, .6]) b.at(s * w, 0, v, s * PI / 2, 0, 0, () => pane(b, 0, 1.05, 0, 1.5, 1.25)); for (const s of [-1, 1]) { b.b(s * 3.6, .85, d + .02, 3.5, 1.95, .05, FRAME); for (const x of [-1.15, 0, 1.15]) b.b(s * 3.6 + x, .92, d + .05, 1.05, 1.8, .02, PANE); } b.b(0, 0, d + .02, 2.5, 2.8, .06, FRAME); for (const s of [-1, 1]) b.b(s * .58, .08, d + .06, 1.02, 2.1, .02, PANE); b.stop(-w, -d, w, d + .1, 0, 3.4); }
    const E_ = o.raised ? d - .86 : d; b.b(0, 3.42, (F - E_) / 2, w * 2 + .5, .16, E_ + F + .3, C(.70)); for (const s of [-1, 1]) b.b(s * (w + .2), 2.95, (F - E_) / 2, .14, .98, E_ + F + .3, C()); /* its roof ends where the corridor's begins */ b.b(0, 2.95, F + .12, w * 2 + .5, .98, .14, C()); b.b(0, o.raised ? 3.42 : 2.95, -E_ - .1, w * 2 + .5, o.raised ? .51 : .98, .14, C()); b.b(0, 3.91, (F - E_) / 2, w * 2 + .56, .05, E_ + F + .36, C(.62)); b.b(0, 2.96, d + 1.8, w * 2 + .2, .06, 3.3, [.88, .87, .83]);
    for (const s of [-1, 1]) { b.b(s * (w - .1), 0, F - .35, .42, 3, .42, C(1.05)); b.stop(s * (w - .1) - .22, F - .57, s * (w - .1) + .22, F - .13, 0, 3); } const Q = o.raised || 0; b.b(0, -Q, d + 1.75, w * 2 + .4, .15 + Q, 3.4, [.66, .65, .62]); b.stop(-w - .2, d + .05, w + .2, d + 3.45, -Q, .15, true); if (Q) for (const i of [1, 2]) { const y = .15 - i * (.15 + Q) / 3; b.box(-2.6, F + .05, 2.6, F + .05 + i * .36, -Q, y, [.60, .59, .56].map(q => q * (i > 1 ? .94 : 1))); b.stop(-2.6, F + .05, 2.6, F + .05 + i * .36, -Q, y, true); } else { b.b(0, 0, F + .42, 5.2, .075, .7, [.60, .59, .56]); b.stop(-2.6, F + .07, 2.6, F + .77, 0, .075, true); }
    b.tag(0, 3.43, F + .20, 5.4, .46, {fit: true, bare: true, raised: .05}); b.b(-w - .06, -Q, d - .5, .09, 3 + Q, .09, [.72, .70, .66]);
  });
  add('hostelback', 'Hostel mess and kitchen, one storey', N, {c: BEIGE, tags: 'block dining', opts: {solid: 'Nothing inside'}}, (b, o) => {
    const w = 5.6, d = 9.6, e = o.raised ? .8 : 0; if (o.solid) { b.b(0, 0, 0, w * 2, 3.3, d * 2, C()); b.stop(-w, -d, w, d, 0, 3.4); for (const s of [-1, 1]) for (const v of [-6, -1, 4]) b.at(s * w, 0, v, s * PI / 2, 0, 0, () => pane(b, 0, 1.05, 0, 1.5, 1.25)); }
    for (const s of [-1, 1]) for (let y = .85; y < 2.9; y += .88) if (o.solid) b.b(s * (w + .002), y, 0, .014, .022, d * 2, C(.70)); b.b(0, 3.42, -e / 2, w * 2 + .5, .16, d * 2 + .4 - e, C(.70)); for (const s of [-1, 1]) { b.b(s * (w + .2), 2.95, -e / 2, .14, .98, d * 2 + .4 - e, C()); b.b(0, e && s > 0 ? 3.42 : 2.95, s * (d + .13) - (s > 0 ? e : 0), w * 2 + .5, e && s > 0 ? .51 : .98, .14, C()); } b.b(0, 3.91, -e / 2, w * 2 + .56, .05, d * 2 + .46 - e, C(.62)); b.up(3.6, -d + 2, .14, 3.9, 5.2, [.42, .40, .38], .14, 10); b.up(3.6, -d + 2, .22, 5.2, 5.28, [.42, .40, .38], .22, 10);
  });
  add('staffquarter', 'Staff quarter, weathered', N, {c: [.66, .61, .53], tags: 'house home flat'}, b => {
    const P = (x, v, w, d, h, k = 1) => { b.b(x, 0, v, w, h, d, C(k)); b.b(x, h, v, w + .36, .16, d + .36, C(k * .74)); b.stop(x - w / 2, v - d / 2, x + w / 2, v + d / 2, 0, h); }; P(-.6, 4.6, 6.6, 8.2, 6.4); P(.8, -4.4, 6, 8.6, 6.4, .96); P(2.4, .3, 3.4, 3.2, 8.6, 1.05); P(-3.2, -2.6, 2, 4, 3.2, .92);
    for (const [x, s, v] of [[2.7, 1, 4.2], [2.7, 1, 7], [-3.9, -1, 3.2], [-3.9, -1, 6.4], [3.8, 1, -3.4], [3.8, 1, -6.6]]) for (const y of [1, 4.1]) b.at(x, 0, v, s * PI / 2, 0, 0, () => { pane(b, 0, y, 0, 1.2, 1.2); b.b(0, y + 1.38, .24, 1.6, .07, .5, C(.84)); }); for (const y of [1, 4.1]) { b.at(0, 0, 8.7, 0, 0, 0, () => { pane(b, 1, y, 0, 1.2, 1.2); }); } b.b(-1.6, 0, 8.72, .95, 2.1, .05, [.30, .20, .14]); b.b(-1.6, 2.3, 9.05, 1.6, .08, .8, C(.8));
    for (const [x, y, v, w, h] of [[2.71, .2, 5.6, .02, 5.4], [-3.91, 1.2, 4.8, .02, 4.6], [3.81, .4, -5, .02, 5.6]]) b.b(x, y, v, w, h, .5, C(.62)); // where the rain runs down
  }); }
add('washtrough', 'Wash trough with taps, tiled', N, {c: [.86, .84, .80], back: true, tags: 'sink basin brush hostel tap'}, b => { const W = 2.9; b.b(0, .02, -.24, W, 2.0, .03, [.80, .82, .80], 2); b.b(0, .70, .02, W, .06, .56, C(.9)); b.b(0, .76, .28, W, .13, .05, C()); b.b(0, .76, -.21, W, .13, .05, C()); for (const s of [-1, 1]) b.b(s * (W / 2 - .025), .76, .03, .05, .13, .5, C()); b.b(0, .762, .03, W - .1, .012, .44, [.62, .64, .62]); for (const s of [-1, 1]) b.b(s * (W / 2 - .12), 0, .06, .1, .7, .4, C(.86)); for (const x of [-.95, 0, .95]) { b.rod([x, 1.14, -.22], [x, 1.14, -.06], .016, STEEL); b.rod([x, 1.14, -.06], [x, 1.06, -.05], .014, STEEL); b.b(x, 1.16, -.12, .09, .015, .02, STEEL); } b.rod([-W / 2, 1.14, -.215], [W / 2, 1.14, -.215], .011, [.70, .70, .68]); b.rod([.3, .7, 0], [.3, .06, .02], .03, [.24, .25, .26]); b.b(-1.3, 1.42, -.17, .5, .02, .12, C(.8)); b.b(-1.4, 1.44, -.17, .09, .035, .06, [.36, .62, .46]); b.b(.5, 1.5, -.215, .5, .62, .012, [.56, .68, .72]); });
add('broom', 'Broom, lying by the wall', N, {c: [.66, .52, .26], solid: 0, tags: 'jharu sweep clean'}, b => { b.rod([-.55, .03, 0], [-.12, .03, .01], .018, [.62, .18, .20], .02, 8); let n = 5; const l = () => (n = n * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 26; i++) { const a = (l() - .5) * .34; b.rod([-.14, .025, .01], [.42 + l() * .16, .012 + l() * .03, .01 + a], .004, C(.8 + l() * .4), .002, 3); } });
add('litterbucket', 'Bucket full of litter', N, {c: [.70, .24, .20], tags: 'bin rubbish trash hostel'}, b => { b.up(0, 0, .13, 0, .30, C(), .17, 14); b.up(0, 0, .18, .30, .32, C(.8), .18, 14); let n = 11; const l = () => (n = n * 16807 % 2147483647) / 2147483647, K = [[.90, .86, .76], [.86, .56, .20], [.30, .50, .62], [.76, .78, .80], [.46, .34, .22]]; for (let i = 0; i < 11; i++) { const a = l() * 6.3, r = l() * .11; b.at(cos(a) * r, .27 + l() * .1, sin(a) * r, l() * 6, l() - .5, l() - .5, () => b.b(0, 0, 0, .10 + l() * .08, .05, .08, K[i % 5])); } for (let i = 0; i < 9; i++) { const a = l() * 6.3, r = .24 + l() * .28; b.at(cos(a) * r, .004, sin(a) * r, l() * 6, 0, 0, () => b.b(0, 0, 0, .04 + l() * .06, .008, .03 + l() * .03, K[(i * 2) % 5])); } });
add('clothesline', 'Clothes drying before a window', N, {c: [.80, .52, .20], solid: 0, y: 1.98, on: 'wall', tags: 'towel gamcha hostel'}, b => { b.rod([-.95, 0, .22], [.95, -.03, .22], .005, [.86, .86, .82], .005, 5); for (const s of [-1, 1]) b.rod([s * .95, 0, .0], [s * .95, 0, .22], .006, STEEL, .006, 5); const cloth = (x, w, h, c, z = 0) => { const n = 7, at = (i, y) => [x + w * (i / n - .5), y, .22 + z + .025 * sin(i * 1.7 + x * 9) * (1 - y / -h * .2)]; for (let i = 0; i < n; i++) b.face([at(i, -.01), at(i + 1, -.01), at(i + 1, -h - .02 * sin(i * 2.1)), at(i, -h - .02 * sin(i * 2.1 - 2.1))], c, [x, -h / 2, -4]); }; cloth(-.5, .72, .78, C()); cloth(.16, .46, .62, [.72, .76, .78], .02); cloth(.66, .42, .70, [.24, .34, .52]); });
add('tabletennis', 'Table tennis table', N, {c: [.12, .20, .34], seen: 'Table', tags: 'ping pong common room game'}, b => { b.b(0, .72, 0, 1.52, .035, 2.74, C()); for (const s of [-1, 1]) { b.b(s * .75, .756, 0, .02, .002, 2.74, WHITE); b.b(0, .756, s * 1.36, 1.52, .002, .02, WHITE); } b.b(0, .756, 0, .008, .002, 2.74, WHITE); for (const x of [-1, 1]) for (const v of [-.95, .95]) b.b(x * .6, 0, v, .05, .72, .05, [.62, .42, .22]); for (const v of [-.95, .95]) b.b(0, .3, v, 1.2, .05, .04, [.62, .42, .22]); for (const s of [-1, 1]) b.b(s * .84, .74, 0, .02, .18, .02, BLACK); for (let i = 0; i <= 5; i++) b.b(0, .765 + i * .029, 0, 1.68, .003, .003, BLACK); for (let i = 0; i <= 42; i++) b.b(-.84 + i * .04, .765, 0, .002, .145, .002, BLACK); b.b(0, .905, 0, 1.68, .012, .006, WHITE); for (const [x, v, a] of [[.4, .9, .5], [-.35, -1.0, 2.2]]) b.at(x, .757, v, a, 0, 0, () => { b.up(0, 0, .078, 0, .012, [.74, .20, .16], .078, 14); b.b(0, 0, .11, .026, .014, .09, [.70, .50, .28]); }); b.round(.12, .775, .8, .02, .02, [.95, .55, .18]); });
add('laundry', 'Basket of washing', N, {c: [.62, .70, .74], tags: 'clothes hostel bucket tub'}, b => { b.up(0, 0, .20, 0, .30, C(), .27, 16); b.up(0, 0, .285, .30, .325, C(.85), .285, 16); for (const [x, v, r, y, c] of [[-.08, .04, .17, .34, [.78, .74, .66]], [.10, -.05, .15, .36, [.30, .42, .58]], [.02, .12, .13, .39, [.70, .36, .24]], [-.14, -.12, .11, .33, [.40, .50, .36]]]) b.round(x, y, v, r, .08, c, r * .8); });
add('messpots', 'Steel vessels with food, on a table', N, {c: STEEL, on: 'top', tags: 'kitchen handi rice dal serving mess'}, b => { const pot = (x, v, r, h, food) => { b.up(x, v, r, 0, h, C(), r * 1.04, 18); b.up(x, v, r * 1.12, h, h + .012, C(1.1), r * 1.12, 18); b.up(x, v, r * .96, h + .012, h + .016, food, r * .96, 18); }; pot(-.62, 0, .22, .24, [.94, .92, .86]); pot(-.1, .04, .18, .20, [.86, .62, .16]); pot(.34, -.03, .16, .17, [.44, .30, .14]); for (let i = 0; i < 9; i++) b.up(.78, .02, .13, i * .012, i * .012 + .008, C(.9 + i % 2 * .16), .145, 16); b.rod([-.55, .25, .05], [-.32, .44, .16], .009, C(1.1), .009, 6); b.rod([-.06, .21, .04], [.1, .40, .16], .009, C(1.1), .009, 6); });
add('degchi', 'Huge cooking pot', N, {c: [.80, .80, .78], on: 'top', opts: {tilted: 'Lies on its side to dry'}, tags: 'kitchen vessel aluminium hostel mess handi'}, (b, o) => { const pot = () => { b.up(0, 0, .42, 0, .50, C(), .46, 26); b.up(0, 0, .49, .50, .525, C(1.12), .49, 26); b.up(0, 0, .43, .526, .53, C(.34), .43, 26); for (const s of [-1, 1]) b.rod([s * .47, .36, -.09], [s * .47, .36, .09], .016, C(.8), .016, 6); }; if (o.tilted) b.at(0, .30, -.12, 0, 1.12, 0, pot); else { pot(); b.up(0, 0, .47, .535, .56, C(1.05), .10, 24); b.up(0, 0, .035, .56, .60, C(.7), .035, 8); } });
add('platestack', 'Steel plates in high stacks', N, {c: STEEL, on: 'top', tags: 'thali kitchen hostel mess dishes'}, b => { for (const [x, v, n, r] of [[-.36, .02, 17, .15], [0, -.04, 22, .15], [.36, .03, 13, .15]]) { for (let i = 0; i < n; i++) b.up(x + .006 * sin(i * 2.3), v + .006 * cos(i * 1.7), r - .02, i * .014, i * .014 + .009, C(.86 + i % 3 * .09), r, 16); } for (const [x, v, h] of [[-.18, .24, .11], [-.06, .25, .11], [-.12, .24, .22], [.20, .25, .11]]) b.up(x, v, .037, h - .11, h, C(1.05), .044, 10); });
add('kitchenjars', 'Tins, a mixer and a jug', N, {c: STEEL, on: 'top', tags: 'kitchen hostel mess masala'}, b => { for (const [x, v, r, h] of [[-.52, -.04, .11, .30], [-.27, -.05, .11, .26], [-.40, .16, .085, .20]]) { b.up(x, v, r, 0, h, C(), r, 16); b.up(x, v, r * 1.04, h, h + .03, C(1.15), r * 1.0, 16); } b.up(.02, -.02, .10, 0, .15, [.92, .92, .90], .085, 12); b.up(.02, -.02, .07, .15, .36, C(1.1), .085, 14); b.up(.02, -.02, .088, .36, .39, [.10, .11, .12], .08, 14); b.up(.36, .04, .075, 0, .22, [.90, .89, .86], .09, 14); b.up(.36, .04, .094, .22, .26, [.88, .36, .48], .07, 14); b.rod([.45, .06, .04], [.46, .19, .04], .010, [.90, .89, .86], .010, 6); });
add('ricesacks', 'Sacks of rice, stacked', N, {c: [.86, .40, .16], tags: 'kitchen store bag hostel mess'}, b => { for (let i = 0; i < 5; i++) { const k = i % 2 ? .95 : 1.04, x = .02 * sin(i * 2.1); b.at(x, i * .165, .01 * cos(i * 3), .05 * sin(i * 1.7), 0, 0, () => { b.taper(0, .02, 0, .72, .46, .64, .38, .13, C(k)); b.taper(0, .0, 0, .60, .36, .72, .46, .03, C(k * .8)); b.b(0, .02, .232, .34, .09, .012, [.94, .90, .82]); for (const s of [-1, 1]) b.b(s * .35, .05, 0, .05, .06, .24, [.92, .86, .74]); }); } });
add('chipbox', 'Open cartons of chips', N, {c: [.76, .58, .40], tags: 'snacks packets kitchen store hostel mess'}, b => { const K = [[.86, .24, .18], [.94, .74, .18], [.22, .48, .72], [.30, .58, .30]], one = (x, y, v, r, k) => b.at(x, y, v, r, 0, 0, () => { b.b(0, 0, 0, .52, .30, .38, C(.98)); b.b(0, .30, 0, .47, .003, .33, C(.42)); for (const s of [-1, 1]) { b.at(0, .30, s * .19, 0, s * .9, 0, () => b.b(0, 0, s * .06, .50, .012, .13, C(1.06))); } for (let i = 0; i < 6; i++) b.at(-.19 + i * .075, .20, .04 * sin(i * 3 + k), .3 * sin(i * 2 + k), 0, .16 * sin(i * 5), () => b.taper(0, 0, 0, .15, .03, .13, .05, .19, K[(i + k) % 4])); }); one(0, 0, 0, .08, 0); one(.58, 0, .05, -.12, 2); b.at(-.02, 0, .52, .5, 0, 0, () => b.b(0, 0, 0, .46, .34, .36, C(.9))); b.at(.56, .0, .52, -.2, 0, 0, () => { b.b(0, 0, 0, .44, .24, .32, [.70, .20, .18]); for (let i = 0; i < 12; i++) b.up(-.16 + i % 4 * .107, -.09 + (i / 4 | 0) * .09, .034, .10, .32, [.18, .30, .16], .016, 8); }); });
add('hostelbed', 'Hostel bed, iron frame', N, {c: [.26, .30, .46], opts: {bare: 'Only the board', flowers: 'Sheet with flowers'}, tags: 'cot sleep room mattress'}, (b, o) => { // the head at -v
  const F = [.09, .09, .10], B = [.72, .62, .48]; for (const s of [-1, 1]) { b.b(s * .46, 0, -1.0, .04, 1.0, .04, F); b.b(s * .46, 0, 1.0, .04, .62, .04, F); b.b(s * .46, .36, 0, .04, .05, 2.0, F); } for (const y of [.62, .96]) b.b(0, y, -1.0, .96, .04, .04, F); b.b(0, .66, -1.0, .90, .30, .02, B); b.b(0, .36, 1.0, .92, .05, .04, F); b.b(0, .58, 1.0, .96, .04, .04, F); b.b(0, .40, 0, .90, .03, 1.96, [.45, .36, .28]); if (o.bare) return;
  const M = o.flowers ? [.66, .16, .22] : [.72, .73, .76]; b.b(0, .43, .02, .92, .13, 1.90, M); b.b(0, .30, .10, .945, .255, 1.70, M);
  if (o.flowers) { for (let i = 0; i < 6; i++) for (let k = 0; k < 11; k++) { const x = -.38 + i * .152 + (k % 2) * .05, v = -.68 + k * .155; if (x > .44) continue; for (const a of [0, PI / 3, 2 * PI / 3]) b.at(x, .556, v, a, 0, 0, () => b.b(0, 0, 0, .085, .008, .022, [.92, .90, .84])); } for (const s of [-1, 1]) for (let k = 0; k < 10; k++) b.b(s * .474, .36 + (k % 2) * .09, -.62 + k * .16, .008, .05, .05, [.92, .90, .84]); }
  else for (let i = 0; i < 5; i++) { b.b(-.37 + i * .185, .556, .02, .085, .006, 1.90, C()); if (i % 4 === 0) b.b((i ? 1 : -1) * .474, .32, .10, .006, .10, 1.70, C()); }
  b.taper(0, .555, -.72, .62, .36, .50, .26, .11, o.flowers ? [.82, .80, .74] : [.34, .56, .66]); });
add('mouldchair', 'Plastic chair with arms, moulded', N, {c: [.33, .14, .11], seen: 'Chair', tags: 'neelkamal seat hostel mess'}, b => { b.taper(0, .40, .02, .42, .42, .47, .45, .035, C()); for (const x of [-1, 1]) { b.rod([x * .25, 0, .25], [x * .215, .64, .19], .022, C(.92), .02, 6); b.rod([x * .25, 0, -.27], [x * .20, .44, -.19], .022, C(.92), .02, 6); b.rod([x * .215, .64, .21], [x * .225, .66, -.20], .024, C(1.08), .022, 6); } b.at(0, .42, -.20, 0, -.16, 0, () => { const n = 10, p = i => { const a = PI * i / n; return [-.21 * cos(a), .24 + .24 * sin(a) ** .7, 0]; }; for (let i = 0; i < n; i++) b.rod(p(i), p(i + 1), .022, C(1.05), .022, 6); for (const x of [-1, 1]) b.rod([x * .20, 0, 0], [x * .21, .25, 0], .022, C(1.05), .022, 6); for (const [x, h] of [[-.11, .41], [0, .46], [.11, .41]]) b.b(x, .02, 0, .072, h, .014, C(.94)); }); });
add('watercorner', 'Water cooler and old filter in a tiled corner', N, {c: [.62, .63, .61], solid: [[-1.62, -.5, -.86, .16, 0, 1.7]], tags: 'hostel drinking steel tap purifier dirty'}, b => { // the wall behind at v -.54; the cooler at the left, its front to +v
  const TILE = [.80, .80, .75], G = [.46, .42, .33], RUST = [.50, .34, .20], S = C(), V = -.52; b.b(0, 0, V, 3.36, 2.05, .03, TILE, 2); for (const s of [-1, 1]) b.b(s * 1.68, 0, .06, .03, 2.05, 1.13, TILE, 2);
  // the cooler on its stand
  b.at(-1.22, 0, -.12, 0, 0, 0, () => { for (const x of [-.29, .29]) for (const v of [-.25, .25]) b.b(x, 0, v, .04, .40, .04, [.20, .17, .15]); for (const y of [.10, .36]) for (const v of [-.25, .25]) { b.b(0, y, v, .60, .035, .03, [.22, .18, .15]); b.b(v * 1.16, y, 0, .03, .035, .5, [.22, .18, .15]); } b.b(0, .40, 0, .66, 1.24, .60, S); b.b(0, 1.62, 0, .70, .04, .64, S.map(q => q * 1.12)); b.b(0, .40, .303, .60, .34, .012, S.map(q => q * .78)); for (let i = 0; i < 4; i++) b.b(-.18 + i * .12, .45, .312, .05, .24, .006, [.18, .18, .18]);
    b.b(0, .84, .39, .56, .03, .20, S.map(q => q * .9)); b.b(0, .87, .485, .56, .035, .015, S); b.b(0, .872, .39, .52, .004, .16, [.30, .29, .25]); for (const x of [-.14, .14]) { b.rod([x, 1.13, .30], [x, 1.13, .40], .018, STEEL); b.rod([x, 1.13, .40], [x, 1.05, .41], .015, STEEL); b.rod([x - .035, 1.17, .37], [x + .035, 1.17, .37], .009, STEEL); b.rod([x, 1.13, .37], [x, 1.17, .37], .007, STEEL); }
    for (const [x, y, w, h] of [[-.24, .92, .03, .34], [.05, .70, .02, .14], [.22, .98, .035, .28]]) b.b(x, y, .304, w, h, .004, S.map(q => q * .72)); for (const [y, v, h] of [[.52, .1, .5], [.42, -.12, .34], [1.2, .02, .3]]) b.b(.332, y, v, .004, h, .05, G); b.b(.335, 1.30, .16, .006, .26, .20, [.33, .44, .34]); });
  // the old filter, its cloth and its pipes
  b.at(.42, 0, V + .02, 0, 0, 0, () => { b.b(0, 1.36, .13, .52, .36, .22, [.24, .23, .21]); b.b(0, 1.70, .13, .55, .03, .25, [.52, .51, .47]); b.up(-.13, .245, .055, 1.38, 1.64, [.62, .64, .62], .055, 10); b.up(.02, .245, .055, 1.38, 1.64, [.50, .54, .56], .055, 10); b.b(.17, 1.44, .245, .12, .14, .02, [.42, .40, .36]); b.b(0, .93, .06, .46, .43, .06, [.86, .85, .80]); for (let i = 0; i < 7; i++) b.b(-.20 + i * .066, .93 + (i % 3) * .02, .094, .022, .42, .008, [.74, .73, .68]); const L = (l, r, c) => l.slice(1).forEach((p, i) => b.rod(l[i], p, r, c, r, 5)), P = [.84, .83, .78]; L([[-.24, 1.40, .16], [-.30, 1.0, .10], [-.18, .66, .12], [.04, .48, .12], [.18, .46, .10]], .010, P); L([[.24, 1.40, .16], [.32, .95, .12], [.26, .58, .12], [.10, .45, .11]], .010, P); L([[-.20, 1.38, .16], [-.52, .92, .10], [-.95, .66, .09], [-1.28, .74, .10]], .009, [.16, .16, .16]); b.b(.14, .42, .10, .10, .05, .06, [.20, .20, .20]); b.b(.60, 1.92, .015, .10, .07, .03, [.78, .77, .72]); L([[.60, 1.92, .03], [.44, 1.80, .05], [.26, 1.66, .12]], .006, [.14, .14, .14]); });
  // where the water has run for years: down the tiles and over the floor
  for (const [x, y, w, h, c] of [[-.72, 0, .16, 1.30, G], [-.60, 0, .09, .86, RUST], [-.80, 0, .07, .62, RUST], [.10, 0, .05, .44, G], [.50, 0, .12, .50, G], [.30, 0, .04, .90, G], [1.1, 0, .06, .30, G], [0, 0, 3.3, .07, G]]) b.b(x, y, V + .018, w, h, .003, c); for (const [v, w, h] of [[-.2, .3, .5], [.2, .12, .8], [.42, .2, .24]]) b.b(-1.662, 0, v, .003, h, w, G);
  let n = 5; const l = () => (n = n * 16807 % 2147483647) / 2147483647, blob = (x, v, r, k, c, y) => { const N_ = 13, p = Array.from({length: N_}, (_, i) => { const a = i / N_ * 2 * PI, q = r * (.72 + .46 * l()); return [x + cos(a) * q * k, y, v + sin(a) * q]; }); b.face(p.reverse(), c, [x, -99, v]); }; blob(-1.05, .42, .55, 1.25, [.30, .31, .28], .006); blob(-.55, .10, .42, 1.5, [.36, .36, .32], .005); blob(.35, -.05, .34, 1.6, [.40, .39, .34], .004); blob(-1.0, .50, .34, 1.2, [.20, .23, .23], .008); });
add('chestfreezer', 'Chest freezer, old', N, {c: [.84, .82, .75], back: true, tags: 'deep fridge kitchen ice cold'}, b => { b.b(0, .06, 0, 1.12, .76, .62, C()); b.b(0, .82, 0, 1.16, .08, .66, C(1.06)); b.b(0, .815, 0, 1.13, .012, .63, [.20, .20, .19]); b.b(.30, .12, .312, .40, .26, .008, [.42, .33, .22]); for (let i = 0; i < 5; i++) b.b(.30, .15 + i * .045, .318, .36, .012, .006, [.22, .18, .14]); b.b(0, .80, .335, .16, .03, .03, [.30, .30, .30]); for (const [x, w, h] of [[-.5, .05, .4], [.05, .03, .3], [-.2, .02, .5]]) b.b(x, .10, .312, w, h, .003, C(.74)); for (const x of [-.48, .48]) for (const v of [-.24, .24]) b.b(x, 0, v, .07, .06, .07, [.12, .12, .12]);
  b.at(-.26, .90, -.02, .3, 0, 0, () => { b.taper(0, 0, 0, .40, .28, .46, .32, .13, [.80, .30, .22]); b.b(-.06, .10, 0, .20, .10, .18, [.88, .84, .72]); b.b(.11, .10, .04, .12, .13, .10, [.24, .42, .56]); }); b.b(.28, .90, .04, .34, .05, .24, [.20, .20, .22]); b.up(.30, -.02, .07, .95, 1.10, [.66, .62, .30], .06, 10); });
add('greenjug', 'Water jug, green', N, {c: [.46, .78, .26], on: 'top', tags: 'bottle plastic mess'}, b => { b.up(0, 0, .055, 0, .20, C(), .065, 14); b.up(0, 0, .068, .20, .225, C(.85), .066, 14); b.rod([.06, .17, 0], [.115, .15, 0], .009, C(.9), .009, 6); b.rod([.115, .15, 0], [.11, .06, 0], .009, C(.9), .009, 6); b.rod([.11, .06, 0], [.055, .04, 0], .009, C(.9), .009, 6); });
add('goalnet', 'Goal of bamboo with a cheap torn net', N, {c: [.62, .52, .30], tags: 'football post ground', opts: {left: 'Torn on the other side'}}, (b, o) => {
  const W = 3.1, H = 1.75, D = .95, S = o.left ? -1 : 1, net = [.24, .50, .38]; for (const s of [-1, 1]) { b.rod([s * W / 2, -.02, 0], [s * W / 2 + .03, H + .08, .01], .038, C(), .032, 9); for (const y of [.5, .95, 1.4]) b.ring(s * W / 2 + .012, y, .003, .037, .006, C(.7), 'y', 9, 4); b.rod([s * W / 2, H - .02, 0], [s * W / 2, .02, -D], .014, C(.8), .012, 6); } b.rod([-W / 2 - .12, H, 0], [W / 2 + .14, H - .04, .01], .034, C(1.05), .029, 9); for (const s of [-1, 1]) b.ring(s * W / 2 + .02, H - .02, 0, .045, .012, [.76, .72, .62], 'z', 8, 4);
  const sag = (u, t) => .10 * sin(PI * t) * (1 - u * u), at = (u, t) => [u * W / 2, (H - .03) * (1 - t) + .02 - sag(u, t) * .5, -D * t - sag(u, t)], gone = (u, t) => u * S > .42 && u * S < .86 && t > .42 && t < .80 + .1 * sin(u * 30), n = 18, m = 11; for (let i = 0; i <= n; i++) for (let j = 0; j < m; j++) { const u = i / n * 2 - 1; if (!gone(u, (j + .5) / m)) b.rod(at(u, j / m), at(u, (j + 1) / m), .0045, net, .0045, 3); } for (let j = 1; j <= m; j++) for (let i = 0; i < n; i++) { const u = (i + .5) / n * 2 - 1; if (!gone(u, j / m)) b.rod(at(i / n * 2 - 1, j / m), at((i + 1) / n * 2 - 1, j / m), .0045, net, .0045, 3); } for (const s of [-1, 1]) for (let i = 1; i < 6; i++) b.rod([s * W / 2, (H - .03) * (1 - i / 6) + .02, -D * i / 6], [s * W / 2, .02, -D * i / 6], .0045, net, .0045, 3);
  b.stop(-W / 2 - .05, -.05, -W / 2 + .05, .05, 0, H); b.stop(W / 2 - .05, -.05, W / 2 + .05, .05, 0, H); b.stop(-W / 2, -D, W / 2, -D + .1, 0, 1); });
/** A net of cord over a surface: [at](u, t) gives the place for 0..1 across and along, [gone](u, t) where it's torn away. Kind 49: bright from every side and no ink round the cords, or it would swallow the colour. */
const netting = (b, at, n, m, r, col, gone = () => false) => { for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const u = i / n, t = j / m, p = at(u, t); if (i < n && !gone(u + .5 / n, t)) b.rod(p, at((i + 1) / n, t), r, col, r, 3, 49); if (j < m && !gone(u, t + .5 / m)) b.rod(p, at(u, (j + 1) / m), r, col, r, 3, 49); } };
const NEON = [.94, 1.0, .06], bend3 = (P, t) => { const L = P.slice(1).map((p, i) => hypot(...p.map((q, k) => q - P[i][k]))), all = L.reduce((a, q) => a + q, 0); let d = t * all, i = 0; while (i < L.length - 1 && d > L[i]) d -= L[i++]; return P[i].map((q, k) => q + (P[i + 1][k] - q) * min(1, d / L[i])); };
add('goalbig', 'Big steel goal, its net torn at the side', N, {c: [.90, .91, .89], tags: 'football post ground neon'}, b => {
  const W = 7.32, H = 2.44, w = W / 2, D = 1.9, R = .055, wob = (a, c) => sin(a * 7.3 + c * 3.1) * .5 + sin(a * 3.7 - c * 5.3) * .5; b.rod([-w - R, H, 0], [w + R, H, 0], R, C(), R, 12);
  for (const s of [-1, 1]) { b.rod([s * w, -.35, 0], [s * w, H, 0], R, C(), R, 12); b.rod([s * w, -.35, 0], [s * w, .16, 0], R + .003, [.52, .36, .24], R + .002, 12); b.rod([s * w, H, 0], [s * w, H - .02, -.75], .022, C(.86), .022, 8); b.rod([s * w, H - .02, -.75], [s * w, .02, -D], .022, C(.86), .022, 8); b.rod([s * w, .02, -D], [s * w, .02, 0], .02, C(.7), .02, 8); b.stop(s * w - .06, -.06, s * w + .06, .06, 0, H); b.stop(s * w - .04, -D, s * w + .04, -.1, 0, 1.1); } b.rod([-w, .02, -D], [w, .02, -D], .02, C(.7), .02, 8); b.stop(-w, -D - .06, w, -D + .1, 0, 1.2);
  // Over the bar and down the back. It's too long for the frame, so the rest lies behind it on the grass
  const back = (u, t) => { const s = u * 2 - 1, loose = .55 + .38 * wob(u * 2, 1), [z, y] = bend3([[0, H + .05], [-.75, H - .02], [-D, .10], [-D - .35, .03], [-D - .35 - loose, .02]], t), k = t < .8 ? sin(PI * t / .8) : 0, lie = max(0, t - .78) / .22; return [s * w * (1 + .02 * lie) + lie * .10 * wob(u * 5, t * 6), max(.015, y - .16 * k * (1 - s ** 4) * (.75 + .25 * wob(u * 3, 0)) + (lie ? .07 * abs(wob(u * 6, t * 9)) : 0)), z - .10 * k * (.6 + .4 * wob(u * 4, t)) + lie * .12 * wob(u * 8, 2)]; }; netting(b, back, 30, 23, .011, NEON);
  // The sides. One is whole and lies out over the grass; the other is torn open from the foot
  for (const s of [-1, 1]) { const side = (u, t) => { const deep = .06 + (D - .06) * u, top = deep < .75 ? H - .02 : H - (H - .1) * (deep - .75) / (D - .75), k = min(1, t / .82), out = max(0, t - .82) / .18; return [s * (w + .02 + .07 * sin(PI * k) * sin(PI * u) + out * (.42 + .22 * wob(u * 2, s))), max(.015, top * (1 - k) + (out ? .05 * abs(wob(u * 5, t * 8)) : .02)), -deep + out * .10 * wob(u * 6, t * 4)]; }; const hole = (u, t) => s > 0 && t > .30 + .10 * sin(u * 17) && u > .20 + .06 * sin(t * 23) && u < .74 + .08 * sin(t * 15 + 1); netting(b, side, 8, 13, .011, NEON, hole);
    if (s > 0) for (const [u, t, l, a] of [[.26, .36, .52, .10], [.36, .38, .24, -.08], [.44, .28, .70, .14], [.55, .26, .36, .05], [.64, .34, .62, -.12], [.72, .42, .30, .1]]) { const p = side(u, t), q = [p[0] + .05, p[1] - l * .5, p[2] + a * .4]; b.rod(p, q, .011, NEON, .011, 3, 49); b.rod(q, [p[0] + .02 + a * .4, max(.02, p[1] - l), p[2] + a], .011, NEON, .006, 3, 49); if (l > .5) b.rod(q, [q[0] + .02, q[1] - .05, q[2] - .2], .011, NEON, .006, 3, 49); }
    if (s > 0) netting(b, (u, t) => [w + .22 + .85 * t + .10 * wob(u * 4, t * 3), .02 + .09 * abs(wob(u * 5, t * 7)), -.55 - .8 * u + .12 * wob(t * 5, u * 4)], 5, 6, .011, NEON); /* the piece that came off */ }
});
add('goalsmall', 'Small steel goal, three bars, its net too long', N, {c: [.72, .74, .75], tags: 'football post ground neon'}, b => {
  const W = 3, H = 1.72, w = W / 2, R = .038, wob = (a, c) => sin(a * 7.3 + c * 3.1) * .5 + sin(a * 3.7 - c * 5.3) * .5; b.rod([-w - R, H, 0], [w + R, H, 0], R, C(), R, 12); for (const s of [-1, 1]) { b.rod([s * w, -.3, 0], [s * w, H, 0], R, C(), R, 12); b.rod([s * w, -.3, 0], [s * w, .13, 0], R + .003, [.50, .35, .24], R + .002, 12); b.stop(s * w - .05, -.55, s * w + .05, .05, 0, H); for (const y of [.5, 1, 1.45]) b.ring(s * w, y, 0, R + .004, .007, NEON, 'y', 8, 4); } for (let i = 0; i < 11; i++) b.ring(-w + .15 + i * .27, H, 0, R + .004, .007, NEON, 'x', 8, 4);
  b.stop(-w, -.6, w, -.45, 0, 1);
  // The net of a big goal on a small one: it hangs from the bar and the posts, and most of it lies on the grass
  const back = (u, t) => { const s = u * 2 - 1, far = 1.35 + .40 * wob(u * 2, 2), [z, y] = bend3([[-.02, H - .03], [-.34, .75], [-.62, .06], [-.62 - far, .02]], t), k = min(1, t / .55), lie = max(0, t - .55) / .45, wide = 1 + .16 * lie; return [s * w * wide * (1 - .05 * sin(PI * k)) + lie * .16 * wob(u * 5, t * 6), max(.015, y - .10 * sin(PI * k) * (1 - s * s) * (t < .55 ? 1 : 0) + lie * (1 - lie * .6) * .26 * abs(wob(u * 4, t * 11))), z + lie * .18 * wob(u * 7, t * 5)]; }; netting(b, back, 15, 22, .008, NEON);
  for (const s of [-1, 1]) netting(b, (u, t) => { const k = min(1, t / .6), lie = max(0, t - .6) / .4; return [s * (w * (1 - .02 * k) + .05 * sin(PI * k) + lie * (.70 + .25 * wob(u * 3, s))), max(.015, (H - .06) * (1 - k) * (1 - .10 * u * sin(PI * k)) + lie * (1 - lie * .6) * .20 * abs(wob(u * 5, t * 9 + s))), -.05 - (.55 * k + .03) * u + lie * .22 * wob(u * 4, t * 6)]; }, 4, 14, .008, NEON);
  for (const [x, z, a] of [[-.7, -1.15, .4], [.55, -1.0, 2.1], [1.1, -.9, 1.2]]) netting(b, (u, t) => { const q = (t - .5) * 1.5, c = cos(a), e = sin(a), y = (u - .5) * .55; return [x + c * q - e * y, .03 + .24 * sin(PI * u) * (.55 + .45 * sin(t * 13 + x * 5)), z + e * q * .5 + c * y]; }, 4, 7, .008, NEON); /* pushed together in heaps */
});
add('glove', 'Batting glove left on the ground', N, {c: [.90, .89, .84], solid: 0, tags: 'cricket hand marker'}, b => { const blue = [.20, .32, .58]; b.round(0, .032, 0, .052, .030, C(), .060, 6, 12); for (const [x, l, a] of [[-.036, .070, -.16], [-.012, .085, -.04], [.013, .082, .06], [.037, .066, .18]]) { const s = sin(a), c = cos(a); for (let i = 0; i < 3; i++) { const d = .048 + l * (i + .4) / 3; b.round(x + s * d, .031 - i * .004, c * d, .0135, .015, i % 2 ? C(.94) : C(1.04), .0165, 5, 8); } } b.rod([.045, .026, -.018], [.088, .020, .030], .015, C(.96), .013, 8); b.rod([0, .030, -.045], [0, .030, -.105], .036, blue, .044, 10); b.b(.006, .056, -.078, .07, .012, .026, [.86, .30, .22]); });
add('backpack', 'Backpack, put down', N, {c: [.22, .32, .48], seen: 'Bag', tags: 'school bag cricket ground'}, b => { b.round(0, .19, 0, .165, .205, C(), .105, 9, 14); b.round(0, .125, .075, .125, .115, C(.84), .062, 7, 12); b.round(0, .275, .052, .105, .075, C(1.1), .066, 6, 12); for (let i = 0; i < 6; i++) { const t = i / 6 * PI, u = (i + 1) / 6 * PI, p = a => [-.118 * cos(a), .205 + .152 * sin(a), .060 + .030 * (1 - sin(a))]; b.rod(p(t), p(u), .0055, C(.5), .0055, 5); } b.rod([-.095, .185, .118], [.095, .185, .118], .005, C(.5), .005, 5); b.rod([.05, .185, .12], [.058, .150, .128], .0055, [.82, .80, .74], .0055, 5); for (const [p, q] of [[[-.045, .385, -.02], [-.03, .432, -.02]], [[-.03, .432, -.02], [.03, .432, -.02]], [[.03, .432, -.02], [.045, .385, -.02]]]) b.rod(p, q, .010, C(.6), .010, 7); for (const s of [-1, 1]) for (const [p, q] of [[[.07 * s, .34, -.08], [.11 * s, .22, -.135]], [[.11 * s, .22, -.135], [.13 * s, .08, -.13]], [[.13 * s, .08, -.13], [.19 * s, .016, -.07]], [[.19 * s, .016, -.07], [.25 * s, .012, .03]]]) b.rod(p, q, .014, C(.66), .013, 7); });
add('playball', 'Cricket ball', N, {c: [.66, .76, .32], solid: 0, seen: 'Ball', tags: 'cricket tennis spare'}, b => { b.round(0, .036, 0, .036, .036, C(), .036, 9, 14); for (let i = 0; i < 14; i++) { const p = a => [.0368 * cos(a), .036 + .0368 * sin(a) * .5, .0368 * sin(a) * .866]; b.rod(p(i / 14 * 2 * PI), p((i + 1) / 14 * 2 * PI), .0024, [.92, .90, .82], .0024, 4); } });
add('batflat', 'Cricket bat, lying there', N, {c: [.84, .69, .45], solid: 0, seen: 'Bat', tags: 'cricket wood'}, b => { b.b(0, .010, 0, .108, .034, .54, C()); b.b(0, .044, -.02, .050, .012, .42, C(.93)); b.b(0, .012, -.30, .072, .030, .07, C(.95)); b.rod([0, .030, -.33], [0, .036, -.61], .0165, [.16, .30, .52], .0160, 9); for (let i = 0; i < 5; i++) b.rod([0, .031 + i * .001, -.36 - i * .05], [0, .031 + i * .001, -.375 - i * .05], .0182, [.11, .21, .38], .0182, 9); b.b(0, .0445, .13, .085, .0015, .13, [.78, .22, .16]); b.b(0, .0445, .215, .085, .0015, .022, [.93, .80, .28]); });
add('handphone', 'Mobile phone, put down', N, {c: [.18, .22, .30], solid: 0, seen: 'Phone', tags: 'smartphone mobile ground'}, b => { b.b(0, .002, 0, .078, .010, .160, C()); b.b(0, .0122, 0, .069, .0012, .148, [.05, .06, .08]); b.b(.018, .0136, -.045, .010, .0006, .034, [.30, .36, .44]); });
add('kitpacket', 'Carrier bag with gloves and balls', N, {c: [.90, .56, .20], seen: 'Packet', tags: 'cricket kit plastic packet gloves balls'}, b => { const n = 14, R = [[0, .150, .100], [.05, .185, .128], [.13, .172, .118], [.20, .150, .098], [.245, .160, .108]], p = (k, i) => { const a = i / n * 2 * PI, [y, w, d] = R[k], f = 1 + (k ? .055 : .02) * sin(a * 5 + k * 1.9) + (k > 2 ? .05 * sin(a * 3 + k) : 0); return [w * f * cos(a), y + (k > 2 ? .018 * sin(a * 2 + 1) : 0), d * f * sin(a)]; }; for (let k = 0; k + 1 < R.length; k++) for (let i = 0; i < n; i++) { const q = [p(k, i), p(k, i + 1), p(k + 1, i + 1), p(k + 1, i)]; b.face(q, C(.88 + .16 * ((i * 7 + k * 5) % 5) / 4), [0, .12, 0]); } b.face(Array.from({length: n}, (_, i) => p(3, i)), C(.42), [0, -1, 0]); for (const s of [-1, 1]) for (const [q, z] of [[[-.075, .235, .1 * s], [-.055, .325, .12 * s]], [[-.055, .325, .12 * s], [.04, .335, .135 * s]], [[.04, .335, .135 * s], [.075, .235, .1 * s]]]) b.rod(q, z, .009, C(.94), .009, 6); const w = [.92, .91, .86], g = [.20, .32, .58]; for (const [x, z, t] of [[-.075, .01, -.12], [.03, -.02, .16]]) { b.round(x, .235, z, .046, .046, w, .034, 6, 10); for (let i = 0; i < 4; i++) b.rod([x - .034 + i * .022, .262, z], [x - .046 + i * .028 + t * .12, .335 - abs(i - 1.4) * .012, z + .012], .0115, i % 2 ? w.map(q => q * .93) : w, .0105, 7); b.b(x, .215, z + .034, .070, .018, .010, g); } b.round(.105, .240, .035, .035, .035, [.66, .14, .12], .035, 7, 12); b.round(.085, .236, -.048, .034, .034, [.76, .84, .24], .034, 7, 12); });
add('fallenleaf', 'One big dry leaf', N, {c: [.66, .44, .20], solid: 0, tags: 'marker autumn litter'}, b => { const P = 9, wide = t => .062 * sin(PI * t ** .8) ** .9, y = (t, s) => .012 + .034 * (t - .45) ** 2 * 4 + .020 * abs(s) + .006 * sin(t * 19 + s * 2); for (let i = 0; i < P; i++) for (const s of [-1, 1]) { const a = i / P, d = (i + 1) / P, q = (t, k) => [k * s * wide(t), y(t, k), (t - .5) * .24]; b.face([q(a, 0), q(a, 1), q(d, 1), q(d, 0)].filter((p, j, z) => j === 0 || hypot(p[0] - z[j - 1][0], p[2] - z[j - 1][2]) > 1e-4), C(.84 + .10 * (i % 3) + (s > 0 ? .08 : 0)), [0, -1, 0]); if (i && i < P - 1) b.rod(q(a, 0).map((v, k) => v + (k === 1 ? .002 : 0)), q(d - .02, .8).map((v, k) => v + (k === 1 ? .002 : 0)), .0012, C(.6), .0008, 3); } b.rod([0, .030, -.17], [0, .014, 0], .003, C(.62), .002, 5); });
add('stumps', 'Cricket stumps, old sticks', N, {c: [.66, .48, .28], solid: [-.14, -.05, .14, .05, 0, .7], tags: 'wicket ground bat', opts: {straight: 'New, with a bail', one: 'Only one'}}, (b, o) => { if (o.one) { b.rod([0, -.03, 0], [.02, .74, .015], .024, C(1.05), .021, 8); return; } if (o.straight) { for (const x of [-.1, 0, .1]) b.rod([x, -.03, 0], [x, .72, 0], .026, C(1.1 + x), .026, 8); b.rod([-.11, .735, 0], [.11, .735, 0], .012, [.52, .28, .18], .010, 6); return; } for (const [x, h, l] of [[-.1, .70, .02], [0, .73, -.01], [.1, .66, .03]]) b.rod([x, -.03, 0], [x + l, h, l * .5], .016, C(.9 + x), .014, 7); });
add('brickpile', 'Bricks set up as a wicket', N, {c: [.64, .32, .22], tags: 'cricket stack ground'}, b => { for (let i = 0; i < 7; i++) b.at(.01 * sin(i * 5), i * .078, .008 * cos(i * 3), .08 * sin(i * 7), 0, 0, () => b.b(0, 0, 0, .23, .072, .11, C(.86 + i % 3 * .1), 13)); b.at(.34, 0, .1, .7, 0, 0, () => b.b(0, 0, 0, .23, .072, .11, C(.9))); });
add('workshopfront', 'Porch of the workshop', N, {c: [.74, .32, .20], tags: 'frame entrance orange'}, b => { for (const s of [-1, 1]) { b.b(s * 4.5, 0, .55, .45, 3.35, 1.3, C()); b.b(s * 7.2, .35, .15, 2.3, 3.6, .08, C(1.05)); b.stop(s * 4.5 - .25, -.1, s * 4.5 + .25, 1.2, 0, 3.4); } b.b(0, 3.35, .55, 9.9, .4, 1.5, C()); b.b(0, 3.3, .55, 9, .06, 1.3, PAPER); });
add('mango', 'Mango tree, young', N, {c: [.36, .50, .16], seen: 'Post', solid: [-.14, -.14, .14, .14, 0, 2], tags: 'plant green garden'}, b => { const T = [.34, .27, .20]; b.rod([0, 0, 0], [.03, 1.25, .02], .085, T, .06, 7); for (const [x, y, v] of [[.75, 2.3, .2], [-.7, 2.2, -.15], [.1, 2.5, -.6], [-.1, 2.4, .6]]) b.rod([.03, 1.2, .02], [x, y, v], .045, T, .02, 6); let i = 0; for (const [x, y, v, r, m] of [[0, 2.7, 0, 1.05, .8], [.85, 2.35, .25, .75, .9], [-.85, 2.25, -.2, .78, .82], [.1, 2.3, -.85, .7, .86], [-.1, 2.35, .85, .72, .98], [.35, 3.35, -.1, .72, 1.12], [-.4, 3.2, .25, .66, 1.05], [.05, 3.85, .05, .45, 1.28], [1.2, 2.85, -.3, .42, 1.18], [-1.15, 2.8, .35, .44, 1.14]]) crown(b, x, y, v, r * 1.1, r * .9, m, ++i * 7 + 2); });
add('computertable', 'Computer table with a shelf, on wheels', N, {c: [.86, .72, .50], seen: 'Table', tags: 'trolley pc workstation side table'}, b => { const W = 1.08; b.b(0, .72, 0, W, .04, .5, C()); for (const s of [-1, 1]) { b.b(s * (W / 2 - .02), .08, 0, .035, .64, .46, C(.9)); for (const v of [-.18, .18]) b.round(s * (W / 2 - .06), .04, v, .035, .04, BLACK, .035, 4, 6); } b.b(0, .6, .04, W - .08, .025, .36, C(.92)); b.b(0, .1, 0, W - .06, .16, .44, C(.94)); b.b(0, .26, 0, W - .08, .012, .44, [.60, .62, .62]); });
// After the user's drawing: closed with three broad boards at the front and the sides, open where one sits; and what lies on it for signing in
add('boarddesk', 'Desk, closed with boards', N, {c: [.78, .60, .36], seen: 'Table', back: true, tags: 'reception table front wood attendance'}, b => {
  b.b(0, .74, 0, 2.34, .04, .80, C(1.06)); b.b(0, .705, 0, 2.29, .035, .75, C(.80)); for (const s of [-1, 1]) for (const v of [-1, 1]) b.b(s * 1.125, 0, v * .35, .05, .705, .05, C(.74));
  for (const [y, h] of [[.03, .20], [.262, .20], [.494, .211]]) { b.b(0, y, .348, 2.2, h, .03, C()); for (const s of [-1, 1]) b.b(s * 1.123, y, 0, .03, h, .65, C(.95)); }
  for (const y of [.23, .462]) { b.b(0, y, .355, 2.2, .032, .035, C(.72)); for (const s of [-1, 1]) b.b(s * 1.128, y, 0, .035, .032, .65, C(.70)); } });
add('register', 'Attendance register', N, {on: 'top', c: [.46, .12, .14], opts: {open: 'Lies open'}, tags: 'notebook book sign attendance'}, (b, o) => {
  if (!o.open) { b.b(0, 0, 0, .23, .006, .35, C()); b.b(.004, .006, 0, .216, .022, .336, PAPER); b.b(0, .028, 0, .23, .006, .35, C()); b.b(-.112, .003, 0, .008, .028, .35, C(.7)); b.b(.012, .034, -.05, .15, .001, .10, PAPER); b.tag(.012, .0362, -.05, .14, .08, {p: -PI / 2, text: 'ATTENDANCE\nREGISTER', ground: '#f2ecdc', ink: '#2a2622'}); return; }
  b.b(0, 0, 0, .47, .005, .33, C()); for (const s of [-1, 1]) { b.at(s * .113, .010, 0, 0, 0, s * -.04, () => { b.b(0, 0, 0, .222, .012, .31, PAPER); for (let i = 0; i < 7; i++) b.b(0, .012, -.108 + i * .038, .205, .0006, .0014, [.80, .84, .87]); for (const x of s < 0 ? [-.075, .045] : [-.05, 0, .05]) b.b(x, .012, 0, .0014, .0007, .29, [.90, .74, .70]);
    for (let i = 0; i < (s < 0 ? 5 : 4); i++) b.b(s < 0 ? -.02 - .008 * (i % 3) : -.078, .012, -.122 + i * .038, s < 0 ? .06 + .014 * (i % 3) : .03, .0008, .005, [.30, .36, .56]); }); } });
add('pen', 'Pen', N, {on: 'top', c: [.12, .24, .60], tags: 'write ballpoint'}, b => { b.rod([0, .006, -.055], [0, .006, .055], .0055, C(), .0055, 8); b.rod([0, .006, .055], [0, .005, .072], .005, STEEL, .001, 8); b.rod([0, .006, -.062], [0, .006, -.055], .004, BLACK, .004, 8); b.b(0, .010, -.038, .003, .003, .035, STEEL); });
add('readingdesk', 'Reading desk', N, {c: [.86, .72, .50], seen: 'Table', tags: 'library table'}, b => { b.b(0, .72, 0, 1.6, .04, .75, C()); for (const s of [-1, 1]) b.b(s * .77, 0, 0, .04, .72, .7, C(.9)); b.b(0, .28, 0, 1.5, .44, .025, C(.84)); });
add('blackdesk', 'Office desk with a black front', N, {c: [.72, .54, .32], seen: 'Table', back: true, tags: 'librarian table'}, b => { b.b(0, .72, 0, 1.7, .04, .75, C()); b.b(0, .16, -.3, 1.58, .56, .02, BLACK); for (const s of [-1, 1]) for (const v of [-.34, .34]) b.b(s * .82, 0, v, .035, .72, .035, STEEL); b.b(.56, .1, .02, .4, .6, .55, DARK); });
add('noticecase', 'Notice board in a wooden case', N, {on: 'wall', y: 1.05, solid: 0, c: [.80, .62, .26], opts: {papers: 'Papers on it'}, tags: 'glass board corridor'}, (b, o) => { b.b(0, 0, .03, 1.7, 1.05, .06, C()); b.b(0, .09, .035, 1.52, .87, .06, [.13, .12, .11]); b.part('glass').box(-.76, .067, .76, .069, .09, .96, GLASS, 15); if (o.papers) for (const [x, y, w, h] of [[-.55, .42, .26, .36], [-.2, .30, .24, .52], [.14, .50, .25, .34], [.5, .24, .26, .60], [-.55, .14, .24, .22], [.14, .14, .22, .28]]) b.b(x, y, .066, w, h, .004, PAPER); });
add('downlight', 'Ceiling light, round', G, {...LIGHT, on: 'ceiling', solid: 0, c: WHITE, light: 1, tags: 'lamp spot'}, (b, o) => { b.up(0, 0, .13, -.02, 0, C(), .13, 16); b.up(0, 0, .105, -.026, -.02, o.off ? GREY : LAMP, .105, 16, o.off ? 0 : 5); });
add('certificates', 'Framed certificates, standing', N, {on: 'top', c: [.24, .20, .18], solid: 0, tags: 'library award frame'}, b => { [[-.62, .26, .21], [-.3, .30, .22], [.02, .24, .30], [.33, .28, .22], [.66, .25, .32]].forEach(([x, w, h], i) => b.at(x, 0, i % 2 * .05, .1 * (i % 3 - 1), -.2, 0, () => { b.b(0, 0, 0, w, h, .018, i % 3 === 1 ? GOLD : C()); b.b(0, .02, .010, w - .04, h - .04, .006, PAPER); b.b(0, h * .55, .014, w * .5, .012, .004, GREY); b.b(0, h * .4, .014, w * .6, .008, .004, GREY); })); });
add('goldframe', 'Golden picture with four plates', N, {on: 'wall', y: 1.75, solid: 0, c: [.66, .44, .14], tags: 'frame wall art library'}, b => { b.b(0, 0, .02, .82, 1.05, .035, C()); b.b(0, .06, .035, .70, .93, .012, [.52, .13, .09]); b.b(0, .16, .042, .46, .72, .008, [.80, .56, .20]); b.b(0, .26, .047, .28, .52, .006, [.62, .22, .12]); for (const s of [-1, 1]) for (const y of [.2, .82]) { b.rod([s * .62, y, .005], [s * .62, y, .03], .105, GOLD, .095, 16); b.rod([s * .62, y, .03], [s * .62, y, .036], .05, [.62, .44, .16], .05, 12); } });
add('youngtree', 'Young tree', N, {c: [.36, .56, .24], seen: 'Plant', solid: [-.08, -.08, .08, .08, 0, 1.6], tags: 'sapling garden mango'}, b => { b.rod([0, 0, 0], [.04, 1.3, .02], .03, [.36, .28, .20], .018, 6); for (const [x, y, v, r, m] of [[0, 1.65, 0, .42, 1], [.26, 1.4, .12, .28, .84], [-.24, 1.45, -.1, .3, .9], [.04, 1.98, -.06, .26, 1.16]]) crown(b, x, y, v, r * 1.15, r * .95, m, x * 9 + 3); });
add('magrack', 'Magazine rack', N, {c: [.80, .64, .38], back: true, tags: 'library newspaper journal shelf'}, b => { const W = 1.35, H = 1.9, P = [[.16, .44, .32], [.93, .74, .16], [.80, .26, .20], [.18, .28, .52], [.92, .90, .84], [.52, .22, .46]]; for (const x of [-W / 2, -W / 6, W / 6, W / 2]) b.b(x, 0, 0, .045, H, .34, C()); b.b(0, H, 0, W + .06, .04, .36, C()); b.b(0, 0, -.16, W, H, .02, C(.7)); for (let j = 0; j < 4; j++) { const y = .16 + j * .44; b.b(0, y - .03, .0, W, .03, .34, [.50, .52, .55]); b.b(0, y, .165, W, .05, .012, [.50, .52, .55]); for (let i = 0; i < 3; i++) b.at((i - 1) * W / 3, y + .01, .10, 0, -.32, 0, () => { const c = P[(i * 2 + j * 5) % 6]; b.b(0, 0, 0, .29, .36, .008, c); b.b(0, .27, .006, .25, .05, .004, c[1] > .6 ? [.55, .12, .14] : [.96, .84, .30]); b.b(.02, .05, .006, .17, .16, .004, c.map(q => 1 - q * .8)); }); } });
add('cooler', 'Drinking water cooler', N, {c: STEEL, back: true, tags: 'water steel tap tank'}, b => { b.b(0, 0, 0, .62, 1.3, .5, C()); b.b(0, .72, .255, .54, .3, .01, C(.6)); b.b(0, .62, .33, .56, .05, .18, C(.85)); for (const x of [-.14, .14]) { b.rod([x, .86, .25], [x, .86, .33], .015, GOLD); b.rod([x, .86, .33], [x, .80, .33], .013, GOLD); } b.b(0, 1.08, .255, .4, .12, .008, [.24, .48, .66]); });
add('wallsign', 'Metal sign for a wall', N, {on: 'wall', solid: 0, y: 1.55, c: [.74, .75, .77], text: 'Startup and\nIncubation Centre', words: 'What it says', ink: '#15181c', tags: 'name board two languages'}, b => { b.b(0, 0, .008, .84, .4, .014, C(.75)); b.tag(0, .2, .018, .81, .37, {plain: true}); });
add('plaque', 'Black plaque', N, {on: 'wall', solid: 0, y: 1.15, c: [.07, .08, .10], text: 'Inaugurated', words: 'What it says', ink: '#d9a43c', tags: 'stone opening memorial'}, b => { b.b(0, 0, .012, .84, 1.04, .022, GOLD); b.tag(0, .52, .026, .78, .98); });
add('rangoli', 'Floor pattern, white', N, {c: [.90, .87, .80], solid: 0, tags: 'alpana mosaic floor drawing porch'}, b => { for (const [R, t] of [[1.6, .05], [1.35, .03], [.7, .04], [.25, .03]]) for (let i = 0; i < 40; i++) { const a = 2 * PI * i / 40, z = 2 * PI * (i + 1) / 40, p = (R, a, y) => [R * cos(a), y, R * sin(a)]; b.face([p(R - t, a, .012), p(R + t, a, .012), p(R + t, z, .012), p(R - t, z, .012)], C(), [0, -1, 0]); } for (let i = 0; i < 12; i++) b.at(0, 0, 0, i * PI / 6, 0, 0, () => { b.face([[0, .013, .75], [.17, .013, 1], [0, .013, 1.3], [-.17, .013, 1]], C(), [0, -1, 0]); b.face([[0, .013, .3], [.07, .013, .48], [0, .013, .66], [-.07, .013, .48]], C(), [0, -1, 0]); }); });
add('blind', 'Roller blind', F, {on: 'wall', solid: 0, y: .95, c: [.72, .70, .64], tags: 'window shade curtain'}, b => { b.rod([-.7, 1.55, .1], [.7, 1.55, .1], .035, WHITE); b.b(0, .5, .1, 1.34, 1.05, .008, C()); b.b(0, .48, .1, 1.34, .03, .02, C(.8)); b.rod([.72, 1.5, .1], [.72, .6, .1], .005, PAPER); });
add('endrail', 'Railing on a stone block, end of steps', B, {c: STEEL, solid: [-.09, -.5, .09, .5, 0, 1.3], tags: 'handrail entrance steps'}, b => { b.b(0, 0, -.24, .16, .45, .5, [.50, .52, .50]); for (const v of [-.42, 0, .44]) b.rod([0, .45, v], [0, 1.3, v], .02, C()); for (const y of [.62, .8, .98, 1.14]) b.rod([0, y, -.42], [0, y, .44], .012, C()); b.rod([0, 1.3, -.48], [0, 1.3, .48], .024, C()); });
add('drain', 'Drain with a grating', N, {c: [.62, .36, .30], solid: 0, tags: 'gutter water grate'}, b => { b.b(0, 0, .42, 3.8, .014, .44, C()); b.b(0, 0, 0, 3.8, .008, .4, BLACK); for (let i = 0; i < 38; i++) b.b(-1.85 + i * .1, .006, 0, .03, .012, .38, [.34, .35, .36]); for (const v of [-.2, .2]) b.b(0, 0, v, 3.8, .02, .04, [.34, .35, .36]); b.b(0, 0, -.32, 3.8, .03, .2, [.80, .78, .72]); });
// The parking behind the big tree, after the user's photographs and drawing (2026-12-31): the institute's white bus, which the game calls the Cybertruck, and all that grows along the wall
add('cybertruck', 'Cybertruck, the white bus', V, {...NUM, c: [.94, .94, .92], seen: 'Bus', tags: 'van ambulance traveller cyber xielit'}, b => {
  const L = 6.1, W = 2.0, H = 2.62, c = L / 2, w = W / 2, G = [.12, .17, .20];
  b.prism([[-c, .46], [c - .12, .46], [c, .62], [c - .02, 1.0], [c - .62, 1.26], [c - 1.22, 2.10], [c - 1.62, 2.44], [c - 2.2, H], [-c + .16, H], [-c, H - .16]], -w, w, C());
  b.b(0, .34, -.1, W - .2, .14, L - .7, BLACK); b.b(0, .36, c - .01, W * .94, .24, .14, DARK); b.b(0, .36, -c - .02, W * .96, .16, .12, DARK); b.b(0, .32, -c - .24, .84, .05, .3, DARK); // bumpers, and the step under the doors at the back
  b.b(0, .70, c - .02, W * .5, .18, .05, DARK); for (const s of [-1, 1]) { b.b(s * .74, .70, c - .02, .34, .20, .06, [1, .97, .86], 5); b.b(s * .9, .98, -c - .012, .13, .34, .03, RED); }
  { const a = [c - .62, 1.26], z = [c - 1.22, 2.10], l = hypot(z[0] - a[0], z[1] - a[1]), n = [(z[1] - a[1]) / l, (a[0] - z[0]) / l], q = t => [a[0] + (z[0] - a[0]) * t + n[0] * .012, a[1] + (z[1] - a[1]) * t + n[1] * .012], lo = q(.05), up = q(.97); b.face([[-w + .1, lo[1], lo[0]], [w - .1, lo[1], lo[0]], [w - .2, up[1], up[0]], [-w + .2, up[1], up[0]]], G, [0, 1, 0]); }
  for (const s of [-1, 1]) {
    const x1 = s * (w - .02), x2 = s * (w + .008); b.prism([[c - .82, 1.30], [c - 1.26, 1.98], [c - 1.82, 1.98], [c - 1.82, 1.30]], x1, x2, G); // the driver's window, then the row of panes and the dark line above it
    b.b(s * (w - .006), 1.40, -.63, .028, .58, 3.5, G); for (const v of [-1.5, -.35, .62]) b.b(s * (w - .002), 1.38, v, .03, .62, .07, C(.96)); b.b(s * (w - .004), 2.16, -.55, .026, .07, 4.7, [.20, .22, .24]);
    b.b(s * (w - .002), .46, c - 1.94, .02, 1.96, .02, C(.62)); b.b(s * (w + .008), 1.18, c - 2.06, .03, .04, .14, BLACK); b.b(s * (w - .002), .58, -.5, .022, .06, 4.2, [.16, .30, .52]);
    for (const v of [-c + 1.12, c - 1.02]) { b.prism(Array.from({length: 13}, (_, i) => [v + .47 * cos(PI * i / 12), .44 + .47 * sin(PI * i / 12)]), s * (w - .3), s * (w + .012), BLACK); wheel(b, s * (w - .10), v, .38, .115); }
    b.rod([s * w, 1.36, c - .92], [s * (w + .2), 1.46, c - .84], .015, BLACK); b.b(s * (w + .23), 1.26, c - .82, .07, .34, .16, BLACK);
    b.tag(s * (w + .016), 1.012, -.37, 2.88, .71, {r: s * PI / 2, paint: 'cybergraffiti', wide: 1536});
  }
  for (const s of [-1, 1]) { // two doors at the back, each with an arched pane
    const X = s * .47, pane = [[-.29, 1.30], [.29, 1.30], [.29, 1.98], [.22, 2.12], [.09, 2.19], [-.09, 2.19], [-.22, 2.12], [-.29, 1.98]]; b.face(pane.map(([x, y]) => [X + x, y, -c - .010]), G, [X, 1.6, 0]);
    for (const x of [.015, .92]) b.b(s * x, .5, -c - .004, .018, 1.86, .012, C(.6)); for (const y of [.8, 1.7]) b.b(s * .95, y, -c - .012, .07, .1, .03, C(.7)); b.b(s * .12, 1.06, -c - .03, .035, .2, .03, BLACK);
  }
  for (const s of [-1, 1]) b.rod([s * .74, H + .1, -c + .4], [s * .74, H + .1, c - 2.5], .022, STEEL); for (const v of [-2.4, -1.5, -.6, .3]) { b.rod([-.74, H + .1, v], [.74, H + .1, v], .018, STEEL); for (const s of [-1, 1]) b.rod([s * .74, H - .02, v], [s * .74, H + .1, v], .018, STEEL); }
  num(b, .47, c + .062); num(b, .64, -c - .02, .5, PI); b.stop(-w, -c, w, c, 0, H);
});
const chance = s => { let n = s; const l = () => (n = n * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 4; i++) l(); return l; };
add('feathertree', 'Tree with feathered leaves', N, {c: [.33, .50, .17], seen: 'Post', solid: [-.2, -.2, .2, .2, 0, 2], tags: 'albizia siris roadside'}, b => Leaves.tree(b, 0, 0, 0, 6.6, 'feather', C(1.15), chance(4127), .5));
add('leantree', 'Leaning tree, once cut back', N, {c: [.40, .54, .17], seen: 'Post', solid: [-.25, -.25, .25, .25, 0, 2], tags: 'crooked albizia wall parking'}, b => {
  const T = [.44, .36, .29], l = chance(911), P = [[0, -.1, 0], [-.04, .55, 0], [.02, 1.1, 0], [.22, 1.6, .02], [.55, 2.0, .04]]; for (let i = 0; i < 4; i++) b.rod(P[i], P[i + 1], .20 - i * .018, T, .182 - i * .018, 9);
  const limb = (pts, r) => pts.forEach((p, i) => i && b.rod(pts[i - 1], p, r * (1 - (i - 1) / pts.length), T, r * (1 - i / pts.length) + .01, 7)); // one limb was cut back and has sprouted again, the other one reaches far out
  limb([[.4, 1.8, .03], [.38, 2.5, .05], [.18, 3.1, .1]], .12); limb([[.5, 1.95, .04], [.72, 2.7, -.1], [.62, 3.2, -.2]], .11); limb([[.5, 1.95, .04], [1.4, 2.3, .1], [2.4, 2.75, .3], [3.3, 3.5, .2], [4.1, 4.0, .3]], .14); limb([[2.4, 2.75, .3], [2.9, 3.6, -.5], [3.0, 4.3, -.9]], .07);
  for (const [x, y, v, r, k] of [[.1, 3.5, .1, .75, 1.1], [.7, 3.6, -.3, .7, 1], [-.35, 3.1, .3, .5, .95], [2.2, 3.7, .4, 1.1, 1], [3.2, 4.2, .1, 1.35, 1.12], [4.3, 4.1, .4, 1.25, 1], [3.1, 4.9, -.9, 1.0, 1.15], [3.7, 3.0, .7, .95, .85], [4.7, 3.2, -.2, .8, .82]]) Leaves.mass(b, x, y, v, r, r * .7, l() < .5 ? 2 : 3, C(k * 1.2), round(8 + 9 * r), .75 + r * .6, l);
});
add('greattree', 'Very old tree with hanging roots', N, {c: [.17, .33, .15], seen: 'Post', solid: [-1.5, -.9, 1.5, 1.6, 0, 4], tags: 'banyan aged jungle aerial roots'}, b => {
  // It stands behind the stone seat and is seen from -v: a trunk of many trunks that splits low into two great limbs, and on both sides what hangs down from them
  const l = chance(4099), r = (p, q) => p + (q - p) * l(), B = k => [.33 * k, .27 * k, .21 * k], rope = (pts, w, c, end = .5, s = 6) => { for (let i = 1; i < pts.length; i++) { const t = i / (pts.length - 1), o = (i - 1) / (pts.length - 1); b.rod(pts[i - 1], pts[i], w * (1 - (1 - end) * o), c, w * (1 - (1 - end) * t), s); } };
  rope(XAG.trunk, 1.5, B(.85), .78, 12);
  const LIMB = XAG.limbs; LIMB.forEach((p, i) => rope(p, i ? .84 : .92, B(.92), .25, 10)); rope([[.1, 2.6, .5], [.5, 4.2, 1.2], [.2, 5.9, 1.8]], .6, B(.8), .35, 8);
  for (const s of [-1, 1]) { rope([[s * 2.1, 4.3, -.2], [s * 2.5, 5.3, .3], [s * 3.3, 6.5, .8]], .34, B(.85), .3, 7); rope([[s * 3.5, 4.9, -.6], [s * 3.7, 5.1, -1.9], [s * 4.3, 5.5, -3.0]], .28, B(.9), .3, 7); }
  // Roots that grew down the trunk and into one another, and spread out at its foot
  for (let i = 0; i < 26; i++) { const a = i * 2 * PI / 26 + r(-.1, .1), k = r(.75, 1.25), top = r(2.2, 3.3), p = []; for (let j = 0; j <= 7; j++) { const t = j / 7, y = top * (1 - t) - .1 * t, R = 1.16 + .28 * t + (t > .8 ? (t - .8) * r(1.0, 2.6) : 0), e = a + .22 * sin(t * 5 + i * 1.7) * (1 - t * .5); p.push([R * sin(e), y, .2 + R * .92 * cos(e)]); } rope(p, r(.10, .21), B(k), .8, 6); }
  for (const [a0, turn, w] of [[2.2, 2.6, .085], [4.0, -2.3, .07], [.4, 3.1, .06], [5.3, -1.7, .075], [3.1, 1.5, .05]]) { const p = [], c = [.27 * r(.85, 1.1), .255, .165]; for (let j = 0; j <= 26; j++) { const t = j / 26, e = a0 + turn * t + .13 * sin(t * 17 + a0 * 3), R = 1.47 - .12 * t + .03 * sin(t * 23); p.push([R * sin(e), 3.2 * t ** 1.25 + .09 * sin(t * 13 + a0), .2 + R * .95 * cos(e)]); } rope(p, w, c, .55, 6); p.forEach((q, j) => j && b.ball(...q, w * (1 - .45 * j / 26) * 1.02, w * (1 - .45 * j / 26) * 1.02, c, .05, j)); } // strangling it, crooked like everything here
  const on = (p, t) => { const q = min(p.length - 1.001, t * (p.length - 1)), i = q | 0; return p[i].map((z, j) => mix(z, p[i + 1][j], q - i)); };
  // "Daal pala": hanging roots, some of them in the ground and as thick as an arm, and curtains of leaves between them
  LIMB.forEach((p, i) => { const s = i ? 1 : -1; for (let k = 0; k < 20; k++) { const t = .32 + .66 * (k + l() * .8) / 20, o = on(p, t), down = l() < .36, n = down ? o[1] + .2 : r(1.6, o[1] - 1.0), x = o[0] + r(-.3, .3), v = o[2] + r(-1.1, .5), q = []; for (let j = 0; j <= 6; j++) { const z = j / 6; q.push([x + .13 * sin(z * 4 + k) * (1 - .4 * z) + (o[0] - x) * (1 - z) ** 5, o[1] - n * z, v + .11 * cos(z * 5 + k * 2) + (o[2] - v) * (1 - z) ** 5]); } rope(q, down ? r(.045, .10) : r(.018, .036), B(r(.85, 1.35)), down ? 1.15 : .4, 5); }
    for (let k = 0; k < 8; k++) { const t = .38 + .6 * l(), o = on(p, t), x = o[0] + r(-.5, .5), v = o[2] + r(-1.6, .7), low = r(.9, 3.0) + (abs(x) < 3 ? 1.1 : 0); for (let y = o[1] + .1; y > low; y -= .62) { Leaves.id = (k * 3 + i) % 8; Leaves.mass(b, x + r(-.12, .12), y, v + r(-.12, .12), .34, .46, l() < .7 ? 5 : 4, C(r(.75, 1.25)), 4, r(.75, 1.0), l); } } });
  for (let k = 0; k < 9; k++) { const s = k % 2 ? 1 : -1, x = s * r(2.0, 4.6), v = r(-4.4, -1.4), low = r(1.9, 3.2) - .25 * (abs(x) - 2), g = r(.85, 1.35); rope([[x, 6, v], [x + .1, 4.4, v], [x, low + .2, v]], .022, B(1), .5, 4); for (let y = 5.6; y > low; y -= .55) { Leaves.id = k % 8; Leaves.mass(b, x + r(-.1, .1), y, v + r(-.1, .1), .26 + .03 * (y - low), .42, 5, C(g), 4, r(.65, .9), l); } } // hanging before it on both sides, so that one looks in between
  // Crooked old branches: out of the limbs, bent at every joint, some of them down to the ground again
  const crook = (p, d, n, w, seed) => { const P = [p]; let q = p, e = d; for (let i = 0; i < n; i++) { e = [e[0] + r(-.55, .55), e[1] + r(-.42, .34), e[2] + r(-.55, .55)]; const m = hypot(...e) || 1, z = r(.38, .72); q = q.map((c, j) => c + e[j] / m * z); if (q[1] < .1) { q[1] = .05; P.push(q); break; } P.push(q); } rope(P, w, B(r(.8, 1.2)), .22, 6); return P; };
  LIMB.forEach((p, i) => { const s = i ? 1 : -1; for (let k = 0; k < 11; k++) { const t = .22 + .74 * k / 11, o = on(p, t), low = k % 3 === 0, P = crook(o, [s * r(.1, .9), low ? -1.1 : r(-.5, .4), r(-1.0, .5)], low ? 11 : 7, r(.07, .15) * (low ? 1.2 : 1)); for (const j of [2, 4, 6]) if (P[j]) { const T = crook(P[j], [r(-.8, .8), r(-.9, .2), r(-.8, .6)], 4, .035), z = T.at(-1); if (l() < .6) { Leaves.id = (k + j) % 8; Leaves.mass(b, ...z, .34, .36, l() < .6 ? 5 : 4, C(r(.6, 1.0)), 4, r(.55, .8), l); } } } });
  // The stem goes on between the two limbs, up through the roof of the wood, and carries limbs of its own: "Xagdarsil", the tree the others stand under
  const STEM = XAG.stem; rope(STEM, 1.16, B(.86), .34, 11);
  for (let i = 0; i < 11; i++) { const g = i * 2.4 + r(-.3, .3), o = on(STEM, .22 + .68 * i / 11), P = [o], long = r(4.2, 6.6) * (1 - .25 * i / 11); for (let k = 1; k <= 5; k++) { const t = k / 5, e = g + r(-.28, .28); P.push([o[0] + sin(e) * long * t, o[1] + 1.5 * t - .7 * t * t + r(-.2, .2), o[2] + cos(e) * long * t]); } rope(P, r(.24, .40), B(r(.8, 1)), .25, 7); }
  // Its crown in layers, one over another: dark below, the dark itself between them, and light on top
  for (const [y, R, step, k] of [[6.0, 7.4, 1.75, .62], [7.9, 7.0, 1.85, .82], [9.8, 5.9, 1.9, 1.02], [11.3, 3.9, 1.8, 1.2]]) for (let a = -R; a < R; a += step) for (let c = -R; c < R; c += step) { const x = a + r(0, step), v = c + r(0, step), d = hypot(x, v); if (d > R) continue; const h = y - .9 * (d / R) ** 2 + r(-.3, .4); b.ball(x, h + .35, v, r(1.25, 1.6), r(.35, .5), [.050, .085, .045], .12, x + v); Leaves.id = (a * 3 + c) & 7; Leaves.mass(b, x, h, v, r(1.2, 1.6), r(.55, .85), l() < .7 ? 0 : 1, C(k * r(.8, 1.2)), 7, r(1.5, 2.0), l); }
});
add('stoneseat', 'Old brick ring round a tree', 'Outdoor', {c: [.50, .49, .45], seen: 'Post', tags: 'platform planter meditation jungle moss'}, b => {
  // Three rows of old blocks laid round the tree when it was small. It has grown over them since: roots lie on them and push some out, others are broken or gone, and moss ("shewla") is on everything. Its front is +v
  for (const [x, v] of [[3.5, 1.4], [2.55, 2.55], [1.4, 3.5]]) b.solid.push([-x, -v, x, v, -.2, 1.0]);
  const l = chance(811), r = (p, q) => p + (q - p) * l(), P = (a, R, y) => [R * sin(a), y, R * cos(a)], S = k => [.47 * k, .445 * k, .39 * k], M = k => [.23 * k, .33 * k, .13 * k], mixed = (c, m, t) => c.map((q, i) => mix(q, m[i], t)), G = k => [.19 * k, .35 * k, .14 * k], R0 = 3.08, R1 = 3.56, H = .285 /* three rows: whoever sits on it looks a standing person in the eye */;
  const block = (a0, a1, r0, r1, y0, y1, c, top, tip = 0) => { const q = (x, y, t = 0) => [P(a0, x, y - t), P(a1, x, y + t)], [A, B] = q(r1, y0), [D, E] = q(r1, y1, tip), [F, G] = q(r0, y1, tip), [X, K] = q(r0, y0); for (const [f, k] of [[[A, B, E, D], c], [[D, E, G, F], top], [[X, A, D, F], c], [[B, K, G, E], c], [[K, X, F, G], c]]) { b.quad(...f, k); b.quad(f[1], f[0], f[3], f[2], k); } };
  b.rod([0, -.2, 0], [0, .72, 0], 3.12, [.17, .15, .09], 3.10, 24); // the earth inside
  const N = 29; for (let j = 0; j < 3; j++) for (let i = 0; i < N; i++) { const a = (i + .5 * (j % 2)) * 2 * PI / N, w = PI / N * r(.86, .95), luck = l(), front = cos(a) > .965, wet = r(.25, .9) * (j === 1 ? .8 : 1), c = mixed(S(r(.68, 1.08)), M(r(.8, 1.2)), wet), top = mixed(c, M(r(.9, 1.35)), r(.35, .9)); if (j === 2 && luck < .22 && !front || j === 1 && luck < .05) continue; const broken = luck > .84, out = r(-.05, .05) + (luck > .78 && !front ? r(.03, .12) : 0), a1 = broken && !front ? a + w * r(-.5, .3) : a + w;
    block(a - w, a1, R0 + out, R1 + out, j * H - (j ? 0 : .2), (j + 1) * H - r(.012, .03) - (broken ? r(.02, .08) : 0), c, top, j === 2 ? r(-.018, .018) : 0); }
  // What fell out lies before it, half in the ground
  for (let i = 0; i < 17; i++) { const a = (i < 9 ? 1 : -1) * r(.42, 2.6), R = r(3.75, 4.7), z = r(.10, .22), h = r(.05, .13), g = r(0, 3.1), p = P(a, R, 0), c = mixed(S(r(.7, 1.05)), M(1), r(.1, .7)), x = [sin(g), cos(g)], k = [[-1, -.6], [1, -.7], [.9, .6], [-.8, .7]].map(([m, n]) => [p[0] + (x[1] * m * 1.5 + x[0] * n) * z, p[2] + (-x[0] * m * 1.5 + x[1] * n) * z]), t = r(-.05, .05), Y = [h + t, h - t, h - t, h + t]; for (let m = 0; m < 4; m++) { const n = (m + 1) % 4, f = [[k[m][0], -.1, k[m][1]], [k[n][0], -.1, k[n][1]], [k[n][0], Y[n], k[n][1]], [k[m][0], Y[m], k[m][1]]]; b.quad(...f, c); b.quad(f[1], f[0], f[3], f[2], c); } const f = k.map((q, m) => [q[0], Y[m], q[1]]); b.quad(...f, mixed(c, M(1.1), .4)); b.quad(f[1], f[0], f[3], f[2], mixed(c, M(1.1), .4)); }
  // Moss in cushions on the rim and at the foot
  for (let i = 0; i < 110; i++) { const a = r(-PI, PI), hi = l() < .68; if (hi) for (let m = 0; m < 5; m++) { const p = P(a + r(-.05, .05), r(R0 + .03, R1 - .03), .835), w = r(.03, .095); b.ball(p[0], p[1], p[2], w, w * r(.35, .6), M(r(.75, 1.45)), .22, i * 5 + m); } else { const p = P(a, R1 + .06, 0); b.ball(p[0], p[1], p[2], r(.12, .30), r(.03, .07), M(r(.8, 1.4)), .14, i); } }
  // Creepers over the edge, ferns and grass in the cracks
  for (let i = 0; i < 15; i++) { const a = (i % 2 ? 1 : -1) * r(.32, 3.0), n = 2 + l() * 3 | 0; for (let k = 0; k < n; k++) { const p = P(a + r(-.10, .10), k ? R1 + .05 : R1 - .18, .90 - .2 * k); Leaves.id = i % 8; Leaves.mass(b, ...p, r(.16, .28), .12, 4, G(r(.55, .95)), 4, r(.30, .46), l); } }
  for (let i = 0; i < 20; i++) { const a = (i % 2 ? 1 : -1) * r(.36, 3.1), up = l() < .4, p = P(a, up ? r(2.7, 3.2) : r(3.66, 3.95), up ? .72 : 0); Leaves.id = i % 8; if (l() < .5) Leaves.tuft(b, p[0], p[1] - .04, p[2], r(.22, .48), G(r(.55, .9)), l); else for (let k = 0; k < 5; k++) Leaves.frond(b, [p[0], p[1] + .04, p[2]], k * 1.26 + r(-.3, .3), r(.35, .62), 2, G(r(.6, .95)), r(.5, 1.0), i % 8); }
  // Roots: out of the tree, over the blocks or through them, and on along the ground, never straight
  for (let i = 0; i < 24; i++) { const a = (i % 2 ? 1 : -1) * (.44 + 2.65 * (i + l()) / 24), w = r(.055, .15) * (i % 5 ? 1 : 1.45), c = mixed([.25, .225, .175].map(q => q * r(.8, 1.25)), M(1), r(0, .4)), gone = l() < .25, top = gone ? r(.4, .65) : .87 + w * .5, p = [P(a + r(-.2, .2), 1.7, 1.32), P(a + r(-.16, .16), 2.35, .97), P(a + r(-.07, .07), 2.95, top), P(a + r(-.05, .05), 3.45, top), P(a + r(-.05, .05), R1 + .10 + w * .5, top - .16), P(a + r(-.10, .10), R1 + .17 + w * .4, .22)]; let R = 3.85, e = a; for (let k = 0, n = 2 + l() * 4 | 0; k < n; k++) { e += r(-.13, .13); R += r(.16, .40); p.push(P(e, R, .05 - .03 * k)); } for (let k = 1; k < p.length; k++) { const t = w * (1 - .07 * k); b.rod(p[k - 1], p[k], t + w * .07, c, t, 7); b.ball(...p[k], t * 1.04, t * 1.04, c, .05, k); } }
  const pot = [[0, .07], [.05, .125], [.12, .158], [.19, .15], [.25, .105], [.275, .07], [.31, .088]], T = [.46, .26, .17], [px, pv] = [-.80, 3.30], py = .85; for (let i = 1; i < pot.length; i++) b.rod([px, py + pot[i - 1][0], pv], [px, py + pot[i][0], pv], pot[i - 1][1], T, pot[i][1], 12); b.rod([px, py + .29, pv], [px, py + .305, pv], .07, [.20, .30, .33], .07, 12); // the water pot, full
});
add('oldtree', 'Shade tree with a slim trunk and a wide dome', N, {c: [.17, .33, .15], seen: 'Post', solid: [-.24, -.24, .24, .24, 0, 2], tags: 'big parking litchi canopy'}, b => {
  // One pale trunk, limbs that go out all round from head height, and a dense dome of drooping leaves that comes down to where one can just walk under it
  const T = [.60, .56, .49], D = [.42, .37, .30], l = chance(2311), r = (p, q) => p + (q - p) * l(); b.rod([.02, -.1, 0], [.0, .22, 0], .22, T, .155, 10); b.rod([0, .22, 0], [-.04, .85, .02], .155, T, .135, 10); b.rod([-.04, .85, .02], [.0, 1.45, .0], .135, T, .145, 10);
  const mass = (p, a, up, k, c, n, size) => { Leaves.id = 1; Leaves.mass(b, ...p, a, up, k, c, n, size, l); };
  for (let i = 0; i < 9; i++) { const a = i * 2.4 + r(-.2, .2), o = i < 6 ? r(1.9, 2.3) : r(.6, 1.0), y = i < 6 ? r(2.9, 3.4) : r(4.3, 4.8), s = sin(a), c = cos(a), m = [s * o * .42, 1.45 + (y - 1.45) * .52, c * o * .42], e = [s * o, y, c * o]; b.rod([s * .05, 1.32 + .02 * i, c * .05], m, .075, D, .052, 7); b.rod(m, e, .052, D, .02, 6); for (const k of [-.7, .7]) b.rod(m, [m[0] + sin(a + k) * .9, m[1] + r(.3, .7), m[2] + cos(a + k) * .9], .034, D, .012, 5); }
  for (let i = 0; i < 9; i++) { const a = i * 2 * PI / 9, s = sin(a), c = cos(a); mass([s * 1.25, 2.72, c * 1.25], .9, .55, 1, C(.62), 9, 1.25); mass([s * 2.25, 2.72 + r(-.1, .2), c * 2.25], .95, .66, i % 2, C(r(.9, 1.1)), 13, 1.05); mass([s * 2.7, 2.36 + r(-.1, .12), c * 2.7], .55, .30, 5, C(r(.95, 1.2)), 6, .95); if (i % 3 === 0) mass([s * 3.1, 3.3 + r(0, .5), c * 3.1], .5, .4, 1, C(1.35), 4, .9); }
  for (let i = 0; i < 7; i++) { const a = i * 2 * PI / 7 + .3, s = sin(a), c = cos(a); mass([s * 1.9, 3.95, c * 1.9], 1.05, .75, i % 2, C(r(1.0, 1.2)), 14, 1.1); mass([s * .9, 4.9, c * .9], .95, .65, 1, C(r(1.1, 1.35)), 10, 1.05); } mass([0, 5.45, 0], .8, .5, 0, C(1.4), 9, .95); mass([0, 3.7, 0], 1.6, .9, 1, C(.55), 16, 1.5);
});
add('kanchan', 'Kanchan tree in blossom', N, {c: [.86, .30, .60], seen: 'Post', solid: [-.18, -.18, .18, .18, 0, 2], tags: 'cherry blossom pink magenta flower orchid tree'}, b => {
  const T = [.36, .28, .25], l = chance(577), G = [.34, .47, .20]; b.rod([0, -.1, 0], [.05, .8, 0], .15, T, .12, 9); const at = [];
  for (let i = 0; i < 7; i++) { const a = i * 2.4, s = sin(a), c = cos(a), o = 1.0 + .5 * l(), y = 2.0 + .22 * i, m = [s * o * .5, 1.35 + .08 * i, c * o * .5], e = [s * o, y, c * o]; b.rod([.05, .7 + .04 * i, 0], m, .075, T, .05, 6); b.rod(m, e, .05, T, .02, 5); at.push(e); }
  // Its crown: green within, blossom in clouds over it, pale where the light gets to it, deep pink below; all of one plant, so that no ink runs between the clouds
  const tint = (r, g, u) => [C(r)[0], C(g)[1], C(u)[2]], PINK = [tint(1.10, 2.05, 1.32), tint(1.04, 1.45, 1.12), C(), tint(.86, .72, .86)], many = (p, a, up, k, c, n, size) => { Leaves.id = 2; Leaves.mass(b, ...p, a, up, k, c, n, size, l); };
  at.forEach(([x, y, v], i) => { const g = G.map(q => q * (.8 + .5 * l())); many([x * .9, y - .05, v * .9], .85, .5, i % 2, g, 9, .62); many([x * 1.12, y + .02, v * 1.12], .85, .5, 8, PINK[2 + i % 2], 12, .62); many([x * 1.02, y + .36, v * 1.02], .78, .42, 8, PINK[i % 3], 14, .54); many([x * 1.35, y - .28 + .2 * l(), v * 1.35], .42, .32, 8, PINK[1 + i % 3], 6, .46); if (i % 2) many([x * 1.25, y + .28, v * 1.25], .4, .3, i % 4 ? 0 : 1, g.map(q => q * 1.3), 4, .5); });
  many([0, 3.35, 0], 1.0, .5, 0, G, 9, .7); many([.1, 3.62, .05], 1.15, .52, 8, PINK[1], 18, .58); many([-.1, 3.9, -.1], .75, .34, 8, PINK[0], 9, .5); many([.5, 3.75, -.4], .4, .3, 0, G.map(q => q * 1.4), 4, .5);
});
/** One petal on the ground: a drop, its sides curled up a little, its tip paler. No ink runs round it (surface 45). */
const petal = (b, x, v, s, turn, c, l, low = .008) => { const e = [sin(turn), cos(turn)], o = [e[1], -e[0]], wide = s * (.36 + .14 * l()), curl = s * (.05 + .22 * l()), k = .82 + .34 * l(), y = low + .008 * l(), at = (u, w, h) => [x + e[0] * u + o[0] * w, y + h, v + e[1] * u + o[1] * w], n = q => [o[0] * q, .9, o[1] * q], p = [at(-s * .5, 0, 0), at(-s * .08, -wide * .78, curl * .7), at(s * .30, -wide * .80, curl), at(s * .5, wide * .12, curl * .35), at(s * .30, wide * .85, curl * .8), at(-s * .06, wide * .74, curl * .6)], t = [.72, .92, 1.06, 1.16, 1.02, .88].map(q => c.map(z => z < 0 ? z * q * k : min(1, z * q * k))); for (const m of [0, 1, 5, 1, 2, 4, 1, 4, 5, 2, 3, 4]) b.v(p[m], n([0, .3, .3, 0, -.3, -.3][m]), t[m], 45, 0, 0); };
const fallen = (C, l) => { const q = l(); if (q < .05) return [.50, .42, .20]; if (q < .10) return [.46, .26, .24]; const t = q < .38 ? [1.08, 1.9, 1.28] : q < .74 ? [1.02, 1.32, 1.08] : [.88, .9, .92]; return t.map((k, i) => C(k)[i]); };
add('petals', 'Fallen petals, pink', N, {c: [.88, .33, .62], solid: 0, tags: 'blossom flower ground kanchan'}, b => { // loose, thick under the crown and ever thinner outwards, in drifts as the wind leaves them; here and there a whole flower
  const l = chance(8233), n = Leaves.few ? 750 : 2100, heaps = Array.from({length: 26}, () => { const a = l() * 2 * PI, d = 2.9 * l() ** .75; return [d * sin(a), d * cos(a), .16 + .42 * l()]; }), spread = () => (l() + l() + l() - 1.5) * 1.3;
  for (let i = 0; i < n; i++) { let x, v; if (i % 5 < 2) { const h = heaps[l() * 26 | 0]; x = h[0] + spread() * h[2] * 1.5; v = h[1] + spread() * h[2]; } else { const a = l() * 2 * PI, d = 4.4 * l() ** (i % 5 === 4 ? .62 : 1.15); x = d * sin(a); v = d * cos(a); } petal(b, x, v, .080 + .060 * l(), l() * 6.3, fallen(C, l), l); }
  for (let i = 0; i < 34; i++) { const a = l() * 2 * PI, d = 3.3 * l() ** .8, x = d * sin(a), v = d * cos(a), s = .07 + .02 * l(), t = l() * 6, c = (i % 2 ? [1.05, 1.6, 1.2] : [1, 1, 1]).map((k, i) => C(k)[i]); for (let k = 0; k < 5; k++) { const q = t + k * 2 * PI / 5; petal(b, x + sin(q) * s * .5, v + cos(q) * s * .5, s, q, c, l, .016); } }
});
add('petaldrift', 'Petals blown against a kerb, 3 m', N, {c: [.88, .33, .62], solid: 0, tags: 'blossom flower ground kanchan'}, b => { const l = chance(4409); for (let i = 0; i < (Leaves.few ? 240 : 560); i++) { const x = (l() + l() + l() - 1.5) * 1.15, v = .30 * l() ** 2.6 * (1 + .8 * sin(x * 5)); petal(b, x, v, .065 + .05 * l(), l() * 6.3, fallen(C, l), l, .008 + .03 * max(0, 1 - v * 12) * l()); } });
add('gulmohar', 'Gulmohar, orange blossom', N, {c: [.30, .47, .17], seen: 'Post', solid: [-.3, -.3, .3, .3, 0, 2], tags: 'flame tree royal poinciana flower wall'}, b => {
  // A thick trunk that leans, and a crown wider than it is high; the blossom sits on top of the leaves, more of it on the side of the sun
  const T = [.47, .34, .24], l = chance(2903), r = (p, q) => p + (q - p) * l(), P = [[0, -.1, 0], [-.10, .7, .02], [-.32, 1.5, .05], [-.70, 2.3, .06]], tops = []; for (let i = 0; i < 3; i++) b.rod(P[i], P[i + 1], .25 - i * .03, T, .22 - i * .03, 9);
  for (let i = 0; i < 9; i++) { const a = i * 2.4 + r(-.2, .2), o = 1.5 + 2.1 * ((i * 5 % 9) / 8), s = sin(a), c = cos(a), y = 4.9 - .32 * o + r(-.2, .3), from = P[i % 2 + 2], m = [from[0] + s * o * .5, from[1] + (y - from[1]) * .62, from[2] + c * o * .5], e = [from[0] + s * o, y, from[2] + c * o]; b.rod(from, m, .10, T, .065, 6); b.rod(m, e, .065, T, .02, 5); tops.push(e); }
  tops.push([-.6, 5.3, 0]); const put = (p, a, up, k, c, n, size) => { Leaves.id = 3; Leaves.mass(b, ...p, a, up, k, c, n, size, l); };
  tops.forEach(([x, y, v], i) => { put([x, y, v], 1.25, .55, 2 + i % 2, C(r(.95, 1.25)), 15, 1.05); put([x * .8, y - .35, v * .8], 1.0, .4, 3, C(.68), 7, 1.1); for (let k = 0; k < 3; k++) put([x + r(-.8, .8), y + r(.25, .5), v + r(-.8, .8)], .26, .12, 8, [r(.82, .95), r(.30, .42), r(.08, .16)], 4, .28); });
});
add('piercedwall', 'Low white wall with a pierced pattern', N, {c: [.90, .89, .85], seen: 'Wall', solid: [-2.6, -.1, 2.6, .1, 0, .9], tags: 'parapet culvert lattice jali'}, b => { b.b(0, 0, 0, 5.2, .16, .2, C(.92)); b.b(0, .74, 0, 5.2, .14, .24, C()); for (const s of [-1, 1]) b.b(s * 2.5, .16, 0, .2, .58, .2, C()); for (let j = 0; j < 4; j++) for (let i = 0; i < 19; i++) if ((i + j) % 2) b.b(-2.28 + i * .2535, .16 + j * .145, 0, .25, .145, .12, C(.96)); });
add('floodpair', 'Two floodlights on a concrete block', N, {opts: {off: 'Switched off'}, c: DARK, light: .7, solid: [-.5, -.35, .5, .35, 0, .8], tags: 'spot light building lawn'}, (b, o) => { b.b(0, 0, 0, 1.0, .55, .7, CEMENT); b.b(0, .55, 0, 1.06, .04, .76, [.72, .70, .62]); for (const s of [-1, 1]) { b.rod([s * .24, .58, 0], [s * .24, .78, 0], .03, C()); b.at(s * .24, .84, 0, 0, -.7, 0, () => { b.b(0, -.14, 0, .4, .32, .2, C()); b.b(0, -.11, .102, .34, .26, .01, o.off ? GREY : LAMP, o.off ? 0 : 5); }); } });
add('hydrant', 'Fire hydrant with two valves', N, {c: [.62, .13, .09], seen: 'Post', solid: [-.4, -.2, .4, .2, 0, 1], tags: 'fire water red pipe'}, b => { b.up(0, 0, .055, 0, .95, C(), .055, 10); b.rod([-.38, .72, 0], [.38, .72, 0], .05, C(), .05, 10); for (const s of [-1, 1]) { b.rod([s * .38, .72, 0], [s * .38, .60, .16], .05, C(.9), .06, 10); b.up(s * .3, 0, .012, .74, .92, C(.7), .012, 6); b.up(s * .3, 0, .09, .92, .94, C(1.15), .09, 12); } b.up(0, 0, .1, .93, .97, C(1.1), .08, 12); });
add('hosebox', 'Fire hose box on legs', N, {c: [.62, .13, .09], seen: 'Post', solid: [-.45, -.15, .45, .15, 0, 1.4], tags: 'fire red cabinet'}, b => { for (const s of [-1, 1]) b.b(s * .36, 0, 0, .05, .7, .05, C(.8)); b.b(0, .66, 0, .86, .74, .26, C()); for (const s of [-1, 1]) b.b(s * .2, .78, .132, .28, .5, .01, [.80, .82, .80]); b.b(0, 1.4, 0, .92, .03, .32, C(.8)); });
add('outlet', 'Mouth of a drain in a slope', N, {c: [.62, .60, .53], tags: 'culvert concrete khai water', solid: [-.6, -.7, .6, .2, 0, 1.1]}, b => { for (const s of [-1, 1]) b.b(s * .5, -.6, 0, .2, 1.7, 1.0, C()); b.b(0, .95, 0, 1.3, .18, 1.1, C(1.06)); b.b(0, -.6, 0, 1, .62, 1, C(.8)); b.b(0, 0, -.42, .84, .96, .1, BLACK); });
add('mushlamp', 'Street lamp, dark mushroom head', N, {opts: {off: 'Switched off'}, c: [.58, .59, .58], light: 1, seen: 'Post', solid: [-.12, -.12, .12, .12, 0, 5], tags: 'road light pole path drain'}, (b, o) => { const D = [.17, .20, .19]; b.up(0, 0, .15, 0, .06, CEMENT, .15, 12); b.up(0, 0, .062, .06, 4.1, C(), .052, 10); b.up(0, 0, .085, 4.05, 4.32, D, .08, 10); b.up(0, 0, .05, 4.32, 4.42, D, .10, 10); for (const s of [-1, 1]) for (const [p, q] of [[[.07, 4.4], [.19, 4.54]], [[.19, 4.54], [.29, 4.72]], [[.29, 4.72], [.33, 4.88]]]) b.rod([s * p[0], p[1], 0], [s * q[0], q[1], 0], .026, D); b.b(0, .3, .1, .17, .26, .09, PAPER); b.up(0, 0, .30, 4.85, 4.87, o.off ? GREY : LAMP, .36, 16, o.off ? 0 : 5); b.up(0, 0, .46, 4.87, 4.93, D, .56, 18); b.up(0, 0, .56, 4.93, 5.05, D, .46, 18); b.up(0, 0, .46, 5.05, 5.13, D, .14, 18); b.rod([0, 2.72, 0], [-.2, 2.66, 0], .014, C(.7)); for (const [x, y] of [[-.08, 2.8], [-.22, 2.66]]) b.ball(x, y, .02, .05, .05, PAPER); });
add('gumtree', 'Tall tree with a pale trunk', N, {c: [.40, .52, .26], seen: 'Post', solid: [-.22, -.22, .22, .22, 0, 2], tags: 'eucalyptus white bark wall'}, b => { Leaves.tree(b, 0, 0, 0, 10.5, 'gum', C(1.1), chance(733), .2); });
add('darktree', 'Dense dark tree', N, {c: [.17, .32, .15], seen: 'Post', solid: [-.22, -.22, .22, .22, 0, 2], tags: 'jackfruit shade wall round'}, b => { Leaves.tree(b, 0, 0, 0, 6.2, 'dense', C(1.05), chance(5113), .1); });
add('dryleaves', 'A few dry leaves on the grass', N, {c: [.46, .30, .16], solid: 0, tags: 'fallen litter lawn ground autumn'}, b => { const l = chance(1201); for (let i = 0; i < (Leaves.few ? 30 : 60); i++) { const a = l() * 6.3, d = 3.2 * l() ** .7; petal(b, d * sin(a), d * cos(a), .07 + .07 * l(), l() * 6.3, C(.7 + .7 * l()), l, .01); } });
add('weeds', 'Weeds, a strip of 3 m', N, {c: [.27, .45, .18], solid: 0, tags: 'creeper undergrowth ground cover verge wild'}, (b, o) => { const l = chance(o?.v ? 3911 + o.v * 7907 : 3911), r = (p, q) => p + (q - p) * l(); if (o?.v) { // [v]: a clump of its own; [hang]: it hangs over an edge in front
    const long = r(.5, 1.6), p = l() * 6.3, bow = r(-.3, .3), hang = o.hang, n = 3 + (l() * 7 | 0), wide = r(.14, .42); for (let i = 0; i < n; i++) { const x = r(-long, long), z = bow * sin(x * 1.7 + p) + r(-wide, wide), h = r(.04, .30) * l() + .03; Leaves.mass(b, x, h * .5, z, r(.14, .46), h, [4, 4, 1, 0, 2][l() * 5 | 0], C(r(.65, 1.35)), 3 + (l() * 4 | 0), r(.22, .58), l); } if (hang) for (let i = 0; i < 2 + l() * 5; i++) { const x = r(-long, long), down = r(.12, .5); for (let y = 0; y < down; y += .13) Leaves.mass(b, x + r(-.07, .07), .03 - y, .24 + r(-.03, .05), r(.07, .2) * (1.1 - y), .07, 4, C(r(.7, 1.3)), 3, r(.16, .34), l); }
    for (let i = 0, m = 3 + l() * 20; i < m; i++) Leaves.tuft(b, r(-long, long) * 1.1, -.02, r(-wide, wide) * 1.4, l() < .2 ? r(.4, .85) : r(.12, .36), [C(1.3), C(1.0), [.42, .50, .20], C(1.6), [.50, .46, .24]][l() * 5 | 0], l); for (let i = 0, m = l() * 3 | 0; i < m; i++) { const x = r(-long, long) * .8, z = r(-.2, .2), k = 2 + l() * 4 | 0, t = l() * 6; for (let j = 0; j < k; j++) Leaves.frond(b, [x, .05, z], t + j * 6.3 / k + r(-.4, .4), r(.3, .8), 2, C(r(1.1, 1.6)), r(.6, 1.1), j); } return; } for (let i = 0; i < 9; i++) Leaves.mass(b, -1.35 + i * .34, .03, r(-.38, .38), r(.24, .44), r(.04, .13), 4, C(r(.75, 1.25)), 4, r(.30, .55), l); for (let i = 0; i < 17; i++) { const s = l() < .22 ? r(.5, .8) : r(.16, .36); Leaves.tuft(b, r(-1.5, 1.5), -.02, r(-.45, .45), s, [C(1.3), C(1.0), [.42, .50, .20], C(1.6)][i % 4], l); } for (const [x, v] of [[-.9, .1], [.7, -.2]]) for (let i = 0; i < 4; i++) Leaves.frond(b, [x, .05, v], i * 1.6 + x, r(.45, .75), 2, C(r(1.2, 1.6)), r(.7, 1.1), i); });
add('tallgrass', 'Tall wild grass', N, {c: [.44, .54, .25], solid: 0, tags: 'weeds reed dry field'}, (b, o) => { const l = chance(o?.v ? 6101 + o.v * 7907 : 6101), r = (p, q) => p + (q - p) * l(), many = o?.v ? 6 + l() * 20 | 0 : 17; for (let i = 0; i < many; i++) { const a = r(0, 6.3), d = 1.7 * l() ** .6, k = r(.8, 1.25), dry = l() < .35 ? 1 : 0; Leaves.tuft(b, d * sin(a), -.03, d * cos(a) * .8, r(.45, 1.25) * (1.1 - d * .22), [(.40 + .20 * dry) * k, (.52 + .02 * dry) * k, (.22 + .06 * dry) * k], l, l() < .8 ? 9 : 6); } });
for (const n of [1, 2, 3]) add('grime' + n, 'Old yellow dirt on a wall, ' + n, S, {on: 'wall', solid: 0, y: 0, c: [.66, .52, .22], tags: 'dirty cracks hostel used'}, b => b.tag(0, 1.5, .008, 4.2, 3, {paint: 'grime' + n})); add('grimefloor', 'Old dirt on a floor', S, {on: 'floor', solid: 0, c: [.60, .48, .24], tags: 'dirty stain hostel used'}, b => b.tag(0, .008, 0, 3, 2, {p: -PI / 2, paint: 'grimefloor'}));
for (const n of [1, 2, 3]) add('stain' + n, 'Rain and mould on a wall, ' + n, S, {on: 'wall', solid: 0, y: 0, c: [.4, .4, .36], tags: 'old wall dirt weathered damp'}, b => b.tag(0, .925, .008, 4.62, 1.85, {paint: 'stain' + n, skin: true}));
add('ironpole', 'Power pole of rusty iron', N, {c: [.46, .25, .19], seen: 'Post', solid: [-.18, -.18, .18, .18, 0, 3], tags: 'electric lattice wire'}, b => {
  const H = 8.4, q = y => .17 - .10 * y / H; for (const x of [-1, 1]) for (const v of [-1, 1]) b.rod([x * q(0), 0, v * q(0)], [x * q(H), H, v * q(H)], .024, C(), .02, 4); for (let i = 0; i < 14; i++) { const y = i * .6, a = q(y), z = q(y + .6), s = i % 2 ? 1 : -1; for (const k of [-1, 1]) { b.rod([-s * a, y, k * a], [s * z, y + .6, k * z], .012, C(.9), .012, 4); b.rod([k * a, y, -s * a], [k * z, y + .6, s * z], .012, C(.9), .012, 4); } }
  for (const y of [7.5, 8.2]) { b.b(0, y, 0, 1.2, .07, .07, C(.8)); for (const x of [-.52, 0, .52]) b.up(x, 0, .05, y + .07, y + .22, WHITE, .035, 7); }
});
add('creeperpole', 'Old pole, grown over', N, {c: [.27, .44, .18], seen: 'Post', solid: [-.16, -.16, .16, .16, 0, 3], tags: 'concrete post ivy electric'}, b => { const l = chance(449); b.up(0, 0, .13, -.1, 7, [.58, .57, .53], .09, 8); b.b(0, 6.5, 0, 1.0, .08, .08, [.40, .34, .30]); for (let y = .3; y < 4.6; y += .5) Leaves.mass(b, 0, y, 0, .5 - .05 * y, .36, 4, C(.95 + .3 * l()), 5, .75, l); });
add('steelrail', 'Steel railing', B, {c: STEEL, solid: [-.75, -.04, .75, .04, 0, .9], tags: 'handrail entrance'}, b => { for (const x of [-.72, 0, .72]) b.rod([x, 0, 0], [x, .9, 0], .022, C()); for (const y of [.25, .48, .7]) b.rod([-.72, y, 0], [.72, y, 0], .012, C()); b.rod([-.78, .9, 0], [.78, .9, 0], .026, C()); });

const Y = 'Glass';
add('cracked', 'Pane of glass, cracked all over', Y, {c: [.80, .93, .95], solid: 0, y: .56, tags: 'broken shattered window'}, b => { // safety glass that has cracked and still hangs in its frame
  const W = .62, H = 1.70, hit = [-.08, .98], g = b.part('glass'); let n = 41; const luck = () => (n = n * 16807 % 2147483647) / 2147483647, out = ([x, y]) => abs(x) > W / 2 || y < 0 || y > H, inside = ([x, y]) => [max(-W / 2, min(W / 2, x)), max(0, min(H, y))]; g.box(-W / 2, -.027, W / 2, .027, 0, H, [.86, .95, .96], 21);
  const nx_ = 14, ny_ = 38, at = Array.from({length: ny_ + 1}, (_, j) => Array.from({length: nx_ + 1}, (_, i) => [-W / 2 + W * (i + (j % 2) * .5 - .25 + (luck() - .5) * .66) / nx_, H * (j + (luck() - .5) * .66) / ny_]));
  const flat = (p, c) => { for (const z of [-.0282, .0282]) b.quad(...p.map(([x, y]) => [x, y, z]), c); }, line = (p, q, w, c) => { if (out(p) && out(q)) return; p = inside(p); q = inside(q); const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy); if (l < .008) return; const nx = -dy / l * w, ny = dx / l * w; flat([[p[0] - nx, p[1] - ny], [q[0] - nx, q[1] - ny], [q[0] + nx, q[1] + ny], [p[0] + nx, p[1] + ny]], c); };
  for (let j = 0; j <= ny_; j++) for (let i = 0; i <= nx_; i++) { // crumbs of glass, brighter around the blow
    const p = at[j][i], r = at[j][i + 1], u = at[j + 1]?.[i], q = at[j + 1]?.[i + 1], near = Math.hypot(p[0] - hit[0], p[1] - hit[1]), c = [.50, .66, .70]; if (r && u && q && ![p, r, u, q].some(out)) { const k = luck(); if (k < .5 - near * .3) flat([p, r, q, u], k < .16 ? [1, 1, 1] : [.90, .97, .97]); else if (k > .93) flat([p, r, q, u], [.74, .88, .91]); } if (r && luck() < .9) line(p, r, .0012, c); if (u && luck() < .9) line(p, u, .0012, c); }
  for (let i = 0; i < 11; i++) { let a = (i + luck() * .7) * 2 * PI / 11, p = hit; for (let j = 0; j < 9; j++) { a += (luck() - .5) * .5; const q = [p[0] + sin(a) * .11, p[1] + cos(a) * .11]; line(p, q, .0026 - j * .00015, [.34, .50, .55]); p = q; } }
});
add('g_board', 'Glass partition', Y, {c: [.70, .86, .88], tags: 'divider screen separate frosted'}, b => { b.part('glass').box(-.78, -.006, .78, .006, .1, 1.95, GLASS, 15); for (const s of [-1, 1]) { b.b(s * .8, 0, 0, .05, 2, .06, STEEL); b.b(s * .76, 0, 0, .06, .05, .46, STEEL); } b.b(0, 1.95, 0, 1.6, .05, .06, STEEL); b.b(0, .06, 0, 1.6, .05, .06, STEEL); });
add('g_table', 'Glass table', Y, {c: [.62, .82, .84], seen: 'Table', tags: 'meeting'}, b => { b.part('glass').box(-.7, -.4, .7, .4, .72, .74, GLASS, 15); for (const x of [-1, 1]) for (const v of [-1, 1]) b.rod([x * .6, 0, v * .32], [x * .56, .72, v * .28], .022, STEEL); b.b(0, .3, 0, 1.1, .02, .03, STEEL); });
add('g_case', 'Glass showcase', Y, {c: [.62, .30, .20], tags: 'display trophy cabinet'}, b => { b.b(0, 0, 0, 1.2, .5, .45, C()); b.b(0, 2, 0, 1.24, .06, .48, C()); for (const x of [-1, 1]) for (const v of [-1, 1]) b.b(x * .58, .5, v * .205, .03, 1.5, .03, STEEL); for (const y of [1, 1.5]) b.b(0, y, 0, 1.12, .012, .38, [.70, .84, .86]); for (const [x, y] of [[-.35, .5], [.1, 1.01], [.36, .5], [-.2, 1.51], [.3, 1.51]]) { b.up(x, 0, .04, y, y + .05, WOOD); b.up(x, 0, .015, y + .05, y + .14, GOLD); b.up(x, 0, .02, y + .13, y + .24, GOLD, .06, 10); } b.part('glass').box(-.58, -.205, .58, .205, .5, 2, GLASS, 15); });
add('g_rail', 'Glass railing', Y, {c: STEEL, tags: 'balcony handrail'}, b => { b.part('glass').box(-.95, -.006, .95, .006, .08, .95, GLASS, 15); for (const s of [-1, 1]) b.b(s * .97, 0, 0, .05, 1, .05, C()); b.b(0, 1, 0, 2, .05, .07, C()); });

// ---- The offices on the first floor ----
/** The same luck every time: numbers from 0 to 1. */
const lucky = n => () => (n = n * 16807 % 2147483647) / 2147483647;
const FILES = [[.20, .30, .44], [.58, .22, .18], [.84, .80, .68], [.26, .42, .36], [.80, .60, .28], [.36, .28, .42]];
/** A bundle of papers from y up, h high, every sheet a little different, now and then one that sticks out. */
const bundle = (b, x, y, v, h, luck, tape = true) => { const n = max(2, round(h / .035)); for (let i = 0; i < n; i++) b.at(x + (luck() - .5) * .03, y + h * i / n, v + (luck() - .5) * .03, (luck() - .5) * .22, 0, 0, () => b.b(0, 0, 0, .22, h / n - .003, .30, luck() > .8 ? [.88, .76, .52] : PAPER.map(q => q * (.86 + .14 * luck())))); if (tape) { b.b(x, y, v, .238, h + .003, .016, [.66, .16, .14]); b.b(x, y, v, .016, h + .004, .318, [.66, .16, .14]); } };
add('filerack', 'See-through rack with papers', N, {c: [.50, .54, .56], back: true, opts: {projects: 'Projects in it', other: 'Filled another way'}, tags: 'open rack shelf files documents project steel store'}, (b, o) => {
  const W = 1, D = .4, H = 1.92, luck = lucky(o.other ? 8191 : 77), ys = [.10, .54, .98, 1.42, H - .03], E = .016;
  for (const s of [-1, 1]) for (const v of [-1, 1]) { b.b(s * (W / 2 - E), 0, v * (D / 2 - .003), .034, H, .005, C()); b.b(s * (W / 2 - .003), 0, v * (D / 2 - E), .005, H, .034, C(.86)); for (let y = .22; y < H; y += .22) b.b(s * (W / 2 - E), y, v * (D / 2 + .0002), .008, .03, .0052, C(.45)); } // angle iron with its holes
  for (const y of ys) { b.b(0, y - .006, 0, W - .02, .008, D - .02, C(1.12)); for (const v of [-1, 1]) b.b(0, y - .03, v * (D / 2 - .008), W - .02, .03, .005, C()); }
  for (const s of [-1, 1]) { b.rod([s * (W / 2 - .01), .12, -D / 2 + .02], [s * (W / 2 - .01), .96, D / 2 - .02], .005, C(.8), .005, 5); b.rod([s * (W / 2 - .01), 1.0, D / 2 - .02], [s * (W / 2 - .01), 1.84, -D / 2 + .02], .005, C(.8), .005, 5); }
  const files = (x, y, to) => { while (x < to - .07) { const w = .055 + .03 * luck(), h = .29 + .05 * luck(), c = FILES[floor(luck() * 6)], lean = luck() > .84 ? .16 : 0; if (x + w + (lean ? .07 : 0) > to) break; b.at(x + w / 2 + (lean ? .05 : 0), y, (luck() - .5) * .04, 0, 0, lean, () => { b.b(0, 0, 0, w, h, .27, c); b.b(0, .06, .136, w * .7, .10, .004, PAPER); b.b(0, .215, .136, w * .4, .03, .003, c.map(q => q * .5)); }); x += w + (lean ? .08 : .005) + (luck() > .85 ? .05 : 0); } };
  const stack = (x, y, h, tape) => bundle(b, x, y, (luck() - .5) * .04, h, luck, tape), carton = (x, y, w, h) => { b.b(x, y, 0, w, h, .32, [.74, .56, .38]); b.b(x, y + h, 0, .06, .003, .32, [.86, .76, .56]); b.b(x, y + h * .35, .162, w * .5, h * .32, .003, PAPER); };
  if (!o.projects) { files(-.46, ys[0] + .002, .02); stack(.17, ys[0] + .002, .24, true); stack(.38, ys[0] + .002, .31, true); stack(-.34, ys[1] + .002, .17, true); stack(-.09, ys[1] + .002, .30, false); files(.06, ys[1] + .002, .46); files(-.46, ys[2] + .002, .16); stack(.30, ys[2] + .002, .22, false); if (o.other) { carton(-.25, ys[3] + .002, .4, .26); stack(.10, ys[3] + .002, .12, true); stack(.34, ys[3] + .002, .28, true); } else { stack(-.33, ys[3] + .002, .11, false); files(-.18, ys[3] + .002, .46); } carton(o.other ? .2 : -.22, H - .02, .42, .22); stack(o.other ? -.26 : .28, H - .02, .09, true); return; }
  // What students have built: a little car, a house, boards with their wires, a plotter, and the folders that belong to them
  const y1 = ys[1] + .002, y2 = ys[2] + .002, y3 = ys[3] + .002, chips = (x, y, w, d) => { b.b(x, y, 0, w, .012, d, [.10, .38, .30]); for (let i = 0; i < 6; i++) b.b(x + (luck() - .5) * w * .7, y + .012, (luck() - .5) * d * .7, .02 + .04 * luck(), .012 + .02 * luck(), .02 + .03 * luck(), luck() > .7 ? [.80, .20, .15] : luck() > .5 ? STEEL : BLACK); for (let i = 0; i < 4; i++) { const a = x + (i - 1.5) * w * .2, c = [[.80, .20, .15], [.96, .74, .22], [.20, .42, .70], BLACK][i]; b.rod([a, y + .02, d * .35], [a + .03, y + .10 + .03 * luck(), d * .1], .005, c, .005, 5); b.rod([a + .03, y + .10, d * .1], [a + .07 * luck(), y + .02, -d * .3], .005, c, .005, 5); } };
  carton(-.26, ys[0] + .002, .4, .30); carton(.23, ys[0] + .002, .42, .24); chips(-.26, y1, .34, .24); b.b(.18, y1 + .055, 0, .30, .05, .17, o.other ? [.24, .48, .66] : [.84, .30, .16]); b.b(.15, y1 + .105, 0, .15, .05, .13, [.16, .19, .22]); for (const s of [-1, 1]) for (const v of [-1, 1]) b.rod([.18 + s * .10, y1 + .045, v * .085], [.18 + s * .10, y1 + .045, v * .115], .045, BLACK, .045, 10); b.rod([.30, y1 + .10, 0], [.36, y1 + .28, 0], .004, STEEL, .004, 5);
  b.b(-.24, y2, 0, .40, .015, .30, [.40, .56, .34]); b.b(-.26, y2 + .015, -.02, .20, .12, .16, PAPER); b.prism([[-.13, y2 + .135], [.09, y2 + .135], [-.02, y2 + .235]], -.38, -.14, [.70, .30, .20]); b.b(-.26, y2 + .015, .061, .035, .07, .004, WOOD); for (const x of [-.10, -.07]) { b.up(x, .08, .006, y2 + .015, y2 + .06, BARK, .006, 5); b.round(x, y2 + .08, .08, .028, .035, LEAF, .028, 4, 6); } chips(.24, y2, .32, .22);
  files(-.46, y3, -.02); b.b(.10, y3, 0, .02, .30, .02, STEEL); b.b(.40, y3, 0, .02, .30, .02, STEEL); b.b(.25, y3 + .29, 0, .34, .025, .03, STEEL); b.b(.25, y3, 0, .36, .02, .26, DARK); b.b(.22, y3 + .22, .02, .05, .08, .05, [.96, .74, .22]); stack(-.2, H - .02, .10, true); b.b(.22, H - .02, 0, .36, .14, .28, [.82, .84, .82]); b.b(.22, H - .02, .142, .20, .05, .003, [.24, .48, .66]);
});
add('paperpile', 'Pile of papers, untidy', Z, {on: 'top', c: PAPER, opts: {tall: 'Higher', other: 'Another pile'}, tags: 'files messy documents stack bundle'}, (b, o) => { const luck = lucky(o.other ? 977 : 41), h = o.tall ? .34 : .16; bundle(b, 0, 0, 0, h, luck, o.other); if (o.tall) { b.at(.25, 0, .03, .5, 0, 0, () => bundle(b, 0, 0, 0, h * .45, luck, true)); } for (let i = 0; i < 3; i++) b.at((luck() - .5) * .16 + (o.tall ? 0 : .16), i * .003 + (o.tall ? h : 0), (luck() - .5) * .14, luck() * 2, 0, 0, () => b.b(0, 0, 0, .21, .003, .297, C(.96 + .04 * luck()))); });
add('looseleaves', 'Papers on the floor', Z, {c: PAPER, solid: 0, tags: 'messy sheets fallen'}, b => { const luck = lucky(313); for (let i = 0; i < 7; i++) b.at((luck() - .5) * .9, .002 + i * .0015, (luck() - .5) * .7, luck() * 6, 0, 0, () => b.b(0, 0, 0, .21, .002, .297, C(.90 + .1 * luck()))); });
add('openbox', 'Carton, open, full of files', Z, {c: [.74, .56, .38], seen: 'Bag', opts: {other: 'Filled another way'}, tags: 'cardboard papers documents messy'}, (b, o) => { const W = .52, D = .40, H = .34, luck = lucky(o.other ? 607 : 59); b.b(0, 0, 0, W, .02, D, C(.8)); for (const s of [-1, 1]) { b.b(s * W / 2, 0, 0, .012, H, D, C()); b.b(0, 0, s * D / 2, W, H, .012, C(.94)); b.at(s * W / 2, H, 0, 0, 0, s * -2.2, () => b.b(0, 0, 0, .01, .19, D - .02, C(1.08))); b.at(0, H, s * D / 2, 0, s * 2.4, 0, () => b.b(0, 0, 0, W - .02, .17, .01, C(1.04))); } for (let x = -.22; x < .2;) { const w = .03 + .05 * luck(); b.at(x + w / 2, .02, (luck() - .5) * .04, 0, 0, (luck() - .5) * .16, () => b.b(0, 0, 0, w, .32 + .12 * luck(), .29, luck() > .45 ? PAPER.map(q => q * (.84 + .16 * luck())) : FILES[floor(luck() * 6)])); x += w + .008; } });
add('broken_door', 'Broken wooden door', N, {c: [.46, .28, .18], back: true, tags: 'door broken wood junk store'}, b => {
  b.at(0, 0, .14, 0, -.18, 0, () => {
    // Weathered wooden slab
    b.b(0, 0, 0, .88, 1.98, .045, C());
    // Side stiles & bottom/middle/top rails for recessed panel look
    b.b(0, .28, .026, .62, .62, .012, C(.82));
    // Cracked/partially missing upper panel exposing darker splintered backing
    b.b(0, 1.12, .024, .62, .64, .010, [.18, .12, .09]);
    b.b(-.13, 1.12, .029, .34, .60, .010, C(.88));
    b.at(.14, 1.28, .031, 0, 0, .34, () => b.b(0, 0, 0, .24, .32, .010, C(.76)));
    // Diagonal scuff / crack plank across the middle
    b.at(-.04, .98, .032, 0, 0, -.09, () => b.b(0, 0, 0, .74, .055, .008, C(.62)));
    // Bent steel hinges on left edge
    b.b(-.43, .36, .025, .055, .10, .016, STEEL);
    b.at(-.43, 1.48, .025, 0, 0, .28, () => b.b(0, 0, 0, .055, .10, .016, STEEL));
    // Loose brass lock plate & broken handle stub on right edge
    b.b(.34, .90, .028, .06, .18, .012, GOLD);
    b.rod([.34, 1.00, .032], [.34, 1.00, .075], .011, GOLD);
    b.rod([.34, 1.00, .075], [.27, .97, .075], .010, GOLD);
  });
  b.stop(-.45, -.12, .45, .18, 0, 2.0);
});
add('scanner', 'Scanner', E, {on: 'top', c: [.88, .89, .88], tags: 'flatbed copy document'}, b => { b.b(0, 0, 0, .46, .07, .34, C(.55)); b.b(0, .07, -.01, .45, .035, .31, C()); b.b(-.15, .02, .172, .09, .025, .006, DARK); b.b(.17, .03, .172, .02, .012, .006, [.35, .72, .95]); });
add('plasticrack', 'Small plastic rack', N, {c: [.60, .74, .76], back: true, tags: 'shelf low storage light'}, b => { const W = .5, D = .32, H = .98; for (const s of [-1, 1]) for (const z of [-1, 1]) { b.up(s * (W / 2 - .03), z * (D / 2 - .03), .019, 0, H, C(.92), .016, 8); b.round(s * (W / 2 - .03), H + .004, z * (D / 2 - .03), .021, .012, C(.8), .021, 4, 8); }
  for (const y of [.07, .37, .67, .94]) { b.b(0, y, 0, W - .02, .012, D - .02, C(1.04)); for (const z of [-1, 1]) b.b(0, y, z * (D / 2 - .008), W, .05, .016, C()); for (const s of [-1, 1]) b.b(s * (W / 2 - .008), y, 0, .016, .05, D, C()); for (let i = -2; i < 3; i++) b.b(i * .085, y + .018, D / 2 + .001, .05, .014, .003, C(.72)); }
  for (const [x, w, h, c] of [[-.17, .035, .23, [.24, .36, .52]], [-.13, .03, .22, [.70, .30, .24]], [-.095, .03, .23, [.30, .46, .36]], [-.06, .03, .215, [.24, .36, .52]]]) b.b(x, .082, 0, w, h, .22, c); b.b(.10, .082, 0, .2, .13, .2, [.80, .66, .46]);
  for (let i = 0; i < 6; i++) b.b(-.08 + (i % 3 - 1) * .006, .382 + i * .022, (i % 2) * .008, .23, .02, .21, i === 3 ? [.90, .74, .50] : i % 2 ? PAPER : [.90, .88, .82]); b.up(.14, .02, .042, .382, .50, [.88, .55, .26], .046, 12);
  b.b(.1, .682, 0, .2, .07, .15, [.86, .86, .84]); b.b(.1, .752, 0, .206, .018, .156, [.30, .46, .62]); b.up(-.13, 0, .035, .682, .85, [.55, .74, .86], .035, 12); b.up(-.13, 0, .018, .85, .885, WHITE, .018, 10); }); // four trays on round legs, with what somebody keeps beside their desk
add('snakeplant', 'Tall plant in a pot', O, {c: [.66, .30, .20], seen: 'Plant', back: true, tags: 'flower indoor sansevieria window'}, b => { b.up(0, 0, .10, 0, .22, C(), .145, 14); b.up(0, 0, .155, .20, .235, C(1.08), .155, 14); b.up(0, 0, .13, .222, .228, [.28, .20, .16], .13, 12); const luck = lucky(23); for (let k = 0; k < 9; k++) { const a = k * 2.4, r = .02 + .06 * luck(), h = .34 + .30 * luck(), w = .030 + .012 * luck(), t = .06 + .10 * luck(), s = sin(a), c = cos(a), P = (d, y, q) => [s * d + c * q, .22 + y, c * d - s * q], dark = [.16, .36, .26].map(q => q * (.85 + .3 * luck())), n = [s, .2, c]; for (const [d0, y0, d1, y1, w0, w1] of [[r, 0, r + t * .3, h * .55, w * .7, w], [r + t * .3, h * .55, r + t, h, w, .002]]) { for (const [g, col] of [[1, [.66, .70, .36]], [.62, dark]]) { const o_ = g < 1 ? .002 : 0, q = [P(d0 + o_, y0, -w0 * g), P(d0 + o_, y0, w0 * g), P(d1 + o_, y1, w1 * g), P(d1 + o_, y1, -w1 * g)]; for (const z of [1, -1]) b.face(q.map(p => [p[0] - (z < 0 ? s * o_ * 2 : 0), p[1], p[2] - (z < 0 ? c * o_ * 2 : 0)]), col, [q[0][0] - n[0] * z, q[0][1], q[0][2] - n[2] * z]); } } } });
add('deskflag', 'Small flag on a stand', S, {on: 'top', c: [.95, .52, .18], tags: 'india tricolour desk'}, b => { b.up(0, 0, .04, 0, .015, STEEL, .035, 12); b.up(0, 0, .004, .015, .40, STEEL, .004, 6); b.round(0, .405, 0, .008, .008, GOLD, .008, 4, 6); for (const [i, c] of [[2, C()], [1, WHITE], [0, [.12, .48, .24]]]) b.b(.095, .23 + i * .053, 0, .18, .053, .004, c); b.rod([.095, .309, -.004], [.095, .309, .004], .018, [.12, .20, .50], .018, 12); });
const P_ = 'Pantry';
add('slab', 'Kitchen slab', P_, {c: [.24, .25, .27], back: true, seen: 'Table', tags: 'counter worktop granite kitchen pantry'}, b => { b.b(0, .82, 0, 1, .04, .60, C()); b.b(0, .82, .299, 1, .042, .012, C(1.5)); for (const s of [-1, 1]) b.b(s * .47, 0, -.02, .06, .82, .54, [.80, .77, .70]); b.b(0, .40, -.02, .90, .025, .52, [.72, .70, .66]); b.b(0, 0, -.28, .94, .82, .02, [.84, .81, .74]); });
add('hob', 'Gas stove', P_, {on: 'top', c: STEEL, tags: 'kitchen burner cook tea'}, b => { b.b(0, .02, 0, .62, .07, .34, C()); b.b(0, .09, -.01, .58, .004, .28, C(.86)); for (const s of [-1, 1]) { b.b(s * .28, 0, 0, .03, .02, .28, BLACK); b.up(s * .15, -.01, .045, .094, .11, BLACK, .04, 12); b.ring(s * .15, .118, -.01, .085, .005, BLACK, 'y', 14, 4); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + .78; b.rod([s * .15 + sin(a) * .03, .118, -.01 + cos(a) * .03], [s * .15 + sin(a) * .10, .118, -.01 + cos(a) * .10], .005, BLACK, .005, 5); } b.rod([s * .15, .055, .17], [s * .15, .055, .195], .022, BLACK, .02, 12); } b.up(-.15, -.01, .075, .124, .20, [.78, .80, .80], .08, 14); b.up(-.15, -.01, .082, .20, .206, C(.8), .082, 14); b.rod([-.07, .175, -.01], [.07, .20, -.01], .008, BLACK, .009, 6); });
add('gascylinder', 'Gas cylinder', P_, {c: [.78, .16, .12], tags: 'lpg kitchen red'}, b => { b.up(0, 0, .14, 0, .04, C(.6), .14, 14); b.up(0, 0, .13, .04, .10, C(), .16, 16); b.up(0, 0, .16, .10, .46, C(), .16, 16); b.up(0, 0, .16, .46, .55, C(), .07, 16); b.up(0, 0, .03, .55, .62, GOLD, .02, 8); b.ring(0, .66, 0, .095, .008, C(.7), 'y', 14, 5); for (let i = 0; i < 3; i++) { const a = i * 2.09; b.rod([sin(a) * .09, .54, cos(a) * .09], [sin(a) * .095, .66, cos(a) * .095], .008, C(.7), .008, 6); } });
add('fridge', 'Fridge', P_, {c: [.56, .14, .16], back: true, tags: 'refrigerator kitchen cold'}, b => { b.b(0, .04, 0, .54, 1.30, .52, C(.8)); b.b(0, .05, .275, .535, .86, .035, C()); b.b(0, .925, .275, .535, .41, .035, C(1.06)); b.b(-.22, .56, .305, .022, .28, .03, STEEL); b.b(-.22, .98, .305, .022, .18, .03, STEEL); for (const s of [-1, 1]) b.b(s * .22, 0, 0, .05, .04, .44, BLACK); b.b(.16, 1.20, .294, .10, .03, .003, PAPER); });
add('kitchensink', 'Kitchen sink', P_, {c: STEEL, back: true, seen: 'Table', tags: 'tap wash steel pantry'}, b => { b.b(0, 0, -.02, .56, .72, .46, [.80, .77, .70]); b.b(0, .72, 0, .64, .02, .54, [.24, .25, .27]); for (const s of [-1, 1]) { b.b(s * .24, .74, .02, .03, .10, .42, C()); b.b(0, .74, .02 + s * .20, .50, .10, .03, C()); } b.b(0, .742, .02, .46, .006, .38, C(.7)); b.up(0, .02, .02, .748, .752, BLACK, .02, 10); b.rod([0, .74, -.23], [0, 1.08, -.23], .012, C(1.1)); b.rod([0, 1.08, -.23], [0, 1.06, -.02], .011, C(1.1)); b.b(.0, .88, -.21, .10, .02, .03, C(1.1)); });
add('posh_slab', 'Executive marble counter', P_, {c: [.18, .19, .21], back: true, seen: 'Table', tags: 'counter marble walnut executive pantry'}, b => {
  b.b(0, 0, -.02, .98, .08, .50, [.10, .10, .11]);
  b.b(0, .08, -.01, 1, .74, .56, [.35, .22, .14]);
  for (const s of [-1, 1]) {
    b.b(s * .245, .10, .274, .47, .68, .016, [.39, .25, .16]);
    b.b(s * .06, .66, .288, .14, .012, .012, GOLD);
  }
  b.b(0, .82, 0, 1, .04, .60, C());
  b.b(0, .82, .299, 1, .042, .010, [.28, .29, .32]);
  b.b(-.18, .8605, .04, .42, .001, .012, [.55, .56, .58]);
  b.b(.22, .8605, -.12, .34, .001, .009, [.48, .50, .52]);
});
add('posh_backsplash', 'Tile backsplash', P_, {on: 'wall', y: .86, solid: 0, c: [.92, .91, .87], tags: 'tile backsplash pantry'}, b => {
  b.b(0, 0, .01, 4.24, .68, .018, C());
  for (let i = 1; i <= 4; i++) b.b(0, i * .136, .020, 4.22, .006, .003, [.80, .79, .76]);
  for (let i = -8; i <= 8; i++) b.b(i * .24, .34, .020, .005, .66, .003, [.82, .81, .78]);
  b.b(0, .68, .016, 4.26, .018, .026, GOLD);
});
add('black_fridge', 'Double-door black fridge', P_, {c: [.13, .14, .16], back: true, tags: 'refrigerator double door black executive'}, b => {
  b.b(0, .03, 0, .88, 1.79, .62, C(.86));
  for (const s of [-1, 1]) b.b(s * .34, 0, 0, .12, .03, .54, BLACK);
  for (const s of [-1, 1]) b.b(s * .222, .05, .322, .428, 1.74, .036, C());
  b.b(0, .05, .338, .014, 1.74, .012, BLACK);
  b.b(-.042, .62, .354, .018, .72, .022, STEEL);
  b.b(.042, .62, .354, .018, .72, .022, STEEL);
  b.b(-.24, .98, .341, .16, .26, .012, [.07, .08, .10]);
  b.b(-.24, 1.13, .348, .12, .03, .004, BLUELIT, 5);
  b.b(0, 1.77, .342, .86, .014, .008, STEEL);
});
add('warm_panel', 'Warm ceiling light', G, {...LIGHT, on: 'ceiling', solid: 0, c: [1.0, .90, .74], light: 1, tags: 'light ceiling warm executive'}, (b, o) => {
  b.b(0, -.03, 0, .64, .03, .64, [.24, .22, .20]);
  b.b(0, -.033, 0, .60, .010, .60, GOLD);
  b.b(0, -.037, 0, .56, .008, .56, o.off ? GREY : [1.0, .89, .70], o.off ? 0 : 5);
});
add('auto_coffee', 'Automatic coffee dispenser', P_, {on: 'top', c: [.16, .17, .19], tags: 'coffee vending automatic machine pantry'}, b => {
  b.b(0, 0, -.02, .34, .44, .30, C());
  b.b(0, .02, .125, .30, .40, .02, STEEL);
  b.b(0, .04, .11, .22, .20, .06, [.08, .09, .10]);
  b.b(0, .03, .14, .26, .02, .10, DARK);
  for (let i = -3; i <= 3; i++) b.b(i * .03, .051, .14, .010, .004, .08, STEEL);
  b.b(0, .21, .135, .07, .04, .04, DARK);
  for (const s of [-1, 1]) b.rod([s * .018, .21, .145], [s * .018, .175, .145], .006, STEEL, .005, 6);
  b.b(0, .32, .138, .20, .065, .008, [.06, .07, .09]);
  b.b(-.06, .355, .143, .038, .018, .004, [.98, .72, .24], 5);
  b.b(.04, .355, .143, .024, .018, .004, GREENLIT, 5);
  b.b(0, .44, -.04, .26, .025, .20, [.10, .11, .13]);
});
add('espresso_pro', 'Commercial espresso machine', P_, {on: 'top', c: [.78, .80, .82], tags: 'espresso coffee machine commercial barista'}, b => {
  // Brushed stainless base feet & recessed grated drip tray
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.up(sx * .33, sz * .16, .026, 0, .04, [.22, .23, .25], .028, 10);
  b.b(0, .04, -.04, .78, .40, .34, C(.92));
  for (const s of [-1, 1]) b.b(s * .38, .04, .02, .04, .38, .40, C(.76));
  b.b(0, .04, .16, .74, .055, .16, C(.84));
  b.b(0, .095, .16, .66, .008, .13, [.14, .15, .17]);
  for (let i = -8; i <= 8; i++) b.b(i * .036, .100, .16, .008, .004, .125, STEEL);
  // Boiler front panel, top cup warmer rails & stacked white porcelain cups
  b.b(0, .11, .11, .72, .31, .05, C(1.04));
  b.b(0, .42, -.02, .76, .04, .38, C(.98));
  for (const s of [-1, 1]) b.b(s * .37, .46, -.02, .016, .045, .36, STEEL);
  b.b(0, .46, -.20, .74, .045, .016, STEEL);
  for (const [cx, cz] of [[-.26, -.04], [-.12, -.02], [.04, -.06], [.18, -.02], [.29, -.05]]) {
    b.up(cx, cz, .032, .46, .515, WHITE, .024, 10);
    if (cx < .1) b.up(cx, cz, .028, .515, .565, WHITE, .022, 10);
  }
  // Dual chrome group heads + central hot water wand
  for (const sx of [-.16, .16]) {
    b.b(sx, .27, .175, .12, .10, .10, C(1.12));
    b.up(sx, .19, .052, .245, .285, STEEL, .046, 12);
    b.up(sx, .19, .044, .232, .248, [.24, .25, .27], .040, 12);
  }
  b.rod([0, .31, .135], [0, .31, .195], .011, STEEL, .010, 8);
  b.rod([0, .31, .195], [0, .19, .205], .009, STEEL, .008, 8);
  b.b(0, .24, .198, .018, .036, .018, BLACK);
  // Water-level sight glass frame (live water overlay drawn in coffee.js)
  b.b(.285, .165, .138, .042, .115, .014, [.22, .23, .25]);
  b.b(.285, .175, .146, .026, .095, .006, [.10, .14, .16]);
  // Pressure/temp dial bezel (live rotating needle drawn in coffee.js)
  b.rod([-.285, .185, .132], [-.285, .185, .152], .044, [.20, .21, .23], .044, 16);
  b.rod([-.285, .185, .151], [-.285, .185, .155], .036, PAPER, .036, 16);
  // Lower shot button clusters
  for (const bx of [-.21, 0, .21]) {
    b.b(bx, .052, .240, .16, .036, .012, [.08, .09, .10]);
    for (let i = -2; i <= 2; i++) b.b(bx + i * .026, .064, .248, .012, .012, .004, i === 0 ? [.98, .72, .24] : STEEL, i === 0 ? 5 : 0);
  }
  // Dual angled steam wands + rubber grips + rotary steam knobs
  for (const s of [-1, 1]) {
    b.rod([s * .33, .34, .135], [s * .33, .34, .175], .024, BLACK, .022, 10);
    b.rod([s * .33, .28, .14], [s * .36, .18, .22], .008, STEEL, .007, 8);
    b.rod([s * .345, .235, .178], [s * .352, .21, .198], .012, BLACK, .012, 8);
    b.rod([s * .36, .18, .22], [s * .34, .115, .24], .006, STEEL, .009, 8);
  }
});
add('bean_grinder', 'Commercial coffee grinder', P_, {on: 'top', c: [.16, .17, .19], tags: 'coffee grinder beans hopper'}, b => {
  b.b(0, 0, 0, .18, .22, .22, C());
  b.b(0, .01, .13, .14, .018, .09, DARK);
  b.b(0, .095, .125, .10, .015, .06, STEEL);
  b.b(0, .13, .118, .055, .07, .045, STEEL);
  b.up(0, -.01, .042, .22, .28, C(1.2), .055, 12);
  b.up(0, -.01, .048, .285, .36, [.20, .12, .08], .076, 12);
  const g = b.part('glass');
  g.up(0, -.01, .052, .28, .42, [.82, .86, .88], .092, 14, 20);
  b.up(0, -.01, .094, .42, .435, [.10, .11, .12], .094, 14);
});
// ---- For the top floor: seminar hall, conference room, the Boss's room ----
const T_ = 'Hall and meeting', MAR = [.44, .11, .14], TRI = [[.95, .52, .18], WHITE, [.12, .48, .24]];
add('tabletchair', 'Chair with a writing board', T_, {c: MAR, seen: 'Chair', tags: 'seminar class lecture student cantilever'}, b => { // the board is on their right, as in the hall
  b.b(0, .42, .02, .48, .08, .46, C()); b.b(0, .40, .02, .44, .02, .42, BLACK); b.at(0, .54, -.23, 0, -.15, 0, () => { b.at(0, 0, 0, PI / 2, 0, 0, () => b.prism([[-.17, 0], [.17, 0], [.23, .08], [.235, .30], [.19, .45], [.12, .50], [-.12, .50], [-.19, .45], [-.235, .30], [-.23, .08]], -.035, .035, C())); });
  for (const s of [-1, 1]) { const x = s * .235; b.rod([x, .66, -.27], [x, .40, -.2], .014, BLACK); b.rod([x, .40, -.2], [x, .40, .2], .014, BLACK); b.rod([x, .40, .2], [x * 1.06, .02, .25], .014, BLACK); b.rod([x * 1.06, .02, .25], [x * 1.06, .02, -.28], .014, BLACK); } b.rod([-.25, .02, -.28], [.25, .02, -.28], .014, BLACK);
  b.rod([.245, .42, -.02], [.29, .66, -.02], .012, BLACK); b.rod([.29, .66, -.22], [.29, .66, .20], .012, BLACK); b.b(.27, .672, -.06, .11, .018, .30, [.84, .66, .42]); b.b(.16, .672, .20, .34, .018, .25, [.84, .66, .42]);
});
add('confchair', 'Chair with a high back, on wheels', T_, {c: [.27, .075, .10], seen: 'Chair', tags: 'conference meeting executive swivel'}, b => { b.up(0, 0, .03, .1, .43, BLACK); for (let i = 0; i < 5; i++) { const a = i * 2 * PI / 5; b.rod([0, .1, 0], [sin(a) * .28, .06, cos(a) * .28], .02, BLACK); b.round(sin(a) * .28, .032, cos(a) * .28, .032, .032, BLACK, .032, 4, 6); } const s = b.part('swivel', [0, 0, 0]); s.b(0, .43, .02, .50, .09, .48, C()); s.at(0, .55, -.23, 0, -.11, 0, () => { s.b(0, 0, 0, .46, .52, .07, C()); s.b(0, .52, 0, .42, .10, .065, C(.94)); s.b(0, .04, -.045, .40, .50, .025, BLACK); }); for (const k of [-1, 1]) { s.rod([k * .27, .47, .02], [k * .285, .66, .02], .014, BLACK); s.b(k * .285, .66, 0, .05, .03, .28, BLACK); } });
/** The table all round three sides of the middle: open at its front, round at its back, where whoever leads the meeting sits. */
add('utable', 'Conference table, open at one end', T_, {c: [.82, .58, .32], seen: 'Table', tags: 'meeting horseshoe u shape round'}, b => {
  const W = 2.55, D = 3.45, w = .56, y1 = .72, y2 = .76, turn = -D / 2 + W / 2 * .72, n = 16, ring = (r, l) => [[r, D / 2], ...Array.from({length: n + 1}, (_, i) => { const a = PI * i / n; return [cos(a) * r, turn - sin(a) * l]; }), [-r, D / 2]], out = ring(W / 2, W / 2 * .72), in_ = ring(W / 2 - w, W / 2 * .72 - w), side = (p, a, z, col, back) => { for (let i = 0; i + 1 < p.length; i++) { const q = p[i], r = p[i + 1], m = [(q[0] + r[0]) / 2, (q[1] + r[1]) / 2], c = back[i]; b.face([[q[0], a, q[1]], [r[0], a, r[1]], [r[0], z, r[1]], [q[0], z, q[1]]], col, [c[0] * .02 + m[0] * .98, (a + z) / 2, c[1] * .02 + m[1] * .98]); } };
  for (let i = 0; i + 1 < out.length; i++) for (const [y, m] of [[y2, 0], [y1, 9]]) b.face([out[i], out[i + 1], in_[i + 1], in_[i]].map(q => [q[0], y, q[1]]), C(m ? .7 : 1), [0, m ? 9 : 0, 0]);
  side(out, y1, y2, C(.72), in_); side(in_, y1, y2, C(.72), out); const f = ring(W / 2 - .16, W / 2 * .72 - .16), g = ring(W / 2 - .19, W / 2 * .72 - .19); side(f, .02, y1, C(.86), g); side(g, .02, y1, C(.64), f); // the boards below stand back, for the knees
  for (const s of [-1, 1]) { b.b(s * (W / 2 - w / 2), y1, D / 2 + .001, w, y2 - y1, .004, C(.72)); b.b(s * (W / 2 - w / 2), 0, D / 2 - .05, w - .06, y1, .03, C(.86)); for (let i = 0; i < 4; i++) b.up(s * (W / 2 - w * .52), D / 2 - .5 - i * .62, .035, y2, y2 + .006, BLACK, .035, 10); b.stop(s > 0 ? W / 2 - w : -W / 2, turn, s > 0 ? W / 2 : w - W / 2, D / 2, 0, y2); }
  for (let i = 0; i < 6; i++) { const a = PI * i / 6, z = PI * (i + 1) / 6, l = W / 2 * .72, p = [[a, 0], [z, 0], [a, w], [z, w]].map(([t, k]) => [cos(t) * (W / 2 - k), turn - sin(t) * (l - k)]); b.stop(min(...p.map(q => q[0])), min(...p.map(q => q[1])), max(...p.map(q => q[0])), max(...p.map(q => q[1])), 0, y2); }
});
add('clothtable', 'Small table with a white cloth', T_, {c: [.93, .93, .91], seen: 'Table', tags: 'conference monitor cloth'}, b => { b.b(0, .70, 0, .72, .02, .56, C()); const n = 9; for (const [x1, v1, x2, v2] of [[-.36, .28, .36, .28], [.36, -.28, -.36, -.28], [.36, .28, .36, -.28], [-.36, -.28, -.36, .28]]) for (let i = 0; i < n; i++) { const at = t => [mix(x1, x2, t), mix(v1, v2, t)], p = at(i / n), q = at((i + 1) / n), o = i % 2 ? 1.035 : 1.0, u = i % 2 ? 1.0 : 1.035; b.face([[p[0], .72, p[1]], [q[0], .72, q[1]], [q[0] * u, .03, q[1] * u], [p[0] * o, .03, p[1] * o]], C(i % 2 ? .97 : .90), [0, .3, 0]); } b.stop(-.37, -.29, .37, .29, 0, .72); });
add('roundcam', 'Conference camera, sees all round', T_, {on: 'top', c: [.16, .17, .19], tags: 'meeting video 360 webcam microphone'}, b => { b.up(0, 0, .055, 0, .02, C(), .05, 16); b.up(0, 0, .032, .02, .20, C(1.5), .036, 16); b.up(0, 0, .036, .20, .27, BLACK, .036, 16); b.up(0, 0, .037, .225, .232, BLUELIT, .037, 16, 5); b.up(0, 0, .036, .27, .282, C(), .026, 16); });
add('touchpad', 'Control for the conference camera', T_, {on: 'top', c: [.22, .23, .25], tags: 'meeting speaker puck remote'}, b => { b.up(0, 0, .075, 0, .022, C(), .068, 18); b.up(0, 0, .05, .022, .026, BLACK, .05, 18); for (let i = 0; i < 4; i++) b.b(sin(i * PI / 2) * .028, .026, cos(i * PI / 2) * .028, .010, .002, .010, i ? PAPER : GREENLIT, 5); });
/** Not a sign but a television: a thin black edge, a call or a picture on it, its box and its cable below. */
add('bigtv', 'Television, large', T_, {on: 'wall', y: 1.02, solid: 0, c: BLACK, opts: {picture: 'A picture instead of a call', cctv: 'Security cameras', off: 'Switched off'}, tags: 'display led screen monitor smart video call meeting'}, (b, o) => {
  const W = 1.62, H = .93, z = .066, L = o.off ? 0 : 5, p = (x, y, w, h, c, d = 0, m = L) => b.b(x, y, z + d, w, h, .002, c, m); b.b(0, .05, .02, .74, .46, .04, [.12, .13, .15]); b.b(0, 0, .045, W, H, .036, C()); b.b(0, .004, .0645, .10, .010, .002, STEEL); b.b(.70, .006, .0645, .012, .006, .002, RED, L);
  if (o.off) { p(0, .035, W - .036, H - .053, [.045, .055, .065]); return; } p(0, .035, W - .036, H - .053, [.07, .10, .13]);
  if (o.cctv) { for (const x of [-1, 1]) for (const y of [0, 1]) p(x * (W - .036) / 4, .035 + y * (H - .053) / 2, (W - .036) / 2 - .008, (H - .053) / 2 - .008, [.20, .25, .25], .001, 0); b.tag(0, .035 + (H - .053) / 2, z + .006, W - .036, H - .053, {live: true}); return; }
  if (o.picture) { p(0, .035, W - .036, .30, [.26, .42, .30], .001); p(0, .335, W - .036, .577, [.52, .72, .82], .001); b.rod([.42, .70, z + .003], [.42, .70, z + .004], .075, [.98, .86, .56], .075, 16, L); p(-.20, .31, .66, .26, [.86, .74, .54], .003); p(-.20, .57, .72, .035, [.62, .24, .16], .004); for (let i = 0; i < 5; i++) p(-.46 + i * .13, .42, .07, .08, [.24, .40, .46], .005); p(-.20, .31, .07, .12, [.20, .18, .18], .005); return; }
  const who = (x, y, w, h, back, coat, skin, hair, k) => { p(x, y, w, h, back, .001); const dot = (u, r, d, c) => b.rod([x, y + h * u, z + d], [x, y + h * u, z + d + .001], h * r, c, h * r, 16, L); dot(.605, .165, .004, hair); dot(.55, .140, .006, skin); dot(.24, .27, .002, coat); p(x, y, h * .54, h * .25, coat, .003); p(x, y + h * .30, h * .14, h * .12, skin, .004); };
  who(-.21, .115, 1.09, .755, [.62, .70, .68], [.20, .28, .42], [.66, .44, .30], [.10, .08, .08]); [[[.78, .70, .56], [.62, .24, .20], [.72, .50, .34]], [[.50, .62, .72], [.86, .80, .66], [.56, .36, .24]], [[.60, .68, .52], [.24, .42, .40], [.70, .47, .32]]].forEach(([a, c, s], i) => who(.57, .115 + i * .257, .40, .241, a, c, s, i === 1 ? [.32, .31, .31] : [.10, .08, .08]));
  for (let i = 0; i < 4; i++) p(-.12 + i * .08, .058, .045, .032, i === 3 ? RED : [.36, .42, .46], .002);
  b.b(0, H + .002, .05, .17, .035, .035, DARK); b.round(0, H + .02, .07, .012, .012, SCREEN, .008, 4, 8); b.b(-.05, -.13, .05, .72, .07, .08, DARK); b.rod([.52, 0, .03], [.52, -.30, .02], .008, BLACK);
});
add('tissues', 'Box of tissues', T_, {on: 'top', c: [.90, .90, .88], tags: 'paper napkin table'}, b => { b.b(0, 0, 0, .23, .07, .12, C()); b.b(0, .0701, 0, .12, .002, .04, C(.6)); b.taper(0, .072, 0, .09, .02, .05, .05, .05, WHITE); });
add('standflag', 'Flag on a stand', T_, {c: [.95, .52, .18], tags: 'india tricolour national office'}, b => { b.up(0, 0, .17, 0, .035, [.36, .22, .13], .14, 18); b.up(0, 0, .016, .035, 2.12, [.72, .56, .28], .012, 8); b.round(0, 2.15, 0, .028, .035, GOLD, .028, 6, 10);
  // Hanging down in folds, saffron outside, green inside
  const n = 6; for (let i = 0; i < 3; i++) for (let k = 0; k < n; k++) { const at = (j, y) => { const t = (i * n + j) / (3 * n), a = 2.6 * PI * t, open = mix(.55, 1, sm((2.05 - y) / 1.1)); return [.02 + .46 * t * open + .012 * sin(a * 2), y, .035 * cos(a * 1.7) * open]; }, c = i ? TRI[i] : C(), shade = c.map(q => q * (k % 2 ? .90 : 1)), y1 = 2.05 - .10 * i, y0 = 1.02 + .13 * i, p = [at(k, y1 - .017 * k), at(k + 1, y1 - .017 * (k + 1)), at(k + 1, y0), at(k, y0)]; b.face(p, shade, [.1, 1.4, -9]); b.face(p.map(q => [q[0], q[1], q[2] - .004]), shade, [.1, 1.4, 9]); }
  b.stop(-.12, -.12, .12, .12, 0, 2.1); });
add('epodium', 'Digital lectern', T_, {c: [.92, .92, .90], seen: 'Table', text: 'XIELIT', words: 'On its front', ink: '#2d55a4', tags: 'seminar computer speech smart podium stage'}, b => { b.b(0, .06, .02, .62, .62, .50, [.20, .24, .32]); b.b(0, .06, .275, .56, .62, .02, C()); b.up(-.12, .29, .05, .20, .30, C(.7), .05, 12); b.b(0, .68, .02, .70, .08, .58, C()); b.b(0, .76, .28, .70, .24, .03, C()); b.tag(0, .88, .298, .60, .18, {plain: true}); b.at(0, .78, -.02, 0, -.35, 0, () => { b.b(0, 0, 0, .62, .04, .42, [.20, .24, .32]); b.b(-.10, .04, 0, .36, .006, .28, SCREEN); b.b(.20, .04, 0, .14, .004, .28, BLACK); }); b.b(0, 1.0, .27, .72, .02, .05, C(.8)); b.b(0, 0, .02, .54, .06, .44, BLACK); });
add('lectern', 'Wooden lectern with a board', T_, {c: [.80, .58, .32], seen: 'Table', text: 'XIELIT', words: 'On its front', ink: '#2d55a4', tags: 'speech podium seminar stage'}, b => { b.b(0, 0, .02, .62, 1.06, .40, C()); b.b(0, 0, .02, .66, .06, .44, C(.8)); b.at(0, 1.10, -.01, 0, -.24, 0, () => { b.b(0, 0, 0, .70, .03, .52, C(1.08)); b.b(0, .03, -.23, .66, .03, .02, C(.8)); }); b.b(0, .66, .225, .58, .34, .012, PAPER); b.tag(0, .83, .233, .52, .22, {plain: true}); b.rod([.16, 1.14, .10], [.16, 1.40, -.02], .007, BLACK); b.round(.16, 1.41, -.03, .020, .028, BLACK, .020, 4, 6); });
/** The Boss's: a dark top with a leather mat, and joined to it a long white one along the wall. */
add('execdesk', 'Large desk, dark wood', T_, {c: [.19, .115, .085], seen: 'Table', back: true, tags: 'boss executive office modern'}, b => { b.b(0, .70, 0, 2.2, .055, .95, C(1.12)); b.b(0, .755, .06, 1.15, .006, .56, [.19, .11, .09]); b.b(0, .10, -.34, 1.96, .60, .03, C(.86)); b.b(0, .10, -.355, 1.96, .05, .004, STEEL); for (const s of [-1, 1]) b.b(s * 1.0, 0, 0, .07, .70, .86, C()); b.b(.74, .12, .12, .42, .56, .56, C(.94)); for (let i = 0; i < 3; i++) { b.b(.74, .14 + i * .18, .405, .39, .165, .012, C(1.15)); b.b(.74, .285 + i * .18, .414, .20, .010, .012, STEEL); } });
add('sidetop', 'Low counter, white top', T_, {c: [.95, .94, .90], seen: 'Table', back: true, tags: 'boss credenza side office modern'}, b => { b.b(0, .70, 0, 1, .045, .52, C()); b.b(0, .06, -.02, .99, .64, .46, [.27, .16, .11]); b.b(0, 0, -.03, .95, .06, .42, BLACK); for (const s of [-1, 1]) { b.b(s * .247, .09, .213, .478, .58, .014, [.33, .20, .13]); b.b(s * .06, .50, .224, .012, .14, .012, STEEL); } });
add('honours', 'Board with names in gold', T_, {on: 'wall', solid: 0, y: 1.35, c: [.07, .065, .07], text: 'Bosses', words: 'On top', ink: '#d9a43c', tags: 'list roll black office former'}, b => { b.b(0, 0, .014, 1.12, .92, .024, GOLD); b.b(0, .018, .017, 1.084, .884, .024, C()); b.tag(0, .82, .031, .9, .12, {plain: true}); b.b(0, .745, .030, 1.02, .006, .002, GOLD); for (const x of [-.40, .22]) b.b(x, .05, .030, .005, .69, .002, GOLD); const luck = lucky(211); for (let i = 0; i < 8; i++) { const y = .67 - i * .082; b.b(-.47, y, .030, .05, .012, .002, GOLD); b.b(-.36 + .22 * (.6 + .4 * luck()), y, .030, .44 * (.6 + .4 * luck()), .013, .002, GOLD); b.b(.37, y, .030, .20, .012, .002, GOLD); } });
/** One wall all of a piece: dark and polished in the middle, light beige at both ends with strips of gold, and a small light over what hangs there. */
add('goldwall', 'Wall of wooden slats, gold at the sides', T_, {on: 'wall', solid: 0, y: 0, tall: true, c: [.27, .15, .095], tags: 'lining cladding fluted office boss modern beige brown'}, (b, o, H) => {
  const W = 4.1, h = H - .2, side = .66, mid = W - 2 * side, z = .022; b.b(0, .10, .008, mid, h - .10, .02, C(), 34); /* 32 is her skin (her.js) */ b.b(0, 0, .012, W, .10, .03, [.13, .08, .06]);
  for (const s of [-1, 1]) { const c = s * (W - side) / 2; b.b(c, .10, .012, side, h - .10, z, [.91, .84, .72]); for (const g of [-.18, .18]) for (const d of [-.034, .034]) b.b(c + g + d, .10, .0232, .026, h - .10, .001, [.80, .60, .24]); b.b(s * mid / 2, .10, .018, .022, h - .10, .034, [.80, .60, .24]); }
});
add('whitewall', 'White wall, a metre wide', T_, {on: 'wall', solid: 0, y: 0, tall: true, c: [.96, .96, .94], tags: 'plaster plain panel'}, (b, o, H) => b.b(0, .13, .002, 1, H - .33, .006, C()));
add('glassboard', 'Small glass board to write on', T_, {on: 'wall', solid: 0, y: 1.32, c: [.78, .90, .89], tags: 'whiteboard notice marker office writing'}, b => {
  const w = .74, h = .54; b.b(0, 0, .030, w, h, .010, C()); b.tag(0, h / 2, .0365, w - .012, h - .012, {paint: 'notes'}); for (const x of [-1, 1]) for (const y of [.035, h - .035]) b.rod([x * (w / 2 - .035), y, .002], [x * (w / 2 - .035), y, .046], .013, STEEL, .013, 10);
  b.b(0, -.045, .032, .30, .012, .058, STEEL); b.rod([-.11, -.024, .036], [.02, -.024, .036], .009, [.13, .30, .74], .009, 8); b.rod([.02, -.024, .036], [.05, -.024, .036], .010, [.08, .18, .50], .010, 8); b.b(.10, -.033, .034, .07, .022, .034, [.20, .24, .30]);
});
const HUNG = {president: 'President', father: 'Father of the nation', minister: 'Prime Minister'};
add('officialportrait', 'Portrait in a golden frame', T_, {on: 'wall', solid: 0, y: 1.42, c: [.74, .55, .24], opts: {president: HUNG.president, minister: HUNG.minister}, tags: 'gandhi father of the nation president prime minister office picture'}, (b, o) => { const w = .56, h = .70; for (const s of [-1, 1]) { b.b(s * (w / 2 - .022), 0, .018, .044, h, .036, C()); b.b(0, s < 0 ? 0 : h - .044, .018, w - .088, .044, .036, C()); } b.b(0, .044, .012, w - .088, h - .088, .02, PAPER); for (const s of [-1, 1]) b.b(s * (w / 2 - .050), .050, .026, .008, h - .10, .008, C(.7)); b.tag(0, h / 2, .0245, w - .112, h - .112, {paint: o.president ? 'president' : o.minister ? 'minister' : 'father'}); });
add('boardsign', "The institute's board", T_, {on: 'wall', solid: 0, y: 1.35, c: [.97, .96, .93], tags: 'nielit conference name sign'}, b => { b.b(0, 0, .012, 1.40, 1.0, .02, C()); for (const s of [-1, 1]) { b.b(s * .70, 0, .014, .014, 1.0, .026, STEEL); b.b(0, s < 0 ? -.007 : .993, .014, 1.414, .014, .026, STEEL); } b.tag(0, .5, .0235, 1.38, .98, {paint: 'board'}); });
add('eventbanner', 'Tall banner of a meeting', T_, {on: 'floor', solid: [-.45, -.12, .45, .12, 0, 2], c: STEEL, tags: 'standee rollup chintan shivir'}, b => { b.b(0, 0, 0, .90, .08, .22, C()); b.b(0, .08, 0, .86, 2.0, .014, PAPER); b.b(0, 2.07, 0, .88, .025, .03, C(.8)); b.tag(0, 1.08, .0085, .855, 1.98, {paint: 'banner'}); });
add('bouquet', 'Large bunch of flowers in a vase', Z, {on: 'top', c: [.93, .90, .86], tags: 'pink purple conference'}, b => { b.up(0, 0, .075, 0, .03, C(.9), .075, 12); b.up(0, 0, .065, .03, .14, C(), .095, 12); b.up(0, 0, .095, .14, .24, C(), .075, 12); const luck = lucky(77), pink = [[.80, .22, .50], [.93, .88, .90], [.52, .20, .56], [.90, .45, .62], [.78, .24, .34]]; for (let i = 0; i < 26; i++) { const a = i * 2.4, u = sqrt((i + .5) / 26), R = .20 * u, y = .30 + .20 * (1 - u * u) + .03 * luck(), x = cos(a) * R, v = sin(a) * R; if (i % 3 === 0) b.rod([x * .3, .22, v * .3], [x * 1.12, y - .02, v * 1.12], .010, LEAF, .004, 4); b.ball(x, y, v, .034 + .012 * luck(), .028, pink[i % 5]); } });
add('notebook', 'Notebook, bound in leather', Z, {on: 'top', c: [.40, .20, .13], tags: 'diary meeting'}, b => { b.b(0, 0, 0, .17, .018, .24, C()); b.b(.004, .003, 0, .164, .012, .232, PAPER); b.b(.055, .018, 0, .010, .001, .24, C(.6)); });
add('artframe', 'Slim frame with a picture', T_, {on: 'wall', solid: 0, y: 1.3, c: [.12, .12, .13], opts: {other: 'Another picture', third: 'A third one'}, tags: 'modern painting photo wall art office'}, (b, o) => { b.b(0, 0, .014, .62, .82, .026, C()); b.b(0, .02, .018, .58, .78, .024, PAPER); const w = .42, h = .58, z = .032, y = .12, p = (x1, y1, x2, y2, c, d = 0) => b.box(x1, z, x2, z + .001 + d, y + y1, y + y2, c); if (o.third) { p(-w / 2, 0, w / 2, h, [.16, .30, .36]); for (let i = 0; i < 5; i++) p(-.17 + i * .075, .06, -.13 + i * .075, .12 + .09 * [1, 3, 2, 4, 2.6][i], [[.90, .62, .28], [.86, .84, .76]][i % 2], .001); } else if (o.other) { p(-w / 2, 0, w / 2, h, [.88, .80, .64]); p(-w / 2, 0, w / 2, .16, [.28, .44, .36], .001); p(-w / 2, .16, w / 2, .22, [.46, .60, .44], .001); b.rod([.07, y + .40, z], [.07, y + .40, z + .003], .075, [.90, .48, .24], .075, 20); } else { p(-w / 2, 0, w / 2, h, [.78, .86, .88]); p(-w / 2, 0, w / 2, .14, [.52, .60, .42], .001); p(-.15, .14, .15, .34, [.84, .72, .54], .001); p(-.17, .34, .17, .37, [.62, .28, .20], .002); for (let i = 0; i < 4; i++) p(-.125 + i * .068, .20, -.085 + i * .068, .28, [.24, .44, .48], .002); } });
add('ballplant', 'Round clipped plant in a pot', T_, {c: [.60, .36, .24], seen: 'Plant', back: true, tags: 'topiary boxwood indoor green ball door'}, b => { b.up(0, 0, .10, 0, .24, C(), .145, 14); b.up(0, 0, .155, .22, .26, C(1.08), .155, 14); b.up(0, 0, .02, .24, .36, BARK, .02, 8); b.ball(0, .52, 0, .22, .21, [.12, .30, .19], .035, 11); });
add('rofilter', 'Water purifier, small and new', W, {on: 'wall', y: 1.12, solid: 0, c: [.95, .95, .94], tags: 'ro filter drinking modern slim wall'}, b => { b.b(0, 0, .11, .27, .46, .20, C()); b.b(0, .20, .212, .23, .24, .008, [.10, .13, .17]); b.b(0, .33, .217, .13, .035, .003, BLUELIT, 5); b.b(0, .03, .212, .21, .15, .006, C(.82)); b.rod([0, .15, .21], [0, .15, .26], .012, STEEL); b.rod([0, .15, .26], [0, .11, .26], .011, STEEL); b.b(0, .015, .25, .20, .016, .10, C(.7)); });
add('doorhalf', 'Aluminium door with glass', B, {...DOOR, c: [.66, .68, .70], cut: [.95, 0, 2.15], tags: 'metal office single'}, b => { frame(b, .95, 2.15, 0, .22, C(.9)); const l = b.part('leaf', [-.475, 0, 0]), g = l.part('glass'); for (const x of [.045, .905]) l.b(x, .01, 0, .09, 2.13, .045, C()); for (const [y, h] of [[.01, .14], [.92, .12], [2.04, .10]]) l.b(.475, y, 0, .77, h, .045, C()); l.b(.475, .15, 0, .77, .77, .014, C(.94)); g.box(.09, -.006, .86, .006, 1.04, 2.04, [.86, .92, .92], 21); for (const s of [-1, 1]) { l.b(.90, .98, s * .035, .05, .17, .03, C(.7)); l.rod([.885, 1.05, s * .055], [.76, 1.05, s * .055], .010, STEEL); } over(b, 2.42); });
add('doorflat', 'Flush door, dark', B, {...DOOR, c: [.17, .13, .12], cut: [.95, 0, 2.1], tags: 'modern office boss wood'}, b => { frame(b, .95, 2.1, 0, .20, C(.8)); const l = b.part('leaf', [-.475, 0, 0]); l.box(0, -.022, .95, .022, .01, 2.09, C()); for (const s of [-1, 1]) { l.b(.86, .90, s * .026, .055, .24, .008, STEEL); l.rod([.86, 1.0, s * .03], [.86, 1.0, s * .07], .011, STEEL); l.rod([.90, 1.0, s * .07], [.72, 1.0, s * .07], .011, STEEL); } over(b, 2.33); });
/** Red tin on black rods, open to two sides: high at the walls behind and beside it, lower at the corner outside. */
add('tinshed', 'Tin roof over a terrace, on black rods', B, {c: [.62, .17, .14], tall: true, solid: 0, tags: 'shed corrugated red open'}, (b, o, H) => {
  const W = 6.3, D = 7.6, hi = min(H, 3.5) - .22, lo = hi - .55, K = [.08, .09, .10], y = v => mix(hi, lo, (v + D / 2) / D); for (const x of [-W / 2 + .30, -W / 6, W / 6, W / 2 - .22]) { b.rod([x, y(-D / 2) - .07, -D / 2 + .05], [x, y(D / 2 - .1) - .07, D / 2 - .1], .032, K); }
  b.prism([[-D / 2, hi], [D / 2 + .30, y(D / 2 + .30)], [D / 2 + .30, y(D / 2 + .30) + .03], [-D / 2, hi + .03]], -W / 2, W / 2 + .30, C(), 19); for (let i = 0; i < 5; i++) { const v = -D / 2 + .1 + i * (D - .3) / 4; b.rod([-W / 2 + .05, y(v) - .02, v], [W / 2 + .2, y(v) - .02, v], .020, K); }
  const post = (x, v) => { b.rod([x, 0, v], [x, y(v) - .06, v], .038, K); b.b(x, 0, v, .14, .02, .14, K); b.stop(x - .05, v - .05, x + .05, v + .05, 0, 2.4); }; for (const v of [-D / 2 + .25, -D / 6, D / 6, D / 2 - .22]) post(W / 2 - .22, v); for (const x of [-W / 6, W / 6]) post(x, D / 2 - .22); post(-W / 2 + .30, D / 2 - .22);
});
// ---- Porch wing railing, overhanging vine, lotus alpana, lobby desk, metal waiting bench, wooden T-sign, reception openings ----
add('lrail', 'L-shaped stainless railing with marble wing trim and accessible ramp', B, {c: [.78, .81, .83], opts: {left: 'Mirror for left wing'}, tags: 'handrail stainless steel marble porch landing ramp wheelchair accessible'}, (b, o) => {
  const s = o.left ? -1 : 1, X = x => s * x, MAR = [.23, .31, .29], TER = [.64, .36, .30], boxX = (x1, v1, x2, v2, y1, y2, col, m = 0) => b.box(min(X(x1), X(x2)), v1, max(X(x1), X(x2)), v2, y1, y2, col, m);
  const stopX = (x1, v1, x2, v2, y1, y2, step) => b.stop(min(X(x1), X(x2)), v1, max(X(x1), X(x2)), v2, y1, y2, step);
  // Real L-shaped wheelchair ramp & back corridor (s = +1 east wing, s = -1 west wing, placed at ±4.72, -0.85 on y=0.45):
  // side ramp rises from porch (v = -2.10 -> y = -0.45) to flat corner pad (v = -0.07..0.85, y = 0) between side rail and fin wall (x = 2.38).
  const backV = -.07, sideX = X(1.43), xA = X(-1.77), xB = sideX, vA = backV, vB = -1.36, xOut = 2.38, vBot = -2.10, vStep = -1.50;
  // Terracotta wavy-tile flat back corridor (behind back rail) & corner turning pad
  boxX(-1.82, backV, xOut, .85, -.45, .008, TER, 14);
  stopX(1.43, backV, xOut, .85, -.45, 0, true);
  // Walkable sloped terracotta side ramp rising smoothly from porch floor (-0.45) to corner turning pad (0)
  b.prism([[vBot, -.45], [backV, -.45], [backV, .008]], min(X(1.43), X(xOut)), max(X(1.43), X(xOut)), TER, 14);
  const N = 12;
  for (let i = 0; i < N; i++) {
    const a = mix(vBot, backV, i / N), z = mix(vBot, backV, (i + 1) / N);
    stopX(1.43, a, xOut, z, -.45, -.45 + .45 * (i + .6) / N, true);
  }
  // Dark marble border bands centered under the stainless steel railing posts
  boxX(-1.82, backV - .07, 1.50, backV + .07, 0, .010, MAR, 37);
  boxX(1.36, vStep, 1.50, backV + .07, 0, .010, MAR, 37);
  // Dark marble plinth along glass wall base and side drop curb separating marble landing from the sloped ramp
  boxX(-1.82, .73, xOut, .85, 0, .22, MAR, 37);
  boxX(1.39, vStep, 1.50, backV, -.45, .06, MAR, 37);
  // Flat 4-bar stainless steel L-railing along the inner border of the terracotta corridor/ramp
  const bar = (p, q, r) => b.rod(p, q, r, C(), r, 10, 27);
  const turnDown = (px, pz, dx, dz) => {
    const pts = [[px, .90, pz], [px + dx * .05, .89, pz + dz * .05], [px + dx * .09, .85, pz + dz * .09], [px + dx * .10, .79, pz + dz * .10]];
    for (let i = 0; i < 3; i++) bar(pts[i], pts[i + 1], .024);
  };
  bar([xA, .90, backV], [xB, .90, backV], .024);
  bar([sideX, .90, vA], [sideX, .90, vB], .024);
  turnDown(xA, backV, -s, 0);
  turnDown(sideX, vB, 0, -1);
  for (const y of [.24, .46, .68]) {
    bar([xA, y, backV], [xB, y, backV], .011);
    bar([sideX, y, vA], [sideX, y, vB], .011);
  }
  const post = (px, pz) => { b.up(px, pz, .020, 0, .90, C(), .020, 10, 27); b.up(px, pz, .045, 0, .018, C(.86), .045, 10, 27); };
  for (let i = 0; i < 4; i++) post(mix(xA, xB, i / 3), backV);
  post(sideX, mix(vA, vB, .5));
  post(sideX, vB);
  b.stop(min(xA, xB) - .05, backV - .06, max(xA, xB) + .05, backV + .06, 0, .95);
  b.stop(sideX - .06, vB - .05, sideX + .06, vA + .05, 0, .95);
});
add('bougainvillea', 'Overhanging bougainvillea vine', O, {c: [.16, .36, .18], solid: 0, tags: 'plant creeper vine flower arch pink porch'}, b => {
  const BARK_ = [.24, .18, .14], luck = lucky(307), path = [[0, 0, 0], [.04, .95, .05], [-.02, 1.85, .10], [-.06, 2.58, .28], [-.08, 2.74, .95], [-.04, 2.70, 1.75], [-.08, 2.60, 2.55], [-.02, 2.52, 3.20]];
  for (let i = 0; i + 1 < path.length; i++) b.rod(path[i], path[i + 1], .055 - i * .005, BARK_, .050 - i * .005, 6);
  const sprays = [[[.04, 2.62, .75], [-.36, 2.38, 1.45]], [[-.08, 2.70, 1.55], [.22, 2.48, 2.35]], [[-.06, 2.64, 2.25], [-.34, 2.40, 2.95]]];
  for (const [p, q] of sprays) b.rod(p, q, .022, BARK_, .010, 5);
  for (const [x, y, v, r, h, many] of [[0, 2.66, .55, .62, .42, 12], [-.06, 2.72, 1.35, .74, .46, 15], [-.04, 2.68, 2.15, .70, .44, 14], [-.05, 2.58, 2.88, .56, .38, 11], [.16, 2.46, 1.85, .44, .32, 9]]) {
    Leaves.mass(b, x, y, v, r, h, 0, C(.95 + .15 * luck()), Leaves.few ? round(many * .6) : many, .72, luck);
  }
  const blooms = [[.82, .16, .38], [.92, .28, .48]];
  for (let i = 0; i < 20; i++) {
    const v = .45 + 2.7 * luck(), x = -.28 + .56 * luck(), y = 2.44 + .42 * luck(), r = .045 + .035 * luck();
    b.ball(x, y, v, r, r * .8, blooms[i % 2], .08, i + 7);
  }
});
add('lotus', 'Lotus floor alpana', N, {c: [.85, .82, .76], solid: 0, tags: 'rangoli alpana flower floor marble entrance'}, b => {
  b.tag(0, .006, 0, 1.9, 1.9, {p: -PI / 2, paint: 'lotus'});
});
add('lobbydesk', 'Front lobby counter, white and walnut', N, {c: [.36, .20, .10], seen: 'Table', back: true, tags: 'reception desk security counter register'}, b => {
  const W = 1.28, D = .68, H = .98, WH = [.94, .94, .92];
  // Top counter shelf and inner worktop (open rear for chair/legs)
  b.b(0, H - .03, 0, W + .02, .03, D + .02, C(1.06), 38);
  b.b(0, .73, -.02, W - .08, .03, D - .12, WH);
  // Front & side walnut frame: base rail, mid-upper band, outer corner posts
  b.b(0, 0, .02, W, .04, D - .04, C(.78));
  b.b(0, .04, D / 2 - .025, W, .61, .04, WH);
  b.b(0, .65, D / 2 - .022, W, .12, .05, C(), 38);
  b.b(0, .77, D / 2 - .025, W, .18, .04, WH);
  for (const s of [-1, 1]) {
    const sx = s * (W / 2 - .025);
    b.b(sx, .04, 0, .05, H - .07, D, C(), 38);
    b.b(sx + s * .006, .04, 0, .04, .61, D - .12, WH);
    b.b(sx + s * .006, .65, 0, .044, .12, D - .10, C(1.02), 38);
    b.b(sx + s * .006, .77, 0, .04, .18, D - .12, WH);
  }
});
add('metalbench', 'Silver airport waiting bench', F, {c: [.74, .77, .79], seen: 'Chair', back: true, opts: {four: 'Four seats'}, tags: 'waiting row steel bench lobby reception'}, (b, o) => {
  const n = o.four ? 4 : 3, step = .52, W = n * step + .08, legX = W / 2 - .22;
  b.b(0, .33, -.02, W - .20, .05, .05, DARK);
  for (const s of [-1, 1]) {
    const x = s * legX;
    b.rod([x, .33, -.02], [x, .05, .24], .022, C(.95), .020, 8, 27);
    b.rod([x, .33, -.02], [x, .05, -.26], .022, C(.95), .020, 8, 27);
    b.b(x, 0, .24, .06, .04, .08, BLACK);
    b.b(x, 0, -.26, .06, .04, .08, BLACK);
    // Curved chrome armrest at each end
    const ax = s * (W / 2 - .03);
    b.rod([ax, .36, .16], [ax, .60, .14], .014, C(1.05), .014, 8, 27);
    b.rod([ax, .60, .14], [ax, .60, -.16], .014, C(1.05), .014, 8, 27);
    b.rod([ax, .60, -.16], [ax, .36, -.20], .014, C(1.05), .014, 8, 27);
  }
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * step;
    b.b(x, .38, .03, .45, .026, .40, C(), 27);
    b.b(x, .40, .22, .45, .024, .05, C(.92), 27);
    b.at(x, .41, -.18, 0, -.22, 0, () => b.b(0, 0, 0, .45, .40, .024, C(1.04), 27));
  }
});
add('woodsign', 'Wooden standing signpost', S, {...SIGN, on: 'floor', solid: [-.24, -.24, .24, .24, 0, 1.1], c: [.50, .30, .15], ink: '#f6f2e8', text: 'RECEPTION   LIBRARY', tags: 'stand sign direction lobby wood'}, b => {
  b.b(0, 0, 0, .46, .032, .055, C(.86), 38);
  b.b(0, 0, 0, .055, .032, .46, C(.86), 38);
  for (const s of [-1, 1]) {
    b.rod([s * .16, .02, 0], [s * .02, .18, 0], .016, C(.82), .016, 6);
    b.rod([0, .02, s * .16], [0, .18, s * .02], .016, C(.82), .016, 6);
  }
  b.b(0, .032, 0, .045, 1.01, .045, C(), 38);
  b.b(0, .94, 0, .96, .12, .03, C(.94), 38);
  for (const r of [0, PI]) b.tag(0, 1.0, r ? -.017 : .017, .94, .105, {r, plain: true});
});
add('woodwin', 'Window in a wooden wall', B, {on: 'opening', solid: 0, c: [.36, .20, .10], cut: [.72, 1.15, 2.02], opts: {frosted: 'Frosted glass'}, tags: 'reception wood window glass'}, (b, o) => {
  const W = .72, y1 = 1.15, y2 = 2.02, H = y2 - y1;
  for (const s of [-1, 1]) b.b(s * (W / 2 - .017), y1, 0, .035, H, .11, C(), 38);
  for (const q of [y1, y2 - .035]) b.b(0, q, 0, W, .035, .11, C(), 38);
  b.part('glass').box(-W / 2 + .035, -.007, W / 2 - .035, .007, y1 + .035, y2 - .035, o.frosted ? [.84, .90, .90] : GLASS, o.frosted ? 21 : 15);
});
add('wooddoor', 'Dark teak half-glass reception door', B, {...DOOR, c: [.40, .22, .12], cut: [.95, 0, 2.12], tags: 'reception wood glass half doorway'}, b => {
  frame(b, .95, 2.12, 0, .12, C(.78));
  const l = b.part('leaf', [-.475, 0, 0]);
  l.box(0, -.022, .95, .022, .01, 1.15, C(), 38);
  l.box(0, -.022, .075, .022, 1.15, 2.10, C(.94), 38);
  l.box(.875, -.022, .95, .022, 1.15, 2.10, C(.94), 38);
  l.box(0, -.022, .95, .022, 2.03, 2.10, C(.94), 38);
  l.part('glass').box(.075, -.007, .875, .007, 1.15, 2.03, GLASS, 15);
  for (const s of [-1, 1]) { l.rod([.87, 1.0, 0], [.87, 1.0, s * .06], .011, STEEL); l.rod([.87, 1.0, s * .06], [.77, 1.0, s * .06], .011, STEEL); }
  over(b, 2.34);
});
add('shuttle_tube', 'Shuttlecock tube', Z, {on: 'top', solid: 0, c: [.94, .95, .96], tags: 'badminton shuttle tube sport'}, b => {
  b.up(0, 0, .036, 0, .30, C(), .036, 12);
  b.up(0, 0, .037, .02, .08, [.80, .18, .16], .037, 12);
  b.up(0, 0, .037, .26, .31, [.18, .20, .24], .037, 12);
});
add('cricket_bat', 'Cricket bat', Z, {solid: 0, c: [.82, .66, .42], tags: 'cricket bat sport'}, b => {
  b.at(0, 0, 0, 0, 0, -.20, () => {
    b.b(0, 0, 0, .105, .56, .038, C());
    b.b(0, .54, 0, .062, .06, .032, C(.94));
    b.up(0, 0, .018, .58, .88, [.16, .18, .22], .017, 8);
    b.up(0, 0, .019, .86, .89, [.82, .22, .16], .019, 8);
  });
});
add('sport_cone', 'Training cone', Z, {solid: 0, c: [.92, .38, .12], tags: 'cone sport'}, b => {
  b.b(0, 0, 0, .22, .022, .22, C(.92));
  b.up(0, 0, .09, .022, .28, C(), .026, 10);
  b.up(0, 0, .058, .14, .18, WHITE, .048, 10);
});
}
