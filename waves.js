'use strict';
// Her scream, when she has them and screams into their face. No rings and nothing drawn: the sound shakes whoever looks. The
// picture is thrown to and fro, and in short bursts, four or five in a second and never evenly, it loses its focus and its
// colours come apart towards the sides; in between everything is clear again. Her face stays the calmest place in it. Nothing
// else does this, and nothing of it under reduced motion. Drawn into the finished picture (look.js).
const Waves = {
  on: false, t: 0, hits: [], b: 0, p: [0, 0, 0], to: [0, 0, 0], d: [0, 0], due: 0,
  scream() { Object.assign(this, {on: !!Haunt.her, t: 0, b: 0, p: [0, 0, 0], to: [0, 0, 0], d: [0, 0], due: 0, way: 1.2, hits: []}); for (let t = .02; t < 1.4; t += rnd(.17, .29)) this.hits.push({t, k: t < .1 ? 1 : rnd(.6, 1), l: t < .1 ? .12 : rnd(.05, .10)}); },
  tick(dt) {
    if (!this.on) return; if ((this.t += dt) > 1.7 || !Haunt.on || !Haunt.her) { this.on = false; return; }
    this.b = max(...this.hits.map(h => { const a = this.t - h.t; return a < 0 ? 0 : h.k * (a < .025 ? a / .025 : a < h.l ? 1 : exp((h.l - a) / .04)); }));
    if ((this.due -= dt) <= 0) { this.due = rnd(.03, .06); if (this.b < .3) this.way = PI / 2 + rnd(-.7, .7); const k = .006 + .017 * this.b, a = random() * 2 * PI; this.to = [cos(a) * k, sin(a) * k, rnd(-1, 1) * (.004 + .014 * this.b)]; } // somewhere else again
    const was = this.p, m = min(1, dt * 34); this.p = was.map((q, i) => q + (this.to[i] - q) * m); const s = min(1, .016 / max(dt, .004)) * 1.5; this.d = [0, 1].map(i => (this.p[i] - was[i]) * s);
  },
  /** For the picture taken from [cam]: where her face is in it and how large, how strong it all is, the burst just now, and where the picture is thrown to. */
  give(gl, u, cam, w, h) {
    const much = !this.on || Haunt.calm || !cam || cam.focus ? 0 : sm(this.t / .05) * (1 - sm((this.t - 1.35) / .3)); gl.uniform1f(u.numb, much); if (!much) return;
    const g = Haunt.her, q = Her.W(Her.f.mid), p = [q[0], q[1] + (g.y ?? 0), -q[2]], m = cam.vp, z = max(.15, m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]), at = i => (m[i] * p[0] + m[i + 4] * p[1] + m[i + 8] * p[2] + m[i + 12]) / z; gl.uniform3f(u.face, (at(0) + 1) / 2 * w, (at(1) + 1) / 2 * h, (cam.aspect < 1 ? .085 : .105) * cam.t / z * h / 2);
    gl.uniform4f(u.shock, this.b, this.t, this.p[2] * much, this.way); gl.uniform4f(u.jolt, this.p[0] * much, this.p[1] * much, ...this.d);
  },
};
