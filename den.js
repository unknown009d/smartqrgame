'use strict';
// Where she takes whoever she catches: the store room beside the ladies' toilet. Dragged there, "Wasted", ten seconds in the
// dark, and then the door has to be broken open from inside. A map without such a room starts again at the beginning.
const Den = {
  s: null, ride: null, locked: null, WAIT: 10, el: id => document.getElementById(id), dark_: 0,
  /** The shut store closest to a ladies' toilet, best on the same storey, and where in it one can lie. */
  find(w) {
    if (!Own.on) return null; const L = Own.L, P = Own.place; this.rooms ??= P.doors.filter(d => d.o.o?.locked && L.objects.some(o => o.f === d.f && o.t && /store/i.test(o.t) && hypot(o.x - d.o.x, o.v - d.o.v) < 1)).map(d => {
      const ladies = L.objects.filter(o => o.f === d.f && /ladies|girls|women/i.test(o.t || '')).map(o => hypot(o.x - d.o.x, o.v - d.o.v)); if (!ladies.length || min(...ladies) > 5) return null; const a = d.o.r * RAD, n = [sin(a), cos(a)], y = d.y, u = {f: d.f, y};
      const near = L.points.filter(p => p.f === d.f).sort((p, q) => hypot(p.x - d.o.x, p.v - d.o.v) - hypot(q.x - d.o.x, q.v - d.o.v)).slice(0, 8), can = (x, v, r = .3) => !P.hit(x, v, r, P.ground(x, v, y + .1)); for (const s of [1, -1]) { const out = [d.o.x - n[0] * s * .8, d.o.v - n[1] * s * .8], from = near.map(p => ({p, way: Own.walk(p.x, p.v, ...out, u)})).filter(q => q.way?.length).map(q => ({...q, m: [[q.p.x, q.p.v], ...q.way].reduce((t, z, i, k) => i ? t + hypot(z[0] - k[i - 1][0], z[1] - k[i - 1][1]) : 0, 0)}));
        const spots = []; for (let i = .7; i < 2.2; i += .15) for (let j = -1.4; j <= 1.4; j += .2) { const x = d.o.x + n[0] * s * i + n[1] * j, v = d.o.v + n[1] * s * i - n[0] * j; if (can(x, v, .32) && room(x, v, atan2(d.o.x - x, d.o.v - v), 3) > hypot(d.o.x - x, d.o.v - v) - .35) spots.push([abs(i - 1.35) + abs(j) * .8, x, v]); } if (!from.length || !spots.length || Own.walk(near[0].x, near[0].v, spots[0][1], spots[0][2], u)?.length && hypot(...Own.walk(near[0].x, near[0].v, spots[0][1], spots[0][2], u).at(-1).map((q, i) => q - spots[0][i + 1])) < .3) continue;
        spots.sort((p, q) => p[0] - q[0]); from.sort((p, q) => abs(p.m - 8) - abs(q.m - 8)); return {d, out, in: spots[0].slice(1), from: [[from[0].p.x, from[0].p.v], ...from[0].way], f: d.f, y, near: min(...ladies)}; } return null; }).filter(Boolean);
    return this.rooms.slice().sort((a, b) => hypot(a.d.o.x - w.x, a.d.o.v - w.v) + 30 * abs(a.f - w.f) + 20 * a.near - hypot(b.d.o.x - w.x, b.d.o.v - w.v) - 30 * abs(b.f - w.f) - 20 * b.near)[0] || null;
  },
  /** Its door: 'open', 'shut' and locked again. */
  door(d, open) { d.shut = !open; d.open = open; if (d.bar) d.bar.off = open; d.slow = 0; },
  dark(k) { this.dark_ = k; const e = this.el('black'); e.style.opacity = k.toFixed(3); },
  put(w, x, v, y, f) { Object.assign(w, {x, v, y, f, path: null, turnTo: undefined, go: 0, fall: 0}); },
  /** She has them. */
  take(w) { let den = null; try { den = this.find(w); } catch (e) { console.warn(e); } this.s = {t: 0, act: 'grab', den}; Haunt.frozen = 1; App.stop(); Voice.stop(); Haunt.fear = 1; Haunt.trail = []; Shades.clear(); Night.scream(); document.body.classList.add('dragged'); },
  /** A way as many points close together, for being pulled along it. */
  line(p) { const out = [p[0]]; for (let i = 1; i < p.length; i++) { const [a, b] = p[i - 1], [c, d] = p[i], n = Math.ceil(hypot(c - a, d - b) / .1) || 1; for (let k = 1; k <= n; k++) out.push([mix(a, c, k / n), mix(b, d, k / n)]); } for (let turn = 0; turn < 6; turn++) for (let i = 1; i < out.length - 1; i++) out[i] = [0, 1].map(k => (out[i - 1][k] + out[i][k] * 2 + out[i + 1][k]) / 4); return out; },
  on(p, s) { const i = cl(s / .1, 0, p.length - 1.001), k = floor(i), q = p[k], z = p[min(p.length - 1, k + 1)]; return [mix(q[0], z[0], i - k), mix(q[1], z[1], i - k)]; },
  /** Pulled along by the feet, looking up at her: she walks backwards and doesn't look away. */
  haul(dt, w, p, speed) {
    const s = this.s, g = Haunt.her, beat = .84 + .16 * sin(s.t * 3.4); s.m += speed * beat * dt; const [x, v] = this.on(p, s.m), end = p.length * .1 - .1, [a, b] = s.m + 1.45 < end ? this.on(p, s.m + 1.45) : (() => { const e = p.at(-1), q = this.on(p, end - .5), l = hypot(e[0] - q[0], e[1] - q[1]) || 1, o = min(s.free ?? .9, s.m + 1.45 - end); return [e[0] + (e[0] - q[0]) / l * o, e[1] + (e[1] - q[1]) / l * o]; })(); w.x = x; w.v = v;
    const to = atan2(a - x, b - v); s.h = s.h === undefined ? to : ang(s.h + cl(ang(to - s.h) * 3, -2, 2) * dt); w.h = s.h; const d = max(1.1, hypot(a - x, b - v)); Object.assign(g, {x: w.x + sin(s.h) * d, v: w.v + cos(s.h) * d, h: s.h}); g.y += (Haunt.floorY(g.x, g.v, {y: g.y}) - g.y) * min(1, dt * 6); const k = s.t * 1.7;
    g.how = {b: 0, heavy: true, hair: 'back', reach: .72, bow: .62 + .05 * sin(k * 2), sway: .5 * sin(k), tip: .20 * sin(k * .5 + 1)}; Haunt.show(dt, s.fresh); s.fresh = false; this.ride = {y: .50 + .035 * sin(k * 2), pitch: -.47 + .03 * sin(k), roll: 3.2 * sin(k * .8)}; if ((s.beat -= dt) <= 0) { s.beat = 1.85; Night.drag(w.x, w.v); }
  },
  act(a) { Object.assign(this.s, {act: a, t: 0, m: 0, h: undefined, beat: .1, fresh: true}); },
  /** The whole of it, bit by bit. [back]: to where the walk begins. */
  play(dt, w, back, hint) {
    const s = this.s, H = Haunt, den = s.den; s.t += dt; H.torch += (1 - H.torch) * min(1, dt * 8); H.dim = H.out = 0; Night.drone(1.2);
    if (s.act === 'grab') { H.lunge(dt, w); this.dark(sm((s.t - 1.35) / .35)); if (s.t < 1.75) return; const p = H.calm || !den ? null : this.near(w, den); if (p) { s.p = p; this.act('here'); } else if (den && !H.calm) this.there(w); else this.wasted(w); return; }
    if (s.act === 'here') { this.haul(dt, w, s.p, 1.25); const T = min(4.2, (s.p.length * .1 - .6) / 1.05); this.dark(max(1 - sm(s.t / .8), sm((s.t - T + .7) / .7))); if (s.t >= T) this.there(w); return; }
    if (s.act === 'there') { const end = s.p.length * .1 - .1; this.haul(dt, w, s.p, s.m > end - .5 ? .8 : 1.45); this.dark(max(1 - sm(s.t / 1.0), sm((s.m - end + 1) / .8))); if (s.m >= end || s.t > 14) { this.door(den.d, false); Night.slam(den.d.o.x, den.d.o.v); this.over_(w, den); this.wasted(w); } return; }
    if (s.act === 'wasted') {
      const g = H.her; if (g) { g.age += dt; Object.assign(g.how, {bow: mix(g.how.bow, this.ride ? .92 : .06, min(1, dt * 1.6)), tip: .34 * sm(s.t / 4), reach: mix(g.how.reach ?? .5, this.ride ? .55 : .3, min(1, dt * .7)), sway: 0}); H.show(dt); if (this.ride) { this.ride.y += (.34 - this.ride.y) * min(1, dt * 2);  this.ride.roll += (9 - this.ride.roll) * min(1, dt * .8); } } this.dark(max(this.ride ? 1 - sm((s.t - .35) / .5) : 0, sm((s.t - 4.6) / 2))); if (s.t > 6.8) H.her = null; if ((s.beat -= dt) <= 0) { s.beat = 1.3 + s.t * .08; Night.heart(max(.25, .9 - s.t * .07)); }
      const left = Math.ceil(this.WAIT - s.t); if (left !== s.left) { s.left = left; this.el('wait').textContent = left === this.WAIT ? 'Wait for 10 seconds' : `Wait for ${max(1, left)} second${left > 1 ? 's' : ''}`; } if (s.t < this.WAIT) return;
      document.body.classList.remove('wasted'); H.her = null; if (!den) { this.end(); H.reset(); H.told = H.rang = true; H.grace = 14; hint(''); back(); return; }
      this.put(w, ...den.in, den.y, den.f); w.h = atan2(den.d.o.x - w.x, den.d.o.v - w.v); this.ride = {y: .4, pitch: -.5, roll: 7}; this.act('wake'); return;
    }
    if (s.act === 'wake') { const k = sm((s.t - .6) / 2.2); this.dark(1 - sm(s.t / 1.6)); this.ride = {y: mix(.4, 1.62, k), pitch: mix(-.5, .13, k), roll: 7 * (1 - k)}; if (s.t < 3) return; const d = den.d; this.end(); H.reset(); H.told = H.rang = true; H.trail = []; this.locked = {d, p: 0, beat: 4, said: 0}; this.panel(); Voice.say("I don't know this room. It isn't on my map. The door is locked."); }
  },
  /** The first metres from where they were caught, towards the den if it's on this storey. */
  near(w, den) { const go = q => { try { return findWalk(w.x, w.v, ...q); } catch { return null; } }, to = w.f === den.f ? go(den.out) : null, p = to?.length ? to : Object.values(NODES).filter(n => (n.f ?? 0) === w.f && hypot(n.x - w.x, n.v - w.v) > 5 && hypot(n.x - w.x, n.v - w.v) < 25).sort((a, b) => hypot(a.x - w.x, a.v - w.v) - hypot(b.x - w.x, b.v - w.v)).slice(0, 4).map(n => go([n.x, n.v])).find(q => q?.length); if (!p) return null; const l = this.line([[w.x, w.v], ...p]); return l.length > 28 ? l.slice(0, 70) : null; },
  /** Then along the corridor to the store, and in. */
  there(w) { const {den} = this.s; this.door(den.d, true); Night.creak(den.d.o.x, den.d.o.v); const p = this.line([...den.from, [den.d.o.x, den.d.o.v], den.in]); this.s.p = p.slice(-76); const [x, v] = this.s.p[0]; this.put(w, x, v, Own.place.ground(x, v, den.y + .1), den.f); Object.assign(Haunt.her, {x, v, y: w.y}); this.act('there'); const l = hypot(den.in[0] - den.d.o.x, den.in[1] - den.d.o.v) || 1; this.s.free = max(.2, room(...den.in, atan2(den.in[0] - den.d.o.x, den.in[1] - den.d.o.v), 1.4) - .35); },
  /** Inside: they lie there, and she stands over them, in front of the door. */
  over_(w, den) { const h = atan2(den.d.o.x - den.in[0], den.d.o.v - den.in[1]); this.put(w, ...den.in, Own.place.ground(...den.in, den.y + .1), den.f); w.h = h; Object.assign(Haunt.her, {x: w.x + sin(h) * .92, v: w.v + cos(h) * .92, y: w.y, h}); Haunt.her.how = {b: 0, heavy: true, hair: 'back', bow: .5, reach: .1}; Haunt.show(0, true); this.ride = {y: .42, pitch: -.62, roll: 2}; },
  wasted(w) { this.act('wasted'); this.s.fresh = false; this.s.left = 0; if (Haunt.her) Haunt.her.age = 0; document.body.classList.remove('dragged'); document.body.classList.add('wasted'); Night.wasted(); },
  end() { this.s = this.ride = null; Haunt.frozen = 0; this.dark(0); document.body.classList.remove('dragged', 'wasted'); },
  // ---- Locked in ----
  panel() { const q = this.locked, e = this.el('locked'); e.hidden = !q; if (q) { this.el('crack').style.width = `${(q.p * 100).toFixed(0)}%`; const near = this.reach(), t = near ? 'Press Space again and again to break the door.' : 'Go to the door.'; if (this.el('how').textContent !== t) this.el('how').textContent = t; } },
  reach() { const {d} = this.locked, w = Haunt.w; return hypot(d.o.x - w.x, d.o.v - w.v) < 2.3; },
  tick(dt) { const q = this.locked; if (hypot(q.d.o.x - Haunt.w.x, q.d.o.v - Haunt.w.v) > 9 || abs(q.d.y - Haunt.w.y) > 1.5) { this.free(); return; } q.p = max(0, q.p - dt * .05); q.jolt = max(0, (q.jolt || 0) - dt * 5); if ((q.beat -= dt) <= 0) { q.beat = 7 + 8 * random(); const {x, v} = q.d.o; [() => Night.breath(x, v), () => Night.scrape(x, v), () => Night.hum(x, v)][q.said++ % 3](); } this.panel(); },
  /** One blow against the door. */
  hit() { const q = this.locked; if (!q || Haunt.frozen || !this.reach()) return; q.p += .09; q.jolt = 1; q.beat = max(q.beat, 3); const {o} = q.d; Own.place.swing.set(o.id, .05 + .06 * q.p); Night.bash(o.x, o.v, q.p); if (q.p < 1) { this.panel(); return; } this.door(q.d, true); Night.crash(o.x, o.v); this.locked = null; this.panel(); Haunt.grace = 16; Haunt.safe = 0; Haunt.next = 25; Haunt.small = 6; this.say('You’re out. Leave the campus.'); Voice.say('Door open. Go. Quickly.'); },
  say() {},
  /** The night is over, or somebody chose another time or place: nobody stays locked in. */
  free() { const d = this.locked?.d || this.s?.den?.d; if (this.s) this.end(); this.locked = null; this.panel(); if (d) this.door(d, true); this.tidy(Haunt.w); },
  /** The stores are locked again once nobody's near. */
  tidy(w) { if (!this.s && !this.locked) for (const {d, in: q} of this.rooms || []) if (d.open && hypot(q[0] - w.x, q[1] - w.v) > 4) this.door(d, false); },
};
