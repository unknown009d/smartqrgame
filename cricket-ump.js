'use strict';
// The player as the umpire (CRICKET_PLAN.md, "The umpire"; the owner, 1 January: "we can have an umpire simulation as well"). Added to Cricket like cricket-match.js.
// Two ways in: whoever is out may stand there for the rest of their own side's innings (asksUmp), or they walk up to the single stump while the others play and take it over (umpire): then play.ref is true and the player is in neither side.
// Only what is close is asked: claim() stops the ball, one side shouts, the player decides on the wheel. What really happened is known (truth), nobody is told; they only complain louder, and remember it at the end.
const CricketUmp = {
  UMP: [-7.2, -.75], // behind the single stump, beside the bowler's way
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
  /** Something close: the ball stands still until it is decided. [o]: k, truth, yes, no, bat (true: yes is good for those who bat), says. */
  claim(pl, o) { const b = pl.ball; o.from = pl.state; pl.claim = o; b.done = true; pl.state = 'claim'; pl.t = 0; pl.until = null; if (!o.bat) for (const q of pl.sides[1 - pl.side].men) if (!q.me && random() < .7) q.cheer = 1.5; pl.script = this.ruling(pl, o); },
  _claim(T, w, pl) { const b = pl.ball; if (b && !b.back) this.roll(b, T); for (const q of pl.npcs) { q.go += (0 - q.go) * min(1, T * 8); if (pl.t > .5) this.look(q, w.x, w.v, T); } if (pl.script) this.steps(T, pl); },
  *ruling(pl, o) {
    const M = this.ME, words = o.says, good = yes => yes === o.bat ? pl.side : 1 - pl.side; /* the side that likes it */ yield .25; this.sound('shout', 1, pl.keep || pl.p); this.tell('ask_' + o.k, 0); yield () => this.quiet;
    let i = yield* this.asks(pl, [...words, 'I didn’t see it.'], 2); pl.ruled_++; if (i === 2) { this.tell('unseen', .1); yield () => this.quiet; this.again_(pl); return; } M.sign = {k: o.sign?.[i] || (i ? 'no' : 'out'), t: 0}; Folk.say(['Me', words[i]]); yield () => this.quiet;
    const wrong = () => (i === 0) !== o.truth, own = () => pl.umpOn && good(i === 0) === 0; if (wrong() || random() < .4) { this.tell((own() && random() < .5 ? 'own' : wrong() ? 'angry_' : 'grumble') + (wrong() && !(Folk.lines.length) ? o.k : ''), .1); if (!Folk.lines.length && !Folk.now) this.tell(wrong() ? 'angry' : 'grumble', .1); yield () => this.quiet; if (random() < (wrong() ? .55 : .2)) { this.tell('sure', .1); const j = yield* this.asks(pl, ['Yes.', 'No. Wait.']); if (j) { i = 1 - i; M.sign = {k: o.sign?.[i] || (i ? 'no' : 'out'), t: 0}; Folk.say(['Me', words[i]]); yield () => this.quiet; this.tell('flip', .1); } else this.tell('fine', .1); yield () => this.quiet; } }
    else if (pl.bribe === good(i === 0) && random() < .5) { this.tell('eggs', .1); yield () => this.quiet; }
    if (wrong()) pl.errs[1 - good(i === 0)]++; pl.ruled = true; pl.state = o.from; pl.ball.done = false; if (i) o.no(); else o.yes(); pl.deadIn = max(pl.deadIn || 0, .6); if (!pl.ball.done) { pl.ball.done = true; }
  },
  /** Nobody knows: the same ball once more. */
  again_(pl) { const S = pl.sides[pl.side]; pl.n--; pl.balls--; S.balls--; pl.ruled = true; pl.outMan = null; pl.made = 0; pl.legging = false; pl.state = 'past'; pl.deadIn = .3; },
  /** Before a call counts: is it one of those somebody argues about? */
  close_(k) {
    const pl = this.play; if (this.role !== 'ump' || pl.ruled || pl.claim_) return false; const four = k === 'drain4' || k === 'kerb4', two = k === 'drain2' || k === 'kerb2', side = k.startsWith('kerb') ? 'kerb' : 'drain', b = pl.ball;
    if ((four || two) && random() < .5) { this.claim(pl, {k: 'rope', truth: four, bat: true, says: ['Four.', 'Two.'], sign: ['four', 'no'], yes: () => this.call(side + '4'), no: () => this.call(side + '2')}); return true; }
    if ((k === 'kerbOut' || k === 'drainOut') && random() < .5) { this.claim(pl, {k: 'over', truth: true, bat: false, says: ['Out.', 'Four.'], sign: ['out', 'four'], yes: () => this.call(k), no: () => { pl.outMan = null; this.call(side + '4'); }}); return true; }
    return false;
  },
  /** The ball went past the bat to the keeper: wide, or did it touch something? Returns whether they argue. */
  closeBehind(off) {
    const pl = this.play; if (this.role !== 'ump' || pl.ruled) return false; const S = pl.sides[pl.side], dot = () => { pl.ball.done = true; pl.deadIn = .6; };
    if (off > .68 && off < 1.8) { this.claim(pl, {k: 'wide', truth: off > 1.05, bat: true, says: ['Wide.', 'Not wide.'], sign: ['wide', 'no'], yes: () => { pl.n--; pl.balls--; S.balls--; this.call('wide'); pl.deadIn = 1; }, no: dot}); return true; }
    if (off < .5 && pl.missE !== undefined && abs(pl.missE) < .4 && random() < .5) { this.claim(pl, {k: 'edge', truth: false, bat: false, says: ['Out.', 'Not out.'], yes: () => { pl.outMan = pl.bat; this.call('caught'); }, no: dot}); return true; } return false;
  },
  /** A ball in somebody's hands: off the edge, or taken low over the grass, or just after it bounced. */
  closeCatch(q, pl, caught) {
    if (this.role !== 'ump' || pl.ruled || !pl.ball.hit) return false; const b = pl.ball, h = b.y - this.ground(b.x, b.v, b.y), edge = pl.last?.edge; if (caught ? !(edge || h < .8) || random() < .25 : !(b.bounces === 1 && b.to && b.t - b.to[2] < .34 && b.to[2] > .35)) return false; b.vx = b.vv = b.vy = 0; b.back = true; pl.with = q; if (!caught) q.catch = .5;
    this.claim(pl, {k: caught && edge ? 'edge' : 'catch', truth: caught, bat: false, says: ['Out.', 'Not out.'], yes: () => { pl.outMan = pl.bat; this.call('caught'); }, no: () => { pl.outMan = null; const n = min(3, pl.made || 0); this.call(['dot', 'one', 'two', 'three'][n], n); }}); return true;
  },
  /** The wicket is broken and somebody was near the line. [man]: who is really out. */
  closeRun(e, man) {
    const pl = this.play; if (this.role !== 'ump' || pl.ruled) return false; const d = man ? abs(this.in(man.x, man.v)[0] - this.ENDS[e]) : 0, z = man || [pl.bat, pl.run].find(q => pl.legging && q.in_ && 1 - q.end === e || !pl.legging && q.end === e && pl.made && pl.clock - (q.inAt || -9) < .6); if (!z || d > 3) return false; const n = pl.made || 0;
    this.claim(pl, {k: 'runout', truth: !!man, bat: false, says: ['Out.', 'Not out.'], yes: () => { pl.outMan = z; this.call('runout', 0); }, no: () => { pl.outMan = null; const m = min(3, n + +!!pl.legging); this.call(['dot', 'one', 'two', 'three'][m], m); }}); return true;
  },
  /** One of the captains is generous before an over. */
  bribes(pl) { if (this.role !== 'ump' || pl.bribe !== undefined || random() > .4) return; pl.bribe = random() < .5 ? 0 : 1; this.tell(pl.bribe ? 'bribeD' : 'bribeC', .8); },
  /** What they think of the umpire, when it's over. */
  umpWords(pl) { if (!pl.errs || !pl.ruled_) return; const [a, b] = pl.errs; this.tell(a + b === 0 ? 'umpGood' : a > b + 1 ? 'umpForD' : b > a + 1 ? 'umpForC' : a + b > 2 ? 'umpBad' : 'umpOk', .2); },
  /** The umpire's arms: one up for out, both out for wide, a wave for four. */
  signs(arm) { const s = this.ME.sign, u = s.t, k = sm(cl(u / .18)) * (1 - sm(cl((u - 1.1) / .35))); if (s.k === 'out') arm(1, [.19 - .03 * k, -.52 + .72 * k, .46]); else if (s.k === 'wide') for (const q of [-1, 1]) arm(q, [q * (.22 + .24 * k), -.50 + .40 * k, .46]); else if (s.k === 'four') arm(1, [.16 + .16 * sin(u * 11) * k, -.50 + .32 * k, .48]); else for (const q of [-1, 1]) arm(q, [q * (.07 + .15 * abs(sin(u * 6))), -.50 + .22 * k, .46]); },
};
Object.defineProperties(Cricket, Object.getOwnPropertyDescriptors(CricketUmp));
