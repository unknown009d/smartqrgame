'use strict';
// The campus: the points and paths of the real map, and a building drawn around them.
// Metres. x to the right, v ahead (as you come in through the entrance); heading 0 is +v, turning right is positive.
const {sin, cos, abs, min, max, PI, hypot, floor, random, exp, sqrt, atan2, round, sign} = Math;
const RAD = PI / 180;
const cl = (n, a = 0, b = 1) => min(b, max(a, n)), sm = n => { n = cl(n); return n * n * (3 - 2 * n); };
const mix = (a, b, t) => a + (b - a) * t, rnd = (a, b) => a + random() * (b - a);
const ang = d => atan2(sin(d), cos(d));
const colour = c => typeof c === 'string' ? [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255) : c, hex = c => typeof c === 'string' ? c : '#' + c.map(q => round(cl(q) * 255).toString(16).padStart(2, '0')).join('');

const NODES = {
  32: [6.2, -59.1, 'Main Gate', 'GATE'], 33: [6.8, -50.3, 'Inner Gate Junction', 'JUNCTION'], 34: [7.4, -38.5, 'Admin Academic Road Fork', 'JUNCTION'],
  35: [4.2, -29.1, 'Admin Road Bend', 'OUTDOOR_PATH'], 36: [-3.5, -16.5, 'Admin Road Lawn Corner', 'OUTDOOR_PATH'],
  37: [-1.1, -7.1, 'Administrative Building Forecourt', 'JUNCTION'],
  38: [-18.9, -10.5, 'West Lawn Path 1', 'OUTDOOR_PATH'], 39: [-35.4, -18.4, 'West Lawn Path 2', 'OUTDOOR_PATH'], 40: [-36.7, -38, 'West Lawn Path 3', 'OUTDOOR_PATH'],
  41: [-22.4, -49.4, 'West Lawn Path 4', 'OUTDOOR_PATH'], 42: [-6, -50.2, 'West Lawn Path 5', 'OUTDOOR_PATH'],
  43: [14, -31.4, 'Academic Road 1', 'OUTDOOR_PATH'], 44: [26, -32.9, 'Academic Road 2', 'OUTDOOR_PATH'], 45: [43.4, -37.1, 'Academic Road 3', 'OUTDOOR_PATH'],
  46: [57.2, -34.7, 'Academic Road 4', 'OUTDOOR_PATH'], 47: [67.7, -27.6, 'Academic Building Approach', 'JUNCTION'],
  48: [20.6, -49.2, 'East Path 1', 'OUTDOOR_PATH'], 49: [38, -51.1, 'East Path 2', 'OUTDOOR_PATH'], 50: [56.7, -51.3, 'East Path 3', 'OUTDOOR_PATH'],
  51: [68.9, -47.9, 'East Path 4', 'OUTDOOR_PATH'], 52: [70.2, -36.2, 'East Path 5', 'OUTDOOR_PATH'],
  53: [68.5, -18.8, 'Academic Building', 'BUILDING_ENTRANCE'], 54: [0, 0, 'Administrative Building', 'BUILDING_ENTRANCE'],
  55: [0, 6, 'Admin Lift Lobby', 'CORRIDOR'], 56: [0, 12, 'Admin Main Junction', 'JUNCTION'],
  57: [-4.7, 6, 'Admin Lift', 'LIFT'], 58: [-15.6, 12, 'Admin Stairs', 'STAIRCASE'], 59: [7.7, 12, 'Library', 'ROOM'],
  60: [-5.7, 12, 'Left Corridor near Reception', 'CORRIDOR'], 61: [-5.7, 15.8, 'Reception', 'ROOM'],
  62: [-10.2, 12, 'Left Corridor near Startup Incubation Centre', 'CORRIDOR'], 63: [-10.2, 5.4, 'Startup Incubation Centre', 'ROOM'],
  64: [-12.6, 12, 'Left Corridor near Toilet', 'CORRIDOR'], 65: [-12.6, 15.6, 'Toilet', 'ROOM'],
};
for (const id in NODES) { const [x, v, name, type] = NODES[id]; NODES[id] = {id: +id, x, v, name, type}; }
const EDGES = [[32, 33], [33, 34], [34, 35], [35, 36], [36, 37], [37, 54, 1], [37, 38, 1], [38, 39, 1], [39, 40, 1], [40, 41, 1], [41, 42, 1], [42, 33, 1],
  [34, 43], [43, 44], [44, 45], [45, 46], [46, 47], [47, 53, 1], [33, 48, 1], [48, 49, 1], [49, 50, 1], [50, 51, 1], [51, 52, 1], [52, 47, 1],
  [54, 55, 2], [55, 56, 2], [55, 57, 2], [56, 59, 2], [56, 60, 2], [60, 61, 2], [60, 62, 2], [62, 63, 2], [62, 64, 2], [64, 65, 2], [64, 58, 2]]
  .map(([a, b, kind = 0]) => ({a, b, kind, closed: false, m: hypot(NODES[a].x - NODES[b].x, NODES[a].v - NODES[b].v)}));   // kind: 0 road, 1 path, 2 indoors
const PLACES = [61, 59, 63, 65, 54, 53, 32];

/** The codes: flat on the floor, at the side of the way. */
const CODES = Object.entries({32: [6.9, -57.6], 33: [7.5, -49.6], 34: [8, -38], 37: [-.4, -6.8], 54: [.6, -.5], 55: [.6, 6.9], 56: [.6, 12.4], 57: [-4.6, 6.6],
  58: [-15.2, 12.7], 59: [7.5, 12.6], 60: [-5.2, 12.6], 61: [-5.1, 16], 62: [-9.6, 12.6], 63: [-9.6, 5], 64: [-13.1, 12.6], 65: [-12, 15.7], 47: [68.4, -27.2], 53: [69.1, -19.3]})
  .map(([node, [x, v]]) => ({node: +node, x, v}));
// Just beside the line people walk: near enough that the phone sees it while they keep straight on, never underfoot.
for (const c of CODES) {
  const n = NODES[c.node], to = EDGES.filter(e => e.a === n.id || e.b === n.id).map(e => NODES[e.a === n.id ? e.b : e.a]).map(m => Math.atan2(m.x - n.x, m.v - n.v)), was = Math.atan2(c.x - n.x, c.v - n.v), off = (x, v) => Math.min(9, ...to.map(h => { const dx = x - n.x, dv = v - n.v, t = Math.max(0, dx * Math.sin(h) + dv * Math.cos(h)); return Math.hypot(dx - t * Math.sin(h), dv - t * Math.cos(h)); }));
  let best = null; for (let r = .42; r < 1.1; r += .06) for (let i = 0; i < 48; i++) { const a = i * Math.PI / 24, x = n.x + r * Math.sin(a), v = n.v + r * Math.cos(a), d = off(x, v), k = r + .4 * Math.abs(d - .42) + .15 * (1 - Math.cos(a - was)); if (d > .4 && (!best || k < best[0])) best = [k, x, v]; }
  if (best) { c.x = +best[1].toFixed(2); c.v = +best[2].toFixed(2); }
}

// ---- Routes: the shortest open way, never one that isn't on the map ----
function route(from, to) {
  const best = {[from]: 0}, back = {}, open = new Set([+from]), done = new Set();
  const left = n => hypot(NODES[n].x - NODES[to].x, NODES[n].v - NODES[to].v);
  while (open.size) {
    let n = null; for (const k of open) if (n === null || best[k] + left(k) < best[n] + left(n)) n = k;
    if (n === +to) { const out = [n]; while (n !== +from) { n = back[n]; out.unshift(n); } return out; }
    open.delete(n); done.add(n);
    for (const e of EDGES) if (!e.closed && (e.a === n || e.b === n)) {
      const o = e.a === n ? e.b : e.a, d = best[n] + e.m + (e.kind > 2 && typeof App !== 'undefined' && App.prefer && App.prefer !== e.kind ? 60 : 0);
      if (!done.has(o) && !(best[o] <= d)) { best[o] = d; back[o] = n; open.add(o); }
    }
  }
  return null;
}
const edgeOf = (a, b) => EDGES.find(e => e.a === a && e.b === b || e.a === b && e.b === a);
const bearing = (a, b) => atan2(NODES[b].x - NODES[a].x, NODES[b].v - NODES[a].v);

// ---- What the building is made of ----
const TALL = 2.7, LOW = 1.05;
/** The sun, low, ahead and to the left as you come in. */
const SUN = [-.52, .43, -.74];
/** Windows the sun comes through: west wall (0) or north wall (1), where, half as wide, from what height, and the room. */
const PANES = [[0, 15.4, .5, 1.5, -14.5, 13.15, -10.15, 18.6], [0, 3, 1.1, .9, -14.5, -.1, -6.95, 10.85], [0, 7.6, 1.1, .9, -14.5, -.1, -6.95, 10.85], [1, -8.2, .95, .9, -10.25, 13.15, -1.15, 18.6], [1, -3.4, .95, .9, -10.25, 13.15, -1.15, 18.6],
  [1, 3.6, 1.4, .9, -1.25, 13.15, 8.45, 18.6], [1, 10.4, 1.1, .9, 8.35, 4.45, 16.1, 18.6], [1, 14, 1.1, .9, 8.35, 4.45, 16.1, 18.6]];
/** Walls: x1, v1, x2, v2 and the openings [where along it, how wide, what: 'open', 'shut' or 'glass', its sign]. */
const WALLS = [
  [-14.4, 0, 16, 0, [[0, 2.2, 'glass', 'Administrative Building']]], [-14.4, 18.5, 16, 18.5, []], [-14.4, 0, -14.4, 18.5, [[12, 2, 'open', 'Stairs']]], [-18.4, 10.8, -14.4, 10.8, []], [-18.4, 13.2, -14.4, 13.2, []], [-18.4, 10.8, -18.4, 13.2, []], [16, 0, 16, 18.5, []],
  [-1.2, 0, -1.2, 10.8, [[2.3, .95, 'shut', 'Accounts'], [6, 2.6, 'open']]], [1.2, 0, 1.2, 10.8, [[2.3, .95, 'shut', 'Records']]],
  [-14.4, 10.8, -1.2, 10.8, [[-10.2, 1.3, 'open', 'Startup Incubation Centre'], [-3.6, .95, 'shut', 'Store']]], [1.2, 10.8, 8.4, 10.8, [[4.6, .95, 'shut', 'Server Room']]],
  [-14.4, 13.2, 8.4, 13.2, [[-12.6, 1.1, 'open', 'Toilet'], [-5.7, 1.5, 'open', 'Reception'], [3, .95, 'shut', 'Meeting Room']]],
  [8.4, 4.5, 8.4, 18.5, [[12, 1.4, 'open', 'Library']]], [8.4, 0, 8.4, 4.5, []], [8.4, 4.5, 16, 4.5, []],
  [-7, 0, -7, 10.8, []], [-7, 4.5, -1.2, 4.5, []], [-7, 7.5, -1.2, 7.5, []], 
  [-5.6, 4.5, -5.6, 7.5, [[6, 1.3, 'lift', 'Lift']]], [-10.2, 13.2, -10.2, 18.5, []], [-1.2, 13.2, -1.2, 18.5, []],
];
const SOLID = [], ROUND = [];              // what can't be walked through: boxes [x1, v1, x2, v2] and circles [x, v, r]
/** Furniture: [x1, v1, x2, v2, height, colour, from]. */
const WOOD = [.56, .34, .25], PALE_WOOD = [.80, .62, .44], METAL = [.42, .55, .60], CLOTH = [.24, .45, .52];
const THINGS = [
  [-8.2, 16.7, -3.2, 17.4, 1.02, WOOD], [-8.2, 15.9, -7.5, 16.7, 1.02, WOOD], [-2.6, 13.9, -2, 16, .45, CLOTH], [-9.8, 13.8, -9.2, 15.4, .45, CLOTH],
  ...[5.6, 7.2, 8.8].map(v => [10.4, v, 15, v + .45, 1.9, WOOD]), ...[14.6, 16.2].map(v => [10.4, v, 15, v + .45, 1.9, WOOD]), [11, 11, 13.6, 12.6, .74, PALE_WOOD],
  [-13.6, 1.2, -11.8, 4, .74, PALE_WOOD], [-13.6, 6.2, -11.8, 9, .74, PALE_WOOD], [-9, 1, -7.6, 2.4, .74, PALE_WOOD], [-8, 7.4, -7.4, 9.8, .45, CLOTH],
  [-14.2, 17.2, -10.4, 18.3, 1.9, [.80, .84, .82]], [-10.9, 13.8, -10.4, 15.2, .85, [.93, .94, .93]],
  [-5.6, 1, -3.4, 2, .74, PALE_WOOD], [3.4, 1, 6, 2, .74, PALE_WOOD], [10, 1, 14.6, 2.4, .74, PALE_WOOD], [1, 14.8, 6, 16.6, .74, PALE_WOOD], [2, 8.4, 7.6, 9, 1.8, METAL], [-6.4, 8.4, -5.8, 10, 1.6, WOOD],
];

/** Everything still, in a grid of 10 cm, for finding out quickly what's a wall. */
const GX = -46, GV = -68, GW = 1320, GH = 930, CELL = .1, GRID = new Uint8Array(GW * GH);
let solidAt = (x, v) => { const i = floor((x - GX) / CELL), j = floor((v - GV) / CELL); return i < 0 || j < 0 || i >= GW || j >= GH || GRID[j * GW + i] === 1; };
function fill(x1, v1, x2, v2) {
  SOLID.push([x1, v1, x2, v2]);
  for (let j = max(0, floor((v1 - GV) / CELL)); j < min(GH, (v2 - GV) / CELL); j++) for (let i = max(0, floor((x1 - GX) / CELL)); i < min(GW, (x2 - GX) / CELL); i++) GRID[j * GW + i] = 1;
}
/** How far one gets from here in that direction before something solid. */
function room(x, v, h, far) { let d = .15; const a = sin(h), b = cos(h); while (d < far && !solidAt(x + a * d, v + b * d)) d += .08; return d; }
function roomFor(x, v, r = .24) {
  if (solidAt(x, v)) return false;
  for (let k = 0; k < 8; k++) if (solidAt(x + r * sin(k * PI / 4), v + r * cos(k * PI / 4))) return false;
  return true;
}

// ---- Shapes ----
/** Collects triangles: place, direction, colour, picture and kind of surface. */
class Mesh {
  constructor() { this.a = []; this.n = 0; }
  v(p, n, c, m = 0, u = 0, w = 0) { this.a.push(p[0], p[1], -p[2], n[0], n[1], -n[2], c[0], c[1], c[2], u, w, m); this.n++; }
  quad(a, b, c, d, col, m = 0, r = [0, 0, 0, 0]) {
    const e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], f = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
    let n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]]; const l = hypot(...n) || 1; n = n.map(q => -q / l);
    const uv = [[r[0], r[3]], [r[2], r[3]], [r[2], r[1]], [r[0], r[1]]], p = [a, b, c, d];
    for (const i of [0, 1, 2, 0, 2, 3]) this.v(p[i], n, col, m, ...uv[i]);
  }
  /** Flat on the ground, seen from above. */
  flat(x1, v1, x2, v2, y, col, m = 0, r) { this.quad([x1, y, v1], [x2, y, v1], [x2, y, v2], [x1, y, v2], col, m, r); }
  box(x1, v1, x2, v2, y1, y2, col, m = 0, top = col, topM = m) {
    this.quad([x1, y1, v1], [x2, y1, v1], [x2, y2, v1], [x1, y2, v1], col, m); this.quad([x2, y1, v2], [x1, y1, v2], [x1, y2, v2], [x2, y2, v2], col, m);
    this.quad([x1, y1, v2], [x1, y1, v1], [x1, y2, v1], [x1, y2, v2], col, m); this.quad([x2, y1, v1], [x2, y1, v2], [x2, y2, v2], [x2, y2, v1], col, m);
    this.flat(x1, v1, x2, v2, y2, top, topM);
  }
  under(x1, v1, x2, v2, y, col, m = 0) { this.quad([x1, y, v2], [x2, y, v2], [x2, y, v1], [x1, y, v1], col, m); }
  ball(x, y, v, rx, ry, col, rough = 0, seed = 1) {
    const P = 4, Q = 6, at = (i, j) => { const a = PI * i / P, b = 2 * PI * (j % Q + (i % 2) * .5) / Q, k = 1 + rough * sin(seed * 9 + i * 4.1 + (j % Q) * 7.3), s = sin(a) * k; return [x + s * cos(b) * rx, y + cos(a) * k * ry, v + s * sin(b) * rx]; };
    for (let i = 0; i < P; i++) for (let j = 0; j < Q; j++) for (const t of i % 2 ? [[[i, j], [i, j + 1], [i + 1, j + 1]], [[i, j], [i + 1, j + 1], [i + 1, j]]] : [[[i, j], [i, j + 1], [i + 1, j]], [[i, j + 1], [i + 1, j + 1], [i + 1, j]]]) this.tri(...t.map(q => at(...q)), col, [x, y, v]);
  }
  /** One flat face, looking away from [mid]. */
  tri(a, b, c, col, mid, m = 0) {
    const e = b.map((q, i) => q - a[i]), f = c.map((q, i) => q - a[i]); let n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]]; const l = hypot(...n); if (l < 1e-6) return; n = n.map(q => q / l);
    if (n.reduce((t, q, i) => t + q * ((a[i] + b[i] + c[i]) / 3 - mid[i]), 0) < 0) n = n.map(q => -q); for (const p of [a, b, c]) this.v(p, n, col, m);
  }
  post(x, v, r, y1, y2, col, sides = 8) {
    for (let j = 0; j < sides; j++) {
      const a = 2 * PI * j / sides, b = 2 * PI * (j + 1) / sides, p = [[cos(a), sin(a)], [cos(b), sin(b)]];
      const q = [[0, y1], [1, y1], [1, y2], [0, y2]].map(([k, y]) => [[x + r * p[k][0], y, v + r * p[k][1]], [p[k][0], 0, p[k][1]]]);
      for (const k of [0, 1, 2, 0, 2, 3]) this.v(q[k][0], q[k][1], col);
    }
  }
}

// ---- Pictures on things: signs, codes and names on the floor, all on one sheet ----
const SHEET = document.createElement('canvas'); SHEET.width = 2048; SHEET.height = 1024;
const pen = SHEET.getContext('2d'); let penX = 2, penY = 2, rowH = 0;
function picture(w, h, draw) {
  if (penX + w + 2 > 2048) { penX = 2; penY += rowH + 4; rowH = 0; }
  pen.save(); pen.translate(penX, penY); pen.beginPath(); pen.rect(0, 0, w, h); pen.clip(); draw(pen, w, h); pen.restore();
  const r = [penX / 2048, penY / 1024, (penX + w) / 2048, (penY + h) / 1024]; penX += w + 4; rowH = max(rowH, h); return r;
}
const FONT = 'Hind, "Segoe UI", system-ui, sans-serif';
function words(text, px, ink, ground, padX = 26) {
  pen.font = `600 ${px}px ${FONT}`; const w = Math.ceil(pen.measureText(text).width) + padX * 2, h = round(px * 1.7);
  return {w, h, r: picture(w, h, g => { if (ground) { g.fillStyle = ground; g.fillRect(0, 0, w, h); } g.font = `600 ${px}px ${FONT}`; g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, w / 2, h / 2 + px * .06); })};
}
const QR_ROWS = '0/0/0/0/1fcdef7f0/104cf0410/1752a55d0/175c695d0/1757375d0/105d00410/1fd5557f0/1353000/17c9187c0/1924e7fe0/ceef9340/40fa5f30/134c680e0/163833700/19c500180/1ab755a00/174b1e0e0/11a4e3f40/16e4f4540/17afa5b90/14c96df60/15331c0/1fc907500/1051571a0/175715f50/17596d280/175b3afa0/104aad0a0/1fd7a2340/0/0/0/0'
  .split('/').map(r => BigInt('0x' + r));

function buildWorld() {
  const base = new Mesh(), upper = new Mesh(), names = new Mesh(), gate = new Mesh(), grass = new Mesh(), shaft = new Mesh(); let seed = 7; const luck = () => (seed = seed * 16807 % 2147483647) / 2147483647, tone = (c, k) => c.map(q => q * (1 + (luck() - .5) * k));
  const GRASS = [.33, .50, .44], ROAD = [.35, .41, .47], PATH = [.78, .70, .60], TILE = [.74, .77, .75], WALL = [.93, .88, .80], CUT = [.13, .25, .30], BRICK = [.74, .33, .22], JAMB = [.20, .29, .33];
  const qr = picture(148, 148, g => { g.fillStyle = '#fff'; g.fillRect(0, 0, 148, 148); g.fillStyle = '#111'; QR_ROWS.forEach((r, j) => { for (let i = 0; i < 37; i++) if (r >> BigInt(36 - i) & 1n) g.fillRect(i * 4, j * 4, 4, 4); }); });

  // Ground, roads and paths
  { // Large faces, each a little different; outside the walls the land rises
    const G = 6, X0 = -120, V0 = -118, at = (i, j) => { const k = (i * 73 + j * 151) % 97 / 97, q = (i * 37 + j * 89) % 83 / 83, x = X0 + (i + .6 * k) * G, v = V0 + (j + .6 * q) * G, out = max(-52 - x, x - 88, -74 - v, v - 30, 0); return [x, -.03 + min(9, out * out * .006) * (.4 + k), v]; };
    for (let i = 0; i < 48; i++) for (let j = 0; j < 34; j++) { const p = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)]; for (const t of [[0, 1, 2], [0, 2, 3]]) base.tri(...t.map(k => p[k]), tone(GRASS, .13), [p[0][0], -99, p[0][2]]); }
  }
  for (let x = -90; x < 130; x += 6) base.flat(x, -68, x + 6, -61.6, -.02, tone(ROAD, .06));
  const strip = (A, B, w, y, c, m) => { const n = max(1, round(hypot(B.x - A.x, B.v - A.v) / (m === 8 ? 1.15 : 3.4))), g = m === 8 ? .05 : 0; for (let i = 0; i < n; i++) piece({x: mix(A.x, B.x, (i + g) / n), v: mix(A.v, B.v, (i + g) / n)}, {x: mix(A.x, B.x, (i + 1 - g) / n), v: mix(A.v, B.v, (i + 1 - g) / n)}, w * (m === 8 ? .86 + .14 * luck() : 1), y, tone(c, m === 8 ? .16 : .07), 0); };
  const piece = (a, b, w, y, c, m) => { const l = hypot(b.x - a.x, b.v - a.v), nx = (b.v - a.v) / l * w / 2, nv = -(b.x - a.x) / l * w / 2; base.quad([a.x + nx, y, a.v + nv], [b.x + nx, y, b.v + nv], [b.x - nx, y, b.v - nv], [a.x - nx, y, a.v - nv], c, m); };
  const disc = (p, r, y, c, m) => { for (let i = 0; i < 18; i++) { const a = i * PI / 9, b = (i + 1) * PI / 9; for (const [k, s] of [[0, 0], [a, 1], [b, 1]]) base.v([p.x + r * s * sin(k), y - .001, p.v + r * s * cos(k)], [0, 1, 0], c, 0); } };
  const OUT = {x: 6.2, v: -63};
  strip(OUT, NODES[32], 4.4, -.012, ROAD, 4);
  for (const e of EDGES) if (e.kind < 2) { const a = NODES[e.a], b = NODES[e.b], [w, y, c, m] = e.kind ? [2.2, -.016, PATH, 8] : [4.4, -.012, ROAD, 4]; strip(a, b, w, y, c, m); if (!e.kind) { disc(a, w / 2, y, c, m); disc(b, w / 2, y, c, m); } }
  for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) base.flat(-4 + i * 1.6 + .04, -5 + j * 1.66 + .04, -4 + (i + 1) * 1.6 - .04, -5 + (j + 1) * 1.66 - .04, -.008, tone(PATH, .14));

  // The boundary wall and the gate
  const fence = (x1, v1, x2, v2) => { base.box(x1, v1, x2, v2, 0, 1.1, [.80, .74, .66], 0, BRICK); fill(x1, v1, x2, v2); };
  fence(-45, -60.4, 3.2, -60); fence(9.6, -60.4, 82, -60); fence(-45, -60, -44.6, 24); fence(81.6, -60, 82, 24); fence(-45, 23.6, 82, 24);
  for (const x of [2.7, 9.2]) { base.box(x, -60.7, x + 1, -59.7, 0, 3.4, BRICK, 0, [.9, .85, .76]); fill(x, -60.7, x + 1, -59.7); }
  gate.box(2.7, -60.5, 10.2, -59.9, 3.4, 4.3, [.66, .27, .17]);
  const sign = words('XIELIT Agartala', 54, '#fff1d6', '#a8452c'); gate.quad([3.2, 3.5, -60.52], [9.7, 3.5, -60.52], [9.7, 4.2, -60.52], [3.2, 4.2, -60.52], [1, 1, 1], 1, sign.r);

  // The walls: the lower part everywhere, the rest only for those who stand in it
  base.flat(-14.4, 0, 16, 18.5, 0, TILE, 2); base.flat(-18.4, 10.8, -14.4, 13.2, 0, TILE, 2);
  upper.under(-14.4, 0, 16, 18.5, TALL, [.80, .84, .82], 9); upper.under(-18.4, 10.8, -14.4, 13.2, TALL, [.80, .84, .82], 9);
  const T = .1, signs = [];
  for (const [x1, v1, x2, v2, gaps] of WALLS) {
    const along = v1 === v2, a0 = along ? x1 : v1, a1 = along ? x2 : v2, c = along ? v1 : x1;
    const part = (m, a, b, lo, hi, col, kind = 0, t = T, top = CUT) => along ? m.box(a, c - t, b, c + t, lo, hi, col, kind, top, 0) : m.box(c - t, a, c + t, b, lo, hi, col, kind, top, 0);
    const run = (a, b) => { if (b - a < .02) return; part(base, a, b, 0, LOW, WALL, 6); part(upper, a, b, LOW, TALL, WALL, 6); along ? fill(a, c - T, b, c + T) : fill(c - T, a, c + T, b); };
    let at = a0 - (along ? T : -T);
    for (const [m, w, kind, sign] of [...gaps].sort((p, q) => p[0] - q[0])) {
      const l = m - w / 2, r = m + w / 2, H = kind === 'glass' ? 2.4 : 2.1; run(at, l); at = r;
      part(upper, l, r, H, TALL, WALL, 6);
      for (const [a, b] of [[l - .07, l + .012], [r - .012, r + .07]]) { part(base, a, b, 0, LOW, JAMB, 0, T + .03); part(upper, a, b, LOW, H + .07, JAMB, 0, T + .03); }
      part(upper, l, r, H, H + .07, JAMB, 0, T + .03);
      if (kind === 'shut' || kind === 'lift') {
        const col = kind === 'lift' ? [.52, .64, .68] : [.78, .40, .27]; along ? fill(l, c - T, r, c + T) : fill(c - T, l, c + T, r);
        part(base, l, r, 0, LOW, col, 0, .04); part(upper, l, r, LOW, H, col, 0, .04);
        if (kind === 'lift') { part(base, m - .012, m + .012, 0, LOW, [.3, .32, .35], 0, .05); part(upper, m - .012, m + .012, LOW, H, [.3, .32, .35], 0, .05); }
        else part(upper, r - .17, r - .08, LOW, LOW + .06, [.85, .78, .55], 0, .08);
      }
      if (sign) signs.push([along, c, m, sign, kind]);
    }
    run(at, a1 + (along ? T : -T));
  }
  // Name plates over the doors, on both sides
  for (const [along, c, m, text, kind] of signs) {
    const s = words(text, 40, '#fff', kind === 'shut' ? '#33505a' : '#c4502f'), h = kind === 'glass' ? .42 : .24, w = h * s.w / s.h, y = kind === 'glass' ? 2.86 : 2.25;
    for (const d of [-1, 1]) { const o = c + d * (T + .035), p = (l, q) => along ? [m - d * l, q, o] : [o, q, m + d * l]; upper.quad(p(-w / 2, y), p(w / 2, y), p(w / 2, y + h), p(-w / 2, y + h), [1, 1, 1], 1, s.r); }
  }
  // Upstairs, for whoever looks at it from outside
  upper.box(-14.5, -.1, 16.1, 18.6, TALL + .25, 6.6, [.90, .76, .62], 7, [.46, .50, .52]); upper.box(-14.9, -.5, 16.5, 19, 6.6, 6.9, BRICK); upper.box(-18.5, 10.7, -14.5, 13.3, TALL + .02, 6.6, [.90, .76, .62], 7, [.46, .50, .52]); upper.box(-18.7, 10.5, -14.9, 13.5, 6.6, 6.9, BRICK);
  upper.box(-2.6, -2.4, 2.6, -.05, 2.75, 2.95, BRICK); for (const x of [-2.4, 2.4]) { base.post(x, -2.2, .13, 0, LOW, [.93, .88, .78]); upper.post(x, -2.2, .13, LOW, 2.75, [.93, .88, .78]); fill(x - .13, -2.33, x + .13, -2.07); }
  // Lamps, drawn on the ceiling
  for (const [x, v] of LAMPS) upper.under(x - .3, v - .3, x + .3, v + .3, TALL - .012, [1, .90, .70], 5);

  // Windows, and the light that falls through them down to the floor
  for (const [north, m, w, y1] of PANES) {
    const y2 = 2.2, at = (q, y, o = 0) => north ? [q, y, 18.4 - o] : [-14.3 + o, y, q], pane = (a, b, lo, hi) => upper.quad(at(a, lo, .012), at(b, lo, .012), at(b, hi, .012), at(a, hi, .012), [1, .93, .74], 5);
    const bar = (a, b, lo, hi) => upper.quad(at(a, lo, .03), at(b, lo, .03), at(b, hi, .03), at(a, hi, .03), JAMB);
    pane(m - w, m + w, y1, y2); if (y1 < LOW) base.quad(at(m - w, y1, .012), at(m + w, y1, .012), at(m + w, LOW, .012), at(m - w, LOW, .012), [1, .93, .74], 5);
    bar(m - .025, m + .025, y1, y2); bar(m - w, m + w, 1.53, 1.58); bar(m - w - .07, m - w, y1 - .07, y2 + .07); bar(m + w, m + w + .07, y1 - .07, y2 + .07); bar(m - w, m + w, y2, y2 + .07); bar(m - w, m + w, y1 - .07, y1);
    const down = p => { const t = p[1] / SUN[1]; return [p[0] - SUN[0] * t, .02, p[2] + SUN[2] * t]; };
    for (let i = 0; i < 5; i++) { const q = mix(m - w, m + w, i / 4), a = at(q, y1, .02), b = at(q, y2, .02); shaft.quad(a, b, down(b), down(a), [1, .74, .42], 5); }
    for (const y of [y1, y2]) { const a = at(m - w, y, .02), b = at(m + w, y, .02); shaft.quad(a, b, down(b), down(a), [1, .74, .42], 5); }
  }
  // Furniture, shelves of books, the stairs
  for (const [x1, v1, x2, v2, h, c] of THINGS) {
    fill(x1, v1, x2, v2);
    if (h > 1.5 && c === WOOD) {
      base.box(x1, v1, x2, v2, 0, LOW, c, 0, CUT); upper.box(x1, v1, x2, v2, LOW, h, c);
      for (let s = 0; s < 4; s++) for (let x = x1 + .06; x < x2 - .1;) { const w = rnd(.04, .1), y = .12 + s * .46, H = rnd(.24, .36), col = [[.78, .34, .22], [.20, .42, .48], [.90, .66, .36], [.30, .52, .48], [.86, .80, .70]][floor(random() * 5)]; (y + H > LOW ? upper : base).box(x, v1 - .02, x + w, v2 + .02, y, y + H, col); x += w + .008; }
    } else if (h < 1 && h > .6) { base.box(x1, v1, x2, v2, h - .06, h, c); for (const x of [x1 + .05, x2 - .11]) for (const v of [v1 + .05, v2 - .11]) base.box(x, v, x + .06, v + .06, 0, h - .06, [.4, .3, .24]); }
    else if (h > LOW) { base.box(x1, v1, x2, v2, 0, LOW, c, 0, CUT); upper.box(x1, v1, x2, v2, LOW, h, c); }
    else base.box(x1, v1, x2, v2, 0, h, c);
  }
  for (let i = 0; i < 9; i++) (i < 6 ? base : upper).box(-18.3, 10.9, -16.1 - i * .24, 13.1, i * .17, (i + 1) * .17, [.74, .70, .64]);
  fill(-18.3, 10.9, -16.1, 13.1);

  // The other building
  base.box(56, -17.5, 81, -3.5, 0, 9.6, [.86, .68, .52], 7, [.46, .50, .52]); base.box(55.6, -17.9, 81.4, -3.1, 9.6, 10, BRICK); fill(56, -17.5, 81, -3.5);
  base.box(66.2, -19.4, 70.8, -17.5, 2.9, 3.15, BRICK); base.box(67.4, -17.56, 69.6, -17.4, 0, 2.4, [.22, .30, .33]);
  for (const x of [66.5, 70.5]) { base.post(x, -19.1, .14, 0, 2.9, [.93, .88, .78]); fill(x - .14, -19.24, x + .14, -18.96); }
  const ac = words('Academic Building', 48, '#fff', '#c4502f'); base.quad([66.4, 3.3, -17.62], [70.6, 3.3, -17.62], [70.6, 3.95, -17.62], [66.4, 3.95, -17.62], [1, 1, 1], 1, ac.r);

  // Codes on the floor
  for (const c of CODES) { base.flat(c.x - .19, c.v - .19, c.x + .19, c.v + .19, .006, [.95, .93, .9]); base.flat(c.x - .16, c.v - .16, c.x + .16, c.v + .16, .012, [1, 1, 1], 1, qr); }

  // Trees and bushes, clear of the ways
  const clear = (x, v) => min(...EDGES.filter(e => e.kind < 2).map(e => { const a = NODES[e.a], b = NODES[e.b], k = cl(((x - a.x) * (b.x - a.x) + (v - a.v) * (b.v - a.v)) / e.m ** 2); return hypot(x - mix(a.x, b.x, k), v - mix(a.v, b.v, k)); }));
  const off = (x, v, [a, b, c, d], g) => x < a - g || x > c + g || v < b - g || v > d + g, trees = [];
  for (let i = 0; i < 900 && trees.length < 88; i++) {
    const x = mix(-42, 79, luck()), v = mix(-57, 21, luck());
    if (clear(x, v) < 3.6 || !off(x, v, [-14.4, -4, 16, 18.5], 4) || !off(x, v, [-18.4, 10.8, -14.4, 13.2], 3) || !off(x, v, [55, -20, 82, -3], 4) || trees.some(t => hypot(t[0] - x, t[1] - v) < 5)) continue;
    trees.push([x, v]); const s = .85 + luck() * .6, g = luck(), kind = luck(), flame = kind > .80, col = flame ? [.90, mix(.27, .38, g), .20] : [mix(.13, .24, g), mix(.34, .47, luck()), mix(.32, .38, g)], bark = [.24, .24, .28];
    if (kind < .14) { base.ball(x, .42 * s, v, .95 * s, .6 * s, col, .1, i); fill(x - .6 * s, v - .6 * s, x + .6 * s, v + .6 * s); continue; }
    fill(x - .22, v - .22, x + .22, v + .22);
    if (kind < .34) { // a palm
      const H = 5.4 * s, lx = (luck() - .5) * 1.2, lv = (luck() - .5) * 1.2; let p = [x, 0, v]; for (let k = 1; k <= 4; k++) { const q = [x + lx * (k / 4) ** 2, H * k / 4, v + lv * (k / 4) ** 2]; base.post((p[0] + q[0]) / 2, (p[2] + q[2]) / 2, .15 - .02 * k, p[1], q[1], bark, 5); p = q; }
      for (let k = 0; k < 8; k++) { const a = k * PI / 4 + g, r = 1.25, o = (d, y, w) => [p[0] + sin(a) * d + cos(a) * w, p[1] + y, p[2] + cos(a) * d - sin(a) * w], up = [p[0], -99, p[2]], c = tone(col, .3); base.tri(o(0, 0, 0), o(r, .45, -.32), o(r, .45, .32), c, up); base.tri(o(r, .45, -.32), o(r, .45, .32), o(r * 2, -.55, 0), c.map(q => q * .88), up); } continue; }
    base.post(x, v, .17 * s, 0, 2 * s, bark, 5); const crown = (dx, y, dv, r, h, k) => base.ball(x + dx * s, y * s, v + dv * s, r * s, h * s, tone(col, .16).map(q => q * k), .1, i + r * 9);
    if (flame) { crown(0, 2.75, 0, 1.9, .62, .9); crown(.9, 3.05, .5, 1.2, .5, 1.08); crown(-.7, 3.3, -.4, 1.1, .5, 1.12); } else { crown(0, 2.9, 0, 1.5, 1.2, .92); crown(.7, 2.5, .4, .95, .8, .82); crown(-.5, 3.6, -.3, .9, .8, 1.14); }
  }
  // Grass in clumps, leaning with the wind; a few red petals under the flame trees
  for (let i = 0; i < 9000; i++) {
    const x = mix(-44, 81, luck()), v = mix(-59.5, 23, luck()), thick = .5 + .5 * sin(x * .31 + 2 * sin(v * .17)) * cos(v * .27 + x * .11), l = luck(), r = luck(); if (l > thick * .75 + .12 || clear(x, v) < (r < .5 ? 2.5 : 1.7) || !off(x, v, [-14.4, 0, 16, 18.5], .35) || !off(x, v, [-18.4, 10.8, -14.4, 13.2], .35) || !off(x, v, [-4, -5, 4, 0], .1) || !off(x, v, [56, -19.4, 81, -3.5], .3)) continue;
    const near = min(...EDGES.filter(e => !e.kind).map(e => { const a = NODES[e.a], b = NODES[e.b], k = cl(((x - a.x) * (b.x - a.x) + (v - a.v) * (b.v - a.v)) / e.m ** 2); return hypot(x - mix(a.x, b.x, k), v - mix(a.v, b.v, k)); })); if (near < 2.5) continue;
    const c = tone([.30, .50, .42], .25), H = .16 + .34 * thick * luck(), tip = luck() < .05 ? [.95, .42, .26] : c.map((q, k) => q * 1.35 + [.10, .06, 0][k]);
    for (let b = 0; b < 3; b++) { const a = luck() * PI, w = .035 + .03 * luck(), ox = (luck() - .5) * .3, ov = (luck() - .5) * .3, y = H * (.7 + .5 * luck()), up = [0, 1, 0]; grass.v([x + ox - w * cos(a), -.03, v + ov - w * sin(a)], up, c.map(q => q * .8), 11); grass.v([x + ox + w * cos(a), -.03, v + ov + w * sin(a)], up, c.map(q => q * .8), 11); grass.v([x + ox, y, v + ov], up, tip, 11, 0, y * 2.2); }
  }
  // Benches by the forecourt
  for (const x of [-6.6, 5]) { base.box(x, -4.2, x + 1.7, -3.7, .38, .46, WOOD); for (const k of [.1, 1.5]) base.box(x + k, -4.15, x + k + .1, -3.75, 0, .38, METAL); fill(x, -4.2, x + 1.7, -3.7); }

  // Names on the floor, as on a floor plan (only seen from above)
  const name = (text, x, v, h) => { const s = words(text, 44, 'rgba(38,24,20,.86)', null, 4), w = h * s.w / s.h; names.flat(x - w / 2, v - h / 2, x + w / 2, v + h / 2, .02, [.5, .4, .35], 10, s.r); };
  name('Reception', -5.7, 14.3, .95); name('Library', 12.4, 13.5, 1.15); name('Startup Incubation', -10.7, 5.6, .72); name('Toilet', -12.3, 16.5, .85); name('Lift', -3.3, 5.4, .8); name('Stairs', -16.2, 12, .7);
  name('Main Gate', 6.2, -56.6, 1.5); name('Administrative Building', 0, -3, 1.05); name('Academic Building', 68.4, -21.6, 1.3);
  return {base, upper, names, gate, grass, shaft};
}
const LAMPS = [[0, 1.6], [0, 4.6], [0, 7.6], [0, 10.6], [-3.6, 12], [-7.8, 12], [-12, 12], [-16.2, 12], [3.6, 12], [7, 12], [-3.6, 6], [3.6, 6], [-5.7, 15.6], [-12.4, 15.4], [-10.5, 2.4], [-10.5, 7], [12, 7.9], [12, 12], [12, 15.4]];
/** Inside a building the GPS is no use. */
let indoors = (x, v) => x > -14.4 && x < 16 && v > 0 && v < 18.5 || x > -18.4 && x < 0 && v > 10.8 && v < 13.2;

// ---- Walking to a place that was pointed at: over a coarse grid, then the corners cut ----
const PC = .4, PW = Math.ceil(GW * CELL / PC), PH = Math.ceil(GH * CELL / PC); let WAYS = null;
function findWalk(ax, av, bx, bv) {
  if (!WAYS) { WAYS = new Uint8Array(PW * PH); for (let j = 0; j < PH; j++) for (let i = 0; i < PW; i++) WAYS[j * PW + i] = roomFor(GX + (i + .5) * PC, GV + (j + .5) * PC, .32) ? 1 : 0; }
  const cell = (x, v) => {
    const i = floor((x - GX) / PC), j = floor((v - GV) / PC); let best = -1, far = 1e9;
    for (let r = 0; r < 7 && best < 0; r++) for (let q = -r; q <= r; q++) for (let p = -r; p <= r; p++) { const a = i + p, b = j + q; if (a < 0 || b < 0 || a >= PW || b >= PH || !WAYS[b * PW + a]) continue; const d = p * p + q * q; if (d < far) { far = d; best = b * PW + a; } }
    return best;
  };
  const s = cell(ax, av), g = cell(bx, bv); if (s < 0 || g < 0) return null;
  const cost = new Float32Array(PW * PH).fill(1e9), from = new Int32Array(PW * PH).fill(-1), heap = [[0, s]]; cost[s] = 0;
  const gi = g % PW, gj = floor(g / PW), pop = () => { const top = heap[0], end = heap.pop(); if (heap.length) { let i = 0; for (;;) { let k = 2 * i + 1; if (k >= heap.length) break; if (k + 1 < heap.length && heap[k + 1][0] < heap[k][0]) k++; if (heap[k][0] >= end[0]) break; heap[i] = heap[k]; i = k; } heap[i] = end; } return top[1]; };
  const push = (f, n) => { let i = heap.push(0) - 1; while (i) { const k = i - 1 >> 1; if (heap[k][0] <= f) break; heap[i] = heap[k]; i = k; } heap[i] = [f, n]; };
  while (heap.length) {
    const n = pop(); if (n === g) break; const i = n % PW, j = floor(n / PW);
    for (const [p, q, c] of [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.42], [1, -1, 1.42], [-1, 1, 1.42], [-1, -1, 1.42]]) {
      const a = i + p, b = j + q; if (a < 0 || b < 0 || a >= PW || b >= PH) continue; const m = b * PW + a; if (!WAYS[m] || p && q && (!WAYS[j * PW + a] || !WAYS[b * PW + i])) continue;
      const d = cost[n] + c; if (d < cost[m]) { cost[m] = d; from[m] = n; push(d + hypot(a - gi, b - gj), m); }
    }
  }
  if (g !== s && from[g] < 0) return null;
  const pts = []; for (let n = g; n >= 0; n = from[n]) pts.unshift([GX + (n % PW + .5) * PC, GV + (floor(n / PW) + .5) * PC]);
  const free = ([a, b], [c, d]) => { const l = hypot(c - a, d - b); for (let k = 0; k <= l; k += .15) if (!roomFor(a + (c - a) * k / l, b + (d - b) * k / l, .28)) return false; return true; };
  const out = [pts[0]]; let i = 0; while (i < pts.length - 1) { let k = min(pts.length - 1, i + 60); while (k > i + 1 && !free(pts[i], pts[k])) k--; out.push(pts[k]); i = k; }
  if (roomFor(bx, bv, .28)) out[out.length - 1] = [bx, bv];
  return out.slice(1);
}
