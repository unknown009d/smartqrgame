'use strict';
// The road without an end. Halfway round the bend in the forest whoever walks there is moved to the same place in the other bend (campus.js, Road),
// where every tree stands the same. So the road always goes on, and it always goes back. Somebody stands there who has tried it before.
const Loop = {
  n: 0, talked: -1, home: 0, t: 0, stops: false, gone: false, who: null,
  /** The two places that are the same: [x, v], and which way the road runs there. */
  get spots() { if (this.spots_) return this.spots_; const {centre: c, T, mid} = Road.all, h = mid * RAD, x = c[0] + Road.R * sin(h), v = c[1] - Road.R * cos(h); return this.spots_ = {east: [x, v], west: [x - T[0], v - T[1]], h: PI / 2 - h, T}; },
  /** Past the middle of a bend: over to the other one. */
  move(w) {
    if (w.f || Haunt.frozen || w.v > -90) return false; const {east, west, h, T} = this.spots; for (const [p, s] of [[east, 1], [west, -1]]) { const dx = w.x - p[0], dv = w.v - p[1]; if (hypot(dx, dv) > 9) continue; const on = dx * sin(h) + dv * cos(h); if (on * s <= .02) return false; w.x -= T[0] * s; w.v -= T[1] * s; w.path = null; if (Hostel.at_) Hostel.at_ = [w.x, w.v]; this.n += s === this.way ? 1 : this.way ? -1 : 1; if (this.n <= 0) { this.n = 0; this.way = 0; } else this.way ||= s; this.home = 1; return true; } return false;
  },
  /** How far they are from the middle of the bend, whichever it is. */
  near(w) { const {east, west} = this.spots, a = hypot(w.x - east[0], w.v - east[1]), b = hypot(w.x - west[0], w.v - west[1]); return a < b ? [a, ...east] : [b, ...west]; },
  /** Who stands there this time: the man, the man who can't see any more, his cane, somebody one knows, nobody. */
  get kind() { return ['stop', 'again', 'blind', 'cane', 'me'][this.round] || ''; },
  tick(dt, w) {
    this.t += dt; const jumped = this.move(w); if (w.f || w.v > -60) { this.stops = false; if (this.home === 1 && Trap.past(w) > -3) this.home = 0; return; }
    const [d, x, v] = this.near(w); if (d > 30 && !this.stops) { this.round = this.n; this.gone = false; if (this.home === 1 && abs(w.x) < 26 && w.v > -78) { this.home = 0; const l = [['', ''], ['', 'That’s our gate.'], ['', 'The same gate. Again.'], ['', 'I never turned round. Not once.']][this.n]; if (l) Folk.say(l, .6, ...(this.n === 1 ? [['', 'I walked away from it.']] : [])); } }
    if (this.stops) { if (this.said && !Folk.now && !Folk.lines.length) this.stops = false; return; } if (this.talked === this.round || !this.kind || jumped) return; const k = this.kind, say = (...l) => { this.talked = this.round; Folk.hush(); Folk.say(...l); };
    const hold = (...l) => { this.stops = true; this.said = true; w.path = null; w.turnTo = atan2(x - w.x, v - w.v); say(...l); }, M = 'Man on the road';
    if (k === 'stop' && d < 3.4) hold([M, 'Stop.'], .5, [M, 'There’s nothing that way.'], ['Me', 'There’s the main road.'], .5, [M, 'That’s what I said, too.'], .4, [M, 'Go back, or go on. It’s the same.']);
    if (k === 'again' && d < 3.4) hold([M, 'There you are again.'], .5, ['Me', 'I went straight on.'], [M, 'I know. I did, too.'], .6, [M, 'Don’t still be walking when it gets late. I was.']);
    if (k === 'blind' && d < 3.4) { Folk.know.add('glasses'); hold([M, 'Is somebody there?'], .9, ['Me', 'It’s me. We talked. Just now.'], .5, [M, 'Just now.'], .8, [M, 'What year is it?']); }
    if (k === 'cane' && d < 2.6) say(['', 'His cane.'], .8, ['', 'He wouldn’t get far without it.']);
    if (k === 'me' && d < 13 && !this.saw) { this.saw = true; Night.heart(.6); Folk.say(['', 'That’s my jacket.']); } if (k === 'me' && !this.gone && (d < 3 || this.saw && d < 11 && abs(ang(atan2(x - w.x, v - w.v) - w.h)) > 1)) { this.gone = true; this.talked = this.round; Night.heart(1); }
  },
  draw(r, w) {
    if (w.f || w.v > -60 || !this.kind || this.gone) return; const [d, x, v] = this.near(w); if (d > 45) return; const k = this.kind, t = this.t, still = Haunt.calm ? 0 : 1, {h} = this.spots; r.rise = 0;
    if (k === 'cane') { const c = cos(h + .9), s = sin(h + .9); r.bar([x - s * .6, .03, v - c * .6], [x + s * .35, .03, v + c * .35], .013, [.93, .93, .90]); r.bar([x + s * .35, .03, v + c * .35], [x + s * .62, .03, v + c * .62], .013, [.75, .12, .10]); r.bar([x - s * .6, .03, v - c * .6], [x - s * .82, .03, v - c * .82], .019, [.07, .07, .09]); return; }
    if (k === 'me') { Photos.figure(r, x, 0, v, Desk.YOU, {h: atan2(x - w.x, v - w.v)}); return; }
    this.who ??= Photos.all().filter(p => p.taken).at(-2) || Photos.someone(1810); const blind = k === 'blind', to = blind ? h + 1.9 : atan2(w.x - x, w.v - v), up = !blind && d < 9 && this.talked !== this.round || this.stops && k === 'stop' && Folk.lines.length > 5; this.arm = (this.arm || 0) + ((up ? 1 : 0) - (this.arm || 0)) * .08; const a = this.arm;
    Photos.figure(r, x, 0, v, this.who, {h: to, dark: blind, lean: .012 * sin(t * .9) * still, mouth: Folk.now?.who === 'Man on the road' ? .5 + .5 * sin(t * 13) : 0, arms: q => q > 0 ? (blind ? [[.24, 1.0, .34], [.30, 1.10, .06]] : [[mix(.24, .15, a), mix(.84, 1.52, a), mix(.05, .52, a)], [mix(.26, .27, a), mix(1.1, 1.30, a), mix(.02, .24, a)]]) : [[-.24, .84, .05], [-.26, 1.1, .02]]});
    if (blind) { const p = [x + sin(to) * .36 + cos(to) * .24, 1.0, v + cos(to) * .36 - sin(to) * .24], e = [x + sin(to) * 1.05 + cos(to) * .1, .03, v + cos(to) * 1.05 - sin(to) * .1], m = p.map((q, i) => mix(q, e[i], .82)); r.bar(p, m, .012, [.93, .93, .90]); r.bar(m, e, .012, [.75, .12, .10]); }
  },
};
