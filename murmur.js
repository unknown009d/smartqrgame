'use strict';
// How people talk here: the hush-hush one hears on the blind walk (choir.js), whispered syllables that are no words, for as long as their
// line stands there. What they say is only ever in the subtitle. Thoughts and the player's own lines make no sound, and with Q nothing does.
const Murmur = {
  OF: ['shva', 'shi', 'to', 'ki', 'te', 'gu', 'shi', 'dim', 'la', 've'], last: null,
  hash: s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 9973; return h / 9973; },
  /** Who says it, and where they are. */
  who(name, w) {
    const T = Folk; return T.with?.g.find(q => q.name === name || q.id === name) || (name === 'Teacher' || /voice$/.test(name) ? T.classes?.find(k => k.in)?.t : null) || (name === 'Hostel guard' && Hostel.scene ? {x: Hostel.scene.at[0], v: Hostel.scene.at[1]} : name === 'Man on the road' ? {x: Loop.near(w)[1], v: Loop.near(w)[2]} : name === 'Driver' && Bus.s ? Bus.where(Bus.s.at) : T.all?.find(q => (q.id === name || q.name === name) && !q.off && q.f === w.f && hypot(q.x - w.x, q.v - w.v) < 25)) || {};
  },
  stop() { const g = this.last, c = Night.c; this.last = null; if (!g || !c) return; g.gain.cancelScheduledValues(c.currentTime); g.gain.setTargetAtTime(0, c.currentTime, .04); const q = Choir.live.find(q => q.g === g); for (const s of q?.all || []) try { s.stop(c.currentTime + .25); } catch { /* it had ended */ } },
  /** [long]: for how many seconds the line stands there. */
  say(name, text, long, w) {
    this.stop(); if (!name || name === 'Me' || !Night.c || !Choir.buf || !w || !/[a-z]/i.test(text)) return; const p = this.who(name, w), n = this.hash(name), rate = (p.look?.she ? 1.08 : .92) + .10 * n, len = min(long - .3, .5 + text.length * .045), g = this.last = Choir.way(p.x, p.v, .35, .55, len + 1);
    for (let t = 0, i = 0; t < len; i++) { Choir.say(g, '~' + this.OF[floor(random() * this.OF.length)], t, rate * rnd(.95, 1.05), rnd(.35, 1), .16); t += rnd(.11, .19) + (i % 4 === 3 ? rnd(.12, .3) : 0); }
  },
};
