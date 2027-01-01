'use strict';
// The dream of whoever stays at home (Home in bus.js, the answer "I'll sleep"): thick mist, and in it people one knows, busy as every day,
// only that their desks and shelves stand in the grass. A staircase straight ahead. Somewhere on it the next step bends away, and one falls.
// Then the dark room, the dead phone, and a word to whoever is playing. Every clock in the dream stands at three; nobody explains why.
// Nothing of it is kept, and nobody mentions it later. The page is loaded again afterwards.
const Dream = {
  on: false, stage: '', t: 0, w: null, use: null, L: null, place: null, R: null, ready: false,
  STEP: .17, TREAD: .30, WIDE: 1, N: 46, BREAK: 26, LOST: 5, // the stairs: how high, deep and wide, how many, which one goes, and how many with it
  DEEP: 64, FOOT: 24, // how far they fall, and where the stairs begin
  init(use) { this.use = use; },

  // ---- The people: what they do, and what they say. As every day, only here ----
  WORK: {
    Rupa: {say: 'Good morning. Please sign here, with time.', ask: [['What time is it?', 'Three. Everybody writes three.'], ['Where is the office?', 'This is the office. Sign, please.']]},
    Joy: {say: 'You came! Had lunch?', ask: [['Why are you working in the grass?', 'What grass? The server is down again. Look.'], ['Not yet.', 'Then go before three. After three nothing is left.']]},
    'Mr. Saha': {say: 'Slowly, please. People are reading.', ask: [['There’s nobody here.', 'Yes. That’s why it’s so quiet.'], ['Which book is that?', 'Yours. You had to return it last month.']]},
    Sweeper: {say: 'Careful, it’s wet there.', ask: [['You’re sweeping grass.', 'I clean it every day. Every day it’s the same.'], ['Where is everybody?', 'They all went up. Did you eat?']]},
    Guard: {say: 'Yes yes, go.', ask: [['Go where?', 'Up. Everybody goes up.'], ['This door goes nowhere.', 'Then how did you come in?']]},
    Teacher: {say: 'Yes? Class is going on.', ask: [['There are no students.', 'Attendance is short today. Please note.'], ['What are you teaching?', 'Page forty. Same as yesterday.']]},
    Bikram: {say: 'Take your charger today. Don’t forget.', ask: [['I forgot it.', 'Again? It’s in the office. It’s there the whole night.'], ['Did you see my phone?', 'It was ringing. Now it’s not ringing.']]},
  },
  TEACHER: {hair: 'short', grey: true, skin: '#a8693e', c: '#d8cfb8', wear: 'shirt', legs: '#3b3a40', tall: .6},
  /** Their place beside the way, at [v] on the side [s]. Gives where they stand, which way they look, and what their hands do. */
  desk(name, s, v, put) {
    const to = -s * PI / 2, off = s * PI / 2, r = s > 0 ? -90 : 90, sway = (t, f) => Haunt.calm ? 0 : sin(t * f), sit = (x, dv, h, arms) => ({x: s * x, v: v + dv, h, arms});
    if (name === 'Rupa') { put('table', s * 2.3, v, 90); put('register', s * 2.22, v, r, {y: .74, o: {open: true}}); put('pot', s * 2.5, v + 1.2); return sit(2.95, 0, to, t => q => q > 0 ? [[.08 + .05 * sway(t, 3.1), .86, .42], [.25, 1.08, .14]] : [[-.17, .86, .38], [-.27, 1.09, .10]]); }
    if (name === 'Joy') { put('table', s * 2.3, v, 90); put('computer', s * 2.3, v, s * 90, {y: .74}); put('fan', s * 2.6, v + .2, 0, {y: -.9, air: true}); return sit(3.0, 0, to, t => q => [[q * .13, .90 + .018 * sway(t, 11 + q * 2.3), .42], [q * .26, 1.09, .12]]); }
    if (name === 'Mr. Saha') { put('bookshelf', s * 3.3, v, r); put('bookshelf', s * 3.5, v + 1.3, r, {y: -.5, q: 7}); put('chair', s * 2.4, v - 1.5, 30); return sit(2.62, 0, off, t => q => q > 0 ? [[.14 + .16 * sway(t, .5), 1.42 + .10 * sway(t, .8), .44], [.27, 1.25, .20]] : [[-.16, 1.12, .30], [-.27, 1.12, .06]]); }
    if (name === 'Sweeper') { put('bucket', s * 2.7, v + 1.1); put('basin', s * 3.5, v - .5, r, {q: -8}); return {...sit(2.15, 0, PI - s * .5, t => { const k = sway(t, 2.4); return q => q > 0 ? [[.11 + k * .15, 1.04, .26 + .04 * k], [.25 + k * .06, 1.18, .06]] : [[-.02 + k * .23, .83, .36 + .06 * k], [-.20 + k * .09, 1.06, .14]]; }), broom: true}; }
    if (name === 'Guard') { put('door', s * 2.9, v, 90, {o: {}}); put('tubewall', s * 2.9, v, r, {y: 2.5}); return sit(2.5, -1.05, to, null); }
    if (name === 'Teacher') { put('blackboard', s * 3.6, v, r, {y: .95, o: {text: 'Page 40'}}); for (const [a, b] of [[4.9, -.9], [4.9, .9], [6.2, 0]]) put('schooldesk', s * a, v + b, s * 90 + 6 * b); return sit(2.98, .1, off, t => q => q > 0 ? [[.16 + .10 * sway(t, 1.9), 1.48 + .05 * sway(t, 3.3), .42], [.27, 1.27, .18]] : null); }
    put('table', s * 2.3, v, 90); put('cup', s * 2.15, v - .1, 0, {y: .74}); put('watercooler', s * 2.7, v + 1.25, r); return sit(2.95, 0, to, t => q => q > 0 ? [[.02 + .03 * sway(t, 5), .90, .44], [.25, 1.08, .14]] : [[-.10, .84, .42], [-.27, 1.08, .12]]); // Bikram, with his tea
  },

  // ---- The place ----
  /** A small campus of its own, put together anew each time. The mist hides that there's nothing else. */
  build() {
    const L = newLevel('…'), pick = a => a.splice(floor(random() * a.length), 1)[0], one = a => a[floor(random() * a.length)]; L.floors = [{name: '', h: 3.4}];
    const put = (m, x, v, r = 0, more = {}) => { const o = {id: freshId(L), m, f: 0, x, v, r, ...more}; L.objects.push(o); return o; };
    // The floor of the Admin corridor lies in the grass and leads straight to the stairs. Its lamps hang over it, from nothing
    for (let v = -9; v < this.FOOT - 1; v += 4) L.areas.push({id: freshId(L), f: 0, m: 'tile', pts: [[-1.05, v], [1.05, v], [1.05, v + 3.7], [-1.05, v + 3.7]], over: true});
    for (let i = 0; i < 4; i++) put('tube', 0, -1 + i * 6.4, i % 2 ? 90 : 0, {y: one([-.3, 0, .2]), q: one([-9, 0, 12]), air: true});
    this.gate = put('biggate', 0, 12.2, 180, {s: [.52, .52, .52], air: true, o: {}});
    // Who is there today: four of them, one on each side in turn, and Bikram last
    const names = Object.keys(this.WORK).filter(n => n !== 'Bikram'), all = [pick(names), pick(names), pick(names), pick(names), 'Bikram']; let s = one([-1, 1]);
    this.folk = all.map((name, i) => { const p = {name, id: name, y: 0, f: 0, gait: i, go: 0, face: 0, k: 0, look: Folk.by?.[name]?.look || this.TEACHER, ...this.desk(name, s, [1.5, 5.6, 9.6, 14.8, 19.2][i], put)}; p.h0 = p.h; s = -s; return p; });
    // Behind them, half in the mist, what belongs somewhere else
    const far = [(x, v) => put('bus', x * 1.25, v, 25, {y: -1.0, p: 14}), (x, v) => { put('bed', x, v, 60); put('bed', x * 1.1, v + 2, 75, {y: -.2, q: 6}); }, (x, v) => put('stall', x, v, 30, {o: {open: true}}), (x, v) => put('roundtree', x, v, 0, {q: 172, y: 5.2, s: [.8, .8, .8], air: true}), (x, v) => { for (let i = 0; i < 4; i++) put('waiting', x, v + i * .9, x > 0 ? -90 : 90); }, (x, v) => { put('stumps', x, v, 90); put('streetlamp', x * 1.1, v + 1.5, 40, {q: 9}); }];
    for (const [x, v] of [[-6.6, 3.5], [6.8, 7.6], [-6.4, 12], [6.6, 17], [-6.2, 21.5]]) pick(far)(x, v);
    this.clocks = [[1.55, -1.5, -90], [-1.6, 7.7, 90], [1.6, 17.1, -90]].map(([x, v, r]) => { put('streetlamp', x * 1.25, v, r, {s: [.6, .55, .6], air: true}); return put('clock', x, v, r - 90 * sign(r) + 180, {y: 1.75, s: [1.7, 1.7, 1.7], air: true}); });
    // What they fall past. Not to be seen before
    const c = this.world(0, 0, (this.BREAK + 3) * this.TREAD), things = ['door', 'bed', 'schooldesk', 'table', 'plasticchair', 'bookshelf', 'fan', 'waiting', 'door', 'stumps', 'basin', 'blackboard', 'chair', 'watercooler', 'bin', 'streetlamp'];
    this.air = []; for (let i = 0; i < 52; i++) { const a = i * 2.4 + random(), d = 1.7 + 2.8 * random(); this.air.push(put(things[i % things.length], c[0] + d * sin(a), c[2] + d * cos(a), random() * 360, {y: 6 + i * (this.DEEP - 7) / 52, p: random() * 80 - 40, q: random() * 80 - 40, air: true, hidden: true})); }
    for (const [m, d, y, r] of [['bus', 5.6, 47, 40], ['biggate', 5.2, 31, 200], ['bus', 5.4, 17, 300]]) { const a = random() * 6.3; this.air.push(put(m, c[0] + d * sin(a), c[2] + d * cos(a), r, {y, p: 35, q: 24, air: true, hidden: true, ...(m === 'bus' ? {} : {s: [.6, .6, .6], o: {}})})); }
    L.start = {x: 0, v: -6, h: 0, f: 0}; return L;
  },
  /** While it's black: this place instead of the campus. */
  open(w) {
    if (this.ready) return; const R = this.R = this.use.scene(); this.w = w; this.way = [0, this.FOOT, 0]; this.up = 0; this.BREAK = 19 + floor(random() * 12); this.L = this.build(); this.place = new Place({...this.L, objects: this.L.objects.filter(o => !o.air)}, false);
    R.load(this.L); R.swing = this.place.swing; R.bigSwing = new Map([[this.gate.id, 1]]); R.swivel = new Map(); R.lifts = new Map(); R.fans = 0;
    // The grey light of no particular hour, and mist
    Sky.choose('16:20', true, false); Weather.v.set([.8, 1, 0, 0]); Weather.snow.fill(0); Weather.out = 1; Weather.turn++;
    this.still = R.send(this.stairsMesh().a); Wheel.close();
    { const m = new Mesh(), at = (i, k) => { const a = i * PI / 14, b = (k / 9 - .5) * PI; return [46 * cos(b) * sin(a), 46 * sin(b), 46 * cos(b) * cos(a)]; }; for (let i = 0; i < 28; i++) for (let k = 0; k < 9; k++) m.quad(at(i + 1, k), at(i, k), at(i, k + 1), at(i + 1, k + 1), [.7, .72, .74]); this.dome = R.send(m.a); } // the mist closes overhead, too: no sky
    Object.assign(w, {x: 0, v: -6, y: 0, f: 0, h: 0, go: 1, gait: 0, path: null}); Object.assign(this, {h: 0, tilt: .02, vel: [0, 1.1], k: 0, fall: 0, roll: 0, wide: 0, t: 0, life: 0, stage: 'walk', talk: null, near: null, line: null, on: true, ready: true}); document.body.classList.add('dreaming');
  },

  // ---- The stairs ----
  /** Into the stairs' own measure: how far across, and how far along from their foot. */
  local(x, v) { const [a, b, h] = this.way, dx = x - a, dv = v - b, s = sin(h), c = cos(h); return [dx * c - dv * s, dx * s + dv * c]; },
  world(a, y, b) { const [x, v, h] = this.way, s = sin(h), c = cos(h); return [x + a * c + b * s, y, v - a * s + b * c]; },
  /** How high the step under a point of them is, or null beside them. */
  tread(x, v) { const [a, b] = this.local(x, v); if (abs(a) > this.WIDE || b < 0 || b >= this.N * this.TREAD) return null; const i = floor(b / this.TREAD); return this.gone !== undefined && i >= this.gone && i < this.gone + this.LOST ? null : (i + 1) * this.STEP; },
  /** All of them, or only from [from] on, as the campus has them: pale treads, a yellow edge, rails of steel. [bend]: what happens to every point. */
  stairsMesh(from = 0, to = this.N, bend = null, less = null) {
    const m = new Mesh(), {STEP: h, TREAD: d, WIDE: W} = this, tone = [.76, .72, .66], edge = [.95, .72, .24], steel = [.64, .68, .70], n = bend ? 12 : 1, q = bend || (p => p);
    const face = (a, b, c, e, col) => { const g = (i, k) => [0, 1, 2].map(z => mix(mix(a[z], b[z], i / n), mix(e[z], c[z], i / n), k)), rows = bend ? 3 : 1; for (let i = 0; i < n; i++) for (let k = 0; k < rows; k++) m.quad(q(g(i, k / rows)), q(g(i + 1, k / rows)), q(g(i + 1, (k + 1) / rows)), q(g(i, (k + 1) / rows)), col); };
    for (let i = from; i < to; i++) {
      if (less && less(i)) continue; const v = i * d, y = (i + 1) * h, low = y - .30, x = W - .03;
      face([-x, y, v], [x, y, v], [x, y, v + d], [-x, y, v + d], tone); face([-x, low, v], [x, low, v], [x, y - .04, v], [-x, y - .04, v], tone.map(z => z * .86)); face([-x, y - .04, v - .006], [x, y - .04, v - .006], [x, y + .003, v - .006], [-x, y + .003, v - .006], edge); face([-x, y + .004, v - .006], [x, y + .004, v - .006], [x, y + .004, v + .045], [-x, y + .004, v + .045], edge);
      face([x, low, v + d], [-x, low, v + d], [-x, low, v], [x, low, v], tone.map(z => z * .6)); for (const s of [-1, 1]) { const a = [s * x, low, v], b = [s * x, low, v + d], c = [s * x, y, v + d], e = [s * x, y, v]; s > 0 ? m.quad(...[a, b, c, e].map(q), tone.map(z => z * .8)) : m.quad(...[b, a, e, c].map(q), tone.map(z => z * .8)); }
      for (const s of [-1, 1]) { // the rail: one length for each step, a post at every third
        const A = q([s * W, y + .92, v]), B = q([s * W, y + h + .92, v + d]), bar = (a, b, r) => { const e = [[r, 0], [0, r], [-r, 0], [0, -r]], post = abs(b[1] - a[1]) > .5, o = (p, [i_, j]) => post ? [p[0] + i_, p[1], p[2] + j] : [p[0] + i_, p[1] + j, p[2]]; for (let k = 0; k < 4; k++) { const z = e[(k + 1) % 4], mid = a.map((g, l) => (g + b[l]) / 2); m.tri(o(a, e[k]), o(b, e[k]), o(b, z), steel, mid); m.tri(o(a, e[k]), o(b, z), o(a, z), steel, mid); } };
        bar(A, B, .028); if (i % 3 === 0) bar(q([s * W, y, v + .05]), q([s * W, y + .94, v + .05]), .018);
      }
    }
    if (to === this.N) { // a door stands at their upper end, with light behind it
      const y = this.N * h, v = this.N * d, k = [.43, .24, .12]; if (!bend) { m.box(-.62, v, -.5, v + .12, y, y + 2.15, k); m.box(.5, v, .62, v + .12, y, y + 2.15, k); m.box(-.62, v, .62, v + .12, y + 2.05, y + 2.2, k); m.box(-.95, v - .02, .95, v + 1.1, y - .2, y, tone); }
    }
    return m;
  },
  /** Where it all runs to: just before the feet, where one sees it. */
  point() { return [(this.BREAK + 2.4) * this.STEP - .05, (this.BREAK + 1.9) * this.TREAD]; },
  /** Space gives way round the next step: it ripples, winds itself up, and runs into one point. */
  bend(k) {
    const [cy, cv] = this.point(), wave = sm(cl(k / .45)), wind_ = cl((k - .25) / .75) ** 2, R = .55 + 1.1 * k;
    return ([x, y, v]) => {
      let dx = x, dy = y - cy, dv = v - cv; const r = hypot(dx, dy, dv), near = exp(-(r / R) * (r / R)); dy += near * wave * .10 * sin(x * 5.5 + k * 17) * (1 - wind_); dv += near * wave * .07 * sin(x * 4 - k * 13);
      const a = near * wind_ * 5.2, c = cos(a), s = sin(a), g = 1 - .97 * wind_ * exp(-((r / (R * .8)) ** 2)); [dx, dy] = [dx * c - dy * s, dx * s + dy * c];
      return [dx * g, cy + dy * g - near * wind_ * .10, cv + dv * g];
    };
  },

  // ---- What happens ----
  /** A line, and who says it. [s]: for how long. */
  say(t, s = 2.2, who = '') { this.line = [t, s]; Home.line(t); if (who) { const b = document.createElement('b'); b.textContent = who; Home.el('lines').prepend(b); } },
  long: t => max(1.7, .7 + t.length * .055),
  tick(dt, w) {
    if (!this.on) return; dt = min(dt, .05); this.t += dt; this.life += dt; if (this.line && (this.line[1] -= dt) <= 0) { this.line = null; if (!this.talk?.then) Home.line(''); this.said(); } this.sounds(dt);
    if (this.stage === 'awake') { this.awake(dt); return; }
    const calm = Haunt.calm, o = this.use.steer(dt); if (this.stage !== 'gone') Den.dark(cl(1 - this.life / 2.2));
    this.R.time += dt; this.R.fans += dt * .5;
    const loose = this.stage === 'walk' ? 1 : .25; this.h = ang(this.h + o.x * loose); this.tilt = cl(this.tilt + o.y * loose, -1, 1.3);
    const [, b] = this.local(w.x, w.v), stair = this.tread(w.x, w.v) !== null && w.y > .1, i = stair ? floor(b / this.TREAD) : -1;
    if (this.stage === 'walk') {
      let f = o.f, r = o.r; if (this.life < 3 && !f && !r) f = 1; // they are walking already when it begins
      const g = this.talk, l = max(1, hypot(f, r)), pace = (stair ? 1.0 : o.fast ? 1.9 : 1.4) / l, s = sin(this.h), c = cos(this.h), to = [(s * f + c * r) * pace, (c * f - s * r) * pace]; for (const k of [0, 1]) this.vel[k] += (to[k] - this.vel[k]) * min(1, dt * 5);
      if (g) { const p = g.p, d = hypot(p.x - w.x, p.v - w.v); if (g.turn > 0) { g.turn -= dt; this.h = ang(this.h + ang(atan2(p.x - w.x, p.v - w.v) - this.h) * min(1, dt * 4.5)); this.tilt += (.06 - this.tilt) * min(1, dt * 3); } if (d > 4.4) this.bye(); }
      this.step(dt, w); this.people(dt, w); this.lost(w, stair); this.offer(w, stair);
      if (i >= this.BREAK - 1 && b > (this.BREAK - .7) * this.TREAD) { this.bye(); this.stage = 'bend'; this.t = 0; }
      else if (this.life > 200 && !stair && !this.talk) { this.bye(); this.stage = 'gone'; this.t = 0; } // whoever only stands about: the ground goes instead
    } else if (this.stage === 'bend') { // short: there's no time to understand it
      this.k = cl(this.t / (calm ? .6 : .8)); this.vel = this.vel.map(q => q * (1 - min(1, dt * 3.5))); this.step(dt, w); this.tilt += (.62 - this.tilt) * min(1, dt * 5);
      if (this.k >= 1) { this.stage = 'gone'; this.t = 0; this.gone = this.BREAK; this.k = 0; this.lose(this.torn); this.torn = null; this.lose(this.still); this.still = this.R.send(this.stairsMesh(0, this.N, null, q => q >= this.BREAK && q < this.BREAK + this.LOST).a); }
    } else if (this.stage === 'gone') this.falling(dt, w, calm);
    w.h = this.h; w.tilt = this.tilt;
  },
  lose(m) { if (m) this.R.drop(m); },
  /** For a moment only the step is missing. Then there's no ground either, and it goes down and down, past everything. */
  falling(dt, w, calm) {
    this.offer(null); if (calm) { Den.dark(cl(this.t / 1.1)); if (this.t > 1.6) this.wake(); return; }
    const s = sin(this.way[2]), c = cos(this.way[2]); if (this.gone !== undefined && this.t < .5) { w.x += s * .9 * dt; w.v += c * .9 * dt; } if (this.t < .16) return;
    if (!this.up) { this.up = this.DEEP; w.y += this.up; this.fall = 1.5; Weather.v[0] = 1; Weather.turn++; for (const o of this.air) { o.hidden = false; this.R.pose.delete(o); } this.spots = [.70, .46, .22].map((k, i) => { const p = this.folk[(i + 2) % 5], a = i * 2.2 + .4, x = w.x + s * .5 + 2.1 * sin(a), v = w.v + c * .5 + 2.1 * cos(a); return {p, x, v, y: k * this.DEEP}; }); }
    const k = this.t - .16; this.fall += 18.5 * dt; w.y -= this.fall * dt; this.wide = cl(k / 1.7); this.tilt += (1.16 - this.tilt) * min(1, dt * 5 * min(1, k * 1.3)); Den.dark(.42 * this.wide ** 2); this.h = ang(this.h + dt * (.25 + .55 * this.wide)); this.roll = 24 * sin(k * 2.1) * min(1, k * 1.6);
    if (w.y < .9) this.wake();
  },
  /** Whichever way they go in the mist: after a while the stairs are in front of them again. */
  lost(w, stair) { if (stair || this.talk || !(abs(w.x) > 14 || w.v < -16 || w.v > this.FOOT + this.N * this.TREAD + 6)) return; Object.assign(w, {x: 0, v: 14.5, y: 0}); this.vel = [0, hypot(...this.vel)]; this.h = 0; },
  /** One step of the way, with things and people where they stand. */
  step(dt, w) {
    const free = (x, v) => { const t = this.tread(x, v), y = w.y; if (t !== null && t > y + .46) return false; const [a, b] = this.local(x, v); if (w.y > .6 && (abs(a) > this.WIDE - .22 || b < 0)) return false; return w.y > 1 || !this.place.hit(x, v, .22, y) && !this.folk.some(p => hypot(p.x - x, p.v - v) < .5); }, nx = w.x + this.vel[0] * dt, nv = w.v + this.vel[1] * dt;
    const x0 = w.x, v0 = w.v; if (free(nx, nv)) { w.x = nx; w.v = nv; } else if (free(nx, w.v)) w.x = nx; else if (free(w.x, nv)) w.v = nv; const d = hypot(w.x - x0, w.v - v0); w.gait += d; w.go += (min(1, d / max(dt, .001) / 1.3) - w.go) * min(1, dt * 8);
    const t = this.tread(w.x, w.v), g = t !== null && t <= w.y + .46 ? t : 0; w.y += (g - w.y) * min(1, dt * 11);
  },
  /** They look up when somebody talks to them, and go on working afterwards. */
  people(dt, w) { for (const p of this.folk) { const on = this.talk?.p === p, to = on ? atan2(w.x - p.x, w.v - p.v) : p.h0; p.h = ang(p.h + ang(to - p.h) * min(1, dt * (on ? 3.2 : 2))); p.k += ((on ? 1 : 0) - p.k) * min(1, dt * 5); } },

  // ---- Talking: the same wheel as by day ----
  /** Whom they can talk to right now. */
  offer(w, stair) {
    let best = null, least = 3.5; if (w && !stair && !this.talk && this.life > 2) for (const p of this.folk) { const d = hypot(p.x - w.x, p.v - w.v); if (d < least && abs(ang(atan2(p.x - w.x, p.v - w.v) - this.h)) < .75) { least = d; best = p; } } this.near = best;
    if (Touch.on) { Touch.offers(best ? 'Talk' : '', false, false, false); return; }
    const e = Home.el('smash'), n = best && this.seen && Renderer.project(this.seen, best.x, best.y + 1.35, best.v), on = !!n && n[2] > .1; if (e.hidden === on) e.hidden = !on; if (!on) return;
    e.lastChild.textContent = 'Talk'; e.classList.remove('down'); e.style.transform = `translate(${((n[0] + 1) / 2 * innerWidth + 10).toFixed(1)}px,${((1 - n[1]) / 2 * innerHeight - 22).toFixed(1)}px)`;
  },
  /** Space, a click or the button: talk, or on with it. */
  act() { if (this.stage === 'awake') { if (this.held > .5) this.held = 99; return; } if (Wheel.on) { if (Wheel.sel >= 0) Wheel.pick(); return; } if (this.talk) { if (this.line) this.line[1] = min(this.line[1], .01); return; } if (this.near && this.stage === 'walk') { const p = this.near, q = this.WORK[p.name]; this.talk = {p, turn: .9, ask: p.ask ||= [...q.ask], then: () => this.ask()}; this.speak(q.say); } },
  speak(t) { const p = this.talk.p, s = this.long(t); this.say(t, s, p.name); if (this.heard) Murmur.say(p.name, t, s, this.w); },
  /** A line has had its time. */
  said() { const g = this.talk, f = g?.then; if (f) { g.then = null; f(); } },
  ask() { const g = this.talk; if (!g.ask.length) { this.bye(); return; } Home.el('lines').hidden = false; Wheel.open(g.ask.map(q => ({s: q[0], do: () => { g.ask.splice(g.ask.indexOf(q), 1); g.turn = .5; g.then = () => { g.then = () => this.ask(); this.speak(q[1]); }; this.say(q[0], min(1.9, this.long(q[0])), 'Me'); }}))); },
  bye() { if (!this.talk) return; this.talk = null; this.line = null; Wheel.close(); Home.line(''); Murmur.stop?.(); },
  key(k) { if (Wheel.on && (/^[1-6]$/.test(k) || k === 'arrowleft' || k === 'arrowright') && Wheel.key(k)) return; if (k === ' ' || k === 'enter') { this.act(); return; } if (k === 'escape') { this.bye(); return; } this.use.hold(k); },

  // ---- What one sees ----
  cam(aspect) {
    const w = this.w, calm = Haunt.calm, bob = calm ? 0 : .02 * abs(cos(w.gait * PI / .72)) * w.go, k = this.stage === 'bend' ? this.k : 0, breath = calm ? 0 : sin(this.life * .7) * .006, q = calm ? 0 : .022 * this.wide ** 2, jolt = f => q * sin(this.life * f);
    return this.seen = Renderer.camera(w.x + jolt(71), w.y + 1.6 + bob + jolt(83), w.v + jolt(64), this.h + breath, this.tilt + breath + jolt(57), (64 - 7 * k + 38 * this.wide) * RAD, aspect, 0, 0, .05, 130);
  },
  lean() { return Haunt.calm ? 0 : this.roll + (this.stage === 'walk' ? .7 * sin(this.life * .31) : 0); },
  draw(R, W, H, wind) {
    if (this.stage === 'awake' || !this.on) return null; const cam = this.cam(W / H), k = this.stage === 'bend' ? this.k : 0; this.warp = null;
    if (k > 0) { // the picture itself is drawn in round the step, like water before a drain
      const c = this.world(0, ...this.point()), [x, y, z] = Renderer.project(cam, ...c); if (z > .1 && !Haunt.calm) this.warp = [(x * .5 + .5) * W, (y * .5 + .5) * H, H * (.16 + .34 * k), k * k];
      this.lose(this.torn); this.torn = R.send(this.stairsMesh(this.BREAK - 3, min(this.N - 1, this.BREAK + 11), this.bend(k)).a);
    }
    R.L === this.L || R.load(this.L); Weather.out = 1;
    R.draw(cam, W, H, {people: r => this.figures(r), wind, mist: this.MIST * (this.up ? .42 : 1), codes: false, lift: 0}); this.warp = null; return cam;
  },
  MIST: .24,
  figures(R) {
    const gl = R.gl, u = R.lit.u, [x, v, h] = this.way, M = matrixOf(x, this.up, v, h), show = (p, glow, at = M) => { gl.uniformMatrix4fv(u.model, false, at); gl.uniform3f(u.stretch, 1, 1, 1); gl.uniform4f(u.paint, 0, 0, 0, 0); if (glow) gl.uniform3f(u.glow, .50, .35, .16); gl.bindVertexArray(p.vao); gl.drawArrays(gl.TRIANGLES, 0, p.n); if (glow) gl.uniform3f(u.glow, 0, 0, 0); };
    gl.uniform1f(u.facet, 0); show(this.dome, false, matrixOf(this.w.x, this.w.y + 1.6, this.w.v, 0));
    if (this.torn && this.stage === 'bend') { if (!this.rest) { this.rest = R.send(this.stairsMesh(0, this.N, null, i => i >= this.BREAK - 3 && i < this.BREAK + 11).a); } show(this.rest); show(this.torn); } else show(this.still);
    if (!this.lit) { const m = new Mesh(), y = this.N * this.STEP, z = this.N * this.TREAD + .07; m.quad([-.5, y, z], [.5, y, z], [.5, y + 2.05, z], [-.5, y + 2.05, z], [1, .93, .76]); this.lit = R.send(m.a); } show(this.lit, true);
    gl.uniform1f(u.facet, LOOK ? 0 : 1); R.rise = 0; const t = this.life;
    for (const c of this.clocks) { const a = c.r * RAD, at = (x, y, f) => [c.x + x * cos(a) + f * sin(a), c.y + .272 + y, c.v - x * sin(a) + f * cos(a)]; R.bar(at(0, 0, .085), at(0, .16, .085), .008, [.06, .06, .07]); R.bar(at(0, 0, .085), at(-.11, 0, .085), .011, [.06, .06, .07]); } // three
    const one = (p, x, y, v, h, busy) => { const arms = p.arms && busy && p.arms(t + p.gait * 3); Photos.figure(R, x, y, v, p.look, {h, gait: p.gait, go: 0, ...(arms ? {arms} : null)}); if (p.broom && busy) { const [q] = p.arms(t + p.gait * 3)(-1), s = sin(h), c = cos(h), at = (a, b, f) => [x + a * c + f * s, y + b, v - a * s + f * c]; R.bar(at(.06, 1.12, .20), at(q[0] * 1.5, .30, .62), .014, [.62, .47, .28]); R.bar(at(q[0] * 1.5, .32, .62), at(q[0] * 1.9, .02, .80), .055, [.72, .58, .32], .10); } };
    if (!this.up) for (const p of this.folk) one(p, p.x, 0, p.v, p.h, p.k < .5); else for (const q of this.spots) one(q.p, q.x, q.y, q.v, atan2(this.w.x - q.x, this.w.v - q.v), true); // and there they are again, still at work
    if (this.up && R.fpArm) for (const s of [-1, 1]) { const k = this.t * 9.5 + s; R.fpArm([s * .36, -.50, -.04], [s * (.36 + .05 * sin(k)), -.30 + .08 * cos(k * .8), .24], [s * (.30 + .10 * sin(k * 1.1)), -.10 + .13 * sin(k), .46], 0, 1.05); }
  },

  // ---- What one hears: little, as if through a wall. Nothing at all in silence (Q) ----
  get heard() { return Voice.on && !App.quietly; },
  sounds(dt) {
    const c = Voice.ctx, {noise} = this.use; if (!c || c.state !== 'running') return; const loud = this.heard ? 1 : 0, S = this.snd ||= (() => { const air = noise(4, 190, 0, .5), rush = noise(4.2, 600, 0, .4), low = noise(4.4, 90, 0, .6), g = c.createGain(), os = [55, 55.6, 82].map(f => { const o = c.createOscillator(); o.frequency.value = f; o.connect(g); o.start(); return [o, f]; }); for (const q of [air, rush, low]) { q.s.loop = true; q.s.start(); } g.gain.value = 0; g.connect(c.destination); return {air, rush, low, g, os, trod: 0}; })();
    const st = this.stage, k = st === 'bend' ? this.k : 0, to = (p, q, r = 6) => { p.value += (q * loud - p.value) * min(1, dt * r); }, quiet = st === 'gone' && this.t < .16 || st === 'awake', down = st === 'gone' && !quiet;
    to(S.air.g.gain, quiet ? 0 : .05, quiet ? 40 : 1.5); to(S.g.gain, k * k * .10, st === 'bend' ? 14 : 60); for (const [o, f] of S.os) o.frequency.value = f * (1 + .5 * k - .9 * k * k * k); // it swells, goes down, and is cut off
    to(S.rush.g.gain, down ? .06 + .50 * this.wide ** 2 : 0, down ? 9 : 60); to(S.low.g.gain, down ? .40 * this.wide : 0, down ? 6 : 60); S.rush.f.frequency.value = 380 + 2300 * this.wide ** 2;
    if (st === 'walk') { const n = floor(this.w.gait / .72); if (n !== S.trod) { S.trod = n; if (loud) noise(.11, 170, .10, .8).s.start(); } }
  },

  // ---- Awake: a dark room, a fan, and what they say there ----
  wake() {
    this.stage = 'awake'; this.t = 0; this.line = null; Home.line(''); Den.dark(1); this.warp = null; const calm = Haunt.calm, c = Voice.ctx, {noise} = this.use;
    if (!calm) { try { navigator.vibrate?.([120, 40, 260]); } catch {} this.use.rumble?.(); }
    if (c && this.heard) { const at = (n, s) => n.s.start(c.currentTime + s); at(noise(.55, 48, calm ? .2 : 1.3, .8), 0); if (!calm) { at(noise(.10, 900, .34, .7), 0); at(noise(.30, 150, .55, .8), .02); } for (const [s, g] of [[.75, .50], [.98, .34], [1.55, .42], [1.78, .28], [2.5, .30], [2.74, .20], [3.6, .18], [3.86, .12]]) at(noise(.16, 58, g, .9), s); } // their heart
    const el = this.el = document.createElement('div'); el.id = 'awake'; el.className = calm ? 'calm' : ''; el.innerHTML = '<div class="room"><i class="window"></i><svg class="fan" viewBox="-100 -100 200 200" aria-hidden="true"><g><path d="M8 -9C40 -17 78 -15 92 -8L92 7C70 11 36 11 8 8Z"/><path d="M8 -9C40 -17 78 -15 92 -8L92 7C70 11 36 11 8 8Z" transform="rotate(120)"/><path d="M8 -9C40 -17 78 -15 92 -8L92 7C70 11 36 11 8 8Z" transform="rotate(240)"/><circle r="17"/></g></svg></div><i class="lid"></i><i class="lid low"></i><div class="phone"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 14v-4"/><rect x="2" y="6" width="16" height="12" rx="2"/><path class="last" d="M6 14v-4"/></svg></div>'; document.body.append(el);
    const cls = (n, on = true) => () => el.classList.toggle(n, on), taken = typeof Endings !== 'undefined' && Endings.isPintuTaken(), hand = Pad.on ? 'You, with the controller.' : Touch.on ? 'You, with your thumb on the screen.' : 'You, with the mouse.';
    this.held = 0; this.todo = [[null, 1.9], ['What was that?', 2.1], ['Very weird.', 1.8], ['Anyways…', 1.4], ...(taken ? [['Oh wait, my phone…', 2], ['Ughh! It’s not even here.', 2.4], [null, 1.3]]
      : [['Oh wait, my phone.', 2, cls('up')], [null, 1.5, cls('press')], ['Ughh! It’s already dead.', 2.5], [null, 1.3, cls('up', false)]]),
      ['Well.', 1.3], [hand, 2.3, cls('you')], ['You piece of shit.', 2.2], [taken ? 'So afraid of the night that you left my phone there.' : 'So afraid of the night that you let my phone die.', 3.6], [null, .7], [taken ? 'Fine. Sleep well.' : 'The charger is still in the office.', 2.5], ['Come at night. If you’re not too scared.', 3.4], [null, 1.6, cls('shut')]];
  },
  awake(dt) {
    this.held += dt; if (this.now && this.held < this.now[1]) return; const q = this.now = this.todo.shift(); this.held = 0; if (!q) { if (!this.over) { this.over = true; this.use.end(); } return; }
    this.line = null; Home.line(q[0] || ''); q[2]?.();
  },
};
