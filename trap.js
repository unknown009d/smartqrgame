'use strict';
// One night on the campus. Whoever walks in through its gate in the haunted hours only wants the charger they left behind.
// As soon as they're inside a building somebody shuts the gate and puts a chain on it, and nobody hears it: they find out when
// they want to go home. Without the charger the phone has just enough left to get to the gate. The charger lies where they left it. The spare key lies anywhere:
// in either building or out in the open, small, golden, and somewhere else again after every catch (den.js). They can put the
// torch out, hide in a cupboard or under a table, and shut a door behind them and hold it. The night keeps its own clock.
// A campus without such a gate and such a building has nothing of this.
/** What they think on the way home, and what stands there when it goes black. */
const LEAVE = ['I think I should go home. It’s very late.', 'Go to sleep! It’s too late'];
const Trap = {
  on: false, over: false, t: 0, clock: 170, has: false, key: null, hide: null, up: 0, down: 0, lamp: true, dark: 0, used: [], house: null, spots: null, hides: null, lines: [], line: 0, search: 0, seeks: 0, rows: [], prints: [], guide: null, book: false, held: [], heard: null, quiet: 0, ran: 0, flips: [], grip: null, lean: null, pant: 0, plug: null, lastPlug: null, gate: null,
  el: id => document.getElementById(id),

  // ---- The building ----
  within(a, x, v) { let on = false; for (let i = 0, j = a.length - 1; i < a.length; j = i++) if (a[i][1] > v !== a[j][1] > v && x < (a[j][0] - a[i][0]) * (v - a[i][1]) / (a[j][1] - a[i][1]) + a[i][0]) on = !on; return on; },
  /** The glass front door, the outline of the storeys, and every other way out. Null where there is no such house. */
  find() {
    if (this.house !== null || !Own.on || !Own.place) return this.house; this.house = false; const L = Own.L, P = Own.place, main = P.doors.find(d => d.f === 0 && d.o.m === 'doorfree' && L.floors.length > 2), gate = P.gates[0]; if (!main || !gate) return false;
    const n = d => [sin(d.o.r * RAD), cos(d.o.r * RAD)], flat = L.areas.filter(a => a.f === 1 && !a.sky && sizeOf(a.pts) > 200), house = (d, p) => { // the way in: as far as [p] from the door, on the side where the storeys are
      const plan = flat.map(a => a.pts).filter(q => [-1, 1].some(s => this.within(q, d.o.x + n(d)[0] * s * 4, d.o.v + n(d)[1] * s * 4))).sort((a, b) => sizeOf(b) - sizeOf(a))[0]; if (!plan) return null; const s = this.within(plan, d.o.x + n(d)[0] * 4, d.o.v + n(d)[1] * 4) ? 1 : -1, q = n(d).map(z => z * s); return {main: d, in: q, plan, lobby: [d.o.x + q[0] * p, d.o.v + q[1] * p]}; };
    const a = house(main, 2.6); if (!a) return false; a.top = min(3, L.floors.length - 1); this.houses = [a]; const c = gate.o.r * RAD, e = local(gate.o, 4.35, 0); this.gate = Object.assign(gate, {x: e[0], v: e[1], in: [-sin(c), -cos(c)], c, along: local(gate.o, 3.42, -.09)});
    for (const d of [...P.doors].sort((p, q) => (q.o.m === 'doorglass') - (p.o.m === 'doorglass'))) if (!d.f && !d.shut && /^door(glass|free|2)$/.test(d.o.m) && !this.houses.some(h => this.within(h.plan, d.o.x, d.o.v) || hypot(h.main.o.x - d.o.x, h.main.o.v - d.o.v) < 26)) { const h = house(d, 3); if (h && !this.houses.some(z => z.plan === h.plan)) { h.top = min(4, L.floors.length - 1); this.houses.push(h); } }
    return this.house = a;
  },
  /** The building somebody is in. */
  of(x, v) { return this.houses.find(h => this.within(h.plan, x, v)) || null; },
  /** How far behind the campus gate. */
  past(w) { const g = this.gate; return (w.x - g.x) * g.in[0] + (w.v - g.v) * g.in[1]; },
  /** On the campus: behind its gate, wherever. */
  inside(w) { return !!this.house && (w.f > 0 || this.past(w) > 2.2); },
  /** Where one can walk to on each storey of a building, in squares of 40 cm. */
  reach(f, h = this.house) {
    const P = Own.place, y = P.ys[f] + upAt(Own.L, f, ...h.lobby), G = .4, ok = new Set(), k = (i, j) => i * 8192 + j + 4096, can = (i, j) => this.within(h.plan, i * G, j * G) && !P.hit(i * G, j * G, .26, y) && abs(P.ground(i * G, j * G, y + .1) - y) < .25, mine = Own.L.points.filter(p => this.within(h.plan, p.x, p.v)), here = mine.some(p => p.f === f) ? f : f - 1, seeds = [...(f ? [] : [h.lobby]), ...mine.filter(p => p.f === here && /LIFT|STAIR|CORRIDOR|JUNCTION|FLOOR/.test(p.type || '')).map(p => [p.x, p.v]), ...(h === this.house ? [] : Own.L.objects.filter(o => o.f === f && o.m === 'hangsign' && this.within(h.plan, o.x, o.v)).map(o => [o.x, o.v]))], todo = [];
    for (const [x, v] of seeds) for (const a of [0, -1, 1]) for (const b of [0, -1, 1]) { const i = round(x / G) + a, j = round(v / G) + b; if (can(i, j) && !ok.has(k(i, j))) { ok.add(k(i, j)); todo.push([i, j]); } }
    while (todo.length) { const [i, j] = todo.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const p = i + a, q = j + b; if (!ok.has(k(p, q)) && can(p, q)) { ok.add(k(p, q)); todo.push([p, q]); } } }
    return {y, way(p, q) { const [a, b, c, d] = [...p, ...q].map(z => round(z / G)), from = new Map([[k(a, b), null]]), next = [[a, b]]; for (let n = 0; n < next.length; n++) { const [i, j] = next[n]; if (i === c && j === d) { const out = []; let z = [i, j]; while (z) { out.unshift([z[0] * G, z[1] * G]); z = from.get(k(...z)); } return out; } for (const [x, y_] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const s = i + x, t = j + y_, m = k(s, t); if (ok.has(m) && !from.has(m)) { from.set(m, [i, j]); next.push([s, t]); } } } return null; }, near(x, v, r) { let best = null, d = r; const n = Math.ceil(r / G); for (let i = round(x / G) - n; i <= round(x / G) + n; i++) for (let j = round(v / G) - n; j <= round(v / G) + n; j++) { const q = hypot(i * G - x, j * G - v); if (q < d && ok.has(k(i, j))) { d = q; best = [i * G, j * G]; } } return best; }};
  },
  /** Every place the key can lie or hang, and every place somebody fits into. */
  look() { if (this.spots) return; this.job ??= this.search_(); while (!this.job.next().done); },
  /** The same, a little in every frame. True once it's done. */
  ready() { if (this.spots) return true; this.job ??= this.search_(); const t = performance.now(); do if (this.job.next().done) return true; while (performance.now() - t < 4); return false; },
  *search_() {
    const L = Own.L, ys = Own.place.ys, spots = [], hides = []; const signs = L.objects.filter(o => o.t && /plate|wallsign|door/.test(o.m) && !/Agartala$/.test(o.t) && !/^(lift|exit|toilet, stairs)$/i.test(o.t));
    for (const h of this.houses) for (let f = 0; f < h.top; f++) {
      const R = this.map(f, h); yield; const here = L.objects.filter(o => o.f === f && this.within(h.plan, ...(o.m === 'stall' ? local(o, 0, 1.1 * scaleOf(o)[2]) /* cubicles may be built out at the back: the side of their door counts */ : [o.x, o.v]))), boxes_ = here.map(o => { const d = recipe(L, o.m), e = d && d.on !== 'ceiling' && !d.walks && made(L, o); return e && {o, d, e, s: scaleOf(o), y: footOf(L, o, ys)}; }).filter(Boolean), boxes = boxes_;
      const place = (x, v) => { const s = signs.filter(q => q.f === f && this.within(h.plan, q.x, q.v)).sort((a, b) => hypot(a.x - x, a.v - v) - hypot(b.x - x, b.v - v))[0]; return s ? s.t.split('\n').at(-1) : ''; };
      let n_ = 0; for (const {o, d, e, s, y} of boxes) { if (!(++n_ % 6)) yield;
        const top = y + e.box[4] * s[1], flat = d.seen === 'Table' && e.box[4] * s[1] < 1 && !/boarddesk|schooldesk/.test(o.m) || /^(lowcupboard|coffeetable|drawers|station|counter)$/.test(o.m);
        if (flat) for (let i = 0; i < 14; i++) { // on top, near an edge one can get to, and not under anything
          const p = o.m === 'utable' ? local(o, (i % 2 ? 1 : -1) * rnd(.82, 1.18), rnd(.8, 1.6)) /* it's hollow in the middle */ : local(o, mix(e.box[0], e.box[3], rnd(.1, .9)) * s[0], mix(e.box[2], e.box[5], rnd(.12, .88)) * s[2]), at = R.near(...p, .85); if (!at || boxes.some(q => q.o !== o && q.y > top - .12 && q.y < top + .5 && (([a, b]) => a > q.e.box[0] * q.s[0] - .07 && a < q.e.box[3] * q.s[0] + .07 && b > q.e.box[2] * q.s[2] - .07 && b < q.e.box[5] * q.s[2] + .07)(this.own(q.o, ...p)))) continue;
          spots.push({h_: h, id: o.id, x: p[0], v: p[1], y: top + .004, f, h: random() * 6.28, room: place(o.x, o.v), what: o.m}); break;
        }
        if (/^(noticeboard|noticecase|extinguisher|goldframe|plaque|certificates|whiteboard)$/.test(o.m) && d.on === 'wall') { const yy = min(1.5, max(1.15, y - R.y + e.box[1])); for (const lx of [e.box[3] * s[0] + .13, e.box[0] * s[0] - .13]) { const p = local(o, lx, .035), at = R.near(...p, .8); if (at && [-.09, 0, .09].every(dx => !Own.place.hit(...local(o, lx + dx, .035), .01, R.y + yy, .1))) { spots.push({h_: h, id: o.id, x: p[0], v: p[1], y: R.y + yy, f, h: o.r * RAD, hang: true, room: place(o.x, o.v), what: o.m}); break; } } }
        if (/^(cupboard|steelcupboard|lockers)$/.test(o.m) && s[1] > .85 && s[0] > .7) { const z = e.box[5] * s[2], at = local(o, 0, z + .62), p = local(o, 0, z + .03), g = R.near(...at, .55) || R.near(...local(o, 0, z + .45), .45), clear = [.5, .7, .88].every(m => !Own.place.hit(...local(o, 0, z + m), .16, R.y)); if (g && clear) hides.push({kind: 'in', o, f, x: p[0], v: p[1], y: /steel|lock/.test(o.m) ? 1.61 : 1.52, h: o.r * RAD, turn: .95, out: g, c: local(o, 0, z)}); }
        else if (o.m === 'stall') { const at = local(o, 0, 1.25 * s[2]), p = local(o, 0, .34 * s[2]), g = R.near(...at, .65), dx = [0, .22, -.22, .34, -.34].find(m => !Own.place.hit(...local(o, m, 1.05 * s[2]), .16, R.y)); if (g && dx !== undefined) hides.push({kind: 'stall', o, f, x: p[0], v: p[1], y: 1.46, h: o.r * RAD, turn: .85, out: g, c: local(o, 0, .73 * s[2]), at: local(o, dx, 1.22 * s[2])}); /* at: where she stops */ }
        else if (/^(table3|readingdesk|table|desk|frontdesk|execdesk)$/.test(o.m) && e.box[4] * s[1] > .68 && s[0] > .8) { const g = R.near(o.x, o.v, 1.35); if (!g) continue; const back = this.own(o, ...g)[1] > 0 ? 1 : -1; if (/desk/.test(o.m) && !/reading/.test(o.m) && (back > 0) === (o.m === 'frontdesk')) continue; const p = local(o, o.m === 'desk' ? -.18 : 0, back * .16 * s[2]); hides.push({kind: 'under', o, f, x: p[0], v: p[1], y: .50, h: atan2(g[0] - p[0], g[1] - p[1]), turn: 1.25, out: g, c: [o.x, o.v]}); }
      }
    }
    // And out in the open: on what there is only one of
    for (const o of L.objects) { if (o.f || !this.OUT[o.m] || this.past({x: o.x, v: o.v}) < 1 || this.of(o.x, o.v) || L.objects.filter(q => q.m === o.m && !q.f).length > 2) continue; yield; const P = Own.place, all = []; for (let i = 0; i < 12; i++) { const a = i * PI / 6, s_ = sin(a), c_ = cos(a), y = P.ground(o.x + s_ * 1.6, o.v + c_ * 1.6, .4); if (P.hit(o.x + s_ * 1.6, o.v + c_ * 1.6, .3, y)) continue; for (let l = 1.5; l > .02; l -= .01) if (P.hit(o.x + s_ * l, o.v + c_ * l, .002, y + 1.2, .05)) { if ([-.05, .05].every(z => P.hit(o.x + s_ * (l - .03) + c_ * z, o.v + c_ * (l - .03) - s_ * z, .002, y + 1.2, .05)) || l < .2) all.push([o.x + s_ * (l + .02), o.v + c_ * (l + .02), y + 1.25, a]); break; } } const q = all[floor(random() * all.length)]; if (q) spots.push({id: o.id, x: q[0], v: q[1], y: q[2], f: 0, h: q[3], hang: true, room: 'out:' + o.m, what: o.m}); }
    this.hides = hides; this.spots = spots;
  },
  OUT: {arrowpost: 'On the board with the arrows.', standboard: 'Behind the board. Admission is open, it says.', bust: 'Near a man who stands there in sun and rain. He is made of stone.', hoarding: 'On the big poster near the road.', armpost: 'Where the cars have to stop.', roundlamp: 'Near the round lamp. Only one is there.'},
  own(o, x, v) { const r = o.r * RAD, a = x - o.x, b = v - o.v; return [a * cos(r) - b * sin(r), a * sin(r) + b * cos(r)]; },
  /** Somewhere else: never on the storey [not], nor where it was lately. */
  drop(not) { this.look(); if (Wash.owed) { const k = Wash.below(); if (k) { this.key = k; this.has = false; this.strew(); this.hint(not); Object.assign(this.clue, {read: true, n: 3, t: 60}); return; } } const all = this.spots.filter(s => (s.f !== not || s.h_ !== this.house) && !this.used.includes(s.id) && s.id !== this.plug?.id), luck = random(), part = all.filter(s => luck < .86 ? s.h_ === this.house : luck < .91 ? s.h_ && s.h_ !== this.house : !s.h_ /* nearly always in the Admin Block: the other building isn't right inside yet */), from = part.length ? part : all, rooms = [...new Set(from.map(s => s.room + s.f))], r = rooms[floor(random() * rooms.length)], some = from.filter(s => s.room + s.f === r); this.key = some[floor(random() * some.length)] || this.spots[0] || null; if (this.key) { this.used.push(this.key.id); if (this.used.length > 6) this.used.shift(); } this.has = false; this.strew(); this.hint(not); },
  /** Other keys lie about the house, and all of them look like it. What's written on one says only too late that it's wrong, and whoever picks it up is heard. */
  FAKES: 6, TAGS: ['Store', 'Pantry', 'Terrace', 'Generator', 'Locker 14', 'Parking', 'Old Library', 'Tool Room', 'Letterbox', 'Water Tank'],
  strew() { const k = this.key, near = (a, b) => a.f === b.f && hypot(a.x - b.x, a.v - b.v) < 4, bad = s => [k, this.plug].some(q => q && (q.id === s.id || near(q, s))); this.fakes = (this.fakes || []).filter(s => !bad(s)); const all = this.spots.filter(s => s.h_ === this.house && !s.hang && !bad(s)); for (let i = 0; i < 60 && this.fakes.length < this.FAKES && all.length; i++) { const s = all[floor(random() * all.length)]; if (!this.fakes.some(q => q.id === s.id || near(q, s))) this.fakes.push({...s, tag: this.TAGS[this.tags_++ % this.TAGS.length]}); } },
  wrong(q) { this.fakes = this.fakes.filter(s => s !== q); this.jingle(); this.lines = []; this.line = 0; const n = this.wrongs_++; this.say(`“${q.tag}” is written on it.`, .3, ['Not the gate. How many keys do they have?', 'No. This also is not it.', 'Again wrong one.', 'One more wrong one.'][min(3, n)]); this.hear(q.x, q.v, q.f); Haunt.next = min(Haunt.next, 14); },

  // ---- What leads to it. Nobody ever says that it does ----
  /** Which room that is: as the signs in this house have it. */
  roomOf(k) {
    const old = this.known ??= Own.L.objects.some(o => o.f === 2 && /(Director|Boss)$/.test(o.t || '') && hypot(o.x - 9.12, o.v - 5.4) < 1); if (!old) return ''; const {x, v, f} = k; if (this.of(x, v) !== this.house) return '';
    if (!f) return v > 15 && x > -12 || x > 7.05 ? 'library' : x > -12 && x < -4.6 && v > 11 ? 'reception' : x < -7.2 && v < 2.05 ? 'technical' : x < -7.2 && v < 7.05 ? 'startup' : 'hall';
    if (f === 1) { // the first floor, room by room
      if (x > 11.4 && v > 10.6) return v < 13 ? 'hindi' : v < 16 ? 'senior' : 'corner'; if (v < 3.2 && x > 7.05) return x < 11.7 ? 'kokborok' : 'papers'; if (v > 10.6 && x > 6) return 'behind'; if (x > 7.05) return 'academic'; if (v > 11.05 && x > -12) return x < -6 ? 'faculty1' : x < 0 ? 'faculty2' : 'faculty3'; if (v < 2.05 && x < -7.05) return x < -12.2 ? 'admin' : 'shelves'; if (v > 10 && x < -17) return 'tea';
    }
    if (f === 2) { if (v > 11.05 && x > -12) return x > 9.6 ? 'terrace' : 'seminar'; if (x > 7.05 && v < 5.3) return x > 13.2 && v < 3.05 ? 'private' : 'boss'; if (x > 9.6) return 'conference'; if (v < 7.05 && x < -7.05) return v < 2.85 ? 'officers' : x < -12.2 ? 'assistant' : 'lumber'; if (v > 10 && x < -17) return 'tea2'; }
    return f === 1 && v < 7.05 && x < -7.05 ? 'finance' : `corridor${f}`;
  },
  WHERE: {library: 'Where everybody tells you to keep quiet.', reception: 'Where visitors sit and wait.', technical: 'Where all the broken computers go.', startup: 'You sit there every day.', hall: 'You passed it when you came in.', academic: 'Where they keep every student’s marks. Many desks.', faculty1: 'Where the teachers sit. The room with the 3D printer.', faculty2: 'Where the teachers sit. The room with three plants.', faculty3: 'Where two officers sit face to face.', behind: 'Last door of the corridor, then go right.', hindi: 'Where every letter has to be in Hindi.', senior: 'The officer’s room with a bench. Nobody sits on it.', corner: 'First floor. Last door, in the corner.', kokborok: 'Where they work on the language of this place.', papers: 'The room with papers everywhere.', admin: 'Where every file waits for one signature.', shelves: 'Where the old files are kept. Nobody opens them.', tea: 'Where the tea is made. Behind the stairs, first floor.', finance: 'Where they count the money twice.', corridor1: 'First floor. Don’t go inside any room.', boss: 'Where the biggest chair is.', private: 'The washroom only one man can use.', officers: 'Where two officers share one room.', assistant: 'Where they ask you, “Do you have an appointment?”', lumber: 'Where they keep the broken chairs.', tea2: 'Where the tea is made. Behind the stairs, top floor.', terrace: 'Outside, but the roof is there. In rain it is very loud.', conference: 'Where everybody sits around one big table.', seminar: 'Where one person talks and two hundred people sleep.', corridor2: 'Second floor. Don’t go inside any room.'},
  WHAT: {desk: 'On a desk.', frontdesk: 'Near the visitors’ register.', blackdesk: 'On the black desk.', execdesk: 'On his big desk.', sidetop: 'On the white counter, below the window.', utable: 'On the big table.', clothtable: 'On the table with the white cloth.', pcdesk: 'Beside a computer. It is off.', computertable: 'Beside a computer. It is off.', table: 'On the table. Anybody can see it.', readingdesk: 'On a desk where people read.', station: 'On one of the desks. All look the same.', coffeetable: 'On the low table. You have to bend.', lowcupboard: 'On top of the cupboard.', drawers: 'On top of the cupboard.', counter: 'Near the cups.', slab: 'Beside the gas stove.', table3: 'On a table with one empty chair.', extinguisher: 'Near the red cylinder on the wall.', noticeboard: 'Near the notices. Nobody reads them.', noticecase: 'Near the notices. Nobody reads them.', plaque: 'Near the stone with a name on it.', certificates: 'Near the certificates.', goldframe: 'Near the photo in the golden frame.', whiteboard: 'Near the whiteboard. Somebody wiped it.'},
  /** The other building has signs at its doors, and what goes on behind them. */
  DOES: [[/building/i, 'Just behind the main door.'], [/server/i, 'Where the AC is on day and night. For the machines, not for you.'], [/faculty/i, 'Where the teachers make the question papers.'], [/pcb|electronics/i, 'Where they solder. You can smell it.'], [/centre|computer/i, 'Where all the computers are.'], [/data/i, 'Where all the data is kept. Yours too.'], [/drawing/i, 'Where they draw lines with a scale.'], [/language/i, 'Where you listen and say it again. Headphones are there.'], [/chem/i, 'Where you should not taste anything.'], [/physics/i, 'Where they drop things and note the time.'], [/communication/i, 'Where they send signals. Nobody answers.'], [/research/i, 'Where the PhD is still going on.'], [/tutorial/i, 'Extra class. After everybody went home.'], [/multimedia/i, 'Where they edit photos and videos.'], [/class/i, 'Where everybody looks at one board.']],
  /** What the register says about where it is. */
  riddle(k) {
    if (this.OUT[k.what] && k.room.startsWith('out:')) return `Outside, not in any building. ${this.OUT[k.what]}`; const what = Gust.level > 1 ? this.WHAT[k.what] || '' : '' /* what it lies on is only said once they've been caught twice */, h = this.of(k.x, k.v), at = this.WHERE[this.roomOf(k)]; if (at) return `${at} ${what}`.trim();
    const does = this.DOES.find(q => q[0].test(k.room))?.[1] || (k.room ? `“${k.room}”, it is written on the door.` : ''), up = ['', 'First floor.', 'Second floor.', 'Third floor.'][k.f]; return [h !== this.house ? 'Not in this building.' : '', up, does, what].filter(Boolean).join(' ') || 'Ground floor. Somewhere.';
  },
  /** After it has been put somewhere: a new line in the register, the lamp that will stay on, and the hands on the walls. [from]: the storey they'll be on. */
  hint(from) {
    const k = this.key, L = Own.L; Gust.clear(); this.guide = null; this.prints = []; this.book = false; this.ring = 6; this.clue = {t: 0, n: 0, read: false, told: 0}; if (!k) return; const t = floor(this.clock); this.rows.push({in: `${String(floor(t / 60) % 24).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`, why: this.riddle(k).trim(), pen: 0}); if (this.rows.length > 5) this.rows.shift();
    const h = this.of(k.x, k.v); if (Gust.level && h !== this.house && from !== undefined) try { this.away_(from); } catch (e) { console.warn(e); } if (!h) { if (Gust.level) this.light_(k); return; } const P = Own.place, y = P.ys[k.f] + upAt(L, k.f, k.x, k.v), clear = (a, b, c, d) => { const n = Math.ceil(hypot(c - a, d - b) / .12); for (let i = 2; i < n - 1; i++) if (P.hit(mix(a, c, i / n), mix(b, d, i / n), .01, y + 1.9, .1)) return false; return true; };
    const all = L.objects.filter(o => o.f === k.f && this.of(o.x, o.v) === h && recipe(L, o.m)?.light && !o.o?.off).map(o => [hypot(o.x - k.x, o.v - k.v), o]).filter(q => q[0] < 9).sort((a, b) => a[0] - b[0]), l = all.find(([d, o]) => d < 5.5 && clear(k.x, k.v, o.x, o.v)) || this.before(k, all.map(q => q[1])); if (l && Gust.level) /* the first time every lamp is out */ this.guide = [l[1].x, y, -l[1].v];
    try { this.hands(k, from); } catch (e) { console.warn(e); }
  },
  /** Out there it's the lamp on the nearest post. */
  light_(k) { const o = Own.L.objects.filter(o => !o.f && /^(solarlamp|roundlamp|mushlamp|islandlamp)$/.test(o.m)).sort((a, b) => hypot(a.x - k.x, a.v - k.v) - hypot(b.x - k.x, b.v - k.v))[0]; if (o && hypot(o.x - k.x, o.v - k.v) < 22) this.guide = [o.x, 0, -o.v]; },
  /** No lamp in that room: the nearest one outside its door, as one walks. */
  before(k, all) { const R = this.map(k.f, this.of(k.x, k.v)), p = R.near(k.x, k.v, 1.6); return p && all.map(o => { const q = R.near(o.x, o.v, 1.2), l = q && R.way(p, q); return l && [l.length, o]; }).filter(Boolean).sort((a, b) => a[0] - b[0])[0]; },
  /** Somebody went there before them, along the walls: the closer, the fresher. */
  hands(k, from) {
    const h = this.of(k.x, k.v) || this.house, stairs = f => Own.L.points.filter(p => (p.f === f || !Own.L.points.some(q => q.f === f && /STAIR/.test(q.type || '')) && p.f === f - 1) && /STAIR/.test(p.type || '') && this.within(h.plan, p.x, p.v)).map(p => [p.x, p.v]).concat(h === this.house ? [] : Own.L.objects.filter(o => o.f === f && o.t === 'Stairs' && this.within(h.plan, o.x, o.v)).map(o => [o.x, o.v])), way = (f, a, b) => { const R = this.map(f, h), p = R.near(...a, 1.6), q = R.near(...b, .9) || R.near(...b, 1.6); return p && q && R.way(p, q); }, long = p => p.reduce((t, z, i) => i ? t + hypot(z[0] - p[i - 1][0], z[1] - p[i - 1][1]) : 0, 0), short = all => all.filter(Boolean).sort((a, b) => long(a) - long(b))[0];
    const a = short((k.f ? stairs(k.f) : [h.lobby]).map(s => way(k.f, s, [k.x, k.v]))); const n = Gust.level, den = n && Den.s?.den?.f === from ? Den.s.den.out : null; if (a) this.along(a, k.f, 2 + 2 * n, .05, .75 - .11 * n); if (n && h === this.house && from !== k.f && from !== undefined) { const b = short(stairs(from).map(s => way(from, den || h.lobby, s))); if (b) this.along(b, from, 2 + 2 * n, .9 - .15 * n, 1 - .12 * n); }
  },
  /** It's not in this building at all: then they lead out of it, from the room they wake in. */
  away_(from) { const h = this.house, n = Gust.level, go = (f, a, b, most) => { const R = this.map(f, h), p = R.near(...a, 1.6), q = R.near(...b, 1.6), z = p && q && R.way(p, q); if (z) this.along(z, f, most, .4, .85); return z?.length || 1e9; }, start = Den.s?.den?.f === from ? Den.s.den.out : h.lobby, near = (f, p) => Gust.stairs(f, h).sort((a, b) => hypot(a[0] - p[0], a[1] - p[1]) - hypot(b[0] - p[0], b[1] - p[1]))[0]; if (from) { const s = near(from, start), g = near(0, h.lobby); if (s) go(from, start, s, 2 + n); if (g) go(0, g, h.lobby, 2 + n); } else go(0, start, h.lobby, 3 + n); },
  /** Up to [most] of them beside that way; [new_]: how old the last one is, [old]: the first, 0 … 1. */
  along(p, f, most, new_, old) {
    const pts = [], y = Own.place.ys[f], mine = []; for (let i = 1; i < p.length; i++) { const [a, b] = p[i - 1], [c, d] = p[i], n = Math.ceil(hypot(c - a, d - b) / .35); for (let j = i > 1 ? 1 : 0; j <= n; j++) pts.push([mix(a, c, j / n), mix(b, d, j / n)]); }
    for (let i = pts.length - 1, last = null; i >= 0 && mine.length < most; i--) { if (last !== null && last - i < 9) continue; const q = this.wall(...pts[i], y + upAt(Own.L, f, ...pts[i]), f); if (q && !this.prints.some(z => z.f === f && hypot(z.x - q.x, z.v - q.v) < 1.6)) { mine.push(q); last = i; } } mine.forEach((q, i) => { q.old = mix(new_, old, i / max(1, most - 1)); this.prints.push(q); });
  },
  /** A bare piece of wall beside somebody who walks there. */
  wall(x, v, y, f) {
    const P = Own.place, away = (a, b, s, c, h) => { for (let d = .1; d < 3.6; d += .05) if (P.hit(a + s * d, b + c * d, .002, y + h, .02)) { let i = d - .05, o = d; for (let n = 0; n < 7; n++) { const m = (i + o) / 2; if (P.hit(a + s * m, b + c * m, .002, y + h, .02)) o = m; else i = m; } return o; } return 9; }; let best = null;
    for (const [s, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const d = away(x, v, s, c, 1.25); if (d > 3.4 || best && d > best.d) continue; if (![-.16, 0, .16].every(o => [.8, 1.25, 1.6].every(h => abs(away(x + c * o, v + s * o, s, c, h) - d) < .02))) continue; const X = x + s * d, V = v + c * d; if (P.doors.some(q => abs(q.y - y) < 1 && hypot(q.o.x - X, q.o.v - V) < .85) || Own.L.objects.some(o => { if (o.f !== f || hypot(o.x - X, o.v - V) > 1.9) return false; const e = made(Own.L, o); if (!e) return false; const s_ = scaleOf(o), z = footOf(Own.L, o, Own.ys) - y; if (z + e.box[1] * s_[1] > 1.7 || z + e.box[4] * s_[1] < .7) return false; const [a, b] = this.own(o, X, V); return a > e.box[0] * s_[0] - .2 && a < e.box[3] * s_[0] + .2 && b > e.box[2] * s_[2] - .2 && b < e.box[5] * s_[2] + .2; })) continue; best = {x: X, v: V, y: y + rnd(1.12, 1.32), r: atan2(-s, -c), d, f, k: rnd(.92, 1.06)}; }
    return best;
  },
  /** How many metres closer to it [q] is than they are: the child knows. */
  lure(q) { const k = this.key, w = Haunt.w; if (!this.on || !k || this.has || !w || this.of(k.x, k.v) !== this.of(w.x, w.v)) return 0; const all = k.f === w.f ? [[k.x, k.v]] : Own.L.points.filter(p => p.f === w.f && /STAIR/.test(p.type || '')).map(p => [p.x, p.v]); let d = 0, n = 1e9; for (const [x, v] of all) { const l = hypot(x - w.x, v - w.v); if (l < n) { n = l; d = l - hypot(x - q.x, v - q.v); } } return cl(d, -6, 6); },
  /** The visitors' register in the lobby: it lies open. */
  desk() { if (this.reg === undefined) { const o = Own.L.objects.find(o => o.m === 'register' && o.f === 0 && o.o?.open && this.within(this.house.plan, o.x, o.v)); this.reg = o ? {x: o.x, v: o.v, y: footOf(Own.L, o, Own.ys)} : null; } return this.reg; },
  DAY: [['10:20', 'Courier', 'Parcel for office.', '10:25'], ['11:40', 'Electrician', 'First floor light. Again.', '12:55'], ['15:05', 'Parents', 'Admission.', '15:50'], ['18:10', 'Night guard', '', '']],
  /** Nobody reads with her coming at them: on this floor, and not only standing there. */
  nears(w) { const g = Haunt.her; return !!g && g.state !== 'watch' && abs((g.y ?? w.y) - w.y) < 1.5 && hypot(g.x - w.x, g.v - w.v) < 6; },
  read() {
    if (this.book) { this.shut(); return; } if (!this.lamp && !Glass.dead) { this.lines = []; this.line = 0; this.say('It’s too dark, I can’t read.'); return; } this.open_ = 0; const e = this.el('book'), t = document.createElement('table'), row = (cells, tag = 'td') => { const r = document.createElement('tr'); for (const c of cells) { const d = document.createElement(tag); d.textContent = c; r.append(d); } t.append(r); return r; }; row(['In', 'Visitor', 'Reason', 'Out'], 'th'); for (const q of this.DAY) row(q.map(h12));
    this.rows.forEach((q, i) => { const last = i === this.rows.length - 1, r = row([h12(q.in), 'You', last && q.pen < q.why.length && !Haunt.calm ? '' : q.why, '']); r.className = last ? 'now' : 'gone'; if (last) this.cell = r.children[2]; }); e.replaceChildren(t); e.hidden = false; document.body.classList.add('reading'); e.scrollTop = 1e6; this.book = true; this.lines = []; this.line = 0; this.el('lines').hidden = true; this.page();
  },
  shut() { if (!this.book) return; this.book = false; { const q = this.rows.at(-1), c = this.clue; if (q && q.pen > q.why.length * .6 && !c.read) { c.read = true; c.t = 0; } } document.body.classList.remove('reading'); this.el('book').hidden = true; this.page(); },
  page() { if (!Night.c) return; const o = Night.from(undefined, undefined, .1); Night.rush(o, 2600, 1100, .22, .16, {q: .7, soft: .05}); },
  /** The last line is only being written while they look at it. */
  write(dt) { const q = this.rows.at(-1), n = q.why.length; if (q.pen >= n || (this.wait_ = (this.wait_ ?? 1) - dt) > 0) return; const was = floor(q.pen); q.pen = min(n, q.pen + dt * (Haunt.calm ? 1e4 : 13)); const now = floor(q.pen); if (now === was) return; this.cell.textContent = q.why.slice(0, now); this.el('book').scrollTop = 1e6; if (/[.,]/.test(q.why[now - 1])) this.wait_ = .55; if (Night.c && now % 2 && q.why[now - 1] !== ' ') Night.rush(Night.from(undefined, undefined, .08), 3800 + 900 * random(), 2500, .07, .07, {q: 2, soft: .012}); if (now >= n) this.wait_ = undefined; },

  // ---- What they make of it: the longer it takes, the plainer ----
  PLAIN: {library: 'the library', reception: 'the reception', technical: 'the Technical Officer’s room', startup: 'the Startup Centre', hall: 'the entrance hall', academic: 'the Academic Section', faculty1: 'Faculty Room 1', faculty2: 'Faculty Room 2', faculty3: 'the Technical Officers’ room', behind: 'the room behind the Academic Section', hindi: 'the Hindi office', senior: 'a Senior Technical Officer’s room', corner: 'the last room in the corner', kokborok: 'the Local Language Officer’s room', papers: 'the room with all the paper', admin: 'Administration', shelves: 'the room with the old files', tea: 'the pantry behind the stairs', finance: 'the Finance Officer’s room', corridor1: 'the corridor itself', boss: 'the Boss’s room', private: 'the Boss’s own washroom', officers: 'the room of the two Senior Technical Officers', assistant: 'the desks where the Boss’s assistant sits', lumber: 'the corner with all the old things', tea2: 'the pantry behind the stairs', terrace: 'the terrace under the red tin', conference: 'the Conference Room', seminar: 'the Seminar Hall', corridor2: 'the corridor itself', arrowpost: 'the signpost', standboard: 'the admissions board', bust: 'the statue', hoarding: 'the big poster by the road', armpost: 'the barrier for the cars', roundlamp: 'the round lamp'},
  THING: {desk: 'on a desk', frontdesk: 'on the reception desk', blackdesk: 'on the black desk', execdesk: 'on the big dark desk', sidetop: 'on the white counter', utable: 'on the big table', clothtable: 'on the small table with the cloth', pcdesk: 'on a computer desk', computertable: 'on a computer desk', table: 'on a table', table3: 'on a table', readingdesk: 'on one of the desks', station: 'on one of the desks', coffeetable: 'on the low table', lowcupboard: 'on the low cupboard', drawers: 'on the drawers', counter: 'on the counter', slab: 'beside the stove', extinguisher: 'by the fire extinguisher', noticeboard: 'by the notice board', noticecase: 'by the notice board', plaque: 'by the stone plaque', certificates: 'by the certificates', goldframe: 'by the golden frame', whiteboard: 'by the whiteboard'},
  /** [n] 0: which building and storey; 1: which room; 2: what it's on. */
  guess(n) {
    const k = this.key, h = this.of(k.x, k.v), out = !h, w = Haunt.w, here = h && h === this.of(w.x, w.v); if (n === 2 && !out) return `Maybe ${this.THING[k.what] || 'on something'}.`; if (n) return `I think it means ${this.PLAIN[out ? k.what : this.roomOf(k)] || (/building/i.test(k.room) ? 'right behind the front door' : /^classroom$/i.test(k.room) ? 'a classroom' : /\d$/.test(k.room) || !k.room ? k.room || 'somewhere there' : `the ${k.room}`)}.`;
    return out ? 'So it’s outside somewhere.' : `${here ? 'So it’s in this building' : h === this.house ? 'So it’s in the Admin Block' : 'So it’s in the Academic Building'}, ${here && k.f === w.f ? 'on this floor' : ['on the ground floor', 'on the first floor', 'on the second floor', 'on the third floor'][k.f]}.`;
  },
  think(dt, w) {
    const c = this.clue, k = this.key; if (!c || !k || this.has || !this.knows || Haunt.frozen || Haunt.her || Haunt.chase || this.hide || this.book || this.line > 0 || this.lines.length) return; c.t += dt; const seen = (x, v, far) => hypot(x - w.x, v - w.v) < far && Haunt.inView(w, {x, v, y: w.y}, .6);
    // What else leads there is only worth a word the first time
    if (this.lamp && !this.taught.hand && this.prints.some(q => !q.mirror && q.f === w.f && seen(q.x + sin(q.r) * .3, q.v + cos(q.r) * .3, 3.2))) { this.taught.hand = true; this.say('Handprints. Still wet.', .3, 'All are going to one side.'); return; }
    if (!this.taught.gone && this.hides.some(q => q.gone && q.f === w.f && seen(...q.c, 3))) { this.taught.gone = true; this.say('I can’t hide there now.'); return; }
    if (!this.taught.lamp && this.guide && k.f === w.f && seen(this.guide[0], -this.guide[2], 11)) { this.taught.lamp = true; this.say('All the lights are off. Then why is that one on?'); return; }
    if (!c.read) { const at = this.desk(); if (!at || Gust.level > 2) { c.read = true; return; } if (this.rows.length > 1 && !c.told && c.t > 9) { c.told = 1; this.say('It will not be in the same place now.', .4, 'The register. It’ll be written there.'); } else if (c.t > (c.told ? 100 : 26) / (1 + .7 * Gust.level)) { if (c.told > 2) { c.read = true; } else { this.say(['The night guard writes everything in the register.', 'That register near the main door.', 'The register. In the lobby of the Admin Block.'][c.told], ...(c.told ? [] : [.3, 'The register, in the lobby of the Admin Block.'])); c.told++; } c.t = 0; } return; }
    if (c.n === 2 && !this.of(k.x, k.v)) c.n = 3; const n = c.n, L = Gust.level, wait = ([26, 95, 130][n] ?? 120) / (1 + .45 * L); if (c.t < wait || n === 1 && !L || n === 2 && L < 3 /* the room only comes to them later, and what it lies on very late */) return; c.t = 0; c.n++; const h = this.of(k.x, k.v), there = k.f === w.f && this.of(w.x, w.v) === h; if (n < 3) this.say(this.guess(n)); else if (!there) this.say(this.guess(0), .4, this.guess(1)); else this.say(this.guess(1), ...(L > 2 ? [.4, this.guess(2)] : []));
  },

  // ---- The names on the doors ----
  /** What a sign says tonight. */
  twist(t) { if (!this.on && !Haunt.on || !t) return t; if (Glass.dead) t = String(t).replace(/XIELIT/g, 'TILEIX'); if (!this.flips.length) return t; return String(t).split('\n').map(l => { const q = this.flips.find(q => q.of === l); return q ? `${l.slice(0, q.i)}\uE000${l.slice(q.i)}` : l; }).join('\n'); },
  /** One letter more, somewhere on the storey they'll wake on, looks the other way. */
  flip(f) { const all = Own.L.objects.filter(o => o.t && o.f === f && /plate|wallsign|hangsign|toiletsign|plaque/.test(o.m) && this.within(this.house.plan, o.x, o.v)).flatMap(o => o.t.split('\n')), some = all.filter(l => !this.flips.some(q => q.of === l)).map(l => ({of: l, at: [...l].map((c, i) => /[BCDEFGJKLNPQRSZabcdefghjknpqrsyz]/.test(c) ? i : -1).filter(i => i >= 0)})).filter(q => q.at.length), q = some[floor(random() * some.length)]; if (q) this.flips.push({of: q.of, i: q.at[floor(random() * q.at.length)]}); },

  // ---- Doors, and what she hears ----
  /** Every door inside with a leaf one can throw shut. Two leaves in one opening go together. */
  leaves() { return this.all ??= Own.place.doors.filter(d => !d.o.o?.locked && !d.bar && MODELS[d.o.m]?.cut && !MODELS[d.o.m].rolls).map((d, _, all) => { d.pair = all.filter(q => q === d || q.f === d.f && hypot(q.o.x - d.o.x, q.o.v - d.o.v) < 1.6 && abs(sin((q.o.r - d.o.r) * RAD)) < .1); d.wide = MODELS[d.o.m].cut[0] / 2 * scaleOf(d.o)[0]; return d; }); },
  /** Beside it and before it, as the door sees them. */
  at_: (d, x, v) => { const r = d.o.r * RAD, a = x - d.o.x, b = v - d.o.v; return [a * cos(r) - b * sin(r), a * sin(r) + b * cos(r)]; },
  slam(d, w, loud = true) {
    const b = this.at_(d, w.x, w.v)[1]; for (const q of d.pair) { if (!q.hold) { const o = q.o; Own.place.add(q.hold = {x: o.x, v: o.v, c: cos(o.r * RAD), s: sin(o.r * RAD), x1: -q.wide, x2: q.wide, v1: -.06, v2: .06, y1: q.y, y2: q.y + 2.3, step: false}); } q.hold.off = false; if (!q.held) this.held.push(q); Object.assign(q, {held: true, shut: true, open: false, slow: 0, from: b > 0 ? 1 : -1}); }
    this.slamming = d.pair; this.fast_ = loud ? 9 : 3.2; if (Night.c) { if (loud) { Night.slam(d.o.x, d.o.v); Night.bash(d.o.x, d.o.v, .6); } else Night.latch(d.o.x, d.o.v); } if (!loud) return; this.jingle_ = .75; this.hear(d.o.x, d.o.v, d.f); if (!this.loud) { this.loud = true; this.say(1.3, 'Shh! So loud.'); }
  },
  // A short press opens a door or closes it, and it stays like that. Whoever keeps the key down keeps their hand on the door:
  // they walk through with it, and when they let go it's shut and they lean on it with their shoulder until they have their
  // breath back. With her after them a short press while running does all of that, and keeping the key down before a closed
  // door leans on it at once. Whoever runs is heard; whoever walks isn't.
  /** Is she after them? */
  hunted(w) { const g = Haunt.her; return Haunt.chase || !!g && g.state !== 'watch' && abs((g.y ?? w.y) - w.y) < 1.5 && hypot(g.x - w.x, g.v - w.v) < 16; },
  /** Closed, as it stands there. */
  closed(d) { return d.held || !d.open && (Own.place.swing.get(d.o.id) || 0) < .3; },
  /** The key went down before [d]. */
  press(d, w) { if (this.lean) this.lean = null; this.grip = null; const quick = this.hunted(w) && w.go <= .35; if (this.closed(d)) { if (quick) this.down_ = {d, t: 0, open: true}; else { this.unshut(d, w); this.keep_(d, w, true); } } else if (quick) { this.slam(d, w, false); this.down_ = {d, t: 0}; } else this.keep_(d, w, false); },
  /** The key stays down, the hand stays on the door. [opened]: this press has opened it. */
  keep_(d, w, opened) { this.down_ = null; this.grip = {d, key: true, opened, from: this.at_(d, w.x, w.v)[1] > 0 ? 1 : -1, x: w.x, v: w.v, t: 0, run: 0}; },
  /** They take their hand off it. */
  off_(g, w) { const [a, b] = this.at_(g.d, w.x, w.v), by = abs(a) < g.d.wide + .5; this.grip = null; if (Haunt.frozen || this.hide || g.d.broken) return; if (g.past) this.shut_(g.d, w, g.run > 1.9); else if (abs(b) < .30 && by) this.grip = Object.assign(g, {key: false}); /* in the doorway: as soon as they're through */ else if (g.opened) return; else if (g.t > .3 && abs(b) < 1.3 && by) this.shut_(g.d, w, false); else this.slam(g.d, w, false); },
  /** Open, until somebody closes it. */
  unshut(d, w) { this.down_ = null; const b = this.at_(d, w.x, w.v)[1], was = d.held; if (was) this.let_(d); if (this.slamming?.includes(d)) this.slamming = null; for (const q of d.pair) { q.open = q.mine = true; q.side = this.at_(q, w.x, w.v)[1] > 0 ? -1 : 1; } if (Night.c) { if (was) Night.latch(d.o.x, d.o.v); else { const o = Night.from(d.o.x, d.o.v, .3); Night.rush(o, 2300, 1500, .05, .22, {q: 4, soft: .002}); } } },
  /** The hand is on the handle of [d]: running, they'll pull it shut behind them. */
  hold(d, w) { const b = this.at_(d, w.x, w.v)[1], was = d.held; if (was) { this.let_(d); Night.lock(d.o.x, d.o.v); } else if (Night.c) { const o = Night.from(d.o.x, d.o.v, .3); Night.rush(o, 2300, 1500, .05, .22, {q: 4, soft: .002}); } if (this.lean) this.lean = null; this.grip = {d, from: b > 0 ? 1 : -1, x: w.x, v: w.v, was, t: 0, run: 0}; for (const q of d.pair) q.side ??= b > 0 ? -1 : 1; },
  /** The key is up again: before a closed door that was only a press. */
  let(w = Haunt.w) { if (this.grip?.key && w) { this.off_(this.grip, w); return; } const q = this.down_; this.down_ = null; if (!q || !w || !q.open || Haunt.frozen || this.hide || abs(q.d.y - w.y) > 1 || hypot(q.d.o.x - w.x, q.d.o.v - w.v) > 2.4) return; this.unshut(q.d, w); },
  /** Shut, with a shoulder against it. */
  shut_(d, w, loud) { const [a, b] = this.at_(d, w.x, w.v), s = b > 0 ? 1 : -1, r = d.o.r * RAD, to = cl(a, -.22, .22), p = local(d.o, to, s * .42); if (!d.held || loud) this.slam(d, w, loud); if (Own.place.hit(...p, .2, w.y)) return; const face = r + (s > 0 ? PI : 0), turn = 1; /* the door on their left: the phone is in the other hand */ this.lean = {d, t: 0, x: p[0], v: p[1], h: face + turn * .92, turn, to, s, loud, breath: .55, n: 0}; w.path = null; w.turnTo = undefined; this.pant = max(this.pant, loud ? 1 : .75); this.lunge_ = 1; },
  /** Where their free hand is while they hold a door or lean on it, and which way the arm goes; heights from the floor they stand on. The cane hangs straight down from it. */
  palm() {
    const g = this.grip, l = this.lean, w = Haunt.w, s = sin(w.h), c = cos(w.h); let p = null; if (l) { const q = local(l.d.o, l.to - l.s * l.turn * .30, l.s * .05); p = [q[0], 1.27 + (Haunt.calm ? 0 : .020 * (this.chest || 0)), q[1]]; }
    else if (g && Own.scene.at(g.d.o)?.e.parts.leaf) { const q = Own.scene.at(g.d.o), at = q.e.parts.leaf.at[0], m = Den.leaf(Own.scene, g.d), f = (at > 0 ? -1 : 1) * (abs(at) * 2 - .08); p = [-.06, .06].map(z => [0, 1, 2].map(i => m[i] * f + m[4 + i] + m[8 + i] * -z + m[12 + i])).map(q => [q[0], q[1] - w.y, -q[2]]).sort((a, b) => hypot(a[0] - w.x, a[2] - w.v) - hypot(b[0] - w.x, b[2] - w.v))[0]; if (hypot(p[0] - w.x, p[2] - w.v) > 1.5 || (p[0] - w.x) * s + (p[2] - w.v) * c < .22) return null; }
    if (!p) return null; const e = [w.x - c * .26 + s * .02, .98, w.v + s * .26 + c * .02], d = p.map((q, i) => q - e[i]), n = hypot(...d) || 1; return {hand: p, dir: d.map(q => q / n)};
  },
  /** They can't walk just now. */
  still() { return !!this.hide || !!this.deskSit || Wash.still() || !!this.lean && this.lean.t < .95; },
  doors(dt, w) {
    { const q = this.down_; if (q && (q.t += dt) > .38) { this.down_ = null; const [a, b] = this.at_(q.d, w.x, w.v); if (!Haunt.frozen && !this.hide && abs(b) < 1.7 && abs(a) < q.d.wide + .5) this.shut_(q.d, w, false); } }
    const g = this.grip; if (this.pushed && this.pushed !== g?.d) { for (const q of this.pushed.pair) q.push = undefined; this.pushed = null; } if (g && !g.d.held) { this.pushed = g.d; const k = g.past ? 1 : sm((1.25 - abs(this.at_(g.d, w.x, w.v)[1])) / .95); for (const q of g.d.pair) q.push = k; } if (g) { g.t += dt; g.run = max(g.run - dt * 1.2, hypot(...(Haunt.run || [0, 0]))); const [a, b] = this.at_(g.d, w.x, w.v), far = hypot(g.d.o.x - w.x, g.d.o.v - w.v); if (Haunt.frozen || this.hide || g.d.broken) this.grip = null; else { if (!g.past && b * g.from < -.30 && abs(a) < g.d.wide + .5) g.past = true; if (g.past && b * g.from > -.05) g.past = false; if (g.past && (g.key ? far > 1.05 : b * g.from < -.62 || far > 1.3)) { this.grip = null; this.shut_(g.d, w, g.run > 1.9); } else if (!g.past && far > 2.6) this.grip = null; } }
    const l = this.lean; if (l) {
      l.t += dt; if (!l.d.held || Haunt.frozen || this.hide || l.t > 1 && hypot(w.x - l.x, w.v - l.v) > .16) this.lean = null; else if (l.t < .95) { const k = 1 - Math.exp(-dt * 9); w.x += (l.x - w.x) * k; w.v += (l.v - w.v) * k; w.h += ang(l.h - w.h) * (1 - Math.exp(-dt * 6)); }
      if (this.lean && l.t > 6.5 && !l.said && !Haunt.her) { l.said = true; if (!this.leant) { this.leant = true; this.say('…Okay. Okay.'); } }
    }
    { const p = Haunt.frozen || this.hide ? null : this.palm(), k = this.palm_ ||= {k: 0}; if (p) { if (k.k < .02) Object.assign(k, p); else { k.hand = k.hand.map((q, i) => mix(q, p.hand[i], min(1, dt * 45))); k.dir = p.dir; } } k.k = cl(k.k + (p ? dt : -dt) * 5.5); w.palm = k.k > 0 ? k : null; }
    // Out of breath: fast and deep at first, then slower, until it's only breathing
    if (Haunt.run && hypot(...Haunt.run) > 2.1) this.pant = min(1, this.pant + dt * .10); else this.pant = max(0, this.pant - dt / 11);
    this.lunge_ = max(0, (this.lunge_ || 0) - dt * 2.2); if (this.pant > .12 && !Haunt.frozen && (l || this.pant > .5) && (this.gasp_ = (this.gasp_ || 0) - dt) <= 0) { this.gasp_ = mix(1.75, .78, this.pant); this.in_ = 0; if (l) Night.heart(.55 * this.pant); } this.in_ = (this.in_ || 0) + dt / mix(1.75, .78, this.pant); this.heave(dt, l ? this.pant : Haunt.frozen || this.hide ? 0 : sm((this.pant - .22) / .4) * this.pant * (1 - .6 * min(1, w.go || 0)));
  },
  /** Their chest, to be seen and never heard: in quickly, out slowly. [k]: how much of it. */
  heave(dt, k) { const u = (this.in_ || 0) % 1; this.chest = (this.chest || 0) + ((Haunt.calm ? 0 : k * (2 * (u < .40 ? sm(u / .40) : 1 - sm((u - .40) / .60)) - 1)) - (this.chest || 0)) * min(1, dt * 11); },
  /** How the view tips while they lean there: down and to the side, up and down with their breath, and a jolt with every blow. */
  tip() { const wash = Wash.tip(); if (wash) return wash; if (this.deskSit) return {nod: 0, roll: 0, y: -.36}; const l = this.lean, k = l ? sm(l.t / .5) : 0, kick = Haunt.calm ? 0 : this.kick || 0; this.tipped = (this.tipped || 0) + (k - (this.tipped || 0)) * .12; if (l) this.side_ = l.s; const air = this.chest || 0; if (this.tipped < .002 && !kick && abs(air) < .004) return null; return {nod: this.tipped * .15 + .034 * air + .05 * kick, roll: (this.side_ || 1) * (3.2 * this.tipped + 2 * kick + .45 * air), y: -.06 * this.tipped + .024 * air}; },
  /** Not held any more. [broken]: and never again. */
  let_(d, broken) { for (const q of d.pair) { q.held = false; q.shut = false; if (q.hold) q.hold.off = true; q.broken ||= broken; q.mine = false; q.open = broken || !!q.o.o?.open; } this.held = this.held.filter(q => q.held); },
  release() { if (this.pushed) { for (const q of this.pushed.pair) q.push = undefined; this.pushed = null; } this.grip = this.lean = null; this.kick = 0; for (const d of [...this.held]) this.let_(d); },
  /** Ways that she can take: a door that's held is no wall to her. */
  through(f) { const all = this.held.map(d => d.hold); for (const q of all) q.off = true; try { return f(); } finally { for (const q of all) q.off = false; } },
  /** Standing quite still without a light: she can walk past. */
  unseen(w) { return this.on && !this.lamp && w.go < .15; },
  /** Something was loud there. She comes to see, unless she's here already. */
  hear(x, v, f) { const g = Haunt.her; if (!this.on || Haunt.chase || Haunt.frozen || Den.locked) return; if (g) { if (g.state === 'seek' && !this.hide && !g.gone && !g.knows) { const p = this.through(() => Own.walk(g.x, g.v, x, v, {f: Haunt.w.f, y: Haunt.w.y})); if (p?.length) { g.way = p; g.wait = 0; } } return; } const h = this.of(x, v), R = h && f < h.top && this.map(f, h), p = R && R.near(x, v, 1.6); if (p) this.heard = {x: p[0], v: p[1], f, t: this.heard ? min(this.heard.t, 3) : 3.5 + 4 * random()}; },
  map(f, h = this.house) { return ((this.maps ??= new Map()).get(h) || this.maps.set(h, {}).get(h))[f] ||= this.through(() => this.reach(f, h)); },
  /** From somewhere they can't see, on foot, to where the noise was. */
  arrive(w, q) {
    const h_ = this.of(q.x, q.v); if (!Her.ready || q.f !== w.f || !h_) return false; const R = this.map(w.f, h_), u = {f: w.f, y: w.y}; for (let i = 0; i < 24; i++) { const h = random() * 6.28, d = 8 + 7 * random(), p = R.near(q.x + sin(h) * d, q.v + cos(h) * d, .5); if (!p || hypot(p[0] - w.x, p[1] - w.v) < 6 || Haunt.sees(w, {x: p[0], v: p[1]})) continue; const way = this.through(() => Own.walk(...p, q.x, q.v, u)); if (!way?.length || [p, ...way].reduce((t, z, i, k) => i ? t + hypot(z[0] - k[i - 1][0], z[1] - k[i - 1][1]) : 0, 0) > 28) continue;
      Haunt.her = {state: 'seek', ear: true, x: p[0], v: p[1], y: Own.place.ground(...p, w.y + .1), h: atan2(way[0][0] - p[0], way[0][1] - p[1]) + PI, b: 0, b0: 0, gait: 0, seen: 0, age: 0, fear: .3, wait: 0, way, how: {b: 0, hair: 'back', bow: .35, go: 0, gait: 0}}; Haunt.show(0, true); return true; } return false;
  },
  /** Nothing at all for a while. The worst of it. */
  hush(s) { this.quiet = max(this.quiet, s); Haunt.next = max(Haunt.next, s + 8 * random()); Haunt.small = max(Haunt.small, s * .8); },
  sound(dt, w) {
    if (!this.hide) this.eyed = this.spies(w) ? 1.2 : max(0, (this.eyed || 0) - dt); this.doors(dt, w); this.kick = max(0, (this.kick || 0) - dt * 3.4);
    if (this.slamming) { let left = 0; for (const d of this.slamming) { const S = Own.place.swing, k = max(0, (S.get(d.o.id) || 0) - dt * (this.fast_ || 9)); S.set(d.o.id, k); left += k; } if (!left) this.slamming = null; }
    if (this.jingle_ && (this.jingle_ -= dt) <= 0) { this.jingle_ = 0; const k = this.key; if (k && !this.has && k.f === w.f && !Haunt.frozen) { const d = hypot(k.x - w.x, k.v - w.v), n = min(1, 6 / (d || 1)); this.jingle(w.x + (k.x - w.x) * n, w.v + (k.v - w.v) * n, cl(.75 - d / 45, .30, .7)); if (!this.rang) { this.rang = true; this.say(.6, 'What was that sound?'); } } }
    this.ran = hypot(...(Haunt.run || [0, 0])) > 2.1 && !Haunt.frozen ? this.ran + dt : max(this.ran < 0 ? this.ran + dt : 0, this.ran - dt * .6); if (this.ran > 4.5) { this.ran = -9; if (!Haunt.her && !Haunt.chase) { this.hear(w.x, w.v, w.f); if (!this.ran_) { this.ran_ = true; this.say('My steps are so loud. Everybody can hear.'); } } }
    const g = Haunt.her; if (this.had_ && !g && !Haunt.frozen && !Haunt.chase && /crawl|climb|behind|snap|dash/.test(this.had_)) this.hush(26 + 14 * random()); this.had_ = g?.state; if (this.quiet > 0) { this.quiet -= dt; Haunt.hold = max(Haunt.hold || 0, .3); }
    const q = this.heard; if (q) { Haunt.next = max(Haunt.next, 4); if (g || Haunt.chase || Haunt.frozen || q.f !== w.f) this.heard = null; else if ((q.t -= dt) <= 0 && !Haunt.grace) { this.heard = null; this.quiet = 0; if (this.hide) { if (this.search > 1) this.search = 1; } else if (!this.arrive(w, q)) Haunt.next = min(Haunt.next, 6); } }
  },
  /** A door that's held is in her way: she tries it, or she breaks it down. True as long as she's busy with it. */
  barred(dt, w) {
    const g = Haunt.her; if (!this.on || !g) return false;
    if (!g.bar) {
      if (!this.held.length) return false; let p = [g.x, g.v], left = 1.05; const way = g.state === 'follow' ? Haunt.sees(w, g) ? [[w.x, w.v]] : Haunt.trail.slice(g.at, g.at + 9) : g.state === 'seek' ? g.way : g.to || [[w.x, w.v]]; let d = null;
      for (const z of way) { const l = hypot(z[0] - p[0], z[1] - p[1]); if (l < .01) continue; const k = min(1, left / l), to = [mix(p[0], z[0], k), mix(p[1], z[1], k)]; d = this.held.find(d => { if (abs(d.y - g.y) > 1) return false; const [a, b] = this.at_(d, ...p), [c, e] = this.at_(d, ...to); return b * e <= 0 && abs(mix(a, c, b === e ? 0 : b / (b - e))) < d.wide + .15; }); left -= l; p = z; if (d || left <= 0) break; } if (!d) return false;
      const late = Sky.shown() >= Haunt.CHASE;
      g.bar = {d, t: 0, n: 0, next: (late ? .7 : 1.1) + .4 * random(), max: late ? 3 + floor(2 * random()) : 5 + floor(3 * random()), mild: g.state === 'seek' && !g.knows, give: /crawl|dash/.test(g.state) && random() < (late ? .15 : .6)}; if (g.bar.mild) Night.lock(d.o.x, d.o.v); else Night.scrape(d.o.x, d.o.v);
    }
    const b = g.bar, d = b.d, o = d.o; if (!d.held) { g.bar = null; g.age = min(g.age, g.state === 'follow' ? g.age : 1); return false; } b.t += dt; g.how.go = max(0, (g.how.go || 0) - dt * 3); if (g.state === 'follow') Haunt.over(dt, g, 1); Haunt.show(dt); if ((Haunt.beat -= dt) <= 0) { Haunt.beat = .6; const l = hypot(g.x - w.x, g.v - w.v); if (l < 9) Night.heart(cl(1.2 - l / 10, .3, 1)); }
    const late = Sky.shown() >= Haunt.CHASE;
    if (b.mild) { if (b.t > 1.5 && !b.n) { b.n = 1; Night.lock(o.x, o.v); } if (b.t > 3.1) { this.let_(d); for (const q of d.pair) q.side = this.push(q, g); Night.creak(o.x, o.v, 1.4); g.bar = null; } return true; }
    if (b.n >= b.max) { if (b.t < b.end) return true; Haunt.her = null; if (Haunt.chase) { Haunt.chase = false; Haunt.grace = late ? 7 + 5 * random() : 22 + 10 * random(); } Haunt.next = late ? 16 + 10 * random() : 40 + 30 * random(); this.had_ = null; this.hush(late ? 10 + 6 * random() : 30 + 15 * random()); this.say(5, '…She went?'); return true; } // not a sound any more
    if ((b.next -= dt) > 0) return true; const lean = this.lean && d.pair.includes(this.lean.d); if (lean) { this.kick = 1; this.pant = max(this.pant, .85); } if (!lean || random() < (late ? .72 : .5)) b.n++; b.next = max(late ? .38 : .5, (late ? .82 : 1.1) - .11 * b.n) * rnd(.85, 1.2); Night.bash(o.x, o.v, b.n / b.max); for (const q of d.pair) { q.side = this.push(q, g); Own.place.swing.set(q.o.id, .05 + .09 * b.n / b.max); } if (hypot(o.x - w.x, o.v - w.v) < 5) Haunt.dim = max(Haunt.dim, .12);
    if (b.n < b.max) return true; if (b.give || lean && random() < (late ? .15 : .6)) { b.give = true; b.max = b.n; b.end = b.t + 1.6; return true; } Wreck.torn(d, g); this.let_(d, true); this.lean = null; for (const q of d.pair) { q.side = this.push(q, g); Own.place.swing.set(q.o.id, .8); } Night.crash(o.x, o.v); g.bar = null; if (/crawl|dash/.test(g.state)) { g.age = .3; g.to = null; } return true;
  },
  /** Away from her. */
  push(d, g) { return this.at_(d, g.x, g.v)[1] > 0 ? -1 : 1; },

  // ---- What they say to themselves: written, never spoken ----
  say(...l) { for (const t of l) this.lines.push(t); },
  talk(dt) { if ((this.line -= dt) > 0) return; const e = this.el('lines'), t = this.lines.shift(); if (t === undefined) { if (!e.hidden) e.hidden = true; this.line = 0; return; } if (typeof t === 'number') { e.hidden = true; this.line = t; return; } delete e.dataset.sung; e.textContent = t; e.hidden = false; this.line = 1.6 + t.length * .055; },
  /** What others sing, for as long as they do. */
  sung(t, s) { const e = this.el('lines'); this.lines = []; e.dataset.sung = ''; e.textContent = t; e.hidden = false; this.line = s; },

  // ---- The night ----
  begin(w) {
    const cur = Sky.shown();
    const startClock = cur >= Haunt.START && cur < Haunt.END ? cur : Haunt.START;
    Stray.stop(); Wash.clear(); Wreck.heal(); // a new game: everything is whole
    this.look(); const g = this.gate, near = this.past(w) < 14 && w.f === 0; Offering.seen = Photos.told = 0; Offering.pairs = null; this.gone_ = false; Pal.reset(); Object.assign(this, {on: true, t: 0, has: false, up: 0, dropped: false, held: [], heard: null, quiet: 0, ran: 0, jingle_: 0, slamming: null, had_: null, flips: [], used: [], rows: [], lines: [], line: 0, search: 30, seeks: 0, cracks: 0, had: false, opening: false, free: false, start: null, shook: 0, jolt: 0, lamp: true, grip: null, lean: null, pant: 0, plugged: false, there: false, plug: null, lastPlug: null, chained: 0, taught: {}, went: false, knows: false, turnedBack: false, dare: false, remAt: 2.8, remN: 0, clock: startClock, mateAt: 36 + random() * 14, mateSent: false, mateReplied: false, mateKey: ['pintu', 'mampi', 'joy', 'dipu'][floor(random() * 4)], helpSent: 0, unknownSent: false, caughtT: 0, hideTime: 0, lateHideTime: 0, lateTotalTime: 0, deskSit: false, deskTime: 0, stillHideTime: 0, deskStillTime: 0, roomStayTime: 0, roomAnchor: null, blinkWarned: false, lastHideH: null, lastLamp: null}); /* keeps real-world or ?time=HH:MM arrival time */ Gust.begin(); this.fakes = []; this.tags_ = floor(random() * 10); this.wrongs_ = 0; this.leave_(); this.drop(0); Own.place.reach = 1.15; if (typeof Desk !== 'undefined') Desk.resetNightChats?.();
    Sky.pick = 'story'; Sky.since = -1e9; Sky.keptAt = -1e9; Haunt.alive = 1; Haunt.rang = startClock >= Haunt.CHASE; Haunt.bells = 0; Haunt.next = 60; Haunt.small = 24; Haunt.hold = 12;
    this.say(near ? .9 : 1.5, ...this.why()); if (App.phase === 'go') { App.stop(); Voice.stop(); App.caption = ''; } document.body.classList.add('trapped', 'low');
  },
  /** Where the charger lies, phrased for the reminder after the first catch. */
  plugWhere() {
    const p = this.plug; if (!p) return '';
    const own = p.f === 2 && this.PLAIN[this.roomOf(p)]?.replace(' itself', '');
    const at = p.room?.replace(/^[A-Z]{4,}$/, t => t[0] + t.slice(1).toLowerCase());
    const place = own ? `${/^the desks/.test(own) ? 'at' : 'in'} ${own}` : at ? `in the ${/lab|room|cell|centre|department|library|reception|office|hall|section|pantry/i.test(at) ? at : `room marked “${at}”`}` : '';
    if (!place) return '';
    const far = p.h_ !== this.house ? 'Academic Building' : '';
    const up = ['', '1st floor', '2nd floor', '3rd floor'][p.f || 0];
    const extra = [far, up].filter(Boolean).join(', ');
    return extra ? `${place} (${extra})` : place;
  },
  /** Every day the same. And after they have once been given, something about it isn't right. */
  why() {
    let n = 0; try { n = +localStorage.getItem('nights') || 0; localStorage.setItem('nights', n + 1); } catch { /* every night is the first one */ }
    const gate = 'Why is the gate open now? At this time it should be closed.';
    if (n && Photos.given) return [gate, .6, 'My charger! Again I forgot it.', .7, '…Wait. Didn’t I come back for it already?'];
    const line = n ? ['Charger. Again.', 'Every day. Every single day I’m forgetting it.', 'Only the charger. Go in, take it, come out.', 'One day I’ll tie it to my bag.'][(n - 1) % 4] : 'Only the charger. Two minutes.';
    return [gate, .6, line];
  },
  /** The charger: still where they left it that afternoon, in a room whose sign there is only one of. */
  leave_() { const n = {}; for (const r of new Set(this.spots.map(s => `${s.room}|${s.f}|${this.houses.indexOf(s.h_)}`))) { const a = r.split('|')[0]; n[a] = (n[a] || 0) + 1; } const all = this.spots.filter(s => s.h_ && !s.hang && s.room && n[s.room] === 1 && s.room !== this.left && s.room.length < 34 && /^[A-Z]/.test(s.room) && !/class|toilet|ladies|gents|boss|store|building|out:/i.test(s.room)), mine = all.filter(s => s.h_ === this.house), some = random() < .93 && mine.length ? mine : all, rooms = [...new Set(some.map(s => s.room))], r = rooms[floor(random() * rooms.length)], q = some.filter(s => s.room === r); this.plug = q[floor(random() * q.length)] || null; this.lastPlug = this.plug ? {...this.plug} : null; this.left = r; },
  /** In a building, and not only under its porch. */
  within_(w) { const h = this.of(w.x, w.v); return w.f > 0 || !!h && (w.x - h.main.o.x) * h.in[0] + (w.v - h.main.o.v) * h.in[1] > .5; },
  /** Can they see the gate from there, if only just? */
  sees_(w, far) { const g = this.gate, p = [g.along[0] + g.in[0] * .4, g.along[1] + g.in[1] * .4]; return w.f === 0 && this.near(w, ...p, far) && Lurk.framed(w, ...p, .05) && Lurk.seen(w, ...p); },
  /** The gate stands open until they've gone into a building. Then it's shut, with a chain on it: neither seen nor heard. */
  shutting(dt, w) {
    const S = Own.place.swing, id = this.gate.o.id, k = S.get(id) ?? 1; if (this.free) { if (k < 1) S.set(id, min(1, k + dt * .55)); return; } if (this.chained === 1) { this.notice(w); return; }
    this.went ||= this.within_(w); if (!this.went) { if (k < 1) S.set(id, 1); if (this.past(w) < -.8 && w.f === 0 && !this.turnedBack && !this.plugged && this.line <= 0) { this.turnedBack = true; this.say('First my charger.'); } return; }
    if (!Haunt.frozen && !this.sees_(w, 90)) this.lock();
  },
  /** Somebody has been there. All they notice is that the light goes. */
  lock() {
    const g = this.gate, first = this.shutAt === undefined; Own.place.swing.set(g.o.id, 0); g.wing.off = true; g.bar.off = false; this.chained = 1; this.up = 0; if (!first) return;
    this.shutAt = this.t; Haunt.alive = 0; Haunt.out = 1.6; Haunt.next = max(Haunt.next, 34); Haunt.small = max(Haunt.small, 16); Haunt.hold = 9; if (!this.lines.length) this.say(1.2, 'Light also gone. Very nice.');
  },
  /** On their way home they see it. */
  notice(w) { if (!this.knows && !this.opening && !Haunt.frozen && !this.hide && !(Haunt.her && Haunt.her.state !== 'watch') && this.sees_(w, 9)) this.know(); },
  know() {
    this.knows = true; this.lines = []; this.line = 0; Night.heart(.8); const key = ['I need to find the spare key.', 'It should be here somewhere.']; if (this.has) { this.say('Locked? When I came it was open.', .5, 'So that key is for this.', ...(this.plugged || Glass.dead ? [] : [.4, 'First the charger.'])); return; }
    this.say(...(this.plugged || Glass.dead ? ['No. No, no, no. It’s locked.', .4, 'It was open! I came in through here.', .7, ...key] : ['It’s locked? When I came it was open.', .7, ...key, .5, 'I need the key. And my charger.']));
  },
  /** As if it were no further than that: some things one hears right across the campus. */
  toward(w, x, v, far = 16) { const d = hypot(x - w.x, v - w.v), k = min(1, far / (d || 1)); return [w.x + (x - w.x) * k, w.v + (v - w.v) * k]; },
  /** One link of the chain over the bars. */
  link(k, w = Haunt.w) { if (!Night.c) return; const o = Night.from(...this.toward(w, this.gate.x, this.gate.v), .6); for (let i = 0; i < 4; i++) { const f = 1500 + 1500 * random(); Night.rush(o, f, f * .7, .045, .34 * k, {q: 6, at: i * .035 + .02 * random(), soft: .001}); Night.tone(o, f * .8, f * .78, .10, .05 * k, {type: 'triangle', at: i * .035, soft: .001}); } },
  /** How much of the charger there is in the picture taken from there: the same look with it and without it. */
  shows(q) {
    const c = document.createElement('canvas'); c.width = 240; c.height = 135; const g = c.getContext('2d', {willReadFrequently: true}), look = who => Desk.shoot({...q, night: false, lamp: undefined, who}, c) ? g.getImageData(0, 0, 240, 135).data : null;
    const a = look(q.who), b = a && look(null); if (!b) return -1; let n = 0; for (let i = 0; i < a.length; i += 4) if (abs(a[i] - b[i]) + abs(a[i + 1] - b[i + 1]) + abs(a[i + 2] - b[i + 2]) > 30) n++; return n;
  },
  /** A photo of the charger where it lies. Of all places to take it from, the first where one really sees it: no wall, screen or printer in between. */
  plugShot(night = false) {
    const p = this.plug || this.lastPlug; if (!p) return null;
    if (this.shotOf?.p !== p) { let best = null, most = -1, n = 0; for (const q of this.shotsOf(p)) { const k = this.shows(q); if (k < 0) return null; if (k > most) { best = q; most = k; } if (k >= 45 || ++n > 40) break; } this.shotOf = {p, q: best}; }
    return {...this.shotOf.q, night, lamp: night ? .82 : undefined};
  },
  *shotsOf(p) {
    const f = p.f || 0, y0 = Own.ys[f] || 0, ly = p.y - y0, who = r => this.white(r, p);
    const rm = Own.roomAt?.({x: p.x, v: p.v, f, y: y0}), inP = Own.place.indoors(p.x, p.v, y0);
    // Walk the actual 3D ray from camera (cx, cy, cv) toward the charger (p.x, p.y, p.v), stopping before its own desk
    const rayClear = (cx, cv, cy, targetY) => {
      const steps = 8;
      for (let i = 0; i <= steps; i++) {
        const t = (i / steps) * 0.78;
        const qx = mix(cx, p.x, t), qv = mix(cv, p.v, t), qy = mix(cy, targetY, t);
        if (Own.place.hit(qx, qv, i === 0 ? .28 : .14, qy - .08, .22)) return false;
      }
      return true;
    };
    const tryFind = function* (strictRoom, dists, lifts) {
      for (const d of dists) {
        for (const extraY of lifts) {
          const camY = max(ly + extraY, 1.32);
          const worldCamY = y0 + camY;
          for (let i = 0; i < 16; i++) {
            const a = (p.h || 0) + i * PI / 8;
            const cx = p.x + sin(a) * d, cv = p.v + cos(a) * d;
            if (Own.place.hit(cx, cv, .28, y0, 1.5)) continue;
            if (Own.place.indoors(cx, cv, y0) !== inP) continue;
            if (strictRoom && rm?.set && !rm.set.has(floor(cx / .25) + ',' + floor(cv / .25))) continue;
            if (!rayClear(cx, cv, worldCamY, p.y + .06)) continue;
            yield {x: cx, v: cv, y: camY, f, h: atan2(p.x - cx, p.v - cv), p: atan2(camY - ly, d) - .04, fov: .86, who};
          }
        }
      }
    };
    yield* tryFind(true, [1.45, 1.85, 1.1, 2.25], [.58, .82, .38]);
    yield* tryFind(false, [1.45, 1.1, 1.85, .8, 2.25, 2.75], [.58, .82, 1.1, .38]);
    yield {
        x: p.x, v: p.v + 1.4, y: max(ly + .65, 1.45), f, h: PI, p: atan2(max(ly + .65, 1.45) - ly, 1.4) - .04,
        fov: .88, who,
      };
  },
  stop() { if (!this.on) return; if (this.deskSit) this.standDesk(Haunt.w); this.on = false; this.deskSit = false; this.deskOut = null; this.deskTime = 0; this.stillHideTime = 0; this.deskStillTime = 0; this.roomStayTime = 0; this.roomAnchor = null; Pal.clear(); this.blinkWarned = false; this.lastHideH = null; this.lastLamp = null; if (typeof Desk !== 'undefined') Desk.clearPing(); if (typeof Bag !== 'undefined') Bag.clear(); Wash.clear(); Gust.begin(); Stray.stop(); this.leaving = null; document.body.classList.remove('leaving'); if (Haunt.w) Haunt.w.palm = null; Own.place.reach = 1.7; this.release(); for (const d of this.all || []) if (d.broken || d.mine) { d.broken = d.mine = false; d.open = !!d.o.o?.open; } this.heard = null; this.quiet = 0; if (this.hide) this.come(true); const g = this.gate; Own.place.swing.set(g.o.id, 1); g.wing.off = false; g.bar.off = true; this.chained = 0; this.shutAt = undefined; this.shut(); this.guide = null; this.prints = []; this.lines = []; this.line = 0; this.key = null; this.plug = null; this.fakes = []; this.has = this.plugged = false; this.lamp = true; this.dark = 0; document.body.classList.remove('hiding', 'trapped', 'low'); },
  tick(dt, w, want) {
    this.talk(dt); this.bend(dt); if (Own.scene && !Own.scene.twist) Own.scene.twist = t => this.twist(t); if (!want) this.lamp = true; else if (this.on && Glass.dead && this.lamp && !Haunt.frozen) { this.lamp = false; if (!this.gone_) { this.gone_ = true; this.say(...(Glass.spentAll ? [1.3, 'No. No, no. Stay with me.', 1.1, 'The last battery went on her.', .8, 'If she finds me now, nothing can stop her.'] : Glass.empty ? ['Phone is dead.', .8, 'I should have gone back and taken it.'] : [1.5, 'No. No, no. The light.', 1.2, 'She was staying away because of the light.'])); } } this.dark += ((this.lamp ? 0 : 1) - this.dark) * min(1, dt * (this.lamp ? 6 : .5)); if (!this.find()) return; if (Dawn.on || this.leaving) return; if (!want || !Haunt.on) { if (this.on && !want) this.stop(); if (!want) this.over = false; Stare.clear(); return; } Stare.tick(dt, w); if (!this.on) { if (!this.over && !Haunt.frozen && !Den.locked && this.ready() && !Haunt.her && this.inside(w)) { this.shutAt = undefined; this.begin(w); } return; }
    this.t += dt; if (!Stray.on) this.shutting(dt, w);
    if (this.on && !Haunt.frozen && !Stray.on) {
      if (this.hide) this.hideTime = (this.hideTime || 0) + dt;
      if (this.clock >= 200) {
        this.lateTotalTime = (this.lateTotalTime || 0) + dt;
        if (this.hide) this.lateHideTime = (this.lateHideTime || 0) + dt;
      }
      if (!Dawn.on && !(typeof Endings !== 'undefined' && (Endings.on || Endings.sleep))) {
        // Non-AFK hiding drowsiness: moving mouse/looking around does NOT reset — staying hidden transitions smoothly!
        // Pause drowsiness while actively using the phone under the table.
        if (this.hide && !Pal.safe() && (!this.lamp || this.clock >= 193)) {
          const phoneUp = document.body.classList.contains('raised');
          if (!phoneUp) {
            this.stillHideTime = (this.stillHideTime || 0) + dt;
            if (!this.blinkWarned && this.stillHideTime >= 180) {
              this.blinkWarned = true;
              if (typeof Endings !== 'undefined') Endings.blinkWarn?.();
            }
            if (this.stillHideTime >= 240 && typeof Endings !== 'undefined') {
              this.stillHideTime = 0; this.blinkWarned = false;
              Endings.sleepTo?.('pintu', w, {from: 'hide'});
              return;
            }
          }
        } else {
          this.stillHideTime = 0; this.blinkWarned = false;
        }
        if (this.deskSit && !this.lamp) {
          this.deskStillTime = (this.deskStillTime || 0) + dt;
          if ((this.deskStillTime >= 180 || this.clock >= 239 && !this.woke) && typeof Endings !== 'undefined') {
            this.deskStillTime = 0; this.blinkWarned = false;
            Endings.sleepTo?.('calm', w, {from: 'desk'});
            return;
          }
        } else {
          this.deskStillTime = 0;
        }
        // Track staying shut/trapped inside one room without unlocking the gate
        if (this.clock >= 193 && !this.free && !this.hide && !this.deskSit && Own.place?.indoors?.(w.x, w.v, w.y)) {
          if (!this.roomAnchor || this.roomAnchor.f !== w.f || hypot(w.x - this.roomAnchor.x, w.v - this.roomAnchor.v) > 5.5) {
            this.roomAnchor = {x: w.x, v: w.v, f: w.f};
            this.roomStayTime = 0;
          } else {
            this.roomStayTime = (this.roomStayTime || 0) + dt;
          }
        } else {
          this.roomAnchor = null; this.roomStayTime = 0;
        }
        if (Pal.tick(dt, w)) return; // Pintu: his message at 3:24 and all that comes of it (pintu.js)
      }
    }
    // 2:50 to 4:00 in twenty minutes, faster at the computer. With the time on "Now" too: the night starts at the real hour, then runs at this pace
    this.clock = min(240, this.clock + dt * (this.deskSit && typeof Desk !== 'undefined' && Desk.on ? 2.2 : 70 / 1200));
    if (this.deskSit) {
      if (!(typeof Desk !== 'undefined' && Desk.on) && (w.go > .15 || abs(ang(w.h - (-PI / 2))) > 1.05 || Haunt.frozen)) { this.standDesk(w); }
      else {
        if (!this.lamp) this.deskTime = (this.deskTime || 0) + dt;
        Haunt.next = max(Haunt.next, 8);
        Haunt.chase = false;
      }
    }
    if (this.clock >= 240 && !Pal.busy() && !Haunt.frozen && !Stray.on && !Dawn.on && typeof Endings !== 'undefined' && !Endings.on) { Endings.atFour(w); return; }
    if (Sky.pick !== 'story' && performance.now() - Sky.since > Sky.SWEEP) {
      this.clock = Sky.shown(); this.start = null; Sky.pick = 'story'; Sky.keptAt = -1e9;
    } // another hour, from the developer's panel
    if (Stray.on) { if (!Haunt.frozen) Stray.tick(dt, w); return; } if (!this.went && !Haunt.frozen && Stray.gone(w)) { Stray.begin(w); return; }
    if (this.opening) { const g = this.gate; if (this.up < 1 && this.near(w, g.x, g.v, 2.3) && !(typeof Sprint !== 'undefined' && Sprint.down > 0)) { this.up = min(1, this.up + dt / 6.5); if ((this.beat = (this.beat || 0) - dt) <= 0) { this.beat = .20 + .16 * random(); this.jolt = .6; this.link(.9, w); } if (this.up === 1) { this.chained = 0; this.free = true; g.bar.off = true; g.wing.off = false; for (let i = 0; i < 3; i++) setTimeout(() => this.on && this.link(1.3, w), i * 90); Night.thud(g.x, g.v); Night.creak(g.x, g.v, 1.2); this.lines = []; this.line = 0; this.say(.2, 'Go. Go!'); } } }
    if (this.free && this.past(w) < -.25 && w.f === 0) { if (typeof Endings !== 'undefined' && this.plugged && !Glass.dead) { if (Pal.left()) Pal.taken(w); else Endings.start('lastday', w); } else if (typeof Endings !== 'undefined' && !this.plugged) Endings.start('loop', w); else if (Offering.place()) Stray.begin(w); else this.win(w); return; }
    { const g = Haunt.her, d = this.desk(); if (this.book) { this.open_ += dt; if (Haunt.frozen || !this.lamp && !Glass.dead || w.go > .3 && this.open_ > .7 /* they may still be coming to a stop */ || !d || !this.near(w, d.x, d.v, 1.9) || this.nears(w)) this.shut(); else this.write(dt); } else if (d && !this.nudged && !this.has && w.f === 0 && this.shutAt !== undefined && this.lamp && !g && this.line <= 0 && this.near(w, d.x, d.v, 3)) { this.nudged = true; this.say('Somebody left the register open.'); } }
    { const q = this.plug; if (q && !this.plugged && !this.there && q.f === w.f && this.near(w, q.x, q.v, 4) && Haunt.sees(w, q) && !Haunt.her && this.line <= 0) { this.there = true; this.say(this.lamp ? 'There. Same place where I kept it.' : 'It should be here.'); } }
    if (!this.plugged && !Glass.dead && !Haunt.frozen && !this.hide && !Haunt.chase && !Stray.on && !this.opening && !this.free && this.remAt !== undefined) {
      if ((this.remAt -= dt) <= 0) {
        const left = [12, 9, 7, 5, 4, 3, 2][this.remN || 0]; if (left) Desk.remind('Battery', `${left}% left`, 'now', 6500); this.remAt = 100;
        this.remN++;
      }
    }
    if (!this.plugged && this.plug && !Glass.dead && !Haunt.frozen && !Stray.on && !this.opening && !this.free && typeof Desk !== 'undefined' && Desk.nightMateMsg) {
      if (!this.mateSent && this.went && (this.mateAt -= dt) <= 0) {
        this.mateSent = true;
        Desk.nightMateMsg(this.mateKey);
        Desk.prefetchShot?.('plug_day');
      }
      if (this.cracks >= 1) this.caughtT = (this.caughtT || 0) + dt;
      if (!this.unknownSent && (this.helpSent >= 3 || (this.cracks >= 1 && this.caughtT >= 40))) {
        this.unknownSent = true;
        const room = this.PLAIN[this.roomOf(this.plug)] || this.plug.room || 'one of the rooms inside';
        Desk.nightUnknownMsg(room);
      }
    }
    { const k = this.key; if (k && !this.has && !Haunt.frozen && !this.hide && k.f === w.f && (this.ring -= dt) <= 0) { const l = hypot(k.x - w.x, k.v - w.v), far = 3 + 1.5 * Gust.level; if (l < far) { this.ring = 9 + 7 * random() - 1.5 * Gust.level; this.jingle(k.x, k.v, .16 + (.30 + .06 * Gust.level) * (1 - l / far)); if (!this.taught.ring && this.knows && !this.lines.length && this.line <= 0) { this.taught.ring = true; this.say(.5, 'That was a key. It’s near.'); } } else this.ring = .4; } } // a draught moves it
    this.sound(dt, w); this.think(dt, w); Gust.tick(dt, w); Offering.tick(w); Photos.tick(w); Wash.tick(dt, w);
    if (this.hide) { const q = this.hide; Haunt.next = max(Haunt.next, 6); Haunt.small = max(Haunt.small, 6); Haunt.grace = max(Haunt.grace, 3); if (!Haunt.frozen && !Haunt.her && (this.search -= dt) <= 0) { this.search = 45 + 40 * random(); if (!this.seeks || random() < .75) this.come_(w); } w.path = null; }
  },
  /** In there nobody can turn all the way round. */
  turn(w) { const q = this.hide; if (q) w.h = ang(q.h + cl(ang(w.h - q.h), -q.turn, q.turn)); },
  /** The torch, on or off. */
  light() { if (!Haunt.on && !Sky.dark || Haunt.frozen || this.hide && Haunt.her?.pry > .5) return; if (this.on && Glass.dead) { Night.click(); return; } if (this.on && Nudge.stash) { Nudge.bring(); return; } this.lamp = !this.lamp; if (!this.lamp) this.dimmed = true; Night.click(); },
  lobby(w) { const h = this.house; Object.assign(w, {x: h.lobby[0], v: h.lobby[1], f: 0, y: Own.place.ground(...h.lobby, Own.place.ys[0] + .5), h: atan2(...h.in), path: null, turnTo: undefined, go: 0}); },
  from_() { return this.start ??= this.clock; },
  near(w, x, v, r) { return hypot(x - w.x, v - w.v) < r; },
  /** She has them again: whatever they carried is gone, and lies on another storey than the one they'll wake on. */
  caught(den) { if (!this.on) return; if (typeof Desk !== 'undefined' && Desk.app) Desk.leave(); this.shut(); Wash.stop(); if (this.hide) this.come(true); this.cracks++; this.flip(den ? den.f : 0); this.had = this.has; this.opening = false; this.up = 0; if (this.free) { this.free = false; this.lock(); } this.lamp = true; this.lines = []; if (!Stray.on) this.drop(den ? den.f : 0); },
  /** Out of the store room. */
  out() { if (this.on) this.hush(22); if (this.on && !this.plugged && !Glass.dead && this.cracks >= 1) this.remAt = 2.0; if (this.on) this.say(1.2, this.had && this.knows ? 'The key! Where did it go?' : Glass.spentAll ? (this.knows ? 'No phone, no light. Take the key and go.' : 'No phone, no light. I have to get out from here.') : this.cracks === 1 && !Glass.dead ? 'It was the phone. The light came, and she left me.' : !this.knows ? 'I have to get out from here.' : this.plugged ? 'Don’t stop. Find the key.' : 'Don’t stop. Charger, then key.'); this.had = false; },
  /** Only on a campus where nothing waits for them (offer.js); everywhere else it ends in dawn.js. Out. Their feet carry on by themselves; and then the building behind them screams. Nothing more is explained. */
  win(w) {
    const E = .15, g = [this.past({x: w.x + E, v: w.v, f: 0}) - this.past({x: w.x - E, v: w.v, f: 0}), this.past({x: w.x, v: w.v + E, f: 0}) - this.past({x: w.x, v: w.v - E, f: 0})], away = atan2(-g[0], -g[1]), h = [0, .25, -.25, .5, -.5, .8, -.8].map(a => [min(11, room(w.x, w.v, away + a, 11)) - 2.5 * abs(a), away + a]).sort((a, b) => b[0] - a[0])[0][1];
    Photos.keep(false); this.release(); this.opening = false; this.lines = []; this.line = 0; Object.assign(Haunt, {chase: false, her: null, safe: 1, grace: 99, fear: 0, trail: []}); Shades.clear(); Kid.clear(); Still.clear(); Night.drone(0); App.stop(); App.caption = ''; Voice.stop(); this.el('morning').hidden = true;
    this.leaving = {t: 0, h, back: h + PI * .94, go: w.go || .8, turn: 0, cues: [[this.CRY, () => Night.callOut(w, this.house ? [0, 4] : [w.x, w.v + 40])], [this.CRY + 7.0, () => Night.creak(this.gate.x, this.gate.v, 1.1)], [this.CRY + 4.6, () => this.say(...(this.plugged ? [] : ['My charger is still inside.', .4]), LEAVE[0])], [this.CRY + 8.55, () => { this.link(1.2, w); Night.thud(this.gate.x, this.gate.v); }]].sort((a, b) => a[0] - b[0])}; Haunt.frozen = 1; Den.s = {t: 0, act: 'leave'}; document.body.classList.add('leaving');
  },
  CRY: 6.2, CUT: 19.6,
  leave(dt, w, back) {
    const s = this.leaving; if (!s) return; const t = s.t += dt, C = this.CRY, calm = Haunt.calm; while (s.cues[0]?.[0] <= t) s.cues.shift()[1](); Haunt.torch += (1 - Haunt.torch) * min(1, dt * 6); Haunt.dim = Haunt.out = 0; { const k = t < this.CUT ? .95 * exp(-t / 5.5) : 0; this.in_ = (this.in_ || 0) + dt / mix(1.9, .85, k); this.heave(dt, k * (1 - sm((t - C + .2) / .4))); } /* out of breath; and then they hold it */
    if (t < this.CUT) {
      const turned = !calm && t > C + 1.5 && t < C + 9.6, to = turned ? s.back : s.h, want = t < C || t > C + 11.2 ? 1.15 : 0, d = ang(to - w.h); s.turn += (cl(d * 1.9, -1.5, 1.5) - s.turn) * min(1, dt * 4); w.h = ang(w.h + s.turn * dt); s.pace = (s.pace ?? 1.15) + (want - (s.pace ?? 1.15)) * min(1, dt * (want ? 1.8 : 6));
      const q = s.pace * dt, x = w.x + sin(s.h) * q, v = w.v + cos(s.h) * q; if (s.pace > .05 && room(w.x, w.v, s.h, .8) > .6) { w.x = x; w.v = v; w.y = Own.place.ground(x, v, w.y + .1); w.gait += q; w.go += (min(1, s.pace / 1.1) - w.go) * min(1, dt * 9); } else w.go *= 1 - min(1, dt * 7);
      Own.place.swing.set(this.gate.o.id, 1 - sm((t - C - 7.0) / 1.55)); return;
    }
    const e = this.el('morning'); if (!s.cut) { s.cut = true; w.go = 0; this.lines = []; this.line = 0; this.el('lines').hidden = true; Den.dark(1); Night.hush?.(); } // all at once
    if (t > this.CUT + .9 && !s.told) { s.told = true; e.className = 'sleep'; const p = document.createElement('p'); p.textContent = LEAVE[1]; e.replaceChildren(p); e.hidden = false; }
    if (t < this.CUT + 7.4) return;
    e.hidden = true; e.className = ''; this.leaving = null; Den.s = null; Haunt.frozen = 0; document.body.classList.remove('leaving'); this.stop(); this.over = true; Sky.pick = '06:45'; Sky.pickAt = performance.now(); Sky.since = Sky.keptAt = -1e9; back(); const b = this.el('black'); b.classList.add('fades'); requestAnimationFrame(() => requestAnimationFrame(() => Den.dark(0))); setTimeout(() => b.classList.remove('fades'), 3800); setTimeout(() => { if (this.over && !this.on) Voice.say('Good morning. Nothing happened here.'); }, 4600);
  },
  /** Morning: how long it took, and what it has done to the phone. */
  card(t, c) {
    const m = max(1, round(t / 60)), e = this.el('morning'); e.replaceChildren(); const b = document.createElement('b'), s = document.createElement('span'); b.textContent = 'Morning'; s.textContent = `${m} minute${m === 1 ? '' : 's'}. ${c ? `${c} crack${c === 1 ? '' : 's'} in the phone.` : 'Not a scratch on the phone.'}`; e.append(b, s); e.hidden = false; setTimeout(() => { e.hidden = true; }, 11000);
  },

  // ---- Hands: one key does whatever is in front of them ----
  /** What there is to do here: where the word goes, and what it says. */
  /** What they look at; with nothing there, what they stand right beside. */
  offer() { return this.offer_(1) || this.offer_(2); },
  offer_(wide) {
    if (Dawn.on) return Dawn.offer(); const w = Haunt.w; if (!this.on || Haunt.frozen || Den.locked || !w) return null; if (this.deskSit) return {fixed: true, text: 'Stand up', do: () => this.standDesk(w)}; if (this.hide && Haunt.her?.pry > .5) return null; if (this.hide) return {fixed: true, text: 'Come out', do: () => this.come()}; if (this.book) return {fixed: true, text: 'Close', do: () => this.shut()}; if (Lore.reading) return {fixed: true, text: 'Close', do: () => Lore.stepNote()}; if (Stray.on) return Stray.offer(w); if (Wash.on) return null;
    const at = (x, v, r, a) => { const d = hypot(x - w.x, v - w.v); return d < (wide > 1 ? min(r, 1.5) : r) && (d < .35 || abs(ang(atan2(x - w.x, v - w.v) - w.h)) < min(1.6, a * wide)); }, k = this.key, y = q => q.f === w.f, G = this.gate, c = this.plug; if (this.grip) return this.grip.key && this.grip.past ? {fixed: true, text: 'Let go to shut it', do: () => {}} : null;
    const near = this.leaves().filter(d => !d.broken && !Wreck.doors.get(d.o.id)?.n && abs(d.y - w.y) < 1 && at(d.o.x, d.o.v, w.go > .35 ? 2.1 : 1.9, .6)).map(d => [abs(ang(atan2(d.o.x - w.x, d.o.v - w.v) - w.h)), d]).sort((a, b) => a[0] - b[0])[0]?.[1]; const run = hypot(...(Haunt.run || [0, 0])) > 1.9 && this.hunted(w) && !this.lean && near && !near.held && abs(this.at_(near, w.x, w.v)[1]) > .2, past = q => this.leaves().some(d => abs(d.y - w.y) < 1 && (Own.place.swing.get(d.o.id) || 0) < .5 && hypot(d.o.x - w.x, d.o.v - w.v) < 2 && this.at_(d, w.x, w.v)[1] * this.at_(d, q.x, q.v)[1] < 0); // whatever lies behind a shut door can wait
    if (run) return {p: [near.o.x, near.y + 1.1, near.o.v], text: 'Shut it behind you', grip: true, do: () => this.hold(near, w)};
    { const q = Pal.offer(w, at); if (q) return q; }
    if (c && !this.plugged && !(typeof Sprint !== 'undefined' && Sprint.dropped.item?.id === 'charger') && y(c) && at(c.x, c.v, 1.3, .55) && !past(c)) return {p: [c.x, c.y + .06, c.v], text: 'Take the charger', do: () => this.take_()};
    if (k && !this.has && !(typeof Sprint !== 'undefined' && Sprint.dropped.item?.id === 'key') && y(k) && at(k.x, k.v, 1.25, .55) && !past(k)) return {p: [k.x, k.y + .05, k.v], text: 'Take the key', do: () => this.take()};
    { const q = this.fakes.find(q => y(q) && at(q.x, q.v, 1.25, .55) && !past(q)); if (q) return {p: [q.x, q.y + .05, q.v], text: 'Take the key', do: () => this.wrong(q)}; }
    const b = w.f === 0 && this.desk(); if (b && at(b.x, b.v, 1.5, .6) && !this.nears(w)) return {p: [b.x, b.y + .06, b.v], text: 'Read', do: () => this.read()};
    if (this.lean) return this.lean.t > 1.6 ? {fixed: true, text: 'Open', grip: true, do: () => { const d = this.lean.d; this.lean = null; this.unshut(d, w); }} : null;
    if (w.f === 0 && !this.hide && !this.hunted(w) && typeof Lore !== 'undefined' && at(Lore.mine[0], Lore.mine[1], 1.85, .95)) return {p: [Lore.mine[0], w.y + .78, Lore.mine[1]], text: 'Sit at desk', do: () => this.sitDesk(w)};
    { const n = Lore.nightOffer?.(w, at); if (n) return n; }
    if (w.f === 0 && !this.opening && this.chained === 1 && at(...G.along, 2.1, .8)) return {p: [G.along[0], 1.12, G.along[1]], text: !this.has ? 'Try the gate' : this.dare && !this.plugged ? 'Just leave' : 'Unlock', do: () => this.has && (this.plugged || this.dare || Glass.dead) ? Wash.slips() ? Wash.slip() : this.unlock() : this.shake()};
    { const g = typeof Badminton !== 'undefined' && Badminton.grillOfferTrap?.(w, at); if (g) return g; }
    let best = null, far = 9;
    for (const q of this.hides) if (!q.gone && y(q) && at(...q.c, q.kind === 'in' || q.kind === 'stall' ? 2.1 : 2.2, .95) && (q.kind !== 'stall' || this.before_(q, w))) { const d = hypot(q.c[0] - w.x, q.c[1] - w.v); if (d < far) { far = d; best = q; } }
    const hideOffer = best && {p: [best.c[0], Own.place.ys[w.f] + (w.y - Own.place.ys[w.f]) + (best.kind === 'in' || best.kind === 'stall' ? 1.2 : .8), best.c[1]], text: best.kind === 'stall' ? 'Hide in stall' : best.kind === 'in' ? 'Hide' : 'Get under', do: () => this.enter(best)};
    // Prioritize stall hiding cleanly above Flush / Open stall / Close stall so hiding in toilets works in 1 tap!
    if (hideOffer && (best.kind === 'stall' || this.hunted(w))) return hideOffer;
    const wash = Wash.offer(w, at); if (wash) return wash;
    { const co = typeof Coffee !== 'undefined' && Coffee.nightOffer?.(w, at); if (co) return co; }
    if (near && abs(this.at_(near, w.x, w.v)[1]) > .32) return {p: [near.o.x, near.y + 1.1, near.o.v], text: this.closed(near) ? 'Open' : 'Close', grip: true, do: () => this.press(near, w)};
    { const so = typeof Wash !== 'undefined' && Wash.nightStallOffer?.(w, at); if (so) return so; }
    return hideOffer;
  },
  /** On the side of the stall's door, and no wall in between. */
  before_(q, w) { const [a, b] = this.own(q.o, w.x, w.v), s = scaleOf(q.o); return b > .78 * s[2] && abs(a) < b * 1.1 && room(w.x, w.v, atan2(q.c[0] - w.x, q.c[1] - w.v), 3) > hypot(q.c[0] - w.x, q.c[1] - w.v) - .35; },
  /** Right before the gap of a door somebody hides behind. */
  door_(q) { return q.at || [q.x + sin(q.h) * .88, q.v + cos(q.h) * .88]; },
  standDesk(w) {
    if (!this.deskSit) return;
    this.deskSit = false; this.deskStillTime = 0;
    if (typeof Den !== 'undefined') Den.ride = null;
    if (typeof Desk !== 'undefined' && Desk.on && Desk.nightWork) Desk.close(true);
    if (this.deskOut && w) {
      w.x = this.deskOut[0]; w.v = this.deskOut[1];
      w.y = Own.place.ground(w.x, w.v, w.y + .2);
    }
    this.deskOut = null;
  },
  sitDesk(w) {
    const [mx, mv] = Lore.mine;
    let q = null;
    for (let r = .55; r < 1.8 && !q; r += .1) for (let i = 0; i < 16 && !q; i++) {
      const a = PI * 1.5 + (i % 2 ? 1 : -1) * i * .2, p = [mx + sin(a) * r, mv + cos(a) * r];
      if (!Own.place.hit(...p, .26, Own.ys[0] + .5)) q = p;
    }
    this.deskOut = q || [w.x, w.v];
    Object.assign(w, {x: mx, v: mv, h: -PI / 2, path: null, turnTo: undefined, go: 0});
    this.deskSit = true; this.deskStillTime = 0; this.blinkWarned = false; this.woke = false;
    if (this.lamp) this.light();
    this.lines = []; this.line = 0;
    if (typeof Desk !== 'undefined') Desk.open(true);
  },
  act() { const q = this.offer(); if (q) q.do(); return !!q; },
  jingle(x, v, k = 1) { if (!Night.c) return; const o = Night.from(x, v, .3); for (let i = 0; i < 6; i++) { const f = 3400 + 2600 * random(); Night.tone(o, f, f * .99, .16 + .12 * random(), .05 * k, {at: i * .045 + .03 * random(), type: 'triangle', soft: .001}); } },
  take() { this.has = true; if (typeof Bag !== 'undefined') Bag.take('key'); this.jingle(); if (Wash.stain()) { this.say(...(!this.knows ? ['One key. “Main Gate” is written on it.', .5] : ['This is it. This is the key.', .4]), 'Eww. What is this on it? It’s all over my hands.', .5, 'I have to wash my hands first.'); Haunt.next = min(Haunt.next, 20); return; } if (Wash.owed) { Wash.owed = Wash.tell = false; this.say('My key! I left it near the basin.', .6, 'Who brought it here?'); Haunt.next = max(min(Haunt.next, 30), 16); return; } this.say(...(!this.knows ? ['One key. “Main Gate” is written on it.', .5, 'How did it come here?'] : [this.cracks ? 'Got it.' : 'This is it. This is the key.', .5, this.plugged || Glass.dead ? 'Now the gate, fast.' : 'Now my charger.'])); Haunt.next = min(Haunt.next, 14); },
  /** What they came for. */
  take_() { this.plugged = true; if (typeof Desk !== 'undefined') Desk.clearPing(); if (typeof Bag !== 'undefined') Bag.take('charger'); document.body.classList.remove('low'); if (Night.c) { const o = Night.from(undefined, undefined, .2); Night.rush(o, 2600, 1500, .05, .28, {q: 3, soft: .002}); Night.tone(o, 160, 90, .07, .3, {soft: .002}); } this.say(...(this.knows ? ['Here it is.', .6, Glass.dead ? 'But the phone is dead already.' : this.has ? 'Now the gate, fast.' : 'Now the key.', ...(this.has ? [] : ['It should be here somewhere.'])] : ['Here it is.', .6, Glass.dead ? 'The phone is dead already. Leave it, go home.' : 'Okay. Home.'])); Haunt.next = min(Haunt.next, 11); },
  shake() {
    const n = this.shook = (this.shook || 0) + 1, w = Haunt.w; if (Night.c) { const o = Night.from(this.gate.x, this.gate.v, .8); for (let i = 0; i < 4; i++) setTimeout(() => this.link(1, w), i * 110); Night.tone(o, 120, 60, .3, .3); Night.rush(o, 900, 500, .25, .3, {q: 2, soft: .002}); } this.jolt = 1; Haunt.next = max(4, Haunt.next - 12); if (this.has) { this.dare = this.knows = true; this.lines = []; this.line = 0; this.say('First my charger.', 'Phone is at two percent.', .6, 'For one charger, what all I’m doing.'); return; } if (!this.knows) { this.know(); return; } if (this.lines.length || this.line > 0) return;
    if (n === 1) this.say('A chain too? Who puts a chain here at night?', .9, 'There must be a spare key. There is always one.'); else this.say(['It needs the key.', 'Shh. Somebody heard that.'][min(1, n - 2)]);
  },
  /** Without the charger the phone lasts no longer than this. Then there's nothing left that would save them from her. */
  unlock() { this.opening = true; if (!this.plugged) Glass.flat(); this.beat = .9; this.up = 0; Night.lock(this.gate.x, this.gate.v); this.say(1.2, 'Come on… come on…'); Haunt.grace = 0; Haunt.safe = 0; Haunt.trail = []; if (this.clock < 193) this.clock = 193; },

  // ---- Hiding ----
  /** Whether she sees them just now: nothing in between, and she is after them, or looks their way while she searches. In the dark she has to be closer. */
  spies(w) { const g = Haunt.her; if (!g || !/^(follow|crawl|climb|behind|seek|snap|dash)$/.test(g.state) || abs((g.y ?? w.y) - w.y) > 1.2) return false; const d = hypot(g.x - w.x, g.v - w.v), seek = g.state === 'seek'; if (d > (this.lamp ? 14 : seek ? 3.5 : 6) || seek && d > 2.5 && abs(ang(atan2(w.x - g.x, w.v - g.v) - g.h - PI)) > 1.3) return false; return Haunt.sees(w, g); },
  enter(q) {
    const w = Haunt.w, g = Haunt.her, saw = !!g && (this.spies(w) || this.eyed > 0); /* or a moment ago: she knows where they went */ this.eyed = 0; this.hide = q; q.tilt = undefined; if (q.kind === 'stall') { Sprint.look(0); q.tilt = 0; } this.back = [...q.out]; Object.assign(w, {x: q.x, v: q.v, h: q.h, path: null, turnTo: undefined, go: 0}); if (typeof Bag !== 'undefined' && Bag.held) Bag.equipPhone?.(); document.body.classList.remove('holstered'); document.body.classList.add('hiding'); document.body.dataset.hide = q.kind === 'stall' ? 'stall' : q.kind === 'in' ? (/steel|lock/.test(q.o.m) ? 'steel' : 'wood') : 'under'; this.rustle(); if (q.kind === 'stall') { Night.lock(q.x, q.v); const st = Own.place?.stalls?.find(s => s.o === q.o); if (st) { st.forcedClosed = true; Own.place.swing.set(st.o.id, 0); st.bar.off = false; } } if (this.lamp && !this.warned) { this.warned = true; this.lines = []; this.line = 0; this.say(.7, 'The light! Turn off the light.'); } this.search = this.seeks ? 9 + 16 * random() : 6;
    Haunt.chase = false; Shades.clear(); Kid.clear(); Still.clear(); if (g) { g.up = g.fw = undefined; g.ly = 0; g.over = 0; g.y = Own.place.ground(g.x, g.v, w.y + .1); if (!this.trek(g, saw) && !(saw && this.trek(g, saw, [this.back]))) Haunt.her = null; }
  },
  come(quiet) {
    const q = this.hide, w = Haunt.w; if (!q) return;
    if (q.kind === 'stall') { const st = Own.place?.stalls?.find(s => s.o === q.o); if (st) st.forcedClosed = false; }
    if (typeof Endings !== 'undefined' && Endings.sleep?.stage === 'drowsy') Endings.cancelSleep();
    this.hide = null;
    const baseY = Own.place ? Own.place.ys[q.f ?? w.f] ?? w.y : w.y;
    const okSpot = (x, v) => !Own.place?.hit || (!Own.place.hit(x, v, .26, baseY + .15) && !Own.place.hit(x, v, .22, baseY + .9));
    let ex = this.back[0], ev = this.back[1];
    if (!okSpot(ex, ev)) {
      let found = null;
      const fx = sin(q.h), fv = cos(q.h), ox = q.c ? q.c[0] : q.x, ov = q.c ? q.c[1] : q.v;
      for (const d of [.65, .85, 1.05, 1.25, 1.5]) {
        const tx = ox + fx * d, tv = ov + fv * d;
        if (okSpot(tx, tv)) { found = [tx, tv]; break; }
      }
      if (!found) {
        for (let r = .35; r <= 1.6 && !found; r += .25) {
          for (let i = 0; i < 12; i++) {
            const a = q.h + i * PI / 6, tx = ex + sin(a) * r, tv = ev + cos(a) * r;
            if (okSpot(tx, tv)) { found = [tx, tv]; break; }
          }
        }
      }
      if (found) [ex, ev] = found;
    }
    const ey = Own.place ? Own.place.ground(ex, ev, baseY + .35) : w.y;
    Object.assign(w, {x: ex, v: ev, y: ey, h: q.h, go: 0});
    document.body.classList.remove('hiding'); if (!quiet) this.rustle();
    const g = Haunt.her; if (!quiet && g?.state === 'seek' && hypot(g.x - w.x, g.v - w.v) < 6 && Haunt.sees(w, g)) Snap.begin(g, w, 2);
  },
  rustle() { if (!Night.c) return; const o = Night.from(undefined, undefined, .2); Night.rush(o, 700, 300, .30, .22, {q: .8, soft: .05}); Night.tone(o, 110, 60, .14, .22, {at: .2}); },
  /** Her way to where they hide. [knows]: she saw them get in, and comes to break it open (see pry); [p]: that way, if it is known. */
  trek(g, knows, p) { const q = this.hide, enclosed = q.kind === 'in' || q.kind === 'stall', w = Haunt.w, u = {f: w.f, y: w.y}, a = atan2(this.back[0] - q.x, this.back[1] - q.v), side = random() < .5 ? -1 : 1, by = knows || enclosed ? this.back : [this.back[0] + sin(a) * .42 + cos(a) * .12 * side, this.back[1] + cos(a) * .42 - sin(a) * .12 * side]; p ??= this.through(() => Own.walk(g.x, g.v, ...(roomAt(by) ? by : this.back), u)); if (!p?.length) return false; if (enclosed) p.push(this.door_(q)); Object.assign(g, {state: 'seek', stoop: undefined, trick: undefined, way: p, knows, age: 0, wait: 0, b: 0, b0: g.b || 0, gait: g.gait || 0, how: {b: 0, hair: 'back', bow: .35, go: 0, gait: 0}}); this.seeks++; return true; },
  /** Nobody was after them: she comes through anyway. */
  come_(w) { const h_ = this.of(...this.back); if (!Her.ready || !h_) return; const R = this.map(w.f, h_); for (let i = 0; i < 40; i++) { const h = random() * 6.28, d = 7 + 8 * random(), p = R.near(this.back[0] + sin(h) * d, this.back[1] + cos(h) * d, .5); if (!p || room(...this.back, atan2(p[0] - this.back[0], p[1] - this.back[1]), 20) > hypot(p[0] - this.back[0], p[1] - this.back[1]) - .5) continue; const g = {x: p[0], v: p[1], y: Own.place.ground(...p, w.y + .1), h: 0, b: 0, seen: 0, age: 0, fear: .3, how: {}}; if (!this.trek(g, false)) continue; const m = [p, ...g.way].reduce((t, z, i, k) => i ? t + hypot(z[0] - k[i - 1][0], z[1] - k[i - 1][1]) : 0, 0); if (m > 26) continue; g.h = atan2(g.way[0][0] - g.x, g.way[0][1] - g.v); g.h += PI; Haunt.her = g; Haunt.show(0, true); return; } },
  /** The light went on in there, or she saw it move: she comes back, also when she was on her way out already. */
  found(g, w) { if (g.stoop && (g.b || 0) > .6) { g.stoop.got ??= 0; return; } /* her head is down there already */ const q = this.hide, enclosed = q.kind === 'in' || q.kind === 'stall', p = this.through(() => Own.walk(g.x, g.v, ...this.back, {f: w.f, y: w.y})) || []; if (enclosed) p.push(this.door_(q)); Object.assign(g, {knows: true, gone: false, low: false, wait: 0, way: p, b0: g.b || 0, pry: 0}); g.how.hair = 'back'; },
  /** She knows they're in there. A cupboard: the handle, and a silence; then she breaks the door (splinter.js), and its two halves are torn away. A table: she bends over backwards until her head hangs under it. Only then she has them. True when that's done. */
  pry(dt, w, g, q) {
    const t = g.pry = (g.pry || 0) + dt, at = T => t >= T && t - dt < T, in_ = q.kind === 'in' || q.kind === 'stall', to = atan2(w.x - g.x, w.v - g.v), look = k => { w.h += ang(to + PI - w.h) * min(1, dt * k); }; g.how.go = max(0, (g.how.go || 0) - dt * 3); g.fear = 1; w.path = null; g.h += cl(ang(to + (in_ || t < .25 ? PI : 0) - g.h), -3.4 * dt, 3.4 * dt);
    if (in_) {
      const steel = q.kind === 'stall' || /steel|lock/.test(q.o.m), BLOWS = [1.95, 2.55], TEAR = [3.55, 3.90]; let raise = 0, reach = .4 * sm((t - .3) / .3) * (1 - sm((t - 1.15) / .3)); BLOWS.forEach((T, i) => { raise = max(raise, .8 * sm((t - T + .32) / .26) * (1 - sm((t - T) / .07))); reach = max(reach, [.35, .6][i] * sm((t - T) / .06) * (1 - sm((t - T - .12) / .3))); }); reach = max(reach, .86 * sm((t - 2.95) / .25) * (1 - sm((t - 3.55) / .16))); raise = max(raise, .75 * sm((t - 3.6) / .26)); this.jar = max(0, (this.jar || 0) - dt * 3.2);
      Object.assign(g.how, {hair: 'open', bow: mix(.35, -.02, sm(t / 1.2)), reach, raise, tip: .34 * sm((t - 2.6) / .7)}); if (at(.02)) { Night.heart(1); Splinter.begin(q, w, steel); } if (t > .6) look(3); Splinter.pull = sm((t - 3.1) / .45) + (t > 3.1 && t < 3.55 ? .05 * sin(t * 47) : 0);
      if (at(.62)) { this.jar = .3; Splinter.jolt = .35; Night.lock(q.x, q.v); } // the handle; and nothing, for a while
      BLOWS.forEach((T, i) => { if (!at(T)) return; this.jar = 1; if (q.kind === 'stall') { const st = Own.place.stalls.find(s => s.o === q.o); if (st) st.torn = true; } Splinter.hit(i + 1); Night.bash(q.x, q.v, .5 + .4 * i); if (i) Night[steel ? 'crash' : 'slam'](q.x, q.v); }); if (at(3.12)) { this.jar = .4; Night[steel ? 'scrape' : 'creak'](q.x, q.v); } // hands in the gap
      TEAR.forEach((T, i) => { if (!at(T)) return; this.jar = .8; Splinter.tear(i); Night[i || !steel ? 'slam' : 'crash'](q.x, q.v); if (!i) Night.drone(0); else if (steel) Night.crash(q.x, q.v); }); if (t < 4.75) return false;
    } else {
      const was = g.b || 0; g.b = g.how.b = sm((t - .35) / 1.35); if (floor(was * 8) !== floor(g.b * 8)) Night.crack(g.x, g.v, .8); g.how.hair = 'back'; g.how.bow = .35; g.how.tip = .3 * sm((t - 1.5) / .8); g.how.lift = .25 * sm((t - 1.6) / .7); if (at(1.9)) Night.heart(1); if (t > .5) look(3); if (t < 2.9) return false;
    }
    this.seize(w, g, q); return true;
  },
  /**
   * Under a table: she bends over backwards until her head hangs below the edge, and searches in there. In the dark she can't see them, she only feels that somebody
   * is near: her face goes past them, stops for a moment, and goes on. Whoever turns quickly or takes up the phone is heard: her head snaps round, and she listens.
   * Still at once: she goes on searching. Once more, and she has them. True when that's done.
   */
  stoop(dt, w, g, q) {
    const s = g.stoop, how = g.how, go = (k, to, v) => s[k] += (to - s[k]) * min(1, dt * v), at = Her.f && Her.W ? Her.W(Her.f.mid) : [g.x, 0, g.v], aim = -ang(atan2(w.x - at[0], w.v - at[2]) - g.h), was = s.b; s.t += dt; how.go = max(0, (how.go || 0) - dt * 3); how.hair = 'back';
    if (!q && s.got === undefined) s.up ??= 0; // they've come out
    const down = s.up === undefined && s.b > .55, to = atan2(w.x - g.x, w.v - g.v) + (s.got === undefined ? .28 * s.side : 0); if (s.up === undefined) g.h += cl(ang(to - g.h), -2.1 * dt, 2.1 * dt);
    // What they do in there: how fast they look round, and the phone in front of them
    { const h = w.h, p = this.tilt_ || 0, v = s.h === undefined || !dt ? 0 : hypot(ang(h - s.h), p - s.p) / dt; s.h = h; s.p = p; s.fuss = max(0, s.fuss + dt * (max(0, min(v, 9) - .9) + (document.body.classList.contains('raised') ? .6 : 0) - .25)); if (q?.kind === 'stall') s.fuss = max(0, (s.f0 ?? 0) + dt * (this.duck > .45 ? .5 : -.4)), s.f0 = s.fuss; /* behind a door only a face at the gap counts */ if (!down) s.fuss = s.f0 = 0; }
    if (s.got === undefined && s.fuss > .2) { s.fuss = 0; if (s.ear === undefined) { if (!s.seen++) { s.ear = 0; Night.crack(g.x, g.v, 1); Night.heart(1.1); } else s.got = 0; } else if (s.ear > (q?.kind === 'stall' ? 1.3 : .8)) s.got = 0; s.f0 = 0; }
    if (s.got !== undefined) { const t = s.got += dt; if (t - dt <= 0) { Night.sting(); Night.crack(g.x, g.v, 1); g.fear = 1; } s.b = min(1, s.b + dt * 2); go('turn', aim, 16); go('tip', q?.kind === 'stall' ? .36 * s.side : .3, 6); go('feel', 0, 6); s.lift = (q?.kind === 'stall' ? -.12 /* her eyes below the door */ : .25) * sm(t / .6); w.h += ang(atan2(g.x - w.x, g.v - w.v) - w.h) * min(1, dt * 5); }
    else if (s.up !== undefined) { const t = s.up += dt; s.b = min(s.b, 1 - sm((t - .7) / 1.5)); if (t > .7) go('turn', 0, 3); else if (s.from !== undefined) go('turn', s.from, 9); go('tip', 0, 3); go('feel', 0, 6); }
    else {
      s.b = sm((s.t - 1.2) / 3);
      if (s.ear !== undefined) { s.ear += dt; go('turn', aim, Haunt.calm ? 2 : 22); go('tip', .34 * s.side, Haunt.calm ? 2 : 3); go('feel', 0, 8); if (s.ear > 3.4) { s.ear = undefined; s.u = max(s.u, 3.6); } }
      else {
        if (s.b > .9) s.u += dt; const u = s.u, turn = u < 3 ? mix(.95 * s.side, aim + .38 * s.side, sm((u - .5) / 2.2)) : mix(aim + .38 * s.side, -.95 * s.side, sm((u - 3.9) / 1.9)); go('turn', turn, 5); go('tip', .22 * s.side * (sm((u - 2.4) / .8) - 1.7 * sm((u - 4) / 1.6)), 4);
        if (s.hand) { const f = sm((u - 4.2) / 1.5) * (1 - sm((u - 7.2) / .7)); if (f > .05 && floor(u * 1.6) !== floor((u - dt) * 1.6) && Night.c) Night.rush(Night.from(g.x, g.v, .3), 900, 400, .10, .10, {q: .8, soft: .03}); s.feel = f; }
        if (u > (s.hand ? 8 : 6.2)) { s.up = 0; s.way = Haunt.away(w); const e = s.way.at(-1), k = random(); if (e && k < .5) { s.from = cl(-ang(atan2(e[0] - at[0], e[1] - at[2]) - g.h), -1.3, 1.3); Night[random() < .5 ? 'creak' : 'thud'](e[0], e[1]); } else if (k < .85) s.trick = true; }
      }
    }
    if (floor(was * 8) !== floor(s.b * 8)) Night.crack(g.x, g.v, .7); g.b = how.b = s.b; how.bow = mix(s.bow, .35, min(1, s.t)); how.turn = s.turn * sm((s.b - .3) / .6); how.tip = s.tip; how.lift = s.lift || 0; how.feel = -s.feel * s.side; Haunt.show(0);
    if (s.got > .75) { Object.assign(how, {turn: 0, feel: 0}); g.stoop = undefined; if (q?.kind === 'stall') { this.found(g, w); return false; } if (q) this.seize(w, g, q); else Haunt.grab(w); return true; }
    if (s.up > 2.3) { how.turn = how.feel = 0; g.b = 0; g.stoop = undefined; const way = s.way || Haunt.away(w); if (s.trick && q) { let l = 0, a = [g.x, g.v], n = 0; for (; n < way.length && l < 2.4; n++) { l += hypot(way[n][0] - a[0], way[n][1] - a[1]); a = way[n]; } if (l > 5) { const z = way[n - 1], y = way[n - 2] || [g.x, g.v], m = (l - 3) / hypot(z[0] - y[0], z[1] - y[1]); way[n - 1] = [mix(z[0], y[0], m), mix(z[1], y[1], m)]; } if (n) { g.trick = 4 + 4 * random(); g.wait = 0; g.age = .2; g.way = way.slice(0, n); return false; } } return this.off(g, way); }
    return false;
  },
  /** Away again. True when she's gone at once. */
  off(g, way) { g.trick = undefined; g.gone = true; g.how.hair = 'back'; g.wait = 0; g.age = .2; g.way = way; if (way.length) return false; Haunt.leave(1.1); return true; },
  /** From where they sit: the eyes stay in there until it's dark. */
  seize(w, g, q) {
    const out = [...this.back], d = hypot(g.x - w.x, g.v - w.v), under = q.kind !== 'in' && q.kind !== 'stall', h = w.h, pitch = this.eyes(q.tilt).pitch; this.back = [w.x, w.v]; this.come(true); w.h = h; document.body.classList.add('pried'); if (!under) { q.gone = true; /* a cubicle's door is off its hinges, see st.torn */ if (q.kind === 'in') Wreck.cupboard(q.o); } const pose = {...g.how}, y = g.y, H = g.h; Haunt.grab(w); Den.ride = {y: q.y, pitch, roll: 0, fov: 62}; Den.s.seat = out; const a = atan2(g.x - w.x, g.v - w.v);
    if (under) { Object.assign(g, {under: {d, lift: pose.lift || 0}, b: 1, y, h: H, x: w.x - sin(H) * d, v: w.v - cos(H) * d}); g.how = {...pose, b: 1}; Haunt.show(0); } else { g.off = d; g.h = H; g.from = {raise: 0, tip: 0, bow: 0, reach: 0, ...pose}; g.how = pose; Haunt.show(0); }
  },
  /** Upright, slowly, from door to door. (Her heading is that of her back: upright she's turned round, see behind in haunt.js.) She stops before them, and listens. */
  seek(dt, w) {
    const g = Haunt.her, q = this.hide, enclosed = !!q && (q.kind === 'in' || q.kind === 'stall'), d = hypot(g.x - w.x, g.v - w.v); g.age += dt; g.b0 = max(0, g.b0 - dt / 1.2); g.how.b = g.b0; g.fear = cl(1.3 - d / 9, .25, 1); if ((Haunt.beat -= dt) <= 0) { Haunt.beat = cl(d / 6, .5, 1.3); if (d < 8) Night.heart(cl(1.1 - d / 9, .2, .9)); }
    if (q && this.lamp && Haunt.torch > .4 && (q.kind === 'stall' ? d < 7.5 && (l => room(...this.door_(q), atan2(g.x - this.door_(q)[0], g.v - this.door_(q)[1]), l) > l - .4)(hypot(g.x - this.door_(q)[0], g.v - this.door_(q)[1])) : d < 5.5)) { g.lit = (g.lit || 0) + dt * (1 + this.duck); /* it shines out under a cubicle's door */ if (g.lit > .9 && !g.knows) { Night.sting(); this.found(g, w); } }
    if (g.knows && !q && Haunt.phaseStep(dt, w, g, d)) return;
    if (this.barred(dt, w)) return; const dark = this.unseen(w);
    if (!q && !g.gone && !dark && d < (this.lamp ? 10 : 4.5) && abs(ang(atan2(w.x - g.x, w.v - g.v) - g.h - PI)) < 1.25 && Haunt.sees(w, g)) { g.saw = (g.saw || 0) + dt * (d < 4 ? 2 : 1); if (g.saw > .9) { Night.sting(); Snap.begin(g, w); return; } } else g.saw = max(0, (g.saw || 0) - dt);
    const t = g.way[0], quick = g.knows ? 2.3 : 1.05;
    if (t && !g.wait) { const a = atan2(t[0] - g.x, t[1] - g.v), l = hypot(t[0] - g.x, t[1] - g.v); const to = a + (g.b0 > .35 ? 0 : PI); g.h += cl(ang(to - g.h), -3.4 * dt, 3.4 * dt); const v = quick * max(.1, cos(ang(to - g.h))) * dt * min(1, g.age); g.x += sin(a) * min(v, l); g.v += cos(a) * min(v, l); if (l < .06 || v >= l) g.way.shift(); const was = g.gait; g.gait += v / 1.15; if (floor(was * 2) !== floor(g.gait * 2)) Night.patter(g.x, g.v, 0, 1.3); g.how.go = min(1, (g.how.go || 0) + dt * 2); g.y += (Haunt.floorY(g.x, g.v, {y: g.y}) - g.y) * min(1, dt * 12); }
    else if (!g.gone && g.knows && q) { if (this.pry(dt, w, g, q)) return; }
    else if (g.trick && q) { g.how.go = max(0, g.how.go - dt * 3); if ((g.trick -= dt) <= 0 && this.off(g, Haunt.away(w))) return; } // she hasn't really gone
    else if (g.stoop) { if (this.stoop(dt, w, g, q)) return; }
    else if (!g.gone) { // before them
      g.how.go = max(0, g.how.go - dt * 3); const to = q ? atan2(w.x - g.x, w.v - g.v) + PI : g.h; g.h += q ? cl(ang(to - g.h), -2.1 * dt, 2.1 * dt) : .75 * sin(g.wait * 1.5) * dt; if (!g.wait) { Night.heart(.8); if (enclosed) g.how.hair = 'open'; g.stay = g.knows ? .7 : 3.2 + 2.6 * random(); g.low = !g.knows && !Haunt.calm && (q?.kind === 'under' || q?.kind === 'stall') && random() < .35; } g.wait += dt; const k = sm(g.wait / 1.8); g.how.bow = mix(.35, q?.kind === 'under' ? .95 : -.02, k); g.how.tip = (enclosed ? .30 : .42) * sm((g.wait - 1) / 1.6); if (g.low && g.wait > 1.6) g.stoop = {t: 0, u: 0, b: 0, side: random() < .5 ? -1 : 1, turn: 0, tip: g.how.tip, feel: 0, hand: random() < .5, fuss: 0, seen: 0, bow: g.how.bow};
      if (g.knows && g.wait > g.stay) { Haunt.grab(w); return; }
      if (!g.knows && g.wait > g.stay) { g.gone = true; g.how.hair = 'back'; g.wait = 0; g.age = .2; g.way = Haunt.away(w); if (!g.way.length) { Haunt.leave(1.1); return; } }
    } else { Haunt.leave(d < 7 ? 1 : .4); this.search = 40 + 45 * random(); return; }
    g.how.gait = g.gait; if (g.how.go && t) g.how.bow += (.35 - g.how.bow) * min(1, dt * 2); if (!q && Haunt.reach_(w, d, dark ? .75 : 1.3)) return;
    for (const z of Own.place.doors) if (!z.shut && !z.open && abs(z.y - g.y) < 1 && hypot(z.o.x - g.x, z.o.v - g.v) < 1.5) { const n = Own.place.swing.get(z.o.id); z.side ??= 1; if (!n) Night.creak(z.o.x, z.o.v, .8); Own.place.swing.set(z.o.id, min(1, n + dt * 3.4)); } Haunt.show(dt);
  },

  // ---- To be seen ----
  /** How far they have bent down in a cubicle, 0 … 1. Looking down does it, looking up again lets them stand. */
  duck: 0,
  bend(dt) { const q = this.hide, in_ = q?.kind === 'stall'; this.duck = in_ ? this.duck + cl((Haunt.her?.pry > 0 ? 0 : sm(((this.tilt_ ?? 0) - (q.tilt ?? 0) - .16) / .42)) - this.duck, -2.2 * dt, 1.5 * dt) : 0; if (in_ && Haunt.her?.pry > 0) Sprint.look(q.tilt ?? 0, min(1, dt * 5)); document.body.classList.toggle('ducked', this.duck > .3); },
  /** Their eyes in there: from the door's slits, or from under the top. In a cubicle: before the door, or, bent down, at the gap below it. */
  eyes(tilt) { const q = this.hide; if (!q) return null; q.tilt ??= tilt; this.tilt_ = tilt; if (q.kind === 'stall') { const k = sm(this.duck), r = tilt - q.tilt, z = mix(-.24 * (1 - sm((Haunt.her?.pry || 0) / 1.2)), .10, k); return {x: q.x + sin(q.h) * z, y: mix(q.y, .135, k), v: q.v + cos(q.h) * z, pitch: cl(mix(.02, .14, z / -.24 * (1 - k)) + r, -.42, .42) * (1 - k) + .62 * sin(PI * k) + k * (cl((r - .8) * .35, -.12, .12) + (innerHeight > innerWidth ? .14 : 0) /* upright phones: above the buttons */) + (Haunt.calm ? 0 : .022 * (this.jar || 0) * sin(this.t * 58))}; } return {x: q.x, y: q.y, v: q.v, pitch: cl(.02 + tilt - q.tilt, -.42, .42) + (Haunt.calm ? 0 : .022 * (this.jar || 0) * sin(this.t * 58))}; },
  draw(r) {
    if (Haunt.view === 'eyes') Stare.draw(r); if (!this.on) return; const w = Haunt.w; if (Haunt.view === 'eyes') { Offering.draw(r); Dawn.draw(r); Photos.draw(r); Wash.draw(r); Pal.draw(r); if (w.f === 0) Lore.drawNote?.(r, w, true); r.rise = 0; if (w.f === 0 && this.near(w, this.gate.x, this.gate.v, 40)) this.chain(r); const c = this.plug; if (c && !this.plugged && !(typeof Sprint !== 'undefined' && Sprint.dropped.item?.id === 'charger') && c.f === w.f && this.near(w, c.x, c.v, 14)) this.white(r, c); }
    this.jolt = max(0, (this.jolt || 0) - 1 / 40); const k = this.key; if (k && !this.has && !(typeof Sprint !== 'undefined' && Sprint.dropped.item?.id === 'key') && Haunt.view === 'eyes' && k.f === w.f) this.gold(r, k); if (Haunt.view === 'eyes') for (const q of this.fakes) if (q.f === w.f && this.near(w, q.x, q.v, 14)) this.gold(r, q); if (Haunt.view === 'eyes') Blood.prints(r, this.prints.filter(q => q.f === w.f && hypot(q.x - w.x, q.v - w.v) < 22)); r.rise = w.y;
  },
  /** Around the last bar of the small gate and the pillar beside it, with a lock on it. While it's being pulled off it slides down. */
  chain(r) {
    const k = this.chained, g = this.gate, u = this.up; if (k <= 0 && !this.free) return; r.rise = 0; const o = g.o, at = (x, y, z) => { const p = local(o, x, z); return [p[0], y, p[1]]; }, IRON = [.36, .35, .34], RUST = [.40, .25, .16], j = Haunt.calm ? 0 : (this.jolt || 0) * .02 * sin(this.t * 70), link = (a, b, i) => { const m = a.map((q, n) => (q + b[n]) / 2), d = b.map((q, n) => q - a[n]), l = hypot(...d) || 1, s = i % 2 ? [0, .016, 0] : [d[2] / l * .016, 0, -d[0] / l * .016]; for (const z of [-1, 1]) r.bar(a.map((q, n) => mix(q, m[n], .12) + s[n] * z), b.map((q, n) => mix(q, m[n], .12) + s[n] * z), .0068, i % 3 ? IRON : RUST); };
    if (this.free) { let was = null; for (let i = 0; i < 26; i++) { const a = i * .9, q = at(3.5 + .13 * cos(a) + .02 * sin(i * 2.7), .012 + .008 * (i % 3), -.22 + .11 * sin(a)); if (was) link(was, q, i); was = q; } return; }
    const loops = [1.06, 1.17, 1.27], N = 12; loops.forEach((y0, n) => { if (k * 3 < n) return; const y = y0 - .55 * max(0, u - .33 * (2 - n) + .1) ** 2 * 3; if (y < .1) return; let was = null; for (let i = 0; i <= N; i++) { const s = i / N, a = s * 2 * PI, q = at(3.40 + .115 * cos(a) + j * sin(a), y - .05 * sin(a * .5) + .02 * sin(a + n), -.045 - .065 * sin(a) * (sin(a) > 0 ? 1.6 : 1)); if (was) link(was, q, i + n); was = q; } });
    if (k > .3) { let was = null; for (let i = 0; i <= 7; i++) { const q = at(3.44 + .012 * sin(i * 1.7) + j, 1.10 - i * .034 * k, -.16); if (was) link(was, q, i); was = q; } }
    if (k === 1) { const y = .80 - .10 * u, a = o.r * RAD, m = at(3.44 + j * 1.6, y, -.175); r.cube(m[0], y - .075, m[2], .082, .085, .036, a, [.66, .50, .20]); r.cube(...at(3.44 + j * 1.6, y - .042, -.195), .014, .022, .004, a, [.05, .04, .03]); const p = [-1, 1].map(s => at(3.44 + s * .024 + j * 1.6, y + .008, -.175)), q = [-1, 1].map(s => at(3.44 + s * .024 + j * 1.6, y + .052, -.175)), t = at(3.44 + j * 1.6, y + .072, -.175); for (const [c, d] of [[p[0], q[0]], [q[0], t], [t, q[1]], [q[1], p[1]]]) r.bar(c, d, .006, [.62, .62, .62]); }
  },
  /** The charger: a white plug and its cable, neatly rolled up. */
  white(r, c) {
    r.rise = 0; const a = c.h, W = [.93, .93, .90], at = (x, y, z) => [c.x + x * cos(a) + z * sin(a), c.y + y, c.v - x * sin(a) + z * cos(a)]; { const p = at(-.075, 0, 0); r.cube(p[0], c.y, p[2], .048, .030, .056, a, W); for (const s of [-1, 1]) r.bar(at(-.075 + s * .010, .015, .028), at(-.075 + s * .010, .015, .046), .0030, [.75, .74, .70]); }
    let was = at(-.075, .012, -.028); for (let i = 0; i <= 40; i++) { const u = i / 40, z = u * 3.2 * 2 * PI, l = .050 - .004 * sin(z * .5), q = at(.030 + l * cos(z + 2.6), .004 + .0045 * floor(z / 6.283), l * 1.15 * sin(z + 2.6)); r.bar(was, q, .0030, W); was = q; } const e = at(.10, .005, .055); r.bar(was, e, .0030, W); r.bar(e, at(.122, .005, .064), .0052, W);
    const lit = Haunt.calm ? 1 : .55 + .45 * sin(this.t * 2.2); r.orb(...at(-.075, .032, -.012), .0032, .0024, [.25 * lit, 1.5 * lit, .45 * lit]);
  },
  /** The key itself, as large as a door key is, and the spark on it when the torch goes over it. */
  gold(r, k) {
    r.rise = 0; const G = [.98, .70, .20], S = 1.3, a = k.h, f = k.hang ? [0, -1, 0] : [sin(a), 0, cos(a)], s = k.hang ? [cos(a), 0, -sin(a)] : [cos(a), 0, -sin(a)], at = (p, q) => [0, 1, 2].map(i => [k.x, k.y + (k.hang ? 0 : .005), k.v][i] + (f[i] * p + s[i] * q) * S), R = .0125; let was = at(-R * 2, 0);
    for (let i = 1; i <= 10; i++) { const u = i / 10 * 2 * PI, p = at(-R - R * cos(u), R * sin(u)); r.bar(was, p, .0032 * S, G); was = p; } r.bar(at(0, 0), at(.052, 0), .0034 * S, G); for (const [p, l] of [[.036, .012], [.044, .009], [.050, .013]]) r.bar(at(p, 0), at(p, l), .0026 * S, G);
    const e = Haunt.beamAt, d = [k.x - e[0], k.y - e[1], -k.v - e[2]], l = hypot(...d) || 1, on = (Glass.dead ? 0 : Haunt.torch) * sm((d.reduce((t, q, i) => t + q / l * Haunt.beam[i], 0) - .90) / .06) * sm((5 + 1.5 * Gust.level - l) / 2) + (Glass.dead ? .6 * sm((3.4 - l) / 1.4) : 0); if (on < .05) return;
    const w = Haunt.w; if (!(k.seen > this.t - .25)) { if (room(w.x, w.v, atan2(k.x - w.x, k.v - w.v), l) < hypot(k.x - w.x, k.v - w.v) - .75) return; k.seen = this.t; } const p = (.16 + .84 * (Haunt.calm ? .5 : max(0, sin(this.t * 2.1)) ** 10)) * on, z = (.010 + .0085 * l) * p, lamp = Her.light(r.gl), c = [1.3 * p, .98 * p, .42 * p], m = [k.x, k.y + .014, k.v], q = [cos(w.h) * z, 0, -sin(w.h) * z]; r.bar(m.map((t, i) => t - q[i]), m.map((t, i) => t + q[i]), .0012 * l * p, c, .0012 * l * p, lamp); r.bar([m[0], m[1] - z * 1.3, m[2]], [m[0], m[1] + z * 1.3, m[2]], .0012 * l * p, c, .0012 * l * p, lamp);
  },
};
const roomAt = p => roomFor(p[0], p[1], .3);
Haunt.seek = function (dt, w) { Trap.seek(dt, w); };
/** She has seen them: she turns her back, and then she bends. */
