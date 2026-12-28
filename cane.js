'use strict';
// The white cane as a real sensing tool: physical tip deflection (never clips walls), stereo material audio,
// haptics, an active arcade sweep (V / middle-click / B on controller / touch button), doorway & step detection,
// floor QR mat ticks, and fleeting hand-inked tactile echoes (prominent when blind/low-vision, subtle during active sweep by day).
const Cane = {
  active: false,
  angle: -.18,
  reach: 1.5,
  tipY: .03,
  kick: 0,
  sweeping: false,
  hold: false,
  sweepT: 0,
  sweepDur: .58,
  sweepDir: 1,
  wasSweep: false,
  t: 0,
  marks: [],
  label: null,
  lastSound: -9,
  lastHitSound: -9,
  lastHitT: -9,
  lastSurface: '',
  lastGapT: -9,
  lastQrT: -9,
  lastStepT: -9,
  lastBumpT: -9,
  lastFloor: null,
  lastSide: 0,
  lastWalkTap: -99,
  wasHit: false,
  lastHitPos: null,
  lastH: 0,
  sweepArc: [],
  el: null,
  ctx: null,
  dpr: 1,
  W: 1,
  H: 1,
  hist: [],
  panOK: typeof AudioContext !== 'undefined' || typeof webkitAudioContext !== 'undefined',
  MAX_MARKS: 96,
  PASSIVE_REACH: 1.55,
  SWEEP_REACH: 2.15,

  LABELS: {
    wall: 'Wall',
    door: 'Door',
    glass: 'Glass',
    metal: 'Rail',
    wood: 'Wood',
    kerb: 'Kerb',
    stair: 'Steps',
    step_up: 'Steps up',
    drop: 'Drop',
    gap: 'Open',
    tactile: 'Tactile',
    qr: 'QR',
    lawn: 'Grass',
    foliage: 'Plant',
    earth: 'Earth',
    water: 'Puddle',
    person: 'Person',
    ghost: 'Something',
    object: 'Obstacle',
  },

  COLORS: {
    wall: '#f6efe2',
    concrete: '#e6dfd2',
    paver: '#ecccb6',
    path: '#efe4d0',
    tile: '#dde8ea',
    marble: '#dde8ea',
    carpet: '#b8ced4',
    road: '#d4d0c8',
    parking: '#d6ccbc',
    door: '#f2c66d',
    glass: '#a4eaf2',
    metal: '#f2c66d',
    wood: '#e0b88a',
    kerb: '#f4cb72',
    stair: '#f4cb72',
    step_up: '#f4cb72',
    drop: '#ff6b5e',
    gap: '#5de6b8',
    tactile: '#f2c66d',
    qr: '#2ee6a6',
    lawn: '#8ec97a',
    foliage: '#8ec97a',
    earth: '#cfa482',
    water: '#7ad4f5',
    person: '#f7b872',
    ghost: '#ff5a52',
    object: '#e0b88a',
  },

  NOTABLE: new Set(['door', 'glass', 'metal', 'step_up', 'drop', 'gap', 'tactile', 'qr', 'person', 'ghost', 'stair', 'kerb']),

  init() {
    let el = document.getElementById('cane-sense');
    if (!el) {
      el = document.createElement('canvas');
      el.id = 'cane-sense';
      el.setAttribute('aria-hidden', 'true');
      el.hidden = true;
      const mood = document.getElementById('mood');
      if (mood) mood.after(el); else document.body.append(el);
    }
    this.el = el;
    this.ctx = el.getContext('2d');
    this.resize();
    addEventListener('resize', () => this.resize());
  },

  resize() {
    if (!this.el) return;
    const dpr = min(2, devicePixelRatio || 1);
    const w = max(2, innerWidth * dpr | 0);
    const h = max(2, innerHeight * dpr | 0);
    if (this.el.width !== w || this.el.height !== h) {
      this.el.width = w;
      this.el.height = h;
    }
    this.dpr = dpr;
    this.W = w;
    this.H = h;
  },

  reset() {
    this.angle = -.18;
    this.reach = this.PASSIVE_REACH;
    this.tipY = .03;
    this.kick = 0;
    this.sweeping = false;
    this.hold = false;
    this.sweepT = 0;
    this.marks = [];
    this.hist = [];
    this.sweepArc = [];
    this.label = null;
    this.lastSurface = '';
    this.lastFloor = null;
    this.lastWalkTap = -99;
    this.wasHit = false;
    this.lastHitPos = null;
    this.lastH = 0;
    this.active = false;
  },

  canUse(you) {
    return !!(
      you?.cane &&
      !(you.palm?.k > .3) &&
      (typeof Haunt === 'undefined' || !Haunt.frozen) &&
      (typeof Trap === 'undefined' || !Trap.hide) &&
      (typeof Desk === 'undefined' || !Desk.on) &&
      (typeof Pause === 'undefined' || !Pause.on) &&
      !document.body.classList.contains('title') &&
      !document.body.classList.contains('touring') &&
      !document.body.classList.contains('given') &&
      !document.body.classList.contains('going-home')
    );
  },

  /** Trigger a snappy wide left-to-right arcade sweep, even while standing still. */
  pulse() {
    const you = typeof App !== 'undefined' ? App.you : null;
    if (!this.canUse(you)) return false;
    if (!this.sweeping) {
      this.sweeping = true;
      this.sweepT = 0;
      this.sweepDir = this.angle > 0 ? -1 : 1;
      this.hist = [];
      this.sweepArc = [];
      this.buzz('sweep');
    } else if (this.sweepT > this.sweepDur * .45) {
      // Allow crisp rhythm re-triggers during the return pass.
      this.sweepT = 0;
      this.sweepDir = -this.sweepDir;
      this.hist = [];
      this.sweepArc = [];
    }
    this.wasSweep = true;
    return true;
  },

  setHold(on) {
    this.hold = !!on;
    if (on && !this.sweeping) this.pulse();
  },

  recentHit() { return this.t - this.lastHitT < .35; },

  /** Called by Led.bump() when the body scrapes a wall while blind. */
  onWallBump(you) {
    if (!you) return;
    if (this.t - this.lastBumpT < .45) return;
    this.lastBumpT = this.t;
    const x = you.x + sin(you.h) * .55;
    const v = you.v + cos(you.h) * .55;
    this.pushMark('wall', x, you.y + .06, v, 0, true);
    this.kick = max(this.kick, .16);
    this.buzz('wall');
    this.lastHitT = this.t;
  },

  /** Live 3D handle & tip positions used by Renderer.caneHeld(). */
  tipPos(p) {
    const {x, v, h, gait = 0, go = 0} = p;
    const sn = sin(h), cs = cos(h);
    const bob = go * .012 * abs(cos(gait * PI / .72));
    const close = cl((1.30 - this.reach) / .58, 0, 1);
    const hand = [
      x - mix(.33, .27, close) * cs + mix(.32, .12, close) * sn,
      mix(.97, 1.03, close) + bob + this.kick * .035,
      v + mix(.33, .27, close) * sn + mix(.32, .12, close) * cs,
    ];
    const r = max(.68, this.reach - this.kick * .07);
    const a = h + this.angle;
    const tip = [x + sin(a) * r, this.tipY, v + cos(a) * r];
    return [hand, tip];
  },

  /** Add a tactile impression mark to the world memory. */
  pushMark(mat, x, y, v, side, fromSweep, extra) {
    const blind = document.body.classList.contains('unseeing') || document.body.classList.contains('dim');
    const isSolid = mat === 'wall' || mat === 'door' || mat === 'glass' || mat === 'metal' || mat === 'wood' || mat === 'kerb' || mat === 'object' || mat === 'person' || mat === 'ghost' || mat === 'foliage' || mat === 'stair';
    const life = blind
      ? (isSolid || mat === 'gap' || mat === 'step_up' || mat === 'drop' || mat === 'qr' ? 2.6 : 1.5)
      : (fromSweep ? .72 : .42);
    // Avoid stacking nearly identical ground dots on top of each other.
    const prev = this.marks[this.marks.length - 1];
    if (prev && prev.mat === mat && hypot(prev.x - x, prev.v - v) < (isSolid ? .11 : .16) && this.t - prev.born < .16) {
      prev.born = this.t;
      return;
    }
    this.marks.push({mat, x, y, v, born: this.t, life, solid: isSolid, sweep: fromSweep, seed: random() * 9, ...extra});
    if (this.marks.length > this.MAX_MARKS) this.marks.shift();

    if ((blind || fromSweep) && this.LABELS[mat]) {
      const important = this.NOTABLE.has(mat);
      const curImp = this.label && this.NOTABLE.has(this.label.mat);
      const stale = !this.label || this.t - this.label.born > (curImp ? .75 : .42);
      if (important || stale || mat !== this.label?.mat) {
        if (mat !== this.label?.mat || stale || this.t - this.label.born > .65) {
          this.label = {text: this.LABELS[mat], mat, x, y: y + .16, v, born: this.t, life: blind ? 1.35 : .8, col: this.COLORS[mat] || '#f6efe2'};
        }
      }
    }
  },

  /** Raymarch from the player along angle [a] to find the nearest solid, entity, or step/drop. */
  cast(you, a, maxR, env) {
    const sn = sin(a), cs = cos(a);
    const hasOwn = typeof Own !== 'undefined' && Own.on && Own.place;
    const folks = typeof Haunt !== 'undefined' && Haunt.on ? [] : [...(env?.people || []), ...(typeof Folk !== 'undefined' ? Folk.things().filter(q => !q.sit) : [])];
    const props = env?.props || [];
    const fences = env?.fences || [];
    const her = typeof Haunt !== 'undefined' && Haunt.on ? Haunt.her : null;
    const baseY = you.y ?? 0;

    let hit = null, stepHit = null;
    for (let d = .34; d <= maxR; d += .09) {
      const px = you.x + sn * d, pv = you.v + cs * d;

      // 1. Dynamic people / ghost / props / fences
      if (her && !her.up && abs((her.y ?? 0) - baseY) < 1.1 && hypot(her.x - px, her.v - pv) < .46) {
        hit = {d, x: px, v: pv, y: baseY + .12, mat: 'ghost'};
        break;
      }
      for (const p of folks) {
        if (abs((p.y ?? 0) - baseY) < 1.0 && hypot(p.x - px, p.v - pv) < .42) {
          hit = {d, x: px, v: pv, y: baseY + .12, mat: 'person'};
          break;
        }
      }
      if (hit) break;
      for (const q of props) {
        if (abs((q.y ?? 0) - baseY) < 1.0 && hypot(q.x - px, q.v - pv) < (q.kind === 'person' ? .42 : .38)) {
          hit = {d, x: px, v: pv, y: baseY + .08, mat: q.kind === 'person' ? 'person' : 'object'};
          break;
        }
      }
      if (hit) break;
      for (const f of fences) {
        if (abs((f.y ?? 0) - baseY) >= 1.0) continue;
        for (const l of [-1, -.5, 0, .5, 1]) {
          if (hypot(f.x + l * cos(f.h) - px, f.v - l * sin(f.h) - pv) < .38) {
            hit = {d, x: px, v: pv, y: baseY + .08, mat: 'metal'};
            break;
          }
        }
        if (hit) break;
      }
      if (hit) break;

      // 2. Static geometry via Place.probe (or default campus solidAt fallback)
      if (hasOwn) {
        const res = Own.place.probe(px, pv, .05, baseY + .04, 1.15);
        if (res) {
          let lo = max(.28, d - .09), hi = d, best = res;
          for (let i = 0; i < 4; i++) {
            const m = (lo + hi) * .5;
            const p = Own.place.probe(you.x + sn * m, you.v + cs * m, .05, baseY + .04, 1.15);
            if (p) { hi = m; best = p; } else lo = m;
          }
          const hx = you.x + sn * hi, hv = you.v + cs * hi;
          hit = {d: hi, x: hx, v: hv, y: best.step ? min(best.y2, baseY + .24) : baseY + .08, mat: best.step ? (best.mat === 'kerb' ? 'kerb' : 'stair') : best.mat, step: best.step, door: best.door, lift: best.lift};
          break;
        }
        // 3. Elevation changes (step up / drop off)
        const gy = Own.place.ground(px, pv, baseY + .46);
        const dy = gy - baseY;
        if (!stepHit) {
          if (dy > .11) stepHit = {d, x: px, v: pv, y: gy, mat: 'step_up', dy};
          else if (dy < -.16 && d > .45) stepHit = {d, x: px, v: pv, y: baseY, mat: 'drop', dy};
        }
      } else if (typeof solidAt === 'function' && solidAt(px, pv)) {
        let lo = max(.28, d - .09), hi = d;
        for (let i = 0; i < 4; i++) {
          const m = (lo + hi) * .5;
          if (solidAt(you.x + sn * m, you.v + cs * m)) hi = m; else lo = m;
        }
        hit = {d: hi, x: you.x + sn * hi, v: you.v + cs * hi, y: baseY + .08, mat: 'wall'};
        break;
      }
    }

    return {hit, stepHit};
  },

  /** Detect open doors / open lifts near the sweep line, or hit-clear-hit gaps during a sweep. */
  checkGaps(you, a, res, maxR) {
    if (this.t - this.lastGapT < 1.25) return;
    const baseY = you.y ?? 0;

    // Direct open door or lift check along the sweep direction.
    if (typeof Own !== 'undefined' && Own.on && Own.place) {
      for (const d of Own.place.doors) {
        if (d.shut || abs(d.y - baseY) > 1.2) continue;
        const sw = Own.place.swing.get(d.o.id) || 0;
        if (sw < .45) continue;
        const dx = d.o.x - you.x, dv = d.o.v - you.v, dist = hypot(dx, dv);
        if (dist < .45 || dist > maxR + .35) continue;
        if (abs(ang(atan2(dx, dv) - a)) < .26) {
          this.lastGapT = this.t;
          const side = cl(sin(ang(atan2(dx, dv) - you.h)), -1, 1);
          this.pushMark('gap', d.o.x, baseY + .08, d.o.v, side, true, {door: true});
          this.sound('gap', side, .9);
          this.buzz('gap');
          return;
        }
      }
      for (const t of Own.place.lifts) {
        if (t.open < .6 || abs(t.y - baseY) > .6) continue;
        const dx = t.o.x - you.x, dv = t.o.v - you.v, dist = hypot(dx, dv);
        if (dist < .45 || dist > maxR + .35) continue;
        if (abs(ang(atan2(dx, dv) - a)) < .28) {
          this.lastGapT = this.t;
          const side = cl(sin(ang(atan2(dx, dv) - you.h)), -1, 1);
          this.pushMark('gap', t.o.x, baseY + .08, t.o.v, side, true, {lift: true});
          this.sound('gap', side, .9);
          this.buzz('gap');
          return;
        }
      }
    }

    // Swept gap pattern: solid -> clear -> solid within doorway width (0.65 m - 2.4 m).
    if (!this.sweeping) return;
    const isHit = !!(res.hit && !res.hit.step);
    const prev = this.hist[this.hist.length - 1];
    if (!prev || abs(ang(this.angle - prev.ang)) > .07) {
      this.hist.push({ang: this.angle, hit: isHit, x: res.hit?.x ?? you.x + sin(a) * maxR, v: res.hit?.v ?? you.v + cos(a) * maxR, d: res.hit?.d ?? maxR});
      if (this.hist.length > 26) this.hist.shift();
      // Scan backwards for hit -> >=2 clear -> hit.
      const n = this.hist.length;
      if (isHit && n >= 4) {
        let i = n - 2;
        while (i >= 0 && !this.hist[i].hit) i--;
        const clears = n - 2 - i;
        if (i >= 0 && clears >= 2) {
          const left = this.hist[i], right = this.hist[n - 1];
          const w = hypot(right.x - left.x, right.v - left.v);
          if (w >= .62 && w <= 2.45) {
            const gx = (left.x + right.x) / 2, gv = (left.v + right.v) / 2;
            const side = cl(sin(ang(atan2(gx - you.x, gv - you.v) - you.h)), -1, 1);
            this.lastGapT = this.t;
            this.pushMark('gap', gx, baseY + .08, gv, side, true);
            this.sound('gap', side, .85);
            this.buzz('gap');
          }
        }
      }
    }
  },

  /** Main per-frame update called from advance(dt) in main.js. */
  tick(dt, you, env) {
    this.t += dt;
    this.kick *= exp(-dt * 18);

    // Expire old marks & labels.
    if (this.marks.length) this.marks = this.marks.filter(m => this.t - m.born < m.life);
    if (this.label && this.t - this.label.born >= this.label.life) this.label = null;
    if (this.sweepArc.length) this.sweepArc = this.sweepArc.filter(p => this.t - p.born < .55);

    const can = this.canUse(you);
    document.body.classList.toggle('nocane', !can);
    if (!can) {
      this.active = false;
      this.sweeping = false;
      this.hold = false;
      return;
    }
    this.active = true;

    const fl = you.f ?? 0;
    if (this.lastFloor !== fl) {
      this.lastFloor = fl;
      this.marks = [];
      this.sweepArc = [];
      this.hist = [];
      this.label = null;
      this.tipY = .03;
    }

    const moving = (you.go || 0) > .06;
    const turning = abs(ang((you.h ?? 0) - this.lastH)) > .003;
    this.lastH = you.h ?? 0;
    let targetAngle = -.18;
    if (this.sweeping) {
      this.sweepT += dt;
      const u = min(1, this.sweepT / this.sweepDur);
      // Wide snappy arcade arc spanning -0.82 rad .. +0.82 rad and easing back.
      targetAngle = this.sweepDir * .82 * sin(u * PI * 2) * (1 - .12 * u);
      if (u >= 1) {
        if (this.hold) {
          this.sweepT = 0;
          this.sweepDir = -this.sweepDir;
          this.hist = [];
        } else {
          this.sweeping = false;
          this.sweepT = 0;
        }
      }
    } else if (moving) {
      targetAngle = .44 * sin((you.gait || 0) * PI / 1.44);
    }
    this.angle += (targetAngle - this.angle) * min(1, dt * (this.sweeping ? 22 : 12));

    const maxR = this.sweeping ? this.SWEEP_REACH : this.PASSIVE_REACH;
    const a = you.h + this.angle;
    const res = this.cast(you, a, maxR, env);
    const side = cl(sin(this.angle) * 1.45, -1, 1);

    let wantReach = maxR;
    let wantTipY = .03;
    let contactMat = '';

    if (res.hit) {
      wantReach = max(.72, res.hit.d - .04);
      wantTipY = !res.hit.step && res.hit.d < 1.25
        ? cl(.03 + (1.25 - res.hit.d) * .58, .03, .55)
        : cl(res.hit.y - (you.y ?? 0), .03, .30);
      contactMat = res.hit.mat;
      const movedHit = !this.lastHitPos || hypot(res.hit.x - this.lastHitPos[0], res.hit.v - this.lastHitPos[1]) > .22;
      const fresh = !this.wasHit
        || (this.sweeping && this.t - this.lastHitSound > .11)
        || ((moving || turning) && movedHit && this.t - this.lastHitSound > .28);
      if (fresh) {
        this.lastHitSound = this.t;
        this.lastHitT = this.t;
        this.lastHitPos = [res.hit.x, res.hit.v];
        this.kick = max(this.kick, this.sweeping ? .10 : .06);
        this.sound(contactMat, side, this.sweeping ? 1 : .72, res.hit.d / maxR);
        this.buzz(contactMat);
        this.pushMark(contactMat, res.hit.x, res.hit.y, res.hit.v, side, this.sweeping);
      } else if (this.sweeping) {
        this.pushMark(contactMat, res.hit.x, res.hit.y, res.hit.v, side, true);
      }
      this.wasHit = true;
    } else {
      this.wasHit = false;
      this.lastHitPos = null;
      if (res.stepHit) {
        wantReach = max(.45, res.stepHit.d);
        wantTipY = res.stepHit.mat === 'step_up' ? cl(res.stepHit.y - (you.y ?? 0) + .03, .03, .38) : -.10;
        if (this.t - this.lastStepT > (this.sweeping ? .28 : .52)) {
          this.lastStepT = this.t;
          this.kick = max(this.kick, res.stepHit.mat === 'drop' ? .10 : .13);
          this.sound(res.stepHit.mat, side, this.sweeping ? 1 : .82);
          this.buzz(res.stepHit.mat);
          this.pushMark(res.stepHit.mat, res.stepHit.x, res.stepHit.y + .03, res.stepHit.v, side, this.sweeping);
        }
      }
    }

    // Smooth reach deflection (instant pull-in on wall contact, smooth extend on release).
    const rRate = wantReach < this.reach ? 28 : 11;
    this.reach += (wantReach - this.reach) * min(1, dt * rRate);
    this.tipY += (wantTipY - this.tipY) * min(1, dt * 16);

    const tipX = you.x + sin(a) * this.reach;
    const tipV = you.v + cos(a) * this.reach;

    if (this.sweeping) {
      const last = this.sweepArc[this.sweepArc.length - 1];
      if (!last || hypot(tipX - last.x, tipV - last.v) > .08) {
        this.sweepArc.push({x: tipX, y: (you.y ?? 0) + this.tipY, v: tipV, born: this.t});
        if (this.sweepArc.length > 22) this.sweepArc.shift();
      }
    }

    // Doorway & open-gap checks.
    this.checkGaps(you, a, res, maxR);

    // Floor QR checkpoint mat detection.
    if (typeof CODES !== 'undefined' && this.t - this.lastQrT > 1.6) {
      for (const c of CODES) {
        if ((c.f ?? 0) !== (you.f ?? 0)) continue;
        if (typeof Ponit !== 'undefined' && Ponit.dirty?.(c)) continue;
        if (hypot(c.x - tipX, c.v - tipV) < .50) {
          this.lastQrT = this.t;
          this.pushMark('qr', c.x, (you.y ?? 0) + .04, c.v, side, this.sweeping);
          this.sound('qr', side, .9);
          this.buzz('qr');
          break;
        }
      }
    }

    // Ground surface reading (material change, sweep ticks, and walking reversal taps).
    if (!res.hit && !res.stepHit) {
      let surf = typeof Own !== 'undefined' && Own.on && Own.place
        ? Own.place.surface(tipX, tipV, you.y ?? 0)
        : (typeof indoors === 'function' && indoors(tipX, tipV) ? 'tile' : 'path');
      const rain = typeof Weather !== 'undefined' ? (Weather.v?.[2] || 0) : 0;
      const out = typeof indoors !== 'function' || !indoors(tipX, tipV);
      if (out && rain > .35 && surf !== 'lawn' && surf !== 'tactile' && random() < .22) surf = 'water';

      const changed = surf && surf !== this.lastSurface;
      if (surf) this.lastSurface = surf;

      const walkPhase = floor((you.gait || 0) / .72);
      const walkTap = moving && walkPhase !== this.lastWalkTap;
      if (walkTap) this.lastWalkTap = walkPhase;
      const sweepTick = this.sweeping && this.t - this.lastSound > .15;

      if (walkTap || sweepTick || (changed && (moving || this.sweeping) && this.t - this.lastSound > .12)) {
        this.lastSound = this.t;
        const strength = surf === 'tactile' ? .95 : this.sweeping ? .85 : changed ? .82 : .6;
        this.sound(surf, side, strength);
        if (surf === 'tactile' || changed) this.buzz(surf);
        const blind = document.body.classList.contains('unseeing') || document.body.classList.contains('dim');
        if (blind || this.sweeping || surf === 'tactile') {
          this.pushMark(surf, tipX, (you.y ?? 0) + .03, tipV, side, this.sweeping);
        }
      }
    }
  },

  /** Crisp stereo material audio (obeys silent mode Q and ducks softly under SmartQrNav voice). */
  sound(mat, pan = 0, strength = .8, distFrac = .7) {
    const c = typeof Voice !== 'undefined' ? Voice.ctx : null;
    if (!c || !Voice.on || c.state !== 'running') return;
    const t0 = c.currentTime;
    const duck = Voice.now && Voice.vol > 0 ? .55 : 1;
    const distGain = mix(1.12, .72, cl(distFrac, 0, 1));
    const gScale = strength * duck * distGain;

    let out = c.destination;
    if (typeof c.createStereoPanner === 'function') {
      const p = c.createStereoPanner();
      p.pan.value = cl(pan, -.92, .92);
      p.connect(c.destination);
      out = p;
    }

    const burst = (at, len, f, gain, q = 3.5) => {
      const n = max(1, floor(c.sampleRate * len));
      const b = c.createBuffer(1, n, c.sampleRate);
      const d = b.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (random() * 2 - 1) * (1 - i / n) ** 2.6;
      const s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain();
      s.buffer = b; fl.type = 'bandpass'; fl.frequency.value = f * (1 + (random() * 2 - 1) * .06); fl.Q.value = q;
      g.gain.setValueAtTime(gain * gScale, t0 + at);
      g.gain.exponentialRampToValueAtTime(.0008, t0 + at + len);
      s.connect(fl).connect(g).connect(out);
      s.start(t0 + at);
    };

    const tone = (at, len, f1, f2, gain, type = 'sine') => {
      const o = c.createOscillator(), g = c.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f1, t0 + at);
      if (f2 !== f1) o.frequency.exponentialRampToValueAtTime(max(40, f2), t0 + at + len);
      g.gain.setValueAtTime(0, t0 + at);
      g.gain.linearRampToValueAtTime(gain * gScale, t0 + at + .005);
      g.gain.exponentialRampToValueAtTime(.0008, t0 + at + len);
      o.connect(g).connect(out);
      o.start(t0 + at);
      o.stop(t0 + at + len + .01);
    };

    switch (mat) {
      case 'tactile':
        burst(0, .022, 1650, .14, 4.2);
        burst(.036, .022, 1820, .13, 4.2);
        burst(.072, .022, 1680, .12, 4.2);
        break;
      case 'marble':
      case 'tile':
        burst(0, .045, 2450, .13, 6.2);
        tone(0, .055, 820, 620, .04, 'triangle');
        break;
      case 'glass':
        tone(0, .09, 3150, 2900, .065, 'sine');
        burst(0, .035, 3600, .10, 7.5);
        break;
      case 'metal':
        tone(0, .14, 1480, 1410, .06, 'triangle');
        tone(0, .10, 2720, 2600, .032, 'sine');
        burst(0, .03, 2100, .10, 5.5);
        break;
      case 'door':
      case 'wood':
      case 'object':
        burst(0, .065, 580, .17, 2.2);
        tone(0, .06, 260, 165, .07, 'triangle');
        break;
      case 'lawn':
      case 'foliage':
      case 'earth':
        burst(0, .085, 760, .095, .9);
        burst(.015, .07, 1380, .045, 1.1);
        break;
      case 'water':
        burst(0, .09, 1280, .11, 1.6);
        burst(.02, .065, 2400, .055, 2.4);
        break;
      case 'step_up':
      case 'stair':
      case 'kerb':
        burst(0, .045, 1320, .16, 3.8);
        burst(.065, .05, 1660, .15, 4.2);
        break;
      case 'drop':
        tone(0, .085, 520, 260, .085, 'triangle');
        tone(.075, .10, 340, 180, .07, 'sine');
        break;
      case 'gap':
        tone(0, .13, 660, 780, .045, 'sine');
        tone(.05, .14, 990, 1080, .028, 'sine');
        break;
      case 'qr':
        tone(0, .055, 2120, 2120, .06, 'sine');
        burst(0, .025, 2600, .08, 6);
        break;
      case 'person':
        burst(0, .06, 340, .12, 1.2);
        break;
      case 'ghost':
        burst(0, .12, 420, .14, 2.8);
        tone(0, .18, 190, 120, .06, 'sawtooth');
        break;
      case 'wall':
        burst(0, .05, 1950, .19, 5.2);
        burst(.01, .09, 310, .14, 1.4);
        break;
      default: // concrete, paver, path, road, carpet, parking
        burst(0, .042, mat === 'carpet' ? 620 : 1620, mat === 'carpet' ? .07 : .11, mat === 'carpet' ? 1.2 : 4.6);
        break;
    }
  },

  /** Tactile vibration for touch devices and gamepad dual-rumble. */
  buzz(mat) {
    let ms = 0, hi = .2, lo = .2, dur = 40;
    if (mat === 'wall' || mat === 'door' || mat === 'metal' || mat === 'glass' || mat === 'drop') { ms = 26; hi = .55; lo = .35; dur = 65; }
    else if (mat === 'step_up' || mat === 'stair' || mat === 'kerb') { ms = 20; hi = .45; lo = .25; dur = 50; }
    else if (mat === 'tactile') { ms = [14, 24, 14]; hi = .32; lo = .28; dur = 55; }
    else if (mat === 'qr' || mat === 'gap') { ms = 16; hi = .28; lo = .12; dur = 40; }
    else if (mat === 'sweep') { ms = 10; hi = .15; lo = .08; dur = 28; }
    else return;
    navigator.vibrate?.(ms);
    if (typeof Pad !== 'undefined' && Pad.on) {
      try {
        const gp = Pad.find?.();
        gp?.vibrationActuator?.playEffect?.('dual-rumble', {startDelay: 0, duration: dur, strongMagnitude: lo, weakMagnitude: hi});
      } catch {}
    }
  },

  /** Hand-inked tactile echo overlay rendered above the blurred blind view (and subtly during active sweep by day). */
  render(cam, you) {
    const el = this.el, g = this.ctx;
    if (!el || !g) return;
    const hide = (
      !cam || !you || !this.active ||
      document.body.dataset.view !== 'eyes' ||
      document.body.matches('.title,.touring,.given,.wasted,.dragged,.waking,.atpc,.hiding,.going-home,.bigmap') ||
      (typeof Desk !== 'undefined' && Desk.on) ||
      (typeof Pause !== 'undefined' && Pause.on)
    );
    if (hide) {
      if (!el.hidden) { g.clearRect(0, 0, this.W, this.H); el.hidden = true; }
      return;
    }

    const blind = document.body.classList.contains('unseeing') || document.body.classList.contains('dim');
    const hasDraw = this.marks.length > 0 || this.sweepArc.length > 1 || !!this.label;
    if (!hasDraw) {
      if (!el.hidden) { g.clearRect(0, 0, this.W, this.H); el.hidden = true; }
      return;
    }
    el.hidden = false;
    g.clearRect(0, 0, this.W, this.H);

    const W = this.W, H = this.H, u = this.dpr, baseY = you.y ?? 0;
    const calm = typeof Haunt !== 'undefined' && Haunt.calm;
    const proj = (x, y, v) => {
      const q = Renderer.project(cam, x, y - baseY, v);
      if (!q || q[2] < .14) return null;
      return [(q[0] + 1) / 2 * W, (1 - q[1]) / 2 * H, q[2]];
    };
    const alphaScale = blind ? .92 : .42;

    g.save();
    g.lineCap = 'round';
    g.lineJoin = 'round';

    // 1. Floor sweep ribbon tracing the live active cane arc.
    if (this.sweepArc.length > 1) {
      for (let i = 1; i < this.sweepArc.length; i++) {
        const a = this.sweepArc[i - 1], b = this.sweepArc[i];
        const age = (this.t - b.born) / .55;
        if (age >= 1) continue;
        const pa = proj(a.x, a.y, a.v), pb = proj(b.x, b.y, b.v);
        if (!pa || !pb) continue;
        g.globalAlpha = (1 - age) * (blind ? .62 : .32);
        g.strokeStyle = '#0e1d22';
        g.lineWidth = (5.5 * (1 - age * .4)) * u;
        g.beginPath(); g.moveTo(pa[0], pa[1]); g.lineTo(pb[0], pb[1]); g.stroke();
        g.strokeStyle = '#f6efe2';
        g.lineWidth = (2.6 * (1 - age * .4)) * u;
        g.beginPath(); g.moveTo(pa[0], pa[1]); g.lineTo(pb[0], pb[1]); g.stroke();
      }
    }

    // 2. Link adjacent solid contour hits in blind mode to sketch walls and doorframes as you sweep.
    const solidPts = [];
    for (const m of this.marks) {
      const age = (this.t - m.born) / m.life;
      if (age >= 1) continue;
      if (!blind && !m.sweep && m.mat !== 'tactile') continue;
      const p = proj(m.x, m.y, m.v);
      if (!p || p[0] < -40 * u || p[0] > W + 40 * u || p[1] < -40 * u || p[1] > H + 40 * u) continue;
      const fade = (1 - age) ** 1.35 * alphaScale;
      if (m.solid && m.mat !== 'person' && m.mat !== 'ghost') solidPts.push({m, p, fade});
    }
    if (blind && solidPts.length > 1) {
      for (let i = 1; i < solidPts.length; i++) {
        const A = solidPts[i - 1], B = solidPts[i];
        const d3 = hypot(A.m.x - B.m.x, A.m.v - B.m.v);
        if (d3 < .04 || d3 > .78) continue;
        const a = min(A.fade, B.fade) * .78;
        if (a < .04) continue;
        g.globalAlpha = a;
        g.strokeStyle = '#0e1d22';
        g.lineWidth = 4.6 * u;
        g.beginPath(); g.moveTo(A.p[0], A.p[1]); g.lineTo(B.p[0], B.p[1]); g.stroke();
        g.strokeStyle = this.COLORS[B.m.mat] || '#f6efe2';
        g.lineWidth = 2.2 * u;
        g.beginPath(); g.moveTo(A.p[0], A.p[1]); g.lineTo(B.p[0], B.p[1]); g.stroke();
      }
    }

    // 3. Individual hand-inked marks by material type.
    for (const m of this.marks) {
      const age = (this.t - m.born) / m.life;
      if (age >= 1) continue;
      if (!blind && !m.sweep && m.mat !== 'tactile') continue;
      const p = proj(m.x, m.y, m.v);
      if (!p || p[0] < -40 * u || p[0] > W + 40 * u || p[1] < -40 * u || p[1] > H + 40 * u) continue;
      const [sx, sy, z] = p;
      const k = cl(1.4 / max(.5, z), .55, 1.55) * u;
      const wob = calm ? 0 : sin(m.seed * 7 + this.t * 3.5) * 1.1 * u;
      const fade = (1 - age) ** 1.3 * alphaScale;
      const col = this.COLORS[m.mat] || '#f6efe2';
      g.globalAlpha = fade;

      const inkStroke = (drawFn, wCol = 2.6, wInk = 5.2) => {
        g.strokeStyle = '#0d1a1f'; g.lineWidth = wInk * k; drawFn(); g.stroke();
        g.strokeStyle = col; g.lineWidth = wCol * k; drawFn(); g.stroke();
      };

      if (m.mat === 'gap') {
        const hw = 18 * k, hh = 24 * k;
        inkStroke(() => {
          g.beginPath();
          g.moveTo(sx - hw, sy + 6 * k);
          g.lineTo(sx - hw, sy - hh);
          g.arc(sx, sy - hh, hw, PI, 0, false);
          g.lineTo(sx + hw, sy + 6 * k);
        }, 2.8, 5.4);
      } else if (m.mat === 'step_up' || m.mat === 'stair') {
        inkStroke(() => {
          g.beginPath();
          for (let i = 0; i < 3; i++) {
            const yy = sy - i * 8 * k, hw = (18 - i * 2) * k;
            g.moveTo(sx - hw, yy); g.lineTo(sx + hw, yy);
          }
          g.moveTo(sx - 6 * k, sy - 24 * k); g.lineTo(sx, sy - 31 * k); g.lineTo(sx + 6 * k, sy - 24 * k);
        }, 2.5, 4.8);
      } else if (m.mat === 'drop') {
        inkStroke(() => {
          g.beginPath();
          g.moveTo(sx - 18 * k, sy); g.lineTo(sx + 18 * k, sy);
          g.moveTo(sx - 7 * k, sy + 8 * k); g.lineTo(sx, sy + 16 * k); g.lineTo(sx + 7 * k, sy + 8 * k);
        }, 2.8, 5.2);
      } else if (m.mat === 'qr') {
        const r = 13 * k;
        inkStroke(() => {
          g.beginPath();
          g.moveTo(sx, sy - r); g.lineTo(sx + r, sy); g.lineTo(sx, sy + r); g.lineTo(sx - r, sy); g.closePath();
        }, 2.6, 5.0);
      } else if (m.mat === 'tactile') {
        g.fillStyle = col; g.strokeStyle = '#0d1a1f'; g.lineWidth = 2 * k;
        for (const ox of [-9, 0, 9]) {
          g.beginPath(); g.arc(sx + ox * k, sy, 3.2 * k, 0, PI * 2); g.fill(); g.stroke();
        }
      } else if (m.mat === 'lawn' || m.mat === 'foliage') {
        inkStroke(() => {
          g.beginPath();
          g.moveTo(sx - 7 * k, sy + 2 * k); g.lineTo(sx - 10 * k, sy - 9 * k + wob);
          g.moveTo(sx, sy + 2 * k); g.lineTo(sx + wob * .5, sy - 12 * k);
          g.moveTo(sx + 7 * k, sy + 2 * k); g.lineTo(sx + 10 * k, sy - 8 * k - wob);
        }, 2.2, 4.2);
      } else if (m.mat === 'person') {
        inkStroke(() => {
          g.beginPath();
          g.arc(sx, sy - 14 * k, 12 * k, PI * .15, PI * .85, true);
        }, 2.6, 5.0);
      } else if (m.mat === 'ghost') {
        inkStroke(() => {
          g.beginPath();
          g.moveTo(sx - 10 * k, sy + 4 * k); g.lineTo(sx - 4 * k, sy - 18 * k + wob);
          g.lineTo(sx + 2 * k, sy - 6 * k); g.lineTo(sx + 8 * k, sy - 22 * k - wob); g.lineTo(sx + 12 * k, sy + 4 * k);
        }, 2.6, 5.0);
      } else if (m.solid) {
        const hTick = (m.mat === 'door' || m.mat === 'glass' ? 32 : m.mat === 'metal' || m.mat === 'kerb' ? 20 : 26) * k;
        inkStroke(() => {
          g.beginPath();
          g.moveTo(sx + wob * .4, sy + 4 * k);
          g.lineTo(sx - wob * .4, sy - hTick);
        }, 2.8, 5.2);
      } else {
        // Ground tap ripple oval
        const r = (5 + 16 * age) * k;
        g.strokeStyle = col;
        g.lineWidth = (2.1 - age * .8) * k;
        g.beginPath();
        g.ellipse(sx, sy, r, r * .42, 0, 0, PI * 2);
        g.stroke();
      }
    }

    // 4. Single transient micro-label beside the latest notable contact (Silent Mode accessible).
    if (this.label) {
      const L_ = this.label, age = (this.t - L_.born) / L_.life;
      if (age < 1) {
        const p = proj(L_.x, L_.y, L_.v);
        if (p) {
          const a = cl((1 - age) * 1.4, 0, 1) * (blind ? .95 : .78);
          g.globalAlpha = a;
          g.font = `700 ${round(15 * u)}px Hind,"Segoe UI",system-ui,sans-serif`;
          g.textAlign = 'center';
          g.textBaseline = 'middle';
          const lx = cl(p[0], 46 * u, W - 46 * u);
          const ly = cl(p[1] - 28 * u, 28 * u, H - 28 * u);
          g.lineWidth = 4.2 * u;
          g.strokeStyle = '#0b181d';
          g.strokeText(L_.text, lx, ly);
          g.fillStyle = L_.col;
          g.fillText(L_.text, lx, ly);
        }
      }
    }

    g.restore();
  },
};
