'use strict';
// Where she takes whoever she catches: the store room beside the ladies' toilet. Dragged there, "Wasted", ten seconds in the
// dark, and then the door has to be broken open from inside: no window about it, a word beside the handle, and what happens
// to the wood. A map without such a room starts again at the beginning.
const Den = {
  s: null, ride: null, locked: null, WAIT: 10, el: id => document.getElementById(id), dark_: 0,
  /** The shut store closest to a ladies' toilet, best on the same storey, and where in it one can lie. */
  find(w) {
    if (!Own.on) return null; if (!this.rooms) { this.job ??= this.search(); let q; do q = this.job.next(); while (!q.done); this.rooms = q.value; }
    if (this.mine) return this.mine; /* always the same one, once its door is broken */ return this.rooms.slice().sort((a, b) => hypot(a.d.o.x - w.x, a.d.o.v - w.v) + 30 * abs(a.f - w.f) + 20 * a.near - hypot(b.d.o.x - w.x, b.d.o.v - w.v) - 30 * abs(b.f - w.f) - 20 * b.near)[0] || null;
  },
  /** All of that takes half a second: a little of it at a time, long before she comes, so that nothing stops when she does. */
  ready() { if (this.rooms || !Own.on) return; this.job ??= this.search(); const t = performance.now(); do { const q = this.job.next(); if (q.done) { this.rooms = q.value; return; } } while (performance.now() - t < 3); },
  *search() {
    const L = Own.L, P = Own.place, all = []; for (const d of P.doors.filter(d => d.o.o?.locked && L.objects.some(o => o.f === d.f && o.t && /store/i.test(o.t) && hypot(o.x - d.o.x, o.v - d.o.v) < 1))) {
      const ladies = L.objects.filter(o => o.f === d.f && /ladies|girls|women/i.test(o.t || '')).map(o => hypot(o.x - d.o.x, o.v - d.o.v)); if (!ladies.length || min(...ladies) > 5) continue; const a = d.o.r * RAD, n = [sin(a), cos(a)], y = d.y, u = {f: d.f, y};
      const near = L.points.filter(p => p.f === d.f).sort((p, q) => hypot(p.x - d.o.x, p.v - d.o.v) - hypot(q.x - d.o.x, q.v - d.o.v)).slice(0, 14), can = (x, v, r = .3) => !P.hit(x, v, r, P.ground(x, v, y + .1)); for (const s of [1, -1]) { const out = [d.o.x - n[0] * s * .8, d.o.v - n[1] * s * .8], from = []; for (const p of near) { const way = yield* Own.route(p.x, p.v, ...out, u); if (way?.length) from.push({p, way, m: [[p.x, p.v], ...way].reduce((t, z, i, k) => i ? t + hypot(z[0] - k[i - 1][0], z[1] - k[i - 1][1]) : 0, 0)}); yield; }
        const spots = []; for (let i = .7; i < 2.2; i += .15) for (let j = -1.4; j <= 1.4; j += .2) { if (j < -1.3) yield; const x = d.o.x + n[0] * s * i + n[1] * j, v = d.o.v + n[1] * s * i - n[0] * j; if (can(x, v, .32) && room(x, v, atan2(d.o.x - x, d.o.v - v), 3) > hypot(d.o.x - x, d.o.v - v) - .35) spots.push([abs(i - 1.35) + abs(j) * .8, x, v]); } if (!from.length || !spots.length) continue; const in_ = yield* Own.route(near[0].x, near[0].v, spots[0][1], spots[0][2], u); if (in_?.length && hypot(...in_.at(-1).map((q, i) => q - spots[0][i + 1])) < .3) continue;
        spots.sort((p, q) => p[0] - q[0]); from.sort((p, q) => abs(p.m - 24) - abs(q.m - 24)); all.push({d, out, in: spots[0].slice(1), from: [[from[0].p.x, from[0].p.v], ...from[0].way], f: d.f, y, near: min(...ladies)}); break; } } return all;
  },
  /** Its door: 'open', 'shut' and locked again. */
  door(d, open) { d.shut = !open; d.open = open; if (d.bar) d.bar.off = open; d.slow = 0; },
  dark(k) { this.dark_ = k; const e = this.el('black'); e.style.opacity = k.toFixed(3); },
  put(w, x, v, y, f) { Object.assign(w, {x, v, y, f, path: null, turnTo: undefined, go: 0, fall: 0}); },
  /** She has them. */
  take(w) { const gift = (Stray.on || Trap.on && (Glass.dead || Glass.hurt >= Glass.LAST)) && !!Offering.place(); let den = null; try { den = this.find(w); } catch (e) { console.warn(e); } this.s = {t: 0, act: 'grab', den, gift}; Trap.caught(den); Haunt.frozen = 1; App.stop(); Voice.stop(); Haunt.fear = 1; Haunt.trail = []; Shades.clear(); Kid.clear(); Still.clear(); Night.scream(); Waves.scream(); Glass.drop(); document.body.classList.add('dragged'); },
  /** A way as many points close together, for being pulled along it. */
  line(p) { const out = [p[0]]; for (let i = 1; i < p.length; i++) { const [a, b] = p[i - 1], [c, d] = p[i], n = Math.ceil(hypot(c - a, d - b) / .1) || 1; for (let k = 1; k <= n; k++) out.push([mix(a, c, k / n), mix(b, d, k / n)]); } for (let turn = 0; turn < 6; turn++) for (let i = 1; i < out.length - 1; i++) out[i] = [0, 1].map(k => (out[i - 1][k] + out[i][k] * 2 + out[i + 1][k]) / 4); return out; },
  on(p, s) { const i = cl(s / .1, 0, p.length - 1.001), k = floor(i), q = p[k], z = p[min(p.length - 1, k + 1)]; return [mix(q[0], z[0], i - k), mix(q[1], z[1], i - k)]; },
  pulled() { return ['here', 'there', 'stray'].includes(this.s?.act); },
  /** Their eyelids: 0 shut … 1 open. */
  lids(k) { const e = this.el('lids'); this.lid = k; e.hidden = k > .995; if (k <= .995) { const q = max(0, k); e.style.setProperty('--open', (q * q * 1.5 + .28 * q).toFixed(3)); e.style.opacity = 1; e.style.background = q < .03 ? '#000' : ''; } },
  // How each glimpse looks: where the head lies (roll, pitch, turned aside) and what she does meanwhile
  LOOKS: [{roll: 6, pitch: -.36, turn: 0, bow: .95, tip: .05, hair: 'over'}, {roll: 47, pitch: -.13, turn: .46, bow: .5, tip: .2, hair: 'back'}, {roll: -38, pitch: -.20, turn: -.30, bow: .12, tip: .55, hair: 'back'}, {roll: 12, pitch: -.44, turn: .04, bow: -.05, tip: .30, hair: 'back'}],
  DOOR: {roll: 9, pitch: -.27, turn: .05, bow: .85, tip: .15, hair: 'back'}, // the last thing they see: the door coming
  /** On their back, pulled along by the feet, the head on the floor. They see it only in glimpses, blurred, between two long
   *  blinks; and while the eyes are shut she gets a whole corridor further. [see]: whether the eyes want to be open. */
  haul(dt, w, p, see) {
    const s = this.s, g = Haunt.her, end = p.length * .1 - .1, left = end - s.m, open = s.lid ?? 0; if (see && !s.see) { s.look = (s.look ?? -1) + 1; s.sees = 0; } s.see = see; s.sees = (s.sees || 0) + dt; const L = s.last ? this.DOOR : this.LOOKS[min(3, max(0, s.look ?? 0))];
    s.lid = cl(open + (see ? (.80 + .16 * sin(s.sees * 5.3) - open) * min(1, dt * 4.2) : -dt * 5.5)); this.lids(s.lid); // heavy, never wide open
    s.walk = (s.walk || 0) + dt * 1.55; const pull = max(0, sin(s.walk * 2 * PI)) ** .7, speed = s.lid < .06 && !see ? min(24, max(3, left * 5)) : min(s.done ? 1.1 : 9, (1.3 + 6.6 * pull) * min(1, .45 + left * .5)); s.m = min(end, s.m + speed * dt); s.gone = (s.gone || 0) + speed * dt;
    const [x, v] = this.on(p, s.m), [a, b] = s.m + 1.45 < end ? this.on(p, s.m + 1.45) : (() => { const e = p.at(-1), q = this.on(p, end - .5), l = hypot(e[0] - q[0], e[1] - q[1]) || 1, o = min(s.free ?? .9, s.m + 1.45 - end); return [e[0] + (e[0] - q[0]) / l * o, e[1] + (e[1] - q[1]) / l * o]; })(); w.x = x; w.v = v;
    const to = atan2(a - x, b - v); s.h = s.h === undefined ? to : ang(s.h + cl(ang(to - s.h) * (s.lid < .06 ? 14 : 4), -9, 9) * dt); w.h = s.h; const d = max(1.2, hypot(a - x, b - v)); Object.assign(g, {x: w.x + sin(s.h) * d, v: w.v + cos(s.h) * d, h: s.h}); g.y += (Haunt.floorY(g.x, g.v, {y: g.y}) - g.y) * min(1, dt * 12);
    const near = 1 - Math.exp(-dt * 3); s.bow = mix(s.bow ?? .9, L.bow, near); s.tip = mix(s.tip ?? 0, L.tip, near); g.how = {b: 0, heavy: true, hair: L.hair, reach: .70 + .08 * pull, bow: s.bow + .10 * pull, sway: .55 * sin(s.walk * PI), tip: s.tip + .06 * sin(s.walk * 5), gait: s.walk * .5, go: 1, back: 1}; Haunt.show(dt, s.fresh); s.fresh = false;
    // The head: it slides, catches, and knocks against the floor
    if ((s.beat -= dt) <= 0) { s.beat = rnd(.34, .78); s.knock = rnd(.45, 1); s.way = random() < .5 ? -1 : 1; Night.knock(s.knock); if (random() < .5) Night.drag(w.x, w.v); } s.knock = (s.knock || 0) * Math.exp(-dt * 7); const k = s.knock, rub = .5 + .5 * pull, q = this.ride, r = 1 - Math.exp(-dt * 5), R = q?.lies ? q : {y: .19, pitch: L.pitch, roll: L.roll * .4, turn: 0, lies: true};
    s.roll = mix(s.roll ?? R.roll, L.roll, r); s.pitch = mix(s.pitch ?? R.pitch, L.pitch, r); s.turn = mix(s.turn ?? 0, L.turn, r);
    this.ride = {lies: true, y: .155 + .075 * k * abs(sin(s.t * 21)) + .006 * rub * sin(s.t * 47), pitch: s.pitch - .10 * pull + .09 * k * sin(s.t * 26), roll: s.roll + s.way * 13 * k + 1.1 * rub * sin(s.t * 39) + 5 * sin(s.walk * 2 * PI), turn: s.turn + .07 * sin(s.walk * PI) + s.way * .10 * k};
    Haunt.torch = 0; this.el('stage').style.filter = `blur(${(1.2 + 7 * (1 - s.lid) ** 1.5 + 5 * k * k).toFixed(1)}px) saturate(.45) brightness(${(.80 + .2 * s.lid).toFixed(2)})`;
  },
  act(a) { this.s ??= {}; Object.assign(this.s, {act: a, t: 0, m: 0, h: undefined, beat: .1, fresh: true, see: false, done: false}); },
  /** The whole of it, bit by bit. [back]: to where the walk begins. */
  play(dt, w, back, hint) {
    const s = this.s; if (!s) return; const H = Haunt, den = s.den; if (s.act === 'leave') { Trap.leave(dt, w, back); return; } if (s.act === 'dawn') { s.t += dt; Dawn.play(dt, w, back); return; } s.t += dt; H.torch += (1 - H.torch) * min(1, dt * 8); H.dim = H.out = 0; Night.drone(0, s.act === 'wasted' && s.t > 5 ? .16 : s.act === 'wake' ? .22 : 0); if (s.cues?.[0]?.[0] < s.t) s.cues.shift()[1](); // after the scream, nothing: only what is dragged
    if (s.act === 'grab') { H.lunge(dt, w); if (s.seat && this.ride && !H.her?.under) this.ride.pitch += (.02 - this.ride.pitch) * min(1, dt * 3); this.dark(sm((s.t - 1.12) / .13)); if (s.t < 1.27) return; if (s.seat) { [w.x, w.v] = s.seat; s.seat = null; this.ride = null; Splinter.clear(); document.body.classList.remove('pried'); } if (Stray.on && s.gift && !H.calm) { Stray.pull(w); return; } const p = H.calm ? null : this.near(w, den || {}); if (p) { s.p = p; this.act('here'); } else if (s.gift) Dawn.begin(w); else if (den && !H.calm) this.there(w); else this.wasted(w); return; }
    if (s.act === 'stray') { Stray.play(dt, w); return; }
    if (s.act === 'here') { const left = s.p.length * .1 - .1 - s.m; this.dark(0); if (left < 1.4 || s.t > 3.1) s.done = true; this.haul(dt, w, s.p, !s.done && (s.t > .12 && s.t < 1.45 || s.t > 2.05 && s.t < 3.1)); if (s.done && s.lid <= .01) { if (s.gift) Dawn.begin(w); else if (den) this.there(w); else { this.el('stage').style.filter = ''; this.lids(1); this.dark(1); this.wasted(w); } } return; }
    if (s.act === 'there') { const left = s.gate - s.m; if (left < 4.6) s.last = true; if (left < .95) s.done = true; /* she is in the doorway: the eyes fall shut before the room */ this.haul(dt, w, s.p, !s.done && (s.last || s.t > .3 && s.t < 1.5)); if (s.done && s.lid <= .01 || s.t > 14) { this.el('stage').style.filter = ''; this.lids(1); this.dark(1); this.door(den.d, false); Night.slam(den.d.o.x, den.d.o.v); this.over_(w, den); this.wasted(w); } return; }
    if (s.act === 'wasted') {
      Rite.tick(dt, s.t); document.body.classList.toggle('rite', s.t > Rite.WORD); this.dark(max(1 - sm((s.t - .35) / .5), sm((s.t - Rite.end_) / .12))); if (s.t > Rite.end_ + .3) H.her = null; if ((s.beat -= dt) <= 0) { s.beat = 1.3 + s.t * .08; Night.heart(max(.25, .9 - s.t * .07)); }
      const left = Math.ceil(this.WAIT - s.t); if (left !== s.left) { s.left = left; this.el('wait').textContent = left === this.WAIT ? 'Wait for 10 seconds' : `Wait for ${max(1, left)} second${left > 1 ? 's' : ''}`; } if (s.t < this.WAIT) return;
      document.body.classList.remove('wasted'); Rite.end(); H.her = null; if (typeof Desk !== 'undefined' && Desk.app) Desk.leave(); if (typeof App !== 'undefined' && !Glass.dead && App.phase === 'home') { App.phase = 'idle'; App.opened = App.t; Aura.assemble?.(); } if (!den) { hint(''); if (Trap.on) Trap.lobby(w); else back(); } else { this.put(w, ...den.in, den.y, den.f); w.h = atan2(den.d.o.x - w.x, den.d.o.v - w.v); } this.ride = {y: .4, pitch: den ? .20 : -.4, roll: 9}; this.act('wake'); document.body.classList.add('waking'); if (den) { const {x, v} = den.d.o, h = atan2(x - w.x, v - w.v); s.cues = [[2.3, () => { this.pass_ = 0; this.passing = den.d; Night.step(x + sin(h) * .5, v + cos(h) * .5, 0); Night.step(x + sin(h) * .5, v + cos(h) * .5, .6); }], [4.2, () => Night.heart(.8)]]; } return;
    }
    if (s.act === 'wake') { // the eyes open, close, and open again; everything is blurred, and somebody stands outside the door
      const T = 6.4, k = sm((s.t - 3.4) / 2.6), open = max(.55 * sm((s.t - .5) / .5) * (1 - sm((s.t - 1.3) / .35)), .8 * sm((s.t - 2.1) / .5) * (1 - .8 * sm((s.t - 2.9) / .2) * (1 - sm((s.t - 3.1) / .3))), sm((s.t - 3.2) / .8)); this.dark(1 - open); this.el('stage').style.filter = H.calm ? '' : `blur(${(15 * (1 - sm((s.t - .8) / 5.2))).toFixed(1)}px)`; this.ride = {y: mix(.4, 1.62, k), pitch: mix(den ? .20 : -.4, .13, k), roll: 9 * (1 - k)}; if ((s.beat -= dt) <= 0) { s.beat = .95 + s.t * .09; Night.heart(max(.2, 1 - s.t * .12)); }
      if (s.t > 4.6) document.body.classList.remove('waking'); if (s.t < T) return; if (typeof Desk !== 'undefined' && Desk.app) Desk.leave(); if (typeof App !== 'undefined' && !Glass.dead && App.phase === 'home') { App.phase = 'idle'; App.opened = App.t; Aura.assemble?.(); } const low = Trap.on && !Trap.plugged && !Glass.dead; if (low) Glass.spent(); if (!den) { this.end(); const {rang} = H; H.reset(); H.told = true; H.rang = rang; H.grace = 14; return; } const d = den.d; this.end(); const {rang} = H; H.reset(); H.told = true; H.rang = rang; H.trail = []; this.locked = {d, p: 0, beat: 4, said: 0}; if (Wreck.holds(d)) Trap.say(.6, ...Wreck.SAYS[Wreck.holds(d)]); else if (!low) Voice.say("I don't know this room. It isn't on my map. The door is locked."); }
  },
  /** The first metres from where they were caught, towards the den if it's on this storey. */
  near(w, den) { const go = q => { try { return findWalk(w.x, w.v, ...q); } catch { return null; } }, to = den.out && w.f === den.f ? go(den.out) : null, p = to?.length ? to : Object.values(NODES).filter(n => (n.f ?? 0) === (w.f ?? 0) && hypot(n.x - w.x, n.v - w.v) > 5 && hypot(n.x - w.x, n.v - w.v) < 25).sort((a, b) => abs(hypot(a.x - w.x, a.v - w.v) - 15) - abs(hypot(b.x - w.x, b.v - w.v) - 15)).slice(0, 4).map(n => go([n.x, n.v])).find(q => q?.length); const l = p ? this.line([[w.x, w.v], ...p]) : []; if (l.length > 45) return l.slice(0, 420);
    let h = 0, far = 0; for (let k = 0; k < 24; k++) { const f = room(w.x, w.v, k * PI / 12, 18); if (f > far) { far = f; h = k * PI / 12; } } // nowhere to go: just the way that has most room
    return far > 3 ? this.line([[w.x, w.v], [w.x + sin(h) * (far - .6), w.v + cos(h) * (far - .6)]]) : l.length > 28 ? l : null; },
  /** Then along the corridor to the store, and in. */
  there(w) { const {den} = this.s; this.door(den.d, true); Night.creak(den.d.o.x, den.d.o.v); const p = this.line([...den.from, [den.d.o.x, den.d.o.v], den.in]); this.s.p = p.slice(-260); this.s.last = false; this.s.gate = .1 * this.s.p.reduce((b, q, i, l) => hypot(q[0] - den.d.o.x, q[1] - den.d.o.v) < hypot(l[b][0] - den.d.o.x, l[b][1] - den.d.o.v) ? i : b, 0); const [x, v] = this.s.p[0]; this.put(w, x, v, Own.place.ground(x, v, den.y + .1), den.f); Object.assign(Haunt.her, {x, v, y: w.y}); this.act('there'); const l = hypot(den.in[0] - den.d.o.x, den.in[1] - den.d.o.v) || 1; this.s.free = max(.2, room(...den.in, atan2(den.in[0] - den.d.o.x, den.in[1] - den.d.o.v), 1.4) - .35); },
  /** What stands across the screen: plain English that everybody can guess, in which one letter, only one, is a Hindi, Bengali
   *  or French one that sounds the same. */
  SAID: {
    hi: ['Waसted', 'Come बack', 'Go to sलeep', 'Waकe up', 'She सees you', 'Noट yet', 'Look बehind you', 'You are miनe'],
    bn: ['Wasটed', 'Goট you', 'Too laটe', 'Stay হere', 'Don’t রun', 'No way ouট', 'Close your eyeস', 'Who is nexট'],
    fr: ['Wastéd', 'Niçe try', 'Agàin', 'Onçe more', 'Sweét dreams', 'Stay forêver'],
  },
  /** Never the same twice until all were there, and hardly ever two of one language in a row. */
  word() { const had = this.had_ ??= new Set(), all = Object.entries(this.SAID).flatMap(([l, q]) => q.map(t => [l, t])); if (all.every(q => had.has(q[1]))) had.clear(); const left = all.filter(q => !had.has(q[1])), other = left.filter(q => q[0] !== this.tongue), some = other.length ? other : left, ls = [...new Set(some.map(q => q[0]))], l = this.tongue = ls[floor(random() * ls.length)], mine = some.filter(q => q[0] === l), t = mine[floor(random() * mine.length)][1]; had.add(t); return t; },
  /** Letters that the poster's typeface hasn't got are set as heavy as it. */
  letters(e, t) { e.replaceChildren(...t.split(/([\u0600-\u06ff\u0900-\u0dff\u200c\u200d]+)/).filter(Boolean).map(q => { if (!/[\u0600-\u0dff]/.test(q)) return q; const i = document.createElement('i'); i.textContent = q; return i; })); },
  /** Inside: they lie there, and she stands over them, in front of the door. */
  over_(w, den) { const h = atan2(den.d.o.x - den.in[0], den.d.o.v - den.in[1]); this.put(w, ...den.in, Own.place.ground(...den.in, den.y + .1), den.f); w.h = h; Object.assign(Haunt.her, {x: w.x + sin(h) * .92, v: w.v + cos(h) * .92, y: w.y, h}); Haunt.her.how = {b: 0, heavy: true, hair: 'back', bow: .5, reach: .1}; Haunt.show(0, true); this.ride = {y: .42, pitch: -.62, roll: 2}; },
  wasted(w) { this.act('wasted'); { const o = this.s.den?.d.o, x = o?.x ?? w.x + sin(w.h) * 1.5, v = o?.v ?? w.v + cos(w.h) * 1.5, h = atan2(x - w.x, v - w.v); if (o) Wreck.lock(this.s.den); this.s.cues = o ? Wreck.cues(this.s.den.d) : [[9.15, () => Night.creak(x, v)]]; Rite.begin(w, h); } this.s.fresh = false; this.s.left = 0; document.body.classList.remove('dragged'); document.body.classList.add('wasted'); this.letters(this.el('wasted').firstChild, this.word()); Night.wasted(); },
  end() { Rite.end(); this.s = this.ride = null; this.el('stage').style.filter = ''; Haunt.frozen = 0; this.dark(0); this.lids(1); document.body.classList.remove('dragged', 'wasted', 'waking'); },
  // ---- Locked in ----
  /** Where the leaf of that door hangs just now, as a matrix. */
  leaf(r, d) { const {o} = d, q = r.at(o), at = q.e.parts.leaf.at, g = Own.place.swing.get(o.id) || 0, w = o.o?.way, a = g * 1.45 * (w === 'back' ? -1 : w === 'front' ? 1 : d.side ?? 1); return times(q.m, o.o?.hinge ? matrixOf(-at[0], at[1], at[2], PI + a) : matrixOf(at[0], at[1], at[2], -a)); },
  /** From the leaf's own measures into the campus. */
  on_(m, x, y, z) { return [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], -(m[2] * x + m[6] * y + m[10] * z + m[14])]; },
  /** Which face of it they stand before. */
  face(m) { const w = Haunt.w, far = z => { const p = this.on_(m, .47, 1, z); return hypot(p[0] - w.x, p[2] - w.v); }; return far(.1) < far(-.1) ? 1 : -1; },
  /** How the wood gives way: jagged lines from where it is hit, each with the moment it shows. */
  cracks() {
    const out = []; for (let i = 0; i < 13; i++) { let a = i / 13 * 2 * PI + rnd(-.2, .2), x = .60 + .03 * cos(a), y = 1.16 + .03 * sin(a), at = .05 + .30 * random() * (i % 3 ? 1 : .2); for (let k = 0; k < 7; k++) { const l = rnd(.05, .15) * (abs(sin(a)) > .6 ? 1.5 : .8), b = [cl(x + cos(a) * l, .02, .93), cl(y + sin(a) * l, .05, 2.05)]; out.push({a: [x, y], b, at, r: rnd(.0025, .006) * (1 - k / 9)}); [x, y] = b; if (x < .03 || x > .92) break; a += rnd(-.8, .8); at += rnd(.04, .13); } } return out;
  },
  /** Light and wood: the crack below the door with whoever passes outside, the broken lines, what flies off. */
  draw(r) {
    Rite.draw(r); const d = this.locked?.d || (this.s?.act === 'wake' ? this.s.den?.d : null) || null, chips = this.chips || []; if (!d && !chips.length || !Own.on || Haunt.view !== 'eyes') return; r.rise = 0; const lamp = Her.light(r.gl), shine = (a, b, t, c, t2 = t) => r.bar(a, b, t, c, t2, lamp);
    if (!d) return; const m = this.leaf(r, d), z = this.face(m), P = (x, y, o = .026) => this.on_(m, x, y, z * o), p = this.locked?.p || 0, t = this.passing === d ? this.pass_ : 99, W = .24, at = t < 1.1 ? mix(-.4, .5, sm(t / 1.1)) : t < 3.4 ? .5 : mix(.5, 1.5, sm((t - 3.4) / .9)), glow = [.80, .60, .34];
    const M = r.at(d.o).m, Q = x => this.on_(M, x - .475, .009, z * .121); // before the skirting, where the gap is
    for (const [a, b] of [[.03, min(.92, at - W / 2)], [max(.03, at + W / 2), .92]]) if (b - a > .01) shine(Q(a), Q(b), .008, glow, .009);
    if (this.locked && p > .12 && !Wreck.holds(d)) for (const [a, b] of p > .35 ? [[.25, .60], [1.50, 1.95]] : [[.25, 1.95]]) shine(P(.948, a), P(.948, b), .003 + .010 * p, glow.map(k => k * (.5 + p)), .004); // the cracks are in the door itself (wreck.js)
  },
  /** Beside the handle, for the word there: x, height, v. */
  spot(r) { if (!this.locked || Haunt.frozen || !this.reach() || !r?.at) return null; const m = this.leaf(r, this.locked.d); return this.on_(m, .80, 1.12, this.face(m) * .05); },
  move(dt) { if (this.pass_ !== undefined && (this.pass_ += dt) > 5) this.pass_ = this.passing = undefined; for (const c of this.chips || []) { c.t += dt; c.w -= 9.8 * dt; c.x += c.u * dt; c.v += c.k * dt; c.y += c.w * dt; if (c.y < c.low) { c.y = c.low; c.u *= .5; c.k *= .5; c.w = 0; } } },
  burst(n, d) { const w = Haunt.w, {o} = d, l = hypot(w.x - o.x, w.v - o.v) || 1, a = (w.x - o.x) / l, b = (w.v - o.v) / l; this.chips ??= []; for (let i = 0; i < n; i++) { const e = [rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)], k = hypot(...e) || 1, s = rnd(-.3, .3); this.chips.push({x: o.x + a * .08 + b * s, v: o.v + b * .08 - a * s, y: d.y + rnd(.8, 1.4), low: d.y + .012, u: a * rnd(.4, 2.0) + rnd(-.6, .6), k: b * rnd(.4, 2.0) + rnd(-.6, .6), w: rnd(.2, 2.2), d: e.map(q => q / k), l: rnd(.03, .13), r: rnd(.003, .008), c: [.22, .14, .09].map(q => q * rnd(.7, 1.5)), t: 0, f: d.f}); } if (this.chips.length > 70) this.chips.splice(0, this.chips.length - 70); },
  reach() { const {d} = this.locked, w = Haunt.w; return hypot(d.o.x - w.x, d.o.v - w.v) < 2.3; },
  tick(dt) { const q = this.locked; Night.drone(.7, .14); if (hypot(q.d.o.x - Haunt.w.x, q.d.o.v - Haunt.w.v) > 9 || abs(q.d.y - Haunt.w.y) > 1.5) { this.free(); return; } q.p = max(0, q.p - dt * .05); q.jolt = max(0, (q.jolt || 0) - dt * 5); if ((q.beat -= dt) <= 0) { q.beat = 7 + 8 * random(); const {x, v} = q.d.o; [() => Night.scrape(x, v), () => Night.hum(x, v)][q.said++ % 2](); } },
  /** One blow against the door. */
  hit() { const q = this.locked; if (!q || Haunt.frozen || !this.reach()) return; const n = Wreck.holds(q.d); q.p += Wreck.PER[n]; q.jolt = 1; q.beat = max(q.beat, 3); const {o} = q.d, b = Own.place.inLift({o, c: cos(o.r * RAD), s: sin(o.r * RAD)}, Haunt.w.x, Haunt.w.v)[1]; q.d.side = b > 0 ? -1 : 1; Own.place.swing.set(o.id, .035 + .075 * q.p); Night.bash(o.x, o.v, q.p); this.burst(1 + floor(2.5 * q.p), q.d); if (q.p < 1) { Wreck.blow(q.d, q.p); return; } this.burst(9, q.d); Wreck.open(q.d); this.mine = this.rooms?.find(z => z.d === q.d) || null; this.door(q.d, true); Night.crash(o.x, o.v); this.locked = null; Haunt.grace = 16; Haunt.safe = 0; Haunt.next = 25; Haunt.small = 6; if (Trap.on) Trap.out(); else this.say('You’re out. Leave the campus.'); Voice.say('Door open. Go. Quickly.'); if (n > 2) { Haunt.grace = 6; Trap.quiet = 0; Wreck.soon = 4.5; } /* nothing holds her back any more: she's there at once */ },
  say() {},
  /** The night is over, or somebody chose another time or place: nobody stays locked in. */
  free() { const d = this.locked?.d || this.s?.den?.d; if (this.s) this.end(); this.locked = null; if (d) this.door(d, true); this.tidy(Haunt.w); },
  /** The stores are locked again once nobody's near. */
  tidy(w) { if (!this.s && !this.locked) for (const {d, in: q} of this.rooms || []) if (d.open && hypot(q[0] - w.x, q[1] - w.v) > 4) this.door(d, false); },
};
