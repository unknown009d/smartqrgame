'use strict';
// What to say: a flat ring with the answers round it (folk.js). The mouse pushes the little arrow towards one of them, a click or Space says it.
// Numbers, a controller's stick and a finger (tap, hold, or drag anywhere on screen) do as well. Drawn in the same ink as everything else.
const Wheel = {
  on: false, items: [], sel: -1, x: 0, y: 0, R: 74, r: 47, e: null,
  dragId: null, dragged: false, dragOrigin: null, pickedAt: 0, bound: false,
  /** [items]: {s: what it says, do: what happens}; clockwise from the top right, then down the left side. */
  open(items) {
    this.close(); if (!items.length) return;
    if (!this.bound) {
      this.bound = true;
      document.addEventListener('pointermove', ev => this.touchMove(ev));
      document.addEventListener('pointerup', ev => this.touchEnd(ev));
      document.addEventListener('pointercancel', ev => this.touchEnd(ev));
    }
    const e = this.e ||= document.body.appendChild(Object.assign(document.createElement('div'), {id: 'wheel'}));
    e.setAttribute('role', 'group'); e.setAttribute('aria-label', 'What to say');
    this.items = items.slice(0, 6); this.sel = -1; this.x = this.y = 0; this.on = true;
    const n = this.items.length, right = Math.ceil(n / 2), side = (k, all) => all < 2 ? 0 : all < 3 ? k * 72 - 36 : k * 52 - 52;
    this.items.forEach((q, i) => { const l = i >= right, a = l ? side(i - right, n - right) : side(i, right); q.a = l ? 180 - a : a; q.left = l; });
    // Every answer has its piece of the ring, up to halfway to the next one
    const by = [...this.items].sort((p, q) => (p.a + 90) % 360 - (q.a + 90) % 360);
    by.forEach((q, i) => { const p = by[(i + by.length - 1) % by.length], z = by[(i + 1) % by.length], gap = (a, b) => by.length < 2 ? 360 : ((b - a) % 360 + 360) % 360; q.from = q.a - gap(p.a, q.a) / 2; q.to = q.a + gap(q.a, z.a) / 2; });
    const rough = (r, a) => r + 1.1 * sin(a * .11 + r) + .8 * sin(a * .29 + r * 2), at = (r, a) => { const q = rough(r, a); return `${(q * cos(a * RAD)).toFixed(1)} ${(q * sin(a * RAD)).toFixed(1)}`; }, arc = q => { const p = []; for (let a = q.from + 2.5; a < q.to - 2.5; a += 5) p.push(at(this.R, a)); p.push(at(this.R, q.to - 2.5)); for (let a = q.to - 3.5; a > q.from + 3.5; a -= 5) p.push(at(this.r, a)); p.push(at(this.r, q.from + 3.5)); return `M${p.join('L')}Z`; };
    e.innerHTML = `<svg viewBox="-84 -84 168 168" aria-hidden="true"><circle r="${this.r - 5}" class="well"/>${this.items.map(q => `<path d="${arc(q)}"/>`).join('')}<g class="hand"><path d="M34 0L12 -11L17 0L12 11Z"/></g></svg>`;
    this.parts = [...e.querySelectorAll('svg>path')]; this.hand = e.querySelector('.hand');
    this.words = this.items.map((q, i) => {
      const b = document.createElement('button');
      if (!(Touch.on || Pad.on)) { const k = document.createElement('kbd'); k.textContent = i + 1; b.append(k); }
      b.append(Object.assign(document.createElement('span'), {textContent: q.s}));
      b.className = q.left ? 'left' : '';
      const out = this.R + 14, dx = max(30, out * cos(q.a * RAD) * (q.left ? -1 : 1)), dy = out * sin(q.a * RAD);
      b.style.cssText = `--x:${dx.toFixed(0)}px;--y:${dy.toFixed(0)}px`;
      b.onpointerdown = ev => { if (ev.pointerType !== 'mouse') { ev.stopPropagation(); this.pointTo(i); this.touchStart(ev, i); } };
      b.onpointerenter = ev => { if (!ev || ev.pointerType === 'mouse') this.pointTo(i); };
      b.onfocus = () => this.pointTo(i);
      b.onclick = ev => { ev.stopPropagation(); b.blur(); if (performance.now() - this.pickedAt < 350) return; this.pointTo(i); this.pick(); };
      e.append(b); return b;
    });
    const svg = e.querySelector('svg');
    svg.onpointerdown = ev => { if (ev.pointerType !== 'mouse') { ev.stopPropagation(); this.touchStart(ev); } };
    svg.onclick = () => { if (performance.now() - this.pickedAt < 350) return; this.pick(); };
    e.hidden = false; document.body.classList.add('choosing'); this.point();
  },
  close() { if (!this.on) return; this.on = false; this.dragId = null; this.dragged = false; this.dragOrigin = null; this.items = []; this.e.hidden = true; document.body.classList.remove('choosing'); },
  choose(i) { if (i === this.sel || !this.items[i]) return; this.sel = i; this.parts.forEach((p, k) => p.classList.toggle('sel', k === i)); this.words.forEach((p, k) => p.classList.toggle('sel', k === i)); },
  clearSel() { if (this.sel === -1) return; this.sel = -1; this.parts.forEach(p => p.classList.remove('sel')); this.words.forEach(p => p.classList.remove('sel')); this.x = this.y = 0; this.point(); },
  pointTo(i) { if (!this.items[i]) return; this.choose(i); const a = this.items[i].a * RAD; this.x = cos(a); this.y = sin(a); this.point(); },
  point() { const d = hypot(this.x, this.y); this.hand.setAttribute('transform', `rotate(${(atan2(this.y, this.x) / RAD).toFixed(1)}) translate(${(min(1, d) * 9 - 4).toFixed(1)} 0)`); this.hand.style.opacity = d > .12 ? 1 : .35; },
  /** Touch hold & drag feedback: highlight the button under the finger or aim the ring arrow live. */
  touchAt(x, y) {
    const hit = document.elementFromPoint?.(x, y)?.closest?.('#wheel button');
    if (hit) {
      const idx = this.words.indexOf(hit);
      if (idx >= 0) { this.pointTo(idx); return; }
    }
    const svg = this.e?.querySelector('svg'), b = svg?.getBoundingClientRect?.();
    if (b && b.width > 0) {
      const dx = x - b.left - b.width / 2, dy = y - b.top - b.height / 2;
      if (hypot(dx, dy) > 12) this.aim(dx / 45, dy / 45);
      else this.clearSel();
    }
  },
  touchStart(ev, fromIdx = -1) {
    if (!this.on) return;
    this.dragId = ev.pointerId; this.dragged = false; this.dragOrigin = [ev.clientX, ev.clientY];
    if (fromIdx >= 0) this.pointTo(fromIdx);
    else this.touchAt(ev.clientX, ev.clientY);
  },
  touchMove(ev) {
    if (!this.on || ev.pointerId !== this.dragId) return;
    if (this.dragOrigin && hypot(ev.clientX - this.dragOrigin[0], ev.clientY - this.dragOrigin[1]) > 8) this.dragged = true;
    this.touchAt(ev.clientX, ev.clientY);
  },
  touchEnd(ev) {
    if (!this.on || ev.pointerId !== this.dragId) return;
    this.dragId = null; this.dragOrigin = null;
    if (this.sel >= 0) { this.pickedAt = performance.now(); this.pick(); }
  },
  /** The mouse, as far as it was moved. */
  move(dx, dy) { if (!this.on || !dx && !dy) return; this.aim(this.x + dx * 6.5, this.y + dy * 7.5); },
  /** The mouse isn't caught: the arrow points to wherever it is. */
  over(x, y) { const b = this.e.querySelector('svg').getBoundingClientRect(), dx = x - b.left - b.width / 2, dy = y - b.top - b.height / 2; if (b.width && hypot(dx, dy) < this.R * 1.5) this.aim(dx / 50, dy / 50); },
  /** Where the arrow points, at most 1 from the middle. */
  aim(x, y) { const d = max(1, hypot(x, y)); this.x = x / d; this.y = y / d; this.point(); if (hypot(this.x, this.y) < .34) return; let best = -1, least = 9; this.items.forEach((q, i) => { const a = abs(ang(atan2(this.y, this.x) - q.a * RAD)); if (a < least) { least = a; best = i; } }); this.choose(best); },
  /** On to the next one, for keys and the D-pad. */
  step(d) { const n = this.items.length; this.pointTo(this.sel < 0 ? (d > 0 ? 0 : n - 1) : (this.sel + d + n) % n); },
  pick() { const q = this.items[this.sel]; if (!this.on || !q) return; this.close(); q.do(); },
  key(k) { if (!this.on) return false; if (/^[1-6]$/.test(k) && this.items[k - 1]) { this.pointTo(k - 1); this.pick(); return true; } if ((k === ' ' || k === 'enter') && this.sel >= 0) { this.pick(); return true; } if (k === 'arrowdown' || k === 'arrowright') { this.step(1); return true; } if (k === 'arrowup' || k === 'arrowleft') { this.step(-1); return true; } return false; },
};
