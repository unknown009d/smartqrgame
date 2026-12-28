'use strict';
// After the offering: they stand in front of the gate again, where the walk always begins. It's morning, the birds are there,
// and they see hardly any of it: where it is lighter, where it is darker, no shape and no edge. Then the phone in
// their hand starts by itself, and it does what it was made for. It asks where they'd like to go, and leads them there.
// Nobody explains anything.
const Led = {
  on: false, t: 0, cues: [], asked: 0, wait: 0, been: false, hummed: false, tapped: 0, pulse: 0, sweptHint: false,
  WAKE: 7.2, // seconds until the phone starts
  begin() {
    this.stop(); Object.assign(this, {on: true, t: 0, asked: 0, wait: 0, been: false, hummed: false, tapped: 0, pulse: 0, sweptHint: false}); document.body.classList.add('unseeing'); App.setQuiet(false); /* whatever they told it that night, now they need its voice */ App.reset(); Trap.lines = []; Trap.line = 0; this.gather();
    Den.dark(0); this.sing = 14; this.cues = [[.6, () => Night.birds()], [3.0, () => Trap.say('The gate.')], [5.0, () => Night.birds()], [this.WAKE, () => { Trap.lines = []; Trap.line = 0; App.open(); }]];
  },
  stop() { if (!this.on) return; this.on = false; this.scatter(); Choir.hush(); document.body.classList.remove('unseeing'); this.hum(0); const e = this.el('said'); if (e) e.hidden = true; },
  el: id => document.getElementById(id),
  tick(dt, w, use) {
    if (!this.on) return; this.use = use; if (!Haunt.on) Night.ears(w); if (this.groups) this.meet(); const t = this.t += dt; if (document.body.matches('.title,.touring') || Haunt.frozen || t > 8 && Haunt.on) { this.stop(); return; } while (this.cues[0]?.[0] <= t) this.cues.shift()[1]();
    if (!Haunt.k && !Own.place?.empty) Trap.talk(dt); // the night does that as long as it isn't quite over
    this.words(); this.feel(dt); this.around(dt, w); this.gossip(dt, w); if (t < this.WAKE + 1) return;
    // It has asked where to; how one answers is shown once, and again if nothing happens
    this.wait = App.phase === 'idle' && !Voice.busy && this.el('sheet').hidden && w.go < .3 ? this.wait + dt : 0; if (this.wait > (this.asked ? 26 : .8) && this.asked < 3) { this.wait = 0; this.asked++; use.hint(Touch.on ? 'Tap the microphone and tell it where to take you.' : 'Hold the left mouse button and tell it where to take you.', 11); }
    if (!this.sweptHint && typeof Cane !== 'undefined' && Cane.active && (w.go > .2 || t > this.WAKE + 4) && !Cane.wasSweep && this.asked !== 1) { this.sweptHint = true; use.hint(Touch.on ? 'Tap the cane button to sweep ahead.' : 'Middle mouse button to move stick so that you know what’s in front.', 9); }
    if (typeof Cane !== 'undefined' && Cane.wasSweep) this.sweptHint = true;
    if (App.phase === 'go' && this.asked && this.asked < 9) { this.asked = 9; this.el('keys').classList.add('gone'); } // they know how now
    if (App.phase === 'there' && !this.been && !Voice.busy) { this.been = true; Trap.say(1.4, 'I walked here. By myself.'); }
    // The platform is empty and bare in the morning. Their ears don't believe it
    if (!this.hummed) { const p = Offering.place(); if (p && !w.f && abs(p.y - w.y) < 1 && hypot(p.x - w.x, p.v - w.v) < 4.6) { this.hummed = true; Night.verse(Dawn.VERSES[0], Dawn.SYL * 1.15, [[p.x, p.v]], .13); } }
  },
  /** With so little to see, everything has a place by its sound: whoever walks past, and outside the birds. */
  around(dt, w) {
    for (const p of this.use.people) if (p.to && (p.f ?? 0) === (w.f ?? 0) && hypot(p.x - w.x, p.v - w.v) < 9) { const k = floor(p.gait / .72); if (p.trod !== k) { if (p.trod !== undefined) Night.patter(p.x, p.v, 0, 1.3); p.trod = k; } } else p.trod = undefined;
    if ((this.sing -= dt) <= 0) { this.sing = rnd(11, 24); if (!indoors(w.x, w.v)) Night.birds(); }
  },
  // ---- Those who stand about, in twos and threes. They know who that is ----
  SAY: ['Hey. It’s him.', 'Look. That’s the guy.', 'That’s him.', 'He came.', 'He came back.', 'Shh. Not so loud.', 'Don’t stare.', 'Is that really him?', 'He can’t see us.', 'It was him. This year.'],
  /** Beside the ways to both buildings, a step aside, where nothing stands. */
  gather() {
    this.scatter(); this.groups = []; this.said = []; this.next_ = 0; const w = Haunt.w, P = Own.place; if (!Own.on || !P || !w || !Trap.house) return; const free = (x, v) => { const y = P.ground(x, v, .3); return !P.hit(x, v, .45, y) && !indoors(x, v) ? y : null; };
    for (const h of Trap.houses) { const way = Own.walk(w.x, w.v, h.main.o.x - h.in[0] * 1.5, h.main.o.v - h.in[1] * 1.5, {f: 0, y: w.y}); let gone = 0, due = 13, p = [w.x, w.v]; for (const q of way || []) { const l = hypot(q[0] - p[0], q[1] - p[1]); for (let d = 0; d < l; d += .5) { gone += .5; if (gone < due) continue; const a = atan2(q[0] - p[0], q[1] - p[1]), x = mix(p[0], q[0], d / l), v = mix(p[1], q[1], d / l); if (this.groups.some(g => hypot(g.x - x, g.v - v) < 11)) { due = gone + 4; continue; } for (const s of random() < .5 ? [1, -1] : [-1, 1]) { const X = x + s * 2.5 * cos(a), V = v - s * 2.5 * sin(a); if ([0, 1, 2, 3].every(i => free(X + .6 * sin(i * PI / 2), V + .6 * cos(i * PI / 2)) !== null) && way.every(z => hypot(z[0] - X, z[1] - V) > 1.5)) { this.groups.push({x: X, v: V, y: free(X, V), n: 2 + floor(random() * 2), a: random() * 6, near: 99, quiet: 0}); due = gone + rnd(17, 26); break; } } } p = q; } }
  },
  /** Now that the game knows who else is about, they are too. */
  meet() {
    const all = this.use.people; if (this.groups.some(g => !g.who)) for (const g of this.groups) g.who = Array.from({length: g.n}, (_, i) => { const a = g.a + i * 2 * PI / g.n, p = {kind: 'person', id: `about${g.x | 0}${i}`, x: g.x + .48 * sin(a), v: g.v + .48 * cos(a), y: g.y, f: 0, h: a + PI, home: a + PI, gait: i, go: 0, shirt: colour(Photos.CLOTH[floor(random() * 12)])}; all.push(p); return p; });
  },
  scatter() { const all = this.use?.people; if (all && this.groups) for (const g of this.groups) for (const p of g.who || []) { const i = all.indexOf(p); if (i >= 0) all.splice(i, 1); } this.groups = null; },
  /** They turn after them; and once they're past, it begins: hardly a sound, and what one thinks one has heard. */
  gossip(dt, w) {
    this.next_ -= dt; for (const g of this.groups || []) {
      if (!g.who) continue; const d = (w.f ?? 0) === 0 ? hypot(g.x - w.x, g.v - w.v) : 99, was = g.near; g.near = d; g.quiet -= dt; for (const p of g.who) p.h = ang(p.h + ang((d < 6 ? atan2(w.x - p.x, w.v - p.v) : p.home) - p.h) * min(1, dt * 1.3)); if (d < 4.6) g.met = true;
      if (!g.met || d <= was || d > 7 || g.quiet > 0 || this.next_ > 0 || Voice.busy || Trap.line > 0 || Trap.lines.length) continue; g.met = false; g.quiet = 45; this.next_ = 7; const say = () => { const can = this.SAY.filter(q => !this.said.includes(q)), q = can[floor(random() * can.length)]; this.said = [...this.said, q].slice(-7); return q; }, a = say(), [p, q] = g.who; Choir.mutter(p.x, p.v, 0); Trap.sung(`“${a}”`, 2.3); if (random() < .6) { const b = say(); this.cues.push([this.t + 2.6, () => { if (Voice.busy) return; Choir.mutter(q.x, q.v, 0); Trap.sung(`“${b}”`, 2.2); }]); this.cues.sort((a, b) => a[0] - b[0]); }
    }
  },
  /** What the app says can be read too, for whoever has the sound off. */
  words() { let e = this.el('said'), l = this.el('sheet'); if (!e) { e = document.createElement('p'); e.id = 'said'; this.el('lines').after(e); } const s = this.el('lines').hidden && l.hidden && Voice.now?.s || ''; if (e.textContent !== s && s) e.textContent = s; if (e.hidden === !!s) e.hidden = !s; },
  /** The phone buzzes in their hand while they face the wrong way, the more the further off; silence means: this way. */
  feel(dt) {
    const k = App.phase === 'go' ? App.buzz : 0, n = this.pulse; this.pulse = k > .05 ? (n + dt / mix(.52, .24, k)) % 1 : 0; const on = k > .05 && this.pulse < .55; if (on && n > this.pulse || on && !n) navigator.vibrate?.(round(mix(60, 130, k))); this.hum(on ? mix(.35, 1, k) * (Voice.now ? .45 : 1) : 0);
  },
  hum(k) {
    const c = Voice.ctx; if (!this.buzz) { if (!k || !c) return; const g = this.buzz = c.createGain(), f = c.createBiquadFilter(); g.gain.value = 0; f.type = 'lowpass'; f.frequency.value = 520; for (const [n, l] of [[158, 1], [161, .6]]) { const o = c.createOscillator(), q = c.createGain(); o.type = 'sawtooth'; o.frequency.value = n; q.gain.value = l; o.connect(q).connect(f); o.start(); } f.connect(g).connect(c.destination); }
    const to = Voice.on ? .045 * k : 0; if (this.had !== to) { this.had = to; this.buzz.gain.setTargetAtTime(to, c.currentTime, .012); }
  },
  /** The cane has found a wall. */
  bump() { if (!this.on || this.t - this.tapped < .75) return; this.tapped = this.t; if (typeof Cane !== 'undefined') { Cane.onWallBump(Haunt.w); if (Cane.recentHit()) return; } if (!Voice.on || Voice.ctx?.state !== 'running') return; const {noise} = this.use; noise(.05, 1900, .20, 5).s.start(); noise(.11, 260, .16, 1).s.start(); },
};
