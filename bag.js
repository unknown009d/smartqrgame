'use strict';
// Right-hand held items with free 360° inspection on right-click / E (no I key needed),
// and a GTA V / VI-style radial inventory wheel on Tab (hold-flick-release OR tap-click/arrows).
// Flat readable items (note, campus papers, Dipu's ID card) render in crisp CSS 3D inside #held-right;
// sculptural items (coffee, key, charger) render in real WebGL 3D inside the painted right hand (#hand3d).
// Left hand always keeps the white cane. Story flags stay synced (Hostel.card, Folk.errand, Trap.has, Trap.plugged).
const Bag = {
  on: false, held: '', last: '', coffee: false,
  hasNote: false, noteNight: false, papers: new Map(), paperOrder: [], paperIdx: 0,
  raised: false, raiseK: 0, yaw: 0, pitch: 0, tyaw: 0, tpitch: 0, dragging: false,
  wheelMode: '', tabAt: 0, aimX: 0, aimY: 0, hoverIdx: 0, slots: [],
  el: null, btn: null, rightEl: null, stageEl: null, objEl: null, tipEl: null, hand3dEl: null,
  tex: new Map(), gl: null, told: false,
  ITEMS: {
    note: {name: 'Your note', note: 'From your desk'},
    card: {name: 'Dipu’s ID card', note: 'Hostel card · Room 7'},
    coffee: {name: 'Hot coffee', note: 'Hot cup from the pantry'},
    key: {name: 'Main Gate key', note: 'Spare brass key'},
    charger: {name: 'Phone charger', note: 'Keeps the phone alive'},
  },
  LABEL: {note: 'note', card: 'ID card', coffee: 'coffee', key: 'key', charger: 'charger'},

  is3d(id = this.held) { return id === 'coffee' || id === 'key' || id === 'charger'; },

  /** Lookup display metadata for any carried or wheel item ID. */
  meta(id) {
    if (id === 'phone') return {name: 'Phone', note: 'SmartQrNav'};
    if (id === 'empty') return {name: 'Empty hand', note: 'Put away what you’re holding'};
    if (id?.startsWith('paper:')) {
      const p = this.papers.get(id);
      const first = (p?.t || '').replace(/~~/g, '').split('\n').map(s => s.trim()).find(Boolean) || 'Note';
      const name = p?.who || (first.length > 24 ? first.slice(0, 23).trimEnd() + '…' : first);
      return {name, note: 'Campus note'};
    }
    return this.ITEMS[id] || {name: id, note: ''};
  },

  /** Compact hand-inked SVG icons for the radial wheel slices. */
  iconSvg(id, ink = '#f4efe6') {
    if (id === 'phone') return `<svg viewBox="0 0 36 36" width="32" height="32"><rect x="10" y="4" width="16" height="28" rx="3.2" fill="#211e2c" stroke="${ink}" stroke-width="2.4"/><rect x="12.5" y="7" width="11" height="19" rx="1.5" fill="#6b52b8"/><circle cx="18" cy="29" r="1.2" fill="${ink}"/></svg>`;
    if (id === 'empty') return `<svg viewBox="0 0 36 36" width="32" height="32" fill="none" stroke="${ink}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 18V9.5a2 2 0 1 1 4 0V16M16 15V7.5a2 2 0 1 1 4 0V15M20 15V9.5a2 2 0 1 1 4 0V18M24 16V12.5a2 2 0 1 1 4 0V21a9 9 0 0 1-9 9h-2a8 8 0 0 1-8-8v-4a2 2 0 1 1 3 0"/></svg>`;
    if (id === 'note' || id === 'papers' || id?.startsWith('paper:')) return `<svg viewBox="0 0 36 36" width="32" height="32"><rect x="7" y="4" width="22" height="28" rx="2.5" fill="#dfe9f2" stroke="#181310" stroke-width="2.4"/><path d="M11 11h14M11 16h14M11 21h10M11 26h12" stroke="#2b3a54" stroke-width="2" stroke-linecap="round"/></svg>`;
    if (id === 'card') return `<svg viewBox="0 0 36 36" width="32" height="32"><path d="M12 2l6 6 6-6" fill="none" stroke="#2f6fb0" stroke-width="2.5"/><rect x="8" y="8" width="20" height="24" rx="3" fill="#f3ecdb" stroke="#181310" stroke-width="2.3"/><rect x="9" y="9" width="18" height="6" fill="#1f5182"/><circle cx="14.5" cy="20.5" r="3" fill="#8f5932"/><path d="M20 19h5M20 23h5M11.5 27h13" stroke="#181310" stroke-width="1.8" stroke-linecap="round"/></svg>`;
    if (id === 'coffee') return `<svg viewBox="0 0 36 36" width="32" height="32"><path d="M10 11h16l-2 21H12z" fill="#f2ead8" stroke="#181310" stroke-width="2.3" stroke-linejoin="round"/><path d="M11 17h14l-1 9H12z" fill="#a36e42" stroke="#181310" stroke-width="2"/><path d="M8 11h20l-1-4H9z" fill="#322c2a" stroke="#181310" stroke-width="2.2"/></svg>`;
    if (id === 'key') return `<svg viewBox="0 0 36 36" width="32" height="32"><g transform="rotate(-35 18 18)"><circle cx="18" cy="10" r="6" fill="#d8a62c" stroke="#181310" stroke-width="2.2"/><circle cx="18" cy="10" r="2.2" fill="#14323a"/><rect x="16" y="16" width="4" height="15" rx="1" fill="#d8a62c" stroke="#181310" stroke-width="2"/><path d="M20 24h4v3h-2v2h3v2h-5z" fill="#b88416" stroke="#181310" stroke-width="1.6"/></g></svg>`;
    return `<svg viewBox="0 0 36 36" width="32" height="32"><rect x="13" y="4" width="3" height="7" rx="1" fill="#b6bec4" stroke="#181310" stroke-width="1.6"/><rect x="20" y="4" width="3" height="7" rx="1" fill="#b6bec4" stroke="#181310" stroke-width="1.6"/><rect x="8" y="10" width="20" height="16" rx="3.5" fill="#f2f3f5" stroke="#181310" stroke-width="2.3"/><path d="M18 26c0 5 6 6 8 2" fill="none" stroke="#edeef0" stroke-width="2.8" stroke-linecap="round"/></svg>`;
  },

  /** Escape HTML safely for note/paper text rendered inside the 3D right-hand face. */
  esc(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  },

  /** Format Lore ~~strikethrough~~ text cleanly as HTML. */
  richText(s) {
    return this.esc(s).split('~~').map((part, i) => i % 2 ? `<s>${part}</s>` : part).join('');
  },

  /** Render flat crisp CSS 3D HTML for readable items (notes, campus papers, Dipu's ID card). */
  build3d(id) {
    if (id === 'note' || id?.startsWith('paper:')) {
      const isMy = id === 'note';
      const p = isMy ? null : this.papers.get(id);
      const night = isMy && (this.noteNight || (typeof Haunt !== 'undefined' && Haunt.on));
      const who = isMy ? (typeof Lore !== 'undefined' ? Lore.NOTE_WHO : '') : (p?.who || '');
      const raw = isMy
        ? (typeof Lore !== 'undefined' ? Lore.NOTE_DAY + (night ? Lore.NOTE_NIGHT_ADD : '') : '')
        : (p?.t || '');
      const col = isMy ? '#dfe9f2' : (p?.c || '#ece6d6');
      const backNote = night ? `<div class="hr-night-mark">03:03 · don’t look back</div>` : '';
      return `<div class="hr-note" style="--sheet:${this.esc(col)}">
        <div class="hr-edge" style="transform:translateZ(0px)"></div>
        <div class="hr-face hr-front">${who ? `<p class="hr-who">${this.esc(who)}</p>` : ''}<p class="hr-body">${this.richText(raw)}</p></div>
        <div class="hr-face hr-back">
          <div class="hr-bleed">${this.esc(raw.replace(/~~/g, '').slice(0, 210))}</div>
          ${backNote}
        </div>
      </div>`;
    }
    if (id === 'card') {
      return `<div class="hr-card">
        <svg class="hr-lanyard" viewBox="0 0 150 112" aria-hidden="true">
          <path d="M18 0 C32 42 54 78 68 92 M132 0 C118 42 96 78 82 92" fill="none" stroke="#181310" stroke-width="14" stroke-linecap="round"/>
          <path d="M18 0 C32 42 54 78 68 92 M132 0 C118 42 96 78 82 92" fill="none" stroke="#2f6fb0" stroke-width="8" stroke-linecap="round"/>
          <rect x="60" y="84" width="30" height="24" rx="5" fill="#9fb0bd" stroke="#181310" stroke-width="3.6"/>
        </svg>
        <div class="hr-edge" style="transform:translateZ(0px)"></div>
        <div class="hr-face hr-front">
          <div class="hr-band">XIELIT<small>HOSTEL IDENTITY</small></div>
          <div class="hr-mid">
            <div class="hr-pic">
              <svg viewBox="0 0 100 120" width="100%" height="100%">
                <rect width="100" height="120" fill="#d3dce2"/>
                <path d="M12 120 Q12 80 50 80 Q88 80 88 120 Z" fill="#d8a62c" stroke="#181310" stroke-width="3.5"/>
                <circle cx="50" cy="48" r="24" fill="#9b6339" stroke="#181310" stroke-width="3.5"/>
                <path d="M26 44 Q28 18 50 18 Q72 18 74 44 Q64 32 50 32 Q36 32 26 44 Z" fill="#1b1817" stroke="#181310" stroke-width="2.5"/>
                <circle cx="42" cy="50" r="2.6" fill="#181310"/><circle cx="58" cy="50" r="2.6" fill="#181310"/>
                <path d="M43 60 Q50 64 57 60" fill="none" stroke="#181310" stroke-width="2.6" stroke-linecap="round"/>
              </svg>
            </div>
            <div class="hr-name">DIPU</div>
            <div class="hr-sub">Hostel Resident</div>
            <span class="hr-room">Room 7</span>
          </div>
          <div class="hr-foot"><span>ID XLT-H-007</span><span>VALID</span></div>
        </div>
        <div class="hr-face hr-back">
          <div class="hr-rules">
            <b>Hostel Identity Card</b>
            Return to Warden’s desk if found.<br>
            Gate curfew: 9:30 PM sharp.<br>
            Keep card visible on entry.
          </div>
          <div class="hr-scribble">There are only six rooms.</div>
          <div>
            <div class="hr-barcode"></div>
            <div class="hr-code">007 · 0313 · 06</div>
          </div>
        </div>
      </div>`;
    }
    return '';
  },

  /** Build DOM nodes once on first init. */
  init(w) {
    this.w = w;
    this.rightEl = document.getElementById('right');
    this.stageEl = document.getElementById('held-right');
    this.objEl = document.getElementById('held-obj');
    this.tipEl = document.getElementById('item-tip');
    this.hand3dEl = document.getElementById('hand3d');

    const el = this.el = document.createElement('div');
    el.id = 'bag'; el.hidden = true; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Item wheel');
    el.addEventListener('pointerdown', e => { if (e.target === el) this.close(false); });
    el.addEventListener('wheel', e => {
      if (!this.on) return;
      const cur = this.slots[this.hoverIdx];
      if (cur?.id === 'papers' && this.paperOrder.length > 1) {
        e.preventDefault();
        this.cyclePaper(e.deltaY > 0 ? 1 : -1);
      }
    }, {passive: false});
    document.body.append(el);

    const b = this.btn = document.createElement('button');
    b.id = 'bag-btn'; b.className = 'card'; b.hidden = true; b.setAttribute('aria-label', 'Open item wheel');
    b.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.5"/><path d="M12 3v5.5M12 15.5V21M3 12h5.5M15.5 12H21"/></svg>';
    b.onclick = e => { e.stopPropagation(); b.blur(); this.toggle(); };
    document.body.append(b);

    // Direct pointer/touch drag rotation for flat CSS 3D items (#held-right).
    if (this.stageEl) {
      let lx = 0, ly = 0;
      this.stageEl.addEventListener('pointerdown', e => {
        if (!this.held || this.is3d() || !this.raised || e.button) return;
        this.dragging = true; lx = e.clientX; ly = e.clientY;
        this.stageEl.classList.add('dragging');
        try { this.stageEl.setPointerCapture(e.pointerId); } catch {}
        e.stopPropagation();
      });
      this.stageEl.addEventListener('pointermove', e => {
        if (!this.dragging) return;
        const dx = e.clientX - lx, dy = e.clientY - ly; lx = e.clientX; ly = e.clientY;
        this.tyaw += dx * .48;
        this.tpitch = cl(this.tpitch - dy * .36, -58, 58);
      });
      const stop = () => { this.dragging = false; this.stageEl?.classList.remove('dragging'); };
      this.stageEl.addEventListener('pointerup', stop);
      this.stageEl.addEventListener('pointercancel', stop);
    }
  },

  /** Everything currently carried, derived from real story state. */
  list() {
    const out = [];
    if (this.hasNote) out.push('note');
    if (typeof Hostel !== 'undefined' && Hostel.card === 'have') out.push('card');
    if (this.coffee || typeof Folk !== 'undefined' && Folk.errand === 'carry') out.push('coffee');
    if (typeof Trap !== 'undefined' && Trap.on && Trap.has) out.push('key');
    if (typeof Trap !== 'undefined' && Trap.on && Trap.plugged) out.push('charger');
    for (const pid of this.paperOrder) if (this.papers.has(pid)) out.push(pid);
    if (this.held && !out.includes(this.held)) {
      this.held = '';
      this.paintHand();
    }
    if (this.last && !out.includes(this.last)) this.last = '';
    return out;
  },
  has(id) { return this.list().includes(id); },
  hasPaper(n) { return this.papers.has('paper:' + n); },
  isReading() { return !!(this.held && (this.held === 'note' || this.held.startsWith('paper:')) && this.raised); },

  /** Pick up or equip an item in the right hand. */
  take(id, opts = {}) {
    if (!id || (!this.ITEMS[id] && !this.papers.has(id))) return;
    if (id === 'coffee') this.coffee = true;
    this.held = id; this.last = id;
    this.yaw = this.pitch = this.tyaw = this.tpitch = 0;
    this.paintHand(); this.syncBtn();
    if (this.on) this.render();
    if (opts.raise) this.w?.raise?.(true);
    if (!this.told) {
      this.told = true;
      this.w?.hint(typeof Pad !== 'undefined' && Pad.on ? 'Press Y for item wheel · Right-click/E to inspect.' : 'Tab opens item wheel · Right-click or E lifts & rotates.', 5.5);
    }
  },
  takeNote(night = false) {
    this.hasNote = true; this.noteNight = !!night;
    this.take('note', {raise: true});
  },
  takePaper(p) {
    if (!p) return;
    const id = 'paper:' + p.n;
    this.papers.set(id, p);
    if (!this.paperOrder.includes(id)) this.paperOrder.push(id);
    this.paperIdx = this.paperOrder.indexOf(id);
    this.take(id, {raise: true});
  },

  /** Switch right hand back to the phone. */
  equipPhone() {
    this.held = '';
    this.yaw = this.pitch = this.tyaw = this.tpitch = 0;
    this.raised = false; this.raiseK = 0;
    document.body.classList.remove('holstered');
    this.w?.unpocket?.();
    this.paintHand(); this.syncBtn();
    if (this.on) this.render();
  },

  /** Stow any item and holster/pocket the phone (Empty hand). */
  unequipAll() {
    if (this.held) this.last = this.held;
    this.held = '';
    this.yaw = this.pitch = this.tyaw = this.tpitch = 0;
    this.raised = false; this.raiseK = 0;
    this.w?.raise?.(false);
    document.body.classList.add('holstered');
    this.w?.pocket?.(true);
    this.paintHand(); this.syncBtn();
    if (this.on) this.render();
  },

  /** Remove an item (given away or dropped). */
  drop(id) {
    if (id === 'coffee') this.coffee = false;
    if (id === 'note') this.hasNote = false;
    if (id?.startsWith('paper:')) {
      this.papers.delete(id);
      this.paperOrder = this.paperOrder.filter(x => x !== id);
    }
    if (this.held === id) { this.held = ''; this.raised = false; this.raiseK = 0; this.yaw = this.pitch = this.tyaw = this.tpitch = 0; }
    if (this.last === id) this.last = '';
    this.paintHand(); this.syncBtn();
    if (this.on) this.render();
  },
  clear() {
    this.coffee = false; this.hasNote = false; this.noteNight = false;
    this.papers.clear(); this.paperOrder = []; this.paperIdx = 0;
    this.held = ''; this.last = ''; this.raised = false; this.raiseK = 0;
    this.yaw = this.pitch = this.tyaw = this.tpitch = 0;
    document.body.classList.remove('holstered');
    this.paintHand(); this.syncBtn();
    if (this.on) this.render();
  },

  /** B key: swap between held item and Phone. */
  stow() {
    if (this.held) { this.last = this.held; this.equipPhone(); this.w?.hint('Switched to phone.', 2.2); return true; }
    const all = this.list();
    const next = this.last && all.includes(this.last) ? this.last : all[0];
    if (!next) { this.w?.hint('Nothing else carried.', 2.2); return false; }
    this.take(next);
    return true;
  },

  /** Equip any slot ID from the wheel (clicking the currently equipped item unpicks it). */
  equip(id) {
    if (id === 'phone') {
      if (!this.held && !this.w?.isAway?.() && !Sprint.dropped?.phone) { this.unequipAll(); return; }
      this.equipPhone(); return;
    }
    if (id === 'empty') { this.unequipAll(); return; }
    if (id === 'papers') {
      const pid = this.paperOrder[this.paperIdx % max(1, this.paperOrder.length)];
      if (pid) this.equip(pid);
      return;
    }
    if (!this.has(id)) return;
    if (this.held === id) { this.last = id; this.equipPhone(); }
    else { this.take(id); }
  },

  // ---- Raise & free 360° rotation ----
  setRaised(on) {
    const now = !!on && !!this.held;
    if (now === this.raised) return;
    this.raised = now;
    if (this.tipEl) {
      this.tipEl.hidden = !now;
      if (now) this.tipEl.textContent = typeof Touch !== 'undefined' && Touch.on
        ? 'Drag to rotate · Tap ↓ to lower'
        : 'Move mouse to rotate · E / Right-click to lower · Tab for wheel';
    }
    if (!now) { this.dragging = false; this.stageEl?.classList.remove('dragging'); }
  },

  turn(dt, mouse) {
    if (!this.held) { this.raiseK = 0; return; }
    this.raiseK += ((this.raised ? 1 : 0) - this.raiseK) * min(1, dt * 11);
    if (this.raised && !this.on && !(typeof Pause !== 'undefined' && Pause.on) && !(typeof Desk !== 'undefined' && Desk.on)) {
      if (mouse && (mouse.x || mouse.y)) {
        this.tyaw += mouse.x * 115;
        this.tpitch = cl(this.tpitch - mouse.y * 90, -58, 58);
        mouse.x = 0; mouse.y = 0;
      }
    } else {
      const k = min(1, dt * 10);
      this.tyaw += (0 - this.tyaw) * k;
      this.tpitch += (0 - this.tpitch) * k;
      if (abs(this.tyaw) < .05) this.tyaw = 0;
      if (abs(this.tpitch) < .05) this.tpitch = 0;
    }
    const damp = min(1, dt * 16);
    this.yaw += (this.tyaw - this.yaw) * damp;
    this.pitch += (this.tpitch - this.pitch) * damp;
    if (!this.is3d() && this.objEl) {
      this.objEl.style.transform = `rotateX(${this.pitch.toFixed(2)}deg) rotateY(${this.yaw.toFixed(2)}deg)`;
      if (this.rightEl) {
        const a = abs(((this.yaw % 360) + 540) % 360 - 180);
        const amt = max(a, abs(this.pitch) * 1.4);
        const turned = this.raised ? cl((amt - 8) / 18, 0, 1) : 0;
        const backturn = this.raised ? cl((amt - 10) / 20, 0, 1) : 0;
        this.rightEl.style.setProperty('--turned', turned.toFixed(3));
        this.rightEl.style.setProperty('--backturn', backturn.toFixed(3));
      }
    }
  },

  nudge(dir) {
    if (!this.held || !this.raised) return;
    if (dir === 'left') this.tyaw -= 18;
    else if (dir === 'right') this.tyaw += 18;
    else if (dir === 'up') this.tpitch = cl(this.tpitch + 14, -58, 58);
    else if (dir === 'down') this.tpitch = cl(this.tpitch - 14, -58, 58);
  },

  paintHand() {
    const hasItem = !!this.held;
    const d3 = this.is3d();
    document.body.classList.toggle('holding-item', hasItem);
    document.body.classList.toggle('holding-3d', d3);
    if (hasItem) document.body.classList.remove('holstered');
    if (d3) this.raiseK = this.raised ? 1 : 0;
    if (this.rightEl && (!hasItem || d3)) {
      this.rightEl.style.setProperty('--turned', '0');
      this.rightEl.style.setProperty('--backturn', '0');
    }
    if (this.stageEl) this.stageEl.hidden = !hasItem || d3;
    if (this.objEl) {
      this.objEl.innerHTML = hasItem && !d3 ? this.build3d(this.held) : '';
      this.objEl.style.transform = `rotateX(${this.pitch.toFixed(2)}deg) rotateY(${this.yaw.toFixed(2)}deg)`;
    }
    if (this.hand3dEl) this.hand3dEl.hidden = !d3;
    if (!hasItem && this.tipEl) this.tipEl.hidden = true;
  },

  syncBtn() {
    if (!this.btn) return;
    this.btn.hidden = this.list().length === 0;
  },

  /** Called each frame from main.js to keep carried items synced. */
  draw() {
    this.list(); this.syncBtn();
  },

  /** Lazily build and cache crisp canvas decals for WebGL 3D items (key tag, charger mark). */
  decalTex(key, gl, drawFn) {
    if (this.gl !== gl) { this.tex.clear(); this.gl = gl; }
    let t = this.tex.get(key); if (t) return t;
    const c = document.createElement('canvas'); c.width = 256; c.height = 256;
    drawFn(c.getContext('2d'), 256, 256);
    t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    gl.generateMipmap(gl.TEXTURE_2D);
    for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
    this.tex.set(key, t); return t;
  },

  /** Render sculptural items (coffee, key, charger) in real WebGL 3D synced to the painted right hand (#hand3d). */
  draw3d(r, p, cam) {
    const h3 = this.hand3dEl;
    const id = this.held;
    if (!this.is3d(id) || !p || !cam?.eye) { if (h3) h3.hidden = true; return; }
    const pitch = cam.pitch ?? .13, k = cl((pitch - .13) / .82, 0, 1);
    const rk = sm(this.raiseK);
    const calm = typeof Haunt !== 'undefined' && Haunt.calm;
    const bob = (1 - rk) * (calm ? 0 : (p.go || 0) * (.008 * abs(cos((p.gait || 0) * PI / .72)) - .004));
    const sway = (1 - rk) * (calm ? 0 : (p.go || 0) * .007 * sin((p.gait || 0) * PI / 1.44));
    const isCoffee = id === 'coffee';

    // Resting position peeks up from bottom-right; looking down reveals the round lid; right-click raises full-size.
    const cx = mix(isCoffee ? .125 + sway : .128 + sway, 0, rk);
    const cy = mix(isCoffee ? mix(-.172, -.096, k) + bob : mix(-.148, -.098, k) + bob, isCoffee ? -.012 : -.008, rk);
    const cz = mix(.268, isCoffee ? .240 : .235, rk);
    const sc = mix(isCoffee ? 1.05 : .95, isCoffee ? 1.32 : 1.38, rk);

    // Keep coffee cup upright against gravity when looking down; free 360° mouse rotation when raised.
    const rx0 = isCoffee ? (-pitch * .78 + .04) : -.18;
    const rx = mix(rx0, this.pitch * RAD, rk);
    const ry = this.yaw * RAD;

    const e = cam.eye, R = cam.r, U = cam.u, F = cam.f;
    const ctr = [
      e[0] + cx * R[0] + cy * U[0] + cz * F[0],
      e[1] + cx * R[1] + cy * U[1] + cz * F[1],
      e[2] + cx * R[2] + cy * U[2] + cz * F[2],
    ];
    // Orthonormal local basis (X right, Y up, Z toward camera) rotated by yaw (ry) then pitch (rx).
    const cyw = cos(ry), syw = sin(ry), cpx = cos(rx), spx = sin(rx);
    const mix3 = (a, b, ca, cb) => [a[0] * ca + b[0] * cb, a[1] * ca + b[1] * cb, a[2] * ca + b[2] * cb];
    const bZ = [-F[0], -F[1], -F[2]];
    const X = mix3(R, bZ, cyw, -syw);
    const Z0 = mix3(R, bZ, syw, cyw);
    const Y = mix3(U, Z0, cpx, -spx);
    const Z = mix3(U, Z0, spx, cpx);

    const pt = (lx, ly, lz) => [
      ctr[0] + sc * (lx * X[0] + ly * Y[0] + lz * Z[0]),
      ctr[1] + sc * (lx * X[1] + ly * Y[1] + lz * Z[1]),
      -(ctr[2] + sc * (lx * X[2] + ly * Y[2] + lz * Z[2])),
    ];
    const rise = p.y ?? 0;
    const box = (lx, ly, lz, sx, sy, sz, col) => {
      const a = sc * sx, b = sc * sy, c = sc * sz, ly0 = ly - .5 * sy;
      const o = [
        ctr[0] + sc * (lx * X[0] + ly0 * Y[0] + lz * Z[0]),
        ctr[1] + sc * (lx * X[1] + ly0 * Y[1] + lz * Z[1]),
        ctr[2] + sc * (lx * X[2] + ly0 * Y[2] + lz * Z[2]),
      ];
      r.put(r.block, [
        X[0] * a, X[1] * a, X[2] * a, 0,
        Y[0] * b, Y[1] * b, Y[2] * b, 0,
        Z[0] * c, Z[1] * c, Z[2] * c, 0,
        o[0], o[1], o[2], 1,
      ], [a * a, b * b, c * c], col);
    };
    const decal = (key, w, h, lx, ly, lz, flipBack, drawFn) => {
      if (!r.quad || !r.gl || !r.lit?.u) return;
      const gl = r.gl, {u} = r.lit;
      const t = this.decalTex(key, gl, drawFn);
      // r.quad's UV runs +X -> -X, so flip front (+Z) with -1 and keep back (-Z) at +1 for forward-readable text.
      const sx = w * sc, sy = h * sc, sgn = flipBack ? 1 : -1;
      const o = [
        ctr[0] + sc * (lx * X[0] + ly * Y[0] + lz * Z[0]),
        ctr[1] + sc * (lx * X[1] + ly * Y[1] + lz * Z[1]) + rise,
        ctr[2] + sc * (lx * X[2] + ly * Y[2] + lz * Z[2]),
      ];
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.uniformMatrix4fv(u.model, false, new Float32Array([
        X[0] * sx * sgn, X[1] * sx * sgn, X[2] * sx * sgn, 0,
        Y[0] * sy, Y[1] * sy, Y[2] * sy, 0,
        Z[0] * sgn, Z[1] * sgn, Z[2] * sgn, 0,
        o[0], o[1], o[2], 1,
      ]));
      gl.uniform3f(u.stretch, 1, 1, 1); gl.uniform4f(u.paint, 0, 0, 0, 0);
      gl.bindVertexArray(r.quad.vao); gl.drawArrays(gl.TRIANGLES, 0, r.quad.n);
      gl.bindTexture(gl.TEXTURE_2D, r.sheet);
    };

    r.rise = rise;
    if (isCoffee) {
      // Tapered cream lower cup, cardboard heat sleeve + accent band, dark snap-on lid rim + dome + sip spout.
      r.bar(pt(0, -.068, 0), pt(0, -.042, 0), .033 * sc, [.90, .86, .77], .033 * sc);
      r.bar(pt(0, -.045, 0), pt(0, -.020, 0), .038 * sc, [.91, .87, .78], .038 * sc);
      r.bar(pt(0, -.026, 0), pt(0, .024, 0), .044 * sc, [.56, .35, .20], .044 * sc);
      r.bar(pt(0, -.006, 0), pt(0, .009, 0), .0448 * sc, [.69, .48, .30], .0448 * sc);
      r.bar(pt(0, .022, 0), pt(0, .048, 0), .047 * sc, [.93, .89, .80], .047 * sc);
      r.bar(pt(0, .046, 0), pt(0, .060, 0), .052 * sc, [.16, .14, .13], .052 * sc);
      r.bar(pt(0, .059, 0), pt(0, .072, 0), .046 * sc, [.22, .20, .19], .046 * sc);
      r.bar(pt(-.011, .074, -.026), pt(.011, .074, -.026), .0065 * sc, [.09, .08, .08], .0065 * sc);
      r.bar(pt(-.002, .073, .016), pt(.002, .073, .016), .0025 * sc, [.09, .08, .08], .0025 * sc);
    } else if (id === 'key') {
      const gold = [.84, .63, .16], darkGold = [.74, .53, .13], tag = [.92, .88, .78], metal = [.46, .48, .52];
      const torus = (cx_, cy_, cz_, rx_, ry_, tilt, segs, thick, col) => {
        const ct = cos(tilt), st = sin(tilt), ptAt = i => {
          const a = (i / segs) * PI * 2, u = cos(a) * rx_, v = sin(a) * ry_;
          return pt(cx_ + u * ct, cy_ + v, cz_ + u * st);
        };
        let p0 = ptAt(0);
        for (let i = 1; i <= segs; i++) {
          const p1 = ptAt(i);
          r.bar(p0, p1, thick, col);
          r.orb(p0[0], p0[1], p0[2], thick, thick, col);
          p0 = p1;
        }
      };
      // Smooth continuous brass bow ring (sphere joints eliminate cylinder V-notches).
      torus(0, .036, 0, .021, .021, 0, 24, .0048 * sc, gold);
      // Collar, shaft & two notched teeth.
      r.bar(pt(0, .018, 0), pt(0, .011, 0), .0076 * sc, darkGold);
      r.bar(pt(0, .016, 0), pt(0, -.062, 0), .0058 * sc, [.86, .65, .18]);
      r.orb(...pt(0, -.062, 0), .0056 * sc, .0056 * sc, [.86, .65, .18]);
      box(.013, -.036, 0, .017, .010, .005, darkGold);
      box(.016, -.053, 0, .022, .011, .005, darkGold);
      // Circular steel split-ring loop threading through both the bow rim (.015, .021) and tag hole (.036, -.008).
      torus(.025, .009, .002, .018, .019, .24, 18, .0019 * sc, metal);
      // Cream tag centered at (.036, -.026, .004); local-Y box keeps front/back decals flush at any angle.
      box(.036, -.026, .004, .038, .052, .004, tag);
      decal('keyFront', .036, .050, .036, -.026, .0066, false, (g, w, h) => {
        g.fillStyle = '#efe6d2'; g.fillRect(0, 0, w, h);
        g.fillStyle = '#22282d'; g.beginPath(); g.arc(w / 2, 34, 14, 0, PI * 2); g.fill();
        g.fillStyle = '#23314c'; g.textAlign = 'center'; g.font = '700 44px Hind,sans-serif';
        g.fillText('MAIN', w / 2, 118); g.fillText('GATE', w / 2, 166);
        g.font = '600 22px Hind,sans-serif'; g.fillStyle = '#4f5e6e'; g.fillText('SPARE #02', w / 2, 214);
      });
      decal('keyBack', .036, .050, .036, -.026, .0014, true, (g, w, h) => {
        g.fillStyle = '#efe6d2'; g.fillRect(0, 0, w, h);
        g.fillStyle = '#22282d'; g.beginPath(); g.arc(w / 2, 34, 14, 0, PI * 2); g.fill();
        g.fillStyle = '#6a281f'; g.textAlign = 'center'; g.font = '700 36px Hind,sans-serif';
        g.fillText('DO NOT', w / 2, 118); g.fillText('LOSE', w / 2, 160);
        g.font = '600 20px Hind,sans-serif'; g.fillStyle = '#5a433e'; g.fillText('GUARD ROOM', w / 2, 212);
      });
    } else {
      // Sleek matte white phone charger brick centered at y = .008 (spans y -.023 .. +.039, z -.013 .. +.013).
      box(0, .008, 0, .044, .062, .026, [.94, .95, .96]);
      box(0, .039, 0, .039, .005, .022, [.89, .90, .92]);
      // Subtle bottom strain-relief collar & recessed USB-C port.
      box(0, -.024, 0, .016, .006, .010, [.78, .80, .83]);
      box(0, -.028, 0, .010, .002, .004, [.18, .20, .24]);
      // Tiny green power LED dot on the front face.
      r.bar(pt(.012, .028, .0132), pt(.012, .028, .0142), .0018 * sc, [.22, .92, .42]);
      // Two slim cylindrical plug prongs emerging symmetrically from the top face with insulated collars.
      for (const sd of [-1, 1]) {
        r.bar(pt(sd * .0095, .040, 0), pt(sd * .0095, .046, 0), .0042 * sc, [.22, .24, .28]);
        r.bar(pt(sd * .0095, .046, 0), pt(sd * .0095, .062, 0), .0025 * sc, [.80, .83, .86]);
      }
      // Smooth 24-segment slim coiled white cable hanging neatly below the USB-C port.
      const N = 24;
      let prev = [0, -.028, 0];
      for (let i = 1; i <= N; i++) {
        const t = i / N, a = t * PI * 2.15 - PI * .5;
        const rad = mix(.016, .019, sin(t * PI));
        const pCur = [cos(a) * rad, -.048 + sin(a) * .014 - t * .008, sin(t * PI * 2) * .004];
        r.bar(pt(...prev), pt(...pCur), .0023 * sc, [.91, .92, .94]);
        prev = pCur;
      }
      // Small white USB-C tip at the end of the cable.
      r.bar(pt(...prev), pt(prev[0] + .006, prev[1] + .003, prev[2]), .0034 * sc, [.84, .86, .89]);
      // Handwritten "0313" flush & centered on the back face of the brick (y = .008, z = -.0136).
      decal('chgBack', .038, .048, 0, .008, -.0136, true, (g, w, h) => {
        g.fillStyle = '#eceff2'; g.fillRect(0, 0, w, h);
        g.save(); g.translate(w / 2, h / 2 + 8); g.rotate(-.08);
        g.fillStyle = '#1b1f29'; g.textAlign = 'center'; g.font = '700 68px "Segoe Print","Bradley Hand",cursive';
        g.fillText('0313', 0, 0); g.restore();
      });
    }

    // Project real painted right hand (#hand3d) onto wide WebGL items; skip for narrow key so fingertips never float detached.
    if (h3 && id === 'key') { h3.hidden = true; }
    else if (h3 && typeof Renderer !== 'undefined' && typeof document !== 'undefined') {
      const stage = document.getElementById('stage');
      const sr = stage?.getBoundingClientRect?.();
      if (sr && sr.width > 0) {
        const gripR = isCoffee ? .044 : .021;
        const gripY = isCoffee ? -.004 : -.008;
        const pL = Renderer.project(cam, ...pt(-gripR, gripY, 0));
        const pR = Renderer.project(cam, ...pt(gripR, gripY, 0));
        if (pL && pR && pL[2] > .05 && pR[2] > .05) {
          const xL = sr.left + (pL[0] + 1) / 2 * sr.width, yL = sr.top + (1 - pL[1]) / 2 * sr.height;
          const xR = sr.left + (pR[0] + 1) / 2 * sr.width, yR = sr.top + (1 - pR[1]) / 2 * sr.height;
          const wPx = max(64, hypot(xR - xL, yR - yL));
          const cxPx = (xL + xR) / 2, cyPx = (yL + yR) / 2;
          const a = abs(((this.yaw % 360) + 540) % 360 - 180);
          const turned = this.raised ? cl((max(a, abs(this.pitch) * 1.4) - 6) / 18, 0, 1) : 0;
          const lookFade = (1 - rk) * cl((k - .25) / .50, 0, 1);
          const op = cl(1 - max(rk * 1.4, turned, lookFade), 0, 1);
          h3.style.width = `${wPx.toFixed(1)}px`;
          h3.style.transform = `translate(${(cxPx - wPx / 2).toFixed(1)}px,${(cyPx - wPx * mix(.84, .68, k)).toFixed(1)}px)`;
          h3.style.opacity = op.toFixed(3);
          h3.hidden = op < .02;
        } else h3.hidden = true;
      }
    }
  },

  // ---- GTA V / VI-style Radial Inventory Wheel ----
  buildSlots() {
    const phoneDropped = typeof Sprint !== 'undefined' && !!Sprint.dropped?.phone;
    const isAway = !!this.w?.isAway?.();
    const out = [{
      id: 'phone',
      name: 'Phone',
      note: phoneDropped ? 'Dropped on the ground' : isAway ? 'In pocket · Select to open' : 'SmartQrNav',
      disabled: phoneDropped,
      equipped: !this.held && !isAway && !phoneDropped,
    }];
    const carried = this.list();
    for (const id of carried) {
      if (id.startsWith('paper:')) continue;
      const m = this.meta(id);
      const note = id === 'coffee' && typeof Folk !== 'undefined' && (Folk.errand === 'coffee' || Folk.errand === 'carry') ? 'For Tuli · Reception' : m.note;
      out.push({id, name: m.name, note, equipped: this.held === id});
    }
    if (this.paperOrder.length <= 2) {
      for (const pid of this.paperOrder) {
        if (!this.papers.has(pid)) continue;
        const m = this.meta(pid);
        out.push({id: pid, name: m.name, note: m.note, equipped: this.held === pid});
      }
    } else {
      const idx = this.paperIdx % this.paperOrder.length;
      const pid = this.paperOrder[idx];
      const m = this.meta(pid);
      out.push({
        id: 'papers',
        name: `Notes (${idx + 1}/${this.paperOrder.length})`,
        note: `${m.name} · Q/E or scroll`,
        equipped: this.held?.startsWith('paper:'),
      });
    }
    out.push({
      id: 'empty',
      name: 'Empty hand',
      note: 'Put away what you’re holding',
      equipped: !this.held && (isAway || phoneDropped),
    });
    this.slots = out;
    return out;
  },

  tabDown() {
    if (this.on) { this.close(false); return; }
    this.open('hold');
  },
  tabUp() {
    if (!this.on || this.wheelMode !== 'hold') return;
    const heldMs = performance.now() - this.tabAt;
    if (heldMs >= 220 || hypot(this.aimX, this.aimY) > 18) this.commit();
    else { this.wheelMode = 'tap'; this.w?.free?.(); this.render(); }
  },
  toggle() { this.on ? this.close(false) : this.open('tap'); },

  open(mode = 'tap') {
    if (this.on || !this.el) return;
    this.on = true; this.wheelMode = mode; this.tabAt = performance.now();
    this.aimX = 0; this.aimY = 0;
    const slots = this.buildSlots();
    this.hoverIdx = max(0, slots.findIndex(s => s.equipped));
    this.el.hidden = false; document.body.classList.add('bagging');
    if (mode === 'tap') this.w?.free?.();
    this.render();
  },
  close(restoreLock = true) {
    if (!this.on || !this.el) return;
    this.on = false; this.wheelMode = '';
    this.el.hidden = true; document.body.classList.remove('bagging');
    if (restoreLock) this.w?.back?.();
  },
  commit(idx = this.hoverIdx) {
    const slot = this.slots[idx];
    this.close(true);
    if (slot && !slot.disabled) this.equip(slot.id);
  },
  cyclePaper(d) {
    if (!this.paperOrder.length) return;
    this.paperIdx = (this.paperIdx + d + this.paperOrder.length) % this.paperOrder.length;
    this.buildSlots();
    this.render();
  },

  angleToIdx(dx, dy) {
    const n = this.slots.length;
    if (!n) return 0;
    let deg = Math.atan2(dy, dx) * 180 / PI + 90;
    deg = ((deg % 360) + 360) % 360;
    const step = 360 / n;
    return floor(((deg + step / 2) % 360) / step) % n;
  },
  pointerMove(dx, dy, isLocked, clientX, clientY) {
    if (!this.on) return;
    let next = this.hoverIdx;
    if (isLocked) {
      this.aimX = cl(this.aimX + dx, -140, 140);
      this.aimY = cl(this.aimY + dy, -140, 140);
      if (hypot(this.aimX, this.aimY) > 16) next = this.angleToIdx(this.aimX, this.aimY);
    } else {
      const rx = clientX - innerWidth / 2, ry = clientY - innerHeight / 2;
      if (hypot(rx, ry) > 38) next = this.angleToIdx(rx, ry);
    }
    if (next !== this.hoverIdx) { this.hoverIdx = next; this.updateHover(); }
  },
  stickSelect(rx, ry) {
    if (!this.on || hypot(rx, ry) < .35) return;
    const next = this.angleToIdx(rx, ry);
    if (next !== this.hoverIdx) { this.hoverIdx = next; this.updateHover(); }
  },

  arcPath(cx, cy, rIn, rOut, a0, a1) {
    const rad = d => d * PI / 180;
    const p = (r, d) => [cx + r * cos(rad(d)), cy + r * sin(rad(d))];
    const [x1, y1] = p(rOut, a0), [x2, y2] = p(rOut, a1);
    const [x3, y3] = p(rIn, a1), [x4, y4] = p(rIn, a0);
    const large = (a1 - a0) > 180 ? 1 : 0;
    return `M${x1.toFixed(2)} ${y1.toFixed(2)} A${rOut} ${rOut} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} L${x3.toFixed(2)} ${y3.toFixed(2)} A${rIn} ${rIn} 0 ${large} 0 ${x4.toFixed(2)} ${y4.toFixed(2)} Z`;
  },

  updateHover() {
    if (!this.el) return;
    for (const g of this.el.querySelectorAll('.wheel-slice')) {
      const i = +g.dataset.idx;
      g.classList.toggle('hot', i === this.hoverIdx);
    }
    const hub = this.el.querySelector('.wheel-hub');
    const cur = this.slots[this.hoverIdx];
    if (hub && cur) {
      const state = cur.disabled ? 'Unavailable' : cur.equipped ? (cur.id === 'empty' ? 'Active' : 'Equipped · click to unpick') : 'Select to equip';
      hub.innerHTML = `<b>${this.esc(cur.name)}</b><small>${this.esc(cur.note)}</small><span class="w-state">${state}</span>`;
    }
  },

  render() {
    if (!this.el) return;
    const slots = this.buildSlots();
    if (this.hoverIdx >= slots.length) this.hoverIdx = 0;
    const n = slots.length, step = 360 / n, cx = 220, cy = 220, rIn = 92, rOut = 206, gap = n > 2 ? 2.4 : 0;
    const slices = slots.map((s, i) => {
      const mid = -90 + i * step;
      const d = this.arcPath(cx, cy, rIn, rOut, mid - step / 2 + gap / 2, mid + step / 2 - gap / 2);
      const ir = (rIn + rOut) / 2, rad = mid * PI / 180;
      const ix = cx + ir * cos(rad), iy = cy + ir * sin(rad);
      const dr = rIn + 16, dx = cx + dr * cos(rad), dy = cy + dr * sin(rad);
      const cls = `wheel-slice${s.equipped ? ' eq' : ''}${i === this.hoverIdx ? ' hot' : ''}${s.disabled ? ' dis' : ''}`;
      return `<g class="${cls}" data-idx="${i}" role="button" tabindex="-1" aria-label="${this.esc(s.name)}">
        <path class="wedge" d="${d}"/>
        <g class="w-ico" transform="translate(${(ix - 16).toFixed(1)},${(iy - 16).toFixed(1)})">${this.iconSvg(s.id)}</g>
        ${s.equipped ? `<circle class="w-dot" cx="${dx.toFixed(1)}" cy="${dy.toFixed(1)}" r="4.5"/>` : ''}
      </g>`;
    }).join('');
    const tip = this.wheelMode === 'hold' ? 'Move mouse to choose · Release Tab to equip · Esc cancel' : 'Hover & click (or arrows + Enter) · Esc close';
    this.el.innerHTML = `<div class="wheel-wrap"><svg class="wheel-svg" viewBox="0 0 440 440">${slices}</svg><div class="wheel-hub"></div></div><div class="wheel-tip">${tip}</div>`;
    this.updateHover();
    for (const g of this.el.querySelectorAll('.wheel-slice')) {
      const i = +g.dataset.idx;
      g.addEventListener('pointerenter', () => { this.hoverIdx = i; this.updateHover(); });
      g.addEventListener('pointerdown', e => { e.stopPropagation(); if (!slots[i]?.disabled) this.commit(i); });
    }
  },

  key(e) {
    if (!this.on) return false;
    const k = e.key.toLowerCase();
    if (k === 'escape') { e.preventDefault(); if (!e.repeat) this.close(true); return true; }
    if (k === 'tab') { e.preventDefault(); if (!e.repeat) this.close(true); return true; }
    if (k === 'enter' || k === ' ') { e.preventDefault(); if (!e.repeat) this.commit(); return true; }
    if (k === 'b') { e.preventDefault(); if (!e.repeat) { this.close(true); this.stow(); } return true; }
    if ((k === 'q' || k === 'e') && this.slots[this.hoverIdx]?.id === 'papers') {
      e.preventDefault(); this.cyclePaper(k === 'e' ? 1 : -1); return true;
    }
    const n = this.slots.length;
    if (n && (k === 'arrowright' || k === 'arrowdown' || k === 'd' || k === 's')) {
      e.preventDefault(); this.hoverIdx = (this.hoverIdx + 1) % n; this.updateHover(); return true;
    }
    if (n && (k === 'arrowleft' || k === 'arrowup' || k === 'a' || k === 'w')) {
      e.preventDefault(); this.hoverIdx = (this.hoverIdx - 1 + n) % n; this.updateHover(); return true;
    }
    return false;
  },

  /** Render a bag item lying on the floor after the player trips and drops it. */
  drawDropped(r, it) {
    if (!it) return;
    const {id, x, y, v, h} = it, sn = sin(h), cs = cos(h);
    const pt = (lat, dy, fwd) => [x + lat * cs + fwd * sn, y + dy, v - lat * sn + fwd * cs];
    r.rise = 0;
    if (id === 'coffee') {
      r.bar(pt(0, .038, -.072), pt(0, .040, -.038), .036, [.90, .86, .77], .036);
      r.bar(pt(0, .040, -.040), pt(0, .044, .016), .043, [.58, .38, .22], .043);
      r.bar(pt(0, .044, .014), pt(0, .046, .048), .045, [.92, .88, .79], .045);
      r.bar(pt(0, .046, .046), pt(0, .047, .062), .050, [.17, .15, .14], .050);
      r.bar(pt(0, .047, .060), pt(0, .047, .072), .043, [.22, .20, .19], .043);
      r.bar(pt(-.010, .072, .074), pt(.010, .072, .074), .007, [.15, .13, .12], .007);
      return;
    }
    if (id === 'card') {
      r.cube(x, y + .005, v, .078, .006, .100, h, [.91, .88, .80]);
      r.cube(...pt(0, .007, .039), .078, .005, .022, h, [.14, .34, .54]);
      r.cube(...pt(-.018, .009, .002), .024, .004, .032, h, [.66, .72, .76]);
      r.cube(...pt(.016, .009, .004), .030, .004, .008, h, [.70, .24, .20]);
      r.bar(pt(-.01, .007, .052), pt(-.08, .006, .15), .0045, [.17, .40, .68]);
      r.bar(pt(.01, .007, .052), pt(.06, .006, .16), .0045, [.17, .40, .68]);
      return;
    }
    if (id === 'key') {
      const gold = [.84, .63, .16], tag = [.90, .86, .76];
      r.bar(pt(-.035, .010, -.01), pt(.055, .010, .02), .009, gold);
      r.orb(...pt(-.045, .010, -.012), .028, .010, gold, .028, h);
      r.cube(...pt(.050, .010, .036), .022, .010, .014, h, [.72, .52, .12]);
      r.bar(pt(-.052, .008, -.02), pt(-.085, .008, -.05), .003, [.35, .36, .38]);
      r.cube(...pt(-.10, .006, -.07), .038, .006, .054, h - .3, tag);
      return;
    }
    r.cube(x, y + .022, v, .068, .044, .062, h, [.90, .91, .93]);
    r.bar(pt(-.016, .022, .032), pt(-.016, .022, .062), .0055, [.68, .72, .76]);
    r.bar(pt(.016, .022, .032), pt(.016, .022, .062), .0055, [.68, .72, .76]);
    r.bar(pt(.034, .016, .006), pt(.072, .010, -.028), .006, [.86, .87, .89]);
    r.bar(pt(.072, .010, -.028), pt(.046, .010, -.068), .006, [.86, .87, .89]);
  },

  /** Called by Sprint when a held item drops / is picked back up so story flags stay in sync. */
  dropOut(id) {
    if (id === 'card' && typeof Hostel !== 'undefined' && Hostel.card === 'have') Hostel.card = 'dropped';
    if (id === 'coffee') { this.coffee = false; if (typeof Folk !== 'undefined' && Folk.errand === 'carry') Folk.errand = 'coffee'; }
    if (id === 'key' && typeof Trap !== 'undefined') Trap.has = false;
    if (id === 'charger' && typeof Trap !== 'undefined') Trap.plugged = false;
    this.drop(id);
  },
  pickBack(id) {
    if (id === 'card' && typeof Hostel !== 'undefined') Hostel.card = 'have';
    if (id === 'coffee') { this.coffee = true; if (typeof Folk !== 'undefined' && Folk.errand === 'coffee') Folk.errand = 'carry'; }
    if (id === 'key' && typeof Trap !== 'undefined') Trap.has = true;
    if (id === 'charger' && typeof Trap !== 'undefined') Trap.plugged = true;
    this.take(id);
  },
};
