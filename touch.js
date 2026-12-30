'use strict';
// On a phone or a tablet: a joystick under the left thumb, and the rest of the picture to look around by dragging.
// The app's phone waits at the side until it's tapped.
const Touch = {
  on: false, x: 0, y: 0, fast: false, back: false, R: 50,
  /** [w]: what it needs of the walk (main.js). */
  init(w) {
    this.w = w; const icon = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`, make = (tag, id, html, name) => { const e = document.createElement(tag); e.id = id; e.innerHTML = html; if (name) e.ariaLabel = e.title = name; return e; };
    const stick = this.stick = make('div', 'stick', '<i><b></b></i>'), deck = make('div', 'deck', ''), add = (id, d, name, go) => { const b = make('button', id, icon(d), name); b.onclick = () => { b.blur(); go(b); }; deck.append(b); return b; };
    // Under the right thumb: whatever can be done here, and beside it the microphone; above them the torch and looking back
    this.use = add('use', '<path d="M18 11V6a2 2 0 0 0-4 0"/><path d="M14 10V4a2 2 0 0 0-4 0v2"/><path d="M10 10.5V6a2 2 0 0 0-4 0v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/>', '', () => {}); this.what = make('span', 'what', ''); deck.append(this.what); w.grip(this.use);
    add('mic', '<path d="M12 19v3M19 10v2a7 7 0 0 1-14 0v-2"/><rect x="9" y="2" width="6" height="13" rx="3"/>', 'Talk to the app', () => w.talk());
    add('inspect-item', '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.35-4.35"/>', 'Inspect held item', () => w.raise(true));
    { const b = add('sweep', '<path d="M5 19 17 7"/><circle cx="18" cy="6" r="1.6"/><path d="M3 13a10 10 0 0 1 8-8" stroke-dasharray="2.5 2.5"/>', 'Sweep cane', () => {}); b.onpointerdown = e => { try { b.setPointerCapture(e.pointerId); } catch {} w.sweep?.(true); }; b.onpointerup = b.onpointercancel = b.onlostpointercapture = () => { w.sweep?.(false); }; b.oncontextmenu = e => e.preventDefault(); }
    this.torch = add('torch', '<g class="lit"><path d="M18 6c0 2-2 2-2 4v10a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2V10c0-2-2-2-2-4V2h12zM6 6h12M12 12v.01"/></g><g class="out"><path d="M16 16v4a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2V10c0-2-2-2-2-4M7 2h11v4c0 2-2 2-2 4v1M11 6h7M2 2l20 20"/></g>', 'Torch', () => w.light());
    { const b = add('behind', '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>', 'Hold to look back', () => {}); b.onpointerdown = e => { try { b.setPointerCapture(e.pointerId); } catch {} this.back = true; }; b.onpointerup = b.onpointercancel = b.onlostpointercapture = () => { this.back = false; }; b.oncontextmenu = e => e.preventDefault(); }
    add('turn', '<path d="M16.466 7.5C15.643 4.237 13.952 2 12 2 9.239 2 7 6.477 7 12s2.239 10 5 10c.342 0 .677-.069 1-.2"/><path d="m15.194 13.707 3.814 1.86-1.86 3.814"/><path d="M19 15.57c-1.804.885-4.274 1.43-7 1.43-5.523 0-10-2.239-10-5s4.477-5 10-5c4.838 0 8.873 1.718 9.8 4"/>', 'Turn the phone round', () => w.turn()); add('lower', '<path d="m6 9 6 6 6-6"/>', 'Phone to the side', () => w.raise(false)); add('phone-peek', '<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M12 18h.01"/>', 'Open phone', () => w.bring());
    { const sh = add('sport-hit', '<ellipse cx="12" cy="8.5" rx="5" ry="6.2"/><path d="M12 14.7V21M9.5 18h5"/>', 'Hit / Serve', () => {}); sh.onpointerdown = e => { e.preventDefault(); try { sh.setPointerCapture(e.pointerId); } catch {} w.sportHit?.(true); }; sh.onpointerup = sh.onpointercancel = sh.onlostpointercapture = () => { w.sportHit?.(false); }; sh.oncontextmenu = e => e.preventDefault(); }
    { const ss = add('sport-smash', '<path d="M13 2 4 14h6l-1 8 9-12h-6z"/>', 'Slow-Mo Smash', () => {}); ss.onpointerdown = e => { e.preventDefault(); w.sportSmash?.(); }; ss.oncontextmenu = e => e.preventDefault(); }
    { const sd = add('sport-dive', '<path d="m4 17 7-7 4 4 5-5"/><path d="M15 9h5v5"/>', 'Dive Save', () => {}); sd.onpointerdown = e => { e.preventDefault(); w.sportDive?.(); }; sd.oncontextmenu = e => e.preventDefault(); }
    { const st = add('sport-trick', '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>', 'Racket Trick', () => {}); st.onpointerdown = e => { e.preventDefault(); w.sportTrick?.(); }; st.oncontextmenu = e => e.preventDefault(); }
    document.body.append(stick, deck); this.pull(); addEventListener('resize', () => this.size()); this.size();
    // A tap on the phone (or held item) at the side brings it up directly on pointerup (Android Chrome suppresses click after preventDefault on pointerdown).
    const aside = () => this.on && !document.body.classList.contains('raised');
    const tapAside = (el, onTap) => {
      if (!el) return;
      let tap = null;
      el.addEventListener('pointerdown', e => { if (!aside()) return; e.stopPropagation(); tap = {id: e.pointerId, x: e.clientX, y: e.clientY}; }, true);
      el.addEventListener('pointerup', e => { if (!aside() || !tap || tap.id !== e.pointerId) { tap = null; return; } const ok = hypot(e.clientX - tap.x, e.clientY - tap.y) < 18; tap = null; e.stopPropagation(); if (ok) onTap(); }, true);
      el.addEventListener('pointercancel', () => { tap = null; }, true);
      el.addEventListener('click', e => { if (!aside()) return; e.stopPropagation(); e.preventDefault(); }, true);
    };
    tapAside(document.getElementById('phone'), () => w.bring());
    tapAside(document.getElementById('held-right'), () => w.raise(true));
  },
  /** What can be done here, if anything ([text]), and whether there is a torch to switch and it's on. */
  offers(text, down, torch, lamp) { if (this.said !== text) { this.said = text; document.body.classList.toggle('offers', !!text); if (text) { this.what.textContent = text; this.use.ariaLabel = this.use.title = text; } } this.use.classList.toggle('down', down); const q = `${torch}${lamp}`; if (this.torch_ !== q) { this.torch_ = q; this.torch.hidden = !torch; this.torch.setAttribute('aria-pressed', lamp); this.torch.ariaLabel = this.torch.title = lamp ? 'Torch off' : 'Torch on'; } },
  /** Phones and tablets, and any window as narrow as one. */
  size() {
    const W = innerWidth, H = innerHeight, on = matchMedia('(pointer:coarse)').matches || W <= 900, wide = W > H, s = document.documentElement.style; this.on = on; document.body.classList.toggle('touch', on); document.body.classList.toggle('wide', on && wide); if (!on) { this.drop(); return; }
    const up = wide ? min((H - 20) / 729, 1.1) : min(.8 * W / 340, (H - 196) / 729, 1.15), side = wide ? cl(H * .60 / 729, .26, .5) : cl(W * .33 / 340, .3, .5); s.setProperty('--up', up.toFixed(4)); s.setProperty('--side', side.toFixed(4)); s.setProperty('--sw', `${340 * side | 0}px`); s.setProperty('--sh', `${729 * side | 0}px`);
  },
  /** The whole screen, without the browser's bars: only on phones and tablets, and only while something is being tapped. Where a browser can't (iPhones), it stays as it is. */
  full() { const e = document.documentElement, go = e.requestFullscreen || e.webkitRequestFullscreen; if (!go || !matchMedia('(pointer:coarse)').matches || document.fullscreenElement || document.webkitFullscreenElement) return; try { go.call(e, {navigationUI: 'hide'})?.catch?.(() => {}); } catch {} },
  drop() { this.x = this.y = 0; if (!this.on) this.back = false; this.fast = false; this.id = null; if (this.stick) { this.stick.classList.remove('held', 'fast'); this.stick.style.cssText = ''; } },
  /** The joystick: it stays where it is, wherever in its corner the thumb lands. All the way out and beyond, they hurry. */
  pull() {
    const s = this.stick, move = e => { const r = this.R, dx = e.clientX - this.at[0], dy = e.clientY - this.at[1], l = hypot(dx, dy) || 1, k = min(1, max(0, l / r - .14) / .86); this.x = dx / l * k; this.y = -dy / l * k; this.fast = l > r * 1.5; s.classList.toggle('fast', this.fast); const q = min(l, r) / l; s.style.setProperty('--x', `${(dx * q).toFixed(1)}px`); s.style.setProperty('--y', `${(dy * q).toFixed(1)}px`); };
    s.onpointerdown = e => { if (this.id != null) return; e.preventDefault(); this.id = e.pointerId; try { s.setPointerCapture(e.pointerId); } catch {} const b = s.firstChild.getBoundingClientRect(); this.at = [b.left + b.width / 2, b.top + b.height / 2]; s.classList.add('held'); this.w.walk(); move(e); };
    s.onpointermove = e => { if (e.pointerId === this.id) move(e); }; s.onpointerup = s.onpointercancel = s.onlostpointercapture = e => { if (e.pointerId === this.id) this.drop(); };
  },
};
