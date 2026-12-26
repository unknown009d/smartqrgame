'use strict';
// The drawn look: light in brushed steps, ink lines that swell and thin, soft glow, a little paper.
// Ink and paint together is the usual look. ?look=ink or paint in the address shows one of them more, ?look=off the plain one.
const LOOK = {
  //          bands: how hard the steps of light; stroke: brush marks in the colours; cool: blue shade, warm light; rich: colour
  ink:   {bands: 1, stroke: .55, cool: .9, rich: 1.02, line: [1.55, .94, 1.0], glow: .30, paper: .5, dab: 0, dusk: .30, tone: [.045, .05, .075]},
  paint: {bands: .55, stroke: 1.15, cool: 1.1, rich: 1.14, line: [.9, .42, 1.4], glow: .95, paper: .25, dab: 3, dusk: .42, tone: [.07, .14, .13]},
  both:  {bands: .85, stroke: .9, cool: 1, rich: 1.08, line: [1.3, .80, 1.3], glow: .62, paper: .45, dab: 2, dusk: .34, tone: [.055, .075, .09]},
}[(() => { const q = new URLSearchParams(location.search).get('look'); try { if (q) sessionStorage.setItem('look', q); return q || sessionStorage.getItem('look') || 'both'; } catch { return q || 'both'; } })()] ?? null;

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
    const gl = this.gl = R.gl; this.ok = !!gl.getExtension('EXT_color_buffer_float'); this.w = this.h = 0; if (!this.ok) return;
    this.pass = R.program(`#version 300 es
void main(){ gl_Position = vec4(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1., 0., 1.); }`, `#version 300 es
precision highp float; uniform sampler2D col, geo; uniform vec2 px, size; uniform vec3 line, tone; uniform vec4 fx; uniform float rich, now, haze; uniform vec4 daze; out vec4 O; // daze: the way it smears when turning, towards the middle, and how far gone
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float soft(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + 1.), f.x), f.y); }
vec4 G(vec2 p){ return texture(geo, clamp(p, vec2(.5), size - .5) * px); }
vec3 K(vec2 p){ return textureLod(col, clamp(p, vec2(.5), size - .5) * px, 0.).rgb; }
vec3 way(vec2 e){ vec3 n = vec3(e, 1. - abs(e.x) - abs(e.y)); if (n.z < 0.) n.xy = (1. - abs(n.yx)) * vec2(n.x < 0. ? -1. : 1., n.y < 0. ? -1. : 1.); return normalize(n); }
void main(){
  vec2 f = gl_FragCoord.xy, uv = f * px; float k = max(size.y / 900., .5); vec4 g0 = G(f); vec3 c = K(f);
  if (fx.z > .5 && g0.z < 7.) { // dabs: each point takes the calmest of the four patches around it
    float best = 1e9; vec3 pick = c; for (int q = 0; q < 4; q++) { vec2 s = vec2(q & 1, q >> 1) * 2. - 1.; vec3 m = vec3(0.), v = vec3(0.); float n = 0.;
      for (int i = 0; i <= 2; i++) for (int j = 0; j <= 2; j++) { vec3 z = K(f + s * vec2(i, j) * fx.z * .5 * k); m += z; v += z * z; n++; } m /= n; v = abs(v / n - m * m); float e = v.r + v.g + v.b; if (e < best) { best = e; pick = m; } } c = pick; }
  vec2 run = daze.xy * size.y + (f - size * .5) * daze.z; float smear = length(run); if (smear > 1.) { vec3 sum = vec3(0.); float jit = h(f + now) - .5; for (int i = 0; i < 12; i++) sum += K(f + run * ((float(i) + .5 + jit) / 12. - .5)); c = sum / 12.; }
  vec3 blur = vec3(0.); for (int i = 3; i < 7; i++) for (int j = 0; j < 4; j++) { float r = exp2(float(i)) * .5; blur += textureLod(col, clamp(f + (vec2(j & 1, j >> 1) - .5) * 2. * r, vec2(1.), size - 1.) * px, float(i)).rgb; } blur /= 16.;
  c = mix(c, 1. - (1. - c) * (1. - blur * .55), fx.x * .55) + max(blur - .62, 0.) * fx.x * .8;
  float y = dot(c, vec3(.3, .55, .15)); c = max(mix(vec3(y), c, rich), 0.);
  // The lines: where something ends, where a surface turns, and, finer, where the colour changes
  vec2 q = f + (vec2(soft(f / (24. * k)), soft(f / (24. * k) + 50.)) - .5) * line.z * 2.6 * k; vec4 g = G(q); float swell = .5 + 1.0 * soft(f / (70. * k) + 9.), wd = line.x * k * swell * mix(1.15, .5, smoothstep(3., 34., g.w)), L = 0., near = g.w; vec3 n = way(g.xy);
  for (int i = 0; i < 4; i++) { vec2 o = i == 0 ? vec2(1., 0.) : i == 1 ? vec2(0., 1.) : i == 2 ? vec2(.7, .7) : vec2(.7, -.7); vec4 a = G(q + o * wd), b = G(q - o * wd); if (max(max(a.z, b.z), g.z) > 7.) continue;
    near = min(near, min(a.w, b.w)); float m = min(g.w, min(a.w, b.w));
    L = max(L, smoothstep(.03, .09, abs(1. / a.w + 1. / b.w - 2. / g.w) * m)); L = max(L, .85 * smoothstep(.22, .5, 1. - dot(way(a.xy), way(b.xy)))); L = max(L, .45 * smoothstep(.06, .12, abs(a.z - b.z)) * smoothstep(24., 6., m)); }
  L /= 1. + smear * .14; L *= mix(1., .28, smoothstep(7., 80., near)) * smoothstep(.02, .30, soft(f / (2.6 * k)) + .5 * swell - .1) * exp(-near * haze * 1.1);
  c = mix(c, tone + c * .10, L * line.y);
  float grain = soft(f / (1.4 * k)) * .5 + soft(vec2(f.x / (9. * k), f.y / (1.6 * k)) + 31.) * .3 + soft(f / (90. * k) + 3.) * .4; c *= 1. + (grain - .6) * .16 * fx.y;
  vec2 z = f / size - .5; float rim = smoothstep(.36, .86, length(z * vec2(1., .92)) + (soft(f / (80. * k) + 17.) - .5) * .10); c = mix(c, c * mix(vec3(.30, .42, .50), vec3(1.), .25), rim * fx.w);
  if (daze.w > 0.) { float y2 = dot(c, vec3(.3, .55, .15)); c = mix(c, vec3(y2) * vec3(.90, 1., .97), .45 * daze.w); c *= 1. - daze.w * .55 * smoothstep(.30, .80, length(z)); c += (h(f + fract(now) * 311.) - .5) * .045 * daze.w * (1. - y2); }
  O = vec4(c, 1.); }`);
    this.all = gl.createFramebuffer(); this.flat = gl.createFramebuffer();
  }
  size(w, h) {
    if (w <= this.w && h <= this.h) return; const gl = this.gl; w = this.w = Math.max(w, this.w); h = this.h = Math.max(h, this.h); const many = Math.min(4, gl.getParameter(gl.MAX_SAMPLES)), kinds = [gl.RGBA8, gl.RGBA16F, gl.DEPTH_COMPONENT24];
    for (const q of this.bufs ?? []) gl.deleteRenderbuffer(q); for (const q of this.pics ?? []) gl.deleteTexture(q); this.bufs = kinds.map(() => gl.createRenderbuffer()); this.pics = [gl.createTexture(), gl.createTexture()];
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.all); kinds.forEach((k, i) => { gl.bindRenderbuffer(gl.RENDERBUFFER, this.bufs[i]); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, many, k, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, i === 2 ? gl.DEPTH_ATTACHMENT : gl.COLOR_ATTACHMENT0 + i, gl.RENDERBUFFER, this.bufs[i]); });
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.flat); gl.activeTexture(gl.TEXTURE0); this.pics.forEach((t, i) => { gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, i ? 1 : 7, kinds[i], w, h); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, i ? gl.NEAREST : gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, i ? gl.NEAREST : gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0); });
  }
  begin(w, h) { const gl = this.gl; this.size(w, h); gl.bindFramebuffer(gl.FRAMEBUFFER, this.all); gl.disable(gl.SCISSOR_TEST); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]); gl.clearBufferfv(gl.COLOR, 1, [0, 0, 0, 1e4]); this.shapes(false); }
  /** Do the next things have a shape of their own? The sky, glass and sparks don't. */
  shapes(on) { const gl = this.gl; gl.drawBuffers([gl.COLOR_ATTACHMENT0, on ? gl.COLOR_ATTACHMENT1 : gl.NONE]); }
  end(w, h) {
    const gl = this.gl, A = gl.COLOR_ATTACHMENT0, B = gl.COLOR_ATTACHMENT1, {p, u} = this.pass; gl.disable(gl.SCISSOR_TEST); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.all); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.flat);
    for (const [from, to] of [[A, [A, gl.NONE]], [B, [gl.NONE, B]]]) { gl.readBuffer(from); gl.drawBuffers(to); gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.useProgram(p); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.pics[1]); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.pics[0]); gl.generateMipmap(gl.TEXTURE_2D);
    gl.uniform1i(u.col, 0); gl.uniform1i(u.geo, 1); gl.uniform2f(u.px, 1 / this.w, 1 / this.h); gl.uniform2f(u.size, w, h); gl.uniform3fv(u.line, LOOK.line); gl.uniform3fv(u.tone, LOOK.tone); gl.uniform4f(u.fx, LOOK.glow, LOOK.paper, LOOK.dab, LOOK.dusk); gl.uniform1f(u.rich, LOOK.rich); gl.uniform4fv(u.daze, (typeof Haunt !== 'undefined' && Haunt.daze()) || [0, 0, 0, 0]); gl.uniform1f(u.haze, this.haze || 0); gl.uniform1f(u.now, performance.now() / 1000 % 60); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.enable(gl.DEPTH_TEST);
  }
}
