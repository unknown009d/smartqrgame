'use strict';
// Where everybody stands, and what they do while they wait (CRICKET_PLAN.md, "Places"; the owner, 1 January: fielders changed places far too often, the player was moved by the game, the bowler stood frozen). Added to Cricket like cricket-match.js.
const CricketPlace = {
  /** Who doesn't bat or bowl, fields, and keeps the same place for the whole innings. Only the one who has bowled takes the place of the one who bowls now; the player always gets their own back. posts: whoever -> which of the spots. */
  arrange(pl) {
    const M = this.ME, S = pl.spots ||= this.SPOTS.map(q => [...q]), P = pl.posts ||= new Map(), r = this.role, l = pl.npcs.filter(q => q !== pl.p && q !== pl.bat && q !== pl.run), all = r === 'field' ? [M, ...l] : l; for (const q of [...P.keys()]) if (!all.includes(q)) P.delete(q);
    if (r === 'field') { const i = pl.mineAt ??= 1, was = l.find(q => P.get(q) === i); if (P.get(M) !== i) { if (was) P.delete(was); P.set(M, i); } } if (r === 'ump') M.home_ = this.UMP;
    const free = () => S.map((_, i) => i).filter(i => ![...P.values()].includes(i)); for (const i of free()) { /* each empty place, the keeper's first, to whoever has none and is nearest */ const q = all.filter(q => !P.has(q)).sort((m, n) => this.near(m, S[i]) - this.near(n, S[i]))[0]; if (q) P.set(q, i); } if (![...P.values()].includes(0) && l.length) P.set(l.at(-1), 0);
    for (const [i, q] of all.entries()) q.home_ = S[P.get(q) ?? i % S.length]; pl.cast = l; if (pl.p !== M) pl.p.home_ = [-1.2, 1.5]; pl.keep = [...P].find(([, i]) => i === 0)?.[0] || l[0];
  },
  /** Where the player belongs just now. */
  place_(pl) { const r = this.role; return r === 'bat' ? this.STAND : r === 'run' ? [this.ENDS[1] - .2, -1.9] : r === 'bowl' ? this.MARK : this.ME.home_; },
  NEAR: {bat: 3, run: 2.6, bowl: 1.1, field: 3.2, ump: 3.2},
  /** Is the player where they should stand? Nobody ever moves them (the owner: "give them freedom"): a ring on the ground shows the place, after a moment somebody calls them, and everybody waits. Whoever doesn't go is laughed at, and they play all the same; if they should bowl, somebody else does. */
  called(pl, T) {
    const r = this.role, M = this.ME, watch = r === 'field' || r === 'ump'; if (pl.amb || !this.NEAR[r] || watch && !pl.sent) { pl.call_ = null; return true; } if (pl.mid) return false; const d = this.near(Folk.w, this.place_(pl)), c = pl.call_ || {best: d, idle: 0, said: false, r};
    if (d < (c.said && watch ? 1.5 : this.NEAR[r]) || pl.lazy === pl.over && r !== 'bowl') { if (pl.call_) pl.face = 1.2; pl.sent = false; pl.call_ = null; return true; } if (!pl.call_ || c.r !== r) { pl.call_ = {best: d, idle: 0, said: false, r}; return false; }
    if (d < c.best - .25) { c.best = d; c.idle = 0; } else c.idle += T; const [a, z] = this.place_(pl);
    if (!c.said) { if (c.idle > (watch ? .6 : 2.5) && !Folk.lines.length && !Folk.now) { c.said = true; c.idle = 0; this.tell(r === 'ump' ? 'goUmp' : r === 'bowl' ? 'goBowl' : r === 'bat' ? 'goBat' : r === 'run' ? 'goRun' : a > 15.6 ? 'goKeep' : a < -6 ? 'goBack' : z < 0 ? 'goRoad' : 'goDrain', 0); } }
    else if (c.idle > (r === 'bowl' ? 16 : 9)) {
      pl.sent = false; pl.call_ = null; if (r === 'bowl') { const q = pl.cast.filter(q => !q.me && q !== pl.keep && pl.sides[1 - pl.side].men.includes(q))[0] || pl.cast[0]; this.tell('wontBowl', 0); pl.p = pl.last_ = q; pl.can = q.can || this.PINTU; pl.lazy = pl.over; this.arrange(pl); return true; }
      this.tell(r === 'bat' ? 'wontBat' : 'wontGo', 0); pl.lazy = pl.over; return true; } return false;
  },
  /** The ring on the ground, quiet: light points for streak(). */
  ringHere(pl, out) { const M = this.ME; if (pl.state !== 'wait' || !pl.call_ && !pl.mid) return; if (pl.mid && (!this.inMid || pl.mid.stage !== 'walk')) return; const [x, v] = this.out(...(pl.mid ? this.MID[+(pl.run === M)] : this.place_(pl))), w = Folk.w, d = hypot(x - w.x, v - w.v), R = max(.9, d * .07), a = Haunt.calm ? .75 : .72 + .18 * sin(pl.clock * 2.6); for (let i = 0; i < 56; i++) { const u = i * PI / 28, X = x + sin(u) * R, V = v + cos(u) * R; out.push(X, this.ground(X, V) + .05, -V, max(.022, d * .0036), 1, .93, .70, a); } },
  /** The player dived for it and has it: "Fielding! Fielding!", Pintu before everybody else, and laughing. */
  fielding() { const pl = this.play; Folk.lines = []; const T = pl.npcs.find(q => q.name === 'Pintu' && !q.off), mates = pl.sides?.[1 - pl.side]?.men || []; for (const q of [T, ...mates]) if (q && !q.me) q.clap = 2.2; this.tell(T && random() < .85 ? 'fieldingT' : 'fielding', .15); },
  UP: .85, // seconds the ball is in the air when somebody throws it up
  /** Whoever bowls and has to wait: a few steps, the ball up and caught again. */
  fidgets(p, pl, T) {
    const z = p.fid ||= {w: .6, n: 0}, m = this.mark(p); z.w -= T; if (z.go) { if (!this.run(p, ...this.out(...z.at), .95, T, .2)) return; z.go = false; z.w = .8 + 1.6 * random(); } p.go += (0 - p.go) * min(1, T * 7); if (!(p.up > 0)) this.gaze(p, T); if (z.w > 0 || p.up > 0) return;
    if (pl.held && (z.n++ % 3 || random() < .4)) { p.up = this.UP; z.w = this.UP + .3 + .9 * random(); } else { z.at = [m[0] + (random() - .5) * 2.4, m[1] + (random() - .5) * 2.0]; z.go = true; }
  },
  /** The ball lands in the hand again. */
  lands(pl) { for (const q of [pl.p, this.ME]) { if (q.up_ > 0 && !(q.up > 0)) { this.sound('catch', .22, q); if (q.me) this.buzz(6); } q.up_ = q.up; } },
  /** How high it is over the hand, in parts of its highest point. */
  high(q) { if (!(q.up > 0)) return 0; const u = 1 - q.up / this.UP; return 4 * u * (1 - u); },
  /** The player bowls and waits: a press throws it up. */
  flips(pl) { const M = this.ME; if (pl.held && !(M.up > 0)) { M.up = this.UP; this.sound('throw', .25, M); } },
};
Object.defineProperties(Cricket, Object.getOwnPropertyDescriptors(CricketPlace));
