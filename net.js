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

/** The runner on the page without internet, as everybody knows it. All lengths are in a picture of 640 x 200, the ground at [G]. */
class Dino {
  static W = 640; static H = 200; static G = 170; static KEY = 'sim_dino'; static on = null;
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
      for (const o of this.things) o.x -= (this.v + (o.k === 'bird' ? 45 : 0)) * dt; if (this.things[0]?.x < -60) this.things.shift(); if ((this.gap -= this.v * dt) <= 0) this.more();
      const l = this.low && !this.y, me = [74, l ? 108 : 100, this.y + 4, this.y + (l ? 27 : 50)]; for (const o of this.things) if (o.x + o.w / 2 - 4 > me[0] && o.x - o.w / 2 + 4 < me[1] && o.y + o.h - 4 > me[2] && o.y + 3 < me[3]) { this.state = 'hit'; this.dead = 0; if (this.score > this.best) Dino.best = this.best = this.score; break; }
    }
    this.draw();
  }
  /** Something comes from the right: cactuses, or a bird, which can always be jumped over as well. */
  more() { const s = this.score, bird = s > 90 && random() < .24, big = random() < .4, n = bird ? 1 : 1 + floor(random() * (s > 60 ? big ? 2 : 3 : 1.4)), w = bird ? 34 : (big ? 24 : 18) + (n - 1) * 18, h = bird ? 20 : big ? 44 : 32; this.things.push({k: bird ? 'bird' : big ? 'big' : 'small', n, w, h, x: Dino.W + (bird ? 170 : 60), y: bird ? random() < .6 ? 34 : 6 : 0}); this.gap = w + this.v * (.85 + random() * 1.05) + (bird ? 110 : 30); }

  // ---- The picture: one colour, in squares of two ----
  static ART = {
    body: ['............########..', '...........##########.', '...........##.#######.', '...........##########.', '...........##########.', '...........##########.', '...........#####......', '...........########...', '#.........#####.......', '#........######.......', '##.....########.......', '###...###########.....', '################.#....', '################......', '################......', '.###############......', '..#############.......', '...###########........', '....#########.........'],
    stand: ['......###..##.........', '......##....#.........', '......#.....#.........', '......##....##........'], left: ['......###..###........', '......##....##........', '......#...............', '......##..............'], right: ['......###...##........', '.......##...#.........', '............#.........', '............##........'],
    low: ['#...................########.', '##....###########..##########', '###.################.########', '.############################', '.############################', '..###########################', '...#################.........', '....###############.#######..', '.....#############...........'], lowleft: ['......###....##..............', '......##......##.............', '......#......................', '......##.....................'], lowright: ['......##.....###.............', '.......##.....#..............', '..............#..............', '..............##.............'],
    up: ['.......#..........', '.......##.........', '...#...###........', '..##...####.......', '.####..#####......', '#############.....', '....############..', '.....###########.#', '......########....', '..................', '..................'], down: ['..................', '..................', '...#..............', '..##..............', '.####.............', '#############.....', '....############..', '.....###########.#', '......########....', '.......####.......', '.......##.........'],
    small: ['....##....', '....##....', '....##..#.', '.#..##..#.', '.#..##..#.', '.#..##..#.', '.#..##.##.', '.#..####..', '.##.##....', '..####....', ...Array(7).fill('....##....')], big: ['.....###.....', '.....###.....', '.....###..#..', '.....###..##.', '.#...###..##.', '##...###..##.', '##...###..##.', '##...###..##.', '##...###..##.', '##...###.###.', '##...######..', '###..#####...', '.#######.....', '..######.....', ...Array(9).fill('.....###.....')],
    cloud: ['.........#####........', '......###.....##......', '...###..........##....', '..#...............###.', '.#...................#', '.####..####..#########'], man: ['..##..', '..##..', '......', '.####.', '.####.', '.####.', '.####.', '..##..', '..##..', '..##..', '..##..', '..##..'],
  };
  draw() {
    const g = this.c.getContext('2d'), {W, H, G, ART} = Dino, on = this.state === 'run', put = (a, x, y) => { x = Math.round(x / 2) * 2; y = Math.round(y / 2) * 2; a.forEach((l, r) => { for (const m of l.matchAll(/#+/g)) g.fillRect(x + m.index * 2, y + r * 2, m[0].length * 2, 2); }); }, feet = (a, x, y = 0) => put(a, x - a[0].length, G + 2 - y - a.length * 2);
    g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, W, H); g.fillStyle = getComputedStyle(this.c).color; g.globalAlpha = .35; for (let i = 0; i < 3; i++) put(ART.cloud, ((i * 270 + 90 - this.run * .1) % 780 + 780) % 780 - 60, 40 + i * 37 % 45);
    if (on && this.score >= 303 && this.score < 333) feet(ART.man, 640 - (this.score - 303) * 11); g.globalAlpha = .85;
    // the ground: a line with a bump here and there, and some sand
    { const s = Math.round(this.run / 2) * 2, bump = 330 - (s % 700); g.fillRect(0, G, W, 2); for (const x of [bump, bump + 700]) { g.clearRect(x, G, 22, 2); g.fillRect(x, G - 2, 4, 2); g.fillRect(x + 4, G - 4, 14, 2); g.fillRect(x + 18, G - 2, 4, 2); } for (let i = 0; i < 26; i++) g.fillRect(((i * 53 + i * i * 14 - s) % 700 + 700) % 700 - 30, G + 6 + i * 14 % 18, i % 3 ? 4 : 10, 2); }
    for (const o of this.things) if (o.k === 'bird') feet(ART[sin(this.t * 14) > 0 ? 'up' : 'down'], o.x, o.y); else for (let i = 0; i < o.n; i++) feet(ART[o.k], o.x + (i - (o.n - 1) / 2) * 18);
    const step = this.state === 'wait' || this.state === 'hit' || this.y ? '' : floor(this.run / 24) % 2 ? 'left' : 'right', low = step && this.low; feet(low ? [...ART.low, ...ART['low' + step]] : [...ART.body, ...ART[step || 'stand']], low ? 90 : 84, this.y);
    g.font = '700 15px "JetBrains Mono", ui-monospace, monospace'; g.textAlign = 'right'; const p = n => String(n).padStart(5, '0'); g.fillText(p(this.score), W - 6, 18); if (this.best) { g.globalAlpha = .5; g.fillText('HI ' + p(this.best), W - 64, 18); g.globalAlpha = .85; } if (this.state === 'hit') { g.textAlign = 'center'; g.fillText('G A M E   O V E R', W / 2, 74); }
  }
}
// Keys and time, while the page is before their eyes
{ const keys = [' ', 'ArrowUp', 'ArrowDown'], key = Desk.key; Desk.key = function (e) { const d = Dino.on; if (d?.seen && !this.menu && keys.includes(e.key) && !/INPUT|TEXTAREA/.test(e.target.tagName)) { e.preventDefault(); if (e.key === 'ArrowDown') d.low = true; else if (!e.repeat || d.state === 'run') d.jump(); return; } key.call(this, e); };
  addEventListener('keyup', e => { if (e.key === 'ArrowDown' && Dino.on) Dino.on.low = false; }); addEventListener('blur', () => { if (Dino.on) Dino.on.low = false; }); const f = Desk.frame; Desk.frame = function (dt) { f.call(this, dt); if (Dino.on) if (Net.online) Dino.on = null; else Dino.on.tick(dt); }; }
