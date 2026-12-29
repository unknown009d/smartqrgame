'use strict';
// Draws the campus with WebGL: once for the stage, and once more for the phone's camera.
class Renderer {
  constructor(canvas, world, glsl) {
    const gl = this.gl = canvas.getContext('webgl2', {antialias: !LIGHT, alpha: false, preserveDrawingBuffer: false, powerPreference: 'high-performance'});
    if (!gl) throw new Error('This browser has no WebGL 2.');
    this.canvas = canvas;
    // First light: cool shade, one low warm sun, mist that takes on the colour of the sky behind it.
    const HILLS = `{ float o = dot(d, orb); c = mix(c, mix(vec3(1.05, .60, .30), vec3(1., .98, .92), hour.x * hour.x), smoothstep(.9972, .9976, o) * step(-.06, orb.y)); float mo = dot(d, sun); c = mix(c, vec3(.93, .94, .88) * (.92 + .10 * puff(d.xy * 90.)), smoothstep(.99935, .99955, mo) * hour.w); c += vec3(.10, .13, .18) * pow(max(mo, 0.), 90.) * hour.w;
  if (hour.z > 0. && d.y > .01) { vec3 q = d * 130., i = floor(q); float r = h3(i.xy + i.z * 17.3), w = length(fract(q) - .5); c += vec3(.85, .90, 1.) * step(.988, r) * smoothstep(.34, .05, w) * hour.z * smoothstep(.01, .25, d.y) * (.4 + 60. * (r - .988)); } }

  if (wx.x > .01 && d.y > .015) { vec2 p = d.xz / (d.y + .16) * 1.5 + vec2(.006, .003) * drift.x, o = p + normalize(orb.xz) * .16; float a = cloud(p), z = smoothstep(.50 - drift.y, .66 - drift.y, a) * smoothstep(.015, .16, d.y) * smoothstep(0., .3, wx.x); float body = max(a - .50 + drift.y, 0.), li = clamp(.55 + (a - cloud(o)) * 3.5 - body * wx.x * .9 + (puff(p * .55 + 3.) - .5) * wx.x * .9, 0., 1.), br = (puff(vec2(dot(p, vec2(.8, .6)) * 3., dot(p, vec2(-.6, .8)) * 16.)) - .5) * .5; li = mix(li, (floor(li * 4. + br) + smoothstep(.2, .8, fract(li * 4. + br))) / 4., .6 * min(wx.x * 2., 1.)); c = mix(c, mix(SK[8], SK[9], clamp(li, 0., 1.)), z * mix(.82, .97, min(wx.x * 1.6, 1.))); }
  float az = atan(d.x, -d.z) / 6.2831853 + .5, h = d.y;   // hills: straight ridges, one behind the other
  for (int i = 0; i < 3; i++) { float n = 26. + float(i) * 11., x = az * n, k = floor(x), a = h1(mod(k, n) + float(i) * 57.), b = h1(mod(k + 1., n) + float(i) * 57.), top = (.115 - .034 * float(i)) * (.45 + mix(a, b, fract(x))) , w = fwidth(h) + 1e-5;
    vec3 col = mix(vec3(.16, .33, .38) * SK[7] / vec3(.54, .70, .74), air(vec3(d.x, .03, d.z)), mix(.80 - .17 * float(i), .94 - .04 * float(i), min(deep.x * 1.6, 1.))) * (b > a ? 1.04 : .95) + SK[7] * vec3(.16, .19, .24) * snow.y * (1. - .9 * min(deep.x * 1.6, 1.)); c = mix(c, col, 1. - smoothstep(top - w, top + w, h)); }
  c = mix(c, air(vec3(d.x, max(d.y, 0.) * .3, d.z)), clamp(wx.y * 1.06 * exp(-max(d.y, 0.) * 3.2) + wx.z * .35 * exp(-max(d.y, 0.) * 9.) + snow.x * .55 * exp(-max(d.y, 0.) * 7.), 0., .985));`;
    const AIR = glsl ? glsl.air : `
uniform vec3 sun, orb, SK[10]; uniform vec4 hour;
float h1(float n){ return fract(sin(n * 91.7) * 4358.545); }
vec3 air(vec3 d){ float s = max(dot(normalize(d.xz + 1e-5), normalize(orb.xz)), 0.); return mix(mix(SK[0], SK[1], pow(s, 2.4)), mix(SK[2], SK[3], s), smoothstep(-.02, .62, d.y)) + SK[4] * pow(max(dot(d, orb), 0.), 16.); }`;
    const LIT = `#version 300 es
precision highp float; precision highp sampler2DShadow;
in vec3 P, N, C; in vec2 U; flat in float M; in vec4 S;
#ifdef INK_MRT
layout(location=0) out vec4 O; layout(location=1) out vec4 G;
#else
out vec4 O;
#endif
#ifdef DRAWN
uniform vec3 look;
#endif
uniform sampler2D sheet; uniform sampler2DShadow shade; uniform vec3 eye; uniform vec3 wind; uniform vec2 deep; uniform float inside, mist, only, facet; uniform vec2 lamps[19]; uniform vec4 win[8], rooms[8];
${AIR}
float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float soft(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h2(i), h2(i + vec2(1., 0.)), f.x), mix(h2(i + vec2(0., 1.)), h2(i + 1.), f.x), f.y); }
${Weather.GLSL}
uniform vec4 dread, her; uniform vec3 beam, beamAt; uniform vec4 fire, blue, red; // the haunted hours: how dark, how many lamps live, the phone's torch, seconds; where she is
vec3 glow_(vec3 P, vec3 n, vec4 o, vec3 c){ if (o.w == 0.) return vec3(0.); vec3 q = o.xyz - P; float l = length(q); return c * abs(o.w) * (.22 + .78 * max(dot(n, q / l), 0.)) / (.30 + l * l); }
vec3 blaze(vec3 P, vec3 n){ return glow_(P, n, fire, fire.w < 0. ? vec3(.16, .42, 1.) : vec3(1., .47, .16)) + glow_(P, n, blue, vec3(.14, .36, 1.)) + glow_(P, n, red, vec3(1., .09, .05)); } // candles, and two lamps
float afar(float m){ m = max(m - 25., 0.) / 60.; return deep.x * m * sqrt(m) / (1. + .35 * m); } // the air between: nothing close by, much far off
vec3 torch(vec3 P, vec3 n, float rag){ vec3 q = P - beamAt; float l = length(q); q /= l; float c = dot(q, beam) + rag * .02; return vec3(1.04, 1., .88) * 2.9 * dread.z * (smoothstep(.83, .93, c) * .42 + smoothstep(.92, .975, c) * .58 + .035 * smoothstep(.1, .8, c)) * (.26 + .74 * abs(dot(n, q))) / (1. + .085 * l * l) * (.20 + .80 * smoothstep(.3, 3.6, l)); }
float dice(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
// One lamp's own life: most are dead, the others come on slowly, sag, and go out again, each in its own time
float lamp1(vec2 c, float s){ float a = dice(c + s * 7.1), b = dice(c * 1.7 + 3.3 + s), q = fract(dread.w / (17. + 27. * b) + a * 7.); if (a < .5) return 0.; float on = smoothstep(.10, .24, q) * (1. - smoothstep(.56, .60, q)); return on * (.5 + .5 * b) * (1. - .75 * smoothstep(.62, .85, sin(dread.w * (.9 + b) + a * 40.) * sin(dread.w * .31 + b * 20.))); }
float loose(vec3 P){ vec2 g = vec2(P.x, -P.z) / 4.6, i = floor(g), f = fract(g); f = f * f * (3. - 2. * f); float s = floor((P.y + .4) / 3.4); return dread.y * mix(mix(lamp1(i, s), lamp1(i + vec2(1., 0.), s), f.x), mix(lamp1(i + vec2(0., 1.), s), lamp1(i + 1., s), f.x), f.y) * mix(1., smoothstep(2.5, 9., length(P - her.xyz)), her.w); }
void main(){
  vec3 b = C, n = facet > .5 ? normalize(cross(dFdx(P), dFdy(P))) : normalize(N); float a = 1.; int m = int(M + .5); vec2 g = vec2(P.x, -P.z);
  if (m == 1) b = texture(sheet, U).rgb;
  else if (m == 41) b = texture(sheet, U).rgb;
  else if (m == 10) { vec4 t = texture(sheet, U); if (t.a < .04) discard; b = vec3(1., .93, .80); a = t.a * .85; }
  else if (m == 2) b *= .95 + .09 * h2(floor(g / 1.2 + .5));
  else if (m == 6) { if (P.y < 1.0 && abs(n.y) < .5) b = mix(vec3(.25, .47, .50), b, step(.965, P.y)); }
  else if (m == 7 && abs(n.y) < .5) { float s = abs(n.x) > .5 ? P.z : P.x; vec2 q = vec2(s / 2.6, (P.y - .1) / 3.15), f = fract(q); float w = step(.22, f.x) * step(f.x, .78) * step(.34, f.y) * step(f.y, .8), on = step(.66, h2(floor(q) + 3.)); b = mix(b, mix(vec3(.16, .30, .36), vec3(1.7, 1.15, .62), on) * (1. - .5 * step(.485, f.x) * step(f.x, .515)), w); }
  vec3 lit, away = P - eye; float far = length(away); vec3 d = away / far;
  if (m == 33) { float e = pow(1. - abs(dot(normalize(N), d)), 1.5), k = exp(-far * .035); O = vec4(C * (.42 + .20 * dot(normalize(N), vec3(0., 1., 0.)) + .95 * e) * vec3(.70, .95, 1.06), only * smoothstep(.16, 1.0, U.y) * (.62 + .36 * e) * k); return; }
#ifdef INK_MRT
  { vec3 e = dot(n, d) > 0. ? -n : n; e /= abs(e.x) + abs(e.y) + abs(e.z); if (e.z < 0.) e.xy = (1. - abs(e.yx)) * vec2(e.x < 0. ? -1. : 1., e.y < 0. ? -1. : 1.); G = vec4(e.xy, m == 11 ? 9. : m == 1 || m == 10 ? 8. : dot(C, vec3(.37, .61, .23)), 1. / gl_FragCoord.w); }
#endif
#ifdef DRAWN
  bool up = abs(n.y) > .5; vec2 g3 = up ? g : vec2(dot(P.xz, normalize(vec2(-n.z, n.x) + 1e-5)), P.y); float st = soft(mat2(.8, .6, -.6, .8) * g3 * vec2(1.3, 9.)), rag = (soft(g3 * 5.) - .5) * .30 + (st - .5) * .22, band = 0.;
  if (m != 1 && m != 10 && m != 5) { float leafy = smoothstep(.02, .16, b.g - max(b.r, b.b)), k = inside > .5 ? .5 : 1.; b = mix(b, vec3(dot(b, vec3(.3, .55, .15))) * vec3(.80, 1.12, .84), leafy * .45); b *= 1. + look.y * k * ((st - .5) * .20 + (soft(g3 * .55 + 7.) - .5) * .26); }
#endif
  float wet = 0., leaf = smoothstep(.02, .16, C.g - max(C.r, C.b)), pud = 0., st_ = 0., cov = 0., below = 0.;
  float pool = 0.; bool house = P.x > (P.z < -10.6 && P.z > -13.4 ? -18.6 : -14.6) && P.x < 16.2 && P.z < .12 && P.z > -18.7 && P.y < 2.72;
  if (house) for (int i = 0; i < 19; i++) { vec2 q = g - lamps[i]; pool += exp(-dot(q, q) / 2.6); }
  bool in_ = inside > .5 && house; float spark = dread.x > 0. ? loose(P) * dread.x : 0., lamp_ = pool * spark; pool *= 1. - dread.x;
#ifdef DRAWN
  pool = mix(pool, (floor(pool * 3.) + smoothstep(.25, .75, fract(pool * 3.) + rag * .3)) / 3., look.x * .5);
#endif
  if (m == 5) lit = vec3(1.);
  else if (in_) {
    float k = .82 + .12 * n.x * n.x + (n.y > 0. ? .18 : -.16) * n.y; if (P.y < .3 && abs(n.y) < .5) k *= .8 + .66 * P.y;
    lit = (mix(vec3(.27, .33, .40), vec3(.40, .55, .60), hour.x) + vec3(.62, .43, .24) * min(pool, 1.25) * mix(1.25, 1., hour.x)) * k;
    float beam = 0.; for (int i = 0; i < 8; i++) {
      vec4 w = win[i], r = rooms[i]; if (g.x < r.x || g.x > r.z || g.y < r.y || g.y > r.w) continue;
      float t = w.x < .5 ? (-14.3 - g.x) / sun.x : (18.4 - g.y) / -sun.z, y = P.y + sun.y * t, q = abs((w.x < .5 ? g.y - sun.z * t : g.x + sun.x * t) - w.y);
      beam += step(0., t) * smoothstep(w.z + .05, w.z - .05, q) * smoothstep(w.w - .05, w.w + .05, y) * smoothstep(2.25, 2.15, y) * smoothstep(.02, .07, q) * smoothstep(.02, .07, abs(y - 1.55));
    }
    lit += SK[5] * 1.7 * min(beam, 1.) * max(dot(n, sun), 0.);
  } else {
    float s = 0.; vec3 q = S.xyz / S.w * .5 + .5; float t = max(dot(n, sun), 0.);
    if (q.x > 0. && q.x < 1. && q.y > 0. && q.y < 1.) { q.z -= .0016 + .004 * (1. - t); for (int i = 0; i < 4; i++) s += texture(shade, vec3(q.xy + (vec2(i & 1, i >> 1) - .5) / 2600., q.z)); s *= .25; } else s = 1.;
    if (wx.x > 0.) s *= under(g, vec2(wind.x, -wind.y) * wind.z * .035); wet = wx.w; if (wet > .01 && m != 1 && m != 5 && m != 10) { bool top_ = n.y > .6 && m != 11; b *= mix(1., top_ ? mix(.62, .80, leaf) : .86, wet); st_ = soft(vec2(P.x * .8, P.z * 7.)); if (top_) pud = smoothstep(.555, .575, soft(P.xz * .42) * .64 + soft(P.xz * 1.3 + 7.) * .36 + (wet - 1.) * .22) * (1. - leaf) * smoothstep(-.5, .2, wet); }
#ifdef INK_MRT
    G.z += .22 * pud;
#endif
#ifdef DRAWN
    { float x_ = s * smoothstep(0., .5, t); band = mix(x_, .70 * smoothstep(.30, .36, x_ + rag * step(.001, x_)) + .30 * smoothstep(.72, .78, x_ + rag), look.x); t = band; s = 1.; }
#endif
    if (snow.y > .004 && !house && m != 1 && m != 5 && m != 10 && m < 31) { below = P.y < .3 ? 1. - smoothstep(-.02, .04, C.g - max(C.r, C.b)) : 0.; cov = lies(P, n.y, below) * (P.y < 2.9 && (P.z > 0. && P.z < 2.4 && abs(P.x) < 2.6 || abs(P.z - 18.45) < .95 && abs(P.x - 68.5) < 2.3) ? 0. : 1.) * (1. - .6 * below * smoothstep(.04, .07, P.y)); if (m == 11) cov = snow.y * (.30 + .62 * smoothstep(.0, .5, U.y)); b = mix(b, white(P, below), cov); }
#ifdef INK_MRT
    if (m != 11 && cov > 0.) G.z = mix(G.z, .92 - .12 * below, cov);
#endif
    if (m == 11) t = .55; if (m == 7) t *= .9;
    lit = mix(SK[6], SK[7], n.y * .5 + .5) * mix(1.3, 1., hour.x) + SK[5] * t * s;
    lit += pow(1. - abs(dot(n, d)), 3.) * .22 * SK[5] * max(dot(d, sun), 0.);
    if (house) lit += vec3(.95, .60, .30) * min(pool, 1.) * .75;
  }
  if (m == 1) lit = max(lit, vec3(.86, .84, .80) * mix(.62, 1., max(hour.x, inside)));
#ifdef DRAWN
  if (!in_ && m != 1 && m != 5 && m != 10) lit *= mix(vec3(1.), mix(vec3(.84, .94, 1.05), vec3(1.05, 1.01, .94), band * (1. - .8 * wx.x * wx.x)), look.z) * .88;
#endif
  if (dread.x > 0.) {
#ifdef DRAWN
    float edge = rag;
#else
    float edge = 0.;
#endif
    if (m == 31) lit = vec3(1.); else { if (m == 5) lit = mix(lit, vec3(.07 + 1.1 * spark), dread.x); else lit = lit * mix(1., in_ ? .07 : .44, dread.x) + vec3(1., .78, .50) * min(lamp_, 1.25) * .8; lit += torch(P, n, edge) + blaze(P, n); }
  }
  if (cov > 0.) lit = paler(lit, cov); vec3 c = b * lit;
  if (wet > .01 && n.y > .6 && m != 1 && m != 5 && m != 10 && m != 11) { float ri = wx.z > .02 && far < 16. ? rings(g, wind.z) * smoothstep(16., 5., far) : 0., fr = pow(1. - abs(dot(n, d)), 3.); vec3 sky = air(normalize(reflect(d, vec3(0., 1., 0.)) + vec3(0., ri * .5, 0.))) * (.80 + .22 * st_); c = mix(c, sky, (pud * (.30 + .58 * fr) + (1. - pud) * (1. - leaf) * wet * .20 * fr) * (1. - cov)); c += SK[7] * ri * (.20 + .22 * pud) * (1. - .7 * leaf); }
  if (!in_ || deep.y > .5) c = mix(c, air(vec3(d.x, max(d.y, 0.) * .5, d.z)), veil(1. - exp(-far * mist * (.55 + .9 * exp(-max(P.y, 0.) * .3)) - afar(far)), P, wind.z));
  else c = mix(c, vec3(.40, .52, .54) * mix(.5, 1., hour.x) * (1. - .9 * dread.x), 1. - exp(-far * .012));
  O = vec4(c, a * only);
}`;
    const VERT = `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec3 c; layout(location=3) in vec2 u; layout(location=4) in float m;
uniform mat4 vp, light, model; uniform vec3 stretch, wind; uniform vec4 paint; uniform vec2 snow; out vec3 P, N, C; out vec2 U; flat out float M; out vec4 S;
void main(){ vec4 w = model * vec4(p, 1.); if (m > 10.5) { float k = u.y * (.16 + .13 * sin(wind.z * 2.1 - dot(w.xz, wind.xy) * .55) + .05 * sin(wind.z * 5. + w.x * 3.)); w.xz += wind.xy * k * 1.3; w.y -= k * .35 + u.y * .16 * snow.y; } P = w.xyz; N = mat3(model) * (n / stretch); C = mix(c, paint.rgb, paint.a); U = u; M = m; S = light * w; gl_Position = vp * w; }`;
    const useInk = LOOK && (typeof Gfx === 'undefined' || Gfx.useInk);
    this.lit = glsl ? this.program(glsl.v, glsl.f.replace('AIR', AIR).replace('precision highp float;', `${LOOK ? '#define DRAWN\n' : ''}${useInk ? '#define INK_MRT\n' : ''}${typeof LIGHT !== 'undefined' && LIGHT ? '#define LIGHT\n' : ''}precision highp float;`)) : this.program(VERT, LOOK ? LIT.replace('precision highp float;', `#define DRAWN\n${useInk ? '#define INK_MRT\n' : ''}precision highp float;`) : LIT); if (useInk) this.ink = new Ink(this);
    this.dark = this.program(`#version 300 es
layout(location=0) in vec3 p; uniform mat4 vp; void main(){ gl_Position = vp * vec4(p, 1.); }`, `#version 300 es
precision mediump float; void main(){}`);
    // Small things in the air. c.a: under 0 a soft glow, up to 1 a spot of light, from 2 on a leaf, turned by the rest of it
    this.dots = this.program(`#version 300 es
layout(location=0) in vec4 p; layout(location=1) in vec4 c; uniform mat4 vp; uniform float scale; out vec4 C; out float near;
void main(){ gl_Position = vp * vec4(p.xyz, 1.); gl_Position.z -= .0004 * gl_Position.w; gl_PointSize = clamp(p.w * scale / gl_Position.w, 1.5, p.w > .3 ? 700. : 90.); C = c; near = smoothstep(.5, 1.5, gl_Position.w); }`, `#version 300 es
precision highp float; in vec4 C; in float near; out vec4 O; void main(){ vec2 q = gl_PointCoord * 2. - 1.; float d = length(q);
  if (C.a < 1.5) { float a = (C.a < 0. ? -C.a * pow(1. - smoothstep(0., 1., d), 2.) : C.a * (1. - smoothstep(.75, 1., d))) * near; O = vec4(C.rgb * a, 0.); return; }
  float t = C.a - 2., flat_ = mix(.22, 1., abs(cos(t * .73))); q = mat2(cos(t), sin(t), -sin(t), cos(t)) * q; q.y += .16 * q.x * q.x - .06; float w = .46 * flat_ * pow(max(1. - q.x * q.x, 0.), .8) * (1. - .28 * q.x), e = fwidth(q.y) * 1.2, a = smoothstep(w + e, w - e, abs(q.y)) * near;
  vec3 c = C.rgb * (q.y > 0. ? 1.12 : .84); c = mix(c, C.rgb * .32, smoothstep(w - .16, w, abs(q.y)) * .75); O = vec4(c * a, a); }`);
    this.dome = this.program(`#version 300 es
out vec2 q; void main(){ q = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.); gl_Position = vec4(q, 1., 1.); }`, `#version 300 es
precision highp float; in vec2 q; out vec4 O; uniform vec3 f, r, u; uniform vec4 lens, wx; uniform vec2 drift, snow, deep;
${AIR}
float h3(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float puff(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h3(i), h3(i + vec2(1., 0.)), f.x), mix(h3(i + vec2(0., 1.)), h3(i + 1.), f.x), f.y); }
float cloud(vec2 p){ return puff(p) * .5 + puff(p * 2.1 + 5.) * .27 + puff(p * 4.3 + 11.) * .15 + puff(p * 8.7 + 3.) * .08; }
void main(){
  vec3 d = normalize(f + r * (q.x - lens.z) * lens.y / lens.x + u * (q.y - lens.w) / lens.x), c = air(d);
  ${glsl ? glsl.sky : HILLS}
  O = vec4(c, 1.); }`);
    this.empty = gl.createVertexArray(); this.rain = new Rain(this);
    this.parts = {}; for (const k in world) this.parts[k] = this.upload(world[k]);
    const ball = new Mesh(); ball.ball(0, 0, 0, 1, 1, [1, 1, 1]); this.ball = this.upload(this.smooth());
    this.block = (() => { const m = new Mesh(); m.box(-.5, -.5, .5, .5, 0, 1, [1, 1, 1]); return this.upload(m); })();
    this.round = this.upload(this.limb()); this.trunk = this.upload(this.limb([[0, 0, -1], [.62, .0, -.7], [.78, .04, 0], [.76, .3, 0], [.94, .68, 0], [1, .84, .25], [.8, .95, .75], [.34, 1, .95], [0, 1, 1]]));

    this.dotBuf = gl.createBuffer(); this.dotVao = gl.createVertexArray(); gl.bindVertexArray(this.dotVao); gl.bindBuffer(gl.ARRAY_BUFFER, this.dotBuf);
    for (const i of [0, 1]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, i * 16); }
    this.sheet = gl.createTexture(); this.redrawSheet();
    this.shadows();
  }
  program(v, f) {
    const gl = this.gl, p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n.replace('[0]', '')] = gl.getUniformLocation(p, n); }
    return {p, u};
  }
  upload(m) {
    const gl = this.gl, vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(m.a), gl.STATIC_DRAW);
    let at = 0; [3, 3, 3, 2, 1].forEach((n, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 48, at); at += n * 4; });
    m.a = null; return {vao, n: m.n};
  }
  smooth() { const low = typeof Gfx !== 'undefined' && Gfx.bootQuality === 'low', m = new Mesh(), P = LOOK ? (low ? 6 : 10) : 5, Q = LOOK ? (low ? 10 : 16) : 7, at = (i, j) => { const a = PI * i / P, b = 2 * PI * j / Q; return [sin(a) * cos(b), cos(a), sin(a) * sin(b)]; }; for (let i = 0; i < P; i++) for (let j = 0; j < Q; j++) for (const [p, q] of [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]]) { const c = at(i + p, j + q); m.v(c, c, [1, 1, 1]); } return m; }
  /** Round, from 0 to 1 upwards, with rounded ends: arms, legs, bodies. */
  limb(prof = [[0, 0, -1], [.55, .015, -.8], [.9, .06, -.4], [1, .14, 0], [1, .86, 0], [.9, .94, .4], [.55, .985, .8], [0, 1, 1]]) {
    const low = typeof Gfx !== 'undefined' && Gfx.bootQuality === 'low', m = new Mesh(), Q = LOOK ? (low ? 9 : 14) : 7;
    for (let i = 0; i < prof.length - 1; i++) for (let j = 0; j < Q; j++) for (const [p, q] of [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]]) { const [r, y, up] = prof[i + p], b = 2 * PI * (j + q) / Q, k = sqrt(1 - up * up); m.v([r * cos(b), y, r * sin(b)], [k * cos(b), up, k * sin(b)], [1, 1, 1]); }
    return m;
  }
  redrawSheet() { const gl = this.gl; gl.bindTexture(gl.TEXTURE_2D, this.sheet); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, SHEET); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); const ext = gl.getExtension('EXT_texture_filter_anisotropic'); if (ext) gl.texParameteri(gl.TEXTURE_2D, ext.TEXTURE_MAX_ANISOTROPY_EXT, 8); }
  /** Has the sun moved on far enough to draw the shadows again? */
  moved(q) { const a = this.sun, b = q.sun; return a[0] * b[0] + a[1] * b[1] + a[2] * b[2] < .99998; }
  /** Only the sun moves, so they're worked out again when it has. */
  shadows() {
    const gl = this.gl, size = min(4096, gl.getParameter(gl.MAX_TEXTURE_SIZE)), make = !this.shade, L = this.sun = Sky.now().sun;
    const r = (d => { const l = hypot(...d); return d.map(q => q / l); })([L[2], 0, -L[0]]), u = [L[1] * r[2] - L[2] * r[1], L[2] * r[0] - L[0] * r[2], L[0] * r[1] - L[1] * r[0]], c = [18, 0, 19], S = 72, D = 110, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    this.light = new Float32Array([r[0] / S, u[0] / S, -L[0] / D, 0, r[1] / S, u[1] / S, -L[1] / D, 0, r[2] / S, u[2] / S, -L[2] / D, 0, -dot(r, c) / S, -dot(u, c) / S, dot(L, c) / D, 1]);
    if (make) { this.shade = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.shade); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, size, size, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    this.shadeTo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.shadeTo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.shade, 0); gl.drawBuffers([gl.NONE]); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.shadeTo); gl.disable(gl.SCISSOR_TEST); gl.depthMask(true); gl.viewport(0, 0, size, size); gl.enable(gl.DEPTH_TEST); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(this.dark.p); gl.uniformMatrix4fv(this.dark.u.vp, false, this.light); gl.bindVertexArray(this.parts.base.vao); gl.drawArrays(gl.TRIANGLES, 0, this.parts.base.n);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  /** A camera at x, y, v looking in direction yaw, pitch down; ox, oy move the picture's middle (in half widths). */
  static camera(x, y, v, yaw, pitch, fov, aspect, ox = 0, oy = 0, near = .06, far = 260) {
    const f = [sin(yaw) * cos(pitch), -sin(pitch), -cos(yaw) * cos(pitch)], r = [cos(yaw), 0, sin(yaw)], u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]], e = [x, y, -v];
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], t = 1 / Math.tan(fov / 2), A = t / aspect, V = [[...r, -dot(r, e)], [...u, -dot(u, e)], [-f[0], -f[1], -f[2], dot(f, e)]];
    const P = [[A, 0, -ox, 0], [0, t, -oy, 0], [0, 0, (far + near) / (near - far), 2 * far * near / (near - far)], [0, 0, -1, 0]], vp = new Float32Array(16);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) vp[j * 4 + i] = P[i][0] * V[0][j] + P[i][1] * V[1][j] + P[i][2] * V[2][j] + (j === 3 ? P[i][3] : 0);
    return {vp, eye: e, f, r, u, t, aspect, ox, oy, x, y, v, yaw, pitch};
  }
  /** The part of camera [c]'s picture inside the corners [q] (top left, top right, bottom right, bottom left; -1..1), as a camera of its own. */
  static through(c, q) {
    const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q, ax = x1 - x2, bx = x3 - x2, ay = y1 - y2, by = y3 - y2, sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3, den = ax * by - bx * ay || 1e-9, g = (sx * by - bx * sy) / den, h = (ax * sy - sx * ay) / den;
    // From the piece (0..1, downwards) to the picture, and back
    const [A, B, C, D, E, F] = [x1 - x0 + g * x1, x3 - x0 + h * x3, x0, y1 - y0 + g * y1, y3 - y0 + h * y3, y0], I = [[E - F * h, C * h - B, B * F - C * E], [F * g - D, A - C * g, C * D - A * F], [D * h - E * g, B * g - A * h, A * E - B * D]];
    const mx = (x0 + x1 + x2 + x3) / 4, my = (y0 + y1 + y2 + y3) / 4, W = (x, y) => I[2][0] * x + I[2][1] * y + I[2][2], k = 1 / W(mx, my), far = min(...q.map(p => W(...p) * k)) * .999;
    const X = I[0].map((n, i) => (2 * n - I[2][i]) * k), Y = I[1].map((n, i) => (I[2][i] - 2 * n) * k), Q = I[2].map(n => n * k), vp = new Float32Array(16), m = c.vp;
    for (let j = 0; j < 16; j += 4) { const a = m[j], b = m[j + 1], w = m[j + 3]; vp[j] = X[0] * a + X[1] * b + X[2] * w; vp[j + 1] = Y[0] * a + Y[1] * b + Y[2] * w; vp[j + 2] = m[j + 2] * far; vp[j + 3] = Q[0] * a + Q[1] * b + Q[2] * w; }
    // The same for directions, for the sky
    const dir = (x, y, w) => [0, 1, 2].map(i => c.f[i] * w + c.r[i] * (x - c.ox * w) * c.aspect / c.t + c.u[i] * (y - c.oy * w) / c.t), a = dir(A / 2, D / 2, g / 2), b = dir(-B / 2, -E / 2, -h / 2), o = dir(C + (A + B) / 2, F + (D + E) / 2, 1 + (g + h) / 2);
    const tall = (y0 + y1 - y2 - y3) / 2; return {...c, vp, f: o, r: a, u: b, t: 1, aspect: 1, ox: 0, oy: 0, focus: 2 * c.t / tall, ahead: c.f};
  }
  /** Which way a point of the picture looks: x, y, z, of length 1. */
  static towards(c, nx, ny) { const a = (nx - c.ox) * c.aspect / c.t, b = (ny - c.oy) / c.t, d = [0, 1, 2].map(i => c.f[i] + c.r[i] * a + c.u[i] * b), l = hypot(...d); return d.map(q => q / l); }
  /** Where a point of the screen (-1..1) meets the ground. */
  static ground(c, nx, ny) { const a = (nx - c.ox) * c.aspect / c.t, b = (ny - c.oy) / c.t, d = [0, 1, 2].map(i => c.f[i] + c.r[i] * a + c.u[i] * b); if (d[1] > -.02) return null; const k = -c.eye[1] / d[1]; return [c.eye[0] + d[0] * k, -(c.eye[2] + d[2] * k)]; }
  static project(c, x, y, v) { const m = c.vp, z = -v, w = m[3] * x + m[7] * y + m[11] * z + m[15]; return [(m[0] * x + m[4] * y + m[8] * z + m[12]) / w, (m[1] * x + m[5] * y + m[9] * z + m[13]) / w, w]; }

  draw(cam, w, h, {inside, full, names, people, dots, roof = 0, mist = .012, wind = [.8, -.3, 0]}) {
    this.cam = cam; const gl = this.gl, {u} = this.lit, ink = this.ink?.ok && this.ink, sky = Sky.now(), deep = Weather.deep(mist, sky.mist); mist = mist * sky.mist + (sky.wx ? Weather.haze(mist) : 0); if (this.moved(sky)) this.shadows(); if (ink) ink.begin(w, h);
    gl.viewport(0, 0, w, h); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, w, h); gl.clear(gl.DEPTH_BUFFER_BIT); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
    { const d = this.dome; gl.useProgram(d.p); Sky.give(gl, d.u, sky, true, wind[2]); gl.uniform2fv(d.u.deep, deep); gl.uniform3fv(d.u.f, cam.f); gl.uniform3fv(d.u.r, cam.r); gl.uniform3fv(d.u.u, cam.u); gl.uniform4f(d.u.lens, cam.t, cam.aspect, cam.ox, cam.oy); gl.bindVertexArray(this.empty); gl.drawArrays(gl.TRIANGLES, 0, 3); }
    ink && ink.shapes(true); gl.enable(gl.DEPTH_TEST);
    gl.useProgram(this.lit.p); if (LOOK) gl.uniform3f(u.look, LOOK.bands, LOOK.stroke, LOOK.cool); gl.uniformMatrix4fv(u.vp, false, cam.vp); gl.uniformMatrix4fv(u.light, false, this.light); gl.uniform3fv(u.eye, cam.eye); Sky.give(gl, u, sky, true); gl.uniform1f(u.inside, inside ? 1 : 0); gl.uniform1f(u.mist, mist); gl.uniform2fv(u.deep, deep); gl.uniform1f(u.only, 1); gl.uniform3fv(u.wind, wind);
    gl.uniform2fv(u.lamps, LAMPS.flat()); gl.uniform4fv(u.win, PANES.flatMap(p => p.slice(0, 4))); gl.uniform4fv(u.rooms, PANES.flatMap(p => p.slice(4)));
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.sheet); gl.uniform1i(u.sheet, 0); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.shade); gl.uniform1i(u.shade, 1); gl.activeTexture(gl.TEXTURE0);
    const still = p => { gl.uniform1f(u.facet, 0); gl.uniformMatrix4fv(u.model, false, ONE); gl.uniform3f(u.stretch, 1, 1, 1); gl.uniform4f(u.paint, 0, 0, 0, 0); gl.bindVertexArray(p.vao); gl.drawArrays(gl.TRIANGLES, 0, p.n); };
    still(this.parts.base); still(this.parts.grass); if (full || cam.v > -60 && cam.pitch < 1) still(this.parts.gate); if (full || roof > .99) still(this.parts.upper);
    gl.uniform1f(u.facet, LOOK ? 0 : 1); gl.uniform2f(u.snow, 0, 0); people(this); if (sky.wx) gl.uniform2fv(u.snow, Weather.snow);
    ink && ink.shapes(false); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    if (!full && roof > .01 && roof <= .99) { gl.depthMask(true); gl.colorMask(false, false, false, false); still(this.parts.upper); gl.colorMask(true, true, true, true); gl.depthMask(false); gl.depthFunc(gl.LEQUAL); gl.uniform1f(u.only, roof); still(this.parts.upper); gl.uniform1f(u.only, 1); gl.depthFunc(gl.LESS); }
    if (names) still(this.parts.names);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
    if (full && inside && sky === Sky.day) { gl.uniform1f(u.only, .055); still(this.parts.shaft); gl.uniform1f(u.only, 1); }
    if (dots && dots.length) {
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(this.dots.p); gl.uniformMatrix4fv(this.dots.u.vp, false, cam.vp); gl.uniform1f(this.dots.u.scale, h * (cam.focus ?? cam.t)); gl.bindVertexArray(this.dotVao); gl.bindBuffer(gl.ARRAY_BUFFER, this.dotBuf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(dots), gl.DYNAMIC_DRAW); gl.drawArrays(gl.POINTS, 0, dots.length / 8);
    }
    gl.depthMask(true); gl.disable(gl.SCISSOR_TEST); if (ink) { ink.haze = sky.wx ? mist * sky.wx[1] * Weather.out : 0; ink.deep = deep[0]; ink.end(w, h); } if (sky.wx && full) this.rain.draw(cam, w, h, ink, sky);
  }
  put(mesh, m, stretch, c) { const gl = this.gl, {u} = this.lit; gl.uniformMatrix4fv(u.model, false, m); gl.uniform3f(u.stretch, ...stretch); gl.uniform4f(u.paint, c[0], c[1], c[2], 1); gl.bindVertexArray(mesh.vao); gl.drawArrays(gl.TRIANGLES, 0, mesh.n); }
  /** From a to b (x, y, v), as thick as r. */
  bar(a, b, r, c, r2 = r, mesh = this.round) {
    const d = [b[0] - a[0], b[1] - a[1], -(b[2] - a[2])], l = hypot(...d) || .001, y = d.map(q => q / l), s = abs(y[1]) > .99 ? [1, 0, 0] : [0, 1, 0];
    let x = [y[1] * s[2] - y[2] * s[1], y[2] * s[0] - y[0] * s[2], y[0] * s[1] - y[1] * s[0]]; const k = hypot(...x); x = x.map(q => q / k); const z = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
    this.put(mesh, [x[0] * r, x[1] * r, x[2] * r, 0, ...d, 0, z[0] * r2, z[1] * r2, z[2] * r2, 0, a[0], a[1], -a[2], 1], [r * r, l * l, r2 * r2], c);
  }
  orb(x, y, v, rx, ry, c, rz = rx, yaw = 0) { const a = cos(yaw), b = sin(yaw); this.put(this.ball, [a * rx, 0, b * rx, 0, 0, ry, 0, 0, -b * rz, 0, a * rz, 0, x, y, -v, 1], [rx * rx, ry * ry, rz * rz], c); }
  cube(x, y, v, w, h, d, yaw, c) { const a = cos(yaw), b = sin(yaw); this.put(this.block, [a * w, 0, b * w, 0, 0, h, 0, 0, -b * d, 0, a * d, 0, x, y, -v, 1], [w * w, h * h, d * d], c); }

  /** Somebody at x, v facing h. [gait]: metres walked, for the legs; cane and phone for the one we follow. */
  person(p) {
    const {x, v, h, gait = 0, go = 0, shirt = [.62, .45, .25], shirt2, jacket, shoes, legs = [.23, .24, .30], skin = [.62, .43, .32], hair = [.12, .10, .10], cane, phone, sit} = p;
    const s = sin(h), c = cos(h), at = (r, y, f) => [x + r * c + f * s, y, v - r * s + f * c], w = gait * PI / .72, bob = go * .018 * abs(cos(w)), k = go * .34;
    const shoeCol = shoes === 'formal' ? [.06, .06, .08] : shoes === 'sport' ? [.075, .08, .095] : [.16, .13, .12], sr1 = shoes === 'formal' ? .045 : shoes === 'sport' ? .054 : .05, sr2 = shoes === 'formal' ? .036 : shoes === 'sport' ? .046 : .045;
    for (const q of [-1, 1]) {
      const a = k * sin(w) * q, hip = at(q * .09, .92 + bob, 0), knee = at(q * .095, .50 + bob * .5 + max(0, -cos(w) * q) * .05 * go, a * .55 + .05 * go), foot = at(q * .1, .07 + max(0, cos(w) * q) * .07 * go, a - .02);
      this.bar(hip, knee, .085, legs); this.bar(knee, foot, .066, legs); this.bar(at(q * .1, foot[1] - .02, a - .07), at(q * .105, foot[1] - .03, a + .17), sr1, shoeCol, sr2);
    }
    { const y = .84 + bob, H = .68; if (jacket && typeof Photos !== 'undefined') { const B = Photos.biker(this), tm = [c * .205, 0, s * .205, 0, 0, H, 0, 0, -s * .125, 0, c * .125, 0, x, y, -v, 1], lm = [c, 0, s, 0, 0, 1, 0, 0, -s, 0, c, 0, x, bob, -v, 1]; this.put(this.trunk, tm, [.042, H * H, .0156], shirt); this.put(B.shell, lm, [1, 1, 1], jacket); this.put(B.lapels, lm, [1, 1, 1], jacket.map(z => z * .78)); this.put(B.collar, lm, [1, 1, 1], jacket.map(z => z * .86)); this.put(B.zips, lm, [1, 1, 1], [.68, .71, .73]); } else this.put(this.trunk, [c * .205, 0, s * .205, 0, 0, H, 0, 0, -s * .125, 0, c * .125, 0, x, y, -v, 1], [.042, H * H, .0156], shirt); }
    this.bar(at(0, 1.4 + bob, 0), at(0, 1.56 + bob, .01), .05, skin); this.orb(...at(0, 1.66 + bob, .015), .098, .125, skin, .105, h); this.orb(...at(0, 1.705 + bob, -.015), .106, .1, hair, .112, h);
    if (!cane) for (const q of [-1, 1]) this.orb(...at(q * .036, 1.675 + bob, .112), .011, .013, [.08, .06, .06]);
    const slv = jacket || shirt, arm = (q, hand, elbow) => { this.bar(at(q * .175, 1.41 + bob, 0), elbow, .054, slv); this.bar(elbow, hand, .04, jacket ? slv : skin); this.orb(...hand, .045, .045, skin); };
    if (cane) {
      const swing = .18 + .52 * sin(gait * PI / 1.44), hand = at(-.2, 1.0 + bob, .3); arm(-1, hand, at(-.255, 1.13 + bob, .02));
      const tip = at(swing - .3, .03, 1.25); this.bar(hand, tip, .017, [.98, .98, .97]); this.bar(tip.map((q, i) => mix(q, hand[i], .2)), tip, .019, [.85, .16, .14]);
      this.bar(at(-.075, 1.68 + bob, .105), at(.075, 1.68 + bob, .105), .026, [.05, .05, .06], .018);
    } else arm(-1, at(-.27, .82 + bob, -k * .5 * sin(w)), at(-.27, 1.1 + bob, -.03));
    if (phone) { const hand = at(.12, 1.2 + bob, .3); arm(1, hand, at(.25, 1.13 + bob, .03)); this.cube(...at(.08, 1.17 + bob, .33), .08, .165, .012, h, [.06, .07, .1]); }
    else arm(1, at(.27, .82 + bob, k * .5 * sin(w)), at(.27, 1.1 + bob, -.03));
  }
  /** Orthonormal camera basis for first-person arms; reconstructs unit axes inside Renderer.through phone windows. */
  fpBasis(cam) {
    const c = cam || this.cam; if (!c?.eye) return null;
    if (c.ahead && c.yaw !== undefined && c.pitch !== undefined) {
      const yaw = c.yaw, pitch = c.pitch;
      const f = [sin(yaw) * cos(pitch), -sin(pitch), -cos(yaw) * cos(pitch)];
      const r = [cos(yaw), 0, sin(yaw)];
      const u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]];
      return {e: c.eye, r, u, f};
    }
    return {e: c.eye, r: c.r, u: c.u, f: c.f};
  }
  /** Map camera-local (right, up, forward) to world (x, y, v), already lifted to camera eye height. */
  fpPt(lx, ly, lz, cam) {
    const b = this.fpBasis(cam); if (!b) return [0, 0, 0];
    const {e, r, u, f} = b;
    return [e[0] + r[0] * lx + u[0] * ly + f[0] * lz, e[1] + r[1] * lx + u[1] * ly + f[1] * lz, -(e[2] + r[2] * lx + u[2] * ly + f[2] * lz)];
  }
  /** Unified simple low-poly biker sleeve + cuff + skin wrist + ball hand in true world coords (saves/restores this.rise). */
  fpArmWorld(sh, el, ha, yaw = 0, s = 1) {
    const prev = this.rise; this.rise = 0;
    const jacket = [.17, .22, .14], cuff = [.11, .15, .09], skin = [.72, .48, .32];
    const c1 = [mix(el[0], ha[0], .24), mix(el[1], ha[1], .24), mix(el[2], ha[2], .24)];
    this.bar(sh, el, .036 * s, jacket);
    this.bar(el, c1, .032 * s, cuff);
    this.bar(c1, ha, .026 * s, skin);
    this.orb(ha[0], ha[1], ha[2], .035 * s, .031 * s, skin, .033 * s, yaw);
    this.rise = prev;
  }
  /** Same unified simple 3D ball arm specified in camera-local (right, up, forward) coordinates. */
  fpArm(sh, el, ha, yaw = 0, s = 1, cam) {
    if (!this.fpBasis(cam)) return;
    this.fpArmWorld(this.fpPt(...sh, cam), this.fpPt(...el, cam), this.fpPt(...ha, cam), yaw, s);
  }
  /** The cane as the one who holds it sees it, with the unified simple 3D left ball hand + dark olive biker sleeve. */
  static caneAt(p) { const [a, b, d] = this.caneHeld(p), q = p.palm; if (!q) return [a, b]; const k = sm(q.k), up = q.hand.map((z, i) => z + q.dir[i] * .25); return [a.map((z, i) => mix(z, q.hand[i], k)), b.map((z, i) => mix(z, i === 1 ? .03 : q.hand[i], k)), a.map((z, i) => mix(mix(z, b[i], .25), up[i], k))]; }
  static caneHeld(p) { if (typeof Cane !== 'undefined' && Cane.active) return Cane.tipPos(p); const {x, v, h, gait} = p, s = sin(h), c = cos(h), at = (r, y, f) => [x + r * c + f * s, y, v - r * s + f * c]; return [at(-.33, .97 + .012 * abs(cos(gait * PI / .72)) * p.go, .32), at(.46 * sin(gait * PI / 1.44) - .30, .03, 1.5)]; }
  ownCane(p) {
    const [hand, tip] = Renderer.caneAt(p), m = k => tip.map((q, i) => mix(q, hand[i], k)), touching = (p.palm?.k || 0) > .5;
    if (!touching) {
      this.bar(m(.84), m(1.06), .0135, [.07, .07, .09], .0115);
      this.bar(m(.80), m(.85), .0105, [.45, .47, .50]);
      this.bar(m(.80), tip, .0085, [.96, .97, .95]);
      this.bar(m(.16), tip, .0105, [.86, .24, .16]);
    }
    if (this.fpBasis()) {
      const rise = this.rise || 0;
      const haW = [hand[0], hand[1] + rise, hand[2]];
      const shW = this.fpPt(-.38, -.46, -.02);
      const elW = [mix(shW[0], haW[0], .50), mix(shW[1], haW[1], .50) - .05, mix(shW[2], haW[2], .50)];
      this.fpArmWorld(shW, elW, haW, p.h || 0, .95);
    }
  }
  sign(p) { const {x, v, h} = p, c = cos(h), s = sin(h); for (const f of [-1, 1]) this.bar([x + f * .2 * s, 0, v + f * .2 * c], [x, .72, v], .19, [.95, .66, .24], .02); }
  bag(p) { this.cube(p.x, .02, p.v, .42, .34, .24, p.h, [.28, .35, .55]); this.cube(p.x, .1, p.v, .3, .18, .3, p.h, [.22, .28, .46]); }
  barricade(p) { const {x, v, h} = p, a = h, at = (l, y) => [x + l * cos(a), y, v - l * sin(a)]; for (const l of [-1.1, 1.1]) this.bar(at(l, 0), at(l, 1.1), .045, [.35, .33, .33]); for (const y of [.5, .9]) for (let i = 0; i < 6; i++) this.cube(...at(-1.1 + (i + .5) * 2.2 / 6, y), 2.2 / 6, .17, .05, h, i % 2 ? [.97, .95, .92] : [.84, .18, .14]); }
}
const ONE = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
