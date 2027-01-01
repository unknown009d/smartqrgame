'use strict';
// The walk, the two pictures, the map, and the guided tours.
// Stamina / sprint bar, stumble & fall when exhausted (or knocked down by the ghost).
const Sprint = {
  val: 1, wait: 0, down: 0, rise: 0, drop: 0, winded: 0, forced: false, hit: 0, daze: 0, swayT: 0, dir: 1,
  pace: 0, tired: 0, surge: 0, phase: 0, pulseT: 0, zoomBlur: 0, sprintHop: 0, sprintRoll: 0, sprintPitch: 0, sprintYaw: 0, sprintFov: 0,
  dropped: {phone: null, cane: null, item: null}, dropItems: null,
  falls: 0, bleed: 0, bleedT: 0, bloodSpots: [], noSprintT: 0, strikeWarnT: 0, roastIdx: 0, pendingSayT: 0, pendingSay: '', npcReacted: new Set(), shirtStain: 0, shirtStainDrink: 'coffee',
  reset() {
    this.val = 1; this.wait = 0; this.down = 0; this.rise = 0; this.drop = 0; this.winded = 0; this.forced = false;
    this.hit = 0; this.daze = 0; this.swayT = 0; this.dir = 1;
    this.pace = 0; this.tired = 0; this.surge = 0; this.phase = 0; this.pulseT = 0; this.zoomBlur = 0;
    this.sprintHop = 0; this.sprintRoll = 0; this.sprintPitch = 0; this.sprintYaw = 0; this.sprintFov = 0;
    this.dropped.phone = null; this.dropped.cane = null; this.dropped.item = null;
    this.falls = 0; this.bleed = 0; this.bleedT = 0; this.bloodSpots = [];
    this.noSprintT = 0; this.strikeWarnT = 0; this.roastIdx = 0; this.pendingSayT = 0; this.pendingSay = '';
    this.shirtStain = 0; this.shirtStainDrink = 'coffee';
    if (typeof Wash !== 'undefined') Wash.resetPee?.();
    this.npcReacted.clear();
    const nb = document.getElementById('nosebleed'); if (nb) nb.style.opacity = '0';
    if (typeof syncGear === 'function') syncGear();
    else {
      if (App.you) { App.you.cane = true; App.you.phone = true; }
      document.body.classList.remove('nophone');
    }
    if (typeof Cane !== 'undefined') Cane.reset();
  },
  noseCrackSound() {
    const c = Voice.ctx; if (!Voice.on || !c || c.state !== 'running') return;
    const t0 = c.currentTime;
    const n = max(1, floor(c.sampleRate * .09)), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (random() * 2 - 1) * (1 - i / n) ** 2.6;
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = b; f.type = 'bandpass'; f.Q.value = 2.4;
    f.frequency.setValueAtTime(1450, t0); f.frequency.exponentialRampToValueAtTime(320, t0 + .085);
    g.gain.setValueAtTime(.14, t0); g.gain.exponentialRampToValueAtTime(.001, t0 + .09);
    s.connect(f).connect(g).connect(c.destination); s.start(t0);
    const o = c.createOscillator(), og = c.createGain();
    o.type = 'triangle'; o.frequency.setValueAtTime(180, t0); o.frequency.exponentialRampToValueAtTime(52, t0 + .12);
    og.gain.setValueAtTime(.12, t0); og.gain.exponentialRampToValueAtTime(.001, t0 + .13);
    o.connect(og).connect(c.destination); o.start(t0); o.stop(t0 + .14);
  },
  washSound() {
    const c = Voice.ctx; if (!Voice.on || !c || c.state !== 'running') return;
    const t0 = c.currentTime;
    for (const [at, len, f1, f2, gain] of [[0, .28, 2200, 900, .10], [.18, .22, 1600, 720, .075]]) {
      const n = max(1, floor(c.sampleRate * len)), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (random() * 2 - 1) * Math.sin((i / n) * Math.PI);
      const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
      s.buffer = b; f.type = 'bandpass'; f.Q.value = 1.2;
      f.frequency.setValueAtTime(f1, t0 + at); f.frequency.exponentialRampToValueAtTime(f2, t0 + at + len);
      g.gain.setValueAtTime(gain, t0 + at); g.gain.exponentialRampToValueAtTime(.001, t0 + at + len);
      s.connect(f).connect(g).connect(c.destination); s.start(t0 + at);
    }
  },
  washFace(silent = false) {
    if (!silent) this.washSound();
    this.bleed = 0; this.bleedT = 0;
    this.noSprintT = 0; this.falls = min(this.falls, 2);
    this.npcReacted.clear();
    const nb = document.getElementById('nosebleed'); if (nb) nb.style.opacity = '0';
    if (typeof Talk !== 'undefined' && Talk.stumbleRoast) {
      if (Haunt.on) {
        if (typeof Trap !== 'undefined' && !Trap.lines.length && Trap.line <= 0) {
          Trap.say(Talk.stumbleRoast.night?.washed || Talk.stumbleRoast.washed);
        }
      } else if (typeof Folk !== 'undefined' && !Folk.with && !Folk.now) {
        Folk.say(['Me', Talk.stumbleRoast.washed]);
      }
    }
  },
  washShirt(silent = false) {
    if (!silent) this.washSound();
    this.shirtStain = 0; this.shirtStainDrink = 'coffee';
  },
  /** Realistic multi-layered fall foley (obeys silent mode Q). */
  fallSound(inn, hadPhone, hadCane, hadItem) {
    const c = Voice.ctx; if (!Voice.on || !c || c.state !== 'running') return;
    const t0 = c.currentTime;
    const burst = (at, len, f1, f2, gain, q = 1.1) => {
      const n = max(1, floor(c.sampleRate * len)), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (random() * 2 - 1) * (1 - i / n) ** 2.2;
      const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
      s.buffer = b; f.type = 'bandpass'; f.Q.value = q;
      f.frequency.setValueAtTime(f1, t0 + at); f.frequency.exponentialRampToValueAtTime(max(40, f2), t0 + at + len);
      g.gain.setValueAtTime(gain, t0 + at); g.gain.exponentialRampToValueAtTime(.0008, t0 + at + len);
      s.connect(f).connect(g).connect(c.destination); s.start(t0 + at);
    };
    const thump = (at, len, f1, f2, gain) => {
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'triangle'; o.frequency.setValueAtTime(f1, t0 + at); o.frequency.exponentialRampToValueAtTime(f2, t0 + at + len);
      g.gain.setValueAtTime(0, t0 + at); g.gain.linearRampToValueAtTime(gain, t0 + at + .006); g.gain.exponentialRampToValueAtTime(.0008, t0 + at + len);
      o.connect(g).connect(c.destination); o.start(t0 + at); o.stop(t0 + at + len + .01);
    };
    // 1. Brief shoe scuff + exhale puff
    burst(0, .07, 1100, 620, .09, 1.2);
    burst(.02, .13, 520, 320, .06, .9);
    // 2. Tight, damped body/knee impact + dry ground slap
    thump(.08, inn ? .085 : .095, inn ? 125 : 100, inn ? 52 : 46, .22);
    burst(.08, .09, inn ? 420 : 680, inn ? 240 : 340, .16, 1.0);
    // 3. Short cloth/ground slide
    burst(.16, .16, 460, 260, .08, .9);
    // 4. Phone plastic/glass clatter + smaller second bounce
    if (hadPhone) {
      const pk = inn ? 1 : .7;
      burst(.19, .055, 1850, 980, .12 * pk, 1.8);
      thump(.19, .032, 640, 280, .065 * pk);
      burst(.29, .04, 1750, 920, .055 * pk, 2.0);
    }
    // 5. Three quick hollow aluminum/fiberglass cane taps
    if (hadCane) {
      const ck = inn ? 1 : .72;
      burst(.22, .038, 1650, 1280, .095 * ck, 3.2);
      burst(.34, .032, 2100, 1600, .068 * ck, 3.6);
      burst(.43, .026, 1880, 1450, .042 * ck, 3.4);
    }
    // 6. Clatter / dull thud for a dropped held item
    if (hadItem) {
      const ik = inn ? 1 : .72;
      if (hadItem === 'coffee') { thump(.21, .07, 290, 140, .11 * ik); burst(.21, .06, 900, 480, .085 * ik, 1.4); }
      else if (hadItem === 'key') { burst(.21, .04, 2900, 2100, .085 * ik, 3.4); burst(.31, .035, 3200, 2300, .055 * ik, 3.6); }
      else { burst(.21, .045, 1450, 820, .075 * ik, 1.8); burst(.30, .03, 1650, 960, .045 * ik, 2.0); }
    }
  },
  pickSound(kind) {
    const c = Voice.ctx; if (!Voice.on || !c || c.state !== 'running') return;
    const t0 = c.currentTime;
    const burst = (at, len, f1, f2, gain, q = 1.6) => {
      const n = max(1, floor(c.sampleRate * len)), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (random() * 2 - 1) * (1 - i / n) ** 2;
      const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
      s.buffer = b; f.type = 'bandpass'; f.Q.value = q;
      f.frequency.setValueAtTime(f1, t0 + at); f.frequency.exponentialRampToValueAtTime(max(80, f2), t0 + at + len);
      g.gain.setValueAtTime(gain, t0 + at); g.gain.exponentialRampToValueAtTime(.0008, t0 + at + len);
      s.connect(f).connect(g).connect(c.destination); s.start(t0 + at);
    };
    burst(0, .065, 580, 380, .065, 1.0);
    if (kind === 'phone') burst(.03, .035, 1600, 1100, .055, 2.2);
    else burst(.03, .04, 1950, 1520, .06, 3.4);
  },
  trip(fromScare, opts) {
    if (this.down > 0) return;
    const thrown = !!opts?.thrown;
    this.down = 1; this.rise = 0; this.forced = !!fromScare; this.mild = false;
    this.hit = 1; this.daze = 1; this.swayT = 0; this.dir = random() < .5 ? -1 : 1;
    this.val = fromScare ? min(this.val, .35) : thrown ? min(this.val, .45) : 0; this.wait = .8;
    if (typeof Coffee !== 'undefined' && App.you) Coffee.onFall(App.you);
    const got = this.dropItems && !opts?.keep ? this.dropItems() : {inn: false, phone: false, cane: false, item: ''};
    this.fallSound(got.inn, got.phone, got.cane, got.item);
    if (Haunt.on && Night.c && Voice.on) Night.heart(.9);
    if (!fromScare && !thrown && typeof Talk !== 'undefined' && Talk.stumbleRoast) {
      this.falls++;
      const night = Haunt.on, R = night && Talk.stumbleRoast.night ? Talk.stumbleRoast.night : Talk.stumbleRoast;
      const addSpot = () => {
        if (!App.you) return;
        const fx = App.you.x + sin(App.you.h) * .32, fv = App.you.v + cos(App.you.h) * .32;
        this.bloodSpots.push({x: fx, y: App.you.y, v: fv, f: App.you.f || 0, r: .05 + random() * .035, h: random() * PI * 2, life: 28});
        while (this.bloodSpots.length > 10) this.bloodSpots.shift();
      };
      if (this.falls === 3) {
        this.pendingSay = R.fall3; this.pendingSayT = .65;
      } else if (this.falls === 4) {
        this.noseCrackSound(); this.bleed = max(this.bleed, .45); this.bleedT = 75;
        addSpot();
        this.pendingSay = R.fall4; this.pendingSayT = .65;
      } else if (this.falls === 5) {
        this.noseCrackSound(); this.bleed = max(this.bleed, .80); this.bleedT = 75;
        addSpot();
        this.pendingSay = R.fall5; this.pendingSayT = .65;
      } else if (this.falls >= 6) {
        this.noseCrackSound(); this.bleed = 1; this.bleedT = 75;
        addSpot(); if (!night) this.noSprintT = 20;
        this.pendingSay = R.more[this.roastIdx++ % R.more.length]; this.pendingSayT = .65;
      }
    }
  },
  push() {
    if (this.down <= 0) return false;
    this.rise += !Haunt.on && !this.forced ? 1 : .55;
    if (this.rise >= 1) { this.down = 0; this.rise = 0; this.forced = false; this.val = max(this.val, .28); this.winded = 7.5; this.wait = .6; }
    return true;
  },
  offer(w) {
    if (!w || this.down > 0 || Haunt.frozen || Trap.hide || Den.locked || Trap.book || Lore.reading) return null;
    const cands = [];
    for (const [kind, maxD] of [['phone', 1.9], ['cane', 2.0], ['item', 2.0]]) {
      const it = this.dropped[kind];
      if (!it || it.f !== w.f) continue;
      if (kind === 'item' && (it.id === 'key' || it.id === 'charger') && !Trap.on && !Visit.on) continue;
      if (kind === 'item' && it.id === 'coffee' && (Bag.coffeeMeta?.fill ?? 0) <= .05) continue;
      const d = hypot(it.x - w.x, it.v - w.v);
      if (d < maxD) {
        const a = abs(ang(atan2(it.x - w.x, it.v - w.v) - w.h));
        if (d < 1.2 || a < 1.15) cands.push({kind, it, score: d + a * .25});
      }
    }
    if (!cands.length && typeof Wash !== 'undefined') {
      const wo = Wash.offerDay(w);
      if (wo) return wo;
    }
    if (!cands.length) return null;
    cands.sort((a, b) => a.score - b.score);
    const {kind, it} = cands[0];
    return {p: [it.x, it.y + .08, it.v], text: kind === 'phone' ? 'Pick up phone' : kind === 'cane' ? 'Pick up cane' : `Pick up ${Bag.LABEL[it.id] || it.id}`, do: () => this.take(kind)};
  },
  take(kind) {
    const it = this.dropped[kind];
    if (!it) return;
    this.dropped[kind] = null;
    this.pickSound(kind);
    if (kind === 'phone') {
      if (App.you) App.you.phone = !document.body.classList.contains('away');
      document.body.classList.remove('nophone');
    } else if (kind === 'cane' && App.you) {
      App.you.cane = true;
    } else if (kind === 'item') {
      Bag.pickBack(it.id);
    }
  },
  draw(r, w) {
    r.rise = 0;
    const p = this.dropped.phone;
    if (p && p.f === w.f && hypot(p.x - w.x, p.v - w.v) < 35) {
      r.cube(p.x, p.y + .005, p.v, .076, .010, .158, p.h, [.10, .10, .13]);
      r.cube(p.x, p.y + .011, p.v, .068, .003, .142, p.h, Glass.dead ? [.05, .05, .07] : Haunt.on ? [.55, .62, .95] : [.35, .42, .72]);
    }
    const c = this.dropped.cane;
    if (c && c.f === w.f && hypot(c.x - w.x, c.v - w.v) < 35) {
      const sn = sin(c.h), cs = cos(c.h), y = c.y + .012, pt = d => [c.x + sn * (d - .56), y, c.v + cs * (d - .56)];
      r.bar(pt(0), pt(.18), .0150, [.07, .07, .09], .0125);
      r.bar(pt(.18), pt(.22), .0110, [.45, .47, .50]);
      r.bar(pt(.22), pt(.94), .0085, [.96, .97, .95]);
      r.bar(pt(.94), pt(1.12), .0105, [.86, .24, .16]);
    }
    const it = this.dropped.item;
    if (it && it.f === w.f && hypot(it.x - w.x, it.v - w.v) < 35 && (!(it.id === 'key' || it.id === 'charger') || Trap.on || Visit.on)) Bag.drawDropped(r, it);
    for (const s of this.bloodSpots) {
      if (s.f !== w.f || hypot(s.x - w.x, s.v - w.v) > 28) continue;
      const k = cl((s.life ?? 28) / 3.5, 0, 1);
      if (k <= .02) continue;
      r.orb(s.x, s.y + .012, s.v, s.r * k, .004, [.36, .05, .06], s.r * .82 * k, s.h);
      r.orb(s.x + cos(s.h) * s.r * 1.4, s.y + .012, s.v + sin(s.h) * s.r * 1.4, s.r * .38 * k, .004, [.32, .04, .05], s.r * .34 * k, s.h);
    }
  },
  drawBleed(dt) {
    const c = document.getElementById('nosebleed');
    if (!c) return;
    if (this.bleed <= .01 || Haunt.frozen || document.body.classList.contains('wasted')) { c.style.opacity = '0'; return; }
    const w = innerWidth, h = innerHeight;
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    const g = c.getContext('2d');
    g.clearRect(0, 0, w, h);
    const calm = typeof Haunt !== 'undefined' && Haunt.calm;
    const pulse = calm ? 1 : .86 + .14 * sin(this.pulseT * 1.15);
    const alpha = cl((this.bleed * .54 + this.hit * .22) * pulse, 0, .74);
    const rad = hypot(w, h) * .56;
    const gr = g.createRadialGradient(w * .5, h * .5, min(w, h) * .28, w * .5, h * .5, rad);
    gr.addColorStop(0, 'rgba(130,18,22,0)');
    gr.addColorStop(.52, `rgba(130,18,22,${(alpha * .22).toFixed(3)})`);
    gr.addColorStop(.82, `rgba(116,14,18,${(alpha * .68).toFixed(3)})`);
    gr.addColorStop(1, `rgba(74,8,12,${(alpha * .95).toFixed(3)})`);
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
    c.style.opacity = '1';
  },
  tick(dt, sprinting, moving) {
    if (this.pendingSayT > 0 && (this.pendingSayT -= dt) <= 0) {
      const msg = this.pendingSay; this.pendingSay = '';
      if (msg) {
        if (Haunt.on) { if (typeof Trap !== 'undefined' && !Trap.lines.length && Trap.line <= 0) Trap.say(msg); }
        else if (typeof Folk !== 'undefined' && !Folk.with && !Folk.now) Folk.say(['Me', msg]);
      }
    }
    if (Haunt.on) this.noSprintT = 0;
    else if (this.noSprintT > 0) this.noSprintT = max(0, this.noSprintT - dt);
    if (this.strikeWarnT > 0) this.strikeWarnT = max(0, this.strikeWarnT - dt);
    if (this.bleedT > 0) {
      this.bleedT = max(0, this.bleedT - dt);
      if (this.bleedT < 12) this.bleed = min(this.bleed, this.bleedT / 12);
      if (this.bleedT <= 0) { this.bleed = 0; this.npcReacted.clear(); }
    }
    if (this.bloodSpots.length) {
      const leadRate = this.bleed <= .01 ? 2.4 : 1.0;
      for (let i = 0; i < this.bloodSpots.length; i++) {
        this.bloodSpots[i].life -= dt * (i === 0 ? leadRate : .35);
      }
      while (this.bloodSpots.length && this.bloodSpots[0].life <= 0) this.bloodSpots.shift();
    }
    if (this.winded > 0) this.winded = max(0, this.winded - dt);
    if (this.hit > 0) this.hit = max(0, this.hit - dt * 1.85);
    if (this.daze > 0) this.swayT += dt;
    if (this.down > 0) {
      this.pace = this.surge = this.zoomBlur = this.sprintHop = this.sprintRoll = this.sprintPitch = this.sprintYaw = this.sprintFov = 0;
      this.drop = cl(this.drop + dt * 9.5);
      this.daze = this.mild ? max(.16, this.daze - dt * .4) : max(this.daze, .78 + .10 * sin(this.swayT * 2.8)); // [mild]: down, but seeing clearly again
      if (!Haunt.on && !this.forced) this.rise += dt / 3.5; else this.rise = max(0, this.rise - dt * .10);
      if (this.rise >= 1) { this.down = 0; this.rise = 0; this.forced = false; this.val = max(this.val, .28); this.winded = 7.5; this.wait = .6; }
      return;
    }
    this.drop = cl(this.drop - dt * 5);
    if (this.daze > 0) this.daze = max(0, this.daze - dt * .32);
    const active = sprinting && moving;
    this.pace += ((active ? 1 : 0) - this.pace) * min(1, dt * (active ? 4.5 : 3.6));
    const low = cl((.65 - this.val) / .65);
    this.tired += (((active || this.winded > 0 || this.val < .45) ? low : 0) - this.tired) * min(1, dt * (active ? 4.5 : 2.2));
    const wantSurge = active && this.winded <= 0 && this.val < .40 ? cl((.40 - this.val) / .38) : 0;
    this.surge += (wantSurge - this.surge) * min(1, dt * (wantSurge ? 5.0 : 3.6));
    this.pulseT += dt * (2.6 + 3.6 * this.tired);
    const calm = typeof Haunt !== 'undefined' && Haunt.calm;
    const wantZoom = calm ? 0 : this.pace * this.pace * .042 + this.surge * .048;
    this.zoomBlur += (wantZoom - this.zoomBlur) * min(1, dt * (wantZoom > this.zoomBlur ? 4.2 : 3.4));
    const w_ = App.you, hard = w_ && typeof Own !== 'undefined' && Own.on && Own.place?.indoors?.(w_.x, w_.v, w_.y) && !Haunt.on && !Haunt.frozen;
    const step = (w_?.gait || 0) * PI / .72;
    const lift = hard ? abs(cos(step)) : abs(sin(step)); // 0 right on every footstep, 1 mid-stride
    const side = sin(step * .5);
    if (this.pace > .02) {
      const k = this.pace, s = this.surge, w = active ? cl((this.tired - .45) / .55) ** 1.3 : 0;
      const hop = (lift - .28) * (.026 * k + .046 * s);
      this.sprintHop += (hop - this.sprintHop) * min(1, dt * 18);
      this.sprintRoll += (side * (.85 * k + .60 * s) + sin(this.pulseT * 1.1) * 2.2 * w - this.sprintRoll) * min(1, dt * 10);
      this.sprintPitch += ((lift - .35) * (.007 * k + .011 * s) + cos(this.pulseT * .9) * .018 * w - this.sprintPitch) * min(1, dt * 10);
      this.sprintYaw += (sin(this.pulseT * .72) * .026 * w - this.sprintYaw) * min(1, dt * 8);
      this.sprintFov += (4.5 * k + 3.0 * s - this.sprintFov) * min(1, dt * 6);
    } else {
      const ease = max(0, 1 - dt * 10);
      this.sprintHop *= ease; this.sprintRoll *= ease; this.sprintPitch *= ease; this.sprintYaw *= ease; this.sprintFov *= ease;
    }
    if (active) {
      this.val = max(0, this.val - dt * (this.winded > 0 ? .145 : .095));
      this.wait = .60;
      if (this.val <= 0) this.trip(false);
    } else {
      if (this.wait > 0) this.wait -= dt;
      else this.val = min(1, this.val + dt * (moving ? .13 : .26));
    }
  },
};
{
const $ = i => document.getElementById(i);
const stage = $('stage'), glass = $('glass'), g = glass.getContext('2d'), mapC = $('map'), mg = mapC.getContext('2d');
const you = {x: 6.2, v: -60.2, h: 0, gait: 0, go: 0, path: null, pace: 1.25, cane: true, phone: true, shirt: [.17, .22, .14], jacket: [.17, .22, .14], legs: [.09, .10, .12], shoes: 'formal', y: 0, f: 0};
const activeSport = () => (typeof Cricket !== 'undefined' && Cricket.play) ? Cricket : (typeof Badminton !== 'undefined' && Badminton.play) ? Badminton : (typeof Volleyball !== 'undefined' && Volleyball.play) ? Volleyball : (typeof Carrom !== 'undefined' && Carrom.play) ? Carrom : null;
App.you = you; App.reset(); let clicked = false; const k_ = (...l) => +l.some(q => held.has(q)); // a game's button held with the left mouse button; keys that are down

// ---- Others on the campus ----
const people = [
  {id: 'desk', x: -5.7, v: 17.95, h: PI, shirt: [.75, .32, .35]}, {id: 'reader', x: 13.9, v: 11.8, h: -PI / 2, shirt: [.30, .55, .52]},
  {id: 'a', x: 11.8, v: -33.4, h: 0, to: [[11.8, -33.6], [42, -39.6]], shirt: [.85, .62, .25]}, {id: 'b', x: -8, v: -20.4, h: 1.3, shirt: [.32, .50, .72]}, {id: 'c', x: -6.9, v: -20.1, h: -1.8, shirt: [.84, .84, .80], skin: [.52, .36, .27]},
  {id: 'd', x: 10.4, v: -56, h: 0, to: [[9.6, -56], [10.9, -41]], shirt: [.55, .30, .50]}, {id: 'e', x: -11.4, v: 7.6, h: PI / 2, shirt: [.40, .60, .35]},
].map((p, i) => ({kind: 'person', gait: i, go: 0, ...p}));
let props = [], fences = [];
const setFences = () => { fences = EDGES.filter(e => e.closed && e.kind < 3).map(e => { const a = NODES[e.a], b = NODES[e.b]; return {x: (a.x + b.x) / 2, v: (a.v + b.v) / 2, h: atan2(b.x - a.x, b.v - a.v), f: a.f ?? 0, y: Own.on ? Own.ys[a.f] : 0}; }); };
const things = () => [...(Haunt.on ? Haunt.things() : [...(Own.place?.gone ? [] : people), ...Folk.things()]), ...props, ...(Own.on ? Own.ahead(you).filter(q => !((Haunt.on || Own.place.gone) && q.kind === 'person')) : [])].filter(sameFloor), level = q => abs((q.y ?? 0) - you.y) < 1;
function put(kind) { let d = 3; while (d > 1 && !roomFor(you.x + sin(you.h) * d, you.v + cos(you.h) * d, .3)) d -= .1; props.push({kind, id: 'p' + performance.now(), x: you.x + sin(you.h) * d, v: you.v + cos(you.h) * d, h: kind === 'person' ? you.h : you.h + .2, y: you.y, f: you.f, gait: 0, go: 0, shirt: [.80, .45, .22]}); }

// ---- Walking ----
const held = new Set(); let turned = 0, moved = 0, time = 0, fast = false, spin = 0;
const near = (x, v) => { for (const l of Haunt.on ? [props] : [Own.place?.gone ? [] : people, Folk.things().filter(p => !p.sit), props]) for (const q of l) if (level(q) && hypot(q.x - x, q.v - v) < (q.kind === 'person' ? .5 : .42)) return true; for (const f of fences) if (level(f)) for (const l of [-1, -.5, 0, .5, 1]) if (hypot(f.x + l * cos(f.h) - x, f.v - l * sin(f.h) - v) < .4) return true; return false; };
/** How wide they are just now: whoever stepped down off a ledge stands closer to its side than they'd ever get by walking, and has to get away from there again. */
const width = () => [.24, .2, .16, .12, .08, .04, 0].find(r => roomFor(you.x, you.v, r)) ?? .24;
const free = (x, v) => {
  if (!roomFor(x, v) && !roomFor(x, v, width()) || (near(x, v) && !near(you.x, you.v))) return false;
  return true;
};
/** So far that way, sliding along whatever is in the way instead of stopping dead. */
let sideways = 1;
function step(dx, dv) {
  const x0 = you.x, v0 = you.v, n = Math.ceil(hypot(dx, dv) / .03) || 1; dx /= n; dv /= n;
  for (let i = 0; i < n; i++) for (const a of [0, 15, 30, 45, 60, 75]) { let ok = false; for (const s of a ? [sideways, -sideways] : [1]) { const c = cos(a * RAD), q = s * sin(a * RAD), x = you.x + (dx * c + dv * q) * c, v = you.v + (dv * c - dx * q) * c; if (free(x, v)) { you.x = x; you.v = v; if (a) sideways = s; ok = true; break; } } if (ok) break; }
  return [you.x - x0, you.v - v0];
}
const vel = {x: 0, v: 0}, mouse = {x: 0, y: 0};
/** Looking back over a shoulder while the feet go on: [held] the key, [k] how far the head is round, [s] over which shoulder, [off] what the mouse adds. */
const back = {held: false, k: 0, s: 1, off: 0, told: false, FAR: 2.62, get e() { return sm(this.k); }, get turn() { return this.e * (this.s * this.FAR + this.off); }};
function lookBack(dt) {
  const inSport = !!activeSport();
  if (inSport) { back.held = false; back.k = 0; }
  const on = !inSport && (back.held || Touch.back || Pad.back) && asEyes() && !tour && !titled() && !Haunt.frozen && !Trap.still() && !Wash.on && !Trap.book; if (Haunt.frozen || !asEyes()) back.k = 0; if (on && !back.k) { const g = Haunt.her, a = g && hypot(g.x - you.x, g.v - you.v) < 14 ? ang(atan2(g.x - you.x, g.v - you.v) - you.h) : 0; back.off = 0; back.s = abs(a) > 1 && PI - abs(a) > .15 ? sign(a) : held.has('a') || Pad.x < -.4 ? -1 : 1; } // over the side she's on
  back.k = cl(back.k + (on ? dt / .30 : -dt / .26)); if (on) { you.path = null; you.turnTo = undefined; back.off = cl(back.off + mouse.x, -.75, .75); mouse.x = 0; }
}
const draggedOut = () => !!(typeof Folk !== 'undefined' && Folk.dragging);
function walk(dt) {
  const h0 = you.h; moved = 0; const k = (...n) => n.some(q => held.has(q)) ? 1 : 0;
  if (draggedOut()) {
    you.path = null; you.turnTo = undefined;
    vel.x = vel.v = 0; spin = 0; mouse.x = mouse.y = 0; Gyro.take(dt);
    if (held2 || kept) { held2 = kept = false; lift(); }
    if (Inspect.on) Inspect.end();
    if (Bag.on) Bag.close?.(false);
    you.go = 0; turned = ang(you.h - h0);
    return;
  }
  if (typeof Pet !== 'undefined' && Pet.on) { const by = Gyro.take(dt), e = soft && !Inspect.on ? edge * 1.3 : 0; if (Pet.steer(dt, k('w', 's', 'a', 'd') || k('arrowup', 'arrowdown', 'arrowleft', 'arrowright') || hypot(Touch.x + Pad.x, Touch.y + Pad.y) > .45, mouse.x + by.x + e * dt, mouse.y + by.y, you)) { mouse.x = mouse.y = 0; vel.x = vel.v = 0; turned = ang(you.h - h0); return; } }
  if (typeof Carrom !== 'undefined' && Carrom.play) { // sitting at the board: the mouse aims, A and D slide the striker
    you.path = null; you.turnTo = undefined; vel.x = vel.v = 0; you.go = 0; const by = Gyro.take(dt), e = soft && !Inspect.on ? edge * 1.3 : 0; spin += (e * 1.8 - spin) * min(1, dt * 7);
    Carrom.steer(dt, k('d', 'arrowright') - k('a', 'arrowleft') + Touch.x + Pad.x, mouse.x + by.x + spin * dt, mouse.y + by.y); mouse.x = mouse.y = 0; turned = ang(you.h - h0); return;
  }
  Seat.stir(k('w', 's', 'a', 'd') || !raised() && k('arrowup', 'arrowdown', 'arrowleft', 'arrowright') || hypot(Touch.x + Pad.x, Touch.y + Pad.y) > .45, you); const rests = Seat.on || Seat.going; if (rests) { you.path = null; you.turnTo = undefined; }
  const f = rests || Trap.still() || Desk.on || Hostel.holds || Sprint.down > 0 ? 0 : k('w', 'arrowup') - k('s', 'arrowdown') + Touch.y + Pad.y;
  const r = rests || Trap.still() || Desk.on || Hostel.holds || Sprint.down > 0 ? 0 : k('d', 'arrowright') - k('a', 'arrowleft') + Touch.x + Pad.x;
  const turn = 0;
  if (f || r || turn || mouse.x || soft && edge) { you.path = null; you.turnTo = undefined; }
  const round_ = turn + (soft && !Inspect.on ? edge * 1.3 : 0); spin += (round_ * 1.8 - spin) * min(1, dt * (round_ ? 7 : 12)); const by = Gyro.take(dt); if (you.path || you.turnTo !== undefined) by.x = 0; you.h = ang(you.h + spin * dt + mouse.x + by.x); eyeTilt = cl(eyeTilt + mouse.y + by.y, -1, 1.15); you.tilt = eyeTilt; mouse.x = mouse.y = 0;
  let wx = 0, wv = 0, quick = f || r ? 8 : 10;
  const inSport = !!activeSport();
  const struck = !Haunt.on && !inSport && Sprint.noSprintT > 0;
  const wantFast = !struck && (fast || Touch.fast || Pad.fast) && Sprint.down <= 0 && !raised();
  if (struck && (fast || Touch.fast || Pad.fast) && (f || r) && Sprint.strikeWarnT <= 0 && !Folk.with && !Folk.now && typeof Talk !== 'undefined' && Talk.stumbleRoast) {
    Sprint.strikeWarnT = 5.5;
    const arr = Talk.stumbleRoast.strike;
    Folk.say(['Me', arr[floor(random() * arr.length)]]);
  }
  if (you.path) {
    const [tx, tv, slow = 1] = you.path[0], dx = tx - you.x, dv = tv - you.v, d = hypot(dx, dv), e = ang(atan2(dx, dv) - you.h);
    if (d < (you.path.length > 1 ? .3 : .12)) { you.path.shift(); if (!you.path.length) { you.path = null; if (you.face !== undefined) { you.turnTo = you.face; you.face = undefined; } } }
    else { you.h = ang(you.h + cl(e * 3.4, -2, 2) * dt); const s = you.pace * slow * (tour && App.camera && App.visit ? .4 : 1) * cl(1.25 - abs(e) * 1.5, abs(e) > 1 ? 0 : .12) * min(1, .35 + d); wx = sin(you.h) * s; wv = cos(you.h) * s; quick = 30; }
  } else if (you.turnTo !== undefined) { const e = ang(you.turnTo - you.h); you.h = ang(you.h + cl(e * 3, -1.8, 1.8) * dt); if (abs(e) < .02) you.turnTo = undefined; }
  else if (f || r) { const peeing = typeof Wash !== 'undefined' && !!Wash.pee?.active; const faintSlow = typeof Wash !== 'undefined' && (Wash.pee?.faint || 0) > .2 ? .78 : 1; const crowdSlow = typeof Endings !== 'undefined' && Endings.crowdSlow ? Endings.crowdSlow(you) : 1; const top = Sprint.winded > 0 ? 1.85 : 2.7 + .85 * Sprint.surge, s = (peeing ? .32 : wantFast ? max(top, activeSport()?.walkPace || 0) : inSport ? activeSport().walkPace || 1.85 : raised() ? 1.2 : 1.45) * faintSlow * crowdSlow * (f < 0 ? .7 : 1) / max(1, hypot(f, r)), a = sin(you.h), b = cos(you.h); wx = (a * f + b * r) * s; wv = (b * f - a * r) * s; }
  { const q = 1 - exp(-dt * quick); vel.x += (wx - vel.x) * q; vel.v += (wv - vel.v) * q; }
  { const q = Folk.shoved(dt); if (q) { vel.x = q.x; vel.v = q.v; } } if (typeof SportDive !== 'undefined') { const dv = SportDive.vel(); if (dv) { vel.x = dv.x; vel.v = dv.v; } } const want = hypot(vel.x, vel.v) * dt; let gone = 0;
  if (want > 2e-5) {
    const [x, v] = step(vel.x * dt, vel.v * dt); gone = hypot(x, v); moved = x * sin(you.h) + v * cos(you.h);
    if (gone < want * .3 && f > 0) { App.bump(); Led.bump(); } if (gone < want * .6) { const q = min(1, dt * 14); vel.x += (x / dt - vel.x) * q; vel.v += (v / dt - vel.v) * q; }
    you.stuck = you.path && gone < want * .2 ? (you.stuck || 0) + dt : 0; if (you.stuck > 1.6) { you.path = null; you.stuck = 0; }
  }
  if (!tour && !titled() && !Desk.on && !Trap.hide && !Haunt.frozen) Sprint.tick(dt, wantFast && !!(f || r) && gone > .005, gone > .005);
  if (Sprint.down > 0) { vel.x *= .6; vel.v *= .6; }
  you.gait += gone; you.go += (min(1, gone / dt / 1.1) - you.go) * min(1, dt * 9); turned = ang(you.h - h0);
  // Passers-by walk to and fro, step round whoever comes towards them, and hustle under cover in the rain
  const rainWalk = typeof Folk !== 'undefined' && Folk.rainOn;
  for (let wi = 0; wi < people.length; wi++) {
    const p = people[wi];
    if (Folk.busy(p)) { p.h = ang(p.h + cl(ang(atan2(you.x - p.x, you.v - p.v) - p.h), -5.5 * dt, 5.5 * dt)); p.go += -p.go * min(1, dt * 7); continue; }
    if (!p.to) continue;
    if (rainWalk) {
      p.rainHome ||= {x: p.x, v: p.v, h: p.h};
      if (!p.rainTarget) {
        const porch = p.rainHome.x < 25;
        p.rainTarget = porch ? [-2.2, -5.0] : [73.5 + (wi - 1) * .9, -15.8];
        p.rainMid = porch ? [1.6, -4.9] : [73.5, -13.5];
      }
      const [tx, tv] = p.rainTarget, dx = tx - p.x, dv = tv - p.v, d = hypot(dx, dv);
      if (d > .35) {
        const spd = 2.75, to = atan2(dx, dv);
        p.h = ang(p.h + cl(ang(to - p.h), -5.0 * dt, 5.0 * dt));
        p.x += (dx / d) * min(d, spd * dt); p.v += (dv / d) * min(d, spd * dt);
        p.gait = (p.gait || 0) + spd * dt; p.go += (min(1, spd / 1.2) - p.go) * min(1, dt * 7);
      } else {
        p.go += -p.go * min(1, dt * 7);
        const want = atan2(p.rainMid[0] - p.x, p.rainMid[1] - p.v);
        p.h = ang(p.h + cl(ang(want - p.h), -2.4 * dt, 2.4 * dt));
      }
      continue;
    }
    if (p.rainHome) {
      const dx = p.rainHome.x - p.x, dv = p.rainHome.v - p.v, d = hypot(dx, dv);
      if (d > .35) {
        const spd = 1.25, to = atan2(dx, dv);
        p.h = ang(p.h + cl(ang(to - p.h), -3.5 * dt, 3.5 * dt));
        p.x += (dx / d) * min(d, spd * dt); p.v += (dv / d) * min(d, spd * dt);
        p.gait = (p.gait || 0) + spd * dt; p.go += (min(1, spd / 1.1) - p.go) * min(1, dt * 6);
        continue;
      }
      p.rainHome = null; p.rainTarget = null; p.rainMid = null;
    }
    const [a, b] = p.to, t = p.back ? a : b, dx = t[0] - p.x, dv = t[1] - p.v, d = hypot(dx, dv), to = atan2(dx, dv), yx = level(p) ? you.x - p.x : 99, yv = you.v - p.v, f = yx * sin(to) + yv * cos(to), l = yx * cos(to) - yv * sin(to), meet = f > -.2 && f < 2.6 && abs(l) < .85; if (d < .3) p.back = !p.back;
    if (!meet) p.side = 0; else p.side ||= l > .1 ? -1 : 1; const s = meet && hypot(yx, yv) < .6 ? .45 : 1.05, q = 1 - exp(-dt * 4);
    p.h = ang(p.h + cl(ang(to + (meet ? p.side * (f > .9 ? .6 : 1.35) : 0) - p.h), -2.8 * dt, 2.8 * dt)); const x = p.x + sin(p.h) * s * dt, v = p.v + cos(p.h) * s * dt, n = level(p) ? hypot(x - you.x, v - you.v) : 99, ok = n > .52 || n > hypot(yx, yv); if (ok) { p.x = x; p.v = v; p.gait += s * dt; } p.go += ((ok ? s : 0) - p.go) * q;
  }
}
/** Along the app's route, from where they are. [slow]: how fast near which point. */
function followRoute(slow = {}) { const w = App.way; if (!w) return; const l = App.leg(), a = NODES[l.a], x = you.x - a.x, v = you.v - a.v, along = x * sin(l.dir) + v * cos(l.dir), beside = abs(x * cos(l.dir) - v * sin(l.dir)); you.path = w.slice(App.at + (along < .5 && beside > .5 ? 0 : 1)).map(n => [NODES[n].x, NODES[n].v, slow[n] ?? 1]); }
const goHere = (x, v) => { const p = findWalk(you.x, you.v, x, v); if (p?.length) { you.path = p; you.turnTo = undefined; } return !!p; };
/** How far a thing on the floor is from the middle of the phone's camera picture, as slopes to the side and up; null behind it. */
function inLens(x, v) { const p = phoneCam; if (!p) return null; const dx = x - p.x, dv = v - p.v, f = dx * sin(p.yaw) + dv * cos(p.yaw), c = cos(p.tilt), s = sin(p.tilt), d = f * c + p.y * s; return d < .1 ? null : [(dx * cos(p.yaw) - dv * sin(p.yaw)) / d, (f * s - p.y * c) / d]; }
/** Nothing hides a code on the floor: from as high as the phone is, one sees over a chair, but not through a wall. */
function bare(c, d) { if (!Own.on) return room(you.x, you.v, atan2(c.x - you.x, c.v - you.v), d) >= d - .2; const n = Math.ceil(d / .08); for (let i = 1; i < n; i++) { const k = i / n, h = 1.3 * (1 - k); if (Own.place.hit(mix(you.x, c.x, k), mix(you.v, c.v, k), .01, you.y + h - .12, .13)) return false; } return true; }
/** The camera reads the codes in its picture, which shows more than the screen does: near ones ahead however the phone is held, and one at their feet when it looks down there. */
const LENS = [Math.tan(28 * RAD), Math.tan(36 * RAD)]; let readable = [], lastRead = null;
function readCodes() {
  readable = []; if (App.phase === 'home' || !phoneInHand()) { lastRead = null; return; }
  for (const c of CODES) {
    if (!sameFloor(c) || Pintu.dirty(c) || Own.on && abs(you.y - Own.level(you)) > .3) continue; const dx = c.x - you.x, dv = c.v - you.v, d = hypot(dx, dv), s = App.seen;
    if (d > 3.4) { delete s[c.node]; continue; } if (s[c.node] === true && d > 1.8) s[c.node] = 'left'; if (s[c.node] === 'far' && d < 1.6) s[c.node] = true; if (d > 2.5) continue;
    const q = inLens(c.x, c.v), seen = !!q && abs(q[0]) < LENS[0] && abs(q[1]) < LENS[1]; if (!seen && (d < .2 || abs(ang(atan2(dx, dv) - you.h)) > 44 * RAD) || !bare(c, d)) continue; if (seen) readable.push(c);
    // One that was read counts again once they've left it, another was read, and they're right back at it. A look back is no going back
    if (s[c.node] && (lastRead === c || s[c.node] !== 'left' || d > 1.2)) continue;
    s[c.node] = d > 1.8 ? 'far' : true; lastRead = c; App.code(c, hypot(NODES[c.node].x - you.x, NODES[c.node].v - you.v));
  }
}

// ---- The stage ----
let R, view = 'eyes', orbit = {yaw: 0, tilt: .42, far: 11}, camYaw = 0, eyeTilt = 0, stageCam = null, W = 1, H = 1, dpr = 1, roof = 1, camK = 0, phoneCam = null, PW_ = 1, PH_ = 1;
const START_SPOTS = [
  {id: 'gate', name: 'Main gate', back: 1.4, up: 1.9, pitch: .02, fov: 56},
  {id: 'startup', name: 'Startup Centre', x: -12.2, v: 5.9, h: 120, f: 0, back: 1.3, up: 1.85, pitch: .02, fov: 56},
  {id: 'courtyard', name: 'Admin courtyard', x: 1.4, v: -26, h: 0, f: 0, back: 2.0, up: 2.0, pitch: .04, fov: 56},
  {id: 'balcony', name: 'First-floor balcony', x: -1.6, v: -2.6, h: 180, f: 1, back: 1.2, up: 1.92, pitch: .02, fov: 58},
  {id: 'corridor1', name: 'First-floor corridor', x: 1.2, v: 9.5, h: -90, f: 1, back: 1.1, up: 1.85, pitch: .02, fov: 58},
  {id: 'terrace', name: 'Terrace', x: 11.2, v: 15.8, h: -135, f: 2, back: 1.4, up: 1.95, pitch: .02, fov: 58},
  {id: 'library', name: 'Library', x: 8.7, v: 10.1, h: 15, f: 0, back: 1.1, up: 1.85, pitch: .02, fov: 56},
  {id: 'corridor2', name: 'Second-floor corridor', x: -12.2, v: 9.1, h: 90, f: 2, back: 1.1, up: 1.85, pitch: .02, fov: 58},
];
let startSpot = null, spotTagT = 0, lastMeta = '';
function isMidnightStart() { const m = Sky.goal(Sky.pick); return Sky.pick === 'midnight' || (m >= Haunt.START && m < Haunt.END) || m >= 1380 || m < 300; }
function fmtClock(m) { const t = ((floor(m) % 1440) + 1440) % 1440; return `${String(floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`; }
function syncTitleMeta() {
  const e = $('sim-meta'); if (!e || !titled()) return;
  const place = Own.on ? (Own.L.base === 'nielit' ? 'XIELIT Campus' : Own.L.name) : 'Campus';
  const where = startSpot?.name ? ` · ${startSpot.name}` : '';
  const txt = `${place} · ${h12(fmtClock(Sky.shown()))}${where}`;
  if (txt !== lastMeta) { lastMeta = txt; e.textContent = txt; }
}
function showSpotTag() {
  const e = $('spot-tag'); if (!e || !Own.on || !startSpot || tour || isMidnightStart()) return;
  e.textContent = `${h12(fmtClock(Sky.shown()))} · ${startSpot.name}`;
  e.hidden = false; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on');
  clearTimeout(spotTagT); spotTagT = setTimeout(() => { e.classList.remove('on'); setTimeout(() => { if (!e.classList.contains('on')) e.hidden = true; }, 750); }, 2800);
}
function pickStartSpot(forceGate = false) {
  if (!Own.on || Own.L?.base !== 'nielit') { startSpot = null; return; }
  let visits = 0; try { visits = +localStorage.getItem('visits') || 0; } catch {}
  const lockGate = forceGate || isMidnightStart() || visits < 1;
  const sp = lockGate ? START_SPOTS[0] : START_SPOTS[floor(random() * START_SPOTS.length)];
  startSpot = sp;
  const s = sp.id === 'gate' ? Own.L.start : sp;
  const f = s.f || 0, y = Own.place.ground(s.x, s.v, (Own.ys[f] || 0) + .6);
  Object.assign(you, {f, y, path: null, turnTo: undefined, go: 0});
  place(s.x, s.v, (s.h || 0) / RAD);
  at.x = you.x; at.v = you.v; camYaw = you.h; eyeTilt = 0;
  lastMeta = ''; syncTitleMeta();
  if (!Trap.on && !Trap.plugged) document.body.classList.toggle('low', isMidnightStart());
}
const at = {x: you.x, v: you.v};
// Wind in the grass, and leaves on it. Nothing of what the app shows is out here: that's on the phone.
let ambientAt = 9, mist = .013; const wind = [.75, -.55, 0], motes = Array.from({length: 62}, () => [random(), random(), random(), random()]);
function blow(dt) { wind[2] += dt; }
const LEAVES = [[.62, .56, .20], [.46, .56, .20], [.74, .50, .18], [.60, .36, .20], [.86, .36, .20]], PETALS = [[.86, .30, .60], [.96, .50, .74], [.74, .20, .50]];
/** Where a Kanchan stands in blossom, it's petals that come down. */
const blossom = (x, v) => { if (!Own.on || !Own.L) return false; if (blossom.of !== Own.L) { blossom.of = Own.L; blossom.at = Own.L.objects.filter(o => o.m === 'kanchan' && !o.f); } return blossom.at.some(o => abs(o.x - x) < 7 && abs(o.v - v) < 7); };
/** How far a place is from the edge of the jungle, for whoever stands near it; else 99. */
const woods = (x, v) => { if (!Own.on || !Own.L) return 99; if (woods.of !== Own.L) { woods.of = Own.L; woods.K = Own.L.areas.filter(a => a.wild && !a.f).flatMap(a => a.wild.front); } let d = 99; for (const K of woods.K) for (let i = 1; i < K.length; i++) if (abs(K[i][0] - x) < 24 && abs(K[i][1] - v) < 24) d = min(d, offLine(x, v, K[i - 1], K[i])); return d; };
/** By day a few leaves tumble along with the wind, in gusts; after dark fireflies wander about and glow now and then. */
function ambient(out) { if (typeof Cricket !== 'undefined' && Cricket.cur) guard(() => Cricket.streak(out)); if (Own.on && typeof Bender !== 'undefined') guard(() => Bender.light(out));
  const t = wind[2], m = (a, b) => ((a % b) + b) % b; if (indoors(at.x, at.v)) return out; const sky = Sky.now(), dark_ = sky.f[1], K = sky.K, lit = [0, 1, 2].map(i => K[21 + i] * .75 + K[15 + i] * .45), near = (u, B) => min(1, 5 * min(u, B - u) / B);
  const wood = you.f ? 99 : woods(at.x, at.v);
  motes.forEach(([a, b, c, d], i) => {
    if (i >= 34) { // beside the jungle they come down from the trees all the time, turning as they fall
      if (wood > 14 || dark_ > .8 || Weather.v[2] > .6 || LIGHT && i > 47) return; const B = 18, sway = t * (1.3 + .9 * c) + a * 40, u = m(a * B + wind[0] * t * .35 + .35 * sin(sway) - at.x, B), w = m(b * B + wind[1] * t * .35 + .35 * cos(sway * .8) + at.v, B), x = at.x - B / 2 + u, z = -at.v - B / 2 + w, h = m(c - t * (.07 + .05 * d), 1), e = woods(x, -z); if (e > 5.5 || indoors(x, -z)) return;
      const k = near(u, B) * near(w, B) * min(1, 9 * min(h, 1 - h)) * min(1, 5.5 - e), col = LEAVES[i % 5]; if (k > .02) out.push(x, you.y + .04 + 5.2 * h, z, (.06 + .04 * b) * k, ...col.map((q, n) => q * lit[n]), 2 + m(sway * 1.3 + 2.2 * sin(sway * .6), 628.3185)); return;
    }
    if (i < 22) { // a leaf: it falls slowly, slides from side to side and turns as it does
      if (i > (21 - 12 * dark_) * (1 - .75 * Weather.v[2]) * (1 - min(1.1, 3 * Weather.snow[1]))) return; const B = ambientAt * 1.3, go = t * (.45 + .5 * d) + .9 * sin(t * .31) + .4 * sin(t * .83 + 1), sway = t * (1.1 + .8 * c) + a * 40, u = m(a * B + wind[0] * go * 1.5 + .22 * sin(sway) - at.x, B), w = m(b * B + wind[1] * go * 1.5 + .22 * cos(sway * .8) + at.v, B), x = at.x - B / 2 + u, z = -at.v - B / 2 + w, h = m(c - t * (.035 + .03 * d), 1); if (indoors(x, -z)) return;
      const k = near(u, B) * near(w, B) * min(1, 9 * min(h, 1 - h)), col = blossom(x, -z) ? PETALS[i % 3] : LEAVES[i % 5]; if (k > .02) out.push(x, you.y + .04 + 2.7 * h + .07 * sin(sway * 2), z, (.05 + .035 * b) * k, ...col.map((q, n) => q * lit[n]), 2 + m(sway * 1.3 + 2.2 * sin(sway * .6), 628.3185));
    } else if (dark_ > .5 && Weather.v[2] < .4 && Weather.snow[0] < .05 && Weather.snow[1] < .4) {
      const B = 15, w = .22 + .2 * d, s = i * 7.3, x0 = m(a * B + 1.4 * sin(t * w + s) + .5 * sin(t * w * 2.7 + s * 2) - at.x, B), z0 = m(b * B + 1.4 * cos(t * w * .8 + s) + .5 * sin(t * w * 2.1 + s) + at.v, B), x = at.x - B / 2 + x0, z = -at.v - B / 2 + z0, on = sm((sin(t * (.9 + .7 * c) + s) - .1) / .8) * near(x0, B) * near(z0, B) * (dark_ * 2 - 1); if (on < .02 || indoors(x, -z)) return;
      const y = you.y + .35 + 1.3 * c + .25 * sin(t * w * 1.9 + s); out.push(x, y, z, .16, .62, .85, .25, -.42 * on, x, y, z, .014, 1, .97, .62, .95 * on);
    }
  }); return out;
}
/** Where the pictures come too slowly, [ms] apart, they get a little coarser; if that doesn't help, it's something else, and they get fine again for good. */
let fine = LIGHT && typeof SOFT_GPU !== 'undefined' && SOFT_GPU ? .72 : 1, gaps = [], first = 0, slow = 0, calmly = 0, most_ = LIGHT && typeof SOFT_GPU !== 'undefined' && SOFT_GPU ? .9 : 1.25;
/** On phones & no-GPU PCs: coarser as long as that helps, down to what still reads as a drawing, and finer again when there's plenty of time. A browser that only shows 30 a second is left alone. */
function easeLight(ms) {
  if (ms > 400 || Pause.on || titled()) { gaps = []; return; } if (gaps.push(ms) < 30) return; const m = gaps.sort((a, b) => a - b)[15]; gaps = [];
  if (slow && m > slow * .93 && m < 36) { fine = min(most_, fine + .15); first = -1; slow = 0; most_ = fine; fit(); return; } slow = 0; if (m < 18 && first >= 0) { if (++calmly > 5 && fine < most_ - .01) { calmly = 0; fine = min(most_, fine + .1); fit(); } return; } calmly = 0;
  const floor_ = typeof Gfx !== 'undefined' && Gfx.bootQuality === 'low' ? .45 : (typeof SOFT_GPU !== 'undefined' && SOFT_GPU ? .50 : (m > 48 ? .55 : .7));
  const trigger = typeof SOFT_GPU !== 'undefined' && SOFT_GPU ? 32 : (first < 0 ? 36 : 23);
  if (m > trigger && fine > floor_ + .01) { slow = m; fine = max(floor_, fine - .15); most_ = fine; fit(); } // and not up again, or it would go to and fro
}
function ease(ms) {
  if (LIGHT) { easeLight(ms); return; }
  if (first < 0) return; if (ms > 250 || Pause.on) { gaps = []; return; } if (gaps.push(ms) < 60) return; const m = gaps.sort((a, b) => a - b)[30]; gaps = []; if (m < 21) return;
  if (fine > .55) { first ||= m; fine = max(.55, fine - .15); fit(); } else if (m > first * .8) { fine = 1; first = -1; fit(); }
}
function fit() {
  const cap = typeof Gfx !== 'undefined' ? Gfx.dprCap : (LIGHT ? 1 : Touch.on ? 1.5 : 1.75);
  dpr = min(cap, devicePixelRatio || 1) * fine; W = max(2, stage.clientWidth * dpr | 0); H = max(2, stage.clientHeight * dpr | 0); if (stage.width !== W || stage.height !== H) { stage.width = W; stage.height = H; }
  const size = (c, d) => { const w = max(2, c.clientWidth * d | 0), h = max(2, c.clientHeight * d | 0); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } }, d = min(LIGHT ? 1.5 : 2, devicePixelRatio || 1); size(glass, LIGHT && !raised() ? 1 : d); PW_ = glass.width; PH_ = glass.height; size(mapC, d);
  if (R && phoneCam) { drawPhone(); drawStage(0); drawMap(); }
}
/** Through their own eyes, straight ahead is always the middle, whatever the hand holds: the picture must not slide when the phone comes out. With the walker in the picture, it's left of the phone. */
function middle() { return Touch.on ? 0 : view === 'eyes' ? 0 : -.12; }
let mid = 0;
/** Everybody is drawn the same way (photos.js), whoever put them there. */
const drawn = (r, p) => { p.look ||= {...Photos.someone(p.gait * 31 + (p.shirt?.[0] || 0) * 90 | 0), c: p.shirt, ...(p.skin ? {skin: p.skin} : null)}; r.rise = 0; Photos.figure(r, p.x, p.y ?? 0, p.v, p.look, {h: p.h, face: Folk.busy(p) ? cl(ang(atan2(you.x - p.x, you.v - p.v) - p.h), -.9, .9) : 0, gait: p.gait, go: p.go, mouth: Folk.busy(p) && Folk.now?.who === p.name ? .5 + .5 * sin(Folk.t * 13) : 0}); };
let wallClocks_ = null, wallClocksL_ = null;
function drawWallClocks(r) {
  if (!Own.on || !Own.L) return;
  if (wallClocksL_ !== Own.L) {
    wallClocksL_ = Own.L;
    wallClocks_ = Own.L.objects.filter(o => o.m === 'clock').map(o => ({o, y: footOf(Own.L, o, Own.ys), s: scaleOf(o)}));
  }
  if (!wallClocks_.length) return;
  const m = Sky.shown(), hAng = ((m % 720) / 720) * PI * 2, mAng = ((m % 60) / 60) * PI * 2;
  const col = [.07, .08, .09], z = .048;
  r.rise = 0;
  for (const {o, y, s} of wallClocks_) {
    if ((o.f || 0) !== you.f || hypot(o.x - you.x, o.v - you.v) > 32) continue;
    const cy = y + .16 * s[1], [cx, cv] = local(o, 0, z * s[2]);
    const [hx, hv] = local(o, -sin(hAng) * .078 * s[0], z * s[2]);
    const [mx, mv] = local(o, -sin(mAng) * .112 * s[0], (z + .002) * s[2]);
    r.bar([cx, cy, cv], [hx, cy + cos(hAng) * .078 * s[1], hv], .0065 * s[0], col, .0045 * s[0]);
    r.bar([cx, cy, cv], [mx, cy + cos(mAng) * .112 * s[1], mv], .0048 * s[0], col, .0032 * s[0]);
  }
}
function crowd(r, withYou) { const on = q => { r.rise = q.y ?? 0; return r; }; const cm = typeof Gfx !== 'undefined' ? Gfx.crowd : 'normal'; const endOn = typeof Endings !== 'undefined' && Endings.on; if (endOn) guard(() => Endings.draw(r)); if (Haunt.on) { guard(() => Haunt.draw(r)); guard(() => Trap.draw(r)); } else if (!endOn) { if (!Own.place?.gone && !Haunt.lens) for (let i = 0; i < people.length; i++) if (typeof Folk !== 'undefined' && Folk.isCrowdDrawn ? Folk.isCrowdDrawn('walker', i, people[i]) : (cm !== 'story' && (cm === 'normal' || i % 2 === 0))) drawn(r, people[i]); guard(() => Folk.draw(r)); guard(() => Wash.draw(r)); } guard(() => drawWallClocks(r)); if (typeof Coffee !== 'undefined') guard(() => Coffee.draw(r, you)); guard(() => Sprint.draw(r, you)); for (const p of props) if (p.kind === 'person' && !Haunt.on && !endOn) drawn(r, p); else if (p.kind !== 'person' || !endOn) on(p)[p.kind](p); for (const f of fences) on(f).barricade(f); if (withYou) on(you).person(you); on(you); }
const titled = () => document.body.classList.contains('title'), asEyes = () => view === 'eyes' && !titled();
/** What they see. When a code has just been read on a tour, they look at it for a moment. */
let dip = 0, near_ = 0, leaning = null, sprintBlur = false; const viewFar = () => Own.on ? (typeof Gfx !== 'undefined' ? Gfx.distCfg().far : 260) : 260; const peep = () => { const q = Trap.eyes(eyeTilt); return Renderer.camera(q.x, q.y, q.v, you.h, q.pitch, 62 * RAD, W / H, 0, 0, .05, viewFar()); }, eyes = () => { const fv = typeof Gfx !== 'undefined' ? Gfx.fovCfg() : {walk: 66, near: 58, back: 72}; const dc_ = !Trap.hide && !Den.ride && typeof Folk !== 'undefined' && Folk.dragCam ? Folk.dragCam() : null; if (dc_) return Renderer.camera(you.x + sin(you.h) * .04, dc_.y, you.v + cos(you.h) * .04, you.h + (dc_.yaw || 0), dc_.pitch, (fv.walk + (dc_.fov || 0)) * RAD, W / H, 0, 0, .05, viewFar()); const pc_ = typeof Wash !== 'undefined' && Wash.peeCam ? Wash.peeCam() : {pitch: 0, yaw: 0, fov: 0}; const bounce = Haunt.calm ? 0 : sin(Sprint.hit * PI) * .12 + Sprint.sprintHop, wp = (Haunt.calm ? 0 : .34 * Sprint.hit + .045 * Sprint.daze * cos(Sprint.swayT * 1.9) + Sprint.sprintPitch) + pc_.pitch, wy = (Haunt.calm ? 0 : Sprint.sprintYaw) + pc_.yaw, wf = (Haunt.calm ? 0 : -7 * Sprint.hit + 5 * Sprint.daze * sin(Sprint.swayT * 1.7) + Sprint.sprintFov) + pc_.fov + (leaning?.fov || 0); return Trap.hide ? peep() : typeof Pet !== 'undefined' && Pet.k > 0 && !Den.ride ? Pet.cam(W / H, you, viewFar()) : typeof Carrom !== 'undefined' && Carrom.play ? Carrom.cam(W / H) : Den.ride ? Renderer.camera(you.x, Den.ride.y, you.v, you.h + (Den.ride.turn || 0), Den.ride.pitch, (Den.ride.fov || 70) * RAD, W / H, Den.ride.ox || 0, 0, .05, viewFar()) : Renderer.camera(you.x + (leaning?.x || 0) + sin(you.h) * .08 + cos(you.h) * .07 * back.e * back.s, 1.62 - Seat.drop - .05 * back.e - (Haunt.calm ? .75 : 1.14) * Sprint.drop + bounce + (leaning?.y || 0) + .018 * abs(cos(you.gait * PI / .72)) * you.go, you.v + (leaning?.v || 0) + cos(you.h) * .08 - sin(you.h) * .07 * back.e * back.s, you.h + (asWindow() ? aim : 0) + back.turn + wy, mix(.13 + eyeTilt, .12 + .5 * eyeTilt, back.e) + dip + Haunt.nod + (leaning?.nod || 0) + .28 * Sprint.drop + wp, (mix(mix(fv.walk, fv.near, near_), fv.back, back.e) + wf + (!Haunt.calm ? (activeSport()?.play?.slowFxVal || 0) * 10 : 0)) * RAD, W / H, mid, 0, .06, viewFar()); };
/** The phone is a window on what's behind it: its screen's corners, in the stage's picture. */
let pane = null; const asWindow = () => asEyes() && pane && back.k < .02 && !Inspect.on, corners = [...document.querySelectorAll('#screen>u')];
/** Before anything is drawn, so that both pictures are of the same moment. */
function settle(dt) { mid += (middle() - mid) * min(1, dt * 9); near_ += ((raised() && asEyes() ? 1 : 0) - near_) * min(1, dt * 9); }
function measure() { const s = stage.getBoundingClientRect(); pane = corners.map(c => { const r = c.getBoundingClientRect(); return [(r.left - s.left) / s.width * 2 - 1, 1 - (r.top - s.top) / s.height * 2]; }); }
const caneShown = () => you.cane && !Seat.on && !Folk.with && !document.body.classList.contains('talking') && !Wash.on && !Home.on && !(typeof Endings !== 'undefined' && Endings.on && (!Endings.freeWalk || Endings.id === 'loop' || (Endings.id === 'pintu' && Endings.s?.gearPlaced))) && !activeSport();
function drawStage(dt) {
  Haunt.view = asEyes() ? 'eyes' : '';
  Haunt.aim(asEyes() ? eyes() : Renderer.camera(you.x, 1.3, you.v, you.h, .15, 1, 1), you.y, dt);
  const near = min(1, dt * 5); at.x += (you.x - at.x) * near; at.v += (you.v - at.v) * near;  const aspect = W / H;
  if (!Own.on) { const d = max(-14.4 - at.x, at.x - 16, -at.v, at.v - 18.5); roof = cl(roof + (view === 'follow' && d > 12 ? dt : -dt) / .7); }
  ambientAt = view === 'eyes' ? 9 : 16; if (typeof Dev !== 'undefined') guard(() => Dev.tick(dt, {tour: !!tour, title: titled(), hand: phoneInHand()})); if (Own.on) { guard(() => Desk.frame(dt)); guard(() => Hostel.prepare()); } if (Own.on && asEyes()) guard(() => Cctv.tick(dt, you, r => crowd(r, false))); if (Own.on && asEyes()) guard(() => Wash.look(you, eyes())); if (Dawn.on) guard(() => Gouge.ready(R)); if (asEyes()) { const endOn = typeof Endings !== 'undefined' && Endings.on; stageCam = endOn && Endings.camFn ? Endings.camFn(W / H) : eyes(); if (Desk.on || Desk.k) stageCam = Desk.cam(stageCam, W / H, you.y, dt); R.draw(stageCam, W, H, {inside: true, full: true, names: false, people: r => { crowd(r, false); if (!Haunt.frozen && !Trap.hide && !Desk.k) { const pet = typeof Pet !== 'undefined' && Pet.on; if (caneShown() && !pet) r.ownCane(you); const sp = activeSport(); if (pet) Pet.hands(r, stageCam); else if (typeof Coffee !== 'undefined' && Coffee.heldTool) Coffee.drawFirstPerson(r, you, stageCam); else if (sp) sp.drawFirstPerson(r, you, stageCam); else if (Bag.is3d?.()) Bag.draw3d(r, you, stageCam); else drawPhoneHand(r); } if (typeof Loose !== 'undefined' && Loose.on && !Loose.c) Loose.drawHands(r); }, hide: Folk.hide, dots: ambient([]), wind, mist, lift: endOn && Endings.lift !== undefined ? Endings.lift : you.y, over: Gouge.on || Gouge.warm ? (...a) => Gouge.over(...a) : null}); if (typeof Endings !== 'undefined') Endings.syncFx?.(stageCam); return; }
  if (typeof Endings !== 'undefined') Endings.syncFx?.(null);
  if (titled() && Own.on) {
    syncTitleMeta();
    const t = performance.now() / 1000, swayA = Haunt.calm ? 0 : .09 * sin(t * .06), bobY = Haunt.calm ? 0 : .12 * sin(t * .08);
    const sp = startSpot || START_SPOTS[0];
    let back_ = sp.back ?? 1.4;
    while (back_ > .1 && Own.place.hit(you.x - back_ * sin(you.h), you.v - back_ * cos(you.h), .24, you.y + .5)) back_ -= .2;
    const cx = you.x - back_ * sin(you.h), cv = you.v - back_ * cos(you.h), cy = (sp.up ?? 1.9) + bobY, ch = you.h + swayA, cp = sp.pitch ?? .02, cf = (sp.fov ?? 56) * RAD;
    stageCam = Renderer.camera(cx, cy, cv, ch - (innerWidth > 900 ? .06 : 0), cp, cf, aspect, 0, -.04, .06, viewFar());
    R.draw(stageCam, W, H, {people: r => crowd(r, false), hide: Folk.hide, dots: ambient([]), wind, mist, lift: you.y}); return;
  }
  if (titled()) { syncTitleMeta(); const t = performance.now() / 1000, k = Haunt.calm ? 0 : sin(t * .05); stageCam = Renderer.camera(3.5 + 2.2 * k, 1.9 + (Haunt.calm ? 0 : .25 * sin(t * .07)), -38 + (Haunt.calm ? 0 : 1.5 * sin(t * .04)), -.10 - .03 * k, -.02, 50 * RAD, aspect, innerWidth > 900 ? -.02 : 0, -.12); R.draw(stageCam, W, H, {inside: false, full: true, names: false, people: r => crowd(r, false), hide: Folk.hide, dots: ambient([]), wind, mist: .014}); return; }
  if (view === 'follow') { camYaw += ang(you.h - camYaw) * min(1, dt * 1.3) * (you.go > .2 ? 1 : .35); const yaw = camYaw + orbit.yaw, t = cl(orbit.tilt, .22, 1.45), d = orbit.far; stageCam = Renderer.camera(at.x - sin(yaw) * cos(t) * d, .9 + sin(t) * d, at.v - cos(yaw) * cos(t) * d, yaw, t, 42 * RAD, aspect, mid, -.05); }
  else { const t = 1.38, d = orbit.far * 3.4; stageCam = Renderer.camera(at.x, sin(t) * d, at.v - cos(t) * d, 0, t, 42 * RAD, aspect, mid, 0); }
  if (Own.on) { stageCam.look = [at.x, at.v]; R.draw(stageCam, W, H, {people: r => crowd(r, true), hide: Folk.hide, dots: ambient([]), wind, mist: view === 'above' ? .001 : .004, lift: you.y, upTo: you.f, open: true}); return; }
  R.draw(stageCam, W, H, {inside: false, full: false, names: true, people: r => crowd(r, true), hide: Folk.hide, dots: ambient([]), roof, wind, mist: view === 'above' ? .002 : .0075});
}
function wayPoint(u) { let i = App.at, l = App.leg(i); u += App.walked; while (l && u > l.m) { u -= l.m; l = App.leg(++i); } if (!l) return null; const a = NODES[l.a], b = NODES[l.b]; return [mix(a.x, b.x, u / l.m), mix(a.v, b.v, u / l.m), l.dir, !l.climb && sameFloor(a)]; }

// ---- The phone's screen ----
function lookPhone(dt) {
  camK = cl(camK + (App.camera && App.phase !== 'home' ? dt : -dt) / .5); const k = sm(camK), c = App.camera && App.visit?.x !== undefined ? App.visit : null, f = min(.3, room(you.x, you.v, you.h, .6) - .15), fov = mix(50, 66, k) * RAD;
  aim += ((c && (tour || !asWindow()) && hypot(c.x - you.x, c.v - you.v) > .7 ? cl(ang(atan2(c.x - you.x, c.v - you.v) - you.h), -.5, .5) : 0) - aim) * min(1, dt * 4);
  { const d = c ? hypot(c.x - you.x, c.v - you.v) : 9; dip += ((c && tour && d > .7 ? cl(atan2(1.62, d) - .17 - eyeTilt, 0, .8) : 0) - dip) * min(1, dt * 3.5); }
  phoneCam = {x: you.x + sin(you.h) * f, v: you.v + cos(you.h) * f, y: mix(1.2, 1.32, k) + .012 * abs(cos(you.gait * PI / .72)) * you.go, yaw: you.h + aim + .012 * sin(you.gait * PI / .72) * you.go, tilt: mix(16.7, 15, k) * RAD, fov, up: fov / 2, across: atan2(Math.tan(fov / 2) * PW_ / PH_, 1), k: camK, win: null};
  if (camK > 0 && asWindow()) {
    const e = eyes(), m = (i, j) => Renderer.towards(e, (pane[i][0] + pane[j][0]) / 2, (pane[i][1] + pane[j][1]) / 2), o = m(0, 2), half = (a, b) => Math.acos(cl(a[0] * b[0] + a[1] * b[1] + a[2] * b[2], -1, 1)) / 2, p = phoneCam, w = {x: e.x, y: e.y, v: e.v, tilt: -Math.asin(o[1]), up: half(m(0, 1), m(2, 3)), across: half(m(0, 3), m(1, 2))}; w.fov = 2 * w.up;
    p.yaw += ang(atan2(o[0], -o[2]) - p.yaw) * k; for (const q in w) p[q] = mix(p[q], w[q], k); p.win = Renderer.through(e, pane);
  }
}
function drawPhone() {
  if (Haunt.frozen && !(Den.s?.act === 'wake' && Den.s.t > 4.4) || Glass.dead) return;
  g.globalAlpha = 1;
  if (camK <= 0) {
    const bg = g.createRadialGradient(PW_ * .5, PH_ * .44, 0, PW_ * .5, PH_ * .44, PH_ * .62);
    bg.addColorStop(0, '#181a24'); bg.addColorStop(.56, '#101219'); bg.addColorStop(1, '#0b0c12');
    g.fillStyle = bg;
  } else { g.fillStyle = '#060814'; }
  g.fillRect(0, 0, PW_, PH_); if (App.phase === 'home' && App.t - (App.shut ?? -9) > .5) return;
  if (camK > 0) {
    const s = min(LIGHT ? raised() ? .8 : .6 : 1, W / PW_, H / PH_), w = PW_ * s | 0, h = PH_ * s | 0, win = asWindow(), pFar = min(viewFar() * .6, 65), c = win ? Renderer.through(eyes(), pane) : Renderer.camera(phoneCam.x, phoneCam.y, phoneCam.v, phoneCam.yaw, phoneCam.tilt, phoneCam.fov, PW_ / PH_, 0, 0, .06, pFar); if (win && phoneCam.win) phoneCam.win = c;
    R.draw(c, w, h, {inside: true, full: true, names: false, people: r => { Haunt.lens = true; crowd(r, false); Haunt.lens = false; if (win && caneShown()) r.ownCane(you); }, hide: Folk.hide, dots: win ? ambient([]) : null, wind, mist, lift: you.y, noInk: typeof Gfx !== 'undefined' && Gfx.bootQuality !== 'high', maxDist: pFar}); g.globalAlpha = sm(camK); g.drawImage(stage, 0, H - h, w, h, 0, 0, PW_, PH_);
    g.globalAlpha = 1; const a = g.createLinearGradient(0, PH_ * .7, 0, PH_); a.addColorStop(0, '#06081400'); a.addColorStop(1, '#060814d0'); g.fillStyle = a; g.fillRect(0, PH_ * .7, PW_, PH_ * .3); boxes(c);
  }
  g.globalAlpha = Haunt.on ? 1 - .88 * max(0, ...Shades.list.map(q => sm(q.seen * q.k))) : 1; Aura.draw(g, PW_, PH_, PW_ / glass.clientWidth); g.globalAlpha = 1; // the orb makes room for whoever the detector has found
}
function boxes(c) {
  const u = PW_ / 340, box = (pts, col, text) => { const q = pts.map(p => Renderer.project(c, ...p)); if (q.some(p => p[2] < .1)) return; const X = q.map(p => (p[0] + 1) / 2 * PW_), Y = q.map(p => (1 - p[1]) / 2 * PH_), x = min(...X), y = min(...Y); g.strokeStyle = col; g.lineWidth = 2 * u; g.strokeRect(x, y, max(...X) - x, max(...Y) - y); g.fillStyle = col; g.font = `600 ${13 * u}px Hind, "Segoe UI", sans-serif`; g.fillText(text, x, y - 5 * u); };
  for (const f of readable) { const s = .19; box([[-s, -s], [s, -s], [s, s], [-s, s]].map(([a, b]) => [f.x + a, 0, f.v + b]), '#2ee6a6', 'QR'); } // as in the app: around every code it sees, for as long as it sees it
  if (Haunt.on && App.detect) for (const s of [...Shades.list.filter(s => s.seen * s.k > .35), ...(Haunt.her && !Haunt.her.up && Haunt.inView(you, Haunt.her) ? [Haunt.her] : [])]) { const d = hypot(s.x - you.x, s.v - you.v), y = s.y - you.y, h = s.b > .6 ? .95 : 1.86, r = [cos(you.h) * .36, -sin(you.h) * .36]; if (d > 1.2) box([[-1, 0], [1, 0], [1, h], [-1, h]].map(([a, z]) => [s.x + r[0] * a, y + z, s.v + r[1] * a]), '#ffb020', `Ghost ${round(d)} m`); }
  const b = App.block; if (b && App.detect && !(Haunt.on && b.kind === 'ghost')) { const w = b.kind === 'person' ? .28 : .24, h = TOP(b) + .04, r = [cos(you.h) * w, -sin(you.h) * w]; box([[-1, 0], [1, 0], [1, h], [-1, h]].map(([a, y]) => [b.x + r[0] * a, y, b.v + r[1] * a]), '#ffb020', KIND[b.kind]); }
}
let shown = {}, aim = 0, lagX = 0;
/** The hand sways with the steps and trails a little behind when turning. */
let swayH = 0;
function sway(dt) { const w = you.gait * PI / .72, t = performance.now() / 1000, by = ang(you.h - swayH); swayH = you.h; lagX += (cl(-by / max(dt, .004) * 22, -46, 46) - lagX) * min(1, dt * 6); const away_ = -back.s * back.e * innerWidth * 1.45, hold = raised() && !away; $('sway').style.transform = hold ? (away_ ? `translateX(${away_.toFixed(0)}px)` : '') : !calm ? `translate(${(lagX + away_ + you.go * 8 * sin(w) + 2 * sin(t * .9)).toFixed(1)}px, ${(you.go * 9 * abs(cos(w)) + 3 * sin(t * 1.3) - (Trap.on ? 11 * (Trap.chest || 0) : 0)).toFixed(1)}px) rotate(${(lagX * .05 + you.go * .6 * sin(w)).toFixed(2)}deg)` : away_ ? `translateX(${away_.toFixed(0)}px)` : ''; if (asEyes() && (!LIGHT || camK > 0 || !pane)) measure(); }
/** Simple 3D right ball hand + dark olive biker sleeve tucked strictly behind #phone or flat #held-right items. */
function drawPhoneHand(r) {
  const b = document.body.classList;
  if (!r?.fpArm || !r.cam || Inspect.on) return;
  for (const cls of ['title', 'wasted', 'dragged', 'waking', 'given', 'hiding', 'pried', 'cinema', 'going-home', 'washing', 'atpc', 'playing-badminton']) if (b.contains(cls)) return;
  if (typeof Endings !== 'undefined' && Endings.on && !Endings.freeWalk) return;
  if (b.contains('talking') && !raised()) return;
  const flatItem = !!Bag.held && !Bag.is3d?.();
  if (flatItem && Bag.raised) return;
  if (!flatItem && (away || Sprint.dropped.phone || Glass.dead || b.contains('holstered') || b.contains('nophone'))) return;
  const sr = stage.getBoundingClientRect(), pr = (flatItem ? $('held-right') : $('phone'))?.getBoundingClientRect();
  if (!sr.width || !sr.height || !pr || pr.width < 10 || pr.height < 10) return;
  const gxPx = pr.right - pr.width * .06, gyPx = pr.bottom - pr.height * .30;
  if (gyPx > sr.bottom + 90 || gxPx < sr.left - 90 || gxPx > sr.right + 120) return;
  if (Seat.on && Seat.k >= 1 && raised() && !flatItem) { // seated: the whole hand, round the phone where it really is
    const ph = $('phone'), w = ph.offsetWidth, c = r.cam, mx = (pr.left + pr.right) / 2, my = (pr.top + pr.bottom) / 2, z = .42, U = w / sr.width * 2 * (c.aspect / c.t) * z, tilt = 3 * RAD;
    const x0 = ((mx - sr.left) / sr.width * 2 - 1 - (c.ox || 0)) * (c.aspect / c.t) * z, y0 = (1 - (my - sr.top) / sr.height * 2 - (c.oy || 0)) / c.t * z;
    Seat.hand(r, (a, b, d) => { const x = (a * cos(tilt) + b * sin(tilt)) * U, y = (b * cos(tilt) - a * sin(tilt)) * U, k = 1 + d * U / z; return [(x0 + x) * k, (y0 + y) * k, z * k]; }, U); return;
  }
  const c = r.cam, nx = (gxPx - sr.left) / sr.width * 2 - 1, ny = 1 - (gyPx - sr.top) / sr.height * 2, lz = .40;
  const lx = (nx - (c.ox || 0)) * (c.aspect / c.t) * lz, ly = (ny - (c.oy || 0)) / c.t * lz;
  r.fpArm([lx + .22, ly - .27, lz - .30], [lx + .10, ly - .11, lz - .14], [lx, ly, lz], you.h, mix(1.02, 1.12, near_));
}
/** Keep carried bag items synced each frame (all player hands now render in 3D). */
function caneHand() {
  Bag.draw(you, !asEyes() || !!Haunt.frozen || !!Trap.hide);
}
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
/** The phone comes up in front of their eyes: while the right button is held, until E is pressed again, or while they talk to it. */
let kept = false, held2 = false, away = false, torch = 1;
const raised = () => document.body.classList.contains('raised');
const coffeeToolHeld = () => document.body.classList.contains('holding-coffee-tool');
const phoneGiven = () => typeof Endings !== 'undefined' && Endings.isPintuTaken() && !Endings.retryRun && !Haunt.on && !Led.on, pintuNoPhone = () => phoneGiven() || Bender.still(you); // for the blind walk they have it: it leads them
const noPhoneHint = () => { if ((Folk.here || Bender.still(you)) && !Folk.now && !Folk.lines.length && !Folk.with) Folk.say(phoneGiven() ? 'I gave my phone to him.' : 'Not here.'); };
const phoneInHand = () => !away && !Sprint.dropped.phone && !Glass.dead && !Bag.held && !coffeeToolHeld() && !pintuNoPhone() && !(typeof Endings !== 'undefined' && Endings.on && (Endings.id === 'loop' || (Endings.id === 'pintu' && Endings.s?.gearPlaced)));
const lift = () => {
  const itemUp = !!Bag.held && (kept || held2);
  const phoneUp = !Bag.held && !coffeeToolHeld() && ((!away && !Sprint.dropped.phone && (kept || held2 || !$('sheet').hidden)) || (Inspect.on && !Sprint.dropped.phone));
  document.body.classList.toggle('raised', itemUp || phoneUp);
  Bag.setRaised?.(itemUp);
};
function raise(on, fromPing = false) {
  if (on && !Bag.held && pintuNoPhone()) { noPhoneHint(); return; }
  if (on && !Bag.held && (Sprint.dropped.phone || coffeeToolHeld())) return;
  if (on && !Bag.held && away && !Trap.hide) return;
  if (on && !Bag.held) {
    document.body.classList.remove('holstered');
    if (away && Trap.hide) pocket(false, false, true);
  }
  if (on && fromPing && held2 && !Bag.held) { lift(); return; }
  if (!on && typeof Desk !== 'undefined' && Desk.vidFs?.mode === 'phone') Desk.closeVideoFs();
  kept = on && (!!Bag.held || (!away && !Sprint.dropped.phone && !coffeeToolHeld())); lift();
  if (kept) { for (const k of ['arrowup', 'arrowdown', 'arrowleft', 'arrowright']) held.delete(k); if (!Bag.held) setTimeout(() => raised() && !Bag.held && PhoneNav.ensure(), 30); }
  else PhoneNav.clear();
}
Glass.raise = raise; Sprint.look = (to, k = 1) => { eyeTilt += (to - eyeTilt) * k; }; // their head, moved for them (pintu.js)
/** Navigate the phone screen using keyboard arrow keys or controller D-pad (no mouse cursor pop-up). */
const PhoneNav = {
  items() {
    const ping = !$('ping').hidden ? [$('ping')] : [];
    if (!$('apps').hidden) {
      const apps = $('apps');
      const scope = apps.querySelector('.xo-big') || apps.querySelector('.xo-notes') || apps;
      const list = Pad.focusables(scope);
      const out = scope === apps && apps.dataset.app === 'chats' ? $('wa-chips-out') : null;
      const extra = out ? Pad.focusables(out) : [];
      return scope === apps ? [...ping, ...list, ...extra] : list;
    }
    if (App.phase === 'home') return [...ping, ...$('home').querySelectorAll('#icons button, #open')].filter(el => Pad.seen(el));
    return [...ping, $('sos'), $('camera'), $('detect'), $('nav-pill')].filter(el => Pad.seen(el));
  },
  ensure(prefer = '') {
    if (!raised()) return;
    const all = this.items(); if (!all.length) return;
    if (all.includes(document.activeElement)) return;
    const apps = $('apps');
    const autoPrefer = !prefer && !apps.hidden && apps.dataset.app === 'xoutube' ? '.clips .clip, .player' : prefer;
    const pick = autoPrefer && !apps.hidden ? (apps.querySelector(autoPrefer) || all[0]) : all[0];
    const target = all.includes(pick) ? pick : all[0];
    target.focus({preventScroll: true});
    target.scrollIntoView?.({block: 'nearest', inline: 'nearest'});
  },
  clear() {
    if ($('phone').contains(document.activeElement)) document.activeElement.blur();
  },
  move(dir, fromEl) {
    const apps = $('apps');
    if (!apps.hidden && apps.dataset.app === 'xoutube' && (dir === 'up' || dir === 'down')) {
      const clips = [...apps.querySelectorAll('.clips .clip')].filter(el => Pad.seen(el));
      if (clips.length) {
        for (const el of clips) if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '0');
        const cur = fromEl || document.activeElement;
        const idx = clips.indexOf(cur);
        const next = idx < 0 ? clips[0] : clips[cl(idx + (dir === 'up' ? -1 : 1), 0, clips.length - 1)];
        next.focus({preventScroll: true});
        next.scrollIntoView?.({block: 'nearest', inline: 'nearest'});
        return;
      }
    }
    const all = this.items(); if (!all.length) return;
    const cur = fromEl && all.includes(fromEl) ? fromEl : document.activeElement;
    Pad.step2d(all, dir, cur, true);
  },
  press() {
    this.ensure();
    const el = document.activeElement;
    if (!el || !$('phone').contains(el)) return false;
    if (el.id === 'nav-pill') {
      if (App.phase !== 'home') { App.reset(); setTimeout(() => raised() && this.ensure(), 30); }
      else { Desk.leave(); setTimeout(() => raised() && this.ensure(), 30); }
      return true;
    }
    if (el.id === 'sos') {
      Voice.unlock();
      if (App.sos) App.hear('cancel'); else App.callStaff();
      return true;
    }
    if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') { el.focus(); return true; }
    const fromChip = el.closest('.x-chips');
    el.click();
    setTimeout(() => raised() && this.ensure(fromChip ? '.x-chips button, .x-bar input' : ''), 30);
    return true;
  },
  back() {
    if (!$('apps').hidden) {
      const apps = $('apps'), big = apps.querySelector('.xo-big'), notes = apps.querySelector('.xo-notes'), waBig = apps.querySelector('.wa-pic-big');
      if (Desk.vidFs) { Desk.closeVideoFs(); return true; }
      if (waBig) waBig.remove();
      else if (big) { const shut = big.querySelector('.shut'); if (shut) shut.click(); else if (typeof Xocial !== 'undefined') Xocial.shut(); }
      else if (notes) notes.remove();
      else if ((apps.dataset.app === 'web' || apps.dataset.app === 'xocial' || apps.dataset.app === 'xiktok' || apps.dataset.app === 'xoutube') && Desk.small) Desk.small.back();
      else { const b = apps.querySelector('header.head button, header button, .back'); if (b) b.click(); else Desk.leave(); }
      setTimeout(() => raised() && this.ensure(), 30);
      return true;
    }
    if (App.phase !== 'home') { App.reset(); setTimeout(() => raised() && this.ensure(), 30); return true; }
    raise(false);
    if (!Touch.on) grab();
    return true;
  },
};
/** Wire dropping phone & cane to the floor near the player on stumble/knockdown. */
Sprint.dropItems = () => {
  const inn = indoors(you.x, you.v), h = you.h, sn = sin(h), cs = cos(h);
  const safeAt = (fwd, lat) => {
    const x1 = you.x + sn * fwd + cs * lat, v1 = you.v + cs * fwd - sn * lat;
    if (roomFor(x1, v1, .15)) return [x1, v1];
    const x2 = you.x + sn * .28, v2 = you.v + cs * .28;
    return roomFor(x2, v2, .12) ? [x2, v2] : [you.x, you.v];
  };
  let phone = false, cane = false, item = '';
  const holdingReal = Bag.held && !Bag.held.startsWith('paper:') && Bag.held !== 'note';
  if (Bag.held && !holdingReal) Bag.equipPhone();
  if (!holdingReal && !away && !Sprint.dropped.phone) {
    const [x, v] = safeAt(.60, .28), y = Own.on ? Own.place.ground(x, v, you.y + .3) : 0;
    Sprint.dropped.phone = {x, y, v, h: h + rnd(-.6, .6), f: you.f};
    if (typeof Desk !== 'undefined' && Desk.vidFs?.mode === 'phone') Desk.closeVideoFs();
    if (!$('sheet').hidden) listen(false);
    you.phone = false; kept = held2 = false; lift(); PhoneNav.clear(); Inspect.end();
    document.body.classList.add('nophone'); phone = true;
  }
  if (holdingReal && !Sprint.dropped.item) {
    const id = Bag.held, [x, v] = safeAt(.72, -.30), y = Own.on ? Own.place.ground(x, v, you.y + .3) : 0;
    Sprint.dropped.item = {id, x, y, v, h: h + rnd(-.7, .7), f: you.f};
    kept = held2 = false; lift(); Bag.dropOut(id); item = id;
  }
  if (you.cane && !Sprint.dropped.cane) {
    const [x, v] = safeAt(.82, -.32), y = Own.on ? Own.place.ground(x, v, you.y + .3) : 0;
    Sprint.dropped.cane = {x, y, v, h: h + rnd(.4, 1.3), f: you.f};
    you.cane = false; cane = true;
  }
  return {inn, phone, cane, item};
};
/** "Stop everything", or the button: the phone goes dark and down to their side. It stays there until they press the button again, and then it starts afresh. */
function syncGear() {
  const taken = phoneGiven();
  document.body.classList.toggle('pintu-taken', taken);
  if (taken) {
    you.cane = false; you.phone = false; away = true; kept = held2 = false;
    if (typeof Desk !== 'undefined' && Desk.vidFs?.mode === 'phone') Desk.closeVideoFs();
    if (!$('sheet').hidden) listen(false);
    App.reset();
    lift(); PhoneNav.clear();
    document.body.classList.add('away', 'nophone');
    const b = $('pocket'); if (b) { b.ariaLabel = b.title = 'No phone'; b.setAttribute('aria-expanded', 'false'); }
  } else if (you) {
    if (syncGear.wasTaken) { away = false; document.body.classList.remove('away'); }
    if (!Sprint.dropped.cane) you.cane = !Visit.on;
    if (!Sprint.dropped.phone) { you.phone = !away; document.body.classList.remove('nophone'); }
    const b = $('pocket'); if (b) { const name = away ? 'Open the phone' : 'Put the phone away'; b.ariaLabel = b.title = `${name} (P)`; b.setAttribute('aria-expanded', !away); }
  }
  syncGear.wasTaken = taken;
}
function pocket(on, start = true, quiet = false) {
  if (!on && pintuNoPhone()) { if (!quiet) noPhoneHint(); return; }
  if (!on && Sprint.dropped.phone) return;
  if (!on) document.body.classList.remove('holstered');
  if (away === on) return; away = on; you.phone = !on; document.body.classList.toggle('away', on); const b = $('pocket'), name = on ? 'Open the phone' : 'Put the phone away'; b.ariaLabel = b.title = `${name} (P)`; b.setAttribute('aria-expanded', !on);
  if (on) { if (typeof Desk !== 'undefined' && Desk.vidFs?.mode === 'phone') Desk.closeVideoFs(); if (!$('sheet').hidden) listen(false); const {sos, sosAt} = App; App.reset(); Object.assign(App, {sos, sosAt}); kept = false; lift(); PhoneNav.clear(); } else { lift(); if (start) { Voice.unlock(); $('keys').classList.add('gone'); App.open(); } }
}
App.mustTalk = () => !!tour || Led.on; App.elsewhere = () => !!Desk.app || !!Desk.on || Eyes.on; /** The app says nothing at all any more, or talks as always. The phone and its light stay as they are. */ function hushApp(on = !App.quietly) { App.setQuiet(on); }
App.putAway = () => pocket(true);
const show = (k, el, val, f = v => { el.textContent = v; }) => { if (shown[k] !== val) { shown[k] = val; f(val); } };
/** The hand is held in the same light as everything else. */
function handLight() { const q = Sky.now(), out = !indoors(you.x, you.v); show('hand', $('sway'), ((out ? mix(.60, 1, q.f[0]) : mix(.82, .97, q.f[0])) * (1 - .3 * max(Haunt.k, Sky.cut * (out ? .4 : 1))) * (out ? 1 - .12 * Weather.v[0] ** 2 : 1)).toFixed(2), v => document.body.style.setProperty('--day', v)); }
/** Beside the handle of the door that locks them in: which key, and what it does. */
function doorWord() { document.body.classList.toggle('phone-home', App.phase === 'home' || !!Desk.app); const e = $('smash'), endOffer = typeof Endings !== 'undefined' && Endings.on && Endings.freeWalk ? Endings.offer(you) : null, q = !stageCam || Pause.on || Inspect.on || draggedOut() || (Bag.raised && Sprint.down <= 0) || titled() || tour ? null : endOffer ? endOffer : activeSport() ? activeSport().handoverOffer(you) : Sprint.down > 0 ? {fixed: true, mid: true, text: 'Get up', do: () => Sprint.push()} : Sprint.offer(you) || liftOffer() || (!Haunt.on ? Folk.offer(you) : Den.locked ? {p: Den.spot(R), text: 'Break open'} : Trap.offer()), p = q?.p, l = $('lamp'), lit = (Haunt.on || Sky.dark && !pintuNoPhone()) && !Haunt.frozen && !away && !Sprint.dropped.phone && !Glass.dead && (!!Trap.hide || Touch.on) && !(Trap.hide && Haunt.her?.pry > .5) && !titled(); if (l.hidden === lit) l.hidden = !lit; show('lamp', l.lastChild, Trap.lamp ? 'Light off' : 'Light on'); { const at = Trap.hide ? `${(-ang(you.h - Trap.hide.h) * 26).toFixed(2)}vw` : '0px'; for (const id of ['peep', 'right']) $(id).style.setProperty('--at', at); /* the phone stays beside the gap */ } if (Touch.on) { Touch.offers(q ? q.text : '', !!q && (Den.locked?.jolt > .55 || !!q.down), lit, Trap.lamp); e.hidden = true; return; } if (q) show('word', e.lastChild, q.text); if (q?.fixed) { e.hidden = false; e.classList.remove('down'); e.style.transform = `translate(${(innerWidth / 2 + (q.dx || 0) - (q.mid ? e.offsetWidth / 2 : e.offsetWidth + 10)).toFixed(1)}px,${(innerHeight * .9 - 44).toFixed(1)}px)`; return; } const n = p && Renderer.project(stageCam, p[0], p[1] - you.y, p[2]), on = !!n; if (n) { /* what they stand right beside may lie outside the picture: its word stays at the edge */ if (n[2] <= .1) { n[0] = 0; n[1] = -.5; } else { n[0] = cl(n[0], -.8, .62); n[1] = cl(n[1], -.72, .8); } } if (e.hidden === on) e.hidden = !on; if (!on) return; const s = stage.getBoundingClientRect(); e.style.transform = `translate(${(s.left + (n[0] + 1) / 2 * s.width + 10).toFixed(1)}px,${(s.top + (1 - n[1]) / 2 * s.height - 22).toFixed(1)}px)`; e.classList.toggle('down', Den.locked?.jolt > .55 || !!q.down); }
let goalLast = '', goalFresh = 0;
function objective() {
  const e = $('goal'); if (!e) return;
  let text = '';
  if (!titled() && !tour && !Haunt.frozen && !Desk.on) {
    const dropItem = Sprint.dropped.item && (!(Sprint.dropped.item.id === 'key' || Sprint.dropped.item.id === 'charger') || Trap.on || Visit.on) ? Sprint.dropped.item : null;
    if (typeof Endings !== 'undefined' && Endings.on) {
      text = Endings.freeWalk ? Endings.goalText() : '';
    } else if (Sprint.down <= 0 && !Den.locked && !Trap.hide && (Sprint.dropped.phone || Sprint.dropped.cane || dropItem)) {
      const lost = [Sprint.dropped.phone && 'phone', Sprint.dropped.cane && 'cane', dropItem && (Bag.LABEL[dropItem.id] || dropItem.id)].filter(Boolean);
      text = `Pick up your ${lost.join(' and ')}`;
    } else if (Trap.on) {
      if (Den.locked) text = 'Break open the door';
      else if (Pal.goal()) text = Pal.goal();
      else if (Trap.hide) text = Trap.lamp ? 'Turn off the light (F) · Stay still' : 'Stay quiet until she passes';
      else if (Wash.dirty) text = 'Wash your hands · Toilet basin';
      else if (!Trap.knows && !Trap.plugged) {
        const rm = Trap.cracks >= 1 && Trap.plug && (Trap.PLAIN[Trap.roomOf(Trap.plug)] || Trap.plug.room || '').replace(/^the /, '').replace(' itself', '');
        text = rm ? `Find your charger · ${rm}` : 'Find your charger';
      } else if (!Trap.knows && Trap.plugged) text = 'Head out through the main gate';
      else if (Trap.knows && !Trap.has) {
        if (!Trap.clue?.read) text = !Trap.plugged && !Glass.dead ? 'Check the lobby register · Find key & charger' : 'Find the spare key · Check the lobby register';
        else {
          const k = Trap.key, rm = k && (Trap.PLAIN[Trap.roomOf(k)] || (k.room && !k.room.startsWith('out:') ? k.room : ''));
          const hint = Trap.clue.n >= 2 && rm ? ` · ${rm.replace(/^the /, '')}` : Trap.clue.n >= 1 && k ? ` · Floor ${k.f}` : '';
          text = `Find the spare key${hint}`;
        }
      } else if (Trap.knows && Trap.has && !Trap.plugged && !Glass.dead && !Trap.dare) {
        const rm = Trap.cracks >= 1 && Trap.plug && (Trap.PLAIN[Trap.roomOf(Trap.plug)] || Trap.plug.room || '').replace(/^the /, '').replace(' itself', '');
        text = rm ? `Find your charger · ${rm}` : 'Grab your charger, then unlock the gate';
      }
      else if (Stray.on) text = 'Walk down the road home';
      else if (Trap.free) text = 'Leave through the open gate';
      else if (Trap.opening) text = 'Stay at the gate · Unlocking…';
      else if (Trap.knows && Trap.has) text = 'Unlock the main gate';
    } else if (Visit.on) text = Visit.goal();
    else if (Folk.here) {
      if (Folk.errand === 'coffee') text = 'Bring Tuli a coffee · Pantry, 1st floor';
      else if (Folk.errand === 'carry') text = 'Take the coffee to Tuli · Reception';
      else if (Hostel.card === 'have') text = 'Return Dipu’s hostel ID card';
      else if (typeof Endings !== 'undefined' && Endings.isPintuTaken() && Endings.mysticKnown) text = 'Find the old man in the trees behind the admin building';
      else if (Folk.awake && Sky.shown() >= Folk.CLOSE) text = 'Leave through the gate to go home';
    }
  }
  if (!text) { e.hidden = true; goalLast = ''; return; }
  e.hidden = false;
  if (text !== goalLast) {
    goalLast = text; e.lastElementChild.textContent = text;
    e.classList.add('fresh'); clearTimeout(goalFresh);
    goalFresh = setTimeout(() => e.classList.remove('fresh'), 4500);
  }
}
function itemSpot() {
  const e = $('spot'); if (!e) return;
  if (!asEyes() || !stageCam || Pause.on || Inspect.on || Bag.raised || titled() || tour || Haunt.frozen || Trap.hide || Desk.on || (typeof Endings !== 'undefined' && Endings.on)) { e.hidden = true; return; }
  const cands = [];
  if (Sprint.dropped.phone && Sprint.dropped.phone.f === you.f) cands.push({x: Sprint.dropped.phone.x, y: Sprint.dropped.phone.y + .08, v: Sprint.dropped.phone.v, label: 'Phone', col: '#a998ff', far: 14});
  if (Sprint.dropped.cane && Sprint.dropped.cane.f === you.f) cands.push({x: Sprint.dropped.cane.x, y: Sprint.dropped.cane.y + .08, v: Sprint.dropped.cane.v, label: 'Cane', col: '#f4efe6', far: 14});
  if (Sprint.dropped.item && Sprint.dropped.item.f === you.f && (!(Sprint.dropped.item.id === 'key' || Sprint.dropped.item.id === 'charger') || Trap.on || Visit.on)) { const it = Sprint.dropped.item; cands.push({x: it.x, y: it.y + .08, v: it.v, label: Bag.ITEMS[it.id]?.name || Bag.LABEL[it.id] || it.id, col: '#f2c66d', far: 14}); }
  { const nd = Own.on && Own.L?.base === 'nielit' && !Own.place?.ride && !Lore.noteSeen && Lore.deskSpot(); if (nd && nd.f === you.f) cands.push({x: nd.x, y: nd.y + .08, v: nd.v, label: 'Your note', col: '#dfe9f2', far: 4.2, sight: true}); }
  if (Trap.on) {
    if (Trap.plug && !Trap.plugged && Trap.cracks >= 1 && Sprint.dropped.item?.id !== 'charger' && Trap.plug.f === you.f) cands.push({x: Trap.plug.x, y: Trap.plug.y + .10, v: Trap.plug.v, label: 'Charger', col: '#edf2f4', far: 4.5, sight: true});
    if (Trap.key && !Trap.has && Sprint.dropped.item?.id !== 'key' && Trap.key.f === you.f) {
      const dk = hypot(Trap.key.x - you.x, Trap.key.v - you.v);
      if (Trap.knows || dk < 5.5) cands.push({x: Trap.key.x, y: Trap.key.y + .09, v: Trap.key.v, label: 'Key', col: '#f2c66d', sight: true});
    }
  } else if (Folk.here) {
    if (Hostel.card === 'lies' && Hostel.spot && !you.f) cands.push({x: Hostel.spot[0], y: you.y + .22, v: Hostel.spot[1], label: 'ID card', col: '#f2c66d'});
    if (Folk.errand === 'coffee' && you.f === 1) cands.push({x: -18.6, y: you.y + 1.02, v: 12.6, label: 'Coffee', col: '#e8c47a'});
  }
  let best = null, bestD = 14.5;
  for (const c of cands) {
    const d = hypot(c.x - you.x, c.v - you.v), lim = c.far ?? 10.5;
    if (d < lim && d < bestD && (c.sight ? Haunt.sees(you, c) : d < 4.2 || Haunt.sees(you, c))) { bestD = d; best = c; }
  }
  if (!best || bestD < 1.25 && !$('smash').hidden) { e.hidden = true; return; }
  const n = Renderer.project(stageCam, best.x, best.y - you.y, best.v);
  if (!n || n[2] < .15 || abs(n[0]) > .92 || abs(n[1]) > .88) { e.hidden = true; return; }
  const s = stage.getBoundingClientRect();
  const op = cl(mix(.85, .15, (bestD - 2.5) / 7.5), .15, .85);
  e.hidden = false;
  e.style.left = `${(s.left + (n[0] + 1) / 2 * s.width).toFixed(1)}px`;
  e.style.top = `${(s.top + (1 - n[1]) / 2 * s.height).toFixed(1)}px`;
  e.style.opacity = op.toFixed(2);
  e.firstElementChild.style.background = best.col;
  show('spot', e.lastElementChild, best.label);
}
function staminaHud() {
  const e = $('stamina'); if (!e) return;
  const active = Sprint.val < .99 || Sprint.winded > 0 || Sprint.down > 0;
  e.classList.toggle('show', active && !titled() && !tour && !Haunt.frozen && !Desk.on);
  e.classList.toggle('low', Sprint.val < .25 || Sprint.winded > 0 || Sprint.down > 0);
  const p = cl(Sprint.val).toFixed(3);
  e.style.setProperty('--p', p);
  e.firstElementChild.style.transform = `scaleX(${p})`;
}
function labels() {
  handLight(); caneHand(); doorWord(); objective(); itemSpot(); staminaHud(); show('quiet', $('quiet'), App.quietly, v => { const b = $('quiet'); b.classList.toggle('still', v); b.setAttribute('aria-pressed', v); b.ariaLabel = b.title = `${v ? 'Let the app talk again' : 'Silence the app'} (Q)`; });
  const on = App.phase !== 'home'; show('home', $('home'), on, v => $('home').classList.toggle('gone', v)); show('cap', $('caption'), !on ? '' : App.listening ? 'Listening…' : App.caption);
  show('left', $('left-to'), App.phase === 'go' ? `${typeof Dev !== 'undefined' && Dev.silly ? '-' : ''}${max(1, round(App.total))} m to ${NODES[App.dest].name}` : ''); const col = `rgb(${Aura.tone.map(q => q * 255 | 0)})`;
  show('cam', $('camera'), App.camera ? '◉ Camera' : '◎ Camera'); $('camera').style.color = App.camera ? col : ''; show('det', $('detect'), `${App.detect ? '◉' : '◎'} ${Haunt.on ? 'Ghosts' : 'Detection'}`); $('detect').style.color = App.detect ? '#ffb020' : '';
  show('sos', $('sos'), !!App.sos, v => $('sos').classList.toggle('on', v)); const hit = App.knock > 0, bz = App.buzz > .15 && on;
  show('buzz', $('phone'), hit || bz, v => $('phone').classList.toggle('buzz', v)); show('feel', $('feel'), hit ? 'Quick knocks' : bz ? 'Buzzing: turn' : '', v => { $('feel').textContent = v; });
  const d = Sky.date(), t = `${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')}`; show('time', $('time'), t); show('clock', $('clock'), t); show('date', $('date'), d.toLocaleDateString('en-GB', {weekday: 'long', day: 'numeric', month: 'long'}));
}

// ---- The map ----
const night = matchMedia('(prefers-color-scheme:dark)'), dark = () => { const t = document.documentElement.dataset.theme; return t ? t === 'dark' : night.matches; };
const ICON = Object.fromEntries(Object.entries({x: '<path d="M18 6 6 18M6 6l12 12"/>', big: '<path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>', back: '<path d="m15 18-6-6 6-6"/>', next: '<path d="m9 18 6-6-6-6"/>', pause: '<path d="M8 5v14M16 5v14"/>', go: '<path d="m6 3 14 9-14 9z"/>', again: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8M3 3v5h5"/>'}).map(([k, d]) => [k, `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`]));
let mapAt = null; const big = () => document.body.classList.contains('bigmap');
/** The small campus, on either map. */
function plain(mg, X, Y, s, [ground, road, path, floor, far, wall]) {
  for (const e of EDGES) if (e.kind < 2) { mg.strokeStyle = e.kind ? path : road; mg.lineWidth = (e.kind ? 2.4 : 4.6) * s; mg.beginPath(); mg.moveTo(X(NODES[e.a].x), Y(NODES[e.a].v)); mg.lineTo(X(NODES[e.b].x), Y(NODES[e.b].v)); mg.stroke(); }
  mg.fillStyle = floor; mg.fillRect(X(-14.4), Y(18.5), 30.4 * s, 18.5 * s); mg.fillRect(X(-18.4), Y(13.2), 4 * s, 2.4 * s); mg.fillStyle = far; mg.fillRect(X(56), Y(-3.5), 25 * s, 14 * s);
  mg.strokeStyle = wall; mg.lineWidth = max(1, .22 * s); for (const [x1, v1, x2, v2, gaps] of WALLS) { const al = v1 === v2; let p = al ? x1 : v1; const end = al ? x2 : v2; for (const [m, wd, k] of [...gaps, [end, 0]].sort((a, b) => a[0] - b[0])) { const q = m - wd / 2; mg.beginPath(); al ? (mg.moveTo(X(p), Y(v1)), mg.lineTo(X(q), Y(v1))) : (mg.moveTo(X(x1), Y(p)), mg.lineTo(X(x1), Y(q))); mg.stroke(); p = k === 'shut' || k === 'lift' ? q : m + wd / 2; } }
}
function drawMap() {
  const w = mapC.width, h = mapC.height, u = w / mapC.clientWidth, B = big() ? (Own.on ? Own.bounds() : [-42, -65, 82, 24]) : (() => { const s = Own.on && indoors(you.x, you.v) ? 10.5 : 30, a = w / h; return [you.x - s * a / 1.4, you.v - s / 1.4, you.x + s * a / 1.4, you.v + s / 1.4]; })();
  const s = min(w / (B[2] - B[0]), h / (B[3] - B[1])), ox = w / 2 - s * (B[0] + B[2]) / 2, oy = h / 2 + s * (B[1] + B[3]) / 2, X = x => ox + s * x, Y = v => oy - s * v; mapAt = {s: s / u, x: px => (px * u - ox) / s, v: py => (oy - py * u) / s};
  const [ground, road, path, floor, far, wall, text, halo, green] = dark() ? ['#1d3a3c', '#46605f', '#38524f', '#0f262c', '#5b4038', '#a9c0bd', '#eef3ee', '#0f262cd0', '#4fd0b4'] : ['#a8c3b8', '#f7f0e3', '#e9dcc6', '#fffdf7', '#d9a184', '#14323a', '#14323a', '#ffffffd0', '#0f7466'];
  mg.fillStyle = ground; mg.fillRect(0, 0, w, h); mg.lineCap = 'round'; mg.lineJoin = 'round';
  const line = (e, col, wd) => { mg.strokeStyle = col; mg.lineWidth = wd; mg.beginPath(); mg.moveTo(X(NODES[e.a].x), Y(NODES[e.a].v)); mg.lineTo(X(NODES[e.b].x), Y(NODES[e.b].v)); mg.stroke(); };
  const mine = e => sameFloor(NODES[e.a]) || sameFloor(NODES[e.b]); const here = Own.on ? Own.roomAt(you) : null; if (Own.on) Own.chart(mg, X, Y, s, you, [ground, road, path, floor, far, wall], here && [here.cells, green + '3d']); else {
  plain(mg, X, Y, s, [ground, road, path, floor, far, wall]);
  }
  for (const e of EDGES) if (mine(e) && (big() || e.closed)) { mg.setLineDash([3 * u, 4 * u]); line(e, e.closed ? '#c1272d' : green + '66', (e.closed ? 3 : 1.6) * u); mg.setLineDash([]); if (e.closed) { const x = X((NODES[e.a].x + NODES[e.b].x) / 2), y = Y((NODES[e.a].v + NODES[e.b].v) / 2), r = 6 * u; mg.strokeStyle = '#c1272d'; mg.lineWidth = 3.5 * u; mg.beginPath(); mg.moveTo(x - r, y - r); mg.lineTo(x + r, y + r); mg.moveTo(x + r, y - r); mg.lineTo(x - r, y + r); mg.stroke(); } }
  if (App.phase === 'go') { mg.strokeStyle = green; mg.lineWidth = 4 * u; mg.beginPath(); for (let d = 0, a = true; d < App.total + .5; d += .5) { const p = wayPoint(min(d, App.total - .01)); if (p && !p[3]) a = true; else if (p) { a ? mg.moveTo(X(p[0]), Y(p[1])) : mg.lineTo(X(p[0]), Y(p[1])); a = false; } } mg.stroke(); }
  if (big()) for (const c of CODES) if (sameFloor(c)) { mg.fillStyle = wall; const r = max(2 * u, .28 * s); mg.fillRect(X(c.x) - r, Y(c.v) - r, 2 * r, 2 * r); }
  mg.textAlign = 'center'; mg.textBaseline = 'middle'; const px = (big() ? 14 : 13) * u; mg.font = `600 ${px}px Hind, "Segoe UI", sans-serif`;
  const labels = {61: big() ? [-5.7, 17] : [-1.8, 16.6], 59: [12.4, 10], 63: [-10.7, 3.2], 65: big() ? [-12.4, 20] : [-14.6, 16.6], 54: [0, -2.4], 53: [68.5, -10], 32: [6.2, -62]};
  // Names only where they help: the small map has the room one stands in, on a line of its own; the large one also has the buildings and gates
  const goal = App.phase === 'go' && App.dest !== null && sameFloor(NODES[App.dest]) ? NODES[App.dest] : null; if (goal) { mg.fillStyle = green; mg.strokeStyle = '#fff'; mg.lineWidth = 2 * u; mg.beginPath(); mg.arc(X(goal.x), Y(goal.v), 5.5 * u, 0, 7); mg.fill(); mg.stroke(); }
  if (!big()) { const name = here ? here.name : PLACES.map(n => NODES[n]).filter(q => sameFloor(q) && q.type !== 'CORRIDOR' && hypot(q.x - you.x, q.v - you.v) < 5)[0]?.name.replace(/ \(.* Floor\)$/, ''); if (name) { let z = px; const fits = () => { mg.font = `600 ${z}px Hind, "Segoe UI", sans-serif`; return mg.measureText(name).width < w - 14 * u; }; while (!fits() && z > 9.5 * u) z -= .5 * u; const tall = z + 10 * u; mg.fillStyle = floor + 'e0'; mg.fillRect(0, h - tall, w, tall); mg.fillStyle = text; mg.fillText(name, w / 2, h - tall / 2 + .5 * u, w - 10 * u); } }
  else if (Own.on) { const put = []; for (const n of [...PLACES].filter(n => n === App.dest || NODES[n].type !== 'ROOM' || here?.node === n).sort((a, b) => (b === App.dest) - (a === App.dest))) if (sameFloor(NODES[n]) || NODES[n].type !== 'ROOM' && !NODES[n].f) { const x = X(NODES[n].x), wd = mg.measureText(NODES[n].name).width / 2 + 4 * u, y = [-14, 14, -30, 30].map(q => Y(NODES[n].v) + q * u).find(y => !put.some(q => abs(q[0] - x) < q[2] + wd && abs(q[1] - y) < px * 1.15)); if (x < 0 || x > w || y === undefined) continue; put.push([x, y, wd]); mg.lineWidth = 4 * u; mg.strokeStyle = halo; mg.strokeText(NODES[n].name, x, y); mg.fillStyle = App.dest === n ? green : text; mg.fillText(NODES[n].name, x, y); } }
  else for (const n of PLACES) { if (!big() && h / u < 150 && (n === 63 || n === 65) && App.dest !== n) continue; const [x, v] = labels[n], t = big() || n !== 63 ? NODES[n].name : 'Incubation'; mg.lineWidth = 4 * u; mg.strokeStyle = halo; mg.strokeText(t, X(x), Y(v)); mg.fillStyle = App.dest === n ? green : text; mg.fillText(t, X(x), Y(v)); }
  // Where the app believes they are, and where they really are
  if (App.phase === 'go') { const p = wayPoint(0); if (p?.[3]) { mg.strokeStyle = green; mg.lineWidth = 2 * u; mg.fillStyle = green + '22'; mg.beginPath(); mg.arc(X(p[0]), Y(p[1]), max(8 * u, min(3, App.doubt) * s), 0, 7); mg.fill(); mg.stroke(); } }
  mg.save(); mg.translate(X(you.x), Y(you.v)); mg.rotate(you.h); mg.fillStyle = App.sos ? '#c1272d' : '#d2461f'; mg.strokeStyle = '#fff'; mg.lineWidth = 2 * u; mg.beginPath(); mg.moveTo(0, -9 * u); mg.lineTo(6.5 * u, 7 * u); mg.lineTo(0, 4 * u); mg.lineTo(-6.5 * u, 7 * u); mg.closePath(); mg.fill(); mg.stroke(); mg.restore();
}
mapC.onclick = e => {
  const r = mapC.getBoundingClientRect(), x = mapAt.x(e.clientX - r.left), v = mapAt.v(e.clientY - r.top);
  if (big()) { let best = null, d = 9 / mapAt.s; for (const q of EDGES) { const a = NODES[q.a], b = NODES[q.b]; if (!sameFloor(a) && !sameFloor(b)) continue; const k = cl(((x - a.x) * (b.x - a.x) + (v - a.v) * (b.v - a.v)) / max(.01, (a.x - b.x) ** 2 + (a.v - b.v) ** 2)), n = hypot(x - mix(a.x, b.x, k), v - mix(a.v, b.v, k)); if (n < d) { d = n; best = q; } } if (best) { best.closed = !best.closed; setFences(); App.mapChanged(); return; } }
  roam(); goHere(x, v); if (big()) enlarge(false);
};
function enlarge(on) { document.body.classList.toggle('bigmap', on); $('mapSize').innerHTML = on ? ICON.x : ICON.big; $('mapSize').ariaLabel = on ? 'Make the map small' : 'Enlarge the map'; free_(); fit(); }
$('mapSize').onclick = () => enlarge(!big()); $('mapSize').innerHTML = ICON.big; $('mapSize').ariaLabel = 'Enlarge the map';

// ---- Guided tours ----
const place = (x, v, h) => { Object.assign(you, {x, v, h: h * RAD, path: null, go: 0, face: undefined, turnTo: undefined}); at.x = x; at.v = v; camYaw = you.h; spin = 0; };
const clear = () => { props = []; for (const e of EDGES) e.closed = !!e.was; setFences(); };
/** The app open, at that point, and perhaps on the way. */
const ready = (n, to) => { App.reset(); App.phase = 'idle'; App.setAt(n, 'QR'); App.seen[n] = true; Aura.assemble(); Aura.since = 9; if (to) { App.dest = to; App.plan(n); App.phase = 'go'; App.detect = true; Aura.set('lead'); Aura.since = 9; App.caption = App.last = App.words(0, true); } Aura.snap = true; };
const quiet = () => !Voice.busy, there = () => App.phase === 'there' && quiet();
const Q = {view: 'eyes', raise: false, dim: false, camera: false, far: 9.5, tilt: null};
const TOURS = [
  {name: 'Why it’s needed', time: '40 s', steps: [
    {t: 'A corridor you can’t read', d: 'This is severe low vision, simulated. There are signs over every door, but they can’t be read. GPS doesn’t work indoors, so you’d have to wait for somebody to ask.', set: {dim: true}, from() { place(0, 7, 0); ready(55); }, wait: 7},
    {t: 'So you ask the phone', d: 'Hold the screen anywhere, let go, and say where you want to go. There’s nothing to find and nothing to read.', set: {dim: true, raise: true}, from() { place(0, 7, 0); ready(55); }, go: () => speak('Take me to Reception'), until: quiet},
    {t: 'It walks you there', d: 'One direction at a time, counted in your own steps. If you face the wrong way, the phone buzzes until you’ve turned back.', set: {dim: true}, from() { place(0, 7, 0); ready(55, 61); }, go: () => followRoute(), until: there},
    {t: 'The same place, seen clearly', d: 'You came round a corner, past four doors and up to the right desk, without reading a single sign.', set: {view: 'follow', tilt: .62, far: 8}, from() { place(-5.7, 15.3, 0); ready(61); App.phase = 'there'; }, wait: 7}]},
  {name: 'From the gate to Reception', time: '1½ min', steps: [
    {t: 'Opening the app', d: 'No account, no login, no menu. It says hello and works out where you are. Here it reads the code by the gate.', set: {raise: true}, from() { place(6.3, -59.6, 4); App.reset(); }, go: () => App.open(), until: () => App.phase === 'idle' && quiet() && App.t - App.opened > 3},
    {t: 'Saying where to go', d: 'The app looks for the shortest open way on the campus map that an administrator has drawn.', set: {raise: true}, from() { place(6.3, -59.6, 4); ready(32); }, go: () => speak('Take me to Reception'), until: quiet},
    {t: 'Following the orb', d: 'On the phone, the orb leads about three metres ahead, with the wind blowing towards the goal. It’s for people who can see a little. Everything it shows is also spoken.', set: {far: 11}, from() { place(6.3, -59.1, 4); ready(32, 61); }, go: () => followRoute(), until: () => you.v > -24},
    {t: 'A code on the ground', d: 'With the camera on, you see what the phone sees. When it reads a code, the orb goes to that code. From then on the app knows exactly where you are.', set: {camera: true, raise: true, far: 7.5}, from() { place(-2.6, -13, 14); ready(36, 61); }, go: () => followRoute({37: .75, 54: .8}), until: () => you.v > 2.2},
    {t: 'Indoors, without GPS', d: 'Between two codes the app counts steps and follows the compass. On the map, the ring is where it believes you are and the arrow is where you really are.', set: {camera: true, far: 8.5}, from() { place(0, 1, 0); ready(54, 61); }, go: () => followRoute(), until: () => you.v > 9.4},
    {t: 'Round the corner', d: 'On the phone, the orb waits at the corner and leans the way you’ll turn. When you get there, it goes round first.', set: {far: 7.5}, from() { place(0, 8.4, 0); ready(55, 61); App.walked = 2.4; }, go: () => followRoute({60: .9}), until: () => you.x < -4.4},
    {t: 'Arriving', d: 'The code at the desk settles it: this is Reception, and not the door beside it.', set: {camera: true, far: 7}, from() { place(-4.2, 12, -90); ready(56, 61); App.walked = 4.2; }, go: () => followRoute({61: .8}), until: there}]},
  {name: 'Someone in the way', time: '25 s', steps: [
    {t: 'On the way to the Library', d: 'While you walk, the phone looks at what’s ahead, all on the phone itself. No picture leaves it.', set: {far: 7.5, camera: true}, from() { place(-3.6, 12, 90); ready(60, 59); App.walked = 2.1; props = [block()]; }, go() { you.path = [[.25, 12]]; }, until: () => you.x > .1},
    {t: 'Someone is standing there', d: 'Quick knocks in the hand, then a short warning with the side that’s free. The particles settle on the person, so you can see what is meant.', set: {far: 6, camera: true}, from() { place(.15, 12, 90); ready(56, 59); App.walked = .15; props = [block()]; }, go() { you.path = [[1.5, 12, .6]]; }, wait: 7},
    {t: 'Past them, and on', d: 'It’s an aid, not a guarantee. The app says so itself, and asks you to keep using your cane.', set: {far: 7, camera: true}, from() { place(1.5, 12, 90); ready(56, 59); App.walked = 1.5; props = [block()]; }, go() { you.path = [[2.3, 11.35], [4.2, 11.35], [5.4, 12], [7.7, 12]]; }, until: there}]},
  {name: 'A wrong turn', time: '35 s', steps: [
    {t: 'The way is left', d: 'You’re going to Reception. At the junction the app says to turn left.', set: {far: 8}, from() { place(0, 7, 0); ready(55, 61); App.walked = 1; }, go() { you.path = [[0, 11.7]]; }, until: () => !you.path && quiet()},
    {t: 'But you turn right', d: 'The orb moves to the edge of the screen you should turn to and changes colour. The phone buzzes, and after a moment the app says it too.', set: {far: 7.5}, from() { place(0, 11.7, 0); ready(56, 61); }, go() { you.path = [[1, 12], [4.3, 12, .75]]; }, until: () => !you.path && quiet()},
    {t: 'The next code puts it right', d: 'The code at the Library shows where you really are. The app works out a new way from there. You never have to go back to the start.', set: {far: 7.5}, from() { place(4.3, 12, 90); ready(56, 61); }, go() { you.path = [[6.4, 12, .8]]; }, until: () => !you.path && App.node === 59 && quiet()},
    {t: 'And on to Reception', d: 'Once you’ve turned round, the buzzing stops. That silence is how you know it’s right.', set: {far: 8.5}, from() { place(6.4, 12, 90); ready(59, 61); }, go: () => followRoute(), until: there}]},
  {name: 'A path closes', time: '40 s', steps: [
    {t: 'On the road to the building', d: 'You’ve just passed the inner gate, on the shortest way to the Administrative Building.', set: {far: 12}, from() { place(6.9, -49.6, 3); ready(33, 54); }, go() { you.path = [[7.2, -42.5]]; }, until: () => !you.path && quiet()},
    {t: 'An administrator closes the road', d: 'One click on the web page closes a path, perhaps for repairs. The app hears about it, warns you, and finds another way.', set: {view: 'follow', far: 12}, from() { place(7.2, -42.5, 3); ready(33, 54); App.walked = 7.4; }, go() { edgeOf(34, 35).closed = true; setFences(); App.mapChanged(); }, until: quiet},
    {t: 'Round by the west lawn', d: 'The new way is longer, but it’s open. Lifts and stairs work the same way: if one is closed, the app uses the other.', set: {view: 'above', far: 15}, from() { place(7.2, -42.5, 3); ready(33, 54); App.walked = 7.4; edgeOf(34, 35).closed = true; setFences(); App.join(33, 34, 7.4); App.caption = App.last = App.onward(); }, go: () => followRoute(), wait: 24}]},
];
const block = () => ({kind: 'person', id: 'way', x: 3.6, v: 12.1, h: PI / 2, gait: 0, go: 0, shirt: [.80, .45, .22]});
if (Own.on) TOURS.length = 0;
let tour = null, at_ = 0, since = 0, paused = false, ended = false;
function set({view: v, raise: up, dim, camera, far, tilt}) { setView(v); raise(up); setDim(dim); App.camera = camera && App.phase !== 'home'; want.far = far; want.tilt = tilt; orbit.yaw = 0; }
const want = {far: 11, tilt: null, camera: false};
/** [jump]: put everything where this step begins; otherwise it just goes on. */
function play(t, i, jump) {
  Sprint.reset(); title(false); tour = t; at_ = i; since = 0; ended = false; hold(false); pocket(false, false); const s = t.steps[i]; if (jump) { clear(); s.from(); Aura.path = null; } want.camera = false; set({...Q, ...s.set}); s.go?.(); $('keys').classList.add('gone'); free_(); $('sheet').hidden = true; lift(); story();
}
function next() { if (!tour) return; at_ + 1 < tour.steps.length ? play(tour, at_ + 1, !done()) : finish(); }
const done = () => { const s = tour.steps[at_]; return s.wait ? since > s.wait && quiet() : since > 1 && s.until(); };
function finish() { ended = true; story(); }
function hold(on) { paused = on; if (on) Voice.ctx?.suspend(); else Voice.ctx?.resume(); }
function roam() { const fromTitle = titled(); if (tour) { tour = null; clear(); setView('eyes'); setDim(false); } $('menu').classList.remove('show-controls'); title(false); hold(false); want.far = 9.5; want.tilt = null; story(); const allowSit = !startSpot || startSpot.id === 'gate' || startSpot.id === 'startup'; guard(() => Lore.enter(you, sitAt, allowSit)); if (fromTitle && !Desk.on) showSpotTag(); }
const el = (tag, text, on, more = {}) => { const b = document.createElement(tag); b.textContent = text; if (on) b.onclick = on; Object.assign(b, more); return b; };
function story() {
  document.body.classList.toggle('touring', !!tour); const c = $('story'), row = el('div', '', null, {id: 'steps'}), b = (icon, name, on) => row.append(el('button', '', on, {innerHTML: ICON[icon], ariaLabel: name, title: name})); c.replaceChildren(); if (!tour) return;
  const s = tour.steps[at_], n = TOURS[TOURS.indexOf(tour) + 1], d = el('div', '', null, {id: 'dots'}); tour.steps.forEach((q, i) => d.append(el('button', '', () => play(tour, i, true), {className: i <= at_ ? 'on' : '', ariaLabel: `Step ${i + 1}: ${q.t}`})));
  if (ended) { b('again', 'Watch again', () => play(tour, 0, true)); if (n) b('next', `Next: ${n.name}`, () => play(n, 0, true)); } else { b('back', 'Back', () => play(tour, max(0, at_ - 1), true)); b(paused ? 'go' : 'pause', paused ? 'Go on' : 'Pause', () => { hold(!paused); story(); }); b('next', 'Next', next); }
  b('x', 'End the tour and walk around', roam); c.append(d, el('h2', s.t), el('p', s.d), row);
}
for (const t of TOURS) { const b = el('button', t.name, () => { Pause.close(false); Voice.unlock(); Touch.full(); play(t, 0, true); }); b.append(el('small', t.time)); b.tour = t; $('tours').append(b); }
{ const b = el('button', 'Enter campus', () => { Pause.close(false); Voice.unlock(); Gyro.ask(); Touch.full(); setTimeout(() => Gyro.told_(hint), 11000); roam(); scrollTo(0, 0); hint(); grab(); }, {id: 'free'}); $('tours').prepend(b); }
{ const b = el('button', 'Controls', () => $('menu').classList.toggle('show-controls'), {id: 'title-ctl'}); $('tours').append(b); }
if (!Own.on) $('tours').append(el('a', 'Build your own campus', null, {href: 'editor.html'}));
if (Own.on && !Visit.on) $('tours').append(el('a', 'The usual campus, with tours', null, {href: 'index.html?campus=simulator'}));
// Whoever has got out through the gate once may come back as a visitor (visit.js)
if (Visit.on) $('tours').append(el('a', 'The usual day', null, {href: 'index.html'})); else if (Visit.earned) $('tours').append(el('a', 'Just visiting', null, {href: Visit.url}));
// What an ending has left behind stays until they start again
{
  let left = false; try { left = !!sessionStorage.getItem('sim_xhatsapp_v1') || ['pintu_taken', 'offered', 'sim_dev_v1'].some(k => localStorage.getItem(k)); left &&= JSON.parse(localStorage.getItem('sim_endings') || '[]').length > 0; } catch {}
  if (left && !Visit.on) $('tours').append(el('button', 'Start again', () => { Visit.fresh(); if (typeof Dev !== 'undefined') Dev.forget(); location.href = 'index.html'; }, {id: 'start-again'}));
}
for (const [k, n] of [['person', 'Person'], ['bag', 'Bag'], ['sign', 'Sign']]) $('put').append(el('button', n, () => put(k))); $('put').append(el('button', 'Clear', clear));
/** Somebody who jumps to another place is out of whatever went on: matches, talks, the seat, the computer, a story by the fire (the owner). Anything new that holds the player belongs in here. Before they are put down: some of these move them. */
function dropAll() {
  for (const f of [() => { for (const S of [Cricket, Badminton, Volleyball, Carrom]) if (S.play) S.endMatch('closed'); }, () => Eyes.on && Eyes.leave(), () => Pet.end(true), () => Desk.on && Desk.close(), () => { if (Seat.use.raised()) Seat.use.phone(false); Seat.rise(you, true); Seat.going = null; /* half up already: it would pull them back */ },
    () => { Tales.on = null; Tales.later = undefined; }, () => Reels.hush(), () => Wheel.close(), () => Folk.hush(), () => Voice.stop()]) guard(f);
}
// The pause menu (pause.js); on a screen without keys a button opens it.
$('pause-button').innerHTML = ICON.pause; $('pause-button').onclick = () => { $('pause-button').blur(); Pause.open(); };
Pause.init({you, dark, may: () => !titled() && !Haunt.frozen && !Home.on && !(typeof Endings !== 'undefined' && Endings.on && !Endings.freeWalk) && $('fail').hidden,
  stop() { if (typeof Desk !== 'undefined' && Desk.vidFs?.mode === 'phone') Desk.closeVideoFs(); free_(); if (!$('sheet').hidden) listen(false); if (big()) enlarge(false); held.clear(); Touch.drop(); fast = held2 = false; lift(); Voice.ctx?.suspend(); window.speechSynthesis?.pause(); },
  go(look) { if (!paused) { Voice.ctx?.resume(); window.speechSynthesis?.resume(); } if (look) { grab(); setTimeout(() => { if (!Pause.on && !caught() && $('sheet').hidden) grab(); }, 1400); } }, // right after Esc the browser won't hand the mouse over yet
  sound() { $('sound').click(); Voice.ctx?.suspend(); },
  /** The haunted hours: no jumping. */
  late: () => Led.on || Haunt.on || Haunt.k > .02 || !!Haunt.frozen || !!Den.locked || !tour && Sky.shown() >= Haunt.START && Sky.shown() < Haunt.END,
  jump(x, v, y, f, h) { if (this.late()) return; if (tour) roam(); Pause.close(); dropAll(); Sprint.reset(); Object.assign(you, {y, f, fall: 0}); vel.x = vel.v = mouse.x = mouse.y = eyeTilt = 0; place(x, v, h / RAD); App.put(); },
  plan: (g, X, Y, s, f, c) => Own.on ? Own.chart(g, X, Y, s, {f}, c) : plain(g, X, Y, s, c)});
let hinted = 0, said_ = ''; /** Only for what the browser itself is in the way of (gyro, sound, an unknown controller). Never for how to play. */ function hint(text = '', s = 9) { if (!text) { $('keys').classList.add('gone'); return; } said_ = text; $('keys').textContent = Pad.say(text); $('keys').classList.remove('gone'); clearTimeout(hinted); hinted = setTimeout(() => $('keys').classList.add('gone'), s * 1000); }
if (typeof Badminton !== 'undefined') Badminton.hint = hint;

// ---- Hands on ----
function setView(v) { view = v; document.body.dataset.view = v; if (v !== 'eyes') free_(); for (const b of document.querySelectorAll('button[data-view]')) b.setAttribute('aria-pressed', b.dataset.view === v); eyeTilt = 0; }
function title(on) { document.body.classList.toggle('title', on); }
function setDim(on) { document.body.classList.toggle('dim', on); $('dim').setAttribute('aria-pressed', on); }
for (const b of document.querySelectorAll('button[data-view]')) b.onclick = () => setView(b.dataset.view);
const hours = () => { for (const b of document.querySelectorAll('button[data-time]')) b.setAttribute('aria-pressed', b.dataset.time === Sky.pick); if (!Trap.on && !Trap.plugged) document.body.classList.toggle('low', isMidnightStart()); }; hours(); for (const b of document.querySelectorAll('button[data-time]')) b.onclick = () => { Sky.choose(b.dataset.time); hours(); if (titled() && Own.on) pickStartSpot(isMidnightStart()); };
const skies = () => { for (const b of document.querySelectorAll('button[data-weather]')) b.setAttribute('aria-pressed', b.dataset.weather === Weather.pick); }; skies(); for (const b of document.querySelectorAll('button[data-weather]')) b.onclick = () => { Weather.choose(b.dataset.weather); skies(); };
$('dim').onclick = () => setDim(!document.body.classList.contains('dim'));
$('sound').onclick = () => { Voice.unlock(); Voice.on = !Voice.on; Voice.mute(); if (!Voice.on) { Voice.hush(); Choir.hush(); Murmur.stop(); } $('sound').setAttribute('aria-pressed', Voice.on); };
$('open').onclick = () => { if (!phoneInHand()) return; Voice.unlock(); if (tour || document.body.classList.contains('title')) roam(); if (Desk.on) return; /* this visit begins at their desk */ Desk.leave(); App.open(); if (raised()) setTimeout(() => PhoneNav.ensure(), 30); };
$('camera').onclick = () => { if (!phoneInHand()) return; App.camera = !App.camera; }; $('detect').onclick = () => { if (!phoneInHand()) return; App.detect = !App.detect; Voice.say(App.detect ? L.detOn : L.detOff); };
function speak(text) { if (!phoneInHand()) return; App.listening = false; Voice.beep([[720, .08], [960, .1]]); App.hear(text); }
function listen(on) { if (on && !phoneInHand()) on = false; $('sheet').hidden = !on; lift(); App.listening = on; if (!on) { Ear.stop(); return; } Ear.start(); Voice.stop(); Voice.beep([[720, .08], [960, .1]]); const go = App.phase === 'go', hush = App.quietly ? 'Talk to me again' : 'Be quiet', list = App.sos ? ['Cancel'] : Own.on ? (go ? ['Which way?', 'What’s in front of me?', 'Where am I?', 'Read this to me', 'I’d rather take the stairs', 'Use the lift', hush, 'Stop everything', 'I need help'] : [...[...PLACES].filter(n => n !== App.node).slice(0, 9).map(n => `Take me to ${NODES[n].name}`), ...(typeof Dev !== 'undefined' && Dev.paths.length ? ['Take me home'] : []), 'Where am I?', 'Read this to me', hush, 'Stop everything']) : go ? ['Which way?', 'What’s in front of me?', 'Where am I?', 'Take me to the toilet', hush, 'Stop everything', 'I need help'] : ['Take me to Reception', 'Take me to the Library', 'Take me to the Startup Incubation Centre', 'Where’s the toilet?', 'Take me to the Academic Building', 'Where am I?', 'Tell me a joke', hush, 'Stop everything']; $('phrases').replaceChildren(...list.map(t => el('button', t, () => { listen(false); if (tour) roam(); if (again) grab(); speak(t.replace('’', "'")); }))); }
/** [asked]: with the key or the button for it. Only then does it come up in place of another app, and only while the phone isn't before their eyes. */
function talk(asked = false) { if (Desk.on || Visit.on) return; Voice.unlock(); if (Desk.app && !Led.on) { if (!asked || raised() || !phoneInHand()) return; Desk.leave(); } if (pintuNoPhone()) { if (!$('sheet').hidden) listen(false); noPhoneHint(); return; } if (Sprint.dropped.phone) { if (!$('sheet').hidden) listen(false); return; } if (away) { if (!$('sheet').hidden) listen(false); return; } if (Glass.dead || Bag.held || coffeeToolHeld()) { if (!$('sheet').hidden) listen(false); return; } if (App.phase === 'home') { roam(); if (!Desk.on) App.open(); return; } const on = $('sheet').hidden; if (on) { again = caught(); free_(); } listen(on); if (on && Pad.on) $('phrases').firstElementChild?.focus(); else if (on && !Touch.on) $('type').focus(); }
// The mouse looks around once they've clicked, as in any first-person game; Esc lets go of it.
// Where the browser won't hand the mouse over, moving it looks around all the same, and near the edge it keeps turning.
let again = false, given = false, soft = false, edge = 0, px_ = null, let_ = false;
const locked = () => document.pointerLockElement === stage, caught = () => soft || locked(), shownCaught = () => document.body.classList.toggle('caught', caught());
function free_() { soft = false; edge = 0; if (locked()) let_ = true, document.exitPointerLock(); shownCaught(); }
function grab() {
  if (Desk.on) return; // before their computer the mouse is a mouse
  if (Pad.on || tour || !asEyes() || caught() || !matchMedia('(pointer:fine)').matches) return; const no = () => { if (locked() || tour || Desk.on || Pause.on || raised() && !Bag.held || !asEyes()) return; /* right after Esc the browser keeps the mouse for a second: it looks around all the same, and the next key or click hands it over */ soft = true; px_ = null; shownCaught(); };
  try { const q = stage.requestPointerLock(); q?.catch ? q.catch(no) : setTimeout(() => { if (!locked()) no(); }, 300); } catch { no(); }
}
const relock = () => { if (!soft || !given || locked() || Desk.on || Pause.on || Pad.on) return; try { stage.requestPointerLock()?.catch?.(() => {}); } catch {} }; document.addEventListener('mousedown', relock, true);
/** Esc first closes what's open, then puts back what they hold; only with nothing left it's the pause menu. True: something was. */
function escaped() {
  if (tour || titled() || Haunt.frozen || Desk.on || typeof Endings !== 'undefined' && Endings.on && !Endings.freeWalk) return false;
  if (Bag.on) { Bag.close(false); return true; }
  if (Lore.reading) { Lore.stepNote(); return true; }
  if (typeof Pet !== 'undefined' && Pet.on) { Pet.end(); return true; }
  if (Folk.with) { Folk.leave(); return true; }
  if (!Haunt.on && Folk.now?.who && !$('lines').hidden) { Folk.hushed(); return true; }
  if (Wheel.on) { Wheel.close(); return true; }
  if (Inspect.on) { Inspect.end(); if (kept) raise(false); return true; }
  if (!$('sheet').hidden) { listen(false); return true; }
  if (big()) { enlarge(false); return true; }
  if (kept && !Touch.on) { raise(false); return true; }
  if (Bag.held && !activeSport()) { Bag.equipPhone(); return true; }
  return false;
}
document.addEventListener('pointerlockchange', () => { if (locked()) { given = true; soft = false; if (Desk.on) { free_(); return; } } else { if (!let_) { if (document.hasFocus() && escaped()) { soft = true; px_ = null; edge = 0; } else Pause.open(); } let_ = false; } shownCaught(); }); // Esc never arrives as a key while the browser holds the mouse
document.addEventListener('mousemove', e => {
  if (Home.shut && !Dream.on || (typeof Endings !== 'undefined' && Endings.on && !Endings.freeWalk)) return;
  if (Bag.on && !paused) { Bag.pointerMove(e.movementX || 0, e.movementY || 0, locked(), e.clientX, e.clientY); return; }
  if (Wheel.on && !paused && !raised()) { if (locked()) { if (abs(e.movementX) < 400) Wheel.move(e.movementX * .0021, e.movementY * .0018); } else if (caught()) { if (px_) Wheel.move((e.clientX - px_[0]) * .0034, (e.clientY - px_[1]) * .0024); px_ = [e.clientX, e.clientY]; edge = 0; } else Wheel.over(e.clientX, e.clientY); return; }
  if (!caught() || paused) return; if (locked()) { if (abs(e.movementX) < 400) { mouse.x += e.movementX * .0021; mouse.y += e.movementY * .0018; } return; }
  const on = e.target === stage || $('phone').contains(e.target) || $('held-right')?.contains(e.target); if (px_ && on) { mouse.x += (e.clientX - px_[0]) * .0034; mouse.y += (e.clientY - px_[1]) * .0024; } px_ = on ? [e.clientX, e.clientY] : null;
  const w = innerWidth * .12, x = e.clientX; edge = !on || given ? 0 : x < w ? x / w - 1 : x > innerWidth - w ? 1 - (innerWidth - x) / w : 0;
});
document.documentElement.addEventListener('mouseleave', () => { edge = 0; px_ = null; });
Ear.init({heard(t) { listen(false); if (tour) roam(); if (again) grab(); speak(t); }});
$('say').onsubmit = e => { e.preventDefault(); const t = $('type').value.trim(); if (!t) return; $('type').value = ''; $('type').blur(); listen(false); if (tour) roam(); if (again) grab(); speak(t); };
let taps = 0, tapWait = 0; function tap() { if (Desk.on || !phoneInHand()) return; if (App.phase === 'home') { talk(); return; } if (!$('sheet').hidden) { listen(false); return; } taps++; clearTimeout(tapWait); tapWait = setTimeout(() => { taps > 1 ? App.tapTwice() : App.tap(); taps = 0; }, 280); }
{ // The screen: tap, tap twice, hold
  let down = 0, timer = 0; glass.onpointerdown = e => { if (App.phase === 'home' || e.button || Sprint.dropped.phone || Bag.held || coffeeToolHeld()) return; Voice.unlock(); down = performance.now(); glass.setPointerCapture(e.pointerId); timer = setTimeout(() => { down = 0; talk(); }, 550); };
  glass.onpointerup = () => { clearTimeout(timer); if (!down) return; down = 0; if (!raised()) { raise(true); return; } tap(); }; glass.onpointercancel = () => { clearTimeout(timer); down = 0; };
  let h = 0; const s = $('sos'); s.onpointerdown = () => { if (!phoneInHand()) return; Voice.unlock(); s.classList.add('held'); h = setTimeout(() => { h = 0; s.classList.remove('held'); if (App.sos) App.hear('cancel'); else App.callStaff(); }, 2000); }; const up = () => { s.classList.remove('held'); if (h) { clearTimeout(h); h = 0; Voice.say(L.helpTap); } }; s.onpointerup = up; s.onpointerleave = () => { if (h) up(); };
}
{ // The stage: drag to look, wheel to come closer, click to go there
  let from = null, press = 0, rcFree = false, rcLower = false; const TURN_ = .0032;
  // Right button: the phone or held item up in front of the eyes (unlocks mouse on phone so apps are clickable).
  document.addEventListener('mousedown', e => { if (Dream.on) { if (!e.button && caught() && !Pause.on) Dream.act(); return; } if (Home.shut || (typeof Endings !== 'undefined' && Endings.on && !Endings.freeWalk) || Pause.on || Desk.on || draggedOut()) return; if (Bag.on) { if (Bag.view === 'wheel' && locked() && !e.button) { e.preventDefault(); Bag.commit(); } return; } const sport = activeSport(); if (sport && !Folk.with && !titled() && (e.button === 3 || e.button === 4)) { e.preventDefault(); sport.onDive(you, e.button === 3 ? -1 : 1, 0); return; } if (e.button === 1 && !titled() && !tour && !Haunt.frozen && !Trap.hide) { e.preventDefault(); Cane.pulse(); Cane.setHold(true); return; } if (Inspect.on) { if (e.button === 2) Inspect.end(); else if (!e.button && caught()) Inspect.push(); return; } if (sport && caught() && !Folk.with && !titled()) { if (e.button === 0) { /* what people press first does the main thing, like Space (the big shot is on F) */ clicked = true; sport.onSpaceDown(you, fast, k_('d', 'arrowright') - k_('a', 'arrowleft'), k_('w', 'arrowup') - k_('s', 'arrowdown')); return; } if (e.button === 2) { sport.onTrick(you); return; } } if (e.button === 2 && !titled() && (!!Bag.held || (!away && !Sprint.dropped.phone && !coffeeToolHeld()))) { if (Trap.hide && Bag.held && !Sprint.dropped.phone) Bag.equipPhone(); if (!Bag.held && !Sprint.dropped.phone && !pintuNoPhone()) document.body.classList.remove('holstered'); rcLower = !Bag.held && kept; held2 = true; lift(); for (const k of ['arrowup', 'arrowdown', 'arrowleft', 'arrowright']) held.delete(k); if (!Bag.held && !rcLower) { if (locked()) { rcFree = true; free_(); } if (typeof ArtUI !== 'undefined') ArtUI.usedPhone(); setTimeout(() => raised() && !Bag.held && PhoneNav.ensure(), 30); } } else if (e.button === 0 && Wheel.on && caught() && !raised()) Wheel.pick(); else if (e.button === 0 && caught() && !raised() && liftOffer()) { liftOffer().do(); return; } else if (e.button === 0 && Bag.held === 'coffee' && caught() && !raised() && !Folk.with && !titled() && !tour && typeof Coffee !== 'undefined') { e.preventDefault(); if (typeof ArtUI !== 'undefined') ArtUI.usedCup('throw'); Coffee.throwCup(you); return; } else if (e.button === 0 && phoneInHand() && caught() && (locked() || e.target === stage)) press = setTimeout(() => { press = 0; talk(); }, 450); });
  document.addEventListener('mouseup', e => { if (clicked && !e.button) { clicked = false; activeSport()?.onSpaceUp(you); return; } if (activeSport() && (e.button === 3 || e.button === 4)) { e.preventDefault(); return; } if (e.button === 1) { Cane.setHold(false); return; } if (e.button === 2) { if (rcLower && !Bag.held) { rcLower = false; rcFree = false; held2 = false; raise(false); grab(); } else { const relock = rcFree && !kept && !Bag.held; rcLower = false; rcFree = false; held2 = false; lift(); if (!raised()) PhoneNav.clear(); if (relock) grab(); } } else if (e.button === 0 && press) { clearTimeout(press); press = 0; tap(); } });
  document.addEventListener('contextmenu', e => { if (!titled() && e.target.tagName !== 'INPUT') e.preventDefault(); });
  stage.onpointerdown = e => { if (Home.shut && !Dream.on || (typeof Endings !== 'undefined' && Endings.on && !Endings.freeWalk)) return; if (Pause.on) { Pause.close(); return; } if (Wheel.on && e.pointerType !== 'mouse') { e.preventDefault(); Wheel.touchStart(e); return; } if (caught()) return; from = {x: e.clientX, y: e.clientY, px: e.clientX, py: e.clientY, yaw: orbit.yaw, tilt: orbit.tilt, far: 0, id: e.pointerId, t: e.pointerType !== 'mouse'}; stage.setPointerCapture(e.pointerId); };
  stage.onpointermove = e => { if (!from || from.id !== e.pointerId || caught()) return; const dx = e.clientX - from.x, dy = e.clientY - from.y; from.far = max(from.far, hypot(dx, dy)); if (from.far < 6) return; if (view === 'eyes') { if (Bag.is3d?.() && raised()) { mouse.x += (e.clientX - from.px) * .0055; mouse.y -= (e.clientY - from.py) * .0055; } else { const by = from.t ? -.0056 : TURN_; /* a thumb pushes the view, a mouse pulls the picture */ if (!tour) mouse.x -= (e.clientX - from.px) * by; mouse.y -= (e.clientY - from.py) * by; } from.px = e.clientX; from.py = e.clientY; } else { orbit.yaw = from.yaw - dx * .006; orbit.tilt = want.tilt = cl(from.tilt + dy * .005, .22, 1.45); } };
  stage.onpointerup = e => { const f = from; from = null; if (!f || f.far >= 6 || !stageCam || tour || e.button) return; if (asEyes()) { if (Inspect.on) Inspect.end(); else if (Touch.on && kept) raise(false); else if (e.pointerType === 'mouse') grab(); return; } const r = stage.getBoundingClientRect(), p = Renderer.ground(stageCam, (e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); if (p && hypot(p[0] - you.x, p[1] - you.v) < 60) goHere(...p); };
  stage.onwheel = e => {
    if (Home.on || (typeof Endings !== 'undefined' && Endings.on && !Endings.freeWalk)) return;
    if (Inspect.on) { e.preventDefault(); Inspect.wheel(e.deltaY); return; }
    e.preventDefault();
    const apps = $('apps');
    if (raised() && !away && apps && !apps.hidden) {
      const s = Pad.scroller(document.activeElement, apps);
      if (s) { s.scrollTop += e.deltaY * (e.deltaMode === 1 ? 24 : e.deltaMode === 2 ? s.clientHeight : 1); return; }
    }
    want.far = cl(want.far * exp(e.deltaY * .001), 3.5, 32);
  };
}
const KEYS = new Set(['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright']);
onkeydown = e => {
  if (typeof Intro !== 'undefined' && Intro.on) return;
  if (typeof Desk !== 'undefined' && Desk.vidFs) {
    const vk = e.key.toLowerCase();
    if (vk === 'escape' || vk === 'backspace' || (vk === 'f' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey)) { e.preventDefault(); Desk.closeVideoFs(); return; }
    if (vk === ' ' && !e.repeat) { e.preventDefault(); Desk.toggleVideoPlay(); return; }
  }
  if (Desk.on) { Desk.key(e); return; } if (Pause.on) { Pause.key(e); return; }
  if (Bag.on) { Bag.key(e); return; }
  if (Home.on) { fast = e.shiftKey; Home.key(e); return; }
  if (typeof Endings !== 'undefined' && Endings.on && !Endings.freeWalk) { Endings.key(e); return; }
  if (draggedOut()) { if (e.key.toLowerCase() !== 'escape') e.preventDefault(); return; }
  const k = e.key.toLowerCase(); fast = e.shiftKey; if (k !== 'escape') relock();
  if (k === 'tab' && !titled() && !tour && !Haunt.frozen && $('fail').hidden) { e.preventDefault(); if (!e.repeat) Bag.tabDown(); return; }
  if (e.target.tagName === 'INPUT') {
    if (raised() && $('phone').contains(e.target)) {
      if (k === 'arrowup' || k === 'arrowdown' || (k === 'arrowleft' || k === 'arrowright') && !e.target.value) {
        const el_ = e.target; e.preventDefault(); el_.blur(); PhoneNav.move(k.slice(5), el_); return;
      }
      if (k === 'escape') { e.target.blur(); PhoneNav.ensure(); return; }
    } else if (k === 'escape') listen(false);
    return;
  }
  if (typeof Endings !== 'undefined' && Endings.sleep?.stage === 'drowsy' && (KEYS.has(k) || k === 'f' || k === ' ' || k === 'enter')) Endings.cancelSleep();
  if (Lore.reading && (k === ' ' || k === 'enter' || k === 'escape')) { e.preventDefault(); if (!e.repeat) Lore.stepNote(); return; }
  if (Haunt.frozen) { if (k === ' ' || k === 'enter') { e.preventDefault(); if (!e.repeat && Dawn.on) Dawn.pull(); } return; }
  if ((k === ' ' || k === 'enter') && Sprint.down > 0) { e.preventDefault(); if (!e.repeat) Sprint.push(); return; }
  if ((k === ' ' || k === 'enter') && Sprint.offer(you)) { e.preventDefault(); document.activeElement?.blur?.(); if (!e.repeat) Sprint.offer(you).do(); return; }
  if (Inspect.on && !e.ctrlKey && !e.metaKey && !e.altKey && Inspect.key(e)) return;
  if (Bag.held && raised() && !Bag.on && $('sheet').hidden) {
    if (k === 'arrowup' || k === 'arrowdown' || k === 'arrowleft' || k === 'arrowright') { e.preventDefault(); Bag.nudge(k.slice(5)); return; }
    if ((k === ' ' || k === 'escape') && Bag.isReading()) { e.preventDefault(); if (!e.repeat) raise(false); return; }
  }
  if (!Bag.held && raised() && !Inspect.on && $('sheet').hidden && !Lore.reading) {
    if (k === 'arrowup' || k === 'arrowdown' || k === 'arrowleft' || k === 'arrowright') { e.preventDefault(); if (!Reels.key(k)) PhoneNav.move(k.slice(5)); return; }
    if (k === 'enter') { e.preventDefault(); if (!e.repeat) PhoneNav.press(); return; }
    if (k === 'backspace') { e.preventDefault(); if (!e.repeat) PhoneNav.back(); return; }
  }
  if (k === 'i' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) { if (!Bag.held) { Inspect.begin(); if (Inspect.on && typeof ArtUI !== 'undefined') ArtUI.usedFlip(); } return; }
  if (Folk.with && Folk.key(k)) { e.preventDefault(); return; }
  if (Wheel.on && !Folk.with && (k === 'escape' ? (Wheel.close(), true) : Wheel.key(k))) { e.preventDefault(); return; }
  { const sport = activeSport(); if (sport && !titled() && !tour && !Haunt.frozen) {
    if (k === ' ') {
      e.preventDefault();
      if (!e.repeat) {
        const side = (held.has('d') || held.has('arrowright') ? 1 : 0) - (held.has('a') || held.has('arrowleft') ? 1 : 0);
        const fwd = (held.has('w') || held.has('arrowup') ? 1 : 0) - (held.has('s') || held.has('arrowdown') ? 1 : 0);
        sport.onSpaceDown(you, fast, side, fwd);
      }
      return;
    }
    if (k === 'f') { e.preventDefault(); if (!e.repeat) sport.onSmashPress(you); return; }
    if (k === 'v') { e.preventDefault(); if (!e.repeat) sport.onTrick(you); return; }
    if (k === 'e') { e.preventDefault(); if (!e.repeat) sport.onFocus(you); return; }
    if (k === 'b' || k === 'escape') { e.preventDefault(); sport.handOver(you, null); return; }
    if (k === 'r') { e.preventDefault(); return; }
  } }
  if (k === 'h' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) { if (!tour && !titled()) { if (pintuNoPhone()) { noPhoneHint(); return; } if (Bag.held && !Sprint.dropped.phone) Bag.equipPhone(); homeScreen(); } return; }
  if (k === 'b' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) { if (!tour && !titled()) Bag.stow(); return; }
  if (k === 'v' && !e.ctrlKey && !e.metaKey && !e.altKey) { if (!e.repeat && !tour && !titled()) { Cane.pulse(); Cane.setHold(true); } return; }
  if ((k === ' ' || k === 'enter') && typeof Endings !== 'undefined' && Endings.on && Endings.freeWalk && Endings.offer(you)) { e.preventDefault(); document.activeElement?.blur?.(); if (!e.repeat) Endings.offer(you).do(); return; }
  if ((k === ' ' || k === 'enter') && liftOffer()) { e.preventDefault(); document.activeElement?.blur?.(); if (!e.repeat) liftOffer().do(); return; }
  if ((k === ' ' || k === 'enter') && !Haunt.on && Folk.offer(you)) { e.preventDefault(); document.activeElement?.blur?.(); if (!e.repeat) Folk.offer(you).do(); }
  else if ((k === ' ' || k === 'enter') && (Den.locked || Trap.on)) { e.preventDefault(); document.activeElement?.blur?.(); if (!e.repeat) { Den.locked ? Den.hit() : Trap.act(); } }
  else if (k === ' ' && !e.repeat && Bag.held === 'coffee' && (Bag.coffeeMeta?.fill ?? 0) <= .05 && typeof Coffee !== 'undefined' && !raised() && !Desk.on && !Folk.with && !activeSport() && !titled() && !tour) { e.preventDefault(); if (typeof ArtUI !== 'undefined') ArtUI.usedCup('throw'); Coffee.throwCup(you); return; }
  else if (k === 'r' && !e.ctrlKey && !e.metaKey && !e.altKey) { if (!e.repeat && !tour && !titled()) back.held = true; }
  else if (k === 'f' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && typeof Desk !== 'undefined' && Desk.vid?.c?.isConnected && !Desk.on && !$('apps').hidden && !away && !Bag.held && (raised() || !Haunt.on)) { e.preventDefault(); Desk.toggleVideoFs(); return; }
  else if (k === 'f' && (Haunt.on || Sky.dark && Bag.held !== 'coffee')) { if (!e.repeat) Trap.light(); }
  else if (k === 'f' && !Haunt.on && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && Bag.held === 'coffee' && (Bag.coffeeMeta?.fill ?? 0) > .05 && typeof Coffee !== 'undefined' && !raised() && !Desk.on && !Folk.with) { e.preventDefault(); if (typeof ArtUI !== 'undefined') ArtUI.usedCup('sip'); Coffee.sip(you); return; }
  else if (KEYS.has(k) && !e.ctrlKey && !e.metaKey) { e.preventDefault(); if (tour || titled()) roam(); held.add(k); }
  else if (Own.on && /^[0-9]$/.test(k)) Own.place?.send(+k);
  else if (k === 'pagedown') { e.preventDefault(); if (tour) next(); else if (TOURS.length) play(TOURS[0], 0, true); }
  else if (k === 'pageup' && tour) { e.preventDefault(); play(tour, max(0, at_ - 1), true); }
  else if (k === 'c' && (App.phase !== 'home' || Bag.held)) { if (pintuNoPhone()) { noPhoneHint(); return; } if (Sprint.dropped.phone || coffeeToolHeld()) return; if (Bag.held) Bag.equipPhone(); if (!away && !Glass.dead && App.phase !== 'home') App.camera = !App.camera; }
  else if (k === 'e' && !e.repeat) { if (away && !Bag.held && !Trap.hide && !pintuNoPhone() && !coffeeToolHeld()) pocket(false, false, true); if (Trap.hide && Bag.held && !Sprint.dropped.phone) Bag.equipPhone(); const was = kept; raise(!was); if (!Bag.held && phoneInHand()) { if (!was) { free_(); if (typeof ArtUI !== 'undefined') ArtUI.usedPhone(); } else grab(); } }
  else if (k === 'p' && !e.repeat && !e.ctrlKey && !e.metaKey) { if (!tour && !titled()) { if (pintuNoPhone()) { noPhoneHint(); return; } if (Bag.held) Bag.equipPhone(); else pocket(!away); } }
  else if (k === 'q' && !e.repeat && !e.ctrlKey && !e.metaKey) { if (!tour && !titled()) { if (pintuNoPhone()) { noPhoneHint(); return; } if (!away && !Sprint.dropped.phone && !Glass.dead) hushApp(); } }
  else if (k === 'm' && !e.ctrlKey && !e.metaKey) { e.preventDefault(); if (!e.repeat) { if (tour) enlarge(!big()); else Pause.open('map'); } }
  else if (k === 't') { e.preventDefault(); if (pintuNoPhone()) { noPhoneHint(); return; } if (Bag.held && !Sprint.dropped.phone && !coffeeToolHeld()) Bag.equipPhone(); talk(true); }
  else if (k === 'escape') { if (escaped()) grab(); else Pause.open(); }
};
onkeyup = e => { const k = e.key.toLowerCase(); if (k === 'tab') Bag.tabUp(); if (k === 'r') back.held = false; if (k === 'v') Cane.setHold(false); if (k === ' ' && activeSport()) activeSport().onSpaceUp(you); if (e.key === ' ' || e.key === 'Enter') Trap.let(); fast = e.shiftKey; held.delete(k); }; onblur = () => { if (Bag.on) Bag.close(false); if (typeof Badminton !== 'undefined') Badminton.cancelCharge?.(); if (typeof Volleyball !== 'undefined') Volleyball.cancelCharge?.(); if (typeof Carrom !== 'undefined') Carrom.cancelCharge(); if (typeof Cricket !== 'undefined') Cricket.cancelCharge(); clicked = false; back.held = false; Cane.setHold(false); Trap.let(); held.clear(); fast = held2 = false; lift(); };
App.sees = (x, v, still) => { if (tour || !asWindow() || !phoneCam?.win) return true; const p = Renderer.project(phoneCam.win, x, 0, v); return p[2] > .2 && abs(p[0]) < (still ? 1.25 : 1) && abs(p[1]) < (still ? 1.05 : .9); }; // [still]: it's there already, so not to and fro at the edge
Gyro.init(() => Touch.on && asEyes() && !tour && !paused && !Pause.on && !big()); Inspect.init({can: still => asEyes() && !tour && !Haunt.frozen && !Den.locked && !Trap.hide && !Trap.book && !Wash.on && !Sprint.dropped.phone && !pintuNoPhone() && !Bag.held && !coffeeToolHeld() && !document.body.matches('.washing, .leaving, .nophone') && $('sheet').hidden && !big() && (still || !Pause.on), out: () => { document.body.classList.remove('holstered'); if (away) pocket(false, false, true); }, lift() { if (Inspect.on) { held.clear(); $('keys').classList.add('gone'); } lift(); }, away: () => away, pocket: () => pocket(!away), sound() { $('sound').click(); }, charger: () => Trap.plugged});
/** The phone's own home screen, up before their eyes (arrows + Enter to use, keeps look-around intact); once more, and it's gone again. */
function homeScreen() { if (pintuNoPhone()) { noPhoneHint(); return; } if (Home.on || (typeof Endings !== 'undefined' && Endings.on) || Haunt.frozen || Den.locked || Glass.dead || Desk.on || Sprint.dropped.phone || coffeeToolHeld()) return; document.body.classList.remove('holstered'); if (away) pocket(false, false); if (kept && App.phase === 'home') { Desk.leave(); raise(false); grab(); return; } if (App.phase !== 'home') App.reset(); raise(true); free_(); if (typeof ArtUI !== 'undefined') ArtUI.usedPhone(); for (const k of ['arrowup', 'arrowdown', 'arrowleft', 'arrowright']) held.delete(k); $('keys').classList.add('gone'); }
function sitAt(x, v, h) { place(x, v, h / RAD); you.y = Own.place.ground(x, v, Own.ys[0] + .6); you.f = 0; eyeTilt = 0; }
Folk.put = sitAt; Seat.init({raised, sport: () => !!activeSport(), wide: () => $('phone').getBoundingClientRect().width, level: k => { eyeTilt += (0 - eyeTilt) * k * .2; }, still: () => { held.clear(); vel.x = vel.v = 0; you.path = null; you.turnTo = undefined; }, phone: on => { if (on) { if (Bag.held || pintuNoPhone() || Sprint.dropped.phone || Glass.dead || coffeeToolHeld()) return false; document.body.classList.remove('holstered'); if (away) pocket(false, false); raise(true); free_(); held.clear(); $('keys').classList.add('gone'); return true; } if (kept && !Bag.held) raise(false); grab(); return true; }}); Desk.init({free: () => { free_(); held.clear(); vel.x = vel.v = 0; }, back: () => grab(), hint, raise}); if (typeof Coffee !== 'undefined') Coffee.init({free: () => { free_(); held.clear(); vel.x = vel.v = 0; }, back: () => grab(), hint}); Bag.init({free: () => { free_(); held.clear(); vel.x = vel.v = 0; }, back: () => grab(), hint, raise, pocket: (on, quiet = false) => pocket(on, !on, quiet), unpocket: () => { if (away) pocket(false, false); }, isAway: () => away}); Home.init({still: () => { if (!$('sheet').hidden) listen(false); if (big()) enlarge(false); held.clear(); Touch.drop(); fast = held2 = false; lift(); vel.x = vel.v = mouse.x = mouse.y = 0; you.path = null; you.turnTo = undefined; you.go = 0; Murmur.stop?.(); Choir.hush?.(); Voice.hush?.(); Voice.stop?.(); if (air) air.g.gain.value = 0; if (drops) for (const d of drops) d.g.gain.value = 0; window.speechSynthesis?.cancel?.(); for (const id of ['spot', 'goal', 'item-tip', 'smash', 'lamp', 'walkbar']) { const e = $(id); if (e) e.hidden = true; } }, back: () => grab(), hours}); Dream.init({scene: () => R, noise, end: () => location.reload(), rumble() { for (const g of navigator.getGamepads?.() || []) g?.vibrationActuator?.playEffect?.('dual-rumble', {duration: 260, strongMagnitude: 1, weakMagnitude: .6})?.catch?.(() => {}); },
  /** What keys, thumb, controller, mouse and a turned phone ask for since the last time. */
  steer(dt) { const k = (...n) => n.some(q => held.has(q)) ? 1 : 0, by = Gyro.take(dt), o = {f: cl(k('w', 'arrowup') - k('s', 'arrowdown') + Touch.y + Pad.y, -1, 1), r: cl(k('d', 'arrowright') - k('a', 'arrowleft') + Touch.x + Pad.x, -1, 1), x: mouse.x + by.x + (soft ? edge * 2.3 * dt : 0), y: mouse.y + by.y, fast: fast || Touch.fast || Pad.fast}; mouse.x = mouse.y = 0; return o; }, hold(k) { if (KEYS.has(k)) held.add(k); else if (k === 'q') hushApp(); }});
if (typeof Endings !== 'undefined') Endings.init({free: () => { free_(); if (!$('sheet').hidden) listen(false); if (big()) enlarge(false); held.clear(); Touch.drop(); fast = held2 = false; lift(); vel.x = vel.v = mouse.x = mouse.y = 0; you.path = null; you.turnTo = undefined; you.go = 0; }, back: () => grab(), hours, startAgain, sitAt, syncGear, lowerPhone: () => { kept = held2 = false; lift(); PhoneNav.clear(); }, hideGear: () => { you.cane = false; if (typeof Bag !== 'undefined' && Bag.unequipAll) Bag.unequipAll({quiet: true}); else pocket(true, false, true); }}); { // Phone touch gestures: bottom swipe-up (or tap #nav-pill) -> Home / lower phone; left-edge swipe-right -> Back
  const scr = $('screen'), pill = $('nav-pill');
  let gest = null;
  const goHome = fromSwipe => {
    if (tour || titled() || Inspect.on) return;
    if (typeof Desk !== 'undefined' && Desk.vidFs) { Desk.closeVideoFs(); return; }
    if (Desk.app) { Desk.leave(); return; }
    if (App.phase !== 'home') { App.reset(); raise(true); }
    else if (fromSwipe) raise(false);
  };
  const resetPill = () => { if (pill) pill.style.transform = ''; };
  const startGest = (e, onPill) => {
    if (!raised() || Inspect.on || tour || titled() || e.button) return;
    const r = scr.getBoundingClientRect(), lx = e.clientX - r.left, ly = r.bottom - e.clientY;
    const edgeBack = lx >= 0 && lx <= max(28, r.width * .10);
    const botHome = onPill || (ly >= 0 && ly <= max(34, r.height * .06));
    if (!edgeBack && !botHome) return;
    gest = {id: e.pointerId, x: e.clientX, y: e.clientY, mode: botHome ? 'home' : 'back', onPill, done: false};
    if (onPill) { e.stopPropagation(); e.preventDefault(); try { pill.setPointerCapture(e.pointerId); } catch {} }
  };
  pill.onpointerdown = e => startGest(e, true);
  scr.addEventListener('pointerdown', e => startGest(e, false), true);
  addEventListener('pointermove', e => {
    if (!gest || gest.id !== e.pointerId || gest.done) return;
    const dx = e.clientX - gest.x, dy = e.clientY - gest.y;
    if (gest.mode === 'home') {
      pill.style.transform = `translateY(${cl(dy * .35, -14, 0).toFixed(1)}px)`;
      if (dy < -24 && abs(dx) < abs(dy) * 1.15) {
        gest.done = true; resetPill(); goHome(true);
      }
    } else if (gest.mode === 'back') {
      if (dx > 34 && abs(dy) < abs(dx) * .85) {
        gest.done = true;
        if (!Desk.goBack?.() && App.phase !== 'home') App.reset();
      }
    }
  }, true);
  const endGest = e => {
    if (!gest || gest.id !== e.pointerId) return;
    const g = gest; gest = null; resetPill();
    if (!g.done && g.onPill && e.type === 'pointerup' && hypot(e.clientX - g.x, e.clientY - g.y) < 18) goHome(false);
  };
  addEventListener('pointerup', endGest, true);
  addEventListener('pointercancel', endGest, true);
}
/** On the page's own button and on the one under the thumb: pressed at once, and held where a door is held. */
function grip(b) { let took = false; b.onpointerdown = e => { if (Dream.on) { took = true; Dream.act(); return; } const eo = typeof Endings !== 'undefined' && Endings.on && Endings.freeWalk ? Endings.offer(you) : null; if (eo) { took = true; eo.do(); return; } if (Sprint.down > 0) { took = true; Sprint.push(); return; } const sp = Sprint.offer(you); if (sp) { took = true; sp.do(); return; } const lo = liftOffer(); if (lo) { took = true; lo.do(); return; } took = !Den.locked && !!Trap.offer()?.grip; if (took) { try { b.setPointerCapture(e.pointerId); } catch {} const id = e.pointerId, up = q => { if (q.pointerId !== id) return; for (const k of ['pointerup', 'pointercancel']) removeEventListener(k, up, true); Trap.let(); }; for (const k of ['pointerup', 'pointercancel']) addEventListener(k, up, true); /* the button may be hidden by then */ Trap.act(); } else if (Dawn.on) { took = true; Trap.act(); } }; b.onclick = () => { b.blur(); if (took) { took = false; return; } const eo = typeof Endings !== 'undefined' && Endings.on && Endings.freeWalk ? Endings.offer(you) : null; if (eo) { eo.do(); return; } if (Sprint.down > 0) { Sprint.push(); return; } const sp = Sprint.offer(you); if (sp) { sp.do(); return; } const lo = liftOffer(); if (lo) { lo.do(); return; } if (!Haunt.on && !Haunt.frozen) { Folk.offer(you)?.do(); return; } Den.locked ? Den.hit() : Trap.act(); }; b.oncontextmenu = e => e.preventDefault(); }
Touch.init({raise(on) { Inspect.end(); raise(on); }, talk: () => talk(true), light: () => Trap.light(), turn: () => Inspect.begin(), sweep: on => { if (on) { Cane.pulse(); Cane.setHold(true); } else Cane.setHold(false); }, grip, walk() { Inspect.end(); if (tour || titled()) roam(); },
  sportHit: down => { const sp = activeSport(); if (sp) down ? sp.onSpaceDown(you, Touch.fast, Touch.x, Touch.y) : sp.onSpaceUp(you); },
  sportSmash: () => { const sp = activeSport(); if (sp) sp.onSmashPress(you); },
  sportDive: () => { const sp = activeSport(); if (sp) sp.onDive(you, Touch.x, Touch.y); },
  sportTrick: () => { const sp = activeSport(); if (sp) sp.onTrick(you); },
  bring() { Voice.unlock(); if (pintuNoPhone()) { noPhoneHint(); return; } if (Sprint.dropped.phone || Bag.held || coffeeToolHeld()) return; if (away) { pocket(false); return; } raise(true); if (App.phase === 'home' && !tour && !Desk.app) { App.open(); App.camera = true; } }}); // A controller (pad.js) does what the keys do
Pad.init({titled, raised, hint, talk: () => talk(true), tap: () => tap(), roam: () => roam(), touring: () => !!tour, tour: d => d > 0 ? next() : play(tour, max(0, at_ - 1), true), look(x, y) { if (tour) return; mouse.x += x; mouse.y += y; }, lift(on) { if (on && !Bag.held && (away || Sprint.dropped.phone || coffeeToolHeld())) return; held2 = on; lift(); if (on) setTimeout(() => raised() && !Bag.held && PhoneNav.ensure(), 30); else if (!raised()) PhoneNav.clear(); }, still() { edge = 0; }, keep: () => raise(!kept), map: () => { if (tour) enlarge(!big()); else Pause.open('map'); }, close() { if (big()) { enlarge(false); return true; } if (Trap.book) { Trap.shut(); return true; } if (Lore.reading) { Lore.stepNote(); return true; } return false; }, sweep: () => Cane.pulse(),
  phoneNav: d => PhoneNav.move(d), phonePress: () => PhoneNav.press(), phoneBack: () => PhoneNav.back(),
  camera() { if (phoneInHand() && App.phase !== 'home') App.camera = !App.camera; }, pocket() { if (!tour) pocket(!away); }, home() { if (!tour && !titled()) homeScreen(); }, hush() { if (!tour && !away && !Sprint.dropped.phone && !Glass.dead) hushApp(); }, turn: () => Inspect.toggle(), again() { if (said_ && !$('keys').classList.contains('gone')) $('keys').textContent = Pad.say(said_); }}); fit();

// ---- Small sounds: steps, the tip of the cane, wind ----
let trod = 0, air = null, drops = null, hall = null; const hiss = {};
function noise(len, freq, gain, q = 1) { const c = Voice.ctx, n = c.sampleRate * len | 0, b = hiss[len] ??= (() => { const b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (random() * 2 - 1) * (len < 1 ? (1 - i / n) ** 4 : 1); return b; })(), s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; g.gain.value = gain; s.connect(f).connect(g).connect(c.destination); return {s, f, g}; }
/** A step in snow: it gives way in several small, dull grains. */
function crunch(by) { noise(.09, 260, .07 * by, .8).s.start(); for (let i = 0; i < 4; i++) noise(.05 + .01 * (i % 2), 900 + 900 * random(), (.050 - .008 * i) * by, 1.2).s.start(Voice.ctx.currentTime + .025 * i + .018 * random()); }
/** A step on tiles or cement, [pace] metres a second: the heel, then the ball of the foot, never twice the same, and a little of it back from the walls. */
function tread(by, pace) {
  const c = Voice.ctx, t = c.currentTime, v = k => 1 + k * (random() * 2 - 1); if (!hall) { const make = (n, len, d) => { const b = c.createBuffer(n, c.sampleRate * len | 0, c.sampleRate); for (let i = 0; i < n; i++) { const q = b.getChannelData(i); for (let j = 0; j < q.length; j++) q[j] = (random() * 2 - 1) * d(j / q.length); } return b; }, z = c.createConvolver(), l = c.createBiquadFilter(), g = c.createGain(); z.buffer = make(2, .32, k => k < .03 ? 0 : (1 - k) ** 4); l.type = 'lowpass'; l.frequency.value = 1500; g.gain.value = .22; z.connect(l).connect(g).connect(c.destination); hall = {z, grain: make(1, 2, () => 1)}; }
  const out = c.createGain(), mild = c.createBiquadFilter(), hit = (at, f, q, up, len, gain) => { const s = c.createBufferSource(), z = c.createBiquadFilter(), g = c.createGain(), a = t + at; s.buffer = hall.grain; z.type = 'bandpass'; z.frequency.value = f; z.Q.value = q; g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(gain, a + up); g.gain.exponentialRampToValueAtTime(gain * .001, a + up + len); s.connect(z).connect(g).connect(out); s.start(a, random() * 1.8, up + len + .01); };
  out.gain.value = by * v(.12) * cl(.75 + .17 * pace, .8, 1.15); mild.type = 'lowpass'; mild.frequency.value = 650 * v(.12); mild.Q.value = -3; out.connect(mild); mild.connect(c.destination); mild.connect(hall.z); const roll = cl(.15 / max(pace, .1), .05, .14) * v(.12);
  hit(0, 165 * v(.12), .8, .011, .100, .100 * v(.12)); hit(0, 430 * v(.15), .6, .009, .065, .030 * v(.15)); hit(roll, 330 * v(.15), .6, .016, .085, .024 * v(.2));
}
function foley(dt) {
  if (!Voice.ctx || Voice.ctx.state !== 'running') return; const inn = indoors(you.x, you.v), soft = Voice.now && Voice.vol ? .5 : 1;
  if (!air) { air = noise(4, 320, 0, .5); air.s.loop = true; air.s.start(); } air.g.gain.value += ((Voice.on ? (inn ? .006 : .024 * (1 - .6 * Weather.snow[1])) : 0) * soft - air.g.gain.value) * min(1, dt * 2);
  // Rain: a soft hiss outside, a dull one under a roof
  if (!drops && Weather.v[2] > .01) { drops = [noise(4.1, 3400, 0, .35), noise(4.3, 420, 0, .6)]; for (const d of drops) { d.s.loop = true; d.s.start(); } }
  if (drops) { const r = Voice.on ? Weather.v[2] * soft : 0, o = Weather.out; drops.forEach((d, i) => { d.g.gain.value += (r * (i ? mix(.030, .020, o) : mix(.0022, .020, o)) - d.g.gain.value) * min(1, dt * 3); }); }
  // Feet meet the floor where the legs are furthest apart, half a step after they pass each other; the haunted hours and outside keep their own steps
  const hard = inn && !Haunt.on && !Haunt.frozen, k = floor(you.gait / .72 - (hard ? .5 : 0)) + (hard ? .5 : 0); if (k - trod < .7) return; trod = k; if (!Voice.on) return; if (hard) { tread(soft, hypot(vel.x, vel.v)); return; } if (!inn && Weather.snow[1] > .25) { crunch(soft * min(1, Weather.snow[1] * 1.4)); return; } noise(.09, inn ? 210 : 420, (inn ? .16 : .11) * soft, .8).s.start();
}

// ---- The clock ----
/** An error in one part mustn't stop the rest: it's written to the console and into the developer's panel, once, and the walk goes on. */
const failed = new Set(), guard = f => { try { f(); } catch (e) { if (!failed.has(e?.message)) { failed.add(e?.message); console.error(e); $('more').append(el('p', `Error: ${e?.message} ${String(e?.stack).match(/\w+\.js[^)\s]*/)?.[0] ?? ''}`)); } } };
stage.addEventListener('webglcontextlost', () => { document.exitPointerLock?.(); $('fail').hidden = false; $('fail').replaceChildren('The graphics card has stopped drawing. ', el('a', 'Load it again', null, {href: location.href})); });
let bagSlow = 1;
function advance(rawDt) {
  guard(() => Pad.tick(rawDt));
  if (Pause.on) { if (Pause.dev) { Weather.tick(rawDt, !indoors(you.x, you.v), wind); blow(rawDt); } return; }
  if (paused) return;
  if (Own.on) guard(() => Nudge.tick(rawDt, you, {free: !tour && !titled() && !Pause.on && !Desk.on && !Bag.on && !Home.on && !Inspect.on && !(typeof Endings !== 'undefined' && Endings.on) && !Lore.reading && !activeSport(), handy: !away && !Bag.held && !Sprint.dropped.phone, hand: phoneInHand() && !document.body.classList.contains('talking'), raised: raised(), item: !!Bag.held}));
  if (Home.on) { Home.tick(rawDt, you); return; }
  // GTA-style slow motion while the item wheel / Pocket is open so the player can think & switch mid-chase
  const wantSlow = Bag.on && !Desk.on && !titled() ? .18 : 1;
  bagSlow += (wantSlow - bagSlow) * min(1, rawDt * 12);
  if (abs(bagSlow - wantSlow) < .005) bagSlow = wantSlow;
  const dt = rawDt * bagSlow;
  if (typeof Endings !== 'undefined') Endings.tickSleep?.(dt, you);
  if (typeof Endings !== 'undefined' && Endings.on) { Endings.tick(dt, you); if (!Endings.freeWalk) return; }
  const endFree = typeof Endings !== 'undefined' && Endings.on && Endings.freeWalk;
  if (Haunt.on && typeof Bag !== 'undefined' && (Bag.racket || Bag.vball)) {
    if (Bag.racket) { Bag.drop('racket'); if (typeof Badminton !== 'undefined' && Badminton.takenGear) Badminton.takenGear.racket = null; }
    if (Bag.vball) { Bag.drop('vball'); if (typeof Badminton !== 'undefined' && Badminton.takenGear) Badminton.takenGear.vball = null; }
  }
  if (Haunt.on && typeof Badminton !== 'undefined' && Badminton.play) Badminton.endMatch('closed');
  if (Haunt.on && typeof Volleyball !== 'undefined' && Volleyball.play) Volleyball.endMatch('closed');
  if (Haunt.on && typeof Carrom !== 'undefined' && Carrom.play) Carrom.endMatch('closed');
  if (Haunt.on && typeof Cricket !== 'undefined' && Cricket.play) Cricket.endMatch('closed');
  Sky.power(dt, Trap.lamp && !away && !Bag.held && !Sprint.dropped.phone && !Glass.dead && !Desk.on && !pintuNoPhone() && !titled() ? .85 : 0); Weather.tick(dt, !indoors(you.x, you.v), wind); Haunt.lookBack = back.k > .55; { const a = back.turn; /* what they see and hear goes by their head */ if (a) you.h = ang(you.h + a); if (!endFree) guard(() => Haunt.tick(dt, you, {quiet: !!tour || titled(), hint, back: startAgain})); if (Haunt.frozen) { back.k = 0; back.held = false; } else if (a) you.h = ang(you.h - a); } guard(() => Led.tick(dt, you, {hint, noise, people})); if (Haunt.frozen) { if (Sprint.dropped.phone || Sprint.dropped.cane || Sprint.dropped.item) Sprint.reset(); Inspect.end(); pocket(false, false); torch = 1; held.clear(); { const by = Gyro.take(dt); mouse.x += by.x; mouse.y += by.y; } if (Loose.on && !Loose.c) Loose.turn(mouse); else Dawn.turn(mouse); mouse.x = mouse.y = 0; eyeTilt = 0; blow(dt); if (Trap.leaving) foley(dt); if (Own.on) Own.tick(dt, you); return; } torch += (((away || Sprint.dropped.phone) ? 0 : 1) - torch) * min(1, dt * 6); Haunt.torch = min(Haunt.torch, torch); time += dt; since += dt; Inspect.tick(dt, mouse); Bag.turn(dt, mouse); lookBack(dt); walk(dt); Seat.tick(dt, you); Trap.turn(you); if (typeof Coffee !== 'undefined') guard(() => Coffee.tick(dt, you)); if (typeof ArtUI !== 'undefined') ArtUI.tickHints(rawDt, { free: !titled() && !tour && !Desk.on && !document.body.classList.contains('hiding') && !document.body.classList.contains('paused') && !document.body.classList.contains('wasted'), moving: hypot(vel.x, vel.v) > .15 || held.has('w') || held.has('a') || held.has('s') || held.has('d'), hasPhone: phoneInHand() && !Bag.held, raised: raised(), flatItem: !!(Bag.held && !Bag.is3d?.()), hasAnyItem: !!(Bag.hasNote || Bag.paperOrder?.length || Bag.coffee || Bag.racket || Bag.vball || Bag.has?.('card') || Bag.has?.('key') || Bag.has?.('charger')), coffee: Bag.held === 'coffee', fill: Bag.coffeeMeta?.fill ?? 0 }); if (Own.on) { Own.tick(dt, you); if (!endFree) guard(() => Folk.tick(dt, you)); if (!Haunt.on) guard(() => Wash.tickDay(dt, you)); riding(); } guard(() => Cane.tick(dt, you, {people, props, fences})); if (document.body.classList.contains('pintu-taken') !== pintuNoPhone()) syncGear(); const hasPhone = phoneInHand(); if (!hasPhone && !$('sheet').hidden) listen(false); if (hasPhone) { App.moved(moved); readCodes(); App.look(things(), you.go > .3); App.tick(dt); App.staff(); } else { readable = []; } Voice.tick(rawDt); blow(dt); foley(dt); lookPhone(dt); Aura.update(dt, phoneCam, moved, turned);
  orbit.far += (want.far - orbit.far) * min(1, dt * 3); orbit.tilt += ((want.tilt ?? (at.v < -9 || at.v > 21 || at.x < -17 || at.x > 19 ? .42 : .8)) - orbit.tilt) * min(1, dt * 2); if (tour && !ended && done()) next();
}
/** Back to where the walk began; the small campus begins at its gate, so there it's the lobby. */
function startAgain() { Sprint.reset(); syncGear(); const s = Own.on ? Own.L.start : {x: 0, v: 4, h: 0}; if (Own.on) you.y = Own.ys[s.f || 0] || 0; Object.assign(you, {f: s.f || 0, path: null, turnTo: undefined, go: 0}); place(s.x, s.v, (s.h || 0) / RAD); eyeTilt = 0; App.stop(); App.detect = true; Voice.stop(); }
/** In a lift: aim at the physical 3D floor buttons on the left wall instead of a top UI bar. */
let rode = '';
function pressLift(t, k) {
  if (Voice.on && Voice.ctx) { const n = noise(.025, 1800, .06, 2); n.s.start(); }
  Own.place.send(k);
}
function callLift(t, k) {
  if (Voice.on && Voice.ctx) { const n = noise(.025, 1800, .06, 2); n.s.start(); }
  Own.place.call(t, k);
}
function liftChime() {
  if (!Voice.on || !Voice.ctx) return;
  const c = Voice.ctx, now = c.currentTime;
  for (const [f, at, len] of [[880, 0, .28], [1320, .14, .42]]) {
    const o = c.createOscillator(), g = c.createGain();
    o.type = 'sine'; o.frequency.value = f;
    g.gain.setValueAtTime(0, now + at);
    g.gain.linearRampToValueAtTime(.09, now + at + .012);
    g.gain.exponentialRampToValueAtTime(.001, now + at + len);
    o.connect(g).connect(c.destination);
    o.start(now + at); o.stop(now + at + len + .02);
  }
}
function liftOffer() {
  if (!Own.on || !Own.place?.lifts) return null;
  for (const l of Own.place.lifts) { l.hover = -1; l.callHover = -1; }
  if (!stageCam || !asEyes() || Pause.on || Inspect.on || Desk.on || titled() || tour || (Bag.raised && Sprint.down <= 0)) return null;
  if (typeof Sky !== 'undefined' && Sky.powerOff()) return null;
  const r = Own.place.ride;
  if (!r) {
    // Standing outside on any floor: aim at the exterior hall call button
    let bestOffer = null, bestD = 9;
    for (const t of Own.place.lifts) {
      const o = t.o, s = scaleOf(o);
      const k = t.ys.findIndex(y => abs(y - you.y) < .65);
      if (k < 0) continue;
      const [bx, bv] = local(o, .70 * s[0], .884 * s[2]);
      const by = t.ys[k] + 1.116 * s[1];
      const dx = bx - stageCam.eye[0], dy = (by - you.y) - stageCam.eye[1], dz = -bv - stageCam.eye[2];
      const along = dx * stageCam.f[0] + dy * stageCam.f[1] + dz * stageCam.f[2];
      if (along > .10 && along < 2.5) {
        const hx = stageCam.eye[0] + stageCam.f[0] * along, hy = stageCam.eye[1] + stageCam.f[1] * along, hz = stageCam.eye[2] + stageCam.f[2] * along;
        const vy = abs(hy - (by - you.y)), vh = hypot(hx - bx, hz + bv);
        if (vh < .24 && vy < .14 * s[1] && along < bestD) {
          bestD = along;
          const isCalled = t.to === k || t.called === k;
          const isHere = t.to === null && abs(t.ys[k] - t.y) < .05;
          bestOffer = {t, k, p: [bx, by, bv], text: isCalled ? 'Lift called · Coming' : isHere ? 'Open lift' : 'Call lift', lift: true, do: () => callLift(t, k)};
        }
      }
    }
    if (!bestOffer) return null;
    bestOffer.t.callHover = bestOffer.k;
    return bestOffer;
  }
  const t = r.t, o = t.o, s = scaleOf(o);
  const [bx, bv] = local(o, -.695 * s[0], .35 * s[2]);
  let best = -1, bestD = 9, bestP = null;
  for (let k = 0; k < t.ys.length; k++) {
    const by = t.y + (1.103 + k * .13) * s[1];
    const dx = bx - stageCam.eye[0], dy = (by - you.y) - stageCam.eye[1], dz = -bv - stageCam.eye[2];
    const along = dx * stageCam.f[0] + dy * stageCam.f[1] + dz * stageCam.f[2];
    if (along > .10 && along < 1.9) {
      const hx = stageCam.eye[0] + stageCam.f[0] * along, hy = stageCam.eye[1] + stageCam.f[1] * along, hz = stageCam.eye[2] + stageCam.f[2] * along;
      const vy = abs(hy - (by - you.y)), vh = hypot(hx - bx, hz + bv);
      if (vh < .26 && vy < .065 * s[1] && vy < bestD) { best = k; bestD = vy; bestP = [bx, by, bv]; }
    }
  }
  if (best < 0) return null;
  t.hover = best;
  const fl = o.f + best || 'G', nm = t.names[best] || `Floor ${fl}`;
  return {p: bestP, text: r.moving ? (t.to === best ? `Going to ${nm}` : nm) : best === r.at ? `${fl} · ${nm}` : `Press ${fl} · ${nm}`, lift: true, do: () => pressLift(t, best)};
}
function riding() {
  if (Own.place?.lifts) for (const t of Own.place.lifts) {
    if (t.autoClicked) { t.autoClicked = false; if (Voice.on && Voice.ctx) { const n = noise(.025, 1800, .06, 2); n.s.start(); } }
    if (t.rang) { t.rang = false; if (hypot(t.o.x - you.x, t.o.v - you.v) < 15 && abs(t.y - you.y) < 3.5) liftChime(); }
  }
  const q = Own.place.ride, id = q ? `${q.t.o.id} ${q.at} ${q.moving}` : ''; you.riding = !!q?.moving; if (q && Bag.held && Bag.raised) raise(false); if (!q && Own.place?.lifts) for (const l of Own.place.lifts) l.hover = -1; if (id === rode) return; rode = id; if (q) Folk.leave(); $('walkbar').hidden = true;
}
let mapDue = 0, turn_ = 0, tall_ = null;
function draw(dt = .016) {
  if (Dream.on) { const r = Dream.lean(), t = r ? `rotate(${r.toFixed(2)}deg) scale(${(1.01 + abs(sin(r * RAD)) * max(W / H, H / W)).toFixed(3)})` : ''; if (stage.style.transform !== t) stage.style.transform = t; if (stage.style.filter) stage.style.filter = ''; Dream.draw(R, W, H, wind); return; }
  if (LIGHT && tall_ !== raised()) { tall_ = raised(); fit(); }
  leaning = Trap.on && !Den.ride && (!Haunt.frozen || Trap.leaving) ? Trap.tip() : (!Den.ride ? Wash.tip() : null);
  if ((Sprint.drop > .005 || Sprint.daze > .01 || Sprint.hit > .01 || abs(Sprint.sprintRoll) > .05) && !calm) {
    leaning = {nod: leaning?.nod || 0, y: leaning?.y || 0, roll: (leaning?.roll || 0) + Sprint.dir * ((Sprint.mild ? 7 : 16) * Sprint.drop + 24 * Sprint.hit * sin(Sprint.hit * 14) + 5.5 * Sprint.daze * sin(Sprint.swayT * 2.4)) + Sprint.sprintRoll};
  }
  {
    const dc_ = !Trap.hide && !Den.ride && typeof Folk !== 'undefined' && Folk.dragCam ? Folk.dragCam() : null;
    if (dc_?.roll && !calm) leaning = {nod: leaning?.nod || 0, y: leaning?.y || 0, roll: (leaning?.roll || 0) + dc_.roll};
  }
  if (typeof SportDive !== 'undefined') {
    const dl = SportDive.lean(calm);
    if (dl) leaning = {nod: (leaning?.nod || 0) + dl.nod, y: (leaning?.y || 0) + dl.y, roll: (leaning?.roll || 0) + dl.roll};
  }
  {
    const sl = activeSport()?.camLift?.(calm);
    if (sl) leaning = {nod: (leaning?.nod || 0) + (sl.nod || 0), y: (leaning?.y || 0) + (sl.y || 0), roll: (leaning?.roll || 0) + (sl.roll || 0), fov: sl.fov || 0, x: sl.x || 0, v: sl.v || 0};
  }
  if (!Haunt.frozen && !document.body.matches('.wasted,.unseeing,.dragged,.waking,.given')) {
    const dz = $('daze');
    const pulse = calm ? 0 : .5 + .5 * sin(Sprint.pulseT);
    const runBlur = calm ? Sprint.tired * .6 : Sprint.tired * (.18 + .35 * pulse);
    if (Sprint.daze > .02 || Sprint.hit > .02 || runBlur > .08 || Sprint.tired > .05) {
      const bl = Sprint.daze * (calm ? 2.2 : 5.6 + 1.6 * sin(Sprint.swayT * 2.8)) + Sprint.hit * (calm ? 1.5 : 4.2) + runBlur;
      const br = cl(1 - .32 * Sprint.hit - .12 * Sprint.daze - .05 * Sprint.tired * pulse, .55, 1);
      const sat = cl(1 - .35 * Sprint.daze - .14 * Sprint.tired, .54, 1);
      stage.style.filter = bl > .05 || br < .995 || sat < .995 ? `blur(${bl.toFixed(1)}px) brightness(${br.toFixed(2)}) saturate(${sat.toFixed(2)})` : '';
      if (dz) dz.style.opacity = cl(Sprint.hit * .9 + Sprint.daze * (.55 + .15 * sin(Sprint.swayT * 2.8)) + Sprint.tired * (.16 + .28 * pulse), 0, .95).toFixed(2);
      sprintBlur = true;
    } else if (sprintBlur) {
      stage.style.filter = '';
      if (dz) dz.style.opacity = '0';
      sprintBlur = false;
    }
  }
  if (back.k && !calm) leaning = {nod: leaning?.nod || 0, y: leaning?.y || 0, roll: (leaning?.roll || 0) + back.s * back.e * (8 + 1.6 * you.go * sin(you.gait * PI / .72))}; { const r = leaning ? `rotate(${leaning.roll.toFixed(2)}deg) scale(${(1 + min(.01, .02 * abs(leaning.roll)) + abs(sin(leaning.roll * RAD)) * max(W / H, H / W)).toFixed(3)})` : Den.ride ? `rotate(${Den.ride.roll.toFixed(2)}deg) scale(${(1.01 + abs(sin(Den.ride.roll * RAD)) * max(W / H, H / W)).toFixed(3)})` : ''; if (stage.style.transform !== r) stage.style.transform = r; } settle(dt); sway(dt); Sprint.drawBleed(dt); const phStep = !LIGHT ? 1 : raised() ? 2 : (typeof Gfx !== 'undefined' && Gfx.bootQuality === 'low' ? 5 : typeof SOFT_GPU !== 'undefined' && SOFT_GPU ? 4 : 3); if (camK === 0 || ++turn_ % phStep === 0) guard(drawPhone); guard(() => drawStage(dt)); guard(() => Cane.render(stageCam, you)); labels(); if (tour && (mapDue -= dt) <= 0) { mapDue = .1; drawMap(); } }
let last = 0, stopped = false;
function frame(now) { const dt = min(.1, (now - last) / 1000 || 0); if (!stopped) ease(now - last); last = now; if (!stopped) { const n = Math.ceil(dt / .02) || 1; guard(() => { for (let i = 0; i < n; i++) advance(dt / n); }); if (!Pause.still) guard(() => draw(dt)); } requestAnimationFrame(frame); }
async function begin() {
  const intro = typeof Intro !== 'undefined' ? Intro : null, rest = to => intro ? intro.rest(to) : Promise.resolve(); if (intro) { intro.begun = true; await intro.shown(); }
  try { await Promise.race([document.fonts?.load('600 40px Hind'), new Promise(r => setTimeout(r, 900))]); } catch {}
  if (Own.on) {
    let ok = false; try { ok = await Own.load(you, () => rest(.42)); } catch {} if (!ok) { $('fail').hidden = false; $('fail').replaceChildren('This campus isn’t kept in this browser. ', el('a', 'Open the editor', null, {href: 'editor.html'})); return; }
    people.splice(0, people.length, ...Own.place.folk); mist = .007; pickStartSpot(Visit.on); at.x = you.x; at.v = you.v; camYaw = you.h; setFences(); document.title = Own.L.name; $('menu').querySelector('h1').textContent = Own.L.name; $('lead').textContent = 'First-person campus simulation & voice guide.'; $('more').querySelector('p').remove(); $('controls').querySelector('dl').append(el('div', '', null, {innerHTML: '<dt>0 to 9</dt><dd>Floor, in a lift</dd>'}));
  }
  await rest(.55);
  try { if (Own.on) { R = new Scene(stage); await rest(.68); Own.dress(R); await rest(.8); } else R = new Renderer(stage, buildWorld()); } catch (e) { $('fail').hidden = false; $('fail').textContent = `The 3D picture can’t be shown here. ${e.message}`; throw e; }
  Cane.init(); syncGear(); if (typeof Gfx !== 'undefined') Gfx.onChange = k => { if (k === 'dist' || k === 'fov' || k === 'crowd') { if (R) R.sunAt = [1e9, 0]; fit(); } }; fit(); new ResizeObserver(fit).observe(stage); new ResizeObserver(fit).observe(glass); new ResizeObserver(() => { if (Glass.hurt) Glass.paint(); }).observe($('screen')); new ResizeObserver(fit).observe(mapC); lookPhone(0); Aura.cam = phoneCam; story(); requestAnimationFrame(frame); if (typeof Intro !== 'undefined') Intro.ready({ enter: fromClick => { Pause.close(false); Voice.unlock(); Touch.full(); roam(); scrollTo(0, 0); if (fromClick && !Pad.on) grab(); } });
}
/** Whatever goes wrong before the first picture must be readable: the loading picture goes away for it. */
new MutationObserver(() => { if (!$('fail').hidden && typeof Intro !== 'undefined') Intro.quit(); }).observe($('fail'), {attributes: true, attributeFilter: ['hidden']});
begin().catch(e => { console.error(e); if ($('fail').hidden) { $('fail').hidden = false; $('fail').replaceChildren('Something went wrong while loading. ', el('a', 'Load it again', null, {href: location.href})); } });
// For checking it: stop the clock, step it, and see one moment.
grip($('smash')); $('lamp').onclick = () => { $('lamp').blur(); Trap.light(); }; $('quiet').onclick = () => { $('quiet').blur(); hushApp(); }; $('pocket').onclick = () => { $('pocket').blur(); pocket(!away); }; $('screen').addEventListener('click', () => { if (away) pocket(false); });
window.sim = {Pet: typeof Pet === 'undefined' ? null : Pet, Dream, Seat, Reels, Nudge, Bag, Bio, Cane, Gfx: typeof Gfx === 'undefined' ? null : Gfx, Sprint, PhoneNav, Rides, Murmur, Wheel, Pintu, Loop, Road: typeof Road === 'undefined' ? null : Road, Hostel, Bus, Home, Endings: typeof Endings === 'undefined' ? null : Endings, Folk, Lore, Desk, Web, Pad, Inspect, Ear, Touch, back, Gouge, Dawn, Led, Blind, Offering, Photos, Haunt, Trap, Den, Rite, Glass, Stare, Stray, Shades, Kid, Still, Far, Lurk, Blood, Own, people, get R() { return R; }, hold: on => { stopped = on; }, draw: s => draw(s), mouse, held, dark, get stageCam() { return stageCam; }, get phoneCam() { return phoneCam; }, run(s, draws = true) { for (let i = 0; i < s * 50; i++) advance(.02); if (draws) { for (let i = 0; i < 30; i++) { settle(.1); drawStage(.1); } mapDue = 0; draw(.02); } }, play: (t, i = 0) => play(TOURS[t], i, true), tours: TOURS, you, put, goHere, speak, roam, App, Aura, Voice, setView, setDim, everyLine, pocket, get away() { return away; }, get step() { return tour ? [TOURS.indexOf(tour), at_, ended] : null; }, state: () => ({x: +you.x.toFixed(2), v: +you.v.toFixed(2), h: round(you.h / RAD), phase: App.phase, at: App.at, walked: +App.walked.toFixed(1), caption: App.caption, err: round(App.err / RAD), t: +time.toFixed(1)})};
}
