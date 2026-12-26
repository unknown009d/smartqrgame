'use strict';
// The walk, the two pictures, the map, and the guided tours.
{
const $ = i => document.getElementById(i);
const stage = $('stage'), glass = $('glass'), g = glass.getContext('2d'), mapC = $('map'), mg = mapC.getContext('2d');
const you = {x: 6.2, v: -60.2, h: 0, gait: 0, go: 0, path: null, pace: 1.25, cane: true, phone: true, shirt: [.96, .66, .22], legs: [.15, .24, .29], y: 0, f: 0};
App.you = you; App.reset();

// ---- Others on the campus ----
const people = [
  {id: 'desk', x: -5.7, v: 17.95, h: PI, shirt: [.75, .32, .35]}, {id: 'reader', x: 13.9, v: 11.8, h: -PI / 2, shirt: [.30, .55, .52]},
  {id: 'a', x: 11.8, v: -33.4, h: 0, to: [[11.8, -33.6], [42, -39.6]], shirt: [.85, .62, .25]}, {id: 'b', x: -8, v: -20.4, h: 1.3, shirt: [.32, .50, .72]}, {id: 'c', x: -6.9, v: -20.1, h: -1.8, shirt: [.84, .84, .80], skin: [.52, .36, .27]},
  {id: 'd', x: 10.4, v: -56, h: 0, to: [[9.6, -56], [10.9, -41]], shirt: [.55, .30, .50]}, {id: 'e', x: -11.4, v: 7.6, h: PI / 2, shirt: [.40, .60, .35]},
].map((p, i) => ({kind: 'person', gait: i, go: 0, ...p}));
let props = [], fences = [];
const setFences = () => { fences = EDGES.filter(e => e.closed && e.kind < 3).map(e => { const a = NODES[e.a], b = NODES[e.b]; return {x: (a.x + b.x) / 2, v: (a.v + b.v) / 2, h: atan2(b.x - a.x, b.v - a.v), f: a.f ?? 0, y: Own.on ? Own.ys[a.f] : 0}; }); };
const things = () => [...(Haunt.on ? Haunt.things() : people), ...props, ...(Own.on ? Own.ahead(you).filter(q => !(Haunt.on && q.kind === 'person')) : [])].filter(sameFloor), level = q => abs((q.y ?? 0) - you.y) < 1;
function put(kind) { let d = 3; while (d > 1 && !roomFor(you.x + sin(you.h) * d, you.v + cos(you.h) * d, .3)) d -= .1; props.push({kind, id: 'p' + performance.now(), x: you.x + sin(you.h) * d, v: you.v + cos(you.h) * d, h: kind === 'person' ? you.h : you.h + .2, y: you.y, f: you.f, gait: 0, go: 0, shirt: [.80, .45, .22]}); }

// ---- Walking ----
const held = new Set(); let turned = 0, moved = 0, time = 0, fast = false, spin = 0;
const near = (x, v) => { for (const l of Haunt.on ? [props] : [people, props]) for (const q of l) if (level(q) && hypot(q.x - x, q.v - v) < (q.kind === 'person' ? .5 : .42)) return true; for (const f of fences) if (level(f)) for (const l of [-1, -.5, 0, .5, 1]) if (hypot(f.x + l * cos(f.h) - x, f.v - l * sin(f.h) - v) < .4) return true; return false; };
const free = (x, v) => roomFor(x, v) && (!near(x, v) || near(you.x, you.v));
/** So far that way, sliding along whatever is in the way instead of stopping dead. */
let sideways = 1;
function step(dx, dv) {
  const x0 = you.x, v0 = you.v, n = Math.ceil(hypot(dx, dv) / .03) || 1; dx /= n; dv /= n;
  for (let i = 0; i < n; i++) for (const a of [0, 15, 30, 45, 60, 75]) { let ok = false; for (const s of a ? [sideways, -sideways] : [1]) { const c = cos(a * RAD), q = s * sin(a * RAD), x = you.x + (dx * c + dv * q) * c, v = you.v + (dv * c - dx * q) * c; if (free(x, v)) { you.x = x; you.v = v; if (a) sideways = s; ok = true; break; } } if (ok) break; }
  return [you.x - x0, you.v - v0];
}
const vel = {x: 0, v: 0}, mouse = {x: 0, y: 0};
function walk(dt) {
  const h0 = you.h; moved = 0; const k = (...n) => n.some(q => held.has(q)) ? 1 : 0;
  const f = k('w', 'arrowup', 'fwd') - k('s', 'arrowdown', 'bck'), r = k('d') - k('a'), turn = k('arrowright', 'rgt') - k('arrowleft', 'lft');
  if (f || r || turn || mouse.x || soft && edge) { you.path = null; you.turnTo = undefined; }
  const round_ = turn + (soft ? edge * 1.3 : 0); spin += (round_ * 1.8 - spin) * min(1, dt * (round_ ? 7 : 12)); you.h = ang(you.h + spin * dt + mouse.x); eyeTilt = cl(eyeTilt + mouse.y, -1, 1.15); mouse.x = mouse.y = 0;
  let wx = 0, wv = 0, quick = f || r ? 8 : 10;
  if (you.path) {
    const [tx, tv, slow = 1] = you.path[0], dx = tx - you.x, dv = tv - you.v, d = hypot(dx, dv), e = ang(atan2(dx, dv) - you.h);
    if (d < (you.path.length > 1 ? .3 : .12)) { you.path.shift(); if (!you.path.length) { you.path = null; if (you.face !== undefined) { you.turnTo = you.face; you.face = undefined; } } }
    else { you.h = ang(you.h + cl(e * 3.4, -2, 2) * dt); const s = you.pace * slow * (tour && App.camera && App.visit ? .4 : 1) * cl(1.25 - abs(e) * 1.5, abs(e) > 1 ? 0 : .12) * min(1, .35 + d); wx = sin(you.h) * s; wv = cos(you.h) * s; quick = 30; }
  } else if (you.turnTo !== undefined) { const e = ang(you.turnTo - you.h); you.h = ang(you.h + cl(e * 3, -1.8, 1.8) * dt); if (abs(e) < .02) you.turnTo = undefined; }
  else if (f || r) { const s = (fast ? 2.7 : raised() ? 1.2 : 1.45) * (f < 0 ? .7 : 1) / hypot(f, r), a = sin(you.h), b = cos(you.h); wx = (a * f + b * r) * s; wv = (b * f - a * r) * s; }
  { const q = 1 - exp(-dt * quick); vel.x += (wx - vel.x) * q; vel.v += (wv - vel.v) * q; }
  const want = hypot(vel.x, vel.v) * dt; let gone = 0;
  if (want > 2e-5) {
    const [x, v] = step(vel.x * dt, vel.v * dt); gone = hypot(x, v); moved = x * sin(you.h) + v * cos(you.h);
    if (gone < want * .3 && f > 0) App.bump(); if (gone < want * .6) { const q = min(1, dt * 14); vel.x += (x / dt - vel.x) * q; vel.v += (v / dt - vel.v) * q; }
    you.stuck = you.path && gone < want * .2 ? (you.stuck || 0) + dt : 0; if (you.stuck > 1.6) { you.path = null; you.stuck = 0; }
  }
  you.gait += gone; you.go += (min(1, gone / dt / 1.1) - you.go) * min(1, dt * 9); turned = ang(you.h - h0);
  // Passers-by walk to and fro, and step round whoever comes towards them
  for (const p of people) if (p.to) {
    const [a, b] = p.to, t = p.back ? a : b, dx = t[0] - p.x, dv = t[1] - p.v, d = hypot(dx, dv), to = atan2(dx, dv), yx = level(p) ? you.x - p.x : 99, yv = you.v - p.v, f = yx * sin(to) + yv * cos(to), l = yx * cos(to) - yv * sin(to), meet = f > -.2 && f < 2.6 && abs(l) < .85; if (d < .3) p.back = !p.back;
    if (!meet) p.side = 0; else p.side ||= l > .1 ? -1 : 1; const s = meet && hypot(yx, yv) < .6 ? .45 : 1.05, q = 1 - exp(-dt * 4);
    p.h = ang(p.h + cl(ang(to + (meet ? p.side * (f > .9 ? .6 : 1.35) : 0) - p.h), -2.8 * dt, 2.8 * dt)); const x = p.x + sin(p.h) * s * dt, v = p.v + cos(p.h) * s * dt, n = level(p) ? hypot(x - you.x, v - you.v) : 99, ok = n > .52 || n > hypot(yx, yv); if (ok) { p.x = x; p.v = v; p.gait += s * dt; } p.go += ((ok ? s : 0) - p.go) * q;
  }
}
/** Along the app's route, from where they are. [slow]: how fast near which point. */
function followRoute(slow = {}) { const w = App.way; if (!w) return; const l = App.leg(), a = NODES[l.a], x = you.x - a.x, v = you.v - a.v, along = x * sin(l.dir) + v * cos(l.dir), beside = abs(x * cos(l.dir) - v * sin(l.dir)); you.path = w.slice(App.at + (along < .5 && beside > .5 ? 0 : 1)).map(n => [NODES[n].x, NODES[n].v, slow[n] ?? 1]); }
const goHere = (x, v) => { const p = findWalk(you.x, you.v, x, v); if (p?.length) { you.path = p; you.turnTo = undefined; } return !!p; };
/** The camera reads codes that are close and anywhere in its picture, which is wider than what the screen shows. */
function readCodes() {
  if (App.phase === 'home') return;
  for (const c of CODES) {
    if (!sameFloor(c) || Own.on && abs(you.y - Own.level(you)) > .3) continue; const dx = c.x - you.x, dv = c.v - you.v, d = hypot(dx, dv), e = abs(ang(atan2(dx, dv) - you.h)), s = App.seen;
    if (d > 3.4) { delete s[c.node]; continue; } if (s[c.node] || d > 2.5 || d < .2 || e > 44 * RAD || room(you.x, you.v, atan2(dx, dv), d) < d - .2) continue;
    s[c.node] = true; App.code(c, hypot(NODES[c.node].x - you.x, NODES[c.node].v - you.v));
  }
}

// ---- The stage ----
let R, view = 'eyes', orbit = {yaw: 0, tilt: .42, far: 11}, camYaw = 0, eyeTilt = 0, stageCam = null, W = 1, H = 1, dpr = 1, roof = 1, camK = 0, phoneCam = null, PW_ = 1, PH_ = 1;
const at = {x: you.x, v: you.v};
// Wind in the grass, and leaves on it. Nothing of what the app shows is out here: that's on the phone.
let ambientAt = 9, mist = .013; const wind = [.75, -.55, 0], motes = Array.from({length: 34}, () => [random(), random(), random(), random()]);
function blow(dt) { wind[2] += dt; }
const LEAVES = [[.62, .56, .20], [.46, .56, .20], [.74, .50, .18], [.60, .36, .20], [.86, .36, .20]];
/** By day a few leaves tumble along with the wind, in gusts; after dark fireflies wander about and glow now and then. */
function ambient(out) {
  const t = wind[2], m = (a, b) => ((a % b) + b) % b; if (indoors(at.x, at.v)) return out; const sky = Sky.now(), dark_ = sky.f[1], K = sky.K, lit = [0, 1, 2].map(i => K[21 + i] * .75 + K[15 + i] * .45), near = (u, B) => min(1, 5 * min(u, B - u) / B);
  motes.forEach(([a, b, c, d], i) => {
    if (i < 22) { // a leaf: it falls slowly, slides from side to side and turns as it does
      if (i > (21 - 12 * dark_) * (1 - .75 * Weather.v[2])) return; const B = ambientAt * 1.3, go = t * (.45 + .5 * d) + .9 * sin(t * .31) + .4 * sin(t * .83 + 1), sway = t * (1.1 + .8 * c) + a * 40, u = m(a * B + wind[0] * go * 1.5 + .22 * sin(sway) - at.x, B), w = m(b * B + wind[1] * go * 1.5 + .22 * cos(sway * .8) + at.v, B), x = at.x - B / 2 + u, z = -at.v - B / 2 + w, h = m(c - t * (.035 + .03 * d), 1); if (indoors(x, -z)) return;
      const k = near(u, B) * near(w, B) * min(1, 9 * min(h, 1 - h)), col = LEAVES[i % 5]; if (k > .02) out.push(x, you.y + .04 + 2.7 * h + .07 * sin(sway * 2), z, (.05 + .035 * b) * k, ...col.map((q, n) => q * lit[n]), 2 + m(sway * 1.3 + 2.2 * sin(sway * .6), 628.3185));
    } else if (dark_ > .5 && Weather.v[2] < .4) {
      const B = 15, w = .22 + .2 * d, s = i * 7.3, x0 = m(a * B + 1.4 * sin(t * w + s) + .5 * sin(t * w * 2.7 + s * 2) - at.x, B), z0 = m(b * B + 1.4 * cos(t * w * .8 + s) + .5 * sin(t * w * 2.1 + s) + at.v, B), x = at.x - B / 2 + x0, z = -at.v - B / 2 + z0, on = sm((sin(t * (.9 + .7 * c) + s) - .1) / .8) * near(x0, B) * near(z0, B) * (dark_ * 2 - 1); if (on < .02 || indoors(x, -z)) return;
      const y = you.y + .35 + 1.3 * c + .25 * sin(t * w * 1.9 + s); out.push(x, y, z, .16, .62, .85, .25, -.42 * on, x, y, z, .014, 1, .97, .62, .95 * on);
    }
  }); return out;
}
function fit() {
  dpr = min(1.75, devicePixelRatio || 1); W = max(2, stage.clientWidth * dpr | 0); H = max(2, stage.clientHeight * dpr | 0); if (stage.width !== W || stage.height !== H) { stage.width = W; stage.height = H; }
  const size = (c, d) => { const w = max(2, c.clientWidth * d | 0), h = max(2, c.clientHeight * d | 0); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } }, d = min(2, devicePixelRatio || 1); size(glass, d); PW_ = glass.width; PH_ = glass.height; size(mapC, d);
  if (R && phoneCam) { drawPhone(); drawStage(0); drawMap(); }
}
/** Straight ahead is where the phone is held; with the walker in the picture, it's left of the phone. */
function middle() { return innerWidth <= 900 ? 0 : view === 'eyes' ? (raised() ? 0 : .16) : -.12; }
let mid = 0;
function crowd(r, withYou) { const on = q => { r.rise = q.y ?? 0; return r; }; if (Haunt.on) Haunt.draw(r); else for (const p of people) on(p).person(p); for (const p of props) on(p)[p.kind](p); for (const f of fences) on(f).barricade(f); if (withYou) on(you).person(you); on(you); }
const titled = () => document.body.classList.contains('title'), asEyes = () => view === 'eyes' && !titled();
/** What they see. When a code has just been read on a tour, they look at it for a moment. */
let dip = 0, near_ = 0; const eyes = () => Den.ride ? Renderer.camera(you.x, Den.ride.y, you.v, you.h + (Den.ride.turn || 0), Den.ride.pitch, 70 * RAD, W / H, 0, 0, .05, Own.on ? 420 : 260) : Renderer.camera(you.x + sin(you.h) * .08, 1.62 + .018 * abs(cos(you.gait * PI / .72)) * you.go, you.v + cos(you.h) * .08, you.h + (asWindow() ? aim : 0), mix(.13, .06, near_) + eyeTilt + dip + Haunt.nod, mix(66, 58, near_) * RAD, W / H, mid, 0, .06, Own.on ? 420 : 260);
/** The phone is a window on what's behind it: its screen's corners, in the stage's picture. */
let pane = null; const asWindow = () => asEyes() && innerWidth > 900 && pane, corners = [...document.querySelectorAll('#screen>u')];
/** Before anything is drawn, so that both pictures are of the same moment. */
function settle(dt) { mid += (middle() - mid) * min(1, dt * 9); near_ += ((raised() && asEyes() && innerWidth > 900 ? 1 : 0) - near_) * min(1, dt * 9); }
function measure() { const s = stage.getBoundingClientRect(); pane = corners.map(c => { const r = c.getBoundingClientRect(); return [(r.left - s.left) / s.width * 2 - 1, 1 - (r.top - s.top) / s.height * 2]; }); }
function drawStage(dt) {
  Haunt.view = asEyes() ? 'eyes' : '';
  Haunt.aim(asEyes() ? eyes() : Renderer.camera(you.x, 1.3, you.v, you.h, .15, 1, 1), you.y, dt);
  const near = min(1, dt * 5); at.x += (you.x - at.x) * near; at.v += (you.v - at.v) * near;  const aspect = W / H;
  if (!Own.on) { const d = max(-14.4 - at.x, at.x - 16, -at.v, at.v - 18.5); roof = cl(roof + (view === 'follow' && d > 12 ? dt : -dt) / .7); }
  ambientAt = view === 'eyes' ? 9 : 16; if (asEyes()) { stageCam = eyes(); R.draw(stageCam, W, H, {inside: true, full: true, names: false, people: r => { crowd(r, false); if (!Haunt.frozen) r.ownCane(you); }, hide: Haunt.on && Own.on ? Haunt.person : null, dots: ambient([]), wind, mist, lift: you.y}); return; }
  if (titled() && Own.on) { const t = performance.now() / 1000, h = you.h + .12 * sin(t * .05); stageCam = Renderer.camera(you.x - 1.4 * sin(you.h), 1.9 + .2 * sin(t * .07), you.v - 1.4 * cos(you.h), h - (innerWidth > 900 ? .12 : 0), .02, 56 * RAD, aspect, 0, -.06, .06, 420); R.draw(stageCam, W, H, {people: r => crowd(r, false), hide: Haunt.on && Own.on ? Haunt.person : null, dots: ambient([]), wind, mist, lift: you.y}); return; }
  if (titled()) { const t = performance.now() / 1000, k = sin(t * .05); stageCam = Renderer.camera(3.5 + 2.2 * k, 1.9 + .25 * sin(t * .07), -38 + 1.5 * sin(t * .04), -.10 - .03 * k, -.02, 50 * RAD, aspect, innerWidth > 900 ? -.02 : 0, -.12); R.draw(stageCam, W, H, {inside: false, full: true, names: false, people: r => crowd(r, false), hide: Haunt.on && Own.on ? Haunt.person : null, dots: ambient([]), wind, mist: .014}); return; }
  if (view === 'follow') { camYaw += ang(you.h - camYaw) * min(1, dt * 1.3) * (you.go > .2 ? 1 : .35); const yaw = camYaw + orbit.yaw, t = cl(orbit.tilt, .22, 1.45), d = orbit.far; stageCam = Renderer.camera(at.x - sin(yaw) * cos(t) * d, .9 + sin(t) * d, at.v - cos(yaw) * cos(t) * d, yaw, t, 42 * RAD, aspect, mid, -.05); }
  else { const t = 1.38, d = orbit.far * 3.4; stageCam = Renderer.camera(at.x, sin(t) * d, at.v - cos(t) * d, 0, t, 42 * RAD, aspect, mid, 0); }
  if (Own.on) { stageCam.look = [at.x, at.v]; R.draw(stageCam, W, H, {people: r => crowd(r, true), hide: Haunt.on && Own.on ? Haunt.person : null, dots: ambient([]), wind, mist: view === 'above' ? .001 : .004, lift: you.y, upTo: you.f, open: true}); return; }
  R.draw(stageCam, W, H, {inside: false, full: false, names: true, people: r => crowd(r, true), hide: Haunt.on && Own.on ? Haunt.person : null, dots: ambient([]), roof, wind, mist: view === 'above' ? .002 : .0075});
}
function wayPoint(u) { let i = App.at, l = App.leg(i); u += App.walked; while (l && u > l.m) { u -= l.m; l = App.leg(++i); } if (!l) return null; const a = NODES[l.a], b = NODES[l.b]; return [mix(a.x, b.x, u / l.m), mix(a.v, b.v, u / l.m), l.dir, !l.climb && sameFloor(a)]; }

// ---- The phone's screen ----
function lookPhone(dt) {
  camK = cl(camK + (App.camera && App.phase !== 'home' ? dt : -dt) / .5); const k = sm(camK), c = App.camera && App.visit?.x !== undefined ? App.visit : null, f = min(.3, room(you.x, you.v, you.h, .6) - .15), fov = mix(50, 66, k) * RAD;
  aim += ((c && (tour || !asWindow()) && hypot(c.x - you.x, c.v - you.v) > .7 ? cl(ang(atan2(c.x - you.x, c.v - you.v) - you.h), -.5, .5) : 0) - aim) * min(1, dt * 4);
  { const d = c ? hypot(c.x - you.x, c.v - you.v) : 9; dip += ((c && tour && d > .7 ? cl(atan2(1.62, d) - .17 - eyeTilt, 0, .8) : 0) - dip) * min(1, dt * 3.5); }
  phoneCam = {x: you.x + sin(you.h) * f, v: you.v + cos(you.h) * f, y: mix(1.2, 1.32, k) + .012 * abs(cos(you.gait * PI / .72)) * you.go, yaw: you.h + aim + .012 * sin(you.gait * PI / .72) * you.go, tilt: mix(16.7, 15, k) * RAD, fov, up: fov / 2, across: atan2(Math.tan(fov / 2) * PW_ / PH_, 1), k: camK, win: null};
  if (camK > 0 && asWindow()) {
    const e = eyes(), m = (i, j) => Renderer.towards(e, (pane[i][0] + pane[j][0]) / 2, (pane[i][1] + pane[j][1]) / 2), o = m(0, 2), half = (a, b) => Math.acos(cl(a[0] * b[0] + a[1] * b[1] + a[2] * b[2], -1, 1)) / 2, p = phoneCam, w = {x: e.x, y: e.y, v: e.v, tilt: -Math.asin(o[1]), up: half(m(0, 1), m(2, 3)), across: half(m(0, 3), m(1, 2))}; w.fov = 2 * w.up;
    p.yaw += ang(atan2(o[0], -o[2]) - p.yaw) * k; for (const q in w) p[q] = mix(p[q], w[q], k); p.win = Renderer.through(e, pane);
  }
}
function drawPhone() {
  if (Haunt.frozen && !(Den.s?.act === 'wake' && Den.s.t > 4.4) || Glass.dead) return;
  g.globalAlpha = 1; g.fillStyle = '#060814'; g.fillRect(0, 0, PW_, PH_); if (App.phase === 'home' && App.t - (App.shut ?? -9) > .5) return;
  if (camK > 0) {
    const s = min(1, W / PW_, H / PH_), w = PW_ * s | 0, h = PH_ * s | 0, win = asWindow(), c = win ? Renderer.through(eyes(), pane) : Renderer.camera(phoneCam.x, phoneCam.y, phoneCam.v, phoneCam.yaw, phoneCam.tilt, phoneCam.fov, PW_ / PH_); if (win && phoneCam.win) phoneCam.win = c;
    R.draw(c, w, h, {inside: true, full: true, names: false, people: r => { Haunt.lens = true; crowd(r, false); Haunt.lens = false; if (win) r.ownCane(you); }, hide: Haunt.on && Own.on ? Haunt.person : null, dots: win ? ambient([]) : null, wind, mist, lift: you.y}); g.globalAlpha = sm(camK); g.drawImage(stage, 0, H - h, w, h, 0, 0, PW_, PH_);
    g.globalAlpha = 1; const a = g.createLinearGradient(0, PH_ * .7, 0, PH_); a.addColorStop(0, '#06081400'); a.addColorStop(1, '#060814d0'); g.fillStyle = a; g.fillRect(0, PH_ * .7, PW_, PH_ * .3); boxes(c);
  }
  g.globalAlpha = Haunt.on ? 1 - .88 * max(0, ...Shades.list.map(q => sm(q.seen * q.k))) : 1; Aura.draw(g, PW_, PH_, PW_ / glass.clientWidth); g.globalAlpha = 1; // the orb makes room for whoever the detector has found
}
function boxes(c) {
  const u = PW_ / 340, box = (pts, col, text) => { const q = pts.map(p => Renderer.project(c, ...p)); if (q.some(p => p[2] < .1)) return; const X = q.map(p => (p[0] + 1) / 2 * PW_), Y = q.map(p => (1 - p[1]) / 2 * PH_), x = min(...X), y = min(...Y); g.strokeStyle = col; g.lineWidth = 2 * u; g.strokeRect(x, y, max(...X) - x, max(...Y) - y); g.fillStyle = col; g.font = `600 ${13 * u}px Hind, "Segoe UI", sans-serif`; g.fillText(text, x, y - 5 * u); };
  const f = App.flash; if (f && App.t - f.t < 1.6) { const s = .19; box([[-s, -s], [s, -s], [s, s], [-s, s]].map(([a, b]) => [f.c.x + a, 0, f.c.v + b]), '#2ee6a6', 'QR'); }
  if (Haunt.on && App.detect) for (const s of [...Shades.list.filter(s => s.seen * s.k > .35), ...(Haunt.her && !Haunt.her.up && Haunt.inView(you, Haunt.her) ? [Haunt.her] : [])]) { const d = hypot(s.x - you.x, s.v - you.v), y = s.y - you.y, h = s.b > .6 ? .95 : 1.86, r = [cos(you.h) * .36, -sin(you.h) * .36]; if (d > 1.2) box([[-1, 0], [1, 0], [1, h], [-1, h]].map(([a, z]) => [s.x + r[0] * a, y + z, s.v + r[1] * a]), '#ffb020', `Ghost ${round(d)} m`); }
  const b = App.block; if (b && App.detect && !(Haunt.on && b.kind === 'ghost')) { const w = b.kind === 'person' ? .28 : .24, h = TOP(b) + .04, r = [cos(you.h) * w, -sin(you.h) * w]; box([[-1, 0], [1, 0], [1, h], [-1, h]].map(([a, y]) => [b.x + r[0] * a, y, b.v + r[1] * a]), '#ffb020', KIND[b.kind]); }
}
let shown = {}, aim = 0, lagX = 0;
/** The hand sways with the steps and trails a little behind when turning. */
let swayH = 0;
function sway(dt) { const w = you.gait * PI / .72, t = performance.now() / 1000, by = ang(you.h - swayH); swayH = you.h; lagX += (cl(-by / max(dt, .004) * 22, -46, 46) - lagX) * min(1, dt * 6); $('sway').style.transform = innerWidth > 900 && !calm ? `translate(${(lagX + you.go * 8 * sin(w) + 2 * sin(t * .9)).toFixed(1)}px, ${(you.go * 9 * abs(cos(w)) + 3 * sin(t * 1.3)).toFixed(1)}px) rotate(${raised() ? 0 : (lagX * .05 + you.go * .6 * sin(w)).toFixed(2)}deg)` : ''; if (asEyes() && innerWidth > 900) measure(); }
/** The hand on the cane: it lies over the picture where the handle is, turned the way the cane goes. */
function caneHand() {
  const e = $('cane'), on = asEyes() && innerWidth > 900 && stageCam, k = H / 2 * (stageCam?.t ?? 1) / dpr, [a, b] = Renderer.caneAt(you), p = on && Renderer.project(stageCam, ...a), q = on && Renderer.project(stageCam, ...a.map((z, i) => mix(z, b[i], .25))), w = W / dpr, h = H / dpr, y = on && (1 - p[1]) / 2 * h;
  if (!on || p[2] < .12 || q[2] < .12 || y > h + 420) { e.hidden = true; return; } e.hidden = false; const x = (p[0] + 1) / 2 * w, size = min(4.4, k / p[2] * .0030); e.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${(atan2((q[0] - p[0]) * w, (q[1] - p[1]) * h) / RAD).toFixed(2)}deg) scale(${size.toFixed(3)}) translate(-50px, -90px)`;
}
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
/** The phone comes up in front of their eyes: while the right button is held, until E is pressed again, or while they talk to it. */
let kept = false, held2 = false; const raised = () => document.body.classList.contains('raised'), lift = () => document.body.classList.toggle('raised', kept || held2 || !$('sheet').hidden); function raise(on) { kept = on; lift(); }
const show = (k, el, val, f = v => { el.textContent = v; }) => { if (shown[k] !== val) { shown[k] = val; f(val); } };
/** The hand is held in the same light as everything else. */
function handLight() { const q = Sky.now(), out = !indoors(you.x, you.v); show('hand', $('sway'), ((out ? mix(.60, 1, q.f[0]) : mix(.82, .97, q.f[0])) * (1 - .3 * Haunt.k) * (out ? 1 - .12 * Weather.v[0] ** 2 : 1)).toFixed(2), v => document.body.style.setProperty('--day', v)); }
/** Beside the handle of the door that locks them in: which key, and what it does. */
function doorWord() { const e = $('smash'), p = stageCam && Haunt.on ? Den.spot(R) : null, n = p && Renderer.project(stageCam, p[0], p[1] - you.y, p[2]), on = !!n && n[2] > .1 && abs(n[0]) < .94 && abs(n[1]) < .9; if (e.hidden === on) e.hidden = !on; if (!on) return; const s = stage.getBoundingClientRect(); e.style.transform = `translate(${(s.left + (n[0] + 1) / 2 * s.width + 10).toFixed(1)}px,${(s.top + (1 - n[1]) / 2 * s.height - 22).toFixed(1)}px)`; e.classList.toggle('down', Den.locked.jolt > .55); }
function labels() {
  handLight(); caneHand(); doorWord();
  const on = App.phase !== 'home'; show('home', $('home'), on, v => $('home').classList.toggle('gone', v)); show('cap', $('caption'), !on ? '' : App.listening ? 'Listening…' : App.caption);
  show('left', $('left-to'), App.phase === 'go' ? `${max(1, round(App.total))} m to ${NODES[App.dest].name}` : ''); const col = `rgb(${Aura.tone.map(q => q * 255 | 0)})`;
  show('cam', $('camera'), App.camera ? '◉ Camera' : '◎ Camera'); $('camera').style.color = App.camera ? col : ''; show('det', $('detect'), `${App.detect ? '◉' : '◎'} ${Haunt.on ? 'Ghosts' : 'Detection'}`); $('detect').style.color = App.detect ? '#ffb020' : '';
  show('sos', $('sos'), !!App.sos, v => $('sos').classList.toggle('on', v)); const hit = App.knock > 0, bz = App.buzz > .15 && on;
  show('buzz', $('phone'), hit || bz, v => $('phone').classList.toggle('buzz', v)); show('feel', $('feel'), hit ? 'Quick knocks' : bz ? 'Buzzing: turn' : '', v => { $('feel').textContent = v; });
  const d = Sky.date(), t = `${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')}`; show('time', $('time'), t); show('clock', $('clock'), t); show('date', $('date'), d.toLocaleDateString('en-GB', {weekday: 'long', day: 'numeric', month: 'long'}));
}

// ---- The map ----
const night = matchMedia('(prefers-color-scheme:dark)'), dark = () => { const t = document.documentElement.dataset.theme; return t ? t === 'dark' : night.matches; };
const ICON = Object.fromEntries(Object.entries({x: '<path d="M18 6 6 18M6 6l12 12"/>', big: '<path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>', back: '<path d="m15 18-6-6 6-6"/>', next: '<path d="m9 18 6-6-6-6"/>', pause: '<path d="M8 5v14M16 5v14"/>', go: '<path d="m6 3 14 9-14 9z"/>', again: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8M3 3v5h5"/>'}).map(([k, d]) => [k, `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`]));
let mapAt = null; const big = () => document.body.classList.contains('bigmap');
function drawMap() {
  const w = mapC.width, h = mapC.height, u = w / mapC.clientWidth, B = big() ? (Own.on ? Own.bounds() : [-42, -65, 82, 24]) : (() => { const s = Own.on && indoors(you.x, you.v) ? 13 : 30, a = w / h; return [you.x - s * a / 1.4, you.v - s / 1.4, you.x + s * a / 1.4, you.v + s / 1.4]; })();
  const s = min(w / (B[2] - B[0]), h / (B[3] - B[1])), ox = w / 2 - s * (B[0] + B[2]) / 2, oy = h / 2 + s * (B[1] + B[3]) / 2, X = x => ox + s * x, Y = v => oy - s * v; mapAt = {s: s / u, x: px => (px * u - ox) / s, v: py => (oy - py * u) / s};
  const [ground, road, path, floor, far, wall, text, halo, green] = dark() ? ['#1d3a3c', '#46605f', '#38524f', '#0f262c', '#5b4038', '#a9c0bd', '#eef3ee', '#0f262cd0', '#4fd0b4'] : ['#a8c3b8', '#f7f0e3', '#e9dcc6', '#fffdf7', '#d9a184', '#14323a', '#14323a', '#ffffffd0', '#0f7466'];
  mg.fillStyle = ground; mg.fillRect(0, 0, w, h); mg.lineCap = 'round'; mg.lineJoin = 'round';
  const line = (e, col, wd) => { mg.strokeStyle = col; mg.lineWidth = wd; mg.beginPath(); mg.moveTo(X(NODES[e.a].x), Y(NODES[e.a].v)); mg.lineTo(X(NODES[e.b].x), Y(NODES[e.b].v)); mg.stroke(); };
  const mine = e => sameFloor(NODES[e.a]) || sameFloor(NODES[e.b]); if (Own.on) Own.chart(mg, X, Y, s, you, [ground, road, path, floor, far, wall]); else {
  for (const e of EDGES) if (e.kind < 2) line(e, e.kind ? path : road, (e.kind ? 2.4 : 4.6) * s);
  mg.fillStyle = floor; mg.fillRect(X(-14.4), Y(18.5), 30.4 * s, 18.5 * s); mg.fillRect(X(-18.4), Y(13.2), 4 * s, 2.4 * s); mg.fillStyle = far; mg.fillRect(X(56), Y(-3.5), 25 * s, 14 * s);
  mg.strokeStyle = wall; mg.lineWidth = max(1, .22 * s); for (const [x1, v1, x2, v2, gaps] of WALLS) { const al = v1 === v2; let p = al ? x1 : v1; const end = al ? x2 : v2; for (const [m, wd, k] of [...gaps, [end, 0]].sort((a, b) => a[0] - b[0])) { const q = m - wd / 2; mg.beginPath(); al ? (mg.moveTo(X(p), Y(v1)), mg.lineTo(X(q), Y(v1))) : (mg.moveTo(X(x1), Y(p)), mg.lineTo(X(x1), Y(q))); mg.stroke(); p = k === 'shut' || k === 'lift' ? q : m + wd / 2; } }
  }
  for (const e of EDGES) if (mine(e) && (big() || e.closed)) { mg.setLineDash([3 * u, 4 * u]); line(e, e.closed ? '#c1272d' : green + '66', (e.closed ? 3 : 1.6) * u); mg.setLineDash([]); if (e.closed) { const x = X((NODES[e.a].x + NODES[e.b].x) / 2), y = Y((NODES[e.a].v + NODES[e.b].v) / 2), r = 6 * u; mg.strokeStyle = '#c1272d'; mg.lineWidth = 3.5 * u; mg.beginPath(); mg.moveTo(x - r, y - r); mg.lineTo(x + r, y + r); mg.moveTo(x + r, y - r); mg.lineTo(x - r, y + r); mg.stroke(); } }
  if (App.phase === 'go') { mg.strokeStyle = green; mg.lineWidth = 4 * u; mg.beginPath(); for (let d = 0, a = true; d < App.total + .5; d += .5) { const p = wayPoint(min(d, App.total - .01)); if (p && !p[3]) a = true; else if (p) { a ? mg.moveTo(X(p[0]), Y(p[1])) : mg.lineTo(X(p[0]), Y(p[1])); a = false; } } mg.stroke(); }
  for (const c of CODES) if (sameFloor(c)) { mg.fillStyle = wall; const r = max(2 * u, .28 * s); mg.fillRect(X(c.x) - r, Y(c.v) - r, 2 * r, 2 * r); }
  mg.textAlign = 'center'; mg.textBaseline = 'middle'; const px = (big() ? 14 : 13) * u; mg.font = `600 ${px}px Hind, "Segoe UI", sans-serif`;
  const labels = {61: big() ? [-5.7, 17] : [-1.8, 16.6], 59: [12.4, 10], 63: [-10.7, 3.2], 65: big() ? [-12.4, 20] : [-14.6, 16.6], 54: [0, -2.4], 53: [68.5, -10], 32: [6.2, -62]};
  if (Own.on) { const put = []; for (const n of [...PLACES].sort((a, b) => (b === App.dest) - (a === App.dest))) if (sameFloor(NODES[n])) { const x = X(NODES[n].x), wd = mg.measureText(NODES[n].name).width / 2 + 4 * u, y = [-14, 14, -30, 30].map(q => Y(NODES[n].v) + q * u).find(y => !put.some(q => abs(q[0] - x) < q[2] + wd && abs(q[1] - y) < px * 1.15)); if (x < 0 || x > w || y === undefined) continue; put.push([x, y, wd]); mg.lineWidth = 4 * u; mg.strokeStyle = halo; mg.strokeText(NODES[n].name, x, y); mg.fillStyle = App.dest === n ? green : text; mg.fillText(NODES[n].name, x, y); } }
  else for (const n of PLACES) { if (!big() && h / u < 150 && (n === 63 || n === 65) && App.dest !== n) continue; const [x, v] = labels[n], t = big() || n !== 63 ? NODES[n].name : 'Incubation'; mg.lineWidth = 4 * u; mg.strokeStyle = halo; mg.strokeText(t, X(x), Y(v)); mg.fillStyle = App.dest === n ? green : text; mg.fillText(t, X(x), Y(v)); }
  // Where the app believes they are, and where they really are
  if (App.phase === 'go') { const p = wayPoint(0); if (p?.[3]) { mg.strokeStyle = green; mg.lineWidth = 2 * u; mg.fillStyle = green + '22'; mg.beginPath(); mg.arc(X(p[0]), Y(p[1]), max(8 * u, min(3, App.doubt) * s), 0, 7); mg.fill(); mg.stroke(); } }
  mg.save(); mg.translate(X(you.x), Y(you.v)); mg.rotate(you.h); mg.fillStyle = App.sos ? '#c1272d' : '#d2461f'; mg.strokeStyle = '#fff'; mg.lineWidth = 2 * u; mg.beginPath(); mg.moveTo(0, -9 * u); mg.lineTo(6.5 * u, 7 * u); mg.lineTo(0, 4 * u); mg.lineTo(-6.5 * u, 7 * u); mg.closePath(); mg.fill(); mg.stroke(); mg.restore();
}
mapC.onclick = e => {
  const r = mapC.getBoundingClientRect(), x = mapAt.x(e.clientX - r.left), v = mapAt.v(e.clientY - r.top);
  if (big()) { let best = null, d = 9 / mapAt.s; for (const q of EDGES) { const a = NODES[q.a], b = NODES[q.b]; if (!sameFloor(a) && !sameFloor(b)) continue; const k = cl(((x - a.x) * (b.x - a.x) + (v - a.v) * (b.v - a.v)) / max(.01, (a.x - b.x) ** 2 + (a.v - b.v) ** 2)), n = hypot(x - mix(a.x, b.x, k), v - mix(a.v, b.v, k)); if (n < d) { d = n; best = q; } } if (best) { best.closed = !best.closed; setFences(); App.mapChanged(); return; } }
  roam(); goHere(x, v); if (big()) enlarge(false);
};
function enlarge(on) { document.body.classList.toggle('bigmap', on); $('mapSize').innerHTML = on ? ICON.x : ICON.big; $('mapSize').ariaLabel = on ? 'Make the map small' : 'Enlarge the map'; free_(); fit(); }
$('mapSize').onclick = () => enlarge(!big());

// ---- Guided tours ----
const place = (x, v, h) => { Object.assign(you, {x, v, h: h * RAD, path: null, go: 0, face: undefined, turnTo: undefined}); at.x = x; at.v = v; camYaw = you.h; spin = 0; };
const clear = () => { props = []; for (const e of EDGES) e.closed = !!e.was; setFences(); };
/** The app open, at that point, and perhaps on the way. */
const ready = (n, to) => { App.reset(); App.phase = 'idle'; App.setAt(n, 'QR'); App.seen[n] = true; Aura.assemble(); Aura.since = 9; if (to) { App.dest = to; App.plan(n); App.phase = 'go'; App.detect = true; Aura.set('lead'); Aura.since = 9; App.caption = App.last = App.words(0, true); } };
const quiet = () => !Voice.busy, there = () => App.phase === 'there' && quiet();
const Q = {view: 'eyes', raise: false, dim: false, camera: false, far: 9.5, tilt: null};
const TOURS = [
  {name: 'Why it’s needed', time: '40 s', steps: [
    {t: 'A corridor you can’t read', d: 'This is severe low vision, simulated. There are signs over every door, but they can’t be read. GPS doesn’t work indoors, so you’d have to wait for somebody to ask.', set: {dim: true}, from() { place(0, 7, 0); ready(55); }, wait: 7},
    {t: 'So you ask the phone', d: 'Hold the screen anywhere, let go, and say where you want to go. There’s nothing to find and nothing to read.', set: {dim: true, raise: true}, from() { place(0, 7, 0); ready(55); }, go: () => speak('Take me to Reception'), until: quiet},
    {t: 'It walks you there', d: 'One direction at a time, counted in your own steps. If you face the wrong way, the phone buzzes until you’ve turned back.', set: {dim: true}, from() { place(0, 7, 0); ready(55, 61); }, go: () => followRoute(), until: there},
    {t: 'The same place, seen clearly', d: 'You came round a corner, past four doors and up to the right desk, without reading a single sign.', set: {view: 'follow', tilt: .62, far: 8}, from() { place(-5.7, 15.3, 0); ready(61); App.phase = 'there'; }, wait: 7}]},
  {name: 'From the gate to Reception', time: '1½ min', steps: [
    {t: 'Opening the app', d: 'No account, no login, no menu. It says hello and works out where you are. Here it reads the code by the gate.', set: {raise: true}, from() { place(6.3, -59.6, 4); App.reset(); }, go: () => App.open(), until: () => App.phase === 'idle' && quiet() && App.t - App.opened > 3},
    {t: 'Saying where to go', d: 'The app looks for the shortest open way on the campus map that an administrator has drawn.', set: {raise: true}, from() { place(6.3, -59.6, 4); ready(32); }, go: () => speak('Take me to Reception'), until: quiet},
    {t: 'Following the orb', d: 'On the phone, the orb leads about three metres ahead, with the wind blowing towards the goal. It’s for people who can see a little. Everything it shows is also spoken.', set: {far: 11}, from() { place(6.3, -59.1, 4); ready(32, 61); }, go: () => followRoute(), until: () => you.v > -24},
    {t: 'A code on the ground', d: 'With the camera on, you see what the phone sees. When it reads a code, the orb goes to that code. From then on the app knows exactly where you are.', set: {camera: true, raise: true, far: 7.5}, from() { place(-2.6, -13, 14); ready(36, 61); }, go: () => followRoute({37: .75, 54: .8}), until: () => you.v > 2.2},
    {t: 'Indoors, without GPS', d: 'Between two codes the app counts steps and follows the compass. On the map, the ring is where it believes you are and the arrow is where you really are.', set: {camera: true, far: 8.5}, from() { place(0, 1, 0); ready(54, 61); }, go: () => followRoute(), until: () => you.v > 9.4},
    {t: 'Round the corner', d: 'On the phone, the orb waits at the corner and leans the way you’ll turn. When you get there, it goes round first.', set: {far: 7.5}, from() { place(0, 8.4, 0); ready(55, 61); App.walked = 2.4; }, go: () => followRoute({60: .9}), until: () => you.x < -4.4},
    {t: 'Arriving', d: 'The code at the desk settles it: this is Reception, and not the door beside it.', set: {camera: true, far: 7}, from() { place(-4.2, 12, -90); ready(56, 61); App.walked = 4.2; }, go: () => followRoute({61: .8}), until: there}]},
  {name: 'Someone in the way', time: '25 s', steps: [
    {t: 'On the way to the Library', d: 'While you walk, the phone looks at what’s ahead, all on the phone itself. No picture leaves it.', set: {far: 7.5, camera: true}, from() { place(-3.6, 12, 90); ready(60, 59); App.walked = 2.1; props = [block()]; }, go() { you.path = [[.25, 12]]; }, until: () => you.x > .1},
    {t: 'Someone is standing there', d: 'Quick knocks in the hand, then a short warning with the side that’s free. The particles settle on the person, so you can see what is meant.', set: {far: 6, camera: true}, from() { place(.15, 12, 90); ready(56, 59); App.walked = .15; props = [block()]; }, go() { you.path = [[1.5, 12, .6]]; }, wait: 7},
    {t: 'Past them, and on', d: 'It’s an aid, not a guarantee. The app says so itself, and asks you to keep using your cane.', set: {far: 7, camera: true}, from() { place(1.5, 12, 90); ready(56, 59); App.walked = 1.5; props = [block()]; }, go() { you.path = [[2.3, 11.35], [4.2, 11.35], [5.4, 12], [7.7, 12]]; }, until: there}]},
  {name: 'A wrong turn', time: '35 s', steps: [
    {t: 'The way is left', d: 'You’re going to Reception. At the junction the app says to turn left.', set: {far: 8}, from() { place(0, 7, 0); ready(55, 61); App.walked = 1; }, go() { you.path = [[0, 11.7]]; }, until: () => !you.path && quiet()},
    {t: 'But you turn right', d: 'The orb moves to the edge of the screen you should turn to and changes colour. The phone buzzes, and after a moment the app says it too.', set: {far: 7.5}, from() { place(0, 11.7, 0); ready(56, 61); }, go() { you.path = [[1, 12], [4.3, 12, .75]]; }, until: () => !you.path && quiet()},
    {t: 'The next code puts it right', d: 'The code at the Library shows where you really are. The app works out a new way from there. You never have to go back to the start.', set: {far: 7.5}, from() { place(4.3, 12, 90); ready(56, 61); }, go() { you.path = [[6.4, 12, .8]]; }, until: () => !you.path && App.node === 59 && quiet()},
    {t: 'And on to Reception', d: 'Once you’ve turned round, the buzzing stops. That silence is how you know it’s right.', set: {far: 8.5}, from() { place(6.4, 12, 90); ready(59, 61); }, go: () => followRoute(), until: there}]},
  {name: 'A path closes', time: '40 s', steps: [
    {t: 'On the road to the building', d: 'You’ve just passed the inner gate, on the shortest way to the Administrative Building.', set: {far: 12}, from() { place(6.9, -49.6, 3); ready(33, 54); }, go() { you.path = [[7.2, -42.5]]; }, until: () => !you.path && quiet()},
    {t: 'An administrator closes the road', d: 'One click on the web page closes a path, perhaps for repairs. The app hears about it, warns you, and finds another way.', set: {view: 'follow', far: 12}, from() { place(7.2, -42.5, 3); ready(33, 54); App.walked = 7.4; }, go() { edgeOf(34, 35).closed = true; setFences(); App.mapChanged(); }, until: quiet},
    {t: 'Round by the west lawn', d: 'The new way is longer, but it’s open. Lifts and stairs work the same way: if one is closed, the app uses the other.', set: {view: 'above', far: 15}, from() { place(7.2, -42.5, 3); ready(33, 54); App.walked = 7.4; edgeOf(34, 35).closed = true; setFences(); App.join(33, 34, 7.4); App.caption = App.last = App.onward(); }, go: () => followRoute(), wait: 24}]},
];
const block = () => ({kind: 'person', id: 'way', x: 3.6, v: 12.1, h: PI / 2, gait: 0, go: 0, shirt: [.80, .45, .22]});
if (Own.on) TOURS.length = 0;
let tour = null, at_ = 0, since = 0, paused = false, ended = false;
function set({view: v, raise: up, dim, camera, far, tilt}) { setView(v); raise(up); setDim(dim); App.camera = camera && App.phase !== 'home'; want.far = far; want.tilt = tilt; orbit.yaw = 0; }
const want = {far: 11, tilt: null, camera: false};
/** [jump]: put everything where this step begins; otherwise it just goes on. */
function play(t, i, jump) {
  title(false); tour = t; at_ = i; since = 0; ended = false; hold(false); const s = t.steps[i]; if (jump) { clear(); s.from(); Aura.path = null; } want.camera = false; set({...Q, ...s.set}); s.go?.(); $('keys').classList.add('gone'); free_(); $('sheet').hidden = true; lift(); story();
}
function next() { if (!tour) return; at_ + 1 < tour.steps.length ? play(tour, at_ + 1, !done()) : finish(); }
const done = () => { const s = tour.steps[at_]; return s.wait ? since > s.wait && quiet() : since > 1 && s.until(); };
function finish() { ended = true; story(); }
function hold(on) { paused = on; if (on) Voice.ctx?.suspend(); else Voice.ctx?.resume(); }
function roam() { if (tour) { tour = null; clear(); setView('eyes'); setDim(false); } title(false); hold(false); want.far = 9.5; want.tilt = null; story(); }
const el = (tag, text, on, more = {}) => { const b = document.createElement(tag); b.textContent = text; if (on) b.onclick = on; Object.assign(b, more); return b; };
function story() {
  document.body.classList.toggle('touring', !!tour); const c = $('story'), row = el('div', '', null, {id: 'steps'}), b = (icon, name, on) => row.append(el('button', '', on, {innerHTML: ICON[icon], ariaLabel: name, title: name})); c.replaceChildren(); if (!tour) return;
  const s = tour.steps[at_], n = TOURS[TOURS.indexOf(tour) + 1], d = el('div', '', null, {id: 'dots'}); tour.steps.forEach((q, i) => d.append(el('button', '', () => play(tour, i, true), {className: i <= at_ ? 'on' : '', ariaLabel: `Step ${i + 1}: ${q.t}`})));
  if (ended) { b('again', 'Watch again', () => play(tour, 0, true)); if (n) b('next', `Next: ${n.name}`, () => play(n, 0, true)); } else { b('back', 'Back', () => play(tour, max(0, at_ - 1), true)); b(paused ? 'go' : 'pause', paused ? 'Go on' : 'Pause', () => { hold(!paused); story(); }); b('next', 'Next', next); }
  b('x', 'End the tour and walk around', roam); c.append(d, el('h2', s.t), el('p', s.d), row);
}
for (const t of TOURS) { const b = el('button', t.name, () => { Voice.unlock(); menu(false); play(t, 0, true); }); b.append(el('small', t.time)); b.tour = t; $('tours').append(b); }
{ const b = el('button', 'Walk around', () => { Voice.unlock(); roam(); menu(false); hint(); grab(); }, {id: 'free'}); $('tours').prepend(b); }
$('tours').append(el('a', Own.on ? 'Change this campus' : 'Build your own campus', null, {href: Own.on ? `editor.html?campus=${encodeURIComponent(Own.id)}` : 'editor.html'})); if (Own.on) $('tours').append(el('a', 'The usual campus, with tours', null, {href: 'index.html'}));
for (const [k, n] of [['person', 'Person'], ['bag', 'Bag'], ['sign', 'Sign']]) $('put').append(el('button', n, () => put(k))); $('put').append(el('button', 'Clear', clear));
function menu(on) { document.body.classList.toggle('menu', on); $('open-menu').innerHTML = on ? ICON.x : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>'; $('open-menu').setAttribute('aria-expanded', on); if (on) free_(); }
$('open-menu').onclick = () => menu(!document.body.classList.contains('menu')); menu(false);
let hinted = 0; function hint(text = 'Click to look around with the mouse. W A S D to walk, Shift to hurry.', s = 9) { $('keys').textContent = text; $('keys').classList.remove('gone'); clearTimeout(hinted); hinted = setTimeout(() => $('keys').classList.add('gone'), s * 1000); }

// ---- Hands on ----
function setView(v) { view = v; document.body.dataset.view = v; if (v !== 'eyes') free_(); for (const b of document.querySelectorAll('button[data-view]')) b.setAttribute('aria-pressed', b.dataset.view === v); eyeTilt = 0; }
function title(on) { document.body.classList.toggle('title', on); }
function setDim(on) { document.body.classList.toggle('dim', on); $('dim').setAttribute('aria-pressed', on); }
for (const b of document.querySelectorAll('button[data-view]')) b.onclick = () => setView(b.dataset.view);
const hours = () => { for (const b of document.querySelectorAll('button[data-time]')) b.setAttribute('aria-pressed', b.dataset.time === Sky.pick); }; hours(); for (const b of document.querySelectorAll('button[data-time]')) b.onclick = () => { Sky.choose(b.dataset.time); hours(); };
const skies = () => { for (const b of document.querySelectorAll('button[data-weather]')) b.setAttribute('aria-pressed', b.dataset.weather === Weather.pick); }; skies(); for (const b of document.querySelectorAll('button[data-weather]')) b.onclick = () => { Weather.choose(b.dataset.weather); skies(); };
$('dim').onclick = () => setDim(!document.body.classList.contains('dim'));
$('sound').onclick = () => { Voice.unlock(); Voice.on = !Voice.on; if (!Voice.on) Voice.hush(); $('sound').setAttribute('aria-pressed', Voice.on); };
$('open').onclick = () => { Voice.unlock(); if (tour || document.body.classList.contains('title')) roam(); App.open(); };
$('camera').onclick = () => { App.camera = !App.camera; }; $('detect').onclick = () => { App.detect = !App.detect; Voice.say(App.detect ? L.detOn : L.detOff); };
function speak(text) { App.listening = false; Voice.beep([[720, .08], [960, .1]]); App.hear(text); }
function listen(on) { $('sheet').hidden = !on; lift(); App.listening = on; if (!on) return; Voice.stop(); Voice.beep([[720, .08], [960, .1]]); const go = App.phase === 'go', list = App.sos ? ['Cancel'] : Own.on ? (go ? ['Which way?', 'What’s in front of me?', 'Where am I?', 'Read this to me', 'I’d rather take the stairs', 'Use the lift', 'Stop', 'I need help'] : [...[...PLACES].filter(n => n !== App.node).slice(0, 9).map(n => `Take me to ${NODES[n].name}`), 'Where am I?', 'Read this to me']) : go ? ['Which way?', 'What’s in front of me?', 'Where am I?', 'Take me to the toilet', 'Stop', 'I need help'] : ['Take me to Reception', 'Take me to the Library', 'Take me to the Startup Incubation Centre', 'Where’s the toilet?', 'Take me to the Academic Building', 'Where am I?', 'Tell me a joke']; $('phrases').replaceChildren(...list.map(t => el('button', t, () => { listen(false); if (tour) roam(); if (again) grab(); speak(t.replace('’', "'")); }))); }
function talk() { Voice.unlock(); if (Glass.dead) return; if (App.phase === 'home') { roam(); App.open(); return; } const on = $('sheet').hidden; if (on) { again = caught(); free_(); } listen(on); if (on && innerWidth > 900) $('type').focus(); }
// The mouse looks around once they've clicked, as in any first-person game; Esc lets go of it.
// Where the browser won't hand the mouse over, moving it looks around all the same, and near the edge it keeps turning.
let again = false, given = false, soft = false, edge = 0, px_ = null; const CONTROLS = 'Hold right click to lift the phone, left click to talk to it. Esc frees the mouse.';
const locked = () => document.pointerLockElement === stage, caught = () => soft || locked(), shownCaught = () => document.body.classList.toggle('caught', caught());
function free_() { soft = false; edge = 0; if (locked()) document.exitPointerLock(); shownCaught(); }
function grab() {
  if (tour || !asEyes() || caught() || !matchMedia('(pointer:fine)').matches) return; const no = () => { if (locked() || given || tour || !asEyes()) return; soft = true; px_ = null; shownCaught(); hint(CONTROLS, 7); };
  try { const q = stage.requestPointerLock(); q?.catch ? q.catch(no) : setTimeout(() => { if (!locked()) no(); }, 300); } catch { no(); }
}
document.addEventListener('pointerlockchange', () => { if (locked()) { given = true; soft = false; hint(CONTROLS, 7); } shownCaught(); });
document.addEventListener('mousemove', e => {
  if (!caught() || paused) return; if (locked()) { if (abs(e.movementX) < 400) { mouse.x += e.movementX * .0021; mouse.y += e.movementY * .0018; } return; }
  const on = e.target === stage || $('phone').contains(e.target); if (px_ && on) { mouse.x += (e.clientX - px_[0]) * .0034; mouse.y += (e.clientY - px_[1]) * .0024; } px_ = on ? [e.clientX, e.clientY] : null;
  const w = innerWidth * .12, x = e.clientX; edge = !on ? 0 : x < w ? x / w - 1 : x > innerWidth - w ? 1 - (innerWidth - x) / w : 0;
});
document.documentElement.addEventListener('mouseleave', () => { edge = 0; px_ = null; });
$('say').onsubmit = e => { e.preventDefault(); const t = $('type').value.trim(); if (!t) return; $('type').value = ''; $('type').blur(); listen(false); if (tour) roam(); if (again) grab(); speak(t); };
let taps = 0, tapWait = 0; function tap() { if (Glass.dead) return; if (App.phase === 'home') { talk(); return; } if (!$('sheet').hidden) { listen(false); return; } taps++; clearTimeout(tapWait); tapWait = setTimeout(() => { taps > 1 ? App.tapTwice() : App.tap(); taps = 0; }, 280); }
{ // The screen: tap, tap twice, hold
  let down = 0, timer = 0; glass.onpointerdown = e => { if (App.phase === 'home' || e.button) return; Voice.unlock(); down = performance.now(); glass.setPointerCapture(e.pointerId); timer = setTimeout(() => { down = 0; talk(); }, 550); };
  glass.onpointerup = () => { clearTimeout(timer); if (!down) return; down = 0; if (innerWidth > 900 && !raised()) { raise(true); return; } tap(); }; glass.onpointercancel = () => { clearTimeout(timer); down = 0; };
  let h = 0; const s = $('sos'); s.onpointerdown = () => { Voice.unlock(); s.classList.add('held'); h = setTimeout(() => { h = 0; s.classList.remove('held'); if (App.sos) App.hear('cancel'); else App.callStaff(); }, 2000); }; const up = () => { s.classList.remove('held'); if (h) { clearTimeout(h); h = 0; Voice.say(L.helpTap); } }; s.onpointerup = up; s.onpointerleave = () => { if (h) up(); };
}
{ // The stage: drag to look, wheel to come closer, click to go there
  let from = null, press = 0; const TURN_ = .0032;
  // Right button: the phone up in front of the eyes. With the mouse caught, the left one is a finger on its screen.
  document.addEventListener('mousedown', e => { if (e.button === 2 && !titled()) { held2 = true; lift(); } else if (e.button === 0 && caught() && (locked() || e.target === stage)) press = setTimeout(() => { press = 0; talk(); }, 450); });
  document.addEventListener('mouseup', e => { if (e.button === 2) { held2 = false; lift(); } else if (e.button === 0 && press) { clearTimeout(press); press = 0; tap(); } });
  document.addEventListener('contextmenu', e => { if (!titled() && e.target.tagName !== 'INPUT') e.preventDefault(); });
  stage.onpointerdown = e => { menu(false); if (caught()) return; from = {x: e.clientX, y: e.clientY, px: e.clientX, py: e.clientY, yaw: orbit.yaw, tilt: orbit.tilt, far: 0}; stage.setPointerCapture(e.pointerId); };
  stage.onpointermove = e => { if (!from || caught()) return; const dx = e.clientX - from.x, dy = e.clientY - from.y; from.far = max(from.far, hypot(dx, dy)); if (from.far < 6) return; if (view === 'eyes') { if (!tour) mouse.x -= (e.clientX - from.px) * TURN_; mouse.y -= (e.clientY - from.py) * TURN_; from.px = e.clientX; from.py = e.clientY; } else { orbit.yaw = from.yaw - dx * .006; orbit.tilt = want.tilt = cl(from.tilt + dy * .005, .22, 1.45); } };
  stage.onpointerup = e => { const f = from; from = null; if (!f || f.far >= 6 || !stageCam || tour || e.button) return; if (asEyes()) { if (e.pointerType === 'mouse') grab(); return; } const r = stage.getBoundingClientRect(), p = Renderer.ground(stageCam, (e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); if (p && hypot(p[0] - you.x, p[1] - you.v) < 60) goHere(...p); };
  stage.onwheel = e => { e.preventDefault(); want.far = cl(want.far * exp(e.deltaY * .001), 3.5, 32); };
}
const KEYS = new Set(['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright']);
onkeydown = e => { const k = e.key.toLowerCase(); fast = e.shiftKey; if (e.target.tagName === 'INPUT') { if (k === 'escape') listen(false); return; } if (Haunt.frozen) { if (k === ' ') e.preventDefault(); return; } if (k === ' ' && Den.locked) { e.preventDefault(); document.activeElement?.blur?.(); if (!e.repeat) Den.hit(); } else if (KEYS.has(k) && !e.ctrlKey && !e.metaKey) { e.preventDefault(); if (tour || titled()) roam(); if (!caught() && !held.size && asEyes()) hint(); held.add(k); } else if (Own.on && /^[0-9]$/.test(k)) Own.place?.send(+k); else if (k === 'pagedown') { e.preventDefault(); if (tour) next(); else if (TOURS.length) play(TOURS[0], 0, true); } else if (k === 'pageup' && tour) { e.preventDefault(); play(tour, max(0, at_ - 1), true); } else if (k === 'c' && App.phase !== 'home') App.camera = !App.camera; else if (k === 'e' && !e.repeat) raise(!kept); else if (k === 'm') { e.preventDefault(); enlarge(!big()); } else if (k === 't') { e.preventDefault(); talk(); } else if (k === 'escape') { if (!$('sheet').hidden) listen(false); else if (big()) enlarge(false); else if (soft) free_(); else menu(false); } };
onkeyup = e => { fast = e.shiftKey; held.delete(e.key.toLowerCase()); }; onblur = () => { held.clear(); fast = held2 = false; lift(); };
App.sees = (x, v) => { if (tour || !asWindow() || !phoneCam?.win) return true; const p = Renderer.project(phoneCam.win, x, 0, v); return p[2] > .2 && abs(p[0]) < .9 && abs(p[1]) < .92; };
for (const [i, r] of [['fwd', 0], ['rgt', 90], ['bck', 180], ['lft', 270]]) { const b = $(i); b.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" style="rotate:${r}deg"><path d="M12 19V5M6 11l6-6 6 6"/></svg>`; b.onpointerdown = () => { if (tour) roam(); held.add(i); }; b.onpointerup = b.onpointerleave = b.onpointercancel = () => held.delete(i); }

// ---- Small sounds: steps, the tip of the cane, wind ----
let trod = 0, air = null, drops = null; const hiss = {};
function noise(len, freq, gain, q = 1) { const c = Voice.ctx, n = c.sampleRate * len | 0, b = hiss[len] ??= (() => { const b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (random() * 2 - 1) * (len < 1 ? (1 - i / n) ** 4 : 1); return b; })(), s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; g.gain.value = gain; s.connect(f).connect(g).connect(c.destination); return {s, f, g}; }
function foley(dt) {
  if (!Voice.ctx || Voice.ctx.state !== 'running') return; const inn = indoors(you.x, you.v), soft = Voice.now ? .5 : 1;
  if (!air) { air = noise(4, 320, 0, .5); air.s.loop = true; air.s.start(); } air.g.gain.value += ((Voice.on ? (inn ? .006 : .024) : 0) * soft - air.g.gain.value) * min(1, dt * 2);
  // Rain: a soft hiss outside, a dull one under a roof
  if (!drops && Weather.v[2] > .01) { drops = [noise(4.1, 3400, 0, .35), noise(4.3, 420, 0, .6)]; for (const d of drops) { d.s.loop = true; d.s.start(); } }
  if (drops) { const r = Voice.on ? Weather.v[2] * soft : 0, o = Weather.out; drops.forEach((d, i) => { d.g.gain.value += (r * (i ? mix(.030, .020, o) : mix(.0022, .020, o)) - d.g.gain.value) * min(1, dt * 3); }); }
  const k = floor(you.gait / .72); if (k === trod) return; trod = k; if (!Voice.on) return; noise(.09, inn ? 210 : 420, (inn ? .16 : .11) * soft, .8).s.start(); const t = noise(.05, inn ? 2300 : 1500, (inn ? .12 : .06) * soft, 6); t.s.start(Voice.ctx.currentTime + .11);
}

// ---- The clock ----
function advance(dt) {
  if (paused) return; Weather.tick(dt, !indoors(you.x, you.v), wind); Haunt.tick(dt, you, {quiet: !!tour || titled(), hint, back: startAgain}); if (Haunt.frozen) { held.clear(); mouse.x = mouse.y = 0; eyeTilt = 0; blow(dt); if (Own.on) Own.tick(dt, you); return; } time += dt; since += dt; walk(dt); if (Own.on) { Own.tick(dt, you); riding(); } App.moved(moved); readCodes(); App.look(things(), you.go > .3); App.tick(dt); App.staff(); Voice.tick(dt); blow(dt); foley(dt); lookPhone(dt); Aura.update(dt, phoneCam, moved, turned);
  orbit.far += (want.far - orbit.far) * min(1, dt * 3); orbit.tilt += ((want.tilt ?? (at.v < -9 || at.v > 21 || at.x < -17 || at.x > 19 ? .42 : .8)) - orbit.tilt) * min(1, dt * 2); if (tour && !ended && done()) next();
}
/** Back to where the walk began; the small campus begins at its gate, so there it's the lobby. */
function startAgain() { const s = Own.on ? Own.L.start : {x: 0, v: 4, h: 0}; if (Own.on) you.y = Own.ys[s.f || 0] || 0; Object.assign(you, {f: s.f || 0, path: null, turnTo: undefined, go: 0}); place(s.x, s.v, (s.h || 0) / RAD); eyeTilt = 0; App.stop(); App.detect = true; Voice.stop(); }
/** In a lift: its buttons. */
let rode = ''; function riding() { const q = Own.place.ride, id = q ? `${q.t.o.id} ${q.at} ${q.moving}` : ''; you.riding = !!q?.moving; if (id === rode) return; rode = id; $('walkbar').hidden = !q; if (q) $('walkbar').replaceChildren(...q.t.names.map((n, i) => { const b = el('button', `${i}  ${n}`, () => Own.place.send(i), {disabled: q.moving}); b.setAttribute('aria-pressed', i === q.at); return b; })); }
let mapDue = 0;
function draw(dt = .016) { { const r = Den.ride ? `rotate(${Den.ride.roll.toFixed(2)}deg) scale(${(1.01 + abs(sin(Den.ride.roll * RAD)) * max(W / H, H / W)).toFixed(3)})` : ''; if (stage.style.transform !== r) stage.style.transform = r; } settle(dt); sway(dt); drawPhone(); drawStage(dt); labels(); if ((mapDue -= dt) <= 0) { mapDue = .1; drawMap(); } }
let last = 0, stopped = false;
function frame(now) { const dt = min(.1, (now - last) / 1000 || 0); last = now; if (!stopped) { const n = Math.ceil(dt / .02) || 1; for (let i = 0; i < n; i++) advance(dt / n); draw(dt); } requestAnimationFrame(frame); }
async function begin() {
  try { await Promise.race([document.fonts?.load('600 40px Hind'), new Promise(r => setTimeout(r, 900))]); } catch {}
  if (Own.on) {
    let ok = false; try { ok = await Own.load(you); } catch {} if (!ok) { $('fail').hidden = false; $('fail').replaceChildren('This campus isn’t kept in this browser. ', el('a', 'Open the editor', null, {href: 'editor.html'})); return; }
    people.splice(0, people.length, ...Own.place.folk); mist = .007; at.x = you.x; at.v = you.v; camYaw = you.h; setFences(); document.title = Own.L.name; $('menu').querySelector('h1').textContent = Own.L.name; $('lead').textContent = 'Walk through it with the phone and the app.'; $('more').querySelector('p').remove(); $('controls').querySelector('dl').append(el('div', '', null, {innerHTML: '<dt>0 to 9</dt><dd>Floor, in a lift</dd>'}));
  }
  try { if (Own.on) { R = new Scene(stage); Own.dress(R); } else R = new Renderer(stage, buildWorld()); } catch (e) { $('fail').hidden = false; $('fail').textContent = `The 3D picture can’t be shown here. ${e.message}`; throw e; }
  fit(); new ResizeObserver(fit).observe(stage); new ResizeObserver(fit).observe(glass); new ResizeObserver(() => { if (Glass.hurt) Glass.paint(); }).observe($('screen')); new ResizeObserver(fit).observe(mapC); lookPhone(0); Aura.cam = phoneCam; story(); requestAnimationFrame(frame);
}
begin();
// For checking it: stop the clock, step it, and see one moment.
$('smash').onclick = () => Den.hit();
window.sim = {Haunt, Den, Rite, Glass, Shades, Kid, Still, Far, Lurk, Blood, Own, people, get R() { return R; }, hold: on => { stopped = on; }, mouse, held, dark, get stageCam() { return stageCam; }, get phoneCam() { return phoneCam; }, run(s, draws = true) { for (let i = 0; i < s * 50; i++) advance(.02); if (draws) { for (let i = 0; i < 30; i++) { settle(.1); drawStage(.1); } mapDue = 0; draw(.02); } }, play: (t, i = 0) => play(TOURS[t], i, true), tours: TOURS, you, put, goHere, speak, roam, App, Aura, Voice, setView, setDim, everyLine, get step() { return tour ? [TOURS.indexOf(tour), at_, ended] : null; }, state: () => ({x: +you.x.toFixed(2), v: +you.v.toFixed(2), h: round(you.h / RAD), phase: App.phase, at: App.at, walked: +App.walked.toFixed(1), caption: App.caption, err: round(App.err / RAD), t: +time.toFixed(1)})};
}
