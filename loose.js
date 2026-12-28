'use strict';
// Pulling at the rope (dawn.js). Pulled hard and long they get out of breath: everything swims, and at last they hang there and
// can't move for a while. Only whoever is faster than their own breath gets the rope off. Then they run: through people who make room clumsily and
// without a word, out of the front door and into the first light. The one in yellow doesn't run after them. He turns them round,
// closes his hands, and they see themselves run on without their eyes, stumble and lie down. All of that out of focus, and hardly
// lit. It ends where the ceremony ends too, with nothing but red (gouge.js). With less motion on nothing flies and nothing sways.
const Loose = {
  e: 0, worn: 0, rope: 0, still: 0, on: false, t: 0, held: new Set(),
  /** Pulls a second at which the rope gives a little more than it draws tight again; and how long the breath lasts at that. */
  get HOLDS() { return Touch.on ? 3.7 : 4.5; }, BREATH: 9.5, // a thumb is slower than a finger on a key

  // ---- Tied ----
  clear() { this.e = this.worn = this.rope = this.still = this.t = 0; this.on = this.told = this.tired = false; this.c = null; this.held.clear(); this.hideHands(); document.body.classList.remove('running'); },
  hideHands() { const e = document.getElementById('run-hands'); if (e) e.hidden = true; },
  /** One pull. False: they can't. */
  tap() { if (this.still > 0) return false; this.e++; const was = this.rope; this.rope += .046; if (floor(was * 4) !== floor(this.rope * 4)) this.gives = 1; return true; },
  get rate() { return this.e / .6; },
  strain(dt, may) {
    this.e *= exp(-dt / .6); const r = this.rate, hard = sm((r - 2.2) / 3), say = (...l) => { Trap.lines = []; Trap.line = 0; Trap.say(...l); }; this.rope = max(0, this.rope - dt * this.HOLDS * .046);
    if (this.still > 0) { this.still -= dt; this.worn = max(.42, this.worn - dt * .10); this.rope = min(this.rope, .2); if (this.still <= 0) this.gives = 0; return; }
    this.worn = max(0, this.worn + dt * (hard / this.BREATH - .075 * (1 - hard))); if (this.gives) { this.gives = 0; Night.rope(1.3); if (this.rope > .5 && !this.told) { this.told = true; say('It’s giving.'); } }
    if (this.rope >= 1 && may) { this.begin(); return; } this.rope = min(this.rope, 1); if (this.worn >= 1) { this.still = 5.6; this.e = 0; Night.heart(1); say(...(this.tired ? ['I can’t…'] : [.3, 'I can’t…', .8, 'I can’t breathe.'])); this.tired = true; }
  },
  /** How far everything swims, 0 to 1; and how fast their chest goes. */
  get dizzy() { return this.still > 0 ? mix(.55, 1, sm(this.still / 5.6)) : sm((this.worn - .22) / .78); },
  get pace() { return this.still > 0 ? mix(1.2, 3.2, sm((this.still - 3) / 2.6)) : mix(2.2, 6.4, sm(this.worn * 1.2)); },
  /** They hang in the rope: 0 to 1. */
  get limp() { return this.still > 0 ? sm((5.6 - this.still) / .9) * sm(this.still / 1.1) : 0; },

  // ---- Off ----
  /** Where they run: round the one in yellow, between the others, through the front door and out. */
  way() {
    const s = Dawn.s, H = Trap.house, d = H.main.o, n = H.in, P = Own.place, go = k => [d.x + n[0] * k, d.v + n[1] * k]; let far = 2; { let y = s.floor; while (far < 13) { const [x, v] = go(-far - .3), g = P.ground(x, v, y + .3); if (P.hit(x, v, .3, g) || abs(g - y) > .5) break; y = g; far += .3; } }
    let p = [[s.x, s.v], Dawn.at(1.5, .25), Dawn.at(3.2, .245), Dawn.at(5.0, .19), go(1.5), go(-.6), go(-far)]; for (let k = 0; k < 3; k++) p = [p[0], ...p.slice(1).flatMap((b, i) => { const a = p[i]; return [a.map((z, j) => mix(z, b[j], .25)), a.map((z, j) => mix(z, b[j], .75))]; }), p.at(-1)];
    const out = [[...p[0], 0]]; let l = 0; for (let i = 1; i < p.length; i++) { const e = hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (e > 1e-4) out.push([...p[i], l += e]); } const near = out.reduce((a, b) => hypot(b[0] - d.x, b[1] - d.v) < hypot(a[0] - d.x, a[1] - d.v) ? b : a); return {p: out, long: l, door: near[2], stop: min(near[2] + 4.6, l - 4.2)};
  },
  /** [x, v, heading] so many metres along. */
  along(m) { const p = this.path.p; let i = 1; while (i < p.length - 1 && p[i][2] < m) i++; const a = p[i - 1], b = p[i], k = cl((m - a[2]) / (b[2] - a[2])); return [mix(a[0], b[0], k), mix(a[1], b[1], k), atan2(b[0] - a[0], b[1] - a[1])]; },
  begin() {
    const s = Dawn.s; if (!Trap.house) return; this.on = true; this.t = 0; this.m = 0; this.side = 0; this.gait = 0; this.v = 0; this.jolt = 0; this.c = null; this.path = this.way(); this.late = s.cues.filter(q => q[0] >= Dawn.late + Gouge.RED - .001); s.cues = []; s.boy_ = s.boy; Choir.hush(); Haunt.her = null; Trap.lines = []; Trap.line = 0; document.body.classList.add('running');
    { const q = Trap.house.main; Own.place.swing.set(q.o.id, 1); q.open = true; } Night.rope(1.6); Night.thud(s.x, s.v); Trap.say(.5, 'It’s off.', .2, 'Go. Go!');
    this.x = s.x; this.v_ = s.v; this.vx = 0; this.vv = 0; this.h = s.h; this.pitch = 0; this.y = Offering.at.top; this.look = {x: 0, y: 0}; this.tight = 0; this.outSaid = false; this.doorPos = [Trap.house.main.o.x, Trap.house.main.o.v]; this.outDir = Trap.house.in.map(q => -q);
    this.folk = s.crowd.map(p => ({p, ...this.beside(...Dawn.at(p.r - .165 * s.step - .04 * s.step * (p.r > 3.3), p.a))})); this.boy = this.beside(...Dawn.at(1.16, -.05)); this.lead = this.beside(...Dawn.at(2.22 + .02, -.035)); this.bumped = new Set(); this.hideHands();
  },
  /** Free 360-degree look while running after untying. */
  turn(m) {
    if (!this.on || this.c) return;
    this.h = ang(this.h + m.x);
    this.pitch = cl(this.pitch + m.y, -.65, .75);
  },
  /** Somebody's place beside the way: how far along, and how far off it, right of it positive. */
  beside(x, v) { let best = null; for (let m = 0; m < 7; m += .06) { const [a, b, h] = this.along(m), d = hypot(x - a, v - b); if (!best || d < best.d) best = {d, m, h, l: (x - a) * cos(h) - (v - b) * sin(h)}; } return {x, v, ...best}; },
  /** The keys, as in any other walk; the one for pulling helps too. */
  key(k, down) { if (down) this.held.add(k); else this.held.delete(k); },
  tick(dt) {
    const s = Dawn.s, t = this.t += dt, calm = Haunt.calm, P = Own.place, has = (...k) => +k.some(q => this.held.has(q)); s.t0 = (s.t0 || 0) + dt; if (this.c) { this.taken(dt); return; }
    const f = cl(has('w', 'arrowup') - has('s', 'arrowdown') + Touch.y + Pad.y, -1, 1);
    const r = cl(has('d', 'arrowright') - has('a', 'arrowleft') + Touch.x + Pad.x, -1, 1);
    this.e *= exp(-dt / .6);

    // Crowd resistance: people physically crowd the player and refuse to give an easy path
    let tight = 0, pushX = 0, pushV = 0;
    const all = [...this.folk, this.lead, this.boy];
    all.forEach((q, i) => {
      const z = this.where(q, i);
      const dx = this.x - z.x, dv = this.v_ - z.v, d = hypot(dx, dv) || .001;
      if (d < 1.15) {
        tight = max(tight, sm((1.15 - d) / .7));
        if (d < .62) {
          const push = (.62 - d) * 3.8;
          pushX += dx / d * push; pushV += dv / d * push;
          if (!this.bumped.has(q)) {
            this.bumped.add(q);
            const lat = dx * cos(this.h) - dv * sin(this.h);
            this.jolt = (lat > 0 ? -1 : 1) * .8;
            Night.bump(q.x, q.v);
            if (this.bumped.size === 3) Trap.say('Let me through.');
          }
        }
      }
    });
    this.tight = tight;

    // Free running with wall-sliding collision
    const len = max(1, hypot(f, r)), speed = (f || r ? 2.85 : 0) * (1 - .62 * tight) * sm((t - .2) / .5);
    const wx = (sin(this.h) * f + cos(this.h) * r) / len * speed;
    const wv = (cos(this.h) * f - sin(this.h) * r) / len * speed;
    const qk = 1 - exp(-dt * 9);
    this.vx += (wx - this.vx) * qk; this.vv += (wv - this.vv) * qk;
    const dx = (this.vx + pushX) * dt, dv = (this.vv + pushV) * dt;
    const tryMove = (mx, mv) => !P.hit(this.x + mx, this.v_ + mv, .24, this.y);
    if (tryMove(dx, dv)) { this.x += dx; this.v_ += dv; }
    else if (tryMove(dx, 0)) this.x += dx;
    else if (tryMove(0, dv)) this.v_ += dv;

    this.v = hypot(this.vx, this.vv);
    this.gait += this.v * dt;
    this.jolt *= exp(-dt * 4.2);
    // Keep approximate spline progress for light & door-exit cues
    const outDist = (this.x - this.doorPos[0]) * this.outDir[0] + (this.v_ - this.doorPos[1]) * this.outDir[1];
    this.m = cl(this.path.door + outDist, 0, this.path.stop + .5);
    const awayPlat = hypot(this.x - s.x, this.v_ - s.v);

    if (floor(this.gait / .62) !== this.foot && this.v > .35) { this.foot = floor(this.gait / .62); Night.tread(outDist > 0); }
    if ((s.beat = (s.beat ?? 0) - dt) <= 0) { s.beat = .44; Night.heart(.75); }
    if (!this.outSaid && outDist > .8) { this.outSaid = true; Trap.lines = []; Trap.line = 0; Trap.say('I’m out. I’m out.'); }
    if (outDist > 4.2 || awayPlat > 13.5) { this.grip(); return; }

    const w = Haunt.w;
    const onPlat = hypot(this.x - s.x, this.v_ - s.v) < .82;
    this.at_(w, this.x, this.v_, onPlat ? Offering.at.top : null, dt);
    const g = this.gait * PI / .62, k = calm ? 0 : sm(this.v / 1.4);
    this.worn = max(.5, this.worn - dt * .03);
    Den.ride = {
      y: 1.54 + k * (.048 * abs(cos(g)) - .025) - .05 * tight - .28 * (1 - sm(t / .7)) * sm(t / .2),
      pitch: this.pitch + .04 + k * .028 * sin(g * 2 + .4) + .06 * tight + .18 * (1 - sm(t / .9)) * sm(t / .18),
      roll: k * (2.6 * sin(g) + .9 * sin(t * 2.3)) + (calm ? 0 : 7 * this.jolt),
      turn: calm ? 0 : .12 * this.jolt,
      fov: 72 + 6 * k,
    };
    this.veil(calm ? .3 : 1.0 + 1.4 * abs(this.jolt) + .7 * (.5 + .5 * sin(t * 5.5)), 1 - .12 * (.5 + .5 * sin(t * 5.5)) * +!calm);
    this.hands();
    Den.dark(0); Night.drone(.45, 0);
  },
  at_(w, x, v, y, dt) { const g = y ?? Own.place.ground(x, v, this.y + .3); this.y += (g - this.y) * min(1, dt * 9); Den.put(w, x, v, this.y, 0); w.h = this.h; },
  /** How it looks to them. The first sun lies red on everything outside. */
  veil(blur, open, bright = 1) { const k = sm((this.m - this.path.door + 1) / 3); Den.lids(open); Den.el('stage').style.filter = `${blur > .1 ? `blur(${blur.toFixed(1)}px)` : ''}${k > .01 ? ` sepia(${(.34 * k).toFixed(2)}) saturate(${(1 + 1.0 * k).toFixed(2)}) hue-rotate(${(-17 * k).toFixed(1)}deg)` : ''}${bright < .995 ? ` brightness(${bright.toFixed(2)})` : ''}`; },

  // ---- Taken ----
  // From here: he turns them; his hands; out; how long it flies; and nothing but red
  TURNED: 1.15, OUT: 2.75, FLY: 3.7,
  grip() {
    const x = this.x, v = this.v_, h = this.h;
    this.c = {t: 0, x, v, h, y: Own.place.ground(x, v, this.y + .3), side: 0, v0: max(1.6, this.v), run: 0, was: 0, turn: 0};
    this.hideHands(); Trap.lines = []; Trap.line = 0; Night.grasp();
    const dx = x - sin(h) * 2.8, dv = v - cos(h) * 2.8;
    this.door = [dx, dv, atan2(x - dx, v - dv)];
    this.doorY = Own.place.ground(dx, dv, this.y + .6);
  },
  taken(dt) {
    const c = this.c, calm = Haunt.calm, w = Haunt.w, s = Dawn.s, was = c.t, t = c.t += dt, at = q => was < q && t >= q, u = t - this.OUT, P = Own.place; Night.drone(u < 0 ? .7 : .3, 0);
    if (at(.55)) Trap.say('My legs. I’m not doing this.'); if (at(this.TURNED + .35)) Night.whisper(this.door[0], this.door[1]); if (at(this.OUT - .55)) { Trap.lines = []; Trap.line = 0; Night.squelch(.6); } if (at(this.OUT)) { Night.torn(); Night.agony(1); } if (at(this.OUT + 1.25)) Night.thud(...this.body()); if (at(this.OUT + 2.1)) { Night.thud(...this.body()); Night.squelch(.3); } if ((s.beat -= dt) <= 0) { s.beat = u < 0 ? .40 : .9; Night.heart(u < 0 ? 1 : .5); }
    // Their legs go on by themselves the whole time
    const pace = c.v0 * (u < 0 ? mix(1, .52, sm(t / 1.2)) * (t < this.TURNED ? 1 : .55) : .95 * (1 - sm((u - .75) / .9))); c.run += pace * dt; this.gait += pace * dt; if (u < 1 && floor(this.gait / .62) !== this.foot) { this.foot = floor(this.gait / .62); Night.tread(true); }
    const [bx, bv] = this.body(), g = this.gait * PI / .62, face = atan2(this.door[0] - bx, this.door[1] - bv);
    if (u < 0) { // looking back, held from outside: nothing of it is theirs
      const k = calm ? sm(t / this.TURNED) : sm((t - .10) / (this.TURNED - .2)), shut = sm((t - this.TURNED) / 1.4), shake = calm ? 0 : .010 * shut + .02 * Math.exp(-t * 6); this.at_(w, bx, bv, null, dt); w.h = c.h;
      Den.ride = {y: 1.56 + (calm ? 0 : .03 * abs(cos(g)) * (1 - .5 * k)), pitch: mix(.06, -.02, k) + shake * sin(t * 41), roll: calm ? 0 : 13 * sin(k * PI) + 2.2 * sin(g) * (1 - .5 * k) + shake * 120 * sin(t * 37), turn: mix(c.turn, ang(face - c.h) + (ang(face - c.h) < 0 ? 0 : 0), k) + shake * sin(t * 47), fov: mix(78, 36, sm((t - .5) / 1.9))}; this.veil((calm ? .5 : 1.6) + 3.2 * shut ** 2, 1 - .30 * shut); Den.dark(calm && u > -.25 ? 1 : 0); return;
    }
    if (u >= this.FLY) { this.finish(w); return; }
    // Out of their head and through the air to him; it turns over once, and there they are, from behind
    const k = calm ? 1 : sm(u / this.FLY) * .62 + .38 * sm(u / .9), far = calm ? 2.0 : 2.3 * k, X = c.ox ??= bx, V = c.ov ??= bv, Y = c.oy ??= this.y, d = hypot(this.door[0] - X, this.door[1] - V), e = min(far / d, .8), x = mix(X, this.door[0], e), v = mix(V, this.door[1], e); Den.put(w, x, v, mix(Y, this.doorY, e), 0); const back = atan2(bx - x, bv - v), over = calm ? 1 : sm((u - .10) / .75), from = ang(atan2(this.door[0] - X, this.door[1] - V)), drop = sm((u - 1.0) / 1.3); w.h = from + ang(back + .0001 - from) * over;
    Den.ride = {y: calm ? 1.5 : 1.56 + .34 * sin(min(1, u / 1.6) * PI * .62) + .02 * sin(u * 2.1), pitch: calm ? .36 : (1 - over) * 1.5 * sm(u / .25) + over * (.10 + .30 * drop) + .03 * sin(u * 1.7), roll: calm ? 4 : 200 * (1 - over) * sm(u / .2) + over * (9 * sin(u * 1.35 + .5) + 7), turn: 0, fov: mix(64, 52, sm(u / 2.5))};
    const gone = (a, l) => sm((u - a) / .05) * (1 - sm((u - a - l) / .12)), dark = calm ? max(1 - sm((u - .5) / .9), sm((u - 2.7) / .8)) : max(1 - sm((u - .05) / .30), .85 * gone(1.02, .06), .8 * gone(2.35, .10), sm((u - 3.05) / .55)); Den.dark(dark); this.veil((calm ? 6 : 6.5 + 5 * Math.exp(-u * 2.4) + 1.6 * sin(u * 1.9)) * innerHeight / 800, .74 - .12 * sm(u / 3), .80); s.red = .16 + .22 * sm(u / 3); Blind.glare = .16; Blind.show(s.red, 60, dt);
  },
  /** Where their body is by now. */
  body() { const c = this.c, k = min(c.run, 7); return [c.x + sin(c.h) * k + cos(c.h) * c.side, c.v + cos(c.h) * k - sin(c.h) * c.side]; },
  /** On with the end of the ceremony: everything red, and then the morning. */
  finish(w) { const s = Dawn.s; this.on = false; this.c = null; this.hideHands(); document.body.classList.remove('running'); s.t = Dawn.late + Gouge.RED - .02; s.cues = this.late; s.crowd = []; s.boy = false; Den.lids(0); Den.dark(0); Den.put(w, s.x, s.v, Offering.at.top, 0); },

  // ---- What is there ----
  /** How light it is by now: outside the sky is red already. */
  get out() { return this.on ? .35 * sm((this.m - 3.5) / 2.5) + .65 * sm((this.m - this.path.door + 2) / 4) : 0; },
  /** Where one of them stands now: they watch the player and shuffle aside reluctantly instead of opening a clean corridor. */
  where(q, n) {
    const t = this.t, calm = Haunt.calm, [mx, mv] = this.here(), dx = q.x - mx, dv = q.v - mv, d = hypot(dx, dv) || .01;
    const k = sm((1.35 - d) / .95), dir = q.l || (n % 2 ? .01 : -.01), push = k * .32, trip = calm ? 0 : k;
    const l = sign(dir) * push + .02 * trip * sin(t * 7 + n * 2.3);
    const x = q.x + cos(q.h) * l, v = q.v - sin(q.h) * l, to = atan2(mx - x, mv - v), was = Dawn.s.h + (q.a_ || 0) + PI;
    return {x, v, h: was + ang(to - was) * sm((t - .25) / .8), lean: -.07 * trip * sin(t * 6 + n) - .04 * k, k};
  },
  here() { return this.c ? this.body() : [this.x, this.v_]; },
  draw(r) {
    const s = Dawn.s, t = this.t, inside = !this.c; { // The pole, and the rope where it fell
      const y = Offering.at.top, h = s.h, at = (a, b, f) => [s.x + a * cos(h) + (f - .075) * sin(h), y + b, s.v - a * sin(h) + (f - .075) * cos(h)], rope = [.56, .43, .26]; r.bar(at(0, 0, -.19), at(0, 2.15, -.19), .036, [.52, .47, .24]); let was = null; for (let i = 0; i <= 70; i++) { const a = i * .42, l = .15 + .05 * sin(i * .37), q = at(sin(a) * l + .05, .016 + .012 * (i % 5), cos(a) * l + .05); if (was) r.bar(was, q, .0135, i % 2 ? rope : rope.map(z => z * .72)); was = q; } }
    // The others. By the time they're outside, some have come as far as the door, and he stands before them
    const c = this.c, D = this.door; this.folk.forEach((q, i) => { let p = q.p, z; q.a_ = p.a; if (c && i < 9) { const k = [-.95, .95, -.55, .6, -1.3, 1.35, 0, -.9, .95][i], b = .75 + .55 * floor(i / 2) * .6 + .1 * (i % 3), h = D[2]; z = {x: D[0] - sin(h) * b + cos(h) * k * .8, v: D[1] - cos(h) * b - sin(h) * k * .8, h, lean: .02 * sin(t * .8 + i), k: 0}; } else z = this.where(q, i); this.one(r, p, z); });
    if (s.boy_ || s.boy) { this.boy.a_ = -.05; this.one(r, {...Dawn.CAST.find(p => p.boy), n: 40}, this.where(this.boy, 3)); }
    if (c) { const h = D[2], k = Haunt.calm ? 0 : 1, shut = sm((c.t - this.TURNED - .2) / 1.1), pull = sm((c.t - this.OUT + .12) / .2), a = c.t * 2.6; Photos.figure(r, D[0], this.doorY, D[1], Photos.LEAD, {h, bare: true, mouth: 0, lean: .06 - .16 * pull, arms: q => { const cx = q * mix(.34, .10, shut), w = (1 - shut) * k; return [[cx + q * .20 * w + w * .13 * cos(a * q + 1), mix(1.72, 1.50, shut) + w * .15 * sin(a) + .05 * pull, mix(.34, .52, shut) - .32 * pull], [q * mix(.46, .32, shut), 1.30 + .05 * w * sin(a), .16 - .10 * pull]]; }}); }
    else { this.lead.a_ = -.035; const z = this.where(this.lead, 1); Photos.figure(r, z.x, s.floor, z.v, Photos.LEAD, {h: z.h, bare: true, mouth: 0, lean: z.lean, arms: q => [[q * .27, .92, .10], [q * .29, 1.14, .02]]}); r.cube(...(([x, v]) => [x, s.floor, v])(Dawn.at(2.22, -.035)), .92, .014, .72, s.h - .035, [.46, .06, .07]); }
    if (!inside && c.t > this.OUT) this.fallen(r, c.t - this.OUT);
  },
  one(r, p, z) { const s = Dawn.s, y = this.c && z.k === 0 && hypot(z.x - this.door[0], z.v - this.door[1]) < 4 ? this.doorY : s.floor, g = p.size ? Dawn.small(r, z.x, y, z.v, p.size) : r, up = z.k, S = (q, n = p.n || 0) => .05 * sin(this.t * 5 + q + n); Photos.figure(g, z.x, y, z.v, p, {h: z.h, lean: z.lean, bare: true, shut: false, mouth: 0, arms: up > .05 ? q => [[q * mix(.27, .20, up), mix(.86, 1.24 + S(q), up), mix(.05, .30, up)], [q * .30 * (p.wide || 1), mix(1.12, 1.08, up), mix(0, .02, up)]] : p.hold ? q => [[q * .026, 1.13, .205], [q * .29 * (p.wide || 1), 1.10, .05]] : null}); },
  /** Their own hands (2D cel-shaded sprites matching the phone & cane hands): lower-corner stride swing, raised palms when shoving through the crowd. */
  hands() {
    const box = document.getElementById('run-hands'); if (!box) return;
    const show = max(sm(this.v / .75), this.tight || 0);
    if (show < .02 || this.c) { box.hidden = true; return; }
    box.hidden = false;
    const calm = Haunt.calm, g = this.gait * PI / .62, shove = this.tight || 0, jolt = calm ? 0 : this.jolt || 0;
    const out = this.path ? sm((this.m - this.path.door + 1) / 3) : 0;
    const bright = mix(.48, .72, out);
    const blur = calm ? 0 : min(2.2, .45 + .55 * abs(jolt));
    box.style.filter = `brightness(${bright.toFixed(2)})${out > .01 ? ` sepia(${(.30 * out).toFixed(2)}) saturate(${(1 + .85 * out).toFixed(2)}) hue-rotate(${(-15 * out).toFixed(1)}deg)` : ''}${blur > .1 ? ` blur(${blur.toFixed(1)}px)` : ''}`;
    for (let i = 0; i < 2; i++) {
      const img = box.children[i]; if (!img) continue;
      const s = i ? 1 : -1;
      const swing = calm ? 0 : sin(g + (s > 0 ? PI : 0));
      const y = 30 * (1 - show) + mix(8, -9, shove) - (3.4 * swing + 1.8 * abs(cos(g)) * +!calm) * (1 - .45 * shove) + 2.2 * abs(jolt);
      const x = -s * (mix(0, 7.5, shove) + 1.4 * swing * (1 - .5 * shove)) + jolt * 2.8;
      const rot = -s * (mix(15, 24, shove) + 4.5 * swing * (1 - .4 * shove)) + jolt * 6;
      const sc = mix(.92, 1.12, shove) + .035 * swing * (1 - .5 * shove);
      img.style.opacity = cl(show * 1.25).toFixed(2);
      img.style.transform = `translate(${x.toFixed(2)}vw, ${y.toFixed(2)}vh) rotate(${rot.toFixed(2)}deg) scale(${(s > 0 ? -sc : sc).toFixed(3)}, ${sc.toFixed(3)})`;
    }
  },
  /** Their body without them, [u] seconds after: it runs on with its hands before its face, goes down on its knees and falls over. */
  fallen(r, u) {
    const c = this.c, [x, v] = this.body(), h = c.h + 1.15 * sm((u - 1.1) / 1.0) /* turning as they fall, so that one sees them lie there */, sn = sin(h), cs = cos(h), y = Own.place.ground(x, v, this.y + .4), a = sm((u - .85) / .55), b = sm((u - 1.60) / .55) ** 1.4, g = this.gait * PI / .62, k = 1 - a, at = ([p, q, f]) => [x + p * cs + f * sn, y + q, v - p * sn + f * cs], P = (run, knees, lies) => at(run.map((z, i) => mix(mix(z, knees[i], a), lies[i], b))), coat = colour(Photos.YOU), legs = colour('#34405a'), skin = colour('#b87a4c'), hair = [.10, .08, .08], sway = .06 * sin(u * 5) * k, twitch = b * .03 * sin(u * 23) * Math.exp(-(u - 2.1) * 2.5) * +(u > 2.1);
    const hip = P([sway, .92, 0], [.02, .50, 0], [0, .15, .30]), neck = P([sway * 2, 1.40, .15], [.05, .95, .18], [.03, .16, .80]), head = P([sway * 2.4, 1.64, .22], [.08, 1.16, .33], [.09, .13, 1.04]), sw = r.put && r.trunk; r.bar(hip, neck, .150, coat, .175); r.bar(neck, head, .055, skin); r.orb(...head, .100, .115, skin, .105, h); r.orb(...head.map((z, i) => z + [-.012 * sn, .035 * (1 - b) + .012, -.012 * cs][i]), .112, .108, hair, .112, h);
    for (const s of [-1, 1]) { const w = sin(g) * s, knee = P([s * .10, .50 + .06 * max(0, -cos(g) * s), .20 * w + .08], [s * .11, .07, .10], [s * .12, .08, -.12 + twitch * s]), foot = P([s * .10, .08 + .14 * max(0, cos(g) * s), .36 * w - .06], [s * .10, .08, -.36], [s * .15, .06, -.54]); r.bar(P([s * .09, .90, 0], [s * .09, .50, 0], [s * .08, .14, .28]), knee, .085, legs); r.bar(knee, foot, .066, legs); r.orb(...foot, .06, .05, [.16, .13, .12], .10, h); const el = P([s * .32, 1.30, .30], [s * .30, .86, .32], [s * .36, .08, .92]), ha = P([s * .06, 1.63, .36], [s * .07, 1.13, .47], [s > 0 ? .20 : -.34, .05, 1.24]); r.bar(P([s * .175, 1.38, .13], [s * .175, .94, .17], [s * .18, .16, .78]), el, .054, coat); r.bar(el, ha, .044, coat); r.orb(...ha, .046, .046, skin); }
  },
};

// ---- Its sounds ----
Object.assign(Night, {
  /** A shoulder against somebody: cloth, and a dull blow. */
  bump(x, v) { if (!this.c) return; const o = this.from(x, v, .25); this.tone(o, 130, 62, .12, .34, {soft: .004}); this.rush(o, 900, 380, .16, .20, {q: .8, soft: .02}); this.rush(o, 1900, 1100, .10, .07, {q: 1.4, at: .05, soft: .02}); },
  /** Bare feet, running: on tiles, and [out] on concrete. */
  tread(out) { if (!this.c) return; const o = this.from(undefined, undefined, out ? .06 : .3), k = rnd(.85, 1.1); this.tone(o, 150 * k, 70, .09, .26, {soft: .003}); this.rush(o, (out ? 620 : 1100) * k, 380, .06, .20, {q: 1.1, soft: .002}); },
  /** Something takes hold of them that isn't a hand. */
  grasp() { if (!this.c) return; const o = this.from(undefined, undefined, .8); this.tone(o, 38, 74, 1.5, .55, {soft: .5}); this.tone(o, 41, 79, 1.5, .40, {soft: .6, type: 'triangle'}); this.rush(o, 180, 1500, 1.1, .22, {q: 1.6, soft: .8}); this.tone(o, 96, 34, .5, .6, {soft: .004}); },
});
addEventListener('keydown', e => { if (Loose.on) Loose.key(e.key.toLowerCase(), true); }, true); addEventListener('keyup', e => Loose.key(e.key.toLowerCase(), false), true); addEventListener('blur', () => Loose.held.clear());
