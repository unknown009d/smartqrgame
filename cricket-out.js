'use strict';
// Somebody is out (CRICKET_PLAN.md, "Out"; the owner, 1 January: "maybe I didn't see the player change the bat"). Added to Cricket like cricket-match.js.
// Before, the next one simply stood there with the bat. Now: a high one over the side and he goes down on his knees; anything else and it's "Shit!" and a low head. Then the next one comes, they meet, and the bat goes from hand to hand.
// play.off_: q who is out, n who comes (known once the ball is dead), big, t since it was called, give since they stand before each other, given. Everybody waits for it. The player is never moved: when they are out, this doesn't run.
const CricketOut = (() => {
  const {call, how, fades, settled, drift} = Cricket, HIGH = 4.5 /* metres up: a real one */, NEAR = 1.15, DOWN = {big: 3.3, low: 1.9};
  return {
    call(k, n) {
      const pl = this.play, was = pl?.ball?.done; call.apply(this, n === undefined ? [k] : [k, n]); const q = pl?.outMan; if (was || this.play !== pl || pl.state === 'claim' || !this.OUT.has(k) || !q || q.me || pl.call !== k) return;
      const big = (k === 'kerbOut' || k === 'drainOut') && (pl.top_ || 0) > HIGH; pl.off_ = {q, big, t: 0, give: 0}; pl.legging = false; q.cheer = 0; if (!big && !Folk.with && hypot(q.x - Folk.w.x, q.v - Folk.w.v) < 40) Folk.lines.unshift(.1, [q.name, this.one(Talk.cricket.outWord)]);
    },
    /** Who has a bat in their hands now. */
    holders(pl) { const o = pl.off_; return [...new Set(o && !o.given ? [o.q, pl.bat, pl.run].filter(q => q !== o.n) : [pl.bat, pl.run])]; },
    /** Is somebody busy with going or coming? Then nobody else tells them where to walk. */
    going(pl, q) { const o = pl?.off_; return !!o && (q === o.q || q === o.n && !o.given); },
    settled(pl, T) { return pl.off_ ? false : settled.call(this, pl, T); },
    drift(q, ...a) { return this.going(this.cur, q) ? false : drift.call(this, q, ...a); },
    fades(pl, T) { fades.call(this, pl, T); const b = pl.ball; if (!b?.hit) pl.top_ = 0; else pl.top_ = max(pl.top_ || 0, b.y - this.ground(b.x, b.v, b.y)); if (pl.off_ && pl.state !== 'claim') this.leavesIt(pl, T); },
    leavesIt(pl, T) {
      const o = pl.off_, {q, n} = o, b = pl.ball, still = z => { z.go += (0 - z.go) * min(1, T * 8); }, was = o.t; o.t += T; if (q.leaving || q.off || o.t > 45) { pl.off_ = null; return; }
      if (o.t < (o.big ? DOWN.big : DOWN.low)) { still(q); if (o.big && o.t < .7 && b) this.look(q, b.x, b.v, T); if (o.big && was < .95 && o.t >= .95) { this.dust(q.x, q.v, 4, .6); this.sound('scrape', .7, q); } return; }
      if (!n) { still(q); if (!pl.bat || pl.state === 'after') pl.off_ = null; return; } /* that was the last one */ if (n.me || n.leaving || n.off) { pl.off_ = null; return; }
      const d = hypot(q.x - n.x, q.v - n.v), busy = pl.with === n && !pl.held || pl.errand?.q === n; if (d > NEAR && !o.give) { if (!busy) this.run(n, q.x, q.v, d > 6 ? 2.6 : 1.5, T, NEAR - .1); else still(n); if (d > 2) this.run(q, n.x, n.v, 1.15, T, 1.6); else { still(q); this.look(q, n.x, n.v, T); } return; }
      still(q); still(n); this.look(q, n.x, n.v, T); this.look(n, q.x, q.v, T); const g = o.give; o.give += T; if (g === 0 && random() < .4 && !Folk.with && !Folk.now && !Folk.lines.length && hypot(q.x - Folk.w.x, q.v - Folk.w.v) < 25) Folk.say([n.name, this.one(Talk.cricket.batNext)]); if (g < .75 && o.give >= .75) { o.given = true; this.sound('tap', .7, n); } if (o.give > 1.25) pl.off_ = null;
    },
    how(p) {
      const pl = this.cur, o = pl?.off_; if (!o || p !== o.q && p !== o.n) return how.call(this, p); const H = this.HIS, up = sm(cl(o.give / .45));
      if (p === o.n) return o.given ? {one: this.blend(H.give, H.rest, sm(cl((o.give - .85) / .4))), nod: .1} : o.give ? {nod: .22, arms: s => s > 0 ? [[.16, mix(.84, 1.02, up), mix(.05, .44, up)], null] : null} : {}; if (o.given) return {nod: .2};
      if (o.t >= (o.big ? DOWN.big : DOWN.low)) return p.go < .3 ? {one: this.blend(H.rest, H.give, up), lean: .05, nod: .3} : {one: 'walk', nod: .35};
      if (o.big) { /* watches it go, then down on both knees, one hand over the face */ const k = sm(cl((o.t - .55) / .45)) * (1 - sm(cl((o.t - DOWN.big + .6) / .6))), h = sm(cl((o.t - .9) / .4)) * k; return {lean: .05 + .22 * k, drop: .45 * k, nod: mix(-.2, .55, k), feet: [[-.13, -.42 * k, 0], [.13, -.42 * k, 0]], one: [[.30, .865 - .02 * k, .12], [.08, mix(-.985, -.44, k), mix(.10, .89, k)], [1, 0, 0]], arms: s => s < 0 ? [[mix(-.24, -.05, h), mix(.84, 1.60, h), mix(.05, .05, h)], [-.36, 1.24, .16]] : null}; }
      const k = sm(cl((o.t - .15) / .35)) * (1 - sm(cl((o.t - DOWN.low + .45) / .45))); /* bends over, a hand on the knee, the head down */ return {lean: .40 * k, drop: .09 * k, nod: .55 * k, feet: [[-.17, .02, 0], [.17, -.02, 0]], one: H.rest, arms: s => s < 0 ? [[-.17, mix(.84, .66, k), mix(.05, .24, k)], [-.32, .95, .10]] : null};
    },
  };
})();
Object.defineProperties(Cricket, Object.getOwnPropertyDescriptors(CricketOut));
