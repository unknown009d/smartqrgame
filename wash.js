'use strict';
// The first key somebody finds that night is wet with something, and then so are their hands: at the gate the key slips out of
// their fingers. They have to wash, and the only water at this hour is in the toilets, where she is most of the time. While the
// tap runs they look down at the basin, up into the mirror, down, and up again. The mirror is a real one, it shows the room
// behind them, at night only, and once it shows somebody more. Whoever turns round finds nobody. Then they themselves wear
// dark glasses for a moment, and that they have seen before: on the photos in the Director's room (photos.js). The key they had
// laid beside the tap is gone, and lies up there below them. Once a night is enough.
const SKIN_ = [.722, .478, .298];
const Wash = {
  dirty: false, done: false, on: null, t: 0, glass: null, near: null, show: 0, wait: 0, told: 0, taps: null, LONG: 11.4, W: 330, H: 440,
  clear() { this.water(false); this.on = null; this.dirty = this.done = this.met = this.dry = this.saw = this.owed = this.tell = this.lost = false; this.told = 0; this.t = this.wait = 0; this.show = 0; this.body(); },
  body() { document.body.classList.toggle('stained', this.dirty && Trap.on); document.body.classList.toggle('washing', !!this.on); },
  /** Every wash basin/tap anywhere that one can stand at, with mirror info when a mirror hangs over it. */
  basins() {
    if (this.of === Own.L) return this.taps; this.of = Own.L; const L = Own.L, P = Own.place, all = []; for (const o of L.objects) if (/^basins?$/.test(o.m)) {
      const m = L.objects.filter(q => q.m === 'mirror' && q.f === o.f && hypot(q.x - o.x, q.v - o.v) < .85)[0] || null, s = scaleOf(o), y = P.ys[o.f] + upAt(L, o.f, ...local(o, 0, .8));
      const findStand = lx => { let p = null; for (let z = .45; z <= 1.15 && !p; z += .05) { const c = local(o, lx, z); if (!P.hit(...c, .22, y)) p = c; } return p || local(o, lx, .65 * s[2]); };
      const stand = findStand(0), xs = o.m === 'basin' ? [0] : [0, -.7 * s[0], .7 * s[0]];
      const taps = xs.map(lx => { const sp = lx ? findStand(lx) : stand, tp = local(o, lx, (o.m === 'basin' ? -.02 : -.06) * s[2]), bv = local(o, lx, (o.m === 'basin' ? .02 : .03) * s[2]); return {lx, x: sp[0], v: sp[1], h: atan2(tp[0] - sp[0], tp[1] - sp[1]), tap: tp, bowl: [...bv, .142 * s[0], .142 * s[2] * (o.m === 'basin' ? .8 : 1), o.r * RAD]}; });
      const info = {o, f: o.f, y, x: stand[0], v: stand[1], h: atan2(o.x - stand[0], o.v - stand[1]), tap: taps[0].tap, bowl: taps[0].bowl, taps, hasMirror: !!m};
      if (m) { const a = m.r * RAD, k = scaleOf(m), y0 = footOf(L, m, Own.ys); Object.assign(info, {n: [sin(a), cos(a)], m: [...local(m, 0, .030)], a, w: .54 * k[0], lo: y0 + .03 * k[1], hi: y0 + .77 * k[1]}); }
      all.push(info);
    } return this.taps = all;
  },
  /** True only while she is actively chasing, attacking, or right on top of the player. */
  blocked(g, w) { return !!g && (/^(follow|snap|dash|crawl|climb|ambush)$/.test(g.state) || g.state === 'seek' && w && hypot(g.x - w.x, g.v - w.v) < 2.2); },
  /** Something is on the key. */
  stain() { if (this.done || this.dirty || Glass.dead || !this.basins().length) return false; this.dirty = true; this.wait = this.told = 0; this.body(); return true; },
  /** The key won't turn in fingers like these: not until they've washed, unless there is no time left for that at all. */
  slips() { return this.dirty && !Glass.dead && !Haunt.chase && Trap.clock < Haunt.CHASE; },
  slip() { const g = Trap.gate, w = Haunt.w; Night.lock(g.x, g.v); setTimeout(() => Trap.on && Trap.jingle(w.x, w.v, .8), 420); Trap.jolt = .5; if (this.t - (this.said ?? -9) < 6) return; this.said = this.t; Trap.lines = []; Trap.line = 0; Trap.say(.7, 'It slips. My fingers are all sticky.', .4, 'I have to wash this off first.'); this.wait = 0; },
  /** What there is to do at any basin or tap. */
  offer(w, at) {
    if (this.on || !this.dirty || this.blocked(Haunt.her, w)) return null;
    let best = null, bestD = 99;
    for (const q of this.basins()) {
      if (q.f !== w.f || abs(q.y - w.y) > 1.0) continue;
      for (const t of q.taps) {
        const d = hypot(t.tap[0] - w.x, t.tap[1] - w.v);
        if (d < bestD && at(t.tap[0], t.tap[1], 1.85, 1.05) && (d < .95 || Haunt.sees(w, {x: t.x, v: t.v}))) { bestD = d; best = {q, t}; }
      }
    }
    if (best) { const {q, t} = best; return {p: [t.tap[0], q.y + 1.0, t.tap[1]], text: 'Wash your hands', do: () => this.begin(q, t)}; }
    const s = Own.L.objects.find(o => o.m === 'kitchensink' && o.f === w.f && at(o.x, o.v, 1.7, 1.0));
    return s && this.t - (this.dryAt ?? -9) > 2.5 ? {p: [s.x, w.y + .95, s.v], text: 'Turn the tap', do: () => { const again = this.dry; this.dry = true; this.dryAt = this.t; Night.lock(s.x, s.v); Trap.lines = []; Trap.line = 0; Trap.say(.5, again ? 'Still nothing. Not a drop.' : 'Nothing. Not a drop.', .4, 'The toilets, then.'); }} : null;
  },
  begin(q, t = q.taps[0]) { if (this.on) return; const w = Haunt.w; Trap.lean = Trap.grip = null; Trap.lines = []; Trap.line = 0; this.on = {q, t: 0, nod: 0, ghost: null, over: this.met || !q.hasMirror, x: t.x, v: t.v, h: t.h, tap: t.tap, bowl: t.bowl}; Object.assign(w, {path: null, turnTo: undefined}); this.squeak(q, t.tap); this.water(true, t.tap); this.body(); },
  squeak(q, p = q.tap) { if (!Night.c) return; const o = Night.from(...p, .5); for (let i = 0; i < 5; i++) Night.tone(o, 1250 + 160 * i + 60 * random(), 1500 + 120 * i, .06, .035, {type: 'triangle', at: i * .085}); },
  /** Running water, for as long as the tap is open. */
  water(on, p = this.on?.tap || this.on?.q?.tap) {
    const c = Night.c; if (!c) return; if (!on) { const s = this.flow; this.flow = null; if (s) { s.g.gain.setTargetAtTime(0, c.currentTime, .09); setTimeout(() => s.all.forEach(q => q.stop()), 700); } return; }
    if (this.flow) return; const o = Night.from(...p, .35), g = c.createGain(), all = []; Night.rush(o, 900, 900, .02, 1e-4); /* so that there is noise to take */ g.gain.value = 0; g.gain.setTargetAtTime(1, c.currentTime, .25); g.connect(o); for (const [f, z, l] of [[1900, .7, .16], [4300, 1.1, .07], [420, 1.6, .10]]) { const s = c.createBufferSource(), b = c.createBiquadFilter(), v = c.createGain(); s.buffer = Night.noise; s.loop = true; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = z; v.gain.value = l; s.connect(b).connect(v).connect(g); s.start(0, random()); all.push(s); } this.flow = {g, all, o, at: c.currentTime};
  },
  /** They walk away from it, or she has them. */
  stop() { if (!this.on) return; this.on = null; this.water(false); this.body(); },
  /** Where somebody can stand in that room so that the mirror shows them beside the one who looks: as far back as there is room. */
  place(q, back) {
    if (!q.hasMirror) return null;
    const P = Own.place, [a, b] = q.n; let best = null, most = -9; for (let d = 1.0; d < 4.6; d += .1) for (let s = -1.4; s <= 1.4; s += .1) { const x = q.x + a * d + b * s, v = q.v + b * d - a * s; if (P.hit(x, v, .2, q.y) || room(q.x, q.v, atan2(x - q.x, v - q.v), 6) < hypot(x - q.x, v - q.v) - .05) continue; const D = (q.x - q.m[0]) * a + (q.v - q.m[1]) * b, half = q.w / 2 * (2 * D + d) / D, z = abs(s) * D / (2 * D + d) / (q.w / 2); if (abs(s) > half - .22 || abs(s) < (back ? .42 : .30)) continue; const k = back ? d - z * .5 : -abs(d - 1.0) - abs(abs(s) - .36); if (k > most) { most = k; best = {x, v, h: atan2(q.x - x, q.v - v)}; } } return best;
  },
  looks(w, s) { return abs(ang(w.h - s.h)) < .55; },
  tick(dt, w) {
    this.t += dt; if (this.dirty && (Glass.dead || !Trap.on)) { this.dirty = false; this.body(); } this.think(dt, w); const s = this.on; if (!s) return; const q = s.q, calm = Haunt.calm, was = s.t, at = T => s.t >= T && was < T;
    if (Haunt.frozen || Trap.hide || w.f !== q.f || this.blocked(Haunt.her, w) || s.t > .9 && hypot(w.x - s.x, w.v - s.v) > .42) { this.stop(); return; }
    if (s.t < .9) { const k = 1 - Math.exp(-dt * 8); w.x += (s.x - w.x) * k; w.v += (s.v - w.v) * k; w.h += ang(s.h - w.h) * (1 - Math.exp(-dt * 6)); w.path = null; }
    Haunt.next = max(Haunt.next, 7); Haunt.small = max(Haunt.small, 7); Haunt.grace = max(Haunt.grace, 3); Trap.heard = null; const looks = this.looks(w, s); if (s.t < .9 || abs(ang(w.h - s.h)) < 1.5) s.t += dt; // with their back to it nothing gets clean
    // Down at the water, up, down again; and then up
    const down = calm ? 0 : .60 * (sm((s.t - .5) / 1.0) * (1 - sm((s.t - 3.7) / 1.1)) + sm((s.t - 5.5) / .9) * (1 - sm((s.t - 7.7) / 1.2))); s.nod += (down * (looks ? 1 : 0) - s.nod) * min(1, dt * 7);
    if (at(1.7)) Trap.say('It won’t come off.'); if (at(7.0) && q.hasMirror) { s.who = this.place(q, true); Night.drone(0); }
    if (s.who && !s.ghost && s.t > 7.2 && !s.over) { s.ghost = {...s.who, seen: 0, off: 0}; this.met = true; }
    const g = s.ghost; if (g) {
      const up = s.nod < .22 && looks; if (up) { g.seen += dt; g.off = 0; } else if (g.seen) g.off += dt; if (g.seen && !g.near && g.off > .25 || g.seen > (calm ? 1.6 : 2.3) && !g.near) { // they looked away, or long enough
        const n = calm || g.off ? null : this.place(q, false); if (n && g.seen > 1) { Haunt.out = .16; Night.click(); Object.assign(g, n, {near: true, seen: 0, off: 0}); Haunt.fear = 1; Night.heart(1); } else { if (!calm) Haunt.out = .3; s.ghost = null; s.over = true; } }
      else if (g.near && (g.seen > 1.05 || g.off > .1)) { Haunt.out = .55; Night.click(); s.ghost = null; s.over = true; }
      if (s.t > this.LONG - .4 && !s.over) s.t = this.LONG - .4; // the water runs on as long as she's there
    }
    if (s.over && !this.saw && s.t > 8.4) { this.saw = true; s.dark = q.hasMirror ? 2.4 : 0; } if (s.dark) s.dark = max(0, s.dark - dt * (looks && s.nod < .3 ? 1 : .2)); /* it waits for them to look */ if (s.t < this.LONG || s.dark > .35) return; this.finish(w, q, s.tap);
  },
  finish(w, q, tap = q.tap) {
    this.stop(); this.squeak(q, tap); this.dirty = false; this.done = true; this.body(); Trap.lines = []; Trap.line = 0; Trap.say(.9, 'Clean.'); if (this.below()) { this.lost = Trap.has; this.owed = this.tell = true; Photos.told = 0; Trap.drop(w.f); } if (Night.c) for (const [i, t] of [1.3, 2.6, 4.4].entries()) Night.tone(Night.from(...tap, .8), 950 + 200 * random(), 1900, .06, .13 - .03 * i, {at: t});
    // Somebody else has been at the glass, from the other side; and the water could be heard all along the corridor
    if (q.hasMirror) { this.mark = {x: q.m[0] - q.n[0] * .012 + q.n[1] * q.w * .27, v: q.m[1] - q.n[1] * .012 - q.n[0] * q.w * .27, y: mix(q.lo, q.hi, .30), r: q.a, d: 0, f: q.f, k: .84, old: .05, mirror: true}; Trap.prints.push(this.mark); } const d = this.door(q); if (d && random() < .62) Trap.hear(...d, q.f); if (Trap.heard) { Trap.heard.t = 6.5 + 3 * random(); Trap.say(.8, 'Steps. Somebody heard the water.', ...(Trap.lamp ? ['The light. Turn off the light.'] : ['Don’t move.'])); } else { Trap.say(.5, 'Now out of here.'); Trap.hush(14 + 8 * random()); }
  },
  /** Where the key waits for them: in the Director's room, as close below this year's photo as anything stands. */
  below() { const p = Photos.place().at(-1); return p && Trap.spots.filter(s => !s.hang && Trap.roomOf(s) === 'director').sort((a, b) => hypot(a.x - p.x, a.v - p.v) - hypot(b.x - p.x, b.v - p.v))[0] || null; },
  /** Before the door of that room, on the other side: as far as she comes to listen, so that whoever stands still in the dark can stay unseen. */
  door(q) { const d = Trap.leaves().filter(d => d.f === q.f && hypot(d.o.x - q.x, d.o.v - q.v) < 5).sort((a, b) => hypot(a.o.x - q.x, a.o.v - q.v) - hypot(b.o.x - q.x, b.o.v - q.v))[0]; if (!d) return null; const s = Trap.at_(d, q.x, q.v)[1] > 0 ? -1 : 1; return local(d.o, 0, s * .75); },
  /** Words for it, only if they need them: first what to do, then where that is. */
  think(dt, w) {
    if (this.tell && !this.on && !Haunt.frozen && !Haunt.her && !Haunt.chase && !Trap.heard && !Trap.hide && !Trap.book && Trap.line <= 0 && !Trap.lines.length) { this.tell = false; Trap.say(...(this.lost ? ['The key. I put it right here.', 1.2] : [.4]), 'Those glasses. I’ve seen them before.', .4, 'On the photos. In the Boss’s room.'); return; }
    if (!this.dirty || this.on || Haunt.frozen || Haunt.her || Haunt.chase || Trap.hide || Trap.book || Trap.line > 0 || Trap.lines.length) return; this.wait += dt; if (this.told > 2 || this.wait < [16, 40, 60][this.told]) return; this.wait = 0; const h = Trap.of(w.x, w.v), here = h === Trap.house;
    Trap.say([here ? 'There are toilets on every floor. Behind the stairs.' : 'The toilets in the Admin Block. Behind the stairs.', 'The phone could take me to the toilet.', 'I need water. I can’t hold anything like this.'][this.told++]);
  },
  /** They can't walk while they step up to it. */
  still() { return !!this.on && this.on.t < .9; },
  tip() { const s = this.on; return s && s.nod > .002 ? {nod: s.nod, roll: 0, y: -.05 * s.nod} : null; },

  // ---- The mirror ----
  /** The one they stand before, close enough to see anything in it. */
  facing(w) { if (!Trap.on || Haunt.frozen || Trap.hide || !Own.on) return null; return this.basins().find(q => q.hasMirror && q.f === w.f && (w.x - q.m[0]) * q.n[0] + (w.v - q.m[1]) * q.n[1] > .22 && hypot(w.x - q.m[0], w.v - q.m[1]) < (LIGHT ? 2 : 3.4) && abs(ang(atan2(q.m[0] - w.x, q.m[1] - w.v) - w.h)) < 1.15 && room(w.x, w.v, atan2(q.m[0] - w.x, q.m[1] - w.v), 4) > hypot(q.m[0] - w.x, q.m[1] - w.v) - .55) || null; },
  /** The room as it looks from behind the glass, before the picture itself is drawn. [cam]: their eyes, over the floor they stand on. */
  look(w, cam) {
    const q = this.near = this.facing(w), s = Own.scene; if (!q || !s) { this.fresh = false; return; } const gl = s.gl; if (this.fresh && LIGHT && (this.skip = !this.skip)) return; let W = LIGHT ? 180 : this.W, H = round(W * (q.hi - q.lo) / q.w); if (gl.canvas.width < W || gl.canvas.height < H) return;
    const [a, b] = q.n, D = (cam.x - q.m[0]) * a + (cam.v - q.m[1]) * b; if (D < .12) return; const ex = cam.x - 2 * D * a, ev = cam.v - 2 * D * b, yaw = atan2(a, b), ey = cam.y + w.y, r = [cos(yaw), -sin(yaw)], side = (q.m[0] - ex) * r[0] + (q.m[1] - ev) * r[1], l = side - q.w / 2, e = side + q.w / 2, lo = q.lo - ey, hi = q.hi - ey, t = 2 * D / (hi - lo), eye = Renderer.camera(ex, cam.y, ev, yaw, 0, 2 * Math.atan(1 / t), q.w / (q.hi - q.lo), -(e + l) / (e - l), -(hi + lo) / (hi - lo), D + .03, 60);
    eye.look = s.sunAt.slice(); const keep = s.ink, H_ = Haunt, beam = H_.beam, from = H_.beamAt, k = 2 * (beam[0] * a - beam[2] * b), z = 2 * ((from[0] - q.m[0]) * a + (-from[2] - q.m[1]) * b); H_.beam = [beam[0] - k * a, beam[1], beam[2] + k * b]; H_.beamAt = [from[0] - z * a, from[1], from[2] + z * b]; s.ink = null; this.inside = true;
    try { s.draw(eye, W, H, {people: r_ => this.others(r_, w, q), hide: Haunt.person, codes: false, mist: .004, lift: w.y}); } finally { s.ink = keep; H_.beam = beam; H_.beamAt = from; this.inside = false; }
    if (this.gl !== gl) this.make(s); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.tex); if (this.size !== W * 1e4 + H) { this.size = W * 1e4 + H; gl.copyTexImage2D(gl.TEXTURE_2D, 0, gl.RGB, 0, 0, W, H, 0); } else gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, W, H); gl.bindTexture(gl.TEXTURE_2D, null); this.fresh = q;
  },
  /** Who is in it: they themselves, whoever really is there, and once somebody who isn't. */
  others(r, w, q) {
    r.rise = 0; const s = this.on, wash = s && s.q === q ? k => [[k * .07, 1.02, .34], [k * .25, 1.10, .06]] : null; Photos.figure(r, w.x, w.y, w.v, {hair: 'yours', skin: '#b87a4c', c: Photos.YOU, wear: 'shirt', legs: '#34405a'}, {h: w.h, dark: s?.dark > 0, arms: wash || this.holds(w)}); if (!wash) this.held(r, w); const g = Haunt.her; if (g && g.state !== 'behind') { r.rise = g.y ?? 0; Her.draw(r); }
    const n = s?.ghost; if (n) { r.rise = w.y; Her.ghost(r, {kind: 4, x: n.x, v: n.v, h: n.h, size: 1, tall: n.near ? 1.08 : 1}, 1); } r.rise = w.y;
  },
  /** Their hands as they hold them: the cane in the left one, the phone in the right one, up when it's up, hanging down once it's put away. */
  holds(w) { const up = this.up = (this.up ?? 0) + ((document.body.classList.contains('raised') ? 1 : 0) - (this.up ?? 0)) * .16, air = Haunt.calm ? 0 : .016 * (Trap.chest || 0), b = .006 * sin(this.t * 1.3) + air; this.cane_ = [-.30, 1.03 + b, .27]; this.phone_ = [mix(.185, .075, up), mix(1.20, 1.36, up) + b, mix(.31, .35, up)]; return k => k < 0 ? [this.cane_, [-.31, 1.13 + b * .6, -.02]] : w.phone ? [this.phone_, [mix(.30, .27, up), mix(1.10, 1.14, up) + b * .6, .03]] : [[.27, .82, .02], [.27, 1.10, -.03]]; },
  /** The things themselves. [r.rise] is the floor they stand on; heights from there. */
  held(r, w) {
    const sn = sin(w.h), cs = cos(w.h), t = .95 + .10 * .5, at = (a, b, f) => [w.x + a * cs + f * sn, w.y + b * t, w.v - a * sn + f * cs], [a, b, f] = this.cane_, side = .20 * sin((w.gait || 0) * PI / 1.44), tip = [a + side, .03, 1.02], m = k => at(...[a, b, f].map((q, i) => mix(q, tip[i], k)));
    r.bar(m(-.13), m(.055), .0170, [.07, .07, .09], .0140); r.bar(m(.055), m(.075), .0140, [.45, .47, .50]); r.bar(m(.075), m(.80), .0125, [.96, .97, .95]); r.bar(m(.80), m(1), .0115, [.86, .24, .16]); for (let i = 0; i < 4; i++) { const k = -.045 + i * .030, p = m(k); r.orb(p[0] + .012 * sn, p[1], p[2] + .012 * cs, .030, .0125, SKIN_, .021, w.h); }
    if (!w.phone) return; const [x, y, z] = this.phone_, o = z - .028; r.cube(...at(x, y - .062, o), .078, .160, .010, w.h, [.055, .058, .075]); r.cube(...at(x + .020, y + .060, o + .006), .028, .028, .004, w.h, [.12, .125, .15]); // its back, the camera, and the light if it's on
    r.orb(...at(x + .028, y + .076, o + .010), .0055, .0055, [.02, .02, .03], .003, w.h); r.orb(...at(x + .013, y + .076, o + .010), .0085, .0085, Trap.lamp && !Glass.dead ? [30, 28, 22] : [.30, .29, .25], .003, w.h); for (let i = 0; i < 4; i++) r.bar(at(x + .030, y - .040 + i * .021, o + .014), at(x - .043, y - .034 + i * .021, o + .007), .0098, SKIN_);
  },
  make(r) {
    const gl = this.gl = r.gl; this.p = r.program(`#version 300 es
layout(location=0) in vec2 q; uniform mat4 vp; uniform vec3 at, side; uniform vec2 size; out vec2 U; out vec3 P;
void main(){ U = q; P = at + side * (q.x - .5) * size.x + vec3(0., q.y * size.y, 0.); gl_Position = vp * vec4(P, 1.); }`, `#version 300 es
precision highp float; in vec2 U; in vec3 P; layout(location=0) out vec4 O; uniform sampler2D pic; uniform float t;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + 1.), f.x), f.y); }
void main(){ vec2 e = min(U, 1. - U) * vec2(.72, 1.); float edge = smoothstep(.0, .10, min(e.x, e.y) + .05 * n(U * 9.)), spot = smoothstep(.62, .82, n(U * vec2(34., 46.) + 4.)) * (1. - smoothstep(.02, .13, min(e.x, e.y))); // old glass: blind at its edges
  vec2 V = U + .0016 * vec2(n(U * 6.) - .5, n(U * 6. + 9.) - .5), z = vec2(1., .75) * (.0078 + .0070 * n(U * vec2(5., 7.) + 2.)); vec3 c = texture(pic, V).rgb * .10; // misty, here more and there less: only shapes, no edges
  for (int i = 0; i < 18; i++) { float a = float(i) * 2.39996, l = sqrt((float(i) + .5) / 18.); c += texture(pic, clamp(V + z * l * vec2(cos(a), sin(a)), .002, .998)).rgb * .05; } c = c * vec3(.86, .95, .93) * 1.12 + .006; c = mix(c, c * .35 + vec3(.012, .014, .013), max(1. - edge, spot * .6)); O = vec4(c, 1.); }`);
    this.vao = gl.createVertexArray(); gl.bindVertexArray(this.vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null);
    this.tex = gl.createTexture(); this.size = 0; gl.bindTexture(gl.TEXTURE_2D, this.tex); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  },
  draw(r) {
    if (this.inside) return; const q = this.fresh, gl = r.gl, cam = r.cam; if (q && this.gl === gl && cam) { const {u} = this.p, old = gl.getParameter(gl.TEXTURE_BINDING_2D); gl.useProgram(this.p.p); gl.uniformMatrix4fv(u.vp, false, cam.vp); gl.uniform3f(u.at, q.m[0], q.lo, -q.m[1]); const yaw = atan2(...q.n); gl.uniform3f(u.side, cos(yaw), 0, sin(yaw)); gl.uniform2f(u.size, q.w, q.hi - q.lo); gl.uniform1i(u.pic, 0); gl.bindTexture(gl.TEXTURE_2D, this.tex); const ink = r.ink?.ok && r.ink; if (ink) ink.shapes(false); gl.bindVertexArray(this.vao); gl.drawArrays(gl.TRIANGLES, 0, 6); if (ink) ink.shapes(true); gl.bindTexture(gl.TEXTURE_2D, old); gl.useProgram(r.lit.p); gl.bindVertexArray(null); }
    const s = this.on; if (!s) return; if (Trap.has && !s.over) { const [kx, kv] = local(s.q.o, .215 * scaleOf(s.q.o)[0], .13); Trap.gold(r, {x: kx, v: kv, y: s.q.y + .868, h: s.h + .6}); } r.rise = 0; const p = s.tap || s.q.tap, y = s.q.y, k = sm((s.t - .2) / .5), clean = sm((s.t - 1.5) / 8), col = [mix(.20, .62, clean), mix(.035, .70, clean), mix(.030, .72, clean)]; if (k < .05) return; const j = i => .0022 * sin(this.t * 31 + i * 2.1); let was = [p[0], y + .955, p[1]]; for (let i = 1; i <= 4; i++) { const n = [p[0] + j(i), y + mix(.955, .842, i / 4), p[1] + j(i + 3)]; r.bar(was, n, .0075 * k, [.70, .78, .80]); was = n; } // the water, and what it takes along
    const [bx, bv, b1, b2, turn] = s.bowl || s.q.bowl; r.orb(bx, y + .838, bv, b1 * k, .0045, col, b2 * k, turn); for (let i = 0; i < 6; i++) { const a = i * 2.4 + this.t * 5, l = .015 + .045 * ((this.t * 1.7 + i * .37) % 1); r.orb(p[0] + l * cos(a), y + .846, p[1] + l * sin(a), .006, .004, col.map(c => min(1, c * 1.25 + .05))); }
  },
};
