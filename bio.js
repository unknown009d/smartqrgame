'use strict';
// Diegetic 3D wall-screen biometric attendance device rendered directly on the facepad model in WebGL.
// No fullscreen modal or pointer-lock break: press Space right in front of the device to reach out and put your finger
// on the scanner. Each press loads frustratingly with a spinning indicator: try 1 shows "Didn't work, server not reachable"
// (with intentional header text overflow & parser error), try 2 fails and eerily auto-ticks Terms & Condition, and try 3
// shows "Special Night Shift" / "Goodbye" right on the 3D wall screen.
const Bio = {
  W: 512, H: 698,
  states: new Map(),
  texs: new Map(),
  gl: null,
  touch: null,
  said: false,

  keyOf(o) {
    if (o?.id !== undefined && o?.id !== null) return String(o.id);
    return o && typeof o.x === 'number' && typeof o.v === 'number' ? `${o.x.toFixed(2)},${o.v.toFixed(2)}` : 'default';
  },
  stateOf(o) {
    const k = this.keyOf(o);
    let st = this.states.get(k);
    if (!st) {
      st = {tries: 0, phase: 'idle', agreed: false, idVal: '0313', exitTime: '', loadT: 0, loadDur: 0, spinT: 0, okT: 0, resetAt: 0, x: o?.x ?? 0, v: o?.v ?? 0};
      this.states.set(k, st);
    }
    return st;
  },
  fmt12(upper = true) {
    if (typeof Haunt !== 'undefined' && Haunt.on) return upper ? '3:03 AM' : '3:03 am';
    const d = typeof Sky !== 'undefined' && Sky.date ? Sky.date() : new Date(2026, 11, 28, 18, 0);
    const h = d.getHours(), m = String(d.getMinutes()).padStart(2, '0');
    const ap = h >= 12 ? (upper ? 'PM' : 'pm') : (upper ? 'AM' : 'am');
    return `${h % 12 || 12}:${m} ${ap}`;
  },
  label(b) {
    const ph = this.stateOf(b?.o).phase;
    if (ph === 'modal') return 'Ok proceed';
    if (ph === 'neterr') return 'Try again';
    if (ph === 'load' || ph === 'ok') return 'Scanning…';
    return 'Put finger';
  },
  resetState(st) {
    st.tries = 0; st.phase = 'idle'; st.agreed = false; st.exitTime = '';
    st.loadT = 0; st.loadDur = 0; st.spinT = 0; st.okT = 0; st.resetAt = 0;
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
    if (st.phase === 'load' || st.phase === 'ok') return;
    st.tries++;
    st.phase = 'load';
    st.loadT = 0;
    st.spinT = 0;
    st.loadDur = st.tries === 1 ? 2.5 : st.tries === 2 ? 2.2 : 2.7;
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
        st.loadT += dt;
        if (st.loadT >= st.loadDur) {
          if (st.tries === 1) {
            if (typeof Folk !== 'undefined') Folk.bioBeep?.(st.x, st.v, false);
            st.phase = 'neterr';
            st.resetAt = 20;
          } else if (st.tries === 2) {
            if (typeof Folk !== 'undefined') Folk.bioBeep?.(st.x, st.v, false);
            st.agreed = true;
            st.phase = 'err2';
            st.resetAt = 18;
          } else {
            if (typeof Folk !== 'undefined') Folk.bioBeep?.(st.x, st.v, true);
            st.phase = 'ok';
            st.okT = 0.45;
            st.resetAt = 20;
          }
        }
        continue;
      }
      if (st.phase === 'ok') {
        st.okT -= dt;
        if (st.okT <= 0) {
          st.phase = 'modal';
          st.exitTime = this.fmt12(false);
          st.resetAt = 20;
          if (typeof Folk !== 'undefined') {
            Folk.know?.add('biometric');
            if (!this.said) {
              this.said = true;
              if (!Folk.now && !Folk.lines?.length && !Folk.with) {
                Folk.say?.(['', '“Special Night Shift”… “Goodbye”?']);
              }
            }
          }
        }
        continue;
      }
      if (st.phase === 'idle' || st.resetAt <= 0) continue;
      const far = !w || hypot(w.x - st.x, w.v - st.v) > 3.5;
      if (far || st.phase !== 'modal') {
        st.resetAt -= dt;
        if (st.resetAt <= 0) this.resetState(st);
      }
    }
  },
  screen(scene, o, off = false) {
    const gl = scene.gl;
    if (this.gl !== gl) { this.texs.clear(); this.gl = gl; }
    const dead = off || (typeof Sky !== 'undefined' && Sky.powerOff());
    const id = this.keyOf(o), st = this.stateOf(o), nowStr = this.fmt12(true);
    const spin = !dead && st.phase === 'load' ? Math.floor(st.spinT * 8) % 12 : 0;
    const sig = dead ? 'OFF' : `${st.phase}|${st.agreed ? 1 : 0}|${st.idVal}|${nowStr}|${st.exitTime}|${spin}|${st.tries}`;
    let entry = this.texs.get(id);
    if (!entry) {
      const c = document.createElement('canvas');
      c.width = this.W; c.height = this.H;
      entry = {
        c,
        g: c.getContext('2d'),
        page: {tex: gl.createTexture(), ratio: this.W / this.H, ground: [.99, .90, .80]},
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
  paintOff(g, W, H) {
    g.fillStyle = '#080a0d';
    g.fillRect(0, 0, W, H);
    const sheen = g.createLinearGradient(0, 0, W, H);
    sheen.addColorStop(0, 'rgba(255,255,255,0.035)');
    sheen.addColorStop(0.45, 'rgba(255,255,255,0)');
    sheen.addColorStop(1, 'rgba(0,0,0,0.18)');
    g.fillStyle = sheen;
    g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(255,255,255,0.04)';
    g.lineWidth = 4;
    g.strokeRect(2, 2, W - 4, H - 4);
  },
  paint(g, W, H, st, nowStr, spin = 0) {
    const sans = '"Nirmala UI","Noto Sans Devanagari","Segoe UI",Arial,sans-serif';
    // 1. Android black status bar
    g.fillStyle = '#050608';
    g.fillRect(0, 0, W, 30);
    g.fillStyle = '#f5f6f8';
    g.font = `700 15px ${sans}`;
    g.textAlign = 'left'; g.textBaseline = 'middle';
    g.fillText(nowStr, 14, 15.5);
    // Wi-Fi arcs
    g.save(); g.strokeStyle = '#f5f6f8'; g.lineWidth = 2; g.lineCap = 'round';
    const wx = W - 98, wy = 21;
    for (const r of [11, 7.5, 4]) { g.beginPath(); g.arc(wx, wy, r, -Math.PI * .78, -Math.PI * .22); g.stroke(); }
    g.fillStyle = '#f5f6f8'; g.beginPath(); g.arc(wx, wy, 1.3, 0, Math.PI * 2); g.fill();
    g.restore();
    g.textAlign = 'right';
    g.fillText('42%', W - 36, 15.5);
    // Orange battery
    g.strokeStyle = '#ff9c1a'; g.lineWidth = 2;
    g.strokeRect(W - 28, 8, 12, 14);
    g.fillStyle = '#ff9c1a';
    g.fillRect(W - 25, 5, 6, 3);
    g.fillRect(W - 26, 15, 8, 5);

    // 2. Dark URL header
    g.fillStyle = '#1c2029';
    g.fillRect(0, 30, W, 74);
    this.drawFingerprint(g, 48, 67, 20, '#d93829');
    g.fillStyle = '#f2f4f7';
    g.font = `500 22px ${sans}`;
    g.textAlign = 'left'; g.textBaseline = 'middle';
    g.fillText('https://attendance.xov.xn./today', 84, 67);

    // 3. Warm cream body (intentional title overflow past right edge after "S")
    g.fillStyle = '#fce6cb';
    g.fillRect(0, 104, W, H - 104);
    g.fillStyle = '#0e0c0a';
    g.font = `700 28px ${sans}`;
    g.textAlign = 'left'; g.textBaseline = 'middle';
    g.fillText('AB@10.50 B4 Paid Organization System', 18, 132);

    // Bordered inner card
    const cx = 18, cy = 156, cw = W - 36, ch = H - 172;
    g.fillStyle = '#fdf4e7';
    g.fillRect(cx, cy, cw, ch);
    g.strokeStyle = '#352b20';
    g.lineWidth = 2;
    g.strokeRect(cx, cy, cw, ch);

    // Attendance ID row
    g.fillStyle = '#14110e';
    g.font = `600 16px ${sans}`;
    g.textAlign = 'left'; g.textBaseline = 'middle';
    g.fillText('मृत्यु-परिचय / Attendance ID', cx + 14, cy + 31);
    const ix = cx + 226, iy = cy + 12, iw = cw - 238, ih = 38;
    g.fillStyle = '#ffffff';
    g.fillRect(ix, iy, iw, ih);
    g.strokeStyle = '#6c6258';
    g.lineWidth = 1.5;
    g.strokeRect(ix, iy, iw, ih);
    g.fillStyle = '#111111';
    g.font = `700 22px ${sans}`;
    g.fillText(st.idVal || '0313', ix + 12, iy + ih / 2 + 1);

    // Top row hairline
    g.strokeStyle = '#d8cbb8'; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(cx, cy + 60); g.lineTo(cx + cw, cy + 60); g.stroke();

    // Feedback area (cy + 60 .. cy + 156)
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const fy = cy + 108;
    if (st.phase === 'idle') {
      g.fillStyle = '#736555';
      g.font = `500 18px ${sans}`;
      g.fillText('Place finger on scanner below', cx + cw / 2, fy);
    } else if (st.phase === 'load') {
      g.fillStyle = '#1c6d56';
      g.font = `700 19px ${sans}`;
      g.fillText(st.tries >= 3 ? 'Verifying attendance…' : 'Connecting to server…', cx + cw / 2, fy);
    } else if (st.phase === 'err2') {
      g.fillStyle = '#c91c1c';
      g.font = `700 19px ${sans}`;
      g.fillText('Low quality. Press firmly again.', cx + cw / 2, fy);
    } else if (st.phase === 'ok') {
      g.fillStyle = '#17883f';
      g.font = `700 21px ${sans}`;
      g.fillText('Fingerprint matched.', cx + cw / 2, fy);
    }

    // White consent row (cy + 156 .. cy + 230)
    const ry = cy + 156, rh = 74;
    g.fillStyle = '#ffffff';
    g.fillRect(cx + 1, ry, cw - 2, rh);
    g.strokeStyle = '#d8cbb8'; g.lineWidth = 1;
    g.beginPath(); g.moveTo(cx, ry); g.lineTo(cx + cw, ry); g.stroke();
    // Checkbox
    const bx = cx + 22, by = ry + 23, bs = 28;
    if (st.agreed) {
      g.fillStyle = '#17883f';
      g.fillRect(bx, by, bs, bs);
      g.strokeStyle = '#0f622c'; g.lineWidth = 1.5;
      g.strokeRect(bx, by, bs, bs);
      g.strokeStyle = '#ffffff'; g.lineWidth = 4; g.lineCap = 'round'; g.lineJoin = 'round';
      g.beginPath(); g.moveTo(bx + 6, by + 14); g.lineTo(bx + 12, by + 20); g.lineTo(bx + 22, by + 8); g.stroke();
    } else {
      g.fillStyle = '#ffffff';
      g.fillRect(bx, by, bs, bs);
      g.strokeStyle = '#555555'; g.lineWidth = 2;
      g.strokeRect(bx, by, bs, bs);
    }
    // Red Sanskrit terms text
    g.fillStyle = '#d91616';
    g.font = `600 15px ${sans}`;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const tx = cx + cw / 2 + 22;
    g.fillText('तव सूचनां दातुं स्मर यत् अहं त्वां सर्वदा नियन्त्रयितुं', tx, ry + 20);
    g.fillText('शक्नुयाम्।', tx, ry + 40);
    g.font = `700 14px ${sans}`;
    g.fillText('Terms & Condition', tx, ry + 59);

    // Olive prompt strip (cy + 230 .. cy + 272)
    const py = ry + rh, ph = 42;
    g.fillStyle = '#6d5c42';
    g.fillRect(cx + 1, py, cw - 2, ph);
    g.fillStyle = '#faf6ee';
    g.font = `500 14.5px ${sans}`;
    g.textAlign = 'left'; g.textBaseline = 'middle';
    g.fillText("Entrez votre identifiant de capture. / What's your attendance ID", cx + 14, py + ph / 2);

    // 3x4 teal keypad
    const kx = cx + 4, ky = py + ph + 6, kw = cw - 8, kh = ch - (py - cy + ph + 10);
    const cols = 4, rows = 3, gap = 3;
    const bw = (kw - gap * (cols - 1)) / cols, bh = (kh - gap * (rows - 1)) / rows;
    const labels = [['1', '2', '3', 'Bksp'], ['4', '5', '6', 'Reset'], ['7', '8', '9', '0']];
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = `700 26px ${sans}`;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = kx + c * (bw + gap), y = ky + r * (bh + gap);
        g.fillStyle = '#38836b';
        g.fillRect(x, y, bw, bh);
        g.fillStyle = '#ffffff';
        g.fillText(labels[r][c], x + bw / 2, y + bh / 2);
      }
    }

    // 4a. Frustrating loading spinner dialog
    if (st.phase === 'load') {
      g.fillStyle = 'rgba(0, 0, 0, 0.48)';
      g.fillRect(0, 0, W, H);
      const lx = 96, ly = 268, lw = 320, lh = 156;
      g.fillStyle = 'rgba(0, 0, 0, 0.35)';
      g.fillRect(lx + 5, ly + 7, lw, lh);
      g.fillStyle = '#ffffff';
      g.fillRect(lx, ly, lw, lh);
      g.strokeStyle = '#333333'; g.lineWidth = 2;
      g.strokeRect(lx, ly, lw, lh);
      // 12-spoke spinner ring
      const scx = W / 2, scy = ly + 52;
      g.save();
      g.lineCap = 'round'; g.lineWidth = 5;
      for (let i = 0; i < 12; i++) {
        const a = (i + spin) * Math.PI / 6;
        const t = i / 11;
        g.strokeStyle = i >= 9 ? '#2b7a62' : i >= 6 ? '#6ca392' : `rgba(203, 212, 208, ${(0.35 + t * 0.65).toFixed(2)})`;
        g.beginPath();
        g.moveTo(scx + Math.cos(a) * 14, scy + Math.sin(a) * 14);
        g.lineTo(scx + Math.cos(a) * 24, scy + Math.sin(a) * 24);
        g.stroke();
      }
      g.restore();
      g.fillStyle = '#141414';
      g.font = `700 19px ${sans}`;
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(st.tries >= 3 ? 'Verifying attendance…' : 'Connecting to server…', scx, ly + 105);
      g.fillStyle = '#6b6b6b';
      g.font = `500 15px ${sans}`;
      g.fillText('Please wait…', scx, ly + 132);
      return;
    }

    // 4b. Red "Didn't work, server not reachable" error card with intentional overflow & parser error
    if (st.phase === 'neterr') {
      g.fillStyle = 'rgba(0, 0, 0, 0.62)';
      g.fillRect(0, 0, W, H);
      const mx = 68, my = 144, mw = 376, mh = 438;
      g.fillStyle = 'rgba(0, 0, 0, 0.45)';
      g.fillRect(mx + 6, my + 10, mw, mh);
      g.fillStyle = '#ffffff';
      g.fillRect(mx, my, mw, mh);

      // Red header bar — text intentionally overflows past the right edge of the red bar
      g.fillStyle = '#ff0000';
      g.fillRect(mx, my, mw, 66);
      g.fillStyle = '#ffffff';
      g.font = `700 25px ${sans}`;
      g.textAlign = 'left'; g.textBaseline = 'middle';
      g.fillText("Didn't work, server not reachable", mx + 52, my + 34);

      // Red "Goodbye"
      g.fillStyle = '#e01818';
      g.font = `700 30px ${sans}`;
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText('Goodbye', mx + mw / 2, 240);

      // Double-bordered portrait frame
      g.strokeStyle = '#333333'; g.lineWidth = 2;
      g.strokeRect(182, 260, 148, 148);
      g.strokeStyle = '#c8c8c8'; g.lineWidth = 1.5;
      g.strokeRect(186, 264, 140, 140);
      this.drawPortrait(g, 188, 266, 136, 136);

      // Entry time only
      g.font = `500 20px ${sans}`;
      g.textAlign = 'left'; g.textBaseline = 'middle';
      g.fillStyle = '#141414';
      g.fillText('Entry time', 92, 456);
      g.font = `700 22px ${sans}`;
      g.textAlign = 'right';
      g.fillStyle = '#17883f';
      g.fillText('9:43 am', mx + mw - 24, 456);

      // Bright red raw parser error box (intentional overlapping Hindi/English error text)
      g.fillStyle = '#ff0000';
      g.fillRect(86, 496, 340, 72);
      g.fillStyle = '#ffffff';
      g.textAlign = 'left'; g.textBaseline = 'middle';
      g.font = `500 14.5px ${sans}`;
      g.fillText('पार्सर से फ़ाइल पार्स करने में त्रुटि, पंक्ति 3:', 94, 514);
      g.fillText('अक्षर 3 पर।', 94, 534);
      g.font = `500 14px ${sans}`;
      g.fillText('Error parsing the file from', 182, 537);
      g.fillText('parser in line 3:character 3', 182, 556);
      return;
    }

    // 4c. "Special Night Shift" / "Goodbye" popup drawn directly on the 3D screen
    if (st.phase === 'modal') {
      g.fillStyle = 'rgba(0, 0, 0, 0.62)';
      g.fillRect(0, 0, W, H);

      const mx = 68, my = 144, mw = 376, mh = 438;
      g.fillStyle = 'rgba(0, 0, 0, 0.45)';
      g.fillRect(mx + 6, my + 10, mw, mh);

      g.fillStyle = '#ffffff';
      g.fillRect(mx, my, mw, mh);

      // Green header bar
      g.fillStyle = '#17883f';
      g.fillRect(mx, my, mw, 66);
      g.fillStyle = '#ffffff';
      g.font = `700 26px ${sans}`;
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText('Special Night Shift', mx + mw / 2, my + 34);

      // Red "Goodbye"
      g.fillStyle = '#e01818';
      g.font = `700 30px ${sans}`;
      g.fillText('Goodbye', mx + mw / 2, 240);

      // Double-bordered portrait frame
      g.strokeStyle = '#333333'; g.lineWidth = 2;
      g.strokeRect(182, 260, 148, 148);
      g.strokeStyle = '#c8c8c8'; g.lineWidth = 1.5;
      g.strokeRect(186, 264, 140, 140);
      this.drawPortrait(g, 188, 266, 136, 136);

      // Times
      g.font = `500 20px ${sans}`;
      g.textAlign = 'left'; g.textBaseline = 'middle';
      g.fillStyle = '#141414';
      g.fillText('Entry time', 92, 444);
      g.fillText('Exit time', 92, 486);

      g.font = `700 22px ${sans}`;
      g.textAlign = 'right';
      g.fillStyle = '#17883f';
      g.fillText('9:43 am', mx + mw - 24, 444);
      g.fillText(st.exitTime || this.fmt12(false), mx + mw - 24, 486);

      // Hairline divider
      g.strokeStyle = '#333333'; g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(92, 464); g.lineTo(mx + mw - 24, 464); g.stroke();

      // Ok proceed button
      g.fillStyle = '#196e3c';
      g.fillRect(92, 514, 328, 50);
      g.fillStyle = '#ffffff';
      g.font = `700 20px ${sans}`;
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText('Ok proceed', 92 + 164, 539);
    }
  },
  drawFingerprint(g, cx, cy, r, col) {
    g.save();
    g.strokeStyle = col; g.lineWidth = 2.6; g.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      const rr = r * (.34 + i * .22);
      g.beginPath(); g.arc(cx, cy, rr, -Math.PI * .92, -Math.PI * .08); g.stroke();
      g.beginPath(); g.arc(cx, cy + 2, rr * .92, Math.PI * .08, Math.PI * .82); g.stroke();
    }
    g.restore();
  },
  drawPortrait(g, x, y, w, h) {
    g.save();
    g.beginPath(); g.rect(x, y, w, h); g.clip();
    g.translate(x, y);
    g.scale(w / 92, h / 106);

    g.fillStyle = '#d8d8d8'; g.fillRect(0, 0, 92, 106);
    const grad = g.createRadialGradient(46, 40, 8, 46, 48, 69);
    grad.addColorStop(0, '#e6e6e6'); grad.addColorStop(1, '#bdbdbd');
    g.fillStyle = grad; g.fillRect(0, 0, 92, 106);

    // Shoulders & mustard yellow outfit (matching player sleeve / Photos.YOU)
    g.fillStyle = '#cf8a1c'; g.strokeStyle = '#181412'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(6, 106); g.quadraticCurveTo(12, 74, 46, 72); g.quadraticCurveTo(80, 74, 86, 106); g.closePath(); g.fill(); g.stroke();
    // Subtle cel-shade fold lines
    g.strokeStyle = '#965e0e'; g.lineWidth = 1.4;
    g.beginPath(); g.moveTo(22, 84); g.lineTo(18, 106); g.moveTo(70, 84); g.lineTo(74, 106); g.stroke();
    // Collar V
    g.fillStyle = '#965e0e';
    g.beginPath(); g.moveTo(35, 73); g.lineTo(46, 86); g.lineTo(57, 73); g.closePath(); g.fill();
    // Neck
    g.fillStyle = '#9f663c'; g.strokeStyle = '#181412'; g.lineWidth = 2;
    g.fillRect(39, 59, 14, 17);
    g.strokeRect(39, 59, 14, 17);
    // Ears
    for (const sx of [27, 65]) {
      g.fillStyle = '#a86e42'; g.beginPath(); g.ellipse(sx, 45, 4.5, 7, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    }
    // Head
    g.fillStyle = '#b87a4c';
    g.beginPath(); g.ellipse(46, 43, 18.5, 22, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    // Cel-shade side shadow
    g.fillStyle = 'rgba(42,22,12,.16)';
    g.beginPath(); g.ellipse(54, 46, 10, 17, 0, -Math.PI / 2, Math.PI / 2); g.fill();
    // Hair
    g.fillStyle = '#1c1816';
    g.beginPath(); g.moveTo(27, 42); g.quadraticCurveTo(25, 16, 46, 16); g.quadraticCurveTo(68, 16, 65, 42); g.quadraticCurveTo(58, 28, 44, 28); g.quadraticCurveTo(34, 28, 27, 42); g.closePath(); g.fill(); g.stroke();
    // Brows & serious straight-ahead eyes (no glasses)
    g.strokeStyle = '#161210'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(34, 36); g.lineTo(42, 36.5); g.moveTo(50, 36.5); g.lineTo(58, 36); g.stroke();
    g.fillStyle = '#120e0c';
    g.beginPath(); g.arc(38, 42.8, 2, 0, Math.PI * 2); g.arc(54, 42.8, 2, 0, Math.PI * 2); g.fill();
    // Nose & neutral mouth
    g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(46, 43); g.lineTo(45, 50); g.lineTo(48, 51); g.stroke();
    g.beginPath(); g.moveTo(40, 56.5); g.lineTo(52, 56.5); g.stroke();

    g.restore();
  },
};
