'use strict';
// Cached-snapshot tilted loading screen (intro.js).
// - Starts pure #0c0b0a black instantly on first paint.
// - Picks ONE snapshot per visit (never repeating localStorage.lastLoadShot, never cycling to a second image).
// - Drop any image (.png, .webp, .jpg, .jpeg) into simulator/loading-images/ — serve.py lists every file automatically.
// - First-time visitors auto-transition cleanly to the Title screen; returning visitors press Space (or click) to enter.
const Intro = {
  GAME_TITLE: '', // Set final game title here whenever decided (kept empty by default).
  SHOTS: [
    'load-1.webp',
    'load-2.webp',
    'load-3.webp',
  ],
  TIPS_SHARED: [
    ['After three the library is very quiet.'],
    ['In the evening the badminton court is free.'],
  ],
  TIPS_BY_MODE: {
    keys: [
      [['H'], ' brings up your phone. ', ['E'], ' or ', ['Right-Click'], ' works too.'],
      ['Hold ', ['Tab'], ' to switch items. Press ', ['E'], ' inside for your pocket.'],
      ['Press ', ['F'], ' with a cup in hand to take a sip.'],
      ['Press ', ['I'], ' while holding the phone to check the back.'],
    ],
    xbox: [
      ['Hold ', ['LT'], ' to lift your phone. Use ', ['D-pad'], ' + ', ['A'], ' inside.'],
      ['Press ', ['Y'], ' for your bag by day, or torch at night.'],
      ['Press ', ['D-pad Right'], ' while holding the phone to check the back.'],
      ['Press ', ['X'], ' to talk to the app.'],
    ],
    sony: [
      ['Hold ', ['L2'], ' to lift your phone. Use ', ['D-pad'], ' + ', ['Cross'], ' inside.'],
      ['Press ', ['Triangle'], ' for your bag by day, or torch at night.'],
      ['Press ', ['D-pad Right'], ' while holding the phone to check the back.'],
      ['Press ', ['Square'], ' to talk to the app.'],
    ],
    touch: [
      ['Tap the phone on the side to take it out.'],
      ['Push the stick out of the ring to run.'],
      ['Tap the flip icon to see the back of the phone.'],
      ['Tap the inspect icon to see it from near.'],
    ],
  },
  mode: 'keys',
  on: false,
  canSkip: false,
  isReady: false,
  imgDone: false,
  finishing: false,
  dismissed: false,
  startedAt: 0,
  imgShownAt: 0,
  el: null,
  onEnter: null,
  barVal: 0.08,
  barTimer: null,
  padTimer: null,
  imgFallbackTimer: null,

  detectPad() {
    let all = [];
    try { all = [...(navigator.getGamepads?.() || [])].filter(p => p?.connected && p.buttons?.length > 1); } catch {}
    const gp = all.find(p => p.mapping === 'standard') || null;
    if (!gp) return null;
    return /054c|dualsense|dualshock|playstation/i.test(gp.id || '') ? 'sony' : 'xbox';
  },

  detectMode() {
    const pad = this.detectPad();
    if (pad) return pad;
    try {
      if (matchMedia('(pointer:coarse)').matches || innerWidth <= 900) return 'touch';
    } catch {}
    return 'keys';
  },

  tipsFor(mode) {
    const own = this.TIPS_BY_MODE[mode] || this.TIPS_BY_MODE.keys;
    return [...own, ...this.TIPS_SHARED];
  },

  applyMode(mode, rerollTip = false) {
    if (!this.el) return;
    this.mode = mode;
    this.el.dataset.mode = mode;
    const go = this.el.querySelector('.intro-go');
    if (go) {
      if (mode === 'touch') {
        go.innerHTML = '<span>Tap to continue</span>';
      } else if (mode === 'keys') {
        go.innerHTML = '<span class="ic-click" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="6" y="2.5" width="12" height="19" rx="6"/><path d="M12 2.5V10H6.2A5.8 5.8 0 0 1 12 2.5Z" fill="currentColor"/><line x1="6" y1="10" x2="18" y2="10"/></svg></span><span>Click to continue</span>';
      } else {
        const key = mode === 'sony' ? 'Cross' : 'A';
        go.innerHTML = `<kbd>${key}</kbd><span>Continue</span>`;
      }
    }
    if (rerollTip) {
      const tip = this.pickNoRepeat(this.tipsFor(mode), 'lastLoadTip_' + mode, t => this.tipKey(t));
      const p = this.el.querySelector('.intro-tip p');
      if (p) this.renderTip(p, tip);
    }
  },

  /** The loading picture is there to be seen (or takes too long). Building the campus keeps the browser busy for seconds: begun earlier, all of that would be spent on an empty page. */
  shown() {
    const t0 = performance.now();
    return new Promise(done => {
      const look = () => { if (!this.on || this.imgDone || performance.now() - t0 > 2500) this.rest().then(done); else setTimeout(look, 40); };
      look();
    });
  },
  /** So much is loaded; and a moment for the browser to show it. */
  rest(val) {
    if (val) this.setBar(val, 400);
    return new Promise(done => { let once = false; const go = () => { if (!once) { once = true; setTimeout(done, 20); } }; requestAnimationFrame(() => requestAnimationFrame(go)); setTimeout(go, 160); /* a page in the background draws nothing */ });
  },
  /** A file didn't come, or one of them broke off: once more by itself, then a word and a way out. Nobody waits before a picture that never ends. */
  begun: false,
  trouble() {
    if (this.begun) return;
    let n = 9; try { n = +sessionStorage.getItem('sim_again') || 0; sessionStorage.setItem('sim_again', n + 1); } catch {}
    if (n < 1) { location.reload(); return; }
    const f = document.getElementById('fail'), a = document.createElement('a'); if (!f) return;
    a.href = location.href; a.textContent = 'Load it again'; f.hidden = false; f.replaceChildren('Something went wrong while loading. ', a); this.quit();
  },

  setBar(val, ms = 600) {
    this.barVal = Math.max(this.barVal, Math.min(1, val));
    if (this.bar) {
      this.bar.style.transition = `--p ${ms}ms cubic-bezier(.22,.61,.36,1), opacity .3s ease`;
      this.bar.style.setProperty('--p', this.barVal.toFixed(3));
    }
  },

  renderTip(el, tip) {
    el.replaceChildren();
    const parts = Array.isArray(tip) ? tip : [tip];
    for (const part of parts) {
      if (Array.isArray(part)) {
        const k = document.createElement('kbd');
        k.textContent = part[0];
        el.append(k);
      } else {
        el.append(document.createTextNode(part));
      }
    }
  },

  tipKey(tip) {
    return Array.isArray(tip) ? tip.map(p => Array.isArray(p) ? `[${p[0]}]` : p).join('') : String(tip);
  },

  pickNoRepeat(list, key, toId = x => x) {
    if (!list.length) return '';
    let last = '';
    try { last = localStorage.getItem(key) || ''; } catch {}
    const pool = list.length > 1 ? list.filter(x => toId(x) !== last) : list;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    try { localStorage.setItem(key, toId(pick)); } catch {}
    return pick;
  },

  init() {
    if (this.el) return;
    this.startedAt = performance.now();
    this.on = true;
    this.returning = false;
    try { this.returning = localStorage.getItem('sim_seen_intro') === '1'; } catch {}
    document.body.classList.add('intro-on');

    const el = this.el = document.createElement('div');
    el.id = 'intro';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-label', 'Loading campus');

    el.innerHTML = `<div class="intro-frame"><img class="intro-img" alt="" draggable="false" decoding="async" loading="eager"><div class="intro-vignette"></div></div>
      <div class="intro-title"></div>
      <aside class="intro-tip"><span class="it-ic" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 18.2v-7.4"/><circle cx="12" cy="6.6" r="1.5" fill="currentColor" stroke="none"/></svg></span><p></p></aside>
      <div class="intro-foot" aria-hidden="true"><svg class="intro-ring" viewBox="0 0 40 40"><circle class="intro-ring-track" cx="20" cy="20" r="16"/><circle class="intro-ring-fill" cx="20" cy="20" r="16"/></svg><i class="intro-shine"></i></div>
      <button type="button" class="intro-go"><kbd>Space</kbd><span>Continue</span></button>`;

    el.querySelector('.intro-title').textContent = this.GAME_TITLE;
    document.body.append(el);
    this.applyMode(this.detectMode(), true);

    const img = el.querySelector('.intro-img');
    this.bar = el.querySelector('.intro-foot');

    // Keep tip hidden until the image is ready so the frame reads as one deliberate loading card.
    this.setBar(0.16, 450);

    const revealImg = () => {
      if (this.dismissed || !this.el || !img.isConnected) return;
      if (!img.classList.contains('loaded')) {
        this.imgShownAt = performance.now();
        img.classList.add('loaded');
      }
    };

    const finishImg = loaded => {
      if (loaded) revealImg();
      if (this.imgDone || this.dismissed) return;
      this.imgDone = true;
      clearTimeout(this.imgFallbackTimer);
      el.classList.add('has-tip');
      this.setBar(this.isReady ? 0.82 : 0.3, 500);
      this.maybeFinish();
    };

    // Safety cap: if an image stalls or fails on slow connections, still reveal the tip and finish loading cleanly
    this.imgFallbackTimer = setTimeout(() => finishImg(false), 4500);

    const loadShot = shot => {
      if (!shot || this.dismissed) { img.remove(); finishImg(false); return; }
      this.setBar(0.36, 550);
      let settled = false, again = false;
      const onOk = () => {
        if (settled) return;
        settled = true;
        if (typeof img.decode === 'function') {
          img.decode().catch(() => {}).then(() => finishImg(true));
        } else {
          finishImg(true);
        }
      };
      img.onload = onOk;
      img.onerror = () => {
        console.warn('[Intro] failed to load:', shot);
        // If loading-images/ failed for any reason, try the local fallback once
        if (!again && shot.startsWith('loading-images/') && this.SHOTS.length) {
          again = true;
          const fb = this.pickNoRepeat(this.SHOTS, 'lastLoadShot');
          if (fb && fb !== shot) { img.src = fb; return; }
        }
        img.remove();
        finishImg(false);
      };
      img.fetchPriority = 'high';
      img.src = shot;
      if (img.complete && img.naturalWidth > 0) onOk();
    };

    fetch('loading-images/', {cache: 'no-store'})
      .then(r => (r.ok ? r.json() : null))
      .then(data => {
        const list = Array.isArray(data?.images) && data.images.length ? data.images : this.SHOTS;
        loadShot(this.pickNoRepeat(list, 'lastLoadShot'));
      })
      .catch(() => {
        loadShot(this.pickNoRepeat(this.SHOTS, 'lastLoadShot'));
      });

    // Gentle mid-load trickle so the bar feels alive while the scene & shaders warm up
    this.barTimer = setInterval(() => {
      if (this.dismissed || this.finishing) { clearInterval(this.barTimer); return; }
      if (!this.imgDone) this.setBar(this.barVal + 0.03, 500);
      else if (!this.isReady && this.barVal < 0.78) this.setBar(this.barVal + 0.03, 550);
    }, 650);

    // Use click (not pointerdown) so Chromium reliably grants requestPointerLock on the first click.
    el.addEventListener('click', () => {
      if (this.canSkip) this.dismiss(true, true);
    });
    el.querySelector('.intro-go')?.addEventListener('click', e => {
      e.stopPropagation();
      if (this.canSkip) this.dismiss(true, true);
    });
    this._onKey = e => {
      if (!this.on) return;
      if (!this.isReady) { e.stopPropagation(); return; } // there is no campus yet to walk in
      if (this.canSkip && (e.key === ' ' || e.key === 'Enter')) {
        e.preventDefault();
        e.stopPropagation();
        this.dismiss(true, false);
      }
    };
    this._onPad = () => {
      const p = this.detectPad();
      if (p && p !== this.mode) this.applyMode(p, true);
    };
    addEventListener('gamepadconnected', this._onPad);
    this.padTimer = setInterval(() => {
      if (!this.on || this.dismissed) { clearInterval(this.padTimer); return; }
      const p = this.detectPad();
      if (p && p !== this.mode) this.applyMode(p, true);
      if (this.canSkip && p) {
        try {
          const gp = [...(navigator.getGamepads?.() || [])].find(g => g?.connected && g.mapping === 'standard');
          if (gp && (gp.buttons[0]?.pressed || gp.buttons[9]?.pressed)) this.dismiss(true);
        } catch {}
      }
    }, 140);
    addEventListener('keydown', this._onKey, true);
  },

  ready(opts = {}) {
    if (this.isReady || !this.el) return;
    this.isReady = true;
    try { sessionStorage.removeItem('sim_again'); } catch {}
    this.onEnter = opts.enter || null;
    if (this.imgDone) this.setBar(0.84, 650);
    this.maybeFinish();
  },

  maybeFinish() {
    if (!this.isReady || !this.imgDone || this.finishing || this.dismissed || !this.el) return;
    this.finishing = true;
    clearInterval(this.barTimer);

    // Hold a calm reading beat AFTER the image is visible (never hit 100% on a black screen)
    const sinceImg = this.imgShownAt ? performance.now() - this.imgShownAt : 9999;
    const minHold = this.returning ? 2200 : 3200;
    const hold = Math.max(650, minHold - sinceImg);
    this.setBar(1, hold);

    setTimeout(() => {
      if (this.dismissed || !this.el) return;
      if (this.returning) {
        this.canSkip = true;
        this.el.classList.add('can-skip');
      } else {
        try { localStorage.setItem('sim_seen_intro', '1'); } catch {}
        this.dismiss(false);
      }
    }, hold + 120);
  },

  /** Away with it at once: there is nothing to go into. */
  quit() { if (this.on || this.el) { this.onEnter = null; this.dismiss(false); if (this.el) this.el.style.display = 'none'; } },

  dismiss(enterDirect, fromClick = false) {
    if (this.dismissed || !this.el) return;
    this.dismissed = true;
    this.canSkip = false;
    clearInterval(this.barTimer);
    clearInterval(this.padTimer);
    clearTimeout(this.imgFallbackTimer);
    if (enterDirect && this.onEnter) {
      try { this.onEnter(fromClick); } catch {}
    }
    this.el.classList.add('fade-out');
    document.body.classList.remove('intro-on');
    removeEventListener('keydown', this._onKey, true);
    if (this._onPad) removeEventListener('gamepadconnected', this._onPad);
    setTimeout(() => {
      this.on = false;
      this.el?.remove();
      this.el = null;
    }, 580);
  },
};

document.addEventListener('DOMContentLoaded', () => Intro.trouble()); // every script has had its turn by then: has main.js begun?
if (document.body) Intro.init();
else addEventListener('DOMContentLoaded', () => Intro.init(), {once: true});
