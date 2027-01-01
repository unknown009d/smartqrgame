'use strict';
// The stumps after they fell (the owner, 1 January: "someone with the bat pulls it up and hammer it with the bat for it to stand straight again"). Added to Cricket like cricket-match.js.
// play.fix_: q (one of the two who bat, never the player), n which stump, t since they took it. fell.up[i]: how far stump i stands again, fell.out[i]: how far it still sticks out of the earth. Everybody waits for it (settled, going).
const CricketStumps = (() => {
  const {fades, going, settled, how} = Cricket, LIFT = .75, HIT = .46, FAR = .46;
  return {
    /** Did this one fall, or does it only lean? */
    lies(i) { return abs(i * .1 - this.fell.z) < .14 || !i; },
    going(pl, q) { return !!pl?.fix_ && q === pl.fix_.q || going.call(this, pl, q); },
    settled(pl, T) { return pl.fix_ || pl.state === 'wait' && this.fell ? false : settled.call(this, pl, T); },
    fades(pl, T) { fades.call(this, pl, T); if (pl.fix_ || this.fell && pl.state === 'wait' && !pl.off_ && !pl.host_) this.fixes(pl, T); },
    fixes(pl, T) {
      const F = this.fell; if (!F || pl.state !== 'wait') { pl.fix_ = null; return; }
      const f = pl.fix_ ||= (() => { const l = [pl.bat, pl.run].filter(q => q && !q.me && !q.off && !q.leaving), q = l.sort((m, n) => this.near(m, [this.STUMPS, 0]) - this.near(n, [this.STUMPS, 0]))[0]; if (!q || F.t < .6) return null; F.up = {}; F.out = {}; return {q, n: -1, t: 0, all: 0, hits: 0}; })(); if (!f) { if (F.t > 3) this.stand(true); return; }
      const {q} = f; f.all += T; if (f.all > 25 || q.leaving || q.off) { pl.fix_ = null; this.stand(true); return; }
      const at = [this.STUMPS - FAR, f.n * .1 - .10]; /* the stump before the right hand */ if (!f.there || this.near(q, at) > .25) { if (!this.run(q, ...this.out(...at), this.near(q, at) > 7 ? 3 : 1.6, T, .08)) return; f.there = true; }
      q.go += (0 - q.go) * min(1, T * 9); q.h = ang(q.h + cl(ang(atan2(...this.way(1, 0)) - q.h), -6 * T, 6 * T)); if (f.n > 1) { if ((f.t += T) > .35) { pl.fix_ = null; this.stand(true); } return; }
      const lies = this.lies(f.n), lift = lies ? LIFT : .25, many = lies ? 3 : 1, was = f.t; f.t += T; F.up[f.n] = sm(cl((f.t - lift * .35) / (lift * .65))); F.out[f.n] ??= lies ? .11 : .03; f.hit = f.t > lift ? (f.t - lift) / HIT : -1;
      if (f.t > lift) { const a = floor((was - lift) / HIT + .5), b = floor((f.t - lift) / HIT + .5); if (b > a && b <= many && f.t - lift > HIT * .4) { F.out[f.n] = max(0, F.out[f.n] - (lies ? .11 : .03) / many); this.sound('knock', 1, q); const [x, v] = this.out(this.STUMPS, f.n * .1); this.dust(x, v, 2, .4); } }
      if (f.t > lift + many * HIT) { f.n++; f.t = 0; f.hit = -1; }
    },
    /** One stump as it is now: how far it lies, how high it sticks out. */
    stump(i, l) { const F = this.fell; return [l * (1 - (F.up?.[i] || 0)), (F.up?.[i] || 0) * (F.out?.[i] || 0)]; },
    how(p) {
      const pl = this.cur, f = pl?.fix_; if (!f || p !== f.q || !f.there || p.go > .3 || f.n > 1) return how.call(this, p);
      if (f.hit < 0) { const k = sin(PI * cl(f.t / (this.lies(f.n) ? LIFT : .25) * .5 + .25)), d = 1 - cl(f.t / LIFT); return {lean: .15 + .50 * d, drop: .05 + .30 * d * k, nod: .35, one: this.HIS.rest, arms: s => s < 0 ? [[.05, mix(.78, .22, d), .42], [-.28, .9, .2]] : null}; } /* down to it, the left hand pulls it up */
      const u = f.hit % 1, up = .30 * (u < .5 ? 1 - (u / .5) ** 2 : sm((u - .5) / .5)) /* slowly up, quickly down */, y = 1.50 + up; return {lean: .10, drop: .02 + .03 * (1 - up / .30), nod: .40, quick: true, one: [[.10, y, .38], [0, -1, .04], [0, 0, 1]], arms: s => s < 0 ? [[.02, y - .10, .38], [-.36, 1.2, .1]] : null};
    },
  };
})();
Object.defineProperties(Cricket, Object.getOwnPropertyDescriptors(CricketStumps));
