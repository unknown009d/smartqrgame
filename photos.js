'use strict';
// The Boss's room: the group photos of the last seven years between its two doors, five above and the rest below, this
// year's last, with everybody who works there. The same seven hang in the hostel (hostel.js). Drawn, nobody real. In each of them one person wears dark round glasses, and the same man in yellow has a hand on their shoulder. Nobody says why.
// This year's hangs last, and its chair is still empty (trap.js).
const Photos = {
  FROM: Eve.year - 11 /* never a fixed year */, N: 12, SHOW: [4, 5, 6, 7, 8, 9, 10, 11], ROW: 5, W: 1280, H: 762, WIDE: .72, STEP: .835, hung: undefined, tex: new Map(), shots: new Map(), told: 0,
  SKIN: ['#c98d5e', '#b87a4c', '#a8693e', '#d6a072', '#93592f'], CLOTH: ['#c4452f', '#2f6f8f', '#e08a2a', '#4d7a45', '#7b3f73', '#d8c9a4', '#35456e', '#c9587c', '#e6e0cf', '#8a3b2a', '#4a8a86', '#b9a13a'], YOU: '#2c3824',
  YOU_LOOK: {hair: 'yours', skin: '#b87a4c', c: '#2c3824', jacket: '#2c3824', wear: 'coat', legs: '#17191e', shoes: 'formal'},
  PINTU_LOOK: {hair: 'short', skin: '#b87a4c', c: '#dedbd0', wear: 'pintuTee', beard: true, legs: '#36537a', shoes: 'sport', tall: .6},
  GUARD_LOOK: {hair: 'short', cap: '#152038', skin: '#94603a', c: '#24385c', wear: 'guardShirt', moustache: true, legs: '#162038', shoes: 'formal', wide: 1.18, tall: .62},
  /** Where they hang: over the sofa on the long wall between the Boss's two doors, five in the upper row, the others in the middle below, so that this year's is the last one. */
  place() {
    if (this.hung !== undefined) return this.hung; const h = Trap.house; if (!h) return []; Trap.roomOf({x: 0, v: 0, f: 0}); this.hung = []; if (!Trap.known) return this.hung; const P = Own.place, y = P.ys[2], near = Own.L.objects.filter(o => o.f === 2 && !/^(door|laptop|panel)/.test(o.m) && hypot(o.x - 11.7, o.v - 4.6) < 4).map(o => ({o, e: made(Own.L, o), s: scaleOf(o), y: footOf(Own.L, o, P.ys)})).filter(q => q.e);
    for (const [n, i] of this.SHOW.entries()) {
      const row = floor(n / this.ROW), many = min(this.ROW, this.SHOW.length - row * this.ROW), x = 11.76 + (n % this.ROW - (many - 1) / 2) * this.STEP, up = row ? 1.38 : 1.94, mid = 4.6, half = this.WIDE / 2 - .01; let v = mid; while (v - mid < 1.2 && !P.hit(x, v, .01, y + up, .1)) v += .01; if (v - mid >= 1.2 || ![-half, half].every(d => P.hit(x + d, v + .03, .01, y + up, .1) && !P.hit(x + d, v - .05, .01, y + up, .1))) continue;
      if (near.some(q => q.y + q.e.box[4] * q.s[1] > y + up - .25 && q.y + q.e.box[1] * q.s[1] < y + up + .25 && [-half, -half / 2, 0, half / 2, half].some(d => { const [a, b] = Trap.own(q.o, x + d, v - .06); return a > q.e.box[0] * q.s[0] - .02 && a < q.e.box[3] * q.s[0] + .02 && b > q.e.box[2] * q.s[2] - .02 && b < q.e.box[5] * q.s[2] + .02; }))) continue;
      this.hung.push({year: this.FROM + i, i, x, v: v - .012, y: y + up, r: PI});
    }
    return this.hung;
  },
  /** Whether they have ever been given: the next night they half remember it (trap.js). The photo begins empty all the same. */
  keep(on) { try { on ? localStorage.setItem('offered', '1') : localStorage.removeItem('offered'); } catch { /* not kept, then */ } this.kept = on; },
  get given() { if (this.kept === undefined) try { this.kept = !!localStorage.getItem('offered'); } catch { this.kept = false; } return this.kept; },
  /** How far this year's is, a step further with every time she has caught them: 0 an empty chair, 1 hardly a shadow on it,
   *  2 somebody without a face, 3 they themselves, 4 with the glasses. */
  get now() { return min(4, Trap.cracks); }, SHOWN: [0, .34, .74, 1, 1],

  // ---- Who is in them ----
  luck(n) { const a = sin(n * 127.1 + 311.7) * 43758.5453; return a - floor(a); },
  someone(n) { const q = k => this.luck(n * 13.7 + k), she = q(1) < .46, hair = she ? ['long', 'bun', 'scarf', 'long', 'plait'][q(2) * 5 | 0] : ['short', 'short', 'curly', 'short', 'bald'][q(2) * 5 | 0]; return {id: n, she, hair, skin: this.SKIN[q(3) * 5 | 0], wear: she ? ['saree', 'kurta', 'saree'][q(4) * 3 | 0] : ['shirt', 'kurta', 'coat', 'shirt'][q(4) * 4 | 0], c: this.CLOTH[q(5) * 12 | 0], c2: this.CLOTH[q(6) * 12 | 0], grey: hair !== 'scarf' && q(7) < .16, beard: !she && q(8) < .34, wide: .88 + .34 * q(9) ** 2, tall: q(10), slot: q(11)}; },
  /** Everybody, with the years they are there. Whoever wears the glasses was there the year before without them, and never again. */
  all() {
    if (this.crowd) return this.crowd; const all = [], last = this.FROM + this.N - 1; let n = 40; const add = (from, to, more) => { all.push({...this.someone(n++), from, to, ...more}); };
    for (let i = 0; i < 4; i++) add(this.FROM, last); for (let y = this.FROM + 1; y < last; y++) add(y - 1 - (y % 3 === 0 && y - 2 >= this.FROM ? 1 : 0), y, {taken: y, ...(y === last - 1 ? {she: false, hair: 'short', wear: 'shirt'} : null) /* Sujit */});
    for (let y = this.FROM; y <= last; y++) while (all.filter(p => p.from <= y && p.to >= y && p.taken !== y).length < 38) add(y, y + floor(3.4 * this.luck(n * 3.1))); return this.crowd = all;
  },
  /** What the years before were called, for whoever finds the list (pc.js): a name that goes with the face. */
  names() { const she = ['Rekha', 'Kakoli', 'Mitali', 'Kabita', 'Shefali', 'Anita', 'Moumita', 'Jhuma', 'Dipali', 'Swapna'], he = ['Partha', 'Suman', 'Bijoy', 'Nirmal', 'Arindam', 'Kishore', 'Gautam', 'Uttam', 'Dilip', 'Subrata']; return this.all().filter(p => p.taken).map((p, i, l) => `${p.taken}  ${i === l.length - 1 ? 'Sujit' : (p.she ? she : he).shift()}`).join('\n'); },

  // ---- Taking them: the game's own people, in the porch before the real entrance, by day ----
  AT: [0, -4.7], RATIO: 1.8, WIDTH: 7.6,
  /** The man in yellow. */
  LEAD: {hair: 'red', skin: '#a8693e', c: '#dba51c', c2: '#c99a34', wear: 'dhoti', wide: 1.12, beard: true, tall: .5, legs: '#c99a34'},
  /** Body and skirt, without a hard edge anywhere that would be inked. */
  shapes(r) {
    if (r.gl.people_) return r.gl.people_;
    const spline = q => u => {
      let i = 0; while (i < q.length - 2 && q[i + 1][1] < u) i++;
      const [a, b, c, d] = [q[max(0, i - 1)], q[i], q[i + 1], q[min(q.length - 1, i + 2)]];
      const k = cl((u - b[1]) / (c[1] - b[1]), 0, 1), l = c[1] - b[1];
      const m = i ? (c[0] - a[0]) / (c[1] - a[1]) * l : c[0] - b[0];
      const n = i < q.length - 2 ? (d[0] - b[0]) / (d[1] - b[1]) * l : c[0] - b[0];
      return (2 * k ** 3 - 3 * k * k + 1) * b[0] + (k ** 3 - 2 * k * k + k) * m + (3 * k * k - 2 * k ** 3) * c[0] + (k ** 3 - k * k) * n;
    };
    const turned = q => { const at = spline(q), out = [[0, 0, -1]]; for (let i = 0; i <= 22; i++) { const y = i / 22, u = y ** .8, s = (at(min(1, u + .01)) - at(max(0, u - .01))) / (min(1, u + .01) - max(0, u - .01)); out.push([at(u), u, -s / hypot(1, s)]); } out.push([0, 1, 1]); return r.upload(r.limb(out)); };
    const turnedVert = (q, parity) => {
      const at = spline(q), prof = [[0, 0, -1]];
      for (let i = 0; i <= 22; i++) {
        const y = i / 22, u = y ** .8, s = (at(min(1, u + .01)) - at(max(0, u - .01))) / (min(1, u + .01) - max(0, u - .01));
        prof.push([at(u), u, -s / hypot(1, s)]);
      }
      prof.push([0, 1, 1]);
      const m = new Mesh(), stripes = 16, sub = (typeof LOOK !== 'undefined' && LOOK && !(typeof Gfx !== 'undefined' && Gfx.bootQuality === 'low')) ? 2 : 1, Q = stripes * sub;
      for (let i = 0; i < prof.length - 1; i++) for (let j = 0; j < Q; j++) {
        if ((floor(j / sub) & 1) !== parity) continue;
        for (const [p, s_] of [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]]) {
          const [rad, yy, up] = prof[i + p], b = 2 * PI * (j + s_) / Q - PI / stripes, k = sqrt(1 - up * up);
          m.v([rad * cos(b), yy, rad * sin(b)], [k * cos(b), up, k * sin(b)], [1, 1, 1]);
        }
      }
      return r.upload(m);
    };
    const turnedUV = (q, v0 = 0, v1 = 1, Q = 24) => {
      const at = spline(q), prof = [[0, 0, -1]];
      for (let i = 0; i <= 22; i++) {
        const y = i / 22, u = y ** .8, s = (at(min(1, u + .01)) - at(max(0, u - .01))) / (min(1, u + .01) - max(0, u - .01));
        prof.push([at(u), u, -s / hypot(1, s)]);
      }
      prof.push([0, 1, 1]);
      const m = new Mesh();
      for (let i = 0; i < prof.length - 1; i++) for (let j = 0; j < Q; j++) {
        for (const [p, s_] of [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]]) {
          const [rad, yy, up] = prof[i + p], uu = (j + s_) / Q, b = 2 * PI * uu - PI / 2, k = sqrt(1 - up * up);
          m.v([rad * cos(b), yy, rad * sin(b)], [k * cos(b), up, k * sin(b)], [1, 1, 1], 41, uu, mix(v0, v1, 1 - yy));
        }
      }
      return r.upload(m);
    };
    const TQ = [[.74, 0], [.76, .25], [.86, .5], [.97, .76], [.93, .86], [.72, .95], [.32, 1]];
    return r.gl.people_ = {
      torso: turned(TQ),
      torsoA: turnedVert(TQ, 0),
      torsoB: turnedVert(TQ, 1),
      pintuTorso: turnedUV(TQ, 0, 1, 24),
      skirt: turned([[.96, 0], [.97, .2], [.88, .6], [.80, .9], [.70, 1]]),
    };
  },
  /** Painted short dingy white cotton tee with Ujala neel blue + faint yellow stains, inner ribbed vest & jeans belt (material 41). */
  pintuTex(r) {
    if (r.gl.pintuTex_) return r.gl.pintuTex_;
    const gl = r.gl, c = document.createElement('canvas'); c.width = c.height = 512;
    const g = c.getContext('2d');
    const hemY = x => 388 - 14 * Math.exp(-(((x - 256) / 115) ** 2)); // slightly arched up in front
    // 1. Blue denim waistband (y = 482..512)
    g.fillStyle = '#36537a'; g.fillRect(0, 482, 512, 30);
    g.fillStyle = 'rgba(20,30,48,.18)'; g.fillRect(0, 482, 512, 3);
    g.strokeStyle = '#9aa0a8'; g.lineWidth = 1.5; g.setLineDash([6, 5]);
    g.beginPath(); g.moveTo(0, 492); g.lineTo(512, 492); g.stroke(); g.setLineDash([]);
    // 2. Inner white ribbed vest / baniyan (y = 370..442)
    g.fillStyle = '#eae7de'; g.fillRect(0, 368, 512, 76);
    for (let x = 0; x < 512; x += 6) {
      g.fillStyle = x % 12 === 0 ? 'rgba(130,126,116,.14)' : 'rgba(255,255,255,.16)';
      g.fillRect(x, 368, 2, 76);
    }
    // 3. Worn dark brown-black jeans belt (y = 442..482) with loops & buckle
    g.fillStyle = '#251b16'; g.fillRect(0, 442, 512, 40);
    g.fillStyle = 'rgba(255,235,205,.09)'; g.fillRect(0, 445, 512, 3);
    g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(0, 478, 512, 4);
    g.fillStyle = '#36537a'; for (const lx of [104, 198, 314, 408]) g.fillRect(lx - 5, 440, 10, 46);
    g.fillStyle = '#aeb3ba'; g.fillRect(238, 446, 36, 32);
    g.fillStyle = '#251b16'; g.fillRect(245, 452, 22, 20);
    g.fillStyle = '#c8ccd2'; g.fillRect(254, 452, 4, 20);
    // Drop shadow cast by short T-shirt hem onto the inner vest below
    g.fillStyle = 'rgba(40,36,30,.22)';
    g.beginPath(); g.moveTo(0, hemY(0) + 1);
    for (let x = 0; x <= 512; x += 8) g.lineTo(x, hemY(x) + 1);
    for (let x = 512; x >= 0; x -= 8) g.lineTo(x, hemY(x) + 11);
    g.closePath(); g.fill();
    // 4. Short, slightly dingy off-white cotton tee (clipped above hem)
    g.save();
    g.beginPath(); g.moveTo(0, 0); g.lineTo(512, 0);
    for (let x = 512; x >= 0; x -= 8) g.lineTo(x, hemY(x));
    g.closePath(); g.clip();
    g.fillStyle = '#e0ddd2'; g.fillRect(0, 0, 512, 400);
    // Subtle woven cotton grain
    for (let y = 0; y < 400; y += 2) {
      g.fillStyle = y % 4 === 0 ? 'rgba(120,114,102,.05)' : 'rgba(255,255,255,.04)';
      g.fillRect(0, y, 512, 1);
    }
    // Uneven light-blue Ujala neel wash stains
    const neel = [
      [112, 108, 62, .20], [392, 118, 72, .18], [218, 256, 68, .17], [326, 294, 58, .22],
      [64, 286, 56, .16], [448, 268, 66, .20], [164, 342, 48, .24], [292, 86, 54, .14],
    ];
    for (const [bx, by, br, ba] of neel) {
      const grad = g.createRadialGradient(bx, by, 4, bx, by, br);
      grad.addColorStop(0, `rgba(108,144,226,${ba})`);
      grad.addColorStop(1, 'rgba(108,144,226,0)');
      g.fillStyle = grad; g.fillRect(bx - br, by - br, br * 2, br * 2);
    }
    // Slight yellowish worn/dirty tone around collar, sides/underarms & lower front hem
    const yellow = [
      [256, 36, 98, .20], [128, 168, 66, .18], [384, 168, 66, .18],
      [252, 358, 92, .22], [184, 318, 64, .14], [328, 346, 60, .15], [48, 52, 74, .14],
    ];
    for (const [yx, yy, yr, ya] of yellow) {
      const grad = g.createRadialGradient(yx, yy, 6, yx, yy, yr);
      grad.addColorStop(0, `rgba(198,170,88,${ya})`);
      grad.addColorStop(1, 'rgba(198,170,88,0)');
      g.fillStyle = grad; g.fillRect(yx - yr, yy - yr, yr * 2, yr * 2);
    }
    // Small neat deterministic dotted texture across the tee
    for (let row = 0; row < 15; row++) {
      const y = 26 + row * 25;
      for (let col = 0; col < 18; col++) {
        const idx = row * 19 + col + 1, jx = (this.luck(idx * 3.1) - .5) * 9, jy = (this.luck(idx * 7.3) - .5) * 8;
        const x = ((col + (row & 1 ? .5 : 0)) * (512 / 18) + jx + 512) % 512;
        g.fillStyle = idx % 3 === 0 ? '#8c929e' : '#aeb1b8';
        g.beginPath(); g.arc(x, y + jy, idx % 4 === 0 ? 2.0 : 1.6, 0, PI * 2); g.fill();
      }
    }
    // Two clean horizontal lines wrapping 360° all the way around the tee
    g.fillStyle = '#2b364a';
    g.fillRect(0, 152, 512, 7);
    g.fillRect(0, 182, 512, 6);
    // Slightly yellowed/worn crew-neck collar rib at top
    g.fillStyle = '#d3ccb8'; g.fillRect(0, 0, 512, 22);
    g.fillStyle = 'rgba(120,104,68,.24)'; g.fillRect(0, 20, 512, 3);
    g.restore();
    // Soft curved hem seam line
    g.strokeStyle = 'rgba(105,98,84,.48)'; g.lineWidth = 2.5;
    g.beginPath(); g.moveTo(0, hemY(0) - 2);
    for (let x = 0; x <= 512; x += 8) g.lineTo(x, hemY(x) - 2);
    g.stroke();
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const ext = gl.getExtension('EXT_texture_filter_anisotropic');
    if (ext) gl.texParameteri(gl.TEXTURE_2D, ext.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    gl.bindTexture(gl.TEXTURE_2D, r.sheet);
    return r.gl.pintuTex_ = t;
  },
  /** Painted navy blue security guard uniform shirt with collar, placket, pockets, badges, epaulettes & duty belt (material 41). */
  guardTex(r) {
    if (r.gl.guardTex_) return r.gl.guardTex_;
    const gl = r.gl, c = document.createElement('canvas'); c.width = c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = '#24385c'; g.fillRect(0, 0, 512, 512);
    // Subtle woven fabric grain
    for (let y = 0; y < 468; y += 2) {
      g.fillStyle = y % 4 === 0 ? 'rgba(12,20,36,.06)' : 'rgba(180,200,235,.03)';
      g.fillRect(0, y, 512, 1);
    }
    // Dark navy collar band + crisp front V-notch at x = 256
    g.fillStyle = '#1a2a47'; g.fillRect(0, 0, 512, 26);
    g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(0, 26, 512, 3);
    g.fillStyle = '#94603a';
    g.beginPath(); g.moveTo(232, 0); g.lineTo(280, 0); g.lineTo(256, 36); g.closePath(); g.fill();
    g.fillStyle = '#1a2a47';
    g.beginPath(); g.moveTo(222, 20); g.lineTo(256, 40); g.lineTo(240, 56); g.lineTo(212, 34); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(290, 20); g.lineTo(256, 40); g.lineTo(272, 56); g.lineTo(300, 34); g.closePath(); g.fill();
    // Center button placket with 5 neat buttons
    g.fillStyle = '#1d2e4d'; g.fillRect(247, 36, 18, 432);
    g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(246, 36, 2, 432); g.fillRect(264, 36, 2, 432);
    for (const by of [92, 168, 244, 320, 396]) {
      g.fillStyle = '#101826'; g.beginPath(); g.arc(256, by, 4.8, 0, PI * 2); g.fill();
      g.fillStyle = '#5a6e92'; g.beginPath(); g.arc(254.5, by - 1.2, 1.8, 0, PI * 2); g.fill();
    }
    // Two chest flap pockets with seams & buttons
    for (const px of [186, 278]) {
      g.fillStyle = '#1f3152'; g.fillRect(px, 188, 48, 64);
      g.strokeStyle = 'rgba(10,16,28,.45)'; g.lineWidth = 2; g.strokeRect(px, 188, 48, 64);
      g.fillStyle = '#1a2a47'; g.fillRect(px - 1, 188, 50, 20);
      g.strokeStyle = 'rgba(10,16,28,.45)'; g.strokeRect(px - 1, 188, 50, 20);
      g.fillStyle = '#d4b04a'; g.beginPath(); g.arc(px + 24, 202, 3.2, 0, PI * 2); g.fill();
    }
    // Gold security shield crest above left chest pocket (cx = 302, cy = 152)
    g.fillStyle = '#e0ba4c';
    g.beginPath();
    g.moveTo(302, 128); g.lineTo(319, 134); g.lineTo(316, 158);
    g.lineTo(302, 174); g.lineTo(288, 158); g.lineTo(285, 134);
    g.closePath(); g.fill();
    g.fillStyle = '#1a2a47';
    g.beginPath();
    g.moveTo(302, 136); g.lineTo(312, 140); g.lineTo(310, 155);
    g.lineTo(302, 165); g.lineTo(294, 155); g.lineTo(292, 140);
    g.closePath(); g.fill();
    g.fillStyle = '#f2d36b'; g.beginPath(); g.arc(302, 150, 4.2, 0, PI * 2); g.fill();
    // Nameplate above right chest pocket
    g.fillStyle = '#141b28'; g.fillRect(188, 154, 46, 18);
    g.strokeStyle = '#c8ced8'; g.lineWidth = 2; g.strokeRect(188, 154, 46, 18);
    g.fillStyle = '#e6eaf0'; g.fillRect(194, 161, 34, 4);
    // Shoulder epaulettes at x = 128 (u = 0.25) and x = 384 (u = 0.75)
    for (const ex of [128, 384]) {
      g.fillStyle = '#16233b'; g.fillRect(ex - 20, 24, 40, 42);
      g.strokeStyle = '#0e1726'; g.lineWidth = 2; g.strokeRect(ex - 20, 24, 40, 42);
      g.fillStyle = '#e0ba4c';
      g.fillRect(ex - 16, 36, 32, 6);
      g.fillRect(ex - 16, 48, 32, 6);
      g.beginPath(); g.arc(ex, 29, 3.2, 0, PI * 2); g.fill();
    }
    // Black duty belt around bottom waist with brass/silver buckle
    g.fillStyle = '#15171d'; g.fillRect(0, 468, 512, 44);
    g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(0, 470, 512, 3);
    g.fillStyle = '#202634'; for (const lx of [104, 198, 314, 408]) g.fillRect(lx - 5, 466, 10, 46);
    g.fillStyle = '#c9b468'; g.fillRect(236, 472, 40, 34);
    g.fillStyle = '#15171d'; g.fillRect(243, 478, 26, 22);
    g.fillStyle = '#d9c57e'; g.fillRect(253, 478, 5, 22);
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const ext = gl.getExtension('EXT_texture_filter_anisotropic');
    if (ext) gl.texParameteri(gl.TEXTURE_2D, ext.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    gl.bindTexture(gl.TEXTURE_2D, r.sheet);
    return r.gl.guardTex_ = t;
  },
  /** Open dark olive biker leather jacket shell, lapels, collar & silver zipper tracks lying outside the striped T-shirt. */
  biker(r) {
    if (r.gl.biker_) return r.gl.biker_;
    const TQ = [[.74, 0], [.76, .25], [.86, .5], [.97, .76], [.93, .86], [.72, .95], [.32, 1]];
    const R = b => { const u = cl((b - .84) / .68, 0, 1); let i = 0; while (i < TQ.length - 2 && TQ[i + 1][1] < u) i++; return mix(TQ[i][0], TQ[i + 1][0], (u - TQ[i][1]) / (TQ[i + 1][1] - TQ[i][1])); };
    const f = (a, b) => .125 * R(b) * Math.sqrt(max(.02, 1 - (a / (.205 * R(b))) ** 2));
    const emit = (m, P, N, n, k) => {
      for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) {
        const c = [P(i, j), P(i, j + 1), P(i + 1, j + 1), P(i + 1, j)], ns = [N(i, j), N(i, j + 1), N(i + 1, j + 1), N(i + 1, j)];
        for (const t of [[0, 1, 2], [0, 2, 3], [2, 1, 0], [3, 2, 0]]) for (const z of t) m.v(c[z], ns[z], [1, 1, 1]);
      }
    };
    const strips = list => {
      const m = new Mesh();
      for (const [b0, b1, L, Q, out, back = false] of list) {
        const n = 10, k = 4;
        const P = (i, j) => { const b = mix(b0, b1, i / n), a = mix(L(b), Q(b), j / k); return [a, b, (back ? -1 : 1) * (f(a, b) + out) + .08 * max(0, b - 1.44)]; };
        const N = (i, j) => { const b = mix(b0, b1, i / n), a = mix(L(b), Q(b), j / k), l = hypot(a * 2.2, 1); return [a * 2.2 / l, 0, (back ? -1 : 1) / l]; };
        emit(m, P, N, n, k);
      }
      return r.upload(m);
    };
    const sm = new Mesh();
    // Wrap zipped dark olive biker jacket cleanly all 360° around the torso; plain blue tee peeks at the neckline above 1.47
    const gap = b => .068 * R(b);
    const phi0 = 0, phi1 = PI * 2;
    const rn = 10, rk = 20;
    emit(sm, (i, j) => {
      const b = mix(.84, 1.47, i / rn), u = mix(phi0, phi1, j / rk), rr = R(b);
      const ax = .205 * rr + .008, az = .125 * rr + .009;
      return [sin(u) * ax, b, cos(u) * az];
    }, (i, j) => {
      const u = mix(phi0, phi1, j / rk);
      return [sin(u), 0, cos(u)];
    }, rn, rk);
    const lapels = strips([-1, 1].map(s => [1.14, 1.47, b => s * (gap(b) - .002), b => s * (gap(b) + .056 * cl((b - 1.12) / .24, 0, 1) ** .85), .015]));
    const collar = strips([[1.44, 1.515, b => -.118 * R(b), b => .118 * R(b), .014, true], ...[-1, 1].map(s => [1.44, 1.51, b => s * gap(b), b => s * .118 * R(b), .014])]);
    const zips = strips([-1, 1].map(s => [.85, 1.42, b => s * (gap(b) - .004), b => s * (gap(b) + .006), .014]));
    return r.gl.biker_ = {f, R, shell: r.upload(sm), lapels, collar, zips};
  },
  /** Shirt, tie and lapels as thin pieces lying on the chest, in metres for somebody of usual width. f(a, b): how far out the chest is there. */
  suit(r) {
    if (r.gl.suit_) return r.gl.suit_; const R = b => { const q = [[.74, 0], [.76, .25], [.86, .5], [.97, .76], [.93, .86], [.72, .95], [.32, 1]], u = cl((b - .84) / .68, 0, 1); let i = 0; while (i < q.length - 2 && q[i + 1][1] < u) i++; return mix(q[i][0], q[i + 1][0], (u - q[i][1]) / (q[i + 1][1] - q[i][1])); }, f = (a, b) => .125 * R(b) * Math.sqrt(max(.02, 1 - (a / (.205 * R(b))) ** 2));
    const strips = list => { const m = new Mesh(); for (const [b0, b1, L, Q, out] of list) { const n = 10, k = 4, P = (i, j) => { const b = mix(b0, b1, i / n), a = mix(L(b), Q(b), j / k); return [a, b, f(a, b) + out + .16 * max(0, b - 1.42)]; /* Mesh.v turns the last one round */ }; for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const c = [P(i, j), P(i, j + 1), P(i + 1, j + 1), P(i + 1, j)]; for (const t of [[0, 1, 2], [0, 2, 3], [2, 1, 0], [3, 2, 0]]) for (const z of t) { const q = c[z], l = hypot(q[0] * 2.2, 1); m.v(q, [q[0] * 2.2 / l, 0, 1 / l], [1, 1, 1]); } } } return r.upload(m); };
    const open = b => .070 * max(0, (b - 1.075) / .415) ** .8, tie = b => b > 1.425 ? .013 + (b - 1.425) * .20 : min(.0115 + (1.425 - b) * .070, open(b) + .002), lap = b => .056 * cl((b - 1.07) / .25, 0, 1) ** .9, col = b => .040 - .10 * max(0, b - 1.40);
    return r.gl.suit_ = {f, shirt: strips([[1.075, 1.50, b => -open(b), open, .004]]), tie: strips([[1.08, 1.425, b => -tie(b), tie, .009], [1.425, 1.478, b => -tie(b), tie, .013]]), lapels: strips([-1, 1].map(s => [1.07, 1.325, b => s * (open(b) - .003), b => s * (open(b) + lap(b)), .010])), collar: strips([-1, 1].map(s => [1.338, 1.492, b => s * (open(b) - .003), b => s * (open(b) + col(b)), .012]))};
  },
  /** One of them at x, v on the ground y, looking along how.h, or else at the camera, which stands south of them. For the
   *  night of dawn.js they can lean, sing, shut their eyes, go barefoot and hold their hands as they like: arms(s) gives hand and elbow. */
  figure(r, x, y, v, p, how = {}) {
    const camDist = r.cam ? hypot(x - r.cam.eye[0], v + r.cam.eye[2]) : 0, lod = camDist > (typeof Gfx !== 'undefined' && Gfx.bootQuality === 'low' ? 10 : 14);
    const t = how.sit ? 1 : .95 + .10 * (p.tall ?? .5), floor = how.sit === 'floor', low = floor ? -.76 : how.sit ? -.42 : 0, h = how.h ?? PI, sn = sin(h), cs = cos(h), tilt = how.lean || 0, turn = how.face || 0, nod = how.nod || 0, at = (a, b, f) => { if (nod && b > 1.54) { const db = b - 1.54, cn = cos(nod), sn_ = sin(nod); [b, f] = [1.54 + db * cn - f * sn_, f * cn + db * sn_]; } if (turn && b > 1.55) [a, f] = [a * cos(turn) + f * sin(turn), f * cos(turn) - a * sin(turn)]; f += tilt * b; return [x + a * cs + f * sn, y + (b + low) * t, v - a * sn + f * cs]; }, c = colour(p.c), c2 = colour(p.c2 || p.c), skin = colour(p.skin), hair = p.grey ? [.33, .32, .33] : [.10, .08, .08], shoe = how.bare ? skin : p.shoes === 'sport' ? [.075, .08, .095] : p.shoes === 'formal' ? [.06, .06, .08] : [.16, .13, .12], sr1 = p.shoes === 'formal' ? .045 : p.shoes === 'sport' ? .054 : .05, sr2 = p.shoes === 'formal' ? .036 : p.shoes === 'sport' ? .046 : .045, w = p.wide || 1, dress = p.wear === 'saree' || p.she, legs = dress ? c.map(q => q * .86) : p.legs ? colour(p.legs) : [.23, .24, .30], orb = (a, b, f, rx, ry, col, rz = rx) => r.orb(...at(a, b, f), rx, ry, col, rz, h), dot = s => [x + s[0] * cs + s[2] * sn, y + s[1], v - s[0] * sn + s[2] * cs];
    if (how.legs) for (const s of [-1, 1]) { const [k, a, z] = how.legs(s).map(q => at(...q)); r.bar(at(s * .09, .92, 0), k, .080 * w, legs); r.bar(k, a, .066, legs); r.bar(a, z, sr1, shoe, sr2); }
    else if (floor) for (const s of [-1, 1]) { const k = dot([s * .16, .34, .32]); r.bar(dot([s * .10 * w, .10, .02]), k, .085 * w, legs); r.bar(k, dot([s * .14, .06, .52]), .066, legs); r.bar(dot([s * .14, .045, .48]), dot([s * .15, .035, .69]), sr1, shoe, sr2); }
    else if (how.sit) for (const s of [-1, 1]) { const k = dot([s * .11, .50, .42]); r.bar(dot([s * .09 * w, .50, 0]), k, .085 * w, legs); r.bar(k, dot([s * .10, .08, .45]), .066, legs); r.bar(dot([s * .10, .04, .40]), dot([s * .105, .03, .64]), sr1, shoe, sr2); }
    else if (how.go > .05) for (const s of [-1, 1]) { const g = how.gait * PI / .72, a = how.go * .34 * sin(g) * s, lift = how.go * max(0, cos(g) * s) * .08, knee = at(s * .095, .50, a * .55 + .05 * how.go); r.bar(at(s * .09, .92, 0), knee, .080 * w, legs); r.bar(knee, at(s * .10, .07 + lift, a - .02), .066, legs); r.bar(at(s * .1, .05 + lift, a - .07), at(s * .105, .04 + lift, a + .17), sr1, shoe, sr2); }
    else if (how.stamp) for (const s of [-1, 1]) { const k = s > 0 ? how.stamp : 0, knee = at(s * .10, .50 + .20 * k, .02 + .24 * k); r.bar(at(s * .09, .92, 0), knee, .078 * w, legs); r.bar(knee, at(s * .10, .07 + .26 * k, .10 * k), .066, legs); r.bar(at(s * .1, .05 + .26 * k, .10 * k - .05), at(s * .105, .04 + .32 * k, .10 * k + .18), sr1, shoe, sr2); }
    else for (const s of [-1, 1]) { r.bar(at(s * .09, .92, 0), at(s * .10, .07, 0), .078 * w, legs); r.bar(at(s * .1, .05, -.05), at(s * .105, .04, .18), sr1, shoe, sr2); }
    const gl = r.gl, isPTee = p.wear === 'pintuTee', isGShirt = p.wear === 'guardShirt', texShirt = isPTee || isGShirt;
    if (texShirt) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, isPTee ? this.pintuTex(r) : this.guardTex(r)); }
    if (!how.sit && (dress || p.wear === 'kurta' || p.wear === 'dhoti')) { const short = p.wear === 'kurta' && !p.she, lo = short ? .50 : .10, H = (1.06 - lo) * t, W = (short ? .205 : .225) * w, D = (short ? .138 : .168) * w, f = tilt * (lo - .84); r.put(this.shapes(r).skirt, [cs * W, 0, sn * W, 0, sn * tilt * H, H, -cs * tilt * H, 0, -sn * D, 0, cs * D, 0, x + sn * tilt * lo, y + lo * t, -(v + cs * tilt * lo), 1], [W * W, H * H, D * D], p.wear === 'dhoti' ? c2 : c); } else if (how.sit && dress) r.bar(dot([0, floor ? .12 : .50, floor ? .02 : -.02]), dot([0, floor ? .20 : .47, floor ? .30 : .45]), .175 * w, c, .10);
    { const H = .68 * t, W = .205 * w, D = .125 * w, sh = this.shapes(r), tm = [cs * W, 0, sn * W, 0, sn * tilt * H, H, -cs * tilt * H, 0, -sn * D, 0, cs * D, 0, x + sn * tilt * .84, y + (.84 + low) * t, -(v + cs * tilt * .84), 1]; if (p.stripes) { r.put(sh.torsoA, tm, [W * W, H * H, D * D], c); r.put(sh.torsoB, tm, [W * W, H * H, D * D], c2); } else r.put(texShirt ? sh.pintuTorso : sh.torso, tm, [W * W, H * H, D * D], c); }
    if (texShirt) gl.bindTexture(gl.TEXTURE_2D, r.sheet);
    if (p.jacket) {
      const B = this.biker(r), jc = colour(p.jacket), lay = (mesh, col) => r.put(mesh, [cs * w, 0, sn * w, 0, sn * tilt, t, -cs * tilt, 0, -sn * w, 0, cs * w, 0, x, y + low * t, -v, 1], [1, 1, 1], col);
      lay(B.shell, jc); lay(B.lapels, jc.map(q => q * .78)); lay(B.collar, jc.map(q => q * .86)); lay(B.zips, [.68, .71, .73]);
      if (!lod) {
        r.bar(at(-.105 * w, 1.32, B.f(-.105, 1.32) * w + .014), at(-.165 * w, 1.29, B.f(-.165, 1.29) * w + .014), .004, [.70, .73, .75]);
        for (const s of [-1, 1]) orb(s * .10 * w, 1.41, B.f(.10, 1.41) * w + .018, .0055, .0055, [.72, .75, .78], .003);
      }
    }
    if (p.belly) { orb(0, 1.03, .055, .212 * w, .215, c, .185 * w); orb(0, 1.585, .030, .092, .055, skin, .090); } // a good deal of him
    if (p.chubby) orb(0, 1.03, .035, .178 * w, .155, c, .148 * w);
    if (p.tuck && !how.sit && !lod) r.orb(...at(0, .86, .005), .162 * w, .026, [.18, .14, .11], .108 * w, h);
    if (p.wear === 'saree') { r.bar(at(.15, 1.44, .05), at(-.12 * w, 1.02, .115 * w), .070, c2, .032); }
    r.bar(at(0, 1.40, 0), at(0, 1.56, .01), .05, skin); orb(0, 1.66, .015, p.belly ? .112 : .098, .125, skin, .105); if (!lod) { if (how.shut) for (const s of [-1, 1]) r.bar(at(s * .022, 1.671, .116), at(s * .050, 1.673, .108), .0042, [.10, .06, .05]); else if (how.squint && !how.dark) for (const s of [-1, 1]) { r.bar(at(s * .021, 1.672, .115), at(s * .036, 1.680, .114), .0044, [.10, .07, .06]); r.bar(at(s * .036, 1.680, .114), at(s * .051, 1.672, .108), .0044, [.10, .07, .06]); } else if (!how.dark) for (const s of [-1, 1]) orb(s * .036, 1.675, .112, .011, .013, [.08, .06, .06]); }
    if (how.pass && !lod) { for (const s of [-1, 1]) r.bar(at(s * .075, 1.42, .085), at(s * .012, 1.13, .128 * w + .012), .009, [.14, .27, .55]); r.cube(...at(0, 1.06, .128 * w + .014), .07, .095, .012, h, [.93, .94, .92]); } // the card everybody wears who works here
    if (how.stain > .05) {
      const sk = cl(how.stain, 0, 1), sc = how.stainCol || [.24, .13, .06], cz = .130 * w + (p.belly ? .070 : p.chubby ? .035 : .018);
      orb(.02 * w, 1.24, cz, .068 * w * sk, .092 * sk, sc, .022);
      orb(-.045 * w, 1.17, cz - .005, .042 * w * sk, .054 * sk, sc.map(q => q * .86), .018);
    }
    // Hair, or what covers it
    const cap = (k = 1, col = hair) => orb(0, 1.705, -.015, .106 * k, .10 * k, col, .112 * k); if (p.cap) { const cc = colour(p.cap); cap(1.06, cc); r.bar(at(-.108, 1.730, .02), at(.108, 1.730, .02), .010, [.78, .66, .26]); r.cube(...at(0, 1.716, .092), .168, .016, .108, h, cc.map(q => q * .68)); } else if (p.hair === 'bald') for (const s of [-1, 1]) orb(s * .088, 1.655, -.02, .022, .042, hair, .055); else if (p.hair === 'red') { cap(1.10, [.66, .13, .10]); if (!lod) { r.bar(at(-.105, 1.69, .06), at(.105, 1.72, .06), .022, [.56, .10, .08]); orb(.115, 1.66, -.03, .034, .030, [.60, .11, .09]); r.bar(at(.12, 1.65, -.04), at(.15, 1.50, -.05), .020, [.60, .11, .09]); } }
    else if (p.hair === 'scarf') { orb(0, 1.675, -.022, .122, .142, c2, .118); r.bar(at(-.02, 1.54, .02), at(.02, 1.42, .03), .118, c2, .09); } else cap(p.hair === 'yours' ? 1.06 : p.hair === 'spiky' ? .985 : 1); if (p.hair === 'spiky' && !lod) for (let i = 0; i < 11; i++) { const a = i * 2.4, q = .072 * Math.sqrt((i + .4) / 11); r.bar(at(sin(a) * q, 1.775, .012 + cos(a) * q), at(sin(a) * q * 1.5, 1.826 - q * .25, .034 + cos(a) * q * 1.4), .019, hair, .003); }
    if (p.glasses && !lod) for (const s of [-1, 1]) { const pale = [.78, .85, .88]; for (const b of [1.660, 1.695]) r.bar(at(s * .014, b, .127), at(s * .064, b, .119), .0026, pale); for (const a of [.014, .064]) r.bar(at(s * a, 1.660, .127 - (a > .03 ? .008 : 0)), at(s * a, 1.695, .127 - (a > .03 ? .008 : 0)), .0026, pale); r.bar(at(s * .064, 1.685, .119), at(s * .10, 1.682, .01), .0026, pale); if (s > 0) r.bar(at(-.014, 1.684, .128), at(.014, 1.684, .128), .0026, pale); }
    if (p.roundGlasses && !lod) {
      const rim = [.15, .14, .16];
      for (const s of [-1, 1]) {
        const cx = s * .038, cy = 1.676, cz = .123, rx = .023, ry = .022;
        for (let i = 0; i < 8; i++) {
          const a0 = i * PI / 4, a1 = (i + 1) * PI / 4;
          r.bar(at(cx + cos(a0) * rx, cy + sin(a0) * ry, cz - abs(cos(a0)) * .003), at(cx + cos(a1) * rx, cy + sin(a1) * ry, cz - abs(cos(a1)) * .003), .0025, rim);
        }
        r.bar(at(s * .061, 1.678, .120), at(s * .099, 1.680, .010), .0025, rim);
      }
      r.bar(at(-.015, 1.678, .124), at(.015, 1.678, .124), .0025, rim);
    }
    if (p.shirt) { // a blazer: buttoned once, lapels with a notch, below it the shirt and the tie
      const S = this.suit(r), dark = c.map(q => q * .74), lay = (mesh, col) => r.put(mesh, [cs * w, 0, sn * w, 0, sn * tilt, t, -cs * tilt, 0, -sn * w, 0, cs * w, 0, x, y + low * t, -v, 1], [1, 1, 1], col); lay(S.shirt, colour(p.shirt)); lay(S.tie, colour(p.tie)); lay(S.lapels, dark); lay(S.collar, c.map(q => q * .86));
      if (!lod) {
        for (let i = 0; i < 9; i++) for (const a of i % 2 ? [-.0085, .0085] : [0]) { const b = 1.415 - i * .031; if (b < 1.15 && a) continue; r.orb(...at(a * w, b, (S.f(a, b) + .0115) * w), .0034, .0040, [.93, .95, .98], .0022, h); }
        for (const s of [-1, 1]) r.bar(at(s * .058, 1.515, .045), at(s * .020, 1.452, .108 * w), .017, colour(p.shirt), .009);
        for (const b of [1.045, .955]) orb(0, b, S.f(0, b) * w + .006, .0095, .0105, [.13, .13, .15], .006); r.bar(at(.003, 1.085, S.f(0, 1.085) * w + .003), at(.012, .86, S.f(.012, .86) * w + .003), .0028, dark); r.bar(at(.072 * w, 1.262, S.f(.072, 1.262) * w + .003), at(.120 * w, 1.272, S.f(.120, 1.272) * w + .003), .0040, dark);
      }
      if (!how.sit) { const lo = .70, H = .34 * t, W = .212 * w, D = .134 * w; r.put(this.shapes(r).skirt, [cs * W, 0, sn * W, 0, 0, H, 0, 0, -sn * D, 0, cs * D, 0, x + sn * tilt * lo, y + lo * t, -(v + cs * tilt * lo), 1], [W * W, H * H, D * D], c); if (!lod) for (const s of [-1, 1]) r.bar(at(s * .10 * w, .905, .128 * w), at(s * .165 * w, .915, .094 * w), .010, dark, .004); }
    }
    if (p.hair === 'long' || p.hair === 'hers') { const l = p.hair === 'hers' ? 1.00 : 1.32; r.bar(at(0, 1.72, -.05), at(0, l, -.10), .115, hair, .055); for (const s of [-1, 1]) r.bar(at(s * .088, 1.72, .02), at(s * .105, l + .04, .05), .034, hair, .040); if (p.hair === 'hers' && !lod) { r.bar(at(.045, 1.76, .085), at(.055, l + .02, .135), .036, hair, .022); r.bar(at(-.075, 1.75, .075), at(-.085, l, .130), .026, hair, .022); } }
    if (p.hair === 'bun') orb(0, 1.80, -.055, .052, .046, hair); if (p.hair === 'plait') { r.bar(at(.075, 1.68, -.03), at(.120, 1.42, .06), .030, hair); r.bar(at(.120, 1.42, .06), at(.115, 1.10, .115), .026, hair, .020); if (!lod) orb(.115, 1.09, .115, .022, .020, [.70, .20, .15]); } if (p.hair === 'curly' && !lod) for (let i = 0; i < 7; i++) { const a = PI * i / 6; orb(cos(a) * .088, 1.715 + sin(a) * .066, .012, .040, .038, hair); } if (p.beard) orb(0, 1.578, .036, .070, .046, hair, .078); else if (p.moustache) r.bar(at(-.038, 1.622, .104), at(.038, 1.622, .104), .0095, hair); if (how.mouth > .03 && !lod) orb(0, 1.612 - .012 * how.mouth, p.beard ? .108 : .101, .013 + .010 * how.mouth, .005 + .030 * how.mouth, [.045, .012, .012], .016);
    if (how.dark) { const ink = [.012, .012, .016]; for (const s of [-1, 1]) { orb(s * .042, 1.677, .108, .035, .033, ink, .016); r.bar(at(s * .072, 1.682, .098), at(s * .102, 1.684, .01), .006, ink); } r.bar(at(-.02, 1.682, .120), at(.02, 1.682, .120), .006, ink); }
    // Arms: hanging, or the hands on the knees
    for (const s of [-1, 1]) { const slv = p.jacket ? colour(p.jacket) : c, full = !!p.jacket || p.wear === 'coat', tightTee = p.wear === 'pintuTee'; const own = how.arms?.(s); if (own) { const [ha, el] = own.map(q => at(...q)), sh = at(s * .175 * w, 1.41, 0), wrist = el.map((q, i) => mix(q, ha[i], .55)); if (tightTee) { const slvEnd = sh.map((q, i) => mix(q, el[i], .48)); r.bar(sh, slvEnd, .048, slv); r.bar(slvEnd, el, .043, skin); r.bar(el, wrist, .040, skin); } else { r.bar(sh, el, .054, slv); r.bar(el, wrist, .046, full ? slv : c); } r.bar(wrist, ha, .034, skin); r.orb(...ha, .032, .058, skin, .040, h); continue; } if (how.hand && s === how.hand[3]) { const [a, b, f] = how.hand, sh = at(s * .175 * w, 1.41, 0), to = [a, b, f], mid = sh.map((q, i) => mix(q, to[i], .5) + (i === 1 ? -.02 : i === 0 ? -s * .05 : 0)); r.bar(sh, mid, .054, slv); r.bar(mid, to, .046, slv); r.orb(...to, .056, .032, skin, .050); for (let i = -1; i < 2; i++) r.bar([to[0] + i * .026, to[1], to[2] - .02], [to[0] + i * .030, to[1] - .035, to[2] - .062], .012, skin); continue; } const sw = how.go > .05 && !how.sit ? -s * .17 * how.go * sin(how.gait * PI / .72) : 0, sh = at(s * .175 * w, 1.41, 0), el = floor ? at(s * (.24 * w), 1.15, .10) : at(s * (.27 * w), 1.10, -.03 + sw * .4), ha = floor ? dot([s * .16, .40, .33]) : how.sit ? dot([s * .12, .585, .33]) : at(s * .27 * w, .82 + abs(sw) * .1, .02 + sw); if (tightTee) { const slvEnd = sh.map((q, i) => mix(q, el[i], .48)); r.bar(sh, slvEnd, .048, slv); r.bar(slvEnd, el, .043, skin); } else if (!p.jacket && p.stripes) { const mid = sh.map((q, i) => mix(q, el[i], .52)); r.bar(sh, mid, .054, c); r.bar(mid, el, .052, c2); } else r.bar(sh, el, .054, slv); r.bar(el, ha, .040, full ? slv : skin); if (p.jacket && !lod) { const q = k => el.map((z, i) => mix(z, ha[i], k)); r.bar(q(.84), q(.94), .0415, slv.map(z => z * .72)); } if (p.shirt) { const q = k => el.map((z, i) => mix(z, ha[i], k)); r.bar(q(.80), q(.93), .0405, colour(p.shirt)); } r.orb(...ha, .045, .045, skin); }
  },
  chair(r, x, y, v) { const wood = [.42, .22, .12], dark = [.27, .14, .08]; r.cube(x, y + .40, v - .03, .46, .05, .46, 0, wood); r.cube(x, y + .62, v + .20, .44, .34, .035, 0, wood); for (const a of [-1, 1]) { r.cube(x + a * .20, y, v - .23, .04, .40, .04, 0, dark); r.cube(x + a * .20, y, v + .20, .04, .96, .04, 0, dark); } },
  /** All of them: ten on chairs with a red carpet before them, behind them three rows, each a step higher. */
  pintuTaken() { return typeof Endings !== 'undefined' && Endings.isPintuTaken(); },
  group(r, year, now) {
    const i = year - this.FROM, last = i === this.N - 1, luck = n => this.luck(year * 1.7 + n), [X, V] = this.AT, lead = this.LEAD; r.rise = 0; const side = (a, b) => a.slot - b.slot, W = .68;
    const here = this.all().filter(p => p.from <= year && p.to >= year && p.taken !== year).slice(0, 38), tall = here.slice().sort((a, b) => b.tall - a.tall), rows = [tall.slice(0, 9), tall.slice(9, 20), tall.slice(20, 29)].map(q => q.sort(side)), sit = tall.slice(29).sort(side), badge = p => ({pass: p.slot < .62});
    r.cube(X, .012, V - .52, 7.5, .012, 1.05, 0, [.70, .10, .12]); r.cube(X, 0, V + 1.52, 7.6, .30, .62, 0, [.36, .38, .37]); r.cube(X, 0, V + 2.16, 7.6, .58, .66, 0, [.32, .34, .33]);
    rows[0].forEach((p, j) => this.figure(r, X + (j - 4) * .66 + .10 * (luck(j) - .5), .58, V + 2.12, p, badge(p))); rows[1].forEach((p, j) => this.figure(r, X + (j - 5) * .64 + .08 * (luck(j + 30) - .5), .30, V + 1.46, p, badge(p)));
    const cx = X + W / 2, seat = j => X + (j - 4.5) * W; [-4, -3, -2, -1, 0, 2, 3, 4, 5].forEach((k, j) => rows[2][j] && this.figure(r, X + (k - .5) * W + .06 * (luck(j + 20) - .5), 0, V + .82, rows[2][j], badge(rows[2][j]))); let n = 0; for (let j = 0; j < 10; j++) { this.chair(r, seat(j), 0, V); if (j !== 5 && sit[n]) this.figure(r, seat(j), 0, V, sit[n++], {sit: true}); }
    const pt = last && this.pintuTaken(), empty = last && !now && !pt; this.figure(r, cx - .30, 0, V + .47, lead, {hand: empty ? [cx - .10, .975, V + .20, -1] : [cx - .135, 1.105, V - .045, -1]}); // he is in every one of them, and no year older
    const one = pt ? this.PINTU_LOOK : last ? this.YOU_LOOK : this.all().find(p => p.taken === year); if (!empty) this.figure(r, cx, 0, V, one, {sit: true, dark: pt || !last || now > 3}); this.head = [cx, 1.24, V - .06];
  },
  /** The picture itself. It is drawn where the game is about to be drawn, and taken from there at once. */
  shoot(year, now) {
    const s = Own.scene, gl = s.gl, W = gl.canvas.width, H = gl.canvas.height, w = min(W, H * this.RATIO), h = w / this.RATIO, D = 7.4, half = this.WIDTH / 2 / this.RATIO, fov = 2 * Math.atan(half * H / h / D), [X, V] = this.AT, cam = Renderer.camera(X, 1.50, V - D, 0, .0, fov, W / H, 0, 0, 5.2, 420), keep = [Haunt.give, Haunt.daze], noon = Sky.now(true); cam.look = [X, V]; /* it begins behind the porch's pillars, so that none of them stands in the picture */ Sky.day = {...noon, sun: [noon.sun[0] * .6, noon.sun[1], abs(noon.sun[2])]}; // the sun behind whoever takes it
    Haunt.give = (gl, u) => { for (const k of ['dread', 'cut', 'fire', 'blue', 'red', 'her', 'guide']) if (u[k]) gl.uniform4f(u[k], 0, k === 'dread' ? 1 : 0, 0, 0); }; Haunt.daze = () => null; try { s.draw(cam, W, H, {people: r => this.group(r, year, now), codes: false, day: true, mist: .004, hide: o => o.m === 'jeep'}); } finally { [Haunt.give, Haunt.daze] = keep; Sky.day = noon; }
    const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 1280; c.height = round(1280 / this.RATIO); g.drawImage(gl.canvas, (W - w) / 2, (H - h) / 2, w, h, 0, 0, c.width, c.height); const m = cam.vp, [a, b, d] = this.head, q = [0, 1, 3].map(j => m[j] * a + m[4 + j] * b - m[8 + j] * d + m[12 + j]); c.head = [((q[0] / q[2]) * W / w + 1) / 2 * c.width, (1 - (q[1] / q[2]) * H / h) / 2 * c.height, .15 * c.width / this.WIDTH]; return c;
  },
  /** On its card, with what is printed below, and as old as it is. */
  paint(year) {
    const {W, H} = this, i = year - this.FROM, last = i === this.N - 1, now = last ? (this.pintuTaken() ? 4 : this.now) : 0, take = n => { const key = `${year}-${n}`, q = this.shots.get(key) || this.shoot(year, n); this.shots.set(key, q); return q; }, shot = take(now > 2 ? now : 0), c = document.createElement('canvas'), g = c.getContext('2d'), M = 30, h = (W - 2 * M) / this.RATIO, k = (W - 2 * M) / shot.width; c.width = W; c.height = H; g.fillStyle = '#e6dcc4'; g.fillRect(0, 0, W, H); g.filter = 'saturate(.82) brightness(.90)'; g.drawImage(shot, M, M, W - 2 * M, h); if (now && now < 3) { g.globalAlpha = this.SHOWN[now]; g.drawImage(take(3), M, M, W - 2 * M, h); g.globalAlpha = 1; } g.filter = 'none';
    if (now && now < 3) { // who it is can't be made out yet: the face is only a few soft spots of colour
      const [a, b, r] = take(3).head, x = M + a * k, y = M + b * k, z = r * k * 1.5, few = document.createElement('canvas'), f = few.getContext('2d'), n = document.createElement('canvas'), q = n.getContext('2d'); few.width = few.height = now > 1 ? 5 : 4; f.imageSmoothingQuality = 'high'; f.drawImage(c, x - z, y - z, 2 * z, 2 * z, 0, 0, few.width, few.height); n.width = n.height = 128; q.imageSmoothingQuality = 'high'; q.drawImage(few, 0, 0, 128, 128);
      const m = q.createRadialGradient(64, 64, 34, 64, 64, 63); m.addColorStop(0, '#000'); m.addColorStop(1, 'transparent'); q.globalCompositeOperation = 'destination-in'; q.fillStyle = m; q.fillRect(0, 0, 128, 128); g.drawImage(n, x - z, y - z, 2 * z, 2 * z);
    }
    const age = 1 - i / (this.N - 1); g.globalCompositeOperation = 'color'; g.fillStyle = `rgba(165,125,75,${(.05 + .55 * age).toFixed(2)})`; g.fillRect(M, M, W - 2 * M, h); g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgba(214,184,132,${(.10 + .50 * age).toFixed(2)})`; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; g.strokeStyle = '#2a2320'; g.lineWidth = 2.5; g.strokeRect(M, M, W - 2 * M, h);
    g.fillStyle = '#3a2a22'; g.font = `600 ${round((H - h - M) * .52)}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(`${Trap.twist('XIELIT Agartala')}, ${year}`, W / 2, (H + h + M) / 2 + 3); return c;
  },
  /** They stand in front of this year's and look at it. */
  tick(w) { this.prepare(w); if (w.f !== 2 || Haunt.frozen || Haunt.her || Trap.hide || Trap.line > 0) return; const q = this.place().at(-1); if (!q || q.i !== this.N - 1 || w.v > q.v || hypot(q.x - w.x, q.v - w.v) > 2.7 || this.told > this.now || abs(ang(atan2(q.x - w.x, q.v - w.v) - w.h)) > .3 /* the sofa before it hides nothing */) return; Trap.say(...[['One chair is empty.'], ['That chair was empty, wasn’t it?'], ['That’s my jacket.'], ['That’s me.', .8, '…When did they take this?'], ['I don’t have glasses like that.']][this.now]); this.told = this.now + 1; },
  draw(r) {
    const w = Haunt.w; if (w.f !== 2) return; const gl = r.gl, {u} = r.lit, wide = this.WIDE, high = wide * this.H / this.W; r.rise = 0; for (const q of this.place()) {
      if (hypot(q.x - w.x, q.v - w.v) > 14) continue; const n = [sin(q.r), cos(q.r)], x = q.x + n[0] * .012, v = q.v + n[1] * .012, wood = [.20, .11, .06]; for (const s of [-1, 1]) { const d = s * (wide / 2 + .026); r.cube(x, q.y + s * (high / 2 + .012) - .014, v, wide + .08, .028, .030, q.r, wood); r.cube(x + d * n[1], q.y - high / 2 - .026, v - d * n[0], .028, high + .052, .030, q.r, wood); }
      const t = this.tex.get(this.key(q)) || this.tex.get(q.shown) || this.tex.get(`${q.year}`); if (!t) continue; if (this.tex.has(this.key(q))) q.shown = this.key(q); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniformMatrix4fv(u.model, false, matrixOf(x, q.y, v, q.r, 0, 0, [wide, high, 1])); gl.uniform3f(u.stretch, 1, 1, 1); gl.uniform4f(u.paint, 0, 0, 0, 0); gl.bindVertexArray(r.quad.vao); gl.drawArrays(gl.TRIANGLES, 0, r.quad.n); gl.bindTexture(gl.TEXTURE_2D, r.sheet);
    }
  },
  key(q) { return `${q.year}${q.i === this.N - 1 ? this.now : ''}${Glass.dead ? 'x' : ''}${q.i === this.N - 1 && this.pintuTaken() ? 'P' : ''}`; },
  /** One after the other, from the floor below on, so that nothing stutters and all hang there when they come in. */
  prepare(w) {
    if (!w.f || Haunt.frozen || performance.now() - (this.last_ || 0) < (w.f === 2 ? 30 : 400)) return; const gl = Own.scene?.gl; if (!gl || !gl.canvas.width) return; if (this.gl !== gl) { this.gl = gl; this.tex.clear(); } const q = this.place().find(q => !this.tex.has(this.key(q))); if (!q) return; this.last_ = performance.now();
    const c = this.paint(q.year), t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); const x = gl.getExtension('EXT_texture_filter_anisotropic'); if (x) gl.texParameteri(gl.TEXTURE_2D, x.TEXTURE_MAX_ANISOTROPY_EXT, 8); this.tex.set(this.key(q), t);
  },
};
