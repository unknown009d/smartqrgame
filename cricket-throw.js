'use strict';
// The player throws the ball in (CRICKET_PLAN.md, "The throw"; the owner, 1 January: they couldn't turn, and couldn't aim at the stumps or the bowler's hands). Added to Cricket like cricket-match.js.
// Whenever they have the ball and somebody is still running, everything slows down: they turn as they like, and the end they look at gets the ring, round the stumps or round the hands of whoever squats beside them. It closes once they look there; a press at the right moment.
// Stumps: a direct hit is the fastest, but only an exact one is sure. Hands: easier, and it takes them a moment more to break the stumps.
const CricketThrow = {
  SLOW: .22, CLOSE: .95, // how slow it gets; how long the ring takes, in real seconds
  BY: [[15.80, .58], [-4.85, .58]], // where the keeper and the bowler squat, beside the stumps
  /** Who is there to take it at this end. */
  taker(pl, e) { const q = e ? pl.p : pl.keep; return q && !q.me && !q.off && this.near(q, this.BY[e]) < 1.2 ? q : null; },
  /** How far somebody still has to run to this end, in metres. */
  short_(pl, e) { if (pl.solo) return pl.solo.q.end === e ? abs(this.in(pl.solo.q.x, pl.solo.q.v)[0] - this.ENDS[e]) : 0; if (!pl.legging) return 0; const z = [pl.bat, pl.run].find(q => 1 - q.end === e); return z && !z.in_ ? abs(this.in(z.x, z.v)[0] - this.ENDS[e]) : 0; },
  /** The end where there's more to win. */
  bestEnd(q, pl) { const d = e => this.near(q, [e ? this.ONE : this.STUMPS, 0]); return this.short_(pl, 0) / 5 - d(0) / 18 > this.short_(pl, 1) / 5 - d(1) / 18 ? 0 : 1; },
  /** Everything one can aim at: [x, height, v, end, 'hit' or 'hands']. */
  marks_(pl) { const l = []; for (const e of [0, 1]) { const [x, v] = this.out(e ? this.ONE : this.STUMPS, 0); l.push([x, this.ground(x, v) + .48, v, e, 'hit']); const q = this.taker(pl, e); if (q) l.push([...this.at(q, [0, .74, .44]), e, 'hands']); } return l; },
  /** The ball is in the player's hand. */
  aimOn(pl) {
    const M = this.ME; if (pl.aimT) return; for (const e of [0, 1]) if (this.near(M, [e ? this.ONE : this.STUMPS, 0]) < 2.2 && this.caughtShort(pl, e)) { this.toss_(pl, [...this.marks_(pl).find(q => q[3] === e && q[4] === 'hit')], 'hit'); return; } /* they stand right there */
    if (max(this.short_(pl, 0), this.short_(pl, 1)) < 1.5 || M.pick > .2) return; const best = this.bestEnd(M, pl); pl.aimT = {t: 0, u: 0, from: pl.clock, best, on: null}; Badminton.soundFocus(true);
  },
  aimOff(pl) { if (!pl.aimT) return; pl.aimT = null; this.ring(null); if (!(pl.focusT > 0)) Badminton.soundFocus(false); },
  /** In real seconds: what they look at, and the ring. */
  aimThrow(dt, w, pl) {
    const a = pl.aimT, b = pl.ball; if (pl.state !== 'live' || !b || b.done || pl.with !== this.ME || !(pl.legging || pl.solo)) { this.aimOff(pl); return; }
    a.t += dt; const was = a.on, off = q => abs(ang(atan2(q[0] - w.x, q[2] - w.v) - w.h)) - (was && was[3] === q[3] && was[4] === q[4] ? .006 : 0) - (Touch.on && q[4] === 'hands' ? .05 : 0), l = this.marks_(pl).sort((m, n) => off(m) - off(n)); a.on = off(l[0]) < (Touch.on ? .28 : .17) ? l[0] : null; a.show = a.on || l.find(q => q[3] === a.best);
    if (a.on || a.t > 3.2) a.u += dt; this.ring('run', cl(.64 * a.u / this.CLOSE)); if (a.u > this.CLOSE + .30) this.sends(pl, true);
  },
  /** A press, or the moment is over: it's thrown. */
  sends(pl, late) {
    const a = pl.aimT, M = this.ME, w = Folk.w; if (!a) return; const e = abs(a.u - this.CLOSE), K = this.kindly, f = pl.focusT > 0 ? .07 : 0, exact = !late && e < .075 * K + f, good = exact || !late && e < .21 * K + f, q = a.on; this.aimOff(pl);
    this.ring(exact ? 'perfect' : good ? 'good' : 'miss'); pl.flash = .4; if (!q) { /* where they looked, and nobody is there */ const d = 24, x = w.x + sin(w.h) * d, v = w.v + cos(w.h) * d; this.toss_(pl, [x, this.ground(x, v) + .5, v, a.best, 'hit'], 'miss'); return; }
    let how = q[4]; if (how === 'hit' && !exact) how = good && random() < .5 ? 'hit' : good && this.taker(pl, q[3]) ? 'hands' : 'miss'; else if (how === 'hands' && !good) how = random() < (late ? .5 : .25) ? 'hands' : 'miss'; const at = how === 'hands' ? this.marks_(pl).find(z => z[3] === q[3] && z[4] === 'hands') || q : q, to = [...at]; if (how === 'miss') { const d = (random() < .5 ? -1 : 1) * (1.3 + 1.1 * random()); to[0] += cos(w.h) * d; to[2] -= sin(w.h) * d; }
    this.toss_(pl, to, how); if (exact) pl.perfFxVal = max(pl.perfFxVal || 0, .7); void M;
  },
  toss_(pl, to, aim) { const M = this.ME, b = pl.ball, from = [M.x + sin(M.h) * .3, M.y + 1.6, M.v + cos(M.h) * .3]; M.throw = .4; pl.fly = {from, to: to.slice(0, 3), t: 0, long: max(.22, hypot(to[0] - M.x, to[2] - M.v) / 23), end: to[3], by: M, aim, late: aim === 'hands' ? .22 : 0}; b.back = false; pl.with = null; this.sound('throw', 1, M); pl.kick = .25; this.buzz(12); },
  /** The throw went past and nobody stands behind it: the one who bats often shouts "Again! Again!" and they run once more, whether it's wise or not; three times at most. If the player bats, their partner only shouts. Returns whether somebody did. */
  again(pl) {
    const b = pl.ball, n = pl.wild = (pl.wild || 0) + 1, me = pl.bat === this.ME || pl.run === this.ME; if (b.done || pl.solo || n > 3 || random() > (n === 1 ? .70 : .65)) return false; pl.t = min(pl.t, 4); pl.soloSaid = true; pl.called_ = pl.t; this.tell(me ? 'againN' : n > 1 ? 'again2' : 'again', 0);
    if (me) { pl.askRun = true; pl.askTill = pl.clock + 2.2; } else if (pl.legging) pl.more = true; else this.goes(pl); if (n > 1) for (const q of pl.npcs) if (q !== pl.bat && q !== pl.run && q !== pl.who && random() < .7) q.cheer = 1.2; return true;
  },
  /** The ring is round what they aim at; if that's out of sight, at the side where it is. */
  ringAt(pl, w, cam) {
    const a = pl.aimT, e = document.getElementById('badm-qte'), m = a?.show; if (!m || !e) return; const p = Renderer.project(cam, m[0], m[1] - w.y, m[2]), side = ang(atan2(m[0] - w.x, m[2] - w.v) - w.h), seen = p[2] > .2 && abs(p[0]) < .86; e.style.left = `${(50 + 50 * (seen ? p[0] : side > 0 ? .86 : -.86)).toFixed(1)}%`; e.style.top = `${(50 - 50 * (seen ? cl(p[1], -.6, .7) : 0)).toFixed(1)}%`;
  },
  /** Beside the stumps, low, both hands out for the ball. */
  squats(p, pl) {
    const b = pl.ball; if (pl.amb || pl.state !== 'live' || !b?.hit || b.done || p !== pl.keep && p !== pl.p || p === pl.with || p.go > .3) return null; const e = +(p === pl.p); if (this.near(p, this.BY[e]) > 1.2) return null;
    const k = p.stab > 0 ? sin(PI * cl(1 - p.stab / .3)) : 0; return {lean: .36, drop: .42, nod: -.20, quick: k > 0, feet: [[-.27, .08, 0], [.27, -.04, 0]], arms: s => [[s * (.11 - .04 * k), .74 - .18 * k, .44 + .10 * k], [s * .36, .78, .12]]};
  },
};
Object.defineProperties(Cricket, Object.getOwnPropertyDescriptors(CricketThrow));
