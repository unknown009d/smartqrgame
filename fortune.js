'use strict';
// The woman who walks along the road before the gate. For a little money she tells people their fortune. She begins, sees
// something, looks at the campus and runs, without a word about what it was. This is one of the few things that are kept
// between visits ('fortune' in localStorage: 1 she has the money, 2 she gave it back): from then on she only looks. Whoever
// follows her hears that they shouldn't, that she is sorry, and gets the money back.
const Fortune = {
  kept: null, state: 'walk', t: 0, tail: 0, said: 0, left: false, hailed: false, calm: () => Haunt.calm,
  AWAY: [[-60, -70.6], [-71, -74.6], [-79, -80], [-85, -87.5]], WALK: [[-52, -69.4], [-8, -68.2]],
  get known() { if (this.kept === null) try { this.kept = +localStorage.getItem('fortune') || 0; } catch { this.kept = 0; } return this.kept; },
  keep(n) { this.kept = n; try { localStorage.setItem('fortune', n); } catch { /* only for this visit, then */ } },
  /** What one can do about her: nothing any more, once she knows. */
  offer(p) { return this.known || this.state !== 'walk' || this.left ? null : {p: [p.x, p.y + 1.3, p.v], text: 'Talk', do: () => { Folk.open(p, Folk.w); Folk.el('walkbar').hidden = true; Folk.say([p.id, 'Stop a moment, dear.'], [p.id, 'If you give me some money, I can tell you your fortune.']); }}; },
  asks() { return [['1', 'Give her some money', () => this.begin()], ['2', 'No, thank you', () => { Folk.lines = []; Folk.line = 0; Folk.say(['Me', 'No, thank you.'], ['Woman', 'As you like. It would have cost you very little.'], () => Folk.close()); }], ['3', 'Who are you?', () => { Folk.lines = []; Folk.line = 0; Folk.say(['Me', 'Who are you?'], ...Folk.one('Womanask', Talk.Woman.ask).map(q => ['Woman', q[1]])); }]]; },
  begin() {
    this.keep(1); Folk.close(); Folk.lines = []; Folk.line = 0; this.go('takes'); const o = 'Woman'; Folk.say(['Me', 'All right. Here.'], [o, 'Good. Now hold still, and don’t talk.'], .5, () => this.go('reads'), [o, 'Huli muli, tamba loo …'], [o, 'Jhiri jhiri, kala poka, ning, ning, ning …'], [o, 'Seven spoons. One crow. Somebody’s shoes …'], [o, 'Lotom potom, who sits, who stays, lotom …'], [o, 'Ning, ning …'], .7, [o, 'A desk. A light. Four … four o’cl'], () => this.go('shock'));
  },
  go(s) { this.state = s; this.t = 0; },
  /** Towards a point, with a step round whoever stands there. */
  step(p, dt, w, [x, v], pace) { const near = hypot(w.x - p.x, w.v - p.v), ahead = near < 1.3 && (w.x - p.x) * sin(p.h) + (w.v - p.v) * cos(p.h) > 0, to = atan2(x - p.x, v - p.v) + (ahead ? 1.1 : 0); p.h = ang(p.h + cl(ang(to - p.h), -3.2 * dt, 3.2 * dt)); p.x += sin(p.h) * pace * dt; p.v += cos(p.h) * pace * dt; p.gait += pace * dt; p.go += (min(1.25, pace / 1.15) - p.go) * min(1, dt * 5); return hypot(x - p.x, v - p.v); },
  stand(p, dt, to, quick = 2.6) { p.go += -p.go * min(1, dt * 7); if (to !== undefined) p.h = ang(p.h + cl(ang(to - p.h), -quick * dt, quick * dt)); },
  /** Her part of every moment, instead of what the others do (folk.js). */
  move(p, dt, w) {
    this.t += dt; const t = this.t, d = hypot(w.x - p.x, w.v - p.v), at = atan2(w.x - p.x, w.v - p.v), S = this.state, near = d < 11 && abs(w.y - p.y) < 1.5; let face = 0; p.y += (Own.place.ground(p.x, p.v, .3) - p.y) * min(1, dt * 8);
    if (S === 'walk') {
      if (Folk.with?.p === p) this.stand(p, dt, at); else { const to = this.WALK[p.back ? 0 : 1]; if (this.step(p, dt, w, to, .72) < .7) p.back = !p.back; }
      if (this.known && near) { face = cl(ang(at - p.h), -1.25, 1.25); this.tail = max(0, this.tail + (d < 6 && w.go > .25 ? dt : -dt * .4)); if (!Folk.now && !Folk.with) { if (!this.said && this.tail > 5) { this.said = 1; Folk.say([p.id, 'Please don’t follow me. Just do whatever you are doing.']); } else if (this.said === 1 && this.tail > 9.5) { this.said = 2; Folk.say([p.id, 'It’s intended for your life. I’m sorry.']); } else if (this.said === 2 && this.tail > 13.5) this.go(this.known === 1 ? 'returns' : 'flees'); } }
      else if (!this.known && !this.hailed && d < 5.5 && !Folk.now && !Folk.with && Folk.free({...w, x: w.x, v: w.v}, {x: mix(w.x, p.x, .4), v: mix(w.v, p.v, .4)})) { this.hailed = true; Folk.say([p.id, 'You there, dear. Come closer.']); }
    } else if (S === 'takes' || S === 'reads') { this.stand(p, dt, at); if (d > 6) { Folk.lines = []; this.go('shock'); } }
    else if (S === 'shock') { if (t < .28) { p.x -= sin(p.h) * 1.7 * dt; p.v -= cos(p.h) * 1.7 * dt; } const campus = atan2(-2 - p.x, 4 - p.v); this.stand(p, dt, t < 1.9 ? at : campus, 2.2); if (t > 1.9) face = cl(ang(campus - p.h), -1, 1); if (t > 4.6) { this.leg = 0; this.go('flees'); } }
    else if (S === 'returns') { this.stand(p, dt, at); if (t > .6 && !this.gave) { this.gave = true; Folk.say([p.id, 'Here. Take it back.'], [p.id, 'I don’t want to take your money.']); this.keep(2); } if (t > 5.4) { this.leg = 0; this.go('flees'); } }
    else if (S === 'flees') { this.leg ??= 0; const A = this.AWAY; while (this.leg < A.length - 1 && A[this.leg][0] > p.x - 1) this.leg++; if (this.step(p, dt, w, A[this.leg], min(4.3, .8 + t * 3)) < 1) this.leg++; if (this.leg >= A.length || t > 6 && d > 62) { p.off = this.left = true; } if (t > 1.2 && t < 1.7 && this.gave) face = cl(ang(at - p.h), -1.2, 1.2); }
    p.face = (p.face || 0) + (face - (p.face || 0)) * min(1, dt * 5);
  },
  /** How she holds herself. */
  how(p) {
    const t = this.t, S = this.state, k = this.calm() ? 0 : 1, wob = f => k * sin(t * f), a = q => ({arms: q}); if (S === 'takes') return a(s => s > 0 ? [[.12, 1.12, .44], [.26, 1.08, .16]] : null); if (S === 'reads') return {shut: true, lean: .05 + .03 * wob(1.7), arms: s => [[s * (.13 + .05 * wob(2.3)), 1.24 + .06 * k * sin(t * 2.3 + s), .37], [s * .29, 1.10, .14]]};
    if (S === 'shock') return {lean: -.06, mouth: .8, arms: s => [[s * .05 + .004 * wob(31), 1.50 + .004 * wob(27), .16], [s * .25, 1.20, .16]]}; if (S === 'returns') return a(s => s > 0 ? [[.08, 1.14, .50], [.25, 1.10, .2]] : null); return null;
  },
  /** The note, while it changes hands. */
  draw(r, p) { const give = this.state === 'takes' || this.state === 'returns' && this.t < 4.6; if (!give) return; const c = cos(p.h), s = sin(p.h), a = this.state === 'takes' ? .12 : .08, f = this.state === 'takes' ? .52 : .58; r.cube(p.x + a * c + f * s, p.y + 1.10, p.v - a * s + f * c, .066, .004, .14, p.h, [.78, .52, .30]); },
};
