'use strict';
// What stands on the board in the lobby after midnight: RUN, pushed there with bare fingers, still wet. The board is clean when
// somebody passes it for the first time. When they come back it says RU, and the last letter is being written. In the morning it's gone.
// This file is also its own worker: there it works out how thick the blood lies everywhere, away from the page.
const Blood = (() => {
  const {sin, cos, abs, min, max, hypot, floor, sqrt, exp, PI, atan2} = Math, W = 2.6, H = 1.7, PX = 600, X = W * PX | 0, Y = H * PX | 0, cl = (n, a = 0, b = 1) => min(b, max(a, n)), mix = (a, b, t) => a + (b - a) * t;
  // ---- How thick it lies ----
  function paint() {
    const T = new Float32Array(X * Y), who = new Uint8Array(X * Y), when = new Uint8Array(X * Y), dice = new Float32Array(65536); let id = 0; for (let i = 0; i < 65536; i++) { const q = sin(i * 127.1 + 311.7) * 43758.5453; dice[i] = q - floor(q); }
    const luck = n => dice[(n * 7919 | 0) & 65535], noise = (x, y) => { const i = floor(x), j = floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const a = (i & 255) + ((j & 255) << 8), b = (i + 1 & 255) + ((j & 255) << 8), c = (i & 255) + ((j + 1 & 255) << 8), d = (i + 1 & 255) + ((j + 1 & 255) << 8); return mix(mix(dice[a], dice[b], u), mix(dice[c], dice[d], u), v); };
    let from_ = 0, took = 0; const lay = (x, y, h, wipe, t = 0) => { x |= 0; y |= 0; if (x < 2 || y < 2 || x > X - 3 || y > Y - 3) return; const k = x + y * X; if (who[k] !== id) { who[k] = id; if (wipe) T[k] *= wipe; } if (h > T[k]) { T[k] = h; when[k] = t; } };
    /** Fingers pulled along [p] (metres from the middle, y up): each leaves a thin, streaky film, a thick rim at both sides and what it pushed before it at the end. [tracks]: [to the side, half as wide], in metres. */
    const pull = (p, tracks, {dry = 2, film = 1, pool = 1, rim = 1} = {}) => {
      const seed = ++id * 17.3, q = [], P = p.map(([x, y]) => [(x + W / 2) * PX, (H / 2 - y) * PX]); let L = 0;
      for (let i = 0; i < P.length - 1; i++) { const a = P[max(0, i - 1)], b = P[i], c = P[i + 1], d = P[min(P.length - 1, i + 2)], n = Math.ceil(hypot(c[0] - b[0], c[1] - b[1]) / .55); for (let k = 0; k < n; k++) { const t = k / n, f = j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3); const z = [f(0) + 5 * (noise(q.length / 90, seed) - .5), f(1) + 5 * (noise(q.length / 80, seed + 9) - .5), 0]; if (q.length) L += hypot(z[0] - q.at(-1)[0], z[1] - q.at(-1)[1]); z[2] = L; q.push(z); } }
      tracks.forEach(([o, w0], n) => { const w = w0 * PX, late = luck(seed + n) * w * 1.6, early = luck(seed + n * 3 + 1) * w * 1.8, z = seed + n * 31; for (let i = 1; i < q.length; i++) {
        const [x, y, s_] = q[i], a = q[max(0, i - 4)], b = q[min(q.length - 1, i + 4)], l = hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, s = s_ - late, e = L - early - s_; if (s < -w || e < -w) continue; const k = s_ / L, near = min(s, e), R = w * (.62 + .78 * noise(s_ / 58, z)) * (1 - .22 * k), c = o * PX * (1 + .5 * (noise(s_ / 90, z + 2) - .5)) + w * 1.1 * (noise(s_ / 75, z + 5) - .5);
        for (let j = -R - 1; j <= R + 1; j += .55) { const u = j / R, rag = noise(z + u * 1.6, 3) * .95 + noise(z + u * 5, 9) * .22, stop = near + w * (.95 - rag * 1.1 - .75 * u * u), edge = abs(u) + .42 * (noise(s_ / 24, z + (u > 0 ? 4 : 1)) - .62) + .26 * (noise(s_ / 7, z + u * 3) - .5), in_ = cl((1 - edge) * R / 1.4) * cl(stop / 2.5); if (!in_) continue;
          const streak = noise(z + u * 4.6, s_ / 170) * .65 + noise(z + u * 13, s_ / 70) * .35, gone = dry < 1 && noise(z + u * 9, s_ / 34) < (k - dry) * 1.7; if (gone) continue;
          const px = x + nx * (c + j), py = y + ny * (c + j), patch = noise(px / 42 + 11, py / 42), qx = px * .83 + py * .56 + 14 * noise(px / 19, py / 19), qy = py * .83 - px * .56 + 14 * noise(px / 17 + 70, py / 17), clot = cl((noise(qx / 27 + 50, qy / 33) * .70 + noise(qx / 9, qy / 9 + 30) * .30 - .585) * 5) * rim, thin = film * (.012 + (.10 + .55 * cl((streak - .50) * 3)) * cl((patch - .30) * 2.6)), side = max(clot * .95, rim * exp(-(((edge - .76) / .22) ** 2)) * cl(1.75 * noise(s_ / 34, z + (u > 0 ? 7 : 3)) - .28, .10, 1.15) * (.75 + .5 * noise(px / 6, py / 6))), end = pool * exp(-((e / (w * .75)) ** 2)) * (.65 + .5 * noise(x / 13, y / 13)), start = pool * .75 * exp(-((s / (w * .55)) ** 2)) * (.6 + .6 * noise(x / 11, y / 11 + 9)); lay(px, py, max(thin, side, end, start) * in_, .30, from_ + took * k); } } });
    };
    /** A drop: thicker at its rim, never quite round. */
    const drop = (x, y, r, h = 1, sx = 1, turn = 0, t = 0) => { id = id % 250 + 1; const cx = (x + W / 2) * PX, cy = (H / 2 - y) * PX, R = r * PX, z = luck(cx + cy * 3) * 90, c = cos(turn), s = sin(turn), B = R * 1.4 * max(1, sx) + 2; for (let j = -B; j <= B; j++) for (let i = -B; i <= B; i++) { const a = (i * c + j * s) / sx, b = -i * s + j * c, d = hypot(a, b) / R / (.80 + .42 * noise(z + 1.4 * cos(atan2(b, a)) + 5, z + 1.4 * sin(atan2(b, a)) + 5)), in_ = cl((1 - d) * R / 1.6); if (in_) lay(cx + i, cy + j, h * (.62 + .38 * exp(-(((d - .72) / .22) ** 2))) * in_, 0, t); } };
    /** Thrown: a drop with a tail, thinner and thinner, and a last small one. */
    const fling = (x, y, r, turn, far) => { drop(x, y, r, 1, 1.25, -turn); for (let k = 0; k < 26; k++) { const t = k / 26, l = r * .8 + far * t; drop(x + cos(turn) * l, y + sin(turn) * l + .004 * sin(t * 5 + x * 40), max(.0011, r * .34 * (1 - t) ** 1.2), .85 - .5 * t); } if (luck(x * 991) > .4) drop(x + cos(turn) * far * 1.25, y + sin(turn) * far * 1.25, r * .28, .8, 1.5, -turn); };
    // Thrown at it first: heavy at the top right, a few on the other side
    const burst = (x, y, n, wide, big) => { for (let i = 0; i < n; i++) { const a = luck(i * 1.31 + x * 7) * 2 * PI, d = wide * luck(i * 2.17 + y * 5) ** 1.4, r = .0022 + big * luck(i * 3.7 + x) ** 3.2; const px = x + cos(a) * d * 1.3, py = y + sin(a) * d * .8; luck(i * 5.3) > .55 && r > .005 && r < .017 ? fling(px, py, r, a, r * (2 + 4 * luck(i * 6.1))) : drop(px, py, r, .75 + .25 * luck(i * 8.3), 1 + .5 * luck(i * 9.1), a); } };
    pull([[.62, .62], [.80, .55], [1.02, .57]], [[-.03, .016], [.012, .020], [.055, .013]], {dry: .30, film: .8, pool: .2, rim: .5}); burst(.74, .58, 70, .26, .040); burst(1.02, .45, 34, .17, .026); burst(-.98, .30, 22, .18, .013); burst(0, -.05, 60, .95, .006); drop(.72, .60, .042); drop(.765, .565, .030); drop(.68, .565, .026);
    // R, U, N: two fingers for each stroke, never in one go
    const two = (w = .040) => [[-w * .86, w * 1.05], [w * .90, w * .98]], y0 = -.29, y1 = .33;
    pull([[-.655, y1 + .02], [-.670, .05], [-.690, y0 - .02]], two(.041)); pull([[-.730, .285], [-.560, .325], [-.415, .235], [-.440, .100], [-.660, .015]], two(.031)); pull([[-.610, .045], [-.510, -.12], [-.380, y0 - .03]], two(.036), {dry: .78});
    pull([[-.190, y1 - .01], [-.205, .02], [-.180, y0 + .06]], two(.039)); pull([[-.225, y0 + .055], [-.060, y0 - .015], [.110, y0 + .055]], two(.031)); pull([[.105, y1 + .045], [.090, .04], [.085, y0 + .02]], two(.037), {dry: .82});
    from_ = 3; took = 6; pull([[.315, y1 - .03], [.300, .02], [.310, y0 - .05]], two(.038)); from_ = 13; pull([[.300, y1 + .01], [.430, .04], [.590, y0 + .01]], two(.034)); from_ = 23; pull([[.625, y1 + .06], [.605, .03], [.620, y0 - .07]], two(.040), {dry: .74});
    from_ = took = 0; // eighths of a second
    // Lumps where it was pushed together
    for (let i = 0; i < 1500; i++) { const x = floor(X * (.20 + .60 * luck(i * 1.7))), y = floor(Y * (.27 + .44 * luck(i * 2.9))), t = T[x + y * X]; if (t < .74 || luck(i * 4.4) < .80) continue; drop(x / PX - W / 2, H / 2 - y / PX, .004 + .010 * luck(i * 5.9) ** 2, 1.15, 1 + luck(i * 3.3), 1.57, when[x + y * X]); }
    // Fingertips that were wiped off underneath, and a hand that slid away
    [[-1.03, -.40, .5], [-.965, -.375, 1.1], [-.90, -.415, 1.3], [-.835, -.385, 1.2], [-.80, -.49, .9]].forEach(([x, y, a], i) => { drop(x, y, .014 + .003 * (i % 3), .55, 1.7, -a); drop(x - cos(a) * .014, y - sin(a) * .014, .010, .95, 1.3, -a); });
    pull([[-.42, -.50], [-.62, -.565], [-.95, -.70]], [[-.058, .015], [-.022, .017], [.016, .016], [.050, .011]], {dry: .22, film: 1.1, pool: .8, rim: .7}); pull([[-.18, -.47], [-.30, -.57], [-.50, -.66]], [[-.026, .013], [.010, .015]], {dry: .30, pool: .9, rim: .6});
    const hand = (x, y, k, turn) => { const c = cos(turn), s = sin(turn), at = (a, b) => [x + (a * c - b * s) * k, y + (a * s + b * c) * k], pad = (a, b, r, sx, t, h) => { const [p, q] = at(a, b), cx = (p + W / 2) * PX, cy = (H / 2 - q) * PX, R = r * k * PX, u = cos(turn + t), v = -sin(turn + t); id = id % 250 + 1; for (let j = -R * sx - 3; j <= R * sx + 3; j++) for (let i = -R * sx - 3; i <= R * sx + 3; i++) { const m = (i * u + j * v) / (R * sx), n = (-i * v + j * u) / R, d = hypot(m, n) + .22 * (noise((cx + i) / 9, (cy + j) / 9) - .5), in_ = cl((1 - d) * R / 2), skin = noise((cx + i) / 3.2, (cy + j) / 3.2), bald = noise((cx + i) / 17 + 40, (cy + j) / 17); if (in_ && skin * .6 + bald * .75 > .40) lay(cx + i, cy + j, in_ * h * (.22 + .40 * bald + .50 * exp(-(((d - .88) / .12) ** 2))), 0); } };
      pad(-.026, -.012, .027, 1.6, 1.75, .8); pad(.022, -.004, .030, 1.35, 1.4, .9); pad(-.002, .034, .040, 1.05, 0, .8); [[-.044, .072, 1.80, .050], [-.014, .086, 1.62, .060], [.016, .085, 1.48, .056], [.043, .068, 1.32, .044]].forEach(([a, b, t, l], i) => { for (let n = 0; n < 3; n++) pad(a + cos(t) * l * (n * .44 - .18), b + sin(t) * l * (n * .44 - .18), .0122 - .0008 * n, 1.32, t, n === 2 ? 1 : .75); }); [0, 1].forEach(n => pad(-.060 - .017 * n, .008 + .020 * n, .0132, 1.5, 2.2, .85)); };
    hand(1.05, -.02, 1.12, -.12); pull([[1.03, -.05], [1.045, -.22], [1.02, -.46]], [[-.042, .009], [-.016, .010], [.012, .010], [.038, .008]], {dry: .10, film: .9, pool: .1, rim: .8});
    // And it runs: thin, one after the other, each with a drop at its end. [when]: how many eighths of a second it takes to get there
    let runs = 0; for (let i = 0; i < 1600 && runs < 15; i++) { const x = floor(X * (.21 + .56 * luck(i * 7.7))), y = floor(Y * (.50 + .20 * luck(i * 3.9))); if (T[x + y * X] < .66 || T[x + (y + 9) * X] > .5) continue; runs++; const l = PX * (.05 + .34 * luck(i * 9.9) ** 2.2), from = when[x + y * X] + 6 + 60 * luck(i * 1.9), v = .7 + 1.6 * luck(i * 6.7), r = 1.3 + 1.5 * luck(i * 8.1); id = id % 250 + 1; for (let k = 0; k < l; k += .5) { const t = min(254, from + k / v), z = r * (k > l - 6 ? 1.75 : 1 + .25 * noise(k / 9, i)), c = x + 3 * (noise(k / 60, i * 3) - .5); for (let j = -z; j <= z; j += .5) lay(c + j, y + k, (.55 + .5 * (k / l)) * cl((z - abs(j)) / 1.1), 0, t); } }
    // What the light needs: how thick, which way it slopes, and when it's there
    const B = new Float32Array(X * Y), out = new Uint8Array(X * Y * 4); for (let y = 2; y < Y - 2; y++) for (let x = 2; x < X - 2; x++) { const k = y * X + x; B[k] = (T[k] * 4 + (T[k - 1] + T[k + 1] + T[k - X] + T[k + X]) * 2 + T[k - 1 - X] + T[k + 1 - X] + T[k - 1 + X] + T[k + 1 + X] + T[k - 2] + T[k + 2] + T[k - 2 * X] + T[k + 2 * X]) / 20; }
    for (let y = 3; y < Y - 3; y++) for (let x = 3; x < X - 3; x++) { const k = y * X + x, g = cl(min(x, y, X - x, Y - y) / 30); out[k * 4] = min(255, B[k] * 190 * g); out[k * 4 + 1] = cl(128 + (B[k - 1] - B[k + 1]) * 210, 0, 255); out[k * 4 + 2] = cl(128 + (B[k + X] - B[k - X]) * 210, 0, 255); out[k * 4 + 3] = 255 - when[k]; } return out;
  }
  if (typeof document === 'undefined') { onmessage = () => { const d = paint(); postMessage(d, [d.buffer]); }; return null; }
  return {
    on: false, t: 0, at: null, data: null, passed: false, away: 0, go: false,
    wake(src) { if (this.work) return; const w = this.work = new Worker(src); w.onmessage = e => { this.data = e.data; w.terminate(); }; w.postMessage(1); },
    /** Where: over the large board in the lobby, or on the wall straight ahead in the small campus. [w], [h]: the board's size; [out]: how far its front stands off the wall. */
    place() {
      if (this.at !== null) return this.at; if (!Own.on) return this.at = {x: 0, v: 13.09, y: 1.62, f: 0, r: PI, w: 0, h: 0, out: .012, k: .78};
      const all = Own.L.objects.filter(o => o.m === 'noticecase' && !o.t && !o.hidden).map(o => { const b = made(Own.L, o).box, s = scaleOf(o); return {x: o.x, v: o.v, f: o.f, y: footOf(Own.L, o, Own.ys) + (b[1] + b[4]) / 2 * s[1], r: o.r * RAD, w: (b[3] - b[0]) * s[0], h: (b[4] - b[1]) * s[1], out: b[5] * s[2] + .004, k: 1}; }).sort((a, b) => a.f - b.f || b.w * b.h - a.w * a.h); return this.at = all[0] || false;
    },
    /** Once past it with nothing on it; gone for a while; and when they look at it again, it's being written. */
    tick(dt, w) {
      const p = this.place(); if (!p || !this.data) return; if (this.go) { const was = this.t; this.t += dt; for (const k of [.35, 1.6, 2.85]) if (was < k && this.t >= k) Night.rub(p.x, p.v); return; }
      const d = hypot(p.x - w.x, p.v - w.v), there = abs(p.y - 1.5 - w.y) < 1.2 && d < 9 && (w.x - p.x) * sin(p.r) + (w.v - p.v) * cos(p.r) > .2 && Lurk.seen(w, p.x + sin(p.r) * .3, p.v + cos(p.r) * .3); if (this.on) { if (there && d < 7 && Lurk.framed(w, p.x, p.v, -.12)) { this.go = true; this.t = Haunt.calm ? 3.6 : 0; } return; }
      if (there && d < 5.5) { this.passed = true; this.away = 0; } else if (this.passed && (this.away += there ? 0 : dt) > 4) this.on = true;
    },
    clear() { Object.assign(this, {on: false, t: 0, passed: false, away: 0, go: false}); },
    /** Its own light: the torch as everywhere, thin places clear and red, thick ones nearly black, and a wet shine. */
    make(r) {
      const gl = r.gl; this.gl = gl; this.p = r.program(`#version 300 es
layout(location=0) in vec2 q; uniform mat4 vp; uniform vec3 at, side; uniform vec4 part; uniform vec2 size; out vec3 P; out vec2 U;
void main(){ vec2 k = mix(part.xy, part.zw, q); U = k; P = at + side * (.5 - k.x) * size.x + vec3(0., (.5 - k.y) * size.y, 0.); gl_Position = vp * vec4(P, 1.); }`, `#version 300 es
precision highp float; in vec3 P; in vec2 U; layout(location=0) out vec4 O; uniform sampler2D pic; uniform vec3 eye, beam, beamAt, side, n; uniform vec4 dread; uniform float t, old;
void main(){ vec4 s = texture(pic, U); float h = s.r * 1.34 * smoothstep(-.6, .1, t * 8. - (1. - s.a) * 255.); if (h < .015) discard;
  vec2 g = (s.gb - .502) * 2.; vec3 m = normalize(n + (side * -g.x + vec3(0., g.y, 0.)) * 1.5), q = P - beamAt; float l = length(q); q /= l; float c = dot(q, beam);
  float spot = 2.9 * dread.z * (smoothstep(.83, .93, c) * .42 + smoothstep(.92, .975, c) * .58 + .035 * smoothstep(.1, .8, c)) / (1. + .085 * l * l) * (.20 + .80 * smoothstep(.3, 3.6, l));
  float dense = 1. - exp(-h * 2.6), a = smoothstep(.015, .10, h) * mix(.46, 1., smoothstep(.08, .55, h));
  vec3 col = mix(vec3(.62, .028, .010), vec3(.150, .004, .005), dense), d = normalize(eye - P), up = normalize(d - q + vec3(0., .55, 0.) + side * .35);
  col = mix(col, vec3(.115, .042, .022) + col * .25, old * .8); a *= 1. - .30 * old;
  float wet = (1. - old) * pow(max(dot(m, up), 0.), 110.) * smoothstep(.30, .8, h), sheen = pow(1. - max(dot(m, d), 0.), 3.) * .10;
  O = vec4(col * (.085 + spot * (.30 + .70 * abs(dot(m, q)))) + vec3(1., .90, .84) * (wet * .45 + sheen * smoothstep(.3, .8, h)) * (spot + .03), min(1., a + wet * .5)) ; }`);
      this.vao = gl.createVertexArray(); gl.bindVertexArray(this.vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null);
      const old = gl.getParameter(gl.TEXTURE_BINDING_2D); this.tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.tex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, X, Y, 0, gl.RGBA, gl.UNSIGNED_BYTE, this.data); gl.generateMipmap(gl.TEXTURE_2D); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); const e = gl.getExtension('EXT_texture_filter_anisotropic'); if (e) gl.texParameterf(gl.TEXTURE_2D, e.TEXTURE_MAX_ANISOTROPY_EXT, 8); gl.bindTexture(gl.TEXTURE_2D, old);
    },
    /** Single hands, one on each wall in [list], pulled down a little: x, v, y, which way it faces, and how old it is. */
    prints(r, list) {
      const gl = r.gl, cam = r.cam; if (!list.length || !cam || !this.data) return; if (this.gl !== gl) { if (this.gl) return; this.make(r); } const {u} = this.p, ink = r.ink?.ok && r.ink, old = gl.getParameter(gl.TEXTURE_BINDING_2D); gl.useProgram(this.p.p); gl.uniformMatrix4fv(u.vp, false, cam.vp); gl.uniform3fv(u.eye, cam.eye); Haunt.give(gl, u); gl.uniform1f(u.t, 99); gl.uniform1i(u.pic, 0); gl.bindTexture(gl.TEXTURE_2D, this.tex); gl.bindVertexArray(this.vao); if (ink) ink.shapes(false); gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); gl.depthMask(false);
      for (const q of list) { const s = sin(q.r), c = cos(q.r), k = q.k, x = -.904 * W * k + W * k / 2, y = .02 * k; gl.uniform3f(u.side, c, 0, s); gl.uniform3f(u.n, s, 0, -c); gl.uniform2f(u.size, W * k, H * k); gl.uniform1f(u.old, q.old); gl.uniform3f(u.at, q.x + s * .014 - c * x, q.y + y, -(q.v + c * .014) - s * x); gl.uniform4f(u.part, .858, .385, .950, .79); gl.drawArrays(gl.TRIANGLES, 0, 6); }
      gl.depthMask(true); gl.disable(gl.BLEND); if (ink) ink.shapes(true); gl.bindTexture(gl.TEXTURE_2D, old); gl.useProgram(r.lit.p); gl.bindVertexArray(null);
    },
    draw(r) {
      const p = this.on && this.place(), gl = r.gl, cam = r.cam; if (!p || !cam || !this.data) return; if (this.gl !== gl) { if (this.gl) return; this.make(r); }
      const {u} = this.p, ink = r.ink?.ok && r.ink, s = sin(p.r), c = cos(p.r), old = gl.getParameter(gl.TEXTURE_BINDING_2D); gl.useProgram(this.p.p); gl.uniformMatrix4fv(u.vp, false, cam.vp); gl.uniform3fv(u.eye, cam.eye); Haunt.give(gl, u); gl.uniform3f(u.side, c, 0, s); gl.uniform3f(u.n, s, 0, -c); gl.uniform2f(u.size, W * p.k, H * p.k); gl.uniform1f(u.t, this.t); gl.uniform1f(u.old, 0); gl.uniform1i(u.pic, 0); gl.bindTexture(gl.TEXTURE_2D, this.tex); gl.bindVertexArray(this.vao);
      if (ink) ink.shapes(false); gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); gl.depthMask(false); const quad = (out, a, b, x, y) => { gl.uniform3f(u.at, p.x + s * out, p.y, -(p.v + c * out)); gl.uniform4f(u.part, a, b, x, y); gl.drawArrays(gl.TRIANGLES, 0, 6); };
      quad(.012, 0, 0, 1, 1); if (p.w) { const a = p.w / 2 / W, b = p.h / 2 / H; gl.depthMask(true); quad(p.out, .5 - a, .5 - b, .5 + a, .5 + b); } // on the wall, hidden by the board; and on the board, over its glass
      gl.depthMask(true); gl.disable(gl.BLEND); if (ink) ink.shapes(true); gl.bindTexture(gl.TEXTURE_2D, old); gl.useProgram(r.lit.p); gl.bindVertexArray(null);
    },
  };
})();
