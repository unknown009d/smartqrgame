'use strict';
// The player's bag (Tab) and whatever they carry in their left hand instead of the cane (B puts it away or pulls it out).
// Items stay synced with the real story flags (Hostel.card, Folk.errand, Trap.has, Trap.plugged) so nothing ever drifts out of step.
const Bag = {
  on: false, held: '', last: '', coffee: false, el: null, handEl: null, btn: null, told: false,
  ITEMS: {
    card: {name: 'Dipu’s ID card', note: 'Hostel card · Room 7'},
    coffee: {name: 'Hot coffee', note: 'Hot cup from the pantry'},
    key: {name: 'Main Gate key', note: 'Spare brass key'},
    charger: {name: 'Phone charger', note: 'Keeps the phone alive'},
  },
  /** Ink-and-paint SVG artwork for each item (left hand + inventory icon). */
  svg(id, inHand = false) {
    if (id === 'card') return `<svg viewBox="0 0 180 230" aria-hidden="true">
      <path d="M56 4 C64 46 78 68 86 78 M124 4 C116 46 102 68 94 78" fill="none" stroke="#1e4472" stroke-width="11" stroke-linecap="round"/>
      <path d="M56 4 C64 46 78 68 86 78 M124 4 C116 46 102 68 94 78" fill="none" stroke="#2f6fb0" stroke-width="6" stroke-linecap="round"/>
      <rect x="78" y="68" width="24" height="18" rx="4" fill="#9fb0bd" stroke="#1b2228" stroke-width="3.2"/>
      <g transform="rotate(-4 90 140)">
        <rect x="28" y="84" width="124" height="132" rx="11" fill="#f3ecdb" stroke="#1b2228" stroke-width="4.2"/>
        <path d="M30 112 V95 Q30 86 39 86 H141 Q150 86 150 95 V112 Z" fill="#235789"/>
        <rect x="40" y="94" width="100" height="10" rx="2" fill="#e6f0f8" opacity=".28"/>
        <text x="90" y="105" text-anchor="middle" font-family="Hind,system-ui,sans-serif" font-weight="700" font-size="13" fill="#fff" letter-spacing="1.4">XIELIT</text>
        <rect x="42" y="124" width="40" height="48" rx="5" fill="#d3dce2" stroke="#1b2228" stroke-width="2.6"/>
        <circle cx="62" cy="141" r="10" fill="#8b5a34"/>
        <path d="M47 170 Q47 154 62 154 Q77 154 77 170 Z" fill="#d8a62c"/>
        <text x="92" y="140" font-family="Hind,system-ui,sans-serif" font-weight="700" font-size="17" fill="#182b33">DIPU</text>
        <text x="92" y="156" font-family="Hind,system-ui,sans-serif" font-weight="600" font-size="11" fill="#4f646d">HOSTEL</text>
        <text x="92" y="170" font-family="Hind,system-ui,sans-serif" font-weight="700" font-size="11.5" fill="#a83226">Room 7</text>
        <path d="M42 188 H138 M42 198 H108" stroke="#1b2228" stroke-width="2.6" stroke-linecap="round" opacity=".5"/>
        ${inHand ? '<path d="M22 152 Q36 146 42 162 L40 198 Q26 206 18 190 Z" fill="#b87a4c" stroke="#1b2228" stroke-width="3.8"/>' : ''}
      </g>
    </svg>`;
    if (id === 'coffee') return `<svg viewBox="0 0 180 230" aria-hidden="true">
      <g class="bag-steam" fill="none" stroke="#f6f1e6" stroke-width="5" stroke-linecap="round" opacity=".72">
        <path d="M68 62 Q58 46 68 30 Q76 16 68 6"/>
        <path d="M94 56 Q104 38 94 22 Q86 10 94 2"/>
        <path d="M118 64 Q110 48 119 34"/>
      </g>
      <path d="M48 92 L58 206 Q90 216 122 206 L132 92 Z" fill="#f2ead8" stroke="#1b2228" stroke-width="4.2" stroke-linejoin="round"/>
      <path d="M53 128 L57 176 Q90 184 123 176 L127 128 Q90 135 53 128 Z" fill="#a36e42" stroke="#1b2228" stroke-width="3.6"/>
      <path d="M92 129 L127 128 L123 176 Q107 180 92 180 Z" fill="#7d4f2c" opacity=".45"/>
      <ellipse cx="90" cy="154" rx="12" ry="9" fill="#f2ead8" opacity=".45"/>
      <path d="M40 88 Q90 98 140 88 L136 74 Q90 82 44 74 Z" fill="#322c2a" stroke="#1b2228" stroke-width="3.8" stroke-linejoin="round"/>
      <rect x="64" y="64" width="52" height="14" rx="5" fill="#463e3b" stroke="#1b2228" stroke-width="3.4"/>
      ${inHand ? '<path d="M36 144 Q52 138 58 152 L58 184 Q40 190 32 174 Z" fill="#b87a4c" stroke="#1b2228" stroke-width="3.8"/><path d="M126 146 Q142 140 148 154 L144 186 Q128 190 122 176 Z" fill="#a3683f" stroke="#1b2228" stroke-width="3.8"/>' : ''}
    </svg>`;
    if (id === 'key') return `<svg viewBox="0 0 180 230" aria-hidden="true">
      <g transform="rotate(-24 90 118)">
        <circle cx="90" cy="64" r="34" fill="#d8a62c" stroke="#1b2228" stroke-width="4.2"/>
        <circle cx="90" cy="64" r="14" fill="#30303000" stroke="#1b2228" stroke-width="3.8"/>
        <circle cx="90" cy="64" r="11" fill="#e6c462" opacity=".35"/>
        <rect x="81" y="96" width="18" height="98" rx="6" fill="#d8a62c" stroke="#1b2228" stroke-width="4.2"/>
        <path d="M99 148 H122 V162 H109 V170 H126 V186 H99 Z" fill="#b88416" stroke="#1b2228" stroke-width="3.8" stroke-linejoin="round"/>
        <path d="M84 102 V188" stroke="#f7df8d" stroke-width="3.2" stroke-linecap="round" opacity=".7"/>
      </g>
      <g transform="rotate(14 128 140)">
        <path d="M108 86 L122 110" stroke="#1b2228" stroke-width="3" fill="none"/>
        <rect x="108" y="108" width="52" height="72" rx="7" fill="#efe6d2" stroke="#1b2228" stroke-width="3.4"/>
        <circle cx="134" cy="120" r="4" fill="#1b2228"/>
        <text x="134" y="146" text-anchor="middle" font-family="Hind,system-ui,sans-serif" font-weight="700" font-size="11" fill="#2b3354">MAIN</text>
        <text x="134" y="160" text-anchor="middle" font-family="Hind,system-ui,sans-serif" font-weight="700" font-size="11" fill="#2b3354">GATE</text>
      </g>
      ${inHand ? '<path d="M48 128 Q68 118 76 136 L72 174 Q52 184 44 166 Z" fill="#b87a4c" stroke="#1b2228" stroke-width="3.8"/>' : ''}
    </svg>`;
    return `<svg viewBox="0 0 180 230" aria-hidden="true">
      <path d="M90 144 C90 182 132 178 134 148 C136 118 106 108 114 82 C120 62 146 60 150 76" fill="none" stroke="#1b2228" stroke-width="11" stroke-linecap="round"/>
      <path d="M90 144 C90 182 132 178 134 148 C136 118 106 108 114 82 C120 62 146 60 150 76" fill="none" stroke="#edeef0" stroke-width="5.5" stroke-linecap="round"/>
      <rect x="66" y="42" width="12" height="32" rx="4" fill="#b6bec4" stroke="#1b2228" stroke-width="3.4"/>
      <rect x="102" y="42" width="12" height="32" rx="4" fill="#b6bec4" stroke="#1b2228" stroke-width="3.4"/>
      <rect x="46" y="70" width="88" height="78" rx="14" fill="#f2f3f5" stroke="#1b2228" stroke-width="4.2"/>
      <path d="M110 72 H120 Q132 72 132 84 V134 Q132 146 120 146 H110 Z" fill="#c9d0d6" opacity=".6"/>
      <path d="M56 80 H102" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
      <rect x="142" y="74" width="16" height="24" rx="4" fill="#f2f3f5" stroke="#1b2228" stroke-width="3.4"/>
      <rect x="147" y="96" width="6" height="10" rx="2" fill="#9aa3ab"/>
      ${inHand ? '<path d="M32 104 Q50 96 58 114 L56 150 Q38 158 30 140 Z" fill="#b87a4c" stroke="#1b2228" stroke-width="3.8"/>' : ''}
    </svg>`;
  },
  /** Build DOM nodes once on first init. */
  init(w) {
    this.w = w;
    const el = this.el = document.createElement('div');
    el.id = 'bag'; el.hidden = true; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Bag');
    el.innerHTML = '<section class="card"></section>';
    el.addEventListener('pointerdown', e => { if (e.target === el) this.close(); });
    document.body.append(el);
    const h = this.handEl = document.createElement('div');
    h.id = 'held'; h.hidden = true; h.setAttribute('aria-hidden', 'true');
    document.body.append(h);
    const b = this.btn = document.createElement('button');
    b.id = 'bag-btn'; b.className = 'card'; b.hidden = true; b.setAttribute('aria-label', 'Open bag');
    b.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4ZM3 6h18M16 10a4 4 0 0 1-8 0"/></svg>';
    b.onclick = e => { e.stopPropagation(); b.blur(); this.toggle(); };
    document.body.append(b);
  },
  /** Everything currently carried, derived from real story state. */
  list() {
    const out = [];
    if (typeof Hostel !== 'undefined' && Hostel.card === 'have') out.push('card');
    if (this.coffee || typeof Folk !== 'undefined' && Folk.errand === 'carry') out.push('coffee');
    if (typeof Trap !== 'undefined' && Trap.on && Trap.has) out.push('key');
    if (typeof Trap !== 'undefined' && Trap.on && Trap.plugged) out.push('charger');
    if (this.held && !out.includes(this.held)) this.held = '';
    if (this.last && !out.includes(this.last)) this.last = '';
    return out;
  },
  has(id) { return this.list().includes(id); },
  /** Pick up an item: automatically raise it into the left hand. */
  take(id) {
    if (!this.ITEMS[id]) return;
    if (id === 'coffee') this.coffee = true;
    this.held = id; this.last = id; this.paintHand(); this.syncBtn();
    if (this.on) this.render();
    if (!this.told) { this.told = true; this.w?.hint(typeof Pad !== 'undefined' && Pad.on ? 'Press Y for your bag.' : 'Tab opens your bag · B puts it away.', 5.5); }
  },
  /** Remove an item (given away or lost): bring the cane back if it was in hand. */
  drop(id) {
    if (id === 'coffee') this.coffee = false;
    if (this.held === id) this.held = '';
    if (this.last === id) this.last = '';
    this.paintHand(); this.syncBtn();
    if (this.on) this.render();
  },
  clear() { this.coffee = false; this.held = ''; this.last = ''; this.paintHand(); this.syncBtn(); if (this.on) this.render(); },
  /** B key: stow the held item in your bag, or pull it back out. */
  stow() {
    const all = this.list();
    if (this.held) { this.last = this.held; this.held = ''; this.paintHand(); if (this.on) this.render(); this.w?.hint('Put in bag.', 2.5); return true; }
    const next = this.last && all.includes(this.last) ? this.last : all[0];
    if (!next) { this.w?.hint('Nothing in your bag.', 2.5); return false; }
    this.held = next; this.last = next; this.paintHand(); if (this.on) this.render();
    return true;
  },
  equip(id) {
    if (!this.has(id)) return;
    if (this.held === id) { this.last = id; this.held = ''; }
    else { this.held = id; this.last = id; }
    this.paintHand(); this.render();
  },
  toggle() { this.on ? this.close() : this.open(); },
  open() {
    if (this.on || !this.el) return;
    this.on = true; this.el.hidden = false; document.body.classList.add('bagging');
    this.w?.free?.(); this.render();
    this.el.querySelector('button')?.focus({preventScroll: true});
  },
  close() {
    if (!this.on || !this.el) return;
    this.on = false; this.el.hidden = true; document.body.classList.remove('bagging');
    this.w?.back?.();
  },
  render() {
    const s = this.el?.firstElementChild; if (!s) return;
    const all = this.list();
    const head = `<header><h2>Bag</h2><button type="button" class="bag-x" aria-label="Close bag"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg></button></header>`;
    const body = all.length
      ? `<div class="bag-list">${all.map(id => {
          const it = this.ITEMS[id], inHand = this.held === id;
          const note = id === 'coffee' && typeof Folk !== 'undefined' && (Folk.errand === 'coffee' || Folk.errand === 'carry') ? 'For Tuli · Reception' : it.note;
          return `<button type="button" class="bag-item${inHand ? ' held' : ''}" data-id="${id}"><span class="bag-art">${this.svg(id, false)}</span><span class="bag-txt"><b>${it.name}</b><small>${note}</small></span><span class="bag-tag">${inHand ? 'In hand' : 'In bag'}</span></button>`;
        }).join('')}</div><p class="bag-tip">Select to hold or stow · B quick swap · Tab close</p>`
      : `<p class="bag-empty">Nothing in your bag.</p><p class="bag-tip">Tab or Esc to close</p>`;
    s.innerHTML = head + body;
    s.querySelector('.bag-x').onclick = () => this.close();
    for (const b of s.querySelectorAll('.bag-item')) b.onclick = () => this.equip(b.dataset.id);
  },
  key(e) {
    if (!this.on) return false;
    const k = e.key.toLowerCase();
    if (k === 'escape' || k === 'tab') { e.preventDefault(); if (!e.repeat) this.close(); return true; }
    if (k === 'b') { e.preventDefault(); if (!e.repeat) this.stow(); return true; }
    const all = [...this.el.querySelectorAll('button')];
    const i = all.indexOf(document.activeElement);
    if (k === 'arrowdown' || k === 'arrowright') { e.preventDefault(); all[(i + 1 + all.length) % all.length]?.focus(); return true; }
    if (k === 'arrowup' || k === 'arrowleft') { e.preventDefault(); all[(i - 1 + all.length) % all.length]?.focus(); return true; }
    return false;
  },
  paintHand() {
    if (!this.handEl) return;
    this.handEl.innerHTML = ''; this.handEl.dataset.item = ''; this.handEl.hidden = true;
  },
  syncBtn() {
    if (!this.btn) return;
    const hasAny = this.list().length > 0;
    this.btn.hidden = !hasAny;
  },
  /** Called each frame from main.js to sync bag state & touch button (held item renders in 3D via draw3d). */
  draw() {
    this.list(); this.syncBtn();
    if (this.handEl && !this.handEl.hidden) this.handEl.hidden = true;
  },
  /** Render the held item in real 3D locked rigidly to the lower-left of the view (never shown inside the phone lens). */
  draw3d(r, p, cam) {
    const id = this.held; if (!id || !p) return;
    const h = cam?.yaw ?? p.h, sn = sin(h), cs = cos(h), pitch = cam?.pitch ?? .13;
    const {gait = 0, go = 0} = p, calm = typeof Haunt !== 'undefined' && Haunt.calm;
    const bob = calm ? 0 : go * (.009 * abs(cos(gait * PI / .72)) - .0045);
    const sway = calm ? 0 : go * .008 * sin(gait * PI / 1.44);
    const low = document.body.classList.contains('talking') ? -.055 : 0;
    const k = cl((pitch - .13) / .85, 0, 1);
    const fromCam = cam?.eye
      ? (cx, cy, cz) => { const e = cam.eye, R = cam.r, U = cam.u, F = cam.f; return [e[0] + cx * R[0] + cy * U[0] + cz * F[0], e[1] + cx * R[1] + cy * U[1] + cz * F[1], -(e[2] + cx * R[2] + cy * U[2] + cz * F[2])]; }
      : (cx, cy, cz) => [p.x + cx * cs + cz * sn, 1.62 + cy, p.v - cx * sn + cz * cs];
    // Locked to the camera basis (with a fixed gentle tilt) so looking up, down, or sideways never twists or rolls the cup.
    const ax = -.160 + sway, ay = -.148 + .046 * k + bob + low, az = .280;
    const tilt = -.22, ct = cos(tilt), st = sin(tilt);
    const loc = (lat, dy, fwd) => fromCam(ax + lat, ay + dy * ct - fwd * st, az + dy * st + fwd * ct);
    // Forearm always extends off the bottom-left edge of the viewport so the blunt end can never appear.
    const armEnd = fromCam(-.34, -.36, .14);
    const skin = [.68, .44, .29];
    r.rise = p.y ?? 0;
    if (id === 'coffee') {
      // Paper cup body, cardboard sleeve, upper lip, lid rim, raised dome & fixed sip spout.
      r.bar(loc(0, -.136, 0), loc(0, -.104, 0), .035, [.90, .86, .77], .035);
      r.bar(loc(0, -.106, 0), loc(0, -.050, 0), .043, [.58, .38, .22], .043);
      r.bar(loc(0, -.053, 0), loc(0, -.018, 0), .045, [.92, .88, .79], .045);
      r.bar(loc(0, -.020, 0), loc(0, -.005, 0), .050, [.17, .15, .14], .050);
      r.bar(loc(0, -.006, 0), loc(0, .006, 0), .043, [.22, .20, .19], .043);
      r.bar(loc(-.010, .008, .022), loc(.010, .008, .022), .007, [.15, .13, .12], .007);
      // Continuous left forearm running off-screen + hand & fingers wrapping the sleeve.
      r.bar(armEnd, loc(-.046, -.072, -.010), .028, skin, .024);
      r.orb(...loc(-.044, -.068, -.006), .032, .028, skin, .034, h);
      for (const dy of [-.088, -.070, -.054]) r.bar(loc(-.036, dy, .018), loc(.020, dy - .004, .038), .0095, skin);
      return;
    }
    const up = (lat, dy, fwd) => { const a = fromCam(ax, ay, az); return [a[0] + lat * cs + fwd * sn, a[1] + dy, a[2] - lat * sn + fwd * cs]; };
    if (id === 'card') {
      const y0 = -.105;
      r.cube(...up(0, y0, 0), .078, .100, .006, h + .14, [.91, .88, .80]);
      r.cube(...up(0, y0 + .084, 0), .078, .022, .008, h + .14, [.14, .34, .54]);
      r.cube(...up(-.018, y0 + .042, .004), .024, .032, .005, h + .14, [.66, .72, .76]);
      r.cube(...up(.016, y0 + .048, .004), .030, .008, .004, h + .14, [.70, .24, .20]);
      r.cube(...up(0, y0 + .108, 0), .020, .016, .010, h + .14, [.62, .67, .72]);
      r.bar(up(-.01, y0 + .114, 0), armEnd, .005, [.17, .40, .68]);
      r.bar(up(.01, y0 + .114, 0), fromCam(-.14, -.34, .12), .005, [.17, .40, .68]);
      r.bar(armEnd, up(-.032, y0 + .018, -.010), .028, skin, .024);
      r.orb(...up(-.030, y0 + .020, -.005), .028, .024, skin, .030, h);
      return;
    }
    if (id === 'key') {
      const y0 = -.055, gold = [.84, .63, .16], tag = [.90, .86, .76];
      r.bar(up(-.005, y0, -.02), up(.032, y0 + .068, .04), .009, gold);
      r.orb(...up(-.008, y0 - .008, -.022), .028, .028, gold, .010, h + .2);
      r.cube(...up(.042, y0 + .058, .042), .026, .010, .012, h + .2, [.72, .52, .12]);
      r.bar(up(-.01, y0 - .01, -.02), up(-.052, y0 - .040, -.01), .003, [.35, .36, .38]);
      r.cube(...up(-.055, y0 - .052, -.008), .038, .054, .005, h - .25, tag);
      r.bar(armEnd, up(-.024, y0 - .010, -.020), .028, skin, .024);
      r.orb(...up(-.020, y0 - .008, -.016), .028, .026, skin, .030, h);
      return;
    }
    // Phone charger: white adapter brick, metal prongs & coiled cord.
    const y0 = -.095;
    r.cube(...up(0, y0, 0), .068, .062, .044, h + .12, [.90, .91, .93]);
    r.bar(up(-.016, y0 + .062, 0), up(-.016, y0 + .092, 0), .0055, [.68, .72, .76]);
    r.bar(up(.016, y0 + .062, 0), up(.016, y0 + .092, 0), .0055, [.68, .72, .76]);
    r.bar(up(.034, y0 + .022, 0), up(.066, y0 + .056, .018), .006, [.86, .87, .89]);
    r.bar(up(.066, y0 + .056, .018), up(.046, y0 + .092, -.006), .006, [.86, .87, .89]);
    r.bar(armEnd, up(-.030, y0 + .022, -.010), .028, skin, .024);
    r.orb(...up(-.028, y0 + .024, -.005), .028, .024, skin, .030, h);
  },
  /** Render a bag item lying on the floor after the player trips and drops it. */
  drawDropped(r, it) {
    if (!it) return;
    const {id, x, y, v, h} = it, sn = sin(h), cs = cos(h);
    const pt = (lat, dy, fwd) => [x + lat * cs + fwd * sn, y + dy, v - lat * sn + fwd * cs];
    r.rise = 0;
    if (id === 'coffee') {
      // Tipped paper cup lying on its side with lid still snapped on.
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
    // Charger lying flat on the floor.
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
  LABEL: {card: 'ID card', coffee: 'coffee', key: 'key', charger: 'charger'},
};
