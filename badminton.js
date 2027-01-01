'use strict';
// Outdoor side-by-side multipurpose courts on the west lawn beside the Admin Building exit:
// - South court (worn earth, lower net): Badminton (-33.5, 4.2). Active constantly 16:00–18:00 (and
//   morning 06:00–09:45, evening/night until 21:45), alternating singles & doubles with players waiting
//   along the sideline for their turn. Dipu joins morning & evening; colleagues join 16:00–19:05;
//   Pintu mostly visits the sideline to chat (prefers cricket) and only occasionally picks up a racket.
// - North court (lightly worn grass, higher wider net): Volleyball (-33.5, 14.5), played occasionally
//   by a separate group of 5–6 students in front of the Electric Sub Station.
// Both courts wrap up and walk back toward the hostel before 22:00. Empty at noon and class/office hours.
// Shared sports dive controller (reusable by Badminton, Volleyball, and Cricket)
const SportDive = {
  t: 0, recT: 0, cd: 0, dx: 0, dv: 0, rollDir: 0, slowT: 0, autoSaved: false, lastLeft: null,
  dur: .42, recDur: .26, cdDur: 1.1,
  get active() { return this.t > 0; },
  reset() { this.t = 0; this.recT = 0; this.cd = 0; this.dx = 0; this.dv = 0; this.rollDir = 0; this.slowT = 0; this.autoSaved = false; },
  sound(x, v) {
    if (typeof Night === 'undefined' || !Night.c || typeof Voice === 'undefined' || !Voice.on) return;
    const o = Court.from(x, v, .24);
    Night.rush(o, 1180, 380, .28, .18, {q: 1.1, soft: .02});
  },
  trigger(w, dirX, dirV, rollDir = 1, clutchSlow = false) {
    if (this.t > 0 || this.cd > 0 || !w) return false;
    const len = hypot(dirX, dirV);
    const nx = len > 1e-3 ? dirX / len : sin(w.h);
    const nv = len > 1e-3 ? dirV / len : cos(w.h);
    this.dx = nx; this.dv = nv;
    this.rollDir = rollDir || 1;
    this.t = this.dur;
    this.recT = this.recDur;
    this.cd = this.cdDur;
    this.autoSaved = false;
    this.slowT = clutchSlow ? .45 : 0;
    if (typeof Sprint !== 'undefined') Sprint.val = max(.08, Sprint.val - .20);
    this.sound(w.x, w.v);
    return true;
  },
  tick(dt) {
    if (this.cd > 0) this.cd = max(0, this.cd - dt);
    if (this.slowT > 0) this.slowT = max(0, this.slowT - dt);
    if (this.t > 0) this.t = max(0, this.t - dt);
    else if (this.recT > 0) this.recT = max(0, this.recT - dt);
  },
  vel() {
    if (this.t > 0) {
      const sp = 5.6 * (this.t / this.dur);
      return {x: this.dx * sp, v: this.dv * sp};
    }
    if (this.recT > 0) {
      const sp = 1.1 * (this.recT / this.recDur);
      return {x: this.dx * sp, v: this.dv * sp};
    }
    return null;
  },
  lean(calm = false) {
    const k = this.t > 0 ? sin((this.t / this.dur) * PI * .85) : this.recT > 0 ? (this.recT / this.recDur) * .45 : 0;
    if (k <= .005) return null;
    return {y: -(calm ? .42 : .76) * k, roll: calm ? 0 : this.rollDir * 18 * k, nod: .08 * k};
  },
};

const WrongSide = {
  active: false, graceT: 0, stayT: 0, stage: 0, count: 0, clapCd: 0, used: new Set(),
  reset() { this.active = false; this.graceT = 0; this.stayT = 0; this.stage = 0; this.count = 0; this.clapCd = 0; this.used.clear(); },
  pick(list) {
    if (!list?.length) return '';
    const left = list.filter(x => !this.used.has(x));
    const pool = left.length ? left : list;
    const v = pool[floor(random() * pool.length)];
    this.used.add(v);
    return v;
  },
  speaker(pl) {
    const cands = [...(pl.opps || []), ...(pl.mates || []), pl.partner].filter(p => p && !p.off && !p.leaving);
    return cands[0] || pl.npcs?.[0] || null;
  },
  sayOne(pl, text, quietPintu = false) {
    if (!text || Folk.with) return;
    if (quietPintu) { Folk.say(['Pintu', text]); return; }
    const sp = this.speaker(pl);
    if (sp) Folk.say([sp.name, text]);
  },
  lookAtPlayer(pl, w, dt) {
    const all = [...(pl.npcs || []), ...(pl.watchers || [])];
    for (const p of all) {
      if (!p || p.off || p.leaving) continue;
      p.go = (p.go || 0) * max(0, 1 - dt * 8);
      p.swing = max(0, (p.swing || 0) - dt * 4);
      const to = atan2(w.x - p.x, w.v - p.v);
      p.h = ang(p.h + cl(ang(to - p.h), -4.5 * dt, 4.5 * dt));
    }
  },
  clapback(pl, sport) {
    if (!this.active || this.clapCd > 0) return;
    this.clapCd = 1.8;
    if (this.stage < 1) this.stage = 1;
    const T = Talk.wrongSide;
    if (!T) return;
    const extra = sport === 'volleyball' ? T.clapbackVolley : T.clapbackBadm;
    const text = pl.withPintu ? this.pick(T.pintuFirst) : this.pick([...T.clapback, ...extra]);
    this.sayOne(pl, text, !!pl.withPintu);
  },
  /** Returns true while play is paused waiting for the player to walk back to their side. */
  tick(dt, w, cx, court, pl, opts) {
    this.clapCd = max(0, this.clapCd - dt);
    const T = Talk.wrongSide;
    const onCourtV = w.v >= court.v0 - 1.2 && w.v <= court.v1 + 1.2;
    const pastNet = onCourtV && w.x < cx - .35;
    const backEast = w.x >= cx + .45;

    if (!this.active) {
      if (pastNet) {
        this.graceT += dt;
        if (this.graceT >= .45) {
          this.active = true; this.graceT = 0; this.stayT = 0; this.stage = 0; this.count++;
          pl.charging = false; pl.charge = 0; pl.qte = null; pl.focusT = 0;
          opts.onReset?.();
          document.body.classList.remove('badminton-focus');
          if (this.count >= 4) {
            this.sayOne(pl, pl.withPintu ? this.pick(T.pintuWalkOff) : this.pick(T.walkOff), !!pl.withPintu);
            this.active = false;
            opts.onWalkOff?.();
            return true;
          }
          if (T) {
            let line;
            if (pl.withPintu) line = this.pick(T.pintuFirst);
            else if (this.count === 2) line = this.pick(T.repeat2);
            else if (this.count === 3) line = this.pick(T.repeat3);
            else line = this.pick([...T.first, ...(opts.sport === 'volleyball' ? T.firstVolley : [])]);
            this.sayOne(pl, line, !!pl.withPintu);
          }
          return true;
        }
      } else {
        this.graceT = max(0, this.graceT - dt * 2);
      }
      return false;
    }

    if (backEast) {
      const prevStage = this.stage;
      this.active = false; this.stayT = 0; this.graceT = 0; this.stage = 0;
      pl.serveDelay = max(pl.serveDelay || 0, .75);
      if (T && !pl.withPintu) {
        const pool = prevStage >= 3 ? T.return3 : prevStage >= 1 ? T.return12 : T.return0;
        this.sayOne(pl, this.pick(pool), false);
      }
      return false;
    }

    // Still on opponent's side: pause match & stare directly at the player
    this.stayT += dt;
    this.lookAtPlayer(pl, w, dt);
    if (T && !Folk.with) {
      if (this.stage < 2 && this.stayT >= 6.0) {
        this.stage = 2;
        const pool = pl.withPintu ? T.pintuFirst : [...T.linger2, ...(opts.sport === 'volleyball' ? T.linger2Volley : [])];
        this.sayOne(pl, this.pick(pool), !!pl.withPintu);
      } else if (this.stage < 3 && this.stayT >= 13.0) {
        this.stage = 3;
        if (!pl.withPintu && random() < .4 && pl.opps?.length >= 2 && T.linger3Pair?.length) {
          const [a, b] = T.linger3Pair[0];
          Folk.say([pl.opps[0].name, a], .3, [pl.opps[1].name, b]);
        } else {
          this.sayOne(pl, this.pick(pl.withPintu ? T.pintuFirst : T.linger3), !!pl.withPintu);
        }
      } else if (this.stayT >= 22.0) {
        this.sayOne(pl, pl.withPintu ? this.pick(T.pintuWalkOff) : this.pick(T.walkOff), !!pl.withPintu);
        this.active = false;
        opts.onWalkOff?.();
      }
    }
    return true;
  },
};

const Badminton = {
  CX: -33.5, CV: 4.2,
  VX: -33.5, VV: 14.5,
  NET_Y: 1.55,
  COURT: {x0: -39.6, x1: -27.4, v0: 1.2, v1: 7.2},
  PINTU_ACAD_RUN: [[-22.2, -4.45], [-9, -5.9], [12, -5.9], [24, -3.4]],
  MORNING: [360, 590], LUNCH: [780, 835], EVENING: [960, 1310],
  SESSIONS: {
    morning: {name: 'morning', start: 360, wind: 570, nomEnd: 585, hardEnd: 590, clearEnd: 602},
    lunch: {name: 'lunch', start: 780, wind: 815, nomEnd: 830, hardEnd: 835, clearEnd: 845},
    evening: {name: 'evening', start: 960, wind: 1290, nomEnd: 1305, hardEnd: 1310, clearEnd: 1322},
  },
  GEAR_SPOTS: [
    {id: 'startup_racket', kind: 'racket', x: -12.53, dy: .76, v: .59, h: .12, label: 'Badminton racket'},
    {id: 'startup_vball', kind: 'vball', x: -13.95, dy: 2.00, v: 1.76, h: 0, label: 'Volleyball', grabDy: 1.55},
    {id: 'sports_racket', kind: 'racket', x: -18.7, dy: .86, v: 12.75, h: 1.45, label: 'Badminton racket'},
    {id: 'sports_vball', kind: 'vball', x: -19.8, dy: .86, v: 12.75, h: 0, label: 'Volleyball'},
    {id: 'court_racket', kind: 'racket', x: -26.7, dy: 0, v: 4.1, h: .8, label: 'Badminton racket', court: true},
    {id: 'court_vball', kind: 'vball', x: -26.5, dy: 0, v: 14.4, h: 0, label: 'Volleyball', court: true},
  ],
  gearY(sp) { return (typeof Own !== 'undefined' && Own.place ? Court.ground(sp.x, sp.v, .6) : 0) + (sp.dy || 0); },
  gearGrabY(sp) { return (typeof Own !== 'undefined' && Own.place ? Court.ground(sp.x, sp.v, .6) : 0) + (sp.grabDy ?? sp.dy ?? 0); },
  takenGear: {racket: null, vball: null},
  pickupWalk: null, pickupCleanup: [], inviteWalk: null,
  WRAP_M: 590, WRAP_E: 1310,
  HOSTEL_EXIT: [[-26.2, 4.2], [-22.2, -4.45], [-9, -5.9], [12, -5.9], [40, -5.9]],
  COL_EXIT: [[-22.2, -4.45], [-9, -5.9], [2.5, -55]],
  doubles: false, rotateT: 42, rotIdx: 0,
  pintuPlays: false, eveColleagues: false, volleyOn: false,
  ready: false, cast: [], vcast: [], ball: null, vball: null, lastWin: '',
  grillNight: null, grillHaunt: false, grillStep: 0, grillUnlocked: false,
  lateGreetT: 12, lateGreeted: 0, queued: false, queueT: 0, queueBy: null,
  readyStepIn: false, play: null, pintuRun: null, pintuDone: false, lookUp: 0,
  cutInT: 0, stray: null, strayLob: null, rallyCount: 0,
  given: null, lightFixer: null, lightFixT: 0, lightYellT: 0, packCalled: false,

  init() {
    if (this.ready) return;
    this.ready = true;
    this.rollSession();
    const stu = (id, i, sx, sv, h, slot, side, watch = false, like = 'badminton') => {
      const w = Photos.someone(3200 + i * 11);
      return {
        id, name: 'Student', like, kind: 'person', plain: 3200 + i,
        x: sx, v: sv, y: 0, f: 0, h, hx: sx, hv: sv, hh: h,
        slot, side, watch, queue: false, go: 0, gait: random() * 3, eye: 0, off: true, leaving: false, wp: 0,
        swing: 0, role: 'student',
        look: {...w, grey: false, hair: w.hair === 'bald' ? 'short' : w.hair, wear: w.wear === 'saree' ? 'kurta' : w.wear === 'coat' ? 'shirt' : w.wear},
      };
    };
    const col = (id, look, sx, sv, h, slot, side, watch = false) => ({
      id, name: 'Colleague', like: 'badminton', kind: 'person', plain: 3400 + (watch ? 1 : 0),
      x: sx, v: sv, y: 0, f: 0, h, hx: sx, hv: sv, hh: h,
      slot, side, watch, queue: false, go: 0, gait: random() * 3, eye: 0, off: true, leaving: false, wp: 0,
      swing: 0, role: 'colleague', look,
    });
    // South Badminton court cast: 5 hostel students (active + waiting turn on sideline), 1 sitting watcher, 2 evening colleagues
    this.cast = [
      stu('bs0', 0, -36.8, 4.2, PI / 2, 0, -1),
      stu('bs1', 1, -29.8, 3.5, -PI / 2, 1, 1),
      stu('bs2', 2, -37.2, 2.5, PI / 2, 2, -1),
      stu('bs3', 3, -37.2, 5.9, PI / 2, 3, -1),
      stu('bs4', 4, -27.0, 1.3, -1.1, 4, 0, true),
      stu('bs_sit', 5, -34.1, -.15, 0, -1, 0, true),
      col('bc0', {she: true, hair: 'long', skin: '#b87f52', c: '#1e3d32', c2: '#2c4b72', wear: 'kurta', tall: .4}, -29.6, 5.3, -PI / 2, 5, 1, false),
      col('bc1', {she: true, hair: 'bun', skin: '#c48d60', c: '#d8a6b4', c2: '#efe3c6', wear: 'kurta', tall: .3}, -29.2, -.5, -.55, -1, 0, true),
    ];
    this.cast[5].sit = 'floor';
    // North Volleyball court cast: 6 hostel students (3v3) + 1 sideline watcher for joining/subbing out
    const vslots = this.volleySlots();
    this.vcast = vslots.map((sl, i) => stu('vs' + i, 10 + i, sl.x, sl.v, sl.h, i, sl.side, false, 'volleyball'));
    this.vcast.push(stu('vs_wait', 16, -26.5, 12.2, -1.15, -1, 0, true, 'volleyball'));
  },

  rollSession() {
    this.doubles = random() < .52;
    this.rotateT = 35 + random() * 20;
    this.volleyOn = random() < .28;
    this.pintuPlays = random() < .20;
    this.eveColleagues = random() < .72;
    this.ball = null;
    this.vball = null;
    // Staggered transitional departures (solo + small pairs) leaving final 2 players for singles threshold
    const plan = {
      bs_sit: [.5, 0], bc1: [2.0, 0], bs4: [3.2, 0],
      bs2: [6.5, -.42], bs3: [6.5, .42],
      bc0: [11.0, 0],
      bs0: [null, -.38], bs1: [null, .38],
      vs_wait: [1.0, 0],
      vs4: [6.0, -.42], vs5: [6.0, .42],
      vs2: [11.0, -.42], vs3: [11.0, .42],
      vs0: [null, -.38], vs1: [null, .38],
    };
    for (const p of [...this.cast, ...this.vcast]) {
      const e = plan[p.id];
      p.leaveOff = e ? e[0] : 4.0;
      p.pairOff = e ? e[1] : 0;
    }
  },

  sessionOf(m) {
    for (const s of Object.values(this.SESSIONS)) {
      if (m >= s.start && m < s.hardEnd) return s;
    }
    return null;
  },

  windowOf(m) {
    const s = this.sessionOf(m);
    return s ? s.name : '';
  },

  isWrapping(m) {
    for (const s of Object.values(this.SESSIONS)) {
      if (m >= s.hardEnd && m < s.clearEnd) return true;
    }
    return false;
  },

  courtSlots(doubles) {
    if (doubles) {
      return [
        {x: -36.8, v: 2.7, h: PI / 2, side: -1},
        {x: -36.8, v: 5.7, h: PI / 2, side: -1},
        {x: -29.8, v: 2.7, h: -PI / 2, side: 1},
        {x: -29.8, v: 5.7, h: -PI / 2, side: 1},
      ];
    }
    return [
      {x: -36.8, v: 4.2, h: PI / 2, side: -1},
      {x: -29.8, v: 4.2, h: -PI / 2, side: 1},
    ];
  },

  waitSpots() {
    return [
      [-27.0, 1.3],
      [-26.2, 3.1],
      [-27.2, 6.8],
      [-26.5, 5.2],
      [-25.3, 6.6],
      [-25.4, 1.6],
      [-28.6, 8.5],
      [-30.6, 8.7],
    ];
  },
  /** The two who only watch, until somebody gives them a racket. */
  sits: p => (p.id === 'bs_sit' || p.id === 'bc1') && !p.seat,

  volleySlots() {
    return [
      {x: -37.4, v: 12.2, h: PI / 2, side: -1},
      {x: -36.4, v: 14.5, h: PI / 2, side: -1},
      {x: -37.4, v: 16.8, h: PI / 2, side: -1},
      {x: -29.6, v: 12.2, h: -PI / 2, side: 1},
      {x: -30.6, v: 14.5, h: -PI / 2, side: 1},
      {x: -29.6, v: 16.8, h: -PI / 2, side: 1},
    ];
  },

  activeFolkPlayer(id, atKey) {
    if (typeof Folk === 'undefined' || !Folk.by || Court.host) return null; // these two play on the lawn
    const p = Folk.by[id];
    if (!p || p.off || p.path || p.legs?.length || p.at !== atKey || p.f !== 0) return null;
    if (p.rainRun || p.rainWait || p.rainSpot) return null;
    return p;
  },

  soundHit(x, v, isVolley, vol = .09) {
    if (typeof Night === 'undefined' || !Night.c || typeof Voice === 'undefined' || !Voice.on) return;
    if (!Folk.w || hypot(x - Folk.w.x, v - Folk.w.v) > 28) return;
    const o = Court.from(x, v, vol);
    if (isVolley) {
      Night.tone(o, 138, 72, .08, .22, {type: 'triangle', soft: .004});
    } else {
      Night.tone(o, 620, 210, .045, .16, {type: 'triangle', soft: .002});
      Night.rush(o, 2200, 1200, .03, .08, {q: 2.2, soft: .002});
    }
  },

  soundSmash(x, v) {
    if (typeof Night === 'undefined' || !Night.c || typeof Voice === 'undefined' || !Voice.on) return;
    const o = Court.from(x, v, .18);
    Night.tone(o, 920, 160, .07, .24, {type: 'sawtooth', soft: .001});
    Night.rush(o, 2800, 900, .06, .18, {q: 1.4, soft: .001});
  },

  soundNet(x, v, cord = false) {
    if (typeof Night === 'undefined' || !Night.c || typeof Voice === 'undefined' || !Voice.on) return;
    const o = Court.from(x, v, cord ? .09 : .13);
    Night.tone(o, cord ? 340 : 180, cord ? 220 : 88, cord ? .05 : .14, .18, {type: 'triangle', soft: .002});
    Night.rush(o, 1400, 620, cord ? .04 : .10, .11, {q: 1.8, soft: .002});
  },

  soundWhoosh(x, v, vol = .06) {
    if (typeof Night === 'undefined' || !Night.c || typeof Voice === 'undefined' || !Voice.on) return;
    const o = Court.from(x, v, vol);
    Night.rush(o, 1200, 420, .09, .09, {q: 1.3, soft: .012});
  },

  isBusyWith(p) {
    if (!p) return false;
    if (this.inviteWalk?.p === p) return true;
    if (this.pintuRun?.p === p) return true;
    if (this.given?.guest && this.given.p === p) return true;
    if (this.play && (this.play.npcs.includes(p) || this.play.watchers.includes(p))) return true;
    return false;
  },

  isCourtActive(p) {
    if (!p || p.off || p.path || p.legs?.length || p.rainRun || p.rainWait || p.rainSpot || p.queue) return false;
    if (typeof Weather !== 'undefined' && (Weather.rain || 0) >= .25) return false;
    if (typeof Folk !== 'undefined' && !Folk.here) return false;
    if (p.id === 'Pintu' && typeof Folk !== 'undefined' && Folk.pintuBlind?.()) return false;
    return (p.id === 'Dipu' && p.at === 'badmDipu' && p.f === 0)
      || (p.id === 'Pintu' && p.at === 'badmPintu' && p.f === 0 && this.pintuPlays && !p.badmPhone && this.pintuRun?.p !== p);
  },

  stepPintuRun(dt) {
    const run = this.pintuRun;
    if (!run || !run.p) return;
    const p = run.p;
    p.badmPhone = false;
    p.queue = false;
    p.swing = 0;
    const pt = this.PINTU_ACAD_RUN[run.wp];
    if (!pt) {
      p.at = 'class1';
      p.was = 'class1';
      p.sent = '';
      p.go = 0;
      p.to = undefined;
      this.pintuRun = null;
      return;
    }
    const dx = pt[0] - p.x, dv = pt[1] - p.v, d = hypot(dx, dv);
    if (d < .95) { run.wp++; return; }
    const to = atan2(dx, dv), spd = 2.65;
    p.h = ang(p.h + cl(ang(to - p.h), -6.5 * dt, 6.5 * dt));
    p.x += sin(p.h) * spd * dt;
    p.v += cos(p.h) * spd * dt;
    p.gait = (p.gait || 0) + spd * dt * 1.15;
    p.go = min(1.5, (p.go || 0) + (1.35 - (p.go || 0)) * min(1, dt * 8));
    p.y = Court.ground(p.x, p.v, .2);
  },

  startMatch(w, inviter, withPintu = false, pickup = false, orig = null) {
    if (!w || !Own.on || Own.L?.base !== 'nielit' || Haunt.on || w.f !== 0) return false;
    const m = typeof Sky !== 'undefined' ? Sky.shown() : 720;
    if ((!pickup && !this.windowOf(m)) || (typeof Weather !== 'undefined' && (Weather.rain || 0) >= .3) || (typeof Sky !== 'undefined' && Sky.powerOff())) return false;
    if (!this.ready) this.init();
    if (this.play) return true;
    if (typeof Bag !== 'undefined' && Bag.has('racket')) Bag.drop('racket');

    const colOn = (this.windowOf(m) === 'evening' && m < 1105) || this.windowOf(m) === 'lunch';
    const eligible = [];
    for (const p of this.cast) {
      if (this.sits(p) || p.leaving) continue;
      if (p.role === 'colleague' && !colOn) continue;
      if (p.off) {
        p.off = false; p.leaving = false; p.wp = 0; p.badmPhone = false;
        p.x = p.hx; p.v = p.hv; p.h = p.hh; p.y = Court.ground(p.x, p.v, .2);
      }
      eligible.push(p);
    }
    const dipu = this.activeFolkPlayer('Dipu', 'badmDipu');
    if (dipu && !eligible.includes(dipu)) eligible.unshift(dipu);
    if (this.given?.guest && !eligible.includes(this.given.p)) eligible.push(this.given.p);
    const pintu = withPintu && !Folk.pintuBlind?.() ? (Folk.by?.Pintu || null) : null;
    const forcePintu = !!(pintu && inviter === pintu && pickup);
    if (pintu && !pintu.off && (!pintu.path || forcePintu) && pintu.f === 0 && (!this.pintuDone || forcePintu)) {
      pintu.badmPhone = false;
      pintu.sit = false;
      pintu.path = null;
      const idx = eligible.indexOf(pintu);
      if (idx >= 0) eligible.splice(idx, 1);
      eligible.unshift(pintu);
    }
    const pintuIn = pintu && eligible[0] === pintu && (!this.pintuDone || forcePintu) ? pintu : null;
    if (inviter && inviter !== pintuIn && !eligible.includes(inviter)) {
      inviter.off = false; inviter.sit = false; inviter.badmPhone = false; inviter.path = null;
      eligible.unshift(inviter);
    }

    // Strictly lock format to whatever is live on court: no mode selection menu!
    const isDoubles = this.doubles && eligible.length >= 3;
    const order = eligible.slice();
    if (inviter && order.includes(inviter) && inviter !== pintuIn) {
      order.splice(order.indexOf(inviter), 1);
      order.splice(pintuIn ? 1 : 0, 0, inviter);
    }

    let partner = null, opps = [];
    if (isDoubles) {
      if (pintuIn) {
        partner = pintuIn;
        opps = order.filter(p => p !== pintuIn).slice(0, 2);
      } else {
        partner = order[0];
        opps = order.slice(1, 3);
      }
      // Put partner on east side north half; player on south half
      partner.side = 1; partner.queue = false; partner.hx = -29.6; partner.hv = 5.6; partner.hh = -PI / 2;
      partner.x = partner.hx; partner.v = partner.hv; partner.h = partner.hh; partner.y = Court.ground(partner.x, partner.v, .2);
      opps[0].side = -1; opps[0].queue = false; opps[0].hx = -36.8; opps[0].hv = 2.7; opps[0].hh = PI / 2;
      opps[1].side = -1; opps[1].queue = false; opps[1].hx = -36.8; opps[1].hv = 5.7; opps[1].hh = PI / 2;
    } else {
      opps = [order[0]];
      opps[0].side = -1; opps[0].queue = false; opps[0].hx = -36.8; opps[0].hv = 4.2; opps[0].hh = PI / 2;
    }
    for (const o of opps) { o.x = o.hx; o.v = o.hv; o.h = o.hh; o.y = Court.ground(o.x, o.v, .2); o.swing = 0; }
    if (partner) partner.swing = 0;

    const npcs = [...(partner ? [partner] : []), ...opps];
    const watchers = this.cast.filter(p => !p.off && !p.leaving && !npcs.includes(p));
    if (this.given?.guest && !npcs.includes(this.given.p)) watchers.push(this.given.p);
    this.given = null;
    if (dipu && !npcs.includes(dipu) && !watchers.includes(dipu)) watchers.push(dipu);
    const pintuSide = this.activeFolkPlayer('Pintu', 'badmPintu');
    if (pintuSide && !npcs.includes(pintuSide) && !watchers.includes(pintuSide)) watchers.push(pintuSide);
    const wSpots = this.waitSpots();
    let wi = 0;
    for (const q of watchers) {
      if (this.sits(q)) continue;
      q.queue = true; q.side = 0;
      const ws = wSpots[wi++ % wSpots.length];
      q.hx = ws[0]; q.hv = ws[1];
      // Clear anyone standing inside the court straight to the sideline so nobody lingers with their back to the match
      if (q.x > -40.2 && q.x < -27.0 && q.v > .8 && q.v < 7.6) {
        q.x = ws[0]; q.v = ws[1];
        q.h = atan2(this.CX - ws[0], this.CV - ws[1]);
        q.y = Court.ground(q.x, q.v, .2);
        q.go = 0; q.swing = 0;
      }
    }

    if (w.x > -26.8 || w.x < -33.2 || w.v < 1.0 || w.v > 7.4) {
      w.x = -29.6;
      w.v = isDoubles ? 2.7 : 4.2;
      w.h = -PI / 2;
      w.y = Court.ground(w.x, w.v, .2);
    }

    this.play = {
      pickup: !!pickup,
      invited: inviter || null,
      invitedOrig: orig || null,
      isDoubles, partner, opps, npcs, watchers,
      score: [0, 0], pointTo: 7, serverSide: 1,
      shuttle: {x: w.x - .4, y: 1.15, v: w.v, vx: 0, vy: 0, vv: 0, state: 'held', holder: 'me', lastHitBy: null, lastSide: 1, netFault: false, faultSide: 0, groundT: 0, picker: null, isSmash: false, tossTo: null, scoopT: 0, trail: []},
      swingT: 0, swingKind: '', swingSide: 1, swingHit: false,
      trickT: 0, trickKind: 0, bounceT: 0, offCourtT: 0,
      focusT: 0, focusCd: 0, focusMax: 2.8, focusCdMax: 8.0,
      charging: false, charge: 0, swingPower: .5, qte: null, hitStop: 0, qteFlash: 0, slowFxVal: 0, perfFxVal: 0, whiffCd: 0,
      myMisses: 0, badOffered: false, crossedT: 0,
      hogStreak: 0, poaches: 0, partnerAnger: 0, partnerSteal: false,
      squabbleT: 0, withPintu: !!pintuIn, pintuLines: 0, pintuExiting: false, pintuPhoneT: 0,
      rallyHits: 0, serveDelay: 0, pendingSay: '', pendingWho: null,
    };
    this.queued = false; this.readyStepIn = false; this.stray = null; this.strayLob = null; this.ball = null;
    SportDive.reset();
    WrongSide.reset();
    document.body.classList.add('playing-badminton');
    document.body.classList.remove('badminton-focus');
    this.focusHud();
    this.powerHud();
    this.qteHud(null);
    const switched = SportDive.lastLeft?.sport === 'volleyball' && (performance.now() - SportDive.lastLeft.at) < 25000;
    if (switched) SportDive.lastLeft = null;
    if (pintuIn) {
      if (typeof Folk !== 'undefined' && Folk.unseen?.courtAsked) {
        Folk.unseen.courtAsked = false;
        Folk.say(['Pintu', 'You asked whom before joining, bro? A ghost? Haha… serve.']);
      } else {
        // Pintu starts quiet — just one quick Indian-English nod
        Folk.say(['Pintu', 'Serve, bro.']);
      }
      this.play.pintuLines++;
    } else if (typeof Folk !== 'undefined' && Folk.unseen?.courtAsked && (partner || opps[0])) {
      Folk.unseen.courtAsked = false;
      const speaker = (isDoubles && partner && partner.id !== 'Pintu') ? partner : (opps[0] || partner);
      Folk.say([speaker.name, 'You asked whom before joining? A ghost? Haha… okay, your serve!']);
    } else if (switched && opps[0] && typeof Talk !== 'undefined' && Talk.sportSwitch) {
      Folk.say([opps[0].name, this.pickFresh('swB', Talk.sportSwitch.abandonedVolley)]);
    } else if (opps[0]) {
      Folk.say([opps[0].name, 'Your serve!']);
    }
    return true;
  },

  /** Whoever is near enough to take over; on the court one has to look at them, there Space is for the game. */
  receiver(w, pl, onCourt, inAir, more = []) {
    if (onCourt && inAir) return null;
    const near = new Set([...pl.watchers, ...more, ...(Folk.all || [])]);
    let best = null, least = Infinity;
    for (const q of near) {
      if (q.off || q.leaving || q.f || pl.npcs.includes(q) || this.pintuRun?.p === q || q.rainRun || q.runs || (q.id === 'Pintu' && Folk.pintuBlind?.())) continue;
      const [x, v] = Court.host && Folk.all?.includes(q) && !pl.watchers.includes(q) ? Court.in(q.x, q.v) : [q.x, q.v];
      const d = hypot(x - w.x, v - w.v), off = abs(ang(atan2(x - w.x, v - w.v) - w.h));
      if (d > 2.6 || (onCourt && off > .5)) continue;
      if (d + off < least) { least = d + off; best = {q, p: [x, q.y + (q.sit ? .95 : 1.35), v]}; }
    }
    return best;
  },

  handoverOffer(w) {
    const pl = this.play;
    if (!pl || !w || Folk.with || pl.pintuExiting) return null;
    const to = this.receiver(w, pl, w.x <= -27.8 && w.v >= 1.4 && w.v <= 7.0, pl.shuttle.state === 'flight', this.cast);
    return to && {p: to.p, text: 'Hand over racket', do: () => this.handOver(w, to.q)};
  },

  /** The one who got the racket plays on, until the next change of players. */
  give(p) {
    const guest = !!Folk.all?.includes(p);
    if (!guest && !this.cast.includes(p)) return;
    if (this.sits(p)) p.seat = [p.hx, p.hv, p.hh];
    if (this.lightFixer === p) this.lightFixer = null;
    if (guest) { p.path = null; p.legs = []; p.job = null; p.chair = null; p.go = 0; p.swing = 0; }
    p.sit = false; p.queue = false; p.leaving = false;
    p.hx = -29.6; p.hv = 4.2; p.hh = -PI / 2;
    p.x = p.hx; p.v = p.hv; p.h = p.hh; p.y = Court.ground(p.x, p.v, .2);
    this.given = {p, guest};
    this.rotateT = 40;
  },
  giveBack() {
    const g = this.given; this.given = null;
    if (g?.guest) { const p = g.p; p.at = ''; p.path = null; p.legs = null; p.go = 0; p.swing = 0; p.queue = false; }
  },

  handOver(w, receiver, quiet = false) {
    const pl = this.play;
    if (!pl) return;
    const [us, them] = pl.score;
    const almostWin = (us >= pl.pointTo - 2 && us > them) || (us >= 4 && us - them >= 2);
    const playingBad = (them - us >= 3) || (pl.myMisses >= 3 && them >= us);
    const closeGame = abs(us - them) <= 1 && (us + them >= 4);
    const watchCand = pl.watchers.filter(q => !q.off && !q.leaving && !this.sits(q) && q.id !== 'Pintu');
    const m = typeof Sky !== 'undefined' ? Sky.shown() : 720;
    const rec = receiver || watchCand.slice().sort((a, b) => hypot(a.x - (w?.x ?? this.CX), a.v - (w?.v ?? this.CV)) - hypot(b.x - (w?.x ?? this.CX), b.v - (w?.v ?? this.CV)))[0] || pl.partner || pl.opps[0];
    const reactNpc = almostWin
      ? (pl.isDoubles && pl.partner && pl.partner.id !== 'Pintu' ? pl.partner : pl.opps.find(p => p.id !== 'Pintu') || rec)
      : (rec && rec.id !== 'Pintu' ? rec : pl.partner && pl.partner.id !== 'Pintu' ? pl.partner : pl.opps.find(p => p.id !== 'Pintu'));
    const near = rec && !pl.npcs.includes(rec);

    SportDive.lastLeft = {sport: 'badminton', at: performance.now()};
    this.endMatch('handover');

    if (near && this.windowOf(m)) {
      this.rotIdx++;
      this.give(rec);
    }

    if (!quiet && !Folk.with && !Folk.now) {
      if (pl.withPintu) {
        Folk.say(['Pintu', 'Okay, I am also going then.']);
      } else if (almostWin) {
        const pool = pl.isDoubles && pl.partner ? Talk.badmintonPlay.handoverWinTeam : Talk.badmintonPlay.handoverWinOpp;
        if (reactNpc) Folk.say([reactNpc.name, this.pickFresh('hoWin', pool)]);
      } else if (playingBad) {
        if (reactNpc) Folk.say([reactNpc.name, this.pickFresh('hoBad', Talk.badmintonPlay.handoverBad)]);
      } else if (closeGame) {
        if (reactNpc) Folk.say([reactNpc.name, this.pickFresh('hoClose', Talk.badmintonPlay.handoverClose)]);
      } else {
        if (reactNpc) Folk.say([reactNpc.name, this.pickFresh('hoEarly', Talk.badmintonPlay.handoverEarly)]);
      }
    }
  },

  RAIN_SLOTS: [[-2.9, -6.3], [-.9, -6.7], [.9, -6.8], [2.7, -6.4], [4.4, -6.6], [6.0, -5.8], [6.5, -5.0], [3.6, -3.5], [-.4, -4.3], [2.4, -4.5], [-2.5, -4.4], [5.1, -3.5]],
  RAIN_MID: [2.0, -5.2],
  rainHuddle: false,
  startRainShelter() {
    if (Court.host) { Court.runIn(); return; }
    this.rainHuddle = true;
    const all = [...this.cast, ...this.vcast];
    let idx = 0;
    for (const p of all) {
      if (p.off || p.leaving) continue;
      if (p.rainSpot) { idx++; continue; }
      const xy = this.RAIN_SLOTS[idx++ % this.RAIN_SLOTS.length];
      p.sit = false; p.queue = false; p.swing = 0; p.badmPhone = false; p.jumpY = 0; p.vPose = '';
      p.rainRun = true; p.rainWait = false; p.rainSpot = xy;
      p.rainWay = [[-22.2, -4.45], [-9.0, -5.9], xy];
      p.rainWp = p.x > -14 ? 2 : p.x > -24 ? 1 : 0;
    }
  },
  onRainClear() {
    if (!this.rainHuddle) return;
    this.rainHuddle = false;
    for (const p of [...this.cast, ...this.vcast]) {
      p.rainRun = false; p.rainWait = false; p.rainSpot = null; p.rainWay = null; p.rainWp = 0;
      if (p.id === 'bs_sit') p.sit = 'floor';
    }
  },
  stepRainShelter(dt, w) {
    let any = false;
    for (const p of [...this.cast, ...this.vcast]) {
      if (p.off || !p.rainSpot) continue;
      any = true;
      p.swing = max(0, (p.swing || 0) - dt * 3);
      if (p.rainRun && p.rainWay) {
        const pt = p.rainWay[p.rainWp];
        if (!pt) { p.rainRun = false; p.rainWait = true; continue; }
        const dx = pt[0] - p.x, dv = pt[1] - p.v, d = hypot(dx, dv);
        if (d < .65) {
          p.rainWp++;
          if (p.rainWp >= p.rainWay.length) { p.rainRun = false; p.rainWait = true; p.go = 0; }
          continue;
        }
        const to = atan2(dx, dv), spd = 2.8;
        p.h = ang(p.h + cl(ang(to - p.h), -5.5 * dt, 5.5 * dt));
        p.x += sin(p.h) * spd * dt; p.v += cos(p.h) * spd * dt;
        p.gait = (p.gait || 0) + spd * dt;
        p.go = (p.go || 0) + (min(1, spd / 1.4) - (p.go || 0)) * min(1, dt * 7);
        p.y = Court.ground(p.x, p.v, p.y + .2);
      } else {
        p.go += -p.go * min(1, dt * 7);
        const talk = typeof Folk !== 'undefined' && Folk.with?.g?.includes(p);
        const to = talk ? atan2(w.x - p.x, w.v - p.v) : atan2(this.RAIN_MID[0] - p.x, this.RAIN_MID[1] - p.v);
        p.h = ang(p.h + cl(ang(to - p.h), -(talk ? 5.5 : 2.2) * dt, (talk ? 5.5 : 2.2) * dt));
      }
    }
    if (!any) this.rainHuddle = false;
  },

  endMatch(reason) {
    const pl = this.play;
    if (!pl) return;
    if (reason === 'leave') {
      this.handOver(Folk.w, null);
      return;
    }
    this.play = null;
    this.ball = null;
    SportDive.reset();
    WrongSide.reset();
    document.body.classList.remove('playing-badminton');
    document.body.classList.remove('badminton-focus');
    const fe = document.getElementById('badm-focus');
    if (fe) fe.classList.remove('show', 'active', 'cooling');
    this.powerHud();
    this.qteHud(null);
    const keepForRain = reason === 'rain';
    for (const p of [...pl.npcs, ...pl.watchers]) {
      p.queue = false;
      p.swing = 0;
      p.badmPhone = false;
      if (p._courtWalk) {
        if (pl.invitedOrig) Object.assign(p, pl.invitedOrig);
        p._courtWalk = false;
      } else if (typeof Folk !== 'undefined' && Folk.all?.includes(p)) {
        p.at = ''; p.path = null; p.legs = null; p.go = 0;
      } else if (pl.pickup && !p.off && !keepForRain) {
        p.leaving = true; p.wp = 0; p.pairOff = (random() - .5) * .6;
      }
    }
    if (keepForRain) { this.startRainShelter(); return; }
    if (pl.pickup) {
      this.pickupCleanup = [...this.pickupCleanup, ...pl.npcs.filter(p => p.leaving && !Folk.all?.includes(p))];
    }
  },

  slowFx() {
    const pl = this.play;
    if (!pl) return [0, 0];
    const calm = typeof Haunt !== 'undefined' && Haunt.calm;
    return [pl.slowFxVal * (calm ? .45 : 1), pl.perfFxVal * (calm ? .40 : 1)];
  },

  soundFocus(on) {
    if (typeof Night === 'undefined' || !Night.c || typeof Voice === 'undefined' || !Voice.on) return;
    const w = Folk.w || {x: this.CX, v: this.CV};
    const o = Court.from(w.x, w.v, on ? .18 : .11);
    Night.tone(o, on ? 260 : 180, on ? 96 : 300, on ? .32 : .20, on ? .24 : .14, {type: 'sine', soft: .02});
  },

  soundPerfectSmash(x, v) {
    if (typeof Night === 'undefined' || !Night.c || typeof Voice === 'undefined' || !Voice.on) return;
    const o = Court.from(x, v, .24);
    Night.tone(o, 1180, 120, .09, .30, {type: 'sawtooth', soft: .001});
    Night.rush(o, 3600, 720, .08, .22, {q: 1.2, soft: .001});
    Night.tone(o, 880, 1320, .14, .18, {type: 'sine', soft: .004, at: .02});
  },

  onFocus(w) {
    const pl = this.play;
    if (!pl || pl.pintuExiting || pl.focusT > 0 || pl.focusCd > 0) return false;
    const s = pl.shuttle;
    if (!pl.qte && s.state === 'flight' && !s.tossTo && !s.netFault && s.lastHitBy !== 'me' && hypot(s.x - w.x, s.v - w.v) < 4.2 && s.y >= .85) {
      return this.onSmashPress(w);
    }
    pl.focusT = pl.focusMax;
    document.body.classList.add('badminton-focus');
    this.soundFocus(true);
    this.focusHud();
    return true;
  },

  powerHud() {
    const el = document.getElementById('badm-power');
    if (!el) return;
    const pl = this.play;
    if (!pl || !pl.charging) { el.classList.remove('show', 'high', 'max'); return; }
    el.classList.add('show');
    el.classList.toggle('high', pl.charge >= .60 && pl.charge < .92);
    el.classList.toggle('max', pl.charge >= .92);
    const p = cl(pl.charge).toFixed(3);
    el.style.setProperty('--p', p);
    el.firstElementChild.style.transform = `scaleX(${p})`;
  },

  qteHud(mode, u = 0) {
    const el = document.getElementById('badm-qte');
    if (!el) return;
    if (!mode) {
      el.hidden = true;
      el.classList.remove('in-sweet', 'perfect', 'good', 'miss');
      return;
    }
    el.hidden = false;
    if (mode === 'run') {
      el.classList.remove('perfect', 'good', 'miss');
      const r = cl(46 - (46 - 12) * u, 12, 46);
      for (const elR of el.querySelectorAll('.q-ring,.q-ring-ink')) elR.setAttribute('r', r.toFixed(1));
      const inSweet = abs(u - (this.play?.qte?.sweet ?? .64)) <= (this.play?.qte?.perfectTol ?? .095);
      el.classList.toggle('in-sweet', inSweet);
      return;
    }
    el.classList.remove('in-sweet', 'perfect', 'good', 'miss');
    el.classList.add(mode);
  },

  cancelCharge() {
    const pl = this.play;
    if (!pl) return;
    pl.charging = false;
    pl.charge = 0;
    this.powerHud();
  },

  onSpaceDown(w, sprinting = false, side = 0, fwd = 0) {
    const pl = this.play;
    if (!pl || pl.pintuExiting) return;
    if (WrongSide.active) { WrongSide.clapback(pl, 'badminton'); return; }
    if (pl.qte) { this.resolveQte(w); return; }
    const ho = this.handoverOffer(w);
    if (ho) { ho.do(); return; }
    const s = pl.shuttle;
    if (s.state === 'ground' && hypot(s.x - w.x, s.v - w.v) < 2.15) {
      this.onSwing(w, false);
      return;
    }
    if (sprinting && hypot(side, fwd) > .15 && s.state === 'flight' && !s.tossTo && !s.netFault && s.lastHitBy !== 'me' && SportDive.cd <= 0 && !SportDive.active) {
      const dist = hypot(s.x - w.x, s.v - w.v);
      if (dist > 2.20 && dist < 4.35 && s.y < 1.95 && this.onDive(w, side, fwd)) return;
    }
    if (pl.whiffCd > 0) return;
    pl.charging = true;
    pl.charge = 0;
    this.powerHud();
  },

  onSpaceUp(w) {
    const pl = this.play;
    if (!pl || !pl.charging) return;
    const power = cl(pl.charge, 0, 1);
    pl.charging = false;
    pl.charge = 0;
    this.powerHud();
    if (WrongSide.active) { WrongSide.clapback(pl, 'badminton'); return; }
    const s = pl.shuttle;
    if (s.state === 'held' && s.holder === 'me') {
      pl.swingT = .32;
      pl.swingKind = 'hit';
      pl.swingHit = true;
      const fx = sin(w.h), fv = cos(w.h);
      s.x = w.x + fx * .52; s.v = w.v + fv * .52; s.y = 1.15;
      const lat = cl(fv / max(.35, abs(fx)), -1.4, 1.4);
      const tx = cl(-35.0 - power * 3.1, this.COURT.x0 + 1.25, this.CX - 1.2);
      const tv = cl(w.v + lat * 2.1, this.COURT.v0 + .55, this.COURT.v1 - .55);
      const loft = cl((this.lookUp - .06) / .48, 0, 1);
      this.launchShuttleTo(s, tx, tv, 'me', loft > .35 ? 'serve' : power >= .65 ? 'power' : 'serve', loft);
      pl.rallyHits = 1;
      pl.bounceT = 0;
      return;
    }
    this.onSwing(w, false, power);
  },

  onDive(w, side = 0, fwd = 0) {
    const pl = this.play;
    if (!pl || pl.pintuExiting || !w) return false;
    const s = pl.shuttle;
    if (s.state !== 'flight' || s.tossTo || s.netFault) return false;
    let dirX = 0, dirV = 0, rollDir = 1;
    if (hypot(side, fwd) < .15) {
      // Auto-aim toward incoming shuttle when no direction is held
      dirX = s.x - w.x; dirV = s.v - w.v;
      const sideDot = dirX * cos(w.h) - dirV * sin(w.h);
      rollDir = sideDot >= 0 ? 1 : -1;
    } else {
      const a = sin(w.h), b = cos(w.h);
      dirX = a * fwd + b * side;
      dirV = b * fwd - a * side;
      rollDir = abs(side) > .1 ? (side > 0 ? 1 : -1) : 1;
    }
    const clutchSlow = s.state === 'flight' && !s.tossTo && !s.netFault && s.lastHitBy !== 'me' && s.y < 1.45 && s.vy < .4 && pl.focusCd <= 0 && !pl.qte;
    const ok = SportDive.trigger(w, dirX, dirV, rollDir, clutchSlow);
    if (ok && clutchSlow) {
      pl.charging = false; pl.charge = 0; this.powerHud();
      pl.focusCd = max(pl.focusCd, 3.5);
      document.body.classList.add('badminton-focus');
      this.soundFocus(true);
    }
    return ok;
  },

  onSmashPress(w) {
    const pl = this.play;
    if (!pl || pl.pintuExiting) return;
    if (WrongSide.active) { WrongSide.clapback(pl, 'badminton'); return; }
    if (pl.qte) { this.resolveQte(w); return; }
    const s = pl.shuttle;
    if ((s.state === 'ground' && hypot(s.x - w.x, s.v - w.v) < 2.15) || (s.state === 'held' && s.holder === 'me')) {
      this.onSwing(w, false, .5);
      return;
    }
    if (s.state === 'flight' && !s.tossTo && !s.netFault && s.lastHitBy !== 'me' && pl.focusCd <= 0 && hypot(s.x - w.x, s.v - w.v) < 4.2 && s.y >= .85) {
      pl.charging = false; pl.charge = 0; this.powerHud();
      pl.qte = {t: 0, dur: 1.15, sweet: .64, perfectTol: .095, goodTol: .21};
      document.body.classList.add('badminton-focus');
      this.soundFocus(true);
      this.qteHud('run', 0);
      return;
    }
    this.onSwing(w, true, 1);
  },

  resolveQte(w, expired = false) {
    const pl = this.play;
    if (!pl || !pl.qte) return;
    const q = pl.qte;
    pl.qte = null;
    pl.focusT = 0;
    pl.focusCd = pl.focusCdMax;
    document.body.classList.remove('badminton-focus');
    this.focusHud();

    const s = pl.shuttle;
    const err = expired ? 1 : abs(q.t / q.dur - q.sweet);
    const fx = sin(w.h), fv = cos(w.h);
    const lat = cl(fv / max(.35, abs(fx)), -1.5, 1.5);
    const tx = cl(-36.9 + (random() - .5) * 1.1, this.COURT.x0 + .60, this.CX - 1.2);
    const tv = cl(s.v + lat * 2.3, this.COURT.v0 + .50, this.COURT.v1 - .50);

    pl.swingT = .32;
    pl.swingKind = 'smash';
    pl.swingHit = true;
    pl.swingSide = 1;
    if (typeof Sprint !== 'undefined') Sprint.val = max(0, Sprint.val - .14);

    const hitDist = hypot(s.x - w.x, s.v - w.v);
    const inReach = hitDist <= 2.65 && s.y >= .65 && s.y <= 3.15 && ((s.x - w.x) * fx + (s.v - w.v) * fv > -1.1);
    if (err <= q.perfectTol && s.state === 'flight' && !s.netFault && inReach) {
      pl.hitStop = (typeof Haunt !== 'undefined' && Haunt.calm) ? 0 : .09;
      pl.qteFlash = .45;
      pl.perfFxVal = 1.0;
      this.qteHud('perfect');
      this.launchShuttleTo(s, tx, tv, 'me', 'perfectSmash');
      this.soundPerfectSmash(s.x, s.v);
      pl.rallyHits++;
    } else if (err <= q.goodTol && s.state === 'flight' && !s.netFault && inReach) {
      pl.qteFlash = .36;
      pl.perfFxVal = .45;
      this.qteHud('good');
      this.launchShuttleTo(s, tx, tv, 'me', 'smash');
      pl.rallyHits++;
    } else {
      pl.qteFlash = .30;
      this.qteHud('miss');
      if (s.state === 'flight' && !s.netFault && inReach) {
        this.launchShuttleTo(s, this.CX, tv, 'me', 'net');
      } else {
        this.soundWhoosh(w.x, w.v, .08);
      }
    }
  },

  focusHud() {
    const el = document.getElementById('badm-focus');
    if (!el) return;
    const pl = this.play;
    if (!pl) { el.classList.remove('show', 'active', 'cooling'); return; }
    el.classList.add('show');
    const active = pl.focusT > 0 || !!pl.qte;
    const cooling = !active && pl.focusCd > 0;
    el.classList.toggle('active', active);
    el.classList.toggle('cooling', cooling);
    const frac = pl.qte ? (1 - pl.qte.t / pl.qte.dur) : active ? pl.focusT / pl.focusMax : cooling ? 1 - pl.focusCd / pl.focusCdMax : 1;
    const p = cl(frac).toFixed(3);
    el.style.setProperty('--p', p);
    el.firstElementChild.style.transform = `scaleX(${p})`;
  },

  predictLanding(s) {
    let x = s.x, y = s.y, v = s.v, vx = s.vx, vy = s.vy, vv = s.vv;
    const dt = .035, k = .72, G = 9.2;
    for (let i = 0; i < 125; i++) {
      const drag = exp(-k * dt);
      vx *= drag; vv *= drag;
      vy = max(vy - G * dt, -6.8);
      x += vx * dt; y += vy * dt; v += vv * dt;
      if (y <= 1.05 && vy < 0) return {x, v, y: max(.3, y), t: i * dt};
      if (y <= .04) return {x, v, y: .04, t: i * dt};
    }
    return {x, v, y: max(.04, y), t: 3.15};
  },

  /** Exact drag-compensated ballistic solver so shots land accurately inside the court and follow upward aim for high floating lobs. */
  launchShuttleTo(s, tx, tv, fromP, kind = 'clear', loft = 0) {
    const d = hypot(tx - s.x, tv - s.v) || 1;
    const k = .72, G = 9.2;
    let T = .95, yEnd = .50, isSmash = false, isPerfect = false;
    if (kind === 'serve') { T = cl(.88 + d * .045, .95, 1.25); yEnd = .55; }
    else if (kind === 'clear') { T = cl(.82 + d * .042, .90, 1.20); yEnd = .50; }
    else if (kind === 'drive') { T = cl(.46 + d * .032, .52, .72); yEnd = .65; }
    else if (kind === 'power') { T = cl(.42 + d * .028, .48, .64); yEnd = .42; }
    else if (kind === 'drop') { T = cl(.68 + d * .04, .72, .92); yEnd = .35; }
    else if (kind === 'smash') { T = cl(.32 + d * .025, .36, .52); yEnd = .15; isSmash = true; }
    else if (kind === 'perfectSmash') { T = cl(.26 + d * .020, .28, .38); yEnd = .12; isSmash = true; isPerfect = true; }
    else if (kind === 'net') { T = .45; yEnd = .25; }
    else if (kind === 'toss') { T = cl(.68 + d * .04, .72, 1.05); yEnd = 1.15; }

    // Aiming higher lofts the shuttle into a towering floating arc while still landing accurately inside the court
    const lo = (loft > 0 && kind !== 'net' && kind !== 'toss' && !isSmash) ? cl(loft, 0, 1) : 0;
    if (lo > 0) T = cl(T + lo * .78, T, 1.95);

    // Ensure non-net, non-toss shots crossing the net clear NET_Y cleanly without flying overhead
    if (kind !== 'net' && kind !== 'toss' && ((s.x < this.CX && tx > this.CX) || (s.x > this.CX && tx < this.CX))) {
      const fNet = cl((this.CX - s.x) / ((tx - s.x) || 1e-6), .05, .95);
      for (let i = 0; i < 4; i++) {
        const tNet = -Math.log(max(1e-4, 1 - fNet * (1 - exp(-k * T)))) / k;
        const vyTry = (yEnd - s.y + .5 * G * T * T) / T;
        const yNet = s.y + vyTry * tNet - .5 * G * tNet * tNet;
        if (yNet >= this.NET_Y + (isSmash ? .06 : .18)) break;
        T = min(1.95, T + .10);
      }
    }

    const denom = max(1e-4, 1 - exp(-k * T));
    const factor = k / denom;
    const vyMax = 6.2 + lo * 3.2;
    s.vx = (tx - s.x) * factor;
    s.vv = (tv - s.v) * factor;
    s.vy = min(vyMax, (yEnd - s.y + .5 * G * T * T) / T);
    s.isSmash = isSmash;
    s.isPerfect = isPerfect;
    s.netFault = false;
    s.faultSide = 0;
    s.state = 'flight';
    s.holder = null;
    s.trail = [];
    s.lastHitBy = fromP;
    s.lastSide = fromP === 'me' ? 1 : (fromP?.side || -1);
    if (isPerfect) { /* caller plays soundPerfectSmash */ }
    else if (isSmash) this.soundSmash(s.x, s.v);
    else this.soundHit(s.x, s.v, false, kind === 'drop' ? .07 : kind === 'power' ? .16 : .12);
  },

  onSwing(w, smash = false, power = .5) {
    const pl = this.play;
    if (!pl || pl.pintuExiting) return;
    if (WrongSide.active) { WrongSide.clapback(pl, 'badminton'); return; }
    const s = pl.shuttle;

    // 1. Ground scoop & toss straight off the ground with the racket
    if (s.state === 'ground' && hypot(s.x - w.x, s.v - w.v) < 2.15) {
      pl.swingT = .32;
      pl.swingKind = 'scoop';
      pl.swingHit = true;
      s.picker = null;
      if (pl.serverSide === 1) {
        s.state = 'scoop';
        s.scoopT = .32;
        s.holder = 'me';
        this.soundWhoosh(w.x, w.v, .08);
      } else {
        const opp = pl.opps[0];
        if (opp) {
          s.tossTo = opp;
          this.launchShuttleTo(s, opp.x, opp.v, 'me', 'toss');
        }
      }
      return;
    }

    // 2. Player serve when holding shuttle
    if (s.state === 'held' && s.holder === 'me') {
      pl.swingT = .32;
      pl.swingKind = 'hit';
      pl.swingHit = true;
      const fx = sin(w.h), fv = cos(w.h);
      s.x = w.x + fx * .52; s.v = w.v + fv * .52; s.y = 1.15;
      // Steer serve cleanly inside West court based on look direction
      const lat = cl(fv / max(.35, abs(fx)), -1.4, 1.4);
      const tx = -36.5 + (random() - .5) * .9;
      const tv = cl(w.v + lat * 2.1, this.COURT.v0 + .55, this.COURT.v1 - .55);
      this.launchShuttleTo(s, tx, tv, 'me', 'serve');
      pl.rallyHits = 1;
      pl.bounceT = 0;
      return;
    }

    // 3. Normal active swing or overhead smash
    if (pl.swingT > .10 || pl.whiffCd > 0) return;
    if (smash && typeof Sprint !== 'undefined') Sprint.val = max(0, Sprint.val - .15);
    pl.swingT = .32;
    pl.swingKind = smash ? 'smash' : 'hit';
    pl.swingPower = cl(power, 0, 1);
    pl.swingHit = false;
    // Pick forehand/backhand based on shuttle side relative to facing
    const sideDot = (s.x - w.x) * cos(w.h) - (s.v - w.v) * sin(w.h);
    pl.swingSide = sideDot >= 0 ? 1 : -1;
    this.soundWhoosh(w.x, w.v, smash ? .10 : .07);
  },

  onTrick(w) {
    const pl = this.play;
    if (!pl || pl.swingT > 0 || pl.trickT > 0 || pl.pintuExiting) return;
    const s = pl.shuttle;
    if (s.state === 'held' && s.holder === 'me') {
      pl.bounceT = 1.15;
      pl.trickT = .55;
      pl.trickKind = 0;
      this.soundHit(w.x, w.v, false, .06);
    } else {
      pl.trickKind = pl.trickKind === 1 ? 2 : 1;
      pl.trickT = .62;
      this.soundWhoosh(w.x, w.v, .05);
    }
  },

  speakScore(pl, reason, loserSide, w) {
    const [us, them] = pl.score;
    const call = us === them ? `${us} all.` : us > them ? `${us}–${them}, ours.` : `${them}–${us}, theirs.`;
    const matchPt = (us === pl.pointTo - 1 || them === pl.pointTo - 1) && us !== them ? ' Match point!' : '';
    const talkers = pl.npcs.filter(p => p.id !== 'Pintu');
    const watcher = pl.watchers.find(p => !p.off && !p.leaving && p.id !== 'Pintu');

    // Random human squabble (~20%) when not playing Pintu's quiet round
    if (!pl.withPintu && random() < .20 && pl.npcs.length >= 2 && !Folk.now && !Folk.lines.length) {
      const a = talkers[0] || pl.npcs[0];
      const b = talkers[1] || pl.opps[0] || a;
      const ww = watcher || b;
      const sq = this.pick(Talk.badmintonPlay.squabbles);
      const lines = sq.map(([role, txt]) => [role === 'a' ? a.name : role === 'b' ? b.name : ww.name, txt]);
      pl.squabbleT = 2.8;
      Folk.say(...lines);
      return;
    }

    if (Folk.now || Folk.lines.length) return;
    // Pintu mostly stays silent — only 1 short quiet reaction per round
    if (pl.withPintu && pl.pintuLines < 2 && random() < .22 && pl.opps[0]?.id !== 'Pintu') {
      pl.pintuLines++;
      Folk.say(['Pintu', this.pick(Talk.badmintonPlay.pintuQuiet)]);
      return;
    }

    if (reason === 'missedOwn' && pl.partner && pl.partner.id !== 'Pintu') {
      Folk.say([pl.partner.name, `${this.pickFresh('missedOwn', Talk.badmintonPlay.missedOwnSide)} ${call}${matchPt}`]);
      return;
    }

    let prefix = '';
    if (reason === 'net' && loserSide === 1) prefix = this.pickFresh('pnet', Talk.badmintonPlay.playerNet) + ' ';
    else if (reason === 'net') prefix = this.pickFresh('net', pl.onVolleyCourt ? Talk.badmintonPlay.netBanterVolley : Talk.badmintonPlay.netBanter) + ' ';
    else if (reason === 'out') prefix = this.pickFresh('out', Talk.badmintonPlay.outBanter) + ' ';
    else if (reason === 'miss' && loserSide === -1 && random() < .65) prefix = this.pickFresh('miss', Talk.badmintonPlay.missBanter) + ' ';

    const sayByMe = random() < .35 && !(reason === 'net' && loserSide === 1);
    const speaker = sayByMe ? 'Me' : (this.pick(talkers.length ? talkers : pl.npcs)?.name || 'Student');
    Folk.say([speaker, `${prefix}${call}${matchPt}`]);

    if (watcher && random() < .28) {
      Folk.say(.35, [watcher.name, this.pick(Talk.badmintonPlay.sidelineReact)]);
    }
  },

  resolvePoint(w) {
    const pl = this.play;
    if (!pl) return;
    const s = pl.shuttle;
    let loserSide = 1, reason = 'in';
    if (s.netFault) {
      loserSide = s.faultSide || s.lastSide || 1;
      reason = 'net';
    } else if (s.x < this.COURT.x0 || s.x > this.COURT.x1 || s.v < this.COURT.v0 || s.v > this.COURT.v1) {
      loserSide = s.lastSide || 1;
      reason = 'out';
    } else {
      loserSide = s.x < this.CX ? -1 : 1;
      reason = s.isSmash || pl.rallyHits >= 2 ? 'miss' : 'in';
    }
    const winSide = loserSide === 1 ? -1 : 1;
    if (winSide === 1) { pl.score[0]++; pl.myMisses = 0; }
    else { pl.score[1]++; pl.myMisses++; }
    pl.serverSide = winSide;
    pl.rallyHits = 0;

    const [us, them] = pl.score;
    const won = (us >= pl.pointTo && us - them >= 2) || us >= pl.pointTo + 2;
    const lost = (them >= pl.pointTo && them - us >= 2) || them >= pl.pointTo + 2;
    if (won || lost) {
      const msg = won ? `Game! ${us}–${them}, nice match!` : `Game! ${them}–${us}, good game!`;
      const sp = pl.opps.find(p => p.id !== 'Pintu') || pl.partner || pl.opps[0];
      if (!Folk.now) Folk.say([sp ? sp.name : 'Student', msg]);
      if (pl.withPintu) {
        const pintu = pl.npcs.find(p => p.id === 'Pintu');
        if (pintu) {
          pl.pintuExiting = true;
          pl.pintuPhoneT = 2.0;
          pintu.badmPhone = true;
          if (!Folk.now && Talk.badmintonPlay.pintuCall) Folk.say(['Pintu', this.pick(Talk.badmintonPlay.pintuCall)]);
          return;
        }
      }
      pl.score = [0, 0];
      pl.myMisses = 0; pl.badOffered = false;
      pl.hogStreak = 0; pl.poaches = 0; pl.partnerAnger = 0; pl.partnerSteal = false;
      return;
    }

    // Proactive tag-out offer when the player is losing badly or missing repeatedly
    if (!pl.badOffered && !pl.withPintu && !Folk.with && !Folk.now && ((them - us >= 3) || (pl.myMisses >= 3 && them >= 3))) {
      const offerer = (pl.isDoubles && pl.partner && pl.partner.id !== 'Pintu')
        ? pl.partner
        : pl.watchers.find(q => !q.off && !q.leaving && !this.sits(q) && q.id !== 'Pintu');
      if (offerer) {
        pl.badOffered = true;
        const line = this.pickFresh('badOffer', Talk.badmintonPlay.badPlayOffer);
        Folk.faces(offerer, w, 12, [offerer.name, line]);
        return;
      }
    }

    const missedOwn = pl.isDoubles && pl.partner && pl.partner.id !== 'Pintu'
      && loserSide === 1 && !s.netFault
      && s.x >= this.CX && s.x <= this.COURT.x1 && s.v >= this.COURT.v0 && s.v < 4.25
      && (pl.crossedT > 0 || w.v > 4.65);
    if (missedOwn) reason = 'missedOwn';
    pl.crossedT = 0;

    this.speakScore(pl, reason, loserSide, w);
  },

  stepPlay(dt, w, m, ok, wrapping) {
    const pl = this.play;
    if (!ok || (!pl.pickup && wrapping) || w.f !== 0 || Haunt.on) {
      const wet = typeof Weather !== 'undefined' && (Weather.rain || 0) >= .25;
      this.endMatch(wet ? 'rain' : 'closed');
      return;
    }
    // Whoever was on the way home goes on; whoever comes only now waits beside the court
    for (const p of [...this.cast, ...this.vcast]) if (p.leaving && !p.off && !this.pickupCleanup.includes(p)) this.stepLeave(p, dt, p.role === 'colleague' ? this.COL_EXIT : this.HOSTEL_EXIT);
    for (const p of [this.activeFolkPlayer('Dipu', 'badmDipu'), this.activeFolkPlayer('Pintu', 'badmPintu')]) {
      if (!p || pl.npcs.includes(p) || pl.watchers.includes(p) || this.pintuRun?.p === p) continue;
      const free = this.waitSpots().find(s => !pl.watchers.some(q => !q.off && hypot(q.hx - s[0], q.hv - s[1]) < .5));
      if (!free) continue;
      p.queue = true; p.side = 0; p.swing = 0; [p.hx, p.hv] = free;
      pl.watchers.push(p);
    }
    // Exit automatically if player walks far away from the court
    if (hypot(w.x - this.CX, w.v - this.CV) > 12.5) {
      pl.offCourtT += dt;
      if (pl.offCourtT > 1.2) { this.endMatch('leave'); return; }
    } else pl.offCourtT = 0;

    // Warn player if they wander onto the north volleyball court mid-match
    pl.wrongCourtT = max(0, (pl.wrongCourtT || 0) - dt);
    if (!Court.host && w.v > 9.4 && w.x > -41 && w.x < -25.5 && pl.wrongCourtT <= 0 && !Folk.with && !Folk.now && typeof Talk !== 'undefined' && Talk.sportSwitch) {
      const vc = this.volleyOn ? this.vcast.filter(p => !p.off && !p.leaving).sort((a, b) => hypot(a.x - w.x, a.v - w.v) - hypot(b.x - w.x, b.v - w.v))[0] : null;
      const speaker = vc || pl.partner || pl.opps[0];
      if (speaker) {
        Folk.say([speaker.name, this.pickFresh('goBadm', Talk.sportSwitch.backToBadm)]);
        pl.wrongCourtT = 9.5;
      }
    }

    // Wrong-side net-cross pause: everyone stops, stares, and escalates until the player returns east
    if (WrongSide.tick(dt, w, this.CX, this.COURT, pl, {
      sport: 'badminton',
      onReset: () => {
        const s = pl.shuttle;
        if (s.state === 'flight' || s.state === 'scoop') {
          s.state = 'held';
          s.holder = pl.serverSide === 1 ? 'me' : (pl.opps[0] || pl.npcs[0]);
          s.tossTo = null; s.picker = null; s.netFault = false; s.vx = s.vy = s.vv = 0; s.trail = [];
        }
        this.powerHud();
        this.qteHud(null);
        this.focusHud();
      },
      onWalkOff: () => this.endMatch('troll'),
    })) {
      if (pl.shuttle.state === 'held' && pl.shuttle.holder === 'me') {
        pl.shuttle.x = w.x + sin(w.h) * .52; pl.shuttle.v = w.v + cos(w.h) * .52; pl.shuttle.y = 1.10;
      } else if (pl.shuttle.state === 'held' && pl.shuttle.holder) {
        const hd = pl.shuttle.holder;
        pl.shuttle.x = hd.x + sin(hd.h) * .35; pl.shuttle.v = hd.v + cos(hd.h) * .35; pl.shuttle.y = hd.y + 1.15;
      }
      return;
    }

    // Smooth bullet-time visual intensity & impact burst decay
    const wantSlow = (pl.qte || pl.focusT > 0 || SportDive.slowT > 0) ? 1 : 0;
    pl.slowFxVal += (wantSlow - pl.slowFxVal) * min(1, dt * (wantSlow ? 12 : 6.5));
    if (pl.slowFxVal < .002 && !wantSlow) pl.slowFxVal = 0;
    pl.perfFxVal = max(0, pl.perfFxVal - dt * (pl.hitStop > 0 ? .8 : 2.6));

    // Hit-stop freeze-frame after a Perfect Smash!
    if (pl.hitStop > 0) {
      pl.hitStop = max(0, pl.hitStop - dt);
      if (pl.qteFlash > 0) { pl.qteFlash -= dt; if (pl.qteFlash <= 0) this.qteHud(null); }
      return;
    }

    // Power charge build-up (0 -> 1 in 0.45s, safely capped at 1.0 even when pre-held)
    if (pl.charging) {
      pl.charge = min(1, pl.charge + dt / .40);
      this.powerHud();
    }

    // Smash QTE flash fade-out
    if (pl.qteFlash > 0) {
      pl.qteFlash = max(0, pl.qteFlash - dt);
      if (pl.qteFlash <= 0 && !pl.qte) this.qteHud(null);
    }

    // Slow-Mo Smash QTE & Focus ability timers run in real time
    if (pl.qte) {
      pl.qte.t += dt;
      this.qteHud('run', cl(pl.qte.t / pl.qte.dur, 0, 1));
      if (pl.qte.t >= pl.qte.dur) this.resolveQte(w, true);
    } else if (pl.focusT > 0) {
      pl.focusT = max(0, pl.focusT - dt);
      if (pl.focusT <= 0) {
        pl.focusCd = pl.focusCdMax;
        document.body.classList.remove('badminton-focus');
        this.soundFocus(false);
      }
    } else if (pl.focusCd > 0) {
      pl.focusCd = max(0, pl.focusCd - dt);
    }
    SportDive.tick(dt);
    const diveSlow = SportDive.slowT > 0;
    const inSlow = !!(pl.qte || pl.focusT > 0 || diveSlow);
    if (!pl.qte && pl.focusT <= 0) {
      if (diveSlow) document.body.classList.add('badminton-focus');
      else if (document.body.classList.contains('badminton-focus')) document.body.classList.remove('badminton-focus');
    }
    this.focusHud();
    const simDt = pl.qte ? dt * .22 : diveSlow ? dt * .26 : pl.focusT > 0 ? dt * .38 : dt;

    pl.swingT = max(0, pl.swingT - dt);
    pl.whiffCd = max(0, pl.whiffCd - dt);
    pl.crossedT = max(0, pl.crossedT - dt);
    if (pl.isDoubles && w.v > 4.85) pl.crossedT = 6.5;
    pl.trickT = max(0, pl.trickT - dt);
    pl.bounceT = max(0, pl.bounceT - dt);
    pl.squabbleT = max(0, pl.squabbleT - dt);
    pl.serveDelay = max(0, pl.serveDelay - simDt);
    for (const p of pl.npcs) p.swing = max(0, (p.swing || 0) - simDt * 3.4);

    // Watchers keep facing the court
    for (const q of pl.watchers) {
      if (q.off || q.leaving) continue;
      if (this.sits(q)) {
        q.go = 0; q.swing = 0;
        const to = atan2(this.CX - q.x, this.CV - q.v);
        q.h = ang(q.h + cl(ang(to - q.h), -3 * simDt, 3 * simDt));
      } else if (pl.shuttle.picker !== q) {
        this.driftTo(q, q.hx, q.hv, atan2(this.CX - q.x, this.CV - q.v), simDt, 1.3);
      }
    }

    // Pintu finishes 1 round -> quietly takes a call -> walks off for cricket while a sideline player steps in
    if (pl.pintuExiting) {
      const pintu = pl.npcs.find(p => p.id === 'Pintu');
      if (pintu) {
        pintu.go = 0;
        pintu.badmPhone = true;
        const awayH = atan2(-1, -1);
        pintu.h = ang(pintu.h + cl(ang(awayH - pintu.h), -3 * dt, 3 * dt));
      }
      pl.pintuPhoneT -= dt;
      if (pl.pintuPhoneT <= 0) {
        this.pintuDone = true;
        if (pintu) {
          pintu.badmPhone = false;
          Folk.say(['Pintu', this.pick(Talk.badmintonPlay.pintuLeave)]);
          this.pintuRun = {p: pintu, wp: 0};
        }
        const sub = pl.watchers.find(q => !q.off && !q.leaving && !this.sits(q) && q.id !== 'Pintu' && !pl.npcs.includes(q));
        if (sub && pintu) {
          sub.queue = false; sub.side = 1;
          sub.hx = -29.6; sub.hv = 5.6; sub.hh = -PI / 2;
          sub.x = sub.hx; sub.v = sub.hv; sub.h = sub.hh;
          sub.y = Court.ground(sub.x, sub.v, .2);
          sub.swing = 0;
          pl.watchers.splice(pl.watchers.indexOf(sub), 1);
          if (pl.partner === pintu) pl.partner = sub;
          const oi = pl.opps.indexOf(pintu);
          if (oi >= 0) pl.opps[oi] = sub;
          const ni = pl.npcs.indexOf(pintu);
          if (ni >= 0) pl.npcs[ni] = sub;
          pl.withPintu = false; pl.pintuExiting = false; pl.pintuPhoneT = 0;
          pl.score = [0, 0]; pl.myMisses = 0; pl.badOffered = false;
          pl.hogStreak = 0; pl.poaches = 0; pl.partnerAnger = 0; pl.partnerSteal = false;
          pl.shuttle.state = 'held'; pl.shuttle.holder = 'me'; pl.shuttle.trail = [];
          pl.serverSide = 1;
          return;
        }
        this.endMatch('pintu');
      }
      return;
    }

    const s = pl.shuttle;

    // Ground scoop rising into player's hand
    if (s.state === 'scoop') {
      s.scoopT -= dt;
      const fx = sin(w.h), fv = cos(w.h);
      s.x = w.x + fx * .48; s.v = w.v + fv * .48;
      s.y = .15 + (1 - cl(s.scoopT / .32)) * 1.0 + sin(cl(s.scoopT / .32) * PI) * .45;
      if (s.scoopT <= 0) { s.state = 'held'; s.holder = 'me'; s.y = 1.15; }
    }

    // Held shuttle follows holder
    if (s.state === 'held') {
      if (s.holder === 'me') {
        const fx = sin(w.h), fv = cos(w.h);
        const hop = pl.bounceT > 0 ? abs(sin((1.15 - pl.bounceT) * 9.5)) * .38 : 0;
        s.x = w.x + fx * .52 + cos(w.h) * .08;
        s.v = w.v + fv * .52 - sin(w.h) * .08;
        s.y = 1.10 + hop;
      } else if (s.holder) {
        const p = s.holder;
        s.x = p.x + sin(p.h) * .35;
        s.v = p.v + cos(p.h) * .35;
        s.y = p.y + 1.15;
        this.driftTo(p, p.hx, p.hv, p.hh, simDt, 1.4);
        if (Folk.with) pl.serveDelay = max(pl.serveDelay, .6);
        if (!Folk.with && pl.serveDelay <= 0 && pl.squabbleT <= 0) {
          p.swing = 1;
          const tx = -29.6 + (random() - .5) * 1.4;
          const tv = cl(pl.isDoubles ? (random() < .5 ? 2.7 : 5.7) + (random() - .5) * .8 : 4.2 + (random() - .5) * 2.0, this.COURT.v0 + .55, this.COURT.v1 - .55);
          this.launchShuttleTo(s, tx, tv, p, 'serve');
          pl.rallyHits = 1;
        }
      }
    }

    // Real 3D feather-shuttle flight + net collision + ground drop (uses exact matching drag/gravity)
    if (s.state === 'flight') {
      const wind = typeof Weather !== 'undefined' ? (Weather.v || [0, 0, 0]) : [0, 0, 0];
      const windX = wind[0] * .12, windV = wind[1] * .12;
      const steps = 3, sdt = simDt / steps, k = .72, G = 9.2;
      for (let i = 0; i < steps; i++) {
        const prevX = s.x;
        const drag = exp(-k * sdt);
        s.vx = s.vx * drag + windX * sdt;
        s.vv = s.vv * drag + windV * sdt;
        s.vy = max(s.vy - G * sdt, -6.8);
        s.x += s.vx * sdt;
        s.y += s.vy * sdt;
        s.v += s.vv * sdt;

        // Check net crossing
        if (!s.tossTo && !s.netFault && s.v >= this.COURT.v0 - .1 && s.v <= this.COURT.v1 + .1 && ((prevX < this.CX && s.x >= this.CX) || (prevX > this.CX && s.x <= this.CX))) {
          const u = (this.CX - prevX) / ((s.x - prevX) || 1e-6);
          const yNet = s.y - s.vy * sdt * (1 - u);
          if (yNet < this.NET_Y) {
            if (yNet > this.NET_Y - .14 && random() < .35) {
              // Lucky net-cord dribble over the top tape
              s.vx *= .38;
              s.vy = 1.65;
              s.y = this.NET_Y + .04;
              this.soundNet(this.CX, s.v, true);
            } else {
              // Dead net hit!
              s.x = this.CX + (prevX < this.CX ? -.09 : .09);
              s.vx = -s.vx * .16;
              s.vy = -.8;
              s.vv *= .25;
              s.netFault = true;
              s.faultSide = s.lastSide;
              this.soundNet(this.CX, s.v, false);
            }
          }
        }
        if (s.y <= .035) {
          s.y = .035;
          if (s.tossTo) {
            const to = s.tossTo;
            s.tossTo = null;
            if (pl.serverSide === -1 && pl.opps.includes(to)) {
              s.state = 'held'; s.holder = to; pl.serveDelay = .95;
            } else {
              s.state = 'held'; s.holder = 'me';
            }
          } else {
            s.state = 'ground'; s.vx = s.vy = s.vv = 0; s.groundT = 0; s.picker = null;
            this.resolvePoint(w);
          }
          break;
        }
      }
      // Toss arrives at receiver hand & update short visible motion trail
      if (s.state === 'flight') {
        s.trail ||= [];
        s.trail.push([s.x, s.y, s.v]);
        if (s.trail.length > 5) s.trail.shift();
      }
      if (s.state === 'flight' && s.tossTo) {
        const to = s.tossTo;
        if (to === 'me' && hypot(s.x - w.x, s.v - w.v) < 1.55) {
          s.tossTo = null; s.state = 'held'; s.holder = 'me'; s.trail = [];
        } else if (to !== 'me' && hypot(s.x - to.x, s.v - to.v) < 1.25 && s.y < 2.2) {
          s.tossTo = null; s.state = 'held'; s.holder = to; pl.serveDelay = .95; s.trail = [];
        }
      }
    }

    // Player Dive auto-scoop save (Option 2A) when diving into an incoming shuttle
    if (SportDive.active && !SportDive.autoSaved && s.state === 'flight' && !s.tossTo && !s.netFault && s.lastHitBy !== 'me') {
      const dDist = hypot(s.x - w.x, s.v - w.v);
      if (dDist < 3.45 && s.y >= .08 && s.y <= 2.35) {
        SportDive.autoSaved = true;
        pl.swingT = .32;
        pl.swingKind = 'scoop';
        pl.swingHit = true;
        const fx = sin(w.h), fv = cos(w.h);
        const lat = cl(fv / max(.35, abs(fx)), -1.4, 1.4);
        const tx = cl(-36.4 + (random() - .5) * .9, this.COURT.x0 + 1.25, this.CX - 1.2);
        const tv = cl(s.v + lat * 1.4, this.COURT.v0 + .55, this.COURT.v1 - .55);
        this.launchShuttleTo(s, tx, tv, 'me', 'clear', .62);
        pl.rallyHits++;
        if (!Folk.with && !Folk.now && !pl.withPintu && Talk.badmintonPlay?.diveSave) {
          const reactor = (pl.partner && pl.partner.id !== 'Pintu') ? pl.partner : pl.opps.find(p => p.id !== 'Pintu');
          if (reactor) Folk.say([reactor.name, this.pickFresh('diveSave', Talk.badmintonPlay.diveSave)]);
        }
      }
    }

    // Organic Xoutube guide hint after a couple of misses if the player hasn't watched it yet
    if (pl.myMisses >= 2 && !this.xoutubeHinted && !(typeof Desk !== 'undefined' && Desk.watched?.has('badminton')) && !Folk.with && !Folk.now && !pl.withPintu) {
      this.xoutubeHinted = true;
      const tipster = pl.watchers.find(q => !q.off && !q.leaving && q.id !== 'Pintu') || pl.opps.find(p => p.id !== 'Pintu');
      if (tipster) Folk.say([tipster.name, 'See Dipu’s badminton video on Xoutube. Smash, dive, everything is there.']);
    }

    // Player active swing hit detection (middle-ground arcady feel: forgiving reach + light whiff cooldown)
    if (pl.swingT > 0 && pl.swingT < .04 && !pl.swingHit && pl.swingKind !== 'scoop' && s.state === 'flight' && !s.tossTo && !s.netFault) {
      pl.swingHit = true;
      pl.whiffCd = .22;
    }
    if (s.state === 'flight' && !s.tossTo && !s.netFault && pl.swingT >= .04 && pl.swingT <= .29 && !pl.swingHit && s.lastHitBy !== 'me') {
      const dist = hypot(s.x - w.x, s.v - w.v);
      const fwd = (s.x - w.x) * sin(w.h) + (s.v - w.v) * cos(w.h);
      const maxReach = SportDive.active ? 3.55 : 2.35;
      const minY = SportDive.active ? .08 : .10;
      if (dist < maxReach && s.y >= minY && s.y <= 3.00 && fwd > -1.1) {
        pl.swingHit = true;
        const isSmash = pl.swingKind === 'smash';
        const fx = sin(w.h), fv = cos(w.h);
        const timing = cl((pl.swingT - .17) / .12, -1, 1);

        // Steer shot smoothly left/right across West court based on where you look & hold power (strictly inside court!)
        const pw = cl(pl.swingPower ?? .5, 0, 1);
        const lat = cl(fv / max(.35, abs(fx)), -1.5, 1.5);
        const txBase = isSmash ? -36.6
          : pw < .28 ? (-34.6 - pw * 2.2)
          : pw < .70 ? (-35.8 - (pw - .28) * 3.4)
          : (-37.4 - (pw - .70) * 2.8);
        const tx = cl(txBase + (random() - .5) * .5, this.COURT.x0 + 1.15, this.CX - 1.1);
        const tv = cl(s.v + lat * 2.2 + timing * .20, this.COURT.v0 + .55, this.COURT.v1 - .55);

        if (isSmash && s.y < 1.05) {
          // Trying to smash below waist height clips straight into the net!
          this.launchShuttleTo(s, this.CX, tv, 'me', 'net');
        } else if (isSmash) {
          this.launchShuttleTo(s, tx, tv, 'me', 'smash');
        } else {
          const loft = cl((this.lookUp - .06) / .48, 0, 1);
          const rawKind = pw < .28 ? 'drop' : pw >= .70 ? 'power' : (pw > .48 ? 'drive' : 'clear');
          const kind = (loft > .35 && rawKind === 'drive') ? 'clear' : rawKind;
          this.launchShuttleTo(s, tx, tv, 'me', kind, loft);
        }
        pl.rallyHits++;

        // Doubles partner psychology: complaints only fire on extreme poaching, never annoyingly!
        if (pl.isDoubles && pl.partner) {
          const p = pl.partner;
          const dPartner = hypot(s.x - p.x, s.v - p.v);
          const deepPartner = s.v > 5.05 && dPartner < dist + .10;
          if (s.v > 4.85) pl.crossedT = 6.5;
          pl.hogStreak++;
          if (deepPartner) pl.poaches++;
          if (!Folk.now && p.id !== 'Pintu') {
            if ((pl.poaches >= 5 || pl.hogStreak >= 9) && pl.partnerAnger < 1 && random() < .55) {
              pl.partnerAnger = 1;
              Folk.say([p.name, this.pickFresh('hog1', Talk.badmintonPlay.hogMild)]);
            } else if ((pl.poaches >= 8 || pl.hogStreak >= 13) && pl.partnerAnger < 2) {
              pl.partnerAnger = 2;
              Folk.say([p.name, this.pickFresh('hog2', Talk.badmintonPlay.hogAnnoyed)]);
            } else if ((pl.poaches >= 10 || pl.hogStreak >= 16) && pl.partnerAnger < 3) {
              pl.partnerAnger = 3;
              pl.partnerSteal = true;
              Folk.say([p.name, this.pickFresh('hog3', Talk.badmintonPlay.hogSteal)]);
            }
          }
        }
      }
    }

    // Grounded shuttle pickup by nearest NPC if player doesn't scoop it
    if (s.state === 'ground') {
      s.groundT += dt;
      if (!s.picker && s.groundT > .80 && pl.squabbleT <= 0 && !Folk.with) {
        const cands = [...pl.npcs, ...pl.watchers.filter(q => !q.off && !q.leaving && !this.sits(q))];
        s.picker = cands.sort((a, b) => hypot(a.x - s.x, a.v - s.v) - hypot(b.x - s.x, b.v - s.v))[0] || null;
      }
      if (s.picker) {
        const pk = s.picker;
        this.driftTo(pk, s.x, s.v, atan2(s.x - pk.x, s.v - pk.v), simDt, 2.25);
        if (hypot(pk.x - s.x, pk.v - s.v) < .90) {
          s.picker = null;
          if (pl.serverSide === 1) {
            // Toss gently back to player
            s.tossTo = 'me';
            this.launchShuttleTo(s, w.x, w.v, pk, 'toss');
          } else {
            const srv = pl.opps[0] || pk;
            if (pk === srv) {
              s.state = 'held'; s.holder = srv; pl.serveDelay = .95;
            } else {
              s.tossTo = srv;
              this.launchShuttleTo(s, srv.x, srv.v, pk, 'toss');
            }
          }
        }
      }
    }

    // NPC AI positioning & shots (opponents + doubles partner)
    const pred = s.state === 'flight' && !s.tossTo && !s.netFault ? this.predictLanding(s) : null;
    const chaserOpp = pred && s.vx < 0
      ? pl.opps.slice().sort((a, b) => hypot(a.x - pred.x, a.v - pred.v) - hypot(b.x - pred.x, b.v - pred.v))[0]
      : null;

    for (const o of pl.opps) {
      if (s.picker === o || s.holder === o) continue;
      if (o === chaserOpp && pred) {
        const spd = o.id === 'Dipu' ? 3.25 : 2.85;
        this.driftTo(o, cl(pred.x - .25, this.COURT.x0 + .3, this.CX - .7), cl(pred.v, this.COURT.v0 + .3, this.COURT.v1 - .3), atan2(this.CX - o.x, this.CV - o.v), simDt, spd);
        if (s.state === 'flight' && s.lastSide === 1 && !s.netFault && hypot(s.x - o.x, s.v - o.v) < 1.38 && s.y >= .28 && s.y <= 2.75) {
          o.swing = 1;
          const far = hypot(s.x - o.x, s.v - o.v);
          const whiff = s.isPerfect ? random() < .82 : s.isSmash && far > .78 ? random() < .55 : random() < .06;
          if (whiff && s.isPerfect && !Folk.now && o.id !== 'Pintu') {
            Folk.say([o.name, this.pick(Talk.badmintonPlay.perfectSmash)]);
          }
          if (!whiff) {
            const roll = random();
            const deepCamp = w.x > -29.2, netCamp = w.x < -31.0;
            const openNorth = w.v < 4.0, openSouth = w.v > 4.4;
            let kind = 'clear';
            let tx = (netCamp ? -28.6 : -29.8) + (random() - .5) * 1.1;
            // In doubles, send ~65% of returns to the player's south/center half so you actually get to play!
            let tv = cl(
              pl.isDoubles
                ? (random() < .65 ? 1.85 + random() * 2.65 : 4.85 + random() * 1.50)
                : (openNorth ? 5.0 + random() * 1.3 : openSouth ? 1.9 + random() * 1.5 : 2.8 + (random() - .5) * 2.0),
              this.COURT.v0 + .55, this.COURT.v1 - .55
            );
            if (roll < .08) { kind = 'net'; tx = this.CX; }
            else if (roll < .13) { kind = 'clear'; tx = this.COURT.x1 + .55; } // hits slightly long out
            else if (deepCamp && roll < .61) { kind = 'drop'; tx = -31.9 + (random() - .5) * .5; }
            else if (netCamp && roll < .73) { kind = 'clear'; tx = -28.6 + (random() - .5) * .5; }
            else if (s.y > 1.75 && roll < .32) { kind = 'smash'; tx = -29.7 + (random() - .5) * 1.2; }
            else if (roll < .50) { kind = 'drop'; tx = -31.8 + (random() - .5) * .7; }
            this.launchShuttleTo(s, tx, tv, o, kind);
            pl.rallyHits++;
          }
        }
      } else {
        this.driftTo(o, o.hx, o.hv, o.hh, simDt, 1.35);
      }
    }

    if (pl.isDoubles && pl.partner && s.picker !== pl.partner && s.holder !== pl.partner) {
      const p = pl.partner;
      const incoming = pred && s.vx > 0 && s.lastSide === -1 && !s.netFault;
      const wantBall = incoming && (pl.partnerSteal || pred.v > 4.85 || (w.v > 4.9 && pred.v < 3.6));
      if (wantBall) {
        const spd = pl.partnerSteal ? 3.55 : 2.85;
        this.driftTo(p, cl(pred.x + .2, this.CX + .75, this.COURT.x1 - .3), cl(pred.v, this.COURT.v0 + .3, this.COURT.v1 - .3), atan2(this.CX - p.x, this.CV - p.v), simDt, spd);
        if (s.state === 'flight' && s.lastSide === -1 && !s.netFault && hypot(s.x - p.x, s.v - p.v) < 1.38 && s.y >= .28 && s.y <= 2.75) {
          p.swing = 1;
          const kind = pl.partnerSteal && s.y > 1.45 ? 'smash' : random() < .3 ? 'drop' : 'clear';
          const tx = -36.8 + (random() - .5) * 1.4;
          const tv = cl(4.2 + (random() - .5) * 3.0, this.COURT.v0 + .55, this.COURT.v1 - .55);
          this.launchShuttleTo(s, tx, tv, p, kind);
          pl.rallyHits++;
          pl.hogStreak = 0;
          pl.poaches = max(0, pl.poaches - 2);
          pl.partnerAnger = max(0, pl.partnerAnger - .8);
          if (pl.partnerSteal && !Folk.now && p.id !== 'Pintu') {
            Folk.say([p.name, this.pick(Talk.badmintonPlay.hogSteal)]);
            if (pl.partnerAnger < 1.6) pl.partnerSteal = false;
          }
        }
      } else {
        this.driftTo(p, p.hx, p.hv, p.hh, simDt, 1.3);
      }
    }
  },

  buildRacketMeshes(r) {
    if (this.racketGl === r.gl && this.racketGpu && this.handGpu) return;
    this.racketGl = r.gl;
    // Helper pushing right-handed (x, y, z) directly without Mesh.v's z-negation double-flip
    const pushV = (m, p, n, c) => m.v([p[0], p[1], -p[2]], [n[0], n[1], -n[2]], c);
    const tube = (m, a, b, r0, r1, segs, colFn, cap0 = false, cap1 = false) => {
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
      const L = hypot(dx, dy, dz) || 1;
      const uy = [dx / L, dy / L, dz / L];
      const ref = abs(uy[1]) > .92 ? [1, 0, 0] : [0, 1, 0];
      let ux = [uy[1] * ref[2] - uy[2] * ref[1], uy[2] * ref[0] - uy[0] * ref[2], uy[0] * ref[1] - uy[1] * ref[0]];
      const ul = hypot(...ux) || 1; ux = ux.map(q => q / ul);
      const uz = [ux[1] * uy[2] - ux[2] * uy[1], ux[2] * uy[0] - ux[0] * uy[2], ux[0] * uy[1] - ux[1] * uy[0]];
      const ring = (o, rad, k) => Array.from({length: segs}, (_, j) => {
        const ang_ = j * PI * 2 / segs, cs_ = cos(ang_), sn_ = sin(ang_);
        const n = [ux[0] * cs_ + uz[0] * sn_, ux[1] * cs_ + uz[1] * sn_, ux[2] * cs_ + uz[2] * sn_];
        return [[o[0] + n[0] * rad, o[1] + n[1] * rad, o[2] + n[2] * rad], n, k];
      });
      const rA = ring(a, r0, 0), rB = ring(b, r1, 1);
      for (let j = 0; j < segs; j++) {
        const j1 = (j + 1) % segs;
        const c = typeof colFn === 'function' ? colFn(j / segs) : colFn;
        for (const [q] of [[rA[j]], [rA[j1]], [rB[j1]], [rA[j]], [rB[j1]], [rB[j]]]) pushV(m, q[0], q[1], c);
      }
      if (cap0) {
        const c = typeof colFn === 'function' ? colFn(0) : colFn;
        const n0 = [-uy[0], -uy[1], -uy[2]];
        for (let j = 0; j < segs; j++) { const j1 = (j + 1) % segs; pushV(m, a, n0, c); pushV(m, rA[j1][0], n0, c); pushV(m, rA[j][0], n0, c); }
      }
      if (cap1) {
        const c = typeof colFn === 'function' ? colFn(1) : colFn;
        for (let j = 0; j < segs; j++) { const j1 = (j + 1) % segs; pushV(m, b, uy, c); pushV(m, rB[j][0], uy, c); pushV(m, rB[j1][0], uy, c); }
      }
    };
    const strip = (m, p0, p1, halfW, halfT, col) => {
      const dx = p1[0] - p0[0], dy = p1[1] - p0[1];
      const L = hypot(dx, dy) || 1;
      const nx = -dy / L * halfW, ny = dx / L * halfW;
      const q = (a, b, c, d, n) => { for (const p of [a, b, c, a, c, d]) pushV(m, p, n, col); };
      q([p0[0] - nx, p0[1] - ny, halfT], [p0[0] + nx, p0[1] + ny, halfT], [p1[0] + nx, p1[1] + ny, halfT], [p1[0] - nx, p1[1] - ny, halfT], [0, 0, 1]);
      q([p0[0] + nx, p0[1] + ny, -halfT], [p0[0] - nx, p0[1] - ny, -halfT], [p1[0] - nx, p1[1] - ny, -halfT], [p1[0] + nx, p1[1] + ny, -halfT], [0, 0, -1]);
    };

    // ---- 1. Seamless 3D Campus Badminton Racket Mesh (exact match to NPC colors, smooth single outline) ----
    const mr = new Mesh();
    const dark = [.18, .20, .24], crimson = [.72, .22, .18], gripA = [.14, .14, .16], gripB = [.19, .18, .21];
    // Wrapped dark charcoal grip matching NPC rackets
    tube(mr, [0, -.138, 0], [0, -.129, 0], .0140, .0132, 10, dark, true, false);
    for (let i = 0; i < 6; i++) {
      const y0 = -.129 + i * .028, y1 = y0 + .028;
      tube(mr, [0, y0, 0], [0, y1, 0], .0128, .0128, 10, i % 2 ? gripB : gripA);
    }
    // Conical cap bridging grip smoothly into red shaft
    tube(mr, [0, .039, 0], [0, .072, 0], .0128, .0056, 10, dark);
    // Red shaft matching NPC drawRacket ([.72, .22, .18])
    tube(mr, [0, .070, 0], [0, .226, 0], .0055, .0050, 10, crimson);
    // T-joint / throat smoothly connecting shaft into oval base
    tube(mr, [0, .224, 0], [0, .246, 0], .0054, .0088, 10, dark, false, true);
    tube(mr, [0, .236, 0], [-.022, .252, 0], .0048, .0052, 8, dark);
    tube(mr, [0, .236, 0], [.022, .252, 0], .0048, .0052, 8, dark);

    // Smooth 32-segment elliptical torus frame in solid dark campus frame color (zero sausage-link seams!)
    const cyH = .358, rx = .092, ry = .118, trX = .0062, trZ = .0076;
    const S = 32, T = 8;
    const hoopRing = i => {
      const a = i * PI * 2 / S, ca = cos(a), sa = sin(a);
      const px = ca * rx, py = cyH + sa * ry;
      let nx = ca / rx, ny = sa / ry;
      const nl = hypot(nx, ny) || 1; nx /= nl; ny /= nl;
      return {
        col: dark,
        verts: Array.from({length: T}, (_, j) => {
          const b = j * PI * 2 / T, cb = cos(b), sb = sin(b);
          const ox = nx * cb * trX, oy = ny * cb * trX, oz = sb * trZ;
          const nnx = nx * cb / trX, nny = ny * cb / trX, nnz = sb / trZ;
          const nlen = hypot(nnx, nny, nnz) || 1;
          return [[px + ox, py + oy, oz], [nnx / nlen, nny / nlen, nnz / nlen]];
        }),
      };
    };
    const rings = Array.from({length: S}, (_, i) => hoopRing(i));
    for (let i = 0; i < S; i++) {
      const r0 = rings[i], r1 = rings[(i + 1) % S];
      for (let j = 0; j < T; j++) {
        const j1 = (j + 1) % T;
        const p00 = r0.verts[j], p01 = r0.verts[j1], p11 = r1.verts[j1], p10 = r1.verts[j];
        for (const p of [p00, p10, p11, p00, p11, p01]) pushV(mr, p[0], p[1], r0.col);
      }
    }

    // Clean 5x7 cream stringbed clipped inside the oval
    const stCol = [.92, .91, .86];
    for (let i = -2; i <= 2; i++) {
      const fx = i * .30;
      const h = sqrt(max(0, .94 - fx * fx)) * ry;
      strip(mr, [fx * rx, cyH - h, 0], [fx * rx, cyH + h, 0], .0013, .0009, stCol);
    }
    for (let i = -3; i <= 3; i++) {
      const fy = i * .24;
      const hw = sqrt(max(0, .94 - fy * fy)) * rx;
      strip(mr, [-hw, cyH + fy * ry, 0], [hw, cyH + fy * ry, 0], .0013, .0009, stCol);
    }
    this.racketGpu = r.upload(mr);

    // ---- 2. Simple Low-Poly Ball Hand + Dark Olive Biker Sleeve (stays steady while racket twirls!) ----
    const mh = new Mesh();
    const skin = [.72, .48, .32], jacket = [.17, .22, .14], cuff = [.11, .15, .09];
    const ball = (m, [cx, cy, cz], rx, ry, rz, col) => {
      const P = 8, Q = 12;
      const ptAt = (i, j) => {
        const a = PI * i / P, b = 2 * PI * j / Q;
        const nx = sin(a) * cos(b), ny = cos(a), nz = sin(a) * sin(b);
        return [[cx + nx * rx, cy + ny * ry, cz + nz * rz], [nx, ny, nz]];
      };
      for (let i = 0; i < P; i++) for (let j = 0; j < Q; j++) {
        for (const [p, q] of [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]]) {
          const [pt_, n_] = ptAt(i + p, j + q);
          pushV(m, pt_, n_, col);
        }
      }
    };
    tube(mh, [.135, -.255, .048], [.038, -.130, .018], .038, .033, 10, jacket, true, false);
    tube(mh, [.040, -.134, .019], [.024, -.100, .012], .033, .029, 10, cuff);
    tube(mh, [.024, -.102, .012], [.010, -.068, .006], .026, .026, 10, skin, true, true);
    ball(mh, [.006, -.054, .004], .033, .035, .032, skin);
    this.handGpu = r.upload(mh);
  },

  drawFirstPerson(r, w, cam) {
    const pl = this.play;
    if (!pl || !cam) return;
    this.buildRacketMeshes(r);
    const calm = typeof Haunt !== 'undefined' && Haunt.calm;
    const e = cam.eye, rf = cam.r, uf = cam.u, ff = cam.f;
    this.lookUp = ff[1];

    const t = typeof Folk !== 'undefined' ? Folk.t : 0;
    const sway = calm ? 0 : sin(t * 2.2) * .009 + (w.go || 0) * sin((w.gait || 0) * PI / .72) * .018;

    // Natural 3/4 first-person badminton ready stance (bZ = -ff, so rx > 0 tilts FORWARD into depth!)
    let cx = .20 + sway, cy = -.16 + abs(sway) * .35, cz = .34;
    let rx = .52;   // tilt ~30° forward toward the net (true foreshortening!)
    let rz = .22;   // lean slightly inward toward court center
    let tw = .68;   // 39° three-quarter face angle (not flat lollipop!)
    let spin = 0;

    if (pl.charging) {
      const ch = pl.charge, jit = (!calm && ch >= .9) ? sin(t * 48) * .004 : 0;
      cx += ch * .09 + jit; cy += ch * .04; cz -= ch * .03;
      rx -= ch * .35; rz -= ch * .28; tw -= ch * .35;
    } else if (pl.whiffCd > 0 && pl.swingT <= 0) {
      const wf = cl(pl.whiffCd / .22, 0, 1);
      cy -= wf * .08; rx += wf * .35; rz += wf * .18;
    }
    if (SportDive.active || SportDive.recT > 0) {
      const dk = SportDive.active ? sin((SportDive.t / SportDive.dur) * PI * .85) : (SportDive.recT / SportDive.recDur) * .4;
      cx += SportDive.rollDir * .20 * dk; cy -= .09 * dk; cz += .16 * dk;
      rz += SportDive.rollDir * .55 * dk; rx += .28 * dk;
    }

    if (pl.swingT > 0) {
      const u = 1 - pl.swingT / .32;
      const sd = pl.swingSide || 1;
      const arc = sin(u * PI);
      if (pl.swingKind === 'smash') {
        cx = mix(.22, .05, arc);
        cy = mix(.05, -.24, u * u);
        cz = mix(.34, .44, arc);
        rx = mix(-.12, 1.28, u);
        rz = mix(-.18, .40, u);
        tw = mix(.20, .05, arc);
      } else if (pl.swingKind === 'scoop') {
        cx = .18;
        cy = mix(-.16, -.28, arc);
        cz = mix(.36, .44, arc);
        rx = mix(.78, 1.15, arc);
        rz = .16;
        tw = mix(.65, 1.32, arc);
      } else {
        cx = mix(.24 * sd, -.10 * sd, u);
        cy = mix(-.14, -.09, arc);
        cz = mix(.34, .44, arc);
        rx = mix(.18, 1.05, arc);
        rz = mix(-.34 * sd, .62 * sd, u);
        tw = mix(.48 * sd, -.45 * sd, u);
      }
    } else if (pl.trickT > 0) {
      const u = 1 - pl.trickT / .62;
      if (pl.trickKind === 1) {
        // 360-degree shaft spin right inside your steady hand!
        spin = u * PI * 2;
        cx += sin(u * PI) * .02;
        cy += sin(u * PI) * .03;
        rx = .36;
        rz = .18;
      } else if (pl.trickKind === 2) {
        // Wrist figure-8 flourish
        const a = u * PI * 2;
        cx += sin(a) * .05;
        cy += sin(a * 2) * .03;
        rx = .52 + cos(a) * .26;
        rz = .22 + sin(a) * .42;
        tw = .68 + sin(a) * .52;
      } else {
        // String bounce tilt
        cy += sin(u * PI * 6) * .022;
        rx = .92 + sin(u * PI * 6) * .12;
        tw = 1.25;
      }
    }

    // Orthonormal camera-relative basis (R, U, -F) rotated by rz -> rx -> tw (+ spin for racket only)
    const mix3 = (a, b, ca, cb) => [a[0] * ca + b[0] * cb, a[1] * ca + b[1] * cb, a[2] * ca + b[2] * cb];
    const bZ = [-ff[0], -ff[1], -ff[2]];
    const X1 = mix3(rf, uf, cos(rz), sin(rz));
    const Y1 = mix3(rf, uf, -sin(rz), cos(rz));
    const Y2 = mix3(Y1, bZ, cos(rx), -sin(rx));
    const Z2 = mix3(Y1, bZ, sin(rx), cos(rx));
    const makeTwist = a => [mix3(X1, Z2, cos(a), -sin(a)), Y2, mix3(X1, Z2, sin(a), cos(a))];

    const rise = w.y || 0;
    const ctr = [
      e[0] + cx * rf[0] + cy * uf[0] + cz * ff[0],
      e[1] + cx * rf[1] + cy * uf[1] + cz * ff[1] + rise,
      e[2] + cx * rf[2] + cy * uf[2] + cz * ff[2],
    ];
    const putGpu = (gpu, X, Y, Z) => {
      if (!gpu || !r.gl || !r.lit?.u) return;
      const gl = r.gl, {u} = r.lit;
      gl.uniformMatrix4fv(u.model, false, new Float32Array([
        X[0], X[1], X[2], 0,
        Y[0], Y[1], Y[2], 0,
        Z[0], Z[1], Z[2], 0,
        ctr[0], ctr[1], ctr[2], 1,
      ]));
      gl.uniform3f(u.stretch, 1, 1, 1);
      gl.uniform4f(u.paint, 0, 0, 0, 0);
      gl.bindVertexArray(gpu.vao);
      gl.drawArrays(gl.TRIANGLES, 0, gpu.n);
    };

    const [Xh, Yh, Zh] = makeTwist(tw);
    const [Xr, Yr, Zr] = makeTwist(tw + spin);
    putGpu(this.racketGpu, Xr, Yr, Zr);
    putGpu(this.handGpu, Xh, Yh, Zh);

    // Visible left-hand shuttlecock hold (matching blue jacket cuff + perspective cork & flared skirt)
    r.rise = rise;
    const pt = (lx, ly, lz) => [
      e[0] + rf[0] * lx + uf[0] * ly + ff[0] * lz,
      e[1] + rf[1] * lx + uf[1] * ly + ff[1] * lz - rise,
      -(e[2] + rf[2] * lx + uf[2] * ly + ff[2] * lz),
    ];
    const s = pl.shuttle;
    if (s.state === 'held' && s.holder === 'me') {
      const bounce = pl.bounceT > 0;
      const hop = bounce ? abs(sin((1.15 - pl.bounceT) * 9.5)) * .16 : 0;
      if (!bounce) {
        const lh = pt(-.22, -.165 + sway * .5, .40);
        const lcuff = pt(-.30, -.265 + sway * .4, .28);
        r.bar(pt(-.40, -.40, .14), lcuff, .036, [.17, .22, .14]);
        r.bar(lcuff, pt(-.27, -.225 + sway * .45, .32), .031, [.11, .15, .09]);
        r.bar(pt(-.27, -.225 + sway * .45, .32), lh, .026, [.72, .48, .32]);
        r.orb(...lh, .036, .032, [.72, .48, .32], .034, w.h);
      }
      const cork = bounce ? pt(.21, -.02 + hop, .56) : pt(-.19, -.105 + sway * .5, .44);
      const skirt = bounce ? pt(.22, .055 + hop, .58) : pt(-.16, -.035 + sway * .5, .49);
      r.orb(...cork, .022, .022, [.98, .96, .88], .022, w.h);
      r.bar(cork, skirt, .016, [.98, .98, .95], .032);
    }
  },

  pick(arr) { return arr[floor(random() * arr.length)]; },
  lastPick: {},
  pickFresh(key, arr) {
    if (!arr?.length) return '';
    if (arr.length === 1) return arr[0];
    const prev = this.lastPick[key];
    const opts = arr.filter(x => x !== prev);
    const choice = opts[floor(random() * opts.length)];
    this.lastPick[key] = choice;
    return choice;
  },

  joinQueue(p) {
    this.queued = true;
    this.queueT = 10 + random() * 7;
    this.queueBy = p || null;
  },

  courtLamp() {
    return Court.host ? null : Own.L?.objects?.find(o => o.m === 'courtlight' && o.x < 0) || null; // the one at the hostel has no switch
  },

  setCourtLight(off) {
    const o = this.courtLamp();
    if (!o) return;
    o.o = {...o.o, off};
    Own.scene?.pose?.delete(o);
    Own.scene?.bake?.();
    if (typeof Night !== 'undefined' && Night.c && typeof Voice !== 'undefined' && Voice.on) {
      const s = Court.from(o.x, o.v, .25);
      Night.tone(s, off ? 520 : 760, off ? 220 : 420, .035, .14, {type: 'square', soft: .002});
    }
  },

  toggleLight(w) {
    const o = this.courtLamp();
    if (!o) return;
    const nextOff = !o.o?.off;
    this.setCourtLight(nextOff);
    const m = typeof Sky !== 'undefined' ? Sky.shown() : 720;
    if (nextOff && this.lastWin && (m >= 1030 || m < 400)) {
      if (this.ball) this.ball.pause = max(this.ball.pause, 4.5);
      const yeller = this.cast.find(p => !p.off && !p.leaving && p.role === 'student' && p.id !== 'bs_sit') || this.cast[0];
      if (!Folk.with && !Folk.now && this.lightYellT <= 0 && yeller) {
        Folk.say([yeller.name, this.pick(Talk.badminton.lightOff)]);
        this.lightYellT = 8;
      }
      const fixer = this.cast.find(p => !p.off && !p.leaving && p.role === 'student' && p.queue)
        || this.cast.find(p => !p.off && !p.leaving && p.role === 'student' && p.id !== 'bs_sit');
      if (fixer) { this.lightFixer = fixer; this.lightFixT = 1.0; }
    } else if (!nextOff) {
      this.lightFixer = null;
    }
  },

  tossStray(w) {
    if (!this.stray) return;
    this.stray = null;
    const toP = this.cast.find(p => !p.off && !p.leaving && !p.queue && !this.sits(p)) || this.cast[0];
    this.strayLob = {from: [w.x, w.y + 1.15, w.v], to: [toP.x, 1.45, toP.v], t: 0, dur: .85, peak: 3.1, toP};
    this.soundHit(w.x, w.v, false, .08);
  },

  stepLeave(p, dt, exitPts = this.HOSTEL_EXIT) {
    if (!p.leaving) { p.leaving = true; p.wp = 0; p.sit = false; p.queue = false; }
    const t = exitPts[p.wp];
    if (!t) { p.off = true; p.leaving = false; p.go = 0; return; }
    const prev = p.wp > 0 ? exitPts[p.wp - 1] : [this.CX, this.CV];
    const sdx = t[0] - prev[0], sdv = t[1] - prev[1], sl = max(.01, hypot(sdx, sdv));
    const lat = p.pairOff || 0;
    const tx = t[0] - (sdv / sl) * lat, tv = t[1] + (sdx / sl) * lat;
    const dx = tx - p.x, dv = tv - p.v, d = hypot(dx, dv);
    if (d < .9) { p.wp++; return; }
    const to = atan2(dx, dv), spd = 1.32;
    p.h = ang(p.h + cl(ang(to - p.h), -3.5 * dt, 3.5 * dt));
    p.x += sin(p.h) * spd * dt; p.v += cos(p.h) * spd * dt;
    p.gait += spd * dt; p.go += (spd / 1.4 - p.go) * min(1, dt * 6);
    p.y = Court.ground(p.x, p.v, .2);
    p.swing = max(0, p.swing - dt * 3);
  },

  startPickup(w, sport) {
    if (!w || !Own.on || Own.L?.base !== 'nielit' || Haunt.on || w.f !== 0) return false;
    if (typeof Weather !== 'undefined' && (Weather.rain || 0) >= .25) {
      if (typeof Folk !== 'undefined' && !Folk.with && !Folk.now) Folk.say(['', 'In this rain? The court is a pond now.']);
      return false;
    }
    if (typeof Sky !== 'undefined' && Sky.powerOff()) return false;
    if (!this.ready) this.init();
    if (this.play || (typeof Volleyball !== 'undefined' && Volleyball.play) || this.pickupWalk) return false;
    const m = typeof Sky !== 'undefined' ? Sky.shown() : 720;
    if (this.windowOf(m)) {
      if (sport === 'volleyball' && typeof Volleyball !== 'undefined') return Volleyball.gatherAndStart(w, null, false);
      return this.startMatch(w, null, false, false);
    }
    const isVol = sport === 'volleyball';
    const pool = isVol ? this.vcast.filter(p => !p.watch).slice(0, 5) : this.cast.filter(p => p.role === 'student' && p.id !== 'bs_sit').slice(0, 1);
    const entry = Court.host ? Court.entry() : isVol ? [[-23.5, 11.0], [-23.8, 12.2], [-24.0, 13.4], [-23.2, 14.5], [-23.6, 15.6]] : [[-23.5, -1.8]];
    const targets = isVol ? [[-31.3, 12.5], [-31.3, 16.5], [-35.7, 12.5], [-37.7, 14.5], [-35.7, 16.5]] : [[-36.8, 4.2]];
    const npcs = pool.map((p, i) => {
      const [sx, sv] = entry[i % entry.length];
      p.off = false; p.leaving = false; p.wp = 0; p.queue = false; p.sit = false; p.swing = 0;
      p.x = sx; p.v = sv; p.h = atan2(targets[i][0] - sx, targets[i][1] - sv);
      p.y = Court.ground(sx, sv, .2);
      p.tx = targets[i][0]; p.tv = targets[i][1];
      return p;
    });
    this.pickupCleanup = this.pickupCleanup.filter(p => !npcs.includes(p));
    this.pickupWalk = {sport, npcs, t: 0, said: false};
    if (typeof Talk !== 'undefined' && Talk.sportPickup && !Folk.with && !Folk.now && npcs[0]) {
      Folk.say([npcs[0].name, this.pickFresh('pk_' + sport, isVol ? Talk.sportPickup.volley : Talk.sportPickup.badm)]);
    }
    return true;
  },

  stepPickupWalk(dt, w) {
    const pw = this.pickupWalk;
    if (!pw) return;
    pw.t += dt;
    let arrived = 0;
    for (const p of pw.npcs) {
      const d = hypot(p.tx - p.x, p.tv - p.v);
      if (d < .9) { p.go = 0; arrived++; continue; }
      this.driftTo(p, p.tx, p.tv, atan2(p.tx - p.x, p.tv - p.v), dt, 2.35);
    }
    if (arrived >= pw.npcs.length || pw.t > (Court.host ? 9 : 4.6)) {
      this.pickupWalk = null;
      if (pw.sport === 'volleyball' && typeof Volleyball !== 'undefined') Volleyball.startMatch(w, pw.npcs[0], true);
      else this.startMatch(w, pw.npcs[0], false, true);
    }
  },

  startInviteWalk(w, p, sport) {
    if (!w || !p) return false;
    if (this.inviteWalk) this.cancelInviteWalk(true);
    const fromAll = typeof Folk !== 'undefined' && Folk.all?.includes(p);
    const orig = fromAll ? null : {x: p.x, v: p.v, y: p.y, f: p.f, h: p.h, sit: p.sit};
    if (!fromAll) p._courtWalk = true;
    p.sit = false; p.badmPhone = false; p.staringDesk = false; p.tailingMe = false;
    p.path = null; p.job = null; p.legs = null; p.off = false;
    const isVol = sport === 'volleyball';
    const target = isVol ? [-26.5, 14.5, 0] : [-26.8, 4.2, 0];
    const cx = isVol ? this.VX : this.CX, cv = isVol ? this.VV : this.CV;
    const legs = [];
    const inAdmin = p.x > -21.5 && p.x < 15.8 && p.v > 0 && p.v < 18.5;
    if ((p.f || 0) !== 0) {
      const up = Folk.AT.up || [-5, 5.6];
      legs.push([up[0], up[1], p.f], [-5, 5.6, 0, true], [-16.9, 9.25, 0], [-22.2, 5.95, 0], target);
    } else if (inAdmin) {
      if (p.x > -10.5 && p.x < -7.2 && p.v > 2.05 && p.v < 6.9) {
        legs.push(p.v < 4.5 ? [-11.2, 3.9, 0] : [-11.2, 5.1, 0]);
      }
      legs.push([-16.9, 9.25, 0], [-22.2, 5.95, 0], target);
    } else {
      legs.push(target);
    }
    this.inviteWalk = {p, sport, fromAll, orig, legs, path: null, t: 0, waitT: 0, nudged: false, cx, cv};
    return true;
  },

  cancelInviteWalk(restore = true) {
    const iw = this.inviteWalk;
    if (!iw) return;
    this.inviteWalk = null;
    const p = iw.p;
    if (iw.fromAll) {
      p.path = null; p.legs = null; p.go = 0; p.at = '';
    } else if (restore && iw.orig) {
      Object.assign(p, iw.orig);
      p._courtWalk = false;
    }
  },

  stepInviteWalk(dt, w) {
    const iw = this.inviteWalk;
    if (!iw) return;
    const p = iw.p;
    iw.t += dt;
    if (Desk.on || iw.t > 110 || (w.f === 0 && (p.f || 0) === 0 && hypot(w.x - p.x, w.v - p.v) > 55 && hypot(w.x - iw.cx, w.v - iw.cv) > 55)) {
      this.cancelInviteWalk(true); return;
    }
    if (w.f === 0 && (p.f || 0) === 0 && hypot(w.x - iw.cx, w.v - iw.cv) < 9.5 && hypot(p.x - iw.cx, p.v - iw.cv) < 10.5) {
      this.inviteWalk = null;
      if (iw.sport === 'volleyball' && typeof Volleyball !== 'undefined') Volleyball.startMatch(w, p, true, iw.orig || null);
      else this.startMatch(w, p, p.id === 'Pintu', true, iw.orig || null);
      return;
    }
    for (const d of Own.place.doors) {
      if (!d.shut && abs(d.y - p.y) < 1 && hypot(d.o.x - p.x, d.o.v - p.v) < 1.35) d.by = true;
    }
    const leg = iw.legs[0];
    if (!leg) { p.go += -p.go * min(1, dt * 7); return; }
    if (leg[3]) {
      p.f = 0; p.x = leg[0]; p.v = leg[1]; p.y = Court.ground(p.x, p.v, Own.place.ys[0] + .2);
      iw.path = null;
      if (w.f === 0) iw.legs.shift();
      else { p.go = 0; return; }
      if (!iw.legs.length) return;
    }
    const cur = iw.legs[0];
    if (!iw.path) {
      const route = typeof Own.walk === 'function' ? Own.walk(p.x, p.v, cur[0], cur[1], {f: p.f || 0}) : null;
      iw.path = route?.length ? route : [[cur[0], cur[1]]];
    }
    const dw = hypot(w.x - iw.cx, w.v - iw.cv), dp = hypot(p.x - iw.cx, p.v - iw.cv);
    const gap = hypot(w.x - p.x, w.v - p.v);
    if (w.f === (p.f || 0) && gap > 4.2 && dp + 1.0 < dw) {
      p.go += -p.go * min(1, dt * 7);
      p.h = ang(p.h + cl(ang(atan2(w.x - p.x, w.v - p.v) - p.h), -3.5 * dt, 3.5 * dt));
      iw.waitT += dt;
      if (iw.waitT > 6.5 && !iw.nudged && !Folk.with && !Folk.now) {
        iw.nudged = true;
        Folk.say([p.name, 'You’re coming, right? The court is this side.']);
      }
      return;
    }
    iw.waitT = max(0, iw.waitT - dt * .5);
    const wp = iw.path[0];
    const dx = wp[0] - p.x, dv = wp[1] - p.v, d = hypot(dx, dv);
    if (d < .45) {
      iw.path.shift();
      if (!iw.path.length) { iw.path = null; iw.legs.shift(); }
      return;
    }
    const spd = w.go > 1.05 ? 2.05 : 1.48;
    const to = atan2(dx, dv);
    p.h = ang(p.h + cl(ang(to - p.h), -5.0 * dt, 5.0 * dt));
    p.x += (dx / d) * spd * dt;
    p.v += (dv / d) * spd * dt;
    p.gait = (p.gait || 0) + spd * dt;
    p.go = (p.go || 0) + (min(1, spd / 1.4) - (p.go || 0)) * min(1, dt * 7);
    p.y = Court.ground(p.x, p.v, p.y + .2);
  },

  tick(dt, w, m) {
    if (!Own.on || Own.L?.base !== 'nielit') return;
    if (!this.ready) this.init();
    const wet = typeof Weather !== 'undefined' && (this.rainHuddle ? (Weather.rain || 0) >= .12 : (Weather.rain || 0) >= .25);
    const dry = !wet;
    const ok = Folk.here && !Haunt.on && dry && !(typeof Sky !== 'undefined' && Sky.powerOff());
    if (this.inviteWalk) {
      if (!ok) this.cancelInviteWalk(true);
      else this.stepInviteWalk(dt, w);
    }
    const win = ok ? this.windowOf(m) : '';
    const wrapping = ok && this.isWrapping(m);
    if (this.given && (!win || wrapping || this.given.p.off || this.given.p.leaving)) this.giveBack();
    this.cutInT = max(0, this.cutInT - dt);
    this.lightYellT = max(0, this.lightYellT - dt);

    if (this.pickupCleanup.length) {
      this.pickupCleanup = this.pickupCleanup.filter(p => {
        if (p.off || (this.play && this.play.npcs.includes(p))) return false;
        this.stepLeave(p, dt, this.HOSTEL_EXIT);
        return !p.off;
      });
    }
    if (this.pickupWalk) {
      if (!ok || w.f !== 0) {
        for (const p of this.pickupWalk.npcs) { p.off = true; p.go = 0; }
        this.pickupWalk = null;
      } else {
        this.stepPickupWalk(dt, w);
        return;
      }
    }
    const sess = ok ? this.sessionOf(m) : null;
    if (win && win !== this.lastWin) {
      this.lastWin = win;
      this.rollSession();
      this.packCalled = false;
      this.pintuDone = false;
    } else if (!win && !wrapping) {
      if (this.play?.pickup) { this.stepPlay(dt, w, m, ok, false); return; }
      if (this.play) this.endMatch(wet ? 'rain' : 'closed');
      if (typeof Volleyball !== 'undefined' && Volleyball.play?.pickup) return;
      this.lastWin = '';
      this.ball = null; this.vball = null;
      this.stray = null; this.strayLob = null; this.queued = false; this.readyStepIn = false; this.lightFixer = null; this.packCalled = false;
      if (wet && Folk.here && !Haunt.on) {
        if (!this.rainHuddle && [...this.cast, ...this.vcast].some(p => !p.off && !p.leaving)) this.startRainShelter();
        if (this.rainHuddle) { this.stepRainShelter(dt, w); this.stepPintuRun(dt); return; }
      } else if (this.rainHuddle && dry) {
        this.onRainClear();
      }
      for (const p of [...this.cast, ...this.vcast]) {
        if (this.pickupCleanup.includes(p)) continue;
        p.off = true; p.leaving = false; p.wp = 0; p.swing = 0; p.queue = false; p.badmPhone = false;
        p.rainRun = false; p.rainWait = false; p.rainSpot = null; p.rainWay = null;
      }
      this.stepPintuRun(dt);
      return;
    }
    if (this.rainHuddle && dry) this.onRainClear();
    if (!wrapping) this.packCalled = false;
    this.stepPintuRun(dt);
    if (this.play) {
      this.stepPlay(dt, w, m, ok, wrapping);
      return;
    }

    // Periodically rotate singles/doubles and swap waiting sideline players in during rally pauses
    if (!wrapping) {
      this.rotateT -= dt;
      if (this.rotateT <= 0 && (!this.ball || this.ball.pause > 0)) {
        this.rotateT = 36 + random() * 18;
        this.giveBack();
        this.doubles = sess && m >= sess.wind + 6 ? false : random() < .55;
        this.rotIdx++;
      }
      if (sess && m >= sess.wind + 6) this.doubles = false;
    }

    // ---- South Badminton Court (Morning 06:00–09:50, Lunch 13:00–13:55, Evening 16:00–21:50) ----
    const dipu = this.activeFolkPlayer('Dipu', 'badmDipu');
    const pintu = m < 1085 ? this.activeFolkPlayer('Pintu', 'badmPintu') : null;
    const peakHour = m >= 960 && m <= 1085;
    const colOn = (win === 'lunch') || (win === 'evening' && m < 1105 && (peakHour || this.eveColleagues));
    const colLeave = win === 'evening' && m >= 1105 && m < 1110;

    const eligible = [];
    for (const p of this.cast) {
      const isCol = p.role === 'colleague';
      const windLeave = !!(sess && p.leaveOff != null && m >= sess.wind + p.leaveOff);
      if (isCol && (wrapping || colLeave || windLeave || (win === 'evening' && m >= 1110))) {
        if (!p.off) { if (win === 'evening' && m >= 1110) { p.off = true; p.leaving = false; p.go = 0; p.swing = 0; p.queue = false; } else this.stepLeave(p, dt, this.COL_EXIT); }
        continue;
      }
      const wantOn = !wrapping && !windLeave && Court.turn('badminton') && (isCol ? colOn : !!win);
      if (wrapping || windLeave) { if (!p.off) this.stepLeave(p, dt, this.HOSTEL_EXIT); continue; }
      if (!wantOn) { p.off = true; p.leaving = false; p.go = 0; p.swing = 0; p.queue = false; continue; }
      if (p.off) {
        p.off = false; p.leaving = false; p.wp = 0;
        if (p.seat) { [p.hx, p.hv, p.hh] = p.seat; p.seat = null; }
        if (p.id === 'bs_sit') p.sit = 'floor';
        p.x = p.hx; p.v = p.hv; p.h = p.hh; p.y = Court.ground(p.x, p.v, .2);
      }
      if (p === this.lightFixer) { p.queue = true; continue; }
      if (!this.sits(p)) eligible.push(p);
      else {
        p.queue = false; p.go = 0; p.swing = 0;
        const talk = Folk.with?.g.includes(p);
        const to = talk ? atan2(w.x - p.x, w.v - p.v) : atan2(this.CX - p.x, this.CV - p.v);
        p.h = ang(p.h + cl(ang(to - p.h), -3.0 * dt, 3.0 * dt));
      }
    }
    if (!wrapping && dipu) eligible.unshift(dipu);
    if (!wrapping && pintu && this.pintuPlays) eligible.push(pintu);
    const given = !wrapping && this.given?.p;
    if (given && !eligible.includes(given)) eligible.push(given);

    // #4 Sideline student walks over to flip the court bulb switch back on
    if (this.lightFixer && !wrapping) {
      const lamp = this.courtLamp();
      if (!lamp || !lamp.o?.off || this.lightFixer.off) {
        this.lightFixer = null;
      } else {
        const tx = lamp.x + .55, tv = lamp.v;
        this.driftTo(this.lightFixer, tx, tv, atan2(lamp.x - this.lightFixer.x, lamp.v - this.lightFixer.v), dt, 1.45);
        if (hypot(this.lightFixer.x - tx, this.lightFixer.v - tv) < .45) {
          this.lightFixT -= dt;
          if (this.lightFixT <= 0) { this.setCourtLight(false); this.lightFixer = null; }
        }
      }
    }

    const bPlayers = [];
    if (!wrapping && eligible.length >= 2) {
      const cSlots = this.courtSlots(this.doubles && eligible.length >= 4);
      const nPlay = cSlots.length;
      const rot = this.rotIdx % eligible.length;
      const ordered = [...eligible.slice(rot), ...eligible.slice(0, rot)];
      // Keep Dipu on court whenever present
      if (dipu) {
        const di = ordered.indexOf(dipu);
        if (di >= nPlay - !!given) { ordered.splice(di, 1); ordered.unshift(dipu); }
      }
      if (given) { ordered.splice(ordered.indexOf(given), 1); ordered.splice(nPlay / 2, 0, given); }
      const wSpots = this.waitSpots();
      let wi = 0;
      ordered.forEach((p, i) => {
        p.swing = max(0, (p.swing || 0) - dt * 3.2);
        if (i < nPlay) {
          const sl = cSlots[i];
          p.queue = false; p.side = sl.side; p.hx = sl.x; p.hv = sl.v; p.hh = sl.h;
          bPlayers.push(p);
        } else {
          p.queue = true; p.side = 0;
          const ws = wSpots[wi++ % wSpots.length];
          p.hx = ws[0]; p.hv = ws[1];
          const talk = Folk.with?.g.includes(p);
          const to = talk ? atan2(w.x - p.x, w.v - p.v) : atan2(this.CX - p.x, this.CV - p.v);
          this.driftTo(p, ws[0], ws[1], to, dt, 1.3);
        }
      });
    }
    if (!wrapping && bPlayers.length >= 2) this.ball = this.stepRally(this.ball, bPlayers, false, dt);
    else this.ball = null;

    // ---- North Volleyball Court (occasional 5–6 students + sideline watcher) ----
    const vPlayers = [];
    if (typeof Volleyball !== 'undefined' && Volleyball.play) {
      this.vball = null;
    } else {
      const vslots = this.volleySlots();
      for (const p of this.vcast) {
        const windLeave = !!(sess && p.leaveOff != null && m >= sess.wind + p.leaveOff);
        const wantOn = !wrapping && !windLeave && (Court.host ? Court.turn('volleyball') : this.volleyOn) && !!win;
        if (wrapping || windLeave) { if (!p.off) this.stepLeave(p, dt, this.HOSTEL_EXIT); continue; }
        if (wantOn) {
          if (p.off) {
            p.off = false; p.leaving = false; p.wp = 0;
            if (p.slot >= 0 && vslots[p.slot]) {
              const sl = vslots[p.slot];
              p.hx = sl.x; p.hv = sl.v; p.hh = sl.h; p.side = sl.side;
            } else {
              p.hx = -26.5; p.hv = 12.2; p.hh = -1.15; p.side = 0;
            }
            p.x = p.hx; p.v = p.hv; p.h = p.hh; p.y = Court.ground(p.x, p.v, .2);
          }
          p.swing = max(0, p.swing - dt * 3.2);
          if (p.watch) {
            p.go = 0;
            const talk = Folk.with?.g.includes(p);
            const to = talk ? atan2(w.x - p.x, w.v - p.v) : atan2(this.VX - p.x, this.VV - p.v);
            p.h = ang(p.h + cl(ang(to - p.h), -3.0 * dt, 3.0 * dt));
          } else vPlayers.push(p);
        } else { p.off = true; p.leaving = false; p.go = 0; p.swing = 0; }
      }
      if (!wrapping && vPlayers.length >= 2) this.vball = this.stepRally(this.vball, vPlayers, true, dt);
      else this.vball = null;
    }

    // #2 Walk across live court -> pause rally & call out
    if (!wrapping && w && w.f === 0) {
      const inBadm = bPlayers.length >= 2 && w.x > -39.5 && w.x < -27.5 && w.v > 1.2 && w.v < 7.2;
      const inVoll = vPlayers.length >= 2 && w.x > -40.0 && w.x < -27.0 && w.v > 10.7 && w.v < 18.3;
      if (inBadm || inVoll) {
        const list = inBadm ? bPlayers : vPlayers;
        const bl = inBadm ? this.ball : this.vball;
        if (bl) bl.pause = max(bl.pause, 1.0);
        for (const p of list) p.h = ang(p.h + cl(ang(atan2(w.x - p.x, w.v - p.v) - p.h), -5 * dt, 5 * dt));
        if (this.cutInT <= 0 && !Folk.with && !Folk.now) {
          const near = list.slice().sort((a, b) => hypot(a.x - w.x, a.v - w.v) - hypot(b.x - w.x, b.v - w.v))[0];
          const inOther = inBadm && typeof Volleyball !== 'undefined' && !!Volleyball.play;
          const line = inOther && Talk.sportSwitch ? this.pickFresh('goVol', Talk.sportSwitch.backToVolley) : this.pick(Talk.badminton.cutIn);
          if (near) Folk.say([near.name, line]);
          this.cutInT = 10;
        }
      }
    }

    // #3 Stray shuttlecock resting & tossed back
    if (this.stray) {
      this.stray.t += dt;
      if (this.ball) this.ball.pause = max(this.ball.pause, 1.5);
      if (this.stray.t > 18) this.stray = null;
    }
    if (this.strayLob) {
      this.strayLob.t += dt;
      if (this.ball) this.ball.pause = max(this.ball.pause, 1.0);
      if (this.strayLob.t >= this.strayLob.dur) {
        const toP = this.strayLob.toP;
        this.strayLob = null;
        if (this.ball) this.ball.pause = .35;
        if (!Folk.with && !Folk.now && w && w.f === 0 && (w.y ?? 0) < 1.0 && !(typeof Volleyball !== 'undefined' && Volleyball.play) && toP && hypot(w.x - toP.x, w.v - toP.v) < 8) {
          const line = this.pick(Talk.badminton.strayThanks);
          if (Answers[line]) Folk.faces(toP, w, 9, [toP.name, line]);
          else Folk.say([toP.name, line]);
        }
      }
    }

    // #1 Waiting in turn queue -> called up after a rally
    if (this.queued) {
      if (!w || hypot(w.x - this.CX, w.v - this.CV) > 13) this.queued = false;
      else {
        this.queueT -= dt;
        if (this.queueT <= 0 && !Folk.with && !Folk.now && !Folk.lines.length) {
          const caller = (this.queueBy && !this.queueBy.off && !this.queueBy.leaving)
            ? this.queueBy
            : this.cast.find(p => !p.off && !p.leaving && p.role === 'student' && p.queue) || this.cast[0];
          this.queued = false;
          this.readyStepIn = true;
          if (caller) Folk.faces(caller, w, 9, [caller.name, this.pick(Talk.badminton.yourTurn)]);
        }
      }
    }

    // Proactive after-6:30 PM "why are you still here?" greeting from sideline students
    if (!wrapping && win === 'evening' && m >= 1110 && m < this.WRAP_E && w && w.f === 0 && !Folk.with && !Folk.now && !Folk.lines.length) {
      this.lateGreetT = max(0, this.lateGreetT - dt);
      if (this.lateGreetT <= 0 && this.lateGreeted < 4) {
        const pool = [...this.cast.filter(p => !p.off && !p.leaving && p.role === 'student' && (p.queue || p.id === 'bs_sit'))];
        if (dipu) pool.push(dipu);
        const near = pool.find(p => hypot(p.x - w.x, p.v - w.v) < 6.5);
        if (near) {
          const src = Folk.awake ? [...Talk.after630, ...Talk.after630Dark] : Talk.after630;
          const line = this.pick(src);
          Folk.faces(near, w, 7.5, [near.name, line[0][1]]);
          this.lateGreetT = 40 + random() * 25;
          this.lateGreeted++;
        }
      }
    }

    // #5 9:45 PM pack-up callout as students head back to the hostel
    if (wrapping && m >= this.WRAP_E && !this.packCalled && w && w.f === 0 && hypot(w.x - this.CX, w.v - this.CV) < 18 && !Folk.with && !Folk.now) {
      const leaver = [...this.cast, ...this.vcast].find(p => !p.off && p.leaving && p.role === 'student');
      if (leaver) {
        this.packCalled = true;
        Folk.faces(leaver, w, 12, [leaver.name, this.pick(Talk.badminton.packUp)]);
      }
    }
  },

  stepRally(bl, players, isVolley, dt) {
    const cx = isVolley ? this.VX : this.CX, cv = isVolley ? this.VV : this.CV;
    if (!bl) {
      const a = players.find(p => p.side < 0) || players[0];
      const b = players.find(p => p.side > 0 && p !== a) || players[1];
      return this.launchBall(a, b, isVolley, true);
    }
    if (bl.pause > 0) {
      bl.pause -= dt;
      for (const p of players) this.driftTo(p, p.hx ?? p.x, p.hv ?? p.v, p.hh ?? p.h, dt, .85);
      if (bl.pause <= 0) {
        const a = players[floor(random() * players.length)];
        const foes = players.filter(p => p.side !== a.side);
        const b = (foes.length ? foes : players.filter(p => p !== a))[floor(random() * max(1, foes.length || players.length - 1))] || a;
        return this.launchBall(a, b, isVolley, true);
      }
      return bl;
    }
    bl.t += dt;
    const u = cl(bl.t / bl.dur);
    for (const p of players) {
      if (p === bl.target) {
        const tx = bl.to[0] + (p.side < 0 ? -.25 : .25), tv = bl.to[2];
        this.driftTo(p, tx, tv, atan2(cx - p.x, cv - p.v), dt, isVolley ? 1.8 : 2.1);
      } else {
        const swayX = (p.hx ?? p.x) + sin(Folk.t * 1.1 + (p.n || p.plain || 0)) * .32;
        const swayV = (p.hv ?? p.v) + cos(Folk.t * .9 + (p.n || p.plain || 0) * 1.3) * .38;
        this.driftTo(p, swayX, swayV, atan2(cx - p.x, cv - p.v), dt, .9);
      }
    }
    if (u >= 1) {
      const h = bl.target;
      if (h && players.includes(h)) {
        if (random() < (isVolley ? .12 : .14)) {
          if (!isVolley) {
            this.rallyCount++;
            const pw = Folk.w;
            const inVolley = typeof Volleyball !== 'undefined' && !!Volleyball.play;
            const nearSide = pw && pw.f === 0 && (pw.y ?? 0) < 1.0 && !this.play && !inVolley
              && pw.x > -27.8 && pw.x < -23.2 && pw.v > 0.2 && pw.v < 7.8;
            if (this.rallyCount >= 3 && !this.stray && !this.strayLob && nearSide) {
              const sx = -26.4 + random() * 1.3, sv = 1.0 + random() * 4.5;
              if (hypot(pw.x - sx, pw.v - sv) < 4.5) {
                this.rallyCount = 0;
                this.stray = {x: sx, v: sv, y: 0, t: 0};
                bl.pause = 2.0;
                if (!Folk.with && !Folk.now && !(typeof Wheel !== 'undefined' && Wheel.on)) Folk.say([h.name, this.pick(Talk.badminton.strayAsk)]);
                return bl;
              }
            }
          }
          bl.pause = 1.1 + random() * .9;
          return bl;
        }
        h.swing = 1;
        const mates = players.filter(p => p.side === h.side && p !== h);
        const foes = players.filter(p => p.side !== h.side);
        const to = (isVolley && mates.length && random() < .36)
          ? mates[floor(random() * mates.length)]
          : (foes.length ? foes[floor(random() * foes.length)] : players.find(p => p !== h) || h);
        return this.launchBall(h, to, isVolley, false);
      }
      bl.pause = 1.0;
    }
    return bl;
  },

  /** How far to turn off so as not to walk through somebody who is in the way. */
  round(p, ux, uv, left) {
    let turn = 0;
    for (const q of [...this.cast, ...this.vcast, Folk.w, this.given?.p, this.activeFolkPlayer('Dipu', 'badmDipu'), this.activeFolkPlayer('Pintu', 'badmPintu')]) {
      if (!q || q === p || q.off || q.f) continue;
      const x = q.x - p.x, v = q.v - p.v, d = hypot(x, v), ahead = x * ux + v * uv;
      if (d > 1.1 || ahead < -.1 || ahead > left + .3) continue;
      const side = x * uv - v * ux; // > 0: they are on the right
      const k = (1.1 - d) * 1.9 * (side > -.05 ? -1 : 1);
      if (abs(k) > abs(turn)) turn = k;
    }
    return turn;
  },
  driftTo(p, tx, tv, faceH, dt, maxSpd) {
    if (Folk.with?.g.includes(p)) { p.go = 0; return; }
    const dx = tx - p.x, dv = tv - p.v, d = hypot(dx, dv);
    if (d > .12) {
      const spd = min(maxSpd, d * 2.6), to = atan2(dx, dv) + (maxSpd < 2.2 ? this.round(p, dx / d, dv / d, d) : 0);
      p.x += sin(to) * spd * dt; p.v += cos(to) * spd * dt;
      p.gait = (p.gait || 0) + spd * dt;
      p.go = (p.go || 0) + (spd / 1.4 - (p.go || 0)) * min(1, dt * 7);
    } else {
      p.go = (p.go || 0) * max(0, 1 - dt * 8);
    }
    p.h = ang(p.h + cl(ang(faceH - p.h), -5 * dt, 5 * dt));
    p.y = Court.ground(p.x, p.v, .2);
  },

  launchBall(fromP, toP, isVolley, serve) {
    const startY = isVolley ? (serve ? 1.55 : 2.2) : (serve ? 1.1 : 1.85);
    const fx = fromP.x + sin(fromP.h) * .35, fv = fromP.v + cos(fromP.h) * .35;
    const minV = isVolley ? 10.6 : 1.2, maxV = isVolley ? 18.4 : 7.2;
    const tx = cl((toP.hx ?? toP.x) + (random() - .5) * 1.9, toP.side < 0 ? -39.4 : -32.2, toP.side < 0 ? -34.8 : -27.4);
    const tv = cl((toP.hv ?? toP.v) + (random() - .5) * 2.1, minV, maxV);
    const overNet = fromP.side !== toP.side;
    const dur = isVolley
      ? (overNet ? .98 + random() * .34 : .68 + random() * .2)
      : (overNet ? .72 + random() * .26 : .62);
    const peak = isVolley
      ? (overNet ? 3.4 + random() * 1.2 : 2.9 + random() * .5)
      : (overNet ? 2.3 + random() * .8 : 2.1);
    fromP.swing = 1;
    this.soundHit(fx, fv, isVolley, serve ? .07 : .095);
    return {from: [fx, startY, fv], to: [tx, 1.4, tv], t: 0, dur, peak, hitter: fromP, target: toP, pause: 0};
  },

  ballPos(b) {
    if (!b || b.pause > 0) return null;
    const u = cl(b.t / b.dur);
    const x = mix(b.from[0], b.to[0], u), v = mix(b.from[2], b.to[2], u);
    const base = mix(b.from[1], b.to[1], u);
    const arc = 4 * u * (1 - u) * max(0, b.peak - (b.from[1] + b.to[1]) / 2);
    return [x, base + arc, v, u];
  },

  how(p) {
    if (!this.ready || !Folk.here || Haunt.on || p.path || p.legs?.length || p.off) return null;
    if (p.badmPhone) {
      return {arms: s => s > 0 ? [[.12, 1.38, .26], [.24, 1.16, .10]] : null};
    }
    if (this.pintuRun?.p === p) return null;
    const sw = p.swing || 0;
    if (this.play && this.play.npcs.includes(p)) {
      return {arms: s => s > 0 ? [[.18, 1.02 + .78 * sw, .32 + .12 * sin(sw * PI)], [.26, 1.14, .08]] : null};
    }
    if (this.given?.p === p || (p.id === 'Dipu' && p.at === 'badmDipu')) {
      return p.queue ? null : {arms: s => s > 0 ? [[.18, 1.02 + .78 * sw, .32 + .12 * sin(sw * PI)], [.26, 1.14, .08]] : null};
    }
    if (p.id === 'Pintu' && p.at === 'badmPintu' && this.pintuPlays && !p.queue) {
      return {arms: s => s > 0 ? [[.18, 1.02 + .78 * sw, .32 + .12 * sin(sw * PI)], [.26, 1.14, .08]] : null};
    }
    return null;
  },

  /** A shuttlecock for the films: the cork at [at], the feathers opening towards [dir]. [z]: its size, 1 is a real one. */
  shuttleAt(r, at, dir, z = 1) {
    const unit = q => { const l = hypot(...q) || 1; return q.map(k => k / l); }, x = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], d = unit(dir), p = unit(x(d, abs(d[1]) > .9 ? [1, 0, 0] : [0, 1, 0])), q = x(d, p), N = 12;
    const on = (i, w, l) => { const a = i / N * PI * 2, c = cos(a) * w * z, s = sin(a) * w * z; return at.map((k, j) => k + d[j] * l * z + p[j] * c + q[j] * s); };
    r.orb(...at, .0145 * z, .0145 * z, [.93, .90, .80]);
    for (let i = 0; i < N; i++) { r.bar(on(i, .010, .008), on(i, .030, .072), .0032 * z, [.97, .96, .92]); r.bar(on(i, .021, .044), on(i, .031, .076), .0072 * z, [.97, .96, .92]); r.bar(on(i, .0205, .040), on(i + 1, .0205, .040), .0016 * z, [.62, .30, .24]); }
  },
  /** The real racket between two points: [hand] at the grip, the head towards [tip], its strings facing [face]. For films seen through the player's eyes. */
  racketAt(r, hand, tip, face) {
    this.buildRacketMeshes(r); if (!this.racketGpu || !r.gl || !r.lit?.u) return;
    const unit = q => { const l = hypot(...q) || 1; return q.map(z => z / l); }, x = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], rise = r.rise || 0;
    const H = [hand[0], hand[1] + rise, -hand[2]], Y = unit([tip[0] - hand[0], tip[1] - hand[1], hand[2] - tip[2]]), X = unit(x(Y, [face[0], face[1], -face[2]])), Z = x(X, Y), gl = r.gl, {u} = r.lit;
    gl.uniformMatrix4fv(u.model, false, new Float32Array([...X, 0, ...Y, 0, ...Z, 0, ...H, 1])); gl.uniform3f(u.stretch, 1, 1, 1); gl.uniform4f(u.paint, 0, 0, 0, 0); gl.bindVertexArray(this.racketGpu.vao); gl.drawArrays(gl.TRIANGLES, 0, this.racketGpu.n);
  },
  drawRacket(r, p, idle = false) {
    this.buildRacketMeshes(r);
    if (!this.racketGpu || !r.gl || !r.lit?.u) return;
    const s = sin(p.h), c = cos(p.h), sw = idle ? 0 : (p.swing || 0);
    const T = p.tall || 1, at = (a, b, f) => { f += (p.lean || 0) * b; return [p.x + a * c + f * s, p.y + b * T, p.v - a * s + f * c]; }; // [tall], [lean]: like the figure that holds it
    const hand = idle ? at(.25, .86, .08) : at(.18, 1.02 + .78 * sw, .32 + .12 * sin(sw * PI));
    const tip = idle ? at(.27, .36, .18) : at(.18 + .04 * sw, 1.02 + .78 * sw + .34 + .28 * sw, .32 + .24 + .18 * sin(sw * PI));
    const handGL = [hand[0], hand[1], -hand[2]], tipGL = [tip[0], tip[1], -tip[2]];
    const dy = [tipGL[0] - handGL[0], tipGL[1] - handGL[1], tipGL[2] - handGL[2]];
    const yl = hypot(...dy) || 1;
    const Y = [dy[0] / yl, dy[1] / yl, dy[2] / yl];
    const refZ = idle ? [c, 0, s] : [s, 0, -c];
    let X = [Y[1] * refZ[2] - Y[2] * refZ[1], Y[2] * refZ[0] - Y[0] * refZ[2], Y[0] * refZ[1] - Y[1] * refZ[0]];
    const xl = hypot(...X);
    if (xl < 1e-4) X = [1, 0, 0]; else X = [X[0] / xl, X[1] / xl, X[2] / xl];
    const Z = [X[1] * Y[2] - X[2] * Y[1], X[2] * Y[0] - X[0] * Y[2], X[0] * Y[1] - X[1] * Y[0]];
    const sc = 1.18;
    const ctr = [handGL[0] + Y[0] * .05 * sc, handGL[1] + Y[1] * .05 * sc, handGL[2] + Y[2] * .05 * sc];
    const gl = r.gl, {u} = r.lit;
    gl.uniformMatrix4fv(u.model, false, new Float32Array([
      X[0] * sc, X[1] * sc, X[2] * sc, 0,
      Y[0] * sc, Y[1] * sc, Y[2] * sc, 0,
      Z[0] * sc, Z[1] * sc, Z[2] * sc, 0,
      ctr[0], ctr[1], ctr[2], 1,
    ]));
    gl.uniform3f(u.stretch, 1, 1, 1);
    gl.uniform4f(u.paint, 0, 0, 0, 0);
    gl.bindVertexArray(this.racketGpu.vao);
    gl.drawArrays(gl.TRIANGLES, 0, this.racketGpu.n);
  },

  grillDoor() {
    return Own.place?.doors?.find(d => d.o.m === 'irongate') || null;
  },

  grillLabel() {
    return ['Unlatch the grill', 'Slide the bolt', 'Open the grill'][this.grillStep] || 'Open the grill';
  },

  grillSound(step, x, v) {
    if (typeof Night === 'undefined' || !Night.c || typeof Voice === 'undefined' || !Voice.on) return;
    const o = Court.from(x, v, .32);
    if (step === 1) {
      Night.tone(o, 920, 420, .06, .18, {type: 'square', soft: .002});
      Night.rush(o, 2100, 1100, .04, .09, {q: 2.4, soft: .002});
    } else if (step === 2) {
      Night.rush(o, 1600, 720, .14, .15, {q: 1.8, soft: .004});
      Night.tone(o, 540, 260, .09, .20, {type: 'triangle', soft: .003});
    } else {
      Night.tone(o, 260, 110, .16, .24, {type: 'triangle', soft: .004});
      Night.creak?.(x, v, .6);
    }
  },

  grillPress(d) {
    this.grillStep++;
    if (this.grillStep < 3) {
      Own.place.swing.set(d.o.id, this.grillStep === 1 ? .035 : .055);
      this.grillSound(this.grillStep, d.o.x, d.o.v);
      return;
    }
    this.grillUnlocked = true;
    d.shut = false;
    d.open = true;
    if (d.bar) d.bar.off = true;
    this.grillSound(3, d.o.x, d.o.v);
  },

  grillTick(dt, w) {
    if (!Own.on || Own.L?.base !== 'nielit') return;
    const d = this.grillDoor();
    if (!d) return;
    const m = typeof Sky !== 'undefined' ? Sky.shown() : 720;
    const haunt = typeof Haunt !== 'undefined' && !!Haunt.on;
    const wasHaunt = this.grillHaunt;
    this.grillHaunt = haunt;
    const night = haunt || m >= 1080 || m < 360;
    if (this.grillNight === null) {
      this.grillNight = night;
      this.grillStep = 0;
      this.grillUnlocked = false;
      d.shut = night;
      d.open = !night;
      if (d.bar) d.bar.off = !night;
      Own.place.swing.set(d.o.id, night ? 0 : 1);
      return;
    }
    if (haunt && !wasHaunt) {
      this.grillNight = true;
      this.grillStep = 0;
      this.grillUnlocked = false;
      d.shut = true;
      d.open = false;
      if (d.bar) d.bar.off = false;
      Own.place.swing.set(d.o.id, 0);
      return;
    }
    if (night && !this.grillNight) {
      if (w && hypot(d.o.x - w.x, d.o.v - w.v) < .85) return;
      this.grillNight = true;
      this.grillStep = 0;
      this.grillUnlocked = false;
      d.shut = true;
      d.open = false;
      if (d.bar) d.bar.off = false;
    } else if (!night && this.grillNight) {
      this.grillNight = false;
      this.grillStep = 0;
      this.grillUnlocked = false;
      d.shut = false;
      d.open = true;
      if (d.bar) d.bar.off = true;
    } else if (this.grillNight && !this.grillUnlocked) {
      d.shut = true;
      d.open = false;
      if (d.bar) d.bar.off = false;
    }
  },

  grillOffer(w, try_) {
    if (!w || w.f !== 0 || Court.host) return;
    const d = this.grillDoor();
    if (!d || !d.shut) return;
    const side = w.v >= d.o.v ? .14 : -.14;
    try_(d.o.x, d.o.v + side, d.y, 2.2, {p: [d.o.x, d.y + 1.05, d.o.v + side], text: this.grillLabel(), do: () => this.grillPress(d)});
  },

  grillOfferTrap(w, at) {
    if (!w || w.f !== 0) return null;
    const d = this.grillDoor();
    if (!d || !d.shut) return null;
    const side = w.v >= d.o.v ? .14 : -.14;
    if (at(d.o.x, d.o.v + side, 2.2, .85)) return {p: [d.o.x, d.y + 1.05, d.o.v + side], text: this.grillLabel(), do: () => this.grillPress(d)};
    return null;
  },

  /** Return the exact subset of court cast currently rendered under Gfx.crowd so draw() and offers() always match. */
  shownCast(list, isVolley = false) {
    const crowdMode = typeof Gfx !== 'undefined' ? Gfx.crowd : 'normal';
    const vPlaying = typeof Volleyball !== 'undefined' && !!Volleyball.play;
    const sparse = !this.play && !vPlaying && crowdMode === 'story';
    if (!sparse) return list.filter(p => !p.off);
    const out = [];
    let active = 0, side = 0;
    for (const p of list) {
      if (p.off) continue;
      if (typeof Folk !== 'undefined' && Folk.with?.g?.includes(p)) { out.push(p); continue; }
      const isSide = isVolley ? !!p.watch : (p.queue || this.sits(p));
      if (isSide) {
        if (side < 1) { out.push(p); side++; }
      } else if (active < 2) {
        out.push(p); active++;
      }
    }
    return out;
  },

  offers(w, try_) {
    this.grillOffer(w, try_);
    if (!w || w.f !== 0 || this.play || (typeof Volleyball !== 'undefined' && Volleyball.play)) return;
    const lamp = this.courtLamp();
    if (lamp && !Sky.powerOff()) {
      try_(lamp.x, lamp.v, 0, 2.2, {p: [lamp.x, 1.30, lamp.v], text: lamp.o?.off ? 'Switch light on' : 'Switch light off', do: () => this.toggleLight(w)});
    }
    if (!this.ready || !Folk.here || Haunt.on) return;
    // Play-anytime gear pickups (Startup inner office, Admin Ground Floor Sports Room, Court sideline)
    if (typeof Bag !== 'undefined') {
      for (const sp of Court.gear(this.GEAR_SPOTS)) {
        const gy = this.gearGrabY(sp);
        if (this.takenGear[sp.kind] === sp.id && Bag.has(sp.kind)) {
          try_(sp.x, sp.v, gy, 2.2, {p: [sp.x, gy + .18, sp.v], text: `Put back ${sp.kind === 'racket' ? 'racket' : 'volleyball'}`, do: () => { Bag.drop(sp.kind); this.takenGear[sp.kind] = null; }});
        } else if (this.takenGear[sp.kind] !== sp.id && !Bag.has(sp.kind)) {
          try_(sp.x, sp.v, gy, 2.2, {p: [sp.x, gy + .18, sp.v], text: sp.court ? `Play ${sp.kind === 'racket' ? 'badminton' : 'volleyball'}` : `Take ${sp.label.toLowerCase()}`, do: () => {
            if (sp.court) { this.startPickup(w, sp.kind === 'racket' ? 'badminton' : 'volleyball'); }
            else { this.takenGear[sp.kind] = sp.id; Bag.take(sp.kind); }
          }});
        }
      }
      if (!this.pickupWalk && (typeof Weather === 'undefined' || (Weather.rain || 0) < .3) && !Sky.powerOff()) {
        const [bx, bv] = Court.host ? Court.mid : [this.CX, this.CV], [vx, vv] = Court.host ? Court.mid : [this.VX, this.VV];
        if (Bag.has('racket') && hypot(w.x - bx, w.v - bv) < 8.5) {
          try_(bx, bv, .6, 9.0, {p: [bx, 1.35, bv], text: 'Play badminton', do: () => this.startPickup(w, 'badminton')});
        }
        if (Bag.has('vball') && hypot(w.x - vx, w.v - vv) < 9.5) {
          try_(vx, vv, .6, 10.0, {p: [vx, 1.55, vv], text: 'Play volleyball', do: () => this.startPickup(w, 'volleyball')});
        }
      }
    }
    if (this.stray) {
      try_(this.stray.x, this.stray.v, this.stray.y, 2.4, {p: [this.stray.x, this.stray.y + .25, this.stray.v], text: 'Toss shuttle back', do: () => this.tossStray(w)});
    }
    for (const p of this.shownCast(this.cast, false)) {
      if (p.leaving) continue;
      if (p.rainWait || p.rainRun || p.queue || this.sits(p)) try_(p.x, p.v, p.y, 2.6, {p: [p.x, p.y + (p.sit === 'floor' ? .85 : p.sit ? 1.0 : 1.35), p.v], text: 'Talk', do: () => Folk.open(p, w)});
      else try_(p.x, p.v, p.y, 2.6, {p: [p.x, p.y + 1.35, p.v], text: 'Talk', do: () => Folk.faces(p, w, 5.5, [p.name, this.pick(Talk.badminton.busy)])});
    }
    for (const p of this.shownCast(this.vcast, true)) {
      if (p.leaving) continue;
      try_(p.x, p.v, p.y, 2.6, {p: [p.x, p.y + 1.35, p.v], text: 'Talk', do: () => Folk.open(p, w)});
    }
  },

  drawGear(r, w) {
    if (!this.ready || !Folk.here || Haunt.on || w.f !== 0) return;
    r.rise = 0;
    for (const sp of Court.gear(this.GEAR_SPOTS)) {
      if (this.takenGear[sp.kind] === sp.id) continue;
      if (hypot(sp.x - w.x, sp.v - w.v) > 26) continue;
      const y0 = this.gearY(sp);
      const sn = sin(sp.h), cs = cos(sp.h), pt = (lat, dy, fwd) => [sp.x + lat * cs + fwd * sn, y0 + dy, sp.v - lat * sn + fwd * cs];
      if (sp.kind === 'racket') {
        r.bar(pt(0, .025, -.30), pt(0, .025, -.14), .017, [.16, .14, .13], .015);
        r.bar(pt(0, .025, -.14), pt(0, .025, .07), .007, [.86, .28, .18], .006);
        let prev = null;
        for (let i = 0; i <= 14; i++) {
          const a = (i / 14) * PI * 2;
          const cur = pt(cos(a) * .09, .025, .19 + sin(a) * .12);
          if (prev) r.bar(prev, cur, .0065, [.14, .15, .17], .0065);
          prev = cur;
        }
        r.orb(...pt(.12, .03, -.06), .024, .024, [.96, .96, .94], .024, sp.h);
      } else {
        r.orb(sp.x, y0 + .105, sp.v, .105, .105, [.95, .92, .82], .105, sp.h);
        r.bar(pt(-.09, .12, .05), pt(.09, .09, .05), .014, [.16, .42, .78], .014);
        r.bar(pt(-.04, .03, .08), pt(.05, .17, .07), .014, [.90, .72, .22], .014);
      }
    }
  },

  draw(r, w) {
    this.drawGear(r, w);
    const npcFar = typeof Gfx !== 'undefined' ? Gfx.distCfg().npc : 95;
    if (!this.ready || !Folk.here || Haunt.on || w.f !== 0 || hypot(w.x - this.CX, w.v - (this.CV + 4)) > npcFar) return;
    const vPlaying = typeof Volleyball !== 'undefined' && !!Volleyball.play;
    r.rise = 0;
    for (const p of this.shownCast(this.cast, false)) {
      const isWatch = this.sits(p);
      const inPlay = this.play ? this.play.npcs.includes(p) : false;
      const sheltering = !!(p.rainRun || p.rainWait || p.rainSpot);
      const idleHold = sheltering ? (!isWatch && !p.leaving) : (this.play ? (!isWatch && !inPlay && !p.leaving) : (p.queue && !p.leaving));
      const active = sheltering ? false : (this.play ? inPlay : (!isWatch && !idleHold && !p.leaving));
      const sw = p.swing || 0;
      const talking = Folk.with?.g.includes(p);
      const to = talking ? ang(atan2(w.x - p.x, w.v - p.v) - p.h) : 0;
      const arms = active ? (s => s > 0 ? [[.18, 1.02 + .78 * sw, .32 + .12 * sin(sw * PI)], [.26, 1.14, .08]] : null) : undefined;
      Photos.figure(r, p.x, p.y, p.v, p.look, {h: p.h, sit: p.sit, gait: p.gait, go: p.go, ...(talking ? {face: cl(to, -.9, .9)} : null), ...(arms ? {arms} : null)});
      if (active || idleHold) this.drawRacket(r, p, idleHold);
    }
    if (this.given?.guest) this.drawRacket(r, this.given.p, !!this.given.p.queue);
    const dipu = this.activeFolkPlayer('Dipu', 'badmDipu');
    if (dipu) this.drawRacket(r, dipu, this.play ? !this.play.npcs.includes(dipu) : !!dipu.queue);
    const pintu = this.play?.npcs.includes(Folk.by?.Pintu) ? Folk.by.Pintu : this.activeFolkPlayer('Pintu', 'badmPintu');
    if (pintu && !pintu.badmPhone && this.pintuRun?.p !== pintu && ((this.play && this.play.npcs.includes(pintu)) || this.pintuPlays)) this.drawRacket(r, pintu, !this.play && !!pintu.queue);
    if (this.inviteWalk?.p?._courtWalk && (this.inviteWalk.p.f || 0) === w.f) {
      const ip = this.inviteWalk.p;
      Photos.figure(r, ip.x, ip.y, ip.v, ip.look, {h: ip.h, gait: ip.gait, go: ip.go});
    }
    if (this.play) {
      for (const p of this.play.npcs) {
        if (this.cast.includes(p) || p === dipu || p === pintu) continue;
        if (p._courtWalk) {
          const sw = p.swing || 0;
          const arms = s => s > 0 ? [[.18, 1.02 + .78 * sw, .32 + .12 * sin(sw * PI)], [.26, 1.14, .08]] : null;
          Photos.figure(r, p.x, p.y, p.v, p.look, {h: p.h, gait: p.gait, go: p.go, arms});
        }
        this.drawRacket(r, p, false);
      }
    }
    if (pintu && pintu.badmPhone) {
      const s_ = sin(pintu.h), c_ = cos(pintu.h);
      r.cube(pintu.x + .12 * c_ + .28 * s_, pintu.y + 1.38, pintu.v - .12 * s_ + .28 * c_, .072, .145, .016, pintu.h, [.08, .09, .12]);
    }

    if (this.play) {
      const s = this.play.shuttle;
      if (!(s.state === 'held' && s.holder === 'me')) {
        r.orb(s.x, s.y, s.v, .026, .026, [.97, .96, .90], .026, 0);
        if (s.state === 'flight' || s.state === 'scoop') {
          const sp = hypot(s.vx, s.vy, s.vv) || 1;
          r.bar([s.x, s.y, s.v], [s.x - (s.vx / sp) * .078, s.y - (s.vy / sp) * .078, s.v - (s.vv / sp) * .078], .030, [.97, .96, .92]);
          // Short trailing beads for crystal-clear readability in 3D flight (golden blazing trail on Perfect Smash!)
          if (s.trail?.length) {
            const tCol = s.isPerfect ? [1.0, .86, .38] : [.96, .95, .90];
            for (let i = 0; i < s.trail.length - 1; i++) {
              const tp = s.trail[i];
              const rad = (s.isPerfect ? .012 : .008) + i * (s.isPerfect ? .005 : .003);
              r.orb(tp[0], tp[1], tp[2], rad, rad, tCol, rad, 0);
            }
          }
          // Natural dark ground shadow directly beneath the airborne shuttlecock (zero score UI)
          const shR = cl(.072 - s.y * .006, .040, .072);
          r.orb(s.x, .025, s.v, shR, .006, [.09, .08, .07], shR, 0);
        } else {
          r.bar([s.x, s.y, s.v], [s.x + .060, s.y + .038, s.v + .022], .030, [.97, .96, .92]);
        }
      }
    }

    if (!vPlaying) {
      for (const p of this.shownCast(this.vcast, true)) {
        const sw = p.swing || 0;
        const arms = (p.leaving || p.watch) ? undefined : s => [[.16 * s, 1.25 + .62 * sw, .34], [.27 * s, 1.12 + .18 * sw, .08]];
        Photos.figure(r, p.x, p.y, p.v, p.look, {h: p.h, gait: p.gait, go: p.go, ...(arms ? {arms} : null)});
      }
    }

    const bp = this.ballPos(this.ball);
    if (bp) {
      const [bx, by, bv] = bp;
      r.orb(bx, by, bv, .022, .022, [.95, .94, .88], .022, 0);
      const dir = this.ball.target ? atan2(this.ball.from[0] - this.ball.to[0], this.ball.from[2] - this.ball.to[2]) : 0;
      r.bar([bx, by, bv], [bx + sin(dir) * .065, by + .02, bv + cos(dir) * .065], .026, [.95, .94, .88]);
    }
    if (this.stray) {
      const sx = this.stray.x, sy = this.stray.y + .035, sv = this.stray.v;
      r.orb(sx, sy, sv, .024, .024, [.95, .94, .88], .024, 0);
      r.bar([sx, sy, sv], [sx + .055, sy + .03, sv + .02], .026, [.95, .94, .88]);
    }
    const lp = this.strayLob && this.ballPos(this.strayLob);
    if (lp) {
      const [lx, ly, lv] = lp;
      r.orb(lx, ly, lv, .024, .024, [.95, .94, .88], .024, 0);
      const dir = atan2(this.strayLob.from[0] - this.strayLob.to[0], this.strayLob.from[2] - this.strayLob.to[2]);
      r.bar([lx, ly, lv], [lx + sin(dir) * .065, ly + .02, lv + cos(dir) * .065], .026, [.95, .94, .88]);
    }
    if (!vPlaying) {
      const vp = this.ballPos(this.vball);
      if (vp) {
        const [vx, vy, vv] = vp;
        if (typeof Volleyball !== 'undefined' && Volleyball.drawBall) Volleyball.drawBall(r, vx, vy, vv, performance.now() * .004, false);
        else r.orb(vx, vy, vv, .11, .11, [.94, .92, .84], .11, 0);
      }
    }
  },
};
