'use strict';
// Whoever has been caught, or has been looking for a long time, gets more help, and still nobody says so. Now and then there is
// a wind inside the building where no window is open: it comes from behind them and goes the way to the key, with a few sheets
// of paper in it. Doors on its way open by themselves, some of the paper stays lying, and where the wind ends the key rings.
// The way is worked out a little in every frame, and all of the wind is one single shape.
const Gust = {
  on: null, next: 40, lost: 0, job: null, left: [], times: 0, SPEED: 5.4,
  clear() { this.on = this.job = null; this.next = 14 + 8 * random(); this.drop(); }, drop() { for (const q of this.left) if (q) Own.scene?.drop(q.gpu); this.left = []; },
  begin() { this.clear(); this.lost = this.times = 0; },
  /** How much help: a step for every catch, and one for every five minutes without the key. 0 … 4 */
  get level() { return Trap.on ? min(4, (Trap.cracks || 0) + floor(this.lost / 300)) : 0; },
  /** What they still have to find: the key, then the charger, as long as there is a phone it's any good for. */
  goal() { const T = Trap; return !T.has ? T.key : !T.plugged && !Glass.dead ? T.plug : null; },
  stairs(f, h) { const L = Own.L, on = Trap.within.bind(Trap); return L.points.filter(p => (p.f === f || !L.points.some(q => q.f === f && /STAIR/.test(q.type || '')) && p.f === f - 1) && /STAIR/.test(p.type || '') && on(h.plan, p.x, p.v)).map(p => [p.x, p.v]).concat(h === Trap.house ? [] : L.objects.filter(o => o.f === f && o.t === 'Stairs' && on(h.plan, o.x, o.v)).map(o => [o.x, o.v])); },
  /** Where it blows to from where they are: to the thing itself, or to the stairs, or to the other building. */
  aim(w) {
    const k = this.goal(); if (!k) return null; const h = Trap.of(w.x, w.v), at = Trap.of(k.x, k.v); if (at === h && k.f === w.f || !at && !w.f) { const p = at ? Trap.map(k.f, at).near(k.x, k.v, 1.8) : null; return {x: p?.[0] ?? k.x, v: p?.[1] ?? k.v, end: k}; }
    if (w.f || at === h) { const all = h ? this.stairs(w.f, h).sort((a, b) => hypot(a[0] - w.x, a[1] - w.v) - hypot(b[0] - w.x, b[1] - w.v)) : []; return all[0] ? {x: all[0][0], v: all[0][1]} : null; } if (!k.f && at) { const p = Trap.map(0, at).near(k.x, k.v, 1.8); if (p) return {x: p[0], v: p[1], end: k}; } return at ? {x: at.lobby[0], v: at.lobby[1]} : null;
  },
  tick(dt, w) {
    if (!Trap.on) return; const T = Trap, busy = Haunt.frozen || Den.locked || Haunt.her || Haunt.chase || T.hide || T.book || T.lean || T.opening || T.leaving || Stray.on; if (!busy && !T.has && (T.knows || T.cracks)) this.lost += dt; if (this.on) this.blow(dt, w); const n = this.level; if (!n || busy) { if (busy) this.next = max(this.next, 6); return; }
    if (this.job) { const t = performance.now(); let q; do q = this.job.next(); while (!q.done && performance.now() - t < 2); if (!q.done) return; this.job = null; const p = q.value; if (p?.length) this.start(p, w); else this.next = 15; return; }
    if (this.on || (this.next -= dt) > 0) return; this.next = rnd(...[[90, 120], [62, 95], [46, 72], [34, 56], [28, 46]][n]); if (this.times && random() < .22) return; const to = this.to = this.aim(w); if (!to || hypot(to.x - w.x, to.v - w.v) < 2.5) { this.next = 12; return; } this.job = Own.route(w.x, w.v, to.x, to.v, {f: w.f, y: w.y});
  },
  start(way, w) {
    let p = Den.line([[w.x, w.v], ...way]), near = 0; p.forEach((q, i) => { if (hypot(q[0] - w.x, q[1] - w.v) < hypot(p[near][0] - w.x, p[near][1] - w.v)) near = i; }); p = p.slice(near, near + 175); if (p.length < 22) { this.next = 15; return; } const L = p.length * .1, n = this.level, full = L < 17;
    this.on = {p, L, f: w.f, y: w.y, t: 0, end: full ? this.to.end : null, dirs: 0, lines: Array.from({length: LIGHT ? 7 : 11}, () => ({o: rnd(-.75, .75), h: rnd(.16, 1.95), at: rnd(0, 1.1), l: rnd(1.3, 2.8), a: rnd(0, 6), k: rnd(.5, 1), up: rnd(-.12, .12)})), sheets: Array.from({length: Haunt.calm ? 0 : 3 + n}, (_, i) => ({o: rnd(-.45, .45), at: rnd(0, .8), v: rnd(.72, 1), stop: i < 2 + n / 2 ? L * rnd(.35, .97) : L + 9, a: rnd(0, 6), r: rnd(0, 6), s: rnd(.8, 1.1)}))}; this.times++; this.passed = new Set();
    if (Night.c) for (let i = 0; i < 4; i++) { const q = p[min(p.length - 1, i * 34)], o = Night.from(q[0], q[1], .5); Night.rush(o, 260, 900 - 120 * i, 1.7, .40 - .05 * i, {q: .7, at: i * .48, soft: .7}); Night.rush(o, 1500, 2300, 1.3, .045, {q: 9, at: i * .48 + .1, soft: .6}); }
    if (Trap.line <= 0 && !Trap.lines.length) { if (this.times === 1) Trap.say(1.6, 'Wind? But all the windows are closed.'); else if (this.times === 2) Trap.say(1.6, 'Again that wind.', .4, 'Where is it going?'); }
  },
  /** On the way at [s] metres, [o] to the side; before its beginning it's still behind them. */
  spot(g, s, o) { const {p} = g, i = cl(s / .1, 1, p.length - 2), k = floor(i), a = p[max(0, k - 3)], b = p[min(p.length - 1, k + 3)], l = hypot(b[0] - a[0], b[1] - a[1]) || 1, u = (b[0] - a[0]) / l, v = (b[1] - a[1]) / l, q = p[k], z = p[min(p.length - 1, k + 1)], e = s < 0 ? s : 0; return [mix(q[0], z[0], i - k) + u * e + v * o, mix(q[1], z[1], i - k) + v * e - u * o]; },
  blow(dt, w) {
    const g = this.on; g.t += dt; const head = this.SPEED * g.t - .5; if (w.f !== g.f || Haunt.frozen) { this.on = null; return; }
    for (const d of Own.place.doors) if (!d.shut && !d.open && !d.held && d.f === g.f && !this.passed.has(d) && g.p.some((q, i) => i % 5 === 0 && i * .1 < head && hypot(q[0] - d.o.x, q[1] - d.o.v) < 1)) { this.passed.add(d); d.slow = 7; if (this.passed.size < 3) Night.creak(d.o.x, d.o.v, .7); }
    if (g.end && !g.rang && head > g.L) { g.rang = true; const k = g.end; if (k === Trap.key) Trap.jingle(k.x, k.v, .9); } if (head > g.L + 5) { this.on = null; const a = []; for (const s of g.sheets) if (s.stop < g.L) this.sheet(a, g, s, true); if (a.length && this.goal()) { const q = this.left[g.f] ??= {a: []}; q.a.push(...a); if (q.a.length > 72 * 40) q.a.splice(0, q.a.length - 72 * 40); q.new = true; } }
  },
  quad(a, p, n, c, m) { for (const i of [0, 1, 2, 0, 2, 3]) a.push(p[i][0], p[i][1], -p[i][2], n[0], n[1], -n[2], ...c, 0, 0, m); },
  sheet(a, g, s, lies) {
    const t = max(0, g.t - s.at), far = this.SPEED * .86 * s.v * t - .8, d = min(far, s.stop), rest = lies ? 1 : sm((far - s.stop + 1.3) / 1.3), [x, v] = this.spot(g, d, s.o + .16 * sin(t * 2.3 + s.a) * (1 - rest)), y = g.y + mix(.30 + .22 * sin(t * 3.1 + s.a) + .10 * sin(t * 7 + s.r), .010 + .004 * (s.a % 1), rest), k = 1 - rest, R = turning(s.r + t * 2.2 * k + d * .3, (.9 * sin(t * 5 + s.a)) * k, (.8 * cos(t * 4.1 + s.r)) * k), c = Glass.dead ? [.17, .17, .16] : [.93, .91, .85], W = .105 * s.s, H = .148 * s.s, at = (p, q) => [x + R[0][0] * p + R[0][2] * q, y + R[1][0] * p + R[1][2] * q, v + R[2][0] * p + R[2][2] * q]; this.quad(a, [at(-W, -H), at(W, -H), at(W, H), at(-W, H)], [R[0][1], R[1][1], R[2][1]], c, Glass.dead ? 31 : 0);
  },
  draw(r) {
    const w = Haunt.w, z = this.left[w.f]; if (z) { if (z.new) { z.new = false; r.drop(z.gpu); z.gpu = r.send(new Float32Array(z.a)); } Wreck.show(r, z.gpu); } const g = this.on; if (!g || Haunt.view !== 'eyes') return; const a = [], b = [], eye = r.cam.eye; for (const s of g.sheets) if (g.t > s.at && this.SPEED * .86 * s.v * (g.t - s.at) - .8 < g.L) this.sheet(a, g, s); Wreck.show(r, Wreck.stream(r, 'sheets', a));
    // Strokes of a dry brush that run ahead of them
    const N = 11, all = sm(g.t / .5); for (const s of g.lines) { const head = this.SPEED * (g.t - s.at) * (.85 + .3 * s.k), fade = all * (1 - sm((head - g.L * .72 - 2) / 3)) * s.k * .62; if (fade < .03) continue; let was = null; for (let i = 0; i <= N; i++) { const u = i / N, d = min(g.L, head) - s.l * (1 - u), [x, v] = this.spot(g, d, s.o + .10 * sin(d * 1.3 + s.a)), y = g.y + s.h + s.up * d * .3 + .06 * sin(d * 1.9 + s.a * 2), p = [x, y, v]; if (was) { const e = p.map((q, k) => q - was.p[k]), o = [eye[0] - x, eye[1] - y, -eye[2] - v], n = [e[1] * o[2] - e[2] * o[1], e[2] * o[0] - e[0] * o[2], e[0] * o[1] - e[1] * o[0]], l = hypot(...n) || 1, far = hypot(...o), W = (.0022 + .0014 * far) * sm((far - .5) / 1.6) * sin(PI * u) ** .8 * (.6 + .4 * s.k), m = n.map(q => q / l * W); if (was.m) this.quad(b, [was.p.map((q, k) => q - was.m[k]), p.map((q, k) => q - m[k]), p.map((q, k) => q + m[k]), was.p.map((q, k) => q + was.m[k])], [0, 1, 0], [.62, .74, .74].map(q => q * fade), 31); was = {p, m}; } else was = {p, m: [0, 0, 0]}; } }
    if (b.length) { const ink = r.ink?.ok && r.ink; if (ink) ink.shapes(false); Wreck.show(r, Wreck.stream(r, 'wind', b)); if (ink) ink.shapes(true); }
  },
};
