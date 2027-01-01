'use strict';
// The player as the umpire (CRICKET_PLAN.md, "The umpire"; the owner, 1 January: "we can have an umpire simulation as well"). Added to Cricket like cricket-match.js.
// Two ways in: whoever is out may stand there for the rest of their own side's innings (asksUmp), or they walk up to the single stump while the others play and take it over (umpire): then play.ref is true and the player is in neither side.
// Every ball is theirs: claim() stops it; if it's close the bowler appeals ("Howzat!"), the player says on the wheel what they like. Whoever talks nonsense is laughed at, then shouted at, then left (temper). What really happened is known (truth), nobody is told; they only complain louder, and remember it at the end.
const CricketUmp = {
  UMP: [-6.5, -.42], // right behind the single stump, the line before them, beside the bowler's way
  /** Near the single stump while the others play. */
  offersUmp(w, try_) { if (!this.open || !this.game || !this.evening) return; const [x, v] = this.out(this.ONE, 0), y = this.ground(x, v); try_(x, v, y, 3.2, {p: [x, y + .9, v], text: 'Be the umpire', do: () => this.umpire(w)}); },
  umpire(w) {
    const g = this.game; if (!this.open || !g || Badminton.play || Volleyball.play || Carrom.play) return false; if (Bag.held) Bag.unequipAll?.(); const l = [...g.npcs], by = n => l.find(q => q.name === n), A = by('Math sir') || l[0], B = by('Physics sir') || l.find(q => q !== A), two = [{men: [A], cap: A}, {men: [B], cap: B}]; l.filter(q => q !== A && q !== B).sort((m, n) => (n === Folk.by.Pintu) - (m === Folk.by.Pintu)).forEach((q, i) => two[i % 2].men.push(q));
    this.game = null; this.fell = null; this.stand(true); Object.assign(w, {path: null, turnTo: undefined, go: 0}); SportDive.reset(); this.play = this.fresh(l[0], l.slice(1), {state: 'wait', evening: true, sides: two, caps: [A, B], npcs: l, bat: null, run: null, side: 0, overs: 5, ref: true, errs: [0, 0], ruled_: 0}); document.body.classList.add('playing-badminton', 'playing-cricket'); document.body.classList.remove('badminton-focus'); this.innings(this.play, 0); this.hud(); this.tell('umpStart'); return true;
  },
  /** The player is out: umpire for the rest of it, or sit down and it goes by in a short dark. */
  asksUmp(pl) {
    pl.state = 'after'; pl.until = null; for (const q of pl.npcs) q.home_ = this.in(q.x, q.v); pl.script = (function* () {
      yield 1; yield () => this.quiet; this.tell('beUmp', 0); const i = yield* this.asks(pl, ['Okay.', 'I’ll sit down.']); if (i) { this.rush(pl); return; } pl.umpOn = true; pl.errs ||= [0, 0]; pl.ruled_ ||= 0; pl.sent = true; pl.state = 'wait'; pl.t = 0; pl.held = true; pl.ball = null; pl.who = pl.with = null; this.goesOn(pl); this.arrange(pl);
    }).call(this);
  },
  // What the umpire does by themselves: call a no-ball while it is in the air (the front foot has to stay behind the line, pl.over_ says when it didn't).
  umpCan(pl) { const s = pl.state; return !pl.nb && !pl.claim && (s === 'runup' && pl.arm > .6 || s === 'air' || s === 'live' && pl.t < 1.3 && !pl.ball?.done) ? 'noball' : ''; },
  umpPress(pl) {
    const M = this.ME, c = this.umpCan(pl); if (c !== 'noball') return;
    pl.nb = {truth: !!pl.over_}; pl.ruled_ = (pl.ruled_ || 0) + 1; M.sign = {k: 'nb', t: 0}; Folk.say(['Me', 'No ball.']); if (!pl.over_) { this.tell('angry_foot', .3); if (pl.errs) pl.errs[1 - pl.side]++; }
  },
  /** After the ball: a no-ball is one run more and doesn't count as one of the six. Nobody called it? Whoever bats saw the foot. */
  nbDone(pl, S) { if (pl.nb) { pl.n--; pl.balls--; S.balls--; S.runs++; pl.runs++; pl.all++; } else if (pl.over_ && this.role === 'ump') { this.tell('foot', .4); if (pl.errs) pl.errs[pl.side]++; } pl.nb = null; pl.over_ = false; },
  /** The ball stands still until the umpire has said what it was: every one that counts (the owner: "I should be able to give out and tell 4 or 2 as I want"). [o]: k, truth, appeal (they want it out: the bowler goes down on his knees before the umpire), clear (everybody saw it), T (what it really was), plain (nothing to argue about: silence means play on), own (what a word does where it isn't the usual). */
  claim(pl, o) { const b = pl.ball; o.from = pl.state; pl.claim = o; b.done = true; pl.state = 'claim'; pl.t = 0; pl.until = null; pl.claimMan = pl.outMan; for (const q of [pl.bat, pl.run]) q.in_ = q.in_ || !pl.legging; if (o.appeal) for (const q of pl.sides[1 - pl.side].men) if (!q.me && q !== pl.p && random() < .6) q.cheer = 1.5; pl.script = this.ruling(pl, o); },
  _claim(T, w, pl) { const b = pl.ball, o = pl.claim; if (b && !b.back) this.roll(b, T); for (const q of pl.npcs) { q.go += (0 - q.go) * min(1, T * 8); if (q === pl.p || pl.t > .5) this.look(q, w.x, w.v, q === pl.p ? T * 2.2 : T); } if (pl.t < 1 && pl.claim?.appeal && !this.input) { const e = ang(atan2(pl.p.x - w.x, pl.p.v - w.v) - w.h); if (abs(e) < 2) w.h = ang(w.h + e * min(1, T * 3)); } if (pl.script) this.steps(T, pl); },
  /** After every ball the umpire may say anything (the owner, 1 January: "allow me all options after the ball is thrown"), and they answer to what really happened. o.T: what it really was, in the same words. */
  SIGNS: {'Out.': 'out', 'Wide.': 'wide', 'No ball.': 'nb', 'One.': 'two', 'Two.': 'two', 'Three.': 'two', 'Four.': 'four', 'Six.': 'six'}, RUNWORDS: ['Play on.', 'One.', 'Two.', 'Three.', 'Four.', 'Play on.', 'Six.'],
  /** What a word gives those who bat; an out is worth -5. */
  gives(s, o, pl) { const n = {'One.': 1, 'Two.': 2, 'Three.': 3, 'Four.': 4, 'Six.': 6}, real = o.T === 'Out.' || o.T === 'Not out.' ? pl.made || 0 : n[o.T] ?? (o.n_ || 0); return s === 'Out.' ? -5 : s === 'Wide.' ? 1 : s === 'No ball.' ? real + 1 : n[s] ?? real; },
  fits(s, o, pl) { return s === o.T || s === 'No ball.' && !!(pl.over_ || pl.nb) || s === 'Play on.' && o.T !== 'Wide.' && o.T !== 'Out.'; },
  /** One word of the umpire, and the ball is that. */
  rules_(pl, s, o) {
    const side = o.side || (pl.last?.turn < 0 ? 'kerb' : 'drain'), S = pl.sides[pl.side], made = () => { const n = pl.made || 0; this.call(['dot', 'one', 'two', 'three'][min(3, n)], n); }, still = () => { pl.outMan = null; if (o.own?.['Not out.']) o.own['Not out.'](); else if (o.own?.['Play on.']) o.own['Play on.'](); else if (o.k_ && !this.OUT.has(o.k_) && o.k_ !== 'wide') this.call(o.k_, o.n_); else made(); };
    if (s === 'No ball.') { pl.nb ||= {truth: !!pl.over_}; still(); return; } if (o.own?.[s]) { o.own[s](); return; } if (s === 'Out.') { pl.outMan = pl.claimMan || pl.bat; this.call(this.OUT.has(o.k_) ? o.k_ : 'caught'); return; } pl.outMan = null;
    if (s === 'Wide.') { pl.n--; pl.balls--; S.balls--; this.call('wide'); } else if (s === 'Six.') this.call('six'); else if (s === 'Four.') this.call(side + '4'); else if (s === 'Three.') this.call('three', 3); else if (s === 'Two.') this.call(o.k === 'rope' ? side + '2' : 'two', 2); else if (s === 'One.') this.call('one', 1); else still();
  },
  *ruling(pl, o) {
    const M = this.ME, V = s => this.gives(s, o, pl), fits = s => this.fits(s, o, pl), calm = o.appeal ? 'Not out.' : 'Play on.', first = ['Out.', calm, 'Wide.', 'No ball.', 'Runs.', 'I didn’t see it.'], more = ['One.', 'Two.', 'Three.', 'Four.', 'Six.', 'Back.'];
    const ask = function* (quick) { for (;;) { pl.patient = quick ? 6 : true; const i = yield* this.asks(pl, first, quick ? -1 : 5); if (i < 0) return ''; if (i !== 4) return i === 5 ? null : first[i]; quick = false; pl.patient = true; const n = yield* this.asks(pl, more, 5); if (n < 5) return more[n]; } }.bind(this);
    if (!o.plain) { yield o.appeal ? .15 : .3; if (o.appeal) { pl.p.appeal = 1; this.sound('shout', 1, pl.p); this.tell('howzat', 0); yield () => this.quiet; yield .25; } if ((!o.clear || !o.appeal) && Talk.cricket['ask_' + o.k] && (!o.clear || random() < .5)) { this.tell('ask_' + o.k, 0); yield () => this.quiet; } }
    let s = yield* ask(o.plain); const silent = s === ''; if (silent) s = calm; pl.ruled_++; pl.p.appeal = 0; if (s === null) { this.tell('unseen', .1); yield () => this.quiet; if (o.clear) this.cross(pl, o.plain ? .5 : 1); pl.claim = null; yield* this.temper(pl); this.again_(pl); return; }
    const show = () => { if (silent || s === 'Play on.') return; M.sign = {k: this.SIGNS[s] || 'no', t: 0}; Folk.say(['Me', s]); }, wrong = () => !fits(s); show(); if (wrong() || !o.plain) yield () => this.quiet;
    if (wrong()) {
      const silly = () => s === 'No ball.' ? 'angry_foot' : s === 'Out.' && o.plain ? 'sillyOut' : s === 'Wide.' && pl.ball.hit ? 'sillyWide' : V(s) > 3 && o.plain ? 'sillyRuns' : o.k === 'wide' ? V(s) < 1 && s !== 'Out.' ? 'angry_wideB' : 'angry_wide' : !o.clear && Talk.cricket['angry_' + o.k] ? 'angry_' + o.k : V(s) > V(o.T) ? 'angryP' : 'angryB';
      this.tell(pl.umpOn && V(s) > V(o.T) && random() < .5 ? 'own' : silly(), .1); yield () => this.quiet;
      if (random() < .45) { this.tell('sure', .1); const j = yield* this.asks(pl, ['Yes.', 'No. Wait.']); if (j) { const n = yield* ask(); if (n && n !== s) { s = n; show(); yield () => this.quiet; this.tell('flip', .1); } } else this.tell('fine', .1); yield () => this.quiet; }
    } else if (!o.plain && !o.clear && random() < .4) { this.tell('grumble', .1); yield () => this.quiet; } else if (pl.bribe === (V(s) > 0 ? pl.side : 1 - pl.side) && !o.plain && random() < .4) { this.tell('eggs', .1); yield () => this.quiet; } else if (!o.plain && random() < .25) { this.tell('agree', .1); yield () => this.quiet; }
    if (wrong()) { const d = V(s) - V(o.T); pl.errs[d > 0 ? 1 - pl.side : pl.side]++; this.cross(pl, (o.plain && abs(d) < 2 ? .6 : o.clear ? 1.5 : .6) + (abs(d) > 4 ? .5 : 0)); yield* this.temper(pl); if (this.play !== pl) return; } else pl.cross_ = max(0, (pl.cross_ || 0) - (o.plain ? .15 : .6));
    pl.patient = false; pl.claim = null; pl.ruled = true; pl.state = o.from; pl.ball.done = false; this.rules_(pl, s, o); pl.deadIn = o.plain ? .35 : max(pl.deadIn || 0, .6); pl.ball.done = true;
  },
  /** How much they have had of this umpire. It goes down again with every good call. */
  cross(pl, n) { pl.cross_ = (pl.cross_ || 0) + n; },
  /** First they joke, then they are angry, then one of them walks off, and then another one; after that nobody wants to go on. */
  *temper(pl) {
    const c = pl.cross_ || 0, gone = pl.gone_ || 0; if (c < 1.4) return; yield .2; if (c < 4) { this.tell('umpJoke', .1); yield () => this.quiet; return; } if (c < 6.5 && !pl.warned) { pl.warned = true; this.tell('umpMad', .1); yield () => this.quiet; return; }
    const q = gone < 2 && pl.cast.filter(q => this.cast.includes(q) && !pl.caps.includes(q) && q !== pl.keep && q !== pl.with && q !== pl.errand?.q && q !== pl.p)[0]; if (q) { pl.gone_ = gone + 1; pl.cross_ = 4.2; Folk.say([q.name, this.one(Talk.cricket.umpLeave)]); yield () => this.quiet; for (const l of [pl.npcs, pl.cast, pl.order, ...pl.sides.map(S => S.men)]) { const n = l.indexOf(q); if (n >= 0 && !(l === pl.order && n < pl.nextMan)) l.splice(n, 1); } q.appeal = q.cheer = 0; q.leaving = true; yield 1.2; this.tell('umpLeft', .1); yield () => this.quiet; return; }
    this.tell('umpStop', .1); yield () => this.quiet; yield .4; this.endMatch('leave');
  },
  /** Nobody knows: the same ball once more. */
  again_(pl) { const S = pl.sides[pl.side]; pl.n--; pl.balls--; S.balls--; pl.ruled = true; pl.nb = null; pl.over_ = false; pl.outMan = null; pl.made = 0; pl.legging = false; pl.state = 'past'; pl.deadIn = .3; },
  /** Before a call counts it is the umpire's, whatever it is. k_, n_: what it would be without them. */
  close_(k, n = 0) {
    const pl = this.play; if (this.role !== 'ump' || pl.ruled) return false; const out = this.OUT.has(k) && !(pl.nb && k !== 'runout'), o = {k_: k, n_: n, side: /^(kerb|drain)/.test(k) ? k.startsWith('kerb') ? 'kerb' : 'drain' : '', clear: random() < .6};
    if (k === 'six') Object.assign(o, {k: 'six', clear: true, T: 'Six.'}); else if (k === 'wide') Object.assign(o, {k: 'wide', clear: true, T: 'Wide.', own: {'Wide.': () => this.call('wide')}}); else if (out) Object.assign(o, {k: k.endsWith('Out') ? 'over' : k === 'runout' ? 'runout' : 'catch', appeal: true, clear: k.endsWith('Out') ? o.clear : true, T: 'Out.'});
    else if (/[24]$|^four$|^back$/.test(k)) Object.assign(o, {k: 'rope', clear: k === 'back' || o.clear, T: this.RUNWORDS[min(6, n)]}); else Object.assign(o, {k: 'plain', plain: true, clear: true, T: this.OUT.has(k) ? 'Play on.' : this.RUNWORDS[min(6, n)]}); this.claim(pl, o); return true;
  },
  /** The ball went past the bat to the keeper: wide, or did it touch something, or nothing at all? */
  closeBehind(off) {
    const pl = this.play; if (this.role !== 'ump' || pl.ruled) return false; const S = pl.sides[pl.side], dot = () => { pl.ball.done = true; }, wide = () => { pl.n--; pl.balls--; S.balls--; this.call('wide'); }; if (off >= 1.8) return false;
    if (off > .68) this.claim(pl, {k: 'wide', clear: abs(off - 1.05) > .25, T: off > 1.05 ? 'Wide.' : 'Play on.', own: {'Wide.': wide, 'Play on.': dot}}); else if (!pl.nb && off < .5 && pl.missE !== undefined && abs(pl.missE) < .4 && random() < .5) this.claim(pl, {k: 'edge', k_: 'caught', appeal: true, T: 'Not out.', own: {'Not out.': dot}}); else this.claim(pl, {k: 'plain', plain: true, clear: true, T: 'Play on.', own: {'Play on.': dot, 'Wide.': wide}}); return true;
  },
  /** A ball in somebody's hands: caught, or perhaps just after it bounced. */
  closeCatch(q, pl, caught) {
    if (this.role !== 'ump' || pl.ruled || pl.nb || !pl.ball.hit) return false; const b = pl.ball, h = b.y - this.ground(b.x, b.v, b.y), edge = pl.last?.edge; if (!caught && !(b.bounces === 1 && b.to && b.t - b.to[2] < .34 && b.to[2] > .35)) return false; b.vx = b.vv = b.vy = 0; b.back = true; pl.with = q; if (!caught) q.catch = .5;
    pl.outMan = pl.bat; this.claim(pl, {k: caught && edge ? 'edge' : 'catch', k_: 'caught', appeal: true, clear: caught && !edge && h > .8, T: caught ? 'Out.' : 'Not out.'}); return true;
  },
  /** The wicket is broken and somebody was near the line. [man]: who is really out. */
  closeRun(e, man) {
    const pl = this.play; if (this.role !== 'ump' || pl.ruled) return false; const d = man ? abs(this.in(man.x, man.v)[0] - this.ENDS[e]) : 0, z = man || [pl.bat, pl.run].find(q => pl.legging && q.in_ && 1 - q.end === e || !pl.legging && q.end === e && pl.made && pl.clock - (q.inAt || -9) < .6); if (!z) return false; const n = pl.made || 0, more = +!!pl.legging;
    pl.outMan = z; this.claim(pl, {k: 'runout', k_: 'runout', appeal: true, clear: d > 1.6, T: man ? 'Out.' : 'Not out.', own: {'Out.': () => { pl.outMan = z; this.call('runout', 0); }, 'Not out.': () => { const m = min(3, n + more); this.call(['dot', 'one', 'two', 'three'][m], m); }}}); return true;
  },
  /** One of the captains is generous before an over. */
  bribes(pl) { if (this.role !== 'ump' || pl.bribe !== undefined || random() > .4) return; pl.bribe = random() < .5 ? 0 : 1; this.tell(pl.bribe ? 'bribeD' : 'bribeC', .8); },
  /** What they think of the umpire, when it's over. */
  umpWords(pl) { if (!pl.errs || !pl.ruled_) return; const [a, b] = pl.errs; this.tell(a + b === 0 ? 'umpGood' : a > b + 1 ? 'umpForD' : b > a + 1 ? 'umpForC' : a + b > 2 ? 'umpBad' : 'umpOk', .2); },
  /** The umpire's arms: one up for out, both out for wide, a wave for four. */
  signs(arm) { const s = this.ME.sign, u = s.t, k = sm(cl(u / .18)) * (1 - sm(cl((u - 1.1) / .35))); if (s.k === 'out') arm(1, [.19 - .03 * k, -.52 + .72 * k, .46]); else if (s.k === 'six') for (const q of [-1, 1]) arm(q, [q * .20, -.52 + .76 * k, .40]); else if (s.k === 'nb') arm(1, [.24 + .22 * k, -.50 + .36 * k, .38]); else if (s.k === 'wide') for (const q of [-1, 1]) arm(q, [q * (.22 + .24 * k), -.50 + .40 * k, .46]); else if (s.k === 'two') arm(1, [.20, -.50 + .46 * k, .44]); else if (s.k === 'four') arm(1, [.16 + .16 * sin(u * 11) * k, -.50 + .32 * k, .48]); else for (const q of [-1, 1]) arm(q, [q * (.07 + .15 * abs(sin(u * 6))), -.50 + .22 * k, .46]); },
};
Object.defineProperties(Cricket, Object.getOwnPropertyDescriptors(CricketUmp));
