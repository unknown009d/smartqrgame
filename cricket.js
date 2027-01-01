'use strict';
// Evening cricket on the ground by the hostel, after the owner's house rules: CRICKET_PLAN.md (read it first). Step 1 of its list, one over after the other, and the game the faculty and students play every afternoon without the player ([game], from THE GAME WITHOUT THE PLAYER on).
// The same shape as Badminton, Volleyball and Carrom: [play] while it runs, and onSpaceDown, onSpaceUp, onSmashPress, onFocus, onTrick, onDive, handOver, which main.js, pad.js and touch.js call.
// Places are given in the frame of the pitch: a from the bowler to the batsman (to the hostel), b to the drain, in metres. out(a, b) is where that is on the campus, in(x, v) the way back.
// The ball is real: step() moves it in 1/240 s, and the rules (judge) read only what it did. Seen from the batsman, + is to the right, the drain.
const Cricket = {
  play: null, cast: null, heard: {}, lookUp: 0,
  O: [115.5, -40.85, cos(352 * RAD), sin(352 * RAD)], // like the frame G in campus.js
  LINE: 14.34, STUMPS: 15.6, FAR: -3.36, ONE: -4.6, STAND: [13.95, -.46], MARK: [-10.5, .75], R: .036, BAT: .89,
  /** They play every afternoon, with the player or without: from a little after three until between half past five and ten to six, every day a little different. */
  get hours() { const d = new Date(), q = k => { const z = sin((d.getFullYear() * 372 + d.getMonth() * 31 + d.getDate()) * 12.9898 + k * 78.233) * 43758.5453; return z - floor(z); }; return [905 + 50 * q(1), 1050 + 20 * q(2)]; },
  /** Who plays: only the faculty (the "colleagues") and students. [bowls]: the kinds of ball in BALLS, [pace] how fast against Pintu, [arm] how it goes round, [bats] how well. Pintu comes along when he has gone "for cricket". */
  WHO: [{name: 'Student', shirt: '#3f6f8f', shirtN: 'Blue', arm: 'plain', pace: 1.10, bats: .55}, {name: 'Student', shirt: '#b5533c', shirtN: 'Red', arm: 'plain', pace: 1.02, bats: .6}, {name: 'Math sir', shirt: '#c9d2d8', arm: 'plain', pace: 1.42, bats: .7, sir: {hair: 'short', glasses: true, tall: .9, wide: .94, skin: '#9a6a45', legs: '#2b2f38'}}, {name: 'Physics sir', shirt: '#8a9a6a', arm: 'dhil', pace: .86, bats: .75, sir: {hair: 'short', beard: true, tall: .35, wide: 1.12, skin: '#8a5a3a', legs: '#4a4338'}}, {name: 'Chemistry sir', shirt: '#d8cdb4', arm: 'plain', pace: .84, bats: .5, sir: {hair: 'short', grey: true, glasses: true, tall: .5, wide: 1.02, skin: '#a87850', legs: '#3a3a40'}}, {name: 'Student', shirt: '#6a5a86', shirtN: 'Purple', arm: 'plain', pace: 1.05, bats: .65}, {name: 'Student', shirt: '#c79a3c', shirtN: 'Yellow', arm: 'plain', pace: 1.0, bats: .45},
    {name: 'Student', shirt: '#4f7a4a', shirtN: 'Green', arm: 'plain', pace: 1.04, bats: .5, extra: true}, {name: 'Student', shirt: '#d9d6cc', shirtN: 'White', arm: 'plain', pace: .98, bats: .55, extra: true}, {name: 'Student', shirt: '#33363c', shirtN: 'Black', arm: 'plain', pace: 1.12, bats: .5, extra: true}], // the last three only when no teachers are there
  PINTU: {arm: 'odd', pace: 1, bats: .6},
  HOMES: [[1.5, -8.5], [20.6, -.4], [-7.5, 5.2], [5.5, 6.2], [-13.5, -6.5]], // on the road side, behind the stumps, two towards the drain, one far out
  GATE: [26, -14.5], // where they come onto the ground, and where they leave it
  // The edges of the ground, one after the other all the way round (from the owner's drawing)
  EDGES: [
    ['six', [[95.2, -31.5], [91.8, -45.6], [87.4, -57]]],
    ['kerb', [[87.4, -57], [92, -57.2], [112, -57.4], [130, -57.4], [141.2, -57.25], [142.5, -57.05], [143.35, -56.4]]],
    ['corner', [[143.35, -56.4], [143.9, -54.2], [145.4, -47]]], ['behind', [[145.4, -47], [146.9, -39], [147.8, -31], [147.4, -24.5], [142.5, -25.8]]],
    ['drain', [[142.5, -25.8], [140, -27.4], [133, -29.8], [127, -31.3], [113, -32.8], [100, -32.4], [95.2, -31.5]]],
  ],
  /** What he bowls: metres a second, how far before the batsman it lands, where it comes past the three stumps if nobody touches it (0 the middle one, + to the drain), how much it bends in the air (m/s²) and turns when it lands (m/s), how the seam stands. */
  BALLS: { // all Pintu's: slow, but they drift late in the air, and whoever doesn't watch is out. Math sir (very fast) and Physics sir (the dhil ball, arm not turned over) come with the match
    kind: {pace: 10.8, len: 4.6, at: .10, swing: 0, turn: 0, seam: 'up'},
    quick: {pace: 13.4, len: 5.2, at: .04, swing: 0, turn: 0, seam: 'up'},
    slow: {pace: 8.8, len: 4.0, at: .02, swing: 0, turn: 0, seam: 'wobble', trick: true},
    away: {pace: 11.4, len: 4.2, at: .55, swing: 2.5, turn: .2, seam: 'right'},
    into: {pace: 11.4, len: 4.2, at: 0, swing: -2.3, turn: -.2, seam: 'left'},
    off: {pace: 9.8, len: 3.9, at: .02, swing: 0, turn: -1.1, seam: 'spin', walk: true},
    leg: {pace: 9.6, len: 3.9, at: .16, swing: 0, turn: 1.1, seam: 'spin', walk: true},
  },
  /** What they play with. green: the usual one, a bright green tennis ball, matt, never shiny. old: the same after a year of drains, the spare in Pintu's pocket. deuce: white, stitched, now and then, and everybody likes it better. [bounce]: how much of its speed it keeps on the earth. */
  KINDS: {green: {c: [.70, .82, .30], seam: [.90, .92, .80], e: .55}, old: {c: [.55, .58, .33], seam: [.62, .58, .45], e: .50, dirt: [.38, .31, .20]}, deuce: {c: [.90, .88, .80], seam: [.20, .34, .24], e: .52}}, DEUCE: .3,
  WIDES: .09, // so many balls go wide after the first three
  WIDE: [.05, .11, .17], SWING: .10, // seconds beside the right moment: as good as it gets, still good, missed; and how long the bat needs
  out(a, b) { const [x, v, c, s] = this.O; return [x + a * c + b * s, v - a * s + b * c]; },
  in(x, v) { const [X, V, c, s] = this.O; x -= X; v -= V; return [x * c - v * s, x * s + v * c]; },
  way(da, db) { const [, , c, s] = this.O; return [da * c + db * s, db * c - da * s]; },
  ground(x, v, y = .6) { return Own.place.ground(x, v, y); },
  get facing() { const [x, v] = this.way(-1, 0); return atan2(x, v); },

  // ---- Whether there is any ----
  /** How fast somebody walks when nothing is the matter; everybody has their own way. */
  stroll(q) { return q.walk_ ||= (q.look?.grey ? 1.05 : 1.25) + .25 * random(); },
  /** To their place without hurry: they set off one after the other, walk, jog only if it's far, stand where it's about right, and now and then take a few steps for no reason. [near]: how exactly. Returns whether they stand. */
  drift(q, at, T, tight) {
    const pl = this.cur, z = q.st_ ||= {}, busy = pl && ['runup', 'air'].includes(pl.state); if (z.at !== at) Object.assign(z, {at, spot: at, go: true, slow: false, lag: .1 + 1.2 * random(), rest: 7 + 12 * random()});
    const [a, b] = this.in(q.x, q.v), d = hypot(a - z.spot[0], b - z.spot[1]); if (!z.go) { if (d > (tight ? .45 : 1.7)) { z.go = true; z.slow = false; z.lag = .3 + 1.5 * random(); } else if (!tight && !busy && (z.rest -= T) < 0) { z.rest = 9 + 15 * random(); z.spot = [at[0] + (random() - .5) * 2.6, at[1] + (random() - .5) * 2.6]; z.go = z.slow = true; z.lag = 0; } }
    if (z.go && (z.lag -= T) <= 0 && !(busy && d < 4)) { z.jog = d > (z.jog ? 4 : 9); if (!this.run(q, ...this.out(...z.spot), z.slow ? .85 : z.jog ? 2.5 : this.stroll(q), T, .25)) return false; z.go = z.slow = false; } q.go += (0 - q.go) * min(1, T * 7); return !z.go;
  },
  /** Where somebody looks between two balls: mostly at the one who bats, sometimes at whoever is next to them. */
  gaze(q, T) { const pl = this.cur, z = q.st_ ||= {}; if (!((z.eye = (z.eye ?? 0) - T) > 0) || !z.see) { z.eye = 2.5 + 5 * random(); const l = pl.npcs.filter(p => p !== q).sort((m, n) => hypot(m.x - q.x, m.v - q.v) - hypot(n.x - q.x, n.v - q.v)), u = random(); z.see = u < .55 && pl.bat ? pl.bat : u < .85 ? l[0] : pl.p; if (!z.see || z.see === q) z.see = l[0] || q; } if (z.see !== q) this.look(q, z.see.x, z.see.v, T * .55); },
  get here() { return Own.on && Own.L?.base === 'nielit' && Folk.here && Folk.ready && !Haunt.on && !(typeof Visit !== 'undefined' && Visit.on) && !(typeof Endings !== 'undefined' && Endings.on); },
  get wet() { return typeof Weather !== 'undefined' && (Weather.rain || 0) >= .25; },
  get evening() { const [a, b] = this.hours, m = Sky.shown(); return m >= a && m < b; },
  get cur() { return this.play || this.game; }, // the player's game, or the one that goes on without them
  get open() { return this.here && !this.wet && !Sky.powerOff?.() && !this.play && !Hostel.fade && !Folk.drag; },
  /** Every bat that is there can be taken: the one that leans on the stumps and the ones with the bags by the drain. */
  bats() { if (this.batsOf !== Own.L) { this.batsOf = Own.L; this.flat = Own.L.objects.filter(o => o.m === 'batflat' && !o.f && hypot(o.x - this.O[0], o.v - this.O[1]) < 45); } return this.flat; },
  offers(w, try_) {
    this.offersUmp(w, try_);
    if (w.f || !this.here) return; for (const q of this.game ? this.game.npcs : this.cast || []) if (!q.off && !q.leaving && q !== Folk.by.Pintu && !this.play) try_(q.x, q.v, q.y, 2.4, {p: [q.x, q.y + 1.35, q.v], text: 'Talk', do: () => Folk.faces(q, w, 5.5, [q.name, this.one(Talk.cricket.busy[q.name] || Talk.cricket.busy.Student)])});
    if (!this.open) return; const go = o => ({text: 'Take the bat', do: () => this.take(w, o)}), [x, v] = this.out(this.STUMPS - .2, .34), y = this.ground(x, v); try_(x, v, y, 2.6, {p: [x, y + .75, v], ...go()}); for (const o of this.bats()) { const y = this.ground(o.x, o.v); try_(o.x, o.v, y, 2.6, {p: [o.x, y + .15, o.v], ...go(o)}); }
  },
  one(l) { this.last_ = l.length < 2 ? l[0] : l.filter(q => q !== this.last_)[floor(random() * (l.length - (l.includes(this.last_) ? 1 : 0)))]; return this.last_; },
  /** The bat in the hand, at any time of day: those who play make room, and if nobody is there they come. The player walks to the line by themselves. */
  take(w, o) { if (!this.open || !this.startMatch(w, true)) return false; if (o) { this.took = [o, o.y || 0]; o.y = -6; Own.scene?.touch(o); this.sound('tap'); } return true; },
  putBack() { if (!this.took) return; const [o, y] = this.took; this.took = null; o.y = y; Own.scene?.touch(o); },
  /** Said yes to Pintu: a short dark, then they stand on the ground. */
  invite(w) {
    if (this.wet) { Folk.say(['Pintu', 'It’s raining. The ball would just stop in the mud.']); return false; } if (!this.open) return false; Hostel.cut(() => this.startMatch(w), .45); return true;
  },
  /** Those who aren't Pintu. They are made once and come and go. */
  crew() { return this.cast ||= this.WHO.map((k, i) => { const l = Photos.someone(3700 + i * 17); return {id: `cr${i}`, name: k.name, kind: 'person', plain: 3700 + i, f: 0, y: 0, gait: 0, go: 0, off: true, can: k, look: {...l, she: false, grey: false, beard: false, hair: 'short', wear: 'shirt', c: k.shirt, shoes: 'sport', ...(k.sir || {})}}; }); },
  /** Onto the ground: [home] where they stand, [walk] from the gate, else there at once. Whoever is there already stays where they are. */
  come(q, home, walk, i = 0) { const there = !q.off && q.at === 'cricket' && !q.leaving || q.leaving && !q.off, [x, v] = there ? [q.x, q.v] : this.out(...(walk ? [this.GATE[0] + i * .9, this.GATE[1] - (i % 2) * .8] : home)); Object.assign(q, {x, v, y: this.ground(x, v), f: 0, off: false, path: null, legs: null, job: null, sit: false, chair: null, go: 0, at: 'cricket', leaving: false, runs: false, riding: false, home_: home, catch: 0, throw: 0, pick: 0, slip: 0}); if (!there) q.h = atan2(...this.way(1, 0)); },
  /** What every game has, the player's and the others'. */
  fresh(p, cast, more) { return {state: 'wait', t: 0, clock: 0, p, cast, npcs: [p, ...cast], can: p.can || this.PINTU, ball: null, n: 0, over: 0, runs: 0, outs: 0, all: 0, balls: 0, charging: false, charge: 0, swing: null, leave: 0, tapT: 0, big: false, qte: null, flash: 0, focusT: 0, focusCd: 0, focusMax: 2.8, focusCdMax: 8, slowFxVal: 0, perfFxVal: 0, hitStop: 0, kick: 0, whiff: 0, nod: 0, dust: [], next: 0, is: this.usual, spare: true, errand: null, hunts: 0, poke: 0, ...more}; },
  /** Is Pintu free to play? [far]: only if nobody sees him vanish from where he is. */
  pintu(far) { const p = Folk.by.Pintu, w = Folk.w; return p && !Folk.pintuBlind() && !(typeof Endings !== 'undefined' && Endings.isPintuTaken()) && !(far && (p.off || hypot(p.x - w.x, p.v - w.v) < 16)) ? p : null; },
  endMatch(reason) {
    const pl = this.play; if (!pl) return; this.play = null; this.stand(true); this.putBack(); document.body.classList.remove('playing-badminton', 'playing-cricket', 'badminton-focus'); for (const k of ['badm-focus', 'badm-power']) document.getElementById(k)?.classList.remove('show', 'active', 'cooling', 'high', 'max'); if (pl.focusT > 0) Badminton.soundFocus(false); this.ring(null); Wheel.close(); SportDive.reset(); if (typeof CricketTouch !== 'undefined') CricketTouch.show(null);
    this.free(pl, reason !== 'closed', reason === 'leave' && this.evening); // in the afternoon they go on without the player
  },
  /** Pintu goes back to his day, the others home, or they stay and play on. */
  free(g, walk, stay) { const P = Folk.by.Pintu; if (g.npcs.includes(P)) { P.at = ''; P.path = null; P.legs = null; P.go = 0; } for (const q of this.crew()) if (!q.off) { q.leaving = walk && !stay; if (!walk) q.off = true; } },

  // ---- The game without the player ----
  /** Runs [f] as if [g] were the game that is played, so that ball, rules and fielders are the same for both. */
  within(g, f) { const was = this.play; this.play = g; try { return f(); } finally { this.play = was; } },
  gameTick(dt, w) {
    const g = this.game, near = hypot(...this.in(w.x, w.v).map((z, i) => z - [8, 0][i])); if (!g) { if (this.evening && this.here && !this.wet && !this.play && !Haunt.frozen && !(typeof Gfx !== 'undefined' && Gfx.crowd === 'none')) this.begin(w, near); return; }
    if (!this.here || Haunt.frozen || this.wet) { this.stop(this.wet && this.here, near); return; } if (near > 110 && !g.ending) { if (!this.evening) this.stop(false, near); return; } if (Folk.with) return; const T = min(dt, .05);
    this.within(g, () => { g.clock += T; g.t += T; if (g.swing && (g.swing.t += T) > this.LONG) g.swing = null; for (const d of g.dust) d.t += T; g.dust = g.dust.filter(d => d.t < d.long); g.keep = g.cast.find(q => q.home_ === this.HOMES[1]) || g.cast[0]; this.fades(g, T); this.between(T, g); this[`_${g.state}`](T, g.bat, g); if (this.game !== g) return; this.legs(T, g); this.field(T, g.bat); if (g.errand) this.errand(T, g); this.trace(g, T); });
  },
  begin(w, near) {
    const [from] = this.hours, all = this.crew().filter(q => !q.can.extra), P = this.pintuComes() && this.pintu(true), walk = Sky.shown() - from < 1.5 && near < 110, l = [...all].sort(() => random() - .5), p = l.find(q => q.can.sir && !q.can.sir.grey) || l[0], [bat, run, ...rest] = l.filter(q => q !== p), cast = P ? [...rest, P] : rest; if (P) Folk.bioFree?.(P); this.usual = this.usual !== 'deuce' && random() < this.DEUCE ? 'deuce' : 'green';
    this.come(p, [-1.2, 1.5], walk, 0); this.come(bat, this.STRIKE, walk, 1); this.come(run, this.OTHER, walk, 2); cast.forEach((q, i) => this.come(q, this.HOMES[i], walk, i + 3)); bat.end = 0; run.end = 1; this.game = this.fresh(p, cast, {amb: true, bat, run, npcs: [p, bat, run, ...cast], held: true, t: -1});
  },
  STRIKE: [13.95, -.46], OTHER: [-3.9, -1.5],
  pintuComes() { const p = Folk.by.Pintu, m = Sky.shown(); return p && m < 1025 && (p.at === 'pitch' || typeof Pintu !== 'undefined' && Pintu.cricketGone && p.at === Pintu.cricketSpot) && !p.path; },
  stop(walk, near) { const g = this.game; this.game = null; this.fell = null; this.stand(true); this.free(g, walk && near < 110, false); },
  /** Between two balls: the day is over, Pintu comes or has to go, and after every over another one bowls. */
  pause(g) {
    const P = Folk.by.Pintu, in_ = g.npcs.includes(P); if (!this.evening) { this.tell('pack', .2); const p = g; this.game = null; this.stand(true); this.free(p, true, false); return true; }
    if (in_ && Sky.shown() >= 1025 && g.p !== P && g.bat !== P && g.run !== P) { g.cast = g.cast.filter(q => q !== P); g.npcs = g.npcs.filter(q => q !== P); P.at = ''; P.path = null; P.legs = null; P.go = 0; } else if (!in_ && this.pintuComes() && this.pintu(true)) { Folk.bioFree?.(P); this.come(P, this.HOMES[min(4, g.cast.length)], true); g.cast.push(P); g.npcs.push(P); }
    if (g.turn) { g.turn = false; const l = g.cast.filter(q => !(q.can || this.PINTU).slow), q = l[floor(random() * l.length)]; if (q) { const home = q.home_; g.cast[g.cast.indexOf(q)] = g.p; g.p.home_ = home; q.home_ = [-1.2, 1.5]; g.p = q; g.can = q.can || this.PINTU; } } return false;
  },
  /** Somebody else bats. */
  next(g) { const l = g.cast.filter(q => q !== g.with && q !== g.errand?.q), q = l[floor(random() * l.length)], old = g.bat; if (!q) return; g.cast[g.cast.indexOf(q)] = old; old.home_ = q.home_; q.home_ = this.STRIKE; g.bat = q; },
  /** The two who bat: they run while the ball is being fetched, and stand where they belong again before the next one. */
  between(T, g) {
    if (g.legging || g.solo) return; for (const [q, e] of [[g.bat, 0], [g.run, 1]]) { if (!q || q.me) continue; const live = g.state === 'live' && !g.ball?.done, at = live ? [this.ENDS[q.end], this.lane(q, g)] : e ? this.OTHER : this.STRIKE; if (this.run(q, ...this.out(...at), this.near(q, at) > 7 ? 2.5 : live ? 1.8 : 1.45, T, .15)) { if (live) this.look(q, g.ball.x, g.ball.v, T); else q.h = ang(q.h + cl(ang((e ? this.facing + PI : this.facing + .95) - q.h), -6 * T, 6 * T)); } }
  },
  /** How whoever bats plays this ball: how well in time, where to, how hard. */
  plays(g) {
    const B = g.B, k = (g.bat.can || this.PINTU).bats, u = random(), need = g.second && g.sides ? cl((this.target - g.sides[g.side].runs) / max(1, this.left) - .8, 0, 1) : 0, low = u < .74 - .3 * need, big = u > .88 - .25 * need; let hard = 1; if (B.mine) { g.seen.push(B.k); const l = g.seen.slice(-3); hard = (B.q === 1 ? 1.5 : B.q > .5 ? 1.1 : .65) * (l.length > 1 && l.at(-2) !== B.k ? 1.2 : 1) * (l.length === 3 && new Set(l).size === 1 ? .6 : 1); }
    let auto = {turn: (random() + random() - 1) * (low ? 85 : 55), rise: big ? 33 + 6 * random() : low ? -3 + 6 * random() : 14 + 14 * random(), speed: big ? 23 + 6 * random() : low ? 9 + 14 * random() : 14 + 8 * random()};
    if (g.sides && this.role === 'field' && random() < .44) { /* towards the player, or they would stand there for nothing */ const [a, z] = this.in(...this.ME.home_ ? this.out(...this.ME.home_) : [Folk.w.x, Folk.w.v]), [pa, pz] = this.in(g.bat.x, g.bat.v), D = max(4, hypot(a - pa, z - pz)), turn = atan2(z - pz, pa - a) / RAD; if (a < pa - 1) { const up = random() < .30, rise = up ? 24 + 22 * random() : -4 + 4 * random(); auto = {turn: turn + (random() - .5) * 16, rise, speed: up ? sqrt(9.8 * D / sin(2 * rise * RAD)) * (1.04 + .1 * random()) : 9 + .45 * D + 4 * random(), sure: true}; } }
    g.nerve = random() < .14 ? -.5 : .15 + .35 * random(); /* mostly they only run when it's safe; now and then one is too brave */ g.ball.plan = {at: g.clock + this.eta() + (random() + random() - 1) * (.24 - .17 * k) * hard * (auto.sure ? .45 : 1), power: big ? 1 : .45 + .5 * random(), auto}; if (random() < .07 || B.wide && random() < .7) g.ball.plan.at = 1e9;
  },
  trace(pl, T) { const b = pl.ball; if (b && !b.back && !b.toss && T > 0) { (b.trail ||= []).push([b.x, b.y, b.v, pl.clock]); while (b.trail.length > 1 && pl.clock - b.trail[0][3] > this.TRAIL) b.trail.shift(); } },

  /** B: the bat goes back to the stumps. */
  handOver() { if (!this.play) return; if (Wheel.on) { Wheel.close(); return; } this.tell(this.play.state === 'come' ? 'byeEarly' : 'bye'); this.endMatch('leave'); }, handoverOffer() { return null; },
  isBusyWith(p) { return !!this.cur?.npcs.includes(p); },
  WORDS: ['Nothing', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen', 'Twenty'],
  /** Who says it: P bowls, S one of the students, B bats, R the other one at the far end, C the player's captain, D the other one; M, F, H the teachers of maths, physics, chemistry, T Pintu. A line somebody absent would have to say isn't taken. {n}: runs of the over; {score}, {need}, {left}: of the match. */
  tell(k, wait = .25) {
    const pl = this.play, amb = !!pl?.amb; let l = amb ? Talk.cricket.others[k] : k.startsWith('theirs_') ? Talk.cricket.theirs[k.slice(7)] : Talk.cricket[k]; if (!l || Folk.with) return; if (amb && (Folk.now || Folk.lines.length || hypot(pl.p.x - Folk.w.x, pl.p.v - Folk.w.v) > 40)) return;
    const men = pl ? pl.npcs.filter(q => q !== pl.errand?.q) : [], by = n => men.find(q => q.name === n)?.name, other = q => q && !q.me ? q.name : undefined, S = other(pl?.cast?.find(c => c.name === 'Student')) || by('Student'), who = {S, P: other(pl?.p) || S, B: other(pl?.bat) || (amb ? 'Student' : S), R: other(pl?.run) || S, C: other(pl?.caps?.[0]) || S, D: other(pl?.caps?.[1]) || other(pl?.p) || S, M: by('Math sir'), F: by('Physics sir'), H: by('Chemistry sir'), T: by('Pintu')};
    l = l.filter(q => q.every((z, i) => i % 2 || !(z in who) || who[z])); if (!l.length) return; const key = (amb ? 'o_' : '') + k, was = this.heard[key] ||= [], free = l.filter(q => !was.includes(q)), q = free[floor(random() * free.length)] || l[0]; was.push(q); if (!free.length || free.length < 2) this.heard[key] = [q]; if (Folk.lines.length > 2) Folk.lines = [];
    const X = pl?.sides?.[pl.side], words = {n: this.WORDS[pl?.runs] || String(pl?.runs ?? 0), score: X ? `${X.runs}${X.outs ? ` for ${X.outs}` : ''}` : '', runs: X?.runs ?? 0, target: (X?.runs ?? 0) + 1, need: X ? this.target - X.runs : 0, left: this.left, by: pl?.sides ? abs(pl.sides[0].runs - pl.sides[1].runs) : 0}, out = [wait]; for (let i = 0; i < q.length; i += 2) out.push([who[q[i]] ?? q[i], q[i + 1].replace(/\{(\w+)\}/g, (_, z) => words[z])]); Folk.say(...out);
  },

  // ---- Keys ----
  onSpaceDown(w) {
    const pl = this.play; if (!pl) return; if (Wheel.on) { Wheel.pick(); return; } const r = this.role, s = pl.state; if (s === 'come') { if (!pl.swing) pl.swing = {t: 0, at: -1, power: .5, air: true, done: true}; return; } if (s === 'meet' || s === 'after') { if (pl.offer === 'coin') { pl.offer = null; pl.coin.given = true; } else if (Folk.now) Folk.skip?.(); return; } if (s === 'line') { pl.laid = max(pl.laid, .72); pl.drawn = max(pl.drawn, .5); return; }
    if (s === 'hunt') { if (pl.poke <= 0) pl.poke = .6; return; } if (r === 'field') { this.grab(w); return; } if (r === 'bowl') { if (s === 'live') this.grab(w); else this.bowlPress(w, pl); return; } if (s === 'live') { this.calls(pl); return; } if (r !== 'bat') return; if (pl.big && s === 'air') { this.release(w); return; } if (pl.whiff > 0 || pl.swing) return; pl.leave = 0; pl.charging = true; pl.charge = 0; this.hud();
  },
  onSpaceUp(w) { const pl = this.play; if (!pl) return; if (this.role === 'bowl') { this.bowlUp(w, pl); return; } if (pl.charging) this.release(w); },
  cancelCharge() { const pl = this.play; if (!pl) return; pl.charging = false; pl.charge = 0; this.hud(); },
  /** Where the shot is to go, in degrees: 0 straight back past the bowler, + to the drain, - to the road. */
  aimed(w) { const held = l => +l.some(z => this.down.has(z)), side = cl(held(['d', 'arrowright']) - held(['a', 'arrowleft']) + (Pad.x || 0), -1, 1), back = cl(held(['s', 'arrowdown']) - held(['w', 'arrowup']) - (Pad.y || 0), -1, 1); return cl(cl(ang(w.h - this.facing) / RAD, -60, 60) + side * (back > .4 ? 88 : back < -.4 ? 28 : 55), -105, 105); },
  /** The bat comes down. It meets the ball SWING seconds later; how far that is from the right moment decides how good it is. [to]: {turn, power, high} of a swipe. */
  release(w, to) {
    const pl = this.play, turn = to?.turn ?? this.aimed(w), high = to ? to.high : pl.big, power = to?.power ?? (pl.big ? 1 : max(.36, pl.charge)), s = {t: 0, power, turn, high, shot: this.shotOf(turn, power)}; pl.charging = false; pl.charge = 0; this.hud(); if (pl.state !== 'air') { pl.swing = {...s, at: -1, air: true}; if (pl.state !== 'runup') pl.swing.power = min(.5, power); return; }
    pl.swing = {...s, at: pl.clock + this.SWING, big: pl.big, meet: this.reach(w)}; this.sound('swish', power); if (pl.ball.tc !== undefined) { const e = pl.clock + this.SWING - pl.ball.tc; if (e < this.WIDE[2] * this.easy) this.hit(w, e); }
  },
  /** A finger over the glass: that way the ball goes, and the longer the harder; a really long one goes up. Until the bat is there the finger may still change it. */
  stroke(w, turn, len) { const pl = this.play; if (!pl || pl.swing || pl.whiff > 0 || !['ready', 'runup', 'air', 'wait'].includes(pl.state)) return false; const back = abs(turn) > 140; this.release(w, {turn: back ? 0 : cl(turn, -105, 105), power: back ? .2 : cl(.42 + .58 * len, 0, 1), high: false}); return true; },
  steer(turn, len) { const pl = this.play, s = pl?.swing; if (!s || s.done || s.t > this.SWING || abs(turn) > 140) return; s.turn = cl(turn, -105, 105); s.power = cl(.42 + .58 * len, .42, 1); s.high = len > .95; const k = this.shotOf(s.turn, s.power); if (s.t < .05) s.shot = k; },
  onSmashPress(w) { const pl = this.play; if (!pl) return; if (this.role !== 'bat') { this.onSpaceDown(w); return; } if (pl.big && pl.state === 'air') { this.release(w); return; } if (pl.swing || pl.big || !['ready', 'runup', 'air', 'wait'].includes(pl.state)) return; if (pl.state === 'air' && this.eta() < this.SWING + .06) return; pl.charging = false; pl.leave = 0; pl.big = true; this.hud(); },
  onFocus() { const pl = this.play; if (!pl || pl.focusT > 0 || pl.focusCd > 0 || !this.role || pl.state === 'line' || pl.state === 'hunt') return false; pl.focusT = pl.focusMax; document.body.classList.add('badminton-focus'); Badminton.soundFocus(true); this.hud(); return true; },
  /** V: lift the bat and let it go by; between two balls, tap the line with it. */
  onTrick() { const pl = this.play; if (!pl) return; if (this.role === 'bowl') { if (pl.state === 'ready' || pl.state === 'wait') { pl.kind = (pl.kind + 1) % this.KINDS_.length; this.sound('tap'); } return; } if (this.role !== 'bat' || pl.state === 'line') return; if (pl.state === 'air' || pl.state === 'runup') { pl.charging = false; pl.big = false; this.ring(null); pl.leave = 1; this.hud(); } else if (pl.tapT <= 0) { pl.tapT = .7; setTimeout(() => this.sound('tap'), 200); setTimeout(() => this.sound('tap'), 460); } },
  onDive(w) { if (this.role !== 'field' && this.role !== 'bowl') return false; this.grab(w); return true; },
  /** Right after the first over the moment is a little shorter. */
  get easy() { const p = this.play; return !p ? 1 : p.amb || p.bat !== this.ME ? 1.1 : (p.faced < 8 ? 1.55 : 1.25) * (Touch.on ? 1.2 : 1); },

  // ---- The ball ----
  /** One small step in the air or on the ground. Returns what it met. */
  step(b, dt, dry) {
    const sp = hypot(b.vx, b.vy, b.vv), k = .0065 * sp * dt; b.vx -= b.vx * k; b.vy -= b.vy * k; b.vv -= b.vv * k; if (b.swing && !b.bounces && !b.hit) { const late = cl((this.in(b.x, b.v)[0] - 1) / 7) * 1.7, [x, v] = this.way(0, b.swing * late * dt); /* hardly at first, then all at once */ b.vx += x; b.vv += v; }
    if (b.rolls) { const s = hypot(b.vx, b.vv), q = max(0, s - (b.soft ? 2.3 + .16 * s : 1.2 + .1 * s) * dt) / (s || 1); b.vx *= q; b.vv *= q; } else b.vy -= 9.8 * dt;
    b.x += b.vx * dt; b.v += b.vv * dt; b.y += b.vy * dt; const g = this.ground(b.x, b.v, b.y + .02) + this.R; b.g = g;
    if (b.rolls) { if (b.y > g + .10) b.rolls = false; else b.y = g; } else if (b.y <= g && b.vy < 0) {
      const [a, z] = this.in(b.x, b.v), earth = abs(z) < 1.4 && a > -5 && a < 18.5, e = earth ? this.KINDS[b.is || this.play?.is]?.e ?? .55 : .36, keep = earth ? .86 : .74; b.soft = !earth; b.y = g; b.vy = -b.vy * e; b.vx *= keep; b.vv *= keep; b.bounces++; if (!b.land) b.land = [b.x, b.v];
      if (!b.hit && b.bounces === 1) { const z = dry ? 0 : random() - .5, [x, v] = this.way(0, (b.turn || 0) + z * .36); b.vx += x; b.vv += v; b.vy *= 1 + .16 * z; } if (!dry && b.vy > .7) { this.sound('bounce', min(1, b.vy / 5), b); if (earth && b.bounces < 3) this.dust(b.x, b.v, 2, .5); } if (b.vy < .55) { b.vy = 0; b.rolls = true; }
    }
    if (!dry) this.meet(b);
  },
  /** Walls, posts, trunks, kerbs, the bus: whatever is solid on the campus. */
  meet(b) {
    const P = Own.place, R = this.R; for (const q of P.cells.get(P.key(floor(b.x / 2), floor(b.v / 2))) || []) {
      if (q.off || q.who || q.step || b.y - R > q.y2 || b.y + R < q.y1) continue; if (q.mat === 'foliage' && Own.L.areas.some(a => a.wild) && this.edgeOf(q.x, q.v) < 2.2) continue; /* the front of the khai lets it in: leaves() */ const dx = b.x - q.x, dv = b.v - q.v, a = dx * q.c - dv * q.s, z = dx * q.s + dv * q.c, na = cl(a, q.x1, q.x2), nz = cl(z, q.v1, q.v2); let ea = a - na, ez = z - nz, d = hypot(ea, ez); if (d >= R) continue;
      { const [pa, pb] = this.in(q.x, q.v); if (abs(pb) < .4 && (abs(pa - this.STUMPS) < .4 || abs(pa - this.ONE) < .4)) continue; } // the stumps are looked after by wicket()
      if (d < 1e-6) { const l = [[a - q.x1, -1, 0], [q.x2 - a, 1, 0], [z - q.v1, 0, -1], [q.v2 - z, 0, 1]].sort((m, n) => m[0] - n[0])[0]; ea = l[1]; ez = l[2]; d = 1; b.x += (ea * q.c + ez * q.s) * (l[0] + R); b.v += (ez * q.c - ea * q.s) * (l[0] + R); } else { b.x += (ea * q.c + ez * q.s) / d * (R - d); b.v += (ez * q.c - ea * q.s) / d * (R - d); }
      const nx = (ea * q.c + ez * q.s) / d, nv = (ez * q.c - ea * q.s) / d, vn = b.vx * nx + b.vv * nv; if (vn >= 0) continue; const net = hypot(b.x - 91.8, b.v + 45.6) < 2.6 || hypot(b.x - 142.4, b.v + 40.4) < 5, e = net ? .08 : q.mat === 'foliage' ? .2 : .45; b.vx -= (1 + e) * vn * nx; b.vv -= (1 + e) * vn * nv; if (net) { b.vx *= .4; b.vv *= .4; }
      b.met = hypot(b.x - 78.9, b.v + 39.9) < 7 ? 'bus' : net ? 'net' : q.mat || 'wall'; this.sound(net ? 'net' : 'knock', min(1, -vn / 14), b);
    }
  },
  /** How it must leave his hand to land there. */
  aim(from, [ta, tb], B) {
    let vy = 1.5, vb = 0, t = 1; const [a0, b0] = this.in(from[0], from[2]); for (let i = 0; i < 14; i++) {
      const [x, v] = this.way(B.pace, vb), b = {x: from[0], y: from[1], v: from[2], vx: x, vy, vv: v, swing: B.swing, bounces: 0}; t = 0; while (!b.bounces && t < 3) { this.step(b, 1 / 120, true); t += 1 / 120; } const [a, z] = this.in(b.x, b.v); vy += (ta - a) / B.pace * 7; vb += (tb - z) / t; }
    const [x, v] = this.way(B.pace, vb); return {x: from[0], y: from[1], v: from[2], vx: x, vy, vv: v, swing: B.swing, turn: B.turn, seam: B.seam, kind: B.k, bounces: 0, rolls: false, t: 0, spin: 0};
  },
  /** Which spot he has to aim at so that it comes past the stumps where he wants it. */
  spot(B) { let line = B.at; const [x, v] = this.out(-3, .32), from = [x, this.ground(x, v) + (this.play?.can.arm === 'dhil' ? .85 : 1.95), v]; for (let i = 0; i < 4; i++) { const b = this.aim(from, [this.LINE - .4 - B.len, line], B); let a = 0, n = 0; while (a < this.STUMPS && n++ < 500) { this.step(b, 1 / 120, true); a = this.in(b.x, b.v)[0]; } line += B.at - this.in(b.x, b.v)[1]; } return line; },
  /** Seconds until the ball is where the bat meets it. */
  eta() { const b = this.play.ball; if (!b) return 9; const [a] = this.in(b.x, b.v), [x, v] = this.way(1, 0); return (this.front - a) / max(3, b.vx * x + b.vv * v); },
  get front() { const q = this.play?.bat || Folk.w; return this.in(q.x, q.v)[0] - .98; }, // well before the body, where one sees it
  /** Which one next: kind at first, more of everything later. */
  choose(pl) {
    const n = pl.balls, k = n < 3 ? 'kind' : pl.over < 1 ? ['kind', 'into', 'slow'][floor(random() * 3)] : ['into', 'into', 'away', 'away', 'slow', 'quick', 'off', 'leg', 'kind'][floor(random() * 9)], c = pl.can, B = {...this.BALLS[k], pace: this.BALLS[k].pace * (pl.amb || n > 2 ? c.pace : min(c.pace, 1.05)), swing: this.BALLS[k].swing * (c.arm === 'odd' ? 1 : .4), walk: c.arm === 'dhil' || this.BALLS[k].walk}, q = n < 3 ? .3 : 1, wide = n > 2 && !pl.wideLast && random() < (this.role === 'ump' ? .24 : this.WIDES); pl.wideLast = wide; if (wide) return this.role === 'ump' ? {...B, k, swing: 0, turn: 0, wide: true, at: (random() < .6 ? 1 : -1) * (.78 + .62 * random())} : {...B, k, swing: 0, turn: 0, wide: true, at: random() < .7 ? 1.45 + .4 * random() : -1.45 - .3 * random()};
    return {...B, k, pace: B.pace * min(1.18, 1 + .04 * pl.over) * (1 + .05 * (random() - .5)), len: B.len + q * 1.4 * (random() - .5) + (pl.over && random() < .18 ? 2 : 0), at: B.at + q * .24 * (random() - .5)};
  },

  // ---- Bat on ball ----
  /** The bat goes to where the ball really is: out to the side for one that is wide, down for one that stays low (the owner's reference: the blade across the picture, both hands low in front). In the frame of POSE. */
  reach(w) {
    const pl = this.play, b = pl.ball; if (!b || pl.state !== 'air') return null; const t = cl(this.eta(), 0, .3), [, z] = this.in(b.x + b.vx * t, b.v + b.vv * t), [, me] = this.in(w.x, w.v), side = cl(z - me, -.3, 1.2), h = cl(b.y + b.vy * t - 4.9 * t * t - w.y, .15, 1.7) - 1.5, g = [cl(side * .25 - .06, -.10, .16), -.38, .62], d = [side - g[0], h - g[1], .36], l = hypot(...d); return [g, d.map(q => q / l), [d[1] / l, -d[0] / l, 0]];
  },
  hit(w, e) {
    const pl = this.play, b = pl.ball, s = pl.swing, me = pl.bat === this.ME, W = this.easy, k = abs(e) / W * (s.big ? 1.6 : 1) /* the ring runs slowly, so it wants to be met more exactly */, [, pb] = this.in(pl.bat.x, pl.bat.v), [, bb] = this.in(b.x, b.v), off = bb - pb, h = b.y - this.ground(b.x, b.v, b.y); s.done = true; if (k >= this.WIDE[2] || off < -.65 || off > 1.45 || h > 2.1) return false; s.t = min(s.t, this.SWING); /* the bat is at the ball for as long as the moment stands still */
    const [P0, P1] = this.WIDE, q = k <= P0 ? 1 : k <= P1 ? 1 - .45 * (k - P0) / (P1 - P0) : .3, edge = k > P1, late = cl(e / (P1 * W), -1.2, 1.2), block = s.shot === 'block'; let turn, rise, speed;
    if (s.auto) { turn = s.auto.turn + e * 120; rise = s.auto.rise; speed = s.auto.speed * mix(.5, 1, q); } else { /* it goes where they meant it to; being early or late only turns it a little */ turn = s.turn + late * 13 + (random() - .5) * 12 * (1.25 - q); rise = s.high ? 33 + (random() - .5) * 7 : block ? 1 : mix(2, 6, s.power) + cl(this.lookUp - .05, 0, .5) * (me ? 50 : 0) + cl(h - .7, 0, .6) * 10; speed = s.high ? mix(20, 29.5, s.power) * mix(.64, 1, q) : block ? 3.4 : mix(10, 30, s.power) * mix(.55, 1, q); }
    if (edge) { if (e > 0) { turn = 100 + 60 * random(); rise = 4 + 14 * random(); speed = 8 + 6 * random(); } else { turn = -(40 + 60 * random()); rise = 38 + 24 * random(); speed = 9 + 7 * random(); } }
    rise = cl(rise, -5, 58) * RAD; turn *= RAD; const [x, v] = this.way(-cos(turn) * cos(rise), sin(turn) * cos(rise)); Object.assign(b, {vx: x * speed, vv: v * speed, vy: sin(rise) * speed, hit: true, swing: 0, bounces: 0, rolls: false, land: null, met: '', t: 0, spin: 0}); b.y = max(b.y, this.ground(b.x, b.v, b.y) + .12);
    pl.made = 0; pl.legging = false; pl.called_ = pl.soloSaid = false; if (pl.sides) pl.sides[pl.side].balls++; if (me) pl.faced++; pl.last = {e, q, edge, big: s.high, turn: turn / RAD, rise: rise / RAD, speed, held: false}; pl.state = 'live'; pl.t = 0; pl.far = undefined; pl.leg = 0; pl.big = false; pl.balls++; pl.n++; pl.flash = .4; pl.kick = me ? edge ? .35 : .55 + .6 * q * s.power : 0; pl.hitStop = Haunt.calm || edge || !me ? 0 : .05 + .08 * q * s.power; if (me) { this.buzz(edge ? 8 : q === 1 ? [26, 20, 14] : 16); if (!edge && !block) { pl.spark = {t: 0, q, x: b.x, y: b.y, v: b.v}; this.dust(b.x, b.v, 3, .6); } } if (s.big) this.ring(q === 1 ? 'perfect' : edge ? 'miss' : 'good'); if (q === 1 && me && s.power > .6) pl.perfFxVal = 1;
    this.sound(edge ? 'edge' : 'bat', q * (.5 + .5 * s.power), b); this.plan(b); return true;
  },
  down: new Set(),
  /** Where it will come down, for those who run. */
  plan(b) { const q = {...b}; let t = 0; while (!q.bounces && t < 6) { this.step(q, 1 / 60, true); t += 1 / 60; } b.to = [q.x, q.v, t]; },
  /** The three stumps: hit or not. */
  wicket(b, was) {
    const [a, z] = this.in(b.x, b.v); if (!((was - this.STUMPS + .05) * (a - this.STUMPS + .05) < 0) || a < was) return false; const h = b.y - this.ground(b.x, b.v, b.y); if (abs(z) > .15 + this.R || h > .76) return false; b.vx *= .3; b.vv = b.vv * .3 + (random() - .5) * 2; this.stand(false, z); this.sound('stumps', 1, b); return true;
  },
  /** The stumps stand, or lie as they fell. The real ones go under the ground so long. */
  stand(up, z = 0) { const o = this.sticks ||= Own.L.objects.find(o => o.m === 'stumps' && hypot(o.x - this.out(this.STUMPS, 0)[0], o.v - this.out(this.STUMPS, 0)[1]) < 1); this.fell = up ? null : {t: 0, z}; if (!o) return; const y = up ? this.sticksY ?? 0 : -6; if (up && this.sticksY === undefined) return; if (!up) this.sticksY ??= o.y || 0; if ((o.y || 0) !== y) { o.y = y; Own.scene?.touch(o); } },
  /** Did it cross the edge of the ground on this step? [which edge, how high over the ground]. */
  edge(x0, v0, x1, v1) { for (const [k, l] of this.EDGES) for (let i = 1; i < l.length; i++) { const [ax, av] = l[i - 1], [bx, bv] = l[i], dx = x1 - x0, dv = v1 - v0, ex = bx - ax, ev = bv - av, d = dx * ev - dv * ex; if (abs(d) < 1e-9) continue; const t = ((ax - x0) * ev - (av - v0) * ex) / d, u = ((ax - x0) * dv - (av - v0) * dx) / d; if (t >= 0 && t <= 1 && u >= 0 && u <= 1) return k; } return ''; },
  /** The house rules. */
  judge(b, x0, v0) {
    const pl = this.play; if (b.said) { if (b.said === 'over drain' && b.bounces) this.call(ditchAt(Own.L, b.x, b.v) < -.02 ? 'drain4' : 'drainOut'); return; } const k = this.edge(x0, v0, b.x, b.v); if (!k) return; const h = b.y - this.ground(b.x, b.v, b.y), air = !b.bounces;
    if (!b.hit) { b.said = 'byes'; return; } if (k === 'six') { this.call(air ? 'six' : 'four'); return; } if (k === 'kerb') { this.call(!air ? 'kerb2' : h < .5 ? 'kerb4' : 'kerbOut'); return; } if (k === 'corner') { this.call('back', 2); return; } if (k === 'behind') { this.call('back', 4); return; }
    if (!air) this.call(pl.last.turn > 90 ? 'back' : 'drain2', pl.last.turn > 90 ? 4 : 2); else b.said = 'over drain';
  },
  RUNS: {six: 6, four: 4, drain4: 4, drain2: 2, kerb4: 4, kerb2: 2, one: 1, two: 2, three: 3, wide: 1}, OUT: new Set(['drainOut', 'kerbOut', 'bowled', 'caught', 'caughtMe', 'runout']),
  /** It is decided. */
  call(k, n = this.RUNS[k] || 0) {
    const pl = this.play, b = pl.ball, S = pl.sides?.[pl.side], M = this.ME; if (b.done || !pl.amb && this.close_(k)) return; b.done = true; b.said = k; let out = this.OUT.has(k), say = k; if (out) { pl.outMan ||= pl.bat; if (S && pl.outMan === M && pl.faced <= 1) { out = false; pl.outMan = null; say = 'trial'; n = 0; } /* the very first ball doesn't count */ } pl.call = k; pl.runs += n; pl.all += n; if (S) S.runs += n; if (out) { pl.outs++; if (S) S.outs++; }
    const me = pl.bat === M, team = !pl.amb && pl.side === 0; if (k === 'six' && (me || pl.amb)) pl.perfFxVal = 1; if (pl.ruled) { /* they have said enough */ } else if (!pl.amb && !me && pl.p !== M && ['one', 'two', 'dot', 'kerb2', 'drain2', 'back'].includes(k) ? random() < .35 : k === 'dot' || k === 'one' ? random() < .5 : true) this.tell(!pl.amb && !me && Talk.cricket.theirs[k] && say === k ? 'theirs_' + k : say, k === 'six' || out ? .15 : .35);
    if (S && (n || out) && Folk.lines.length < 3 && (pl.second || random() < .45)) { const won = pl.second && S.runs >= this.target; if (!won) this.tell(pl.second && this.left > 0 ? 'need' : 'score', .1); } if (team && me && n >= 4) for (const q of pl.sides[0].men) if (!q.me && q !== pl.run) q.cheer = 1.5; pl.deadIn = k === 'six' ? 3 : k === 'one' || k === 'two' || k === 'dot' ? .45 : out ? 2.2 : 1.8;
  },

  // ---- Those who bowl and fetch ----
  /** One step towards a place, round whatever stands in the way. Returns whether they are there. */
  run(p, x, v, pace, dt, near = .25) {
    const d = hypot(x - p.x, v - p.v); if (d < near) { p.go += (0 - p.go) * min(1, dt * 10); p.held_ = null; return true; } const z = p.held_; if (!z || hypot(z.x - x, z.v - v) > 2 || d < z.d - .15) p.held_ = {x, v, d, t: 0, free: z?.free > 0 ? z.free : 0}; else if ((z.t += dt) > 1.3) { z.t = 0; z.free = .9; } const free = p.held_.free > 0; if (free) p.held_.free -= dt; /* whoever gets no nearer for a while steps past what is in the way: nobody may get stuck */ const to = atan2(x - p.x, v - p.v), now = Folk.t, off = abs(ang(to - p.h)); if (now - (p.ranT ?? -9) > .12) p.sp = 0; p.ranT = now; /* nobody starts or stops at once, and who walks turns first */ const want = min(pace, near > .06 ? .3 + sqrt(6 * max(.01, d - near * .7)) : pace) * (pace < 2 && !p.me && d > .8 ? cl(1.15 * cos(min(off, 1.5)), .12, 1) : 1); p.sp += cl(want - p.sp, -9 * dt, (pace < 2 ? 2.4 : 5.2) * dt); const fast = max(.05, p.sp), stride = .52 + .185 * fast, s = min(d, fast * dt), rate = pace < 2 ? 3.4 : 7; for (const turn of [0, .5, -.5, 1.1, -1.1, 1.7, -1.7]) { const h = to + turn, nx = p.x + sin(h) * s, nv = p.v + cos(h) * s; if (!free && Own.place.hit(p.x + sin(h) * (s + .25), p.v + cos(h) * (s + .25), .2, p.y)) continue; p.x = nx; p.v = nv; p.h = ang(p.h + cl(ang(h - p.h) * 6, -rate, rate) * dt); break; }
    p.y += (this.ground(p.x, p.v, p.y + .2) - p.y) * min(1, dt * 12); p.gait += p.me ? s : s * .72 / stride; p.go += (min(1.5, stride / .68) * cl(fast / .5) - p.go) * min(1, dt * 7); return false;
  },
  look(p, x, v, dt) { p.h = ang(p.h + cl(ang(atan2(x - p.x, v - p.v) - p.h) * 5, -4, 4) * dt); },
  /** Where a hand is, given beside, above and before the body (as Photos.figure has it). */
  at(p, [a, b, f], lean = 0) { const t = .95 + .10 * (p.look?.tall ?? .5), s = sin(p.h), c = cos(p.h); f += lean * b; return [p.x + a * c + f * s, p.y + b * t, p.v - a * s + f * c]; },
  /** The bowling arm, 0 behind and below, 1 where the ball leaves the hand. */
  arm(u, kind) { const q = (235 - 160 * u) * RAD; if (kind === 'dhil') { const z = (-70 + 105 * u) * RAD; return [.22, 1.38 - .58 * cos(z), .58 * sin(z)]; } /* Physics sir's "dhil ball": from below, the arm isn't turned over */ if (kind !== 'odd') return [.20 - .04 * sin(q), 1.40 + .60 * sin(q), .60 * cos(q)]; /* Pintu's: all the way round, but it waits half way and goes out to the side, like opening an umbrella */ const z = u + .075 * sin(u * 2 * PI), e = (235 - 160 * z) * RAD, side = sin(cl(z) * PI); return [.20 + .30 * side * (1 - .5 * z), 1.40 + (.60 - .13 * side) * sin(e), .60 * cos(e)]; },
  /** The one who bats, seen from outside: hands, and the bat from them. Side on to whoever bowls. */
  batter(pl) {
    const s = pl.swing, up = cl((pl.state === 'runup' ? pl.t * 2 : pl.state === 'air' ? 1 : 0)); let a = mix(-.10, -1.9, sm(up)), g = mix(.84, 1.02, sm(up)); if (s) { const t = s.t; a = t < .10 ? mix(-1.9, .1, t / .10) : t < .30 ? mix(.1, 2.5, sm((t - .10) / .20)) : mix(2.5, -.10, sm(cl((t - .45) / .43))); g = t < .10 ? mix(1.02, .86, t / .10) : t < .30 ? mix(.86, 1.34, sm((t - .10) / .20)) : mix(1.34, .84, sm(cl((t - .45) / .43))); }
    return {a, g, c: -.10 - .20 * sin(a) * .5}; // the angle of the bat (0 hangs down, + towards the bowler), how high the hands are, how far to the side
  },
  how(p) {
    const pl = this.cur; if (!pl) return null; if (p === pl.bat || p === pl.run) { if (p.go > .25) return {arms: s => [[s * .20, 1.0 + .1 * sin(p.gait * 4 + s), .22], [s * .25, 1.16, -.04]]}; if (p === pl.run) return {lean: .05}; const q = this.batter(pl); return {lean: pl.state === 'runup' || pl.state === 'air' ? .24 : .10, drop: pl.state === 'runup' || pl.state === 'air' ? .13 : .03, face: -.9, arms: s => [[q.c + s * .03, q.g + s * .05, .34], [s * .24 + q.c * .4, max(1.02, q.g * .5 + .62), .14]]}; }
    if (p === pl.p) {
      if (pl.arm !== undefined) { const u = pl.arm, h = this.arm(u, pl.can.arm), q = (80 - 150 * cl(u)) * RAD; return {lean: .02 + .24 * cl(u), face: -.35 * sin(cl(u) * PI), arms: s => s > 0 ? [h, [mix(.21, h[0], .5), mix(1.40, h[1], .48), h[2] * .48]] : [[-.22, 1.36 + .5 * sin(q), .5 * cos(q)], [-.24, 1.36 + .24 * sin(q), .26 * cos(q)]]}; }
      if (pl.held && (pl.state === 'ready' || pl.state === 'wait')) return {arms: s => [[s * .06, 1.12, .30], [s * .25, 1.06, .10]]}; return null; }
    if (p.cheer > 0) return {arms: s => [[s * .30, 1.86 + .06 * sin(p.cheer * 14 + s), .10], [s * .34, 1.58, .04]]}; if (p.catch > 0) return {arms: s => [[s * .09, p.catch > .2 ? 1.35 : 1.15, .36], [s * .24, 1.14, .18]]}; if (p.throw > 0) { const u = 1 - p.throw / .4, h = this.arm(.2 + .9 * u, 'plain'); return {lean: .15, arms: s => s > 0 ? [h, [.24, mix(1.4, h[1], .5), h[2] * .5]] : null}; } if (p.pick > 0) return {lean: .62, drop: .30, arms: s => s > 0 ? [[.10, .46, .62], [.22, .98, .28]] : [[-.17, .84, .30], [-.25, 1.10, .10]]}; if (p.seek > 0) { /* parting the leaves, one hand after the other */ const t = Folk.t * 3.1 + (p.x % 3), a = sin(t), c = sin(t * .43); return {lean: .48, drop: .26, face: .35 * c, nod: .25, arms: s => [[s * (.15 + .12 * a * s) + .08 * c, .74 + .10 * max(0, a * s), .46 + .05 * a * s], [s * .28, 1.06, .20]]}; }
    if (p.go < .2 && (pl.state === 'runup' || pl.state === 'air') && (p === pl.keep || this.near(p, [14, 0]) < 11)) return {lean: p === pl.keep ? .30 : .20, drop: p === pl.keep ? .32 : .09, arms: s => [[s * .13, .90, .34], [s * .26, 1.06, .12]]}; if (p.sp > 2.1 && p.go > .9) { /* running: elbows bent, the arms against the legs */ const g = sin(p.gait * PI / .72); return {lean: .09 + .012 * p.sp, arms: s => [[s * (.17 - .05 * max(0, -g * s)), 1.16 - .12 * g * s, .16 - .24 * g * s], [s * .28, 1.10, -.10 - .16 * g * s]]}; }
    if (p.go < .15) { /* standing about: each in their own way, and not for ever */ const n = p.id ? +p.id.slice(2) : 5, k = floor((Folk.t + n * 7.3) / (11 + n)) * 7 + n * 3; if (k % 5 === 0) return {arms: s => [[s * .20, 1.0, .07], [s * .39, 1.17, -.05]]}; if (k % 5 === 2) return {arms: s => [[-s * .10, 1.19 + .03 * s, .21], [s * .27, 1.12, .10]]}; if (k % 5 === 3) return {arms: s => [[s * .04, .98, -.17], [s * .27, 1.13, -.08]]}; } return null;
  },
  /** How somebody is drawn now. Bending is done in the hips and the knees (lean in Photos.figure tips the whole body over like a board), and it comes and goes softly. */
  shape(p) {
    const h = this.how(p) || {}, now = Folk.t, k = min(1, max(0, now - (p.bendT ?? now)) * 9); p.bendT = now; const still = p.go < .25; p.bendL = mix(p.bendL || 0, still ? h.lean || 0 : 0, k); p.bendD = mix(p.bendD || 0, still ? h.drop || 0 : 0, k); const L = p.bendL, D = p.bendD, o = {h: p.h, gait: p.gait, go: p.go, ...h, at_: [p.x, p.y, p.v]}; if (!still) { if (p.sp > 2.1) o.at_[1] += .05 * cl(p.sp / 4.5) * abs(cos(p.gait * PI / .72)); return p === this.cur?.p ? o : {...o, lean: min(h.lean || 0, .16)}; } if (L < .02 && D < .02) return {...o, lean: 0};
    const s = .95 + .10 * (p.look?.tall ?? .5), half = (.85 - D) / 2, kf = sqrt(max(0, .425 * .425 - half * half)), g = (a, b, f) => [a, b + D, f - L * (b + D) + L * .86]; return {...o, lean: L, at_: [p.x - sin(p.h) * L * .86, p.y - D * s, p.v - cos(p.h) * L * .86], legs: q => [g(q * (.11 + .10 * D), .07 + half, kf), g(q * .11, .07, 0), g(q * .125, .04, .17)]};
  },
  /** What they do with their hands for a moment, running out. */
  fades(pl, T) { for (const q of pl.npcs) for (const k of ['catch', 'throw', 'pick', 'slip', 'cheer', 'hold_', 'seek']) q[k] = max(0, (q[k] || 0) - T); if (!pl.amb) for (const k of ['throw', 'pick']) this.ME[k] = max(0, (this.ME[k] || 0) - T); },
  // ---- A ball that is gone ----
  /** It rolls on by itself, also when everybody has stopped looking. */
  roll(b, T) { if (b.khai && !b.khai.got) return; let left = T; while (left > 1e-6 && !(b.rolls && hypot(b.vx, b.vv) < .02)) { const dt = min(left, 1 / 240); left -= dt; b.t += dt; this.step(b, dt); } this.leaves(b); },
  /** Into the khai: the leaves keep it. [spot]: where it lies, right at the front, for nobody gets farther in; [stand]: from where one looks for it. */
  leaves(b) {
    if (b.khai || !inWild(Own.L, b.x, b.v) || b.y - this.ground(b.x, b.v, b.y) > 2.4) return; const [mx, mv] = this.out(9, 2), l = hypot(mx - b.x, mv - b.v) || 1, ux = (mx - b.x) / l, uv = (mv - b.v) / l; let D = 0; while (D < l && inWild(Own.L, b.x + ux * D, b.v + uv * D)) D += .25; const best = [b.x + ux * D, b.v + uv * D]; /* where it went in, seen from the pitch */ let o = .6; while (o < 5 && Own.place.hit(best[0] + ux * o, best[1] + uv * o, .3, this.ground(best[0] + ux * o, best[1] + uv * o))) o += .3;
    b.khai = {way: [ux, uv], stand: [best[0] + ux * o, best[1] + uv * o], spot: [best[0] + ux * (o - 1.1), best[1] + uv * (o - 1.1)], n: 0}; b.vx = b.vy = b.vv = 0; this.sound('leaves', 1, b); this.puff(b.x, b.v, b.y);
  },
  /** How far to the front of the khai. */
  edgeOf(x, v) { let D = 1e9; for (const a of Own.L.areas) if (a.wild && !a.f) for (const K of a.wild.front) for (let i = 1; i < K.length; i++) { const [p, q] = [K[i - 1], K[i]], dx = q[0] - p[0], dv = q[1] - p[1], t = cl(((x - p[0]) * dx + (v - p[1]) * dv) / (dx * dx + dv * dv || 1)); D = min(D, hypot(x - p[0] - dx * t, v - p[1] - dv * t)); } return D; },
  /** Dust from the dry earth: soft, rising and thinning out, drawn like the smoke of the bonfire and the coffee (Coffee.drawWisps). */
  dust(x, v, n = 3, big = .6, y) { const pl = this.cur; if (!pl) return; const g = y ?? this.ground(x, v); for (let i = 0; i < n; i++) { const a = random() * 6.3; pl.dust.push({x: x + .10 * sin(a), v: v + .10 * cos(a), y: g + .05, dx: .25 * sin(a), dv: .25 * cos(a), s: big * (.5 + .5 * random()), t: 0, long: .7 + .7 * random(), seed: random() * 20}); } if (pl.dust.length > 40) pl.dust.splice(0, pl.dust.length - 40); },
  puff(x, v, y, n = 5) { const pl = this.cur; for (let i = 0; pl && i < n; i++) pl.dust.push({x: x + .3 * (random() - .5), v: v + .3 * (random() - .5), y: y + .15 * random(), a: random() * 6.3, s: .4 + .5 * random(), t: 0, long: .5 + .5 * random(), leaf: true}); },
  /** It lies somewhere outside. They wait for it, or go on with the old one while one of them looks. */
  missing(T, w, pl) {
    const b = pl.ball, [a, z] = this.in(b.x, b.v), far = !!b.khai || z > 9.6 || z < -16.8 || a < -21 || a > 30, m = b.miss ||= {t: 0, look: 0}; m.t += T; const q = pl.who; if (!q || q.me) return;
    if (far && !m.said && m.t > .6) { m.said = true; if (pl.spare && random() < .5) { this.tell('spareFar'); this.other(pl, q, b); return; } this.tell('gone'); m.talk = random() < .7; } if (m.talk && m.t > 4 && !b.khai?.at && !Folk.lines.length) { m.talk = false; this.tell('ground'); }
    const got = k => { b.back = true; pl.with = q; q.pick = .35; if (k) this.tell(k); }; if (b.khai) { if (b.khai.at) m.look += T; if (m.look > .8 && !m.search) { m.search = true; this.tell('searching'); } if (m.look > 3.5 && !Folk.lines.length || m.t > 18) { if (pl.amb && m.look < 7) return; if (pl.amb || this.role !== 'bat' || m.t > 18 || random() < (pl.hunts ? .7 : .4)) got('foundSelf'); else { pl.state = 'hunt'; pl.t = 0; pl.keys = 'hunt'; pl.hunts++; pl.poke = 0; this.tell('khai'); } } }
    else if (m.t > (far ? 9 : 7)) { if (pl.spare) { this.tell('spare'); this.other(pl, q, b); } else got(); }
  },
  /** The old one out of Pintu's pocket; the good one is looked for meanwhile. */
  other(pl, q, b) { if (q === pl.p) { const l = pl.cast.filter(z => !z.me && z !== pl.keep && z !== pl.p); q = l.sort((m, n) => hypot(m.x - b.x, m.v - b.v) - hypot(n.x - b.x, n.v - b.v))[0] || q; } /* not the one who has to bowl */ pl.errand = {q, b, t: 0}; pl.spare = false; pl.is = 'old'; pl.held = true; pl.ball = null; pl.who = pl.with = null; },
  errand(T, pl) {
    const e = pl.errand, {q, b} = e; e.t += T; if (q === pl.p || q === pl.bat || q === pl.run) { /* they are needed now */ pl.errand = null; pl.good = true; return; } if (!e.has) { this.roll(b, T); const there = this.run(q, ...(b.khai ? b.khai.stand : [b.x, b.v]), 3, T, .5); if (there) { e.look = (e.look || 0) + T; if (b.khai) { this.look(q, ...b.khai.spot, T); q.seek = .3; } } if (e.look > (b.khai ? 13 : .4) || e.t > 40) { e.has = true; q.pick = .35; } return; }
    if (this.run(q, ...this.out(...q.home_), 1.7, T) || e.t > 75) { pl.errand = null; pl.good = true; }
  },
  /** Nobody finds it by hand: whoever bats goes along and pushes the leaves aside with the bat. Being anywhere near is enough; whoever stays away gets it found all the same. */
  _hunt(T, w, pl) {
    const b = pl.ball, K = b.khai, q = pl.who, p = pl.p; if (K.cut) return; if (hypot(w.x - K.spot[0], w.v - K.spot[1]) > 75) { this.handOver(); return; } if (this.drift(p, p.home_, T)) this.look(p, w.x, w.v, T); for (const c of pl.cast) if (c !== q && c !== pl.errand?.q && !c.me && this.drift(c, c.home_, T)) this.look(c, ...K.spot, T);
    const [ux, uv] = K.way; if (this.run(q, K.stand[0] - uv * 2.3 + ux * .3, K.stand[1] + ux * 2.3 + uv * .3, 1.5, T, .4)) { this.look(q, ...K.spot, T); if (!K.got) q.seek = .3; }
    if (K.got) { this.roll(b, T); if ((K.got += T) > 2.3) this.goOn(w, pl); return; }
    if (pl.poke > 0) { const was = pl.poke; pl.poke = max(0, was - T); if (was > .34 && pl.poke <= .34) { const x = w.x + sin(w.h) * 1.35, v = w.v + cos(w.h) * 1.35, y = this.ground(x, v), d = hypot(x - K.spot[0], v - K.spot[1]), in_ = inWild(Own.L, x, v) || this.edgeOf(x, v) < 1.4; this.sound(in_ ? 'leaves' : 'swish', .8, {x, v}); if (in_) this.puff(x, v, y + .25); if (d < 6) K.n++; if (d < 1.4 && K.n >= 3 || K.n >= 6) { this.pop(b, 'found'); return; } if (K.n >= 2 && !K.wrong && random() < .6) { K.wrong = true; this.tell('notOurs'); } } }
    if (pl.t > 50 || pl.t > 15 && hypot(...this.in(w.x, w.v).map((z, i) => z - this.STAND[i])) < 5) this.pop(b, 'foundAfter');
  },
  pop(b, k) { const K = b.khai, [x, v] = K.spot; K.got = .01; Object.assign(b, {x, v, y: this.ground(x, v) + .3, vx: K.way[0] * 1.7, vv: K.way[1] * 1.7, vy: 3.1, rolls: false, bounces: 1, trail: null}); this.sound('leaves', .6, b); this.tell(k); },
  /** Back to the line: a short dark if they have walked. */
  goOn(w, pl) {
    const go = () => { if (this.play !== pl) return; for (const q of pl.npcs) if (q !== pl.errand?.q) { const [x, v] = this.out(...(q === pl.run ? this.OTHER : q.home_)); Object.assign(q, {x, v, y: this.ground(x, v), pick: 0, go: 0}); } const [x, v] = this.out(...this.STAND); Object.assign(w, {x, v, y: this.ground(x, v), h: this.facing, path: null}); pl.ball = null; pl.who = pl.with = null; pl.held = true; pl.state = 'wait'; pl.t = 0; pl.keys = undefined; pl.poke = 0; };
    if (hypot(...this.in(w.x, w.v).map((z, i) => z - this.STAND[i])) < 2.5) go(); else { pl.ball.khai.cut = true; Hostel.cut(go, .45); }
  },

  // ---- One ball after the other ----
  tick(dt, w) {
    if (this.fell) this.fell.t += dt; if (this.cast) for (const q of this.cast) if (q.leaving) { const [x, v] = this.out(...this.GATE); if (this.run(q, x, v, this.stroll(q), dt, .6) || hypot(q.x - w.x, q.v - w.v) > 60) { q.off = true; q.leaving = false; } } const pl = this.play; if (!pl) { this.gameTick(dt, w); return; }
    if (!this.here || Haunt.frozen || Folk.drag || w.f) { this.endMatch('closed'); return; } if (this.wet) { this.tell('rain'); this.endMatch('rain'); return; } const M = this.ME, r = this.role, b = pl.ball;
    if (pl.hitStop > 0) { pl.hitStop -= dt; pl.kick = max(0, pl.kick - dt * 1.2); return; } const air = pl.state === 'air', bat = r === 'bat', near = bat && air && pl.big && this.eta() < this.SWING + .42, c = pl.cat && !pl.cat.done ? pl.cat : null, slow = near ? .24 : c ? c.hard || c.throw ? .42 : .62 : SportDive.slowT > 0 ? .45 : pl.focusT > 0 ? .38 : 1; pl.slowFxVal += ((slow < .7 ? 1 : 0) - pl.slowFxVal) * min(1, dt * (slow < 1 ? 12 : 6.5)); pl.perfFxVal = max(0, pl.perfFxVal - dt * 2.4); pl.kick = max(0, pl.kick - dt * 3.1); pl.whiff = max(0, pl.whiff - dt); pl.tapT = max(0, pl.tapT - dt); SportDive.tick(dt); if (pl.flash > 0 && (pl.flash -= dt) <= 0) this.ring(null);
    if (pl.focusT > 0) { if ((pl.focusT -= dt) <= 0) { pl.focusT = 0; pl.focusCd = pl.focusCdMax; Badminton.soundFocus(false); document.body.classList.remove('badminton-focus'); } } else pl.focusCd = max(0, pl.focusCd - dt); if (pl.charging) pl.charge = min(1, pl.charge + dt * slow / .55); this.hud();
    const go = this.down.has('w') || this.down.has('arrowup'); if (go && !pl.go_ && pl.state === 'live' && (bat || r === 'run')) this.calls(pl); pl.go_ = go; if (pl.spark && (pl.spark.t += dt) > .22) pl.spark = null;
    const T = dt * slow; pl.clock += T; pl.t += T; if (pl.swing) { pl.swing.t += T; if (pl.swing.t > this.LONG) { if (!pl.swing.done && !pl.swing.air) pl.whiff = .1; pl.swing = null; } } for (const d of pl.dust) { d.t += T; } pl.dust = pl.dust.filter(d => d.t < d.long); this.fades(pl, T); this[`_${pl.state}`](T, w, pl); if (this.play !== pl) return;
    { const up = bat && (pl.state === 'runup' && pl.t > .25 || pl.state === 'air') ? 1 : 0; pl.lift = cl((pl.lift || 0) + (up ? T * 2.4 : -T * 3)); if (pl.leave) pl.leave += T; /* knees bent for the ball; up again once it is hit */ pl.low = cl((pl.low || 0) + (bat && !['live', 'hunt', 'line'].includes(pl.state) ? dt * 1.4 : -dt * 2.2)); }
    if (pl.bat && !['line', 'turn', 'hunt', 'claim'].includes(pl.state)) { this.between(T, pl); this.legs(T, pl); if (this.play !== pl) return; if (pl.ball || pl.state !== 'after') { if (pl.ball || ['wait', 'ready', 'runup'].includes(pl.state)) this.field(T, w); } this.lead(T, w, pl); } else if (!['line', 'turn', 'hunt', 'claim'].includes(pl.state)) this.lead(T, w, pl);
    if (pl.errand) this.errand(T, pl); this.trace(pl, T); pl.keys = this.keyList; pl.remind = pl.state === 'ready' && r === 'bowl' && pl.t > 4; if (M.sign && (M.sign.t += dt) > 1.6) M.sign = null; if (pl.nod) pl.nod = pl.state === 'line' ? pl.nod : max(0, pl.nod - dt * 1.6);
  },
  /** They may walk about round the line, also down the pitch to the ball; leaving is B. */
  stay(w) { const [a, b] = this.in(w.x, w.v), A = cl(a, 10.6, 15.0), B = cl(b, -1.7, 1.1); if (abs(A - a) + abs(B - b) > 1e-4) [w.x, w.v] = this.out(A, B); },
  /** Before the first ball: the bat laid down from the stumps to measure, then its toe scrapes the line into the dry earth. Nobody says anything about it. A press makes it quicker. */
  _line(T, w, pl) {
    const [x, v] = this.out(13.25, .05), q = min(1, 5 * T), d = hypot(w.x - x, w.v - v); if (d > 1.2) this.run(this.ME, x, v, 1.9, T, .2); else { w.x += (x - w.x) * q; w.v += (v - w.v) * q; } for (const z of pl.npcs) { const home = z === pl.p ? this.mark(z) : z === pl.run ? this.OTHER : z.home_; if (this.drift(z, home, T)) this.gaze(z, T); } w.h = ang(w.h + ang(atan2(...this.way(1, 0)) - w.h) * q); w.path = null; if (d > 1.2) return; this.nods(-.04, q); pl.nod = min(1, pl.nod + T * 2.2); if (pl.laid < 1) { const was = pl.laid; pl.laid = min(1, pl.laid + T / 1.5); if (was < .42 && pl.laid >= .42) this.sound('tap'); return; }
    const was = pl.drawn; pl.drawn = min(1, pl.drawn + T / 1.15); if (floor(was * 14) !== floor(pl.drawn * 14)) { const [x, v] = this.out(this.LINE, this.toe(pl.drawn)); this.dust(x, v, 1, .45); this.sound('scrape'); } if (pl.drawn >= 1) { pl.state = 'turn'; pl.t = 0; pl.drawnOnce = true; pl.carry = false; }
  },
  toe: u => mix(-.80, .82, sm(u)),
  /** Round to the bowler and into place. */
  _turn(T, w, pl) { const k = sm(cl(pl.t / 1.1)), [x, v] = this.out(mix(13.25, this.STAND[0], k), mix(.05, this.STAND[1], k)); w.x = x; w.v = v; for (const q of pl.npcs) { const home = q === pl.p ? this.mark(q) : q === pl.run ? this.OTHER : q.home_; if (this.drift(q, home, T)) this.gaze(q, T); } if (pl.t < 1.15) { const h = ang(this.facing - w.h); w.h = ang(w.h + cl(h, -4.2 * T, 4.2 * T)); return; } pl.state = 'wait'; pl.t = 0; pl.held = true; pl.first = true; },
  /** He goes back to his mark; the ball comes back to him or he takes another one out of his pocket. */
  _wait(T, w, pl) {
    const p = pl.p, b = pl.ball, M = this.ME, amb = pl.amb; if (pl.t < .3 && this.fell === null) this.stand(true); if (pl.carry && !amb) pl.carry = false; if (amb && pl.held && pl.t > .5 && !pl.paused) { pl.paused = true; if (pl.ballOut) { pl.ballOut = false; this.next(pl); pl.bat.end = 0; pl.run.end = 1; } if (this.pause(pl)) return; if (p !== pl.p) return; }
    if (pl.first && !amb && pl.t < 9 && pl.cast.some(q => !q.me && q !== pl.errand?.q && this.near(q, q.home_) > 5)) return void (p.me || this.drift(p, this.mark(p), T, true));
    const there = (p.me ? this.near(p, this.MARK) < .7 : this.run(p, ...this.out(...this.mark(p)), this.near(p, this.mark(p)) > 11 ? 2.6 : 1.75, T)) && [[pl.bat, pl.bat.me ? this.STAND : this.STRIKE], [pl.run, pl.run.me ? [this.ENDS[1] - .2, -1.9] : this.OTHER]].every(([q, at]) => this.near(q, at) < (q.me ? q === pl.bat ? 4 : 1.3 : .6)) && (!pl.sent || (this.role === 'ump' ? pl.t > 16 : this.role !== 'field' || this.near(w, M.home_) < 3 || pl.t > 7));
    if (!pl.held) {
      if (!b) pl.held = true; else if (!b.back) { this.roll(b, T); this.missing(T, w, pl); if (pl.state !== 'wait' || pl.held) return; } else if (pl.with && !b.toss) { const q = pl.with; if (q === p) { pl.held = true; pl.ball = null; pl.who = pl.with = null; } else if (!(q.pick > 0) && pl.t > .25) { if (!q.me && hypot(q.x - p.x, q.v - p.v) > 24 && (b.far = (b.far || 0) + T) < 9) this.run(q, p.x, p.v, 2.8, T); else { q.throw = .4; const h = this.at(q, [.2, 1.7, .2]); b.toss = {t: 0, from: h, long: cl(hypot(q.x - p.x, q.v - p.v) / 15, .4, 1.6)}; } } }
      if (b?.toss && !pl.held) { const q = b.toss, to = this.at(p, [0, 1.12, .3]), u = min(1, (q.t += T) / q.long); [b.x, b.y, b.v] = [0, 1, 2].map(i => mix(q.from[i], to[i], u)); b.y += q.long * q.long * 4.9 * u * (1 - u); if (u >= 1) { pl.held = true; pl.ball = null; pl.who = pl.with = null; this.sound('catch', .4, p); if (p.me) this.buzz(8); } } }
    if (pl.t > 34 && !pl.held) { /* whatever happened to it: the bowler has one again */ pl.held = true; pl.ball = null; pl.who = pl.with = null; } if (there && pl.held && pl.good && pl.is === 'old') { pl.good = false; pl.is = this.usual; pl.spare = true; this.tell('goodBack'); }
    if (there) { if (!p.me) this.look(p, ...this.out(14, 0), T); if (pl.held && pl.t > .8 && (amb || Folk.lines.length < 2 && !Wheel.on)) { if (Sky.now().up < -4 && !pl.dark) { pl.dark = true; this.tell('dark'); } this.stand(true); pl.paused = false; pl.state = 'ready'; pl.t = 0; pl.let_ = null; pl.goB = false; if (!p.me) { pl.B = this.choose(pl); pl.B.line = this.spot(pl.B); } pl.wait = .35 + .5 * random(); if (pl.first) { pl.first = false; pl.wait = 1; } } }
  },
  /** Where they start from: who bowls fast goes back farther. */
  mark(p) { const k = p.can || this.PINTU; return p.me || k.fast || k.pace > 20 ? this.MARK : this.MARK_; },
  MARK_: [-7.8, .75],
  _ready(T, w, pl) { if (pl.p.me) { this.aims(pl, w); if (!pl.goB && pl.t < 15) return; /* nobody waits for ever */ pl.goB = false; } else { this.look(pl.p, ...this.out(14, 0), T); pl.p.go *= .8; if (pl.t < pl.wait) return; } pl.state = 'runup'; pl.t = 0; pl.arm = undefined; pl.from = 1; },
  _runup(T, w, pl) {
    const p = pl.p, me = p.me; if (me) { this.aims(pl, w); const was = this.in(p.x, p.v)[0]; this.run(p, ...this.out(-2.2, .55), 4.7, T, .05); const [a] = this.in(p.x, p.v), left = (-3.55 - a) / 4.7; pl.stride = (pl.stride || 0) + (a - was); if (!pl.let_) { if (left < 1) this.ring('run', cl(.64 * (1 - left))); if (left < -.24) { pl.let_ = {e: .3, q: .3}; pl.arm = 0; this.ring('miss'); pl.flash = .35; this.tell('foot'); } } else { pl.arm += T / .30; if (pl.arm >= 1 && a > -4.4) { pl.B = this.myBall(pl); pl.B.line = this.spot(pl.B); this.leaves_(pl, [w.x + sin(w.h) * .35, w.y + 1.95, w.v + cos(w.h) * .35]); this.buzz(10); } } return; }
    const [a] = this.in(p.x, p.v), pace = pl.B.walk ? 2.6 : pl.B.trick ? 4.6 : 3.4 + pl.B.pace * .085; if (pl.arm === undefined) { this.run(p, ...this.out(-2.6, .55), pace, T, .05); if (a > -4.6 - (pl.B.walk ? -.4 : .2)) pl.arm = 0; } else { this.run(p, ...this.out(-2.4, .5), pace * .6, T, .05); const was = pl.arm; pl.arm += T / (pl.B.trick ? .46 : pl.B.walk ? .40 : .32); if (was < 1 && pl.arm >= 1) this.leaves_(pl, this.at(p, this.arm(1, pl.can.arm), pl.can.arm === 'dhil' ? .1 : .26)); }
  },
  /** Out of the hand. */
  leaves_(pl, from) { pl.ball = this.aim(from, [this.LINE - .4 - pl.B.len, pl.B.line], pl.B); pl.ball.t = 0; pl.held = false; pl.state = 'air'; pl.t = 0; pl.missE = undefined; pl.who = pl.with = null; this.sound('throw', 1, pl.p); },
  _air(T, w, pl) {
    const b = pl.ball, p = pl.p; if (pl.arm !== undefined && (pl.arm += T / .34) > 1.9) pl.arm = undefined; if (!p.me) this.run(p, ...this.out(-1.9, 1.3), 1.7, T); else if (pl.arm === undefined) this.run(p, ...this.out(-2.2, 1.1), 1.6, T, .3); let left = T; const eta = this.eta(); if (pl.big && pl.bat.me) { const u = .64 - (eta - this.SWING) / .42 * .64; if (u > 0) this.ring('run', cl(u)); else this.ring(null); } if (!pl.bat.me) { if (!b.plan && eta < .36) this.plays(pl); if (b.plan && !pl.swing && pl.clock + this.SWING >= b.plan.at) pl.swing = {t: 0, at: pl.clock + this.SWING, power: b.plan.power, auto: b.plan.auto, shot: 'drive'}; } else if (pl.faced < 4) SportKeys.light(' ', eta > .02 && eta < this.SWING + .13);
    while (left > 1e-6) { const dt = min(left, 1 / 240), [was] = this.in(b.x, b.v); left -= dt; b.t += dt; this.step(b, dt); const [a] = this.in(b.x, b.v), f = this.front;
      if (was < f && a >= f) { b.tc = pl.clock - left; if (pl.swing && !pl.swing.done && !pl.swing.air) { const e = pl.swing.at - b.tc; if (abs(e) < this.WIDE[2] * this.easy && this.hit(w, e)) return; pl.missE = e; } }
      if (this.wicket(b, was)) { this.gone(pl); if (pl.bat.me) { pl.kick = .7; this.buzz([30, 40, 50]); } this.call('bowled'); return; }
      if (a > this.STUMPS + .8) { this.gone(pl); if (!pl.amb && this.closeBehind(abs(this.in(b.x, b.v)[1]))) return; if (abs(this.in(b.x, b.v)[1]) > 1.05) { pl.n--; pl.balls--; if (pl.sides) pl.sides[pl.side].balls--; this.call('wide'); pl.deadIn = 1.4; return; } if (pl.bat.me && random() < .6) this.tell(pl.leave ? 'left' : pl.missE < -.2 ? 'early' : pl.missE > .1 ? 'late' : pl.missE !== undefined ? 'missed' : 'left'); b.done = true; pl.deadIn = .9; return; } }
  },
  /** Past the bat. */
  gone(pl) { SportKeys.light(' ', false); pl.state = 'past'; pl.t = 0; pl.n++; pl.balls++; pl.made = 0; if (pl.sides) pl.sides[pl.side].balls++; if (pl.bat.me) pl.faced++; pl.big = false; this.ring(null); },
  _past(T, w, pl) { this._live(T, w, pl); },
  _live(T, w, pl) {
    SportKeys.light(' ', false); const b = pl.ball; if (pl.arm !== undefined && (pl.arm += T / .34) > 1.9) pl.arm = undefined; if (pl.fly) this.flies(T, w, pl); else if (!b.back) { let left = T; while (left > 1e-6) { const dt = min(left, 1 / 240), x = b.x, v = b.v; left -= dt; b.t += dt; this.step(b, dt); if (pl.state === 'live') this.judge(b, x, v); if (b.met === 'bus' && !b.bus) { b.bus = true; this.tell('bus', .9); } } this.leaves(b); }
    if (b.said === 'over drain' && (b.khai || pl.t > 6)) this.call('drainOut'); if (b.done) { pl.deadIn -= T; if (pl.deadIn <= 0) this.dead(pl); } else if (pl.t > 15) { if (b.hit) this.settle(pl); else { b.done = true; pl.deadIn = .2; } }
  },
  dead(pl) {
    pl.ruled = false; pl.claim = null; pl.state = 'wait'; pl.t = 0; pl.leave = 0; pl.missE = undefined; pl.swing = null; pl.arm = undefined; pl.fly = null; if (!pl.ball?.back && pl.who?.me) pl.who = null; if (pl.sides) { this.ring(null); this.afterBall(pl); return; }
    const out = pl.outMan; pl.outMan = null; pl.legging = false; pl.solo = null; pl.made = 0; if (out) { if (out === pl.run) [pl.bat, pl.run] = [pl.run, pl.bat]; pl.ballOut = true; } else if (pl.bat.end === 1) [pl.bat, pl.run] = [pl.run, pl.bat]; pl.bat.end = 0; pl.run.end = 1; if (pl.n >= 6) { pl.n = pl.runs = pl.outs = 0; pl.over++; pl.turn = true; }
  },

  // ---- What it sounds like ----
  sound(k, f = 1, at) {
    if (typeof Night === 'undefined' || !Night.c || !Voice.on || Voice.silent || !Folk.w) return; const w = Folk.w, x = at?.x ?? w.x, v = at?.v ?? w.v; if (hypot(x - w.x, v - w.v) > 60) return; const o = Night.from(x, v, .12), N = Night;
    if (k === 'bat') { N.rush(o, 5200, 2400, .014, .42 * f, {q: .8, soft: .0005}); N.tone(o, 1240, 520, .045, .46 * f, {type: 'triangle', soft: .0005}); N.tone(o, 640, 260, .09, .36 * f, {type: 'triangle', soft: .001}); N.tone(o, 190, 70, .14, .44 * f, {type: 'sine', soft: .001}); N.rush(o, 1500, 500, .22, .05 * f, {q: .7, soft: .01, at: .05}); } else if (k === 'coin') { N.tone(o, 3150, 3050, .30, .10, {type: 'sine', soft: .001}); N.tone(o, 4720, 4600, .22, .06, {type: 'sine', soft: .001}); } else if (k === 'shout') { for (const [t, q] of [[0, 300], [.07, 380], [.13, 340]]) N.rush(o, q * 2.4, q * 3, .5, .07, {q: 2.2, soft: .08, at: t}); } else if (k === 'edge') { N.tone(o, 1500, 900, .035, .14, {type: 'triangle', soft: .001}); N.rush(o, 3000, 1800, .02, .08, {q: 2, soft: .001}); }
    else if (k === 'swish') N.rush(o, 700, 1500, .13, .05 + .06 * f, {q: 1.1, soft: .03}); else if (k === 'bounce') { N.tone(o, 210, 90, .06, .16 * f, {soft: .002}); N.rush(o, 900, 300, .05, .06 * f, {q: .8, soft: .002}); } else if (k === 'stumps') { for (const [t, q] of [[0, 760], [.045, 910], [.11, 640]]) N.tone(o, q, q * .6, .08, .26, {type: 'triangle', at: t, soft: .001}); N.rush(o, 2000, 700, .10, .12, {q: 1, soft: .001}); }
    else if (k === 'net') N.rush(o, 1500, 500, .22, .12 * f, {q: 1.2, soft: .01}); else if (k === 'knock') { N.tone(o, 330, 120, .10, .28 * f, {type: 'triangle', soft: .001}); N.rush(o, 1200, 300, .07, .12 * f, {q: .9, soft: .001}); } else if (k === 'catch') { N.tone(o, 260, 120, .05, .20 * f, {type: 'triangle', soft: .001}); N.rush(o, 1400, 500, .05, .14 * f, {q: .9, soft: .001}); }
    else if (k === 'throw') N.rush(o, 600, 1200, .10, .05, {q: 1, soft: .02}); else if (k === 'tap') { N.tone(o, 240, 110, .05, .18, {type: 'triangle', soft: .001}); N.rush(o, 800, 300, .04, .06, {q: .8, soft: .001}); } else if (k === 'leaves') { N.rush(o, 2600, 1300, .26, .13 * f, {q: .6, soft: .03}); N.rush(o, 3400, 2000, .14, .07 * f, {q: .8, soft: .02, at: .12}); } else if (k === 'scrape') N.rush(o, 1800 + 500 * random(), 900, .13, .10, {q: .7, soft: .02});
  },
  slowFx() { const p = this.play, k = Haunt.calm ? .45 : 1; return p ? [p.slowFxVal * k, p.perfFxVal * k] : [0, 0]; },
  /** The head: knees bent for the ball, down to the line before the first one; with the swing it goes down a little and over with the shoulder, and it shakes shortly when the bat meets the ball. All of it small. */
  camLift(calm) {
    const p = this.play; if (!p) return null; const k = sm(p.nod), low = this.role === 'bat' && p.state !== 'line' && p.state !== 'turn' ? p.low ?? 0 : 0, run = (p.legging && this.role !== 'field' && !this.ME.in_ || this.role === 'bowl' && p.state === 'runup') && !calm ? sin(p.clock * 13) : 0, s = p.swing, q = calm ? .25 : 1, big = s ? .6 + .4 * s.power : 0; this.bend_ = .21 * low;
    const dip = s ? sin(PI * cl(s.t / .30)) * big * q : 0, over = s ? sin(PI * cl((s.t - .04) / .62)) * big * q : 0, jolt = calm ? 0 : p.kick * p.kick * sin((1 - p.kick) * 34); const eye = this.role !== 'bat' || calm ? 0 : p.state === 'air' ? sm(1 - this.eta() / .34) : s && !s.air ? 1 - sm((s.t - .10) / .16) : 0; return {nod: .13 * eye + .62 * k + .21 * low + .032 * dip - .026 * over + .011 * jolt, y: -.42 * k - .12 * low - .022 * dip + .035 * run, roll: .020 * dip - .026 * over + .007 * jolt};
  },
  hud() {
    const p = this.play, P = document.getElementById('badm-power'), F = document.getElementById('badm-focus'), put = (el, k) => { k = cl(k).toFixed(3); el.style.setProperty('--p', k); el.firstElementChild.style.transform = `scaleX(${k})`; }; if (!p || p.amb || !P || !F) return;
    P.classList.toggle('show', p.charging); P.classList.toggle('high', p.charge >= .6 && p.charge < .92); P.classList.toggle('max', p.charge >= .92); put(P, p.charge); const on = p.focusT > 0, cool = !on && p.focusCd > 0; this.roleWord(); F.classList.toggle('show', !!this.role && this.role !== 'ump' && !['line', 'turn', 'hunt'].includes(p.state)); if (typeof CricketTouch !== 'undefined') CricketTouch.show(p); F.classList.toggle('active', on); F.classList.toggle('cooling', cool); put(F, on ? p.focusT / p.focusMax : cool ? 1 - p.focusCd / p.focusCdMax : 1);
  },
  ring(mode, u) { if (this.play?.amb) return; Carrom.ring(mode, u); if (!mode || this.role === 'bat' || this.role === 'bowl' && !this.play?.cat) { const e = document.getElementById('badm-qte'); if (e) e.style.left = e.style.top = ''; } },

  // ---- What it looks like ----
  /** The bat from the top of its handle to its toe, both on the campus; [side]: where its broad face runs. The same as Pintu carries. */
  batAt(r, G, Z, side) {
    const at = e => [0, 1, 2].map(i => mix(G[i], Z[i], e)); r.bar(at(0), at(.36), .017, [.16, .13, .12]); r.bar(at(-.01), at(.02), .021, [.72, .22, .18]); r.bar(at(.30), at(.42), .021, [.80, .64, .40]); Pintu.blade(r, at(.37), at(.46), .082, .034, side, [.86, .70, .45]); Pintu.blade(r, at(.42), at(1), .108, .040, side, [.86, .70, .45]); Pintu.blade(r, at(.50), at(.93), .034, .064, side, [.80, .64, .40]); Pintu.blade(r, at(.50), at(.60), .070, .0425, side, [.72, .22, .18]);
  },
  /** The ball with its seam. Far away it is drawn larger than it is, or nobody would see it. */
  ballAt(r, x, y, v, b, w) {
    const d = hypot(x - w.x, y - w.y - 1.5, v - w.v), R = max(this.R + .004, d * this.seen) * (b && this.play?.cat && !this.play.cat.done ? 1.5 : 1), [bx, bv] = this.way(0, 1), [ax, av] = this.way(1, 0), dark = cl((-Sky.now().up - 1) / 4) * .55, K = this.KINDS[b?.is || this.cur?.is] || this.KINDS.green, dim = c => c.map(q => q * (1 - dark)); r.orb(x, y, v, R, R, dim(K.c)); if (K.dirt) for (const [i, e, q] of [[.6, .3, .62], [2.7, -.4, .7], [4.6, .5, .5]]) { const u = i + (b?.t || 0) * 5, k = cos(e) * R * .52; r.orb(x + cos(u) * k, y + sin(e) * R * .52, v + sin(u) * k, R * q, R * q, dim(K.dirt)); }
    const t = b?.t || 0, tilt = b?.seam === 'right' ? .45 : b?.seam === 'left' ? -.45 : b?.seam === 'wobble' ? .7 * sin(t * 9) : 0, spin = b?.seam === 'spin' ? t * 26 : tilt, wob = b?.hit ? t * 17 : 0, n = [bx * cos(spin) + ax * sin(spin), sin(wob), bv * cos(spin) + av * sin(spin)], l = hypot(...n), N = [n[0] / l, n[1] / l, -n[2] / l], q = abs(N[1]) > .9 ? [1, 0, 0] : [0, 1, 0], c = (m, o) => [m[1] * o[2] - m[2] * o[1], m[2] * o[0] - m[0] * o[2], m[0] * o[1] - m[1] * o[0]]; let X = c(q, N); const lx = hypot(...X); X = X.map(z => z / lx); const Z = c(X, N), k = R * 1.05, th = R * .17; r.put(r.ball, [X[0] * k, X[1] * k, X[2] * k, 0, N[0] * th, N[1] * th, N[2] * th, 0, Z[0] * k, Z[1] * k, Z[2] * k, 0, x, y, -v, 1], [k * k, th * th, k * k], dim(K.seam));
  },
  draw(r, w) {
    if (w.f || !Own.on || Own.L?.base !== 'nielit') return; const [mx, mv] = this.out(6, 0); if (hypot(mx - w.x, mv - w.v) > 100) return; const pl = this.cur; r.rise = 0;
    if (!this.play && this.here && !this.wet) { const [ax, av] = this.out(this.STUMPS - .30, .36), [bx, bv] = this.out(this.STUMPS - .05, .13), y = this.ground(ax, av); this.batAt(r, [bx, y + .84, bv], [ax, y, av], [...this.side(0, 1)]); }
    if (this.cast) for (const q of this.cast) if (!q.off) { const h = this.shape(q); Photos.figure(r, ...h.at_, q.look, h); }
    if (this.fell) { const k = sm(min(1, this.fell.t / .45)), z = this.fell.z; for (const i of [-1, 0, 1]) { const hit = abs(i * .1 - z) < .14 || !i, l = hit ? k : .10 * k, [x, v] = this.out(this.STUMPS, i * .1), y = this.ground(x, v), h = l * 1.45, [tx, tv] = this.out(this.STUMPS + .74 * sin(h), i * .1 + i * .22 * l); r.bar([x, y - .02, v], [tx, y + .05 * l + .74 * cos(h), tv], .026, [.85, .80, .70]); } }
    if (pl?.bat) for (const q of [pl.bat, pl.run]) { if (!q || q.me) continue; const moves = q.go > .25 || q === pl.run, z = moves ? null : this.batter(pl), G = this.at(q, z ? [z.c, z.g, .34] : [.20, 1.0 + (q.go > .25 ? .1 * sin(q.gait * 4 + 1) : 0), .22]), l = .86, dir = z ? [-.06, -cos(z.a), sin(z.a)] : [.05, -.94, .30], A = this.at(q, [0, 0, 0]), B = this.at(q, [dir[0], 0, dir[2]]), top = G.map((g, i) => g - (i === 1 ? dir[1] : B[i] - A[i]) * .10), toe = G.map((g, i) => g + (i === 1 ? dir[1] : B[i] - A[i]) * (l - .10)), S = this.at(q, [1, 0, 0]).map((g, i) => i === 1 ? 0 : g - A[i]); this.batAt(r, top, toe, S); }
    if (!pl) return; if (pl.coin?.t >= 0 && pl.coin.by) { const c = pl.coin, u = cl(c.t / 1.3), [x0, , v0] = this.at(c.by, [.2, 1.1, .4]), g = this.ground(x0, v0), y = c.t < 1.3 ? g + 1.1 + 5.2 * u * (1 - u) * 1.3 - 1.08 * u : g + .012, k = c.t < 1.3 ? c.t * 26 : 0; r.bar([x0 - .006 * sin(k), y - .006 * cos(k), v0], [x0 + .006 * sin(k), y + .006 * cos(k), v0], max(.022, hypot(x0 - w.x, v0 - w.v) * .010), [.92, .80, .44]); }
    this.marks(r, w, pl); if (pl.drawn || pl.drawnOnce || pl.amb) { const u = pl.state === 'line' ? pl.drawn : 1, n = 16; for (let i = 0; i < n * u; i++) { const b0 = this.toe(i / n), b1 = this.toe(min(u, (i + 1.15) / n)), j = .010 * sin(i * 2.3), [x, v] = this.out(this.LINE + j, (b0 + b1) / 2), y = this.ground(x, v), h = atan2(...this.way(1, 0)); r.cube(x, y + .006, v, abs(b1 - b0), .010, .050, h, [.27, .20, .15]); if (i % 2) { const [ex, ev] = this.out(this.LINE + j - .05, (b0 + b1) / 2); r.orb(ex, y + .012, ev, .045, .012, [.62, .52, .42], .022, h); } } }
    for (const d of pl.dust) if (d.leaf) { const k = d.t / d.long, q = .10 + d.s * k, x = d.x + sin(d.a) * q, v = d.v + cos(d.a) * q, y = d.y + .25 * k * (1.4 - k), f = d.a + d.t * 7; r.cube(x, y, v, .05, .006, .025, f, [.30, .42, .20]); }
    if (typeof Coffee !== 'undefined') { const l = pl.dust.filter(d => !d.leaf).map(d => { const k = d.t / d.long, o = 1 - (1 - k) * (1 - k); return {x: d.x + d.dx * o, y: d.y + .30 * d.s * o, v: d.v + d.dv * o, size: d.s * (.35 + .95 * o), alpha: .34 * (1 - k) * min(1, k * 8), col: [.62, .54, .43], seed: d.seed}; }); if (l.length) Coffee.drawWisps(r, l, Haunt.calm ? 0 : Folk.t); }
    if (pl.errand && !pl.errand.has && !pl.errand.b.khai) { const e = pl.errand.b; this.ballAt(r, e.x, e.y, e.v, {is: this.usual}, w); }
    const p = pl.p, b = pl.ball; if (pl.held && (p.me || !pl.bat && !pl.amb)) { /* in the player's own hand */ } else if (pl.held) { const h = pl.arm !== undefined ? this.at(p, this.arm(pl.arm, pl.can.arm), .02 + .24 * cl(pl.arm)) : pl.state === 'runup' ? null : this.at(p, [0, 1.13, .33]); if (h) this.ballAt(r, h[0], h[1], h[2], {seam: pl.B?.seam, t: 0}, w); } else if (b && !(b.khai && !b.khai.got)) { if (b.back && !b.toss && pl.with?.me) { /* in their hand */ } else if (b.back && !b.toss && pl.with) { const h = this.at(pl.with, [.1, 1.1, .34]); this.ballAt(r, ...h, null, w); } else { this.ballAt(r, b.x, b.y, b.v, b, w); const g = this.ground(b.x, b.v, b.y); if (b.y - g < 9 && !b.back) { const s = max(.05, hypot(b.x - w.x, b.v - w.v) * .004) * (1 + .12 * (b.y - g)); r.orb(b.x, g + .014, b.v, s, .004, [.13, .16, .09]); } } }
  },
  /** On the ground, thin and quiet: where the ball will land on the pitch, and where it comes down for whoever has to catch it. */
  marks(r, w, pl) {
    const ring = (x, v, R, c, n = 14) => { const y = this.ground(x, v), far = hypot(x - w.x, v - w.v), wide = max(.018 + R * .03, far * .0042); R = max(R, far * .022); for (let i = 0; i < n; i++) { const a = i * 2 * PI / n, X = x + sin(a) * R, V = v + cos(a) * R; r.cube(X, y + .012, V, R * 3.6 / n, .006, wide, a, c); } }, b = pl.ball, chalk = [.90, .87, .76]; if (pl.bat?.me && (pl.state === 'runup' && pl.t > .2 || pl.state === 'air' && !b.bounces) && pl.B) ring(...this.out(this.LINE - .4 - pl.B.len, pl.B.line), .17, chalk); if (pl.p?.me && (pl.state === 'ready' || pl.state === 'runup') && pl.spotB) ring(...this.out(pl.spotB[0], pl.spotB[1]), .24, chalk);
    if (pl.who?.me && b?.hit && !b.bounces && b.to && !b.done) { ring(b.to[0], b.to[1], .55, chalk, 18); ring(b.to[0], b.to[1], .55 + .9 * cl(1 - b.t / b.to[2]), chalk, 18); }
  },
  /** The soft streak behind the ball and a little light on it when it is far away, so that one sees where it comes from and where it goes. Points of light like the dust in the air (main.js, ambient): x, y, z, size, colour, how strong. */
  streak(out) {
    const pl = this.cur, b = pl?.ball, w = Folk.w, z = pl?.spark; if (z && !Haunt.calm) { const u = z.t / .22, n = 9; for (let i = 0; i < n; i++) { const a = i * 2 * PI / n + .3 + .5 * sin(i * 7.3), R = (.07 + .40 * (1 - (1 - u) ** 2)) * (.7 + .5 * z.q) * (.55 + .45 * abs(sin(i * 3.1 + 1))), [sx, sv] = this.way(0, cos(a) * R); for (const q of [1, .86, .72]) out.push(z.x + sx * q, z.y + sin(a) * R * q, -(z.v + sv * q), .015 * q * (1 - u * .6), 1, .93, .72, (1 - u) * .55); } } /* where bat and ball met */ if (!b || !Own.on || w?.f || hypot(b.x - w.x, b.v - w.v) > 90 || b.back || b.toss || b.khai && !b.khai.got || !b.trail?.length || !w) return out; const c = this.KINDS[b.is || pl.is].c, T = [...b.trail, [b.x, b.y, b.v, pl.clock]], far = q => hypot(q[0] - w.x, q[1] - w.y - 1.5, q[2] - w.v), size = q => max(this.R * 1.25, far(q) * this.seen * 1.15);
    for (let i = 1; i < T.length; i++) { const p = T[i - 1], q = T[i], l = hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]), n = min(14, 1 + floor(l / max(.03, size(q) * .4))); if (l < .01) continue; for (let k = 0; k < n; k++) { const u = k / n, a = 1 - (pl.clock - mix(p[3], q[3], u)) / this.TRAIL; if (a > .02) out.push(mix(p[0], q[0], u), mix(p[1], q[1], u), -mix(p[2], q[2], u), size(q) * (.45 + .55 * a), ...c.map(z => z * .9), -.62 * a * a); } }
    const d = far([b.x, b.y, b.v]); const S = max(this.R + .003, d * this.seen), k = 1 - min(.5, S * 1.4 / d), e = w.y + 1.5; /* on its near side, or it would shine inside */ out.push(mix(w.x, b.x, k), mix(e, b.y, k), -mix(w.v, b.v, k), S * .92, ...c, .52 + .30 * cl((d - 2) / 7)); return out;
  },
  /** The player's hands in the field and when bowling: round, like everywhere else. Down and out of the picture while nothing comes. */
  hands(r, W, D, c, pl, w) {
    const b = pl.ball, M = this.ME, cat = pl.cat, has = b?.back && pl.with === M && !b.toss || pl.held && pl.p === M, arm = (s, h) => this.arm_(r, W(s * .21, -.34, .02), W(...h), D(s, -.55, 0), ...c), ball = (x, y, z) => { const p = W(x, y, z), K = this.KINDS[pl.is] || this.KINDS.green; r.orb(...p, .037, .037, K.c); };
    if (this.role === 'ump') { if (M.sign) this.signs(arm); return; }
    if (this.role === 'bowl' && (pl.state === 'runup' || pl.state === 'air' && pl.arm !== undefined)) { const u = pl.arm; if (u === undefined) { const q = .03 * sin(pl.clock * 13); arm(1, [.20, -.30 + q, .46]); arm(-1, [-.16, -.32 - q, .48]); ball(.18, -.245 + q, .48); } else { const a = (200 - 200 * cl(u / 1.5)) * RAD; arm(1, [.20, -.10 + .42 * sin(a), .30 - .42 * cos(a)]); arm(-1, [-.20, -.10 - .25 * cl(u), .44]); if (u < 1 && pl.state === 'runup') ball(.20, -.05 + .44 * sin(a), .30 - .46 * cos(a)); } return; }
    if (M.throw > 0) { const u = 1 - M.throw / .4; arm(1, [.24 - .2 * u, .06 - .32 * u * u, .30 + .36 * sm(u)]); return; } if (has) { const big = pl.held ? 0 : sm(1 - cl((M.pick || 0) / .35)); arm(1, [.13, -.30, .48]); if (pl.held) arm(-1, [-.02, -.33, .48]); ball(.115, -.24 - .02 * big, .49); return; }
    if (cat && !cat.done || cat?.done && pl.flash > 0 || SportDive.active) { const k = cat?.t !== undefined ? sm(1 - cl((cat.t - .05) / .6)) : 1; let x = 0, y = -.20; if (b && !b.back) { const dx = b.x - w.x, dv = b.v - w.v, f = dx * sin(w.h) + dv * cos(w.h), a = dx * cos(w.h) - dv * sin(w.h); x = cl(a / max(.8, f) * .55, -.34, .34) * k; y = cl((b.y - w.y - 1.5) / max(.8, f) * .55, -.34, .16) * k - .22 * (1 - k); } arm(1, [x + .075, y - .06 - .22 * (1 - k), .55]); arm(-1, [x - .075, y - .06 - .22 * (1 - k), .55]); }
  },
  side(a, b) { const [x, v] = this.way(a, b); return [x, 0, v]; },
  /** Bat and both hands as one who can bat holds it (the owner, 1 January: "like a kid playing gully cricket" was the worst of the first try). Each pose: the middle of the two hands, where the toe points, where the broad face runs; to the right, up and forward from the eyes, always level.
   *  Side on, the left shoulder to the bowler, the hands together, low in the middle, the bat held out to the right and always in the picture (the owner's photos, 1 January: a helmet camera; a bat that only hangs down looked wrong). While he runs in it comes up. Every shot has its own way (SHOTS). */
  POSE: {
    stance: [[.01, -.37, .50], [.74, .14, .64], [.62, .35, -.80]], back: [[.08, -.35, .50], [.68, .58, .34], [.72, -.55, -.40]], high: [[.16, -.26, .42], [.50, .80, -.34], [.80, -.50, -.10]],
    left: [[.26, -.24, .50], [.30, .86, -.40], [.90, -.1, .3]],
  },
  /** [when, hands, toe, face]: seconds after letting go; 'meet' is where the ball really is (reach). The last one is held a moment, then back into the stance. */
  SHOTS: {
    drive: [[.055, [.21, -.42, .50], [.12, -.74, -.66], [.98, .12, .05]], [.10, 'meet'], [.17, [.01, -.29, .74], [-.08, .44, .89], [.99, .05, 0]], [.27, [-.09, -.16, .58], [-.34, .92, .18], [.94, .3, .1]], [.40, [-.20, -.17, .44], [-.62, .46, -.64], [.76, .4, -.5]]],
    cover: [[.055, [.23, -.42, .48], [.20, -.72, -.66], [.98, .12, .10]], [.10, 'meet'], [.17, [.18, -.30, .72], [.52, .36, .78], [.84, .05, -.52]], [.28, [.07, -.18, .58], [.18, .96, .22], [.94, -.1, -.3]], [.41, [-.14, -.17, .46], [-.50, .58, -.64], [.80, .4, -.4]]],
    flick: [[.055, [.20, -.42, .50], [.08, -.76, -.64], [.98, .1, .05]], [.10, 'meet'], [.17, [-.10, -.27, .70], [-.55, -.04, .83], [.83, .1, .55]], [.28, [-.20, -.14, .54], [-.84, .42, .34], [.50, .5, .7]], [.41, [-.24, -.14, .44], [-.80, .50, -.34], [.5, .6, -.5]]],
    pull: [[.055, [.28, -.26, .46], [.90, -.06, .05], [.05, .99, .1]], [.10, 'meet'], [.17, [-.16, -.24, .60], [-.62, .02, .78], [0, 1, 0]], [.28, [-.27, -.16, .44], [-.92, .22, -.30], [.1, .97, .1]], [.41, [-.27, -.10, .38], [-.60, .46, -.65], [.2, .88, .3]]],
    cut: [[.055, [.24, -.16, .48], [.48, .66, -.58], [.70, -.5, .4]], [.10, 'meet'], [.17, [.27, -.32, .62], [.94, -.20, .28], [.15, .95, .2]], [.30, [.32, -.34, .48], [.90, -.14, -.42], [.1, .97, .1]], [.41, [.31, -.34, .48], [.86, -.20, -.47], [.1, .97, .1]]],
    block: [[.06, [.18, -.42, .54], [.10, -.90, -.42], [.98, .1, .05]], [.10, 'meet'], [.18, [.10, -.37, .68], [.06, -.985, -.16], [.99, .05, 0]], [.42, [.10, -.37, .68], [.06, -.985, -.16], [.99, .05, 0]]],
  },
  LONG: .86, // seconds until they stand ready again
  TRAIL: .24, // seconds of it
  /** How large the ball has to be at 1 m to be seen: on a small screen larger, never under 2.6 points across the radius. */
  get seen() { return max(.0046, 2.6 * 1.3 / max(200, innerHeight)); },
  CARRY: [[.33, -.43, .54], [.30, .86, .36], [.86, -.20, -.45]], SWEEP: [[[.24, -.36, .60], [.46, -.30, .84], [.80, .35, -.40]], [[-.02, -.36, .62], [-.52, -.30, .82], [.80, -.35, .45]]], // with the bat into the leaves
  /** Which of them it is: where it should go (degrees, + to the drain) and how hard. */
  shotOf(turn, power) { return power < .34 ? 'block' : turn < -58 ? 'pull' : turn < -16 ? 'flick' : turn > 58 ? 'cut' : turn > 16 ? 'cover' : 'drive'; },
  pose(pl) {
    const P = this.POSE, b = (A, B, k) => A.map((q, i) => q.map((z, j) => mix(z, B[i][j], k))), lift = b(P.stance, P.back, sm(pl.lift || 0)), hunt = pl.state === 'hunt', top = b(lift, P.high, sm(pl.big ? pl.lift || 0 : pl.charge)), s = pl.swing;
    if ((pl.state === 'come' || pl.carry) && !s) return this.CARRY;
    if (hunt) { const u = 1 - pl.poke / .6, [A, B] = this.SWEEP; return !pl.poke ? this.CARRY : u < .3 ? b(this.CARRY, A, sm(u / .3)) : u < .65 ? b(A, B, sm((u - .3) / .35)) : b(B, this.CARRY, sm((u - .65) / .35)); }
    if (s) {
      const way = this.SHOTS[s.shot || 'drive']; let from = s.pose ||= top.map(q => [...q]), t0 = 0; for (const [t1, ...to_] of way) { let to = to_; if (to[0] === 'meet') to = s.meet || [[.10, -.38, .68], [.10, -.90, .42], [.98, .08, 0]]; if (s.t < t1) { const u = (s.t - t0) / (t1 - t0); return b(from, to, t1 > .2 ? sm(u) : u); } from = to; t0 = t1; }
      return b(from, P.stance, sm(cl((s.t - t0 - .12) / (this.LONG - t0 - .12))));
    }
    if (pl.leave) return b(top, P.left, sm(min(1, (pl.leave - 1) * 6))); if (pl.tapT > 0) { const u = abs(sin((1 - pl.tapT / .7) * 2 * PI)); return b(P.stance, [[.10, -.47, .52], [.40, -.80, .45], [.90, .30, -.20]], u); } return top;
  },
  /** One arm with an elbow: from the shoulder [s] to the hand [h], the elbow falls to the side [out]. All on the campus. */
  arm_(r, s, h, out, skin, jacket, cuff) {
    const U = .30, F = .29, d = h.map((z, i) => z - s[i]), l = max(.05, hypot(...d)), n = d.map(z => z / l), L = min(l, U + F - .004), k = (U * U - F * F + L * L) / (2 * L), up = sqrt(max(0, U * U - k * k)), dot = out[0] * n[0] + out[1] * n[1] + out[2] * n[2]; let o = out.map((z, i) => z - n[i] * dot); const q = hypot(...o) || 1; o = o.map(z => z / q); const E = s.map((z, i) => h[i] - n[i] * (L - k) + o[i] * up), at = (A, B, u) => A.map((z, i) => mix(z, B[i], u));
    r.orb(...h, .044, .041, skin, .042); r.bar(at(h, E, .08), at(h, E, .92), .026, skin, .036); r.orb(...E, .040, .040, skin, .040); r.bar(at(E, s, .04), at(E, s, .20), .050, cuff, .051); r.bar(at(E, s, .17), s, .047, jacket, .060); // the sleeves rolled up over the elbows
  },
  drawFirstPerson(r, w, cam) {
    const pl = this.play; if (!pl || !cam) return; this.lookUp = cam.f[1] + (this.bend_ || 0); const E = cam.eye, yaw = atan2(cam.f[0], -cam.f[2]), sn = sin(yaw), cs = cos(yaw), W = (a, b, f) => [E[0] + cs * a + sn * f, E[1] + w.y + b, -E[2] - sn * a + cs * f], D = (a, b, f) => { const p = W(a, b, f), q = W(0, 0, 0); return p.map((z, i) => z - q[i]); }, skin = [.72, .48, .32], jacket = [.17, .22, .14], cuff = [.11, .15, .09]; r.rise = 0; let G, Z, S; if (this.role === 'field' || this.role === 'bowl' || this.role === 'ump' || !this.role && !pl.carry && pl.state !== 'line' && pl.state !== 'turn') { this.hands(r, W, D, [skin, jacket, cuff], pl, w); if (pl.cat && !pl.cat.done && pl.ball) { /* the ring is round the ball */ const b = pl.ball, p = Renderer.project(cam, b.x, b.y - w.y, b.v), e = document.getElementById('badm-qte'); if (p[2] > .2 && e) { e.style.left = `${(50 + 50 * cl(p[0], -.7, .7)).toFixed(1)}%`; e.style.top = `${(50 - 50 * cl(p[1], -.55, .6)).toFixed(1)}%`; } } return; }
    if (pl.state === 'line') { // on the ground: laid from the stumps, then the toe on the line
      const y = z => this.ground(...this.out(this.LINE, z)), g = y(0), P = (a, h, b) => { const [x, v] = this.out(a, b); return [x, g + h, v]; }, l = pl.laid, hang = [P(14.1, .75, .30), P(14.6, .10, .55)], lies = [P(14.62, .045, .12), P(15.50, .025, .06)], u = this.toe(pl.drawn), k = pl.drawn > 0 ? 1 : 0, wob = pl.drawn > 0 && pl.drawn < 1 ? .02 * sin(pl.t * 26) : 0, pull = [P(13.62, .60, u * .80 - .02), P(this.LINE + wob, .012, u)], m = (A, B, q) => A.map((z, i) => z.map((n, j) => mix(n, B[i][j], q)));
      [G, Z] = l < .40 ? m(hang, lies, sm(l / .40)) : l < .72 ? lies : m(lies, pull, sm((l - .72) / .28)); S = this.side(...(l < .72 ? [0, 1] : [0, 1])); }
    else { const [g, d, s] = this.pose(pl), n = hypot(...d), t = Folk.t, sway = Haunt.calm ? 0 : .006 * sin(t * 1.9); G = W(g[0] + sway, g[1] + sway * .6, g[2]); const q = D(...d.map(z => z / n * this.BAT)); Z = G.map((z, i) => z + q[i]); S = D(...s); }
    const n_ = Z.map((z, i) => z - G[i]); if (pl.state !== 'line') { G = G.map((z, i) => z - n_[i] * .12); Z = Z.map((z, i) => z - n_[i] * .12); } this.batAt(r, G, Z, S); const on = e => [0, 1, 2].map(i => mix(G[i], Z[i], e)); if (pl.state === 'line') { this.arm_(r, W(-.24, -.24, -.02), on(.06), D(-1, -.5, 0), skin, jacket, cuff); this.arm_(r, W(.24, -.24, -.02), on(.17), D(1, -.5, 0), skin, jacket, cuff); return; }
    const one = !pl.swing && (pl.state === 'come' || pl.carry || pl.state === 'hunt' && !pl.poke); /* carried in one hand */ if (!one) this.arm_(r, W(-.20, -.50, .02), on(.06), D(-.50, -.80, .10), skin, jacket, cuff); this.arm_(r, W(.19, -.54, -.02), on(.155), D(.50, -.80, 0), skin, jacket, cuff); // the left one leads, its elbow to the bowler; the right one stays close
  },
};
addEventListener('keydown', e => Cricket.down.add(e.key.toLowerCase()), true); addEventListener('keyup', e => Cricket.down.delete(e.key.toLowerCase()), true); addEventListener('blur', () => Cricket.down.clear());
