'use strict';
// A game controller, as an Xbox or a PlayStation has it: the left stick walks, the right one looks around, and the buttons do
// what the keys do. Whatever was touched last counts, so keyboard, mouse and touch go on as before, and every hint on the
// screen names the buttons only while a controller is in use. Browsers show a controller only once a button on it has been
// pressed, and only on a safe address (https or localhost).
const Pad = {
  on: false, x: 0, y: 0, fast: false, back: false, at: null, was: [], skip: new Set(), look: {x: 0, y: 0}, next: 0, moved: 0, movedAt: 0, usedAt: -1e9,
  /** The numbers of the browser's standard layout. */
  B: {use: 0, close: 1, talk: 2, torch: 3, behind: 4, hurry: 5, lift: 6, tap: 7, map: 8, pause: 9, sprint: 10, keep: 11, up: 12, down: 13, left: 14, right: 15},
  NAMES: {xbox: ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'View', 'Start', 'left stick', 'right stick'], sony: ['Cross', 'Circle', 'Square', 'Triangle', 'L1', 'R1', 'L2', 'R2', 'Share', 'Options', 'left stick', 'right stick']},
  /** What stands on the four round buttons of a PlayStation controller. */
  SHAPE: ['<path d="M18 6 6 18M6 6l12 12"/>', '<circle cx="12" cy="12" r="10"/>', '<rect width="18" height="18" x="3" y="3" rx="2"/>', '<path d="M13.73 4a2 2 0 0 0-3.46 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/>'],
  WALK: .18, LOOK: .14, ROUND: 2.7, NOD: 1.65, // the sticks' dead middle, and how fast a full push turns, in radians a second
  el: id => document.getElementById(id),
  /** [w]: what it needs of the walk (main.js). */
  init(w) {
    this.w = w; this.has = typeof navigator.getGamepads === 'function'; const e = this.list = document.createElement('dl'); e.className = 'pads'; const own = document.querySelector('#controls dl'), row = document.createElement('div'); row.innerHTML = `<dt>Controller</dt><dd>${this.has ? 'Press any button on it' : 'Needs an address with https'}</dd>`; own.append(row); own.after(e);
    const off = () => { if (this.on && this.mute()) Voice.unlock(); this.use(false); }; addEventListener('keydown', off, true); addEventListener('pointerdown', e => { if (!this.on) return; off(); if (Pause.on) { e.stopPropagation(); e.preventDefault(); } /* the menu was only for the controller just now */ }, true);
    addEventListener('mousemove', e => { if (!this.on) return; const now = performance.now(); if (now - this.movedAt > 400) this.moved = 0; this.movedAt = now; this.moved += abs(e.movementX) + abs(e.movementY); if (this.moved > 14 && now - this.usedAt > 400) off(); }, true); this.words();
  },
  // ---- What the buttons are called ----
  n(k) { const i = this.B[k]; return i > 11 ? `D-pad ${k}` : this.NAMES[this.sony ? 'sony' : 'xbox'][i]; },
  key(k) { const i = this.B[k]; return this.sony && i < 4 ? `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="${this.n(k)}">${this.SHAPE[i]}</svg>` : this.n(k); },
  /** The same hint, for a controller. */
  say(t) {
    if (!this.on) return t; const n = k => this.n(k); if (/^(Click|Drag|Turn your phone) to look around|^(Drag|Turn).*look around/.test(t)) return `Left stick to walk, ${n('hurry')} to hurry, right stick to look. ${n('talk')} talks to the app.`; if (/^Hold right click to lift|^Press E or hold right click/.test(t)) return `${n('lift')} lifts the phone, D-pad + ${n('use')} uses it. ${n('pause')} pauses.`;
    if (/^The phone is off/.test(t)) return `The phone is off. ${n('down')} opens it.`; if (/tell it where to take you/.test(t)) return `Press ${n('talk')} and tell it where to take you.`; if (/sweep your cane/.test(t)) return `Press ${n('close')} to sweep your cane.`; return t.replace('Hold R ', `Hold ${n('behind')} `).replace('Q lets it', `${n('left')} lets it`);
  },
  /** Every place on the screen where a key stands. */
  words() {
    const b = document.body; b.classList.toggle('pad', this.on); for (const [id, key, k] of [['smash', 'Space', 'use'], ['lamp', 'F', 'torch']]) this.el(id).firstElementChild.innerHTML = this.on ? this.key(k) : key;
    const n = k => this.n(k); this.list.innerHTML = [['Left stick', 'Walk'], ['Right stick', 'Look around'], [n('hurry'), 'Hurry'], [`Hold ${n('lift')}`, 'Lift the phone'], [n('talk'), 'Talk to the app'], [n('pause'), 'Pause'], [`Hold ${n('behind')}`, 'Look back while you walk on', 'more'], ['Press the right stick', 'Keep the phone up', 'more'], [n('tap'), 'Tap the phone', 'more'], [n('down'), 'Phone away, or open', 'more'], [`Hold ${n('down')}`, 'Phone home screen', 'more'], [n('right'), 'Turn the phone in your hand: volume, power button', 'more'], [n('left'), 'App silent, or talking', 'more'], [n('up'), 'Phone’s camera', 'more'], [n('use'), 'Doors, and whatever a word stands beside', 'late'], [n('close'), 'Sweep cane / Back, close map or note'], [n('torch'), 'Bag (day) / Torch (night)'], [n('map'), 'Map', 'more']].map(([k, t, c]) => `<div${c ? ` class="${c}"` : ''}><dt>${k}</dt><dd>${t}</dd></div>`).join(''); this.w.again();
  },
  /** A controller is what they hold now, or it isn't any more. */
  use(on) { if (on) this.usedAt = performance.now(); if (this.on === on) return; this.on = on; this.moved = 0; if (!on) this.drop(); else this.w.still(); this.words(); if (Pause.on && Pause.page === 'controls') Pause.show('controls'); },
  /** Everything let go. */
  drop() { this.x = this.y = this.look.x = this.look.y = 0; this.fast = this.back = this.run = false; this.finger = 0; this.downHeld = 0; this.downHome = false; if (this.lifted) { this.lifted = false; this.w.lift(false); } if (this.hand) { this.hand = false; Trap.let(); } },

  // ---- What it says ----
  /** The one in use: whichever was touched last. */
  find() {
    let all = []; try { all = [...navigator.getGamepads?.() || []].filter(p => p?.connected && p.buttons.length > 1); } catch { /* not on this address */ } const busy = p => p.buttons.some(b => b.pressed) || p.axes.slice(0, 4).some(a => abs(a) > .6), good = all.filter(p => p.mapping === 'standard');
    if (!good.length && !this.odd && all.some(p => p.buttons.some(b => b.pressed))) { this.odd = true; this.w.hint('The browser doesn’t know this controller’s buttons.', 6); } const mine = good.find(p => p.index === this.at); return mine && (busy(mine) || !good.some(busy)) ? mine : good.find(busy) || mine || good[0] || null;
  },
  /** Without its dead middle: [right, down], and how far. */
  stick(x = 0, y = 0, dead = .15) { const l = hypot(x, y), k = cl((l - dead) / (.94 - dead)); return k ? [x / l * k, y / l * k, k] : [0, 0, 0]; },
  tick(dt) {
    if (!this.has) return; const p = document.hasFocus() ? this.find() : null, B = this.B;
    if (!p) { if (this.at !== null) { const lost = this.on && document.hasFocus(); this.at = null; this.was = []; this.drop(); if (lost) { this.use(false); Pause.open(); } } return; } // pulled out in the middle of it: everything waits
    const now = p.buttons.map((b, i) => b.pressed || b.value > (i === 6 || i === 7 ? this.was[i] ? .2 : .35 : .5)); if (p.index !== this.at) { this.at = p.index; this.sony = /054c|dualsense|dualshock|playstation/i.test(p.id); this.skip = new Set(now.map((q, i) => q ? i : -1)); this.was = []; if (this.on) this.words(); } // the press that showed it to us does nothing else
    const [lx, ly, lk] = this.stick(p.axes[0], p.axes[1], this.WALK), [rx, ry, rk] = this.stick(p.axes[2], p.axes[3], this.LOOK); if (lk || rk || now.some(q => q)) this.use(true); now.forEach((q, i) => { if (!q) this.skip.delete(i); else if (this.skip.has(i)) now[i] = false; });
    const was = this.was; this.was = now; const down = k => now[B[k]] && !was[B[k]], up = k => !now[B[k]] && was[B[k]]; if (!this.on) return;
    // One step in a menu, and more of them while it's held
    const way = now[B.up] || ly < -.55 ? 'up' : now[B.down] || ly > .55 ? 'down' : now[B.left] || lx < -.55 ? 'left' : now[B.right] || lx > .55 ? 'right' : ''; let go = ''; if (way !== this.way) { this.way = way; this.next = .38; go = way; } else if (way && (this.next -= dt) <= 0) { this.next = .11; go = way; }
    const dway = now[B.up] ? 'up' : now[B.down] ? 'down' : now[B.left] ? 'left' : now[B.right] ? 'right' : ''; this.dgo = ''; if (dway !== this.dway) { this.dway = dway; this.dnext = .38; this.dgo = dway; } else if (dway && (this.dnext -= dt) <= 0) { this.dnext = .11; this.dgo = dway; }
    if (Pause.on) { this.drop(); if (Pause.dev) { if (down('close') || down('pause')) Pause.key({key: 'Escape', code: 'Escape', preventDefault() {}}); else this.pick('#menu button', go, down); } else this.paused(go, down); return; } if (typeof Bag !== 'undefined' && Bag.on) { this.drop(); if (down('close') || down('pause') || down('torch')) Bag.close(true); else if (down('use')) Bag.commit(); else if (lk > .35 || rk > .35) Bag.stickSelect(lk > .35 ? lx : rx, lk > .35 ? ly : ry); else if (go && Bag.slots?.length) { Bag.hoverIdx = (Bag.hoverIdx + (/left|up/.test(go) ? -1 : 1) + Bag.slots.length) % Bag.slots.length; Bag.updateHover(); } return; } if (typeof Home !== 'undefined' && Home.on) { this.drop(); if (Home.choosing || Home.ended) this.pick('#home-ui button', go, down); return; } if (this.w.titled()) { this.pick('#tours button,#tours a', go, down); return; } if (!this.el('sheet').hidden) { this.drop(); if (down('close') || down('talk')) this.w.talk(); else if (down('pause')) Pause.open(); else this.pick('#phrases button', go, down); return; }
    if (down('pause')) { this.drop(); Pause.open(); return; } if (typeof Desk !== 'undefined' && Desk.on) { this.drop(); this.desk(dt, go, down, ly, ry); return; } if (typeof Lore !== 'undefined' && Lore.reading || typeof Trap !== 'undefined' && Trap.book) { this.drop(); this.book(dt, ly, ry, now[B.up], now[B.down], down); return; } if (this.w.touring()) { if (lk > .5 && !way.match(/left|right/)) { this.w.roam(); return; } if (down('hurry')) this.w.tour(1); else if (down('behind')) this.w.tour(-1); else this.pick('#steps button', now[B.left] || now[B.right] ? go : '', down); return; }
    this.play(dt, now, down, up, [lx, ly, lk], [rx, ry, rk], go);
  },
  // ---- Menus ----
  /** Whether an element can actually be seen and focused. */
  seen(el) { if (!el || el.disabled || el.hidden || el.closest('[hidden]')) return false; const r = el.getBoundingClientRect(); if (r.width <= 0 || r.height <= 0) return false; const s = getComputedStyle(el); return s.display !== 'none' && s.visibility !== 'hidden'; },
  /** Interactive elements inside [root], including clickable non-buttons. */
  focusables(root) {
    if (!root) return [];
    const q = 'button,a,input,textarea,select,[role="button"],[data-go],.player,.handset,#ping,[tabindex]';
    return [...root.querySelectorAll(q)].filter(el => {
      if (el.tabIndex < 0 && !el.matches('button,a,input,textarea,select,[role="button"],[data-go],.player,.handset,#ping')) return false;
      return this.seen(el);
    }).map(el => { if (!el.matches('button,input,textarea,select,a[href]') && !el.hasAttribute('tabindex')) el.setAttribute('tabindex', '0'); return el; });
  },
  /** Move focus spatially in [all] towards [dir] ('up'|'down'|'left'|'right'). */
  step2d(all, dir, cur, wrap = true) {
    if (!all.length) return null;
    const idx = all.indexOf(cur);
    if (idx < 0) { const t = all[0]; t.focus({preventScroll: true}); t.scrollIntoView?.({block: 'nearest', inline: 'nearest'}); return t; }
    const cr = cur.getBoundingClientRect(), cx = cr.left + cr.width / 2, cy = cr.top + cr.height / 2;
    const ov = (a0, a1, b0, b1) => max(0, min(a1, b1) - max(a0, b0));
    let best = null, bestS = Infinity;
    for (let i = 0; i < all.length; i++) {
      if (i === idx) continue;
      const r = all[i].getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, dx = x - cx, dy = y - cy;
      const ovX = ov(cr.left, cr.right, r.left, r.right), ovY = ov(cr.top, cr.bottom, r.top, r.bottom);
      const minW = min(cr.width, r.width), minH = min(cr.height, r.height);
      let prim = 0, gap = 0, centerPerp = 0;
      if (dir === 'up' && dy < -3 && ovY < minH * .5) { prim = -dy; centerPerp = abs(dx); gap = max(0, max(cr.left, r.left) > min(cr.right, r.right) ? max(r.left - cr.right, cr.left - r.right) : 0); }
      else if (dir === 'down' && dy > 3 && ovY < minH * .5) { prim = dy; centerPerp = abs(dx); gap = max(0, max(cr.left, r.left) > min(cr.right, r.right) ? max(r.left - cr.right, cr.left - r.right) : 0); }
      else if (dir === 'left' && dx < -3 && ovX < minW * .5) { prim = -dx; centerPerp = abs(dy); gap = max(0, max(cr.top, r.top) > min(cr.bottom, r.bottom) ? max(r.top - cr.bottom, cr.top - r.bottom) : 0); }
      else if (dir === 'right' && dx > 3 && ovX < minW * .5) { prim = dx; centerPerp = abs(dy); gap = max(0, max(cr.top, r.top) > min(cr.bottom, r.bottom) ? max(r.top - cr.bottom, cr.top - r.bottom) : 0); }
      else continue;
      const s = prim + 2.5 * gap + .05 * centerPerp;
      if (s < bestS) { bestS = s; best = all[i]; }
    }
    const target = best || (wrap && (dir === 'up' || dir === 'down') ? all[(idx + (dir === 'up' ? -1 : 1) + all.length) % all.length] : cur);
    target.focus({preventScroll: true});
    target.scrollIntoView?.({block: 'nearest', inline: 'nearest'});
    return target;
  },
  /** Nearest vertically scrollable container for [el], or [fallback]. */
  scroller(el, root) {
    let q = el;
    while (q && q !== document.body) {
      if (q.scrollHeight > q.clientHeight + 2) { const ov = getComputedStyle(q).overflowY; if (ov === 'auto' || ov === 'scroll') return q; }
      if (q === root) break;
      q = q.parentElement;
    }
    if (root) {
      const cands = [...root.querySelectorAll('.xo-big .side, .xo-big .reel, .xo-notes, .page, .xo, .log, .list, pre, .view, .term')];
      const hit = cands.find(c => this.seen(c) && c.scrollHeight > c.clientHeight + 2);
      if (hit) return hit;
      if (root.scrollHeight > root.clientHeight + 2) return root;
    }
    return null;
  },
  scrollPane(el, root, ry, dt) { if (abs(ry) <= .15) return; const s = this.scroller(el, root); if (s) s.scrollTop += ry * 640 * dt; },
  /** The computer at the desk (Desk.on): focus stays in the topmost open layer. */
  desk(dt, go, down, ly, ry) {
    const root = Desk.el; if (!root) return;
    const win = Desk.top && !Desk.top.away && Desk.top.el?.isConnected ? Desk.top.el : null;
    const find = sel => (win && [...win.querySelectorAll(sel)].find(el => this.seen(el))) || [...root.querySelectorAll(sel)].find(el => !el.closest('.away') && this.seen(el)) || null;
    const big = find('.xo-big'), notes = find('.xo-notes'), drop = find('.drop'), fly = find('.fly');
    if (big || notes || drop || fly || !win) this.deskBar = false;
    const scope = big || notes || drop || fly || (this.deskBar ? root.querySelector('.task') : null) || win || root;
    const scrollFb = scope.querySelector('.page, .xo, .log, pre, .view, .term, .list') || scope;
    if (down('close')) {
      if (big) (big.querySelector('.shut') ? big.querySelector('.shut').click() : typeof Xocial !== 'undefined' && Xocial.shut());
      else if (notes) notes.remove();
      else if (drop) { const openBtn = drop.parentElement?.querySelector('button[aria-expanded="true"]'); if (openBtn) openBtn.click(); else drop.remove(); }
      else if (fly) Desk.shut();
      else if (this.deskBar) { this.deskBar = false; }
      else if (win) Desk.end(Desk.top);
      else Desk.close();
      setTimeout(() => Desk.on && this.deskEnsure(), 30);
      return;
    }
    if (down('torch') && !big) { this.deskBar = false; root.querySelector('.task .begin')?.click(); setTimeout(() => Desk.on && this.deskEnsure(), 30); return; }
    if (down('behind') || down('hurry')) {
      const d = down('hurry') ? 1 : -1;
      if (big) { big.querySelector(d > 0 ? '.go.r' : '.go.l')?.click(); return; }
      const wins = [...Desk.wins.values()].filter(w => !w.away);
      if (wins.length > 1) { this.deskBar = false; const i = wins.indexOf(Desk.top); Desk.front(wins[(i + d + wins.length) % wins.length]); setTimeout(() => Desk.on && this.deskEnsure(), 30); return; }
    }
    if (down('map') && !big && !notes && !drop && !fly) {
      this.deskBar = !this.deskBar && !!win;
      const targetScope = this.deskBar ? root.querySelector('.task') : win || root;
      const t = this.focusables(targetScope)[0];
      if (t) { t.focus({preventScroll: true}); t.scrollIntoView?.({block: 'nearest'}); }
      return;
    }
    const all = this.focusables(scope);
    const cur = all.includes(document.activeElement) ? document.activeElement : null;
    if (!cur && all.length && (go || down('use'))) { all[0].focus({preventScroll: true}); all[0].scrollIntoView?.({block: 'nearest'}); return; }
    if (go) {
      if (cur && cur.tagName === 'INPUT' && cur.type === 'range' && (go === 'left' || go === 'right')) {
        const step = Number(cur.step) || 10, lo = Number(cur.min || 0), hi = Number(cur.max || 100);
        cur.value = cl(Number(cur.value) + (go === 'right' ? step : -step), lo, hi);
        cur.dispatchEvent(new Event('input', {bubbles: true}));
      } else this.step2d(all, go, cur, true);
    } else if (down('use') && cur) {
      if (cur.matches('.icons button, .explorer .item') && cur.ondblclick) cur.ondblclick();
      else if (cur.tagName === 'INPUT' && !/^(range|button|submit|checkbox)$/.test(cur.type) || cur.tagName === 'TEXTAREA') cur.focus();
      else cur.click();
      setTimeout(() => Desk.on && this.deskEnsure(), 30);
    }
    this.scrollPane(cur || scrollFb, scrollFb, ry, dt);
  },
  deskEnsure() {
    if (!Desk.on || !Desk.el) return;
    const root = Desk.el, find = sel => [...root.querySelectorAll(sel)].find(el => !el.closest('.away') && this.seen(el)) || null;
    const scope = find('.xo-big') || find('.xo-notes') || find('.drop') || find('.fly') || (Desk.top && !Desk.top.away && Desk.top.el?.isConnected ? Desk.top.el : null) || root;
    const all = this.focusables(scope);
    if (all.length && !all.includes(document.activeElement)) { all[0].focus({preventScroll: true}); all[0].scrollIntoView?.({block: 'nearest'}); }
  },
  /** Papers and the notebook (#book): scroll with stick/D-pad, close with A or B. */
  book(dt, ly, ry, upBtn, downBtn, down) {
    if (down('close') || down('use')) {
      if (typeof Trap !== 'undefined' && Trap.book) Trap.shut();
      else if (typeof Lore !== 'undefined' && Lore.reading) Lore.stepNote();
      return;
    }
    const e = this.el('book'); if (!e) return;
    const s = abs(ry) > .15 ? ry : abs(ly) > .35 ? ly : downBtn ? 1 : upBtn ? -1 : 0;
    if (s) e.scrollTop += s * 460 * dt;
  },
  /** From one to the next, and in. */
  pick(which, go, down) { const all = [...document.querySelectorAll(which)].filter(b => this.seen(b)), i = all.indexOf(document.activeElement); if (!all.length) return; if (go) { const t = all[i < 0 ? 0 : (i + (/up|left/.test(go) ? -1 : 1) + all.length) % all.length]; t.focus({preventScroll: true}); t.scrollIntoView?.({block: 'nearest'}); } else if (down('use')) { if (i < 0) all[0].focus({preventScroll: true}); else { all[i].blur(); all[i].click(); } } },
  paused(go, down) {
    const key = k => Pause.key({key: k, code: k, preventDefault() {}}), a = document.activeElement; if (down('pause')) { Pause.close(); return; } if (down('close')) { key('Escape'); return; } if (down('map')) { if (Pause.page === 'map') Pause.close(); else Pause.show('map'); return; }
    if (down('behind')) key('ArrowLeft'); else if (down('hurry')) key('ArrowRight'); else if (go) key(`Arrow${go[0].toUpperCase()}${go.slice(1)}`); else if (down('use') && Pause.sheet.contains(a) && a !== Pause.sheet) a.click();
  },
  // ---- The walk ----
  /** A browser plays nothing before a key or the mouse was pressed once; a controller's button doesn't count. */
  mute: () => Voice.on && Voice.ctx?.state !== 'running',
  play(dt, now, down, up, [lx, ly, lk], [rx, ry, rk], go = '') {
    const w = this.w, B = this.B, near = 1 - exp(-dt * 24); if (!this.asked && (this.waits = (this.waits || 0) + dt) > 1.5) { this.asked = true; if (this.mute()) w.hint('Press any key once for the sound.', 9); }
    const appsOpen = !this.el('apps').hidden;
    const phoneUI = w.raised() && !Inspect.on && !Wheel.on && !Haunt.frozen && !(typeof Desk !== 'undefined' && Desk.on) && this.el('sheet').hidden;
    if (phoneUI && appsOpen) {
      this.x = this.y = this.look.x = this.look.y = 0; this.fast = this.back = this.run = false;
      if (abs(ry) > .15) this.scrollPane(document.activeElement, this.el('apps'), ry, dt);
      if (down('use')) { w.phonePress?.(); return; }
      if (go) { w.phoneNav?.(go); return; }
      if (down('close')) { w.phoneBack?.(); return; }
      if (down('talk')) { w.talk(); return; }
      if (down('torch')) { if (Haunt.on || Sky.dark) Trap.light(); else if (typeof Bag !== 'undefined') Bag.toggle(); }
      if (down('map')) w.map();
      if (down('keep')) w.keep();
      return;
    }
    this.x = lx; this.y = -ly; if (down('sprint')) this.run = !this.run; if (lk < .1) this.run = false; this.fast = lk > .1 && (now[B.hurry] || !!this.run); this.back = !!now[B.behind];
    if (Wheel.on) { if (rk > .4) Wheel.aim(rx, ry); if (down('left') || down('up')) Wheel.step(-1); else if (down('right') || down('down')) Wheel.step(1); else if (down('use') && Wheel.sel >= 0) Wheel.pick(); else if (down('close')) Folk.leave(); return; }
    { const k = rk ** .8 * (w.raised() ? .7 : 1), q = this.look; for (const [a, v] of [['x', rx * k * this.ROUND], ['y', ry * k * this.NOD]]) { q[a] += (v - q[a]) * near; if (!rk && abs(q[a]) < .01) q[a] = 0; } if (q.x || q.y) w.look(q.x * dt, q.y * dt); }
    { const sport = (typeof Cricket !== 'undefined' && Cricket.play) ? Cricket : (typeof Badminton !== 'undefined' && Badminton.play) ? Badminton : (typeof Volleyball !== 'undefined' && Volleyball.play) ? Volleyball : (typeof Carrom !== 'undefined' && Carrom.play) ? Carrom : null;
    if (sport && !Wheel.on && !Folk.with && !Haunt.frozen && !w.raised()) {
      this.back = false;
      if (down('use')) sport.onSpaceDown(App.you, this.fast, lx, -ly);
      if (up('use')) sport.onSpaceUp(App.you);
      if (down('tap') || down('talk')) sport.onSmashPress(App.you);
      if (down('close')) sport.onDive(App.you, lx, -ly);
      if (down('behind')) sport.onTrick(App.you);
      if (down('torch')) sport.handOver(App.you, null);
      return;
    } }
    if (Inspect.on) { this.x = this.y = this.look.x = this.look.y = 0; const to = now[B.left] || lx < -.55 || rx < -.55 ? -1 : now[B.right] || lx > .55 || rx > .55 ? 1 : 0; if (to && to !== this.to) Inspect.turn(to); this.to = to; if (now[B.up] || ly < -.55 || ry < -.55) Inspect.sel = 'up'; if (now[B.down] || ly > .55 || ry > .55) Inspect.sel = 'down'; if (now[B.use]) Inspect.push(!down('use')); if (down('close') || down('lift')) Inspect.end(); return; }
    const lift = !!now[B.lift]; if (lift !== !!this.lifted) { this.lifted = lift; w.lift(lift); }
    // A finger on the phone's screen, as with the left mouse button: a tap, or held for talking
    if (down('tap')) this.finger = 1e-3; if (this.finger) { this.finger += dt; if (up('tap')) { this.finger = 0; if (!Haunt.frozen) w.tap(); } else if (this.finger > .45) { this.finger = 0; if (!Haunt.frozen) w.talk(); return; } }
    const bar = this.el('walkbar'), lifts = !bar.hidden && !!bar.firstChild;
    if (up('use')) { this.hand = false; Trap.let(); } if (down('use')) { if (Haunt.frozen) { if (Dawn.on) Dawn.pull(); } else if (typeof Sprint !== 'undefined' && Sprint.down > 0) Sprint.push(); else if (typeof Sprint !== 'undefined' && Sprint.offer?.(App.you)) Sprint.offer(App.you).do(); else if (phoneUI && w.phonePress?.()) {} else if (lifts && bar.contains(document.activeElement)) this.pick('#walkbar button', '', down); else if (Den.locked) Den.hit(); else if (!Haunt.on && Folk.offer()) Folk.offer().do(); else if (Trap.on) { this.hand = true; Trap.act(); } else if (lifts) this.pick('#walkbar button', '', down); }
    if (Haunt.frozen) return;
    if (phoneUI) { if (this.dgo) { w.phoneNav?.(this.dgo); return; } if (down('close')) { w.phoneBack?.(); return; } if (down('talk')) { w.talk(); return; } if (down('torch')) { if (Haunt.on || Sky.dark) Trap.light(); else if (typeof Bag !== 'undefined') Bag.toggle(); } if (down('map')) w.map(); if (down('keep')) w.keep(); return; }
    if (lifts && (down('left') || down('right'))) { this.pick('#walkbar button', down('left') ? 'left' : 'right', down); return; }
    // Tap D-pad down: phone away/open; hold D-pad down: phone home screen (H).
    if (down('down')) { this.downHeld = 1e-4; this.downHome = false; }
    if (this.downHeld > 0 && now[B.down]) { this.downHeld += dt; if (this.downHeld > .38 && !this.downHome) { this.downHome = true; w.home?.(); } }
    if (up('down') && this.downHeld > 0) { const was = this.downHome; this.downHeld = 0; this.downHome = false; if (!was) w.pocket(); }
    if (down('talk')) { w.talk(); return; } if (down('close')) { if (!w.close()) w.sweep?.(); } if (down('torch')) { if (Haunt.on || Sky.dark) Trap.light(); else if (typeof Bag !== 'undefined') Bag.toggle(); } if (down('map')) w.map(); if (down('keep')) w.keep(); if (down('up')) w.camera(); if (down('left')) w.hush(); if (down('right')) { this.to = 1; w.turn(); }
  },
};
