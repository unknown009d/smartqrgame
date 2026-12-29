'use strict';
// The first key somebody finds that night is wet with something, and then so are their hands: at the gate the key slips out of
// their fingers. They have to wash, and the only water at this hour is in the toilets, where she is most of the time. While the
// tap runs they look down at the basin, up into the mirror, down, and up again. The mirror is a real one, it shows the room
// behind them, at night only, and once it shows somebody more. Whoever turns round finds nobody. Then they themselves wear
// dark glasses for a moment, and that they have seen before: on the photos in the Director's room (photos.js). The key they had
// laid beside the tap is gone, and lies up there below them. Once a night is enough.
const SKIN_ = [.722, .478, .298];
const Wash = {
  dirty: false, done: false, on: null, t: 0, glass: null, near: null, show: 0, wait: 0, told: 0, taps: null, LONG: 11.4, W: 330, H: 440,
  xavlon: {rolled: false, present: false, firstDone: false, awayT: 0, stallIdx: 0, x: -14.2, v: 19.85, y: 1.24, pumped: 0, lineIdx: 0, anomalyDone: false, nightSeenAbsent: false, turnedAway: false},
  XAVLON_LINES: ['Handwash. On top of the commode. Sure.', 'Still half full. Nobody asks why it’s here.', 'Fresh citrus. Definitely not supposed to live here.'],
  gentsToilets0() {
    if (!Own.L) return [];
    return Own.L.objects.filter(o => o.m === 'toilet' && o.f === 0 && o.v > 18.8 && o.x > -16.5 && o.x < -12.0).sort((a, b) => a.x - b.x);
  },
  placeXavlon(idx) {
    const list = this.gentsToilets0();
    const o = list[idx] || list[0];
    if (!o) return false;
    const [cx, cv] = local(o, .08, -.24);
    const baseY = footOf(Own.L, o, Own.ys);
    this.xavlon.stallIdx = idx % max(1, list.length);
    this.xavlon.x = cx; this.xavlon.v = cv; this.xavlon.y = baseY + .79;
    return true;
  },
  rollXavlon() {
    const list = this.gentsToilets0();
    const x = this.xavlon;
    x.rolled = true; x.pumped = 0; x.anomalyDone = false; x.nightSeenAbsent = false; x.turnedAway = false;
    if (!list.length) { x.present = false; return; }
    x.present = true;
    if (!x.firstDone && !(typeof Haunt !== 'undefined' && Haunt.on)) {
      x.firstDone = true;
      this.placeXavlon(list.length - 1);
      return;
    }
    this.placeXavlon(floor(random() * list.length));
  },
  pressXavlon() {
    const x = this.xavlon;
    x.pumped = 1;
    const night = typeof Haunt !== 'undefined' && Haunt.on;
    const c = (night && Night.c) ? Night.c : (typeof Voice !== 'undefined' && Voice.on && !App.quietly && Voice.ctx?.state === 'running' ? Voice.ctx : null);
    if (c) {
      const t0 = c.currentTime, o = c.createOscillator(), g = c.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(220, t0); o.frequency.exponentialRampToValueAtTime(420, t0 + .09);
      g.gain.setValueAtTime(.05, t0); g.gain.exponentialRampToValueAtTime(.0008, t0 + .12);
      o.connect(g).connect(c.destination); o.start(t0); o.stop(t0 + .13);
    }
    const line = this.XAVLON_LINES[x.lineIdx++ % this.XAVLON_LINES.length];
    if (night) { if (typeof Trap !== 'undefined' && !Trap.lines.length && Trap.line <= 0) Trap.say(line); }
    else if (typeof Folk !== 'undefined' && !Folk.with && !Folk.now) Folk.say(['Me', line]);
  },
  clear() { this.water(false); this.on = null; this.dirty = this.done = this.met = this.dry = this.saw = this.owed = this.tell = this.lost = false; this.told = 0; this.t = this.wait = 0; this.show = 0; this.xavlon.rolled = false; this.body(); },
  body() { document.body.classList.toggle('stained', this.dirty && Trap.on); document.body.classList.toggle('washing', !!this.on); },
  /** Every wash basin/tap anywhere that one can stand at, with mirror info when a mirror hangs over it. */
  basins() {
    if (this.of === Own.L) return this.taps; this.of = Own.L; const L = Own.L, P = Own.place, all = []; for (const o of L.objects) if (/^basins?$/.test(o.m)) {
      const m = L.objects.filter(q => q.m === 'mirror' && q.f === o.f && hypot(q.x - o.x, q.v - o.v) < .85)[0] || null, s = scaleOf(o), y = P.ys[o.f] + upAt(L, o.f, ...local(o, 0, .8));
      const findStand = lx => { let p = null; for (let z = .45; z <= 1.15 && !p; z += .05) { const c = local(o, lx, z); if (!P.hit(...c, .22, y)) p = c; } return p || local(o, lx, .65 * s[2]); };
      const stand = findStand(0), xs = o.m === 'basin' ? [0] : [0, -.7 * s[0], .7 * s[0]];
      const taps = xs.map(lx => { const sp = lx ? findStand(lx) : stand, tp = local(o, lx, (o.m === 'basin' ? -.02 : -.06) * s[2]), bv = local(o, lx, (o.m === 'basin' ? .02 : .03) * s[2]); return {lx, x: sp[0], v: sp[1], h: atan2(tp[0] - sp[0], tp[1] - sp[1]), tap: tp, bowl: [...bv, .142 * s[0], .142 * s[2] * (o.m === 'basin' ? .8 : 1), o.r * RAD]}; });
      const info = {o, f: o.f, y, x: stand[0], v: stand[1], h: atan2(o.x - stand[0], o.v - stand[1]), tap: taps[0].tap, bowl: taps[0].bowl, taps, hasMirror: !!m, room: Own.roomAt?.({x: stand[0], v: stand[1], f: o.f}) || null};
      if (m) { const a = m.r * RAD, k = scaleOf(m), y0 = footOf(L, m, Own.ys); Object.assign(info, {n: [sin(a), cos(a)], m: [...local(m, 0, .030)], a, w: .54 * k[0], lo: y0 + .03 * k[1], hi: y0 + .77 * k[1]}); }
      all.push(info);
    } return this.taps = all;
  },
  /** True only while she is actively chasing, attacking, or right on top of the player. */
  blocked(g, w) { return !!g && (/^(follow|snap|dash|crawl|climb|ambush)$/.test(g.state) || g.state === 'seek' && w && hypot(g.x - w.x, g.v - w.v) < 2.2); },
  /** Something is on the key. */
  stain() { if (this.done || this.dirty || Glass.dead || !this.basins().length) return false; this.dirty = true; this.wait = this.told = 0; this.body(); return true; },
  /** The key won't turn in fingers like these: not until they've washed, unless there is no time left for that at all. */
  slips() { return this.dirty && !Glass.dead && !Haunt.chase && Trap.clock < Haunt.CHASE; },
  slip() { const g = Trap.gate, w = Haunt.w; Night.lock(g.x, g.v); setTimeout(() => Trap.on && Trap.jingle(w.x, w.v, .8), 420); Trap.jolt = .5; if (this.t - (this.said ?? -9) < 6) return; this.said = this.t; Trap.lines = []; Trap.line = 0; Trap.say(.7, 'It slips. My fingers are all sticky.', .4, 'I have to wash this off first.'); this.wait = 0; },
  /** What there is to do at any basin or tap. */
  offer(w, at) {
    if (this.on || this.blocked(Haunt.her, w)) return null;
    if (!this.dirty) {
      if (typeof Sprint === 'undefined' || Sprint.bleed <= .05) return null;
      let best = null, bestD = 99;
      for (const q of this.basins()) {
        if (q.f !== w.f || abs(q.y - w.y) > 1.0) continue;
        for (const t of q.taps) {
          const d = hypot(t.tap[0] - w.x, t.tap[1] - w.v);
          if (d < bestD && at(t.tap[0], t.tap[1], 1.85, 1.05) && (d < .95 || Haunt.sees(w, {x: t.x, v: t.v}))) { bestD = d; best = {q, t}; }
        }
      }
      if (!best) return null;
      const {q, t} = best;
      return {p: [t.tap[0], q.y + 1.0, t.tap[1]], text: 'Wash face', do: () => this.beginFaceNight(q, t)};
    }
    let best = null, bestD = 99;
    for (const q of this.basins()) {
      if (q.f !== w.f || abs(q.y - w.y) > 1.0) continue;
      for (const t of q.taps) {
        const d = hypot(t.tap[0] - w.x, t.tap[1] - w.v);
        if (d < bestD && at(t.tap[0], t.tap[1], 1.85, 1.05) && (d < .95 || Haunt.sees(w, {x: t.x, v: t.v}))) { bestD = d; best = {q, t}; }
      }
    }
    if (best) { const {q, t} = best; return {p: [t.tap[0], q.y + 1.0, t.tap[1]], text: 'Wash your hands', do: () => this.begin(q, t)}; }
    const s = Own.L.objects.find(o => o.m === 'kitchensink' && o.f === w.f && at(o.x, o.v, 1.7, 1.0));
    return s && this.t - (this.dryAt ?? -9) > 2.5 ? {p: [s.x, w.y + .95, s.v], text: 'Turn the tap', do: () => { const again = this.dry; this.dry = true; this.dryAt = this.t; Night.lock(s.x, s.v); Trap.lines = []; Trap.line = 0; Trap.say(.5, again ? 'Still nothing. Not a drop.' : 'Nothing. Not a drop.', .4, 'The toilets, then.'); }} : null;
  },
  beginFaceNight(q, t = q.taps[0]) {
    if (this.on) return;
    const w = Haunt.w || App.you;
    Trap.lean = Trap.grip = null;
    this.on = {q, t: 0, nod: 0, ghost: null, over: true, day: true, nightFace: true, bleeding: true, x: t.x, v: t.v, h: t.h, tap: t.tap, bowl: t.bowl};
    if (w) Object.assign(w, {path: null, turnTo: undefined});
    if (typeof Voice === 'undefined' || (Voice.on && !App.quietly)) {
      this.squeak(q, t.tap);
      this.water(true, t.tap);
    }
    this.body();
  },
  /** Daytime hand/face wash offer at any washroom basin (always usable, shows 'Wash face' while bleeding). */
  offerDay(w) {
    if (Haunt.on || this.on || Haunt.frozen || Trap.hide || Desk.on || Folk.with || !Own.on || !w) return null;
    if (typeof Endings !== 'undefined' && Endings.on) return null;
    const hurt = typeof Sprint !== 'undefined' && (Sprint.bleed > .05 || Sprint.noSprintT > 0);
    let best = null, bestD = 99;
    for (const q of this.basins()) {
      if (q.f !== w.f || abs(q.y - w.y) > 1.0) continue;
      for (const t of q.taps) {
        const d = hypot(t.tap[0] - w.x, t.tap[1] - w.v);
        if (d < 1.85 && d < bestD && abs(ang(atan2(t.tap[0] - w.x, t.tap[1] - w.v) - w.h)) < 1.25) { bestD = d; best = {q, t}; }
      }
    }
    if (!best) return null;
    const {q, t} = best;
    return {p: [t.tap[0], q.y + 1.0, t.tap[1]], text: hurt ? 'Wash face' : 'Wash hands', do: () => this.beginDay(q, t, hurt)};
  },
  beginDay(q, t = q.taps[0], bleeding = false) {
    if (this.on) return;
    const w = Haunt.w || App.you;
    if (typeof Night !== 'undefined' && Night.ears && w) Night.ears(w);
    this.on = {q, t: 0, nod: 0, ghost: null, over: true, day: true, bleeding: !!bleeding, x: t.x, v: t.v, h: t.h, tap: t.tap, bowl: t.bowl};
    if (w) Object.assign(w, {path: null, turnTo: undefined});
    if (typeof Voice === 'undefined' || (Voice.on && !App.quietly)) {
      this.squeak(q, t.tap);
      this.water(true, t.tap);
    }
    this.body();
  },
  tickDay(dt, w) {
    this.t += dt;
    if (this.xavlon.pumped > 0) this.xavlon.pumped = max(0, this.xavlon.pumped - dt * 2.8);
    if (Own.on && w) {
      const inGents = w.f === 0 && w.x > -16.4 && w.x < -12.0 && w.v > 14.8 && w.v < 20.1;
      if (!inGents) this.xavlon.awayT += dt;
      else if (this.xavlon.rolled && this.xavlon.awayT > 25) { this.xavlon.awayT = 0; this.rollXavlon(); }
      else if (inGents) this.xavlon.awayT = 0;
    }
    const s = this.on;
    if (!s || !s.day) return;
    const q = s.q, calm = Haunt.calm;
    if (Haunt.on || Haunt.frozen || Trap.hide || Desk.on || w.f !== q.f || (s.t > 1.2 && hypot(w.x - s.x, w.v - s.v) > .48)) {
      this.stop(); return;
    }
    if (s.t < .95) {
      const k = 1 - Math.exp(-dt * 8);
      w.x += (s.x - w.x) * k; w.v += (s.v - w.v) * k;
      w.h += ang(s.h - w.h) * (1 - Math.exp(-dt * 7));
      w.path = null;
    }
    s.t += dt;
    // 0.0-1.2s: look straight in mirror (see nosebleed first); 1.2-3.4s: nod down & rinse; 3.4-4.8s: look back up clean
    const down = calm ? 0 : .52 * sm((s.t - 1.2) / .6) * (1 - sm((s.t - 3.3) / .6));
    s.nod += (down * (this.looks(w, s) ? 1 : 0) - s.nod) * min(1, dt * 8);
    if (s.t >= 4.8) {
      const tap = s.tap, bleeding = s.bleeding;
      this.stop();
      if (typeof Voice === 'undefined' || (Voice.on && !App.quietly)) this.squeak(q, tap);
      if (bleeding && typeof Sprint !== 'undefined') Sprint.washFace(true);
    }
  },
  begin(q, t = q.taps[0]) { if (this.on) return; const w = Haunt.w; Trap.lean = Trap.grip = null; Trap.lines = []; Trap.line = 0; this.on = {q, t: 0, nod: 0, ghost: null, over: this.met || !q.hasMirror, x: t.x, v: t.v, h: t.h, tap: t.tap, bowl: t.bowl}; Object.assign(w, {path: null, turnTo: undefined}); this.squeak(q, t.tap); this.water(true, t.tap); this.body(); },
  squeak(q, p = q.tap) { if (!Night.c) return; const o = Night.from(...p, .5); for (let i = 0; i < 5; i++) Night.tone(o, 1250 + 160 * i + 60 * random(), 1500 + 120 * i, .06, .035, {type: 'triangle', at: i * .085}); },
  /** Running water, for as long as the tap is open. */
  water(on, p = this.on?.tap || this.on?.q?.tap) {
    const c = Night.c; if (!c) return; if (!on) { const s = this.flow; this.flow = null; if (s) { s.g.gain.setTargetAtTime(0, c.currentTime, .09); setTimeout(() => s.all.forEach(q => q.stop()), 700); } return; }
    if (this.flow) return; const o = Night.from(...p, .35), g = c.createGain(), all = []; Night.rush(o, 900, 900, .02, 1e-4); /* so that there is noise to take */ g.gain.value = 0; g.gain.setTargetAtTime(1, c.currentTime, .25); g.connect(o); for (const [f, z, l] of [[1900, .7, .16], [4300, 1.1, .07], [420, 1.6, .10]]) { const s = c.createBufferSource(), b = c.createBiquadFilter(), v = c.createGain(); s.buffer = Night.noise; s.loop = true; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = z; v.gain.value = l; s.connect(b).connect(v).connect(g); s.start(0, random()); all.push(s); } this.flow = {g, all, o, at: c.currentTime};
  },
  /** They walk away from it, or she has them. */
  stop() { if (!this.on) return; this.on = null; this.water(false); this.body(); },
  /** Where somebody can stand in that room so that the mirror shows them beside the one who looks: as far back as there is room. */
  place(q, back) {
    if (!q.hasMirror) return null;
    const P = Own.place, [a, b] = q.n; let best = null, most = -9; for (let d = 1.0; d < 4.6; d += .1) for (let s = -1.4; s <= 1.4; s += .1) { const x = q.x + a * d + b * s, v = q.v + b * d - a * s; if (P.hit(x, v, .2, q.y) || room(q.x, q.v, atan2(x - q.x, v - q.v), 6) < hypot(x - q.x, v - q.v) - .05) continue; const D = (q.x - q.m[0]) * a + (q.v - q.m[1]) * b, half = q.w / 2 * (2 * D + d) / D, z = abs(s) * D / (2 * D + d) / (q.w / 2); if (abs(s) > half - .22 || abs(s) < (back ? .42 : .30)) continue; const k = back ? d - z * .5 : -abs(d - 1.0) - abs(abs(s) - .36); if (k > most) { most = k; best = {x, v, h: atan2(q.x - x, q.v - v)}; } } return best;
  },
  looks(w, s) { return abs(ang(w.h - s.h)) < .55; },
  tick(dt, w) {
    this.t += dt; if (this.xavlon.pumped > .35) this.xavlon.pumped = max(.35, this.xavlon.pumped - dt * 2.8); else if (!this.xavlon.anomalyDone && this.xavlon.pumped > 0) this.xavlon.pumped = max(0, this.xavlon.pumped - dt * 2.8);
    // Night-time Xavlon anomaly in Ground Floor Gents: if seen absent, quietly appears behind player once they turn back
    if (Haunt.on && Own.on && w && w.f === 0 && w.x > -16.4 && w.x < -12.0 && w.v > 14.8 && w.v < 20.1) {
      if (!this.xavlon.rolled) this.rollXavlon();
      const x = this.xavlon;
      if (!x.anomalyDone) {
        if (cos(w.h) > .35) x.nightSeenAbsent = true;
        if (x.nightSeenAbsent && (cos(w.h) < -.25 || this.facing(w))) x.turnedAway = true;
        if (x.nightSeenAbsent && x.turnedAway && cos(w.h) > .45) {
          x.anomalyDone = true;
          const list = this.gentsToilets0();
          if (list.length > 1 && random() < .45) {
            this.placeXavlon((x.stallIdx + 1) % list.length);
            x.present = true; x.pumped = .35;
          }
        }
      }
    }
    if (this.dirty && (Glass.dead || !Trap.on)) { this.dirty = false; this.body(); } this.think(dt, w); const s = this.on; if (!s) return; const q = s.q, calm = Haunt.calm, was = s.t, at = T => s.t >= T && was < T;
    if (s.nightFace) {
      if (Haunt.frozen || Trap.hide || w.f !== q.f || this.blocked(Haunt.her, w) || (s.t > 1.2 && hypot(w.x - s.x, w.v - s.v) > .48)) { this.stop(); return; }
      if (s.t < .95) {
        const k = 1 - Math.exp(-dt * 8);
        w.x += (s.x - w.x) * k; w.v += (s.v - w.v) * k;
        w.h += ang(s.h - w.h) * (1 - Math.exp(-dt * 7));
        w.path = null;
      }
      Haunt.grace = max(Haunt.grace, 2);
      s.t += dt;
      const down = calm ? 0 : .52 * sm((s.t - 1.2) / .6) * (1 - sm((s.t - 3.3) / .6));
      s.nod += (down * (this.looks(w, s) ? 1 : 0) - s.nod) * min(1, dt * 8);
      if (s.t >= 4.8) {
        const tap = s.tap;
        this.stop();
        if (typeof Voice === 'undefined' || (Voice.on && !App.quietly)) this.squeak(q, tap);
        if (typeof Sprint !== 'undefined') Sprint.washFace(false);
      }
      return;
    }
    if (Haunt.frozen || Trap.hide || w.f !== q.f || this.blocked(Haunt.her, w) || s.t > .9 && hypot(w.x - s.x, w.v - s.v) > .42) { this.stop(); return; }
    if (s.t < .9) { const k = 1 - Math.exp(-dt * 8); w.x += (s.x - w.x) * k; w.v += (s.v - w.v) * k; w.h += ang(s.h - w.h) * (1 - Math.exp(-dt * 6)); w.path = null; }
    Haunt.next = max(Haunt.next, 7); Haunt.small = max(Haunt.small, 7); Haunt.grace = max(Haunt.grace, 3); Trap.heard = null; const looks = this.looks(w, s); if (s.t < .9 || abs(ang(w.h - s.h)) < 1.5) s.t += dt; // with their back to it nothing gets clean
    // Down at the water, up, down again; and then up
    const down = calm ? 0 : .60 * (sm((s.t - .5) / 1.0) * (1 - sm((s.t - 3.7) / 1.1)) + sm((s.t - 5.5) / .9) * (1 - sm((s.t - 7.7) / 1.2))); s.nod += (down * (looks ? 1 : 0) - s.nod) * min(1, dt * 7);
    if (at(1.7)) Trap.say('It won’t come off.'); if (at(7.0) && q.hasMirror) { s.who = this.place(q, true); Night.drone(0); }
    if (s.who && !s.ghost && s.t > 7.2 && !s.over) { s.ghost = {...s.who, seen: 0, off: 0}; this.met = true; }
    const g = s.ghost; if (g) {
      const up = s.nod < .22 && looks; if (up) { g.seen += dt; g.off = 0; } else if (g.seen) g.off += dt; if (g.seen && !g.near && g.off > .25 || g.seen > (calm ? 1.6 : 2.3) && !g.near) { // they looked away, or long enough
        const n = calm || g.off ? null : this.place(q, false); if (n && g.seen > 1) { Haunt.out = .16; Night.click(); Object.assign(g, n, {near: true, seen: 0, off: 0}); Haunt.fear = 1; Night.heart(1); } else { if (!calm) Haunt.out = .3; s.ghost = null; s.over = true; } }
      else if (g.near && (g.seen > 1.05 || g.off > .1)) { Haunt.out = .55; Night.click(); s.ghost = null; s.over = true; }
      if (s.t > this.LONG - .4 && !s.over) s.t = this.LONG - .4; // the water runs on as long as she's there
    }
    if (s.over && !this.saw && s.t > 8.4) { this.saw = true; s.dark = q.hasMirror ? 2.4 : 0; } if (s.dark) s.dark = max(0, s.dark - dt * (looks && s.nod < .3 ? 1 : .2)); /* it waits for them to look */ if (s.t < this.LONG || s.dark > .35) return; this.finish(w, q, s.tap);
  },
  finish(w, q, tap = q.tap) {
    this.stop(); this.squeak(q, tap); this.dirty = false; this.done = true; this.body(); Trap.lines = []; Trap.line = 0; Trap.say(.9, 'Clean.'); if (this.below()) { this.lost = Trap.has; this.owed = this.tell = true; Photos.told = 0; Trap.drop(w.f); } if (Night.c) for (const [i, t] of [1.3, 2.6, 4.4].entries()) Night.tone(Night.from(...tap, .8), 950 + 200 * random(), 1900, .06, .13 - .03 * i, {at: t});
    // Somebody else has been at the glass, from the other side; and the water could be heard all along the corridor
    if (q.hasMirror) { this.mark = {x: q.m[0] - q.n[0] * .012 + q.n[1] * q.w * .27, v: q.m[1] - q.n[1] * .012 - q.n[0] * q.w * .27, y: mix(q.lo, q.hi, .30), r: q.a, d: 0, f: q.f, k: .84, old: .05, mirror: true}; Trap.prints.push(this.mark); } const d = this.door(q); if (d && random() < .62) Trap.hear(...d, q.f); if (Trap.heard) { Trap.heard.t = 6.5 + 3 * random(); Trap.say(.8, 'Steps. Somebody heard the water.', ...(Trap.lamp ? ['The light. Turn off the light.'] : ['Don’t move.'])); } else { Trap.say(.5, 'Now out of here.'); Trap.hush(14 + 8 * random()); }
  },
  /** Where the key waits for them: in the Director's room, as close below this year's photo as anything stands. */
  below() { const p = Photos.place().at(-1); return p && Trap.spots.filter(s => !s.hang && Trap.roomOf(s) === 'director').sort((a, b) => hypot(a.x - p.x, a.v - p.v) - hypot(b.x - p.x, b.v - p.v))[0] || null; },
  /** Before the door of that room, on the other side: as far as she comes to listen, so that whoever stands still in the dark can stay unseen. */
  door(q) { const d = Trap.leaves().filter(d => d.f === q.f && hypot(d.o.x - q.x, d.o.v - q.v) < 5).sort((a, b) => hypot(a.o.x - q.x, a.o.v - q.v) - hypot(b.o.x - q.x, b.o.v - q.v))[0]; if (!d) return null; const s = Trap.at_(d, q.x, q.v)[1] > 0 ? -1 : 1; return local(d.o, 0, s * .75); },
  /** Words for it, only if they need them: first what to do, then where that is. */
  think(dt, w) {
    if (this.tell && !this.on && !Haunt.frozen && !Haunt.her && !Haunt.chase && !Trap.heard && !Trap.hide && !Trap.book && Trap.line <= 0 && !Trap.lines.length) { this.tell = false; Trap.say(...(this.lost ? ['The key. I put it right here.', 1.2] : [.4]), 'Those glasses. I’ve seen them before.', .4, 'On the photos. In the Boss’s room.'); return; }
    if (!this.dirty || this.on || Haunt.frozen || Haunt.her || Haunt.chase || Trap.hide || Trap.book || Trap.line > 0 || Trap.lines.length) return; this.wait += dt; if (this.told > 2 || this.wait < [16, 40, 60][this.told]) return; this.wait = 0; const h = Trap.of(w.x, w.v), here = h === Trap.house;
    Trap.say([here ? 'There are toilets on every floor. Behind the stairs.' : 'The toilets in the Admin Block. Behind the stairs.', 'The phone could take me to the toilet.', 'I need water. I can’t hold anything like this.'][this.told++]);
  },
  /** They can't walk while they step up to it. */
  still() { return !!this.on && this.on.t < .9; },
  tip() { const s = this.on; return s && s.nod > .002 ? {nod: s.nod, roll: 0, y: -.05 * s.nod} : null; },

  // ---- The mirror ----
  /** The nearest mirror visible to the player — always active as soon as they enter the washroom (day & night). */
  facing(w) {
    if (Haunt.frozen || Trap.hide || !Own.on || (typeof Endings !== 'undefined' && Endings.on)) return null;
    const maxD = LIGHT ? 8.5 : 12, wr = Own.roomAt?.(w) || null;
    let best = null, bestD = maxD + 1;
    for (const q of this.basins()) {
      if (!q.hasMirror || q.f !== w.f) continue;
      if ((w.x - q.m[0]) * q.n[0] + (w.v - q.m[1]) * q.n[1] <= .18) continue;
      const d = hypot(w.x - q.m[0], w.v - q.m[1]);
      if (d >= maxD || d >= bestD) continue;
      const toM = atan2(q.m[0] - w.x, q.m[1] - w.v);
      if (abs(ang(toM - w.h)) >= 1.50) continue;
      const qr = q.room || (q.room = Own.roomAt?.({x: q.x, v: q.v, f: q.f}) || null);
      const sameRoom = !!(wr && qr === wr);
      if (!sameRoom && room(w.x, w.v, toM, min(maxD, d + .5)) <= d - .65) continue;
      bestD = d; best = q;
    }
    return best;
  },
  /** The room as it looks from behind the glass, before the picture itself is drawn. [cam]: their eyes, over the floor they stand on. */
  look(w, cam) {
    const q = this.near = this.facing(w), s = Own.scene; if (!q || !s) { this.fresh = false; return; } const gl = s.gl; if (this.fresh === q && LIGHT && (this.skip = !this.skip)) return; let W = LIGHT ? 180 : this.W, H = round(W * (q.hi - q.lo) / q.w); if (gl.canvas.width < W || gl.canvas.height < H) return;
    const [a, b] = q.n, D = (cam.x - q.m[0]) * a + (cam.v - q.m[1]) * b; if (D < .12) return; const ex = cam.x - 2 * D * a, ev = cam.v - 2 * D * b, yaw = atan2(a, b), ey = cam.y + w.y, r = [cos(yaw), -sin(yaw)], side = (q.m[0] - ex) * r[0] + (q.m[1] - ev) * r[1], l = side - q.w / 2, e = side + q.w / 2, lo = q.lo - ey, hi = q.hi - ey, t = 2 * D / (hi - lo), eye = Renderer.camera(ex, cam.y, ev, yaw, 0, 2 * Math.atan(1 / t), q.w / (q.hi - q.lo), -(e + l) / (e - l), -(hi + lo) / (hi - lo), D + .03, 60);
    eye.look = s.sunAt.slice(); const keep = s.ink, H_ = Haunt, beam = H_.beam, from = H_.beamAt, k = 2 * (beam[0] * a - beam[2] * b), z = 2 * ((from[0] - q.m[0]) * a + (-from[2] - q.m[1]) * b); H_.beam = [beam[0] - k * a, beam[1], beam[2] + k * b]; H_.beamAt = [from[0] - z * a, from[1], from[2] + z * b]; s.ink = null; this.inside = true;
    try { s.draw(eye, W, H, {people: r_ => this.others(r_, w, q), hide: Haunt.on ? Haunt.person : Folk.hide, codes: false, mist: .004, lift: w.y}); } finally { s.ink = keep; H_.beam = beam; H_.beamAt = from; this.inside = false; }
    if (this.gl !== gl) this.make(s); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.tex); if (this.size !== W * 1e4 + H) { this.size = W * 1e4 + H; gl.copyTexImage2D(gl.TEXTURE_2D, 0, gl.RGB, 0, 0, W, H, 0); } else gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, W, H); gl.bindTexture(gl.TEXTURE_2D, null); this.fresh = q;
  },
  /** Who is in it: they themselves, whoever really is there, and once somebody who isn't. */
  others(r, w, q) {
    r.rise = 0; const s = this.on, wash = s && s.q === q && (!s.day || s.t > 1.0 && s.t < 3.5) ? k => [[k * .07, 1.02, .34], [k * .25, 1.10, .06]] : null;
    Photos.figure(r, w.x, w.y, w.v, {hair: 'yours', skin: '#b87a4c', c: Photos.YOU, wear: 'shirt', legs: '#34405a'}, {h: w.h, dark: s?.dark > 0, arms: wash || this.holds(w)});
    // Visible nosebleed trickle in the mirror reflection — stays until rinsed under running water
    const bv = typeof Sprint !== 'undefined' ? (s?.day && s.bleeding ? Sprint.bleed * (1 - sm((s.t - 1.8) / 1.5)) : Sprint.bleed) : 0;
    if (bv > .05) {
      const sn = sin(w.h), cs = cos(w.h), t = 1, at = (a, b, f) => [w.x + a * cs + f * sn, w.y + b * t, w.v - a * sn + f * cs];
      const red = [.54, .055, .065], dk = [.36, .035, .042];
      r.orb(...at(.004, 1.648, .112), .010, .009, dk, .008, w.h);
      r.bar(at(.004, 1.646, .111), at(.010, mix(1.646, 1.590, cl(bv, .25, 1)), .106), .0055, red, .0038);
      if (bv > .65) r.bar(at(-.008, 1.646, .110), at(-.011, mix(1.646, 1.610, cl(bv, .3, 1)), .106), .0042, dk, .0030);
    }
    if (!wash) this.held(r, w); const g = Haunt.her; if (Haunt.on && g && g.state !== 'behind') { r.rise = g.y ?? 0; Her.draw(r); }
    const n = s?.ghost; if (n) { r.rise = w.y; Her.ghost(r, {kind: 4, x: n.x, v: n.v, h: n.h, size: 1, tall: n.near ? 1.08 : 1}, 1); } r.rise = w.y;
  },
  /** Their hands as they hold them: the cane in the left one, the phone in the right one, up when it's up, hanging down once it's put away. */
  holds(w) { const up = this.up = (this.up ?? 0) + ((document.body.classList.contains('raised') ? 1 : 0) - (this.up ?? 0)) * .16, air = Haunt.calm ? 0 : .016 * (Trap.chest || 0), b = .006 * sin(this.t * 1.3) + air; this.cane_ = [-.30, 1.03 + b, .27]; this.phone_ = [mix(.185, .075, up), mix(1.20, 1.36, up) + b, mix(.31, .35, up)]; return k => k < 0 ? [this.cane_, [-.31, 1.13 + b * .6, -.02]] : w.phone ? [this.phone_, [mix(.30, .27, up), mix(1.10, 1.14, up) + b * .6, .03]] : [[.27, .82, .02], [.27, 1.10, -.03]]; },
  /** The things themselves. [r.rise] is the floor they stand on; heights from there. */
  held(r, w) {
    const sn = sin(w.h), cs = cos(w.h), t = .95 + .10 * .5, at = (a, b, f) => [w.x + a * cs + f * sn, w.y + b * t, w.v - a * sn + f * cs], [a, b, f] = this.cane_, side = .20 * sin((w.gait || 0) * PI / 1.44), tip = [a + side, .03, 1.02], m = k => at(...[a, b, f].map((q, i) => mix(q, tip[i], k)));
    if (w.cane) { r.bar(m(-.13), m(.055), .0170, [.07, .07, .09], .0140); r.bar(m(.055), m(.075), .0140, [.45, .47, .50]); r.bar(m(.075), m(.80), .0125, [.96, .97, .95]); r.bar(m(.80), m(1), .0115, [.86, .24, .16]); for (let i = 0; i < 4; i++) { const k = -.045 + i * .030, p = m(k); r.orb(p[0] + .012 * sn, p[1], p[2] + .012 * cs, .030, .0125, SKIN_, .021, w.h); } }
    if (!w.phone) return; const [x, y, z] = this.phone_, o = z - .028; r.cube(...at(x, y - .062, o), .078, .160, .010, w.h, [.055, .058, .075]); r.cube(...at(x + .020, y + .060, o + .006), .028, .028, .004, w.h, [.12, .125, .15]); // its back, the camera, and the light if it's on
    r.orb(...at(x + .028, y + .076, o + .010), .0055, .0055, [.02, .02, .03], .003, w.h); r.orb(...at(x + .013, y + .076, o + .010), .0085, .0085, Haunt.on && Trap.lamp && !Glass.dead ? [30, 28, 22] : [.30, .29, .25], .003, w.h); for (let i = 0; i < 4; i++) r.bar(at(x + .030, y - .040 + i * .021, o + .014), at(x - .043, y - .034 + i * .021, o + .007), .0098, SKIN_);
  },
  make(r) {
    const gl = this.gl = r.gl; this.p = r.program(`#version 300 es
layout(location=0) in vec2 q; uniform mat4 vp; uniform vec3 at, side; uniform vec2 size; out vec2 U; out vec3 P;
void main(){ U = q; P = at + side * (q.x - .5) * size.x + vec3(0., q.y * size.y, 0.); gl_Position = vp * vec4(P, 1.); }`, `#version 300 es
precision highp float; in vec2 U; in vec3 P; layout(location=0) out vec4 O; uniform sampler2D pic; uniform float t, clean;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + 1.), f.x), f.y); }
void main(){ vec2 e = min(U, 1. - U) * vec2(.72, 1.); float edge = smoothstep(.0, .10, min(e.x, e.y) + .05 * n(U * 9.)), spot = smoothstep(.62, .82, n(U * vec2(34., 46.) + 4.)) * (1. - smoothstep(.02, .13, min(e.x, e.y))); // old glass: blind at its edges; f=2 executive glass: crystal-clear
  vec2 V = U + mix(.0016, .0002, clean) * vec2(n(U * 6.) - .5, n(U * 6. + 9.) - .5), z = vec2(1., .75) * mix(.0078 + .0070 * n(U * vec2(5., 7.) + 2.), .0016, clean); vec3 c = texture(pic, V).rgb * .10;
  for (int i = 0; i < 18; i++) { float a = float(i) * 2.39996, l = sqrt((float(i) + .5) / 18.); c += texture(pic, clamp(V + z * l * vec2(cos(a), sin(a)), .002, .998)).rgb * .05; }
  c = c * mix(vec3(.86, .95, .93) * 1.12, vec3(.97, .98, 1.0) * 1.04, clean) + mix(.006, .002, clean);
  float grime = max(1. - edge, spot * .6) * (1. - clean); c = mix(c, c * .35 + vec3(.012, .014, .013), grime); O = vec4(c, 1.); }`);
    this.vao = gl.createVertexArray(); gl.bindVertexArray(this.vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null);
    this.tex = gl.createTexture(); this.size = 0; gl.bindTexture(gl.TEXTURE_2D, this.tex); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  },
  /** Interactive stall door open/close offer for all floors (f = 0, 1, 2). */
  toggleStall(st) {
    if (!st || st.forcedClosed) return;
    st.open = !st.open;
    const c = (typeof Haunt !== 'undefined' && Haunt.on && Night.c) ? Night.c : (typeof Voice !== 'undefined' && Voice.on && !App.quietly && Voice.ctx?.state === 'running' ? Voice.ctx : null);
    if (c) {
      const o = c.createOscillator(), g = c.createGain(), t0 = c.currentTime;
      o.type = 'triangle'; o.frequency.setValueAtTime(st.open ? 290 : 190, t0); o.frequency.exponentialRampToValueAtTime(st.open ? 420 : 110, t0 + .08);
      g.gain.setValueAtTime(.05, t0); g.gain.exponentialRampToValueAtTime(.0008, t0 + .09);
      o.connect(g).connect(c.destination); o.start(t0); o.stop(t0 + .10);
    }
  },
  offerStall(w, try_) {
    if (!Own.place?.stalls || this.on || Trap.hide) return;
    for (const st of Own.place.stalls) {
      if (st.f !== w.f || st.forcedClosed) continue;
      const [dx, dv] = local(st.o, 0, .73 * st.s[2]);
      try_(dx, dv, st.y, 1.85, {p: [dx, st.y + 1.12, dv], text: st.open ? 'Close stall' : 'Open stall', do: () => this.toggleStall(st)});
    }
    if (w.f === 0 && this.xavlon.present) {
      try_(this.xavlon.x, this.xavlon.v, w.y, 1.65, {p: [this.xavlon.x, this.xavlon.y + .14, this.xavlon.v], text: 'Press pump', do: () => this.pressXavlon()});
    }
  },
  nightStallOffer(w, at) {
    if (!Own.place?.stalls || this.on || Trap.hide) return null;
    if (w.f === 0 && this.xavlon.present && at(this.xavlon.x, this.xavlon.v, 1.65, .9)) {
      return {p: [this.xavlon.x, this.xavlon.y + .14, this.xavlon.v], text: 'Press pump', do: () => this.pressXavlon()};
    }
    for (const st of Own.place.stalls) {
      if (st.f !== w.f || st.forcedClosed) continue;
      const [dx, dv] = local(st.o, 0, .73 * st.s[2]);
      if (at(dx, dv, 1.85, .95)) return {p: [dx, st.y + 1.12, dv], text: st.open ? 'Close stall' : 'Open stall', do: () => this.toggleStall(st)};
    }
    return null;
  },
  drawXavlon(r, w) {
    if (!Own.on || !w || w.f !== 0) return;
    if (!this.xavlon.rolled) this.rollXavlon();
    const x = this.xavlon;
    if (!x.present || hypot(x.x - w.x, x.v - w.v) > 10) return;
    const dip = .018 * x.pumped;
    r.rise = 0;
    // Low-poly cel-shaded white bottle, rounded shoulder, orange ribbed collar & curved pump nozzle
    r.cube(x.x, x.y, x.v, .118, .155, .062, 0, [.95, .95, .94]);
    r.orb(x.x, x.y + .155, x.v, .060, .032, [.95, .95, .94], .034, 0);
    r.bar([x.x, x.y + .178, x.v], [x.x, x.y + .216, x.v], .023, [.92, .36, .10], .022);
    r.bar([x.x, x.y + .216, x.v], [x.x, x.y + .246 - dip, x.v], .014, [.92, .36, .10], .013);
    r.bar([x.x, x.y + .246 - dip, x.v], [x.x, x.y + .246 - dip, x.v - .054], .010, [.96, .40, .12], .007);
    // Crisp cyan/orange cross decal labeled "Xavlon" (no real brand trademark)
    if (r.quad && r.gl && r.lit?.u && typeof Bag !== 'undefined' && Bag.decalTex) {
      const gl = r.gl, {u} = r.lit;
      const tex = Bag.decalTex('xavlonLabel', gl, (g, cw, ch) => {
        g.clearRect(0, 0, cw, ch);
        g.fillStyle = '#00a4e0';
        g.fillRect(16, 16, cw - 32, ch - 32);
        g.fillStyle = '#38b55d';
        g.beginPath(); g.arc(46, ch * .52, 58, 0, PI * 2); g.fill();
        g.fillStyle = '#00a4e0';
        g.beginPath(); g.arc(68, ch * .52, 48, 0, PI * 2); g.fill();
        g.fillStyle = '#ffffff';
        g.fillRect(cw * .38, ch * .18, cw * .24, ch * .52);
        g.fillRect(cw * .20, ch * .34, cw * .60, ch * .20);
        g.fillStyle = '#ef5b1b';
        g.fillRect(cw * .40, ch * .20, cw * .20, ch * .48);
        g.fillRect(cw * .22, ch * .36, cw * .56, ch * .16);
        g.fillStyle = '#ffffff'; g.textAlign = 'center';
        g.font = '800 38px Hind,sans-serif';
        g.fillText('Xavlon', cw / 2, ch * .49);
        g.font = '700 20px Hind,sans-serif';
        g.fillText('HANDWASH', cw / 2, ch * .82);
      });
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.uniformMatrix4fv(u.model, false, matrixOf(x.x, x.y + .078, x.v - .032, PI, 0, 0, [.092, .112, 1]));
      gl.uniform3f(u.stretch, 1, 1, 1); gl.uniform4f(u.paint, 0, 0, 0, 0);
      gl.bindVertexArray(r.quad.vao); gl.drawArrays(gl.TRIANGLES, 0, r.quad.n);
      gl.bindTexture(gl.TEXTURE_2D, r.sheet);
    }
  },
  /** Midnight wet bare footprints leading inward inside dirty washroom stalls (f = 0, 1). */
  drawWetPrints(r, w) {
    if (!Own.on || !Haunt.on || !w || (w.f !== 0 && w.f !== 1)) return;
    if (hypot(w.x + 15.0, w.v - 18.2) > 9.5) return;
    const baseY = (Own.place ? Own.place.ground(-14.2, 19.0, Own.ys[w.f] + .6) : Own.ys[w.f]) + .009;
    const dark = [.10, .12, .12];
    r.rise = 0;
    const stalls = w.f === 0 ? [[-14.2, 18.25], [-15.65, 18.25]] : [[-12.75, 18.25], [-17.95, 16.70]];
    for (const [sx, sv] of stalls) {
      for (let i = 0; i < 4; i++) {
        const side = i % 2 ? .085 : -.085, pv = sv + i * .26;
        // Heel + sole + faint toes, pointing strictly INWARD (+v) toward back wall
        r.orb(sx + side, baseY, pv, .026, .0025, dark, .034, 0);
        r.orb(sx + side, baseY, pv + .075, .032, .0025, dark, .048, 0);
      }
    }
  },
  draw(r) {
    if (this.inside) return; const wNow = (typeof Haunt !== 'undefined' && Haunt.w) || (typeof App !== 'undefined' && App.you); if (wNow) { this.drawXavlon(r, wNow); this.drawWetPrints(r, wNow); } const q = this.fresh, gl = r.gl, cam = r.cam; if (q && this.gl === gl && cam) { const {u} = this.p, old = gl.getParameter(gl.TEXTURE_BINDING_2D); gl.useProgram(this.p.p); gl.uniformMatrix4fv(u.vp, false, cam.vp); gl.uniform3f(u.at, q.m[0], q.lo, -q.m[1]); const yaw = atan2(...q.n); gl.uniform3f(u.side, cos(yaw), 0, sin(yaw)); gl.uniform2f(u.size, q.w, q.hi - q.lo); gl.uniform1i(u.pic, 0); if (u.clean) gl.uniform1f(u.clean, q.f === 2 ? 1 : 0); gl.bindTexture(gl.TEXTURE_2D, this.tex); const ink = r.ink?.ok && r.ink; if (ink) ink.shapes(false); gl.bindVertexArray(this.vao); gl.drawArrays(gl.TRIANGLES, 0, 6); if (ink) ink.shapes(true); gl.bindTexture(gl.TEXTURE_2D, old); gl.useProgram(r.lit.p); gl.bindVertexArray(null); }
    const s = this.on; if (!s) return; if (Trap.has && !s.day && !s.over) { const [kx, kv] = local(s.q.o, .215 * scaleOf(s.q.o)[0], .13); Trap.gold(r, {x: kx, v: kv, y: s.q.y + .868, h: s.h + .6}); } r.rise = 0; const p = s.tap || s.q.tap, y = s.q.y, k = sm((s.t - (s.day ? .35 : .2)) / .45), clean = s.day ? (s.bleeding ? sm((s.t - 1.4) / 2.2) : 1) : sm((s.t - 1.5) / 8), col = s.day ? [mix(.52, .62, clean), mix(.38, .72, clean), mix(.40, .78, clean)] : [mix(.20, .62, clean), mix(.035, .70, clean), mix(.030, .72, clean)]; if (k < .05) return; const j = i => .0022 * sin(this.t * 31 + i * 2.1); let was = [p[0], y + .955, p[1]]; for (let i = 1; i <= 4; i++) { const n = [p[0] + j(i), y + mix(.955, .842, i / 4), p[1] + j(i + 3)]; r.bar(was, n, .0075 * k, [.70, .78, .80]); was = n; } // the water, and what it takes along
    const [bx, bv, b1, b2, turn] = s.bowl || s.q.bowl; r.orb(bx, y + .838, bv, b1 * k, .0045, col, b2 * k, turn); for (let i = 0; i < 6; i++) { const a = i * 2.4 + this.t * 5, l = .015 + .045 * ((this.t * 1.7 + i * .37) % 1); r.orb(p[0] + l * cos(a), y + .846, p[1] + l * sin(a), .006, .004, col.map(c => min(1, c * 1.25 + .05))); }
  },
};
