'use strict';
// The hostel from inside: a corridor round a corner, six doors that shut, and at its end one without a number. By day a card
// opens the way, and the guard finds out too late whose card it is. Late in the evening he sleeps on his chair. In the last
// room hangs a board, and on it is what nobody will ever explain. Whoever is found there twice at night doesn't walk out.
const Hostel = {
  IN: [108.7, 48.95, 121.3, 57.05], ROOM: [111.2, 51.1, 119.2, 57], DOOR: [104.35, 47.45], HALL: [110.0, 49.9, 90], OUT: [104.35, 46.2, 180], LAST: [119.3, 55.3], BOARD: [111.35, 1.62, 54.3], TABLE: [114.6, 54.2],
  ASLEEP: 1365, card: '', spot: null, found: 0, caught: 0, fade: null, room: 0, seen: false, scene: null, up: 0, peeps: null, told: 0, shutAt: 0,
  /** Where Dipu may have lost it. */
  LOST: [[-17.9, -51.6], [15.9, -12.9], [-2.1, -8.9], [-45.0, 4.2], [23.4, -4.4]],
  get late() { return Sky.shown() > this.ASLEEP; }, get asleep() { return this.late && Sky.shown() > this.up; }, get inside() { const w = Folk.w, [a, b, c, d] = this.IN; return !!w && !w.f && w.x > a - .3 && w.x < c + .3 && w.v > b - .3 && w.v < d + .3; },
  within(w) { const [a, b, c, d] = this.ROOM; return !w.f && w.x > a && w.x < c && w.v > b && w.v < d; },
  /** Its doors, by the numbers on them; the last has none. */
  doors() { return this.doors_ ??= Own.place.doors.filter(d => !d.f && d.o.x > this.IN[0] && d.o.x < this.IN[2] && d.o.v > this.IN[1] && d.o.v < this.IN[3]).map(d => Object.assign(d, {last: hypot(d.o.x - this.LAST[0], d.o.v - this.LAST[1]) < .5})).sort((a, b) => a.o.x - b.o.x); },
  get built() { return this.doors().length > 3; },
  /** Black for a moment; [f] happens in it. */
  cut(f, long = .55, more) { if (!this.fade) this.fade = {t: 0, f, long, stay: 0, ...more}; },
  fading(dt, w) { const q = this.fade, end = q.long + q.stay; q.t += dt; w.path = null; Den.dark(cl(q.t < q.long ? q.t / q.long : 1 - (q.t - end - .25) / q.long)); if (q.t >= q.long && q.said) { q.said(); q.said = null; } if (q.t >= end && q.f) { const f = q.f; q.f = null; f(); } if (this.fade && q.t > end + q.long + .25) { this.fade = null; Den.dark(0); } },
  go(w, [x, v, h]) { Folk.put(x, v, h * RAD); w.path = null; w.y = Own.place.ground(x, v, .6); },
  enter(w) { this.cut(() => { this.go(w, this.HALL); this.room = 0; this.seen = false; this.told = 0; this.scene = null; this.peeps = this.late ? [] : this.doors().filter(d => !d.last).map((d, i) => ({d, k: i === 2 || i === 3 || i === 5 ? .34 : 0, look: Photos.someone(1300 + i * 11), i})); if (this.late) { Haunt.stir(); Folk.say(1.2, ['', 'Nobody woke up.']); } }); },
  leave(w, ...l) { this.cut(() => { this.go(w, this.OUT); this.room = 0; this.peeps = null; this.scene = null; for (const d of this.doors()) d.push = undefined; if (l.length) Folk.say(.8, ...l); }); },
  /** Whoever keeps the door. */
  get guard() { return Folk.by['Hostel guard']; },
  lines(w) {
    if (this.asleep) { this.enter(w); return; }
    if (this.card !== 'have') { const g = this.guard, q = 'Hostel ID card?'; if (g && !g.off && Folk.answers(q).length) Folk.faces(g, w, 6, [g.name, q]); else Folk.say(...Folk.one('gate', Talk.hostel.no)); return; }
    this.card = 'taken'; Bag.drop('card'); this.found++; Folk.say(...Folk.one('card', Talk.hostel.card), () => this.enter(w));
  },
  offers(w, try_) {
    if (!this.built || this.fade || this.scene) return; const y = w.y;
    if (!this.inside) {
      const [x, v] = this.DOOR; if (!w.f) try_(x, v, y, 2.1, {p: [x, y + 1.2, v], text: 'Go in', do: () => this.lines(w)});
      if (this.card === 'lies' && !w.f) { const [a, b] = this.spot; try_(a, b, y, 1.7, {p: [a, y + .25, b], text: 'Pick it up', do: () => { this.card = 'have'; Bag.take('card'); Folk.say(['', 'A hostel ID card. “Dipu. Room 7.”'], .5, ['', 'There are only six rooms, somebody has written on the back.']); }}); }
      return;
    }
    const [x, v] = this.HALL; try_(x - 1.2, v, y, 1.7, {p: [x - 1.2, y + 1.15, v], text: 'Go out', do: () => this.leave(w)});
    for (const d of this.doors()) if (!d.last && !(d.push > .05)) try_(d.o.x, d.o.v, y, 1.5, {p: [d.o.x, y + 1.25, d.o.v], text: 'Knock', do: () => this.knock(d)});
  },
  knock(d) { if (Folk.now) return; Night.knock(.5); setTimeout(() => Night.knock(.45), 190); Folk.say(.6, ...(this.late ? [.5] : [['Me', ['Hello?', 'Anybody in?', 'Excuse me?'][floor(random() * 3)]]]), ...Folk.one(this.late ? 'knockn' : 'knock', this.late ? Talk.hostel.knockLate : Talk.hostel.knock)); },
  tick(dt, w) {
    if (!this.built) return; const T = Folk, m = Sky.shown();
    if (!this.card && T.awake) { this.card = 'lies'; this.spot = this.LOST[floor(random() * this.LOST.length)]; }
    const g = this.guard; if (g && !g.path) g.sit = this.asleep; // on his chair, chin on his chest
    if (this.asleep && !this.inside && !w.f && !this.fade) { const d = hypot(g.x - w.x, g.v - w.v), s = this.at_ ? hypot(w.x - this.at_[0], w.v - this.at_[1]) / max(dt, 1e-3) : 0; if (s < 6) this.pace = mix(this.pace || 0, s, min(1, dt * 5)); if (d < 7 && this.pace > 2.2) { this.up = m + 12; T.lines = []; T.line = 0; T.say(['Hostel guard', 'Who’s running there?'], .4, ['Hostel guard', 'Hostel ID card?']); w.turnTo = atan2(g.x - w.x, g.v - w.v); } } this.at_ = [w.x, w.v];
    if (!this.inside || Folk.drag) return;
    if (this.scene) { this.scene.t += dt; while (this.scene?.cues[0]?.[0] <= this.scene.t) this.scene.cues.shift()[1](); return; }
    // By day somebody looks out of a door, and all of them shut as soon as one comes near
    if (this.peeps) for (const p of this.peeps) { const d = hypot(p.d.o.x - w.x, p.d.o.v - w.v); if (p.k && !p.gone) { p.d.push = p.k; if (d < 4.6 && !this.told) { this.told = 1; T.say(['', p.look.she ? 'She looks at me as if she knew me.' : 'He looks at me as if he knew me.'], .5, ['Somebody', 'He’s here.'], .6, ['Somebody else', 'Shut the door.']); } if (d < (this.told ? 2.5 : 1.7)) { p.gone = true; p.d.push = 0; p.d.slow = 0; setTimeout(() => Night.slam(p.d.o.x, p.d.o.v), 240); } } }
    if (!this.within(w)) return; const n = this.room += dt, [bx, , bv] = this.BOARD, sees = !this.seen && hypot(bx - w.x, bv - w.v) < 7.4 && abs(ang(atan2(bx - w.x, bv - w.v) - w.h)) < .5;
    if (sees && n > .8) { this.seen = true; this.room = 1; T.lines = []; T.line = 0; T.know.add('glasses').add('ritual'); if (this.late) T.say(['', 'That’s the platform by the Library.'], .5, ['', 'That’s…']); else T.say(['', 'That’s me.']); Night.heart(.8); }
    if (!this.late && this.seen && n > 6 || !this.late && n > 13) this.thrown(w); else if (this.late && (this.seen && n > 7.5 || n > 20)) this.torch(w);
  },
  NIGHT_THROW_LINES: [
    'Go home. And stay there.',
    'Get used to this. Next time we don’t throw you outside.',
    'Stay off this side after dark. Next time nobody’s letting go.',
  ],
  nightThrowIdx: 0,
  /** Drag player out by the collar down the hostel corridor and shove them outside into a fall. */
  dragOut(w, kind) {
    const g = this.guard, s = this.scene;
    if (!g || !w) { this.leave(w); return; }
    const gx = s?.at?.[0] ?? (this.LAST[0] - .5), gv = s?.at?.[1] ?? this.LAST[1];
    this.scene = null;
    g.off = false; g.sit = false; g.f = 0; g.x = gx; g.v = gv; g.y = Own.place.ground(gx, gv, .6);
    const path = [[w.x, w.v]];
    if (w.v < 54.8) path.push([117.5, 55.3]);
    path.push([this.LAST[0], this.LAST[1]], [120.2, 55.3], [120.2, 51.4]);
    const lines = kind === 'day'
      ? [['Hostel guard', 'Get used to this. He gets his card back — you don’t.'], .8, ['', 'It wasn’t the card he was looking at.']]
      : [['Hostel guard', this.NIGHT_THROW_LINES[this.nightThrowIdx++ % this.NIGHT_THROW_LINES.length]], .7, ['', 'He never picked up the phone.']];
    Folk.startDrag({
      actor: g, w, f: 0, path,
      shoveDir: [0, -1],
      shoveTo: [this.DOOR[0], 45.8],
      onDoorOpen: (x, v, ax, av) => {
        for (const d of this.doors()) if (d.last && (hypot(d.o.x - x, d.o.v - v) < 2.2 || hypot(d.o.x - ax, d.o.v - av) < 2.2)) d.push = 1;
      },
      onMidCut: (pw, pg) => {
        this.room = 0; this.peeps = null;
        for (const d of this.doors()) d.push = undefined;
        pw.x = this.DOOR[0]; pw.v = 46.9; pw.f = 0; pw.h = 0; pw.y = Own.place.ground(pw.x, pw.v, .6);
        pg.x = this.DOOR[0]; pg.v = 47.55; pg.f = 0; pg.h = PI; pg.y = Own.place.ground(pg.x, pg.v, .6);
        return {f: 0, shoveDir: [0, -1], shoveTo: [this.DOOR[0], 45.8]};
      },
      onShove: () => {
        Folk.lines = []; Folk.line = 0; Folk.now = null;
        Folk.bossThrowRecent = 6.5;
        Folk.say(...lines);
      },
      onDone: () => {
        Folk.set(g, 'porter');
      },
    });
  },
  /** By day: a hand on the shoulder. */
  thrown(w) {
    const h = ang(w.h + PI); this.scene = {t: 0, kind: 'day', at: [w.x + sin(h) * .95, w.v + cos(h) * .95, ang(h + PI)], cues: [[.15, () => { Night.patter(w.x, w.v, 0, 1.2); w.turnTo = h; }], [.7, () => { Folk.lines = []; Folk.line = 0; Folk.say(['Hostel guard', 'Wait.'], .5, ['Hostel guard', 'This isn’t your face.'], ['Hostel guard', 'Out.']); }], [4.6, () => { this.card = 'taken'; this.dragOut(w, 'day'); }]]}; w.path = null;
  },
  /** By night: a light in the door. The first time they are only sent away. */
  torch(w) {
    const [x, v] = this.LAST, first = !this.caught++; this.scene = {t: 0, kind: 'night', at: [x - .5, v, -PI / 2], cues: [[.1, () => { Night.click(); w.turnTo = atan2(x - w.x, v - w.v); }], [.9, () => { Folk.lines = []; Folk.line = 0; first ? Folk.say(['Hostel guard', 'Leave this place. Now.'], .3, ['Hostel guard', 'Leave, or else we call the police.']) : Folk.say(['Hostel guard', 'Him again.'], .4, ['Somebody', 'Then it’s tonight.'], .3, ['Somebody', 'Hold him. Take the phone.']); }],
      ...(first ? [[5.4, () => { this.up = Sky.shown() + 6; this.dragOut(w, 'night'); }]] : [[4.4, () => Night.patter(w.x, w.v, 0, 1.6)], [6.2, () => { this.scene.held = true; Night.heart(1); Folk.say(['Me', 'Let go of me! Let…']); }], [8.2, () => { this.scene.cloth = 8.2; }], [10.4, () => this.faint(w)]])]};
  },
  /** Everything goes black, and the next thing they see is dawn.js. */
  faint(w) { this.cut(() => { this.scene = null; this.peeps = null; Folk.hush(); Haunt.stir(); Haunt.reset(); Haunt.k = 1; Haunt.on = true; Own.place.empty = true; Trap.find(); Trap.begin(w); Glass.flat(); Den.s = {t: 0, act: 'dawn', den: null, gift: true}; Haunt.w = w; Haunt.frozen = 1; App.stop(); Voice.stop(); this.fade = null; this.card = 'taken'; Dawn.begin(w, 'hostel'); }, 1.5); },
  /** Held: they can't walk. */
  get holds() { return !!this.scene || !!this.fade || Loop.stops || (typeof Home !== 'undefined' && Home.on); },
  light() {
    const s = this.scene; if (!this.inside) return null; if (s?.kind === 'night') return [mix(s.at[0], Folk.w.x, .45), 1.15, -mix(s.at[1], Folk.w.v, .45), -.85 * sm(s.t / .25)]; const [x, v] = this.TABLE; return this.within(Folk.w) || hypot(Folk.w.x - this.LAST[0], Folk.w.v - this.LAST[1]) < 5 ? [x + .35, 1.25, -(v - .1), Haunt.calm ? .8 : .8 + .06 * sin(Folk.t * 9) * sin(Folk.t * 5.3)] : null;
  },
  // ---- What one sees ----
  /** The faces on it: rendered by the game itself, one small picture each. */
  face(p, how) { const c = document.createElement('canvas'), [x, v] = [40, -120], y = 0; c.width = 200; c.height = 240; return Desk.shoot({x: x + .02, y: 1.62, v: v - .78, h: 0, fov: .56, who: r => { r.cube(x, y, v + .42, 3, 3, .05, 0, how.back || [.62, .66, .64]); Photos.figure(r, x, y, v, p, {h: PI + .06, ...how}); }}, c) ? c : null; },
  board(gl) {
    if (this.tex && this.gl === gl) return this.tex; const seven = this.faces ??= [...Photos.all().filter(p => p.taken).slice(-7).map(p => [p, {dark: true}, p.taken]), [Desk.YOU, {back: [.80, .76, .68]}, 0]].map(q => ({q})), next = seven.find(f => !f.c); if (next) { next.c = this.face(next.q[0], next.q[1]); return null; } // one in every picture of the game, so that nothing stutters
    const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 1280; c.height = 800; g.fillStyle = '#a8855a'; g.fillRect(0, 0, 1280, 800); for (let i = 0; i < 2600; i++) { g.fillStyle = i % 2 ? 'rgba(70,45,20,.14)' : 'rgba(255,230,180,.12)'; g.fillRect(Photos.luck(i) * 1280, Photos.luck(i + .5) * 800, 3, 3); }
    const paper = (x, y, w, h, a, col, f) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = 'rgba(30,18,8,.35)'; g.fillRect(-w / 2 + 6, -h / 2 + 8, w, h); g.fillStyle = col; g.fillRect(-w / 2, -h / 2, w, h); f?.(w, h); g.fillStyle = '#b3261e'; g.beginPath(); g.arc(0, -h / 2 + 9, 7, 0, 7); g.fill(); g.restore(); }, INK = '#2a211b', RED = '#a5281f', pen = (s, x, y, size, col = INK) => { g.fillStyle = col; g.font = `${size}px "Segoe Print", "Bradley Hand", cursive`; g.textAlign = 'center'; g.fillText(s, x, y); };
    // The plan of the campus, with one place on it circled
    paper(1010, 250, 430, 330, .03, '#e9e2cf', (w, h) => { g.strokeStyle = INK; g.lineWidth = 3; const X = x => (x - 40) * 1.75, Y = v => -(v + 6) * 1.75; for (const [a, b, c2, d] of [[-21, 0, 16, 18], [36, -22, 100, 14], [86, 48, 122, 57]]) g.strokeRect(X(a), Y(d), X(c2) - X(a), Y(b) - Y(d)); g.beginPath(); g.moveTo(X(6), Y(-70)); g.lineTo(X(7), Y(-40)); g.lineTo(X(-2), Y(-8)); g.stroke(); const p = Offering.place(), x = X(p?.x ?? 6), y = Y(p?.v ?? 14); g.strokeStyle = RED; g.lineWidth = 6; for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(x, y, 25 + i * 2, 20 + i * 2, i * .3, 0, 7); g.stroke(); } pen('4:00', x + 92, y + 72, 44, RED); });
    // Those of the years before, in an uneven row, and a thread from each to the one in the middle
    const at = [[120, 150], [310, 118], [505, 160], [700, 122], [118, 590], [300, 655], [1130, 640]], me = [660, 500]; for (const [i, f] of seven.slice(0, 7).entries()) paper(...at[i], 138, 178, (Photos.luck(i * 3 + 2) - .5) * .16, '#ece5d4', () => { g.drawImage(f.c, 20, 24, 160, 176, -60, -80, 120, 132); pen(f.q[2], 0, 80, 24); });
    paper(...me, 250, 318, -.025, '#f3ecda', () => { g.drawImage(seven[7].c, 12, 14, 176, 200, -110, -142, 220, 250); pen(`${new Date().getFullYear()}`, 0, 144, 34, RED); });
    g.strokeStyle = RED; g.lineWidth = 3; for (const [x, y] of at) { g.beginPath(); g.moveTo(x, y - 80); g.quadraticCurveTo((x + me[0]) / 2, (y + me[1]) / 2 + 26, me[0], me[1] - 150); g.stroke(); } paper(905, 640, 190, 130, .07, '#e8dfa8', () => { pen('forgets the', 0, -14, 25); pen('charger. always.', 0, 22, 25); }); paper(470, 420, 150, 96, -.09, '#d8e2dc', () => { pen('jacket: fits', 0, 8, 23); });
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); this.gl = gl; this.canvas = c; return this.tex = t;
  },
  /** Before the picture is begun: the board is painted while they are still in the corridor. */
  prepare() { const gl = Own.scene?.gl; if (gl && this.built && this.inside && !(this.tex && this.gl === gl)) this.board(gl); },
  draw(r, w) {
    if (!this.built) return; r.rise = 0; const t = Folk.t, still = Haunt.calm ? 0 : 1;
    if (!this.inside) { // his chair, and the card that somebody has lost
      const g = this.guard; if (this.asleep && g && hypot(g.x - w.x, g.v - w.v) < 40) { const wood = [.34, .20, .12]; r.cube(g.x, g.y + .40, g.v, .48, .05, .46, g.h, wood); r.cube(g.x - sin(g.h) * .22, g.y + .62, g.v - cos(g.h) * .22, .46, .42, .04, g.h, wood); for (const [a, b] of [[-.2, -.2], [.2, -.2], [-.2, .2], [.2, .2]]) r.cube(g.x + a, g.y, g.v + b, .04, .40, .04, 0, wood); }
      if (this.card === 'lies' && !w.f) { const [x, v] = this.spot, y = Own.place.ground(x, v, .6) + .006; if (hypot(x - w.x, v - w.v) < 16) { r.cube(x, y, v, .15, .008, .10, .6, [.93, .95, .96]); r.cube(x - .02, y + .004, v + .01, .06, .008, .05, .6, [.22, .42, .72]); let a = [x + .06, y + .008, v + .05]; for (const [p, q] of [[.17, .09], [.24, -.03], [.15, -.12], [.05, -.10]]) { const b = [x + p, y + .008, v + q]; r.bar(a, b, .009, [.16, .32, .66]); a = b; } } }
      return;
    }
    if (this.peeps) for (const p of this.peeps) if (p.k && !p.gone) { const o = p.d.o; Photos.figure(r, o.x - .20, w.y, o.v + .30, p.look, {h: atan2(w.x - o.x, w.v - o.v), lean: .03 * sin(t + p.i) * still}); }
    { const [x, v] = this.LAST; if (!this.doors().some(d => d.last && Own.place.swing.get(d.o.id) > .1)) r.bar([x + .125, w.y + .012, v - .42], [x + .125, w.y + .012, v + .42], .016, [1.6, 1.05, .45], .016, Offering.glow(r.gl, 'flame')); }
    const [bx, by, bv] = this.BOARD, gl = r.gl, {u} = r.lit, W = 2.9, H = W * 800 / 1280, wood = [.22, .13, .08]; for (const s of [-1, 1]) { r.cube(bx - .03, w.y + by + s * (H / 2 + .02) - .025, bv, .05, .05, W + .12, 0, wood); r.cube(bx - .03, w.y + by - H / 2, bv + s * (W / 2 + .03), .05, H, .06, 0, wood); }
    if (this.tex && this.gl === gl) { gl.bindTexture(gl.TEXTURE_2D, this.tex); gl.uniformMatrix4fv(u.model, false, matrixOf(bx, w.y + by, bv, PI / 2, 0, 0, [W, H, 1])); gl.uniform3f(u.stretch, 1, 1, 1); gl.uniform4f(u.paint, 0, 0, 0, 0); gl.bindVertexArray(r.quad.vao); gl.drawArrays(gl.TRIANGLES, 0, r.quad.n); gl.bindTexture(gl.TEXTURE_2D, r.sheet); }
    const [x, v] = this.TABLE; Offering.light(r, x + .35, w.y + .76, v - .1, .17, 1, 1.4); Offering.light(r, x - .5, w.y + .76, v + .22, .10, 3, 1.4);
    // By day they stand round the table with their backs bent, and then all of them look up
    if (this.peeps?.length) { const k = Haunt.calm ? (this.room > .5 ? 1 : 0) : sm((this.room - .5) / .5), all = [[-1.15, -.92, 21], [-.12, -1.0, 5], [.92, -.94, 33], [1.5, -.42, 12], [-1.0, .98, 47]]; for (const [a, b, n] of all) { const px = x + a, pv = v + b, to = atan2(x - px, v - pv), me = ang(atan2(w.x - px, w.v - pv) - to); Photos.figure(r, px, w.y, pv, Photos.someone(1500 + n), {h: to + .35 * k * cl(me, -1.6, 1.6), face: k * cl(me * .65, -1.1, 1.1), lean: mix(.20, .03, k)}); } }
    const s = this.scene; if (!s) return; const look = this.guard.look, near = s.held ? [w.x + sin(w.h) * .72, w.v + cos(w.h) * .72, ang(w.h + PI)] : s.at; const walk = s.kind === 'night' && this.caught > 1 ? sm((s.t - 4.2) / 1.8) : 0, X = s.held ? near[0] : mix(s.at[0], w.x + (s.at[0] - w.x) * .25, walk), V = s.held ? near[1] : mix(s.at[1], w.v + (s.at[1] - w.v) * .25, walk), H_ = atan2(w.x - X, w.v - V), hand = s.held ? q => [[q * .20, 1.42, .52], [q * .30, 1.26, .24]] : s.kind === 'day' ? q => q > 0 ? [[.14, 1.38, .58], [.28, 1.24, .26]] : [[-.22, .84, .05], [-.24, 1.1, .02]] : q => q > 0 ? [[.16, 1.32, .44], [.27, 1.14, .16]] : [[-.22, .84, .05], [-.24, 1.1, .02]];
    Photos.figure(r, X, w.y, V, look, {h: H_, arms: hand, gait: s.t, go: walk > 0 && walk < 1 ? .8 : 0, mouth: Folk.now?.who === 'Hostel guard' ? .5 + .5 * sin(t * 13) : 0}); if (s.kind === 'night' && !s.held) r.bar([X + sin(H_) * .42, w.y + 1.32, V + cos(H_) * .42], [X + sin(H_) * .60, w.y + 1.33, V + cos(H_) * .60], .030, [.10, .11, .13], .042);
    if (s.kind === 'night' && this.caught > 1 && s.t > 4) for (const q of [-1, 1]) { const d = mix(2.4, .62, sm((s.t - 4.2) / 1.9)), a = w.h + q * 1.05; Photos.figure(r, w.x + sin(a) * d, w.y, w.v + cos(a) * d, Photos.someone(q > 0 ? 1533 : 1512), {h: atan2(-sin(a), -cos(a)), gait: s.t, go: s.held ? 0 : .8, arms: s.held ? z => [[z * .16, 1.30, .46], [z * .28, 1.16, .2]] : undefined}); }
    if (s.cloth) { const k = sm((s.t - s.cloth) / 1.3), d = mix(.50, .20, k), y = w.y + mix(1.15, 1.56, k); r.cube(w.x + sin(w.h) * d, y - .11, w.v + cos(w.h) * d, .34, .22, .05, w.h, [.86, .84, .78]); }
  },
};
