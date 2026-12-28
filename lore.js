'use strict';
// What lies about to be found by day: papers in other places on every visit, a coffee to be fetched, the empty chair in the
// photograph, and their own desk. Sitting down there wakes the darker talk (Folk.awake). It is all forgotten on the next visit.
const Lore = {
  /** Their own desk in the Startup Incubation Centre. 'arrow': beside the door of the Technical Officer; 'poster': under the SmartQrNav poster. Whoever sits in the other one is Ponit (ponit.js). */
  MINE: 'arrow', SEATS: {arrow: [-8.08, 3.18], poster: [-8.08, 5.8]}, get SEAT() { return Object.values(this.SEATS); }, get mine() { return this.SEATS[this.MINE]; },
  papers: null, reading: null, read: new Set(), tex: new Map(), visits: 0, VISITS: 4, note: 0, noteWritten: false, writing: null,
  NOTE_WHO: 'Note to self',
  NOTE_DAY: 'Office gave me this white cane today. Said if I’m building SmartQrNav, I should walk like a blind person does.\n\nMakes sense, I suppose. Except nobody else on the team got one. Ponit just laughed when I asked.\n\nAnd when I took it from the Director’s assistant, she didn’t say it was for testing.\nShe said, “Keep it close. You’ll get used to it faster than you think.”',
  NOTE_NIGHT_ADD: '\n\n~~Keep it close.~~\nYou’ll need it in the morning.',
  /** The notepad on the side desk right next to the player's chair in Startup Incubation Centre. */
  deskSpot() {
    if (!Own.on || Own.L?.base !== 'nielit') return null;
    const [mx, mv] = this.mine, nx = mx - .14, nv = this.MINE === 'arrow' ? mv - .62 : mv + .62;
    const y = (Own.ys?.[0] || 0) + upAt(Own.L, 0, nx, nv) + .765;
    return {x: nx, v: nv, y, f: 0, h: .18, c: '#dfe9f2', who: this.NOTE_WHO};
  },
  /** Soft pen-on-paper scratch (obeys silent mode Q). */
  penSound() {
    const c = Voice.ctx; if (!Voice.on || !c || c.state !== 'running') return;
    const t = c.currentTime, n = max(1, floor(c.sampleRate * .045)), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (random() * 2 - 1) * (1 - i / n) ** 1.5;
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = b; f.type = 'bandpass'; f.frequency.value = 2600 + random() * 900; f.Q.value = 2.4;
    g.gain.setValueAtTime(.026, t); g.gain.exponentialRampToValueAtTime(.0008, t + .045);
    s.connect(f).connect(g).connect(c.destination); s.start(t);
  },
  renderBody(body, text) {
    body.replaceChildren();
    const el = (t, c, s) => { const q = document.createElement(t); if (c) q.className = c; q.textContent = s; return q; };
    text.split('~~').forEach((s, i) => body.append(i % 2 ? el('s', '', s) : s));
  },
  writeNote() {
    const d = this.deskSpot(); if (!d) return;
    this.noteWritten = true; this.tex.delete('myNote');
    if (typeof Folk !== 'undefined' && Folk.know) Folk.know.add('cane');
    const full = this.NOTE_DAY;
    this.reading = {...d, n: 'myNote', t: full, mine: true}; this.up = 0;
    const e = Folk.el('book'), el = (t, c, s) => { const q = document.createElement(t); if (c) q.className = c; q.textContent = s; return q; }, body = el('p', 'what', '');
    e.replaceChildren(el('p', 'who', this.NOTE_WHO), body);
    e.classList.add('sheet'); e.style.setProperty('--sheet', d.c); e.hidden = false; e.scrollTop = 0;
    e.onclick = () => this.stepNote();
    if (Haunt.calm) { body.textContent = full; this.writing = null; }
    else { this.writing = {full, n: 0, acc: 0, sound: 0, body}; this.penSound(); }
  },
  readNote(night = false) {
    const d = this.deskSpot(); if (!d) return;
    const t = night ? this.NOTE_DAY + this.NOTE_NIGHT_ADD : this.NOTE_DAY;
    this.open({...d, n: night ? 'myNoteNight' : 'myNote', t, mine: true});
    const e = Folk.el('book'); e.onclick = () => this.stepNote();
  },
  /** Finish writing if still typing, otherwise close the sheet. */
  stepNote() {
    if (!this.reading) return false;
    if (this.writing) {
      const w = this.writing; this.writing = null;
      this.renderBody(w.body, w.full);
      return true;
    }
    this.shut();
    return true;
  },
  /** The first step in: always before the gate. Who has been here a few times sometimes finds themselves at their desk, a video running. */
  enter(w, put) {
    if (this.entered || !Own.on || Own.L?.base !== 'nielit') return; this.entered = true; if (this.MINE === 'poster') Folk.AT.ne = [...this.SEATS.arrow, -90, 0, 1]; let n = 0; try { n = +localStorage.getItem('visits') || 0; localStorage.setItem('visits', n + 1); } catch {} this.visits = n; if (n < this.VISITS || random() > .34 || Sky.goal(Sky.pick) < 300) return false; this.sit(w, put); Desk.go(['xoutube/app', 'xoutube/road', 'xoutube/corridor'][floor(random() * 3)]); return true;
  },
  /** On the chair, with the screen before them; they get up beside it. */
  sit(w, put) { const [x, v] = this.mine; let q = null; for (let r = .5; r < 1.8 && !q; r += .1) for (let i = 0; i < 16 && !q; i++) { const a = PI * 1.5 + (i % 2 ? 1 : -1) * i * .2, p = [x + sin(a) * r, v + cos(a) * r]; if (!Own.place.hit(...p, .26, Own.ys[0] + .5)) q = p; } put?.(...(q || [w.x, w.v]), -90); Desk.open(); if (!Folk.awake) { Folk.awake = true; this.note = 45 + 60 * random(); } },
  /** Another handful of papers for this visit: on tables, pinned to boards, on the benches of the classes. */
  scatter() {
    const spots = Trap.spots.map(q => ({...q})), L = Own.L, desks = Folk.classes.map(k => { const d = k.pupils[floor(random() * k.pupils.length)]; return d && {x: d.x + sin(d.h) * .56, v: d.v + cos(d.h) * .56, y: d.y + .757, f: d.f, h: d.h + PI + .3 * (random() - .5), class: true}; }).filter(Boolean), mix_ = a => { for (let i = a.length - 1; i > 0; i--) { const j = floor(random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }, all = [...mix_(spots), ...mix_(desks).slice(0, 7)].sort(() => random() - .5), out = [], text = mix_([...PAPERS]);
    for (const q of all) { if (out.length >= 30 || !text.length) break; if (out.some(p => p.f === q.f && hypot(p.x - q.x, p.v - q.v) < 2.4) || out.filter(p => p.f === q.f && !p.class).length > 9 && !q.class) continue; out.push({...q, n: out.length, ...text.pop(), h: q.hang ? q.h : q.class ? q.h : q.h}); } this.papers = out;
  },
  tick(dt, w) {
    if (this.writing) {
      const wr = this.writing; wr.acc += dt * 34;
      const next = min(wr.full.length, floor(wr.acc));
      if (next > wr.n) {
        wr.n = next;
        wr.body.textContent = wr.full.slice(0, next);
        if ((wr.sound -= dt) <= 0 && !/\s/.test(wr.full[next - 1] || '')) { wr.sound = .09 + random() * .07; this.penSound(); }
      }
      if (wr.n >= wr.full.length) { this.writing = null; this.renderBody(wr.body, wr.full); }
    }
    if (!this.papers) { if (this.t_ === undefined) this.t_ = 0; if ((this.t_ += dt) > 1.5 && Trap.house !== null && Trap.house && Trap.ready()) this.scatter(); return; } this.w = w;
    if (this.reading && (this.up = (this.up || 0) + dt) > .5 && w.go > .3) this.shut();
    if (Folk.awake && w.f === 2 && !this.chair && !Folk.now) { const q = Photos.place().at(-1); if (q && w.v < q.v && hypot(q.x - w.x, q.v - w.v) < 2.7 && abs(ang(atan2(q.x - w.x, q.v - w.v) - w.h)) < .5) { this.chair = true; Folk.know.add('chair'); Folk.say(['', 'One chair is empty.'], 1.4, ['', 'They’re all looking at it.']); } }
    if (this.note > 0 && (this.note -= dt) <= 0) Desk.ping('XIELIT Official Group', 'when is the ritual?');
  },
  offers(w, try_) {
    const [x, v] = this.mine, y = w.y; if (!w.f && !Sky.powerOff()) try_(x, v, y, 1.7, {p: [x, y + .75, v], text: 'Sit down', do: () => { this.sit(w, (a, b, h) => Folk.put(a, b, h)); }});
    if (!w.f) { const d = this.deskSpot(); if (d) try_(d.x, d.v, y, 1.45, {p: [d.x, d.y + .06, d.v], text: this.noteWritten ? 'Read your note' : 'Write a note', do: () => this.noteWritten ? this.readNote(false) : this.writeNote()}); }
    if (w.f === 1 && !Bag.has('coffee')) try_(-18.6, 12.6, y, 1.9, {p: [-18.6, y + 1.05, 12.6], text: 'Take a coffee', do: () => { Bag.take('coffee'); if (Folk.errand === 'coffee') { Folk.errand = 'carry'; Folk.say(['', 'Hot. Now down to Tuli, before it isn’t.']); } else Folk.say(...Folk.one('coffee', Folk.awake ? [...Talk.coffee, ...Talk.coffeeDark] : Talk.coffee)); }});
    if (Folk.awake) for (const p of this.papers || []) if (p.f === w.f) try_(p.x, p.v, p.hang ? w.y : p.y - .7, 1.5, {p: [p.x, p.y + .06, p.v], text: 'Read', do: () => this.open(p)});
  },
  nightOffer(w, at) {
    if (this.reading) return {fixed: true, text: 'Close', do: () => this.stepNote()};
    const d = this.deskSpot();
    if (d && w.f === 0 && at(d.x, d.v, 1.5, .6)) return {p: [d.x, d.y + .06, d.v], text: 'Read your note', do: () => this.readNote(true)};
    return null;
  },
  open(p) {
    this.reading = p; this.writing = null; this.up = 0; this.read.add(p.n); if (p.k) Folk.know.add(p.k); const e = Folk.el('book'), el = (t, c, s) => { const q = document.createElement(t); if (c) q.className = c; q.textContent = s; return q; }, body = el('p', 'what', ''); this.renderBody(body, p.t); e.replaceChildren(...(p.who ? [el('p', 'who', p.who)] : []), body); e.classList.add('sheet'); e.style.setProperty('--sheet', p.c || '#ece6d6'); e.hidden = false; e.scrollTop = 0; e.onclick = () => this.stepNote();
  },
  shut() { if (!this.reading) return; this.reading = null; this.writing = null; const e = Folk.el('book'); e.hidden = true; e.onclick = null; e.classList.remove('sheet'); e.replaceChildren(); },
  /** The writing on a paper, as one sees it lying there. */
  sheet(p, gl) {
    let t = this.tex.get(p.n); if (t && this.gl === gl) return t; if (this.gl !== gl) { this.tex.clear(); this.gl = gl; } const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 256; c.height = 340; g.fillStyle = p.c || '#ece6d6'; g.fillRect(0, 0, 256, 340); g.fillStyle = '#2b3354'; let y = 40; if (p.who) { g.font = '700 17px Hind, sans-serif'; g.fillText(p.who, 18, 34, 220); g.fillRect(18, 42, 220, 1.5); y = 72; } g.font = '20px "Segoe Print", "Bradley Hand", cursive'; for (const l of p.t.replace(/~~/g, '').split('\n')) { let s = ''; for (const q of l.split(' ')) { if (g.measureText(s + q).width > 222) { g.fillText(s, 18, y); y += 27; s = ''; } s += q + ' '; } g.fillText(s, 18, y); y += 27; if (y > 330) break; }
    t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); this.tex.set(p.n, t); return t;
  },
  drawNote(r, w, night = false) {
    const d = this.deskSpot(); if (!d || d.f !== w.f || this.reading?.mine || hypot(d.x - w.x, d.v - w.v) > 14) return;
    const gl = r.gl, {u} = r.lit; r.rise = 0;
    const dist = hypot(d.x - w.x, d.v - w.v);
    if (dist >= 7) { r.cube(d.x, d.y, d.v, .15, .004, .2, d.h, colour(d.c)); return; }
    const key = night ? 'myNoteNight' : this.noteWritten ? 'myNote' : 'myNoteBlank';
    const txt = night ? this.NOTE_DAY + this.NOTE_NIGHT_ADD : this.noteWritten ? this.NOTE_DAY : '\n\n\n\n';
    const t = this.sheet({n: key, who: this.noteWritten || night ? this.NOTE_WHO : '', t: txt, c: d.c}, gl);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.uniformMatrix4fv(u.model, false, matrixOf(d.x, d.y + .006, d.v, d.h, -PI / 2, 0, [.15, .2, 1]));
    gl.uniform3f(u.stretch, 1, 1, 1); gl.uniform4f(u.paint, 0, 0, 0, 0);
    gl.bindVertexArray(r.quad.vao); gl.drawArrays(gl.TRIANGLES, 0, r.quad.n);
    gl.bindTexture(gl.TEXTURE_2D, r.sheet);
  },
  draw(r, w) {
    this.drawNote(r, w, false);
    if (!this.papers) return; const gl = r.gl, {u} = r.lit; r.rise = 0; for (const p of this.papers) { const d = hypot(p.x - w.x, p.v - w.v); if (p.f !== w.f || d > 14 || p === this.reading) continue; const t = d < 7 ? this.sheet(p, gl) : null, s = p.hang ? 1.25 : 1; if (!t) { if (!p.hang) r.cube(p.x, p.y, p.v, .15, .003, .2, p.h, colour(p.c || '#ece6d6')); continue; }
      gl.bindTexture(gl.TEXTURE_2D, t); gl.uniformMatrix4fv(u.model, false, p.hang ? matrixOf(p.x + sin(p.h) * .012, p.y, p.v + cos(p.h) * .012, p.h, 0, .05 * (p.n % 3 - 1), [.15 * s, .2 * s, 1]) : matrixOf(p.x, p.y + .006, p.v, p.h, -PI / 2, 0, [.15, .2, 1])); gl.uniform3f(u.stretch, 1, 1, 1); gl.uniform4f(u.paint, 0, 0, 0, 0); gl.bindVertexArray(r.quad.vao); gl.drawArrays(gl.TRIANGLES, 0, r.quad.n); gl.bindTexture(gl.TEXTURE_2D, r.sheet); }
  },
};
