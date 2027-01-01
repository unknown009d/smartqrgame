'use strict';
// How everybody in the cricket is drawn: arms and legs of a fixed length, the bat in the hands, and a walk of their own for each of them (CRICKET_PLAN.md, "Bodies"; the owner, 1 January: "they don't hold the bat right, everyone walks the same way", "the hand stretches … like Reed Richards").
// Added over cricket.js like cricket-match.js: batter, how and shape are replaced here. Places on a body are [beside, above, before] as in Photos.figure; + beside is their right.
{
  const first = Cricket.how, add = (a, b, k = 1) => a.map((z, i) => z + b[i] * k), sub = (a, b) => a.map((z, i) => z - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = a => { const l = hypot(...a) || 1; return a.map(z => z / l); }, mix3 = (a, b, k) => a.map((z, i) => mix(z, b[i], k));
  /** Two bones from S to H, never longer than they are: [where the hand really gets to, the joint between]. */
  const limb = (S, H, A, B, pole) => { const d = sub(H, S), l = hypot(...d) || .001, n = d.map(z => z / l), L = cl(l, .14, A + B - .008), k = (A * A - B * B + L * L) / (2 * L), up = sqrt(max(0, A * A - k * k)), o = unit(add(pole, n, -dot(pole, n))); return [add(S, n, L), add(add(S, n, k), o, up)]; };
  const ARM = [.325, .285], LEG = [.44, .435], LONG = .86; // the last one is the bat
  /** Everybody's own way of walking. pace: how fast; step: how long the steps are; arm: how far the arms swing; bend: elbows; out: feet turned out; lift: how high the feet come; sway: from side to side; bob: up and down; lean, nod; hold: where a hand is while they stroll ('l', 'r' in the pocket, 'back' both behind them). */
  const WALK = [
    {pace: 1.00, step: 1.00, arm: .9, bend: .1, out: .1, lift: 1, sway: .012, bob: 1, lean: .02, nod: .05, hold: 'l'}, // Blue: one hand in the pocket
    {pace: .92, step: 1.08, arm: 1.25, bend: .15, out: .5, lift: .9, sway: .045, bob: 1.1, lean: -.03, nod: -.05, wide: .07}, // Red: owns the place
    {pace: 1.28, step: 1.12, arm: 1.2, bend: .35, out: 0, lift: 1, sway: .006, bob: .8, lean: .07, nod: 0}, // Math sir: always in a hurry
    {pace: .78, step: .84, arm: .5, bend: 0, out: .75, lift: .7, sway: .040, bob: .7, lean: -.04, nod: 0, hold: 'back'}, // Physics sir: hands behind him, feet turned out
    {pace: .72, step: .72, arm: .45, bend: .25, out: .35, lift: .45, sway: .020, bob: .5, lean: .12, nod: .14}, // Chemistry sir: small steps, a little bent
    {pace: 1.12, step: .92, arm: 1.0, bend: .6, out: 0, lift: 1.5, sway: .010, bob: 2.0, lean: .04, nod: 0}, // Purple: bouncy
    {pace: .84, step: .95, arm: .35, bend: 0, out: .3, lift: .6, sway: .026, bob: .7, lean: .06, nod: .26}, // Yellow: looks at the ground
    {pace: 1.05, step: 1.05, arm: 1.0, bend: .2, out: .2, lift: 1, sway: .020, bob: 1, lean: .02, nod: 0, hold: 'r'},
    {pace: .95, step: .90, arm: .8, bend: .4, out: -.1, lift: 1.1, sway: .008, bob: 1.2, lean: .03, nod: .05},
    {pace: 1.08, step: 1.15, arm: .7, bend: 0, out: .4, lift: .8, sway: .034, bob: .9, lean: -.02, nod: 0, wide: .04},
  ], PINTU = {pace: .98, step: .80, arm: 1.5, bend: .1, out: .55, lift: 1.9, sway: .050, bob: 1.5, lean: -.02, nod: -.04, wide: .10}; // arms away from the body, knees high
  /** The bat through a shot: when, the middle of the two hands, where the toe points, where its broad face runs. The left shoulder is to the bowler, so the bowler is to the left. */
  const REST = [[.07, .89, .25], [.34, -.93, .14], [0, 0, 1]], UP = [[.17, 1.10, .19], [.52, .80, -.20], [0, .2, 1]], SHOT = {
    drive: [[.05, [.06, .98, .28], [.86, -.48, .15], [0, 0, 1]], [.10, [-.05, .90, .34], [.05, -.99, .10], [0, 0, 1]], [.17, [-.16, 1.05, .36], [-.86, -.32, .32], [0, .2, 1]], [.30, [-.21, 1.36, .24], [-.62, .70, -.35], [0, .3, 1]], [.52, [-.20, 1.33, .23], [-.60, .71, -.37], [0, .3, 1]]],
    pull: [[.05, [.10, 1.12, .31], [.90, .06, .42], [0, 1, .2]], [.10, [.00, 1.12, .38], [.12, -.12, .98], [0, 1, 0]], [.18, [-.16, 1.16, .32], [-.90, .10, .36], [0, 1, .1]], [.32, [-.20, 1.31, .18], [-.55, .42, -.72], [0, 1, .3]], [.50, [-.20, 1.29, .18], [-.55, .40, -.73], [0, 1, .3]]],
    block: [[.06, [.03, 1.00, .30], [.45, -.88, .05], [0, 0, 1]], [.11, [-.10, .99, .35], [.05, -.98, -.14], [0, 0, 1]], [.50, [-.10, .98, .35], [.05, -.98, -.14], [0, 0, 1]]],
  };
  /** One foot over two steps, from where it comes down: when, how far before the hip (walking: in half steps), how high the ankle is, how far the toes point down. The heel comes down first, the foot rolls and pushes off; running, the heel swings up behind and the knee leads. */
  const STEP = [[0, .98, .075, -.28], [.09, .72, .07, 0], [.30, .06, .07, 0], [.48, -.56, .09, .25], [.60, -.98, .155, .75], [.71, -.62, .19, .85], [.83, .25, .115, .25], [.94, 1.0, .10, -.25]],
    RUN = [[0, .30, .085, -.08], [.16, -.06, .07, 0], [.32, -.44, .165, .75], [.44, -.60, .40, 1.35], [.57, -.36, .53, 1.45], [.70, .04, .44, 1.0], [.82, .36, .28, .35], [.93, .40, .14, -.08]];
  const track = (K, u) => { u -= floor(u); const n = K.length, at = i => { const k = floor(i / n), q = K[i - k * n]; return [q[0] + k, q]; }; let i = n - 1; while (i > 0 && K[i][0] > u) i--; const [t0] = at(i - 1), [t1, B] = at(i), [t2, C_] = at(i + 1), [t3] = at(i + 2), A = at(i - 1)[1], E = at(i + 2)[1], d = t2 - t1, x = (u - t1) / d, x2 = x * x, x3 = x2 * x; return [1, 2, 3].map(j => (2 * x3 - 3 * x2 + 1) * B[j] + (x3 - 2 * x2 + x) * d * (C_[j] - A[j]) / (t2 - t0) + (3 * x2 - 2 * x3) * C_[j] + (x3 - x2) * d * (E[j] - B[j]) / (t3 - t1)); };
  const call = Cricket.call, EARTH = [.47, .40, .33];
  Object.assign(Cricket, {
    // ---- The line in the earth, and what flies off it ----
    PITCH: .028 /* the bare earth lies a little over the grass */, LONGS: [[14.34, 1], [-3.36, .7]], cut: 0, // how fresh the line is: 0 hardly to be seen, 1 just scraped; feet and balls wear it down again
    /** A groove: the bat has scraped the soil away and pushed it to either side. Not things laid on the ground (the owner: "engrave means the soil is scraped off"), but the ground itself made darker in the furrow and lit on the loose earth beside it: whatever is drawn here multiplies the picture, and the lines of ink don't see it. Old, it is shallow, worn and broken; where the bat has just been it is deep and whole. */
    groove(r) {
      const gl = r.gl, N = 48, W = .17, key = this.O; if (this.furrow?.gl === gl && this.furrow.key === key) return this.furrow;
      const P = this.furrow?.gl === gl ? this.furrow.P : r.program(`#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec3 q; uniform mat4 vp; uniform float rise; out vec3 U;
void main(){ U = q; gl_Position = vp * vec4(p.x, p.y - rise, p.z, 1.); }`, `#version 300 es
precision highp float;
in vec3 U; layout(location=0) out vec4 O; uniform vec3 sun; uniform vec3 how; uniform float seed, fade;
float h(vec2 p){ p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.13); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + 1.), f.x), f.y); }
float s, near_; // how fresh it is here; how close one looks
vec4 soil(vec2 p){ // x across, y along, in metres: height, furrow, loose earth, grains
  float z = p.y + seed, x = p.x + (n(vec2(z * 2.7, 1.)) - .5) * .030 + (n(vec2(z * 13., 5.)) - .5) * .007, W = mix(.011, .020, s) * (.55 + .80 * n(vec2(z * 7., 9.)) + .30 * (n(vec2(z * 60., 4. + step(0., x))) - .5) * near_), d = x / W, side = step(0., x);
  float cut = exp(-pow(abs(d), 2.6) * .75), drag = (n(vec2(x * 420., z * 7.)) - .5) * .55 * near_, heap = exp(-pow((abs(d) - 1.75) / .62, 2.)) * (.15 + 1.25 * n(vec2(z * 21., side * 31.))) * mix(.65, 1.15, side);
  float crumb = (n(p * 150. + seed) - .5) * near_, far_ = exp(-pow(x / .060, 2.)) * s, lump = smoothstep(.70, .86, n(p * vec2(95., 88.) + 17.)) * far_ * near_ * (1. - cut);
  return vec4(-cut * (1. + drag) + heap * (.62 + .9 * crumb) + lump * .55 + crumb * .10 * far_, cut, heap, lump);
}
void main(){
  near_ = 1. - smoothstep(.0016, .0070, fwidth(U.x)); float z = U.y + seed, new_ = smoothstep(0., .035, how.x - U.z + (n(vec2(z * 30., U.x * 60.)) - .5) * .03);
  s = mix(how.y, how.z, new_); float worn = mix(smoothstep(.30, .62, n(vec2(z * 3.1, 3.)) * .7 + n(vec2(z * 9., 8.)) * .3 + s * .55), 1., smoothstep(.45, .8, s)), ends = smoothstep(0., .13, U.z + (n(vec2(U.x * 90., 2.)) - .5) * .06) * (1. - smoothstep(.87, 1., U.z + (n(vec2(U.x * 90., 6.)) - .5) * .06)), k = worn * ends * fade * mix(.34, 1., s);
  const float e = .0016; vec4 a = soil(U.xy); float dx = soil(U.xy + vec2(e, 0.)).x - a.x, dy = soil(U.xy + vec2(0., e)).x - a.x;
  float light = clamp(-(dx * sun.x + dy * sun.y) / e * .0048, -.24, .24) * sun.z;
  vec3 dug = mix(vec3(1.), vec3(.74, .67, .61), clamp(a.y, 0., 1.)), heaped = mix(vec3(1.), vec3(1.10, 1.07, 1.02), clamp(a.z + a.w, 0., 1.));
  O = vec4(mix(vec3(1.), dug * heaped * (1. + light), k) * .5, 1.);
}`);
      const lines = this.LONGS.map(([L, k]) => { const a = [], at = (i, x) => { const u = i / N, z = this.toe(u) * k, [X, V] = this.out(L + x, z); a.push(X, this.ground(X, V) + this.PITCH + .004, -V, x, z, u); }; for (let i = 0; i < N; i++) for (const [q, x] of [[0, -W], [0, W], [1, W], [0, -W], [1, W], [1, -W]]) at(i + q, x); const vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(a), gl.STATIC_DRAW); for (const q of [0, 1]) { gl.enableVertexAttribArray(q); gl.vertexAttribPointer(q, 3, gl.FLOAT, false, 24, q * 12); } return vao; });
      gl.bindVertexArray(null); return this.furrow = {gl, key, P, lines, n: N * 6};
    },
    lines_(r, w, pl) {
      const gl = r.gl, cam = r.cam, ink = r.ink?.ok && r.ink; if (!gl || !cam) return; const l = this.LONGS.map(([L, k], i) => { const [x, v] = this.out(L, 0); return {L, k, i, d: hypot(x - w.x, v - w.v)}; }).filter(q => q.d < 40);
      if (l.length) {
        const G = this.groove(r), {u} = G.P, S = r.sun || [0, 1, 0], A = this.way(1, 0), B = this.way(0, 1), sa = S[0] * A[0] - S[2] * A[1], sb = S[0] * B[0] - S[2] * B[1], far = hypot(sa, sb) || 1, cull = gl.isEnabled(gl.CULL_FACE), blend = gl.isEnabled(gl.BLEND), deep = gl.getParameter(gl.DEPTH_WRITEMASK);
        ink && ink.shapes(false); gl.useProgram(G.P.p); gl.uniformMatrix4fv(u.vp, false, cam.vp); gl.uniform1f(u.rise, r.rise || 0); gl.uniform3f(u.sun, sa / far, sb / far, cl(.55 + .6 * far)); gl.disable(gl.CULL_FACE); gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.DST_COLOR, gl.SRC_COLOR); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-2, -8);
        for (const q of l) { const dig = pl?.state === 'line' && q.k === 1, old = this.cut * q.k * .55; gl.uniform3f(u.how, dig ? pl.drawn * 1.04 : 0, old, dig ? 1 : old); if (!dig) gl.uniform3f(u.how, 2, this.cut * q.k, this.cut * q.k); gl.uniform1f(u.seed, 7.3 + q.i * 11.9); gl.uniform1f(u.fade, 1 - sm(cl((q.d - 22) / 18))); gl.bindVertexArray(G.lines[q.i]); gl.drawArrays(gl.TRIANGLES, 0, G.n); }
        gl.bindVertexArray(null); gl.disable(gl.POLYGON_OFFSET_FILL); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); if (!blend) gl.disable(gl.BLEND); gl.depthMask(deep); if (cull) gl.enable(gl.CULL_FACE); ink && ink.shapes(true); gl.useProgram(r.lit.p);
      }
      if (pl?.bits?.length) { ink && ink.shapes(false); /* earth, not pebbles with an outline */ for (const b of pl.bits) { const t = b.t, e = min(t, b.down), y = max(b.y0 + b.R * .5, b.y0 + .02 + b.up * e - 4.9 * e * e), s = e + .12 * (1 - exp(-4 * (t - e))), R = b.R * cl((b.long - t) * 3); if (R > 0) r.orb(b.x + b.dx * s, y, b.v + b.dv * s, R * 1.2, R * .8, b.c, R, t * 6 * (t < b.down)); } ink && ink.shapes(true); }
    },
    /** Little lumps of dry earth that jump up and roll out. */
    crumbs(x, v, n = 4, hard = 1) { const pl = this.cur; if (!pl) return; const l = pl.bits ||= [], y0 = this.ground(x, v) + this.PITCH; for (let i = 0; i < n; i++) { const a = random() * 2 * PI, s = (.25 + .7 * random()) * hard, up = (.5 + 1.1 * random()) * hard; l.push({x, v, y0, dx: sin(a) * s, dv: cos(a) * s, up, down: (up + .02) / 4.9, R: .003 + .006 * random() ** 2, c: (k => EARTH.map(c => c * k))(.55 + .35 * random()), t: 0, long: 2.5 + 2 * random()}); } if (l.length > 60) l.splice(0, l.length - 60); },
    TAP: .34, CHEER: 4.2,
    /** The player's bat on the ground while they wait: a short press. [now]: it touches. */
    taps(pl, now) { if (!now) { pl.tapT = this.TAP; pl.tapAt = pl.clock; return; } const w = Folk.w, [a, b] = this.in(w.x + sin(w.h) * .9 + cos(w.h) * .2, w.v + cos(w.h) * .9 - sin(w.h) * .2), [x, v] = this.out(a, b); this.sound('tap'); this.buzz?.(8); this.dust(x, v, 1, .28); this.crumbs(x, v, 3, .7); },
    /** Runs of the one who bats; fifty and a hundred are a feast. */
    call(k, n) { const pl = this.play, S = pl?.sides?.[pl.side], was = S?.runs, q = pl?.bat; call.apply(this, n === undefined ? [k] : [k, n]); if (S && q && this.play === pl && k !== 'wide' && S.runs > was) this.scored(pl, q, S.runs - was, S); },
    scored(pl, q, n, S) {
      const was = q.got_ || 0, now = q.got_ = was + n, big = was < 100 && now >= 100 ? 'hundred' : was < 50 && now >= 50 ? 'fifty' : ''; if (!big) return; const L = this.CHEER, all = big === 'hundred'; q.raise = L; pl.feast = L; for (const z of pl.npcs) if (z !== q) { if (S.men.includes(z) || all) z.cheer = L * (.7 + .3 * random()); else z.clap = L * (.6 + .3 * random()); } this.sound('shout', 1, pl.run); this.sound('shout', 1); if (q.me) { pl.perfFxVal = 1; this.buzz?.([30, 60, 30]); } Folk.lines = []; this.tell(q.me ? big : big + 'Him', .3); pl.deadIn = max(pl.deadIn || 0, L);
    },
    style(p) { return p.style_ ||= p === Folk.by?.Pintu || p.can === this.PINTU ? PINTU : WALK[p.id?.startsWith?.('cr') ? +p.id.slice(2) % WALK.length : floor(abs(sin((p.look?.tall ?? .5) * 91 + (p.plain || 0))) * WALK.length) % WALK.length]; },
    /** The one who bats, seen from outside: the bat, and how far they bend and step into the ball. */
    batter(pl) {
      const s = pl.swing, run = pl.state === 'runup', on = run || pl.state === 'air', up = sm(cl(run ? pl.t * 1.6 : pl.state === 'air' ? 1 : 0)), lift = REST.map((z, i) => mix3(z, UP[i], up)), tap = !on && !s ? max(0, sin(Folk.t * 4.2)) ** 6 * (sin(Folk.t * .9) > -.2) : 0; /* the bat taps the ground while they wait */ if (!s) return {pose: [add(lift[0], [0, .05, 0], tap), add(lift[1], [.16, .10, 0], tap), lift[2]], step: 0, low: .55 + .45 * up};
      const way = s.way_ ||= (() => { const b = pl.ball, h = b && !b.back ? b.y - this.ground(b.x, b.v, b.y) : .5; return (s.power ?? .6) < .3 ? 'block' : h > 1.0 && !this.play?.amb ? 'pull' : 'drive'; })(), l = SHOT[way]; let a = [0, ...UP], out = null; for (const z of l) { if (s.t < z[0]) { const k = (s.t - a[0]) / (z[0] - a[0]); out = [1, 2, 3].map(i => mix3(a[i], z[i], k)); break; } a = z; } if (!out) { const k = sm(cl((s.t - a[0]) / .36)); out = [1, 2, 3].map(i => mix3(a[i], REST[i - 1], k)); } const back = sm(cl((s.t - .5) / .36)); return {pose: out, step: sm(cl(s.t / .09)) * (1 - back) * (way === 'pull' ? -.4 : 1), low: mix(1, .55, back)};
    },
    how(p) {
      const pl = this.cur; if (!pl) return null;
      if (p === pl.bat && !pl.mid && (p.go < .3 || pl.swing?.t < .42) && pl.state !== 'come') { const q = this.batter(pl); return {bat: q.pose, lean: .15 + .13 * q.low, drop: .02 + .09 * q.low, face: -.95, quick: !!pl.swing, feet: [[-.17 - .17 * q.step, .02, 0], [.17, -.02, 0]]}; }
      if (pl.mid && p.go < .3 && (p === pl.bat || p === pl.run)) { const q = this.hisMid(p); if (q) return q; }
      if (p === pl.bat || p === pl.run) return p.go < .3 ? {one: [[.28, .865, .13], [.06, -.985, .10], [0, 0, 1]], lean: .03} : {one: p.sp > 2.1 ? 'run' : 'walk'};
      if (p === pl.p && p.up > 0 && pl.held && p.go < .3) { const u = this.high(p); return {nod: -.34 * u, quick: true, arms: s => s > 0 ? [[.19, 1.10 - .06 * (1 - u), .36], [.30, 1.05, .02]] : null}; } /* the ball up and caught again */
      if (p.appeal) return {lean: .24, drop: .34, quick: false, mouth: Folk.now ? .8 : .1, nod: -.12, feet: [[-.24, .06, 0], [.24, .06, 0]], arms: s => [[s * .40, 1.36 + .03 * sin(Folk.t * 9), .30], [s * .48, 1.10, .10]]}; /* Howzat! */
      if (p.pat > 0 && p.go < .3) return {arms: s => { const k = max(0, sin(Folk.t * 5 + p.x * 3 + s)); return [[s * (.20 + .03 * k), .93 - .05 * k, .09 - .05 * s * sin(Folk.t * .9 + p.x)], null]; }, nod: .38, quick: false}; /* feeling in the pockets */
      if (p.raise > 0) return {one: [[.30, 1.84, .10], [.06 + .10 * sin(Folk.t * 3), .98, .10], [1, 0, 0]], quick: false}; /* fifty */
      if (p.clap > 0 && p.go < .3) return {arms: s => [[s * (.04 + .06 * abs(sin(Folk.t * 9 + p.x))), 1.22, .31], [s * .34, 1.06, .05]], quick: true};
      if (pl.coin?.by === p && p.go < .3) { const u = pl.coin.t; return {arms: s => s > 0 ? [[.17, u >= 0 ? 1.06 + .34 * sin(PI * cl(u / .5)) : 1.08, .34], null] : null, quick: u >= 0 && u < .5, nod: u >= 0 && u < 1.3 ? -.25 * sin(PI * u / 1.3) : .1}; }
      { const q = this.squats?.(p, pl); if (q && !(p.throw > 0 || p.pick > 0 || p.cheer > 0)) return q; }
      const b = pl.ball; if (b?.back && !b.toss && pl.with === p && !(p.throw > 0) && !(p.pick > 0) && !(p.cheer > 0)) return {ball: true, arms: s => s > 0 ? [[.16, 1.06, .29], [.28, 1.1, .02]] : null};
      const r = first.call(this, p), special = p === pl.p || p.cheer > 0 || p.catch > 0 || p.throw > 0 || p.pick > 0 || p.seek > 0; if (r && p === pl.p && pl.arm !== undefined) return {...r, quick: true}; if (r && special) return {...r, quick: !(p.seek > 0) && p !== pl.p}; if (p.go >= .15) return null; if (r?.lean) return r; /* ready for the ball */
      const n = p.id?.startsWith?.('cr') ? +p.id.slice(2) : 5, t = Folk.t + n * 7.3, d = 8 + n % 5, k = (floor(t / d) * 7 + n * 3) % 10, u = t % d; switch (k) { // standing about: each in their own way, and not for ever
        case 0: return {arms: s => [[s * .20, 1.0, .07], [s * .45, 1.17, -.10]]}; // hands on the hips
        case 2: return {arms: s => [[-s * .10, 1.17 + .03 * s, .20], [s * .30, 1.05, .10]]}; // folded
        case 3: return {arms: s => [[s * .04, .96, -.16], [s * .32, 1.13, -.16]]}; // behind the back
        case 4: return u < 3.5 ? {arms: s => { const q = .05 + .06 * abs(sin(u * 5)); return [[s * q, 1.15, .30], [s * .32, 1.05, .05]]; }} : null; // a few claps
        case 5: return u < 4 ? {lean: -.04, arms: s => s > 0 ? [[-.02, 1.72 + .05 * sin(u * 2), -.02], [.30, 1.75, 0]] : [[.10, 1.80, 0], [-.22, 1.75, 0]]} : null; // stretches
        case 6: return {lean: .34, drop: .10, arms: s => [[s * .15, .66, .26], [s * .30, .95, .10]]}; // hands on the knees
        case 7: return u < 2.6 ? {nod: .1, arms: s => s > 0 ? [[.05, 1.70, .13], [.34, 1.45, .12]] : null} : null; // wipes the face
        case 8: return {arms: s => s > 0 ? [[.19, .90, .05], [.34, 1.08, -.10]] : null}; // one in the pocket
      } return null;
    },
    /** How somebody is drawn now. Bending is done in the hips and the knees (lean in Photos.figure tips the whole body over like a board), and everything comes and goes softly. */
    shape(p) {
      const h = this.how(p) || {}, st = this.style(p), now = Folk.t, dt = min(.1, max(0, now - (p.bendT ?? now))), still = p.go < .25, pl = this.cur, w = p.look?.wide || 1, t = .95 + .10 * (p.look?.tall ?? .5), own = this === Cricket; p.bendT = now;
      const r = still ? 0 : sm(cl(((p.sp || 1.2) - 1.75) / 1.0)), m = sm(cl(p.go / .4)), k = min(1, dt * 9), bowls = p === pl?.p && pl.arm !== undefined; const ac = p.ac_ = mix(p.ac_ || 0, still || dt < .001 ? 0 : cl(((p.sp || 0) - (p.spW ?? p.sp ?? 0)) / dt, -6, 5), min(1, dt * 7)); p.spW = p.sp || 0; /* into it when setting off, back when stopping */ p.bendL = mix(p.bendL || 0, still ? h.lean || 0 : min(h.lean ?? 9, .32, mix(st.lean, .07 + .020 * (p.sp || 0), r) + .022 * ac), k); p.bendD = mix(p.bendD || 0, still ? h.drop || 0 : .025 * r, k);
      const L = p.bendL, g = p.gait * PI / .72, A = min(.56, .34 * p.go), sn = sin(g), cn = cos(g), calm = Haunt.calm ? .4 : 1, low = m * .7 * (.872 - sqrt(max(.1, .872 * .872 - A * A * sn * sn))) - m * .012 * (st.bob - 1) * cn * cn * calm; const turns = g / (2 * PI), power = cl(((p.sp || 0) - 2) / 3.2); let D = p.bendD + low * (1 - r) + m * r * (.012 + mix(.034, .026, power) * cos(4 * PI * (turns + .63 - .17)) * calm);
      let plant = 0, front = 0; if (bowls && pl.plant !== undefined && pl.can.arm !== 'dhil') { plant = sm(cl((pl.arm - .25) / .3)) * (1 - sm(cl((pl.arm - 1.1) / .35))); front = cl(pl.plant - this.in(p.x, p.v)[0], -.30, .62); D -= .09 * sin(PI * cl(pl.arm / .5)); D += .05 * plant; } /* a leap, then the front foot stays where it came down */
      const sway = -m * .5 * st.sway * cn * (1 - r) * calm, sh = sin(p.h), ch = cos(p.h), tw = m * sn * mix(.07, mix(.17, .26, power), r) * calm * (1 - plant) * (h.bat ? .3 : 1) /* the shoulders turn against the hips */, hip = -tw * 1.35, turned = z => [z[0] * cos(hip) + z[2] * sin(hip), z[1], z[2] * cos(hip) - z[0] * sin(hip)], o = {h: p.h + tw, gait: p.gait, go: p.go, face: (h.face || 0) - tw * .9, nod: h.nod ?? st.nod * (1 - r) * m, mouth: h.mouth, lean: L, at_: [p.x - sh * L * .86 + ch * sway, p.y - D * t, p.v - ch * L * .86 - sh * sway]}, G = (a, b, f) => [a, b + D, f - L * (b + D) + L * .86];
      o.legs = s => { // the foot first, the knee follows
        const q = sn * s, c = cn * s, u = turns + (s < 0 ? .5 : 0), wk = track(STEP, u + .735), rn = track(RUN, u + .63), big = mix(.72, 1.14, power), swing = wk[1] > .1 ? st.lift : 1, toe = m * mix(wk[2], rn[2], r), F = h.feet?.[s > 0 ? 1 : 0], wide = .10 + .05 * cl(p.bendD * 4); let f = mix(F ? F[1] : 0, mix(A * wk[0], big * rn[0], r), m), a = mix(F ? F[0] : s * wide, s * (.085 - .045 * r), m), b = max(.06, .07 + m * mix((wk[1] - .07) * swing, (rn[1] - .07) * mix(.62, 1.1, power), r)); let tip = toe; if (plant) tip = mix(toe, s < 0 ? 0 : .6, plant); if (plant) { f = mix(f, s < 0 ? front : front - .70, plant); b = mix(b, s < 0 ? .07 : .07 + .22 * sm(cl((pl.arm - .9) / .3)), plant); a = mix(a, s * .07, plant); }
        const H = [s * .09, .92, 0], T = G(a, b, f), shear = z => [z[0], z[1], z[2] + L * z[1]], back = z => [z[0], z[1], z[2] - L * z[1]], [an, kn] = limb(shear(H), shear(T), ...LEG, [s * (.08 + .14 * st.out) * (1 - r), 0, 1]), n = back(an); return [back(kn), n, [n[0] + s * .17 * (.08 + .30 * st.out) * (1 - r), n[1] - .03 - .165 * sin(tip), n[2] + .17 * cos(tip)]].map(turned); };
      const S = s => [s * .175 * w, 1.41, L * 1.41], skew = z => [z[0], z[1], z[2] + L * z[1]], flat = z => [z[0], z[1], z[2] - L * z[1]], POLE = s => [s * mix(.45, .22, r), -.5, -.75];
      /** An arm that only hangs, walks or runs. */
      const free = s => { const fw = -sn * s, slow = (1 - r) * m; let q = [s * (.245 + (st.wide || 0) * m + .02) * w, 1.41 - .575 + .10 * st.bend * slow, .03]; const be = .62 * min(1, A * 2) * st.arm * fw; q = mix3(q, [q[0], 1.41 - (.575 - .09 * st.bend) * cos(be), .03 + .10 * st.bend + .575 * sin(be)], m); if (r) { /* from the shoulder, the elbow bent: the fist goes from the hip to before the chest */ const a = -.17 + .74 * mix(.72, 1.1, power) * fw, e = a + 1.62 + .28 * fw; q = mix3(q, [s * (.215 - .10 * max(0, fw)) * w, 1.41 - .325 * cos(a) - .285 * cos(e), .325 * sin(a) + .285 * sin(e)], r); } if (slow > .2 && st.hold && !(p === pl?.p)) { const z = st.hold === 'back' ? [s * .04, .96, -.16] : (st.hold === 'l') === s < 0 ? [s * .19, .90, .05] : null; if (z) q = mix3(q, z, sm(cl((slow - .2) / .5))); } return q; };
      const want = {}, hint = {}; for (const s of [-1, 1]) { const z = h.arms?.(s); want[s] = z ? z[0] : free(s); hint[s] = z?.[1]; }
      let bat = h.bat, d, e; if (bat) { d = unit(bat[1]); let g0 = bat[0]; if (own && p.grip && !h.quick) { const q = min(1, dt * 11); g0 = mix3(p.grip[0], g0, q); d = unit(mix3(p.grip[1], d, q)); } const D3 = unit([d[0], d[1], d[2] + L * d[1]]), E = s => LONG * (s < 0 ? -.055 : .065); let c = skew(g0); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const z = add(c, D3, E(s)); c = add(c, sub(limb(S(s), z, ...ARM, [0, -1, 0])[0], z)); } /* held only as far out as both arms reach */ for (const s of [-1, 1]) want[s] = flat(add(c, D3, E(s))); hint[-1] = [-.34, 1.02, .16]; hint[1] = [.36, .98, -.04]; p.grip = [g0, d]; p.hm = null; e = [add(c, D3, -LONG * .125), D3, bat[2]]; }
      else { p.grip = null; if (h.one) { const fw = -sn, z = h.one === 'run' ? [[.23, 1.06 + .12 * fw, .15 + .27 * fw], [-.12, .10 + .25 * fw, .96], [1, 0, 0]] : h.one === 'walk' ? [[.27, .86 + .02 * abs(fw), .05 + .16 * fw], [.03, -.80, .60 + .12 * fw], [1, 0, 0]] : h.one; want[1] = z[0]; bat = z; } if (own && !h.quick && p.hm && dt > 0) { const q = min(1, dt * (r ? 34 : 9)); for (const s of [-1, 1]) want[s] = mix3(p.hm[s], want[s], q); } p.hm = {...want}; }
      const arm = {}; for (const s of [-1, 1]) { const H = skew(want[s]), c = hint[s] && add(skew(hint[s]), add(S(s), H), -.5), [ha, el] = limb(S(s), H, ...ARM, c ? add(c, POLE(s), .02) : POLE(s)); arm[s] = [flat(ha), flat(el)]; } o.arms = s => arm[s];
      const W = z => { const f = z[2], [x, y, v] = o.at_, a = o.h, si = sin(a), co = cos(a); return [x + z[0] * co + f * si, y + z[1] * t, v - z[0] * si + f * co]; }, dir = z => sub(W(z), W([0, 0, 0])); p.hand_ = W(skew(arm[1][0])); p.both_ = mix3(p.hand_, W(skew(arm[-1][0])), .5); p.handAt = now;
      if (h.one) { const D3 = unit(bat[1]); e = [add(skew(arm[1][0]), D3, -LONG * .07), D3, bat[2]]; } if (e) { const top = W(e[0]), toe = W(add(e[0], e[1], LONG)), g0 = this.ground(toe[0], toe[2], p.y) + .01; if (toe[1] < g0) toe[1] = g0; p.bat_ = [top, toe, unit(dir(add(e[2], e[1], -dot(e[2], e[1]))))]; } else p.bat_ = null; return o;
    },
  });
}
