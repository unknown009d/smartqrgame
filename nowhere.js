'use strict';
// Whoever flies out of their body (eyes.js, meditate.js) gets through every wall, also into rooms that were never built. There the one who made the game talks to them, in writing only.
//   One line comes soon after they are in, another one if they stay, never the same twice until all have been there. New lines only have to be put into the lists.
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
  show(s) { const e = this.el; if (s) { e.textContent = s; this.left = 2.6 + s.length * .062; } e.classList.toggle('on', !!s); this.now = s; },
  /** Each frame while their eyes are shut. */
  tick(dt) {
    if (!this.el) { const st = document.createElement('style'); st.textContent = `#nowhere{position:absolute;left:50%;bottom:calc(7vh + 62px);translate:-50% 0;width:max-content;max-width:min(640px,86vw);text-align:center;text-wrap:balance;font:500 21px/1.4 Hind,"Segoe UI",sans-serif;color:#f6efe2;paint-order:stroke fill;-webkit-text-stroke:4px #0a0908;opacity:0;pointer-events:none;transition:opacity .8s ease}#nowhere.on{opacity:1}@media(max-width:700px),(max-height:480px){#nowhere{font-size:18px}}`; document.head.append(st); this.el = Object.assign(document.createElement('div'), {id: 'nowhere'}); this.el.setAttribute('role', 'status'); Eyes.box.append(this.el); }
    const free = Med.out > .9 && !Med.bang && !Med.dead && !Med.ends && !Med.lost; this.rest = max(0, this.rest - dt); this.away += dt;
    if (this.now && ((this.left -= dt) < 0 || !free)) { this.show(''); this.rest = 5; }
    if (!free) { this.here = ''; this.stay = 0; return; } if ((this.t -= dt) > 0) return; const step = .3; this.t = step;
    const h = Med.pos[1] > 30 ? '' : this.place(Med.out_(Med.pos)); if (!h) { this.here = ''; this.stay = 0; return; }
    if (h !== this.here) { this.here = h; this.stay = 0; if (h === 'girls') { if (this.away > 8) { this.visits++; this.said = 0; } } else this.said = 0; } if (h === 'girls') this.away = 0; this.stay += step;
    if (this.now || this.rest || this.stay < .8) return; this.show(this.pick(h)); this.said = (this.said || 0) + 1; // somebody who only flies through a wall hears nothing
  },
};
