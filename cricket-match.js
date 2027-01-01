'use strict';
// The match at cricket (CRICKET_PLAN.md): two sides of four, the toss, batting and running, fielding, bowling, two innings. Everything here is added to Cricket (cricket.js), which has the ball, the house rules and how it all looks; the buttons and swipes of a phone are in cricket-touch.js.
// [play.sides]: [the player's side, the other one], each {men, cap, runs, outs, balls}. [play.bat]: who bats, [play.run]: who stands at the other end, [play.p]: who bowls, [play.cast]: the others, who field (also the two who wait to bat: there are too few people). Any of them can be the player: ME.
// What the player can do follows from that: role is 'bat', 'run', 'bowl' or 'field'.
const CricketMatch = {
  /** The player, in the shape of the others: who walks them, moves the real player. */
  ME: {me: true, name: 'Me', id: 'me', gait: 0, go: 0, home_: [0, 0], can: {arm: 'plain', pace: 1, bats: .5}, get x() { return Folk.w.x; }, set x(q) { Folk.w.x = q; }, get v() { return Folk.w.v; }, set v(q) { Folk.w.v = q; }, get y() { return Folk.w.y; }, set y(q) {}, get h() { return Folk.w.h; }, set h(q) {}},
  get role() { const pl = this.play, M = this.ME; return !pl?.bat || pl.amb || pl.state === 'meet' || pl.state === 'after' ? '' : pl.ref || pl.umpOn && !pl.side ? 'ump' : pl.bat === M ? 'bat' : pl.run === M ? 'run' : pl.p === M ? 'bowl' : 'field'; },
  /** Where the fielders stand: the first one keeps wicket, the last is far out. */
  SPOTS: [[18.4, -.05], [2.5, -9.5], [-11.5, -2.2], [5, 6.9], [9.5, -6.8]], 
  ENDS: [13.95, -3.15], // where the bat is down behind the line, at either end
  get quiet() { return !Folk.now && !Folk.lines.length && !Wheel.on; },
  near(q, [a, b]) { const [x, v] = this.in(q.x, q.v); return hypot(x - a, v - b); },

  // ---- Coming together ----
  /** The bat in the hand ([walk]), or a yes to Pintu: who is there stays, the others come. Seven and the player are two sides of four. */
  startMatch(w, walk = false) {
    if (this.play || !this.here || this.wet || Badminton.play || Volleyball.play || Carrom.play) return false; if (Bag.held) Bag.unequipAll?.(); const g = this.game, all = this.crew(), P = Folk.by.Pintu, evening = this.evening || !!g; this.game = null; this.fell = null; this.stand(true);
    const withP = walk ? g?.npcs.includes(P) || this.pintuComes() && this.near(P, [6, 0]) < 30 ? P : this.pintu(true) : this.pintu() /* never without him */, on = all.filter(q => !q.off && !q.leaving), l = [...new Set([...(withP ? [withP] : []), ...(evening ? all.filter(q => q.can.sir) : []), ...on, ...all.filter(q => !q.can.sir && !q.can.extra), ...all.filter(q => q.can.extra)])].slice(0, 7); if (withP) Folk.bioFree?.(P); for (const q of on) if (!l.includes(q)) q.leaving = true;
    const near = this.near(w, [8, 0]) < 70; l.forEach((q, i) => this.come(q, this.circle(i), walk && near)); if (walk && near) this.sets(l, w); if (!g || !this.usual) this.usual = this.usual !== 'deuce' && random() < this.DEUCE ? 'deuce' : 'green';
    if (!walk) { const [x, v] = this.out(11.6, 0); Object.assign(w, {x, v, y: this.ground(x, v), h: this.facing}); } Object.assign(w, {path: null, turnTo: undefined, go: 0}); SportDive.reset();
    this.play = this.fresh(l[0], l.slice(1), {state: walk ? 'come' : 'meet', evening, sides: null, npcs: l, bat: null, run: null, side: 0, over: 0, carry: true}); document.body.classList.add('playing-badminton', 'playing-cricket'); document.body.classList.remove('badminton-focus'); this.hud(); this.ring(null); if (walk) this.tell(g ? 'yourTurn' : 'coming'); return true;
  },
  /** Half a ring round the player, who stands before the three stumps. */
  circle: i => { const t = (i - 3) * .42; return [11.6 - 3.5 * cos(t), 3.5 * sin(t)]; },
  _come(T, w, pl) {
    const [a, b] = this.in(w.x, w.v); let there = 0; for (const q of pl.npcs) { if (this.drift(q, q.home_, T)) this.look(q, w.x, w.v, T); if (this.near(q, q.home_) < 5) there++; }
    if (hypot(a - 8, b) > 80) { this.handOver(); return; } if (a > -5 && a < 19 && abs(b) < 5 && there >= 4) { pl.state = 'meet'; pl.t = 0; pl.swing = null; pl.charging = false; } else if (pl.t > 16 && !pl.called) { pl.called = true; this.tell('comeOn'); }
  },

  // ---- Two sides, the overs, the coin ----
  _meet(T, w, pl) {
    if (this.near(w, [8, 0]) > 80) { this.handOver(); return; } /* the player walks about as they like */ for (const q of pl.npcs) if (this.drift(q, q.home_, T, q.hunts)) if (q.hunts) q.seek = .3; else this.look(q, ...(pl.coin?.by && pl.coin.by !== q ? [pl.coin.by.x, pl.coin.by.v] : [w.x, w.v]), T);
    if (pl.coin?.t !== undefined) pl.coin.t += T; pl.script ||= this.meeting(pl, w); this.steps(T, pl);
  },
  /** One step of a scene after the other. It hands over a number of seconds, or a function that says when to go on. */
  steps(T, pl) { if (typeof pl.until === 'number' ? (pl.until -= T) > 0 : pl.until && !pl.until()) return; const n = pl.script.next(); if (n.done) { pl.script = pl.until = null; return; } pl.until = n.value; if (typeof pl.until === 'function') { const f = pl.until, t0 = pl.clock; pl.until = () => f() || pl.clock - t0 > (pl.patient && Wheel.on ? +pl.patient > 1 ? pl.patient : 90 : 14); } },
  /** A question with answers on the wheel. Whoever doesn't answer gets the first one. */
  *asks(pl, l, none = 0) { let got = null; yield () => this.quiet; Wheel.open(l.map((s, i) => ({s, do: () => { got = i; }}))); yield () => got !== null || !Wheel.on; if (Wheel.on) Wheel.close(); return got ?? none; },
  *meeting(pl) {
    const M = this.ME, l = [...pl.npcs]; if (pl.again) { /* once more with the same two sides */ pl.again = false; for (const S of pl.sides) { const at = S === pl.sides[0] ? -1 : 1; S.men.filter(q => !q.me).forEach((q, i) => { q.home_ = [8.4 - .9 * i, at * (2.6 + .5 * (i % 2))]; }); } yield 1.2; yield* this.toss(pl); return; } const by = n => l.find(q => q.name === n), A = by('Math sir') || by('Pintu') || l[0], B = by('Physics sir') || l.filter(q => q !== A).sort((m, n) => n.can.bats - m.can.bats)[0], two = [{men: [A], cap: A}, {men: [B], cap: B}]; pl.caps = [A, B]; A.home_ = [8.4, -2.6]; B.home_ = [8.4, 2.6];
    this.tell('sides'); yield () => this.quiet; const pool = l.filter(q => q !== A && q !== B).sort((m, n) => (n === Folk.by.Pintu) - (m === Folk.by.Pintu) || (n.can?.bats || .6) - (m.can?.bats || .6)); pool.splice(pool.length - 1, 0, M); let t = random() < .5 ? 0 : 1;
    for (const [i, q] of pool.entries()) { const S = two[t], n = S.men.length; S.men.push(q); if (q === M) { pl.caps = [S.cap, two[1 - t].cap]; this.tell('pickMe'); yield () => this.quiet; } else { q.home_ = [8.2 - .9 * n, (t ? 1 : -1) * (2.9 + .5 * (n % 2))]; if (i < 2) Folk.say([S.cap.name, q.name !== 'Student' ? `${q.name}.` : `${q.can.shirtN} shirt, come.`]); yield i < 2 ? .9 : .55; } t = 1 - t; }
    pl.sides = two[0].men.includes(M) ? two : [two[1], two[0]]; yield .4; this.tell('overs'); pl.overs = [5, 7, 3][yield* this.asks(pl, ['Five.', 'Seven.', 'Three. Quick one.'])]; yield* this.toss(pl);
  },
  coins: 0, // so many of the player's they have been given and never gave back
  /** "I already gave you one": some feel in their pockets, the others look in the grass, and somebody has it, or sees it. */
  *hunts(pl, C) {
    const men = pl.npcs, homes = men.map(q => q.home_), ground = this.lay_ = !(this.lay_ ?? random() < .5); this.tell('coinGave'); yield () => this.quiet;
    men.forEach((q, i) => { if (i % 2 && (ground || q !== C)) { q.hunts = true; const [a, b] = homes[i]; q.home_ = [a + (random() - .5) * 2.4, b * .7 + (random() - .5) * 2.4]; } else q.pat = 5; }); yield 2.6; this.tell('coinWhere'); yield () => this.quiet; yield .5;
    const l = men.filter(q => ground ? q.hunts : q.pat > 0 || !q.hunts), f = l[floor(random() * l.length)] || men[0], pick = l => l[floor(random() * l.length)];
    if (ground) { const at = [f.home_[0] - .7, f.home_[1] + .5 * (random() < .5 ? -1 : 1)], [x, v] = this.out(...at); pl.lost = {x, v}; f.home_ = at; yield () => this.near(f, at) < .6; f.seek = 0; f.hunts = false; f.pick = .45; yield .25; pl.lost = null; this.sound('coin', 1, f); Folk.say([f.name, pick(['Here it is! In the grass.', 'Found it. I was standing on it.', 'There! It’s a bit dirty.'])]); }
    else { this.sound('coin', 1, f); Folk.say([f.name, pick(['Oh. Got it. It was in my pocket.', 'Found it. Wrong pocket.', 'Oh. I have it. Sorry.'])]); }
    men.forEach((q, i) => { q.hunts = false; q.seek = 0; q.pat = 0; q.home_ = homes[i]; }); yield () => this.quiet; if (f !== C) { const i = men.indexOf(f), [a, b] = this.in(C.x, C.v), [c, d] = this.in(f.x, f.v), l = hypot(a - c, b - d) || 1; if (l > 1.2) { const at = f.home_ = [a + (c - a) / l * .9, b + (d - b) / l * .9]; yield () => this.near(f, at) < .5; } this.sound('coin', 1, C); f.home_ = homes[i]; } yield .3;
  },
  *toss(pl) {
    const C = pl.sides[1].cap; pl.coin = {by: C}; this.tell('coin'); yield () => this.quiet; let found = false; if (this.coins > 2 && this.coins >= (this.jokeAt || 3)) { /* they have been given too many: the player talks to whoever is playing */ Folk.lines = []; Folk.say(...(this.jokeAt ? [['Me', 'Again? I told you, we don’t have that many coins!!']] : [['Me', 'We don’t have that many coins!!'], ['Me', 'Yes, you. The one playing this.'], ['Me', 'The developer never thought past this.'], ['Me', 'So stop giving them coins, or face the same bugs.'], ['Me', 'Make sure to report them, if you want.']])); this.jokeAt = this.coins + 2; yield () => this.quiet; yield () => this.quiet; }
    if (this.coins > 0) { if (yield* this.asks(pl, ['Here, take it.', 'I already gave you one.'])) { yield* this.hunts(pl, C); found = true; } else pl.coin.given = true; } else { pl.offer = 'coin'; yield () => !pl.offer; } const mine = pl.coin.given; if (found) ; else if (!mine) { pl.offer = null; this.tell('ownCoin'); yield () => this.quiet; } else { this.sound('coin'); this.owes = {who: C, t: 0}; this.coins++; }
    this.tell('call'); const call = yield* this.asks(pl, ['Heads.', 'Tails.']); pl.coin.t = 0; this.sound('coin'); yield 1.35; this.sound('tap'); const won = random() < .5; pl.coin.face = won ? call : 1 - call; yield .5; let first;
    if (won) { this.tell('won'); first = yield* this.asks(pl, ['We bat.', 'We bowl.']); } else { first = random() < .6 ? 0 : 1; this.tell(first ? 'lostBowl' : 'lostBat'); yield () => this.quiet; } pl.coin = null; this.innings(pl, first);
  },

  // ---- An innings ----
  /** [s]: which side bats, 0 is the player's. */
  innings(pl, s) {
    const S = pl.sides[s], O = pl.sides[1 - s], M = this.ME; pl.second = pl.sides[1 - s].balls !== undefined; pl.side = s; Object.assign(S, {runs: 0, outs: 0, balls: 0}); pl.umpOn = false; pl.bribe = undefined; pl.order = s || pl.ref ? [S.cap, ...S.men.filter(q => q !== S.cap)] : [M, S.cap, ...S.men.filter(q => q !== S.cap && q !== M)]; pl.nextMan = 2; pl.faced = 0; for (const q of [M, ...pl.npcs]) { q.got_ = 0; q.raise = 0; } pl.over = pl.n = pl.runs = pl.outs = 0; pl.meOut = false;
    [pl.bat, pl.run] = pl.order; pl.bat.end = 0; pl.run.end = 1; pl.mid = null; pl.swapped = false; if (pl.bat.kit === undefined || pl.bat.kit === pl.run.kit) { pl.bat.kit = 0; pl.run.kit = 1; } pl.last_ = null; pl.ball = null; pl.who = pl.with = null; pl.held = true; pl.is = this.usual; pl.spare = true; pl.errand = null; pl.spots = pl.posts = null; pl.lazy = undefined; pl.call_ = null; pl.carry = s === 0 && !pl.ref; if (pl.ref) pl.drawnOnce = true; pl.state = 'wait'; /* or nobody has a role yet, and the player no place */ this.bowler(pl); pl.state = s || pl.drawnOnce ? 'wait' : 'line'; pl.t = 0; pl.drawn = pl.drawnOnce || s ? 1 : 0; pl.laid = 0; pl.first = true; if (s) pl.drawnOnce = true; if (pl.ref) return; if (!s) this.tell(pl.second ? 'chaseMe' : 'openMe'); else this.tell(pl.second ? 'defend' : 'fieldFirst');
  },
  /** Somebody else bowls the next over; the player has the second one of their side, and the fifth. */
  bowler(pl) { const O = pl.sides[1 - pl.side], M = this.ME, l = O.men.filter(q => q !== M), i = pl.over; let q = O.men.includes(M) && i % 3 === 1 ? M : l[(i - floor((i + 1) / 3) * +O.men.includes(M) + 8) % l.length]; if (q === pl.last_) q = l.find(z => z !== pl.last_) || q; pl.p = q; pl.last_ = q; pl.can = q.can || this.PINTU; pl.held = true; pl.ball = null; pl.with = null; pl.kind = 0; pl.seen = []; this.arrange(pl); pl.sent = true; if (q === M) this.tell('youBowl'); else this.bribes(pl); },
  get target() { const pl = this.play; return pl?.sides && pl.second ? pl.sides[1 - pl.side].runs + 1 : 0; },
  get left() { const pl = this.play; return pl?.sides ? pl.overs * 6 - (pl.sides[pl.side].balls || 0) : 0; },
  /** After a ball of the match: who is out goes, somebody else comes; after six another one bowls; or it's over. */
  afterBall(pl) {
    const S = pl.sides[pl.side], M = this.ME, out = pl.outMan; pl.outMan = null; this.nbDone(pl, S); this.cut = max(.25, (this.cut || 0) - .012); for (const q of [pl.bat, pl.run]) q.in_ = false; pl.legging = pl.more = false; pl.solo = null; pl.made = 0; pl.cat = null; pl.fly = null; pl.called_ = false; pl.goB = false;
    if (out) { const at = pl.bat === out ? 'bat' : 'run', n = pl.order[pl.nextMan++]; if (out === M) pl.meOut = true; if (S.outs >= S.men.length - 1 || !n) { this.ends_(pl, 'allOut'); return; } n.end = out.end; n.kit = out.kit; pl[at] = n; if (pl.off_) pl.off_.n = n; if (out !== M) out.home_ = [3, 7]; this.arrange(pl); }
    if (pl.second && S.runs >= this.target || S.balls >= pl.overs * 6) { this.ends_(pl, S.runs >= (this.target || 1e9) ? 'chased' : 'oversDone'); return; }
    if (out === M) { this.asksUmp(pl); return; } if (M.had) { /* back to where they stood */ M.had = false; pl.sent = pl.lazy !== pl.over; } this.goesOn(pl);
  },
  /** The ends and, after six balls, the bowler. */
  goesOn(pl) {
    const M = this.ME; if (pl.bat.end === 1) [pl.bat, pl.run] = [pl.run, pl.bat]; pl.bat.end = 0; pl.run.end = 1;
    if (pl.n >= 6) { pl.n = 0; pl.over++; [pl.bat, pl.run] = [pl.run, pl.bat]; pl.bat.end = 0; pl.run.end = 1; this.bowler(pl); this.meets(pl); if (pl.p !== M && random() < .5) this.tell('score', .6); }
  },
  /** The player is out: what the others still make goes by in a short dark. If they are chasing and it's close, the last balls are played. */
  rush(pl) {
    const S = pl.sides[pl.side], keep = pl.second ? 4 : 0; pl.state = 'after'; pl.script = (function* () {
      yield 1; yield () => this.quiet; Hostel.cut(() => {
        if (this.play !== pl) return; while (this.left > keep && S.outs < S.men.length - 1 && !(pl.second && S.runs >= this.target)) { const u = random(); S.balls++; if (u < .10) S.outs++; else if (u > .86) S.runs += u > .95 ? 6 : 4; else if (u > .40) S.runs += u > .70 ? 2 : 1; }
        pl.nextMan = 2 + S.outs; if (this.left <= 0 || S.outs >= S.men.length - 1 || pl.second && S.runs >= this.target) { this.ends_(pl, pl.second && S.runs >= this.target ? 'chased' : 'oversDone'); return; }
        const l = pl.order.filter(q => q !== this.ME); pl.bat = l[1]; pl.run = l[2] || l[0]; pl.nextMan = 9; pl.bat.end = 0; pl.run.end = 1; pl.over = floor(S.balls / 6); pl.n = S.balls % 6; pl.held = true; pl.ball = null; pl.who = pl.with = null; this.arrange(pl); this.all_(pl); pl.state = 'wait'; pl.t = 0; this.tell('score');
      }, .45); yield () => pl.state !== 'after';
    }).call(this); pl.until = null;
  },
  /** Everybody at once to where they belong, in the dark. */
  all_(pl) { const M = this.ME, put = (q, at) => { const [x, v] = this.out(...at); q.x = x; q.v = v; if (!q.me) Object.assign(q, {y: this.ground(x, v), pick: 0, throw: 0, go: 0}); }; for (const q of pl.cast) put(q, q.home_); put(pl.p, pl.p === M ? this.MARK : this.MARK); put(pl.bat, pl.bat === M ? this.STAND : this.STRIKE); put(pl.run, this.OTHER); if (this.role === 'field') put(M, M.home_); if (Folk.w.y !== undefined) Folk.w.y = this.ground(Folk.w.x, Folk.w.v); Folk.w.h = this.role === 'bat' ? this.facing : this.facing + PI; this.nods(-.04, 1); },
  ends_(pl, why) { const S = pl.sides[pl.side]; pl.bat = pl.run = null; pl.carry = false; pl.state = 'after'; pl.t = 0; pl.held = true; pl.ball = null; pl.who = pl.with = null; this.stand(true); pl.script = pl.second ? this.finish(pl, why) : this.change(pl, why); pl.until = null; for (const [i, q] of pl.npcs.entries()) q.home_ = this.circle(i); },
  _after(T, w, pl) { for (const q of pl.npcs) if (this.drift(q, q.home_, T)) this.look(q, w.x, w.v, T); if (pl.script) this.steps(T, pl); },
  *change(pl, why) { yield .5; if (why === 'allOut') this.tell('allOut'); this.tell(pl.side ? 'targetUs' : 'targetThem', .1); yield () => this.quiet; yield .3; this.innings(pl, 1 - pl.side); },
  *finish(pl) {
    const [A, B] = pl.sides, d = A.runs - B.runs, M = this.ME; yield .4; if (d > 0) { for (const q of A.men) if (!q.me) q.cheer = 2.4; this.sound('shout'); } this.tell(d > 0 ? 'weWon' : d < 0 ? 'weLost' : 'tie', .1); yield () => this.quiet; if (d && (d > 0 ? B : A).men.some(q => q.name === 'Pintu') && (d > 0 ? A : B).men.some(q => q.name === 'Math sir')) { this.tell('tooFast'); yield () => this.quiet; } else if (!pl.ref && this.has('Physics sir') && this.has('Math sir')) { this.tell('sirs'); yield () => this.quiet; } if (pl.errs) { this.umpWords(pl); yield () => this.quiet; pl.errs = pl.ref ? [0, 0] : null; pl.ruled_ = 0; }
    const coin = this.owes && pl.npcs.includes(this.owes.who), l = ['One more match.', 'I’m going.', ...(coin ? ['Where’s my coin?'] : [])]; let i = yield* this.asks(pl, l); if (i === 2) { const back = random() < .5; Folk.say([this.owes.who.name, back ? 'Oh, sorry. Here you go.' : 'Oh. I lost it, sorry.']); if (back) { this.sound('coin'); this.coins = max(0, this.coins - 1); } this.owes = null; yield () => this.quiet; i = yield* this.asks(pl, l.slice(0, 2)); }
    if (i === 0 && pl.ref) { for (const S of pl.sides) { S.balls = undefined; S.runs = S.outs = 0; } this.innings(pl, 0); } else if (i === 0) { pl.again = true; for (const S of pl.sides) { S.balls = undefined; S.runs = S.outs = 0; } pl.coin = null; pl.drawnOnce = false; pl.state = 'meet'; pl.script = null; pl.t = 0; pl.carry = true; } else { this.tell('bye'); this.endMatch('leave'); }
  },

  // ---- Between the two ends ----
  lane(q, pl) { return q === pl.bat ? -.95 : -2.0; },
  /** How much longer than one run the others need until the ball is back at an end: over 0 it's safe. */
  spareTime(pl) { const b = pl.ball, q = b.back ? pl.with : pl.who; if (!q || pl.fly) return -1; const [x, v] = b.back ? [q.x, q.v] : b.hit && !b.bounces && b.to ? b.to : [b.x + b.vx * .8, b.v + b.vv * .8], t = b.back ? .35 : hypot(q.x - x, q.v - v) / 4.1 + .75, [a, z] = this.in(x, v), d = min(hypot(a - this.STUMPS, z), hypot(a - this.ONE, z)); return t + d / 17 + .2 - 17.2 / 5.3 - .2 - (pl.nerve || 0); },
  goes(pl) { if (pl.legging || pl.solo || !['live'].includes(pl.state) || pl.ball?.done || !pl.ball?.hit) return false; pl.legging = true; pl.legT = 0; for (const q of [pl.bat, pl.run]) q.in_ = false; pl.askRun = false; return true; },
  /** The player's word for a run: now, or one more while they are still running. */
  calls(pl) { if (pl.legging) pl.more = true; else if (this.goes(pl)) this.sound('swish', .3); },
  legs(T, pl) {
    const b = pl.ball, two = [pl.bat, pl.run], M = this.ME, me = two.includes(M); if (!b?.hit && !pl.legging) return; if (pl.state === 'live' && pl.t > .35 && !b.done && !pl.legging && !pl.solo) {
      const ok = this.spareTime(pl) > 0; if (!me) { if (ok) this.goes(pl); } else if (ok && !pl.called_ && pl.t > .55) { pl.called_ = pl.t; pl.askRun = true; this.tell('run', 0); } else if (pl.askRun && !ok && !(pl.askTill > pl.clock)) pl.askRun = false;
      if (me && pl.called_ && !pl.made && pl.t - pl.called_ > 1.3 && !pl.soloSaid) { pl.soloSaid = true; if (random() < .22) { const q = pl.bat === M ? pl.run : pl.bat; pl.solo = {q, t: 0}; } } }
    const at = (q, e) => this.out(this.ENDS[e], this.lane(q, pl)); if (pl.legging) {
      pl.legT += T; for (const q of two) { const pace = q.me ? 5.4 : q.look?.grey ? 4.7 : 5.3; q.in_ = this.run(q, ...at(q, 1 - q.end), pace, T, .3) || q.in_; if (q.in_ && !q.was_) q.inAt = pl.clock; q.was_ = q.in_; } if (two.every(q => q.in_)) { pl.legging = false; pl.made++; for (const q of two) { q.end = 1 - q.end; q.in_ = false; } if (pl.more && !b.done) { pl.more = false; this.goes(pl); } else if (me) pl.called_ = false; }
    } else if (pl.solo) { /* the classic: one sets off, the other stays */ const s = pl.solo, q = s.q; s.t += T; const back = s.t > 1.5; if (back && !s.said) { s.said = true; this.tell('alone', 0); } if (this.run(q, ...at(q, back ? q.end : 1 - q.end), 4.2, T, .3) && back) pl.solo = null; }
  },
  /** Who isn't home at that end when the wicket is broken. */
  caughtShort(pl, e) { if (pl.legging) { const q = [pl.bat, pl.run].find(q => 1 - q.end === e); return q && !q.in_ && abs(this.in(q.x, q.v)[0] - this.ENDS[e]) > .45 ? q : null; } if (pl.solo?.q.end === e && abs(this.in(pl.solo.q.x, pl.solo.q.v)[0] - this.ENDS[e]) > .6) return pl.solo.q; return null; },
  /** To the end where somebody has farther to go. */
  throwIn(q, pl) {
    const b = pl.ball, two = [pl.bat, pl.run], far = e => { if (pl.solo) return pl.solo.q.end === e ? 9 : 0; const z = two.find(z => (pl.legging ? 1 - z.end : z.end) === e); return pl.legging && !z.in_ ? abs(this.in(z.x, z.v)[0] - this.ENDS[e]) : 0; }, d = e => this.near(q, [e ? this.ONE : this.STUMPS, 0]), e = far(0) / 5 - d(0) / 18 > far(1) / 5 - d(1) / 18 ? 0 : 1, [x, v] = this.out(e ? this.ONE : this.STUMPS, .05), from = q.me ? [q.x + sin(q.h) * .3, q.y + 1.6, q.v + cos(q.h) * .3] : this.at(q, [.2, 1.8, .2]);
    const wild = !q.me && random() < (pl.wild ? .34 : .13), side = wild ? random() < .5 ? -1.2 : 1.2 : 0, [ox, ov] = this.way(0, side); /* now and then it's thrown past everybody */
    q.throw = .4; pl.fly = {wild, from, to: [x + ox, this.ground(x, v) + .55, v + ov], t: 0, long: max(.25, hypot(x - q.x, v - q.v) / (q.me ? 21 : 18)), end: e, by: q}; b.back = false; pl.with = null; this.sound('throw', 1, q); if (q.me) { pl.kick = .25; this.buzz(12); }
  },
  /** The throw comes in at one end. */
  flies(T, w, pl) {
    const b = pl.ball, f = pl.fly, M = this.ME; f.t += T; const u = f.t / f.long, k = min(1, u); [b.x, b.y, b.v] = [0, 1, 2].map(i => mix(f.from[i], f.to[i], k)); b.y += f.long * f.long * 4.9 * k * (1 - k); const mine = f.by !== M && (f.end && pl.p === M || !f.end && pl.keep === M); if (mine) { const t = f.long - f.t; if (!f.seen && f.long < .55) { f.long += .35; } f.seen = true; if (t < .9) this.ring('run', cl(.64 * (1 - t / .9), 0, 1)); pl.cat = {throw: true, t}; if (f.take === undefined && t > -.2) return; }
    if (k < 1 || f.aim && f.t < f.long + f.late) { if (k === 1 && !f.got) { f.got = true; const c = f.end ? pl.p : pl.keep; c.stab = .3; this.sound('catch', .7, b); } return; } if (!f.aim) this.ring(null); pl.cat = null; pl.fly = null; const c = f.end ? pl.p : pl.keep, near = f.aim ? f.aim === 'hands' : mine ? f.take : !f.wild && c && this.near(c, [f.end ? this.ONE : this.STUMPS, 0]) < 3, hit = f.aim ? f.aim !== 'miss' : near ? mine || random() < .9 : !f.wild && random() < .34, man = this.caughtShort(pl, f.end); if ((near || hit) && !pl.amb && this.closeRun(f.end, man)) { this.sound('stumps', 1, b); if (!f.end) this.stand(false, 0); b.back = true; pl.with = near ? c : f.by; return; }
    if (near || hit) { if (man || hit && pl.legging) { this.sound('stumps', 1, b); if (!f.end) this.stand(false, 0); } else this.sound('catch', .7, b); if (mine) { this.buzz(24); pl.kick = .4; } if (man) { b.back = true; pl.with = near ? c : f.by; pl.outMan = man; this.call('runout', 0); return; } if (near) { b.back = true; pl.with = c; c.pick = 0; c.hold_ = .2; if (!pl.legging && !pl.solo) this.settle(pl); else if (mine) c.hold_ = .1; return; } }
    /* nobody there: it goes on over the grass, and there is time for one more */ const d = hypot(f.to[0] - f.from[0], f.to[2] - f.from[2]) || 1; const fast = 7 + 3 * random(); Object.assign(b, {vx: (f.to[0] - f.from[0]) / d * fast, vv: (f.to[2] - f.from[2]) / d * fast, vy: 1.2, bounces: 1, rolls: false, back: false}); pl.who = null; b.way_ = null; if (!this.again(pl) && mine) this.tell('wentThrough', .1);
  },
  /** Nobody runs any more: what they ran counts. */
  settle(pl) { const b = pl.ball; if (b.done) return; const n = pl.made || 0; this.call(['dot', 'one', 'two', 'three'][min(3, n)], n); },

  // ---- Whoever fields ----
  /** Where the ball will be: [seconds, x, v, height], worked out anew four times a second. */
  ahead(pl) { const b = pl.ball; if (!b.way_ || pl.clock - b.wayT > .25 || pl.clock < b.wayT) { const q = {...b}, l = b.way_ = []; b.wayT = pl.clock; for (let i = 0; i <= 150; i++) { if (i % 3 === 0) l.push([i / 30, q.x, q.v, q.y - this.ground(q.x, q.v, q.y)]); if (q.rolls && hypot(q.vx, q.vv) < .1) break; this.step(q, 1 / 30, true); } } return b.way_; },
  /** When and where [m] can have the ball at the earliest: [seconds from now, x, v]. */
  soonest(m, pl) { const l = this.ahead(pl), past = pl.clock - pl.ball.wayT, pace = m.me ? 4.7 : m.look?.grey ? 3.9 : 4.5; for (const [t, x, v, h] of l) if (t >= past && h < 2 && (hypot(x - m.x, v - m.v) - .8) / pace <= t - past) return [t - past, x, v]; const [, x, v] = l.at(-1); return [max(l.at(-1)[0] - past, hypot(x - m.x, v - m.v) / pace), x, v]; },
  /** Whose ball it is: whoever can be there first. It is asked again and again, for a ball turns and people move. The player gets it when it's close between two, and always when it comes right past them: nobody runs in from far away and takes it from them. */
  whose(pl, men, w, behind) {
    const b = pl.ball, M = this.ME, mine = men.includes(M); if (mine && pl.who !== M && !b.khai) { const d = hypot(b.x - w.x, b.v - w.v), c = b.hit && !b.bounces ? this.comes(b, w) : null; if (d < 1.8 || c && c[0] < .95 && c[1] < 2.6) { pl.who = M; return; } }
    const end = this.ahead(pl).at(-1), out = !!b.khai || this.near({x: end[1], v: end[2]}, [0, 0]) > 13; if (pl.who === pl.p && (b.done || out)) pl.who = null; if (b.khai && pl.who || pl.who && pl.clock - (pl.whoT ?? -9) < .25) return; pl.whoT = pl.clock; const late = pl.state !== 'live' && b.done && hypot(b.x - w.x, b.v - w.v) > 12 || pl.t > 9, cost = m => m === M && late ? 99 : this.soonest(m, pl)[0] + (m === M ? M.slack > 1.3 ? 6 : -.6 : m === pl.p ? .4 : 0) + (m === pl.p && (b.done || out) ? 60 : 0) /* whoever bowls never goes for a ball that's far out */ + (m === pl.keep && m !== M ? behind ? -1.5 : 40 : 0) /* the keeper only leaves his stumps for what goes behind them */ - (m === pl.who ? .35 : 0); let best = null, least = 1e9; for (const m of men) { const c = cost(m); if (c < least) { least = c; best = m; } } pl.who = best;
  },
  /** All of them, also the player if the ball is theirs. */
  field(T, w) {
    const pl = this.play, b = pl.ball, M = this.ME, amb = pl.amb, mine = this.role === 'field' || this.role === 'bowl', go = pl.state === 'live' || pl.state === 'past' || pl.state === 'wait' && b && !b.back && !b.toss;
    const l = pl.cast.filter(q => q !== pl.errand?.q && !this.going(pl, q)); if (!go) { for (const q of l) if (!(q === pl.with && b?.back && !b.toss) && q.pick <= 0 && q.throw <= 0 && !q.cheer) { const on = pl.state === 'air' || pl.state === 'runup', stop = on && this.near(q, q.home_) < (q === pl.keep ? 1.2 : 4); if (stop) { q.go += (0 - q.go) * min(1, T * 7); if (q.st_) q.st_.go = false; } /* now everybody stands still and watches, whatever they were about to do */ if (stop || this.drift(q, q.home_, T, q === pl.keep)) { if (on || pl.state === 'ready') this.look(q, ...(b && pl.state === 'air' ? [b.x, b.v] : this.out(12, 0)), T); else if (b) this.look(q, b.x, b.v, T * .8); else this.gaze(q, T); } } return; }
    const men = [...l, pl.p], air = b.hit && !b.bounces && b.to, [tx, tv] = air ? b.to : [b.x + b.vx * .45, b.v + b.vv * .45], behind = this.in(tx, tv)[0] > this.STUMPS - .4; if (pl.who === pl.keep && !behind && !pl.who?.me && !b.khai && !b.back) pl.who = null; if (mine && !men.includes(M)) men.push(M); if (!b.back && !pl.fly || !pl.who) this.whose(pl, men, w, behind); const who = pl.who;
    for (const q of men) {
      if (q.me) continue; const d = hypot(b.x - q.x, b.v - q.v), h = b.y - q.y; if (q === pl.with && b.back) { this.decides(q, pl, T); continue; } if (b.back || pl.fly) { this.covers(q, pl, T); continue; }
      if (air && !b.done && !q.slip && who !== M && d < .9 && h < 2.4 && h > .2 && b.t > .25) { const sp = hypot(b.vx, b.vy, b.vv), skill = cl(1.0 - sp / 30, .25, .80); q.slip = 2; q.catch = .5; if (random() < skill * (!amb && pl.sides?.[pl.side].men.includes(q) ? .45 : 1)) { this.caught(q, pl); return; } this.fumble(b, pl, q); this.tell('dropped'); }
      if (q !== who) { this.covers(q, pl, T); continue; } if (b.khai) { if (this.run(q, ...b.khai.stand, 2.9, T)) { b.khai.at = true; this.look(q, ...b.khai.spot, T); q.seek = .3; } continue; }
      if (d < .8 && h < 1.1 && (b.bounces || !b.hit) && !q.slip) { if (hypot(b.vx, b.vv) > 11 && random() < .35) { q.slip = .7; continue; } this.picks(q, pl); return; } const [, mx, mv] = air || d < 2.2 ? [0, tx, tv] : this.soonest(q, pl); /* to where it will be, not after it */ this.run(q, mx, mv, (pl.state !== 'live' || b.done ? 2.9 : air ? 5.1 : 4.5) * (q.look?.grey ? .85 : 1), T, .3); /* only a ball that counts is worth a sprint */
    }
    if (mine) this.mine(T, w, pl);
  },
  /** The two at the stumps get ready for the throw, the others watch. */
  covers(q, pl, T) { const b = pl.ball, live = pl.state === 'live' && b.hit && !b.done; if (live && (q === pl.keep || q === pl.p) && this.run(q, ...this.out(...(q === pl.keep ? this.BY[0] : this.BY[1])), pl.legging ? 3.2 : 1.6, T) || !live || q !== pl.keep && q !== pl.p) { this.look(q, b.x, b.v, T); q.go += (0 - q.go) * min(1, T * 8); } },
  picks(q, pl) { if (!pl.amb && !q.me && this.closeCatch(q, pl, false)) return; const b = pl.ball; b.back = true; b.vx = b.vv = b.vy = 0; pl.with = q; q.pick = .35; q.hold_ = .5; },
  decides(q, pl, T) { const b = pl.ball; this.look(q, ...this.out(pl.legging ? 15 : 0, 0), T); if (pl.state !== 'live' || b.done || q.pick > 0) return; if (pl.legging || pl.solo) this.throwIn(q, pl); else if (q.hold_ <= 0) this.settle(pl); },
  caught(q, pl) { if (!pl.amb && !q.me && this.closeCatch(q, pl, true)) return; const b = pl.ball; b.vx = b.vv = b.vy = 0; b.back = true; pl.with = q; this.sound('catch', 1, b); pl.outMan = pl.bat; if (q.me) { pl.hitStop = Haunt.calm ? 0 : .14; pl.kick = 1; pl.perfFxVal = 1; this.buzz([40, 30, 60]); for (const z of pl.sides[1 - pl.side].men) if (!z.me) z.cheer = 2; this.sound('shout'); } const dived = q.me && SportDive.active; this.call(q.me ? 'caughtMe' : 'caught'); if (dived) this.fielding(); },
  fumble(b, pl, q) { b.vx *= -.14; b.vv *= -.14; b.vy = 1.6; b.bounces = 1; b.to = null; this.sound('catch', .5, b); if (q.me) { pl.kick = .6; this.buzz(18); } },

  // ---- The player in the field ----
  get input() { return hypot(Touch.x || 0, Touch.y || 0) > .15 || hypot(Pad.x || 0, Pad.y || 0) > .15 || ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].some(k => this.down.has(k)); },
  /** Where and when this ball comes nearest to the player: [seconds, how far beside them, how high]. */
  comes(b, w) { const q = {x: b.x, y: b.y, v: b.v, vx: b.vx, vy: b.vy, vv: b.vv}; let best = [9, 99, 0]; for (let t = 0; t < 1.6; t += .03) { const g = this.ground(q.x, q.v, q.y), h = q.y - g; if (h < .12 && t) break; const d = hypot(q.x - w.x, q.v - w.v); if (h < 2.25 && d < best[1]) best = [t, d, h, q.x, q.v]; q.x += q.vx * .03; q.v += q.vv * .03; q.y += q.vy * .03; q.vy -= 9.8 * .03; } return best; },
  /** The ball is the player's: their legs take them there, the hands are up to them. */
  mine(T, w, pl) {
    const b = pl.ball, M = this.ME, air = b.hit && !b.bounces && b.to; if (pl.who === M) M.had = true; if (pl.with === M && b.back) { if (pl.state === 'live' && !b.done && (pl.legging || pl.solo)) { this.aimOn(pl); return; } if (pl.state === 'live' && !b.done && !pl.legging && !pl.solo && (M.hold_ = (M.hold_ || 0) - T) <= 0) this.settle(pl); return; } if (b.back || pl.fly || pl.who !== M) { if (pl.cat && !pl.cat.throw) { pl.cat = null; this.ring(null); } return; }
    M.slack = this.input || SportDive.active || this.comes(b, w)[1] < 1.6 || hypot(b.x - w.x, b.v - w.v) < 2.2 ? 0 : (M.slack || 0) + T; /* nobody walks for them; if they stay where they are, somebody else goes: whose() */
    if (air && !b.done) {
      const [t, d, h] = this.comes(b, w), c = pl.cat; if (!c) { if (t < .95 && d < 3.3) pl.cat = {t, past: 0, d, hard: d > 1.1 || hypot(b.vx, b.vv) > 16}; } else if (!c.done) { c.past = t <= .03 ? c.past + T : 0; c.t = t; c.d = d; c.h = h; this.ring('run', cl(.64 * (1 - t / .95) + c.past * .67)); if (c.past > .2) { c.done = true; this.ring('miss'); pl.flash = .4; if (c.d < 2) this.tell('dropMe'); } }
    } else { if (pl.cat && !pl.cat.done) { pl.cat.done = true; this.ring('miss'); pl.flash = .4; } const d = hypot(b.x - w.x, b.v - w.v), h = b.y - this.ground(b.x, b.v, b.y); if (d < (SportDive.active ? 2.1 : 1.35) && h < 1.9 && !(M.slip > 0)) { const dived = SportDive.active; this.picks(M, pl); if (dived && pl.state === 'live') this.fielding(); M.hold_ = .9; this.sound('catch', .5, b); this.buzz(10); } } M.slip = max(0, (M.slip || 0) - T);
  },
  /** The one button in the field: catch, dive, throw. */
  grab(w) {
    const pl = this.play, b = pl.ball, M = this.ME, c = pl.cat, f = pl.fly; if (!b || SportDive.active) return; if (f && c?.throw) { if (f.take !== undefined) return; const e = f.t - f.long; if (e < -.5) return; f.take = abs(e) < .20 * this.kindly; this.ring(f.take ? 'good' : 'miss'); pl.flash = .3; if (f.take && e < 0) f.t = f.long; else if (!f.take) f.t = f.long; return; }
    if (b.back && pl.with === M) { if (pl.aimT) this.sends(pl); return; }
    if (c && !c.done) { const e = c.past > 0 ? c.past : -c.t; if (e < -.55) return; c.done = true; const ok = abs(e) <= (c.hard ? .15 : .21) * this.kindly + (pl.focusT > 0 ? .07 : 0), [, d, , x, v] = this.comes(b, w); if (c.d > .95) this.dives(w, (x ?? b.x) - w.x, (v ?? b.v) - w.v); this.ring(ok ? abs(e) < .07 ? 'perfect' : 'good' : 'miss'); pl.flash = .4; if (ok && d < 3.4) this.caught(M, pl); else if (c.d < 2) { M.slip = .5; this.fumble(b, pl, M); this.tell('dropMe'); } else this.tell('dropMe'); return; }
    if (pl.who === M && pl.state === 'live' && !b.back) { const d = hypot(b.x - w.x, b.v - w.v); if (d > .9 && d < 4) this.dives(w, b.x + b.vx * .2 - w.x, b.v + b.vv * .2 - w.v); }
  },
  dives(w, dx, dv) { const side = dx * cos(w.h) - dv * sin(w.h); SportDive.cd = 0; if (SportDive.trigger(w, dx, dv, side < 0 ? -1 : 1, true)) this.dust(w.x + dx * .4, w.v + dv * .4, 4, .7); },
  get kindly() { return (this.play?.over < 1 ? 1.3 : 1.1) * (Touch.on ? 1.2 : 1); },

  // ---- The player bowls ----
  // First where (look, or the walking keys), then how hard (hold and let go), and V for what it does on the way; a press at the line makes it exact, without one it goes all the same.
  KINDS_: [['Straight', 'quick', 8.5, 15.6], ['Swing in', 'into', 9, 13.6], ['Swing out', 'away', 9, 13.6], ['Off spin', 'off', 7.4, 11.4], ['Leg spin', 'leg', 7.4, 11.4]], // and how slow and how fast each can be
  /** The spot on the pitch, kept to where a ball makes sense. */
  aims(pl, w, T = 0) {
    const n = pl.nud ||= [0, 0], held = k => +this.down.has(k), side = cl(held('d') + held('arrowright') - held('a') - held('arrowleft') + (Pad.x || 0) + (Touch.x || 0), -1, 1), fwd = cl(held('w') + held('arrowup') - held('s') - held('arrowdown') + (Pad.y || 0) + (Touch.y || 0), -1, 1); n[0] += fwd * T * 3.2; n[1] -= side * T * 1.2;
    const l = 4.6 - (Math.asin(cl(this.lookUp, -1, 1)) + .10) * 13, z = -ang(w.h - this.facing - PI) * 8.5, len = cl(l - n[0], .9, 9), at = cl(z + n[1], -1, 1); n[0] = l - len; n[1] = at - z; return pl.spotB = [this.LINE - .4 - len, at, len];
  },
  /** Whom the bowler looks at, past the pitch: a press takes hold of them, the next one sends them where the look rests. The field stays like that for the innings. */
  places(pl, w, T) {
    const off = ang(w.h - this.facing - PI); if (!pl.shift) { let best = 1, who = null; if (abs(off) > .16) for (const q of pl.cast) { if (q.me || q === pl.keep || q === pl.errand?.q || q.off) continue; const d = hypot(q.x - w.x, q.v - w.v), e = abs(ang(atan2(q.x - w.x, q.v - w.v) - w.h)) / max(.07, .8 / d); if (e < best) { best = e; who = q; } } pl.eyed = who; return !!who; }
    const tilt = Math.asin(cl(this.lookUp, -1, 1)), held = k => +this.down.has(k), f = cl(held('w') + held('arrowup') - held('s') - held('arrowdown') + (Pad.y || 0) + (Touch.y || 0), -1, 1); pl.farF = cl((pl.farF || 0) + f * T * 7, -25, 25); const d = cl(1.6 / Math.tan(max(.03, -tilt)) + pl.farF, 2.5, 36); let [a, z] = this.in(w.x + sin(w.h) * d, w.v + cos(w.h) * d); a = cl(a, -17, 21); z = cl(z, -13.5, 7.8); if (a > -6 && a < 18 && abs(z) < 2.4) z = z < 0 ? -2.4 : 2.4; const [x, v] = this.out(a, z); if (!Own.place.hit(x, v, .25, this.ground(x, v))) pl.toF = [a, z]; return true;
  },
  shifts(pl) { const q = pl.shift, s = pl.toF; pl.shift = pl.eyed = pl.toF = null; if (!q || !s) return; const i = pl.spots?.indexOf(q.home_) ?? -1; if (i >= 0) pl.spots[i] = s; const far = this.near(q, s); q.home_ = s; q.st_ = {...q.st_, at: s, spot: s, go: true, slow: false, jog: far > 4, hurry: 3.3, lag: .2, rest: 12}; this.sound('tap'); if (far > 2 && random() < .6) { const l = ['Here?', 'Okay, going.', 'There? Okay.', 'In the sun. Thanks.', 'Nobody ever hits it there.', 'Fine, but I’m not running back.'], t = l.filter(t => t !== this.saidF)[floor(random() * (l.length - 1))]; this.saidF = t; Folk.say([q.name, t]); } },
  bowlPress(w, pl) { if (pl.state === 'wait') { this.flips(pl); return; } if (pl.state === 'ready' && !pl.loads && !pl.goB && (pl.shift || pl.eyed)) { if (pl.shift) this.shifts(pl); else { pl.shift = pl.eyed; pl.farF = 0; pl.toF = [...this.in(pl.shift.x, pl.shift.v)]; this.sound('tap'); } return; } if (pl.state === 'ready' && !pl.loads) { pl.loads = true; pl.pow = 0; pl.powUp = 1; pl.pressT = pl.clock; } else if (pl.state === 'runup' && !pl.let_) this.lets(w, pl); },
  /** Held, the power goes up and down again; a short tap is a middling ball. */
  loading(pl, T) { if (!pl.loads) return; pl.pow += pl.powUp * T / .95; if (pl.pow >= 1) { pl.pow = 1; pl.powUp = -1; } else if (pl.pow <= 0) { pl.pow = 0; pl.powUp = 1; } },
  bowlUp(w, pl) { if (!pl.loads) return; pl.loads = false; if (pl.state !== 'ready') return; if (pl.clock - pl.pressT < .17) pl.pow = .55; pl.goB = true; },
  lets(w, pl) { const a = this.in(w.x, w.v)[0], e = (a + 3.55) / 4.7; if (e < -.4) return; pl.let_ = {e, q: abs(e) < .075 * this.kindly ? 1 : abs(e) < .17 * this.kindly ? .75 : .5}; this.ring(pl.let_.q === 1 ? 'perfect' : pl.let_.q > .6 ? 'good' : 'miss'); pl.flash = .35; pl.arm = .55; },
  /** What leaves the player's hand. [exact]: as it is meant, for the marks on the ground. */
  myBall(pl, exact) { const [, k, lo, hi] = this.KINDS_[pl.kind], B = this.BALLS[k], pow = pl.pow ?? .55, q = exact ? 1 : pl.let_.q * (pow > .93 ? .85 : 1) /* all they have: harder to place */, [, at, len] = pl.spotB, wild = (1 - q) * .55; return {...B, k, mine: true, q, pow, pace: mix(lo, hi, pow) * (.9 + .1 * q), len: cl(len + (exact ? 0 : (random() - .5) * wild * 3), .8, 9), at: at + (exact ? 0 : (random() - .5) * wild * 1.6), swing: B.swing * 1.5 * q, turn: B.turn * 1.35 * (1.2 - .4 * pow) * q, wide: false}; },
  /** The way of it over the ground, points of light: how far it swings before the spot and turns after it. */
  way_(pl) { const s = pl.spotB, key = [s[0].toFixed(1), s[1].toFixed(2), pl.kind, pl.loads ? '' : (pl.pow ?? .55).toFixed(1)].join(); if (pl.wayK === key) return pl.wayL; pl.wayK = key; const [x, v] = this.out(-3.4, .5), b = this.aim([x, this.ground(x, v) + 1.95, v], [s[0], s[1]], this.myBall(pl, true)), l = pl.wayL = []; let was = -9; for (let i = 0; i < 400; i++) { this.step(b, 1 / 120, true); const [a] = this.in(b.x, b.v); if (a > this.STUMPS) break; if (a > s[0] - 3.6 && a - was > .42) { was = a; l.push([b.x, b.y, b.v, b.bounces > 0]); } } return l; },

  // ---- Every moment of it, for the player ----
  /** Where they stand and where they look, when the game leads them. Their own hands and eyes always win. */
  lead(T, w, pl) {
    const M = this.ME, r = this.role, s = pl.state, b = pl.ball, free = this.input, high = () => w.y + .4 + max(0, b.y - w.y - 1.4) /* the head follows the ball, not every time it bounces */, touch = Touch.on, turn = (h, tilt, k) => { const q = min(1, T * k); w.h = ang(w.h + ang(h - w.h) * q); this.nods(tilt, q); }, to = (x, v, y, k) => { const d = hypot(x - w.x, v - w.v); turn(atan2(x - w.x, v - w.v), cl(atan2(y - w.y - 1.5, max(1.5, d)), -.7, .7), k); }, calm = s === 'wait' || s === 'ready' || s === 'runup' || s === 'air' || s === 'past';
    if (pl.hWas !== undefined && abs(ang(w.h - pl.hWas)) > .003) { pl.lookT = pl.clock; pl.toPitch = false; } /* they turned their head themselves */ try { this.lead_(T, w, pl, {M, r, s, b, free, high, touch, turn, to, calm}); } finally { pl.hWas = w.h; }
  },
  lead_(T, w, pl, {M, r, s, b, free, high, touch, turn, to, calm}) {
    const looks = pl.clock - (pl.lookT ?? -9) < .8; if (free || s === 'air' || s === 'wait') M.slack = 0;
    if (s === 'meet') { const c = pl.coin; if (c?.t < 1.2 && !free) to(...(c.from ? [c.from[0], c.from[2]] : [c.by.x, c.by.v]), w.y + 1.3, 1.6); return; }
    if (pl.aimT) { /* a help towards the better end, until they move their head themselves */ const a = pl.aimT; if (pl.lookT > a.from) a.own = true; const q = this.marks_(pl).filter(z => z[3] === a.best).at(-1); if (!a.own && q) turn(atan2(q[0] - w.x, q[2] - w.v), -.03, 22); return; } if (looks && r !== 'bat' && s === 'live') return; /* nobody turns their head for them */
    if (r === 'bat' || r === 'run') {
      if (pl.mid) { /* to the other one in the middle */ const q = pl.bat === M ? pl.run : pl.bat, d = hypot(q.x - w.x, q.v - w.v); if (looks) pl.mid.own = true; if (!pl.mid.own) turn(atan2(q.x - w.x, q.v - w.v), d < 3 ? -.05 : -.03, d < 3 ? 5 : 3); pl.toPitch = true; return; }
      if (pl.legging) { pl.toPitch = true; if (looks) return; const e = 1 - M.end, h = e ? this.facing : this.facing + PI; if (!M.in_) turn(h, -.05, 4); else if (b && !b.back) to(b.x, b.v, b.y, 4); return; }
      if (s === 'live') { if (r === 'run' && (!touch || looks)) return; /* the runner looks where they like */ if (b && !b.khai && !(b.done && b.back)) to(b.x, b.v, high(), pl.t < .25 ? 3 : touch ? 6 : 4); return; }
      if (calm) { /* nobody walks for them: a ring shows where (cricket-place.js). Their head is turned once: to the ring, and to the bowler when they are there. */
        const home = this.place_(pl), d = this.near(w, home), out = r === 'bat' ? this.facing : this.facing + PI + .05; if (r === 'bat' && s !== 'wait' && s !== 'past') this.stay(w); if (looks) pl.toPitch = false; if (s === 'wait' && d > (r === 'bat' ? 3 : 2.6)) { pl.toPitch = true; const c = pl.call_; if (looks && c) c.own = true; if (c && !c.own) { const [x, v] = this.out(...home); turn(atan2(x - w.x, v - w.v), -.06, 3); } return; }
        if (r === 'bat' && touch) turn(out, -.06, s === 'past' ? 1 : 6); else if (pl.toPitch) { turn(out, -.06, 4); if (abs(ang(out - w.h)) < .04) pl.toPitch = false; } } return;
    }
    if (r === 'bowl') { if (s === 'wait') { /* till the others are ready they may walk about a little */ const c = pl.call_; if (c) { if (looks) c.own = true; if (!c.own) { const [x, v] = this.out(...this.MARK); turn(atan2(x - w.x, v - w.v), -.06, 3); } } else if (pl.face > 0) { pl.face = (pl.face || 0) - T; if (looks) pl.face = 0; else if (!pl.call_) turn(this.facing + PI, -.10, 4); } } else if (s === 'ready') { const k = min(1, T * 5), [x, v] = this.out(...this.MARK); w.x += (x - w.x) * k; w.v += (v - w.v) * k; } else if (s === 'live' && b && !b.back) to(b.x, b.v, high(), 4); else if (s === 'live' && pl.fly) to(b.x, b.v, b.y, 6); return; }
    if (pl.face > 0 && calm && (r === 'ump' || r === 'field')) { /* they have come to their place: to the pitch, once */ pl.face -= T; if (looks) pl.face = 0; else if (r === 'ump') turn(this.facing + PI - .05, -.05, 4); else to(...this.out(12, 0), w.y + 1.1, 4); return; } if (r === 'ump') { if (touch && s === 'runup' && pl.t < .7) turn(this.facing + PI - .05, -.05, 3); return; }
    if (r !== 'field') return; if (s === 'live' && b && (!b.back || pl.fly)) { const d = hypot(b.x - w.x, b.v - w.v); if (!b.khai && !(free && pl.who !== M)) to(b.x, b.v, max(b.y, w.y + .1), d < 2 ? 8 : 5); return; }
    if (calm && s !== 'past') { if (touch && !free && s === 'runup' && pl.t < .7) to(...this.out(12, 0), w.y + 1.1, 3); }
  },
  /** How fast they may walk in a match: in the field it's a run (main.js). */
  get walkPace() { const r = this.role; const pl = this.play; return r === 'bowl' && (pl.state === 'ready' || pl.state === 'runup') ? .001 /* the keys move the spot */ : r === 'bat' && (pl.state === 'air' || pl.state === 'runup' && pl.arm !== undefined) ? .001 /* now the keys are for the feet and the direction */ : r === 'field' ? pl.state === 'live' ? 4.5 : 2.3 : r === 'ump' || !r ? 2.1 : pl.state === 'wait' ? 2.6 : 1.85; },
  WORDS_: {bat: 'Batting', run: 'Batting', bowl: 'Bowling', field: 'Fielding', ump: 'Umpire'},
  /** One word at the bottom: what the player is now. */
  /** Where the ball goes: up and over, or along the grass. */
  SHOTS: {high: '<path d="M2 21h20"/><circle cx="4.5" cy="16.5" r="1.8"/><path d="M6.5 13C9 6.500 14 3.500 20 5"/><path d="m16.500 2 3.700 3-3.200 3.500"/>', low: '<path d="M2 21h20"/><circle cx="4.5" cy="16.5" r="1.8"/><path d="M9.500 16.500H21"/><path d="m17.500 13 3.500 3.500-3.500 3.500"/>'},
  roleWord() { const pl = this.play, r = pl && this.role, t = !r ? '' : r === 'field' && pl.keep === this.ME ? 'Keeper' : this.WORDS_[r] + (r === 'bowl' && (pl.state === 'ready' || pl.state === 'runup') ? ': ' + this.KINDS_[pl.kind][0] : '') + (r === 'bat' && !['line', 'turn', 'live'].includes(pl.state) ? this.high_ ? ': High shot' : ': Low shot' : ''); if (t === this.word_) return; this.word_ = t; let e = document.getElementById('cric-role'); if (!e) { e = Object.assign(document.createElement('div'), {id: 'cric-role'}); document.body.append(e); } e.hidden = !t; if (t) { const k = r === 'bat' && t !== this.WORDS_.bat ? this.high_ ? 'high' : 'low' : ''; if (k) { e.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${this.SHOTS[k]}</svg>`; e.ariaLabel = t; } else { e.textContent = t; e.ariaLabel = null; } /* a picture, not words, for the kind of shot (the owner) */ e.classList.toggle('pic', !!k); e.classList.remove('new'); void e.offsetWidth; e.classList.add('new'); } },
  /** The list of keys that counts now (keys.js). */
  get keyList() { const pl = this.play, r = this.role, s = pl.state; if (s === 'come' || s === 'hunt') return s; if (s === 'meet' || s === 'after') return pl.offer === 'coin' ? 'coin' : ''; if (s === 'line' || s === 'turn' || !r) return ''; if (this.inMid) return pl.mid.ask; if (r === 'bat' && s !== 'live') return 'cricket'; if (r === 'bat' || r === 'run') return s === 'live' ? 'running' : ''; if (r === 'ump') return this.umpCan(pl); if (r === 'bowl') return pl.aimT ? 'throwing' : pl.cat?.throw ? 'catching' : s === 'wait' && pl.held ? 'tossing' : s === 'ready' ? pl.shift ? 'place' : pl.eyed ? 'shift' : 'bowling' : s === 'runup' && !pl.let_ ? 'release' : ''; return pl.with === this.ME && (pl.legging || pl.solo) ? 'throwing' : pl.cat || pl.who === this.ME && s === 'live' && !pl.ball?.back ? 'catching' : ''; },
  /** Their eyes up (+) or down, a part [k] of the way: main.js counts the other way round. */
  nods(up, k) { Sprint.look(-up, k); },
  buzz(n) { if (!Haunt.calm && Touch.on) try { navigator.vibrate?.(n); } catch {} },
  has(n) { return !!this.play?.npcs.some(q => q.name === n); },
};
Object.defineProperties(Cricket, Object.getOwnPropertyDescriptors(CricketMatch));
