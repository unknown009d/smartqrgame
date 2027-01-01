'use strict';
// The court beside the boys' hostel. Badminton and volleyball are written for the lawn beside the Admin building
// (badminton.js, volleyball.js), and all their numbers are places there. When the player is nearer to the hostel, both are
// played on its one court, one after the other: before a game is asked anything, whoever takes part is moved to where they
// would stand on the lawn, and afterwards back. What it draws goes the same way (`turn` in level.js).
const Court = {
  host: false, sport: 'badminton', pause: false, fresh: true, walkers: [], depth: 0, left: 0, A: -19.4, B: 16.6, LAWN: [-33.5, 4.2],
  /** The house beside it, if this campus has the court. */
  get home() { const L = typeof Own !== 'undefined' && Own.L; if (!L) return null; if (this.L !== L) { this.L = L; this.nets = null; const h = Hostel.houses?.[0]; if (h) { const [x, v] = h.at(this.A, this.B), by = m => L.objects.find(o => o.m === m && hypot(o.x - x, o.v - v) < 1), b = by('badmintonnet'), n = by('volleyballnet'); if (b && n) { this.nets = {badminton: b, volleyball: n}; this.at = [x, v]; this.T = h.T; this.h = h; } } } return this.nets ? this.h : null; },
  /** The middle of the court on the lawn that is played now. */
  get mid() { return this.sport === 'volleyball' ? [Badminton.VX, Badminton.VV] : [Badminton.CX, Badminton.CV]; },
  out(x, v) { const [cx, cv] = this.mid, a = x - cx, b = v - cv, c = cos(this.T), s = sin(this.T); return [this.at[0] + a * c + b * s, this.at[1] - a * s + b * c]; },
  in(x, v) { const [cx, cv] = this.mid, a = x - this.at[0], b = v - this.at[1], c = cos(this.T), s = sin(this.T); return [cx + a * c - b * s, cv + a * s + b * c]; },
  get on() { return this.host && this.depth > 0; },
  ground(x, v, y) { return this.on ? Own.place.ground(...this.out(x, v), max(y, .6)) : Own.place.ground(x, v, y); },
  from(x, v, k) { return this.on ? Night.from(...this.out(x, v), k) : Night.from(x, v, k); },
  /** Whether that game has the court now. On the lawn each has its own. */
  turn(sport) { return !this.host || !this.pause && this.sport === sport; },
  /** Racket and ball, side by side at the end of the court. */
  gear(lawn) { if (!this.host) return lawn; const [x, v] = this.mid; return [{id: 'hostel_racket', kind: 'racket', x: x + 7.15, dy: 0, v: v - .3, h: .8, label: 'Badminton racket', court: true}, {id: 'hostel_vball', kind: 'vball', x: x + 7.1, dy: 0, v: v + .35, h: 0, label: 'Volleyball', court: true}]; },
  /** From where they come out of the house, and the way over the grass. */
  way() { return [[-7.85, 3.1], [-7.85, 6.9], [-9.4, 11.4]].map(q => this.h.at(...q)); },
  entry() { return [0, .7, -.6, 1.3, -1.1].map(d => this.in(...this.h.at(-8.6 + d, 9 + d * .4))); },
  // ---- To the lawn and back ----
  everybody(extra) { const l = new Set(extra), B = Badminton, V = Volleyball; for (const p of [Folk.w, ...B.cast, ...B.vcast, ...(B.play?.npcs || []), ...(B.play?.watchers || []), ...(V.play?.npcs || []), ...(V.play?.watchers || []), ...(B.pickupWalk?.npcs || []), ...B.pickupCleanup, B.given?.guest && B.given.p]) if (p) l.add(p); return l; },
  inside(f, args = []) {
    if (!this.host || this.depth) return f(); const l = this.everybody(args.filter(a => a && typeof a === 'object' && typeof a.x === 'number' && typeof a.v === 'number' && 'h' in a)), T = this.T;
    for (const p of l) { [p.x, p.v] = this.in(p.x, p.v); p.h = ang(p.h - T); if (typeof p.turnTo === 'number') p.turnTo = ang(p.turnTo - T); } this.depth++;
    try { return f(); } finally { this.depth--; for (const p of l) { [p.x, p.v] = this.out(p.x, p.v); p.h = ang(p.h + T); if (typeof p.turnTo === 'number') p.turnTo = ang(p.turnTo + T); } }
  },
  /** Whatever is drawn at a place on the lawn lands on this court instead. */
  drawn(r, f) {
    if (!this.host) return f(); const [cx, cv] = this.mid, [ox, ov] = this.at, c = cos(this.T), s = sin(this.T), cam = r.cam, eye = cam && this.in(cam.eye[0], -cam.eye[2]);
    r.turn = m => { const q = Array.from(m); for (let i = 0; i < 16; i += 4) { let x = m[i], z = m[i + 2]; if (i === 12) { x -= cx; z += cv; } q[i] = x * c - z * s; q[i + 2] = x * s + z * c; } q[12] += ox; q[14] -= ov; return q; }; if (cam) r.cam = {...cam, eye: [eye[0], cam.eye[1], -eye[1]]};
    try { return f(); } finally { r.turn = null; r.cam = cam; }
  },
  // ---- One after the other ----
  /** Two sets of players: those of the lawn, and boys of this hostel. */
  casts() { if (this.sets) return this.sets; const B = Badminton, mine = (l, n) => l.filter(p => p.role === 'student').map((p, i) => ({...p, off: true, plain: p.plain + 60, look: {...Hostel.boy(n + i * 13), grey: false}, home: [p.hx, p.hv, p.hh]})); return this.sets = {lawn: [B.cast, B.vcast], hostel: [mine(B.cast, 3700), mine(B.vcast, 3900)]}; },
  list(sport = this.sport) { return sport === 'volleyball' ? Badminton.vcast : Badminton.cast; },
  use(sport) { this.sport = sport; for (const k of ['badminton', 'volleyball']) { const o = this.nets[k], y = k === sport ? 0 : -6; if ((o.y || 0) !== y) { o.y = y; Own.scene?.touch(o); } } const B = Badminton; B.ball = B.vball = B.stray = B.strayLob = null; B.queued = B.readyStepIn = Volleyball.queued = Volleyball.readyStepIn = false; const w = this.way(); B.HOSTEL_EXIT = [w[2], this.h.at(-7.85, 6.7)].map(q => this.in(...q)); },
  move(host) {
    const B = Badminton, s = this.casts(); for (const p of [...B.cast, ...B.vcast]) { p.off = true; p.leaving = false; p.go = 0; } this.EXIT ||= B.HOSTEL_EXIT; this.host = host; this.walkers = []; this.pause = false; this.fresh = true; this.left = 200 + 80 * random(); B.pickupCleanup = []; B.rainHuddle = false; B.lightFixer = null; [B.cast, B.vcast] = host ? s.hostel : s.lawn;
    if (host) this.use(random() < .6 ? 'badminton' : 'volleyball'); else { B.HOSTEL_EXIT = this.EXIT; B.ball = B.vball = B.stray = B.strayLob = null; }
  },
  go(p, path, pace = 1.35, then) { this.walkers.push({look: p.look, x: p.x, v: p.v, y: p.y || 0, h: p.h, gait: p.gait || 0, go: 0, path: path.map(q => [...q]), pace, then}); },
  /** Those who played go in. */
  leave(pace) { const w = this.way(); for (const p of this.list()) { if (p.off) continue; this.go(p, [w[2], w[1], w[0]], pace); p.off = true; p.go = 0; } },
  /** The others come out, each to their own place; when all are there, they begin. */
  enter(sport) {
    this.use(sport); this.pause = true; this.left = 200 + 80 * random(); const way = this.way(), l = this.list(); let n = 0; for (const p of l) { [p.hx, p.hv, p.hh] = p.home; const to = this.out(p.hx, p.hv), k = n++; this.go({look: p.look, x: way[0][0], v: way[0][1], y: .48, h: this.T}, [...way, to], 1.3 + .12 * (k % 3), true); this.walkers.at(-1).wait = k * 1.1; }
  },
  runIn() { this.leave(2.7); Badminton.rainHuddle = false; },
  /** They want this game: at once if nobody is playing, else not now. */
  ask(sport) { if (this.sport === sport && !this.pause) return true; if (Badminton.windowOf(Sky.shown())) { if (!Folk.now) Folk.say(['Student', this.pause ? 'One minute. Let them come.' : sport === 'volleyball' ? 'First let us finish badminton. After that, volleyball.' : 'Volleyball is going on. After this, badminton.']); return false; } this.use(sport); return true; },
  tick(dt, w, m) {
    const h = this.home, B = Badminton, V = Volleyball; if (!B.ready) B.init(); const busy = B.play || V.play || B.pickupWalk || B.inviteWalk; if (!busy) { const near = !!h && hypot(w.x - this.at[0], w.v - this.at[1]) < hypot(w.x - this.LAWN[0], w.v - this.LAWN[1]); if (near !== this.host) this.move(near); } if (!this.host) return;
    for (const p of this.walkers) { if (p.wait > 0) { p.wait -= dt; continue; } const q = p.path[0]; if (!q) continue; const d = hypot(q[0] - p.x, q[1] - p.v), to = atan2(q[0] - p.x, q[1] - p.v); if (d < .25) { p.path.shift(); if (!p.path.length) p.go = 0; continue; } const s = min(d, p.pace * dt); p.h = ang(p.h + cl(ang(to - p.h), -6 * dt, 6 * dt)); p.x += sin(to) * s; p.v += cos(to) * s; p.gait += s; p.go = min(1, p.pace / 1.4); p.y = Own.place.ground(p.x, p.v, p.y + .2); }
    this.walkers = this.walkers.filter(p => p.path.length || p.then); const [dx, dv] = h.at(-7.85, 4.3); this.door ??= Own.place.doors.find(d => !d.f && hypot(d.o.x - dx, d.o.v - dv) < .5); if (this.door) { const by = this.walkers.some(p => !(p.wait > 0) && hypot(p.x - dx, p.v - dv) < 1.7); if (by) this.door.push = 1; else if (this.held_) this.door.push = undefined; this.held_ = by; }
    if (this.pause && !this.walkers.some(p => p.then && p.path.length)) { this.pause = false; this.walkers = this.walkers.filter(p => !p.then); this.fresh = true; }
    const dry = (Weather.rain || 0) < .25, live = B.windowOf(m) && dry && Folk.here && !Haunt.on && !Sky.powerOff(); if (!live) { if (this.pause) { this.pause = false; this.walkers = this.walkers.filter(p => !p.then); } this.fresh = false; return; } if (busy || this.pause) return;
    if (this.list().every(p => p.off)) { if (!this.fresh) this.enter(this.sport); return; } this.fresh = false; // begun while they were watching: they come out of the house
    this.left -= dt; if (this.left < 0 && !Folk.with && !Folk.now && !B.queued && !B.readyStepIn && !V.queued && !V.readyStepIn && !B.isWrapping(m + 25)) { this.leave(); this.enter(this.sport === 'volleyball' ? 'badminton' : 'volleyball'); }
  },
  draw(r, w) { if (!this.host || !Folk.here || Haunt.on || w.f) return; r.rise = 0; for (const p of this.walkers) if (!(p.wait > 0)) Photos.figure(r, p.x, p.y, p.v, p.look, {h: p.h, gait: p.gait, go: p.go}); },
};
{ // Whatever the rest of the game calls goes through Court; what only counts or is only asked stays as it is
  const wrap = (o, name, f) => { const was = o[name]; if (was) o[name] = function (...a) { return f(() => was.apply(o, a), a, b => was.apply(o, b)); }; };
  for (const [o, names] of [[Badminton, 'startMatch handoverOffer handOver endMatch onFocus onSpaceDown onSpaceUp onDive onSmashPress onTrick tossStray joinQueue'], [Volleyball, 'gatherAndStart startMatch handoverOffer handOver endMatch onFocus onSpaceDown onSpaceUp onDive onSmashPress onTrick pickupBall tick joinQueue']]) for (const n of names.split(' ')) wrap(o, n, (go, a) => Court.inside(go, a));
  wrap(Badminton, 'startPickup', (go, a) => Court.host && !Court.depth && !Court.ask(a[1]) ? false : Court.inside(go, a));
  wrap(Badminton, 'tick', (go, a) => { if (Own.on && Own.L?.base === 'nielit') Court.tick(a[0], a[1], a[2]); return Court.inside(go, a); });
  for (const o of [Badminton, Volleyball]) {
    wrap(o, 'handoverOffer', go => { const q = go(); if (q && Court.host && !Court.depth) { const [x, v] = Court.out(q.p[0], q.p[2]); q.p = [x, q.p[1], v]; } return q; });
    wrap(o, 'draw', (go, a) => { Court.inside(() => Court.drawn(a[0], go), a); if (o === Badminton) Court.draw(a[0], a[1]); });
    wrap(o, 'offers', (go, a, by) => { if (!Court.host) return go(); const [w, try_] = a; Court.inside(() => by([w, (x, v, y, d, q) => { const c = Court.depth; Court.depth = 0; const [X, V] = Court.out(x, v), P = q.p && Court.out(q.p[0], q.p[2]); const l = Court.back_(w); try { try_(X, V, y, d, {...q, ...(P ? {p: [P[0], q.p[1], P[1]]} : {})}); } finally { l(); Court.depth = c; } }]), a); });
  }
  /** For a moment they stand where they really are. */
  Court.back_ = w => { const {x, v, h} = w; [w.x, w.v] = Court.out(x, v); w.h = ang(h + Court.T); return () => { w.x = x; w.v = v; w.h = h; }; };
  const vel = SportDive.vel; SportDive.vel = function () { const q = vel.call(this); if (!q || !Court.host) return q; const c = cos(Court.T), s = sin(Court.T); return {x: q.x * c + q.v * s, v: -q.x * s + q.v * c}; };
}
