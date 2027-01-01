'use strict';
// Pintu and the ground (CRICKET_PLAN.md, "Pintu asks"; the owner, 1 January: "if he sees me in the field he will try to ask me do I wanna play and take me in always"). Added to Cricket like cricket-match.js.
// He runs there straight from the Startup room when the others begin (pintu-talk.js: cricketAt, AT.pitch). While the others play and the player stands on the grass, he comes over between two balls and asks; yes, and new sides are made where they stand, without a cut. After a no he asks again, but not at once.
// game.host_: t since he set off, asked. going() keeps everybody else's hands off him meanwhile.
const CricketAsk = (() => {
  const {gameTick, going, settled} = Cricket, AGAIN = 75, SEES = 45;
  return {
    askIn: 2,
    /** Inside the edges of the ground. */
    onGround(x, v) { const P = this.round_ ||= this.EDGES.flatMap(([, l]) => l.slice(0, -1)); let on = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [c, d] = P[j]; if (b > v !== d > v && x < (c - a) * (v - b) / (d - b) + a) on = !on; } return on; },
    going(pl, q) { return !!pl?.host_ && q === Folk.by.Pintu || going.call(this, pl, q); },
    settled(pl, T) { return pl.host_ ? false : settled.call(this, pl, T); },
    gameTick(dt, w) { gameTick.call(this, dt, w); if (this.game) this.hosts(min(dt, .05), w); },
    /** Is the player somebody who could be asked now? */
    free_(w) { return this.open && !w.f && this.onGround(w.x, w.v) && !Folk.with && this.quiet && !Seat.on && !Desk.on && !Badminton.play && !Volleyball.play && !Carrom.play; },
    hosts(T, w) {
      const g = this.game, P = Folk.by.Pintu, h = g.host_; if (!g.npcs.includes(P)) return;
      if (!h) {
        if (!this.onGround(w.x, w.v)) { this.askIn = min(this.askIn, 2); return; } if ((this.askIn -= T) > 0 || g.state !== 'wait' || g.off_ || g.fix_ || this.fell || g.mid || P.road || g.with === P || g.who === P && !g.held || g.errand?.q === P || P.throw > 0 || P.pick > 0 || !this.free_(w)) return;
        const d = hypot(P.x - w.x, P.v - w.v); if (d > SEES || Folk.blocked(w, P.x, P.v, P.y)) return; g.host_ = {t: 0}; if (d > 9) Folk.say(['Pintu', this.one(Talk.cricket.sees)]); return;
      }
      if (h.asked) { if (!Folk.with && !Folk.now && !Folk.lines.length) { g.host_ = null; this.askIn = AGAIN; } return; } if (Folk.with) return;
      h.t += T; if (h.t > 20 || !this.onGround(w.x, w.v)) { g.host_ = null; this.askIn = 8; return; }
      const d = hypot(P.x - w.x, P.v - w.v); if (d > 2.1) { this.within(g, () => this.run(P, w.x, w.v, d > 5 ? 3.6 : 1.6, T, 1.9)); return; }
      P.go += (0 - P.go) * min(1, T * 8); this.look(P, w.x, w.v, T); if (!this.free_(w)) return;
      const q = this.one(Object.keys(Talk.cricket.wantPlay)); for (const s of [0, 1, 2]) Folk.told.delete(q + s); h.asked = true; Folk.faces(P, w, 9, ['Pintu', q]);
    },
  };
})();
Object.defineProperties(Cricket, Object.getOwnPropertyDescriptors(CricketAsk));
// what can be answered: like the other things Pintu asks (Answers)
Talk.cricket.sees = ['Bro! Wait there!', 'You’re here! Wait!', 'Bro! One minute!'];
Talk.cricket.wantPlay = {
  'Do you want to play?': [['Yes.', ['', 'Good! Come with me.'], {deed: 'cricket'}], ['Not now.', ['', 'Okay. I’ll ask you again.']], ['I’m only watching.', ['', 'You see it better from inside.']]],
  'We need one more. Are you playing?': [['Okay, I’m in.', ['', 'One more! Make new teams!'], {deed: 'cricket'}], ['Ask somebody else.', ['', 'I asked the dog. He only wants the ball.']], ['Maybe later.', ['', 'Later it’s dark.']]],
  'Bro, come and play. You can bat first.': [['Bat first? Okay.', ['', 'Yes! If we win the toss. Come.'], {deed: 'cricket'}], ['I’ll only lose the ball.', ['', 'Everybody loses the ball here.']], ['Not today.', ['', 'You always say that. I’ll ask again.']]],
  'You’re standing on the ground anyway. Want to play?': [['True. Let’s play.', ['', 'See? Easy. Come.'], {deed: 'cricket'}], ['I’m only walking.', ['', 'Then walk a bit faster. That’s called fielding.']], ['No, thank you.', ['', 'Okay. But watch your head.']]],
};
Object.assign(Answers, Talk.cricket.wantPlay);
