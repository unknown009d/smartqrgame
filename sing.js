'use strict';
// Hradhe sings in his Xiktok videos (reels.js), in the voice he talks with on the campus. The words are only on the picture: what is heard is the same talk in no
// language as everywhere (mumble.js), put on the notes of his tune, and under it and between the lines he hums.
//   It is made once for each song: the talk is cut into single swings of his voice, and those are laid out again as close as the note asks for, so it stays his voice.
const Sing = {
  RATE: 16000, BASE: 110, STEP: 30 / 76, done: {}, now: null,
  /** The tunes, a note to half a beat, in half tones above [BASE]; null: the note before goes on. */
  AIRS: [
    [0, null, 4, 7, 9, null, 7, null, 4, 5, 4, null, 2, null, 0, null, 0, null, 4, 7, 12, null, 11, 9, 7, null, 4, 2, 4, null, null, null],
    [7, null, 9, 7, 4, null, null, null, 5, null, 7, 5, 2, null, null, null, 4, null, 5, 7, 9, 7, 5, null, 4, null, 2, null, 0, null, null, null],
    [0, 2, 4, null, 4, null, 5, 4, 2, null, null, null, 2, 4, 5, null, 7, null, 9, null, 7, 5, 4, null, 2, null, 4, 2, 0, null, null, null],
    [12, null, 11, 9, 7, null, null, 4, 5, null, 4, 2, 4, null, null, null, 0, null, 2, 4, 7, null, 9, 7, 4, null, 2, null, 0, null, null, null],
  ],
  get voice() { return Murmur.bufs[4 + Murmur.voice('Hradhe')]; },

  // ---- His voice, taken apart ----
  /** How far apart the swings of his voice are at each hundredth of a second (0: no tone there). */
  track(x, a, b) {
    const H = this.RATE / 100, out = []; const y = new Float32Array((b - a >> 1) + 1); for (let i = 0; i < y.length; i++) y[i] = (x[a + 2 * i] || 0) + (x[a + 2 * i + 1] || 0);
    for (let c = 0; c < b - a; c += H) {
      const i0 = max(0, (c >> 1) - 160), n = 200; let e = 0, top = 0, at = 0; const r = new Float32Array(121);
      for (let L = 0; L <= 120; L++) { if (L && L < 27) continue; let s = 0, p = 1e-9, q = 1e-9; for (let i = 0; i < n; i++) { const u = y[i0 + i] || 0, v = y[i0 + i + L] || 0; s += u * v; p += u * u; q += v * v; } if (!L) { e = sqrt(p / n); continue; } r[L] = s / sqrt(p * q); if (r[L] > top + .02) { top = r[L]; at = L; } }
      let L = at; if (at > 27 && at < 120) { const u = r[at - 1], v = r[at], w = r[at + 1], d = u - 2 * v + w; if (d < 0) L = at + (u - w) / (2 * d); } out.push(top > .62 && e > .012 ? L * 2 : 0);
    }
    return out;
  },
  /** Syllables: loud, toned stretches of his talk, each with the bit of sound before it. */
  syllables(v) {
    const x = v.a.getChannelData(0), out = [];
    for (const [s, len] of v.takes.slice(4, 10)) {
      const a = round(s * this.RATE), b = round((s + len) * this.RATE), T = this.track(x, a, b), E = T.map((_, i) => { let e = 0; for (let k = 0; k < 320; k++) e += (x[a + i * 160 + k] || 0) ** 2; return sqrt(e / 320); });
      const S = E.map((_, i) => (E[i - 2] ?? 0) + 2 * (E[i - 1] ?? 0) + 3 * E[i] + 2 * (E[i + 1] ?? 0) + (E[i + 2] ?? 0)), most = max(...S); let from = 0;
      for (let i = 1; i < S.length; i++) if (i === S.length - 1 || S[i] <= S[i - 1] && S[i] < S[i + 1] && S[i] < most * .75) { const n = i - from; if (n >= 9) { const voiced = []; for (let k = from; k < i; k++) if (T[k]) voiced.push(k); if (voiced.length >= 7 && max(...S.slice(from, i)) > most * .28) out.push({a: a + from * 160, b: a + i * 160, T: T.slice(from, i), v0: voiced[0] - from, v1: voiced.at(-1) - from, loud: max(...E.slice(from, i))}); from = i; } else if (S[i] < most * .1) from = i; }
    }
    return {x, all: out};
  },

  // ---- One song ----
  /** [n]: which of his songs; [words]: from when to when he has words; [long]: seconds. Without words he hums. */
  make(n, words, long) {
    const v = this.voice; if (!v) return null; const K = this.kit ??= this.syllables(v); if (K.all.length < 6) return null;
    const R = this.RATE, N = round(long * R), sung = new Float32Array(N + R), hum = new Float32Array(N + R), air = this.AIRS[n % this.AIRS.length], {x, all} = K, rnd_ = i => { const q = sin(i * 91.7 + n * 37.3) * 43758.5; return q - floor(q); };
    const notes = []; for (let i = 0; i * this.STEP < long - .3; i++) { const q = air[i % 32]; if (q === null) continue; let k = 1; while (air[(i + k) % 32] === null && k < 4) k++; notes.push({t: i * this.STEP, len: min(k * this.STEP, long - i * this.STEP - .08), q}); }
    // On a long note he gets two syllables in, when he has words
    const has = t => words.some(w => t > w[0] - .25 && t < w[1] - .2), list = []; for (const z of notes) { const w = has(z.t); if (w && z.len > .7) { const k = .42 + .16 * rnd_(z.t); list.push({...z, len: z.len * k, w}, {...z, t: z.t + z.len * k, len: z.len * (1 - k), w, on: true}); } else list.push({...z, w}); }
    let pick = floor(rnd_(5) * all.length), before = null, vib = 0;
    list.forEach((z, i) => {
      const s = all[pick = (pick + 1 + floor(rnd_(i) * 3)) % all.length], next = list[i + 1], rest = !next || next.t > z.t + z.len + .02, end = z.t + z.len - (rest || rnd_(i + 40) < .3 ? .07 : 0), H = 160, P = k => { for (let d = 0; d < s.T.length; d++) { const a = s.T[min(s.T.length - 1, max(0, k - d))] || s.T[min(s.T.length - 1, max(0, k + d))]; if (a) return a; } return 130; };
      const gain = .20 / max(.03, s.loud), v0 = s.v0 * H, v1 = max(v0 + 5 * H, s.v1 * H), lead = z.w ? min(v0, 1300) : 0; // the consonant comes just before the beat
      const from = z.t - lead / R; if (z.w) for (let k = 0; k < lead + 160; k++) { const at = round(from * R) + k; if (at >= 0 && at < N) sung[at] += x[s.a + v0 - lead + k] * gain * .8 * min(1, k / 80, (lead + 160 - k) / 160); }
      // The tone: swing by swing
      let t = z.t, m = s.a + v0; const off = (rnd_(i + 9) - .5) * .34 - (z.q > 8 ? .32 : 0), was = before ?? z.q - 1.6; before = z.q;
      while (t < end) {
        const u = t - z.t, slide = 1 - (1 - min(1, u / (z.on ? .05 : .13))) ** 2; vib += 2 * PI * 5.1 / 200; const shake = sin(2 * PI * 5.1 * t) * .38 * cl((u - .28) / .35), f = this.BASE * 2 ** ((mix(z.on ? z.q : was, z.q, slide) + off + shake + .10 * sin(t * 2.3 + n)) / 12), per = R / f;
        // Where in the syllable: its beginning at its own pace, then its middle, slowly to and fro, and its end at the end
        const whole = v1 - v0, left = (end - t) * R, go = u * R; let o = go < whole * .45 ? go : left < whole * .25 ? whole - left : whole * (.45 + .15 * (1 - cos((go - whole * .45) / R * 3.1)) ); o = cl(o, 0, whole - 1);
        const p0 = P(floor((v0 + o) / H)), want = s.a + v0 + o; let c = round(want), best = -1e9; for (let k = -p0 / 2; k < p0 / 2; k++) { const at = round(want + k), q = (x[at - 1] + x[at] * 2 + x[at + 1]) || 0; if (q > best) { best = q; c = at; } } // the top of the swing
        const w = round(min(p0, per * 1.6)), amp = gain * min(1, (u + .012) / .05, (end - t + .01) / .07) * (.86 + .14 * cos(min(1, u / .8) * PI)) * sqrt(per / p0), at = round(t * R);
        for (let k = -w; k <= w; k++) { const q = at + k; if (q < 0 || q >= N) continue; const y = x[c + k] * amp * (.5 + .5 * cos(PI * k / w)); if (z.w) { sung[q] += y; hum[q] += y * .5; } else hum[q] += y * 1.15; }
        t += per / R;
      }
    });
    // The hum: his mouth is shut, only the low part comes through
    let a = 0, b = 0, c = 0, e = 0, lo = 0; const k1 = 1 - exp(-2 * PI * 430 / R), out = new Float32Array(N), env = new Float32Array(Math.ceil(long * 50) + 1), kl = 1 - exp(-2 * PI * 4200 / R);
    for (let i = 0; i < N; i++) { a += (hum[i] - a) * k1; b += (a - b) * k1; c += (sung[i] - c) * kl; lo += (b - lo) * .012; const y = Math.tanh((c * 1.0 + (b - lo) * 2.1) * 1.5) * .62; out[i] = y; e = max(abs(c), e * .9992); if (i % 320 === 0) env[i / 320] = min(1, e * 2.6); }
    return {data: out, env};
  },
  get(k, q) { if (this.done[k]) return this.done[k]; const w = (q.words || []).filter(z => z[2][0] === '♪'), m = this.make(q.sing, w, q.long); if (!m) return null; const c = Voice.ctx, b = c.createBuffer(1, m.data.length, this.RATE); b.copyToChannel(m.data, 0); return this.done[k] = {b, env: m.env}; },
  /** How far his mouth is open at [t] of the song that plays; undefined: nothing plays. */
  open(t) { const e = this.now?.env; return e ? e[round(cl(t * 50, 0, e.length - 1))] : undefined; },

  // ---- Heard ----
  /** Beside the picture at [t]. Returns the second he is at, so that the picture can keep up with him. */
  play(R, k, q) {
    if (!Voice.ctx) return R.t; Murmur.near(); const c = Voice.ctx, p = this.now; if (p && p.of === R.out && p.k === k) { const t = c.currentTime - p.from, d = t - R.t; if (d > -.25 && d < 1) return max(R.t, t); }
    this.stop(); const m = this.get(k, q); if (!m || !R.out) return R.t; const s = c.createBufferSource(), g = c.createGain(), hp = c.createBiquadFilter(), room = c.createDelay(.4), back = c.createGain(); s.buffer = m.b; hp.type = 'highpass'; hp.frequency.value = 95; g.gain.value = .62; room.delayTime.value = .17; back.gain.value = .20; // his microphone has the echo on
    s.connect(hp).connect(g).connect(R.out); g.connect(room); room.connect(back).connect(R.out); back.connect(room); const at = c.currentTime + .03; s.start(at, max(0, R.t)); this.now = {s, g, k, of: R.out, from: at - R.t, env: m.env}; R.n = Math.ceil(R.t / this.STEP - .01); R.at = max(at, at - R.t + R.n * this.STEP); return R.t;
  },
  stop() { const p = this.now; this.now = null; if (!p) return; const t = Voice.ctx.currentTime; p.g.gain.setTargetAtTime(0, t, .04); try { p.s.stop(t + .3); } catch { /* it had ended */ } },
};
