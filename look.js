'use strict';
// The drawn look: light in brushed steps, ink lines that swell and thin, soft glow, a little paper.
// Ink and paint together is the usual look. ?look=ink or paint in the address shows one of them more, ?look=off the plain one.
const LOOK = {
  //          bands: how hard the steps of light; stroke: brush marks in the colours; cool: blue shade, warm light; rich: colour
  ink:   {bands: 1, stroke: .55, cool: .9, rich: 1.02, line: [1.55, .94, 1.0], glow: .30, paper: .5, dab: 0, dusk: .30, tone: [.045, .05, .075]},
  paint: {bands: .55, stroke: 1.15, cool: 1.1, rich: 1.14, line: [.9, .42, 1.4], glow: .95, paper: .25, dab: 3, dusk: .42, tone: [.07, .14, .13]},
  both:  {bands: .85, stroke: .9, cool: 1, rich: 1.08, line: [1.3, .80, 1.3], glow: .62, paper: .45, dab: 2, dusk: .34, tone: [.055, .075, .09]},
}[(() => { const q = new URLSearchParams(location.search).get('look'); try { if (q) sessionStorage.setItem('look', q); return q || sessionStorage.getItem('look') || 'both'; } catch { return q || 'both'; } })()] ?? null;

/** Detect software/CPU WebGL (no hardware GPU, e.g. SwiftShader/WARP/llvmpipe — works even under Brave fingerprinting shields). */
const SOFT_GPU = (() => {
  try {
    const c = document.createElement('canvas');
    const fast = c.getContext('webgl2', {failIfMajorPerformanceCaveat: true});
    if (!fast) return true;
    const dbg = fast.getExtension('WEBGL_debug_renderer_info');
    const ren = String((dbg && fast.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) || fast.getParameter(fast.RENDERER) || '');
    const soft = /swiftshader|llvmpipe|software|basic render|microsoft basic|warp|lavapipe|mesa offscreen|cpu/i.test(ren);
    fast.getExtension('WEBGL_lose_context')?.loseContext();
    return soft;
  } catch { return false; }
})();

/** Minimal persisted graphics settings (Pause → Settings). Dist, FOV & crowd apply live; quality applies on reload. */
const Gfx = (() => {
  const DIST_CFG = {
    short: {far: 66, obj: 58, cell: 66, grass: 24, sign: 32, npc: 38, shadowS: 32},
    med:   {far: 130, obj: 118, cell: 130, grass: 36, sign: 56, npc: 64, shadowS: 46},
    far:   {far: 260, obj: 240, cell: 260, grass: 45, sign: 90, npc: 95, shadowS: 62},
  };
  const FOV_CFG = {
    short: {walk: 54, near: 49, back: 60},
    med:   {walk: 60, near: 54, back: 66},
    wide:  {walk: 66, near: 58, back: 72},
  };
  const QUAL = new Set(['low', 'med', 'high']);
  const DIST = new Set(['short', 'med', 'far']);
  const FOV = new Set(['short', 'med', 'wide']);
  const CROWD = new Set(['story', 'low', 'normal']);
  const isPhone = matchMedia('(pointer:coarse)').matches && !matchMedia('(any-pointer:fine)').matches;
  const lowDefault = SOFT_GPU || isPhone;
  const def = lowDefault
    ? {quality: 'low', dist: 'short', fov: 'short', crowd: 'story'}
    : {quality: 'high', dist: 'far', fov: 'wide', crowd: 'normal'};
  let saved = {};
  try {
    const raw = localStorage.getItem('sim-gfx');
    if (raw) {
      const p = JSON.parse(raw);
      if (p && typeof p === 'object') saved = p;
    } else {
      const leg = localStorage.getItem('sim-light');
      if (leg === '1') saved = {quality: 'low', dist: 'short', fov: 'short', crowd: 'story'};
      else if (leg === '0') saved = {quality: 'high', dist: 'far', fov: 'wide', crowd: 'normal'};
    }
  } catch {}
  const ql = new URLSearchParams(location.search).get('light');
  const bootQuality = ql !== null
    ? (ql !== '0' ? 'low' : 'high')
    : (QUAL.has(saved.quality) ? saved.quality : def.quality);
  return {
    DIST_CFG, FOV_CFG,
    quality: bootQuality,
    bootQuality,
    dist: DIST.has(saved.dist) ? saved.dist : def.dist,
    fov: FOV.has(saved.fov) ? saved.fov : def.fov,
    crowd: CROWD.has(saved.crowd) ? saved.crowd : def.crowd,
    onChange: null,
    distCfg() { return DIST_CFG[this.dist] || DIST_CFG.far; },
    fovCfg() { return FOV_CFG[this.fov] || FOV_CFG.wide; },
    get useInk() { return this.bootQuality !== 'low'; },
    get noDab() { return this.bootQuality !== 'high'; },
    get noBloom() { return this.bootQuality !== 'high'; },
    get shadowSize() { return this.bootQuality === 'low' ? (SOFT_GPU ? 512 : 768) : this.bootQuality === 'med' ? 1024 : 4096; },
    get grassScale() { return this.bootQuality === 'low' ? .25 : this.bootQuality === 'med' ? .5 : 1; },
    get dprCap() { return this.bootQuality === 'low' ? (SOFT_GPU ? .75 : .85) : this.bootQuality === 'med' ? 1 : (typeof Touch !== 'undefined' && Touch.on ? 1.5 : 1.75); },
    needsReload() { return this.quality !== this.bootQuality; },
    set(key, val) {
      const ok = key === 'quality' ? QUAL : key === 'dist' ? DIST : key === 'fov' ? FOV : key === 'crowd' ? CROWD : null;
      if (!ok || !ok.has(val) || this[key] === val) return false;
      this[key] = val;
      try {
        localStorage.setItem('sim-gfx', JSON.stringify({quality: this.quality, dist: this.dist, fov: this.fov, crowd: this.crowd}));
        localStorage.setItem('sim-light', this.quality !== 'high' ? '1' : '0');
      } catch {}
      this.onChange?.(key, val);
      return true;
    },
  };
})();

/** Phones, tablets, and PCs without a hardware GPU get a lighter picture: the same drawing with fewer looks at every point of it. ?light=1 or 0 or Pause → Settings decides it. */
const LIGHT = Gfx.bootQuality !== 'high';

if (LOOK) {
  /** A ball without edges; a rough one is a cloud of smaller ones, as a brush would dab a crown of leaves. */
  Mesh.prototype.ball = function (x, y, v, rx, ry, col, rough = 0, seed = 1) {
    const far = this.far, big = rough > 0 && rx > .25, P = far ? 6 : big ? 13 : rx > .12 ? 8 : 5, Q = far ? 9 : big ? 22 : rx > .12 ? 14 : 8, lobes = [[0, 0, 0, big ? .80 : 1]]; // [far]: trees on the horizon, by the hundred
    if (big) for (let i = 0; i < (far ? 5 : 11); i++) { const n = far ? 5 : 11, a = 1 - (i + .5) * 2 / n, r = Math.sqrt(1 - a * a), b = i * 2.4 + seed * 1.7, k = .58 + .08 * Math.sin(seed * 5 + i * 3.1); lobes.push([r * Math.cos(b) * k, a * k, r * Math.sin(b) * k, .43 + .06 * Math.sin(seed * 3 + i * 7.7)]); }
    const at = (i, j) => { const a = Math.PI * i / P, b = 2 * Math.PI * j / Q, d = [Math.sin(a) * Math.cos(b), Math.cos(a), Math.sin(a) * Math.sin(b)]; let far = 0, n = [0, 0, 0];
      for (const [p, q, r, s] of lobes) { const e = p * d[0] + q * d[1] + r * d[2], z = s * s - (p * p + q * q + r * r - e * e); if (z < 0) continue; const t = e + Math.sqrt(z); const w = Math.exp(16 * t); far += w; n = [n[0] + w * (d[0] * t - p) / s, n[1] + w * (d[1] * t - q) / s, n[2] + w * (d[2] * t - r) / s]; } far = Math.log(far) / 16;
      const m = [n[0] / rx, n[1] / ry, n[2] / rx], l = Math.hypot(...m); return [[x + d[0] * far * rx, y + d[1] * far * ry, v + d[2] * far * rx], m.map(k => k / l)]; }, grid = [];
    for (let i = 0; i <= P; i++) for (let j = 0; j < Q; j++) grid.push(at(i, j));
    for (let i = 0; i < P; i++) for (let j = 0; j < Q; j++) for (const [p, q] of [...(i < P - 1 ? [[0, 0], [1, 1], [1, 0]] : []), ...(i ? [[0, 0], [0, 1], [1, 1]] : [])]) this.v(...grid[(i + p) * Q + (j + q) % Q], col);
  };
}

/** Takes the picture first, with the way each surface faces and how far it is, and then draws it onto the canvas. */
class Ink {
  constructor(R) {
    this.R = R; const gl = this.gl = R.gl; this.ok = !!gl.getExtension('EXT_color_buffer_float'); this.w = this.h = 0; if (!this.ok) return;
    this.pass = R.program(`#version 300 es
void main(){ gl_Position = vec4(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1., 0., 1.); }`, `#version 300 es
${LIGHT ? '#define LIGHT\n#define SHOTS 12\n' : '#define SHOTS 22\n'}${typeof Gfx !== 'undefined' && Gfx.noDab ? '#define NO_DAB\n' : ''}${typeof Gfx !== 'undefined' && Gfx.noBloom ? '#define NO_BLOOM\n' : ''}precision highp float; uniform sampler2D col, geo; uniform vec2 px, size; uniform vec3 line, tone; uniform vec4 fx; uniform float rich, now, haze, deep; uniform vec4 daze; uniform float numb; uniform vec3 face; uniform vec4 shock, jolt; uniform vec2 slowmo; uniform vec4 warp; out vec4 O; // daze: the way it smears when turning, towards the middle, and how far gone
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float soft(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + 1.), f.x), f.y); }
vec4 G(vec2 p){ return texture(geo, clamp(p, vec2(.5), size - .5) * px); }
vec3 K(vec2 p){ return textureLod(col, clamp(p, vec2(.5), size - .5) * px, 0.).rgb; }
vec3 way(vec2 e){ vec3 n = vec3(e, 1. - abs(e.x) - abs(e.y)); if (n.z < 0.) n.xy = (1. - abs(n.yx)) * vec2(n.x < 0. ? -1. : 1., n.y < 0. ? -1. : 1.); return normalize(n); }
void main(){
  vec2 f = gl_FragCoord.xy, uv = f * px; float k = max(size.y / 900., .5); vec4 g0 = G(f);
  // Her scream (waves.js): the picture is thrown about, and the air out from her face wobbles in soft patches that move away from her. No rings
  float hit = 0.; vec2 off_ = f - face.xy; float U = min(size.y, size.x * 1.35); if (numb > 0.) { vec2 m = f - size * .5; float a = shock.z; m = mat2(cos(a), sin(a), -sin(a), cos(a)) * m * (1. - .045 * numb - .025 * shock.x); f = size * .5 + m + jolt.xy * U; off_ = f - face.xy; float l = length(off_), out_ = smoothstep(face.z * .9, face.z * 2.6, l); vec2 ray = off_ / (l + 1.), q = off_ / U * 5.5 - ray * shock.y * 7.;
    hit = numb * shock.x * mix(.14, 1., out_); f += (vec2(soft(q + 40.), soft(q * vec2(1.3, .7) + 90.)) - .5) * U * out_ * numb * (.010 + .034 * shock.x);
    f = clamp(f, vec2(.5), size - .5); uv = f * px; g0 = G(f); }
  float sm = slowmo.x, pf = slowmo.y;
  if (sm > .001 || pf > .001) { vec2 sc = (f - size * .5) / size; float r2 = dot(sc, sc), pull = sm * .18 * smoothstep(.03, .30, r2) + pf * .07 * smoothstep(.05, .30, r2); f = clamp(size * .5 + (f - size * .5) * (1. - pull), vec2(.5), size - .5); uv = f * px; g0 = G(f); }
  if (warp.w > 0.) { vec2 d = f - warp.xy; float l = length(d) / warp.z, e = exp(-l * l * 1.6) * warp.w, a = e * 3.4; d = mat2(cos(a), sin(a), -sin(a), cos(a)) * d * (1. + 1.5 * e); f = clamp(warp.xy + d, vec2(.5), size - .5); uv = f * px; g0 = G(f); } // the dream (dream.js): space winds itself round one step
  vec3 c = K(f);
#ifndef NO_DAB
  if (fx.z > .5 && g0.z < 7.) { // dabs: each point takes the calmest of the four patches around it; far off the brush is broader and says less
    float dab = fx.z * .5 * k * (1. + 1.1 * min(deep, 1.) * smoothstep(30., 120., g0.w));
#ifdef LIGHT
    dab *= 1.5; float best = 1e9; vec3 pick = c; for (int q = 0; q < 4; q++) { vec2 s = (vec2(q & 1, q >> 1) * 2. - 1.) * dab; vec3 x = K(f + s), y = K(f + s * vec2(1., .15)), z = K(f + s * vec2(.15, 1.)), m = (x + y + z + c) * .25, v = abs(x - m) + abs(y - m) + abs(z - m); float e = v.r + v.g + v.b; if (e < best) { best = e; pick = m; } } c = pick; }
#else
    float best = 1e9; vec3 pick = c; for (int q = 0; q < 4; q++) { vec2 s = vec2(q & 1, q >> 1) * 2. - 1.; vec3 m = vec3(0.), v = vec3(0.); float n = 0.;
      for (int i = 0; i <= 2; i++) for (int j = 0; j <= 2; j++) { vec3 z = K(f + s * vec2(i, j) * dab); m += z; v += z * z; n++; } m /= n; v = abs(v / n - m * m); float e = v.r + v.g + v.b; if (e < best) { best = e; pick = m; } } c = pick; }
#endif
#endif
  float rimR = smoothstep(.12, .58, length(f / size - .5));
  vec2 run = daze.xy * size.y + (f - size * .5) * (daze.z * smoothstep(.16, .68, length(f / size - .5)) + (sm * .22 + pf * .14) * rimR); float smear = length(run); if (smear > 1.) { vec3 sum = vec3(0.); float jit = h(f + now) - .5; if (sm > .05) { vec2 ca = (f - size * .5) * (.016 * sm * rimR); for (int i = 0; i < 12; i++) { vec2 p0 = f + run * ((float(i) + .5 + jit) / 12. - .5); sum += vec3(K(p0 - ca).r, K(p0).g, K(p0 + ca * 1.25).b); } } else { for (int i = 0; i < 12; i++) sum += K(f + run * ((float(i) + .5 + jit) / 12. - .5)); } c = sum / 12.; }
  if (numb > 0.) { // two pictures beside each other for a moment, a little out of focus, and the colours come apart, most towards the sides, as in a lens that is being shaken
    vec2 m = (f - size * .5) / U, apart = (m * (.45 + 1.3 * dot(m, m)) + vec2(.10, .03)) * U * .098 * hit, drag = jolt.zw * U * numb * mix(.25, 1., smoothstep(face.z * .9, face.z * 2.6, length(off_))), twin = vec2(cos(shock.w), sin(shock.w)) * U * .017 * hit; float wide = U * .0065 * hit, lod = log2(max(1., wide * .5 + length(apart) * .14 + length(drag) * .10)), jit = h(f + now) * .7; vec3 sum = vec3(0.), all = vec3(0.);
#ifdef NO_BLOOM
    lod = 0.;
#endif
    for (int i = 0; i < SHOTS; i++) { float n = float(i) + jit, e = fract(n * .618), g = n * 2.4; vec3 x = textureLod(col, clamp(f + vec2(cos(g), sin(g)) * sqrt(n / float(SHOTS)) * wide + apart * (e - .5) + drag * (fract(n * .381) - .5) + ((i & 1) == 0 ? twin : -twin), vec2(.5), size - .5) * px, lod).rgb, w = clamp(1.35 - abs(4. * e - vec3(.7, 2., 3.3)), 0., 1.); w *= ((i & 1) == 0 ? 1.25 : .75) * (1. + 2.2 * dot(x, x) * hit); w += .004; sum += w * x; all += w; }
    sum /= all; sum = max(mix(vec3(dot(sum, vec3(.3, .55, .15))), sum, 1. + .5 * hit), 0.); c = mix(c, sum, smoothstep(.6, 3., wide + length(apart) + length(drag))); }
#ifndef NO_BLOOM
#ifdef LIGHT
  vec3 blur = textureLod(col, uv, 5.).rgb * .5; for (int j = 0; j < 2; j++) blur += textureLod(col, clamp(f + (float(j) - .5) * vec2(24., 14.), vec2(1.), size - 1.) * px, 4.).rgb * .25;
#else
  vec3 blur = vec3(0.); for (int i = 3; i < 7; i++) for (int j = 0; j < 4; j++) { float r = exp2(float(i)) * .5; blur += textureLod(col, clamp(f + (vec2(j & 1, j >> 1) - .5) * 2. * r, vec2(1.), size - 1.) * px, float(i)).rgb; } blur /= 16.;
#endif
  c = mix(c, 1. - (1. - c) * (1. - blur * .55), fx.x * .55) + max(blur - .62, 0.) * fx.x * .8;
#endif
  float y = dot(c, vec3(.3, .55, .15)); c = max(mix(vec3(y), c, rich), 0.); c *= 1. + .07 * hit;
  // The lines: where something ends, where a surface turns, and, finer, where the colour changes
  vec2 q = f + (vec2(soft(f / (24. * k)), soft(f / (24. * k) + 50.)) - .5) * line.z * 2.6 * k; vec4 g = G(q); float swell = .5 + 1.0 * soft(f / (70. * k) + 9.), wd = line.x * k * swell * mix(1.15, .5, smoothstep(3., 34., g.w)), L = 0., near = g.w; vec3 n = way(g.xy);
  
#ifdef LIGHT
  for (int i = 0; i < 2; i++) {
#else
  for (int i = 0; i < 4; i++) {
#endif
    vec2 o = i == 0 ? vec2(1., 0.) : i == 1 ? vec2(0., 1.) : i == 2 ? vec2(.7, .7) : vec2(.7, -.7); vec4 a = G(q + o * wd), b = G(q - o * wd); float top = max(max(a.z, b.z), g.z); if (top > 9.5 && top < 20.) { float e = min(g.w, min(a.w, b.w)), least = min(min(a.z, b.z), g.z); L = max(L, (least > 9.5 ? .68 : least > 7. ? 0. : .85) * step(.5, top - least) * smoothstep(60., 10., e)); near = min(near, e); continue; } if (top > 7.) continue; // foliage: round each plant, not round each leaf
#ifdef LIGHT
    if (g.w > max(a.w, b.w) * 1.02 && abs(1. / a.w - 1. / b.w) * min(a.w, b.w) < .03) continue; // a pinhole between two walls, not an edge
#endif
    near = min(near, min(a.w, b.w)); float m = min(g.w, min(a.w, b.w));
    L = max(L, smoothstep(.03, .09, abs(1. / a.w + 1. / b.w - 2. / g.w) * m)); L = max(L, .85 * smoothstep(.22, .5, 1. - dot(way(a.xy), way(b.xy)))); L = max(L, .45 * smoothstep(.06, .12, abs(a.z - b.z)) * smoothstep(24., 6., m)); }
  L /= 1. + smear * .14; L *= mix(1., .28, smoothstep(7., 80., near)) * smoothstep(.02, .30, soft(f / (2.6 * k)) + .5 * swell - .1) * exp(-near * haze * 1.1) ; float off = min(deep * 1.4, 1.) * smoothstep(18., 95., near); L *= 1. - .45 * off; // and far off a line is only a darker shade of what it's drawn on
  L *= 1. - .92 * smoothstep(.05, .5, hit); c = mix(c, mix(tone + c * .10, c * .52, off), L * line.y);
  
#ifdef LIGHT
  float grain = h(floor(f)) * .3 + swell * .4 + .05;
#else
  float grain = soft(f / (1.4 * k)) * .5 + soft(vec2(f.x / (9. * k), f.y / (1.6 * k)) + 31.) * .3 + soft(f / (90. * k) + 3.) * .4;
#endif
  c *= 1. + (grain - .6) * .16 * fx.y;
  vec2 z = f / size - .5; float rim = smoothstep(.36, .86, length(z * vec2(1., .92)) + (soft(f / (80. * k) + 17.) - .5) * .10); c = mix(c, c * mix(vec3(.30, .42, .50), vec3(1.), .25), rim * fx.w);
  if (daze.w > 0.) { float y2 = dot(c, vec3(.3, .55, .15)); c = mix(c, vec3(y2) * vec3(.90, 1., .97), .45 * daze.w); c *= 1. - daze.w * .55 * smoothstep(.30, .80, length(z)); c += (h(f + fract(now) * 311.) - .5) * .045 * daze.w * (1. - y2); }
  if (sm > .001) { float luma = dot(c, vec3(.299, .587, .114)); vec3 cool = mix(vec3(luma * .68, luma * .96, luma * 1.38), c * vec3(.66, .93, 1.38), .62); c = mix(c, cool, sm * .84); float radZ = length(z), angZ = atan(z.y, z.x), streak = smoothstep(.74, .98, soft(vec2(angZ * 14., radZ * 3. - now * 1.4))) * smoothstep(.24, .62, radZ); c += vec3(.32, .74, 1.15) * streak * sm * .42; c = mix(c, c * vec3(.35, .62, 1.05), smoothstep(.32, .78, radZ) * sm * .58); }
  if (pf > .001) { c += vec3(1.0, .78, .28) * pf * (.14 + .45 * smoothstep(.16, .66, length(z))); }
  O = vec4(c, 1.); }`);
    this.all = gl.createFramebuffer(); this.flat = gl.createFramebuffer();
  }
  size(w, h) {
    if (LIGHT) { this.sizeLight(w, h); return; } if (w <= this.w && h <= this.h) return; const gl = this.gl; w = this.w = Math.max(w, this.w); h = this.h = Math.max(h, this.h); const many = Math.min(4, gl.getParameter(gl.MAX_SAMPLES)), kinds = [gl.RGBA8, gl.RGBA16F, gl.DEPTH_COMPONENT24];
    for (const q of this.bufs ?? []) gl.deleteRenderbuffer(q); for (const q of this.pics ?? []) gl.deleteTexture(q); this.bufs = kinds.map(() => gl.createRenderbuffer()); this.pics = [gl.createTexture(), gl.createTexture()];
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.all); kinds.forEach((k, i) => { gl.bindRenderbuffer(gl.RENDERBUFFER, this.bufs[i]); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, many, k, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, i === 2 ? gl.DEPTH_ATTACHMENT : gl.COLOR_ATTACHMENT0 + i, gl.RENDERBUFFER, this.bufs[i]); });
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.flat); gl.activeTexture(gl.TEXTURE0); this.pics.forEach((t, i) => { gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, i ? 1 : 7, kinds[i], w, h); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, i ? gl.NEAREST : gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, i ? gl.NEAREST : gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0); });
  }
  /** Drawn straight into the pictures the lines are found in, without smoothing the edges first: the brush does that. */
  sizeLight(w, h) {
    if (w <= this.w && h <= this.h) return; const gl = this.gl; w = this.w = Math.max(w, this.w); h = this.h = Math.max(h, this.h);
    const noBloom = typeof Gfx !== 'undefined' && Gfx.noBloom;
    for (const t of this.pics ?? []) gl.deleteTexture(t); if (this.bufs) gl.deleteRenderbuffer(this.bufs[0]); this.pics = [gl.createTexture(), gl.createTexture()]; this.bufs = [gl.createRenderbuffer()]; gl.activeTexture(gl.TEXTURE0); gl.bindFramebuffer(gl.FRAMEBUFFER, this.all);
    this.pics.forEach((t, i) => { gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, i || noBloom ? 1 : 6, i ? gl.RGBA16F : gl.RGBA8, w, h); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, i ? gl.NEAREST : (noBloom ? gl.LINEAR : gl.LINEAR_MIPMAP_LINEAR)], [gl.TEXTURE_MAG_FILTER, i ? gl.NEAREST : gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0); });
    gl.bindRenderbuffer(gl.RENDERBUFFER, this.bufs[0]); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, this.bufs[0]);
  }
  begin(w, h) { const gl = this.gl; this.size(w, h); gl.bindFramebuffer(gl.FRAMEBUFFER, this.all); gl.disable(gl.SCISSOR_TEST); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]); gl.clearBufferfv(gl.COLOR, 1, [0, 0, 0, 1e4]); this.shapes(false); }
  /** Do the next things have a shape of their own? The sky, glass and sparks don't. */
  shapes(on) { const gl = this.gl; gl.drawBuffers([gl.COLOR_ATTACHMENT0, on ? gl.COLOR_ATTACHMENT1 : gl.NONE]); }
  end(w, h) {
    const gl = this.gl, A = gl.COLOR_ATTACHMENT0, B = gl.COLOR_ATTACHMENT1, {p, u} = this.pass; gl.disable(gl.SCISSOR_TEST);
    if (LIGHT) gl.invalidateFramebuffer(gl.FRAMEBUFFER, [gl.DEPTH_ATTACHMENT]); else { gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.all); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.flat); }
    if (!LIGHT) for (const [from, to] of [[A, [A, gl.NONE]], [B, [gl.NONE, B]]]) { gl.readBuffer(from); gl.drawBuffers(to); gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.useProgram(p); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.pics[1]); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.pics[0]); if (typeof Gfx === 'undefined' || !Gfx.noBloom) gl.generateMipmap(gl.TEXTURE_2D);
    const dz_ = ((typeof Haunt !== 'undefined' && Haunt.daze()) || [0, 0, 0, 0]).slice(); if (typeof Sprint !== 'undefined' && Sprint.zoomBlur > 0) dz_[2] += Sprint.zoomBlur;
    gl.uniform1i(u.col, 0); gl.uniform1i(u.geo, 1); gl.uniform2f(u.px, 1 / this.w, 1 / this.h); gl.uniform2f(u.size, w, h); gl.uniform3fv(u.line, LOOK.line); gl.uniform3fv(u.tone, LOOK.tone); gl.uniform4f(u.fx, LOOK.glow, LOOK.paper, LOOK.dab, LOOK.dusk); gl.uniform1f(u.rich, LOOK.rich); gl.uniform4fv(u.daze, dz_); gl.uniform1f(u.haze, this.haze || 0); gl.uniform1f(u.deep, this.deep || 0); gl.uniform1f(u.now, performance.now() / 1000 % 60); const sm_ = (typeof Badminton !== 'undefined' && Badminton.play && Badminton.slowFx) ? Badminton.slowFx() : (typeof Volleyball !== 'undefined' && Volleyball.play && Volleyball.slowFx) ? Volleyball.slowFx() : [0, 0]; const dreams = typeof Dream !== 'undefined' && Dream.on; if (u.slowmo) gl.uniform2f(u.slowmo, sm_[0], dreams ? Dream.wide * .9 : sm_[1]); if (u.warp) gl.uniform4fv(u.warp, dreams && Dream.warp || [0, 0, 1, 0]); if (typeof Waves !== 'undefined') Waves.give(gl, u, this.R.cam, w, h); else gl.uniform1f(u.numb, 0); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.enable(gl.DEPTH_TEST);
  }
}
