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
  pee: {
    bladder: 0, waterDrinks: 0, urgencySaid: false, desperateSaid: false, faint: 0,
    handsDirty: false, tapFailed: false, didntWashSaid: false, didntFlushSaid: false, inRoom: false,
    active: null, flushWait: null, spots: [], stainFadeT: 0, dropT: 0, sound: null, dirtyIdx: 0, noFlushIdx: 0,
    shake: 0, shakeDropT: 0, fullFails: 0, peeStreak: 0, dryFails: 0,
  },
  EMPTY_BLADDER_LINES: [
    'Nothing left in the tank, bro.',
    'You literally just emptied me, please not now.',
    'Hey man, are you trying to test how I faint?',
    'Completely dry. Give it a rest.',
  ],
  FULL_4TH_WALL: [
    'Are you dumb? My bladder is fucking full.',
    'Hello? Anyone playing this? Take me to the toilet.',
    'Bro, are you actually trying to make me pee my pants?',
    'Stop clicking water, man. Toilet. Right there.',
    'Seriously? Look at the door right behind you.',
  ],
  fullBladderLine() {
    const n = ++this.pee.fullFails;
    if (n === 1) return 'I need to pee.';
    if (n === 2) return 'I really need to pee.';
    if (n === 3) return 'Stop. Washroom first.';
    return this.FULL_4TH_WALL[(n - 4) % this.FULL_4TH_WALL.length];
  },
  fx: new Map(), ghostFlushDone: false,
  NO_FLUSH_LINES: [
    'Didn’t flush. Nice.',
    'Next guy’s problem, I guess.',
    'Forgot to flush. Whatever.',
  ],
  fxOf(o) {
    const k = o?.id ?? `${o?.f},${o?.x?.toFixed?.(2)},${o?.v?.toFixed?.(2)}`;
    let st = this.fx.get(k);
    if (!st) this.fx.set(k, st = {lid: 0, lidTarget: 0, press: 0, rinse: 0, cool: 0, armed: false, armedT: 0, blinkT: 0, dirty: false});
    return st;
  },
  lidAngle(o) { return (this.fxOf(o).lid || 0) * 1.48; },
  flushAnim(o) { return this.fxOf(o).press || 0; },
  lidSound(open) {
    const c = (typeof Haunt !== 'undefined' && Haunt.on && typeof Night !== 'undefined' && Night.c) ? Night.c
      : (typeof Voice !== 'undefined' && Voice.on && !(typeof App !== 'undefined' && App.quietly) && Voice.ctx?.state === 'running') ? Voice.ctx : null;
    if (!c) return;
    const t0 = c.currentTime, osc = c.createOscillator(), g = c.createGain();
    osc.type = 'triangle'; osc.frequency.setValueAtTime(open ? 210 : 160, t0); osc.frequency.exponentialRampToValueAtTime(open ? 320 : 88, t0 + .07);
    g.gain.setValueAtTime(.055, t0); g.gain.exponentialRampToValueAtTime(.0008, t0 + .09);
    osc.connect(g).connect(c.destination); osc.start(t0); osc.stop(t0 + .10);
  },
  toggleLid(o) {
    const st = this.fxOf(o);
    st.lidTarget = st.lidTarget > .5 ? 0 : 1;
    this.lidSound(st.lidTarget > .5);
  },
  DIRTY_HANDS_LINES: [
    'What a weirdo… who doesn’t wash hands after doing their stuff.',
    'Okay, definitely didn’t just walk out without washing hands.',
    'Yaar, I should’ve washed my hands. Whatever.',
    'Nobody saw, right? Still pretty gross though.',
    'Wash hands next time, bhai. Seriously.',
  ],
  peeColor() {
    const wd = this.pee.waterDrinks;
    this.pee.peeStreak = 0; this.pee.dryFails = 0;
    if (wd >= 3) return {col: [.92, .91, .68], tier: 0}; // transparent pale yellowish
    if (wd >= 1) return {col: [.90, .78, .20], tier: 1}; // yellow
    return {col: [.62, .30, .07], tier: 2}; // dark orange / light brown (not red)
  },
  resetPee() {
    this.stopPeeSound();
    const p = this.pee;
    p.bladder = 0; p.waterDrinks = 0; p.urgencySaid = false; p.desperateSaid = false; p.faint = 0;
    p.handsDirty = false; p.tapFailed = false; p.didntWashSaid = false; p.didntFlushSaid = false; p.inRoom = false;
    p.active = null; p.flushWait = null; p.spots = []; p.stainFadeT = 0; p.dropT = 0; p.shake = 0; p.shakeDropT = 0; p.fullFails = 0; p.peeStreak = 0; p.dryFails = 0;
    this.fx.clear(); this.ghostFlushDone = false;
    const el = typeof document !== 'undefined' ? document.getElementById('pee-vignette') : null;
    if (el) el.style.opacity = '0';
  },
  onDrink(drink) {
    if (typeof Haunt !== 'undefined' && Haunt.on) return;
    if (drink !== 'water') return;
    const p = this.pee;
    p.waterDrinks++;
    p.bladder = min(100, p.bladder + 10);
    if (p.bladder >= 95 && !p.desperateSaid) {
      p.desperateSaid = true;
      p.urgencySaid = true;
      if (typeof Folk !== 'undefined' && !Folk.with && !Folk.now) {
        Folk.say(['Me', 'Please… to the washroom!!']);
      }
    } else if (p.bladder >= 75 && !p.urgencySaid) {
      p.urgencySaid = true;
      if (typeof Folk !== 'undefined' && !Folk.with && !Folk.now) {
        Folk.say(['Me', random() < .5 ? 'I need to go pee.' : 'Ugh, need the washroom badly.']);
      }
    }
  },
  peeCam() {
    const f = this.pee.faint || 0;
    if (f <= .01 || (typeof Haunt !== 'undefined' && Haunt.on)) return {pitch: 0, yaw: 0, fov: 0};
    if (typeof Haunt !== 'undefined' && Haunt.calm) return {pitch: 0, yaw: 0, fov: -3 * f};
    const t = this.t;
    const vib = (sin(t * 41) + .6 * sin(t * 67)) * .0045 * f;
    const sway = sin(t * 1.9) * .036 * f;
    const droop = (.045 + .030 * sin(t * 1.4)) * f;
    return {pitch: droop + vib, yaw: sway + vib * .8, fov: -5.5 * f + sin(t * 2.1) * 1.4 * f};
  },
  inWashroom(w) {
    if (!w) return false;
    if (w.x > -20.0 && w.x < -11.9 && w.v > 14.9 && w.v < 20.4) return true;
    if (w.f === 2 && w.x > 13.5 && w.v < 3.5) return true;
    return false;
  },
  startPeeSound() {
    if (this.pee.sound) return;
    const c = (typeof Voice !== 'undefined' && Voice.on && !(typeof App !== 'undefined' && App.quietly) && Voice.ctx?.state === 'running') ? Voice.ctx : null;
    if (!c) return;
    const n = max(1, floor(c.sampleRate * .9)), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = random() * 2 - 1;
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = b; s.loop = true; f.type = 'bandpass'; f.frequency.value = 1850; f.Q.value = 1.5;
    g.gain.setValueAtTime(0, c.currentTime); g.gain.linearRampToValueAtTime(.042, c.currentTime + .18);
    s.connect(f).connect(g).connect(c.destination); s.start();
    this.pee.sound = {s, g, c};
  },
  stopPeeSound() {
    const q = this.pee.sound; this.pee.sound = null;
    if (!q) return;
    try { q.g.gain.setTargetAtTime(0, q.c.currentTime, .08); setTimeout(() => { try { q.s.stop(); } catch {} }, 250); } catch {}
  },
  flushSound(o, auto = false, isNight = false) {
    if (isNight && o && typeof Trap !== 'undefined' && Trap.hear) Trap.hear(o.x, o.v, o.f || 0);
    const c = (isNight && typeof Night !== 'undefined' && Night.c) ? Night.c
      : (typeof Voice !== 'undefined' && Voice.on && !(typeof App !== 'undefined' && App.quietly) && Voice.ctx?.state === 'running') ? Voice.ctx : null;
    if (!c) return;
    const t0 = c.currentTime;
    if (auto) {
      const oc = c.createOscillator(), og = c.createGain();
      oc.type = 'square'; oc.frequency.setValueAtTime(1420, t0); og.gain.setValueAtTime(.022, t0); og.gain.exponentialRampToValueAtTime(.0008, t0 + .055);
      oc.connect(og).connect(c.destination); oc.start(t0); oc.stop(t0 + .065);
    } else {
      const oc = c.createOscillator(), og = c.createGain();
      oc.type = 'triangle'; oc.frequency.setValueAtTime(340, t0); oc.frequency.exponentialRampToValueAtTime(125, t0 + .06);
      og.gain.setValueAtTime(.05, t0); og.gain.exponentialRampToValueAtTime(.0008, t0 + .08);
      oc.connect(og).connect(c.destination); oc.start(t0); oc.stop(t0 + .09);
    }
    const len = auto ? 1.25 : 1.55, n = max(1, floor(c.sampleRate * len)), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (random() * 2 - 1) * sin((i / n) * PI);
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = b; f.type = 'bandpass'; f.Q.value = auto ? 1.05 : .85;
    const off = auto ? .07 : .03;
    f.frequency.setValueAtTime(auto ? 760 : 580, t0 + off); f.frequency.exponentialRampToValueAtTime(160, t0 + off + len);
    g.gain.setValueAtTime(auto ? .085 : .105, t0 + off); g.gain.exponentialRampToValueAtTime(.0008, t0 + off + len + .1);
    s.connect(f).connect(g).connect(c.destination); s.start(t0 + off);
  },
  triggerFlush(o, auto = false, isNight = false) {
    if (!o) return;
    const st = this.fxOf(o), wasDirty = st.dirty;
    if (st.cool > 0) return;
    st.press = 1; st.rinse = 1.5; st.cool = 4.2; st.dirty = false;
    if (this.pee.flushWait?.o === o) this.pee.flushWait = null;
    this.flushSound(o, auto, isNight);
    // Clear pee spots inside this fixture's bowl; floor puddles outside stay until they dry.
    const [bx, bv] = local(o, 0, o.m === 'urinal' ? .16 : .10);
    const baseY = (Own.ys?.[o.f] ?? 0) + (o.f === 0 ? .45 : 0);
    this.pee.spots = this.pee.spots.filter(sp => !(sp.f === o.f && sp.y > baseY + .10 && hypot(sp.x - bx, sp.v - bv) < .38));
    if (!auto && !isNight && o.f < 2 && wasDirty && random() < .25) {
      if (typeof Sprint !== 'undefined') { Sprint.shirtStain = 1; Sprint.shirtStainDrink = 'pee'; }
      this.pee.stainFadeT = 90;
      if (typeof Folk !== 'undefined' && !Folk.with && !Folk.now) Folk.say(['Me', random() < .5 ? 'Oh shit.' : 'Ugh, great.']);
    }
  },
  beginPee(o, w) {
    if (!o || !w || this.pee.active || this.on) return;
    if (this.pee.peeStreak >= 2 || (this.pee.peeStreak >= 1 && this.pee.bladder < 18)) {
      const msg = this.EMPTY_BLADDER_LINES[this.pee.dryFails++ % this.EMPTY_BLADDER_LINES.length];
      if (typeof Haunt !== 'undefined' && Haunt.on && typeof Trap !== 'undefined') Trap.say(msg);
      else if (typeof Folk !== 'undefined' && !Folk.with && !Folk.now) Folk.say(['Me', msg]);
      return;
    }
    const P = Own.place, st = this.fxOf(o), stand = local(o, 0, o.m === 'urinal' ? .70 : .74);
    const bowl = local(o, 0, o.m === 'urinal' ? .14 : .10);
    const y0 = P?.ground ? P.ground(o.x, o.v, (Own.ys?.[o.f] ?? 0) + .5) : w.y;
    const h = atan2(bowl[0] - stand[0], bowl[1] - stand[1]);
    const {col, tier} = this.peeColor();
    w.x = stand[0]; w.v = stand[1]; w.h = h; w.path = null; w.turnTo = undefined;
    let onLid = false, openWait = 0;
    if (o.m === 'toilet' && st.lid < .5) {
      if (this.pee.bladder >= 90) {
        onLid = true;
        if (typeof Folk !== 'undefined' && !Folk.with && !Folk.now) Folk.say(['Me', random() < .5 ? 'Oh shit.' : 'Shit, shit, shit.']);
      } else {
        st.lidTarget = 1;
        this.lidSound(true);
        openWait = .38;
      }
    }
    this.pee.active = {
      o, kind: o.m, f: o.f, x: stand[0], v: stand[1], y: y0, h,
      tx: bowl[0], tv: bowl[1], ty: y0 + (o.m === 'urinal' ? .88 : onLid ? .438 : .24),
      t: 0, dur: 2.8 + (this.pee.bladder / 100) * 1.4, col, tier, onLid, openWait,
      hitX: bowl[0], hitY: y0 + (o.m === 'urinal' ? .88 : onLid ? .438 : .24), hitV: bowl[1],
      hitWall: o.m === 'urinal', hitYaw: (o.r || 0) * RAD, hitLat: 0,
    };
    this.pee.flushWait = null;
    this.pee.dropT = 0;
    if (openWait <= 0) this.startPeeSound();
  },
  flush(fw = this.pee.flushWait) {
    if (!fw) return;
    this.triggerFlush(fw.o, !!fw.auto, typeof Haunt !== 'undefined' && Haunt.on);
  },
  offerPee(w, try_) {
    if (!Own.on || !Own.L || !w || Haunt.on || this.on || this.pee.active || Trap.hide || Desk.on || Folk.with) return;
    const pitch = .13 + (w.tilt ?? 0);
    for (const o of Own.L.objects) {
      if (o.f !== w.f || (o.m !== 'urinal' && o.m !== 'toilet')) continue;
      const baseY = (Own.ys?.[o.f] ?? 0) + (o.f === 0 ? .45 : 0), st = this.fxOf(o);
      const [bx, bv] = local(o, 0, o.m === 'urinal' ? .12 : .10);
      // Immediately after peeing on a manual fixture, prioritize Flush unambiguously.
      if (st.dirty && !o.o?.posh && st.cool <= 0) {
        try_(bx, bv, baseY, 1.9, {p: [bx, baseY + (o.m === 'urinal' ? 1.46 : .76), bv], text: 'Flush', do: () => this.triggerFlush(o, false, false)});
        continue;
      }
      if (o.m === 'urinal') {
        if (!o.o?.posh && pitch < .36 && st.cool <= 0) {
          try_(o.x, o.v, baseY, 1.9, {p: [o.x, baseY + 1.46, o.v], text: 'Flush', do: () => this.triggerFlush(o, false, false)});
        } else {
          try_(bx, bv, w.y, 1.85, {p: [bx, baseY + .92, bv], text: 'Pee', do: () => this.beginPee(o, w)});
        }
      } else {
        try_(bx, bv, w.y, 1.85, {p: [bx, baseY + .45, bv], text: 'Pee', do: () => this.beginPee(o, w)});
        if (!o.o?.posh && st.cool <= 0) {
          const [lx, lv] = local(o, .22, -.21);
          try_(lx, lv, baseY, 1.9, {p: [lx, baseY + .72, lv], text: 'Flush', do: () => this.triggerFlush(o, false, false)});
        }
        const [ex, ev] = local(o, -.18, .22);
        try_(ex, ev, baseY, 1.75, {p: [ex, baseY + .46, ev], text: st.lidTarget > .5 ? 'Close lid' : 'Open lid', do: () => this.toggleLid(o)});
      }
    }
  },
  tickFixtures(dt, w) {
    if (!Own.on || !Own.L || !w) return;
    const isNight = typeof Haunt !== 'undefined' && Haunt.on;
    for (const o of Own.L.objects) {
      if (o.m !== 'urinal' && o.m !== 'toilet') continue;
      const st = this.fx.get(o.id);
      if (st) {
        st.lid += (st.lidTarget - st.lid) * min(1, dt * 10);
        if (st.press > 0) st.press = max(0, st.press - dt * 3.2);
        if (st.rinse > 0) st.rinse = max(0, st.rinse - dt);
        if (st.cool > 0) st.cool = max(0, st.cool - dt);
        if (st.blinkT > 0) {
          st.blinkT = max(0, st.blinkT - dt);
          if (st.blinkT === 0 && st.cool <= 0) this.triggerFlush(o, true, isNight);
        }
      }
      if (!o.o?.posh || o.f !== w.f) continue;
      const fSt = this.fxOf(o), dx = w.x - o.x, dv = w.v - o.v, r = (o.r || 0) * RAD, cs = cos(r), sn = sin(r);
      const lx = dx * cs - dv * sn, lv = dx * sn + dv * cs;
      if (lv > .15 && lv < .95 && abs(lx) < .38) { fSt.armed = true; fSt.armedT += dt; }
      else if (fSt.armed) {
        const had = fSt.armedT > .25;
        fSt.armed = false; fSt.armedT = 0;
        if (had && fSt.cool <= 0 && fSt.blinkT <= 0) fSt.blinkT = .38;
      }
      if (isNight && o.f === 2 && o.m === 'urinal' && !this.ghostFlushDone && !fSt.armed && fSt.cool <= 0 && fSt.blinkT <= 0) {
        const d = hypot(dx, dv);
        if (d > 1.8 && d < 6.0 && abs(o.v - 16.35) < .4) { this.ghostFlushDone = true; fSt.blinkT = .42; }
      }
    }
  },
  tickPee(dt, w) {
    const p = this.pee;
    // Subtle-to-strong dark brown-amber urgency vignette + fainting feel at extreme urgency
    const targetFaint = !Haunt.on && !p.active && p.bladder >= 90 ? cl((p.bladder - 90) / 10, 0, 1) : 0;
    p.faint += (targetFaint - (p.faint || 0)) * min(1, dt * 4);
    const vig = typeof document !== 'undefined' ? document.getElementById('pee-vignette') : null;
    if (vig) {
      if (Haunt.on || p.bladder < 50) vig.style.opacity = '0';
      else {
        const b = p.bladder;
        const base = b < 75 ? ((b - 50) / 25) * .34 : b < 90 ? .34 + ((b - 75) / 15) * .38 : .72 + ((b - 90) / 10) * .22;
        const pulse = Haunt.calm ? 1 : (.90 + .10 * sin(this.t * (b >= 90 ? 3.8 : 2.2)));
        const faintDim = Haunt.calm ? 0 : p.faint * max(0, sin(this.t * 1.6)) * .16;
        vig.style.opacity = cl(base * pulse + faintDim, 0, .98).toFixed(3);
      }
    }
    // Slowly fade yellowish pee stain later if the broken tap couldn't wash it off
    if (p.stainFadeT > 0 && typeof Sprint !== 'undefined' && Sprint.shirtStain > 0 && Sprint.shirtStainDrink === 'pee') {
      p.stainFadeT = max(0, p.stainFadeT - dt);
      if (p.stainFadeT <= 25) Sprint.shirtStain = cl(p.stainFadeT / 25, 0, 1);
      if (p.stainFadeT === 0) Sprint.shirtStain = 0;
    }
    // Dry out dynamic spits/puddles oldest-first (no saving!)
    if (p.spots.length) {
      for (let i = 0; i < p.spots.length; i++) p.spots[i].life -= dt;
      while (p.spots.length && p.spots[0].life <= 0) p.spots.shift();
    }
    // Track leaving washroom without washing hands or flushing manual toilet/urinal
    const inside = this.inWashroom(w);
    if (p.inRoom && !inside && !this.on && !Haunt.on) {
      if (p.handsDirty && !p.tapFailed && !p.didntWashSaid) {
        p.didntWashSaid = true;
        if (typeof Folk !== 'undefined' && !Folk.with && !Folk.now) Folk.say(['Me', this.DIRTY_HANDS_LINES[p.dirtyIdx++ % this.DIRTY_HANDS_LINES.length]]);
      } else if (p.flushWait && !p.flushWait.auto && !p.didntFlushSaid && this.fxOf(p.flushWait.o).dirty) {
        p.didntFlushSaid = true;
        if (typeof Folk !== 'undefined' && !Folk.with && !Folk.now) Folk.say(['Me', this.NO_FLUSH_LINES[p.noFlushIdx++ % this.NO_FLUSH_LINES.length]]);
      }
    }
    p.inRoom = inside;
    // High-pressure shaking hand while holding any filled cup/mug
    const holdingDrink = !Haunt.on && typeof Bag !== 'undefined' && Bag.held === 'coffee' && (Bag.coffeeMeta?.fill ?? 0) > .05;
    if (holdingDrink && p.bladder >= 88) {
      p.shake = cl((p.bladder - 88) / 12, 0, 1);
      if (p.bladder >= 92 && (p.shakeDropT += dt) >= 2.1) {
        p.shakeDropT = 0; p.shake = 0;
        if (typeof Coffee !== 'undefined') Coffee.dropFromShake?.(w);
      }
    } else { p.shake = 0; p.shakeDropT = 0; }
    // Clear flushWait once player leaves that fixture area (actual f=2 auto-flush uses proximity IR sensor in tickFixtures)
    if (p.flushWait && (!w || w.f !== p.flushWait.f || hypot(w.x - p.flushWait.x, w.v - p.flushWait.v) > 5.0)) {
      p.flushWait = null;
    }
    const a = p.active;
    if (!a) return;
    if (Haunt.on || Haunt.frozen || Desk.on || Trap.hide || !w || w.f !== a.f) {
      this.stopPeeSound(); p.active = null; return;
    }
    if (a.openWait > 0) {
      a.openWait -= dt;
      if (a.openWait <= 0) this.startPeeSound();
      return;
    }
    // Stand in one place with gentle slight WASD wiggle & free mouse criss-crossing aim
    const dx = w.x - a.x, dv = w.v - a.v, dd = hypot(dx, dv);
    if (dd > .14) { w.x = a.x + dx / dd * .14; w.v = a.v + dv / dd * .14; }
    w.h = a.h + cl(ang(w.h - a.h), -.65, .65);
    a.t += dt;
    p.bladder = max(0, p.bladder - (100 / a.dur) * dt);
    // Compute live hit point from mouse heading + downward camera pitch (positive eyeTilt looks DOWN)
    const yawOff = ang(w.h - a.h), pitch = cl(.13 + (w.tilt ?? 0), -.6, 1.28);
    if (a.onLid) {
      const lat = -cl(Math.tan(yawOff) * .56, -.12, .12);
      const dv = cl(.10 + (.92 - cl(pitch, .55, 1.20)) * .28, -.02, .22);
      a.hitWall = false; a.hitYaw = (a.o.r || 0) * RAD; a.hitLat = lat;
      [a.hitX, a.hitV] = local(a.o, lat, dv); a.hitY = a.y + .438;
    } else if (a.kind === 'urinal') {
      if (abs(yawOff) <= .26 && pitch < 1.16) {
        const rayY = cl(a.y + 1.62 - Math.tan(cl(pitch, .55, 1.16)) * .64, a.y + .676, a.y + 1.18);
        const lat = -cl(Math.tan(yawOff) * .60, -.115, .115);
        a.hitLat = lat; a.hitYaw = (a.o.r || 0) * RAD;
        if (rayY >= a.y + .72) {
          a.hitWall = true;
          [a.hitX, a.hitV] = local(a.o, lat, .069); a.hitY = rayY;
        } else {
          a.hitWall = false;
          [a.hitX, a.hitV] = local(a.o, lat, .15); a.hitY = a.y + .676;
        }
      } else {
        a.hitWall = false; a.hitYaw = (a.o.r || 0) * RAD;
        a.hitX = w.x + sin(w.h) * .56; a.hitV = w.v + cos(w.h) * .56; a.hitY = a.y + .008;
      }
    } else {
      if (abs(yawOff) <= .28 && pitch < 1.22) {
        const lat = -cl(Math.tan(yawOff) * .64, -.12, .12);
        const dv = cl(.10 + (.92 - cl(pitch, .55, 1.22)) * .32, -.02, .22);
        a.hitWall = false; a.hitYaw = (a.o.r || 0) * RAD; a.hitLat = lat;
        [a.hitX, a.hitV] = local(a.o, lat, dv); a.hitY = a.y + .232;
      } else {
        a.hitWall = false; a.hitYaw = (a.o.r || 0) * RAD;
        a.hitX = w.x + sin(w.h) * .62; a.hitV = w.v + cos(w.h) * .62; a.hitY = a.y + .008;
      }
    }
    // Dynamic drying spits/puddles where the stream lands (closed-lid accident spills over the lid AND onto the floor)
    if ((p.dropT -= dt) <= 0) {
      p.dropT = .14;
      if (a.hitWall) {
        const [sx, sv] = local(a.o, cl(a.hitLat + (random() - .5) * .038, -.115, .115), .069);
        p.spots.push({
          f: a.f, x: sx, v: sv, y: cl(a.hitY + (random() - .5) * .038, a.y + .72, a.y + 1.18),
          r: .024 + random() * .018, col: a.col, life: 22, wall: true, yaw: a.hitYaw,
        });
      } else {
        p.spots.push({
          f: a.f, x: a.hitX + (random() - .5) * .045, v: a.hitV + (random() - .5) * .045,
          y: a.hitY, r: (a.onLid ? .042 : .028) + random() * .022, col: a.col, life: 22, wall: false, yaw: a.hitYaw || 0,
        });
      }
      if (a.onLid) {
        const ang_ = random() * PI * 2, rad_ = .26 + random() * .16;
        p.spots.push({f: a.f, x: a.tx + cos(ang_) * rad_, v: a.tv + sin(ang_) * rad_, y: a.y + .008, r: .034 + random() * .026, col: a.col, life: 28, wall: false, yaw: 0});
      }
      while (p.spots.length > 34) p.spots.shift();
    }
    if (a.t >= a.dur) {
      this.stopPeeSound();
      this.fxOf(a.o).dirty = true;
      p.active = null;
      p.bladder = 0; p.peeStreak = (p.peeStreak || 0) + 1; p.urgencySaid = false; p.desperateSaid = false; p.faint = 0; p.shake = 0; p.shakeDropT = 0; p.fullFails = 0;
      p.handsDirty = true; p.tapFailed = false; p.didntWashSaid = false; p.didntFlushSaid = false;
      p.flushWait = {o: a.o, kind: a.kind, f: a.f, x: a.x, v: a.v, y: a.y, t: 0, auto: !!a.o?.o?.posh};
    }
  },
  xavlon: {rolled: false, present: false, firstDone: false, awayT: 0, stallIdx: 0, x: -14.2, v: 19.85, y: 1.24, pumped: 0, lineIdx: 0, anomalyDone: false, nightSeenAbsent: false, turnedAway: false},
  XAVLON_LINES: ['Handwash. On top of the commode. Sure.', 'Still half full. Nobody asks why it’s here.', 'Fresh citrus. Definitely not supposed to live here.'],
  gentsToilets0() {
    if (!Own.L) return [];
    return Own.L.objects.filter(o => o.m === 'toilet' && o.f === 0 && o.v > 18.8 && o.x > -16.5 && o.x < -12.0).sort((a, b) => a.x - b.x);
  },
  placeXavlon(idx) {
    const list = this.gentsToilets0();
    const o = list[idx] || list[0];
    if (!o) return false;
    const [cx, cv] = local(o, .08, -.24);
    const baseY = footOf(Own.L, o, Own.ys);
    this.xavlon.stallIdx = idx % max(1, list.length);
    this.xavlon.x = cx; this.xavlon.v = cv; this.xavlon.y = baseY + .79;
    return true;
  },
  rollXavlon() {
    const list = this.gentsToilets0();
    const x = this.xavlon;
    x.rolled = true; x.pumped = 0; x.anomalyDone = false; x.nightSeenAbsent = false; x.turnedAway = false;
    if (!list.length) { x.present = false; return; }
    x.present = true;
    if (!x.firstDone && !(typeof Haunt !== 'undefined' && Haunt.on)) {
      x.firstDone = true;
      this.placeXavlon(list.length - 1);
      return;
    }
    this.placeXavlon(floor(random() * list.length));
  },
  pressXavlon() {
    const x = this.xavlon;
    x.pumped = 1;
    const night = typeof Haunt !== 'undefined' && Haunt.on;
    const c = (night && Night.c) ? Night.c : (typeof Voice !== 'undefined' && Voice.on && !App.quietly && Voice.ctx?.state === 'running' ? Voice.ctx : null);
    if (c) {
      const t0 = c.currentTime, o = c.createOscillator(), g = c.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(220, t0); o.frequency.exponentialRampToValueAtTime(420, t0 + .09);
      g.gain.setValueAtTime(.05, t0); g.gain.exponentialRampToValueAtTime(.0008, t0 + .12);
      o.connect(g).connect(c.destination); o.start(t0); o.stop(t0 + .13);
    }
    const line = this.XAVLON_LINES[x.lineIdx++ % this.XAVLON_LINES.length];
    if (night) { if (typeof Trap !== 'undefined' && !Trap.lines.length && Trap.line <= 0) Trap.say(line); }
    else if (typeof Folk !== 'undefined' && !Folk.with && !Folk.now) Folk.say(['Me', line]);
  },
  clear() { this.water(false); this.resetPee(); this.on = null; this.dirty = this.done = this.met = this.dry = this.saw = this.owed = this.tell = this.lost = false; this.told = 0; this.t = this.wait = 0; this.show = 0; this.xavlon.rolled = false; this.fx.clear(); this.ghostFlushDone = false; this.body(); },
  body() { document.body.classList.toggle('stained', this.dirty && Trap.on); document.body.classList.toggle('washing', !!this.on); },
  /** Every wash basin/tap anywhere that one can stand at, with mirror info when a mirror hangs over it. */
  basins() {
    if (this.of === Own.L) return this.taps; this.of = Own.L; const L = Own.L, P = Own.place, all = []; for (const o of L.objects) if (/^basins?$/.test(o.m)) {
      const m = L.objects.filter(q => q.m === 'mirror' && q.f === o.f && hypot(q.x - o.x, q.v - o.v) < .85)[0] || null, s = scaleOf(o), y = P.ys[o.f] + upAt(L, o.f, ...local(o, 0, .8));
      const findStand = lx => {
        for (const ox of [0, .12, -.12, .24, -.24]) for (let z = .55; z <= 1.2; z += .05) { const c = local(o, lx + ox, z); if (!P.hit(...c, .30, y)) return c; }
        return local(o, 0, .75 * s[2]);
      };
      const stand = findStand(0), xs = o.m === 'basin' ? [0] : [0, -.7 * s[0], .7 * s[0]];
      const taps = xs.map(lx => { const sp = lx ? findStand(lx) : stand, tp = local(o, lx, (o.m === 'basin' ? -.02 : -.06) * s[2]), bv = local(o, lx, (o.m === 'basin' ? .02 : .03) * s[2]); return {lx, x: sp[0], v: sp[1], h: atan2(tp[0] - sp[0], tp[1] - sp[1]), tap: tp, bowl: [...bv, .142 * s[0], .142 * s[2] * (o.m === 'basin' ? .8 : 1), o.r * RAD]}; });
      const info = {o, f: o.f, y, x: stand[0], v: stand[1], h: atan2(o.x - stand[0], o.v - stand[1]), tap: taps[0].tap, bowl: taps[0].bowl, taps, hasMirror: !!m, room: Own.roomAt?.({x: stand[0], v: stand[1], f: o.f}) || null};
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
    if (this.on || this.blocked(Haunt.her, w)) return null;
    if (!this.dirty) {
      const hurt = typeof Sprint !== 'undefined' && Sprint.bleed > .05;
      const stained = typeof Sprint !== 'undefined' && Sprint.shirtStain > .05;
      if (!hurt && !stained) return null;
      let best = null, bestD = 99;
      for (const q of this.basins()) {
        if (q.f !== w.f || abs(q.y - w.y) > 1.0) continue;
        for (const t of q.taps) {
          const d = hypot(t.tap[0] - w.x, t.tap[1] - w.v);
          if (d < bestD && at(t.tap[0], t.tap[1], 1.85, 1.05) && (d < .95 || Haunt.sees(w, {x: t.x, v: t.v}))) { bestD = d; best = {q, t}; }
        }
      }
      if (!best) return null;
      const {q, t} = best;
      const label = hurt && stained ? 'Wash face & shirt' : stained ? 'Wash shirt' : 'Wash face';
      return {p: [t.tap[0], q.y + 1.0, t.tap[1]], text: label, do: () => this.beginFaceNight(q, t, hurt, stained)};
    }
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
  beginFaceNight(q, t = q.taps[0], bleeding = true, stained = false) {
    if (this.on) return;
    const w = Haunt.w || App.you;
    Trap.lean = Trap.grip = null;
    this.on = {q, t: 0, nod: 0, ghost: null, over: true, day: true, nightFace: true, bleeding: !!bleeding, stained: !!stained, x: t.x, v: t.v, h: t.h, tap: t.tap, bowl: t.bowl};
    if (w) Object.assign(w, {path: null, turnTo: undefined});
    if (typeof Voice === 'undefined' || (Voice.on && !App.quietly)) {
      this.squeak(q, t.tap);
      this.water(true, t.tap);
    }
    this.body();
  },
  /** Daytime hand/face/shirt wash offer at any washroom basin. */
  offerDay(w) {
    if (Haunt.on || this.on || Haunt.frozen || Trap.hide || Desk.on || Folk.with || !Own.on || !w) return null;
    if (typeof Endings !== 'undefined' && Endings.on) return null;
    const hurt = typeof Sprint !== 'undefined' && (Sprint.bleed > .05 || Sprint.noSprintT > 0);
    const stained = typeof Sprint !== 'undefined' && Sprint.shirtStain > .05;
    let best = null, bestD = 99;
    for (const q of this.basins()) {
      if (q.f !== w.f || abs(q.y - w.y) > 1.0) continue;
      for (const t of q.taps) {
        const d = hypot(t.tap[0] - w.x, t.tap[1] - w.v);
        if (d < 1.85 && d < bestD && abs(ang(atan2(t.tap[0] - w.x, t.tap[1] - w.v) - w.h)) < 1.25) { bestD = d; best = {q, t}; }
      }
    }
    if (!best) return null;
    const {q, t} = best;
    const label = hurt && stained ? 'Wash face & shirt' : stained ? 'Wash shirt' : hurt ? 'Wash face' : 'Wash hands';
    return {p: [t.tap[0], q.y + 1.0, t.tap[1]], text: label, do: () => this.beginDay(q, t, hurt, stained)};
  },
  beginDay(q, t = q.taps[0], bleeding = false, stained = false) {
    if (this.on) return;
    const w = Haunt.w || App.you;
    if (typeof Night !== 'undefined' && Night.ears && w) Night.ears(w);
    // Ground (f=0) & 1st floor (f=1): ~30% chance tap doesn't work; top floor (f=2) always works!
    if (q.f < 2 && !bleeding && random() < .30) {
      this.pee.tapFailed = true;
      if (typeof Voice === 'undefined' || (Voice.on && !App.quietly)) this.squeak(q, t.tap);
      if (typeof Folk !== 'undefined' && !Folk.with && !Folk.now) {
        Folk.say(['Me', 'Ugh, the tap stopped again. Anyways, let’s just go.']);
      }
      if (stained && typeof Sprint !== 'undefined' && Sprint.shirtStainDrink === 'pee') this.pee.stainFadeT = 90;
      return;
    }
    this.pee.handsDirty = false; this.pee.tapFailed = false; this.pee.didntWashSaid = false;
    this.on = {q, t: 0, nod: 0, ghost: null, over: true, day: true, bleeding: !!bleeding, stained: !!stained, x: t.x, v: t.v, h: t.h, tap: t.tap, bowl: t.bowl};
    if (w) Object.assign(w, {path: null, turnTo: undefined});
    if (typeof Voice === 'undefined' || (Voice.on && !App.quietly)) {
      this.squeak(q, t.tap);
      this.water(true, t.tap);
    }
    this.body();
  },
  tickDay(dt, w) {
    this.t += dt;
    this.tickPee(dt, w);
    this.tickFixtures(dt, w);
    if (this.xavlon.pumped > 0) this.xavlon.pumped = max(0, this.xavlon.pumped - dt * 2.8);
    if (Own.on && w) {
      const inGents = w.f === 0 && w.x > -16.4 && w.x < -12.0 && w.v > 14.8 && w.v < 20.1;
      if (!inGents) this.xavlon.awayT += dt;
      else if (this.xavlon.rolled && this.xavlon.awayT > 25) { this.xavlon.awayT = 0; this.rollXavlon(); }
      else if (inGents) this.xavlon.awayT = 0;
    }
    const s = this.on;
    if (!s || !s.day) return;
    const q = s.q, calm = Haunt.calm;
    if (Haunt.on || Haunt.frozen || Trap.hide || Desk.on || w.f !== q.f || (s.t > 1.2 && hypot(w.x - s.x, w.v - s.v) > .48)) {
      this.stop(); return;
    }
    if (s.t < .95) {
      const k = 1 - Math.exp(-dt * 8);
      w.x += (s.x - w.x) * k; w.v += (s.v - w.v) * k;
      w.h += ang(s.h - w.h) * (1 - Math.exp(-dt * 7));
      w.path = null;
    }
    s.t += dt;
    // 0.0-1.2s: look straight in mirror (see nosebleed first); 1.2-3.4s: nod down & rinse; 3.4-4.8s: look back up clean
    const down = calm ? 0 : .52 * sm((s.t - 1.2) / .6) * (1 - sm((s.t - 3.3) / .6));
    s.nod += (down * (this.looks(w, s) ? 1 : 0) - s.nod) * min(1, dt * 8);
    if (s.t >= 4.8) {
      const tap = s.tap, bleeding = s.bleeding, stained = s.stained;
      this.stop();
      if (typeof Voice === 'undefined' || (Voice.on && !App.quietly)) this.squeak(q, tap);
      this.pee.handsDirty = false; this.pee.tapFailed = false; this.pee.didntWashSaid = false;
      if (bleeding && typeof Sprint !== 'undefined') Sprint.washFace(true);
      if (stained && typeof Sprint !== 'undefined') { Sprint.washShirt(true); this.pee.stainFadeT = 0; }
    }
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
    this.t += dt; this.tickFixtures(dt, w); if (this.xavlon.pumped > .35) this.xavlon.pumped = max(.35, this.xavlon.pumped - dt * 2.8); else if (!this.xavlon.anomalyDone && this.xavlon.pumped > 0) this.xavlon.pumped = max(0, this.xavlon.pumped - dt * 2.8);
    // Night-time Xavlon anomaly in Ground Floor Gents: if seen absent, quietly appears behind player once they turn back
    if (Haunt.on && Own.on && w && w.f === 0 && w.x > -16.4 && w.x < -12.0 && w.v > 14.8 && w.v < 20.1) {
      if (!this.xavlon.rolled) this.rollXavlon();
      const x = this.xavlon;
      if (!x.anomalyDone) {
        if (cos(w.h) > .35) x.nightSeenAbsent = true;
        if (x.nightSeenAbsent && (cos(w.h) < -.25 || this.facing(w))) x.turnedAway = true;
        if (x.nightSeenAbsent && x.turnedAway && cos(w.h) > .45) {
          x.anomalyDone = true;
          const list = this.gentsToilets0();
          if (list.length > 1 && random() < .45) {
            this.placeXavlon((x.stallIdx + 1) % list.length);
            x.present = true; x.pumped = .35;
          }
        }
      }
    }
    if (this.dirty && (Glass.dead || !Trap.on)) { this.dirty = false; this.body(); } this.think(dt, w); const s = this.on; if (!s) return; const q = s.q, calm = Haunt.calm, was = s.t, at = T => s.t >= T && was < T;
    if (s.nightFace) {
      if (Haunt.frozen || Trap.hide || w.f !== q.f || this.blocked(Haunt.her, w) || (s.t > 1.2 && hypot(w.x - s.x, w.v - s.v) > .48)) { this.stop(); return; }
      if (s.t < .95) {
        const k = 1 - Math.exp(-dt * 8);
        w.x += (s.x - w.x) * k; w.v += (s.v - w.v) * k;
        w.h += ang(s.h - w.h) * (1 - Math.exp(-dt * 7));
        w.path = null;
      }
      Haunt.grace = max(Haunt.grace, 2);
      s.t += dt;
      const down = calm ? 0 : .52 * sm((s.t - 1.2) / .6) * (1 - sm((s.t - 3.3) / .6));
      s.nod += (down * (this.looks(w, s) ? 1 : 0) - s.nod) * min(1, dt * 8);
      if (s.t >= 4.8) {
        const tap = s.tap, bleeding = s.bleeding, stained = s.stained;
        this.stop();
        if (typeof Voice === 'undefined' || (Voice.on && !App.quietly)) this.squeak(q, tap);
        if (bleeding && typeof Sprint !== 'undefined') Sprint.washFace(false);
        if (stained && typeof Sprint !== 'undefined') Sprint.washShirt(false);
      }
      return;
    }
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
  /** The nearest mirror visible to the player — always active as soon as they enter the washroom (day & night). */
  facing(w) {
    if (Haunt.frozen || Trap.hide || !Own.on || (typeof Endings !== 'undefined' && Endings.on)) return null;
    const maxD = LIGHT ? 8.5 : 12, wr = Own.roomAt?.(w) || null;
    let best = null, bestD = maxD + 1;
    for (const q of this.basins()) {
      if (!q.hasMirror || q.f !== w.f) continue;
      if ((w.x - q.m[0]) * q.n[0] + (w.v - q.m[1]) * q.n[1] <= .18) continue;
      const d = hypot(w.x - q.m[0], w.v - q.m[1]);
      if (d >= maxD || d >= bestD) continue;
      const toM = atan2(q.m[0] - w.x, q.m[1] - w.v);
      if (abs(ang(toM - w.h)) >= 1.50) continue;
      const qr = q.room || (q.room = Own.roomAt?.({x: q.x, v: q.v, f: q.f}) || null);
      const sameRoom = !!(wr && qr === wr);
      if (!sameRoom && room(w.x, w.v, toM, min(maxD, d + .5)) <= d - .65) continue;
      bestD = d; best = q;
    }
    return best;
  },
  /** The room as it looks from behind the glass, before the picture itself is drawn. [cam]: their eyes, over the floor they stand on. */
  look(w, cam) {
    const q = this.near = this.facing(w), s = Own.scene; if (!q || !s) { this.fresh = false; return; } const gl = s.gl; if (this.fresh === q && LIGHT && (this.skip = !this.skip)) return; let W = LIGHT ? 180 : this.W, H = round(W * (q.hi - q.lo) / q.w); if (gl.canvas.width < W || gl.canvas.height < H) return;
    const [a, b] = q.n, D = (cam.x - q.m[0]) * a + (cam.v - q.m[1]) * b; if (D < .12) return; const ex = cam.x - 2 * D * a, ev = cam.v - 2 * D * b, yaw = atan2(a, b), ey = cam.y + w.y, r = [cos(yaw), -sin(yaw)], side = (q.m[0] - ex) * r[0] + (q.m[1] - ev) * r[1], l = side - q.w / 2, e = side + q.w / 2, lo = q.lo - ey, hi = q.hi - ey, t = 2 * D / (hi - lo), eye = Renderer.camera(ex, cam.y, ev, yaw, 0, 2 * Math.atan(1 / t), q.w / (q.hi - q.lo), -(e + l) / (e - l), -(hi + lo) / (hi - lo), D + .03, 60);
    eye.look = s.sunAt.slice(); const keep = s.ink, H_ = Haunt, beam = H_.beam, from = H_.beamAt, k = 2 * (beam[0] * a - beam[2] * b), z = 2 * ((from[0] - q.m[0]) * a + (-from[2] - q.m[1]) * b); H_.beam = [beam[0] - k * a, beam[1], beam[2] + k * b]; H_.beamAt = [from[0] - z * a, from[1], from[2] + z * b]; s.ink = null; this.inside = true;
    try { s.draw(eye, W, H, {people: r_ => this.others(r_, w, q), hide: Haunt.on ? Haunt.person : Folk.hide, codes: false, mist: .004, lift: w.y}); } finally { s.ink = keep; H_.beam = beam; H_.beamAt = from; this.inside = false; }
    if (this.gl !== gl) this.make(s); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.tex); if (this.size !== W * 1e4 + H) { this.size = W * 1e4 + H; gl.copyTexImage2D(gl.TEXTURE_2D, 0, gl.RGB, 0, 0, W, H, 0); } else gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, W, H); gl.bindTexture(gl.TEXTURE_2D, null); this.fresh = q;
  },
  /** Who is in it: they themselves, whoever really is there, and once somebody who isn't. */
  others(r, w, q) {
    r.rise = 0; const s = this.on, wash = s && s.q === q && (!s.day || s.t > 1.0 && s.t < 3.5) ? k => [[k * .07, 1.02, .34], [k * .25, 1.10, .06]] : null;
    Photos.figure(r, w.x, w.y, w.v, Photos.YOU_LOOK, {h: w.h, dark: s?.dark > 0, arms: wash || this.holds(w)});
    // Visible nosebleed trickle in the mirror reflection — stays until rinsed under running water
    const bv = typeof Sprint !== 'undefined' ? (s?.day && s.bleeding ? Sprint.bleed * (1 - sm((s.t - 1.8) / 1.5)) : Sprint.bleed) : 0;
    if (bv > .05) {
      const sn = sin(w.h), cs = cos(w.h), t = 1, at = (a, b, f) => [w.x + a * cs + f * sn, w.y + b * t, w.v - a * sn + f * cs];
      const red = [.54, .055, .065], dk = [.36, .035, .042];
      r.orb(...at(.004, 1.648, .112), .010, .009, dk, .008, w.h);
      r.bar(at(.004, 1.646, .111), at(.010, mix(1.646, 1.590, cl(bv, .25, 1)), .106), .0055, red, .0038);
      if (bv > .65) r.bar(at(-.008, 1.646, .110), at(-.011, mix(1.646, 1.610, cl(bv, .3, 1)), .106), .0042, dk, .0030);
    }
    // Visible coffee/tea/water shirt stain on the chest in the mirror — fades smoothly while rinsing
    const sv = typeof Sprint !== 'undefined' ? (s?.day && s.stained ? Sprint.shirtStain * (1 - sm((s.t - 1.8) / 1.5)) : Sprint.shirtStain) : 0;
    if (sv > .05) {
      const dr = typeof Sprint !== 'undefined' ? Sprint.shirtStainDrink : 'coffee';
      const sCol = dr === 'pee' ? [.84, .74, .22] : dr === 'water' ? [.56, .37, .07] : dr === 'tea' ? [.38, .22, .08] : [.22, .11, .05];
      const sEdge = dr === 'pee' ? [.92, .84, .34] : dr === 'water' ? [.64, .44, .10] : dr === 'tea' ? [.48, .29, .11] : [.32, .17, .08];
      const sn = sin(w.h), cs = cos(w.h), at = (a, b, f) => [w.x + a * cs + f * sn, w.y + b, w.v - a * sn + f * cs];
      const k = cl(sv, .2, 1);
      r.orb(...at(.020, 1.29, .122), .078 * k, .062 * k, sCol, .016, w.h);
      r.orb(...at(-.042, 1.24, .121), .050 * k, .042 * k, sEdge, .015, w.h);
      r.orb(...at(.056, 1.21, .120), .028 * k, .036 * k, sCol, .014, w.h);
      r.bar(at(.015, 1.24, .121), at(.022, 1.15, .119), .010 * k, sCol, .005 * k);
      r.bar(at(-.030, 1.20, .120), at(-.032, 1.14, .118), .007 * k, sEdge, .004 * k);
    }
    if (!wash) this.held(r, w); const g = Haunt.her; if (Haunt.on && g && g.state !== 'behind') { r.rise = g.y ?? 0; Her.draw(r); }
    const n = s?.ghost; if (n) { r.rise = w.y; Her.ghost(r, {kind: 4, x: n.x, v: n.v, h: n.h, size: 1, tall: n.near ? 1.08 : 1}, 1); } r.rise = w.y;
  },
  /** Their hands as they hold them: the cane in the left one, the phone in the right one, up when it's up, hanging down once it's put away. */
  holds(w) { const up = this.up = (this.up ?? 0) + ((document.body.classList.contains('raised') ? 1 : 0) - (this.up ?? 0)) * .16, air = Haunt.calm ? 0 : .016 * (Trap.chest || 0), b = .006 * sin(this.t * 1.3) + air; this.cane_ = [-.30, 1.03 + b, .27]; this.phone_ = [mix(.185, .075, up), mix(1.20, 1.36, up) + b, mix(.31, .35, up)]; return k => k < 0 ? [this.cane_, [-.31, 1.13 + b * .6, -.02]] : w.phone ? [this.phone_, [mix(.30, .27, up), mix(1.10, 1.14, up) + b * .6, .03]] : [[.27, .82, .02], [.27, 1.10, -.03]]; },
  /** The things themselves. [r.rise] is the floor they stand on; heights from there. */
  held(r, w) {
    const sn = sin(w.h), cs = cos(w.h), t = .95 + .10 * .5, at = (a, b, f) => [w.x + a * cs + f * sn, w.y + b * t, w.v - a * sn + f * cs], [a, b, f] = this.cane_, side = .20 * sin((w.gait || 0) * PI / 1.44), tip = [a + side, .03, 1.02], m = k => at(...[a, b, f].map((q, i) => mix(q, tip[i], k)));
    if (w.cane) { r.bar(m(-.13), m(.055), .0170, [.07, .07, .09], .0140); r.bar(m(.055), m(.075), .0140, [.45, .47, .50]); r.bar(m(.075), m(.80), .0125, [.96, .97, .95]); r.bar(m(.80), m(1), .0115, [.86, .24, .16]); for (let i = 0; i < 4; i++) { const k = -.045 + i * .030, p = m(k); r.orb(p[0] + .012 * sn, p[1], p[2] + .012 * cs, .030, .0125, SKIN_, .021, w.h); } }
    if (!w.phone) return; const [x, y, z] = this.phone_, o = z - .028; r.cube(...at(x, y - .062, o), .078, .160, .010, w.h, [.055, .058, .075]); r.cube(...at(x + .020, y + .060, o + .006), .028, .028, .004, w.h, [.12, .125, .15]); // its back, the camera, and the light if it's on
    r.orb(...at(x + .028, y + .076, o + .010), .0055, .0055, [.02, .02, .03], .003, w.h); r.orb(...at(x + .013, y + .076, o + .010), .0085, .0085, Haunt.on && Trap.lamp && !Glass.dead ? [30, 28, 22] : [.30, .29, .25], .003, w.h); for (let i = 0; i < 4; i++) r.bar(at(x + .030, y - .040 + i * .021, o + .014), at(x - .043, y - .034 + i * .021, o + .007), .0098, SKIN_);
  },
  make(r) {
    const gl = this.gl = r.gl; this.p = r.program(`#version 300 es
layout(location=0) in vec2 q; uniform mat4 vp; uniform vec3 at, side; uniform vec2 size; out vec2 U; out vec3 P;
void main(){ U = q; P = at + side * (q.x - .5) * size.x + vec3(0., q.y * size.y, 0.); gl_Position = vp * vec4(P, 1.); }`, `#version 300 es
precision highp float; in vec2 U; in vec3 P; layout(location=0) out vec4 O; uniform sampler2D pic; uniform float t, clean;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + 1.), f.x), f.y); }
void main(){ vec2 e = min(U, 1. - U) * vec2(.72, 1.); float edge = smoothstep(.0, .10, min(e.x, e.y) + .05 * n(U * 9.)), spot = smoothstep(.62, .82, n(U * vec2(34., 46.) + 4.)) * (1. - smoothstep(.02, .13, min(e.x, e.y))); // old glass: blind at its edges; f=2 executive glass: crystal-clear
  vec2 V = U + mix(.0016, .0002, clean) * vec2(n(U * 6.) - .5, n(U * 6. + 9.) - .5), z = vec2(1., .75) * mix(.0078 + .0070 * n(U * vec2(5., 7.) + 2.), .0016, clean); vec3 c = texture(pic, V).rgb * .10;
  for (int i = 0; i < 18; i++) { float a = float(i) * 2.39996, l = sqrt((float(i) + .5) / 18.); c += texture(pic, clamp(V + z * l * vec2(cos(a), sin(a)), .002, .998)).rgb * .05; }
  c = c * mix(vec3(.86, .95, .93) * 1.12, vec3(.97, .98, 1.0) * 1.04, clean) + mix(.006, .002, clean);
  float grime = max(1. - edge, spot * .6) * (1. - clean); c = mix(c, c * .35 + vec3(.012, .014, .013), grime); O = vec4(c, 1.); }`);
    this.vao = gl.createVertexArray(); gl.bindVertexArray(this.vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null);
    this.tex = gl.createTexture(); this.size = 0; gl.bindTexture(gl.TEXTURE_2D, this.tex); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  },
  /** Interactive stall door open/close offer for all floors (f = 0, 1, 2). */
  toggleStall(st) {
    if (!st || st.forcedClosed || st.torn) return;
    st.open = !st.open;
    const c = (typeof Haunt !== 'undefined' && Haunt.on && Night.c) ? Night.c : (typeof Voice !== 'undefined' && Voice.on && !App.quietly && Voice.ctx?.state === 'running' ? Voice.ctx : null);
    if (c) {
      const o = c.createOscillator(), g = c.createGain(), t0 = c.currentTime;
      o.type = 'triangle'; o.frequency.setValueAtTime(st.open ? 290 : 190, t0); o.frequency.exponentialRampToValueAtTime(st.open ? 420 : 110, t0 + .08);
      g.gain.setValueAtTime(.05, t0); g.gain.exponentialRampToValueAtTime(.0008, t0 + .09);
      o.connect(g).connect(c.destination); o.start(t0); o.stop(t0 + .10);
    }
  },
  offerStall(w, try_) {
    if (!Own.place?.stalls || this.on || Trap.hide) return;
    for (const st of Own.place.stalls) {
      if (st.f !== w.f || st.forcedClosed || st.torn) continue;
      const [dx, dv] = local(st.o, 0, .73 * st.s[2]);
      try_(dx, dv, st.y, 1.85, {p: [dx, st.y + 1.12, dv], text: st.open ? 'Close stall' : 'Open stall', do: () => this.toggleStall(st)});
    }
    if (w.f === 0 && this.xavlon.present) {
      try_(this.xavlon.x, this.xavlon.v, w.y, 1.65, {p: [this.xavlon.x, this.xavlon.y + .14, this.xavlon.v], text: 'Press pump', do: () => this.pressXavlon()});
    }
  },
  nightStallOffer(w, at) {
    if (!Own.place?.stalls || this.on || Trap.hide) return null;
    if (w.f === 0 && this.xavlon.present && at(this.xavlon.x, this.xavlon.v, 1.65, .9)) {
      return {p: [this.xavlon.x, this.xavlon.y + .14, this.xavlon.v], text: 'Press pump', do: () => this.pressXavlon()};
    }
    for (const o of Own.L?.objects || []) {
      if (o.f !== w.f || o.m !== 'urinal' || o.o?.posh) continue;
      const st = this.fxOf(o);
      if (st.cool <= 0 && at(o.x, o.v, 1.9, .95)) return {p: [o.x, w.y + 1.15, o.v], text: 'Flush', do: () => this.triggerFlush(o, false, true)};
    }
    for (const st of Own.place.stalls) {
      if (st.f !== w.f || st.forcedClosed || st.torn) continue;
      const [dx, dv] = local(st.o, 0, .73 * st.s[2]);
      if (at(dx, dv, 1.85, .95)) return {p: [dx, st.y + 1.12, dv], text: st.open ? 'Close stall' : 'Open stall', do: () => this.toggleStall(st)};
    }
    return null;
  },
  drawXavlon(r, w) {
    if (!Own.on || !w || w.f !== 0) return;
    if (!this.xavlon.rolled) this.rollXavlon();
    const x = this.xavlon;
    if (!x.present || hypot(x.x - w.x, x.v - w.v) > 10) return;
    const dip = .018 * x.pumped;
    r.rise = 0;
    // Low-poly cel-shaded white bottle, rounded shoulder, orange ribbed collar & curved pump nozzle
    r.cube(x.x, x.y, x.v, .118, .155, .062, 0, [.95, .95, .94]);
    r.orb(x.x, x.y + .155, x.v, .060, .032, [.95, .95, .94], .034, 0);
    r.bar([x.x, x.y + .178, x.v], [x.x, x.y + .216, x.v], .023, [.92, .36, .10], .022);
    r.bar([x.x, x.y + .216, x.v], [x.x, x.y + .246 - dip, x.v], .014, [.92, .36, .10], .013);
    r.bar([x.x, x.y + .246 - dip, x.v], [x.x, x.y + .246 - dip, x.v - .054], .010, [.96, .40, .12], .007);
    // Crisp cyan/orange cross decal labeled "Xavlon" (no real brand trademark)
    if (r.quad && r.gl && r.lit?.u && typeof Bag !== 'undefined' && Bag.decalTex) {
      const gl = r.gl, {u} = r.lit;
      const tex = Bag.decalTex('xavlonLabel', gl, (g, cw, ch) => {
        g.clearRect(0, 0, cw, ch);
        g.fillStyle = '#00a4e0';
        g.fillRect(16, 16, cw - 32, ch - 32);
        g.fillStyle = '#38b55d';
        g.beginPath(); g.arc(46, ch * .52, 58, 0, PI * 2); g.fill();
        g.fillStyle = '#00a4e0';
        g.beginPath(); g.arc(68, ch * .52, 48, 0, PI * 2); g.fill();
        g.fillStyle = '#ffffff';
        g.fillRect(cw * .38, ch * .18, cw * .24, ch * .52);
        g.fillRect(cw * .20, ch * .34, cw * .60, ch * .20);
        g.fillStyle = '#ef5b1b';
        g.fillRect(cw * .40, ch * .20, cw * .20, ch * .48);
        g.fillRect(cw * .22, ch * .36, cw * .56, ch * .16);
        g.fillStyle = '#ffffff'; g.textAlign = 'center';
        g.font = '800 38px Hind,sans-serif';
        g.fillText('Xavlon', cw / 2, ch * .49);
        g.font = '700 20px Hind,sans-serif';
        g.fillText('HANDWASH', cw / 2, ch * .82);
      });
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.uniformMatrix4fv(u.model, false, matrixOf(x.x, x.y + .078, x.v - .032, PI, 0, 0, [.092, .112, 1]));
      gl.uniform3f(u.stretch, 1, 1, 1); gl.uniform4f(u.paint, 0, 0, 0, 0);
      gl.bindVertexArray(r.quad.vao); gl.drawArrays(gl.TRIANGLES, 0, r.quad.n);
      gl.bindTexture(gl.TEXTURE_2D, r.sheet);
    }
  },
  /** Midnight wet bare footprints leading inward inside dirty washroom stalls (f = 0, 1). */
  drawPee(r, w) {
    if (!Own.on || !w || Haunt.on) return;
    r.rise = 0;
    // Drying dynamic spits/puddles (fade smoothly out, never saved)
    for (const sp of this.pee.spots) {
      if (sp.f !== w.f || hypot(sp.x - w.x, sp.v - w.v) > 12) continue;
      const k = cl(sp.life / 6, 0, 1);
      if (sp.wall) r.orb(sp.x, sp.y, sp.v, sp.r * .74 * k, sp.r * 1.35 * k, sp.col, .0035, sp.yaw || 0);
      else r.orb(sp.x, sp.y + .004, sp.v, sp.r * k, .0025, sp.col, sp.r * .86 * k, sp.yaw || 0);
    }
    const a = this.pee.active;
    if (!a || a.f !== w.f || a.openWait > 0) return;
    // Parabolic 3D stream starting slightly forward at waist height arcing cleanly into the hollow cavity
    const start = [w.x + sin(w.h) * .06, a.y + .92, w.v + cos(w.h) * .06];
    const end = [a.hitX, a.hitY, a.hitV];
    const arc = a.kind === 'urinal' ? .07 : .10;
    const rad = a.tier === 0 ? .0076 : a.tier === 1 ? .0090 : .0102;
    let prev = start;
    for (let i = 1; i <= 8; i++) {
      const u = i / 8;
      const wob = Haunt.calm ? 0 : sin(this.t * 34 + i * 1.9) * .0035 * u;
      const cur = [mix(start[0], end[0], u) + wob, mix(start[1], end[1], u) + sin(u * PI) * arc, mix(start[2], end[2], u) - wob];
      r.bar(prev, cur, rad * (1 - u * .24), a.col, rad * (1 - u * .28));
      prev = cur;
    }
    if (a.hitWall) r.orb(end[0], end[1], end[2], .022, .034, a.col, .004, a.hitYaw || 0);
    else r.orb(end[0], end[1] + .005, end[2], .028, .007, a.col, .028, 0);
  },
  drawWetPrints(r, w) {
    if (!Own.on || !Haunt.on || !w || (w.f !== 0 && w.f !== 1)) return;
    if (hypot(w.x + 15.0, w.v - 18.2) > 9.5) return;
    const baseY = (Own.place ? Own.place.ground(-14.2, 19.0, Own.ys[w.f] + .6) : Own.ys[w.f]) + .009;
    const dark = [.10, .12, .12];
    r.rise = 0;
    const stalls = w.f === 0 ? [[-14.2, 18.25], [-15.65, 18.25]] : [[-12.75, 18.25], [-17.95, 16.70]];
    for (const [sx, sv] of stalls) {
      for (let i = 0; i < 4; i++) {
        const side = i % 2 ? .085 : -.085, pv = sv + i * .26;
        // Heel + sole + faint toes, pointing strictly INWARD (+v) toward back wall
        r.orb(sx + side, baseY, pv, .026, .0025, dark, .034, 0);
        r.orb(sx + side, baseY, pv + .075, .032, .0025, dark, .048, 0);
      }
    }
  },
  drawFixtures(r, w) {
    if (!Own.on || !Own.L || !w) return;
    r.rise = 0;
    const calm = typeof Haunt !== 'undefined' && Haunt.calm;
    for (const o of Own.L.objects) {
      if (o.f !== w.f || (o.m !== 'urinal' && o.m !== 'toilet') || hypot(o.x - w.x, o.v - w.v) > 9) continue;
      const st = this.fx.get(o.id);
      if (!st && !o.o?.posh) continue;
      const baseY = (Own.ys?.[o.f] ?? 0) + (o.f === 0 ? .45 : 0);
      if (o.o?.posh) {
        const [lx, lv] = local(o, 0, o.m === 'urinal' ? .035 : -.305);
        const ly = baseY + (o.m === 'urinal' ? 1.466 : 1.08);
        const col = st?.blinkT > 0 ? ((sin(this.t * 36) > 0 || calm) ? [1.0, .15, .10] : [.25, .04, .04])
          : st?.rinse > 0 ? [.22, .92, .46]
          : st?.armed ? [.82, .12, .10] : [.18, .05, .05];
        r.orb(lx, ly, lv, .009, .006, col, .006, 0);
      }
      if (st?.rinse > 0) {
        const k = sm(min(1, st.rinse / .45));
        if (o.m === 'toilet') {
          const [bx, bv] = local(o, 0, .10);
          r.orb(bx, baseY + .232, bv, .092 * k, .005, [.76, .91, .98], .108 * k, (o.r || 0) * RAD);
          if (!calm) for (let i = 0; i < 4; i++) {
            const a = this.t * 14 + i * PI / 2;
            r.orb(bx + cos(a) * .055, baseY + .242, bv + sin(a) * .065, .016 * k, .006, [.94, .98, 1.0], .016 * k, 0);
          }
        } else {
          const [ux, uv] = local(o, 0, .11), [dx, dv] = local(o, 0, .16);
          for (const s of [-.06, 0, .06]) {
            const [sx, sv] = local(o, s, .082 + (calm ? 0 : sin(this.t * 28 + s * 20) * .005));
            r.bar([sx, baseY + 1.16, sv], [sx, baseY + .69, sv], .009 * k, [.78, .92, .99]);
          }
          r.orb(dx, baseY + .678, dv, .055 * k, .006, [.82, .94, 1.0], .055 * k, 0);
          void ux; void uv;
        }
      }
    }
  },
  draw(r) {
    if (this.inside) return; const wNow = (typeof Haunt !== 'undefined' && Haunt.w) || (typeof App !== 'undefined' && App.you); if (wNow) { this.drawXavlon(r, wNow); this.drawWetPrints(r, wNow); this.drawFixtures(r, wNow); this.drawPee(r, wNow); } const q = this.fresh, gl = r.gl, cam = r.cam; if (q && this.gl === gl && cam) { const {u} = this.p, old = gl.getParameter(gl.TEXTURE_BINDING_2D); gl.useProgram(this.p.p); gl.uniformMatrix4fv(u.vp, false, cam.vp); gl.uniform3f(u.at, q.m[0], q.lo, -q.m[1]); const yaw = atan2(...q.n); gl.uniform3f(u.side, cos(yaw), 0, sin(yaw)); gl.uniform2f(u.size, q.w, q.hi - q.lo); gl.uniform1i(u.pic, 0); if (u.clean) gl.uniform1f(u.clean, q.f === 2 ? 1 : 0); gl.bindTexture(gl.TEXTURE_2D, this.tex); const ink = r.ink?.ok && r.ink; if (ink) ink.shapes(false); gl.bindVertexArray(this.vao); gl.drawArrays(gl.TRIANGLES, 0, 6); if (ink) ink.shapes(true); gl.bindTexture(gl.TEXTURE_2D, old); gl.useProgram(r.lit.p); gl.bindVertexArray(null); }
    const s = this.on; if (!s) return; if (Trap.has && !s.day && !s.over) { const [kx, kv] = local(s.q.o, .215 * scaleOf(s.q.o)[0], .13); Trap.gold(r, {x: kx, v: kv, y: s.q.y + .868, h: s.h + .6}); } r.rise = 0; const p = s.tap || s.q.tap, y = s.q.y, k = sm((s.t - (s.day ? .35 : .2)) / .45), clean = s.day ? ((s.bleeding || s.stained) ? sm((s.t - 1.4) / 2.2) : 1) : sm((s.t - 1.5) / 8), col = s.day ? (s.stained && !s.bleeding ? [mix(.46, .62, clean), mix(.36, .72, clean), mix(.28, .78, clean)] : [mix(.52, .62, clean), mix(.38, .72, clean), mix(.40, .78, clean)]) : [mix(.20, .62, clean), mix(.035, .70, clean), mix(.030, .72, clean)]; if (k < .05) return; const j = i => .0022 * sin(this.t * 31 + i * 2.1); let was = [p[0], y + .955, p[1]]; for (let i = 1; i <= 4; i++) { const n = [p[0] + j(i), y + mix(.955, .842, i / 4), p[1] + j(i + 3)]; r.bar(was, n, .0075 * k, [.70, .78, .80]); was = n; } // the water, and what it takes along
    const [bx, bv, b1, b2, turn] = s.bowl || s.q.bowl; r.orb(bx, y + .838, bv, b1 * k, .0045, col, b2 * k, turn); for (let i = 0; i < 6; i++) { const a = i * 2.4 + this.t * 5, l = .015 + .045 * ((this.t * 1.7 + i * .37) % 1); r.orb(p[0] + l * cos(a), y + .846, p[1] + l * sin(a), .006, .004, col.map(c => min(1, c * 1.25 + .05))); }
  },
};
