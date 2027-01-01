'use strict';
// The hostel ID card and the visitor's pass, drawn like everything else here: uneven ink lines, flat paint, slanting strokes for
// the shade. One drawing for all places: up close in the hand (Bag.build3d, Visit.card) and lying on the ground (Card.lie).
const Card = {
  W: 720, H: 1072, INK: '#181310', pics: new Map(), tex: new Map(),
  HEAD: '"Bricolage Grotesque", Hind, "Segoe UI", sans-serif', HAND: 'Kalam, "Segoe Print", "Bradley Hand", cursive', PRINT: 'Hind, "Segoe UI", sans-serif',
  luck(n) { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); },
  /** A line by hand: it trembles a little, and is thicker in some places than in others. */
  pen(g, pts, w = 6, col = this.INK, seed = 1) {
    g.save(); g.strokeStyle = col; g.lineCap = g.lineJoin = 'round'; let n = seed * 13.7, along = 0; const wave = t => Math.sin(t * .021 + n) * .6 + Math.sin(t * .057 + n * 2.3) * .4; let last = null;
    for (let i = 1; i < pts.length; i++) {
      const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], d = Math.hypot(x1 - x0, y1 - y0), k = Math.max(1, Math.round(d / 9)), nx = -(y1 - y0) / (d || 1), ny = (x1 - x0) / (d || 1);
      for (let j = last ? 1 : 0; j <= k; j++) { const t = j / k, off = wave(along + d * t) * w * .28, p = [x0 + (x1 - x0) * t + nx * off, y0 + (y1 - y0) * t + ny * off]; if (last) { g.lineWidth = w * (1 + .30 * wave((along + d * t) * 1.7 + 40)); g.beginPath(); g.moveTo(...last); g.lineTo(...p); g.stroke(); } last = p; }
      along += d;
    }
    g.restore();
  },
  round(x, y, w, h, r) { const p = [], c = [[x + w - r, y + r, -90], [x + w - r, y + h - r, 0], [x + r, y + h - r, 90], [x + r, y + r, 180]]; for (const [a, b, s] of c) for (let i = 0; i <= 5; i++) { const q = (s + i * 18) * Math.PI / 180; p.push([a + Math.cos(q) * r, b + Math.sin(q) * r]); } p.push(p[0]); return p; },
  fill(g, pts, col) { g.fillStyle = col; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.fill(); },
  /** Shade: slanting strokes of the brush, all in the same direction, as on the walls of the game. */
  shade(g, x, y, w, h, col, a = .10, gap = 26, seed = 1) {
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.strokeStyle = col; g.lineCap = 'round';
    for (let i = 0, n = Math.ceil((w + h) / gap); i < n; i++) { const l = this.luck(seed * 31 + i), at = i * gap + l * gap; g.globalAlpha = a * (.35 + l); g.lineWidth = gap * (.35 + .55 * this.luck(i + seed)); g.beginPath(); g.moveTo(x + at, y - 10); g.lineTo(x + at - h * (.75 + .25 * l), y + h * (.75 + .25 * l)); g.stroke(); }
    g.restore();
  },
  type(g, s, x, y, size, col = this.INK, font = this.PRINT, weight = 700, align = 'left', gap = 0) { g.fillStyle = col; g.font = `${weight} ${size}px ${font}`; g.textAlign = align; g.letterSpacing = gap + 'px'; g.fillText(s, x, y); g.letterSpacing = '0px'; },
  paper(g, tone, seed) {
    const {W, H} = this; this.fill(g, this.round(9, 9, W - 18, H - 18, 42), tone); g.save(); g.beginPath(); this.round(9, 9, W - 18, H - 18, 42).forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.clip();
    this.shade(g, 0, 0, W, H, '#8d6a3c', .07, 46, seed); for (let i = 0; i < 420; i++) { g.fillStyle = i % 3 ? 'rgba(90,60,25,.10)' : 'rgba(255,250,235,.35)'; const s = 1.5 + 3 * this.luck(i + seed); g.fillRect(this.luck(i * 1.3 + seed) * W, this.luck(i * 2.1 + seed + 4) * H, s, s); }
    const e = g.createLinearGradient(0, H * .7, 0, H); e.addColorStop(0, 'rgba(110,72,30,0)'); e.addColorStop(1, 'rgba(110,72,30,.20)'); g.fillStyle = e; g.fillRect(0, 0, W, H); // more touched below, where one holds it
  },
  /** The slot for the band, the ink round the card, and corners that have been bent. */
  rim(g, seed) {
    const {W, H, INK} = this; g.restore(); const slot = this.round(W / 2 - 74, 30, 148, 30, 15); this.fill(g, slot, '#2a2420'); this.pen(g, slot, 5, INK, seed + 3); this.pen(g, this.round(9, 9, W - 18, H - 18, 42), 13, INK, seed);
    this.pen(g, [[W - 92, H - 20], [W - 58, H - 48], [W - 22, H - 86]], 3.5, 'rgba(24,19,16,.45)', seed + 5); this.pen(g, [[22, 128], [44, 96]], 3, 'rgba(24,19,16,.35)', seed + 6);
  },
  stamp(g, x, y, r, tilt, col, word) {
    g.save(); g.translate(x, y); g.rotate(tilt); g.globalAlpha = .74; const ring = (q, w, n) => { const p = []; for (let i = 0; i <= 40; i++) p.push([Math.cos(i / 40 * 2 * PI) * q, Math.sin(i / 40 * 2 * PI) * q]); this.pen(g, p, w, col, n); }; ring(r, 7, 2); ring(r * .70, 3.5, 5);
    const s = word === 'GATE' ? 'XIELIT · MAIN GATE · AGARTALA · ' : 'XIELIT HOSTEL · AGARTALA · '; g.fillStyle = col; g.font = `700 ${r * .23}px ${this.PRINT}`; g.textAlign = 'center'; for (let i = 0; i < s.length; i++) { g.save(); g.rotate(i / s.length * 2 * PI); g.fillText(s[i], 0, -r * .77); g.restore(); }
    this.type(g, word, 0, r * .13, r * .36, col, this.HEAD, 700, 'center'); g.restore();
  },
  front(g) {
    const {W, H, INK, HEAD, HAND, PRINT} = this; this.paper(g, '#f1e4c6', 2);
    this.fill(g, [[0, 92], [W, 86], [W, 316], [0, 322]], '#a4382b'); this.shade(g, 0, 88, W, 232, '#4a120d', .24, 32, 5); this.pen(g, [[0, 92], [W, 86]], 7, INK, 3); this.pen(g, [[0, 322], [W, 316]], 7, INK, 4);
    for (const [d, c] of [[6, INK], [0, '#fbeecb']]) { this.type(g, 'XIELIT', W / 2 + d, 206 + d, 108, c, HEAD, 700, 'center', 8); this.type(g, 'BOYS’ HOSTEL', W / 2 + d * .6, 258 + d * .6, 40, c, HEAD, 700, 'center', 3); } this.type(g, 'Identity card', W / 2, 298, 31, '#f3cfa0', PRINT, 600, 'center', 1);
    // The photo, glued on a little crooked
    g.save(); g.translate(205, 556); g.rotate(-.035); g.fillStyle = 'rgba(40,24,10,.30)'; g.fillRect(-133, -160, 284, 338); g.fillStyle = '#faf4e4'; g.fillRect(-144, -172, 288, 344); g.fillStyle = '#86b2c4'; g.fillRect(-128, -156, 256, 307);
    this.head(g); this.pen(g, [[-128, -156], [128, -156], [128, 151], [-128, 151], [-128, -156]], 5, INK, 7); this.pen(g, [[-144, -172], [144, -172], [144, 172], [-144, 172], [-144, -172]], 5, INK, 8);
    this.pen(g, [[-96, -182], [-50, -178]], 7, '#7d8a90', 4); g.restore();
    // What has been filled in with a ballpoint pen
    const blue = '#27458c', row = (label, s, x, y, w, size = 58) => { this.type(g, label, x, y - 62, 25, '#8a5a3a', PRINT, 700, 'left', 2); this.pen(g, [[x, y + 12], [x + w, y + 9]], 3, 'rgba(24,19,16,.55)', y); g.save(); g.translate(x + 8, y); g.rotate(-.025); this.type(g, s, 0, 0, size, blue, HAND, 700); g.restore(); };
    row('NAME', 'Dipu', 392, 474, 286, 72); row('ROOM', '7', 392, 598, 110, 76); row('BLOOD', 'B+', 556, 598, 122); row('CARD NO.', 'H-007', 392, 720, 286);
    this.pen(g, [[44, 770], [W - 44, 764]], 4, INK, 12); this.type(g, 'Valid till', 48, 832, 30, '#8a5a3a', PRINT, 700); g.save(); g.translate(180, 836); g.rotate(-.02); this.type(g, 'June 2027', 0, 0, 44, blue, HAND, 700); g.restore();
    const n = [[446, 868], [460, 826], [470, 872], [486, 836], [496, 866], [514, 842], [520, 868], [556, 846], [590, 862], [664, 840]]; this.pen(g, n, 5, blue, 5); this.pen(g, [[432, 884], [676, 880]], 3, 'rgba(24,19,16,.55)', 2); this.type(g, 'Warden', 554, 916, 27, '#8a5a3a', PRINT, 700, 'center', 1);
    this.fill(g, [[0, 952], [W, 946], [W, H], [0, H]], '#a4382b'); this.shade(g, 0, 948, W, H - 948, '#4a120d', .24, 30, 6); this.pen(g, [[0, 952], [W, 946]], 7, INK, 9); this.type(g, 'Show it at the gate, every time.', W / 2, 1020, 35, '#fbeecb', PRINT, 700, 'center', 1);
    this.stamp(g, 112, 716, 78, -.32, '#4a3f8f', 'PAID'); this.rim(g, 1);
  },
  /** Dipu as one meets them here: the round head, the dots for eyes, the mustard shirt. */
  head(g) {
    const {INK} = this, o = (x, y, a, b, from = 0, to = 2) => { const p = []; for (let i = 0; i <= 30; i++) { const q = (from + (to - from) * i / 30) * PI; p.push([x + Math.cos(q) * a, y + Math.sin(q) * b]); } return p; }, within = (pts, f) => { g.save(); g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.clip(); f(); g.restore(); };
    g.save(); g.beginPath(); g.rect(-128, -156, 256, 307); g.clip(); this.shade(g, -128, -156, 256, 307, '#e8f3ee', .30, 34, 9);
    const body = [[-122, 170], [-112, 104], [-78, 76], [-30, 60], [30, 60], [78, 76], [112, 104], [122, 170]], neck = [[-25, 30], [25, 30], [28, 72], [0, 92], [-28, 72]], face = o(0, -16, 62, 78), hair = [...o(0, -34, 69, 72, 1, 2), [66, -20], [54, -52], [20, -66], [-16, -64], [-50, -54], [-64, -20]];
    this.fill(g, body, '#d8a62c'); within(body, () => { this.shade(g, -128, 56, 256, 110, '#7a4d08', .30, 22, 3); this.fill(g, [[60, 60], [128, 60], [128, 170], [84, 170]], 'rgba(80,46,8,.28)'); }); this.pen(g, body, 7, INK, 2);
    this.fill(g, neck, '#7f4c29'); this.pen(g, neck, 5, INK, 3); for (const k of [-1, 1]) { const c = [[k * 28, 62], [k * 50, 72], [k * 30, 112], [0, 92]]; this.fill(g, c, '#e9bd4c'); this.pen(g, [...c, c[0]], 5, INK, 4 + k); }
    for (const k of [-1, 1]) { const e = o(k * 62, -12, 12, 17); this.fill(g, e, '#8a5530'); this.pen(g, e, 5, INK, 6 + k); }
    this.fill(g, face, '#a3683c'); within(face, () => { this.shade(g, -64, -96, 128, 160, '#5a3015', .26, 20, 4); this.fill(g, [[30, -100], [70, -100], [70, 70], [-10, 70], [30, 40], [42, -10]], 'rgba(62,30,12,.34)'); }); this.pen(g, face, 7, INK, 1);
    this.fill(g, hair, '#221c1a'); within(hair, () => this.shade(g, -70, -110, 140, 100, '#6b5a50', .32, 24, 6)); this.pen(g, [...hair, hair[0]], 6, INK, 5);
    for (const k of [-1, 1]) { this.fill(g, o(k * 23, -12, 6.5, 9), INK); this.pen(g, [[k * 13, -37], [k * 33, -33]], 6, '#221c1a', 7 + k); } this.pen(g, [[-2, -4], [-6, 14], [3, 16]], 4, 'rgba(24,19,16,.7)', 3); this.pen(g, [[-20, 31], [-4, 38], [10, 38], [22, 29]], 5, INK, 8); g.restore();
  },
  back(g) {
    const {W, H, INK, HEAD, HAND, PRINT} = this; this.paper(g, '#eddfc0', 7);
    this.type(g, 'HOSTEL RULES', W / 2, 146, 52, '#a4382b', HEAD, 700, 'center', 3); this.pen(g, [[150, 168], [570, 164]], 5, '#a4382b', 3);
    ['Gate closes at 9:30 PM.', 'No visitors in the rooms.', 'Show this card at the gate.', 'If found, give it to the Warden.'].forEach((s, i) => { const y = 238 + i * 64; this.fill(g, [[62, y - 20], [78, y - 22], [80, y - 7], [64, y - 5]], '#a4382b'); this.pen(g, [[62, y - 20], [78, y - 22], [80, y - 7], [64, y - 5], [62, y - 20]], 3, INK, i); this.type(g, s, 104, y, 37, '#33271f', PRINT, 600); });
    g.save(); g.translate(W / 2, 610); g.rotate(-.055); const red = '#8f1d18'; this.type(g, 'There are only', 0, 0, 78, red, HAND, 700, 'center'); this.type(g, 'six rooms.', 0, 92, 88, red, HAND, 700, 'center'); this.pen(g, [[-128, 116], [20, 124], [150, 110]], 6, red, 5); this.pen(g, [[-104, 132], [120, 126]], 4, red, 8); g.restore();
    // A cup stood on it once
    g.save(); g.globalAlpha = .22; const ring = []; for (let i = 0; i <= 34; i++) ring.push([590 + Math.cos(i / 40 * 2 * PI) * 98, 836 + Math.sin(i / 40 * 2 * PI) * 96]); this.pen(g, ring, 13, '#6b3a14', 4); g.restore();
    let x = 150; for (let i = 0; x < 566; i++) { const w = 4 + Math.floor(this.luck(i + 3) * 4) * 4; this.pen(g, [[x + w / 2, 858], [x + w / 2 + this.luck(i) * 2, 954]], w, INK, i); x += w + 6 + this.luck(i * 3.1) * 8; } this.type(g, '007 · 0313 · 06', W / 2, 1002, 34, INK, PRINT, 700, 'center', 5); this.rim(g, 6);
  },
  /** The visitor's pass from the main gate. */
  passFront(g) {
    const {W, H, INK, HEAD, HAND, PRINT} = this; this.paper(g, '#f1e4c6', 3); this.fill(g, [[0, 84], [W, 78], [W, 262], [0, 268]], '#2f6f73'); this.shade(g, 0, 80, W, 186, '#0d3336', .26, 32, 5); this.pen(g, [[0, 84], [W, 78]], 7, INK, 3); this.pen(g, [[0, 268], [W, 262]], 7, INK, 4);
    for (const [d, c] of [[6, INK], [0, '#fbeecb']]) this.type(g, 'XIELIT', W / 2 + d, 194 + d, 104, c, HEAD, 700, 'center', 8); this.type(g, 'Main gate', W / 2, 244, 36, '#cfe6da', PRINT, 600, 'center', 2);
    this.type(g, 'VISITOR', W / 2, 372, 82, INK, HEAD, 700, 'center', 8); for (const [d, c] of [[9, INK], [0, '#c4472f']]) this.type(g, '7', W / 2 + d, 706 + d, 390, c, HEAD, 700, 'center'); this.shade(g, 240, 410, 240, 300, '#fff1d0', .16, 26, 3);
    this.type(g, 'TO MEET', 70, 800, 27, '#8a5a3a', PRINT, 700, 'left', 2); this.pen(g, [[70, 884], [W - 70, 878]], 3, 'rgba(24,19,16,.55)', 2); g.save(); g.translate(90, 868); g.rotate(-.02); this.type(g, 'everybody', 0, 0, 74, '#27458c', HAND, 700); g.restore();
    this.fill(g, [[0, 946], [W, 940], [W, H], [0, H]], '#2f6f73'); this.shade(g, 0, 942, W, H - 942, '#0d3336', .26, 32, 6); this.pen(g, [[0, 946], [W, 940]], 7, INK, 9); this.type(g, 'Return at the gate. Today only.', W / 2, 1016, 36, '#fbeecb', PRINT, 700, 'center', 1); this.stamp(g, 560, 748, 92, .24, '#4a3f8f', 'GATE'); this.rim(g, 2);
  },
  passBack(g) {
    const {W, INK, HEAD, HAND, PRINT} = this; this.paper(g, '#eddfc0', 8); this.type(g, 'VISITOR', W / 2, 150, 60, '#2f6f73', HEAD, 700, 'center', 5); this.pen(g, [[190, 172], [530, 168]], 5, '#2f6f73', 3);
    ['Wear it where one can see it.', 'Out by 11 PM.', 'Lost pass: ₹50.'].forEach((s, i) => this.type(g, s, 70, 262 + i * 70, 41, '#33271f', PRINT, 600)); g.save(); g.translate(W / 2, 690); g.rotate(-.055); this.type(g, 'this one is', 0, 0, 78, '#27458c', HAND, 700, 'center'); this.type(g, 'the good one', 0, 90, 84, '#27458c', HAND, 700, 'center'); this.pen(g, [[-170, 118], [160, 110]], 5, '#27458c', 5); g.restore(); this.rim(g, 9);
  },
  art(kind) { let c = this.pics.get(kind); if (!c) { c = document.createElement('canvas'); c.width = this.W; c.height = this.H; this[kind](c.getContext('2d')); this.pics.set(kind, c); } return c; },
  /** The woven band and its clip, above the card. */
  band(col, dark) {
    const c = document.createElement('canvas'), g = c.getContext('2d'), {INK} = this; c.width = 320; c.height = 260; const strap = s => { const X = x => 160 + s * x, a = [[X(150), 0], [X(96), 0], [X(30), 176], [X(4), 176], [X(4), 196], [X(52), 196]]; const q = [[X(150), 0], [X(104), 0], [X(8), 186], [X(44), 200]]; this.fill(g, q, s < 0 ? dark : col); for (let i = 1; i < 12; i++) { const t = i / 12, m = (p, r) => p.map((v, k) => v + (r[k] - v) * t); this.pen(g, [m(q[1], q[2]), m(q[0], q[3])], 2.5, 'rgba(24,19,16,.35)', i); } this.pen(g, [...q, q[0]], 7, INK, s + 3); }; strap(-1); strap(1);
    const clip = this.round(124, 172, 72, 44, 10); this.fill(g, clip, '#a9b2b0'); this.shade(g, 124, 172, 72, 44, '#3c4a4e', .4, 12, 2); this.pen(g, clip, 7, INK, 4); const hook = this.round(140, 206, 40, 50, 14); this.pen(g, hook, 15, INK, 5); this.pen(g, hook, 6, '#c3cac6', 5); return c;
  },
  /** For the hand: the card with its band, both sides. */
  html(id) {
    const pass = id === 'pass', url = k => this.art(k).toDataURL(); const key = (pass ? 'P' : 'C') + !!this.inked; if (this.kept?.key === key) return this.kept.s; const face = (k, side) => `<div class="hr-face ${side}" style="background-image:url(${url(k)})"></div>`;
    const s = `<div class="hr-card"><img class="hr-lanyard" alt="" src="${(pass ? this.band('#3a8285', '#275a5d') : this.band('#c04a36', '#86291f')).toDataURL()}"><div class="hr-edge" style="transform:translateZ(0px)"></div>${face(pass ? 'passFront' : 'front', 'hr-front')}${face(pass ? 'passBack' : 'back', 'hr-back')}</div>`; this.kept = {key, s}; return s;
  },
  /** Lying on the ground at x, y, v, its top towards h, k times its size: the same drawing, and the band in a loose loop. */
  lie(r, id, x, y, v, h, k = 1) {
    const W = .090 * k, H = .134 * k, sn = sin(h), cs = cos(h), at = (a, u, b) => [x + a * cs + b * sn, y + u, v - a * sn + b * cs], pass = id === 'pass', c = pass ? [.23, .51, .52] : [.72, .26, .19], gl = r.gl, u = r.lit?.u; r.cube(x, y, v, W, .006, H, h, [.90, .84, .70]);
    let a = at(-.012 * k, .008, H / 2); for (const [p, q] of [[-.05, .11], [-.02, .17], [.05, .19], [.10, .15], [.09, .09], [.04, .075], [.012, .068]]) { const b = at(p * k, .009, q * k); r.bar(a, b, .0045 * k, c); a = b; }
    if (!gl || !u || !r.quad) return; const kind = pass ? 'passFront' : 'front', key = kind + !!this.inked; if (this.gl !== gl) { this.gl = gl; this.tex.clear(); } let t = this.tex.get(key);
    if (!t) { t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, this.art(kind)); gl.generateMipmap(gl.TEXTURE_2D); for (const [p, q] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, p, q); this.tex.set(key, t); }
    // The quad's own x runs from right to left in the picture; y becomes the way to the top of the card, z points up
    gl.bindTexture(gl.TEXTURE_2D, t); gl.uniformMatrix4fv(u.model, false, new Float32Array([-cs * W, 0, -sn * W, 0, sn * H, 0, -cs * H, 0, 0, 1, 0, 0, x, y + .0075 + (r.rise || 0), -v, 1])); gl.uniform3f(u.stretch, 1, 1, 1); gl.uniform4f(u.paint, 0, 0, 0, 0); gl.bindVertexArray(r.quad.vao); gl.drawArrays(gl.TRIANGLES, 0, r.quad.n); gl.bindTexture(gl.TEXTURE_2D, r.sheet);
  },
};
// The letters come a moment later than the game: whatever was drawn before that is drawn again
document.fonts?.load && Promise.all(['700 40px "Bricolage Grotesque"', '700 40px Kalam', '700 40px Hind', '600 40px Hind'].map(f => document.fonts.load(f))).then(() => { Card.inked = true; Card.pics.clear(); }).catch(() => {});
