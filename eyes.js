'use strict';
// Meditating in the game: whoever sits (seat.js) can close their eyes. What they see then is meditate.js and meditate-world.js; this file joins the two.
// Both are large and are only fetched once somebody sits down. When one of them changes, its number in [FILES] goes up.
//   While the eyes are shut the campus waits ([sim.hold]) and nobody is heard; out of the body it goes on, as they see it from above ([Med.live]).
//   What it gives them is calm.js. Whoever holds their breath too long dies of it, and stands at the gate again.
const Eyes = {
  FILES: ['meditate.js?v=74', 'meditate-world.js?v=9'],
  on: false, stage: '', t: 0, last: 0, due: 0, held: new Set(), btn: null, box: null, hears: true,
  WAY: {KeyW: [1, 0], ArrowUp: [1, 0], KeyS: [-1, 0], ArrowDown: [-1, 0], KeyA: [0, -1], ArrowLeft: [0, -1], KeyD: [0, 1], ArrowRight: [0, 1]},
  get quiet() { return App.quietly || !Voice.on; },

  // ---- Beginning ----
  fetch() { return this.files ??= (async () => { for (const f of this.FILES) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = f; s.onload = ok; s.onerror = () => { s.remove(); no(Error(f)); }; document.head.append(s); }); })().catch(e => { this.files = null; throw e; }); },
  /** Sitting still, with nothing else going on. */
  can(w) { const b = document.body; return !!Seat.on && Seat.k >= 1 && !Seat.busy && !this.on && !Seat.on.calm && !Folk.with && !(typeof Lore !== 'undefined' && Lore.reading) && !Inspect.on && !Bag.on && !Bag.held && !Wheel.on && !b.classList.contains('phone-land') && Calm.shown === undefined && (Seat.use.raised() || document.getElementById('lines').hidden); },
  /** The word for it, over the one for getting up. */
  word(w) {
    if (this.bared && (!document.body.classList.contains('away') || Haunt.on)) { this.bared = false; document.body.classList.remove('bare'); if (!Sprint.dropped.cane && !(typeof Visit !== 'undefined' && Visit.on)) w.cane = true; }
    const on = this.can(w), e = this.btn; if (on && Seat.t > .4) this.fetch().catch(() => {}); if (e.hidden === on) e.hidden = !on; if (!on) return; const up = Seat.use.raised(), k = Touch.on ? 0 : up ? Seat.use.wide() / 2 + 24 : this.beside() ? innerWidth / 2 - this.beside() + 14 : 0, y = Touch.on ? innerHeight * .72 : innerHeight * .9 - 94, m = `translate(${(innerWidth / 2 - k - (k ? e.offsetWidth : e.offsetWidth / 2)).toFixed(1)}px,${y.toFixed(1)}px)`;
    e.classList.toggle('off', up && Touch.on); if (e.style.transform !== m) e.style.transform = m; const c = Touch.on ? '' : Pad.on ? Pad.key('torch') : 'Z'; if (this.cap !== c) { this.cap = c; e.firstElementChild.innerHTML = c; e.firstElementChild.hidden = !c; } if (Pad.on && Pad.was[3] && !this.pad3) this.shut(w); this.pad3 = Pad.on && Pad.was[3];
  },
  /** Where the lowered phone begins, so that the words stand beside it and not on it. Measured once for each time they sit down; 0: there's none in the hand. */
  beside() {
    if (Seat.use.raised() || document.body.matches('.away, .holstered, .nophone')) { this.left = 0; return 0; } if (this.left && this.of === Seat.on) return this.left; const b = document.getElementById('phone')?.getBoundingClientRect(); if (!b || b.width < 10 || b.top > innerHeight - 60 || Seat.t < .3) return 0; this.of = Seat.on; return this.left = round(b.left);
  },
  async shut(w = Folk.w) {
    if (!this.can(w)) return; this.on = true; this.w = w; this.stage = 'lower'; this.btn.hidden = true; this.held.clear(); document.body.classList.add('shutting'); Endings.use.lowerPhone(); Seat.up_ = false; Seat.on.calm = false; Seat.use.still(); this.lock(); this.hear(false);
    const t = performance.now(); try { await this.fetch(); } catch (e) { console.error('meditate', e); this.over(); return; } await new Promise(r => setTimeout(r, max(0, 700 - (performance.now() - t)))); if (!this.on) return; if (Haunt.on || !Seat.on) { this.over(); return; }
    try { this.begin(w); } catch (e) { console.error('meditate', e); this.over(); }
  },
  /** Out of the body from somewhere else, and there below them is the old tree: once in a sitting they say so. */
  sees() {
    if (this.saw || Med.out < .6 || Med.ends || Med.bang || !Bender.way) return; const [x, y, v] = Med.out_(Med.pos), T = Bender.AT; if (hypot(this.seat.x - T[0], this.seat.v - T[1]) < 30 || hypot(x - T[0], v - T[1]) > 21 || y > 30) return;
    this.saw = true; const p = document.createElement('p'); p.id = 'eyes-say'; p.role = 'status'; p.textContent = 'Ohh! What’s that?'; this.box.append(p); setTimeout(() => p.classList.add('on'), 60); setTimeout(() => p.classList.remove('on'), 4200); setTimeout(() => p.remove(), 5200);
  },
  begin(w) {
    this.woke = this.saw = false; this.gone_ = 0;
    const q = Seat.on, first = !Med.gl, seat = {x: w.x, v: w.v, y: q.y + q.top + .75, eye: q.top + .75, h: w.h, sunk: .53 - (q.grass ? q.top : 0) - (q.grass ? 0 : .46), on: q.grass ? 'floor' : true};
    this.box.className = 'soon'; this.box.hidden = false; // it has a size now, but isn't seen before its first picture
    if (first) { Med.Q = {Own, Photos, Xocial, Badminton, Folk, Desk, Reels, Renderer, Sky, Haunt, Ink, Offering}; Med.SEAT = () => this.seat; Med.crowd = r => { Folk.draw(r); Omen.draw(r); }; Med.live = dt => this.run(dt); Med.onend = q => this.open(q); Med.ondie = () => this.died(); this.seat = seat; Med.init(this.canvas); } else { this.seat = seat; Med.sit(seat); }
    { const here = Bender.here(w); Object.assign(Med.S, here ? {self: true, hold: 3, world: 3} : {self: false, hold: 5, world: 5}); } // under the old tree it goes by itself: nothing to hold and nothing to do wrong, three breaths and the place opens
    Object.assign(Med.S, {night: Folk.awake && !this.day ? .5 : 0, calm: !!Haunt.calm}); Med.keys.f = Med.keys.r = Med.keys.d = 0;
    sim.hold(true); this.stage = 'in'; this.due = 0; this.see(.001); Med.lid = 0; Med.start(); Med.sound.silent = () => this.quiet; this.sound(); this.box.append(Med.gauge.el, Med.gauge.dn); clearTimeout(this.gone); Med.tick(.001); this.box.className = ''; this.x.hidden = !Touch.on; this.last = performance.now(); requestAnimationFrame(this.frame);
  },
  /** Neither what the night brings nor what it gives belongs to a guided tour or to the visit after the last day. */
  get day() { return document.body.classList.contains('touring') || typeof Visit !== 'undefined' && !!Visit.on; },

  // ---- While it lasts ----
  /** The campus goes on by [dt]. It counts in steps of a fiftieth. */
  run(dt) { this.due += dt; const n = floor(this.due / .02); if (n < 1) return; this.due -= n * .02; sim.run(n * .02 - .001, false); },
  /** What their open eyes see, for the lids to close over and to open on again. */
  see(dt) {
    if (dt > .002) this.run(min(dt, .05)); sim.draw(dt); const s = Own.scene.gl.canvas, c = this.pic ??= document.createElement('canvas'), k = min(1, 1100 / s.width); const W = round(s.width * k), H = round(s.height * k); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } c.getContext('2d').drawImage(s, 0, 0, W, H); Med.look(c);
  },
  frame: now => Eyes.step(now),
  step(now) {
    if (this.stage !== 'in') return; const dt = min(.1, max(0, (now - this.last) / 1000)); this.last = now;
    try {
      this.pads(dt); if (Gyro.on && Touch.on) { const g = Gyro.take(dt); Med.turn(g.x / .0021, g.y / .0018); }
      if ((Haunt.on || Haunt.frozen || !Seat.on) && !Med.bang) Med.stop(); // the night has begun: that opens anybody's eyes
      if (Med.ends && !this.woke) { this.woke = true; this.gone_ = this.day ? 0 : TimePass.slept(Med.gain); } // timepass.js: it's later when they open
      if (Med.ends && Med.lid < .999 || Med.white > .01 && Med.ends || !Med.ends && !Med.dead && Med.lid < .98 && !Med.bang) this.see(dt); else if (Med.out > .01 && !Med.bang && !Med.dead) this.run(min(dt, .05));
      Med.tick(dt); this.sees(); Nowhere.tick(dt); // nowhere.js: in rooms that were never built
    } catch (e) { if (this.bad !== e.message) { this.bad = e.message; console.error('meditate', e); } if ((this.fails = (this.fails || 0) + 1) > 60) { this.fails = 0; Med.on = false; Med.sound.stop(); this.over(); return; } }
    if (this.stage === 'in') requestAnimationFrame(this.frame);
  },
  /** Their eyes are open again. */
  open(q) { this.bare(); if (Seat.on) Seat.on.calm = !!q?.gain; this.over(); if (!this.day && q?.gain) Calm.got(q); if (this.gone_ && !Folk.with) Folk.say(.8, ['Me', TimePass.line(TimePass.RESTED)]); this.gone_ = 0; },
  /** Afterwards nobody wants a screen before their eyes: the phone stays in the pocket and the cane is down, until they take the phone out themselves. All there is to do is to get up. */
  bare() { Bag.w.pocket(true, true); this.w.cane = false; this.bared = true; document.body.classList.add('bare'); },
  over() {
    const b = this.box; this.on = false; this.stage = ''; this.held.clear(); sim.hold(false); b.className = 'off'; clearTimeout(this.gone); this.gone = setTimeout(() => { if (!this.on) b.hidden = true; }, 700); document.body.classList.remove('shutting'); this.hear(true); this.hand();
  },
  /** The mouse goes back to the campus. */
  hand() { Home.use.back(); setTimeout(() => { if (!this.on && document.pointerLockElement === this.canvas) document.exitPointerLock(); }, 500); },

  // ---- They held their breath too long ----
  /** One heartbeat is black, then a new life begins at the gate. What the last one had found for its head is gone with it. */
  died() {
    const w = this.w, at = (s, f) => setTimeout(() => { if (this.life === n) f(); }, s * 1000), n = this.life = (this.life || 0) + 1; this.stage = 'dead'; this.box.className = 'dead'; Calm.lose(); this.lets = true; Seat.rise(w, true); this.lets = false; Endings.use.startAgain(); Endings.use.syncGear(); Endings.cinema(true);
    at(1.1, () => { sim.hold(false); this.hear(true); Endings.revealBanner('Another life', 7200); }); at(2.2, () => { this.box.className = 'dead off slow'; });
    at(4.2, () => { this.on = false; this.stage = ''; document.body.classList.remove('shutting'); this.hand(); Folk.say(.4, ['Me', 'I held my breath too long.'], ['Me', 'I won’t do that again.']); });
    at(7.4, () => { if (!this.on) this.box.hidden = true; }); at(9.4, () => { if (!Endings.on) Endings.cinema(false); });
  },

  // ---- What they hear ----
  /** Nobody and nothing of the campus is heard with closed eyes. */
  hear(on) { this.hears = on; if (!Voice.end) return; const t = Voice.ctx.currentTime, g = Voice.end.gain; g.cancelScheduledValues(t); g.setTargetAtTime(on && Voice.on && !Voice.silent ? 1 : 0, t, on ? .7 : .35); },
  sound() { Med.sound.quiet(this.quiet); },

  // ---- Hands ----
  lock() { if (!matchMedia('(pointer:fine)').matches || Pad.on || Touch.on) return; try { this.canvas.requestPointerLock()?.catch?.(() => {}); } catch {} },
  press(on) { if (this.stage !== 'in') return; const c = Med.sound.c; if (on && c?.state === 'suspended' && !document.hidden) c.resume(); Med.press(on); },
  move() { let f = 0, r = 0; for (const k of this.held) if (this.WAY[k]) { f += this.WAY[k][0]; r += this.WAY[k][1]; } Med.keys.f = cl(f, -1, 1); Med.keys.r = cl(r, -1, 1); },
  leave() { if (this.stage === 'in') Med.stop(); },
  drop() { this.held.clear(); if (this.stage === 'in') { this.press(false); Med.keys.d = 0; this.move(); } },
  pads(dt) {
    if (!Pad.on) return; const p = Pad.find(); if (!p) return; const b = i => !!p.buttons[i]?.pressed, w = this.padWas || [], hit = i => b(i) && !w[i], [lx, ly] = Pad.stick(p.axes[0], p.axes[1], Pad.WALK), [rx, ry] = Pad.stick(p.axes[2], p.axes[3], Pad.LOOK);
    if (b(0) !== !!w[0]) this.press(b(0)); Med.keys.d = b(6) || b(2) ? 1 : 0; Med.keys.f = -ly; Med.keys.r = lx; Med.turn(rx * dt * 700, ry * dt * 500); if (hit(1) || hit(9)) this.leave(); this.padWas = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(b);
  },
  key(e) {
    if (!this.on) { if (e.code === 'KeyZ' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && e.target.tagName !== 'INPUT' && !this.btn.hidden && !Pause.on) { e.preventDefault(); e.stopImmediatePropagation(); this.shut(); } return; }
    e.stopImmediatePropagation(); if (Pad.on) Pad.use(false); const down = e.type === 'keydown'; if (e.code === 'Space' || this.WAY[e.code] || e.ctrlKey || /^(Tab|Control|Enter|Backspace)/.test(e.code)) e.preventDefault(); if (e.repeat || this.stage !== 'in') return; this.ctrl = e.ctrlKey;
    if (e.code === 'Space') this.press(down); else if (e.code === 'KeyC') Med.keys.d = down ? 1 : 0; else if (this.WAY[e.code]) { down ? this.held.add(e.code) : this.held.delete(e.code); this.move(); } else if (down && e.code === 'KeyQ') { App.setQuiet(!App.quietly); this.sound(); } else if (down && (e.code === 'Escape' || e.code === 'KeyZ')) this.leave();
  },
  init() {
    const st = document.createElement('style'); st.textContent = `#eyes-say{position:absolute;left:50%;bottom:15vh;translate:-50% 0;margin:0;max-width:88vw;text-align:center;font:600 clamp(18px,1.7vw,26px)/1.35 Hind,"Segoe UI",sans-serif;color:#f6efe2;text-shadow:0 1px 3px #000,0 0 14px #000c;opacity:0;transition:opacity .7s;pointer-events:none}#eyes-say.on{opacity:1}#eyes-box{position:fixed;inset:0;z-index:14;background:#000;touch-action:none;user-select:none;-webkit-user-select:none}#eyes-box[hidden]{display:none}#eyes-box canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;cursor:none}#eyes-box.soon{opacity:0}#eyes-box.off{opacity:0;pointer-events:none;transition:opacity .6s ease}#eyes-box.off.slow{transition:opacity 4.6s ease}#eyes-box.dead>*{visibility:hidden}
#eyes-x{position:absolute;right:max(12px,env(safe-area-inset-right));top:max(12px,env(safe-area-inset-top));width:44px;height:44px;display:grid;place-items:center;padding:0;border:0;background:none;color:#efe6d4;opacity:.42}#eyes-x[hidden]{display:none}
body.shutting #right{translate:0 90vh!important;pointer-events:none!important;transition:translate .6s cubic-bezier(.5,0,.8,.4),transform .4s ease!important}
body.bare #right{translate:0 90vh}
@media(pointer:coarse){body.touch :is(#med-breath,#med-keys) kbd{display:inline-block}}
body.shutting :is(#cane,#mapCard,#pause-button,#keys,#sheet,#lamp,#pocket,#quiet,#smash,#sit-still,#goal,#spot,#stamina,#deck,#stick,#lines,#bag-btn,#art-rings,.art-kbd-hint){opacity:0!important;pointer-events:none!important;transition:opacity .45s ease!important}
body #sit-still.off,body:is(.paused,.bagging,.talking,.inspecting) #sit-still{display:none}@media(prefers-reduced-motion:reduce){#eyes-box.off.slow{transition-duration:1.5s}}`; document.head.append(st);
    const b = this.btn = Object.assign(document.createElement('button'), {id: 'sit-still', hidden: true, innerHTML: '<kbd>Z</kbd><span>Meditate</span>'}); b.onclick = () => { b.blur(); this.shut(); }; const sm_ = document.getElementById('smash'); sm_.after(b);
    // It looks just like the word under it, whatever that looks like
    for (const s of document.styleSheets) { let l; try { l = s.cssRules; } catch { continue; } for (const r of [...l]) if (r.selectorText && /#smash(?![\w-])/.test(r.selectorText) && /^#smash( kbd|\[hidden\])?$/.test(r.selectorText.split(',')[0].trim())) st.sheet.insertRule(`${r.selectorText.split(',')[0].trim().replace('#smash', '#sit-still')}{${r.style.cssText}}`, st.sheet.cssRules.length); }
    const box = this.box = Object.assign(document.createElement('div'), {id: 'eyes-box', hidden: true}), c = this.canvas = document.createElement('canvas'), x = this.x = Object.assign(document.createElement('button'), {id: 'eyes-x', ariaLabel: 'Open your eyes', innerHTML: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>'}); box.append(c, x); document.body.append(box);
    x.onclick = () => this.leave(); x.addEventListener('pointerdown', e => e.stopPropagation());
    // Nothing they do now reaches the campus: this hears everything first
    for (const k of ['keydown', 'keyup']) addEventListener(k, e => this.key(e), true); for (const k of ['mousedown', 'mouseup', 'mousemove', 'wheel', 'contextmenu', 'click']) addEventListener(k, e => { if (this.on && !x.contains(e.target)) { e.stopImmediatePropagation(); if (k === 'contextmenu') e.preventDefault(); } }, true);
    box.addEventListener('pointerdown', e => { if (!this.on || e.button > 0) return; try { box.setPointerCapture(e.pointerId); } catch {} if (e.pointerType === 'mouse' && document.pointerLockElement !== c) this.lock(); if (this.finger === undefined || e.pointerType === 'mouse') { this.finger = e.pointerId; this.press(true); } });
    for (const k of ['pointerup', 'pointercancel']) box.addEventListener(k, e => { if (e.pointerId === this.finger) { this.finger = undefined; this.press(false); } });
    addEventListener('pointermove', e => { if (!this.on) return; if (this.stage === 'in') { const k = e.pointerType === 'mouse' ? 1 : -2.2; if (abs(e.movementX) < 400) Med.turn(e.movementX * k, e.movementY * k); } }, true);
    addEventListener('pointerlockchange', e => { if (!this.on) { if (this.mine && !document.pointerLockElement) e.stopImmediatePropagation(); this.mine = false; return; } e.stopImmediatePropagation(); const mine = document.pointerLockElement === c; if (this.mine && !mine) this.leave(); this.mine = mine; }, true); // the browser itself takes the first Esc
    addEventListener('blur', () => this.on && this.drop()); document.addEventListener('visibilitychange', () => { const s = typeof Med !== 'undefined' && Med.sound.c; if (!s) return; if (document.hidden) { this.on && this.drop(); s.suspend(); } else if (Med.sound.live || Med.sound.after) s.resume(); }); addEventListener('beforeunload', e => { if (this.on && this.ctrl) e.preventDefault(); });
    // Into the game, from outside
    const offer = Seat.offer; Seat.offer = function (q, w) { const r = offer.call(this, q, w), x = r?.text === 'Get up' && !Touch.on && Eyes.beside(); if (x) { r.mid = false; r.dx = x - innerWidth / 2 - 4; } return r; };
    const tick = Seat.tick; Seat.tick = function (dt, w) { if (Eyes.on && !Eyes.lets) return; const r = tick.call(this, dt, w); Eyes.word(w); return r; }; const mute = Voice.mute; Voice.mute = function () { return Eyes.hears ? mute.call(this) : undefined; }; const nudge = Nudge.tick; Nudge.tick = function (...a) { return Eyes.on ? undefined : nudge.apply(this, a); };
    // With closed eyes nobody talks to them and they hear nobody. (What only happens, without a word, still does.)
    const say = Folk.say, faces = Folk.faces; Folk.say = function (...l) { if (Eyes.on) { l = l.filter(q => typeof q === 'function'); if (!l.length) return; } return say.apply(this, l); }; Folk.faces = function (...a) { return Eyes.on ? undefined : faces.apply(this, a); };
    // A night takes it away again, and so does every morning after one
    const h = Haunt.tick; Haunt.tick = function (...a) { const was = this.on, r = h.apply(this, a); if (was && !this.on) Calm.lose(); return r; }; for (const k of ['toMorning', 'toAftermathMorning', 'toBlindMorning']) if (Endings[k]) { const f = Endings[k]; Endings[k] = function (...a) { Calm.lose(); return f.apply(this, a); }; }
  },
};
Calm.init(); Eyes.init();
