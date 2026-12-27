'use strict';
// Looking around by turning the phone itself, wherever the browser tells how it's held: only on a safe address
// (https or localhost), and on an iPhone only once they've said yes. Only changes count, so any way of holding it is
// straight ahead, and dragging works all the same.
const Gyro = {
  has: false, on: true, x: 0, y: 0, was: null, at: 0,
  /** A little more than they really turn: nobody wants to spin round on a chair. */
  WIDE: 1.25,
  /** [ok]: whether they look through their own eyes just now. */
  init(ok) { this.ok = ok; try { this.on = localStorage.getItem('gyro') !== 'off'; } catch {} if (typeof DeviceOrientationEvent === 'undefined') return; this.asks = typeof DeviceOrientationEvent.requestPermission === 'function'; this.hear(); },
  /** It's there but the browser keeps it to itself, as Brave does until one allows it. */
  get kept() { return !this.has && (!!this.none || !isSecureContext); },
  told_(hint) { if (!this.kept || !Touch.on || this.on === false) return; try { if (localStorage.getItem('gyro-told')) return; localStorage.setItem('gyro-told', '1'); } catch {} hint('This browser blocks the gyro. Pause shows how to allow it.', 9); },
  HOW: () => !isSecureContext ? ['Browsers only share the gyro with a safe address, one that begins with https.'] : ['Your browser doesn’t let this page feel how the phone turns. Brave blocks that until you allow it.', 'Tap the three dots, then Settings, Site settings, Motion sensors, and switch it on.', 'Then load this page again.'],
  hear() { this.told ??= e => this.turn(e); for (const k of ['deviceorientation', 'deviceorientationabsolute']) { removeEventListener(k, this.told); addEventListener(k, this.told); } },
  /** An iPhone wants to be asked, and only while something is being tapped; others just tell. */
  ask() { if (this.asks && !this.has && this.on) DeviceOrientationEvent.requestPermission().then(q => { if (q === 'granted') this.hear(); }).catch(() => {}); },
  set(on) { this.on = on; this.x = this.y = 0; this.was = null; try { localStorage.setItem('gyro', on ? 'on' : 'off'); } catch {} if (on) this.ask(); },
  turn(e) {
    if (e.alpha === null || e.beta === null || e.gamma === null) { this.none = true; return; } if (e.type === 'deviceorientation') this.own = true; else if (this.own) return; /* with the compass only where there is nothing else */ if (!this.has) { this.has = true; document.body.classList.add('tilts'); }
    // The way the phone's back looks, east, north and up; its other two sides for when that is nearly straight down
    const a = e.alpha * RAD, b = e.beta * RAD, c = e.gamma * RAD, A = sin(a), B = sin(b), C = sin(c), p = cos(a), q = cos(b), r = cos(c), m = [p * r - A * B * C, -q * A, p * C + r * A * B, r * A + p * B * C, p * q, A * C - p * r * B, -q * C, B, q * r], w = this.was, now = performance.now(), late = now - this.at > 400; this.was = m; this.at = now;
    if (!w || late || !this.on || !this.ok()) { this.x = this.y = 0; return; }
    const up = -m[8], steep = cl((abs(up) - .82) / .14, 0, 1), flat = ang(atan2(-m[2], -m[5]) - atan2(-w[2], -w[5])); let round = 0; for (let i = 0; i < 3; i++) round += (m[i] * w[i + 3] - m[i + 3] * w[i]) / 2;
    const x = mix(flat, round, steep), y = Math.asin(cl(w[8], -1, 1)) - Math.asin(cl(m[8], -1, 1)); if (abs(x) > .7 || abs(y) > .7) return; this.x += x * this.WIDE; this.y -= y;
  },
  /** What they've turned since, smoothed: right and down. */
  take(dt) { if (!this.ok()) this.x = this.y = 0; const k = 1 - exp(-dt * 24), x = this.x * k, y = this.y * k; this.x -= x; this.y -= y; return {x, y}; },
};
