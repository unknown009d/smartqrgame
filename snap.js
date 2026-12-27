'use strict';
// How she turns to somebody: she doesn't. She stands as she stood, and then her own body breaks, two, three or four times, never
// the same way twice: the neck and whatever else. Each time it's over in a tenth of a second, and then nothing moves for as long
// as it takes to understand what that is. Like that she comes running, with whatever is broken hanging from her.
// Every break is a set of numbers that are added to the way she stands (see [wrong] in her.js, frame).
const Snap = {
  last: [], HIT: .11,
  /** What can break. [b]: her back is to them; [s]: 1 or -1, which side. The neck comes in every time: it's how she looks at them. */
  NECK: {
    round: (b, s) => b ? {nk: 1, bow: rnd(-.05, .12), turn: s * rnd(2.95, 3.35), tip: s * rnd(-.25, .45)} : null,
    over: (b, s) => b ? {nk: 1, bow: -rnd(2.45, 2.75), turn: s * rnd(0, .25), tip: s * rnd(.05, .40)} : null,
    owl: (b, s) => b ? {nk: 1, bow: rnd(-.02, .15), turn: s * rnd(2.7, 3.0), tip: -s * rnd(1.25, 1.75)} : null, // round, and down on the shoulder
    side: (b, s) => b ? null : {nk: 1, bow: rnd(-.05, .10), turn: s * rnd(-.10, .25), tip: s * rnd(1.45, 2.05)},
    wrung: (b, s) => b ? null : {nk: 1, bow: -rnd(.10, .35), turn: s * rnd(-.35, -.10), tip: s * rnd(.95, 1.30)},
    flip: (b, s) => b ? null : {nk: 1, bow: rnd(-.10, .05), turn: s * .10, tip: s * rnd(2.35, 2.75)}, // all but upside down
  },
  BODY: {
    waist: (b, s) => ({k1: s * rnd(.62, .98), sink: rnd(.02, .05)}),
    back: (b, s) => ({k2: s * rnd(.45, .75), f1: (b ? 1 : -1) * rnd(.45, .75)}),
    zigzag: (b, s) => ({k1: s * rnd(.55, .75), k2: -s * rnd(1.05, 1.35)}),
    fold: (b, s) => ({f1: (b ? -1 : 1) * rnd(.70, .95), f2: (b ? 1 : -1) * rnd(1.0, 1.4), k2: s * rnd(.35, .60)}), // away from them at the waist, and back at them further up
    elbow: (b, s) => ({[s > 0 ? 'ar' : 'al']: 1, _: {[s > 0 ? 'ar' : 'al']: [[s * rnd(.7, .95), -rnd(.35, .6), rnd(-.2, .3)], [s * rnd(-.15, .35), rnd(.75, 1), rnd(-.55, .35)], [s * rnd(.3, .7), -.8, rnd(-.5, .5)]]}}),
    behind: (b, s) => ({[s > 0 ? 'ar' : 'al']: 1, _: {[s > 0 ? 'ar' : 'al']: [[s * rnd(.25, .5), rnd(.80, 1), rnd(-.1, .3)], [-s * rnd(.65, .95), rnd(-.45, .1), (b ? 1 : -1) * rnd(.25, .55)], [-s * .4, -.9, 0]]}}), // the arm up and over her head
    shoulder: (b, s) => ({[s > 0 ? 'sr' : 'sl']: 1, k2: s * rnd(.15, .30), [s > 0 ? 'ar' : 'al']: .92, _: {[s > 0 ? 'ar' : 'al']: [[s * .12, -1, rnd(-.1, .15)], [-s * rnd(.35, .7), -.75, rnd(-.5, .5)], [-s * .7, -.5, rnd(-.5, .5)]]}}),
    knee: (b, s) => ({[s > 0 ? 'lr' : 'll']: 1, sink: rnd(.13, .19), k1: s * rnd(.18, .30)}),
    knees: (b, s) => ({lr: 1, ll: rnd(.75, 1), sink: rnd(.17, .23), f1: (b ? 1 : -1) * rnd(.15, .30)}),
  },
  /** Which ones this time: not those of last time if there are others, nothing twice, and never the same limb twice. */
  choose(back, n) {
    const pick = (all, no) => { const can = all.filter(q => !no.includes(q)); return (can.length ? can : all)[floor(random() * (can.length || all.length))]; }, necks = Object.keys(this.NECK).filter(q => this.NECK[q](back, 1)), neck = pick(necks, this.last), all = Object.keys(this.BODY), out = [], limb = q => /elbow|behind|shoulder/.test(q) ? 'arm' : /knee/.test(q) ? 'leg' : 'trunk';
    while (out.length < n - 1) out.push(pick(all, [...out, ...this.last, ...all.filter(q => out.some(z => limb(z) === limb(q)))])); out.splice(random() < .45 ? 0 : 1 + floor(random() * out.length), 0, neck); this.last = out.slice(); return out;
  },
  /** She has seen them. [n]: how many, if it matters. */
  begin(g, w, n = Haunt.calm ? 2 : random() < .28 ? 2 : random() < .68 ? 3 : 4) {
    const to = atan2(w.x - g.x, w.v - g.v), back = abs(ang(to - g.h)) < PI / 2, s0 = random() < .5 ? -1 : 1, off = ang((back ? to : to + PI) - g.h); let s = s0;
    const all = this.choose(back, n).map((name, i) => { s = i && random() < .62 ? -s : s; return {name, neck: name in this.NECK, to: (this.NECK[name] || this.BODY[name])(back, s)}; }); // from side to side, mostly
    Object.assign(g, {state: 'snap', age: 0, b: 0, up: undefined, fw: undefined, ly: 0, over: 0, snap: {all, i: -1, t: 0, hold: rnd(.45, .75), extra: 0, back, off, from: {}, mean: {}}, wrong: {arms: {}}}); Object.assign(g.how, {b: 0, go: 0, lift: 0, heavy: true}); /* or her dress would stay behind */ g.seen ||= .01; return g;
  },
  /** How far it has gone, [t] seconds after it began: too far, and trembling back. */
  curve(t) { if (Haunt.calm) return sm(t / .9); const H = this.HIT; return t < H ? 1.10 * (t / H) ** 2.2 : 1 + .10 * exp(-(t - H) * 8) * cos((t - H) * 41); },
  tick(dt, w) {
    const H = Haunt, g = H.her, s = g.snap, d = hypot(g.x - w.x, g.v - w.v), q = s.all[s.i], see = H.inView(w, g, .75); g.age += dt; g.fear = .5 + .12 * (s.i + 1); g.how.go = max(0, (g.how.go || 0) - dt * 4); const was = s.t; s.t += dt * (see || s.i < 0 ? 1 : .55); // it wants to be seen
    if (q) { // breaking, or just broken
      const k = this.curve(s.t), W = g.wrong; for (const z in q.to) if (z !== '_') W[z] = mix(s.from[z] || 0, s.mean[z], k); if (q.off) g.h = s.h0 + q.off * min(1, k); if (q.step) { const j = min(1, k); g.x = q.at[0] + q.step[0] * j; g.v = q.at[1] + q.step[1] * j; g.y = H.floorY(g.x, g.v, {y: g.y}); } W.jolt = H.calm ? 0 : exp(-s.t * 9) * .05 * min(1, s.t / .05);
      const T = this.HIT * .55; if (was < T && s.t >= T) { Night.bone(g.x, g.v, .8 + .1 * s.i); if (d < 7) H.dim = max(H.dim, .07); } if (q.after && was < q.after && s.t >= q.after) { Night.gristle(g.x, g.v); for (const z in q.to) if (z !== '_' && !/^(nk|[as][lr]|l[lr])$/.test(z)) s.mean[z] *= 1.06; } // something in there gives a little more
    }
    // Before the next one everything in her pulls the other way, only just
    const next = s.all[s.i + 1], left = s.hold - s.t; if (left < .42 && !H.calm) { const k = sm(1 - left / .42), W = g.wrong; if (!s.strain) { s.strain = true; if (next || s.i >= 0) Night.strain(g.x, g.v, .42); } W.strain = k * .035 * sin(this.shake = (this.shake || 0) + dt * 63); if (next) for (const z of ['tip', 'turn', 'k1', 'k2', 'f1']) if (z in next.to && !(q && z in q.to)) W[z] = (s.from[z] = s.from[z] ?? W[z] ?? 0) - .05 * k * Math.sign(next.to[z]); }
    H.show(dt); if (H.reach_(w, d, 1.15)) return; if (left > 0) return;
    if (next) {
      s.i++; s.t = 0; s.strain = false; s.hold = rnd(.95, 1.40) + (s.i === s.all.length - 1 ? .25 : 0) + (H.calm ? .8 : 0); s.from = {}; const W = g.wrong; W.strain = 0; for (const z in next.to) if (z !== '_') { s.from[z] = W[z] || 0; s.mean[z] = z === 'k1' || z === 'k2' || z === 'f1' || z === 'f2' ? cl((W[z] || 0) + next.to[z], -1.45, 1.45) : z === 'sink' ? max(W[z] || 0, next.to[z]) : next.to[z]; } if (next.to._) Object.assign(W.arms, next.to._); if (!H.calm && random() < .7) next.after = rnd(.38, .62);
      { // with every break she's thrown nearer: from far off one couldn't see what is wrong with her
        const far = min((d - 3.4) / (s.all.length - s.i), 1.5) * rnd(.85, 1.1), a = atan2(w.x - g.x, w.v - g.v); if (far > .15 && !H.calm && H.sees(w, g) && Snap.free(g, a, far)) { next.at = [g.x, g.v]; next.step = [sin(a) * far, cos(a) * far]; } }
      if (s.off && (next.neck || s.i === s.all.length - 1)) { next.off = s.off; s.off = 0; s.h0 = g.h; } return; // whatever she still has to turn goes with the neck
    }
    Object.assign(g, {state: 'dash', age: 0, back: s.back, gait: 0, to: H.calm ? H.away(w) : null}); g.wrong.strain = g.wrong.jolt = 0; g.snap = null; if (!H.calm) Night.bone(g.x, g.v, .5);
  },
  free(g, a, far) { for (let l = .25; l <= far + .2; l += .25) { const x = g.x + sin(a) * l, v = g.v + cos(a) * l; if (!roomFor(x, v, .3) || abs(Haunt.floorY(x, v, {y: g.y}) - g.y) > .35) return false; } return true; },
  /** At them, on her feet, with all of that. */
  run(dt, w) {
    const H = Haunt, g = H.her, d = hypot(g.x - w.x, g.v - w.v);
    if (H.phaseStep(dt, w, g, d)) return;
    if (Trap.barred(dt, w)) return; if (Trap.on && !g.to && g.age < 7 && !H.sees(w, g)) { g.to = Trap.through(() => Own.walk(g.x, g.v, w.x, w.v, {f: w.f, y: w.y})) || []; g.age = min(g.age, 1); }
    const to = g.to?.[0], want = to ? atan2(to[0] - g.x, to[1] - g.v) : atan2(w.x - g.x, w.v - g.v); g.age += dt; g.fear = 1; if (H.reach_(w, d)) return; if (g.to && !to || g.age > 7) { if (d < 9) { H.leave(d < 2 ? 1.5 : .8); if (!g.to) Night.pass(w); } else { H.her = null; H.next = 30 + 35 * random(); } return; }
    const mul = H.surge(dt, g, d);
    const face = want + (g.back ? 0 : PI); g.h += cl(ang(face - g.h), -4.2 * dt, 4.2 * dt); const limp = 1 + .22 * sin(g.gait * 2 * PI + 1), v = min(5.4, (g.to ? 3.0 : 4.0) * mul) * sm(g.age / .55) * limp * max(.2, cos(ang(face - g.h))) * dt, was = g.gait; g.x += sin(want) * v; g.v += cos(want) * v; g.gait += (g.back ? 1 : -1) * -v / 1.55; { const y = H.floorY(g.x, g.v, {y: g.y}); g.y += (y - g.y) * min(1, dt * 12); }
    if (to && hypot(to[0] - g.x, to[1] - g.v) < .28) g.to.shift(); const p = 2 * PI * g.gait, k = sm(g.age / .5), W = g.wrong; if (floor(was * 2) !== floor(g.gait * 2)) { Night.patter(g.x, g.v, 0, 1.5); if (random() < .30) Night.gristle(g.x, g.v); }
    Object.assign(g.how, {b: 0, gait: g.gait, go: 1.45 * k, sway: H.calm ? 0 : .9 * k * sin(p), reach: g.back ? 0 : .72 * k * sm((6 - d) / 3)}); W.lean = (g.back ? 1 : -1) * .26 * k; W.flop = H.calm ? 0 : k * sin(p + .8); W.bob = H.calm ? 0 : k * .030 * abs(sin(p)); H.show(dt);
    for (const z of Own.place?.doors || []) if (!z.shut && !z.open && abs(z.y - g.y) < 1 && hypot(z.o.x - g.x, z.o.v - g.v) < 1.6) { const n = Own.place.swing.get(z.o.id) || 0; z.side ??= 1; Own.place.swing.set(z.o.id, min(1, n + dt * 5)); }
    if ((H.beat -= dt) <= 0) { H.beat = cl(d / 9, .38, 1.0); Night.heart(cl(1.35 - d / 14, .3, 1)); }
  },
};
Haunt.snap = Snap.tick.bind(Snap); Haunt.dash = Snap.run.bind(Snap);
Object.assign(Night, {
  /** A bone that breaks deep inside her: a blunt knock through flesh, splinters right after it, and what is wet around it. No air in it, nothing that sweeps. */
  bone(x, v, k = 1) {
    if (!this.c) return; const o = this.from(x, v, .34), n = 5 + floor(random() * 5), f = rnd(.85, 1.2); this.tone(o, 165 * f, 58, .085, .62 * k, {soft: .002}); this.rush(o, 820 * f, 420, .040, .85 * k, {q: 1.0, soft: .001}); let at = .004;
    for (let i = 0; i < n; i++) { at += rnd(.004, .021); this.rush(o, rnd(700, 1750) * f, rnd(380, 620), rnd(.010, .024), rnd(.22, .60) * k * (1 - i / n * .5), {q: rnd(1.2, 2.6), at, soft: .0008}); } this.tone(o, 112 * f, 46, .13, .30 * k, {at: at + .012, soft: .004});
    for (let i = 0, t = at + .03; i < 3; i++) { this.rush(o, rnd(300, 420), rnd(170, 230), rnd(.035, .060), .20 * k, {q: 2.2, at: t, soft: .010}); t += rnd(.035, .075); }
  },
  /** Gristle: small, dull, further and further apart. */
  gristle(x, v) { if (!this.c) return; const o = this.from(x, v, .25); let at = 0, gap = rnd(.018, .032); for (let i = 0; i < 6; i++) { this.rush(o, rnd(480, 1100), 340, .014, rnd(.12, .26), {q: 2.4, at, soft: .0008}); at += gap *= rnd(1.15, 1.5); } this.tone(o, 120, 62, .05, .14, {at: .01}); },
  /** Sinews pulled tight: ticks that come closer and closer together. */
  strain(x, v, s) { if (!this.c) return; const o = this.from(x, v, .2); for (let at = 0, gap = .085; at < s; at += gap *= rnd(.74, .92)) { gap = max(gap, .014); this.rush(o, rnd(360, 640), 300, .011, .24 + .36 * at / s, {q: 3.2, at, soft: .001}); } },
});
