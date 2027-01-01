'use strict';
// Between ten to three and half past three nobody is about. Nobody normal. Mostly nothing happens, and that's the point: a
// lamp that fails, a step too many, a door. And her (her.js), those only the phone sees (shades.js), and a
// child and a figure only the eyes see (kid.js): one of them at a time. Whom she
// catches she drags to her den (den.js). A joke for whoever opens the simulator that late; the real
// app has nothing of it. "Night" in the menu shows a quiet night instead, and tours stay quiet too.
const Haunt = {
  k: 0, on: false, t: 0, torch: 1, alive: 1, her: null, frozen: 0, smear: [0, 0, 0], nod: 0, calm: matchMedia('(prefers-reduced-motion:reduce)').matches,
  beam: [0, 0, -1], beamAt: [0, 0, 0], START: 170, END: 210, BELL: 183, CHASE: 193, // minutes after midnight (2:50 to 3:30)
  /** For the drawing: how dark it is, how many of the lamps still live, the phone's torch, and where she is: lamps near her go out. */
  give(gl, u) { if (!u.dread) return; const over = 1 - sm(cl((this.k - .7) / .3)); if (u.cut) gl.uniform4f(u.cut, Sky.cut * over, Sky.cut * (1 - cl(this.k * 2)), 0, 0); const g = this.her, phoneGlow = Trap.hide && typeof Glass !== 'undefined' && !Glass.dead && document.body.classList.contains('raised') ? .09 : 0; gl.uniform4f(u.dread, this.k * (Dawn.on ? Dawn.deep() : Den.ride?.lies ? .70 : 1 - (Trap.hide ? .42 : Trap.on && Glass.dead ? .36 : .16) * Trap.dark), Dawn.on || Den.ride?.lies ? 0 : this.alive, (Trap.hide ? max(this.torch, phoneGlow, (Trap.hide.kind === 'in' || Trap.hide.kind === 'stall' ? .34 : .15) * Trap.dark) : this.torch) * this.k + Sky.hand * (1 - this.k), this.t); if (u.fire) { const [b_, r] = Offering.lamps(), b = !b_[3] && Sky.cut && this.k < 1 && typeof Desk !== 'undefined' && Lore.mine && Own.L?.base === 'nielit' ? Desk.shine(.24 * Sky.cut * (1 - this.k)) : b_; gl.uniform4f(u.fire, ...Rite.fire()); if (u.blue) gl.uniform4f(u.blue, ...b); if (u.red) gl.uniform4f(u.red, ...r); } if (u.beam) { gl.uniform3fv(u.beam, this.beam); gl.uniform3fv(u.beamAt, this.beamAt); } if (u.guide) { const q = Trap.on && !Trap.has && Trap.guide; gl.uniform4f(u.guide, ...(q || [0, 0, 0]), q ? (.85 + .22 * Gust.level) * (Gust.level > 1 && !this.calm ? .78 + .22 * sin(this.t * 1.7) : 1) * sm((Trap.t - 12) / 8) : 0); } if (u.her) gl.uniform4f(u.her, g?.x ?? 0, g?.y ?? 0, -(g?.v ?? 0), g && this.on ? 1 : 0); },
  /** For the finished picture: which way it smears, how much towards its middle, and how far gone it all is. */
  daze() { if (typeof Endings !== 'undefined' && Endings.on && ((Endings.id === 'shift' && Endings.s?.stage === 'boss') || (Endings.id === 'pintu' && (Endings.s?.stage === 'tray' || Endings.s?.stage === 'aftermath')))) return null; return this.k < .01 ? null : [...this.smear, this.k * (.55 + .45 * (this.fear || 0))]; },
  reset() { Object.assign(this, {her: null, trail: [], small: 7 + 5 * random(), next: 24 + 8 * random(), out: 0, dim: 0, rang: false, bells: 0, chase: false, safe: 0, grace: 0, frozen: 0, told: false, beat: 0, tick_: 0, fear: 0, alive: 1, last: '', walked: 0, phantom: null, ambush: null, ambushCd: 0, lookBack: false, wasFlee: false, ambushUsed: false, knockCd: 18 + 14 * random(), knockSaid: false, howlsLeft: 1 + floor(random() * 2), howlAt: 36 + 42 * random(), howlSaid: false, rattles: []}); Shades.clear(); Kid.clear(); Still.clear(); Far.clear(); },
  /** Loads what is only needed at night. */
  stir() { Her.wake('her.js?v=1757'); Blood.wake('blood.js?v=1757'); Den.ready(); Choir.near(); },
  /** [w]: the walker; [quiet]: nothing of this just now; [back]: puts them back to where they start; [hint]: writes a line at the top. */
  tick(dt, w, {quiet, back, hint}) {
    if (!Own.on) { this.k = 0; this.on = false; this.her = null; this.phantom = null; return; }
    const m = Sky.shown(), endOn = typeof Endings !== 'undefined' && Endings.on, endChant = endOn && (Endings.id === 'pintu' || Endings.id === 'willing'), pintuLock = typeof Endings !== 'undefined' && Endings.isPintuTaken() && !Endings.retryRun && !(endOn && (Endings.id === 'willing' || Endings.id === 'pintu')), want = !quiet && (Dawn.on /* the hostel leads there too, whatever became of Pintu */ || !pintuLock && ((m >= this.START && m < (Trap.on ? 241 : this.END)) || (endOn && Endings.hauntLit))); if (want || endChant || !quiet && m >= this.START - 20 && m < this.END) Choir.near(); if (!want) Glass.heal(); else Glass.tick(dt); if (Den.rooms && !this.on) Den.tidy(w); if (!want && !this.k && !(Own.on && Own.place.empty)) { if (endOn) Night.ears(w); return; } if (want) { Her.wake('her.js?v=1757'); Blood.wake('blood.js?v=1757'); Den.ready(); if (!this.warm && Night.c && Night.w) { this.warm = true; Night.rush(Night.from(undefined, undefined, .5), 400, 300, .05, 1e-4); } } this.t += dt; this.k = cl(this.k + (want ? dt / 3.5 : -dt / 2)); this.w = w; const was = this.on; this.on = this.k > .5;
    if (Own.on && this.on !== Own.place.empty) { Own.place.empty = this.on; if (!this.on && Own.place.hit(w.x, w.v, .24, w.y)) Own.place.empty = true; } if (this.on !== was) { if (!this.on) { Den.free(); Wreck.heal(); } this.reset(); if (!this.on && m >= this.END && m < 230 && !quiet && !Trap.over && !Trap.on && !endOn) { if (!App.quiet) Voice.say('Good morning. Nothing happened here.'); } }
    Waves.tick(dt); Trap.tick(dt, w, want); Splinter.tick(dt); if (Splinter.on && !Trap.hide && !Den.s?.seat) Splinter.clear(); Den.move(dt); Wreck.tick(dt); if (this.on) Blood.tick(dt, w); else if (Blood.on || Blood.passed) Blood.clear(); this.nod = this.calm || !this.on ? 0 : .0035 * sin(this.t * 1.15) + (this.chase ? .006 * sin(this.t * 7.3) : 0); if (!this.on) { if (endOn) Night.ears(w); Night.drone(0); return; } if (!this.trail) this.reset(); Night.ears(w);
    { const s = this.pos_, a = min(1, dt * 6); this.run = s ? (this.run || [0, 0]).map((q, i) => q + (cl(((i ? w.v : w.x) - s[i]) / max(dt, 1e-3), -4, 4) - q) * a) : [0, 0]; this.pos_ = [w.x, w.v]; } // how they move just now
    { const still = want && !Trap.hide && !(Trap.quiet > 0) && !Trap.heard && !this.frozen && !this.chase && !Den.locked && !(this.bells > 0), one = still && !this.her && !this.phantom; Shades.tick(dt, w, one && !Kid.on && !Still.s); Still.tick(dt, w, one && !Kid.on && !Shades.list.length); Kid.tick(dt, w, one && !Still.s && !Shades.list.length); Far.tick(dt, w, still && !this.her); }
    if (!want && !this.frozen) { this.her = null; this.chase = false; Night.drone(0); return; } if (this.phantom && (this.phantom.left -= dt) < 0) this.phantom = null;
    // Three o'clock and three: the bell, whoever is with them just then; dragged away, they hear it when that's over
    { const now = Sky.shown(); /* going in may just have put the clock back */ if (now >= this.BELL && !this.rang && !this.frozen && performance.now() - Sky.since > Sky.SWEEP) { this.rang = true; if (now < this.CHASE) { this.bells = 14; this.hold = 30; Night.bell(); } } }
    if (this.frozen) { Den.play(dt, w, back, hint); return; } if (Den.locked) { Den.say = hint; this.bells = max(0, this.bells - dt); this.light(dt); this.alive = 0; Den.tick(dt); this.nod += .02 * (Den.locked?.jolt || 0); return; }
    if (!this.told && App.phase !== 'home' && !Voice.busy) { this.told = true; App.detect = true; if (!App.quiet) Voice.say('Ghost detector on. Only my camera can see them.'); }
    { const l = this.trail[this.trail.length - 1]; if (!l || hypot(l[0] - w.x, l[1] - w.v, l[2] - w.y) > .3) { this.trail.push([w.x, w.v, w.y]); if (this.trail.length > 400) { this.trail.shift(); if (this.her?.at) this.her.at--; Kid.i--; } } } // the way they came, for whoever follows
    this.grace = max(0, this.grace - dt); this.ambushCd = max(0, (this.ambushCd || 0) - dt); this.corridorKnock(dt, w); this.howlTick(dt, w); this.light(dt); this.fear += ((this.her?.fear ?? 0) - this.fear) * min(1, dt * 2); Night.drone(this.chase ? 1.5 : this.hold > 0 ? 0 : .55 + .45 * sin(this.t * .07), this.chase && this.her ? cl(1.3 - hypot(this.her.x - w.x, this.her.v - w.v) / 16, .35, 1) : 0); this.hold = max(0, (this.hold || 0) - dt); const out = this.outside(w);
    if (this.ambush) { this.ambushStep(dt, w); return; }
    if (this.chase) { if (out) { this.chase = false; this.her = null; this.safe = 1; if (!Trap.on) { this.gone(.9); Voice.say('Okay. We never talk about this again.'); } } else { if (!this.checkAmbush(dt, w) && !this.checkTail(dt, w)) this.follow(dt, w); } return; }
    if (this.safe) { this.safe = out ? 1 : this.safe + dt; if (this.safe > 14) this.safe = 0; }
    // With every stroke of it fewer lamps
    if (this.bells > 0) { this.bells -= dt; this.alive = max(0, this.alive - dt / 9); if (this.bells <= 0) { this.next = max(this.next, 9); this.small = 5; } if (!this.her) return; } else this.alive = min(1, this.alive + dt / 25);
    if (m >= this.CHASE && !this.grace && !this.safe && !this.her) { if (out) this.safe = 1; else { this.hunt(w, hint); return; } }
    if (this.her) { if (this.her.state === 'pal' || !this.checkAmbush(dt, w) && !this.checkTail(dt, w)) this[this.her.state](dt, w); } else if (!Kid.on && !Still.s && !Shades.list.length && (this.next -= dt) <= 0) this.next = !out && this.appear(w) ? 99 : 4;
    if (!this.her || this.her.state === 'watch' && !this.her.seen) { if ((this.small -= dt) <= 0 && Far.next > 14 || this.extra) this.little(dt, w); }
    if (App.detect && App.phase !== 'home') { const all = [...(this.her ? [this.her] : []), ...Shades.list.filter(s => s.k > .5)].filter(q => abs(q.y - w.y) < 1), d = min(99, ...all.map(q => hypot(q.x - w.x, q.v - w.v))); if (d < 13 && (this.tick_ -= dt) <= 0) { this.tick_ = .25 + d * .17; Night.tick(d); } }
  },
  /** The torch: steady, except when it slowly fades and comes back, or goes out. */
  light(dt) { this.out = max(0, this.out - dt); this.dim = max(0, this.dim - dt); const to = this.out > 0 || !Trap.lamp ? 0 : this.dim > 0 ? .22 : /snap|dash/.test(this.her?.state) ? 1.45 : 1; this.torch += (to - this.torch) * min(1, dt * (to ? this.dim > 0 ? .9 : 1.6 : 9)); },
  /** Dark for a moment, and she isn't there any more. */
  gone(s = 1) { this.out = s; this.torch = min(this.torch, .15); Night.click(); },
  // ---- Small things, one at a time ----
  little(dt, w) {
    if (this.extra) { // one step too many, just after they stop
      if (w.go > .3) { this.walked += dt; if (this.walked > 3 && random() < dt * .25) this.late = true; } else if (this.walked > 1.5) { this.extra = null; const h = w.h + PI + rnd(-.4, .4); for (let i = 0; i < 1 + floor(random() * 2); i++) Night.step(w.x + sin(h) * 2.6, w.v + cos(h) * 2.6, .30 + i * .52); this.small = 32 + 40 * random(); } else if ((this.extraFor -= dt) < 0) { this.extra = null; this.small = 3; } return;
    }
    const h = random() * 6.28, d = 5 + 7 * random(), x = w.x + sin(h) * d, v = w.v + cos(h) * d, wet = this.wet().some(p => hypot(p[0] - w.x, p[1] - w.v) < 11), doors = Own.on && indoors(w.x, w.v) ? Own.place.doors.filter(q => q.f === w.f && !q.shut && !q.open && hypot(q.o.x - w.x, q.o.v - w.v) > 3 && hypot(q.o.x - w.x, q.o.v - w.v) < 13) : [];
    const can = [...(Kid.on ? [] : ['steps', 'steps']), 'dim', 'thud', 'scrape', 'hum', ...(indoors(w.x, w.v) ? ['rap'] : []), ...(wet ? ['drip', 'drip'] : []), ...(doors.length ? ['door', 'door', 'door'] : []), ...(App.phase !== 'home' && App.detect && !Voice.busy ? ['phantom'] : [])].filter(q => q !== this.last), what = this.last = can[floor(random() * can.length)]; this.small = 32 + 40 * random();
    if (what === 'steps') { this.extra = true; this.extraFor = 25; this.walked = 0; } else if (what === 'dim') this.dim = 3.5; else if (what === 'door') { const q = doors[floor(random() * doors.length)]; q.slow = 7; Night.creak(q.o.x, q.o.v); } else if (what === 'phantom') { const a = room(w.x, w.v, w.h, 6); if (a > 2.5) { this.phantom = {x: w.x + sin(w.h) * min(3.2, a - .3), v: w.v + cos(w.h) * min(3.2, a - .3), y: w.y, f: w.f, left: 2.6}; } } else Night[what](x, v);
  },
  /** For the phone: her, and sometimes somebody who isn't there. */
  things() { const p = this.phantom; return [...(p ? [{...p, kind: 'person', id: 'nobody', top: 1.7}] : []), ...(this.her && !this.her.hidden && this.her.state !== 'behind' ? [{...this.her, kind: 'ghost', id: 'her', top: this.her.b > .6 ? .9 : 1.7, f: this.w.f}] : []), ...Shades.things(this.w.f)]; },
  // ---- Where she can be ----
  floorY(x, v, w) { return Own.on ? Own.place.ground(x, v, w.y + .1) : 0; },
  sees(w, q) { const d = hypot(q.x - w.x, q.v - w.v); return room(w.x, w.v, atan2(q.x - w.x, q.v - w.v), d) > d - .45; },
  /** Is she in their picture? */
  inView(w, q, a = .62) { return abs(ang(atan2(q.x - w.x, q.v - w.v) - w.h)) < a && abs(q.y - w.y) < 1.2 && this.sees(w, q); },
  wet() { return this.taps ??= (Own.on ? Own.L.objects.filter(o => /^(toiletsign|toilet|stall|basin)/.test(o.m)) : Object.values(NODES).filter(n => /toilet|washroom/i.test(n.name))).map(o => [o.x, o.v, o.f ?? 0]); },
  /** A place with nothing between it and them, far enough off: at the end of a corridor, by the toilets, across the lawn. */
  spot(w, near, far) {
    const in_ = indoors(w.x, w.v), wet = this.wet().filter(p => p[2] === (w.f ?? 0)); let best = null, most = -9; for (let i = 0; i < 90; i++) { const h = random() * 6.28, free = room(w.x, w.v, h, far + 1) - .7, d = min(free, near + (far - near) * random()); if (d < near) continue; const x = w.x + sin(h) * d, v = w.v + cos(h) * d; if (in_ && !indoors(x, v) || !roomFor(x, v, .42) || abs(this.floorY(x, v, w) - w.y) > .3) continue; const s = random() + d / far + (wet.some(p => hypot(p[0] - x, p[1] - v) < 5) ? .9 : 0) - (abs(ang(h - w.h)) < .75 && d < 12 ? 2 : 0); if (s > most) { most = s; best = {x, v}; } } return best;
  },
  /** She is there. Sometimes far off with her back to them, sometimes, rarely, right behind. */
  appear(w) {
    if (!Her.ready) return false; if (indoors(w.x, w.v) && random() < .42 && this.above(w)) { this.met = (this.met || 0) + 1; return true; } const close = this.met > 1 && !this.near_ && !this.calm && random() < .30, h = w.h + PI + rnd(-.3, .3), q = close ? {x: w.x + sin(h) * 1.7, v: w.v + cos(h) * 1.7} : indoors(w.x, w.v) ? this.spot(w, 5, 17) : this.spot(w, 12, 24); if (!q || close && (!roomFor(q.x, q.v, .3) || room(w.x, w.v, h, 1.9) < 1.8)) return false; this.met = (this.met || 0) + 1; this.near_ = close;
    const to = atan2(w.x - q.x, w.v - q.v); this.her = {state: close ? 'behind' : 'watch', x: q.x, v: q.v, y: this.floorY(q.x, q.v, w), h: close ? to + PI : to, b: 0, seen: 0, age: 0, fear: .15, how: {b: 0, hair: close ? 'open' : 'back', bow: close ? .24 : .55}}; this.show(0, true); if (close) { this.hold = 14; Night.heart(.6); } return true;
  },
  show(dt, fresh) { const g = this.her; if (g.wrong && g.state !== 'snap' && g.state !== 'dash') { let all = 0; for (const z in g.wrong) if (z !== 'arms') all += abs(g.wrong[z] *= exp(-dt * 4.5)); if (all < .02) g.wrong = undefined; } /* what was broken sets itself again */ Her.move(g, g.how, dt, fresh); },
  leave(s = 1) { this.gone(s); const g = this.her; this.her = null; this.next = 40 + 45 * random(); this.small = 9 + 8 * random(); return g; },
  /** She has somebody else: pintu.js says where. */
  pal(dt) { this.show(dt); },
  /** Standing there, not moving at all. Whoever keeps looking, or comes closer, sees her break (snap.js). */
  watch(dt, w) {
    const g = this.her, d = hypot(g.x - w.x, g.v - w.v), dark = Trap.unseen(w), see = !dark && this.inView(w, g); g.age += dt; if (see) { if (!g.seen) this.hold = 12; g.seen += dt; g.fear = .35; } this.show(dt); if (!see && (g.age > 45 && !g.seen || g.seen > .8 && g.seen < 2.4 && random() < dt * .5 || d > 30)) { this.her = null; this.next = 20 + 25 * random(); return; }
    if (see && (g.seen > 2.8 || d < 5.5) || d < (dark ? 1.3 : 3)) Snap.begin(g, w);
  },
  /** Double-speed bursts after 3:13 (or during the active chase). */
  surge(dt, g, d) {
    const late = Sky.shown() >= this.CHASE || this.chase;
    if (!late) return 1;
    if (g.surgeFor > 0) {
      g.surgeFor -= dt;
      if (d < 16) this.dim = max(this.dim, .22);
      return 2.0;
    }
    g.surgeCd = (g.surgeCd ?? 4 + 4 * random()) - dt;
    if (g.surgeCd <= 0 && d > 3 && d < 22) {
      g.surgeFor = 1.6 + .9 * random();
      g.surgeCd = 5.5 + 5.5 * random();
      if (!this.calm) { Night.crack(g.x, g.v, .55); this.dim = max(this.dim, .35); }
      return 2.0;
    }
    return 1;
  },
  /** While actively haunting, she can phase straight through walls and closed doors to catch the player. */
  phaseStep(dt, w, g, d) {
    if (Trap.hide || !g || abs(g.y - w.y) > 1.2) { g.phase = 0; return false; }
    const late = Sky.shown() >= this.CHASE || this.chase;
    if (g.phase > 0) {
      g.phase -= dt; g.bar = null; g.to = null;
      const spd = (late ? 4.4 : 3.2) * this.surge(dt, g, d);
      const want = atan2(w.x - g.x, w.v - g.v), step = min(d, spd * dt);
      g.x += sin(want) * step; g.v += cos(want) * step;
      const dNow = hypot(g.x - w.x, g.v - w.v);
      g.h += cl(ang(want + (g.b > .4 ? 0 : PI) - g.h), -5 * dt, 5 * dt);
      const was = g.gait || 0; g.gait = was + step / .62;
      g.how.go = min(1, (g.how.go || 0) + dt * 2); g.how.gait = g.gait;
      if (dNow < 16) this.dim = max(this.dim, .38);
      if (floor(was * 2) !== floor(g.gait * 2)) Night.hand(g.x, g.v);
      this.show(dt);
      if (dNow < 1.35 && abs(g.y - w.y) < .9 && !Trap.hide) { this.grab(w); return true; }
      if (this.sees(w, g) && dNow < 4.2) {
        g.phase = 0; g.phaseCd = late ? 7 + 5 * random() : 11 + 7 * random();
        Night.sting(); this.torch = 1.55;
      } else if (g.phase <= 0) {
        g.phaseCd = late ? 7 + 5 * random() : 11 + 7 * random();
      }
      return true;
    }
    g.phaseCd = (g.phaseCd ?? 6 + 5 * random()) - dt;
    if (g.phaseCd <= 0 && d > 2.2 && d < 13 && (!this.sees(w, g) || g.bar)) {
      g.phase = 2.8; g.bar = null;
      Night.scrape(g.x, g.v); this.dim = max(this.dim, .45);
      return true;
    }
    return false;
  },
  /** Player follows or walks close behind the ghost: sudden front-face jump scare! */
  checkTail(dt, w) {
    const g = this.her;
    if (!g || g.hidden || Trap.hide || this.frozen || this.ambush || !/^(watch|seek|crawl|follow|dash)$/.test(g.state)) return false;
    const d = hypot(g.x - w.x, g.v - w.v);
    if (d > 5.5 || abs((g.y ?? w.y) - w.y) > 1.2) { g.tailed = 0; return false; }
    const toG = (g.x - w.x) * sin(w.h) + (g.v - w.v) * cos(w.h);
    const movingTo = w.go > .25 && toG > d * .45;
    const upright = g.b < .4 && g.state !== 'crawl' && g.state !== 'follow';
    const backX = sin(g.h) * (upright ? 1 : -1), backV = cos(g.h) * (upright ? 1 : -1);
    const behind = (w.x - g.x) * backX + (w.v - g.v) * backV > d * .25;
    if (movingTo && behind) {
      g.tailed = (g.tailed || 0) + dt;
      if (g.tailed > 1.25 || d < 2.3) {
        g.tailed = 0;
        const dist = min(1.15, max(.65, room(w.x, w.v, w.h, 1.35) - .2));
        Object.assign(g, {
          x: w.x + sin(w.h) * dist, v: w.v + cos(w.h) * dist, y: this.floorY(w.x + sin(w.h) * dist, w.v + cos(w.h) * dist, w),
          h: w.h, b: 0, hidden: false, up: undefined, fw: undefined, ly: 0, over: 0,
          how: {b: 0, hair: 'open', bow: .05, reach: .85, raise: .5},
        });
        this.torch = 1.6;
        this.show(0, true);
        this.grab(w);
        return true;
      }
    } else g.tailed = max(0, (g.tailed || 0) - dt * .5);
    return false;
  },
  /** Look back while fleeing -> ghost vanishes -> look front -> standing right in front screaming & waving -> player falls down. */
  checkAmbush(dt, w) {
    const g = this.her;
    if (!g || g.hidden || Trap.hide || this.frozen || this.ambush || this.ambushCd > 0) return false;
    if (Stray.on || Trap.opening || Trap.free || Trap.on && Trap.gate && hypot(w.x - Trap.gate.x, w.v - Trap.gate.v) < 5) return false;
    if (!/^(follow|dash|crawl)$/.test(g.state)) return false;
    const d = hypot(g.x - w.x, g.v - w.v);
    if (d < 2.8 || d > 16 || abs((g.y ?? w.y) - w.y) > 1.2) return false;
    const looks = !!this.lookBack;
    if (looks) {
      const chance = !this.ambushUsed ? 1 : .55;
      if (random() < chance) {
        this.ambushUsed = true;
        this.ambush = {stage: 'gone', t: 0, wasState: g.state, pace: g.pace || 2.15};
        g.hidden = true; g.bar = null;
        this.dim = max(this.dim, .6);
        return true;
      }
      this.ambushCd = 14;
    }
    return false;
  },
  ambushStep(dt, w) {
    const a = this.ambush, g = this.her;
    if (!a || !g) { this.ambush = null; return; }
    a.t += dt;
    if (a.stage === 'gone') {
      // Wait until the player stops looking back (or 2.8s timeout)
      if (!this.lookBack && a.t > .25 || a.t > 2.8) {
        a.stage = 'front'; a.t = 0;
        const dist = min(1.3, max(.72, room(w.x, w.v, w.h, 1.45) - .25));
        const x = w.x + sin(w.h) * dist, v = w.v + cos(w.h) * dist;
        Object.assign(g, {
          state: 'ambush', x, v, y: this.floorY(x, v, w), h: w.h, b: 0, hidden: false,
          up: undefined, fw: undefined, ly: 0, over: 0, fear: 1,
          how: {b: 0, hair: 'open', bow: .04, reach: .2, raise: .85, wave: 1},
        });
        this.fear = 1; this.torch = 1.65;
        this.show(0, true);
        Night.scream(); Waves.scream();
        if (typeof Sprint !== 'undefined') Sprint.trip(true);
      }
      return;
    }
    // Screaming & waving right in front of the fallen player
    const dist = min(1.25, max(.72, room(w.x, w.v, w.h, 1.4) - .22));
    g.x = w.x + sin(w.h) * dist; g.v = w.v + cos(w.h) * dist; g.h = w.h; g.fear = 1;
    g.how.wave = this.calm ? .8 : sin(a.t * 16);
    g.how.bow = .04 + (this.calm ? 0 : .04 * sin(a.t * 21));
    this.show(dt);
    if (a.t > 1.8) {
      const d = hypot(g.x - w.x, g.v - w.v);
      const stillDown = typeof Sprint !== 'undefined' && Sprint.down > 0;
      if (stillDown && d < 2.4) { this.ambush = null; this.grab(w); return; }
      // Flicker out, relocate down the hall behind the player, resume chase
      this.gone(.35);
      const bh = w.h + PI, bd = min(4.2, max(1.8, room(w.x, w.v, bh, 4.5) - .3));
      const rx = w.x + sin(bh) * bd, rv = w.v + cos(bh) * bd;
      Object.assign(g, {state: a.wasState || 'follow', x: rx, v: rv, y: this.floorY(rx, rv, w), h: atan2(w.x - rx, w.v - rv), pace: max(2.2, a.pace || 2.2), age: 3.5, hidden: false, b: a.wasState === 'follow' ? 1 : 0, how: {b: a.wasState === 'follow' ? 1 : 0, hair: 'back', bow: .4, wave: 0}});
      this.show(0, true);
      this.ambush = null; this.ambushCd = 28 + 16 * random();
    }
  },
  /** Off round a corner, or straight at them until the torch goes out. Smooth, low, without a sound but her hands. */
  crawl(dt, w) {
    const g = this.her, d = hypot(g.x - w.x, g.v - w.v);
    if (this.phaseStep(dt, w, g, d)) return;
    if (Trap.barred(dt, w)) return; if (Trap.on && !this.her.to && this.her.age < 6 && !this.sees(w, this.her)) { this.her.to = Trap.through(() => Own.walk(this.her.x, this.her.v, w.x, w.v, {f: w.f, y: w.y})) || []; this.her.age = min(this.her.age, 1); } // they are round a corner, or behind a door
    const to = g.to?.[0], want = g.to ? to && atan2(to[0] - g.x, to[1] - g.v) : atan2(w.x - g.x, w.v - g.v); g.age += dt; g.fear = g.to ? .6 : 1; if (this.reach_(w, d)) return; if (g.to && !to || g.age > 6) { if (d < 9) { this.leave(d < 2 ? 1.5 : .8); if (!g.to) Night.pass(w); } else { this.her = null; this.next = 30 + 35 * random(); } return; }
    const mul = this.surge(dt, g, d);
    g.h += cl(ang(want - g.h), -2.6 * dt, 2.6 * dt); const v = min(5.4, (g.to ? 2.6 : 3.9) * mul) * sm(g.age / .9) * max(.15, cos(ang(want - g.h))) * dt; this.go(g, g.x + sin(want) * v, g.v + cos(want) * v, v, w, g.to ? 0 : g.y); if (to && hypot(to[0] - g.x, to[1] - g.v) < .25) g.to.shift(); this.show(dt);
  },
  /** Whoever she reaches is hers, every time and at any hour; so is whoever steps up to her. */
  reach_(w, d, far = 1.6) { if (this.her?.hidden || d > far || abs(this.her.y - w.y) > .9 || Own.on && (d > .85 || Trap.held.length) && !this.sees(w, this.her)) return false; this.grab(w); return true; },
  grab(w) { this.ambush = null; if (typeof Sprint !== 'undefined') Sprint.reset(); Trap.release(); const g = this.her; g.hidden = false; g.up = g.fw = undefined; g.ly = 0; g.over = 0; Voice.stop(); g.b = 0; if (g.wrong) g.wrong = this.calm ? undefined : {arms: {}, tip: cl(g.wrong.tip || 0, -.8, .8), k2: cl(g.wrong.k2 || 0, -.3, .3)}; const a = w.h - (innerWidth > 900 ? .10 : 0); Object.assign(g, {x: w.x + sin(a) * 1.15, v: w.v + cos(a) * 1.15, y: w.y, h: a, age: 0}); g.how = {b: 0, hair: 'open', bow: .22, reach: .25, wave: 0}; this.show(0, true); Den.take(w); },
  go(g, x, v, far, w) { g.x = x; g.v = v; const y = this.floorY(x, v, {y: g.y}); g.y += cl(y - g.y, -.03, .03); const was = g.gait || 0; g.gait = was + far / .62; if (floor(was * 2) !== floor(g.gait * 2)) Night.hand(g.x, g.v); Object.assign(g.how, {b: 1, gait: g.gait, go: min(1, (g.how.go || 0) + .05), hair: 'back', tip: .30 + .12 * sin(this.t * .9)}); },
  away(w) { const g = this.her; let best = null, far = 0; for (let i = 0; i < 40; i++) { const h = random() * 6.28, r = 4 + 7 * random(), x = g.x + sin(h) * r, v = g.v + cos(h) * r; if (!roomFor(x, v, .4)) continue; const d = hypot(x - w.x, v - w.v) + (this.sees(w, {x, v}) ? 0 : 5); if (d > far) { far = d; best = [x, v]; } } return best ? (findWalk(g.x, g.v, ...best) || []).slice() : []; },
  // ---- Up on the wall, or under the ceiling ----
  /** How high it is over their feet to the ceiling; nothing out of doors. */
  ceiling(x, v, y) { if (!indoors(x, v)) return 0; return Own.on ? Own.ys[Own.place.floorAt(y) + 1] - .2 - y : 2.66; },
  /** The next wall that goes all the way up: where it is, and which way it faces. */
  wallAt(x, v, y) {
    let best = null; for (let i = 0; i < 16; i++) { const h = i * PI / 8, d = room(x, v, h, 5); if (d > 4.6 || best && d >= best.d) continue; const p = [-.07, .07].map(a => { const l = room(x, v, h + a, 6); return [x + sin(h + a) * l, v + cos(h + a) * l]; }), t = [p[1][0] - p[0][0], p[1][1] - p[0][1]], l = hypot(...t); if (l > d * .2 + .1) continue; let n = [t[1] / l, -t[0] / l]; if (n[0] * sin(h) + n[1] * cos(h) > 0) n = n.map(q => -q);
      const q = [x + sin(h) * d, v + cos(h) * d]; if (Own.on && ![-.55, 0, .55].every(a => [1.1, 2.1].every(z => Own.place.hit(q[0] - n[1] * a - n[0] * .08, q[1] + n[0] * a - n[1] * .08, .08, y + z, .35)))) continue; best = {d, x: q[0], v: q[1], n}; } return best;
  },
  /** The whole way from the floor up that wall and on along the ceiling, a step every 6 cm: where, and which way is up for her. */
  climbing(q, H, far) {
    const out = [], R = .85, put = (d, y, a, b) => out.push({x: q.x + q.n[0] * d, v: q.v + q.n[1] * d, y, up: [q.n[0] * a, b, q.n[1] * a]}), D = .06; for (let d = 1.9; d > R; d -= D) put(d, 0, 0, 1); for (let a = 0; a < PI / 2; a += D / R) put(R - R * sin(a), R - R * cos(a), sin(a), cos(a)); for (let y = R; y < H - R; y += D) put(0, y, 1, 0); for (let a = 0; a < PI / 2; a += D / R) put(R - R * cos(a), H - R + R * sin(a), cos(a), -sin(a)); for (let d = R; d < far; d += D) put(d, H, 0, -1); return out;
  },
  /** Where she is on that way, going [way] 1 up or -1 down. */
  hold_on(g) { const r = g.route, i = cl(g.s, 0, r.length - 1.01), k = floor(i), a = r[k], b = r[k + 1], t = i - k, z = r[min(r.length - 1, k + 3)], o = r[max(0, k - 2)], mid = (p, q) => p.map((c, n) => mix(c, q[n], t)); g.x = mix(a.x, b.x, t); g.v = mix(a.v, b.v, t); g.ly = mix(a.y, b.y, t); g.up = mid(a.up, b.up); g.fw = [z.x - o.x, z.y - o.y, z.v - o.v].map(c => c * g.way); g.h = atan2(g.fw[0], g.fw[2]); },
  /** She is up there already when they come. */
  above(w) {
    for (let i = 0; i < 14; i++) { const q = this.spot(w, 4.5, 13); if (!q) return false; const y = this.floorY(q.x, q.v, w), H = this.ceiling(q.x, q.v, y); if (H < 2.3 || H > 4.6) continue; const u = this.wallAt(q.x, q.v, y); if (!u || abs(this.floorY(u.x + u.n[0] * 1.6, u.v + u.n[1] * 1.6, w) - y) > .2) continue; const far = min(4.5, room(u.x + u.n[0] * .3, u.v + u.n[1] * .3, atan2(...u.n), 5) - .3), hang = random() < .5 && far > 2, route = this.climbing(u, H, max(1.2, far)), ceil_ = route.findIndex(p => p.up[1] < -.99), wall = route.findIndex(p => p.y > H * .60);
      const g = this.her = {state: 'perch', y, b: 1, seen: 0, age: 0, fear: .2, route, way: -1, s: hang && ceil_ > 0 ? min(route.length - 3, ceil_ + 8 + floor(random() * 12)) : wall, how: {b: 1, gait: random(), go: 0, hair: 'back', tip: 0}}; this.hold_on(g); if (!this.sees(w, g) || hypot(g.x - w.x, g.v - w.v) < 3.4) { this.her = null; continue; } this.show(0, true); return true; } return false;
  },
  /** Quite still, for as long as nobody looks. */
  perch(dt, w) {
    const g = this.her, d = hypot(g.x - w.x, g.v - w.v), see = this.inView(w, g); g.age += dt; if (see) { if (!g.seen) { this.hold = 12; Night.crack(g.x, g.v, .5); } g.seen += dt; g.fear = .45; } else if (g.age > 6 && !g.seen && random() < dt * .12) Night.scrape(g.x, g.v); g.how.lift = 1.28 * sm((g.seen - .5) / 1.9); g.how.tip = .30 * sm((g.seen - 1.6) / 1.4); this.show(dt);
    if (!see && (g.age > 40 && !g.seen || d > 26)) { this.her = null; this.next = 15 + 20 * random(); return; } if (g.seen > 3.4 || d < 2.4) { g.state = 'climb'; g.age = 0; g.way = d < 2.4 || random() < .6 ? -1 : 1; if (this.calm) g.way = 1; if (g.way > 0) g.end = 2.2; }
  },
  /** Down the wall and at them, or away over the ceiling until the light goes. */
  climb(dt, w) {
    const g = this.her, d = hypot(g.x - w.x, g.v - w.v); g.age += dt; g.fear = .8; const v = 1.9 * sm(g.age / 1.1) * dt; g.s += g.way * v / .06; const was = g.how.gait; g.how.gait += v / .62; g.how.go = min(1, g.how.go + dt * 1.5); g.how.lift = max(g.way < 0 ? .5 : 0, (g.how.lift || 0) - dt * .8); if (floor(was * 2) !== floor(g.how.gait * 2)) Night.hand(g.x, g.v); this.hold_on(g); this.show(dt);
    if (g.way > 0) { if (g.age > g.end || g.s > g.route.length - 3) this.leave(1); return; } if (g.s <= 1) { g.up = g.fw = undefined; g.ly = 0; g.gait = g.how.gait; g.state = 'crawl'; g.age = .6; g.to = null; } else if (d < 1.3) this.grab(w);
  },
  /** While she hunts: up to the ceiling and down again, turning over on the way. */
  over(dt, g, d) {
    const H = this.ceiling(g.x, g.v, g.y), door = Own.on && Own.place.doors.some(q => abs(q.y - g.y) < 1 && hypot(q.o.x - g.x, q.o.v - g.v) < 1.5); g.up_ = (g.up_ ?? 5) - dt; if (g.up_ < -7) g.up_ = 6 + 6 * random(); const to = !this.calm && g.up_ < 0 && H > 2.3 && H < 4.6 && d > 4.2 && !door ? 1 : 0; g.over = cl((g.over || 0) + (to ? dt / .9 : -dt / .7)); if (!g.over) { g.up = g.fw = undefined; g.ly = 0; return; }
    const k = sm(g.over), a = PI * k, s = sin(g.h), c = cos(g.h); g.H = H || g.H || 2.6; g.up = [sin(a) * c, cos(a), -sin(a) * s]; g.fw = [s, 0, c]; g.ly = g.H * k + .25 * sin(a);
  },
  /** Right behind them, breathing, until they turn round. */
  behind(dt, w) { const g = this.her, d = hypot(g.x - w.x, g.v - w.v); g.age += dt; this.show(dt); if (!g.seen && this.inView(w, g, .55)) { g.seen = .001; g.fear = 1; this.fear = 1; Night.sting(); } if (g.seen) { g.seen += dt; g.how.bow = .24 - .22 * sm(g.seen / .5); if (g.seen > (this.calm ? .75 : .45) && this.reach_(w, d, 2.6)) return; if (g.seen > .75) this.leave(1.4); } else if (g.age > 13 || d > 3.6) { this.her = null; this.next = 15 + 20 * random(); } },
  // ---- 3:13 ----
  hunt(w, hint) {
    this.say_ = hint; if (!Her.ready) return; let at = this.trail.length - 46; const far = q => hypot(q.x - w.x, q.v - w.v), z = this.trail[at]; if (!z || hypot(z[0] - w.x, z[1] - w.v) < 6) { // hardly walked yet: from somewhere else on this storey
      at = 0; let p = null; for (let i = 0; i < 7 && !p?.length; i++) { let q = i ? null : this.spot(w, 8, 15); for (let n = 0; n < 60 && !q; n++) { const h = random() * 6.28, d = 8 + 8 * random(), x = w.x + sin(h) * d, v = w.v + cos(h) * d; if (roomFor(x, v, .42) && abs(this.floorY(x, v, w) - w.y) < .3) q = {x, v}; } if (q && far(q) > 6 && (p = findWalk(q.x, q.v, w.x, w.v))) this.trail = [[q.x, q.v, w.y], ...p.map(k => [k[0], k[1], w.y])]; } if (!p?.length) { this.grace = 2; return; } }
    const a = this.trail[at]; this.chase = true; this.hold = 4; this.dim = 2.5; this.extra = null;
    this.her = {state: 'follow', x: a[0], v: a[1], y: a[2], h: atan2(w.x - a[0], w.v - a[1]), b: 0, at, age: 0, pace: 2.15, fear: .7, how: {b: 0, hair: 'back', bow: .5}}; this.show(0, true); this.mute = 6; Voice.say(Trap.on ? "Something is behind you. Don't look back." : "Something is behind you. Run for the gate, and don't look back.");
  },
  follow(dt, w) {
    const g = this.her, d = hypot(g.x - w.x, g.v - w.v), same = abs(g.y - w.y) < .8; g.age += dt; g.fear = cl(1.25 - d / 16, .45, 1);
    if (g.age < 3.4) { const was = g.b, J = [.5, 1.35, 2.35]; g.b = this.calm ? sm((g.age - .5) / 2.6) : J.reduce((t, T, i) => t + [.40, .27, .33][i] * sm((g.age - T) / .17), 0); J.forEach((T, i) => { if (g.age >= T && g.age - dt < T) Night.bone(g.x, g.v, .8 + .1 * i); }); /* down on her hands in three breaks */ g.how.b = g.b; this.show(dt); return; }
    if (this.phaseStep(dt, w, g, d)) return;
    if (Trap.barred(dt, w)) return;
    g.pace = min(3.15, g.pace + dt * .038); const mul = this.surge(dt, g, d); let go = min(5.4, g.pace * mul) * dt; const straight = d < 3 && same && this.sees(w, g), x0 = g.x, v0 = g.v; if (straight) { g.x += (w.x - g.x) / d * go; g.v += (w.v - g.v) / d * go; g.at = max(0, this.trail.length - 1); } else for (let n = 0; n < 60 && go > 1e-4; n++) { const p = this.trail[g.at]; if (!p) break; const l = hypot(p[0] - g.x, p[1] - g.v, p[2] - g.y); if (l < .02) { g.at++; continue; } const s = min(l, go) / l; g.x += (p[0] - g.x) * s; g.v += (p[1] - g.v) * s; g.y += (p[2] - g.y) * s; go -= s * l; }
    const far = hypot(g.x - x0, g.v - v0); if (far > 1e-4) g.h += cl(ang(atan2(g.x - x0, g.v - v0) - g.h), -4 * dt, 4 * dt); const y = g.y; this.go(g, g.x, g.v, far, w); if (!straight) g.y = y; this.over(dt, g, d); this.show(dt); if ((this.beat -= dt) <= 0) { this.beat = cl(d / 9, .45, 1.25); Night.heart(cl(1.3 - d / 14, .3, 1)); } if (d < 4 && random() < dt * .4) this.dim = .9;
    const dNow = hypot(g.x - w.x, g.v - w.v);
    if (dNow < 1.05 && same && (!Trap.held.length || this.sees(w, g))) this.grab(w);
  },
  /** She has them. */
  lunge(dt, w) { const g = this.her; if (!g) return; g.age += dt; const k = this.calm ? 0 : sm(g.age / .55), a = g.h; if (g.under) { const q = g.under, m = mix(q.d, .98, k); g.x = w.x - sin(a) * m; g.v = w.v - cos(a) * m; Object.assign(g.how, {gait: g.gait + 1.4 * k, go: k, lift: q.lift, tip: .3 + .5 * k}); this.show(dt); return; } const m = mix(g.off ?? 1.15, .62, k); g.x = w.x + sin(a) * m; g.v = w.v + cos(a) * m; g.y = w.y - .13 * k; if (g.from) { const q = g.from; g.how.raise = q.raise * (1 - k); g.how.tip = q.tip; Object.assign(g.how, {reach: mix(q.reach, .85, k), bow: mix(q.bow, .02, k)}); this.show(dt); return; } Object.assign(g.how, {reach: mix(.25, .85, k), bow: mix(.22, .02, k), tip: .32 * sm((g.age - .5) / 2.5)}); this.show(dt); },
  /** Past the gate, seen from the middle of the campus. */
  outside(w) {
    if (Trap.on) return Stray.on || (!!Trap.free && Trap.past(w) < -.25 && w.f === 0);
    if ((w.f ?? 0) || indoors(w.x, w.v)) return false; const all = this.points ??= Object.values(NODES).filter(n => !n.f), gates = all.filter(n => n.type === 'GATE'), mx = all.reduce((t, n) => t + n.x, 0) / all.length, mv = all.reduce((t, n) => t + n.v, 0) / all.length;
    if (!gates.length) return min(...all.map(n => hypot(n.x - w.x, n.v - w.v))) > 22; return gates.some(g => { const a = g.x - mx, b = g.v - mv, l = hypot(a, b) || 1, dx = w.x - g.x, dv = w.v - g.v; return hypot(dx, dv) < 25 && (dx * a + dv * b) / l > .7; });
  },
  /** Where the phone's torch shines: after the look, a little late, as a hand does. And how the picture smears when they turn. */
  aim(cam, lift, dt = 1 / 60) {
    const k = min(1, dt * 7), f = this.beam.map((q, i) => mix(q, cam.f[i], k)), l = hypot(...f) || 1; this.beam = f.map(q => q / l); if (this.beam[0] * cam.f[0] + this.beam[1] * cam.f[1] + this.beam[2] * cam.f[2] < .8) this.beam = cam.f.slice(); this.beamAt = [0, 1, 2].map(i => cam.eye[i] + cam.r[i] * .10 - cam.u[i] * .22 + (i === 1 ? lift : 0));
    const pry = this.frozen ? 0 : max(sm(((this.her?.pry || 0) - 1.7) / 1.3), /snap|dash/.test(this.her?.state) && this.inView(this.w, this.her, .6) ? .92 * (this.her.snap ? sm(this.her.age / .8) : 1) : 0); /* the hand follows the eyes */ if (pry) { const g = this.her, d = [g.x - this.beamAt[0], g.y + (g.how.b > .5 ? .55 : 1.62) - this.beamAt[1], -g.v - this.beamAt[2]], z = hypot(...d) || 1, e = this.beam.map((q, i) => mix(q, d[i] / z, pry)), n = hypot(...e) || 1; this.beam = e.map(q => q / n); } if ((this.frozen || this.her?.close) && this.her && !Den.locked) { const g = this.her, d = [g.x - this.beamAt[0], g.y + (Den.ride?.lies ? 1.12 : g.under ? .55 : 1.66) - this.beamAt[1], -g.v - this.beamAt[2]], z = hypot(...d) || 1; this.beam = d.map(q => q / z); } // on her face
    const o = this.was_, r = o ? cam.r.reduce((t, q, i) => t + q * o[i], 0) : 0, u = o ? cam.u.reduce((t, q, i) => t + q * o[i], 0) : 0, fast = o ? hypot(...cam.eye.map((q, i) => q - this.eye_[i])) / max(dt, .004) : 0, g = this.calm || !this.on || Den.ride ? 0 : .010 / max(dt, .004), to = [cl(r * g, -.10, .10), cl(u * g, -.10, .10), this.calm || !this.on ? 0 : Den.pulled() ? min(.15, fast * .011) : fast > 6 ? 0 : min(1, fast / 2.7) * (this.chase ? .05 : .016) + .012 * (this.fear || 0)]; this.smear = this.smear.map((q, i) => mix(q, to[i], min(1, dt * 14))); this.was_ = cam.f.slice(); this.eye_ = cam.eye.slice();
  },
  /** Sudden 3-knocks on closed corridor doors while walking indoors at night. */
  corridorKnock(dt, w) {
    if (this.rattles?.length) {
      for (let i = this.rattles.length - 1; i >= 0; i--) {
        const q = this.rattles[i]; q.t -= dt;
        if (q.t <= 0) { if (!q.d.open) Own.place.swing.set(q.d.o.id, 0); this.rattles.splice(i, 1); }
        else if (!q.d.open) Own.place.swing.set(q.d.o.id, .028 * sin(q.t * 58) * (q.t / q.len));
      }
    }
    if (!this.on || this.frozen || Trap.hide || !Own.on || !indoors(w.x, w.v) || w.go < .25 || (this.her && this.her.state !== 'watch')) return;
    if ((this.knockCd = (this.knockCd ?? 20) - dt) > 0) return;
    const doors = Own.place.doors.filter(d => d.f === w.f && !d.open && hypot(d.o.x - w.x, d.o.v - w.v) > 1.7 && hypot(d.o.x - w.x, d.o.v - w.v) < 7.8);
    if (!doors.length) { this.knockCd = 4; return; }
    doors.sort((a, b) => abs(ang(atan2(a.o.x - w.x, a.o.v - w.v) - w.h)) - abs(ang(atan2(b.o.x - w.x, b.o.v - w.v) - w.h)));
    const d = doors[floor(random() * min(doors.length, 2))];
    Night.doorKnock(d.o.x, d.o.v);
    if (!this.calm) (this.rattles ??= []).push({d, t: .55, len: .55});
    this.knockCd = 38 + 30 * random();
    this.fear = max(this.fear, .28);
    if (!this.knockSaid && Trap.on && !Trap.lines.length && Trap.line <= 0) { this.knockSaid = true; Trap.say(.35, '…Hello?'); }
  },
  /** Distant eerie wolf-like dog howl ("aaoouuu"), 1 to 2 times per night. */
  howlTick(dt, w) {
    if (!this.on || this.frozen || !(this.howlsLeft > 0) || (this.her && this.her.state !== 'watch')) return;
    if ((this.howlAt = (this.howlAt ?? 45) - dt) > 0) return;
    this.howlsLeft--;
    this.howlAt = 95 + 75 * random();
    const a = random() * PI * 2, dist = 38 + 20 * random();
    Night.howl(w.x + sin(a) * dist, w.v + cos(a) * dist, indoors(w.x, w.v));
    this.fear = max(this.fear, .35);
    if (!this.howlSaid && Trap.on && !Trap.lines.length && Trap.line <= 0) { this.howlSaid = true; Trap.say(1.8, 'There are no dogs here at night.'); }
  },
  /** Everybody else (and all dogs) have gone home. */
  person: o => !!o.m && (recipe(Own.L, o.m)?.seen === 'Person' || o.m === 'dog'),
  draw(r) {
    if (!this.on) return; const g = this.her; Blood.draw(r); Shades.draw(r, this.lens); Kid.draw(r); Still.draw(r, this.lens); Den.draw(r); Wreck.draw(r); Gust.draw(r); Splinter.draw(r); if (g && !g.hidden) { r.rise = g.y ?? 0; Her.draw(r); }
    if (Den.ride && g && Den.pulled()) { // their own body on its back, held by the ankles
      const w = this.w, s = sin(w.h), c = cos(w.h), at = (a, y, f) => [w.x + a * c + f * s, y, w.v - a * s + f * c], up = g.y - w.y, hands = Her.hands().map(q => [q[0], q[1] + up, q[2]]); r.rise = w.y;
      const SHIRT = colour(Photos.YOU), JEANS = [.20, .22, .30], air = .007 * sin(this.t * 13), trunk = [[.32, .082, .172, .078 + air, .24, SHIRT], [.50, .084, .158, .066 - air * .6, .24, SHIRT], [.69, .088, .166, .084, .14, JEANS]]; for (const [f, y, rx, ry, rf, q] of trunk) r.orb(...at(0, y, f), rx, ry, q, rf, w.h);
      const on = (a, f) => at(a, max(...trunk.map(([m, y, rx, ry, rf]) => y + ry * sqrt(max(0, 1 - (a / rx) ** 2 - ((f - m) / rf) ** 2)))) - .0015, f), seam = (q, t, c) => { for (let i = 0; i + 1 < q.length; i++) r.bar(on(...q[i]), on(...q[i + 1]), t, c, t); }, FOLD = SHIRT.map(q => q * .55);
      // How the shirt pulls
      for (const q of [[[.030, .60], [.062, .53], [.110, .48]], [[-.024, .59], [-.070, .54], [-.125, .52]], [[-.02, .50], [-.060, .44], [-.095, .36]], [[.022, .44], [.060, .39], [.120, .37]], [[-.018, .37], [-.075, .31], [-.12, .25]]]) seam(q, .0028, FOLD);
      hands.sort((p, q) => (p[0] - w.x) * c - (p[2] - w.v) * s - (q[0] - w.x) * c + (q[2] - w.v) * s).forEach((h, i) => { const k = i ? 1 : -1, hip = at(k * .088, .092, .70), knee = at(k * .125, .34, 1.03), foot = [h[0] - s * .04, h[1] - .02, h[2] - c * .04]; r.bar(hip, knee, .086, JEANS, .060); r.bar(knee, foot, .058, JEANS, .046); r.bar(foot, [foot[0] + s * .09, foot[1] + .13, foot[2] + c * .09], .050, [.86, .86, .84], .042); }); }
    r.rise = this.w.y;
  },
};
/** Noises from rooms where nobody is: one, and then nothing for two or three minutes. */
const Far = {
  next: 70, last: '', from: null,
  clear() { this.next = 55 + 35 * random(); this.screams = 0; },
  tick(dt, w, free) { if (!free || (this.next -= dt) > 0) return; this.next = this.play(w) ? 120 + 60 * random() : 5; },
  /** A real room, not in sight and not next to them; the storeys above and below count too. */
  place(w) { const all = (Own.on ? Own.L.points : Object.values(NODES)).filter(p => !/GATE|OUTDOOR|JUNCTION|ENTRANCE/.test(p.type || '') && p !== this.from && abs((p.f ?? 0) - (w.f ?? 0)) < 2).map(p => [hypot(p.x - w.x, p.v - w.v), p]).filter(([d, p]) => d > 7 && d < 38 && !Lurk.seen(w, p.x, p.v)); return all.length ? all[floor(random() * all.length)][1] : null; },
  play(w) {
    const can = ['cry', 'door', 'cry', 'door', ...(this.screams > 1 ? ['scream', 'scream'] : [])].filter(q => q !== this.last), what = can[floor(random() * can.length)]; let done = false;
    if (what === 'door' && Own.on) { const all = Own.place.doors.filter(d => d.f === w.f && !d.shut && !d.open && hypot(d.o.x - w.x, d.o.v - w.v) > 5 && hypot(d.o.x - w.x, d.o.v - w.v) < 26), d = all[floor(random() * all.length)]; if (d) { d.slow = 7; Night.creak(d.o.x, d.o.v, 1.9); done = true; } }
    if (!done) { const p = this.place(w); if (!p) return false; this.from = p; const y = Own.on ? Own.level({...p, f: p.f ?? 0}) + 1 : 1; what === 'cry' ? Night.cry(p.x, p.v, y, 1700) : what === 'scream' ? Night.farScream(p.x, p.v, y, 1900) : Night.creak(p.x, p.v, 1.9); }
    this.last = what; this.screams = what === 'scream' ? 0 : this.screams + 1; Haunt.hold = 11; Haunt.small = max(Haunt.small, 25); return true;
  },
};
/** Its sounds, all made here; only the chanting is a real voice (choir.js), and made here too if that can't be had. Each comes from where it is, with an echo as in an empty building. */
const Night = {
  get c() { const c = Voice.ctx; return Voice.on && c && c.state === 'running' ? c : null; }, w: null,
  /** Where they stand and look. What still sounds stays where it is while they turn. */
  ears(w) { this.w = w; const c = this.live.length && this.c; if (!c) return; this.live = this.live.filter(q => q.end > c.currentTime); for (const q of this.live) this.aim(q); }, live: [],
  aim({p, x, v, y}) { const a = atan2(x - this.w.x, v - this.w.v) - this.w.h, d = hypot(x - this.w.x, v - this.w.v); p.positionX.value = sin(a) * d; p.positionY.value = y === undefined ? 0 : y - this.w.y; p.positionZ.value = -cos(a) * d; },
  /** Where a sound goes to: from [x, v] at the height [y], or from nowhere in particular. [dull]: through walls, nothing above that many hertz. */
  from(x, v, wet = .5, {y, dull} = {}) {
    const c = this.c; if (!this.room) { const n = c.sampleRate * 2.8 | 0, b = c.createBuffer(2, n, c.sampleRate); for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); let s = 0; for (let i = 0; i < n; i++) { s += ((random() * 2 - 1) - s) * .35; d[i] = s * (1 - i / n) ** 3.2; } } this.room = c.createConvolver(); this.room.buffer = b; const g = c.createGain(); g.gain.value = .8; this.room.connect(g).connect(c.destination); }
    const i = c.createGain(), e = c.createGain(); e.gain.value = wet; let o = i; if (x !== undefined && this.w) { const p = c.createPanner(); p.panningModel = 'HRTF'; p.distanceModel = 'inverse'; p.refDistance = 2; p.rolloffFactor = .7; const q = {p, x, v, y, end: c.currentTime + 14}; this.aim(q); this.live.push(q); if (dull) { const z = c.createBiquadFilter(); z.type = 'lowpass'; z.frequency.value = dull; z.Q.value = .4; i.connect(z).connect(p); } else i.connect(p); o = p; } o.connect(c.destination); o.connect(e).connect(this.room); return i;
  },
  tone(to, f, f2, len, gain, {type = 'sine', at = 0, cut = 0, soft = .01} = {}) { const c = this.c, t = c.currentTime + at, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(max(1, f2), t + len); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + soft); g.gain.exponentialRampToValueAtTime(.0001, t + len); let end = o; if (cut) { const q = c.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = cut; o.connect(q); end = q; } end.connect(g).connect(to); o.start(t); o.stop(t + len + .05); },
  rush(to, f, f2, len, gain, {q = 2, at = 0, soft = .01} = {}) { const c = this.c; if (!this.noise) { const b = this.noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = random() * 2 - 1; } const t = c.currentTime + at, s = c.createBufferSource(), z = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noise; s.loop = true; z.type = 'bandpass'; z.Q.value = q; z.frequency.setValueAtTime(f, t); z.frequency.exponentialRampToValueAtTime(f2, t + len); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + soft); g.gain.exponentialRampToValueAtTime(.0001, t + len); s.connect(z).connect(g).connect(to); s.start(t, random()); s.stop(t + len + .05); },
  /** The low note under it all. It stops before something happens. [m]: how much music. */
  drone(k, m = 0) { this.music(m); const c = this.c; if (!this.low) { if (!k || !c) return; const g = this.low = c.createGain(); g.gain.value = 0; g.connect(c.destination); for (const [f, l] of [[41, 1], [43.6, 1], [82.7, 1], [123, .55], [130.4, .55], [246, .16], [261, .16]]) { const o = c.createOscillator(), q = c.createGain(); o.frequency.value = f; q.gain.value = l; o.connect(q).connect(g); o.start(); } } const to = Voice.on ? .05 * k : 0; if (abs((this.had ?? 9) - to) > .002) { this.had = to; this.low.gain.setTargetAtTime(to, Voice.ctx.currentTime, k ? 2.5 : .5); } },
  step(x, v, at = 0) { if (!this.c) return; const o = this.from(x, v, .35); this.tone(o, 92, 55, .12, .42, {at}); this.rush(o, 700, 300, .09, .20, {at, q: 1}); },
  hand(x, v) { if (!this.c) return; const o = this.from(x, v, .3); this.rush(o, 520, 260, .07, .32, {q: 1.2, soft: .003}); this.rush(o, 3100, 2100, .05, .07, {q: 4, at: .02}); },
  thud(x, v) { if (!this.c) return; const o = this.from(x, v, 1); this.tone(o, 70, 34, .5, .5); this.rush(o, 260, 90, .4, .22, {q: .8, soft: .004}); },
  /** Somebody raps on a door. */
  rap(x, v) { if (!this.c) return; const o = this.from(x, v, .7); [0, .62, 1.24].forEach((at, i) => { this.tone(o, 150, 95, .10, .38 + .1 * i, {at}); this.rush(o, 900, 500, .05, .16, {at, soft: .002}); }); },
  /** Three sudden urgent knocks right on a closed corridor door. */
  doorKnock(x, v) {
    if (!this.c) return;
    const o = this.from(x, v, .65);
    [0, .18, .35].forEach((at, i) => {
      this.tone(o, 195, 105, .09, .46 + .06 * i, {at, soft: .002});
      this.rush(o, 1180, 540, .045, .26, {q: 1.4, at, soft: .001});
      this.rush(o, 2500, 1700, .05, .09, {q: 3.2, at: at + .03, soft: .002});
    });
  },
  /** Distant mournful wolf-like dog howl ("aa-oo-uuu") with a faint answering echo. */
  howl(x, v, inn) {
    if (!this.c) return;
    const o = this.from(x, v, .95, inn ? {dull: 1250} : {});
    this.voice(o, {
      len: 3.5, f: [245, 360, 495, 535, 520, 445, 330, 240],
      loud: [0, .55, .95, 1, .88, .65, .32, 0],
      form: [[460, 5.2, 1.0], [920, 6.2, .52], [1620, 7.5, .16]],
      wob: .018, air: .09, gain: inn ? .34 : .44, rough: .08,
    });
    const o2 = this.from(x - 14, v + 12, .95, inn ? {dull: 950} : {});
    this.voice(o2, {
      at: 1.7, len: 2.8, f: [211, 310, 426, 460, 447, 383, 284, 206],
      loud: [0, .5, .9, 1, .8, .55, .25, 0],
      form: [[420, 5.4, 1.0], [840, 6.4, .48], [1500, 7.6, .14]],
      wob: .02, air: .07, gain: (inn ? .34 : .44) * .38, rough: .07,
    });
  },
  drip(x, v) { if (!this.c) return; const p = Haunt.wet().reduce((a, b) => !a || hypot(b[0] - this.w.x, b[1] - this.w.v) < hypot(a[0] - this.w.x, a[1] - this.w.v) ? b : a, null), o = this.from(p?.[0] ?? x, p?.[1] ?? v, .9); let at = 0; for (let i = 0; i < 7; i++) { this.tone(o, 900 + 300 * random(), 1900, .06, .14, {at}); at += .9 + .5 * random(); } },
  /** A wet finger on glass. */
  rub(x, v) { if (!this.c) return; const o = this.from(x, v, .35); this.rush(o, 1500, 900, .62, .16, {q: 7, soft: .06}); this.rush(o, 420, 300, .70, .20, {q: 1.2, soft: .08}); this.rush(o, 2700, 2100, .30, .05, {q: 16, at: .22, soft: .05}); },
  scrape(x, v) { if (!this.c) return; const o = this.from(x, v, .7); for (let i = 0; i < 4; i++) this.rush(o, 1700 + 160 * i, 2500 + 120 * i, 2.6, .045, {q: 14, at: i * .09, soft: .8}); },
  hum(x, v) { if (!this.c) return; const o = this.from(x, v, 1); [0, 3, 2, 0, -4, 0].forEach((n, i) => { const f = 330 * 2 ** (n / 12); this.tone(o, f, f * .988, 1.5, .075, {at: i * 1.05, soft: .35}); this.tone(o, f * 2.01, f * 1.99, 1.2, .012, {at: i * 1.05, soft: .4}); }); },
  creak(x, v, k = 1) { if (!this.c) return; const o = this.from(x, v, .8); o.gain.value = k; let at = 0; for (let i = 0; i < 34; i++) { this.tone(o, 210 + 70 * sin(i * .28) + 25 * random(), 190 + 70 * sin(i * .28), .07, .05, {type: 'sawtooth', cut: 1500, at}); at += .05 + .07 * random() + (i % 11 === 10 ? .5 : 0); } },
  crack(x, v, k) { if (!this.c) return; const o = this.from(x, v, .5); for (let i = 0; i < 3; i++) this.rush(o, 2300 - 500 * i, 700, .035, .55 * k, {q: 1.6, at: i * .045 * random(), soft: .001}); this.tone(o, 190, 90, .05, .3 * k); },
  click() { if (!this.c) return; const o = this.from(undefined, undefined, .4); this.rush(o, 3200, 1800, .02, .22, {soft: .001}); },
  /** Somebody goes by in the dark, from the front to behind. */
  pass(w) { for (let i = 0; i < 6; i++) { const d = 2.6 - i * .95, a = w.h + .35; this.patter(w.x + sin(a) * d + .5 * cos(w.h), w.v + cos(a) * d - .5 * sin(w.h), .15 + i * .165 + rnd(0, .02), 1.5); } },
  sting() { if (!this.c) return; const o = this.from(undefined, undefined, .8); for (const f of [233, 247, 370, 392]) this.tone(o, f, f * .96, 1.5, .05, {type: 'sawtooth', cut: 1600, soft: .03}); this.tone(o, 58, 34, 1.1, .5); },
  bell() { if (!this.c) return; const o = this.from(undefined, undefined, 1); for (let n = 0; n < 3; n++) for (const [k, g, d] of [[.5, .10, 7], [1, .13, 5.5], [1.19, .08, 4.5], [1.5, .05, 3.5], [2, .07, 3], [2.74, .04, 2], [3.76, .025, 1.3]]) this.tone(o, 174 * k, 173 * k, d, g, {at: n * 3.6, soft: .006}); },
  heart(k) { if (!this.c) return; const o = this.from(undefined, undefined, .1); for (const [at, l] of [[0, 1], [.2, .7]]) this.tone(o, 190, 70, .11, .30 * k * l, {type: 'triangle', cut: 420, at}); this.tone(o, 60, 38, .16, .34 * k); this.tone(o, 52, 34, .18, .24 * k, {at: .20}); },
/** A throat made of filters: [f] its height and [loud] how loud, both over its length; [form]: what the mouth does to it; [rough]: torn. */
  voice(to, {at = 0, len, f, loud, form = [[820, 7, 1], [1300, 8, .7], [2900, 9, .35]], rough = 0, air = .12, gain = .3, wob = .012, det = 0}) {
    const c = this.c, t = c.currentTime + at, n = max(8, len * 45 | 0), along = q => i => { const k = min(i / (n - 1) * (q.length - 1), q.length - 1.001), a = floor(k); return mix(q[a], q[a + 1], sm(k - a)); }, high = along(f), how = along(loud), F = Float32Array.from({length: n}, (_, i) => high(i) * (1 + wob * sin(i * .76) + wob * (random() * 2 - 1))), G = Float32Array.from({length: n}, (_, i) => gain * how(i)), sum = c.createGain(), end = c.createGain(); end.gain.value = 0; end.gain.setValueCurveAtTime(G, t, len); end.connect(to); this.rush(sum, 2600, 2300, len, air, {q: .4, at, soft: .02});
    for (const d of [0, 11]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.detune.value = det + d; o.frequency.setValueCurveAtTime(F, t, len); o.connect(sum); o.start(t); o.stop(t + len); } if (rough) { const o = c.createOscillator(), g = c.createGain(); o.type = 'triangle'; o.frequency.value = 58 + 30 * random(); g.gain.value = rough; o.connect(g).connect(sum.gain); o.start(t); o.stop(t + len); }
    for (const [hz, q, l] of form) { const z = c.createBiquadFilter(), g = c.createGain(); z.type = 'bandpass'; z.frequency.value = hz; z.Q.value = q; g.gain.value = l; sum.connect(z).connect(g).connect(end); }
  },
  /** Everything at once, held back so that it doesn't crackle. */
  loud_(wet = .5) { const c = this.c, l = c.createDynamicsCompressor(); l.threshold.value = -14; l.ratio.value = 12; l.attack.value = .002; l.release.value = .12; const g = c.createGain(); g.gain.value = .34; l.connect(g).connect(this.from(undefined, undefined, wet)); return l; },
  scream() {
    if (!this.c) return; const o = this.loud_(.45), wide = [[1150, 5, 1], [1950, 6, .9], [3300, 6, .7]]; this.voice(o, {len: 1.75, f: [620, 1380, 1620, 1560, 1690, 1240, 700], loud: [.2, 1, 1, .95, 1, .8, 0], form: wide, rough: .8, air: .5, gain: 1.5, wob: .022}); this.voice(o, {len: 1.6, f: [410, 930, 1090, 1010, 1120, 760], loud: [.1, 1, .9, 1, .9, 0], form: wide, rough: 1.1, air: .3, gain: 1.1, wob: .035, det: 40}); this.voice(o, {at: .05, len: 1.5, f: [150, 118, 96, 84], loud: [0, 1, 1, 0], form: [[420, 3, 1], [900, 4, .8], [2300, 5, .4]], rough: 1.3, air: .5, gain: 1.2, wob: .05});
    for (const f of [932, 988, 1397, 1480]) this.tone(o, f * 1.05, f * .97, 1.3, .06, {type: 'sawtooth', cut: 5200, soft: .004}); this.rush(o, 1800, 3000, .9, .5, {q: .8, soft: .003}); this.tone(o, 160, 40, .9, .8, {soft: .003});
  },
  /** A candle that lights by itself; all of them going out; low voices saying something that is no language. */
  flame(x, v) { if (!this.c) return; const o = this.from(x, v, .4); this.rush(o, 500, 2400, .22, .30, {q: .8, soft: .03}); this.rush(o, 3800, 2600, .05, .12, {q: 2, soft: .002}); },
  /** The phone, for once louder than she is. [weak]: it tries, and can't. */
  shield(weak) { if (!this.c) return; const o = this.from(undefined, undefined, .5); if (weak) { for (const at of [0, .36]) this.tone(o, 523, 498, .07, .10, {at, type: 'triangle', soft: .004}); this.tone(o, 392, 150, .7, .06, {at: .5, type: 'triangle', soft: .02}); return; } for (const [i, f] of [523.3, 784, 1046.5, 1568].entries()) this.tone(o, f, f, 1.1, .13 - .02 * i, {at: i * .045, type: 'triangle', soft: .01}); this.rush(o, 500, 6000, .16, .5, {q: .6, soft: .004}); this.tone(o, 90, 44, .6, .5, {soft: .004}); },
  puff(x, v) { if (!this.c) return; const o = this.from(x, v, .7); this.rush(o, 2200, 160, .55, .9, {q: .6, soft: .01}); this.tone(o, 70, 32, .7, .36, {soft: .01}); },
  stare() { if (!this.c) return; const o = this.loud_(.5); this.voice(o, {len: .85, f: [180, 420, 610, 560], loud: [0, .7, 1, .9], form: [[700, 5, 1], [1500, 6, .8], [3100, 6, .5]], rough: 1.2, air: .6, gain: 1.1, wob: .04}); for (const f of [622, 659, 1244]) this.tone(o, f, f * 1.03, .9, .07, {type: 'sawtooth', cut: 4200, soft: .25}); },
  chant(at, len, often) {
    if (!this.c) return; if (Choir.buf) { Choir.rite(at, len, often); return; } const o = this.from(undefined, undefined, 1.2), n = max(6, len / .52 | 0), loud = []; for (let i = 0; i < n; i++) loud.push(.12, .55 + .45 * i / n); loud.push(0);
    for (const [f, g, det, form] of [[73, .56, 0, [[310, 5, 1], [720, 6, .7], [2300, 8, .12]]], [77.6, .45, 14, [[420, 5, 1], [980, 6, .5], [2500, 8, .1]]], [109.6, .30, -9, [[350, 6, 1], [1500, 7, .3], [2700, 8, .1]]]]) this.voice(o, {at: at + rnd(0, .05), len, f: [f, f * 1.01, f, f * 1.06, f, f * .97, f * 1.12, f * 1.19], loud, form, rough: .35, air: .16, gain: g, det, wob: .006});
    for (let i = 0; i < len / .31; i++) this.rush(o, rnd(2200, 4200), rnd(1800, 5200), .16, .05 + .10 * i / (len / .31), {q: 2.2, at: at + i * .31 + rnd(0, .10), soft: .04}); // whispering underneath
  },
  /** The phone's glass; and the phone, for the last time. */
  shatter(k) { if (!this.c) return; const o = this.from(undefined, undefined, .25); this.rush(o, 5200, 3000, .10, .8 * k, {q: .7, soft: .001}); for (let i = 0; i < 3 + 9 * k; i++) { const f = rnd(2400, 7600); this.tone(o, f, f * .97, rnd(.04, .22), .10 * k, {at: rnd(0, .28) * (.3 + k), type: 'triangle', soft: .001}); } },
  shut() { if (!this.c) return; const o = this.from(undefined, undefined, .2); this.tone(o, 1900, 60, .5, .12, {type: 'sawtooth', cut: 3000, soft: .002}); this.rush(o, 3000, 200, .5, .2, {q: .7, soft: .002}); for (const at of [1.0, 1.12, 1.5]) this.rush(o, 900, 700, .05, .16, {q: 6, at, soft: .002}); },
  /** Somebody crying in a room somewhere, and holding their breath in between. */
  cry(x, v, y, dull) {
    if (!this.c) return; const o = this.from(x, v, 1.1, {y, dull}), form = [[640, 6, 1], [1180, 8, .55], [2700, 9, .22]]; let at = 0; for (let n = 0; n < 3; n++) { const h = 400 + 40 * random(), l = 1.2 + .5 * random(); this.voice(o, {at, len: l, f: [h, h * 1.22, h * 1.12, h * .84, h * .76], loud: [0, .9, .8, .45, 0], form, air: .22, gain: 1.6, wob: .014}); at += l + .06; for (let i = 0; i < 3 + 2 * random(); i++) { const k = h * (.98 - .05 * i); this.voice(o, {at, len: .15, f: [k, k * .9], loud: [0, .7 - .08 * i, 0], form, air: .4, gain: 1.5}); at += .25 + .05 * random(); } this.rush(o, 1300, 2300, .5, .10, {q: 1.4, at: at + .1, soft: .35}); at += 1.1 + .8 * random(); }
  },
  /** Far off, and cut short. */
  farScream(x, v, y, dull) { if (!this.c) return; const o = this.from(x, v, 2.2, {y, dull}), h = 640 + 120 * random(); this.voice(o, {len: 2.3, f: [h * .7, h * 1.35, h * 1.5, h * 1.42, h * 1.2, h * .8], loud: [.1, .9, 1, .9, .7, 0], form: [[1050, 5, 1], [1750, 6, .7], [3000, 7, .4]], rough: .55, air: .3, gain: 2.6, wob: .02}); },
  /** Small bare feet. */
  /** A small bare foot on the tiles: heel, skin, toes. Low, with no edge to it, and no two alike. */
  patter(x, v, at = 0, loud = 1) {
    if (!this.c) return; const c = this.c, z = c.createBiquadFilter(), k = rnd(.7, 1) * loud * ((this.left = !this.left) ? 1 : .82), f = rnd(.93, 1.07) * (this.left ? 1 : 1.07); z.type = 'lowpass'; z.frequency.value = 780; z.connect(this.from(x, v, .3));
    this.tone(z, 172 * f, 104, .085, .105 * k, {at, soft: .012}); this.rush(z, 400 * f, 250, .080, .13 * k, {at, q: .7, soft: .014}); this.rush(z, 560 * f, 360, .055, .05 * k, {at: at + rnd(.04, .06), q: .8, soft: .014});
  },
  /** Heavy steps, further off each time; and a key, turned slowly. */
  leaves(x, v, h) { if (!this.c) return; for (let i = 0; i < 9; i++) { const d = .4 + i * 1.15, o = this.from(x + sin(h) * d, v + cos(h) * d, .8, {dull: 1500}); this.tone(o, 170, 60, .16, .8, {at: i * .56, type: 'triangle', cut: 500}); this.rush(o, 620, 240, .12, .5, {at: i * .56, q: .9, soft: .004}); } },
  lock(x, v) { if (!this.c) return; const o = this.from(x, v, .6); for (const [at, f] of [[0, 2600], [.10, 1900], [.62, 3100], [.70, 1500]]) this.rush(o, f, f * .7, .035, .5, {at, q: 5, soft: .001}); this.tone(o, 210, 90, .12, .6, {at: .70, type: 'triangle', cut: 800}); },
  /** Music: only strings that don't agree with each other, and from the chase on a beat. The closer she is, the more of it. */
  music(k) {
    const c = this.c; if (!this.band) { if (!k || !c) return; const g = this.band = c.createGain(), z = this.bow = c.createBiquadFilter(), s = c.createGain(), l = c.createOscillator(), m = c.createGain(); g.gain.value = 0; z.type = 'lowpass'; z.frequency.value = 500; l.frequency.value = 6.1; m.gain.value = .35; l.connect(m).connect(s.gain); l.start(); z.connect(s).connect(g).connect(c.destination); for (const [f, v] of [[110, 1], [116.5, .9], [164.8, .6], [174.6, .6], [466, .30], [494, .30], [932, .12], [988, .12]]) for (const d of [-7, 6]) { const o = c.createOscillator(), q = c.createGain(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = d; q.gain.value = v; o.connect(q).connect(z); o.start(); } this.beat = 0; }
    const on = Voice.on ? k : 0; if (abs((this.played ?? 9) - on) > .02) { this.played = on; const t = Voice.ctx.currentTime; this.band.gain.setTargetAtTime(.045 * on, t, on ? .8 : .12); this.bow.frequency.setTargetAtTime(350 + 2600 * on * on, t, .6); } if (!c || on < .3) return; if (this.beat < c.currentTime) this.beat = c.currentTime + .05; while (this.beat < c.currentTime + .2) { const at = this.beat - c.currentTime; this.tone(c.destination, 150, 52, .16, .30 * on, {type: 'triangle', cut: 600, at, soft: .003}); this.rush(c.destination, 240, 130, .10, .22 * on, {q: 1, at, soft: .003}); this.beat += mix(.46, .27, on); }
  },
  /** Breath that is almost a word. */
  whisper(x, v) { if (!this.c) return; const o = this.from(x, v, .8); [[2600, 1500, .28], [1500, 2900, .22], [3200, 1200, .55]].reduce((at, [a, b, l]) => { this.rush(o, a, b, l, .10, {q: 3, at, soft: l * .4}); return at + l * .8; }, 0); },
  /** Something heavy pulled over the tiles. */
  /** The back of the head against the floor, heard from inside. */
  drop(k) { if (!this.c) return; const o = this.from(undefined, undefined, .12); this.tone(o, 620, 1500, .045, .10 * k, {soft: .002}); this.tone(o, 1900, 1200, .03, .04 * k, {soft: .001}); },
  knock(k) { if (!this.c) return; const o = this.from(undefined, undefined, .12); this.tone(o, 150, 46, .16, .62 * k, {soft: .002}); this.tone(o, 420, 180, .05, .20 * k, {type: 'triangle', soft: .001}); this.rush(o, 900, 220, .10, .30 * k, {q: .8, soft: .002}); if (k > .7) this.tone(o, 3950, 3900, 1.6, .016, {soft: .05}); },
  drag() { if (!this.c) return; const o = this.from(undefined, undefined, .35); this.rush(o, 420, 240, 1.25, .26, {q: .9, soft: .35}); this.rush(o, 1900, 1300, 1.1, .05, {q: 5, soft: .4}); this.tone(o, 62, 40, .3, .22, {at: .9}); },
  /** A room door pulled to by hand: wood on its frame, softly, and the latch. */
  shut(x, v) { if (!this.c) return; const o = this.from(x, v, .7); this.tone(o, 132, 74, .13, .34, {soft: .006}); this.tone(o, 247, 176, .06, .09, {soft: .004}); this.rush(o, 520, 210, .11, .26, {q: .8, soft: .006}); this.rush(o, 2300, 1500, .022, .10, {q: 4, at: .075, soft: .002}); this.rush(o, 1700, 1200, .018, .06, {q: 5, at: .12, soft: .002}); },
  slam(x, v) { if (!this.c) return; const o = this.from(x, v, 1); this.tone(o, 95, 30, .8, .9); this.rush(o, 700, 120, .5, .6, {q: .7, soft: .002}); this.rush(o, 2600, 1800, .07, .3, {q: 5, at: .34, soft: .002}); },
  bash(x, v, p) { if (!this.c) return; const o = this.from(x, v, .7); this.tone(o, 330 - 90 * p, 120, .12, .35, {type: 'triangle', cut: 900}); if (p > .35) for (let i = 0; i < 1 + 5 * p; i++) this.rush(o, 2200 + 2200 * random(), 900, .04, .10 + .16 * p, {q: 3, at: .03 + .16 * random(), soft: .001}); this.tone(o, 130 - 30 * p, 48, .22, .6 + .3 * p); this.rush(o, 900, 260, .14, .4, {q: .9, soft: .002}); this.rush(o, 3400, 2200, .09, .10 + .2 * p, {q: 3, at: .05, soft: .002}); },
  /** From inside a building, far behind them, and through its walls. [at]: where it stands. */
  callOut(w, at) {
    if (!this.c) return; const l = hypot(at[0] - w.x, at[1] - w.v) || 1, k = min(1, 9 / l), o = this.from(w.x + (at[0] - w.x) * k, w.v + (at[1] - w.v) * k, 1.5, {dull: 1900}), form = [[900, 4, 1], [1400, 5, .9], [2600, 6, .4]];
    this.voice(o, {len: 2.5, f: [430, 900, 1130, 1090, 1150, 980, 700, 420], loud: [.1, .9, 1, .95, 1, .7, .35, 0], form, rough: .7, air: .35, gain: 2.6, wob: .02}); this.voice(o, {at: .04, len: 2.2, f: [310, 640, 800, 760, 810, 560, 330], loud: [.1, .8, .9, .8, .8, .4, 0], form, rough: 1, air: .25, gain: 1.7, wob: .03, det: 30});
  },
  /** Rope pulled tight: it creaks. */
  rope(k = 1) { if (!this.c) return; const o = this.from(undefined, undefined, .12); let at = 0; for (let i = 0; i < 9 + 5 * k; i++) { this.rush(o, 420 + 260 * random(), 300, .035, .30 * k, {q: 7, at, soft: .003}); this.tone(o, 150 + 60 * random(), 120, .04, .07 * k, {type: 'sawtooth', cut: 900, at, soft: .004}); at += .022 + .045 * random(); } this.rush(o, 1300, 500, .22, .10 * k, {q: .9, soft: .05}); },
  VOWELS: {a: [[720, 7, 1], [1180, 8, .75], [2500, 9, .25]], o: [[430, 7, 1], [820, 8, .65], [2400, 9, .10]], u: [[330, 7, 1], [700, 8, .45], [2300, 9, .07]], e: [[480, 7, 1], [1800, 9, .55], [2500, 9, .30]], i: [[300, 7, 1], [2200, 10, .45], [2900, 10, .25]], m: [[240, 6, 1], [1050, 8, .10], [2200, 9, .04]]}, SINGERS: [98, 147, 110, 220],
  /** Many mouths, one syllable after another, slowly. [spots]: where they stand. */
  verse(all, syl, spots, loud = 1, k = 0) {
    if (!this.c) return; if (Choir.buf) { Choir.verse(all, syl, spots, loud, k); return; } spots.forEach(([x, v], n) => { const o = this.from(x, v, .9), f = this.SINGERS[n % 4]; all.forEach((q, i) => { const t = q.trim(), at = i * syl + rnd(0, .035), V = this.VOWELS[t.match(/[aeiou]/)?.[0] || 'a'], up = [1, 1, 1.06, 1, .94, .89][i % 6], hard = /^(t|d|k|sk)/.test(t); this.voice(o, {at: at + .04, len: syl * .92, f: [f * up * .97, f * up, f * up * .99], loud: [.1, 1, .8, 0], form: V, rough: .14, air: .10, gain: .42 * loud * (n === 3 ? .5 : 1), wob: .008, det: 7 * (n - 1)}); if (/^(s|sh|v|h)/.test(t)) this.rush(o, /^s/.test(t) ? 5200 : 1500, /^s/.test(t) ? 4300 : 900, .11, .10 * loud, {q: 1.4, at, soft: .03}); else if (hard) this.rush(o, 2400, 900, .03, .16 * loud, {q: 1.6, at: at + .02, soft: .002}); }); });
  },
  /** Together, and it doesn't stop when it should: maaao. */
  maaao(len, spots, loud = 1, k = 0) {
    if (!this.c) return; if (Choir.buf) { Choir.maaao(len, spots, loud, k); return; } spots.forEach(([x, v], n) => { const o = this.from(x, v, 1), f = this.SINGERS[n % 4], g = .46 * loud * (n === 3 ? .55 : 1), late = rnd(0, .07), pitch = [f * .94, f, f * 1.035, f * 1.05, f * 1.02, f * .93, f * .84], air = {rough: .22, air: .14, wob: .012, det: 9 * (n - 1)}; this.voice(o, {at: late, len: min(.5, len * .22), f: [f * .94, f], loud: [.3, 1, 0], form: this.VOWELS.m, gain: g, ...air}); this.voice(o, {at: late + min(.34, len * .15), len: len * .72, f: pitch.slice(0, 6), loud: [0, 1, 1, .9, .35, 0], form: this.VOWELS.a, gain: g, ...air}); this.voice(o, {at: late + len * .46, len: len * .54, f: pitch.slice(2), loud: [0, .7, 1, .7, 0], form: this.VOWELS.o, gain: g * 1.1, ...air}); });
  },
  /** The first of them, far off. */
  birds() { if (!this.c) return; for (let n = 0; n < 5; n++) { const o = this.from(this.w.x + rnd(-16, 16), this.w.v + rnd(-18, -8), .8), f = rnd(2700, 4300), kind = random() < .5; for (let i = 0, at = rnd(0, 3.6); i < 3 + 4 * random(); i++) { this.tone(o, f * (kind ? 1.25 : .9), f * (kind ? .92 : 1.2), .09, .16, {at, soft: .012}); at += kind ? .15 : .21; } } },
  /** All the air at once. */
  wake() { if (!this.c) return; const o = this.from(undefined, undefined, .3); this.rush(o, 380, 2600, 1.25, .34, {q: .8, soft: 1.0}); this.tone(o, 52, 74, 1.2, .30, {soft: 1.0}); },
  /** A door pulled to, quietly: the latch. */
  latch(x, v) { if (!this.c) return; const o = this.from(x, v, .35); this.tone(o, 150, 70, .14, .34, {at: .24, soft: .002}); this.rush(o, 1900, 900, .05, .24, {q: 3, at: .25, soft: .002}); this.rush(o, 3000, 2200, .03, .20, {q: 6, at: .33, soft: .001}); },
  crash(x, v) { if (!this.c) return; const o = this.from(x, v, 1); this.slam(x, v); for (let i = 0; i < 12; i++) this.rush(o, 1200 + 3000 * random(), 600, .06, .3 * random() + .08, {q: 2, at: .04 + .7 * random() ** 2, soft: .001}); },
  tick(d) { if (!this.c) return; this.tone(this.c.destination, 1500, 1500, .03, .02 + .04 * cl(1 - d / 12), {type: 'square', cut: 4200, soft: .002}); },
  wasted() { if (!this.c) return; const o = this.from(undefined, undefined, .5); this.tone(o, 82, 30, 3.6, .34, {at: .95, soft: .03}); this.tone(o, 55, 41, 4, .20, {type: 'triangle', at: .95, soft: .03}); this.rush(o, 260, 60, 2.8, .18, {q: .7, at: .95}); },
};
