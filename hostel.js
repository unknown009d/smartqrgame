'use strict';
// The hostel from inside: a corridor round a corner, six doors that shut, and at its end one without a number. By day a card
// opens the way, and the guard finds out too late whose card it is. Late in the evening he sleeps on his chair. In the last
// room hangs a board, and on it is what nobody will ever explain. Whoever is found there twice at night doesn't walk out.
const Hostel = {
  /** Its plan. The house stood elsewhere before campus 45, and straight; since then it stands at an angle, and everything in it is still given on the old plan: the corridor lies otherwise, its last room is the same. */
  PLANS: [{in: [108.7, 48.95, 121.3, 57.05], room: [111.2, 51.1, 119.2, 57], door: [104.35, 47.45], hall: [110.0, 49.9, 90], out: [104.35, 46.2, 180], front: [104.35, 47.45], turn: PI, drag: [[120.2, 55.3], [120.2, 51.4]]}, {in: [108.7, 51.6, 121.45, 61.95], room: [111.2, 51.6, 119.25, 57], door: [108.55, 59.9], hall: [109.9, 59.9, 90], out: [99.1, 76.2, 0], front: [99.1, 74.35], turn: 0, drag: [[120.4, 55.3], [120.4, 59.9], [115.5, 59.9]]}],
  /** Which plan, and where it lies: made once for each campus. */
  LONG: 6, wide(x) { return x > 109.9 ? x < 111.2 ? 109.9 + (x - 109.9) * (1.3 + this.LONG) / 1.3 : x + this.LONG : x; }, narrow(x) { return x > 109.9 ? x < 111.2 + this.LONG ? 109.9 + (x - 109.9) * 1.3 / (1.3 + this.LONG) : x - this.LONG : x; },
  get plan() { const L = Own.L; if (this.of_ === L && this.plan_) return this.plan_; this.of_ = L; const o = L?.objects.find(q => q.m === 'hostelfront' && !q.o?.solid && !q.o?.girls), T = o ? o.r * RAD : 0, s = sin(T), c = cos(T), X = o ? o.x - 7.85 * s : 0, V = o ? o.v - 7.85 * c : 0, P = this.PLANS[o ? 1 : 0]; return this.plan_ = {...P, T, at: (x_, v) => { if (!o) return [x_, v]; const x = this.wide(x_); return [X + (x - 99.1) * c + (v - 59.9) * s, V - (x - 99.1) * s + (v - 59.9) * c]; }, back: (x, v) => o ? [this.narrow(99.1 + (x - X) * c - (v - V) * s), 59.9 + (x - X) * s + (v - V) * c] : [x, v], angled: !!o}; },
  /** A place on the plan, on the campus. */
  P(x, v) { return this.plan.at(x, v); }, get T() { return this.plan.T; },
  get DOOR() { return this.P(...this.plan.door); }, get FRONT() { return this.P(...this.plan.front); }, get HALL() { const [x, v, h] = this.plan.hall; return [...this.P(x, v), h + this.T / RAD]; }, get OUT() { const [x, v, h] = this.plan.out; return [...this.P(x, v), h + this.T / RAD]; }, get LAST() { return this.P(119.3, 55.3); }, get TABLE() { return this.P(114.6, 54.2); }, get BOARD() { const [x, v] = this.P(111.35, 54.3); return [x, 1.62, v]; },
  near(w, r = 30) { const [x, v] = this.DOOR; return !!w && !w.f && hypot(w.x - x, w.v - v) < r; },
  /** The ways there, and where its people wait: said to the others once the campus is known. */
  settle() {
    if (!this.plan.angled) return; const F = Folk, [x, v] = this.P(99.1, 75.2), h = this.T / RAD, girls = Own.L.objects.find(q => q.m === 'hostelfront' && (q.o?.solid || q.o?.girls)); F.AT.hostel = [x, v, h + 180]; F.AT.porter = [...this.P(107.1, 60.95), h + 235]; F.AT.vdoor = [...this.P(106.9, 59.5), h + 90, 0];
    const road = [[84, -28.5], [100, -29], [113, -29.4], [127, -27.9], [139, -24.2], [147.4, -17.4], [151.8, -8.5], [152.7, .5]], up = [...road, [150.4, 9.6], [145.6, 16.6], [139.4, 25], [136.4, 30], [140, 33.8], [146.4, 38.6], [153, 43.5], [158.4, 47.7], [163.6, 51.6], [161.4, 58.6], [150.7, 78.5], [142.4, 92.4], this.P(99.1, 79)], down = [...road, [151, 11.2], [163.6, 23.8], [176.2, 36.4], [184, 27.6], [191.5, 17.6], [198.6, 6.8]], to = q => q.slice(0, q.findIndex(z => z[0] === 104)), go = (w, e, end) => [...to(w).filter(z => z[0] !== 84), ...e, end];
    if (!F.WAYS_0) F.WAYS_0 = [F.HOSTEL_WAYS, F.FIRE_HOSTEL_WAY]; const [W, E] = F.WAYS_0; F.HOSTEL_WAYS = W.map(w => go(w, up, [x, v])); F.FIRE_HOSTEL_WAY = go(E, up, [x, v]);
    F.AT.bwarden = [...this.houses[0].at(-10.2, 1.35), h + 125]; if (!F.CAST.some(p => p.id === 'Hostel warden')) F.CAST.push({id: 'Hostel warden', look: {hair: 'short', grey: true, skin: '#a8693e', c: '#b9c4b4', wear: 'shirt', legs: '#4a3f36', glasses: true, belly: true, wide: 1.14, tall: .35}, day: [[0, 'bwarden']]});
    if (girls) { const g = girls.r * RAD, q = d => [girls.x + sin(g) * d, girls.v + cos(g) * d]; F.AT.hostelG = [...q(7.4), girls.r + 180]; F.GIRLS_WAYS = W.map(w => go(w, [...down, q(12)], q(7.4))); F.FIRE_GIRLS_WAY = go(E, [...down, q(12)], q(7.4)); if (girls.o?.girls) { const W_ = this.houses[1]; F.AT.warden = [...W_.at(8, 1.05), girls.r + 235]; if (!F.CAST.some(p => p.id === 'Warden')) F.CAST.push({id: 'Warden', look: {she: true, hair: 'bun', grey: true, skin: '#a8693e', c: '#5b3f6e', c2: '#d9b25a', wear: 'saree', glasses: true, wide: 1.1, tall: .25}, day: [[0, 'warden']]}); } }
  },
  ASLEEP: 1365, card: '', spot: null, found: 0, caught: 0, fade: null, room: 0, seen: false, scene: null, up: 0, peeps: null, told: 0, shutAt: 0,
  /** Where Dipu may have lost it. */
  LOST: [[-17.9, -51.6], [15.9, -12.9], [-2.1, -8.9], [-45.0, 4.2], [23.4, -4.4]],
  get late() { return Sky.shown() > this.ASLEEP; }, get asleep() { return this.late && Sky.shown() > this.up; }, get inside() { const w = Folk.w; if (!w || w.f || !Own.on) return false; const [a, b, c, d] = this.plan.in, [x, v] = this.plan.back(w.x, w.v), e = this.plan.angled ? 0 : .3; return x > a - e && x < c + e && v > b - e && v < d + e; },
  within(w) { const [a, b, c, d] = this.plan.room, [x, v] = this.plan.back(w.x, w.v); return !w.f && x > a && x < c && v > b && v < d; },
  /** Its doors, by the numbers on them; the last has none. */
  doors() { return this.doors_ ??= Own.place.doors.filter(d => { if (d.f || d.o.m !== 'door') return false; const [a, b, c, e] = this.plan.in, [x, v] = d.on = this.plan.back(d.o.x, d.o.v); return x > a && x < c && v > b - .1 && v < e + .1; }).map(d => Object.assign(d, {last: hypot(d.o.x - this.LAST[0], d.o.v - this.LAST[1]) < .5})).sort((a, b) => a.on[0] - b.on[0]); },
  /** Behind a door: so far to its side and so far into its room. */
  behind(d, a, b) { return this.P(this.plan.angled ? this.narrow(this.wide(d.on[0]) + a) : d.on[0] + a, d.on[1] + b * (this.plan.angled && d.on[1] < 59.9 ? -1 : 1)); },
  get built() { return this.doors().length > 3; },
  /** Black for a moment; [f] happens in it. */
  cut(f, long = .55, more) { if (!this.fade) this.fade = {t: 0, f, long, stay: 0, ...more}; },
  fading(dt, w) { const q = this.fade, end = q.long + q.stay; q.t += dt; w.path = null; Den.dark(cl(q.t < q.long ? q.t / q.long : 1 - (q.t - end - .25) / q.long)); if (q.t >= q.long && q.said) { q.said(); q.said = null; } if (q.t >= end && q.f) { const f = q.f; q.f = null; f(); } if (this.fade && q.t > end + q.long + .25) { this.fade = null; Den.dark(0); } },
  go(w, [x, v, h]) { Folk.put(x, v, h * RAD); w.path = null; w.y = Own.place.ground(x, v, .6); },
  enter(w) { const in_ = f => this.plan.angled ? (Object.assign(this.houses[0], {let: true}), f()) : this.cut(() => { this.go(w, this.HALL); f(); }); in_(() => { this.room = 0; this.seen = false; this.told = 0; this.scene = null; this.peeps = this.late ? [] : this.doors().filter(d => !d.last).map((d, i) => ({d, k: i === 2 || i === 3 || i === 5 ? .34 : 0, look: this.boy(1300 + i * 11), i})); if (this.late) { Haunt.stir(); Folk.say(1.2, ['', 'Nobody woke up.']); } }); },
  leave(w, ...l) { this.cut(() => { this.go(w, this.OUT); if (this.plan.angled) for (const h of this.houses) h.let = h.went = false; this.gone?.(); this.room = 0; this.peeps = null; this.scene = null; for (const d of this.doors()) d.push = undefined; if (l.length) Folk.say(.8, ...l); }); },
  /** One of the boys who live here. */
  boy(n) { let q = Photos.someone(n); while (q.she) q = Photos.someone(++n); return q; },
  /** Whoever keeps the door. */
  get guard() { return Folk.by['Hostel guard']; },
  lines(w) {
    if (this.asleep) { this.enter(w); return; }
    if (this.card !== 'have') { const g = this.guard, q = 'Hostel ID card?'; if (g && !g.off && Folk.answers(q).length) Folk.faces(g, w, 6, [g.name, q]); else Folk.say(...Folk.one('gate', Talk.hostel.no)); return; }
    this.card = 'taken'; Bag.drop('card'); this.found++; this.pass = !this.late; // for today he is Dipu if (this.plan.angled) { this.enter(w); Folk.say(...Folk.one('card', Talk.hostel.card)); } else Folk.say(...Folk.one('card', Talk.hostel.card), () => this.enter(w));
  },
  // ---- Whoever goes on into the corridors ----
  /** The two houses: a place in them from their middle (along the corridor, towards the front), and who keeps each. */
  get houses() { const L = Own.L; if (this.houses_?.L === L) return this.houses_; const l = [['Hostel guard', 'porter', q => !q.o?.solid && !q.o?.girls], ['Warden', 'warden', q => q.o?.girls]].flatMap(([id, post, is], i) => { const o = L?.objects.find(q => q.m === 'hostelfront' && is(q)); if (!o) return []; const T = o.r * RAD, s = sin(T), c = cos(T), X = o.x - 7.85 * s, V = o.v - 7.85 * c; return [{id, post, T, boys: !i, let: false, went: false, at: (a, b) => [X + a * c + b * s, V - a * s + b * c], back: (x, v) => [(x - X) * c - (v - V) * s, (x - X) * s + (v - V) * c]}]; }); l.L = L; return this.houses_ = l; },
  /** Somebody takes them along, or they have a card to show. */
  get invited() { return this.card === 'have'; },
  STOP: {'Hostel guard': [['Stop there!', 'Only hostel boys go inside.'], ['Again you?', 'Stop, stop. Come back.'], ['Hello! That side is not for you.']], Warden: [['Excuse me! Where are you going?', 'This is girls’ hostel.'], ['You again. Come back from there.'], ['Stop. Nobody goes that side.']]},
  GRAB: {'Hostel guard': ['No card, no entry. Come. Out.', 'I told you nicely. Now walk.', 'Every day one new hero.'], Warden: ['Out. Walk with me.', 'I’m old, not blind. Come.', 'Come, come. Outside.']},
  AFTER: {'Hostel guard': ['Bring hostel ID card, then we’ll talk.', 'Play carrom, sit, eat. But not inside.', 'Go home. Your mother is waiting.'], Warden: ['Next time I’ll call your father.', 'You can sit in front. Inside, no.', 'I’m writing your name in the register.']},
  /** They stand in the corridor; whoever goes past them without being let in is called, followed, and taken out by the arm. */
  watch(dt, w) {
    if (!this.plan.angled || !w) return; const F = Folk; { const W = F.by['Hostel warden']; if (W && !F.drag) W.off = this.late || Haunt.on || Visit.on; } /* he doesn't sleep here */ if (Haunt.on || F.drag || this.fade || this.scene || !F.ready) { this.after = null; return; }
    if (this.late) this.pass = false; for (const h of this.houses) {
      const g = F.by[h.id]; if (!g) continue; const [a, b] = h.back(w.x, w.v); if (h.boys) { if (this.hunt) { this.hunted(dt, w, h, g, a, b); continue; } if (this.pass) h.let = true; this.wrong(dt, w, h, a, b); } const far = abs(a) > 14 ? abs(a) > 60 || abs(b) > 60 : abs(b) > 60; if (far) { if (h.home) { h.home = false; F.set(g, h.post); } h.let = h.went = false; if (this.after?.h === h) this.after = null; continue; }
      const deep = abs(a) > 9.7 && abs(a) < 28.6 && abs(b) < 8.5 && w.y < 7, back = !deep && (abs(a) < 7.4 || abs(b) > 4.2 || abs(a) > 29), C = this.after?.h === h ? this.after : null;
      if (h.boys && this.asleep) { if (deep && !h.went) { h.went = true; this.enter(w); } if (back && h.went) this.left(h); this.after = C ? null : this.after; continue; }
      if (h.went && back) this.left(h); if (h.let) { if (deep) h.went = true; if (!C) continue; }
      if (deep && !C && !h.let) { if (h.boys && this.invited) { if (F.t - (this.asked || -99) > 12) { this.asked = F.t; this.lines(w); } continue; } h.n = (h.n ?? -1) + 1; this.after = {h, t: 0}; F.hush(); g.path = null; g.legs = []; g.sit = false; F.say(...this.STOP[h.id][h.n % 3].map(l => [h.id, l])); continue; }
      if (C) { C.t += dt; if (!deep && back || h.let) { this.after = null; h.home = true; continue; }
        const near = hypot(w.x - g.x, w.v - g.v); if (near < 1.1 && abs(w.y - g.y) < .8) { this.after = null; this.takeOut(w, h, a, b); continue; }
        if (C.t > .7) this.come(g, h, w, a, b, C.t > 14 ? 6.4 : 4.9, dt); else g.go = 0;
      } else if (h.home) { const [x, v, r] = F.AT[h.post]; if (hypot(x - g.x, v - g.v) < .2) { h.home = false; g.way = null; F.set(g, h.post); } else this.come(g, h, {x, v, y: .5}, 8, 1, 1.9, dt); }
    }
  },
  /** The stairs at an end of the corridor, from their foot to the door on top, in the house's own measures. */
  flight(s) { return [[s * 27 - .65, .3], [s * 27 - .65, 5.05], [s * 27 + .65, 5.05], [s * 27 + .65, 1.2]]; },
  /** Whether somebody is on those stairs, and how far up in metres of way. */
  climbed(a, b, y) { if (abs(a) < 25.7 || abs(a) > 28.4 || b < .45 || b > 5.7 || y < .4) return 0; const P = this.flight(sign(a)); return b > 4.5 ? 4.75 + cl(abs(a - P[0][0]), 0, 1.3) : y < 2.2 ? b - .3 : 6.05 + 5.05 - b; },
  /** The place so far up. */
  onFlight(s, m) { const P = this.flight(s); for (let i = 1; i < 4; i++) { const l = hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (m <= l || i === 3) { const t = min(1, m / l); return [mix(P[i - 1][0], P[i][0], t), mix(P[i - 1][1], P[i][1], t)]; } m -= l; } },
  /** The way from one place in and round the house to another, over squares of 30 cm in its own measures; null if there's none. Only this house is searched, so it costs next to nothing. */
  within_(h, from, to) {
    const D = .3, A0 = -29.4, B0 = -21, W = 197, N = 137, place = Own.place; if (h.map?.place !== place) h.map = {place, ok: new Int8Array(W * N), y: new Float32Array(W * N)}; const M = h.map, at = c => h.at(A0 + (c / N | 0) * D, B0 + c % N * D);
    const can = c => { if (!M.ok[c]) { const [x, v] = at(c), y = M.y[c] = place.ground(x, v, .6); M.ok[c] = y < .8 && !place.hit(x, v, .2, y) ? 1 : -1; } return M.ok[c] > 0; }, near = ([x, v]) => { const [a, b] = h.back(x, v), i = round((a - A0) / D), j = round((b - B0) / D); let best = -1, d = 1e9; for (let p = -4; p <= 4; p++) for (let q = -4; q <= 4; q++) { const I = i + p, J = j + q; if (I < 0 || J < 0 || I >= W || J >= N || hypot(p, q) >= d) continue; const c = I * N + J; if (can(c) && Own.clearLine(x, v, ...at(c), M.y[c] + .3, .06, 1)) { d = hypot(p, q); best = c; } } return best; };
    const s = near(from), e = near(to); if (s < 0 || e < 0) return null; const was = new Int32Array(W * N).fill(-1), line = [e]; was[e] = e; // from the goal back, so that the way can be read off forwards
    for (let n = 0; n < line.length && was[s] < 0; n++) { const c = line[n], i = c / N | 0, j = c % N, open = (p, q) => i + p >= 0 && i + p < W && j + q >= 0 && j + q < N && can(c + p * N + q) && abs(M.y[c + p * N + q] - M.y[c]) < .32; for (const [p, q] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const k = c + p * N + q; if (!open(p, q) || was[k] >= 0 || p && q && (!open(p, 0) || !open(0, q))) continue; was[k] = c; line.push(k); } }
    if (was[s] < 0) return null; const cells = [s]; while (cells.at(-1) !== e) cells.push(was[cells.at(-1)]); const P = cells.map(at), out = [P[0]]; for (let k = 0; k < P.length - 1;) { let z = min(P.length - 1, k + 40); while (z > k + 1 && !Own.clearLine(...P[k], ...P[z], max(M.y[cells[k]], M.y[cells[z]]), .2)) z = k + (z - k >> 1); out.push(P[z]); k = z; } out.push(to); return out;
  },
  /** The keeper goes there on their feet: by the doors, along the corridor and up the stairs, never through a wall. */
  come(g, h, to, a, b, fast, dt) {
    const [ga, gb] = h.back(g.x, g.v), up = this.climbed(ga, gb, g.y), top = this.climbed(a, b, to.y), s = sign(top ? a : ga); g.f = 0; if (hypot(to.x - g.x, to.v - g.v) < 1.8 && abs(to.y - g.y) < .5 && Own.clearLine(g.x, g.v, to.x, to.v, max(g.y, to.y), .12)) { g.way = null; this.step(g, [to.x, to.v], fast, dt); return; }
    if (up || top && hypot(ga - this.flight(s)[0][0], gb - .3) < .35) { const m = up + cl((top && sign(a) === sign(ga) ? top : -.4) - up, -.5, .5); g.way = null; this.step(g, m <= .05 ? h.at(s * 27 - .65, -.3) : h.at(...this.onFlight(s, m)), fast * .8, dt); return; }
    const [x, v] = top ? h.at(...this.flight(s)[0]) : [to.x, to.v]; g.wait = (g.wait || 0) - dt;
    if (!g.way || !g.way.length || g.wait <= 0 && hypot(g.goal[0] - x, g.goal[1] - v) > .8) { g.goal = [x, v]; g.wait = .5; g.way = this.within_(h, [g.x, g.v], [x, v]) || []; if (hypot(x - g.x, v - g.v) < 2.2 && Own.clearLine(g.x, g.v, x, v, g.y, .16)) g.way = [[x, v]]; }
    while (g.way.length > 1 && hypot(g.way[0][0] - g.x, g.way[0][1] - g.v) < .22) g.way.shift(); if (g.way.length) { this.step(g, g.way[0], fast, dt); if (hypot(g.way[0][0] - g.x, g.way[0][1] - g.v) < .05) g.way.shift(); } else g.go = 0;
  },
  step(g, [x, v], fast, dt) { const d = hypot(x - g.x, v - g.v), to = atan2(x - g.x, v - g.v), go = min(d, fast * dt); g.h = ang(g.h + cl(ang(to - g.h), -9 * dt, 9 * dt)); g.x += sin(to) * go; g.v += cos(to) * go; g.y = Own.place.ground(g.x, g.v, g.y + .12); g.go = min(1, fast / 1.6) * (go > 1e-4 ? 1 : 0); g.gait = (g.gait || 0) + go; },
  /** Out of the corridor again on their own feet. */
  left(h) { h.went = false; if (h.boys && this.pass) return; h.let = false; this.room = 0; this.peeps = null; this.gone?.(); if (h.boys) for (const d of this.doors()) d.push = undefined; },
  // ---- Whoever goes in as Dipu ----
  /** In the wrong wing the warden calls them, comes, and takes them over to Dipu's side. */
  wrong(dt, w, h, a, b) {
    const F = Folk, W = F.by['Hostel warden'], L = this.lead; if (!W || W.off) { this.lead = null; return; } const astray = this.pass && a < -9.7 && a > -28.6 && abs(b) < 8.5 && w.y < 7;
    if (!L) { if (astray && !F.now && !F.lines.length && !F.with) { this.strays = (this.strays ?? -1) + 1; this.lead = {t: 0}; W.way = null; W.legs = []; F.say(...[[['Hostel warden', 'Dipu! Where are you going?'], .3, ['Hostel warden', 'I think your room is written on the other side.']], [['Hostel warden', 'Dipu, again?'], .3, ['Hostel warden', 'The other side. Come, I’ll take you.']]][this.strays % 2]); }
      else if (W.home) { const [x, v] = F.AT.bwarden; if (hypot(x - W.x, v - W.v) < .2) { W.home = false; W.way = null; F.set(W, 'bwarden'); } else this.come(W, h, {x, v, y: .5}, -10.2, 1.35, 1.6, dt); } return; }
    L.t += dt; if (!astray && a > -7) { this.lead = null; W.home = true; return; } const near = hypot(w.x - W.x, w.v - W.v) < 1.15 && abs(w.y - W.y) < .8;
    if (!near) { if (L.t > .7) this.come(W, h, w, a, b, L.t > 9 ? 5 : 3, dt); return; } W.go = 0; W.h = ang(W.h + ang(atan2(w.x - W.x, w.v - W.v) - W.h) * min(1, dt * 6)); if (L.t < 3.4) return;
    F.startDrag({actor: W, w, f: 0, free: true, soft: true, pace: 1.3, path: this.wayTo(w, h, a, b, h.at(11.6, 0)), onDoorOpen: (...q) => this.doorsBy(...q), onDone: () => { this.letGo(); this.lead = null; W.way = null; W.home = true; F.say(['Hostel warden', 'There. Go till the end.']); }});
  },
  /** The guard has looked it up in the register. He comes running, and this time it's out. */
  hunted(dt, w, h, g, a, b) {
    const F = Folk, q = this.hunt; q.t += dt; if (abs(b) > 13 || abs(a) > 31) { this.found_out(h); h.home = true; return; }
    const d = hypot(w.x - g.x, w.v - g.v), level = abs(w.y - g.y) < .8; if (!q.said && d < 4.5 && level) { q.said = true; F.hush(); F.say(['Hostel guard', 'I just checked the records. You aren’t Dipu.'], .15, ['Hostel guard', 'Get the hell out!']); }
    if (d < 1.1 && level && q.said) { this.hunt = null; this.scene = {at: [g.x, g.v]}; this.dragOut(w, 'day'); return; } this.doorsBy(g.x, g.v, g.x, g.v); this.come(g, h, w, a, b, q.t > 12 ? 6.4 : 4.4, dt);
  },
  found_out(h) { this.hunt = null; this.pass = false; this.letGo(); h.let = h.went = false; this.room = 0; this.peeps = null; },
  /** What he says while he pulls; on a slow computer everybody does look the same, and the player knows whose fault that is. */
  same() { return Gfx.bootQuality === 'low' ? [['Hostel guard', 'Everyone looks the same!!'], .5, ['Me', 'Hey, he scolded you, not me.'], .2, ['Me', `You’re the one with the potato ${Touch.on ? 'phone' : 'PC'}.`]] : [['Hostel guard', 'Don’t know why everyone looks the same in here.']]; },
  /** On foot from where they are, down the stairs first if they are up there. */
  wayTo(w, h, a, b, end) {
    const s = sign(a) || 1, up = this.climbed(a, b, w.y), path = [[w.x, w.v]]; let from = [w.x, w.v]; if (up) { for (let m = up - .5; m > 0; m -= .5) path.push(h.at(...this.onFlight(s, m))); from = h.at(s * 27 - .65, -.2); path.push(from); }
    const l = this.within_(h, from, end); if (l) path.push(...l); else path.push(h.at(a, 0)); path.push(end); return path;
  },
  /** The way out by the door beside the wing, on foot and never dark: down the stairs if they are up there, along the corridor, over the steps. */
  wayOut(w, h, a, b) {
    const s = sign(a) || 1, path = this.wayTo(w, h, a, b, h.at(s * 7.85, 3)); path.push(h.at(s * 7.85, 4.4), h.at(s * 7.85, 6.9)); return {path, to: h.at(s * 7.85, 8.5)};
  },
  /** The doors open before them and fall shut again. */
  doorsBy(x, v, ax, av) { for (const d of Own.place.doors) if (!d.f && !d.shut && (hypot(d.o.x - x, d.o.v - v) < 2.2 || hypot(d.o.x - ax, d.o.v - av) < 2.2)) { d.push = 1; (this.pushed ||= new Set()).add(d); } },
  letGo() { for (const d of this.pushed || []) d.push = undefined; this.pushed = null; },
  /** By the arm along the corridor and out. */
  takeOut(w, h, a, b) {
    const g = Folk.by[h.id], n = h.n % 3, {path, to} = this.wayOut(w, h, a, b); w.f = 0; w.path = null; this.gone?.(); Folk.hush(); Folk.say([h.id, this.GRAB[h.id][n]]);
    Folk.startDrag({actor: g, w, f: 0, free: true, pace: 1.5, path, shoveDir: [sin(h.T), cos(h.T)], shoveTo: to, onDoorOpen: (...q) => this.doorsBy(...q), onShove: () => { this.room = 0; this.peeps = null; Folk.lines = []; Folk.line = 0; Folk.now = null; /* not hush(): that would end the scene here, and whoever threw them out would never walk back */ Folk.say([h.id, this.AFTER[h.id][n]]); }, onDone: () => { this.letGo(); g.way = null; h.home = true; }});
  },
  // ---- Who gives out the food ----
  COOKS: [[3.1, -9.95, {she: true, hair: 'bun', skin: '#9c6238', c: '#c2622c', c2: '#3f7a4a', wear: 'saree', tall: .15}], [-3.6, -9.95, {hair: 'short', skin: '#8f5a34', c: '#e4e0d4', wear: 'shirt', legs: '#3a3f48', tall: .45}]],
  mess(r, w) { this.drips(r, w); r.rise = 0; Mess.draw(r, w); }, // mess.js
  /** The taps that were never repaired: a drop swells, falls and breaks, in the cooler's tray, in the trough and from the old filter's pipe. */
  drips(r, w) { for (const h of this.plan.angled ? this.houses : []) { if (hypot(...h.back(w.x, w.v)) > 16) continue; r.rise = 0; const t = Haunt.calm ? .2 : Folk.t, W = [.72, .86, .92]; [[6.55, -2.39, 1.05, .88, 1.7], [6.27, -2.39, 1.05, .88, 3.1], [8.2, -3.02, .43, .01, 2.3], [-7.63, -2.87, 1.05, .775, 1.2], [-8.69, -2.87, 1.05, .775, 2.7]].forEach(([a, b, y1, y2, T], i) => { const [x, v] = h.at(a, b), y = Own.place.ground(x, v, .8), k = (t / T + i * .37) % 1 * T, F = sqrt((y1 - y2) / 4.9), s = k - (T - F - .28); if (s < 0) { const q = .006 + .008 * max(0, 1 + s / .8); r.cube(x, y + y1 - q, v, q, q * 1.7, q, 0, W); } else if (s < F) r.cube(x, y + y1 - 4.9 * s * s, v, .012, .034, .012, 0, W); else { const u = (s - F) / .28; for (let n = 0; n < 6; n++) { const c = n * 1.05 + i, d = .012 + .055 * u; r.cube(x + sin(c) * d, y + y2 + .06 * u * (1 - u) * 2.2 + .003, v + cos(c) * d, .007 * (1.2 - u), .007 * (1.2 - u), .007 * (1.2 - u), c, W); } if (u < .15 && h.drop !== i) { h.drop = i; const g = hypot(x - w.x, v - w.v); if (g < 7 && typeof Night !== 'undefined') Night.drop?.(.5 / (1 + g)); } } if (s < 0 && h.drop === i) h.drop = -1; }); } },
  /** The chips and the cold drinks in the store: nobody has ever got one. */
  SNACK: {chips: ['The developer didn’t have enough tokens to write the code for this. At least for now.', 'I can see the chips. I can’t take the chips. Somebody forgot to write that part.', 'My hand went there and nothing happened. This is a missing function.', 'All the tokens went into the carrom board. Nothing was left for chips.', 'If I look properly, it’s only six small boxes with colour on them.', 'Maybe in the next update. They always say next update.'],
    drink: ['Cold drinks. Fully drawn, not at all coded.', 'The door is not opening. The developer wrote “later” here and went to sleep.', 'It’s not even cold. Nobody wrote temperature in this game.', 'One bottle costs forty rupees. Coding one bottle costs more, it seems.', 'I’ll come back when the developer gets more tokens.']},
  snack(kind) { const l = this.SNACK[kind], k = (this.ate ||= {}); k[kind] = ((k[kind] ?? -1) + 1) % l.length; if (!Folk.now) Folk.say(['Me', l[k[kind]]]); },

  offers(w, try_) {
    if (!this.built || this.fade || this.scene) return; const y = w.y, A = this.plan.angled, H0 = A && this.houses[0]; if (A) Tales.offers(w, try_);
    if (A && !w.f && !Haunt.on) for (const [a, b, h, text, kind] of [[-2.65, -11.95, .4, 'Take chips', 'chips'], [-4.55, -11.95, 1.2, 'Take a cold drink', 'drink']]) { const [x, v] = H0.at(a, b); if (hypot(x - w.x, v - w.v) < 3 && H0.back(w.x, w.v)[0] < -1) try_(x, v, y, 1.9, {p: [x, y + h, v], text, do: () => this.snack(kind)}); }
    if (!this.inside) {
      const [x, v] = this.DOOR; if (!w.f && !(A && (H0.let || this.after || this.asleep))) try_(x, v, y, 2.1, {p: [x, y + 1.2, v], text: 'Go in', do: () => this.lines(w)});
      if (this.card === 'lies' && !w.f) { const [a, b] = this.spot; try_(a, b, y, 1.7, {p: [a, y + .25, b], text: 'Pick it up', do: () => { this.card = 'have'; Bag.take('card'); Folk.say(['', 'A hostel ID card. “Dipu. Room 7.”'], .5, ['', 'On the back somebody has written, “There are only six rooms.”']); }}); }
      return;
    }
    const [x, v] = this.P(this.plan.hall[0] - 1.2, this.plan.hall[1]); if (!A) try_(x, v, y, 1.7, {p: [x, y + 1.15, v], text: 'Go out', do: () => this.leave(w)});
    for (const d of this.doors()) if (!d.last && !(d.push > .05)) try_(d.o.x, d.o.v, y, 1.5, {p: [d.o.x, y + 1.25, d.o.v], text: 'Knock', do: () => this.knock(d)});
  },
  knock(d) { if (Folk.now) return; Night.knock(.5); setTimeout(() => Night.knock(.45), 190); Folk.say(.6, ...(this.late ? [.5] : [['Me', ['Hello?', 'Anybody in?', 'Excuse me?'][floor(random() * 3)]]]), ...Folk.one(this.late ? 'knockn' : 'knock', this.late ? Talk.hostel.knockLate : Talk.hostel.knock)); },
  tick(dt, w) {
    if (!this.built) return; const T = Folk, m = Sky.shown();
    if (!this.card && T.awake) { this.card = 'lies'; this.spot = this.LOST[floor(random() * this.LOST.length)]; }
    const g = this.guard; if (g && !g.path) g.sit = this.asleep; // on his chair, chin on his chest
    this.watch(dt, w); if (this.asleep && (!this.inside || this.plan.angled) && !w.f && !this.fade) { const d = hypot(g.x - w.x, g.v - w.v), s = this.at_ ? hypot(w.x - this.at_[0], w.v - this.at_[1]) / max(dt, 1e-3) : 0; if (s < 6) this.pace = mix(this.pace || 0, s, min(1, dt * 5)); if (d < 7 && this.pace > 2.2) { this.up = m + 12; if (this.plan.angled) Object.assign(this.houses[0], {let: false, went: false}); T.lines = []; T.line = 0; T.say(['Hostel guard', 'Who is running there?'], .4, ['Hostel guard', 'Hostel ID card?']); w.turnTo = atan2(g.x - w.x, g.v - w.v); } } this.at_ = [w.x, w.v];
    if (!this.inside || Folk.drag) return;
    if (this.scene) { this.scene.t += dt; while (this.scene?.cues[0]?.[0] <= this.scene?.t) this.scene.cues.shift()[1](); return; }
    // By day somebody looks out of a door, and all of them shut as soon as one comes near
    if (this.peeps) for (const p of this.peeps) { const d = hypot(p.d.o.x - w.x, p.d.o.v - w.v); if (p.k && !p.gone) { p.d.push = p.k; if (d < 4.6 && !this.told) { this.told = 1; T.say(['', 'He is looking at me like he knows me.'], .5, ['Somebody', 'He came.'], .6, ['Somebody else', 'Shut the door.']); } if (d < (this.told ? 2.5 : 1.7)) { p.gone = true; p.d.push = 0; p.d.slow = 0; setTimeout(() => Night.shut(p.d.o.x, p.d.o.v), 330); } } }
    if (!this.within(w) || this.hunt) return; const n = this.room += dt, [bx, , bv] = this.BOARD, sees = !this.seen && hypot(bx - w.x, bv - w.v) < 7.4 && abs(ang(atan2(bx - w.x, bv - w.v) - w.h)) < .5;
    if (sees && n > .8) { this.seen = true; this.room = 1; T.lines = []; T.line = 0; T.know.add('glasses').add('ritual'); if (this.late) T.say(['', 'That’s the platform near the Library.'], .5, ['', 'That’s…']); else T.say(['', 'That’s me.']); Night.heart(.8); }
    if (!this.late && (this.seen && n > 3.2 || n > 25)) this.thrown(w); else if (this.late && (this.seen && n > 7.5 || n > 20)) this.torch(w);
  },
  NIGHT_THROW_LINES: [
    'Go home. And stay at home.',
    'Learn from this. Next time we’ll not leave you outside.',
    'At night don’t come to this side. Next time nobody will let you go.',
  ],
  nightThrowIdx: 0,
  /** Drag player out by the collar down the hostel corridor and shove them outside into a fall. */
  dragOut(w, kind) {
    const g = this.guard, s = this.scene;
    if (!g || !w) { this.leave(w); return; }
    const Q = (x, v) => this.P(x, v), T = this.T + this.plan.turn, O = [sin(T), cos(T)], from = d => { const [x, v] = this.FRONT; return [x + O[0] * d, v + O[1] * d]; }, [wx, wv] = this.plan.back(w.x, w.v), gx = s?.at?.[0] ?? Q(118.8, 55.3)[0], gv = s?.at?.[1] ?? Q(118.8, 55.3)[1];
    this.scene = null;
    g.off = false; g.sit = false; g.f = 0; g.x = gx; g.v = gv; g.y = Own.place.ground(gx, gv, .6);
    const H0 = this.plan.angled ? this.houses[0] : null, out = H0 && this.wayOut(w, H0, ...H0.back(w.x, w.v)), path = out ? out.path : [[w.x, w.v]];
    if (H0) ; else if (this.plan.angled && wx < 117) path.push(Q(max(wx, 112), 56.2), Q(117.2, 56.2)); else if (wv < 54.8) path.push(Q(117.5, 55.3));
    if (!H0) path.push(this.LAST, ...this.plan.drag.map(q => Q(...q)));
    let same = kind === 'day'; const lines = same
      ? []
      : [['Hostel guard', this.NIGHT_THROW_LINES[this.nightThrowIdx++ % this.NIGHT_THROW_LINES.length]], .7, ['', 'He didn’t call the police. The phone was on the table.']];
    Folk.startDrag({
      actor: g, w, f: 0, path,
      shoveDir: O,
      shoveTo: out ? out.to : from(1.65), ...(out ? {free: true, pace: 1.5} : {}),
      onWay: k => { if (same && k > .12 && !Folk.now && !Folk.lines.length) { same = false; Folk.say(...this.same()); } },
      onDoorOpen: (x, v, ax, av) => { if (out) this.doorsBy(x, v, ax, av);
        for (const d of this.doors()) if (d.last && (hypot(d.o.x - x, d.o.v - v) < 2.2 || hypot(d.o.x - ax, d.o.v - av) < 2.2)) d.push = 1;
      },
      onMidCut: out ? null : (pw, pg) => {
        this.room = 0; this.peeps = null;
        for (const d of this.doors()) d.push = undefined;
        [pw.x, pw.v] = from(.55); pw.f = 0; pw.h = ang(T + PI); pw.y = Own.place.ground(pw.x, pw.v, .6);
        [pg.x, pg.v] = from(-.1); pg.f = 0; pg.h = ang(T); pg.y = Own.place.ground(pg.x, pg.v, .6);
        return {f: 0, shoveDir: O, shoveTo: from(1.65)};
      },
      onShove: () => {
        Folk.bossThrowRecent = 6.5; if (kind === 'day') { if (same) Folk.say(...this.same()); return; } // what he says on the way may go on
        Folk.lines = []; Folk.line = 0; Folk.now = null;
        Folk.say(...lines);
      },
      onDone: () => {
        if (kind === 'day') this.pass = false; if (out) { this.room = 0; this.peeps = null; this.letGo(); for (const d of this.doors()) d.push = undefined; for (const h of this.houses) h.let = h.went = false; g.way = null; H0.home = true; return; }
        Folk.set(g, 'porter');
      },
    });
  },
  /** By day: once they have seen the board, the guard is on his way; in the old, straight house he stands there at once. */
  thrown(w) {
    if (!this.plan.angled) { this.scene = {at: [...this.P(118.8, 55.3)]}; Folk.hush(); Folk.say(['Hostel guard', 'I just checked the records. You aren’t Dipu.'], .15, ['Hostel guard', 'Get the hell out!']); this.dragOut(w, 'day'); return; }
    const h = this.houses[0], g = this.guard, [a, b] = h.back(g.x, g.v); this.hunt = {t: 0}; g.path = null; g.legs = []; g.sit = false; g.way = null; if (a < 15 || abs(b) > 4) { [g.x, g.v] = h.at(14.5, .4); g.y = Own.place.ground(g.x, g.v, .6); g.f = 0; } Night.patter?.(g.x, g.v, 0, 1.4);
  },
  /** By night: a light in the door. The first time they are only sent away. */
  torch(w) {
    const [x, v] = this.LAST, first = !this.caught++; this.scene = {t: 0, kind: 'night', at: [...this.P(118.8, 55.3), this.T - PI / 2], cues: [[.1, () => { Night.click(); w.turnTo = atan2(x - w.x, v - w.v); }], [.9, () => { Folk.lines = []; Folk.line = 0; first ? Folk.say(['Hostel guard', 'Get out from here. Now.'], .3, ['Hostel guard', 'Go, or I’m calling the police.']) : Folk.say(['Hostel guard', 'Again this one!'], .4, ['Somebody', 'Then today only we’ll do it.'], .3, ['Somebody', 'Hold him. Take his phone.']); }],
      ...(first ? [[5.4, () => { this.up = Sky.shown() + 6; this.dragOut(w, 'night'); }]] : [[4.4, () => Night.patter(w.x, w.v, 0, 1.6)], [6.2, () => { this.scene.held = true; Night.heart(1); Folk.say(['Me', 'Leave me! Leave…']); }], [8.2, () => { this.scene.cloth = 8.2; }], [10.4, () => this.faint(w)]])]};
  },
  /** Everything goes black, and the next thing they see is dawn.js. */
  faint(w) { this.cut(() => { this.scene = null; this.peeps = null; Folk.hush(); Haunt.stir(); Haunt.reset(); Haunt.k = 1; Haunt.on = true; Own.place.empty = true; Trap.find(); Trap.begin(w); Glass.flat(); Den.s = {t: 0, act: 'dawn', den: null, gift: true}; Haunt.w = w; Haunt.frozen = 1; App.stop(); Voice.stop(); this.fade = null; this.card = 'taken'; Dawn.begin(w, 'hostel'); }, 1.5); },
  /** Held: they can't walk. */
  get holds() { return !!this.scene || !!this.fade || Loop.stops || (typeof Home !== 'undefined' && Home.on); },
  light() {
    const s = this.scene; if (!this.inside) return null; if (s?.kind === 'night') return [mix(s.at[0], Folk.w.x, .45), 1.15, -mix(s.at[1], Folk.w.v, .45), -.85 * sm(s.t / .25)]; const [x, v] = this.TABLE; return this.within(Folk.w) || hypot(Folk.w.x - this.LAST[0], Folk.w.v - this.LAST[1]) < 5 ? [x + .35 * cos(this.T), 1.25, -(v - .1), Haunt.calm ? .8 : .8 + .06 * sin(Folk.t * 9) * sin(Folk.t * 5.3)] : null;
  },
  // ---- What one sees ----
  /** The faces on it: rendered by the game itself, one small picture each. */
  face(p, how) { const c = document.createElement('canvas'), [x, v] = [40, -120], y = 0; c.width = 200; c.height = 240; return Desk.shoot({x: x + .02, y: 1.62, v: v - .78, h: 0, fov: .56, who: r => { r.cube(x, y, v + .42, 3, 3, .05, 0, how.back || [.62, .66, .64]); Photos.figure(r, x, y, v, p, {h: PI + .06, ...how}); }}, c) ? c : null; },
  board(gl) {
    if (this.tex && this.gl === gl) return this.tex; const seven = this.faces ??= [...Photos.all().filter(p => p.taken).slice(-7).map(p => [p, {dark: true}, p.taken]), [Desk.YOU, {back: [.80, .76, .68]}, 0]].map(q => ({q})), next = seven.find(f => !f.c); if (next) { next.c = this.face(next.q[0], next.q[1]); return null; } // one in every picture of the game, so that nothing stutters
    const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 1280; c.height = 800; g.fillStyle = '#a8855a'; g.fillRect(0, 0, 1280, 800); for (let i = 0; i < 2600; i++) { g.fillStyle = i % 2 ? 'rgba(70,45,20,.14)' : 'rgba(255,230,180,.12)'; g.fillRect(Photos.luck(i) * 1280, Photos.luck(i + .5) * 800, 3, 3); }
    const paper = (x, y, w, h, a, col, f) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = 'rgba(30,18,8,.35)'; g.fillRect(-w / 2 + 6, -h / 2 + 8, w, h); g.fillStyle = col; g.fillRect(-w / 2, -h / 2, w, h); f?.(w, h); g.fillStyle = '#b3261e'; g.beginPath(); g.arc(0, -h / 2 + 9, 7, 0, 7); g.fill(); g.restore(); }, INK = '#2a211b', RED = '#a5281f', pen = (s, x, y, size, col = INK) => { g.fillStyle = col; g.font = `${size}px "Segoe Print", "Bradley Hand", cursive`; g.textAlign = 'center'; g.fillText(s, x, y); };
    // The plan of the campus, with one place on it circled
    paper(1010, 250, 430, 330, .03, '#e9e2cf', (w, h) => { g.strokeStyle = INK; g.lineWidth = 3; const X = x => (x - 40) * 1.75, Y = v => -(v + 6) * 1.75; for (const [a, b, c2, d] of [[-21, 0, 16, 18], [36, -22, 100, 14], this.plan.angled ? [106, 66, 132, 84] : [86, 48, 122, 57]]) g.strokeRect(X(a), Y(d), X(c2) - X(a), Y(b) - Y(d)); g.beginPath(); g.moveTo(X(6), Y(-70)); g.lineTo(X(7), Y(-40)); g.lineTo(X(-2), Y(-8)); g.stroke(); const p = Offering.place(), x = X(p?.x ?? 6), y = Y(p?.v ?? 14); g.strokeStyle = RED; g.lineWidth = 6; for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(x, y, 25 + i * 2, 20 + i * 2, i * .3, 0, 7); g.stroke(); } pen('4:00', x + 92, y + 72, 44, RED); });
    // Those of the years before, in an uneven row, and a thread from each to the one in the middle
    const at = [[120, 150], [310, 118], [505, 160], [700, 122], [118, 590], [300, 655], [1130, 640]], me = [660, 500]; for (const [i, f] of seven.slice(0, 7).entries()) paper(...at[i], 138, 178, (Photos.luck(i * 3 + 2) - .5) * .16, '#ece5d4', () => { g.drawImage(f.c, 20, 24, 160, 176, -60, -80, 120, 132); pen(f.q[2], 0, 80, 24); });
    paper(...me, 250, 318, -.025, '#f3ecda', () => { g.drawImage(seven[7].c, 12, 14, 176, 200, -110, -142, 220, 250); pen(`${Eve.year}`, 0, 144, 34, RED); });
    g.strokeStyle = RED; g.lineWidth = 3; for (const [x, y] of at) { g.beginPath(); g.moveTo(x, y - 80); g.quadraticCurveTo((x + me[0]) / 2, (y + me[1]) / 2 + 26, me[0], me[1] - 150); g.stroke(); } paper(905, 640, 190, 130, .07, '#e8dfa8', () => { pen('forgets the', 0, -14, 25); pen('charger. always.', 0, 22, 25); }); paper(470, 420, 150, 96, -.09, '#d8e2dc', () => { pen('jacket: fits', 0, 8, 23); });
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); this.gl = gl; this.canvas = c; return this.tex = t;
  },
  /** Before the picture is begun: the board is painted while they are still in the corridor. */
  prepare() { const gl = Own.scene?.gl; if (gl && this.built && this.inside && !(this.tex && this.gl === gl)) this.board(gl); },
  draw(r, w) {
    if (!this.built) return; r.rise = 0; const t = Folk.t, still = Haunt.calm ? 0 : 1; this.mess(r, w); r.rise = 0;
    if (!this.inside) { // his chair, and the card that somebody has lost
      const g = this.guard; if (this.asleep && g && hypot(g.x - w.x, g.v - w.v) < 40) { const wood = [.34, .20, .12]; r.cube(g.x, g.y + .40, g.v, .48, .05, .46, g.h, wood); r.cube(g.x - sin(g.h) * .22, g.y + .62, g.v - cos(g.h) * .22, .46, .42, .04, g.h, wood); for (const [a, b] of [[-.2, -.2], [.2, -.2], [-.2, .2], [.2, .2]]) r.cube(g.x + a, g.y, g.v + b, .04, .40, .04, 0, wood); }
      if (this.card === 'lies' && !w.f) { const [x, v] = this.spot, y = Own.place.ground(x, v, .6) + .006; if (hypot(x - w.x, v - w.v) < 16) { Card.lie(r, 'card', x, y, v, .6, 1.35); } }
      return;
    }
    if (this.peeps) for (const p of this.peeps) if (p.k && !p.gone) { const o = p.d.o, [px, pv] = this.behind(p.d, -.20, .30); Photos.figure(r, px, w.y, pv, p.look, {h: atan2(w.x - o.x, w.v - o.v), lean: .03 * sin(t + p.i) * still}); }
    { const [x, v] = this.P(119.425, 54.88), [x2, v2] = this.P(119.425, 55.72); if (!this.doors().some(d => d.last && Own.place.swing.get(d.o.id) > .1)) r.bar([x, w.y + .012, v], [x2, w.y + .012, v2], .016, [1.6, 1.05, .45], .016, Offering.glow(r.gl, 'flame')); }
    const [bx, by, bv] = this.BOARD, T = this.T, off = z => this.P(111.32, 54.3 + z), gl = r.gl, {u} = r.lit, W = 2.9, H = W * 800 / 1280, wood = [.22, .13, .08]; for (const s of [-1, 1]) { r.cube(off(0)[0], w.y + by + s * (H / 2 + .02) - .025, off(0)[1], .05, .05, W + .12, T, wood); const [ex, ev] = off(s * (W / 2 + .03)); r.cube(ex, w.y + by - H / 2, ev, .05, H, .06, T, wood); }
    if (this.tex && this.gl === gl) { gl.bindTexture(gl.TEXTURE_2D, this.tex); gl.uniformMatrix4fv(u.model, false, matrixOf(bx, w.y + by, bv, PI / 2 + T, 0, 0, [W, H, 1])); gl.uniform3f(u.stretch, 1, 1, 1); gl.uniform4f(u.paint, 0, 0, 0, 0); gl.bindVertexArray(r.quad.vao); gl.drawArrays(gl.TRIANGLES, 0, r.quad.n); gl.bindTexture(gl.TEXTURE_2D, r.sheet); }
    const [x, v] = this.TABLE; Offering.light(r, x + .35, w.y + .76, v - .1, .17, 1, 1.4); Offering.light(r, x - .5, w.y + .76, v + .22, .10, 3, 1.4);
    // By day they stand round the table with their backs bent, and then all of them look up
    if (this.peeps?.length) { const k = Haunt.calm ? (this.room > .5 ? 1 : 0) : sm((this.room - .5) / .5), all = [[-1.15, -.92, 21], [-.12, -1.0, 5], [.92, -.94, 33], [1.5, -.42, 12], [-1.0, .98, 47]]; for (const [a, b, n] of all) { const [px, pv] = this.P(114.6 + a, 54.2 + b), to = atan2(x - px, v - pv), me = ang(atan2(w.x - px, w.v - pv) - to); Photos.figure(r, px, w.y, pv, Photos.someone(1500 + n), {h: to + .35 * k * cl(me, -1.6, 1.6), face: k * cl(me * .65, -1.1, 1.1), lean: mix(.20, .03, k)}); } }
    const s = this.scene; if (!s) return; const look = this.guard.look, near = s.held ? [w.x + sin(w.h) * .72, w.v + cos(w.h) * .72, ang(w.h + PI)] : s.at; const walk = s.kind === 'night' && this.caught > 1 ? sm((s.t - 4.2) / 1.8) : 0, X = s.held ? near[0] : mix(s.at[0], w.x + (s.at[0] - w.x) * .25, walk), V = s.held ? near[1] : mix(s.at[1], w.v + (s.at[1] - w.v) * .25, walk), H_ = atan2(w.x - X, w.v - V), hand = s.held ? q => [[q * .20, 1.42, .52], [q * .30, 1.26, .24]] : s.kind === 'day' ? q => q > 0 ? [[.14, 1.38, .58], [.28, 1.24, .26]] : [[-.22, .84, .05], [-.24, 1.1, .02]] : q => q > 0 ? [[.16, 1.32, .44], [.27, 1.14, .16]] : [[-.22, .84, .05], [-.24, 1.1, .02]];
    Photos.figure(r, X, w.y, V, look, {h: H_, arms: hand, gait: s.t, go: walk > 0 && walk < 1 ? .8 : 0, mouth: Folk.now?.who === 'Hostel guard' ? .5 + .5 * sin(t * 13) : 0}); if (s.kind === 'night' && !s.held) r.bar([X + sin(H_) * .42, w.y + 1.32, V + cos(H_) * .42], [X + sin(H_) * .60, w.y + 1.33, V + cos(H_) * .60], .030, [.10, .11, .13], .042);
    if (s.kind === 'night' && this.caught > 1 && s.t > 4) for (const q of [-1, 1]) { const d = mix(2.4, .62, sm((s.t - 4.2) / 1.9)), a = w.h + q * 1.05; Photos.figure(r, w.x + sin(a) * d, w.y, w.v + cos(a) * d, Photos.someone(q > 0 ? 1533 : 1512), {h: atan2(-sin(a), -cos(a)), gait: s.t, go: s.held ? 0 : .8, arms: s.held ? z => [[z * .16, 1.30, .46], [z * .28, 1.16, .2]] : undefined}); }
    if (s.cloth) { const k = sm((s.t - s.cloth) / 1.3), d = mix(.50, .20, k), y = w.y + mix(1.15, 1.56, k); r.cube(w.x + sin(w.h) * d, y - .11, w.v + cos(w.h) * d, .34, .22, .05, w.h, [.86, .84, .78]); }
  },
};
