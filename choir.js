'use strict';
// The chanting at night: a real voice, cut into single syllables and put together again to words that are none, in an order
// nobody ever said them. Deeper than it was, and slower. The long notes are made of its own periods, so they waver like a
// throat does. The recording (chant.js) is fetched once, when midnight comes near; without it Night sings by itself (haunt.js).
const Choir = {
  buf: null, asked: false, off: 0, live: [], FIRST: .1058, // when the first syllable is heard in the file; decoders disagree by a few hundredths
  /** Where everything lies in the recording: from which second, and how long. '~': the same mouth, but whispered. */
  AT: {gu: [0.1, 0.33], te: [0.55, 0.4], ra: [1.07, 0.285], dim: [1.475, 0.32], vi: [1.915, 0.44], la: [2.475, 0.345], to: [2.94, 0.37], ki: [3.43, 0.26], ve: [3.81, 0.33], ga: [4.26, 0.34], shva: [4.72, 0.41], shi: [5.25, 0.3], ma: [5.67, 0.475], '~gu': [6.265, 0.33], '~te': [6.715, 0.4], '~ra': [7.235, 0.285], '~dim': [7.64, 0.32], '~la': [8.08, 0.345], '~to': [8.545, 0.37], '~ki': [9.035, 0.26], '~ve': [9.415, 0.33], '~ga': [9.865, 0.34], '~shva': [10.325, 0.41], '~shi': [10.855, 0.3], a1: [11.275, 3.35], a2: [14.745, 3.35], o1: [18.215, 3.35], o2: [21.685, 3.35]},
  LOUD: [.32, .40, .47, .52, .54], // from line to line: at first one has to listen for it
  /** How high they were sung; the voices, each as a share of that: two men almost together, one far below, somebody above. */
  A: 151, O: 132, WHO: [.740, .752, .555, 1.11],
  /** Two syllables each. Only these, so that nothing comes out by accident that means something. */
  WORDS: [['gu', 'te'], ['ra', 'dim'], ['vi', 'la'], ['to', 'la'], ['ki', 've'], ['ga', 'dim'], ['shva', 'gu'], ['ki', 'to'], ['la', 'shi']],
  near() { if (!this.asked) { this.asked = true; const s = document.createElement('script'); s.src = 'chant.js?v=1501'; s.onload = () => { this.data = window.CHANT; delete window.CHANT; }; document.head.append(s); } if (this.data && Voice.ctx) { const d = this.data; this.data = null; this.open(d, Voice.ctx); } },
  async open(data, c) {
    try { const b = Uint8Array.from(atob(data), q => q.charCodeAt(0)).buffer, a = await new Promise((yes, no) => { const p = c.decodeAudioData(b, yes, no); p?.catch?.(no); }), d = a.getChannelData(0); let i = 0; while (i < d.length && abs(d[i]) < .02) i++; if (a.duration < 20 || i > a.sampleRate * .3) return; this.off = i / a.sampleRate - this.FIRST; this.buf = a; } catch {} // then it stays as it was
  },
  /** Everything of one kind goes through here, so that it can be silenced. */
  way(x, v, wet, gain, end) { const c = Night.c, g = c.createGain(); g.gain.value = gain; g.connect(Night.from(x, v, wet)); this.live = this.live.filter(q => q.end > c.currentTime); this.live.push({g, end: c.currentTime + end, all: []}); return g; },
  hush() { const c = Voice.ctx; if (!c) return; const t = c.currentTime; for (const {g, all} of this.live) { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, .04); for (const s of all) try { s.stop(t + .3); } catch {} } this.live = []; },
  play(to, at, rate) { const c = Night.c, s = c.createBufferSource(), g = c.createGain(); s.buffer = this.buf; s.playbackRate.value = rate; s.connect(g).connect(to); this.live.find(q => q.g === to)?.all.push(s); return {s, g, t: c.currentTime + max(0, at)}; },
  /** One syllable. [room]: seconds until the next one; it gives way to it. */
  say(to, n, at, rate, gain, room = 9) { const [a, l] = this.AT[n], {s, g, t} = this.play(to, at, rate), long = min(l / rate, room + .07); g.gain.setValueAtTime(gain, t); if (long < l / rate) { g.gain.setValueAtTime(gain, t + long - .09); g.gain.linearRampToValueAtTime(0, t + long); } s.start(t, a + this.off, l); s.stop(t + long + .02); },
  /** One long note. [loud] and [bend] (in semitones) go along its length. */
  hold(to, n, at, len, rate, gain, loud, bend = [0]) {
    const along = (q, i, m) => { const k = i / (m - 1) * (q.length - 1), a = min(q.length - 1, floor(k)), b = min(q.length - 1, a + 1); return mix(q[a], q[b], sm(k - a)); }, {s, g, t} = this.play(to, at, rate), m = max(12, len * 24 | 0), a = this.AT[n][0] + this.off + .17, w = rnd(0, 6); s.loop = true; s.loopStart = a; s.loopEnd = a + 3;
    s.playbackRate.setValueCurveAtTime(Float32Array.from({length: m}, (_, i) => rate * 2 ** ((along(bend, i, m) + .10 * sin(i * .19 + w) * sin(i * .071 + w)) / 12)), t, len); g.gain.value = 0; g.gain.setValueCurveAtTime(Float32Array.from({length: m}, (_, i) => gain * along(loud, i, m)), t, len); s.start(t, a + rnd(0, 2.8)); s.stop(t + len + .02);
  },
  /** One line, slowly. From a single place it is a single man; else everybody who stands there, not quite at the same time.
   *  [k]: which line it is; every time more of them, and a little higher. */
  verse(all, syl, spots, loud, k = 0) {
    const up = 2 ** (k / 24), len = all.length * syl, one = spots.length === 1, near = (one ? 1 : this.LOUD[k]) * loud, sing = (o, r, late, room) => all.forEach((q, i) => this.say(o, q.trim(), i * syl + late(), r * rnd(.994, 1.006), rnd(.86, 1), room)); if (one) { sing(this.way(...spots[0], .9, .95 * near, len + 1), this.WHO[0] * up, () => rnd(0, .015), syl); return; }
    for (let n = 0; n < min(8, 5 + k); n++) { const own = rnd(.01, .06), r = this.WHO[n % 4] * [1, 1.013, .985][n / 4 | 0] * up; sing(this.way(...spots[(n + (n / 4 | 0)) % spots.length], 1.05, near * [1, .8, 1, .42][n % 4] * (n > 3 ? .7 : 1), len + 1), r, () => own + rnd(0, .035), syl); }
    this.hold(this.way(...spots.at(-1), 1.1, .34 * near, len + 1), 'o1', 0, len + .2, .555 * this.A / this.O * up, 1, [0, .6, .8, 1, 1, .5], [0]); // and somebody only hums, very low
  },
  /** All of them: maaao. At first it holds, then it sinks, not all at the same time. [k] as above. */
  maaao(len, spots, loud, k = 0) {
    const up = 2 ** (k / 24), last = len > 4; spots.forEach(([x, v], n) => { const r = this.WHO[n % 4] * up, o = this.way(x, v, 1, this.LOUD[k] * loud * [1, .85, 1.05, .42][n % 4], len + 1), late = n ? rnd(.02, .11) : 0, L = len - late, d = rnd(.8, 1.3), fall = last ? [-1, 0, .1, .4, .8, 1.1, .9, -.6 * d, -3.4 * d] : [-1, 0, .1, 0, -.2, -1.0 * d, -2.6 * d];
      this.say(o, 'ma', late, r, .9, .34); this.hold(o, n % 2 ? 'a2' : 'a1', late + .20, L - .2, r, 1, last ? [0, .85, 1, 1, .75, .35, .1, 0, 0] : [0, .9, 1, .75, .35, .05, 0], fall); this.hold(o, n % 2 ? 'o2' : 'o1', late + .20, L - .2, r * this.A / this.O, 1, last ? [0, 0, 0, .1, .5, .9, 1, .7, 0] : [0, 0, .1, .6, .95, .8, 0], fall); });
  },
  /** Around whoever lies there: she says it, alone and low. They wait; a breath beside each ear already knows how it goes on.
   *  Then it comes from everywhere, and then maaao, which rises and rises and stops in the middle. [n]: how often it has happened. */
  rite(at, len, n = 9) {
    const w = Night.w, she = Haunt.her, spot = (a, d) => [w.x + sin(w.h + a) * d, w.v + cos(w.h + a) * d], end = at + len, i = floor(random() * this.WORDS.length), words = [...this.WORDS[i], ...this.WORDS[(i + 1 + floor(random() * (this.WORDS.length - 1))) % this.WORDS.length]];
    const way = (x, v, wet, l) => { const o = this.way(x, v, wet, l, end + .5), t = Night.c.currentTime; o.gain.setValueAtTime(l, t + end - .05); o.gain.linearRampToValueAtTime(0, t + end); return o; }, slow = .42, fast = .38, all = 4 * slow + .75, maa = all + 4 * fast + .08, up = 2 ** (min(4, n) / 24);
    { const o = way(...(she ? [she.x, she.v] : spot(0, 1.5)), 1.2, .27); words.forEach((q, i) => this.say(o, q, at + i * slow, .62 * up, [.7, .8, .9, 1][i], slow)); } [1.5, -1.6].forEach((a, i) => { const o = way(...spot(a, .5), .3, .80); [0, 1].forEach(j => this.say(o, '~' + this.soft(words[2 * i + j]), at + 4 * slow + .06 + .30 * i + .24 * j, .86, 1, .24)); });
    const men = min(7, 4 + n), places = [spot(2.5, 1.7), spot(-2.2, 1.6), spot(1.5, 2.0), spot(-1.4, 2.1), spot(PI, 2.3)];
    for (let m = 0; m < men; m++) { const o = way(...places[m % 5], 1.1, [.32, .28, .31, .15, .20, .20, .20][m]), r = this.WHO[m % 4] * (m > 3 ? 1.015 : 1) * up, own = rnd(.01, .07); words.forEach((q, i) => this.say(o, q, at + all + i * fast + own + rnd(0, .03), r, .7 + .1 * i, fast)); }
    for (let m = 0; m < min(5, men); m++) { const l = len - maa - .02 * m, t = at + maa + .02 * m, r = this.WHO[m % 4] * (m > 3 ? 1.03 : 1) * up, o = way(...places[m], 1.2, [.36, .30, .38, .17, .22][m]), rise = [-1, 0, .2, .7, 1.4, 2.3 + rnd(-.3, .3)]; this.say(o, 'ma', t, r, .55, .34); this.hold(o, m % 2 ? 'a2' : 'a1', t + .18, l - .18, r, 1, [0, .5, .65, .8, .75, .8], rise); this.hold(o, m % 2 ? 'o2' : 'o1', t + .18, l - .18, r * this.A / this.O, 1, [0, 0, .15, .4, .8, 1], rise); }
  },
  /** Two of them with their heads together: hush-hush, too low to follow. */
  mutter(x, v, at = 0) {
    if (!Night.c) return; if (!this.buf) { Night.whisper(x, v); return; } const of = ['shva', 'shi', 'to', 'ki', 'te', 'gu', 'shi', 'dim']; for (const [d, r, g] of [[0, 1.12, .55], [.18, .94, .42]]) { const o = this.way(x + d, v, .35, g, 3.5); let t = at + d * 2; for (let i = 0; i < 9; i++) { this.say(o, '~' + of[floor(random() * of.length)], t, r * rnd(.94, 1.06), rnd(.35, 1), .16); t += rnd(.11, .19) + (i % 4 === 3 ? rnd(.12, .3) : 0); } }
  },
  soft(n) { return this.AT['~' + n] ? n : 'dim'; },
};
