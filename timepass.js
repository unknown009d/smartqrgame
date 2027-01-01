'use strict';
// Time that passes without anybody noticing: with Xiktok (reels.js) and with closed eyes (eyes.js). The campus's clock only ever runs forward here.
//   Xiktok: after [LOOK] seconds of it the clock runs [RATE] minutes a second for as long as they go on, whatever they watch: about half an hour for each video.
//     The phone's clock, the light and the people move along behind it. They only think of it when they look up.
//   Meditation: the minutes are gone when the eyes open ([DEEP] after the flight, [BREATH] for the breathing alone).
// Xiktok holds still for [HOLD] seconds at what the day has to offer ([STOPS]), at the [hard] ones for good; meditation ends there. Never into the night.
const TimePass = {
  LOOK: 2.5, RATE: 2, HOLD: 7, DEEP: 60, BREATH: 20,
  /** Breakfast, the bus to work, lunch, the end of the day, dinner, midnight. At a [hard] one the time stands as long as it always does; the others are only stopped at once. */
  STOPS: [[480], [583], [780], [1074, true], [1260], [1425, true]],
  sec: 0, held: 0, moved: 0, up: 0, lit: 0, n: 0,

  // ---- The clock ----
  /** Not where a story keeps the time itself. */
  get may() {
    const b = document.body.classList, m = Sky.shown(); if (!Own.on || Own.L?.base !== 'nielit' || b.contains('title') || b.contains('touring') || typeof Visit !== 'undefined' && Visit.on) return false;
    if (Haunt.on || Haunt.frozen || Trap.on || Trap.plugged || Endings.on || Home.on || Den.locked || Hostel.fade || Hostel.scene || typeof Dawn !== 'undefined' && Dawn.on || typeof Dream !== 'undefined' && Dream.on) return false;
    return !/^(story|midnight)$/.test(Sky.pick) && performance.now() - Sky.since > Sky.SWEEP && m >= 360 && !(m >= 1074 && m < 1095); // about six the bus comes, and nobody misses it because of this
  },
  /** How many of [n] minutes there is room for now. */
  room(n) { if (!this.may) return 0; const m = Sky.shown(); for (const [at, hard] of this.STOPS) if (m < at - (hard ? 0 : 6) && m + n > at) return at - m; return m >= 1425 ? 0 : n; },
  /** The clock goes [n] minutes ahead, and on from there. */
  shift(n) {
    if (!/^\d/.test(Sky.pick)) { const m = Sky.shown(); Sky.choose(`${floor(m / 60)}:${String(floor(m % 60)).padStart(2, '0')}`, true, false); Sky.pickAt -= m % 1 * 6e4; } Sky.pickAt -= n * 6e4;
  },
  /** The hour as one would say it. */
  word(m = Sky.shown()) {
    const H = ['twelve', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven'], h = floor(m / 60), q = m % 60, a = H[h % 12], b = H[(h + 1) % 12]; return q < 6 ? a : q < 23 ? `past ${a}` : q < 38 ? `half past ${a}` : q < 53 ? `a quarter to ${b}` : `almost ${b}`;
  },
  /** What they think when they see how late it is. */
  line(l) { const m = Sky.shown(), t = this.word(m); return m >= 776 && m < 800 ? 'It’s lunch time already.' : m >= 1064 && m < 1080 ? 'It’s almost six. Where did the day go?' : m >= 1254 && m < 1275 ? 'It’s nine already. Time for dinner.' : l[this.n++ % l.length].replace('#', t); },
  SCROLLED: ['It’s # already? I only wanted to watch one.', 'It’s #. I only looked at my phone for a minute.', 'Where did the time go? It’s # now.'],
  RESTED: ['It’s # now. It felt like five minutes.', 'It’s # already. I didn’t notice the time at all.'],

  // ---- Xiktok ----
  tick(dt) {
    const R = Reels, on = R.on && R.play && !(typeof Pause !== 'undefined' && Pause.on) && !Haunt.frozen;
    if (on && (this.sec += dt) > this.LOOK && (this.held -= dt) <= 0 && this.may) {
      const m = Sky.shown(), stop = this.STOPS.find(([at]) => m < at && m + this.RATE * dt >= at); let n = this.RATE * dt; if (m >= 1425) n = 0; else if (stop) { n = max(0, stop[0] - m); this.held = this.HOLD; }
      if (n) { this.shift(n); this.moved += n; if ((this.lit -= dt) <= 0) { this.lit = .25; Sky.keptAt = -1e9; } }
    }
    if (!on && this.sec) { this.sec = 0; if (this.moved) { Sky.keptAt = -1e9; Folk.due = true; } } // whoever was still on their way has arrived
    // They look up
    if (R.on || Desk.on || document.body.classList.contains('raised')) { this.up = 0; return; } this.up += dt; if (this.moved && this.up > .9) { const n = this.moved; this.moved = 0; if (n >= 12 && this.may && !Folk.with && !Folk.now) Folk.say(['Me', this.line(this.SCROLLED)]); }
  },

  // ---- Closed eyes ----
  /** The eyes are about to open. Returns how many minutes have gone. */
  slept(gain) { const n = gain > 0 ? this.room(gain > .1 ? this.DEEP : this.BREATH) : 0; if (n < 5) return 0; this.shift(n); Sky.keptAt = -1e9; Folk.due = true; return n; },
};
{ const f = Reels.tick; Reels.tick = function (dt) { f.call(this, dt); TimePass.tick(dt); }; }
