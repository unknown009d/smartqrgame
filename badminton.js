'use strict';
// Outdoor side-by-side multipurpose courts on the west lawn beside the Admin Building exit:
// - South court (worn earth, lower net): Badminton (-33.5, 4.2). Active constantly 16:45–18:00 (and
//   morning 06:00–08:45, evening/night until 21:45), alternating singles & doubles with players waiting
//   along the sideline for their turn. Dipu joins morning & evening; colleagues join 16:45–19:05;
//   Pintu mostly visits the sideline to chat (prefers cricket) and only occasionally picks up a racket.
// - North court (lightly worn grass, higher wider net): Volleyball (-33.5, 14.5), played occasionally
//   by a separate group of 5–6 students in front of the Electric Sub Station.
// Both courts wrap up and walk back toward the hostel before 22:00. Empty at noon and class/office hours.
const Badminton = {
  CX: -33.5, CV: 4.2,
  VX: -33.5, VV: 14.5,
  MORNING: [360, 525], EVENING: [1005, 1305],
  WRAP_M: 520, WRAP_E: 1300,
  HOSTEL_EXIT: [[-26.2, 4.2], [-22.2, -4.45], [-9, -5.9], [12, -5.9], [40, -5.9]],
  COL_EXIT: [[-22.2, -4.45], [-9, -5.9], [2.5, -55]],
  doubles: false, rotateT: 42, rotIdx: 0,
  pintuPlays: false, eveColleagues: false, volleyOn: false,
  ready: false, cast: [], vcast: [], ball: null, vball: null, lastWin: '',
  grillNight: null, grillHaunt: false, grillStep: 0, grillUnlocked: false,
  lateGreetT: 12, lateGreeted: 0, queued: false, queueT: 0, queueBy: null,
  cutInT: 0, stray: null, strayLob: null, rallyCount: 0,
  lightFixer: null, lightFixT: 0, lightYellT: 0, packCalled: false,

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
    // North Volleyball court cast: 6 hostel students (3v3, shown on ~28% of sessions)
    const vslots = this.volleySlots();
    this.vcast = vslots.map((sl, i) => stu('vs' + i, 10 + i, sl.x, sl.v, sl.h, i, sl.side, false, 'volleyball'));
  },

  rollSession() {
    this.doubles = random() < .52;
    this.rotateT = 35 + random() * 20;
    this.volleyOn = random() < .28;
    this.pintuPlays = random() < .20;
    this.eveColleagues = random() < .72;
    this.ball = null;
    this.vball = null;
  },

  windowOf(m) {
    if (m >= this.MORNING[0] && m < this.MORNING[1]) return 'morning';
    if (m >= this.EVENING[0] && m < this.EVENING[1]) return 'evening';
    return '';
  },

  isWrapping(m) { return (m >= this.WRAP_M && m < this.MORNING[1] + 15) || (m >= this.WRAP_E && m < this.EVENING[1] + 15); },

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
    ];
  },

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
    if (typeof Folk === 'undefined' || !Folk.by) return null;
    const p = Folk.by[id];
    if (!p || p.off || p.path || p.legs?.length || p.at !== atKey || p.f !== 0) return null;
    return p;
  },

  soundHit(x, v, isVolley, vol = .09) {
    if (typeof Night === 'undefined' || !Night.c || typeof Voice === 'undefined' || !Voice.on) return;
    if (!Folk.w || hypot(x - Folk.w.x, v - Folk.w.v) > 28) return;
    const o = Night.from(x, v, vol);
    if (isVolley) {
      Night.tone(o, 138, 72, .08, .22, {type: 'triangle', soft: .004});
    } else {
      Night.tone(o, 620, 210, .045, .16, {type: 'triangle', soft: .002});
      Night.rush(o, 2200, 1200, .03, .08, {q: 2.2, soft: .002});
    }
  },

  pick(arr) { return arr[floor(random() * arr.length)]; },

  joinQueue(p) {
    this.queued = true;
    this.queueT = 10 + random() * 7;
    this.queueBy = p || null;
  },

  courtLamp() {
    return Own.L?.objects?.find(o => o.m === 'courtlight') || null;
  },

  setCourtLight(off) {
    const o = this.courtLamp();
    if (!o) return;
    o.o = {...o.o, off};
    Own.scene?.pose?.delete(o);
    Own.scene?.bake?.();
    if (typeof Night !== 'undefined' && Night.c && typeof Voice !== 'undefined' && Voice.on) {
      const s = Night.from(o.x, o.v, .25);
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
    const toP = this.cast.find(p => !p.off && !p.leaving && !p.queue && p.id !== 'bs_sit' && p.id !== 'bc1') || this.cast[0];
    this.strayLob = {from: [w.x, w.y + 1.15, w.v], to: [toP.x, 1.45, toP.v], t: 0, dur: .85, peak: 3.1, toP};
    this.soundHit(w.x, w.v, false, .08);
  },

  stepLeave(p, dt, exitPts = this.HOSTEL_EXIT) {
    if (!p.leaving) { p.leaving = true; p.wp = 0; p.sit = false; p.queue = false; }
    const t = exitPts[p.wp];
    if (!t) { p.off = true; p.go = 0; return; }
    const dx = t[0] - p.x, dv = t[1] - p.v, d = hypot(dx, dv);
    if (d < .9) { p.wp++; return; }
    const to = atan2(dx, dv), spd = 1.32;
    p.h = ang(p.h + cl(ang(to - p.h), -3.5 * dt, 3.5 * dt));
    p.x += sin(p.h) * spd * dt; p.v += cos(p.h) * spd * dt;
    p.gait += spd * dt; p.go += (spd / 1.4 - p.go) * min(1, dt * 6);
    p.y = Own.place.ground(p.x, p.v, .2);
    p.swing = max(0, p.swing - dt * 3);
  },

  tick(dt, w, m) {
    if (!Own.on || Own.L?.base !== 'nielit') return;
    if (!this.ready) this.init();
    const dry = typeof Weather === 'undefined' || (Weather.rain || 0) < .3;
    const ok = Folk.here && !Haunt.on && dry && !(typeof Sky !== 'undefined' && Sky.powerOff());
    const win = ok ? this.windowOf(m) : '';
    const wrapping = ok && this.isWrapping(m);
    this.cutInT = max(0, this.cutInT - dt);
    this.lightYellT = max(0, this.lightYellT - dt);

    if (win && win !== this.lastWin) {
      this.lastWin = win;
      this.rollSession();
      this.packCalled = false;
    } else if (!win && !wrapping) {
      this.lastWin = '';
      this.ball = null; this.vball = null;
      this.stray = null; this.strayLob = null; this.queued = false; this.lightFixer = null; this.packCalled = false;
      for (const p of [...this.cast, ...this.vcast]) { p.off = true; p.leaving = false; p.wp = 0; p.swing = 0; p.queue = false; }
      return;
    }
    if (!wrapping) this.packCalled = false;

    // Periodically rotate singles/doubles and swap waiting sideline players in during rally pauses
    if (!wrapping) {
      this.rotateT -= dt;
      if (this.rotateT <= 0 && (!this.ball || this.ball.pause > 0)) {
        this.rotateT = 36 + random() * 18;
        this.doubles = random() < .55;
        this.rotIdx++;
      }
    }

    // ---- South Badminton Court (colleagues stay briefly after 18:00, gone strictly by 18:30; students until 21:45) ----
    const dipu = this.activeFolkPlayer('Dipu', 'badmDipu');
    const pintu = m < 1085 ? this.activeFolkPlayer('Pintu', 'badmPintu') : null;
    const peakHour = m >= 1005 && m <= 1085;
    const colOn = win === 'evening' && m < 1105 && (peakHour || this.eveColleagues);
    const colLeave = win === 'evening' && m >= 1105 && m < 1110;

    const eligible = [];
    for (const p of this.cast) {
      const isCol = p.role === 'colleague';
      if (isCol && (wrapping || colLeave || m >= 1110)) {
        if (!p.off) { if (m >= 1110) { p.off = true; p.leaving = false; p.go = 0; p.swing = 0; p.queue = false; } else this.stepLeave(p, dt, this.COL_EXIT); }
        continue;
      }
      const wantOn = !wrapping && (isCol ? colOn : !!win);
      if (wrapping) { if (!p.off) this.stepLeave(p, dt, this.HOSTEL_EXIT); continue; }
      if (!wantOn) { p.off = true; p.leaving = false; p.go = 0; p.swing = 0; p.queue = false; continue; }
      if (p.off) {
        p.off = false; p.leaving = false; p.wp = 0;
        if (p.id === 'bs_sit') p.sit = 'floor';
        p.x = p.hx; p.v = p.hv; p.h = p.hh; p.y = Own.place.ground(p.x, p.v, .2);
      }
      if (p === this.lightFixer) { p.queue = true; continue; }
      if (p.id !== 'bs_sit' && p.id !== 'bc1') eligible.push(p);
      else {
        p.queue = false; p.go = 0; p.swing = 0;
        const talk = Folk.with?.g.includes(p);
        const to = talk ? atan2(w.x - p.x, w.v - p.v) : atan2(this.CX - p.x, this.CV - p.v);
        p.h = ang(p.h + cl(ang(to - p.h), -3.0 * dt, 3.0 * dt));
      }
    }
    if (!wrapping && dipu) eligible.unshift(dipu);
    if (!wrapping && pintu && this.pintuPlays) eligible.push(pintu);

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
        if (di >= nPlay) { ordered.splice(di, 1); ordered.unshift(dipu); }
      }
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

    // ---- North Volleyball Court (occasional 5–6 students) ----
    const vslots = this.volleySlots();
    const vPlayers = [];
    for (const p of this.vcast) {
      const wantOn = !wrapping && this.volleyOn && !!win;
      if (wrapping) { if (!p.off) this.stepLeave(p, dt, this.HOSTEL_EXIT); continue; }
      if (wantOn) {
        if (p.off) {
          p.off = false; p.leaving = false; p.wp = 0;
          const sl = vslots[p.slot];
          p.hx = sl.x; p.hv = sl.v; p.hh = sl.h; p.side = sl.side;
          p.x = p.hx; p.v = p.hv; p.h = p.hh; p.y = Own.place.ground(p.x, p.v, .2);
        }
        p.swing = max(0, p.swing - dt * 3.2);
        vPlayers.push(p);
      } else { p.off = true; p.leaving = false; p.go = 0; p.swing = 0; }
    }
    if (!wrapping && vPlayers.length >= 2) this.vball = this.stepRally(this.vball, vPlayers, true, dt);
    else this.vball = null;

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
          if (near) Folk.say([near.name, this.pick(Talk.badminton.cutIn)]);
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
        if (!Folk.with && !Folk.now && w && toP && hypot(w.x - toP.x, w.v - toP.v) < 12) {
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
            if (this.rallyCount >= 3 && !this.stray && !this.strayLob && Folk.w && Folk.w.f === 0 && hypot(Folk.w.x - this.CX, Folk.w.v - this.CV) < 17) {
              this.rallyCount = 0;
              this.stray = {x: -26.4 + random() * 1.3, v: 1.0 + random() * 4.5, y: 0, t: 0};
              bl.pause = 2.0;
              if (!Folk.with && !Folk.now) Folk.say([h.name, this.pick(Talk.badminton.strayAsk)]);
              return bl;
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

  driftTo(p, tx, tv, faceH, dt, maxSpd) {
    if (Folk.with?.g.includes(p)) { p.go = 0; return; }
    const dx = tx - p.x, dv = tv - p.v, d = hypot(dx, dv);
    if (d > .12) {
      const spd = min(maxSpd, d * 2.6);
      p.x += dx / d * spd * dt; p.v += dv / d * spd * dt;
      p.gait = (p.gait || 0) + spd * dt;
      p.go = (p.go || 0) + (spd / 1.4 - (p.go || 0)) * min(1, dt * 7);
    } else {
      p.go = (p.go || 0) * max(0, 1 - dt * 8);
    }
    p.h = ang(p.h + cl(ang(faceH - p.h), -5 * dt, 5 * dt));
    p.y = Own.place.ground(p.x, p.v, .2);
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
    const sw = p.swing || 0;
    if (p.id === 'Dipu' && p.at === 'badmDipu') {
      return p.queue ? null : {arms: s => s > 0 ? [[.18, 1.02 + .78 * sw, .32 + .12 * sin(sw * PI)], [.26, 1.14, .08]] : null};
    }
    if (p.id === 'Pintu' && p.at === 'badmPintu' && this.pintuPlays && !p.queue) {
      return {arms: s => s > 0 ? [[.18, 1.02 + .78 * sw, .32 + .12 * sin(sw * PI)], [.26, 1.14, .08]] : null};
    }
    return null;
  },

  drawRacket(r, p, idle = false) {
    const s = sin(p.h), c = cos(p.h), sw = idle ? 0 : (p.swing || 0);
    const at = (a, b, f) => [p.x + a * c + f * s, p.y + b, p.v - a * s + f * c];
    const hand = idle ? at(.25, .86, .08) : at(.18, 1.02 + .78 * sw, .32 + .12 * sin(sw * PI));
    const tip = idle ? at(.27, .42, .20) : at(.18 + .04 * sw, 1.02 + .78 * sw + .26 + .32 * sw, .32 + .22 + .18 * sin(sw * PI));
    const mid = hand.map((q, i) => mix(q, tip[i], .62));
    r.bar(hand, mid, .012, [.14, .14, .16]);
    r.bar(mid, tip, .009, [.72, .22, .18]);
    const cx = tip[0], cy = tip[1], cz = tip[2], rx = .085, ry = .115;
    for (let i = 0; i < 6; i++) {
      const a0 = i * PI / 3, a1 = (i + 1) * PI / 3;
      const p0 = [cx + c * cos(a0) * rx, cy + sin(a0) * ry, cz - s * cos(a0) * rx];
      const p1 = [cx + c * cos(a1) * rx, cy + sin(a1) * ry, cz - s * cos(a1) * rx];
      r.bar(p0, p1, .007, [.18, .20, .24]);
    }
  },

  grillDoor() {
    return Own.place?.doors?.find(d => d.o.m === 'irongate') || null;
  },

  grillLabel() {
    return ['Unlatch the grill', 'Slide the bolt', 'Open the grill'][this.grillStep] || 'Open the grill';
  },

  grillSound(step, x, v) {
    if (typeof Night === 'undefined' || !Night.c || typeof Voice === 'undefined' || !Voice.on) return;
    const o = Night.from(x, v, .32);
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
    if (!w || w.f !== 0) return;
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

  offers(w, try_) {
    this.grillOffer(w, try_);
    if (!w || w.f !== 0) return;
    const lamp = this.courtLamp();
    if (lamp && !Sky.powerOff()) {
      try_(lamp.x, lamp.v, 0, 2.2, {p: [lamp.x, 1.30, lamp.v], text: lamp.o?.off ? 'Switch light on' : 'Switch light off', do: () => this.toggleLight(w)});
    }
    if (!this.ready || !Folk.here || Haunt.on) return;
    if (this.stray) {
      try_(this.stray.x, this.stray.v, this.stray.y, 2.4, {p: [this.stray.x, this.stray.y + .25, this.stray.v], text: 'Toss shuttle back', do: () => this.tossStray(w)});
    }
    for (const p of this.cast) {
      if (p.off || p.leaving) continue;
      if (p.queue || p.id === 'bs_sit' || p.id === 'bc1') try_(p.x, p.v, p.y, 2.6, {p: [p.x, p.y + (p.sit === 'floor' ? .85 : p.sit ? 1.0 : 1.35), p.v], text: 'Talk', do: () => Folk.open(p, w)});
      else try_(p.x, p.v, p.y, 2.6, {p: [p.x, p.y + 1.35, p.v], text: 'Talk', do: () => Folk.faces(p, w, 5.5, [p.name, this.pick(Talk.badminton.busy)])});
    }
    for (const p of this.vcast) {
      if (p.off || p.leaving) continue;
      try_(p.x, p.v, p.y, 2.6, {p: [p.x, p.y + 1.35, p.v], text: 'Talk', do: () => Folk.faces(p, w, 5.5, [p.name, this.pick(Talk.badminton.busy)])});
    }
  },

  draw(r, w) {
    if (!this.ready || !Folk.here || Haunt.on || w.f !== 0 || hypot(w.x - this.CX, w.v - (this.CV + 4)) > 95) return;
    r.rise = 0;
    for (const p of this.cast) {
      if (p.off) continue;
      const isWatch = p.id === 'bs_sit' || p.id === 'bc1';
      const idleHold = p.queue && !p.leaving;
      const active = !isWatch && !idleHold && !p.leaving;
      const sw = p.swing || 0;
      const talking = Folk.with?.g.includes(p);
      const to = talking ? ang(atan2(w.x - p.x, w.v - p.v) - p.h) : 0;
      const arms = active ? (s => s > 0 ? [[.18, 1.02 + .78 * sw, .32 + .12 * sin(sw * PI)], [.26, 1.14, .08]] : null) : undefined;
      Photos.figure(r, p.x, p.y, p.v, p.look, {h: p.h, sit: p.sit, gait: p.gait, go: p.go, ...(talking ? {face: cl(to, -.9, .9)} : null), ...(arms ? {arms} : null)});
      if (active || idleHold) this.drawRacket(r, p, idleHold);
    }
    const dipu = this.activeFolkPlayer('Dipu', 'badmDipu');
    if (dipu) this.drawRacket(r, dipu, !!dipu.queue);
    const pintu = this.activeFolkPlayer('Pintu', 'badmPintu');
    if (pintu && this.pintuPlays) this.drawRacket(r, pintu, !!pintu.queue);

    for (const p of this.vcast) {
      if (p.off) continue;
      const sw = p.swing || 0;
      const arms = p.leaving ? undefined : s => [[.16 * s, 1.25 + .62 * sw, .34], [.27 * s, 1.12 + .18 * sw, .08]];
      Photos.figure(r, p.x, p.y, p.v, p.look, {h: p.h, gait: p.gait, go: p.go, ...(arms ? {arms} : null)});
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
    const vp = this.ballPos(this.vball);
    if (vp) {
      const [vx, vy, vv] = vp;
      r.orb(vx, vy, vv, .11, .11, [.94, .92, .84], .11, 0);
    }
  },
};
