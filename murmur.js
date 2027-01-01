'use strict';
// How people talk here: a soft mumble, as if somebody spoke quietly in the next room, for as long as their line stands there. It is real flowing
// talk in no language at all (mumble.js), muffled until only its melody is left; everybody keeps their own voice. What they say is only ever in the
// subtitle. The whispering stays with the blind walk at night. Thoughts and the player's own lines make no sound. (Q silences everything, see mute in phone.js.)
const Murmur = {
  last: null, SOFT: 1500, GAIN: .36, bufs: [], used: [], asked: false,
  /** Fetched once somebody is about, and unpacked small: nothing above the muffling is needed. */
  near() {
    if (this.asked) return; this.asked = true; const s = document.createElement('script'); s.src = 'mumble.js?v=1'; s.onload = async () => { const all = window.MUMBLE || []; delete window.MUMBLE; const O = window.OfflineAudioContext || window.webkitOfflineAudioContext; for (let i = 0; i < all.length; i++) try { const c = new O(1, 1, 16000), b = Uint8Array.from(atob(all[i][1]), q => q.charCodeAt(0)).buffer, a = await new Promise((yes, no) => { const p = c.decodeAudioData(b, yes, no); p?.catch?.(no); }); this.bufs[i] = {a, takes: all[i][0]}; } catch { /* that voice stays quiet */ } }; document.head.append(s);
  },
  hash: s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 9973; return h / 9973; },
  /** Which of the four: the people one meets most often differ, everybody else as it falls. */
  voice(id) { const k = {Pintu: 0, 'Mr. Saha': 1, Boss: 3, Bikram: 2, Joy: 1, Dipu: 2, Rana: 0, Guard: 3, Mampi: 1, Rupa: 0, Tuli: 3, Assistant: 2}[id]; return k ?? floor(this.hash(id) * 9973 / 7) % 4; },
  /** Who says it, and where they are. */
  who(name, w) {
    if (typeof Dream !== 'undefined' && Dream.on) return Dream.folk.find(p => p.name === name) || {};
    const T = Folk;
    const hit = T.with?.g.find(q => q.name === name || q.id === name)
      || (name === 'Teacher' || /voice$/.test(name) ? T.classes?.find(k => k.in)?.t : null)
      || (name === 'Hostel guard' && Hostel.scene ? {x: Hostel.scene.at[0], v: Hostel.scene.at[1]} : name === 'Man on the road' ? {x: Loop.near(w)[1], v: Loop.near(w)[2]} : name === 'Driver' && Bus.s ? Bus.where(Bus.s.at) : null);
    if (hit) return hit; if (name === 'Pintu' && Pal.s) return Pal.s; // at night (pintu.js)
    const cast = typeof Endings !== 'undefined' && Endings.on && Endings.actors?.find(q => q.show && (q.id === name || ({'Man in yellow': ['lead'], Guard: ['guard'], Pintu: ['pintu', 'safePintu']}[name] || []).includes(q.id))); if (cast) return cast;
    const pool = [...(T.all || []), ...(typeof Mess !== 'undefined' ? Mess.people() : []), ...(typeof Badminton !== 'undefined' ? [...(Badminton.cast || []), ...(Badminton.vcast || [])] : []), ...(typeof Cricket !== 'undefined' && Cricket.cast || [])]
      .filter(q => (q.id === name || q.name === name) && !q.off && (q.f ?? 0) === w.f && hypot(q.x - w.x, q.v - w.v) < 30)
      .sort((a, b) => hypot(a.x - w.x, a.v - w.v) - hypot(b.x - w.x, b.v - w.v));
    return pool[0] || {};
  },
  stop() { const g = this.last, c = Night.c; this.last = null; if (!g || !c) return; g.gain.cancelScheduledValues(c.currentTime); g.gain.setTargetAtTime(0, c.currentTime, .05); const q = Choir.live.find(q => q.g === g); for (const s of q?.all || []) try { s.stop(c.currentTime + .3); } catch { /* it had ended */ } },
  /** Which sentences of [takes] stand for these words: as many, about as long, asking where they ask. [[at, take], …], all within [long] seconds. */
  pick(takes, text, long) {
    const parts = (text.match(/[^.!?…]+[.!?…]*/g) || []).filter(q => /[a-z]/i.test(q)), room = long - .35, all = parts.reduce((n, q) => n + q.length, 0) || 1, out = []; let t = .06;
    for (const q of parts) { const left = room - t, want = min(left, q.length * .064, room * q.length / all - .15), ask = /\?/.test(q), fits = takes.filter(k => k[1] <= left && (k[2] === 0) === ask); if (!fits.length) break;
      fits.sort((a, b) => abs(a[1] - want) + (this.used.includes(a) ? .6 : 0) - abs(b[1] - want) - (this.used.includes(b) ? .6 : 0)); const k = fits[random() < .3 && fits[1] && abs(fits[1][1] - want) < .5 ? 1 : 0]; out.push([t, k]); this.used.push(k); if (this.used.length > 9) this.used.shift(); t += k[1] + rnd(.18, .34); }
    return out;
  },
  /** [long]: for how many seconds the line stands there. */
  say(name, text, long, w) {
    this.stop(); if (!name || name === 'Me' || !Night.c || !w || !/[a-z]/i.test(text)) return; const c = Night.c, p = this.who(name, w), n = this.hash(p.id || name), v = this.bufs[(p.look?.she ? 0 : 4) + this.voice(p.id || name)]; if (!v) return;
    const rate = .96 + .09 * n - (p.look?.grey ? .05 : 0), all = this.pick(v.takes, text, long * rate); if (!all.length) return;
    const g = this.last = Choir.way(p.x, p.v, .05, this.GAIN, long + 1), low = c.createBiquadFilter(), low2 = c.createBiquadFilter(); for (const f of [low, low2]) { f.type = 'lowpass'; f.frequency.value = this.SOFT; f.Q.value = .5; } low.connect(low2).connect(g); const live = Choir.live.find(q => q.g === g);
    for (const [at, k] of all) { const s = c.createBufferSource(); s.buffer = v.a; s.playbackRate.value = rate; s.connect(low); s.start(c.currentTime + at / rate, max(0, k[0] - .06), k[1] + .14); live?.all.push(s); }
  },
};
