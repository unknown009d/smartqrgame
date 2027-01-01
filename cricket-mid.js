'use strict';
// Between two overs (CRICKET_PLAN.md, "The middle"; the owner, 1 January: "the bat tapping is always going on, as like it's a ritual"). Added to Cricket like cricket-match.js.
// The two who bat change places on foot, meet in the middle of the pitch and tap their bats: always. Sometimes one has something to say first (who bowls now, where nobody stands, how many they need), sometimes they swap bats.
// play.mid lives only until they have tapped; between() and lead() then take them to their places. kit: which of the two bats somebody holds, 1 is a little better.
const CricketMid = {
  MID: [[4.50, -.95], [6.16, -.95]], // where the next one to bat stands, and the other one
  KITS: [{wood: [.86, .70, .45], dark: [.80, .64, .40], mark: [.72, .22, .18]}, {wood: [.80, .60, .36], dark: [.72, .53, .31], mark: [.16, .33, .58]}],
  /** The bat given away: in the frame of POSE. How it is tapped: toes(). */
  MIDS: {give: [[.17, -.36, .64], [0, -.97, .22], [1, 0, 0]]}, // the toe always down: a bat held up or across looked wrong (the owner)
  /** The same of somebody else, in the frame of their own body: cricket-body.js. */
  HIS: {rest: [[.28, .865, .13], [.06, -.985, .10], [0, 0, 1]], give: [[.16, 1.08, .50], [0, -.97, .22], [1, 0, 0]]},
  /** The tap: both bats hang down and only their toes meet, exactly halfway between the two, whatever their distance. k: 0 held apart, 1 touching. Mine is measured from the eyes, the others' from the feet. */
  toes(k, mine) {
    const g = this.cur, far = this.apart(g), y = mine ? 1.00 : .95, L = mine ? this.BAT : .85, tx = mix(.20, mine ? -.11 : .035, k), ty = .19, x = .19, z = cl((far / 2 - sqrt(max(.01, L * L - (y - ty) ** 2 - (x - tx) ** 2)) - (mine ? .30 : .14)) / .36) * .36 + (mine ? .30 : .14), d = [tx - x, ty - y, max(.05, far / 2 - z)], n = hypot(...d);
    return [[x, mine ? y - 1.71 : y, z], d.map(q => q / n), [1, (tx - x) / (y - ty), 0]];
  },
  apart(g) { return hypot(g.bat.x - g.run.x, g.bat.v - g.run.v); },
  blend(A, B, k) { return A.map((q, i) => q.map((z, j) => mix(z, B[i][j], k))); },
  /** After six balls. */
  meets(g) { const a = g.bat, b = g.run; if (!a || !b) return; if (a.kit === undefined || a.kit === b.kit) { a.kit ??= 0; b.kit = 1 - a.kit; } g.mid = {stage: 'walk', all: 0, clock: 0, up: 0, give: 0, hit: -9, ask: ''}; },
  /** Is the player one of the two? */
  get inMid() { const g = this.play; return !!g?.mid && (g.bat === this.ME || g.run === this.ME); },
  /** How far the bat is through the tap, 0 to 1 and back. */
  knock(m) { return sin(PI * cl((m.clock - m.hit) / .34)); },
  mids(T, g) {
    const m = g.mid, A = g.bat, B = g.run, w = Folk.w, mine = A === this.ME || B === this.ME; m.clock += T; m.all += T; if (!A || !B || g.state !== 'wait' || m.all > 40) { g.mid = null; return; }
    let there = true; for (const [q, o, at] of [[A, B, this.MID[0]], [B, A, this.MID[1]]]) { if (q.me) continue; if (m.stage === 'walk' && !this.run(q, ...this.out(...at), 1.9, T, .2)) { there = false; continue; } const d = hypot(q.x - o.x, q.v - o.v), off = m.stage === 'meet' && d > .1 ? 1.66 - d : 0, s = sign(off) * min(abs(off), T * .8); if (off) { q.x += (q.x - o.x) / d * s; q.v += (q.v - o.v) / d * s; } q.go += ((abs(off) > .04 ? .25 : 0) - q.go) * min(1, T * 8); this.look(q, o.x, o.v, T); } /* a bat's length apart */
    const ease = (k, v) => { m[k] += (+!!m[v] - m[k]) * min(1, T * 9); }; ease('up', 'lifts'); ease('give', 'gives'); ease('mine_' in m ? 'mine_' : (m.mine_ = 0, 'mine_'), 'gives2');
    if (m.stage === 'walk') { if (there && hypot(A.x - B.x, A.v - B.v) < 2.4) { m.stage = 'meet'; m.script = this.rite(g, m, mine); m.until = null; } else if (m.all > (mine ? 24 : 15)) g.mid = null; /* somebody went for a walk instead */ return; }
    if (m.script) this.steps(T, m); if (!m.script) g.mid = null; void w;
  },
  *rite(g, m, mine) {
    const M = this.ME, A = g.bat, B = g.run, him = A === M ? B : A, near = mine || hypot(A.x - Folk.w.x, A.v - Folk.w.v) < 11, u = random(), S = g.sides?.[g.side], press = t => { const t0 = m.clock; m.press = false; return () => m.press || m.clock - t0 > t; };
    yield .3; if (near) yield () => this.quiet;
    if (u < .24 && !g.swapped) { // "this bat is better"
      g.swapped = true; const want = mine && M.kit === 1; if (near) this.tell(want ? 'midWant' : 'midTake', 0); m.gives = true; yield .6; let ok = true; if (mine) { m.ask = 'midSwap'; yield press(5); ok = m.press; m.ask = ''; }
      if (ok) { m.gives2 = true; yield .45; [A.kit, B.kit] = [B.kit, A.kit]; this.sound('tap', 1, him); this.buzz(10); yield .35; m.gives = m.gives2 = false; yield .35; if (near && random() < .6) this.tell('midNew', 0); } else { m.gives = false; if (near) this.tell('midKeep', 0); }
      yield () => this.quiet; yield .2;
    } else if (u < .62 && near) { this.tell(S ? this.advice(g, mine) : 'mid', 0); yield .4; yield () => this.quiet; }
    yield () => abs(this.apart(g) - 1.66) < .15 || m.all > 30; m.lifts = true; yield .3; if (mine) { m.ask = 'midTap'; yield press(1.5); m.ask = ''; } // it happens all the same when nobody presses
    for (let i = random() < .4 ? 2 : 1; i > 0; i--) { m.hit = m.clock; yield .16; this.sound('knock', 1, him); if (mine) { this.buzz(14); g.kick = max(g.kick || 0, .18); } yield .30; }
    m.lifts = false; yield .3;
  },
  /** What there is to say, and it's true: how many they need, who bowls now, where nobody stands. */
  advice(g, mine) {
    const l = []; if (g.second && this.left > 0) { const n = this.target - g.sides[g.side].runs; l.push(n > this.left * 1.4 ? 'midHard' : n <= this.left * .6 ? 'midEasy' : 'midNeed'); }
    const who = {'Math sir': 'midM', 'Physics sir': 'midF', Pintu: 'midT'}[g.p?.name]; if (who) l.push(who); let a = 0, b = 0; for (const q of g.cast) { const z = (q.home_ || [0, 0])[1]; if (z > 2) a++; else if (z < -2) b++; } if (b - a > 1) l.push('midDrain'); else if (a - b > 1) l.push('midRoad'); l.push(mine ? 'midAny' : 'mid'); return l[floor(random() * l.length)];
  },
  /** How one of the others holds the bat meanwhile. */
  hisMid(p) {
    const m = this.cur?.mid, H = this.HIS; if (!m || m.stage !== 'meet') return null; const other = this.inMid ? 'give' : p === this.cur.run ? 'give' : 'mine_'; return {one: this.blend(this.blend(H.rest, this.toes(this.knock(m), false), sm(m.up)), H.give, sm(m[other] || 0)), lean: .03 + .05 * sm(m.up), quick: m.up > .05 || m.give > .05};
  },
  /** Their eyes go down to the bats. */
  get midNod() { const m = this.inMid && this.play.mid; return m ? (Haunt.calm ? .20 : .40) * sm(max(m.up, m.give * .7, m.mine_ || 0)) : 0; },
  /** And the player's own. */
  myMid(was) { const m = this.play?.mid; if (!m || !this.inMid) return was; const P = this.MIDS; return this.blend(this.blend(was, this.toes(this.knock(m), true), sm(m.up)), P.give, sm(m.mine_ || 0)); },
};
Object.defineProperties(Cricket, Object.getOwnPropertyDescriptors(CricketMid));
