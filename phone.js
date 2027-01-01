'use strict';
// The app on the phone: what it knows, what it says, and the particles. It is told no more than the real one is:
// the codes its camera reads, the steps, the compass, roughly the GPS outdoors, and what stands in the way.

// ---- The voice ----
const Voice = {
  /** Silent: not a word and not a beep, whatever it is about. What it would have said can still be read. */
  get silent() { return App.quietly; },
  ctx: null, on: true, vol: 1, queue: [], now: null, missing: new Set(), still: new Set() /* only to be read (dev-story.js) */, clips: {}, level: 0,
  key(s) { const n = s.toLowerCase().replace(/'/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); return n; },
  unlock() { if (!this.ctx) { const A = window.AudioContext || window.webkitAudioContext; if (A) { const c = this.ctx = new A(), g = this.all = c.createGain(), end = this.end = c.createGain(); end.connect(c.destination); Object.defineProperty(c, 'destination', {value: end}); /* every sound of the game ends here, so that nothing gets past the sound button and Q */ this.mute(); g.connect(end); /* the app's voice, its beeps and the phone's ringing go through this one and follow the phone's volume keys (inspect.js); the world around plays past it */ let v = NaN; try { v = parseFloat(localStorage.getItem('volume')); } catch {} this.loud(isNaN(v) ? this.vol : v); } } this.ctx?.resume?.(); },
  /** The sound button and Q: no sound at all, whoever makes it. */
  mute() { if (this.end) this.end.gain.setTargetAtTime(this.on && !this.silent ? 1 : 0, this.ctx.currentTime, .015); },
  /** How loud the phone is, 0 to 1. Steps, wind, people and everything else in the world stay as they are. */
  loud(v) { this.vol = round(cl(v) * 10) / 10; if (this.all) this.all.gain.setTargetAtTime(this.vol ** 2, this.ctx.currentTime, .02); try { localStorage.setItem('volume', this.vol); } catch {} },
  async clip(s) {
    const k = this.key(s), c = window.VOICE_CLIPS?.[k]; if (!c || !this.ctx) return null;
    if (!this.clips[k]) { const b = atob(c[1]), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); this.clips[k] = this.ctx.decodeAudioData(u.buffer).catch(() => null); }
    return this.clips[k];
  },
  seconds(s) { return window.VOICE_CLIPS?.[this.key(s)]?.[0] ?? .5 + s.length / 15; },
  say(text, {polite = false, then} = {}) {
    if (this.dead || this.only && text !== this.only) { if (then) this.queue.push({then}); return true; } // the phone is broken for tonight
    if (polite && this.busy) return false; if (!polite) this.stop();
    for (const s of text.split(/(?<=[.!?]) /)) this.queue.push({s, left: this.seconds(s) + .12});
    if (then) this.queue.push({then}); return true;
  },
  add(text, then) { if (text && !this.dead && !this.only) for (const s of text.split(/(?<=[.!?]) /)) this.queue.push({s, left: this.seconds(s) + .12}); if (then) this.queue.push({then}); },
  stop() { this.queue = []; this.hush(); this.now = null; },
  hush() { try { this.src?.stop(); } catch {} this.src = null; if (this.spoke) { speechSynthesis.cancel(); this.spoke = false; } },
  get busy() { return !!(this.now || this.queue.length); },
  tick(dt) {
    if (this.now) { this.now.left -= dt; if (this.now.left <= 0) this.now = null; }
    while (!this.now && this.queue.length) { const q = this.queue.shift(); if (q.then) { q.then(); continue; } this.now = q; App.caption = q.s; this.start(q); }
    this.level += ((this.now ? .55 + .45 * sin(performance.now() / 90) : 0) - this.level) * min(1, dt * 8);
  },
  async start(q) {
    if (window.VOICE_CLIPS && !VOICE_CLIPS[this.key(q.s)]) this.missing.add(q.s); if (this.still.has(q.s) && !window.VOICE_CLIPS?.[this.key(q.s)]) return;
    if (!this.on || !this.ctx || this.silent) return;
    const buf = await this.clip(q.s); if (this.now !== q || !this.on || this.silent) return;
    if (buf) { this.hush(); const n = this.src = this.ctx.createBufferSource(); n.buffer = buf; n.playbackRate.value = this.rate || 1; n.connect(this.all); n.start(); q.left = max(q.left, .1); }
    else if (window.speechSynthesis) { const u = new SpeechSynthesisUtterance(q.s); u.lang = 'en-IN'; u.rate = 1.05; u.volume = this.vol; this.spoke = true; speechSynthesis.speak(u); }
  },
  beep(notes) {
    if (this.dead || !this.on || !this.ctx || this.silent) return; let t = this.ctx.currentTime + .01;
    for (const [f, d, g = .12] of notes) { const o = this.ctx.createOscillator(), v = this.ctx.createGain(); o.frequency.value = f; o.type = 'sine'; v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + .012); v.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(v).connect(this.all); o.start(t); o.stop(t + d + .02); t += d * .7; }
  },
};

// ---- Its words, as in the app ----
const STEP = .72;
const steps = m => max(1, round(m / STEP));
const dist = m => m < 1.5 ? 'a step or two' : m < 25 ? `about ${steps(m)} steps` : m < 30 ? `about ${round(m)} metres` : `about ${round(m / 5) * 5} metres`;
const LANDMARKS = new Set(['GATE', 'BUILDING_ENTRANCE', 'ROOM', 'LIFT', 'STAIRCASE', 'JUNCTION']);
const landmark = n => LANDMARKS.has(NODES[n].type) ? NODES[n].name : null;
const TURN = {straight: 'Go straight', sleft: 'Bear slightly left', sright: 'Bear slightly right', left: 'Turn left', right: 'Turn right', around: 'Turn around'};
const turnOf = a => { const d = abs(a) / RAD; return d < 20 ? 'straight' : d < 50 ? (a > 0 ? 'sright' : 'sleft') : d < 145 ? (a > 0 ? 'right' : 'left') : 'around'; };
const legWords = (turn, first, m, name) => { const to = name ? ` to ${name}` : ''; return turn === 'straight' ? (first ? `Go straight for ${dist(m)}${to}.` : `Keep going straight, ${dist(m)}${to}.`) : `${TURN[turn]} and walk ${dist(m)}${to}.`; };
const thenWords = turn => turn && turn !== 'straight' ? ` Then ${TURN[turn].toLowerCase()}.` : '';
const spot = n => `at ${NODES[n].name}`;
// Late at night it's a little cheeky, as in the app. It goes by the time that was picked, not by the clock still running there.
const LATE = ["Hey, I think everyone's asleep right now. Except us, apparently.", "Hey, are you sure you opened the right app at this hour? Just kidding, I'm here.", "Burning the midnight oil? Don't worry, I'm wide awake.", 'Hello, night owl! The corridors are all ours right now.', "Hey, even the campus is snoring at this hour. But I've got you.", "Psst. It's the middle of the night. Should I whisper?", "Hey, most people are dreaming right now. You're out exploring. I like it."];
let late_ = -1;
const greeting = () => { const m = Sky.goal(Sky.pick); if (m >= 1410 || m < 210) { let i = floor(random() * LATE.length); if (i === late_) i = (i + 1) % LATE.length; late_ = i; return LATE[i]; } return m < 720 ? 'Good morning!' : m < 1020 ? 'Good afternoon!' : 'Good evening!'; };
const KIND = {ghost: 'Ghost', person: 'Person', bag: 'Bag', sign: 'Obstacle', bicycle: 'Bicycle', motorbike: 'Motorbike', car: 'Car', bus: 'Bus', truck: 'Truck', dog: 'Dog', cow: 'Cow', chair: 'Chair', bench: 'Bench', sofa: 'Sofa', table: 'Table', plant: 'Plant', post: 'Post'};
const TOP = b => b.top ?? (b.kind === 'person' ? 1.72 : b.kind === 'bag' ? .4 : .78), sameFloor = q => (q.f ?? 0) === (App.you.f ?? 0);
const L = {
  guide: "I'm your campus guide.", where: 'Where would you like to go?', else: "Hold the screen if you'd like to go somewhere else.",
  stopped: "Okay, I've stopped. To go on, tap twice, or say, start again.", off: "Okay, everything's off.", right: 'Yep. I checked fourteen million ways, and you\'re facing the right one.', clear: 'The way is clear.',
  sorry: "Sorry, I didn't get that. Could you say it again?", sorry2: "I don't have a map of this place yet.", what: 'I guide you around the campus, by voice and by buzzing.', welcome: "You're welcome!", hello: "Hello! That's how you talk to me.",
  joke: 'A lift and a staircase had a race. The lift\'s still under maintenance.', blind: "And I'm a phone. Together we make one decent pedestrian.", lost: "You're not lost, you're with me.",
  detOn: "Obstacle warnings on. Hold the phone upright, facing forward. Quick knocks mean something is in your way. It's only a help, so please keep using your cane.", detOff: 'Obstacle warnings off.',
  help: "I'm calling the campus staff to you. If you don't need them, say cancel.", helpSent: "I've told the campus staff that you need help, and where you are. Stay where you are, if it's safe. I'll tell you when somebody answers.",
  helpComing: 'Somebody has answered, and is coming to you. Please stay where you are.', helpNot: "Okay, I won't call them.", helpOff: "Okay, I've told the campus staff that you're fine.", helpTap: 'Hold this button for two seconds to call the campus staff.',
  wall: "Stop. Wall right in front of you. Feel for the way with your cane.", aloud: "Okay, I'll talk again.", closed: "Heads up: the path ahead has just been closed.", other: "I've found another way.",
};

const App = {
  phase: 'home', camera: false, detect: false, caption: '', dest: null, way: null, at: 0, walked: 0, told: 0, doubt: 9e9, node: null, source: '', first: true, err: 0, buzz: 0, knock: 0,
  listening: false, last: '', gusts: 0, visit: null, arrived: -1, sos: '', block: null, codeBox: null, busy: false, t: 0,
  you: null,                                      // the walker: x, v, h
  /** Asked to talk only when it's needed: the camera, the way and the light stay on, but no more warnings, places or greetings. It still answers, says the turns of a trip, and helps in an emergency. */
  quietly: (() => { try { return localStorage.getItem('quietapp') === '1'; } catch { return false; } })(), mustTalk: null,
  /** Another app is open on the phone, or they sit at the computer or with closed eyes (main.js). Then it neither starts by itself nor remarks on anything. */
  elsewhere: null,
  get quiet() { return (this.quietly || !!this.elsewhere?.()) && !this.mustTalk?.(); },
  setQuiet(on) { this.quietly = on; Voice.mute(); try { localStorage.setItem('quietapp', on ? '1' : '0'); } catch {} if (on) { Voice.stop(); this.caption = ''; if (this.phase !== 'go') this.visit = null; } },
  reset() { Voice.stop(); Object.assign(this, {phase: 'home', camera: false, detect: false, caption: '', dest: null, way: null, at: 0, walked: 0, told: 0, doubt: 9e9, node: null, source: '', buzz: 0, knock: 0, listening: false, last: '', visit: null, due: null, arrived: -1, sos: '', block: null, met: {}, wrongFor: 0, corrected: -99, inRow: 0, seen: {}, near: false}); Aura.set('off'); },
  open() { if (this.phase !== 'home' || Voice.dead || this.elsewhere?.() && !this.mustTalk?.()) return; this.phase = 'idle'; this.opened = this.t; Aura.assemble(); if (this.quiet) { this.caption = ''; this.locate(); return; } this.caption = 'Locating…'; Voice.say(`${greeting()} ${L.guide}`); Voice.add('', () => this.locate()); },
  /** Where it thinks it is: a code in sight, or else roughly. */
  locate() {
    const tell = t => { if (!this.quiet) Voice.add(t); };
    const c = CODES.find(c => sameFloor(c) && !Pintu.dirty(c) && hypot(c.x - this.you.x, c.v - this.you.v) < 2.6);
    if (c) { this.setAt(c.node, 'QR'); tell(`You're ${spot(c.node)}. ${L.where}`); }
    else { let n = null, d = 1e9; const here = Object.keys(NODES).filter(id => sameFloor(NODES[id])), known = here.filter(id => LANDMARKS.has(NODES[id].type)); for (const id of known.length ? known : here) { const q = hypot(NODES[id].x - this.you.x, NODES[id].v - this.you.v); if (q < d) { d = q; n = +id; } } if (n === null) { tell(L.sorry2); return; } this.setAt(n, 'GPS'); tell(`You're near ${NODES[n].name}. ${L.where}`); }
  },
  /** Set down somewhere else, from the pause menu: it finds its place and goes on from there. */
  put() {
    if (this.phase === 'home') return; Voice.stop(); const to = this.dest, y = this.you, near = Object.keys(NODES).map(id => [hypot(NODES[id].x - y.x, NODES[id].v - y.v), +id]).filter(q => sameFloor(NODES[q[1]])).sort((a, b) => a[0] - b[0])[0]; Object.assign(this, {node: null, doubt: 9e9, block: null, visit: null, buzz: 0, wrongFor: 0, last: ''}); if (near && near[0] < 12) this.setAt(near[1], near[0] < 2.6 ? 'QR' : 'GPS');
    if (this.phase === 'go' && this.node !== null && this.node !== to && this.plan(this.node)) { this.last = this.words(0, true); Voice.say(this.last); } else if (this.phase !== 'idle') { Object.assign(this, {phase: 'idle', way: null, dest: null, detect: false}); Aura.set('rest'); }
  },
  setAt(n, how) { this.node = n; this.source = how; if (how === 'QR') this.doubt = 0; else if (how === 'GPS') this.doubt = 9e9; },
  get sure() { return this.doubt <= 1.6; },
  leg(i = this.at) { const w = this.way; if (!w || i + 1 >= w.length) return null; const [a, b] = [w[i], w[i + 1]]; const e = edgeOf(a, b), climb = e.kind > 2 ? e.kind : 0, was = i > 0 ? edgeOf(w[i - 1], a).kind > 2 : true; return {a, b, m: e.m, climb, dir: climb ? this.you.h : bearing(a, b), turn: was || climb ? null : turnOf(ang(bearing(a, b) - bearing(w[i - 1], a)))}; },
  get left() { const l = this.leg(); return l ? max(0, l.m - this.walked) : 0; },
  get total() { let m = this.left; for (let i = this.at + 1; i + 1 < (this.way?.length ?? 0); i++) m += this.leg(i).m; return m; },
  words(i, first) { const l = this.leg(i), n = this.leg(i + 1); if (l.climb) return l.climb === 3 ? `Lift ahead. Take the lift ${climbWords(l)}.` : `Staircase ahead. Take the stairs carefully ${climbWords(l)}.`; first ||= l.turn === null; const turn = first ? turnOf(ang(l.dir - this.you.h)) : l.turn; return legWords(turn, first, l.m, l.b === this.dest ? NODES[l.b].name : landmark(l.b)) + thenWords(n?.turn); },
  guide(text) { this.last = text; Voice.say(text); },
  goTo(dest) {
    if (this.node === null) this.locate(); if (this.node === null) return;
    if (this.node === dest) { this.guide("Because we're already here!"); return; }
    this.dest = dest; this.arrived = -1; this.stuck = false;
    if (!this.plan(this.node)) { this.dest = null; this.guide(`I can't find an open route from here to ${NODES[dest].name}. Some paths may be closed.`); return; }
    this.phase = 'go'; this.detect = true; Aura.set('lead');
    this.last = this.words(0, true); Voice.say(`Okay, let's take you to ${NODES[dest].name}. ${NODES[dest].name} is ${dist(this.total)} away. ${this.last}`);
  },
  plan(from) { const w = route(from, this.dest); if (!w) return false; this.way = w; this.at = 0; this.walked = 0; this.told = 0; this.near = false; this.wrongFor = 0; return true; },
  stop() { this.phase = 'idle'; this.way = null; this.dest = null; this.detect = false; this.buzz = 0; Aura.set('rest'); Voice.say(L.stopped); },

  /** "Stop", "stop everything": the trip, the camera and the warnings end, and then the phone goes away. Not while the staff are on their way: they have to be able to reach them. */
  allOff() { if (this.sos) { Voice.say(this.sos === 'asked' ? L.help : this.sos === 'sent' ? L.helpSent : L.helpComing); return; } Object.assign(this, {phase: 'idle', way: null, dest: null, detect: false, camera: false, buzz: 0, last: ''}); Aura.set('rest'); Voice.say(L.off, {then: () => this.putAway?.()}); },

  /** So many metres walked, by the steps and the compass. */
  moved(m) {
    if (this.phase !== 'go') return; const l = this.leg(); if (!l || l.climb) return;
    this.walked = max(0, this.walked + m * cos(this.err)); this.doubt += abs(m) * .05;
    const last = this.at + 2 >= this.way.length;
    if (!this.near && l.m > 10 && this.left < 6 && this.told <= this.at) { this.near = true; const n = this.quiet ? null : this.leg(this.at + 1); if (n?.climb) Voice.say(`In ${dist(this.left)}, ${n.climb === 3 ? `you'll reach the lift. You'll take it ${climbWords(n)}` : `there's a staircase going ${climbWords(n).split(' ')[0]}`}.`, {polite: true}); else if (n?.turn && n.turn !== 'straight') Voice.say(`In ${dist(this.left)}, ${TURN[n.turn].toLowerCase()}.`, {polite: true}); }
    if (this.left <= (last ? (this.told > this.at ? .5 : 0) : 0)) {
      const n = l.b; if (n === this.dest) { this.arrive(); return; }
      const known = this.told > this.at; this.at++; this.walked = 0; this.near = false; this.node = n; if (!known) { this.source = 'STEPS'; this.guide((landmark(n) && !this.quiet ? `You should be ${spot(n)} now. ` : '') + this.words(this.at)); this.told = this.at; }
    }
  },
  /** They've come out on the other floor. */
  climbed() { const l = this.leg(), known = this.told > this.at; if (l.b === this.dest) { this.arrive(); return; } this.at++; this.walked = 0; this.near = false; this.node = l.b; this.err = ang(this.leg().dir - this.you.h); if (!known) { this.told = this.at; this.guide(this.words(this.at)); } },
  /** The camera has read a code: now it knows exactly. */
  code(c, away) {
    const n = c.node, still = this.quiet; if (!still) Voice.beep([[880, .09], [1320, .14]]); this.flash = {c, t: this.t}; if (still && this.phase !== 'go') this.visit = null; else if (this.camera) this.due = {x: c.x, v: c.v, t: this.t}; /* (the picture on the screen shows less than the camera sees) */ else if (this.phase === 'go') this.visit = {t: this.t, for: 1.2};
    const before = this.node; this.setAt(n, 'QR');
    if (this.phase !== 'go') { if (before !== n && this.phase === 'idle' && !Voice.busy && !still) Voice.say(`You're ${spot(n)}.`); return; }
    const i = this.way.indexOf(n);
    if (i === this.at + 1 || i > this.at) { while (this.at < i - 1) this.at++; this.walked = this.leg().climb ? 0 : max(0, this.leg().m - away); this.near = true; if (this.told < i) { this.told = i; if (n !== this.dest) this.guide((landmark(n) && !still ? `${NODES[n].name}. ` : '') + this.words(i)); } }
    else if (i === this.at) { if (this.walked > 3) { this.plan(n); if (still) this.last = this.words(0, true); else this.guide(`Got it, you're ${spot(n)}. ${this.words(0, true)}`); } }
    else { const old = i >= 0; if (!this.plan(n)) return; this.guide((old ? `Got it, you're ${spot(n)}. ` : `You've gone a different way, that's fine. Here's the way from ${NODES[n].name}. `) + this.words(0, true)); }
  },
  arrive() { const n = NODES[this.dest].name; this.node = this.dest; this.phase = 'there'; this.way = null; this.buzz = 0; this.arrived = this.t; this.detect = false; this.block = null; Aura.set('rest'); Voice.beep([[660, .12], [880, .12], [1175, .22]]); Voice.say(`You've arrived ${spot(this.dest)}.${this.quiet ? '' : ` ${L.else}`}`); this.last = `You've arrived at ${n}.`; this.dest = null; },
  /** An admin closed or opened a path. */
  mapChanged() {
    if (this.phase !== 'go') return; let shut = false; for (let i = this.at; i + 1 < this.way.length; i++) if (edgeOf(this.way[i], this.way[i + 1]).closed) shut = true;
    if (!shut) { if (this.stuck) { this.stuck = false; this.guide(`${L.other} ${this.onward()}`); } return; }
    this.knock = .8; const l = this.leg(), was = this.stuck; this.stuck = !this.join(l.a, l.b, this.walked);
    if (!this.stuck) this.guide(`${was ? '' : `${L.closed} `}${L.other} ${this.onward()}`);
    else if (!was) this.guide(`${L.closed} There's no other open way to ${NODES[this.dest].name} right now. You can wait here and I'll keep checking, or say stop.`);
  },
  /** The best way on from between two points, so far from the first: ahead, or back the way they came. */
  join(a, b, from) {
    const e = edgeOf(a, b), long = w => { let m = 0; for (let i = 0; i + 1 < w.length; i++) m += edgeOf(w[i], w[i + 1]).m; return m; }; let best = null;
    for (const [n, o, m] of [[b, a, e.m - from], [a, b, from]]) { if (n === b && e.closed) continue; const w = route(n, this.dest); if (!w || w[1] === o) continue; const t = m + long(w); if (!best || t < best.t) best = {t, m, w: m < .8 ? w : [o, ...w]}; }
    if (!best) return false; this.way = best.w; this.at = 0; this.told = 0; this.near = false; this.wrongFor = 0; this.walked = best.m < .8 ? 0 : e.m - best.m; this.err = ang(this.leg().dir - this.you.h); return true;
  },
  onward() { if (this.leg()?.climb) return this.words(this.at); return midWords(this.err, this.left) + thenWords(this.leg(this.at + 1)?.turn); },
  /** Outdoors the GPS shows, roughly, when somebody has gone somewhere else altogether. */
  astray(dt) {
    const y = this.you, l = this.leg(); if (!l || l.climb || indoors(y.x, y.v)) { this.off = 0; return; }
    const a = NODES[l.a], k = this.walked; this.off = hypot(a.x + sin(l.dir) * k - y.x, a.v + cos(l.dir) * k - y.v) > 13 ? (this.off || 0) + dt : 0; if (this.off < 2) return; this.off = 0;
    let best = null; for (const e of EDGES) if (e.kind < 2) { const a = NODES[e.a], b = NODES[e.b], k = cl(((y.x - a.x) * (b.x - a.x) + (y.v - a.v) * (b.v - a.v)) / e.m ** 2), d = hypot(y.x - mix(a.x, b.x, k), y.v - mix(a.v, b.v, k)); if (!best || d < best.d) best = {d, e, k}; }
    if (best.d < 9 && this.join(best.e.a, best.e.b, best.k * best.e.m)) { this.doubt = 9e9; this.guide(`You've gone a different way, that's fine. ${this.onward()}`); }
  },
  /** "Which way?" */
  whichWay() { if (this.phase !== 'go') { Voice.say(this.last || L.where); return; } this.gusts++; Aura.blow(true); Voice.say(this.leg().climb ? this.words(this.at) : midWords(this.err, this.left)); },

  tick(dt) {
    this.t += dt; const y = this.you; if (this.phase === 'go' && this.leg()?.climb && y.f === NODES[this.leg().b].f && !y.riding && abs(y.y - Own.level(y)) < .02) { this.landed = (this.landed || 0) + dt; if (this.landed > .5) { this.landed = 0; this.climbed(); } } else this.landed = 0;
    const l = this.phase === 'go' && !this.leg()?.climb ? this.leg() : null; this.knock = max(0, this.knock - dt);
    this.err = l ? ang(l.dir - y.h) : 0; const off = abs(this.err) / RAD;
    this.buzz = l ? cl((off - 30) / 60) : 0;
    // Round the corner a step early: that's no wrong turn
    if (l && off > 30 && this.told > this.at && this.left < 1.6) { const n = this.leg(this.at + 1); if (n && !n.climb && abs(ang(n.dir - y.h)) < off * .6) { this.at++; this.walked = 0; this.near = false; this.node = n.a; this.err = ang(n.dir - y.h); this.buzz = 0; } }
    if (l && off > 60 && !this.block) { this.wrongFor += dt; if (this.wrongFor > (this.quiet ? 6 : 2.5) && this.t - this.corrected > (this.quiet ? 20 : 7) && !Voice.busy) { this.corrected = this.t; this.inRow++; const s = this.err < 0 ? 'left' : 'right', k = turnOf(this.err); Voice.say(k === 'around' || this.inRow === 1 ? `${TURN[k]}.` : `A bit more to your ${s}.`); } } else { this.wrongFor = 0; if (off < 30) this.inRow = 0; }
    if (this.due && (!this.camera || this.t - this.due.t > 3)) this.due = null; if (this.due && this.sees?.(this.due.x, this.due.v) !== false) { this.visit = {...this.due, t: this.t, for: 2.6}; this.due = null; }
    if (this.visit && (this.t - this.visit.t > this.visit.for || this.visit.x !== undefined && !this.camera)) this.visit = null;
    if (this.visit?.x !== undefined && this.sees && !this.sees(this.visit.x, this.visit.v, true)) this.visit = null; // out of the picture: on they go
    if (this.phase === 'go') this.astray(dt);
    Aura.want = this.phase === 'home' ? 'off' : this.phase === 'go' && !this.leg()?.climb ? 'lead' : this.visit?.x !== undefined ? 'code' : 'rest'; // leading, only the orb goes to the code
    if (Aura.want !== Aura.mode) Aura.set(Aura.want);
  },
  /** What the camera makes out ahead: the nearest thing within reach. */
  look(things, moving) {
    this.block = null; if (!this.detect || this.phase === 'home') return; const y = this.you; let best = null;
    for (const q of things) { const dx = q.x - y.x, dv = q.v - y.v, f = dx * sin(y.h) + dv * cos(y.h), s = dx * cos(y.h) - dv * sin(y.h), d = hypot(dx, dv); if (f < .25 || f > 3.3 || abs(s) > .62 || room(y.x, y.v, atan2(dx, dv), d) < d - (q.edge ? .12 : .5)) continue; if (!best || f < best.f) best = {q, f, s}; }
    for (const k in this.met) if (this.t - this.met[k].seen > 4) delete this.met[k];
    if (!best) return; const {q, f} = best; this.block = {x: q.x, v: q.v, kind: q.kind, f, id: q.id, top: q.top};
    const m = this.met[q.id] ??= {said: -99, n: 0}; m.seen = this.t; const again = m.n > 0; if (this.quiet) { if (q.kind === 'ghost' && !again) { m.n++; m.said = this.t; this.knock = .7; } return; } // it's still marked on the screen
    if (again ? this.t - m.said < 7 || f > 1.7 || moving || m.n > 2 : false) return;
    const L_ = room(q.x, q.v, y.h - PI / 2, 2) - .35, R_ = room(q.x, q.v, y.h + PI / 2, 2) - .35, side = max(L_, R_) < .75 ? null : R_ >= L_ ? 'right' : 'left', what = KIND[q.kind], n = max(2, round(f / STEP));
    const rest = [Voice.now, ...Voice.queue].some(q => q?.then) ? '' : [Voice.now, ...Voice.queue].map(q => q?.s).filter(Boolean).join(' ');
    m.said = this.t; m.n++; this.knock = .7; Voice.beep([[190, .07, .2], [190, .07, .2], [190, .07, .2]]);
    Voice.say(again ? `${what} still in front of you.${side ? ` Keep to your ${side}.` : ''}` : `${side ? '' : 'Stop. '}${f < 1.05 ? `${what} right in front of you.` : `${what} ahead, ${n} steps.`}${side ? ` Keep to your ${side}.` : ''}`); if (rest && !again) Voice.add(rest);
  },
  bump() { if (!this.detect || this.quiet || this.t - (this.bumped ?? -99) < 9 || this.block) return; this.bumped = this.t; this.knock = .7; Voice.say(L.wall); },

  /** Something was said to it. */
  hear(text) {
    this.listening = false; const s = ` ${text.toLowerCase().replace(/[^a-z0-9' ]/g, ' ')} `, has = r => r.test(s); this.caption = `“${text}”`; if (this.phase === 'home') return;
    if (this.sos && has(/cancel|fine|don't need/)) { const sent = this.sos !== 'asked'; this.sos = ''; Voice.say(sent ? L.helpOff : L.helpNot); return; }
    if (has(/ help| sos|emergency/)) { this.callStaff(); return; }
    if (has(/ quiet mode off| (turn|switch) off (the )?quiet| (talk|speak) (to me )?(again|normally)| start (talking|speaking)| (you can|please) (talk|speak) | stop being quiet| unmute/) && !has(/ don't | only | never /)) { this.setQuiet(false); this.told_?.(false); Voice.say(L.aloud); return; }
    if (has(/ (be|stay|keep|go) (quiet|silent)| (quiet|silent) mode| silence | hush | mute | shut up| (stop|quit|no more) (talking|speaking|chatting)| (don't|never) (talk|speak)| only (talk|speak)| (talk|speak) only /)) { this.setQuiet(true); this.told_?.(true); return; }
    if (has(/ (stop|pause|close|disable) (everything|it all|all of (it|that))| (turn|switch|shut) ((everything|it all|yourself|(the |your )?(phone|app)) (off|down) |(off|down) (everything|it all|(the |your )?(phone|app)) |(off|down) (please |now )?$)| close (the |your )?(phone|app)| put (the |your )?(phone|it) (away|down)/)) { this.allOff(); return; }
    if (has(/detection|obstacle|warning/)) { this.detect = !has(/ off|disable|stop/); Voice.say(this.detect ? L.detOn : L.detOff); return; }
    if (has(/camera/)) { this.camera = !has(/hide|off|close/); Voice.say(this.camera ? 'Camera on.' : 'Camera off.'); return; }
    if (Own.on && this.asked(s, has)) return; if (typeof Dev !== 'undefined' && Dev.home(s)) return;
    const to = Own.on ? Own.called(s) : has(/toilet|washroom|bathroom|restroom/) ? 65 : has(/library|book/) ? 59 : has(/startup|incubation/) ? 63 : has(/reception|front desk/) ? 61 : has(/academic|class/) ? 53 : has(/admin/) ? 54 : has(/gate|way out|exit|outside|home/) ? 32 : null;
    if (to) { this.goTo(to); return; }
    if (has(/front of me|what's ahead|in my way/)) { const b = this.nearby(); Voice.say(b ?? L.clear); return; }
    if (has(/where am i|lost/)) { Voice.say(this.node === null ? L.lost : this.source === 'QR' && this.doubt < 1 ? `You're ${spot(this.node)}.` : `You're near ${NODES[this.node].name}.`); return; }
    if (has(/right way/) && this.phase === 'go' && abs(this.err) < 20 * RAD) { Voice.say(L.right); Aura.blow(true); return; }
    if (has(/which way|where do i|repeat|again|right way|how far/)) { this.whichWay(); return; }
    if (has(/ stop /)) { this.allOff(); return; }
    if (has(/cancel|wait/)) { this.phase === 'go' ? this.stop() : Voice.say(L.where); return; }
    if (has(/joke|bored/)) { Voice.say(L.joke); return; } if (has(/i'm blind|i am blind|can't see|cannot see/)) { Voice.say(L.blind); return; }
    if (has(/thank/)) { Voice.say(L.welcome); return; } if (has(/hello| hi | hey/)) { Voice.say(L.hello); return; } if (has(/what do you do|who are you|what can you/)) { Voice.say(L.what); return; }
    Voice.say(L.sorry);
  },
  /** Only on a campus with floors and signs of its own. */
  asked(s, has) {
    if (has(/ read |written|writing|what does (it|that|this) say/)) { const t = Own.writing(this.you); Voice.say(t.length ? `Got it. ${t.join('. ').replace(/([.!?])\./g, '$1')}. That's all of it.` : "I can't find any writing I can read there."); return true; }
    const lift = has(/ lift| elevator/), stairs = has(/ stair| steps/); if (lift !== stairs && has(/ use | by | prefer| rather| want| avoid| no /)) { const no = has(/ avoid| no | don't/); this.prefer = lift !== no ? 3 : 4; const w = this.way, l = this.leg(); if (this.phase === 'go' && l && !l.climb) { const p = [l.a, l.b, this.walked]; this.join(...p); } Voice.say(`${this.prefer === 3 ? 'Lift it is. Stairs are just a lift that gave up.' : 'Stairs it is. Free gym, no membership.'}${this.phase === 'go' && w ? ` ${this.onward()}` : ''}`); return true; }
    return false;
  },
  nearby() { const b = this.block; return b ? `${KIND[b.kind]} ahead, ${max(2, round(b.f / STEP))} steps.` : null; },
  callStaff() { if (this.sos) return; this.sos = 'asked'; this.sosAt = this.t; Voice.say(L.help); Voice.add('', () => { this.sosAt = this.t; }); },
  staff() { if (this.sos === 'asked' && !Voice.busy && this.t - this.sosAt > 3) { this.sos = 'sent'; this.sosAt = this.t; Voice.say(L.helpSent); } else if (this.sos === 'sent' && !Voice.busy && this.t - this.sosAt > 13) { this.sos = 'coming'; this.sosAt = this.t; Voice.say(L.helpComing); } else if (this.sos === 'coming' && this.t - this.sosAt > 25) this.sos = ''; },
  tap() { this.phase === 'go' ? this.whichWay() : Voice.say(this.last || this.caption || L.where); },
  /** Two taps: "I've reached the turn." */
  tapTwice() { if (this.phase !== 'go') { Voice.say(L.where); return; } const l = this.leg(); if (l.climb) { if (this.you.f === NODES[l.b].f) this.climbed(); else this.whichWay(); } else if (this.left < 6) { this.walked = l.m; this.doubt = min(this.doubt, 1); this.moved(.001); } else this.whichWay(); },
};
const midWords = (err, m) => legWords(turnOf(err), true, m, null);

/** Every sentence it could say here, for recording them in the app's own voice. */
function everyLine() {
  const out = new Set(), add = t => t.split(/(?<=[.!?]) /).forEach(s => out.add(s)), turns = Object.keys(TURN), spots = Object.keys(NODES).filter(n => LANDMARKS.has(NODES[n].type) || CODES.some(c => c.node === +n));
  Object.values(L).forEach(add); [...LATE, 'Good morning!', 'Good afternoon!', 'Good evening!', "Because we're already here!", 'Camera on.', 'Camera off.', 'Got it.', "You've gone a different way, that's fine.", "You can wait here and I'll keep checking, or say stop.", 'Some paths may be closed.', 'A bit more to your left.', 'A bit more to your right.', 'Keep to your left.', 'Keep to your right.', 'Stop.'].forEach(add);
  for (const t of turns) { add(`${TURN[t]}.`); if (t !== 'straight') { add(`Then ${TURN[t].toLowerCase()}.`); for (const m of [4.4, 5.1, 5.8]) add(`In ${dist(m)}, ${TURN[t].toLowerCase()}.`); } }
  for (const n of spots) { const N = NODES[n].name; for (const s of [`You're at ${N}.`, `You're near ${N}.`, `Got it, you're at ${N}.`, `Here's the way from ${N}.`]) add(s); if (landmark(n)) { add(`${N}.`); add(`You should be at ${N} now.`); } }
  for (const p of PLACES) { const N = NODES[p].name; add(`Okay, let's take you to ${N}.`); add(`You've arrived at ${N}.`); add(`There's no other open way to ${N} right now.`); add(`I can't find an open route from here to ${N}.`); for (const n of spots) { const w = route(+n, p); if (w && w.length > 1) { let m = 0; for (let i = 0; i + 1 < w.length; i++) m += edgeOf(w[i], w[i + 1]).m; add(`${N} is ${dist(m)} away.`); } } }
  for (const e of EDGES) for (const [a, b] of [[e.a, e.b], [e.b, e.a]]) { const name = PLACES.includes(b) ? NODES[b].name : landmark(b); for (const t of turns) { add(legWords(t, true, e.m, name)); add(legWords(t, false, e.m, name)); } }
  for (const t of turns) for (let m = .8; m < 46; m += .3) add(legWords(t, true, m, null));
  for (const k of Object.values(KIND)) { add(`${k} right in front of you.`); add(`${k} still in front of you.`); for (const n of [2, 3, 4, 5]) add(`${k} ahead, ${n} steps.`); }
  return [...out];
}

// ---- The particles: the same 420 as in the app ----
const ON = [46, 230, 166], AMBER = [245, 165, 36], STOP_RED = [255, 77, 94], HONEY = [255, 190, 88], IDLE = [139, 108, 255], LISTEN = [34, 211, 238], DEEP = [59, 91, 255], PALE = [191, 244, 255], BLOOD = [214, 14, 18];
const Aura = {
  N: 420, P: [], mode: 'off', was: 'off', since: 9, t: 0, trail: [0, 0, 0], over: null, orb: {x: 0, y: 1.2, v: 0, vx: 0, vy: 0, vv: 0, d: 2, spin: 0, push: 0}, away: 0, side: 1, dir: 0, sure: 1, tone: IDLE.map(q => q / 255), gold: 0, gust: 0, gustAt: -99, strong: 0, next: 2, wisps: [], cam: null, still: 0, pace: 0, turns: 0, snap: false, call: 0, sweep: 0,
  init() {
    for (let i = 0; i < this.N; i++) { const kind = i < 105 ? 0 : i < 309 ? 1 : i < 345 ? 2 : 3, g = PI * (3 - sqrt(5)) * i, y = 1 - 2 * (i + .5) / this.N, q = sqrt(1 - y * y), y0 = 1 - 2 * (i + .5) / 105, q0 = sqrt(max(0, 1 - y0 * y0));
      this.P.push({kind, ux: cos(g) * q, uy: y, uz: sin(g) * q, ox: cos(g) * q0, oy: y0, oz: sin(g) * q0, size: .6 + random() ** 2 * 1.4, small: kind === 3 ? rnd(.35, .65) : 0, grain: rnd(.72, 1), f1: rnd(.7, 1.9), f2: rnd(1.6, 3.4), ph: rnd(0, 6.28), ph2: rnd(0, 6.28), spin: rnd(-4, 4), lag: random(), wisp: i % 6, back: 2.5 * random() ** 1.2, rad: .012 + .09 * random() ** 3, rank: random(), hold: 0, slide: random(), pace: rnd(.16, .32), high: random(),
        s: rnd(0, 7), lat: rnd(-1, 1), y: rnd(.4, 1.9), rest: 0, fall: rnd(.26, .4), sway: rnd(1.2, 2.2), rock: rnd(.1, .25), born: -9, x: 0, v: 0, yy: 0, a: 0, hid: 0, turn: 0, w: rnd(3.6, 5.8), last: [0, 0, 0, 0], move: [0, 0, 0], gap: [0, 0, 0], shut: [0, 0, 0], T: null, da: 0, fx: rnd(-3, 3), fy: rnd(-2, 2), fz: rnd(-1, 6)}); }
    this.wisps = Array.from({length: 6}, () => ({at: -99}));
  },
  set(m) { if (m === this.mode) return; const c = this.cam; if (m === 'lead' && c) { const q = this.ball && hypot(this.ball.x - c.x, this.ball.v - c.v) < 4 ? this.ball : {x: c.x + 1.6 * sin(c.yaw), y: 1.15, v: c.v + 1.6 * cos(c.yaw)}; Object.assign(this.orb, {...q, vx: 0, vy: 0, vv: 0, d: hypot(q.x - c.x, q.v - c.v)}); this.call = 0; this.dir = c.yaw; this.next = this.t + 1.4; } this.was = this.mode; this.mode = m; this.since = 0; this.turns++; },
  /** Whenever where they belong changes, or the way itself, each goes on from where it is, as fast as it moves, and only then eases over. So it never jumps, whatever comes in between. */
  glide(p, T, dt) {
    const {last: b, move: m, gap: d, shut: s} = p, far = () => [0, 1, 2].some(j => abs(d[j]) > 6);
    if (p.turn !== this.turns) { p.turn = this.turns; for (let j = 0; j < 3; j++) d[j] = b[j] + m[j] * dt - T[j]; p.da = b[3] - T[3]; p.T = T; if (this.snap || far()) { d.fill(0); s.fill(0); m.fill(0); p.da = 0; p.T = null; } }
    else {
      if (p.T) { for (let j = 0; j < 3; j++) s[j] = m[j] - cl((T[j] - p.T[j]) / dt, -7, 7); p.T = null; }
      const e = exp(-p.w * dt); for (let j = 0; j < 3; j++) { const c = s[j] + p.w * d[j]; d[j] = (d[j] + c * dt) * e; s[j] = (s[j] - p.w * c * dt) * e; } p.da *= exp(-3.5 * dt);
    }
    const o = hypot(...d); for (let j = 0; j < 3; j++) { const q = T[j] + d[j], z = (q - b[j]) / dt; m[j] = abs(z) < 7 ? z : 0; b[j] = q; }
    b[3] = max(0, T[3] + p.da); p.x = b[0]; p.yy = b[1]; p.v = b[2]; p.a = b[3]; p.fly = max(T[4], min(1, 1.2 * o)); p.lie = T[5] * (1 - min(1, 3 * o));
  },
  assemble() { this.was = 'far'; this.mode = 'rest'; this.since = -.2; },
  blow(big) { this.gustAt = this.t; this.strong = big ? 1 : 0; if (big) this.orb.push = .9; this.wisps.forEach((w, k) => Object.assign(w, {at: this.t + k * (big ? .12 : .24) + rnd(0, .15), lat: (k % 2 ? 1 : -1) * rnd(.16, .5), y: rnd(.6, 1.6), speed: (big ? 4.8 : 3.3) * rnd(.9, 1.1), ph: rnd(0, 6.28), wave: rnd(.1, .22), show: big || random() < .8 ? 1 : 0})); this.next = this.t + rnd(6, 8); },

  /** The way as the app has it, laid out from the feet: on to the end of this stretch, then round the next bends. */
  lay(you) {
    const l = App.leg(); this.path = []; this.end = null; this.corner = null; if (!l) return;
    let x = you.x, v = you.v, m = 0, d = l.dir, rem = App.left, i = App.at; const pts = [[x, v, d, 0]];
    for (;;) { x += sin(d) * rem; v += cos(d) * rem; m += rem; const n = App.leg(i + 1); if (!n || n.climb) { this.end = m; pts.push([x, v, d, m]); break; } if (this.corner === null && abs(ang(n.dir - d)) > 20 * RAD) { this.corner = m; this.cside = sign(ang(n.dir - d)); } pts.push([x, v, n.dir, m]); if (m > 16) break; d = n.dir; rem = n.m; i++; }
    this.path = pts;
    { const key = App.way, was = this.laid; if (was && (was.key !== key || was.at !== App.at || abs(App.left - was.left) > .1)) this.turns++; this.laid = {key, at: App.at, left: App.left}; }
  },
  along(u, lat) {
    const y = App.you, b = this.dir; let x = y.x + sin(b) * u + cos(b) * lat, v = y.v + cos(b) * u - sin(b) * lat; const P = this.path; if (!P?.length || this.sure < .01) return [x, v, b];
    let k = 0; while (k + 1 < P.length && P[k + 1][3] < u) k++; const s = P[k], e = u - s[3];
    let d = s[2]; const back = P[k + 1] && P[k + 1][3] - u < .7 ? .5 * (1 - (P[k + 1][3] - u) / .7) : 0, fore = k > 0 && e < .7 ? .5 * (1 - e / .7) : 0; if (back) d += ang(P[k + 1][2] - d) * back; else if (fore) d -= ang(d - P[k - 1][2]) * fore;
    const X = s[0] + sin(s[2]) * e + cos(d) * lat, V = s[1] + cos(s[2]) * e - sin(d) * lat; return [mix(x, X, this.sure), mix(v, V, this.sure), d];
  },
  update(dt, cam, moved, turned) {
    this.t += dt; this.since += dt; this.cam = cam; const t = this.t, o = this.orb, y = App.you, go = App.phase === 'go';
    if (this.snap || hypot(o.x - cam.x, o.v - cam.v) > 8) { Object.assign(o, {x: cam.x + 1.6 * sin(cam.yaw), y: 1.15, v: cam.v + 1.6 * cos(cam.yaw), vx: 0, vy: 0, vv: 0, d: 1.6}); this.dir = cam.yaw; this.call = 0; } // set down somewhere else
    this.pace += (moved / max(dt, .001) - this.pace) * min(1, dt * 2); this.still = this.pace < .3 ? this.still + dt : 0;
    o.spin += dt * (.35 + .5 * hypot(o.vx, o.vv)); const off = abs(App.err) / RAD;
    if (go) {
      this.lay(y); const l = App.leg(), want = l.dir; this.dir += ang(want - this.dir) * min(1, dt * 7); this.sure += ((App.sure ? 1 : 0) - this.sure) * min(1, dt * 2.5);
      if (off > 25 && off < 172) this.side = App.err < 0 ? -1 : 1; this.away += (sm((off - 24) / 22) - this.away) * min(1, dt * 5); this.sweep += (this.away - this.sweep) * min(1, dt * 4);
      const wide = cam.across, B = App.block;
      let to = (this.still > 1.2 ? 2.1 : App.sure ? 3 : 2.3) + o.push; const wait = this.corner !== null && this.corner > 1.5 && to > this.corner - .1;
      if (wait) to = this.corner - .1; else if (this.corner !== null && this.corner <= 1.5) to = min(to, 1.9); if (this.end !== null) to = min(to, this.end - .15); if (App.visit && App.visit.x === undefined) to = min(to, 1.7); if (B) to = min(to, B.f - .85);
      const top = cam.tilt - .5 * cam.up, floor_ = top > .02 ? (cam.y - .25) / Math.tan(min(top, 1.4)) : 9; to = min(to, floor_); // held well down, the phone only sees the floor just ahead: it comes into that
      const q0 = this.along(max(.4, to), 0); to = max(.8, min(to, room(y.x, y.v, atan2(q0[0] - y.x, q0[1] - y.v), 4) - .3)); o.push = max(0, o.push - dt * .7); o.d += cl(to - o.d, -1.8 * dt, 2.2 * dt);
      const lean = wait ? this.cside * (.2 + .13 * sin(t * 1.9)) : B ? -.22 : .1 * min(1, o.d / 2.2) * sin(t * .8), r = this.along(o.d, lean); let [tx, tv] = r, ty = cam.y * .91 + .05 * sin(t * 1.3) + (this.still > 1.2 ? .03 * sin(t * 2.6) : 0);
      const edge = (d, k) => min(wide * k, max(wide * .35, wide - .23 / max(.5, d)));
      if (this.away > .01) { const d0 = max(1.9, .5 / wide), n = cam.yaw + this.side * min(wide * (.48 + .16 * sin(t * 2.4)), edge(d0, .66)), d = min(d0, floor_, max(.8, room(cam.x, cam.v, n, 3) - .3)); tx = mix(tx, cam.x + sin(n) * d, this.away); tv = mix(tv, cam.v + cos(n) * d, this.away); }
      else { const e = ang(atan2(tx - cam.x, tv - cam.v) - cam.yaw), d = hypot(tx - cam.x, tv - cam.v), most = edge(d, .56); if (abs(e) > most) { const n = cam.yaw + sign(e) * most, k = min(d, max(.8, room(cam.x, cam.v, n, 4) - .3)); tx = cam.x + sin(n) * k; tv = cam.v + cos(n) * k; } }
      const d = max(.3, hypot(tx - cam.x, tv - cam.v)), down = cl(atan2(cam.y - ty, d), cam.tilt - .5 * cam.up, cam.tilt + .45 * cam.up); ty = max(.25, cam.y - d * Math.tan(down));
      // A code was read: it calls there, over the code, for as long as that is to be seen, and goes on ahead from there
      const code = App.visit?.x !== undefined ? this.codeAt = App.visit : null; this.call = cl(this.call + (code ? dt / .3 : -dt / .5)); const at = sm(this.call); if (at > 0) { const q = this.over ??= {...this.codeAt}, k = min(1, dt * 6); q.x += (this.codeAt.x - q.x) * k; q.v += (this.codeAt.v - q.v) * k; tx = mix(tx, q.x, at); tv = mix(tv, q.v, at); ty = mix(ty, .3, at); } else this.over = null;
      if (this.away > .01) { const a = turned * this.away * .97 * (1 - at), x = o.x - cam.x, v = o.v - cam.v; o.x = cam.x + x * cos(a) + v * sin(a); o.v = cam.v + v * cos(a) - x * sin(a); }
      for (const [a, b, w] of [['x', 'vx', tx], ['y', 'vy', ty], ['v', 'vv', tv]]) { o[b] += (16 * (w - o[a]) - 6.6 * o[b]) * dt; o[a] += o[b] * dt; }
      [o.vx, o.vy, o.vv].forEach((q, j) => { this.trail[j] += (q - this.trail[j]) * min(1, dt * 7); }); // what trails behind follows its speed evened out, or it would be whipped about
      { const x = o.x - cam.x, v = o.v - cam.v, f = hypot(x, v), e = ang(atan2(x, v) - cam.yaw), lim = mix(edge(f, .66), wide * .95, at), over = abs(e) - lim; if (over > 0) { const n = cam.yaw + sign(e) * (lim + over * max(0, 1 - dt * 9)); o.x = cam.x + sin(n) * f; o.v = cam.v + cos(n) * f; } }
      if (t > this.next) this.blow(false);
    } else { this.away *= 1 - min(1, dt * 4); this.sweep = this.away; this.sure = App.sure ? 1 : 0; this.laid = null; }
    this.gold += ((App.arrived >= 0 && App.t - App.arrived > .5 && App.t - App.arrived < 5.5 ? 1 : 0) - this.gold) * min(1, dt * 2.6);
    const want = App.dying ? BLOOD : App.listening ? LISTEN : App.sos ? STOP_RED : go ? (off < 20 ? ON : off < 60 ? ON.map((q, j) => mix(q, AMBER[j], (off - 20) / 40)) : AMBER.map((q, j) => mix(q, STOP_RED[j], cl((off - 60) / 50)))) : IDLE; this.tone = this.tone.map((q, j) => q + (mix(want[j], HONEY[j], this.gold) / 255 - q) * min(1, dt * (App.dying ? 9 : 4)));
    const ga = t - this.gustAt; this.gust = sm(ga / .7) * (1 - sm((ga - 1.6) / 2.2)) * (this.strong ? 1.5 : 1);
    const B = App.block;
    for (const p of this.P) {
      const T = this.place(p, this.mode, dt, true), k = this.was === 'far' ? sm(this.since / 1.15 - .35 * p.lag) : 1; // (only the opening comes in from afar)
      if (k < 1) { const F = this.place(p, this.was, dt, false); p.x = mix(F[0], T[0], k); p.yy = mix(F[1], T[1], k); p.v = mix(F[2], T[2], k); p.a = mix(F[3], T[3], k); p.fly = max(T[4], k > 0 ? sin(PI * k) : 0); p.lie = T[5] * k; p.turn = this.turns; p.move = [p.x - p.last[0], p.yy - p.last[1], p.v - p.last[2]].map(q => abs(q) < 7 * dt ? q / dt : 0); p.last = [p.x, p.yy, p.v, p.a]; p.gap.fill(0); p.shut.fill(0); p.da = 0; } else this.glide(p, T, dt);
      // On whatever is in the way: across its real shape and off the other side
      const on = B && this.mode === 'lead' && p.kind === 1 && p.rank < .55; p.hold = cl(p.hold + (on ? dt / (.7 + 1.3 * p.high) : -dt / 1.1)); if (on) this.B = B;
      if (p.hold > 0 && this.B) {
        const b = this.B; p.slide += dt * p.pace; if (p.slide > 1) { p.slide = 0; p.high = random(); } const top = TOP(b), yy = .06 + (top - .06) * p.high, wd = b.kind === 'person' ? (yy > 1.5 ? .11 : yy > 1.4 ? .08 : yy > .84 ? .25 : .19) : b.kind === 'bag' ? .24 : .2;
        const fx = cam.x - b.x, fv = cam.v - b.v, d = hypot(fx, fv) || 1, a = (p.slide - .5) * 3, q = wd * sin(a), f = wd * .6 * cos(a) + .04, e = sm(p.hold), from = p.a > .02 ? e : 1;
        p.x = mix(p.x, b.x + fx / d * f + fv / d * q, from); p.v = mix(p.v, b.v + fv / d * f - fx / d * q, from); p.yy = mix(p.a > .02 ? p.yy : yy, yy, from); p.a = mix(p.a, .85 * sm(sin(PI * p.slide) * 1.6), e); p.fly *= 1 - e;
      }
      if (this.mode === 'lead' && p.a > .02) p.hid += ((p.hold < .5 && this.covered(p) ? 1 : 0) - p.hid) * min(1, dt * 14); else p.hid *= 1 - min(1, dt * 6);
    }
    this.snap = false;
  },
  /** Only behind something it has warned of, as in the app: it doesn't know where the walls are. */
  covered(p) { const b = App.block, c = this.cam; if (!b) return false; const bx = b.x - c.x, bv = b.v - c.v, d = hypot(bx, bv) || 1, dx = p.x - c.x, dv = p.v - c.v, along = (dx * bx + dv * bv) / d; if (along < d + .05) return false; const k = d / along, side = abs(dx * bv - dv * bx) / d * k, high = c.y + (p.yy - c.y) * k; return side < (b.kind === 'person' ? .25 : .22) && high < TOP(b); },
  /** Where one belongs in a mode: x, y, v, how visible, flying, lying. */
  place(p, mode, dt, live) {
    const t = this.t, c = this.cam, o = this.orb, a = o.spin, ca = cos(a), sa = sin(a);
    if (mode === 'off') return [c.x + 3 * sin(c.yaw), c.y, c.v + 3 * cos(c.yaw), 0, 0, 0];
    if (mode === 'far') return [c.x + p.fx * cos(c.yaw) + p.fz * sin(c.yaw), c.y + p.fy, c.v - p.fx * sin(c.yaw) + p.fz * cos(c.yaw), .25, 1, 0];
    if (mode === 'rest' || mode === 'code') {
      const v = App.visit, code = mode === 'code' && (v?.x !== undefined || this.codeAt), R0 = code ? .15 : mix(.234, .19, c.k), D = mix(1.75, 1.9, c.k); if (mode === 'code' && v?.x !== undefined && v !== this.codeAt) { this.codeAt = v; if (live) this.turns++; }
      const w = App.listening ? .06 : .035 * Voice.level, R = R0 * (1 + .02 * sin(t * 1.6 + p.ph) + w * sin(p.uy * 6 + t * 7)); let x, y, z;
      if (code) { x = this.codeAt.x; z = this.codeAt.v; y = .3; } else { x = c.x + D * cos(c.tilt) * sin(c.yaw); z = c.v + D * cos(c.tilt) * cos(c.yaw); y = c.y - D * sin(c.tilt); }
      this.ball = {x, y, v: z};
      const ag = App.t - App.arrived - .75 - .05 * p.uy, hop = App.arrived >= 0 && !code ? (ag < 0 || ag > 1.05 ? 0 : ag < .66 ? .13 * sin(PI * ag / .66) : .04 * sin(PI * (ag - .66) / .39)) : 0;
      return [x + (p.ux * ca + p.uz * sa) * R, y + p.uy * R + hop, z + (p.uz * ca - p.ux * sa) * R, 1, 0, 0];
    }
    // leading
    if (p.kind === 0) { const R = mix(.19, .15, sm(this.call)) * (1 + .03 * sin(t * 1.6 + p.ph) + .12 * (1 - this.sure)), g = p.lag * p.lag * .2; return [o.x + (p.ox * ca + p.oz * sa) * R - this.trail[0] * g, o.y + p.oy * R - this.trail[1] * g, o.v + (p.oz * ca - p.ox * sa) * R - this.trail[2] * g, 1, min(.5, hypot(o.vx, o.vv) * .25), 0]; }
    if (!this.path && !live || App.phase !== 'go' && live) return [p.x, p.yy, p.v, 0, 1, 0];
    if (p.kind === 1) {
      const w = this.wisps[p.wisp], run = w.at > 0 && t > w.at ? w.speed * (t - w.at) - p.back : -9; if (run < 0 || run > 9.8 || !w.show) return [o.x, o.y, o.v, 0, 1, 0];
      const u = run - 1.2, c2 = sm((u + .8) / (o.d + .8)), tw = p.ph + u * 1.7 + t, sp = p.rad * (1 + .7 * (1 - c2)), lat = mix(w.lat, sign(w.lat) * .36, c2) + w.wave * sin(u * 1.15 + w.ph) + sp * cos(tw), y = mix(w.y, o.y + .3 * sin(w.ph), c2 * .75) + w.wave * .7 * sin(u * .9 + w.ph * 2) + sp * sin(tw); let [x, v] = this.along(u, lat);
      if (this.sweep > .001) { const b = c.yaw + this.side * (-38 + 19 * (u + 1)) * RAD, d = min(1.9 + lat * .5, room(c.x, c.v, b, 2.6) - .12); x = mix(x, c.x + sin(b) * d, this.sweep); v = mix(v, c.v + cos(b) * d, this.sweep); }
      return [x, y, v, sm((u + 1.1) / .8) * (1 - sm((u - 5.6) / 2.6)), 1, 0];
    }
    if (p.kind === 2) { if (live) { p.s += dt * (.22 + 1.5 * this.gust) * (.7 + .6 * p.rank) - this.pace * dt; if (p.s > 7.5) p.s = rnd(-.3, 1); if (p.s < -.5) p.s = rnd(5, 7.4); } const [x, v] = this.along(p.s, p.lat * .85 + .15 * sin(t * p.f1 * .6 + p.ph)); return [x, p.y + .14 * sin(t * p.f2 * .35 + p.ph2), v, .75 * sm(p.s + .4) * (1 - sm((p.s - 5) / 2.4)) * (1 - this.away * .5), 1, 0]; }
    if (live) { const air = p.y > 0; p.s += dt * this.gust * (air ? .95 : .16 * p.rank) - this.pace * dt; if (air) { p.y -= dt * p.fall * (.75 + .5 * abs(cos(t * p.sway + p.ph))); if (p.y <= 0) { p.y = 0; p.rest = t; } } if (p.s < -.5 || p.s > 8 || !air && t - p.rest > 7 + 6 * p.rank) { p.s = rnd(.8, 6.5); p.lat = rnd(-1, 1); p.y = rnd(1.1, 2.3); p.born = t; } }
    const [x, v] = this.along(p.s, p.lat + p.rock * sm(p.y * 4) * sin(t * p.sway + p.ph)); return [x, p.y + .01, v, sm((t - p.born) / 1.2) * (p.y > 0 ? 1 : 1 - sm((t - p.rest - 5 - 6 * p.rank) / 2)), p.y > 0 ? 1 : 0, p.y > 0 ? max(0, 1 - p.y * 6) : 1];
  },

  // Drawing, over the camera picture or the dark screen
  draw(g, W, H, dpr) {
    if (!this.layer) { this.layer = document.createElement('canvas'); this.q = this.layer.getContext('2d'); const s = this.speck = document.createElement('canvas'); s.width = s.height = 128; const c = s.getContext('2d'), d = c.createImageData(128, 128); for (let i = 3; i < d.data.length; i += 4) d.data[i] = random() ** 2 * .6 * 255; c.putImageData(d, 0, 0); }
    if (this.layer.width !== W || this.layer.height !== H) { this.layer.width = W; this.layer.height = H; }
    const q = this.q, c = this.cam, t = this.t, n = c.win ? c.k : 0, F0 = H / 2 / Math.tan(c.fov / 2), F = n ? mix(F0, H / 2 * c.win.focus, sm(n)) : F0, sy = sin(c.yaw), cy = cos(c.yaw), st = sin(c.tilt), ct = cos(c.tilt), see = (x, y, v) => {
      const dx = x - c.x, dv = v - c.v, dy = y - c.y, f = dx * sy + dv * cy, d = f * ct - dy * st, X = W / 2 + F0 * (dx * cy - dv * sy) / d, Y = H / 2 - F0 * (dy * ct + f * st) / d; if (!n) return [X, Y, d];
      const p = Renderer.project(c.win, x, y, v), a = c.win.ahead, e = c.win.eye, k = sm(n); return [mix(X, (p[0] + 1) / 2 * W, k), mix(Y, (1 - p[1]) / 2 * H, k), mix(d, (x - e[0]) * a[0] + (y - e[1]) * a[1] + (-v - e[2]) * a[2], k)]; };
    q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, W, H); const lead = this.mode === 'lead', first = this.P[52];
    { let e; if (lead) e = see(this.orb.x, this.orb.y, this.orb.v); else { const a = this.P[10], b = this.P[409]; e = see((a.x + b.x) / 2, (a.yy + b.yy) / 2, (a.v + b.v) / 2); } const seen = lead ? 1 - first.hid : first.a;
      if (e[2] > .3 && seen > .02 && this.mode !== 'off') { const [x, y] = e, r = F * (lead ? .52 : .64) / e[2], a = q.createRadialGradient(x, y, 0, x, y, r), k = this.tone.map(n => round((n * 255) * .88 + 20)); a.addColorStop(0, `rgba(${k},${.28 * seen})`); a.addColorStop(.48, `rgba(${k},${.10 * seen})`); a.addColorStop(1, `rgba(${k},0)`); q.fillStyle = a; q.fillRect(x - r, y - r, 2 * r, 2 * r); } }
    // Collect & sort back-to-front so matte gouache particles and espresso-ink rims layer cleanly in ALL modes
    const list = this._drawList || (this._drawList = []); list.length = 0;
    for (const p of this.P) {
      const al0 = p.a * (1 - p.hid); if (al0 < .01) continue; const e = see(p.x, p.yy, p.v), d = e[2]; if (d < .15) continue; const [x, y] = e; if (x < -60 || x > W + 60 || y < -60 || y > H + 60) continue;
      list.push({p, x, y, d, al0});
    }
    list.sort((u, v) => v.d - u.d);
    for (let i = 0; i < list.length; i++) {
      const {p, x, y, d, al0} = list[i];
      const size = lead && p.small ? p.small : p.size, rc = min(H * .012, size * F * .0052 / d + .6), blur = cl((d - 3.4) / 6), rb = rc * (1 + 3 * blur * blur), haze = 1 - .45 * sm((d - 4) / 8), tw = .68 + .32 * sin(t * 2 + p.ph) ** 2;
      const al = cl(1.18 * al0 * p.grain * tw * haze * (rc / rb) ** .55 * sm((d - .35) / .8) * (1 + .15 * this.gold)); if (al < .01) continue;
      const m = mix(p.kind === 3 && lead ? .35 : .5 + .35 * p.fly, .9, this.gold), s = .5 + .5 * (lead && !p.kind ? p.oy : p.uy), hz = .4 * (1 - haze), lo = App.dying ? [70, 0, 6] : DEEP, hi = App.dying ? [255, 92, 70] : PALE;
      // Warm matte cel pigment matching the campus gouache palette (no harsh neon additive blowout)
      const col = [0, 1, 2].map(j => round(mix(mix(mix(lo[j], hi[j], s), this.tone[j] * 255, m), lo[j], hz) * .84 + [28, 24, 20][j]));
      if (rb > rc * 1.6) {
        q.fillStyle = `rgb(${col})`;
        q.globalAlpha = al * .32; q.beginPath(); q.arc(x, y, rb, 0, 7); q.fill();
        q.globalAlpha = al * .72; q.beginPath(); q.arc(x, y, rb * .5, 0, 7); q.fill();
      } else {
        const sp = t * p.spin + p.ph, tb = 1 - p.fly * (1 - (.3 + .7 * abs(cos(sp)))), flat = tb + (max(.2, (c.y - p.yy) / hypot(d, c.y - p.yy)) - tb) * p.lie, rot = sp * .5 * p.fly * (1 - p.lie);
        // Subtle espresso-ink rim on every larger foreground particle (in both REST and LEAD modes!)
        if (rb > 1.45 && al > .25) {
          q.fillStyle = '#1b1612'; q.globalAlpha = min(.82, al * .72);
          q.beginPath(); q.ellipse(x, y, rb + .85, rb * flat + .85, rot, 0, 7); q.fill();
        }
        q.fillStyle = `rgb(${col})`; q.globalAlpha = al;
        q.beginPath(); q.ellipse(x, y, rb, rb * flat, rot, 0, 7); q.fill();
      }
    }
    q.globalAlpha = 1;
    g.drawImage(this.layer, 0, 0);
  },
};
Aura.init();
