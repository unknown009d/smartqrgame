'use strict';
// What their computer shows once they sit before it: a desktop with icons, windows one can move about, a bar at the bottom with a
// start menu. The camera goes to the monitor on the desk itself (Desk.cam) and the page lies exactly on its screen. The apps' insides
// that the phone has as well are in pc.js and web.js. Names and pictures are all of this world; no real firm's name or sign.
Object.assign(LUCIDE, {
  pc: '<rect width="20" height="14" x="2" y="3" rx="2"/><path d="M8 21h8M12 17v4"/>', bin: '<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6"/>', term: '<path d="m4 17 6-6-6-6M12 19h8"/>',
  wifi: '<path d="M12 20h.01M2 8.82a15 15 0 0 1 20 0M5 12.86a10 10 0 0 1 14 0M8.5 16.43a5 5 0 0 1 7 0"/>', sound: '<path d="M11 5 6 9H2v6h4l5 4zM16 9a5 5 0 0 1 0 6M19.4 18.4a9 9 0 0 0 0-12.8"/>', charge: '<rect width="16" height="10" x="2" y="7" rx="2"/><path d="M22 11v2M6 11v2M10 11v2"/>',
  min: '<path d="M5 12h14"/>', max: '<rect width="14" height="14" x="5" y="5" rx="2"/>', unmax: '<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2"/>', image: '<rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/>', drive: '<path d="M22 12H2M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11zM6 16h.01M10 16h.01"/>',
});
Object.assign(LUCIDE, {sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>', lamp: '<path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401"/>'});
Object.defineProperties(Desk, Object.getOwnPropertyDescriptors({
  k: 0, wins: new Map(), z: 10, wall: 0, WALLS: ['bloom', 'wall', 'wall2', 'wall3'],
  APPS: {
    pc: ['This PC', 'pc', '#2b7bb9'], files: ['Documents', 'folder', ''], studio: ['Droid Studio', 'code', '#2f9e63'], web: ['Xoogle', 'globe', '#3f7fe0'], xoutube: ['Xoutube', 'play', '#b3261e'], chats: ['Xhatsapp', 'chat', '#279455'], photos: ['Photos', 'image', '#7a4fb5'], term: ['Terminal', 'term', '#23282d'], bin: ['Recycle Bin', 'bin', ''], note: ['Notepad', 'file', ''],
  },
  PINNED: ['files', 'web', 'xoutube', 'studio', 'xocial', 'chats', 'term'],
  /** An app's picture: a coloured tile, or a thing of its own. */
  tile(k, s = 40) { const [, i, c] = this.APPS[k], e = icon(i, c ? s * .58 : s); e.classList.add('tile', 't-' + k); e.style.cssText = `width:${s}px;height:${s}px;${c ? `background:linear-gradient(160deg,color-mix(in srgb,${c},#fff 22%),${c})` : ''}`; return e; },

  // ---- Sitting before it ----
  /** Narrow portrait or short touch landscape (e.g. phone rotated sideways). */
  isCompact() { return innerWidth <= 760 || (matchMedia('(pointer:coarse)').matches && innerHeight <= 540); },
  syncCompact() { if (this.el) this.el.classList.toggle('compact', this.isCompact()); },
  /** Their monitor as it stands on the desk: the middle of its screen and the way it faces. */
  get spot() { if (this.spot_?.L === Own.L) return this.spot_; const [x, v] = Lore.mine, o = Own.L.objects.filter(o => o.m === 'computer' && !o.f).sort((a, b) => hypot(a.x - x, a.v - v) - hypot(b.x - x, b.v - v))[0], r = o.r * RAD, d = -.08 + .017; return this.spot_ = {L: Own.L, x: o.x + sin(r) * d, v: o.v + cos(r) * d, y: Own.scene.at(o).y + .282, h: r, w: .51, t: .294}; },
  /** What their monitor throws into the dark, for the drawing. */
  shine(k) { const q = this.spot; return [q.x + sin(q.h) * .3, q.y, -(q.v + cos(q.h) * .3), k]; },
  /** From their eyes to the monitor and back. [c]: the camera of their eyes, [lift]: how high they stand. */
  cam(c, a, lift, dt) {
    this.k = Haunt.calm ? +this.on : cl(this.k + (this.on ? dt / .9 : -dt / .35), 0, 1); if (!this.k || this.isCompact()) return c;
    const q = this.spot, F = 40 * RAD, T = 2 * Math.tan(F / 2), d = max(q.t / .80 / T, q.w / .88 / a / T), k = this.k * this.k * (3 - 2 * this.k), x = q.x + sin(q.h) * d, v = q.v + cos(q.h) * d, y = q.y - lift - .012, fov = 2 * Math.atan(1 / c.t), h = q.h + PI, e = Renderer.camera(mix(c.x, x, k), mix(c.y, y, k), mix(c.v, v, k), c.yaw + ang(h - c.yaw) * k, mix(c.pitch, 0, k), mix(fov, F, k), a, 0, 0, .05, 420);
    if (this.on) { const ready = this.k === 1; if (ready) { const P = (x, y, v) => { const z = -v, m = e.vp, w = m[3] * x + m[7] * y + m[11] * z + m[15]; return [(m[0] * x + m[4] * y + m[8] * z + m[12]) / w, (m[1] * x + m[5] * y + m[9] * z + m[13]) / w]; }, s = q.w / 2, c_ = cos(q.h), n = sin(q.h), A = P(q.x - c_ * s, q.y - lift + q.t / 2, q.v + n * s), B = P(q.x + c_ * s, q.y - lift - q.t / 2, q.v - n * s), box = [min(A[0], B[0]), max(A[1], B[1]), abs(A[0] - B[0]), abs(A[1] - B[1])].map((z, i) => (i === 0 ? (z + 1) / 2 : i === 1 ? (1 - z) / 2 : z / 2) * 100), css = `left:${box[0].toFixed(2)}%;top:${box[1].toFixed(2)}%;width:${box[2].toFixed(2)}%;height:${box[3].toFixed(2)}%`; if (css !== this.css) { this.css = css; this.frame_.style.cssText = css; } } if (ready !== this.lit) { this.lit = ready; this.el.classList.toggle('lit', ready); } }
    return e;
  },
  /** Whether their own computer runs: it is the one that stays on when the campus loses power at midnight. Once the night begins it takes sitting down there first (Trap.sitDesk). */
  runs(nightWork = this.nightWork) { return !Sky.powerOff() || nightWork && Trap.deskSit || !Haunt.on && !(Haunt.k > .1) && !Dawn.on; },
  open(nightWork = false) {
    if (this.on || !this.runs(nightWork)) return;
    this.on = true; this.nightWork = !!nightWork; this.lit = undefined; this.css = ''; this.use.free(); document.body.classList.add('atpc'); if (!this.screen) this.make(); this.syncCompact(); this.frame_ = h_('div', {class: 'monitor'}, this.screen); this.el.replaceChildren(this.frame_, h_('button', {class: 'up', on: () => this.close()}, 'Stand up')); this.el.hidden = false; this.el.classList.toggle('lit', this.isCompact()); this.date.textContent = Sky.date().toLocaleDateString('en-GB', {day: '2-digit', month: '2-digit', year: 'numeric'}); this.syncChats?.(); if (this.told_ === undefined) { this.told_ = 0; if (typeof Dev !== 'undefined' && !Dev.off) { this.run('web'); this.browser?.go('host/localhost:5500'); } this.run('studio'); const b = h_('div', {class: 'boot'}, this.sign(84), h_('b', {}, 'Xindows')); this.desk.append(b); this.starts = [b, 2.1]; }
  },
  close(keepSeat = false) {
    if (!this.on) return;
    const wasNight = this.nightWork; this.nightWork = false;
    this.on = false; this.shut(); this.stopVideo(); this.el.hidden = true; this.el.replaceChildren(); this.lit = false; document.body.classList.remove('atpc');
    if (wasNight && !keepSeat && typeof Trap !== 'undefined' && Trap.deskSit) Trap.standDesk(Haunt.w);
    this.use.back();
  },
  key(e) { if (e.key === 'Escape') { e.preventDefault(); if (this.vidFs) this.closeVideoFs(); else if (this.menu) this.shut(); else this.close(); } else if (!/INPUT|TEXTAREA/.test(e.target.tagName) && this.vid?.c?.isConnected) { if (e.key.toLowerCase() === 'f' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); this.toggleVideoFs(); return; } if (e.key === ' ' && this.vidFs && !e.repeat) { e.preventDefault(); this.toggleVideoPlay(); return; } } if (e.key === 'Enter' && !this.vidFs && !/INPUT|TEXTAREA|BUTTON/.test(e.target.tagName)) this.desk.querySelector('.icons [aria-pressed=true]')?.ondblclick(); },
  go(at) { if (!this.on) return; this.run('web'); this.browser.go(at); },
  get browser() { return this.wins.get('web')?.browser; }, set browser(_) { /* goes with its window */ },

  // ---- The desktop ----
  make() {
    this.clock = h_('time'); this.date = h_('span'); this.paper = h_('div', {class: 'wallpaper'}); this.paint(); this.tasks = h_('div', {class: 'tasks'}); const shot = k => h_('button', {'data-k': k, title: this.APPS[k][0]}, this.tile(k, 44), h_('span', {}, this.APPS[k][0])), list = h_('div', {class: 'icons'}, ['pc', 'files', 'bin', 'studio', 'web', 'xoutube', 'xocial', 'chats', 'photos', 'term'].map(shot));
    for (const b of list.children) { b.onclick = () => { this.shut(); for (const q of list.children) q.setAttribute('aria-pressed', q === b); if (matchMedia('(pointer:coarse)').matches) this.run(b.dataset.k); }; b.ondblclick = () => this.run(b.dataset.k); }
    this.desk = h_('div', {class: 'desk'}, this.paper, list, this.area = h_('div', {class: 'area'}), h_('div', {class: 'task'}, h_('button', {class: 'begin', 'aria-label': 'Start', on: e => this.start_(e)}, this.sign(24)), h_('button', {class: 'seek', on: e => this.start_(e)}, icon('search', 17), 'Search'), this.tasks, h_('div', {class: 'tray'}, h_('button', {'aria-label': 'Network, sound and battery', on: e => this.quick(e)}, this.netSign = h_('span', {class: 'lu'}, icon(Net.online ? 'wifi' : 'nowifi', 17)), icon('sound', 17), icon('charge', 19)), h_('button', {class: 'when', 'aria-label': 'Calendar', on: e => this.days(e)}, this.clock, this.date), h_('button', {class: 'bare', 'aria-label': 'Show the desktop', on: () => this.bare_()}))));
    this.screen = this.desk; this.desk.addEventListener('pointerdown', e => { if (this.menu && !e.target.closest('.fly,.task')) this.shut(); if (e.target === this.paper || e.target === list) for (const q of list.children) q.setAttribute('aria-pressed', false); }); this.desk.addEventListener('contextmenu', e => { e.preventDefault(); e.stopPropagation(); if (!e.target.closest('.window,.task,.fly')) this.right(e); }); addEventListener('resize', () => { if (this.on) { this.syncCompact(); if (this.isCompact()) { this.el.classList.add('lit'); this.lit = true; } } }); this.bar();
  },
  paint() { const k = this.WALLS[this.wall]; if (k === 'bloom' && typeof ArtUI !== 'undefined') { ArtUI.paintDesk(this.paper); return; } this.paper.replaceChildren(k === 'bloom' ? this.bloom() : this.photo(k)); },
  /** The sign of Xindows: four hand-inked painted bars that meet in an X. */
  sign(s) {
    const e = h_('span', {class: 'sign'});
    const bar = (x, y, rot, fill, hi) => `<g transform="translate(${x} ${y}) rotate(${rot})"><rect x="-3.4" y="-6.2" width="6.8" height="12.4" rx="2.1" fill="${fill}" stroke="#151210" stroke-width="1.55" stroke-linejoin="round"/><path d="M-1.8-4.2h3.4" stroke="${hi}" stroke-width="1.15" stroke-linecap="round" opacity=".48"/></g>`;
    e.innerHTML = `<svg viewBox="0 0 28 28" width="${s}" height="${s}" aria-hidden="true">${bar(8.3, 8.3, -45, '#5b8ec4', '#d8e7f2')}${bar(19.7, 8.3, 45, '#487ab0', '#c7dbf0')}${bar(8.3, 19.7, 45, '#3e6a9c', '#b7cfe8')}${bar(19.7, 19.7, -45, '#2f537e', '#9cb9d9')}</svg>`;
    return e;
  },
  /** The blue wallpaper that comes with it: folded cloth opening like a flower, drawn here. */
  bloom() {
    if (this.bloom_) return this.bloom_; const c = this.bloom_ = h_('canvas', {width: 1920, height: 1080}), g = c.getContext('2d'), X = 960, Y = 930; { const b = g.createRadialGradient(X, 620, 60, X, 620, 1250); b.addColorStop(0, '#e4f0fb'); b.addColorStop(.45, '#b9d6f2'); b.addColorStop(1, '#7fb0e2'); g.fillStyle = b; g.fillRect(0, 0, 1920, 1080); }
    // One fold: broad at its rim, turned over there, dark where it goes under the next
    const fold = (a, L, W, bend, light) => { g.save(); g.translate(X, Y); g.rotate(a); const p = new Path2D(); p.moveTo(-18, 0); p.bezierCurveTo(-W * 1.05, -L * .34, -W * .98 + bend, -L * .92, bend * 1.2 - W * .15, -L); p.bezierCurveTo(W * .55 + bend, -L * 1.04, W * 1.1 + bend, -L * .66, W * .72, -L * .36); p.bezierCurveTo(W * .5, -L * .18, 30, -L * .06, 18, 0); p.closePath(); g.shadowColor = '#04246e99'; g.shadowBlur = 46; g.shadowOffsetX = -10; const s = g.createLinearGradient(-W, -L * .55, W * 1.05, -L * .72); s.addColorStop(0, '#0a3cae'); s.addColorStop(.32, '#1663df'); s.addColorStop(.66, light ? '#56aaf8' : '#2f86f0'); s.addColorStop(.88, light ? '#b5dcff' : '#7cc0fb'); s.addColorStop(1, '#3b8ff0'); g.fillStyle = s; g.fill(p); g.shadowColor = 'transparent'; g.clip(p); const d = g.createLinearGradient(0, 0, 0, -L * .8); d.addColorStop(0, '#031f66e6'); d.addColorStop(.5, '#0a3cae55'); d.addColorStop(1, '#0a3cae00'); g.fillStyle = d; g.fillRect(-W * 2, -L * 1.2, W * 4, L * 1.3); for (let i = 1; i < 5; i++) { g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-W * .9 + i * W * .34, -L * .35, -W * .85 + i * W * .36 + bend, -L * .8, bend - W * .5 + i * W * .27, -L); g.lineWidth = 16; g.strokeStyle = i % 2 ? '#0b46bb30' : '#cfe9ff26'; g.stroke(); } g.lineWidth = 7; g.strokeStyle = '#d6edff70'; g.stroke(p); g.restore(); };
    for (const [n, from, to, L, W, light] of [[7, -1.62, 1.62, 780, 225, 0], [6, -1.30, 1.42, 680, 200, 1], [6, -1.45, 1.15, 490, 165, 0], [5, -1.0, 1.2, 380, 140, 1], [4, -.95, .75, 265, 105, 0], [3, -.4, .7, 165, 70, 1]]) for (let i = 0; i < n; i++) { const k = (i % 2 ? n - 1 - (i >> 1) : i >> 1) / (n - 1), a = from + (to - from) * k; fold(a, L * (1 + .07 * sin(i * 2.7 + n)), W, 58 * sin(a * 1.4 + n), light); }
    return c;
  },
  /** What is open, and what always lies on the bar. */
  bar() { const run = k => [...this.wins.values()].filter(w => w.k === k), all = [...this.PINNED, ...new Set([...this.wins.values()].map(w => w.k).filter(k => !this.PINNED.includes(k)))]; this.tasks.replaceChildren(...all.map(k => { const w = run(k), top = w.find(q => q === this.top); return h_('button', {'aria-label': this.APPS[k][0], title: this.APPS[k][0], class: (w.length ? 'runs' : '') + (top ? ' top' : ''), on: () => { this.shut(); if (!w.length) this.run(k); else if (top) this.hide_(top); else this.front(w.at(-1)); }}, this.tile(k, 28)); })); },
  run(k, more) { this.shut(); this.desk.querySelector(`.toast[data-k=${k}]`)?.remove(); const existing = this.wins.get(k); if (existing && k === 'chats' && this.waSelect) { this.front(existing); if (more) this.waSelect(more); this.syncChats?.(); return existing; } const S = {studio: [.80, .86], web: [.80, .88], xoutube: [.80, .88], xocial: [.78, .92], files: [.66, .70], pc: [.66, .66], bin: [.62, .62], chats: [.76, .84], photos: [.62, .74], term: [.68, .72]}[k]; if (!S) return null; const w = this.window(k, k, this.APPS[k][0] + (k === 'studio' ? ': SmartQrNav' : ''), S, (box, w) => { if (k === 'web') w.browser = new Browser(box, {}); else if (k === 'xoutube') w.xt = new Browser(box, {only: true, at: 'xoutube'}); else if (k === 'xocial') w.xo = new Browser(box, {only: true, at: 'xocial'}); else if (k === 'chats') this.xhatsapp(box, more); else if (k === 'files' || k === 'pc' || k === 'bin') this.explorer(box, more || k); else if (k === 'photos') this.gallery(box); else this[k](box); }); return w; },

  // ---- Windows ----
  window(id, k, name, [W, H], fill) {
    let w = this.wins.get(id); if (w) { this.front(w); return w; } const n = this.wins.size % 5, l = max(.01, min(.985 - W, (1 - W) / 2 + .03 + n * .025)), t = max(.012, min(.98 - H, .03 + n * .035)), box = h_('div', {class: 'inside'}), size = h_('button', {'aria-label': 'Maximize', on: () => this.wide(w)}, icon('max', 14)), title = h_('div', {class: 'title'}, this.tile(k, 18), h_('b', {}, name), h_('button', {'aria-label': 'Minimize', on: () => this.hide_(w)}, icon('min', 15)), size, h_('button', {class: 'x', 'aria-label': 'Close', on: () => this.end(w)}, icon('x', 16)));
    w = {id, k, size, at: [l, t, W, H], el: h_('section', {class: 'window w-' + k, 'aria-label': name}, title, box, h_('i', {class: 'grip'}))}; this.wins.set(id, w); this.place(w); this.area.append(w.el); w.el.addEventListener('pointerdown', () => this.front(w), true);
    const drag = (el, go) => el.addEventListener('pointerdown', e => { if (e.button || e.target.closest('button') || this.isCompact()) return; e.preventDefault(); const r = this.area.getBoundingClientRect(), s = [e.clientX, e.clientY], from = [...w.at]; el.setPointerCapture(e.pointerId); el.onpointermove = q => go((q.clientX - s[0]) / r.width, (q.clientY - s[1]) / r.height, from, (q.clientX - r.left) / r.width, (q.clientY - r.top) / r.height); el.onpointerup = el.onpointercancel = q => { el.onpointermove = el.onpointerup = el.onpointercancel = null; if (el === title && !w.wide && (q.clientY - r.top) / r.height < .004 && q.type === 'pointerup') this.wide(w); else if (el === title && !w.wide && q.type === 'pointerup') { const X = (q.clientX - r.left) / r.width; if (X < .012 || X > .988) { w.at = [X < .5 ? 0 : .5, 0, .5, 1]; this.place(w); } } }; });
    drag(title, (x, v, a, X, V) => { if (abs(x) + abs(v) < .004) return; if (w.wide) { this.wide(w); a[0] = X - w.at[2] / 2 - x; a[1] = V - .02 - v; } w.at[0] = cl(a[0] + x, .06 - w.at[2], .94); w.at[1] = cl(a[1] + v, 0, .93); this.place(w); }); drag(w.el.lastChild, (x, v, a) => { if (w.wide) return; w.at[2] = cl(a[2] + x, .30, 1); w.at[3] = cl(a[3] + v, .30, 1); this.place(w); }); title.ondblclick = e => { if (!e.target.closest('button')) this.wide(w); };
    fill(box, w); this.front(w); return w;
  },
  place(w) { const [l, t, W, H] = w.at.map(q => q * 100); w.el.style.cssText = `left:${l}%;top:${t}%;width:${W}%;height:${H}%;z-index:${w.z || 1}`; },
  front(w) { w.away = false; w.el.classList.remove('away'); if (this.top !== w) { this.top?.el.classList.remove('top'); this.top = w; w.el.classList.add('top'); w.z = ++this.z; w.el.style.zIndex = w.z; } this.bar(); },
  next() { this.top?.el.classList.remove('top'); this.top = null; const q = [...this.wins.values()].filter(w => !w.away).sort((a, b) => b.z - a.z)[0]; if (q) this.front(q); else this.bar(); },
  hide_(w) { w.away = true; w.el.classList.add('away'); if (w.k === 'web' || w.k === 'xoutube') this.stopVideo(); this.next(); },
  wide(w) { w.wide = !w.wide; w.el.classList.toggle('wide', w.wide); w.size.setAttribute('aria-label', w.wide ? 'Restore' : 'Maximize'); w.size.replaceChildren(icon(w.wide ? 'unmax' : 'max', 14)); },
  end(w) { if (w.k === 'web' || w.k === 'xoutube') this.stopVideo(); if (w.k === 'chats') { this.waDesk = null; this.waSelect = null; if (!this.app || this.app !== 'chats') { this.log_ = null; this.activeChat = null; } } if (w.k === 'term' && typeof Backend !== 'undefined') Backend.detachTerm?.(); w.el.remove(); this.wins.delete(w.id); this.next(); },
  bare_() { const all = [...this.wins.values()], some = all.some(w => !w.away); for (const w of all) { w.away = some; w.el.classList.toggle('away', some); } this.stopVideo(); this.next(); },

  // ---- What opens over the bar ----
  fly(k, e, ...kids) { const was = this.menu?.k; this.shut(); if (was === k) return null; const el = h_('div', {class: 'fly ' + k}, kids); this.menu = {k, el}; this.desk.append(el); return el; },
  shut() { this.menu?.el.remove(); this.menu = null; },
  start_(e) {
    const find = h_('input', {placeholder: 'Search for apps, files and the web', 'aria-label': 'Search', autocomplete: 'off', spellcheck: 'false'}), body = h_('div', {class: 'found'}), app = k => h_('button', {on: () => this.run(k)}, this.tile(k, 38), h_('span', {}, this.APPS[k][0])), row = (i, t, s, f) => h_('button', {on: f}, i, h_('div', {}, h_('b', {}, t), h_('small', {}, s)));
    const show = () => { const q = find.value.trim().toLowerCase(); if (!q) { body.replaceChildren(h_('h4', {}, 'Pinned'), h_('div', {class: 'grid'}, ['web', 'xoutube', 'xocial', 'files', 'studio', 'chats', 'photos', 'term'].map(app)), h_('h4', {}, 'Recommended'), h_('div', {class: 'rows'}, row(this.tile('note', 30), 'minutes_27_12.txt', 'Opened today. Not by you.', () => this.text('minutes_27_12.txt')), row(this.tile('studio', 30), 'RouteHome.kt', '03:03', () => { this.run('studio'); this.show_('RouteHome.kt'); }), row(this.tile('note', 30), 'todo.txt', 'Yesterday', () => this.text('todo.txt')), row(this.tile('photos', 30), 'photo_of_the_year.webp', 'Always', () => this.text('photo_of_the_year.webp')))); return; } const apps = Object.keys(this.APPS).filter(k => k !== 'note' && this.APPS[k][0].toLowerCase().includes(q)), files = [...this.FILES, ...this.GONE].map(f => f[0]).filter(n => n.includes(q)); body.replaceChildren(h_('div', {class: 'rows one'}, apps.map(k => row(this.tile(k, 30), this.APPS[k][0], 'App', () => this.run(k))), files.map(n => row(this.tile('note', 30), n, 'File', () => this.text(n))), row(this.tile('web', 30), find.value.trim(), 'Search the web', () => { this.run('web'); this.browser.search(find.value); }))); };
    find.oninput = show; find.onkeydown = q => { if (q.key === 'Enter') body.querySelector('.rows button,.grid button')?.click(); }; show(); if (this.fly('begin_', e, h_('label', {class: 'find'}, icon('search', 18), find), body, h_('footer', {}, h_('span', {class: 'who'}, this.sign(16), 'Xindows 11'), h_('button', {on: () => this.close()}, icon('power', 18), 'Stand up')))) find.focus();
  },
  quick(e) {
    const dim = this.dim ??= 100, nets = [['XIELIT_guest', 'Ask for the password again tomorrow'], ['XIELIT_guest_2', 'Full signal at the stairs'], ['room_303', 'Out of reach. There is no such room.']], box = h_('div'), list = () => box.replaceChildren(...nets.map(([n, s]) => h_('button', {class: 'net', 'aria-pressed': Net.online && (this.net || nets[0][0]) === n, on: () => { if (n === 'room_303') { this.reach = (this.reach || 0) + 1; this.toast('pc', 'room_303', this.reach < 3 ? 'Can’t connect. Come closer.' : 'Connected for a moment. Did you feel that?'); return; } const off = Net.online && (this.net || nets[0][0]) === n; this.net = n; Net.set(!off); list(); if (off) return; if (n === 'XIELIT_guest_2') this.toast('files', 'XIELIT_guest_2', 'Welcome back, Sujit.'); }}, icon('wifi', 18), h_('span', {}, h_('b', {}, n), h_('small', {}, Net.online && (this.net || nets[0][0]) === n ? 'Connected' : s))))); list();
    const slide = h_('input', {type: 'range', min: 5, max: 100, value: dim, 'aria-label': 'Brightness'}); slide.value = dim; slide.oninput = () => { this.dim = +slide.value; this.light_(); }; const warm = h_('button', {class: 'net', 'aria-pressed': !!this.warm, on: () => { this.warm = !this.warm; warm.setAttribute('aria-pressed', this.warm); this.light_(); }}, icon('lamp', 18), h_('span', {}, h_('b', {}, 'Night light'), h_('small', {}, 'Warmer colours')));
    const curUi = typeof ArtUI !== 'undefined' ? ArtUI.theme : 'dark';
    const thLbl = h_('b', {}, 'Dark mode');
    const themeBtn = h_('button', {class: 'net', 'aria-pressed': curUi === 'dark', on: () => { if (typeof ArtUI === 'undefined') return; const next = ArtUI.toggleTheme(); themeBtn.setAttribute('aria-pressed', next === 'dark'); }}, icon('sun', 18), h_('span', {}, thLbl));
    this.fly('quick', e, box, warm, themeBtn, h_('label', {class: 'slide'}, icon('sun', 18), slide), h_('p', {}, icon('charge', 19), h_('span', {}, h_('b', {}, 'Battery'), h_('small', {}, 'Your charger is on the desk.'))));
  },
  /** How bright and how warm the screen is. Nearly dark it is only a sheet of glass, and shows what glass shows. */
  light_() { this.shade ??= h_('div', {class: 'shade'}); if (!this.shade.isConnected) this.desk.append(this.shade); const d = this.dim ?? 100; this.shade.style.background = `linear-gradient(rgba(255,150,40,${this.warm ? .17 : 0}) 0 0), rgba(4,6,10,${(1 - d / 100) * .9})`; const glass = d < 12; if (glass && !this.shade.firstChild) this.shade.append(this.photo('mirror')); this.shade.classList.toggle('glass', glass); },
  days(e) {
    const d = Sky.date(), Y = d.getFullYear(), M = d.getMonth(), today = d.getDate();
    const first = (new Date(Y, M, 1).getDay() + 6) % 7, n = new Date(Y, M + 1, 0).getDate();
    // Anchor calendar events dynamically relative to today (so key dates always land around the player's current day)
    const PLAN = {};
    for (const [off, txt] of [
      [-24, 'Contrast check with four people'],
      [-18, 'Pintu’s birthday. They told everybody.'],
      [-13, 'New jacket: measurements'],
      [-7, 'Lunch with everybody. Everybody.'],
      [-2, 'Office closed. You came anyway.'],
      [-1, 'Charger!!'],
      [0, '17:00 Cricket (declined)\nGroup photograph. You said yes.'],
      [1, 'Home to Ma'],
    ]) { const day = today + off; if (day >= 1 && day <= n) PLAN[day] = txt; }
    const textFor = day => PLAN[day] || (day > today ? 'Nothing planned after today.' : 'Nothing');
    const plan = h_('small', {class: 'plan'}, textFor(today));
    const btns = Array.from({length: n}, (_, i) => {
      const day = i + 1, cls = [day === today ? 'now' : '', day > today && !PLAN[day] ? 'none' : '', PLAN[day] ? 'has-ev' : ''].filter(Boolean).join(' ');
      const b = h_('button', {class: cls, 'aria-pressed': day === today, on: () => {
        for (const q of btns) q.setAttribute('aria-pressed', q === b);
        plan.textContent = textFor(day);
      }}, day);
      return b;
    });
    this.fly('days', e, h_('b', {}, d.toLocaleDateString('en-GB', {weekday: 'long', day: 'numeric', month: 'long'})), h_('div', {class: 'month'}, ...'MTWTFSS'.split('').map(q => h_('small', {}, q)), ...Array.from({length: first}, () => h_('span')), ...btns), plan);
  },
  right(e) { const r = this.desk.getBoundingClientRect(), el = this.fly('right', e, h_('button', {on: () => { this.shut(); this.desk.classList.remove('new'); void this.desk.offsetWidth; this.desk.classList.add('new'); }}, 'Refresh'), h_('button', {on: () => { this.shut(); this.wall = (this.wall + 1) % this.WALLS.length; this.paint(); }}, 'Next desktop background'), h_('button', {on: () => this.run('term')}, 'Open in Terminal')); if (el) el.style.cssText = `left:${min(e.clientX - r.left, r.width - 250)}px;top:${min(e.clientY - r.top, r.height - 200)}px`; },
  toast(k, who, t, more) { const el = h_('button', {class: 'toast', 'data-k': k, on: () => { el.remove(); if (typeof more === 'function') more(); else this.run(k, more); }}, this.tile(k, 30), h_('div', {}, h_('b', {}, who), h_('small', {}, t)), h_('span', {class: 'no', role: 'button', 'aria-label': 'Close this message', on: e => { e.stopPropagation(); el.remove(); }}, icon('x', 15))); this.desk.querySelector('.toast')?.remove(); this.desk.append(el); setTimeout(() => el.remove(), 7000); },
  /** Called with every picture while they sit there. */
  sits(dt) { if (this.starts && (this.lit || this.isCompact()) && (this.starts[1] -= dt) <= 0) { this.starts[0].remove(); this.starts = null; } },

  // ---- The apps ----
/** Droid Studio: the files of both repositories (dev.js). A click on the text and one writes in it; what is typed lies in the folder at once. */
  studio(box) {
    const code = h_('pre', {tabindex: '0'}), list = h_('nav'), whole = t => t.replace(/\n*$/, t.trim() ? '\n' : ''); let at = ['smartqrnav', 'android-app/SosDetector.kt'], pen = null;
    const git = () => Dev.repos[at[0]], isPic = () => /\.(png|jpe?g|svg)$/.test(at[1]), paint = () => { Dev.saw(git().work[at[1]]); code.replaceChildren(...(isPic() ? at[1] in git().work ? [MeSite.pic(git().work, at[1])] : [] : this.paintCode((git().work[at[1]] || '').replace(/\n$/, ''), at[1]))); };
    const nav = this.list_ = () => {
      list.replaceChildren(...Object.entries(Dev.repos).flatMap(([r, g]) => { const H = g.tree(), dir = p => p.slice(0, p.lastIndexOf('/') + 1); let was = ''; return [h_('h4', {}, r), ...Object.keys(g.work).sort((a, b) => !dir(a) - !dir(b) || a.localeCompare(b)).flatMap(p => { const d = dir(p), m = /^<<<<<<< /m.test(g.work[p]) ? '!' : p in g.index ? g.work[p] !== H[p] ? 'M' : '' : g.skips(p) ? '' : 'U', head = d && d !== was ? [h_('small', {}, d.slice(0, -1))] : []; was = d; return [...head, h_('button', {class: d ? 'in' : '', 'aria-pressed': String(r === at[0] && p === at[1]), on: () => open(r, p)}, h_('span', {}, p.slice(d.length)), m ? h_('em', {}, m) : null)]; })]; })); if (!pen) paint(); };
    const stop = () => { if (!pen) return; const t = pen, y = t.scrollTop; pen = null; t.replaceWith(code); nav(); code.scrollTop = y; if (at[1] === '.env') Dev.save(); }, open = (r, p) => { stop(); at = [r, p]; nav(); code.scrollTop = 0; };
    const write = e => {
      if (pen || isPic() || getSelection?.().toString() || !(at[1] in git().work)) return; let n = 0; const c = e.clientX !== undefined && document.caretRangeFromPoint?.(e.clientX, e.clientY); if (c && code.contains(c.startContainer)) { const r = document.createRange(); r.selectNodeContents(code); r.setEnd(c.startContainer, c.startOffset); n = r.toString().length; }
      const y = code.scrollTop, t = pen = h_('textarea', {spellcheck: 'false', autocapitalize: 'off', 'aria-label': at[1]}); t.value = git().work[at[1]].replace(/\n$/, ''); t.oninput = () => { git().work[at[1]] = whole(t.value); nav(); }; t.onblur = () => { stop(); Dev.changed(); };
      t.onkeydown = e => { e.stopPropagation(); if (e.key === 'Escape' || e.key.toLowerCase() === 's' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); stop(); } else if (e.key === 'Tab' && !e.shiftKey) { e.preventDefault(); t.setRangeText('    ', t.selectionStart, t.selectionEnd, 'end'); t.oninput(); } };
      code.replaceWith(t); t.focus({preventScroll: true}); t.setSelectionRange(n, n); t.scrollTop = y;
    };
    code.onclick = write; code.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); write(e); } };
    /** By its name, or as repository/folder/name. */
    this.show_ = n => { const all = Object.entries(Dev.repos).flatMap(([r, g]) => Object.keys(g.work).map(p => [r, p])), hit = all.find(([r, p]) => r + '/' + p === n) || all.find(([, p]) => p === n || p.endsWith('/' + n)); if (hit) open(...hit); };
    this.orb = h_('canvas', {width: 220, height: 220}); this.says = h_('p', {}, 'Where would you like to go?');
    box.append(h_('div', {class: 'studio'}, list, code, h_('div', {class: 'emu'}, h_('div', {class: 'handset', on: () => { const all = ['Where would you like to go?', 'You’re at the Startup Incubation Centre.', 'The way is clear.', 'Somebody is in front of you.', 'Somebody is behind you.', 'Just kidding. Probably.', 'This phone is on the second floor.', 'It’s moving. You aren’t.', 'You haven’t moved for a while. Are you okay?', 'It’s early. You could still go home.']; this.said_ = (this.said_ || 0) + 1; this.says.textContent = all[this.said_ % all.length]; }}, this.orb, this.says), h_('small', {}, 'Emulator: Pixie 9')))); nav();
  },
  /** Code in colours, as nodes. Never as HTML. Both sides of a conflict get a ground of their own. */
  paintCode(t, name, whole) {
    if (!whole && /^<<<<<<< /m.test(t)) { const out = []; let k = '', l = []; const put = () => { if (l.length) out.push(h_('span', k ? {class: k} : {}, this.paintCode(l.join('\n'), name, true)), '\n'); l = []; }; for (const q of t.split('\n')) { const to = /^<<<<<<< /.test(q) ? 'st-ours' : /^=======$/.test(q) && k === 'st-ours' ? 'st-theirs' : ''; if (to) { put(); k = to; } l.push(q); if (/^>>>>>>> /.test(q)) { put(); k = ''; } } put(); out.pop(); return out; }
    const kind = /\.kt$/.test(name) ? 'kt' : /\.py$/.test(name) ? 'py' : /\.md$/.test(name) ? 'md' : /\.(html|css)$/.test(name) ? 'web' : 'conf', words = {kt: 'package|class|fun|val|var|return|private|if|else|when|enum|const|null', py: 'def|return|import|from|for|in|if|else|class|assert|True|False|None|not|and|or'}[kind];
    const re = {kt: ['\\/\\*[\\s\\S]*?\\*\\/', '\\/\\/[^\\n]*', '"[^"\\n]*"'], py: ['#[^\\n]*', '"[^"\\n]*"', "'[^'\\n]*'"], conf: ['#[^\\n]*', '"[^"\\n]*"'], md: ['~~[^~]*~~', '^#+ [^\\n]*'], web: ['<!--[\\s\\S]*?-->', '\\/\\*[\\s\\S]*?\\*\\/', '"[^"\\n]*"', '<\\/?[a-z][a-z0-9]*']}[kind];
    return t.split(new RegExp('(' + [...re, ...(words ? ['\\b(?:' + words + ')\\b'] : [])].join('|') + ')', 'gm')).map((q, i) => !(i % 2) ? q : kind === 'md' ? q[0] === '~' ? h_('s', {}, q.slice(2, -2)) : h_('b', {}, q) : /^(\/\*|\/\/|#|<!)/.test(q) ? h_('i', {}, q) : /^["']/.test(q) ? h_('q', {}, q) : h_('b', {}, q));
  },
    GONE: [
    ['resignation.txt', `Dear Boss,\n\nI would like to leave on the ${Eve.day}.\n\n\nDeleted by: you\nRestored by: you\nDeleted by:`], ['cricket.ics', 'Every day, 17:00\nInvited by: Pintu\n\nYour answer: no\nYour answer: no\nYour answer: no\nYour answer: no'], ['no_more_pauses.patch', '- say("Turn left."); pause(0.8); say("Then the stairs.")\n+ say("turn left then the stairs")\n\nThree seconds saved, a thousand times a day! That’s an hour!\n\n(you took it back. you said people need the pause. okay! you know people! P.)'],
    ['from_sujit.txt', 'If you read this: don’t write it into the app. They read the app.\n\nWrite it where nobody looks.'], ['measurements.txt', 'shoulders ... 44\nsleeve ...... 61\nneck ........ 38\n\nfor: jacket\nfor: rope'],
  ],
  /** A folder, or the whole computer. */
  explorer(box, at) {
    const main = h_('div', {class: 'view'}), side = h_('nav'), path = h_('div', {class: 'path'}), go = k => {
      for (const b of side.children) b.setAttribute('aria-pressed', b.dataset.k === k); path.textContent = {pc: 'This PC', files: 'This PC  ›  Documents', bin: 'Recycle Bin', pics: 'This PC  ›  Pictures'}[k]; const item = (i, n, s, f) => { const b = h_('button', {class: 'item'}, i, h_('span', {}, n), s ? h_('small', {}, s) : null); b.onclick = () => { for (const q of main.querySelectorAll('.item')) q.setAttribute('aria-pressed', q === b); if (matchMedia('(pointer:coarse)').matches) f(); }; b.ondblclick = f; b.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); f(); } }; return b; }, file = ([n]) => item(this.tile(/webp$/.test(n) ? 'photos' : 'note', 44), n, '', () => this.text(n));
      if (k === 'pc') { const drive = (n, s, p) => h_('div', {class: 'drive'}, icon('drive', 34), h_('div', {}, h_('b', {}, n), h_('i', {}, h_('i', {style: `width:${p}%`})), h_('small', {}, s))); main.replaceChildren(h_('h4', {}, 'Folders'), h_('div', {class: 'items'}, item(this.tile('files', 44), 'Documents', '', () => go('files')), item(this.tile('files', 44), 'Pictures', '', () => go('pics')), item(this.tile('bin', 44), 'Recycle Bin', '', () => go('bin'))), h_('h4', {}, 'Devices and drives'), h_('div', {class: 'drives'}, drive('Xindows (C:)', '118 GB free of 256 GB', 54), drive('Second floor (S:)', '1 seat free of 10', 90))); }
      else if (k === 'pics') main.replaceChildren(h_('div', {class: 'items'}, file(['photo_of_the_year.webp']), item(this.tile('photos', 44), 'All pictures', '', () => this.run('photos')))); else main.replaceChildren(h_('div', {class: 'items'}, (k === 'bin' ? this.GONE : this.FILES).map(file)), k === 'bin' ? h_('button', {class: 'sweep', on: () => { main.replaceChildren(h_('p', {class: 'faint'}, 'This folder is empty.')); if (!this.GONE.some(q => q[0] === 'nice_try.txt')) this.GONE.push(['nice_try.txt', 'You empty it every year.\n\nWe like that you’re tidy.']); }}, this.tile('bin', 22), 'Empty Recycle Bin') : null, h_('p', {class: 'faint'}, k === 'bin' ? `${this.GONE.length} items. You emptied it this morning.` : `${this.FILES.length} items. You remember making four of them.`));
    };
    side.append(...[['pc', 'This PC', 'pc'], ['files', 'Documents', 'folder'], ['pics', 'Pictures', 'image'], ['bin', 'Recycle Bin', 'bin']].map(([k, n, i]) => h_('button', {'data-k': k, on: () => go(k)}, icon(i, 17), n))); box.append(h_('div', {class: 'explorer'}, path, side, main)); go(at);
  },
  /** A file from one of the folders in a window of its own. */
  text(n) {
    this.shut(); const f = [...this.FILES, ...this.GONE].find(q => q[0] === n); if (!f) return; if (/budget|minutes/.test(n)) Folk.know.add('four'); if (f[1] === null) { Folk.know.add('chair'); this.window(n, 'photos', n, [.60, .72], box => box.append(h_('div', {class: 'one'}, this.photo('frame')))); return; }
    this.window(n, 'note', n + ' - Notepad', [.46, .62], box => { const t = h_('textarea', {spellcheck: 'false', 'aria-label': n}); t.value = f[1]; t.oninput = () => { f[1] = t.value; }; box.append(h_('div', {class: 'note'}, this.menus(t, f), t, h_('footer', {}, 'UTF-8'))); });
  },
  /** File, Edit and View of the Notepad. */
  menus(t, f) {
    const row = h_('div', {class: 'menu'}), foot = q => { row.parentNode.lastChild.textContent = q; }, size = d => { t.style.fontSize = cl(parseFloat(getComputedStyle(t).fontSize) + d, 12, 34) + 'px'; }, all = {
      File: [['New', () => { let n = 1; while (this.FILES.some(q => q[0] === `note_${n}.txt`)) n++; this.FILES.push([`note_${n}.txt`, '']); this.text(`note_${n}.txt`); }], ['Save', () => { f.saved = (f.saved || 0) + 1; foot(f.saved === 1 ? 'Saved' : `Saved ${f.saved + 1} times. You pressed it ${f.saved} times.`); }], ['Close', () => this.end(this.wins.get(f[0]))]],
      Edit: [['Select all', () => { t.focus(); t.select(); }], ['Time and date', () => { const d = Sky.date(); t.setRangeText(d.toLocaleString('en-GB', {day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit'}), t.selectionStart, t.selectionEnd, 'end'); f[1] = t.value; t.focus(); }], ['Who wrote this?', () => foot('You. Every line of it.')]], View: [['Larger', () => size(3)], ['Smaller', () => size(-3)]]};
    const shut = () => { row.querySelector('.drop')?.remove(); for (const b of row.children) b.setAttribute?.('aria-expanded', false); }; row.append(...Object.entries(all).map(([n, l]) => h_('button', {'aria-expanded': 'false', on: e => { const b = e.currentTarget, open = b.getAttribute('aria-expanded') === 'true'; shut(); if (open) return; b.setAttribute('aria-expanded', true); const d = h_('div', {class: 'drop'}, l.map(([q, go]) => h_('button', {on: () => { shut(); go(); }}, q))); d.style.left = b.offsetLeft + 'px'; row.append(d); }}, n))); t.addEventListener('pointerdown', shut); return row;
  },
  gallery(box) { box.append(h_('div', {class: 'gallery'}, [['gate', 'The first day'], ['frame', 'Photo of the year'], ['desk', 'Who took this?'], ['corridor', '03:03'], ['floor', 'The floor above'], ['road', 'On the way home']].map(([k, t], i, all) => h_('figure', {}, h_('button', {class: 'open', 'aria-label': 'Open: ' + t, on: () => this.look(box, all, i)}, this.photo(k)), h_('figcaption', {}, t))))); },
  /** A picture in full, over the window it belongs to. Whoever comes back to one of them finds something else under it. */
  look(box, all, i) {
    box.querySelector('.xo-big')?.remove(); const [k, t] = all[i], again = {gate: 'The first day. Was the gate always open?', frame: 'Nine sit. The tenth is yours to choose. No: it is chosen.', desk: 'Who took this? The door was locked.', corridor: '03:03. She’s nearer than last time.', floor: 'The floor above. You’ve never been up there with a camera.', road: 'On the way home. You weren’t alone, look left.'}, n = (this.looks ??= new Map()).get(k) || 0; this.looks.set(k, n + 1); const go = d => this.look(box, all, (i + d + all.length) % all.length);
    const el = h_('div', {class: 'xo-big film', tabindex: '-1', role: 'dialog', 'aria-label': t}, h_('div', {class: 'reel'}, this.photo('big_' + k), h_('p', {}, n ? again[k] : t), h_('button', {class: 'go l', 'aria-label': 'Previous', on: () => go(-1)}, icon('back', 26)), h_('button', {class: 'go r', 'aria-label': 'Next', on: () => go(1)}, icon('next', 26))), h_('button', {class: 'shut', 'aria-label': 'Close', on: () => el.remove()}, icon('x', 22))); box.append(el); el.focus({preventScroll: true});
    el.onkeydown = e => { const d = {ArrowLeft: -1, ArrowRight: 1}[e.key]; if (d) go(d); else if (e.key === 'Escape') el.remove(); else return; e.preventDefault(); e.stopPropagation(); };
  },
  term(box) {
    const log = h_('div'), promptEl = h_('span', {class: 'term-p'}, typeof Backend !== 'undefined' ? Backend.prompt() : 'C:\\Users\\you>');
    const line = h_('input', {'aria-label': 'Command', autocomplete: 'off', spellcheck: 'false'});
    const wrap = h_('div', {class: 'term', on: () => { if (!getSelection?.().toString()) line.focus(); }}, log, h_('label', {}, promptEl, line));
    box.append(wrap);
    const hist = this.termHist ||= [];
    let hi = hist.length;
    const put = (t, cls = '') => {
      log.append(h_('p', cls ? {class: cls} : {}, t));
      while (log.children.length > 140) log.firstChild.remove();
      wrap.scrollTop = 1e6;
    };
    const clear = () => log.replaceChildren();
    const setPrompt = p => { promptEl.textContent = p; };
    const completes = ['docker ps', 'docker ps -a', 'docker logs smartqrnav-api', 'docker logs gitea', 'docker logs smartqrnav-mailer', 'docker restart ', 'docker logs 303', 'docker exec -it smartqrnav-api sh', 'docker exec smartqrnav-api pytest', 'docker compose up -d --build', 'docker compose ps', 'docker compose logs', 'docker stop 303', 'docker stop smartqrnav-api', 'docker stats', 'docker images', 'git status', 'git log', 'git log --oneline', 'git branch', 'git diff', 'git add .', 'git commit -m "', 'git push', 'git pull', 'git switch ', 'cd portfolio', 'cd ..', 'docker build -t portfolio .', 'docker run -d --name portfolio portfolio', 'ping xoogle.com', 'nslookup xoogle.com', 'ping 1.1.1.1', 'adb devices', 'help', 'dir', 'whoami', 'cls', 'exit'];
    const all = {
      help: 'docker ps | logs | exec | build | run | stop | rm | compose | stats | images\ngit status | add | commit | log | diff | switch | merge | pull | push\ndir   cd   type   echo   mkdir   copy   move   del   code\nping   nslookup   curl   tracert   adb\nwhoami   date   tasklist   ipconfig   cls   exit',
      whoami: 'xielit\\you\n(for the time being)',
      date: () => `${Sky.date().toLocaleDateString('en-GB')}\nEnter the new date: (you can’t)`,
      tasklist: 'droid_studio.exe     you\nxoogle.exe           you\nxhatsapp.exe         you\ndockerd.exe          running\nwatching.exe         somebody else',
      ipconfig: () => Net.online ? 'XIELIT_guest     ask again tomorrow\nXIELIT_guest_2   second floor' : 'Wireless LAN adapter Wi-Fi:\n   Media State . . . . . . . . . . . : Media disconnected',
      astar: 'Pintu drew the turn-penalty idea on paper. Check Xhatsapp if routes loop.',
      cricket: 'no',
    };
    put('Xindows Terminal [Version 11.0.303]\nDocker Desktop engine connected. Type "docker ps" or "help".', 'dim_');
    if (typeof Backend !== 'undefined') Backend.attachTerm?.(put, setPrompt);
    line.onkeydown = e => {
      if (e.key.toLowerCase() === 'c' && e.ctrlKey && !getSelection?.().toString() && typeof Shell !== 'undefined' && Shell.stop(put, setPrompt)) { e.preventDefault(); return; }
      if (e.key === 'ArrowUp') {
        if (hi > 0) { hi--; line.value = hist[hi]; }
        e.preventDefault(); return;
      }
      if (e.key === 'ArrowDown') {
        if (hi < hist.length - 1) { hi++; line.value = hist[hi]; } else { hi = hist.length; line.value = ''; }
        e.preventDefault(); return;
      }
      if (e.key === 'Tab') {
        const more = typeof Shell !== 'undefined' && !Backend.shell && Shell.tab(line.value); if (more) { line.value = more; e.preventDefault(); return; }
        const v = line.value.toLowerCase();
        const hit = completes.find(c => c.startsWith(v) && c !== v);
        if (hit) line.value = hit; if (v) e.preventDefault();
        return;
      }
      if (e.key !== 'Enter') return;
      const q = line.value.trim();
      line.value = '';
      if (q) { hist.push(q); if (hist.length > 50) hist.shift(); hi = hist.length; }
      put(`${promptEl.textContent} ${q}`, 'in_');
      if (!q) return;
      if (typeof Shell !== 'undefined' && Shell.exec(q, put, clear, setPrompt)) { wrap.scrollTop = 1e6; return; }
      if (typeof Backend !== 'undefined' && Backend.exec?.(q, put, clear, setPrompt)) return;
      const [c, ...r] = q.toLowerCase().split(/\s+/);
      if (c === 'cls' || c === 'clear') clear();
      else if (c === 'exit') { this.end(this.wins.get('term')); return; }
      else if (c) { const a = all[c]; put(a ? typeof a === 'function' ? a() : a : `'${q.split(/\s+/)[0]}' is not recognized as an internal or external command,\noperable program or batch file.`, a ? '' : 'bad_'); }
      wrap.scrollTop = 1e6;
    };
    setTimeout(() => line.focus());
  },
}));
Object.assign(Desk.STILLS, {wall: () => ({x: 7.5, v: -47, y: 2.1, h: -.16, fov: .92}), wall2: () => ({x: 44, v: -33, y: 1.7, h: -.62, fov: 1}), wall3: () => ({f: 2, x: -9.6, v: 9.3, y: 1.7, h: 1.6, night: true, lamp: .8})});
