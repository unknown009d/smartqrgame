'use strict';
// Sitting down anywhere: every bench, chair, sofa and stool of the campus, on every floor, the brick ring round the big tree, and the grass round the cricket ground. The phone comes up by itself,
// held in the right hand and in focus, with everything behind it out of focus. Any step gets them up again. Their own desk keeps its own way (lore.js).
const Seat = {
  on: null, k: 0, t: 0, from: null, going: null, use: null, list: null, of: null, n: 0, due: 0,
  /** Where one sits on each of them: [to the right, ahead] of its middle, and how high. */
  ON: {
    chair: [[[0, .02]], .45], plasticchair: [[[0, .02]], .45], officechair: [[[0, .02]], .47], redchair: [[[0, .02]], .49], visitorchair: [[[0, .04]], .49], mouldchair: [[[0, .03]], .44], tabletchair: [[[0, .04]], .49], confchair: [[[0, .03]], .49], stool: [[[0, 0]], .47],
    stoneseat: [[[0, 5.35]], .04],
    bench: [[[-.42, .02], [.42, .02]], .46], waiting: [[[-.53, .03], [0, .03], [.53, .03]], .42], sofa: [[[-.41, .08], [.41, .08]], .48], sofa3: [[[-.63, .08], [0, .08], [.63, .08]], .48], armchair: [[[0, .08]], .48], parkbench: [[[-.4, 0], [.4, 0]], .46], lawnbench: [[[-.4, .03], [.4, .03]], .46], schooldesk: [[[-.3, -.28], [.3, -.28]], .45],
  },
  init(use) { this.use = use; },
  get busy() { return !!(Haunt.on || Haunt.frozen || (typeof Desk !== 'undefined' && Desk.on) || (typeof Endings !== 'undefined' && Endings.on) || (typeof Home !== 'undefined' && Home.on) || Own.place?.ride || Sprint.down > 0 || Folk.dragCam?.() || document.body.matches('.title, .touring, .washing, .wasted, .dragged, .cinema, .going-home')); },
  /** How far their eyes come down. */
  get drop() { return this.on ? (1.62 - this.on.top - .75) * sm(this.k) : this.going ? this.going.drop * (1 - sm(this.k)) : 0; },
  seats() {
    const L = Own.L; if (this.of === L && this.n === L.objects.length) return this.list; this.of = L; this.n = L.objects.length; this.list = [];
    for (const o of L.objects) if (o.m === 'planter' || this.ON[o.m] || o.m === 'metalbench') this.list.push(o); return this.list;
  },
  spots(o, w) {
    const y = Own.ys[o.f] + upAt(Own.L, o.f, o.x, o.v), s = scaleOf(o), h = o.r * RAD;
    if (o.m === 'planter') { const a = atan2(w.x - o.x, w.v - o.v), R = 1.78 * s[0]; return [{o, x: o.x + sin(a) * R, v: o.v + cos(a) * R, y, h: a, top: .68 * s[1]}]; } // on its rim, wherever they come to it
    const n = o.m === 'metalbench' ? (o.o?.four ? 4 : 3) : 0, [at, top] = n ? [Array.from({length: n}, (_, i) => [(i - (n - 1) / 2) * .52, .04]), .44] : this.ON[o.m];
    const away = o.m === 'stoneseat' ? PI /* on the ground before the old tree, looking at it */ : /parkbench|stool/.test(o.m) && (w.x - o.x) * sin(h) + (w.v - o.v) * cos(h) < 0 ? PI : 0; // nothing to lean on: they face the side they came from
    return at.map(([a, b]) => { const [x, v] = local(o, a * s[0], b * s[2]); return {o, x, v, y: o.m === 'stoneseat' ? y + landAt(Own.L, x, v) /* down where the old tree stands */ : y, h: ang(h + away), top: top * s[1] + (o.y || 0)}; });
  },
  /** Somebody sits there, or it's the chair of someone who does so now. */
  taken(q, mine = false) { // [mine]: they sit there themselves, and somebody who only walks past takes nothing from them
    const at = p => p && !p.off && !(mine && !p.sit) && (p.f ?? 0) === (q.o.f || 0) && hypot(p.x - q.x, p.v - q.v) < .46;
    return Folk.all.some(at) || Folk.extras?.some(p => p.on && at(p)) || !Folk.empty && Folk.olds?.some(at) || (typeof Mess !== 'undefined' && Mess.people().some(at)) || Folk.classes?.some(k => k.f === q.o.f && (k.pupils.some(p => p.on && hypot(p.x - q.x, p.v - q.v) < .46) || k.on && at(k.t)));
  },
  /** By the cricket ground nobody has a bench: they sit on the grass at its edge, looking at the pitch. Where that is, for someone who stands there and looks that way. */
  grass(w) {
    const L = Own.L, T = L?.tilt; if (!T || w.f) return null; if (this.lawn?.L !== L) { const m = L.objects.filter(o => !o.f && (o.m === 'stumps' || o.m === 'brickpile')); this.lawn = {L, edge: [T.to, ...T.from], pts: [...T.from.flat(), ...[...T.to].reverse()], mid: m.length ? [m.reduce((s, o) => s + o.x, 0) / m.length, m.reduce((s, o) => s + o.v, 0) / m.length] : null}; }
    const {edge, pts, mid} = this.lawn; if (!mid) return null; const h = atan2(mid[0] - w.x, mid[1] - w.v); if (abs(ang(h - w.h)) > .9) return null;
    if (L.ridge) { // on the edge of the raised footpath, feet in the grass: from the path or from the grass beside it
      const R = L.ridge, K = R.line; let D = 9, at = null; for (let i = 1; i < K.length; i++) { const [p, z] = [K[i - 1], K[i]], dx = z[0] - p[0], dv = z[1] - p[1], l = hypot(dx, dv) || 1, t = max(0, min(1, ((w.x - p[0]) * dx + (w.v - p[1]) * dv) / l / l)), x = p[0] + dx * t, v = p[1] + dv * t, e = hypot(w.x - x, w.v - v); if (e < D) { D = e; const s = (mid[0] - x) * -dv + (mid[1] - v) * dx > 0 ? 1 : -1, n = [-dv / l * s, dx / l * s]; at = {x: x + n[0] * 1.24, v: v + n[1] * 1.24, h: atan2(n[0], n[1]), side: (w.x - x) * n[0] + (w.v - v) * n[1]}; } }
      if (at && at.side > -.3 && at.side < 2.35 && D < 2.5 && at.x > R.x[1] && at.x < R.x[2]) return L.objects.some(o => !o.f && hypot(o.x - at.x, o.v - at.v) < .44) ? null : {o: {f: 0, m: 'grass'}, grass: true, block: true, x: at.x, v: at.v, y: bedAt(L, at.x, at.v), h: atan2(mid[0] - at.x, mid[1] - at.v), top: R.high + .05}; }
    { // on the row of blocks along the drain: that's where they sit for a match, also when they come from the path
      let D = 9, at = null; for (let i = 1; i < T.to.length; i++) { const [p, z] = [T.to[i - 1], T.to[i]], dx = z[0] - p[0], dv = z[1] - p[1], l = hypot(dx, dv) || 1, t = max(0, min(1, ((w.x - p[0]) * dx + (w.v - p[1]) * dv) / l / l)), x = p[0] + dx * t, v = p[1] + dv * t, e = hypot(w.x - x, w.v - v); if (e < D && t > 0 && t < 1) { D = e; const s = (mid[0] - x) * -dv + (mid[1] - v) * dx > 0 ? 1 : -1; at = {x: x - dv / l * .48 * s, v: v + dx / l * .48 * s, side: ((w.x - x) * -dv + (w.v - v) * dx) * s > 0}; } }
      if (at && D < (at.side ? .95 : .9) && at.x > T.x[1] && at.x < T.x[2]) { const thing = L.objects.some(o => !o.f && hypot(o.x - at.x, o.v - at.v) < .42); return thing ? null : {o: {f: 0, m: 'grass'}, grass: true, block: true, x: at.x, v: at.v, y: landAt(L, at.x, at.v), h: atan2(mid[0] - at.x, mid[1] - at.v), top: .16}; } }
    let q = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) if ((pts[i][1] > w.v) !== (pts[j][1] > w.v) && w.x < (pts[j][0] - pts[i][0]) * (w.v - pts[i][1]) / (pts[j][1] - pts[i][1]) + pts[i][0]) q = !q; if (!q) return null;
    const d = min(...edge.map(K => { let d = 99; for (let i = 1; i < K.length; i++) d = min(d, offLine(w.x, w.v, K[i - 1], K[i])); return d; })); if (d < .75 || d > 4) return null;
    const y = Own.place.ground(w.x, w.v, w.y + .1); return abs(y - w.y) > .3 ? null : {o: {f: 0, m: 'grass'}, grass: true, x: w.x, v: w.v, y, h, top: .04};
  },
  offers(w, try_) {
    if (this.on || this.going || this.busy || Folk.with || this.use.sport()) return; let best = null, least = 2.0;
    for (const o of this.seats()) {
      if ((o.f || 0) !== w.f || o.hidden || hypot(o.x - w.x, o.v - w.v) > (o.m === 'stoneseat' ? 9 : 3.4)) continue; if (!o.f && Lore.mine && Desk.runs?.(false) && hypot(o.x - Lore.mine[0], o.v - Lore.mine[1]) < .7) continue;
      for (const q of this.spots(o, w)) { const d = hypot(q.x - w.x, q.v - w.v), a = d < .5 ? 0 : abs(ang(atan2(q.x - w.x, q.v - w.v) - w.h)); const wide = o.m === 'stoneseat'; /* there it's enough to stand somewhere before the tree */ if (d - wide * 1.6 + a * .5 > least || a > (wide ? 1.3 : .75) || abs(q.y - w.y) > .9 || this.taken(q)) continue; least = d - wide * 1.6 + a * .5; best = q; }
    }
    if (!best) { const g = this.grass(w); if (g && !this.taken(g)) try_(g.x + sin(w.h) * (g.block ? .2 : .9), g.v + cos(w.h) * (g.block ? .2 : .9), w.y, 2.0, {p: g.block ? [g.x, g.y + .3, g.v] : [g.x + sin(w.h) * 1.5, g.y + .5, g.v + cos(w.h) * 1.5], text: 'Sit down', do: () => this.sit(g, w)}); return; }
    try_(best.x, best.v, w.y, best.o.m === 'stoneseat' ? 3.6 : 2.0, {p: [best.x, best.y + best.top + .16, best.v], text: 'Sit down', do: () => this.sit(best, w)});
  },
  sit(q, w) { if (this.on || this.busy) return; this.from = {x: w.x, v: w.v, y: w.y, h: w.h}; this.on = q; this.k = 0; this.t = 0; this.up_ = false; document.body.classList.add('seated'); this.use.still(); this.sound(); },
  /** The creak of whatever they sit down on: a short soft rustle. */
  sound() { const c = Voice.ctx; if (!c || !Voice.on || App.quietly || c.state !== 'running') return; const n = c.createBufferSource(), b = c.createBuffer(1, c.sampleRate * .3, c.sampleRate), d = b.getChannelData(0), f = c.createBiquadFilter(), g = c.createGain(); for (let i = 0; i < d.length; i++) d[i] = (random() * 2 - 1) * (1 - i / d.length) ** 2; n.buffer = b; f.type = 'lowpass'; f.frequency.value = 520; g.gain.value = .11; n.connect(f).connect(g).connect(Voice.all); n.start(); },
  rise(w, now = false) {
    const q = this.on; if (!q) return; this.on = null; document.body.classList.remove('seated'); if (this.up_) this.use.phone(false); this.up_ = false;
    this.going = {x: w.x, v: w.v, h: w.h, drop: 1.62 - q.top - .75}; this.k = now ? .999 : 0; if (now) this.tick(.1, w); else this.sound();
  },
  /** [moves]: they want to walk. */
  stir(moves, w) { if (moves && this.on && this.k > .98 && this.t > .25) this.rise(w); },
  offer(q, w) { return q && (q.fixed || q.text === 'Talk' && !this.use.raised()) ? q : {fixed: true, dx: this.use.raised() ? -Seat.use.wide() / 2 - 14 : 0, mid: !this.use.raised(), text: 'Get up', do: () => this.k > .9 && this.rise(w)}; },
  tick(dt, w) {
    const e = Haunt.calm ? 3.2 : 1.55;
    if (this.going) { const g = this.going, b = this.from; this.k = min(1, this.k + dt * e * 1.15); const s = sm(this.k); w.x = mix(g.x, b.x, s); w.v = mix(g.v, b.v, s); w.y = b.y; if (this.k >= 1) this.going = null; return; }
    const q = this.on; if (!q) return; if (this.busy || this.use.sport()) return this.rise(w, true);
    if (this.k < 1) { const b = this.from; this.k = min(1, this.k + dt * e); const s = sm(this.k); w.x = mix(b.x, q.x, s); w.v = mix(b.v, q.v, s); w.h = ang(b.h + ang(q.h - b.h) * sm(min(1, this.k * 1.15))); this.use.level(s); if (this.k >= 1) { this.t = 0; if (!q.grass && this.use.phone(true)) this.up_ = true; /* on the grass they came to watch */ } return; }
    this.t += dt; const a = ang(w.h - q.h), most = q.o.m === 'stool' || q.o.m === 'parkbench' ? 2.6 : 1.75; if (abs(a) > most) w.h = ang(q.h + cl(a, -most, most)); if ((this.due -= dt) < 0) { this.due = .5; if (!q.grass && !Eyes.on && this.taken(q, true)) this.rise(w); }
  },
  /** The right hand at the phone: the same round hand, wrist and sleeve as everywhere else, without fingers. [p]: a point beside the phone, in widths of it, to the eye's own space. */
  hand(r, p, U) {
    const skin = [.72, .48, .32], jacket = [.17, .22, .14], cuff = [.11, .15, .09], W = (...q) => r.fpPt(...p(...q)), bar = (a, b, w, c, w2 = w) => r.bar(W(...a), W(...b), w * U, c, w2 * U), was = r.rise; r.rise = 0;
    bar([1.34, -2.35, -.30], [.92, -1.36, .02], .27, jacket, .235); bar([.95, -1.42, .0], [.80, -1.08, .05], .225, cuff, .215); bar([.82, -1.12, .04], [.60, -.74, .10], .165, skin, .165); r.orb(...W(.50, -.60, .12), .235 * U, .225 * U, skin, .16 * U);
    r.rise = was;
  },
};
{
  const offers = Hostel.offers; Hostel.offers = function (w, try_) { const r = offers.call(this, w, try_); Seat.offers(w, try_); return r; };
  const offer = Folk.offer; Folk.offer = function (w = this.w) { const q = offer.call(this, w); return Seat.on ? this.now ? q : Seat.offer(q, w) : q; };
  const shoved = Folk.shoved; Folk.shoved = function (dt) { const q = shoved.call(this, dt); return Seat.on || Seat.going ? null : q; };
}
