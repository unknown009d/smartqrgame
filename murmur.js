'use strict';
// Small voices: while a line stands there, whoever says it mumbles along, one sound for every syllable, with their own pitch and pace.
// No words can be made out, the subtitle has those. Thoughts have no voice, and with Q nothing has.
const Murmur = {
  VOWELS: {a: [760, 1250], e: [530, 1800], i: [320, 2200], o: [500, 900], u: [350, 800], y: [330, 2000]}, last: null,
  hash: s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 9973; return h / 9973; },
  /** Whose voice, and where it comes from. */
  who(name, w) {
    const T = Folk, n = this.hash(name), p = T.with?.g.find(q => q.name === name) || (name === 'Teacher' || name === 'A voice' ? T.classes?.find(k => k.in)?.t : null) || (name === 'Hostel guard' && Hostel.scene ? {x: Hostel.scene.at[0], v: Hostel.scene.at[1], y: w.y, look: T.by[name].look} : name === 'Man on the road' ? {x: Loop.near(w)[1], v: Loop.near(w)[2], y: 0, look: {grey: true}} : name === 'Driver' && Bus.s ? {...Bus.where(Bus.s.at), y: .5, look: {}} : T.all?.find(q => q.name === name && !q.off && q.f === w.f && hypot(q.x - w.x, q.v - w.v) < 25));
    if (name === 'Me') return {f: 128, k: 1.02, pace: .135, gain: .55}; const look = p?.look || {}, she = look.she ?? n > .5; return {f: (she ? 188 : 100) + 38 * n - (look.grey ? 8 : 0), k: (she ? 1.16 : .98) + .06 * n, pace: .125 + .04 * this.hash(name + '!') + (look.grey ? .025 : 0), gain: 1, x: p?.x, v: p?.v, y: p ? (p.y || 0) + (p.sit ? 1.15 : 1.55) : undefined, dull: /door$/.test(name) ? 480 : 0};
  },
  stop() { const q = this.last, c = Night.c; this.last = null; if (!q || !c) return; q.g.gain.cancelScheduledValues(c.currentTime); q.g.gain.setTargetAtTime(0, c.currentTime, .02); try { q.o.stop(c.currentTime + .15); } catch { /* it had ended */ } },
  /** [long]: for how many seconds the line stands there. */
  say(name, text, long, w) {
    this.stop(); const c = Night.c, V = this.VOWELS; if (!name || !c || !w) return; const parts = text.toLowerCase().match(/[aeiouy]+|[.,!?…:]+|\s+/g) || [], ask = /\?\s*$/.test(text), loud = /!\s*$/.test(text) ? 1.35 : 1, q = this.who(name, w), beats = []; let t = 0;
    for (const s of parts) if (V[s[0]]) { const l = q.pace * (.8 + .5 * random()) * (s.length > 1 ? 1.2 : 1); beats.push([t, l, V[s[0]], V[s.at(-1)] || V[s[0]]]); t += l; } else t += /\s/.test(s) ? .035 : .20; if (!beats.length) return; const fit = min(1, (long - .35) / t), at = c.currentTime + .03, n = beats.length;
    const to = Night.from(q.x, q.v, .12, {y: q.y, dull: q.dull}), g = c.createGain(), o = c.createOscillator(), low = c.createBiquadFilter(), F = [0, 1].map(i => { const f = c.createBiquadFilter(), a = c.createGain(); f.type = 'bandpass'; f.Q.value = i ? 7 : 4; a.gain.value = i ? .55 : 1; o.connect(f).connect(a).connect(g); return f; }); o.type = 'sawtooth'; low.type = 'lowpass'; low.frequency.value = 2600; g.gain.setValueAtTime(0, at); g.connect(low).connect(to);
    beats.forEach(([s, l, a, b], i) => { const T = at + s * fit, L = l * fit, k = i / max(1, n - 1), tune = q.f * (1.10 - .16 * k + .10 * (random() - .5) + (ask && i > n - 3 ? .28 : 0)) * loud ** .4, G = .30 * q.gain * loud * (.75 + .4 * random()); o.frequency.setValueAtTime(tune, T); o.frequency.linearRampToValueAtTime(tune * (ask && i === n - 1 ? 1.16 : .95), T + L); F.forEach((f, j) => { f.frequency.setValueAtTime(a[j] * q.k * .85, T); f.frequency.linearRampToValueAtTime((a[j] + b[j]) / 2 * q.k, T + L * .4); }); g.gain.linearRampToValueAtTime(G, T + L * .28); g.gain.linearRampToValueAtTime(G * .7, T + L * .7); g.gain.linearRampToValueAtTime(.012, T + L * .98); if (random() < .3) Night.rush(to, 2600 + 1800 * random(), 2200, .05, .035 * q.gain, {q: 1.2, at: T - c.currentTime}); });
    const end = at + t * fit + .06; g.gain.linearRampToValueAtTime(0, end); o.start(at); o.stop(end + .05); this.last = {o, g};
  },
};
