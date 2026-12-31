'use strict';
// The way home, with what they came for or without it: there is only one end to this night. They get away with their life, it seems: the phone dies, the gate falls shut behind
// them, and a long dark road leads home. She lets them walk. When they are nearly there she has them, and drags them back
// through the open gate, straight to where the others are waiting (dawn.js).
const Stray = {
  on: false, FAR: 78, LONG: 38, // so many metres, and never less than so many seconds
  /** Too far out to call it a look round the corner? */
  gone(w) { const T = Trap; return !T.plugged && w.f === 0 && T.past(w) < -7 && hypot(w.x - T.gate.x, w.v - T.gate.v) < 45 && !!Offering.place(); },
  begin(w) {
    const T = Trap, H = Haunt, had = Glass.dead; Object.assign(this, {on: true, t: 0, m: 0, p: 0, at: [w.x, w.v], still: 0, foot: 0, late: 0, shut: 0, end: 0, drag: null, tried: false, cues: []}); T.release(); T.shut(); Object.assign(T, {opening: false, went: true, gone_: true, turnedBack: true, lines: [], line: 0}); T.hush(9999);
    Object.assign(H, {chase: false, her: null, ambush: null, safe: 1, grace: 9999, fear: 0, trail: [], next: 9999, small: 9999, extra: null, phantom: null}); Shades.clear(); Kid.clear(); Still.clear(); Stare.clear(); Stare.next = 9999; App.stop(); App.caption = ''; Voice.stop();
    if (T.plugged) { T.say(.3, 'I’m out. I’m out.', 2.4, LEAVE[0]); this.cues.push([6.6, () => Night.callOut(w, T.house ? [0, 4] : [w.x, w.v + 40])]); if (!had) this.cues.push([15, () => { Glass.flat(); T.lamp = false; Night.click(); T.say(.9, 'No. Not now.', .5, 'And the charger is with me also.'); }]); }
    else if (had) T.say(.8, 'I’m out. I’m out.', .8, 'Leave the charger. Tomorrow I’ll buy a new one.'); else { T.say(.2, 'Leave it. Tomorrow I’ll buy a new one.'); this.cues.push([3.6, () => { Glass.flat(); T.lamp = false; Night.click(); T.say(.9, 'And now it’s dead also. Very good.'); }]); }
    this.cues.push([T.plugged ? 10.5 : had ? 5.5 : 8.6, () => { this.shut = .001; Night.creak(T.gate.x, T.gate.v, 1.1); }]);
    this.cues.sort((a, b) => a[0] - b[0]);
    // By how far they've come
    this.miles = [[.27, () => T.say('Now straight home. Then sleep.')], [.40, () => this.stand(w)], [.66, () => T.say(this.still > 1 ? 'Who’s there?' : 'It’s my own steps only.')], [.80, () => T.say('Why is there no sound at all?')], [.90, () => Night.heart(.8)], [.95, () => T.say('Almost home.')]];
  },
  /** That many metres behind their back. */
  back(w, d) { return [w.x - sin(w.h) * d, w.v - cos(w.h) * d]; },
  /** Somebody on the road ahead, who lets them come no nearer than that. */
  stand(w) { for (const d of [27, 23, 19, 15]) for (const a of [0, .12, -.12, .25, -.25]) { const x = w.x + sin(w.h + a) * d, v = w.v + cos(w.h + a) * d, y = Own.place.ground(x, v, w.y + .3); if (Own.place.hit(x, v, .4, y) || Own.place.indoors(x, v, y) || room(w.x, w.v, w.h + a, d) < d - .5) continue; Stare.s = {x, v, y, f: 0, kind: 'road', ways: [], h: atan2(w.x - x, w.v - v), k: 0, t: 0, seen: 0, off: 0, stay: 12}; return; } },
  tick(dt, w) {
    const T = Trap, g = T.gate, S = Own.place.swing, d = min(hypot(w.x - this.at[0], w.v - this.at[1]), 6 * dt); this.t += dt; this.at = [w.x, w.v]; this.m += d; const go = d > .4 * dt; this.still = go ? 0 : this.still + dt; T.quiet = 99; Haunt.grace = Haunt.next = Haunt.small = 9999; Haunt.trail = [];
    while (this.cues[0]?.[0] <= this.t) this.cues.shift()[1]();
    if (this.shut && this.shut < 1 && !(T.near(w, g.x, g.v, 1.7) && this.shut < .5)) { this.shut = min(1, this.shut + dt / 1.7); S.set(g.o.id, 1 - sm(this.shut)); if (this.shut === 1) { T.shutAt ??= T.t; T.chained = 1; T.free = false; g.wing.off = true; g.bar.off = false; T.link(1.2, w); Night.thud(...T.toward(w, g.x, g.v)); Night.heart(.6); T.say(1.0, 'Wind. It was only the wind.'); } }
    // How far: by the metres, but nobody can run it in no time, and whoever stands there and waits doesn't escape either
    const p = this.p = max(this.p, min(1, max(min(this.m / this.FAR, this.t / this.LONG), (this.t - 12) / 115))); Haunt.hold = p > .78 ? 1 : 0; Haunt.fear += ((p > .5 ? .5 * p : 0) - Haunt.fear) * min(1, dt);
    if (this.miles[0]?.[0] <= p && (T.line <= 0 && !T.lines.length || p === 1)) this.miles.shift()[1]();
    // Other feet, in step with theirs and closer every time; one step too many whenever they stop
    if (p > .5 && p < .97) { const r = mix(10, 1.8, sm((p - .5) / .42)); if (go) { this.late = 2; if ((this.foot -= dt) <= 0) { const pace = cl(d / dt, 1, 4); this.foot = .74 / pace ** .6; Night.step(...this.back(w, r), .19); } } else if (this.late && this.still > .28 * (3 - this.late) + .1) { this.late--; Night.step(...this.back(w, r - .4), 0); } }
    if (p === 1 && !this.miles.length && T.line <= 0 && !T.lines.length) { if (!this.end) { Night.heart(1); Haunt.out = 1.5; } if ((this.end += dt) > 1.7) { Stare.s = null; Haunt.her = {state: 'crawl', x: w.x, v: w.v, y: w.y, h: w.h, b: 0, gait: 0, seen: 0, age: 1, fear: 1, how: {b: 0}}; Haunt.grab(w); } }
  },
  /** The gate from outside. */
  offer(w) { const G = Trap.gate, [x, v] = G.along, d = hypot(x - w.x, v - w.v); return this.shut === 1 && Trap.chained === 1 && d < 2.1 && abs(ang(atan2(x - w.x, v - w.v) - w.h)) < .8 ? {p: [x, 1.12, v], text: 'Try the gate', do: () => { for (let i = 0; i < 4; i++) setTimeout(() => Trap.link(1, w), i * 110); Trap.jolt = 1; if (!this.tried) { this.tried = true; Trap.say('Locked. From inside.'); } }} : null; },
  // ---- Back again ----
  /** Three glimpses: the road, the gate that stands open, the door of the building. */
  legs(w) {
    const G = Trap.gate, [a, b] = G.along, [i, j] = G.in, h = Trap.house, m = h?.main.o, all = [], to = atan2(a - i * 6 - w.x, b - j * 6 - w.v), far = hypot(a - i * 6 - w.x, b - j * 6 - w.v), free = room(w.x, w.v, to, 13); if (min(far, free) > 5) all.push([[[w.x, w.v], [w.x + sin(to) * (min(far, free) - .5), w.v + cos(to) * (min(far, free) - .5)]], 1.6]); else { const p = Den.near(w, {}); if (p) all.push([p, 1.6]); }
    all.push([[[a - i * 9, b - j * 9], [a + i * 9, b + j * 9]], 2.9, true]); if (m) all.push([[[m.x - h.in[0] * 10, m.v - h.in[1] * 10], [m.x + h.in[0] * 2, m.v + h.in[1] * 2]], 2.0]); return all.map(([p, s, gate]) => ({p: Den.line(p), s, gate}));
  },
  pull(w) { this.drag = this.legs(w); Den.act('stray'); this.leg(w); },
  leg(w) {
    const s = Den.s, q = this.drag[0], [x, v] = q.p[0], y = Own.place.ground(x, v, .6); Den.put(w, x, v, y, 0); Object.assign(s, {p: q.p, t: 0, m: 0, h: undefined, see: false, done: false, fresh: true, free: .9}); Object.assign(Haunt.her, {x, v, y});
    if (q.gate) { const g = Trap.gate; Own.place.swing.set(g.o.id, 1); g.wing.off = true; g.bar.off = true; Night.creak(g.x, g.v, 1.1); }
  },
  play(dt, w) {
    const s = Den.s, q = this.drag[0], left = q.p.length * .1 - .1 - s.m; Den.dark(0); if (left < 1.2 || s.t > q.s) s.done = true; Den.haul(dt, w, s.p, !s.done && s.t > .12); w.y = Own.place.ground(w.x, w.v, w.y + .35); if (!s.done || s.lid > .01) return;
    if (q.gate) { const g = Trap.gate; Trap.lock(); Night.slam(g.x, g.v); } this.drag.shift(); if (this.drag.length) this.leg(w); else Dawn.begin(w);
  },
  stop() { this.on = false; this.drag = null; this.cues = []; this.miles = []; },
};
