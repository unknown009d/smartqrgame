'use strict';
// The keys of the games, at the bottom of the picture (the owner, 2027-01-01: "people need that initial help there. Even gamers get confused and press left click").
// One row for all sports. Each key goes away for good once it has been used in that sport; the next one takes its place. Never sentences, only a key and a word or two.
// A new sport: one more list in LISTS, and its global in GAMES. [key, how the key is written, what it does]; the key as main.js gets it, ' ' also counts for the left mouse button, 'v' for the right one.
const SportKeys = {
  ROOM: 4, // so many at once
  LISTS: {
    badminton: [[' ', 'Space', 'Hold to hit'], ['f', 'F', 'Smash'], ['e', 'E', 'Focus'], ['shift', 'Shift + Space', 'Dive'], ['v', 'V', 'Trick'], ['b', 'B', 'Leave']],
    volleyball: [[' ', 'Space', 'Hold to hit'], ['f', 'F', 'Spike'], ['e', 'E', 'Focus'], ['shift', 'Shift + Space', 'Dive'], ['b', 'B', 'Leave']],
    carrom: [['ad', 'A D', 'Slide'], [' ', 'Space', 'Hold to shoot'], ['f', 'F', 'Power shot'], ['e', 'E', 'Focus']], // it has a button of its own for leaving
    cricket: [[' ', 'Space', 'Hold, let go to hit'], ['ad', 'A D', 'Where to'], ['f', 'F', 'High or low shot'], ['ws', 'W S', 'Front or back foot'], ['e', 'E', 'Focus'], ['v', 'V', 'Leave the ball'], ['b', 'B', 'Leave']],
    pet: [['mouse', 'Mouse', 'Stroke']], // pet.js
    come: [['b', 'B', 'Put the bat back']], // walking to the stumps with it
    hunt: [[' ', 'Space', 'Push the leaves away'], ['b', 'B', 'Leave']], // the ball is in the khai
    coin: [[' ', 'Space', 'Give the coin']], // the toss
    tossing: [[' ', 'Space', 'Toss the ball up']],
    midTap: [[' ', 'Space', 'Tap the bats']], midSwap: [[' ', 'Space', 'Swap bats']],
    running: [[' ', 'Space', 'Run']],
    catching: [[' ', 'Space', 'Catch']], throwing: [[' ', 'Space', 'Throw']],
    noball: [[' ', 'Space', 'No ball']],
    bowling: [['w', 'W A S D', 'Where it lands'], [' ', 'Space', 'Hold for power'], ['v', 'V', 'Swing or spin']],
    shift: [[' ', 'Space', 'Move this fielder']], place: [[' ', 'Space', 'Stand here'], ['b', 'B', 'Never mind']],
    release: [[' ', 'Space', 'Press at the line']],
  },
  MOUSE: '<svg viewBox="0 0 18 24" width="16" height="22" aria-hidden="true"><rect x="1.5" y="1.5" width="15" height="21" rx="7.5" fill="#0009" stroke="#f6efe2" stroke-width="1.9"/><path d="M9 1.5a7.5 7.5 0 0 0-7.5 7.5v2H9z" fill="#f6efe2"/></svg>',
  used: null, shown: '', going: 0,
  GAMES: () => [['cricket', typeof Cricket !== 'undefined' && Cricket], ['badminton', typeof Badminton !== 'undefined' && Badminton], ['volleyball', typeof Volleyball !== 'undefined' && Volleyball], ['carrom', typeof Carrom !== 'undefined' && Carrom], ['pet', typeof Pet !== 'undefined' && Pet]],
  /** The list that counts now. A game may name another one in play.keys, or '' for none. */
  get now() { const g = this.GAMES().find(q => q[1]?.play); return g ? g[1].play.keys ?? g[0] : ''; },
  load() { if (this.used) return; try { this.used = new Set(JSON.parse(localStorage.getItem('sim_sportkeys') || '[]')); } catch { this.used = new Set(); } },
  /** A key was pressed. */
  press(k, shift) {
    const g = this.now; if (!g || !this.LISTS[g] || typeof Folk !== 'undefined' && Folk.with) return; this.load(); if (k === ' ' && shift) k = 'shift'; if (k === 'a' || k === 'd') k = 'ad'; if (g === 'cricket' && (k === 'w' || k === 's')) k = 'ws'; if (k === 'escape') k = 'b';
    const id = `${g}:${k}`; if (this.used.has(id) || !this.LISTS[g].some(q => q[0] === k)) return; this.used.add(id); try { localStorage.setItem('sim_sportkeys', JSON.stringify([...this.used])); } catch {}
    const e = document.querySelector(`#hint-sport [data-k="${k}"]`); if (e) { e.classList.add('ok'); this.going = performance.now() + 420; }
  },
  /** Now is the moment for this key: it lights up (cricket, the first balls). */
  light(k, on) { const e = document.querySelector(`#hint-sport [data-k="${k}"]`); if (e && !this.going) e.classList.toggle('now', on); },
  show() {
    if (this.going) { if (performance.now() < this.going) return; this.going = 0; this.shown = '-'; }
    this.load(); const g = this.now, again = g === 'coin' || g === 'midSwap' /* asked in every match, and nobody would guess it */ || typeof Cricket !== 'undefined' && !!Cricket.play?.remind /* everybody waits for the player: say it once more */, l = g && !(typeof Pad !== 'undefined' && Pad.on) ? this.LISTS[g].filter(q => again || !this.used.has(`${g}:${q[0]}`)).slice(0, this.ROOM) : [], key = g + l.map(q => q[0]).join(); if (key === this.shown) return; this.shown = key;
    let el = document.getElementById('hint-sport'); if (!el) { if (!l.length) return; el = document.createElement('div'); el.id = 'hint-sport'; el.className = 'art-kbd-hint'; el.setAttribute('aria-hidden', 'true'); document.body.append(el); }
    if (l.length) el.innerHTML = l.map(([k, t, w]) => `<span class="art-kbd-hint on" data-k="${k}">${t.split(' ').map(q => q === '+' ? '<i>+</i>' : `<kbd>${q}</kbd>`).join('')}${k === ' ' ? this.MOUSE : ''}<span>${w}</span></span>`).join('');
    el.classList.toggle('on', !!l.length);
  },
};
addEventListener('keydown', e => { if (!e.repeat) SportKeys.press(e.key.toLowerCase(), e.shiftKey); }, true);
document.addEventListener('mousedown', e => { if (document.body.classList.contains('caught') && (e.button === 0 || e.button === 2)) SportKeys.press(e.button ? 'v' : ' '); }, true);
setInterval(() => SportKeys.show(), 150);
