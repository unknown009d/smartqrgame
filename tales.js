'use strict';
// The second fire, on the grass before the right wing of the boys' hostel. From half past seven some boys stand round it, at a quarter
// past ten the old cook comes out with the tea and sits down. Whoever stands with them hears a story, line by line, and is asked something
// at its end. Listening takes time: after each story it is later, but never past midnight. Then the power goes, and there are only embers,
// one boy, a plate on the last table (mess.js) and a window over the fire that shouldn't have any light.
// Two fires never play the same: at the first one (folk.js) they joke and dare each other, here they keep their voices down.
const Tales = {
  FIRE: [17, 14.5], TELLER: [17, 12.45], TRAY: [18.25, 12.75], COMES: 1335, LIT: 1169.2, DIM: 1392,
  /** Where the five stand: from the middle of the fire, in degrees from the front. One place is left open. */
  RING: [[98, 2.15], [-96, 2.2], [58, 2.3], [-58, 2.25], [-14, 2.4]],
  on: null, done: new Set(), near: 0, gap: 0, small: 0, glow: 0, look: 0, looks: 0, away: 0, plate: 'none',
  slot(i) { const [d, r] = this.RING[i]; return [this.FIRE[0] + r * sin(d * RAD), this.FIRE[1] + r * cos(d * RAD)]; },
  /** Towards the fire. */
  facing(a, b) { return Mess.h.T + atan2(this.FIRE[0] - a, this.FIRE[1] - b); },
  at(a, b) { return Mess.h.at(a, b); },
  get wet() { return (Weather.rain || 0) > .25; },
  get night() { return Sky.shown() < 165; },
  /** Who stands or sits there now. */
  round() { return Mess.boys ? Mess.boys.filter(p => !p.off && p.stood && !p.steps.length && p.doing?.what === 'fire') : []; },
  get haru() { const c = Mess.cooks?.[1]; return c && !c.off && c.doing === 'fire' && !c.steps.length ? c : null; },
  who(name) { return [...Mess.boys, ...Mess.cooks].find(p => p.name === name); },
  /** Whom the others look at. */
  speaker(p) { const n = Folk.now?.who, q = n && n !== 'Me' && [...this.round(), this.haru].find(q => q && q.name === n) || this.on && this.who(this.on.q.by); return q && q !== p && !q.off ? q : null; },
  hands: t => s => { const k = Haunt.calm ? .4 : .5 + .5 * sin(t * .9 + s), q = Haunt.calm ? 0 : sin(t * 1.7 + s * 2) * .04; return s > 0 ? [[.22 + .05 * k, 1.04 + .16 * k + q, .34], [.29, 1.0, .12]] : [[-.14, .96 + .03 * k, .30], [-.28, .98, .08]]; },
  STORIES: [
    {id: 'calls', by: 'Arup', to: 1242, l: [['Arup', 'My senior was in the library once. Late, and alone.'], ['Arup', 'His phone rang. His mother. “Where are you? Come and eat.”'], ['Arup', 'He said, “Ma, I’m at the campus. I’ll come on Sunday.”'], .5, ['Arup', '“No,” she said. “I’m standing downstairs. Look out.”'], ['Biki', 'And he looked?'], .6, ['Arup', 'His phone rang again. One more call, on top of the first one.'], .5, ['Arup', 'It was also his mother.'], 1.1, ['Tapan', 'Then who was downstairs?'], .7],
      end: ['Arup', 'If somebody calls your name from downstairs at night, don’t look out.']},
    {id: 'light', by: 'Tapan', to: 1334, l: [['Tapan', 'See that window. The one over us.'], .8, ['Tapan', 'Nobody lives there. The room is locked for three years now.'], ['Biki', 'Water came in. That’s what the guard says.'], ['Tapan', 'One night the power went. The whole campus was dark.'], .6, ['Tapan', 'That window had light.'], ['Arup', 'A candle?'], ['Tapan', 'We thought so too. Four of us went up. We knocked three times.'], 1, ['Tapan', 'Somebody inside knocked three times.'], .8, ['Biki', 'I sleep under that room.']],
      end: ['Tapan', 'When the power goes tonight, look up. But only once.']},
    {id: 'plate', by: 'Haru da', haru: true, to: 1379, l: [['Haru da', 'When I was new here, one boy always came last for dinner.'], ['Haru da', 'He had work in the main building. So I kept one plate for him, covered.'], .5, ['Haru da', 'One night he didn’t come. I left the plate on the table and went to sleep.'], .5, ['Haru da', 'In the morning the plate was empty. The chair was pulled out.'], ['Biki', 'So he came late.'], .5, ['Haru da', 'I went to his room to tell him, next time wash it.'], .7, ['Haru da', 'His bed was folded. His name was cut from the register.'], 1, ['Arup', 'Then who ate?'], .7, ['Haru da', 'I asked the office. They said there was never such a boy.'], ['Haru da', 'The next night I didn’t keep a plate.'], .8, ['Haru da', 'At three I heard the chair. Somebody sat there till morning.'], 1],
      end: ['Haru da', 'Now I keep it every night. It’s on the last table. Go and see.']},
    {id: 'glass', by: 'Haru da', haru: true, from: 1381.4, to: 1409, l: [['Haru da', 'Tea is for whoever sits here. I count the people, then I pour.'], ['Haru da', 'And when I put the tray down, there’s one glass more.'], ['Tapan', 'You count wrong, Haru da.'], .5, ['Haru da', 'Yes. For thirty years I count wrong. Always by one.'], .7, ['Haru da', 'One night I said, whoever you are, drink it. It’s getting cold.'], 1, ['Haru da', 'In the morning all the glasses were dirty. Only that one was clean.'], ['Haru da', 'Washed, and kept upside down.'], .7, ['Arup', 'So he’s polite.'], .8, ['Haru da', 'He washes it so that nobody knows he was here.'], .8],
      end: ['Haru da', 'There’s one extra tonight too. I didn’t pour it for you.']},
    {id: 'last', by: 'Haru da', haru: true, from: 1412, to: 1436, l: [['Haru da', 'The fire is going down.'], ['Tapan', 'One more, Haru da.'], .7], end: ['Haru da', 'After twelve I don’t tell them. After twelve they’re not stories.']},
  ],
  /** Between the stories. */
  SMALL: [[['Biki', 'Put one more piece of wood. I can’t see behind you.'], ['Tapan', 'What’s behind me?'], .8, ['Biki', 'That’s why. Put the wood.']], [['Arup', 'Don’t count us. Last time we counted, it was one more.']], [['Tapan', 'The boys at the other fire only want to scare each other.'], ['Arup', 'And we?'], .6, ['Tapan', 'We live here.']], [['Biki', 'The dogs don’t come to this side after ten.'], .5, ['Arup', 'They come till the lamp. Then they sit and look.']], [['Arup', 'Who was at the main building last night? There was a torch upstairs.'], ['Tapan', 'Nobody was there.'], .7, ['Arup', 'I know nobody was there. I’m asking who.']]],
  // ---- Every moment ----
  tick(dt, w, m) {
    if (!Mess.here || !Mess.boys) { this.on = null; return; }
    const c = Mess.cooks[1], sat = !!this.haru; if (c.doing === 'fire' || c.sit) c.sit = sat; if (sat) this.brought = true; else if (m > 375 && m < this.COMES) this.brought = false; if (m >= this.COMES + 12 && c.doing === 'fire') this.brought = true;
    this.plates(w, m); this.window(dt, w); if (Mess.guest()) return;
    const [x, v] = this.at(...this.FIRE), d = hypot(x - w.x, v - w.v), close = d < 6.6 && abs(w.y - Own.place.ground(x, v, .4)) < 1, busy = Folk.with || Folk.now || Folk.lines.length || Folk.drag || Desk.on || Hostel.fade || Hostel.scene || /\b(title|touring)\b/.test(document.body.className);
    if (this.later !== undefined && !busy && (this.later -= dt) <= 0) { const to = this.to; this.later = undefined; if (Sky.shown() > 1080 && Sky.shown() < to - 3) { Sky.choose(`${floor(to / 60)}:${String(to % 60).padStart(2, '0')}`, false, false); Folk.say(3.6, ['Me', this.LATER[this.n_ = ((this.n_ ?? -1) + 1) % this.LATER.length]]); } return; }
    if (this.night) { this.last(dt, w, busy); return; } if (m < 1174 || m > 1437 || this.wet) { this.on = null; return; }
    if (this.on) { this.go(dt, d, busy); return; }
    this.near = close ? this.near + dt : 0; this.gap -= dt; if (!close || busy || this.near < 3.5 || this.gap > 0 || this.later !== undefined) return;
    const here = this.round(), q = this.next(m, here); if (q) { this.on = {q, i: 0, wait: 0}; return; } if (here.length < 3) return;
    const s = this.SMALL.filter(l => !Folk.told.has(`tale${l[0][1]}`) && l.every(t => !t[0] || here.some(p => p.name === t[0])))[0]; this.gap = 24; if (s) { Folk.told.add(`tale${s[0][1]}`); Folk.say(...s); }
  },
  LATER: ['Is it that late already?', 'I only wanted to stay five minutes.', 'How long was I standing here?'],
  /** The next story that can be told now. */
  next(m, here) { if (here.length < 2) return null; const h = this.haru; return this.STORIES.find(q => !this.done.has(q.id) && m >= (q.from || 0) && (q.haru ? h : !h && m < this.COMES - 4 && here.some(p => p.name === q.by))); },
  /** One line after the other, as long as somebody listens. Whoever comes back hears the rest. */
  go(dt, d, busy) {
    const s = this.on, q = s.q; if (d > 9.5) { if ((s.gone = (s.gone || 0) + dt) > 150) { this.on = null; this.gap = 5; } return; } if (busy) return;
    if (s.gone > 4 && d > 6.6) return; if (s.gone > 4) { s.gone = 0; Folk.say([q.by, 'You came back. Then listen.'], .3); return; } s.gone = 0;
    if ((s.wait -= dt) > 0) return; const t = q.l[s.i++]; if (typeof t === 'number') { s.wait = t; return; }
    if (t) { const by = this.who(t[0]), ok = by && (by === this.haru || this.round().includes(by)), other = ok ? by : t[0] === q.by ? null : this.round().find(p => p.name !== q.by); if (other) Folk.say([other.name, t[1]]); else if (t[0] === q.by) { this.on = null; this.gap = 8; } s.wait = .25; return; }
    this.on = null; this.done.add(q.id); this.gap = 14; this.to = q.to; this.later = 2.2; const p = this.who(q.end[0]); if (p && !p.off) { Folk.faces(p, Folk.w, 9, q.end); }
  },
  /** After midnight: the one who stayed says something first. */
  last(dt, w, busy) { const p = this.round()[0]; if (!p || busy || this.spoke || hypot(p.x - w.x, p.v - w.v) > 3.6 || !Folk.free(w, p)) return; if ((this.stay = (this.stay || 0) + dt) < 1.4) return; this.spoke = true; Folk.faces(p, w, 5, [p.name, 'Everybody went in. I want to see if it comes on.']); },
  /** In a talk with somebody at this fire or behind the counter: what else can be said. */
  asks(g, l) {
    const p = g.p; if (!p.mess) return; const m = Sky.shown();
    if ((p.like === 'fireboy' || p.like === 'haru') && p.doing !== null && !Mess.guest() && !this.on && this.next(m, this.round()) && (this.haru === p || p.stood)) l.unshift({s: 'Tell me a story.', do: () => { Folk.words(['Me', 'Tell me a story.']); Folk.say(() => { Folk.close(); this.near = 9; this.gap = 0; }); }});
    if ((p === Mess.cooks[0] || p === Mess.cooks[1]) && p.doing === 'counter') l.unshift({s: 'One plate, please.', do: () => { const f = this.PLATE[this.plate_ = ((this.plate_ ?? -1) + 1) % this.PLATE.length]; Folk.words(['Me', 'One plate, please.'], .25, ...f.map(t => typeof t === 'string' ? [p.name, t] : t)); }});
  },
  PLATE: [['You’re from which room?', ['Me', 'No room. I’m from the office.'], 'Then no plate. The food is counted.'], ['Yesterday I said no.', .5, 'Today it’s still no.'], ['If I give you one, one boy sleeps hungry.', ['Me', 'There’s one plate on the last table.'], .8, 'That one is not extra.']],
  // ---- What stands on the last table ----
  /** 'full': covered, from ten; 'empty': after midnight, with the chair pulled out. It never changes before one's eyes. */
  plates(w, m) {
    const want = Mess.guest() || !Mess.last ? 'none' : m >= 1320 ? 'full' : m >= 8 && m < 340 ? 'empty' : m < 8 ? 'full' : 'none'; if (want === this.plate) return; const s = Mess.last; if (s) { const x = s.x - w.x, v = s.v - w.v, d = hypot(x, v); if (d < 14 && (x * sin(w.h) + v * cos(w.h)) / (d || 1) > .2 && !Folk.blocked(w, s.x, s.v, w.y) && !Mess.due) return; }
    this.plate = want; if (!s) return; const o = s.o; this.was ??= {o, x: o.x, v: o.v, r: o.r}; if (this.was.o !== o) this.was = {o, x: o.x, v: o.v, r: o.r}; const out = want === 'empty', h = s.h; o.x = this.was.x - (out ? .42 * sin(h) : 0); o.v = this.was.v - (out ? .42 * cos(h) : 0); o.r = this.was.r + (out ? 24 : 0); Own.scene?.touch(o);
  },
  spot() { const s = Mess.last; return s ? [s.x + .47 * sin(s.h), Own.place.ground(s.x, s.v, .6) + .745, s.v + .47 * cos(s.h)] : null; },
  offers(w, try_) {
    if (!Mess.here || w.f || Mess.guest()) return; const p = this.plate !== 'none' && this.spot();
    if (p) try_(p[0], p[2], w.y, 1.7, {p: [p[0], p[1] + .08, p[2]], text: this.plate === 'full' ? 'Lift the cover' : 'Look', do: () => { const full = this.plate === 'full', l = full ? [['Me', 'Rice, dal, half an egg. Still hot.'], .5, ['Me', 'Everybody has already eaten.']] : this.felt ? [['Me', 'Clean. Like nobody ever ate from it.']] : [['Me', 'Empty.'], .7, ['Me', 'The chair is still warm.']]; if (!full) this.felt = true; else this.lift = 3.2; Folk.say(...l); }});
    if (this.brought) { const [x, v] = this.at(...this.TRAY); try_(x, v, w.y, 1.5, {p: [x, w.y + .5, v], text: 'Count the glasses', do: () => { const n = this.GLASSES; Folk.say(...(this.night ? [['Me', 'All dirty. One is washed and kept upside down.']] : [['Me', `${n === 7 ? 'Seven' : n} glasses.`], .7, ['Me', 'Five boys and Haru da. Six.']])); }}); }
  },
  GLASSES: 7,
  // ---- The window over the fire ----
  /** Lit when there is no power. Looked at, it goes dark after a while; the second time somebody stands in it, and then it stays dark. */
  window(dt, w) {
    const on = this.night && Sky.shown() > 1 && !Mess.guest() && !Haunt.on; if (!on) { this.glow = 0; if (!this.night) this.looks = 0; return; }
    const [x, v] = this.at(...this.PANE), d = hypot(x - w.x, v - w.v), far = !this.inside(w) && d < 45 && abs(ang(atan2(x - w.x, v - w.v) - w.h)) < .42, seen = far && (d > 16 || (w.p ?? w.pitch ?? 0) > .05 || d > 9);
    if (seen && this.glow > .3) { this.look += dt; this.away = 0; if (this.look > (this.looks ? 2.6 : 4.5)) { this.looks++; this.look = 0; this.off_ = true; } } else if (!far) { this.away += dt; if (this.away > 5) this.off_ = this.looks > 1; }
    const to = this.off_ ? 0 : 1; this.glow = Haunt.calm ? cl(this.glow + sign(to - this.glow) * dt * .5) : to ? min(1, this.glow + dt * .6) : 0;
  },
  PANE: [17.28, 8.66], inside(w) { const [a, b] = Mess.h.back(w.x, w.v); return abs(a) < 29 && b < 8.6 && b > -22; },
  // ---- What one sees ----
  state(m) { if (this.wet) return ['off', 0]; if (m >= this.LIT && m < this.DIM) return ['lit', 1]; if (m >= this.DIM) return ['ember', 1 - .55 * cl((m - this.DIM) / 48)]; return m < 165 ? ['ember', .4 - .2 * m / 165] : ['off', 0]; },
  light(w) {
    if (!Mess.here || !w) return null; const m = Sky.shown(), [s, k] = this.state(m); if (s === 'off' || this.inside(w)) return null; const [x, v] = this.at(...this.FIRE); if (hypot(x - w.x, v - w.v) > 60) return null; const t = Folk.t, y = Own.place.ground(x, v, .4), calm = Haunt.calm;
    if (s === 'ember') { const g = mix(.28, 1.65, k); return [x, y + .55, -v, calm ? g : g * (.92 + .08 * sin(t * 3.1))]; } const up = cl((m - this.LIT) / 1.4); return [x, y + .9, -v, up * (calm ? 4.6 : 4.6 + .6 * sin(t * 8.3) + .4 * sin(t * 21))];
  },
  draw(r, w) {
    if (!Mess.here) return; const [x, v] = this.at(...this.FIRE), d = hypot(x - w.x, v - w.v), m = Sky.shown(), T = Mess.h.T, t = Folk.t; r.rise = 0; if (d < 70) {
      const y = Own.place.ground(x, v, .4), [s, k] = this.state(m), shown = m >= 1080 || m < 420; if (shown) Folk.burn(r, w, t, s === 'lit' && m < this.LIT + 1.4 ? 'ember' : s, s === 'lit' ? 1 : k, [x, v]);
      const [hx, hv] = this.at(...this.TELLER), wood = [.30, .20, .13]; r.cube(hx, y, hv, .52, .43, .36, T, wood); r.cube(hx, y + .43, hv, .54, .02, .38, T, wood.map(q => q * 1.25)); // his box
      const [tx, tv] = this.at(...this.TRAY); r.cube(tx, y, tv, .42, .30, .34, T + .2, wood.map(q => q * .9)); if (this.brought && d < 22) this.tray(r, tx, y + .30, tv, T + .2, this.night);
    }
    const c = Mess.cooks?.[1]; if (c && c.doing === 'fire' && c.steps.length && !this.brought && hypot(c.x - w.x, c.v - w.v) < 20) this.tray(r, ...Mess.on(c, c.h, 0, .99, .38), c.h, false);
    if (this.plate !== 'none') { const p = this.spot(); if (p && hypot(p[0] - w.x, p[2] - w.v) < 16) { this.lift = max(0, (this.lift || 0) - 1 / 60); const full = this.plate === 'full'; Mess.plate(r, ...p, full ? 1 : 0); if (full) { const S = [.74, .76, .78], up = this.lift ? .16 * sm(cl(this.lift / .5)) : 0; r.orb(p[0] + up * .9, p[1] + .045 + up, p[2], .138, .046, S); r.orb(p[0] + up * .9, p[1] + .092 + up, p[2], .02, .012, S.map(q => q * .8)); } } }
    if (this.glow > .02) this.pane(r, w);
    r.rise = 0;
  },
  /** Small glasses of tea on a steel tray; after midnight they're empty and one of them stands upside down. */
  tray(r, x, y, v, h, late) {
    r.cube(x, y + .004, v, .40, .012, .30, h, [.70, .72, .74]); const c = cos(h), s = sin(h); for (let i = 0; i < this.GLASSES; i++) { const a = (i % 4 - 1.5) * .092 + (i > 3 ? .046 : 0), b = i > 3 ? .065 : -.06, X = x + a * c + b * s, V = v - a * s + b * c, turned = late && i === 5; r.bar([X, y + .016, V], [X, y + .092, V], turned ? .031 : .025, turned ? [.80, .84, .84] : [.62, .68, .68], turned ? .025 : .031); if (!turned) r.bar([X, y + .020, V], [X, y + (late ? .030 : .078), V], .0262, [.46, .25, .10], late ? .0262 : .0305); }
  },
  pane(r, w) {
    const [a, b] = this.PANE, k = this.glow, wax = Offering.glow(r.gl, 'wax'), y = .33 + 4.51; for (let i = 0; i < 8; i++) { const [x, v] = this.at(a - .63 + i * .18, b), q = k * (.82 + .18 * sin(i * 2.3)); r.bar([x, y + .04, v], [x, y + 1.14, v], .092, [1.05 * q, .66 * q, .27 * q], .092, wax); }
    if (this.looks !== 1) return; const [x, v] = this.at(a + .16, b + .14), D = [.012, .010, .012]; r.bar([x, y - .1, v], [x, y + .66, v], .19, D, .15); r.orb(x, y + .86, v, .105, .135, D); // somebody, and nothing of them but the shape
  },
};
{
  Answers['If somebody calls your name from downstairs at night, don’t look out.'] = [['What if it’s really my mother?', ['', 'Then she’ll call your phone.']], ['Somebody called me yesterday.', ['', '…'], .8, ['', 'From downstairs? Or from inside?'], {r: [['From inside.', ['', 'Then don’t tell us. Please.']], ['I’m joking.', ['', 'Don’t joke about it here.']]]}], ['Your senior made it up.', ['', 'Maybe. But he never came back to the library.'], {x: 0}]];
  Answers['When the power goes tonight, look up. But only once.'] = [['Why only once?', ['', 'The first time you see the light.'], .7, ['', 'The second time it sees you.']], ['When does the power go?', ['', 'At twelve. Every night.'], .4, ['', 'It comes back at five. Nobody knows who switches it on.']], ['Did you open the door?', ['', 'We slept in one room that night, all four of us.'], .4, ['Biki', 'Nobody slept.']]];
  Answers['Now I keep it every night. It’s on the last table. Go and see.'] = [['Where did he go that night?', ['', 'They called him to the main building. Only for a photo, he said.'], 1, ['', 'He put on a new blazer for it.'], {k: 'chair'}], ['What was his name?', ['', 'They cut it with a blade. Not with a pen.'], .7, ['', 'I remember it. I don’t say it at night.']], ['Did you ever stay and look?', ['', 'Once. I sat in the dark till three.'], .8, ['', 'He said thank you.']]];
  Answers['There’s one extra tonight too. I didn’t pour it for you.'] = [['Then who is it for?', ['', 'He comes when the lamps are gone.'], .6, ['', 'After twelve I don’t sit here.']], ['Can I drink it?', ['', 'No.'], 1, ['', 'The last one asked me that too.']], ['It’s only tea.', ['', 'Yes. Only tea.'], .6, ['', 'So leave it.']]];
  Answers['After twelve I don’t tell them. After twelve they’re not stories.'] = [['Then what are they?', ['', 'Go home before twelve. Then you don’t have to know.']], ['I’ll stay.', ['', 'He said the same.'], .8, ['', 'At twelve the lamps go. Keep your phone in your hand.'], {k: 'phone'}], ['Good night, Haru da.', ['', 'Don’t take the road between the trees.'], {end: 1}]];
  Answers['Everybody went in. I want to see if it comes on.'] = [['What?', ['', 'That window over us. There’s no power now, right?'], .8, ['', 'Look up.']], ['You should sleep.', ['', 'My bed is under that room. Here it’s better.']], ['Is it true, what they say about three?', ['', 'From here you can see the main building. Before three somebody goes in with a torch.'], .7, ['', 'I never saw anybody come out.'], {k: 'walk'}]];
  const L = a => a.map(q => ({l: Array.isArray(q) ? q.map(t => typeof t === 'string' ? ['', t] : t) : [['', q]]})), boys = L([['Stand here, sir. The smoke goes to the other side.', .4, 'And don’t stand with your back to the trees.'], ['At the other fire they tell it to make you jump.', .5, 'Haru da tells it like he’s reading the shopping list. That’s worse.'], ['After twelve only Manik stays here. He says somebody has to look at the window.', .5, 'I told him, that’s exactly who shouldn’t.'], ['Our guard sleeps from quarter to eleven. He says he doesn’t.', .4, 'Whoever wants to go in or out, that’s the time.'], ['The main building looks empty from here, right?', .6, 'Count the windows. Then count them again at twelve.']]);
  const last = L([['The tray was full when they went in. I didn’t touch it.', .7, 'Look at it now.'], ['If you’re going to the main building, keep your phone in your hand.', .6, 'Everybody who came back had the light on.'], ['I heard a chair in the mess. Just now, before you came.', .6, 'I’m not going to look.']]);
  Talk.fireboy = {hi: [[['', 'Come, sir. It’s warm here.']], [['', 'Hi. Speak slowly, Haru da doesn’t like noise.']], [['', 'You came to listen?']]], ask: [[['', 'We burn the old chairs. The warden doesn’t know.']], [['', 'In our room it’s colder than outside. So we stand outside.']], [['', 'Biki brought potatoes. He forgot them in the fire.']], [['', 'Tomorrow I have a test. So I’m here.']]], dark: boys, taunt: [[['', 'Then stand alone in the dark, sir.']], [['', 'Say that again after twelve.']]], me: [[['', 'We don’t say it at the fire.'], .8, ['', 'Come closer. You’re standing in the dark.']]], get late() { return Mess.guest() ? null : Tales.night ? last : boys; }};
  Talk.haru = {hi: [[['', 'Hm. Sit where I can see you.']], [['', 'You’re the one from the Startup Centre.']]], ask: [[['', 'Thirty years I’m cooking here. The dal is the same, the boys change.']], [['', 'In the day I have no time. I tell stories at night, at the fire.']], [['', 'Who cuts the onions, that one is allowed to cry. Nobody asks.']]], dark: L([['Every night I keep one plate more. Don’t ask me here.', .5, 'Come to the fire after ten.'], ['One boy left without taking his shoes. They’re still in the store.', .6, 'Every year I clean them.']]), taunt: [[['', 'You’re young. It’s okay.']]], me: [[['', 'You eat here, you sleep here, you work here till late.'], .8, ['', 'He also did.']]],
    get late() { return Mess.guest() ? null : L([['One boy left without taking his shoes. They’re still in the store.', .6, 'Every year I clean them.'], ['You sit very still when I talk. He also listened like that.', .7, 'Drink your water. Go home.'], ['I don’t believe in ghosts. A ghost is somebody who died.', .8, 'Nobody died here. They only stopped coming for dinner.'], ['In the morning come and ask me what I said at night. I’ll say, I was asleep.']]); }};
}
