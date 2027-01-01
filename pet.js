'use strict';
// The dogs of the campus, and stroking them. Space beside one: the player crouches, the mouse moves the right hand over him and it lies on his fur where it touches; holding the left button scratches.
// He answers to where the hand is: he pushes his head into it, shuts his eyes, sits down, rolls over for the belly, licks the hand, puts his paws on one's shoulders. Space, Esc or a step: up again.
// Now and then, and more often once he knows somebody, he comes running and jumps up at them (greet). Afterwards he trots along behind for a while.
//   main.js calls steer (from walk), cam (from eyes), hands (instead of the phone's hand) and end (from escaped); folk.js draws the dogs through Folk.drawDog below.
const Pet = {
  on: null, k: 0, d: null, at: [0, 0], look: [0, 0], t: 0, hit: null, hand: null, left: null, next: 35, play: null, tufts: [], scratch: false, said: 0, run: null,
  LEFT: 1, get calm() { return Haunt.calm; },
  quiet() { const c = Voice.ctx; return !c || !Voice.on || App.quietly || c.state !== 'running' ? null : c; },

  // ---- Beginning and end ----
  begin(d, w = Folk.w) {
    if (this.on || !d || !w || Haunt.on) return; if (this.run) this.run = null;
    Object.assign(this, {on: 'pet', d, t: 0, k: 0, kick: 0, mood: min(.3, (d.love || 0) * .3), rubbed: 0, hold: 0, armed: false, still: 0, at: [.12, .02], look: [0, 0], hit: null, hand: null, left: null, tufts: [], scratch: false, act: null, actT: 0, belly: 0, bliss: 0, speed: 0, last: null, pitch0: w.tilt || 0, h0: w.h, play: {keys: 'pet'}});
    this.face = atan2(d.x - w.x, d.v - w.v); this.side = this.LEFT; /* his head to the left: the right hand comes over his back */ d.held = true; d.sniff = 0; d.wait = 2; this.pose(d, 'stand'); document.body.classList.add('petting'); this.yip(d, .8);
  },
  end(quick = false) {
    const d = this.d, was = this.on; if (!was) return; this.on = null; this.play = null; this.scratch = false; this.hum(0); document.body.classList.remove('petting');
    if (d) { d.held = false; d.wait = quick ? .5 : 1.2; d.happy = 5; if (was === 'pet' && this.rubbed > 1.2) d.follow = 14 + 10 * random(); this.pose(d, 'stand'); }
    this.next = max(this.next, 50 + 50 * random());
  },
  /** What he does with his body: each of them 0 to 1, and he takes his time to get there. */
  pose(d, name) { d.want = name; },
  ease(d, dt) { const P = d.pose ||= {sit: 0, roll: 0, rear: 0}; for (const k in P) { const to = d.want === k ? 1 : 0, r = k === 'rear' ? 7 : k === 'roll' ? 3.6 : 4.2; P[k] += (to - P[k]) * min(1, dt * r); if (abs(to - P[k]) < .004) P[k] = to; } for (const [k, to] of [['hy', d.hy_ || 0], ['hp', d.hp_ || 0], ['hr', d.hr_ || 0], ['shut', d.shut_ || 0], ['mouth', d.mouth_ || 0], ['ears', d.ears_ || 0], ['lick', d.lick_ || 0], ['lean', d.lean_ || 0]]) d[k] = (d[k] || 0) + (to - (d[k] || 0)) * min(1, dt * (k === 'lick' ? 16 : 8)); },
  free(d) { for (const k of ['hy_', 'hp_', 'hr_', 'shut_', 'ears_', 'lick_', 'lean_']) d[k] = 0; },

  // ---- Every moment ----
  /** From main.js, in place of walking: [go], they want to move; [mx], [my], the mouse. */
  steer(dt, go, mx, my, w) {
    if (!this.on) return false; if (!go) this.armed = true; this.hold = go && this.armed ? this.hold + dt : 0; if (this.hold > .16) { this.end(); return false; }
    const A = this.at; A[0] = cl(A[0] + mx * .95, -.66, .66); A[1] = cl(A[1] - my * .95, -.50, .52); w.path = null; w.turnTo = undefined; w.go = 0; w.h = ang(w.h + ang(this.face - w.h) * min(1, dt * 7)); return true;
  },
  tick(dt, w) {
    if (!w) return; const S = this.on; for (const d of Folk.dogs) this.ease(d, dt);
    this.k += ((S ? 1 : 0) - this.k) * min(1, dt * 5.5); if (!S && this.k < .004) this.k = 0; this.kick = max(0, (this.kick || 0) - dt * 2.2);
    for (const q of this.tufts) q.t += dt; this.tufts = this.tufts.filter(q => q.t < 1.1);
    if (S && (w.f || Haunt.on || Haunt.frozen || Folk.with || Folk.drag || !Folk.dogsOn() || Sprint.down > 0)) { this.end(true); return; }
    if (S === 'pet') this.stroke(dt, w); else if (S === 'hug') this.hug(dt, w); else this.greet(dt, w);
  },
  /** He stands before them, half turned, so that head and back are both in reach. */
  place(dt, w) {
    const d = this.d, P = d.pose, far = mix(mix(.86, 1.0, P.roll), .84, P.rear), x = w.x + sin(this.face) * far, v = w.v + cos(this.face) * far, e = hypot(x - d.x, v - d.v), s = min(1, dt * 5); if (e > .02) { d.x += (x - d.x) * s; d.v += (v - d.v) * s; d.gait += e * s; d.go += (min(1, e * 4) - d.go) * min(1, dt * 8); } else d.go *= max(0, 1 - dt * 8);
    d.h = ang(d.h + ang(ang(this.face + PI + mix(mix(.85, 1.45, P.roll), 0, max(P.rear, +(d.want === 'rear'))) * this.side) - d.h) * min(1, dt * 5)); d.y += (Own.place.ground(d.x, d.v, d.y + .2) - d.y) * min(1, dt * 8);
  },
  stroke(dt, w) {
    const d = this.d; this.t += dt; this.place(dt, w); this.reach(dt, w, this.scratch ? 1 : 0); const h = this.hit, v = this.speed, on = !!h && v > .05; this.hum(on ? min(1, v * 1.6) : 0);
    this.still = on ? 0 : this.still + dt; this.bliss = cl(this.bliss + (on ? dt * .9 : -dt * .5)); d.happy = max(d.happy, .2 + this.bliss);
    if (on) { const q = v * dt; this.rubbed += q; this.mood += q * .16; d.love = cl((d.love || 0) + q * .05); if (this.rubbed > .9 && typeof SportKeys !== 'undefined') SportKeys.press('mouse'); if (!Folk.now && !Folk.lines.length && this.said !== d && this.mood > .34) { this.said = d; Folk.say(['Me', d.name === 'Hey' ? 'The guard calls you Hey, right? Good boy, Hey.' : 'Good boy.']); } }
    // Where the hand is, he answers
    const P = d.pose, busy = this.act, roll = P.roll > .5; d.mouth_ = this.bliss > .3 || this.mood > .5 ? .55 + .25 * sin(this.t * 11) : .1;
    if (!busy) {
      this.free(d); const to = this.aimHead(d, w); d.hy_ = to[0]; d.hp_ = to[1]; if (h) { const s = h.side; if (h.part === 'head') { d.shut_ = on || this.bliss > .55 ? 1 : .4; d.ears_ = 1; d.hp_ = .28 + .10 * sin(this.t * 2.2); d.hr_ = -s * .30; d.hy_ = cl(s * .25, -.5, .5); } else if (h.part === 'chin') { d.shut_ = on ? .85 : .3; d.hp_ = .62; d.hr_ = s * .15; } else if (h.part === 'neck') { d.shut_ = on ? .6 : 0; d.hr_ = -s * .42; d.ears_ = .5; } else { d.lean_ = s; d.shut_ = this.bliss > .7 ? .7 : 0; d.hp_ = to[1] + .15; } }
      if (this.mood > .22 && d.want === 'stand') this.pose(d, 'sit'); if (h?.part === 'body' && !roll && this.mood > .55 && (this.back = (this.back || 0) + (on ? dt : 0)) > 1.6) { this.back = 0; this.belly = 0; this.pose(d, 'roll'); this.yip(d, .6); }
      if (roll) { d.shut_ = on ? .9 : .3; d.hr_ = .2 * sin(this.t * 1.6); d.kick = on && h.part === 'body' ? 1 : 0; this.belly += on ? dt : dt * .3; if (this.belly > 5.5 || this.still > 4) { d.kick = 0; this.pose(d, 'sit'); this.mood = max(this.mood, .7); this.shake = .7; } } else d.kick = 0;
      if (!roll && this.mood > .62 && this.t > (this.nextAct ?? 0)) { this.nextAct = this.t + 6 + 5 * random(); this.act = this.mood > .95 ? 'paws' : 'lick'; this.actT = 0; if (this.act === 'paws') { this.mood = .5; this.pose(d, 'rear'); this.yip(d, 1); this.kick = this.calm ? 0 : 1; } }
    } else { this.actT += dt; this[busy](dt, w, d); }
    d.twist = this.shake > 0 ? sin(this.t * 46) * min(1, this.shake * 2) : 0; if (this.shake > 0) this.shake -= dt;
  },
  /** His head towards their face: how far to the side and up, from where he stands. */
  aimHead(d, w) { const a = ang(atan2(w.x - d.x, w.v - d.v) - d.h); return [cl(a, -1.1, 1.1), .32 * (1 - (d.pose?.rear || 0))]; },
  /** The tongue, a few times across the hand or the face. */
  lick(dt, w, d) { const u = this.actT, p = sin(u * 9); this.free(d); const a = this.aimHead(d, w); d.hy_ = a[0] + .08 * sin(u * 4); d.hp_ = a[1] + .12 + .16 * p; d.lick_ = p > -.3 ? 1 : .15; d.mouth_ = .9; d.shut_ = .25; if (p > .9 && !this.lapped) { this.lapped = true; this.lap(d); } else if (p < 0) this.lapped = false; if (u > 2.1) { this.act = null; this.free(d); } },
  /** Both paws on their shoulders, and the tongue right in their face. */
  paws(dt, w, d) { this.lick(0, w, d); d.hp_ = .15 + .14 * sin(this.actT * 9); if (!this.act) this.act = this.actT > 3 ? null : 'paws'; if (!this.act) { this.pose(d, 'sit'); this.mood = .55; } },

  // ---- He comes by himself ----
  able(w) { const b = document.body; return !w.f && !Haunt.on && !Haunt.frozen && !Folk.with && !Folk.now && !Folk.lines.length && !Folk.drag && !Seat.on && !Seat.going && !Seat.busy && !Bag.on && !Inspect.on && !Wheel.on && !Lore.reading && !Wash.on && !(typeof Eyes !== 'undefined' && Eyes.on) && !(typeof Cricket !== 'undefined' && Cricket.play) && !Badminton.play && !Badminton.pickupWalk && !Badminton.inviteWalk && !Volleyball.play && !Carrom.play && !b.matches('.raised, .title, .touring, .talking, .cinema, .atpc, .paused, .seated') && !Own.place.indoors(w.x, w.v, w.y); },
  greet(dt, w) {
    const r = this.run; if (!r) {
      if (!Folk.dogsOn() || w.f) return; const near = Folk.dogs.filter(d => !d.held && abs(d.y - w.y) < 1).map(d => [hypot(d.x - w.x, d.v - w.v), d]).sort((a, b) => a[0] - b[0])[0]; if (!near || near[0] > 17) return;
      this.next -= dt * (1 + 1.4 * (near[1].love || 0)); if (this.next > 0 || near[0] < 2.2 || !this.able(w) || !this.sees(near[1], w)) return; this.next = 80 + 90 * random(); this.run = {d: near[1], t: 0, stuck: 0}; near[1].held = true; near[1].sniff = 0; this.bark(near[1]); return;
    }
    const d = r.d, dx = w.x - d.x, dv = w.v - d.v, D = hypot(dx, dv); r.t += dt; if (!this.able(w) || r.t > 9 || r.stuck > .8 || D > 24) { d.held = false; d.wait = 1; this.run = null; return; }
    const to = atan2(dx, dv); d.h = ang(d.h + cl(ang(to - d.h), -7 * dt, 7 * dt)); d.happy = 2; d.mouth_ = .8; d.ears_ = .7; const s = min(4.4, 1.6 + r.t * 5) * (D < 1.5 ? .75 : 1), x = d.x + sin(d.h) * s * dt, v = d.v + cos(d.h) * s * dt;
    if (!Own.place.hit(x, v, .2, d.y)) { d.x = x; d.v = v; r.stuck = 0; } else { r.stuck += dt; for (const a of [.9, -.9]) { const p = d.x + sin(to + a) * s * dt, q = d.v + cos(to + a) * s * dt; if (!Own.place.hit(p, q, .2, d.y)) { d.x = p; d.v = q; break; } } }
    d.gait += s * dt * .62; d.go += (2 - d.go) * min(1, dt * 6); d.y += (Own.place.ground(d.x, d.v, d.y + .2) - d.y) * min(1, dt * 10); if (D < .95) { this.run = null; this.jump(d, w); }
  },
  sees(d, w) { const n = ceil(hypot(w.x - d.x, w.v - d.v) / .5); for (let i = 1; i < n; i++) if (Own.place.hit(mix(d.x, w.x, i / n), mix(d.v, w.v, i / n), .16, d.y)) return false; return true; },
  jump(d, w) {
    Object.assign(this, {on: 'hug', d, t: 0, kick: this.calm ? 0 : 1, hold: 0, armed: false, at: [.14, -.03], look: [0, 0], hit: null, hand: null, left: null, tufts: [], scratch: false, act: null, bliss: .4, speed: 0, last: null, rubbed: 0, pitch0: w.tilt || 0, h0: w.h, long: 3.4 + 1.6 * random(), play: {keys: 'pet'}});
    this.face = atan2(d.x - w.x, d.v - w.v); d.held = true; d.go = 0; this.pose(d, 'rear'); document.body.classList.add('petting'); this.thump(); this.yip(d, 1);
    if (!Folk.now && !Folk.lines.length) { const l = ['Whoa! Hello, hello.', 'Hey! Easy, easy.', 'Okay, okay! I missed you too.', 'Down, boy. My shirt!'], n = d.met || 0; Folk.say(['Me', n ? l[1 + (n % 3)] : l[0]]); d.met = n + 1; }
  },
  /** He stands at them on his hind legs, and they hold him. */
  hug(dt, w) {
    const d = this.d, far = .68, x = w.x + sin(this.face) * far, v = w.v + cos(this.face) * far, s = min(1, dt * 9); this.t += dt; d.x += (x - d.x) * s; d.v += (v - d.v) * s; d.h = ang(d.h + ang(this.face + PI - d.h) * s); d.y = Own.place.ground(d.x, d.v, d.y + .2); this.reach(dt, w, this.scratch ? 1 : 0); d.happy = 2; d.mouth_ = .8; d.go = 0;
    const on = this.hit && this.speed > .05; this.hum(on ? min(1, this.speed * 1.6) : 0); if (on) { this.rubbed += this.speed * dt; d.love = cl((d.love || 0) + this.speed * dt * .05); this.long = min(8, this.long + dt * .7); }
    const p = sin(this.t * 8); d.hp_ = .30 + .16 * p; d.hy_ = .22 * sin(this.t * 2.3); d.hr_ = this.hit?.part === 'head' ? -.3 * this.hit.side : .12 * sin(this.t * 1.7); d.ears_ = .5; d.shut_ = this.hit?.part === 'head' && on ? .9 : .1; d.lick_ = p > 0 && this.t % 2.2 < 1.3 ? 1 : 0; if (d.lick_ && p > .9 && !this.lapped) { this.lapped = true; this.lap(d); } else if (p < 0) this.lapped = false;
    if (this.t > this.long) { this.end(); d.follow = 12 + 10 * random(); }
  },
  /** Out of their hands: he trots along behind them for a while. */
  heel(d, dt, w) {
    d.follow -= dt; const D = hypot(w.x - d.x, w.v - d.v), to = atan2(w.x - d.x, w.v - d.v); if (w.f || D > 14) { d.follow = 0; return; } d.wag += dt * 11; d.happy = max(0, d.happy - dt); d.h = ang(d.h + cl(ang(to - d.h), -4 * dt, 4 * dt)); const s = D > 1.7 ? min(3.4, .8 + (D - 1.7) * 1.3) : 0; if (D < 2.2 && !s) { d.still = (d.still || 0) + dt; this.pose(d, d.still > 1.5 ? 'sit' : 'stand'); } else { d.still = 0; this.pose(d, 'stand'); }
    if (s) { const x = d.x + sin(d.h) * s * dt, v = d.v + cos(d.h) * s * dt; if (!Own.place.hit(x, v, .2, d.y)) { d.x = x; d.v = v; d.gait += s * dt * .8; } else d.follow -= dt * 4; } d.go += ((s ? max(.8, s) : 0) - d.go) * min(1, dt * 6); d.y += (Own.place.ground(d.x, d.v, d.y + .2) - d.y) * min(1, dt * 8); if (d.follow <= 0) { this.pose(d, 'stand'); this.free(d); d.mouth_ = 0; }
  },

  // ---- What they see ----
  cam(aspect, w, base) {
    const d_ = this.d, k = sm(this.k), hug = this.on === 'hug' || !this.on && this.was === 'hug'; if (this.on) this.was = this.on; const L = this.look; L[0] += (this.at[0] * .30 - L[0]) * .08; L[1] += (this.at[1] * .22 - L[1]) * .08; const q = (this.kick || 0) ** 2, up = hug || !this.on ? 0 : this.act === 'paws' ? .50 : d_?.pose?.roll > .5 ? -.07 : 0; this.up = (this.up || 0) + (up - (this.up || 0)) * .09;
    const y = mix(1.62, hug ? 1.58 - .04 * q : 1.0, k), pitch = mix(.13 + this.pitch0, (hug ? .90 : .60) - L[1] - this.up - .16 * q, k), yaw = w.h + L[0] * k + .03 * q * sin(this.t * 30), b = -.10 * q * k; return Renderer.camera(w.x + sin(w.h) * (.08 + b), y, w.v + cos(w.h) * (.08 + b), yaw, pitch, mix(66, hug ? 66 : 58, k) * RAD, aspect, 0, 0, .05, base);
  },
  /** Everything a hand can lie on: [from, to, how thick at each end, what it is]. */
  skin(B) { return [[B.rump, B.chest, .118, .124, 'body'], [B.neck, B.head, .078, .07, 'neck'], [B.head, B.hp(0, .01, .01), .088, .086, 'head'], [B.hp(0, -.012, .05), B.hp(0, -.03, .145), .047, .032, 'chin']]; },
  /** How far outside his fur a point is, and where he's nearest. */
  near(caps, p) { let best = null; for (const [a, b, r, R, part] of caps) { const u = b.map((z, i) => z - a[i]), l = u[0] ** 2 + u[1] ** 2 + u[2] ** 2 || 1e-6, t = cl(((p[0] - a[0]) * u[0] + (p[1] - a[1]) * u[1] + (p[2] - a[2]) * u[2]) / l), c = a.map((z, i) => z + u[i] * t), n = p.map((z, i) => z - c[i]), m = hypot(...n) || 1e-6, d = m - mix(r, R, t); if (!best || d < best.d) best = {d, part, n: n.map(z => z / m), c, t}; } return best; },
  /** The right hand goes along the line of sight until it meets him; where it meets nothing it hangs in the air beside him. */
  reach(dt, w, scratch) {
    const c = this.c; if (!c) return; const d = this.d, B = this.bones(d), caps = this.skin(B), b = R_().fpBasis(c), A = this.at, wob = scratch ? .022 : 0, ax = A[0] + wob * sin(this.t * 34), ay = A[1] + wob * .6 * cos(this.t * 31), dir = [0, 1, 2].map(i => b.f[i] + b.r[i] * ax + b.u[i] * ay), l = hypot(...dir), D = [dir[0] / l, dir[1] / l, -dir[2] / l], E = [b.e[0], b.e[1], -b.e[2]];
    let s = .25, hit = null, close = null; for (let i = 0; i < 40 && s < 1.35; i++) { const p = E.map((z, j) => z + D[j] * s), q = this.near(caps, p); if (!close || q.d < close.d) close = {...q, p, s}; if (q.d < .012) { hit = {...q, p}; break; } s += max(.008, q.d * .9); }
    let to; if (hit) { const q = hit; to = q.p.map((z, i) => z + q.n[i] * (.016 - q.d)); const o = (q.p[0] - q.c[0]) * cos(d.h) - (q.p[2] - q.c[2]) * sin(d.h); this.hit = {part: q.part === 'chin' && q.n[1] > .35 ? 'head' : q.part, side: o > 0 ? 1 : -1, n: q.n, p: to}; } else { const q = close, k = cl((q.d - .01) / .12); to = q.p.map((z, i) => z + q.n[i] * .03 * (1 - k)); this.hit = q.d < .03 ? this.hit : null; }
    // The left one holds him at the shoulder; with his paws on theirs both do
    const S = B.at(this.on === 'hug' ? .15 : (this.side > 0 ? -.13 : .13), 0, 0), base = this.on === 'hug' ? B.mid(.72) : B.mid(.86), g = [base[0] + S[0] - d.x, base[1] + .02, base[2] + S[2] - d.v]; const both = this.on === 'hug' || this.act === 'paws', side = s => { const q = this.near(caps, [base[0] + s * cos(w.h) * .3, base[1], base[2] - s * sin(w.h) * .3]); return q.c.map((z, i) => z + q.n[i] * .135); }; if (both) { g.splice(0, 3, ...side(-1)); if (this.act === 'paws') { to = side(1); this.hit = null; } } this.left = this.left ? this.left.map((z, i) => z + (g[i] - z) * min(1, dt * 12)) : g;
    const H = this.hand; if (!H) this.hand = [...to]; else for (let i = 0; i < 3; i++) H[i] += (to[i] - H[i]) * min(1, dt * 20);
    const L = this.last, n = this.hand; if (L && dt > 0) { const m = hypot(n[0] - L[0], n[1] - L[1], n[2] - L[2]), v = m / dt; if (m > .002) this.way = n.map((z, i) => (z - L[i]) / m); this.speed += (min(2.5, v) - this.speed) * min(1, dt * 9); } this.last = [...n];
    if (this.hit && this.speed > .12) { const q = this.tufts.at(-1), p = this.hand.map((z, i) => z - this.hit.n[i] * .03); if (!q || hypot(...p.map((z, i) => z - q.w[i])) > .035) this.tufts.push({w: p, n: this.hit.n, g: this.way || [0, 0, 1], t: 0, a: random() * 6, o: [d.x, d.v]}); if (this.tufts.length > 14) this.tufts.shift(); }
  },
  hands(r, c) {
    this.c = c; if (!this.hand || this.k < .25) return; const q = 1 - sm(cl((this.k - .25) / .6)), low = [0, -.5 * q, 0], arm = (to, x) => { const sh = r.fpPt(x, -.46, .02, c), h = to.map((z, i) => z + low[i]), el = [0, 1, 2].map(i => mix(sh[i], h[i], .52)); el[1] -= .06; const o = r.fpPt(x * 1.25, -.46, .02, c); for (const i of [0, 2]) el[i] += (o[i] - sh[i]) * .8; r.fpArmWorld(sh, el, h, c.yaw || 0, 1.18); }; arm(this.hand, .27); if (this.left) arm(this.left, -.27);
  },

  // ---- The dog ----
  /** Where everything of him is just now. [at]: from his own metres (to the right, up, ahead) to the world's. */
  bones(d) {
    const P = d.pose || {sit: 0, roll: 0, rear: 0}, S = P.sit, L = P.rear, O = P.roll, sn = sin(d.h), cs = cos(d.h), at = (a, b, f) => [d.x + a * cs + f * sn, d.y + b, d.v - a * sn + f * cs], run = d.go > .08, g = d.gait * 4.2, bob = run ? abs(sin(g)) * (.022 + .03 * max(0, d.go - 1)) : 0, dip = d.sniff > 0 && d.wait > 0 && !d.held ? -.15 : 0, br = .006 * sin((d.wag || 0) * .5);
    const m = (a, s, l) => a.map((z, i) => z + (s[i] - z) * S + (l[i] - z) * L), turn = O * PI * .94, yc = mix(.33, .15, O), co = cos(turn), si = sin(turn), sway = (d.lean || 0) * .035 + (d.twist || 0) * .018, T = (p, f = 1) => { const b = (p[1] - .33) * f; return [p[0] * co - b * si + sway * (1 - O), yc + p[0] * si + b * co, p[2]]; }, W = (p, f) => at(...(O > .002 ? T(p, f) : [p[0] + sway * min(1, p[1] * 3), p[1], p[2]]));
    const rump = m([0, .33 + bob, -.24], [0, .155, -.15], [0, .44, -.12]), chest = m([0, .35 + bob + br, .22], [0, .35 + br, .10], [0, .80 + br, .08]), neck = m([0, .41 + bob, .24], [0, .43, .13], [0, .90, .11]), h0 = m([0, .54 + bob + dip, .38], [0, .615, .24], [0, 1.07, .20]); // [h0]: the middle of the head
    const hy = d.hy || 0, hp = (d.hp || 0) * (1 - O), hr = (d.hr || 0) + O * 2.5, H = O > .002 ? T(h0, 1 - .72 * O) : [h0[0] + sway * 1.2, h0[1], h0[2]]; if (O > .002) H[1] = max(.10, H[1]); H[0] += sin(hy) * .035; H[2] += -.02 * hp; H[1] += .02 * hp;
    const F = [sin(hy) * cos(hp), sin(hp), cos(hy) * cos(hp)], R0 = [cos(hy), 0, -sin(hy)], U0 = [-sin(hy) * sin(hp), cos(hp), -cos(hy) * sin(hp)], cr = cos(hr), sr = sin(hr), R = R0.map((z, i) => z * cr + U0[i] * sr), U = U0.map((z, i) => z * cr - R0[i] * sr), hpt = (x, y, z) => at(H[0] + R[0] * x + U[0] * y + F[0] * z, H[1] + R[1] * x + U[1] * y + F[1] * z, H[2] + R[2] * x + U[2] * y + F[2] * z);
    const A = W(rump), C = W(chest); return {P, at, W, m, bob, run, g, rump: A, chest: C, neck: W(neck, 1 - .5 * O), head: at(...H), hp: hpt, mid: t => A.map((z, i) => mix(z, C[i], t))};
  },
  draw(r, d, close = true) {
    const B = this.bones(d), {P, W, m, run, g} = B, col = colour(d.c), dk = col.map(q => q * .74), dark = (col[0] + col[1] + col[2]) / 3 < .3, lt = col.map((q, i) => mix(q, [.90, .80, .64][i], dark ? .42 : .48)), bar = (...q) => r.bar(...q), stride = .11 * min(1.7, max(0, d.go) / .8), L = P.rear, S = P.sit, O = P.roll, N = [.06, .05, .05];
    bar(B.rump, B.chest, .115, col, .105); r.orb(...B.rump, .114, .112, col, .116, d.h); r.orb(...B.chest, .116, .122, col, .112, d.h); { const b = m([0, .30, .25], [0, .32, .165], [0, .76, .145]); r.orb(...W(b), .078, .092, lt, .088, d.h); } if (O > .1) bar(W([0, .255, -.16]), W([0, .255, .16]), .088 * O, lt, .088 * O); // chest and belly are lighter
    for (const s of [-1, 1]) for (const e of [-1, 1]) { // e: 1 before, -1 behind
      const ph = g + (d.go > 1.4 ? (e > 0 ? 0 : PI * .8) + s * .35 : s * e > 0 ? 0 : PI), sw = run ? sin(ph) * stride : 0, lift = run ? max(0, cos(ph)) * .045 * min(2, d.go) : 0, kick = O > .5 && d.kick && e < 0 && s > 0 ? sin((d.wag || 0) * 2.4) * .05 : 0;
      const hip = e > 0 ? m([s * .075, .31 + B.bob, .19], [s * .075, .30, .10], [s * .085, .80, .10]) : m([s * .080, .31 + B.bob, -.20], [s * .095, .16, -.12], [s * .085, .42, -.12]), paw = e > 0 ? m([s * .072, .022 + lift, .20 + sw], [s * .070, .022, .175], [s * .085, .95, .33]) : m([s * .076, .022 + lift, -.21 + sw], [s * .125, .022, .05], [s * .085, .022, -.16]), knee = e > 0 ? m([s * .075, .165 + lift * .7, .185 + sw * .3], [s * .073, .165, .145], [s * .105, .83, .24]) : m([s * .085, .175 + lift * .7, -.255 + sw * .35], [s * .135, .15, .015], [s * .10, .24, -.20]);
      const f = 1 - .32 * O; if (O > .01) { knee[2] += .05 * O * e; paw[2] -= .09 * O * e; paw[1] += .05 * O + kick; } const a = W(hip), b = W(knee, f), c = W(paw, f); bar(a, b, e > 0 ? .046 : .054, col, .034); bar(b, c, .031, e > 0 ? col : dk, .024); r.orb(...c, .029, .024, dark ? lt : dk, .036, d.h);
    }
    bar(B.neck, B.head, .084, col, .062); const H = B.hp, v = d.mouth || 0, shut = d.shut || 0, E = d.ears || 0; r.orb(...B.head, .086, .080, col, .090, d.h + (d.hy || 0)); bar(H(0, -.010, .045), H(0, -.026, .142), .050, lt, .033); r.orb(...H(0, -.026, .140), .034, .029, lt, .030, d.h + (d.hy || 0)); r.orb(...H(0, -.010, .164), .0175, .0145, N, .014, d.h + (d.hy || 0));
    bar(H(0, -.046, .050), H(0, -.056 - .034 * v, .122), .030, dk, .019); this.tongue(r, H, v, d.lick || 0);
    for (const s of [-1, 1]) {
      if (close) { if (shut < .55) { r.orb(...H(s * .043, .020, .071), .0135, .0145 * (1 - shut), N, .0125, d.h); r.orb(...H(s * .046 - .003, .027, .0815), .0042, .0042 * (1 - shut), [1.1, 1.08, 1.02], .004); } else bar(H(s * .060, .014, .060), H(s * .030, .012, .083), .0052, N, .0052); if (dark) r.orb(...H(s * .038, .050, .062), .012, .009, lt, .010); }
      const e0 = H(s * .056, .056, .000), e1 = H(s * mix(.084, .086, E), mix(.104, .060, E), mix(.006, -.050, E)), e2 = H(s * mix(.112, .098, E), mix(.066, .020, E), mix(.036, -.092, E)); bar(e0, e1, .034, dk, .021); bar(e1, e2, .026, dk, .017); r.orb(...e1, .026, .022, dk, .026); r.orb(...e2, .019, .016, dk, .019);
    }
    // The tail says most of it
    const t = sin(d.wag || 0) * (.10 + .05 * min(1, d.happy || 0)), T0 = m([0, .39 + B.bob, -.27], [0, .10, -.23], [0, .46, -.22]), T1 = m([t * .5, .50 + B.bob, -.37], [t * .9, .07, -.36], [t * .7, .46, -.36]), T2 = m([t * 1.5, .60 + B.bob + (d.happy > 0 ? .05 : 0), -.40], [t * 2.4, .13, -.45], [t * 1.8, .56, -.44]); bar(W(T0), W(T1), .030, col, .022); bar(W(T1), W(T2), .023, dark ? lt : dk, .012);
    if (this.d === d && this.tufts.length) for (const q of this.tufts) { const k = (1 - q.t / 1.1) ** 1.3; for (let i = 0; i < 3; i++) { const a = q.a + i * 2.1, x = q.w[0] + d.x - q.o[0] + .018 * cos(a), v = q.w[2] + d.v - q.o[1] + .018 * sin(a), y = q.w[1] + .002, g = q.g; bar([x, y, v], [x + g[0] * .038 + q.n[0] * .020 * k, y + g[1] * .038 + q.n[1] * .020 * k, v + g[2] * .038 + q.n[2] * .020 * k], .0040 * k + .0006, i ? dk : col.map(z => z * .88), .0024 * k + .0004); } }
  },

  /** The tongue: flat and soft. It lies on the lower jaw and hangs over its front, or, licking, curls up in front of the nose. */
  tongue(r, H, v, l) {
    const out = max(sm(cl((v - .18) / .34)), l), y = -.034 * v; if (v > .12) { const p = H(0, -.043 + y * .45, .05), q = H(0, -.043 + y * .5, .112); r.bar(p, q, .026, [.30, .10, .11], .010 + .016 * v); } if (out < .04) return;
    const hang = [[-.036, .080], [-.034, .118], [-.039, .140], [-.055, .151], [-.074, .152], [-.090, .147]].map(([b, f], i) => [.0012 * i, b + y, f]), up = [[-.036, .080], [-.036, .118], [-.040, .148], [-.034, .176], [-.014, .194], [.010, .198]].map(([b, f], i) => [.0012 * i, b + y * (1 - i / 5), f]), at = (A, u) => { const i = min(4, floor(u)); return A[i].map((z, j) => mix(z, A[i + 1][j], u - i)); }, P = hang.map((p, i) => { const a = at(hang, i * out), b = at(up, i * out); return a.map((z, j) => mix(z, b[j], l)); }), W0 = [.019, .021, .0225, .0235, .0225, .0180], red = [.88, .47, .48], deep = [.70, .31, .34];
    const g = q => [q[0], q[1], -q[2]], o = g(H(0, 0, 0)), R = g(H(1, 0, 0)).map((z, i) => z - o[i]), Q0 = P.map(p => g(H(...p))), Q = [], W = [], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], k = .0050, line = [], n = 3, end = Q0.length - 1;
    for (let i = 0; i < end; i++) for (let j = 0; j < n; j++) { const t = j / n, [a, b, c, e] = [Q0[max(0, i - 1)], Q0[i], Q0[i + 1], Q0[min(end, i + 2)]]; Q.push(b.map((z, q) => z + .5 * t * (c[q] - a[q] + t * (2 * a[q] - 5 * z + 4 * c[q] - e[q] + t * (3 * (z - c[q]) + e[q] - a[q]))))); W.push(mix(W0[i], W0[i + 1], t)); } Q.push(Q0[end]); W.push(W0[end]); // a soft bend, without corners
    for (let i = 0; i < Q.length; i++) { const p = Q[i], u = Q[min(i + 1, Q.length - 1)].map((z, j) => z - Q[max(0, i - 1)][j]), m = hypot(...u) || 1, T = u.map(z => z / m), N = cross(R, T), w = W[i], e = i === Q.length - 1 ? .018 : .006;
      r.put(r.ball, [...R.map(z => z * w), 0, ...T.map(z => z * e), 0, ...N.map(z => z * k), 0, ...p, 1], [w * w, e * e, k * k], red); line.push(p.map((z, j) => z + N[j] * k));
      if (i < Q.length - 1) { const q = Q[i + 1], D = q.map((z, j) => z - p[j]), L = hypot(...D) || 1e-4, M = cross(R, D.map(z => z / L)), x = (w + W[i + 1]) / 2; r.put(r.round, [...R.map(z => z * x), 0, ...D, 0, ...M.map(z => z * k), 0, ...p, 1], [x * x, L * L, k * k], red); } }
    if (l < .3) for (let i = 4; i < 12; i++) { const [a, b] = [line[i], line[i + 1]]; r.bar([a[0], a[1], -a[2]], [b[0], b[1], -b[2]], .0021, deep, .0016); } // the fold down its middle
  },

  // ---- What they hear ----
  gain(x, v, k) { const w = Folk.w, d = w ? hypot(x - w.x, v - w.v) : 0; return k / (1 + (d / 4) ** 2); },
  tone(d, f, l, k, type = 'triangle', at = 0) { const c = this.quiet(); if (!c) return; const t = c.currentTime + at, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f[0], t); f.slice(1).forEach((z, i) => o.frequency.exponentialRampToValueAtTime(z, t + l * (i + 1) / (f.length - 1))); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(this.gain(d.x, d.v, k), t + .012); g.gain.exponentialRampToValueAtTime(.0005, t + l + .03); o.connect(g).connect(Voice.all); o.start(t); o.stop(t + l + .06); },
  puff(x, v, f, q, l, k, at = 0) { const c = this.quiet(); if (!c) return; const n = c.createBufferSource(), b = c.createBuffer(1, ceil(c.sampleRate * l), c.sampleRate), a = b.getChannelData(0), z = c.createBiquadFilter(), g = c.createGain(); for (let i = 0; i < a.length; i++) a[i] = (random() * 2 - 1) * sin(PI * i / a.length); n.buffer = b; z.type = 'bandpass'; z.frequency.value = f; z.Q.value = q; g.gain.value = this.gain(x, v, k); n.connect(z).connect(g).connect(Voice.all); n.start(c.currentTime + at); },
  yip(d, k = 1) { this.tone(d, [520, 820, 610], .17, .045 * k); },
  bark(d) { for (const at of [0, .26]) { this.tone(d, [300, 430, 190], .11, .11, 'sawtooth', at); this.puff(d.x, d.v, 900, .8, .11, .14, at); } },
  lap(d) { this.puff(d.x, d.v, 1900, 1.6, .09, .07); },
  thump() { const w = Folk.w; this.puff(w.x, w.v, 150, .9, .18, .5); this.puff(w.x, w.v, 620, .8, .14, .10, .02); },
  /** The fur under the hand, as loud as it is quick. */
  hum(k) { const c = this.quiet(); if (!c) { this.rub?.g.gain.setTargetAtTime(0, this.rub.c.currentTime, .02); return; } if (!this.rub) { if (!k) return; const n = c.createBufferSource(), b = c.createBuffer(1, c.sampleRate, c.sampleRate), a = b.getChannelData(0), z = c.createBiquadFilter(), g = c.createGain(); for (let i = 0; i < a.length; i++) a[i] = random() * 2 - 1; n.buffer = b; n.loop = true; z.type = 'bandpass'; z.frequency.value = 1100; z.Q.value = .5; g.gain.value = 0; n.connect(z).connect(g).connect(Voice.all); n.start(); this.rub = {c, g, z}; } this.rub.g.gain.setTargetAtTime(.045 * k, c.currentTime, .05); this.rub.z.frequency.setTargetAtTime(800 + 700 * k, c.currentTime, .06); },
};
const {ceil} = Math, R_ = () => sim.R; // the one picture of the stage, made in main.js
{
  Folk.petDog = d => Pet.begin(d);
  Folk.drawDog = (r, d) => { const e = r.cam?.eye; Pet.draw(r, d, !e || hypot(e[0] - d.x, -e[2] - d.v) < 9); };
  // Those who are with the player don't go their own ways
  const ticks = Folk.tickDogs; Folk.tickDogs = function (dt, w, m) { const all = this.dogs; if (this.dogsOn(m)) for (const d of all) if (d.held) d.wag += dt * (d.happy > .8 ? 17 : 11); else if (d.follow > 0) Pet.heel(d, dt, w); this.dogs = all.filter(d => !d.held && !(d.follow > 0)); try { ticks.call(this, dt, w, m); } finally { this.dogs = all; } for (const d of all) if (!d.held && !(d.follow > 0)) { Pet.free(d); d.mouth_ = d.happy > 0 ? .6 : 0; } Pet.tick(dt, w); };
  const offer = Folk.offer; Folk.offer = function (w = this.w) { return Pet.on ? {fixed: true, mid: true, text: Pet.on === 'hug' ? 'Put him down' : 'Stand up', do: () => Pet.end()} : offer.call(this, w); };
  const st = document.createElement('style'); st.textContent = 'body.petting #right{translate:0 90vh!important;pointer-events:none!important;transition:translate .35s cubic-bezier(.5,0,.8,.4)!important}body.petting :is(#sit-still,#spot,#hint-move){display:none!important}body.petting #hint-sport{bottom:30px}'; document.head.append(st);
  // The left button scratches, and nothing else
  document.addEventListener('mousedown', e => { if (!Pet.on || Pause.on || !document.body.classList.contains('caught')) return; e.stopPropagation(); if (!e.button) Pet.scratch = true; }, true); addEventListener('mouseup', () => { Pet.scratch = false; }, true); addEventListener('blur', () => { Pet.scratch = false; });
}
