'use strict';
// What is too close to be a model: two hands before the eyes, and blood on them (gouge.js). Every point is worked out from distances,
// but it is drawn into the same picture as everything else, before the ink: light in brushed steps, flat colours, and look.js puts
// its lines and its paper over it like over the rest of the world.
const Flesh = {
  gl: null, R: null, used: false, N: 40,
  HEAD: `#version 300 es
precision highp float; layout(location=0) out vec4 O; layout(location=1) out vec4 G; uniform vec2 res; uniform float t, asp, light; uniform sampler2D bones, wet; uniform ivec4 many; /* 0: a number the compiler can't unroll with */ uniform vec3 mid[2]; uniform float wide[2];
float hash(vec3 p) { p = fract(p * .3183 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1)), f.x), f.y), f.z); }
vec4 bone(int i, int e) { return texelFetch(bones, ivec2(i, e), 0); }
float smin(float a, float b, float k) { float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }
float cone(vec3 p, vec4 a, vec4 b, out float h) { vec3 d = b.xyz - a.xyz, q = p - a.xyz; h = clamp(dot(q, d) / max(dot(d, d), 1e-9), 0., 1.); return length(q - d * h) - mix(a.w, b.w, h); }
`,
  /** The hands: 20 pieces each, metres. */
  HANDS: `
float hand(vec3 p, int n, out float tip) { float d = 1e3, h, best = 1e3; tip = 0.; int o = n * 20; for (int f = many.w; f < 5; f++) { float e = 1e3; for (int j = many.w; j < 3; j++) { int i = o + f * 3 + j; float q = cone(p, bone(i, 0), bone(i, 1), h); q -= .0011 * exp(-pow(h * 9., 2.)) * float(j > 0); if (q < best) { best = q; tip = (float(j) + h) / 3.; } e = smin(e, q, .0022); } d = smin(d, e, .0035); } float m = 1e3; for (int j = many.w + 15; j < 20; j++) { float q = cone(p, bone(o + j, 0), bone(o + j, 1), h); m = smin(m, q, .013); if (q < best) { best = q; tip = 0.; } } return smin(d, m, .008); }
/** What is nearest: x how far, y how far along the finger, z which hand */
vec3 near(vec3 p) { vec3 r = vec3(1e3, 0, 0); float tip; for (int n = many.w; n < 2; n++) { if (wide[n] <= 0.) continue; float b = length(p - mid[n]) - wide[n]; if (b > .03) { if (b < r.x) r = vec3(b, 0, n); continue; } float d = hand(p, n, tip); if (d < r.x) r = vec3(d, tip, n); } return r; }
vec3 corner(int i) { return .5773 * (2. * vec3(((i + 3) >> 1) & 1, (i >> 1) & 1, i & 1) - 1.); }
`,
  /** The brush: the same steps of light, strokes and colours of light as in the world round it. */
  PAINT: `
const vec3 BLOOD = vec3(.50, .030, .035), CLOT = vec3(.23, .012, .022);
vec3 paint(vec3 b, vec3 n, vec3 l, float s, vec2 g) {
  float st = noise(vec3(mat2(.8, .6, -.6, .8) * g * vec2(1.3, 9.), 0.)), rag = (noise(vec3(g * 5., 3.)) - .5) * .30 + (st - .5) * .22, x = s * smoothstep(-.35, .85, dot(n, l)), band = mix(x, .70 * smoothstep(.28, .38, x + rag) + .30 * smoothstep(.70, .80, x + rag), .8);
  b *= 1. + .55 * ((st - .5) * .24 + (noise(vec3(g * .55 + 7., 1.)) - .5) * .30); vec3 lit = mix(vec3(.22, .19, .29), vec3(1.22, .72, .52) * light, band); lit += vec3(.13, .17, .42) * smoothstep(.40, .56, dot(n, normalize(vec3(.85, .40, -.25))) + rag * .5); return b * lit; }
void put(vec3 c, vec3 b, vec3 n, float far) { vec3 e = n / (abs(n.x) + abs(n.y) + abs(n.z)); if (e.z < 0.) e.xy = (1. - abs(e.yx)) * vec2(e.x < 0. ? -1. : 1., e.y < 0. ? -1. : 1.); O = vec4(c, 1.); G = vec4(e.xy, dot(b, vec3(.37, .61, .23)), far); }
#define SEEN vec2 uv = gl_FragCoord.xy / res, p = (uv * 2. - 1.) * vec2(asp, 1.);
`,
  /** Her hands. One loop does it all, one after the other: the way there, which way it faces, the shadow. The compiler thanks for it. */
  HELD: `void main() { SEEN vec3 rd = normalize(vec3(p, 1.75)), P, N = vec3(0), L; vec3 h, H; float z = .030, sh = 1., w = .005; int k = -1;
  for (int i = many.w; i < 84; i++) { h = near(k < 0 ? rd * z : k < 4 ? P + corner(k) * .0007 : P + N * .0015 + L * w);
    if (k < 0) { if (h.x < .00030 + .0006 * z) { P = rd * z; H = h; k = 0; } else { z += h.x * .88; if (z > .8) break; } } else if (k < 4) { N += corner(k) * h.x; k++; if (k == 4) { N = normalize(N); L = normalize(vec3(0., -.16, .02) - P); } } else { sh = min(sh, 11. * h.x / w); w += clamp(h.x, .004, .03); if (sh < .02 || w > .14) break; } }
  if (k < 4) discard; sh = clamp(sh, 0., 1.); vec3 s = P - mid[int(H.z + .5)]; float tip = H.y; vec2 g = vec2(s.x, s.y + .4 * s.z) * 15.; vec3 base = mix(vec3(.47, .43, .37), vec3(.38, .34, .31), smoothstep(.48, .60, noise(s * 38.)));
  float fold = smoothstep(.016, .006, min(abs(tip - .345), abs(tip - .675)) + .008 * noise(s * 160.)); base = mix(base, vec3(.20, .15, .16), .8 * fold); base = mix(base, vec3(.24, .19, .18), smoothstep(.50, .95, tip + .25 * (noise(s * 80.) - .5))); // where a finger bends; and earth on the tips
  float line = tip < .01 ? smoothstep(.030, .014, abs(noise(s * 21. + 4.) - .5)) : 0.; base = mix(base, vec3(.27, .21, .21), .55 * line); put(paint(base, N, L, sh, g), base, N, z); }
`,
  /** Blood on what sees: flat, with an edge; the texture says how thick it lies. */
  LENS: `void main() { SEEN vec2 d = vec2(1.6) / vec2(textureSize(wet, 0)), w = vec2(uv.x, 1. - uv.y) + .004 * (vec2(noise(vec3(uv * 46., 1.)), noise(vec3(uv * 46., 5.))) - .5); float h = texture(wet, w).r; if (h < .26) discard; float gx = texture(wet, w + vec2(d.x, 0)).r - texture(wet, w - vec2(d.x, 0)).r, gy = texture(wet, w + vec2(0, d.y)).r - texture(wet, w - vec2(0, d.y)).r;
  float st = noise(vec3(p * vec2(26., 5.), 4.)), under = smoothstep(.02, -.10, dot(vec2(-gx, gy), vec2(-.4, .9))); vec3 c = mix(vec3(.46, .025, .035), vec3(.27, .012, .022), max(under, step(.62, st) * .6)); if (h > .42 && dot(vec2(-gx, gy), vec2(-.5, .8)) > .10) c = vec3(.86, .46, .40); put(c, vec3(.12, .02, .02), vec3(0, 0, 1), .034); }
`,
  /** Everything ready before it's needed: working the shaders out takes seconds, which the graphics card does by itself meanwhile. */
  make(R) {
    if (!R || this.R === R) return !!this.gl; this.R = R; const gl = this.gl = R.gl; this.u = this.ready_ = false; this.ext = gl.getExtension('KHR_parallel_shader_compile');
    const sh = (k, s) => { const q = gl.createShader(k); gl.shaderSource(q, s); gl.compileShader(q); return q; }, v = sh(gl.VERTEX_SHADER, '#version 300 es\nvoid main() { vec2 p = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4. - 1.; gl_Position = vec4(p, 0, 1); }'), S = this; this.p = [S.HEAD + S.HANDS + S.PAINT + S.HELD, S.HEAD + S.PAINT + S.LENS].map(s => { const f = sh(gl.FRAGMENT_SHADER, s), p = gl.createProgram(); gl.attachShader(p, v); gl.attachShader(p, f); gl.linkProgram(p); return {p, f}; });
    const tex = z => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, q] of [[gl.TEXTURE_MIN_FILTER, z], [gl.TEXTURE_MAG_FILTER, z], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, q); gl.activeTexture(gl.TEXTURE0); return t; }; this.tex = tex(gl.LINEAR); this.bones = tex(gl.NEAREST); this.vao = gl.createVertexArray(); return true;
  },
  /** Whether they can be used without the picture standing still. */
  get ready() { if (!this.gl) return false; return this.ready_ ||= this.p.every(q => !this.ext || this.gl.getProgramParameter(q.p, this.ext.COMPLETION_STATUS_KHR)); },
  uniforms() { const gl = this.gl; for (const q of this.p) { if (!gl.getProgramParameter(q.p, gl.LINK_STATUS)) { console.error('flesh: ' + (gl.getShaderInfoLog(q.f) || gl.getProgramInfoLog(q.p))); this.gl = null; return false; } q.u = Object.fromEntries(['res', 'asp', 't', 'light', 'bones', 'many', 'mid', 'wide', 'wet'].map(k => [k, gl.getUniformLocation(q.p, k)])); } return this.u = true; },

  // ---- A hand ----
  /** The same hand, moved so that a point of it comes to lie at [to]: the tip of the middle finger, or with [hold] what is between it, the first one and the thumb. */
  reach(to, h, hold) { const m = this.hand({...h, at: [0, 0, 0]}), tip = i => m[i].slice(4, 7), a = tip(5), b = tip(2), c = tip(14), p = hold ? a.map((v, i) => (v * .5 + b[i] * .5 + c[i]) / 2) : a; return {...h, at: to.map((v, i) => v - p[i])}; },
  /** Its 20 pieces. [at]: the wrist; [yaw], [pitch], [roll]: which way it points; [curl]: of the four fingers and the thumb; [spread]; [side]: -1 mirrored */
  hand({at, yaw = 0, pitch = 0, roll = 0, curl = [.3, .3, .3, .3, .3], spread = 1, side = 1, size = 1}) {
    const out = [], cy = cos(yaw), sy = sin(yaw), cp = cos(pitch), sp = sin(pitch), cr = cos(roll), sr = sin(roll), put = q => { let [x, y, z] = [q[0] * side * size, q[1] * size, q[2] * size]; [x, z] = [x * cr + z * sr, z * cr - x * sr]; [y, z] = [y * cp - z * sp, y * sp + z * cp]; [x, y] = [x * cy - y * sy, x * sy + y * cy]; return [x + at[0], y + at[1], z + at[2]]; }, add = (a, b, r, s) => out.push([...put(a), r * size, ...put(b), s * size]);
    const base = [[-.031, .088, 0], [-.0105, .095, -.003], [.0105, .092, -.002], [.029, .080, .002]], long = [[.042, .026, .021], [.047, .030, .022], [.043, .028, .022], [.033, .021, .019]];
    base.forEach((b, i) => { let p = b, a = curl[i] * .75, o = (i - 1.5) * .10 * spread; [.0080, .0070, .0060].forEach((r, j) => { const l = long[i][j], q = [p[0] + sin(o) * cos(a) * l, p[1] + cos(o) * cos(a) * l, p[2] + sin(a) * l]; add(p, q, r, [.0071, .0061, .0042][j]); p = q; a += curl[i] * [1.05, .75, 0][j]; }); });
    { let p = [-.026, .026, .008], a = .35 + curl[4] * .5, o = -.85 * spread + curl[4] * .35; [.0120, .0092, .0078].forEach((r, j) => { const l = [.042, .032, .026][j], q = [p[0] + sin(o) * cos(a) * l, p[1] + cos(o) * cos(a) * l, p[2] + sin(a) * l]; add(p, q, r, [.0094, .0080, .0052][j]); p = q; a += curl[4] * .45; o += curl[4] * .40; }); }
    base.forEach((b, i) => add([(i - 1.5) * .011, .004, .002], b, .0140, .0104)); add([0, -.26, -.01], [0, .004, 0], .029, .0215); return out;
  },
  /** Into the picture that is being painted (level.js calls it before the ink), W × H big. [q]: hands (two, or null), the time, how the light flickers, and the picture of how thick the blood lies. */
  draw(q, W, H, ink) {
    if (!this.gl || !this.ready) return; const gl = this.gl; if (!this.u && !this.uniforms()) return; this.used = true;
    const A = new Float32Array(this.N * 4).fill(9), B = new Float32Array(this.N * 4).fill(9), mid = new Float32Array(6), wide = [0, 0]; q.hands.forEach((h, n) => { if (!h) return; const m = this.hand(h), lo = [9, 9, 9], hi = [-9, -9, -9]; m.forEach((z, i) => { A.set(z.slice(0, 4), (n * 20 + i) * 4); B.set(z.slice(4), (n * 20 + i) * 4); for (let a = 0; a < 3; a++) for (const v of [z[a], z[a + 4]]) { lo[a] = min(lo[a], v); hi[a] = max(hi[a], v); } }); mid.set(lo.map((v, a) => (v + hi[a]) / 2), n * 3); wide[n] = hypot(...lo.map((v, a) => hi[a] - v)) / 2 + .03; });
    const D = new Float32Array(this.N * 8), was = gl.getParameter(gl.CURRENT_PROGRAM); D.set(A); D.set(B, this.N * 4); if (ink) ink.shapes(true); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.depthMask(false); gl.bindVertexArray(this.vao);
    gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, this.bones); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, this.N, 2, 0, gl.RGBA, gl.FLOAT, D); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, this.tex); if (q.wet) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, q.wet);
    [q.hands.some(Boolean), q.wet].forEach((on, i) => { if (!on) return; const {p, u} = this.p[i]; gl.useProgram(p); gl.uniform2f(u.res, W, H); gl.uniform1f(u.asp, W / H); gl.uniform1f(u.t, q.t); gl.uniform1f(u.light, q.light); gl.uniform1i(u.bones, 3); gl.uniform1i(u.wet, 2); gl.uniform4i(u.many, 0, 0, 0, 0); gl.uniform3fv(u.mid, mid); gl.uniform1fv(u.wide, wide); gl.drawArrays(gl.TRIANGLES, 0, 3); });
    gl.activeTexture(gl.TEXTURE0); gl.enable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.useProgram(was); if (ink) ink.shapes(false);
  },
};
