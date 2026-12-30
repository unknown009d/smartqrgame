'use strict';
// The bus: at some minute between a quarter to ten and ten it comes round the bend, stops before the gate and lets a few people out;
// at six it takes them home again. And whoever has had enough of that day may go home too (Home).
const Bus = {
  // It keeps to the left of the road (campus.js, Road), which is the gate's side
LANE: 1.9, STOP: 1.5, L: 8.6, W: 2.35, EVE: 1081.2, FAST: 9, SEATS: 7,
  s: null, wait: 0, done: '', folk: [],
  get line() {
    if (this.line_) return this.line_; const {N} = Road.all, from = Road.EXTRA + 10; /* from the middle of one bend to the middle of the other */ const p = Road.beside(this.LANE).slice(from, from + N + 1), m = [0]; for (let i = 1; i < p.length; i++) m.push(m[i - 1] + hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    let stop = 0; for (let i = 1; i < p.length; i++) if (p[i - 1][0] <= this.STOP && p[i][0] > this.STOP) stop = mix(m[i - 1], m[i], (this.STOP - p[i - 1][0]) / (p[i][0] - p[i - 1][0])); return this.line_ = {p, m, stop, end: m.at(-1) - 7};
  },
  /** [x, v] so many metres along the road. */
  along(s) { const {p, m} = this.line; let i = 0; while (i < m.length - 2 && m[i + 1] < s) i++; const t = (s - m[i]) / (m[i + 1] - m[i]); return [mix(p[i][0], p[i + 1][0], t), mix(p[i][1], p[i + 1][1], t)]; },
  /** Its two axles are on the road, so that it swings through the bends. */
  where(s) { const a = this.along(s - 2.6), b = this.along(s + 2.8); return {x: (a[0] + b[0]) / 2, v: (a[1] + b[1]) / 2, h: atan2(b[0] - a[0], b[1] - a[1])}; },
  /** Where its door is, on the left. */
  door(d = 0) { const {x, v, h} = this.where(this.line.stop), a = 3.1, b = -(this.W / 2 + .55 + d); return [x + sin(h) * a + cos(h) * b, v + cos(h) * a - sin(h) * b]; },
  /** Those who come with it. */
  start() { const [x, v] = this.door(); Folk.AT.bus = [x, v, 180]; Folk.AT.within = [Folk.AT.up[0], Folk.AT.up[1], 0]; const bIds = [0, 0, 1, 1, 1, 2, 2], slots = [-1, 1, -1, 0, 1, -1, 1], outAt = [1080.08, 1080.10, 1080.38, 1080.40, 1080.42, 1080.72, 1080.74]; this.folk = Array.from({length: this.SEATS}, (_, i) => ({name: i % 3 ? 'Student' : 'Colleague', look: Photos.someone(1700 + i * 9), n: 100 + i, plain: 60 + i, bus: true, bunchId: 'bus' + bIds[i], bunchSlot: slots[i], x, v, y: 0, f: 0, h: 0, go: 0, gait: 0, off: true, path: null, kind: 'person', day: [[0, ''], [Folk.busAt + 4, 'within'], [outAt[i], '']]})); return this.folk; },
  tick(dt, w) {
    const m = Sky.shown(), am = m >= 585 && m < 602, pm = m >= this.EVE - 2 && m < this.EVE + 14, when = am ? 'am' : pm ? 'pm' : ''; if (performance.now() - Sky.since < Sky.SWEEP) { this.s = null; this.done = ''; this.wait = 0; return; } if (!when) { if (!this.s) { this.done = ''; this.wait = 0; } } else if (this.done !== when && !this.s) { this.wait += dt; const at = am ? Folk.busAt : this.EVE; if (m >= at - .3 && m < at + 2 || this.wait > (am ? 30 : 14)) { this.s = {at: 9, go: this.FAST, t: 0, when, mode: 'in', left: 0}; this.done = when; this.wait = 0; } }
    const s = this.s; if (!s) return; const {stop, end} = this.line; s.t += dt; let room = s.mode === 'in' ? stop - s.at : 99; const q = this.where(s.at), dx = w.x - q.x, dv = w.v - q.v, a = dx * sin(q.h) + dv * cos(q.h), b = dx * cos(q.h) - dv * sin(q.h);
    if (!w.f && abs(b) < 1.9 && a > 0 && a < 26) { room = min(room, a - this.L / 2 - 1.6); if (room < 1 && !s.horn) { s.horn = 1; Folk.say(['Driver', 'Off the road!']); } }
    if (s.mode === 'stop') { s.go = 0; if (s.when === 'am') { if (s.left < this.folk.length && s.t > 1.6 + s.left * 1.1) { const p = this.folk[s.left++]; p.off = true; p.was = ''; p.day[1][0] = min(p.day[1][0], m); } if (s.t > 4 + this.folk.length * 1.1) this.off(); } else if (s.t > 25 && this.folk.every(p => p.off) || s.t > 150) this.off(); }
    else { const want = min(this.FAST, sqrt(2 * 1.5 * max(0, room))); s.go += cl(want - s.go, -6 * dt, 1.4 * dt); s.at += s.go * dt; if (s.mode === 'in' && stop - s.at < .15) { s.mode = 'stop'; s.t = 0; s.at = stop; const [x, v] = this.door(); Night.puff(x, v); } if (s.at > end) { this.s = null; return; } }
    // Nobody walks through it
    if (!w.f && abs(a) < this.L / 2 + .3 && abs(b) < this.W / 2 + .3) { const X = q.x + sin(q.h) * a + cos(q.h) * sign(b || 1) * (this.W / 2 + .32), V = q.v + cos(q.h) * a - sin(q.h) * sign(b || 1) * (this.W / 2 + .32); w.x = X; w.v = V; }
    if ((s.hum = (s.hum || 0) - dt) < 0 && hypot(dx, dv) < 60 && Night.c && Voice.on) { s.hum = .45; const o = Night.from(q.x, q.v, 1.2), f = 38 + s.go * 4.5; Night.tone(o, f, f * 1.01, .62, .16, {type: 'sawtooth', cut: 190, soft: .12}); }
  },
  off() { const s = this.s, [x, v] = this.door(); s.mode = 'out'; s.t = 0; Night.puff(x, v); },
  draw(r) {
    const s = this.s; if (!s) return; const {x, v, h} = this.where(s.at), c = cos(h), z = sin(h), at = (a, b) => [x + a * c + b * z, v - a * z + b * c], y = Haunt.calm ? 0 : .012 * sin(s.at * 2.3) * min(1, s.go / 4) + .006 * sin(s.t * 40), C = [.93, .74, .26], GLASS = [.14, .22, .26], RED = [.62, .13, .10], W = this.W, L = this.L, lit = Sky.shown() > 1050;
    const box = (a, b0, b, w, t, d, col) => { const [X, V] = at(a, b); r.cube(X, b0 + y, V, w, t, d, h, col); }; r.rise = 0; box(0, .4, 0, W, 2.3, L, C); box(0, 1.35, 0, W + .02, .85, L - 1, GLASS); box(0, 1.25, L / 2, W - .2, 1.05, .03, GLASS); box(0, 1.45, -L / 2, W - .5, .75, .03, GLASS); for (let i = 0; i < 7; i++) box(0, 1.35, -3.6 + i * 1.18, W + .035, .85, .09, C); box(0, 2.7, 0, W - .2, .08, L - .3, C.map(q => q * .9)); box(0, 1.06, 0, W + .03, .1, L + .01, RED);
    for (const q of [-1, 1]) { for (const b of [-2.6, 2.8]) { const [a0, b0] = at(q * (W / 2 - .27), b), [a1, b1] = at(q * (W / 2 + .01), b); r.bar([a0, .46, b0], [a1, .46, b1], .46, [.05, .05, .055]); const [a2, b2] = at(q * (W / 2 + .025), b), t = s.at / .46; r.bar([a1, .46, b1], [a2, .46, b2], .24, [.5, .52, .54]); r.cube(a2, .46 - .03 + sin(t) * .12, b2 , .03, .06, .06, h, [.2, .2, .22]); } box(q * .9, .66, L / 2 + .01, .3, .18, .04, lit ? [1.7, 1.6, 1.3] : [1, .97, .86]); box(q, .8, -L / 2 - .01, .2, .25, .04, s.mode === 'stop' || s.mode === 'in' && s.go < 6 ? [1.6, .16, .10] : RED); }
    if (s.mode === 'stop') box(-W / 2 - .012, .5, 3.1, .02, 2.05, .85, [.05, .06, .07]); // its door is open
  },
};
/** Home in the evening. And then, ten to three. */
const Home = {
  on: false, choosing: false, ended: false, s: null, use: null,
  init(use) { this.use = use; },
  el(id) { return document.getElementById(id); },
  line(t) {
    const e = this.el('lines'); if (!e) return;
    if (!t) { e.hidden = true; e.textContent = ''; return; }
    delete e.dataset.sung;
    e.textContent = t;
    e.hidden = false;
  },
  offers(w, try_) {
    if (Hostel.fade || this.on || w.f || Sky.shown() < Folk.CLOSE || Trap.past(w) > -4) return;
    const s = Bus.s, d = Bus.door(.3);
    if (s?.when === 'pm' && s.mode === 'stop') try_(...d, w.y, 2.2, {p: [d[0], w.y + 1.3, d[1]], text: 'Take the bus home', do: () => this.go(w)});
    else if (!s && w.x > -30 && w.x < 40) try_(w.x + sin(w.h) * .9, w.v + cos(w.h) * .9, w.y, 2, {p: [w.x + sin(w.h) * 1.6, w.y + 1.15, w.v + cos(w.h) * 1.6], text: 'Go home', do: () => this.go(w)});
  },
  go(w) {
    if (this.on) return;
    this.on = true; this.choosing = false; this.ended = false;
    this.line('');
    Folk.hush(); Folk.lines = []; Folk.now = null; Folk.line = 0;
    if (typeof Wheel !== 'undefined') Wheel.close?.();
    if (typeof Bag !== 'undefined') Bag.close?.();
    if (typeof Inspect !== 'undefined') Inspect.end?.();
    App.stop?.(); Voice.stop?.(); this.use?.free();
    document.body.classList.add('going-home');
    this.s = {stage: 'fadein', t: 0, w};
  },
  tick(dt, w) {
    if (!this.on || !this.s) return;
    const s = this.s; s.t += dt; w.path = null; w.go = 0;
    if (s.stage === 'fadein') {
      Den.dark(cl(s.t / .9));
      if (s.t >= .9) { Den.dark(1); s.stage = 'intro'; s.t = 0; }
      return;
    }
    if (s.stage === 'intro') {
      if (s.t >= .35 && s.t < 3.0) this.line('Home. Shoes off. Had dinner.');
      else if (s.t >= 3.3 && s.t < 4.8) this.line('Four percent…');
      else if (s.t >= 5.1 && s.t < 7.8) this.line('Oh shit. I forgot my charger at the office.');
      else this.line('');
      if (s.t >= 8.0) { this.line(''); s.stage = 'ask'; s.t = 0; this.showChoice(); }
      return;
    }
    if (s.stage === 'ask') {
      Den.dark(1);
      return;
    }
    if (s.stage === 'yes') {
      if (s.t >= .15 && s.t < 2.2) this.line('Fine… I’ll head back after dinner and grab it.');
      else this.line('');
      if (s.t >= 2.35) {
        this.line('');
        Haunt.stir();
        Hostel.go(s.w, [2.2, -64.4, 4]);
        Sky.choose('midnight', true);
        // Snap campus people, vehicles, lights, and haunt state to midnight while the screen is still pitch black
        Folk.hush();
        Folk.empty = true; Folk.due = true; Folk.min = floor(Sky.shown()); Folk.last_ = Sky.shown();
        for (const p of Folk.all || []) { p.off = true; p.path = null; p.legs = null; p.job = null; }
        for (const p of Folk.extras || []) p.on = false;
        for (const d of Folk.dogs || []) d.off = true;
        if (typeof Bus !== 'undefined') Bus.s = null;
        if (typeof Rides !== 'undefined') {
          Rides.live = []; Rides.dirCarReady = false;
          if (Rides.car) Rides.car.shown = false;
          for (const [, r] of Rides.by || []) Rides.setStatic(r, false);
        }
        if (typeof Bio !== 'undefined') for (const st of Bio.states.values()) Bio.resetState(st);
        if (Own.place) { Own.place.gone = true; Own.place.empty = true; }
        if (!Trap.plugged) document.body.classList.add('low');
        Haunt.k = 1; Haunt.on = true; Haunt.w = s.w; Haunt.reset?.();
        if (typeof Trap !== 'undefined') Trap.tick(0, s.w, true);
        this.use?.hours?.();
        s.stage = 'fadeout'; s.t = 0;
      }
      return;
    }
    if (s.stage === 'fadeout') {
      Den.dark(cl(1 - s.t / .9));
      if (s.t >= .9) {
        Den.dark(0);
        document.body.classList.remove('going-home');
        this.on = false; this.s = null;
        this.use?.back?.();
      }
      return;
    }
    if (s.stage === 'no') {
      if (s.t >= .25 && s.t < 3.7) this.line('Okay… I’m afraid of the ghost at night. Let’s not go at night.');
      else if (s.t >= 4.0 && s.t < 6.2) this.line('Goodnight…');
      else if (s.t >= 6.5 && s.t < 8.4) this.line('zzz…');
      else this.line('');
      if (s.t >= 8.7) { this.line(''); Night.drone?.(0); s.stage = 'end'; s.t = 0; this.showEnd(); }
      return;
    }
    if (s.stage === 'end') Den.dark(1);
  },
  showChoice() {
    const ui = this.el('home-ui'); if (!ui) return;
    this.line('');
    const mk = (tag, cls, txt) => { const n = document.createElement(tag); if (cls) n.className = cls; if (txt !== undefined) n.textContent = txt; return n; };
    const card = mk('div', 'home-card');
    const noPhone = typeof Endings !== 'undefined' && Endings.isPintuTaken();
    const kick = mk('span', 'home-kicker', 'Home · After dinner');
    const h = mk('h2', '', noPhone ? 'Stay home tonight' : 'Go back to campus tonight?');
    const p = mk('p', '', noPhone ? 'You don’t have your phone anymore. The gate stays closed at night—only open in the morning.' : 'You left your charger at the office. Head back at night after dinner to bring it, or stay home and sleep?');
    const btns = mk('div', 'home-btns');
    if (!noPhone) {
      const yes = mk('button', 'yes', 'Yes, go back tonight');
      yes.onclick = () => this.pick(true);
      btns.append(yes);
    }
    const no = mk('button', noPhone ? 'yes' : 'no', noPhone ? 'Sleep till morning' : 'No, stay home and sleep');
    no.onclick = () => this.pick(false);
    btns.append(no);
    card.append(kick, h, p, btns);
    ui.replaceChildren(card);
    ui.hidden = false;
    this.choosing = true;
    btns.firstElementChild?.focus?.({preventScroll: true});
  },
  pick(yes) {
    if (!this.choosing || !this.s) return;
    if (yes && typeof Endings !== 'undefined' && Endings.isPintuTaken()) yes = false;
    this.choosing = false;
    const ui = this.el('home-ui');
    if (ui) { ui.hidden = true; ui.replaceChildren(); }
    this.s.stage = yes ? 'yes' : 'no';
    this.s.t = 0;
  },
  showEnd() {
    const ui = this.el('home-ui'); if (!ui) return;
    const mk = (tag, cls, txt) => { const n = document.createElement(tag); if (cls) n.className = cls; if (txt !== undefined) n.textContent = txt; return n; };
    const card = mk('div', 'home-end');
    const b = mk('b', '', 'Dare you to come back at 3:00');
    const sp = mk('span', '', 'Goodnight. Come back when the clock hits 3:00 AM… if you dare.');
    const btn = mk('button', '', 'Back to title');
    btn.onclick = () => location.reload();
    card.append(b, sp, btn);
    ui.replaceChildren(card);
    ui.hidden = false;
    this.ended = true;
    btn.focus?.({preventScroll: true});
  },
  key(e) {
    const k = (e.key || '').toLowerCase();
    if (/^(arrow(left|right|up|down)|tab| |enter|escape|w|a|s|d|e|f|h|i|m|p|q|r|t)$/.test(k)) e.preventDefault?.();
    if (!this.choosing && !this.ended) return;
    const ui = this.el('home-ui'); if (!ui) return;
    const btns = [...ui.querySelectorAll('button')]; if (!btns.length) return;
    const i = btns.indexOf(document.activeElement);
    if (k === 'arrowleft' || k === 'arrowup') btns[(i - 1 + btns.length) % btns.length]?.focus?.({preventScroll: true});
    else if (k === 'arrowright' || k === 'arrowdown' || k === 'tab') btns[(i + (e.shiftKey ? -1 : 1) + btns.length) % btns.length]?.focus?.({preventScroll: true});
    else if ((k === 'enter' || k === ' ') && !e.repeat) (i >= 0 ? btns[i] : btns[0])?.click?.();
  },
};
