'use strict';
// The pause menu: Esc stops the walk, blurs whatever is in sight and lays a painted sheet over it. Its map puts the
// walker down in any room on any floor, but never in the haunted hours: there everybody walks. The key ` in here
// opens the developer's panel (views, time of day, weather, things in the way); nothing on the screen speaks of it.
const Pause = {
  on: false, dev: false, page: '', f: 0, spots: null, over: null, box: null, to: null, at: 0,
  /** [w]: what it needs of the walk (main.js). */
  init(w) {
    this.w = w; const root = this.root = document.createElement('div'); root.id = 'pause'; root.hidden = true; root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'Paused');
    // Paper with a torn edge and an ink line round it; one stroke of a dry brush; a hand that isn't quite steady
    root.innerHTML = `<svg width="0" height="0" aria-hidden="true"><defs>
      <filter id="torn" color-interpolation-filters="sRGB" x="-4%" y="-4%" width="108%" height="108%"><feTurbulence type="fractalNoise" baseFrequency=".018 .024" numOctaves="4" seed="8" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="15" xChannelSelector="R" yChannelSelector="G" result="p"/><feMorphology in="p" operator="dilate" radius="1.5" result="d"/><feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2" seed="3" result="m"/><feDisplacementMap in="d" in2="m" scale="5" xChannelSelector="G" yChannelSelector="R" result="e"/><feFlood class="line" result="l"/><feComposite in="l" in2="e" operator="in" result="ink"/><feTurbulence type="fractalNoise" baseFrequency=".0035 .006" numOctaves="5" seed="21"/><feColorMatrix values="0 0 0 0 .55 0 0 0 0 .42 0 0 0 0 .25 .5 0 0 0 -.14" result="w"/><feComposite in="w" in2="p" operator="in" result="wash"/><feMerge><feMergeNode in="ink"/><feMergeNode in="p"/><feMergeNode in="wash"/></feMerge></filter>
      <filter id="brush" color-interpolation-filters="sRGB" x="-6%" y="-30%" width="112%" height="160%"><feTurbulence type="fractalNoise" baseFrequency=".007 .19" numOctaves="3" seed="5" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="22" xChannelSelector="R" yChannelSelector="B" result="s"/><feColorMatrix in="n" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -8 0 0 0 5.9" result="m"/><feComposite in="s" in2="m" operator="in"/></filter>
      <filter id="hand" color-interpolation-filters="sRGB" x="-3%" y="-6%" width="106%" height="112%"><feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="2" seed="11" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="3.2" xChannelSelector="R" yChannelSelector="G"/></filter>
      <filter id="sketch" color-interpolation-filters="sRGB" x="-2%" y="-2%" width="104%" height="104%"><feTurbulence type="fractalNoise" baseFrequency=".032" numOctaves="2" seed="17" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.1" xChannelSelector="R" yChannelSelector="G"/></filter></defs></svg>`;
    this.sheet = this.make('section', '', null, {tabIndex: -1}); root.append(this.sheet); root.onclick = e => { if (e.target === root) this.close(); }; document.body.append(root); addEventListener('resize', () => { this.at = performance.now(); if (this.page === 'map') this.fit(); });
  },
  make(tag, text, on, more = {}) { const b = document.createElement(tag); b.textContent = text; if (on) b.onclick = on; Object.assign(b, more); return b; },
  /** Whether the picture behind it needs drawing: only as it opens, and for the developer's panel. */
  get still() { return this.on && !this.dev && performance.now() - this.at > 500; },
  open(page = 'menu') { if (this.on || !this.w.may()) return; this.on = true; this.began = this.at = performance.now(); this.w.stop(); this.root.hidden = false; { const m = Sky.shown(); this.root.classList.toggle('dusk', m < 330 || m > 1080); } this.root.offsetWidth; document.body.classList.add('paused'); this.show(page); },
  /** [grab]: the mouse looks around again at once. */
  close(grab = true) { if (!this.on) return; this.on = false; this.panel(false); this.page = ''; document.body.classList.remove('paused'); const now = performance.now(), dt = now - this.began; Sky.began = min(now, Sky.began + dt); Sky.pickAt = min(now, Sky.pickAt + dt); setTimeout(() => { if (!this.on) this.root.hidden = true; }, 260); this.w.go(grab); },
  panel(on) { this.dev = on; this.at = performance.now(); document.body.classList.toggle('menu', on); this.root.inert = on; if (on) document.querySelector('#menu button')?.focus({preventScroll: true}); },
  key(e) {
    const k = e.key.toLowerCase(), all = [...this.sheet.querySelectorAll('button:not(:disabled)')], i = all.indexOf(document.activeElement);
    if (e.code === 'Backquote' || k === '`') { e.preventDefault(); if (!e.repeat) { this.panel(!this.dev); if (!this.dev) this.show('menu'); } }
    else if (k === 'escape') { if (e.repeat || performance.now() - this.began < 250) return; if (this.dev) { this.panel(false); this.show('menu'); } else if (this.page !== 'menu') this.show('menu', this.page); else this.close(); }
    else if (this.dev) return;
    else if (k === 'm' && !e.repeat) { e.preventDefault(); if (this.page === 'map') this.close(); else this.show('map'); }
    else if (k === 'arrowdown' || k === 'arrowup' || k === 'tab') { e.preventDefault(); const d = k === 'arrowup' || e.shiftKey ? -1 : 1; all[(i + d + all.length) % all.length]?.focus(); }
    else if (this.page === 'map' && (k === 'arrowleft' || k === 'arrowright')) { e.preventDefault(); const t = this.floors(), n = t.indexOf(this.f) + (k === 'arrowleft' ? -1 : 1); if (t[n] !== undefined) this.floor(t[n], true); }
    else if (this.page === 'controls' && (k === 'arrowleft' || k === 'arrowright')) { e.preventDefault(); Controls.step(k === 'arrowleft' ? -1 : 1); }
    else if (this.page === 'settings' && (k === 'arrowleft' || k === 'arrowright')) {
      const row = document.activeElement?.closest?.('.seg');
      if (row) { e.preventDefault(); const bs = [...row.querySelectorAll('button')], j = bs.indexOf(document.activeElement); bs[(j + (k === 'arrowright' ? 1 : -1) + bs.length) % bs.length]?.focus(); }
    }
  },
  show(page, from) {
    this.page = page; this.over = null; const s = this.sheet, el = this.make; s.className = page; s.replaceChildren();
    if (page === 'menu') {
      const items = [['go', 'Go on', () => { Touch.full(); this.close(); }], ...(typeof Bag !== 'undefined' ? [['bag', 'Bag', () => { this.close(false); Bag.open(); }]] : []), ['map', 'Map', () => this.show('map')], ['sound', '', b => { this.w.sound(); say(b); }], ['settings', 'Settings', () => this.show('settings')], ...(Touch.on && (Gyro.has || Gyro.kept || Gyro.asks) ? [['gyro', Gyro.kept ? 'Gyro blocked' : Gyro.on ? 'Gyro on' : 'Gyro off', b => { if (Gyro.kept) { this.show('gyro'); return; } Gyro.set(!Gyro.on); b.textContent = Gyro.on ? 'Gyro on' : 'Gyro off'; }]] : []), ['controls', 'Controls', () => this.show('controls')], ['leave', 'Leave', () => location.reload()]], say = b => { b.textContent = Voice.on ? 'Sound on' : 'Sound off'; };
      s.append(el('h2', 'Paused')); for (const [id, t, on] of items) { const b = el('button', t); b.onclick = () => on(b); b.onpointerenter = () => b.focus({preventScroll: true}); b.dataset.id = id; if (id === 'sound') say(b); s.append(b); } s.querySelector(`[data-id=${from || 'go'}]`).focus({preventScroll: true}); return;
    }
    s.append(el('button', '', () => this.show('menu', page), {className: 'back', ariaLabel: 'Back', innerHTML: '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>'}), el('h2', page === 'map' ? 'Map' : page === 'gyro' ? 'Gyro' : page === 'settings' ? 'Settings' : 'Controls'));
    if (page === 'settings') {
      const list = el('div', '', null, {className: 'settings-list'});
      const note = el('div', '', null, {className: 'set-note', hidden: true});
      const noteTxt = el('span', 'Graphics quality applies after reload.');
      const reloadBtn = el('button', 'Apply & reload', () => location.reload());
      note.append(noteTxt, reloadBtn);
      const syncNote = () => { note.hidden = typeof Gfx === 'undefined' || !Gfx.needsReload(); };
      const rows = [
        ['quality', 'Graphics', [['low', 'Low'], ['med', 'Medium'], ['high', 'High']]],
        ['dist', 'Draw distance', [['short', 'Short'], ['med', 'Medium'], ['far', 'Far']]],
        ['fov', 'View (POV)', [['short', 'Short'], ['med', 'Normal'], ['wide', 'Wide']]],
        ['crowd', 'Crowd', [['story', 'Story only'], ['low', 'Low'], ['normal', 'Normal']]],
      ];
      for (const [key, label, opts] of rows) {
        const row = el('div', '', null, {className: 'set-row'});
        const seg = el('div', '', null, {className: 'seg', role: 'group', ariaLabel: label});
        for (const [val, txt] of opts) {
          const b = el('button', txt, () => {
            if (typeof Gfx === 'undefined') return;
            Gfx.set(key, val);
            for (const q of seg.querySelectorAll('button')) q.setAttribute('aria-pressed', q.dataset.val === Gfx[key]);
            syncNote();
            this.at = performance.now();
          });
          b.dataset.val = val;
          b.setAttribute('aria-pressed', typeof Gfx !== 'undefined' && Gfx[key] === val);
          seg.append(b);
        }
        row.append(el('span', label), seg);
        list.append(row);
      }
      syncNote();
      s.append(list, note);
      (s.querySelector('.seg button[aria-pressed="true"]') || s.querySelector('.seg button'))?.focus({preventScroll: true});
      return;
    }
    if (page === 'gyro') { s.className = 'controls gyro'; for (const t of Gyro.HOW()) s.append(el('p', t)); s.focus({preventScroll: true}); return; }
    if (page === 'controls') { Controls.mount(s); s.focus({preventScroll: true}); return; }
    const c = this.canvas = el('canvas', ''), late = this.late = this.w.late(); s.classList.toggle('late', late); s.append(el('nav', ''), el('div', '', null, {className: 'rooms'}), c); this.spots ??= this.find();
    this.hold(c); c.onpointerleave = () => this.light(null); c.onclick = e => { if (this.slid || this.late) return; const p = this.under(e, true); if (!p) return; if (p.spot) this.jump(p.spot); else if (p.ok) this.jump(p); };
    c.onwheel = e => { e.preventDefault(); const p = this.under(e, false); if (p) this.zoom(p, cl(exp(e.deltaY * .0015), .6, 1.6)); };
    this.box = null; this.floor(this.floors().includes(you_().f) ? you_().f : 0); s.focus({preventScroll: true});
  },

  // ---- The map ----
  /** The floors there is anything on. */
  floors() { return Own.on ? Own.L.floors.map((_, f) => f).filter(f => this.spots.some(q => q.f === f) || Own.L.areas.some(a => a.f === f)) : [0]; },
  /** Every room with a name: the campus map's own places, and whatever has a sign at its door. */
  find() {
    const out = [], add = q => { if (!out.some(o => o.f === q.f && o.b === q.b && (o.name === q.name && (/^(store|toilet|lobby)$/i.test(q.name) || hypot(o.x - q.x, o.v - q.v) < 5) || /lobby/i.test(o.name) && q.name === 'Lobby'))) out.push(q); };
    const from = (id, x, v) => { const e = EDGES.find(e => (e.a === id || e.b === id) && e.kind < 3), o = e && NODES[e.a === id ? e.b : e.a]; return o ? atan2(x - o.x, v - o.v) : 0; };
    if (!Own.on) { for (const n of PLACES) { const q = NODES[n]; add({name: q.name, x: q.x, v: q.v, f: 0, b: '', h: from(n, q.x, q.v), first: q.type !== 'ROOM'}); } return out; }
    const L = Own.L, gates = L.points.filter(p => p.type === 'BUILDING_ENTRANCE' && p.name), out_ = (x, v, f) => !f && !Own.place.indoors(x, v, Own.ys[0]), house = (x, v) => gates.length ? gates.reduce((a, p) => { const d = hypot(p.x - x, p.v - v); return d < a[0] ? [d, p.name.split(',')[0]] : a; }, [1e9, ''])[1] : '';
    for (const id in NODES) { const p = NODES[id]; if (!p.name || !PLACES.includes(+id) && p.type !== 'ROOM') continue; add({name: p.name, x: p.x, v: p.v, f: p.f, b: p.type !== 'BUILDING_ENTRANCE' && out_(p.x, p.v, p.f) ? 'Outside' : house(p.x, p.v), h: from(+id, p.x, p.v), first: p.type !== 'ROOM'}); }
    const doors = L.objects.filter(o => recipe(L, o.m)?.on === 'opening' && recipe(L, o.m).door);
    for (const o of L.objects) {
      const door = doors.includes(o); if (!o.t || !(door || o.m === 'plate' || o.m === 'hangsign')) continue; let name = o.t.replace(/\s+/g, ' ').trim(); if (gates.some(p => p.name === name)) continue; if (/^\S+ floor$/i.test(name)) name = 'Lobby'; else if (/,|^(lift|stairs|exit)$/i.test(name)) continue;
      const h = o.r * RAD, d = door ? o : doors.filter(q => q.f === o.f && hypot(q.x - o.x, q.v - o.v) < 2.6).sort((a, b) => hypot(a.x - o.x, a.v - o.v) - hypot(b.x - o.x, b.v - o.v))[0]; add({name, x: o.x, v: o.v, f: o.f, b: house(o.x, o.v), h: h + PI, door: name === 'Lobby' ? null : d, first: name === 'Lobby'});
    }
    return out.sort((a, b) => (b.first || 0) - (a.first || 0) || a.name.localeCompare(b.name, 'en', {numeric: true}));
  },
  /** Somewhere to stand, as near as can be: [x, v, height], or nothing. [land]: the open ground will do as well, however low it lies (the khai). */
  stand(x, v, f, far = 2.4, land = false) {
    const wild = Own.on && !f && land && inWild(Own.L, x, v); if (wild) far = 60; // nobody gets into the jungle: beside it, then
    for (let r = 0; r <= far; r += wild ? .8 : .3) for (let i = 0, n = r ? wild ? 24 : 12 : 1; i < n; i++) { const a = i / n * 2 * PI, p = x + r * sin(a), q = v + r * cos(a); if (!Own.on) { if (roomFor(p, q, .3)) return [p, q, 0]; continue; } if (!f && (inWild(Own.L, p, q) || this.hush(p, q))) continue; const base = Own.ys[f] + upAt(Own.L, f, p, q), y = Own.place.ground(p, q, base + .1); if ((abs(y - base) < .35 || land && !f && y === landAt(Own.L, p, q)) && !Own.place.hit(p, q, .3, y)) return [p, q, y]; }
    return null;
  },
  /** The way to the old tree is on no map, and nobody jumps there: it wants to be found on foot. */
  hush(x, v) { const K = v > 24 && Own.L.relief?.[0]?.open?.ways?.[0]; return !!K && (hypot(x + 12, v - 91) < 11 || K.some((p, i) => i && offLine(x, v, K[i - 1], p) < 4.5)); },
  /** Inside the room, if its door can be walked through; otherwise before it. */
  inside(q) {
    if (!q.door) return this.stand(q.x, q.v, q.f) || this.stand(q.x, q.v, q.f, 6, true); /* or on ground that isn't level, like the cricket ground's */ const s = sin(q.h), c = cos(q.h), d = q.door, y = Own.ys[q.f] + upAt(Own.L, q.f, d.x, d.v), hit = (x, v) => Own.place.hit(x, v, .24, y), clear = (a, b, x, v) => { for (let i = 0; i <= 12; i++) if (hit(mix(a, x, i / 12), mix(b, v, i / 12))) return false; return true; };
    // Straight in; with something behind the door, round it
    if (!hit(d.x, d.v)) for (const t of [1.6, 1.3, 1, .7]) if (clear(d.x, d.v, d.x + s * t, d.v + c * t)) return this.stand(d.x + s * t, d.v + c * t, q.f, .9);
    if (!hit(d.x, d.v)) for (const e of [.2, .3, .4, .5]) for (const t of [1.2, .9, .6]) for (const l of [.5, -.5, .8, -.8, 1.2, -1.2]) { const a = d.x + s * e, b = d.v + c * e, x = d.x + s * t + c * l, v = d.v + c * t - s * l; if (clear(d.x, d.v, a, b) && clear(a, b, x, v)) return this.stand(x, v, q.f, .3); }
    if (!d.o?.locked) for (const t of [1.6, 1.2, 2]) { const p = this.stand(d.x + s * t, d.v + c * t, q.f, .9); if (p && (p[0] - d.x) * s + (p[1] - d.v) * c > .6) return p; } // something stands in the doorway itself
    return this.stand(d.x - s * 1.1, d.v - c * 1.1, q.f, 1) || this.stand(q.x - s, q.v - c, q.f) || this.stand(q.x - s, q.v - c, q.f, 6, true);
  },
  isBossToilet(f, x, v) { return f === 2 && x >= 13.1 && x <= 15.8 && v >= 0 && v <= 3.15; },
  isBossRoom(f, x, v) { return f === 2 && ((x > 6.8 && x < 15.8 && v >= 0 && v < 5.3) || (x > 9.4 && x < 15.8 && v >= 5.3 && v < 11.2)); },
  blockedJump(f, x, v, name = '') {
    if (this.isBossToilet(f, x, v)) return 'Locked.';
    if (typeof Folk !== 'undefined' && Folk.bossBanLeft > 0 && (this.isBossRoom(f, x, v) || (f === 2 && /director|boss|conference/i.test(name)))) return 'You can’t go back in there yet.';
    return '';
  },
  jump(q) {
    if (this.w.late()) { this.show('map'); return; }
    const p = q.ok || this.inside(q);
    if (!p) return;
    const block = this.blockedJump(q.f, p[0], p[1], q.name || '') || this.blockedJump(q.f, q.x, q.v, q.name || '');
    if (block) {
      const list = this.sheet.querySelector('.rooms');
      if (list) {
        let note = list.querySelector('.jump-block');
        if (!note) { note = this.make('p', '', null, {className: 'jump-block'}); list.prepend(note); }
        note.textContent = block;
      }
      return;
    }
    this.w.jump(p[0], p[1], p[2], q.f, q.h ?? you_().h);
  },
  floor(f, focus) {
    this.f = f; this.over = null; const el = this.make, here = this.spots.filter(q => q.f === f), nav = this.sheet.querySelector('nav'), list = this.sheet.querySelector('.rooms'), all = this.floors(), me = you_(); nav.replaceChildren(...(all.length > 1 ? all.map(i => { const b = el('button', Own.L.floors[i].name, () => this.floor(i, true)); b.setAttribute('aria-pressed', i === f); return b; }) : [])); list.replaceChildren(); list.scrollTop = 0;
    if (this.late) list.append(el('p', Led.on ? 'It’s only paper to you now. The app knows the way.' : 'Nobody jumps after midnight. You’ll have to walk.')); else { const near = b => min(...here.filter(q => q.b === b).map(q => hypot(q.x - me.x, q.v - me.v))), houses = [...new Set(here.map(q => q.b))].sort((a, b) => (a === 'Outside') - (b === 'Outside') || near(a) - near(b)), short = q => !q.b || q.b === 'Outside' ? q.name : q.name === q.b ? 'Entrance' : q.name.startsWith(q.b + ', ') ? q.name.slice(q.b.length + 2).replace(/^./, c => c.toUpperCase()) : /lobby$/i.test(q.name) ? 'Lobby' : q.name; for (const b of houses) { const mine = here.filter(q => q.b === b); if (houses.length > 1) list.append(el('button', b, () => this.look(this.round(mine)), {className: 'house'})); for (const q of mine) { const blk = !!this.blockedJump(q.f, q.x, q.v, q.name); const r = el('button', short(q), () => this.jump(q)); if (blk) { r.style.opacity = '.42'; r.title = this.blockedJump(q.f, q.x, q.v, q.name); } r.onpointerenter = r.onfocus = () => this.light(q); r.onpointerleave = r.onblur = () => this.light(null); q.row = r; list.append(r); } } }
    if (focus) nav.querySelector('[aria-pressed=true]')?.focus({preventScroll: true}); const b = Own.on && me.f === f && Own.place.indoors(me.x, me.v, me.y) ? here.filter(q => q.b !== 'Outside').sort((p, q) => hypot(p.x - me.x, p.v - me.v) - hypot(q.x - me.x, q.v - me.v))[0]?.b : null; this.look(b === null || b === undefined ? this.whole() : this.round(here.filter(q => q.b === b)));
  },
  round(a) { const x = a.map(q => q.x), v = a.map(q => q.v); return [min(...x) - 8, min(...v) - 9, max(...x) + 8, max(...v) + 9]; },
  whole() { if (!Own.on) return [-42, -65, 82, 24]; if (!this.f) return Own.bounds(); const w = Own.L.walls.filter(w => w.f === this.f).flatMap(w => [w.a, w.b]).map(([x, v]) => ({x, v})); return w.length ? this.round(w) : Own.bounds(); },
  /** The map glides to that part of the floor. */
  look(b) { this.to = b; if (!this.box || matchMedia('(prefers-reduced-motion:reduce)').matches) { this.box = b; this.to = null; this.fit(); return; } const from = this.box, t0 = performance.now(), go = () => { if (this.to !== b || this.page !== 'map') return; const k = min(1, (performance.now() - t0) / 380); this.box = from.map((q, i) => mix(q, b[i], sm(k))); if (k === 1) this.to = null; this.paint(); if (k < 1) requestAnimationFrame(go); }; go(); },
  zoom(p, k) { const b = this.to || this.box, w = (b[2] - b[0]) * k; if (k < 1 ? w < 12 : w > 260) return; this.box = [p.x + (b[0] - p.x) * k, p.v + (b[1] - p.v) * k, p.x + (b[2] - p.x) * k, p.v + (b[3] - p.v) * k]; this.to = null; this.paint(); },
  /** Pulled along by the mouse or a finger, two fingers for nearer and farther. Whatever was pulled is no click: nobody jumps at the end of it. */
  hold(c) {
    const on = new Map(), mid = () => { const a = [...on.values()]; return [a.reduce((s, p) => s + p[0], 0) / a.length, a.reduce((s, p) => s + p[1], 0) / a.length, a.length > 1 ? hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]) : 0]; }; let W = null; this.slid = false;
    c.onpointerdown = e => { if (e.button || on.size > 1) return; if (!on.size) { this.slid = false; W = this.whole(); } on.set(e.pointerId, [e.clientX, e.clientY]); c.setPointerCapture(e.pointerId); };
    c.onpointerup = c.onpointercancel = c.onlostpointercapture = e => { if (on.delete(e.pointerId) && !on.size && this.slid) c.style.cursor = 'grab'; };
    c.onpointermove = e => {
      const at = on.get(e.pointerId); if (!at) { const p = this.under(e, false); if (!p) return; c.style.cursor = !this.late && p.spot ? 'pointer' : 'grab'; this.light(p.spot); return; }
      if (!this.m || !this.slid && on.size < 2 && hypot(e.clientX - at[0], e.clientY - at[1]) < (e.pointerType === 'mouse' ? 5 : 10)) return;
      if (!this.slid) { this.slid = true; this.to = null; this.light(null); c.style.cursor = 'grabbing'; }
      const a = mid(); on.set(e.pointerId, [e.clientX, e.clientY]); const z = mid(), m = this.m, b = this.box, x = (b[0] + b[2]) / 2, v = (b[1] + b[3]) / 2, dx = cl(x + m.x(a[0]) - m.x(z[0]), W[0], W[2]) - x, dv = cl(v + m.v(a[1]) - m.v(z[1]), W[1], W[3]) - v;
      this.box = [b[0] + dx, b[1] + dv, b[2] + dx, b[3] + dv]; this.paint(); if (a[2] > 20 && z[2] > 20) this.zoom(this.under({clientX: z[0], clientY: z[1]}, false), a[2] / z[2]);
    };
  },
  light(q) { if (this.over === q) return; this.over?.row?.classList.remove('lit'); this.over = q; q?.row?.classList.add('lit'); this.paint(); },
  fit() { const c = this.canvas, r = min(2, devicePixelRatio || 1); c.width = c.clientWidth * r; c.height = c.clientHeight * r; this.paint(); },
  under(e, checkWalk = true) {
    const m = this.m; if (!m) return null;
    const r = this.canvas.getBoundingClientRect(), a = e.clientX - r.left, b = e.clientY - r.top, x = m.x(a), v = m.v(b); let spot = null, d = 20; for (const q of m.pins) { const l = hypot(q.px - a, q.py - b); if (l < d) { d = l; spot = q.q; } else if (q.box && a > q.box[0] && a < q.box[2] && b > q.box[1] && b < q.box[3]) { spot = q.q; d = 0; } }
    return {x, v, f: this.f, spot, ok: spot || !checkWalk ? null : this.stand(x, v, this.f, .9, true)};
  },
  paint() {
    const c = this.canvas, g = c.getContext('2d'), w = c.width, h = c.height, u = w / c.clientWidth || 1, B = this.box; if (!w || !B) return; const s = min(w / (B[2] - B[0]), h / (B[3] - B[1])), ox = w / 2 - s * (B[0] + B[2]) / 2, oy = h / 2 + s * (B[1] + B[3]) / 2, X = x => ox + s * x, Y = v => oy - s * v, dark = this.root.classList.contains('dusk'), me = you_();
    const [road, path, floor_, far, ink, halo, brand] = dark ? ['#4a605e', '#3c5450', '#1b3a41', '#7a5344', '#e9e2d2', '#10262c', '#e0693f'] : ['#cfc2a6', '#ded3ba', '#fffaf0', '#d9a184', '#14323a', '#f8f1e4', '#b0421f'];
    g.clearRect(0, 0, w, h); g.lineCap = g.lineJoin = 'round'; this.w.plan(g, X, Y, s, this.f, ['', road, path, floor_, far, ink]);
    const pins = [], put = [], size = 14 * u, here = this.spots.filter(q => q.f === this.f); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `600 ${size}px Hind, "Segoe UI", sans-serif`;
    for (const q of here) pins.push({q, px: X(q.x) / u, py: Y(q.v) / u}); for (const p of pins) put.push([p.px * u, p.py * u, 6 * u, 7 * u]); if (me.f === this.f) put.push([X(me.x), Y(me.v), 9 * u, 11 * u]);
    for (const p of [...pins].sort((a, b) => (b.q.first || 0) - (a.q.first || 0))) { const x = p.px * u, wd = g.measureText(p.q.name).width / 2 + 3 * u, y = [-17, 18, -34, 35].map(k => p.py * u + k * u).find(y => x - wd > 0 && x + wd < w && y > size && y < h - size && !put.some(r => abs(r[0] - x) < r[2] + wd && abs(r[1] - y) < r[3] + size * .62)); if (y === undefined) continue; put.push([x, y, wd, size * .62]); p.y = y; p.box = [(x - wd) / u, (y - size * .8) / u, (x + wd) / u, (y + size * .8) / u]; }
    for (const p of pins) if (p.q === this.over && p.y === undefined) { const x = p.px * u, wd = g.measureText(p.q.name).width / 2 + 3 * u; p.y = cl(p.py * u - 17 * u, size, h - size); p.box = [(x - wd) / u, (p.y - size * .8) / u, (x + wd) / u, (p.y + size * .8) / u]; }
    for (const p of pins) { const on = p.q === this.over; g.fillStyle = this.late ? ink : brand; g.strokeStyle = halo; g.lineWidth = 2 * u; g.beginPath(); g.arc(p.px * u, p.py * u, (on ? 8 : 4.5) * u, 0, 7); g.fill(); g.stroke(); }
    for (const p of [...pins].sort((a, b) => (a.q === this.over) - (b.q === this.over))) if (p.y !== undefined) { const on = p.q === this.over; g.lineWidth = (on ? 7 : 4) * u; g.strokeStyle = halo; g.strokeText(p.q.name, p.px * u, p.y); g.fillStyle = on ? brand : ink; g.fillText(p.q.name, p.px * u, p.y); }
    if (me.f === this.f) { g.save(); g.translate(X(me.x), Y(me.v)); g.rotate(me.h); g.fillStyle = ink; g.strokeStyle = halo; g.lineWidth = 2 * u; g.beginPath(); g.moveTo(0, -12 * u); g.lineTo(8.5 * u, 9 * u); g.lineTo(0, 5 * u); g.lineTo(-8.5 * u, 9 * u); g.closePath(); g.fill(); g.stroke(); g.restore(); }
    this.m = {pins, x: a => (a * u - ox) / s, v: b => (oy - b * u) / s};
  },
};
/** The walker. */
const you_ = () => Pause.w.you;
