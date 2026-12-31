'use strict';
// Carrom, played like badminton and volleyball: hold Space for power, E for focus, left click or F for the power shot with the gold ring,
// right click or V for a trick, B to get up. The mouse aims, A and D slide the striker along one's own line.
// A table knows nothing about the room round it, so it can stand anywhere and move along when a room is rebuilt:
//   Carrom.add({id, at: () => [x, v, top, h], stand, seat, cast: [{name, look} × 3], here: () => …, people: () => …, words})
// [at]: the middle, the height of the top and which way seat 0 looks (radians), asked anew each time. [stand]: its own crossed legs, or
// none if there is a table already. [seat]: how far away one sits. [cast]: who sits to the right, opposite (one's partner) and to the left.
// [here]: whether it can be used now; [people]: whether they are there. [words]: lines of their own, see Carrom.WORDS.
class CarromBoard {
  constructor(at) { this.K = 1.3; /* how much bigger it is built than a real one; everything else here is in a real board's metres */ this.S = .37; this.R = .021; this.at = at; this.still = true; this.ball = null; this.tock = 0; this.rack(); }
  rack() { const c = [[0, 0, 2]]; for (let i = 0; i < 6; i++) c.push([sin(i * PI / 3) * .034, cos(i * PI / 3) * .034, i % 2]); for (let i = 0; i < 12; i++) c.push([sin(i * PI / 6 + .2) * .069, cos(i * PI / 6 + .2) * .069, i % 2]); this.set(c); }
  set(c) { this.coins = c.map(([x, v, k]) => ({x, v, k, a: 0, b: 0, r: .016})); this.ball = null; this.still = true; }
  /** From the board's own metres to the world's; [out] the same for what stands round it, which is not made bigger. */
  to(x, v) { return this.out(x * this.K, v * this.K); }
  out(x, v) { const [X, V, , h = 0] = this.at(), s = sin(h), c = cos(h); return [X + x * c + v * s, V - x * s + v * c]; }
  /** Seat [s] (0 to 3, to the right): [a] along its own edge, [b] away from it. */
  side(s, a, b) { const y = -s * PI / 2; return [a * cos(y) + b * sin(y), b * cos(y) - a * sin(y)]; }
  start(s, u) { return this.side(s, u, -.27); }
  free(s, u) { const [x, v] = this.start(s, u); return this.coins.every(c => hypot(c.x - x, c.v - v) > c.r + this.R + .001); }
  pockets() { const p = this.S - .040; return [[p, p], [p, -p], [-p, p], [-p, -p]]; }
  shoot(s, u, aim, speed) { const [x, v] = this.start(s, u), h = aim - s * PI / 2; this.ball = {x, v, k: 3, a: sin(h) * speed, b: cos(h) * speed, r: this.R}; this.still = false; this.fell = []; this.foul = false; this.hits = 0; }
  sound(x, v, f, vol, low = false) { if (!Night.c || !Voice.on || Voice.silent) return; const o = Night.from(...this.to(x, v), 1.2); Night.tone(o, f, f * .45, low ? .09 : .035, vol, {type: 'triangle', cut: low ? 900 : 2800, soft: .002}); }
  tick(dt, mute = false) {
    if (this.still) return; const all = [...this.coins, this.ball].filter(Boolean), E = this.S - .02, top = max(.2, ...all.map(c => hypot(c.a, c.b))), n = max(2, Math.ceil(top * min(dt, .05) / .002)), h = min(dt, .05) / n; let hit = 0, at = null; this.tock -= dt;
    for (let i = 0; i < n; i++) {
      for (const c of all) {
        if (c.gone) continue; c.x += c.a * h; c.v += c.b * h; const s = hypot(c.a, c.b), t = max(0, s - 1.05 * h); if (s) { c.a *= t / s; c.b *= t / s; }
        if (this.pockets().some(([x, v]) => hypot(c.x - x, c.v - v) < .034)) { c.gone = true; if (c === this.ball) this.foul = true; else this.fell.push(c.k); if (!mute) this.sound(c.x, c.v, 210, .30, true); continue; }
        for (const [q, z] of [['x', 'a'], ['v', 'b']]) if (abs(c[q]) > E - c.r) { c[q] = sign(c[q]) * (E - c.r); if (c[q] * c[z] > 0) { if (abs(c[z]) > hit) { hit = abs(c[z]); at = [c, 420]; } c[z] *= -.74; } }
      }
      for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
        const p = all[i], q = all[j]; if (p.gone || q.gone) continue; const dx = q.x - p.x, dv = q.v - p.v, d = hypot(dx, dv) || 1e-4, r = p.r + q.r; if (d >= r) continue; const nx = dx / d, nv = dv / d, o = (r - d) / 2; p.x -= nx * o; p.v -= nv * o; q.x += nx * o; q.v += nv * o;
        const mp = p.k === 3 ? 2.2 : 1, mq = q.k === 3 ? 2.2 : 1, u = (p.a - q.a) * nx + (p.b - q.b) * nv; if (u <= 0) continue; const J = 1.88 * u / (1 / mp + 1 / mq); p.a -= J / mp * nx; p.b -= J / mp * nv; q.a += J / mq * nx; q.b += J / mq * nv; this.hits++; if (u > hit) { hit = u; at = [p, 980]; }
      }
    }
    if (at && hit > .12 && this.tock <= 0 && !mute) { this.tock = .045; this.sound(at[0].x, at[0].v, at[1], .12 * min(1.6, hit)); }
    if (all.some(c => !c.gone && (c.a || c.b))) return; this.still = true; if (this.foul && this.coins.length < 19) this.coins.push({x: 0, v: 0, k: 1, a: 0, b: 0, r: .016}); this.ball = null; this.coins = this.coins.filter(c => !c.gone);
  }
  /** Where something of radius [r] goes from (x, v) in direction [h]: up to a piece, or the frame. */
  ray(x, v, h, r, not) {
    const a = sin(h), b = cos(h), E = this.S - .02 - r; let d = min(a ? ((a > 0 ? E : -E) - x) / a : 9, b ? ((b > 0 ? E : -E) - v) / b : 9), c = null; d = max(0, d);
    for (const q of this.coins) { if (q === not || q.gone) continue; const X = q.x - x, V = q.v - v, t = X * a + V * b, s = X * X + V * V - t * t, R = r + q.r; if (t <= 0 || s >= R * R) continue; const k = t - Math.sqrt(R * R - s); if (k < d) { d = max(0, k); c = q; } } return {x: x + a * d, v: v + b * d, d, c, wall: c ? null : abs(abs(x + a * d) - E) < 1e-4 ? 'x' : 'v'};
  }
  /** The way of a shot: straight, off the frame up to [n] times, and where the first piece would go. */
  way(s, u, aim, n) {
    let [x, v] = this.start(s, u), h = aim - s * PI / 2; const l = []; let coin = null;
    for (let i = 0; i <= n; i++) { const q = this.ray(x, v, h, this.R); l.push([x, v, q.x, q.v]); if (q.c) { const k = atan2(q.c.x - q.x, q.c.v - q.v), e = this.ray(q.c.x, q.c.v, k, q.c.r, q.c); coin = [q.c.x, q.c.v, e.x, e.v]; break; } if (this.pockets().some(p => hypot(p[0] - q.x, p[1] - q.v) < .05)) break; x = q.x; v = q.v; h = q.wall === 'x' ? -h : PI - h; } return {l, coin};
  }
  /** A shot somebody at seat [s] would take: which piece into which pocket, from where. */
  think(s, good = .5) {
    let best = null; const clear = (x, v, X, V, r, not) => { const L = hypot(X - x, V - v), q = this.ray(x, v, atan2(X - x, V - v), r, not); return q.d >= L - .004; };
    for (const c of this.coins) for (const [px, pv] of this.pockets()) {
      const L = hypot(px - c.x, pv - c.v), a = (px - c.x) / L, b = (pv - c.v) / L, gx = c.x - a * (c.r + this.R), gv = c.v - b * (c.r + this.R); if (max(abs(gx), abs(gv)) > this.S - .042 || !clear(c.x, c.v, px, pv, c.r, c)) continue;
      for (let u = -.2; u <= .201; u += .05) { if (!this.free(s, u)) continue; const [x, v] = this.start(s, u), D = hypot(gx - x, gv - v), e = (gx - x) / D * a + (gv - v) / D * b, aim = ang(atan2(gx - x, gv - v) + s * PI / 2); if (e < .4 || abs(aim) > 1.25 || !clear(x, v, gx, gv, this.R, c)) continue; const w = e * 1.6 - D * .5 - L * .9 + (c.k === 2 ? .3 : 0) + random() * .35; if (!best || w > best.w) best = {w, u, aim: aim + (random() + random() - 1) * mix(.15, .012, good), speed: min(3.2, Math.sqrt(2 * 1.05 * (D + 1.9 * L / e)) + .45)}; }
    }
    if (best) return best; const c = this.coins[floor(random() * this.coins.length)] || {x: 0, v: 0}, us = [0, .05, -.05, .1, -.1, .15, -.15, .2, -.2].filter(u => this.free(s, u)), u = us[floor(random() * min(4, us.length))] ?? 0, [x, v] = this.start(s, u); return {u, aim: cl(ang(atan2(c.x - x, c.v - v) + s * PI / 2), -1.25, 1.25), speed: 2.5};
  }
  pen(r, k = this.K) { const [, , top, h = 0] = this.at(), T = (x, v) => this.out(x * k, v * k); return {top, box: (x, y, v, w, t, d, c, yaw = 0) => { const [a, b] = T(x, v); r.cube(a, top + y * k, b, w * k, t * k, d * k, h + yaw, c); }, bar: (x, y, v, x2, y2, v2, e, c, e2) => { const [a, b] = T(x, v), [p, q] = T(x2, v2); r.bar([a, top + y * k, b], [p, top + y2 * k, q], e * k, c, e2 && e2 * k); }, orb: (x, y, v, e, t, c) => { const [a, b] = T(x, v); r.orb(a, top + y * k, b, e * k, t * k, c, e * k, h); }}; }
  /** The board: a wide frame, corner pockets with nets under them, the lines, the pieces. */
  draw(r, near = true) {
    const {box, bar} = this.pen(r), S = this.S, wood = [.36, .21, .12], dark = [.24, .14, .08], line = [.42, .17, .12], F = S + .045;
    box(0, .006, 0, S * 2, .012, S * 2, [.66, .52, .33]); for (const s of [-1, 1]) { box(s * F, -.035, 0, .10, .075, S * 2 + .19, wood); box(0, -.035, s * F, S * 2 + .19, .075, .10, wood); box(s * (S - .008), .018, 0, .018, .016, S * 2, dark); box(0, .018, s * (S - .008), S * 2, .016, .018, dark); }
    const p = S - .040; for (const a of [-1, 1]) for (const b of [-1, 1]) { bar(a * p, .0182, b * p, a * p, .0195, b * p, .031, [.05, .04, .04]); if (near) for (let i = 0; i < 6; i++) { const q = i * PI / 3, x = a * (p + .03), v = b * (p + .03); bar(x + sin(q) * .040, -.035, v + cos(q) * .040, x + sin(q + .5) * .022, -.115, v + cos(q + .5) * .022, .0028, [.86, .84, .78]); bar(x + sin(q) * .040, -.035, v + cos(q) * .040, x + sin(q - .5) * .022, -.115, v + cos(q - .5) * .022, .0028, [.86, .84, .78]); } }
    if (!near) return; const y = .0186;
    for (let s = 0; s < 4; s++) { const P = (a, b) => this.side(s, a, b), L = (a, b, c, d, k, col) => { const [x, v] = P(a, b), [X, V] = P(c, d); bar(x, y, v, X, y, V, k, col); }; L(-.2, -.249, .2, -.249, .0013, line); L(-.2, -.291, .2, -.291, .0024, line); for (const e of [-1, 1]) { const [x, v] = P(e * .2, -.27); bar(x, y - .001, v, x, y + .0003, v, .0195, line); bar(x, y, v, x, y + .0008, v, .0165, [.70, .56, .37]); } L(.235, -.235, .10, -.10, .0011, line); L(.10, -.10, .128, -.108, .0011, line); L(.10, -.10, .108, -.128, .0011, line); }
    for (let i = 0; i < 20; i++) { const a = i * PI / 10, b = a + PI / 10; bar(sin(a) * .088, y, cos(a) * .088, sin(b) * .088, y, cos(b) * .088, .0014, line); }
    for (const c of this.coins) if (!c.gone) this.piece(r, c.x, c.v, c.k); if (this.ball && !this.ball.gone) this.piece(r, this.ball.x, this.ball.v, 3);
  }
  piece(r, x, v, k, up = 0, tilt = 0) { const {bar} = this.pen(r), R = k === 3 ? this.R : .016, c = [[.93, .87, .72], [.17, .13, .12], [.80, .17, .17], [.94, .93, .88]][k]; if (tilt) { const t = .005; bar(x - t * cos(tilt), .0185 + up, v - t * sin(tilt), x + t * cos(tilt), .0185 + up, v + t * sin(tilt), R, c); return; } bar(x, .0185 + up, v, x, .028 + up, v, R, c); bar(x, .028 + up, v, x, .0286 + up, v, R * .62, c.map(q => q * .84)); bar(x, .0286 + up, v, x, .0291 + up, v, R * .40, k === 3 ? [.24, .42, .66] : c); }
}

const Carrom = {
  play: null, tables: [], last: {}, taps: 0, PAIR: ['Me', 0, 'Me', 0], VALUE: [20, 10, 50],
  WORDS: {
    come: ['Wait, wait! We are also coming.', 'Who is playing? Three more are coming.', 'Carrom? Now? Okay, move, move.'],
    ready: ['Okay. You start.', 'Now we are four. You start.', 'You are my partner. Please don’t make me lose.'],
    sit: ['Sit, sit. You are with me.', 'Finally one more person! Sit.', 'Come na. We are losing.'], hit: ['Shot!', 'So clean, yaar.', 'Again, again!', 'Don’t smile now only.', 'Who taught you this?'], miss: ['Put more powder.', 'So close! No, not close.', 'The board is bent. It’s not your fault.', 'Very nice shot. It went nowhere.'],
    foul: ['Striker went in. Minus ten.', 'You put the wrong one inside, bro.', 'Minus ten. Keep one back.'], queen: ['Queen! Queen!', 'Gone! Queen is gone.'], power: ['The full hostel heard that.', 'What did the board do to you, bro?', 'Bro, this is carrom, not cricket.'], slip: ['Say your finger slipped.', 'Hit it, bro. Don’t touch it with love.'],
    won: ['We won! Samosa from their side.', 'Finished! See their faces.'], lost: ['We lost. Tell them it was the wind.', 'One more, one more. That was only practice.'], bye: ['You’re going? Wash your hand, it’s full of powder.', 'Okay. We’ll tell everybody you were winning.', 'Bye. We are keeping your seat two minutes only.'], theirs: ['See? Like this.', 'Easy, easy.', 'Hehe.'], quiet: ['Whose turn?', 'Don’t blow on the board!', 'Your elbow is inside. Foul, foul.', 'White is ours, no? Then whose is black?'],
  },
  add(T) { const old = this.tables.findIndex(q => q.id === T.id); if (old >= 0) this.tables.splice(old, 1); Object.assign(T, {board: new CarromBoard(T.at), seat: T.seat || 1.12, s: 1, u: 0, a: 0, c: 0, flick: 0, phase: 'rest', t: .8, score: [0, 0], run: 0, spin: 0}); this.tables.push(T); return T; },
  pick(k, T) { const l = T.words?.[k] || this.WORDS[k], q = l.filter(t => t !== this.last[k]), t = q[floor(random() * q.length)] ?? l[0]; this.last[k] = t; return t; },
  /** Whether the other three sit there: they live there at that hour, or they came because somebody sat down. */
  there(T) { return T.gang ? T.gang.in === 'sat' : T.people(); },
  /** The three walk over from [T.door] to their stools, or back. */
  call(T, how) { if (!T.door) return; const l = [1, 2, 3].map(s => { const seat = T.board.out(...T.board.side(s, 0, -T.seat - .05)), way = [T.door, ...(T.ways?.[s - 1] || []), seat]; if (how === 'out') way.reverse(); return {s, way, i: 1, x: way[0][0], v: way[0][1], h: atan2(way[1][0] - way[0][0], way[1][1] - way[0][1]), go: 0, gait: s * .3, wait: (s - 1) * (how === 'out' ? .5 : .35)}; }); T.gang = {in: how, l, t: 0}; if (T.phase === 'aim') { T.phase = 'rest'; T.s = 3; } },
  walk(T, dt, w) {
    const P = this.play, mine = P?.T === T, now = !Haunt.on && T.people(), G = T.gang; if (T.was !== undefined && T.was !== now && !G && T.shown()) { if (!now && mine) T.gang = {in: 'sat', l: [], t: 0}; else if (!now && T.phase !== undefined) this.call(T, 'out'); else if (now) this.call(T, 'in'); } T.was = now;
    if (!T.gang) { if (mine && !now && T.door) { this.call(T, 'in'); this.say(T, this.name(T, 2), 'come'); } return; } const g = T.gang; g.t += dt; if (Haunt.on || !T.shown()) { T.gang = null; return; }
    if (g.in === 'sat') { if (now) T.gang = null; else if (!mine && ((g.left = (g.left || 0) + dt) > 25 || !T.here())) this.call(T, 'out'); else if (mine) g.left = 0; return; } if (g.in === 'out' && mine) { const old = g.l; this.call(T, 'in'); T.gang.l.forEach((p, i) => { const o = old[i]; if (!o.done) Object.assign(p, {x: o.x, v: o.v, h: o.h, go: o.go, way: [[o.x, o.v], p.way.at(-1)]}); }); this.say(T, this.name(T, 2), 'come'); return; }
    let left = 0; for (const p of g.l) { if (p.done) continue; left++; if ((p.wait -= dt) > 0) continue; const q = p.way[p.i], d = hypot(q[0] - p.x, q[1] - p.v), to = atan2(q[0] - p.x, q[1] - p.v), sp = min(d, 2.35 * dt); p.h += ang(to - p.h) * min(1, dt * 7); p.go += (1 - p.go) * min(1, dt * 6); p.gait += sp; p.x += sin(to) * sp; p.v += cos(to) * sp; if (d <= sp + .02 && ++p.i >= p.way.length) p.done = true; }
    if (!left || g.t > 14) { if (g.in === 'in') { T.gang = now ? null : {in: 'sat', l: [], t: 0}; T.phase = 'rest'; T.t = .5; T.s = 3; if (mine) this.say(T, this.name(T, 2), 'ready'); } else T.gang = null; }
  },
  name(T, s) { return s ? T.cast[s - 1].name : 'Me'; },
  /** A line now and then, never over somebody else's. */
  say(T, who, k, odds = 1) { if (!this.play || this.play.T !== T || Folk.now || Folk.lines.length || random() > odds) return; Folk.say(.15, [who, k.length > 9 || /\s/.test(k) ? k : this.pick(k, T)]); },

  // ---- Sitting down and getting up ----
  start(w, T) {
    if (this.play || !T || Haunt.on) return false; if (Bag.held) Bag.unequipAll?.(); this.play = {T, score: T.score = [0, 0], charging: false, charge: 0, focusT: 0, focusCd: 0, focusMax: 3.2, focusCdMax: 5, qte: null, flash: 0, slowFxVal: 0, perfFxVal: 0, trickT: 0, look: [0, 0], kick: 0, away: 0};
    T.board.rack(); T.phase = 'rest'; T.t = .5; T.s = 3; T.run = 0; T.first = true; T.u = T.a = T.c = 0; T.pt = [0, .1]; const [x, v] = T.board.out(0, -T.seat); w.x = x; w.v = v; w.h = ang(T.at()[3] || 0); w.path = null; w.turnTo = undefined; w.go = 0;
    document.body.classList.add('playing-badminton', 'playing-carrom'); this.hud(); this.keys(true); if (this.there(T)) this.say(T, this.name(T, 2), 'sit'); return true;
  },
  end(quiet = false) {
    const pl = this.play; if (!pl) return; const {T} = pl, w = Folk.w; if (this.there(T) && !quiet) this.say(T, this.name(T, 2), 'bye'); this.play = null; T.c = 0; if (T.phase === 'aim' && T.s === 0) { T.phase = 'rest'; T.t = .8; }
    document.body.classList.remove('playing-badminton', 'playing-carrom', 'badminton-focus'); for (const k of ['badm-focus', 'badm-power']) document.getElementById(k)?.classList.remove('show', 'active', 'cooling', 'high', 'max'); this.ring(null); this.keys(false);
    if (w) for (const d of [.62, .45, .8, .3]) for (const a of [0, .5, -.5]) { const [x, v] = T.board.out(a, -T.seat - d); if (!Own.place.hit(x, v, .25, w.y)) { w.x = x; w.v = v; return; } }
  },
  endMatch() { this.end(true); }, handOver() { this.end(); }, handoverOffer() { return null; }, isBusyWith() { return false; },

  // ---- The same keys as the two sports ----
  get mine() { const p = this.play; return !!p && p.T.s === 0 && p.T.phase === 'aim'; },
  onSpaceDown() { const p = this.play; if (!p) return; if (p.qte) { this.resolve(); return; } if (!this.mine) return; p.charging = true; p.charge = p.swing = 0; this.hud(); },
  onSpaceUp() { const p = this.play; if (!p?.charging) return; const c = p.charge; this.cancelCharge(); if (this.mine) this.shot(.75 + 2.65 * c ** 1.25); },
  cancelCharge() { const p = this.play; if (!p) return; p.charging = false; p.charge = 0; p.T.c = 0; this.hud(); },
  onSmashPress() { const p = this.play; if (!p) return; if (p.qte) { this.resolve(); return; } if (!this.mine) return; this.cancelCharge(); p.qte = {t: 0, dur: 1.15, sweet: .64}; document.body.classList.add('badminton-focus'); this.hum(true); this.ring('run', 0); },
  onFocus() { const p = this.play; if (!p || p.focusT > 0 || p.focusCd > 0 || p.qte) return false; p.focusT = p.focusMax; document.body.classList.add('badminton-focus'); this.hum(true); this.hud(); return true; },
  onTrick() { const p = this.play; if (p && this.mine && !p.charging && !p.qte && p.trickT <= 0) p.trickT = .7; },
  /** The button for diving gets one up; the two side buttons of a mouse do nothing here. */
  onDive(w, side = 0, fwd = 0) { if (!this.play || abs(side) === 1 && !fwd) return false; this.end(); return true; },
  resolve(late = false) {
    const p = this.play, q = p.qte, u = q.t / q.dur, d = late ? 1 : abs(u - q.sweet); p.qte = null; p.flash = .4; this.hum(false); document.body.classList.toggle('badminton-focus', p.focusT > 0); if (!this.mine) { this.ring(null); return; }
    const how = d <= .095 ? 'perfect' : d <= .20 ? 'good' : 'miss'; this.ring(how); if (how === 'perfect') { p.perfFxVal = 1; p.kick = 1; p.slowT = .55; } p.how = how; this.shot(how === 'perfect' ? 5.2 : how === 'good' ? 3.9 : 1.3, how === 'miss' ? (random() < .5 ? -1 : 1) * .16 : 0);
  },
  shot(speed, off = 0) { const {T} = this.play; T.board.shoot(0, T.u, T.a + off, speed); T.phase = 'roll'; T.flick = 1; T.c = 0; this.taps++; this.keys(true); T.board.sound(...T.board.start(0, T.u), 620, .10 + .05 * speed); },
  /** Mouse and the A and D keys, from main.js: the mouse moves the point on the board one aims at, the picture stays still. */
  steer(dt, side, mx, my) {
    const p = this.play, T = p.T, b = T.board, slow = p.focusT > 0 || p.qte ? .35 : p.charging ? .6 : 1, E = b.S - .03, q = T.pt ||= [0, .1]; if (T.gang?.in === 'in') { p.look[0] = cl(p.look[0] + mx * .6, -.6, .6); mx = my = 0; } else p.look[0] *= max(0, 1 - dt * 3);
    q[0] = cl(q[0] + mx * .34 * slow, -E, E); q[1] = cl(q[1] - my * .34 * slow, -.262, E);
    if (this.mine && side && !p.qte) { const go = sign(side), step = side * dt * .26 * (slow < 1 ? .45 : 1); let u = cl(T.u + step, -.2, .2); while (!b.free(0, u) && abs(u) < .2) u = cl(u + go * .004, -.2, .2); if (b.free(0, u)) T.u = u; }
    { const x = q[0] - T.u, v = q[1] + .27, d = hypot(x, v); if (d < .07) { const k = .07 / (d || 1); q[0] = cl(T.u + (d ? x * k : 0), -E, E); q[1] = -.27 + (d ? v * k : .07); } } T.a0 = cl(atan2(q[0] - T.u, q[1] + .27), -1.5, 1.5); if (T.s === 0) T.a = T.a0; const w = Folk.w; if (w) w.h = ang((T.at()[3] || 0) + p.look[0]); return w?.h;
  },
  /** The keys, until a few shots are made; like the other key hints at the bottom of the picture. */
  keys(on) {
    let el = document.getElementById('hint-carrom'); if (!el) { el = document.createElement('div'); el.id = 'hint-carrom'; el.className = 'art-kbd-hint'; el.setAttribute('aria-hidden', 'true'); const k = (t, w) => `<kbd>${t}</kbd><span>${w}</span>`, dot = '<span style="opacity:.45">·</span>'; el.innerHTML = [k('A', '').replace('<span></span>', '') + k('D', 'Slide'), k('Space', 'Hold to shoot'), k('E', 'Focus'), k('F', 'Power shot')].join(dot); el.style.cssText = 'left:50%;bottom:72px;translate:-50% 0;font-size:15px'; document.body.append(el); }
    el.classList.toggle('on', on && this.taps < 4);
    let x = document.getElementById('carrom-exit'); if (!x) { x = document.createElement('button'); x.id = 'carrom-exit'; x.innerHTML = '<kbd>B</kbd><span>Exit</span>'; for (const n of ['mousedown', 'pointerdown']) x.addEventListener(n, e => e.stopPropagation()); x.onclick = e => { e.stopPropagation(); x.blur(); this.end(); }; document.body.append(x); } x.hidden = !on;
  },

  // ---- Bars and ring, the ones of the two sports ----
  hud() {
    const p = this.play, P = document.getElementById('badm-power'), F = document.getElementById('badm-focus'), put = (el, k) => { k = cl(k).toFixed(3); el.style.setProperty('--p', k); el.firstElementChild.style.transform = `scaleX(${k})`; }; if (!p || !P || !F) return;
    P.classList.toggle('show', p.charging); P.classList.toggle('high', p.charge >= .6 && p.charge < .92); P.classList.toggle('max', p.charge >= .92); put(P, p.charge); const on = p.focusT > 0 || !!p.qte, cool = !on && p.focusCd > 0; F.classList.add('show'); F.classList.toggle('active', on); F.classList.toggle('cooling', cool); put(F, p.qte ? 1 - p.qte.t / p.qte.dur : on ? p.focusT / p.focusMax : cool ? 1 - p.focusCd / p.focusCdMax : 1);
  },
  ring(mode, u = 0) { const el = document.getElementById('badm-qte'); if (!el) return; el.classList.remove('in-sweet', 'perfect', 'good', 'miss'); el.hidden = !mode; if (mode === 'run') { for (const q of el.querySelectorAll('.q-ring,.q-ring-ink')) q.setAttribute('r', cl(46 - 34 * u, 12, 46).toFixed(1)); el.classList.toggle('in-sweet', abs(u - .64) <= .095); } else if (mode) el.classList.add(mode); },
  hum(on) { if (!Night.c || !Voice.on || Voice.silent || !Folk.w) return; Night.tone(Night.from(Folk.w.x, Folk.w.v, on ? .18 : .11), on ? 260 : 180, on ? 96 : 300, on ? .32 : .2, on ? .24 : .14, {type: 'sine', soft: .02}); },
  slowFx() { const p = this.play, k = Haunt.calm ? .45 : 1; return p ? [p.slowFxVal * k, p.perfFxVal * k] : [0, 0]; }, camLift() { return null; },

  // ---- The game ----
  seats(T) { const me = this.play?.T === T; return [0, 1, 2, 3].filter(s => s ? this.there(T) : me); },
  next(T) { const l = this.seats(T); if (!l.length) return; if (!T.again) { T.s = [1, 2, 3, 4].map(i => (T.s + i) % 4).find(s => l.includes(s)); T.run = 0; } else if (!l.includes(T.s)) T.s = l[0]; T.again = false; T.phase = 'aim'; T.t = 0; T.c = 0; T.plan = null; if (T.s === 0) { T.a = T.a0 ?? 0; T.u = [0, .04, -.04, .08, -.08, .12, -.12, .16, -.16, .2, -.2].find(u => T.board.free(0, u)) ?? 0; } else { T.plan = T.board.think(T.s, T.s === 2 ? .4 : 0); T.u = 0; T.a = 0; } },
  done(T) {
    const b = T.board, me = T.s === 0, side = T.s % 2, pts = b.fell.reduce((n, k) => n + this.VALUE[k], 0) - (b.foul ? 10 : 0), n = b.fell.length, who = this.name(T, T.s), p = this.play?.T === T ? this.play : null; T.score[side] = max(0, T.score[side] + pts); T.again = n > 0 && !b.foul && ++T.run < (me ? 99 : 2); T.phase = 'rest'; T.t = me ? .35 : .5;
    const [us, them] = T.score, call = us === them ? `${us} all.` : us > them ? `${us}–${them}, ours.` : `${them}–${us}, theirs.`, mate = this.there(T) ? this.name(T, 2) : 'Me', foe = this.there(T) ? this.name(T, random() < .5 ? 1 : 3) : 'Me';
    if (!b.coins.length) { if (p) { this.say(T, mate, us >= them ? 'won' : 'lost'); if (this.there(T)) Folk.say(.2, ['Me', call]); } T.phase = 'over'; T.t = 3; T.again = false; return; } if (!p) return;
    if (b.foul) this.say(T, me ? foe : mate, 'foul'); else if (b.fell.includes(2)) { this.say(T, mate, 'queen'); } else if (n && me) this.say(T, random() < .5 ? mate : foe, this.there(T) ? random() < .5 ? 'hit' : call : call, .8); else if (n) this.say(T, side ? foe : mate, random() < .5 && us + them ? call : 'theirs', .45); else if (me) this.say(T, foe, p.how === 'miss' ? 'slip' : p.how === 'perfect' ? 'power' : 'miss', p.how ? .8 : .4); else this.say(T, foe, 'quiet', .08); p.how = '';
  },
  tick(dt, w) {
    if (!Own.on || !w) return; this.yard(); const p = this.play; if (p && (Haunt.on || Haunt.frozen || Folk.drag || !p.T.here())) { this.end(true); return; }
    if (p) {
      p.slowT = max(0, (p.slowT || 0) - dt); const slow = p.qte || p.focusT > 0 || p.slowT > 0; p.slowFxVal += ((slow ? 1 : 0) - p.slowFxVal) * min(1, dt * (slow ? 12 : 6.5)); p.perfFxVal = max(0, p.perfFxVal - dt * 2.6); p.kick = max(0, p.kick - dt * 3.2); p.trickT = max(0, p.trickT - dt);
      if (p.charging) { /* up and down again until one lets go; slower with focus */ p.swing += dt / (p.focusT > 0 ? 1.5 : .95); const q = p.swing % 2; p.charge = q < 1 ? q : 2 - q; p.T.c = p.charge; } if (p.qte) { p.qte.t += dt; p.T.c = .4 + .6 * min(1, p.qte.t / p.qte.dur / .64); if (p.qte.t >= p.qte.dur) this.resolve(true); else this.ring('run', p.qte.t / p.qte.dur); } else if (p.flash > 0 && (p.flash -= dt) <= 0) this.ring(null);
      if (p.focusT > 0) { p.focusT -= dt; if (p.focusT <= 0) { p.focusT = 0; p.focusCd = p.focusCdMax; this.hum(false); document.body.classList.remove('badminton-focus'); } } else p.focusCd = max(0, p.focusCd - dt); this.hud();
    }
    for (const T of this.tables) {
      if (hypot(T.at()[0] - w.x, T.at()[1] - w.v) < 60) this.walk(T, dt, w); else { T.gang = null; T.was = undefined; }
      const [x, v] = T.at(), mine = p?.T === T; if (T.gang?.in === 'in') continue; if (!mine && (!T.here() || !this.there(T) || hypot(x - w.x, v - w.v) > 16)) continue; T.flick = max(0, T.flick - dt * 5); const b = T.board, k = mine && p.slowT > 0 ? .32 : 1;
      if (T.phase === 'roll') { b.tick(dt * k); if (b.still) this.done(T); } else if (T.phase === 'rest' || T.phase === 'over') { if ((T.t -= dt) <= 0) { if (T.phase === 'over') { b.rack(); T.score[0] = T.score[1] = 0; } this.next(T); if (mine && T.s === 0 && T.first) T.first = false; } }
      else if (T.s && T.plan) { const q = T.plan; T.t += dt; T.u = mix(0, q.u, sm(cl(T.t / .45))); T.a = mix(0, q.aim, sm(cl((T.t - .25) / .5))); T.c = cl((T.t - .75) / .35) * cl(q.speed / 3.2); if (T.t > 1.15) { b.shoot(T.s, q.u, q.aim, q.speed); T.phase = 'roll'; T.flick = 1; T.c = 0; } }
    }
  },
  offers(w, try_) { if (!w || this.play || Haunt.on || Badminton.play || Volleyball.play) return; for (const T of this.tables) { if (!T.here()) continue; const [x, v, y] = T.at(); if (abs(y - .7 - w.y) > .6) continue; try_(x, v, w.y, 2.5, {p: [x, y + .32, v], text: 'Play carrom', do: () => this.start(w, T)}); } },
  /** Sitting: how far behind the middle, how high above the top, how far down, how wide. The same in the guide on Xoutube. */
  VIEW: [1.0, .76, .66, 66],
  cam(aspect) {
    const p = this.play, T = p.T, [, , top, h = 0] = T.at(), [B, Y, P, F] = this.VIEW, calm = Haunt.calm, k = calm ? 0 : p.kick * p.kick, t = Folk.t, f = calm ? 0 : p.slowFxVal, coming = T.gang?.in === 'in', q = .10, S = p.cam ||= {u: 0, h: 0, p: coming ? .10 : P};
    S.u += ((T.s === 0 ? T.u * .25 : 0) - S.u) * q; S.h += ((coming ? p.look[0] : T.pt[0] * .16) - S.h) * q; S.p += ((coming ? .16 : P) - S.p) * q * .7; const [x, v] = T.board.out(S.u, -B + .03 * f);
    return Renderer.camera(x, top - Folk.w.y + Y + (calm ? 0 : .004 * sin(t * 1.4)), v, h + S.h + k * .010 * sin(t * 90), S.p + .02 * f + k * .014 * sin(t * 71), (F - 5 * f) * RAD, aspect, 0, 0, .05, 260);
  },

  // ---- What one sees ----
  SLEEVE: [.17, .22, .14], CUFF: [.11, .15, .09], SKIN: [.72, .48, .32],
  /** The arm in front of one's eyes, from the lower right as in the drawing, a finger bent behind the striker. */
  arm(r, T, look = null) {
    const b = T.board, {bar, orb} = b.pen(r, 1), skin = look ? colour(look.skin) : this.SKIN, slv = look ? colour(look.c) : this.SLEEVE, cuff = look ? slv : this.CUFF, s = sin(T.a), c = cos(T.a), rest = T.s !== 0 || T.phase === 'roll' && T.flick <= 0, [sx, sv] = rest ? [.34, -.57] : b.start(0, T.u).map(q => q * b.K), bk = rest ? 0 : .050 + .028 * T.c, hx = sx - s * bk + .016 * c, hv = sv - c * bk - .016 * s, y = rest ? .055 : .048;
    bar(sx + .36, .12, sv - .50, hx + .13, .105, hv - .20, .052, slv, .046); bar(hx + .13, .105, hv - .20, hx + .075, .085, hv - .115, .044, cuff, .038); bar(hx + .085, .088, hv - .13, hx + .018, y + .004, hv - .028, .027, skin, .024); orb(hx, y, hv, .032, .022, skin);
    if (rest) { for (const q of [-.020, 0, .020]) bar(hx + q, y, hv + .015, hx + q - .006, y - .016, hv + .058, .0085, skin); return; } const f = T.flick, tip = mix(.026 - .010 * T.c, .064, f), up = .010 * T.c * (1 - f), K = (a, e, z) => [hx + s * a + c * e, z, hv + c * a - s * e];
    bar(...K(.012, -.006, y + .008), ...K(tip * .62, -.012, y + .010 + up), .0088, skin); bar(...K(tip * .62, -.012, y + .010 + up), ...K(tip, -.014, y - .012 + up), .0080, skin); bar(...K(.004, -.024, y - .004), ...K(.030, -.022, y - .014), .0085, skin); for (const q of [.008, .022]) bar(...K(.010, q, y + .004), ...K(.030, q, y - .010), .0085, skin);
  },
  /** The beam: shaded on the wood as far as the shot goes, off the frame, on to the first piece; warm as far as the power reaches. */
  beam(r, T, n, reach = 0) {
    const b = T.board, {box} = b.pen(r), {l, coin} = b.way(0, T.u, T.a, n), seg = ([x, v, X, V], w, c, y) => { const L = hypot(X - x, V - v); if (L > .004) box((x + X) / 2, y, (v + V) / 2, w, .0006, L, c, atan2(X - x, V - v)); }; let left = reach;
    l.forEach((q, i) => { seg(q, .036 - .009 * i, i ? [.50, .37, .22] : [.40, .29, .17], .0186 + .0002 * i); if (left > 0) { const L = hypot(q[2] - q[0], q[3] - q[1]) || 1, k = min(1, left / L); seg([q[0], q[1], mix(q[0], q[2], k), mix(q[1], q[3], k)], .024 - .006 * i, T.c > .92 ? [.86, .30, .18] : T.c > .6 ? [.90, .62, .22] : [.30, .58, .52], .0192 + .0002 * i); left -= L; } });
    if (coin) { const L = hypot(coin[2] - coin[0], coin[3] - coin[1]), k = min(1, (n > 1 ? .9 : .30) / (L || 1)), e = l.at(-1), {bar} = b.pen(r); bar(e[2], .0190, e[3], e[2], .0196, e[3], b.R, [.93, .89, .78]); bar(e[2], .0194, e[3], e[2], .0200, e[3], b.R * .80, [.62, .49, .31]); seg([coin[0], coin[1], mix(coin[0], coin[2], k), mix(coin[1], coin[3], k)], .014, [.44, .31, .19], .0190); }
  },
  /** The point one aims at: a small cross. */
  point(r, T) { const {box} = T.board.pen(r), [x, v] = T.pt; for (const a of [PI / 4, -PI / 4]) box(x, .0192, v, .0035, .0012, .026, [.96, .93, .84], a); },
  table(r, T, {me = null, near = true, people = this.there(T)} = {}) {
    r.rise = 0; const b = T.board, [, , top] = T.at(), {box, bar} = b.pen(r, 1), F = (b.S + .045) * b.K, g = -(T.legs ?? top), wood = [.42, .28, .17];
    if (T.stand) { const e = F - .02; for (const a of [-1, 1]) { for (const c of [-1, 1]) box(a * e, g, c * e, .05, -g - .045, .05, wood); bar(a * e, g + .04, -e, a * e, -.06, e, .017, wood); bar(a * e, g + .04, e, a * e, -.06, -e, .017, wood); bar(-e, g + .04, a * e, e, -.06, a * e, .017, wood); bar(e, g + .04, a * e, -e, -.06, a * e, .017, wood); } }
    b.draw(r, near); for (let s = 0; s < 4; s++) { if (!s && me === 'eyes') continue; const [x, v] = b.side(s, 0, -T.seat); bar(x, g + .42, v, x, g + .46, v, .17, [.52, .34, .20]); for (const q of [-1, 1]) for (const z of [-1, 1]) bar(x + q * .10, g + .42, v + z * .10, x + q * .14, g, v + z * .14, .014, [.36, .24, .15]); }
    if (T.phase === 'aim' && near) { const [x, v] = b.start(T.s, T.u), k = T.s === 0 && me === 'eyes' ? this.play?.trickT || T.trick || 0 : 0; b.piece(r, x, v, 3, k ? sin(k / .7 * PI) * .09 : 0, k ? k * 26 : 0); }
    for (let s = 0; s < 4; s++) { const look = s ? people && T.cast[s - 1].look : me && me !== 'eyes' ? me : null; if (look) this.sitter(r, T, s, look); }
  },
  /** Somebody on the stool of seat [s], shooting if it is their turn. */
  sitter(r, T, s, look) {
      const b = T.board, [, , top, h = 0] = T.at(), g = -(T.legs ?? top), t = Folk.t || 0, still = Haunt.calm ? 0 : 1, [x, v] = b.out(...b.side(s, 0, -T.seat)), mine = T.s === s && (T.phase === 'aim' || T.flick > 0), H = h - s * PI / 2, lean = (mine ? .16 : .07) + .012 * sin(t * 1.2 + s * 2) * still, up = top + .06 + .42 - (top + g), hf = T.seat - .27 * b.K, sp = Folk.now?.who === this.name(T, s) && this.play?.T === T;
      const hand = mine ? [T.u * b.K + .02 * cos(T.a) - sin(T.a) * (.05 + .03 * T.c), up, hf - cos(T.a) * (.05 + .03 * T.c)] : [.20, up - .10, T.seat - .27 * b.K - .28];
      Photos.figure(r, x, top + g, v, look, {h: H, sit: true, lean, nod: mine ? .30 : .16, face: mine ? 0 : cl(.25 * sin(t * .5 + s * 2.1), -.3, .3) * still, mouth: sp ? .5 + .5 * sin(t * 13) : 0, arms: q => { const R = q > 0 ? hand : [-.20, up - .10, T.seat - .27 * b.K - .28], f = R[2] - lean * R[1]; return [[R[0], R[1], f], [mix(q * .22, R[0], .35), up - .14, f * .45]]; }});
  },
  draw(r, w) {
    if (!Own.on || !w) return; const p = this.play; for (const T of this.tables) { const [x, v] = T.at(), d = hypot(x - w.x, v - w.v); if (!T.shown() || d > 60) continue; const mine = p?.T === T; if (mine && this.mine && !p.qte?.done) this.beam(r, T, p.focusT > 0 || p.qte ? 2 : 1, p.charging ? (.75 + 2.65 * p.charge ** 1.25) ** 2 / 2.1 : 0); if (mine && this.mine) this.point(r, T); this.table(r, T, {me: mine ? 'eyes' : null, near: d < 9}); if (T.gang) for (const g of T.gang.l) if (!g.done) Photos.figure(r, g.x, T.at()[2] - (T.legs ?? T.at()[2]), g.v, T.cast[g.s - 1].look, {h: g.h, gait: g.gait, go: g.go}); else if (T.gang.in === 'in') this.sitter(r, T, g.s, T.cast[g.s - 1].look); T.more?.(r); }
  },
  drawFirstPerson(r) { if (this.play) { r.rise = 0; this.arm(r, this.play.T); } },

  // ---- Outside the hostel, for everybody ----
  /** In the boys' games room; on older campuses under the bulb beside the hostel. */
  get INSIDE() { return Hostel.plan.angled ? Hostel.houses[0] : null; }, get YARD() { const H = this.INSIDE; if (H) { const [x, v] = H.at(3.1, 11.5); return [x, v, Own.place.ground(x, v, .6) + .73, H.T - PI / 2]; } return [100.7, 38.6, .73, .35]; }, near_(dx, dv) { const [x, v] = this.YARD, q = 0; return [x + dx * cos(q) + dv * sin(q), v - dx * sin(q) + dv * cos(q)]; }, LOOKS: [{hair: 'curly', skin: '#a8693e', c: '#4f6f8f', wear: 'shirt', legs: '#2f3340', tall: .5}, {hair: 'short', skin: '#b4784a', c: '#b8762c', wear: 'shirt', legs: '#3a3530', tall: .6}, {hair: 'short', skin: '#8f5a34', c: '#5a7a4c', wear: 'shirt', legs: '#262c3a', beard: true, tall: .55}],
  get dry() { return typeof Weather === 'undefined' || (Weather.rain || 0) < .25; },
  yard() {
    if (this.out && this.placed === Own.place) return; if (Own.L?.base !== 'nielit' || !Own.place) return; const [X, V, top, h] = this.YARD, m = () => Sky.shown(), H = this.INSIDE, base = top - .73, dry = () => H || this.dry;
    this.out ||= this.add({id: 'yard', at: () => this.YARD, stand: true, ...(H ? {legs: .73} : {}), door: H ? H.at(0, 7.6) : [104.3, 46.1], ways: H ? [[[0, 9.4], [2.9, 9.7]], [[0, 9.4], [4.5, 9.8]], [[0, 9.4], [1.5, 10.2], [1.5, 13.3]]].map(l => l.map(q => H.at(...q))) : [[[2.6, 2.9], [2.2, -.2]], [[1.9, 3.6]], [[.9, 3.6], [-1.1, 2.0]]].map(l => l.map(q => this.near_(...q))), cast: ['Neel', 'Suman', 'Bappa'].map((name, i) => ({name, look: this.LOOKS[i]})), shown: () => !Hostel.inside, here: () => !Hostel.inside && Folk.w?.f === 0 && dry() && m() > 420 && m() < 1430, people: () => !Haunt.on && dry() && (m() > (H ? 600 : 750) && m() < 1365), more: r => H || this.lamp(r)});
    // One more in the girls' games room, with nobody at it
    for (const [i, h] of (Hostel.plan.angled ? Hostel.houses : []).entries()) { if (!i) continue; const [x, v] = h.at(3.1, 11.5), y = Own.place.ground(x, v, .6), T = this.add({id: 'games' + i, at: () => [x, v, y + .73, h.T + PI], stand: true, legs: .73, cast: this.LOOKS.map(look => ({name: 'Somebody', look})), shown: () => true, here: () => !Haunt.on && !!Folk.w && !Folk.w.f && hypot(Folk.w.x - x, Folk.w.v - v) < 6, people: () => false}); for (const [a, b, k, q] of [[0, 0, .54, .73], [1.12, 0, .2, .46], [-1.12, 0, .2, .46], [0, 1.12, .2, .46], [0, -1.12, .2, .46]]) { const [p, z] = T.board.out(a, b); Own.place.add({x: p, v: z, c: cos(h.T), s: sin(h.T), x1: -k, x2: k, v1: -k, v2: k, y1: y, y2: y + q, step: false, mat: 'door'}); } }
    this.placed = Own.place; for (const [x, v, k, y2] of [[0, 0, .54, top], [1.12, 0, .2, .9], [-1.12, 0, .2, .9], [0, 1.12, .2, .9]]) { const [a, b] = this.out.board.out(x, v), y2_ = H && x + v ? .46 : y2 - base; Own.place.add({x: a, v: b, c: cos(h), s: sin(h), x1: -k, x2: k, v1: -k, v2: k, y1: base, y2: base + y2_, step: false, mat: 'door'}); }
  },
  POST: [1.15, 1.15],
  /** One bulb on a bamboo pole, on a wire from the hostel. */
  lamp(r) { const b = this.out.board, [x, v] = b.out(...this.POST), [a, c] = b.out(.12, .12), on = this.lit; r.bar([x, 0, v], [x, 2.55, v], .026, [.62, .52, .30], .020); r.bar([x, 2.48, v], [a, 2.40, c], .012, [.62, .52, .30]); r.bar([a, 2.40, c], [a, 2.16, c], .004, [.10, .10, .11]); r.bar([a, 2.16, c], [a, 2.11, c], .02, [.16, .15, .15]); r.orb(a, 2.07, c, .034, .042, on ? [1.7, 1.45, .95] : [.80, .80, .76], .034, 0); },
  get lit() { const m = Sky.shown(); return m > 985 && m < 1395 && !Sky.powerOff(); },
  light(w) { if (!this.out || !this.lit || Hostel.inside) return null; const [x, v, top] = this.YARD; return hypot(x - w.x, v - w.v) < (this.INSIDE ? 8 : 26) ? [x, top + 1.27, -v, 2.1] : null; },
};

// ---- Dipu's guide on Xoutube, filmed at the board outside ----
Object.assign(Desk, {
  /** Six shots; each lays its own pieces and plays on from there, so that one can jump about in the video. */
  CARROM: [[0, 4.4], [4.4, 10.6], [10.6, 16.4], [16.4, 22.6], [22.6, 26.6], [26.6, 31]],
  carromFrame(t, thumb = false) {
    const cuts = this.CARROM, i = max(0, cuts.findIndex(q => t < q[1])), u = t - cuts[i][0], Y = Carrom.YARD, me = {hair: 'short', skin: '#9c6238', c: '#d8a62c', wear: 'shirt', legs: '#23304a', tall: .8}, SET = [
      null, [[.16, .13, 1], [-.12, .08, 0], [.02, .22, 1], [-.21, -.02, 0], [.09, -.05, 2]], [[-.17, .05, 0], [.0, .02, 1], [.03, .06, 0], [.10, .24, 1], [-.02, -.04, 1]], [[0, 0, 2], [.034, 0, 0], [-.034, 0, 1], [.017, .030, 1], [-.017, .030, 0], [.017, -.030, 0], [-.017, -.030, 1], [.06, .05, 1], [-.06, .05, 0], [0, .066, 1]], [[.20, .10, 0], [-.15, .16, 1]], null][i];
    let D = this.demo; if (!D) D = this.demo = Object.assign(Carrom.add({id: 'demo', at: () => Y, stand: true, cast: Carrom.out?.cast || ['Neel', 'Suman', 'Bappa'].map((name, k) => ({name, look: Carrom.LOOKS[k]})), shown: () => false, here: () => false, people: () => true}), {now: -1, shot: -1}); const b = D.board;
    // What the hand does in each shot: [from, to, striker, aim, power], the flick at [to]
    const pocket = (k, p, u_) => { const c = SET[k], [px, pv] = b.pockets()[p], L = hypot(px - c[0], pv - c[1]), g = [c[0] - (px - c[0]) / L * .037, c[1] - (pv - c[1]) / L * .037], [x, v] = b.start(0, u_); return atan2(g[0] - x, g[1] - v); }, act = {1: () => ({at: 4.0, u: mix(-.12, .06, sm(cl(u / 1.5))), a: mix(-.25, pocket(0, 0, .06), sm(cl((u - .9) / 1.4))), c: this.swing((u - 1.5) / .95), v: 2.3}), 2: () => ({at: 3.7, u: .10, a: mix(.1, -this.bank(b, SET[0], .10), sm(cl((u - .5) / 1.7))), c: this.swing((u - 1.9) / 1.5), v: 2.9, n: u > .7 ? 2 : 1}), 3: () => ({at: 2.9, u: 0, a: 0, c: cl(u / 2.7), v: 5.2, n: 2}), 4: () => ({at: 99, u: mix(0, -.1, sm(cl(u / 2))), a: .3 * sin(u), c: 0, v: 0})}[i]?.();
    if (D.shot !== i || u < D.now) { D.shot = i; D.now = 0; D.fired = false; D.flick = 0; D.phase = 'aim'; D.s = i && i < 5 ? 0 : 1; if (SET) b.set(SET); else { b.rack(); } D.plan = null; D.t = 0; }
    for (let k = 0; D.now < u && k < 600; k++) { const dt = min(1 / 60, u - D.now); D.now += dt; D.flick = max(0, D.flick - dt * 5); if (act && !D.fired && D.now >= act.at) { D.fired = true; b.shoot(0, act.u, act.a, act.v); D.phase = 'roll'; D.flick = 1; } if (!act) { D.t += dt; if (D.phase === 'aim') { if (!D.plan) { D.plan = {u: [-.05, .08, .02, -.1][floor(D.now) % 4], aim: [.1, -.25, .3, -.1][floor(D.now) % 4], speed: 2.5}; D.t = 0; } D.u = D.plan.u; D.a = D.plan.aim; D.c = cl(D.t / .9); if (D.t > 1) { b.shoot(D.s, D.u, D.a, 2.5); D.phase = 'roll'; D.flick = 1; D.c = 0; } } } b.tick(D.fired && i === 3 && D.now - act.at < 1.0 ? dt * .32 : dt, true); if (b.still && D.phase === 'roll') { D.phase = 'aim'; D.plan = null; if (!act) D.s = D.s % 3 + 1; } }
    if (act && !D.fired) { D.u = act.u; D.a = act.a; D.c = act.c; } else if (act) D.c = 0; D.trick = i === 4 ? max(0, .7 - (u % 1.6)) : 0; const pov = i > 0 && i < 5, [X, V, top, h] = Y, slow = i === 2 && u > .7 && u < 4.2 || i === 3 && u < 3.9, q = pov ? 1 - cl((u - .05) / .4) : 0, [VB, VY, VP, VF] = Carrom.VIEW, cx = b.out(pov ? D.u * .25 : i ? 1.9 : -2.1, pov ? -VB : i ? -1.7 + .06 * u : -1.6 + .05 * u);
    return {x: cx[0], v: cx[1], y: pov ? top + VY : 1.66, h: pov ? h + D.a * .06 : atan2(X - cx[0], V - cx[1]), p: pov ? VP + .15 + .03 * q : .34, fov: pov ? (slow ? VF - 5 : VF) * RAD : .82,
      who: r => { if (pov && !D.fired && !D.trick) Carrom.beam(r, D, act.n || 1, i === 1 || i === 2 ? act.c && (.75 + 2.65 * act.c ** 1.25) ** 2 / 2.1 : 0); Carrom.table(r, D, {me: pov ? 'eyes' : me}); if (pov) { D.phase = D.fired ? 'roll' : 'aim'; Carrom.arm(r, D, me); } },
      hud: thumb ? null : (g, W, H) => {
        if (slow) { const c = g.createRadialGradient(W / 2, H / 2, W * .18, W / 2, H / 2, W * .62); c.addColorStop(0, 'rgba(40,110,210,0)'); c.addColorStop(1, 'rgba(20,75,180,0.40)'); g.fillStyle = c; g.fillRect(0, 0, W, H); }
        const pill = (s, y, bg, fg, bd) => { g.save(); g.font = `700 ${round(H * .042)}px "Segoe UI", system-ui, sans-serif`; const w = g.measureText(s).width, x = H * .038; g.fillStyle = bg; g.strokeStyle = bd; g.lineWidth = 2; g.beginPath(); g.roundRect(W * .04, y, w + x * 2, H * .078, 8); g.fill(); g.stroke(); g.fillStyle = fg; g.textBaseline = 'middle'; g.fillText(s, W * .04 + x, y + H * .039 + 1); g.restore(); }, k = i === 0 || i === 5 ? -1 : i - 1;
        if (k >= 0) { pill('POV · ' + ['1 · SLIDE, AIM & POWER', '2 · FOCUS & BANK SHOT', '3 · POWER SHOT', '4 · TRICKS & GET UP'][k], H * .05, 'rgba(18,26,30,0.82)', '#fff5df', '#e8b63a'); pill(['A / D SLIDE  ·  MOUSE AIM  ·  HOLD SPACE (A)', 'E = STEADY HAND, LONGER BEAM', 'LEFT CLICK / F (RT / X)  ·  GOLD RING', 'RIGHT CLICK / V (LB)  ·  B LEAVE'][k], H * .15, 'rgba(246,239,226,0.92)', '#1b282c', '#1b282c'); }
        if ((i === 1 || i === 2) && D.c > .04) { const w = W * .24, y = H * .80; g.fillStyle = 'rgba(15,20,24,0.82)'; g.fillRect((W - w) / 2, y, w, H * .032); g.fillStyle = D.c > .6 ? '#f2c66d' : '#59c9b8'; g.fillRect((W - w) / 2 + 2, y + 2, (w - 4) * D.c, H * .032 - 4); }
        if (i === 3 && u > 1.1 && u < 3.3) { const f = (u - 1.1) / 2.8, hit = u >= 2.9, C = (rr, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(W / 2, H * .5, rr, 0, PI * 2); g.stroke(); }; C(H * .10, 10, '#182226'); C(H * .10, 5, hit ? '#ffd452' : '#7ee8ff'); C(max(H * .10, H * (.24 - .218 * f)), 4, '#ffffff'); }
      }};
  },
  /** Power going up and down. */
  swing(q) { if (q <= 0) return 0; const z = q % 2; return z < 1 ? z : 2 - z; },
  /** The aim that goes off the right-hand frame into piece [c]. */
  bank(b, c, u) { let best = 0, far = 9; const keep = b.coins; b.coins = [{x: c[0], v: c[1], r: .016, k: 0}]; for (let a = -1.2; a < 1.2; a += .004) { const w = b.way(0, u, a, 1); if (w.l.length !== 2 || !w.coin) continue; const d = abs(w.coin[2]) + abs(w.coin[3]), m = min(...b.pockets().map(p => hypot(p[0] - w.coin[2], p[1] - w.coin[3]))); if (m < far) { far = m; best = a; } } b.coins = keep; return -best; },
  clip_carrom(t) { return this.carromFrame(t); },
});
Desk.STILLS.carrom = () => { const q = Desk.carromFrame(6.9, true); return q; };
