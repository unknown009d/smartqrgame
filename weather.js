'use strict';
// Clouds, mist, rain and snow. The day is clear unless the menu, or ?weather=rain in the address, says otherwise; "Changing" goes
// slowly from one to the next. It's made up, not the real weather in Agartala, and it never brings snow. The editor always has a clear day.
const Weather = {
  KINDS: {clear: [0, 0, 0], clouds: [.62, 0, 0], mist: [.35, 1, 0], rain: [1, .15, 1], snow: [.95, .12, 0, 1]}, SPAN: 6, // minutes one weather lasts
  pick: 'clear', v: new Float32Array(4), turn: 0, hurry: 0, out: 1, fresh: true, gust: 0, t: 0, // [v]: clouds, mist, rain, how wet the ground is
  get rain() { return this.v[2]; },
  // Snow goes by the campus's clock (minutes of the day): it begins at four in the afternoon, builds up through the night, covers everything in the morning and melts all day
  DAY: {clouds: [[0, .95], [420, .9], [600, .35], [840, .25], [930, .7], [960, .92], [1080, .95]], falls: [[0, 1], [300, .9], [420, .35], [510, 0], [958, 0], [975, .3], [1080, .8], [1200, 1]], lies: [[0, .80], [360, 1], [510, 1], [780, .60], [900, .28], [960, .10], [1080, .20], [1200, .44]]},
  snow: new Float32Array(2), blown: [0, 0, 0], // [snow]: how much falls, how much lies; [blown]: how far the flakes have come
  FLAKES: [{box: [7, 5, 7], n: 260, r: .0115, sway: .10}, {box: [16, 10, 16], n: 1100, r: .021, sway: .16}, {box: [38, 20, 38], n: 1500, r: .040, sway: .24}],
  FALLS: [{box: [9, 7, 9], n: 420, len: .34, wide: .0032, speed: 8.6, a: .62}, {box: [22, 13, 22], n: 1100, len: .62, wide: .005, speed: 9.4, a: .46}, {box: [52, 22, 52], n: 1500, len: 1.15, wide: .009, speed: 10.4, a: .30}],
  calm: matchMedia('(prefers-reduced-motion:reduce)').matches,

  /** What it's moving towards. Left alone it's the same for everybody at the same moment: mist early and late, more often clouds than rain. */
  goal() {
    const late = typeof Haunt !== 'undefined' && Haunt.on, can = q => late ? [q[0], min(q[1], .5), ...q.slice(2)] : q; if (this.pick === 'snow') { const m = Sky.shown(), at = k => this.hour(this.DAY[k], m); return can([at('clouds'), this.KINDS.snow[1] * at('falls'), 0, at('falls'), at('lies')]); } if (this.pick !== 'auto') return can(this.KINDS[this.pick]);
    const n = floor(Sky.ms() / 6e4 / this.SPAN), dice = k => { const s = sin(n * 12.9898 + k * 78.233) * 43758.5453; return s - floor(s); }, m = Sky.shown(), mo = Sky.today().getMonth(), a = dice(1), b = dice(2);
    // Seasonal Agartala weights: winter mist (Dec-Feb), pre-monsoon showers (Mar-May), monsoon rain (Jun-Sep), clear post-monsoon (Oct-Nov)
    const winter = mo <= 1 || mo === 11, monsoon = mo >= 5 && mo <= 8, summer = mo >= 2 && mo <= 4;
    const misty = winter ? (m < 540 || m > 1080 ? .45 : .10) : monsoon ? .10 : (m < 480 ? .22 : .05);
    const rainy = monsoon ? .46 : summer ? .20 : winter ? .04 : .08;
    const cloudy = monsoon ? .36 : summer ? .30 : .22;
    if (a < misty) return can([.35, .5 + .5 * b, 0]);
    if (a < misty + rainy) return can([1, .15, .4 + .6 * b]);
    if (a < misty + rainy + cloudy) return can([.35 + .45 * b, 0, 0]);
    return can([.18 * b, 0, 0]);
  },
  /** A value that changes through the day, from midnight round to midnight. */
  hour(keys, m) { let i = keys.length - 1; while (i && keys[i][0] > m) i--; const [a, p] = keys[i], [b, q] = keys[i + 1] ?? [1440, keys[0][1]]; return mix(p, q, (m - a) / (b - a)); },
  choose(p) { this.pick = p; this.hurry = 9; if (this.calm) this.fresh = true; try { localStorage.setItem('weather', p); } catch {} },
  /** Clouds come first, then the rain; the ground gets wet with it and dries long after. [out]: is the one who listens outside? */
  tick(dt, out, wind) {
    const v = this.v, sn = this.snow, was = v.join() + sn[0], to = this.goal(), pace = this.hurry > 0 || this.pick !== 'auto' ? 1 / 4 : 1 / 28, near = (q, z, by) => q + cl(z - q, -by, by); this.hurry = max(0, this.hurry - dt); this.out += ((out ? 1 : 0) - this.out) * min(1, dt * 4);
    if (this.fresh) { this.fresh = false; v.set([to[0], to[1], to[2], to[2] > 0 ? 1 : 0]); sn.set([to[3] || 0, to[4] || 0]); this.turn++; } else { v[0] = near(v[0], v[2] > .05 && !to[2] ? 1 : to[0], dt * pace); v[1] = near(v[1], to[1], dt * pace); v[2] = near(v[2], v[0] > .72 || !to[2] ? to[2] : 0, dt * pace * .8); v[3] = near(v[3], v[2] > .05 ? 1 : 0, dt * (v[2] > .05 ? .16 : pace > .1 ? .06 : .014)); 
      // Snow settles and melts slowly, faster while the clock is running to another time of day, and in rain
      const run = performance.now() - Sky.since < Sky.SWEEP + 2500; sn[0] = near(sn[0], v[0] > .6 || !to[3] ? to[3] || 0 : 0, dt * (run ? .5 : pace * .8)); sn[1] = near(sn[1], to[4] || 0, dt * (run ? .5 : .04 + .06 * v[2])); if (v.join() + sn[0] !== was) this.turn++; }
    this.t += dt; this.gust = .20 + .07 * sin(this.t * .37) + .05 * sin(this.t * .91 + 2); if (v[2] > .01) for (const f of this.FALLS) { const d = f.dir = this.slant(wind); f.off = (f.off || [0, 0, 0]).map((q, i) => { const B = f.box[i]; return ((q + d[i] * f.speed * dt) % B + B) % B; }); }
    if (sn[0] > .005) { const k = this.calm ? .5 : 1, blow = .30 + .20 * sin(this.t * .23) + .12 * sin(this.t * .61 + 1); this.blown = this.blown.map((q, i) => (q + [wind[0] * blow, -.80, wind[1] * blow][i] * k * dt) % 65536); }
  },
  slant(wind) { const x = wind[0] * this.gust, z = wind[1] * this.gust, l = hypot(x, 1, z); return [x / l, -1 / l, z / l]; },
  /** How much thicker the air is than on a clear day. */
  /** The air between, on any day: how much of the distance goes pale and soft. None from above, where everything is far; and the haunted hours have a dark of their own. And whether they stand outside. */
  deep(mist, already) { const k = 1 - (typeof Haunt !== 'undefined' ? Haunt.k : 0); return [this.DEEP / already * (1 - .35 * this.v[1]) * cl((mist - .002) / .004) * k, this.out * k]; }, DEEP: .7,
  haze(mist) { return this.v[1] * min(.05, mist * 7) + this.v[2] * min(.006, mist * .9) + this.snow[0] * min(.010, mist * 1.4); },
  /** The colours of a clear day, under this weather's sky: grey takes the sun away, rain darkens it all a little, and snow makes it paler. */
  over(q) {
    const v = this.v, sn = this.snow; if (v[0] + v[1] + v[2] + v[3] + sn[0] + sn[1] < .001) return q; if (this.of === q && this.ofTurn === this.turn) return this.made; const g = v[0] * v[0], dim = 1 - .06 * v[2] * g, pale = 1 + .20 * sn[0] * g, lum = c => c[0] * .3 + c[1] * .55 + c[2] * .15;
    const paint = K => { const k = i => K.subarray(i * 3, i * 3 + 3), l = (lum(k(0)) * .55 + lum(k(3)) * .45) * pale, a = lum(k(6)), b = lum(k(7)), out = new Float32Array(30), set = (i, grey, t, by = 1) => { for (let n = 0; n < 3; n++) out[i * 3 + n] = mix(K[i * 3 + n], grey[n], t) * by * dim; };
      const tone = (l, w) => [l * (1 - w), l, l * (1 + w)], far = tone(l * 1.02, .035); set(0, far, g); set(1, far.map(q => q * 1.05), g * .92); set(2, tone(l * .74, .07), g); set(3, tone(l * .82, .06), g); set(4, [0, 0, 0], g); set(5, [0, 0, 0], 0, 1 - .90 * g); set(6, tone(a * 1.32, .05), g); set(7, tone(b * 1.26, .05), g); set(8, tone(l * .72, .07), g); set(9, tone(l * .98, .03), g); return out; };
    this.of = q; this.ofTurn = this.turn; return this.made = {...q, K: paint(q.K), S: paint(q.S), f: [q.f[0], max(q.f[1], .42 * v[2] * g), q.f[2] * (1 - g), q.f[3]], cover: q.cover + .15 * v[0] + .16 * v[0] ** 3, wx: v};
  },

  // ---- For the two campuses' own shaders. h2 and soft are theirs ----
  GLSL: `
uniform vec4 wx; // clouds, mist, rain, how wet the ground is
uniform vec2 snow; // how much falls, how much lies
// Rings where drops hit, each in its own time
float rings(vec2 g, float t){ float v = 0.; for (int l = 0; l < 2; l++) { vec2 q = g * (3.1 + 1.3 * float(l)) + float(l) * 4.7, i = floor(q); float r = h2(i + float(l) * 31.), k = t * (1.1 + .7 * r) + r * 9., n = floor(k), p = k - n; if (h2(i + n * .37) > .25 + .6 * wx.z) continue; float d = length(fract(q) - .3 - .4 * vec2(h2(i + n), h2(i - n))), w = fwidth(q.x) * .7 + .018; v += (1. - p) * (1. - p) * smoothstep(w, 0., abs(d - .06 - p * .24)); } return v; }
// Snow that lies on what faces up. Where people walk it's trodden: thinner, and what's below shows through
float lies(vec3 P, float up, float trod){ if (snow.y < .004) return 0.; float a = soft(P.xz * .37 + 3.) * .5 + soft(P.xz * 1.6 + 1.) * .3 + soft(P.xz * 6.7 + P.y * 3.) * .2, y = snow.y; float k = smoothstep(a - .09, a + .09, (.16 + .93 * y) * min(y * 8., 1.)) * smoothstep(.16 + .5 * a, .34 + .5 * a, up); return mix(k, (smoothstep(a - .16, a + .22, y * .74 - .06) * .60 + .27 * y * y) * smoothstep(.5, .8, up), trod); }
// It's nearly white in any light, only a little cool
vec3 paler(vec3 lit, float k){ return mix(lit, vec3(dot(lit, vec3(.3, .55, .15))) * vec3(.965, 1., 1.06), .7 * k); }
vec3 white(vec3 P, float trod){ float w = soft(P.xz * .5 + 11.) * .6 + soft(vec2(dot(P.xz, vec2(.8, .6)) * 1.1, dot(P.xz, vec2(-.6, .8)) * 5.)) * .4; return mix(vec3(.68, .755, .85), vec3(.83, .86, .895), smoothstep(.28, .62, w)) * (1. - .11 * trod); }
// A passing cloud's shade on the ground
float under(vec2 g, vec2 go){ return 1. - .9 * smoothstep(.0, .3, wx.x) * smoothstep(.50 - .28 * wx.x, .60 - .24 * wx.x, soft(g / 34. - go) * .7 + soft(g / 13. - go * 2.1) * .3); }
// Mist lies in washes, thicker here and thinner there, and drifts
float veil(float k, vec3 P, float t){ if (wx.y < .01) return k; float a = soft(P.xz * .05 + vec2(-t, t * .7) * .035), b = soft(vec2(dot(P.xz, vec2(.09, .07)) - t * .05, P.y * .8 + 3.)); k = 1. - pow(1. - k, mix(1., .55 + .9 * a, wx.y)); float s = k * 6. + (b - .5) * 1.4; return clamp(mix(k, (floor(s) + smoothstep(.15, .85, fract(s))) / 6., .55 * wx.y), 0., .985); }`,
};
{ let p = null; try { p = localStorage.getItem('weather'); } catch {} const q = new URLSearchParams(location.search).get('weather'); if (/^(auto|clear|clouds|mist|rain|snow)$/.test(q || p || '')) Weather.pick = q || p; }

const ROOF = `bool dry = false; for (int j = 0; j < 2; j++) if (g.x > house[j].x && g.y > house[j].y && g.x < house[j].z && g.y < house[j].w && p.y < 2.9) dry = true;
  vec2 uv = (g - area.xy) * area.zw; if (count > 0 && uv.x > 0. && uv.y > 0. && uv.x < 1. && uv.y < 1.) for (int k = 0; k < count; k++) if (p.y - l * .5 < ys[k + 1] - .04 && any(greaterThan(textureLod(plan, vec3(uv, float(k)), 0.).rb, vec2(.4, .7)))) dry = true;
  if (dry) { gl_Position = vec4(2., 2., 2., 1.); return; }`;
/** What falls. Rain: thin strokes, light ones and a few of ink. Both are drawn over the finished picture so that the paint doesn't swallow them. */
class Rain {
  constructor(R) {
    this.R = R; const gl = R.gl; this.none = gl.createVertexArray(); this.blank = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.blank); gl.texImage3D(gl.TEXTURE_2D_ARRAY, 0, gl.RGBA8, 1, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    this.pass = R.program(`#version 300 es
precision highp float; precision highp sampler2DArray;
uniform mat4 vp; uniform vec3 eye, mid, box, off, dir; uniform vec4 area, shape, house[2]; uniform float ys[10]; uniform int count; uniform sampler2DArray plan;
out vec2 q; out float a; flat out float dark;
float hh(float n){ return fract(sin(n * 91.7) * 4358.545); }
void main(){
  float i = float(gl_InstanceID); vec3 r = vec3(hh(i + .1), hh(i * 1.7 + 3.), hh(i * 2.3 + 7.)), low = mid - box * .5, p = mod(r * box + off - low, box) + low, to = p - eye; float far = length(to), l = shape.x * (.6 + .8 * hh(i * 3.1)); vec2 g = vec2(p.x, -p.z);
  // None under a roof
  ${ROOF}
  vec2 c = vec2(gl_VertexID == 1 || gl_VertexID == 2 || gl_VertexID == 4 ? 1. : -1., gl_VertexID > 1 && gl_VertexID != 3 ? 1. : -1.); float w = max(shape.y, far * shape.z * .75);
  vec3 e = abs(p - mid) / (box * .5); q = c; dark = step(hh(i * 5.3), .26); a = shape.w * smoothstep(.5, 1.5, far) * smoothstep(1., .75, max(e.x, e.z)) * min(1., .55 + .45 * shape.y / w);
  gl_Position = vp * vec4(p + dir * c.y * l * .5 + normalize(cross(dir, to)) * c.x * w, 1.); }`, `#version 300 es
precision highp float; in vec2 q; in float a; flat in float dark; uniform sampler2D geo; uniform vec2 px; uniform vec3 light, ink; out vec4 O;
void main(){ if (px.x > 0. && texture(geo, gl_FragCoord.xy * px).w < 1. / gl_FragCoord.w) discard; float w = sqrt(max(1. - q.y * q.y, 0.)) * (.55 - .4 * q.y) + .12, k = a * smoothstep(w, w * .3, abs(q.x)) * mix(1., .55, dark); O = vec4(mix(light, ink, dark) * k, k); }`);
    // Snow: soft dabs that sway as they come down, the near ones large and blurred, with a cool side so that they show against a pale sky
    this.flakes = R.program(`#version 300 es
precision highp float; precision highp sampler2DArray;
uniform mat4 vp; uniform vec3 eye, mid, box, off; uniform vec4 area, shape, house[4]; uniform float ys[10], time; uniform int count; uniform sampler2DArray plan;
out vec2 q; out float a; flat out float seed, sharp;
float hh(float n){ return fract(sin(n * 91.7) * 4358.545); }
void main(){
  float i = float(gl_InstanceID), l = 0., s = hh(i * 5.3); vec3 r = vec3(hh(i + .1), hh(i * 1.7 + 3.), hh(i * 2.3 + 7.)), low = mid - box * .5, p = mod(r * box + off * (.72 + .56 * s) - low, box) + low, e = abs(p - mid) / (box * .5); float z = time * (.45 + .6 * hh(i * 3.1)) + s * 40.;
  p += shape.y * vec3(sin(z), .35 * sin(z * 2. + .6), cos(z * .8 + s * 9.)); vec3 to = p - eye; float far = length(to); vec2 g = vec2(p.x, -p.z);
  for (int j = 2; j < 4; j++) if (g.x > house[j].x && g.y > house[j].y && g.x < house[j].z && g.y < house[j].w && p.y < 3.2) { gl_Position = vec4(2., 2., 2., 1.); return; }
  ${ROOF}
  vec2 c = vec2(gl_VertexID == 1 || gl_VertexID == 2 || gl_VertexID == 4 ? 1. : -1., gl_VertexID > 1 && gl_VertexID != 3 ? 1. : -1.); sharp = smoothstep(.6, 4., far); float own = shape.x * (.55 + 1.1 * s * s) * mix(1.9, 1., sharp), w = max(own, far * shape.z * 4.2);
  q = c; seed = i; a = shape.w * mix(.42, 1., sharp) * smoothstep(.35, .9, far) * smoothstep(1., .72, max(e.x, e.z)) * smoothstep(1., .85, e.y) * min(1., .35 + .65 * own / w);
  vec3 x = normalize(cross(to, vec3(0., 1., 0.)) + 1e-5), y = cross(x, to / far); gl_Position = vp * vec4(p + (x * c.x + y * c.y) * w, 1.); }`, `#version 300 es
precision highp float; in vec2 q; in float a; flat in float seed, sharp; uniform sampler2D geo; uniform vec2 px; uniform vec3 light, ink; out vec4 O;
void main(){ if (px.x > 0. && texture(geo, gl_FragCoord.xy * px).w < 1. / gl_FragCoord.w) discard; float t = atan(q.y, q.x), r = length(q) * (1.08 + .13 * sin(t * 3. + seed) + .08 * sin(t * 5. + seed * 2.3)), k = a * smoothstep(1., mix(.05, .50, sharp), r), low = smoothstep(-.25, .95, dot(q, vec2(.35, -.85)) + .35 * r); O = vec4(mix(light, ink, low * .62) * k, k); }`);
  }
  draw(cam, w, h, ink, sky) {
    const v = Weather.v, sn = Weather.snow; if (!sky.wx || v[2] < .01 && sn[0] < .01) return; const gl = this.R.gl; gl.viewport(0, 0, w, h); gl.disable(gl.CULL_FACE); if (ink) gl.disable(gl.DEPTH_TEST); gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.bindVertexArray(this.none);
    const K = sky.K, shape = 1 / (h * (cam.focus ?? cam.t)), about = (u, f) => { gl.uniform3fv(u.mid, cam.eye.map((q, n) => q + cam.f[n] * f.box[n] * (n === 1 ? .2 : .36))); gl.uniform3fv(u.box, f.box); };
    if (v[2] >= .01) {
      const u = this.ready(this.pass, cam, ink); gl.uniform3f(u.light, ...[0, 1, 2].map(i => min(1, K[i] * .5 + K[21 + i] * .55 + .06))); gl.uniform3f(u.ink, ...[0, 1, 2].map(i => K[24 + i] * .38));
      Weather.FALLS.forEach(f => { if (!f.off) return; about(u, f); gl.uniform3fv(u.off, f.off); gl.uniform3fv(u.dir, f.dir); gl.uniform4f(u.shape, f.len, f.wide, shape, f.a * min(1, .35 + v[2])); gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, f.n * v[2] * (Weather.calm ? .5 : 1) | 0); });
    }
    if (sn[0] >= .01) {
      const u = this.ready(this.flakes, cam, ink), dim = 1 - .55 * (typeof Haunt !== 'undefined' ? Haunt.k : 0); gl.uniform3f(u.light, ...[0, 1, 2].map(i => min(.99, K[21 + i] * 1.12 + .14) * dim)); gl.uniform3f(u.ink, ...[0, 1, 2].map(i => K[24 + i] * [.62, .70, .82][i] * dim)); gl.uniform1f(u.time, Weather.t % 4096);
      Weather.FLAKES.forEach((f, i) => { about(u, f); gl.uniform3fv(u.off, Weather.blown.map((q, n) => q * (1 + .13 * i * (n === 1 ? 1 : .5)))); gl.uniform4f(u.shape, f.r, Weather.calm ? 0 : f.sway, shape, .92); gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, f.n * sn[0] * (Weather.calm ? .5 : 1) | 0); });
    }
    gl.depthMask(true); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST);
  }
  /** What both need to know: where the camera is, where the roofs are, and how far away everything is. */
  ready({p, u}, cam, ink) {
    const R = this.R, gl = R.gl, on = ink ? 1 : 0, own = !!R.plan; gl.useProgram(p);
    gl.uniformMatrix4fv(u.vp, false, cam.vp); gl.uniform3fv(u.eye, cam.eye); gl.uniform4fv(u.area, own ? R.area : [0, 0, 0, 0]); gl.uniform1i(u.count, own ? min(9, R.L.floors.length) : 0); gl.uniform1fv(u.ys, own ? [...R.ys, ...Array(10).fill(1e6)].slice(0, 10) : Array(10).fill(1e6)); gl.uniform4fv(u.house, own ? Array(p === this.flakes.p ? 16 : 8).fill(9) : [-14.4, 0, 16, 18.5, -18.4, 10.8, 0, 13.2, ...(p === this.flakes.p ? [-2.6, -2.4, 2.6, 0, 66.2, -19.4, 70.8, -17.5] : [])]);
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D_ARRAY, own ? R.plan : this.blank); gl.uniform1i(u.plan, 2); gl.activeTexture(gl.TEXTURE1); if (on) gl.bindTexture(gl.TEXTURE_2D, ink.pics[1]); gl.uniform1i(u.geo, 1); gl.uniform2f(u.px, on / (ink?.w || 1), on / (ink?.h || 1)); gl.activeTexture(gl.TEXTURE0); return u;
  }
}
