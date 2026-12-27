'use strict';
// The people of the campus by day: they come, work, eat, sit round a fire and go home by the clock of this world (sky.js), so
// whoever looks in at any hour finds what belongs to it. One can say hi to them, ask, or make fun of them. They only
// ever speak in subtitles. After midnight there is nobody (haunt.js). Nothing is kept from one visit to the next.
const Folk = {
  all: [], by: {}, ready: false, awake: false, // [awake]: they have sat down at their desk, the darker talk begins
  know: new Set(), spoken: new Set(), told: new Set(), lines: [], line: 0, now: null, with: null, t: 0, chatIn: 6, cross: new Set(), errand: '', extras: null, desks: null, jobs: [], due: true,
  get here() { return Own.on && Own.L?.base === 'nielit' && !Haunt.on && !Haunt.frozen; },
  /** Where somebody can be: x, v, which way (degrees), and on what floor; sit: on something. */
  AT: {
    lobbyA: [2.3, 4.2, 40], lobbyB: [3.1, 4.9, -80], lobbyC: [2.28, 5.3, 130], ne: [-8.08, 5.8, -90, 0, 1], sw: [-15.6, 3.18, 90, 0, 1], nw: [-15.6, 5.8, 90, 0, 1], desk: [-10.15, 12.95, 90, 0, 1], sofa: [-5.1, 13.4, -90, 0, 1], books: [11, 10.8, 200],
    lunchA: [14, -13, 60], lunchB: [15.3, -13.5, -30], lunchC: [14.7, -12, 180], lunchD: [13.4, -11.8, 130], bikeA: [-17.6, -50.2, 70], bikeB: [-16.5, -49.9, -100], gate: [.2, -57.6, 165], porch: [-3, -9, 100], porter: [102.6, 47, 180],
    boss: [8.2, 1.85, 90, 2, 1], beside: [7.7, 3.2, 130, 2], head: [12.55, 6.42, 0, 2, 1], tableA: [10.93, 7.45, 90, 2, 1], tableB: [10.93, 8.85, 90, 2, 1], tableC: [14.17, 8.15, -90, 2, 1], tableD: [14.17, 8.85, -90, 2, 1], office2: [-16.02, 6.28, 90, 2, 1], office1: [-15.82, 3.47, 90, 2, 1], office3: [-8.24, 1.45, -90, 2, 1],
    fire1: [97.6, 42.6, 0, 0, 1], fire2: [99.1, 43.6, -70, 0, 1], fire3: [96.1, 43.7, 75, 0, 1], fire4: [98.6, 45.3, -140, 0, 1], tea: [-18.6, 11.6, 0, 1], tea2: [-17.4, 11.45, -30, 1], class1: [24, -3.4, 20],
    street: [-38, -68.9, 90], street2: [40, -73.2, -90], hostel: [104, 47.4, 0], up: [-5, 5.6, 180],
  },
  FIRE: [97.6, 44.1], OPEN: 570, CLOSE: 1080,
  /** Who there is: how they look, and from when on they are where. */
  CAST: [
    {id: 'Joy', g: 1, look: {hair: 'curly', skin: '#a8693e', c: '#c2542e', wear: 'shirt', legs: '#2c3448', tall: .4}, day: [[0, 'hostel'], [575, 'lobbyA'], [672, 'sw'], [780, 'lunchA'], [826, 'sw'], [936, 'tea'], [955, 'sw'], [1080, 'hostel'], [1125, 'fire1'], [1358, 'hostel']], home: 'sw'},
    {id: 'Mampi', g: 1, look: {she: true, hair: 'plait', skin: '#c08a5c', c: '#2f7f7a', c2: '#e7c25a', wear: 'kurta', tall: .3}, day: [[0, ''], [580, 'lobbyB'], [672, 'nw'], [780, 'lunchB'], [827, 'nw'], [936, 'tea2'], [955, 'nw'], [1082, '']], home: 'nw'},
    {id: 'Bikram', g: 1, look: {hair: 'short', skin: '#b87a4c', c: '#4b5f86', wear: 'shirt', beard: true, legs: '#3a3a3e', tall: .7}, day: [[0, 'hostel'], [585, 'lobbyC'], [672, 'ne'], [780, 'lunchC'], [828, 'ne'], [1080, 'hostel'], [1128, 'fire2'], [1362, 'hostel']], home: 'ne'},
    {id: 'Rupa', look: {she: true, hair: 'bun', skin: '#c8935f', c: '#8c2f52', c2: '#e2b04a', wear: 'saree', tall: .35}, pass: true, day: [[0, ''], [568, 'desk'], [782, 'lunchD'], [824, 'desk'], [1080, '']]},
    {id: 'Tuli', look: {she: true, hair: 'long', skin: '#b87f52', c: '#6b4a8c', c2: '#d8c9e6', wear: 'kurta', tall: .45}, day: [[0, ''], [592, 'sofa'], [1078, '']]},
    {id: 'Mr. Saha', look: {hair: 'bald', grey: true, skin: '#a8693e', c: '#8a7a55', wear: 'kurta', tall: .3, wide: 1.1}, day: [[0, ''], [572, 'books'], [1079, '']]},
    {id: 'Dipu', g: 2, look: {hair: 'short', skin: '#9c6238', c: '#d8a62c', wear: 'shirt', legs: '#23304a', tall: .8}, day: [[0, 'hostel'], [570, 'bikeA'], [845, 'class1'], [900, 'bikeA'], [1078, 'hostel'], [1130, 'fire3'], [1366, 'hostel']]},
    {id: 'Rana', g: 2, look: {hair: 'curly', skin: '#8f5a34', c: '#3b3f46', wear: 'shirt', legs: '#6a5a40', tall: .6}, day: [[0, 'hostel'], [574, 'bikeB'], [840, 'hostel'], [1135, 'fire4'], [1370, 'hostel']]},
    {id: 'Guard', look: {hair: 'short', skin: '#94603a', c: '#55708f', wear: 'shirt', legs: '#1f2a3a', tall: .6, beard: true}, day: [[0, 'gate']]},
    {id: 'Hostel guard', look: {hair: 'bald', skin: '#8f5a34', c: '#5d6a4a', wear: 'shirt', legs: '#2c3226', wide: 1.12, tall: .5}, day: [[0, 'porter']]},
    {id: 'Sweeper', look: {hair: 'scarf', she: true, skin: '#8a5632', c: '#b0573a', c2: '#e0a04a', wear: 'saree', tall: .2}, day: [[0, ''], [400, 'porch'], [1062, '']]},
    {id: 'Director', g: 3, look: {hair: 'spiky', skin: '#d0a071', c: '#8b8f95', wear: 'coat', shirt: '#eef0f0', legs: '#4a4d53', glasses: true, tall: .55}, pass: true, day: [[0, ''], [588, 'boss'], [690, 'head'], [750, 'boss'], [900, 'head'], [962, 'boss'], [1076, '']]},
    {id: 'Assistant', g: 3, look: {she: true, hair: 'bun', skin: '#c08a5c', c: '#3a4a5c', wear: 'kurta', c2: '#d9dde2', tall: .5}, pass: true, day: [[0, ''], [586, 'beside'], [690, 'tableA'], [750, 'beside'], [900, 'tableA'], [962, 'beside'], [1077, '']]},
    {id: 'Officer', g: 3, look: {hair: 'short', grey: true, skin: '#b87a4c', c: '#2f4a63', wear: 'coat', legs: '#23262b'}, pass: true, day: [[0, ''], [584, 'office2'], [690, 'tableB'], [752, 'office2'], [900, 'tableB'], [963, 'office2'], [1081, '']]},
    {id: 'Officer 2', name: 'Officer', g: 3, look: {hair: 'bald', skin: '#a8693e', c: '#6d6250', wear: 'shirt', beard: true, legs: '#2a2c30'}, pass: true, day: [[0, ''], [590, 'office1'], [690, 'tableC'], [751, 'office1'], [900, 'tableC'], [964, 'office1'], [1083, '']]},
    {id: 'Officer 3', name: 'Officer', g: 3, look: {she: true, hair: 'long', skin: '#c8935f', c: '#7a3d4c', c2: '#d6b98a', wear: 'saree'}, pass: true, day: [[0, ''], [589, 'office3'], [690, 'tableD'], [753, 'office3'], [900, 'tableD'], [961, 'office3'], [1084, '']]},
    {id: 'Woman', look: {she: true, hair: 'bun', skin: '#9c6238', c: '#c2257a', c2: '#e28ab4', wear: 'saree', grey: true, tall: .1}, stroll: [[-52, -69.4], [-8, -68.2]], day: [[0, ''], [370, 'street'], [1035, '']]},
  ],
  luck: n => { const q = Math.sin(n * 127.1 + 11.7) * 43758.5453; return q - floor(q); },
  start() {
    if (this.ready) return; this.ready = true; Trap.find(); const L = Own.L, P = Own.place; this.all = this.CAST.map((c, i) => ({...c, n: i, name: c.name || c.id, x: 0, v: 0, y: 0, f: 0, h: 0, go: 0, gait: 0, at: undefined, path: null, off: true, kind: 'person', day: c.day.map(([m, p]) => [m ? m + round((random() - .5) * 8) : 0, p])})); for (const p of this.all) this.by[p.id] = p;
    this.busAt = 585 + random() * 15; const taken = (x, v, f) => Object.values(this.AT).some(q => (q[3] || 0) === f && hypot(q[0] - x, q[1] - v) < .5) || Lore.SEAT.some(q => !f && hypot(q[0] - x, q[1] - v) < .5) || L.objects.some(o => o.m === 'sitting' && o.f === f && hypot(o.x - x, o.v - v) < .4);
    this.extras = L.objects.filter(o => o.m === 'officechair' && o.x < 16 && o.f < 3 && !taken(o.x, o.v, o.f)).filter(() => random() < .42).map((o, i) => ({name: 'Colleague', x: o.x, v: o.v, f: o.f, y: P.ys[o.f] + upAt(L, o.f, o.x, o.v), h: o.r * RAD, look: Photos.someone(200 + i * 7 + floor(random() * 5)), pass: true, sit: true, go: 0, gait: 0, plain: 1 + i, kind: 'person'}));
    // Benches that stand together make a class
    const d = L.objects.filter(o => o.m === 'schooldesk' && o.x > 30), left = new Set(d); this.classes = []; for (const o of d) { if (!left.has(o)) continue; const k = [], todo = [o]; left.delete(o); while (todo.length) { const a = todo.pop(); k.push(a); for (const b of [...left]) if (b.f === a.f && b.r === a.r && hypot(a.x - b.x, a.v - b.v) < 3.1) { left.delete(b); todo.push(b); } } if (k.length > 5) this.classes.push(this.klass(k, this.classes.length)); }
    // The bus (bus.js) and the bikes come and go with them
    this.all.push(...Bus.start()); const bikes = L.objects.filter(o => /motorbike|scooter/.test(o.m) && o.x > -26 && o.x < -14 && o.v < -45); this.rides = [...bikes.map((o, i) => [o, 560 + i * 3.4 % 32, 1075 + i * 5 % 22])]; const ids = new Map(this.rides.map(q => [q[0].id, q])); for (const q of new Set([...P.cells.values()].flat())) if (ids.has(q.id)) (ids.get(q.id).boxes ??= []).push(q);
  },
  klass(desks, n) {
    const o = desks[0], h = o.r * RAD, s = sin(h), c = cos(h), P = Own.place, y = P.ys[o.f] + upAt(Own.L, o.f, o.x, o.v), pupils = []; desks.forEach((q, i) => { const w = (q.s?.[0] || 1) * .3; for (const k of [-1, 1]) if (random() < .72) pupils.push({x: q.x + c * k * w - s * .3, v: q.v - s * k * w - c * .3, y, f: o.f, h, look: Photos.someone(400 + n * 90 + i * 2 + (k > 0 ? 1 : 0)), sit: true}); });
    const on = q => q.x * s + q.v * c, far = max(...desks.map(on)), mx = desks.reduce((a, q) => a + q.x, 0) / desks.length, mv = desks.reduce((a, q) => a + q.v, 0) / desks.length, m = mx * s + mv * c; let t = null; for (let d = 2.6; d > .9 && !t; d -= .15) { const x = mx + s * (far - m + d), v = mv + c * (far - m + d); if (!P.hit(x, v, .3, y)) t = {name: 'Teacher', x, v, y, f: o.f, h: h + PI, look: Photos.someone(700 + n * 3), go: 0, gait: 0, pass: true, kind: 'person', teaches: true}; }
    return {n, f: o.f, x: mx, v: mv, key: [o.x, o.v], pupils, t, seen: 0};
  },
  inClass(k, m) { return (m > 600 && m < 780 || m > 825 && m < 1020) && this.luck(k.n * 3.1 + floor(m / 60)) < .72; },
  works(m = Sky.shown()) { return m > 596 && m < 778 || m > 830 && m < 1062; },
  /** What isn't there at this hour: hides it in the picture, and nobody bumps into it. */
  gone(o) { return Haunt.person(o) || this.absent.has(o.id); }, absent: new Set(),
  get hide() { return Haunt.on && Own.on ? Haunt.person : !this.ready ? null : this.empty ? o => this.gone(o) : this.absent.size ? o => this.absent.has(o.id) : null; },
  spot(k) { const q = this.AT[k], f = q[3] || 0, P = Own.place; return {x: q[0], v: q[1], h: q[2] * RAD, f, sit: !!q[4], y: P.ground(q[0], q[1], P.ys[f] + .1)}; },
  wants(p, m) { if (p.id === 'Woman' && Fortune.left) return ''; if (p.sent) return p.sent; let q = ''; for (const [t, k] of p.day) if (t <= m) q = k; return q; },
  set(p, k) { p.at = k; p.path = null; p.job = null; p.legs = null; p.go = 0; p.off = !k || k === 'hostel' || k === 'within'; p.sit = false; if (!p.off) { Object.assign(p, this.spot(k)); if (p.stroll) { p.x = -40 + random() * 28; p.v = p.stroll[0][1]; } } },
  /** On their way: on foot, and with the lift where it's another floor. */
  send(p, k) {
    const from = {x: p.x, v: p.v, f: p.f}, out = !k, to = out ? this.spot(p.bus ? 'bus' : p.n % 2 ? 'street' : 'street2') : this.spot(k); p.at = k; p.sit = false; p.legs = []; p.path = null; p.job = null;
    if (p.off) { const s = this.spot(p.was === 'hostel' || p.was === 'within' ? p.was : p.bus ? 'bus' : p.n % 2 ? 'street' : 'street2'); Object.assign(p, {x: s.x, v: s.v, y: s.y, f: 0, off: false}); from.f = 0; } p.was = k; p.end = {...to, off: out || k === 'hostel' || k === 'within', k}; const up = this.AT.up;
    if (from.f !== to.f) p.legs.push([up[0], up[1], from.f], [to.x, to.v, to.f, true]); else p.legs.push([to.x, to.v, to.f]);
  },
  move(p, dt, w) {
    if (p.id === 'Woman' && !p.off && !p.legs?.length) { Fortune.move(p, dt, w); return; }
    if (!p.path && !p.job && p.legs?.length) { const [x, v, f, lift] = p.legs[0]; if (lift) { p.x = this.AT.up[0]; p.v = this.AT.up[1]; p.f = f; p.y = Own.place.ground(p.x, p.v, Own.ys[f] + .1); } p.job = Own.route(p.x, p.v, x, v, {f}); this.jobs.push(p); return; }
    if (p.path) {
      const [tx, tv] = p.path[0], dx = tx - p.x, dv = tv - p.v, d = hypot(dx, dv), near = abs(w.y - p.y) < 1.2 ? hypot(w.x - p.x, w.v - p.v) : 99, before = near < 1.1 && (w.x - p.x) * sin(p.h) + (w.v - p.v) * cos(p.h) > .1, ahead = before && !(p.push > 0);
      // Somebody stands in their way and doesn't move: they wait a moment, then they go past with the shoulder
      if (p.push > 0) { p.push -= dt; if (near < .52) { const c = cos(p.h), z = sin(p.h), q = (w.x - p.x) * c - (w.v - p.v) * z < 0 ? -1 : 1, X = w.x + c * q * dt * 1.1, V = w.v - z * q * dt * 1.1; if (!Own.place.hit(X, V, .25, w.y)) { w.x = X; w.v = V; } } } else if (before && near < .75 && !this.busy(p)) { if ((p.stood = (p.stood || 0) + dt) > 1.3) { p.stood = 0; p.push = 2.2; if (!this.now && !this.lines.length) this.say([p.name, Talk.PAST[floor(random() * Talk.PAST.length)]]); } } else p.stood = 0;
      if (d < .22) { p.path.shift(); if (!p.path.length) { p.path = null; p.legs.shift(); if (!p.legs.length) { const e = p.end; Object.assign(p, {x: e.x, v: e.v, y: e.y, f: e.f, sit: e.sit, off: e.off, to: e.h}); if (e.sit) p.h = e.h; } } return; }
      const by = ahead ? (p.dodge ||= random() < .5 ? -1 : 1) * 1.15 : (p.dodge = 0), pace = p.runs ? 4.2 : p.look.grey ? .95 : 1.3, turn = ang(atan2(dx, dv) + by - p.h); p.h = ang(p.h + cl(turn, -4 * dt, 4 * dt)); const go = this.busy(p) ? 0 : pace * (ahead && near < .62 ? 0 : 1) * cl(1.4 - abs(turn), .1, 1), x = p.x + sin(p.h) * go * dt, v = p.v + cos(p.h) * go * dt;
      if (!ahead || !Own.place.hit(x, v, .2, p.y)) { p.x = x; p.v = v; } p.gait += go * dt; p.go += (min(1, go / 1.2) - p.go) * min(1, dt * 7); p.y += (Own.place.ground(p.x, p.v, p.y + .05) - p.y) * min(1, dt * 10);
    } else {
      if (p.stroll && !p.off && !p.legs?.length) { const t = p.stroll[p.back ? 0 : 1], to = atan2(t[0] - p.x, t[1] - p.v); if (hypot(t[0] - p.x, t[1] - p.v) < .6) p.back = !p.back; p.h = ang(p.h + cl(ang(to - p.h), -2 * dt, 2 * dt)); const go = this.busy(p) ? 0 : .7; p.x += sin(p.h) * go * dt; p.v += cos(p.h) * go * dt; p.gait += go * dt; p.go += (go / 1.4 - p.go) * min(1, dt * 5); return; }
      p.go += -p.go * min(1, dt * 7); const s = !p.sit && this.with?.g.includes(p); p.want = s ? atan2(w.x - p.x, w.v - p.v) : p.to ?? (p.at && !p.off ? this.AT[p.at]?.[2] * RAD : p.h); if (!p.sit && p.want !== undefined) p.h = ang(p.h + cl(ang(p.want - p.h), -2.4 * dt, 2.4 * dt));
    }
  },
  busy(p) { return !!p.held || this.with?.g.includes(p); },
  tick(dt, w) {
    if (!Own.on || Own.L?.base !== 'nielit') return; if (Hostel.fade) Hostel.fading(dt, w); if (!Haunt.on) Night.ears(w); if (!this.here) { if (!Haunt.her) Loop.move(w); /* the road has no end at night either */ if (this.with || this.now || this.lines.length) this.hush(); if (this.ready) { this.due = true; for (const p of this.all) p.off = true; Own.place.gone = false; } return; } if (!this.ready) this.start(); this.t += dt; this.w = w;
    const m = Sky.shown(), sweep = performance.now() - Sky.since < Sky.SWEEP; if (!sweep && Math.floor(m) !== this.min || this.due) { this.min = floor(m); const was = this.empty; this.empty = m < this.OPEN + 20 || m > this.CLOSE + 4; Own.place.gone = this.empty; if (was !== this.empty && !this.empty && this.near_(w)) Own.place.gone = true; this.absent = new Set(); for (const q of this.rides) { const off = m < q[1] || m > q[2]; if (off) this.absent.add(q[0].id); for (const b of q.boxes || []) b.off = off; } }
    if (sweep) { this.due = true; return; } if (abs(m - (this.last_ ?? m)) > 4) this.due = true; this.last_ = m; const due = this.due; this.due = false;
    for (const p of this.all) { const k = this.wants(p, m); if (due) { p.sent = ''; this.set(p, this.wants(p, m)); p.was = p.at; } else if (k !== p.at && !this.with?.g.includes(p)) this.send(p, k); if (!p.off || p.legs?.length) this.move(p, dt, w); }
    { const t = performance.now(); while (this.jobs.length && performance.now() - t < 2.5) { const p = this.jobs[0]; if (!p.job) { this.jobs.shift(); continue; } const q = p.job.next(); if (q.done) { this.jobs.shift(); p.job = null; const [x, v] = p.legs[0]; if (q.value) { p.path = q.value; if (!p.path.length) p.path = [[x, v]]; } else { p.legs = []; this.set(p, p.at); } } } }
    for (const d of Own.place.doors) { d.by = false; if (!d.shut) for (const p of this.all) if (p.path && abs(d.y - p.y) < 1 && hypot(d.o.x - p.x, d.o.v - p.v) < 1.3) { d.by = true; break; } }
    this.speak(dt); this.follow(dt, w); this.listen(dt, w); this.boss(dt, w); this.school(dt, w, m); Lore.tick(dt, w); Bus.tick(dt, w); Loop.tick(dt, w); Hostel.tick(dt, w); if (Haunt.frozen) return; if (w.f === 2) { Haunt.w = w; Photos.prepare(w); }
    const g = this.with; if (g) { const p = g.p, d = hypot(p.x - w.x, p.v - w.v); g.away = !this.now && !this.lines.length && d > .5 && abs(ang(atan2(p.x - w.x, p.v - w.v) - w.h)) > 1.05 && w.turnTo === undefined ? (g.away || 0) + dt : 0; if (d > 3.4 || abs(p.y - w.y) > 1.2 || p.off || g.away > .9) /* walked off, or turned away */ this.close(); }
  },
  near_(w) { return Own.L.objects.some(o => Haunt.person(o) && o.f === w.f && hypot(o.x - w.x, o.v - w.v) < .8); },
  // ---- Words. One line after the other: [who, what], or a pause in seconds ----
  say(...l) { this.lines.push(...l); },
  el: id => document.getElementById(id),
  hush() { Murmur.stop(); this.lines = []; this.line = 0; this.now = null; if (!Trap.on) this.el('lines').hidden = true; this.close(); },
  speak(dt) {
    if ((this.line -= dt) > 0) return; const e = this.el('lines'), t = this.lines.shift(); if (t === undefined) { if (this.now) { this.now = null; e.hidden = true; if (this.with) this.ask(); } this.line = 0; return; } if (typeof t === 'number') { this.now = {}; e.hidden = true; this.line = t; return; } if (typeof t === 'function') { t(); return; }
    const [who, what] = t; this.now = {who, t: 0}; e.replaceChildren(...(who ? [Object.assign(document.createElement('b'), {textContent: who})] : []), document.createTextNode(what)); e.hidden = false; this.line = 1.5 + what.length * .052; Murmur.say(who, what, this.line, this.w);
  },
  /** On with the next line. */
  skip() { this.line = 0; },
  /** The next one of these that hasn't been said on this visit; when all have, one of them again. */
  one(key, all) { const left = all.map((q, i) => i).filter(i => !this.told.has(key + i)), i = left.length ? left[floor(random() * left.length)] : floor(random() * all.length); this.told.add(key + i); const q = all[i]; if (q.k) this.know.add(q.k); return (q.l || q).map(t => typeof t === 'string' ? ['', t] : t); },
  // ---- Talking ----
  open(p, w) {
    const g = p.g ? this.all.filter(q => q.g === p.g && !q.off && !q.path && abs(q.y - p.y) < 1 && hypot(q.x - p.x, q.v - p.v) < 3.2) : [p]; if (!g.includes(p)) g.push(p); this.lines = []; this.now = null; this.line = 0; this.with = {p, g, n: 0, key: g.length > 1 && p.g === 1 ? 'friends' : g.length > 1 && p.g === 2 ? 'boys' : p.plain ? 'plain' : p.teaches ? 'teacher' : p.id || 'plain'}; const to = atan2(p.x - w.x, p.v - w.v); if (abs(ang(to - w.h)) > .12) w.turnTo = to; this.ask();
  },
  /** What they can say. */
  ask() {
    const b = this.el('walkbar'), g = this.with; if (!g) return; const all = g.key === 'Woman' ? Fortune.asks() : [['1', 'Hi', () => this.choose('hi')], ['2', 'Ask', () => this.choose('ask')], ['3', 'Taunt', () => this.choose('taunt')], ...(Hostel.card === 'have' && g.g.some(p => p.id === 'Dipu') ? [['5', 'Give the hostel card back', () => { Hostel.card = 'given'; this.lines = []; this.line = 0; this.know.add('ritual'); this.say(...Talk.hostel.given); }]] : []), ...(this.awake && this.know.size >= 4 ? [['4', 'Why does it feel like it’s about me?', () => this.choose('me')]] : [])];
    b.replaceChildren(...all.map(([k, t, f]) => { const q = document.createElement('button'); q.textContent = Touch.on || Pad.on ? t : `${k}  ${t}`; q.onclick = () => { q.blur(); f(); }; return q; })); b.classList.add('talks'); b.hidden = false; this.can = all;
  },
  key(k) { if (!this.with) return false; const q = this.can?.find(q => q[0] === k); if (q) { q[2](); return true; } if (k === 'escape') { this.close(); return true; } return false; },
  close() { if (!this.with) return; for (const p of this.with.g) p.to = undefined; this.with = null; const b = this.el('walkbar'); b.hidden = true; b.classList.remove('talks'); },
  /** As a group speaks: names in the lines stand for whoever is there. */
  choose(kind) {
    const g = this.with; if (!g) return; for (const p of g.g) if (p.id) this.spoken.add(p.id); this.lines = []; this.line = 0; const T = Talk[g.key] || Talk.plain, me = g.p.name, here = all => { const q = all.filter(q => (q.l || q).every(t => !t[0] || !this.by[t[0]] || g.g.some(p => p.id === t[0]))); return q.length ? q : all; }, /* only those who are there say something */ say = (key, all) => this.say(...this.one(g.key + key + g.g.length, here(all)).map(q => typeof q === 'object' && q.length === 2 && !q[0] ? [me, q[1]] : q)), id = g.g.map(p => p.id || 'x'); g.n++; this.say(...this.one('mine' + kind, kind === 'ask' && this.awake ? Talk.mine.askDark : Talk.mine[kind]), .25);
    if (id.some(q => this.cross.has(q)) && kind !== 'me') { this.say(...this.one('work', this.awake ? [...Talk.working, ...Talk.warning] : Talk.working).map(q => q[0] ? q : [me, q[1]])); return; }
    if (kind === 'hi') say('hi', T.hi); else if (kind === 'ask') say('ask', this.awake ? [...(T.dark || Talk.plain.dark), ...(random() < .25 ? T.ask : [])] : T.ask); else if (kind === 'me') { say('me', T.me || Talk.me); this.say(() => this.close()); }
    else { say('taunt', T.taunt || Talk.plain.taunt); const c = g.g.filter(p => p.home || p.g === 2); if (g.g.length > 1 && c.length) { this.say(() => { for (const p of g.g) { this.cross.add(p.id); if (p.home && p.at !== p.home) p.sent = p.home; else if (p.g === 2 && p.id === 'Rana') p.sent = 'hostel'; } this.close(); }); } else if (g.p.id) { g.p.cross = (g.p.cross || 0) + 1; if (g.p.cross > 1) this.cross.add(g.p.id); } }
    if (g.key === 'Tuli' && kind === 'ask' && this.awake && !this.errand) { this.errand = 'coffee'; } if (g.key === 'Tuli' && this.errand === 'carry') { this.errand = 'done'; this.lines = []; this.say(['Tuli', 'You really brought one. Nobody ever does.'], ['Tuli', 'Then I’ll tell you something. Did you visit the Director’s room? Did you see the frames?'], ['Tuli', 'In the last one, one chair is still empty.'], .6, ['Tuli', 'Drink something yourself. You look pale.']); this.know.add('chair'); }
  },
  // ---- What happens without being asked ----
  /** They talk among themselves, and whoever is near enough hears it. */
  listen(dt, w) {
    if (this.with || this.now || this.lines.length || Desk.on || (this.chatIn -= dt) > 0) return; this.chatIn = 2; const near = this.all.filter(p => !p.off && !p.path && abs(p.y - w.y) < 1 && hypot(p.x - w.x, p.v - w.v) < 6.5).map(p => p.id); if (near.length < 2) return;
    const m = Sky.shown(), all = Talk.chats.filter(c => c.who.every(q => near.includes(q) && !this.cross.has(q)) && (!c.dark || this.awake || m > 1110) && (!c.at || m > c.at[0] && m < c.at[1]) && !this.told.has('chat' + c.id)); if (!all.length) return; const c = all[floor(random() * all.length)]; this.told.add('chat' + c.id); if (c.k) this.know.add(c.k); this.say(...c.l); this.chatIn = 11 + random() * 10;
  },
  /** Somebody who walks behind them for long gets noticed. */
  follow(dt, w) {
    let p = null; for (const q of this.all) if (q.path && !q.off && !q.runs && abs(q.y - w.y) < 1 && hypot(q.x - w.x, q.v - w.v) < 5.5 && w.go > .3 && (w.x - q.x) * sin(q.h) + (w.v - q.v) * cos(q.h) < 0) { p = q; break; } for (const q of this.all) if (q.held && (q.held -= dt) <= 0) q.held = 0; if (!p) { this.tail = max(0, (this.tail || 0) - dt); return; } if (this.tailed !== p) { this.tailed = p; this.tail = 0; } this.tail += dt; if (this.tail < 8 || this.now) return; this.tail = 0; p.n_ = (p.n_ || 0) + 1; const late = Sky.shown() > this.CLOSE, l = Talk.follow[min(p.n_, 3) - 1]; p.held = 2.2; p.h = atan2(w.x - p.x, w.v - p.v); this.say([p.name, late && p.n_ > 1 ? 'I’m going to sleep. Stop following me.' : l[floor(random() * l.length)]]);
    if (p.n_ > 2) { p.held = .5; p.runs = true; this.shove = {t: .32, x: sin(p.h) * 3.4, v: cos(p.h) * 3.4}; }
  },
  /** He sits at his laptop, never alone, and looks up when somebody comes in. */
  boss(dt, w) {
    const d = this.by.Director, a = this.by.Assistant; if (d.off || d.path || w.f !== 2 || abs(w.y - d.y) > 1) { this.in_ = 0; return; } const inn = d.at === 'boss' ? w.x > 7 && w.x < 15.6 && w.v > .2 && w.v < 5.1 : w.x > 9.6 && w.v > 5.6 && w.v < 11; if (!inn) { this.in_ = 0; return; }
    const t = this.in_, n = this.in_ += dt; if (this.with || this.now) { if (n > 9) this.in_ = 9; return; } const said = at => t < at && n >= at;
    if (d.at === 'head') { if (said(.5)) { this.say(1.2, ['Officer', '…'], ['Director', 'We are in a meeting. Close the door, please.']); } if (said(9)) this.say(['Assistant', 'You heard him.']); if (n > 20) this.in_ = 8; return; }
    if (said(.9)) { this.say(['Director', this.met ? 'You again. Do you need anything?' : 'Do you need anything?'], .3, ['Me', this.met ? 'No. I was just… no.' : 'No. Sorry. Wrong room.']); this.met = true; w.turnTo = atan2(d.x - w.x, d.v - w.v); } if (said(12)) this.say(['Director', 'Please leave now. I’m working.']); if (said(24)) this.say(['Assistant', 'He has a meeting. Later, please.']); if (said(36)) this.say(['Director', 'Leave. Right now.']); if (n > 48) this.in_ = 11;
  },
  school(dt, w, m) {
    this.class_ = null; if (w.x < 30 || !w.f) return; for (const k of this.classes) if (k.f === w.f && abs(k.x - w.x) + abs(k.v - w.v) < 26 && this.inClass(k, m)) { const r = Own.roomAt(w), inn = r?.set?.has(floor(k.key[0] / .25) + ',' + floor(k.key[1] / .25)); k.look = (k.look || 0) + ((inn ? 1 : 0) - (k.look || 0)) * min(1, dt * 3); if (inn && !k.in && this.t - k.seen > 8 && !this.now) this.say(...this.one('class', this.awake ? [...Talk.class, ...Talk.classDark] : Talk.class)); if (inn) k.seen = this.t; k.in = inn; } else k.in = false;
  },
  // ---- In the way, in the picture ----
  things() { return this.here && this.ready ? this.all.filter(p => !p.off) : []; },
  /** Pushed away: read by main.js. */
  shoved(dt) { const s = this.shove; if (!s) return null; if ((s.t -= dt) <= 0) this.shove = null; return s; },
  offer(w = this.w) {
    if (!this.here || !this.ready || !w || Desk.on) return null; if (Lore.reading) return {fixed: true, text: 'Close', do: () => Lore.shut()}; if (this.with && this.now) return {fixed: true, mid: true, text: 'Next', do: () => this.skip()}; const busy = !!this.with; let best = null, least = busy ? .4 : .75; /* whoever looks at something else while nobody speaks can use that */ const try_ = (x, v, y, far, q) => { const d = hypot(x - w.x, v - w.v); if (d > far || abs(y - w.y) > 1.3) return; const a = d < .35 ? 0 : abs(ang(atan2(x - w.x, v - w.v) - w.h)), k = a + d * .1; if (k < least) { least = k; best = q; } };
    const m = Sky.shown(), folk = [...this.all, ...(this.works(m) ? this.extras : []), ...this.classes.filter(k => k.f === w.f && k.t && this.inClass(k, m)).map(k => k.t)]; if (!busy) for (const p of folk) if (p.id === 'Woman') { const q = !p.off && Fortune.offer(p); if (q && this.free(w, p)) try_(p.x, p.v, p.y, 2.6, q); } else if (!p.off && !(p.path && p.runs) && this.free(w, p)) try_(p.x, p.v, p.y, 2.5, {p: [p.x, p.y + (p.sit ? 1.05 : 1.35), p.v], text: 'Talk', do: () => this.open(p, w)}); Lore.offers(w, try_); Hostel.offers(w, try_); Home.offers(w, try_); if (best && busy) { const f = best.do; best = {...best, do: () => { this.close(); f(); }}; } return best;
  },
  /** No wall between them; a desk doesn't count. */
  free(w, p) { const d = hypot(p.x - w.x, p.v - w.v); if (d > 2.6) return false; for (let k = .3; k < d - .3; k += .12) if (Own.place.hit(mix(w.x, p.x, k / d), mix(w.v, p.v, k / d), .02, w.y + 1.35, .2)) return false; return true; },
  draw(r) {
    if (!this.here || !this.ready || !this.w) return; const w = this.w, m = Sky.shown(), t = this.t, eye = w, see = (p, far) => { const dx = p.x - eye.x, dv = p.v - eye.v, d = hypot(dx, dv); return d < far && (d < 3 || dx * sin(eye.h) + dv * cos(eye.h) > d * .15); }, fig = (p, how) => Photos.figure(r, p.x, p.y, p.v, p.look, how); r.rise = 0; const talks = p => this.now?.who && (this.now.who === p.id || this.now.who === p.name && (!this.with || this.with.g.includes(p))) ? .5 + .5 * sin(t * 13 + sin(t * 7)) : 0;
    for (const p of this.all) if (!p.off && see(p, w.f || p.f ? 34 : 95)) fig(p, {lean: p.id === 'Hostel guard' && p.sit ? .16 + .015 * sin(t * 1.1) * !Haunt.calm : 0, shut: p.id === 'Hostel guard' && p.sit, h: p.h + (p.sit && this.with?.g.includes(p) ? cl(ang(atan2(w.x - p.x, w.v - p.v) - p.h), -.7, .7) : 0), sit: p.sit, gait: p.gait, go: p.go, mouth: talks(p), pass: p.pass, ...(p.id === 'Woman' ? {face: p.face, ...Fortune.how(p)} : null)}); { const p = this.all.find(q => q.id === 'Woman'); if (p && !p.off) Fortune.draw(r, p); }
    if (this.works(m)) for (const p of this.extras) if (p.f === w.f && see(p, LIGHT ? 8 : 15)) fig(p, {h: p.h + (this.with?.p === p ? cl(ang(atan2(w.x - p.x, w.v - p.v) - p.h), -.8, .8) : 0), sit: true, pass: true, mouth: this.with?.p === p ? talks(p) : 0});
    if (w.f && w.x > 30) for (const k of this.classes) if (k.f === w.f && this.inClass(k, m)) { for (const p of k.pupils) if (see(p, LIGHT ? 7 : 14)) fig(p, {h: p.h + (k.look || 0) * cl(ang(atan2(w.x - p.x, w.v - p.v) - p.h), -.75, .75), sit: true}); if (k.t && see(k.t, 18)) fig(k.t, {h: mix(0, 1, 1) && k.look > .3 ? atan2(w.x - k.t.x, w.v - k.t.v) : k.t.h, pass: true, mouth: talks(k.t)}); }
    if (m > 1112 && m < 1392) this.burn(r, w, t); if (w.f === 2) Photos.draw(r); Lore.draw(r, w); Hostel.draw(r, w); Bus.draw(r); Loop.draw(r, w);
  },
  /** The fire on the grass before the hostel, and what they sit on. */
  burn(r, w, t) {
    const [x, v] = this.FIRE; if (hypot(x - w.x, v - w.v) > 130) return; const gl = r.gl, calm = Haunt.calm; for (let i = 0; i < 5; i++) { const a = i * 1.257; r.bar([x + sin(a) * .42, .05, v + cos(a) * .42], [x - sin(a) * .06, .30, v - cos(a) * .06], .055, [.17, .11, .08]); } for (let i = 0; i < 9; i++) r.cube(x + sin(i * .698) * .62, 0, v + cos(i * .698) * .62, .2, .13, .16, i, [.36, .35, .33]); for (const k of ['fire1', 'fire2', 'fire3', 'fire4']) { const q = this.AT[k]; r.cube(q[0], 0, q[1], .5, .42, .34, q[2] * RAD, [.30, .20, .13]); }
    // Tongues of fire, none like the other: orange outside, yellow within
    const fire = Offering.glow(gl, 'flame'), low = [1.45, .44, .09], hot = [1.75, 1.20, .42], T = calm ? 0 : t;
    for (const [dx, dv, h, w_, n] of [[.02, -.03, .92, .17, 0], [-.17, .06, .62, .13, 2.1], [.18, .09, .70, .12, 4.4], [.05, .20, .46, .11, 1.2], [-.07, -.19, .54, .12, 3.3]]) {
      const k = 1 + (calm ? 0 : .16 * sin(T * 7.3 + n) * sin(T * 4.1 + n * 2)), a = [x + dx, .10, v + dv], lean = .10 * sin(T * 2.3 + n), b = [x + dx * .6 + lean, .10 + h * k, v + dv * .6 + .07 * sin(T * 1.9 + n * 3)], mid = q => a.map((z, i) => z + (b[i] - z) * q);
      r.bar(a, b, w_, low, w_, fire); r.bar(mid(-.02), mid(.58), w_ * 1.03, hot, w_ * .55, fire);
    }
  },
  /** For the light on everything round it (Rite.fire asks). */
  light() { if (!this.here || !this.ready || !this.w) return null; const own = Hostel.light(); if (own) return own; const m = Sky.shown(); if (m < 1112 || m > 1392 || hypot(this.FIRE[0] - this.w.x, this.FIRE[1] - this.w.v) > 90) return null; const t = this.t; return [this.FIRE[0], .9, -this.FIRE[1], Haunt.calm ? 5 : 5 + .7 * sin(t * 9) + .5 * sin(t * 23)]; },
};
