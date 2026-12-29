'use strict';
// Top-floor (f === 2) Executive Pantry — 100% diegetic, ZERO-UI-overlay espresso station.
// Players walk and look freely, aiming directly at physical 3D props on the marble counter:
//   Xtarbuks / Xestle / Xontinental bean bags -> Grinder (vibrates + roast smoke)
//   -> Portafilter -> Dose grounds -> Tamper -> Lock 45° into Group Head
//   -> Pick physical Cup (Espresso / Mug / Takeaway) -> Shot Button (9-bar dial + twin pour + steam)
//   -> Optional Steam Wand (billowing white steam jet + pitcher microfoam) -> Take cup!
// Ceramic mugs and porcelain espresso cups shatter into non-pickable shards on stumble/fall.
const Coffee = {
  FLOOR: 2,
  AUTO_AT: [-18.35, 12.76],
  PRO_AT: [-19.75, 12.74],
  GRIND_AT: [-20.44, 12.76],
  MAT_AT: [-20.14, 12.66],
  TAMPER_AT: [-20.02, 12.62],
  GROUP_AT: [-19.59, 12.56],
  SHOT_AT: [-19.59, 12.48],
  WAND_AT: [-19.40, 12.52],
  PITCHER_AT: [-19.32, 12.66],
  DOOR_AT: [-17.0, 11.1],
  COOLER_AT: [-15.95, 14.52],
  COUNTER_Y: .86,
  MAX_SPILLS: 8,

  BEANS: {
    xtarbuks: {id: 'xtarbuks', name: 'Xtarbuks', full: 'Xtarbuks Dark Roast', pos: [-21.02, 12.70], body: [.09, .36, .24], accent: [.95, .95, .92], col: [.12, .055, .025], perk: 'punch', hex: '#175c3d', txtHex: '#f5f2eb'},
    xestle: {id: 'xestle', name: 'Xestle', full: 'Xestle House Blend', pos: [-20.86, 12.74], body: [.62, .14, .13], accent: [.90, .74, .34], col: [.17, .085, .04], perk: 'steady', hex: '#9e2421', txtHex: '#f5d982'},
    xontinental: {id: 'xontinental', name: 'Xontinental', full: 'Xontinental Bold', pos: [-20.70, 12.70], body: [.30, .17, .10], accent: [.86, .62, .20], col: [.14, .07, .032], perk: 'both', hex: '#4d2b1a', txtHex: '#f0c46c'},
  },
  CUPS: {
    espresso: {id: 'espresso', name: 'Espresso Cup', pos: [-19.16, 12.62]},
    mug: {id: 'mug', name: 'Coffee Mug', pos: [-19.01, 12.62]},
    takeaway: {id: 'takeaway', name: 'Takeaway Cup', pos: [-18.86, 12.62]},
  },

  // Zero-UI physical counter state
  heldTool: '', // '' | 'beans' | 'portafilter'
  heldBean: '',
  hopperBean: '',
  pourBeansT: 0,
  grindingT: 0,
  groundBean: '',
  pfState: 'mat', // 'mat' | 'held' | 'locked'
  pfBean: '',
  pfDose: 0,
  doseAnimT: 0,
  pfTamped: false,
  tampAnimT: 0,
  lockAnimT: 0,
  trayCup: '', // '' | 'espresso' | 'mug' | 'takeaway'
  brewT: 0,
  brewed: false,
  brewBean: '',
  flushT: 0,
  pressure: 0,
  steamT: 0,
  purgeT: 0,
  frothed: false,
  aimId: '',
  aimT: 0,

  // Auto dispenser (1-click coffee / tea paper cup)
  autoPour: 0,
  autoOn: false,
  autoDrink: 'coffee',
  waterPour: 0,
  waterOn: false,
  waterFloor: -1,

  // Sip buffs, spills/shards & desk cups
  MAX_LITTER: 12,
  buffT: 0,
  focusBuffT: 0,
  sipCd: 0,
  spills: [],
  binTrash: [],
  litterCups: [],
  deskCups: [],
  npcDesks: null,
  npcDesksOf: null,
  pendingMsgs: [],

  // Midnight hooks (Phase 5)
  ghostHissDone: false,
  ghostHissT: 0,
  ghostCurtainGone: false,
  cupsSaid: false,

  t: 0,
  wHooks: null,
  grindNode: null,
  steamNode: null,
  labelCache: new Map(),

  // Legacy property kept false so callers checking Coffee.active stay safe
  get active() { return false; },

  init(hooks) { this.wHooks = hooks || {}; this.reset(); },
  reset() {
    this.stopAudio();
    this.heldTool = ''; this.heldBean = ''; this.hopperBean = ''; this.pourBeansT = 0;
    this.grindingT = 0; this.groundBean = '';
    this.pfState = 'mat'; this.pfBean = ''; this.pfDose = 0; this.doseAnimT = 0;
    this.pfTamped = false; this.tampAnimT = 0; this.lockAnimT = 0;
    this.trayCup = ''; this.brewT = 0; this.brewed = false; this.brewBean = ''; this.flushT = 0;
    this.pressure = 0; this.steamT = 0; this.purgeT = 0; this.frothed = false;
    this.aimId = ''; this.aimT = 0;
    this.autoPour = 0; this.autoOn = false; this.autoDrink = 'coffee';
    this.waterPour = 0; this.waterOn = false; this.waterFloor = -1;
    this.buffT = 0; this.focusBuffT = 0; this.sipCd = 0; this.spills = [];
    this.binTrash = []; this.litterCups = [];
    this.deskCups = []; this.npcDesks = null; this.npcDesksOf = null; this.pendingMsgs = [];
    this.ghostHissDone = false; this.ghostHissT = 0; this.ghostCurtainGone = false; this.cupsSaid = false;
  },

  audioOk() {
    if (typeof Haunt !== 'undefined' && Haunt.on && typeof Night !== 'undefined' && Night.c) return true;
    return typeof Voice !== 'undefined' && Voice.on && !(typeof App !== 'undefined' && App.quietly) && Voice.ctx && Voice.ctx.state === 'running';
  },
  ctx() {
    if (typeof Haunt !== 'undefined' && Haunt.on && typeof Night !== 'undefined' && Night.c) return Night.c;
    return typeof Voice !== 'undefined' ? Voice.ctx : null;
  },
  tone(f1, f2, len, gain, type = 'triangle', at = 0) {
    if (!this.audioOk()) return;
    const c = this.ctx(); if (!c) return;
    const t0 = c.currentTime + at, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f1, t0); o.frequency.exponentialRampToValueAtTime(max(40, f2), t0 + len);
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(gain, t0 + .008); g.gain.exponentialRampToValueAtTime(.0008, t0 + len);
    o.connect(g).connect(c.destination); o.start(t0); o.stop(t0 + len + .02);
  },
  burst(len, f1, f2, gain, q = 1.4, at = 0) {
    if (!this.audioOk()) return;
    const c = this.ctx(); if (!c) return;
    const t0 = c.currentTime + at, n = max(1, floor(c.sampleRate * len)), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (random() * 2 - 1) * (1 - i / n) ** 1.7;
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = b; f.type = 'bandpass'; f.Q.value = q;
    f.frequency.setValueAtTime(f1, t0); f.frequency.exponentialRampToValueAtTime(max(60, f2), t0 + len);
    g.gain.setValueAtTime(gain, t0); g.gain.exponentialRampToValueAtTime(.0008, t0 + len);
    s.connect(f).connect(g).connect(c.destination); s.start(t0);
  },
  /** Crisp multi-transient porcelain/ceramic shatter sound (obeys Q silent mode). */
  shatterSound() {
    if (!this.audioOk()) return;
    this.burst(.09, 3200, 1400, .16, 2.2, 0);
    this.burst(.06, 4800, 2600, .11, 3.6, .03);
    this.burst(.05, 5600, 3400, .09, 4.2, .08);
    this.burst(.04, 4200, 2400, .06, 3.8, .15);
    this.tone(2400, 1800, .08, .05, 'triangle', .01);
    this.tone(3600, 2900, .06, .04, 'sine', .06);
    this.tone(2950, 2200, .05, .03, 'sine', .12);
  },
  startGrindSound() {
    if (!this.audioOk() || this.grindNode) return;
    const c = this.ctx(); if (!c) return;
    const n = max(1, floor(c.sampleRate * .5)), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (random() * 2 - 1) * (.65 + .35 * sin(i * .12));
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = b; s.loop = true; f.type = 'bandpass'; f.frequency.value = 340; f.Q.value = 1.6; g.gain.value = .09;
    s.connect(f).connect(g).connect(c.destination); s.start();
    this.grindNode = {s, g};
  },
  startSteamSound(gain = .075) {
    if (!this.audioOk() || this.steamNode) return;
    const c = this.ctx(); if (!c) return;
    const n = max(1, floor(c.sampleRate * .8)), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = random() * 2 - 1;
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = b; s.loop = true; f.type = 'bandpass'; f.frequency.value = 3200; f.Q.value = .9; g.gain.value = gain;
    s.connect(f).connect(g).connect(c.destination); s.start();
    this.steamNode = {s, g};
  },
  stopAudio() {
    for (const k of ['grindNode', 'steamNode']) {
      const n = this[k]; this[k] = null;
      if (n) { try { n.s.stop(); } catch {} }
    }
  },
  say(msg, night = (typeof Haunt !== 'undefined' && Haunt.on)) {
    if (night) { if (typeof Trap !== 'undefined' && !Trap.lines.length && Trap.line <= 0) Trap.say(msg); }
    else if (typeof Folk !== 'undefined' && !Folk.with && !Folk.now) Folk.say(['Me', msg]);
  },
  setAim(id) { this.aimId = id; this.aimT = .14; },

  // ---- Physical counter actions (no UI panels!) ----
  scoopBean(id) {
    const b = this.BEANS[id]; if (!b) return;
    if (this.pfState === 'held') this.pfState = 'mat';
    this.heldTool = 'beans'; this.heldBean = id;
    this.burst(.16, 1400, 900, .06, 2.2);
  },
  pourBeans() {
    if (this.heldTool !== 'beans' || !this.heldBean) return;
    this.hopperBean = this.heldBean;
    this.pourBeansT = 1.0;
    this.heldTool = ''; this.heldBean = '';
    this.groundBean = '';
    for (let i = 0; i < 4; i++) this.burst(.05, 1600 + i * 180, 900, .045, 2.8, i * .09);
  },
  startGrind() {
    if (this.grindingT > 0) return;
    if (!this.hopperBean) { this.say('No beans in it.'); return; }
    this.grindingT = 2.8;
    this.groundBean = '';
    this.startGrindSound();
    if (typeof Haunt !== 'undefined' && Haunt.on && typeof Trap !== 'undefined') Trap.hear(...this.GRIND_AT, this.FLOOR);
  },
  takePortafilter() {
    if (this.pfState !== 'mat') return;
    this.heldTool = 'portafilter';
    this.pfState = 'held';
    this.tone(420, 560, .06, .045, 'triangle');
  },
  putDownPortafilter() {
    if (this.pfState !== 'held') return;
    this.heldTool = '';
    this.pfState = 'mat';
    this.tone(280, 190, .07, .05, 'triangle');
  },
  dosePortafilter() {
    if (this.pfState !== 'held' || !this.groundBean) return;
    this.pfBean = this.groundBean;
    this.pfTamped = false;
    this.pfDose = 0;
    this.doseAnimT = 1.4;
    this.burst(.45, 950, 520, .055, 1.8);
    this.burst(.45, 800, 420, .05, 1.9, .42);
  },
  tampPortafilter() {
    if (this.pfState !== 'held' || this.pfDose < .95 || this.pfTamped) return;
    this.tampAnimT = 1.0;
    this.pfTamped = true;
    this.tone(160, 72, .12, .11, 'triangle');
    this.burst(.09, 780, 340, .07, 1.8, .12);
    this.tone(360, 260, .06, .04, 'sine', .28);
  },
  lockPortafilter() {
    if (this.pfState !== 'held') return;
    if (this.pfDose < .95) { this.say('No grounds yet.'); return; }
    if (!this.pfTamped) { this.say('Tamp it first.'); return; }
    this.pfState = 'locked';
    this.heldTool = '';
    this.lockAnimT = 0;
    this.tone(360, 220, .10, .09, 'square');
    this.burst(.08, 1200, 600, .07, 2.2, .16);
  },
  knockOutPuck() {
    if (this.pfState !== 'locked' || this.brewT > 0) return;
    this.pfState = 'mat';
    this.pfBean = ''; this.pfDose = 0; this.pfTamped = false; this.lockAnimT = 0;
    this.brewed = false; this.brewBean = ''; this.frothed = false;
    this.tone(140, 70, .12, .09, 'triangle');
    this.burst(.08, 600, 280, .08, 1.6, .08);
  },
  placeCup(id) {
    if (!this.CUPS[id] || this.brewT > 0 || this.steamT > 0) return;
    if (this.trayCup === id && !this.brewed) { this.trayCup = ''; return; }
    this.trayCup = id;
    if (this.brewed && !this.frothed) { /* keep brewed state only when grabbing */ }
    this.tone(540, 680, .07, .045, 'sine');
  },
  pullShot() {
    if (this.brewT > 0 || this.flushT > 0) return;
    if (this.pfState !== 'locked') {
      this.flushT = 1.5;
      this.burst(1.2, 1650, 950, .06, 1.4);
      return;
    }
    if (!this.trayCup) {
      this.flushT = 1.5;
      this.burst(1.2, 1650, 950, .06, 1.4);
      this.say('Need a cup under it.');
      return;
    }
    if (this.brewed) { this.say('Already poured.'); return; }
    this.brewT = 4.5;
    this.brewBean = this.pfBean || this.hopperBean || 'xestle';
    this.frothed = false;
    this.tone(320, 440, .10, .05, 'sine');
    this.burst(3.8, 1700, 1050, .055, 1.4, .08);
  },
  steamWand() {
    if (this.steamT > 0 || this.purgeT > 0) return;
    if (this.brewed && this.trayCup && this.trayCup !== 'espresso' && !this.frothed) {
      this.steamT = 2.8;
      this.startSteamSound(.085);
      if (typeof Haunt !== 'undefined' && Haunt.on && typeof Trap !== 'undefined') Trap.hear(...this.WAND_AT, this.FLOOR);
    } else {
      this.purgeT = .95;
      this.startSteamSound(.065);
      if (typeof Haunt !== 'undefined' && Haunt.on && typeof Trap !== 'undefined') Trap.hear(...this.WAND_AT, this.FLOOR);
    }
  },
  takeTrayCup() {
    if (!this.trayCup || !this.brewed || this.brewT > 0 || this.steamT > 0) return;
    const cup = this.trayCup, frothed = this.frothed, roast = this.brewBean || 'xestle';
    this.trayCup = ''; this.brewed = false; this.frothed = false; this.brewBean = '';
    // Keep portafilter locked with spent puck so player can optionally knock it out
    if (typeof Bag !== 'undefined' && Bag.takeCoffee) Bag.takeCoffee(cup, {fromBoss: true, drink: 'coffee', frothed, roast});
    if (typeof Folk !== 'undefined' && Folk.errand === 'coffee') {
      Folk.errand = 'carry';
      this.say('Down to Tuli before it cools.');
    }
  },

  /** Machine 1: 1-click automatic dispenser producing red & black "tea time" paper cup (coffee or tea). */
  startAuto(w, drink = 'coffee') {
    if (this.autoOn) return;
    if (typeof Haunt !== 'undefined' && Haunt.on) {
      this.tone(240, 120, .06, .08, 'square');
      this.say('No power on this one.', true);
      return;
    }
    if (typeof Bag !== 'undefined' && Bag.has('coffee') && (Bag.coffeeMeta?.fill ?? 0) > .05) {
      this.say('Already holding a hot cup.');
      return;
    }
    this.autoDrink = drink === 'tea' ? 'tea' : 'coffee';
    this.autoOn = true; this.autoPour = 0;
    this.tone(220, 260, .18, .04, 'sine');
    this.burst(1.8, 1250, 900, .04, 1.8, .25);
  },

  startWater(w) {
    if (this.waterOn || !w || (w.f !== 1 && w.f !== 2)) return;
    const hasCup = typeof Bag !== 'undefined' && Bag.has('coffee');
    const m = Bag.coffeeMeta || {};
    if (hasCup && (m.cupType !== 'water' || (m.fill ?? 0) >= .95)) return;
    this.waterOn = true; this.waterPour = 0; this.waterFloor = w.f;
    this.burst(1.5, 2200, 1400, .055, 1.6);
  },

  sipSound() {
    this.burst(.16, 1150, 560, .055, 1.4);
    this.tone(240, 150, .09, .035, 'sine', .12);
  },
  /** Walk-and-sip currently held coffee/tea for stamina & focus restoration. */
  sip(w) {
    if (this.sipCd > 0) return false;
    if (typeof Bag === 'undefined' || Bag.held !== 'coffee') return false;
    const m = Bag.coffeeMeta || {};
    if ((m.fill ?? 0) <= .05) {
      this.tone(360, 260, .05, .025, 'triangle');
      return false;
    }
    this.sipCd = .95;
    Bag.sipT = 1;
    const isTea = m.drink === 'tea', isWater = m.drink === 'water', roast = m.roast || '';
    const strong = !isWater && (roast === 'xtarbuks' || roast === 'xontinental');
    m.fill = max(0, (m.fill ?? 1) - .26);
    m.sipped = true;
    if (typeof Sprint !== 'undefined') {
      Sprint.val = min(1, Sprint.val + (isWater ? .26 : strong ? .42 : .34));
      Sprint.winded = max(0, Sprint.winded - (isWater ? 2.5 : 3.5));
    }
    this.buffT = max(this.buffT, isWater ? 20 : isTea ? 30 : 45);
    this.focusBuffT = max(this.focusBuffT, isWater ? 45 : 90);
    if (typeof Badminton !== 'undefined' && Badminton.play) {
      Badminton.play.focusCd = max(0, (Badminton.play.focusCd || 0) - (isWater ? 2.0 : 4.0));
      Badminton.focusHud?.();
    }
    if (typeof Volleyball !== 'undefined' && Volleyball.play) {
      Volleyball.play.focusCd = max(0, (Volleyball.play.focusCd || 0) - (isWater ? 2.0 : 4.0));
      Volleyball.focusHud?.();
    }
    this.sipSound();
    if (m.fill <= .05) { m.fill = 0; Bag.paintHand?.(); }
    return true;
  },
  rinse() {
    if (typeof Bag === 'undefined' || !Bag.has('coffee')) return;
    Bag.drop('coffee');
    this.burst(.20, 1800, 900, .06, 1.2);
  },
  tossInBin(o) {
    if (typeof Bag === 'undefined' || !Bag.has('coffee')) return;
    const m = Bag.coffeeMeta || {};
    const by = (typeof Own !== 'undefined' && Own.L ? footOf(Own.L, o, Own.ys) : 0) + .06 * (scaleOf(o)?.[1] ?? 1);
    this.binTrash.push({f: o.f || 0, x: o.x + (random() - .5) * .08, v: o.v + (random() - .5) * .08, y: by, h: random() * PI * 2, cupType: m.cupType || 'paper'});
    while (this.binTrash.length > 12) this.binTrash.shift();
    Bag.drop('coffee');
    if (typeof Folk !== 'undefined' && Folk.errand === 'carry') Folk.errand = 'coffee';
    this.tone(190, 95, .09, .065, 'triangle');
    this.burst(.12, 820, 380, .055, 1.2, .05);
  },
  throwCup(w) {
    if (!w || typeof Bag === 'undefined' || Bag.held !== 'coffee') return false;
    const m = Bag.coffeeMeta || {};
    const cupType = m.cupType || 'paper';
    const drink = m.drink === 'water' ? 'water' : m.drink === 'tea' ? 'tea' : 'coffee';
    const roast = m.roast || '';
    const fill = cl(m.fill ?? 0, 0, 1);
    const fromBoss = !!m.fromBoss;
    Bag.drop('coffee');
    if (typeof Folk !== 'undefined' && Folk.errand === 'carry') Folk.errand = 'coffee';
    const sn = sin(w.h), cs = cos(w.h);
    this.litterCups.push({
      f: w.f || 0,
      x: w.x + sn * .34 + cs * .12,
      y: w.y + 1.15,
      v: w.v + cs * .34 - sn * .12,
      vx: sn * 3.1,
      vy: 1.05,
      vv: cs * 3.1,
      h: w.h + (random() - .5) * .6,
      spin: 0,
      cupType, drink, roast, fill, fromBoss,
      landed: false, scoldedBy: '', scoldAt: 0, reminded: false, resolved: false,
    });
    while (this.litterCups.length > this.MAX_LITTER) this.litterCups.shift();
    this.burst(.08, 700, 320, .035, 1.3);
    return true;
  },
  findSecondFloorWitness(c, w) {
    if (!c || !w || c.f !== 2 || (typeof Haunt !== 'undefined' && Haunt.on)) return null;
    if (typeof Folk === 'undefined' || !Array.isArray(Folk.all)) return null;
    let best = null, bd = 11.5;
    for (const p of Folk.all) {
      if (!p || p.off || (p.f ?? 0) !== 2 || abs((p.y ?? 0) - c.y) >= 1.3) continue;
      const d = hypot(p.x - w.x, p.v - w.v), dc = hypot(p.x - c.x, p.v - c.v), md = min(d, dc);
      if (md >= bd) continue;
      if (Folk.blocked?.(w, p.x, p.v, p.y)) continue;
      if (Folk.blocked?.({x: c.x, v: c.v, y: c.y, f: c.f}, p.x, p.v, p.y)) continue;
      const aware = Folk.canSee?.(p, w, -.12) || Folk.canSee?.(p, {x: c.x, v: c.v, y: c.y, f: c.f}, -.12) || d < 3.4;
      if (!aware) continue;
      bd = md; best = p;
    }
    return best;
  },
  tickLitterCups(dt, w) {
    if (!this.litterCups.length) return;
    const pick = a => a[floor(random() * a.length)];
    for (let i = this.litterCups.length - 1; i >= 0; i--) {
      const c = this.litterCups[i];
      if (!c.landed) {
        const nx = c.x + c.vx * dt, nv = c.v + c.vv * dt, ny = c.y + c.vy * dt;
        c.vy -= 9.8 * dt;
        c.spin += dt * 7.5;
        const wy = max(c.y, (typeof Own !== 'undefined' ? (Own.ys?.[c.f] ?? 0) : 0) + .2);
        if (typeof Own !== 'undefined' && Own.place?.hit && Own.place.hit(nx, nv, .08, wy, .2)) {
          c.vx *= -.35; c.vv *= -.35;
        } else {
          c.x = nx; c.v = nv;
        }
        const floorY = typeof Own !== 'undefined' && Own.place?.ground ? Own.place.ground(c.x, c.v, c.y) : (typeof Own !== 'undefined' ? (Own.ys?.[c.f] ?? 0) : 0);
        if (ny <= floorY + .035) {
          const bin = typeof Own !== 'undefined' && Own.L ? Own.L.objects.find(o => o.f === c.f && (o.m === 'bin' || o.m === 'bins') && hypot(o.x - c.x, o.v - c.v) < .48) : null;
          if (bin) {
            this.litterCups.splice(i, 1);
            const by = (typeof Own !== 'undefined' && Own.L ? footOf(Own.L, bin, Own.ys) : floorY) + .06 * (scaleOf(bin)?.[1] ?? 1);
            this.binTrash.push({f: bin.f || 0, x: bin.x + (random() - .5) * .08, v: bin.v + (random() - .5) * .08, y: by, h: random() * PI * 2, cupType: c.cupType || 'paper'});
            while (this.binTrash.length > 12) this.binTrash.shift();
            this.tone(190, 95, .09, .065, 'triangle');
            this.burst(.12, 820, 380, .055, 1.2, .05);
            continue;
          }
          c.y = floorY; c.landed = true; c.vx = c.vv = c.vy = 0;
          this.tone(240, 120, .07, .055, 'triangle');
          this.burst(.09, 980, 420, .05, 1.4);
          if (typeof Haunt !== 'undefined' && Haunt.on && typeof Trap !== 'undefined') Trap.hear?.(c.x, c.v, c.f);
          if (c.fill > .05) {
            this.spills.push({f: c.f, x: c.x, y: floorY, v: c.v, r: .12 + random() * .04, h: c.h, drink: c.drink, cupType: c.cupType, ruined: false, shattered: false, life: 42});
            while (this.spills.length > (this.MAX_SPILLS || 6)) this.spills.shift();
            c.fill = 0;
          }
          if (c.f === 2 && w) {
            const wit = this.findSecondFloorWitness(c, w);
            if (wit) {
              c.scoldedBy = wit.id; c.scoldAt = this.t;
              wit.to = atan2(w.x - wit.x, w.v - wit.v);
              wit.held = max(wit.held || 0, 4.5);
              const line = wit.id === 'Director'
                ? pick(['Excuse me — pick that cup up and put it in the dustbin.', 'Don’t throw cups on the floor up here. Pick it up and put it in the bin.'])
                : pick(['Hey — pick that up and throw it in the dustbin, please.', 'Don’t leave your cup on the floor here. Pick it up and put it in the bin.', 'Excuse me, pick that cup up. The dustbin is right near the toilet.', 'Hey! Pick up that cup and throw it in the dustbin.']);
              if (typeof Folk !== 'undefined' && !Folk.with && !Folk.now) Folk.say([wit.name, line]);
            }
          }
        } else {
          c.y = ny;
        }
      } else if (c.f === 2 && c.scoldedBy && !c.reminded && this.t - c.scoldAt > 3.2 && w && w.f === 2 && !(typeof Haunt !== 'undefined' && Haunt.on)) {
        if (hypot(w.x - c.x, w.v - c.v) > 3.6 && typeof Folk !== 'undefined') {
          const p = Folk.by?.[c.scoldedBy];
          if (p && !p.off && (p.f ?? 0) === 2 && hypot(p.x - w.x, p.v - w.v) < 11.5 && !Folk.blocked?.(w, p.x, p.v, p.y)) {
            c.reminded = true;
            p.to = atan2(w.x - p.x, w.v - p.v);
            if (!Folk.with && !Folk.now) Folk.say([p.name, pick(['Hey, I’m talking to you — pick up that cup!', 'Don’t walk away, put that cup in the dustbin.'])]);
          }
        }
      }
    }
  },
  pickLitterCup(c, w) {
    const i = this.litterCups.indexOf(c);
    if (i < 0) return;
    this.litterCups.splice(i, 1);
    if (typeof Bag !== 'undefined' && Bag.takeCoffee) {
      Bag.takeCoffee(c.cupType, {drink: c.drink, roast: c.roast, fill: 0, sipped: true, fromBoss: c.fromBoss});
    }
    this.tone(480, 640, .06, .04, 'sine');
    if (c.scoldedBy && c.f === 2 && w && typeof Folk !== 'undefined' && !Folk.with && !Folk.now) {
      const p = Folk.by?.[c.scoldedBy];
      if (p && !p.off && (p.f ?? 0) === 2 && hypot(p.x - w.x, p.v - w.v) < 10 && !Folk.blocked?.(w, p.x, p.v, p.y)) {
        p.to = atan2(w.x - p.x, w.v - p.v);
        const pick = a => a[floor(random() * a.length)];
        Folk.say([p.name, pick(['Good. Dustbin’s down near the toilet.', 'Thank you. Put it in the bin.'])]);
      }
    }
  },
  findNpcDesks() {
    if (typeof Own === 'undefined' || !Own.L || typeof Folk === 'undefined') return [];
    if (this.npcDesks && this.npcDesksOf === Own.L) return this.npcDesks;
    this.npcDesksOf = Own.L;
    const spots = [
      ['Joy', 'sw'], ['Mampi', 'nw'], ['Bikram', 'front'], ['Pintu', 'ne'],
      ['Rupa', 'desk'], ['Hradhe', 'langOffice'], ['Mr. Saha', 'books'],
      ['Director', 'boss'], ['Officer', 'office2'], ['Officer 2', 'office1'], ['Officer 3', 'office3'],
    ];
    const deskRe = /^(desk|readingdesk|frontdesk|blackdesk|pcdesk|boarddesk)$/;
    const out = [];
    for (const [npcId, spot] of spots) {
      const pt = Folk.AT?.[spot]; if (!pt) continue;
      const [ax, av, , f = 0] = pt;
      let best = null, bd = 2.1;
      for (const o of Own.L.objects) {
        if (o.f !== f || !deskRe.test(o.m)) continue;
        const d = hypot(o.x - ax, o.v - av);
        if (d < bd) { bd = d; best = o; }
      }
      if (!best) continue;
      const [cx, cv] = local(best, .34, .10);
      const y = footOf(Own.L, best, Own.ys) + .76;
      const name = Folk.by?.[npcId]?.name || npcId;
      out.push({npcId, name, f, x: cx, y, v: cv, h: best.r * RAD});
    }
    return this.npcDesks = out;
  },
  placeOnDesk(d, w) {
    if (typeof Bag === 'undefined' || Bag.held !== 'coffee') return;
    const m = Bag.coffeeMeta || {};
    const fill = m.fill ?? 1;
    const sipped = !!m.sipped || fill < .92;
    this.deskCups.push({
      id: Date.now() + random(),
      npcId: d.npcId, name: d.name, f: d.f,
      x: d.x, y: d.y, v: d.v, h: d.h,
      cupType: m.cupType || 'paper',
      drink: m.drink === 'water' ? 'water' : m.drink === 'tea' ? 'tea' : 'coffee',
      roast: m.roast || '',
      fill, sipped,
      state: 'placed', msgMode: '', noticeIn: 14 + random() * 12,
    });
    Bag.drop('coffee');
    if (typeof Folk !== 'undefined' && Folk.errand === 'carry') Folk.errand = 'coffee';
    this.tone(420, 260, .06, .04, 'sine');
  },
  takeDeskCup(cup, w) {
    const i = this.deskCups.indexOf(cup);
    if (i < 0) return;
    this.deskCups.splice(i, 1);
    if (typeof Bag !== 'undefined' && Bag.takeCoffee) {
      Bag.takeCoffee(cup.cupType, {drink: cup.drink, roast: cup.roast, fill: cup.fill, sipped: cup.sipped});
    }
    this.tone(520, 680, .06, .04, 'sine');
    const p = typeof Folk !== 'undefined' ? Folk.by?.[cup.npcId] : null;
    if (p && !p.off && p.f === w.f && hypot(p.x - w.x, p.v - w.v) < 5.8 && (typeof Own === 'undefined' || Own.clearLine(p.x, p.v, w.x, w.v, p.y + 1.25))) {
      p.to = atan2(w.x - p.x, w.v - p.v);
      let line = '';
      if (cup.msgMode === 'group') {
        const opts = [
          'Oh, so it was YOU, you piece of shit!',
          'Wait — it was you?! You piece of shit, leaving your used cup on my desk!',
          'Aha, so you’re the piece of shit who dumped that on my table!',
        ];
        line = opts[floor(random() * opts.length)];
        this.pendingMsgs.push({t: 3.5, kind: 'group', from: cup.name, text: 'Update: caught the culprit in my room.'});
      } else if (cup.msgMode === 'dm') {
        const opts = [
          'Hope you don’t do that again, Mr.',
          'Yeah, take it. Hope you don’t do that again, Mr.',
          'Throw it in a bin. Hope you don’t pull that again, Mr.',
        ];
        line = opts[floor(random() * opts.length)];
      } else if (cup.msgMode === 'thanks') {
        line = 'Hey! I was about to drink that!';
      } else if (cup.state === 'placed' && cup.sipped) {
        line = 'Wait — were you just leaving your used cup on my table?';
      }
      if (line && !Folk.with && !Folk.now) Folk.say([p.name, line]);
    }
  },
  tickDeskCups(dt, w) {
    if (typeof Haunt !== 'undefined' && Haunt.on) return;
    if (typeof Desk === 'undefined') return;
    for (let i = this.pendingMsgs.length - 1; i >= 0; i--) {
      const m = this.pendingMsgs[i];
      if ((m.t -= dt) <= 0) {
        this.pendingMsgs.splice(i, 1);
        if (m.kind === 'group') Desk.pushGroup?.(m.from, m.text);
        else Desk.pushNpcDm?.(m.npcId, m.from, m.text);
      }
    }
    const pick = a => a[floor(random() * a.length)];
    for (const cup of this.deskCups) {
      if (cup.state !== 'placed') continue;
      cup.noticeIn -= dt;
      const far = w.f !== cup.f || hypot(w.x - cup.x, w.v - cup.v) > 3.2;
      if ((cup.noticeIn <= 0 && far) || cup.noticeIn <= -10) {
        cup.state = 'noticed';
        if (!cup.sipped && cup.fill >= .92) {
          cup.msgMode = 'thanks';
          const line = cup.drink === 'water'
            ? pick(['hey thanks for the water!', 'oh thanks, needed water'])
            : cup.drink === 'tea'
              ? pick(['hey thanks for the tea!', 'oh nice, thanks for leaving tea on my table'])
              : pick(['hey thanks for the coffee!', 'thanks for the coffee, needed this']);
          Desk.pushNpcDm?.(cup.npcId, cup.name, line);
        } else {
          cup.msgMode = random() < .55 ? 'group' : 'dm';
          const empty = cup.fill <= .05;
          if (cup.msgMode === 'group') {
            const msg = empty
              ? pick([`who left their empty ${cup.drink} cup on my table??`, 'my desk is not a dustbin. whose empty cup is this'])
              : pick(['who drank half of this and kept their cup on my table??', `seriously who drank half a ${cup.drink} and dumped the cup on my desk`]);
            Desk.pushGroup?.(cup.name, msg);
            const others = ['Joy', 'Mampi', 'Pintu', 'Dipu'].filter(n => n !== cup.npcId);
            const who = pick(others);
            this.pendingMsgs.push({t: 4.5, kind: 'group', from: who, text: pick(['wasn’t me', 'classic', 'check who just came from the pantry'])});
          } else {
            const msg = empty
              ? pick(['bro come pick up your used cup from my desk, my table isn’t a bin', `warning you — don’t dump your empty ${cup.drink} cup on my table again`])
              : pick(['hey don’t leave your half-drunk cup on my table again', 'bro come pick up your used cup from my desk, my table isn’t a bin', `warning you — don’t dump your ${cup.drink} cup on my table again`]);
            Desk.pushNpcDm?.(cup.npcId, cup.name, msg);
          }
        }
      }
    }
  },

  /** Spill-on-fall hook invoked from Sprint.trip() BEFORE dropItems(). */
  onFall(w) {
    if (!w || typeof Bag === 'undefined' || !Bag.has('coffee') || Bag.held !== 'coffee') return null;
    const m = Bag.coffeeMeta || {};
    if ((m.fill ?? 0) <= .05) return null;
    const drink = m.drink === 'water' ? 'water' : m.drink === 'tea' ? 'tea' : 'coffee';
    const cupType = m.cupType || 'paper';
    const fx = w.x + sin(w.h) * .36, fv = w.v + cos(w.h) * .36;
    const y = (typeof Own !== 'undefined' && Own.on && Own.place) ? Own.place.ground(fx, fv, w.y + .3) : (w.y || 0);
    const makeShards = () => Array.from({length: 7}, (_, i) => {
      const a = (i / 7) * PI * 2 + random() * .55, d = .10 + random() * .16;
      return {dx: cos(a) * d, dv: sin(a) * d, w: .022 + random() * .022, d: .018 + random() * .018, h: .006 + random() * .006, rot: random() * PI * 2};
    });
    const addSpill = (r, ruined = false, shattered = false) => {
      this.spills.push({x: fx, y, v: fv, f: w.f || 0, r, h: random() * PI * 2, life: 34, drink, cupType, ruined, shattered, shards: shattered ? makeShards() : null});
      while (this.spills.length > this.MAX_SPILLS) this.spills.shift();
    };
    const night = typeof Haunt !== 'undefined' && Haunt.on;
    if (cupType === 'takeaway' && !m.lidPopped) {
      m.lidPopped = true;
      m.fill = max(0, (m.fill ?? 1) - .25);
      addSpill(.09 + random() * .03, false, false);
      this.burst(.16, 1100, 380, .09, 1.2);
      if (night && typeof Trap !== 'undefined') Trap.hear(w.x, w.v, w.f || 0);
      this.say('Whoa — lid barely saved it.', night);
      return 'splash';
    }
    const isCeramic = cupType === 'mug' || cupType === 'espresso';
    // Ruined spill/shatter: discard immediately BEFORE Sprint.dropItems() so player CANNOT pick it up again!
    addSpill(.19 + random() * .06, true, isCeramic);
    if (isCeramic) {
      this.shatterSound();
      if (night && typeof Trap !== 'undefined') Trap.hear(w.x, w.v, w.f || 0);
      this.say(night ? 'Loud shatter. Hope she didn’t hear that.' : cupType === 'mug' ? 'Great. Shattered the Boss’s mug.' : 'That porcelain cup is in pieces now.', night);
    } else {
      this.burst(.24, 1050, 290, .13, 1.0);
      if (night && typeof Trap !== 'undefined') Trap.hear(w.x, w.v, w.f || 0);
      this.say(night ? 'Spilled it. Hope that didn’t echo.' : `Ah, spilled all my ${drink}.`, night);
    }
    if (typeof Folk !== 'undefined' && Folk.errand === 'carry') Folk.errand = 'coffee';
    Bag.drop('coffee');
    return isCeramic ? 'shatter' : 'spill';
  },

  /** Sway amount (radians pitch) for the sheer white pantry curtain. */
  curtainSway(o, t) {
    if (typeof Haunt !== 'undefined' && Haunt.calm) return 0;
    if (typeof Haunt !== 'undefined' && Haunt.on) {
      const w = typeof App !== 'undefined' ? App.you : null;
      const d = w && w.f === this.FLOOR ? hypot(w.x - this.DOOR_AT[0], w.v - this.DOOR_AT[1]) : 99;
      if (d < 2.4) return sin(t * .9) * .018;
      // Billows outward toward the east corridor as if someone just slipped through.
      return .14 + .09 * sin(t * 1.45) + .04 * sin(t * 2.9);
    }
    return sin(t * 1.15) * .045 + .018 * sin(t * 2.3);
  },

  tick(dt, w) {
    this.t += dt;
    if (this.sipCd > 0) this.sipCd = max(0, this.sipCd - dt);
    if (this.aimT > 0 && (this.aimT -= dt) <= 0) this.aimId = '';
    if (this.buffT > 0) {
      this.buffT = max(0, this.buffT - dt);
      if (typeof Sprint !== 'undefined' && Sprint.down <= 0 && Sprint.val < 1) {
        Sprint.val = min(1, Sprint.val + dt * .055);
      }
    }
    if (this.focusBuffT > 0) {
      this.focusBuffT = max(0, this.focusBuffT - dt);
      if (typeof Badminton !== 'undefined' && Badminton.play?.focusCd > 0) Badminton.play.focusCd = max(0, Badminton.play.focusCd - dt * .45);
      if (typeof Volleyball !== 'undefined' && Volleyball.play?.focusCd > 0) Volleyball.play.focusCd = max(0, Volleyball.play.focusCd - dt * .45);
    }
    if (typeof Bag !== 'undefined') Bag.tickSip?.(dt);
    this.tickDeskCups(dt, w);
    this.tickLitterCups(dt, w);
    // Return counter tools automatically if player walks away from the Executive Pantry
    if (this.heldTool && w && (w.f !== this.FLOOR || hypot(w.x + 19.75, w.v - 12.6) > 4.6)) {
      if (this.pfState === 'held') this.pfState = 'mat';
      this.heldTool = ''; this.heldBean = '';
    }
    // Decay puddles & shards oldest-first
    if (this.spills.length) {
      for (let i = 0; i < this.spills.length; i++) this.spills[i].life -= dt * (i === 0 ? 1.05 : .30);
      while (this.spills.length && this.spills[0].life <= 0) this.spills.shift();
    }
    if (this.pourBeansT > 0) this.pourBeansT = max(0, this.pourBeansT - dt);
    if (this.doseAnimT > 0) {
      this.doseAnimT = max(0, this.doseAnimT - dt);
      this.pfDose = min(1, this.pfDose + dt * .82);
    }
    if (this.tampAnimT > 0) this.tampAnimT = max(0, this.tampAnimT - dt);
    if (this.pfState === 'locked' && this.lockAnimT < 1) this.lockAnimT = min(1, this.lockAnimT + dt * 2.8);

    // Grinder vibrating cycle
    if (this.grindingT > 0) {
      this.grindingT = max(0, this.grindingT - dt);
      if (this.grindingT === 0) {
        this.groundBean = this.hopperBean;
        this.hopperBean = '';
        this.stopAudio();
        this.tone(720, 920, .09, .04, 'sine');
      }
    }
    // Brew shot cycle & live pressure dial
    if (this.flushT > 0) {
      this.flushT = max(0, this.flushT - dt);
      this.pressure = min(.55, this.pressure + dt * 1.4);
    } else if (this.brewT > 0) {
      this.brewT = max(0, this.brewT - dt);
      this.pressure = min(1, this.pressure + dt * .95);
      if (this.brewT === 0) {
        this.brewed = true;
        this.tone(760, 1040, .12, .045, 'sine');
      }
    } else if (this.ghostHissT <= 0) {
      this.pressure = max(0, this.pressure - dt * .9);
    }
    // Steam wand cycle & purge
    if (this.steamT > 0) {
      this.steamT = max(0, this.steamT - dt);
      if (this.steamT === 0) {
        this.frothed = true;
        this.stopAudio();
        this.tone(820, 1080, .12, .045, 'sine');
      }
    }
    if (this.purgeT > 0) {
      this.purgeT = max(0, this.purgeT - dt);
      if (this.purgeT === 0) this.stopAudio();
    }

    // Machine 1 automatic pour
    if (this.autoOn) {
      this.autoPour += dt / 2.4;
      if (this.autoPour >= 1) {
        this.autoOn = false; this.autoPour = 0;
        this.tone(760, 1040, .12, .05, 'sine');
        if (typeof Bag !== 'undefined' && Bag.takeCoffee) Bag.takeCoffee('paper', {fromBoss: true, drink: this.autoDrink});
        if (typeof Folk !== 'undefined' && Folk.errand === 'coffee' && this.autoDrink !== 'tea') {
          Folk.errand = 'carry';
          this.say('Down to Tuli before it cools.');
        }
      }
    }
    // Floor 1 & 2 water cooler fill
    if (this.waterOn) {
      this.waterPour += dt / 1.6;
      if (this.waterPour >= 1) {
        this.waterOn = false; this.waterPour = 0;
        this.tone(680, 920, .09, .04, 'sine');
        if (typeof Bag !== 'undefined' && Bag.takeCoffee) Bag.takeCoffee('water', {drink: 'water', fill: 1});
      }
    }
    // Midnight self-triggering steam wand hiss once per night as player passes Executive Pantry doorway.
    if (typeof Haunt !== 'undefined' && Haunt.on && w && w.f === this.FLOOR) {
      const dd = hypot(w.x - this.DOOR_AT[0], w.v - this.DOOR_AT[1]);
      if (!this.ghostHissDone && dd < 3.6) {
        this.ghostHissDone = true; this.ghostHissT = 1.25;
        this.burst(1.2, 3400, 1900, .11, .9);
        this.say('Was that… the coffee machine?', true);
      }
      if (dd < 4.5 && !this.ghostCurtainGone) this.ghostCurtainGone = true;
      if (!this.cupsSaid && hypot(w.x + 18.85, w.v - 12.66) < 1.9 && abs(ang(atan2(-18.85 - w.x, 12.66 - w.v) - w.h)) < .9) {
        this.cupsSaid = true;
        this.say('Four cups. One is still warm.', true);
      }
    }
    if (this.ghostHissT > 0) {
      this.ghostHissT = max(0, this.ghostHissT - dt);
      this.pressure = this.ghostHissT > .25 ? min(1, this.pressure + dt * 4.5) : max(0, this.pressure - dt * 2.2);
    }
  },

  /** Build all diegetic 3D world prompts — zero modal panels, only subtle #smash label over the aimed prop. */
  offers(w, try_) {
    if (!w) return;
    if (w.f === this.FLOOR && hypot(w.x + 19.6, w.v - 12.2) < 4.2) {
      const y = w.y, cy = y + this.COUNTER_Y;
      const aimTry = (id, x, v, dy, far, text, fn) => {
        try_(x, v, y, far, {p: [x, cy + dy, v], text, do: () => { this.setAim(id); fn(); }});
        // Mark aimed highlight gently when player looks right at this object
        const d = hypot(x - w.x, v - w.v);
        if (d < far && abs(ang(atan2(x - w.x, v - w.v) - w.h)) < .26) this.setAim(id);
      };

      // 3 Bean bags (Xtarbuks, Xestle, Xontinental)
      for (const b of Object.values(this.BEANS)) {
        aimTry(b.id, b.pos[0], b.pos[1], .20, 1.95, `Scoop ${b.name} beans`, () => this.scoopBean(b.id));
      }
      // Burr Grinder
      const gTxt = this.grindingT > 0 ? 'Grinding…'
        : this.heldTool === 'beans' ? 'Pour beans into grinder'
        : this.pfState === 'held' && this.groundBean && this.pfDose < .95 ? 'Dose grounds into portafilter'
        : this.hopperBean && !this.groundBean ? 'Grind beans'
        : 'Grinder';
      const gFn = this.heldTool === 'beans' ? () => this.pourBeans()
        : this.pfState === 'held' && this.groundBean && this.pfDose < .95 ? () => this.dosePortafilter()
        : () => this.startGrind();
      aimTry('grinder', this.GRIND_AT[0], this.GRIND_AT[1], .30, 1.95, gTxt, gFn);

      // Portafilter on tamping mat (or put back if holding empty)
      if (this.pfState === 'mat') {
        aimTry('portafilter', this.MAT_AT[0], this.MAT_AT[1], .08, 1.85, 'Take portafilter', () => this.takePortafilter());
      } else if (this.pfState === 'held' && this.pfDose < .05) {
        aimTry('portafilter', this.MAT_AT[0], this.MAT_AT[1], .08, 1.85, 'Set portafilter down', () => this.putDownPortafilter());
      }

      // Tamper on mat
      if (this.pfState === 'held' && this.pfDose >= .95 && !this.pfTamped) {
        aimTry('tamper', this.TAMPER_AT[0], this.TAMPER_AT[1], .12, 1.85, 'Tamp coffee puck', () => this.tampPortafilter());
      }

      // Group head (lock portafilter OR knock out spent puck)
      if (this.pfState === 'held') {
        aimTry('grouphead', this.GROUP_AT[0], this.GROUP_AT[1], .28, 1.9, 'Lock portafilter', () => this.lockPortafilter());
      } else if (this.pfState === 'locked' && this.brewed && !this.trayCup && this.brewT <= 0) {
        aimTry('grouphead', this.GROUP_AT[0], this.GROUP_AT[1], .28, 1.9, 'Knock out spent puck', () => this.knockOutPuck());
      }

      // 3 Individual selectable physical cups (Espresso Cup, Coffee Mug, Takeaway Cup)
      for (const c of Object.values(this.CUPS)) {
        if (this.trayCup === c.id && this.brewed) continue;
        aimTry('cup_' + c.id, c.pos[0], c.pos[1], .14, 1.95, this.trayCup === c.id ? `Return ${c.name}` : `Place ${c.name}`, () => this.placeCup(c.id));
      }

      // Finished cup on drip tray
      if (this.trayCup && this.brewed && this.brewT <= 0 && this.steamT <= 0) {
        aimTry('traycup', this.GROUP_AT[0], this.GROUP_AT[1] - .02, .16, 1.95, `Take ${this.CUPS[this.trayCup]?.name || 'coffee'}`, () => this.takeTrayCup());
      }

      // Shot button
      const sTxt = this.brewT > 0 ? 'Pulling shot…'
        : this.pfState !== 'locked' ? 'Preheat flush'
        : !this.trayCup ? 'Flush shot'
        : 'Pull espresso shot';
      aimTry('shotbtn', this.SHOT_AT[0], this.SHOT_AT[1], .09, 1.9, sTxt, () => this.pullShot());

      // Steam wand / milk pitcher
      const wTxt = this.steamT > 0 ? 'Steaming milk…'
        : (this.brewed && this.trayCup && this.trayCup !== 'espresso' && !this.frothed) ? 'Steam milk'
        : 'Purge steam wand';
      aimTry('steamwand', this.WAND_AT[0], this.WAND_AT[1], .22, 1.9, wTxt, () => this.steamWand());

      // Machine 1: 1-click coffee or tea
      aimTry('auto_coffee', this.AUTO_AT[0] - .11, this.AUTO_AT[1], .30, 1.9, this.autoOn ? 'Brewing…' : 'Get coffee', () => this.startAuto(w, 'coffee'));
      aimTry('auto_tea', this.AUTO_AT[0] + .11, this.AUTO_AT[1], .30, 1.9, this.autoOn ? 'Brewing…' : 'Get tea', () => this.startAuto(w, 'tea'));
    }

    // Toss held cup into any nearby dustbin (full, half-drunk, or empty)
    if (typeof Bag !== 'undefined' && Bag.has('coffee') && Bag.held === 'coffee' && typeof Own !== 'undefined' && Own.L) {
      for (const o of Own.L.objects) {
        if (o.f !== w.f || (o.m !== 'bin' && o.m !== 'bins')) continue;
        try_(o.x, o.v, w.y, 2.1, {p: [o.x, w.y + .68, o.v], text: 'Throw cup in dustbin', do: () => this.tossInBin(o)});
      }
    }
    // Look down while holding a cup to throw it anywhere (works on PC, Touch, Controller)
    if (typeof Bag !== 'undefined' && Bag.held === 'coffee' && (w.tilt ?? 0) > .52) {
      const tx = w.x + sin(w.h) * .85, tv = w.v + cos(w.h) * .85;
      try_(tx, tv, w.y, 1.5, {p: [tx, w.y + .18, tv], text: 'Throw cup', do: () => this.throwCup(w)});
    }
    // Pick up any landed thrown cup on this floor
    if (typeof Bag !== 'undefined' && !Bag.has('coffee')) {
      for (const c of this.litterCups) {
        if (!c.landed || c.f !== w.f) continue;
        try_(c.x, c.v, w.y, 2.1, {p: [c.x, c.y + .14, c.v], text: 'Pick up cup', do: () => this.pickLitterCup(c, w)});
      }
    }
    // Water cooler plain white cups (ONLY usable on 1st and 2nd floor; ground floor cups are torn/crushed)
    if (w.f === 1 || w.f === 2) {
      const hasCup = typeof Bag !== 'undefined' && Bag.has('coffee');
      const m = Bag.coffeeMeta || {};
      const canWater = !hasCup || (m.cupType === 'water' && (m.fill ?? 0) < .95);
      if (canWater) {
        try_(-15.81, 14.19, w.y, 1.95, {p: [-15.81, w.y + 1.05, 14.19], text: this.waterOn ? 'Filling…' : (hasCup ? 'Refill water' : 'Get water'), do: () => this.startWater(w)});
      }
    }
    // Place held cup on an NPC's desk, or pick up a cup previously left on a desk
    if (!(typeof Haunt !== 'undefined' && Haunt.on)) {
      if (typeof Bag !== 'undefined' && Bag.held === 'coffee') {
        for (const d of this.findNpcDesks()) {
          if (d.f !== w.f || this.deskCups.some(c => c.npcId === d.npcId)) continue;
          try_(d.x, d.v, w.y, 2.0, {p: [d.x, d.y + .14, d.v], text: `Place cup on ${d.name}’s desk`, do: () => this.placeOnDesk(d, w)});
        }
      }
      if (typeof Bag !== 'undefined' && !Bag.has('coffee')) {
        for (const cup of this.deskCups) {
          if (cup.f !== w.f) continue;
          try_(cup.x, cup.v, w.y, 2.0, {p: [cup.x, cup.y + .14, cup.v], text: 'Take cup', do: () => this.takeDeskCup(cup, w)});
        }
      }
    }

    // Rinse empty cup at any sink or basin
    if (typeof Bag !== 'undefined' && Bag.has('coffee') && (Bag.coffeeMeta?.fill ?? 0) <= .05 && typeof Own !== 'undefined' && Own.L) {
      for (const o of Own.L.objects) {
        if (o.f !== w.f || (o.m !== 'kitchensink' && !/^basins?$/.test(o.m))) continue;
        try_(o.x, o.v, w.y, 1.85, {p: [o.x, w.y + .95, o.v], text: 'Rinse empty cup', do: () => this.rinse()});
      }
    }
  },
  nightOffer(w, at) {
    if (!w || w.f !== this.FLOOR || hypot(w.x + 19.6, w.v - 12.2) > 4.2) return null;
    const cy = w.y + this.COUNTER_Y;
    for (const b of Object.values(this.BEANS)) {
      if (at(b.pos[0], b.pos[1], 1.85, .85)) { this.setAim(b.id); return {p: [b.pos[0], cy + .20, b.pos[1]], text: `Scoop ${b.name} beans`, do: () => this.scoopBean(b.id)}; }
    }
    if (at(this.GRIND_AT[0], this.GRIND_AT[1], 1.9, .9)) {
      this.setAim('grinder');
      if (this.heldTool === 'beans') return {p: [this.GRIND_AT[0], cy + .30, this.GRIND_AT[1]], text: 'Pour beans into grinder', do: () => this.pourBeans()};
      if (this.pfState === 'held' && this.groundBean && this.pfDose < .95) return {p: [this.GRIND_AT[0], cy + .30, this.GRIND_AT[1]], text: 'Dose grounds into portafilter', do: () => this.dosePortafilter()};
      if (this.hopperBean && !this.groundBean) return {p: [this.GRIND_AT[0], cy + .30, this.GRIND_AT[1]], text: 'Grind beans', do: () => this.startGrind()};
    }
    if (this.pfState === 'mat' && at(this.MAT_AT[0], this.MAT_AT[1], 1.8, .9)) { this.setAim('portafilter'); return {p: [this.MAT_AT[0], cy + .08, this.MAT_AT[1]], text: 'Take portafilter', do: () => this.takePortafilter()}; }
    if (this.pfState === 'held' && this.pfDose >= .95 && !this.pfTamped && at(this.TAMPER_AT[0], this.TAMPER_AT[1], 1.85, .9)) { this.setAim('tamper'); return {p: [this.TAMPER_AT[0], cy + .12, this.TAMPER_AT[1]], text: 'Tamp coffee puck', do: () => this.tampPortafilter()}; }
    if (this.pfState === 'held' && at(this.GROUP_AT[0], this.GROUP_AT[1], 1.9, .9)) { this.setAim('grouphead'); return {p: [this.GROUP_AT[0], cy + .28, this.GROUP_AT[1]], text: 'Lock portafilter', do: () => this.lockPortafilter()}; }
    for (const c of Object.values(this.CUPS)) {
      if (this.trayCup === c.id && this.brewed) continue;
      if (at(c.pos[0], c.pos[1], 1.85, .85)) { this.setAim('cup_' + c.id); return {p: [c.pos[0], cy + .14, c.pos[1]], text: `Place ${c.name}`, do: () => this.placeCup(c.id)}; }
    }
    if (this.trayCup && this.brewed && this.brewT <= 0 && at(this.GROUP_AT[0], this.GROUP_AT[1], 1.9, .9)) { this.setAim('traycup'); return {p: [this.GROUP_AT[0], cy + .16, this.GROUP_AT[1] - .02], text: `Take ${this.CUPS[this.trayCup]?.name || 'coffee'}`, do: () => this.takeTrayCup()}; }
    if (at(this.SHOT_AT[0], this.SHOT_AT[1], 1.85, .9) && this.pfState === 'locked' && this.trayCup && !this.brewed) { this.setAim('shotbtn'); return {p: [this.SHOT_AT[0], cy + .09, this.SHOT_AT[1]], text: 'Pull espresso shot', do: () => this.pullShot()}; }
    if (at(this.WAND_AT[0], this.WAND_AT[1], 1.85, .9)) { this.setAim('steamwand'); return {p: [this.WAND_AT[0], cy + .22, this.WAND_AT[1]], text: 'Purge steam wand', do: () => this.steamWand()}; }
    if (at(this.AUTO_AT[0], this.AUTO_AT[1], 1.8, .9)) { this.setAim('auto_coffee'); return {p: [this.AUTO_AT[0], cy + .30, this.AUTO_AT[1]], text: 'Check dispenser', do: () => this.startAuto(w, 'coffee')}; }
    if (typeof Bag !== 'undefined' && !Bag.has('coffee')) {
      for (const c of this.litterCups) {
        if (c.landed && c.f === w.f && at(c.x, c.v, 2.1, .95)) return {p: [c.x, c.y + .14, c.v], text: 'Pick up cup', do: () => this.pickLitterCup(c, w)};
      }
    }
    return null;
  },

  bagTex(b, gl) {
    const key = 'beanBag_' + b.id;
    if (typeof Bag !== 'undefined' && Bag.decalTex) {
      return Bag.decalTex(key, gl, (g, w, h) => {
        g.fillStyle = b.hex; g.fillRect(0, 0, w, h);
        g.fillStyle = b.txtHex;
        g.fillRect(14, 18, w - 28, 6);
        g.fillRect(14, h - 24, w - 28, 6);
        g.beginPath(); g.arc(w / 2, h * .40, 42, 0, PI * 2); g.fill();
        g.fillStyle = b.hex;
        g.beginPath(); g.ellipse(w / 2, h * .40, 14, 24, -.28, 0, PI * 2); g.fill();
        g.fillStyle = b.txtHex; g.textAlign = 'center';
        g.font = '800 32px Hind,sans-serif';
        g.fillText(b.name, w / 2, h * .70);
        g.font = '600 18px Hind,sans-serif';
        g.fillText('WHOLE BEANS', w / 2, h * .82);
      });
    }
    return null;
  },

  /** Render live physical world: bean bags, mat/tamper/portafilter, cups, highlight ring, smoke/steam, shards, midnight hooks. */
  draw(r, w) {
    if (!w) return;
    r.rise = 0;

    // 1. Spilled coffee/tea/water puddles + scattered porcelain shards when a ceramic mug/espresso shatters
    this.drawDeskCups(r, w);
    this.drawCoolerCups(r, w);
    this.drawLitterCups(r, w);
    for (const t of this.binTrash) {
      if (t.f !== w.f || hypot(t.x - w.x, t.v - w.v) > 16) continue;
      const sn = sin(t.h), cs = cos(t.h);
      const body = t.cupType === 'paper' ? [.84, .15, .14] : t.cupType === 'water' ? [.95, .95, .94] : t.cupType === 'espresso' ? [.95, .95, .93] : t.cupType === 'mug' ? [.93, .91, .87] : [.90, .86, .77];
      r.bar([t.x - cs * .035, t.y + .02, t.v - sn * .035], [t.x + cs * .045, t.y + .09, t.v + sn * .045], .028, body, .036);
    }
    for (const s of this.spills) {
      if (s.f !== w.f || hypot(s.x - w.x, s.v - w.v) > 28) continue;
      const k = cl(s.life / 4.0, 0, 1);
      if (k <= .02) continue;
      const isTea = s.drink === 'tea', isWater = s.drink === 'water';
      const pCol = isWater ? [.74, .88, .95] : isTea ? [.48, .31, .16] : [.16, .08, .04];
      const eCol = isWater ? [.92, .97, 1.0] : isTea ? [.60, .41, .23] : [.26, .14, .07];
      r.orb(s.x, s.y + .011, s.v, s.r * k, .0035, pCol, s.r * .84 * k, s.h);
      r.orb(s.x + cos(s.h) * s.r * .55, s.y + .012, s.v + sin(s.h) * s.r * .55, s.r * .38 * k, .003, eCol, s.r * .30 * k, s.h + .4);
      if (s.shattered && s.shards) {
        const sc = s.cupType === 'espresso' ? [.95, .95, .93] : [.93, .91, .87];
        for (const sh of s.shards) {
          r.cube(s.x + sh.dx * k, s.y + .005, s.v + sh.dv * k, sh.w * k, sh.h * k, sh.d * k, sh.rot, sc);
        }
        // Broken ceramic handle arc
        r.bar([s.x + .14 * k, s.y + .014, s.v - .08 * k], [s.x + .19 * k, s.y + .018, s.v - .05 * k], .008 * k, [.18, .20, .24]);
      } else if (s.ruined) {
        const sn = sin(s.h), cs = cos(s.h), cx = s.x - cs * (s.r * .95 + .07), cv = s.v - sn * (s.r * .95 + .07);
        const body = s.cupType === 'paper' ? [.84, .15, .14] : s.cupType === 'water' ? [.95, .95, .94] : [.56, .35, .20];
        const sz = .038 * k;
        r.bar([cx - cs * .045 * k, s.y + sz * .85, cv - sn * .045 * k], [cx + cs * .045 * k, s.y + sz * .95, cv + sn * .045 * k], sz * .72, body, sz);
      }
    }

    if (w.f !== this.FLOOR || typeof Own === 'undefined' || !Own.on) return;
    const baseY = (Own.ys?.[this.FLOOR] ?? 0) + this.COUNTER_Y;
    const steel = [.66, .70, .72];
    const night = typeof Haunt !== 'undefined' && Haunt.on;
    const calm = typeof Haunt !== 'undefined' && Haunt.calm;
    const [px, pv] = this.PRO_AT;

    const ring = (x, v, rad = .075, y = baseY + .004) => {
      const pulse = calm ? 1 : .92 + .10 * sin(this.t * 6.5);
      r.orb(x, y, v, rad * pulse, .003, [.96, .76, .28], rad * pulse, 0);
    };

    // 2. Three branded coffee bean pouches (Xtarbuks, Xestle, Xontinental)
    const gl = r.gl, u = r.lit?.u;
    for (const b of Object.values(this.BEANS)) {
      const [bx, bv] = b.pos;
      if (this.aimId === b.id) ring(bx, bv, .085);
      r.cube(bx, baseY, bv, .105, .19, .062, PI, b.body);
      r.cube(bx, baseY + .19, bv, .108, .022, .026, PI, b.accent);
      if (gl && u && r.quad) {
        const tex = this.bagTex(b, gl);
        if (tex) {
          gl.bindTexture(gl.TEXTURE_2D, tex);
          gl.uniformMatrix4fv(u.model, false, matrixOf(bx, baseY + .098, bv - .032, PI, 0, 0, [.092, .14, 1]));
          gl.uniform3f(u.stretch, 1, 1, 1); gl.uniform4f(u.paint, 0, 0, 0, 0);
          gl.bindVertexArray(r.quad.vao); gl.drawArrays(gl.TRIANGLES, 0, r.quad.n);
          gl.bindTexture(gl.TEXTURE_2D, r.sheet);
        }
      }
    }

    // 3. Grinder physical state: hopper fill, vibration jitter, roast smoke puffs, falling beans & powder stream
    const [gx, gv] = this.GRIND_AT;
    const gVib = (this.grindingT > 0 && !calm) ? sin(this.t * 64) * .006 : 0;
    if (this.aimId === 'grinder') ring(gx, gv, .12);
    if (this.hopperBean || this.grindingT > 0) {
      const bc = this.BEANS[this.hopperBean || 'xestle']?.col || [.17, .085, .04];
      const hFrac = this.grindingT > 0 ? this.grindingT / 2.8 : 1;
      r.orb(gx + gVib, baseY + .30 + hFrac * .045, gv + .01, .064, .028 + hFrac * .022, bc);
    }
    if (this.grindingT > 0 && !calm) {
      // Shaking housing highlight strip + rising roast dust / light smoke puffs
      r.cube(gx + gVib * 1.4, baseY + .01, gv - .01, .185, .21, .215, PI, [.18, .19, .21]);
      for (let i = 0; i < 6; i++) {
        const ph = (this.t * 1.9 + i * .17) % 1;
        r.orb(gx + sin(this.t * 4 + i * 2) * .045, baseY + .18 + ph * .34, gv - .12 - ph * .05, .026 + ph * .038, .022 + ph * .02, [.78, .73, .66]);
      }
    }
    if (this.pourBeansT > 0 && !calm) {
      const bc = this.BEANS[this.hopperBean || 'xestle']?.col || [.16, .08, .04];
      for (let i = 0; i < 5; i++) {
        const ph = (this.t * 6 + i * .2) % 1;
        r.orb(gx + sin(i * 3) * .02, baseY + .54 - ph * .20, gv + .01, .009, .007, bc);
      }
    }
    if (this.doseAnimT > 0 && !calm) {
      const bc = this.BEANS[this.pfBean || 'xestle']?.col || [.16, .08, .04];
      r.bar([gx, baseY + .14, gv - .12], [gx, baseY + .04, gv - .14], .012, bc, .022);
    }

    // 4. Tamping mat, physical portafilter (on mat OR twist-locked on group head), and tamper
    const [mx, mv] = this.MAT_AT, [tx, tv] = this.TAMPER_AT;
    r.cube(mx + .06, baseY, mv, .26, .008, .18, PI, [.11, .11, .13]);
    if (this.pfState === 'mat') {
      if (this.aimId === 'portafilter') ring(mx, mv, .085, baseY + .010);
      r.bar([mx, baseY + .012, mv], [mx, baseY + .044, mv], .032, [.78, .80, .82], .035);
      r.bar([mx + .03, baseY + .028, mv], [mx + .13, baseY + .024, mv - .08], .013, [.11, .11, .13], .010);
      if (this.pfDose > .05) {
        const bc = this.BEANS[this.pfBean || 'xestle']?.col || [.16, .08, .04];
        r.orb(mx, baseY + (this.pfTamped ? .040 : .052), mv, .029, this.pfTamped ? .008 : .018, bc);
      }
    } else if (this.pfState === 'locked') {
      const [gpx, gpv] = this.GROUP_AT;
      const a = mix(.65, 0, sm(this.lockAnimT));
      r.bar([gpx, baseY + .21, gpv], [gpx, baseY + .242, gpv], .038, [.78, .80, .82], .040);
      r.bar([gpx + sin(a) * .03, baseY + .22, gpv - cos(a) * .03], [gpx + sin(a) * .16, baseY + .205, gpv - cos(a) * .16], .014, [.11, .11, .13], .011);
    }
    if (this.aimId === 'tamper') ring(tx, tv, .055, baseY + .010);
    const tampDip = this.tampAnimT > 0 ? sin(this.tampAnimT * PI) * .045 : 0;
    r.bar([tx, baseY + .008 + tampDip, tv], [tx, baseY + .024 + tampDip, tv], .028, steel, .028);
    r.bar([tx, baseY + .024 + tampDip, tv], [tx, baseY + .095 + tampDip, tv], .014, [.36, .20, .12], .022);

    // 5. Highlight rings for group head, shot button, steam wand
    if (this.aimId === 'grouphead') ring(this.GROUP_AT[0], this.GROUP_AT[1], .075, baseY + .245);
    if (this.aimId === 'shotbtn') ring(this.SHOT_AT[0], this.SHOT_AT[1], .045, baseY + .088);
    if (this.aimId === 'steamwand') ring(this.WAND_AT[0], this.WAND_AT[1], .065, baseY + .11);

    // 6. Stainless milk pitcher next to steam wand (tilts underneath during steaming!)
    const [ptx, ptv] = this.PITCHER_AT;
    if (this.steamT > 0) {
      const wx = this.WAND_AT[0], wv = this.WAND_AT[1], wob = calm ? 0 : sin(this.t * 16) * .004;
      r.bar([wx + wob, baseY + .065, wv - .01], [wx + wob, baseY + .155, wv - .01], .038, steel, .034);
      r.bar([wx + wob, baseY + .142, wv - .01], [wx + wob, baseY + .150, wv - .01], .032, [.95, .94, .90], .032);
    } else {
      r.bar([ptx, baseY, ptv], [ptx, baseY + .10, ptv], .038, steel, .034);
      r.bar([ptx + .036, baseY + .078, ptv], [ptx + .052, baseY + .022, ptv], .007, steel);
    }

    // 7. Three selectable physical cups on the counter rack (skip whichever is currently on drip tray)
    for (const c of Object.values(this.CUPS)) {
      if (this.trayCup === c.id) continue;
      const [cx, cv] = c.pos;
      if (this.aimId === 'cup_' + c.id) ring(cx, cv, .062);
      if (c.id === 'espresso') {
        r.bar([cx, baseY, cv], [cx, baseY + .008, cv], .044, [.92, .92, .90], .050);
        r.bar([cx, baseY + .005, cv], [cx, baseY + .058, cv], .024, [.96, .96, .94], .033);
      } else if (c.id === 'mug') {
        r.bar([cx, baseY, cv], [cx, baseY + .095, cv], .034, [.93, .91, .87], .039);
        r.bar([cx, baseY + .035, cv], [cx, baseY + .055, cv], .037, [.18, .20, .24], .038);
      } else {
        r.bar([cx, baseY, cv], [cx, baseY + .112, cv], .030, [.91, .87, .78], .041);
        r.bar([cx, baseY + .032, cv], [cx, baseY + .078, cv], .035, [.56, .35, .20], .038);
        r.bar([cx, baseY + .110, cv], [cx, baseY + .124, cv], .044, [.16, .14, .13], .042);
      }
    }

    // 8. Placed cup on espresso_pro drip tray + twin honey-brown pour streams + rising steam plumes!
    if (this.trayCup) {
      const cx = this.GROUP_AT[0], cv = this.GROUP_AT[1] - .01, gy = baseY + .102;
      if (this.aimId === 'traycup') ring(cx, cv, .062, gy + .002);
      const col = this.trayCup === 'espresso' ? [.96, .96, .94] : this.trayCup === 'mug' ? [.93, .91, .87] : [.91, .87, .78];
      const h = this.trayCup === 'espresso' ? .058 : this.trayCup === 'mug' ? .095 : .114;
      const r0 = this.trayCup === 'espresso' ? .024 : .032, r1 = this.trayCup === 'espresso' ? .033 : .040;
      if (this.trayCup === 'espresso') r.bar([cx, gy, cv], [cx, gy + .008, cv], .044, [.93, .93, .91], .050);
      r.bar([cx, gy + .004, cv], [cx, gy + h, cv], r0, col, r1);
      if (this.trayCup === 'takeaway') r.bar([cx, gy + .032, cv], [cx, gy + .078, cv], .036, [.56, .35, .20], .039);
      if (this.trayCup === 'mug') r.bar([cx, gy + .035, cv], [cx, gy + .055, cv], .036, [.18, .20, .24], .037);
      const fillFrac = this.brewed ? 1 : this.brewT > 0 ? cl(1 - this.brewT / 4.5, 0, 1) : 0;
      if (fillFrac > .03) {
        const bc = this.BEANS[this.brewBean || 'xestle']?.col || [.16, .08, .04];
        r.bar([cx, gy + .012 + (h - .016) * fillFrac, cv], [cx, gy + .016 + (h - .016) * fillFrac, cv], r1 * .82, this.frothed ? [.78, .66, .52] : bc, r1 * .84);
      }
      if ((this.brewed || this.brewT > 0) && !calm) {
        for (let i = 0; i < (this.brewT > 0 ? 5 : 3); i++) {
          const ph = (this.t * (this.brewT > 0 ? 1.8 : 1.0) + i * .22) % 1;
          r.orb(cx + sin(this.t * 3 + i * 2) * .022, gy + h + ph * .24, cv, .016 + ph * .026, .014 + ph * .014, [.94, .93, .91]);
        }
      }
    }
    if (this.brewT > 0 || this.flushT > 0) {
      const cx = this.GROUP_AT[0], cv = this.GROUP_AT[1] - .01;
      const sc_ = this.flushT > 0 ? [.76, .84, .88] : [.22, .10, .045];
      for (const ox of [-.013, .013]) r.bar([cx + ox, baseY + .210, cv], [cx + ox, baseY + .115, cv], .0034, sc_, .0026);
    }

    // 9. Billowing white steam jet (manual steam / purge OR midnight self-hiss!)
    if ((this.steamT > 0 || this.purgeT > 0 || this.ghostHissT > 0) && !calm) {
      const wx = this.WAND_AT[0], wv = this.WAND_AT[1], wy0 = baseY + .115;
      const n = this.steamT > 0 ? 8 : 6;
      for (let i = 0; i < n; i++) {
        const ph = (this.t * 3.6 + i / n) % 1;
        r.orb(wx + sin(i * 2.1 + this.t * 5) * .032, wy0 - .02 + ph * .22, wv - ph * .09, .022 + ph * .050, .020 + ph * .030, [.95, .94, .92]);
      }
    }

    // 10. Live water-level sight glass on espresso_pro (pale blue day, crimson-brown night)
    const wCol = night ? [.40, .06, .06] : [.56, .78, .86];
    r.cube(px - .285, baseY + .18, pv - .152, .022, night ? .058 : .074, .004, PI, wCol);

    // 11. Live rotating pressure dial needle on espresso_pro front
    const dx = px + .285, dy = baseY + .185, dv = pv - .157;
    const jitter = !calm && (this.brewT > 0 || this.steamT > 0) ? sin(this.t * 36) * .09 : 0;
    const nAng = -2.1 + cl(this.pressure, 0, 1) * 3.9 + jitter;
    r.bar([dx, dy, dv], [dx - sin(nAng) * .028, dy + cos(nAng) * .028, dv], .0025, [.78, .12, .12], .0016);
    r.orb(dx, dy, dv, .0045, .0045, [.14, .14, .16]);

    // 12. Machine 1 live auto pour ("tea time" paper cup sitting on grate)
    if (this.autoOn) {
      const [ax, av] = this.AUTO_AT, gy = baseY + .052;
      r.bar([ax, gy, av - .13], [ax, gy + .078, av - .13], .028, [.84, .15, .14], .038);
      r.bar([ax, gy + .076, av - .13], [ax, gy + .084, av - .13], .040, [.96, .95, .92], .040);
      if (this.autoPour < .92) {
        const sc_ = this.autoDrink === 'tea' ? [.64, .43, .24] : [.16, .08, .035];
        r.bar([ax - .014, baseY + .176, av - .14], [ax - .014, gy + .072, av - .14], .003, sc_, .0025);
        r.bar([ax + .014, baseY + .176, av - .14], [ax + .014, gy + .072, av - .14], .003, sc_, .0025);
      }
    }

    // 13. Phase 5: 4 warm porcelain cups lined on Executive Pantry counter at midnight + curtain silhouette
    if (night) {
      for (let i = 0; i < 4; i++) {
        const cx = -19.05 + i * .135, cv = 12.82;
        r.bar([cx, baseY, cv], [cx, baseY + .082, cv], .028, [.93, .92, .88], .035);
        r.bar([cx, baseY + .076, cv], [cx, baseY + .082, cv], .031, i === 0 ? [.52, .48, .44] : [.20, .10, .06], .032);
        if (i === 2 && !calm) for (let j = 0; j < 2; j++) {
          const ph = (this.t * .9 + j * .5) % 1;
          r.orb(cx + sin(this.t * 2 + j) * .012, baseY + .095 + ph * .16, cv, .016 * (1 - ph * .3), .010, [.92, .92, .90]);
        }
      }
      if (!this.ghostCurtainGone && w.x > -12.5 && w.x < -2.0) {
        const sx = -17.35, sv = 11.1, sy = Own.ys?.[this.FLOOR] ?? 0;
        r.bar([sx, sy + .05, sv], [sx, sy + 1.50, sv], .16, [.06, .06, .08], .14);
        r.orb(sx, sy + 1.66, sv, .11, .13, [.06, .06, .08]);
      }
    }
  },

  drawCoolerCups(r, w) {
    if (!w || typeof Own === 'undefined' || !Own.on || !Own.L) return;
    if (hypot(w.x - this.COOLER_AT[0], w.v - this.COOLER_AT[1]) > 16) return;
    const cooler = Own.L.objects.find(o => o.m === 'cooler' && o.f === w.f);
    const baseY = cooler ? footOf(Own.L, cooler, Own.ys) : ((Own.ys?.[w.f] ?? 0) + (w.f === 0 ? .45 : 0));
    const wh = [.95, .95, .94], rim = [.97, .97, .96], shade = [.86, .87, .86];
    if (w.f === 1 || w.f === 2) {
      // Nested stack of 3 clean plain white paper cups on cooler top + 1 ready beside them
      for (let i = 0; i < 3; i++) {
        const cy = baseY + 1.30 + i * .018;
        r.bar([-15.78, cy, 14.48], [-15.78, cy + .082, 14.48], .028, wh, .038);
        r.bar([-15.78, cy + .078, 14.48], [-15.78, cy + .085, 14.48], .040, rim, .040);
      }
      r.bar([-15.92, baseY + 1.30, 14.44], [-15.92, baseY + 1.382, 14.44], .028, wh, .038);
      r.bar([-15.92, baseY + 1.378, 14.44], [-15.92, baseY + 1.385, 14.44], .040, rim, .040);
      // Filling cup on drip ledge with slight light-blue & white water stream
      if (this.waterOn && this.waterFloor === w.f) {
        const gy = baseY + .67;
        r.bar([-15.81, gy, 14.19], [-15.81, gy + .082, 14.19], .028, wh, .038);
        r.bar([-15.81, gy + .078, 14.19], [-15.81, gy + .085, 14.19], .040, rim, .040);
        if (this.waterPour < .96) {
          r.bar([-15.81, baseY + .80, 14.19], [-15.81, gy + .068, 14.19], .0042, [.74, .89, .96], .0032);
          r.bar([-15.807, baseY + .80, 14.187], [-15.807, gy + .068, 14.187], .0018, [.94, .98, 1.0], .0015);
        }
        const fH = gy + .012 + .064 * cl(this.waterPour, .08, 1);
        r.bar([-15.81, fH, 14.19], [-15.81, fH + .004, 14.19], .032, [.72, .88, .96], .034);
        r.bar([-15.826, fH + .0046, 14.178], [-15.802, fH + .0046, 14.172], .0020, [.96, .99, 1.0], .0016);
        r.bar([-15.820, fH + .0046, 14.192], [-15.798, fH + .0046, 14.184], .0014, [.96, .99, 1.0], .0012);
      }
    } else if (w.f === 0) {
      // Ground floor: unusable plain white cups — lying sideways, crushed, and torn apart
      // Top of cooler: one sideways cup + one squashed cup with torn scrap
      r.bar([-15.84, baseY + 1.33, 14.45], [-15.76, baseY + 1.336, 14.48], .027, wh, .037);
      r.bar([-15.76, baseY + 1.335, 14.48], [-15.75, baseY + 1.336, 14.485], .039, rim, .039);
      r.orb(-16.06, baseY + 1.312, 14.50, .038, .012, shade, .026, .4);
      r.cube(-16.12, baseY + 1.302, 14.44, .030, .004, .020, .9, wh);
      // Floor beside cooler: lying & torn white paper cups + scraps
      r.bar([-15.56, baseY + .026, 14.33], [-15.48, baseY + .032, 14.36], .026, wh, .036);
      r.bar([-15.48, baseY + .031, 14.36], [-15.47, baseY + .033, 14.365], .038, rim, .038);
      r.cube(-15.46, baseY + .003, 14.27, .034, .004, .022, .6, shade);
      r.orb(-16.34, baseY + .016, 14.28, .042, .014, wh, .024, -.5);
      r.cube(-16.27, baseY + .003, 14.33, .026, .004, .018, 1.1, rim);
      r.cube(-16.38, baseY + .003, 14.20, .022, .004, .014, -.8, shade);
    }
  },

  drawLitterCups(r, w) {
    if (!w || !this.litterCups.length) return;
    for (const c of this.litterCups) {
      if (c.f !== w.f || hypot(c.x - w.x, c.v - w.v) > 28) continue;
      const body = c.cupType === 'paper' ? [.84, .15, .14] : c.cupType === 'water' ? [.95, .95, .94] : c.cupType === 'espresso' ? [.96, .96, .94] : c.cupType === 'mug' ? [.93, .91, .87] : [.91, .87, .78];
      const len = c.cupType === 'espresso' ? .058 : c.cupType === 'mug' ? .095 : c.cupType === 'takeaway' ? .114 : .082;
      const r0 = c.cupType === 'espresso' ? .024 : (c.cupType === 'paper' || c.cupType === 'water') ? .028 : .032;
      const r1 = c.cupType === 'espresso' ? .033 : (c.cupType === 'paper' || c.cupType === 'water') ? .038 : .040;
      const hl = len * .5, sn = sin(c.h), cs = cos(c.h);
      let a, b;
      if (c.landed) {
        const y = c.y + r1 * .85;
        a = [c.x - cs * hl, y, c.v - sn * hl];
        b = [c.x + cs * hl, y + .006, c.v + sn * hl];
      } else {
        const sp = sin(c.spin), cp = cos(c.spin);
        a = [c.x - cs * hl * sp, c.y - hl * cp, c.v - sn * hl * sp];
        b = [c.x + cs * hl * sp, c.y + hl * cp, c.v + sn * hl * sp];
      }
      r.bar(a, b, r0, body, r1);
      const mp = (t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
      if (c.cupType === 'paper' || c.cupType === 'water') r.bar(mp(.92), mp(1.04), r1 + .002, [.96, .95, .92], r1 + .002);
      else if (c.cupType === 'mug') r.bar(mp(.36), mp(.58), mix(r0, r1, .47) + .002, [.18, .20, .24], mix(r0, r1, .58) + .002);
      else if (c.cupType === 'takeaway') r.bar(mp(.28), mp(.68), mix(r0, r1, .35) + .002, [.56, .35, .20], mix(r0, r1, .65) + .002);
    }
  },
  drawDeskCups(r, w) {
    if (!w || !this.deskCups.length) return;
    const calm = typeof Haunt !== 'undefined' && Haunt.calm;
    for (const c of this.deskCups) {
      if (c.f !== w.f || hypot(c.x - w.x, c.v - w.v) > 26) continue;
      const cx = c.x, cy = c.y, cv = c.v;
      const h = c.cupType === 'espresso' ? .058 : c.cupType === 'mug' ? .095 : c.cupType === 'takeaway' ? .114 : .082;
      const r0 = c.cupType === 'espresso' ? .024 : (c.cupType === 'paper' || c.cupType === 'water') ? .028 : .032;
      const r1 = c.cupType === 'espresso' ? .033 : (c.cupType === 'paper' || c.cupType === 'water') ? .038 : .040;
      const body = c.cupType === 'paper' ? [.84, .15, .14] : c.cupType === 'water' ? [.95, .95, .94] : c.cupType === 'espresso' ? [.96, .96, .94] : c.cupType === 'mug' ? [.93, .91, .87] : [.91, .87, .78];
      if (c.cupType === 'espresso') r.bar([cx, cy, cv], [cx, cy + .008, cv], .044, [.93, .93, .91], .050);
      r.bar([cx, cy, cv], [cx, cy + h, cv], r0, body, r1);
      if (c.cupType === 'paper' || c.cupType === 'water') r.bar([cx, cy + h - .004, cv], [cx, cy + h + .004, cv], r1 + .002, [.96, .95, .92], r1 + .002);
      else if (c.cupType === 'mug') r.bar([cx, cy + .035, cv], [cx, cy + .055, cv], .037, [.18, .20, .24], .038);
      else if (c.cupType === 'takeaway') {
        r.bar([cx, cy + .032, cv], [cx, cy + .078, cv], .036, [.56, .35, .20], .039);
        r.bar([cx, cy + h - .002, cv], [cx, cy + h + .012, cv], .043, [.16, .14, .13], .041);
      }
      if (c.fill > .05) {
        const isWater = c.drink === 'water';
        const liq = isWater ? [.74, .89, .96] : c.drink === 'tea' ? [.56, .36, .19] : (this.BEANS[c.roast || 'xestle']?.col || [.16, .08, .04]);
        if (c.cupType !== 'takeaway') {
          const ly = cy + .010 + (h - .016) * c.fill;
          r.bar([cx, ly, cv], [cx, ly + .004, cv], r1 * .82, liq, r1 * .84);
          if (isWater) {
            r.bar([cx - r1 * .46, ly + .0046, cv - r1 * .32], [cx + r1 * .18, ly + .0046, cv - r1 * .48], .0020, [.96, .99, 1.0], .0016);
            r.bar([cx - r1 * .26, ly + .0046, cv + r1 * .06], [cx + r1 * .36, ly + .0046, cv - r1 * .14], .0014, [.96, .99, 1.0], .0012);
          }
        }
        if (!isWater && c.fill > .1 && !calm) {
          for (let i = 0; i < 2; i++) {
            const ph = (this.t * 1.1 + i * .5) % 1;
            r.orb(cx + sin(this.t * 2.6 + i * 2) * .014, cy + h + ph * .18, cv, .012 + ph * .016, .010 + ph * .010, [.94, .93, .91]);
          }
        }
      }
    }
  },

  /** Render first-person perspective dosing scoop (beans) or chrome portafilter (with live mound / tamped puck) while walking freely! */
  drawFirstPerson(r, p, cam) {
    if (!this.heldTool || !cam?.eye) return;
    const e = cam.eye, R = cam.r, U = cam.u, F = cam.f, rise = p?.y ?? 0;
    const calm = typeof Haunt !== 'undefined' && Haunt.calm;
    const bob = calm ? 0 : (p?.go || 0) * .006 * sin((p?.gait || 0) * PI / .72);
    const pt = (lx, ly, lz) => [
      e[0] + lx * R[0] + (ly + bob) * U[0] + lz * F[0],
      e[1] + lx * R[1] + (ly + bob) * U[1] + lz * F[1],
      -(e[2] + lx * R[2] + (ly + bob) * U[2] + lz * F[2]),
    ];
    r.rise = rise;

    if (this.heldTool === 'beans') {
      const bc = this.BEANS[this.heldBean]?.col || [.16, .08, .04];
      r.bar(pt(.16, -.16, .22), pt(.09, -.10, .30), .010, [.58, .58, .60], .009);
      r.bar(pt(.08, -.105, .32), pt(.08, -.08, .32), .028, [.78, .80, .82], .032);
      r.orb(...pt(.08, -.076, .32), .026, .016, bc, .026);
    } else if (this.heldTool === 'portafilter') {
      const gx = .08, gy = -.10, gz = .33;
      r.bar(pt(gx + .13, gy - .09, gz - .11), pt(gx + .035, gy - .012, gz - .02), .016, [.11, .11, .13], .013);
      r.bar(pt(gx, gy - .022, gz), pt(gx, gy + .018, gz), .036, [.78, .80, .82], .039);
      if (this.pfDose > .04) {
        const bc = this.BEANS[this.pfBean || 'xestle']?.col || [.16, .08, .04];
        const mound = this.pfTamped ? .008 : .024 * this.pfDose;
        r.orb(...pt(gx, gy + .016 + mound * .4, gz), .032, .009 + mound * .55, bc, .032);
      }
    }
  },
};
