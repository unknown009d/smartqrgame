'use strict';
// Where she takes whoever she catches: the store room beside the ladies' toilet. Dragged there, "Wasted", ten seconds in the
// dark, and then the door has to be broken open from inside: no window about it, a word beside the handle, and what happens
// to the wood. A map without such a room starts again at the beginning.
const Den = {
  s: null, ride: null, locked: null, WAIT: 10, el: id => document.getElementById(id), dark_: 0,
  /** The shut store closest to a ladies' toilet, best on the same storey, and where in it one can lie. */
  find(w) {
    if (!Own.on) return null; const L = Own.L, P = Own.place; this.rooms ??= P.doors.filter(d => d.o.o?.locked && L.objects.some(o => o.f === d.f && o.t && /store/i.test(o.t) && hypot(o.x - d.o.x, o.v - d.o.v) < 1)).map(d => {
      const ladies = L.objects.filter(o => o.f === d.f && /ladies|girls|women/i.test(o.t || '')).map(o => hypot(o.x - d.o.x, o.v - d.o.v)); if (!ladies.length || min(...ladies) > 5) return null; const a = d.o.r * RAD, n = [sin(a), cos(a)], y = d.y, u = {f: d.f, y};
      const near = L.points.filter(p => p.f === d.f).sort((p, q) => hypot(p.x - d.o.x, p.v - d.o.v) - hypot(q.x - d.o.x, q.v - d.o.v)).slice(0, 14), can = (x, v, r = .3) => !P.hit(x, v, r, P.ground(x, v, y + .1)); for (const s of [1, -1]) { const out = [d.o.x - n[0] * s * .8, d.o.v - n[1] * s * .8], from = near.map(p => ({p, way: Own.walk(p.x, p.v, ...out, u)})).filter(q => q.way?.length).map(q => ({...q, m: [[q.p.x, q.p.v], ...q.way].reduce((t, z, i, k) => i ? t + hypot(z[0] - k[i - 1][0], z[1] - k[i - 1][1]) : 0, 0)}));
        const spots = []; for (let i = .7; i < 2.2; i += .15) for (let j = -1.4; j <= 1.4; j += .2) { const x = d.o.x + n[0] * s * i + n[1] * j, v = d.o.v + n[1] * s * i - n[0] * j; if (can(x, v, .32) && room(x, v, atan2(d.o.x - x, d.o.v - v), 3) > hypot(d.o.x - x, d.o.v - v) - .35) spots.push([abs(i - 1.35) + abs(j) * .8, x, v]); } if (!from.length || !spots.length || Own.walk(near[0].x, near[0].v, spots[0][1], spots[0][2], u)?.length && hypot(...Own.walk(near[0].x, near[0].v, spots[0][1], spots[0][2], u).at(-1).map((q, i) => q - spots[0][i + 1])) < .3) continue;
        spots.sort((p, q) => p[0] - q[0]); from.sort((p, q) => abs(p.m - 24) - abs(q.m - 24)); return {d, out, in: spots[0].slice(1), from: [[from[0].p.x, from[0].p.v], ...from[0].way], f: d.f, y, near: min(...ladies)}; } return null; }).filter(Boolean);
    return this.rooms.slice().sort((a, b) => hypot(a.d.o.x - w.x, a.d.o.v - w.v) + 30 * abs(a.f - w.f) + 20 * a.near - hypot(b.d.o.x - w.x, b.d.o.v - w.v) - 30 * abs(b.f - w.f) - 20 * b.near)[0] || null;
  },
  /** Its door: 'open', 'shut' and locked again. */
  door(d, open) { d.shut = !open; d.open = open; if (d.bar) d.bar.off = open; d.slow = 0; },
  dark(k) { this.dark_ = k; const e = this.el('black'); e.style.opacity = k.toFixed(3); },
  put(w, x, v, y, f) { Object.assign(w, {x, v, y, f, path: null, turnTo: undefined, go: 0, fall: 0}); },
  /** She has them. */
  take(w) { let den = null; try { den = this.find(w); } catch (e) { console.warn(e); } this.s = {t: 0, act: 'grab', den}; Haunt.frozen = 1; App.stop(); Voice.stop(); Haunt.fear = 1; Haunt.trail = []; Shades.clear(); Kid.clear(); Still.clear(); Night.scream(); document.body.classList.add('dragged'); },
  /** A way as many points close together, for being pulled along it. */
  line(p) { const out = [p[0]]; for (let i = 1; i < p.length; i++) { const [a, b] = p[i - 1], [c, d] = p[i], n = Math.ceil(hypot(c - a, d - b) / .1) || 1; for (let k = 1; k <= n; k++) out.push([mix(a, c, k / n), mix(b, d, k / n)]); } for (let turn = 0; turn < 6; turn++) for (let i = 1; i < out.length - 1; i++) out[i] = [0, 1].map(k => (out[i - 1][k] + out[i][k] * 2 + out[i + 1][k]) / 4); return out; },
  on(p, s) { const i = cl(s / .1, 0, p.length - 1.001), k = floor(i), q = p[k], z = p[min(p.length - 1, k + 1)]; return [mix(q[0], z[0], i - k), mix(q[1], z[1], i - k)]; },
  pulled() { return ['here', 'there'].includes(this.s?.act); },
  /** How fast: a jerk, then a whole corridor in one breath. [left]: metres still to go. */
  pace(t, left) { return min(2 + 13 * sm(t / .55), 1.3 + max(0, left) * 3.2); },
  /** Pulled along by the feet, looking up at her: she goes backwards and doesn't look away. */
  haul(dt, w, p, speed) {
    const s = this.s, g = Haunt.her, beat = .84 + .16 * sin(s.t * 3.4); s.m += speed * beat * dt; const [x, v] = this.on(p, s.m), end = p.length * .1 - .1, [a, b] = s.m + 1.45 < end ? this.on(p, s.m + 1.45) : (() => { const e = p.at(-1), q = this.on(p, end - .5), l = hypot(e[0] - q[0], e[1] - q[1]) || 1, o = min(s.free ?? .9, s.m + 1.45 - end); return [e[0] + (e[0] - q[0]) / l * o, e[1] + (e[1] - q[1]) / l * o]; })(); w.x = x; w.v = v;
    const to = atan2(a - x, b - v); s.h = s.h === undefined ? to : ang(s.h + cl(ang(to - s.h) * mix(3, 9, cl(speed / 9)), -7, 7) * dt); w.h = s.h; const d = max(1.1, hypot(a - x, b - v)); Object.assign(g, {x: w.x + sin(s.h) * d, v: w.v + cos(s.h) * d, h: s.h}); g.y += (Haunt.floorY(g.x, g.v, {y: g.y}) - g.y) * min(1, dt * 12); const k = s.k_ = (s.k_ || 0) + dt * (1.7 + speed * .45);
    g.how = {b: 0, heavy: true, hair: 'back', reach: .72, bow: .62 + .05 * sin(k * 2), sway: .5 * sin(k), tip: .20 * sin(k * .5 + 1)}; Haunt.show(dt, s.fresh); s.fresh = false; this.ride = {y: .50 + .035 * sin(k * 2), pitch: -.47 + .03 * sin(k), roll: 3.2 * sin(k * .8)}; if ((s.beat -= dt) <= 0) { s.beat = mix(1.85, .42, cl(speed / 9)); Night.drag(w.x, w.v); }
  },
  act(a) { Object.assign(this.s, {act: a, t: 0, m: 0, h: undefined, beat: .1, fresh: true}); },
  /** The whole of it, bit by bit. [back]: to where the walk begins. */
  play(dt, w, back, hint) {
    const s = this.s, H = Haunt, den = s.den; s.t += dt; H.torch += (1 - H.torch) * min(1, dt * 8); H.dim = H.out = 0; Night.drone(0, s.act === 'wasted' && s.t > 5 ? .16 : s.act === 'wake' ? .22 : 0); if (s.cues?.[0]?.[0] < s.t) s.cues.shift()[1](); // after the scream, nothing: only what is dragged
    if (s.act === 'grab') { H.lunge(dt, w); this.dark(sm((s.t - 1.12) / .13)); if (s.t < 1.27) return; const p = H.calm || !den ? null : this.near(w, den); if (p) { s.p = p; this.act('here'); } else if (den && !H.calm) this.there(w); else this.wasted(w); return; }
    if (s.act === 'here') { const end = s.p.length * .1 - .1; this.haul(dt, w, s.p, this.pace(s.t, 99)); this.dark(max(1 - sm(s.t / .22), sm((s.m - end + 3.2) / 2.2))); if (s.m >= end - .6 || s.t > 6) this.there(w); return; }
    if (s.act === 'there') { const end = s.p.length * .1 - .1; this.haul(dt, w, s.p, this.pace(s.t + .3, end - s.m)); this.dark(max(1 - sm(s.t / .22), sm((s.m - end + .7) / .6))); if (s.m >= end || s.t > 14) { this.door(den.d, false); Night.slam(den.d.o.x, den.d.o.v); this.over_(w, den); this.wasted(w); } return; }
    if (s.act === 'wasted') {
      const g = H.her; if (g) { g.age += dt; Object.assign(g.how, {bow: mix(g.how.bow, this.ride ? .92 : .06, min(1, dt * 1.6)), tip: .34 * sm(s.t / 4), reach: mix(g.how.reach ?? .5, this.ride ? .55 : .3, min(1, dt * .7)), sway: 0}); H.show(dt); if (this.ride) { this.ride.y += (.34 - this.ride.y) * min(1, dt * 2);  this.ride.roll += (9 - this.ride.roll) * min(1, dt * .8); } } this.dark(max(this.ride ? 1 - sm((s.t - .35) / .5) : 0, sm((s.t - 4.6) / 2))); if (s.t > 6.8) H.her = null; if ((s.beat -= dt) <= 0) { s.beat = 1.3 + s.t * .08; Night.heart(max(.25, .9 - s.t * .07)); }
      const left = Math.ceil(this.WAIT - s.t); if (left !== s.left) { s.left = left; this.el('wait').textContent = left === this.WAIT ? 'Wait for 10 seconds' : `Wait for ${max(1, left)} second${left > 1 ? 's' : ''}`; } if (s.t < this.WAIT) return;
      document.body.classList.remove('wasted'); H.her = null; if (!den) { hint(''); back(); } else { this.put(w, ...den.in, den.y, den.f); w.h = atan2(den.d.o.x - w.x, den.d.o.v - w.v); } this.ride = {y: .4, pitch: den ? .20 : -.4, roll: 9}; this.act('wake'); document.body.classList.add('waking'); if (den) { const {x, v} = den.d.o, h = atan2(x - w.x, v - w.v); s.cues = [[2.3, () => { this.pass_ = 0; this.passing = den.d; Night.step(x + sin(h) * .5, v + cos(h) * .5, 0); Night.step(x + sin(h) * .5, v + cos(h) * .5, .6); }], [4.2, () => Night.breath(x, v)]]; } return;
    }
    if (s.act === 'wake') { // the eyes open, close, and open again; everything is blurred, and somebody stands outside the door
      const T = 6.4, k = sm((s.t - 3.4) / 2.6), open = max(.55 * sm((s.t - .5) / .5) * (1 - sm((s.t - 1.3) / .35)), .8 * sm((s.t - 2.1) / .5) * (1 - .8 * sm((s.t - 2.9) / .2) * (1 - sm((s.t - 3.1) / .3))), sm((s.t - 3.2) / .8)); this.dark(1 - open); this.el('stage').style.filter = H.calm ? '' : `blur(${(15 * (1 - sm((s.t - .8) / 5.2))).toFixed(1)}px)`; this.ride = {y: mix(.4, 1.62, k), pitch: mix(den ? .20 : -.4, .13, k), roll: 9 * (1 - k)}; if ((s.beat -= dt) <= 0) { s.beat = .95 + s.t * .09; Night.heart(max(.2, 1 - s.t * .12)); }
      if (s.t > 4.6) document.body.classList.remove('waking'); if (s.t < T) return; if (!den) { this.end(); H.reset(); H.told = H.rang = true; H.grace = 14; return; } const d = den.d; this.end(); H.reset(); H.told = H.rang = true; H.trail = []; this.locked = {d, p: 0, beat: 4, said: 0, lines: this.cracks()}; Voice.say("I don't know this room. It isn't on my map. The door is locked."); }
  },
  /** The first metres from where they were caught, towards the den if it's on this storey. */
  near(w, den) { const go = q => { try { return findWalk(w.x, w.v, ...q); } catch { return null; } }, to = w.f === den.f ? go(den.out) : null, p = to?.length ? to : Object.values(NODES).filter(n => (n.f ?? 0) === w.f && hypot(n.x - w.x, n.v - w.v) > 5 && hypot(n.x - w.x, n.v - w.v) < 25).sort((a, b) => hypot(a.x - w.x, a.v - w.v) - hypot(b.x - w.x, b.v - w.v)).slice(0, 4).map(n => go([n.x, n.v])).find(q => q?.length); if (!p) return null; const l = this.line([[w.x, w.v], ...p]); return l.length > 28 ? l.slice(0, 420) : null; },
  /** Then along the corridor to the store, and in. */
  there(w) { const {den} = this.s; this.door(den.d, true); Night.creak(den.d.o.x, den.d.o.v); const p = this.line([...den.from, [den.d.o.x, den.d.o.v], den.in]); this.s.p = p.slice(-260); const [x, v] = this.s.p[0]; this.put(w, x, v, Own.place.ground(x, v, den.y + .1), den.f); Object.assign(Haunt.her, {x, v, y: w.y}); this.act('there'); const l = hypot(den.in[0] - den.d.o.x, den.in[1] - den.d.o.v) || 1; this.s.free = max(.2, room(...den.in, atan2(den.in[0] - den.d.o.x, den.in[1] - den.d.o.v), 1.4) - .35); },
  /** Inside: they lie there, and she stands over them, in front of the door. */
  over_(w, den) { const h = atan2(den.d.o.x - den.in[0], den.d.o.v - den.in[1]); this.put(w, ...den.in, Own.place.ground(...den.in, den.y + .1), den.f); w.h = h; Object.assign(Haunt.her, {x: w.x + sin(h) * .92, v: w.v + cos(h) * .92, y: w.y, h}); Haunt.her.how = {b: 0, heavy: true, hair: 'back', bow: .5, reach: .1}; Haunt.show(0, true); this.ride = {y: .42, pitch: -.62, roll: 2}; },
  wasted(w) { this.act('wasted'); { const o = this.s.den?.d.o, x = o?.x ?? w.x + sin(w.h) * 1.5, v = o?.v ?? w.v + cos(w.h) * 1.5, h = atan2(x - w.x, v - w.v); this.s.cues = [[3.0, () => Night.leaves(x, v, h)], [8.4, () => o ? Night.lock(x, v) : Night.creak(x, v)]]; } this.s.fresh = false; this.s.left = 0; if (Haunt.her) Haunt.her.age = 0; document.body.classList.remove('dragged'); document.body.classList.add('wasted'); Night.wasted(); },
  end() { this.s = this.ride = null; this.el('stage').style.filter = ''; Haunt.frozen = 0; this.dark(0); document.body.classList.remove('dragged', 'wasted', 'waking'); },
  // ---- Locked in ----
  /** Where the leaf of that door hangs just now, as a matrix. */
  leaf(r, d) { const {o} = d, q = r.at(o), at = q.e.parts.leaf.at, g = Own.place.swing.get(o.id) || 0, w = o.o?.way, a = g * 1.45 * (w === 'back' ? -1 : w === 'front' ? 1 : d.side ?? 1); return times(q.m, o.o?.hinge ? matrixOf(-at[0], at[1], at[2], PI + a) : matrixOf(at[0], at[1], at[2], -a)); },
  /** From the leaf's own measures into the campus. */
  on_(m, x, y, z) { return [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], -(m[2] * x + m[6] * y + m[10] * z + m[14])]; },
  /** Which face of it they stand before. */
  face(m) { const w = Haunt.w, far = z => { const p = this.on_(m, .47, 1, z); return hypot(p[0] - w.x, p[2] - w.v); }; return far(.1) < far(-.1) ? 1 : -1; },
  /** How the wood gives way: jagged lines from where it is hit, each with the moment it shows. */
  cracks() {
    const out = []; for (let i = 0; i < 13; i++) { let a = i / 13 * 2 * PI + rnd(-.2, .2), x = .60 + .03 * cos(a), y = 1.16 + .03 * sin(a), at = .05 + .30 * random() * (i % 3 ? 1 : .2); for (let k = 0; k < 7; k++) { const l = rnd(.05, .15) * (abs(sin(a)) > .6 ? 1.5 : .8), b = [cl(x + cos(a) * l, .02, .93), cl(y + sin(a) * l, .05, 2.05)]; out.push({a: [x, y], b, at, r: rnd(.0025, .006) * (1 - k / 9)}); [x, y] = b; if (x < .03 || x > .92) break; a += rnd(-.8, .8); at += rnd(.04, .13); } } return out;
  },
  /** Light and wood: the crack below the door with whoever passes outside, the broken lines, what flies off. */
  draw(r) {
    const d = this.locked?.d || (this.s?.act === 'wake' ? this.s.den?.d : null) || null, chips = this.chips || []; if (!d && !chips.length || !Own.on || Haunt.view !== 'eyes') return; r.rise = 0; const lamp = Her.light(r.gl), shine = (a, b, t, c, t2 = t) => r.bar(a, b, t, c, t2, lamp); for (const c of chips) r.bar([c.x, c.y, c.v], [c.x + c.d[0] * c.l, c.y + c.d[1] * c.l, c.v + c.d[2] * c.l], c.r, c.c);
    if (!d) return; const m = this.leaf(r, d), z = this.face(m), P = (x, y, o = .026) => this.on_(m, x, y, z * o), p = this.locked?.p || 0, t = this.passing === d ? this.pass_ : 99, W = .24, at = t < 1.1 ? mix(-.4, .5, sm(t / 1.1)) : t < 3.4 ? .5 : mix(.5, 1.5, sm((t - 3.4) / .9)), glow = [.80, .60, .34];
    const M = r.at(d.o).m, Q = x => this.on_(M, x - .475, .009, z * .121); // before the skirting, where the gap is
    for (const [a, b] of [[.03, min(.92, at - W / 2)], [max(.03, at + W / 2), .92]]) if (b - a > .01) shine(Q(a), Q(b), .008, glow, .009);
    if (this.locked) { for (const q of this.locked.lines) if (q.at < p) { const g = cl((p - q.at) / .12), b = [0, 1].map(i => mix(q.a[i], q.b[i], g)); r.bar(P(...q.a), P(...b), q.r * (1 + 1.2 * p), [.012, .009, .008], .003); if (p > .42 && q.r > .0035) shine(P(...q.a, .0275), P(...b, .0275), q.r * .5 * (p - .42) * 1.7, [1.2, .92, .55], .0025); } if (p > .12) shine(P(.948, .25), P(.948, 1.95), .003 + .010 * p, glow.map(k => k * (.5 + p)), .004); }
  },
  /** Beside the handle, for the word there: x, height, v. */
  spot(r) { if (!this.locked || Haunt.frozen || !this.reach() || !r?.at) return null; const m = this.leaf(r, this.locked.d); return this.on_(m, .80, 1.12, this.face(m) * .05); },
  move(dt) { if (this.pass_ !== undefined && (this.pass_ += dt) > 5) this.pass_ = this.passing = undefined; for (const c of this.chips || []) { c.t += dt; c.w -= 9.8 * dt; c.x += c.u * dt; c.v += c.k * dt; c.y += c.w * dt; if (c.y < c.low) { c.y = c.low; c.u *= .5; c.k *= .5; c.w = 0; } } if (this.chips?.length && this.chips[0].t > 9) this.chips.shift(); },
  burst(n, d) { const w = Haunt.w, {o} = d, l = hypot(w.x - o.x, w.v - o.v) || 1, a = (w.x - o.x) / l, b = (w.v - o.v) / l; this.chips ??= []; for (let i = 0; i < n; i++) { const e = [rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)], k = hypot(...e) || 1, s = rnd(-.3, .3); this.chips.push({x: o.x + a * .08 + b * s, v: o.v + b * .08 - a * s, y: d.y + rnd(.8, 1.4), low: d.y + .012, u: a * rnd(.4, 2.0) + rnd(-.6, .6), k: b * rnd(.4, 2.0) + rnd(-.6, .6), w: rnd(.2, 2.2), d: e.map(q => q / k), l: rnd(.03, .13), r: rnd(.003, .008), c: [.22, .14, .09].map(q => q * rnd(.7, 1.5)), t: 0}); } if (this.chips.length > 70) this.chips.splice(0, this.chips.length - 70); },
  reach() { const {d} = this.locked, w = Haunt.w; return hypot(d.o.x - w.x, d.o.v - w.v) < 2.3; },
  tick(dt) { const q = this.locked; Night.drone(.7, .14); if (hypot(q.d.o.x - Haunt.w.x, q.d.o.v - Haunt.w.v) > 9 || abs(q.d.y - Haunt.w.y) > 1.5) { this.free(); return; } q.p = max(0, q.p - dt * .05); q.jolt = max(0, (q.jolt || 0) - dt * 5); if ((q.beat -= dt) <= 0) { q.beat = 7 + 8 * random(); const {x, v} = q.d.o; [() => Night.breath(x, v), () => Night.scrape(x, v), () => Night.hum(x, v)][q.said++ % 3](); } },
  /** One blow against the door. */
  hit() { const q = this.locked; if (!q || Haunt.frozen || !this.reach()) return; q.p += .09; q.jolt = 1; q.beat = max(q.beat, 3); const {o} = q.d, b = Own.place.inLift({o, c: cos(o.r * RAD), s: sin(o.r * RAD)}, Haunt.w.x, Haunt.w.v)[1]; q.d.side = b > 0 ? -1 : 1; Own.place.swing.set(o.id, .035 + .075 * q.p); Night.bash(o.x, o.v, q.p); this.burst(q.p < .3 ? 1 : 2 + floor(5 * q.p), q.d); if (q.p < 1) return; this.burst(26, q.d); this.door(q.d, true); Night.crash(o.x, o.v); this.locked = null; Haunt.grace = 16; Haunt.safe = 0; Haunt.next = 25; Haunt.small = 6; this.say('You’re out. Leave the campus.'); Voice.say('Door open. Go. Quickly.'); },
  say() {},
  /** The night is over, or somebody chose another time or place: nobody stays locked in. */
  free() { const d = this.locked?.d || this.s?.den?.d; if (this.s) this.end(); this.locked = null; if (d) this.door(d, true); this.tidy(Haunt.w); },
  /** The stores are locked again once nobody's near. */
  tidy(w) { if (!this.s && !this.locked) for (const {d, in: q} of this.rooms || []) if (d.open && hypot(q[0] - w.x, q[1] - w.v) > 4) this.door(d, false); },
};
