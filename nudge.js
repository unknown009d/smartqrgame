'use strict';
// Two small things that bring the phone back into their hand without anybody telling them to.
// A message that nobody opens: the phone buzzes in the hand, and after a while ink dances round it.
// The dark: whoever walks on without the phone's light gets a thought of their own, and two answers to it.
const Nudge = {
  msg: null, again: false, stash: false, wait: 0, n: 0, asking: null, ink: null,
  LATE: 12,
  /** What they think, the answer that takes the phone out, and the one that doesn't. */
  DARK: [
    ['I can’t see even my own hands.', 'My phone can see for me.', 'Dark is safer.'],
    ['Nobody can see me. But I also can’t see anybody.', 'What am I saving the battery for?', 'Not now.'],
  ],
  THANKS: 'Good. Stay with me.',

  // ---- Messages ----
  /** From Desk.ping (pc.js): [k] is the chat it came in. */
  message(who, text, k) { if (this.again || Desk.sees(k)) return; this.msg = {who, text, k, t: 0, buzzed: 1, shown: false}; this.buzz(); },
  unread(k) { const c = k === 'group' ? Desk.chat : Desk.chats?.[k]; return (c?.unread || 0) > 0; },
  /** Two short pulses, as a phone does on a table or in a pocket. */
  buzz() {
    if (Glass.dead || Haunt.frozen || Desk.on || Trap.hide) return;
    const p = document.getElementById('phone'); p.classList.remove('ringing'); void p.offsetWidth; p.classList.add('ringing'); clearTimeout(this.off_); this.off_ = setTimeout(() => p.classList.remove('ringing'), 900);
    const c = Voice.ctx; if (!c || !Voice.on || App.quietly || c.state !== 'running') return; if (Touch.on) navigator.vibrate?.([160, 90, 160]);
    for (const at of [0, .30]) { const t = c.currentTime + at, g = c.createGain(), f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 420; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.085, t + .015); g.gain.setValueAtTime(.085, t + .17); g.gain.linearRampToValueAtTime(0, t + .21); f.connect(g).connect(Voice.all); for (const [type, hz] of [['square', 148], ['sawtooth', 151]]) { const o = c.createOscillator(); o.type = type; o.frequency.value = hz; o.connect(f); o.start(t); o.stop(t + .23); } }
  },
  /** Two drawings of the same strokes, shown in turn: ink that won't keep still. */
  draw() {
    if (this.ink) return; const stroke = s => { let d = ''; const q = i => { const z = sin(i * 12.9898 + s * 78.233) * 43758.5453; return (z - floor(z) - .5) * 5; }, line = (x, y, u, v, i) => { d += `M${x + q(i)} ${y + q(i + 1)}Q${(x + u) / 2 + q(i + 2) * 1.6} ${(y + v) / 2 + q(i + 3) * 1.6} ${u + q(i + 4)} ${v + q(i + 5)}`; }; let i = 1; for (const m of [-1, 1]) for (const [y, l] of [[70, 26], [112, 38], [156, 26]]) { const x = 200 + m * 186; line(x, y, x + m * l, y - 10, i += 7); } for (const [x, l] of [[92, 22], [146, 32], [254, 32], [308, 22]]) line(x, 26, x + (x - 200) * .12, 26 - l, i += 7); return d; };
    const e = this.ink = document.createElement('div'); e.id = 'msg-ink'; e.setAttribute('aria-hidden', 'true'); e.innerHTML = `<svg viewBox="0 0 400 800" preserveAspectRatio="none">${[3, 8].map(s => `<g><path class="under" d="${stroke(s)}"/><path d="${stroke(s)}"/></g>`).join('')}</svg><div class="art-kbd-hint on"><kbd>H</kbd><span>New message</span></div>`; document.getElementById('phone').append(e);
  },
  waiting(dt, s) {
    const m = this.msg, b = document.body.classList; let on = false;
    if (m) {
      if (!this.unread(m.k) || Glass.dead) this.msg = null;
      else if (s.raised && !s.item) { /* open at last: what it was is there once more, to be tapped */ if (!m.shown && !Desk.app) { m.shown = true; this.again = true; Desk.ping(m.who, m.text, m.k, true, false); this.again = false; } m.t = min(m.t, this.LATE - 4); }
      else if (s.free) { m.t += dt; if (m.buzzed < 3 && m.t > this.LATE * m.buzzed ** 1.4) { m.buzzed++; m.shown = false; this.buzz(); } on = m.t > this.LATE && s.hand && !Haunt.her; if (!Trap.on && m.t > this.LATE + 25) this.msg = null; }
    }
    if (on) this.draw(); if (b.contains('msg-waiting') !== on) b.toggle('msg-waiting', on);
  },

  // ---- The dark ----
  /** The phone is in their hand again, and its light on. */
  bring() { this.stash = false; if (!Bag.held && !document.body.matches('.away, .holstered')) { Trap.lamp = true; Night.click(); return; } Bag.equipPhone(); Trap.lamp = true; Night.click(); },
  hush() { if (this.asking) { this.asking = null; if (Wheel.on && !Folk.with) Wheel.close(); if (Wheel.e) Wheel.e.style.opacity = ''; } },
  dark(dt, w, s) {
    if (!Trap.on || Glass.dead || Haunt.frozen) { this.hush(); this.stash = false; this.wait = 0; if (!Trap.on) this.n = 0; return; }
    // One hand: with something else in it the light goes into the pocket together with the phone
    if (!s.handy && Trap.lamp) { Trap.lamp = false; this.stash = true; } else if (s.handy && this.stash) { this.stash = false; if (!Trap.hide) Trap.lamp = true; }
    const quiet = s.free && !Trap.lamp && !Haunt.her && !Haunt.chase && !Trap.hide && !Trap.deskSit && !Trap.book && !Wash.on && !Dawn.on && !Den.locked && !Folk.with && !s.raised;
    if (this.asking) { const a = this.asking; if (!Wheel.on || !quiet) this.hush(); else if ((a.t -= dt) <= 0) this.hush(); else Wheel.e.style.opacity = min(1, a.t / 1.5).toFixed(2); return; }
    if (Trap.lamp) { this.wait = 0; return; }
    const q = this.DARK[this.n]; if (!q || !quiet || Wheel.on) return;
    if (this.stash || w.go > .2) this.wait += dt; if (this.wait < (this.n ? 20 : this.stash ? 5 : 12) || Trap.line > 0 || Trap.lines.length) return;
    this.wait = 0; this.n++; Trap.say(q[0]); this.asking = {t: 9};
    Wheel.open([{s: q[1], do: () => { this.hush(); this.bring(); Trap.say(.5, this.THANKS); }}, {s: q[2], do: () => this.hush()}]);
  },
  /** [s]: {free, handy: the phone is what they hold, hand: one can see it, raised, item}. */
  tick(dt, w, s) { this.waiting(dt, s); this.dark(dt, w, s); },
};
