'use strict';
// Whoever flies out of their body (eyes.js, meditate.js) gets through every wall, also into rooms that were never built. There the one who made the game talks to them, in writing only.
//   One line comes soon after they are in, another one if they stay, never the same twice until all have been there. New lines only have to be put into the lists.
//   And one room is not empty at all: the last one in the boys' hostel. On its wall hangs the board of hostel.js, here without its faces (see [Omen]).
//   Any: wherever nothing is built. Girls: their whole hostel, also what is built of it. Again: only for those who go back there.
const Nowhere = {
  ANY: [
    'The power of the universe in the palm of your hand. And you choose to come here.',
    'The developer is not God. He can’t create everything.',
    'This room was next on the list. Then the AI tokens ran out.',
    'The tokens are over. Want to buy me some? Then I can build this room.',
    'Buy me tokens and I’ll put a chair here. For more tokens, a fan.',
    'I asked the AI to build this room. It said “Great idea!” and stopped.',
    'The door is locked for a reason. The reason is that I didn’t build the room.',
    'This room is 90% done. Only the room is missing.',
    'You found the secret room. The secret is that there is no room.',
    'You can fly anywhere. Anywhere! And you picked a storeroom with nothing in it.',
    'Coming soon. I said the same thing last month.',
    'I spent three days on the grass outside. You didn’t even look at it.',
    'It’s not a bug. It’s a room with no budget.',
    'Please imagine a bed here. And a table. Thank you, that saved me two days.',
    'If you don’t tell anybody about this room, I won’t tell anybody you came.',
    'Loading… No, I’m joking. Nothing is loading.',
    'Monks practise for forty years to do this. You used it to look behind a door.',
    'Ten out of ten for the flying. Zero for where you went.',
    'Breathe in. Breathe out. Now go back outside.',
  ],
  /** By how well the game runs here. {PC}: what they play on. */
  LOW: [
    'I could build this room too. But look at your potato {PC}, it’s already sweating.',
    'A whole campus is running on your potato {PC}. Be happy. Don’t ask for one more room.',
    'Graphics on Low, and you expect furniture?',
  ],
  HIGH: [
    'Graphics on High, and this is what you’re looking at. Nothing, in full quality.',
    'Your graphics card says thank you. This is the easiest room in the game.',
  ],
  GIRLS: [
    'You left your body, flew across the whole campus, and came to the girls’ hostel. Really?',
    'It took you five breaths to find inner peace, and five seconds to lose it.',
    'I knew somebody would come here. That’s why I didn’t build it.',
    'Nobody is here. They heard you were meditating.',
    'The warden can’t see you. I can.',
    'Your mother thinks you’re meditating.',
    'Name, time, reason for visit. I’m waiting for the reason.',
    'Close your eyes. Oh wait, they are already closed. That makes it worse.',
    'There is a cricket ground outside. There is a sky. There are stars. But no.',
    'What did you think you would find? There isn’t even a fan.',
    'The boys’ hostel is just as empty, and there nobody asks questions.',
  ],
  AGAIN: [
    'You came back. I didn’t build anything in the last two minutes.',
    'Again? It’s still empty. I’m still watching.',
    'If you come one more time, you pay the hostel fee.',
    'Third eye open, and this is all you use it for.',
  ],
  BOYS: [
    'A boys’ hostel room with nothing in it. So this is the clean one.',
    'No bed, no light, no fan. Somebody still paid the fees for it.',
  ],
  STAFF: [
    'This is somebody’s house. You could have knocked.',
    'Whoever lives here is at work. You should try that too.',
  ],

  el: null, here: '', now: '', stay: 0, rest: 0, left: 0, visits: 0, away: 99, t: 0, bags: {},
  /** What is nowhere at this place of the campus: '', 'girls', 'boys', 'staff' or 'any'. */
  place([x, y, v]) {
    const L = Own.L; if (this.of !== L) { this.of = L; this.houses = L.objects.filter(o => /^(hostelwing|hostelfront|hostelback|staffquarter)$/.test(o.m)).map(o => { const r = o.r * RAD, [w, d, h] = {hostelwing: [6.5 + (o.o?.long || 0) / 2, 8.5, 7], hostelfront: [5.9, 6.6, 3.5], hostelback: [5.6, 9.6, 3.5], staffquarter: [3.8, 8.7, 6.4]}[o.m], k = scaleOf(o); return {m: o.m, x: o.x, v: o.v, s: sin(r), c: cos(r), w: w * k[0], d: d * k[2], h: h * k[1], front: o}; }); const g = L.objects.find(o => o.m === 'hostelfront' && o.o?.girls); for (const q of this.houses) q.girls = !!g && hypot(q.x - g.x, q.v - g.v) < 32; }
    for (const q of this.houses) { const a = x - q.x, b = v - q.v; if (y < 0 || y > q.h || abs(a * q.c - b * q.s) > q.w || abs(a * q.s + b * q.c) > q.d) continue; if (q.girls) return 'girls'; if (q.m === 'staffquarter') return 'staff'; return q.m === 'hostelwing' && (y > 3.6 || !Own.place.indoors(x, v, .6)) ? 'boys' : ''; }
    if (!Own.place.indoors(x, v, y)) return ''; const f = Own.place.floorAt(y), r = Own.roomAt({x, v, f, y}); if (!r?.set || r.set.size < 80) return ''; // a shaft isn't a room
    return (r.bare ??= !L.objects.some(o => o.f === f && r.set.has(floor(o.x / .25) + ',' + floor(o.v / .25)))) ? 'any' : '';
  },
  /** The next one of a list: all of them once, in another order each time. */
  draw(k, l) { const b = this.bags[k]?.length ? this.bags[k] : this.bags[k] = l.map((_, i) => i).sort(() => random() - .5); return l[b.pop()]; },
  pick(h) {
    if (h === 'girls') return this.visits > 1 && !this.said ? this.draw('again', this.AGAIN) : this.draw('girls', this.GIRLS);
    const own = {boys: this.BOYS, staff: this.STAFF}[h]; if (own && !this.said && random() < .6) return this.draw(h, own); const low = Gfx.bootQuality === 'low', k = low ? 'low' : Gfx.bootQuality === 'high' ? 'high' : '';
    if (!this.first) { this.first = true; const b = this.bags.any = this.ANY.map((_, i) => i).sort(() => random() - .5); b.push(...b.splice(b.indexOf(0), 1)); } /* the best one comes first */ else if (k && random() < .2) return this.draw(k, low ? this.LOW : this.HIGH).replace('{PC}', Touch.on ? 'phone' : 'PC');
    return this.draw('any', this.ANY);
  },
  /** [me]: they say it to themselves. */
  show(s, me) { const e = this.el; if (s) { e.textContent = s; if (me) e.prepend(Object.assign(document.createElement('b'), {textContent: 'Me'})); this.left = 2.6 + s.length * .062; } e.classList.toggle('on', !!s); this.now = s; },
  /** Each frame while their eyes are shut. */
  tick(dt) {
    if (!this.el) { const st = document.createElement('style'); st.textContent = `#nowhere{position:absolute;left:50%;bottom:calc(7vh + 62px);translate:-50% 0;width:max-content;max-width:min(640px,86vw);text-align:center;text-wrap:balance;font:500 21px/1.4 Hind,"Segoe UI",sans-serif;color:#f6efe2;paint-order:stroke fill;-webkit-text-stroke:4px #0a0908;opacity:0;pointer-events:none;transition:opacity .8s ease}#nowhere.on{opacity:1}#nowhere b{font-weight:700;margin-right:.5em}@media(max-width:700px),(max-height:480px){#nowhere{font-size:18px}}`; document.head.append(st); this.el = Object.assign(document.createElement('div'), {id: 'nowhere'}); this.el.setAttribute('role', 'status'); Eyes.box.append(this.el); }
    const free = Med.out > .9 && !Med.bang && !Med.dead && !Med.ends && !Med.lost; this.rest = max(0, this.rest - dt); this.away += dt;
    if (this.now && ((this.left -= dt) < 0 || !free)) { this.show(''); this.rest = 5; }
    Omen.tick(dt, free); if (!free || Omen.near) { this.here = ''; this.stay = 0; return; } if ((this.t -= dt) > 0) return; const step = .3; this.t = step;
    const h = Med.pos[1] > 30 ? '' : this.place(Med.out_(Med.pos)); if (!h) { this.here = ''; this.stay = 0; return; }
    if (h !== this.here) { this.here = h; this.stay = 0; if (h === 'girls') { if (this.away > 8) { this.visits++; this.said = 0; } } else this.said = 0; } if (h === 'girls') this.away = 0; this.stay += step;
    if (this.now || this.rest || this.stay < .8) return; this.show(this.pick(h)); this.said = (this.said || 0) + 1; // somebody who only flies through a wall hears nothing
  },
};

// The last room of the boys' hostel, seen in the flight: the board that hangs there (hostel.js, [Hostel.board]) in the same place, but grown over the whole wall. Where the faces are there is only a dot each,
//   and a thread from every dot to the one in the middle. It comes bit by bit while they are in the room: dots, threads, then the writing. Whoever goes there on foot finds the faces. Not in a tour and not after the last day.
const Omen = {
  /** The board in metres, and in its own measures (1280 x 626) the dots and the one they all lead to. */
  W: 4.5, H: 2.2, DOTS: [[70, 62], [215, 40], [405, 52], [575, 74], [62, 300], [200, 362], [610, 340]], MID: [368, 226],
  /** What is written: text, middle and top, height of a letter and how far to the next, when it comes, how thick. Large enough to be read from the door. */
  TEXT: [['LATE', 975, 34, 92, 86, 2.6, .0155], ['NIGHT', 975, 152, 92, 86, 2.85, .0155], ['RITUAL', 975, 270, 92, 86, 3.15, .0155], ['SHE IS STILL', 640, 412, 84, 86, 3.9, .0165], ['UNDER OUR CONTROL', 640, 522, 84, 72, 4.6, .0165]],
  SAYS: ['What is this room?', 'She? Who is she?', 'I need to go there. The last door in the boys’ hostel.'],
  KNOWN: ['I know this room.', 'She is under whose control?', 'I have to go back there.'],
  /** The letters as strokes of a marker, each in a box of 1 x 1 (y downwards). */
  ABC: {
    A: [[0, 1, .46, 0, .96, 1], [.2, .66, .8, .62]], C: [[.95, .16, .6, 0, .2, .14, .04, .52, .2, .88, .6, 1, .96, .84]], D: [[.08, 0, .1, 1], [.02, .03, .6, .12, .94, .5, .62, .9, .04, 1]], E: [[.92, .02, .08, 0, .1, 1, .96, .97], [.1, .5, .74, .47]], G: [[.92, .16, .56, 0, .16, .18, .04, .55, .22, .9, .6, 1, .92, .86, .92, .55, .58, .56]],
    H: [[.06, 0, .08, 1], [.92, 0, .9, 1], [.08, .52, .9, .47]], I: [[.5, 0, .48, 1]], L: [[.1, 0, .08, 1, .9, .97]], N: [[.06, 1, .08, 0, .9, 1, .92, 0]], O: [[.5, 0, .12, .2, .04, .56, .24, .92, .56, 1, .88, .78, .96, .4, .78, .08, .5, 0]], R: [[.08, 1, .1, .02, .66, .04, .9, .26, .66, .5, .1, .54], [.42, .52, .94, 1]],
    S: [[.9, .14, .52, 0, .14, .14, .16, .38, .8, .58, .9, .82, .52, 1, .06, .86]], T: [[0, .04, 1, 0], [.52, .02, .48, 1]], U: [[.06, 0, .08, .7, .34, 1, .7, .96, .92, .66, .92, 0]], 0: [[.5, 0, .14, .22, .08, .6, .3, .95, .62, .98, .9, .66, .88, .24, .5, 0]], 4: [[.7, 1, .68, 0, .04, .68, .98, .64]], ':': [[.5, .28, .5, .36], [.5, .72, .5, .80]],
  },
  near: false, k: 0, said: 0, wait: 0, gone: 0, over: false,
  get there() { const q = Med.out_(Med.pos); return Hostel.built && !Eyes.day && q[1] > .3 && q[1] < 3.7 && Hostel.within({x: q[0], v: q[2], f: 0}); },
  tick(dt, free) {
    const was = this.near; this.near = free && this.there; if (!this.near) { if (was) this.wait = 2; if ((this.gone += dt) > 40) { this.said = 0; this.over = false; } this.k = max(0, this.k - dt * 1.4); return; } this.gone = 0; this.k = min(7, this.k + dt); if (Med.world?.crew.length) Med.world.crew = Med.world.crew.filter(c => !Hostel.within({x: c.x, v: c.v, f: 0})); // nobody stands before the board
    if (!was && Nowhere.now) Nowhere.show(''); if (this.over || Nowhere.now) { this.wait = .9; return; } if ((this.wait -= dt) > 0 || this.k < [1.2, 6, 0][this.said]) return; // the second one only when it's all written
    Nowhere.show((this.said ? this.list : this.list = Hostel.seen ? this.KNOWN : this.SAYS)[this.said], true); this.over = ++this.said > 2;
  },
  at(x, y) { const m = this.W / 1280; return [(x - 640) * m, this.H / 2 - y * m]; },
  /** Every stroke there is, in the order in which they come: [from, to, when, thickness], in metres from the middle of the board. */
  get strokes() {
    if (this.all) return this.all; const out = [], at = (x, y) => this.at(x, y), luck = n => Photos.luck(n) - .5; let n = 0;
    this.DOTS.forEach(([x, y], i) => out.push([at(x, y), at(...this.MID), 1.1 + i * .22, .007]));
    for (const [text, X, Y, size, step, when, thick] of this.TEXT) { let x = X - (text.length - .26) * step / 2, t = when; for (const c of text) { const dy = luck(++n) * size * .12, dx = luck(n + .3) * size * .05; for (const l of this.ABC[c] || []) for (let i = 0; i < l.length - 2; i += 2) out.push([at(x + dx + l[i] * step * .74, Y + dy + l[i + 1] * size), at(x + dx + l[i + 2] * step * .74, Y + dy + l[i + 3] * size), t, thick]); x += step; t += .055; } } return this.all = out;
  },
  draw(r) {
    if (this.k <= 0) return; const [bx, by, bv] = Hostel.BOARD, T = Hostel.T, c = Math.cos(T), s = Math.sin(T), y = Own.place.ground(bx + c * .5, bv - s * .5, .8) + by, P = ([a, b], off = .02) => [bx + s * a + c * off, y + b, bv + c * a - s * off], ink = [.95, .93, .88], W = this.W, H = this.H, k = this.k;
    for (const q of [-1, 1]) { const u = P([0, q * (H / 2 + .02) - .025], 0); r.cube(u[0], u[1], u[2], .05, .05, W + .12, T, ink); const z = P([q * (W / 2 + .03), -H / 2], 0); r.cube(z[0], z[1], z[2], .05, H, .06, T, ink); }
    this.DOTS.forEach((d, i) => { const g = Med.sm((k - i * .14) / .3) * .055; if (g > .004) { const a = P(this.at(...d)); r.orb(...a, g, g, ink); } }); { const g = Med.sm((k - 2.5) / .5) * .095, a = P(this.at(...this.MID)); if (g > .004) r.orb(...a, g, g, ink); }
    for (const [a, b, t, w] of this.strokes) { const g = Math.min(1, (k - t) / (w < .01 ? .9 : .12)); if (g > 0) r.bar(P(a), P([a[0] + (b[0] - a[0]) * g, a[1] + (b[1] - a[1]) * g]), w, ink); }
  },
};
