'use strict';
// Diegetic 3D wall-screen biometric attendance device rendered directly on the facepad model in WebGL.
// Styled in the same hand-inked, warm matte cel-shaded palette as the rest of the campus so it feels physically
// mounted on the lobby pillar instead of pasted from a separate digital screen.
// Each punch session randomly succeeds on try 1 (sudden), 2, 3, or 4, and failures rotate between three styles:
// varied red server/parser cards (keeping the intentional header overflow & overlapping Hindi/English fault box),
// inline red scanner feedback, and a center Capture Error dialog with a bottom dark scanner toast pill.
const Bio = {
  W: 512, H: 698,
  states: new Map(),
  texs: new Map(),
  gl: null,
  touch: null,
  said: false,

  ERRORS: [
    {head: "Didn't work, server not reachable", hi1: 'पार्सर से फ़ाइल पार्स करने में त्रुटि, पंक्ति 3:', hi2: 'अक्षर 3 पर।', en1: 'Error parsing the file from', en2: 'parser in line 3:character 3'},
    {head: 'Biometric sync timeout, gateway busy', hi1: 'सर्वर से उत्तर नहीं मिला, त्रुटि कोड 504:', hi2: 'पुनः प्रयास करें।', en1: 'Upstream gateway timeout on', en2: 'attendance.xov.xn:303/punch'},
    {head: 'Fingerprint mismatch, wipe sensor dry', hi1: 'अंगूठे का मिलान असफल, गुणवत्ता कम:', hi2: 'कृपया फिर दबाएं।', en1: 'Optical reader capture quality', en2: 'below threshold (score 0.13)'},
    {head: 'Attendance token expired, retry punch', hi1: 'सत्र समाप्त हो गया है, प्रमाणीकरण विफल:', hi2: 'पंजीकरण अमान्य।', en1: 'Session token rejected at', en2: 'line 3:character 3 (03:03)'},
    {head: 'Network dropped, offline cache full', hi1: 'नेटवर्क कनेक्शन टूट गया है, त्रुटि:', hi2: 'डेटा सहेजा नहीं गया।', en1: 'ERR_CONNECTION_RESET while', en2: 'posting to /today/capture'},
  ],
  INLINE_ERRS: [
    'Low quality. Press firmly again.',
    'Sensor damp. Wipe thumb and retry.',
    'Partial print detected. Try again.',
  ],
  CAPTURE_ERRS: [
    {title: 'Capture Error', line1: '720 - Device not ready -Pl connect', line2: 'Scanner! !', toast: 'Pl connect L1 Scanner'},
    {title: 'Capture Error', line1: '700 - Capture timeout -Place finger', line2: 'again! !', toast: 'L1 Scanner timed out'},
    {title: 'Capture Error', line1: '740 - Scanner disconnected -Check', line2: 'USB cable! !', toast: 'Pl reconnect L1 Scanner'},
    {title: 'Capture Error', line1: '730 - RD Service busy -Wait and', line2: 'retry! !', toast: 'RD Service not ready'},
  ],

  keyOf(o) {
    if (o?.id !== undefined && o?.id !== null) return String(o.id);
    return o && typeof o.x === 'number' && typeof o.v === 'number' ? `${o.x.toFixed(2)},${o.v.toFixed(2)}` : 'default';
  },
  stateOf(o) {
    const k = this.keyOf(o);
    let st = this.states.get(k);
    if (!st) {
      st = {tries: 0, needTries: 0, errIdx: 0, capIdx: -1, errMsg: '', failKind: '', phase: 'idle', agreed: false, idVal: '0313', exitTime: '', stampTime: '', respTime: '0.984', isClosing: false, loadT: 0, loadDur: 0, spinT: 0, okT: 0, resetAt: 0, npc: false, x: o?.x ?? 0, v: o?.v ?? 0};
      this.states.set(k, st);
    }
    return st;
  },
  fmt24Sec() {
    if (typeof Haunt !== 'undefined' && Haunt.on) return '3:03:03 AM';
    const d = typeof Sky !== 'undefined' && Sky.date ? Sky.date() : new Date(2026, 11, 28, 9, 46, 34);
    const p = n => String(n).padStart(2, '0');
    return `${d.getHours() % 12 || 12}:${p(d.getMinutes())}:${p(d.getSeconds())} ${d.getHours() < 12 ? 'AM' : 'PM'}`;
  },
  stampResult(st) {
    const d = typeof Sky !== 'undefined' && Sky.date ? Sky.date() : new Date(2026, 11, 28, 9, 46, 34);
    st.isClosing = !(typeof Haunt !== 'undefined' && Haunt.on) && d.getHours() >= 14;
    st.stampTime = this.fmt24Sec();
    st.respTime = (0.68 + random() * 0.72).toFixed(3);
  },
  pickNeed() {
    const r = random();
    if (r < .22) return 1;
    if (r < .56) return 2;
    if (r < .86) return 3;
    return 4;
  },
  fmt12(upper = true) {
    if (typeof Haunt !== 'undefined' && Haunt.on) return upper ? '3:03 AM' : '3:03 am';
    const d = typeof Sky !== 'undefined' && Sky.date ? Sky.date() : new Date(2026, 11, 28, 18, 0);
    const h = d.getHours(), m = String(d.getMinutes()).padStart(2, '0');
    const ap = h >= 12 ? (upper ? 'PM' : 'pm') : (upper ? 'AM' : 'am');
    return `${h % 12 || 12}:${m} ${ap}`;
  },
  pickCapture(st) {
    const n = this.CAPTURE_ERRS.length;
    if (n <= 1) return 0;
    if (st.capIdx < 0) return random() < .55 ? 0 : 1 + floor(random() * (n - 1));
    let next = floor(random() * (n - 1));
    if (next >= st.capIdx) next++;
    return next;
  },
  pickFail(st) {
    const opts = ['caperr', 'neterr', 'err2'].filter(k => k !== st.failKind);
    return opts[floor(random() * opts.length)];
  },
  applyFail(st, resetAt) {
    const kind = this.pickFail(st);
    if (kind === 'err2') {
      st.agreed = true;
      st.phase = 'err2';
      st.failKind = 'err2';
      st.errMsg = this.INLINE_ERRS[floor(random() * this.INLINE_ERRS.length)];
      st.resetAt = resetAt;
    } else if (kind === 'caperr') {
      st.agreed = true;
      st.capIdx = this.pickCapture(st);
      st.phase = 'caperr';
      st.failKind = 'caperr';
      st.resetAt = resetAt;
    } else {
      let next = floor(random() * this.ERRORS.length);
      if (next === st.errIdx && this.ERRORS.length > 1) next = (next + 1) % this.ERRORS.length;
      st.errIdx = next;
      st.phase = 'neterr';
      st.failKind = 'neterr';
      this.stampResult(st);
      st.resetAt = resetAt;
    }
  },
  label(b) {
    const ph = this.stateOf(b?.o).phase;
    if (ph === 'modal') return 'OK';
    if (ph === 'caperr') return 'OK';
    if (ph === 'neterr' || ph === 'err2') return 'Try again';
    if (ph === 'load' || ph === 'ok') return 'Scanning…';
    return 'Put finger';
  },
  resetState(st) {
    st.tries = 0; st.needTries = 0; st.errIdx = 0; st.capIdx = -1; st.errMsg = ''; st.failKind = '';
    st.phase = 'idle'; st.agreed = false; st.exitTime = ''; st.stampTime = ''; st.respTime = '0.984'; st.isClosing = false; st.npc = false;
    st.loadT = 0; st.loadDur = 0; st.spinT = 0; st.okT = 0; st.resetAt = 0;
  },
  npcScan(o) {
    if (!o || this.touch || (typeof Sky !== 'undefined' && Sky.powerOff())) return;
    const st = this.stateOf(o);
    if (!st.npc && st.phase !== 'idle') return;
    st.npc = true; st.agreed = true; st.phase = 'load'; st.loadT = 0; st.loadDur = 99; st.resetAt = 6;
  },
  npcFail(o) {
    if (!o || this.touch || (typeof Sky !== 'undefined' && Sky.powerOff())) return;
    const st = this.stateOf(o);
    if (!st.npc && st.phase !== 'idle') return;
    st.npc = true; st.agreed = true;
    this.applyFail(st, 1.8);
  },
  npcOk(o) {
    if (!o || this.touch || (typeof Sky !== 'undefined' && Sky.powerOff())) return;
    const st = this.stateOf(o);
    if (!st.npc && st.phase !== 'idle') return;
    st.npc = true; st.agreed = true; st.phase = 'modal'; st.exitTime = this.fmt12(false); this.stampResult(st); st.resetAt = 2.0;
  },
  press(b, w) {
    if (!b || (typeof Sky !== 'undefined' && Sky.powerOff())) return;
    const st = this.stateOf(b.o);
    st.x = b.x ?? st.x; st.v = b.v ?? st.v;
    this.touch = {b, t: 0, dur: .82};
    if (st.phase === 'modal') {
      if (typeof Folk !== 'undefined') Folk.bioBeep?.(b.x, b.v, true);
      this.resetState(st);
      return;
    }
    if (st.phase === 'caperr') {
      st.phase = 'idle';
      st.npc = false;
      st.resetAt = st.tries ? 20 : 0;
      return;
    }
    if (st.phase === 'load' || st.phase === 'ok') return;
    st.npc = false;
    if (st.tries === 0 || !st.needTries) st.needTries = this.pickNeed();
    st.tries++;
    st.phase = 'load';
    st.loadT = 0;
    st.spinT = 0;
    st.loadDur = (st.tries === 1 && st.needTries === 1) ? 1.15 + random() * .45 : 1.9 + random() * .9;
    st.resetAt = 22;
  },
  tick(dt, w) {
    const trap = typeof Trap !== 'undefined' && Trap.on;
    if (typeof Sky !== 'undefined' && Sky.powerOff()) {
      if (this.touch) {
        this.touch = null;
        if (w && !trap) w.palm = null;
      }
      for (const st of this.states.values()) if (st.phase !== 'idle' || st.tries) this.resetState(st);
      return;
    }
    if (this.touch) {
      this.touch.t += dt;
      const {b, t, dur} = this.touch;
      if (w && !trap) {
        const k = t < .22 ? sm(t / .22) : t < .58 ? 1 : cl(1 - sm((t - .58) / (dur - .58)));
        const p = [b.x + (b.nx || 0) * .075, 1.24, b.v + (b.nv || 0) * .075];
        const s = sin(w.h), c = cos(w.h);
        const e = [w.x - c * .26 + s * .02, .98, w.v + s * .26 + c * .02];
        const d = [p[0] - e[0], p[1] - e[1], p[2] - e[2]], n = hypot(d[0], d[1], d[2]) || 1;
        w.palm = k > .005 ? {k, hand: p, dir: [d[0] / n, d[1] / n, d[2] / n]} : null;
      }
      if (t >= dur) {
        this.touch = null;
        if (w && !trap) w.palm = null;
      }
    }
    for (const st of this.states.values()) {
      if (st.phase === 'load') {
        st.spinT += dt;
        if (st.npc) {
          st.resetAt -= dt;
          if (st.resetAt <= 0) this.resetState(st);
          continue;
        }
        st.loadT += dt;
        if (st.loadT >= st.loadDur) {
          if (st.tries >= (st.needTries || 1)) {
            if (typeof Folk !== 'undefined') Folk.bioBeep?.(st.x, st.v, true);
            st.agreed = true;
            st.phase = 'ok';
            st.okT = 0.42;
            st.resetAt = 20;
          } else {
            if (typeof Folk !== 'undefined') Folk.bioBeep?.(st.x, st.v, false);
            this.applyFail(st, 20);
            if (st.phase === 'err2') st.resetAt = 18;
          }
        }
        continue;
      }
      if (st.phase === 'ok') {
        st.okT -= dt;
        if (st.okT <= 0) {
          st.phase = 'modal';
          st.exitTime = this.fmt12(false);
          this.stampResult(st);
          st.resetAt = 20;
          if (typeof Folk !== 'undefined') Folk.know?.add('biometric');
        }
        continue;
      }
      if ((st.phase === 'idle' && !st.tries) || st.resetAt <= 0) continue;
      const far = !w || hypot(w.x - st.x, w.v - st.v) > 3.5;
      if (far || (st.phase !== 'modal' && st.phase !== 'idle') || st.npc) {
        st.resetAt -= dt;
        if (st.resetAt <= 0) this.resetState(st);
      }
    }
  },
  screen(scene, o, off = false) {
    const gl = scene.gl;
    if (this.gl !== gl) { this.texs.clear(); this.gl = gl; }
    const dead = off || this.dead || (typeof Sky !== 'undefined' && Sky.powerOff());
    const id = this.keyOf(o), st = this.stateOf(o), nowStr = this.fmt12(true);
    const spin = !dead && st.phase === 'load' ? Math.floor(st.spinT * 8) % 12 : 0;
    const detail = st.phase === 'neterr' ? st.errIdx : st.phase === 'caperr' ? st.capIdx : st.phase === 'err2' ? st.errMsg : '';
    const sig = dead ? 'OFF' : `${st.npc ? 1 : 0}|${st.phase}|${st.agreed ? 1 : 0}|${st.idVal}|${nowStr}|${st.stampTime}|${st.respTime}|${st.isClosing ? 1 : 0}|${spin}|${st.tries}|${detail}`;
    let entry = this.texs.get(id);
    if (!entry) {
      const c = document.createElement('canvas');
      c.width = this.W; c.height = this.H;
      entry = {
        c,
        g: c.getContext('2d'),
        page: {tex: gl.createTexture(), ratio: this.W / this.H, ground: [.90, .82, .69]},
        sig: '',
      };
      this.texs.set(id, entry);
    }
    if (entry.sig !== sig) {
      entry.sig = sig;
      if (dead) this.paintOff(entry.g, this.W, this.H);
      else this.paint(entry.g, this.W, this.H, st, nowStr, spin);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, entry.page.tex);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, entry.c);
      gl.generateMipmap(gl.TEXTURE_2D);
      for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) {
        gl.texParameteri(gl.TEXTURE_2D, a, b);
      }
      const ext = gl.getExtension?.('EXT_texture_filter_anisotropic');
      if (ext) gl.texParameteri(gl.TEXTURE_2D, ext.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    }
    return entry.page;
  },

  // Deterministic hand-inked drawing helpers so outlines wobble like the campus ink shader with zero flicker
  inkLine(g, x1, y1, x2, y2, lw = 2.4, col = '#1f1915', seed = 1) {
    const len = hypot(x2 - x1, y2 - y1) || 1;
    const steps = max(2, Math.round(len / 28));
    const nx = -(y2 - y1) / len, ny = (x2 - x1) / len;
    g.save();
    g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath();
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const edge = sin(t * PI);
      const j = (sin((seed * 13.7 + i * 7.3) * 1.9) * .72 + sin(seed * 3.1 + i * 2.9) * .38) * edge;
      const px = x1 + (x2 - x1) * t + nx * j;
      const py = y1 + (y2 - y1) * t + ny * j;
      if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    g.stroke();
    g.restore();
  },
  inkRect(g, x, y, w, h, lw = 2.6, col = '#1f1915', seed = 1) {
    this.inkLine(g, x, y, x + w, y, lw, col, seed + 1.1);
    this.inkLine(g, x + w, y, x + w, y + h, lw, col, seed + 2.3);
    this.inkLine(g, x + w, y + h, x, y + h, lw, col, seed + 3.7);
    this.inkLine(g, x, y + h, x, y, lw, col, seed + 5.3);
  },
  pillPath(g, x, y, w, h, r) {
    const rr = min(r, w / 2, h / 2);
    g.beginPath();
    g.moveTo(x + rr, y);
    g.lineTo(x + w - rr, y);
    g.arcTo(x + w, y, x + w, y + rr, rr);
    g.lineTo(x + w, y + h - rr);
    g.arcTo(x + w, y + h, x + w - rr, y + h, rr);
    g.lineTo(x + rr, y + h);
    g.arcTo(x, y + h, x, y + h - rr, rr);
    g.lineTo(x, y + rr);
    g.arcTo(x, y, x + rr, y, rr);
    g.closePath();
  },

  paintOff(g, W, H) {
    g.fillStyle = '#0e1013';
    g.fillRect(0, 0, W, H);
    const sheen = g.createLinearGradient(0, 0, W, H);
    sheen.addColorStop(0, 'rgba(235,225,205,0.045)');
    sheen.addColorStop(0.45, 'rgba(255,255,255,0)');
    sheen.addColorStop(1, 'rgba(0,0,0,0.22)');
    g.fillStyle = sheen;
    g.fillRect(0, 0, W, H);
    this.inkRect(g, 3, 3, W - 6, H - 6, 3, 'rgba(25,22,19,0.65)', 9);
  },
  paintPatina(g, W, H) {
    // Subtle matte lobby glass vignette + diagonal sheen + faint worn smudge near keypad
    const vig = g.createRadialGradient(W * .5, H * .46, W * .24, W * .5, H * .5, H * .66);
    vig.addColorStop(0, 'rgba(25,20,14,0)');
    vig.addColorStop(1, 'rgba(24,18,12,0.22)');
    g.fillStyle = vig;
    g.fillRect(0, 0, W, H);

    const sheen = g.createLinearGradient(0, 0, W * .85, H * .65);
    sheen.addColorStop(0, 'rgba(255,246,226,0.085)');
    sheen.addColorStop(0.32, 'rgba(255,246,226,0.025)');
    sheen.addColorStop(0.36, 'rgba(255,246,226,0)');
    sheen.addColorStop(1, 'rgba(20,16,12,0)');
    g.fillStyle = sheen;
    g.fillRect(0, 0, W, H);

    const smudge = g.createRadialGradient(W * .50, H * .84, 8, W * .50, H * .84, 86);
    smudge.addColorStop(0, 'rgba(55,44,32,0.08)');
    smudge.addColorStop(1, 'rgba(55,44,32,0)');
    g.fillStyle = smudge;
    g.fillRect(0, H * .62, W, H * .38);

    // Subtle hand-inked bezel rim
    this.inkRect(g, 2, 2, W - 4, H - 4, 4, '#1b1612', 21);
  },
  paint(g, W, H, st, nowStr, spin = 0) {
    const sans = '"Nirmala UI","Noto Sans Devanagari","Segoe UI",Arial,sans-serif';
    const ink = '#211b16';

    // 1. Matte charcoal status bar
    g.fillStyle = '#1e2226';
    g.fillRect(0, 0, W, 30);
    g.fillStyle = '#e6dfd0';
    g.font = `700 15px ${sans}`;
    g.textAlign = 'left'; g.textBaseline = 'middle';
    g.fillText(nowStr, 14, 15.5);
    // Wi-Fi arcs
    g.save(); g.strokeStyle = '#e6dfd0'; g.lineWidth = 2; g.lineCap = 'round';
    const wx = W - 98, wy = 21;
    for (const r of [11, 7.5, 4]) { g.beginPath(); g.arc(wx, wy, r, -PI * .78, -PI * .22); g.stroke(); }
    g.fillStyle = '#e6dfd0'; g.beginPath(); g.arc(wx, wy, 1.3, 0, PI * 2); g.fill();
    g.restore();
    g.textAlign = 'right';
    g.fillText('42%', W - 36, 15.5);
    // Warm amber battery
    g.strokeStyle = '#d48628'; g.lineWidth = 2;
    g.strokeRect(W - 28, 8, 12, 14);
    g.fillStyle = '#d48628';
    g.fillRect(W - 25, 5, 6, 3);
    g.fillRect(W - 26, 15, 8, 5);

    // 2. Matte slate URL header
    g.fillStyle = '#2a2f36';
    g.fillRect(0, 30, W, 74);
    this.inkLine(g, 0, 104, W, 104, 2.8, ink, 2);
    this.drawFingerprint(g, 48, 67, 20, '#c23a2c');
    g.fillStyle = '#e8e1d3';
    g.font = `600 21.5px ${sans}`;
    g.textAlign = 'left'; g.textBaseline = 'middle';
    g.fillText('https://attendance.xov.xn/today', 84, 67);

    // 3. Aged parchment cream body (cel-shaded warmth matching lobby walls)
    const bgGrad = g.createLinearGradient(0, 104, 0, H);
    bgGrad.addColorStop(0, '#e8d4b5');
    bgGrad.addColorStop(1, '#d7be98');
    g.fillStyle = bgGrad;
    g.fillRect(0, 104, W, H - 104);

    // Intentional title overflow past right edge after "S"
    g.fillStyle = ink;
    g.font = `700 27.5px ${sans}`;
    g.textAlign = 'left'; g.textBaseline = 'middle';
    g.fillText('AB@10.50 B4 Paid Organization System', 18, 132);

    // Bordered inner paper card with hard ink shadow
    const cx = 18, cy = 156, cw = W - 36, ch = H - 172;
    g.fillStyle = 'rgba(34,26,18,0.18)';
    g.fillRect(cx + 4, cy + 5, cw, ch);
    const cardGrad = g.createLinearGradient(cx, cy, cx, cy + ch);
    cardGrad.addColorStop(0, '#f2e6d1');
    cardGrad.addColorStop(1, '#e6d6bc');
    g.fillStyle = cardGrad;
    g.fillRect(cx, cy, cw, ch);
    this.inkRect(g, cx, cy, cw, ch, 3, ink, 4);

    // Attendance ID row
    g.fillStyle = '#241e18';
    g.font = `600 16px ${sans}`;
    g.textAlign = 'left'; g.textBaseline = 'middle';
    g.fillText('मृत्यु-परिचय / Attendance ID', cx + 14, cy + 31);
    const ix = cx + 226, iy = cy + 12, iw = cw - 238, ih = 38;
    g.fillStyle = '#f5ede0';
    g.fillRect(ix, iy, iw, ih);
    this.inkRect(g, ix, iy, iw, ih, 2, '#4a3d30', 6);
    g.fillStyle = ink;
    g.font = `700 22px ${sans}`;
    g.fillText(st.idVal || '0313', ix + 12, iy + ih / 2 + 1);

    this.inkLine(g, cx, cy + 60, cx + cw, cy + 60, 1.8, '#8d7b63', 7);

    // Feedback area
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const fy = cy + 108;
    if (st.phase === 'idle') {
      g.fillStyle = '#5e503f';
      g.font = `600 18px ${sans}`;
      g.fillText('Place finger on scanner below', cx + cw / 2, fy);
    } else if (st.phase === 'load') {
      g.fillStyle = '#246652';
      g.font = `700 19px ${sans}`;
      g.fillText(st.tries >= (st.needTries || 1) ? 'Verifying attendance…' : 'Connecting to server…', cx + cw / 2, fy);
    } else if (st.phase === 'err2') {
      g.fillStyle = '#b4231d';
      g.font = `700 18.5px ${sans}`;
      g.fillText(st.errMsg || this.INLINE_ERRS[0], cx + cw / 2, fy);
    } else if (st.phase === 'ok') {
      g.fillStyle = '#226f3e';
      g.font = `700 21px ${sans}`;
      g.fillText('Fingerprint matched.', cx + cw / 2, fy);
    }

    // Warm off-white consent row
    const ry = cy + 156, rh = 74;
    g.fillStyle = '#f2e9d8';
    g.fillRect(cx + 2, ry, cw - 4, rh);
    this.inkLine(g, cx, ry, cx + cw, ry, 1.8, '#8d7b63', 8);
    const bx = cx + 22, by = ry + 23, bs = 28;
    if (st.agreed) {
      g.fillStyle = '#267241';
      g.fillRect(bx, by, bs, bs);
      this.inkRect(g, bx, by, bs, bs, 2.2, '#174828', 11);
      g.strokeStyle = '#f2eadc'; g.lineWidth = 3.8; g.lineCap = 'round'; g.lineJoin = 'round';
      g.beginPath(); g.moveTo(bx + 6, by + 14); g.lineTo(bx + 12, by + 20); g.lineTo(bx + 22, by + 8); g.stroke();
    } else {
      g.fillStyle = '#f6efe2';
      g.fillRect(bx, by, bs, bs);
      this.inkRect(g, bx, by, bs, bs, 2.2, '#3d3328', 12);
    }
    g.fillStyle = '#b9231d';
    g.font = `600 15px ${sans}`;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const tx = cx + cw / 2 + 22;
    g.fillText('तव सूचनां दातुं स्मर यत् अहं त्वां सर्वदा नियन्त्रयितुं', tx, ry + 20);
    g.fillText('शक्नुयाम्।', tx, ry + 40);
    g.font = `700 14px ${sans}`;
    g.fillText('Terms & Condition', tx, ry + 59);

    // Weathered olive prompt strip
    const py = ry + rh, ph = 42;
    g.fillStyle = '#6a583f';
    g.fillRect(cx + 1, py, cw - 2, ph);
    g.fillStyle = '#53432e';
    g.fillRect(cx + 1, py + ph - 6, cw - 2, 6);
    this.inkLine(g, cx, py, cx + cw, py, 2, ink, 13);
    this.inkLine(g, cx, py + ph, cx + cw, py + ph, 2, ink, 14);
    g.fillStyle = '#f2eadc';
    g.font = `500 14.5px ${sans}`;
    g.textAlign = 'left'; g.textBaseline = 'middle';
    g.fillText("Entrez votre identifiant de capture. / What's your attendance ID", cx + 14, py + ph / 2 - 1);

    // Cel-shaded hand-inked 3x4 teal keypad
    const kx = cx + 6, ky = py + ph + 8, kw = cw - 12, kh = ch - (py - cy + ph + 14);
    const cols = 4, rows = 3, gap = 5;
    const bw = (kw - gap * (cols - 1)) / cols, bh = (kh - gap * (rows - 1)) / rows;
    const labels = [['1', '2', '3', 'Bksp'], ['4', '5', '6', 'Reset'], ['7', '8', '9', '0']];
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = `700 25px ${sans}`;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = kx + c * (bw + gap), y = ky + r * (bh + gap);
        g.fillStyle = '#34715f';
        g.fillRect(x, y, bw, bh);
        // Cel top highlight & dark bottom lip
        g.fillStyle = '#438974';
        g.fillRect(x, y, bw, 8);
        g.fillStyle = '#235244';
        g.fillRect(x, y + bh - 8, bw, 8);
        this.inkRect(g, x, y, bw, bh, 2.2, '#1e1915', 30 + r * 5 + c);
        g.fillStyle = '#f1eadb';
        g.fillText(labels[r][c], x + bw / 2, y + bh / 2);
      }
    }

    // 4a. Loading spinner dialog (warm inked card)
    if (st.phase === 'load') {
      g.fillStyle = 'rgba(22, 18, 14, 0.54)';
      g.fillRect(0, 0, W, H);
      const lx = 94, ly = 264, lw = 324, lh = 160;
      g.fillStyle = 'rgba(18, 14, 10, 0.52)';
      g.fillRect(lx + 7, ly + 8, lw, lh);
      g.fillStyle = '#efe5d3';
      g.fillRect(lx, ly, lw, lh);
      this.inkRect(g, lx, ly, lw, lh, 3.2, ink, 55);
      const scx = W / 2, scy = ly + 54;
      g.save();
      g.lineCap = 'round'; g.lineWidth = 5;
      for (let i = 0; i < 12; i++) {
        const a = (i + spin) * PI / 6;
        const t = i / 11;
        g.strokeStyle = i >= 9 ? '#2c6b58' : i >= 6 ? '#6b9a8a' : `rgba(120, 108, 92, ${(0.28 + t * 0.6).toFixed(2)})`;
        g.beginPath();
        g.moveTo(scx + cos(a) * 14, scy + sin(a) * 14);
        g.lineTo(scx + cos(a) * 24, scy + sin(a) * 24);
        g.stroke();
      }
      g.restore();
      g.fillStyle = ink;
      g.font = `700 19px ${sans}`;
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(st.tries >= (st.needTries || 1) ? 'Verifying attendance…' : 'Connecting to server…', scx, ly + 108);
      g.fillStyle = '#625444';
      g.font = `500 15px ${sans}`;
      g.fillText('Please wait…', scx, ly + 135);
      this.paintPatina(g, W, H);
      return;
    }

    // 4b. Biometric error card: red double-ring cross, placeholder avatar (no face), red OK button
    if (st.phase === 'neterr') {
      this.drawResultCard(g, W, H, st, true, sans);
      this.paintPatina(g, W, H);
      return;
    }

    // 4c. Center Capture Error dialog + bottom dark scanner toast pill (hand-inked matte paper style)
    if (st.phase === 'caperr') {
      const cap = this.CAPTURE_ERRS[max(0, st.capIdx) % this.CAPTURE_ERRS.length];
      g.fillStyle = 'rgba(22, 18, 14, 0.56)';
      g.fillRect(0, 0, W, H);
      const dx = 34, dy = 322, dw = 444, dh = 190;
      g.fillStyle = 'rgba(18, 14, 10, 0.54)';
      g.fillRect(dx + 7, dy + 8, dw, dh);
      g.fillStyle = '#f2e8d6';
      g.fillRect(dx, dy, dw, dh);
      g.fillStyle = '#f8f1e4';
      g.fillRect(dx, dy, dw, 9);
      g.fillStyle = '#e4d5ba';
      g.fillRect(dx, dy + dh - 9, dw, 9);
      this.inkRect(g, dx, dy, dw, dh, 3.2, ink, 68);

      // Top-left matte red [X] square badge
      const ix = dx + 26, iy = dy + 24;
      g.fillStyle = 'rgba(24, 18, 14, 0.28)';
      g.fillRect(ix + 2, iy + 2, 30, 30);
      g.fillStyle = '#c22c24';
      g.fillRect(ix, iy, 30, 30);
      g.fillStyle = '#971e18';
      g.fillRect(ix, iy + 26, 30, 4);
      this.inkRect(g, ix, iy, 30, 30, 2.2, ink, 69);
      g.save();
      g.strokeStyle = '#f5ede0'; g.lineWidth = 4; g.lineCap = 'round';
      g.beginPath();
      g.moveTo(ix + 8, iy + 8); g.lineTo(ix + 22, iy + 22);
      g.moveTo(ix + 22, iy + 8); g.lineTo(ix + 8, iy + 22);
      g.stroke();
      g.restore();

      g.fillStyle = ink;
      g.font = `700 24px ${sans}`;
      g.textAlign = 'left'; g.textBaseline = 'middle';
      g.fillText(cap.title, ix + 44, iy + 15.5);

      g.fillStyle = '#28211b';
      g.font = `600 18.5px ${sans}`;
      g.fillText(cap.line1, dx + 26, dy + 86);
      g.fillText(cap.line2, dx + 26, dy + 112);

      g.fillStyle = '#246652';
      g.font = `700 21px ${sans}`;
      g.textAlign = 'right'; g.textBaseline = 'middle';
      g.fillText('OK', dx + dw - 30, dy + dh - 28);

      // Bottom dark rounded toast pill
      const ty = 612, th = 42;
      g.font = `600 16.5px ${sans}`;
      const tw = max(210, min(W - 56, Math.ceil(g.measureText(cap.toast).width) + 64));
      const tx = (W - tw) / 2, r = th / 2;
      g.fillStyle = 'rgba(14, 10, 8, 0.48)';
      this.pillPath(g, tx + 3, ty + 4, tw, th, r);
      g.fill();
      g.save();
      this.pillPath(g, tx, ty, tw, th, r);
      g.fillStyle = '#252a2f';
      g.fill();
      g.clip();
      g.fillStyle = '#1a1e22';
      g.fillRect(tx, ty + th - 10, tw, 10);
      g.restore();
      g.strokeStyle = '#14110e'; g.lineWidth = 2.4;
      this.pillPath(g, tx, ty, tw, th, r);
      g.stroke();

      // Small scanner/device badge icon
      const sx = tx + 18, sy = ty + 12;
      g.fillStyle = '#e6dfd0';
      g.fillRect(sx, sy, 18, 18);
      g.strokeStyle = '#14110e'; g.lineWidth = 1.6;
      g.strokeRect(sx, sy, 18, 18);
      g.fillStyle = '#252a2f';
      g.fillRect(sx + 3, sy + 3, 12, 7);
      g.fillRect(sx + 7, sy + 12, 4, 3);

      g.fillStyle = '#f2eadc';
      g.font = `600 16.5px ${sans}`;
      g.textAlign = 'left'; g.textBaseline = 'middle';
      g.fillText(cap.toast, tx + 46, ty + th / 2 + 0.5);

      this.paintPatina(g, W, H);
      return;
    }

    // 4d. Biometric success dialog matching reference: green double-ring tick, bilingual Opening/Closing, OK button & Response Time bar
    if (st.phase === 'modal') {
      this.drawResultCard(g, W, H, st, false, sans);
    }

    this.paintPatina(g, W, H);
  },
  drawResultCard(g, W, H, st, isError, sans) {
    g.fillStyle = 'rgba(14, 24, 38, 0.56)';
    g.fillRect(0, 0, W, H);
    const mx = 46, my = 114, mw = 420, mh = 486;
    g.fillStyle = 'rgba(10, 16, 26, 0.42)';
    g.fillRect(mx + 6, my + 8, mw, mh);
    g.fillStyle = '#f7f9fb';
    g.fillRect(mx, my, mw, mh);
    g.strokeStyle = '#c8d2dc';
    g.lineWidth = 2;
    g.strokeRect(mx, my, mw, mh);

    // Top-left concentric ring badge: green tick (success) or red cross (error)
    const bx = mx + 74, by = my + 68;
    const ringCol = isError ? '#c92a2a' : '#0f9d4a';
    g.save();
    g.strokeStyle = ringCol; g.lineWidth = 7;
    g.beginPath(); g.arc(bx, by, 44, 0, PI * 2); g.stroke();
    g.fillStyle = ringCol;
    g.beginPath(); g.arc(bx, by, 35, 0, PI * 2); g.fill();
    g.strokeStyle = '#f7f9fb'; g.lineWidth = 7.5; g.lineCap = 'round'; g.lineJoin = 'round';
    if (isError) {
      g.beginPath();
      g.moveTo(bx - 13, by - 13); g.lineTo(bx + 13, by + 13);
      g.moveTo(bx + 13, by - 13); g.lineTo(bx - 13, by + 13);
      g.stroke();
    } else {
      g.beginPath();
      g.moveTo(bx - 15, by + 2); g.lineTo(bx - 4, by + 13); g.lineTo(bx + 16, by - 12);
      g.stroke();
    }
    g.restore();

    // Header text beside badge
    const tx = mx + 136;
    g.textAlign = 'left'; g.textBaseline = 'middle';
    if (isError) {
      g.fillStyle = '#b02020';
      g.font = `700 20px ${sans}`;
      g.fillText('Attendance Error :', tx, by - 14);
      g.fillStyle = '#9e1e1e';
      g.font = `700 21px ${sans}`;
      g.fillText('असफल / Failed', tx, by + 15);
    } else {
      g.fillStyle = '#1d3c78';
      g.font = `700 20px ${sans}`;
      g.fillText('Attendance Type :', tx, by - 14);
      g.font = `700 21px ${sans}`;
      g.fillText(st.isClosing ? 'समाप्ति/Closing' : 'प्रारंभिक/Opening', tx, by + 15);
    }

    // Middle shift / error detail line
    g.textAlign = 'center'; g.textBaseline = 'middle';
    if (isError) {
      const err = this.ERRORS[st.errIdx % this.ERRORS.length];
      g.fillStyle = '#a82020';
      g.font = `700 16.5px ${sans}`;
      g.fillText(err.head, mx + mw / 2, my + 148, mw - 36);
    } else {
      g.fillStyle = '#1b4b8a';
      g.font = `700 19px ${sans}`;
      g.fillText('पाली नाम/shift name : General Shift', mx + mw / 2, my + 148);
    }

    // Centered portrait frame: NEVER show a face on errors or NPC scans
    const px = mx + (mw - 144) / 2, py = my + 174, ps = 144;
    if (isError || st.npc) this.drawPlaceholder(g, px, py, ps, ps);
    else this.drawPortrait(g, px, py, ps, ps);
    g.strokeStyle = '#c0cad4'; g.lineWidth = 1.5;
    g.strokeRect(px, py, ps, ps);

    // Timestamp line below photo
    const stamp = st.stampTime || this.fmt24Sec();
    g.textAlign = 'center'; g.textBaseline = 'middle';
    if (isError) {
      g.fillStyle = '#8f2020';
      g.font = `700 18px ${sans}`;
      g.fillText(`समय/Time : ${stamp}`, mx + mw / 2, my + 344);
    } else {
      g.fillStyle = '#1b3d78';
      g.font = `700 18px ${sans}`;
      const lbl = st.isClosing ? 'जाने का समय/Closing Time' : 'आने का समय/Opening Time';
      g.fillText(`${lbl} : ${stamp}`, mx + mw / 2, my + 344);
    }

    // Full-width OK button: vibrant green on success, red on error
    const ox = mx + 26, oy = my + 372, ow = mw - 52, oh = 52;
    g.fillStyle = isError ? '#c92a2a' : '#14b84a';
    g.fillRect(ox, oy, ow, oh);
    g.fillStyle = isError ? '#9c1d1d' : '#0e943a';
    g.fillRect(ox, oy + oh - 5, ow, 5);
    g.fillStyle = isError ? '#ffffff' : '#0e2214';
    g.font = `700 21px ${sans}`;
    g.fillText('ठीक है/OK', ox + ow / 2, oy + oh / 2 - 1);

    // Bottom flush blue Response Time strip
    const fy = my + mh - 42;
    g.fillStyle = '#298be0';
    g.fillRect(mx, fy, mw, 42);
    g.fillStyle = '#0d2238';
    g.font = `600 18.5px ${sans}`;
    g.fillText(`अनुक्रिया समय/Response Time:${st.respTime || '0.984'} Secs`, mx + mw / 2, fy + 21);
  },
  drawPlaceholder(g, x, y, w, h) {
    g.save();
    g.beginPath(); g.rect(x, y, w, h); g.clip();
    g.fillStyle = '#e2e6ea';
    g.fillRect(x, y, w, h);
    const cx = x + w / 2, cy = y + h * .38;
    g.fillStyle = '#8c96a0';
    g.beginPath(); g.arc(cx, cy, w * .19, 0, PI * 2); g.fill();
    g.beginPath();
    g.moveTo(x + w * .16, y + h);
    g.quadraticCurveTo(x + w * .18, y + h * .60, cx, y + h * .60);
    g.quadraticCurveTo(x + w * .82, y + h * .60, x + w * .84, y + h);
    g.closePath();
    g.fill();
    g.restore();
  },
  drawFingerprint(g, cx, cy, r, col) {
    g.save();
    g.strokeStyle = col; g.lineWidth = 2.6; g.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      const rr = r * (.34 + i * .22);
      g.beginPath(); g.arc(cx, cy, rr, -PI * .92, -PI * .08); g.stroke();
      g.beginPath(); g.arc(cx, cy + 2, rr * .92, PI * .08, PI * .82); g.stroke();
    }
    g.restore();
  },
  drawPortrait(g, x, y, w, h) {
    g.save();
    g.beginPath(); g.rect(x, y, w, h); g.clip();
    g.translate(x, y);
    g.scale(w / 92, h / 106);

    g.fillStyle = '#cec5b4'; g.fillRect(0, 0, 92, 106);
    const grad = g.createRadialGradient(46, 40, 8, 46, 48, 69);
    grad.addColorStop(0, '#dcd4c4'); grad.addColorStop(1, '#b5aa96');
    g.fillStyle = grad; g.fillRect(0, 0, 92, 106);

    // Solid dark olive green biker jacket
    g.save();
    g.beginPath(); g.moveTo(6, 106); g.quadraticCurveTo(12, 74, 46, 72); g.quadraticCurveTo(80, 74, 86, 106); g.closePath(); g.clip();
    g.fillStyle = '#2c3824'; g.fillRect(4, 70, 84, 38);
    // Folded biker lapels
    g.fillStyle = '#1f2819';
    g.beginPath(); g.moveTo(32, 72); g.lineTo(20, 84); g.lineTo(34, 96); g.lineTo(39, 75); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(60, 72); g.lineTo(72, 84); g.lineTo(58, 96); g.lineTo(53, 75); g.closePath(); g.fill();
    // Center silver zipper placket
    g.strokeStyle = '#aeb6bc'; g.lineWidth = 1.6;
    g.beginPath(); g.moveTo(39, 76); g.lineTo(39, 106); g.moveTo(53, 76); g.lineTo(53, 106); g.stroke();
    g.restore();
    g.strokeStyle = '#181412'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(6, 106); g.quadraticCurveTo(12, 74, 46, 72); g.quadraticCurveTo(80, 74, 86, 106); g.closePath(); g.stroke();
    g.fillStyle = '#9f663c'; g.strokeStyle = '#181412'; g.lineWidth = 2;
    g.fillRect(39, 59, 14, 17);
    g.strokeRect(39, 59, 14, 17);
    for (const sx of [27, 65]) {
      g.fillStyle = '#a86e42'; g.beginPath(); g.ellipse(sx, 45, 4.5, 7, 0, 0, PI * 2); g.fill(); g.stroke();
    }
    g.fillStyle = '#b87a4c';
    g.beginPath(); g.ellipse(46, 43, 18.5, 22, 0, 0, PI * 2); g.fill(); g.stroke();
    g.fillStyle = 'rgba(42,22,12,.16)';
    g.beginPath(); g.ellipse(54, 46, 10, 17, 0, -PI / 2, PI / 2); g.fill();
    g.fillStyle = '#1c1816';
    g.beginPath(); g.moveTo(27, 42); g.quadraticCurveTo(25, 16, 46, 16); g.quadraticCurveTo(68, 16, 65, 42); g.quadraticCurveTo(58, 28, 44, 28); g.quadraticCurveTo(34, 28, 27, 42); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = '#161210'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(34, 36); g.lineTo(42, 36.5); g.moveTo(50, 36.5); g.lineTo(58, 36); g.stroke();
    g.fillStyle = '#120e0c';
    g.beginPath(); g.arc(38, 42.8, 2, 0, PI * 2); g.arc(54, 42.8, 2, 0, PI * 2); g.fill();
    g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(46, 43); g.lineTo(45, 50); g.lineTo(48, 51); g.stroke();
    g.beginPath(); g.moveTo(40, 56.5); g.lineTo(52, 56.5); g.stroke();

    g.restore();
  },
};
