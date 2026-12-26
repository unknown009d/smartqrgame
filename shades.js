'use strict';
// The ones who still walk about after midnight. One can't see them: only the phone's camera can, while its detector is on.
// Now and then one shows without it, for a moment, and is gone.
const Shades = {
  list: [], next: 4, bare: 50, told: false,
  clear() { this.list = []; this.next = 4 + 5 * random(); this.bare = 40 + 35 * random(); },
  /** Is the phone looking? */
  get looking() { return App.camera && App.detect && App.phase !== 'home'; },
  tick(dt, w, free) {
    if (free && this.list.length < 2 && (this.next -= dt) <= 0) { this.next = 5 + 9 * random(); this.come(w); }
    if (free && (this.bare -= dt) <= 0) this.bare = this.show(w) ? 45 + 50 * random() : 4;
    for (const s of this.list) {
      s.age += dt; if (!free) s.life = min(s.life, s.age); s.k = cl(s.k + (s.age < s.life ? dt / 1.6 : -dt / 1.1)); const d = hypot(s.x - w.x, s.v - w.v), e = abs(ang(atan2(s.x - w.x, s.v - w.v) - w.h)), seen = this.looking && d < 16 && e < .6; s.seen = cl(s.seen + (seen ? dt / .7 : -dt / .5));
      if (s.naked !== undefined && (s.naked += dt) > s.stay) { s.naked = undefined; s.life = min(s.life, s.age); }
      // Looked at for a while, some of them stop and slowly turn round
      s.watched = seen && s.seen > .9 ? s.watched + dt : max(0, s.watched - dt); if (s.watched > 1.8 && !s.turned) { s.turned = true; if (random() < .6) s.stop = 5; } s.stop = max(0, s.stop - dt); const to = s.stop > 0 ? atan2(w.x - s.x, w.v - s.v) : s.way;
      s.h = ang(s.h + cl(ang(to - s.h) * .9, -.9, .9) * dt); s.go += ((s.stop > 0 ? 0 : s.pace) - s.go) * min(1, dt * .9); s.x += sin(s.way) * s.go * dt; s.v += cos(s.way) * s.go * dt; const y = Haunt.floorY(s.x, s.v, {y: s.y}); if (abs(y - s.y) < .8) s.y += (y - s.y) * min(1, dt * 3); s.lean = .05 * s.go / .5 + .025 * sin(s.age * .8 + s.kind * 2);
      if (d < 1.3 && s.age < s.life) { s.life = s.age; Night.whisper(s.x, s.v); }
    }
    this.list = this.list.filter(s => s.k > 0 || s.age < s.life);
  },
  make(x, v, w, way) { const s = {id: 'shade' + performance.now(), x, v, y: Haunt.floorY(x, v, w), h: way, way, kind: floor(random() * 3), size: .95 + .13 * random(), pace: .34 + .2 * random(), go: .3, k: 0, seen: 0, watched: 0, stop: 0, age: 0, life: 18 + 16 * random()}; this.list.push(s); return s; },
  /** Somewhere near, to pass by not far from the walker. Walls don't stop them. */
  come(w) {
    const in_ = indoors(w.x, w.v); for (let i = 0; i < 40; i++) { const h = w.h + (random() < .65 ? rnd(-.8, .8) : rnd(-PI, PI)), d = in_ ? rnd(3.5, 9) : rnd(6, 13), x = w.x + sin(h) * d, v = w.v + cos(h) * d; if (in_ && (!indoors(x, v) || i < 25 && room(w.x, w.v, h, d) < d - .3) || !roomFor(x, v, .3) || abs(Haunt.floorY(x, v, w) - w.y) > .3) continue; const a = random() * 6.28, r = rnd(1.6, 3.4); return this.make(x, v, w, atan2(w.x + sin(a) * r - x, w.v + cos(a) * r - v)); } return null;
  },
  /** One of them without the phone: there, and gone. */
  show(w) {
    let s = this.list.find(s => { const d = hypot(s.x - w.x, s.v - w.v); return s.k > .8 && d > 3.5 && d < 12 && abs(ang(atan2(s.x - w.x, s.v - w.v) - w.h)) < .5 && Haunt.sees(w, s); });
    if (!s) for (let i = 0; i < 24 && !s; i++) { const h = w.h + rnd(-.45, .45), far = room(w.x, w.v, h, 11) - .6; if (far < 3.6) continue; const d = rnd(3.6, far), x = w.x + sin(h) * d, v = w.v + cos(h) * d; if (roomFor(x, v, .3) && abs(Haunt.floorY(x, v, w) - w.y) < .3) { s = this.make(x, v, w, h + (random() < .5 ? 1.5 : -1.5)); s.k = 1; } } if (!s) return false;
    s.naked = 0; s.stay = 1.5 + 1.3 * random(); s.life = max(s.life, s.age + s.stay + .1); Night.whisper(s.x, s.v); return true;
  },
  /** What the detector makes out, whether anyone looks or not. */
  things(f) { return this.list.filter(s => s.k > .5).map(s => ({kind: 'ghost', id: s.id, x: s.x, v: s.v, y: s.y, top: 1.75, f})); },
  /** [lens]: is this the phone's picture? */
  draw(r, lens) { for (const s of this.list) { const n = s.naked === undefined ? 0 : sm(s.naked / .45) * sm((s.stay - s.naked) / .5) * .8, k = sm(s.k) * max(lens ? sm(s.seen) : 0, n); if (k < .01) continue; r.rise = s.y; Her.ghost(r, s, k); } },
};
