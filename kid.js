'use strict';
// Two more of the haunted hours. A child that runs after whoever walks there and is never quite seen: it hides behind doors,
// walls and trees, and only peeps round them. And a figure that stands in a corner until one looks away, or far off until one comes closer. Neither is known to
// the phone. What both need, finding a place behind something, is here too.
const Lurk = {
  /** Half of what the eyes take in from side to side. */
  half: () => Math.atan(Math.tan(33 * RAD) * innerWidth / innerHeight) + .06,
  /** Is there something here that hides whoever stands behind it: tall enough, and not glass? */
  opaque(x, v, y) {
    if (Own.on) { const P = Own.place, can = z => { for (const q of P.cells.get(P.key(floor(x / 2), floor(v / 2))) || []) { if (q.off || q.see || q.who && P.empty || q.y1 > z || q.y2 < z) continue; const dx = x - q.x, dv = v - q.v, a = dx * q.c - dv * q.s, b = dx * q.s + dv * q.c; if (a > q.x1 - .04 && a < q.x2 + .04 && b > q.v1 - .04 && b < q.v2 + .04) return true; } return false; }; return can(y + 1.5) && can(y + .3); }
    if (!solidAt(x, v)) return false; if (indoors(x, v) || indoors(x, v + .3)) return !(abs(v) < .2 && abs(x) < 1.2) && !THINGS.some(t => t[4] < 1.55 && x > t[0] - .1 && x < t[2] + .1 && v > t[1] - .1 && v < t[3] + .1);
    this.slim ??= SOLID.filter(q => q[2] - q[0] < .5 && q[3] - q[1] < .5 || q[3] - q[1] > 10); return this.slim.some(q => x > q[0] - .05 && x < q[2] + .05 && v > q[1] - .05 && v < q[3] + .05); // outside: trunks, posts and houses, no bushes and fences
  },
  /** How far one sees from there in that direction. */
  far(x, v, h, most, y) { const s = sin(h), c = cos(h); let d = .15; while (d < most && !this.opaque(x + s * d, v + c * d, y)) d += .12; return min(d, most); },
  seen(w, x, v) { const d = hypot(x - w.x, v - w.v); return this.far(w.x, w.v, atan2(x - w.x, v - w.v), d, w.y) > d - .1; },
  /** Would it be in the picture? [more]: that much beyond its edge counts too. */
  framed(w, x, v, more = 0) { return abs(ang(atan2(x - w.x, v - w.v) - w.h)) < this.half() + more; },
  /** How far to that side one has to lean from there to look at them; null where a wall is in the way. */
  lean(w, x, v, s, a) { for (let o = .06; o < .5; o += .04) { const p = x + s * cos(a) * o, q = v - s * sin(a) * o; if (this.opaque(p, q, w.y) || !Own.on && solidAt(p, q)) return null; if (this.seen(w, p, q)) return o; } return null; },
  stand(x, v, y) { const g = Haunt.floorY(x, v, {y}); return abs(g - y) < .3 && (Own.on ? !Own.place.hit(x, v, .13, g, 1.15) : !solidAt(x, v) && roomFor(x, v, .13)); },
  /** A closed door between them and a place just beside its frame: only of use where the door opens at that side. */
  door(w, x, v) {
    if (!Own.on) return null; for (const d of Own.place.doors) { if (d.shut || d.open || abs(d.y - w.y) > 1 || hypot(d.o.x - x, d.o.v - v) > 1.7) continue; const r = d.o.r * RAD, c = cos(r), s = sin(r), to = (p, q) => [(p - d.o.x) * c - (q - d.o.v) * s, (p - d.o.x) * s + (q - d.o.v) * c], [a, b] = to(x, v), [a0, b0] = to(w.x, w.v); if (b * b0 > 0) continue; const at = a0 + (a - a0) * b0 / (b0 - b), W = recipe(Own.L, d.o.m).cut[0] / 2 * scaleOf(d.o)[0]; if (abs(at) > W + .35) continue; if ((Own.place.swing.get(d.o.id) || 0) > .6) return null; const side = b0 > 0 ? -1 : 1, way = {back: -1, front: 1, slide: 0}[d.o.o?.way] ?? side; return {d, ok: W < .6 && way === side && (d.o.o?.hinge ? a < 0 : a > 0), side}; } return null;
  },
  /** Places behind an edge, as seen from [w]: round the direction [to], as far as [span] to both sides. [s]: which way one leans out, 1 for the right. */
  hides(w, to, span, near, most) {
    const out = [], N = Math.ceil(span * 2 / .035), y = w.y, D = i => this.far(w.x, w.v, to - span + i * span * 2 / N, most + 3, y); let was = D(0);
    for (let i = 1; i <= N; i++) { const now = D(i), a = to - span + (i - 1) * span * 2 / N, b = a + span * 2 / N; if (abs(now - was) > .8) {
      const s = now > was ? 1 : -1, d = min(now, was); let c = s > 0 ? a : b, f = s > 0 ? b : a; for (let k = 0; k < 5; k++) { const m = (c + f) / 2; if (this.far(w.x, w.v, m, d + 1, y) < d + .45) c = m; else f = m; } // the edge itself
      if (d > near && d < most) for (let n = 0; n < 22; n++) { const l = d + .25 + .12 * (n % 11), g = n < 11 ? .27 : .17, x = w.x + sin(c) * l - s * cos(c) * g, v = w.v + cos(c) * l + s * sin(c) * g; // well behind a wall, or just behind a trunk
        if (!this.stand(x, v, y) || this.seen(w, x, v) || this.seen(w, x + s * cos(c) * .10, v - s * sin(c) * .10)) continue; const door = this.door(w, x, v); if (door && !door.ok) break; if (this.lean(w, x, v, s, atan2(x - w.x, v - w.v)) === null) continue; out.push({x, v, y: Haunt.floorY(x, v, {y}), s, d: l, h: c, door, back: l - d}); break; }
    } was = now; }
    // Right behind a closed door, if it opens away from them
    if (Own.on) for (const d of Own.place.doors) { if (d.shut || d.open || abs(d.y - w.y) > .6 || (Own.place.swing.get(d.o.id) || 0) > .05) continue; const l = hypot(d.o.x - w.x, d.o.v - w.v), h = atan2(d.o.x - w.x, d.o.v - w.v); if (l < max(near, 2.7) || l > most || abs(ang(h - to)) > span) continue; const r = d.o.r * RAD, c = cos(r), s = sin(r), b0 = (w.x - d.o.x) * s + (w.v - d.o.v) * c, side = b0 > 0 ? -1 : 1, way = {back: -1, front: 1, slide: 0}[d.o.o?.way] ?? side, W = recipe(Own.L, d.o.m).cut[0] / 2 * scaleOf(d.o)[0]; if (W > .6 || way !== side || abs(b0) < l * .55) continue;
      { const g = d.o.o?.hinge ? -1 : 1, a0 = g * ((w.x - d.o.x) * c - (w.v - d.o.v) * s), at = z => W - .13 + (a0 - W + .13) * (.78 - z) / (.78 + abs(b0)); if (at(.65) < .46 * W + .09 || at(0) > W - .05) continue; } // only from where one sees it in the gap, past the open leaf
      const a = (d.o.o?.hinge ? -1 : 1) * (W - .13), b = side * .78, x = d.o.x + a * c + b * s, v = d.o.v - a * s + b * c; if (!this.stand(x, v, d.y) || !this.seen(w, d.o.x - side * s * .3, d.o.v - side * c * .3)) continue; out.push({x, v, y: Haunt.floorY(x, v, {y: d.y}), s: 1, d: l, h, door: {d, side}, behind: true}); }
    return out;
  },
  /** From one place to another faster than one can look: a smear, in [r]. */
  smear(r, kind, a, b, k, h, size) { for (let i = 0; i < 5; i++) { const t = cl(k - i * .07); r.rise = mix(a.y, b.y, t); Her.ghost(r, {kind, x: mix(a.x, b.x, t), v: mix(a.v, b.v, t), h, size, lean: .22}, .42 * (1 - i / 5.5)); } },
};
/** The child. It comes when nobody else is about, runs behind them, stops when they stop, and is gone when they turn round. */
const Kid = {
  on: false, next: 30, at: null, act: '', half: false, KIND: 3, SIZE: 1,
  clear() { this.let_(); Object.assign(this, {on: false, next: 22 + 14 * random(), at: null, act: '', turn: 0, h0: undefined}); },
  /** The door it held isn't held any more. */
  let_() { const d = this.door; this.door = null; if (d && !d.shut) d.slow = min(d.slow || 0, 1.5); },
  tick(dt, w, free) {
    this.turn = mix(this.turn || 0, this.h0 === undefined ? 0 : ang(w.h - this.h0) / max(dt, .004), min(1, dt * 20)); this.h0 = w.h;
    if (!this.on) { if (free && (this.next -= dt) <= 0) { this.on = true; this.left = 45 + 35 * random(); this.act = 'lost'; this.t = 2; } return; }
    this.t += dt; this.left -= dt; if ((!free || this.left < 0) && this.act !== 'dash' && !(this.act === 'hide' && this.peep > 0)) { this.let_(); this.on = false; this.at = null; this.next = 45 + 40 * random(); return; }
    this[this.act](dt, w);
  },
  /** Would they see it where it is, or in a moment, the way they are turning? */
  bare(w, p = this.at) { const b = ang(atan2(p.x - w.x, p.v - w.v) - w.h), soon = b * this.turn > 0 ? min(1.3, abs(this.turn) * .22) : 0; return abs(b) < Lurk.half() + .22 + soon && Lurk.seen(w, p.x, p.v); },
  /** Nowhere for now. Then somewhere on the way they came. */
  lost(dt, w) { if (this.t < 2.5) return; const T = Haunt.trail; if (T.length < 20) return; const i = T.length - 19 - floor(random() * 5), q = T[max(0, i)]; if (abs(q[2] - w.y) > .5) return; const p = {x: q[0], v: q[1], y: q[2]}; if (this.bare(w, p)) return; this.at = p; this.i = max(0, i); this.act = 'trail'; this.t = 0; this.foot = 0; this.run = false; },
  /** Behind them, in short runs: small bare feet, a little too late to be an echo. */
  trail(dt, w) {
    const p = this.at, T = Haunt.trail; if (this.bare(w)) { this.hideNow(w); return; } let gap = 0; for (let k = T.length - 1; k > this.i && gap < 30; k--) gap += .3; if (gap > 26 || this.i > T.length || abs(p.y - w.y) > 1.5) { this.act = 'lost'; this.t = 0; return; }
    if (gap > 6.6) this.run = true; else if (gap < 3.9) this.run = false; if (!this.run) return; let go = 3.6 * dt; while (go > 1e-4 && this.i < T.length) { const q = T[this.i], l = hypot(q[0] - p.x, q[1] - p.v); if (l < .03) { this.i++; continue; } const s = min(go, l); p.x += (q[0] - p.x) / l * s; p.v += (q[1] - p.v) / l * s; p.y += (q[2] - p.y) * s / l; go -= s; if ((this.foot += s) > (this.pace ||= .74)) { this.foot = 0; this.pace = rnd(.66, .82); Night.patter(p.x, p.v); } }
  },
  /** Behind the next thing there is, before they have turned round. */
  hideNow(w, span = 1.6, to) {
    this.let_(); const p = this.at, c = to ?? atan2(p.x - w.x, p.v - w.v), all = Lurk.hides(w, c, span, 2.4, 8.5).filter(q => !this.last || hypot(q.x - this.last.x, q.v - this.last.v) > .9).map(q => [hypot(q.x - p.x, q.v - p.v) * .05 + abs(q.d - 4.5) * .16 + abs(ang(q.h - c)) * .8 + random() * .5 + (abs(q.y - p.y) > .4 ? 3 : 0) - Trap.lure(q) * .30, q]).sort((a, b) => a[0] - b[0]), q = all[0]?.[1];
    if (!q) { this.act = 'lost'; this.t = 0; return false; } this.go(q, w); return true;
  },
  /** There, without having been seen on the way. */
  slip(q) { this.let_(); this.last = q; Object.assign(this, {from: {...q}, to: q, T: .1, act: 'dash', t: 0}); Object.assign(this.at, {x: q.x, v: q.v, y: q.y}); },
  go(q, w) {
    const p = this.at; this.last = q; this.from = {...p}; this.to = q; this.T = cl(hypot(q.x - p.x, q.v - p.v) / 22, .10, .36); this.act = 'dash'; this.t = 0; for (let k = 0; k < 3; k++) Night.patter(mix(p.x, q.x, k / 2), mix(p.v, q.v, k / 2), k * .15 + rnd(0, .03), .8 - .2 * k);
  },
  dash(dt, w) {
    const k = cl(this.t / this.T); Object.assign(this.at, {x: mix(this.from.x, this.to.x, k), v: mix(this.from.v, this.to.v, k), y: this.to.y}); if (k < 1) return;
    const d = this.to.door; if (d) { this.door = d.d; d.d.side = d.side; if (!this.to.behind) Own.place.swing.set(d.d.o.id, .52); } this.act = 'hide'; this.t = 0; this.peep = 0; this.up = false; this.look = 0; this.stare = 0; this.away = 0; this.wait = .45 + .8 * random(); this.times ||= 1 + floor(random() * 2.4); this.off = .2;
  },
  /** Quite still behind it. If they keep looking, half a face comes out, slowly, and is gone at once. */
  hide(dt, w) {
    if (this.to.behind) { this.ajar(dt, w); return; } const p = this.at, d = hypot(p.x - w.x, p.v - w.v), b = ang(atan2(p.x - w.x, p.v - w.v) - w.h), in_ = abs(b) < Lurk.half() - .10; if (this.door) this.door.slow = 2;
    if ((this.due = (this.due || 0) - dt) <= 0) { this.due = .08; this.open = Lurk.seen(w, p.x, p.v); const a = atan2(p.x - w.x, p.v - w.v), s = this.to.s; this.a = a; this.off = Lurk.lean(w, p.x, p.v, s, a); }
    if (this.off !== null) this.side = this.peep ? mix(this.side ?? this.off, this.off, min(1, dt * 9)) : this.off;
    if (this.open || d < 2.2) { this.peep = 0; if (Lurk.framed(w, p.x, p.v, .1) && this.open) { if (!this.hideNow(w, .9)) Haunt.gone(.4); } else { this.let_(); this.act = 'lost'; this.t = 0; } return; } // they have come round to its side
    if (!in_) { this.away += dt; this.peep = max(0, this.peep - dt * 9); this.up = false;
      if (this.away > .5 && this.times > 0 && !this.peep && w.go < .3 && abs(this.turn) < .4 && !this.tried) { this.tried = true; const all = Lurk.hides(w, w.h, Lurk.half() * .8, 2.4, 10).sort((a, b) => a.d - 2.5 * Trap.lure(a) - b.d + 2.5 * Trap.lure(b)), q = all[floor(random() ** 1.6 * all.length)]; if (q) { this.slip(q); return; } } // they stand and look somewhere else: then there
      if (this.away > .9 && !this.peep) { this.let_(); this.times = 0; this.act = 'lost'; this.t = 1.4; } return; } this.away = 0; this.tried = false; this.look += dt;
    if (!this.up) { this.peep = max(0, this.peep - dt * 8); if (!this.peep && this.times > 0 && this.off !== null && d < 13 && this.look > this.wait) { this.up = true; this.stare = 0; this.stay = .9 + 1.1 * random(); if (!this.told) { this.told = true; Haunt.hold = 10; } } return; }
    this.peep = min(1, this.peep + dt / .55); this.stare += dt * (abs(b) < .15 ? 1.7 : 1); if (this.stare < this.stay + .55) return; this.up = false; this.look = 0; this.wait = 1.1 + 2 * random(); this.times--;
    if (random() < .6) this.other(w);
  },
  /** Out of sight it can be anywhere. Now and then one sees it cross over. */
  other(w) {
    const p = this.at; { const all = Lurk.hides(w, w.h, Lurk.half() * .8, 2.6, 9).filter(q => hypot(q.x - p.x, q.v - p.v) > 1.2).sort((a, b) => a.d - 2.5 * Trap.lure(a) - b.d + 2.5 * Trap.lure(b)); const q = all[floor(random() ** 1.8 * all.length)]; if (q) { this.let_(); this.peep = 0; if (Haunt.calm || random() < .4) this.slip(q); else this.go(q, w); } }
  },
  /** Behind a door: it opens, slowly, a hand's breadth, and somebody stands there. Then it shuts. */
  ajar(dt, w) {
    const p = this.at, {o} = this.door || {}, S = Own.place.swing, d = o ? hypot(o.x - w.x, o.v - w.v) : 0, b = ang(atan2(p.x - w.x, p.v - w.v) - w.h), in_ = abs(b) < Lurk.half() - .10; if (!o || d < 2.4) { this.let_(); this.act = 'lost'; this.t = 0; return; } const g = S.get(o.id) || 0; this.peep = g > .02 ? 1 : 0;
    if (!in_ && !this.up) { this.away += dt; if (this.away > .9 && !this.peep) { this.let_(); this.times = 0; this.act = 'lost'; this.t = 1.4; } return; } this.away = 0; this.look += dt;
    if (!this.up) { if (this.shut_) { if (!this.peep) { this.shut_ = false; this.wait = 1.2 + 2 * random(); this.look = 0; if (random() < .6) this.other(w); } return; } if (this.times > 0 && this.look > this.wait) { this.up = true; this.stare = 0; this.stay = 1 + .9 * random(); Haunt.hold = 10; Night.creak(o.x, o.v, 1.5); } return; }
    if (g < .52) S.set(o.id, min(.52, g + dt * .26)); this.door.slow = .5; if (g > .40) this.stare += dt; if (this.stare > this.stay || !in_) { this.up = false; this.shut_ = true; this.times--; this.door.slow = 0; Night.thud(o.x, o.v); }
  },
  draw(r) {
    if (!this.at || Haunt.view !== 'eyes') return; const w = Haunt.w, p = this.at; if (this.act === 'dash') { if (Haunt.calm) return; const h = atan2(this.to.x - this.from.x, this.to.v - this.from.v), t = Haunt.t; r.rise = p.y; Her.child(r, {x: p.x, v: p.v, h, gap: .16}, {run: t * 6.5, go: 1, fwd: .42, nod: -.15, twist: .22 * sin(t * 40.8)}, [0, .10, -.34], 2); return; } // running, bent forwards
    if (this.act === 'hide' && this.to.behind) { if (this.peep) { const t = Haunt.t, k = sm(this.stare / 1.2); r.rise = p.y; Her.child(r, {x: p.x, v: p.v, h: atan2(w.x - p.x, w.v - p.v)}, {twist: -.42, turn: .42, tilt: .10 + .42 * k, nod: .10 - .22 * k, side: .05 + .03 * sin(t * .8), crouch: .02, air: .02 * sin(t * 2.1)}, [.02 * sin(t * .9), 0, 0]); } return; } // the head tips over slowly while it looks
    if (this.act !== 'hide' || !this.peep || this.off === null) return; const s = this.to.s, a = this.a ?? 0, q = this.peep, k = sm(q), off = this.side ?? this.off, t = Haunt.t, gone = this.up ? 0 : 1 - q, back = this.to.back ?? 9;
    // First the fingers round the edge, then the head, tipping over; the chest stays turned to the wall
    r.rise = p.y; Her.child(r, {x: p.x, v: p.v, h: a + PI, flip: -s}, {side: k * (off + .045), twist: -.55 + .15 * k, turn: .45 - .10 * k, tilt: -.10 - 1.0 * k * (off + .045) + .30 * sm(q * 1.4 - .4) + .14 * sm(this.stare / 1.6) + .02 * sin(t * 1.3), nod: -.16, fwd: .06, air: .02 * sin(t * 2.1), hold: back < .46 ? [off - .012 - .10 * gone, .80 + .015 * sin(t * .7), min(.30, back + .01)] : null}, [(this.up ? -.05 : -.16) * (1 - k), 0, .02 * sin(t * .9)]);
  },
};
/** Whoever stands there. Quite still, and only until one looks away. */
const Still = {
  s: null, next: 12, KIND: 4,
  clear() { this.s = null; this.next = 10 + 8 * random(); },
  tick(dt, w, free) {
    const s = this.s; if (!s) {
      if (free && (this.next -= dt) <= 0) {
        const longHall = Lurk.far(w.x, w.v, w.h, 26, w.y) >= 12.0;
        const ok = longHall ? this.afar(w) : (!Haunt.calm && random() < .25 ? this.cross(w) : this.come(w));
        this.next = ok ? (longHall ? 28 + 18 * random() : 40 + 25 * random()) : 3.0;
      }
      return;
    }
    s.age += dt;
    if (s.to) { if (s.age > s.T) this.s = null; return; } const d = hypot(s.x - w.x, s.v - w.v), on = Lurk.framed(w, s.x, s.v, -.04) && d < (s.d0 ? 30 : 22) && abs(s.y - w.y) < 1 && Lurk.seen(w, s.x, s.v);
    // Vanish early — well before the player gets close — so it feels like a glimpse down the corridor
    if (s.d0) { if (d < max(9.5, s.d0 * .78) || !free) s.go = true; s.k = cl(s.k + (s.go ? -dt / .75 : on ? dt / 1.6 : 0)); s.h = atan2(w.x - s.x, w.v - s.v); if (s.go && !s.k) { this.s = null; Haunt.hold = 8; return; } }
    if (on) { if (!s.seen) Haunt.hold = 12; s.seen += dt; s.off = 0; if (d < 8.5) { this.s = null; } } else { s.off += dt; if (s.seen > .3 && s.off > .25 || !s.seen && (s.age > 40 || !free) || d > 32) this.s = null; }
  },
  /** Far down a long corridor (including the Library aisle), inside a dark room, or across open ground: tall, thin, barely there. */
  afar(w) {
    let best = null, most = 0;
    for (let i = 0; i < 64; i++) {
      const b = rnd(-.45, .45), h = w.h + b, l = Lurk.far(w.x, w.v, h, 26, w.y);
      if (l < 12.2) continue;
      const d = min(l - .6, rnd(11.8, 22)), x = w.x + sin(h) * d, v = w.v + cos(h) * d;
      if (indoors(x, v) !== indoors(w.x, w.v) || !Lurk.stand(x, v, w.y) || !roomFor(x, v, .28)) continue;
      const q = 1 - abs(b) * 1.1 + d * .04 + random() * .3 + (l - d < 1.6 ? .35 : 0);
      if (q > most) { most = q; best = {x, v, d}; }
    }
    if (!best) return false; this.s = {x: best.x, v: best.v, y: Haunt.floorY(best.x, best.v, w), h: 0, seen: 0, off: 0, age: 0, d0: best.d, k: 0}; return true;
  },
  /** Far in a corner or inside another room, never close in front of the player's face. */
  come(w) {
    const in_ = indoors(w.x, w.v); let best = null, most = .5; for (let i = 0; i < 80; i++) { const b = rnd(-2.2, 2.2), h = w.h + b, d = rnd(9.5, in_ ? 16 : 22), x = w.x + sin(h) * d, v = w.v + cos(h) * d; if (in_ && !indoors(x, v) || !Lurk.stand(x, v, w.y) || !roomFor(x, v, .24) || Lurk.framed(w, x, v, .12) && Lurk.seen(w, x, v)) continue;
      let walls = 0; for (let k = 0; k < 8; k++) if (Lurk.far(x, v, k * PI / 4, .8, w.y) < .75) walls++; if (walls < (in_ ? 3 : 1) || walls > 6) continue; const q = walls * .28 - abs(b) * .22 + d * .03 + random() * .6; if (q > most) { most = q; best = {x, v}; } }
    if (!best) return false; const {x, v} = best; let far = 0, h = 0; for (let k = 0; k < 16; k++) { const l = Lurk.far(x, v, k * PI / 8, 9, w.y); if (l > far) { far = l; h = k * PI / 8; } } this.s = {x, v, y: Haunt.floorY(x, v, w), h: random() < .3 ? h + PI : h, seen: 0, off: 0, age: 0}; return true; // it looks out into the room, or into its corner
  },
  /** Only a movement: across a far doorway, from behind one thing to behind the next. */
  cross(w) {
    const all = Lurk.hides(w, w.h, .6, 7, 18); for (let n = 0; n < 12 && all.length > 1; n++) { const a = all[floor(random() * all.length)], b = all[floor(random() * all.length)], l = hypot(a.x - b.x, a.v - b.v); if (a === b || l < .9 || l > 5 || abs(a.y - b.y) > .2 || a.door || b.door) continue; let free = true; for (let k = .1; k < 1; k += .1) if (Lurk.opaque(mix(a.x, b.x, k), mix(a.v, b.v, k), w.y)) free = false; if (!free) continue; this.s = {from: a, to: b, T: .28 + l * .05, age: 0, h: atan2(b.x - a.x, b.v - a.v)}; Haunt.hold = 8; return true; } return false;
  },
  /** The phone's camera shows nobody there. Subtle shadow opacity so you only catch it if you notice. */
  draw(r, lens) { const s = this.s; if (!s || lens || Haunt.view !== 'eyes') return; if (s.to) { Lurk.smear(r, this.KIND, s.from, s.to, s.age / s.T, s.h, .72); return; } r.rise = s.y; Her.ghost(r, {kind: this.KIND, x: s.x, v: s.v, h: s.h, size: 1, tall: s.d0 ? 1.32 : 1.18}, s.d0 ? sm(s.k) * .78 : .75); },
};
