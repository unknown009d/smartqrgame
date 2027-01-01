'use strict';
// Cricket on a phone or a tablet. Batting is a finger over the glass: that way the ball goes, the longer the harder, a really long one goes up. Everything else is ONE button under the right thumb that shows what it does now (bat, run, catch, throw, bowl), and at most two small ones beside it.
// The other sports' buttons (touch.js, #sport-…) are never shown here. Cricket.hud() calls show() every moment.
const CricketTouch = {
  ICONS: {
    bat: '<path d="m13.5 10.500 -8.300 8.300a1.800 1.800 0 0 1-2.500-2.500l8.300-8.300a1 1 0 0 1 1.400 0l1.100 1.100a1 1 0 0 1 0 1.400z"/><path d="m12.700 8.800 5.600-5.600"/><circle cx="18.500" cy="16.500" r="2.700"/>',
    high: '<circle cx="6" cy="18" r="2.700"/><path d="M9 14c1.500-5 5-8.500 10.500-9.500"/><path d="m15.500 3 4.300 1.400-1.600 4.200"/>',
    eye: '<path d="M2.100 12.300a1 1 0 0 1 0-.7 10.700 10.700 0 0 1 19.800 0 1 1 0 0 1 0 .7 10.700 10.700 0 0 1-19.800 0"/><circle cx="12" cy="12" r="3"/>',
    run: '<path d="M4 16v-2.400C4 11.500 3 10.500 3 8c0-2.700 1.500-6 4.500-6C9.400 2 10 3.800 10 5.500c0 3.100-2 5.700-2 8.700V16a2 2 0 1 1-4 0z"/><path d="M20 20v-2.400c0-2.100 1-3.100 1-5.600 0-2.700-1.500-6-4.500-6C14.600 6 14 7.800 14 9.500c0 3.100 2 5.700 2 8.700V20a2 2 0 1 0 4 0z"/><path d="M16 17h4M4 13h4"/>',
    hands: '<circle cx="12" cy="6" r="3"/><path d="M3 11c0 6 3.500 10 9 10s9-4 9-10"/><path d="M7.500 12.500c.6 2.700 2.200 4 4.500 4s3.900-1.300 4.500-4"/>',
    throw: '<circle cx="7" cy="17" r="3"/><path d="M11 13 20 4"/><path d="M13.500 4H20v6.500"/>',
    ball: '<circle cx="12" cy="12" r="9"/><path d="M8.500 3.800c2.600 5 2.600 11.400 0 16.400M15.500 3.800c-2.600 5-2.600 11.400 0 16.400"/>',
    swap: '<path d="M3 12a9 9 0 0 1 15.300-6.400L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15.300 6.400L3 16"/><path d="M3 21v-5h5"/>',
    coin: '<circle cx="12" cy="12" r="9"/><path d="M12 7v10M9.500 9h3.700a1.700 1.700 0 0 1 0 3.400H9.500"/>',
    out: '<path d="M18 6 6 18M6 6l12 12"/>',
  },
  el: null, at: null, last: '',
  init() {
    const e = this.el = Object.assign(document.createElement('div'), {id: 'cric'}), add = (id, name) => { const b = document.createElement('button'); b.id = id; b.type = 'button'; b.ariaLabel = name; b.oncontextmenu = q => q.preventDefault(); e.append(b); return b; }; this.main = add('cric-main', ''); this.two = add('cric-two', ''); this.three = add('cric-three', 'Focus'); this.exit = add('cric-exit', 'Stop playing'); document.body.append(e); e.hidden = true;
    const w = () => Folk.w, on = (b, down, up) => { b.onpointerdown = q => { q.preventDefault(); q.stopPropagation(); try { b.setPointerCapture(q.pointerId); } catch {} b.classList.add('down'); down(q); }; b.onpointerup = b.onpointercancel = q => { if (!b.classList.contains('down')) return; b.classList.remove('down'); up?.(q); }; };
    on(this.main, q => { if (Cricket.play) { Cricket.onSpaceDown(w()); if (this.bats) this.at = {id: q.pointerId, x: q.clientX, y: q.clientY, t: q.timeStamp, button: true}; } }, q => { const g = this.at; this.at = null; if (Cricket.play && !g?.hit) Cricket.onSpaceUp(w()); });
    on(this.two, () => { if (!Cricket.play) return; if (Cricket.role === 'bowl') Cricket.onTrick(w()); else Cricket.onSmashPress(w()); }); on(this.three, () => Cricket.play && Cricket.onFocus(w())); on(this.exit, () => Cricket.play && Cricket.handOver(w()));
    // The finger over the picture, before the look gets it (main.js)
    document.addEventListener('pointerdown', q => { if (!this.bats || this.at || q.target.id !== 'stage') return; q.stopPropagation(); q.preventDefault(); this.at = {id: q.pointerId, x: q.clientX, y: q.clientY, t: q.timeStamp}; }, true);
    document.addEventListener('pointermove', q => { const g = this.at; if (!g || g.id !== q.pointerId) return; q.stopPropagation(); const dx = q.clientX - g.x, dy = q.clientY - g.y, l = hypot(dx, dy); if (l < 20) return; const turn = atan2(dx, -dy) / RAD, len = l / (min(innerHeight, innerWidth) * .42); if (!g.hit) { Cricket.cancelCharge(); g.hit = Cricket.play && Cricket.stroke(w(), turn, len); } else Cricket.steer(turn, len); }, true);
    const end = q => { const g = this.at; if (!g || g.id !== q.pointerId || g.button) return; this.at = null; if (!g.hit && this.bats && q.type === 'pointerup' && Cricket.play) Cricket.stroke(w(), 0, .35); }; document.addEventListener('pointerup', end, true); document.addEventListener('pointercancel', end, true);
  },
  /** What is under the thumb now. */
  show(pl) {
    if (!this.el) { if (!pl) return; this.init(); } const on = !!pl && Touch.on; if (this.el.hidden !== !on) this.el.hidden = !on; if (!on) { this.bats = false; this.at = null; this.last = ''; document.body.classList.remove('cric-walk'); return; }
    this.three.classList.toggle('on', pl.focusT > 0); this.three.classList.toggle('off', !(pl.focusT > 0) && pl.focusCd > 0); const r = Cricket.role, s = pl.state, M = Cricket.ME, b = pl.ball; const ask = Cricket.inMid ? pl.mid.ask : ''; this.bats = r === 'bat' && !Cricket.inMid && !(s === 'wait' && pl.call_) && ['wait', 'ready', 'runup', 'air'].includes(s) && !Wheel.on; let main = '', word = '', two = '', label = '', eye = false, hot = false;
    if (ask) { main = 'bat'; word = ask === 'midSwap' ? 'Swap' : 'Tap'; hot = true; } else if (s === 'hunt') { main = 'bat'; word = 'Push'; } else if (s === 'meet' || s === 'after') { if (pl.offer === 'coin') { main = 'coin'; word = 'Give'; } } else if (this.bats) { main = 'bat'; word = 'Hit'; two = 'high'; label = Cricket.high_ ? 'High' : 'Low'; eye = true; } else if ((r === 'bat' || r === 'run') && s === 'live' && b?.hit && !b.done) { main = 'run'; word = 'Run'; hot = !!pl.askRun; }
    else if (r === 'bowl') { if (pl.aimT) { main = 'throw'; word = 'Throw'; hot = true; } else if (s === 'wait' && pl.held) { main = 'ball'; word = 'Toss'; } else if (s === 'ready' || s === 'runup') { main = pl.shift || pl.eyed ? 'hands' : 'ball'; word = pl.shift ? 'Here' : pl.eyed ? 'Move' : s === 'ready' ? 'Power' : 'Let go'; if (!pl.let_ && !pl.shift && !pl.eyed) { two = 'swap'; label = Cricket.KINDS_[pl.kind][0]; } } else if (pl.cat?.throw || pl.who === M && s === 'live' && !b?.back) { main = 'hands'; word = 'Catch'; hot = true; } eye = true; }
    else if (r === 'ump') { const c = Cricket.umpCan(pl); if (c) { main = 'hands'; word = 'No ball'; } }
    else if (r === 'field') { eye = true; if (s === 'live' && pl.with === M) { if (pl.legging || pl.solo) { main = 'throw'; word = 'Throw'; hot = true; } } else if (pl.who === M && s === 'live' && !b?.done) { main = 'hands'; word = 'Catch'; hot = !!pl.cat; } }
    const walk = s === 'come' || (r === 'bat' || r === 'run') && s === 'wait' || (s === 'meet' || s === 'after') && !Wheel.on || s === 'hunt' || r === 'field' || r === 'ump' || r === 'bowl' && (s === 'ready' || s === 'wait') || s === 'claim', key = [main, word, two, label, eye, hot, walk, Cricket.high_].join(); if (key === this.last) return; this.last = key; document.body.classList.toggle('cric-walk', walk); if (!walk) Touch.drop();
    const put = (e, k, t) => { e.hidden = !k; if (k) { e.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${this.ICONS[k]}</svg>${t ? `<span>${t}</span>` : ''}`; if (t) e.ariaLabel = t; } }; put(this.main, main, word); put(this.two, two, label); put(this.three, eye ? 'eye' : '', ''); if (!this.exit.firstChild) put(this.exit, 'out', ''); this.main.classList.toggle('hot', hot); this.two.classList.toggle('hot', this.bats && Cricket.high_);
  },
};
