'use strict';
// Nayan, who has their desk now (LAST_DAY_PLAN.md, section 4; only with ?visit=1, see visit.js). First job, three weeks in, a notebook, "sir".
// He lends them the chair and the computer, gives them one of their own chargers back, and stays too long in the evening:
// after six the building goes dark but for his window, unless somebody tells him to go home. Nobody ever mentions it.
const Nayan = {
  told: false, going: '', stand: false, pack: 0, hold: false, waited: 0, lit: 0, charger: false, at: 0, said: new Set(), video: false, up: 0,
  LOOK: {hair: 'short', skin: '#a9744a', c: '#5d8296', wear: 'shirt', legs: '#39404c', tall: .34}, NIGHT: 1104, // [NIGHT]: when the last of the others has gone
  P: {
    hi: [],
    again: [['Hi, Nayan.', ['', 'Hello, sir! I didn’t change anything.']], ['Me again.', ['', 'Come, sir. It’s your chair. I mean, my chair.'], .3, ['', 'Our chair.']]],
    ask: [
      ['Any doubts?', ['', 'One doubt. There is a file called final_final_2. Which one is final?'], {r: [['None of them.', ['', 'Okay, sir. I’m writing it.']], ['The one without a name.', ['', 'I deleted that one, sir.']]]}],
      ['Did you find my things?', ['', 'There were four chargers in the drawer. All are yours, sir?'], {r: [['Give me one.', () => Nayan.give(), ['', 'Take two, sir.']], ['Keep them.', ['', 'I have one, sir. I take it home every day.']]]}],
      ['What are you writing?', ['', 'In your code it’s written “fix later”. Later means when, sir?'], {r: [['Now, I think.', ['', 'Oh.']], ['Later means you.', ['', 'Oh.'], .4, ['', 'From when, sir?']]]}],
      ['Is Mampi nice to you?', ['', 'Mampi ma’am is asking, can the button be more round? How round is normal, sir?'], {r: [['More than you think.', ['', 'More than I… okay, sir.']], ['Let her draw it.', ['', 'She did, sir. Now it is a circle.']]]}],
      ['And Bikram?', ['', 'On Tuesday Bikram sir talked to me. He said “hm”.'], {r: [['For him that’s a lot.', ['', 'Yes sir, I wrote the date also.']]]}],
      ['What do they say about me?', ['', 'For everything they tell me how you did it. For tea also.'], {r: [['How did I do the tea?', ['', 'Two sugar, sir. And no talking.']]]}],
    ],
    so: [['So…', ['', 'Sir, should I write this also?']], ['Well…', ['', 'Yes, sir. Or no, sir?']]],
    bye: 'Bye, sir. Thank you, sir.',
  },
  CHAIR: 'Sir, sorry, is this your chair? I can stand.', WROTE: 'You are the… you wrote all this?', WORK: 'I have some work left only.',

  over(wrap) {
    const [x, v] = Lore.mine, wrote = {r: [['Most of it.', ['', 'Even the part that says “don’t ask”?']], ['It was like this when I came.', ['', 'Pintu sir said the same.']]]};
    Folk.CAST.push({id: 'Nayan', look: this.LOOK, day: [[0, ''], [580, 'nay'], [1080, '']]}); Folk.AT.nay = [x, v, -90, 0, 1]; Folk.AT.nayStand = [x - 2.87, v + (Lore.MINE === 'arrow' ? .74 : -.75), 95, 0];
    Reunion.P.Nayan = this.P; Answers[this.CHAIR] = [['Sit. It’s yours now.', ['', 'Thank you, sir. It is bending to the left.'], .4, ['', this.WROTE], wrote], ['It bends to the left.', ['', 'Yes sir! I thought I’m sitting wrong.'], .4, ['', this.WROTE], wrote]];
    wrap(Folk, 'wants', (was, p, m) => p.id === 'Nayan' ? this.wants(m) : was(p, m)); wrap(Folk, 'busy', (was, p) => p.id === 'Nayan' && this.hold || was(p));
    wrap(Folk, 'canRead', (was, who, w) => who === 'Nayan' && this.far(w) < 16 || was(who, w));
    // One of their own chargers, carried like the pass
    wrap(Bag, 'list', was => { const h = this.charger && Bag.held === 'charger'; if (h) Bag.held = ''; const l = was(); if (h) Bag.held = 'charger'; return this.charger ? [...l, 'charger'] : l; });
    wrap(Bag, 'drop', (was, id) => { if (id === 'charger') this.charger = false; was(id); }); wrap(Bag, 'pickBack', (was, id) => { if (id === 'charger') { this.charger = true; Bag.take('charger'); } else was(id); }); Bag.ITEMS.charger = {name: 'Your charger', note: 'From your old drawer'};
    this.guest(wrap); this.web(wrap);
  },
  get p() { return Folk.by?.Nayan; }, far(w) { const p = this.p; return p && !p.off && w && abs(p.y - w.y) < 1.2 ? hypot(p.x - w.x, p.v - w.v) : 99; },
  /** Their old chair is empty: he stands beside it, or he has gone. */
  get free() { const p = this.p; return !!p && (p.off || !p.sit && hypot(p.x - Lore.mine[0], p.v - Lore.mine[1]) > .8); },
  wants(m) { return this.pack > 0 || this.stand ? 'nayStand' : this.going || m < 580 || m >= Visit.SHUT ? '' : 'nay'; },
  give() { this.charger = true; Bag.syncBtn?.(); Bag.take('charger'); },
  /** What stands on the wheel before everything else. */
  offers() {
    const l = [], late = Sky.shown() >= Folk.CLOSE, F = Folk;
    if (!this.stand && !this.going) l.push({s: 'Can I sit for two minutes?', do: () => { F.with.over = true; F.words(['Me', 'Can I sit for two minutes?'], .25, ['Nayan', 'Yes sir, please. I’ll stand here only.']); F.say(() => { F.close(); this.stand = true; this.at = this.up = 0; }); }});
    if (!this.told) l.push({s: late ? 'Go home, Nayan.' : 'Go home at six.', do: () => { F.sayer = 'Nayan'; F.answer([late ? 'Go home, Nayan.' : 'Go home at six.', ['', this.WORK], {r: [['Leave it. It’ll be here tomorrow also.', ['', 'Okay, sir. I’m writing it.'], () => { this.told = true; if (Sky.shown() >= 1092) { F.close(); this.pack = 3.2; this.stand = false; } }]]}], ''); }});
    return l;
  },
  tick(dt, w) {
    const p = this.p, m = Sky.shown(), F = Folk; if (!p) return; const d = this.far(w), idle = Visit.idle, once = (k, ...l) => { if (this.said.has(k)) return false; this.said.add(k); F.say(...l); return true; };
    if (this.going && m < 1075) this.going = ''; // another time was picked
    if (this.told && !this.going && m >= 1080.1 && m < 1092) { this.going = 'bus'; this.stand = false; p.bus = true; if (Bus.folk && !Bus.folk.includes(p)) Bus.folk.push(p); }
    if (this.pack > 0 && (this.pack -= dt) <= 0) { this.going = 'walk'; p.bus = false; } if (this.going) { p.greeted = true; p.runs = this.going === 'bus' && !p.off; } if (p.off && Bus.folk?.includes(p)) Bus.folk.splice(Bus.folk.indexOf(p), 1);
    this.lamps(m >= this.NIGHT || m < 550 ? !p.off && !this.going || Desk.on ? 1 : 2 : 0);
    // On the way out: with them, not before them
    { const g = Trap.gate, to = q => hypot(q.x - g.x, q.v - g.v); this.hold = this.going === 'walk' && !!p.path && d > 5 && d < 32 && to(w) > to(p) && this.waited < 40; if (this.hold) this.waited += dt; }
    if (this.going === 'bus' && d < 14 && idle) once('six', ['Nayan', 'Sir, I’m going! See, exactly six!']);
    if (this.going === 'walk' && idle && d < 8) { if (p.v < -3) once('dark', ['Nayan', 'It got dark, sir. I didn’t notice only.']) || Trap.past(p) > -7 && once('night', ['Nayan', 'Good night, sir.']); }
    if (Desk.on) { this.at += dt; this.up = 0; const see = this.stand && idle; if (Desk.vid?.c?.isConnected) this.video = true; if (see && this.at > 4) once('wall', ['Nayan', 'That is my wallpaper, sir. Sorry.']) || this.video && once('video', ['Nayan', 'Sir, I didn’t see this video before.']) || this.at > 45 && once('work', ['Nayan', 'Sir, is this for work?']); return; }
    if (this.stand) { const [x, v] = Lore.mine, away = hypot(w.x - x, w.v - v); if (this.at) { this.up += dt; if (idle && this.up > .5) once('up', ['Nayan', this.video ? 'I’ll not tell anybody about the videos, sir.' : 'Finished, sir? It was exactly two minutes.']); if (this.up > 3.5 && idle && away > .6 || away > 5) { this.stand = false; this.at = 0; } } else if (away > 6) this.stand = false; }
    if (p.at !== 'nay' || p.path || !idle || this.told) return; const same = d < 5 && !F.blocked(w, p.x, p.v, p.y);
    if (!same) { this.near = 0; return; } this.near = (this.near || 0) + dt;
    if (!this.said.has('chair')) { if (d < 3 && this.near > .5) { this.said.add('chair'); p.seen_ = true; F.faces(p, w, 5, ['Nayan', this.CHAIR]); } } else if (m >= 1092 && this.near > 1.2) once('late', ['Nayan', 'Only five minutes more, sir.']);
  },

  // ---- The light ----
  /** 0: every lamp as always. 1: after work, only his. 2: his too is out. The corridors, the stairs, the doors and Mr. Saha’s library stay lit. */
  lamps(k) {
    const S = Own.scene; if (k === this.lit || !S?.few) return; this.lit = k; const [, v] = Lore.mine, his = o => !o.f && o.x > -11 && o.x < -8 && (o.v < 2 || abs(o.v - v) < 1.2);
    this.all ??= Own.L.objects.filter(o => MODELS[o.m]?.light && /^(panel|tube|tubewall|warm_panel)$/.test(o.m) && o.x > -20 && o.x < 16.5 && o.v > -1 && o.v < 18.5 && !(!o.f && o.x > 7.5) && !o.o?.off && !S.few.has(o)).map(o => [o, o.o]);
    for (const [o, was] of this.all) { o.o = k === 2 || k === 1 && !his(o) ? {...was, off: true} : was; S.pose.delete(o); } S.bake();
  },
  /** His notebook, where the player's own note used to lie; his bag, on his back when he goes. */
  draw(r) {
    const p = this.p, w = Folk.w; if (!p || p.off || !w || hypot(w.x - p.x, w.v - p.v) > 40) return; const s = sin(p.h), c = cos(p.h), [mx, mv] = Lore.mine;
    if (p.at === 'nay' && !p.path) { const x = mx - .14, v = mv + (Lore.MINE === 'arrow' ? -.62 : .62), y = p.y + .765; r.cube(x, y, v, .30, .014, .21, .12, [.93, .91, .84]); r.cube(x, y + .014, v, .006, .002, .21, .12, [.55, .52, .47]); r.bar([x + .03, y + .021, v - .05], [x + .13, y + .021, v + .03], .005, [.16, .28, .62]); }
    if (this.going || this.pack > 0) { const x = p.x - s * .20, v = p.v - c * .20, col = [.20, .27, .36]; r.cube(x, p.y + 1.00, v, .27, .33, .12, p.h, col); if (this.going === 'bus') r.cube(x - s * .13, p.y + 1.30, v - c * .12, .25, .03, .14, p.h, [.26, .34, .44]); else r.cube(x, p.y + 1.33, v, .25, .03, .11, p.h, [.26, .34, .44]); }
  },

  // ---- The computer, as a guest ----
  SHUT: new Set(['studio', 'emu', 'chats', 'term', 'files', 'pc', 'bin', 'note']),
  PLAN: {'-20': 'First day!! Bus at 9:45', '-19': 'Learn the names', '-12': 'Joy sir’s birthday? He says every month.', '-8': 'Ask somebody: “fix later”', '-3': 'Bikram sir said “hm”', 0: '17:30 Finish\n18:00 Bus', 1: 'Mampi ma’am: how round?', 2: 'Washing'},
  PICS: [['gate', 'First day'], ['x_lunch', 'Lunch with everybody'], ['x_cricket', 'I was the stump'], ['x_joy', 'Joy sir. He said delete it.'], ['x_sky', 'Sky']],
  guest(wrap) {
    document.head.append(h_('style', {}, 'body.visiting .begin_ .rows:not(.one),body.visiting .begin_ .grid+h4,body.visiting .quick>div>.net:nth-child(n+2),body.visiting .quick>p{display:none!important}.guest-shut{display:grid;place-content:center;justify-items:center;gap:6px;height:100%;padding:16px;text-align:center;font-size:16px}.guest-shut b{font-size:19px}body.visiting.atpc #lines{visibility:visible!important;z-index:60}'));
    Desk.told_ = 0; Desk.wall = 0; Desk.WALLS = ['wall_nayan']; Desk.STILLS.wall_nayan = () => Xocial.snap(3.4, -74.5, 8, [['Nayan', .34, 1.25, -.2, {arms: Xocial.arm(1), mouth: .3}]]); Desk.FILES = []; Desk.GONE = [];
    wrap(Desk, 'run', (was, k, more) => { if (!Desk.on || !this.SHUT.has(k)) return was(k, more); Desk.shut(); return Desk.window(k, k, Desk.APPS[k][0], [.40, .30], box => box.append(h_('div', {class: 'guest-shut'}, h_('b', {}, 'Account disabled.'), h_('span', {}, 'Contact admin.')))); });
    Desk.text = () => Desk.run('note'); wrap(Desk, 'light_', was => { Desk.dim = max(14, Desk.dim ?? 100); was(); });
    wrap(Desk, 'days', (was, e) => { was(e); const el = Desk.menu?.k === 'days' && Desk.menu.el; if (!el) return; const plan = el.querySelector('.plan'), all = [...el.querySelectorAll('.month button')], today = Sky.date().getDate(); for (const b of all) { const t = this.PLAN[+b.textContent - today]; b.classList.toggle('has-ev', !!t); b.onclick = () => { for (const q of all) q.setAttribute('aria-pressed', q === b); plan.textContent = t || 'Nothing'; }; } plan.textContent = this.PLAN[0]; });
    Desk.gallery = box => box.append(h_('div', {class: 'gallery'}, this.PICS.map(([k, t], i, all) => h_('figure', {}, h_('button', {class: 'open', 'aria-label': 'Open: ' + t, on: () => Desk.look(box, all, i)}, Desk.photo(k)), h_('figcaption', {}, t))))); wrap(Desk, 'look', (was, ...a) => { Desk.looks?.clear(); was(...a); });
  },
  /** The web and Xocial, on the computer and on the phone: only what an ordinary day would show. */
  web(wrap) {
    const dark = /^(news\/(ghost|thief|drunk|road|old)|xikipedia\/|xoutube\/(corridor|road)|xocial\/believers|page\/(jacket|leave))/; Web.INDEX = Web.INDEX.filter(q => !dark.test(q[0])).map(q => q[0] === 'xocial' ? [q[0], q[1], 'Posts from people near you.', q[3]] : q);
    for (const k of ['corridor', 'road', 'live']) delete Web.VIDEOS[k]; for (const k of ['ghost', 'thief', 'drunk', 'road', 'old']) delete Web.NEWS[k]; Web.NEWS.bus = ['Bus to the campus late again', 'gate', 'The bus reaches the campus between 9:45 and 10:00, says the company. It goes back at 18:00 sharp.', 'Readers are asking how it is sharp in the evening and never in the morning. The company says they are checking.', [['daily_rider', 'they are checking since June'], ['Rupa', 'Good morning. I finished two books in that bus.']]];
    Web.WIKI = {}; Web.MORE = ['Did you mean: ', 'bus timing agartala', 'how round is a normal button', 'git push what does it do', 'samosa near me', 'office chair bending to left side', 'coffee machine is not stopping'];
    { const was = Browser.prototype.at_xoogle; Browser.prototype.at_xoogle = function (q) { const l = was.call(this, q).flat(9).filter(Boolean).filter(e => !/hit/.test(e.className) || e.dataset.go), n = q ? Web.find(q).length : 0, all = l.flatMap(e => [e, ...e.querySelectorAll('*')]); for (const e of all) if (e.className === 'faint') e.textContent = !q ? 'Searched here most this week: “how round is normal”' : n ? `About ${n * 214} results` : 'No results. Try fewer words.'; return l; };
      const news = Browser.prototype.at_news; Browser.prototype.at_news = function (k) { return news.call(this, Web.NEWS[k] ? k : 'bus'); }; }
    const X = Xocial, no = new Set(['p5', 'p8', 'p10', 'p12', 'p13', 'p14', 'p15', 'p16', 'p17', 'p18', 's1', 'n1', 'm2']); X.POSTS = X.POSTS.filter(p => !no.has(p[0])); X.STORIES = X.STORIES.filter(q => !/^(—|Dipu)$/.test(q[0])).map(([who, l]) => [who, l.filter(q => q[0] !== 'corridor')]); delete X.WHO['—']; delete X.WHO.Sujit; X.WHO.Nayan = ['Nayan', 'Learning.', 5]; X.asked = true;
    wrap(X, 'feed', (was, b, k) => { const gone = ['Sujit', '—']; for (const q of gone) X.friends.add(q); const l = was(b, k); for (const q of gone) X.friends.delete(q); for (const e of l) e.querySelector('.row[data-go="xocial/u/Sujit"]')?.remove(); return l; });
    wrap(X, 'comment', (was, id, who, t) => was(id, who, /it’s late|like you so much|ask that here/.test(t) ? 'You still post here? Nice.' : t));
    wrap(X, 'note', (was, who, t, go) => { if (who !== '—' && who !== 'Sujit') was(who, /hear it/.test(t) ? 'accepted your friend request' : t, go); }); Web.POSTS = Web.POSTS.filter(p => !/Believers|Old Colleague/.test(p[0]));
  },
};
