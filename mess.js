'use strict';
// The boys who live in the hostel, and its canteen. Breakfast is at eight, lunch at two, dinner at nine: they come out of their rooms,
// some in groups and some alone, stand in line, get a plate, sit down somewhere, eat, wash the plate and go back. A few come late.
// Between the meals the two cooks work in the kitchen. The player is office staff on a contract: nobody gives them a plate, and after
// six everybody wonders what they are still doing here. Five of these boys stand at the fire in the evening (tales.js).
// Places are in the house's own measures (Hostel.houses[0]: a along the corridor, b towards the front).
const Mess = {
  /** From when to when, in minutes, and in what groups they come. */
  MEALS: [{id: 'breakfast', at: 480, till: 545, groups: [2, 3, 1, 2, 1, 1, 3, 1]}, {id: 'lunch', at: 840, till: 905, groups: [4, 1, 2, 1, 2, 3, 1]}, {id: 'dinner', at: 1260, till: 1365, groups: [2, 4, 1, 3, 1, 2, 1, 2, 1, 1]}],
  LATE: [1380, 1410], NAMES: ['Arup', 'Tapan', 'Biki', 'Sourav', 'Manik'],
  ROOMS: [[-12.3, 3.1], [-11.4, -3.1]], SIDE: [[7.85, 3], [7.85, 4.6], [7.85, 6.6], [10.4, 10.6]], TROUGH: [-7.63, -1.75],
  boys: null, cooks: null, lines: [[], []], n: 0, saidAt: -99, leftWord: new Set(),
  get h() { return Own.on && Own.L?.base === 'nielit' && Hostel.plan?.angled ? Hostel.houses[0] : null; },
  get here() { return !!this.h && Folk.here && Folk.ready && !Haunt.on; },
  /** Everybody of this house who can be met now. */
  people() { return this.here && this.boys && this.built === Own.L ? [...this.boys, ...this.cooks].filter(p => !p.off) : []; },
  // ---- Who eats when and where ----
  young: q => ({...q, grey: false, hair: q.hair === 'bald' ? 'curly' : q.hair, wear: q.wear === 'coat' ? 'shirt' : q.wear}),
  build() {
    const h = this.h, L = Own.L; this.built = L; this.lines = [[], []]; const seats = L.objects.filter(o => o.m === 'mouldchair' && !o.f).map(o => ({o, on: h.back(o.x, o.v)})).filter(({on: [a, b]}) => abs(a) < 5 && (b > 2.6 && b < 8.3 || b < -3 && b > -7.6)), tables = [];
    for (const s of seats) { const [a, b] = s.on, k = `${a > 0}${b > 5.4 ? 3 : b > 0 ? 2 : b > -5.2 ? 1 : 0}`; let t = tables.find(t => t.k === k); if (!t) tables.push(t = {k, seats: [], low: b < 0}); t.seats.push({x: s.o.x, v: s.o.v, h: s.o.r * RAD, o: s.o, t}); }
    const last = tables.find(t => t.k === 'false0'); this.last = last?.seats[0]; // the last table, beside the counter: one chair there is never taken (tales.js)
    this.boys = Array.from({length: 20}, (_, i) => ({name: this.NAMES[i] || 'Student', look: this.young(Hostel.boy(4100 + i * 17)), i, plan: [], like: i < 5 ? 'fireboy' : 'messboy'}));
    const mix_ = l => l.map(q => [random(), q]).sort((a, b) => a[0] - b[0]).map(q => q[1]);
    for (const M of this.MEALS) {
      const dinner = M.id === 'dinner', used = new Set([this.last]), left = dinner ? [...this.boys.slice(0, 3), ...mix_(this.boys.slice(5))] : mix_(this.boys); let at = M.at - 1.2;
      for (const [k, n] of M.groups.entries()) { // many at the beginning, later one by one
        const g = left.splice(0, n), free = mix_(tables.filter(t => t.seats.filter(s => !used.has(s)).length >= g.length)), t = g.length < 2 && random() < .7 ? free.find(t => !t.seats.some(s => used.has(s))) || free[0] : free[0]; if (!t) break;
        const s = mix_(t.seats.filter(s => !used.has(s))), stay = 13 + 9 * random(), c = floor(random() * 2); g.forEach((p, i) => { used.add(s[i]); p.plan.push({what: 'meal', id: M.id, at: at + i * .14, till: at + 3 + stay + i * .3, seat: s[i], c}); }); at += .5 + (.4 + .6 * random()) * (M.till - M.at - 28) / M.groups.length * (.3 + 1.4 * k / M.groups.length);
      }
    }
    const up = mix_(tables.filter(t => !t.low).flatMap(t => t.seats)); [3, 4].forEach((i, k) => this.boys[i].plan.push({what: 'meal', id: 'dinner', at: this.LATE[k], till: this.LATE[k] + 17, seat: up[k * 5], c: 1}));
    // Two from the other fire, whom everybody knows: they come over for their late dinner (folk.js)
    for (const [k, id] of ['Dipu', 'Rana'].entries()) { const c = Folk.CAST.find(q => q.id === id); this.boys.push({name: id, like: id, look: c.look, i: 20 + k, from: id, plan: [{what: 'meal', id: 'dinner', at: this.LATE[k] + 3.5, till: this.LATE[k] + 19, seat: up[k * 5 + 1], c: 1}]}); }
    // The evening at the fire
    this.boys.slice(0, 5).forEach((p, i) => { p.plan.push({what: 'fire', at: [1168.5, 1168.8, 1174, 1181, 1189][i], till: 1440, slot: i}); if (i === 4) p.plan.push({what: 'fire', at: 0, till: 130, slot: i}); /* the last one stays */ p.plan.sort((a, b) => a.at - b.at); });
    this.cooks = [{name: 'Cook', like: 'cook', side: 1, look: Hostel.COOKS[0][2]}, {name: 'Haru da', like: 'haru', side: 0, look: {...Hostel.COOKS[1][2], grey: true, beard: true}}];
    for (const p of [...this.boys, ...this.cooks]) Object.assign(p, {x: 0, v: 0, y: 0, f: 0, h: 0, eye: 0, go: 0, gait: 0, off: true, sit: false, steps: [], doing: null, plain: 60 + (p.i || 0), kind: 'person', mess: true, pace: 1.15 + .3 * random(), n: p.i || 0});
    this.due = true;
  },
  /** What this one should be doing at that minute; whoever has begun later comes first: dinner before the fire. */
  wants(p, m) {
    const wet = (Weather.rain || 0) > .25; let best = null; for (const q of p.plan) if (m >= q.at && m < q.till && !(q.what === 'fire' && wet)) if (!best || q.what === 'meal') best = q;
    if (p.from) { const o = Folk.by[p.from]; if (o && !o.off || m < 1300) return null; } return best;
  },
  // ---- On their feet ----
  /** [a, b] lies on the grass before the right wing, or beyond. */
  out: ([a, b]) => abs(a) > 6.3 && b > 5.6,
  /** The way there: rooms, corridor and mess by the house's own squares, the lawn by the side door. */
  way(p, to) {
    const h = this.h, from = h.back(p.x, p.v), A = this.out(from), B = this.out(to), S = this.SIDE.map(q => h.at(...q)), goal = h.at(...to), in_ = (x, y) => Hostel.within_(h, x, y) || [y];
    const over = (from, to) => { const F = [17, 14.5], [ax, ab] = [to[0] - from[0], to[1] - from[1]], l = ax * ax + ab * ab || 1, t = cl(((F[0] - from[0]) * ax + (F[1] - from[1]) * ab) / l, 0, 1), nx = from[0] + ax * t - F[0], nb = from[1] + ab * t - F[1], d = hypot(nx, nb); if (d > 1.5) return [h.at(...to)]; const k = 3.1 / (d || 1), s = d < .05 ? [-ab / sqrt(l) * 3.1, ax / sqrt(l) * 3.1] : [nx * k, nb * k]; return [h.at(F[0] + s[0], F[1] + s[1]), h.at(...to)]; }; // never through the fire
    if (A && B) return over(from, to); if (A) return [...over(from, this.SIDE[3]), S[2], S[1], ...in_(S[0], goal)]; if (B) return [...in_([p.x, p.v], S[0]), S[1], S[2], S[3], ...over(this.SIDE[3], to)]; return in_([p.x, p.v], goal);
  },
  /** One step of the way; true when they are there. */
  walk(p, dt, w) {
    const q = p.path?.[0]; if (!q) { p.go += -p.go * min(1, dt * 8); return true; }
    const d = hypot(q[0] - p.x, q[1] - p.v), to = atan2(q[0] - p.x, q[1] - p.v), ahead = o => { const x = o.x - p.x, v = o.v - p.v, r = hypot(x, v); return r < .75 && r > .01 && (x * sin(to) + v * cos(to)) / r > .75; };
    if (ahead(w) && abs(w.y - p.y) < 1 && (p.held = (p.held || 0) + dt) < 2.2) { p.go += -p.go * min(1, dt * 8); p.look_ = .4; return false; } if (!ahead(w)) p.held = 0;
    if (d < .12) { p.path.shift(); return !p.path.length; }
    const s = min(d, p.pace * (p.hurry ? 1.9 : 1) * dt); p.h = ang(p.h + cl(ang(to - p.h), -7 * dt, 7 * dt)); p.x += sin(to) * s; p.v += cos(to) * s; p.gait += s; p.go += (min(1.3, p.pace * (p.hurry ? 1.9 : 1) / 1.4) - p.go) * min(1, dt * 6); p.y = Own.place.ground(p.x, p.v, p.y + .25); return false;
  },
  /** What they still have to do, one thing after the other. */
  act(p, dt, w, m) {
    const s = p.steps[0]; if (!s) { p.go += -p.go * min(1, dt * 8); return; } const h = this.h, done = () => { p.steps.shift(); p.path = null; };
    if (s.go) { if (!p.path) { if (this.thought) return; this.thought = true; p.path = this.way(p, s.go); p.path = p.path.filter((q, i) => i || hypot(q[0] - p.x, q[1] - p.v) > .3); } if (this.walk(p, dt, w)) done(); return; }
    if (s.turn !== undefined) { const q = ang(s.turn - p.h); p.h = ang(p.h + cl(q, -4 * dt, 4 * dt)); if (abs(q) < .05) done(); return; }
    if (s.wait) { p.go += -p.go * min(1, dt * 8); if ((s.wait -= dt) <= 0) done(); return; }
    if (s.line !== undefined) { // in the line before a counter
      const L = this.lines[s.line]; if (!L.includes(p)) L.push(p); const i = L.indexOf(p), [x, v] = h.at(...(s.line ? [3.2 - .72 * i, -8.62] : [-4.3 + .72 * i, -8.62])), d = hypot(x - p.x, v - p.v);
      if (d > .14) { p.path = [[x, v]]; this.walk(p, dt * .75, w); return; } p.path = null; p.go += -p.go * min(1, dt * 8); const want = h.T + (i ? (s.line ? PI / 2 : -PI / 2) : PI); p.h = ang(p.h + cl(ang(want - p.h), -5 * dt, 5 * dt));
      if (i) return; p.served = (p.served || 0) + dt; const c = this.cooks[1 - s.line]; if (!c.off && c.doing === 'counter') c.gives = .3; if (p.served > 5.5) { L.shift(); p.served = 0; p.plate = 1; this.clink(p); done(); } return;
    }
    if (s.f) { s.f(); done(); }
  },
  leaveLine(p) { for (const L of this.lines) { const i = L.indexOf(p); if (i >= 0) L.splice(i, 1); } p.served = 0; },
  /** From what they do now to the next thing. */
  next(p, q) {
    const was = p.doing; p.doing = q; p.stood = !!(q?.what === 'fire' && was?.what === 'fire' && p.stood); p.path = null; if (p.stood) return; p.steps = []; this.leaveLine(p); const S = p.steps, h = this.h;
    if (p.off) { if (!q) return; const o = p.from && Folk.by[p.from], r = p.from ? [0, 16.4] : this.ROOMS[p.n % 2]; Object.assign(p, {off: false, sit: false, plate: 0, go: 0}); [p.x, p.v] = h.at(...r); if (o && hypot(o.x - p.x, o.v - p.v) < 8) [p.x, p.v] = [o.x, o.v]; /* on from where the other one stopped */ p.y = Own.place.ground(p.x, p.v, .6); p.h = h.T; }
    if (p.sit) { p.sit = false; p.eye = 0; if (was?.seat) { const o = was.seat, a = o.h + PI / 2; p.x += sin(a) * .1; p.v += cos(a) * .1; } }
    if (p.plate) S.push({go: this.TROUGH}, {turn: h.T + PI}, {wait: 4.5}, {f: () => { p.plate = 0; }});
    if (!q) { const r = this.ROOMS[p.n % 2]; S.push({go: r}, {f: () => { p.off = true; }}); return; }
    if (q.what === 'meal') S.push({go: [q.c ? .9 : -.9, -7.7]}, {line: q.c}, {go: h.back(q.seat.x, q.seat.v)}, {f: () => this.seat(p, q)});
    else { const [a, b] = Tales.slot(q.slot); S.push({go: [a, b]}, {turn: Tales.facing(a, b)}, {f: () => { p.stood = true; }}); }
  },
  seat(p, q) { Object.assign(p, {x: q.seat.x, v: q.seat.v, h: q.seat.h, sit: true, go: 0, eye: 0, plate: 1, food: 1}); p.y = Own.place.ground(p.x, p.v, .6); },
  /** After a jump of the clock everybody is where they belong, without having walked. */
  snap(p, m) {
    const q = this.wants(p, m); this.leaveLine(p); p.steps = []; p.path = null; p.doing = q; p.sit = false; p.plate = 0; p.go = 0; p.hurry = false; p.off = !q; if (!q) return; const h = this.h;
    if (q.what === 'meal') { if (m - q.at < 2) { p.off = true; p.doing = null; } else this.seat(p, q); } else { const [a, b] = Tales.slot(q.slot); [p.x, p.v] = h.at(a, b); p.y = Own.place.ground(p.x, p.v, .4); p.h = Tales.facing(a, b); p.stood = true; }
  },
  // ---- The cooks ----
  /** Behind the counter while there's food, else at the stove, the big table or the sink. The old one goes out to the fire at a quarter past ten. */
  cookAt(c, m) {
    if (m < 375 || m >= (c.side ? 1432 : 1440)) return null; if (!c.side && m >= Tales.COMES) return (Weather.rain || 0) > .25 ? null : 'fire';
    if (this.MEALS.some(M => m >= M.at - 7 && m < M.till + (c.side && M.id === 'dinner' ? 67 : 4))) return 'counter'; return `k${(floor(m / 5) + c.side) % 2 * 2 + c.side}`;
  },
  COOK: {counter0: [-3.6, -9.95, 0], counter1: [3.1, -9.95, 0], k0: [1.95, -18.2, 90], k1: [2.1, -19.45, 180], k2: [-4.55, -16.9, -90], k3: [3.4, -19.45, 180]},
  cook(c, dt, w, m, due) {
    const k = this.cookAt(c, m), h = this.h; if (k !== c.doing) {
      const q = k === 'fire' ? [...Tales.TELLER, 0] : this.COOK[k === 'counter' ? k + c.side : k], T = q && (k === 'fire' ? Tales.facing(q[0], q[1]) : h.T + q[2] * RAD), hidden = Folk.with?.p !== c;
      if (hidden) { const had = c.doing; c.doing = k; c.path = null; c.steps = []; if (!k) c.steps.push({go: [-4.4, -14.2]}, {f: () => { c.off = true; }}); else if (due || c.off || had === undefined) { [c.x, c.v] = h.at(q[0], q[1]); c.y = Own.place.ground(c.x, c.v, .4); c.h = T; c.off = false; c.go = 0; } else c.steps.push({go: [q[0], q[1]]}, {turn: T}); if (due && !k) { c.off = true; c.steps = []; } }
    }
    if (c.off) return; c.gives = max(0, (c.gives || 0) - dt); if (Folk.with?.p === c) { c.go += -c.go * min(1, dt * 8); return; } this.act(c, dt, w, m);
  },
  // ---- Every moment ----
  tick(dt, w, m) {
    if (!this.here) { this.due = true; return; } if (this.built !== Own.L) this.build(); const h = this.h, gone = abs(m - (this.m ?? m)), due = this.due || gone > 1.6 && gone < 1438 /* not at midnight: they walk in */; this.due = false; this.m = m; this.thought = false; const [wa, wb] = h.back(w.x, w.v), near = hypot(wa, wb) < 75;
    for (const p of this.boys) {
      if (due || !near) { this.snap(p, m); continue; } const q = this.wants(p, m), talking = Folk.with?.p === p; p.look_ = max(0, (p.look_ || 0) - dt);
      if (q !== p.doing && !talking && !(p.telling && Tales.on)) this.next(p, q);
      if (talking && !p.sit) { p.go += -p.go * min(1, dt * 8); p.h = ang(p.h + cl(ang(atan2(w.x - p.x, w.v - p.v) - p.h), -5 * dt, 5 * dt)); }
      else { this.act(p, dt, w, m); if (!p.steps.length && !p.sit && !p.off && q?.what === 'fire') p.h = ang(p.h + cl(ang(Tales.facing(...Tales.slot(q.slot)) - p.h), -3 * dt, 3 * dt)); }
      if (p.sit && p.doing) p.food = cl((p.doing.till - .8 - m) / (p.doing.till - p.doing.at - 3.5), .04, 1);
    }
    for (const c of this.cooks) this.cook(c, dt, w, m, due || !near);
    if (!near) return; this.doors(); this.glance(dt, w, m); this.remark(dt, w, m); this.hungry(w, m);
    if (abs(wa) < 6 && wb < 8.6 && wb > -9.5 && (this.clinkIn = (this.clinkIn ?? 1) - dt) < 0) { this.clinkIn = .5 + 2.4 * random(); const l = this.boys.filter(p => p.sit && hypot(p.x - w.x, p.v - w.v) < 9); if (l.length) this.clink(l[floor(random() * l.length)]); }
  },
  /** A spoon on a steel plate. */
  clink(p) { if (!Night.c || !Voice.on || Voice.silent) return; const o = Night.from(p.x, p.v, .8), f = 1900 + 900 * random(); Night.tone(o, f, f * .985, .10, .035, {soft: .002}); Night.tone(o, f * 2.7, f * 2.68, .05, .012, {soft: .002}); },
  /** The door beside the right wing opens for whoever goes out to the fire. */
  doors() { const [x, v] = this.h.at(7.85, 4.3); if (this.door?.place !== Own.place) this.door = {place: Own.place, d: Own.place.doors.find(d => !d.f && hypot(d.o.x - x, d.o.v - v) < .5)}; const D = this.door.d; if (!D) return; const by = this.people().some(p => hypot(p.x - x, p.v - v) < 1.5); if (by) D.push = 1; else if (this.open_) D.push = undefined; this.open_ = by; },
  /** After six nobody expects them here: heads turn, and for a while nobody eats. */
  glance(dt, w, m) {
    const late = m > 1085 || m < 300; for (const p of this.people()) {
      const d = hypot(p.x - w.x, p.v - w.v); if (d > 9) { p.seen = false; continue; } if (!p.seen && d < (late ? 5.5 : 2.6) && !(p.steps.length && d > 2) && Folk.canSee(p, w, -.3)) { p.seen = true; p.look_ = (late ? 3.6 : 1.3) + random() * 1.5; }
    }
  },
  // ---- What they say of their own accord ----
  get word() { return Folk.with || Folk.now || Folk.lines.length || Folk.drag || Desk.on || Hostel.fade || Hostel.scene || Tales.on || document.body.classList.contains('title') || document.body.classList.contains('touring'); },
  guest: () => typeof Visit !== 'undefined' && Visit.on,
  /** Why are you still here? The first time somebody waits for an answer. */
  remark(dt, w, m) {
    this.saidIn = (this.saidIn ?? 4) - dt; if (m < 1088 || this.saidIn > 0 || this.word || this.guest() || Haunt.on) return; const g = Folk.by['Hostel guard'];
    const l = [...this.people().filter(p => !p.steps.length || p.doing?.what !== 'meal').map(p => [p, p.like === 'cook' || p.like === 'haru' ? 'cook' : 'boy']), ...(g && !g.off && !Hostel.asleep ? [[g, 'guard']] : [])].filter(([p, k]) => hypot(p.x - w.x, p.v - w.v) < (k === 'guard' ? 5 : 3.6) && p.like !== 'lastboy' && !(p.like === 'fireboy' && p.stood && this.stayed) && Folk.canSee(p, w, -.4)); if (!l.length) return;
    const [p, k] = l[floor(random() * l.length)], line = this.pickOne(k, STAY[k]); this.stayed = true; this.sayer = p; this.saidIn = 42 + 40 * random(); p.look_ = 5;
    if (Answers[line] && (this.asked_ = (this.asked_ || 0) + 1) < 4 && Folk.answers(line).length) Folk.faces(p, w, 5.5, [p.name, line]); else Folk.say([p.name, line]);
  },
  pickOne(k, all) { const left = all.filter(q => !Folk.told.has(`stay${q}`)), l = left.length ? left : all, q = l[floor(random() * l.length)]; Folk.told.add(`stay${q}`); return q; },
  /** Whoever is talking to the player when it's time for dinner has to go. */
  hungry(w, m) {
    const g = Folk.with, now = p => p.plan ? p.plan.find(q => q.id === 'dinner' && m >= q.at && m < q.at + 12) && p.doing?.what !== 'meal' : m >= (Folk.LATE_DINNER[p.id] ?? 1e9) && m < (Folk.LATE_DINNER[p.id] ?? 0) + 12 && /^fire/.test(p.at || ''); if (this.guest()) return;
    if (g && !Folk.now && !Folk.lines.length && !this.leftWord.has(g.p) && now(g.p)) { const p = g.p; this.leftWord.add(p); Wheel.close(); Folk.words([p.name, this.pickOne('go', m > 1370 ? HUNGRY.late : HUNGRY.nine)]); Folk.say(() => { Folk.close(); p.hurry = true; }); return; }
    if (this.word && !(Tales.on && !Folk.with && !Folk.now && !Folk.lines.length)) return; for (const p of this.boys) if (p.i < 5 && !this.leftWord.has(p) && p.doing?.id === 'dinner' && p.steps.length > 3 && hypot(p.x - w.x, p.v - w.v) < 6) { this.leftWord.add(p); Folk.say([p.name, this.pickOne('go', m > 1370 ? HUNGRY.late : HUNGRY.nine)]); return; }
  },
  // ---- How it looks ----
  /** [a, b, f] of somebody: to their right, up, ahead. */
  on: (p, h, a, b, f) => [p.x + a * cos(h) + f * sin(h), p.y + b, p.v - a * sin(h) + f * cos(h)],
  plate(r, x, y, v, k) { r.orb(x, y + .008, v, .150, .010, [.66, .68, .70]); r.orb(x, y + .013, v, .128, .009, [.80, .82, .83]); if (k < .02) return; r.orb(x - .02, y + .020, v, .085 * sqrt(k) + .01, .032 * k + .008, [.95, .93, .86]); r.orb(x + .062, y + .019, v + .045, .040 * k + .01, .012, [.86, .60, .14]); r.orb(x + .05, y + .019, v - .062, .034 * k + .008, .015, [.42, .26, .12]); },
  draw(r, w) {
    if (!this.boys || !this.here) return; r.rise = 0; const t = Folk.t, still = Haunt.calm ? 0 : 1, far = typeof Gfx !== 'undefined' ? min(55, Gfx.distCfg().npc) : 55, says = p => Folk.now?.who === p.name && (Folk.with ? Folk.with.p === p : p.name !== 'Student' || this.sayer === p) ? .5 + .5 * sin(t * 13 + sin(t * 7)) : 0;
    for (const p of this.people()) {
      const dx = p.x - w.x, dv = p.v - w.v, d = hypot(dx, dv); if (d > far || d > 3 && dx * sin(w.h) + dv * cos(w.h) < d * .1) continue; const talking = Folk.with?.p === p, look = talking || p.look_ > 0, at = Tales.on && p.doing?.what === 'fire' && Tales.speaker(p) || null, X = at ? at.x : w.x, V = at ? at.v : w.v, to = ang(atan2(X - p.x, V - p.v) - p.h);
      p.eye += ((look || at ? cl(to, -1.15, 1.15) : 0) - p.eye) * .09; const how = {h: p.h, gait: p.gait, go: p.go, mouth: says(p), face: p.eye, sit: p.sit}, n = p.n * 1.7;
      if (p.sit) { // the hand goes to the plate and to the mouth, and stops when they look up
        const T = (t * .42 + n) % 1.9, k = look && !talking ? 0 : still * (T < .9 ? sm(cl(T / .32)) * (1 - sm(cl((T - .5) / .34))) : 0), hold = still ? k : 0; how.lean = .05 + .05 * (1 - hold); how.arms = s => s > 0 ? [[mix(.09, .035, hold), mix(1.205, 1.46, hold), mix(.40, .175, hold)], [.27, mix(1.15, 1.23, hold), .17]] : [[-.20, 1.19, .30], [-.28, 1.13, .10]];
      } else if (p.plate) how.arms = s => [[s * .11, 1.05, .33], [s * .25, 1.06, .10]];
      else if (p.like === 'cook' || p.like === 'haru') { if (p.doing !== 'fire' && p.go < .1 && p.doing) { const k = .5 + .5 * sin(t * (p.gives ? 3.4 : 1.7) + n) * still; how.lean = p.gives ? .12 : .08; how.arms = s => s > 0 ? [[.13 + .08 * k, 1.08 + .10 * k * (p.gives ? 1 : .4), .40], [.27, 1.05, .14]] : [[-.18, 1.06, .36], [-.27, 1.04, .10]]; } else if (Tales.on && p.go < .1) how.arms = Tales.hands(t); }
      else if (p.doing?.what === 'fire' && p.stood && p.go < .1 && p.like === 'fireboy') { const k = p.n % 3; if (k === 0) how.arms = s => [[s * .13, 1.02 + .012 * sin(t * 1.1 + n) * still, .40], [s * .25, 1.08, .12]]; else if (k === 1) how.arms = s => s > 0 ? [[-.10, 1.17, .20], [.24, 1.07, .08]] : [[.10, 1.13, .22], [-.24, 1.05, .08]]; how.lean = .02 * sin(t * .5 + n) * still; }
      Photos.figure(r, p.x, p.y, p.v, p.look, how);
      if (p.plate && d < 16) { const q = p.sit ? this.on(p, p.h, .02, .745, .47) : this.on(p, p.h, 0, .99, .36); this.plate(r, ...q, p.sit ? p.food : p.steps.some(s => s.go === this.TROUGH) ? 0 : 1); }
    }
    this.steam(r, w, t); Tales.draw(r, w); r.rise = 0;
  },
  /** Over the pots while they cook or give out food. */
  steam(r, w, t) {
    const [a, b] = this.h.back(w.x, w.v); if (abs(a) > 6 || b > -2 || typeof Coffee === 'undefined' || !Coffee.drawWisps) return; const l = [], pots = this.cooks[0].doing === 'counter' ? [[-4.1, -9.2, .98], [3.2, -9.2, .98]] : this.cooks[0].off ? [] : [[1.6, -20.05, 1.1], [2.6, -18.2, .95]];
    for (const [pa, pb, y] of pots) { const [x, v] = this.h.at(pa, pb); if (hypot(x - w.x, v - w.v) > 8) continue; for (let i = 0; i < 4; i++) { const k = Haunt.calm ? (i + .5) / 4 : (t * .22 + i / 4 + pa) % 1; l.push({x: x + sin(i * 2.4 + k * 2) * .07, y: y + k * .75, v: v + cos(i * 1.9) * .06, size: .24 + k * .4, alpha: sin(k * PI) * .20, col: [.86, .87, .88], seed: i * 1.7 + pa}); } } if (l.length) Coffee.drawWisps(r, l, Haunt.calm ? 0 : t);
  },
};
/** After six, by who says it. */
const STAY = {
  cook: ['Why are you still here? Office closed at six.', 'You’re from the office, right? Your bus went long ago.', 'This food is counted. One plate for one boy.', 'Office people don’t stay here at night. Nobody told you?'],
  boy: ['Sir, why are you still here? Office closed at six.', 'You’re not from the hostel, right?', 'That’s the man from the Startup Centre. What is he doing here now?', 'Sir, you didn’t go home today either?', 'Don’t look. He’s looking at us.'],
  guard: ['You’re office staff. Why are you still here?', 'Your name is not on my night list.', 'Six o’clock everybody goes home. Only you are walking here.'],
};
const HUNGRY = {
  late: ['I hope I didn’t miss my dinner. I have to go, bye! Don’t stay here late.', 'It’s so late already? My dinner! Bye. And don’t stay here late, okay?', 'If I don’t go now, only cold rice is left. Bye! You should go home too.'],
  nine: ['Dinner is open. I’m going. You should go home too.', 'Nine o’clock. If I’m late the egg is gone. Bye!', 'I’m going to eat. Don’t stay here alone.'],
};
{ // What one can say to that
  const WHY = [['I’m finishing some work.', ['', 'At this time? Nobody works here at night.'], .7, ['', 'Nobody should.']], ['I missed the bus.', ['', 'The last one also said that.'], {r: [['Which last one?', ['', 'Forget it. Go home before twelve.']], ['Then I’ll walk.', ['', 'That road, at night? Better sit with us till morning.']]]}], ['I came for the stories.', ['', 'Then go to the fire. Haru da comes at quarter past ten, after dinner.'], .4, ['', 'It’s in front of the right wing. The boys are there from half past seven.']], ['I forgot my charger.', ['', '…'], 1, ['', 'Leave it there. Go home.'], {k: 'charger'}]];
  for (const l of ['Why are you still here? Office closed at six.', 'You’re from the office, right? Your bus went long ago.', 'Office people don’t stay here at night. Nobody told you?', 'Sir, why are you still here? Office closed at six.', 'Sir, you didn’t go home today either?', 'You’re office staff. Why are you still here?', 'Six o’clock everybody goes home. Only you are walking here.']) Answers[l] = WHY;
  Answers['You’re not from the hostel, right?'] = [['No. I work in the Startup Centre.', ['', 'On contract?'], {r: [['Yes. One year.', ['', 'Till when?'], .6, ['Me', `Till the ${Eve.day}.`], .8, ['', 'Oh.']], ['Why do you ask?', ['', 'It’s always the contract people who stay late.']]]}], ['I’m only looking around.', ['', 'Look in the daytime. At night there’s nothing to see here.'], .6, ['', 'I mean it.']]];
  Answers['Your name is not on my night list.'] = [['You have a night list?', ['', 'Who stays, who goes. In the morning I check again.'], .6, ['', 'It should be the same number.'], {k: 'walk'}], ['Then write it.', ['', 'No. That list I don’t write. It comes from upstairs.'], {k: 'four'}]];
  Answers['This food is counted. One plate for one boy.'] = [['I’m not hungry.', ['', 'Good. Then why are you looking at the plates?']], ['There’s one plate extra.', ['', 'That one is not for you.'], .7, ['', 'Come to the fire after ten. I’ll tell you whose it is.']]];
  // What they say when they are asked
  const L = a => a.map(q => ({l: Array.isArray(q) ? q.map(t => typeof t === 'string' ? ['', t] : t) : [['', q]]})), late = {
    messboy: () => L(['Sir, you can’t eat here. It’s only for hostel boys.', ['We eat fast. Then we close the door.', .6, 'After twelve we don’t open it. Whoever knocks.'], ['Somebody in our corridor knocks at three. Every night.', .5, 'We knock back sometimes. Then it stops.'], ['There’s a room at the end without a number.', .6, 'My senior said, don’t ask, and don’t stay in the last week.'], ['You work in the main building at night?', .5, 'From my window I can see one light there. I thought it was you.'], ['Go to the fire if you want to hear something.', .4, 'Haru da was here before all of us.']]),
    cook: () => L(['Dal is over. Rice is there. Not for you.', ['I cook for sixty. Sixty-one plates go out.', .7, 'I stopped counting.'], ['Haru da keeps one plate every night. I used to throw it away in the morning.', .6, 'I don’t have to throw it. It’s always empty.']]),
  };
  Talk.messboy = {hi: [[['', 'Hi.']], [['', 'Hello, sir.']], [['', 'You came to eat here?']]], ask: [[['', 'Sunday is biryani. The other six days are dal.']], [['', 'Egg is on Wednesday. One egg.']], [['', 'If you come late, only rice is left.']], [['', 'My room has three beds and four people.']]], dark: L([['At breakfast one boy sat with us. Very quiet.', .6, 'Nobody knows which room he’s in.'], ['Our warden locks from outside on one night in the year.', .5, `Tomorrow it’s that night. I mean the ${Eve.eve}.`], ['The cook puts one plate extra on the last table. Every night.', .5, 'Come and see after dinner.']]), taunt: [[['', 'Okay, sir.']], [['', 'We’re only eating.']]], me: [[['', 'I don’t know anything, sir.'], .8, ['', 'Ask Haru da. At night he talks more.']]], get late() { return Mess.guest() ? null : late.messboy(); }};
  Talk.cook = {hi: [[['', 'Food is at eight, two and nine. Now we’re cooking.']], [['', 'Yes? The kitchen is not for visitors.']]], ask: [[['', 'Today is dal.'], .4, ['Me', 'And tomorrow?'], ['', 'Also dal.']], [['', 'Sixty boys, two hands. Move a little, please.']], [['', 'Is there egg, is there egg. Whole day they ask me only that.']]], dark: L([['I cook for sixty. Sixty-one plates go out.', .7, 'Ask Haru da who the last one is. I don’t want to know.']]), taunt: [[['', 'Then cook for yourself.']]], me: [[['', 'Did you eat today? Go home and eat.'], .8, ['', 'Eat well.']]], get late() { return Mess.guest() ? null : late.cook(); }};
}
