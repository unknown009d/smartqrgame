'use strict';
// Where the cricket players come from and where they go afterwards: some together, some alone, out of the Academic building and from behind its corner, down the road from the boys' hostel, from the Admin building and along the road
// (the owner, 1 January 2027). Nobody appears where the player can see it: of every way they take the nearest point that is out of sight. Over the little drain they jump.
// q.road: what is still before them, [x, v, jump?] on the campus. While it lasts run() (cricket.js) leads them along it, whoever sends them. q.by: which way, they go home by the same one.
const CricketWays = {
  WAYS: { // from far away to the ground; a 1 behind a point: they jump to it
    acad: [[73.5, -16.5], [73.5, -22], [76.5, -27.5], [79.6, -33], [85, -37], [98, -39]], path: [[73.5, -16.5], [73.5, -22], [78, -28.6], [90, -29.2], [107.4, -29.4], [107.8, -30.6], [108.4, -33.3, 1], [114, -38]],
    corner: [[104, 4], [104, -10], [104, -24], [105.6, -29.4], [106, -30.6], [106.8, -33.3, 1], [112, -38]], hostel: [[151.2, 10], [152, 0], [151, -9], [147.2, -16.4], [143.9, -23.8], [143.2, -25.8, 1], [141, -31], [134, -38]],
    admin: [[56, -38.6], [66, -36.5], [74, -36.5], [79, -40.5], [92, -40], [100, -40]], west: [[79, -52], [81, -56], [86, -58.5], [100, -59], [106, -55], [112, -48]], east: [[154, -63.4], [148, -61.5], [140, -60.5], [131, -59], [127, -54], [124, -46]],
  },
  /** Who comes with whom, and by which way. l: everybody who isn't there yet. */
  packs(l) {
    const mix_ = a => { for (let i = a.length - 1; i > 0; i--) { const j = floor(random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }, sirs = l.filter(q => q.can?.sir), kids = mix_(l.filter(q => !q.can?.sir && q !== Folk.by.Pintu)), P = l.find(q => q === Folk.by.Pintu), out = [];
    while (sirs.length) out.push({men: sirs.splice(0, random() < .7 ? 2 : 1), by: random() < .6 ? 'acad' : 'path'}); if (out[1]?.by === out[0]?.by && out[1]) out[1].by = 'corner';
    const ways = mix_(['hostel', 'corner', 'path', 'acad', 'west', 'east', 'admin'].filter(k => !out.some(z => z.by === k))); let first = true;
    while (kids.length) { const n = first ? min(kids.length, 2 + floor(random() * 2)) : random() < .35 ? 2 : 1, by = first ? 'hostel' : ways.find(k => k !== 'hostel') || 'path'; ways.splice(ways.indexOf(by), 1); out.push({men: kids.splice(0, n), by}); first = false; }
    if (P) out.push({men: [P], by: 'admin', real: true}); return out;
  },
  /** Everybody sets off. Four are there within a quarter of a minute, so that it can begin; the others when they come. */
  sets(l, w) {
    const new_ = l.filter(q => q.fresh_); for (const q of l) q.fresh_ = false; if (!new_.length) return; let n = l.length - new_.length;
    const used = new Set(); for (const p of this.packs(new_)) {
      let way = this.unseen(this.WAYS[p.by], w, p.real && p.men[0].was_); if (!way) for (const k of ['hostel', 'corner', 'acad', 'path', 'east', 'admin', 'west'].map(k => [random() + (used.has(k) ? 1 : 0), k]).sort((a, b) => a[0] - b[0]).map(z => z[1])) if (way = this.unseen(this.WAYS[k], w)) { p.by = k; break; } way ||= this.WAYS.corner; used.add(p.by); if (way.length < 2) continue; /* he stands on the ground already */ const len = this.long(way), soon = n < 4, pace = cl(len / (soon ? 11 + 6 * random() : 19 + 14 * random()), 1.3, soon ? 4.6 : 3); n += p.men.length;
      p.men.forEach((q, i) => { const [s, b] = [[0, 0], [.95, .5], [-.8, 1.1], [.2, 2]][i] || [0, 2.6]; q.by = p.by; q.road = way.slice(1).map(z => [...z]); q.road.pace = pace * (1 + .03 * i); const [x, v] = way[0], [c, d] = way[1], h = atan2(c - x, d - v); Object.assign(q, {x: x + s * cos(h) - b * sin(h), v: v - s * sin(h) - b * cos(h), h, side_: s}); q.y = this.ground(q.x, q.v); });
    }
  },
  long: way => way.reduce((t, p, i) => i ? t + hypot(p[0] - way[i - 1][0], p[1] - way[i - 1][1]) : 0, 0),
  /** The way from the last point on it that the player doesn't see. from: where Pintu really is, if that is outside. */
  unseen(way, w, from) {
    if (from) return [from, ...way.filter(p => hypot(p[0] - 115, p[1] + 40) < hypot(from[0] - 115, from[1] + 40) - 4)]; const fine = [way[0]];
    for (let i = 1; i < way.length; i++) { const [a, b] = way[i - 1], p = way[i], n = p[2] ? 1 : Math.ceil(hypot(p[0] - a, p[1] - b) / 4); for (let j = 1; j <= n; j++) fine.push(j === n ? p : [mix(a, p[0], j / n), mix(b, p[1], j / n)]); }
    const l = fine.map((p, i) => i).filter(i => i < fine.length - 1 && !fine[i][2]).reverse(), far = i => this.near({x: fine[i][0], v: fine[i][1]}, [6, 0]), behind = ([x, v]) => hypot(x - w.x, v - w.v) > 9 && Folk.blocked(w, x, v, this.ground(x, v));
    const i = l.find(i => far(i) > 26 && behind(fine[i]) && (!i || behind(fine[i - 1]))) ?? l.find(i => far(i) > 36 && !this.shows(w, ...fine[i])); return i === undefined ? null : fine.slice(i); // round a corner if there is one, else far behind their back
  },
  /** Would the player see somebody who stands there? */
  shows(w, x, v) { const dx = x - w.x, dv = v - w.v, d = hypot(dx, dv); if (d < 9) return true; if (d > 75 || (dx * sin(w.h) + dv * cos(w.h)) / d < .25) return false; return !Folk.blocked(w, x, v, this.ground(x, v)); },
  /** One step along the road. False when there's none left. */
  along(q, T) {
    const r = q.road; if (!r) return false; const p = r[0]; if (!p) { q.road = null; return false; }
    if (p[2]) { const j = q.jump_ ||= {x: q.x, y: q.y, v: q.v, t: 0, to: this.ground(p[0], p[1]), long: max(.42, hypot(p[0] - q.x, p[1] - q.v) / 3.9)}; j.t += T; const u = cl(j.t / j.long); q.x = mix(j.x, p[0], u); q.v = mix(j.v, p[1], u); q.y = mix(j.y, j.to, u) + .34 * sin(PI * u); q.h = ang(q.h + cl(ang(atan2(p[0] - j.x, p[1] - j.v) - q.h), -6 * T, 6 * T)); q.go = .9; if (u >= 1) { q.jump_ = null; r.shift(); } return true; }
    const n = r[1], [dx, dv] = n ? [n[0] - p[0], n[1] - p[1]] : [0, 0], l = hypot(dx, dv) || 1, s = n && !n[2] && l > 3 ? q.side_ || 0 : 0; q.road = null; /* side by side, but one after the other where they jump */
    if (this.run(q, p[0] + dv / l * s, p[1] - dx / l * s, r.pace || this.stroll(q), T, n ? n[2] ? .3 : 1.3 : 2)) r.shift(); q.road = r.length ? r : null; return true;
  },
  /** Home, by the way they came. */
  homeward(q) {
    const way = this.WAYS[q.by] || this.WAYS[q.by = ['hostel', 'path', 'corner'][floor(random() * 3)]], l = [...way].reverse(), r = l.map(([x, v], i) => i && l[i - 1][2] ? [x, v, 1] : [x, v]); q.jump_ = null; q.road = r; q.road.pace = this.stroll(q);
  },
};
Object.defineProperties(Cricket, Object.getOwnPropertyDescriptors(CricketWays));
