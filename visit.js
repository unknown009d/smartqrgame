'use strict';
// Just visiting: the free roam after "Last Day" (LAST_DAY_PLAN.md). index.html?visit=1 opens it; the plain address is always the normal campus.
// An ordinary afternoon, some weeks after they've left: they sign the guard's book, carry a visitor pass, and go again when they like.
// Nothing dark happens here. Other files only ask Visit.on; what this visit does differently is put over them from here (over()).
// Built so far: in and out, the phone (Handset), and what people say (Reunion, in visit-talk.js). Nayan has a file of his own (visit-nayan.js), and so have the letter, the mug, the blind visitor and the hostel (visit-more.js).
/** Their phone, some weeks after: a gap where the app was, a camera that reads codes and can't do anything with them, and chats in which nothing new ever comes. */
const Handset = {
  read: '', readT: 0,
  CAMERA: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></svg>',
  /** [days]: how long ago it was. [say]: what they answer once, [gone]: the same after work, [near]: aloud, when one stands beside them. */
  CHATS: {
    ma: {name: 'Ma', about: 'Call after reaching home.', days: 1, status: 'online', log: [['Ma', '21:40', 'Did you reach?'], ['You', '21:41', 'yes Ma'], ['Ma', '21:41', 'Did you eat?']], chips: ['At the old office today', 'Ate, Ma'], say: 'Say hello to everybody. And eat there, if they ask.'},
    pintu: {name: 'Pintu', who: 'Pintu', about: 'Maths, cricket, chai.', days: 9, log: [['Pintu', '10:31', 'bro your chair is empty'], ['Pintu', '10:32', 'resign means what??'], ['You', '11:05', 'Sorry. I’ll call you.'], ['Pintu', '11:05', 'call means call na'], ['Pintu', '18:20', 'bro come one day na. only for tea']], chips: ['I’m on campus', 'Tea?'], say: 'You came?? Come to the room na. Did you eat?', gone: 'Arre, I left already! Tell before coming na.', near: 'Bro. I’m right here.'},
    joy: {name: 'Joy', who: 'Joy', about: 'Busy. If food came, call me.', days: 16, log: [['Joy', '13:10', 'we did your farewell'], ['You', '13:22', 'I wasn’t there'], ['Joy', '13:22', 'I know. more cake for us'], ['Joy', '13:40', 'we kept one piece for you'], ['Joy', '16:05', 'I ate it']], chips: ['Guess where I am', 'Any cake left?'], say: 'Come fast, samosa is still hot.', gone: 'I reached home. One samosa is in my drawer. Don’t tell Mampi.', near: 'You are standing there and messaging me?'},
    mampi: {name: 'Mampi', who: 'Mampi', about: 'No, the logo is big enough.', days: 19, log: [['Mampi', '10:14', 'your mail had three spelling mistakes'], ['You', '10:30', 'Okay, ma’am.'], ['Mampi', '17:48', 'nobody here understands violet']], chips: ['I’m here today', 'Where’s my mug?'], say: 'Your mug is with me. I keep pens in it now. Sorry.', gone: 'I left at six. Your mug is on my desk.', near: 'I can see you typing.'},
    dipu: {name: 'Dipu', who: 'Dipu', about: 'I did NOT scream on the second floor.', days: 20, log: [['Dipu', '12:02', 'boss you left??'], ['Dipu', '12:02', 'who will fix my phone now'], ['You', '12:15', 'Switch it off and on'], ['Dipu', '12:19', 'it worked. come back']], chips: ['I’m on campus', 'What are you doing?'], say: 'Boss! Badminton? Loser buys samosa.', near: 'Why are you typing, talk na.'},
    ngin: {name: 'NGIN SmartQrNav', group: true, days: 21, log: [['You', '17:12', 'orb looks great now'], ['', '10:50', 'Assistant added Nayan'], ['Nayan', '10:52', 'Hello sir. Is there any document for this?'], ['', '11:02', 'Assistant removed you']]},
  },
  GROUP: [['Rupa', '09:41', 'Good morning all. Bus is late.'], ['Officer', '09:58', 'Whoever took my stapler.'], ['Joy', '10:20', 'anybody going to canteen?'], ['Mampi', '10:21', 'you just came from there'], ['Assistant', '10:44', 'One colleague has left the office. We wish them all the best.'], ['', '10:50', 'Assistant added Nayan'], ['Assistant', '10:51', 'Please welcome Nayan. Same desk.'], ['Joy', '10:52', 'welcome!! you brought tiffin?'], ['Nayan', '10:53', 'Good morning sir, good morning ma’am, good morning all'], ['Bikram', '10:58', 'Morning.'], ['', '11:02', 'Assistant removed you']],
  OUT: 'You can’t send messages to this group because you are not a member now.',
  PEOPLE: [
    ['Ma', 'Yesterday, 21:30', ['Calling…', 'Ringing…', 'Ma: You went there? Say hello to everybody from me. Did you eat?', 'Call ended.']],
    ['Pintu', 'Mobile', ['Calling…', 'Ringing…', 'Pintu: Bro! Why are you calling, just come here.', 'Call ended.']],
    ['Joy', 'Mobile', ['Calling…', 'Ringing…', 'Joy: Nobody calls any more. Is somebody ill?', 'Call ended.']],
    ['Mampi', 'Mobile', ['Calling…', 'Ringing…', 'Declined. (Text: write like a normal person.)']],
    ['Dipu', 'Mobile', ['Calling…', 'Ringing…', 'Dipu: Boss, two minutes, my serve is going on.', 'Call ended.']],
    ['My desk', 'Office', ['Calling…', 'Ringing…', 'Nayan: Hello? This is sir’s desk. Sorry, my desk. Hello?', 'Call ended.']],
    ['Reception', 'Office', ['Calling…', 'Ringing…', 'Rupa: XIELIT, good day. Extension? That one belongs to somebody else now.', 'Call ended.']],
  ],
  /** A date some days ago, as a messenger writes it. */
  ago(n) { if (n === 1) return 'Yesterday'; const d = Sky.today(); d.setDate(d.getDate() - n); return `${d.getDate()} ${d.toLocaleDateString('en-GB', {month: 'long'})}`; },
  old(log, days) { return Object.assign(log.map(q => [...q]), {old: log.length, on: this.ago(days)}); },

  over(wrap) {
    document.body.classList.add('visiting');
    document.head.append(h_('style', {}, 'body.visiting #app{display:none!important}body.visiting #open{visibility:hidden!important;pointer-events:none}#icons .lens span{--tile-bg:#4a4f5c;color:#f6efe2}#lens-read{position:absolute;left:7%;right:7%;bottom:13%;padding:12px 14px;border-radius:12px;background:#f4efe2;color:#181310;font:600 min(15px,4.4cqw)/1.35 ui-monospace,Consolas,monospace;overflow-wrap:anywhere;text-align:center;border:2.5px solid #181310}#lens-read[hidden]{display:none}'));
    // The app: nothing answers any more. What's left of it is only the picture its camera sees
    App.open = () => {}; for (const k of ['moved', 'bump', 'tap', 'tapTwice', 'look', 'hear', 'staff', 'callStaff', 'mapChanged', 'put', 'locate']) App[k] = () => {};
    App.tick = dt => { App.t += dt; this.tick(dt); }; Aura.draw = () => {}; App.code = c => { this.read = this.token(c.node); this.readT = 5; };
    wrap(Bag, 'meta', (was, id) => id === 'phone' ? {name: 'Phone', note: ''} : was(id));
    wrap(Desk, 'init', (was, use) => { was(use);
      const b = h_('button', {class: 'app lens', on: e => { e.stopPropagation(); this.lens(); }}, h_('span', {}, h_('span', {class: 'lu'})), 'Camera'); b.querySelector('.lu').innerHTML = this.CAMERA; document.getElementById('icons').append(b);
      document.getElementById('screen').append(this.el = h_('div', {id: 'lens-read', role: 'status'})); this.el.hidden = true; });
    // The messages: kept apart from the normal campus's, and only for this visit
    Desk.PEOPLE = this.PEOPLE; Desk.chats = null; Desk.saveChats = Desk.loadChats = () => {}; Desk.syncPintuAftermath = () => {};
    for (const k of ['ping', 'pushFrom', 'pushNpcDm', 'pushGroup', 'ensureNpcChat', 'recordPintuNight', 'nightMateMsg', 'nightUnknownMsg']) Desk[k] = () => {};
    Desk.ensureChats = () => Desk.chats ??= Object.fromEntries(Object.entries(this.CHATS).map(([k, c]) => [k, {role: '', status: c.group ? '' : 'last seen recently', online: false, canSend: !c.group, isGroup: !!c.group, unread: 0, typing: false, pending: null, foot: c.group ? this.OUT : '', ...c, log: this.old(c.log, c.days)}]));
    Desk.group = () => Desk.chat ??= {out: true, unread: 0, i: 0, t: 0, next: [], log: this.old(this.GROUP, 21)};
    Desk.chatKeys = () => ['ma', 'pintu', 'joy', 'mampi', 'dipu', 'ngin', 'group'].sort((a, b) => (this.fresh(b) - this.fresh(a)));
    wrap(Desk, 'chatMeta', (was, k) => { const m = was(k), l = m.log, last = l.at(-1); return l.length > l.old ? m : {...m, status: m.isGroup ? '' : m.status, log: [...l.slice(0, -1), [last[0], l.on, last[2]]]}; });
    wrap(Desk, 'fillInto', (was, e, g, group, foot) => { was(e, g, group, foot); if (!e || g.log.old === undefined) return; e.querySelector('.wa-date').textContent = g.log.on; if (g.log.length > g.log.old) e.insertBefore(h_('p', {class: 'wa-date'}, 'Today'), e.children[1 + g.log.old]); });
    Desk.sendChat = (k, t) => this.send(k, t); Desk.chatting = dt => this.wait(dt);
  },
  fresh(k) { const l = (k === 'group' ? Desk.group() : Desk.ensureChats()[k]).log; return l.length > l.old ? l.length : 0; },
  /** What stands in a code: letters nobody can read, the same ones every time. */
  token(n) { const A = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789-_'; let q = (+n || 1) * 2654435761 >>> 0, t = ''; for (let i = 0; i < 32; i++) { q = (Math.imul(q ^ q >>> 15, 2246822519) + i * 40503) >>> 0; t += A[q % A.length]; } return t; },
  lens() { Desk.leave(); App.phase = 'lens'; App.camera = true; App.shut = -9; this.read = ''; this.readT = 0; },
  tick(dt) { this.readT = max(0, this.readT - dt); const on = App.phase === 'lens' && this.readT > 0 && !!this.read; if (this.el && this.el.hidden === on) this.el.hidden = !on; if (on && this.el.textContent !== this.read) this.el.textContent = this.read; },

  // ---- Writing to somebody: one answer, and after that only that it was read ----
  person(c) { return c.who ? Folk.by[c.who] : null; },
  near(c) { const p = this.person(c), w = Folk.w; return !!p && !!w && !p.off && hypot(p.x - w.x, p.v - w.v) < 5 && abs(p.y - w.y) < 1.2 && !Folk.blocked(w, p.x, p.v, p.y); },
  send(k, text) {
    text = text.trim(); const c = Desk.ensureChats()[k]; if (!text || !c?.canSend) return; if (c.log.at(-1)?.[2] === 'Seen') c.log.pop();
    c.log.push(['You', Desk.nowTime(), text]); c.chips = []; Desk.msgSound(false);
    if (this.near(c) && !c.spoke) { c.spoke = true; c.pending = {t: 1.2, aloud: c.near}; }
    else if (!c.answered) { c.answered = true; const p = this.person(c); c.typing = true; c.status = 'typing…'; c.pending = {t: 2.6 + 2 * random(), text: p?.off && c.gone || c.say}; }
    else c.pending = {t: 3 + 4 * random(), seen: true};
    this.show(k);
  },
  wait(dt) {
    if (!Desk.chats) return;
    for (const [k, c] of Object.entries(Desk.chats)) {
      const p = c.pending; if (!p) continue; if (p.aloud && !Visit.idle) continue; if ((p.t -= dt) > 0) continue;
      c.pending = null; c.typing = false; c.status = 'online';
      if (p.aloud) { if (this.near(c)) Folk.say([c.who, p.aloud]); } else if (p.seen) c.log.push(['', Desk.nowTime(), 'Seen']); else { c.log.push([c.name, Desk.nowTime(), p.text]); if (Desk.activeChat === k) Desk.msgSound(true); else c.unread = 1; }
      this.show(k);
    }
  },
  show(k) { const c = Desk.chats[k]; if (Desk.app === 'chats' && Desk.activeChat === k && Desk.log_) { Desk.fill({log: c.log, out: false}); if (Desk.headSub) Desk.headSub.textContent = c.status; if (Desk.chipBox) Desk.drawChips(k, c); } else Desk.syncChats(); },
};
const Visit = {
  on: false, KEY: 'lastday', AT: '16:00', SHUT: 1380, OPEN: 360, // [SHUT]: from eleven to six nobody visits
  TABLE: {x: 3.35, v: -60.45, y: .76}, // outside, to the right of the small gate
  ink: 0, pen: 0, down: false, signed: false, pass: false, back: false, met: false, called: false, met2: false, leaving: false, t: 0, solid: false, leaf: 0,

  /** Has this player ever got out through the gate? */
  get earned() { try { return JSON.parse(localStorage.getItem('sim_endings') || '[]').includes(this.KEY); } catch { return false; } },
  url: 'index.html?visit=1',

  WORDS: {
    come: [['Guard', 'Arre, you! Come, come. First sign here.'], .3, ['Me', 'You know me.'], .25, ['Guard', 'I know you. This register doesn’t know you.']],
    pass: [['Guard', 'Here, your pass. If you lose it, I have to fill a form.']],
    shout: [['Guard', 'Pass! Pass! My pass!']],
    back: [['Guard', 'Come again. Next time bring sweets.']],
    late: [['Guard', 'Done? Good. Go safely.']],
    eleven: 'Visitors have to go by eleven. Come, I’ll walk with you.',
    closed: 'Closed now. Come tomorrow.',
    kept: 'I still have the pass.',
  },

  /** One signature, in metres on the page: right and up. Not a name anybody could read. */
  SIGN: [[-.075, 0], [-.066, .022], [-.058, -.008], [-.047, .018], [-.040, -.004], [-.030, .010], [-.024, -.003], [-.014, .009], [-.008, -.004], [.004, .026], [.008, -.014], [.018, .008], [.026, -.003], [.036, .007], [.046, -.002], [.078, .006], [.020, -.012], [-.050, -.014]],

  start() {
    if (new URLSearchParams(location.search).get('visit') !== '1' || !Own.on) return;
    this.on = true; this.over();
    if (!new URLSearchParams(location.search).get('time')) Sky.choose(this.AT, true, false);
    const up = () => { this.down = false; }; for (const e of ['keyup', 'pointerup', 'pointercancel', 'mouseup', 'touchend', 'blur']) addEventListener(e, up, true);
  },

  /** What is different on such a day, put over the other files. */
  over() {
    const wrap = (o, k, f) => { const was = o[k].bind(o); o[k] = (...a) => f(was, ...a); };
    // Nobody hints at anything: the darker talk only ever begins when somebody is [awake]
    Object.defineProperty(Folk, 'awake', {get: () => false, set() {}, configurable: true});
    Haunt.tick = () => { Haunt.k = 0; Haunt.on = false; }; Sky.powerOff = () => false; Endings.isPintuTaken = () => false;
    Endings.tickSleep = () => {}; Folk.tickSuspicious = () => {}; Folk.deskHinted = true; Folk.gate = () => {}; // the guard's questions at night
    Loop.tick = () => {}; Loop.draw = () => {}; Lore.papers = []; Lore.noteSeen = true; Lore.deskSpot = () => null;
    Lore.enter = () => { Lore.entered = true; return false; };
    // Somebody else sits at their desk, the app is gone and nobody writes any more
    wrap(Lore, 'offers', (was, w, try_) => was(w, (x, v, y, far, q) => { if (q.text !== 'Sit down' || Nayan.free) try_(x, v, y, far, q); }));
    Handset.over(wrap); Reunion.over(wrap); Nayan.over(wrap); Keep.over(wrap); Guest.over(wrap); Room.over(wrap);
    // The time picked here is not the one kept for the normal campus
    wrap(Sky, 'choose', (was, p, quick) => was(p, quick, false));
    wrap(Folk, 'tick', (was, dt, w) => { was(dt, w); this.tick(dt, w); }); wrap(Folk, 'draw', (was, r) => { was(r); this.draw(r); Nayan.draw(r); if (Folk.w) Keep.draw(r, Folk.w); });
    Home.offers = (w, try_) => this.offers(w, try_); wrap(Home, 'go', (was, w) => { this.leaving = true; this.t = 0; was(w); }); Home.tick = dt => this.leave(dt);
    // The pass, a card like Dipu's
    Bag.ITEMS.pass = {name: 'Visitor pass', note: 'XIELIT · Visitor'}; Bag.LABEL.pass = 'pass';
    wrap(Bag, 'list', was => { const h = this.pass && Bag.held === 'pass'; if (h) Bag.held = ''; /* it empties the hand of whatever it doesn't know */ const l = was(); if (h) Bag.held = 'pass'; return this.pass ? ['pass', ...l] : l; }); wrap(Bag, 'iconSvg', (was, id, ...a) => id === 'pass' ? was('card', ...a).replace('#2f4b70', '#a3402f').replace('#3c608a', '#a3402f') : was(id, ...a));
    wrap(Bag, 'drop', (was, id) => { if (id === 'pass') this.pass = false; was(id); }); wrap(Bag, 'pickBack', (was, id) => { if (id === 'pass') { this.pass = true; Bag.take('pass'); } else was(id); });
    wrap(Bag, 'drawDropped', (was, r, it) => was(r, it?.id === 'pass' ? {...it, id: 'card'} : it)); wrap(Bag, 'build3d', (was, id) => id === 'pass' ? this.card() : was(id));
  },
  card() {
    return `<div class="hr-card"><svg class="hr-lanyard" viewBox="0 0 150 112" aria-hidden="true"><path d="M18 0 C32 42 54 78 68 92 M132 0 C118 42 96 78 82 92" fill="none" stroke="#181310" stroke-width="14" stroke-linecap="round"/><path d="M18 0 C32 42 54 78 68 92 M132 0 C118 42 96 78 82 92" fill="none" stroke="#a3402f" stroke-width="8" stroke-linecap="round"/><rect x="60" y="84" width="30" height="24" rx="5" fill="#9fb0bd" stroke="#181310" stroke-width="3.6"/></svg>
      <div class="hr-edge" style="transform:translateZ(0px)"></div>
      <div class="hr-face hr-front"><div class="hr-band" style="background:#a3402f">XIELIT<small>MAIN GATE</small></div><div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.35em;color:#181310"><b style="font-size:2em;letter-spacing:.06em">VISITOR</b><span style="font-size:4.2em;font-weight:800;line-height:1;color:#a3402f">7</span><span style="font-size:.95em">To meet: everybody</span></div><div class="hr-foot"><span>RETURN AT GATE</span><span>TODAY</span></div></div>
      <div class="hr-face hr-back"><div class="hr-rules"><b>Visitor</b>Wear it where one can see it.<br>Out by 11 PM.<br>Lost pass: ₹50.</div><div class="hr-scribble">this one is the good one</div></div></div>`;
  },

  // ---- The gate ----
  get idle() { return !Folk.now && !Folk.lines.length && !Folk.with; },
  say(k) { Folk.say(...this.WORDS[k]); },
  tick(dt, w) {
    if (!Folk.ready || Home.on || /\b(title|touring)\b/.test(document.body.className)) return;
    const g = Trap.gate, m = Sky.shown(); if (!g || performance.now() - Sky.since < Sky.SWEEP) return;
    if (m >= this.SHUT || m < this.OPEN) { Home.go(w); this.why = this.signed && !this.back ? 'eleven' : 'closed'; return; }
    if (!this.solid) { this.solid = true; const T = this.TABLE; Own.place.add({x: T.x, v: T.v, c: 1, s: 0, x1: -.42, x2: .42, v1: -.24, v2: .24, y1: 0, y2: T.y, step: false, mat: 'door'}); }
    if (!this.set) { this.set = true; Keep.begin(); }
    Nayan.tick(dt, w); Guest.tick(dt, w);
    const past = Trap.past(w), d = hypot(w.x - g.x, w.v - g.v);
    // The small gate stays shut until they've signed, but never for anybody else
    { const others = !this.signed && Folk.all.some(p => !p.off && p.id !== 'Guard' && hypot(p.x - g.x, p.v - g.v) < 3.2), to = this.signed || past > .4 || others ? 1 : 0; this.leaf += cl(to - this.leaf, -dt / .9, dt / .9); Own.place.swing.set(g.o.id, sm(this.leaf)); g.bar.off = this.leaf > .55; }
    if (!this.met && !this.signed && d < 6.5 && this.idle) { this.met = true; this.say('come'); }
    if (this.pen > 0 || this.down && this.near(w)) {
      this.pen = max(0, this.pen - dt); if (!this.signed && (this.ink = min(1, this.ink + dt / 1.7)) >= 1) { this.signed = this.pass = true; this.down = false; this.pen = 0; Bag.syncBtn?.(); Folk.hush(); this.say('pass'); }
    }
    if (this.pass && this.been && past < -4.5 && !this.called && this.idle) { this.called = true; this.say('shout'); }
    if (past > 3) { this.been = true; this.called = false; }
    if (this.back && past < -1 && d > 15 && !Bus.s) Home.go(w);
  },
  near(w) { const T = this.TABLE; return !w.f && hypot(w.x - T.x, w.v - T.v) < 2; },
  give() { Bag.drop('pass'); this.back = true; Folk.hush(); this.say(Sky.shown() >= Folk.CLOSE ? 'late' : 'back'); },
  offers(w, try_) {
    if (w.f || Hostel.fade || Home.on) return; const T = this.TABLE, s = Bus.s, p = Folk.by.Guard, book = {p: [T.x, T.y - .05, T.v - .3]};
    if (!this.signed) try_(T.x, T.v, w.y, 2, {...book, text: 'Sign', do: () => { this.down = true; this.pen = .35; }});
    else if (this.pass && this.been) {
      try_(T.x, T.v, w.y, 2, {...book, text: 'Give the pass back', do: () => this.give()});
      if (p && !p.off && Bag.held === 'pass' && !Folk.blocked(w, p.x, p.v, p.y)) try_(mix(p.x, w.x, .2), mix(p.v, w.v, .2), w.y, 2.4, {p: [p.x, p.y + 1.1, p.v], text: 'Give the pass back', do: () => this.give()});
    }
    if (s?.when === 'pm' && s.mode === 'stop') { const d = Bus.door(.3); try_(...d, w.y, 2.2, {p: [d[0], w.y + 1.3, d[1]], text: 'Take the bus home', do: () => Home.go(w)}); }
  },
  goal() { return !this.signed ? this.met ? 'Sign the visitors’ book' : '' : this.back ? '' : Folk.errand === 'coffee' ? Bag.has('coffee') ? 'Take the coffee to Tuli · Reception' : 'Bring Tuli a coffee · Pantry, 1st floor' : Sky.shown() >= 1260 ? 'Give the pass back at the gate' : ''; },

  /** Black, perhaps a last word, and then the start again, with the normal campus. */
  leave(dt) {
    if (!this.leaving || this.gone) return; const t = this.t += dt, w = this.why || (this.pass && this.been ? 'kept' : ''), long = w ? 3.6 : 1.9;
    Den.dark(cl(t / 1.1)); if (t > 1.3 && w && !this.told) { this.told = true; Endings.line(w === 'kept' ? '' : 'Guard', this.WORDS[w]); }
    if (t > long) { this.gone = true; Endings.line('', ''); this.fresh(); location.href = 'index.html'; }
  },
  /** What the last night left behind doesn't belong into the next one. */
  fresh() { try { sessionStorage.removeItem('sim_xhatsapp_v1'); for (const k of ['pintu_taken', 'pintu_regret_seen', 'pintu_night_msg', 'offered']) localStorage.removeItem(k); } catch {} },

  // ---- The guard's table: a book, a pen, a glass of tea ----
  draw(r) {
    const w = Folk.w; if (!w || w.f || hypot(w.x - this.TABLE.x, w.v - this.TABLE.v) > 45) return; const {x, v, y} = this.TABLE, near = hypot(w.x - x, w.v - v) < 5, wood = [.46, .30, .19], page = [.93, .90, .81];
    r.cube(x, y - .035, v, .84, .035, .48, 0, wood); for (const [a, b] of [[-.37, -.19], [.37, -.19], [-.37, .19], [.37, .19]]) r.cube(x + a, 0, v + b, .045, y - .035, .045, 0, [.36, .23, .15]);
    const top = y + .026; r.cube(x, y, v, .47, .010, .31, 0, [.45, .17, .15]); for (const s of [-1, 1]) r.cube(x + s * .112, y + .010, v, .22, .016, .29, 0, page); r.bar([x + .34, y, v + .12], [x + .34, y + .085, v + .12], .028, [.62, .34, .16], .034);
    if (!near) return; const line = [.60, .66, .70], ink = [.12, .16, .36];
    for (let i = 0; i < 7; i++) for (const s of [-1, 1]) r.cube(x + s * .112, top, v + .105 - i * .036, .196, .0006, .0022, 0, line);
    // Whoever came before, and below them the player's own name as far as the pen has got
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const n = this.SIGN.length - 3 - (i * 3 + s + 1) % 5; this.write(r, x + s * .112 - .01 * i, v + .112 - i * .036, n, .62, ink); }
    const at = this.write(r, x + .112, v - .045, this.ink * (this.SIGN.length - 1), 1, ink), up = this.ink > 0 && this.ink < 1 && (this.down || this.pen > 0);
    const [a, b] = up ? at : [x + .20, v - .19], tip = [a, top + (up ? .002 : .004), b]; r.bar(tip, up ? [a + .035, top + .125, b - .045] : [a + .13, top, b + .02], .0045, [.14, .22, .50], .0055);
  },
  /** The first [n] strokes; tells where the pen is then. */
  write(r, x, v, n, k, c) {
    const P = this.SIGN, y = this.TABLE.y + .0272; let at = [x + P[0][0] * k, v + P[0][1] * k];
    for (let i = 0; i < min(n, P.length - 1); i++) { const q = min(1, n - i), to = [x + mix(P[i][0], P[i + 1][0], q) * k, v + mix(P[i][1], P[i + 1][1], q) * k]; r.bar([at[0], y, at[1]], [to[0], y, to[1]], .0013, c); at = to; }
    return at;
  },
};
Visit.start();
