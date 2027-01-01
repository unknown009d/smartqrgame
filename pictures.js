'use strict';
// What hangs framed on the walls, painted here with the brush of the rest: the three portraits every government office has,
// the institute's board and the banner beside it. Painted, not photographs. They stay as they are at night, too.
const Pictures = {
  INK: '#1d1b24',
  /** What years of rain leave on a white wall: dark runs from its top, mould along its foot, paint come off here and there. */
  stain(g, W, H, seed) {
    let n = seed; const l = () => (n = n * 16807 % 2147483647) / 2147483647, r = (a, b) => a + (b - a) * l(); for (let i = 0; i < 5; i++) l(); g.fillStyle = '#e7edf0'; g.fillRect(0, 0, W, H); for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(${l() < .5 ? '196,200,196' : '248,252,255'},.16)`; g.beginPath(); g.ellipse(r(0, W), r(0, H), r(40, 130), r(20, 70), r(-.4, .4), 0, 7); g.fill(); }
    for (let i = 0; i < 26; i++) { const x = r(.02, .98) * W, w = r(3, 13), d = H * (.08 + .62 * l() ** 2.2), t = g.createLinearGradient(0, 0, 0, d), a = r(.16, .42); t.addColorStop(0, `rgba(66,66,58,${a})`); t.addColorStop(.5, `rgba(78,78,68,${a * .6})`); t.addColorStop(1, 'rgba(84,84,74,0)'); g.fillStyle = t; g.beginPath(); g.moveTo(x - w, 0); g.lineTo(x + w, 0); g.quadraticCurveTo(x + w * .7, d * .6, x + r(-2, 2), d); g.quadraticCurveTo(x - w * .7, d * .5, x - w, 0); g.fill(); }
    const heap = (x, y, wide, high, many, up) => { for (let i = 0; i < many; i++) { const t = l() ** 1.7, q = x + r(-1, 1) * wide * (1 - t * .5); g.fillStyle = `rgba(${[[44, 47, 38], [58, 60, 48], [36, 38, 32]][i % 3]},${r(.12, .42) * (1 - t * .5)})`; g.beginPath(); g.ellipse(q, y + (up ? -1 : 1) * t * high, r(2, 10), r(3, 17), r(-.3, .3), 0, 7); g.fill(); } };
    for (let i = 0; i < 5; i++) heap(r(.05, .95) * W, H * .97, r(.06, .17) * W, r(.26, .56) * H, 170, true); heap(W / 2, H, W / 2, H * .10, 260, true); for (let i = 0; i < 2; i++) heap(r(.1, .9) * W, H * .02, r(.05, .12) * W, r(.12, .24) * H, 60, false);
  },
  /** The Cybertruck's name, sprayed on its side by somebody with a steady hand: fat letters that lean on each other, inked round, with a deep side, light on their shoulders, paint behind them and a few runs. Drawn by hand as lines, no font. 1000 by 247. */
  cybergraffiti(g, W, H) {
    const A = {C: [[[.96, .16], [.52, 0], [.08, .26], [.06, .74], [.48, 1], [1.0, .84]]], Y: [[[-.06, -.04], [.48, .52], [1.08, -.08]], [[.48, .5], [.40, 1.06]]], B: [[[.12, 1], [.12, 0], [.70, .02], [.86, .24], [.62, .47], [.14, .49]], [[.60, .47], [.98, .72], [.74, .99], [.06, 1]]], E: [[[1.0, 0], [.12, .04], [.12, .97], [1.04, 1]], [[.14, .50], [.86, .47]]], R: [[[.12, 1.06], [.12, .02], [.76, .03], [.92, .27], [.68, .51], [.14, .54]], [[.50, .54], [1.04, 1.08]]], T: [[[-.12, .06], [1.14, -.02]], [[.52, .03], [.46, 1.07]]], U: [[[.06, -.05], [.08, .74], [.36, 1], [.74, .97], [.94, .70], [.94, -.07]]], K: [[[.12, -.07], [.12, 1.06]], [[1.06, -.10], [.16, .56]], [[.44, .40], [1.08, 1.04]]], X: [[[0, 0], [1, 1]], [[1, -.05], [-.05, 1.05]]], I: [[[.5, 0], [.45, 1]]], L: [[[.15, -.05], [.1, .98], [.95, .95]]]};
    let seed = 1973; const l = () => (seed = seed * 16807 % 2147483647) / 2147483647, r = (p, q) => p + (q - p) * l(), INK = this.INK; for (let i = 0; i < 5; i++) l(); g.clearRect(0, 0, W, H); g.save(); g.scale(W / 1000, H / 247); g.lineJoin = 'miter'; g.miterLimit = 2.2; g.lineCap = 'butt';
    const at = (c, x, y, w, h, turn, lean) => A[c].map(p => p.map(([u, v]) => { const a = (u - .5) * w - (v - .5) * lean, b = (v - .5) * h; return [x + a * cos(turn) - b * sin(turn), y + a * sin(turn) + b * cos(turn)]; })), run = (ps, wide, col, dx = 0, dy = 0) => { g.strokeStyle = col; g.lineWidth = wide; for (const p of ps) { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x + dx, y + dy) : g.moveTo(x + dx, y + dy)); g.stroke(); } };
    // Paint behind: a cloud of it, and what flew off
    for (const [col, list] of [['#ffc93d', [[250, 98, 200, 66], [470, 84, 250, 70], [700, 100, 190, 68], [130, 90, 92, 56], [872, 92, 92, 60]]], ['#ff8a3c', [[330, 130, 170, 46], [620, 132, 190, 46], [800, 126, 110, 42]]]]) { g.fillStyle = col; for (const [x, y, a, b] of list) { g.beginPath(); const n = 26, f = r(0, 6); for (let i = 0; i < n; i++) { const t = i * 2 * PI / n, k = 1 + .12 * sin(t * 5 + f) + (i % 2 ? r(-.20, -.04) : r(0, .16)); g[i ? 'lineTo' : 'moveTo'](x + cos(t) * a * k, y + sin(t) * b * k); } g.closePath(); g.fill(); } for (let i = 0; i < 26; i++) { const x = r(24, 976), y = r(12, 200), s = r(1.5, 6) * (l() < .2 ? 1.6 : 1); g.beginPath(); g.ellipse(x, y, s, s * r(.7, 1), r(0, 3), 0, 7); g.fill(); } }
    const word = [...'CYBERTRUCK'], tilt = [-.07, .05, -.03, .04, -.05, .03, -.04, .05, -.03, .07], up = [4, -5, 5, -3, 4, -7, 4, -2, 5, -4], letters = word.map((c, i) => at(c, 84 + i * 91.6, 91 + up[i], c === 'T' ? 68 : 66, i === 0 || i === 9 ? 130 : 120, tilt[i], -9)), S = 25;
    for (let d = 13; d > 0; d--) for (const p of letters) run(p, S + (d > 11 ? 13 : 11), d > 11 ? INK : d > 6 ? '#3b2466' : '#4d2f86', d * .85, d); // their deep side
    const drip = (x, y, n, col) => { g.lineCap = 'round'; for (const [w, c] of [[11, INK], [6, col]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(x + .5, y + n); g.stroke(); } g.beginPath(); g.arc(x + .5, y + n, 5.6, 0, 7); g.fillStyle = INK; g.fill(); g.beginPath(); g.arc(x + .5, y + n - .5, 3.8, 0, 7); g.fillStyle = col; g.fill(); g.lineCap = 'butt'; };
    for (const [i, x, n] of [[1, -8, 34], [4, 34, 22], [5, -4, 40], [8, 2, 26]]) drip(84 + i * 91.6 + x, 148, n, '#2b63c9');
    const body = g.createLinearGradient(0, 26, 0, 166); for (const [t, c] of [[0, '#7ff0e2'], [.42, '#2fc3d8'], [.44, '#2aa6dc'], [.72, '#2d6fd6'], [1, '#6a3fc4']]) body.addColorStop(t, c);
    letters.forEach((p, i) => { run(p, S + 11, INK); run(p, S, body); g.save(); g.setLineDash([r(34, 60), r(16, 30), r(8, 14), r(60, 120)]); run(p, 4.2, 'rgba(255,255,255,.95)', -5.5, -6); g.setLineDash([r(26, 40), r(30, 60)]); g.lineDashOffset = r(0, 60); run(p, 3, 'rgba(24,22,70,.42)', 6, 7); g.restore(); const [x, y] = p[0][0]; g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x + (i % 2 ? 8 : -3), y + 5, 3.4, 2.4, .5, 0, 7); g.fill(); });
    // The K kicks out into an arrow; two sparks
    { const [x, y] = letters[9][2].at(-1), h = [[x - 13, y + 7], [x + 25, y + 21], [x + 14, y - 19]]; g.beginPath(); h.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](...p)); g.closePath(); g.lineWidth = 11; g.strokeStyle = INK; g.stroke(); g.fillStyle = '#6a3fc4'; g.fill(); }
    for (const [x, y, s] of [[40, 34, 17], [955, 40, 14], [560, 22, 11]]) { g.beginPath(); for (let i = 0; i < 8; i++) { const t = i * PI / 4, k = i % 2 ? s * .26 : s; g[i ? 'lineTo' : 'moveTo'](x + sin(t) * k, y - cos(t) * k); } g.closePath(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); g.fillStyle = '#fff'; g.fill(); }
    // The institute's name below, in one go with a broad marker
    g.lineCap = g.lineJoin = 'round'; const small = [...'XIELIT'].map((c, i) => at(c, 676 + i * 33 + (i > 1 ? -7 : 0), 213 - i * 1.2, c === 'I' ? 12 : 22, 27, [-.05, .02, -.04, .05, 0, -.05][i], -9)); for (const p of small) run(p, 6.6, INK); g.strokeStyle = '#e0356f'; g.lineWidth = 4.5; g.beginPath(); g.moveTo(648, 239); g.quadraticCurveTo(740, 230, 868, 230); g.quadraticCurveTo(800, 234, 750, 242); g.stroke(); g.restore();
  },
  /** Years of a hostel on its walls: yellow runs, a band rubbed by shoulders and hands, splashes along the foot, fine cracks, a corner of old tape. Clear in between. */
  grime(g, W, H, seed) {
    let n = seed; const l = () => (n = n * 16807 % 2147483647) / 2147483647, r = (a, b) => a + (b - a) * l(), Y = ['168,128,44', '150,112,48', '186,150,70', '122,92,50']; for (let i = 0; i < 5; i++) l(); g.clearRect(0, 0, W, H); const side = x => min(1, x / (W * .12), (W - x) / (W * .12));
    const blot = (x, y, a, b, k, c) => { g.save(); g.translate(x, y); g.scale(a, b); const t = g.createRadialGradient(0, 0, 0, 0, 0, 1); t.addColorStop(0, `rgba(${c},${k})`); t.addColorStop(.6, `rgba(${c},${k * .55})`); t.addColorStop(1, `rgba(${c},0)`); g.fillStyle = t; g.fillRect(-1, -1, 2, 2); g.restore(); };
    for (let i = 0; i < 15; i++) { const x = r(.06, .94) * W, w = r(5, 24), d = H * (.12 + .6 * l() ** 2), t = g.createLinearGradient(0, 0, 0, d), a = r(.10, .30) * side(x), c = Y[l() * 4 | 0]; t.addColorStop(0, `rgba(${c},${a})`); t.addColorStop(.6, `rgba(${c},${a * .6})`); t.addColorStop(1, `rgba(${c},0)`); g.fillStyle = t; g.beginPath(); g.moveTo(x - w / 2, 0); g.lineTo(x + w / 2, 0); g.quadraticCurveTo(x + w * .3, d * .6, x + r(-3, 3), d); g.quadraticCurveTo(x - w * .4, d * .6, x - w / 2, 0); g.fill(); }
    for (let i = 0; i < 16; i++) { const x = r(.1, .9) * W; blot(x, H * r(.58, .70), r(.04, .13) * W, r(.015, .05) * H, r(.10, .24) * side(x), Y[l() * 4 | 0]); } for (let i = 0; i < 26; i++) { const x = r(.05, .95) * W; blot(x, H * (1 - .10 * l() ** 2), r(.02, .09) * W, r(.03, .10) * H, r(.14, .34) * side(x), i % 3 ? Y[l() * 4 | 0] : '84,72,52'); } for (let i = 0; i < 4; i++) blot(r(.15, .85) * W, r(.1, .5) * H, r(.03, .09) * W, r(.04, .10) * H, r(.10, .2), Y[l() * 4 | 0]);
    g.lineCap = 'round'; for (let i = 0; i < 4; i++) { let x = r(.12, .88) * W, y = l() < .5 ? 0 : r(.2, .8) * H, a = r(.9, 2.2); g.strokeStyle = `rgba(58,44,36,${r(.35, .6)})`; g.lineWidth = r(1, 2.2); g.beginPath(); g.moveTo(x, y); for (let k = 0, m = 5 + l() * 9; k < m; k++) { a += r(-.6, .6); x += cos(a) * r(6, 24); y += sin(a) * r(8, 26); g.lineTo(x, y); } g.stroke(); } for (let i = 0; i < 6; i++) { const x = r(.15, .8) * W, y = r(.5, .86) * H; g.strokeStyle = `rgba(70,54,40,${r(.2, .4)})`; g.lineWidth = r(1, 3); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + r(20, 60), y + r(-8, 8), x + r(50, 130), y + r(-12, 12)); g.stroke(); } if (l() < .7) { g.save(); g.translate(r(.2, .8) * W, r(.3, .5) * H); g.rotate(r(-.6, .6)); g.fillStyle = 'rgba(206,184,120,.75)'; g.fillRect(0, 0, r(18, 34), 9); g.restore(); }
  },
  grime1(g, W, H) { this.grime(g, W, H, 5813); }, grime2(g, W, H) { this.grime(g, W, H, 77017); }, grime3(g, W, H) { this.grime(g, W, H, 40993); },
  /** The same on a floor: blots where water stood and feet went. */
  grimefloor(g, W, H) { let n = 9241; const l = () => (n = n * 16807 % 2147483647) / 2147483647, r = (a, b) => a + (b - a) * l(); g.clearRect(0, 0, W, H); for (let i = 0; i < 40; i++) { const x = r(.16, .84) * W, y = r(.16, .84) * H, a = r(.02, .12) * W, t = g.createRadialGradient(x, y, 0, x, y, a), c = ['146,138,104', '134,128,100', '138,130,92'][i % 3], k = r(.08, .22); t.addColorStop(0, `rgba(${c},${k})`); t.addColorStop(.7, `rgba(${c},${k * .6})`); t.addColorStop(1, `rgba(${c},0)`); g.fillStyle = t; g.fillRect(x - a, y - a, a * 2, a * 2); } g.lineCap = 'round'; for (let i = 0; i < 9; i++) { const x = r(.2, .7) * W, y = r(.25, .75) * H; g.strokeStyle = `rgba(70,58,40,${r(.15, .32)})`; g.lineWidth = r(1.5, 4); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + r(20, 60), y + r(-20, 20), x + r(50, 150), y + r(-30, 30)); g.stroke(); } },
  stain1(g, W, H) { this.stain(g, W, H, 4711); }, stain2(g, W, H) { this.stain(g, W, H, 90210); }, stain3(g, W, H) { this.stain(g, W, H, 31337); },
  /** A closed or open line through these points, soft at the corners or not. */
  way(g, pts, soft = true, open = false) { g.beginPath(); const n = pts.length; if (!soft) { pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); if (!open) g.closePath(); return; } const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (open) { g.moveTo(...pts[0]); for (let i = 1; i < n - 1; i++) g.quadraticCurveTo(...pts[i], ...(i === n - 2 ? pts[n - 1] : mid(pts[i], pts[i + 1]))); return; } g.moveTo(...mid(pts[n - 1], pts[0])); for (let i = 0; i < n; i++) g.quadraticCurveTo(...pts[i], ...mid(pts[i], pts[(i + 1) % n])); g.closePath(); },
  fill(g, col, pts, line = 5, soft = true) { this.way(g, pts, soft); g.fillStyle = col; g.fill(); if (line) { g.strokeStyle = this.INK; g.lineWidth = line; g.stroke(); } },
  line(g, pts, w, col = this.INK) { this.way(g, pts, true, true); g.strokeStyle = col; g.lineWidth = w; g.stroke(); },
  oval(g, x, y, rx, ry, col, line = 0, turn = 0) { g.beginPath(); g.ellipse(x, y, rx, ry, turn, 0, 7); if (col) { g.fillStyle = col; g.fill(); } if (line) { g.strokeStyle = this.INK; g.lineWidth = line; g.stroke(); } },
  both(g, f) { for (const s of [-1, 1]) { g.save(); g.scale(s, 1); f(s); g.restore(); } },
  ground(g, W, H, a, b) { const r = g.createRadialGradient(W * .42, H * .34, 20, W / 2, H / 2, H * .72); r.addColorStop(0, a); r.addColorStop(1, b); g.fillStyle = r; g.fillRect(-W, -H, 3 * W, 3 * H); },
  /** 400 by 500, the middle of the face at 200, 205. */
  portrait(g, W, H, back, make) { const k = min(W / 400, H / 500); g.save(); g.translate(W / 2, (H - 500 * k) / 2); g.scale(k, k); g.lineJoin = g.lineCap = 'round'; this.ground(g, 400, 500, ...back); make.call(this, g); g.restore(); },
  eyes(g, y, d, w, lid = 0) { this.both(g, () => { this.fill(g, '#f6efe2', [[d - w, y + 1], [d - w * .3, y - 8 + lid], [d + w * .6, y - 6 + lid], [d + w, y + 3], [d, y + 7]], 0); this.oval(g, d, y, 6.2, 6.6, '#2a1a14'); this.oval(g, d + 2, y - 2, 1.7, 1.7, '#fff'); this.line(g, [[d - w - 1, y + 2], [d - w * .3, y - 9 + lid], [d + w * .6, y - 7 + lid], [d + w + 2, y + 3]], 4); }); },

  father(g, W, H) { this.portrait(g, W, H, ['#e9d6ae', '#b98f5c'], g => {
    const skin = '#b67c50', dark = '#94603a', pale = '#cd9669';
    this.fill(g, dark, [[-44, 270], [44, 270], [62, 400], [-62, 400]]); // the neck, thin, and what is bare of the chest
    this.fill(g, skin, [[-60, 372], [0, 392], [60, 372], [110, 440], [90, 540], [-90, 540], [-110, 440]], 0); this.line(g, [[-52, 392], [-22, 402], [-6, 414]], 4, dark); this.line(g, [[52, 392], [22, 402], [6, 414]], 4, dark);
    this.fill(g, '#f3ede0', [[-54, 352], [-150, 388], [-215, 470], [-220, 560], [40, 560], [10, 500], [-52, 420]]); this.fill(g, '#fbf7ec', [[54, 350], [150, 386], [215, 470], [220, 560], [-90, 560], [-40, 500], [34, 440]]); // a shawl of white cotton
    for (const l of [[[70, 384], [52, 450], [-10, 520]], [[120, 402], [110, 470], [60, 540]], [[168, 430], [168, 490], [140, 550]]]) this.line(g, l, 3.5, '#c9bea8'); for (const l of [[[-92, 392], [-86, 440], [-50, 500]], [[-150, 420], [-146, 480], [-120, 550]]]) this.line(g, l, 3.5, '#c2b69f');
    this.both(g, () => { this.fill(g, skin, [[86, 178], [116, 164], [128, 190], [118, 232], [98, 244], [84, 226]]); this.line(g, [[98, 190], [112, 186], [110, 212], [100, 226]], 3.5, dark); }); // ears that stand off
    this.fill(g, skin, [[-60, 84], [0, 66], [60, 84], [92, 132], [94, 190], [84, 236], [58, 286], [28, 312], [-28, 312], [-58, 286], [-84, 236], [-94, 190], [-92, 132]]); this.fill(g, pale, [[-50, 98], [-6, 84], [30, 92], [36, 116], [0, 128], [-50, 126]], 0);
    this.both(g, () => { this.fill(g, dark, [[60, 238], [84, 214], [80, 246], [54, 288], [44, 282]], 0); this.fill(g, '#cfc9be', [[88, 140], [97, 152], [96, 190], [86, 182]], 0); this.line(g, [[24, 176], [44, 166], [66, 176]], 7, '#8f8478'); this.line(g, [[30, 246], [46, 262], [44, 284]], 3.5, dark); });
    for (const [y, k] of [[118, 34], [134, 40]]) this.line(g, [[-k, y + 3], [0, y - 3], [k, y + 3]], 3, dark); this.eyes(g, 200, 41, 17, 3); this.both(g, () => { this.oval(g, 42, 200, 31, 30, 'rgba(255,255,255,.14)', 5); this.line(g, [[73, 196], [94, 190]], 5); }); this.line(g, [[-12, 197], [0, 190], [12, 197]], 5);
    this.line(g, [[-8, 204], [-14, 240], [-20, 252], [0, 262], [20, 252], [15, 240]], 4.5); this.fill(g, '#e9e4da', [[0, 262], [34, 266], [48, 282], [30, 284], [0, 278], [-30, 284], [-48, 282], [-34, 266]], 4); this.line(g, [[-26, 290], [0, 295], [26, 290]], 5, '#6e3526'); this.line(g, [[-13, 306], [0, 309], [13, 306]], 3, dark);
  }); },

  president(g, W, H) { this.portrait(g, W, H, ['#8fb0bd', '#3f6473'], g => {
    const skin = '#a9704a', dark = '#87522f', pale = '#c08a60', hair = '#25201f', grey = '#8c8480';
    this.fill(g, hair, [[-74, 74], [0, 50], [74, 74], [106, 130], [108, 210], [92, 262], [-92, 262], [-108, 210], [-106, 130]]); this.fill(g, dark, [[-40, 270], [40, 270], [58, 380], [0, 410], [-58, 380]]);
    this.fill(g, '#2f7a56', [[-56, 366], [-140, 386], [-196, 440], [-210, 560], [210, 560], [196, 440], [140, 386], [56, 366], [30, 404], [-30, 404]]); // the blouse, and the saree over her left shoulder
    this.fill(g, '#f5efe0', [[62, 356], [142, 380], [212, 440], [222, 560], [-150, 560], [-120, 500], [0, 440], [40, 400]]); this.fill(g, '#b5342c', [[40, 392], [56, 364], [76, 366], [58, 412], [6, 456], [-108, 520], [-136, 560], [-164, 560], [-132, 496], [-10, 432]], 4); this.line(g, [[62, 376], [34, 416], [-20, 450], [-118, 508], [-146, 556]], 3.5, '#e4b34c');
    for (const l of [[[104, 392], [84, 450], [10, 520]], [[150, 412], [138, 476], [80, 550]], [[186, 440], [184, 500], [160, 555]]]) this.line(g, l, 3.5, '#cbbfa6');
    this.both(g, () => { this.fill(g, skin, [[86, 186], [104, 182], [106, 212], [92, 236], [82, 224]]); this.oval(g, 98, 240, 6, 7, '#e2b04a', 3); });
    this.fill(g, skin, [[-58, 96], [0, 82], [58, 96], [90, 140], [96, 196], [90, 244], [64, 288], [26, 310], [-26, 310], [-64, 288], [-90, 244], [-96, 196], [-90, 140]]);
    this.fill(g, hair, [[0, 92], [-34, 100], [-70, 132], [-88, 184], [-104, 196], [-108, 130], [-70, 72], [0, 54], [70, 72], [108, 130], [104, 196], [88, 184], [70, 132], [34, 100]], 4); this.line(g, [[0, 56], [-1, 92]], 3, '#5e5450'); for (const l of [[[-10, 66], [-52, 88], [-84, 140]], [[12, 66], [54, 90], [86, 142]], [[-6, 76], [-38, 96], [-66, 124]], [[30, 74], [70, 104], [94, 150]]]) this.line(g, l, 3.5, grey);
    this.both(g, () => { this.fill(g, pale, [[42, 232], [66, 226], [74, 242], [58, 258], [42, 250]], 0); this.line(g, [[22, 170], [44, 160], [68, 170]], 6, hair); this.line(g, [[30, 246], [44, 260], [44, 276]], 3.5, dark); }); this.oval(g, 0, 152, 6.5, 6.5, '#a8231f');
    this.eyes(g, 197, 41, 17, 2); this.both(g, () => { this.way(g, [[13, 178], [70, 178], [73, 200], [64, 219], [22, 219], [12, 200]]); g.fillStyle = 'rgba(255,255,255,.13)'; g.fill(); g.strokeStyle = '#4a3a34'; g.lineWidth = 4; g.stroke(); this.line(g, [[72, 190], [92, 188]], 4, '#4a3a34'); }); this.line(g, [[-12, 192], [0, 187], [12, 192]], 4, '#4a3a34');
    this.line(g, [[-7, 204], [-14, 234], [-22, 246], [0, 254], [22, 246], [15, 234]], 4.5); this.fill(g, '#8e3f33', [[-30, 274], [-8, 269], [0, 272], [8, 269], [30, 274], [12, 285], [-12, 285]], 3); this.line(g, [[-31, 273], [0, 277], [31, 273]], 3.5); this.line(g, [[-12, 299], [0, 302], [12, 299]], 3, dark);
    this.both(g, () => this.line(g, [[36, 344], [22, 384], [0, 398]], 4, '#e2b04a'));
  }); },

  minister(g, W, H) { this.portrait(g, W, H, ['#f0d9b4', '#c98f55'], g => {
    const skin = '#c08a62', dark = '#9c6843', pale = '#d6a57c', hair = '#eeece6', shade = '#c5c1b8', coat = '#2c4a6e';
    this.fill(g, dark, [[-52, 262], [52, 262], [64, 380], [-64, 380]]); this.fill(g, '#f4efe2', [[-60, 344], [-150, 384], [-212, 450], [-220, 560], [220, 560], [212, 450], [150, 384], [60, 344], [0, 366]]);
    this.fill(g, coat, [[-62, 356], [-118, 378], [-150, 440], [-146, 560], [146, 560], [150, 440], [118, 378], [62, 356], [40, 382], [0, 396], [-40, 382]]); this.both(g, () => { this.fill(g, '#36597f', [[60, 338], [70, 364], [36, 394], [3, 404], [4, 380], [34, 368]]); this.fill(g, 'rgba(10,20,40,.22)', [[104, 392], [146, 440], [144, 560], [104, 560]], 0); }); this.line(g, [[0, 400], [1, 560]], 4); for (const y of [430, 480]) this.oval(g, 12, y, 5, 5, '#e2b04a', 3); this.fill(g, '#fbf7ec', [[-96, 446], [-60, 440], [-58, 452], [-94, 458]], 3);
    this.both(g, () => { this.fill(g, skin, [[90, 178], [112, 170], [118, 200], [106, 236], [90, 236]]); this.line(g, [[100, 190], [109, 192], [103, 220]], 3.5, dark); });
    this.fill(g, skin, [[-64, 86], [0, 72], [64, 86], [98, 134], [100, 196], [92, 248], [62, 296], [-62, 296], [-92, 248], [-100, 196], [-98, 134]]); this.fill(g, pale, [[-46, 116], [0, 106], [40, 114], [36, 136], [0, 142], [-44, 138]], 0);
    this.fill(g, hair, [[-98, 178], [-112, 150], [-104, 92], [-60, 50], [8, 40], [70, 54], [106, 98], [112, 150], [98, 178], [92, 142], [72, 112], [30, 96], [-26, 98], [-72, 114], [-92, 142]]); for (const l of [[[-60, 100], [-40, 72], [10, 58]], [[-20, 90], [14, 68], [60, 72]], [[-92, 130], [-86, 96], [-56, 70]], [[92, 132], [84, 98], [58, 76]]]) this.line(g, l, 3.5, shade);
    this.fill(g, hair, [[-98, 194], [-90, 226], [-64, 250], [-44, 254], [0, 246], [44, 254], [64, 250], [90, 226], [98, 194], [102, 244], [80, 306], [40, 346], [0, 354], [-40, 346], [-80, 306], [-102, 244]]); // the beard, cut short
    for (const [x, y] of [[-78, 262], [-60, 292], [-34, 318], [0, 328], [34, 318], [60, 292], [78, 262]]) this.line(g, [[x, y], [x * .93, y + 13], [x * .84, y + 24]], 3.5, shade); this.both(g, () => this.fill(g, hair, [[0, 258], [28, 256], [50, 272], [46, 284], [22, 276], [0, 274]], 0)); this.line(g, [[-50, 276], [-28, 258], [0, 260], [28, 258], [50, 276]], 3, shade); this.fill(g, '#94503f', [[-26, 280], [0, 276], [26, 280], [10, 290], [-10, 290]], 3);
    this.both(g, () => { this.line(g, [[20, 172], [44, 160], [72, 172]], 8, '#d9d5cb'); this.line(g, [[26, 168], [46, 157], [70, 167]], 2.5, '#7a6a5c'); this.line(g, [[36, 220], [50, 226], [64, 220]], 3, dark); }); this.eyes(g, 198, 43, 17, 3); this.both(g, () => { this.way(g, [[14, 182], [72, 181], [74, 202], [64, 217], [24, 217], [13, 202]]); g.fillStyle = 'rgba(255,255,255,.12)'; g.fill(); g.strokeStyle = 'rgba(70,60,56,.75)'; g.lineWidth = 2.6; g.stroke(); this.line(g, [[73, 190], [98, 186]], 3.5, '#4a4440'); }); this.line(g, [[-13, 193], [0, 188], [13, 193]], 3, '#4a4440');
    this.line(g, [[-8, 202], [-15, 234], [-23, 246], [0, 254], [23, 246], [16, 234]], 4.5); for (const [y, k] of [[128, 32], [144, 36]]) this.line(g, [[-k, y + 2], [0, y - 2], [k, y + 2]], 2.6, dark);
  }); },

  /** A few lines by hand with a blue marker, on glass. */
  notes(g, W, H) {
    const q = g.createLinearGradient(0, 0, W, H); q.addColorStop(0, '#eef7f5'); q.addColorStop(.5, '#dcebe9'); q.addColorStop(1, '#e8f3f1'); g.fillStyle = q; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(255,255,255,.55)'; for (const [x, w] of [[.60, .10], [.74, .035]]) { g.beginPath(); g.moveTo(W * x, 0); g.lineTo(W * (x + w), 0); g.lineTo(W * (x + w - .28), H); g.lineTo(W * (x - .28), H); g.fill(); }
    const blue = '#1f49a8', put = (t, x, y, px, a = 0) => { g.save(); g.translate(W * x, H * y); g.rotate(a); g.fillStyle = blue; g.textAlign = 'left'; g.textBaseline = 'middle'; g.font = `600 ${H * px}px "Segoe Print", "Bradley Hand", "Comic Sans MS", cursive`; g.fillText(t, 0, 0, W * (.94 - x)); g.restore(); }; g.lineCap = g.lineJoin = 'round';
    put('This week', .09, .15, .125, -.02); this.line(g, [[W * .09, H * .245], [W * .28, H * .235], [W * .47, H * .25]], H * .012, blue);
    [['QR codes on every floor', true], ['Meeting, Monday 11 am', false], ['Smart campus demo', false]].forEach(([t, done], i) => { const y = .39 + i * .185, x = W * .09, z = H * .070; put(t, .19, y, .098, [-.012, .008, -.006][i]); this.way(g, [[x, H * y - z / 2], [x + z, H * y - z / 2 - 2], [x + z + 1, H * y + z / 2], [x + 1, H * y + z / 2 + 1]], false); g.strokeStyle = blue; g.lineWidth = H * .010; g.stroke(); if (done) this.line(g, [[x + z * .15, H * y], [x + z * .42, H * y + z * .34], [x + z * 1.25, H * y - z * .75]], H * .015, blue); });
  },
  /** The institute's mark, simply: a globe on its ring, and what goes out from it. */
  mark(g, x, y, r) { const line = g.lineWidth; g.save(); g.translate(x, y); g.lineCap = 'round'; const b = g.createRadialGradient(-r * .3, -r * .3, r * .1, 0, 0, r); b.addColorStop(0, '#3f77b8'); b.addColorStop(1, '#17355f'); this.oval(g, 0, 0, r, r, b); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = r * .06; for (const k of [.35, .8]) { g.beginPath(); g.ellipse(0, 0, r * k, r, .5, 0, 7); g.stroke(); } g.beginPath(); g.ellipse(0, r * .1, r * 1.12, r * .36, -.5, .1, PI + .1); g.strokeStyle = '#c9372d'; g.lineWidth = r * .13; g.stroke(); for (const [a, k] of [[-2.5, 1.12], [-.55, 1.12]]) this.oval(g, cos(a) * r * k, sin(a) * r * k, r * .17, r * .17, '#c9372d'); g.strokeStyle = '#4fa345'; g.lineWidth = r * .12; for (const k of [1.3, 1.6, 1.9]) { g.beginPath(); g.arc(-r * .35, -r * .1, r * k * .85, -PI * .72, -PI * .40); g.stroke(); } g.restore(); g.lineWidth = line; },
  words(g, t, x, y, px, col, wide, weight = 700, face = 'Arial, sans-serif') { g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `${weight} ${px}px ${face}`; g.fillText(t, x, y, wide); },
  board(g, W, H) { g.fillStyle = '#fbfaf6'; g.fillRect(0, 0, W, H); this.mark(g, W * .235, H * .33, H * .12); this.words(g, 'रा.इ.सू.प्रौ.सं', W * .60, H * .19, H * .13, '#2a2a30', W * .5); this.words(g, 'XIELIT', W * .60, H * .345, H * .19, '#17181d', W * .5, 900); this.words(g, 'Deemed to be University', W * .60, H * .48, H * .055, '#8a3b2a', W * .5, 600); g.fillStyle = '#2b3f78'; g.fillRect(W * .10, H * .595, W * .80, H * .010); this.words(g, 'Agartala', W * .5, H * .76, H * .17, '#17181d', W * .8, 700, 'Georgia, "Times New Roman", serif'); },
  banner(g, W, H) { const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, '#f7f6f8'); q.addColorStop(1, '#dcdfee'); g.fillStyle = q; g.fillRect(0, 0, W, H); this.mark(g, W * .28, H * .118, W * .070); this.words(g, 'XIELIT', W * .58, H * .115, W * .115, '#23264a', W * .4, 900); this.words(g, 'चिंतन शिविर', W / 2, H * .235, W * .125, '#4b3f8f', W * .84); this.words(g, 'CHINTAN SHIVIR', W / 2, H * .305, W * .105, '#2b3f78', W * .86, 700, 'Georgia, "Times New Roman", serif'); g.fillStyle = '#2f5f9e'; g.fillRect(W * .07, H * .350, W * .86, H * .026); this.words(g, 'INTERNAL · STRUCTURED · OUTCOME-ORIENTED', W / 2, H * .3635, W * .034, '#fff', W * .8, 700); this.words(g, 'Agartala', W / 2, H * .455, W * .085, '#2b3f78', W * .8, 700, 'Georgia, "Times New Roman", serif'); g.fillStyle = 'rgba(75,63,143,.16)'; for (const [y, k] of [[.54, .62], [.57, .70], [.60, .54]]) g.fillRect(W * (1 - k) / 2, H * y, W * k, H * .010); for (let i = 0; i < 5; i++) { const x = W * (.18 + .16 * i); g.fillStyle = ['#4b3f8f', '#2f5f9e', '#4fa345', '#d98a2b', '#c9372d'][i]; g.beginPath(); g.arc(x, H * .735, W * .052, 0, 7); g.fill(); g.beginPath(); g.arc(x, H * .82, W * .075, PI, 0); g.fill(); } g.fillStyle = '#4b3f8f'; g.fillRect(0, H * .955, W, H * .045); },
  /** Traditional burgundy-and-cream lotus alpana painted directly onto the marble floor (transparent outside the motif). */
  lotus(g, W, H) {
    g.clearRect(0, 0, W, H);
    const s = min(W, H) / 512, MAR = '#6d222b', CRM = '#f0e8d8', INK = '#1c2326';
    g.save(); g.translate(W / 2, H / 2); g.scale(s, s); g.lineCap = g.lineJoin = 'round';
    const petal = (r0, r1, w, fill, stroke, lw = 2.6) => {
      g.beginPath(); g.moveTo(0, -r0);
      g.bezierCurveTo(w, -r0 - (r1 - r0) * .28, w * .95, -r1 + (r1 - r0) * .16, 0, -r1);
      g.bezierCurveTo(-w * .95, -r1 + (r1 - r0) * .16, -w, -r0 - (r1 - r0) * .28, 0, -r0);
      g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); }
    };
    const ring = (n, offset, fn) => { for (let i = 0; i < n; i++) { g.save(); g.rotate(i * 2 * PI / n + offset); fn(i); g.restore(); } };
    // Outer 8-lobed floral vine scrolls, burgundy tips & cream teardrops
    ring(8, 0, () => {
      g.strokeStyle = INK; g.lineWidth = 4.2;
      g.beginPath(); g.arc(0, -172, 24, PI * .12, PI * .88); g.stroke();
      g.beginPath(); g.moveTo(-26, -162); g.quadraticCurveTo(-52, -196, -24, -220); g.stroke();
      g.beginPath(); g.moveTo(26, -162); g.quadraticCurveTo(52, -196, 24, -220); g.stroke();
      petal(162, 228, 22, MAR, INK, 2.8);
      petal(168, 208, 11, CRM, MAR, 1.8);
      g.fillStyle = CRM; g.strokeStyle = INK; g.lineWidth = 2.2;
      for (const [x, y, rx, ry, a] of [[-28, -206, 7, 13, -.65], [28, -206, 7, 13, .65], [0, -240, 8, 10, 0]]) {
        g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, 7); g.fill(); g.stroke(); g.restore();
      }
    });
    ring(8, PI / 8, () => {
      petal(144, 198, 26, CRM, INK, 2.8);
      petal(152, 186, 13, MAR, CRM, 1.8);
      g.beginPath(); g.arc(0, -212, 8.5, 0, 7); g.fillStyle = MAR; g.fill(); g.strokeStyle = INK; g.lineWidth = 2.2; g.stroke();
      g.beginPath(); g.arc(0, -212, 3.2, 0, 7); g.fillStyle = CRM; g.fill();
    });
    // Scalloped mid-ring of burgundy half-moons and cream dots
    g.beginPath(); g.arc(0, 0, 146, 0, 7); g.fillStyle = INK; g.fill();
    g.beginPath(); g.arc(0, 0, 141, 0, 7); g.fillStyle = CRM; g.fill();
    ring(16, 0, () => {
      g.beginPath(); g.arc(0, -128, 14, PI, 0); g.closePath(); g.fillStyle = MAR; g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke();
      g.beginPath(); g.arc(0, -135, 3.4, 0, 7); g.fillStyle = CRM; g.fill();
    });
    // Ring of 8 rounded cream petals outlined in burgundy and dark ink
    g.beginPath(); g.arc(0, 0, 114, 0, 7); g.fillStyle = MAR; g.fill(); g.strokeStyle = INK; g.lineWidth = 3.2; g.stroke();
    ring(8, 0, () => {
      petal(56, 114, 30, CRM, INK, 3);
      petal(62, 106, 20, MAR, null);
      petal(66, 100, 14, CRM, null);
    });
    // Center cream medallion with stylized burgundy lotus blossom inside
    g.beginPath(); g.arc(0, 0, 58, 0, 7); g.fillStyle = CRM; g.fill(); g.strokeStyle = INK; g.lineWidth = 3.4; g.stroke();
    g.beginPath(); g.arc(0, 0, 50, 0, 7); g.strokeStyle = MAR; g.lineWidth = 2.6; g.stroke();
    ring(8, PI / 8, () => petal(14, 46, 12, MAR, INK, 2));
    ring(8, 0, () => petal(12, 42, 10, CRM, MAR, 2));
    g.beginPath(); g.arc(0, 0, 14, 0, 7); g.fillStyle = MAR; g.fill(); g.strokeStyle = INK; g.lineWidth = 2.4; g.stroke();
    g.beginPath(); g.arc(0, 0, 6.5, 0, 7); g.fillStyle = CRM; g.fill();
    g.restore();
  },
};
