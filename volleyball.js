'use strict';
// Playable 3v3 Arcade Volleyball on the north grass court (-33.5, 14.5).
// Reuses SportDive, look.js bullet-time shader, #badm-power / #badm-focus / #badm-qte,
// and the shared Keyboard/Mouse, Controller (pad.js), and Touch (touch.js) sport controls.
const Volleyball = {
  CX: -33.5, CV: 14.5,
  COURT: {x0: -40.2, x1: -26.8, v0: 10.2, v1: 18.8},
  NET_Y: 2.28, NET_SAG: .10, NET_HALF: 4.45,
  WAIT_SPOT: [-26.5, 12.2],
  G: 9.8, DRAG: .08,
  play: null, queued: false, queueT: 0, queueBy: null, readyStepIn: false,
  lookUp: 0, lastPick: {},

  netYAt(v) {
    const t = cl((v - this.CV) / this.NET_HALF, -1, 1);
    return this.NET_Y - this.NET_SAG * (1 - t * t);
  },

  pick(arr) { return arr?.length ? arr[floor(random() * arr.length)] : ''; },
  pickFresh(key, arr) {
    if (!arr?.length) return '';
    if (arr.length === 1) return arr[0];
    const prev = this.lastPick[key];
    const opts = arr.filter(x => x !== prev);
    const ch = opts[floor(random() * opts.length)];
    this.lastPick[key] = ch;
    return ch;
  },

  // ---- WebAudio (silent when Q / Voice.on is off) ----
  soundOk(x, v, maxD = 32) {
    if (typeof Night === 'undefined' || !Night.c || typeof Voice === 'undefined' || !Voice.on) return false;
    if (typeof Folk !== 'undefined' && Folk.w && hypot(x - Folk.w.x, v - Folk.w.v) > maxD) return false;
    return true;
  },
  soundBump(x, v, vol = .16) {
    if (!this.soundOk(x, v)) return;
    const o = Night.from(x, v, vol);
    Night.tone(o, 165, 68, .085, .28, {type: 'triangle', soft: .003});
    Night.rush(o, 920, 320, .05, .10, {q: 1.6, soft: .002});
  },
  soundSet(x, v, vol = .10) {
    if (!this.soundOk(x, v)) return;
    const o = Night.from(x, v, vol);
    Night.tone(o, 290, 145, .045, .16, {type: 'sine', soft: .002});
    Night.rush(o, 1750, 860, .028, .07, {q: 2.0, soft: .002});
  },
  soundSpike(x, v, perfect = false) {
    if (!this.soundOk(x, v)) return;
    const o = Night.from(x, v, perfect ? .28 : .21);
    Night.tone(o, perfect ? 240 : 190, 46, .11, perfect ? .36 : .28, {type: 'triangle', soft: .001});
    Night.rush(o, perfect ? 3200 : 2100, 420, .075, perfect ? .24 : .16, {q: 1.1, soft: .001});
    if (perfect) Night.tone(o, 760, 1180, .14, .16, {type: 'sine', soft: .004, at: .02});
  },
  soundBlock(x, v) {
    if (!this.soundOk(x, v)) return;
    const o = Night.from(x, v, .24);
    Night.tone(o, 150, 52, .12, .32, {type: 'triangle', soft: .001});
    Night.rush(o, 1100, 260, .07, .18, {q: 1.4, soft: .001});
  },
  soundBounce(x, v, strength = 1) {
    if (!this.soundOk(x, v)) return;
    const o = Night.from(x, v, .11 * cl(strength, .2, 1));
    Night.tone(o, 115, 48, .07, .24, {type: 'triangle', soft: .004});
  },
  soundNet(x, v, cord = false) {
    if (!this.soundOk(x, v)) return;
    const o = Night.from(x, v, cord ? .11 : .14);
    Night.tone(o, cord ? 310 : 165, cord ? 190 : 76, cord ? .06 : .14, .18, {type: 'triangle', soft: .002});
    Night.rush(o, 1280, 520, cord ? .04 : .10, .11, {q: 1.8, soft: .002});
  },
  soundFocus(on) {
    if (!this.soundOk(Folk.w?.x ?? this.CX, Folk.w?.v ?? this.CV, 40)) return;
    const o = Night.from(Folk.w?.x ?? this.CX, Folk.w?.v ?? this.CV, on ? .18 : .11);
    Night.tone(o, on ? 260 : 180, on ? 96 : 300, on ? .32 : .20, on ? .24 : .14, {type: 'sine', soft: .02});
  },

  // ---- Shared hooks called by folk.js / main.js / look.js / pad.js / touch.js ----
  isBusyWith(p) {
    if (!p || !this.play) return false;
    return this.play.npcs.includes(p) || this.play.watchers.includes(p);
  },

  slowFx() {
    const pl = this.play;
    if (!pl) return [0, 0];
    const calm = typeof Haunt !== 'undefined' && Haunt.calm;
    return [pl.slowFxVal * (calm ? .45 : 1), pl.perfFxVal * (calm ? .40 : 1)];
  },

  camLift(calm = false) {
    const pl = this.play;
    if (!pl || pl.jumpLift <= .005) return null;
    const k = pl.jumpLift;
    return {y: k * (calm ? .36 : 1), nod: -k * .07 * (calm ? .3 : 1), roll: 0};
  },

  how(p) {
    if (!this.play || !p || !this.play.npcs.includes(p)) return null;
    const sw = p.swing || 0, k = p.vPose || '';
    if (k === 'block') return {arms: s => [[.18 * s, 1.85 + .22 * sw, .28], [.22 * s, 1.48, .18]]};
    if (k === 'set') return {arms: s => [[.16 * s, 1.62 + .32 * sw, .28], [.24 * s, 1.32, .16]]};
    if (k === 'spike') return {arms: s => s > 0 ? [[.18, 1.25 + .78 * sw, .32], [.24, 1.40, .14]] : [[-.18, 1.18, .22], [-.25, 1.05, .08]]};
    return {arms: s => [[.14 * s, 1.12 + .42 * sw, .36], [.26 * s, 1.04 + .12 * sw, .10]]};
  },

  joinQueue(p) {
    this.queued = true;
    this.queueT = 9 + random() * 6;
    this.queueBy = p || null;
  },

  gatherAndStart(w, caller, pickup = false) {
    if (typeof Badminton === 'undefined') return false;
    const m = typeof Sky !== 'undefined' ? Sky.shown() : 720;
    if ((!pickup && !Badminton.windowOf(m)) || (typeof Weather !== 'undefined' && (Weather.rain || 0) >= .3) || (typeof Sky !== 'undefined' && Sky.powerOff())) return false;
    if (!Badminton.ready) Badminton.init();
    Badminton.volleyOn = true;
    const vslots = Badminton.volleySlots();
    for (const p of Badminton.vcast) {
      p.off = false; p.leaving = false; p.wp = 0; p.swing = 0; p.jumpY = 0; p.vPose = '';
      if (p.slot >= 0 && vslots[p.slot]) {
        const sl = vslots[p.slot];
        p.hx = sl.x; p.hv = sl.v; p.hh = sl.h; p.side = sl.side;
      } else {
        p.hx = this.WAIT_SPOT[0]; p.hv = this.WAIT_SPOT[1]; p.hh = -1.15; p.side = 0;
      }
      p.x = p.hx; p.v = p.hv; p.h = p.hh; p.y = Own.place.ground(p.x, p.v, .2);
    }
    return this.startMatch(w, caller, pickup);
  },

  startMatch(w, inviter, pickup = false, orig = null) {
    if (!w || !Own.on || Own.L?.base !== 'nielit' || Haunt.on || w.f !== 0) return false;
    if (inviter?.id === 'Pintu' && typeof Folk !== 'undefined' && Folk.pintuBlind?.()) return false;
    const m = typeof Sky !== 'undefined' ? Sky.shown() : 720;
    if (typeof Badminton === 'undefined' || (!pickup && !Badminton.windowOf(m)) || (typeof Weather !== 'undefined' && (Weather.rain || 0) >= .3) || (typeof Sky !== 'undefined' && Sky.powerOff())) return false;
    if (!Badminton.ready) Badminton.init();
    if (Badminton.play) Badminton.endMatch('closed');
    if (this.play) return true;
    if (typeof Bag !== 'undefined' && Bag.has('vball')) Bag.drop('vball');

    Badminton.volleyOn = true;
    const pool = [];
    for (const p of Badminton.vcast) {
      if (p.leaving) continue;
      p.off = false; p.leaving = false; p.wp = 0; p.swing = 0; p.jumpY = 0; p.vPose = ''; p.queue = false;
      pool.push(p);
    }
    // Optional Dipu cameo on the north court (ties into bonfire banter about hitting the tall pole)
    const dipu = Badminton.activeFolkPlayer('Dipu', 'badmDipu');
    const useDipu = dipu && (inviter === dipu || random() < .35);
    const active = [];
    if (inviter && !pool.includes(inviter) && inviter !== dipu) {
      inviter.off = false; inviter.sit = false; inviter.path = null;
      active.push(inviter);
    }
    if (useDipu) active.push(dipu);
    const sorted = pool.filter(p => p !== inviter).sort((a, b) => (a.watch ? 1 : 0) - (b.watch ? 1 : 0));
    if (inviter && pool.includes(inviter) && !active.includes(inviter)) active.push(inviter);
    for (const p of sorted) {
      if (active.length >= 5) break;
      if (!active.includes(p)) active.push(p);
    }
    const mates = active.slice(0, 2);
    const opps = active.slice(2, 5);
    const watchers = pool.filter(p => !active.includes(p));

    // Fixed 3v3 positions: player at east back/mid (-29.2, 14.5), 2 front mates, 3 opponents
    const matePos = [[-31.3, 12.5, -PI / 2], [-31.3, 16.5, -PI / 2]];
    const oppPos = [[-35.7, 12.5, PI / 2], [-37.7, 14.5, PI / 2], [-35.7, 16.5, PI / 2]];
    mates.forEach((p, i) => {
      const [x, v, h] = matePos[i];
      p.side = 1; p.queue = false; p.hx = x; p.hv = v; p.hh = h;
      p.x = x; p.v = v; p.h = h; p.y = Own.place.ground(x, v, .2); p.jumpY = 0; p.swing = 0; p.vPose = '';
    });
    opps.forEach((p, i) => {
      const [x, v, h] = oppPos[i];
      p.side = -1; p.queue = false; p.hx = x; p.hv = v; p.hh = h;
      p.x = x; p.v = v; p.h = h; p.y = Own.place.ground(x, v, .2); p.jumpY = 0; p.swing = 0; p.vPose = '';
    });
    watchers.forEach((q, i) => {
      q.side = 0; q.queue = true;
      q.hx = this.WAIT_SPOT[0] + i * .5; q.hv = this.WAIT_SPOT[1] + i * 1.4;
      q.x = q.hx; q.v = q.hv; q.h = atan2(this.CX - q.x, this.CV - q.v);
      q.y = Own.place.ground(q.x, q.v, .2); q.jumpY = 0; q.swing = 0; q.vPose = '';
    });

    w.x = -29.2; w.v = 14.5; w.h = -PI / 2;
    w.y = Own.place.ground(w.x, w.v, .2);

    this.play = {
      pickup: !!pickup,
      invited: inviter || null,
      invitedOrig: orig || null,
      mates, opps, npcs: [...mates, ...opps], watchers,
      score: [0, 0], pointTo: 7, serverSide: 1,
      ball: {
        x: w.x - .38, y: 1.25, v: w.v, vx: 0, vy: 0, vv: 0,
        state: 'held', holder: 'me', lastHitBy: null, lastSide: 1,
        sideTouches: 0, lastTouchedNpc: null, isSpike: false, isPerfect: false,
        netFault: false, groundT: 0, bounces: 0, picker: null, tossTo: null,
        spin: 0, targetMate: null, trail: [],
      },
      swingT: 0, swingKind: '', swingHit: false,
      trickT: 0, trickKind: 0, offCourtT: 0,
      focusT: 0, focusCd: 0, focusMax: 2.8, focusCdMax: 7.5,
      charging: false, charge: 0, qte: null, hitStop: 0, qteFlash: 0,
      slowFxVal: 0, perfFxVal: 0, jumpLift: 0, jumpT: 0, whiffCd: 0,
      myMisses: 0, tipShown: false, hogStreak: 0, squabbleT: 0,
      rallyHits: 0, serveDelay: 0,
    };
    this.queued = false; this.readyStepIn = false;
    Badminton.vball = null;
    SportDive.reset();
    if (typeof WrongSide !== 'undefined') WrongSide.reset();
    document.body.classList.add('playing-badminton');
    document.body.classList.remove('badminton-focus');
    this.focusHud();
    this.powerHud();
    this.qteHud(null);
    const switched = SportDive.lastLeft?.sport === 'badminton' && (performance.now() - SportDive.lastLeft.at) < 25000;
    if (switched) SportDive.lastLeft = null;
    if (switched && opps[0] && typeof Talk !== 'undefined' && Talk.sportSwitch) {
      Folk.say([opps[0].name, this.pickFresh('swV', Talk.sportSwitch.abandonedBadm)]);
    } else if (opps[0]) {
      Folk.say([opps[0].name, this.pickFresh('vServe', Talk.volleyballPlay.serveCall)]);
    }
    return true;
  },

  handoverOffer(w) {
    const pl = this.play;
    if (!pl || !w || Folk.with) return null;
    if (w.x <= -27.2 && w.v >= 10.6 && w.v <= 18.4) return null;
    let best = null, bestD = 2.6;
    for (const q of pl.watchers) {
      if (q.off || q.leaving) continue;
      const d = hypot(q.x - w.x, q.v - w.v);
      if (d < bestD) { bestD = d; best = q; }
    }
    if (!best) return null;
    return {p: [best.x, best.y + 1.35, best.v], text: 'Sub out of volleyball', do: () => this.handOver(w, best)};
  },

  handOver(w, receiver, quiet = false) {
    const pl = this.play;
    if (!pl) return;
    const [us, them] = pl.score;
    const almostWin = (us >= pl.pointTo - 2 && us > them) || (us >= 4 && us - them >= 2);
    const playingBad = (them - us >= 3) || (pl.myMisses >= 3 && them >= us);
    const closeGame = abs(us - them) <= 1 && (us + them >= 4);
    const reactNpc = receiver || pl.mates[0] || pl.opps[0];
    SportDive.lastLeft = {sport: 'volleyball', at: performance.now()};
    this.endMatch('handover');
    if (!quiet && reactNpc && !Folk.with && !Folk.now) {
      const T = Talk.volleyballPlay;
      const pool = almostWin ? T.handoverWin : playingBad ? T.handoverBad : closeGame ? T.handoverClose : T.handoverEarly;
      Folk.say([reactNpc.name, this.pickFresh('vHo', pool)]);
    }
  },

  endMatch(reason) {
    const pl = this.play;
    if (!pl) return;
    if (reason === 'leave') { this.handOver(Folk.w, null); return; }
    this.play = null;
    SportDive.reset();
    if (typeof WrongSide !== 'undefined') WrongSide.reset();
    document.body.classList.remove('playing-badminton');
    document.body.classList.remove('badminton-focus');
    const fe = document.getElementById('badm-focus');
    if (fe) fe.classList.remove('show', 'active', 'cooling');
    this.powerHud();
    this.qteHud(null);
    const keepForRain = reason === 'rain';
    const vslots = Badminton.volleySlots();
    for (const p of [...pl.npcs, ...pl.watchers]) {
      p.queue = false; p.swing = 0; p.jumpY = 0; p.vPose = '';
      if (p.role === 'student' && p.slot >= 0 && vslots[p.slot]) {
        const sl = vslots[p.slot];
        p.hx = sl.x; p.hv = sl.v; p.hh = sl.h; p.side = sl.side;
      } else if (p.id === 'vs_wait') {
        p.hx = this.WAIT_SPOT[0]; p.hv = this.WAIT_SPOT[1]; p.hh = -1.15; p.side = 0;
      }
      if (p._courtWalk) {
        if (pl.invitedOrig) Object.assign(p, pl.invitedOrig);
        p._courtWalk = false;
      } else if (typeof Folk !== 'undefined' && Folk.all?.includes(p)) {
        p.at = ''; p.path = null; p.legs = null; p.go = 0;
      } else if (pl.pickup && !keepForRain) { p.leaving = true; p.wp = 0; p.pairOff = (random() - .5) * .6; }
    }
    if (keepForRain && typeof Badminton !== 'undefined') { Badminton.startRainShelter?.(); return; }
    if (pl.pickup && typeof Badminton !== 'undefined') {
      Badminton.pickupCleanup = [...(Badminton.pickupCleanup || []), ...pl.npcs.filter(p => p.leaving && !Folk.all?.includes(p))];
    }
  },

  // ---- Shared HUD (reuses #badm-focus, #badm-power, #badm-qte) ----
  focusHud() {
    const el = document.getElementById('badm-focus');
    if (!el) return;
    const pl = this.play;
    if (!pl) { el.classList.remove('show', 'active', 'cooling'); return; }
    if (pl.qte || pl.focusT > 0) {
      el.classList.add('show', 'active'); el.classList.remove('cooling');
      const p = (pl.qte ? cl(1 - pl.qte.t / pl.qte.dur) : cl(pl.focusT / pl.focusMax)).toFixed(3);
      el.style.setProperty('--p', p);
      el.firstElementChild.style.transform = `scaleX(${p})`;
    } else if (pl.focusCd > 0) {
      el.classList.add('show', 'cooling'); el.classList.remove('active');
      const p = cl(1 - pl.focusCd / pl.focusCdMax).toFixed(3);
      el.style.setProperty('--p', p);
      el.firstElementChild.style.transform = `scaleX(${p})`;
    } else {
      el.classList.add('show'); el.classList.remove('active', 'cooling');
      el.style.setProperty('--p', '1');
      el.firstElementChild.style.transform = 'scaleX(1)';
    }
  },
  powerHud() {
    const el = document.getElementById('badm-power');
    if (!el) return;
    const pl = this.play;
    if (!pl || !pl.charging) { el.classList.remove('show', 'high', 'max'); return; }
    el.classList.add('show');
    el.classList.toggle('high', pl.charge >= .58 && pl.charge < .90);
    el.classList.toggle('max', pl.charge >= .90);
    const p = cl(pl.charge).toFixed(3);
    el.style.setProperty('--p', p);
    el.firstElementChild.style.transform = `scaleX(${p})`;
  },
  qteHud(mode, u = 0) {
    const el = document.getElementById('badm-qte');
    if (!el) return;
    if (!mode) { el.hidden = true; el.classList.remove('in-sweet', 'perfect', 'good', 'miss'); return; }
    el.hidden = false;
    if (mode === 'run') {
      el.classList.remove('perfect', 'good', 'miss');
      const r = cl(46 - (46 - 12) * u, 12, 46);
      for (const elR of el.querySelectorAll('.q-ring,.q-ring-ink')) elR.setAttribute('r', r.toFixed(1));
      const inSweet = abs(u - (this.play?.qte?.sweet ?? .62)) <= (this.play?.qte?.perfectTol ?? .10);
      el.classList.toggle('in-sweet', inSweet);
      return;
    }
    el.classList.remove('in-sweet', 'perfect', 'good', 'miss');
    el.classList.add(mode);
  },

  cancelCharge() {
    if (!this.play) return;
    this.play.charging = false; this.play.charge = 0; this.powerHud();
  },

  // ---- Input Handlers ----
  onSpaceDown(w, sprinting = false, side = 0, fwd = 0) {
    const pl = this.play;
    if (!pl) return;
    if (typeof WrongSide !== 'undefined' && WrongSide.active) { WrongSide.clapback(pl, 'volleyball'); return; }
    if (pl.qte) { this.resolveQte(w); return; }
    const ho = this.handoverOffer(w);
    if (ho) { ho.do(); return; }
    const b = pl.ball;
    if (b.state === 'ground' && hypot(b.x - w.x, b.v - w.v) < 2.25) {
      this.pickupBall(w);
      return;
    }
    if (sprinting && hypot(side, fwd) > .15 && b.state === 'flight' && !b.tossTo && !b.netFault && b.lastHitBy !== 'me' && SportDive.cd <= 0 && !SportDive.active) {
      const dist = hypot(b.x - w.x, b.v - w.v);
      if (dist > 2.65 && dist < 4.65 && b.y < 2.15 && this.onDive(w, side, fwd)) return;
    }
    if (pl.whiffCd > 0) return;
    pl.charging = true; pl.charge = 0; this.powerHud();
  },

  onSpaceUp(w) {
    const pl = this.play;
    if (!pl || !pl.charging) return;
    const power = cl(pl.charge, 0, 1);
    pl.charging = false; pl.charge = 0; this.powerHud();
    if (typeof WrongSide !== 'undefined' && WrongSide.active) { WrongSide.clapback(pl, 'volleyball'); return; }
    const b = pl.ball;
    if (b.state === 'held' && b.holder === 'me') {
      pl.swingT = .30; pl.swingKind = 'bump'; pl.swingHit = true;
      const fx = sin(w.h), fv = cos(w.h);
      b.x = w.x + fx * .55; b.v = w.v + fv * .55; b.y = 1.45;
      const lat = cl(fv / max(.35, abs(fx)), -1.35, 1.35);
      const tx = cl(-35.6 - power * 3.4, this.COURT.x0 + 1.0, this.CX - 1.5);
      const tv = cl(w.v + lat * 2.4, this.COURT.v0 + .75, this.COURT.v1 - .75);
      const loft = cl((this.lookUp - .04) / .45, 0, 1);
      this.launchBallTo(b, tx, tv, 'me', 1, 'serve', 3.45 + loft * 1.15);
      b.sideTouches = 0; b.lastTouchedNpc = null; pl.rallyHits = 1;
      return;
    }
    this.onSwing(w, power);
  },

  onDive(w, side = 0, fwd = 0) {
    const pl = this.play;
    if (!pl || !w) return false;
    const b = pl.ball;
    if (b.state !== 'flight' || b.tossTo || b.netFault) return false;
    let dirX = 0, dirV = 0, rollDir = 1;
    if (hypot(side, fwd) < .15) {
      dirX = b.x - w.x; dirV = b.v - w.v;
      rollDir = (dirX * cos(w.h) - dirV * sin(w.h)) >= 0 ? 1 : -1;
    } else {
      const a = sin(w.h), bb = cos(w.h);
      dirX = a * fwd + bb * side; dirV = bb * fwd - a * side;
      rollDir = abs(side) > .1 ? (side > 0 ? 1 : -1) : 1;
    }
    const clutchSlow = b.state === 'flight' && !b.tossTo && !b.netFault && b.lastHitBy !== 'me' && b.y < 1.55 && b.vy < .4 && pl.focusCd <= 0 && !pl.qte;
    const ok = SportDive.trigger(w, dirX, dirV, rollDir, clutchSlow);
    if (ok && clutchSlow) {
      pl.charging = false; pl.charge = 0; this.powerHud();
      pl.focusCd = max(pl.focusCd, 3.2);
      document.body.classList.add('badminton-focus');
      this.soundFocus(true);
    }
    return ok;
  },

  onFocus(w) {
    const pl = this.play;
    if (!pl || pl.focusT > 0 || pl.focusCd > 0) return false;
    const b = pl.ball;
    if (!pl.qte && b.state === 'flight' && !b.tossTo && !b.netFault && hypot(b.x - w.x, b.v - w.v) < 4.4 && b.y >= 1.45) {
      return this.onSmashPress(w);
    }
    pl.focusT = pl.focusMax;
    document.body.classList.add('badminton-focus');
    this.soundFocus(true);
    this.focusHud();
    return true;
  },

  onTrick() {
    const pl = this.play;
    if (!pl || pl.swingT > 0 || pl.qte) return;
    pl.trickT = .58;
    pl.trickKind = (pl.trickKind % 2) + 1;
    if (pl.ball.state === 'held' && pl.ball.holder === 'me') {
      this.soundSet(Folk.w?.x ?? this.CX, Folk.w?.v ?? this.CV, .06);
    }
  },

  onSmashPress(w) {
    const pl = this.play;
    if (!pl) return;
    if (typeof WrongSide !== 'undefined' && WrongSide.active) { WrongSide.clapback(pl, 'volleyball'); return; }
    if (pl.qte) { this.resolveQte(w); return; }
    const b = pl.ball;
    if (b.state === 'ground' && hypot(b.x - w.x, b.v - w.v) < 2.25) { this.pickupBall(w); return; }
    if (b.state === 'held' && b.holder === 'me') { this.onSpaceDown(w); this.play.charge = .55; this.onSpaceUp(w); return; }

    // Roof Block check: right near the net against an incoming opponent spike/shot
    if (b.state === 'flight' && !b.tossTo && !b.netFault && b.lastSide === -1 && b.x > this.CX - 1.9 && b.x < this.CX + 1.8 && w.x < this.CX + 2.5 && b.y >= 1.55) {
      pl.swingT = .34; pl.swingKind = 'block'; pl.swingHit = true;
      pl.jumpT = .52; pl.jumpLift = .52;
      if (hypot(b.x - w.x, b.v - w.v) < 3.4) {
        const tx = cl(-35.4 - random() * 2.2, this.COURT.x0 + 1.0, this.CX - 1.2);
        const tv = cl(b.v + (random() - .5) * 2.2, this.COURT.v0 + .9, this.COURT.v1 - .9);
        this.launchBallTo(b, tx, tv, 'me', 1, 'block', 2.45);
        b.sideTouches = 0; b.isSpike = true; b.isPerfect = true;
        pl.hitStop = .07; pl.perfFxVal = .9;
        this.soundBlock(b.x, b.v);
        if (!Folk.with && !Folk.now && pl.mates[0]) Folk.say([pl.mates[0].name, this.pickFresh('vBlk', Talk.volleyballPlay.roofBlock)]);
      } else {
        this.soundSet(w.x, w.v, .05);
      }
      return;
    }

    // Jump Spike Slow-Mo QTE
    if (b.state === 'flight' && !b.tossTo && !b.netFault && b.lastHitBy !== 'me' && pl.focusCd <= 0 && hypot(b.x - w.x, b.v - w.v) < 4.5 && b.y >= 1.45) {
      pl.charging = false; pl.charge = 0; this.powerHud();
      pl.qte = {t: 0, dur: 1.15, sweet: .62, perfectTol: .10, goodTol: .22};
      pl.jumpT = 1.2;
      document.body.classList.add('badminton-focus');
      this.soundFocus(true);
      this.qteHud('run', 0);
      return;
    }
    // Quick uncharged spike / attack fallback
    this.onSwing(w, .92, true);
  },

  resolveQte(w, expired = false) {
    const pl = this.play;
    if (!pl || !pl.qte) return;
    const q = pl.qte;
    pl.qte = null; pl.focusT = 0; pl.focusCd = pl.focusCdMax;
    document.body.classList.remove('badminton-focus');
    this.focusHud();

    const b = pl.ball;
    const err = expired ? 1 : abs(q.t / q.dur - q.sweet);
    const fx = sin(w.h), fv = cos(w.h);
    const lat = cl(fv / max(.35, abs(fx)), -1.4, 1.4);
    const tx = cl(-36.4 - random() * 2.1, this.COURT.x0 + .9, this.CX - 1.3);
    const tv = cl(b.v + lat * 2.5, this.COURT.v0 + .75, this.COURT.v1 - .75);

    pl.swingT = .34; pl.swingKind = 'spike'; pl.swingHit = true; pl.jumpT = .38;
    if (err <= q.perfectTol) {
      this.launchBallTo(b, tx, tv, 'me', 1, 'spike', 2.65);
      b.isSpike = true; b.isPerfect = true; b.sideTouches = 0;
      pl.hitStop = .085; pl.perfFxVal = 1.0; pl.qteFlash = .45;
      this.soundSpike(b.x, b.v, true);
      this.qteHud('perfect');
      if (!Folk.with && !Folk.now && pl.mates[0] && random() < .75) Folk.say([pl.mates[0].name, this.pickFresh('vSpk', Talk.volleyballPlay.perfectSpike)]);
    } else if (err <= q.goodTol) {
      this.launchBallTo(b, tx, tv, 'me', 1, 'goodSpike', 2.95);
      b.isSpike = true; b.isPerfect = false; b.sideTouches = 0;
      pl.perfFxVal = .45; pl.qteFlash = .35;
      this.soundSpike(b.x, b.v, false);
      this.qteHud('good');
    } else {
      // Missed sweet spot -> clips tall net tape or pops up softly
      const clipNet = random() < .52;
      this.launchBallTo(b, clipNet ? this.CX - .3 : -35.8, cl(b.v + (random() - .5) * 1.4, this.COURT.v0 + 1, this.COURT.v1 - 1), 'me', 1, 'bump', clipNet ? 1.95 : 4.2);
      b.isSpike = false; b.isPerfect = false; b.sideTouches = 0;
      pl.qteFlash = .30;
      this.soundNet(b.x, b.v, true);
      this.qteHud('miss');
    }
  },

  pickupBall(w) {
    const pl = this.play;
    if (!pl) return;
    const b = pl.ball;
    if (pl.serverSide === 1) {
      b.state = 'held'; b.holder = 'me'; b.groundT = 0; b.bounces = 0; b.picker = null; b.trail = [];
      b.x = w.x - .38; b.v = w.v; b.y = 1.25; b.vx = b.vy = b.vv = 0;
      this.soundSet(w.x, w.v, .05);
    } else {
      const opp = pl.opps[1] || pl.opps[0];
      if (opp) {
        b.trail = [];
        this.launchBallTo(b, opp.x, opp.v, 'me', 1, 'toss', 3.4);
        b.tossTo = opp; b.tossT = 0;
      }
    }
  },

  onSwing(w, power = .5, trySpike = false) {
    const pl = this.play;
    if (!pl) return;
    if (typeof WrongSide !== 'undefined' && WrongSide.active) { WrongSide.clapback(pl, 'volleyball'); return; }
    const b = pl.ball;
    const d = hypot(b.x - w.x, b.v - w.v);
    const maxReach = SportDive.active ? 3.6 : 2.95;
    const canHit = b.state === 'flight' && !b.tossTo && !b.netFault && d <= maxReach && b.y >= .08 && b.y <= 3.6;

    const isSetPose = b.y >= 1.55 && !trySpike && this.lookUp > .08;
    pl.swingKind = trySpike ? 'spike' : isSetPose ? 'set' : 'bump';
    pl.swingT = .30;

    if (!canHit) {
      pl.whiffCd = .18;
      this.soundSet(w.x, w.v, .04);
      return;
    }
    pl.swingHit = true;

    // Count touches on our side (forgiving campus rules: only 4th touch faults!)
    const touches = b.lastSide === 1 ? b.sideTouches + 1 : 1;
    if (touches > 3) {
      b.state = 'ground'; b.groundT = 0; b.bounces = 1;
      b.vx *= .25; b.vv *= .25; b.vy = 1.1; b.trail = [];
      b.netFault = true; b.lastSide = 1;
      this.scorePoint(-1, 'four', w);
      return;
    }
    b.sideTouches = touches;
    b.lastTouchedNpc = null;

    // Mild poach reaction if player steals a teammate's high set repeatedly
    if (b.lastSide === 1 && b.targetMate && touches >= 2) {
      pl.hogStreak++;
      if (pl.hogStreak === 3 && !Folk.with && !Folk.now && pl.mates[0]) {
        Folk.say([pl.mates[0].name, this.pickFresh('vHog', Talk.volleyballPlay.hogComplain)]);
        pl.hogStreak = 0;
      }
    } else if (touches === 1) {
      pl.hogStreak = 0;
    }
    b.targetMate = null;

    // Decide pass-to-teammate vs send-over-net:
    // Soft tap / low dig on Touch 1 pops a clean arc to a teammate so they can set you up!
    const mate = pl.mates.slice().sort((a, c) => hypot(a.x - w.x, a.v - w.v) - hypot(c.x - w.x, c.v - w.v))[0];
    const wantPassToMate = !trySpike && mate && (
      (touches === 1 && power < .45 && b.y < 1.85) ||
      (touches === 2 && this.lookUp > .14 && power < .62)
    );

    if (wantPassToMate) {
      const tx = touches === 1 ? -31.8 : -32.1;
      const tv = cl(mate.v + (random() - .5) * .6, this.COURT.v0 + 1.0, this.COURT.v1 - 1.0);
      this.launchBallTo(b, tx, tv, 'me', 1, 'pass', touches === 1 ? 3.55 : 3.95);
      b.sideTouches = touches; b.targetMate = mate; b.isSpike = false; b.isPerfect = false;
      this.soundSet(b.x, b.v, .11);
      if (!Folk.with && !Folk.now && random() < .65) {
        Folk.say([mate.name, this.pickFresh('vMine', touches === 1 ? Talk.volleyballPlay.mineCall : Talk.volleyballPlay.setCall)]);
      }
      return;
    }

    // Send cleanly across the tall 2.28m net!
    const fx = sin(w.h), fv = cos(w.h);
    const lat = cl(fv / max(.35, abs(fx)), -1.35, 1.35);
    const loft = cl((this.lookUp - .05) / .45, 0, 1);
    const tx = cl(-35.1 - power * 3.8, this.COURT.x0 + .9, this.CX - 1.25);
    const tv = cl(b.v + lat * 2.5, this.COURT.v0 + .75, this.COURT.v1 - .75);
    const peak = trySpike ? 2.85 : (3.35 + loft * 1.45 + (1 - power) * .35);
    this.launchBallTo(b, tx, tv, 'me', 1, trySpike ? 'goodSpike' : isSetPose ? 'set' : 'bump', peak);
    b.sideTouches = 0; b.isSpike = trySpike; b.isPerfect = false;
    pl.rallyHits++;
    if (trySpike) this.soundSpike(b.x, b.v, false);
    else if (isSetPose) this.soundSet(b.x, b.v, .12);
    else this.soundBump(b.x, b.v, .16);
  },

  // ---- Ballistic Physics (exact target-solving with drag DRAG and gravity G) ----
  launchBallTo(b, tx, tv, hitter, side, kind, peakY) {
    const startY = max(.45, b.y);
    const tgtY = kind === 'spike' ? .45 : kind === 'block' ? .55 : kind === 'goodSpike' ? .95 : kind === 'pass' ? 1.85 : 1.30;
    const g = this.G;
    const peak = max(peakY, startY + .35, tgtY + .35);
    const tUp = sqrt(max(.04, 2 * (peak - startY) / g));
    const tDn = sqrt(max(.04, 2 * (peak - tgtY) / g));
    const T = cl(tUp + tDn, kind === 'spike' ? .42 : .55, 2.35);
    const k = this.DRAG;
    const dragFactor = k > 1e-4 ? k / (1 - exp(-k * T)) : 1 / T;

    b.vx = (tx - b.x) * dragFactor;
    b.vv = (tv - b.v) * dragFactor;
    b.vy = (tgtY - startY + .5 * g * T * T) / T;
    b.state = 'flight';
    b.holder = null;
    b.lastHitBy = hitter;
    b.lastSide = side;
    b.netFault = false;
    b.groundT = 0;
    b.bounces = 0;
    b.picker = null;
    b.tossTo = null;
    b.tossT = 0;
    b.spin = (kind === 'spike' || kind === 'serve') ? 10 : 4;
    b.trail = [[b.x, b.y, b.v]];
  },

  predictLanding(b) {
    let x = b.x, y = b.y, v = b.v, vx = b.vx, vy = b.vy, vv = b.vv;
    const dt = .04, drag = exp(-this.DRAG * dt);
    for (let i = 0; i < 65; i++) {
      vx *= drag; vv *= drag; vy -= this.G * dt;
      x += vx * dt; y += vy * dt; v += vv * dt;
      if (y <= 1.25 && vy < 0) return {x, v, y, t: (i + 1) * dt};
    }
    return {x, v, y: max(.2, y), t: 2.6};
  },

  // ---- Scoring & Diegetic Commentary ----
  scorePoint(winnerSide, reason, w) {
    const pl = this.play;
    if (!pl) return;
    if (winnerSide === 1) pl.score[0]++;
    else { pl.score[1]++; if (reason === 'miss' || reason === 'four') pl.myMisses++; }
    pl.serverSide = winnerSide;

    const [us, them] = pl.score;
    const finished = us >= pl.pointTo || them >= pl.pointTo;
    const T = Talk.volleyballPlay;

    if (!Folk.with && !Folk.now) {
      let line = '';
      if (reason === 'net') line = this.pickFresh('vNet', T.netBanter) + ' ';
      else if (reason === 'four') line = this.pickFresh('vFour', T.fourTouch) + ' ';
      else if (reason === 'out') line = this.pickFresh('vOut', T.outCall) + ' ';
      else if (reason === 'miss' && winnerSide === 1) line = this.pickFresh('vMiss', T.oppMiss) + ' ';
      const scoreTxt = finished
        ? (us > them ? `Game! ${us}–${them}, good set!` : `${them}–${us}, game ours!`)
        : `${us}–${them}${us === pl.pointTo - 1 || them === pl.pointTo - 1 ? ', match point!' : winnerSide === 1 ? ', our serve.' : ', side out.'}`;
      const speaker = winnerSide === 1 ? (pl.mates[0] || pl.watchers[0] || pl.opps[0]) : (pl.opps[0] || pl.watchers[0] || pl.mates[0]);
      if (speaker) Folk.say([speaker.name, line + scoreTxt]);
    }

    // Occasional friendly campus squabble between rallies
    if (!finished && pl.squabbleT <= 0 && random() < .18 && !Folk.with && !Folk.now && pl.opps[0] && pl.mates[0]) {
      pl.squabbleT = 36;
      const sq = this.pick(T.squabbles);
      if (sq) Folk.say([pl.opps[0].name, sq[0]]);
    }

    if (finished) {
      pl.score = [0, 0]; pl.myMisses = 0; pl.hogStreak = 0;
    } else if (!pl.tipShown && pl.myMisses >= 2 && !(typeof Desk !== 'undefined' && Desk.watched?.has('volleyball')) && !Folk.with && !Folk.now && pl.mates[0]) {
      pl.tipShown = true;
      Folk.say([pl.mates[0].name, this.pick(T.xoutubeTip)]);
    }
  },

  // ---- Main Simulation Tick ----
  tick(dt, w, m) {
    if (!Own.on || Own.L?.base !== 'nielit' || !this.play) {
      if (this.queued && w && hypot(w.x - this.CX, w.v - this.CV) > 15) this.queued = false;
      else if (this.queued && !this.play && typeof Badminton !== 'undefined' && Badminton.windowOf(m)) {
        this.queueT -= dt;
        if (this.queueT <= 0 && !Folk.with && !Folk.now && !Folk.lines.length) {
          this.queued = false; this.readyStepIn = true;
          const caller = this.queueBy || Badminton.vcast.find(p => !p.off && !p.leaving);
          if (caller) Folk.faces(caller, w, 9, [caller.name, 'Your rotation — jump in!']);
        }
      }
      return;
    }

    const pl = this.play;
    const dry = typeof Weather === 'undefined' || (Weather.rain || 0) < .3;
    const ok = Folk.here && !Haunt.on && dry && !(typeof Sky !== 'undefined' && Sky.powerOff());
    const win = ok ? Badminton.windowOf(m) : '';
    const wrapping = ok && Badminton.isWrapping(m);
    if (!ok || (!pl.pickup && (!win || wrapping)) || w.f !== 0) { this.endMatch(!dry ? 'rain' : 'closed'); return; }

    if (hypot(w.x - this.CX, w.v - this.CV) > 13.5) {
      pl.offCourtT += dt;
      if (pl.offCourtT > 1.2) { this.endMatch('leave'); return; }
    } else pl.offCourtT = 0;

    // Warn player if they wander onto the south badminton court mid-match
    pl.wrongCourtT = max(0, (pl.wrongCourtT || 0) - dt);
    if (w.v < 8.4 && w.x > -41 && w.x < -25.5 && pl.wrongCourtT <= 0 && !Folk.with && !Folk.now && typeof Talk !== 'undefined' && Talk.sportSwitch) {
      const bc = Badminton.cast.filter(p => !p.off && !p.leaving).sort((a, b) => hypot(a.x - w.x, a.v - w.v) - hypot(b.x - w.x, b.v - w.v))[0];
      const speaker = bc || pl.mates[0];
      if (speaker) {
        Folk.say([speaker.name, this.pickFresh('goVol', Talk.sportSwitch.backToVolley)]);
        pl.wrongCourtT = 9.5;
      }
    }

    // Wrong-side net-cross pause: everyone stops, stares, and escalates until the player returns east
    if (typeof WrongSide !== 'undefined' && WrongSide.tick(dt, w, this.CX, this.COURT, pl, {
      sport: 'volleyball',
      onReset: () => {
        const b = pl.ball;
        if (b.state === 'flight') {
          b.state = 'held';
          b.holder = pl.serverSide === 1 ? 'me' : (pl.opps[1] || pl.opps[0]);
          b.tossTo = null; b.picker = null; b.netFault = false; b.sideTouches = 0; b.vx = b.vy = b.vv = 0; b.trail = [];
        }
        this.powerHud();
        this.qteHud(null);
        this.focusHud();
      },
      onWalkOff: () => this.endMatch('troll'),
    })) {
      if (pl.ball.state === 'held' && pl.ball.holder === 'me') {
        pl.ball.x = w.x + sin(w.h) * .38; pl.ball.v = w.v + cos(w.h) * .38; pl.ball.y = 1.25;
      } else if (pl.ball.state === 'held' && pl.ball.holder && !pl.ball.holder.off) {
        pl.ball.x = pl.ball.holder.x + sin(pl.ball.holder.h) * .34; pl.ball.v = pl.ball.holder.v + cos(pl.ball.holder.h) * .34; pl.ball.y = 1.32;
      }
      return;
    }

    // Bullet-time & hitstop
    const wantSlow = (pl.qte || pl.focusT > 0 || SportDive.slowT > 0) ? 1 : 0;
    pl.slowFxVal += (wantSlow - pl.slowFxVal) * min(1, dt * (wantSlow ? 12 : 6.5));
    if (pl.slowFxVal < .002 && !wantSlow) pl.slowFxVal = 0;
    pl.perfFxVal = max(0, pl.perfFxVal - dt * (pl.hitStop > 0 ? .8 : 2.6));
    if (pl.hitStop > 0) {
      pl.hitStop = max(0, pl.hitStop - dt);
      if (pl.qteFlash > 0) { pl.qteFlash -= dt; if (pl.qteFlash <= 0) this.qteHud(null); }
      return;
    }

    // Jump camera lift decay / arc
    if (pl.jumpT > 0) {
      pl.jumpT = max(0, pl.jumpT - dt);
      const wantJ = pl.qte ? .58 : sin(cl(pl.jumpT / .52, 0, 1) * PI) * .56;
      pl.jumpLift += (wantJ - pl.jumpLift) * min(1, dt * 11);
    } else {
      pl.jumpLift *= max(0, 1 - dt * 10);
      if (pl.jumpLift < .004) pl.jumpLift = 0;
    }

    if (pl.charging) { pl.charge = min(1, pl.charge + dt / .42); this.powerHud(); }
    if (pl.qteFlash > 0) { pl.qteFlash = max(0, pl.qteFlash - dt); if (pl.qteFlash <= 0 && !pl.qte) this.qteHud(null); }
    if (pl.qte) {
      pl.qte.t += dt;
      this.qteHud('run', cl(pl.qte.t / pl.qte.dur, 0, 1));
      if (pl.qte.t >= pl.qte.dur) this.resolveQte(w, true);
    } else if (pl.focusT > 0) {
      pl.focusT = max(0, pl.focusT - dt);
      if (pl.focusT <= 0) { pl.focusCd = pl.focusCdMax; document.body.classList.remove('badminton-focus'); }
      this.focusHud();
    } else if (pl.focusCd > 0) {
      pl.focusCd = max(0, pl.focusCd - dt);
      this.focusHud();
    }

    if (pl.swingT > 0) pl.swingT = max(0, pl.swingT - dt);
    if (pl.trickT > 0) pl.trickT = max(0, pl.trickT - dt);
    if (pl.whiffCd > 0) pl.whiffCd = max(0, pl.whiffCd - dt);
    if (pl.squabbleT > 0) pl.squabbleT = max(0, pl.squabbleT - dt);

    SportDive.tick(dt);
    const scale = pl.qte ? .24 : (pl.focusT > 0 || SportDive.slowT > 0) ? .38 : 1.0;
    const sdt = dt * scale;

    if (!pl.qte && pl.focusT <= 0 && SportDive.slowT <= 0 && document.body.classList.contains('badminton-focus')) {
      document.body.classList.remove('badminton-focus');
    }

    const b = pl.ball;
    // NaN & stuck-ball watchdog: never leave the court frozen waiting for a missing ball
    if (!Number.isFinite(b.x) || !Number.isFinite(b.y) || !Number.isFinite(b.v)
      || (b.state === 'ground' && b.groundT > 6.5)
      || (b.state === 'held' && b.holder !== 'me' && (!b.holder || typeof b.holder.h !== 'number'))) {
      b.state = 'held';
      b.holder = pl.serverSide === 1 ? 'me' : (pl.opps[1] || pl.opps[0]);
      b.tossTo = null; b.tossT = 0; b.picker = null;
      b.vx = b.vy = b.vv = 0; b.groundT = 0; b.trail = [];
      pl.serveDelay = .85;
    }
    // ---- Ball physics & net/ground collisions ----
    if (b.state === 'flight') {
      if (b.tossTo) b.tossT = (b.tossT || 0) + dt;
      const prevX = b.x;
      const drag = exp(-this.DRAG * sdt);
      b.vx *= drag; b.vv *= drag; b.vy -= this.G * sdt;
      b.x += b.vx * sdt; b.y += b.vy * sdt; b.v += b.vv * sdt;
      b.spin += sdt * (b.isSpike ? 14 : 6);
      b.trail.push([b.x, b.y, b.v]);
      if (b.trail.length > (b.isPerfect ? 10 : 6)) b.trail.shift();

      // Tall volleyball net check (2.18m sag center to 2.28m posts)
      if (!b.tossTo && !b.netFault && b.v >= this.COURT.v0 - .15 && b.v <= this.COURT.v1 + .15 && ((prevX < this.CX && b.x >= this.CX) || (prevX > this.CX && b.x <= this.CX))) {
        const u = (this.CX - prevX) / ((b.x - prevX) || 1e-6);
        const yAt = mix(b.y - b.vy * sdt, b.y, u);
        const netH = this.netYAt(b.v);
        if (yAt < netH + .08) {
          if (yAt >= netH - .14 && random() < .55) {
            // Lucky tape roll dribble over the net!
            b.vx *= .42; b.vy = max(.6, b.vy * .3 + .5);
            this.soundNet(this.CX, b.v, true);
          } else {
            b.x = this.CX + (prevX < this.CX ? -.16 : .16);
            b.vx = -b.vx * .22; b.vy = min(b.vy, .35) * .3; b.vv *= .35;
            b.netFault = true; b.lastSide = prevX < this.CX ? -1 : 1;
            this.soundNet(this.CX, b.v, false);
          }
        } else {
          // Cleanly crossed over the net — reset touch counter!
          b.sideTouches = 0; b.lastTouchedNpc = null; b.targetMate = null;
        }
      }

      // Catch toss in air, on ground, or on timeout — never put a {isMe} proxy object in b.holder!
      if (b.tossTo) {
        const isMe = !!b.tossTo.isMe;
        const tx_ = isMe ? w.x : b.tossTo.x;
        const tv_ = isMe ? w.v : b.tossTo.v;
        const caught = hypot(b.x - tx_, b.v - tv_) < (isMe ? 1.25 : .95) && b.y <= 1.95;
        if (caught || b.y <= .12 || (b.tossT || 0) > 3.2) {
          b.state = 'held';
          b.holder = isMe ? 'me' : b.tossTo;
          b.tossTo = null; b.tossT = 0;
          b.vx = b.vy = b.vv = 0; b.trail = [];
          if (!isMe) pl.serveDelay = .90;
          this.soundSet(b.x, b.v, .05);
        }
      } else if (b.y <= .12) {
        // Ground impact -> score immediately, then let ball bounce naturally on the grass!
        b.y = .12;
        const inX = b.x >= this.COURT.x0 && b.x <= this.COURT.x1;
        const inV = b.v >= this.COURT.v0 && b.v <= this.COURT.v1;
        let winner = 1, reason = 'miss';
        if (b.netFault) { winner = b.lastSide === 1 ? -1 : 1; reason = 'net'; }
        else if (!inX || !inV) { winner = b.lastSide === 1 ? -1 : 1; reason = 'out'; }
        else { winner = b.x < this.CX ? 1 : -1; reason = 'miss'; }
        b.state = 'ground'; b.groundT = 0; b.bounces = 1;
        b.vy = abs(b.vy) * .52; b.vx *= .62; b.vv *= .62;
        this.soundBounce(b.x, b.v, 1);
        this.scorePoint(winner, reason, w);
      }
    } else if (b.state === 'ground') {
      b.groundT += dt;
      if (b.bounces < 4 && (abs(b.vy) > .25 || b.y > .13)) {
        b.vy -= this.G * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.v += b.vv * dt;
        if (b.y <= .12) {
          b.y = .12; b.bounces++;
          if (b.bounces < 4 && abs(b.vy) > .55) {
            b.vy = abs(b.vy) * .50; b.vx *= .68; b.vv *= .68;
            this.soundBounce(b.x, b.v, .7 / b.bounces);
          } else { b.vy = 0; b.vx *= .5; b.vv *= .5; }
        }
      } else {
        b.vx *= max(0, 1 - dt * 5); b.vv *= max(0, 1 - dt * 5);
        b.x += b.vx * dt; b.v += b.vv * dt;
      }
      if (b.groundT > .75 && !b.picker) {
        const cands = [...pl.npcs, ...pl.watchers].filter(p => !p.off && !p.leaving);
        b.picker = cands.sort((a, c) => hypot(a.x - b.x, a.v - b.v) - hypot(c.x - b.x, c.v - b.v))[0] || pl.opps[0];
      }
      if (b.picker) {
        const p = b.picker;
        Badminton.driftTo(p, b.x, b.v, atan2(b.x - p.x, b.v - p.v), dt, 2.35);
        if (hypot(p.x - b.x, p.v - b.v) < .85) {
          b.picker = null;
          if (pl.serverSide === 1) {
            b.x = p.x; b.v = p.v; b.y = 1.3;
            this.launchBallTo(b, w.x, w.v, p, 0, 'toss', 3.2);
            b.tossTo = {x: w.x, v: w.v, isMe: true}; b.tossT = 0;
          } else if (pl.opps.includes(p)) {
            b.state = 'held'; b.holder = p; b.tossTo = null; b.tossT = 0; b.vx = b.vy = b.vv = 0; b.trail = [];
            pl.serveDelay = .95;
          } else {
            const opp = pl.opps[1] || pl.opps[0];
            b.x = p.x; b.v = p.v; b.y = 1.3;
            this.launchBallTo(b, opp.x, opp.v, p, 0, 'toss', 3.2);
            b.tossTo = opp; b.tossT = 0;
          }
        }
      }
    } else if (b.state === 'held') {
      if (b.holder === 'me') {
        b.x = w.x + sin(w.h) * .38; b.v = w.v + cos(w.h) * .38; b.y = 1.25;
      } else if (b.holder && !b.holder.off) {
        b.x = b.holder.x + sin(b.holder.h) * .34; b.v = b.holder.v + cos(b.holder.h) * .34; b.y = 1.32;
        pl.serveDelay -= dt;
        if (pl.serveDelay <= 0) {
          const srv = b.holder;
          srv.swing = 1; srv.vPose = 'spike';
          const tx = -29.2 + (random() - .5) * 2.2;
          const tv = 14.5 + (random() - .5) * 4.4;
          this.launchBallTo(b, tx, tv, srv, -1, 'serve', 3.85 + random() * .55);
          b.sideTouches = 0;
          this.soundBump(b.x, b.v, .15);
        }
      }
    }

    // ---- Dive Dig Auto-Scoop Save (extended reach 3.6m) ----
    if (SportDive.active && !SportDive.autoSaved && b.state === 'flight' && !b.tossTo && !b.netFault && b.lastHitBy !== 'me') {
      if (hypot(b.x - w.x, b.v - w.v) < 3.6 && b.y >= .08 && b.y <= 2.3) {
        SportDive.autoSaved = true;
        const mate = pl.mates[0];
        const touches = b.lastSide === 1 ? b.sideTouches + 1 : 1;
        if (touches < 3 && mate) {
          this.launchBallTo(b, -32.0, mate.v, 'me', 1, 'pass', 4.1);
          b.sideTouches = touches; b.targetMate = mate;
        } else {
          this.launchBallTo(b, -36.5, this.CV + (random() - .5) * 2.5, 'me', 1, 'bump', 3.9);
          b.sideTouches = 0;
        }
        b.isSpike = false; b.isPerfect = false;
        this.soundBump(b.x, b.v, .18);
        if (!Folk.with && !Folk.now && pl.mates[0]) Folk.say([pl.mates[0].name, this.pickFresh('vDive', Talk.volleyballPlay.diveSave)]);
      }
    }

    // ---- 3v3 NPC AI (Teammates Bump/Set/Spike + Opponents Dig/Set/Spike) ----
    const pred = b.state === 'flight' && !b.tossTo && !b.netFault ? this.predictLanding(b) : null;
    for (const p of pl.npcs) {
      p.swing = max(0, (p.swing || 0) - dt * 3.0);
      p.jumpY = max(0, (p.jumpY || 0) - dt * 2.6);
      if (p.swing <= .05) p.vPose = '';
    }
    const stepSide = (sideList, sideVal) => {
      const incoming = pred && (sideVal === -1 ? pred.x < this.CX : pred.x > this.CX) && (sideVal === -1 || b.lastSide === -1 || b.targetMate);
      const chaser = incoming
        ? (b.targetMate && sideList.includes(b.targetMate) ? b.targetMate : sideList.slice().sort((a, c) => hypot(a.x - pred.x, a.v - pred.v) - hypot(c.x - pred.x, c.v - pred.v))[0])
        : null;
      for (const p of sideList) {
        if (p === b.picker) continue;
        if (p === chaser && b.state === 'flight' && !b.tossTo && !b.netFault) {
          // Leave room for the player if on our side and player is right under it
          if (sideVal === 1 && !b.targetMate && hypot(w.x - pred.x, w.v - pred.v) < 2.15 && b.sideTouches < 2) {
            Badminton.driftTo(p, p.hx, p.hv, atan2(this.CX - p.x, this.CV - p.v), dt, 2.2);
            continue;
          }
          Badminton.driftTo(p, cl(pred.x, sideVal === -1 ? this.COURT.x0 + .7 : this.CX + .8, sideVal === -1 ? this.CX - .8 : this.COURT.x1 - .7), cl(pred.v, this.COURT.v0 + .6, this.COURT.v1 - .6), atan2(b.x - p.x, b.v - p.v), dt, 3.0);
          const dist = hypot(b.x - p.x, b.v - p.v);
          const onMyHalf = sideVal === -1 ? b.x < this.CX : b.x > this.CX;
          if (onMyHalf && dist < 1.35 && b.y >= .55 && b.y <= 2.95 && b.lastTouchedNpc !== p) {
            const touches = b.lastSide === sideVal ? b.sideTouches + 1 : 1;
            b.lastTouchedNpc = p; b.targetMate = null;
            if (touches === 1) {
              // Teammate bump -> set up another mate!
              const other = sideList.find(m_ => m_ !== p);
              if (other) {
                p.swing = 1; p.vPose = 'bump';
                this.launchBallTo(b, sideVal === -1 ? -35.2 : -32.0, other.v, p, sideVal, 'pass', 3.65);
                b.sideTouches = 1; b.targetMate = other;
                this.soundBump(b.x, b.v, .13);
              } else {
                p.swing = 1; p.vPose = 'bump';
                this.launchBallTo(b, sideVal === -1 ? -30.5 : -36.5, this.CV + (random() - .5) * 3, p, sideVal, 'bump', 3.7);
                b.sideTouches = 0; this.soundBump(b.x, b.v, .13);
              }
            } else if (touches === 2 && sideVal === 1) {
              // Set high right in front of the net so player can JUMP SPIKE!
              p.swing = 1; p.vPose = 'set';
              this.launchBallTo(b, -32.1, cl(w.v, this.COURT.v0 + 1.5, this.COURT.v1 - 1.5), p, 1, 'pass', 3.95);
              b.sideTouches = 2; b.targetMate = null;
              this.soundSet(b.x, b.v, .11);
              if (!Folk.with && !Folk.now) Folk.say([p.name, this.pickFresh('vSet', Talk.volleyballPlay.setCall)]);
            } else {
              // Return / NPC Jump Spike!
              const missChance = b.isPerfect ? .42 : b.isSpike ? .22 : .10;
              if (sideVal === -1 && random() < missChance) {
                // Realistic whiff / dig error on hard spikes
                continue;
              }
              p.swing = 1; p.vPose = touches >= 2 ? 'spike' : 'bump';
              if (touches >= 2) p.jumpY = .62;
              const tx = sideVal === -1 ? -29.2 + (random() - .5) * 3.2 : -36.8 + (random() - .5) * 2.4;
              const tv = cl(this.CV + (random() - .5) * 5.2, this.COURT.v0 + .9, this.COURT.v1 - .9);
              this.launchBallTo(b, tx, tv, p, sideVal, touches >= 2 ? 'goodSpike' : 'bump', touches >= 2 ? 3.05 : 3.65);
              b.sideTouches = 0; b.isSpike = touches >= 2; b.isPerfect = false;
              if (touches >= 2) this.soundSpike(b.x, b.v, false);
              else this.soundBump(b.x, b.v, .14);
            }
          }
        } else {
          Badminton.driftTo(p, p.hx, p.hv, atan2(this.CX - p.x, this.CV - p.v), dt, 2.0);
        }
      }
    };
    stepSide(pl.mates, 1);
    stepSide(pl.opps, -1);

    for (const q of pl.watchers) {
      q.go = 0;
      const to = atan2(this.CX - q.x, this.CV - q.v);
      q.h = ang(q.h + cl(ang(to - q.h), -2.5 * dt, 2.5 * dt));
    }
  },

  // ---- Offers ----
  offers(w, try_) {
    if (!w || w.f !== 0 || !this.play) return;
    const b = this.play.ball;
    if (b.state === 'ground') {
      try_(b.x, b.v, b.y, 2.3, {p: [b.x, b.y + .25, b.v], text: 'Pick up ball', do: () => this.pickupBall(w)});
    }
  },

  // ---- Cel-Shaded Paneled Volleyball Mesh + First-Person Hands ----
  drawBall(r, x, y, v, spin = 0, blazing = false) {
    const rad = .112;
    r.orb(x, y, v, rad, rad, blazing ? [1.0, .92, .62] : [.97, .96, .90], rad, 0);
    // Ink-paint blue & yellow panel seam bands rotating with ball spin
    const a = spin, c = cos(a), s = sin(a);
    const blue = [.20, .38, .66], gold = [.93, .75, .22];
    const pts = (dx, dy, dv) => [x + (dx * c - dv * s) * rad * 1.03, y + dy * rad * 1.03, v + (dx * s + dv * c) * rad * 1.03];
    for (let i = 0; i < 6; i++) {
      const t0 = i * PI / 3, t1 = (i + 1) * PI / 3;
      r.bar(pts(cos(t0), sin(t0), 0), pts(cos(t1), sin(t1), 0), .015, i % 2 ? blue : gold);
      r.bar(pts(0, sin(t0), cos(t0)), pts(0, sin(t1), cos(t1)), .013, i % 2 ? gold : blue);
    }
  },

  drawFirstPerson(r, w, cam) {
    const pl = this.play;
    if (!pl || !cam) return;
    const calm = typeof Haunt !== 'undefined' && Haunt.calm;
    const e = cam.eye, rf = cam.r, uf = cam.u, ff = cam.f;
    this.lookUp = ff[1];
    const t = typeof Folk !== 'undefined' ? Folk.t : 0;
    const sway = calm ? 0 : sin(t * 2.2) * .009 + (w.go || 0) * sin((w.gait || 0) * PI / .72) * .016;
    const rise = w.y || 0;
    r.rise = rise;
    const pt = (lx, ly, lz) => [
      e[0] + rf[0] * lx + uf[0] * ly + ff[0] * lz,
      e[1] + rf[1] * lx + uf[1] * ly + ff[1] * lz - rise,
      -(e[2] + rf[2] * lx + uf[2] * ly + ff[2] * lz),
    ];
    const jacket = [.17, .22, .14], cuff = [.11, .15, .09], skin = [.72, .48, .32];
    const arm = (sh, el, ha) => {
      const c1 = [mix(el[0], ha[0], .22), mix(el[1], ha[1], .22), mix(el[2], ha[2], .22)];
      r.bar(pt(...sh), pt(...el), .036, jacket);
      r.bar(pt(...el), pt(...c1), .032, cuff);
      r.bar(pt(...c1), pt(...ha), .026, skin);
      r.orb(...pt(...ha), .034, .030, skin, .032, w.h);
    };

    const u = pl.swingT > 0 ? 1 - pl.swingT / .32 : 0;
    const arc = sin(u * PI);
    const dk = SportDive.active ? sin((SportDive.t / SportDive.dur) * PI * .85) : SportDive.recT > 0 ? (SportDive.recT / SportDive.recDur) * .4 : 0;

    if (SportDive.active || SportDive.recT > 0) {
      const sd = SportDive.rollDir || 1;
      arm([.36 * sd, -.36, .12], [.24 * sd, -.22, .34], [.14 * sd, -.14, .60 * (0.85 + .15 * dk)]);
      arm([-.38 * sd, -.40, .10], [-.30 * sd, -.30, .24], [-.22 * sd, -.24, .34]);
    } else if (pl.swingT > 0 && pl.swingKind === 'spike') {
      arm([.38, -.34, .12], [.28, -.06 + .18 * arc, .30], [.10, .18 - .40 * u, .46 + .10 * arc]);
      arm([-.38, -.38, .12], [-.28, -.20, .26], [-.18, -.16, .34]);
    } else if (pl.swingT > 0 && pl.swingKind === 'block') {
      arm([.34, -.34, .12], [.22, .02 + .16 * arc, .34], [.12, .24 + .18 * arc, .40]);
      arm([-.34, -.34, .12], [-.22, .02 + .16 * arc, .34], [-.12, .24 + .18 * arc, .40]);
    } else if (pl.swingT > 0 && pl.swingKind === 'set') {
      arm([.36, -.36, .12], [.22, -.04 + .14 * arc, .34], [.09, .14 + .12 * arc, .42]);
      arm([-.36, -.36, .12], [-.22, -.04 + .14 * arc, .34], [-.09, .14 + .12 * arc, .42]);
    } else if (pl.swingT > 0 && pl.swingKind === 'bump') {
      arm([.36, -.38, .12], [.18, -.24 + .16 * arc, .34], [.02, -.12 + .20 * arc, .52]);
      arm([-.36, -.38, .12], [-.18, -.24 + .16 * arc, .34], [-.02, -.12 + .20 * arc, .52]);
    } else if (pl.ball.state === 'held' && pl.ball.holder === 'me') {
      const hop = pl.trickT > 0 ? abs(sin((1 - pl.trickT / .58) * PI * 4)) * .14 : 0;
      // Both palms lie against the ball, low on its sides; a trick throws it up out of them
      const cx = .01, cy = -.12 + sway * .5, bp = pt(cx, cy + hop, .50);
      for (const s of [-1, 1]) arm([.38 * s, -.40, .12], [.27 * s, -.30 + sway * .5, .32], [cx + .112 * s, cy - .062, .475]);
      this.drawBall(r, bp[0], bp[1], bp[2], t * (pl.trickT > 0 ? 9 : 1.5), false);
    } else {
      const ch = pl.charging ? pl.charge * .06 : 0;
      arm([.38, -.38, .12], [.26, -.28 + sway - ch, .28], [.16, -.22 + sway - ch, .40]);
      arm([-.38, -.38, .12], [-.26, -.28 - sway - ch, .28], [-.16, -.22 - sway - ch, .40]);
    }
  },

  draw(r, w) {
    if (!this.play || !Folk.here || Haunt.on || w.f !== 0) return;
    const pl = this.play;
    r.rise = 0;
    for (const p of [...pl.npcs, ...pl.watchers]) {
      if (p.off) continue;
      if (typeof Folk !== 'undefined' && Folk.all?.includes(p)) continue; // Drawn by Folk.draw with Volleyball.how(p)
      const hw = this.how(p);
      Photos.figure(r, p.x, p.y + (p.jumpY || 0), p.v, p.look, {h: p.h, gait: p.gait, go: p.go, ...(hw || {})});
    }
    const b = pl.ball;
    if (!(b.state === 'held' && b.holder === 'me')) {
      this.drawBall(r, b.x, b.y, b.v, b.spin || 0, !!b.isPerfect);
      if (b.state === 'flight' && b.trail?.length) {
        const tCol = b.isPerfect ? [1.0, .86, .38] : [.96, .95, .90];
        for (let i = 0; i < b.trail.length - 1; i++) {
          const tp = b.trail[i];
          const rad = (b.isPerfect ? .026 : .018) + i * (b.isPerfect ? .009 : .006);
          r.orb(tp[0], tp[1], tp[2], rad, rad, tCol, rad, 0);
        }
      }
      // Crisp dark ground shadow directly below ball
      const shR = cl(.18 - b.y * .014, .09, .18);
      r.orb(b.x, .025, b.v, shR, .006, [.09, .08, .07], shR, 0);
    }
  },
};
