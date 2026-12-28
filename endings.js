'use strict';
// Shared cinematic endings engine (Phase 2 & 3 — see ENDINGS_SLENDER_PLAN.md).
// Handles top/bottom letterbox bars, subtitle + muffled Murmur playback (never synthetic speech),
// camera overrides, WebAudio SFX (obeying silent mode Q and reduced motion Haunt.calm),
// end cards, and persistent discovery tracking in localStorage.
const Endings = {
  on: false, id: '', t: 0, s: null, camFn: null, lift: undefined, actors: [], use: null, ended: false, hauntLit: false, freeWalk: false, mysticKnown: false, retryRun: false, sleep: null, warnBlink: 0,
  GUARD: {hair: 'short', skin: '#94603a', c: '#55708f', wear: 'shirt', legs: '#1f2a3a', tall: .6, beard: true},
  DIPU: {hair: 'short', skin: '#9c6238', c: '#d8a62c', wear: 'shirt', legs: '#23304a', tall: .8},
  PINTU: {hair: 'short', skin: '#b87a4c', c: '#4b5f86', wear: 'shirt', beard: true, legs: '#3a3a3e', tall: .6},
  YOU: {hair: 'yours', skin: '#b87a4c', c: '#2f4a72', wear: 'shirt', legs: '#34405a'},
  MYSTIC: {hair: 'bald', skin: '#9a6842', c: '#5a1e1c', c2: '#3e1414', wear: 'kurta', legs: '#2b1212', tall: .82},
  CULT: [
    {hair: 'short', skin: '#8d5b37', c: '#22242c', wear: 'kurta', legs: '#191b22', tall: .68},
    {hair: 'bun', she: true, skin: '#a8724b', c: '#2b2024', c2: '#1b1416', wear: 'saree', tall: .48},
    {hair: 'bald', skin: '#9c643c', c: '#1f2229', wear: 'kurta', legs: '#16181e', tall: .72},
    {hair: 'scarf', she: true, skin: '#b8825a', c: '#292128', c2: '#191518', wear: 'kurta', tall: .52},
  ],
  CROWD_LINES: [
    {name: 'Figure', text: ''},
    {name: 'Figure', text: ''},
    {name: 'Bystander', text: 'Just stand here and pray. Or leave.'},
    {name: 'Watcher', text: 'Every year the chair has to be filled. How else do you think this institute keeps running?'},
    {name: 'Watcher', text: 'It’s your fault, honestly. Why didn’t you let her catch you? You hid… so he walked in instead.'},
  ],

  init(use) { this.use = use; },
  el(id) { return document.getElementById(id); },
  cinema(on) { document.body.classList.toggle('cinema', !!on); },

  isPintuTaken() {
    try { return localStorage.getItem('pintu_taken') === '1'; } catch { return false; }
  },
  setPintuTaken(on) {
    try {
      if (on) localStorage.setItem('pintu_taken', '1');
      else { localStorage.removeItem('pintu_taken'); localStorage.removeItem('pintu_regret_seen'); }
    } catch {}
    if (!on) this.mysticKnown = false;
    if (typeof Photos !== 'undefined') { Photos.tex?.clear?.(); Photos.shots?.clear?.(); }
    if (typeof Folk !== 'undefined') Folk.due = true;
  },
  isRegretReady() {
    if (!this.isPintuTaken()) return false;
    try { return localStorage.getItem('pintu_regret_seen') === '1'; } catch { return false; }
  },
  markRegretSeen() {
    if (!this.isPintuTaken()) return;
    try { localStorage.setItem('pintu_regret_seen', '1'); } catch {}
  },

  record(id) {
    try {
      const list = JSON.parse(localStorage.getItem('sim_endings') || '[]');
      if (!list.includes(id)) { list.push(id); localStorage.setItem('sim_endings', JSON.stringify(list)); }
    } catch {}
  },

  /** Subtitles only; NPC dialogue adds muffled Murmur (never synthetic Voice.say). */
  line(who, text, long = 2.8, w = null) {
    const e = this.el('lines'); if (!e) return;
    if (!text) { e.hidden = true; e.textContent = ''; Murmur?.stop?.(); return; }
    delete e.dataset.sung;
    e.replaceChildren();
    if (who) {
      const b = document.createElement('b');
      b.textContent = who;
      e.append(b, text);
      if (Voice.on && !App.quietly && typeof Murmur !== 'undefined' && Murmur.say) {
        Murmur.near?.();
        Murmur.say(who, text, long, w);
      }
    } else {
      e.textContent = text;
    }
    e.hidden = false;
  },

  /** Soft WebAudio SFX obeying silent mode Q. */
  sound(kind, w) {
    if (kind === 'cry') { if (Voice.on && !App.quietly) Night?.callOut?.(w, Trap.house ? [0, 4] : [w.x, w.v + 40]); return; }
    const c = Voice?.ctx; if (!c || !Voice.on || App.quietly || c.state !== 'running') return;
    const now = c.currentTime;
    if (kind === 'key') {
      const count = 6;
      for (let i = 0; i < count; i++) {
        const at = now + i * .078 + random() * .035;
        const len = .024;
        const n = max(1, (c.sampleRate * len) | 0);
        const buf = c.createBuffer(1, n, c.sampleRate);
        const d = buf.getChannelData(0);
        for (let j = 0; j < n; j++) d[j] = (random() * 2 - 1) * (1 - j / n) ** 3;
        const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
        src.buffer = buf; f.type = 'bandpass'; f.frequency.value = 1850 + random() * 1350; f.Q.value = 2.4;
        g.gain.value = .034; src.connect(f).connect(g).connect(c.destination); src.start(at);
      }
    } else if (kind === 'tap') {
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(620, now); o.frequency.exponentialRampToValueAtTime(880, now + .06);
      g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(.04, now + .008); g.gain.exponentialRampToValueAtTime(.0005, now + .09);
      o.connect(g).connect(c.destination); o.start(now); o.stop(now + .1);
    } else if (kind === 'done') {
      [[520, 0, .14], [780, .12, .24]].forEach(([freq, dt, dur]) => {
        const o = c.createOscillator(), g = c.createGain();
        o.type = 'sine'; o.frequency.value = freq;
        g.gain.setValueAtTime(0, now + dt); g.gain.linearRampToValueAtTime(.042, now + dt + .01); g.gain.exponentialRampToValueAtTime(.0005, now + dt + dur);
        o.connect(g).connect(c.destination); o.start(now + dt); o.stop(now + dt + dur + .02);
      });
    } else if (kind === 'vibe') {
      [0, .24].forEach(dt => {
        const o = c.createOscillator(), g = c.createGain();
        o.type = 'triangle'; o.frequency.value = 140;
        g.gain.setValueAtTime(0, now + dt); g.gain.linearRampToValueAtTime(.06, now + dt + .015); g.gain.linearRampToValueAtTime(.05, now + dt + .12); g.gain.exponentialRampToValueAtTime(.0005, now + dt + .15);
        o.connect(g).connect(c.destination); o.start(now + dt); o.stop(now + dt + .16);
      });
    } else if (kind === 'sigh') {
      const len = 1.15, n = max(1, (c.sampleRate * len) | 0);
      const buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
      for (let j = 0; j < n; j++) { const u = j / n; d[j] = (random() * 2 - 1) * sin(u * PI) * (1 - u * .45); }
      const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
      src.buffer = buf; f.type = 'bandpass'; f.frequency.setValueAtTime(620, now); f.frequency.exponentialRampToValueAtTime(340, now + len); f.Q.value = 1.1;
      g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(.036, now + .22); g.gain.exponentialRampToValueAtTime(.0005, now + len);
      src.connect(f).connect(g).connect(c.destination); src.start(now);
    } else if (kind === 'steps') {
      for (let i = 0; i < 10; i++) {
        const at = now + i * .21 + random() * .07;
        const len = .07, n = max(1, (c.sampleRate * len) | 0);
        const buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
        for (let j = 0; j < n; j++) d[j] = (random() * 2 - 1) * (1 - j / n) ** 3;
        const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
        src.buffer = buf; f.type = 'bandpass'; f.frequency.value = 260 + random() * 220; f.Q.value = 1.0;
        g.gain.value = .032 + .022 * (i / 10);
        src.connect(f).connect(g).connect(c.destination); src.start(at);
      }
    }
  },

  lids(open) {
    const e = this.el('lids'); if (!e) return;
    if (open >= .995) { e.hidden = true; e.style.setProperty('--open', '1'); return; }
    if (Haunt.calm) { e.hidden = true; return; }
    e.hidden = false;
    e.style.setProperty('--open', cl(open, 0, 1).toFixed(3));
  },

  /** 5D: subtle early heavy-lid dip at ~70% stillness threshold. */
  blinkWarn() {
    if (this.on || this.sleep || Haunt.calm) return;
    this.warnBlink = 1.6;
  },

  /** Cancel Stage 1 interruptible nod-off cleanly. */
  cancelSleep() {
    if (!this.sleep || this.sleep.stage !== 'drowsy') return;
    this.sleep = null;
    this.lids(1);
    Den.ride = null;
    this.line('', '');
  },

  /** Advance 5D warning blink and Stage 1 interruptible drowsy nod-off. */
  tickSleep(dt, w) {
    if (this.warnBlink > 0 && !this.sleep && !this.on) {
      this.warnBlink = max(0, this.warnBlink - dt);
      const u = 1 - this.warnBlink / 1.6;
      const open = u < .45 ? 1 - .78 * sm(u / .45) : .22 + .78 * sm((u - .45) / .55);
      this.lids(this.warnBlink > 0 ? open : 1);
    }
    const sl = this.sleep;
    if (!sl || sl.stage !== 'drowsy') return;
    const movedH = abs(ang(w.h - sl.h0)) > .22;
    const leftSpot = sl.from === 'hide' ? !Trap.hide : !Trap.deskSit;
    const toggled = Trap.lamp !== sl.lamp0;
    if (w.go > .08 || movedH || leftSpot || toggled || Haunt.frozen) {
      this.cancelSleep();
      return;
    }
    sl.t += dt;
    const k = sm(sl.t / 3.5);
    if (Haunt.calm) Den.dark(k * .75);
    else {
      this.lids(mix(1, .05, k));
      Den.ride = {y: (sl.from === 'hide' && Trap.hide ? Trap.hide.y : 1.28) - .06 * k, pitch: .22 * k, roll: 0, fov: mix(64, 58, k)};
    }
    if (sl.t >= 3.5) this.commitSleep(w);
  },

  /** Stage 1 (interruptible nod-off) -> Stage 2 blackout loading curtain -> 04:00 AM wake. */
  sleepTo(targetId, w, {from = 'hide'} = {}) {
    if (this.on || this.sleep) return;
    this.warnBlink = 0;
    this.sleep = {
      targetId, from, stage: 'drowsy', t: 0, h0: w.h, lamp0: Trap.lamp,
      keepHide: from === 'hide' && !!Trap.hide,
      cues: new Set(), passers: [],
    };
    this.line('', from === 'desk' ? 'Eyes are burning… just rest a second…' : 'Just… five minutes. Stay quiet…');
  },

  /** Stage 2 committed blackout loading curtain: clear haunt, flip clock to 04:00 AM, pre-spawn actors. */
  commitSleep(w) {
    const sl = this.sleep; if (!sl) return;
    sl.stage = 'curtain'; sl.t = 0;
    this.prepScene(w, {hauntLit: false, freeWalk: false, keepHide: sl.keepHide});
    this.id = 'sleep';
    Den.dark(1);
    this.lids(0);
    // Keep canonical 04:00 AM wake time — never skip to 09:00 AM
    Trap.clock = 240; Sky.pick = 'story'; Sky.since = Sky.keptAt = -1e9;
    Haunt.k = 0; Haunt.on = false;
    if (Own.place) Own.place.empty = true;
    // 5B: Pre-spawn 2-3 hurried passers just outside hiding spot door/stall gap
    if (sl.keepHide && Trap.hide?.out) {
      const [ox, ov] = Trap.hide.out, h = Trap.hide.h, rightX = cos(h), rightV = -sin(h);
      const gy = Own.place.ground(ox, ov, w.y + .2);
      sl.passers = [0, 1, 2].map(i => ({
        id: 'passer' + i, look: this.CULT[i % this.CULT.length],
        x: ox - rightX * (1.5 + i * .95), v: ov - rightV * (1.5 + i * .95), y: gy,
        dx: rightX * (1.35 + i * .15), dv: rightV * (1.35 + i * .15),
        h: atan2(rightX, rightV), go: 1, gait: i * .4, show: true, life: 4.8 + i * .9,
      }));
      this.actors = [...sl.passers];
    }
  },

  prepScene(w, {hauntLit = false, freeWalk = false, keepHide = false} = {}) {
    if (typeof Wheel !== 'undefined') Wheel.close?.();
    if (typeof Bag !== 'undefined') Bag.close?.();
    if (typeof Inspect !== 'undefined') Inspect.end?.();
    if (typeof Desk !== 'undefined' && Desk.app) Desk.leave?.();
    if (typeof Desk !== 'undefined' && Desk.on) Desk.close?.();
    Object.assign(Haunt, {chase: false, her: null, ambush: null, safe: 1, grace: 9999, fear: 0, trail: []});
    Shades.clear(); Kid.clear(); Still.clear(); Stare.clear(); Stray.stop(); Wash.stop?.();
    Night.drone(0); App.stop?.(); App.caption = ''; Voice.stop?.(); Murmur?.stop?.();
    Trap.lines = []; Trap.line = 0; Trap.deskSit = false;
    if (Trap.hide && !keepHide) Trap.come(true);
    this.el('morning').hidden = true;
    this.el('home-ui').hidden = true;
    if (!freeWalk) this.use?.free?.();
    this.on = true; this.ended = false; this.hauntLit = hauntLit; this.freeWalk = freeWalk; this.t = 0;
    this.camFn = null; this.lift = undefined; this.actors = [];
    Haunt.frozen = freeWalk ? 0 : 1;
    Den.ride = null;
    this.cinema(!freeWalk);
    this.line('', '');
  },

  showCard(title, sub, btns) {
    this.ended = true;
    this.line('', '');
    Den.dark(1);
    const ui = this.el('home-ui'); if (!ui) return;
    const mk = (tag, cls, txt) => { const n = document.createElement(tag); if (cls) n.className = cls; if (txt !== undefined) n.textContent = txt; return n; };
    const card = mk('div', 'home-end');
    card.append(mk('b', '', `Ending: ${title}`), mk('span', '', sub));
    const row = mk('div', 'home-btns');
    btns.forEach((b, i) => {
      const btn = mk('button', i === 0 ? 'yes' : 'no', b.label);
      btn.onclick = () => b.fn();
      row.append(btn);
    });
    card.append(row);
    ui.replaceChildren(card);
    ui.hidden = false;
    row.firstElementChild?.focus?.({preventScroll: true});
  },

  toMorning() {
    this.stop();
    Trap.stop(); Trap.over = true;
    Haunt.on = false; Haunt.k = 0; Haunt.reset();
    if (Own.place) Own.place.empty = false;
    Sky.choose('06:45', true, false);
    this.use?.hours?.();
    this.use?.startAgain?.();
    this.use?.back?.();
  },

  toAftermathMorning() {
    this.stop();
    Trap.stop(); Trap.over = true;
    Haunt.on = false; Haunt.k = 0; Haunt.reset();
    if (Own.place) Own.place.empty = false;
    Sky.choose('09:30', true, false);
    if (typeof Folk !== 'undefined') Folk.due = true;
    this.use?.hours?.();
    this.use?.startAgain?.();
    this.use?.back?.();
  },

  toBlindMorning() {
    this.stop();
    this.setPintuTaken(false);
    this.record('willing');
    if (typeof Blind !== 'undefined') Blind.show?.(0);
    Trap.stop(); Trap.over = true;
    Haunt.on = false; Haunt.k = 0; Haunt.reset();
    if (Own.place) Own.place.empty = false;
    Sky.choose('06:45', true, false);
    if (typeof Folk !== 'undefined') Folk.due = true;
    this.use?.hours?.();
    this.use?.startAgain?.();
    if (typeof Led !== 'undefined') {
      Led.begin();
      Led.cues.push([3.8, () => {
        if (typeof Folk !== 'undefined' && Folk.here) {
          Folk.say(['Pintu', 'Morning, bro! Made it out okay—you look like you saw a ghost.']);
        }
      }]);
      Led.cues.sort((a, b) => a[0] - b[0]);
    }
    this.use?.back?.();
  },

  toMidnight() {
    const w = Haunt.w;
    this.stop();
    Trap.stop(); Trap.over = false;
    if (w && typeof Hostel !== 'undefined' && Hostel.go) Hostel.go(w, [2.2, -64.4, 4]);
    Sky.choose('midnight', true, false);
    Haunt.k = 1; Haunt.on = true; Haunt.reset();
    Trap.clock = Haunt.START; // 02:50 AM (170)
    if (Own.place) { Own.place.gone = true; Own.place.empty = true; }
    if (w) Trap.tick(0, w, true);
    this.use?.hours?.();
    this.use?.back?.();
  },

  stop() {
    if (!this.on) return;
    this.on = false; this.id = ''; this.s = null; this.camFn = null; this.lift = undefined;
    this.actors = []; this.ended = false; this.hauntLit = false; this.freeWalk = false; this.t = 0;
    this.sleep = null; this.warnBlink = 0; this.lids(1);
    this.cinema(false);
    const ui = this.el('home-ui'); if (ui) { ui.hidden = true; ui.replaceChildren(); }
    this.line('', '');
    Den.ride = null; Den.dark(0);
    if (typeof Blind !== 'undefined') Blind.show?.(0);
    Haunt.frozen = 0;
  },

  key(e) {
    if (!this.on || (this.freeWalk && !this.ended)) return;
    if (this.ended && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      this.el('home-ui')?.querySelector('button')?.click();
    } else if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'ArrowDown' || e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'Tab') {
      e.preventDefault();
    }
  },

  /** Decide which 04:00 AM survival ending triggers. */
  atFour(w) {
    if (Trap.deskSit || (Trap.deskTime > 90 && typeof Lore !== 'undefined' && hypot(w.x - Lore.mine[0], w.v - Lore.mine[1]) < 3.2)) {
      this.start('calm', w);
      return;
    }
    if (Trap.lateTotalTime > 30 && Trap.lateHideTime / max(1, Trap.lateTotalTime) >= .55) {
      this.start('pintu', w);
      return;
    }
    this.start('shift', w);
  },

  /** Prompt shown during free-walk endings (Ending 4 crowd confrontation, Ending 4B self-sacrifice). */
  offer(w) {
    if (!this.on || !this.freeWalk || this.ended || !w) return null;
    if (this.id === 'pintu' && Trap.hide) return {fixed: true, text: 'Come out', do: () => Trap.come()};
    if (w.f !== 0) return null;
    if (this.id === 'pintu' && this.s?.stage === 'gather') {
      let best = null, bestD = 3.2;
      for (const a of this.actors) {
        if (!a.show) continue;
        if (a.id === 'pintu') {
          const d = hypot(a.x - w.x, a.v - w.v);
          if (d < 3.5 && d < bestD + .4) {
            bestD = d;
            best = {p: [a.x, a.y + 1.25, a.v], text: 'Step up to Pintu', do: () => this.beginHandover(w)};
          }
          continue;
        }
        if (a.askLine === undefined || this.s.asked.has(a.id)) continue;
        const d = hypot(a.x - w.x, a.v - w.v);
        if (d < bestD && abs(ang(atan2(a.x - w.x, a.v - w.v) - w.h)) < 1.15) {
          bestD = d;
          best = {
            p: [a.x, a.y + 1.35, a.v],
            text: 'Ask',
            do: () => {
              this.s.asked.add(a.id);
              const q = this.CROWD_LINES[a.askLine];
              if (!q.text) this.line(q.name, '…', 1.8, w);
              else this.line(q.name, q.text, 3.8, w);
              this.s.lineClearAt = this.t + (q.text ? 4.2 : 2.1);
            },
          };
        }
      }
      return best;
    }
    if (this.id === 'willing' && this.s?.stage === 'walk') {
      const {px, pv, py} = this.s;
      const d = hypot(px - w.x, pv - w.v);
      if (d < 3.6) return {p: [px, py + 1.3, pv], text: 'Take your place', do: () => this.beginAccept(w)};
    }
    return null;
  },

  goalText() {
    if (!this.on || !this.freeWalk || this.ended) return '';
    if (this.id === 'pintu') return this.s?.stage === 'call' ? 'Follow the voices · Library platform' : 'Library platform · Step up to Pintu';
    if (this.id === 'willing') return 'Follow the candles · Library platform';
    return '';
  },

  beginHandover(w) {
    if (!this.s || this.s.stage === 'handover') return;
    this.s.stage = 'handover';
    this.s.handT = 0;
    this.s.candlesOn = false;
    this.freeWalk = false;
    Haunt.frozen = 1;
    this.use?.free?.();
    this.cinema(true);
    this.line('', '');
    const {px, pv, py} = this.s;
    const pintu = this.actors.find(a => a.id === 'pintu');
    for (const a of this.actors) if (a.id !== 'pintu') a.show = false;
    if (pintu) {
      pintu.tied = false; pintu.shut = false; pintu.dark = true; pintu.sit = true;
      pintu.x = px; pintu.v = pv - .36; pintu.y = py - .22; pintu.h = PI + .45;
      pintu.hasCanePhone = true;
    }
    const camX = px + sin(PI + .45) * 2.25, camV = pv - .36 + cos(PI + .45) * 2.25;
    this.camFn = aspect => {
      const dx = px - camX, dv = (pv - .36) - camV;
      return Renderer.camera(camX, py + 1.15, camV, atan2(dx, dv), -.14, 50 * RAD, aspect, 0, 0, .06, 420);
    };
  },

  beginAccept(w) {
    if (!this.s || this.s.stage === 'accept') return;
    this.s.stage = 'accept';
    this.s.acceptT = 0;
    this.freeWalk = false;
    Haunt.frozen = 1;
    this.use?.free?.();
    this.cinema(true);
    this.line('', '');
    const {px, pv, py} = this.s;
    const ex = px + sin(PI + .45) * 2.6, ev = pv + cos(PI + .45) * 2.6;
    this.camFn = aspect => {
      const dx = px - ex, dv = pv - ev;
      return Renderer.camera(ex, py + 1.48, ev, atan2(dx, dv), -.04, 52 * RAD, aspect, 0, 0, .06, 420);
    };
  },

  /** Start a named ending sequence: 'lastday' | 'shift' | 'calm' | 'loop' | 'pintu' | 'willing' | 'retry'. */
  start(id, w) {
    if (this.on) return;
    this.id = id;
    if (id === 'lastday') {
      this.prepScene(w, {hauntLit: true});
      const E = .15, gx = Trap.past({x: w.x + E, v: w.v, f: 0}) - Trap.past({x: w.x - E, v: w.v, f: 0});
      const gv = Trap.past({x: w.x, v: w.v + E, f: 0}) - Trap.past({x: w.x, v: w.v - E, f: 0});
      const away = atan2(-gx, -gv);
      const h = [0, .22, -.22, .45, -.45, .75, -.75].map(a => [min(12, room(w.x, w.v, away + a, 12)) - 2.2 * abs(a), away + a]).sort((a, b) => b[0] - a[0])[0][1];
      w.h = h;
      const savedPintu = this.retryRun || this.isPintuTaken();
      this.s = {h, gait: 0, cues: new Set(), said: '', savedPintu};
      return;
    }
    if (id === 'shift') {
      this.prepScene(w, {hauntLit: false});
      Trap.clock = 240; Sky.pick = 'story'; Sky.since = Sky.keptAt = -1e9;
      Haunt.k = 0; Haunt.on = false;
      if (Own.place) Own.place.empty = true;
      const py = Own.place.ground(6.2, -14.2, .5), y2 = Own.ys[2] || 7;
      w.x = 6.2; w.v = -14.2; w.y = py; w.f = 0; w.h = PI + .12;
      this.actors = [
        {id: 'guard', look: this.GUARD, x: 4.8, y: Own.place.ground(4.8, -21.0, .5), v: -21.0, h: .12, go: 1, gait: 0, stick: true, show: true},
        {id: 'youBody', look: this.YOU, x: 6.2, y: py, v: -14.2, h: PI + .12, go: 0, gait: 0, show: false},
        {id: 'mystic', look: this.MYSTIC, x: 11.3, y: y2, v: .72, h: PI, go: 0, gait: 0, show: true},
        ...this.CULT.map((look, i) => ({id: 'cult' + i, look, x: 9.7 + i * 1.02, y: y2, v: 2.65 + (i % 2) * .45, h: PI, go: 0, gait: 0, show: true})),
      ];
      this.s = {py, y2, cues: new Set(), said: '', glow: true};
      this.lift = 0;
      this.camFn = aspect => this.shiftCam(aspect);
      return;
    }
    if (id === 'calm') {
      this.prepScene(w, {hauntLit: false});
      Trap.clock = 240; Sky.pick = 'story'; Sky.since = Sky.keptAt = -1e9;
      Haunt.k = 0; Haunt.on = false;
      if (Own.place) Own.place.empty = true;
      const [mx, mv] = typeof Lore !== 'undefined' ? Lore.mine : [-8.08, 3.18];
      const py = Own.place.ground(mx + .75, mv, .6);
      w.x = mx + .75; w.v = mv; w.y = py; w.f = 0; w.h = -PI / 2;
      this.actors = [
        {id: 'guard', look: this.GUARD, x: -5.55, y: py, v: mv + .15, h: -PI / 2, go: 1, gait: 0, stick: true, show: false},
      ];
      this.s = {py, mv, switched: false, cues: new Set(), said: ''};
      return;
    }
    if (id === 'loop') {
      this.prepScene(w, {hauntLit: true});
      const E = .15, gx = Trap.past({x: w.x + E, v: w.v, f: 0}) - Trap.past({x: w.x - E, v: w.v, f: 0});
      const gv = Trap.past({x: w.x, v: w.v + E, f: 0}) - Trap.past({x: w.x, v: w.v - E, f: 0});
      const h = atan2(-gx, -gv);
      w.h = h;
      this.s = {h, gait: 0, resetDone: false, cues: new Set(), said: ''};
      return;
    }
    if (id === 'pintu') {
      this.prepScene(w, {hauntLit: false, freeWalk: true, keepHide: !!this.s?.keepHide});
      Trap.clock = 240; Sky.pick = 'story'; Sky.since = Sky.keptAt = -1e9;
      Haunt.k = 0; Haunt.on = false;
      if (Own.place) Own.place.empty = true;
      const plat = (typeof Offering !== 'undefined' && Offering.place()) || {x: 8.4, v: 13.8, y: 0, top: .25};
      const px = plat.x + .02, pv = plat.v - .06, py = plat.top, fH = PI + .45;
      const arc = [[-2.05, -1.65], [-1.05, -2.15], [.1, -2.35], [1.25, -2.05], [2.1, -1.4]];
      const candles = Array.from({length: 8}, (_, i) => {
        const a = i / 8 * PI * 2;
        return [px + sin(a) * 1.45, plat.y, pv + cos(a) * 1.45, i];
      });
      const prevPassers = this.s?.passers || [];
      this.actors = [
        {id: 'pintu', look: this.PINTU, x: px, y: py, v: pv, h: fH, go: 0, gait: 0, tied: true, shut: true, show: true},
        {id: 'lead', look: Photos.LEAD, x: px - .72, y: py, v: pv + .38, h: fH, go: 0, gait: 0, show: true},
        ...arc.map(([ox, ov], i) => {
          const cx = px + ox, cv = pv + ov;
          const cy = Own.place.ground(cx, cv, plat.y + .2);
          return {id: 'crowd' + i, look: this.CULT[i % this.CULT.length], x: cx, y: cy, v: cv, h: atan2(px - cx, pv - cv), go: 0, gait: 0, askLine: i, show: true};
        }),
        ...prevPassers,
      ];
      this.s = {stage: 'call', px, pv, py, baseY: plat.y, pole: true, candles, candlesOn: true, gatherT: 0, handT: 0, asked: new Set(), cues: new Set(), lineClearAt: 0, wokeFromSleep: !!this.s?.wokeFromSleep, passers: prevPassers};
      return;
    }
    if (id === 'willing') {
      this.prepScene(w, {hauntLit: false, freeWalk: true});
      Trap.clock = 225; Sky.choose('midnight', true, false);
      Haunt.k = 0; Haunt.on = false;
      if (Own.place) Own.place.empty = true;
      const plat = (typeof Offering !== 'undefined' && Offering.place()) || {x: 8.4, v: 13.8, y: 0, top: .25};
      const px = plat.x + .02, pv = plat.v - .06, py = plat.top;
      if (w) {
        w.x = -.4; w.v = -12.5; w.f = 0; w.h = 0; w.y = Own.place.ground(w.x, w.v, .5);
      }
      const linePts = [[-1.6, -5.5], [1.6, -5.5], [-1.5, .5], [1.6, .5], [-.9, 6.2], [2.4, 6.2], [3.5, 11.2], [6.2, 11.2]];
      const candles = [];
      for (let i = 0; i < 10; i++) {
        const k = i / 9;
        const cx = mix(-.2, px - .4, k), cv = mix(-9.5, pv - 1.3, k);
        candles.push([cx, Own.place.ground(cx, cv, .2), cv, i]);
      }
      for (let i = 0; i < 8; i++) {
        const a = i / 8 * PI * 2;
        candles.push([px + sin(a) * 1.45, plat.y, pv + cos(a) * 1.45, 10 + i]);
      }
      this.actors = [
        {id: 'safePintu', look: this.PINTU, x: -2.8, y: Own.place.ground(-2.8, -11.5, .5), v: -11.5, h: PI, go: 1, gait: 0, show: true},
        {id: 'lead', look: Photos.LEAD, x: px - .72, y: py, v: pv + .38, h: PI + .45, go: 0, gait: 0, show: true},
        ...linePts.map(([lx, lv], i) => ({
          id: 'wcult' + i, look: this.CULT[i % this.CULT.length],
          x: lx, y: Own.place.ground(lx, lv, .3), v: lv,
          h: atan2(px - lx, pv - lv), go: 0, gait: 0, show: true,
        })),
      ];
      this.s = {stage: 'walk', px, pv, py, baseY: plat.y, pole: true, candles, candlesOn: true, acceptT: 0, cues: new Set()};
      return;
    }
    if (id === 'retry') {
      this.prepScene(w, {hauntLit: false});
      Den.dark(1);
      this.s = {cues: new Set()};
    }
  },

  shiftCam(aspect) {
    const t = this.t, {py, y2} = this.s;
    const youA = this.actors.find(a => a.id === 'youBody');
    if (youA) youA.show = t > 12.2;
    if (t < 12.4) {
      return Renderer.camera(6.2, py + 1.58, -14.2, PI + .14, .05, 58 * RAD, aspect, 0, 0, .06, 420);
    }
    const k = Haunt.calm ? 1 : sm((t - 12.4) / 5.0);
    const ex = mix(5.2, 11.3, k), ey = mix(py + 2.1, y2 + 1.72, k), ev = mix(-18.0, -5.2, k);
    const tx = 11.3, ty = y2 + 1.48, tv = .72;
    const dx = tx - ex, dy = ty - ey, dv = tv - ev;
    const yaw = atan2(dx, dv), pitch = -atan2(dy, hypot(dx, dv));
    return Renderer.camera(ex, ey, ev, yaw, pitch, mix(54, 40, k) * RAD, aspect, 0, 0, .06, 420);
  },

  once(key, fn) { if (this.s.cues.has(key)) return; this.s.cues.add(key); fn(); },

  tick(dt, w) {
    if (!this.on || this.ended) return;
    const t = this.t += dt, s = this.s, calm = Haunt.calm;
    if (this.id === 'lastday') {
      const walking = t < 15.0;
      if (walking) {
        const pace = 1.25 * (t < 1.0 ? sm(t) : 1), q = pace * dt;
        const nx = w.x + sin(s.h) * q, nv = w.v + cos(s.h) * q;
        if (room(w.x, w.v, s.h, .9) > .55) { w.x = nx; w.v = nv; w.y = Own.place.ground(nx, nv, w.y + .2); }
        s.gait += q;
        Den.ride = {y: 1.60 + (calm ? 0 : .018 * abs(cos(s.gait * PI / .72))), pitch: .02, roll: calm ? 0 : .4 * sin(s.gait * PI / .72), fov: 64};
      }
      if (t >= 3.2 && t <= 4.8 && Trap.gate) Own.place.swing.set(Trap.gate.o.id, 1 - sm((t - 3.2) / 1.5));
      if (t >= 3.2) this.once('creak', () => Night?.creak?.(Trap.gate.x, Trap.gate.v, 1.1));
      if (t >= 4.7) this.once('shut', () => { Trap.link?.(1.1, w); Night?.thud?.(Trap.gate.x, Trap.gate.v); });
      if (t >= 5.6) this.once('cry', () => this.sound('cry', w));
      if (t >= 7.0 && t < 10.8) this.once('l1', () => this.line('', 'I didn’t hear that. Let’s just head back home.'));
      else if (t >= 10.8 && t < 15.2) this.once('l1c', () => this.line('', ''));
      Den.dark(t < 11.4 ? 0 : sm((t - 11.4) / 3.4));
      if (t >= 15.4 && t < 20.2) this.once('l2', () => this.line('', 'What a crazy night… damn that. Thank god it’s my last day. I’m over working with this app.'));
      const d = s.savedPintu ? 3.2 : 0;
      if (s.savedPintu && t >= 20.4) this.once('pback', () => { this.sound('tap'); this.line('', 'Pintu texted back: ‘Reached home bro, see you tomorrow.’'); });
      if (t >= 20.6 + d && t < 23.4 + d) this.once('l3', () => { this.sound('key'); this.line('', 'Subject: Resignation — Effective Immediately.'); });
      if (t >= 23.6 + d && t < 26.4 + d) this.once('l4', () => { this.sound('key'); this.line('', 'Thank you for the opportunity. Today will be my last working day.'); });
      if (t >= 26.6 + d && t < 28.2 + d) this.once('l5', () => { this.sound('tap'); this.line('', 'Mail sent.'); });
      if (t >= 28.5 + d && t < 30.1 + d) this.once('l6', () => { this.sound('tap'); this.line('', 'Uninstall SmartQrNav?'); });
      if (t >= 30.3 + d && t < 31.8 + d) this.once('l7', () => { this.sound('tap'); this.line('', 'Uninstalling…'); });
      if (t >= 32.0 + d && t < 33.8 + d) this.once('l8', () => { this.sound('done'); this.line('', 'SmartQrNav uninstalled.'); });
      if (t >= 34.0 + d) {
        if (s.savedPintu) { this.retryRun = false; this.setPintuTaken(false); }
        this.record('lastday');
        this.showCard('Last Day', s.savedPintu ? 'Both of you made it home. You uninstalled SmartQrNav.' : 'You took your charger, walked out through the gate, and uninstalled the app.', [
          {label: 'Return to morning', fn: () => this.toMorning()},
        ]);
      }
      return;
    }

    if (this.id === 'shift') {
      const guard = this.actors.find(a => a.id === 'guard');
      if (guard && t < 2.2) {
        const k = sm(t / 2.2);
        guard.x = mix(4.8, 5.65, k); guard.v = mix(-21.0, -16.4, k);
        guard.y = Own.place.ground(guard.x, guard.v, .5); guard.gait += dt * 1.4; guard.go = 1 - sm((t - 1.9) / .3);
      } else if (guard) {
        guard.go = 0; guard.mouth = (t >= 2.0 && t < 5.2) || (t >= 9.2 && t < 12.2) ? .5 + .5 * sin(t * 13) : 0;
      }
      const mystic = this.actors.find(a => a.id === 'mystic');
      if (mystic && t >= 17.0) {
        const k = calm ? 1 : sm((t - 17.0) / .9);
        mystic.h = PI + ang(0 - PI) * k;
        mystic.mouth = t >= 17.6 && t < 21.8 ? .5 + .5 * sin(t * 10) : 0;
      }
      if (t >= 2.0) this.once('s1', () => this.line('Guard', 'Hey, why are you running here and there like that? Didn’t you go home?', 3.3, w));
      if (t >= 5.8) this.once('s2', () => this.line('', 'The gate was chained—there was someone inside, on the second floor, the lights went out—'));
      if (t >= 9.2) this.once('s3', () => this.line('Guard', 'Slow down, slow down. The gate’s open and nobody’s in there. You’ve been working too late again.', 3.2, w));
      if (t >= 12.6) this.once('s3c', () => this.line('', ''));
      if (t >= 17.6) this.once('s4', () => this.line('Mystic', 'Well… we didn’t get him this time.', 3.8, w));
      Den.dark(t < .8 ? 1 - sm(t / .8) : t > 22.8 ? sm((t - 22.8) / 1.8) : 0);
      if (t >= 24.8) {
        this.record('shift');
        this.showCard('4:00 AM', 'You made it to shift change. Somebody upstairs watched you leave.', [
          {label: 'Return to morning', fn: () => this.toMorning()},
        ]);
      }
      return;
    }

    if (this.id === 'sleep' && this.sleep) {
      const sl = this.sleep;
      sl.t += dt;
      if (sl.stage === 'curtain') {
        Den.dark(1);
        this.lids(0);
        if (sl.t >= 1.4 && !sl.cues.has('wakeSnd')) {
          sl.cues.add('wakeSnd');
          if (sl.targetId === 'pintu') {
            this.sound('steps', w);
            this.line('Voice', 'Come downstairs. Quickly. They caught someone.', 2.6, w);
          } else {
            this.sound('steps', w);
            this.line('Voice', 'Everyone’s already gathering by the library…', 2.6, w);
          }
        }
        if (sl.t >= 2.6 && !sl.cues.has('wakeSnd2')) {
          sl.cues.add('wakeSnd2');
          this.line('Voice', 'By the library—hurry, before sunrise!', 2.6, w);
        }
        if (sl.t >= 3.2) {
          sl.stage = 'open'; sl.t = 0;
          this.sound('sigh', w); // 5C: soft exhale on wake-up
          // 5A: Missed 03:24 AM message from Pintu
          this.sound('vibe', w);
          if (typeof Desk !== 'undefined') Desk.ping?.('Pintu · 03:24 AM', 'Bro are you still inside? Gate guy said your bag is here, my phone’s dying I’m coming in to check.');
        }
        return;
      }
      if (sl.stage === 'open') {
        const k = sm(sl.t / 1.8);
        Den.dark(1 - k);
        this.lids(k);
        // 5B: stride hurried passers right outside the hiding spot door / stall floor gap
        for (const p of sl.passers) {
          p.x += p.dx * dt; p.v += p.dv * dt; p.gait += hypot(p.dx, p.dv) * dt;
          if ((p.life -= dt) <= 0) p.show = false;
        }
        if (sl.t >= 1.8) {
          const target = sl.targetId, keepHide = sl.keepHide, passers = sl.passers;
          this.sleep = null; this.lids(1); Den.dark(0);
          this.on = false;
          this.s = {keepHide, wokeFromSleep: true, passers};
          this.start(target, w);
        }
      }
      return;
    }

    if (this.id === 'calm') {
      const guard = this.actors.find(a => a.id === 'guard');
      if (t < 1.0) Den.dark(sm(t / .9));
      else if (!s.switched) {
        s.switched = true;
        Trap.clock = 240; Sky.pick = 'story'; Sky.since = Sky.keptAt = -1e9;
        Haunt.k = 0; Haunt.on = false;
        if (Own.place) Own.place.empty = true;
        if (guard) guard.show = true;
      } else if (t < 2.4) Den.dark(1 - sm((t - 1.0) / 1.2));
      else if (t > 12.2) Den.dark(sm((t - 12.2) / 1.5));
      else Den.dark(0);

      if (guard && guard.show) {
        if (t < 3.8) {
          const k = sm((t - 2.2) / 1.4);
          guard.x = mix(-5.55, -6.28, k); guard.gait += dt * 1.1; guard.go = k < .98 ? .8 : 0;
        } else {
          guard.go = 0;
          guard.mouth = (t >= 3.8 && t < 6.4) || (t >= 8.8 && t < 11.4) ? .5 + .5 * sin(t * 13) : 0;
        }
      }
      const turnK = calm ? (t >= 3.4 ? 1 : 0) : sm((t - 2.4) / 1.4);
      Den.ride = {y: 1.28, pitch: .02, roll: 0, turn: ang(PI / 2 - (-PI / 2)) * turnK, fov: 62};
      if (t >= 3.8) this.once('c1', () => this.line('Guard', 'Wait… you sat here in the dark all night?', 2.6, w));
      if (t >= 6.8) this.once('c2', () => this.line('', 'Yeah. Didn’t turn around.'));
      if (t >= 8.8) this.once('c3', () => this.line('Guard', 'It’s four. Everyone’s already out by the library—go home.', 2.6, w));
      if (t >= 13.8) {
        this.record('calm');
        this.showCard('Just Another Shift', 'You never turned around. At four, the guard found you still at your desk.', [
          {label: 'Return to morning', fn: () => this.toMorning()},
        ]);
      }
      return;
    }

    if (this.id === 'loop') {
      if (t < 8.2) {
        const pace = 1.15 * (t < 1.0 ? sm(t) : 1), q = pace * dt;
        const nx = w.x + sin(s.h) * q, nv = w.v + cos(s.h) * q;
        if (room(w.x, w.v, s.h, .9) > .55) { w.x = nx; w.v = nv; w.y = Own.place.ground(nx, nv, w.y + .2); }
        s.gait += q;
        Den.ride = {y: 1.60 + (calm ? 0 : .016 * abs(cos(s.gait * PI / .72))), pitch: .02, roll: calm ? 0 : .35 * sin(s.gait * PI / .72), fov: 64};
      } else if (t < 10.6) {
        Den.dark(sm((t - 8.2) / 2.2));
      } else {
        if (!s.resetDone) {
          s.resetDone = true;
          w.x = 2.2; w.v = -64.4; w.y = Own.place.ground(2.2, -64.4, .5); w.f = 0; w.h = .07;
          if (Trap.gate) { Own.place.swing.set(Trap.gate.o.id, 1); Trap.gate.wing.off = false; Trap.gate.bar.off = true; }
          Trap.clock = Haunt.START; // 02:50 AM
        }
        Den.dark(t < 12.2 ? 1 - sm((t - 10.6) / 1.5) : t > 16.4 ? sm((t - 16.4) / 1.5) : 0);
        const drift = sm((t - 10.6) / 5.5) * 1.6;
        Den.ride = {y: 1.60, pitch: .04, roll: 0, fov: mix(64, 58, drift / 1.6)};
        w.v = -64.4 + drift;
      }
      if (t >= 6.0) this.once('v1', () => { this.sound('vibe'); this.line('', 'Reminder: Charger left inside.'); });
      if (t >= 9.0) this.once('v1c', () => this.line('', ''));
      if (t >= 12.5) this.once('v2', () => this.line('', '…Wait. Didn’t I just walk out of here?'));
      if (t >= 18.0) {
        this.record('loop');
        this.showCard('The Gate Was Open', 'You got past the chain, not the reason you came back.', [
          {label: 'Walk back in (02:50 AM)', fn: () => this.toMidnight()},
          {label: 'Return to morning', fn: () => this.toMorning()},
        ]);
      }
      return;
    }

    if (this.id === 'pintu') {
      if (s.passers?.length) {
        for (const p of s.passers) if (p.show) {
          p.x += p.dx * dt; p.v += p.dv * dt; p.gait += hypot(p.dx, p.dv) * dt;
          if ((p.life -= dt) <= 0) p.show = false;
        }
      }
      if (s.stage === 'call') {
        if (!s.wokeFromSleep) {
          if (t >= .8) this.once('pc1', () => this.line('Voice', 'Come downstairs. Quickly. They caught someone.', 3.4, w));
          if (t >= 4.6) this.once('pc2', () => this.line('Voice', 'By the library. Before sunrise.', 3.4, w));
          if (t >= 8.4) this.once('pc3', () => this.line('', ''));
        } else if (t >= 2.2) {
          this.once('pc_w', () => this.line('', ''));
        }
        if (w.f === 0 && hypot(w.x - s.px, w.v - s.pv) < 6.8) {
          s.stage = 'gather'; s.gatherT = 0;
        }
        return;
      }
      if (s.stage === 'gather') {
        const gt = s.gatherT += dt;
        if (s.lineClearAt && t >= s.lineClearAt) { s.lineClearAt = 0; this.line('', ''); }
        if (gt >= .3) this.once('pg1', () => this.line('', '…No. Pintu?'));
        if (gt >= 3.6) this.once('pg2', () => this.line('', 'He came looking for me. Without a phone.'));
        if (gt >= 7.2) this.once('pg3', () => this.line('', 'It was always going to be someone. Me, or whoever walked in.'));
        if (gt >= 11.2) this.once('pg4', () => this.line('', 'Poor Pintu…'));
        if (gt >= 14.2) this.once('pg5', () => this.line('', ''));
        if ((s.asked.size >= 2 && gt > 13) || gt > 28) this.beginHandover(w);
        return;
      }
      if (s.stage === 'handover') {
        const ht = s.handT += dt;
        if (ht >= .1) this.once('ph0', () => { Sky.choose('05:55', true, false); });
        Den.dark(ht < 1.2 ? 1 - sm(ht / 1.2) : ht > 7.4 ? sm((ht - 7.4) / 1.4) : 0);
        if (ht >= 1.2) this.once('ph1', () => this.line('', 'You place your white cane and SmartQrNav phone into his hands.'));
        const pintu = this.actors.find(a => a.id === 'pintu');
        if (pintu) pintu.mouth = ht >= 4.8 && ht < 7.4 ? .5 + .5 * sin(t * 11) : 0;
        if (ht >= 4.8) this.once('ph2', () => this.line('Pintu', '…It’s okay, bro. Just go home.', 3.4, w));
        if (ht >= 8.8) {
          this.setPintuTaken(true);
          this.record('pintu');
          this.showCard('In Your Place', 'You stayed hidden until dawn. Pintu walked in looking for you.', [
            {label: 'Next morning (09:30 AM)', fn: () => this.toAftermathMorning()},
          ]);
        }
      }
      return;
    }

    if (this.id === 'willing') {
      const sp = this.actors.find(a => a.id === 'safePintu');
      if (sp && sp.show) {
        if (sp.v > -36) {
          sp.v -= dt * 1.15; sp.x = mix(-2.8, -1.2, cl((-11.5 - sp.v) / 24.5));
          sp.y = Own.place.ground(sp.x, sp.v, .5); sp.gait += dt * 1.15; sp.go = 1;
        } else { sp.show = false; }
      }
      if (s.stage === 'walk') {
        if (t >= .6) this.once('w1', () => this.line('', '03:45 AM. The glass door stands open.'));
        if (t >= 4.2) this.once('w2', () => this.line('', 'He made it out.'));
        if (t >= 7.8) this.once('w3', () => this.line('', ''));
        if (w.f === 0 && hypot(w.x - s.px, w.v - s.pv) < 2.3) this.beginAccept(w);
        return;
      }
      if (s.stage === 'accept') {
        const at = s.acceptT += dt;
        const lead = this.actors.find(a => a.id === 'lead');
        if (lead) lead.mouth = at >= 3.6 && at < 6.4 ? .5 + .5 * sin(t * 10) : 0;
        if (at >= .8) this.once('wa1', () => this.line('', 'You step onto the blue platform and take the pole.'));
        if (at >= 3.6) this.once('wa2', () => this.line('Man in yellow', 'Thank you. He gets to go home.', 3.2, w));
        if (typeof Blind !== 'undefined') Blind.show?.(at > 5.0 ? sm((at - 5.0) / 2.2) : 0, at, dt);
        Den.dark(at > 6.2 ? sm((at - 6.2) / 1.8) : 0);
        if (at >= 8.2) this.toBlindMorning();
      }
      return;
    }

    if (this.id === 'retry') {
      Den.dark(1);
      if (t >= .6) this.once('rt1', () => { this.sound('tap'); this.line('', '(Message sent to Pintu: Don’t come inside tonight. I’m fine.)'); });
      if (t >= 3.4) {
        this.retryRun = true;
        this.toMidnight();
      }
    }
  },

  draw(r) {
    if (!this.on) return;
    r.rise = 0;
    const s = this.s;
    if (s?.pole) {
      const a = s.px - .265 * sin(PI + .45), c = s.pv - .265 * cos(PI + .45);
      r.bar([a, s.py, c], [a, s.py + 2.15, c], .036, [.52, .47, .24]);
      for (const q of [.35, .72, 1.1, 1.5, 1.9]) r.bar([a, s.py + q, c], [a, s.py + q + .018, c], .041, [.40, .35, .17]);
    }
    if (s?.candlesOn && s?.candles && typeof Offering !== 'undefined' && Offering.light) {
      for (const [cx, cy, cv, n] of s.candles) Offering.light(r, cx, cy, cv, .15, n);
    }
    for (const a of this.actors) {
      if (!a.show) continue;
      Photos.figure(r, a.x, a.y, a.v, a.look, {h: a.h, gait: a.gait || 0, go: a.go || 0, mouth: a.mouth || 0, sit: a.sit, dark: a.dark, shut: a.shut});
      if (a.tied) {
        const rope = [.56, .43, .26];
        for (const ry of [.78, .92, 1.06]) {
          let prev = null;
          for (let i = 0; i <= 14; i++) {
            const ang_ = i / 14 * PI * 2, q = [a.x + sin(ang_) * .24, a.y + ry, a.v + cos(ang_) * .24];
            if (prev) r.bar(prev, q, .0125, rope);
            prev = q;
          }
        }
      }
      if (a.hasCanePhone) {
        const sn = sin(a.h), cs = cos(a.h);
        r.bar([a.x - cs * .24 + sn * .20, a.y + .68, a.v + sn * .24 + cs * .20], [a.x - cs * .32 + sn * .56, a.y + .06, a.v + sn * .32 + cs * .56], .012, [.94, .94, .92]);
        r.cube(a.x + cs * .20 + sn * .28, a.y + .66, a.v - sn * .20 + cs * .28, .07, .12, .016, a.h, [.09, .10, .14]);
      }
      if (a.stick) {
        const sn = sin(a.h), cs = cos(a.h);
        r.bar([a.x + cs * .28 + sn * .08, a.y + .96, a.v - sn * .28 + cs * .08], [a.x + cs * .30 + sn * .22, a.y + .06, a.v - sn * .30 + cs * .22], .014, [.24, .16, .10]);
      }
      if (a.cup) {
        const sn = sin(a.h), cs = cos(a.h);
        r.orb(a.x + cs * .26 + sn * .22, a.y + 1.02, a.v - sn * .26 + cs * .22, .036, .048, [.94, .92, .88]);
      }
    }
    if (this.s?.glow) {
      // Subtle warm glow behind the 2nd-floor Director's Room window so the mystic figure reads clearly from outside
      const y2 = this.s.y2;
      r.orb(11.3, y2 + 1.45, 1.4, .42, .42, [1.2, .72, .28], .42, 0);
    }
  },
};
