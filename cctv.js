'use strict';
// The security cameras on the Director's screen: four small, grey, slow pictures. What they show is the campus itself, drawn
// again from up in a corner, a tile at a time. By day that is all. After midnight the cameras see more than there is: somebody
// down the corridor, nearer in every picture; people in the lobby; and in the Director's room they themselves, from behind,
// and not alone. Whoever turns round finds nobody. Nothing here can hurt anybody, it only shows.
const Cctv = {
  W: 512, H: 320, SHOT: [208, 130], N: 4, tv: undefined, due: 0, next: 0, t: 0, seen: 0, turn: 0, n: [0, 0, 0, 0], said: new Set(),
  CAMS: [
    {name: 'MAIN GATE', f: 0, x: -.5, v: -46.5, y: 4.3, to: [4.6, -60, 1.2], fov: .82},
    {name: 'LOBBY', f: 0, x: -2.4, v: 10.5, y: 2.75, to: [1.6, 4.2, .7], fov: 1.25},
    {name: 'SECOND FLOOR', f: 2, x: -9.4, v: 10.55, y: 2.72, to: [1.5, 8.7, .5], fov: 1.0},
    {name: 'DIRECTOR', f: 2, x: 7.55, v: 4.95, y: 2.75, to: [12, 1.9, .8], fov: 1.28},
  ],
  /** The screen, if this campus has one. */
  find() { if (this.of !== Own.L) { this.of = Own.L; this.tv = Own.L.base === 'nielit' && Own.L.floors.length > 2 ? Own.L.objects.find(o => o.o?.cctv && o.f === 2) || null : null; } return this.tv; },
  /** What level.js puts on it. */
  screen(s, off = false) {
    const gl = s.gl, dead = off || (typeof Sky !== 'undefined' && Sky.powerOff());
    if (this.gl !== gl) {
      this.gl = gl; const c = this.c = document.createElement('canvas'); c.width = this.W; c.height = this.H; this.g = c.getContext('2d');
      this.page = {tex: gl.createTexture(), ratio: this.W / this.H, ground: [0, 0, 0]};
      this.wasOff = null;
    }
    if (dead) {
      if (this.wasOff !== true) { this.g.fillStyle = '#07090b'; this.g.fillRect(0, 0, this.W, this.H); this.send(); this.wasOff = true; }
      return this.page;
    }
    if (this.wasOff !== false) { for (let i = 0; i < 4; i++) this.tile(i, null); this.send(); this.wasOff = false; }
    return this.page;
  },
  send() { const gl = this.gl; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.page.tex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, this.c); gl.generateMipmap(gl.TEXTURE_2D); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); },
  get grain() { if (this.grain_) return this.grain_; const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 384; c.height = 256; const d = g.createImageData(384, 256); for (let i = 0; i < d.data.length; i += 4) { const q = random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = q; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); return this.grain_ = c; },
  stamp() { const d = Sky.date(), two = n => String(n).padStart(2, '0'), s = Haunt.on ? 59 - floor(this.t) % 60 : floor(this.t) % 60; return `${two(d.getDate())}-${two(d.getMonth() + 1)}-${d.getFullYear()}  ${two(d.getHours())}:${two(d.getMinutes())}:${two(s)}`; }, // at night its seconds run backwards
  /** One of the four, out of the picture that has just been drawn, or with nothing but noise. */
  tile(i, shot, lost) {
    const g = this.g, w = this.W / 2, h = this.H / 2, x = i % 2 * w, y = (i >> 1) * h, calm = Haunt.calm, jump = () => calm ? 0 : random(); g.save(); g.beginPath(); g.rect(x + 1, y + 1, w - 2, h - 2); g.clip(); g.fillStyle = '#0b0f10'; g.fillRect(x, y, w, h);
    if (shot) {
      const [a, b] = this.SHOT; g.imageSmoothingEnabled = true; g.drawImage(shot, 0, shot.height - b, a, b, x, y, w, h); if (Haunt.on && !calm && random() < .22) { const q = floor(random() * b * .8), k = 6 + random() * 16; g.drawImage(shot, 0, shot.height - b + q, a, k, x + (random() - .5) * 26, y + q * h / b, w, k * h / b); } // a strip slips
      g.globalCompositeOperation = 'saturation'; g.globalAlpha = Haunt.on ? 1 : .72; g.fillStyle = '#808080'; g.fillRect(x, y, w, h); g.globalAlpha = 1; g.globalCompositeOperation = 'multiply'; g.fillStyle = Haunt.on ? '#b9d6c4' : '#dbe6e4'; g.fillRect(x, y, w, h);
      if (Haunt.on) { g.globalCompositeOperation = 'color-dodge'; g.fillStyle = i ? '#4a4a4a' : '#8c8c8c'; /* the gate has hardly a lamp */ g.fillRect(x, y, w, h); g.globalCompositeOperation = 'multiply'; const r = g.createRadialGradient(x + w / 2, y + h / 2, h * .25, x + w / 2, y + h / 2, w * .62); r.addColorStop(0, '#fff'); r.addColorStop(1, '#3c4a44'); g.fillStyle = r; g.fillRect(x, y, w, h); }
    }
    g.globalCompositeOperation = shot ? 'overlay' : 'source-over'; g.globalAlpha = shot ? Haunt.on ? .42 : .20 : lost ? .55 : 0; g.drawImage(this.grain, jump() * 100, jump() * 80, 256, 160, x, y, w, h); g.globalCompositeOperation = 'source-over'; g.globalAlpha = .16; g.fillStyle = '#000'; for (let q = 0; q < h; q += 3) g.fillRect(x, y + q, w, 1); g.globalAlpha = 1;
    g.fillStyle = '#e8f0ea'; g.font = '600 11px Consolas, "Courier New", monospace'; g.textBaseline = 'top'; g.textAlign = 'left'; g.shadowColor = '#000'; g.shadowBlur = 3; g.fillText(`CAM ${i + 1}  ${this.CAMS[i].name}`, x + 8, y + 7); g.textAlign = 'right'; g.textBaseline = 'bottom'; g.fillText(this.stamp(), x + w - 8, y + h - 6); if (lost) { g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 17px Consolas, "Courier New", monospace'; g.fillText('NO SIGNAL', x + w / 2, y + h / 2); } g.restore();
  },
  shoot(i, people) {
    const s = Own.scene, gl = s.gl, [w, h] = this.SHOT, q = this.CAMS[i], lift = Own.ys[q.f], [a, b, c] = q.to, keep = [Haunt.give, s.ink]; if (gl.canvas.width < w || gl.canvas.height < h) return false;
    const cam = Renderer.camera(q.x, q.y, q.v, atan2(a - q.x, b - q.v), atan2(q.y - c, hypot(a - q.x, b - q.v)), q.fov, w / h, 0, 0, .1, 200); cam.look = s.sunAt.slice(); // the shadows stay as they are, for a picture this small
    Haunt.give = (gl, u) => { for (const k of ['dread', 'fire', 'blue', 'red', 'her', 'guide']) if (u[k]) gl.uniform4f(u[k], 0, k === 'dread' ? 1 : 0, 0, 0); }; s.ink = null;
    try { s.draw(cam, w, h, {people: r => { const rise = r.rise; people(r, lift); r.rise = rise; }, hide: Haunt.on ? Haunt.person : null, codes: false, mist: .004, lift}); } finally { [Haunt.give, s.ink] = keep; } this.tile(i, gl.canvas); return true;
  },

  // ---- After midnight: who is in them. [n]: how many pictures of this camera there have been since it began ----
  ghost(r, y, x, v, h, tall = 1, kind = 4) { r.rise = y; Her.ghost(r, {kind, x, v, h, size: 1, tall}, 1); },
  gate(r, y, n) { if (n > 4) { const k = [[5.2, -60.8], [5.2, -60.8], [4.4, -57.6], [2.6, -53.6]][min(3, (n - 5) / 3 | 0)]; this.ghost(r, y, ...k, atan2(-.5 - k[0], -46.5 - k[1]), 1.12); } },
  lobby(r, y, n) { if (n < 3) return; const round = n > 8, all = Photos.all(), at = [[-.4, 6.9], [.9, 7.2], [2.0, 7.9], [-1.2, 7.8], [.3, 8.3], [3.2, 7.0], [-1.9, 6.4], [1.5, 5.6], [-.6, 5.3]]; r.rise = 0; at.slice(0, n < 5 ? 3 : 9).forEach(([x, v], i) => { const to = atan2(-2.4 - x, 10.5 - v); Photos.figure(r, x, y + upAt(Own.L, 0, x, v), v, all[i * 2 + 1], {h: round ? to : to + PI, dark: round}); }); }, // first with their backs to it
  floor(r, y, n) { const k = [null, null, [6.2, 9.2], [6.2, 9.2], [2.4, 9.3], [-1.6, 9.2], [-4.2, 9.4], [-6.2, 9.7], [-7.9, 10.1]][n]; if (k) this.ghost(r, y, ...k, atan2(-9.4 - k[0], 10.55 - k[1]), n > 6 ? 1.1 : 1); },
  room(r, y, n) {
    const w = Haunt.w, s = sin(w.h), c = cos(w.h); r.rise = 0; if (w.f !== 2 || w.x < 7 || w.v > 5.6) return; Photos.figure(r, w.x, y, w.v, {hair: 'yours', skin: '#b87a4c', c: Photos.YOU, wear: 'shirt', legs: '#34405a'}, {h: w.h});
    if (n > 5 && this.with) { const far = n < 9; const x = far ? 8.25 : w.x - s * .52 + c * .16, v = far ? 4.75 : w.v - c * .52 - s * .16; Photos.figure(r, x, y, v, Photos.LEAD, {h: atan2(w.x - x, w.v - v), ...(far ? {} : {hand: [w.x - c * -.15, y + 1.40, w.v + s * -.15, 1]})}); }
  },
  /** They look at it. */
  watched(w) { const o = this.find(); if (!o || w.f !== 2 || hypot(o.x - w.x, o.v - w.v) > 8) return false; const r = o.r * RAD; return (w.x - o.x) * sin(r) + (w.v - o.v) * cos(r) > .2 && abs(ang(atan2(o.x - w.x, o.v - w.v) - w.h)) < 1.15; },
  clear() { this.n = [0, 0, 0, 0]; this.seen = 0; this.lost = 0; },
  tick(dt, w, crowd) {
    if (typeof Sky !== 'undefined' && Sky.powerOff()) return;
    this.t += dt; if (!this.page || Haunt.frozen || !this.watched(w)) { this.away = (this.away || 0) + dt; if (this.away > 1.2) { this.with = false; if (this.n[3] > 5) this.n[3] = 0; } return; } // looking round: nobody's there, and then not on the screen either
    if (this.away > 25) this.clear(); this.away = 0; const night = Haunt.on && Her.ready; if (night !== this.night_) { this.night_ = night; this.clear(); } this.seen += dt; if ((this.due -= dt) > 0) return; this.due = (night ? .30 : .24) * (LIGHT ? 2 : 1) * (Haunt.calm ? 2 : 1);
    const i = this.next; this.next = (i + 1) % 4; if (!night) { this.shoot(i, (r, y) => { r.rise = y; crowd(r); }); this.send(); return; }
    // One camera after the other begins to see them; the one in this room is the last
    const from = [9, 5, 1.5, 13][i], n = this.seen < from ? 0 : ++this.n[i]; if (i === 3 && n > 5) this.with = true; if (i === 2 && n > 8 && n < 14) { this.tile(i, null, true); this.send(); return; } if (i === 2 && n >= 14) this.n[2] = -12;
    this.shoot(i, (r, y) => { const g = Haunt.her; if (g) { r.rise = g.y ?? 0; Her.draw(r); } [this.gate, this.lobby, this.floor, this.room][i].call(this, r, y, max(0, n)); }); this.send();
    const say = (k, ...t) => { if (!this.said.has(k) && Haunt.on && !Haunt.her && !Trap.hide) { this.said.add(k); Trap.say(...t); } }; if (i === 1 && n === 6) say('lobby', 'There was nobody in the lobby.'); if (i === 3 && n === 3) say('me', 'That’s me.', .8, '…Who’s filming?'); if (i === 3 && n === 9) say('back', 'Somebody’s behind me.');
  },
};
