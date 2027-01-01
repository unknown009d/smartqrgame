'use strict';
// A campus that can be edited: floors, walls, floors and roads, things, and the points and ways of the app's map.
// Here it's turned into what is seen (Scene), and into what one can walk on and bump into (Place).

const SLAB = .2;
/** Kinds of surface that can be put on nearly anything. The number is the shader's. */
const STUFF = {
  '': ['Plain', 0], wood: ['Wood', 12], brick: ['Brick', 13], stone: ['Stone', 26], concrete: ['Concrete', 30], tile: ['Tiles', 2], panel: ['Panels', 28], metal: ['Metal', 27], sheet: ['Corrugated sheet', 19], marble: ['Marble', 37], teak: ['Teak wood', 38], dirtytile: ['Dirty tiles', 39], dirtywall: ['Stained wall', 40],
  clear: ['Clear glass', 20], frosted: ['Frosted glass', 21], ribbed: ['Ribbed glass', 22], pattern: ['Patterned glass', 23], mirror: ['Tinted glass', 24], solid: ['Tinted glass, solid', 25],
};
const isGlass = k => (STUFF[k]?.[1] ?? 0) >= 20 && STUFF[k][1] <= 24;
/** Walls one can draw. h: how high (else to the ceiling), t: how thick. */
const WALL_STYLES = {
  wall: {name: 'Wall', t: .2, c: [.93, .88, .80]}, panel: {name: 'Outer wall, panels', t: .24, c: [.80, .70, .56], k: 'panel'}, brick: {name: 'Brick wall', t: .22, c: [.70, .34, .24], k: 'brick'},
  school: {name: 'Wall, lower half grey-blue', t: .2, c: [.93, .91, .86], low: 1.35, lowc: [.62, .71, .74]}, board: {name: 'Partition board', t: .06, h: 2.1, c: [.74, .80, .80]}, glass: {name: 'Glass wall', t: .05, c: [.70, .86, .88], k: 'clear'}, framed: {name: 'Glass wall in a steel frame', t: .05, c: [.72, .88, .90], k: 'clear', bars: [1.02, 2.12]}, framed2: {name: 'Glass wall in a dark frame, on a base', t: .05, c: [.70, .84, .86], k: 'clear', bars: [1.08, 2.4], bar: [.16, .18, .19], foot: .18}, panes: {name: 'Glass wall, large panes in a dark frame', t: .05, c: [.74, .87, .89], k: 'clear', bars: [.48, 2.28], bar: [.25, .27, .28]}, frosted: {name: 'Frosted glass wall', t: .05, h: 2.3, c: [.80, .90, .90], k: 'frosted'}, curtain: {name: 'Glass front', t: .12, c: [.05, .33, .39], k: 'mirror'},
  office: {name: 'Wood and frosted glass, to the ceiling', t: .07, c: [.80, .54, .25], k: 'frosted', wood: 1.1}, cubicle: {name: 'Wood and frosted glass, low', t: .06, h: 1.4, c: [.80, .54, .25], k: 'frosted', wood: .98},
  tinted: {name: 'Tinted glass, nothing to see behind it', t: .06, c: [.24, .50, .49], k: 'solid', grid: [1.05, 1]},
  lining: {name: 'Wood panelling, for a wall', t: .024, c: [.68, .41, .19], planks: .26},
  woodpanel: {name: 'Dark teak wood panelling', t: .10, c: [.43, .24, .12], k: 'teak', planks: .46},
  low: {name: 'Low wall', t: .2, h: 1, c: [.93, .88, .80]}, parapet: {name: 'Roof edge', t: .24, h: .8, c: [.86, .74, .56], cap: [.52, .22, .16]}, boundary: {name: 'Boundary wall', t: .22, h: 1.85, c: [.93, .91, .86], cap: [.80, .79, .75]},
  fence: {name: 'Iron fence', t: .06, h: 1.7, c: [.14, .16, .18]}, rail: {name: 'Railing', t: .06, h: 1, c: [.66, .70, .72]}, wire: {name: 'Barbed wire on posts', t: .08, h: 1.15, c: [.70, .68, .62]}, hedge: {name: 'Hedge', t: .6, h: .8, c: [.26, .44, .18]}, jungle: {name: 'Jungle, on the right of the line', t: .4, h: 9, c: [.20, .36, .15]}, kerb: {name: 'Kerb, striped', t: .28, h: .22, c: [.82, .81, .77]}, kerb2: {name: 'Kerb, white', t: .24, h: .22, c: [.94, .93, .90]},
};
/** What can lie on the ground or on a floor. */
const GROUNDS = {
  tile: ['Floor tiles', [.80, .81, .78], 2], dirtytile: ['Dirty floor tiles', [.74, .69, .54], 39], marble: ['Marble floor', [.84, .84, .81], 37], wood: ['Wooden floor', [.62, .42, .28], 12], carpet: ['Carpet', [.36, .46, .50], 17], concrete: ['Concrete', [.66, .66, .63], 30], paver: ['Paving stones', [.82, .56, .48], 14], path: ['Footpath', [.78, .70, .60], 30],
  road: ['Road', [.34, .335, .33], 16], parking: ['Gravel', [.62, .58, .52], 16], lawn: ['Lawn', [.38, .52, .20], 3], earth: ['Bare earth', [.62, .44, .32], 3], water: ['Water', [.24, .50, .58], 18], forest: ['Trees', [.24, .42, .34], 3],
};
const DEV_MODELS = new Set([
  'computer', 'station', 'labpair', 'laptop', 'tower', 'server',
  'printer', 'copier', 'projector', 'tv', 'tvstand', 'kiosk', 'bigtv',
  'ups', 'ac', 'wifi', 'punch', 'facepad', 'roundcam', 'touchpad',
  'rofilter', 'smoke', 'epodium', 'lift',
]);
const LEVEL_Y = {forest: -.024, lawn: -.02, earth: -.018, water: -.012, parking: -.016, road: -.014, path: -.010, paver: -.008, concrete: -.005};

const newLevel = (name = 'New campus') => ({v: 1, id: 'l' + Date.now().toString(36) + floor(random() * 1e4).toString(36), name, floors: [{name: 'Ground floor', h: 3.2}], walls: [], areas: [], objects: [], points: [], paths: [], models: {}, files: {}, start: {x: 0, v: -4, h: 0, f: 0}, next: 1});
const floorYs = L => { const y = [0]; for (const f of L.floors) y.push(y[y.length - 1] + f.h); return y; };
/** How much higher the floor is here than its storey: a building may stand on a base (an area with [up]). */
function upAt(L, f, x, v) { let u = 0; for (const a of L.areas) if (a.up && a.f === f && a.up > u && areaPieces(a).some(p => inPiece(p, x, v))) u = a.up; return u; }
const wallUp = (L, w) => upAt(L, w.f, (w.a[0] + w.b[0]) / 2, (w.a[1] + w.b[1]) / 2);
const freshId = L => 'n' + (L.next++).toString(36);

// ---- Flat shapes ----
/** What's left of a piece without corners pointing inwards, after a hole of the same sort was cut into it. */
function without(piece, hole) {
  const out = []; let rest = piece; const A = hole.reduce((t, p, i) => { const q = hole[(i + 1) % hole.length]; return t + p[0] * q[1] - q[0] * p[1]; }, 0) > 0 ? 1 : -1;
  const side = (p, a, b) => A * ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]));
  const clip = (poly, a, b, k) => { const o = []; for (let i = 0; i < poly.length; i++) { const p = poly[i], q = poly[(i + 1) % poly.length], s = k * side(p, a, b), t = k * side(q, a, b); if (s >= 0) o.push(p); if (s > 0 && t < 0 || s < 0 && t > 0) { const u = s / (s - t); o.push([mix(p[0], q[0], u), mix(p[1], q[1], u)]); } } return o; };
  for (let i = 0; i < hole.length && rest.length > 2; i++) { const a = hole[i], b = hole[(i + 1) % hole.length], off = clip(rest, a, b, -1); if (off.length > 2 && sizeOf(off) > 1e-4) out.push(off); rest = clip(rest, a, b, 1); }
  return rest.length > 2 && sizeOf(rest) > 1e-4 ? out : [piece];
}
const sizeOf = p => abs(p.reduce((t, a, i) => { const b = p[(i + 1) % p.length]; return t + a[0] * b[1] - b[0] * a[1]; }, 0)) / 2;
const inPiece = (p, x, v) => { let s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], c = (b[0] - a[0]) * (v - a[1]) - (b[1] - a[1]) * (x - a[0]); if (abs(c) < 1e-9) continue; if (s && s !== sign(c)) return false; s = sign(c); } return true; };
/** An area as pieces without corners pointing inwards: a shape by its corners, or a strip (w wide) along its points. */
function areaPieces(a) {
  if (!a.w) return ears(a.pts).map(t => t.map(i => a.pts[i]));
  const out = [], r = a.w / 2; for (let i = 0; i + 1 < a.pts.length; i++) { const [p, q] = [a.pts[i], a.pts[i + 1]], l = hypot(q[0] - p[0], q[1] - p[1]); if (l < .01) continue; const nx = (q[1] - p[1]) / l * r, nv = -(q[0] - p[0]) / l * r; out.push([[p[0] + nx, p[1] + nv], [q[0] + nx, q[1] + nv], [q[0] - nx, q[1] - nv], [p[0] - nx, p[1] - nv]]); }
  a.pts.forEach((p, i) => { if (i && i < a.pts.length - 1 || a.round) out.push(Array.from({length: 14}, (_, k) => [p[0] + r * cos(k * PI / 7), p[1] + r * sin(k * PI / 7)])); }); return out;
}
/** The highest floor a lift goes to. */
const topOf = (L, o) => max(o.f, min(L.floors.length - 1, o.o?.to ?? 99));
const local = (o, lx, lv) => { const r = o.r * RAD; return [o.x + lx * cos(r) + lv * sin(r), o.v - lx * sin(r) + lv * cos(r)]; };
const scaleOf = o => o.s || [1, 1, 1];
/** Holes in floor f, for the stairs and lifts that come up through it. */
function holesIn(L, f) {
  const out = []; for (const o of L.objects) { const d = MODELS[o.m]; if (!d?.hole || !(d.lift ? o.f < f && f <= topOf(L, o) : o.f === f - 1)) continue; const s = scaleOf(o), w = d.hole[0] / 2 * s[0], q = d.hole[1] / 2 * s[2]; out.push([[-w, -q], [w, -q], [w, q], [-w, q]].map(p => local(o, ...p))); } return out;
}

// ---- Models, ready to be drawn ----
const MADE = new Map();
/** The recipe of a model, one's own ones included. */
const recipe = (L, m) => MODELS[m] || (L.models[m] ? {id: m, name: L.models[m].name, on: L.models[m].on || 'floor', y: L.models[m].y || 0, c: L.models[m].c || [.7, .7, .7], own: true, opts: null, text: L.models[m].text, tags: ''} : null);
function made(L, o) {
  const d = recipe(L, o.m); if (!d) return null; const up = d.tall ? upAt(L, o.f, o.x, o.v) : 0, H = +((L.floors[o.f]?.h ?? 3.2) - up).toFixed(3), ys = d.lift ? floorYs(L).slice(o.f, topOf(L, o) + 2).map((y, i, a) => i ? +(y - a[0] - up).toFixed(3) : 0) : null;
  const more = d.hole && !d.lift && L.objects.some(q => q.f === o.f + 1 && q.m === o.m && hypot(q.x - o.x, q.v - o.v) < .6 && abs(((q.r - o.r) % 360 + 540) % 360 - 180) < 5) ? {...o.o, on: true} : o.o;
  const key = d.own ? `${L.id}/${o.m}/${L.models[o.m].rev || 0}` : `${o.m}|${d.tall ? H : ''}|${ys || ''}|${more ? JSON.stringify(more) : ''}`; let e = MADE.get(key); if (e) return e;
  const b = new Kit(); if (d.own) bakeOwn(L, L.models[o.m], b); else d.make(b, more || {}, H, ys);
  e = finish(b, d); e.key = key; MADE.set(key, e); return e;
}
function finish(b, d) {
  const e = {d, a: new Float32Array(b.a), tags: b.tags, parts: {}, box: [9e9, 9e9, 9e9, -9e9, -9e9, -9e9]}, grow = (a, at) => { for (let i = 0; i < a.length; i += 12) for (const [k, q] of [[0, a[i] + at[0]], [1, a[i + 1] + at[1]], [2, -a[i + 2] + at[2]]]) { e.box[k] = min(e.box[k], q); e.box[k + 3] = max(e.box[k + 3], q); } };
  grow(e.a, [0, 0, 0]); for (const k in b.parts) { const p = b.parts[k], at = p.pos || [0, 0, 0]; e.parts[k] = {a: new Float32Array(p.a), at}; for (const q in p.parts) e.parts[`${k}.${q}`] = {a: new Float32Array(p.parts[q].a), at}; grow(e.parts[k].a, at); if (p.parts.glass) grow(e.parts[`${k}.glass`].a, at); }
  for (const t of e.tags) { const r = (t.fit ? min(t.w, t.h * (max(1, ...String(t.text ?? d.text ?? '').split('\n').map(q => q.length)) * .46 + .5)) : t.w) / 2; const up = t.h / 2 * abs(cos(t.p || 0)), deep = t.h / 2 * abs(sin(t.p || 0)) + .02; e.box = [min(e.box[0], t.x - r), min(e.box[1], t.y - up), min(e.box[2], t.v - deep), max(e.box[3], t.x + r), max(e.box[4], t.y + up), max(e.box[5], t.v + deep)]; }
  if (e.box[0] > 1e8) e.box = [-.1, 0, -.1, .1, .1, .1];
  const [x1, y1, v1, x2, y2, v2] = e.box; e.solid = b.solid.length ? b.solid : d.solid === 0 ? [] : Array.isArray(d.solid) ? [[...d.solid, !!d.step]] : d.own || d.on === 'floor' || d.solid === undefined && d.on === 'wall' && !d.y ? (y2 - y1 > .12 && !d.own ? [[x1, v1, x2, v2, y1, y2, !!d.step]] : []) : [];
  e.see = Object.keys(e.parts).some(k => /glass/.test(k)); e.r = hypot(max(-x1, x2), max(abs(y1), abs(y2)), max(-v1, v2)); return e;
}
/** Somebody's own model: its parts, put together into one. */
function bakeOwn(L, m, b, depth = 0) {
  if (m.mesh) { const f = L.files[m.mesh]; if (f) { const a = unpack(f), n = a.length / 9, s = m.size || 1; for (let i = 0; i < n; i++) { const k = i * 9, main = m.tint ? -1 : 1; b.a.push(a[k] * s, a[k + 1] * s, a[k + 2] * s, a[k + 3], a[k + 4], a[k + 5], main * max(.002, a[k + 6]), main * max(.002, a[k + 7]), main * max(.002, a[k + 8]), 0, 0, 0); b.n++; } if (!m.through) { const bx = [9e9, 9e9, 9e9, -9e9, -9e9, -9e9]; for (let i = 0; i < b.a.length; i += 12) [b.a[i], b.a[i + 1], -b.a[i + 2]].forEach((q, j) => { bx[j] = min(bx[j], q); bx[j + 3] = max(bx[j + 3], q); }); if (bx[4] - bx[1] > .12) b.stop(bx[0], bx[2], bx[3], bx[5], bx[1], bx[4]); } } return; }
  for (const p of m.parts || []) {
    if (L.models[p.m] && depth > 4) continue; const d = recipe(L, p.m); if (!d) continue; const e = made(L, {...p, f: 0}), s = scaleOf(p), c = colour(p.c || d.c), R = turning(p.r * RAD, (p.p || 0) * RAD, (p.q || 0) * RAD), y0 = d.on === 'ceiling' ? 3 - (p.y || 0) : (p.y ?? d.y ?? 0), put = (x, y, v) => { const q = [x * s[0], y * s[1], v * s[2]]; return R.map((r, i) => r[0] * q[0] + r[1] * q[1] + r[2] * q[2] + [p.x, y0, p.v][i]); };
    const glass = isGlass(p.k), stuff = STUFF[p.k || '']?.[1] || 0;
    const pour = (a, at, see) => { for (let i = 0; i < a.length; i += 12) { const q = put(a[i] + at[0], a[i + 1] + at[1], -a[i + 2] + at[2]), n0 = [a[i + 3] / s[0], a[i + 4] / s[1], -a[i + 5] / s[2]], n1 = R.map(r => r[0] * n0[0] + r[1] * n0[1] + r[2] * n0[2]), l = hypot(...n1) || 1, own = a[i + 6] < 0, keep = own && p.main, col = own ? [0, 1, 2].map(k => keep ? a[i + 6 + k] : -a[i + 6 + k] * c[k]) : [a[i + 6], a[i + 7], a[i + 8]], to = see || own && glass ? b.part('glass') : b, mat = see ? (glass ? stuff : a[i + 11]) : own && stuff ? stuff : a[i + 11]; to.a.push(q[0], q[1], -q[2], n1[0] / l, n1[1] / l, -n1[2] / l, ...col, a[i + 9], a[i + 10], mat); to.n++; } };
    pour(e.a, [0, 0, 0], false); for (const k in e.parts) pour(e.parts[k].a, e.parts[k].at, /glass/.test(k));
    for (const t of e.tags) { const q = put(t.x, t.y, t.v); b.tags.push({...t, x: q[0], y: q[1], v: q[2], w: t.w * s[0], h: t.h * s[1], r: (t.r || 0) + p.r * RAD, p: (t.p || 0) + (p.p || 0) * RAD, text: t.text ?? p.t ?? d.text ?? '', ground: t.ground ?? hex(c), ink: t.ink ?? (p.c ? null : d.ink), arrow: p.o?.arrow, img: p.img, image: d.image}); }
    if (!m.through) for (const [x1, v1, x2, v2, y1, y2, step] of e.solid) { const q = [x1, x2].flatMap(x => [v1, v2].flatMap(v => [y1, y2].map(y => put(x, y, v)))), lo = k => min(...q.map(w => w[k])), hi = k => max(...q.map(w => w[k])); b.stop(lo(0), lo(2), hi(0), hi(2), lo(1), hi(1), step); }
  }
}
// Shapes from a file (Blender and the like) are kept small: place, direction and colour as short numbers.
function pack(a) { let lo = 9e9, hi = -9e9; for (let i = 0; i < a.length; i += 9) for (let k = 0; k < 3; k++) { lo = min(lo, a[i + k]); hi = max(hi, a[i + k]); } const s = max(1e-6, hi - lo), n = a.length / 9, u = new Uint8Array(n * 12 + 8), d = new DataView(u.buffer); d.setFloat32(0, lo); d.setFloat32(4, s); for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) d.setUint16(8 + i * 12 + k * 2, round((a[i * 9 + k] - lo) / s * 65535)); for (let k = 0; k < 3; k++) { d.setInt8(14 + i * 12 + k, round(cl(a[i * 9 + 3 + k], -1, 1) * 127)); u[17 + i * 12 + k] = round(cl(a[i * 9 + 6 + k]) * 255); } } let s_ = ''; for (let i = 0; i < u.length; i += 8192) s_ += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s_); }
function unpack(t) { const b = atob(t), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); const d = new DataView(u.buffer), lo = d.getFloat32(0), s = d.getFloat32(4), n = (u.length - 8) / 12, a = new Float32Array(n * 9); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { a[i * 9 + k] = lo + d.getUint16(8 + i * 12 + k * 2) / 65535 * s; a[i * 9 + 3 + k] = d.getInt8(14 + i * 12 + k) / 127; a[i * 9 + 6 + k] = u[17 + i * 12 + k] / 255; } return a; }

// ---- Where the ground isn't level ----
/** [L.relief]: hollows ({pts, deep, bank}: so deep, over so wide a slope from its edge) ([low]: [v0, v1, deep], less deep south of v0, growing to v1) ([open]: ways and a place in it where no trees stand) and slants ({pts, lean: [height at its south edge, height at its north edge], bank}). Kept as heights a metre apart, so that feet, things and the picture agree; 0 everywhere else. */
const RELIEF = new WeakMap();
function reliefOf(L) {
  const list = L.relief; if (!Array.isArray(list) || !list.length) return null; let g = RELIEF.get(list); if (g) return g; const all = list.flatMap(q => q.pts), x0 = floor(min(...all.map(p => p[0]))) - 1, v0 = floor(min(...all.map(p => p[1]))) - 1, nx = Math.ceil(max(...all.map(p => p[0]))) + 2 - x0, nv = Math.ceil(max(...all.map(p => p[1]))) + 2 - v0, a = new Float32Array(nx * nv);
  for (const q of list) { const P = q.pts, n = P.length, xs = P.map(p => p[0]), vs = P.map(p => p[1]), lo = min(...vs), hi = max(...vs), D = P.map(([x1, v1], k) => { const [x2, v2] = P[(k + n - 1) % n], dx = x2 - x1, dv = v2 - v1; return [x1, v1, v2, dx, dv, dx * dx + dv * dv || 1]; }); for (let i = max(0, floor(min(...xs)) - x0); i < min(nx, max(...xs) - x0 + 1); i++) for (let j = max(0, floor(lo) - v0); j < min(nv, hi - v0 + 1); j++) {
    const x = x0 + i, v = v0 + j; let inn = false, d2 = 1e18; for (const [x1, v1, v2, dx, dv] of D) if ((v1 > v) !== (v2 > v) && x < dx * (v - v1) / dv + x1) inn = !inn;
    if (!inn) continue; for (const [x1, v1, , dx, dv, l2] of D) { const px = x - x1, pv = v - v1; let t = (px * dx + pv * dv) / l2; t = t < 0 ? 0 : t > 1 ? 1 : t; const a = px - dx * t, b = pv - dv * t, e = a * a + b * b; if (e < d2) d2 = e; } const k = sm(sqrt(d2) / (q.bank || 4)); a[i * nv + j] += q.lean ? k * mix(q.lean[0], q.lean[1], (v - lo) / (hi - lo)) : -k * ((q.low ? mix(q.low[2], q.deep, sm((v - q.low[0]) / (q.low[1] - q.low[0]))) : q.deep) + .5 * sin(x * .19 + 1.3 * sin(v * .13)) * cos(v * .23)); } }
  for (const {way: W} of list) if (W) { const K = W.line, far = W.half + W.bank, xs = K.map(p => p[0]), [v1, v2] = W.v; for (let i = max(0, floor(min(...xs) - far) - x0); i < min(nx, max(...xs) + far - x0 + 1); i++) for (let j = max(0, v1 - v0); j < min(nv, v2 + 4 - v0); j++) { const x = x0 + i, v = v0 + j; let d = 1e9; for (let n = 1; n < K.length; n++) d = min(d, offLine(x, v, K[n - 1], K[n])); if (d >= far) continue; const k = (1 - sm((d - W.half) / W.bank)) * (1 - sm((v - v2 + 4) / 8)), t = sm((v - v1) / (v2 - v1)); a[i * nv + j] = mix(a[i * nv + j], -W.deep * t - .10 * sin(x * .7 + v * .45) * sin(v * .31) * min(1, 4 * t), k); } } // [way]: along a line the ground falls slowly, in a shallow valley, whatever it does beside it
  g = {x0, v0, nx, nv, a}; RELIEF.set(list, g); return g;
}
/** [L.tilt]: a ground that isn't quite level. It rises from the lines [from] to the line [to], which runs from west to east, and ends there; along [x] it begins, is full, is full, and ends. */
const TILT = new WeakMap();
function tiltOf(T) {
  let g = TILT.get(T); if (g) return g; const P = [...T.from.flat(), ...[...T.to].reverse().map(p => [p[0], p[1] + 2])], xs = P.map(p => p[0]), vs = P.map(p => p[1]), c = .5, x0 = min(...xs) - 1, v0 = min(...vs) - 1, x1 = max(...xs) + 1, v1 = max(...vs) + 1, nx = Math.ceil((x1 - x0) / c) + 1, nv = Math.ceil((v1 - v0) / c) + 1, a = new Float32Array(nx * nv), off = (x, v, K) => { let d = 1e9; for (let i = 1; i < K.length; i++) d = min(d, offLine(x, v, K[i - 1], K[i])); return d; };
  for (let i = 0; i < nx; i++) for (let j = 0; j < nv; j++) { const x = x0 + i * c, v = v0 + j * c, k = sm((x - T.x[0]) / (T.x[1] - T.x[0])) * (1 - sm((x - T.x[2]) / (T.x[3] - T.x[2]))); if (!k) continue; let inn = false; for (let n = 0, m = P.length - 1; n < P.length; m = n++) if ((P[n][1] > v) !== (P[m][1] > v) && x < (P[m][0] - P[n][0]) * (v - P[n][1]) / (P[m][1] - P[n][1]) + P[n][0]) inn = !inn; if (!inn) continue; const lo = min(...T.from.map(K => off(x, v, K))), hi = off(x, v, T.to); a[i * nv + j] = T.high * k * lo / (lo + hi || 1); }
  g = {x0, v0, x1, v1, nx, nv, a, c}; TILT.set(T, g); return g;
}
function tiltAt(T, x, v) { const g = tiltOf(T); if (x <= g.x0 || v <= g.v0 || x >= g.x1 || v >= g.v1) return 0; const K = T.to; for (let i = 1; i < K.length; i++) if (x < K[i][0] || i === K.length - 1) { const a = K[i - 1], b = K[i]; if (v > a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0])) return 0; break; } const p = (x - g.x0) / g.c, q = (v - g.v0) / g.c, i = min(g.nx - 2, floor(p)), j = min(g.nv - 2, floor(q)), s = p - i, t = q - j, k = i * g.nv + j, a = g.a; return (a[k] * (1 - t) + a[k + 1] * t) * (1 - s) + (a[k + g.nv] * (1 - t) + a[k + g.nv + 1] * t) * s; }
/** [L.ridge]: a way that lies higher than the grass beside it, like a low step: so [high], so far from its [line] ([half]), with slopes so wide ([bank]; an area with ridge: 'bank' draws them); along [x] it begins, is full, is full, and ends. Only areas with [ridge] lie on it, the lawn goes on below. */
function ridgeAt(R, x, v, wide = 0) { const X = R.x, r = R.half + (R.bank || 0) + wide; if (x <= X[0] - wide || x >= X[3] + wide) return 0; const K = R.line; let d = 1e9; for (let i = 1; i < K.length; i++) if (min(K[i - 1][0], K[i][0]) - r < x && max(K[i - 1][0], K[i][0]) + r > x) d = min(d, offLine(x, v, K[i - 1], K[i])); if (d > r) return 0; return wide ? 1 : R.high * (d > R.half ? 1 - (d - R.half) / R.bank : 1) * sm((x - X[0]) / (X[1] - X[0])) * (1 - sm((x - X[2]) / (X[3] - X[2]))); }
/** How high the ground lies there, and without the raised way. */
const bedAt = (L, x, v) => hollowAt(L, x, v) + (L.tilt ? tiltAt(L.tilt, x, v) : 0), landAt = (L, x, v) => bedAt(L, x, v) + (L.ridge ? ridgeAt(L.ridge, x, v) : 0);
function hollowAt(L, x, v) { const g = reliefOf(L); if (!g) return 0; const p = x - g.x0, q = v - g.v0; if (!(p >= 0 && q >= 0 && p < g.nx - 1 && q < g.nv - 1)) return 0; const i = floor(p), j = floor(q), s = p - i, t = q - j, k = i * g.nv + j, a = g.a; return (a[k] * (1 - t) + a[k + 1] * t) * (1 - s) + (a[k + g.nv] * (1 - t) + a[k + g.nv + 1] * t) * s; }
/** [area.deep]: a line with a width that is an open channel in the ground, so deep. Its pieces fit edge to edge, and everything flat round it is cut out there. */
const DITCH = new WeakMap();
function ditches(L) {
  const key = L.areas, n = key.length; let g = DITCH.get(key); if (g && g.n === n) return g; g = []; g.n = n;
  for (const a of key) { if (!a.deep || a.f || !a.w) continue; const r = a.w / 2, P = a.pts, side = P.map((p, i) => { const q = P[max(0, i - 1)], z = P[min(P.length - 1, i + 1)], l = hypot(z[0] - q[0], z[1] - q[1]) || 1, nx = (z[1] - q[1]) / l * r, nv = -(z[0] - q[0]) / l * r; return [[p[0] + nx, p[1] + nv], [p[0] - nx, p[1] - nv]]; });
    for (let i = 0; i + 1 < P.length; i++) { const p = [side[i][0], side[i + 1][0], side[i + 1][1], side[i][1]], x = p.map(q => q[0]), v = p.map(q => q[1]); g.push({a, p, deep: a.deep, first: !i, last: i + 2 === P.length, box: [min(...x), min(...v), max(...x), max(...v)]}); } }
  DITCH.set(key, g); return g;
}
/** A flat piece without the channels in it. */
function undug(L, p) { const x = p.map(q => q[0]), v = p.map(q => q[1]), B = [min(...x), min(...v), max(...x), max(...v)]; let out = [p]; for (const d of ditches(L)) if (d.box[0] < B[2] && d.box[2] > B[0] && d.box[1] < B[3] && d.box[3] > B[1]) out = out.flatMap(q => without(q, d.p)); return out; }
/** How far feet go down in a channel there: less than it's deep, so that nobody is caught between its lips. */
function ditchAt(L, x, v) { for (const d of ditches(L)) if (x >= d.box[0] && x <= d.box[2] && v >= d.box[1] && v <= d.box[3] && inPiece(d.p, x, v)) return -min(d.deep, .24); return 0; }
/** Whether anything in that box isn't level. */
function uneven(L, x1, v1, x2, v2) { if (L.ridge) { const w = hypot(x2 - x1, v2 - v1) / 2; if (ridgeAt(L.ridge, (x1 + x2) / 2, (v1 + v2) / 2, w + .01)) return true; } if (L.tilt) { const t = tiltOf(L.tilt); if (x1 < t.x1 && x2 > t.x0 && v1 < t.v1 && v2 > t.v0) return true; } const g = reliefOf(L); if (!g) return false; for (let i = max(0, floor(x1 - g.x0)); i <= min(g.nx - 1, Math.ceil(x2 - g.x0)); i++) for (let j = max(0, floor(v1 - g.v0)); j <= min(g.nv - 1, Math.ceil(v2 - g.v0)); j++) if (g.a[i * g.nv + j]) return true; return false; }
/** A piece of an area cut into squares of [G] metres, so that it can follow the ground. */
function squares(p, G = 1) {
  const cut = (p, k, at, s) => { const out = []; p.forEach((a, i) => { const b = p[(i + 1) % p.length], da = (a[k] - at) * s, db = (b[k] - at) * s; if (da >= 0) out.push(a); if (da * db < 0) { const t = da / (da - db); out.push([mix(a[0], b[0], t), mix(a[1], b[1], t)]); } }); return out; }, bands = (p, k) => { const lo = floor(min(...p.map(q => q[k])) / G), hi = Math.ceil(max(...p.map(q => q[k])) / G), out = []; for (let i = lo; i < hi; i++) { const q = cut(cut(p, k, i * G, 1), k, (i + 1) * G, -1); if (q.length > 2) out.push(q); } return out; };
  return bands(p, 0).flatMap(q => bands(q, 1)).filter(q => sizeOf(q) > 1e-5);
}

/** Where a thing stands: the height of its foot. */
function footOf(L, o, ys = floorYs(L)) { const d = recipe(L, o.m), y = o.y ?? d?.y ?? 0; return d?.on === 'ceiling' ? ys[o.f + 1] - SLAB - y : ys[o.f] + y + upAt(L, o.f, o.x, o.v) + (o.f ? 0 : landAt(L, o.x, o.v)); }
function matrixOf(x, y, v, r, p = 0, q = 0, s = [1, 1, 1]) { const R = turning(r, p, q); return new Float32Array([R[0][0] * s[0], R[1][0] * s[0], -R[2][0] * s[0], 0, R[0][1] * s[1], R[1][1] * s[1], -R[2][1] * s[1], 0, -R[0][2] * s[2], -R[1][2] * s[2], R[2][2] * s[2], 0, x, y, -v, 1]); }
const times = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };

// ---- Walls and floors ----
const styleOf = w => WALL_STYLES[w.k] || WALL_STYLES.wall;
const wallLine = w => { const dx = w.b[0] - w.a[0], dv = w.b[1] - w.a[1], l = hypot(dx, dv) || .001; return {l, h: atan2(dx, dv), ux: dx / l, uv: dv / l}; };
/** Doors and windows that stand in this wall: [from, to, sill, top]. */
function gapsIn(L, w, list) {
  const {l, h, ux, uv} = wallLine(w), out = [];
  for (const o of list) { const d = MODELS[o.m], dx = o.x - w.a[0], dv = o.v - w.a[1], t = dx * ux + dv * uv, off = abs(dx * uv - dv * ux); if (off > .3 || t < -.2 || t > l + .2 || abs(cos(o.r * RAD - h)) > .25) continue; const s = scaleOf(o), q = d.cut[0] / 2 * s[0], y = o.y || 0; out.push([t - q, t + q, y + d.cut[1] * s[1], y + d.cut[2] * s[1], o]); }
  return out.sort((a, b) => a[0] - b[0]);
}
const openingsOf = (L, f) => L.objects.filter(o => o.f === f && MODELS[o.m]?.on === 'opening');
const CUT = [.13, .25, .30];
/** Walls and floors of one storey: what's seen, what's see-through, and what's solid. */
function buildStorey(L, f, ys, feet = false) { // [feet]: only for what one walks on and bumps into, so the jungle's leaves aren't needed
  const b = new Kit(), glass = new Kit(), top = new Kit(); if (feet) b.v = glass.v = top.v = () => {}; /* nobody sees these */ const solids = [], floors = [], H = L.floors[f].h, yb = ys[f], gaps = openingsOf(L, f), walls = L.walls.filter(w => w.f === f), luck = (n => () => (n = n * 16807 % 2147483647) / 2147483647)(77);
  for (const w of walls) {
    const S = styleOf(w), {l, h, ux, uv} = wallLine(w), t = w.t || S.t, tall = min(w.h || S.h || H, 60), full = !w.h && !S.h, c = w.c ? colour(w.c) : S.c, k = w.m ?? S.k ?? '', mat = STUFF[k]?.[1] || 0, see = isGlass(k) && !S.wood, kit = see ? glass : b, up_ = wallUp(L, w) + (f ? 0 : landAt(L, (w.a[0] + w.b[0]) / 2, (w.a[1] + w.b[1]) / 2)), y0 = yb + up_, hi = full ? yb + H - .004 : y0 + tall;
    const at_ = (p, o) => { const q = wallLine(o), dx = p[0] - o.a[0], dv = p[1] - o.a[1], u = dx * q.ux + dv * q.uv; return o !== w && u > -.05 && u < q.l + .05 && abs(dx * q.uv - dv * q.ux) < .06; }, meets = p => walls.find(o => at_(p, o)), looks = o => `${o.c || o.k}|${o.in || ''}|${!!o.skirt}`,
      isPerp = o => !styleOf(o).h && !o.h && (o.t || styleOf(o).t) > .1 && abs(wallLine(o).ux * ux + wallLine(o).uv * uv) < .3,
      /* across a wall of another look it ends just under that one's face, or its end shows there as a strip.
       * When two walls of the same look meet at an L-corner, one owns the corner (+ot/2) and the other tucks just inside (-ot/2 + .002)
       * so their outer faces never share the same plane and z-fight. */
      past = p => {
        const o = t < .5 && meets(p);
        if (!o) return 0;
        if (S.h && styleOf(o).wood && !styleOf(o).h) return -.012; /* a low board ends at the pane of a high one, or it would show on the other side */
        if (!S.h && !w.h && t > .1) {
          const hits = walls.filter(q => at_(p, q) && isPerp(q));
          if (hits.length) {
            let best = t / 2;
            for (const q of hits) {
              const ql = wallLine(q), qt = q.t || styleOf(q).t;
              if (looks(q) !== looks(w)) best = min(best, qt / 2 - .003);
              else {
                const u = (p[0] - q.a[0]) * ql.ux + (p[1] - q.a[1]) * ql.uv;
                const corner = min(u, ql.l - u) < .08;
                const owns = corner && (abs(ux) - abs(uv) > .01 || (abs(abs(ux) - abs(uv)) <= .01 && walls.indexOf(w) < walls.indexOf(q)));
                best = min(best, owns ? qt / 2 : -(qt / 2) + .002);
              }
            }
            return best;
          }
        }
        return t / 2;
      }, e0 = -past(w.a), e1 = l + past(w.b);
    const wMat = isGlass(k) ? 'glass' : w.k === 'fence' || w.k === 'rail' || w.k === 'wire' ? 'metal' : S.wood || w.k === 'lining' || w.k === 'board' ? 'wood' : w.k === 'hedge' || w.k === 'jungle' ? 'foliage' : w.k === 'kerb' || w.k === 'kerb2' ? 'kerb' : 'wall';
    const stop = (a, z, lo, up, step = false) => solids.push({x: w.a[0], v: w.a[1], c: cos(h), s: sin(h), x1: -t / 2, x2: t / 2, v1: a, v2: z, y1: lo, y2: up, step, mat: wMat, see: isGlass(k) && k !== 'mirror'});
    if (up_ > .01) b.at(w.a[0], 0, w.a[1], h, 0, 0, () => b.box(-t / 2 - .02, e0 - .02, t / 2 + .02, e1 + .02, yb, y0 + .002, [.34, .38, .36], 30));
    kit.at(w.a[0], 0, w.a[1], h, 0, 0, () => {
      if (w.k === 'wire') { const n = max(1, round(l / 2.6)), end = i => [(luck() - .5) * .16, y0 + tall + (luck() - .5) * .12, l * i / n]; let was = null; for (let i = 0; i <= n; i++) { const e = end(i), p = [0, y0 - .5, l * i / n]; kit.rod(p, e, .055, c.map(q => q * (.86 + .2 * luck())), .048, 6); if (was) for (const [t, sag] of [[.96, .03], [.70, .07], [.42, .05]]) { const A = was.map((q, k) => mix([0, y0 - .1, l * (i - 1) / n][k], q, t)), B = e.map((q, k) => mix([0, y0 - .1, p[2]][k], q, t)), M = A.map((q, k) => (q + B[k]) / 2 - (k === 1 ? sag : 0)); kit.rod(A, M, .006, [.42, .30, .22], .006, 4); kit.rod(M, B, .006, [.42, .30, .22], .006, 4); } was = e; } stop(0, l, y0, y0 + tall); return; }
      if (w.k === 'fence' || w.k === 'rail') {
        const n = max(1, round(l / 2.2)); for (let i = 0; i <= n; i++) kit.b(0, y0, l * i / n, .06, tall, .06, c); const hs = w.k === 'fence' ? [.12, tall - .16] : [.1, .4, .68, tall - .05]; for (const q of hs) kit.box(-.02, 0, .02, l, y0 + q, y0 + q + .045, c);
        if (w.k === 'fence') for (let q = .16; q < l; q += .16) { kit.quad([-.008, y0 + .1, q], [.008, y0 + .1, q], [.008, y0 + tall, q], [-.008, y0 + tall, q], c); kit.quad([0, y0 + .1, q - .008], [0, y0 + .1, q + .008], [0, y0 + tall, q + .008], [0, y0 + tall, q - .008], c); } stop(0, l, y0, y0 + tall); return;
      }
      if (w.k === 'kerb' || w.k === 'kerb2') { const n = w.k === 'kerb' ? max(1, round(l / .9)) : 1; for (let i = 0; i < n; i++) kit.box(-t / 2, l * i / n, t / 2, l * (i + 1) / n, y0 - .02, y0 + tall, i % 2 && n > 1 ? [.26, .27, .29] : c); stop(0, l, y0, y0 + tall, true); return; }
      if (w.k === 'jungle') { { let n = w.seed; if (n) Leaves.id = n % 8; if (!feet || !n) Leaves.jungle(kit, l, y0, n ? () => (n = n * 16807 % 2147483647) / 2147483647 : luck); } solids.push({x: w.a[0], v: w.a[1], c: cos(h), s: sin(h), x1: 0, x2: 13, v1: -.4, v2: l + .4, y1: y0, y2: y0 + 9, step: false, mat: 'foliage'}); return; }
      if (w.k === 'hedge') { const n = max(1, round(l / .5)); for (let i = 0; i < n; i++) { const q = .97 + .03 * luck(), r = c.map(z => z * (.95 + .10 * luck())); kit.taper(0, y0, l * (i + .5) / n, t, l / n + .04, t * .84, l / n, tall * q, r); } stop(0, l, y0, y0 + tall); return; }
      let run = (a, z, lo, up) => { if (z - a < .005 || up - lo < .005) return; const m = S.low ? cl(y0 + S.low, lo, up) : lo, part = (p, q, c) => { if (q - p > .005) kit.box(-t / 2, a, t / 2, z, p, q, c, mat, see ? c : c.map(q => q * .55), see ? mat : 0); }; part(lo, m, S.lowc); part(m, up, c); if (w.in && !see) kit.box(-t / 2 - .008, a, -t / 2 + .02, z, lo, up, colour(w.in), w.inM ? (STUFF[w.inM]?.[1] || 0) : 0); stop(a, z, lo, up); };
      if (S.wood) { // wood below, glass in a wooden frame above
        const low = y0 + S.wood, top = min(hi, y0 + 2.75), dark = c.map(q => q * .72), J = .06; run = (a, z, lo, up) => {
          if (z - a < .005 || up - lo < .005) return; stop(a, z, lo, up); const put = (y1, y2, kit, col, m, d = t) => { const p = max(lo, y1), q = min(up, y2); if (q - p > .005) kit.box(-d / 2, a, d / 2, z, p, q, col, m); }; put(y0, low, b, c, 0); put(top, hi, b, [.93, .88, .80], 0); if (up <= low) return;
          glass.at(w.a[0], 0, w.a[1], h, 0, 0, () => { const p = max(lo, low + .02), q = min(up, top) - .02, e = min(.02, (z - a) / 4); if (q - p > .005) (isGlass(k) ? glass : b).box(-.008, a + e, .008, z - e, p, q, [.80, .88, .88], mat); }); for (const y of [low, ...(top - low > 1 ? [y0 + 1.98] : []), top - J]) put(y, y + J, b, dark, 0, t + .012); const n = max(1, round((z - a) / 1.15)); for (let i = 0; i <= n; i++) { const q = cl(a + (z - a) * i / n, a + J / 2, max(a + J / 2, z - J / 2)); b.box(-t / 2 - .004, q - J / 2, t / 2 + .004, q + J / 2, max(lo, low), min(up, top), dark); }
        };
      }
      if (w.skirt) { const go = run; run = (a, z, lo, up) => { go(a, z, lo, up); if (!see && lo <= y0 && up > y0 + .12 && z - a > .01) b.box(-t / 2 - .012, a, t / 2 + .012, z, y0, y0 + .12, [.17, .24, .22]); }; }
      if (S.grid) { const go = run, bar = [.24, .26, .25], [gw, gh] = S.grid; run = (a, z, lo, up) => { go(a, z, lo, up); const n = max(1, round(l / gw)), at = [...Array(n + 1)].map((_, i) => l * i / n); for (const q of at) { const p = max(a, q - .03), r = min(z, q + .03); if (r > p) b.box(-t / 2 - .006, p, t / 2 + .006, r, lo, up, bar, 25); } for (let y = y0; y < up + .02; y += gh) { const p = max(lo, y - .03), r = min(up, y + .03); if (r > p) b.box(-t / 2 - .005, a, t / 2 + .005, z, p, r, bar, 25); } }; }
      if (S.planks) { const go = run, dark = c.map(q => q * .56); run = (a, z, lo, up) => { go(a, z, lo, up); for (let q = Math.ceil((a + .02) / S.planks) * S.planks; q < z - .02; q += S.planks) b.box(-t / 2 - .003, q - .005, t / 2 + .003, q + .005, lo, up, dark); const y = y0 + 2.12; if (z - a > .05 && lo < y && up > y + .04) b.box(-t / 2 - .010, a, t / 2 + .010, z, y, y + .035, c.map(q => q * .82)); }; }
      let at = e0; for (const [a, z, sill, head] of gapsIn(L, w, gaps)) { const p = max(at, a + .003), q = min(e1, z - .003); if (q <= p) continue; run(at, p, y0, hi); run(p, q, y0, min(hi, y0 + (sill ? sill + .003 : 0))); run(p, q, min(hi, y0 + head - .003), hi); at = q; } run(at, e1, y0, hi);
      if (see && k !== 'mirror') { b.at(w.a[0], 0, w.a[1], h, 0, 0, () => { const n = max(1, round(l / (S.bars ? 1.1 : 1.5))), m = S.bar || (S.bars ? [.60, .62, .62] : [.30, .36, .38]), open = gapsIn(L, w, gaps);
        for (const q of S.bars || []) { let from = 0; for (const g of [...open.filter(g => g[2] < q && g[3] > q).sort((a, b) => a[0] - b[0]), [l, l]]) { if (g[0] > from) b.box(-.03, from, .03, g[0], y0 + q, y0 + q + .06, m); from = max(from, g[1]); } } for (const q of [y0, hi - .05]) b.box(-.03, 0, .03, l, q, q + .05, m); for (let i = 0; i <= n; i++) { const q = l * i / n, g = open.find(g => q > g[0] - .04 && q < g[1] + .04 && g[2] < .3), lo = g ? min(hi, y0 + g[3]) : y0; b.b(0, lo, q, .05, hi - lo, .05, m); } if (S.foot) { let from = 0; for (const g of [...open.filter(g => g[2] < .1).sort((a, b) => a[0] - b[0]), [l, l]]) { if (g[0] > from) b.box(-.09, from, .09, g[0], y0, y0 + S.foot, [.23, .30, .28]); from = max(from, g[1]); } } }); }
      if (w.band) kit.box(-t / 2 - .16, e0 - .1, t / 2 + .16, e1 + .1, hi - .22, hi, w.band === true ? [.52, .22, .16] : colour(w.band));
      if (S.cap) kit.box(-t / 2 - .06, e0 - .06, t / 2 + .06, e1 + .06, hi, hi + .12, w.old ? [.49, .48, .44] : S.cap);
      if (w.k === 'boundary') {
        const iron = [.13, .14, .16], relief = [.56, .23, .17], topY = hi + .12, grillH = .68, spans = max(1, round(l / 4.8));
        const bayW = l / spans, sides = w.out ? [w.out] : [-1, 1];
        for (let i = 0; i <= spans; i++) {
          const pz = l * i / spans;
          kit.b(0, y0, pz, t + .16, tall + grillH + .14, .34, c);
          if (w.old) { const cap = [.40, .39, .35]; kit.b(0, topY + grillH + .02, pz, t + .36, .07, .56, cap); kit.b(0, topY + grillH + .09, pz, t + .24, .07, .44, cap); kit.b(0, topY + grillH - .10, pz, t + .24, .12, .42, c.map(q => q * .97)); } else kit.b(0, topY + grillH + .02, pz, t + .24, .09, .42, S.cap);
        }
        // Signature stepped terracotta relief motif centered in each bay on the outside face
        if (bayW > 2.2) for (let i = 0; i < spans; i++) {
          const mid = (i + .5) * bayW, w1 = min(2.4, bayW * .56), w2 = w1 * .62, w3 = w1 * .30;
          for (const s of sides) {
            kit.b(s * (t / 2 + .012), y0 + .08, mid, .03, .46, w1, relief);
            kit.b(s * (t / 2 + .012), y0 + .54, mid, .03, .42, w2, relief);
            kit.b(s * (t / 2 + .012), y0 + .96, mid, .03, .34, w3, relief);
          }
        }
        for (const q of [.10, grillH - .05]) kit.box(-.022, e0, .022, e1, topY + q, topY + q + .04, iron);
        for (let q = .28; q < l - .2; q += .28) {
          kit.quad([-.008, topY + .08, q], [.008, topY + .08, q], [.008, topY + grillH + .02, q], [-.008, topY + grillH + .02, q], iron);
          kit.quad([0, topY + .08, q - .008], [0, topY + .08, q + .008], [0, topY + grillH + .02, q + .008], [0, topY + grillH + .02, q - .008], iron);
        }
        if (w.old) for (let q = .28; q < l - .2; q += .28) for (const [a, b_] of [[.026, 0], [0, .026]]) kit.face([[-a, topY + grillH + .02, q - b_], [a, topY + grillH + .02, q + b_], [0, topY + grillH + .15, q]], iron, [0, y0, q - 1]); // a point on every bar
        stop(0, l, y0, y0 + tall + grillH + .12);
      }
    });
  }
  const holes = f ? holesIn(L, f) : [], over = holesIn(L, f + 1);
  L.areas.filter(a => a.f === f).forEach((a, i) => { if (a.dry || a.over && a.w < .05 && (a.c === '#4a3d33' || a.c === '#a08d78')) return; /* the scratched lines of the cricket pitch: cricket-body.js draws them, faint until somebody scrapes them */ // only keeps the rain off what's below: the roof itself is a thing
    const y0 = yb + (a.up || 0);
    const [, c0, m0] = GROUNDS[a.m] || GROUNDS.tile, c = a.c ? colour(a.c) : c0, flat = f === 0 ? (LEVEL_Y[a.m] ?? .002) + (a.over ? .0112 : 0) + (a.lift || 0) /* one worn patch on another */ + min(i, 60) * 4e-5 : min(i, 25) * .0015; let pieces = areaPieces(a); const whole = pieces; for (const h of holes) pieces = pieces.flatMap(p => without(p, h));
    const lay = (kit, ps, y, up, col, m) => { for (const p of ps) { const mid = [0, y - up, 0]; mid[0] = p[0][0]; mid[2] = p[0][1]; kit.face(p.map(q => [q[0], y, q[1]]), col, mid, m); } };
    if (a.ridge === 'bank') { const R = L.ridge, P = a.pts, at = P.map((p, i) => { const q = P[max(0, i - 1)], z = P[min(P.length - 1, i + 1)], n = hypot(z[0] - q[0], z[1] - q[1]) || 1; return [p, (z[1] - q[1]) / n, -(z[0] - q[0]) / n, ridgeAt(R, ...p)]; }); for (const s of [-1, 1]) for (let i = 0; i + 1 < at.length; i++) { const [o, q] = [at[i], at[i + 1]]; if (o[3] + q[3] < .004) continue; const pt = (e, d, y) => [e[0][0] + e[1] * d * s, y, e[0][1] + e[2] * d * s]; b.face([pt(o, R.half - .05, y0 + o[3] + .002), pt(q, R.half - .05, y0 + q[3] + .002), pt(q, R.half + R.bank, y0 - .012), pt(o, R.half + R.bank, y0 - .012)], c, [o[0][0], y0 - 99, o[0][1]], m0); } return; }
    if (a.deep && !f && a.w) { const wall = [c[0] * 1.12, c[1] * 1.12, c[2] * 1.12]; for (const d of ditches(L)) { if (d.a !== a) continue; const p = d.p, lo = y0 - a.deep; b.face(p.map(q => [q[0], lo, q[1]]), c.map(q => q * .72), [p[0][0], lo - 1, p[0][1]], m0); const mx = (p[0][0] + p[2][0]) / 2, mv = (p[0][1] + p[2][1]) / 2; for (let k = 0; k < 4; k++) { if (k === 1 && !d.last || k === 3 && !d.first) continue; const q = p[k], z = p[(k + 1) % 4], ex = (q[0] + z[0]) / 2, ev = (q[1] + z[1]) / 2; b.face([[q[0], lo, q[1]], [z[0], lo, z[1]], [z[0], y0 + .01, z[1]], [q[0], y0 + .01, q[1]]], wall, [2 * ex - mx, (lo + y0) / 2, 2 * ev - mv], m0); } floors.push({p, y: y0, sky: a.sky, m: a.m, low: true}); } return; }
    if (!f && !a.up && ditches(L).length) pieces = pieces.flatMap(p => undug(L, p));
    const low = !f && !a.up; if (low && L.relief?.length) { const level = []; for (const p of pieces) { const x = p.map(q => q[0]), v = p.map(q => q[1]); if (!uneven(L, min(...x), min(...v), max(...x), max(...v))) { level.push(p); continue; } for (const s of squares(p)) b.face(s.map(q => [q[0], y0 + flat + (a.ridge ? landAt : bedAt)(L, ...q), q[1]]), c, [s[0][0], y0 - 99, s[0][1]], m0); } lay(b, level, y0 + flat, 1, c, m0); } else lay(b, pieces, y0 + flat, 1, c, m0);
    for (const p of pieces) floors.push({p, y: y0, sky: a.sky, m: a.m, low});
    const edge = (kit, ps, lo, up, col, only) => { for (const p of ps) { const mid = [p.reduce((t, q) => t + q[0], 0) / p.length, (lo + up) / 2, p.reduce((t, q) => t + q[1], 0) / p.length]; for (let k = 0; k < p.length; k++) { const q = p[(k + 1) % p.length]; if (only && !only(p[k], q)) continue; kit.face([[p[k][0], lo, p[k][1]], [q[0], lo, q[1]], [q[0], up, q[1]], [p[k][0], up, p[k][1]]], col, mid); } } };
    if (a.up && !a.w) { edge(b, pieces, yb, y0 - .002, [.34, .38, .36], (p, q) => a.pts.some((z, i) => offLine((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, z, a.pts[(i + 1) % a.pts.length]) < .01)); /* only round its outline: between the triangles it's made of they showed as lines in the grass */ a.pts.forEach((p, i) => { const q = a.pts[(i + 1) % a.pts.length], {l, h} = wallLine({a: p, b: q}); solids.push({x: p[0], v: p[1], c: cos(h), s: sin(h), x1: -.05, x2: .05, v1: 0, v2: l, y1: yb - .5, y2: y0, step: !!a.step /* a stage one steps onto */, mat: 'wall'}); }); }
    if (f) { const u = a.pts && !a.w ? [a.pts] : whole; edge(b, u.length === 1 && a.pts.length > 4 ? pieces : pieces, y0 - SLAB + .004, y0 - .002, [.70, .66, .60]); lay(b, pieces, y0 - SLAB, -1, [.90, .91, .88], a.tiles ? 29 : 0); }
    if (a.roof) { let r = whole; for (const h of over) r = r.flatMap(p => without(p, h)); const y = ys[f + 1]; lay(top, r, y - SLAB, -1, [.90, .91, .88], a.tiles ? 29 : 0); lay(top, r, y, 1, [.60, .60, .57], 30); edge(top, r, y - SLAB + .004, y - .002, [.52, .24, .18]); for (const p of r) floors.push({p, y, m: 'concrete'}); }
    if (a.m === 'forest') a.wild ? thicket(b, a, yb, solids, L, feet) : (plant(b, whole, yb, luck, solids, L), a.closing && closing(b, a.closing, yb, solids, L, feet));
  });
  return {b, glass, top, solids, floors};
}
/** Is a place in the jungle, where nobody can be? */
const inWild = (L, x, v) => L.areas.some(a => { if (!a.wild || a.f || a.wild.clear?.some(([K, w, open, roam]) => open && K.some((q, i) => i && offLine(x, v, K[i - 1], q) < (roam || w)))) return false; const P = a.pts; let q = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > v) !== (P[j][1] > v) && x < (P[j][0] - P[i][0]) * (v - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) q = !q; return q; });
/** [area.wild]: jungle nobody can get into, over ground as uneven as it likes. {front: the lines where people come up to it, clear: [a line, so far from it nothing grows]}.
 *  From the front inwards: grass and weeds, shrubs under creepers, a wall of leaves with the dark behind it, trees over that; farther in, where nobody sees the ground, only the crowns, for those who look down on it from a house. */
function thicket(b, a, y_, solids, L, feet) {
  const P = a.pts, {front: front_, clear} = a.wild, ways = clear?.filter(q => q[2]) ?? [], front = [...front_, ...ways.filter(q => !q[3]).map(q => q[0])] /* beside a way in, the jungle stands as it does at its edge */; let n = 4177; const luck = () => (n = n * 16807 % 2147483647) / 2147483647, r = (p, q) => p + (q - p) * luck(), thin = LIGHT ? 1.45 : 1, xs = P.map(p => p[0]), vs = P.map(p => p[1]), segs = front.flatMap(K => K.slice(1).map((q, i) => [K[i], q]));
  const inn = (x, v) => { let q = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > v) !== (P[j][1] > v) && x < (P[j][0] - P[i][0]) * (v - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) q = !q; return q; }, away = (x, v) => { let d = 1e9; for (const [p, q] of segs) d = min(d, offLine(x, v, p, q)); return d; }, bare = (x, v) => clear?.some(([K, w]) => K.some((q, i) => i && offLine(x, v, K[i - 1], q) < w));
  const green = (k, w = 0) => { const g = luck(); return [(.19 + .13 * g) * k + w * .15, (.40 + .15 * g) * k + w * .07, (.18 + .07 * g) * k]; }, land = (x, v) => y_ + landAt(L, x, v);
  // Round a place in the jungle where somebody can be ([line, clear of everything, true, how far they get]) no wall of leaves stands, but a forest: trunks on all sides, farther than the mist lets one see
  const G = ways.find(q => q[3]), at_ = G?.[0][0], edge0 = (x, v) => { let d = 1e9; for (const K of front_) for (let i = 1; i < K.length; i++) d = min(d, offLine(x, v, K[i - 1], K[i])); return d; }, grove = (x, v) => !!G && hypot(x - at_[0], v - at_[1]) < 38 && edge0(x, v) > 10.5;
  const seen_ = (x, v) => !!G && (hypot(x - at_[0], v - at_[1]) < 34 || ways.some(([K]) => K.some((q, i) => i && offLine(x, v, K[i - 1], q) < 14)));
  /** All over it, one in every square of so many metres, where it's between d0 and d1 from the front. */
  const over = (step, d0, d1, f) => { if (feet) return; for (let i = min(...xs); i < max(...xs); i += step) for (let j = min(...vs); j < max(...vs); j += step) { const x = i + luck() * step, v = j + luck() * step, k = n; if (!inn(x, v)) continue; const d = away(x, v); if (d < d0 || d > d1 || bare(x, v) || grove(x, v)) continue; f(x, v, d, land(x, v)); } };
  const wave = (x, v) => .60 * sin(x * .31 + 1.4 * sin(v * .17)) * cos(v * .27 + .8 * sin(x * .13)) - .38 /* never level, like a hedge */, top = (d, x, v) => 1.0 + (1.0 + wave(x, v)) * sm((d - .6) / 7); // how high it stands over the edge, so far in: low enough that the houses behind it are seen
  b.far = true;
  over(.95 * thin, 0, 2.4, (x, v, d, y) => Leaves.tuft(b, x, y - .05, v, r(.45, 1.0) + .22 * d, luck() < .25 ? [.46, .48, .22] : green(r(.85, 1.25)), luck, luck() < .55 ? 9 : 6));
  over(1.45 * thin, .7, 3.6, (x, v, d, y) => Leaves.mass(b, x, y + r(.35, .8) + .25 * d, v, r(.7, 1.1), r(.5, .85), [0, 1, 4, 4][luck() * 4 | 0], green(r(.70, 1.1)), 7, r(.95, 1.4), luck));
  over(1.75 * thin, 2.6, 8.5, (x, v, d, y) => { const h = max(1.0, top(d, x, v) - y - .6), c = luck(); for (let q = max(.5, h - 2.8) + r(0, .6); q < h; q += r(1.3, 1.9)) Leaves.mass(b, x + r(-.5, .5), y + q, v + r(-.5, .5), r(1.0, 1.5), r(.65, .95), [4, 0, 1, 4, 2][luck() * 5 | 0], green(r(.58, .92) + .10 * q / h, c < .16 ? .5 : 0), 7, r(1.3, 1.9), luck); });
  over(2.3, 4.4, 11, (x, v, d, y) => { const h = max(1.0, top(d, x, v) - y - .5); if (!seen_(x, v)) { b.ball(x, y + h * .45, v, 1.75, h * .55, [.055, .095, .050], .1, x); return; } for (let q = .5; q < min(h, 5.6); q += r(1.1, 1.5)) Leaves.mass(b, x + r(-.6, .6), y + q, v + r(-.6, .6), r(1.1, 1.6), r(.7, 1.0), [4, 0, 1, 4][luck() * 4 | 0], green(r(.34, .62)), 6, r(1.5, 2.1), luck); }); // the dark in between; where one looks in from the side it is leaves as well, never a bare lump
  over(2.6 * thin, 1.4, 5, (x, v, d, y) => { const h = r(.8, 1.5) - y * .6, c = green(r(.95, 1.25)), k = LIGHT ? 4 : 6; b.rod([x, y - .1, v], [x + r(-.2, .2), y + h, v + r(-.2, .2)], .05, [.22, .20, .13], .03, 4); for (let i = 0; i < k; i++) Leaves.frond(b, [x, y + h - r(0, .4), v], i * 6.28 / k + r(-.3, .3), r(1.0, 1.7), 2 + (luck() * 2 | 0), c, r(.5, 1.0), i); });
  over(4.4 * thin, 5, 15, (x, v, d, y) => { const k = luck(), H = -y + r(.9, 1.9) + wave(x, v); Leaves.tree(b, x, y - .2, v, H, k < .55 ? 'dense' : 'feather', green(r(.66, 1.0), luck() < .12 ? .4 : 0), luck, 0); if (luck() < .35) for (let h = .6; h < H * .55; h += .8) Leaves.mass(b, x, y + h, v, .55, .55, 4, green(.85), 4, 1.0, luck); });
  over(4.6, 13, 999, (x, v, d, y) => { const H = -y + r(0, 1.0) + wave(x, v), a_ = r(2.8, 3.8), c = green(r(.62, 1.0), luck() < .12 ? .4 : 0); if (!seen_(x, v)) b.ball(x, y + H, v, a_ * .72, 1.0, c.map(q => q * .4), .1, x + v); else Leaves.mass(b, x, y + H - .7, v, a_ * .8, .8, 0, c.map(q => q * .5), 7, r(2.2, 3.0), luck); Leaves.mass(b, x, y + H + .3, v, a_, r(.9, 1.35), [0, 1, 4, 3][luck() * 4 | 0], c, LIGHT ? 7 : 11, r(2.4, 3.2), luck); });
  if (G) { // the trunks are the same for the eye and for the feet
    let z = 6007; const q_ = () => (z = z * 16807 % 2147483647) / 2147483647, p_ = (a, c) => a + (c - a) * q_(), [X, V] = at_, every = (step, f) => { for (let i = X - 38; i < X + 38; i += step) for (let j = V - 38; j < V + 38; j += step) { z = 1 + floor(2147483645 * abs(sin(i * 12.9898 + j * 78.233) * 43758.5453 % 1)); /* every square starts from its own number: the feet draw nothing, and would get out of step with the eye */ const x = i + q_() * step, v = j + q_() * step, e = hypot(x - X, v - V); if (inn(x, v) && grove(x, v) && !bare(x, v) && !ways.some(w => !w[3] && w[0].some((o, k) => k && offLine(x, v, w[0][k - 1], o) < w[1] + .5))) f(x, v, e); } };
    const stood = [], trunk_ = (x, v, e) => { const old = q_() < .15, R = old ? p_(.30, .58) : p_(.08, .21), lean = [p_(-.7, .7), p_(-.7, .7)], H = p_(5.6, 7.4), k = p_(.75, 1.2), fork = q_(), up = p_(.45, .75), turn = p_(0, 6.28), vine = q_(); if (e < G[1] + .9 + R || e < 9 && hypot(x - X, v - V - 3.8) < 3.4) return; stood.push([x, v]); if (e < G[3] + 1) solids.push({x, v, c: 1, s: 0, x1: -R * .9, x2: R * .9, v1: -R * .9, v2: R * .9, y1: land(x, v) - 1, y2: land(x, v) + 3, step: false, mat: 'foliage'}); if (feet) return;
      const y = land(x, v), bark = [.27 * k, .235 * k, .195 * k], far = e > 19, s = far ? 5 : old ? 9 : 6, P_ = t => [x + lean[0] * t * t + .22 * t * sin(t * 5.2 + turn), y - .2 + (H + .2) * t, v + lean[1] * t * t + .22 * t * cos(t * 4.6 + turn * 2)]; const n = far ? 2 : 4; for (let i = 0; i < n; i++) b.rod(P_(i / n), P_((i + 1) / n), R * (1 - .5 * i / n), bark, R * (1 - .5 * (i + 1) / n), s);
      if (!far) { for (let i = 0, m = old ? 7 : 4; i < m; i++) { const g = turn + i * 6.28 / m + p_(-.3, .3), o = p_(1.5, 2.1), h = p_(.7, 1.3); b.rod([x + sin(g) * R * .66, y + R * h, v + cos(g) * R * .66], [x + sin(g) * R * 1.25, y + R * h * .32, v + cos(g) * R * 1.25], R * .36, bark, R * .26, 6); b.rod([x + sin(g) * R * 1.25, y + R * h * .32, v + cos(g) * R * 1.25], [x + sin(g + .2) * R * o, y - .06, v + cos(g + .2) * R * o], R * .26, bark, R * .10, 6); } if (fork < .6) { const o = P_(up); b.rod(o, [o[0] + sin(turn) * 1.5, o[1] + 1.5, o[2] + cos(turn) * 1.5], R * .5, bark, R * .2, 5); } if (vine < .3) for (let h = .3; h < 4.2; h += .6) { Leaves.id = 3; Leaves.mass(b, P_(h / H)[0], y + h, P_(h / H)[2], R + .16, .42, 4, green(r(.7, 1.05)), 4, .62, luck); } if (vine > .74) { const o = P_(.86); b.rod([o[0] + .5, o[1], o[2] + .2], [o[0] + .7, y + p_(.4, 2.6), o[2] + .3], .022, [.34, .30, .20], .016, 4); } } }; every(1.95, trunk_);
    // No side of the clearing stays empty: where chance has left a gap, another tree
    for (const R of [7.4, 9.3, 11.2]) for (let i = 0; i < 24; i++) { z = 7001 + i * 131 + floor(R * 977); const g = (i + q_() * .7) / 24 * 6.28, x = X + (R + q_()) * sin(g), v = V + 1.5 + (R + q_()) * cos(g); if (inn(x, v) && !bare(x, v) && !stood.some(q => hypot(q[0] - x, q[1] - v) < 2.1) && !ways.some(w => !w[3] && w[0].some((o, k) => k && offLine(x, v, w[0][k - 1], o) < w[1] + 1))) trunk_(x, v, hypot(x - X, v - V)); }
    if (!feet) { every(2.6 * thin, (x, v, e) => { const T = hypot(x - X, v - V - 3.7); if (q_() < .04) return; roofed(b, x, land(x, v) + p_(5.7, 6.5) + 3.6 * sm(1 - T / 13), v, p_, k => green(k, q_() < .10 ? .35 : 0), q_, T > 17); }); // the roof, higher round the old tree, and hardly a hole in it: what light gets in stands in beams
      // The roots of the old tree go out from it on all sides: half in the ground, thinner and thinner, parting in two again and again. Under the sand, and where somebody sits, they go below
      const near_ = (x, v) => min(hypot(x - X, v - V + 1.65) + .6, ...ways.filter(k => !k[3]).map(k => { let d = 1e9; k[0].forEach((q, j) => { if (j) d = min(d, offLine(x, v, k[0][j - 1], q)); }); return d; })), root = (x, v, a, r0, long, deep) => { const n = Math.ceil(long / .34), ph = p_(0, 6.28), mo = p_(.1, .7), dim = p_(.8, 1.1), at = p_(.25, .5) * n | 0; let q = null, turn = 0, w = r0;
        for (let i = 0; i <= n; i++) { const t = i / n, r = r0 * (1 - t) ** .75 + .012, g = cl(mo + .35 * sin(i * .5 + ph)), c = [mix(.27, .17, g), mix(.23, .28, g), mix(.18, .11, g)].map(z => z * dim), o = [x, land(x, v) + r * (.10 + .45 * sin(i * .42 + ph)) - r * 1.2 * t ** 4 - (r * 2 + .05) * sm((2.1 - near_(x, v)) / .9), v]; if (q) { b.rod(q, o, w, c, r, r > .07 ? 8 : 5); if (r > .05) b.ball(...o, r, r, c, .04, i); } q = o; w = r; if (deep < 3 && i === at) for (const k of deep ? [1] : [1, -1]) root(x, v, a + k * p_(.35, .7) * (i % 2 ? 1 : -1), r * p_(.6, .8), long * (1 - t) * p_(.6, .95), deep + 1); turn = turn * .82 + p_(-.11, .11); a += turn; x -= .34 * sin(a); v -= .34 * cos(a); } };
      for (let i = 0, m = 19; i < m; i++) { const a = .24 + (6.28 - .48) * (i + p_(-.3, .3)) / (m - 1); if (near_(X - 3.9 * sin(a), V + 3.7 - 3.9 * cos(a)) > 2.2) root(X - 3.5 * sin(a), V + 3.7 - 3.5 * cos(a), a, p_(.13, .22) * (i % 4 ? 1 : 1.45), p_(6, 13), 0); }
      every(1.7 * thin, (x, v, e) => { if (e < G[1] + .3) return; const y = land(x, v), k = q_(); if (k < .46) Leaves.tuft(b, x, y - .05, v, p_(.35, .85), green(p_(.7, 1.1)), luck, k < .2 ? 9 : 6); else if (k < .68 && e < 24) { const c = green(p_(.75, 1.15)), m = 6; for (let i = 0; i < m; i++) Leaves.frond(b, [x, y + .15, v], i * 6.28 / m + p_(-.3, .3), p_(.7, 1.3), 2 + (q_() * 2 | 0), c, p_(.5, 1.0), i); } });
      every(1.5 * thin, (x, v, e) => { if (e < G[1] + .5 || e > 13 || hypot(x - X, v - V - 3.7) < 4) return; const k = q_(), h = p_(.35, .75); if (k < .5) Leaves.mass(b, x, land(x, v) + h * .7, v, p_(.6, 1.05), h, [1, 4, 0, 2][q_() * 4 | 0], green(p_(.55, 1.0)), 7, p_(.8, 1.25), luck); else if (k < .75) for (let i = 0; i < 6; i++) Leaves.frond(b, [x, land(x, v) + .2, v], i * 1.05 + p_(-.3, .3), p_(.8, 1.4), 3, green(p_(.7, 1.05)), p_(.6, 1.1), i); }); // and low green over the roots
      for (let i = 0, m = LIGHT ? 42 : 64; i < m; i++) { const g = i * 6.28 / m + p_(-.05, .05), R = G[3] + p_(.5, 2.0), x = X + R * sin(g), v = V + R * cos(g) + (cos(g) > 0 ? G[0][1][1] - V : 0), h = p_(.45, .85); if (!grove(x, v) || ways.some(w => !w[3] && w[0].some((o, k) => k && offLine(x, v, w[0][k - 1], o) < w[1] + .9))) continue; Leaves.mass(b, x, land(x, v) + h * .7, v, p_(.7, 1.1), h, [1, 4, 0][q_() * 3 | 0], green(p_(.6, 1.05)), 7, p_(.9, 1.3), luck); } } // low bushes, where one gets no farther
  }
  // Beside a way in there are leaves from the ground up: one stands right before them
  if (ways.length) { const by = (x, v) => min(...ways.flatMap(([K, w]) => K.slice(1).map((q, i) => offLine(x, v, K[i], q) - w))); over(1.5 * thin, 0, 9, (x, v, d, y) => { const e = by(x, v); if (e > 3.4 || e < .75) return; for (let q = r(.2, .6), h = -y + .4; q < h; q += r(1.2, 1.7)) Leaves.mass(b, x + r(-.3, .3), y + q, v + r(-.3, .3), r(.8, 1.15), r(.7, .95), [4, 5, 1, 4, 2][luck() * 5 | 0], green(r(.55, .95) + .12 * q / h), 6, r(1.2, 1.7), luck); }); }
  // and overhead the branches meet, so that one goes in as through a gate
  if (!feet) for (const [K] of ways) if (K.length > 2) for (let i = 1; i < K.length; i++) for (let t = r(0, .5), l = hypot(K[i][0] - K[i - 1][0], K[i][1] - K[i - 1][1]); t < l; t += .9) { const x = mix(K[i - 1][0], K[i][0], t / l) + r(-.9, .9), v = mix(K[i - 1][1], K[i][1], t / l) + r(-.9, .9); if (inn(x, v)) Leaves.mass(b, x, land(x, v) + r(3.7, 4.8), v, r(1.3, 1.9), r(.4, .65), [1, 0, 4, 0][luck() * 4 | 0], green(r(.6, 1.05)), 8, r(1.3, 1.9), luck); }
  b.far = false;
  const into = (x, v, but) => ways.some(q => q !== but && q[0].some((z, i) => i && offLine(x, v, q[0][i - 1], z) < (q[3] || q[1]) - .05)), leaf_ = (x, v, h, l, more) => { const y = land(x, v); solids.push({x, v, c: cos(h), s: sin(h), x1: -.35, x2: .35, v1: -l / 2, v2: l / 2, y1: y - 4, y2: y + 9, step: false, mat: 'foliage', ...more}); };
  for (const way of ways) { const [K, w] = way, W = (way[3] || w) + .35; for (let i = 1; i < K.length; i++) { const [p, q] = [K[i - 1], K[i]], l = hypot(q[0] - p[0], q[1] - p[1]), h = atan2(q[0] - p[0], q[1] - p[1]); for (const s of [-1, 1]) for (let t = 0; t <= l; t += .6) { const x = mix(p[0], q[0], t / l) + s * W * cos(h), v = mix(p[1], q[1], t / l) - s * W * sin(h); if (!into(x, v) && inn(x, v)) leaf_(x, v, h, .9); } }
    for (const p of [K[0], K.at(-1)]) for (let i = 0, m = Math.ceil(2 * PI * W / .6); i < m; i++) { const g = i * 2 * PI / m, x = p[0] + W * sin(g), v = p[1] + W * cos(g); if (!into(x, v) && inn(x, v)) leaf_(x, v, g + PI / 2, .8); } }
  for (const [i, p] of P.entries()) { { const q = P[(i + 1) % P.length], {l, h} = wallLine({a: p, b: q}); if (ways.length && ways.some(([K, w]) => K.some((_, j) => j && [...Array(Math.ceil(l) + 1).keys()].some(t => offLine(mix(p[0], q[0], t / l), mix(p[1], q[1], t / l), K[j - 1], K[j]) < w)))) { for (let t = 0; t < l; t += .5) { const x = mix(p[0], q[0], t / l), v = mix(p[1], q[1], t / l); leaf_(x, v, h, .6, into(x, v) ? {off: true, gate: true} : null); } continue; } } const q = P[(i + 1) % P.length], {l, h} = wallLine({a: p, b: q}); for (let t = 0; t < l; t += 4) { const y = land(mix(p[0], q[0], t / l), mix(p[1], q[1], t / l)); solids.push({x: p[0], v: p[1], c: cos(h), s: sin(h), x1: -.6, x2: .6, v1: t - .3, v2: min(l, t + 4) + .3, y1: y - 4, y2: y + 9, step: false, mat: 'foliage'}); } }
}
/** A piece of the roof over the old wood: three layers of leaves, the one between them dark, and the upper one in the light. Never a smooth lump to fill it: one sees it from below. */
function roofed(b, x, y, v, p, green, luck, few) {
  const kind = () => [0, 1, 3, 0, 4][p(0, 4.99) | 0]; Leaves.mass(b, x, y + p(0, .9), v, p(1.8, 2.4), p(.6, .95), kind(), green(p(.50, .85)), few ? 6 : 9, p(2.0, 2.7), luck);
  if (!few) Leaves.mass(b, x + p(-.3, .3), y + p(1.6, 2.1), v + p(-.3, .3), p(2.0, 2.4), p(.45, .6), 0, green(p(.26, .40)), 7, p(2.6, 3.2), luck); Leaves.mass(b, x + p(-.6, .6), y + p(2.5, 3.3), v + p(-.6, .6), p(2.0, 2.6), p(.7, 1.0), kind(), green(p(.8, 1.25)), few ? 5 : 8, p(2.2, 2.9), luck);
}
/** [area.closing]: {way, v: [from, to]}: beside a way the wood closes in: thick on both sides from the start, with the sky still in the gaps, and in the end dark under one roof. Nothing stands in the way itself. */
function closing(b, {way: K, v: [v1, v2]}, y_, solids, L, feet) {
  let z = 9341; const q_ = () => (z = z * 16807 % 2147483647) / 2147483647, p = (a, c) => a + (c - a) * q_(), thin = LIGHT ? 1.4 : 1, xs = K.map(q => q[0]), land = (x, v) => y_ + landAt(L, x, v), green = k => { const g = q_(); return [(.19 + .13 * g) * k, (.40 + .15 * g) * k, (.18 + .07 * g) * k]; }, bark_ = k => { const m = p(0, .5); return [mix(.27, .20, m) * k, mix(.235, .28, m) * k, mix(.195, .13, m) * k]; };
  const every = (step, f) => { for (let i = min(...xs) - 15; i < max(...xs) + 17; i += step) for (let j = v1; j < v2 + 20; j += step) { const x = i + q_() * step, v = j + q_() * step, s = q_(); z = (floor(x * 977 + 99999) * 31 + floor(v * 991) * 17 + 4001) % 2147483646 + 1; let d = 1e9; for (let n = 1; n < K.length; n++) d = min(d, offLine(x, v, K[n - 1], K[n])); if (x < 7) f(x, v, d, cl((v - v1) / (v2 - v1)), s); } };
  b.far = true; every(2.05, (x, v, d, t, s) => {
    const old = q_() < .16, R = old ? p(.28, .48) : p(.09, .20), lean = [p(-.7, .7), p(-.7, .7)], H = p(5.4, 7.2), k = p(.75, 1.2), turn = p(0, 6.28), vine = q_(); if (d < 2.2 + R || d > 17 || s > (.50 + .40 * t) * (1 - .25 * d / 17)) return; solids.push({x, v, c: 1, s: 0, x1: -R * .9, x2: R * .9, v1: -R * .9, v2: R * .9, y1: land(x, v) - 1, y2: land(x, v) + 3, step: false, mat: 'foliage'}); if (feet) return;
    const y = land(x, v), bark = [.27 * k, .235 * k, .195 * k], P = h => [x + lean[0] * h * h + .20 * h * sin(h * 5.2 + turn), y - .2 + (H + .2) * h, v + lean[1] * h * h + .20 * h * cos(h * 4.6 + turn * 2)], n = d > 11 ? 2 : 4; for (let i = 0; i < n; i++) b.rod(P(i / n), P((i + 1) / n), R * (1 - .5 * i / n), bark, R * (1 - .5 * (i + 1) / n), d > 11 ? 5 : old ? 9 : 6);
    for (let i = 0, m = d > 11 ? 0 : old ? 6 : 4; i < m; i++) { const g = turn + i * 6.28 / m + p(-.3, .3), h = p(.7, 1.3); b.rod([x + sin(g) * R * .66, y + R * h, v + cos(g) * R * .66], [x + sin(g) * R * 1.9, y - .06, v + cos(g) * R * 1.9], R * .34, bark, R * .10, 6); }
    if (vine < .36) for (let h = .3; h < 4; h += .65) { Leaves.id = 3; Leaves.mass(b, P(h / H)[0], y + h, P(h / H)[2], R + .16, .42, 4, green(p(.7, 1.05)), 4, .62, q_); } if (d < 9 || t < .5) { const o = P(1); Leaves.mass(b, ...P(.93), p(1.7, 2.4), p(.9, 1.3), [0, 1, 3, 0][q_() * 4 | 0], green(p(.65, 1.1)), 10, p(1.8, 2.5), q_); Leaves.mass(b, o[0], o[1] + .45, o[2], .8, .3, 0, green(p(.8, 1.1)), 5, 2.1, q_); } });
  // Old trees that lean together over the way, one pair after another, like doors one goes through
  const at = (v, o) => { let i = K.findIndex(q => q[1] > v); i = max(1, i); const [a, c] = [K[i - 1], K[i]], l = hypot(c[0] - a[0], c[1] - a[1]), t = (v - a[1]) / (c[1] - a[1]); return [mix(a[0], c[0], t) + (c[1] - a[1]) / l * o, mix(a[1], c[1], t) - (c[0] - a[0]) / l * o]; };
  for (const [V, top] of [[31, 3.9], [43.5, 4.1], [53, 3.8], [62, 4.0]]) for (const s of [-1, 1]) { const R = p(.20, .30), foot = at(V + s * .5, s * 2.75), N = [[2.75, 0], [2.95, 1.1], [2.65, 2.2], [1.85, 3.2], [.75, top], [-.7, top + .35], [-2.1, top + .1]]; solids.push({x: foot[0], v: foot[1], c: 1, s: 0, x1: -R, x2: R, v1: -R, v2: R, y1: land(...foot) - 1, y2: land(...foot) + 3, step: false, mat: 'foliage'}); if (feet) continue; const y = land(...at(V, 0)), P = N.map(([o, h], i) => { const q = at(V + s * (.5 - .12 * i) + p(-.1, .1), s * (o + p(-.12, .12))); return [q[0], (i ? y : land(...q) - .2) + h, q[1]]; }), bark = bark_(p(.8, 1.1));
    P.forEach((q, i) => { if (!i) return; const r0 = R * (1 - .11 * (i - 1)), r1 = R * (1 - .11 * i); b.rod(P[i - 1], q, r0, bark, r1, 8); b.ball(...q, r1 * 1.03, r1 * 1.03, bark, .05, i); if (i > 2) { Leaves.mass(b, q[0], q[1] + .35, q[2], p(.9, 1.3), p(.4, .6), [1, 4, 0][q_() * 3 | 0], green(p(.6, 1.05)), 7, p(1.0, 1.5), q_); if (q_() < .8) { const h = p(.5, 1.4); b.rod(q, [q[0] + p(-.1, .1), max(y + 2.25, q[1] - h), q[2] + p(-.1, .1)], .018, bark, .010, 4); } } }); for (let i = 0; i < 4; i++) { const g = i * 1.57 + p(0, 1); b.rod([foot[0], P[0][1] + .5, foot[1]], [foot[0] + sin(g) * R * 2.4, P[0][1] + .16, foot[1] + cos(g) * R * 2.4], R * .5, bark, R * .16, 6); } for (let h = .4; h < 3; h += .6) { const q = P[min(6, 1 + h / 1.1 | 0)]; Leaves.id = 3; Leaves.mass(b, mix(P[0][0], q[0], .8), y + h, mix(P[0][2], q[2], .8), R + .15, .4, 4, green(p(.7, 1)), 4, .55, q_); } }
  if (!feet) {
    every(2.6 * thin, (x, v, d, t, s) => { if (d > 16 || s > .22 + 2.0 * t) return; roofed(b, x, land(x, v) + p(5.0, 5.8), v, p, green, q_, d > 7 || t < .28); });
    every(1.55 * thin, (x, v, d, t, s) => { if (d > 14 || s > .62 + .33 * t) return; const y = land(x, v), k = q_(), c = green(p(.66, 1.12)); if (k < .36) { if (d > 1.5) Leaves.tuft(b, x, y - .05, v, p(.3, .7), c, q_, k < .2 ? 9 : 6); } else if (k < .62) { if (d > 2.1) for (let i = 0; i < 6; i++) Leaves.frond(b, [x, y + .15, v], i * 1.05 + p(-.3, .3), p(.6, 1.15), 2 + (q_() * 2 | 0), c, p(.5, 1.0), i); } else if (d > 2.7) { const h = p(.45, .9) * min(1, d / 4); Leaves.mass(b, x, y + h * .7, v, p(.75, 1.2), h, [1, 4, 0, 2][q_() * 4 | 0], c, 8, p(.9, 1.35), q_); } });
  }
  b.far = false;
}
/** Trees all over an area, close together. */
function plant(b, pieces, y_, luck, solids, L) {
  const leafy = !!L.relief?.length; b.far = true; for (const p of pieces) { const n = sizeOf(p) / 26, x = p.map(q => q[0]), v = p.map(q => q[1]); let got = 0; for (let i = 0; i < n * 6 && got < n; i++) { const a = mix(min(...x), max(...x), luck()), c = mix(min(...v), max(...v), luck()); if (!inPiece(p, a, c)) continue; got++; if (leafy && L.relief.some(q => q.open && (hypot(a - q.open.at[0], c - q.open.at[1]) < q.open.at[2] || q.open.ways.some(w => w.some((z, i) => i && offLine(a, c, w[i - 1], z) < q.open.w))))) continue; const y = y_ + landAt(L, a, c); if (leafy) { grown(b, a, y, c, luck, solids); continue; } const s = .9 + luck() * .9, g = luck(), col = [mix(.12, .24, g), mix(.30, .42, luck()), mix(.15, .21, g)]; b.up(a, c, .2 * s, y, y + 2.4 * s, [.27, .24, .24], .13 * s, 5); const k = (dx, h, dv, r, q, m) => b.ball(a + dx * s, y + h * s, c + dv * s, r * s, q * s, col.map(z => z * m), .12, i + r * 9); k(0, 3.4, 0, 1.9, 1.5, .92); k(.9, 2.8, .5, 1.2, .95, .8); if (luck() > .4) k(-.6, 4.4, -.3, 1.2, 1.05, 1.14); solids.push({x: a, v: c, c: 1, s: 0, x1: -.22, x2: .22, v1: -.22, v2: .22, y1: y, y2: y + 2.4, step: false}); } } b.far = false;
}
/** How far a place is from the line between two others. */
const offLine = (x, v, a, b) => { const dx = b[0] - a[0], dv = b[1] - a[1], t = cl(((x - a[0]) * dx + (v - a[1]) * dv) / (dx * dx + dv * dv || 1)); return hypot(x - a[0] - dx * t, v - a[1] - dv * t); };
/** One tree of a wood that people come close to: a bent trunk with two or three limbs, each with its own mass of leaves round a dark heart, creepers up some of them, and shrubs at its foot. */
function grown(b, x, y, v, luck, solids) {
  const r = (p, q) => p + (q - p) * luck(), s = r(.95, 1.75), g = luck(), warm = luck() < .22 ? .35 : 0, col = [(.19 + .11 * g) * (1 + warm), (.39 + .13 * luck()) * (1 + warm * .3), .17 + .06 * g], bark = [.29, .25, .21].map(q => q * r(.8, 1.15)), kind = [1, 0, 1, 2, 3, 1][luck() * 6 | 0], top = [x + r(-.5, .5) * s, y + r(2.6, 3.4) * s, v + r(-.5, .5) * s], mid = [(x + top[0]) / 2 + r(-.2, .2), y + 1.4 * s, (v + top[2]) / 2 + r(-.2, .2)];
  b.rod([x, y - .3, v], mid, .17 * s, bark, .13 * s, 6); b.rod(mid, top, .13 * s, bark, .07 * s, 5); const heart = col.map(q => q * .42), crown = (p, a, up, k) => { b.ball(p[0], p[1], p[2], a * .62, up * .60, heart, .1, x + a); Leaves.mass(b, ...p, a, up, kind, col.map(q => q * k), 13, 1.5 * s ** .5 + .35, luck); };
  crown([top[0], top[1] + .5 * s, top[2]], 1.65 * s, 1.15 * s, 1.05); const n = luck() < .5 ? 2 : 3, a0 = luck() * 6; for (let i = 0; i < n; i++) { const a = a0 + i * 6.28 / n + r(-.4, .4), d = r(1.1, 1.6) * s, q = [mid[0] + cos(a) * d, y + r(2.1, 3.2) * s, mid[2] + sin(a) * d]; b.rod(mid, q, .07 * s, bark, .03 * s, 4); crown(q, r(.95, 1.35) * s, r(.7, .95) * s, r(.78, 1.0)); }
  if (luck() < .3) for (let h = .5; h < 2.6 * s; h += .8) Leaves.mass(b, mix(x, mid[0], min(1, h / 1.4 / s)), y + h, mix(v, mid[2], min(1, h / 1.4 / s)), .42, .5, 4, col.map(q => q * .95), 4, .95, luck);
  for (let i = luck() * 3 | 0; i >= 0; i--) { const a = luck() * 6.3, d = r(1.2, 3), k = r(.7, 1.1); if (luck() < .6) Leaves.mass(b, x + cos(a) * d, y + .4, v + sin(a) * d, r(.6, 1), r(.45, .7), [1, 4, 0][luck() * 3 | 0], [.25 * k, .46 * k, .21 * k], 6, 1.15, luck); else Leaves.tuft(b, x + cos(a) * d, y - .05, v + sin(a) * d, r(.6, 1.2), [.30 * k, .48 * k, .22 * k], luck); }
  solids.push({x, v, c: 1, s: 0, x1: -.22, x2: .22, v1: -.22, v2: .22, y1: y - .3, y2: y + 2.4, step: false, mat: 'foliage'});
}
/** How far the campus reaches: x1, v1, x2, v2. */
function reach(L, pad = 0) { let b = [1e9, 1e9, -1e9, -1e9]; const g = (x, v, r = 0) => { b = [min(b[0], x - r), min(b[1], v - r), max(b[2], x + r), max(b[3], v + r)]; }; for (const w of L.walls) { g(...w.a); g(...w.b); } for (const a of L.areas) for (const p of a.pts) g(...p, (a.w || 0) / 2); for (const o of L.objects) g(o.x, o.v, 1); for (const p of L.points) g(p.x, p.v, 1); if (b[0] > b[2]) b = [-12, -12, 12, 12]; return [b[0] - pad, b[1] - pad, b[2] + pad, b[3] + pad]; }

// ---- What one can walk on and bump into ----
class Place {
  constructor(L, people = true) {
    this.L = L; const ys = this.ys = floorYs(L); this.cells = new Map(); this.floors = new Map(); this.doors = []; this.stalls = []; this.lifts = []; this.swing = new Map(); this.bigSwing = new Map(); this.swivel = new Map(); this.folk = []; this.roofs = []; this.gates = []; this.tactiles = [];
    L.floors.forEach((_, f) => { const s = buildStorey(L, f, ys, true); for (const q of s.solids) this.add(q); for (const p of s.floors) this.tiles(p); });
    for (const o of L.objects) {
      const d = recipe(L, o.m), e = d && made(L, o); if (!e) continue; const y = footOf(L, o, ys), s = scaleOf(o), r = o.r * RAD, base = {x: o.x, v: o.v, c: cos(r), s: sin(r)};
      if (o.m === 'tactile') this.tactiles.push({...base, y, f: o.f, x1: e.box[0] * s[0], x2: e.box[3] * s[0], v1: e.box[2] * s[2], v2: e.box[5] * s[2]});
      if (d.walks) { const m = (o.o?.far || 6), q = local(o, 0, m); this.folk.push({kind: 'person', id: o.id, x: o.x, v: o.v, y, f: o.f, h: r, to: [[o.x, o.v], q], gait: random() * 3, go: 0, shirt: colour(o.c || d.c)}); continue; }
      const oMat = d.seen === 'Person' ? 'person' : d.step || (d.hole && !d.lift) || /stair|step/i.test(o.m) ? 'stair' : d.lift || /metal|steel|pole|gate|rail|bike|car|bus|truck|locker|almirah|fridge|cooler|ac|server|rack/i.test(o.m) ? 'metal' : d.seen === 'Plant' || /tree|plant|bush|palm|conifer|pot/i.test(o.m) ? 'foliage' : /desk|table|chair|bench|bed|shelf|book|cupboard|wardrobe|counter|podium|door/i.test(o.m) ? 'wood' : 'object';
      for (const [x1, v1, x2, v2, y1, y2, step] of e.solid) this.add({...base, x1: x1 * s[0], x2: x2 * s[0], v1: v1 * s[2], v2: v2 * s[2], y1: y + y1 * (d.tall ? 1 : s[1]), y2: y + y2 * (d.tall ? 1 : s[1]), step, id: o.id, who: d.seen === 'Person', see: d.on === 'opening', mat: oMat, kind: d.seen ? d.seen.toLowerCase() : ''});
      if (d.door) { const w = d.cut[0] / 2 * s[0], shut = o.o?.locked || d.rolls && !o.o?.open; this.doors.push({o, y, f: o.f, shut, open: o.o?.open, way: o.o?.way, side: o.o?.way}); /* way: it opens only to that side */ this.swing.set(o.id, o.o?.open ? 1 : 0); if (shut || o.m === 'irongate') this.add(this.doors[this.doors.length - 1].bar = {...base, x1: -w, x2: w, v1: -.06, v2: .06, y1: y, y2: y + d.cut[2] * s[1], step: false, mat: o.m === 'irongate' ? 'metal' : 'door', door: true, off: !shut}); }
      if (d.stall) { const bar = {...base, x1: -.36 * s[0], x2: .36 * s[0], v1: .70 * s[2], v2: .76 * s[2], y1: y, y2: y + 2 * s[1], step: false, mat: 'door', door: true, off: !!o.o?.open}; this.add(bar); this.stalls.push({o, y, f: o.f, open: !!o.o?.open, forcedClosed: false, bar, s}); this.swing.set(o.id, o.o?.open ? 1 : 0); }
      if (d.gate && o.o?.side) { const box = (x1, v1, x2, v2) => { const q = {...base, x1: x1 * s[0], x2: x2 * s[0], v1: v1 * s[2], v2: v2 * s[2], y1: y, y2: y + 2.2 * s[1], step: false, mat: 'metal'}; this.add(q); return q; }; this.gates.push({o, y, wing: box(4.86, -1.9, 5.3, -.26), bar: Object.assign(box(3.3, -.05, 5.4, .05), {off: true}), mainBar: Object.assign(box(-2.9, -.05, 2.9, .05), {off: !o.o?.closed})}); this.swing.set(o.id, 1); this.bigSwing.set(o.id, o.o?.closed ? 0 : 1); }
      if (d.lift) this.lifts.push({o, ...base, z: s, ys: ys.slice(o.f, topOf(L, o) + 1).map((q, i) => i ? q : y), names: L.floors.slice(o.f, topOf(L, o) + 1).map(q => q.name), y, open: 0, to: null, ask: null, hover: -1, callHover: -1, called: -1, autoClicked: false});
    }
  }
  reach = 1.7; // how near a door opens by itself
  key(i, j) { return i * 4096 + j; }
  add(q) { const xs = [], vs = []; for (const x of [q.x1, q.x2]) for (const v of [q.v1, q.v2]) { xs.push(q.x + x * q.c + v * q.s); vs.push(q.v - x * q.s + v * q.c); } this.into(this.cells, q, min(...xs), min(...vs), max(...xs), max(...vs)); }
  tiles(p) { this.into(this.floors, p, min(...p.p.map(q => q[0])), min(...p.p.map(q => q[1])), max(...p.p.map(q => q[0])), max(...p.p.map(q => q[1]))); }
  into(map, q, a, b, c, d) { for (let i = floor((a - .4) / 2); i <= floor((c + .4) / 2); i++) for (let j = floor((b - .4) / 2); j <= floor((d + .4) / 2); j++) { const k = this.key(i, j); map.has(k) ? map.get(k).push(q) : map.set(k, [q]); } }
  empty = false; // nobody about: whoever stands or sits there by day is gone
  /** Whether somebody as wide as r, with their feet at y, would touch something solid. */
  hit(x, v, r, y, head = 1.7) {
    for (const q of this.cells.get(this.key(floor(x / 2), floor(v / 2))) || []) { if (q.off || q.who && (this.empty || this.gone) || q.y1 >= y + head || q.y2 <= y + (q.step ? .46 : .12)) continue; const dx = x - q.x, dv = v - q.v, a = dx * q.c - dv * q.s, b = dx * q.s + dv * q.c, ex = max(q.x1 - a, 0, a - q.x2), ev = max(q.v1 - b, 0, b - q.v2); if (ex * ex + ev * ev < r * r || !ex && !ev) return true; }
    for (const t of this.lifts) { const [a, b] = this.inLift(t, x, v), w = .85 * t.z[0], z = .85 * t.z[2]; if (abs(a) < .5 * t.z[0] + r && b > z - .16 - r && b < z + r && !(t.open > .7 && abs(t.y - y) < .4)) return true; }
    return false;
  }
  inLift(t, x, v) { const dx = x - t.o.x, dv = v - t.o.v; return [dx * t.c - dv * t.s, dx * t.s + dv * t.c]; }
  /** What solid thing a cane tip at (x, v, y) touches, or null if open. */
  probe(x, v, r, y, head = 1.15) {
    for (const q of this.cells.get(this.key(floor(x / 2), floor(v / 2))) || []) { if (q.off || q.who && (this.empty || this.gone) || q.y1 >= y + head || q.y2 <= y + (q.step ? .46 : .12)) continue; const dx = x - q.x, dv = v - q.v, a = dx * q.c - dv * q.s, b = dx * q.s + dv * q.c, ex = max(q.x1 - a, 0, a - q.x2), ev = max(q.v1 - b, 0, b - q.v2); if (ex * ex + ev * ev < r * r || !ex && !ev) return {mat: q.mat || 'wall', step: !!q.step, door: !!q.door, who: !!q.who, kind: q.kind || '', y1: q.y1, y2: q.y2}; }
    for (const t of this.lifts) { const [a, b] = this.inLift(t, x, v), z = .85 * t.z[2]; if (abs(a) < .5 * t.z[0] + r && b > z - .16 - r && b < z + r && !(t.open > .7 && abs(t.y - y) < .4)) return {mat: 'metal', lift: true, y1: y, y2: y + 2}; }
    return null;
  }
  /** Ground or floor material name under (x, v, y), checking tactile paving strips first. */
  surface(x, v, y) {
    for (const t of this.tactiles) { if (abs(t.y - y) >= .45) continue; const dx = x - t.x, dv = v - t.v, a = dx * t.c - dv * t.s, b = dx * t.s + dv * t.c; if (a >= t.x1 - .08 && a <= t.x2 + .08 && b >= t.v1 - .08 && b <= t.v2 + .08) return 'tactile'; }
    let best = -1e9, mat = ''; for (const p of this.floors.get(this.key(floor(x / 2), floor(v / 2))) || []) { const h = p.low ? landAt(this.L, x, v) : p.y; if (h > best && h <= y + .46 && inPiece(p.p, x, v)) { best = h; mat = p.m || 'concrete'; } }
    return mat || (this.indoors(x, v, y) ? 'tile' : 'lawn');
  }
  /** The height of what's underfoot: the highest that can be stepped onto from y. */
  ground(x, v, y) {
    let best = landAt(this.L, x, v) + ditchAt(this.L, x, v); for (const p of this.floors.get(this.key(floor(x / 2), floor(v / 2))) || []) if (!p.low && p.y > best && p.y <= y + .46 && inPiece(p.p, x, v)) best = p.y;
    for (const q of this.cells.get(this.key(floor(x / 2), floor(v / 2))) || []) if (q.step && q.y2 > best && q.y2 <= y + .46) { const dx = x - q.x, dv = v - q.v, a = dx * q.c - dv * q.s, b = dx * q.s + dv * q.c; if (a >= q.x1 && a <= q.x2 && b >= q.v1 && b <= q.v2) best = q.y2; }
    for (const t of this.lifts) { const [a, b] = this.inLift(t, x, v); if (abs(a) < .85 * t.z[0] && abs(b) < .85 * t.z[2] && t.y <= y + .5) best = max(best, t.y); }
    return best;
  }
  floorAt(y) { let k = 0; this.ys.forEach((q, i) => { if (i < this.L.floors.length && q <= y + .5) k = i; }); return k; }
  indoors(x, v, y) { const k = this.floorAt(y); for (const p of this.floors.get(this.key(floor(x / 2), floor(v / 2))) || []) if (!p.sky && abs(p.y - this.ys[k + 1]) < .01 && inPiece(p.p, x, v)) return true; return false; }
  /** Feet follow the ground; doors, lifts and people move. [w]: the walker, x, v, y. */
  tick(dt, w) {
    const g = this.ground(w.x, w.v, w.y); if (g > w.y) w.y = min(g, w.y + dt * 2.2); else if (g < w.y) { w.fall = w.y - g > .5 ? (w.fall || 0) + 9.8 * dt : 2.2; w.y = max(g, w.y - w.fall * dt); if (w.y === g) w.fall = 0; }
    for (const d of this.doors) { const near = !d.shut && !d.dayShut && abs(d.y - w.y) < 1.5 && hypot(d.o.x - w.x, d.o.v - w.v) < this.reach, slow = d.slow = max(0, (d.slow || 0) - dt), to = d.push ?? (d.by || (!d.dayShut && (d.open || near)) ? 1 : slow ? .55 : 0), was = this.swing.get(d.o.id); if (was !== to) { if (to && d.side === undefined) { const [, b] = this.inLift({o: d.o, c: cos(d.o.r * RAD), s: sin(d.o.r * RAD)}, w.x, w.v); d.side = b > 0 ? -1 : 1; } const q = was + cl(to - was, -dt * (d.slow ? .16 : 1.6), dt * (d.slow && !near ? .15 : 2.4)); this.swing.set(d.o.id, q); if (!q) d.side = d.way; } }
    for (const st of this.stalls) { if (st.torn) { this.swing.set(st.o.id, 9); st.bar.off = true; continue; } const to = st.forcedClosed ? 0 : st.open ? 1 : 0, was = this.swing.get(st.o.id) ?? 0; if (was !== to) { const q = was + cl(to - was, -dt * 3.8, dt * 3.8); this.swing.set(st.o.id, q); st.bar.off = q > .55; } }
    const pwrOff = typeof Sky !== 'undefined' && Sky.powerOff();
    this.ride = null; for (const t of this.lifts) {
      const [a, b] = this.inLift(t, w.x, w.v), inn = abs(a) < .85 * t.z[0] && b > -.88 * t.z[2] && b < .86 * t.z[2] && abs(w.y - t.y) < .65, k = t.ys.findIndex(y => abs(y - t.y) < .01), front = abs(a) < 1.2 && b > .7 * t.z[2] && b < 2.4 ? t.ys.findIndex(y => abs(y - w.y) < .5) : -1;
      if (pwrOff) { t.to = null; t.called = -1; t.open = inn ? min(1, t.open + dt * 1.2) : max(0, t.open - dt * .8); continue; }
      if (inn) this.ride = {t, at: k, moving: t.to !== null};
      if (t.to !== null) {
        if (inn && (b > .32 * t.z[2] || abs(a) > .52 * t.z[0])) {
          const na = mix(a, cl(a, -.45 * t.z[0], .45 * t.z[0]), min(1, dt * 8));
          const nb = mix(b, min(b, .25 * t.z[2]), min(1, dt * 8));
          w.x = t.o.x + na * t.c + nb * t.s;
          w.v = t.o.v - na * t.s + nb * t.c;
        }
        if (front >= 0 && t.called !== front && t.to !== front) { t.called = front; t.autoClicked = true; }
        if (t.open > 0) t.open = max(0, t.open - dt * 1.3);
        else { const d = t.ys[t.to] - t.y, far = min(abs(d), dt * min(1.4, .35 + abs(d) * 1.6)); t.y += sign(d) * far; if (inn) w.y = t.y; if (abs(d) < .004) { t.y = t.ys[t.to]; if (inn) w.y = t.y; if (t.called === t.to) t.called = -1; t.to = null; t.rang = true; } }
      } else if (t.called >= 0 && t.called !== k) {
        t.to = t.called;
      } else if (inn || front >= 0 && front === k || b > .6 * t.z[2] && b < 1.15 && abs(a) < .6) {
        if (front >= 0 && front === k && t.open < .15 && t.called !== front) { t.called = front; t.autoClicked = true; }
        t.open = min(1, t.open + dt * 1.2);
        if (t.open > .85 && t.called === k) t.called = -1;
      } else if (front >= 0) {
        t.to = front; t.called = front; t.autoClicked = true;
      } else t.open = max(0, t.open - dt * .8);
    }
  }
  /** Go on to another floor, from inside the lift. */
  send(k) { if (typeof Sky !== 'undefined' && Sky.powerOff()) return; const r = this.ride; if (r && !r.moving && k !== r.at) r.t.to = k; }
  /** Call a lift from the exterior hall button on floor index [k]. */
  call(t, k) {
    if ((typeof Sky !== 'undefined' && Sky.powerOff()) || !t || k < 0 || k >= t.ys.length) return false;
    const at = t.ys.findIndex(y => abs(y - t.y) < .05);
    t.called = k;
    if (t.to === null) {
      if (at === k) t.open = max(t.open, .05);
      else t.to = k;
    } else if (!this.ride || this.ride.t !== t) t.to = k;
    return true;
  }
}

/** Writing in which the letter after the mark \uE000 stands the wrong way round. */
const turned = g => { const M = '\uE000', size = g.measureText.bind(g), bare = s => String(s).replace(M, ''); g.measureText = s => size(bare(s)); for (const f of ['fillText', 'strokeText']) { const put = g[f].bind(g); g[f] = (s, x, y, wide) => { const i = String(s).indexOf(M); if (i < 0) { put(s, x, y, wide); return; } const a = s.slice(0, i), c = s[i + 1], b = s.slice(i + 2), A = size(a).width, C = size(c).width, all = size(a + c + b).width, k = min(1, (wide || 1e9) / all), align = g.textAlign; g.save(); g.translate(x, y); g.scale(k, 1); g.textAlign = 'left'; put(a, -all / 2, 0); put(b, -all / 2 + A + C, 0); g.translate(-all / 2 + A + C, 0); g.scale(-1, 1); put(c, 0, 0); g.restore(); g.textAlign = align; }; } };

// ---- What's seen ----
const LEVEL_GLSL = {
  // Clouds, the sun or the moon and the stars, and nothing but trees on the horizon
  air: `
uniform vec3 sun, orb, SK[10]; uniform vec4 hour;
float h1(float n){ return fract(sin(n * 91.7) * 4358.545); }
vec3 air(vec3 d){ float s = max(dot(normalize(d.xz + 1e-5), normalize(orb.xz)), 0.); return mix(mix(SK[0], SK[1], pow(s, 2.4)), mix(SK[2], SK[3], s), smoothstep(-.02, .62, d.y)) + SK[4] * pow(max(dot(d, orb), 0.), 16.); }`,
  sky: `{ float o = dot(d, orb); c = mix(c, mix(vec3(1.05, .60, .30), vec3(1., .98, .92), hour.x * hour.x), smoothstep(.99955, .99975, o) * step(-.06, orb.y)); float mo = dot(d, sun); c = mix(c, vec3(.93, .94, .88) * (.92 + .10 * puff(d.xy * 90.)), smoothstep(.99935, .99955, mo) * hour.w); c += vec3(.10, .13, .18) * pow(max(mo, 0.), 90.) * hour.w;
  if (hour.z > 0. && d.y > .01) { vec3 q = d * 130., i = floor(q); float r = h3(i.xy + i.z * 17.3), w = length(fract(q) - .5); c += vec3(.85, .90, 1.) * step(.988, r) * smoothstep(.34, .05, w) * hour.z * smoothstep(.01, .25, d.y) * (.4 + 60. * (r - .988)); } }
  if (d.y > .015) { vec2 p = d.xz / (d.y + .16) * 1.5 + vec2(.006, .003) * drift.x, o = p + normalize(orb.xz) * .16; float a = cloud(p), z = smoothstep(.50 - drift.y, .66 - drift.y, a) * smoothstep(.015, .16, d.y); float body = max(a - .50 + drift.y, 0.), li = clamp(.55 + (a - cloud(o)) * 3.5 - body * wx.x * .9 + (puff(p * .55 + 3.) - .5) * wx.x * .9, 0., 1.), br = (puff(vec2(dot(p, vec2(.8, .6)) * 3., dot(p, vec2(-.6, .8)) * 16.)) - .5) * .5; li = mix(li, (floor(li * 4. + br) + smoothstep(.2, .8, fract(li * 4. + br))) / 4., .6 * min(wx.x * 2., 1.)); c = mix(c, mix(SK[8], SK[9], clamp(li, 0., 1.)), z * mix(.82, .97, min(wx.x * 1.6, 1.))); }
  float az = atan(d.x, -d.z) / 6.2831853 + .5, h = d.y;
  for (int i = 0; i < 2; i++) { float n = 150. + float(i) * 70., x = az * n, k = floor(x), f = fract(x), r = h1(mod(k, n) + float(i) * 57.), top = (.040 - .014 * float(i)) * (.45 + .4 * h1(floor(mod(k, n) / 9.) + float(i) * 9.) + .5 * r * sqrt(max(1. - pow(2. * f - 1., 2.), 0.))), w = fwidth(h) + 1e-5;
    c = mix(c, mix(vec3(.17, .29, .16) * (.85 + .3 * r) * SK[7] / vec3(.70, .73, .75), air(vec3(d.x, .03, d.z)), mix(.50 - .16 * float(i), .94 - .02 * float(i), min(deep.x * 1.6, 1.))) + SK[7] * vec3(.20, .24, .30) * snow.y * (1. - .9 * min(deep.x * 1.6, 1.)), 1. - smoothstep(top - w, top + w, h)); }
  c = mix(c, air(vec3(d.x, max(d.y, 0.) * .3, d.z)), clamp(wx.y * 1.06 * exp(-max(d.y, 0.) * 3.2) + wx.z * .35 * exp(-max(d.y, 0.) * 9.) + snow.x * .55 * exp(-max(d.y, 0.) * 7.), 0., .985));`,
  v: `#version 300 es
precision highp sampler2DArray;
layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec3 c; layout(location=3) in vec2 u; layout(location=4) in float m;
uniform mat4 vp, light, model; uniform vec3 stretch, wind, tint; uniform vec4 paint, area; uniform vec2 snow; uniform float stuff, pane, tie; uniform sampler2DArray plan;
out vec3 P, N, C; out vec2 U; flat out float M; out vec4 S;
void main(){ vec4 w = model * vec4(p, 1.);
  if (m > 10.5 && m < 11.5) { vec2 a = (vec2(w.x, -w.z) - area.xy) * area.zw; if (textureLod(plan, vec3(a, 0.), 0.).b > .02) { gl_Position = vec4(2., 2., 2., 1.); return; } float k = u.y * (.16 + .13 * sin(wind.z * 2.1 - dot(w.xz, wind.xy) * .55) + .05 * sin(wind.z * 5. + w.x * 3.)); w.xz += wind.xy * k * 1.3; w.y -= k * .35 + u.y * .16 * snow.y; }
  if (m > 35.5 && m < 36.5) w.xz += wind.xy * .07 * sin(wind.z * 1.5 - dot(w.xz, wind.xy) * .6 + w.y * .8);
  bool own = c.r < 0.; P = w.xyz; N = mat3(model) * (n / stretch); C = mix(own ? -c * tint : c, paint.rgb, paint.a); U = u; M = own && stuff > .5 ? stuff : m > 14.5 && m < 15.5 ? pane : m; S = light * w; gl_Position = vp * w;
  // Where two things touch, the darker one lies in front, always: otherwise they flicker. Words and codes come before both, panes behind
  float light_ = M > .5 && M < 1.5 ? -.6 : M > 19.5 && M < 24.5 ? 1.3 : clamp(dot(C, vec3(.5, .3, .2)), 0., 1.1); gl_Position.z += light_ * tie; }`,
  f: `#version 300 es
precision highp float; precision highp sampler2DShadow; precision highp sampler2DArray;
in vec3 P, N, C; in vec2 U; flat in float M; in vec4 S;
#ifdef INK_MRT
layout(location=0) out vec4 O; layout(location=1) out vec4 G;
#else
out vec4 O;
#endif
#ifdef DRAWN
uniform vec3 look;
#endif
uniform sampler2D sheet, leafy; uniform sampler2DShadow shade; uniform sampler2DArray plan; uniform vec3 eye, glow; uniform vec4 area; uniform float ys[10]; uniform int count;
uniform vec3 wind; uniform vec2 deep; uniform float facet, mist, only, clip, cap, open, through, night, grid, gridY, devOff, clipFar;
AIR
float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float soft(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1., 0.)), f.x), mix(h2(i + vec2(0., 1.)), h2(i + 1.), f.x), f.y); }
${Weather.GLSL}
uniform sampler2DArray spare; uniform vec4 cut; // no power: how far the lamps are gone, and how bright the few emergency lamps burn
uniform vec4 dread, her, guide; uniform vec3 beam, beamAt; uniform vec4 fire, blue, red; // the haunted hours: how dark, how many lamps live, the phone's torch, seconds; where she is
vec3 glow_(vec3 P, vec3 n, vec4 o, vec3 c){ if (o.w == 0.) return vec3(0.); vec3 q = o.xyz - P; float l = length(q); return c * abs(o.w) * (.22 + .78 * max(dot(n, q / l), 0.)) / (.30 + l * l); }
vec3 blaze(vec3 P, vec3 n){ return glow_(P, n, fire, fire.w < 0. ? vec3(.16, .42, 1.) : vec3(1., .47, .16)) + glow_(P, n, blue, vec3(.14, .36, 1.)) + glow_(P, n, red, vec3(1., .09, .05)); } // candles, and two lamps
float afar(float m){ m = max(m - 25., 0.) / 60.; return deep.x * m * sqrt(m) / (1. + .35 * m); } // the air between: nothing close by, much far off
vec3 torch(vec3 P, vec3 n, float rag){ vec3 q = P - beamAt; float l = length(q); q /= l; float c = dot(q, beam) + rag * .02; return vec3(1.04, 1., .88) * 2.9 * dread.z * (smoothstep(.83, .93, c) * .42 + smoothstep(.92, .975, c) * .58 + .035 * smoothstep(.1, .8, c)) * (.26 + .74 * abs(dot(n, q))) / (1. + .085 * l * l) * (.20 + .80 * smoothstep(.3, 3.6, l)); }
float dice(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
// One lamp's own life: most are dead, the others come on slowly, sag, and go out again, each in its own time
float lamp1(vec2 c, float s){ float a = dice(c + s * 7.1), b = dice(c * 1.7 + 3.3 + s), q = fract(dread.w / (17. + 27. * b) + a * 7.); if (a < .5) return 0.; float on = smoothstep(.10, .24, q) * (1. - smoothstep(.56, .60, q)); return on * (.5 + .5 * b) * (1. - .75 * smoothstep(.62, .85, sin(dread.w * (.9 + b) + a * 40.) * sin(dread.w * .31 + b * 20.))); }
float loose(vec3 P){ vec2 g = vec2(P.x, -P.z) / 4.6, i = floor(g), f = fract(g); f = f * f * (3. - 2. * f); float s = floor((P.y + .4) / 3.4); float one = guide.w * step(abs(P.y - guide.y - 1.6), 2.) * exp(-dot(P.xz - guide.xz, P.xz - guide.xz) / 6.); return max(one, dread.y) * one + dread.y * (1. - one) * mix(mix(lamp1(i, s), lamp1(i + vec2(1., 0.), s), f.x), mix(lamp1(i + vec2(0., 1.), s), lamp1(i + 1., s), f.x), f.y) * mix(1., smoothstep(2.5, 9., length(P - her.xyz)), her.w); }
float joint(float x, float w){ float a = fwidth(x), f = abs(fract(x) - .5); return mix(1., smoothstep(.5 - w + a, .5 - w - a, f), clamp(1.3 - a * 2.6, 0., 1.)); }
void main(){
  if (P.y > clip) discard; int m = int(M + .5); bool pane = m >= 20 && m <= 24; if (pane != (through > .5)) discard;
  vec3 away = P - eye; float far = length(away); vec3 d = away / far, n = facet > .5 ? normalize(cross(dFdx(P), dFdy(P))) : normalize(N);
#ifdef INK_MRT
  { vec3 e = dot(n, d) > 0. ? -n : n; e /= abs(e.x) + abs(e.y) + abs(e.z); if (e.z < 0.) e.xy = (1. - abs(e.yx)) * vec2(e.x < 0. ? -1. : 1., e.y < 0. ? -1. : 1.); G = vec4(e.xy, m == 36 ? 10. + floor(U.x * .5) : m == 11 || m == 49 ? 9. : m == 1 ? 8. : m == 45 ? .45 : dot(C, vec3(.37, .61, .23)), 1. / gl_FragCoord.w); if (m == 45) { G.xy = normalize(vec3(0., 1., 0.)).xy; G.w *= clamp((eye.y + .016) / max(eye.y - P.y, .05), 1., 2.); } } // a petal on the ground: to the ink it is the ground
#endif
  if (m == 33) { float e = pow(1. - abs(dot(normalize(N), d)), 1.5), k = exp(-far * .035); O = vec4(C * (.42 + .20 * dot(normalize(N), vec3(0., 1., 0.)) + .95 * e) * vec3(.70, .95, 1.06), only * smoothstep(.16, 1.0, U.y) * (.62 + .36 * e) * k); return; } // one of those who are only seen through the phone
  if (cap > .5 && dot(n, d) > 0. && P.y > clip - 1.6) { O = vec4(.13, .25, .30, 1.); return; }
  vec3 b = C, f = n; if (dot(n, d) > 0.) f = -n; float a = 1.; bool up = abs(n.y) > .5; vec2 g = up ? vec2(P.x, -P.z) : vec2(dot(P.xz, normalize(vec2(-n.z, n.x) + 1e-5)), P.y);
  int k = 0; for (int i = 0; i < 10; i++) if (i <= count && P.y >= ys[i] - .04) k = i;
  if (m == 36) { vec4 t = texture(leafy, vec2(U.x - 2. * floor(U.x * .5), U.y)); if (t.a < .42 - .20 * smoothstep(12., 60., far)) discard; b = C * t.rgb / t.a * 1.6; f = normalize(N); }
  else if (m == 1) { vec4 t = texture(sheet, U); if (t.a < .35) discard; b = t.rgb; if (glow.x < -.5) { O = vec4(b * 1.08, 1.); return; } }
  else if (m == 41) b = texture(sheet, U).rgb;
  else if (m == 2) { vec2 q = g / .6; b *= (.95 + .07 * h2(floor(q))) * mix(.86, 1., joint(q.x + .5, .012) * joint(q.y + .5, .012)); }
  else if (m == 3) { b *= .82 + .20 * soft(g / 3.1) + .12 * soft(mat2(.8, .6, -.6, .8) * g * 1.9) + .16 * (soft(mat2(.6, .8, -.8, .6) * g * vec2(17., 11.)) - .5) * clamp(1.3 - fwidth(g.x) * 11., 0., 1.); }
  else if (m == 12) { vec2 q = up ? g.yx : g.yx; q = vec2(q.x / .14, q.y / 1.3); q.y += h2(vec2(floor(q.x), 3.)) ; b *= (.84 + .26 * h2(floor(q))) * mix(.8, 1., joint(q.x + .5, .03)); }
  else if (m == 13) { vec2 q = vec2(g.x / .24, g.y / .085); q.x += .5 * mod(floor(q.y), 2.); b = mix(vec3(.80, .76, .70), b * (.82 + .34 * h2(floor(q))), joint(q.x + .5, .035) * joint(q.y + .5, .09)); }
  else if (m == 14) { vec2 q = g / .3; q.x += .22 * sin(g.y * 20.94); q.y += .18 * sin(g.x * 20.94); vec2 i = floor(q); b = mix(b, vec3(.86, .82, .72), step(.5, mod(i.x + i.y, 2.)) * .8) * (.92 + .12 * h2(i)) * mix(.8, 1., joint(q.x + .5, .04) * joint(q.y + .5, .04)); }
  else if (m == 16) { float o = soft(g / 5.) * .6 + soft(g / 1.7 + 9.) * .4, z = clamp(1.3 - fwidth(g.x) * 26., 0., 1.); b *= .93 + .14 * (soft(mat2(.8, .6, -.6, .8) * g * 26.) - .5) * z + .10 * (soft(g * 7. + 3.) - .5); b = mix(b, b * vec3(1.10, 1.03, .94), smoothstep(.3, .8, o)); }
  else if (m == 17) b *= .90 + .16 * h2(floor(g * 40.)) * clamp(1.3 - fwidth(g.x) * 40., 0., 1.);
  else if (m == 18) { float w = sin(g.x * 2.3 + night) * sin(g.y * 2.9 - night * .7); b = mix(b, air(reflect(d, vec3(.05 * w, 1., .05 * w))), .45); }
  else if (m == 19) b *= .82 + .22 * abs(sin(g.x * 26.)) * clamp(1.5 - fwidth(g.x) * 12., 0., 1.);
  else if (m == 26) { vec2 q = g / vec2(.55, .3); q.x += .5 * mod(floor(q.y), 2.) + .2 * h2(vec2(floor(q.y), 1.)); b *= (.80 + .32 * h2(floor(q))) * mix(.72, 1., joint(q.x + .5, .03) * joint(q.y + .5, .05)); }
  else if (m == 27) { b = mix(b * (.9 + .1 * h2(vec2(floor(g.y * 90.), 1.))), air(reflect(d, f)), .28 + .4 * pow(1. - abs(dot(f, d)), 3.)); }
  else if (m == 34) { float w = fwidth(g.x) / .092, x = g.x / .092, i = floor(x), q = x - i, near = clamp(1.6 - w * 3.2, 0., 1.), e = max(w, .03), slat = smoothstep(.0, e, q) * (1. - smoothstep(.76, .76 + e, q)); // slats side by side, a dark gap between them, the grain running up
    float n = h2(vec2(i, 5.)), y = g.y + n * 31., wave = soft(vec2(g.x * 9. + n * 17., y * .55)), ring = abs(fract((g.x * 11. + wave * 2.6 + n * 5.)) - .5) * 2., fine = soft(vec2(g.x * 150., y * 2.6)); vec3 wood = b * (.90 + .34 * n) * (.86 + .22 * smoothstep(.15, .8, ring)) * (.88 + .24 * fine) * (1. + .24 * smoothstep(.16, .0, q) - .30 * smoothstep(.56, .76, q));
    b = mix(b * .86, mix(b * .20, wood * 1.12, slat), near); }
  else if (m == 28 && !up) b *= mix(.72, 1., joint(g.y / .8 + .5, .02));
  else if (m == 29) { vec2 q = g / .6; b *= mix(.80, 1., joint(q.x + .5, .02) * joint(q.y + .5, .02)); }
  else if (m == 30) b *= .93 + .10 * h2(floor(g / 1.4)) * .6 + .03 * h2(floor(g * 9.)) * clamp(1.4 - fwidth(g.x) * 9., 0., 1.);
  else if (m == 37) { vec2 q = g / vec2(1.2, .65); float v1 = soft(vec2(g.x * 1.1 + soft(g * 2.2) * 1.5, g.y * 5.8)); float v2 = soft(vec2(g.x * 2.4 - soft(g * 4.1) * .9, g.y * 12.)); b *= (.91 + .05 * h2(floor(q)) - .16 * smoothstep(.52, .88, v1) - .07 * smoothstep(.60, .90, v2)) * mix(.86, 1., joint(q.x + .5, .009) * joint(q.y + .5, .009)); }
  else if (m == 38) { float w = soft(vec2(g.x * 12. + soft(vec2(g.x * 3.5, g.y * .6)) * 2.0, g.y * .75)); float ring = abs(fract(g.x * 5.5 + w * 1.6) - .5) * 2.; b *= (.82 + .30 * smoothstep(.15, .85, ring)) * (.92 + .12 * soft(vec2(g.x * 55., g.y * 2.2))); }
  else if (m == 39) { vec2 q = g / .6; float j = joint(q.x + .5, .018) * joint(q.y + .5, .018); float s1 = soft(g * .95 + 3.1) * .6 + soft(g * 2.8 + 11.4) * .4; float s2 = soft(g * 4.5 + 7.2); float stain = smoothstep(.28, .82, s1); float patch_ = smoothstep(.48, .88, s2); vec3 grime = mix(vec3(.64, .56, .35), vec3(.44, .34, .20), patch_); b *= .90 + .12 * h2(floor(q)); b = mix(b, b * grime * 1.15, stain * .78); b = mix(vec3(.28, .23, .16), b, j); }
  else if (m == 40) { float h = clamp(P.y - ys[k], 0., 3.5); float streak = soft(vec2(g.x * 3.4 + soft(g * 1.2) * .6, g.y * .65)) * .65 + soft(vec2(g.x * 9.5, g.y * 1.8 + 4.)) * .35; float lowGrime = smoothstep(1.65, .0, h); float drip = smoothstep(.40, .82, streak) * smoothstep(2.45, .35, h); float damp = smoothstep(.54, .86, soft(g * 1.4 + 2.3)); vec3 yel = mix(vec3(.78, .69, .40), vec3(.54, .44, .22), drip); b = mix(b, yel, clamp(lowGrime * .48 + drip * .58 + damp * .24, 0., .84)); }
  vec2 uv = (vec2(P.x, -P.z) + vec2(f.x, -f.z) * .16 - area.xy) * area.zw; vec4 pl = any(lessThan(uv, vec2(0.))) || any(greaterThan(uv, vec2(1.))) ? vec4(0.) : texture(plan, vec3(uv, float(k)));
  float in_ = m == 11 ? 0. : smoothstep(.35, .65, pl.r), pool = pl.g * 1.5, t = max(dot(f, sun), 0.), s = 0.;
  vec3 q = S.xyz / S.w * .5 + .5; if (q.x > .002 && q.x < .998 && q.y > .002 && q.y < .998 && q.z < 1.) { q.z -= .0003 + .0008 * (1. - t); 
#ifdef LIGHT
    s = texture(shade, vec3(q.xy, q.z - .0004));
#else
    for (int i = 0; i < 4; i++) s += texture(shade, vec3(q.xy + (vec2(i & 1, i >> 1) - .5) / 2600., q.z)); s *= .25;
#endif
  } else s = 1. - in_;
#ifndef LIGHT
  if (wx.x > 0.) s *= mix(under(vec2(P.x, -P.z), vec2(wind.x, -wind.y) * wind.z * .035), 1., in_);
#endif
  float open_ = 1. - smoothstep(.55, .85, pl.b), wet = wx.w * (1. - in_) * open_, leaf = smoothstep(.02, .16, C.g - max(C.r, C.b)), pud = 0., st_ = 0.; if (wet > .01 && m != 1 && m != 5) { bool top_ = f.y > .6 && m != 11; b *= mix(1., top_ ? mix(.62, .80, leaf) : .86, wet); b = mix(vec3(dot(b, vec3(.3, .55, .15))), b, 1. + .18 * wet); st_ = soft(vec2(P.x * .8, P.z * 7.)); if (top_) pud = smoothstep(.555, .575, soft(P.xz * .42) * .64 + soft(P.xz * 1.3 + 7.) * .36 + (wet - 1.) * .22) * (1. - leaf) * smoothstep(-.5, .2, wet); }
#ifdef INK_MRT
  G.z += .22 * pud;
#endif
#ifdef DRAWN
  // Light falls in steps with a brushed edge; the colours show the strokes
#ifdef LIGHT
  float st = soft(mat2(.8, .6, -.6, .8) * g * vec2(1.3, 9.)), wash = .5, rag = (st - .5) * .45 * mix(1., .35, in_), x_ = s * smoothstep(0., .5, t);
#else
  float st = soft(mat2(.8, .6, -.6, .8) * g * vec2(1.3, 9.)), wash = soft(g * .55 + 7.), rag = ((soft(g * 5.) - .5) * .30 + (st - .5) * .22) * mix(1., .35, in_), x_ = s * smoothstep(0., .5, t);
#endif
  float band = mix(x_, .70 * smoothstep(.30, .36, x_ + rag * step(.001, x_)) + .30 * smoothstep(.72, .78, x_ + rag), look.x);
  pool = mix(pool, (floor(pool * 3.) + smoothstep(.25, .75, fract(pool * 3.) + rag * .5)) / 3., look.x * .6); if (m != 1 && m != 5) { float soft_ = mix(1., .42, in_), leafy = smoothstep(.02, .16, b.g - max(b.r, b.b)); b = mix(b, vec3(dot(b, vec3(.3, .55, .15))) * vec3(.80, 1.12, .84), leafy * .45); b *= 1. + look.y * soft_ * ((st - .5) * .20 + (wash - .5) * .26); b += look.y * soft_ * (st - .5) * vec3(.025, .0, -.03); } t = band; s = 1.; if (m == 25) t *= .16; // tinted glass: the sun hardly shows on it
#endif
  float cov = 0., below = 0.; if (snow.y > .004 && m != 1 && m != 5 && m != 18 && (m < 31 || m >= 36)) { below = P.y < ys[0] + .52 ? 1. - smoothstep(-.02, .04, C.g - max(C.r, C.b)) : 0.; cov = lies(P, f.y, below) * (1. - in_) * open_ * (1. - .6 * below * smoothstep(.04, .07, P.y - ys[0])); if (m == 11) cov = snow.y * (.30 + .62 * smoothstep(.0, .5, U.y)); b = mix(b, white(P, below), cov); }
#ifdef INK_MRT
  if (m != 11) G.z = mix(G.z, .92 - .12 * below, cov);
#endif
  bool dead = devOff > .5 && m == 5;
  if (dead) b = vec3(.04, .045, .055);
  float spark = dread.x > 0. && devOff > -.5 && (pool > .003 || m == 5 && !dead) ? loose(P) * dread.x : 0., lamp_ = pool * spark, few = 0.; pool *= 1. - dread.x;
  if (cut.x > 0.) { pool *= 1. - cut.x; if (cut.y > 0. && in_ > 0.) { few = textureLod(spare, vec3(uv, float(k)), 0.).r * 1.5;
#ifdef DRAWN
    few = mix(few, (floor(few * 4.) + smoothstep(.25, .75, fract(few * 4.) + rag * .5)) / 4., look.x * .6);
#endif
    few *= cut.y; } }
  float gloom = 1. - cut.x * in_ * (.80 - .45 * min(few, 1.));
  vec3 lit; float w = .82 + .12 * f.x * f.x + (f.y > 0. ? .18 : -.10) * f.y; float base = P.y - ys[k]; if (base < .3 && !up) w *= .84 + .53 * max(base, 0.);
  vec3 inSun = (1. - open) * SK[5] * vec3(2.19, 1.67, 1.21) * t * s;
  vec3 inside = (mix(vec3(.31, .36, .42), vec3(.55, .65, .67), hour.x) * (1. - .80 * cut.x * (1. - hour.x)) + vec3(.40, .37, .26) * min(few, 1.1) + vec3(.50, .37, .23) * min(pool, 1.25) * mix(1.35, 1., hour.x) + open * vec3(.20, .16, .11)) * w + inSun;
  float r = m == 11 ? .55 : m == 49 ? .95 : m == 36 ? .34 + .66 * t : t; vec3 out_ = mix(SK[6], SK[7], f.y * .5 + .5) + SK[5] * r * s + pow(1. - abs(dot(f, d)), 3.) * .22 * SK[5] * max(dot(d, sun), 0.) + vec3(1., .66, .34) * min(pool, 1.4) * mix(.06, .80, hour.y);
  lit = m == 5 && !dead ? vec3(mix(mix(.86, 1.18, hour.y), 1.12, in_)) * mix(1., devOff < -.5 ? .85 : devOff < -.1 ? .72 : .07, cut.x) : mix(out_, inside, in_); 
#ifdef DRAWN
  if (m == 1 && devOff < .5) { lit = max(lit * .9, vec3(.70, .69, .66) * mix(.58, 1., max(hour.x, in_)) * gloom * (1. - .35 * cut.x * (1. - in_))); b *= 1. + look.y * (st - .5) * .12; } // writing lies in the same light and paint as what it's on
#else
  if (m == 1 && devOff < .5) lit = max(lit, vec3(.86, .84, .80) * gloom);
#endif
#ifdef DRAWN
  if (m != 1 && m != 5) lit *= mix(vec3(1.), mix(vec3(.91, .96, 1.02), vec3(1.07, 1.01, .92), max(band * (1. - .8 * wx.x * wx.x), in_ * (.52 + .4 * min(pool, 1.)))), look.z) * mix(.92, .93, in_);
#endif
  if (dread.x > 0.) {
#ifdef DRAWN
    float edge = rag;
#else
    float edge = 0.;
#endif
    if (m == 31) lit = vec3(1.); else { if (m == 5 && !dead) lit = devOff < -.5 ? vec3(.95) : mix(lit, vec3(.07 + 1.1 * spark), dread.x); else lit = lit * mix(1., mix(.44, .06, in_), dread.x) + inSun * in_ * dread.x * (1. - hour.w) * smoothstep(.2, .6, hour.x) * (.82 + .36 * pow(1. - abs(dot(f, d)), 2.6)) + vec3(1., .78, .50) * min(lamp_, 1.25) * .8; lit += torch(P, f, edge) + blaze(P, f); }
  } else if (m == 31) lit = vec3(1.); else { lit += blaze(P, f); // the fire in the evening
    if (dread.z > 0.) {
#ifdef DRAWN
      lit += torch(P, f, rag);
#else
      lit += torch(P, f, 0.);
#endif
    } }
  if (pane) {
    // Is one looking in from outside? By day one hardly sees through then
    int ke = 0; for (int i = 0; i < 10; i++) if (i <= count && eye.y >= ys[i] - .04) ke = i; vec2 ue = (vec2(eye.x, -eye.z) - area.xy) * area.zw; vec4 he = texture(plan, vec3(ue, float(ke))); float home = any(lessThan(ue, vec2(0.))) || any(greaterThan(ue, vec2(1.))) ? 0. : smoothstep(.35, .65, he.r) * (1. - smoothstep(.35, .65, he.a)), from = in_ * (1. - home) * (1. - open) * mix(.12, 1., hour.x);
    float e = pow(1. - abs(dot(f, d)), 3.); vec3 sky = air(reflect(d, f)) * mix(1., .5, in_) * (1. - .8 * dread.x * in_), c;
    if (m == 20) { c = mix(b * lit, sky, .35 + .6 * e); a = .15 + .6 * e; c = mix(c, vec3(.05, .10, .12) + sky * .10, from); a = mix(a, max(a, .58), from); }
    else if (m == 21) { c = mix(mix(b, vec3(1.), .35) * lit, sky, .12 + .2 * e) * (.97 + .05 * h2(floor(g * 160.))); a = .97; }
    else if (m == 22) { float x = abs(fract(g.x / .06) - .5) * 2.; c = mix(mix(b, vec3(1.), .25) * lit * (.86 + .26 * x), sky, .15 + .5 * e); a = mix(.48, .80, x * x); }
    else if (m == 23) { vec2 z = abs(fract(g / .16 + vec2(0., .5 * mod(floor(g.x / .16), 2.))) - .5); float x = smoothstep(.30, .22, z.x + z.y); c = mix(mix(b, vec3(1.), .4) * lit, sky, .15 + .4 * e); a = mix(.82, .36, x); }
    else { float x = joint(g.x / 1.05 + .5, .035) * joint(g.y / 1.0 + .5, .035); vec2 z = floor(g / vec2(1.05, 1.)); c = mix(mix(vec3(.10, .13, .15), vec3(.46, .50, .50), in_ - from) * lit, mix(b * (.65 + .2 * h2(z)) * lit, sky * vec3(.36, .74, .76), .30 + .45 * e), x); a = mix(1., mix(mix(.62, .95, hour.x), .20 + .3 * e, in_ - from), x); if (from > 0.) c *= mix(1., .55, from); }
    float edgeFog = clipFar > 1. ? smoothstep(clipFar * .48, clipFar * .94, far) : 0.;
    { float k = max(veil(1. - exp(-far * mist - afar(far)), P, wind.z), edgeFog) * (1. - in_ * (1. - deep.y)); c = mix(c, air(vec3(d.x, max(d.y, 0.) * .5, d.z)), k); a = mix(a, 1., k * wx.y); } O = vec4(c + glow, a * only); if (through > 1.5 && a < .6) discard; return;
  }
  if (grid > 0. && up && abs(P.y - gridY) < .05) { vec2 q = g / grid; float x = 1. - joint(q.x + .5, .012) * joint(q.y + .5, .012), y = 1. - joint(q.x * .2 + .5, .004) * joint(q.y * .2 + .5, .004); b = mix(b, vec3(.05, .16, .20), max(x * .35, y * .5)); }
  if (cov > 0.) lit = paler(lit, cov * (1. - .6 * min(pool, 1.))); vec3 c = b * lit; vec3 fog = air(vec3(d.x, max(d.y, 0.) * .5, d.z));
  if (wet > .01 && f.y > .6 && m != 1 && m != 5 && m != 11) { float ri = wx.z > .02 && far < 16. ? rings(vec2(P.x, -P.z), wind.z) * smoothstep(16., 5., far) : 0., fr = pow(1. - abs(dot(f, d)), 3.); vec3 sky = air(normalize(reflect(d, vec3(0., 1., 0.)) + vec3(0., ri * .5, 0.))) * (.80 + .22 * st_) + vec3(1., .68, .36) * min(pool, 1.4) * .5 * hour.y; c = mix(c, sky, (pud * (.30 + .58 * fr) + (1. - pud) * (1. - leaf) * wet * .20 * fr) * (1. - cov)); c += SK[7] * ri * (.20 + .22 * pud) * (1. - .7 * leaf); }
  float edgeFog = clipFar > 1. ? smoothstep(clipFar * .48, clipFar * .94, far) : 0.;
  c = mix(mix(c, fog, max(veil(1. - exp(-far * mist * (.55 + .9 * exp(-max(P.y, 0.) * .3)) - afar(far)), P, wind.z), edgeFog)), mix(c, vec3(.40, .52, .54) * mix(.5, 1., hour.x) * (1. - .9 * dread.x) * (1. - .85 * cut.x), 1. - exp(-far * .012)), in_ * (1. - open) * (1. - deep.y)); // [deep.y]: they look in from outside, through the same air
  O = vec4(c + glow, a * only); }`,
};
const TIE = 2e-5; // how far apart things that touch are drawn: under 2 mm for each 10 m one is away
class Scene extends Renderer {
  constructor(canvas) {
    super(canvas, {}, LEVEL_GLSL); const gl = this.gl; this.stage3 = this.program(`#version 300 es
layout(location=0) in vec3 p; layout(location=2) in vec3 c; layout(location=4) in float m; uniform mat4 vp; layout(location=3) in vec2 u; uniform float stuff; flat out float M; out vec2 U; void main(){ U = u; M = c.r < 0. && stuff > .5 ? stuff : m; gl_Position = vp * vec4(p, 1.); }`, `#version 300 es
precision mediump float; flat in float M; in vec2 U; uniform sampler2D leafy; void main(){ if (M > 35.5 && M < 36.5) { if (texture(leafy, vec2(fract(U.x), U.y)).a < .4) discard; } else if (M > 14.5 && M < 15.5 || M > 19.5 && M < 24.5) discard; }`);
    this.plan = gl.createTexture(); this.words = new Map(); this.pose = new WeakMap(); this.storeys = []; this.swing = new Map(); this.bigSwing = new Map(); this.swivel = new Map(); this.lifts = new Map(); this.sunAt = [1e9, 0]; this.show = 99; this.time = 0;
    { const m = new Mesh(); m.quad([.5, -.5, 0], [-.5, -.5, 0], [-.5, .5, 0], [.5, .5, 0], [1, 1, 1], 1, [0, 0, 1, 1]); this.quad = this.upload(m); } { const m = new Mesh(); m.quad([.5, -.5, 0], [-.5, -.5, 0], [-.5, .5, 0], [.5, .5, 0], [1, 1, 1], 41, [0, 0, 1, 1]); this.skin = this.upload(m); } { const m = new Mesh(), z = .16; m.flat(-z, -z, z, z, 0, [1, 1, 1], 1, [0, 0, 1, 1]); this.code = this.upload(m); }
    { const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = 148; g.fillStyle = '#fff'; g.fillRect(0, 0, 148, 148); g.fillStyle = '#111'; QR_ROWS.forEach((r, j) => { for (let i = 0; i < 37; i++) if (r >> BigInt(36 - i) & 1n) g.fillRect(i * 4, j * 4, 4, 4); }); this.qr = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.qr); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); }
  }
  shadows() { // once here: the picture they're kept in. They are drawn again whenever something moves.
    const gl = this.gl, wantSz = typeof Gfx !== 'undefined' ? Gfx.shadowSize : (LIGHT ? 2048 : 4096), size = this.size = min(wantSz, gl.getParameter(gl.MAX_TEXTURE_SIZE)), unit = d => { const l = hypot(...d); return d.map(q => q / l); }; this.sun = Sky.now().sun; this.shade = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.shade); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, size, size, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    this.shadeTo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.shadeTo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.shade, 0); gl.drawBuffers([gl.NONE]); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  drop(p) { if (p) { this.gl.deleteVertexArray(p.vao); this.gl.deleteBuffer(p.buf); } }
  /** To the graphics card, keeping the numbers for pointing at things. */
  /** How far the small leaf of the campus gate is turned. */
  gate(o) { return -1.36 * (o.o?.side ? this.swing.get(o.id) ?? 1 : 0); }
  send(a) { const gl = this.gl, vao = gl.createVertexArray(), buf = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, a instanceof Float32Array ? a : new Float32Array(a), gl.STATIC_DRAW); let at = 0; [3, 3, 3, 2, 1].forEach((n, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 48, at); at += n * 4; }); return {vao, buf, n: a.length / 12}; }

  /** The same triangles, those near each other together: then only what is in sight has to be drawn, the nearest first. */
  sorted(a, C = 12) {
    const n = a.length / 36, cells = new Map(), of = new Int32Array(n), out = new Float32Array(a.length); for (let i = 0; i < n; i++) { const j = i * 36, x = floor((a[j] + a[j + 12] + a[j + 24]) / 3 / C), z = floor((a[j + 2] + a[j + 14] + a[j + 26]) / 3 / C), k = x * 4096 + z; let c = cells.get(k); if (!c) cells.set(k, c = {id: cells.size, n: 0, lo: [1e9, 1e9, 1e9], hi: [-1e9, -1e9, -1e9]}); c.n++; of[i] = c.id; for (let v = 0; v < 3; v++) for (let d = 0; d < 3; d++) { const q = a[j + v * 12 + d]; if (q < c.lo[d]) c.lo[d] = q; if (q > c.hi[d]) c.hi[d] = q; } }
    const list = [...cells.values()]; let at = 0; for (const c of list) { c.at = c.put = at; at += c.n; } for (let i = 0; i < n; i++) { const c = list[of[i]], j = i * 36, t = c.put++ * 36; for (let k = 0; k < 36; k++) out[t + k] = a[j + k]; }
    const p = this.send(out); p.cells = list.map(c => ({at: c.at * 3, n: c.n * 3, m: c.lo.map((q, d) => (q + c.hi[d]) / 2), r: hypot(...c.lo.map((q, d) => c.hi[d] - q)) / 2})); return p;
  }
  /** Which of them are in the picture. */
  sight(cells, planes, eye, most = 1e9) { const out = []; for (const c of cells) { const [x, y, z] = c.m; if (planes.some(k => k[0] * x + k[1] * y + k[2] * z + k[3] < -c.r)) continue; c.far = hypot(x - eye[0], y - eye[1], z - eye[2]) - c.r; if (c.far < most) out.push(c); } return out.sort((a, b) => a.far - b.far); }

  /** Another campus, or this one after a change. [only]: just these storeys' walls and floors. */
  load(L, only, light = true) {
    this.L = L; this.ys = floorYs(L); const n = L.floors.length; while (this.storeys.length > n) { const s = this.storeys.pop(); for (const k of ['b', 'glass', 'top']) this.drop(s[k]); }
    for (let f = 0; f < n; f++) if (!only || only.has(f) || !this.storeys[f]) { const s = buildStorey(L, f, this.ys), old = this.storeys[f]; if (old) for (const k of ['b', 'glass', 'top']) this.drop(old[k]); this.storeys[f] = {b: this.sorted(s.b.a), glass: this.send(s.glass.a), top: this.sorted(s.top.a)}; }
    if (light) { this.land(); this.bake(); } this.sunAt = [1e9, 0];
  }
  touch(o) { this.pose.delete(o); this.sunAt = [1e9, 0]; }
  /** The ground all round, and its grass. Made again only when the campus has grown a lot. */
  land() {
    const r = reach(this.L).map((q, i) => (i < 2 ? floor((q - 6) / 20) : Math.ceil((q + 6) / 20)) * 20), key = r.join() + JSON.stringify([this.L.relief || 0, this.L.tilt || 0, this.L.ridge || 0, ditches(this.L).map(d => d.p)]); if (this.landKey === key) return; this.landKey = key; this.drop(this.earth); this.drop(this.grass);
    let seed = 7; const luck = () => (seed = seed * 16807 % 2147483647) / 2147483647, tone = (c, k) => c.map(q => q * (1 + (luck() - .5) * k)), b = new Mesh(), G = 6, X0 = r[0] - 72, V0 = r[1] - 72, nx = Math.ceil((r[2] - r[0] + 144) / G), nv = Math.ceil((r[3] - r[1] + 144) / G);
    const at = (i, j) => { const k = (i * 73 + j * 151) % 97 / 97, q = (i * 37 + j * 89) % 83 / 83, x = X0 + (i + .6 * k) * G, v = V0 + (j + .6 * q) * G, out = max(r[0] - 8 - x, x - r[2] - 8, r[1] - 14 - v, v - r[3] - 8, 0); return [x, -.035 + min(.9, out * out * .0006) * (.4 + k), v]; }, L = this.L, rough = reliefOf(L), dug = ditches(L);
    for (let i = 0; i < nx; i++) for (let j = 0; j < nv; j++) { const p = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)]; if (rough && uneven(L, min(...p.map(q => q[0])), min(...p.map(q => q[2])), max(...p.map(q => q[0])), max(...p.map(q => q[2]))) || dug.some(d => d.box[0] < max(...p.map(q => q[0])) && d.box[2] > min(...p.map(q => q[0])) && d.box[1] < max(...p.map(q => q[2])) && d.box[3] > min(...p.map(q => q[2])))) { for (const t of [[0, 1, 2], [0, 2, 3]]) { const c = tone([.34, .46, .22], .10); for (const s of squares(t.map(k => [p[k][0], p[k][2]])).flatMap(q => undug(L, q))) for (let k = 1; k + 1 < s.length; k++) b.tri(...[s[0], s[k], s[k + 1]].map(q => [q[0], -.035 + bedAt(L, ...q), q[1]]), c, [s[0][0], -99, s[0][1]]); } continue; } for (const t of [[0, 1, 2], [0, 2, 3]]) b.tri(...t.map(k => p[k]), tone([.34, .46, .22], .10), [p[0][0], -99, p[0][2]]); } this.earth = this.sorted(b.a, 36);
    const gs = typeof Gfx !== 'undefined' ? Gfx.grassScale : 1, g = new Mesh(), size = (r[2] - r[0] + 8) * (r[3] - r[1] + 8), n = min(round(24000 * gs), size * .9 * gs); for (let i = 0; i < n; i++) { const x = mix(r[0] - 4, r[2] + 4, luck()), v = mix(r[1] - 4, r[3] + 4, luck()), thick = .5 + .5 * sin(x * .31 + 2 * sin(v * .17)) * cos(v * .27 + x * .11); if (luck() > thick * .75 + .12) continue; const c = tone([.32, .47, .19], .25), H = .14 + .3 * thick * luck(), tip = luck() < .03 ? [.95, .52, .30] : c.map((q, k) => q * 1.35 + [.10, .06, 0][k]); for (let k = 0; k < 3; k++) { const a = luck() * PI, w = .035 + .03 * luck(), ox = (luck() - .5) * .3, ov = (luck() - .5) * .3, y = H * (.7 + .5 * luck()), up = [0, 1, 0], y0 = rough ? landAt(L, x, v) : 0; g.v([x + ox - w * cos(a), y0 - .03, v + ov - w * sin(a)], up, c.map(q => q * .8), 11); g.v([x + ox + w * cos(a), y0 - .03, v + ov + w * sin(a)], up, c.map(q => q * .8), 11); g.v([x + ox, y0 + y, v + ov], up, tip, 11, 0, y * 2.2); } } this.grass = this.sorted(g.a);
  }
  /** Where it's indoors, how the lamps light it, and where no grass grows: one small picture for each storey. */
  bake() {
    const L = this.L, gl = this.gl, r = reach(L, 6), n = L.floors.length + 1, cell = max(.2, max(r[2] - r[0], r[3] - r[1]) / 1200), W = Math.ceil((r[2] - r[0]) / cell), H = Math.ceil((r[3] - r[1]) / cell), px = new Uint8Array(W * H * 4 * n); this.area = [r[0], r[1], 1 / (W * cell), 1 / (H * cell)];
    const paint = (k, ch, p, val, grow = 0) => { const xs = p.map(q => q[0]), vs = p.map(q => q[1]), i0 = max(0, floor((min(...xs) - grow - r[0]) / cell)), i1 = min(W - 1, floor((max(...xs) + grow - r[0]) / cell)), j0 = max(0, floor((min(...vs) - grow - r[1]) / cell)), j1 = min(H - 1, floor((max(...vs) + grow - r[1]) / cell)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) if (inPiece(p, r[0] + (i + .5) * cell, r[1] + (j + .5) * cell)) px[(k * W * H + j * W + i) * 4 + ch] = val; };
    for (const a of L.areas) { const ps = areaPieces(a); if (a.f && !a.sky) for (const p of ps) paint(a.f - 1, 0, p, 255); if (a.roof || a.shade) for (const p of ps) paint(a.f, 0, p, 255); if (!a.f && !['lawn', 'forest'].includes(a.m)) for (const p of ps) paint(0, 2, p, 90); }
    for (const a of L.areas) if (a.f && a.sky) for (const p of areaPieces(a)) paint(a.f - 1, 2, p, 255); // under a terrace: light as outside, but no rain or snow comes there
    // Under a roof but open to the outside, like the recess before a door: whoever stands there still looks in from outside. Doors count as shut
    const far = 5 / cell; for (let f = 0; f < n - 1; f++) { const k = f * W * H, shut = new Uint8Array(W * H), steps = new Uint8Array(W * H), line = []; for (const w of L.walls) { const S = styleOf(w); if (w.f !== f || (w.h || S.h || 3) < 1.9 || w.k === 'fence') continue; const {l, ux, uv} = wallLine(w); for (let t = -.16; t <= l + .16; t += cell * .4) { const i = floor((w.a[0] + ux * t - r[0]) / cell), j = floor((w.a[1] + uv * t - r[1]) / cell); if (i >= 0 && j >= 0 && i < W && j < H) shut[j * W + i] = 1; } }
      const go = (c, d) => { if (px[(k + c) * 4] && !shut[c] && !steps[c] && d <= far) { steps[c] = d; px[(k + c) * 4 + 3] = 255; line.push(c); } }; for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) { const c = j * W + i; if (px[(k + c) * 4] && [c - 1, c + 1, c - W, c + W].some(q => !px[(k + q) * 4] && !shut[q])) go(c, 1); } for (let q = 0; q < line.length; q++) { const c = line[q], d = steps[c] + 1; go(c - 1, d); go(c + 1, d); go(c - W, d); go(c + W, d); } }
    // When the power is gone a few go on: one by every staircase, lift and door outside, and here and there along the corridors
    const few = new Set(), W2 = Math.ceil(W / 2), H2 = Math.ceil(H / 2), sx = new Uint8Array(W2 * H2 * n), CEIL = /^(panel|tube|tubewall|downlight|warm_panel)$/;
    for (const [T, apart] of [[/STAIRCASE|LIFT|FLOOR_TRANSITION|ENTRANCE/, 7], [/CORRIDOR|JUNCTION/, 12]]) for (const p of L.points || []) { if (!T.test(p.type)) continue; let best = null, near = 4.5; for (const o of L.objects) { if (o.f !== p.f || !CEIL.test(o.m) || o.o?.off) continue; const d = hypot(o.x - p.x, o.v - p.v); if (d < near) { near = d; best = o; } } if (best && ![...few].some(o => o.f === best.f && hypot(o.x - best.x, o.v - best.v) < apart)) few.add(best); }
    this.few = few;
    const lamps = L.objects.map(o => { const d = MODELS[o.m]; return d?.light && !o.o?.off ? [o, d.light] : null; }).filter(Boolean);
    for (let f = 0; f < n - 1; f++) { const mine = lamps.filter(([o]) => o.f === f); if (!mine.length) continue; const wall = new Uint8Array(W * H), gaps = openingsOf(L, f);
      for (const w of L.walls) { if (w.f !== f) continue; const S = styleOf(w); if ((w.h || S.h || 3) < 1.9 || isGlass(w.m ?? S.k) || w.k === 'fence') continue; const {l, ux, uv} = wallLine(w), g = gapsIn(L, w, gaps).filter(q => q[2] < .5); for (let t = 0; t <= l; t += cell * .5) if (!g.some(q => t > q[0] && t < q[1])) { const i = floor((w.a[0] + ux * t - r[0]) / cell), j = floor((w.a[1] + uv * t - r[1]) / cell); wall[j * W + i] = 1; } }
      for (const [o, own] of mine) { const d_ = recipe(L, o.m), pow = own * (d_.seen === 'Post' || d_.wide ? 7 : 1); /* outside, from high up, light reaches further */ const R = 4.6 * sqrt(pow), wide_ = d_.on === 'wall' ? .55 : 0 /* the light of a lamp on a wall starts in front of the wall, not in it: from inside it only a bright stripe came out */, ci = (o.x + sin(o.r * RAD) * wide_ - r[0]) / cell, cj = (o.v + cos(o.r * RAD) * wide_ - r[1]) / cell, q = R / cell, k = f * W * H; for (let j = max(0, floor(cj - q)); j <= min(H - 1, cj + q); j++) for (let i = max(0, floor(ci - q)); i <= min(W - 1, ci + q); i++) { const dx = i + .5 - ci, dv = j + .5 - cj, d2 = (dx * dx + dv * dv) * cell * cell; if (d2 > R * R) continue; const m = Math.ceil(hypot(dx, dv)); const cell_ = z => wall[floor(cj + dv * z / m) * W + floor(ci + dx * z / m)]; let free = true, end = m; if (wall[j * W + i]) while (end > 1 && m - end < 7 && cell_(end - 1)) end--; /* light that grazes along a wall reaches it too: else a wall is bright only right in front of the lamp, as a stripe */ for (let z = 1; z < end; z++) if (wall[floor(cj + dv * z / m) * W + floor(ci + dx * z / m)]) { free = false; break; } if (free) { const p = (k + j * W + i) * 4 + 1; px[p] = min(255, px[p] + 170 * exp(-d2 / (3.2 * pow))); if (few.has(o)) { const e = f * W2 * H2 + (j >> 1) * W2 + (i >> 1); sx[e] = max(sx[e], 200 * exp(-d2 / 3.4)); } } } } }
    this.spare ??= gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.spare); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage3D(gl.TEXTURE_2D_ARRAY, 0, gl.R8, W2, H2, n, 0, gl.RED, gl.UNSIGNED_BYTE, sx); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D_ARRAY, k, v);
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.plan); gl.texImage3D(gl.TEXTURE_2D_ARRAY, 0, gl.RGBA8, W, H, n, 0, gl.RGBA, gl.UNSIGNED_BYTE, px); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D_ARRAY, k, v);
  }

  /** Under a floor or a roof. */
  within(x, v, f) { return this.L.areas.some(a => (a.f === f + 1 && a.f > 0 && !a.sky || a.f === f && a.roof) && areaPieces(a).some(p => inPiece(p, x, v))); }
  /** A thing's place and make, worked out once. */
  at(o) {
    let p = this.pose.get(o); if (p && p.ys === this.ys) return p; const L = this.L, d = recipe(L, o.m), e = d && made(L, o); if (!e) return null; const s = d.tall ? [scaleOf(o)[0], 1, scaleOf(o)[2]] : scaleOf(o), y = footOf(L, o, this.ys), r = o.r * RAD;
    if (!e.gpu) { e.gpu = this.send(e.a); for (const k in e.parts) e.parts[k].gpu = this.send(e.parts[k].a); }
    const m = matrixOf(o.x, y, o.v, r, (o.p || 0) * RAD, (o.q || 0) * RAD, s); p = {ys: this.ys, d, e, m, s2: s.map(q => q * q), s, y, r: e.r * max(...s), tint: colour(o.c || d.c), stuff: STUFF[o.k || '']?.[1] || 0}; p.glassy = p.stuff >= 20 && p.stuff <= 24; p.pane = p.glassy ? p.stuff : 20; p.inner = this.within(o.x, o.v, o.f); if (p.glassy && e.see) p.stuff = 0; this.pose.set(o, p); return p;
  }
  /** Words or a picture, as a texture. */
  wording(t, o, d, ratio, off = false) {
    if (t.live) return typeof Cctv === 'undefined' ? {} : Cctv.screen(this, off);
    if (t.bio && typeof Bio !== 'undefined') return Bio.screen(this, o, off);
    if (off && t.glow) {
      const key = 'off_screen';
      let w = this.words.get(key);
      if (!w) {
        const gl = this.gl, c = document.createElement('canvas'); c.width = 16; c.height = 16;
        const g = c.getContext('2d'); g.fillStyle = '#080a0c'; g.fillRect(0, 0, 16, 16);
        w = {tex: gl.createTexture(), ratio: 1, ground: [.03, .035, .04]};
        gl.bindTexture(gl.TEXTURE_2D, w.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
        gl.generateMipmap(gl.TEXTURE_2D);
        for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
        this.words.set(key, w);
      }
      return w;
    }
    if (t.call !== undefined) {
      const st = off ? 'off' : t.st || 'idle', mode = t.call === 0 ? 'up' : t.call >= (t.top ?? 1) ? 'dn' : 'both', ckey = ['call', mode, st].join('|');
      let cw = this.words.get(ckey); if (cw) return cw;
      const gl = this.gl, c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = 128;
      const pal = {
        hover: ['#fff3cc', '#e86c2c', '#14191e'],
        active: ['#f29a34', '#ffe39a', '#1a120a'],
        at: ['#e4d9b5', '#b88b3a', '#1e2428'],
        idle: ['#c6cbd0', '#444b52', '#1e262c'],
        off: ['#2a2e32', '#1b1e22', '#54595e'],
      }[st] || ['#c6cbd0', '#444b52', '#1e262c'];
      const rr = (x, y, w_, h_, rad) => { g.beginPath(); g.moveTo(x + rad, y); g.arcTo(x + w_, y, x + w_, y + h_, rad); g.arcTo(x + w_, y + h_, x, y + h_, rad); g.arcTo(x, y + h_, x, y, rad); g.arcTo(x, y, x + w_, y, rad); g.closePath(); };
      g.fillStyle = '#202429'; g.fillRect(0, 0, 128, 128);
      rr(10, 10, 108, 108, 16); g.fillStyle = pal[0]; g.fill();
      g.lineWidth = 8; g.strokeStyle = pal[1]; g.stroke();
      g.fillStyle = pal[2];
      const tri = (cy, dy) => { g.beginPath(); g.moveTo(64, cy + dy); g.lineTo(40, cy - dy); g.lineTo(88, cy - dy); g.closePath(); g.fill(); };
      if (mode === 'up') tri(64, -22);
      else if (mode === 'dn') tri(64, 22);
      else { tri(44, -14); tri(84, 14); }
      cw = {tex: gl.createTexture(), ratio: 1, ground: colour(pal[0])};
      gl.bindTexture(gl.TEXTURE_2D, cw.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      this.words.set(ckey, cw); return cw;
    }
    if (t.btn !== undefined) {
      const st = off ? 'off' : t.st || 'idle', label = String(t.text ?? ''), bkey = ['btn', label, st].join('|');
      let bw = this.words.get(bkey); if (bw) return bw;
      const gl = this.gl, c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = 128;
      const pal = {
        hover: ['#fff3cc', '#e86c2c', '#14191e'],
        active: ['#f29a34', '#ffe39a', '#1a120a'],
        at: ['#e4d9b5', '#b88b3a', '#1e2428'],
        idle: ['#c6cbd0', '#444b52', '#1e262c'],
        off: ['#2a2e32', '#1b1e22', '#54595e'],
      }[st] || ['#c6cbd0', '#444b52', '#1e262c'];
      const rr = (x, y, w_, h_, rad) => { g.beginPath(); g.moveTo(x + rad, y); g.arcTo(x + w_, y, x + w_, y + h_, rad); g.arcTo(x + w_, y + h_, x, y + h_, rad); g.arcTo(x, y + h_, x, y, rad); g.arcTo(x, y, x + w_, y, rad); g.closePath(); };
      g.fillStyle = '#202429'; g.fillRect(0, 0, 128, 128);
      rr(10, 10, 108, 108, 16); g.fillStyle = pal[0]; g.fill();
      g.lineWidth = 8; g.strokeStyle = pal[1]; g.stroke();
      g.fillStyle = st === 'off' ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.28)'; g.fillRect(22, 18, 84, 12);
      g.fillStyle = pal[2]; g.font = '800 66px Arial, Helvetica, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(label, 64, 68);
      bw = {tex: gl.createTexture(), ratio: 1, ground: colour(pal[0])};
      gl.bindTexture(gl.TEXTURE_2D, bw.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      this.words.set(bkey, bw); return bw;
    }
    if (t.paint) { const key = 'paint ' + t.paint; let w = this.words.get(key); if (!w) { const gl = this.gl, c = document.createElement('canvas'), W = c.width = t.wide || (ratio > 1 ? 768 : 512), H = c.height = round(W / ratio); Pictures[t.paint](c.getContext('2d'), W, H); w = {tex: gl.createTexture(), ratio, ground: [.9, .88, .82]}; gl.bindTexture(gl.TEXTURE_2D, w.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); const x = gl.getExtension('EXT_texture_filter_anisotropic'); if (x) gl.texParameteri(gl.TEXTURE_2D, x.TEXTURE_MAX_ANISOTROPY_EXT, 8); this.words.set(key, w); } return w; } // pictures.js
    const img = t.img ?? (d.image ? o.img : null), plain = t.text ?? (t.line === undefined ? o.t ?? d.text ?? '' : (o.t ?? d.text).split('\n')[t.line] ?? ''), text = this.twist ? this.twist(plain) : plain, arrow = t.arrow ?? o.o?.arrow, ground = t.ground ?? hex(o.c || d.c), light = colour(ground).reduce((a, q, i) => a + q * [.3, .59, .11][i], 0) > .56, ink = t.ink || (o.ink ?? (!o.c && d.ink)) || (light ? '#1b2a30' : '#ffffff'), key = [text, arrow, ground, ink, t.fit ? 'fit' : ratio.toFixed(2), t.bare, t.plain, img, t.mirror, t.raised, t.graffiti, t.etched].join('|');
    let w = this.words.get(key); if (w) return w; if (!text && !img && !t.always && !d.image && (!arrow || t.line !== undefined)) { this.words.set(key, w = {}); return w; }
    const gl = this.gl, c = document.createElement('canvas'), g = c.getContext('2d');
    const put = () => { gl.bindTexture(gl.TEXTURE_2D, w.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); const x = gl.getExtension('EXT_texture_filter_anisotropic'); if (x) gl.texParameteri(gl.TEXTURE_2D, x.TEXTURE_MAX_ANISOTROPY_EXT, 8); };
    if (t.graffiti && text) { // weathered hand-painted brush lettering directly on the wall
      const raw = String(text), gL = raw.trimStart().startsWith('←'), gR = raw.trimEnd().endsWith('→'), gT = raw.trimEnd().endsWith('⤙') /* the feathers of the arrow the word stands in */, core = raw.replace(/^←\s*|\s*[→⤙]$/g, '').trim();
      const H = 192, px = H * .62, font = `800 ${px}px "Arial Narrow", Arial, sans-serif`; g.font = font;
      const chars = [...core], widths = chars.map(ch => g.measureText(ch).width + px * .10), leftM = gL ? H * .68 : H * .2, rightM = gR || gT ? H * .95 : H * .2;
      const W = c.width = min(2048, max(64, round(leftM + widths.reduce((a, b) => a + b, 0) + rightM))); c.height = H;
      let seed = 2166136261; for (let i = 0; i < raw.length; i++) seed = Math.imul(seed ^ raw.charCodeAt(i), 16777619) >>> 0;
      const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
      g.font = font; g.fillStyle = ground; g.strokeStyle = ground; g.lineCap = 'round'; g.lineJoin = 'round'; g.textAlign = 'center'; g.textBaseline = 'middle';
      const midY = H * .52;
      let cx = leftM;
      for (let i = 0; i < chars.length; i++) {
        const ch = chars[i], cw = widths[i], jy = (rnd() - .5) * H * .055, tilt = (rnd() - .5) * .075;
        g.save(); g.translate(cx + cw / 2, midY + jy); g.rotate(tilt);
        g.lineWidth = H * .018; g.globalAlpha = .95; g.strokeText(ch, 0, 0); g.fillText(ch, 0, 0);
        g.globalAlpha = .65; g.fillText(ch, (rnd() - .5) * 3.5, (rnd() - .5) * 3.0);
        g.restore(); cx += cw;
      }
      if (gL) { // bold hand-painted left arrowhead with short tail
        const x1 = leftM - H * .14, x0 = x1 - H * .44, y = midY + (rnd() - .5) * 4;
        g.globalAlpha = .94; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y - H * .17); g.lineTo(x1 - H * .10, y - H * .02); g.lineTo(x1 + H * .02, y - H * .015); g.lineTo(x1 + H * .02, y + H * .035); g.lineTo(x1 - H * .10, y + H * .04); g.lineTo(x1 - H * .02, y + H * .18); g.closePath(); g.fill();
        g.lineWidth = H * .02; g.stroke();
      }
      if (gT) { // the end of an arrow: a short shaft and two feathers
        const x0 = cx + H * .10, x1 = W - H * .16, y = midY; g.globalAlpha = .94; g.lineWidth = H * .06; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1 - H * .1, y); g.stroke();
        g.lineWidth = H * .018; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x1 - H * .30, y); g.lineTo(x1 - H * .12, y + s * H * .15); g.lineTo(x1, y + s * H * .15); g.lineTo(x1 - H * .13, y); g.closePath(); g.fill(); g.stroke(); }
      }
      if (gR) { // slightly uneven brush shaft and rough right arrowhead
        const x0 = cx + H * .10, x1 = W - H * .14, hx = x1 - H * .28, y = midY + (rnd() - .5) * 4;
        g.globalAlpha = .94; g.lineWidth = H * .068; g.beginPath(); g.moveTo(x0, y + 2); g.quadraticCurveTo((x0 + hx) / 2, y - 3, hx + 4, y + 1); g.stroke();
        g.beginPath(); g.moveTo(x1, y); g.lineTo(hx, y - H * .15); g.lineTo(hx + H * .05, y + H * .01); g.lineTo(hx - H * .02, y + H * .16); g.closePath(); g.fill();
        g.lineWidth = H * .018; g.stroke();
      }
      g.globalCompositeOperation = 'destination-out';
      for (let i = 0; i < round(W * .16); i++) { const rx = rnd() * W, ry = rnd() * H; g.globalAlpha = .12 + rnd() * .28; g.fillRect(rx, ry, 1 + rnd() * 2.4, 1 + rnd() * 4.5); }
      g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
      w = {tex: gl.createTexture(), ratio: W / H, ground: colour(ground)}; put(); this.words.set(key, w); return w;
    }
    if (text.includes?.('\uE000')) turned(g); const lines = String(text).split('\n'), face = t.plain ? '"Arial Narrow", Arial, sans-serif' : t.raised ? 'Arial, Helvetica, sans-serif' : FONT, heavy = t.raised ? 800 : 600, caps = t.raised && text === String(text).toUpperCase(); let H = lines.length > 2 ? 320 : lines.length > 1 ? 224 : 128;
    const size = caps ? .95 : .62; if (t.fit) { if (t.raised) g.letterSpacing = `${H * size * .09 | 0}px`; g.font = `${heavy} ${H * size / lines.length}px ${face}`; ratio = max(...lines.map(l => g.measureText(l).width)) / H + .5; } if (ratio > 12) H = min(H, 1800 / ratio); if (ratio < 1) H = 420; c.width = min(2048, max(16, H * ratio)) | 0; c.height = H | 0; const W = c.width; H = c.height; if (t.raised) g.letterSpacing = `${H * size * .09 | 0}px`;
    if (!t.bare) { if (t.etched) { const sheen = g.createLinearGradient(0, 0, W, H); sheen.addColorStop(0, '#ece9e1'); sheen.addColorStop(.5, ground); sheen.addColorStop(1, '#cfc9bd'); g.fillStyle = sheen; g.fillRect(0, 0, W, H); const p = max(3, round(H * .035)); g.strokeStyle = 'rgba(42,38,32,0.42)'; g.lineWidth = max(2, round(H * .022)); g.strokeRect(p, p, W - p * 2, H - p * 2); } else { g.fillStyle = ground; g.fillRect(0, 0, W, H); } } g.fillStyle = t.bare ? ground : ink; g.strokeStyle = g.fillStyle; g.textAlign = 'center'; g.textBaseline = 'middle';
    let x0 = 0, x1 = W; const dir = {left: PI, right: 0, up: -PI / 2, back: PI / 2}[arrow]; if (dir !== undefined) { const a = min(H * .8, W * .3), left = arrow !== 'right' !== !!t.mirror, m = left ? a * .62 : W - a * .62; g.save(); g.translate(m, H / 2); g.rotate(t.mirror && (arrow === 'left' || arrow === 'right') ? PI - dir : dir); g.lineWidth = a * .11; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(-a * .3, 0); g.lineTo(a * .3, 0); g.moveTo(a * .06, -a * .24); g.lineTo(a * .3, 0); g.lineTo(a * .06, a * .24); g.stroke(); g.restore(); left ? x0 = a : x1 = W - a; }
    if (text) { // as large as fits, over as many lines as it needs
      const wide = (x1 - x0) * .93, wrap = px => { g.font = `${t.plain ? 700 : 600} ${px}px ${face}`; return lines.flatMap(l => { const out = []; let s = ''; for (const q of l.split(' ')) { if (s && g.measureText(`${s} ${q}`).width > wide) { out.push(s); s = q; } else s = s ? `${s} ${q}` : q; } out.push(s); return out; }); }; let px = H * .74 / (lines.length > 1 ? lines.length * 1.05 : 1), ls = t.fit ? (g.font = `${heavy} ${px * size / .74}px ${face}`, lines) : wrap(px); if (t.fit) px *= size / .74; else for (let i = 0; i < 40 && (ls.length * px * 1.12 > H * .92 || max(...ls.map(l => g.measureText(l).width)) > wide); i++) { px *= .92; ls = wrap(px); }
      if (t.raised) { // letters of metal: an inked edge, lighter towards the sky
        const c3 = colour(ground), tone = k => hex(c3.map(q => cl(q * k))), light_ = g.createLinearGradient(0, H * .12, 0, H * .88); light_.addColorStop(0, tone(1.16)); light_.addColorStop(.5, tone(1)); light_.addColorStop(.56, tone(.84)); light_.addColorStop(1, tone(.95)); g.fillStyle = light_; g.strokeStyle = '#1d1b24'; g.lineWidth = H * .075; g.lineJoin = 'round';
        ls.forEach((l, i) => g.strokeText(l, (x0 + x1) / 2, H / 2 + (i - (ls.length - 1) / 2) * px * 1.12 + px * .06, wide)); }
      ls.forEach((l, i) => g.fillText(l, (x0 + x1) / 2, H / 2 + (i - (ls.length - 1) / 2) * px * 1.12 + px * .06, wide)); }
    w = {tex: gl.createTexture(), ratio: W / H, ground: colour(ground)}; put(); const src = img && this.L.files[img]; if (src) { const i = new Image(); i.onload = () => { const s = max(W / i.width, H / i.height); g.drawImage(i, (W - i.width * s) / 2, (H - i.height * s) / 2, i.width * s, i.height * s); put(); }; i.src = src; } else if (d.image) { g.fillStyle = '#d9cfba'; g.fillRect(0, 0, W, H); g.fillStyle = '#5d6f72'; g.font = `600 ${H * .1}px ${FONT}`; g.fillText('Your picture', W / 2, H / 2); put(); }
    this.words.set(key, w); return w;
  }
  forget() { for (const w of this.words.values()) if (w.tex) this.gl.deleteTexture(w.tex); this.words.clear(); }

  /** A small picture of one model, on the canvas's lower left corner. */
  portrait(L, o, w, h, back) {
    const keep = [this.L, this.ys, this.storeys, this.light, this.sunAt, this.area, this.sunShow]; this.L = {...L, floors: [{name: '', h: 3.2}, {name: '', h: 3.2}], walls: [], areas: [], points: [], objects: [o]}; this.ys = [0, 3.2, 6.4]; this.storeys = []; this.light = new Float32Array([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 5, 5, 5, 1]); this.area = [1e6, 1e6, 1, 1]; this.pose.delete(o);
    const q = this.at(o), b = q.e.box, s = q.s, mid = [(b[0] + b[3]) / 2 * s[0], (b[1] + b[4]) / 2 * s[1], (b[2] + b[5]) / 2 * s[2]], size = max(.12, hypot((b[3] - b[0]) * s[0], (b[4] - b[1]) * s[1], (b[5] - b[2]) * s[2]) / 2), yaw = PI + .6, pitch = q.d.on === 'ceiling' ? -.35 : .38, d = size / Math.tan(15 * RAD) * 1.02, y = q.y + mid[1], cam = Renderer.camera(mid[0] - sin(yaw) * cos(pitch) * d, y + sin(pitch) * d, mid[2] - cos(yaw) * cos(pitch) * d, yaw, pitch, 30 * RAD, w / h, 0, 0, d * .05, d * 4);
    cam.look = [0, 0]; this.sunAt = [0, 0]; this.sunShow = 99; this.draw(cam, w, h, {bare: back, mist: 0}); [this.L, this.ys, this.storeys, this.light, this.sunAt, this.area, this.sunShow] = keep; this.pose.delete(o);
  }
  /** Everything that throws a shadow, seen from the sun, around where one is. */
  shine(x, v, S = 62, hide) {
    const gl = this.gl, L = this.sun, r = (d => { const l = hypot(...d); return d.map(q => q / l); })([L[2], 0, -L[0]]), u = [L[1] * r[2] - L[2] * r[1], L[2] * r[0] - L[0] * r[2], L[0] * r[1] - L[1] * r[0]], c = [x, 0, -v], D = 130, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    this.light = new Float32Array([r[0] / S, u[0] / S, -L[0] / D, 0, r[1] / S, u[1] / S, -L[1] / D, 0, r[2] / S, u[2] / S, -L[2] / D, 0, -dot(r, c) / S, -dot(u, c) / S, dot(L, c) / D, 1]);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.shadeTo); gl.viewport(0, 0, this.size, this.size); gl.disable(gl.SCISSOR_TEST); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT); const {p, u: U} = this.stage3; gl.useProgram(p); Leaves.bind(gl, U.leafy);
    const go = (m, q, stuff = 0) => { if (!q?.n) return; gl.uniformMatrix4fv(U.vp, false, m ? times(this.light, m) : this.light); gl.uniform1f(U.stuff, stuff); gl.bindVertexArray(q.vao); gl.drawArrays(gl.TRIANGLES, 0, q.n); };
    this.storeys.forEach((s, f) => { if (f > this.show) return; go(null, s.b); if (f < this.show || this.show > 50) go(null, s.top); });
    for (const o of this.L.objects) { if (o.f > this.show || o.hidden || hide?.(o)) continue; const q = this.at(o); if (!q || q.r < (LIGHT ? .6 : .25) || q.inner && !q.d.tall && q.d.on !== 'opening' || hypot(o.x - x, o.v - v) > S * 1.5 || q.d.walks) continue; go(q.m, q.e.gpu, q.stuff); if (q.e.parts.swivel) go(times(q.m, matrixOf(...q.e.parts.swivel.at, this.swivel?.get(o.id) ?? 0)), q.e.parts.swivel.gpu); if (q.d.door && !isGlass(o.k)) for (const k of ['leaf', 'leaf2']) { const z = q.e.parts[k]; if (z) go(times(q.m, matrixOf(...z.at, 0)), z.gpu); } if (q.d.gate) go(times(q.m, matrixOf(...q.e.parts.leaf.at, this.gate(o))), q.e.parts.leaf.gpu); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); this.sunAt = [x, v];
  }
  /** [upTo]: the highest storey shown; [cut]: walls only so high; [open]: seen from above, without a roof. */
  draw(cam, w, h, {people, dots, mist = .012, wind = [.8, -.3, 0], upTo = 99, cut = 99, open = false, lift = 0, sel, ghost, codes = true, skip, grid = 0, bare, hide, day, over, noInk = false, maxDist = 0} = {}) {
    const dcfg = typeof Gfx !== 'undefined' ? Gfx.distCfg() : {far: 260, obj: 240, cell: 260, grass: 45, sign: 90, shadowS: 62};
    const cellMax = open ? 1e9 : (maxDist || dcfg.cell), objMax = open ? 1e9 : (maxDist || dcfg.obj), grassMax = open ? 45 : min(dcfg.grass, maxDist || dcfg.grass), signMax = open ? 90 : min(dcfg.sign, maxDist || dcfg.sign), shadowS = cam.look ? 80 : dcfg.shadowS;
    const gl = this.gl, {p: prog, u} = this.lit, L = this.L, sky = Sky.now(day || !!bare || undefined), deep = Weather.deep(mist, sky.mist); mist = mist * sky.mist + (sky.wx ? Weather.haze(mist) : 0); if (!bare && this.moved(sky)) { this.sun = sky.sun; this.sunAt = [1e9, 0]; } this.show = upTo; { const x = cam.look?.[0] ?? cam.x, v = cam.look?.[1] ?? cam.v, hasHide = !!hide; if (hypot(this.sunAt[0] - x, this.sunAt[1] - v) > 18 || this.sunShow !== upTo || this.sunHasHide !== hasHide || this.sunS !== shadowS) { this.sunShow = upTo; this.sunHasHide = hasHide; this.sunS = shadowS; this.shine(round(x / 6) * 6, round(v / 6) * 6, shadowS, hide); } }
    if (lift) { const m = cam.vp, vp = m.slice(); for (let i = 0; i < 4; i++) vp[12 + i] = m[12 + i] - m[4 + i] * lift; cam = {...cam, vp, eye: [cam.eye[0], cam.eye[1] + lift, cam.eye[2]]}; } this.cam = cam;
    const ink = !bare && !noInk && this.ink?.ok && this.ink; if (ink) ink.begin(w, h);
    gl.viewport(0, 0, w, h); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, w, h); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
    if (bare) { gl.clearColor(...bare, 1); gl.clear(gl.COLOR_BUFFER_BIT); } else { const d = this.dome; gl.useProgram(d.p); Sky.give(gl, d.u, sky, false, this.time); gl.uniform2fv(d.u.deep, deep); gl.uniform3fv(d.u.f, cam.f); gl.uniform3fv(d.u.r, cam.r); gl.uniform3fv(d.u.u, cam.u); gl.uniform4f(d.u.lens, cam.t, cam.aspect, cam.ox, cam.oy); gl.bindVertexArray(this.empty); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    ink && ink.shapes(true); gl.enable(gl.DEPTH_TEST); gl.useProgram(prog); if (LOOK) gl.uniform3f(u.look, LOOK.bands, LOOK.stroke, LOOK.cool); const ys = [...this.ys, ...Array(10).fill(1e6)].slice(0, 10), topY = upTo < L.floors.length ? this.ys[upTo] + min(cut, L.floors[upTo].h - (open ? SLAB + .02 : -.01)) : 1e6, roofY = upTo < L.floors.length && open ? this.ys[upTo + 1] - SLAB + .19 : 1e6;
    gl.uniformMatrix4fv(u.vp, false, cam.vp); gl.uniformMatrix4fv(u.light, false, this.light); gl.uniform3fv(u.eye, cam.eye); Sky.give(gl, u, sky); gl.uniform1f(u.mist, mist); gl.uniform2fv(u.deep, deep); gl.uniform1f(u.only, 1); gl.uniform3fv(u.wind, wind); gl.uniform4fv(u.area, this.area); gl.uniform1fv(u.ys, ys); gl.uniform1i(u.count, L.floors.length); gl.uniform1f(u.open, open ? 1 : 0); gl.uniform1f(u.night, this.time * 1.4); gl.uniform1f(u.facet, 0); gl.uniform1f(u.cap, 0); gl.uniform1f(u.through, 0); gl.uniform3f(u.glow, 0, 0, 0); gl.uniform4f(u.paint, 0, 0, 0, 0); gl.uniform1f(u.pane, 20); gl.uniform1f(u.tie, this.tie ?? TIE); gl.uniform1f(u.stuff, 0); gl.uniform3f(u.tint, .7, .7, .7); if (u.devOff) gl.uniform1f(u.devOff, 0); if (u.clipFar) gl.uniform1f(u.clipFar, open || bare ? 0 : (maxDist || dcfg.far));
    const pwrOff = !bare && !day && typeof Sky !== 'undefined' && Sky.powerOff();
    gl.activeTexture(gl.TEXTURE5); gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.spare); gl.uniform1i(u.spare, 5); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.plan); gl.uniform1i(u.plan, 2); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.shade); gl.uniform1i(u.shade, 1); Leaves.bind(gl, u.leafy); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.sheet); gl.uniform1i(u.sheet, 0);
    const m = cam.vp, planes = [[1, 0], [-1, 0], [1, 1], [-1, 1]].map(([k, r]) => { const q = [0, 1, 2, 3].map(j => m[j * 4 + 3] + k * m[j * 4 + r]), l = hypot(q[0], q[1], q[2]); return q.map(z => z / l); });
    const still = (p, most) => { if (!p?.n) return; gl.uniformMatrix4fv(u.model, false, ONE); gl.uniform3f(u.stretch, 1, 1, 1); gl.bindVertexArray(p.vao); if (p.cells) for (const c of this.sight(p.cells, planes, cam.eye, most)) gl.drawArrays(gl.TRIANGLES, c.at, c.n); else gl.drawArrays(gl.TRIANGLES, 0, p.n); }, part = (q, m, s2) => { if (!q?.n) return; gl.uniformMatrix4fv(u.model, false, m); gl.uniform3fv(u.stretch, s2); gl.bindVertexArray(q.vao); gl.drawArrays(gl.TRIANGLES, 0, q.n); };
    gl.uniform1f(u.grid, grid); gl.uniform1f(u.gridY, this.ys[min(upTo, L.floors.length - 1)] - (upTo ? 0 : .02)); gl.uniform1f(u.clip, 1e6); if (!bare) { still(this.earth, cellMax); still(this.grass, grassMax); }
    for (let f = 0; f < this.storeys.length && f <= upTo; f++) { gl.uniform1f(u.clip, f === upTo ? topY : 1e6); gl.uniform1f(u.cap, f === upTo && open ? 1 : 0); still(this.storeys[f].b, cellMax); if (f < upTo) still(this.storeys[f].top, cellMax); } gl.uniform1f(u.cap, 0);
    // Things: only those in the picture and large enough to be seen
    const seen = [], less = LIGHT && !open ? 2 : 1;
    let storey = 0; while (storey + 1 < this.ys.length - 1 && cam.eye[1] > this.ys[storey + 1] + .3) storey++; const inside = !open && !bare && this.within(cam.eye[0], -cam.eye[2], storey); // what stands indoors is mostly hidden from outside and from other storeys
    const list = ghost ? [...L.objects, ...ghost] : L.objects; for (const o of list) { if (o.f > upTo || o === skip || o.hidden || hide?.(o)) continue; const q = this.at(o); if (!q || q.d.walks && people || q.d.plan && !open && !bare) continue; const x = o.x, y = q.y, z = -o.v; if (planes.some(k => k[0] * x + k[1] * y + k[2] * z + k[3] < -q.r)) continue; const far = hypot(x - cam.eye[0], y - cam.eye[1], z - cam.eye[2]); if (!open && far - q.r > objMax) continue; if (!open && !(inside && o.f === storey && far <= 6.5) && q.r / far < (!q.inner || bare || q.d.tall || q.d.on === 'opening' ? .0035 : inside && o.f === storey ? .012 : .035) * less) continue; q.far = far; seen.push([o, q]); } if (LIGHT) seen.sort((a, b) => a[1].far - b[1].far);
    const swung = (o, q, k) => { const at = q.e.parts[k].at, name = k.split('.')[0]; let t; if (name === 'spin') { const a = o.o?.off ? .4 : (this.fans ?? this.time) * (at[3] ? 14 : 7); t = at[3] ? matrixOf(at[0], at[1], at[2], 0, 0, a) : matrixOf(at[0], at[1], at[2], a); } else if (name === 'swivel') { t = matrixOf(at[0], at[1], at[2], this.swivel?.get(o.id) ?? 0); } else if (name === 'glass_curtain') { const sway = (typeof Haunt !== 'undefined' && Haunt.calm) ? 0 : (typeof Coffee !== 'undefined' && Coffee.curtainSway ? Coffee.curtainSway(o, this.time) : sin(this.time * 1.15) * .045 + .018 * sin(this.time * 2.3)); t = matrixOf(at[0], at[1], at[2], 0, sway, 0); } else if (name === 'lid' && o.m === 'toilet') { const a = typeof Wash !== 'undefined' && Wash.lidAngle ? Wash.lidAngle(o) : 0; t = matrixOf(at[0], at[1], at[2], 0, -a, 0); } else if (name === 'lever' && o.m === 'toilet') { const a = typeof Wash !== 'undefined' && Wash.flushAnim ? Wash.flushAnim(o) : 0; t = matrixOf(at[0], at[1], at[2], 0, a * .55, 0); } else if (name === 'btn' && o.m === 'urinal') { const a = typeof Wash !== 'undefined' && Wash.flushAnim ? Wash.flushAnim(o) : 0; t = matrixOf(at[0], at[1], at[2] - a * .014, 0, 0, 0); } else if (q.d.stall && name === 'leaf') { const g = this.swing.get(o.id) ?? (o.o?.open ? 1 : 0); t = g > 2 ? matrixOf(0, -99, 0, 0) /* she has torn it out */ : matrixOf(at[0], at[1], at[2], g * 1.25); } else if (q.d.door && (name === 'leaf' || name === 'leaf2')) { const w = o.o?.way, g = sel?.has(o) && !o.o?.locked ? .85 : this.swing.get(o.id) ?? (o.o?.open ? 1 : 0), a = g * 1.45 * (w === 'back' ? -1 : w === 'front' ? 1 : this.side?.(o.id) ?? 1), over = name === 'leaf' && !q.e.parts.leaf2 && o.o?.hinge; if (w === 'slide') t = matrixOf(at[0] + (name === 'leaf' ? 1 : -1) * (over ? 1 : -1) * g * abs(at[0]) * (q.e.parts.leaf2 ? .94 : 1.9), at[1], at[2] + (g ? .15 : 0), 0); else t = over ? matrixOf(-at[0], at[1], at[2], PI + a) : matrixOf(at[0], at[1], at[2], name === 'leaf' ? -a : a); } else if (q.d.gate && (name === 'bigL' || name === 'bigR')) { const g = this.bigSwing?.get(o.id) ?? (o.o?.closed ? 0 : 1); t = matrixOf(at[0], at[1], at[2], (name === 'bigL' ? 1.42 : -1.42) * g); } else t = matrixOf(at[0], at[1], at[2], q.d.gate ? this.gate(o) : 0); return times(q.m, t); };
    const mp = pwrOff && typeof Lore !== 'undefined' && Lore.mine;
    const mineKey = mp ? `${mp[0]},${mp[1]}` : '';
    if (mp && (this.minePcL_ !== L || this.minePcKey_ !== mineKey)) {
      this.minePcL_ = L; this.minePcKey_ = mineKey;
      this.minePc_ = L.objects.filter(x => x.m === 'computer' && !x.f).sort((a, b) => hypot(a.x - mp[0], a.v - mp[1]) - hypot(b.x - mp[0], b.v - mp[1]))[0] || null;
    }
    const own = (o, q) => { gl.uniform3fv(u.tint, q.tint); gl.uniform1f(u.stuff, q.stuff); gl.uniform1f(u.pane, q.pane); if (u.devOff) gl.uniform1f(u.devOff, pwrOff && DEV_MODELS.has(o.m) ? (mp && o === this.minePc_ ? -1 : 1) : pwrOff && this.few?.has(o) ? -.3 : 0); const s = sel?.has(o); gl.uniform3f(u.glow, s ? .10 : 0, s ? .05 : 0, 0); gl.uniform1f(u.clip, o.f < upTo ? 1e6 : q.d.tall || q.d.on === 'opening' ? (cut < 9 && (q.d.on === 'opening' || q.d.lift || /pillar/.test(q.d.id)) ? topY : roofY) : 1e6); };
    const lifts = (o, q, see) => { const t = this.lifts.get(o.id), base = q.y, y = (t?.y ?? base) - base; if (!see) part(q.e.parts.cabin.gpu, times(q.m, matrixOf(0, y, 0, 0)), q.s2); if (see) return; for (let f = o.f; f <= topOf(L, o) && f <= upTo; f++) { const k = f === o.f ? 0 : this.ys[f] - base, d = t && abs(t.y - base - k) < .05 ? sm(t.open) * .46 : 0; gl.uniform1f(u.clip, f === upTo && open ? topY : 1e6); part(q.e.parts.leaf.gpu, times(q.m, matrixOf(-d, k, 0, 0)), q.s2); part(q.e.parts.leaf2.gpu, times(q.m, matrixOf(d, k, 0, 0)), q.s2); } };
    for (const [o, q] of seen) { own(o, q); part(q.e.gpu, q.m, q.s2); if (q.d.lift) { lifts(o, q); continue; } for (const k in q.e.parts) if (!/glass/.test(k)) part(q.e.parts[k].gpu, swung(o, q, k), q.s2); }
    gl.uniform1f(u.clip, 1e6); gl.uniform1f(u.stuff, 0); gl.uniform3f(u.glow, 0, 0, 0);
    for (const [o, q] of seen) if (q.e.tags.length && q.far < signMax) for (const t of q.e.tags) { const lt = q.d.lift ? this.lifts?.get(o.id) : null; if (q.d.lift && (t.btn !== undefined ? cut < 9 && lt && lt.y + t.y * q.s[1] > topY : o.f + t.of > upTo || cut < 9 && o.f === upTo && q.y + t.y * q.s[1] > topY) || !q.d.lift && cut < 9 && o.f === upTo && q.d.on === 'opening' && q.y + t.y * q.s[1] > topY) continue; const s = q.s; let txt = t, litBtn = false; if (q.d.lift && t.btn !== undefined) { const st = pwrOff ? 'off' : lt?.to === t.btn ? 'active' : lt?.hover === t.btn ? 'hover' : lt && lt.to === null && abs((lt.ys[t.btn] ?? -99) - lt.y) < .05 ? 'at' : 'idle'; litBtn = !pwrOff && (st === 'hover' || st === 'active' || st === 'at'); txt = {...t, text: String(o.f + t.btn || 'G'), st}; } else if (q.d.lift && t.call !== undefined) { const isCalled = lt && (lt.called === t.call || lt.to === t.call), isHere = lt && lt.to === null && abs((lt.ys[t.call] ?? -99) - lt.y) < .05 && lt.open > .15, st = pwrOff ? 'off' : isCalled ? 'active' : lt?.callHover === t.call ? 'hover' : isHere ? 'at' : 'idle'; litBtn = !pwrOff && (st === 'hover' || st === 'active' || st === 'at'); txt = {...t, st}; } else if (q.d.lift) { let at = t.of || 0, arrow; if (lt?.ys?.length) { let bd = 1e9; for (let i = 0; i < lt.ys.length; i++) { const d = abs(lt.ys[i] - lt.y); if (d < bd) { bd = d; at = i; } } if (lt.to !== null && lt.ys[lt.to] !== undefined) arrow = lt.ys[lt.to] > lt.y + .02 ? 'up' : lt.ys[lt.to] < lt.y - .02 ? 'back' : undefined; } txt = {...t, text: String(o.f + at || 'G'), ...(arrow ? {arrow} : {})}; } const y = q.d.lift && t.btn !== undefined ? {...t, y: t.y + (lt ? lt.y - q.y : 0)} : t, scrOff = pwrOff && (t.live || t.bio || t.glow || t.btn !== undefined || t.call !== undefined), wd = this.wording(txt, o, q.d, t.btn !== undefined || t.call !== undefined ? 1 : t.w * s[0] / (t.h * s[1]), scrOff); if (!wd.tex) continue; const hh = t.h, ww = t.fit ? min(t.w, hh * s[1] * wd.ratio / s[0]) : t.w, k = (t.v < 0 ? -1 : 1);
      if (u.devOff) gl.uniform1f(u.devOff, scrOff ? 1 : 0);
      const baseM = t.part && q.e.parts[t.part] ? swung(o, q, t.part) : q.m;
      if (t.thick) { gl.uniform4f(u.paint, ...wd.ground.map(z => z * .7), 1); part(this.block, times(baseM, times(matrixOf(y.x, y.y - hh / 2 - .012, y.v - .012 * cos(t.r || 0), t.r || 0, t.p || 0), matrixOf(0, 0, 0, 0, 0, 0, [ww + .024, hh + .024, .02]))), q.s2); gl.uniform4f(u.paint, 0, 0, 0, 0); }
      gl.bindTexture(gl.TEXTURE_2D, wd.tex); if (t.raised) for (let k = q.far < 40 ? 6 : 2, i = 1; i <= k; i++) part(this.quad, times(baseM, matrixOf(y.x, y.y, y.v - t.raised * i / k * cos(t.r || 0), t.r || 0, t.p || 0, 0, [ww, hh, 1])), [1, 1, 1]);
      if ((t.live || t.bio || litBtn) && !scrOff) gl.uniform3f(u.glow, -1, 0, 0); /* it shines by itself */ part(t.skin ? this.skin : this.quad /* a wall's own face is lit like the wall */, times(baseM, matrixOf(y.x, y.y, y.v, t.r || 0, t.p || 0, 0, [ww, hh, 1])), [1, 1, 1]); if ((t.live || t.bio || litBtn) && !scrOff) gl.uniform3f(u.glow, 0, 0, 0); }
    if (u.devOff) gl.uniform1f(u.devOff, 0);
    gl.bindTexture(gl.TEXTURE_2D, this.sheet); if (codes && this.qr) { gl.bindTexture(gl.TEXTURE_2D, this.qr); for (const p of L.points) if (p.code && p.f <= upTo) part(this.code, matrixOf(p.code[0], this.ys[p.f] + .014 + upAt(L, p.f, ...p.code), p.code[1], 0), [1, 1, 1]); gl.bindTexture(gl.TEXTURE_2D, this.sheet); }
    if (people) { gl.uniform2f(u.snow, 0, 0); gl.uniform1f(u.facet, LOOK ? 0 : 1); people(this); gl.uniform1f(u.facet, 0); gl.uniform4f(u.paint, 0, 0, 0, 0); }
    // What's see-through comes last, from the back to the front
    const panes = () => { for (let f = 0; f < this.storeys.length && f <= upTo; f++) { gl.uniform1f(u.clip, f === upTo ? topY : 1e6); still(this.storeys[f].glass); }
      for (const [o, q] of seen.filter(([, q]) => q.e.see || q.glassy).sort((a, b) => b[1].far - a[1].far)) { own(o, q); if (q.glassy && !q.e.see) { part(q.e.gpu, q.m, q.s2); if (q.d.lift) continue; for (const k in q.e.parts) part(q.e.parts[k].gpu, swung(o, q, k), q.s2); } else for (const k in q.e.parts) if (/glass/.test(k)) part(q.e.parts[k].gpu, swung(o, q, k), q.s2); } };
    if (ink) { gl.depthFunc(gl.LEQUAL); gl.drawBuffers([gl.NONE, gl.COLOR_ATTACHMENT1]); gl.uniform1f(u.through, 2); panes(); ink.shapes(false); } // no lines of what's behind frosted glass, the nearest pane counts
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.uniform1f(u.through, 1); panes(); gl.depthFunc(gl.LESS);
    gl.uniform1f(u.through, 0); gl.uniform1f(u.clip, 1e6); gl.uniform3f(u.glow, 0, 0, 0); gl.uniform1f(u.stuff, 0); gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
    if (dots?.length) { gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(this.dots.p); gl.uniformMatrix4fv(this.dots.u.vp, false, cam.vp); gl.uniform1f(this.dots.u.scale, h * (cam.focus ?? cam.t)); gl.bindVertexArray(this.dotVao); gl.bindBuffer(gl.ARRAY_BUFFER, this.dotBuf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(dots), gl.DYNAMIC_DRAW); gl.drawArrays(gl.POINTS, 0, dots.length / 8); }
    if (over) over(gl, w, h, ink); gl.depthMask(true); gl.disable(gl.SCISSOR_TEST); if (ink) { ink.haze = sky.wx ? mist * sky.wx[1] * Weather.out : 0; ink.deep = deep[0]; ink.end(w, h); } if (!bare && sky.wx && (!cam.look || !open)) this.rain.draw(cam, w, h, ink, sky); this.drawn = seen.length;
  }
  put(mesh, m, stretch, c) { if (this.turn) m = this.turn(m); /* a game that is played on another court: court.js */ if (this.rise) { m = Array.from(m); m[13] += this.rise; } super.put(mesh, m, stretch, c); }
}

/** Where the code of a place belongs: flat on the floor just beside the line people walk, clear of walls and things. */
function besideWay(L, p, hit = () => false) {
  const ways = L.paths.filter(e => e.a === p.id || e.b === p.id).map(e => L.points.find(q => q.id === (e.a === p.id ? e.b : e.a))).filter(q => q && q.f === p.f && hypot(q.x - p.x, q.v - p.v) > .1), hs = ways.map(q => atan2(q.x - p.x, q.v - p.v)).sort((a, b) => a - b), NEAR = .42, out = [];
  const far = (x, v) => min(9, ...hs.map(h => { const dx = x - p.x, dv = v - p.v, t = max(0, dx * sin(h) + dv * cos(h)); return hypot(dx - t * sin(h), dv - t * cos(h)); }));
  for (let r = NEAR; r < 1.3; r += .06) for (let i = 0; i < 48; i++) { const a = i * PI / 24, x = p.x + r * sin(a), v = p.v + r * cos(a), d = far(x, v); if (d > NEAR - .02 && !hit(x, v)) out.push([r + .4 * abs(d - NEAR) + .02 * (sin(a - (hs[0] ?? 0)) < 0 ? 0 : 1), x, v]); }
  out.sort((a, b) => a[0] - b[0]); const [, x, v] = out[0] || [0, p.x + NEAR, p.v]; return [+x.toFixed(2), +v.toFixed(2)];
}

// ---- Keeping it: in the project's folder simulator/levels (when serve.py shows the page), in this browser, and as a file ----
const Store = {
  db: null, memory: {}, folder: false, edit: true, seen: new Map(), sent: new Set(), turn: Promise.resolve(),
  /** Who opens a shared address needs the key from the link for editing to save into the folder; this browser remembers it. */
  key: (() => { try { const q = new URL(location.href), k = q.searchParams.get('edit'); if (k) { localStorage.setItem('edit-key', k); q.searchParams.delete('edit'); history.replaceState(null, '', q); } return localStorage.getItem('edit-key') || ''; } catch { return ''; } })(),
  head() { return this.key ? {'X-Edit-Key': this.key} : {}; },
  async open() { if (this.db !== null) return this.db; this.db = await new Promise(done => { try { const q = indexedDB.open('smartqrnav-campus', 1); q.onupgradeneeded = () => { q.result.createObjectStore('levels', {keyPath: 'id'}); q.result.createObjectStore('notes'); }; q.onsuccess = () => done(q.result); q.onerror = () => done(false); q.onblocked = () => done(false); } catch { done(false); } }); return this.db; },
  async run(store, mode, f) { const db = await this.open(); if (!db) return undefined; return new Promise((done, no) => { const t = db.transaction(store, mode), q = f(t.objectStore(store)); t.oncomplete = () => done(q.result); t.onerror = t.onabort = () => no(t.error || new Error('It couldn’t be saved.')); }); },
  /** What lies in the folder: {levels: [{id, name, saved}], gone: {id: when}}, or null without the server. */
  async list() { this.folder = false; if (!/^http/.test(location.protocol)) return null; try { const r = await fetch('levels/', {headers: this.head(), signal: AbortSignal.timeout(4000)}), q = r.ok ? await r.json() : null; this.folder = Array.isArray(q?.levels); this.edit = q?.edit !== false; return this.folder ? q : null; } catch { return null; } },
  async read(id) { try { const r = await fetch(`levels/${id}.json`); return r.ok ? await r.json() : null; } catch { return null; } },
  /** True, false, or 'other' if somebody else has changed it since it was opened here. */
  async write(q) {
    const go = async () => { const was = this.seen.get(q.id); this.sent.add(q.saved); return fetch(`levels/${q.id}.json`, {method: 'PUT', body: JSON.stringify(q), headers: {...this.head(), ...(was === undefined ? {} : {'X-Was': String(was)})}}); };
    try { let r = await go(); if (r.status === 409) { const there = (await r.json()).saved; if (!this.sent.has(there)) return 'other'; this.seen.set(q.id, there); r = await go(); } if (r.ok) this.seen.set(q.id, q.saved); return r.ok; } catch { return false; }
  },
  /** The campus that comes with it needs no file as long as nobody changed it, nor does an empty one. */
  own: q => !!(q.touched || !q.base && (q.walls.length || q.objects?.length)),
  /** Says where it is now: 'folder', 'browser', 'same' (nothing of one's own in it yet), or false. */
  save(L) { return this.turn = this.turn.catch(() => {}).then(() => this.keep(L)); },
  async keep(L) {
    this.now = L.id;     const q = JSON.parse(JSON.stringify({...L, saved: Date.now()})); let at = false, wrong = null; try { if (await this.open()) { await this.run('levels', 'readwrite', s => s.put(q)); at = 'browser'; } else this.memory[q.id] = JSON.stringify(q); } catch (e) { wrong = e; }
    if (/^http/.test(location.protocol)) { if (!this.own(q)) { if (this.folder) at = 'same'; } else if (this.edit || !this.folder) { const done = await this.write(q); if (done === 'other') { /* both stay: this one goes on as a copy */ if (at) await this.run('levels', 'readwrite', s => s.delete(q.id)); else delete this.memory[q.id]; L.id = newLevel().id; L.name += ' (2)'; await this.keep(L); return 'copy'; } this.folder = !!done; if (done) at = 'folder'; } } if (!at && wrong) throw wrong; return at;
  },
  async mine(id) { if (!await this.open()) return this.memory[id] ? JSON.parse(this.memory[id]) : null; return await this.run('levels', 'readonly', s => s.get(id)) || null; },
  async mines() { if (!await this.open()) return Object.values(this.memory).map(q => JSON.parse(q)); return await this.run('levels', 'readonly', s => s.getAll()); },
  /** The newer one of what the browser and the folder have. Hosted as plain files there is no list, but the file itself can still be read. */
  async get(id) { const q = await this.mine(id).catch(() => null), there = (await this.list())?.levels.find(z => z.id === id); if (id !== this.now || !this.seen.has(id)) this.seen.set(id, there?.saved || 0); this.now = id; return there && there.saved > (q?.saved || 0) && await this.read(id) || q || !this.folder && /^http/.test(location.protocol) && await this.read(id) || null; },
  async all() { const out = new Map((await this.mines().catch(() => [])).map(q => [q.id, q])), there = await this.list(); await Promise.all((there?.levels || []).map(async z => { if (z.id !== this.now) this.seen.set(z.id, z.saved); if (z.saved > (out.get(z.id)?.saved || 0)) { const q = await this.read(z.id); if (q) out.set(z.id, q); } })); return [...out.values()].filter(q => !(there?.gone[q.id] > (q.saved || 0))).filter(q => q.id !== 'live').map(renamed); },
  /** What the game shows at its plain address: a copy, so that working on goes unseen until the next time. */
  async publish(L) {
    const q = JSON.parse(JSON.stringify({...L, id: 'live', live: L.id, touched: true, saved: Date.now()})), there = await this.list(); let at = false;
    if (there) { this.seen.set('live', there.levels.find(z => z.id === 'live')?.saved || 0); if (await this.write(q) !== true) throw new Error('It couldn’t be published.'); at = true; }
    if (await this.open()) { await this.run('levels', 'readwrite', s => s.put(q)); at = true; } if (!at) throw new Error('It couldn’t be published.');
  },
  async published() { const there = await this.list(); return there ? there.levels.some(z => z.id === 'live') : !!await this.mine('live').catch(() => null); },
  /** Puts into the folder what so far only this browser has. */
  async sync() { const there = await this.list(); if (!there || !this.edit) return; for (const q of await this.mines().catch(() => [])) if (this.own(q) && !(there.gone[q.id] > (q.saved || 0)) && !((there.levels.find(z => z.id === q.id)?.saved ?? -1) >= (q.saved || 0))) { this.seen.set(q.id, there.levels.find(z => z.id === q.id)?.saved || 0); await this.write(q); } },
  async remove(id) { delete this.memory[id]; if (await this.open()) await this.run('levels', 'readwrite', s => s.delete(id)); if (/^http/.test(location.protocol)) await fetch(`levels/${id}.json`, {method: 'DELETE', headers: this.head()}).catch(() => {}); },
  async note(k, v) { if (!await this.open()) return v === undefined ? this.memory['note ' + k] : (this.memory['note ' + k] = v); return v === undefined ? this.run('notes', 'readonly', s => s.get(k)) : this.run('notes', 'readwrite', s => s.put(v, k)); },
};
/** Campuses kept before the institute's name was changed here: the new one, on the campus itself and on every sign. */
function renamed(L) { const q = t => typeof t === 'string' ? t.replace(/\bNIELIT\b/g, 'XIELIT') : t; if (L && typeof L === 'object') { if (L.name) L.name = q(L.name); if (Array.isArray(L.objects)) for (const o of L.objects) if (o?.t) o.t = q(o.t); } return L; }
/** A file from outside may lack things, or hold nonsense: only what is understood is kept. */
function sound(raw) {
  renamed(raw);
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.floors) || !raw.floors.length || !Array.isArray(raw.walls)) throw new Error('This isn’t a campus file.'); const L = {...newLevel(), ...raw}, num = q => Number.isFinite(q), n = raw.floors.length = min(raw.floors.length, 9), pt = p => Array.isArray(p) && num(p[0]) && num(p[1]), arr = q => Array.isArray(q) ? q : [], obj = q => q && typeof q === 'object' && !Array.isArray(q) ? q : {};
  L.name = String(L.name || 'Campus').slice(0, 80); L.floors = raw.floors.slice(0, n).map((f, i) => ({name: String(f?.name || `Floor ${i}`).slice(0, 40), h: cl(+f?.h || 3.2, 2.4, 12)})); L.models = obj(L.models); L.files = obj(L.files); const on = q => num(q?.f) && q.f >= 0 && q.f < n; const seen = new Set(); let k = max(+L.next || 1, 1); const id = q => { if (typeof q.id !== 'string' || seen.has(q.id)) q.id = 'n' + (k++).toString(36) + 'x'; seen.add(q.id); return q; };
  L.walls = arr(L.walls).filter(w => on(w) && pt(w.a) && pt(w.b)).map(id); L.areas = arr(L.areas).filter(a => on(a) && Array.isArray(a.pts) && a.pts.length >= (a.w ? 2 : 3) && a.pts.every(pt)).map(id); L.points = arr(L.points).filter(p => on(p) && num(p.x) && num(p.v)).map(id); const has = new Set(L.points.map(p => p.id)); L.paths = arr(L.paths).filter(p => p && has.has(p.a) && has.has(p.b) && p.a !== p.b);
  L.objects = arr(L.objects).filter(o => on(o) && num(o.x) && num(o.v) && (MODELS[o.m] || L.models[o.m])).map(o => { id(o); if (!num(o.r)) o.r = 0; if (o.s && !(Array.isArray(o.s) && o.s.length === 3 && o.s.every(q => num(q) && q > 0))) delete o.s; return o; }); if (!num(L.start?.x) || !num(L.start?.v)) L.start = {x: 0, v: -4, h: 0, f: 0}; L.next = k; return L;
}
