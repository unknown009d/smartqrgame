'use strict';
// The rest of a visit (LAST_DAY_PLAN.md; only with ?visit=1, see visit.js): what one can take home, the blind visitor who is
// led in by the app, and the hostel as Dipu's guest. An ordinary place: where the board with the faces hangs at other times, there's the mess menu.
/** Their mug, a pen stand by now; the letter on the officer's desk; the farewell on Xocial that they missed. */
const Keep = {
  mug: false, MUG: [-15.24, 6.74, .765], LETTER: [-15.02, 6.72, .765],
  META: {cupType: 'mug', drink: 'coffee', roast: '', fill: 0, sipped: true, frothed: false, milk: 'none', art: '', lidPopped: false, fromBoss: false},
  TEXT: 'This is to certify that ▒▒▒▒▒▒ worked here sincerely and left suddenly.\n\nConduct: good.\nAttendance: more than asked.\nStapler: pending.\n\nWe wish them well.',
  over(wrap) {
    const P = Reunion.P; P.Mampi.ask.unshift(['Where’s my mug?', ['', 'It became a pen stand. Sorry.'], {r: [['Can I have it back?', () => this.give(), ['', 'Okay, take. I’ll keep the pens in the drawer.']], ['Keep it.', ['', 'I was keeping it only.'], .3, ['', 'But thank you.']]]}]);
    P.Officer.ask.unshift(['Is my letter ready?', ['', 'Your experience letter? It’s ready since two weeks. Nobody told you?'], .3, ['', 'It’s on that desk. I can’t give it in your hand. That is the rule.']]);
    Bag.ITEMS.mug = {name: 'Your mug', note: 'Smells of ink'}; Bag.LABEL.mug = 'mug';
    wrap(Bag, 'list', was => { const h = this.mug && Bag.held === 'mug'; if (h) Bag.held = ''; const l = was(); if (h) Bag.held = 'mug'; return this.mug ? [...l, 'mug'] : l; });
    wrap(Bag, 'is3d', (was, id = Bag.held) => id === 'mug' || was(id)); wrap(Bag, 'drop', (was, id) => { if (id === 'mug') this.mug = false; was(id); }); wrap(Bag, 'pickBack', (was, id) => { if (id === 'mug') this.give(); else was(id); });
    const as = f => { const h = Bag.held, m = Bag.coffeeMeta; if (h === 'mug') Bag.held = 'coffee'; Bag.coffeeMeta = this.META; try { f(); } finally { Bag.held = h; Bag.coffeeMeta = m; } };
    wrap(Bag, 'draw3d', (was, ...a) => Bag.held === 'mug' ? as(() => was(...a)) : was(...a)); wrap(Bag, 'drawDropped', (was, r, it) => it?.id === 'mug' ? as(() => was(r, {...it, id: 'coffee'})) : was(r, it));
    wrap(Bag, 'iconSvg', (was, id, ...a) => id === 'mug' ? '<svg viewBox="0 0 36 36" width="32" height="32"><path d="M25 13h3a4 4 0 0 1 0 12h-3" fill="none" stroke="#181310" stroke-width="2.4"/><path d="M8 8h18v18a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4z" fill="#f2ead8" stroke="#181310" stroke-width="2.3" stroke-linejoin="round"/><path d="M9.200 17h15.600v4H9.200z" fill="#2e333d"/></svg>' : was(id, ...a));
    wrap(Lore, 'offers', (was, w, try_) => was(w, (x, v, y, far, q) => try_(x, v, y, far, q.text === 'Pick up note' ? {...q, text: 'Take the letter'} : q)));
    wrap(Lore, 'open', (was, p) => { was(p); if (p.n === 'letter') P.Officer.ask = P.Officer.ask.filter(q => q[0] !== 'Is my letter ready?'); const o = Folk.by.Officer; if (p.n === 'letter' && o && !o.off && !o.path && o.at === 'office2') Folk.say(.6, ['Officer', 'Name spelling is wrong, no? For correction there is a form.']); });
    Xocial.POSTS.splice(3, 0, ['v1', 'Joy', '3 w', 'Farewell party. The person who left could not come.', 'x_cake', 26, [['Mampi', 'who selected that font for the cake'], ['Pintu', 'miss you bro'], ['Dipu', 'any cake left?'], ['Joy', 'no']]]);
    Desk.STILLS.x_cake = () => { const x = -8.02, v = 6.56, y = Own.place.ground(-8.04, 6.56, .6) + .762, cx = x - .10, cv = v - .60, cy = y + .50; return {x: cx, v: cv, f: 0, y: cy, h: atan2(x - cx, v - cv), p: .66, fov: .72, who: r => this.cake(r, x, y, v)}; };
  },
  give() { this.mug = true; Bag.syncBtn?.(); Bag.take('mug'); },
  begin() { const [x, v, y] = this.LETTER, P = Own.place; Lore.papers = [{n: 'letter', f: 2, x, v, y: P.ys[2] + upAt(Own.L, 2, x, v) + y, h: PI / 2 - .12, who: 'XIELIT · Experience letter', t: this.TEXT, c: '#f4efe2'}]; },
  cake(r, x, y, v) {
    const cream = [.95, .91, .84], lilac = [.55, .40, .72]; r.bar([x, y, v], [x, y + .008, v], .19, [.80, .82, .84]); r.bar([x, y + .008, v], [x, y + .085, v], .145, [.52, .32, .20]); r.bar([x, y + .070, v], [x, y + .098, v], .150, cream);
    for (let i = 0; i < 16; i++) { const a = i * PI / 8; r.orb(x + sin(a) * .132, y + .102, v + cos(a) * .132, .014, .012, lilac, .014, 0); }
    const P = [[-.080, .020], [-.066, .052], [-.052, .018], [-.040, .040], [-.026, .020], [-.012, .044], [.002, .016], [.018, .046], [.030, .020], [.046, .042], [.060, .014], [.082, .036]]; for (let i = 1; i < P.length; i++) r.bar([x + P[i - 1][0], y + .101, v + P[i - 1][1] - .01], [x + P[i][0], y + .101, v + P[i][1] - .01], .0045, lilac); r.bar([x - .06, y + .101, v - .045], [x + .07, y + .101, v - .055], .0035, lilac);
    for (const [a, b] of [[.27, .02], [.30, .15]]) r.bar([x + a, y, v + b], [x + a, y + .007, v + b], .07, [.93, .93, .91]); r.bar([x - .27, y + .004, v - .08], [x - .23, y + .004, v + .12], .006, [.82, .84, .86]);
  },
  /** On Mampi's table: the mug with the pens in it, or only the pens. */
  draw(r, w) {
    if (w.f || hypot(w.x - this.MUG[0], w.v - this.MUG[1]) > 14) return; const [x, v, up] = this.MUG, y = Own.ys[0] + upAt(Own.L, 0, x, v) + up, pens = [[.16, .28, .62], [.62, .20, .52], [.15, .15, .17], [.80, .32, .22]]; r.rise = 0;
    if (this.mug || Sprint.dropped.item?.id === 'mug') { pens.forEach((c, i) => r.bar([x - .05, y + .006, v - .06 + i * .03], [x + .10, y + .006, v - .05 + i * .035], .005, c)); return; }
    r.bar([x, y, v], [x, y + .095, v], .036, [.93, .91, .87], .040); r.bar([x, y + .036, v], [x, y + .060, v], .0385, [.18, .20, .24], .0395); r.bar([x + .036, y + .072, v], [x + .062, y + .066, v], .006, [.93, .91, .87]); r.bar([x + .062, y + .066, v], [x + .060, y + .030, v], .006, [.93, .91, .87]); r.bar([x + .060, y + .030, v], [x + .034, y + .024, v], .006, [.93, .91, .87]);
    pens.forEach((c, i) => { const a = i * 1.7 + .4; r.bar([x + sin(a) * .012, y + .03, v + cos(a) * .012], [x + sin(a) * .042, y + .175 + .012 * (i % 2), v + cos(a) * .042], .005, c); });
  },
};

/** About twenty past four somebody gets off at the bus stop with a white cane, and their phone takes them to Reception. The voice is that of the player's own app. */
const Guest = {
  began: false, mate: false, hold: false, waited: 0, met: false, quiet: 0, said: new Set(), there: false,
  LOOK: {hair: 'short', grey: true, skin: '#a8693e', c: '#8d6b4a', wear: 'kurta', legs: '#d9d2c2', tall: .5},
  ASK: 'My phone is saying one person is in front.',
  WAY: [[-60, 'Go straight for about 12 steps to Inner Gate Junction.'], [-38, 'Keep going straight, about 16 steps to Admin-Academic Road Fork.'], [3, 'Reception is about 15 steps away.']],
  CHAT: [[['Visitor', 'Before this I was asking people the way. They say “there, there” and point.']], [['Visitor', 'Everybody is asking me if I’m lost. Then they ask me where the lab is.']], [['Visitor', 'You walk so quietly. You are there?'], .3, ['Me', 'Still here.']], [['Visitor', 'Before this it told me about one dog. Very nice dog.']]],
  over(wrap) {
    const work = ['I worked on that app.', ['', 'This one? Really?'], .6, ['', 'Then walk with me little bit, if you have time.'], () => { this.mate = true; Folk.close(); }], good = ['Is it any good?', ['', 'It says sorry too much.'], .3, ['', 'But from the gate I came alone.'], {r: [work]}];
    Folk.CAST.push({id: 'Visitor', look: this.LOOK, cane: true, day: [[0, '']]}); Folk.AT.vrecep = [-8.05, 12.95, -90, 0];
    Reunion.P.Visitor = {hi: [], again: [['Hello again.', ['', 'Ah, the quiet one.']]],
      ask: [good.slice(), work.slice(), ['Who are you here for?', ['', 'My son. He’s in the lab. He thinks I’ll call him from the gate to pick me up.'], {r: [['He’ll be surprised.', ['', 'He should be.']]]}], ['Does it ever get it wrong?', ['', 'One time it took me to the washroom.'], .3, ['', 'But I had to go, so it’s okay.']]],
      so: [['So…', ['', 'So. Which of us is waiting for the other?']]], bye: 'Bye. Mind the step.'};
    Answers[this.ASK] = [['Yes, me. I’ll move.', ['', 'No need, no need. It’s telling me to go from the side.'], {r: [good, work]}], ['Yes. Sorry.', ['', 'Now you sound like my phone.'], {r: [good, work]}]];
    wrap(Folk, 'wants', (was, p, m) => p.id === 'Visitor' ? this.began && m < 1074 && m > 960 ? 'vrecep' : '' : was(p, m)); wrap(Folk, 'busy', (was, p) => p.id === 'Visitor' && this.hold || was(p));
    wrap(Folk, 'canRead', (was, who, w) => (who === 'Visitor' || who === 'Phone') && this.far(w) < 11 || was(who, w));
    wrap(Murmur, 'say', (was, who, ...a) => who === 'Phone' ? this.voice(a[0]) : was(who, ...a));
  },
  get p() { return Folk.by?.Visitor; }, far(w) { const p = this.p; return p && !p.off && w && abs(p.y - w.y) < 1.4 ? hypot(p.x - w.x, p.v - w.v) : 99; },
  /** From the phone in their hand, not from the player's. */
  async voice(s) { const p = this.p; if (!p || !Night.c || !Voice.on || Voice.silent) return; const b = await Voice.clip(s); if (!b) return; const n = Voice.ctx.createBufferSource(); n.buffer = b; n.connect(Night.from(p.x, p.v, p.y + 1.1, {dull: 4200})); n.start(); },
  tick(dt, w) {
    const p = this.p, m = Sky.shown(), F = Folk, idle = Visit.idle; if (!p) return;
    // Not before the player is somewhere where they can be met
    if (!this.began) { if (m > 976 && m < 1056 && Visit.been && !w.f && abs(w.x) < 45 && w.v < 16 && !Desk.on) { this.began = true; p.was = 'bus'; p.bus = true; p.pace = .66; } return; }
    if (m < 960) { this.began = this.there = this.met = false; this.said.clear(); return; }
    p.pace = .66; const d = this.far(w), go = !!p.path && p.at === 'vrecep'; if (idle) this.quiet -= dt; this.hold = this.mate && go && d > 5.5 && d < 30 && p.v > w.v + 1 && this.waited < 45; if (this.hold) this.waited += dt; if (d > 11 || !idle) return;
    if (go && !this.met && d < 3.6 && !F.blocked(w, p.x, p.v, p.y)) { this.met = true; this.quiet = 6; F.faces(p, w, 5, ['Phone', 'Person ahead, 5 steps.'], .2, ['Visitor', 'Sorry, is somebody there?'], ['Visitor', this.ASK]); return; }
    if (go) { for (const [i, [v, t]] of this.WAY.entries()) if (p.v > v && !this.said.has(i) && (i > 1 || p.v < v + 14)) { this.said.add(i); this.quiet = max(this.quiet, 4); F.say(['Phone', t]); return; } }
    if (go && p.v > -9 && p.v < 0 && this.met && !this.said.has('step')) { this.said.add('step'); this.quiet = 7; F.say(['Visitor', 'One step is here. I know, it told me.']); return; }
    if (go && this.met && d < 6 && this.quiet <= 0) { const l = this.CHAT.find((_, i) => !this.said.has('c' + i)); if (l) { this.said.add('c' + this.CHAT.indexOf(l)); this.quiet = 15; F.say(...l); } return; }
    if (!go && p.at === 'vrecep' && !this.there) { this.there = true; const r = F.by.Rupa; F.say(['Phone', 'You’ve arrived at Reception.'], .3, ['Visitor', 'See? I told you.'], ...(r && !r.off && r.at === 'desk' ? [.4, ['Rupa', 'Hello, sir. You came alone?'], ['Visitor', this.mate ? 'Nearly alone.' : 'Alone.'], .4, ['Rupa', 'Now nobody asks me anything.']] : [])); }
  },
};

/** The hostel by an ordinary day. The way in goes past the guard's book with Dipu; inside, a game of carrom. */
const Room = {
  lead: false, host: false, hold: false, waited: 0, been: false, chat: false, hello: false, peep: false, fun: 0,
  BEDS: [[117.9, 53.75, .92, 1.95, [.30, .42, .58]], [112.15, 55.65, .92, 1.95, [.62, .36, .30]]],
  KNOCK: [[['Somebody', 'Not here!']], [['Somebody', 'If you came for the bucket, I don’t have it.']], [['Somebody', 'You brought food?'], .4, ['Me', 'No.'], .3, ['Somebody', 'Then nobody is here.']], [['Somebody', 'I’m studying!'], .5, ['Somebody', 'Turn down the match, turn down!']], [['Somebody', 'It’s open! Push it. Push. Okay, it’s locked.']]],
  over(wrap) {
    const D = Reunion.P.Dipu; D.ask.splice(1, 0, ['Can I see the hostel?', ['', 'As my guest? Come, come.'], .3, ['', 'Only don’t see the left side of the room.'], () => { this.lead = true; this.waited = 0; Folk.close(); }]);
    Folk.AT.vdoor ??= [103.1, 46.1, 60, 0]; Object.defineProperty(Hostel, 'late', {get: () => false, configurable: true});
    wrap(Folk, 'wants', (was, p, m) => p.id !== 'Dipu' ? was(p, m) : this.host ? 'hostel' : this.lead ? 'vdoor' : was(p, m)); wrap(Folk, 'busy', (was, p) => p.id === 'Dipu' && this.hold || was(p));
    wrap(Folk, 'canRead', (was, who, w) => /^(Dipu|Rana|Somebody|Hostel guard)$/.test(who) && Hostel.near(w) || was(who, w));
    wrap(Folk, 'passBye', (was, ...q) => { if (!this.lead && !this.host) was(...q); });
    const talk = Hostel.lines; Hostel.lines = w => this.home ? this.sign(w) : talk(w); Hostel.knock = d => { if (Folk.now) return; Night.knock(.5); setTimeout(() => Night.knock(.45), 190); Folk.say(.6, ['Me', ['Hello?', 'Anybody in?'][floor(random() * 2)]], .4, ...Folk.one('vknock', this.KNOCK)); };
    wrap(Hostel, 'leave', (was, ...a) => { this.host = this.lead = false; was(...a); }); Hostel.gone = () => { this.host = this.lead = false; }; Object.defineProperty(Hostel, 'invited', {get: () => this.home, configurable: true}); Hostel.tick = (dt, w) => this.tick(dt, w); Hostel.draw = (r, w) => this.draw(r, w); Hostel.board = gl => this.board(gl);
    this.sit();
    Hostel.light = () => { if (!Hostel.inside) return null; const [x, v] = Hostel.TABLE, w = Folk.w; return Hostel.within(w) || hypot(w.x - Hostel.LAST[0], w.v - Hostel.LAST[1]) < 5 ? [x, w.y + 2.15, -v, 2.7] : null; };
  },
  get home() { const p = Folk.by.Dipu, [x, v] = Hostel.DOOR; return !!p && (p.off ? p.at === 'hostel' : hypot(p.x - x, p.v - v) < 6); },
  sign(w) {
    if (Hostel.fade || this.step && Folk.lines.includes(this.step)) return; Folk.hush(); const G = 'Hostel guard', in_ = () => { this.host = true; this.lead = false; const go = () => { Hostel.peeps = []; Hostel.room = 0; this.peep = false; }; if (Hostel.plan.angled) { Hostel.houses[0].let = true; go(); } else Hostel.cut(() => { Hostel.go(w, Hostel.HALL); go(); }); }; this.step = in_;
    if (this.been) Folk.say([G, 'Again his guest?'], .2, ['Dipu', 'Again me.'], in_); else Folk.say([G, 'Hostel ID card?'], .2, ['Dipu', 'Guest.'], [G, 'Whose guest?'], ['Dipu', 'Me.'], .5, [G, 'That is what I was afraid of. Sign.'], in_); this.been = true;
  },
  tick(dt, w) {
    if (!Hostel.built || !Folk.ready) return; const p = Folk.by.Dipu, F = Folk, idle = Visit.idle, g = Hostel.guard; if (g && !g.path) g.sit = false; Hostel.watch(dt, w);
    if (this.lead && p) {
      if (p.off || typeof Badminton !== 'undefined' && Badminton.play || Sky.shown() > 1330) this.lead = false; const d = hypot(p.x - w.x, p.v - w.v), to = q => hypot(q.x - Hostel.DOOR[0], q.v - Hostel.DOOR[1]);
      this.hold = !!p.path && d > 6 && d < 40 && to(w) > to(p) && this.waited < 60; if (this.hold) this.waited += dt; if (!this.chat && idle && d < 6 && p.x > 10 && p.v < 25) { this.chat = true; F.say(['Dipu', 'It’s far, no? Now you know why I’m missing classes.']); }
    } else this.hold = false;
    if (!this.pinned) { this.pinned = true; const o = Own.L.objects.find(q => { const [x, v] = Hostel.plan.back(q.x, q.v); return q.m === 'noticeboard' && !q.f && x > 108 && x < 121 && v > 48 && v < 62; }); if (o) { o.t = 'Hot water:\nsix to ten past six.'; Own.scene?.pose.delete(o); } for (const [x, v, a, b] of this.BEDS) Own.place.add({x: Hostel.P(x, v)[0], v: Hostel.P(x, v)[1], c: cos(Hostel.T), s: sin(Hostel.T), x1: -a / 2, x2: a / 2, v1: -b / 2, v2: b / 2, y1: 0, y2: Hostel.plan.angled ? .98 : .5, step: false, mat: 'door'}); }
    if (!Hostel.inside || F.drag) return;
    const l = Hostel.doors().filter(d => !d.last), q = l[2]; if (q) { const d = hypot(q.o.x - w.x, q.o.v - w.v); if (!this.peep) q.push = .34; if (!this.peep && d < 4.4 && idle) { this.peep = true; F.say(['Somebody', 'Is it the inspection?'], .2, ['Dipu', 'Guest!'], .3, ['Somebody', 'Then why did I clean?']); this.shut = 5; } if (this.shut > 0 && (this.shut -= dt) <= 0) q.push = 0; }
    if (Hostel.within(w) && !this.hello && idle) { this.hello = true; F.say(...this.who([['Dipu', 'Boss is here!'], ['Somebody', 'Which boss?'], ['Dipu', 'Phone boss!'], .3, ['Rana', 'Sit, sit. Not there, that’s wet.']])); }
  },

  /** The board on the table of this room; with Rana out by the fire somebody else sits there. */
  sit() {
    const LOOK = Carrom.LOOKS.slice(1); Carrom.add({id: 'room', at: () => [...Hostel.TABLE, (Folk.w?.y ?? 0) + .80, Hostel.T - PI / 2], legs: .80, seat: 1.14, words: this.WORDS, shown: () => Hostel.inside, here: () => Hostel.inside && !Hostel.fade && !!Folk.w && Hostel.within(Folk.w), people: () => true,
      get cast() { const R = Folk.by.Rana; return [R && !R.off ? {name: 'Somebody', look: LOOK[1]} : {name: 'Rana', look: R?.look || LOOK[1]}, {name: 'Dipu', look: Folk.by.Dipu.look}, {name: 'Somebody', look: LOOK[0]}]; }});
  },
  WORDS: {sit: ['Boss! Sit here. You are in my team.', 'Sit, sit. Not on my towel.'], miss: ['So close! No, not close.', 'The table is not straight. It’s not your fault.', 'Put more powder.', 'The board is here, boss. Not there.'], won: ['Finished! Samosa from their side.', 'One more for us. Write it on the board.'], lost: ['Loser buys samosa. Means the guest.', 'We let them win. Otherwise they cry.']},
  /** With Rana out by the fire somebody else says it. */
  who(l) { const R = Folk.by.Rana; return R && !R.off ? l.map(t => t[0] === 'Rana' ? ['Somebody', t[1]] : t) : l; },

  // ---- What one sees ----
  board(gl) {
    if (Hostel.tex && Hostel.gl === gl) return Hostel.tex; const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 1280; c.height = 800; g.fillStyle = '#a8855a'; g.fillRect(0, 0, 1280, 800); for (let i = 0; i < 2600; i++) { g.fillStyle = i % 2 ? 'rgba(70,45,20,.14)' : 'rgba(255,230,180,.12)'; g.fillRect(Photos.luck(i) * 1280, Photos.luck(i + .5) * 800, 3, 3); }
    const paper = (x, y, w, h, a, col, l, size = 34, ink = '#2a211b') => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = 'rgba(30,18,8,.3)'; g.fillRect(-w / 2 + 6, -h / 2 + 8, w, h); g.fillStyle = col; g.fillRect(-w / 2, -h / 2, w, h); g.fillStyle = '#b3261e'; g.beginPath(); g.arc(0, -h / 2 + 12, 8, 0, 7); g.fill(); g.fillStyle = ink; g.textAlign = 'center'; l.forEach((t, i) => { g.font = `${i ? 400 : 700} ${i ? size : size * 1.15}px "Segoe Print", "Bradley Hand", cursive`; g.fillText(t, 0, -h / 2 + 62 + i * size * 1.42, w - 24); }); g.restore(); };
    paper(265, 265, 420, 430, -.02, '#efe8d6', ['MESS', 'Mon   dal', 'Tue   dal', 'Wed   egg (one)', 'Thu   dal', 'Fri   surprise (dal)', 'Sun   chicken!!!']); paper(700, 180, 330, 230, .03, '#f3e58f', ['Whose bucket?', 'Blue. Room 4.', 'It’s mine. Room 2.', 'It’s RED. Room 5.'], 30); paper(1060, 220, 300, 300, -.03, '#d8e6ea', ['CARROM', 'Rana: 11', 'Dipu: 40', '(samosas owed)'], 32, '#23405e'); paper(690, 520, 360, 250, -.02, '#efe8d6', ['Lights out at 11', 'Really.', 'Also in room 7.', 'Warden'], 32); paper(1060, 590, 300, 230, .04, '#f0c9cf', ['LOST', 'one slipper, left', 'FOUND', 'one slipper, left'], 28); paper(270, 650, 320, 160, .03, '#d9e8cf', ['Washing machine', 'is not a cupboard'], 30);
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); Hostel.gl = gl; return Hostel.tex = t;
  },
  draw(r, w) {
    if (!Hostel.built) return; Hostel.mess(r, w); if (!Hostel.inside) return; r.rise = 0; const t = Folk.t, still = Haunt.calm ? 0 : 1, y = w.y, gl = r.gl, {u} = r.lit, [x, v] = Hostel.TABLE;
    { const q = Hostel.doors().filter(d => !d.last)[2]; if (q && Own.place.swing.get(q.o.id) > .1) Photos.figure(r, Hostel.behind(q, .56, .62)[0], y, Hostel.behind(q, .56, .62)[1], {hair: 'curly', skin: '#9c6238', c: '#c9a24a', wear: 'shirt', legs: '#3a4256', tall: .5}, {h: atan2(w.x - q.o.x, w.v - q.o.v), lean: .03 * sin(t) * still}); }
    const [bx, by, bv] = Hostel.BOARD, T = Hostel.T, P = (a, b) => Hostel.P(a, b), off = z => P(111.32, 54.3 + z), W = 2.9, H = W * 800 / 1280, wood = [.40, .26, .15]; for (const s of [-1, 1]) { r.cube(off(0)[0], y + by + s * (H / 2 + .02) - .025, off(0)[1], .05, .05, W + .12, T, wood); const [ex, ev] = off(s * (W / 2 + .03)); r.cube(ex, y + by - H / 2, ev, .05, H, .06, T, wood); }
    if (Hostel.tex && Hostel.gl === gl) { gl.bindTexture(gl.TEXTURE_2D, Hostel.tex); gl.uniformMatrix4fv(u.model, false, matrixOf(bx, y + by, bv, PI / 2 + T, 0, 0, [W, H, 1])); gl.uniform3f(u.stretch, 1, 1, 1); gl.uniform4f(u.paint, 0, 0, 0, 0); gl.bindVertexArray(r.quad.vao); gl.drawArrays(gl.TRIANGLES, 0, r.quad.n); gl.bindTexture(gl.TEXTURE_2D, r.sheet); }
    if (!Hostel.within(w) && hypot(w.x - Hostel.LAST[0], w.v - Hostel.LAST[1]) > 7) return;
    r.bar([x, y + 2.9, v], [x, y + 2.32, v], .006, [.10, .10, .11]); r.orb(x, y + 2.24, v, .055, .065, [1.7, 1.5, 1.0], .055, 0);
    for (const [a, b, p, q, c] of this.BEDS) { const cube = (X, Y, V, w_, h_, d_, t_, k_) => r.cube(P(X, V)[0], Y, P(X, V)[1], w_, h_, d_, t_ + T, k_); cube(a, y + .20, b, p, .10, q, 0, [.36, .24, .15]); for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) cube(a + i * (p / 2 - .05), y, b + j * (q / 2 - .05), .07, .20, .07, 0, [.30, .20, .12]); cube(a, y + .30, b, p - .06, .13, q - .06, 0, c); cube(a, y + .43, b + q / 2 - .26, p - .30, .10, .34, .08, [.90, .88, .82]); cube(a + .06, y + .43, b - .35, p - .34, .08, .60, .35, [.78, .66, .36]); }
    // Clothes on a line, a bucket that is certainly not anybody's
    const at = (a, h, b) => { const q = P(a, b); return [q[0], h, q[1]]; }; r.bar(at(111.4, y + 2.05, 56.7), at(118.9, y + 2.0, 56.7), .005, [.75, .75, .72]); for (const [a, c, h] of [[113.6, [.80, .32, .22], .52], [114.3, [.92, .92, .90], .60], [115.2, [.22, .36, .55], .48], [116.4, [.85, .66, .20], .56]]) r.cube(P(a, 56.7)[0], y + 2.03 - h, P(a, 56.7)[1], .46, h, .03, T + .04 * sin(t * .6 + a) * still, c); r.bar(at(117.0, y, 56.3), at(117.0, y + .30, 56.3), .13, [.20, .42, .72], .16);
  },
};
