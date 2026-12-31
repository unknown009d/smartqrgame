'use strict';
// What happens when she takes them and the phone is already dead: nothing is left that would stop it. They wake up tied to a
// pole on the blue platform by the Library, just before sunrise, and everybody is there. Nobody explains anything. All they
// can do is turn their head and pull at the rope. Then it is over, and what is left is what one sees with the eyes shut.
const Dawn = {
  s: null, on: false, FIRST: 21, SYL: .56, WAIT: .6, LULL: 11, // seconds: the first line, one syllable, how long everybody waits before they answer, and how long it's quiet before the last maaao: their last chance (loose.js)
  /** Nothing of these is a language. Each syllable is one of those in choir.js. */
  VERSES: [['gu', 'te ', 'ra', 'dim ', 'vi', 'la'], ['to', 'la ', 'ki', 've ', 'ga', 'dim'], ['shva', 'gu ', 'ki', 'to ', 'la', 'shi'], ['gu', 'te ', 'to', 'la ', 'ki', 've'], ['ra', 'dim ', 'ra', 'dim ', 'ra', 'dim']],
  /** Every line: [t] one of them says it, alone; [all] they wait, and everybody says it; [maa] and then maaao, for [long]. Every
   *  time a little faster; after the third nobody goes on for a moment. */
  get lines() { let t = this.FIRST; return this.lines_ ??= [1, .96, .90, .82, .75].map((k, i) => { const syl = this.SYL * k, all = t + 6 * syl + this.WAIT, maa = all + 6 * syl + (i === 4 ? this.LULL : .12), long = i === 4 ? 8 : 2.3, l = {t, syl, all, maa, long, end: maa + long}; t = l.end + [.8, .8, 2.9, .9, 0][i]; return l; }); },
  /** The end is counted from the last maaao. What she does to them is in gouge.js. When the candles go out; when it's over. */
  get late() { return this.lines[4].maa - 52.5; }, get CLOSE() { return 60.8 + this.late; }, get END() { return 83 + this.late; },

  // ---- Who is there ----
  /** In front those of that one evening; behind them the ones from the photo upstairs. [r], [a]: how far from the platform, and how far to the side. */
  CAST: [
    {a: -.52, r: 3.0, c: '#d8a51e', wear: 'kurta', hair: 'short', skin: '#a8693e', tall: .55, legs: '#e8e0cc'}, {a: -.30, r: 2.92, c: '#d9701c', wear: 'kurta', hair: 'curly', skin: '#93592f', tall: .75, beard: true, legs: '#e8e0cc'}, {a: .13, r: 3.02, c: '#cfc8b6', wear: 'kurta', hair: 'short', skin: '#b87a4c', tall: .35, legs: '#ded8c8'},
    {a: .36, r: 3.05, c: '#6e1420', c2: '#b98a2e', wear: 'saree', she: true, hair: 'bun', skin: '#b87a4c', tall: .3}, {a: .55, r: 2.72, c: '#1f7a4a', wear: 'kurta', hair: 'short', skin: '#c98d5e', tall: .5, size: .70, legs: '#e8e0cc', boy: true}, {a: .73, r: 2.95, c: '#1d2c4e', wear: 'kurta', hair: 'short', skin: '#a8693e', tall: .85, wide: 1.46, legs: '#1b2438'}, {a: .98, r: 3.0, c: '#c23a72', c2: '#e0a6bd', wear: 'saree', she: true, hair: 'long', skin: '#c98d5e', tall: .4},
    {a: -.44, r: 3.60, c: '#d9a3a8', c2: '#e3bcbc', wear: 'kurta', she: true, hair: 'scarf', skin: '#d6a072', tall: .3}, {a: -.13, r: 3.55, c: '#a8286e', c2: '#d8a51e', wear: 'saree', she: true, hair: 'plait', skin: '#b87a4c', tall: .55},
  ],
  /** In whose place somebody stands whom they know, and who never comes. */
  KNOWN: [2, 6, 1, 8, 5, 7], NEVER: ['Boss', 'Woman', 'Sweeper', 'Pintu'],
  /** Where [r] metres from the platform and [a] to the side is. */
  at(r, a) { const {x, v, h} = this.s; return [x + sin(h + a) * r, v + cos(h + a) * r]; },
  people() {
    const all = this.CAST.map((p, i) => ({n: i, ...p})), more = Photos.all().filter(p => p.to >= Photos.FROM + Photos.N - 1 && !p.taken); let n = 0;
    for (const [r, list] of [[3.58, [.33, .56, .80, 1.04]], [4.12, [-.56, -.37, -.18, .02, .30, .48, .67, .86, 1.05]]]) for (const a of list) { const p = more[n++ % more.length]; all.push({...p, n: 20 + n, a: a + .05 * (Photos.luck(n * 7) - .5), r: r + .16 * Photos.luck(n * 5)}); }
    // Some of them one knows: whoever was spoken to that day stands there in the same clothes, and whoever sent them away then looks at the floor
    const known = [...new Set([...(Hostel.caught ? ['Hostel guard'] : []), ...Folk.cross, ...Folk.spoken])].map(id => Folk.by?.[id]).filter(p => p && !this.NEVER.includes(p.id)).slice(0, this.KNOWN.length); known.forEach((q, i) => { const p = all[this.KNOWN[i]], {n, a, r} = p; all[this.KNOWN[i]] = {n, a, r, ...q.look, id: q.id, away: Folk.cross.has(q.id)}; });
    return all.filter(p => !Own.place.hit(...this.at(p.r, p.a), .16, this.s.floor)).map(p => ({...p, hold: Photos.luck(p.n * 3.3) < .72, slow: .5 + .5 * Photos.luck(p.n * 1.9), n: p.n * 1.7}));
  },

  // ---- From beginning to end ----
  /** [from] 'hostel': they were taken there, not on the campus after midnight, and their phone was taken too. */
  begin(w, from) {
    const p = Offering.place(), h = PI + .45; Stray.stop(); this.on = true; Haunt.on = true; Haunt.frozen = 1; Trap.on = true; Trap.lines = []; Trap.line = 0; Haunt.her = null; Haunt.fear = .5; Sky.pick = 'story'; Sky.since = Sky.keptAt = -1e9;
    this.s = {t: 0, x: p.x + .02, v: p.v - .06, h, floor: p.y, step: 0, lid: 0, look: {x: 0, y: -.35}, turn: 0, tilt: .62, pull: 0, pulls: 0, cues: [], jolt: 0, breath: 0}; Loose.clear(); this.s.crowd = this.people(); Den.act('dawn'); Gouge.clear(); Den.put(w, this.s.x, this.s.v, p.top, 0); w.h = h;
    Trap.clock = 337; Den.el('stage').style.filter = ''; Den.lids(1); Den.dark(1); document.body.classList.remove('dragged'); document.body.classList.add('given'); Night.drone(0);
    const s = this.s, on = (t, f) => s.cues.push([t, f]), say = (t, ...l) => on(t, () => Trap.say(...l)), all = f => { for (const a of [-.45, .1, .75]) f(...this.at(3, a)); };
    // In the dark: they are being tied, and people come in, without hurry
    on(.3, () => Night.rope(1)); on(1.3, () => Night.rope(.8)); on(2.0, () => { for (let i = 0; i < 9; i++) Night.patter(...this.at(2.6 + 1.8 * random(), rnd(-.5, 1)), i * .27 + rnd(0, .1), 1.5); }); on(2.7, () => Night.rope(1.1)); on(4.4, () => all((x, v) => Night.whisper(x, v)));
    say(7.6, 'I can’t move my arms.'); say(11.6, 'Sir?', .7, 'Sir… it’s me, sir.'); if (from === 'hostel') say(16.2, 'My phone. My phone is with them.'); else if (from === 'willing') say(16.2, 'At least let him reach home.'); else { on(14.6, () => Night.shield(true)); say(17.8, 'It’s still trying to help me.'); } this.from = from;
    const lead = () => this.at(2.22, -.035), crowd = [[2.1, .3], [2.9, -.35], [2.9, .75], [3.6, .1]], L = this.lines, D = this.late + 4; for (const [t, f] of Gouge.cues()) on(t + this.late, f);
    L.forEach((l, i) => {
      const words = this.VERSES[i], text = words.join('').replace(/ /g, '…  ') + '…', loud = .75 + .07 * i, there = () => crowd.map(q => this.at(...q)); if (i) on(l.t - .55, () => this.nearer(i));
      on(l.t, () => { Night.verse(words, l.syl, [lead()], .30 + .05 * i, i); Trap.sung(text, l.all - l.t - .15); }); on(l.all, () => { Night.verse(words, l.syl, there(), loud, i); Trap.sung(text, 6 * l.syl + .12); }); on(l.maa, () => { Night.maaao(l.long, there(), i === 4 ? 1.25 : loud, i); Trap.sung(i === 4 ? 'maaaaaaaaao' : 'maaao…', l.long - .2); });
    });
    say(L[2].end + .35, from === 'hostel' ? 'Please. I’ll not tell anybody about the board.' : from === 'willing' ? 'He went home. Now I’m here, no?' : 'Please. I only came to take my charger.');
    say(L[4].maa - this.LULL + 1.3, 'They stopped.', .3, 'Now. Pull!');
    on(this.CLOSE - .3, () => { all((x, v) => Night.puff(x, v)); Night.heart(1); }); say(62.6 + D, 'It’s warm.', 1.4, 'The sun came up, I think.'); on(60.2 + D, () => { for (let i = 0; i < 22; i++) { const a = rnd(-.5, 1); Night.patter(...this.at(2.6 + i * .28, a), i * .36 + rnd(0, .16), 1.5); } }); on(65.5 + D, () => Night.birds()); on(70.5 + D, () => Night.birds()); say(71.2 + D, 'I can’t see it.'); on(76.4 + D, () => Night.wake());
    s.cues.sort((a, b) => a[0] - b[0]);
  },
  /** While their eyes are shut: everybody stands closer. And somebody has come who wasn't with them. */
  nearer(i) { this.s.blink = this.s.t; this.s.next = i; },
  moved(i) {
    const s = this.s; s.step = i; const she = (r, a, how) => { const [x, v] = this.at(r, a); Haunt.her = {state: 'watch', x, v, y: s.floor, h: s.h + a, b: 0, gait: 0, seen: 0, age: 0, fear: .5, how: {b: 0, gait: 0, go: 0, ...how}}; Haunt.show(0, true); }; Haunt.her = null; if (i === 1) she(4.75, .16, {hair: 'back', bow: .30}); if (i === 2) she(1.95, .66, {hair: 'back', bow: .42, tip: .16}); if (i === 4) s.boy = true;
    if (i < 3) Night.patter(...this.at(2.6, -.3), 0, 1.2);
  },
  pull() {
    const s = this.s; if (Loose.on) { Loose.e++; return; } if (!this.free || !Loose.tap()) return; s.pulls++; s.pull = min(1.35, .75 + .25 * Loose.rate / 5); s.way = random() < .5 ? -1 : 1; if (s.t - (s.creaked ?? -9) > .17) { s.creaked = s.t; Night.rope(.6 + .5 * random()); } if (Trap.line <= 0 && !Trap.lines.length) { const l = {2: 'It’s tight.', 6: 'Leave me. Please.', 12: 'They are not even looking at the rope.'}[s.pulls]; if (l) Trap.say(l); }
  },
  /** They can move at all: awake, and not yet at the end of it. */
  get free() { const s = this.s; return !!s && !Loose.on && s.t > 9 && s.t < this.lines[4].maa + 1.7; },
  /** Everybody has fallen silent and only looks. */
  get lull() { const t = this.s?.t ?? 0, l = this.lines[4]; return t > l.maa - this.LULL + .5 && t < l.maa; },
  offer() { return this.free && Loose.still <= 0 && (this.s.pulls < 3 || this.lull || Loose.rope > .3 || Touch.on) ? {fixed: true, mid: true, down: Loose.e > 1, text: Loose.rope > .3 ? 'Faster' : 'Pull', do: () => this.pull()} : null; },
  /** Only the head turns. */
  turn(m) { const s = this.s; if (!s) return; if (s.t > 7 && s.t < this.CLOSE) { s.look.x = cl(s.look.x + m.x, -.95, 1.05); s.look.y = cl(s.look.y + m.y, -.55, .98); } },
  /** Which syllable they are at: whoever leads them alone at first, the others when they answer. */
  beat(t, lead) { for (const l of this.lines) for (const [at, who] of [[l.t, lead], [l.all, true]]) if (who && t >= at && t < at + 6 * l.syl) return (t - at) / l.syl; return 0; },
  /** How wide the mouths are open: with each syllable a little, and then very much. */
  mouth(t, lead) { for (const l of this.lines) if (t >= l.maa && t < l.end) { const k = (t - l.maa) / l.long; return sm(k / .22) * (1 - .55 * sm((k - .5) / .4)) * (1 - sm((k - .93) / .07)); } return .45 * abs(sin(this.beat(t, lead) * PI)); },
  play(dt, w, back) {
    const s = this.s, calm = Haunt.calm; if (!s) return; if (Loose.on) { Trap.clock = min(366, Trap.clock + dt * 1.6); Haunt.torch = 0; Haunt.dim = Haunt.out = 0; Loose.tick(dt); return; } const t = s.t += dt, z = t - this.late; while (s.cues[0]?.[0] <= t) s.cues.shift()[1](); if (!this.on) return; Trap.clock = 337 + t * .25; if (Sky.pick !== 'story') { Sky.pick = 'story'; Sky.since = -1e9; } Haunt.torch = 0; Haunt.dim = Haunt.out = 0;
    // The eyes: slowly open, twice; a blink before every verse. At the end they shut under two hands (gouge.js)
    let open = max(.45 * sm((t - 5.0) / .7) * (1 - sm((t - 6.0) / .4)), .8 * sm((t - 7.0) / 1.1) * (1 - .9 * sm((t - 9.3) / .15) * (1 - sm((t - 9.5) / .3))), sm((t - 9.5) / .9)); if (s.blink !== undefined) { const b = t - s.blink; open *= 1 - (calm ? sm(b / .25) * (1 - sm((b - .45) / .3)) : sm(b / .11) * (1 - sm((b - .30) / .16))); if (s.next && b > (calm ? .3 : .14)) { this.moved(s.next); s.next = 0; } if (b > 1) s.blink = undefined; }
    Gouge.tick(z, dt); open *= Gouge.lids(z); s.lid = open; Den.lids(open); Den.dark(Gouge.out);
    s.red = Gouge.red(z) * (1 - sm((z - 81.2) / 1.6)); Blind.glare = Gouge.glare(z); Blind.show(s.red, z - 4, dt); const blur = calm || t > this.CLOSE ? 0 : 13 * (1 - sm((t - 5.2) / 5)) + 2.2 * (1 - open) + Gouge.blur; Den.el('stage').style.filter = blur > .1 ? `blur(${blur.toFixed(1)}px)` : '';
    if (this.free || Loose.still > 0) Loose.strain(dt, t < this.lines[4].maa); else Loose.worn = max(0, Loose.worn - dt * .1); if (Loose.on) return; const dizzy = t > this.CLOSE ? 0 : Loose.dizzy, limp = t > this.CLOSE ? 0 : Loose.limp, puff = .5 + .5 * sin(s.breath * 2.2); if (dizzy > .01) { const b = max(0, blur) + dizzy * (calm ? 3.5 : 2.6 + 4.2 * puff + 2.5 * limp); Den.el('stage').style.filter = `blur(${b.toFixed(1)}px) brightness(${(1 - .30 * dizzy * (calm ? .6 : .5 + .5 * puff) - .15 * limp).toFixed(2)}) saturate(${(1 - .45 * dizzy).toFixed(2)})`; Den.lids(open * (1 - dizzy * (calm ? .15 : .12 + .20 * puff) - .22 * limp)); }
    // The head: heavy at first, held by the rope, and with it whatever they pull
    s.pull = max(0, s.pull - dt * 2.6); s.breath += dt * max(.9 + .8 * sm((t - 25) / 36), Loose.worn > .05 ? Loose.pace / 2.2 * 1.5 : 0); const up = sm((t - 6.8) / 2.6), jolt = calm ? 0 : s.pull * sin((1 - min(1, s.pull)) * 9) * (.045 + .03 * Loose.rope) * (s.way || 1), near = min(1, dt * 7), back_ = sm((z - 51.6) / 2.2); s.turn += (s.look.x * (1 - back_) - s.turn) * near; s.tilt += (mix(.72, s.look.y + .30, up) * (1 - back_) - .05 * back_ - s.tilt) * near;
    if (s.boy && z < 51.6 && !calm) { const q = min(1, dt * 1.6); s.look.x += (-.05 - s.look.x) * q; s.look.y += (.16 - s.look.y) * q; } // whoever has come that close: they can't help looking
    w.h = s.h; Den.ride = {y: 1.56 - .07 * limp + (calm ? 0 : (.006 + .022 * dizzy) * sin(s.breath * 2.2)), pitch: s.tilt + .42 * limp + abs(jolt) * .8 + (calm ? 0 : (.006 + .030 * dizzy) * sin(s.breath * 2.2 + .6)), roll: (1 - up) * 11 + 9 * limp + jolt * 60 + .9 * sin(t * .4) * (calm ? 0 : 1), turn: s.turn + jolt}; Gouge.head(Den.ride);
    if ((s.beat = (s.beat ?? 6) - dt) <= 0 && t < this.CLOSE) { s.beat = Loose.still > 0 ? mix(1.3, .5, sm((Loose.still - 2.5) / 3)) : mix(mix(1.25, .62, sm((t - 10) / 58)), .36, dizzy); Night.heart(.45 * dizzy + .3 + .5 * sm((t - 20) / 44)); } Night.drone(t > this.CLOSE ? 0 : this.lull ? .12 : .25 + .5 * sm((t - 18) / 44), 0); if (Haunt.her) { Haunt.her.age += dt; Haunt.show(dt); }
    if (t >= this.END) this.over(w, back);
  },
  /** The next morning. Everything is as it always was, only that they can't see it (blind.js). */
  over(w, back) {
    Photos.keep(true); this.stop(); Den.end(); Trap.stop(); Trap.over = true; Endings.settle(); Object.assign(Haunt, {chase: false, her: null, safe: 1, grace: 99}); Night.drone(0); Sky.pick = '06:45'; Sky.pickAt = performance.now(); Sky.since = Sky.keptAt = -1e9; back(); Led.begin();
  },
  stop() { if (!this.on) return; this.on = false; Loose.clear(); this.s = null; Haunt.her = null; Choir.hush(); Gouge.clear(); Blind.glare = 0; Blind.show(0); document.body.classList.remove('given'); },

  // ---- Its light ----
  /** The candles around the phone, and for a moment the phone itself. */
  lit() { if (this.from) return 0; const t = this.s.t - 14.6; return !this.on || Haunt.calm && t > 0 && t < 2 ? t > 0 && t < 1.6 ? .5 : 0 : t > 0 && t < .16 || t > .42 && t < .50 ? 1 : t > .9 && t < 2.2 ? .8 * (1 - (t - .9) / 1.3) : 0; },
  fire() { const s = this.s; if (!this.on || !s) return null; const t = s.t, [x, v] = this.at(1.62, .02), k = this.lit(), f = Haunt.calm ? 1 : .93 + .07 * sin(t * 11) * sin(t * 6.1); if (k > 0) return [x, s.floor + .45, -v, -3.6 * k]; return [x, s.floor + .62, -v, t > this.CLOSE - .3 ? 0 : .95 * f * (1 + .45 * this.mouth(t) * sm((t - 20) / 44))]; },
  /** The two lamps beside the platform: turned down when the candles go out. */
  dusk() { const t = this.s?.t ?? 0; return mix(.55, 1, sm((t - 20) / 38)) * (1 + .5 * this.mouth(t)) * (1 - sm((t - this.CLOSE + .3) / .2)); },
  /** How dark the rest is: the sky behind the stairs is getting lighter. */
  deep() { return mix(mix(.86, .60, sm((this.s.t - 8) / 62)), .24, Loose.out); },

  // ---- Everything one sees ----
  /** The same person, smaller. */
  small(r, x, y, v, k) { const p = q => [x + (q[0] - x) * k, y + (q[1] - y) * k, v + (q[2] - v) * k]; return {gl: r.gl, trunk: r.trunk, bar: (a, b, c, d, e = c, m) => r.bar(p(a), p(b), c * k, d, e * k, m), orb: (a, b, c, d, e, f, g = d, h) => r.orb(...p([a, b, c]), d * k, e * k, f, g * k, h), put: (mesh, m, q, c) => { const n = m.map((z, i) => i % 4 < 3 && i < 12 ? z * k : z), [a, b, d] = p([m[12], m[13], -m[14]]); n[12] = a; n[13] = b; n[14] = -d; r.put(mesh, n, q.map(z => z * k * k), c); }}; },
  person(r, p) {
    const s = this.s, t = s.t, sing = this.mouth(t, p.lead), last = t > this.lines[4].maa - this.LULL + .7, up = s.step, boy = p.boy && s.boy, R = boy ? 1.16 : p.r - .165 * up - .04 * up * (p.r > 3.3), a = boy ? -.05 : p.a, [x, v] = this.at(R, a), y = s.floor, h = s.h + a + PI, in_ = t > this.FIRST - 1.6, still = Haunt.calm ? 0 : 1, lean = still * (.004 * sin(t * p.slow + p.n) + (in_ && !boy ? .030 * sin(this.beat(t, p.lead) * PI) : 0));
    const arms = boy ? q => [[q * .085, 1.50, .36], [q * .25, 1.24, .16]] : p.lead ? q => { const k = sm((t - this.FIRST + 1.6) / 2.2), j = .05 * sin(t * 1.3 + q) * still; return [[q * mix(.10, .40, k), mix(1.02, 1.86, k) + j, mix(.24, .30, k)], [q * mix(.28, .40, k), mix(1.10, 1.44, k), .10]]; } : p.hold ? q => [[q * .026, 1.13, .205], [q * .29 * (p.wide || 1), 1.10, .05]] : null;
    const g = p.size ? this.small(r, x, y, v, p.size) : r; Photos.figure(g, x, y, v, p, {h, lean: lean + (p.away ? .10 : 0), face: p.away ? .75 * (p.a > .1 ? -1 : 1) : 0, arms, bare: true, shut: (in_ && !last || p.away) && !boy, mouth: boy ? 0 : sing}); if (boy) { const S = p.size, F = [sin(h), cos(h)], A = [cos(h), -sin(h)], q = (a, b, f) => [x + (A[0] * a + F[0] * f) * S, y + b * S, v + (A[1] * a + F[1] * f) * S]; this.glasses(r, q, 1.555, .40); }
  },
  glasses(r, q, y, f) { const ink = [.012, .012, .016]; for (const s of [-1, 1]) { r.orb(...q(s * .052, y, f), .040, .036, ink, .016, this.s.h); r.bar(q(s * .092, y + .012, f - .01), q(s * .088, y, f - .15), .0045, ink); } r.bar(q(-.016, y + .008, f), q(.016, y + .008, f), .0045, ink); },
  draw(r) {
    const s = this.s; if (!this.on || !s || Haunt.view !== 'eyes' || s.t > this.CLOSE + 1) return; r.rise = 0; const t = s.t, y = s.floor;
    if (Loose.on) Loose.draw(r); else for (const p of s.crowd) this.person(r, p); if (!Loose.on) { const [x, v] = this.at(2.22, -.035), a = s.h - .035; r.cube(x, y, v, .92, .014, .72, a, [.46, .06, .07]); r.cube(x, y + .002, v, .80, .015, .60, a, [.60, .12, .10]); this.person(r, {...Photos.LEAD, lead: true, a: -.035, r: 2.22 + .205 * s.step, n: 3, slow: .6}); }
    // The phone in the middle of the candles
    { const [x, v] = this.at(1.62, .02), a = s.h + .35, k = this.lit(); r.cube(x, y, v, .086, .012, .178, a, [.05, .05, .07]); if (k) r.bar([x, y + .0125, v], [x, y + .0135, v], .07, [.35 * k, .8 * k, 2.0 * k], .07, Offering.glow(r.gl, 'wax')); r.cube(x, y + .0118, v, .076, .002, .166, a, k ? [.25 * k, .55 * k, 1.2 * k] : [.012, .012, .018]); const c = [cos(a), -sin(a)], f = [sin(a), cos(a)], at = (p, q) => [x + c[0] * p + f[0] * q, y + .0145, v + c[1] * p + f[1] * q]; for (const [p, q, u, w] of [[-.036, .07, .002, .02], [.002, .02, .034, -.02], [.002, .02, .02, .078], [.034, -.02, .01, -.08], [-.036, -.05, .002, .02], [.034, -.02, .038, .03]]) r.bar(at(p, q), at(u, w), .0014, [.55, .60, .66], .0008); if (t < this.CLOSE - .3) for (let i = 0; i < 11; i++) { const b = i / 11 * 2 * PI, l = .33 + .03 * sin(i * 2.7); Offering.light(r, x + sin(b) * l, y, v + cos(b) * l, .10 + .055 * ((i * 5) % 4), i * 1.7, 1.7); } }
    // Bowls, and petals trodden into the floor
    for (const [d, a, c] of [[1.42, -.34, [.93, .55, .10]], [1.80, -.24, [.80, .76, .66]], [1.38, .40, [.72, .10, .09]], [2.05, -.06, [.95, .74, .12]]]) { const [x, v] = this.at(d, a); r.orb(x, y + .035, v, .105, .040, [.56, .40, .16]); for (let i = 0; i < 7; i++) { const b = i * .9; r.orb(x + (i ? .052 : 0) * sin(b), y + .070 + (i ? 0 : .025), v + (i ? .052 : 0) * cos(b), .032, .026, c.map(q => q * (.8 + .06 * (i % 4)))); } }
    for (let i = 0; i < 46; i++) { const [x, v] = this.at(1.0 + 1.7 * Photos.luck(i * 3.7), mix(-.62, 1.15, Photos.luck(i * 1.3 + 5))); r.orb(x, y + .004, v, .017 + .008 * Photos.luck(i), .004, Offering.FLOWERS[i % 6], .012, i); }
    if (!Loose.on) this.self(r);
  },
  /** Their own body, the pole behind it, and the rope around both. */
  self(r) {
    const s = this.s, y = Offering.at.top, h = s.h, sn = sin(h), cs = cos(h), J = Haunt.calm ? 0 : s.pull * .014 * sin(s.pull * 20), at = (a, b, f) => [s.x + a * cs + (f - .075) * sn + J * cs, y + b, s.v - a * sn + (f - .075) * cs - J * sn], coat = colour(Photos.YOU_LOOK.jacket), legs = colour(Photos.YOU_LOOK.legs), skin = colour('#b87a4c'), rope = [.56, .43, .26], air = 1 + (Haunt.calm ? 0 : .025 * sin(s.breath * 2.2));
    r.bar(at(0, 0, -.19), at(0, 2.15, -.19), .036, [.52, .47, .24]); for (const q of [.35, .72, 1.1, 1.5, 1.9]) r.bar(at(0, q, -.19), at(0, q + .018, -.19), .041, [.40, .35, .17]);
    for (const q of [-1, 1]) { r.bar(at(q * .09, .92, 0), at(q * .095, .50, .02), .088, legs); r.bar(at(q * .095, .50, .02), at(q * .085, .09, .01), .066, legs); r.bar(at(q * .085, .055, -.03), at(q * .10, .035, .15), .046, skin, .040); }
    { const H = .68, W = .205, D = .125 * air, sh = Photos.shapes(r), tm = [cs * W, 0, sn * W, 0, 0, H, 0, 0, -sn * D, 0, cs * D, 0, ...(([a, b, c]) => [a, b, -c])(at(0, .82, 0)), 1]; r.put(sh.torso, tm, [W * W, H * H, D * D], coat); const B = Photos.biker(r), lm = [cs, 0, sn, 0, 0, 1, 0, 0, -sn, 0, cs, 0, ...(([a, b, c]) => [a, b, -c])(at(0, 0, 0)), 1]; r.put(B.shell, lm, [1, 1, 1], coat); r.put(B.lapels, lm, [1, 1, 1], coat.map(q => q * .78)); r.put(B.collar, lm, [1, 1, 1], coat.map(q => q * .86)); r.put(B.zips, lm, [1, 1, 1], [.68, .71, .73]); }
    for (const q of [-1, 1]) { const e = at(q * .265, 1.04, -.10); r.bar(at(q * .175, 1.33, 0), e, .056, coat); r.bar(e, at(q * .06, .92, -.26), .046, coat); }
    const loop = (b, rx, rf, rise, w = .0135) => { let was = null; for (let i = 0; i <= 26; i++) { const a = i / 26 * 2 * PI, q = at(sin(a) * rx, b + rise * sin(a) + .004 * sin(i * 2.2), -.045 + cos(a) * rf); if (was) r.bar(was, q, w, i % 2 ? rope : rope.map(z => z * .72)); was = q; } }; for (const [b, k] of [[.99, .012], [1.022, -.008], [1.054, .010], [1.20, -.014], [1.232, .006]]) loop(b, .315, .185 * air, k); for (const b of [.42, .452]) loop(b, .185, .15, .006); loop(.12, .165, .14, .004);
    const f = .150 * air; r.bar(at(-.10, 1.225, f - .02), at(.11, 1.0, f), .0135, rope); r.bar(at(.10, 1.225, f - .02), at(-.11, 1.0, f), .0135, rope.map(z => z * .8)); r.orb(...at(0, 1.115, f + .004), .024, .022, rope);
  },
};

/** What is left with the eyes shut: a dark red that is never quite still, lights that drift across it without edges, and
 *  now and then somebody who walks through the light. Everything soft, nothing to hold on to. */
const Blind = {
  k: 0, glare: 0, c: null, lights: [], due: 0,
  el() { if (this.c) return this.c; const c = this.c = document.createElement('canvas'); c.id = 'blind'; c.width = 192; c.height = 120; document.getElementById('lids').after(c); return c; },
  show(k, t = 0, dt = 0) { if (!k && !this.k && !this.c) return; this.k = k; const c = this.el(); c.classList.remove('fades'); c.hidden = k < .004; c.style.opacity = k.toFixed(3); if (k > .004) this.paint(c, t, dt); },
  /** Slowly gone, by itself. */
  fade() { const c = this.el(); this.k = 0; c.hidden = false; c.classList.remove('fades'); c.style.opacity = 1; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); requestAnimationFrame(() => requestAnimationFrame(() => { c.classList.add('fades'); c.style.opacity = 0; })); setTimeout(() => { if (!this.k) c.hidden = true; }, 4200); },
  paint(c, t, dt) {
    const g = c.getContext('2d'), W = c.width, H = c.height, calm = Haunt.calm, sun = sm((t - 61) / 12), slow = calm ? .35 : 1, spot = (x, y, r, col, a, squash = 1) => { if (a <= .003) return; g.save(); g.translate(x, y); g.scale(1, squash); const q = g.createRadialGradient(0, 0, 0, 0, 0, r); q.addColorStop(0, `rgba(${col},${a.toFixed(3)})`); q.addColorStop(.45, `rgba(${col},${(a * .5).toFixed(3)})`); q.addColorStop(1, `rgba(${col},0)`); g.fillStyle = q; g.fillRect(-r, -r, 2 * r, 2 * r); g.restore(); };
    g.globalCompositeOperation = 'source-over'; g.fillStyle = `rgb(${round(20 + 34 * sun)},${round(3 + 4 * sun)},${round(4 + 2 * sun)})`; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'lighter'; spot(W * (.60 + .04 * sin(t * .23 * slow)), H * (.30 + .05 * sin(t * .31 * slow)), W * .62, '190,38,14', .22 + .50 * sun, .8); spot(W * .63, H * .24, W * .26, '255,120,40', .34 * sun, .9);
    if ((this.due -= dt) <= 0) { this.due = rnd(.8, 1.9) / slow; const s = random() < .5 ? 1 : -1; this.lights.push({x: s > 0 ? -.2 : 1.2, y: rnd(.18, .75), u: s * rnd(.10, .26) * slow, w: rnd(-.03, .03), r: rnd(.07, .24), c: ['255,84,30', '232,40,24', '255,150,70', '200,24,40'][random() * 4 | 0], a: rnd(.22, .55), n: rnd(0, 9), dark: sun > .15 && random() < .30}); }
    for (const q of this.lights) { q.x += q.u * dt; q.y += (q.w + .02 * sin(t * .9 + q.n) * slow) * dt; if (!q.dark) spot(q.x * W, q.y * H, q.r * W * (1 + .12 * sin(t * 1.3 * slow + q.n)), q.c, q.a * (.75 + .25 * sin(t * 1.9 * slow + q.n)), .7); } g.globalCompositeOperation = 'source-over'; for (const q of this.lights) if (q.dark) spot(q.x * W, H * .55, W * .19, '14,1,2', .72, 2.6); // somebody passes
    this.lights = this.lights.filter(q => q.x > -.5 && q.x < 1.5); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < (calm ? 0 : 60); i++) { g.fillStyle = `rgba(255,${90 + 60 * random() | 0},60,${(.10 * random()).toFixed(3)})`; g.fillRect(random() * W, random() * H, 1.2, 1.2); } if (this.glare > .004) { const q = g.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W * .62); q.addColorStop(0, `rgba(255,34,16,${(.92 * this.glare).toFixed(3)})`); q.addColorStop(1, `rgba(150,4,8,${(.92 * this.glare).toFixed(3)})`); g.fillStyle = q; g.fillRect(0, 0, W, H); } g.globalCompositeOperation = 'source-over';
  },
};
