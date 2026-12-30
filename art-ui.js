'use strict';
// Shared Ink & Paint UI helper: mounts the single #bio-ink SVG filter, manages Dark (default) / Light mode,
// paints deterministic matte gouache wallpapers for Phone Home & PC Desktop (reacting to theme switches),
// and draws the subtle rounded hand-inked screen rim inside #screen.
const ArtUI = {
  theme: 'dark',
  deskPaper: null,

  init() {
    let saved = 'dark';
    try { saved = localStorage.getItem('uiTheme') === 'light' ? 'light' : 'dark'; } catch {}
    this.theme = saved;
    document.documentElement.dataset.uiTheme = this.theme;
    this.mountFilter();
    this.mountPhoneHome();
    this.mountScreenRim();
    this.mountRings();
    this.initHints();
  },

  /* Upgrade flat #stamina, #badm-focus, and #badm-power bars into Ink & Paint circular ring gauges */
  mountRings() {
    const specs = [
      ['stamina', '<path d="M13 2 4 14h7l-1 8 9-12h-7l1-8z" fill="currentColor" stroke="none"/>', 'Stamina'],
      ['badm-focus', '<circle cx="12" cy="12" r="3.2" fill="currentColor" stroke="none"/><path d="M2.5 12S6.5 6 12 6s9.5 6 9.5 6-4 6-9.5 6-9.5-6-9.5-6z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>', 'Focus'],
      ['badm-power', '<path d="M12 3c2.5 3.2 5.5 5.6 5.5 9.6a5.5 5.5 0 0 1-11 0C6.5 9.2 8.8 7 10 5.4c.1 1.4.8 2.4 1.6 2.9-.2-2-.1-3.8.4-5.3z" fill="currentColor" stroke="none"/>', 'Power'],
    ];
    let wrap = document.getElementById('art-rings');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.id = 'art-rings';
      wrap.setAttribute('aria-hidden', 'true');
      document.body.append(wrap);
    }
    for (const [id, ic, label] of specs) {
      const el = document.getElementById(id);
      if (!el || el.querySelector('.ring-svg')) continue;
      el.classList.add('art-ring');
      el.setAttribute('title', label);
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 44 44');
      svg.setAttribute('class', 'ring-svg');
      svg.innerHTML = `<circle class="ring-bg" cx="22" cy="22" r="19"/><circle class="ring-track" cx="22" cy="22" r="16"/><circle class="ring-val" cx="22" cy="22" r="16" transform="rotate(-90 22 22)"/><g class="ring-ic" transform="translate(13 13) scale(0.75)">${ic}</g>`;
      el.append(svg);
      wrap.append(el);
    }
  },
  initHints() {
    this.hints = {
      move: this.getFlag('moveHintDone'),
      phone: this.getFlag('phoneHintDone'),
      flip: this.getFlag('flipHintDone'),
      inspect: this.getFlag('inspectHintDone'),
      tab: this.getFlag('tabHintDone'),
      sip: this.getFlag('cupSipHintDone'),
      toss: this.getFlag('cupThrowHintDone'),
    };
    this.playSec = 0;
    this.moveLingering = false;
    this.phoneLingering = false;
    this.flipLingering = false;
    this.inspectLingering = false;
    this.tabLingering = false;
    this.cupLingering = '';
    const ph = document.getElementById('phone');
    if (ph && !document.getElementById('hint-phone')) {
      const el = document.createElement('div');
      el.id = 'hint-phone';
      el.className = 'art-kbd-hint';
      el.setAttribute('aria-hidden', 'true');
      el.innerHTML = '<kbd>H</kbd><span>Use phone</span>';
      ph.append(el);
    }
    if (ph && !document.getElementById('hint-flip')) {
      const el = document.createElement('div');
      el.id = 'hint-flip';
      el.className = 'art-kbd-hint';
      el.setAttribute('aria-hidden', 'true');
      el.innerHTML = '<kbd>I</kbd><span>Flip phone</span>';
      ph.append(el);
    }
    if (!document.getElementById('hint-move')) {
      const el = document.createElement('div');
      el.id = 'hint-move';
      el.className = 'art-kbd-hint';
      el.setAttribute('aria-hidden', 'true');
      el.innerHTML = '<span class="wasd"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd></span><span>Move</span><span style="opacity:.45">·</span><kbd>Shift</kbd><span>Run</span>';
      document.body.append(el);
    }
    const hr = document.getElementById('held-right');
    if (hr && !document.getElementById('hint-inspect')) {
      const el = document.createElement('div');
      el.id = 'hint-inspect';
      el.className = 'art-kbd-hint';
      el.setAttribute('aria-hidden', 'true');
      el.innerHTML = '<svg class="rmb-ic" viewBox="0 0 18 24" width="16" height="22" aria-hidden="true"><rect x="1.5" y="1.5" width="15" height="21" rx="7.5" fill="#0009" stroke="#f6efe2" stroke-width="1.9"/><path d="M9 1.5a7.5 7.5 0 0 1 7.5 7.5V10H9Z" fill="#f6efe2"/><path d="M1.5 10h15M9 1.5V10" stroke="#f6efe2" stroke-width="1.4"/></svg><span>Inspect</span>';
      hr.append(el);
    }
    if (!document.getElementById('hint-tab')) {
      const el = document.createElement('div');
      el.id = 'hint-tab';
      el.className = 'art-kbd-hint';
      el.setAttribute('aria-hidden', 'true');
      el.innerHTML = '<kbd>Tab</kbd><span>Item wheel</span>';
      document.body.append(el);
    }
    if (!document.getElementById('hint-cup')) {
      const el = document.createElement('div');
      el.id = 'hint-cup';
      el.className = 'art-kbd-hint';
      el.setAttribute('aria-hidden', 'true');
      document.body.append(el);
    }
  },
  getFlag(k) { try { return localStorage.getItem(k) === '1'; } catch { return false; } },
  setFlag(k) { try { localStorage.setItem(k, '1'); } catch {} },
  usedPhone() {
    if (this.hints.phone || this.phoneLingering) return;
    this.hints.phone = true;
    this.setFlag('phoneHintDone');
    const el = document.getElementById('hint-phone');
    if (!el || !el.classList.contains('on')) return;
    this.phoneLingering = true;
    el.classList.add('ok');
    clearTimeout(this._phT);
    this._phT = setTimeout(() => { this.phoneLingering = false; el.classList.remove('on', 'ok'); }, 3500);
  },
  usedCup(kind) {
    const key = kind === 'sip' ? 'sip' : 'toss';
    const flag = kind === 'sip' ? 'cupSipHintDone' : 'cupThrowHintDone';
    if (this.hints[key]) return;
    this.hints[key] = true;
    this.setFlag(flag);
    const el = document.getElementById('hint-cup');
    if (!el || !el.classList.contains('on')) return;
    this.cupLingering = key;
    el.classList.add('ok');
    clearTimeout(this._cupT);
    this._cupT = setTimeout(() => { this.cupLingering = ''; el.classList.remove('on', 'ok'); }, 3500);
  },
  usedInspect() {
    if (this.hints.inspect || this.inspectLingering) return;
    this.hints.inspect = true;
    this.setFlag('inspectHintDone');
    const el = document.getElementById('hint-inspect');
    if (!el || !el.classList.contains('on')) return;
    this.inspectLingering = true;
    el.classList.add('ok');
    clearTimeout(this._insT);
    this._insT = setTimeout(() => { this.inspectLingering = false; el.classList.remove('on', 'ok'); }, 3500);
  },
  usedMove() {
    if (this.hints.move || this.moveLingering) return;
    this.hints.move = true;
    this.setFlag('moveHintDone');
    const el = document.getElementById('hint-move');
    if (!el || !el.classList.contains('on')) return;
    this.moveLingering = true;
    el.classList.add('ok');
    clearTimeout(this._mvT);
    this._mvT = setTimeout(() => { this.moveLingering = false; el.classList.remove('on', 'ok'); }, 3500);
  },
  usedFlip() {
    if (this.hints.flip || this.flipLingering) return;
    this.hints.flip = true;
    this.setFlag('flipHintDone');
    const el = document.getElementById('hint-flip');
    if (!el || !el.classList.contains('on')) return;
    this.flipLingering = true;
    el.classList.add('ok');
    clearTimeout(this._flT);
    this._flT = setTimeout(() => { this.flipLingering = false; el.classList.remove('on', 'ok'); }, 3500);
  },
  usedTab() {
    if (this.hints.tab || this.tabLingering) return;
    this.hints.tab = true;
    this.setFlag('tabHintDone');
    const el = document.getElementById('hint-tab');
    if (!el || !el.classList.contains('on')) return;
    this.tabLingering = true;
    el.classList.add('ok');
    clearTimeout(this._tabT);
    this._tabT = setTimeout(() => { this.tabLingering = false; el.classList.remove('on', 'ok'); }, 3500);
  },
  tickHints(dt, s) {
    // s = { free, moving, hasPhone, raised, flatItem, hasAnyItem, coffee, fill }
    if (!this.hints) return;
    const mvEl = document.getElementById('hint-move');
    const phEl = document.getElementById('hint-phone');
    const flEl = document.getElementById('hint-flip');
    const insEl = document.getElementById('hint-inspect');
    const tabEl = document.getElementById('hint-tab');
    const cupEl = document.getElementById('hint-cup');
    if (s.free && s.moving) this.usedMove();
    if (s.free && !this.hints.move) {
      if (mvEl && !mvEl.classList.contains('on')) mvEl.classList.add('on');
    } else if (mvEl && !this.moveLingering && !s.free) {
      mvEl.classList.remove('on');
    }
    if (s.free && s.hasPhone && !s.raised && !this.hints.phone) {
      if (phEl && !phEl.classList.contains('on')) phEl.classList.add('on');
    } else if (phEl && !this.phoneLingering && (!s.free || !s.hasPhone)) {
      phEl.classList.remove('on');
    }
    if (s.free && s.hasPhone && s.raised && this.hints.phone && !this.hints.flip) {
      if (flEl && !flEl.classList.contains('on')) flEl.classList.add('on');
    } else if (flEl && !this.flipLingering && (!s.free || !s.hasPhone || !s.raised)) {
      flEl.classList.remove('on');
    }
    if (s.flatItem && s.raised) this.usedInspect();
    if (s.free && s.flatItem && !s.raised && !this.hints.inspect) {
      if (insEl && !insEl.classList.contains('on')) insEl.classList.add('on');
    } else if (insEl && !this.inspectLingering && (!s.free || !s.flatItem)) {
      insEl.classList.remove('on');
    }
    if (s.free && s.hasAnyItem && !this.hints.tab) {
      if (tabEl && !tabEl.classList.contains('on')) tabEl.classList.add('on');
    } else if (tabEl && !this.tabLingering && (!s.free || !s.hasAnyItem)) {
      tabEl.classList.remove('on');
    }
    if (!cupEl || this.cupLingering) return;
    if (s.free && s.coffee && !s.raised) {
      const full = s.fill > 0.05;
      if (full && !this.hints.sip) {
        cupEl.innerHTML = '<kbd>F</kbd><span>Sip</span>';
        cupEl.classList.add('on');
      } else if (!this.hints.toss) {
        cupEl.innerHTML = '<kbd>Click</kbd><span>Throw</span>';
        cupEl.classList.add('on');
      } else {
        cupEl.classList.remove('on');
      }
    } else {
      cupEl.classList.remove('on');
    }
  },

  setTheme(next) {
    this.theme = next === 'light' ? 'light' : 'dark';
    document.documentElement.dataset.uiTheme = this.theme;
    try { localStorage.setItem('uiTheme', this.theme); } catch {}
    this.paintHome();
    if (this.deskPaper) this.paintDesk(this.deskPaper);
  },

  toggleTheme() {
    this.setTheme(this.theme === 'dark' ? 'light' : 'dark');
    return this.theme;
  },

  mountFilter() {
    if (document.getElementById('bio-ink')) return;
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('width', '0');
    svg.setAttribute('height', '0');
    svg.setAttribute('aria-hidden', 'true');
    svg.style.position = 'absolute';
    svg.innerHTML = '<defs><filter id="bio-ink" x="-25%" y="-25%" width="150%" height="150%"><feTurbulence type="fractalNoise" baseFrequency="0.032 0.042" numOctaves="2" seed="11" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="1.05" xChannelSelector="R" yChannelSelector="G"/></filter></defs>';
    document.body.append(svg);
  },

  inkRoundedRect(g, x, y, w, h, r, lw = 2.2, col = 'rgba(25,20,16,0.58)', seed = 1) {
    const pts = [];
    const pushArc = (cx, cy, a0, a1) => {
      for (let i = 0; i <= 8; i++) {
        const a = a0 + (a1 - a0) * (i / 8);
        pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
      }
    };
    const pushLine = (x1, y1, x2, y2) => {
      const n = Math.max(2, Math.round(Math.hypot(x2 - x1, y2 - y1) / 22));
      for (let i = 1; i < n; i++) {
        const t = i / n;
        pts.push([x1 + (x2 - x1) * t, y1 + (y2 - y1) * t]);
      }
    };
    pushArc(x + w - r, y + r, -Math.PI / 2, 0);
    pushLine(x + w, y + r, x + w, y + h - r);
    pushArc(x + w - r, y + h - r, 0, Math.PI / 2);
    pushLine(x + w - r, y + h, x + r, y + h);
    pushArc(x + r, y + h - r, Math.PI / 2, Math.PI);
    pushLine(x, y + h - r, x, y + r);
    pushArc(x + r, y + r, Math.PI, Math.PI * 1.5);
    pushLine(x + r, y, x + w - r, y);

    g.save();
    g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath();
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const dx = q[0] - p[0], dy = q[1] - p[1], len = Math.hypot(dx, dy) || 1;
      const j = Math.sin(seed * 11.3 + i * 2.7) * 0.45 + Math.cos(seed * 4.1 + i * 1.9) * 0.25;
      const px = p[0] - (dy / len) * j, py = p[1] + (dx / len) * j;
      if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    g.closePath();
    g.stroke();
    g.restore();
  },

  mountPhoneHome() {
    const home = document.getElementById('home');
    if (!home || document.getElementById('home-paint')) return;
    const cv = document.createElement('canvas');
    cv.id = 'home-paint';
    cv.width = 540; cv.height = 1158;
    home.prepend(cv);
    this.paintHome();
  },

  mountScreenRim() {
    const scr = document.getElementById('screen');
    if (!scr || scr.querySelector('.art-screen-rim')) return;
    // Matte watercolor/paper wash over the whole phone screen (under power-off blackout #screen::after)
    if (!scr.querySelector(':scope > .art-wash')) {
      const wash = document.createElement('div');
      wash.className = 'art-wash art-screen-wash';
      scr.append(wash);
    }
    const cv = document.createElement('canvas');
    cv.className = 'art-screen-rim';
    cv.width = 540; cv.height = 1158;
    const g = cv.getContext('2d');
    g.scale(2, 2);
    this.inkRoundedRect(g, 1.5, 1.5, 267, 576, 28.5, 2.2, 'rgba(25,20,16,0.58)', 3);
    scr.append(cv);
  },

  paintHome() {
    const cv = document.getElementById('home-paint');
    if (!cv) return;
    const g = cv.getContext('2d'), W = 270, H = 579;
    g.save();
    g.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0);
    const dark = this.theme === 'dark';
    let s = dark ? 4219 : 7153;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);

    const bg = g.createLinearGradient(0, 0, W * 0.25, H);
    if (dark) {
      bg.addColorStop(0.0, '#1e1c36');
      bg.addColorStop(0.45, '#3d3057');
      bg.addColorStop(0.78, '#6e4756');
      bg.addColorStop(1.0, '#8d6953');
    } else {
      bg.addColorStop(0.0, '#2c2754');
      bg.addColorStop(0.42, '#5c447e');
      bg.addColorStop(0.76, '#a96776');
      bg.addColorStop(1.0, '#cfa078');
    }
    g.fillStyle = bg; g.fillRect(0, 0, W, H);

    const pal = dark
      ? ['#1c1930', '#312648', '#523b5a', '#734d5a', '#96715b']
      : ['#262148', '#3c3163', '#6b4d82', '#8f5f7f', '#b8767d', '#d6a57c'];
    for (let i = 0; i < 58; i++) {
      const y = rnd() * H;
      const idx = Math.max(0, Math.min(pal.length - 1, Math.floor((y / H) * pal.length + (rnd() - 0.5) * 1.2)));
      g.save();
      g.translate(-20 + rnd() * (W + 20), y);
      g.rotate((rnd() - 0.5) * 0.16);
      g.fillStyle = pal[idx];
      g.globalAlpha = dark ? 0.1 + rnd() * 0.1 : 0.08 + rnd() * 0.12;
      g.beginPath(); g.ellipse(0, 0, 26 + rnd() * 52, 7 + rnd() * 14, 0, 0, Math.PI * 2); g.fill();
      g.restore();
    }

    const drawCloud = (cx, cy, w, h, fill) => {
      g.save(); g.fillStyle = fill;
      g.beginPath();
      g.ellipse(cx, cy, w * 0.52, h * 0.42, 0, 0, Math.PI * 2);
      g.ellipse(cx - w * 0.28, cy + 4, w * 0.34, h * 0.32, 0, 0, Math.PI * 2);
      g.ellipse(cx + w * 0.28, cy + 3, w * 0.36, h * 0.34, 0, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = '#1f1915'; g.lineWidth = 1.1; g.globalAlpha = 0.2;
      g.beginPath(); g.moveTo(cx - w * 0.55, cy + h * 0.26); g.quadraticCurveTo(cx, cy + h * 0.46, cx + w * 0.55, cy + h * 0.26); g.stroke();
      g.restore();
    };
    const cf = dark ? 'rgba(182,150,148,0.13)' : 'rgba(232,196,174,0.18)';
    drawCloud(76, 204, 140, 32, cf);
    drawCloud(206, 238, 128, 28, cf);
    drawCloud(126, 396, 192, 40, cf);

    const drawHill = (pts, fill, line) => {
      g.save(); g.fillStyle = fill; g.beginPath(); g.moveTo(0, H);
      for (const [px, py] of pts) g.lineTo(px, py);
      g.lineTo(W, H); g.closePath(); g.fill();
      g.strokeStyle = line; g.lineWidth = 1.6;
      g.beginPath(); pts.forEach(([px, py], i) => i ? g.lineTo(px, py) : g.moveTo(px, py)); g.stroke();
      g.restore();
    };
    drawHill([[0, 512], [44, 500], [88, 516], [136, 496], [186, 510], [234, 494], [270, 506]], dark ? 'rgba(28,22,34,0.44)' : 'rgba(49,38,58,0.34)', 'rgba(27,22,18,0.28)');
    drawHill([[0, 538], [52, 526], [110, 542], [168, 524], [224, 536], [270, 528]], dark ? 'rgba(19,16,24,0.52)' : 'rgba(34,26,38,0.42)', 'rgba(27,22,18,0.36)');

    const vig = g.createRadialGradient(W * 0.5, H * 0.46, W * 0.24, W * 0.5, H * 0.5, H * 0.64);
    vig.addColorStop(0, 'rgba(25,20,14,0)');
    vig.addColorStop(1, dark ? 'rgba(14,11,16,0.42)' : 'rgba(24,18,12,0.32)');
    g.fillStyle = vig; g.fillRect(0, 0, W, H);
    g.restore();
  },

  paintDesk(container) {
    if (!container) return;
    this.deskPaper = container;
    let cv = container.querySelector('#desk-art-wp');
    if (!cv) {
      cv = document.createElement('canvas');
      cv.id = 'desk-art-wp';
      cv.width = 920; cv.height = 546;
      cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';
      const wash = document.createElement('div');
      wash.className = 'art-wash';
      wash.style.zIndex = '0';
      container.replaceChildren(cv, wash);
    }
    const g = cv.getContext('2d'), W = cv.width, H = cv.height;
    const dark = this.theme === 'dark';
    const sky = g.createLinearGradient(0, 0, W * 0.25, H);
    if (dark) {
      sky.addColorStop(0, '#181a26'); sky.addColorStop(0.45, '#25263a'); sky.addColorStop(0.8, '#382f44'); sky.addColorStop(1, '#443740');
    } else {
      sky.addColorStop(0, '#8eaab0'); sky.addColorStop(0.46, '#c2c7b8'); sky.addColorStop(0.8, '#ded4be'); sky.addColorStop(1, '#e6d3b2');
    }
    g.fillStyle = sky; g.fillRect(0, 0, W, H);

    let s = dark ? 1931 : 7421;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const cols = dark ? ['#1f2233', '#2d2c44', '#42354a', '#523e4a'] : ['#9eb5b8', '#c8ccba', '#dfd4bc', '#ebd9bc'];
    for (let i = 0; i < 60; i++) {
      g.save(); g.translate(rnd() * W, rnd() * H * 0.85); g.rotate((rnd() - 0.5) * 0.14);
      g.fillStyle = cols[Math.floor(rnd() * cols.length)]; g.globalAlpha = dark ? 0.12 : 0.16;
      g.beginPath(); g.ellipse(0, 0, 70 + rnd() * 140, 18 + rnd() * 34, 0, 0, Math.PI * 2); g.fill();
      g.restore();
    }
    const hill = (pts, fill, line) => {
      g.fillStyle = fill; g.beginPath(); g.moveTo(0, H);
      pts.forEach(([x, y]) => g.lineTo(x, y)); g.lineTo(W, H); g.closePath(); g.fill();
      g.strokeStyle = line; g.lineWidth = 2.2; g.beginPath();
      pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
    };
    if (dark) {
      hill([[0, 355], [160, 330], [340, 362], [520, 326], [710, 356], [920, 334]], '#262332', '#141118');
      hill([[0, 412], [210, 386], [420, 418], [660, 384], [920, 410]], '#1b1a22', '#110f14');
    } else {
      hill([[0, 355], [160, 330], [340, 362], [520, 326], [710, 356], [920, 334]], '#8ea18e', '#3a4236');
      hill([[0, 412], [210, 386], [420, 418], [660, 384], [920, 410]], '#6d826e', '#262c22');
    }
    const v = g.createRadialGradient(W * 0.5, H * 0.45, W * 0.22, W * 0.5, H * 0.5, W * 0.65);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, dark ? 'rgba(10,9,14,0.42)' : 'rgba(40,34,26,0.18)');
    g.fillStyle = v; g.fillRect(0, 0, W, H);
  },
};

if (document.readyState === 'loading') addEventListener('DOMContentLoaded', () => ArtUI.init());
else ArtUI.init();
