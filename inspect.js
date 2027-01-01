'use strict';
// The phone, held up and turned round in the hand: its screen, the volume keys on its left edge, the power button on its right
// one, and its back. The keys work. The volume is that of the whole game. A phone that is only empty shows an empty battery; one
// that is broken flickers and stays dark. It's a solid thing made of flat layers, so that its live screen turns with it.
const Inspect = {
  on: false, a: 0, yaw: 0, x: 0, tilt: 0, zoom: 1, zoomTo: 1, panX: 0, panY: 0, panXTo: 0, panYTo: 0, lastTap: 0, ptrs: new Map(), pinch0: null, sel: 'up', at: 0, T: 30, tries: 0, EDGE: 56, el: id => document.getElementById(id),
  /** Every side, at which angle: turned to the right one sees its left edge. */
  STOPS: [[0, 'Screen'], [56, 'Volume keys'], [180, 'Back'], [304, 'Power button']],
  /** [w]: what it needs of the walk (main.js). */
  init(w) {
    this.w = w; const make = (id, cls = '', html = '') => { const e = document.createElement('div'); if (id) e.id = id; e.className = cls; e.innerHTML = html; return e; }, p = this.el('phone'), T = this.T, N = 15, solid = make('solid');
    for (let i = 0; i < N; i++) { const k = i / (N - 1), e = make('', 'layer'), rim = abs(k - .5) * 2, l = 74 - 34 * rim ** 6 - 16 * abs(k - .34); e.style.cssText = `transform:translateZ(${(-.6 - (T - 1.2) * k).toFixed(2)}px) scale(${(1 - .012 * rim ** 8).toFixed(4)});background:hsl(258 7% ${(l * .60).toFixed(1)}%)`; solid.append(e); }
    solid.append(this.back = make('', 'behind_', '<canvas></canvas><i class="cams"><b></b><b></b><b></b><u></u></i>')); this.keys = {}; for (const [k, name] of [['power', 'Power'], ['up', 'Volume up'], ['down', 'Volume down']]) { const b = document.createElement('button'); b.className = `key ${k}`; b.ariaLabel = name; b.innerHTML = '<i></i><i></i><i></i><i></i><i></i>'; b.tabIndex = -1; this.keys[k] = b; solid.append(b); } p.prepend(solid);
    const V = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 4.7a.7.7 0 0 0-1.2-.5L6.4 7.6A1.4 1.4 0 0 1 5.4 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.4a1.4 1.4 0 0 1 1 .4l3.4 3.4a.7.7 0 0 0 1.2-.5z"/>${d}</svg>`;
    this.el('screen').append(this.panel = make('volume', '', `<div><i></i></div>${V('<path class="one" d="M16 9a5 5 0 0 1 0 6"/><path class="two" d="M19.4 18.4a9 9 0 0 0 0-12.8"/><path class="zero" d="m22 9-6 6M16 9l6 6"/>')}`), this.low = make('empty', '', '<svg viewBox="0 0 64 34" aria-hidden="true"><rect x="2" y="2" width="54" height="30" rx="7" fill="none" stroke="#e9e6ee" stroke-width="3"/><rect x="59" y="11" width="4" height="12" rx="2" fill="#e9e6ee"/><rect x="8" y="8" width="6" height="18" rx="2" fill="#ff4a3a"/></svg>'), this.bad = document.createElement('canvas')); this.bad.id = 'glitch'; this.bad.hidden = true;
    this.tips = make('tips'); this.tips.setAttribute('aria-hidden', 'true'); document.body.append(this.tips); this.chips = {}; for (const k of ['power', 'up', 'down', 'left', 'right', 'end']) { const e = this.chips[k] = make('', 'chip', '<kbd></kbd><span></span>'); this.tips.append(e); }
    // Multi-touch pointer tracking: 1 finger rotates (or taps Volume/Power keys), 2 fingers pinch-zoom & drag to pan; double-tap resets zoom
    const clampPan = () => { const mx = 160 * (this.zoomTo - 1) + 40, my = 340 * (this.zoomTo - 1) + 60; this.panXTo = cl(this.panXTo, -mx, mx); this.panYTo = cl(this.panYTo, -my, my); };
    const startPinch = () => {
      const [f1, f2] = [...this.ptrs.values()];
      this.pinch0 = {dist: max(18, hypot(f2.cx - f1.cx, f2.cy - f1.cy)), mx: (f1.cx + f2.cx) / 2, my: (f1.cy + f2.cy) / 2, zoom: this.zoomTo, px: this.panXTo, py: this.panYTo};
      this.held = true; this.at = 0;
    };
    const stop = e => { if (!this.on) return false; e.stopPropagation(); e.preventDefault(); return true; };
    p.addEventListener('pointerdown', e => {
      if (!stop(e) || (e.button && e.button !== 2)) return;
      const key = e.button ? null : this.near_(e);
      this.ptrs.set(e.pointerId, {id: e.pointerId, sx: e.clientX, sy: e.clientY, cx: e.clientX, cy: e.clientY, a: this.a, tilt: this.tilt, px: this.panXTo, py: this.panYTo, far: 0, key, pan: e.button === 2 || (e.shiftKey && this.zoomTo > 1.05)});
      try { p.setPointerCapture(e.pointerId); } catch {}
      if (this.ptrs.size === 1) { if (key) this.keys[key].classList.add('in'); }
      else if (this.ptrs.size === 2) {
        for (const q of this.ptrs.values()) if (q.key) { this.keys[q.key].classList.remove('in'); q.key = null; }
        startPinch();
      }
    }, true);
    p.addEventListener('pointermove', e => {
      if (!stop(e)) return;
      const cur = this.ptrs.get(e.pointerId); if (!cur) return;
      cur.cx = e.clientX; cur.cy = e.clientY;
      if (this.ptrs.size >= 2) {
        const [f1, f2] = [...this.ptrs.values()];
        if (!this.pinch0) startPinch();
        const dist = max(18, hypot(f2.cx - f1.cx, f2.cy - f1.cy));
        const mx = (f1.cx + f2.cx) / 2, my = (f1.cy + f2.cy) / 2;
        this.zoomTo = cl(this.pinch0.zoom * (dist / this.pinch0.dist), 1, 2.8);
        this.panXTo = this.pinch0.px + (mx - this.pinch0.mx);
        this.panYTo = this.pinch0.py + (my - this.pinch0.my);
        clampPan();
        this.at = 0; this.held = true;
        return;
      }
      const dx = e.clientX - cur.sx, dy = e.clientY - cur.sy;
      cur.far = max(cur.far, hypot(dx, dy));
      if (cur.far > 9) {
        if (cur.key) { this.keys[cur.key].classList.remove('in'); cur.key = null; }
        if (cur.pan) {
          this.panXTo = cur.px + dx; this.panYTo = cur.py + dy; clampPan();
        } else {
          this.a = cur.a + dx * .52;
          this.tilt = cl(cur.tilt + dy * .26, -34, 34);
        }
        this.at = 0; this.held = true;
      }
    }, true);
    for (const k of ['pointerup', 'pointercancel']) p.addEventListener(k, e => {
      if (!stop(e)) return;
      const f = this.ptrs.get(e.pointerId); if (!f) return;
      this.ptrs.delete(e.pointerId);
      if (this.ptrs.size < 2) this.pinch0 = null;
      if (this.ptrs.size === 1) {
        const [rem] = [...this.ptrs.values()];
        Object.assign(rem, {sx: rem.cx, sy: rem.cy, a: this.a, tilt: this.tilt, px: this.panXTo, py: this.panYTo, far: 10});
      } else {
        this.held = false; this.at = 0;
      }
      if (f.key) {
        this.keys[f.key].classList.remove('in');
        if (k === 'pointerup' && f.far <= 9) { this.sel = f.key === 'power' ? this.sel : f.key; this.press(f.key); }
      } else if (k === 'pointerup' && f.far <= 12 && this.ptrs.size === 0) {
        const now = performance.now();
        if (now - this.lastTap < 300) { this.resetView(); this.lastTap = 0; }
        else this.lastTap = now;
      }
    }, true);
    p.addEventListener('wheel', e => { if (!this.on) return; e.preventDefault(); e.stopPropagation(); this.wheel(e.deltaY); }, {passive: false, capture: true});
    p.addEventListener('click', stop, true);
  },
  /** The key under a finger, with some room round it: it's small. */
  near_(e) { const s = this.side; let best = null, d = Touch.on ? 34 : 14; for (const k of s === 'power' ? ['power'] : s === 'volume' ? ['up', 'down'] : []) { const r = this.keys[k].getBoundingClientRect(), q = hypot(max(r.left - e.clientX, 0, e.clientX - r.right), max(r.top - e.clientY, 0, e.clientY - r.bottom)); if (q < d) { d = q; best = k; } } return best; },
  /** Which side they look at. */
  get side() { const a = ((this.yaw % 360) + 360) % 360; return a > 24 && a < 106 ? 'volume' : a > 254 && a < 336 ? 'power' : a >= 106 && a <= 254 ? 'back' : 'screen'; },
  resetView() { this.zoomTo = 1; this.panXTo = 0; this.panYTo = 0; },
  wheel(dy) {
    this.zoomTo = cl(this.zoomTo * exp(-dy * .0016), 1, 2.8);
    if (this.zoomTo <= 1.02) { this.panXTo = 0; this.panYTo = 0; }
    else {
      const mx = 160 * (this.zoomTo - 1) + 40, my = 340 * (this.zoomTo - 1) + 60;
      this.panXTo = cl(this.panXTo, -mx, mx); this.panYTo = cl(this.panYTo, -my * 1.25, my);
    }
    this.at = 0;
  },
  begin() { if (this.on || !this.w.can()) return; this.w.out(); /* not in the hand yet: out with it first */ this.on = true; this.a = this.yaw = this.x = this.tilt = 0; this.zoom = this.zoomTo = 1; this.panX = this.panY = this.panXTo = this.panYTo = 0; this.ptrs.clear(); this.pinch0 = null; this.lastTap = 0; this.sel = 'up'; this.tries = 0; this.told = 0; document.body.classList.add('inspecting'); this.w.lift(); this.paint(); this.tick(0, {x: 0, y: 0}); },
  end() { if (!this.on) return; this.on = this.held = false; this.ptrs.clear(); this.pinch0 = null; this.zoom = this.zoomTo = 1; this.panX = this.panY = this.panXTo = this.panYTo = 0; document.body.classList.remove('inspecting'); const p = this.el('phone').style; p.transform = ''; p.removeProperty('--turned'); this.w.lift(); },
  toggle() { this.on ? this.end() : this.begin(); },
  /** One side further. */
  turn(d) { const now = this.a, all = []; for (let k = floor(now / 360) - 1; k < now / 360 + 2; k++) for (const [s] of this.STOPS) all.push(k * 360 + s); this.a = d > 0 ? all.find(q => q > now + 8) : all.findLast(q => q < now - 8); this.at = 0; },
  next(d) { const now = this.a; let best = null; for (let k = -4; k < 5; k++) for (const [s, n] of this.STOPS) { const q = (floor(now / 360) + k) * 360 + s, l = (q - now) * d; if (l > 8 && (!best || l < best[0])) best = [l, n]; } return best[1]; },
  /** A key of the keyboard. True: it was meant for the phone. */
  key(e) {
    const k = e.key.toLowerCase();
    if (k === 'a' || k === 'arrowleft') { if (!e.repeat) this.turn(-1); }
    else if (k === 'd' || k === 'arrowright') { if (!e.repeat) this.turn(1); }
    else if (k === 'w' || k === 'arrowup') this.sel = 'up';
    else if (k === 's' || k === 'arrowdown') this.sel = 'down';
    else if (k === '+' || k === '=') this.wheel(-140);
    else if (k === '-' || k === '_') this.wheel(140);
    else if (k === '0' || k === 'r') this.resetView();
    else if (k === ' ' || k === 'enter') this.push(e.repeat);
    else if (/^(i|escape|e)$/.test(k)) { if (!e.repeat) this.end(); }
    else return false;
    e.preventDefault(); return true;
  },
  /** Whatever key they see. Held down, only the volume goes on. */
  push(again = false) { const s = this.side, now = performance.now(); if (again && (s !== 'volume' || now - this.pushed < 110)) return; this.pushed = now; if (s === 'power') this.press('power'); else if (s === 'volume') this.press(this.sel); },
  press(k) {
    const b = this.keys[k]; b.classList.add('in'); clearTimeout(b.up_); b.up_ = setTimeout(() => b.classList.remove('in'), 130); Voice.unlock(); if (k === 'power') { Night.click(); this.power(); return; }
    Voice.loud(Voice.vol + (k === 'up' ? .1 : -.1)); if (k === 'up' && !Voice.on) this.w.sound(); Night.click(); if (this.lit) { this.shown = 2.2; if (App.phase !== 'home') Voice.beep([[880, .06, .05]]); } this.level();
  },
  /** Its screen shows something. */
  get lit() { return !this.w.away() && !Glass.dead; },
  power() {
    if (!Glass.dead) { this.shown = 0; this.w.pocket(); return; } const n = ++this.tries, say = (...l) => { Trap.lines = []; Trap.line = 0; Trap.say(...l); };
    if (Glass.empty) { this.empty_ = 2.1; if (n === 1) say(.7, 'Battery is dead.'); if (n === 4) say(this.w.charger() ? 'I have the charger. But where to plug it?' : 'Of course it’s dead. That’s why I need the charger.'); if (n === 10) say('Please. Only one minute. Only the light.'); return; }
    this.sick = (Haunt.calm ? .8 : [.5, .34, 1.15, .6][n % 4]) + .001; this.sick0 = this.sick; this.seed = random() * 99; if (Night.c) { const o = Night.from(undefined, undefined, .15); for (let i = 0; i < 5; i++) Night.rush(o, rnd(900, 5200), rnd(500, 3000), rnd(.02, .07), .13, {q: 3, at: i * .07 + rnd(0, .04), soft: .001}); Night.tone(o, 118, 96, .3, .06, {type: 'sawtooth', cut: 900}); }
    if (n === 3) say('Oh no. I think the phone is broken.'); if (n === 8) say('Start. Please start.'); if (n === 15) say('It’s gone. It will not start now.');
  },
  /** The volume, as the phone shows it. */
  level() { const v = Voice.vol, p = this.panel; p.style.setProperty('--v', v.toFixed(2)); p.dataset.v = v < .05 ? 0 : v < .55 ? 1 : 2; },
  // ---- What one sees ----
  tick(dt, mouse) {
    const p = this.el('phone').style; if (this.on && (!this.w.can(true) || document.body.classList.contains('holstered'))) this.end(); if (this.shown > 0) this.shown -= dt; if (this.empty_ > 0) this.empty_ -= dt; this.panel.classList.toggle('on', this.shown > 0 && this.lit); this.low.classList.toggle('on', this.empty_ > 0 && this.empty_ < 1.9 && Glass.dead); if (this.sick > 0) { this.sick -= dt; this.flicker(); } if (!this.on) return;
    if (mouse.x || mouse.y) { this.a += mouse.x * 105; if (abs(mouse.x) > .002) this.at = 0; if (this.zoomTo > 1.15) { this.panYTo -= mouse.y * 700; this.wheel(0); } /* near: down the page */ else this.tilt = cl(this.tilt + mouse.y * 26, -34, 34); if (this.side === 'volume') { this.move = cl((this.move || 0) + mouse.y, -.05, .05); if (this.move > .04) this.sel = 'down'; else if (this.move < -.04) this.sel = 'up'; } mouse.x = mouse.y = 0; } // in the hand it follows the mouse; then it comes to rest on the side it nearly shows
    if (!this.held && this.zoomTo <= 1.15 && (this.at += dt) > .22) { let best = null; for (let k = -1; k < 2; k++) for (const [s] of this.STOPS) { const q = (floor(this.a / 360) + k) * 360 + s; if (best === null || abs(q - this.a) < abs(best - this.a)) best = q; } this.a += (best - this.a) * min(1, dt * 5); this.tilt *= 1 - min(1, dt * 1.2); }
    const ease = min(1, dt * (Haunt.calm ? 30 : 12));
    this.zoom += (this.zoomTo - this.zoom) * ease;
    this.panX += (this.panXTo - this.panX) * ease;
    this.panY += (this.panYTo - this.panY) * ease;
    if (this.zoomTo <= 1.02 && !this.held) { this.panXTo *= 1 - ease; this.panYTo *= 1 - ease; }
    this.yaw += (this.a - this.yaw) * min(1, dt * (Haunt.calm ? 30 : 11)); this.x += (this.tilt - this.x) * min(1, dt * 11); const s = this.side, edge = s === 'power' || s === 'volume' ? 1 : 0; this.edge = (this.edge || 0) + (edge - (this.edge || 0)) * min(1, dt * 7); if (!dt) this.edge = 0;
    const T = this.T, k = this.edge, w = (this.told += dt), sway = Haunt.calm || this.zoomTo > 1.15 ? 0 : .8 * sin(w * 1.1); p.transform = `perspective(1500px) translate3d(${this.panX.toFixed(1)}px,${this.panY.toFixed(1)}px,0) translateY(${(k * 7).toFixed(2)}%) scale(${((1 + .30 * k) * this.zoom).toFixed(4)}) rotateX(${(-this.x + .5 * sway).toFixed(2)}deg) rotateY(${(this.yaw + sway).toFixed(2)}deg) translateZ(${T / 2}px)`; const c = cos(this.yaw * RAD); p.setProperty('--turned', sm((1 - abs(c)) / .25).toFixed(3)); p.setProperty('--light', (.62 + .38 * abs(sin((this.yaw + 28) * RAD))).toFixed(3));
    this.el('right').classList.toggle('over', c < 0); this.back.classList.toggle('torch', this.lit && Haunt.on && Trap.lamp); this.point();
  },
  /** Which key of the keyboard does what: beside the phone's own keys, and which side comes next at the bottom. A finger needs none of it. */
  point() {
    const pad = Pad.on, c = this.chips, set = (e, on, key, text) => { e.hidden = !on; if (!on) return; const q = pad ? Pad.key(key[1]) : key[0]; if (e.k !== q) { e.k = q; e.firstChild.innerHTML = q; } if (e.t !== text) { e.t = text; e.lastChild.textContent = text; } }, s = this.side, tap = Touch.on && !pad; this.tips.classList.toggle('touch_', tap);
    const at = (e, k, right) => { if (e.hidden) return; const r = this.keys[k].getBoundingClientRect(), x = right ? r.right + 16 : r.left - 16 - e.offsetWidth; e.style.transform = `translate(${cl(x, 6, innerWidth - e.offsetWidth - 6).toFixed(1)}px,${(r.top + r.height / 2 - e.offsetHeight / 2).toFixed(1)}px)`; }, use = ['Space', 'use'], P = this.sel === 'up';
    set(c.power, s === 'power', use, Glass.dead || this.w.away() ? 'Turn on' : 'Turn off'); at(c.power, 'power', true); set(c.up, s === 'volume', P ? use : ['W', 'up'], tap ? 'Louder' : 'Volume up'); at(c.up, 'up', false); set(c.down, s === 'volume', P ? ['S', 'down'] : use, tap ? 'Quieter' : 'Volume down'); at(c.down, 'down', false); c.up.classList.toggle('dim', !P && !tap); c.down.classList.toggle('dim', P && !tap);
    set(c.left, !tap, ['A', 'left'], this.next(-1)); set(c.right, !tap, ['D', 'right'], this.next(1)); set(c.end, !tap || this.told < 8, ['I', 'close'], tap ? 'Drag to turn · Pinch to zoom · 2 fingers to move' : 'Scroll to zoom · Put it back');
  },
  /** Its back, with what the night has done to it. */
  paint() {
    this.level(); const c = this.back.firstChild, W = 340, H = 729; c.width = W * 3; c.height = H * 3; const g = c.getContext('2d'), n = Glass.hurt; g.scale(3, 3); let s = 7; const luck = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    const q = g.createLinearGradient(0, 0, W, H); q.addColorStop(0, '#444052'); q.addColorStop(.48, '#333040'); q.addColorStop(1, '#262330'); g.fillStyle = q; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(244,235,218,0.065)'; g.beginPath(); g.moveTo(0, 190); g.lineTo(W, 20); g.lineTo(W, 150); g.lineTo(0, 330); g.fill();
    for (let i = 0; i < 42; i++) { const x = luck() * W, y = luck() * H; g.save(); g.translate(x, y); g.rotate((luck() - .5) * .3); g.fillStyle = luck() > .5 ? '#4e485c' : '#24202d'; g.globalAlpha = .07 + luck() * .06; g.beginPath(); g.ellipse(0, 0, 26 + luck() * 56, 12 + luck() * 24, 0, 0, PI * 2); g.fill(); g.restore(); }
    const vig = g.createRadialGradient(W * .5, H * .46, W * .24, W * .5, H * .5, H * .62); vig.addColorStop(0, 'rgba(20,16,14,0)'); vig.addColorStop(1, 'rgba(18,14,12,0.32)'); g.fillStyle = vig; g.fillRect(0, 0, W, H);
    g.save();
    // Lyme bitten-lime emblem rendered on an offscreen canvas so cutouts never punch through the back finish
    const m = document.createElement('canvas'); m.width = 240; m.height = 280; const k = m.getContext('2d'); k.scale(2, 2); k.translate(60, 82); k.fillStyle = k.strokeStyle = '#efe5d2';
    k.beginPath(); k.arc(0, 0, 43, 0, PI * 2); k.fill();
    k.beginPath(); k.moveTo(-10, 41.5); k.bezierCurveTo(-5, 43, -4, 46.5, 0, 46.5); k.bezierCurveTo(4, 46.5, 5, 43, 10, 41.5); k.closePath(); k.fill();
    k.globalCompositeOperation = 'destination-out'; k.beginPath(); k.arc(0, 0, 36.5, 0, PI * 2); k.fill();
    k.globalCompositeOperation = 'source-over'; k.lineJoin = 'round'; k.lineWidth = 2.8;
    for (let i = 0; i < 8; i++) { const a0 = i * PI / 4 + .13, a1 = (i + 1) * PI / 4 - .13; k.beginPath(); k.arc(0, 0, 30.5, a0, a1); k.arc(0, 0, 7.5, a1, a0, true); k.closePath(); k.fill(); k.stroke(); }
    k.globalCompositeOperation = 'destination-out'; k.beginPath(); k.arc(37.5, -2.5, 23.5, 0, PI * 2); k.fill();
    k.globalCompositeOperation = 'source-over'; k.lineCap = 'round'; k.lineWidth = 4.6;
    k.beginPath(); k.moveTo(2, -40); k.quadraticCurveTo(3, -51, -3, -59); k.stroke();
    k.beginPath(); k.moveTo(4, -43); k.quadraticCurveTo(10, -61, 31, -57); k.quadraticCurveTo(24, -40, 4, -43); k.fill();
    k.globalCompositeOperation = 'destination-out'; k.lineWidth = 1.8; k.beginPath(); k.moveTo(8, -45); k.quadraticCurveTo(16, -50, 25, -54); k.stroke();
    g.globalAlpha = .26; g.drawImage(m, W / 2 - 60, H * .475 - 82, 120, 140); g.globalAlpha = 1;
    // Lower-back wordmark, regulatory fine print, and Easter eggs
    g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    g.font = '700 26px "Bricolage Grotesque", Rubik, "Segoe UI", sans-serif'; g.fillStyle = 'rgba(239,229,210,0.34)'; g.fillText('Lyme', W / 2, H * .785);
    g.font = '500 7.2px Rubik, "Segoe UI", sans-serif'; g.fillStyle = 'rgba(239,229,210,0.25)';
    g.fillText('Designed by Druba  ·  Assembled in Nowhere', W / 2, H * .822);
    g.fillText('Model L-0303  EMC 2812  XCC ID: LYM-XIELIT-04  3.13GHz', W / 2, H * .840);
    g.fillText('S/N: MAAA0-NGIN-00  DO NOT FORGET CHARGER  4:00 AM', W / 2, H * .858);
    // Etched regulatory-style icon row: XC, crossed-out bin, CE-style mark, 0303, alert circle
    const iy = H * .896; g.strokeStyle = 'rgba(239,229,210,0.28)'; g.fillStyle = 'rgba(239,229,210,0.28)'; g.lineWidth = 1.25; g.lineCap = 'round'; g.lineJoin = 'round';
    // XC mark
    const fx = W / 2 - 58; g.beginPath(); g.moveTo(fx - 7, iy - 6.5); g.lineTo(fx + 1.5, iy + 6.5); g.moveTo(fx + 1.5, iy - 6.5); g.lineTo(fx - 7, iy + 6.5); g.stroke();
    g.beginPath(); g.arc(fx + 11, iy, 7, PI * .28, PI * 1.72); g.stroke();
    g.beginPath(); g.arc(fx + 11, iy, 4.4, PI * .3, PI * 1.7); g.stroke();
    // Crossed-out wheelie bin
    const bx = W / 2 - 22; g.beginPath(); g.moveTo(bx - 5, iy - 4.5); g.lineTo(bx + 5, iy - 4.5); g.lineTo(bx + 3.6, iy + 5.5); g.lineTo(bx - 3.6, iy + 5.5); g.closePath(); g.stroke();
    g.beginPath(); g.moveTo(bx - 6.2, iy - 4.5); g.lineTo(bx + 6.2, iy - 6.2); g.moveTo(bx - 1.8, iy - 6.8); g.lineTo(bx + 1.2, iy - 7.2); g.stroke();
    g.beginPath(); g.arc(bx + 3.4, iy + 5.8, 1.3, 0, PI * 2); g.stroke();
    g.fillRect(bx - 5, iy + 7.6, 10, 1.5);
    g.beginPath(); g.moveTo(bx - 7.5, iy - 7.5); g.lineTo(bx + 7.5, iy + 7); g.moveTo(bx + 7.5, iy - 7.5); g.lineTo(bx - 7.5, iy + 7); g.stroke();
    // CE-style mark
    const cx = W / 2 + 12; g.beginPath(); g.arc(cx, iy, 7, PI * .52, PI * 1.48); g.stroke();
    g.beginPath(); g.arc(cx + 12, iy, 7, PI * .52, PI * 1.48); g.stroke();
    g.beginPath(); g.moveTo(cx + 5.5, iy); g.lineTo(cx + 10.6, iy); g.stroke();
    // Notified body code 0303
    g.font = '600 6.5px Hind, "Segoe UI", sans-serif'; g.textAlign = 'center'; g.fillText('0303', W / 2 + 43, iy + 2);
    // Alert circle (!)
    const ax = W / 2 + 63; g.beginPath(); g.arc(ax, iy, 7.5, 0, PI * 2); g.stroke();
    g.beginPath(); g.moveTo(ax, iy - 4.3); g.lineTo(ax, iy + 1.2); g.stroke();
    g.beginPath(); g.arc(ax, iy + 4.1, 1, 0, PI * 2); g.fill();
    g.restore();
    g.lineCap = 'round'; for (let i = 0; i < 5 + 9 * n; i++) { const x = luck() * W, y = luck() * H, a = luck() * 6.28, l = 8 + 40 * luck(); g.strokeStyle = `rgba(222,220,236,${(.08 + .16 * luck()).toFixed(2)})`; g.lineWidth = .8 + luck(); g.beginPath(); g.moveTo(x, y); g.lineTo(x + cos(a) * l, y + sin(a) * l); g.stroke(); }
    const run = (x, y, a, long, w) => { let l = 0; const p = [[x, y]]; while (l < long) { const d = 6 + 12 * luck(); a += (luck() - .5) * .5; x += cos(a) * d; y += sin(a) * d; l += d; p.push([x, y]); if (l > long * .3 && luck() < .10 && w > 1) run(x, y, a + (luck() < .5 ? -.7 : .7), long * .4, w * .6); } for (const [o, col, k] of [[1.1, '#0008', 1.8], [0, '#dfe4f2c8', .9]]) { g.strokeStyle = col; g.lineWidth = w * k; g.beginPath(); p.forEach(([u, v], i) => i ? g.lineTo(u + o, v + o) : g.moveTo(u + o, v + o)); g.stroke(); } };
    for (const [x, y, a, i] of [[W, H * .87, PI * 1.14, 1], [0, H * .72, -.5, 2], [W * .72, H, -PI * .62, 3], [W, H * .40, PI * .86, 4]]) if (n >= i) { for (let k = 0; k < 2 + i; k++) run(x, y, a + (luck() - .5) * 1.5, (i > 2 ? 330 : 190) * (.5 + .7 * luck()), 1.7 - .25 * k); g.fillStyle = '#0b0a12d8'; g.beginPath(); for (let k = 0; k < 8; k++) { const b = k / 8 * 6.28, l = 9 + 14 * luck(); g.lineTo(x + cos(b) * l, y + sin(b) * l); } g.fill(); } this.back.dataset.hurt = n;
  },
  /** It tries: torn strips of the last picture it had, wrong colours, lines; and then nothing. */
  flicker() {
    const c = this.bad, g = c.getContext('2d'), src = this.el('glass'), W = c.width = 170, H = c.height = 365, k = this.sick / this.sick0, t = 1 - k; c.hidden = k <= 0; if (k <= 0) return; const calm = Haunt.calm, n = calm ? this.seed : floor(this.sick * 24) + this.seed, L = i => { const q = sin(n * 12.9898 + i * 78.233) * 43758.5453; return q - floor(q); };
    g.fillStyle = '#030308'; g.fillRect(0, 0, W, H); if (!calm && L(1) < .22) return; if (t > .86) { const y = H * (.3 + .4 * L(2)); g.fillStyle = `rgba(214,240,255,${(5 * (1 - t)).toFixed(2)})`; g.fillRect(W * (t - .86) * 3.4, y, W * (1 - (t - .86) * 6.8), 2); return; } g.globalAlpha = calm ? .5 * sm(k * 3) : .55 + .45 * L(3);
    g.fillStyle = `hsl(${250 + 60 * L(4)} 55% ${9 + 8 * L(5)}%)`; g.fillRect(0, 0, W, H); for (let y = 0, i = 9; y < H; i++) { const h = 5 + 46 * L(i) ** 2, dx = calm ? 0 : (L(i + 50) - .5) ** 3 * 260; try { g.drawImage(src, 0, y / H * src.height, src.width, h / H * src.height, dx, y, W, h); } catch {} if (L(i + 90) < .34) { g.globalCompositeOperation = 'lighter'; g.fillStyle = ['#ff2a4a55', '#22e0ff48', '#6a4bff66', '#eaffff30'][L(i + 20) * 4 | 0]; g.fillRect(dx, y, W, h); g.globalCompositeOperation = 'source-over'; } y += h; }
    for (let i = 0; i < 7; i++) { g.fillStyle = ['#3cf2ffb0', '#ff3cc8b0', '#ffffffa0', '#5a6bffb0'][(i * 7 + 3) % 4]; g.fillRect(W * L(200 + (i < 4 ? i - n : i)), 0, i % 3 ? 1 : 2.4, H); } if (!calm) for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(230,240,255,${(.5 * L(i + 300)).toFixed(2)})`; g.fillRect(W * L(i * 3 + 1), H * L(i * 5 + 2), 1 + 7 * L(i + 7), 1); } g.globalAlpha = 1;
  },
};
