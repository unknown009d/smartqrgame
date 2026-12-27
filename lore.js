'use strict';
// What lies about to be found by day: papers in other places on every visit, a coffee to be fetched, the empty chair in the
// photograph, and their own desk. Sitting down there wakes the darker talk (Folk.awake). It is all forgotten on the next visit.
const Lore = {
  /** Their own desk in the Startup Incubation Centre. 'arrow': beside the door of the Technical Officer; 'poster': under the SmartQrNav poster. Whoever sits in the other one is Ponit (ponit.js). */
  MINE: 'arrow', SEATS: {arrow: [-8.08, 3.18], poster: [-8.08, 5.8]}, get SEAT() { return Object.values(this.SEATS); }, get mine() { return this.SEATS[this.MINE]; },
  papers: null, reading: null, read: new Set(), tex: new Map(), visits: 0, VISITS: 4, note: 0,
  /** The first step in: always before the gate. Who has been here a few times sometimes finds themselves at their desk, a video running. */
  enter(w, put) {
    if (this.entered || !Own.on || Own.L?.base !== 'nielit') return; this.entered = true; if (this.MINE === 'poster') Folk.AT.ne = [...this.SEATS.arrow, -90, 0, 1]; let n = 0; try { n = +localStorage.getItem('visits') || 0; localStorage.setItem('visits', n + 1); } catch {} this.visits = n; if (n < this.VISITS || random() > .34 || Sky.goal(Sky.pick) < Haunt.END) return false; this.sit(w, put); Desk.go(['xoutube/app', 'xoutube/road', 'xoutube/corridor'][floor(random() * 3)]); return true;
  },
  /** On the chair, with the screen before them; they get up beside it. */
  sit(w, put) { const [x, v] = this.mine; let q = null; for (let r = .5; r < 1.8 && !q; r += .1) for (let i = 0; i < 16 && !q; i++) { const a = PI * 1.5 + (i % 2 ? 1 : -1) * i * .2, p = [x + sin(a) * r, v + cos(a) * r]; if (!Own.place.hit(...p, .26, Own.ys[0] + .5)) q = p; } put?.(...(q || [w.x, w.v]), -90); Desk.open(); if (!Folk.awake) { Folk.awake = true; this.note = 45 + 60 * random(); } },
  /** Another handful of papers for this visit: on tables, pinned to boards, on the benches of the classes. */
  scatter() {
    const spots = Trap.spots.map(q => ({...q})), L = Own.L, desks = Folk.classes.map(k => { const d = k.pupils[floor(random() * k.pupils.length)]; return d && {x: d.x + sin(d.h) * .56, v: d.v + cos(d.h) * .56, y: d.y + .757, f: d.f, h: d.h + PI + .3 * (random() - .5), class: true}; }).filter(Boolean), mix_ = a => { for (let i = a.length - 1; i > 0; i--) { const j = floor(random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }, all = [...mix_(spots), ...mix_(desks).slice(0, 7)].sort(() => random() - .5), out = [], text = mix_([...PAPERS]);
    for (const q of all) { if (out.length >= 30 || !text.length) break; if (out.some(p => p.f === q.f && hypot(p.x - q.x, p.v - q.v) < 2.4) || out.filter(p => p.f === q.f && !p.class).length > 9 && !q.class) continue; out.push({...q, n: out.length, ...text.pop(), h: q.hang ? q.h : q.class ? q.h : q.h}); } this.papers = out;
  },
  tick(dt, w) {
    if (!this.papers) { if (this.t_ === undefined) this.t_ = 0; if ((this.t_ += dt) > 1.5 && Trap.house !== null && Trap.house && Trap.ready()) this.scatter(); return; } this.w = w;
    if (this.reading && (this.up = (this.up || 0) + dt) > .5 && w.go > .3) this.shut();
    if (Folk.awake && w.f === 2 && !this.chair && !Folk.now) { const q = Photos.place().at(-1); if (q && w.v < q.v && hypot(q.x - w.x, q.v - w.v) < 2.7 && abs(ang(atan2(q.x - w.x, q.v - w.v) - w.h)) < .5) { this.chair = true; Folk.know.add('chair'); Folk.say(['', 'One chair is empty.'], 1.4, ['', 'They’re all looking at it.']); } }
    if (this.note > 0 && (this.note -= dt) <= 0) Desk.ping('XIELIT Official Group', 'when is the ritual?');
  },
  offers(w, try_) {
    const [x, v] = this.mine, y = w.y; if (!w.f) try_(x, v, y, 1.7, {p: [x, y + .75, v], text: 'Sit down', do: () => { this.sit(w, (a, b, h) => Folk.put(a, b, h)); }});
    if (w.f === 1 && Folk.errand !== 'carry') try_(-18.6, 12.6, y, 1.9, {p: [-18.6, y + 1.05, 12.6], text: 'Take a coffee', do: () => { if (Folk.errand === 'coffee') { Folk.errand = 'carry'; Folk.say(['', 'Hot. Now down to Tuli, before it isn’t.']); } else Folk.say(...Folk.one('coffee', Folk.awake ? [...Talk.coffee, ...Talk.coffeeDark] : Talk.coffee)); }});
    if (Folk.awake) for (const p of this.papers || []) if (p.f === w.f) try_(p.x, p.v, p.hang ? w.y : p.y - .7, 1.5, {p: [p.x, p.y + .06, p.v], text: 'Read', do: () => this.open(p)});
  },
  open(p) {
    this.reading = p; this.up = 0; this.read.add(p.n); if (p.k) Folk.know.add(p.k); const e = Folk.el('book'), el = (t, c, s) => { const q = document.createElement(t); if (c) q.className = c; q.textContent = s; return q; }, body = el('p', 'what', ''); p.t.split('~~').forEach((s, i) => body.append(i % 2 ? el('s', '', s) : s)); e.replaceChildren(...(p.who ? [el('p', 'who', p.who)] : []), body); e.classList.add('sheet'); e.style.setProperty('--sheet', p.c || '#ece6d6'); e.hidden = false; e.scrollTop = 0;
  },
  shut() { if (!this.reading) return; this.reading = null; const e = Folk.el('book'); e.hidden = true; e.classList.remove('sheet'); e.replaceChildren(); },
  /** The writing on a paper, as one sees it lying there. */
  sheet(p, gl) {
    let t = this.tex.get(p.n); if (t && this.gl === gl) return t; if (this.gl !== gl) { this.tex.clear(); this.gl = gl; } const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 256; c.height = 340; g.fillStyle = p.c || '#ece6d6'; g.fillRect(0, 0, 256, 340); g.fillStyle = '#2b3354'; let y = 40; if (p.who) { g.font = '700 17px Hind, sans-serif'; g.fillText(p.who, 18, 34, 220); g.fillRect(18, 42, 220, 1.5); y = 72; } g.font = '20px "Segoe Print", "Bradley Hand", cursive'; for (const l of p.t.replace(/~~/g, '').split('\n')) { let s = ''; for (const q of l.split(' ')) { if (g.measureText(s + q).width > 222) { g.fillText(s, 18, y); y += 27; s = ''; } s += q + ' '; } g.fillText(s, 18, y); y += 27; if (y > 330) break; }
    t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); this.tex.set(p.n, t); return t;
  },
  draw(r, w) {
    if (!this.papers) return; const gl = r.gl, {u} = r.lit; r.rise = 0; for (const p of this.papers) { const d = hypot(p.x - w.x, p.v - w.v); if (p.f !== w.f || d > 14 || p === this.reading) continue; const t = d < 7 ? this.sheet(p, gl) : null, s = p.hang ? 1.25 : 1; if (!t) { if (!p.hang) r.cube(p.x, p.y, p.v, .15, .003, .2, p.h, colour(p.c || '#ece6d6')); continue; }
      gl.bindTexture(gl.TEXTURE_2D, t); gl.uniformMatrix4fv(u.model, false, p.hang ? matrixOf(p.x + sin(p.h) * .012, p.y, p.v + cos(p.h) * .012, p.h, 0, .05 * (p.n % 3 - 1), [.15 * s, .2 * s, 1]) : matrixOf(p.x, p.y + .006, p.v, p.h, -PI / 2, 0, [.15, .2, 1])); gl.uniform3f(u.stretch, 1, 1, 1); gl.uniform4f(u.paint, 0, 0, 0, 0); gl.bindVertexArray(r.quad.vao); gl.drawArrays(gl.TRIANGLES, 0, r.quad.n); gl.bindTexture(gl.TEXTURE_2D, r.sheet); }
  },
};
