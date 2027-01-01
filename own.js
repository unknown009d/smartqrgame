'use strict';
// At `/` it is the campus that was published in the editor, or the one that comes with it;
// `?campus=original` is always the one that comes with it, `?campus=simulator` the legacy demo,
// or `?campus=<id>` / `?campus=nielit` for an editor campus.
const Own = {
  id: (() => { const q = new URLSearchParams(location.search).get('campus'); return q === 'simulator' ? null : (q || 'nielit'); })(), get on() { return !!this.id; }, L: null, place: null, scene: null, seen: [],
  /** The campus that was published in the editor. The folder, where there is one, knows whether it still is. */
  async live() { const there = await Store.list(); if (there && !there.levels.some(z => z.id === 'live')) return null; const q = await Store.get('live'); if (!q) return null; sound(structuredClone(q)); return q; },
  /** Reads it, and puts its map in place of the usual one. False if it isn't kept in this browser. */
  async load(you, rest) { // [rest]: a moment for the browser, so that the page doesn't look dead
    let raw = null; if (this.id === 'original') raw = nielitCampus(); else if (this.id === 'nielit') { raw = await this.live().catch(() => null) || nielitCampus(); } else raw = await Store.get(this.id); if (!raw) return false; const L = sound(renewed(renamed(raw)) || raw); await rest?.(); this.L = L; const place = this.place = new Place(L); this.ys = place.ys;
    for (const k in NODES) delete NODES[k]; const num = {}; L.points.forEach((p, i) => { num[p.id] = i + 1; NODES[i + 1] = {id: i + 1, x: p.x, v: p.v, f: p.f, name: p.name, type: p.type}; });
    EDGES.splice(0, EDGES.length, ...L.paths.map(p => { const a = NODES[num[p.a]], b = NODES[num[p.b]], up = abs(this.ys[a.f] - this.ys[b.f]), kind = a.f === b.f ? {road: 0, path: 1}[p.kind] ?? 2 : p.kind === 'lift' || p.kind !== 'stairs' && [a.type, b.type].includes('LIFT') ? 3 : 4; return {a: a.id, b: b.id, kind, closed: !!p.closed, was: !!p.closed, m: kind === 3 ? 6 + up : kind === 4 ? up * 2.4 : max(.1, hypot(a.x - b.x, a.v - b.v))}; }));
    CODES.splice(0, CODES.length, ...L.points.filter(p => p.code).map(p => ({node: num[p.id], x: p.code[0], v: p.code[1], f: p.f}))); PLACES.splice(0, PLACES.length, ...L.points.filter(p => p.go).map(p => num[p.id]));
    solidAt = (x, v) => place.hit(x, v, .02, you.y); indoors = (x, v) => place.indoors(x, v, you.y); roomFor = (x, v, r = .24) => !place.hit(x, v, r, you.y); findWalk = (a, b, c, d) => this.walk(a, b, c, d, you);
    // What the app has a name for, and where it is
    this.seen = L.objects.filter(o => recipe(L, o.m).seen && !recipe(L, o.m).walks).map(o => { const d = recipe(L, o.m), e = made(L, o), s = scaleOf(o), y = footOf(L, o, this.ys), q = e.solid.length && (d.solid || d.seen === 'Post' || d.seen === 'Plant') ? e.solid[0] : [e.box[0], e.box[2], e.box[3], e.box[5], e.box[1], e.box[4]], r = o.r * RAD, c = cos(r), z = sin(r); return {kind: d.seen.toLowerCase(), id: o.id, f: o.f, x: o.x, v: o.v, r: hypot(e.box[3] - e.box[0], e.box[5] - e.box[2]) / 2 * max(s[0], s[2]), top: min(1.9, e.box[4] * s[1]), low: y - this.ys[o.f] - upAt(L, o.f, o.x, o.v) + max(0, q[4]) * s[1],
      /** The nearest bit of it. */
      near: (x, v) => { const dx = x - o.x, dv = v - o.v, a = cl(dx * c - dv * z, q[0] * s[0], q[2] * s[0]), b = cl(dx * z + dv * c, q[1] * s[2], q[3] * s[2]); return [o.x + a * c + b * z, o.v - a * z + b * c]; }}; }).filter(q => q.low < 1.2);
    const s = L.start; Object.assign(you, {x: s.x, v: s.v, y: this.ys[s.f || 0] || 0, f: s.f || 0, h: s.h || 0}); return true;
  },
  /** The floor under somebody, as high as it ought to be on this storey. */
  level(p) { return this.ys[p.f] + upAt(this.L, p.f, p.x, p.v); },
  dress(scene) { this.scene = scene; scene.load(this.L); scene.swing = this.place.swing; scene.bigSwing = this.place.bigSwing; scene.swivel = this.place.swivel; scene.lifts = new Map(this.place.lifts.map(t => [t.o.id, t])); scene.side = id => this.place.doors.find(d => d.o.id === id)?.side ?? 1; },
  tick(dt, you) { this.place.tick(dt, you); you.f = this.place.floorAt(you.y); if (this.scene) { this.scene.time += dt; const off = Sky.powerOff(); this.fan = cl((this.fan ?? (off ? 0 : 1)) + (off ? -dt / 9 : dt / 5)); this.scene.fans = (this.scene.fans || 0) + dt * this.fan ** 1.5; } }, // after midnight the fans run down
  /** Cached floor-0 road, lawn, and kerb geometry for road-aware pathfinding. */
  prepRoad() {
    const L = this.L; if (!L) return null;
    if (this.road_?.L === L) return this.road_;
    const paved = [], lawns = [], kerbs = [], pavedSet = new Set(['road', 'path', 'paver', 'concrete', 'tile', 'marble', 'parking']);
    const boxOf = (pts, pad = 0) => {
      let x0 = Infinity, v0 = Infinity, x1 = -Infinity, v1 = -Infinity;
      for (const [x, v] of pts) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (v < v0) v0 = v; if (v > v1) v1 = v; }
      return [x0 - pad, v0 - pad, x1 + pad, v1 + pad];
    };
    for (const a of L.areas) {
      if (a.f !== 0 || !a.pts?.length) continue;
      if (a.m === 'lawn' && a.over) lawns.push({a, box: boxOf(a.pts, a.w ? a.w / 2 : 0)});
      else if (pavedSet.has(a.m)) paved.push({a, box: boxOf(a.pts, a.w ? a.w / 2 : 0)});
    }
    for (const w of L.walls) {
      if (w.f !== 0 || !(w.k === 'kerb' || w.k === 'kerb2' || w.k === 'hedge')) continue;
      const [ax, av] = w.a, [bx, bv] = w.b, dx = bx - ax, dv = bv - av, l2 = dx * dx + dv * dv || 1;
      kerbs.push({ax, av, dx, dv, l2, x0: min(ax, bx) - .55, v0: min(av, bv) - .55, x1: max(ax, bx) + .55, v1: max(av, bv) + .55});
    }
    return this.road_ = {L, paved, lawns, kerbs, cache: new Map()};
  },
  inArea_(a, x, v) {
    const pts = a.pts;
    if (!a.w) {
      let ins = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const [xi, yi] = pts[i], [xj, yj] = pts[j];
        if (((yi > v) !== (yj > v)) && (x < (xj - xi) * (v - yi) / (yj - yi) + xi)) ins = !ins;
      }
      return ins;
    }
    const r = a.w / 2;
    for (let i = 0; i + 1 < pts.length; i++) {
      const [ax, av] = pts[i], [bx, bv] = pts[i + 1], dx = bx - ax, dv = bv - av, l2 = dx * dx + dv * dv || 1;
      const t = cl(((x - ax) * dx + (v - av) * dv) / l2, 0, 1);
      if (hypot(x - (ax + dx * t), v - (av + dv * t)) <= r) return true;
    }
    return false;
  },
  /** Surface cost multiplier on floor 0: 1 on paved road/path, 8 on lawn/grass, 12 on/beside a kerb or hedge. */
  roadPen(x, v) {
    const R = this.prepRoad(); if (!R) return 1;
    for (const k of R.kerbs) {
      if (x < k.x0 || x > k.x1 || v < k.v0 || v > k.v1) continue;
      const t = cl(((x - k.ax) * k.dx + (v - k.av) * k.dv) / k.l2, 0, 1);
      if (hypot(x - (k.ax + k.dx * t), v - (k.av + k.dv * t)) < .50) return 12;
    }
    for (const q of R.lawns) {
      const b = q.box; if (x < b[0] || x > b[2] || v < b[1] || v > b[3]) continue;
      if (this.inArea_(q.a, x, v)) return 8;
    }
    for (const q of R.paved) {
      const b = q.box; if (x < b[0] || x > b[2] || v < b[1] || v > b[3]) continue;
      if (this.inArea_(q.a, x, v)) return 1;
    }
    return 8;
  },
  onRoad(x, v) { return this.roadPen(x, v) === 1; },
  /** True if the straight segment (x0,v0)->(x1,v1) at height y doesn't hit any solid box. */
  clearLine(x0, v0, x1, v1, y, r = .14, head = 1.7) {
    const d = hypot(x1 - x0, v1 - v0), n = max(1, Math.ceil(d / .12));
    for (let i = 1; i <= n; i++) {
      const t = i / n;
      if (this.place.hit(mix(x0, x1, t), mix(v0, v1, t), r, y, head)) return false;
    }
    return true;
  },
  /** Which way to walk to a place on the same floor: over squares of 40 cm. */
  walk(...a) { const job = this.route(...a); let q; do q = job.next(); while (!q.done); return q.value; },
  /** The same, a little at a time: it stops for a moment every few squares, so that nobody has to wait for it. */
  *route(ax, av, bx, bv, you) {
    const G = .4, base = this.ys[you.f], ok = new Map(), high = new Map(), at = (i, j) => { const k = key(i, j); let q = high.get(k); if (q === undefined) high.set(k, q = this.place.ground(i * G, j * G, base + .1)); return q; }, lie = (i, j) => you.f ? 0 : landAt(this.L, i * G, j * G), key = (i, j) => i * 8192 + j + 4096, can = (i, j) => { const k = key(i, j); let q = ok.get(k); if (q === undefined) ok.set(k, q = !this.place.hit(i * G, j * G, .22, at(i, j)) && abs(at(i, j) - base - lie(i, j)) < .6 && at(i, j) - base - lie(i, j) > -.2 /* not through an open drain */); return q; };
    const R = you.f === 0 ? this.prepRoad() : null, down = R && min(landAt(this.L, ax, av), landAt(this.L, bx, bv)) < -1.6, pen = R ? (i, j) => { if (down && landAt(this.L, i * G, j * G) < -.4) return 1.2; const k = key(i, j); let q = R.cache.get(k); if (q === undefined) R.cache.set(k, q = this.roadPen(i * G, j * G) * (landAt(this.L, i * G, j * G) < -1.6 ? 3 : 1)); return q; /* nobody is led through a hollow if there's a way round it */ } : () => 1;
    const start = (x, v) => {
      const i = round(x / G), j = round(v / G), list = [];
      for (let r = 0; r < 6; r++) for (let p = -r; p <= r; p++) for (let q = -r; q <= r; q++) if (max(abs(p), abs(q)) === r && can(i + p, j + q)) list.push([i + p, j + q, hypot((i + p) * G - x, (j + q) * G - v)]);
      list.sort((a, b) => a[2] - b[2]);
      const open = list.filter(([ci, cj]) => can(ci + 1, cj) || can(ci - 1, cj) || can(ci, cj + 1) || can(ci, cj - 1));
      const pool = open.length ? open : list;
      for (const [ci, cj] of pool) { const gy = at(ci, cj); if (this.clearLine(x, v, ci * G, cj * G, gy, .12)) return [ci, cj]; }
      for (const [ci, cj] of pool) { const gy = at(ci, cj); if (this.clearLine(x, v, ci * G, cj * G, gy + 1.15, .08, .50)) return [ci, cj]; }
      return pool[0] ? [pool[0][0], pool[0][1]] : null;
    }, s = start(ax, av), g = start(bx, bv); if (!s || !g) return null;
    const cost = new Map(), from = new Map(), heap = [], push = q => { let i = heap.push(q) - 1; while (i) { const k = i - 1 >> 1; if (heap[k][0] <= q[0]) break; heap[i] = heap[k]; i = k; } heap[i] = q; }, pop = () => { const top = heap[0], end = heap.pop(); if (heap.length) { let i = 0; for (;;) { let k = 2 * i + 1; if (k >= heap.length) break; if (k + 1 < heap.length && heap[k + 1][0] < heap[k][0]) k++; if (heap[k][0] >= end[0]) break; heap[i] = heap[k]; i = k; } heap[i] = end; } return top; }; let got = false; const far = cl(hypot(s[0] - g[0], s[1] - g[1]) / 130, 1, 4); /* far away: a good way at once rather than the best one after a long search */
    cost.set(key(...s), 0); heap.push([0, ...s]); let n = 0;
    const done = new Set();
    while (heap.length && n < 200000) { const [, i, j] = pop(), here = key(i, j); if (done.has(here)) continue; done.add(here); if (!(++n % 100)) yield; if (i === g[0] && j === g[1]) { got = true; break; } const c0 = cost.get(here); for (const [p, q, c] of [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.42], [1, -1, 1.42], [-1, 1, 1.42], [-1, -1, 1.42]]) { const a = i + p, b = j + q; if (!can(a, b) || abs(at(a, b) - at(i, j)) > .32 || p && q && (!can(a, j) || !can(i, b))) continue; const k = key(a, b); if (done.has(k)) continue; const d = c0 + c * pen(a, b); if (d < (cost.get(k) ?? 1e9)) { cost.set(k, d); from.set(k, [i, j]); push([d + far * hypot(a - g[0], b - g[1]), a, b]); } } } if (!got) return null;
    let p = g; const cells = [g]; while (from.has(key(...p))) { p = from.get(key(...p)); cells.unshift(p); } const clear = (a, b) => { const l = hypot(b[0] - a[0], b[1] - a[1]), m = Math.ceil(l * 2) || 1, lim = max(pen(...a), pen(...b)); let was = null; for (let i = 0; i <= m; i++) { const q = [round(mix(a[0], b[0], i / m)), round(mix(a[1], b[1], i / m))]; if (!can(...q) || pen(...q) > lim || was !== null && abs(at(...q) - was) > .32) return false; was = at(...q); } return this.clearLine(a[0] * G, a[1] * G, b[0] * G, b[1] * G, max(at(...a), at(...b)), .18); }; const out = []; let k = 0; while (k < cells.length - 1) { yield; let e = min(cells.length - 1, k + 60); while (e > k + 1 && !clear(cells[k], cells[e])) e--; out.push([cells[e][0] * G, cells[e][1] * G]); k = e; } return out.length ? out : [[bx, bv]];
  },
  /** What's before their feet, of the things the app has a name for: the nearest bit of each. */
  ahead(you) { const out = [], s = sin(you.h), c = cos(you.h); for (const o of this.seen) { if (o.f !== you.f || hypot(o.x - you.x, o.v - you.v) > 4 + o.r) continue; for (let d = .5; d < 3.4; d += .35) { const x = you.x + s * d, v = you.v + c * d, [a, b] = o.near(x, v); if (hypot(a - x, b - v) < .5) { out.push({kind: o.kind, id: o.id, top: o.top, f: o.f, x: a, v: b, edge: true}); break; } } } return out; },
  /** The place somebody means: the one with most of its words in what they said. */
  called(s) { if (/ (where am i|front of me|which way|right way|joke|bored|thank you|who are you) /.test(s)) return null; let best = null, most = 0; const bare = n => NODES[n].name.replace(/ \(.* Floor\)/, ''), few = new Set(['the', 'of', 'and', 'near', 'building', 'block', 'room', 'floor', 'to', 'in', 'a', 'at', 'centre', 'center']); for (const n of PLACES) { const w = NODES[n].name.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(Boolean); let k = 0; for (const q of w) if (s.includes(` ${q} `) || q.length > 4 && s.includes(` ${q.slice(0, 5)}`)) k += few.has(q) ? /^(the|of|and|to|in|a|at)$/.test(q) ? 0 : .2 : 1; k -= bare(n).split(' ').length * .01; if (k > most + 1e-6 && k > .5 || best && abs(k - most) < 1e-6 && bare(n) === bare(best) && NODES[n].f === App.you.f) { most = k; best = n; } /* of two with the same name, the one on this floor */ } if (!best && / (washroom|bathroom|restroom) /.test(s)) best = PLACES.filter(n => /toilet/i.test(NODES[n].name)).sort((a, b) => abs(NODES[a].f - App.you.f) - abs(NODES[b].f - App.you.f))[0]; if (!best && / (way out|exit|outside|home) /.test(s)) best = PLACES.find(n => NODES[n].type === 'GATE'); return best || null; },
  /** Writing the phone is held up to: what it says, the closest first. */
  writing(you) {
    const out = []; for (const o of this.L.objects) if (o.f === you.f && hypot(o.x - you.x, o.v - you.v) < 5) { const d = recipe(this.L, o.m), e = made(this.L, o), s = scaleOf(o); for (const t of e.tags) { const text = (t.text ?? (t.line === undefined ? o.t ?? d.text ?? '' : (o.t ?? d.text).split('\n')[t.line]))?.replace(/\n/g, '. ').trim(); if (!text) continue; const [x, v] = local(o, t.x * s[0], t.v * s[2]), h = o.r * RAD + (t.r || 0), dx = you.x - x, dv = you.v - v, l = hypot(dx, dv) || 1, far = min(4.5, .8 + t.h * s[1] * 14); if (l > far || (dx * sin(h) + dv * cos(h)) / l < .35 || abs(ang(atan2(-dx, -dv) - you.h)) > 28 * RAD || room(you.x, you.v, atan2(-dx, -dv), l) < l - .5) continue; out.push([l, text]); } }
    return out.sort((a, b) => a[0] - b[0]).map(q => q[1]).filter((t, i, a) => a.indexOf(t) === i).slice(0, 3);
  },
  /** The room somebody stands in: its cells for the map, and its name. Doors count as shut; low boards and railings don't make a room. Null out in the open. */
  roomAt(you) {
    const D = .25, key = (x, v) => floor(x / D) + ',' + floor(v / D), {x, v, f} = you, was = this.room_; if (was && was.L === this.L && was.f === f && was.set.has(key(x, v))) { if (was.none) return null; if (was.near.length > 1) was.call(x, v); return was; }
    if (was && was.L === this.L && was.f === f && was.none && hypot(was.x - x, was.v - v) < .6) return null;
    const L = this.L, walls = (this.shut_ ??= {})[f] ??= (() => { const out = new Set(); for (const w of L.walls) { const S = styleOf(w); if (w.f !== f || (w.h || S.h || 3) < 1.2 || w.k === 'fence') continue; const {l, ux, uv} = wallLine(w); for (let q = 0; q <= l; q += D / 3) out.add(key(w.a[0] + ux * q, w.a[1] + uv * q)); } return out; })();
    const set = new Set(), todo = [[floor(x / D), floor(v / D)]]; let open = !this.place.indoors(x, v, you.y); while (todo.length && !open) { const [i, j] = todo.pop(), k = i + ',' + j; if (set.has(k) || walls.has(k) && set.size) continue; set.add(k); if (set.size > 9000) { open = true; break; } todo.push([i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]); }
    if (open) { this.room_ = {L, f, x, v, none: true, set: new Set()}; return null; }
    const plain = t => t.replace(/ \((Ground|First|Second|Third) Floor\)$/, ''), near = Object.keys(NODES).map(Number).filter(n => NODES[n].f === f && NODES[n].name && set.has(key(NODES[n].x, NODES[n].v))), hall = near.some(n => ['LIFT', 'STAIRCASE', 'JUNCTION', 'BUILDING_ENTRANCE'].includes(NODES[n].type)), rooms = near.filter(n => NODES[n].type === 'ROOM');
    const rows = new Map(); for (const k of set) { const [i, j] = k.split(',').map(Number); (rows.get(j) || rows.set(j, []).get(j)).push(i); } const cells = []; for (const [j, r] of rows) { r.sort((a, b) => a - b); let a = r[0], z = a; for (const i of [...r.slice(1), null]) { if (i === z + 1) { z = i; continue; } cells.push([a * D, j * D, (z + 1) * D, (j + 1) * D]); a = z = i; } }
    const room = {L, f, x, v, set, cells, near: hall ? [] : rooms.length ? rooms : near.filter(n => !/desk/.test(NODES[n].name)), name: hall ? ['Ground floor', 'First floor', 'Second floor', 'Third floor'][f] || '' : '', call(x, v) { const n = this.near.reduce((a, b) => a === undefined || hypot(NODES[b].x - x, NODES[b].v - v) < hypot(NODES[a].x - x, NODES[a].v - v) ? b : a, undefined); if (n !== undefined) { this.node = n; this.name = plain(NODES[n].name).split(',')[0]; } }}; room.call(x, v); return this.room_ = room;
  },
  /** This floor, on the map. */
  chart(g, X, Y, s, you, [ground, road, path, floor_, far, wall], lit) {
    const f = you.f, shape = (p, c) => { g.fillStyle = c; g.beginPath(); p.forEach((q, i) => i ? g.lineTo(X(q[0]), Y(q[1])) : g.moveTo(X(q[0]), Y(q[1]))); g.closePath(); g.fill(); }, L = this.L; if (f) { g.globalAlpha = .45; }
    for (const a of L.areas) if (a.f === 0 && a.m !== 'forest' && !a.hush) { const c = {road, parking: road, path, paver: path}[a.m] ?? (['lawn', 'earth', 'water'].includes(a.m) ? null : floor_); if (c) for (const p of areaPieces(a)) shape(p, c); } g.globalAlpha = 1; if (f) for (const a of L.areas) if (a.f === f) for (const p of areaPieces(a)) shape(p, floor_);
    if (lit) { g.fillStyle = lit[1]; g.beginPath(); for (const [x1, v1, x2, v2] of lit[0]) g.rect(X(x1), Y(v2), (x2 - x1) * s, (v2 - v1) * s); g.fill(); }
    const gaps = openingsOf(L, f); g.strokeStyle = wall; g.lineCap = 'butt'; for (const w of L.walls) if (w.f === f && !['kerb', 'kerb2', 'jungle'].includes(w.k)) { const {l, ux, uv} = wallLine(w); g.lineWidth = max(1, (w.k === 'fence' || w.k === 'hedge' ? .12 : .24) * s); let at = 0; const run = (a, b) => { if (b - a < .02) return; g.beginPath(); g.moveTo(X(w.a[0] + ux * a), Y(w.a[1] + uv * a)); g.lineTo(X(w.a[0] + ux * b), Y(w.a[1] + uv * b)); g.stroke(); }; for (const q of gapsIn(L, w, gaps)) { if (q[2] > .5) continue; run(at, q[0]); at = max(at, q[1]); } run(at, l); } g.lineCap = 'round';
    for (const o of L.objects) if (recipe(L, o.m).hole && o.f <= f && f <= (recipe(L, o.m).lift ? topOf(L, o) : o.f + 1)) { const [w, d] = recipe(L, o.m).hole.map(q => q / 2), p = [[-w, -d], [w, -d], [w, d], [-w, d]].map(q => local(o, ...q)); shape(p, far); }
  },
  bounds() { const L = this.L, p = L.points.filter(q => q.f === 0).map(q => [q.x, q.v]), z = [...p, ...L.walls.filter(w => !w.f && !/fence|hedge|kerb|boundary|jungle/.test(w.k)).flatMap(w => [w.a, w.b]).filter(a => p.some(b => hypot(a[0] - b[0], a[1] - b[1]) < 30))]; if (z.length < 2) return reach(L, 4); const x = z.map(q => q[0]), v = z.map(q => q[1]); return [min(...x) - 6, min(...v) - 6, max(...x) + 6, max(...v) + 6]; },
};
/** "up to the first floor", as the app says it. */
const floorWords = n => ['the ground floor', 'the first floor', 'the second floor', 'the third floor', 'the fourth floor', 'the fifth floor', 'the sixth floor', 'the seventh floor'][n] || `floor ${n}`;
const climbWords = l => { const a = NODES[l.a].f, b = NODES[l.b].f; return `${b > a ? 'up' : 'down'} to ${floorWords(b)}`; };
