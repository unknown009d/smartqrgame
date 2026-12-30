'use strict';
// Right-hand held items with free 360° inspection on right-click / E (no I key needed),
// and a GTA V / VI-style radial inventory wheel on Tab (hold-flick-release OR tap-click/arrows).
// Flat readable items (note, campus papers, Dipu's ID card) render in crisp CSS 3D inside #held-right;
// sculptural items (coffee, key, charger, racket, vball) render in real WebGL 3D with the unified 3D ball hand.
// Left hand always keeps the white cane. Story flags stay synced (Hostel.card, Folk.errand, Trap.has, Trap.plugged).
const Bag = {
  on: false, held: '', last: '', coffee: false, racket: false, vball: false,
  coffeeMeta: {cupType: 'paper', drink: 'coffee', roast: '', fill: 1, sipped: false, frothed: false, milk: 'none', art: '', lidPopped: false, fromBoss: false},
  savedCoffeeMeta: null,
  sipT: 0,
  cupCache: null, cupGl: null,
  slosh: {x: 0, z: 0, vx: 0, vz: 0, lastT: 0, lastX: null, lastV: null, lastH: null},
  hasNote: false, noteNight: false, papers: new Map(), paperOrder: [], paperIdx: 0,
  raised: false, raiseK: 0, yaw: 0, pitch: 0, tyaw: 0, tpitch: 0, dragging: false,
  wheelMode: '', view: 'wheel', pocketTab: 'notes', pocketIdx: 0, tabAt: 0, aimX: 0, aimY: 0, hoverIdx: 0, slots: [],
  el: null, btn: null, rightEl: null, stageEl: null, objEl: null, tipEl: null,
  tex: new Map(), gl: null, told: false,
  ITEMS: {
    note: {name: 'Your note', note: 'From your desk'},
    card: {name: 'Dipu’s ID card', note: 'Hostel card · Room 7'},
    coffee: {name: 'Hot coffee', note: 'Hot cup from the pantry'},
    key: {name: 'Main Gate key', note: 'Spare brass key'},
    charger: {name: 'Phone charger', note: 'Keeps the phone alive'},
    racket: {name: 'Badminton kit', note: 'Racket & shuttle — play anytime'},
    vball: {name: 'Volleyball', note: 'Head to the north court anytime'},
  },
  LABEL: {note: 'note', card: 'ID card', coffee: 'coffee', key: 'key', charger: 'charger', racket: 'racket', vball: 'volleyball'},

  is3d(id = this.held) { return id === 'coffee' || id === 'key' || id === 'charger' || id === 'racket' || id === 'vball'; },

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
    if (id === 'coffee') {
      const m = this.coffeeMeta || {}, empty = (m.fill ?? 1) <= .05, isTea = m.drink === 'tea', isWater = m.drink === 'water';
      if (isWater) return {name: empty ? 'Empty cup' : 'Water', note: empty ? 'Empty' : 'Cool'};
      const roastName = m.roast ? ({xtarbuks: 'Xtarbuks', xestle: 'Xestle', xontinental: 'Xontinental'}[m.roast] || '') : '';
      const base = isTea ? 'Tea' : roastName ? (m.cupType === 'espresso' ? `${roastName} Espresso` : roastName) : (m.cupType === 'espresso' ? 'Espresso' : 'Coffee');
      const name = empty ? `Empty ${m.cupType === 'mug' ? 'mug' : 'cup'}` : base;
      const note = empty ? 'Empty' : m.lidPopped ? 'Lid off' : m.frothed ? 'Warm foam' : 'Warm';
      return {name, note};
    }
    return this.ITEMS[id] || {name: id, note: ''};
  },

  /** Compact hand-inked SVG icons for the radial wheel & Pocket drawer. */
  iconSvg(id, ink = 'currentColor') {
    if (id === 'phone') return `<svg viewBox="0 0 36 36" width="32" height="32"><rect x="10" y="4" width="16" height="28" rx="3.2" fill="#23222b" stroke="${ink}" stroke-width="2.4"/><rect x="12.5" y="7" width="11" height="19" rx="1.5" fill="#4f4868"/><circle cx="18" cy="29" r="1.2" fill="${ink}"/></svg>`;
    if (id === 'empty') return `<svg viewBox="0 0 36 36" width="32" height="32" fill="none" stroke="${ink}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 18V9.5a2 2 0 1 1 4 0V16M16 15V7.5a2 2 0 1 1 4 0V15M20 15V9.5a2 2 0 1 1 4 0V18M24 16V12.5a2 2 0 1 1 4 0V21a9 9 0 0 1-9 9h-2a8 8 0 0 1-8-8v-4a2 2 0 1 1 3 0"/></svg>`;
    if (id === 'note' || id === 'papers' || id?.startsWith('paper:')) return `<svg viewBox="0 0 36 36" width="32" height="32"><rect x="7" y="4" width="22" height="28" rx="2.5" fill="#f2ead7" stroke="#181310" stroke-width="2.4"/><path d="M11 11h14M11 16h14M11 21h10M11 26h12" stroke="#3a3028" stroke-width="2" stroke-linecap="round"/></svg>`;
    if (id === 'card') return `<svg viewBox="0 0 36 36" width="32" height="32"><path d="M12 2l6 6 6-6" fill="none" stroke="#3c608a" stroke-width="2.5"/><rect x="8" y="8" width="20" height="24" rx="3" fill="#f3ecdb" stroke="#181310" stroke-width="2.3"/><rect x="9" y="9" width="18" height="6" fill="#2f4b70"/><circle cx="14.5" cy="20.5" r="3" fill="#8f5932"/><path d="M20 19h5M20 23h5M11.5 27h13" stroke="#181310" stroke-width="1.8" stroke-linecap="round"/></svg>`;
    if (id === 'coffee') return `<svg viewBox="0 0 36 36" width="32" height="32"><path d="M10 11h16l-2 21H12z" fill="#f2ead8" stroke="#181310" stroke-width="2.3" stroke-linejoin="round"/><path d="M11 17h14l-1 9H12z" fill="#9a6b44" stroke="#181310" stroke-width="2"/><path d="M8 11h20l-1-4H9z" fill="#322c2a" stroke="#181310" stroke-width="2.2"/></svg>`;
    if (id === 'key') return `<svg viewBox="0 0 36 36" width="32" height="32"><g transform="rotate(-35 18 18)"><circle cx="18" cy="10" r="6" fill="#c79a3a" stroke="#181310" stroke-width="2.2"/><circle cx="18" cy="10" r="2.2" fill="#2b2622"/><rect x="16" y="16" width="4" height="15" rx="1" fill="#c79a3a" stroke="#181310" stroke-width="2"/><path d="M20 24h4v3h-2v2h3v2h-5z" fill="#9d7424" stroke="#181310" stroke-width="1.6"/></g></svg>`;
    if (id === 'racket') return `<svg viewBox="0 0 36 36" width="32" height="32" fill="none" stroke="${ink}" stroke-width="2.2" stroke-linecap="round"><ellipse cx="20" cy="12" rx="7" ry="9" transform="rotate(28 20 12)" fill="#efe8da22"/><path d="M16 19 9 31" stroke="#a93c33" stroke-width="3"/><path d="M11 27 8 32" stroke="#181310" stroke-width="4.2"/></svg>`;
    if (id === 'vball') return `<svg viewBox="0 0 36 36" width="32" height="32"><circle cx="18" cy="18" r="11" fill="#f0ead6" stroke="#181310" stroke-width="2.2"/><path d="M8 14c6 2 14 2 20-2M12 27c3-7 8-12 15-14M14 8c5 6 7 13 6 21" fill="none" stroke="#2f4b70" stroke-width="2"/></svg>`;
    return `<svg viewBox="0 0 36 36" width="32" height="32"><rect x="13" y="4" width="3" height="7" rx="1" fill="#b6b1a8" stroke="#181310" stroke-width="1.6"/><rect x="20" y="4" width="3" height="7" rx="1" fill="#b6b1a8" stroke="#181310" stroke-width="1.6"/><rect x="8" y="10" width="20" height="16" rx="3.5" fill="#ede6d6" stroke="#181310" stroke-width="2.3"/><path d="M18 26c0 5 6 6 8 2" fill="none" stroke="#d8d0c0" stroke-width="2.8" stroke-linecap="round"/></svg>`;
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
      const col = isMy ? '#f2ead7' : (p?.c || '#ece2cd');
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

    const el = this.el = document.createElement('div');
    el.id = 'bag'; el.hidden = true; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Item wheel');
    el.addEventListener('pointerdown', e => { if (e.target === el) this.close(true); });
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
    if (this.racket) out.push('racket');
    if (this.vball) out.push('vball');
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
    if (id === 'racket') {
      this.racket = true;
      if (this.vball) { this.vball = false; if (typeof Badminton !== 'undefined' && Badminton.takenGear) Badminton.takenGear.vball = null; }
    }
    if (id === 'vball') {
      this.vball = true;
      if (this.racket) { this.racket = false; if (typeof Badminton !== 'undefined' && Badminton.takenGear) Badminton.takenGear.racket = null; }
    }
    this.held = id; this.last = id;
    this.yaw = this.pitch = this.tyaw = this.tpitch = 0;
    this.paintHand(); this.syncBtn();
    if (this.on) this.render();
    if (opts.raise) this.w?.raise?.(true);
    else this.w?.raise?.(false);
    if (!this.told && typeof Pad !== 'undefined' && Pad.on) {
      this.told = true;
      this.w?.hint('Press Y for item wheel · Right-click/E to inspect.', 5.5);
    }
  },
  LATTE_ARTS: ['rosetta', 'tulip', 'heart', 'leaf'],
  takeCoffee(cupType = 'paper', opts = {}) {
    const milk = opts.milk || (opts.frothed ? 'steamed' : 'none');
    const rawArt = opts.art === 'circle' ? 'rosetta' : opts.art;
    this.coffeeMeta = {
      cupType: cupType || 'paper',
      drink: opts.drink === 'water' ? 'water' : opts.drink === 'tea' ? 'tea' : 'coffee',
      roast: opts.roast || '',
      fill: opts.fill ?? 1,
      sipped: !!opts.sipped,
      frothed: milk === 'steamed',
      milk,
      art: milk === 'steamed' ? (rawArt || this.LATTE_ARTS[floor(random() * this.LATTE_ARTS.length)]) : '',
      lidPopped: !!opts.lidPopped,
      fromBoss: !!opts.fromBoss,
    };
    this.savedCoffeeMeta = null;
    this.sipT = 0;
    this.take('coffee', opts);
  },
  tickSip(dt) { if (this.sipT > 0) this.sipT = max(0, this.sipT - dt * 1.55); },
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
    this.w?.raise?.(false);
    document.body.classList.remove('holstered');
    this.w?.unpocket?.();
    this.paintHand(); this.syncBtn();
    if (this.on) this.render();
  },

  /** Stow any item and holster/pocket the phone (Empty hand). */
  unequipAll(opts = {}) {
    if (this.held) this.last = this.held;
    this.held = '';
    this.yaw = this.pitch = this.tyaw = this.tpitch = 0;
    this.raised = false; this.raiseK = 0;
    this.w?.raise?.(false);
    document.body.classList.add('holstered');
    this.w?.pocket?.(true, !!opts.quiet);
    this.paintHand(); this.syncBtn();
    if (this.on) this.render();
  },

  /** Remove an item (given away or dropped). */
  drop(id) {
    if (id === 'coffee') { this.coffee = false; this.sipT = 0; this.coffeeMeta = {cupType: 'paper', drink: 'coffee', roast: '', fill: 1, sipped: false, frothed: false, milk: 'none', art: '', lidPopped: false, fromBoss: false}; }
    if (id === 'racket') this.racket = false;
    if (id === 'vball') this.vball = false;
    if (id === 'note') this.hasNote = false;
    if (id?.startsWith('paper:')) {
      this.papers.delete(id);
      this.paperOrder = this.paperOrder.filter(x => x !== id);
    }
    if (this.held === id) { this.held = ''; this.raised = false; this.raiseK = 0; this.yaw = this.pitch = this.tyaw = this.tpitch = 0; this.w?.raise?.(false); }
    if (this.last === id) this.last = '';
    this.paintHand(); this.syncBtn();
    if (this.on) this.render();
  },
  clear() {
    this.coffee = false; this.racket = false; this.vball = false; this.hasNote = false; this.noteNight = false;
    this.coffeeMeta = {cupType: 'paper', drink: 'coffee', roast: '', fill: 1, sipped: false, frothed: false, milk: 'none', art: '', lidPopped: false, fromBoss: false};
    this.savedCoffeeMeta = null;
    this.sipT = 0;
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

  /** Lazily build and cache crisp canvas decals for WebGL 3D items (key tag, charger mark, latte art). */
  decalTex(key, gl, drawFn, size = 256) {
    if (this.gl !== gl) { this.tex.clear(); this.gl = gl; }
    let t = this.tex.get(key); if (t) return t;
    const c = document.createElement('canvas'); c.width = size; c.height = size;
    drawFn(c.getContext('2d'), size, size);
    t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    gl.generateMipmap(gl.TEXTURE_2D);
    for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
    this.tex.set(key, t); return t;
  },

  /** Draw cafe-style layered microfoam latte art on a square canvas matching the cel-shaded palette. */
  drawLatteArt(g, w, h, artName) {
    const art = artName === 'tulip' || artName === 'heart' || artName === 'leaf' ? artName : 'rosetta';
    const cx = w * .5, cy = h * .5, R = w * .49;
    const cream = '#fcf7ec', creamMid = '#f4ead7', cremaLite = '#cb7f33', cremaMid = '#a5511a', cremaDark = '#6a2e0b';

    // Clip to liquid disc and fill warm golden-amber espresso crema base
    g.save();
    g.beginPath(); g.arc(cx, cy, w * .5, 0, PI * 2); g.clip();
    const bg = g.createRadialGradient(cx, cy - R * .08, R * .04, cx, cy, R * 1.03);
    bg.addColorStop(0, '#cf8438');
    bg.addColorStop(.52, '#b05a1f');
    bg.addColorStop(.82, '#823910');
    bg.addColorStop(.95, '#5b2408');
    bg.addColorStop(1, '#3d1604');
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);

    // Subtle organic crema marbling glows
    for (const [ox, oy, rr, col] of [
      [-.24, -.18, .48, 'rgba(232,162,78,0.22)'],
      [.22, .20, .44, 'rgba(130,54,14,0.24)'],
      [0, .38, .42, 'rgba(220,145,68,0.18)'],
    ]) {
      const m = g.createRadialGradient(cx + ox * R, cy + oy * R, 0, cx + ox * R, cy + oy * R, rr * R);
      m.addColorStop(0, col); m.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = m; g.fillRect(0, 0, w, h);
    }

    // Soft microfoam rim ring hugging the inner cup wall
    g.strokeStyle = 'rgba(250,240,224,0.26)';
    g.lineWidth = w * .018;
    g.beginPath(); g.arc(cx, cy, R * .965, 0, PI * 2); g.stroke();

    // Helper: crisp heart shape centered at (x, y)
    const heartPath = (x, y, sx, sy, dip = .28) => {
      g.beginPath();
      g.moveTo(x, y + sy * .62);
      g.bezierCurveTo(x - sx * 1.06, y + sy * .22, x - sx * 1.04, y - sy * .62, x - sx * .44, y - sy * .60);
      g.bezierCurveTo(x - sx * .14, y - sy * .58, x - sx * .03, y - sy * .36, x, y - sy * dip);
      g.bezierCurveTo(x + sx * .03, y - sy * .36, x + sx * .14, y - sy * .58, x + sx * .44, y - sy * .60);
      g.bezierCurveTo(x + sx * 1.04, y - sy * .62, x + sx * 1.06, y + sy * .22, x, y + sy * .62);
      g.closePath();
    };

    // Helper: winged cupped tulip/rosetta ribbon sweeping wide up the sides and pinching sharply down
    const wingPath = (x, yTip, sx, sy, wrap = .45) => {
      const yTop = yTip - sy;
      g.beginPath();
      g.moveTo(x, yTip);
      g.bezierCurveTo(x - sx * .58, yTip - sy * .12, x - sx * 1.06, yTip - sy * .42, x - sx * .88, yTop + sy * wrap * .18);
      g.bezierCurveTo(x - sx * .68, yTop - sy * wrap * .38, x - sx * .24, yTop - sy * .08, x, yTop + sy * .30);
      g.bezierCurveTo(x + sx * .24, yTop - sy * .08, x + sx * .68, yTop - sy * wrap * .38, x + sx * .88, yTop + sy * wrap * .18);
      g.bezierCurveTo(x + sx * 1.06, yTip - sy * .42, x + sx * .58, yTip - sy * .12, x, yTip);
      g.closePath();
    };

    // Helper: subtle center drag crease drawn down through milk
    const drawCrease = (y0, y1, width = .012) => {
      const cg = g.createLinearGradient(cx, y0, cx, y1);
      cg.addColorStop(0, 'rgba(130,58,18,0.52)');
      cg.addColorStop(.55, 'rgba(165,81,26,0.34)');
      cg.addColorStop(1, 'rgba(165,81,26,0.0)');
      g.strokeStyle = cg;
      g.lineWidth = w * width;
      g.lineCap = 'round';
      g.beginPath(); g.moveTo(cx, y0); g.lineTo(cx, y1); g.stroke();
    };

    if (art === 'rosetta') {
      // Reference-matched layered winged rosetta wrapping edge-to-edge with nested top heart
      const yTip = cy + R * .74;
      const layers = [
        [.88, 1.18, .92, creamMid],
        [.81, 1.07, .86, cremaMid],
        [.75, .98, .80, cream],
        [.67, .86, .74, cremaLite],
        [.60, .77, .68, cream],
        [.51, .64, .60, cremaMid],
        [.44, .56, .54, cream],
        [.35, .43, .45, cremaLite],
        [.29, .36, .40, cream],
      ];
      for (const [sx, sy, wrap, col] of layers) {
        wingPath(cx, yTip - (1 - sx) * R * .06, sx * R, sy * R, wrap);
        g.fillStyle = col; g.fill();
      }
      // Subtle curved inner heart lobes tucked at base center
      heartPath(cx, cy + R * .18, R * .34, R * .40, .20);
      g.fillStyle = cream; g.fill();
      g.strokeStyle = 'rgba(148,72,22,0.35)'; g.lineWidth = w * .010; g.stroke();
      // Fine top crema pocket framing the stacked crown heart
      heartPath(cx, cy - R * .43, R * .27, R * .29, .24);
      g.fillStyle = 'rgba(128,54,16,0.65)'; g.fill();
      // Plump crisp white crown heart right at the top notch
      heartPath(cx, cy - R * .45, R * .22, R * .24, .26);
      g.fillStyle = cream; g.fill();
      drawCrease(cy - R * .26, cy + R * .66, .011);
    } else if (art === 'tulip') {
      // 4-tier stacked winged tulip with concentric cream & crema folds
      const tiers = [
        {yTip: cy + R * .75, n: 6, sx: .86, sy: .88, step: .075, wrap: .76},
        {yTip: cy + R * .34, n: 4, sx: .56, sy: .56, step: .075, wrap: .58},
        {yTip: cy + R * .02, n: 3, sx: .36, sy: .38, step: .075, wrap: .44},
      ];
      for (const t of tiers) {
        for (let i = 0; i < t.n; i++) {
          const sx = (t.sx - i * t.step) * R;
          const sy = (t.sy - i * t.step * 1.04) * R;
          if (sx <= 4 || sy <= 4) continue;
          wingPath(cx, t.yTip - i * R * .015, sx, sy, t.wrap);
          g.fillStyle = i % 2 === 0 ? (i === 0 ? creamMid : cream) : (i === 1 ? cremaMid : cremaLite);
          g.fill();
        }
      }
      heartPath(cx, cy - R * .44, R * .23, R * .26, .28);
      g.fillStyle = cremaDark; g.fill();
      heartPath(cx, cy - R * .46, R * .19, R * .21, .28);
      g.fillStyle = cream; g.fill();
      drawCrease(cy - R * .32, cy + R * .70, .013);
    } else if (art === 'heart') {
      // Multi-ring wrapped milky heart filling the whole cup
      const rings = [
        [.82, .94, creamMid],
        [.75, .86, cremaMid],
        [.68, .78, cream],
        [.60, .68, cremaLite],
        [.53, .60, cream],
        [.44, .50, cremaMid],
        [.36, .41, cream],
        [.26, .30, cremaLite],
        [.19, .22, cream],
      ];
      for (let i = 0; i < rings.length; i++) {
        const [sx, sy, col] = rings[i];
        heartPath(cx, cy + R * (.05 + i * .014), sx * R, sy * R, .26 + i * .008);
        g.fillStyle = col; g.fill();
      }
      drawCrease(cy - R * .36, cy + R * .58, .010);
    } else {
      // Classic fern rosetta leaf with hugging base wings and small crown heart
      for (const [sx, sy, wrap, col] of [
        [.82, .72, .80, creamMid],
        [.75, .64, .74, cremaMid],
        [.67, .55, .68, cream],
        [.58, .46, .62, cremaLite],
        [.50, .38, .55, cream],
      ]) {
        wingPath(cx, cy + R * .74, sx * R, sy * R, wrap);
        g.fillStyle = col; g.fill();
      }
      const pairs = 8;
      for (let i = 0; i < pairs; i++) {
        const f = i / (pairs - 1);
        const y = cy + R * (.38 - f * .74);
        const len = R * (0.52 - Math.abs(f - .34) * .48) * (1 - f * .18);
        const thick = R * (.062 - f * .018);
        const tilt = .42 - f * .22;
        for (const side of [-1, 1]) {
          g.save();
          g.translate(cx + side * R * .025, y);
          g.rotate(side * (-tilt));
          g.beginPath();
          g.moveTo(0, 0);
          g.quadraticCurveTo(side * len * .45, -thick * 1.45, side * len, -thick * .22);
          g.quadraticCurveTo(side * len * .55, thick * 1.25, 0, thick * .35);
          g.closePath();
          g.fillStyle = i % 2 === 0 ? cream : creamMid;
          g.fill();
          g.strokeStyle = 'rgba(160,82,26,0.34)';
          g.lineWidth = w * .006;
          g.stroke();
          g.restore();
        }
      }
      heartPath(cx, cy - R * .52, R * .16, R * .18, .25);
      g.fillStyle = cream; g.fill();
      drawCrease(cy - R * .40, cy + R * .66, .014);
    }

    // Glossy microfoam highlight arcs & tiny natural rim bubbles
    g.lineCap = 'round';
    g.strokeStyle = 'rgba(255,255,255,0.30)';
    g.lineWidth = w * .010;
    g.beginPath(); g.arc(cx, cy, R * .88, -2.52, -1.78); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.18)';
    g.lineWidth = w * .006;
    g.beginPath(); g.arc(cx, cy, R * .81, .42, .96); g.stroke();
    for (let i = 0; i < 10; i++) {
      const a = i * 2.39996 + .4, rr = R * (.86 + (i % 3) * .042);
      g.fillStyle = i % 2 ? 'rgba(250,240,224,0.32)' : 'rgba(65,24,6,0.28)';
      g.beginPath(); g.arc(cx + cos(a) * rr, cy + sin(a) * rr, w * (.004 + (i % 3) * .0025), 0, PI * 2); g.fill();
    }
    g.restore();
  },

  /** Build cached hollow frustum cup VAOs (20-sided, open cavity, rolled lip, curved label, liquid disc). */
  buildCupCache(gl) {
    if (this.cupCache && this.cupGl === gl) return this.cupCache;
    this.cupGl = gl;
    const S = 20;
    const pushV = (a, p, n, c, u = 0, v = 0, m = 0) => { a.push(p[0], p[1], p[2], n[0], n[1], n[2], c[0], c[1], c[2], u, v, m); };
    const pushQuad = (a, p0, n0, u0, v0, p1, n1, u1, v1, p2, n2, u2, v2, p3, n3, u3, v3, c, m = 0) => {
      pushV(a, p0, n0, c, u0, v0, m); pushV(a, p1, n1, c, u1, v1, m); pushV(a, p2, n2, c, u2, v2, m);
      pushV(a, p0, n0, c, u0, v0, m); pushV(a, p2, n2, c, u2, v2, m); pushV(a, p3, n3, c, u3, v3, m);
    };
    const pushFrustum = (a, segs, y0, y1, r0, r1, c, inward = false, a0 = 0, a1 = PI * 2, m = 0, flipV = false) => {
      const dr = r1 - r0, dy = y1 - y0, nl = hypot(dy, dr) || 1, nr = dy / nl, ny = -dr / nl;
      const sg = inward ? -1 : 1;
      for (let i = 0; i < segs; i++) {
        const u0 = i / segs, u1 = (i + 1) / segs;
        const t0 = mix(a0, a1, u0), t1 = mix(a0, a1, u1);
        const c0 = cos(t0), s0 = sin(t0), c1 = cos(t1), s1 = sin(t1);
        const p0 = [c0 * r0, y0, s0 * r0], p1 = [c1 * r0, y0, s1 * r0];
        const p2 = [c1 * r1, y1, s1 * r1], p3 = [c0 * r1, y1, s0 * r1];
        const n0 = [c0 * nr * sg, ny * sg, s0 * nr * sg], n1 = [c1 * nr * sg, ny * sg, s1 * nr * sg];
        const v0 = flipV ? 1 : 0, v1 = flipV ? 0 : 1;
        const ccwOut = a1 < a0;
        if (inward !== ccwOut) pushQuad(a, p0, n0, u0, v0, p1, n1, u1, v0, p2, n1, u1, v1, p3, n0, u0, v1, c, m);
        else pushQuad(a, p1, n1, u1, v0, p0, n0, u0, v0, p3, n0, u0, v1, p2, n1, u1, v1, c, m);
      }
    };
    const pushDisc = (a, segs, y, r, c, up = true, m = 0) => {
      const n = [0, up ? 1 : -1, 0], ctr = [0, y, 0];
      for (let i = 0; i < segs; i++) {
        const t0 = (i / segs) * PI * 2, t1 = ((i + 1) / segs) * PI * 2;
        const c0 = cos(t0), s0 = sin(t0), c1 = cos(t1), s1 = sin(t1);
        const p0 = [c0 * r, y, s0 * r], p1 = [c1 * r, y, s1 * r];
        const u0 = m === 1 ? .5 + c0 * .5 : 0, v0 = m === 1 ? .5 + s0 * .5 : 0;
        const u1 = m === 1 ? .5 + c1 * .5 : 0, v1 = m === 1 ? .5 + s1 * .5 : 0;
        const uc = m === 1 ? .5 : 0, vc = m === 1 ? .5 : 0;
        if (up) { pushV(a, ctr, n, c, uc, vc, m); pushV(a, p1, n, c, u1, v1, m); pushV(a, p0, n, c, u0, v0, m); }
        else { pushV(a, ctr, n, c, uc, vc, m); pushV(a, p0, n, c, u0, v0, m); pushV(a, p1, n, c, u1, v1, m); }
      }
    };
    const pushHandle = (a, pts, rad, c) => {
      const rs = 8;
      for (let i = 0; i + 1 < pts.length; i++) {
        const p0 = pts[i], p1 = pts[i + 1];
        const dx = p1[0] - p0[0], dy = p1[1] - p0[1], l = hypot(dx, dy) || 1;
        const nx = -dy / l, ny = dx / l;
        for (let j = 0; j < rs; j++) {
          const t0 = (j / rs) * PI * 2, t1 = ((j + 1) / rs) * PI * 2;
          const off = (p, t) => [p[0] + cos(t) * rad * nx, p[1] + cos(t) * rad * ny, p[2] + sin(t) * rad];
          const nm = t => [cos(t) * nx, cos(t) * ny, sin(t)];
          pushQuad(a, off(p0, t0), nm(t0), 0, 0, off(p0, t1), nm(t1), 0, 0, off(p1, t1), nm(t1), 0, 0, off(p1, t0), nm(t0), 0, 0, c, 0);
        }
      }
    };
    const pushHollowCup = (a, segs, y0, y1, rBot, rTop, wall, outerCol, innerCol, rimCol, baseBand = null) => {
      // Base bottom outer & inner cavity floor
      pushDisc(a, segs, y0, rBot, innerCol, false);
      pushDisc(a, segs, y0 + .005, rBot - wall, innerCol.map(q => q * .86), true);
      // Outer frustum (optionally split for clean white bottom band)
      if (baseBand) {
        const ym = y0 + baseBand.h, rm = mix(rBot, rTop, baseBand.h / (y1 - y0));
        pushFrustum(a, segs, y0, ym, rBot, rm, baseBand.col, false);
        pushFrustum(a, segs, ym, y1, rm, rTop, outerCol, false);
      } else {
        pushFrustum(a, segs, y0, y1, rBot, rTop, outerCol, false);
      }
      // Hollow inner frustum cavity (inward normals so inside looks deep & shaded!)
      pushFrustum(a, segs, y0 + .005, y1, rBot - wall, rTop - wall, innerCol, true);
      // Thin rolled top lip connecting outer wall to inner wall (NO solid cap!)
      const lipH = .0045, lipR = rTop + .0022;
      pushFrustum(a, segs, y1 - lipH, y1, rTop - .0002, lipR, rimCol, false);
      pushFrustum(a, segs, y1 - lipH, y1 + lipH * .45, lipR, lipR - .0008, rimCol, false);
      pushFrustum(a, segs, y1 + lipH * .45, y1 + lipH * .55, lipR - .0008, rTop - wall, rimCol, false);
      pushFrustum(a, segs, y1, y1 + lipH * .55, rTop - wall, rTop - wall, rimCol, true);
    };
    const upload = arr => {
      const vao = gl.createVertexArray(), buf = gl.createBuffer();
      gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.STATIC_DRAW);
      let at = 0; [3, 3, 3, 2, 1].forEach((n, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 48, at); at += n * 4; });
      gl.bindVertexArray(null);
      return {vao, n: arr.length / 12};
    };

    // 1. Paper "tea time" cup (hollow crimson frustum + rolled white lip + curved conical label)
    const pArr = [], pLbl = [], wArr = [];
    pushHollowCup(pArr, S, -.046, .042, .029, .041, .0026, [.84, .15, .14], [.91, .89, .85], [.96, .95, .92], {h: .007, col: [.95, .94, .91]});
    pushHollowCup(wArr, S, -.046, .042, .029, .041, .0026, [.95, .95, .94], [.90, .91, .90], [.97, .97, .96]);
    const lr0 = mix(.029, .041, (-.028 - (-.046)) / .088) + .0006;
    const lr1 = mix(.029, .041, (.028 - (-.046)) / .088) + .0006;
    pushFrustum(pLbl, 14, -.028, .028, lr0, lr1, [1, 1, 1], false, PI * .5 + .95, PI * .5 - .95, 1, true);

    // 2. Executive espresso demitasse + porcelain saucer + ear handle
    const eArr = [];
    pushDisc(eArr, S, -.036, .044, [.88, .88, .86], false);
    pushFrustum(eArr, S, -.036, -.028, .044, .054, [.93, .93, .91], false);
    pushFrustum(eArr, S, -.028, -.030, .054, .023, [.96, .96, .94], false);
    pushHollowCup(eArr, S, -.029, .028, .022, .034, .0028, [.96, .96, .94], [.90, .90, .88], [.97, .97, .95]);
    pushHandle(eArr, [[.031, .016, 0], [.045, .012, 0], [.047, -.004, 0], [.038, -.016, 0], [.025, -.018, 0]], .0042, [.95, .95, .93]);

    // 3. Classic ceramic executive mug + charcoal band + D-handle
    const mArr = [];
    pushHollowCup(mArr, S, -.050, .048, .036, .041, .0034, [.93, .91, .87], [.88, .86, .82], [.95, .93, .90]);
    pushFrustum(mArr, S, -.016, .006, mix(.036, .041, .34) + .0004, mix(.036, .041, .56) + .0004, [.18, .20, .24], false);
    pushHandle(mArr, [[.038, .028, 0], [.058, .022, 0], [.062, -.002, 0], [.056, -.026, 0], [.036, -.030, 0]], .0060, [.93, .91, .87]);

    // 4. Tall takeaway cup + flush kraft heat sleeve + separate snap-on lid
    const tArr = [], tLid = [];
    pushHollowCup(tArr, S, -.062, .056, .030, .043, .0028, [.92, .88, .79], [.89, .86, .80], [.95, .92, .86]);
    const sr0 = mix(.030, .043, (-.022 - (-.062)) / .118) + .0008;
    const sr1 = mix(.030, .043, (.024 - (-.062)) / .118) + .0008;
    pushFrustum(tArr, S, -.022, .024, sr0, sr1, [.56, .35, .20], false);
    pushFrustum(tArr, S, -.004, .008, mix(sr0, sr1, .39) + .0004, mix(sr0, sr1, .65) + .0004, [.69, .48, .30], false);
    // Lid
    pushFrustum(tLid, S, .052, .064, .047, .046, [.15, .14, .13], false);
    pushFrustum(tLid, S, .064, .072, .046, .041, [.21, .19, .18], false);
    pushDisc(tLid, S, .072, .041, [.18, .17, .16], true);

    // 5. Unit-radius liquid disc with subtle meniscus bevel (recolored per coffee/tea/foam)
    const lArr = [], wlArr = [];
    pushDisc(lArr, S, 0, 1.0, [1, 1, 1], true);
    pushFrustum(lArr, S, -.005, 0, .98, 1.0, [1, 1, 1], false);
    pushDisc(wlArr, S, 0, 1.0, [1, 1, 1], true, 1);
    pushFrustum(wlArr, S, -.005, 0, .98, 1.0, [.78, .91, .97], false);

    return this.cupCache = {
      paper: upload(pArr),
      paperLabel: upload(pLbl),
      water: upload(wArr),
      espresso: upload(eArr),
      mug: upload(mArr),
      takeaway: upload(tArr),
      takeawayLid: upload(tLid),
      liquid: upload(lArr),
      waterLiquid: upload(wlArr),
    };
  },

  /** Update simple damped spring for fake liquid slosh driven by player walk/strafe/turn. */
  stepSlosh(p) {
    const sl = this.slosh, now = performance.now();
    const dt = sl.lastT ? cl((now - sl.lastT) / 1000, .001, .05) : .016;
    sl.lastT = now;
    if (typeof Haunt !== 'undefined' && Haunt.calm) { sl.x = sl.z = sl.vx = sl.vz = 0; sl.lastX = p.x; sl.lastV = p.v; sl.lastH = p.h; return; }
    let vr = 0, vf = 0, vy = 0;
    if (sl.lastX !== null) {
      const dx = (p.x - sl.lastX) / dt, dv = (p.v - sl.lastV) / dt;
      const sn = sin(p.h), cs = cos(p.h);
      vf = dx * sn + dv * cs;
      vr = dx * cs - dv * sn;
      let dh = p.h - sl.lastH;
      while (dh > PI) dh -= PI * 2; while (dh < -PI) dh += PI * 2;
      vy = dh / dt;
    }
    sl.lastX = p.x; sl.lastV = p.v; sl.lastH = p.h;
    const stepPulse = (p.go || 0) * sin((p.gait || 0) * PI / .72) * .045;
    const tx = cl(-vr * .055 - vy * .038 + stepPulse, -.20, .20);
    const tz = cl(vf * .045 + (p.go || 0) * cos((p.gait || 0) * PI / .72) * .025, -.20, .20);
    const k = 34, damp = 5.6;
    sl.vx += ((tx - sl.x) * k - sl.vx * damp) * dt;
    sl.vz += ((tz - sl.z) * k - sl.vz * damp) * dt;
    sl.x = cl(sl.x + sl.vx * dt, -.22, .22);
    sl.z = cl(sl.z + sl.vz * dt, -.22, .22);
  },

  /** Render sculptural items (coffee, key, charger, racket, vball) in real WebGL 3D with the unified simple 3D ball arm. */
  draw3d(r, p, cam) {
    const id = this.held;
    if (!this.is3d(id) || !p || !cam?.eye) return;
    const pitch = cam.pitch ?? .13, k = cl((pitch - .13) / .82, 0, 1);
    const rk = sm(this.raiseK);
    const calm = typeof Haunt !== 'undefined' && Haunt.calm;
    const bob = (1 - rk) * (calm ? 0 : (p.go || 0) * (.008 * abs(cos((p.gait || 0) * PI / .72)) - .004));
    const sway = (1 - rk) * (calm ? 0 : (p.go || 0) * .007 * sin((p.gait || 0) * PI / 1.44));
    const isCoffee = id === 'coffee';

    // Resting position peeks up from bottom-right; looking down reveals the round lid; right-click raises full-size; sip lifts & tilts toward mouth.
    const shk = (isCoffee && typeof Wash !== 'undefined') ? (Wash.pee?.shake || 0) : 0;
    const st_ = (typeof performance !== 'undefined' ? performance.now() : 0) / 1000;
    const jx = shk > .02 ? (calm ? sin(st_ * 4.5) * .004 : (sin(st_ * 47) + .5 * sin(st_ * 71)) * .011) * shk : 0;
    const jy = shk > .02 ? (calm ? 0 : (cos(st_ * 53) + .4 * sin(st_ * 63)) * .009) * shk : 0;
    const sk = (isCoffee && this.sipT > 0) ? sin(cl(this.sipT, 0, 1) * PI) : 0;
    const cx = mix(isCoffee ? .125 + sway : .128 + sway, 0, rk) - sk * .060 + jx;
    const cy = mix(isCoffee ? mix(-.172, -.096, k) + bob : mix(-.148, -.098, k) + bob, isCoffee ? -.012 : -.008, rk) + sk * .088 + jy;
    const cz = mix(.268, isCoffee ? .240 : .235, rk) - sk * .050;
    const sc = mix(isCoffee ? 1.05 : .95, isCoffee ? 1.32 : 1.38, rk);

    // Keep coffee cup upright against gravity when looking down; free 360° mouse rotation when raised.
    const rx0 = isCoffee ? (-pitch * .78 + .04) : -.18;
    const rx = mix(rx0, this.pitch * RAD, rk) - sk * .82 + jy * 9;
    const ry = this.yaw * RAD + jx * 9;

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
      const m = this.coffeeMeta || {}, type = m.cupType || 'paper', isTea = m.drink === 'tea', isWater = m.drink === 'water', fill = cl(m.fill ?? 1, 0, 1), full = fill > .05;
      const gl = r.gl, {u} = r.lit || {};
      const cache = gl && u ? this.buildCupCache(gl) : null;
      if (cache && gl && u) {
        this.stepSlosh(p);
        const drawMesh = (mesh, tex, paintCol, ox = 0, oy = 0, oz = 0, sx = sc, sy = sc, sz = sc, lx = X, ly = Y, lz = Z) => {
          const px = ctr[0] + sc * (ox * X[0] + oy * Y[0] + oz * Z[0]);
          const py = ctr[1] + sc * (ox * X[1] + oy * Y[1] + oz * Z[1]) + rise;
          const pz = ctr[2] + sc * (ox * X[2] + oy * Y[2] + oz * Z[2]);
          gl.bindTexture(gl.TEXTURE_2D, tex || r.sheet);
          gl.uniformMatrix4fv(u.model, false, new Float32Array([
            lx[0] * sx, lx[1] * sx, lx[2] * sx, 0,
            ly[0] * sy, ly[1] * sy, ly[2] * sy, 0,
            lz[0] * sz, lz[1] * sz, lz[2] * sz, 0,
            px, py, pz, 1,
          ]));
          gl.uniform3f(u.stretch, 1, 1, 1);
          if (paintCol) gl.uniform4f(u.paint, paintCol[0], paintCol[1], paintCol[2], 1);
          else gl.uniform4f(u.paint, 0, 0, 0, 0);
          gl.bindVertexArray(mesh.vao); gl.drawArrays(gl.TRIANGLES, 0, mesh.n);
        };

        // 1. Hollow frustum cup shell
        drawMesh(cache[type] || cache.paper, null, null);
        // 2. Curved conical "tea time" label seamlessly wrapped on red paper cup
        if (type === 'paper') {
          const lblTex = this.decalTex('teaTimeCupV2', gl, (g, w, h) => {
            g.fillStyle = '#d62624'; g.fillRect(0, 0, w, h);
            g.fillStyle = '#1b1716';
            g.beginPath(); g.ellipse(w * .50, h * .50, w * .38, h * .40, -.16, 0, PI * 2); g.fill();
            g.fillStyle = '#f5f1e8'; g.textAlign = 'center';
            g.font = 'italic 700 66px Georgia,serif';
            g.fillText('tea', w * .50, h * .45);
            g.fillText('time', w * .50, h * .76);
          });
          drawMesh(cache.paperLabel, lblTex, null);
        }
        // 3. Fitted dark lid on takeaway cup (omitted once lid pops off!)
        if (type === 'takeaway' && !m.lidPopped) drawMesh(cache.takeawayLid, null, null);
        // 4. Sloshing coffee (dark brown) or tea (light brown) liquid surface inside the hollow cavity!
        if (full && (type !== 'takeaway' || m.lidPopped)) {
          const spec = type === 'espresso' ? {y0: -.022, y1: .022, r0: .019, r1: .030}
            : type === 'mug' ? {y0: -.042, y1: .040, r0: .032, r1: .037}
            : type === 'takeaway' ? {y0: -.054, y1: .046, r0: .027, r1: .039}
            : {y0: -.038, y1: .036, r0: .026, r1: .037};
          const yL = mix(spec.y0 + .008, spec.y1 - .006, cl(fill, .12, 1));
          const rL = (mix(spec.r0, spec.r1, (yL - spec.y0) / (spec.y1 - spec.y0)) - .0022) * sc;
          const sx_ = sin(this.slosh.x), cx_ = cos(this.slosh.x), sz_ = sin(this.slosh.z), cz_ = cos(this.slosh.z);
          const LX = mix3(X, Y, cx_, -sx_);
          const Y0 = mix3(X, Y, sx_, cx_);
          const LZ = mix3(Z, Y0, cz_, -sz_);
          const LY = mix3(Z, Y0, sz_, cz_);
          if (isWater) {
            const waterTex = this.decalTex('waterSurfV1', gl, (g, w, h) => {
              const rg = g.createRadialGradient(w * .5, h * .5, w * .04, w * .5, h * .5, w * .5);
              rg.addColorStop(0, '#b8e0f3');
              rg.addColorStop(.62, '#a1d3ec');
              rg.addColorStop(1, '#88c2e0');
              g.fillStyle = rg;
              g.fillRect(0, 0, w, h);

              // Subtle off-center soft blurred sheen gradients (no centered white circle)
              const s1 = g.createRadialGradient(w * .34, h * .30, 0, w * .34, h * .30, w * .34);
              s1.addColorStop(0, 'rgba(235,248,255,0.34)');
              s1.addColorStop(1, 'rgba(184,224,243,0)');
              g.fillStyle = s1;
              g.fillRect(0, 0, w, h);

              const s2 = g.createLinearGradient(0, h * .22, w * .85, h * .78);
              s2.addColorStop(0, 'rgba(255,255,255,0)');
              s2.addColorStop(.38, 'rgba(225,244,255,0.22)');
              s2.addColorStop(.55, 'rgba(255,255,255,0)');
              g.fillStyle = s2;
              g.fillRect(0, 0, w, h);

              // Delicate crisp white reflection lines & rim glint arcs
              g.lineCap = 'round';
              g.strokeStyle = 'rgba(255,255,255,0.82)';
              g.lineWidth = 5;
              g.beginPath(); g.arc(w * .5, h * .5, w * .38, -2.55, -1.65); g.stroke();

              g.strokeStyle = 'rgba(255,255,255,0.52)';
              g.lineWidth = 2.5;
              g.beginPath(); g.arc(w * .5, h * .5, w * .31, -2.38, -1.85); g.stroke();

              g.strokeStyle = 'rgba(255,255,255,0.58)';
              g.lineWidth = 2.6;
              g.beginPath(); g.moveTo(w * .24, h * .54); g.quadraticCurveTo(w * .36, h * .46, w * .52, h * .38); g.stroke();

              g.strokeStyle = 'rgba(255,255,255,0.36)';
              g.lineWidth = 2.0;
              g.beginPath(); g.moveTo(w * .34, h * .64); g.quadraticCurveTo(w * .48, h * .56, w * .62, h * .48); g.stroke();

              g.strokeStyle = 'rgba(255,255,255,0.45)';
              g.lineWidth = 3;
              g.beginPath(); g.arc(w * .5, h * .5, w * .40, .50, 1.08); g.stroke();
            });
            drawMesh(cache.waterLiquid, waterTex, null, 0, yL, 0, rL, sc, rL, LX, LY, LZ);
          } else if (!isWater && !isTea && (m.milk === 'steamed' || m.frothed)) {
            const art = m.art === 'tulip' || m.art === 'heart' || m.art === 'leaf' ? m.art : 'rosetta';
            const artTex = this.decalTex('latteArt_' + art + 'V2', gl, (g, w, h) => this.drawLatteArt(g, w, h, art), 512);
            drawMesh(cache.waterLiquid, artTex, null, 0, yL, 0, rL, sc, rL, LX, LY, LZ);
          } else {
            const liqCol = (typeof Coffee !== 'undefined' && Coffee.drinkColor)
              ? Coffee.drinkColor(m)
              : isTea ? [.64, .43, .24]
              : m.milk === 'plain' ? [.56, .39, .24]
              : type === 'espresso' ? [.22, .10, .05]
              : [.16, .08, .04];
            drawMesh(cache.liquid, null, liqCol, 0, yL, 0, rL, sc, rL, LX, LY, LZ);
          }
        }
        gl.uniform4f(u.paint, 0, 0, 0, 0);
        gl.bindTexture(gl.TEXTURE_2D, r.sheet);
      }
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
    } else if (id === 'charger') {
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
    } else if (id === 'racket') {
      r.bar(pt(0, -.092, 0), pt(0, -.026, 0), .0085 * sc, [.16, .14, .13], .0075 * sc);
      r.bar(pt(0, -.026, 0), pt(0, .058, 0), .0038 * sc, [.86, .28, .18], .0032 * sc);
      let prev = null;
      for (let i = 0; i <= 18; i++) {
        const a = (i / 18) * PI * 2;
        const cur = [cos(a) * .042, .112 + sin(a) * .056, 0];
        if (prev) r.bar(pt(...prev), pt(...cur), .0028 * sc, [.14, .15, .17], .0028 * sc);
        prev = cur;
      }
      for (const s of [-.022, -.011, 0, .011, .022]) r.bar(pt(s, .064, 0), pt(s, .160, 0), .0007 * sc, [.92, .93, .95], .0007 * sc);
      for (const q of [.084, .098, .112, .126, .140]) r.bar(pt(-.037, q, 0), pt(.037, q, 0), .0007 * sc, [.92, .93, .95], .0007 * sc);
    } else if (id === 'vball') {
      r.orb(...pt(0, .02, 0), .068 * sc, .068 * sc, [.95, .92, .82], .068 * sc, this.yaw * RAD);
      r.bar(pt(-.062, .035, .02), pt(.062, .01, .02), .008 * sc, [.16, .42, .78], .008 * sc);
      r.bar(pt(-.02, -.042, .03), pt(.03, .082, .02), .008 * sc, [.90, .72, .22], .008 * sc);
    }

    // Unified simple 3D right ball arm supporting the held item; retracts smoothly during close-up 360° inspection.
    if (rk < .55 && r.fpArmWorld) {
      const g = id === 'coffee' ? pt(.038, -.018, -.010)
        : id === 'key' ? pt(.008, .030, -.012)
        : id === 'charger' ? pt(.022, -.006, -.014)
        : id === 'racket' ? pt(.006, -.060, -.008)
        : pt(.045, -.035, -.015);
      const haW = [g[0], g[1] + rise - rk * .18, g[2]];
      const shW = r.fpPt(.38, -.46 - rk * .26, .02);
      const elW = [mix(shW[0], haW[0], .52) + .04, mix(shW[1], haW[1], .52) - .04, mix(shW[2], haW[2], .52)];
      r.fpArmWorld(shW, elW, haW, p.h || 0, mix(.90, .74, rk));
    }
  },

  // ---- Ink & Paint Quick Wheel (Tab) + Pocket Drawer (E in wheel) ----
  buildSlots() {
    const phoneDropped = typeof Sprint !== 'undefined' && !!Sprint.dropped?.phone;
    const phoneGiven = typeof Endings !== 'undefined' && Endings.isPintuTaken() && !Haunt.on;
    const isAway = !!this.w?.isAway?.();
    const out = phoneGiven ? [] : [{
      id: 'phone',
      name: 'Phone',
      note: phoneDropped ? 'Dropped on the ground' : isAway ? 'In pocket' : 'SmartQrNav',
      disabled: phoneDropped,
      equipped: !this.held && !isAway && !phoneDropped,
    }];
    // Keep fast actionable items on the wheel (key & charger stay here for night grabs);
    // flat readable items (notes, campus papers, Dipu's ID card) live in Pocket (E).
    for (const id of ['coffee', 'racket', 'vball', 'key', 'charger']) {
      if (!this.has(id)) continue;
      const m = this.meta(id);
      const note = id === 'coffee' && typeof Folk !== 'undefined' && (Folk.errand === 'coffee' || Folk.errand === 'carry') ? 'For Tuli · Reception' : m.note;
      out.push({id, name: m.name, note, equipped: this.held === id});
    }
    out.push({
      id: 'empty',
      name: 'Empty hand',
      note: 'Put away',
      equipped: !this.held && (isAway || phoneDropped),
    });
    this.slots = out;
    return out;
  },

  pocketItems(tab = this.pocketTab) {
    const notes = [];
    if (this.hasNote) notes.push({id: 'note', ...this.meta('note'), equipped: this.held === 'note'});
    for (const pid of this.paperOrder) {
      if (!this.papers.has(pid)) continue;
      notes.push({id: pid, ...this.meta(pid), equipped: this.held === pid});
    }
    const things = [];
    for (const id of ['card', 'key', 'charger']) {
      if (!this.has(id)) continue;
      things.push({id, ...this.meta(id), equipped: this.held === id});
    }
    if (tab === 'all') return {notes, things};
    return tab === 'things' ? things : notes;
  },

  setView(v) {
    this.view = v === 'pocket' ? 'pocket' : 'wheel';
    if (this.view === 'pocket') {
      this.wheelMode = 'tap';
      this.w?.free?.();
      const {notes, things} = this.pocketItems('all');
      if (this.pocketTab === 'notes' && !notes.length && things.length) this.pocketTab = 'things';
      else if (this.pocketTab === 'things' && !things.length && notes.length) this.pocketTab = 'notes';
      this.pocketIdx = 0;
    }
    this.render();
  },

  inspectFromPocket(id) {
    if (!id || !this.has(id)) return;
    this.close(true);
    this.take(id);
    this.w?.raise?.(true);
  },

  tabDown() {
    if (this.on) { this.close(true); return; }
    this.open('hold');
  },
  tabUp() {
    if (!this.on || this.view !== 'wheel' || this.wheelMode !== 'hold') return;
    const heldMs = performance.now() - this.tabAt;
    if (heldMs >= 220 || hypot(this.aimX, this.aimY) > 18) this.commit();
    else { this.wheelMode = 'tap'; this.w?.free?.(); this.render(); }
  },
  toggle() { this.on ? this.close(true) : this.open('tap'); },

  open(mode = 'tap') {
    if (this.on || !this.el) return;
    this.on = true; this.view = 'wheel'; this.wheelMode = mode; this.tabAt = performance.now();
    this.aimX = 0; this.aimY = 0;
    const slots = this.buildSlots();
    this.hoverIdx = max(0, slots.findIndex(s => s.equipped));
    this.el.hidden = false; document.body.classList.add('bagging');
    if (typeof ArtUI !== 'undefined') ArtUI.usedTab();
    if (mode === 'tap') this.w?.free?.();
    this.render();
  },
  close(restoreLock = true) {
    if (!this.on || !this.el) return;
    this.on = false; this.view = 'wheel'; this.wheelMode = '';
    this.el.hidden = true; document.body.classList.remove('bagging');
    if (restoreLock) this.w?.back?.();
  },
  commit(idx = this.hoverIdx) {
    if (this.view === 'pocket') {
      const list = this.pocketItems(this.pocketTab);
      const item = list[this.pocketIdx];
      if (item) this.inspectFromPocket(item.id);
      return;
    }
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
    if (!this.on || this.view !== 'wheel') return;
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
    if (!this.on || this.view !== 'wheel' || hypot(rx, ry) < .35) return;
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
    if (this.view === 'pocket') {
      const rows = [...this.el.querySelectorAll('.bp-row')];
      if (!rows.length) return;
      this.pocketIdx = cl(this.pocketIdx, 0, rows.length - 1);
      rows.forEach((r, i) => r.classList.toggle('hot', i === this.pocketIdx));
      rows[this.pocketIdx]?.scrollIntoView?.({block: 'nearest'});
      return;
    }
    for (const g of this.el.querySelectorAll('.wheel-slice')) {
      const i = +g.dataset.idx;
      g.classList.toggle('hot', i === this.hoverIdx);
    }
    const hub = this.el.querySelector('.wheel-hub');
    const cur = this.slots[this.hoverIdx];
    if (hub && cur) {
      const badge = cur.disabled ? '<span class="w-state">Unavailable</span>' : (cur.equipped && cur.id !== 'empty' ? '<span class="w-state eq">In hand</span>' : '');
      hub.innerHTML = `<b>${this.esc(cur.name)}</b><small>${this.esc(cur.note)}</small>${badge}`;
    }
  },

  renderPocket() {
    const {notes, things} = this.pocketItems('all');
    const list = this.pocketTab === 'things' ? things : notes;
    if (this.pocketIdx >= list.length) this.pocketIdx = max(0, list.length - 1);
    const rowsHtml = list.length
      ? list.map((it, i) => `<button type="button" class="bp-row${i === this.pocketIdx ? ' hot' : ''}${it.equipped ? ' eq' : ''}" data-idx="${i}">
          <span class="bp-ic">${this.iconSvg(it.id, 'currentColor')}</span>
          <span class="bp-tx"><b>${this.esc(it.name)}</b><small>${this.esc(it.note)}</small></span>
          ${it.equipped ? '<span class="bp-dot" aria-label="In hand"></span>' : ''}
        </button>`).join('')
      : `<div class="bp-empty">Nothing here yet.</div>`;
    this.el.innerHTML = `<div class="bag-pocket" role="region" aria-label="Pocket">
      <div class="bp-head">
        <b>Pocket</b>
        <div class="bp-tabs">
          <button type="button" class="${this.pocketTab === 'notes' ? 'on' : ''}" data-tab="notes">Notes <span>${notes.length}</span></button>
          <button type="button" class="${this.pocketTab === 'things' ? 'on' : ''}" data-tab="things">Things <span>${things.length}</span></button>
        </div>
        <button type="button" class="bp-x" aria-label="Close"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg></button>
      </div>
      <div class="bp-list">${rowsHtml}</div>
    </div>
    <div class="wheel-tip">Click or Enter to inspect · <kbd>E</kbd> Wheel · <kbd>Esc</kbd> Close</div>`;
    for (const tb of this.el.querySelectorAll('.bp-tabs button')) {
      tb.onclick = e => { e.stopPropagation(); this.pocketTab = tb.dataset.tab; this.pocketIdx = 0; this.renderPocket(); };
    }
    this.el.querySelector('.bp-x').onclick = e => { e.stopPropagation(); this.close(true); };
    for (const r of this.el.querySelectorAll('.bp-row')) {
      const i = +r.dataset.idx;
      r.addEventListener('pointerenter', () => { this.pocketIdx = i; this.updateHover(); });
      r.addEventListener('click', e => { e.stopPropagation(); if (list[i]) this.inspectFromPocket(list[i].id); });
    }
  },

  render() {
    if (!this.el) return;
    if (this.view === 'pocket') { this.renderPocket(); return; }
    const slots = this.buildSlots();
    if (this.hoverIdx >= slots.length) this.hoverIdx = 0;
    const {notes, things} = this.pocketItems('all');
    const pCount = notes.length + things.length;
    const n = slots.length, step = 360 / n, cx = 220, cy = 220, rIn = 92, rOut = 204, gap = n > 2 ? 2.6 : 0;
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
    const pocketBtn = `<button type="button" class="bag-pocket-btn"><kbd>E</kbd><span>Pocket</span>${pCount ? `<em>${pCount}</em>` : ''}</button>`;
    const tip = this.wheelMode === 'hold' ? 'Release Tab to equip · Esc cancel' : 'Click or Enter to equip · Esc close';
    this.el.innerHTML = `<div class="wheel-wrap"><svg class="wheel-svg" viewBox="0 0 440 440">${slices}</svg><div class="wheel-hub"></div></div>${pocketBtn}<div class="wheel-tip">${tip}</div>`;
    this.updateHover();
    this.el.querySelector('.bag-pocket-btn')?.addEventListener('pointerdown', e => { e.stopPropagation(); this.setView('pocket'); });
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
    if (k === 'e') { e.preventDefault(); if (!e.repeat) this.setView(this.view === 'pocket' ? 'wheel' : 'pocket'); return true; }
    if (k === 'tab') { e.preventDefault(); if (!e.repeat) { if (this.view === 'pocket') this.setView('wheel'); else this.close(true); } return true; }
    if (k === 'enter' || k === ' ') { e.preventDefault(); if (!e.repeat) this.commit(); return true; }
    if (k === 'b') { e.preventDefault(); if (!e.repeat) { this.close(true); this.stow(); } return true; }
    if (this.view === 'pocket') {
      const list = this.pocketItems(this.pocketTab);
      if (k === 'arrowdown' || k === 's') { e.preventDefault(); if (list.length) { this.pocketIdx = (this.pocketIdx + 1) % list.length; this.updateHover(); } return true; }
      if (k === 'arrowup' || k === 'w') { e.preventDefault(); if (list.length) { this.pocketIdx = (this.pocketIdx - 1 + list.length) % list.length; this.updateHover(); } return true; }
      if (k === 'arrowleft' || k === 'arrowright' || k === 'a' || k === 'd') { e.preventDefault(); this.pocketTab = this.pocketTab === 'notes' ? 'things' : 'notes'; this.pocketIdx = 0; this.renderPocket(); return true; }
      return false;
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
      const m = this.coffeeMeta || {}, type = m.cupType || 'paper';
      if (type === 'paper') {
        r.bar(pt(0, .036, -.052), pt(0, .040, .036), .030, [.84, .15, .14], .040);
        r.bar(pt(0, .040, .034), pt(0, .041, .046), .042, [.95, .94, .91], .042);
      } else if (type === 'water') {
        r.bar(pt(0, .036, -.052), pt(0, .040, .036), .030, [.95, .95, .94], .040);
        r.bar(pt(0, .040, .034), pt(0, .041, .046), .042, [.97, .97, .96], .042);
      } else if (type === 'espresso') {
        r.orb(...pt(-.02, .008, .04), .050, .008, [.94, .94, .92], .050, h);
        r.bar(pt(0, .032, -.028), pt(0, .034, .022), .028, [.96, .96, .94], .034);
      } else if (type === 'mug') {
        r.bar(pt(0, .040, -.052), pt(0, .042, .044), .040, [.93, .91, .87], .042);
        r.bar(pt(0, .041, -.016), pt(0, .041, .006), .0425, [.18, .20, .24], .0425);
      } else {
        r.bar(pt(0, .038, -.072), pt(0, .040, -.038), .036, [.90, .86, .77], .036);
        r.bar(pt(0, .040, -.040), pt(0, .044, .016), .043, [.58, .38, .22], .043);
        r.bar(pt(0, .044, .014), pt(0, .046, .048), .045, [.92, .88, .79], .045);
        if (!m.lidPopped) {
          r.bar(pt(0, .046, .046), pt(0, .047, .062), .050, [.17, .15, .14], .050);
          r.bar(pt(0, .047, .060), pt(0, .047, .072), .043, [.22, .20, .19], .043);
        }
      }
      return;
    }
    if (id === 'racket') {
      r.bar(pt(0, .025, -.32), pt(0, .025, -.16), .018, [.16, .14, .13], .016);
      r.bar(pt(0, .025, -.16), pt(0, .025, .06), .008, [.86, .28, .18], .007);
      let prev = null;
      for (let i = 0; i <= 14; i++) {
        const a = (i / 14) * PI * 2;
        const cur = pt(cos(a) * .095, .025, .19 + sin(a) * .125);
        if (prev) r.bar(prev, cur, .007, [.14, .15, .17], .007);
        prev = cur;
      }
      r.orb(...pt(.12, .03, -.06), .026, .026, [.95, .95, .93], .026, h);
      return;
    }
    if (id === 'vball') {
      r.orb(...pt(0, .11, 0), .11, .11, [.95, .92, .82], .11, h);
      r.bar(pt(-.09, .13, .05), pt(.09, .09, .05), .015, [.16, .42, .78], .015);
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
    if (id === 'coffee') {
      this.savedCoffeeMeta = {...this.coffeeMeta};
      this.coffee = false;
      if (typeof Folk !== 'undefined' && Folk.errand === 'carry') Folk.errand = 'coffee';
    }
    if (id === 'key' && typeof Trap !== 'undefined') Trap.has = false;
    if (id === 'charger' && typeof Trap !== 'undefined') Trap.plugged = false;
    this.drop(id);
  },
  pickBack(id) {
    if (id === 'card' && typeof Hostel !== 'undefined') Hostel.card = 'have';
    if (id === 'coffee') {
      const saved = this.savedCoffeeMeta;
      this.savedCoffeeMeta = null;
      if (saved) {
        this.takeCoffee(saved.cupType || 'paper', saved);
      } else {
        this.coffee = true;
        this.take('coffee');
      }
      if (typeof Folk !== 'undefined' && Folk.errand === 'coffee') Folk.errand = 'carry';
      return;
    }
    if (id === 'key' && typeof Trap !== 'undefined') Trap.has = true;
    if (id === 'charger' && typeof Trap !== 'undefined') Trap.plugged = true;
    this.take(id);
  },
};
