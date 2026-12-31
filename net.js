'use strict';
// The network of the in-game computer: on or off (Wi-Fi menu, desktop.js). Off, the browser (web.js) shows Dino, and the Terminal (shell.js)
// reaches nobody. The phone has a network of its own.
const Net = {
  online: true,
  /** The sign in the taskbar and every open browser follow at once. */
  set(on) { if (this.online === on) return; this.online = on; this.sign(); for (const w of Desk.wins.values()) for (const b of [w.browser, w.xt, w.xo]) if (b && !/^host\/(localhost|127\.)/.test(b.at)) b.show(b.at); },
  sign() { Desk.netSign?.replaceChildren(icon(this.online ? 'wifi' : 'nowifi', 17)); },
  /** What stands instead of a page, or nothing. */
  page(b, at) { return this.online || b.on.phone || /^host\/(localhost|127\.)/.test(at) ? null : [h_('div', {class: 'nonet'}, h_('h1', {}, icon('nowifi', 26), 'No internet'), (b.dino = new Dino(b)).c)]; },
};
Object.assign(LUCIDE, {nowifi: '<path d="M12 20h.01M8.5 16.43a5 5 0 0 1 7 0M5 12.86a10 10 0 0 1 5.17-2.69M19 12.86a10 10 0 0 0-2.01-1.52M2 8.82a15 15 0 0 1 4.18-2.64M22 8.82a15 15 0 0 0-11.29-3.76M2 2l20 20"/>'});

/** The runner on the page without internet, in ink and paint. All lengths are in a picture of 640 x 200, the ground at [G]. */
class Dino {
  static W = 640; static H = 200; static G = 166; static KEY = 'sim_dino'; static on = null;
  static get best() { try { return +localStorage.getItem(this.KEY) || 0; } catch { return 0; } }
  static set best(n) { try { localStorage.setItem(this.KEY, n); } catch {} }
  constructor(b) {
    this.b = b; Dino.on = this; this.best = Dino.best; this.t = 0; this.reset(); const c = this.c = h_('canvas', {class: 'dino', 'aria-label': 'Dino'}); c.width = Dino.W * 2; c.height = Dino.H * 2;
    c.onpointerdown = e => { e.preventDefault(); this.y0 = e.clientY; this.jump(); }; c.onpointermove = e => { if (this.y0 !== undefined && e.clientY - this.y0 > 24) this.low = true; }; c.onpointerup = c.onpointercancel = () => { this.y0 = undefined; this.low = false; }; c.style.touchAction = 'none'; this.draw();
  }
  reset() { this.state = 'wait'; this.y = this.vy = this.run = this.dead = 0; this.v = 270; this.low = false; this.things = []; this.gap = 420; }
  get score() { return floor(this.run / 27); }
  jump() { if (this.state === 'hit') { if (this.dead < .45) return; this.reset(); } this.state = 'run'; if (this.y === 0) { this.vy = 690; this.y = .01; } }
  /** Whether it is the page before their eyes. */
  get seen() { return Desk.on && !Desk.starts && this.c.isConnected && Desk.top?.el.contains(this.c); }
  tick(dt) {
    if (!this.c.isConnected) { if (this.state !== 'wait') { this.reset(); this.draw(); } return; } if (!this.seen) return; dt = min(dt, .05); this.t += dt;
    if (this.state === 'hit') this.dead += dt; if (this.state === 'run') {
      this.v = min(760, this.v + dt * 6); this.run += this.v * dt; if (this.y > 0) { this.vy -= (this.low ? 5200 : 2200) * dt; this.y = max(0, this.y + this.vy * dt); if (!this.y) this.vy = 0; }
      for (const o of this.things) o.x -= (this.v + (o.k === 'crow' ? 45 : 0)) * dt; if (this.things[0]?.x < -60) this.things.shift(); if ((this.gap -= this.v * dt) <= 0) this.more();
      const l = this.low && !this.y, me = [74, l ? 108 : 100, this.y + 4, this.y + (l ? 27 : 50)]; for (const o of this.things) if (o.x + o.w / 2 - 4 > me[0] && o.x - o.w / 2 + 4 < me[1] && o.y + o.h - 4 > me[2] && o.y + 3 < me[3]) { this.state = 'hit'; this.dead = 0; if (this.score > this.best) Dino.best = this.best = this.score; break; }
    }
    this.draw();
  }
  /** Something comes from the right. */
  more() { const n = this.score, k = n > 90 && random() < .24 ? 'crow' : ['pot', 'pot', 'chair', 'board', n > 60 ? 'pots' : 'pot'][floor(random() * 5)], [w, h] = {pot: [26, 40], pots: [54, 40], chair: [30, 42], board: [28, 34], crow: [34, 20]}[k]; this.things.push({k, w, h, x: Dino.W + (k === 'crow' ? 170 : 60), y: k === 'crow' ? random() < .6 ? 34 : 6 : 0}); this.gap = w + this.v * (.85 + random() * 1.05) + (k === 'crow' ? 110 : 30); }

  // ---- The picture ----
  draw() {
    const g = this.c.getContext('2d'), {W, H, G} = Dino, calm = Haunt.calm, ink = '#20252b', boil = calm ? 0 : floor(this.t * 7); let seed = 0; const wob = () => { const s = sin(++seed * 91.7 + boil * 37.1) * 4375.5; return (s - floor(s) - .5) * .9; };
    /** A shape through these points, painted and inked. */
    const shape = (l, fill, line = 2.2, open) => { g.beginPath(); l.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x + wob(), y + wob())); if (!open) g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.lineWidth = line; g.stroke(); } }, at = (x, y, f) => { g.save(); g.translate(x, y); f(); g.restore(); }, dot = (x, y, r, fill, line) => { g.beginPath(); g.arc(x, y, r, 0, 7); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.lineWidth = line; g.stroke(); } };
    g.setTransform(2, 0, 0, 2, 0, 0); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = ink; g.fillStyle = '#f3ead6'; g.fillRect(0, 0, W, H); g.fillStyle = '#bcd9df'; g.fillRect(0, 0, W, G); g.fillStyle = '#d3e4df'; g.fillRect(0, 92, W, G - 92);
    // far away: clouds, the building, trees
    for (let i = 0; i < 4; i++) { const x = ((i * 210 + 60 - this.run * .06) % 840 + 840) % 840 - 90, y = 50 + i * 37 % 30; g.fillStyle = '#f6f1e4'; for (const [a, b, r] of [[0, 0, 11], [14, -6, 14], [31, -1, 11]]) { g.beginPath(); g.arc(x + a, y + b, r, 0, 7); g.fill(); } g.fillRect(x - 2, y, 36, 11); }
    { const x = ((520 - this.run * .16) % 1200 + 1200) % 1200 - 260; g.globalAlpha = .75; shape([[x, G], [x, 84], [x + 170, 84], [x + 170, G]], '#e4cfa8', 1.4); shape([[x - 6, 84], [x - 6, 76], [x + 176, 76], [x + 176, 84]], '#c65a38', 1.4); for (let r = 0; r < 3; r++) for (let q = 0; q < 6; q++) shape([[x + 12 + q * 26, 94 + r * 22], [x + 26 + q * 26, 94 + r * 22], [x + 26 + q * 26, 106 + r * 22], [x + 12 + q * 26, 106 + r * 22]], '#5b8794', 1); g.globalAlpha = 1; }
    for (let i = 0; i < 6; i++) { const x = ((i * 151 + i * i * 17 - this.run * .3) % 900 + 900) % 900 - 60, h = 34 + i * 23 % 24; shape([[x - 9, G], [x - 12, G - h * .5], [x, G - h], [x + 12, G - h * .5], [x + 9, G]], i % 2 ? '#5d8a4e' : '#6f9a57', 1.5); }
    if (this.score >= 303 && this.score < 333 && this.state === 'run') { const x = 640 - (this.score - 303) * 11; shape([[x - 4, G], [x - 5, G - 26], [x, G - 32], [x + 5, G - 26], [x + 4, G]], '#33393f', 0); dot(x, G - 37, 5, '#33393f'); }
    // the ground
    g.fillStyle = '#cbb48c'; g.fillRect(0, G, W, H - G); shape([[-5, G], [W * .3, G], [W * .7, G], [W + 5, G]], '', 2.6, true); for (let i = 0; i < 14; i++) { const x = ((i * 53 + i * i * 7 - this.run) % 700 + 700) % 700 - 30; shape([[x, G + 9 + i * 7 % 18], [x + 8 + i * 5 % 14, G + 9 + i * 7 % 18]], '', 1.4, true); }
    const pot = x => at(x, G, () => { for (const [a, h] of [[-9, 27], [-3, 40], [4, 36], [10, 25]]) shape([[a * .4 - 3, -13], [a, -h], [a * .4 + 3, -13]], a % 2 ? '#4f8a4a' : '#6ba052', 1.6); shape([[-11, -15], [11, -15], [8, 0], [-8, 0]], '#c0623c'); });
    for (const o of this.things) if (o.k === 'pot') pot(o.x); else if (o.k === 'pots') { pot(o.x - 14); pot(o.x + 14); } else if (o.k === 'chair') at(o.x, G, () => { shape([[-11, -20], [-13, 0]], '', 3, true); shape([[10, -20], [13, 0]], '', 3, true); shape([[8, -20], [14, -42], [9, -43], [2, -21]], '#a8322f'); shape([[-14, -24], [10, -24], [11, -18], [-13, -18]], '#c43f38'); }); else if (o.k === 'board') at(o.x, G, () => { shape([[-14, 0], [-6, -34], [6, -34], [14, 0]], '#efc23c'); shape([[-3, -26], [3, -26], [1, -12], [-1, -12]], ink, 1); dot(0, -7, 1.8, ink); });
    else at(o.x, G - o.y - 10, () => { const up = sin(this.t * 16) > 0 ? -1 : 1; shape([[-17, 0], [-8, -5], [4, -6], [16, -3], [10, 4], [-4, 6]], '#33393f'); shape([[-17, 0], [-23, 2], [-15, 4]], '#d9912e', 1.4); shape([[-3, -3], [9, -3], [8, up * 15]], '#4a525a', 1.8); dot(-10, -1, 1.5, '#fff'); });
    this.me(g, shape, dot, at);
    // points
    g.font = '600 15px "JetBrains Mono", ui-monospace, monospace'; g.textAlign = 'right'; const p = n => String(n).padStart(5, '0'); g.fillStyle = ink; g.fillText(p(this.score), W - 14, 24); if (this.best) { g.globalAlpha = .55; g.fillText('HI ' + p(this.best), W - 72, 24); g.globalAlpha = 1; }
  }
  /** Dino, in the green hoodie. */
  me(g, shape, dot, at) {
    const run = this.state === 'run' && !this.y, s = run ? sin(this.run * .085) : 0, l = this.low && !this.y && this.state === 'run', skin = '#8fae5c', green = '#2f7d57', hit = this.state === 'hit', dy = l ? 14 : 0;
    at(86, Dino.G - this.y, () => {
      for (const [x, k] of [[-6, s], [4, -s]]) shape([[x - 4, -16], [x + 4, -16], [x + 3 + k * 6, -3 - max(0, k) * 6], [x + 9 + k * 6, -max(0, k) * 6], [x - 3 + k * 6, -max(0, k) * 6]], skin);
      shape([[-12, -30 + dy * .7], [-30, -27 + dy * .4], [-38, -34 + dy * .5], [-26, -19 + dy * .2], [-10, -14]], skin);
      shape(l ? [[-14, -24], [2, -27], [16, -25], [17, -13], [8, -10], [-11, -10]] : [[-13, -31], [-3, -40], [9, -42], [12, -26], [9, -13], [-10, -12]], green);
      at(l ? 15 : 4, l ? 15 : 0, () => { shape([[-4, -40], [-5, -53], [2, -58], [19, -58], [24, -53], [24, -45], [8, -42], [6, -38]], skin); shape([[-7, -38], [-8, -54], [0, -60], [6, -59], [1, -52], [2, -40]], green); if (hit) { shape([[9, -55], [14, -50]], '', 1.8, true); shape([[14, -55], [9, -50]], '', 1.8, true); } else { dot(12, -52, 2.6, '#fff', 1.2); dot(12.8, -52, 1.1, '#20252b'); } shape(hit ? [[24, -45], [13, -40], [9, -43]] : [[23, -47], [13, -46]], hit ? '#b5483d' : '', 1.6, !hit); });
      if (!l) shape([[8, -30], [16, -27], [16, -23], [8, -25]], green, 1.8);
    });
  }
}
// Keys and time, while the page is before their eyes
{ const keys = [' ', 'ArrowUp', 'ArrowDown'], key = Desk.key; Desk.key = function (e) { const d = Dino.on; if (d?.seen && !this.menu && keys.includes(e.key) && !/INPUT|TEXTAREA/.test(e.target.tagName)) { e.preventDefault(); if (e.key === 'ArrowDown') d.low = true; else if (!e.repeat || d.state === 'run') d.jump(); return; } key.call(this, e); };
  addEventListener('keyup', e => { if (e.key === 'ArrowDown' && Dino.on) Dino.on.low = false; }); addEventListener('blur', () => { if (Dino.on) Dino.on.low = false; }); const f = Desk.frame; Desk.frame = function (dt) { f.call(this, dt); if (Dino.on) if (Net.online) Dino.on = null; else Dino.on.tick(dt); }; }
