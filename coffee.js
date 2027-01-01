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
  MAT_AT: [-19.95, 12.64],
  TAMPER_AT: [-19.81, 12.64],
  MAT_Y_OFF: .46, // sits on top of the espresso machine cup warmer tray (completely visible!)
  GROUP_AT: [-19.59, 12.56],
  SHOT_AT: [-19.59, 12.48],
  WAND_AT: [-19.40, 12.52],
  PITCHER_AT: [-19.32, 12.66],
  MILK_AT: [-19.16, 12.82],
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
  milkMode: 'none', // 'none' | 'plain' | 'steamed'
  artType: '', // '' | 'rosetta' | 'tulip' | 'heart' | 'leaf'
  pitcherMilk: false,
  pitcherSteamed: false,
  steamReturnPitcher: false,
  milkPourT: 0,
  milkCupT: 0,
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
  bossCupHits: 0,
  wisps: [],
  wispP: null,
  wispVao: null,
  wispGl: null,

  CUP_LINES: {
    boss: [
      ['Excuse me! Did you just throw a cup at the Boss?!', 'Get out of my cabin. Right now.'],
      ['Are you mad?! Pick that up and get out!', 'I don’t want to hear a word. Out.'],
      ['Sir, should I call the guard? You — leave right now.', 'What nonsense is this. Clean this up and go.'],
      ['Have you lost your mind?! That’s the Boss sitting there!', 'Enough. Just leave my room.'],
    ],
    bossSolo: ['Pick it up and get out of my cabin.', 'Do you think this is a joke? Leave right now.', 'What nonsense. Get out.'],
    Pintu: {
      wet: ['My shirt! Do I look like a wicket to you?', 'Hey, relax! What was that for?', 'It’s a cup, not a cricket ball. I’m all wet now!'],
      empty: ['Great aim. Now pick it up.', 'Why would you do that? The dustbin is right outside.'],
    },
    Tuli: {
      wet: ['Excuse me! Watch where you throw!', 'Oh, very smart. Now who will clean this?', 'Hey! Straight at me? Seriously?'],
      empty: ['I’m not the dustbin. Pick it up.', 'What is wrong with you? Go throw it properly.'],
    },
    Hradhe: {
      wet: ['Easy! What happened to you?', 'Whoa, careful! You missed the bin by ten feet.', 'Hey, not funny. Good thing it wasn’t hot.'],
      empty: ['Wrong target. Pick it up.', 'You threw your cup at me!'],
    },
    Dipu: {
      wet: ['Hey! You want to fight?', 'What are you doing? I’m not your practice wall!', 'Hey! Watch your hand!'],
      empty: ['Throw it in the dustbin, not on my head.', 'Very nice shot. Pick it up now.'],
    },
    Rana: {
      wet: ['Have you gone mad?', 'Seriously? Move before I throw it back.', 'What is your problem?'],
      empty: ['Pick it up. Not funny at all.', 'Don’t try this drama with me.'],
    },
    Joy: {
      wet: ['Hey! What is wrong with you?', 'Hey! Look what you did now!', 'Seriously? Right during office time?', 'You are cleaning this, not me.'],
      empty: ['Excuse me? Dustbin is sitting right there.', 'Watch it!', 'Really? You threw a cup at me?'],
    },
    Mampi: {
      wet: ['Hey! What is wrong with you?', 'Hey! Look what you did now!', 'Seriously? Right during office time?', 'You are cleaning this, not me.'],
      empty: ['Excuse me? Dustbin is sitting right there.', 'Watch it!', 'Really? You threw a cup at me?'],
    },
    Bikram: {
      wet: ['Hey! What is wrong with you?', 'Hey! Look what you did now!', 'Seriously? Right during office time?', 'You are cleaning this, not me.'],
      empty: ['Excuse me? Dustbin is sitting right there.', 'Watch it!', 'Really? You threw a cup at me?'],
    },
    Rupa: {
      wet: ['Excuse me! What nonsense is this?', 'Look at my desk now! Clean it up right away.', 'Have you gone completely mad?'],
      empty: ['Do I look like a dustbin? Pick it up.', 'Very childish. Take it from here.'],
    },
    'Mr. Saha': {
      wet: ['Quiet. And pick that up right now.', 'This is a library, not a playground.', 'Look at the mess. Clean and go.'],
      empty: ['Pick it up. Don’t disturb here.', 'Not in the library.'],
    },
    Officer: {
      wet: ['Excuse me? Is this how you behave in office?', 'Stop right there. Pick that cup up immediately.', 'Watch your manners. Completely out of line.'],
      empty: ['Do I look like a dustbin to you?', 'Pick it up right now.'],
    },
    'Officer 2': {
      wet: ['Excuse me? Is this how you behave in office?', 'Stop right there. Pick that cup up immediately.', 'Watch your manners. Completely out of line.'],
      empty: ['Do I look like a dustbin to you?', 'Pick it up right now.'],
    },
    'Officer 3': {
      wet: ['Excuse me? Is this how you behave in office?', 'Stop right there. Pick that cup up immediately.', 'Watch your manners. Completely out of line.'],
      empty: ['Do I look like a dustbin to you?', 'Pick it up right now.'],
    },
    Guard: {
      wet: ['Hey! What is all this?', 'Hey! Behave yourself and pick that up.', 'Don’t do this drama here. Move along.'],
      empty: ['Pick it up right now.', 'Keep the campus clean, please.'],
    },
    'Hostel guard': {
      wet: ['Hey! What is all this?', 'Hey! Behave yourself and pick that up.', 'Don’t do this drama here. Move along.'],
      empty: ['Pick it up right now.', 'Keep the campus clean, please.'],
    },
    Sweeper: {
      wet: ['I just mopped here! Pick it up!', 'Why do you people throw everywhere like this?', 'Now who will clean this? You?'],
      empty: ['Dustbin is two steps away. Use it!', 'Don’t throw garbage on my floor.'],
    },
    Sage: {
      wet: ['Slow down. Let it go.', 'Still rushing around? Pick it up.'],
      empty: ['Throwing things won’t fix anything.'],
    },
    Woman: {
      wet: ['Don’t. Leave me alone.'],
      empty: ['Don’t. Leave me alone.'],
    },
    wet: ['Hey! Look at my clothes!', 'Watch where you’re throwing!', 'What the hell?', 'Are you mad?', 'Do you have eyes or not?', 'Excuse me?! Threw it straight on me!', 'What’s your problem?'],
    water: ['Hey! I’m all wet now!', 'It’s cold — watch it!'],
    empty: ['Use the dustbin.', 'Watch it!', 'Pick it up.', 'Really? Threw an empty cup at me?', 'Full nice aim. Now pick it up.'],
  },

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
    this.pressure = 0; this.steamT = 0; this.purgeT = 0; this.frothed = false; this.milkMode = 'none'; this.artType = '';
    this.pitcherMilk = false; this.pitcherSteamed = false; this.steamReturnPitcher = false;
    this.milkPourT = 0; this.milkCupT = 0;
    this.aimId = ''; this.aimT = 0;
    this.autoPour = 0; this.autoOn = false; this.autoDrink = 'coffee';
    this.waterPour = 0; this.waterOn = false; this.waterFloor = -1;
    this.buffT = 0; this.focusBuffT = 0; this.sipCd = 0; this.spills = [];
    this.binTrash = []; this.litterCups = [];
    this.deskCups = []; this.npcDesks = null; this.npcDesksOf = null; this.pendingMsgs = [];
    this.ghostHissDone = false; this.ghostHissT = 0; this.ghostCurtainGone = false; this.cupsSaid = false;
    this.bossCupHits = 0; this.wisps = [];
    this.syncToolClass();
  },
  syncToolClass() {
    if (typeof document !== 'undefined') document.body.classList.toggle('holding-coffee-tool', !!this.heldTool);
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
    this.syncToolClass();
    this.burst(.16, 1400, 900, .06, 2.2);
  },
  pourBeans() {
    if (this.heldTool !== 'beans' || !this.heldBean) return;
    this.hopperBean = this.heldBean;
    this.pourBeansT = 1.0;
    this.heldTool = ''; this.heldBean = '';
    this.groundBean = '';
    this.syncToolClass();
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
    this.syncToolClass();
    this.tone(420, 560, .06, .045, 'triangle');
  },
  putDownPortafilter() {
    if (this.pfState !== 'held') return;
    this.heldTool = '';
    this.pfState = 'mat';
    this.syncToolClass();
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
    this.syncToolClass();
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
    if (this.brewed && this.trayCup && this.trayCup !== id) { this.say('Already poured.'); return; } // the full one has to go first
    this.trayCup = id;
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
  takeMilk() {
    if (this.steamT > 0 || this.milkPourT > 0 || this.milkCupT > 0) return;
    if (this.pfState === 'held') { if (this.pfDose < .05) this.pfState = 'mat'; else { this.say('Put the portafilter down first.'); return; } }
    this.heldTool = 'milk'; this.heldBean = '';
    this.syncToolClass();
    this.tone(240, 320, .07, .04, 'sine');
  },
  putMilkBack() {
    if (this.heldTool !== 'milk') return;
    this.heldTool = '';
    this.syncToolClass();
    this.tone(220, 170, .06, .035, 'sine');
  },
  pourMilkIntoPitcher() {
    if (this.heldTool !== 'milk' || this.steamT > 0 || this.milkPourT > 0) return;
    this.pitcherMilk = true;
    this.pitcherSteamed = false;
    this.milkPourT = 1.05;
    this.heldTool = '';
    this.syncToolClass();
    this.burst(.95, 620, 340, .055, 1.3, .04);
  },
  takePitcher() {
    if (this.steamT > 0 || this.milkPourT > 0 || this.milkCupT > 0) return;
    if (this.pfState === 'held') { if (this.pfDose < .05) this.pfState = 'mat'; else { this.say('Put the portafilter down first.'); return; } }
    this.heldTool = 'pitcher'; this.heldBean = '';
    this.syncToolClass();
    this.tone(310, 420, .06, .035, 'sine');
  },
  putPitcherDown() {
    if (this.heldTool !== 'pitcher') return;
    this.heldTool = '';
    this.syncToolClass();
    this.tone(280, 210, .06, .035, 'sine');
  },
  /** Single shared RGB color helper used by held 3D cup, spills, desk cups, and NPC stains. */
  drinkColor(m = {}) {
    if (m.drink === 'water') return [.74, .88, .95];
    if (m.drink === 'tea') return [.58, .38, .20];
    if (m.milk === 'steamed' || m.frothed) return [.68, .52, .36];
    if (m.milk === 'plain') return [.56, .39, .24];
    return m.cupType === 'espresso' ? [.22, .10, .05] : [.16, .08, .04];
  },
  shatterAt(fx, y, fv, f, cupType, drink, m = {}) {
    const shards = Array.from({length: 7}, (_, i) => {
      const a = (i / 7) * PI * 2 + random() * .55, d = .10 + random() * .16;
      return {dx: cos(a) * d, dv: sin(a) * d, w: .022 + random() * .022, d: .018 + random() * .018, h: .006 + random() * .006, rot: random() * PI * 2};
    });
    this.spills.push({x: fx, y, v: fv, f: f || 0, r: .19 + random() * .06, h: random() * PI * 2, life: 34, drink, cupType, milk: m.milk || 'none', art: m.art || '', frothed: !!m.frothed, roast: m.roast || '', ruined: true, shattered: true, shards});
    while (this.spills.length > this.MAX_SPILLS) this.spills.shift();
    this.shatterSound();
  },
  pourMilkOverCup() {
    if (this.heldTool !== 'pitcher' || !this.pitcherMilk || !this.trayCup || this.brewT > 0 || this.steamT > 0 || this.milkCupT > 0) return;
    this.milkCupT = 1.1;
    const steamed = !!this.pitcherSteamed;
    this.frothed = steamed;
    this.milkMode = steamed ? 'steamed' : 'plain';
    const arts = ['rosetta', 'tulip', 'heart', 'leaf'];
    this.artType = steamed ? arts[floor(random() * arts.length)] : '';
    this.pitcherMilk = false;
    this.pitcherSteamed = false;
    this.heldTool = '';
    this.syncToolClass();
    this.burst(1.0, 560, 300, .055, 1.2, .05);
  },
  pourCartonOverCup() {
    if (this.heldTool !== 'milk' || !this.trayCup || !this.brewed || this.brewT > 0 || this.steamT > 0 || this.milkCupT > 0) return;
    this.milkCupT = .95;
    this.frothed = false;
    this.milkMode = 'plain';
    this.artType = '';
    this.heldTool = '';
    this.syncToolClass();
    this.burst(.85, 620, 340, .05, 1.3, .04);
  },
  steamWand() {
    if (this.steamT > 0 || this.purgeT > 0) return;
    if (this.pitcherMilk && !this.pitcherSteamed) {
      if (this.heldTool === 'pitcher') { this.heldTool = ''; this.steamReturnPitcher = true; this.syncToolClass(); }
      else this.steamReturnPitcher = false;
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
    const cup = this.trayCup, frothed = this.frothed, milk = this.milkMode || (frothed ? 'steamed' : 'none'), art = this.artType || '', roast = this.brewBean || 'xestle';
    this.trayCup = ''; this.brewed = false; this.frothed = false; this.milkMode = 'none'; this.artType = ''; this.brewBean = '';
    // Keep portafilter locked with spent puck so player can optionally knock it out
    if (typeof Bag !== 'undefined' && Bag.takeCoffee) Bag.takeCoffee(cup, {fromBoss: true, drink: 'coffee', frothed, milk, art, roast});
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
    if (!(typeof Haunt !== 'undefined' && Haunt.on) && typeof Wash !== 'undefined' && (Wash.pee?.bladder || 0) >= 92) {
      if ((Wash.pee.shakeDropT || 0) > .4) { this.dropFromShake(w); return false; }
      this.sipCd = .9;
      this.say(Wash.fullBladderLine(), false);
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
    if (typeof Wash !== 'undefined' && Wash.onDrink) Wash.onDrink(isWater ? 'water' : isTea ? 'tea' : 'coffee');
    if (m.fill <= .05) { m.fill = 0; Bag.paintHand?.(); }
    return true;
  },
  rinse() {
    if (typeof Bag === 'undefined' || !Bag.has('coffee')) return;
    Bag.drop('coffee');
    Bag.unequipAll?.({quiet: true});
    this.burst(.20, 1800, 900, .06, 1.2);
  },
  tossInBin(o) {
    if (typeof Bag === 'undefined' || !Bag.has('coffee')) return;
    const m = Bag.coffeeMeta || {};
    const by = (typeof Own !== 'undefined' && Own.L ? footOf(Own.L, o, Own.ys) : 0) + .06 * (scaleOf(o)?.[1] ?? 1);
    this.binTrash.push({f: o.f || 0, x: o.x + (random() - .5) * .08, v: o.v + (random() - .5) * .08, y: by, h: random() * PI * 2, cupType: m.cupType || 'paper'});
    while (this.binTrash.length > 12) this.binTrash.shift();
    Bag.drop('coffee');
    Bag.unequipAll?.({quiet: true});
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
    Bag.unequipAll?.({quiet: true});
    if (typeof Folk !== 'undefined' && Folk.errand === 'carry') Folk.errand = 'coffee';
    const sn = sin(w.h), cs = cos(w.h);
    // Track if the player is aiming toward the Boss on the 2nd floor so the Assistant doesn't accidentally eat the throw
    let aimedAtBoss = false;
    if ((w.f || 0) === 2 && typeof Folk !== 'undefined' && Folk.by?.Boss && !Folk.by.Boss.off) {
      const boss = Folk.by.Boss;
      const dx = boss.x - w.x, dv = boss.v - w.v, dist = hypot(dx, dv);
      if (dist < 8.5 && abs(ang(atan2(dx, dv) - w.h)) < .62) aimedAtBoss = true;
    }
    const pitch = -(w.tilt ?? 0); // positive = looking up, negative = looking down
    const thrownUp = pitch > .35;
    let horiz = 3.2, vy = 1.05;
    if (pitch > .15) {
      const a = cl(pitch, .15, 1.38);
      const speed = 5.4;
      horiz = cos(a) * speed;
      vy = sin(a) * speed + 1.0;
    } else if (pitch < -.35) {
      horiz = 2.8; vy = .25;
    }
    this.litterCups.push({
      f: w.f || 0,
      x: w.x + sn * .34 + cs * .12,
      y: w.y + (thrownUp ? 1.48 : 1.18),
      v: w.v + cs * .34 - sn * .12,
      vx: sn * horiz,
      vy,
      vv: cs * horiz,
      h: w.h + (random() - .5) * .6,
      spin: 0,
      age: 0,
      thrownUp,
      hitSelf: false,
      hitNpc: false,
      thrownByPlayer: true,
      aimedAtBoss,
      cupType, drink, roast, fill, fromBoss, milk: m.milk || 'none', art: m.art || '', frothed: !!m.frothed,
      landed: false, scoldedBy: '', scoldAt: 0, reminded: false, resolved: false,
    });
    while (this.litterCups.length > this.MAX_LITTER) this.litterCups.shift();
    this.burst(.08, 700, 320, .035, 1.3);
    return true;
  },
  reactNpcCup(p, c, w) {
    if (!p || !w || typeof Folk === 'undefined' || (typeof Haunt !== 'undefined' && Haunt.on)) return;
    const pick = a => a[floor(random() * a.length)];
    p.to = atan2(w.x - p.x, w.v - p.v);
    p.held = max(p.held || 0, 5.2);
    p.mad = 6; // they turn to whoever threw it, also in their chair (folk.js)
    const wet = c.hadFill; if (wet && /^(Joy|Mampi|Bikram|Pintu|Dipu|Rupa|Tuli|Hradhe|Mr\. Saha|Officer( \d)?|Boss)$/.test(p.id)) this.later({...c, npcId: p.id, name: p.name}, 'hit');
    if (p.id === 'Boss') {
      p.gesture = 'what';
      p.gestureT = 5.5;
      p.kickedT = 25;
      p.held = max(p.held || 0, 6.2);
      Folk.met = true;
      Folk.in_ = 13;
      Folk.close?.();
      const aid = Folk.by?.Assistant;
      const aidNear = aid && !aid.off && (aid.f ?? 0) === (p.f ?? 0) && hypot(aid.x - p.x, aid.v - p.v) < 6.5;
      if (aidNear) {
        aid.to = atan2(w.x - aid.x, w.v - aid.v);
        aid.held = max(aid.held || 0, 6.2);
        aid.mad = 6;
      }
      this.bossCupHits++;
      Folk.lines = []; Folk.line = 0; Folk.now = null;
      if (this.bossCupHits >= 3) {
        // 3rd throw (after the 2.5h ban & firing warning): unlock the eerie "night is ours" exchange
        p.gesture = '';
        p.gestureT = 0;
        p.kickedT = 40;
        Folk.awake = true;
        Folk.know.add('nightOurs');
        Folk.bossFinalKickT = 14;
        Folk.faces(p, w, 10, ['Boss', '…Just remember. The day is yours. The night is ours.']);
        return;
      }
      if (this.bossCupHits === 2) {
        // 2nd throw: Assistant pulls player out and locks both Boss entry doors + Conference Room for 2.5 in-game hours
        p.kickedT = 40;
        if (aidNear) {
          Folk.say([p.name, 'Enough. Get him out of here.'], .3, [aid.name, 'Come out. Right now.']);
        } else {
          Folk.say([p.name, 'Enough. Get out of my office right now.']);
        }
        Folk.bossKickSoon = 1.9;
        return;
      }
      if (aidNear) {
        const [aLine, bLine] = pick(this.CUP_LINES.boss);
        Folk.say([p.name, 'What is this?'], .3, [aid.name, aLine], .25, [p.name, bLine]);
      } else {
        Folk.say([p.name, 'What is this?'], .3, [p.name, pick(this.CUP_LINES.bossSolo)]);
      }
      return;
    }
    if (Folk.with || Folk.now) return;
    const pool = this.CUP_LINES[p.id];
    let line = '';
    if (pool) {
      line = pick(wet ? pool.wet : pool.empty);
    } else if (wet) {
      line = c.drink === 'water' && random() < .5 ? pick(this.CUP_LINES.water) : pick(this.CUP_LINES.wet);
    } else {
      line = pick(this.CUP_LINES.empty);
    }
    Folk.say([p.name, line]);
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
        c.age = (c.age || 0) + dt;
        const nx = c.x + c.vx * dt, nv = c.v + c.vv * dt;
        let ny = c.y + c.vy * dt;
        c.vy -= 9.8 * dt;
        c.spin += dt * 7.5;
        const wy = max(c.y, (typeof Own !== 'undefined' ? (Own.ys?.[c.f] ?? 0) : 0) + .2);
        if (typeof Own !== 'undefined' && Own.place?.hit && Own.place.hit(nx, nv, .08, wy, .2)) {
          c.vx *= -.35; c.vv *= -.35;
        } else {
          c.x = nx; c.v = nv;
        }
        const floorY = typeof Own !== 'undefined' && Own.place?.ground ? Own.place.ground(c.x, c.v, c.y) : (typeof Own !== 'undefined' ? (Own.ys?.[c.f] ?? 0) : 0);
        // Indoor ceiling bounce so upward throws drop cleanly back into the room
        const inBuilding = typeof Own !== 'undefined' && Own.place?.inside ? Own.place.inside(c.x, c.v) : (c.x > -22.5 && c.x < 17 && c.v > -4 && c.v < 21);
        if (inBuilding && c.vy > 0) {
          const ceilY = (typeof Own !== 'undefined' ? (Own.ys?.[c.f] ?? 0) : 0) + (c.f === 0 ? 3.25 : 2.95);
          if (ny >= ceilY - .06) {
            ny = ceilY - .06;
            c.vy = -abs(c.vy) * .35;
            c.vx *= .6; c.vv *= .6;
            this.tone(220, 140, .05, .04, 'triangle');
          }
        }
        // Self-hit on descent after throwing upward -> stains shirt!
        if (c.thrownUp && !c.hitSelf && c.age > .25 && c.vy < 0 && w && c.f === (w.f || 0)) {
          if (hypot(c.x - w.x, c.v - w.v) < .52 && ny <= w.y + 1.72 && ny >= w.y + .55) {
            c.hitSelf = true;
            if (c.fill > .05) {
              if (typeof Sprint !== 'undefined') {
                Sprint.shirtStain = 1;
                Sprint.shirtStainDrink = c.drink;
              }
              c.fill = 0;
              this.spills.push({f: c.f, x: w.x, y: floorY, v: w.v, r: .10 + random() * .03, h: random() * PI * 2, drink: c.drink, cupType: c.cupType, ruined: false, shattered: false, life: 42});
              while (this.spills.length > (this.MAX_SPILLS || 6)) this.spills.shift();
              this.burst(.16, 1100, 360, .09, 1.2);
              this.say('Oh no, it fell on my shirt.');
            } else {
              this.tone(260, 140, .05, .04, 'triangle');
            }
            c.vx = (random() - .5) * .9; c.vv = (random() - .5) * .9;
          }
        }
        // NPC hit check (check Boss first and spare Assistant when aiming at Boss)
        if (!c.hitNpc && c.age > .08 && c.thrownByPlayer && !(typeof Haunt !== 'undefined' && Haunt.on) && typeof Folk !== 'undefined' && Array.isArray(Folk.all)) {
          const boss = Folk.by?.Boss;
          const ordered = boss ? [boss, ...Folk.all.filter(q => q !== boss)] : Folk.all;
          for (const p of ordered) {
            if (!p || p.off || (p.f ?? 0) !== c.f || abs((p.y ?? 0) - floorY) > 1.3) continue;
            if (p.id === 'Assistant' && c.f === 2 && (c.aimedAtBoss || (boss && !boss.off && boss.f === 2 && hypot(boss.x - c.x, boss.v - c.v) < 5.5))) continue;
            const hr = p.id === 'Boss' ? .82 : .54;
            if (hypot(c.x - p.x, c.v - p.v) < hr && ny >= (p.y ?? 0) + .35 && ny <= (p.y ?? 0) + 1.88) {
              c.hitNpc = true;
              c.hadFill = c.fill > .05;
              const isCeramicHit = c.cupType === 'mug' || c.cupType === 'espresso';
              if (c.fill > .05) {
                p.stain = 1;
                p.stainCol = this.drinkColor(c);
                if (typeof Folk !== 'undefined' && Folk.sendToWash) Folk.sendToWash(p, w);
                if (isCeramicHit) {
                  this.shatterAt(c.x, floorY, c.v, c.f, c.cupType, c.drink, c);
                } else {
                  this.spills.push({f: c.f, x: c.x, y: floorY, v: c.v, r: .11 + random() * .03, h: c.h, drink: c.drink, milk: c.milk || 'none', art: c.art || '', frothed: !!c.frothed, roast: c.roast || '', cupType: c.cupType, ruined: false, shattered: false, life: 42});
                  while (this.spills.length > (this.MAX_SPILLS || 6)) this.spills.shift();
                  this.burst(.14, 1050, 350, .08, 1.2);
                }
                c.fill = 0;
              } else if (isCeramicHit) {
                this.shatterAt(c.x, floorY, c.v, c.f, c.cupType, c.drink, c);
              } else {
                this.tone(240, 120, .06, .05, 'triangle');
              }
              this.reactNpcCup(p, c, w);
              if (isCeramicHit) {
                this.litterCups.splice(i, 1);
                c.removed = true;
              } else {
                c.vx *= -.35; c.vv *= -.35; c.vy = max(-.4, c.vy * .25);
              }
              break;
            }
          }
          if (c.removed) continue;
        }
        if (ny <= floorY + .035) {
          const isCeramicLand = c.cupType === 'mug' || c.cupType === 'espresso';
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
          if (isCeramicLand) {
            this.shatterAt(c.x, floorY, c.v, c.f, c.cupType, c.drink, c);
            this.litterCups.splice(i, 1);
            if (typeof Haunt !== 'undefined' && Haunt.on && typeof Trap !== 'undefined') Trap.hear?.(c.x, c.v, c.f);
            continue;
          }
          c.y = floorY; c.landed = true; c.vx = c.vv = c.vy = 0;
          this.tone(240, 120, .07, .055, 'triangle');
          this.burst(.09, 980, 420, .05, 1.4);
          if (c.thrownByPlayer && !c.hitNpc && !(typeof Haunt !== 'undefined' && Haunt.on)) { const d = this.findNpcDesks().find(q => q.f === c.f && hypot(q.x - c.x, q.v - c.v) < 2.4); if (d) this.later({...c, y: floorY, wet: c.fill > .05, npcId: d.npcId, name: d.name}, 'floor'); }
          if (typeof Haunt !== 'undefined' && Haunt.on && typeof Trap !== 'undefined') Trap.hear?.(c.x, c.v, c.f);
          if (c.fill > .05) {
            this.spills.push({f: c.f, x: c.x, y: floorY, v: c.v, r: .12 + random() * .04, h: c.h, drink: c.drink, milk: c.milk || 'none', art: c.art || '', frothed: !!c.frothed, roast: c.roast || '', cupType: c.cupType, ruined: false, shattered: false, life: 42});
            while (this.spills.length > (this.MAX_SPILLS || 6)) this.spills.shift();
            c.fill = 0;
          }
          if (c.f === 2 && w) {
            const boss = typeof Folk !== 'undefined' ? Folk.by?.Boss : null;
            if (!c.hitNpc && c.thrownByPlayer && boss && !boss.off && (boss.f ?? 0) === 2 && hypot(c.x - boss.x, c.v - boss.v) < 1.35) {
              c.hitNpc = true;
              c.hadFill = false;
              this.reactNpcCup(boss, c, w);
            } else if (!c.hitNpc) {
              const wit = this.findSecondFloorWitness(c, w);
              if (wit) {
                c.scoldedBy = wit.id; c.scoldAt = this.t;
                wit.to = atan2(w.x - wit.x, w.v - wit.v);
                wit.held = max(wit.held || 0, 4.5);
                const line = wit.id === 'Boss'
                  ? pick(['Excuse me — pick that cup up and put it in the dustbin.', 'Don’t throw cups on the floor up here. Pick it up and put it in the bin.'])
                  : pick(['Hey — pick that up and throw it in the dustbin, please.', 'Don’t leave your cup on the floor here. Pick it up and put it in the bin.', 'Excuse me, pick that cup up. The dustbin is right near the toilet.', 'Hey! Pick up that cup and throw it in the dustbin.']);
                if (typeof Folk !== 'undefined' && !Folk.with && !Folk.now) Folk.say([wit.name, line]);
              }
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
      Bag.takeCoffee(c.cupType, {drink: c.drink, roast: c.roast, fill: 0, sipped: true, fromBoss: c.fromBoss, milk: c.milk || 'none', art: c.art || ''});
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
      ['Joy', 'sw'], ['Mampi', 'nw'], ['Bikram', 'front'],
      ['Rupa', 'desk'], ['Hradhe', 'langOffice'], ['Mr. Saha', 'books'],
      ['Boss', 'boss'], ['Officer', 'office2'], ['Officer 2', 'office1'], ['Officer 3', 'office3'],
    ];
    const deskRe = /^(desk|readingdesk|frontdesk|blackdesk|pcdesk|boarddesk|execdesk)$/;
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
  findTables(w) {
    if (!w || typeof Own === 'undefined' || !Own.L) return [];
    const npcDesks = this.findNpcDesks().filter(d => d.f === w.f);
    const out = [];
    for (const o of Own.L.objects) {
      if (o.f !== w.f || !/^(table|table2|table3|desk|readingdesk|pcdesk|frontdesk|sidetop|clothtable|utable|blackdesk|boarddesk|execdesk|coffeetable|slab|posh_slab)$/.test(o.m)) continue;
      if (hypot(o.x - w.x, o.v - w.v) > 2.6) continue;
      const e = typeof made === 'function' ? made(Own.L, o) : null;
      if (!e?.box) continue;
      const s = typeof scaleOf === 'function' ? scaleOf(o) : [1, 1, 1];
      const bx1 = e.box[0] * s[0], bx2 = e.box[3] * s[0], bv1 = e.box[2] * s[2], bv2 = e.box[5] * s[2];
      const rad = o.r * RAD, cs = cos(rad), sn = sin(rad);
      const dx = w.x - o.x, dv = w.v - o.v;
      const lx = cl(dx * cs - dv * sn, bx1 + .14, bx2 - .14);
      const lv = cl(dx * sn + dv * cs, bv1 + .14, bv2 - .14);
      const cx = o.x + lx * cs + lv * sn, cv = o.v - lx * sn + lv * cs;
      if (npcDesks.some(d => hypot(d.x - cx, d.v - cv) < .55)) continue;
      if (this.deskCups.some(c => c.f === w.f && hypot(c.x - cx, c.v - cv) < .28)) continue;
      const topH = cl((e.box[4] ?? .76) * s[1], .38, 1.12);
      const y = (typeof footOf === 'function' ? footOf(Own.L, o, Own.ys) : w.y) + topH;
      out.push({npcId: '', name: '', f: w.f, x: cx, y, v: cv, h: rad, generic: true});
    }
    return out;
  },
  placeOnDesk(d, w) {
    if (typeof Bag === 'undefined' || Bag.held !== 'coffee') return;
    const m = Bag.coffeeMeta || {};
    const fill = m.fill ?? 1;
    const sipped = !!m.sipped || fill < .92;
    this.deskCups.push({
      id: Date.now() + random(),
      npcId: d.npcId || '', name: d.name || '', f: d.f,
      x: d.x, y: d.y, v: d.v, h: d.h,
      cupType: m.cupType || 'paper',
      drink: m.drink === 'water' ? 'water' : m.drink === 'tea' ? 'tea' : 'coffee',
      roast: m.roast || '',
      fill, sipped,
      generic: !!d.generic,
      state: d.generic ? 'noticed' : 'placed', msgMode: '', noticeIn: 120 + random() * 60, milk: m.milk || 'none', // two or three minutes, then they come back to their table
    });
    Bag.drop('coffee');
    Bag.unequipAll?.({quiet: true});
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
        if (m.do) m.do(); else if (m.kind === 'group') Desk.pushGroup?.(m.from, m.text);
        else Desk.pushNpcDm?.(m.npcId, m.from, m.text);
      }
    }
    for (const cup of this.deskCups) {
      if (cup.state !== 'placed') continue;
      if ((cup.noticeIn -= dt) > 0) continue;
      cup.state = 'noticed'; const thanks = !cup.sipped && cup.fill >= .92; cup.msgMode = thanks ? 'thanks' : this.complain(cup); if (thanks) this.thank(cup);
    }
  },
  // ---- What they write about it. A good thing is said to one person alone, a bad one before everybody ----
  HIGH: /^(Officer|Mr\. Saha)/,
  words(l, c) { const d = c.drink === 'coffee' && c.milk && c.milk !== 'none' ? 'cappuccino' : c.drink || 'coffee'; return l[floor(random() * l.length)].replace(/\{d\}/g, d).replace(/\{D\}/g, d[0].toUpperCase() + d.slice(1)); },
  thank(c) {
    if (typeof Chats === 'undefined' || !Chats.on) return; const C = Words.CUP, id = c.npcId, l = id === 'Boss' ? C.boss : id === 'Bikram' ? C.bikram : this.HIGH.test(id) ? C.officer : C.thanks, high = l !== C.thanks;
    Chats.from(id, c.name, [this.words(l, c), ['You’re welcome!', high ? 'Good.' : 'tomorrow it’s my turn. remind me'], ['Tell the others too', high ? 'There is no need for that.' : 'no no. if I tell them, I have to share you']], high ? ['Noted.', null] : undefined);
  },
  /** Before everybody or to them alone: 'group' or 'dm'. The Boss doesn't write; his Assistant takes a picture. */
  complain(c, what = 'cup') {
    if (typeof Chats === 'undefined' || !Chats.on) return ''; const C = Words.CUP, id = c.npcId, high = this.HIGH.test(id), any = l => l[floor(random() * l.length)], more = high ? ['Mr. Saha', 'Guard', 'Rupa'].map((w, i) => [w, C.highOthers[i]]) : ['Joy', 'Mampi', 'Pintu', 'Bikram'].map((w, i) => [w, C.others[i]]), next = more.filter(q => q[0] !== id), one = any(next);
    if (id === 'Boss' && what === 'hit') { Chats.post([['Assistant', 'Nobody throws anything at Sir. I can’t believe that I have to write this.'], ['Officer', 'Who was it??'], ['Bikram', 'Noted.']]); return 'group'; }
    if (id === 'Boss') { const k = this.snapCup(c); Chats.post([['Assistant', '#' + k], ['Assistant', what === 'floor' ? 'This was lying in Sir’s cabin today.' : C.boss_[0]], ['Assistant', C.boss_[1]], any([['Officer 2', 'Shocking. It was not from my side, sir.'], ['Guard', 'I will check the camera.'], ['Officer', 'In all these years, never.']])]); return 'group'; }
    if (what === 'hit') { if (high) { Chats.post([[id, any(C.hitHigh)], one]); return 'group'; } Chats.from(id, c.name, [this.words(C.hit, c), ['I’m so sorry', 'okay. you are bringing the tea for one week'], ['It slipped', 'it flew. I saw it fly']]); return 'dm'; }
    if (high && random() < .85 || !high && id !== 'Bikram' && random() < .4) { Chats.post([[id, what === 'floor' ? this.words(c.wet ? C.spill : C.floor, c) : any(high ? C.high : C.group)], one]); return 'group'; }
    Chats.from(id, c.name, [what === 'floor' ? this.words(c.wet ? C.spill : C.floor, c) : this.words(id === 'Pintu' ? C.dmPintu : id === 'Bikram' ? C.dmBikram : C.dm, c), ['Sorry, I forgot it there', id === 'Bikram' ? 'Hm.' : 'okay. next time take it with you. and wash it'], ['It wasn’t me', id === 'Bikram' ? 'I was sitting there.' : 'I didn’t say it was. but now I know']]); return 'dm';
  },
  /** The Assistant's picture of it: from above, as somebody holds a phone over a dirty cup. */
  snapCup(c) {
    const k = 'x_cup_' + (this.snaps = (this.snaps || 0) + 1), cup = {...c, drink: c.drink || 'coffee', fill: c.fill ?? 0}, P = Own.place; let a = 0; for (let i = 0; i < 12; i++) { const q = i * PI / 6 + (c.h || 0); if (!P.hit(c.x - sin(q) * .62, c.v - cos(q) * .62, .12, Own.ys[c.f] + 1.3)) { a = q; break; } }
    Desk.STILLS[k] = () => ({x: c.x - sin(a) * .30, v: c.v - cos(a) * .30, f: c.f, y: c.y - Own.ys[c.f] + .36, h: a + .05, p: .74, fov: .74, who: r => { const keep = this.deskCups, n = this.wisps.length; this.deskCups = [cup]; this.drawDeskCups(r, {f: cup.f, x: cup.x, v: cup.v}); this.deskCups = keep; this.wisps.length = n; }}); return k;
  },
  /** Somebody will write about it, but not at once. */
  later(c, what) { const at = this.told_ ??= {}, k = c.npcId + what; if (this.t - (at[k] ?? -1e9) < 400) return; at[k] = this.t; this.pendingMsgs.push({t: 120 + random() * 60, do: () => this.complain(c, what)}); },

  /** Shaking hands at critical bladder pressure drop any held water/coffee/tea cup or mug. */
  dropFromShake(w) {
    if (!w || typeof Bag === 'undefined' || !Bag.has('coffee') || Bag.held !== 'coffee') return null;
    const m = Bag.coffeeMeta || {}, cupType = m.cupType || 'paper';
    const drink = m.drink === 'water' ? 'water' : m.drink === 'tea' ? 'tea' : 'coffee';
    const fx = w.x + sin(w.h) * .32, fv = w.v + cos(w.h) * .32;
    const y = (typeof Own !== 'undefined' && Own.on && Own.place) ? Own.place.ground(fx, fv, w.y + .3) : (w.y || 0);
    const isCeramic = cupType === 'mug' || cupType === 'espresso';
    const shards = isCeramic ? Array.from({length: 7}, (_, i) => {
      const a = (i / 7) * PI * 2 + random() * .55, d = .10 + random() * .16;
      return {dx: cos(a) * d, dv: sin(a) * d, w: .022 + random() * .022, d: .018 + random() * .018, h: .006 + random() * .006, rot: random() * PI * 2};
    }) : null;
    this.spills.push({x: fx, y, v: fv, f: w.f || 0, r: .18 + random() * .05, h: random() * PI * 2, life: 34, drink, cupType, ruined: true, shattered: isCeramic, shards});
    while (this.spills.length > this.MAX_SPILLS) this.spills.shift();
    if (isCeramic) this.shatterSound();
    else this.burst(.22, 1050, 290, .12, 1.0);
    this.say(typeof Wash !== 'undefined' && Wash.fullBladderLine ? Wash.fullBladderLine() : 'I need to pee.', false);
    if (typeof Folk !== 'undefined' && Folk.errand === 'carry') Folk.errand = 'coffee';
    Bag.drop('coffee');
    Bag.unequipAll?.({quiet: true});
    return isCeramic ? 'shatter' : 'spill';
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
    const pickLine = list => list[floor(random() * list.length)];
    if (isCeramic) {
      this.shatterSound();
      if (night && typeof Trap !== 'undefined') Trap.hear(w.x, w.v, w.f || 0);
      const line = night
        ? pickLine(['Oh shit. I hope she didn’t hear.', 'Shit… that was so loud.', 'Oh no.'])
        : cupType === 'mug'
          ? pickLine(['Oh no… that was the Boss’s mug.', 'Oh no, the mug broke.', 'Oh shit.'])
          : pickLine(['Oh shit…', 'Oh no, it broke.', 'Gone. One more cup gone.']);
      this.say(line, night);
    } else {
      this.burst(.24, 1050, 290, .13, 1.0);
      if (night && typeof Trap !== 'undefined') Trap.hear(w.x, w.v, w.f || 0);
      this.say(night ? pickLine(['Oh shit…', 'Oh no.']) : pickLine(['Oh no, it fell.', 'Oh no…', 'Full coffee gone.']), night);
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
      this.syncToolClass();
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
    // Steam wand cycle, milk pours & purge
    if (this.milkPourT > 0) this.milkPourT = max(0, this.milkPourT - dt);
    if (this.milkCupT > 0) this.milkCupT = max(0, this.milkCupT - dt);
    if (this.steamT > 0) {
      this.steamT = max(0, this.steamT - dt);
      if (this.steamT === 0) {
        this.pitcherSteamed = true;
        if (this.steamReturnPitcher && !this.heldTool) {
          this.heldTool = 'pitcher';
          this.syncToolClass();
        }
        this.steamReturnPitcher = false;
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
      // Real 3D camera-ray cone aiming (separates top-rack cups from group head, shot button & drip tray!)
      const cam = (typeof window !== 'undefined' && window.sim?.stageCam) || null;
      let rayBest = null, rayScore = 1e9, soft = null, softScore = .5; // [soft]: they stand before it and look roughly there
      const aimTry = (id, x, v, dy, far, text, fn, rad = .14) => {
        const d = hypot(x - w.x, v - w.v);
        if (d > far) return;
        const py = cy + dy;
        if (cam?.eye && cam?.f) {
          const dx = x - cam.eye[0], dvy = (py - y) - cam.eye[1], dz = -v - cam.eye[2];
          const along = dx * cam.f[0] + dvy * cam.f[1] + dz * cam.f[2];
          if (along > .08 && along < far + .6) {
            const hx = cam.eye[0] + cam.f[0] * along, hy = cam.eye[1] + cam.f[1] * along, hz = cam.eye[2] + cam.f[2] * along;
            const miss = hypot(hx - x, hy - (py - y), hz + v);
            if (miss < rad && miss < rayScore) {
              rayScore = miss;
              rayBest = {id, p: [x, py, v], text, do: () => { this.setAim(id); fn(); }};
            } else if (miss < softScore) {
              softScore = miss;
              soft = {id, p: [x, py, v], text, do: () => { this.setAim(id); fn(); }};
            }
          }
        } else {
          try_(x, v, y, far, {p: [x, py, v], text, do: () => { this.setAim(id); fn(); }});
        }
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

      // Portafilter on tamping mat (on top of espresso machine — visible & easy to grab)
      if (this.pfState === 'mat') {
        aimTry('portafilter', this.MAT_AT[0], this.MAT_AT[1], this.MAT_Y_OFF + .06, 2.0, 'Take portafilter', () => this.takePortafilter());
      } else if (this.pfState === 'held' && this.pfDose < .05) {
        aimTry('portafilter', this.MAT_AT[0], this.MAT_AT[1], this.MAT_Y_OFF + .06, 2.0, 'Set portafilter down', () => this.putDownPortafilter());
      }

      // Tamper on mat (on top of espresso machine beside portafilter)
      if (this.pfState === 'held' && this.pfDose >= .95 && !this.pfTamped) {
        aimTry('tamper', this.TAMPER_AT[0], this.TAMPER_AT[1], this.MAT_Y_OFF + .09, 2.0, 'Tamp coffee puck', () => this.tampPortafilter());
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

      // Finished cup on drip tray (pour milk from pitcher OR directly from xmul carton!)
      if (this.trayCup && this.heldTool === 'pitcher' && this.pitcherMilk && this.brewT <= 0 && this.steamT <= 0) {
        aimTry('traycup', this.GROUP_AT[0], this.GROUP_AT[1] - .02, .15, 2.0, this.pitcherSteamed ? 'Pour steamed milk' : 'Pour milk', () => this.pourMilkOverCup(), .16);
      } else if (this.trayCup && this.heldTool === 'milk' && this.brewed && this.brewT <= 0 && this.steamT <= 0) {
        aimTry('traycup', this.GROUP_AT[0], this.GROUP_AT[1] - .02, .15, 2.0, 'Pour plain milk', () => this.pourCartonOverCup(), .16);
      } else if (this.trayCup && this.brewed && this.brewT <= 0 && this.steamT <= 0) {
        aimTry('traycup', this.GROUP_AT[0], this.GROUP_AT[1] - .02, .15, 2.0, `Take ${this.CUPS[this.trayCup]?.name || 'coffee'}`, () => this.takeTrayCup(), .16);
      }

      // Shot button
      const sTxt = this.brewT > 0 ? 'Pulling shot…'
        : this.pfState !== 'locked' ? 'Preheat flush'
        : !this.trayCup ? 'Flush shot'
        : 'Pull espresso shot';
      aimTry('shotbtn', this.SHOT_AT[0], this.SHOT_AT[1], .085, 2.0, sTxt, () => this.pullShot(), .11);

      // xmul MILK carton (pick up / return)
      if (this.heldTool === 'milk') {
        aimTry('milk', this.MILK_AT[0], this.MILK_AT[1], .16, 2.05, 'Put milk back', () => this.putMilkBack(), .18);
      } else if (this.milkPourT <= 0) {
        aimTry('milk', this.MILK_AT[0], this.MILK_AT[1], .16, 2.05, 'Take xmul milk', () => this.takeMilk(), .18);
      }

      // Stainless milk pitcher (pour milk in, pick up, or set down)
      if (this.heldTool === 'milk') {
        aimTry('pitcher', this.PITCHER_AT[0], this.PITCHER_AT[1], .10, 2.05, 'Pour milk into pitcher', () => this.pourMilkIntoPitcher(), .16);
      } else if (this.heldTool === 'pitcher') {
        aimTry('pitcher', this.PITCHER_AT[0], this.PITCHER_AT[1], .10, 2.05, 'Set pitcher down', () => this.putPitcherDown(), .16);
      } else if (this.steamT <= 0) {
        const pTxt = this.pitcherSteamed ? 'Take steamed milk' : 'Take milk pitcher';
        aimTry('pitcher', this.PITCHER_AT[0], this.PITCHER_AT[1], .10, 2.05, pTxt, () => this.takePitcher(), .16);
      }

      // Steam wand
      const wTxt = this.steamT > 0 ? 'Steaming milk…'
        : (this.pitcherMilk && !this.pitcherSteamed) ? 'Steam milk'
        : 'Purge steam wand';
      aimTry('steamwand', this.WAND_AT[0], this.WAND_AT[1], .22, 2.0, wTxt, () => this.steamWand(), .16);

      // Machine 1: 1-click coffee or tea
      aimTry('auto_coffee', this.AUTO_AT[0] - .11, this.AUTO_AT[1], .30, 2.0, this.autoOn ? 'Brewing…' : 'Get coffee', () => this.startAuto(w, 'coffee'), .16);
      aimTry('auto_tea', this.AUTO_AT[0] + .11, this.AUTO_AT[1], .30, 2.0, this.autoOn ? 'Brewing…' : 'Get tea', () => this.startAuto(w, 'tea'), .16);

      rayBest ||= soft;
      if (rayBest) {
        this.setAim(rayBest.id);
        try_(rayBest.p[0], rayBest.p[2], y, 2.6, {p: rayBest.p, text: rayBest.text, do: rayBest.do});
      }
    }

    // Toss held cup into any nearby dustbin (full, half-drunk, or empty)
    if (typeof Bag !== 'undefined' && Bag.has('coffee') && Bag.held === 'coffee' && typeof Own !== 'undefined' && Own.L) {
      for (const o of Own.L.objects) {
        if (o.f !== w.f || (o.m !== 'bin' && o.m !== 'bins')) continue;
        try_(o.x, o.v, w.y, 2.1, {p: [o.x, w.y + .68, o.v], text: 'Throw cup in dustbin', do: () => this.tossInBin(o)});
      }
    }
    // Look down or up while holding a cup to throw it anywhere (works on PC, Touch, Controller)
    if (typeof Bag !== 'undefined' && Bag.held === 'coffee' && ((w.tilt ?? 0) > .52 || (w.tilt ?? 0) < -.45)) {
      const up = (w.tilt ?? 0) < -.45;
      const tx = w.x + sin(w.h) * (up ? .65 : .85), tv = w.v + cos(w.h) * (up ? .65 : .85);
      try_(tx, tv, w.y, 1.5, {p: [tx, w.y + (up ? 2.15 : .18), tv], text: up ? 'Throw cup up' : 'Throw cup', do: () => this.throwCup(w)});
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
    else if (w.f === 0 && !Bag.has('coffee') && !(typeof Haunt !== 'undefined' && Haunt.on)) try_(-15.81, 14.19, w.y, 1.95, {p: [-15.81, w.y + 1.05, 14.19], text: 'Get water', do: () => this.say('All the cups here are torn. There are good ones upstairs.')});
    // Place held cup on an NPC's desk or any regular table/desk, or pick up a placed cup
    if (!(typeof Haunt !== 'undefined' && Haunt.on)) {
      if (typeof Bag !== 'undefined' && Bag.held === 'coffee') {
        for (const d of this.findNpcDesks()) {
          if (d.f !== w.f || this.deskCups.some(c => c.npcId === d.npcId)) continue;
          try_(d.x, d.v, w.y, 2.0, {p: [d.x, d.y + .14, d.v], text: `Place cup on ${d.name}’s desk`, do: () => this.placeOnDesk(d, w)});
        }
        for (const t of this.findTables(w)) {
          try_(t.x, t.v, w.y, 1.9, {p: [t.x, t.y + .14, t.v], text: 'Place cup', do: () => this.placeOnDesk(t, w)});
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
  MIDNIGHT_ROASTS: [
    'Are you mad?? Midnight espresso is necessary??',
    'So you want to drink cappuccino with the ghost?',
    'Bro she’s literally in the hallway and you want latte art?',
    'Yeah great idea, grind beans at 3 AM so she hears us from upstairs.',
  ],
  midnightRoast() {
    this.mRoastIdx = ((this.mRoastIdx ?? -1) + 1) % this.MIDNIGHT_ROASTS.length;
    this.say(this.MIDNIGHT_ROASTS[this.mRoastIdx], true);
  },
  nightOffer(w, at) {
    if (!w || w.f !== this.FLOOR) return null;
    if (typeof Bag !== 'undefined' && !Bag.has('coffee')) {
      for (const c of this.litterCups) {
        if (c.landed && c.f === w.f && at(c.x, c.v, 2.1, .95)) return {p: [c.x, c.y + .14, c.v], text: 'Pick up cup', do: () => this.pickLitterCup(c, w)};
      }
    }
    if (hypot(w.x + 19.6, w.v - 12.2) > 4.2) return null;
    const cy = w.y + this.COUNTER_Y;
    for (const b of Object.values(this.BEANS)) {
      if (at(b.pos[0], b.pos[1], 1.85, .85)) { this.setAim(b.id); return {p: [b.pos[0], cy + .20, b.pos[1]], text: `Scoop ${b.name} beans`, do: () => this.midnightRoast()}; }
    }
    if (at(this.GRIND_AT[0], this.GRIND_AT[1], 1.9, .9)) { this.setAim('grinder'); return {p: [this.GRIND_AT[0], cy + .30, this.GRIND_AT[1]], text: 'Grind beans', do: () => this.midnightRoast()}; }
    if (at(this.GROUP_AT[0], this.GROUP_AT[1], 1.9, .9)) { this.setAim('grouphead'); return {p: [this.GROUP_AT[0], cy + .28, this.GROUP_AT[1]], text: 'Brew espresso', do: () => this.midnightRoast()}; }
    if (at(this.WAND_AT[0], this.WAND_AT[1], 1.85, .9)) { this.setAim('steamwand'); return {p: [this.WAND_AT[0], cy + .22, this.WAND_AT[1]], text: 'Steam milk', do: () => this.midnightRoast()}; }
    if (at(this.AUTO_AT[0], this.AUTO_AT[1], 1.8, .9)) { this.setAim('auto_coffee'); return {p: [this.AUTO_AT[0], cy + .30, this.AUTO_AT[1]], text: 'Check dispenser', do: () => this.midnightRoast()}; }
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

  milkTex(gl, side = false) {
    const key = side ? 'xmulMilkSideV1' : 'xmulMilkFrontV1';
    if (typeof Bag === 'undefined' || !Bag.decalTex) return null;
    return Bag.decalTex(key, gl, (g, w, h) => {
      g.fillStyle = '#f6f8fb'; g.fillRect(0, 0, w, h);
      // Top blue wave header
      g.fillStyle = '#1584f2';
      g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0); g.lineTo(w, h * .18);
      g.bezierCurveTo(w * .72, h * .12, w * .34, h * .24, 0, h * .16); g.closePath(); g.fill();
      // Bottom blue splash wave
      g.beginPath(); g.moveTo(0, h); g.lineTo(w, h); g.lineTo(w, h * .72);
      g.bezierCurveTo(w * .74, h * .64, w * .52, h * .80, w * .28, h * .71);
      g.bezierCurveTo(w * .14, h * .66, w * .05, h * .78, 0, h * .73); g.closePath(); g.fill();
      // Little splash droplets
      g.beginPath(); g.arc(w * .24, h * .63, 7, 0, PI * 2); g.arc(w * .76, h * .61, 6, 0, PI * 2); g.arc(w * .48, h * .66, 5, 0, PI * 2); g.fill();
      if (!side) {
        g.fillStyle = '#1170d6'; g.textAlign = 'center';
        g.font = '800 50px Hind,sans-serif';
        g.fillText('xmul', w * .5, h * .40);
        g.font = '700 40px Hind,sans-serif';
        g.fillText('MILK', w * .5, h * .55);
        g.fillStyle = '#f4f8ff';
        g.font = '600 18px Hind,sans-serif';
        g.fillText('FRESH · 500 ml', w * .5, h * .88);
      } else {
        // Minimal nutrition facts panel + tiny barcode matching reference carton
        const bx = w * .14, by = h * .23, bw = w * .72, bh = h * .42;
        g.fillStyle = '#ffffff'; g.fillRect(bx, by, bw, bh);
        g.strokeStyle = '#1b2634'; g.lineWidth = 3; g.strokeRect(bx, by, bw, bh);
        g.fillStyle = '#1b2634'; g.textAlign = 'left';
        g.font = '700 17px Hind,sans-serif';
        g.fillText('Nutrition Facts', bx + 10, by + 24);
        g.fillRect(bx + 8, by + 32, bw - 16, 4);
        for (let i = 0; i < 6; i++) g.fillRect(bx + 10, by + 46 + i * 14, bw - 20 - (i % 2) * 18, 3);
        // Tiny barcode
        const cx = w * .28, cy = h * .77;
        g.fillStyle = '#ffffff'; g.fillRect(cx, cy, w * .44, h * .14);
        g.fillStyle = '#18202c';
        for (let i = 0; i < 14; i++) g.fillRect(cx + 8 + i * 6.5, cy + 5, i % 3 === 0 ? 4 : 2, h * .10);
      }
    });
  },
  milkRoof(r) {
    if (this.milkRoofGl === r.gl && this.milkRoofMesh) return this.milkRoofMesh;
    const m = new Mesh(), hw = .044, hd = .044, rh = .048, b = .175, blue = [.10, .54, .95], lt = [.18, .62, .98], dk = [.07, .42, .80];
    const tri = (a, c, d, col) => {
      const u = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
      let nx = u[1] * v[2] - u[2] * v[1], ny = u[2] * v[0] - u[0] * v[2], nz = u[0] * v[1] - u[1] * v[0];
      const l = hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
      for (const p of [a, c, d]) m.v(p, [nx, ny, nz], col);
    };
    const fl = [-hw, b, hd], fr = [hw, b, hd], bl = [-hw, b, -hd], br = [hw, b, -hd], ml = [-hw, b + rh, 0], mr = [hw, b + rh, 0];
    tri(fl, fr, mr, lt); tri(fl, mr, ml, lt);
    tri(br, bl, ml, blue); tri(br, ml, mr, blue);
    tri(bl, fl, ml, dk);
    tri(fr, br, mr, dk);
    this.milkRoofGl = r.gl;
    return this.milkRoofMesh = r.upload(m);
  },
  /** Render live physical world: bean bags, mat/tamper/portafilter, cups, highlight ring, smoke/steam, shards, midnight hooks. */
  draw(r, w) {
    if (!w) return;
    r.rise = 0;

    // 1. Spilled coffee/tea/water puddles + scattered porcelain shards when a ceramic mug/espresso shatters
    this.wisps.length = 0;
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
      const pCol = this.drinkColor(s);
      const eCol = isWater ? [.92, .97, 1.0] : pCol.map(q => min(1, q * 1.32));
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

    if (w.f !== this.FLOOR || typeof Own === 'undefined' || !Own.on) { this.drawWisps(r); return; }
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

    // 3. Grinder physical state: hopper fill, vibration jitter, roast smoke wisps, falling beans & powder stream
    const [gx, gv] = this.GRIND_AT;
    const gVib = (this.grindingT > 0 && !calm) ? sin(this.t * 64) * .006 : 0;
    if (this.aimId === 'grinder') ring(gx, gv, .12);
    if (this.hopperBean || this.grindingT > 0) {
      const bc = this.BEANS[this.hopperBean || 'xestle']?.col || [.17, .085, .04];
      const bc2 = [min(1, bc[0] * 1.45), min(1, bc[1] * 1.40), min(1, bc[2] * 1.35)];
      const hFrac = this.grindingT > 0 ? this.grindingT / 2.8 : 1;
      const topY = baseY + .30 + hFrac * .045;
      r.orb(gx + gVib, topY, gv + .01, .062, .022 + hFrac * .018, bc);
      for (let i = 0; i < 7; i++) {
        const a = i * 2.39996, rad = i === 0 ? 0 : .034 * (.55 + .45 * ((i % 2) * .6 + .4));
        const bx = gx + gVib + cos(a) * rad, bv = gv + .01 + sin(a) * rad, by = topY + .016 + (i === 0 ? .01 : .004);
        const col = i % 2 ? bc2 : bc;
        r.orb(bx, by, bv, .0115, .0065, col, .0075, a + .4);
      }
    }
    if (this.grindingT > 0 && !calm) {
      // Shaking housing highlight strip + soft translucent warm-grey roast haze wisps
      r.cube(gx + gVib * 1.4, baseY + .01, gv - .01, .185, .21, .215, PI, [.18, .19, .21]);
      for (let i = 0; i < 5; i++) {
        const ph = (this.t * .85 + i * .20) % 1;
        this.wisps.push({
          x: gx + sin(this.t * 1.8 + i * 2.3) * (.018 + ph * .042),
          y: baseY + .20 + ph * .34,
          v: gv - .08 - ph * .06 + cos(this.t * 1.4 + i) * .016,
          size: .065 + ph * .14,
          alpha: sin(ph * PI) * .24,
          col: [.80, .74, .67],
          seed: i * 1.7 + ph * .6,
        });
      }
    }
    if (this.pourBeansT > 0 && !calm) {
      const bc = this.BEANS[this.hopperBean || 'xestle']?.col || [.16, .08, .04];
      const bc2 = [min(1, bc[0] * 1.45), min(1, bc[1] * 1.40), min(1, bc[2] * 1.35)];
      for (let i = 0; i < 7; i++) {
        const ph = (this.t * 3.8 + i * .143) % 1;
        const bx = gx + sin(i * 2.7 + ph * 4) * .026, by = baseY + .56 - ph * .24, bv = gv + .01 + cos(i * 3.1) * .018;
        r.orb(bx, by, bv, .012, .0065, i % 2 ? bc2 : bc, .008, i * 1.1 + ph * 5);
      }
    }
    if (this.doseAnimT > 0 && !calm) {
      const bc = this.BEANS[this.pfBean || 'xestle']?.col || [.16, .08, .04];
      r.bar([gx, baseY + .14, gv - .12], [gx, baseY + .04, gv - .14], .012, bc, .022);
    }

    // 4. Tamping mat, smooth hollow portafilter (on top of espresso machine OR twist-locked on group head), and tamper
    const [mx, mv] = this.MAT_AT, [tx, tv] = this.TAMPER_AT, my = baseY + this.MAT_Y_OFF;
    r.cube(mx + .07, my, mv, .26, .008, .14, PI, [.11, .11, .13]);
    if (this.pfState === 'mat') {
      if (this.aimId === 'portafilter') ring(mx, mv, .078, my + .010);
      const pfM = this.getPfMesh(r);
      r.bar([mx + .035, my + .034, mv - .015], [mx + .125, my + .028, mv - .095], .012, [.11, .11, .13], .010);
      r.put(pfM, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, mx, my + .034, -mv, 1], [1, 1, 1], [.78, .81, .85]);
      if (this.pfDose > .05) {
        const bc = this.BEANS[this.pfBean || 'xestle']?.col || [.16, .08, .04];
        r.orb(mx, my + (this.pfTamped ? .048 : .058), mv, .031, this.pfTamped ? .008 : .018, bc);
      }
    } else if (this.pfState === 'locked') {
      const [gpx, gpv] = this.GROUP_AT;
      const a = mix(.65, 0, sm(this.lockAnimT));
      r.bar([gpx, baseY + .21, gpv], [gpx, baseY + .242, gpv], .038, [.78, .80, .82], .040);
      r.bar([gpx + sin(a) * .03, baseY + .22, gpv - cos(a) * .03], [gpx + sin(a) * .16, baseY + .205, gpv - cos(a) * .16], .014, [.11, .11, .13], .011);
    }
    if (this.aimId === 'tamper') ring(tx, tv, .052, my + .010);
    const tampDip = this.tampAnimT > 0 ? sin(this.tampAnimT * PI) * .045 : 0;
    r.bar([tx, my + .008 + tampDip, tv], [tx, my + .024 + tampDip, tv], .028, steel, .028);
    r.bar([tx, my + .024 + tampDip, tv], [tx, my + .095 + tampDip, tv], .014, [.36, .20, .12], .022);

    // 5. Highlight rings for group head, shot button, steam wand
    if (this.aimId === 'grouphead') ring(this.GROUP_AT[0], this.GROUP_AT[1], .075, baseY + .245);
    if (this.aimId === 'shotbtn') ring(this.SHOT_AT[0], this.SHOT_AT[1], .045, baseY + .088);
    if (this.aimId === 'steamwand') ring(this.WAND_AT[0], this.WAND_AT[1], .065, baseY + .11);

    // 6. Stainless milk pitcher next to steam wand (docks under wand while steaming; hides while held)
    const [ptx, ptv] = this.PITCHER_AT;
    if (this.aimId === 'pitcher' && this.heldTool !== 'pitcher') ring(ptx, ptv, .058, baseY + .008);
    if (this.steamT > 0) {
      const wx = this.WAND_AT[0], wv = this.WAND_AT[1], wob = calm ? 0 : sin(this.t * 16) * .004;
      r.bar([wx + wob, baseY + .065, wv - .01], [wx + wob, baseY + .155, wv - .01], .038, steel, .034);
      r.bar([wx + wob, baseY + .142, wv - .01], [wx + wob, baseY + .154, wv - .01], .032, [.97, .96, .93], .032);
    } else if (this.heldTool !== 'pitcher') {
      r.bar([ptx, baseY, ptv], [ptx, baseY + .10, ptv], .038, steel, .034);
      r.bar([ptx + .036, baseY + .078, ptv], [ptx + .052, baseY + .022, ptv], .007, steel);
      if (this.pitcherMilk) {
        const mCol = this.pitcherSteamed ? [.98, .97, .94] : [.93, .92, .88];
        r.bar([ptx, baseY + .088, ptv], [ptx, baseY + (this.pitcherSteamed ? .104 : .097), ptv], .030, mCol, .030);
        if (this.pitcherSteamed) r.orb(ptx, baseY + .103, ptv, .029, .010, [.99, .98, .96]);
      }
    }
    // White milk pour stream into pitcher
    if (this.milkPourT > 0) {
      r.bar([ptx + .04, baseY + .24, ptv - .03], [ptx, baseY + .09, ptv], .009, [.96, .95, .92], .007);
    }
    // White steamed milk pour stream into cup on drip tray
    if (this.milkCupT > 0 && this.trayCup) {
      const cx_ = this.GROUP_AT[0], cv_ = this.GROUP_AT[1] - .01;
      r.bar([cx_ + .035, baseY + .29, cv_ - .04], [cx_, baseY + .17, cv_], .0085, [.98, .97, .94], .0065);
    }

    // 6b. "xmul milk" blue-and-white gable-top milk packet beside the milk pitcher (hides while held)
    if (this.heldTool !== 'milk') {
      const [mx, mv] = this.MILK_AT, mw = .088, md = .088, mh = .175;
      if (this.aimId === 'milk') ring(mx, mv, .072, baseY + .008);
      r.cube(mx, baseY, mv, mw, mh, md, 0, [.95, .96, .98]);
      r.put(this.milkRoof(r), matrixOf(mx, baseY, mv, 0, 0, 0, [1, 1, 1]), [1, 1, 1], [.10, .54, .95]);
      // Upright folded heat-seal ridge fin
      r.cube(mx, baseY + mh + .046, mv, mw + .002, .016, .009, 0, [.09, .50, .91]);
      if (gl && u && r.quad) {
        const fTex = this.milkTex(gl, false), sTex = this.milkTex(gl, true);
        if (fTex) {
          gl.bindTexture(gl.TEXTURE_2D, fTex);
          gl.uniformMatrix4fv(u.model, false, matrixOf(mx, baseY + mh / 2, mv - md / 2 - .0016, PI, 0, 0, [mw * .98, mh * .98, 1]));
          gl.uniform3f(u.stretch, 1, 1, 1); gl.uniform4f(u.paint, 0, 0, 0, 0);
          gl.bindVertexArray(r.quad.vao); gl.drawArrays(gl.TRIANGLES, 0, r.quad.n);
        }
        if (sTex) {
          gl.bindTexture(gl.TEXTURE_2D, sTex);
          for (const [ox, ang_] of [[mw / 2 + .0016, PI / 2], [-mw / 2 - .0016, -PI / 2]]) {
            gl.uniformMatrix4fv(u.model, false, matrixOf(mx + ox, baseY + mh / 2, mv, ang_, 0, 0, [md * .98, mh * .98, 1]));
            gl.uniform3f(u.stretch, 1, 1, 1); gl.uniform4f(u.paint, 0, 0, 0, 0);
            gl.bindVertexArray(r.quad.vao); gl.drawArrays(gl.TRIANGLES, 0, r.quad.n);
          }
        }
        gl.bindTexture(gl.TEXTURE_2D, r.sheet);
      }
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
        const liqY = gy + .012 + (h - .016) * fillFrac;
        const bc = this.drinkColor({drink: 'coffee', milk: this.milkMode, frothed: this.frothed, cupType: this.trayCup});
        r.bar([cx, liqY, cv], [cx, liqY + .004, cv], r1 * .82, bc, r1 * .84);
        if (this.milkMode === 'steamed' || this.frothed) {
          const fc = [.98, .96, .91], cm = [.74, .44, .19], rk = r1 * .78;
          // Rich warm crema ring + layered wings + tucked crown heart matching the held cup
          r.bar([cx, liqY + .0042, cv], [cx, liqY + .0054, cv], r1 * .83, [.58, .27, .09], r1 * .85);
          r.bar([cx, liqY + .0048, cv], [cx, liqY + .0058, cv], rk * .90, cm, rk * .90);
          r.orb(cx, liqY + .0060, cv + rk * .06, rk * .74, .0016, fc, rk * .62);
          r.orb(cx, liqY + .0064, cv + rk * .08, rk * .56, .0016, cm, rk * .46);
          r.orb(cx, liqY + .0068, cv + rk * .10, rk * .38, .0016, fc, rk * .34);
          if (this.artType === 'tulip' || this.artType === 'leaf') {
            r.orb(cx - rk * .22, liqY + .0070, cv - rk * .08, rk * .24, .0015, fc, rk * .14);
            r.orb(cx + rk * .22, liqY + .0070, cv - rk * .08, rk * .24, .0015, fc, rk * .14);
          }
          r.orb(cx - rk * .11, liqY + .0072, cv - rk * .32, rk * .16, .0016, fc);
          r.orb(cx + rk * .11, liqY + .0072, cv - rk * .32, rk * .16, .0016, fc);
          r.orb(cx, liqY + .0072, cv - rk * .20, rk * .14, .0016, fc);
        }
      }
      if ((this.brewed || this.brewT > 0) && !calm) {
        const n = this.brewT > 0 ? 4 : 3;
        for (let i = 0; i < n; i++) {
          const ph = (this.t * (this.brewT > 0 ? .95 : .55) + i / n) % 1;
          this.wisps.push({
            x: cx + sin(this.t * 1.6 + i * 2.1) * (.008 + ph * .028),
            y: gy + h + .02 + ph * .28,
            v: cv + cos(this.t * 1.3 + i) * (.006 + ph * .016),
            size: .048 + ph * .11,
            alpha: sin(ph * PI) * (this.brewT > 0 ? .24 : .16),
            col: [.95, .94, .92],
            seed: i * 2.3 + .4,
          });
        }
      }
    }
    if (this.brewT > 0 || this.flushT > 0) {
      const cx = this.GROUP_AT[0], cv = this.GROUP_AT[1] - .01;
      const sc_ = this.flushT > 0 ? [.76, .84, .88] : [.22, .10, .045];
      for (const ox of [-.013, .013]) r.bar([cx + ox, baseY + .210, cv], [cx + ox, baseY + .115, cv], .0034, sc_, .0026);
    }

    // 9. Soft translucent white steam wisps (manual steam / purge OR midnight self-hiss!)
    if ((this.steamT > 0 || this.purgeT > 0 || this.ghostHissT > 0) && !calm) {
      const wx = this.WAND_AT[0], wv = this.WAND_AT[1], wy0 = baseY + .115;
      const n = this.steamT > 0 ? 7 : 5;
      for (let i = 0; i < n; i++) {
        const ph = (this.t * 1.7 + i / n) % 1;
        this.wisps.push({
          x: wx + sin(i * 2.1 + this.t * 2.8) * (.012 + ph * .045),
          y: wy0 + ph * .28,
          v: wv - ph * .11 + cos(i * 1.7 + this.t * 2.1) * .014,
          size: .062 + ph * .17,
          alpha: sin(ph * PI) * (this.steamT > 0 ? .34 : .26),
          col: [.96, .95, .93],
          seed: i * 1.9 + 3.1,
        });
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
          const ph = (this.t * .5 + j * .5) % 1;
          this.wisps.push({
            x: cx + sin(this.t * 1.4 + j * 2.5) * (.008 + ph * .020),
            y: baseY + .10 + ph * .20,
            v: cv,
            size: .042 + ph * .078,
            alpha: sin(ph * PI) * .18,
            col: [.93, .92, .90],
            seed: j * 3.1 + 5.2,
          });
        }
      }
      if (!this.ghostCurtainGone && w.x > -12.5 && w.x < -2.0) {
        const sx = -17.35, sv = 11.1, sy = Own.ys?.[this.FLOOR] ?? 0;
        r.bar([sx, sy + .05, sv], [sx, sy + 1.50, sv], .16, [.06, .06, .08], .14);
        r.orb(sx, sy + 1.66, sv, .11, .13, [.06, .06, .08]);
      }
    }
    this.drawWisps(r);
  },
  makeWisp(r) {
    const gl = this.wispGl = r.gl;
    this.wispP = r.program(`#version 300 es
layout(location=0) in vec2 q;
uniform mat4 vp; uniform vec3 pos, right, up; uniform float size;
out vec2 U;
void main(){ U = q; vec3 P = pos + right * (q.x - .5) * size + up * (q.y - .5) * size; gl_Position = vp * vec4(P, 1.); }`, `#version 300 es
precision highp float;
in vec2 U; layout(location=0) out vec4 O;
uniform vec3 col; uniform float alpha, seed, t;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + 1.), f.x), f.y); }
void main(){
  vec2 p = U - .5;
  float r = length(p * vec2(1.18, 1.0));
  float curl = n(U * 3.8 + vec2(seed, -t * .45)) * .65 + n(U * 7.2 - vec2(t * .25, seed * 1.3)) * .35;
  float edge = smoothstep(.50, .10, r + (curl - .45) * .28);
  float a = edge * edge * alpha;
  if (a < .004) discard;
  O = vec4(col, a);
}`);
    this.wispVao = gl.createVertexArray();
    gl.bindVertexArray(this.wispVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null);
  },
  drawWisps(r, list = this.wisps, time = this.t) {
    if (!list?.length || !r?.gl || !r?.cam) return;
    const gl = r.gl, cam = r.cam;
    if (this.wispGl !== gl || !this.wispP) this.makeWisp(r);
    const {u} = this.wispP, ink = r.ink?.ok && r.ink;
    const R = cam.r || [1, 0, 0], U = cam.u || [0, 1, 0], rise = r.rise || 0;
    const prevCull = gl.isEnabled(gl.CULL_FACE);
    const prevBlend = gl.isEnabled(gl.BLEND);
    const prevDepthMask = gl.getParameter(gl.DEPTH_WRITEMASK);
    if (ink) ink.shapes(false);
    gl.useProgram(this.wispP.p);
    gl.uniformMatrix4fv(u.vp, false, cam.vp);
    gl.uniform3f(u.right, R[0], R[1], R[2]);
    gl.uniform3f(u.up, U[0], U[1], U[2]);
    gl.uniform1f(u.t, time);
    if (prevCull) gl.disable(gl.CULL_FACE);
    gl.depthMask(false);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.bindVertexArray(this.wispVao);
    for (const w of list) {
      if (w.alpha <= .005) continue;
      gl.uniform3f(u.pos, w.x, w.y - rise, -w.v);
      gl.uniform1f(u.size, w.size);
      gl.uniform3f(u.col, w.col[0], w.col[1], w.col[2]);
      gl.uniform1f(u.alpha, w.alpha);
      gl.uniform1f(u.seed, w.seed || 0);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    }
    gl.bindVertexArray(null);
    if (!prevBlend) gl.disable(gl.BLEND);
    gl.depthMask(prevDepthMask);
    if (prevCull) gl.enable(gl.CULL_FACE);
    if (ink) ink.shapes(true);
    gl.useProgram(r.lit.p);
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
        const liq = this.drinkColor(c);
        if (c.cupType !== 'takeaway') {
          const ly = cy + .010 + (h - .016) * c.fill;
          r.bar([cx, ly, cv], [cx, ly + .004, cv], r1 * .82, liq, r1 * .84);
          if (c.fill < .9) { const t = cy + h + (c.cupType === 'paper' || c.cupType === 'water' ? .0042 : .0002); r.bar([cx, t, cv], [cx, t + .0006, cv], r1 * .86, liq.map((q, i) => q * .62 + body[i] * .06), r1 * .86); } // seen from above: down in the cup
          if (isWater) {
            r.bar([cx - r1 * .46, ly + .0046, cv - r1 * .32], [cx + r1 * .18, ly + .0046, cv - r1 * .48], .0020, [.96, .99, 1.0], .0016);
            r.bar([cx - r1 * .26, ly + .0046, cv + r1 * .06], [cx + r1 * .36, ly + .0046, cv - r1 * .14], .0014, [.96, .99, 1.0], .0012);
          }
        }
        if (!isWater && c.fill > .1 && !calm) {
          for (let i = 0; i < 2; i++) {
            const ph = (this.t * .55 + i * .5) % 1;
            this.wisps.push({
              x: cx + sin(this.t * 1.5 + i * 2.2) * (.006 + ph * .020),
              y: cy + h + .02 + ph * .22,
              v: cv,
              size: .042 + ph * .085,
              alpha: sin(ph * PI) * .17,
              col: [.95, .94, .92],
              seed: i * 2.7 + cx * .1,
            });
          }
        }
      }
    }
  },

  /** Smooth seamless hollow stainless-steel portafilter basket lathe mesh (single ink silhouette, zero ring seams). */
  getPfMesh(r) {
    if (this.pfMesh && this.pfMeshGl === r.gl) return this.pfMesh;
    this.pfMeshGl = r.gl;
    // Cross-section [radius, y, nr, ny]: outer bottom -> outer wall -> rounded lip -> deep inner wall -> recessed shiny floor
    const prof = [
      [0,     -.026,   0,   -1],
      [.018,  -.025,   .35, -.94],
      [.031,  -.018,   .72, -.69],
      [.0375, -.008,   .96, -.28],
      [.039,   .006,   1,    0],
      [.041,   .016,   .96,  .28],
      [.0435,  .021,   .70,  .71],
      [.0420,  .0235,  0,    1],
      [.0365,  .0235,  0,    1],
      [.0340,  .021,  -.70,  .71],
      [.0335,  .006,  -1,    0],
      [.0325, -.004,  -.90,  .44],
      [.026,  -.007,  -.25,  .97],
      [0,     -.0075,  0,    1],
    ];
    const m = new Mesh(), Q = 22;
    for (let i = 0; i < prof.length - 1; i++) {
      for (let j = 0; j < Q; j++) {
        for (const [p, q] of [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]]) {
          const [rad, y, nr, ny] = prof[i + p], b = 2 * PI * (j + q) / Q;
          const cb = cos(b), sb = sin(b);
          m.v([rad * cb, y, rad * sb], [nr * cb, ny, nr * sb], [1, 1, 1]);
        }
      }
    }
    this.pfMesh = r.upload(m);
    return this.pfMesh;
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
      // Handleless tapered ceramic/steel dosing cup filled with distinct low-poly coffee beans
      const bc = this.BEANS[this.heldBean]?.col || [.16, .08, .04];
      const bc2 = [min(1, bc[0] * 1.55), min(1, bc[1] * 1.48), min(1, bc[2] * 1.40)];
      const crease = [bc[0] * .38, bc[1] * .35, bc[2] * .35];
      const cx = .085, cy = -.095, cz = .315;
      // Cup body & subtle inner lip (tilted slightly toward camera so beans read clearly)
      r.bar(pt(cx + .004, cy - .046, cz - .010), pt(cx, cy + .018, cz + .004), .028, [.24, .25, .28], .040);
      r.bar(pt(cx, cy + .014, cz + .003), pt(cx, cy + .022, cz + .005), .0415, [.86, .87, .89], .0415);
      // Dark interior recessed bed so beans sit inside the cup rather than floating on top
      r.bar(pt(cx, cy + .008, cz + .002), pt(cx, cy + .016, cz + .004), .035, crease, .036);
      // 13 distinct chunky low-poly oval coffee beans with dark center creases
      const yaw = atan2(F[0], F[2]);
      const beans = [
        [0, 0, .016, .012, 0], [.018, .005, .015, .010, .6], [-.017, .006, .015, .011, -.5],
        [.008, -.016, .015, .009, 1.1], [-.010, -.015, .014, .010, -.9], [.014, .017, .013, .007, .3],
        [-.013, .018, .014, .008, -.7], [.025, -.007, .012, .006, 1.4], [-.024, -.004, .012, .006, -1.3],
        [.002, .021, .013, .007, .1], [-.002, -.023, .012, .006, .8], [.009, .009, .021, .011, -.4],
        [-.009, -.004, .020, .010, .5],
      ];
      for (let i = 0; i < beans.length; i++) {
        const [ox, oz, oy, r_, a] = beans[i];
        const bp = pt(cx + ox, cy + oy, cz + .004 + oz);
        const col = i % 3 === 0 ? bc2 : bc;
        r.orb(...bp, .0095, .0062, col, .0068, yaw + a);
        const dx = cos(yaw + a) * .0058, dv = -sin(yaw + a) * .0058;
        r.bar([bp[0] - dx, bp[1] + .0052, bp[2] - dv], [bp[0] + dx, bp[1] + .0052, bp[2] + dv], .0016, crease, .0016);
      }
    } else if (this.heldTool === 'portafilter') {
      // Properly joined espresso portafilter built in camera-local space (tilted slightly toward eye)
      const gx = .065, gy = -.095, gz = .325;
      const chrome = [.78, .80, .82], chromeLt = [.88, .90, .92], chromeDk = [.54, .57, .60];
      const grip = [.10, .10, .12];
      // Basket axis tilted slightly toward the player so the top rim & grounds read cleanly
      const bAt = (h, ox = 0, oz = 0) => pt(gx + ox, gy + h * .92 + oz * .38, gz - h * .38 + oz * .92);
      // 1. Smooth seamless hollow stainless-steel basket (zero seams, deep shiny interior)
      const o = bAt(0, 0, 0), ux = bAt(0, 1, 0), uy = bAt(1, 0, 0), uz = bAt(0, 0, 1);
      const ax = [ux[0] - o[0], ux[1] - o[1], -(ux[2] - o[2])];
      const ay = [uy[0] - o[0], uy[1] - o[1], -(uy[2] - o[2])];
      const az = [uz[0] - o[0], uz[1] - o[1], -(uz[2] - o[2])];
      const pfMat = [ax[0], ax[1], ax[2], 0, ay[0], ay[1], ay[2], 0, az[0], az[1], az[2], 0, o[0], o[1], -o[2], 1];
      r.put(this.getPfMesh(r), pfMat, [1, 1, 1], [.78, .81, .85]);
      // Subtle specular sheen down on the recessed inner steel bottom
      if (this.pfDose <= .04) {
        r.bar(bAt(-.0072), bAt(-.0065), .021, [.90, .93, .97], .021);
      }
      // 2. Two bayonet locking ears protruding cleanly from the outer wall
      for (const s of [-1, 1]) {
        r.bar(bAt(.013, s * .038, 0), bAt(.013, s * .051, 0), .0052, chromeLt, .0048);
      }
      // 3. Twin pouring spouts underneath the basket belly
      r.bar(bAt(-.025), bAt(-.036), .010, chromeDk, .0075);
      for (const s of [-1, 1]) {
        r.bar(bAt(-.033, s * .003, 0), bAt(-.039, s * .018, -.002), .0042, chromeDk, .0032);
      }
      // 4. Solid chrome neck/ferrule starting at outer wall (zero gap, never pokes inside hollow bowl)
      const n0 = pt(gx + .032, gy - .012, gz - .017);
      const n1 = pt(gx + .056, gy - .022, gz - .030);
      r.bar(n0, n1, .0115, chrome, .0105);
      // Bolster collar ring joining ferrule to handle
      const c0 = pt(gx + .052, gy - .020, gz - .028);
      const c1 = pt(gx + .062, gy - .025, gz - .033);
      r.bar(c0, c1, .0145, chromeLt, .0145);
      // 5. Ergonomic tapered matte-black handle firmly seated inside the bolster
      const h0 = pt(gx + .056, gy - .022, gz - .030);
      const h1 = pt(gx + .168, gy - .088, gz - .122);
      r.bar(h0, h1, .0128, grip, .0178);
      // End cap ring on grip tail
      const h2 = pt(gx + .174, gy - .092, gz - .127);
      r.bar(h1, h2, .0178, chromeDk, .012);
      // 6. Coffee grounds / tamped puck aligned to the exact basket axis (never floats off!)
      if (this.pfDose > .04) {
        const bc = this.BEANS[this.pfBean || 'xestle']?.col || [.16, .08, .04];
        const bcDk = [bc[0] * .72, bc[1] * .70, bc[2] * .70];
        if (this.pfTamped) {
          r.bar(bAt(-.006), bAt(.0165), .0328, bcDk, .0328);
          r.bar(bAt(.0160), bAt(.0178), .0324, bc, .0320);
        } else {
          const k = cl(this.pfDose, .2, 1);
          r.bar(bAt(-.006), bAt(.020), .0328, bcDk, .0324);
          r.bar(bAt(.0195), bAt(.0195 + .011 * k), .0295 * (.65 + .35 * k), bc, .021 * (.65 + .35 * k));
          r.bar(bAt(.0195 + .010 * k), bAt(.0195 + .018 * k), .0185 * (.65 + .35 * k), bcDk, .009 * k);
        }
      }
    } else if (this.heldTool === 'milk') {
      // Blue-and-white xmul MILK gable-top carton in hand
      const yaw = atan2(F[0], F[2]), mP = pt(.095, -.105, .315);
      r.cube(mP[0], mP[1] - .055, mP[2], .068, .122, .068, yaw, [.95, .96, .98]);
      r.cube(mP[0], mP[1] + .028, mP[2], .070, .038, .070, yaw, [.10, .54, .95]);
      r.cube(mP[0], mP[1] + .064, mP[2], .068, .022, .042, yaw, [.10, .54, .95]);
      r.cube(mP[0], mP[1] + .084, mP[2], .070, .014, .010, yaw, [.08, .48, .88]);
      r.cube(mP[0], mP[1] - .050, mP[2], .070, .016, .070, yaw, [.10, .54, .95]);
    } else if (this.heldTool === 'pitcher') {
      // Stainless steel milk pitcher in hand (shows white milk or steamed microfoam inside!)
      const px = .085, py = -.095, pz = .315;
      const steel = [.76, .79, .83], steelLt = [.89, .91, .94];
      r.bar(pt(px, py - .048, pz), pt(px, py + .046, pz), .038, steel, .034);
      r.bar(pt(px, py + .040, pz), pt(px, py + .048, pz), .036, steelLt, .036);
      // Side handle
      r.bar(pt(px + .035, py + .028, pz - .005), pt(px + .055, py + .005, pz - .008), .006, steel, .006);
      r.bar(pt(px + .055, py + .005, pz - .008), pt(px + .035, py - .030, pz - .005), .006, steel, .006);
      // Live milk / steamed microfoam inside
      if (this.pitcherMilk) {
        const mCol = this.pitcherSteamed ? [.98, .97, .94] : [.93, .92, .88];
        r.bar(pt(px, py + .038, pz), pt(px, py + (this.pitcherSteamed ? .053 : .047), pz), .029, mCol, .029);
        if (this.pitcherSteamed) r.orb(...pt(px, py + .052, pz), .028, .011, [.99, .98, .96]);
      } else {
        r.bar(pt(px, py + .038, pz), pt(px, py + .044, pz), .029, [.54, .58, .62], .029);
      }
    }
  },
};
