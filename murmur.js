'use strict';
// How people talk here: a soft mumble, as if somebody spoke quietly behind their hand, for as long as their line stands there. It is made of the
// syllables of a real voice (choir.js), short, quick and muffled, going up and down as in talking. What they say is only ever in the subtitle.
// The whispering stays with the blind walk at night. Thoughts and the player's own lines make no sound, and with Q nothing does.
const Murmur = {
  OF: ['la', 'ma', 'vi', 'ra', 've', 'ga', 'la', 'gu', 'dim'], last: null, SOFT: 780, GAIN: .30,
  hash: s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 9973; return h / 9973; },
  /** Who says it, and where they are. */
  who(name, w) {
    const T = Folk; return T.with?.g.find(q => q.name === name || q.id === name) || (name === 'Teacher' || /voice$/.test(name) ? T.classes?.find(k => k.in)?.t : null) || (name === 'Hostel guard' && Hostel.scene ? {x: Hostel.scene.at[0], v: Hostel.scene.at[1]} : name === 'Man on the road' ? {x: Loop.near(w)[1], v: Loop.near(w)[2]} : name === 'Driver' && Bus.s ? Bus.where(Bus.s.at) : T.all?.find(q => (q.id === name || q.name === name) && !q.off && q.f === w.f && hypot(q.x - w.x, q.v - w.v) < 25)) || {};
  },
  stop() { const g = this.last, c = Night.c; this.last = null; if (!g || !c) return; g.gain.cancelScheduledValues(c.currentTime); g.gain.setTargetAtTime(0, c.currentTime, .05); const q = Choir.live.find(q => q.g === g); for (const s of q?.all || []) try { s.stop(c.currentTime + .3); } catch { /* it had ended */ } },
  /** When which syllable comes, how high and how loud, after what the words look like: [at, long, which, pitch, loud]. */
  beats(text, own, long) {
    const parts = text.toLowerCase().match(/[aeiouy]+|[.,!?…:]+|\s+/g) || [], ask = /\?\s*$/.test(text), out = []; let t = 0, was = ''; for (const s of parts) if (/[a-z]/.test(s)) { const l = rnd(.135, .19) * (s.length > 1 ? 1.15 : 1); let n = was; while (n === was) n = this.OF[floor(random() * this.OF.length)]; was = n; out.push([t, l, n, 0, rnd(.6, 1)]); t += l; } else t += /\s/.test(s) ? .035 : .22;
    const fit = min(1, (long - .3) / (t || 1)), N = out.length; out.forEach((b, i) => { const k = i / max(1, N - 1); b[0] *= fit; b[1] *= fit; b[3] = own * (1.09 - .15 * k + .05 * sin(i * 1.7) + rnd(-.03, .03) + (ask && i > N - 3 ? .20 : 0)); }); return out;
  },
  /** [long]: for how many seconds the line stands there. */
  say(name, text, long, w) {
    this.stop(); if (!name || name === 'Me' || !Night.c || !Choir.buf || !w || !/[a-z]/i.test(text)) return; const c = Night.c, p = this.who(name, w), n = this.hash(name), beats = this.beats(text, (p.look?.she ? 1.36 : .98) + .13 * n - (p.look?.grey ? .06 : 0), long); if (!beats.length) return;
    const g = this.last = Choir.way(p.x, p.v, .05, this.GAIN, long + 1), low = c.createBiquadFilter(), low2 = c.createBiquadFilter(); for (const f of [low, low2]) { f.type = 'lowpass'; f.frequency.value = this.SOFT * (p.look?.she ? 1.2 : 1); f.Q.value = .5; } low.connect(low2).connect(g); const live = Choir.live.find(q => q.g === g);
    for (const [at, l, k, rate, loud] of beats) { const s = c.createBufferSource(), e = c.createGain(), T = c.currentTime + .03 + at, L = l + .05; s.buffer = Choir.buf; s.playbackRate.setValueAtTime(rate * 1.02, T); s.playbackRate.linearRampToValueAtTime(rate * .97, T + L); e.gain.setValueAtTime(0, T); e.gain.linearRampToValueAtTime(loud, T + .045); e.gain.linearRampToValueAtTime(loud * .8, T + L - .07); e.gain.linearRampToValueAtTime(0, T + L); s.connect(e).connect(low); s.start(T, Choir.AT[k][0] + Choir.off + .03); s.stop(T + L + .01); live?.all.push(s); }
  },
};
