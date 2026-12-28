'use strict';
// Pause → Controls: illustrated Keyboard & Mouse and Xbox-layout Controller diagrams in the game's
// ink-and-paint comic style (stepped cel shading, slightly crooked outlines, cream paper by day and
// dark teal paper at night). Switching between keyboard/mouse and controller automatically updates
// this sheet via Pad.use() -> Pause.show('controls').
const Controls = {
  mode: '',
  root: null,
  tabOrder: [],
  KEY_U: 44.5,
  KEY_GAP: 4,
  KEY_H: 43,
  KEY_PITCH: 48,
  PAD_CX: 500,
  PAD_CY: 232,
  PAD_TILT: -0.5,

  /** [sheet]: the #pause section.controls element; [mode]: optional 'keys' | 'pad' | 'touch'. */
  mount(sheet, mode) {
    this.root = sheet;
    const touch = typeof Touch !== 'undefined' && Touch.on;
    const pad = typeof Pad !== 'undefined' && Pad.on;
    const tabs = touch
      ? [['touch', 'Touch'], ['keys', 'Keyboard & Mouse'], ['pad', 'Controller']]
      : [['keys', 'Keyboard & Mouse'], ['pad', 'Controller']];
    this.tabOrder = tabs.map(t => t[0]);

    if (!mode || !this.tabOrder.includes(mode)) {
      mode = pad ? 'pad' : touch ? 'touch' : 'keys';
    }
    this.mode = mode;

    // Header mode tabs reuse #pause nav dry-brush styling.
    const nav = document.createElement('nav');
    nav.className = 'ctl-tabs';
    nav.setAttribute('aria-label', 'Control layout');
    for (const [id, label] of tabs) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = label;
      b.dataset.mode = id;
      b.setAttribute('aria-pressed', String(id === mode));
      b.onclick = () => this.swap(id);
      nav.append(b);
    }
    sheet.append(nav);

    const body = document.createElement('div');
    body.className = 'ctl-body';
    sheet.append(body);
    this.render(body, mode);
  },

  /** Switch to another tab cleanly inside the open Controls sheet. */
  swap(mode) {
    if (!this.root || !this.tabOrder.includes(mode) || mode === this.mode) return;
    this.mode = mode;
    for (const b of this.root.querySelectorAll('.ctl-tabs button')) {
      b.setAttribute('aria-pressed', String(b.dataset.mode === mode));
    }
    const body = this.root.querySelector('.ctl-body');
    if (body) this.render(body, mode);
  },

  /** Step tabs via ArrowLeft/ArrowRight or controller LB/RB. */
  step(dir) {
    if (!this.tabOrder.length) return;
    const i = this.tabOrder.indexOf(this.mode);
    const n = this.tabOrder[(i + dir + this.tabOrder.length) % this.tabOrder.length];
    this.swap(n);
    this.root?.querySelector(`.ctl-tabs button[data-mode="${n}"]`)?.focus({preventScroll: true});
  },

  /** Render the selected diagram or touch guide into [body]. */
  render(body, mode) {
    body.replaceChildren();
    const trapped = document.body.classList.contains('trapped');
    const ownOn = typeof Own !== 'undefined' && Own.on;
    if (mode === 'keys') {
      body.append(this.buildKeysStage(), this.buildLegend(trapped, ownOn));
    } else if (mode === 'pad') {
      body.append(this.buildPadStage(trapped), this.buildPadNote());
    } else {
      body.append(this.buildTouchGuide());
    }
    this.bindHighlight(body);
  },

  /** Escape text safely for SVG/HTML templates. */
  esc(s) {
    return String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  },

  /** Rotate a point around the controller's slight hand-drawn tilt. */
  padPt(x, y) {
    const a = this.PAD_TILT * Math.PI / 180;
    const c = Math.cos(a), s = Math.sin(a);
    const dx = x - this.PAD_CX, dy = y - this.PAD_CY;
    return [this.PAD_CX + dx * c - dy * s, this.PAD_CY + dx * s + dy * c];
  },

  /** Build the compact 65% keyboard + hand-inked mouse SVG. */
  buildKeysStage() {
    const trapped = document.body.classList.contains('trapped');
    const ownOn = typeof Own !== 'undefined' && Own.on;
    const U = this.KEY_U, GAP = this.KEY_GAP, H = this.KEY_H, PITCH = this.KEY_PITCH;
    const OX = 38, OY = 44;

    const numCat = ownOn ? 'world' : '';
    const numAct = ownOn ? 'lift_floor' : '';
    const fCat = trapped ? 'world' : '';
    const fAct = trapped ? 'torch' : '';

    // Each row sums to 15.0u. Tuple: [label, widthInU, act, cat, fontSize?]
    const rows = [
      [
        ['Esc', 1.5, 'pause', 'world', 12],
        ['1', 1, numAct, numCat], ['2', 1, numAct, numCat], ['3', 1, numAct, numCat],
        ['4', 1, numAct, numCat], ['5', 1, numAct, numCat], ['6', 1, numAct, numCat],
        ['7', 1, numAct, numCat], ['8', 1, numAct, numCat], ['9', 1, numAct, numCat],
        ['0', 1, numAct, numCat],
        ['-', 1, '', ''], ['Bksp', 2.5, '', '', 11.5],
      ],
      [
        ['Tab', 1.5, 'bag', 'world', 11.5],
        ['Q', 1, 'quiet', 'phone'], ['W', 1, 'walk', 'move'], ['E', 1, 'lift', 'phone'],
        ['R', 1, 'behind', 'move'], ['T', 1, '', ''], ['Y', 1, '', ''],
        ['U', 1, '', ''], ['I', 1, 'inspect', 'phone'], ['O', 1, '', ''],
        ['P', 1, 'pocket', 'phone'], ['[', 1, '', ''], [']', 1, '', ''], ['\\', 1.5, '', ''],
      ],
      [
        ['Caps', 1.75, '', '', 11],
        ['A', 1, 'walk', 'move'], ['S', 1, 'walk', 'move'], ['D', 1, 'walk', 'move'],
        ['F', 1, fAct, fCat], ['G', 1, '', ''], ['H', 1, 'home', 'phone'],
        ['J', 1, '', ''], ['K', 1, '', ''], ['L', 1, '', ''],
        [';', 1, '', ''], ["'", 1, '', ''], ['Enter', 2.25, 'lift', 'phone', 12],
      ],
      [
        ['Shift', 2.25, 'hurry', 'move', 12],
        ['Z', 1, '', ''], ['X', 1, '', ''], ['C', 1, 'camera', 'phone'],
        ['V', 1, 'cane', 'world'], ['B', 1, 'stow', 'world'], ['N', 1, '', ''],
        ['M', 1, 'map', 'world'], [',', 1, '', ''], ['.', 1, '', ''],
        ['/', 1, '', ''], ['Shift', 1.75, '', '', 11], ['↑', 1, 'walk', 'move', 16],
      ],
      [
        ['Ctrl', 1.25, '', '', 11], ['Alt', 1.25, '', '', 11],
        ['Space', 6.5, 'act', 'world', 13],
        ['Alt', 1.25, '', '', 11], ['Fn', 1.25, '', '', 11],
        ['', 0.5, null, ''],
        ['←', 1, 'walk', 'move', 16], ['↓', 1, 'walk', 'move', 16], ['→', 1, 'walk', 'move', 16],
      ],
    ];

    let keyShapes = '';
    let keyLabels = '';

    rows.forEach((row, r) => {
      let x = OX;
      const y = OY + r * PITCH;
      for (const [label, u, act, cat, fs] of row) {
        const w = u * U - GAP;
        if (act === null) { x += u * U; continue; }
        const kind = cat || 'idle';
        const active = !!act;
        const cls = active ? `ctl-key ctl-cat-${kind} ctl-active` : 'ctl-key ctl-cat-idle';
        const data = active ? ` data-act="${act}"` : '';
        const faceH = H - 6;
        // Bottom skirt (3D stepped shadow) + top face + sunlit top-left bevel stroke
        keyShapes +=
          `<g class="${cls}"${data}>` +
            `<rect class="k-sh" x="${x.toFixed(1)}" y="${(y + 1.5).toFixed(1)}" width="${w.toFixed(1)}" height="${(H - 1).toFixed(1)}" rx="5.5"/>` +
            `<rect class="k-top" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${faceH.toFixed(1)}" rx="5"/>` +
            `<path class="k-hi" d="M${(x + 4).toFixed(1)} ${(y + 2.2).toFixed(1)} H${(x + w - 4).toFixed(1)} M${(x + 2.2).toFixed(1)} ${(y + 4.5).toFixed(1)} V${(y + faceH - 6).toFixed(1)}"/>` +
          `</g>`;
        const size = fs || 14;
        const lcls = active ? `ctl-lbl ctl-lbl-${kind}` : 'ctl-lbl ctl-lbl-idle';
        keyLabels +=
          `<text class="${lcls}"${data} x="${(x + w / 2).toFixed(1)}" y="${(y + faceH / 2 + size * 0.34).toFixed(1)}" font-size="${size}">${this.esc(label)}</text>`;
        x += u * U;
      }
    });

    // Keyboard chassis bounds: inner well fits OX=38 .. 38+15*44.5-4 = 701.5
    const wrap = document.createElement('div');
    wrap.className = 'ctl-stage';
    wrap.innerHTML = `<svg class="ctl-svg ctl-keys-svg" width="1000" height="318" viewBox="0 0 1000 318" role="img" aria-label="Keyboard and mouse control layout">
      <g class="ctl-inked" filter="url(#sketch)">
        <!-- Compact 65% Keyboard -->
        <g transform="translate(370 164) rotate(-0.4) translate(-370 -164)">
          <rect class="ctl-shadow" x="27" y="39" width="698" height="270" rx="14"/>
          <rect class="ctl-shell-sh" x="20" y="38" width="698" height="264" rx="13"/>
          <rect class="ctl-shell" x="20" y="28" width="698" height="264" rx="13"/>
          <path class="ctl-shell-hi" d="M34 32 H704 L710 38 H28 Z"/>
          <path class="ctl-shell-shade" d="M718 42 V282 Q718 292 706 292 H686 L702 276 V42 Z"/>
          <rect class="ctl-well" x="32" y="39" width="675" height="245" rx="8"/>
          ${keyShapes}
        </g>

        <!-- Hand-Inked Comic Mouse -->
        <g transform="translate(869 166) rotate(1.1) translate(-869 -166)">
          <!-- Cord -->
          <path class="ctl-cord" d="M869 78 C869 52 850 42 862 20 C866 13 870 9 874 6"/>
          <!-- Flat cast shadow -->
          <path class="ctl-shadow" d="M824 98 Q824 85 876 85 Q928 85 928 98 L930 208 Q928 263 876 263 Q824 263 822 208 Z"/>
          <!-- 3D bottom lip -->
          <path class="ctl-shell-sh" d="M814 96 Q814 82 869 82 Q924 82 924 96 L927 204 Q925 260 869 260 Q813 260 811 204 Z"/>
          <!-- Mouse body / palm zone (Move: Look around) -->
          <g class="ctl-key ctl-cat-move ctl-active" data-act="look">
            <path class="m-body" d="M814 92 Q814 78 869 78 Q924 78 924 92 L926 198 Q924 252 869 252 Q814 252 812 198 Z"/>
            <!-- Stepped cel-shade right plane on palm -->
            <path class="m-shade" d="M895 148 Q914 148 925 148 L926 198 Q924 252 869 252 Q889 242 895 204 Z"/>
            <!-- Sunlit left highlight plane -->
            <path class="m-hi" d="M822 152 Q832 152 842 154 L840 208 Q842 232 856 244 Q824 236 820 198 Z"/>
          </g>
          <!-- Left Mouse Button (Hold: Talk) -->
          <g class="ctl-key ctl-cat-phone ctl-active" data-act="talk">
            <path class="k-top m-btn" d="M814 146 L814 95 Q816 78 869 78 L869 148 Q842 145 814 146 Z"/>
            <path class="k-hi" d="M822 100 Q825 84 861 84"/>
          </g>
          <!-- Right Mouse Button (Lift phone) -->
          <g class="ctl-key ctl-cat-phone ctl-active" data-act="lift">
            <path class="k-top m-btn" d="M924 146 L924 95 Q922 78 869 78 L869 148 Q896 145 924 146 Z"/>
            <path class="k-hi" d="M876 84 H906"/>
          </g>
          <!-- Seam & scroll wheel -->
          <path class="m-seam" d="M813 147 Q869 142 925 147 M869 78 V146"/>
          <rect class="m-wheel" x="862.5" y="99" width="13" height="29" rx="6.5"/>
          <path class="m-wheel-rib" d="M865 107 H873 M865 113.5 H873 M865 120 H873"/>
          <!-- Motion arrows flanking palm -->
          <g class="m-arrows" data-act="look">
            <path d="M798 182 Q782 192 798 206 M791 206 L799 207 L797 199"/>
            <path d="M940 182 Q956 192 940 206 M947 206 L939 207 L941 199"/>
            <path d="M852 268 Q869 276 886 268"/>
          </g>
        </g>

        <!-- Hand-inked leader callouts for the mouse -->
        <g class="ctl-leaders">
          <g class="ctl-lead-g" data-act="talk">
            <path d="M748 49 L810 49 L836 106"/>
            <circle cx="836" cy="106" r="3.5"/>
          </g>
          <g class="ctl-lead-g" data-act="lift">
            <path d="M986 49 L924 49 L900 106"/>
            <circle cx="900" cy="106" r="3.5"/>
          </g>
        </g>
      </g>

      <!-- Crisp unfiltered labels layer -->
      <g class="ctl-labels">
        <g transform="translate(370 164) rotate(-0.4) translate(-370 -164)">
          ${keyLabels}
        </g>
        <g class="ctl-callouts">
          <g class="ctl-call" data-act="talk">
            <text class="c-k" x="778" y="25" text-anchor="middle">Left click</text>
            <text class="c-d" x="778" y="42" text-anchor="middle">Hold: Talk</text>
          </g>
          <g class="ctl-call" data-act="lift">
            <text class="c-k" x="954" y="25" text-anchor="middle">Right click</text>
            <text class="c-d" x="954" y="42" text-anchor="middle">Lift phone</text>
          </g>
          <g class="ctl-call" data-act="look">
            <text class="c-k" x="869" y="294" text-anchor="middle">Move Mouse</text>
            <text class="c-d" x="869" y="310" text-anchor="middle">Look around</text>
          </g>
        </g>
      </g>
    </svg>`;
    return wrap;
  },

  /** Build the 3-column grouped painted legend beneath the Keyboard & Mouse diagram. */
  buildLegend(trapped, ownOn) {
    const groups = [
      {
        title: 'Move & Look',
        cat: 'move',
        items: [
          ['look', 'Mouse', 'Look around'],
          ['walk', 'W A S D / Arrows', 'Walk'],
          ['hurry', 'Shift', 'Hurry'],
          ['behind', 'Hold R', 'Look back while you walk on'],
        ],
      },
      {
        title: 'Phone & App',
        cat: 'phone',
        items: [
          ['lift', 'E / Right click', 'Lift phone (Arrows + Enter to use)'],
          ['talk', 'Hold left click', 'Talk to the app'],
          ['inspect', 'I', 'Turn the phone in your hand: volume, power button, damage'],
          ['pocket', 'P', 'Phone away, or open'],
          ['quiet', 'Q', 'App silent, or talking'],
          ['camera', 'C', 'Phone’s camera'],
          ['home', 'H', 'Phone’s home screen, with its other apps'],
        ],
      },
      {
        title: 'World & Menu',
        cat: 'world',
        items: [
          ['act', 'Space', 'Talk to somebody, read, sit down'],
          ['cane', 'V / Middle click', 'Sweep white cane'],
          ['bag', 'Tab', 'Bag (inventory)'],
          ['stow', 'B', 'Hold item / put in bag'],
          ...(trapped ? [['torch', 'F', 'Torch on or off']] : []),
          ['map', 'M', 'Large map'],
          ['pause', 'Esc', 'Pause, and the map'],
          ...(ownOn ? [['lift_floor', '0 to 9', 'Floor, in a lift']] : []),
        ],
      },
    ];

    const wrap = document.createElement('div');
    wrap.className = 'ctl-legend';
    for (const g of groups) {
      const col = document.createElement('div');
      col.className = 'ctl-col';
      const head = document.createElement('h3');
      head.innerHTML = `<i class="ctl-swatch ctl-cat-${g.cat}" aria-hidden="true"></i>${this.esc(g.title)}`;
      col.append(head);
      const list = document.createElement('div');
      list.className = 'ctl-items';
      for (const [act, key, desc] of g.items) {
        const row = document.createElement('div');
        row.className = `ctl-item ctl-cat-${g.cat}`;
        row.dataset.act = act;
        row.innerHTML = `<span class="ctl-item-k">${this.esc(key)}</span><span class="ctl-item-d">${this.esc(desc)}</span>`;
        list.append(row);
      }
      col.append(list);
      wrap.append(col);
    }
    return wrap;
  },

  /** Build the Xbox-layout controller SVG with stepped cel shading and non-crossing callouts. */
  buildPadStage(trapped) {
    const p = (x, y) => this.padPt(x, y).map(n => n.toFixed(1));
    const P = (x, y) => { const q = p(x, y); return `${q[0]} ${q[1]}`; };

    const yCls = trapped ? 'ctl-key ctl-abxy-y ctl-active' : 'ctl-key ctl-abxy-y ctl-active';
    const yData = trapped ? ' data-act="torch"' : ' data-act="bag"';

    const wrap = document.createElement('div');
    wrap.className = 'ctl-stage';
    wrap.innerHTML = `<svg class="ctl-svg ctl-pad-svg" width="1000" height="436" viewBox="0 0 1000 436" role="img" aria-label="Xbox-layout controller diagram">
      <g class="ctl-inked" filter="url(#sketch)">
        <g transform="translate(${this.PAD_CX} ${this.PAD_CY}) rotate(${this.PAD_TILT}) translate(-${this.PAD_CX} -${this.PAD_CY})">
          <!-- Grounded cast shadow -->
          <path class="ctl-shadow" d="M352 132 Q420 118 500 118 Q580 118 648 132 Q694 146 704 202 Q718 286 700 326 Q682 362 648 346 Q620 330 598 288 Q576 266 500 266 Q424 266 402 288 Q380 330 352 346 Q318 362 300 326 Q282 286 296 202 Q306 146 352 132 Z"/>

          <!-- Triggers behind shoulders -->
          <g class="ctl-key ctl-cat-phone ctl-active" data-act="lift">
            <path class="k-sh" d="M342 119 Q344 89 364 83 Q388 79 404 87 L412 115 Z"/>
            <path class="k-top" d="M346 115 Q348 89 366 83 Q386 80 400 87 L408 111 Z"/>
          </g>
          <g class="ctl-key ctl-cat-phone ctl-active" data-act="tap">
            <path class="k-sh" d="M658 119 Q656 89 636 83 Q612 79 596 87 L588 115 Z"/>
            <path class="k-top" d="M654 115 Q652 89 634 83 Q614 80 600 87 L592 111 Z"/>
          </g>

          <!-- Bumpers along shoulders -->
          <g class="ctl-key ctl-cat-move ctl-active" data-act="behind">
            <path class="k-sh" d="M326 135 Q346 109 406 105 Q420 105 422 119 Q420 127 402 129 Q356 131 332 145 Z"/>
            <path class="k-top" d="M328 129 Q348 105 406 102 Q418 102 420 115 Q418 122 402 124 Q356 127 334 139 Z"/>
          </g>
          <g class="ctl-key ctl-cat-move ctl-active" data-act="hurry">
            <path class="k-sh" d="M674 135 Q654 109 594 105 Q580 105 578 119 Q580 127 598 129 Q644 131 668 145 Z"/>
            <path class="k-top" d="M672 129 Q652 105 594 102 Q582 102 580 115 Q582 122 598 124 Q644 127 666 139 Z"/>
          </g>

          <!-- Controller lower lip (3D thickness) -->
          <path class="ctl-shell-sh" d="M342 136 Q418 118 500 118 Q582 118 658 136 Q694 150 704 206 Q716 286 694 328 Q674 358 644 338 Q616 318 594 282 Q572 268 500 268 Q428 268 406 282 Q384 318 356 338 Q326 358 306 328 Q284 286 296 206 Q306 150 342 136 Z"/>

          <!-- Controller shell main face -->
          <path class="ctl-shell" d="M342 128 Q418 112 500 112 Q582 112 658 128 Q694 142 704 198 Q716 276 694 318 Q674 348 644 328 Q616 308 594 274 Q572 258 500 258 Q428 258 406 274 Q384 308 356 328 Q326 348 306 318 Q284 276 296 198 Q306 142 342 128 Z"/>

          <!-- Stepped cel-shading: sunlit top crown & cool right/bottom grip shade -->
          <path class="ctl-shell-hi" d="M348 134 Q420 118 500 118 Q576 118 648 133 Q616 126 574 128 L528 142 Q472 132 418 136 Q370 138 338 156 Q312 172 308 206 Q302 152 348 134 Z"/>
          <path class="ctl-shell-shade" d="M668 140 Q694 156 701 200 Q712 272 691 314 Q672 344 644 326 Q622 310 606 286 Q632 292 654 274 Q676 250 676 202 Q676 164 668 140 Z"/>
          <path class="ctl-shell-shade" d="M308 228 Q316 286 336 316 Q356 334 384 298 Q364 326 352 332 Q324 346 306 318 Q292 290 295 242 Z"/>
          <!-- Grip seam arcs -->
          <path class="pad-seam" d="M342 198 Q352 248 334 316 M658 198 Q648 248 666 316"/>

          <!-- Center Guide Medallion (plain inked emblem, no trademark logo) -->
          <circle class="pad-guide" cx="500" cy="146" r="16"/>
          <circle class="pad-guide-in" cx="500" cy="146" r="10.5"/>
          <path class="k-hi" d="M491 138 Q500 131 509 138"/>

          <!-- View & Menu buttons -->
          <g class="ctl-key ctl-cat-world ctl-active" data-act="map">
            <circle class="k-sh" cx="458" cy="180" r="10.5"/>
            <circle class="k-top" cx="458" cy="178" r="10.5"/>
          </g>
          <g class="ctl-key ctl-cat-world ctl-active" data-act="pause">
            <circle class="k-sh" cx="542" cy="180" r="10.5"/>
            <circle class="k-top" cx="542" cy="178" r="10.5"/>
          </g>

          <!-- Left Analog Stick (upper-left) -->
          <g class="ctl-key ctl-cat-move ctl-active" data-act="walk">
            <circle class="pad-well" cx="382" cy="178" r="30"/>
            <circle class="k-sh" cx="382" cy="179" r="21.5"/>
            <circle class="k-top" cx="382" cy="175" r="21.5"/>
            <circle class="pad-cap" cx="382" cy="175" r="14.5"/>
            <path class="k-hi" d="M370 165 Q382 156 394 165"/>
          </g>

          <!-- D-Pad (lower-left) -->
          <g class="ctl-key ctl-cat-phone ctl-active" data-act="dpad">
            <circle class="pad-well" cx="434" cy="248" r="31"/>
            <path class="k-sh" d="M424 225 H444 V240 H459 V260 H444 V275 H424 V260 H409 V240 H424 Z"/>
            <path class="k-top" d="M424 222 H444 V237 H459 V257 H444 V272 H424 V257 H409 V237 H424 Z"/>
            <circle class="pad-dpad-dip" cx="434" cy="247" r="6.5"/>
          </g>

          <!-- Right Analog Stick (lower-right) -->
          <g class="ctl-key ctl-cat-move ctl-active" data-act="look">
            <circle class="pad-well" cx="566" cy="248" r="30"/>
            <circle class="k-sh" cx="566" cy="249" r="21.5"/>
            <circle class="k-top" cx="566" cy="245" r="21.5"/>
            <circle class="pad-cap" cx="566" cy="245" r="14.5"/>
            <path class="k-hi" d="M554 235 Q566 226 578 235"/>
          </g>

          <!-- ABXY Diamond (upper-right) -->
          <g class="${yCls}"${yData}>
            <circle class="k-sh" cx="618" cy="151.5" r="13.5"/>
            <circle class="k-top" cx="618" cy="149" r="13.5"/>
            <path class="k-hi" d="M609 142 Q618 135 627 142"/>
          </g>
          <g class="ctl-key ctl-abxy-x ctl-active" data-act="talk">
            <circle class="k-sh" cx="591" cy="178.5" r="13.5"/>
            <circle class="k-top" cx="591" cy="176" r="13.5"/>
            <path class="k-hi" d="M582 169 Q591 162 600 169"/>
          </g>
          <g class="ctl-key ctl-abxy-b ctl-active" data-act="close">
            <circle class="k-sh" cx="645" cy="178.5" r="13.5"/>
            <circle class="k-top" cx="645" cy="176" r="13.5"/>
            <path class="k-hi" d="M636 169 Q645 162 654 169"/>
          </g>
          <g class="ctl-key ctl-abxy-a ctl-active" data-act="use">
            <circle class="k-sh" cx="618" cy="205.5" r="13.5"/>
            <circle class="k-top" cx="618" cy="203" r="13.5"/>
            <path class="k-hi" d="M609 196 Q618 189 627 196"/>
          </g>
        </g>

        <!-- Non-crossing hand-inked leader lines (endpoints match tilted controller) -->
        <g class="ctl-leaders">
          <g class="ctl-lead-g" data-act="map">
            <path d="M446 66 L458 76 L${P(458, 165)}"/>
            <circle cx="${p(458, 165)[0]}" cy="${p(458, 165)[1]}" r="3.5"/>
          </g>
          <g class="ctl-lead-g" data-act="pause">
            <path d="M554 66 L542 76 L${P(542, 165)}"/>
            <circle cx="${p(542, 165)[0]}" cy="${p(542, 165)[1]}" r="3.5"/>
          </g>

          <!-- Left side -->
          <g class="ctl-lead-g" data-act="lift">
            <path d="M256 86 L342 86 L${P(362, 92)}"/>
            <circle cx="${p(362, 92)[0]}" cy="${p(362, 92)[1]}" r="3.5"/>
          </g>
          <g class="ctl-lead-g" data-act="behind">
            <path d="M256 144 L318 144 L${P(342, 118)}"/>
            <circle cx="${p(342, 118)[0]}" cy="${p(342, 118)[1]}" r="3.5"/>
          </g>
          <g class="ctl-lead-g" data-act="walk">
            <path d="M256 206 L316 206 L${P(354, 182)}"/>
            <circle cx="${p(354, 182)[0]}" cy="${p(354, 182)[1]}" r="3.5"/>
          </g>
          <g class="ctl-lead-g" data-act="dpad">
            <path d="M256 304 L424 304 L${P(434, 275)}"/>
            <circle cx="${p(434, 275)[0]}" cy="${p(434, 275)[1]}" r="3.5"/>
          </g>

          <!-- Right side -->
          <g class="ctl-lead-g" data-act="tap">
            <path d="M744 86 L658 86 L${P(638, 92)}"/>
            <circle cx="${p(638, 92)[0]}" cy="${p(638, 92)[1]}" r="3.5"/>
          </g>
          <g class="ctl-lead-g" data-act="hurry">
            <path d="M744 134 L682 134 L${P(658, 118)}"/>
            <circle cx="${p(658, 118)[0]}" cy="${p(658, 118)[1]}" r="3.5"/>
          </g>
          ${trapped ? `<g class="ctl-lead-g" data-act="torch">
            <path d="M744 174 L680 174 L656 149 L${P(633, 149)}"/>
            <circle cx="${p(633, 149)[0]}" cy="${p(633, 149)[1]}" r="3.5"/>
          </g>` : `<g class="ctl-lead-g" data-act="bag">
            <path d="M744 174 L680 174 L656 149 L${P(633, 149)}"/>
            <circle cx="${p(633, 149)[0]}" cy="${p(633, 149)[1]}" r="3.5"/>
          </g>`}
          <g class="ctl-lead-g" data-act="close">
            <path d="M744 216 L690 216 L${P(658, 184)}"/>
            <circle cx="${p(658, 184)[0]}" cy="${p(658, 184)[1]}" r="3.5"/>
          </g>
          <g class="ctl-lead-g" data-act="use">
            <path d="M744 260 L674 260 L${P(631, 214)}"/>
            <circle cx="${p(631, 214)[0]}" cy="${p(631, 214)[1]}" r="3.5"/>
          </g>
          <g class="ctl-lead-g" data-act="look">
            <path d="M744 316 L638 316 L${P(588, 270)}"/>
            <circle cx="${p(588, 270)[0]}" cy="${p(588, 270)[1]}" r="3.5"/>
          </g>

          <!-- Bottom cradle: X (Talk to the app) routing clear between D-pad & RS -->
          <g class="ctl-lead-g" data-act="talk">
            <path d="M500 356 L500 210 L544 210 L${P(579, 185)}"/>
            <circle cx="${p(579, 185)[0]}" cy="${p(579, 185)[1]}" r="3.5"/>
          </g>
        </g>
      </g>

      <!-- Crisp unfiltered button glyphs & callout labels -->
      <g class="ctl-labels">
        <g transform="translate(${this.PAD_CX} ${this.PAD_CY}) rotate(${this.PAD_TILT}) translate(-${this.PAD_CX} -${this.PAD_CY})">
          <!-- Shoulder labels -->
          <text class="ctl-lbl ctl-lbl-phone" data-act="lift" x="374" y="98" font-size="11">LT</text>
          <text class="ctl-lbl ctl-lbl-phone" data-act="tap" x="626" y="98" font-size="11">RT</text>
          <text class="ctl-lbl ctl-lbl-move" data-act="behind" x="376" y="119" font-size="11.5">LB</text>
          <text class="ctl-lbl ctl-lbl-move" data-act="hurry" x="624" y="119" font-size="11.5">RB</text>

          <!-- Stick labels -->
          <text class="ctl-lbl ctl-lbl-move" data-act="walk" x="382" y="180" font-size="12.5">LS</text>
          <text class="ctl-lbl ctl-lbl-move" data-act="look" x="566" y="250" font-size="12.5">RS</text>

          <!-- View (overlapping squares) & Menu (three bars) glyphs -->
          <g class="pad-glyph ctl-lbl-world" data-act="map" fill="none" stroke="currentColor" stroke-width="1.6">
            <rect x="453" y="173" width="6.5" height="6" rx="1"/>
            <rect x="456.5" y="177" width="6.5" height="6" rx="1" fill="var(--ctl-world)"/>
          </g>
          <g class="pad-glyph ctl-lbl-world" data-act="pause" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
            <path d="M536.5 174.5 H547.5 M536.5 178 H547.5 M536.5 181.5 H547.5"/>
          </g>

          <!-- D-Pad directional triangles -->
          <g class="pad-dpad-arrows" data-act="dpad">
            <path d="M434 226 L438 232 H430 Z"/>
            <path d="M434 268 L438 262 H430 Z"/>
            <path d="M413 247 L419 243 V251 Z"/>
            <path d="M455 247 L449 243 V251 Z"/>
          </g>

          <!-- ABXY letters -->
          <text class="ctl-lbl ctl-lbl-abxy-dk"${yData} x="618" y="154" font-size="14">Y</text>
          <text class="ctl-lbl ctl-lbl-abxy-lt" data-act="talk" x="591" y="181" font-size="14">X</text>
          <text class="ctl-lbl ctl-lbl-abxy-lt" data-act="close" x="645" y="181" font-size="14">B</text>
          <text class="ctl-lbl ctl-lbl-abxy-lt" data-act="use" x="618" y="208" font-size="14">A</text>
        </g>

        <!-- Callout annotations -->
        <g class="ctl-callouts">
          <!-- Top center -->
          <g class="ctl-call" data-act="map">
            <text class="c-k" x="444" y="34" text-anchor="end">View</text>
            <text class="c-d" x="444" y="51" text-anchor="end">Large map</text>
          </g>
          <g class="ctl-call" data-act="pause">
            <text class="c-k" x="556" y="34" text-anchor="start">Menu</text>
            <text class="c-d" x="556" y="51" text-anchor="start">Pause, and the map</text>
          </g>

          <!-- Left column -->
          <g class="ctl-call" data-act="lift">
            <text class="c-k" x="248" y="81" text-anchor="end">LT</text>
            <text class="c-d" x="248" y="98" text-anchor="end">Hold: Lift phone</text>
            <text class="c-sub" x="248" y="114" text-anchor="end">D-pad + A uses it</text>
          </g>
          <g class="ctl-call" data-act="behind">
            <text class="c-k" x="248" y="139" text-anchor="end">LB</text>
            <text class="c-d" x="248" y="156" text-anchor="end">Hold: Look back</text>
            <text class="c-sub" x="248" y="172" text-anchor="end">while you walk on</text>
          </g>
          <g class="ctl-call" data-act="walk">
            <text class="c-k" x="248" y="201" text-anchor="end">Left Stick</text>
            <text class="c-d" x="248" y="218" text-anchor="end">Walk</text>
            <text class="c-sub" x="248" y="234" text-anchor="end">Click: Hurry</text>
          </g>
          <g class="ctl-call" data-act="dpad">
            <text class="c-k" x="248" y="274" text-anchor="end">D-Pad</text>
            <text class="c-d" x="248" y="292" text-anchor="end">▲ Phone’s camera</text>
            <text class="c-d" x="248" y="309" text-anchor="end">▼ Phone away (hold: Home)</text>
            <text class="c-d" x="248" y="326" text-anchor="end">◀ App silent, or talking</text>
            <text class="c-d" x="248" y="343" text-anchor="end">▶ Turn phone in hand</text>
          </g>

          <!-- Right column -->
          <g class="ctl-call" data-act="tap">
            <text class="c-k" x="752" y="81" text-anchor="start">RT</text>
            <text class="c-d" x="752" y="98" text-anchor="start">Tap phone</text>
            <text class="c-sub" x="752" y="114" text-anchor="start">Hold: Talk to the app</text>
          </g>
          <g class="ctl-call" data-act="hurry">
            <text class="c-k" x="752" y="130" text-anchor="start">RB</text>
            <text class="c-d" x="752" y="146" text-anchor="start">Hurry</text>
          </g>
          ${trapped ? `<g class="ctl-call" data-act="torch">
            <text class="c-k" x="752" y="170" text-anchor="start">Y</text>
            <text class="c-d" x="752" y="186" text-anchor="start">Torch on or off</text>
          </g>` : `<g class="ctl-call" data-act="bag">
            <text class="c-k" x="752" y="170" text-anchor="start">Y</text>
            <text class="c-d" x="752" y="186" text-anchor="start">Bag (inventory)</text>
          </g>`}
          <g class="ctl-call" data-act="close">
            <text class="c-k" x="752" y="212" text-anchor="start">B</text>
            <text class="c-d" x="752" y="228" text-anchor="start">Sweep cane · Back / close</text>
          </g>
          <g class="ctl-call" data-act="use">
            <text class="c-k" x="752" y="256" text-anchor="start">A</text>
            <text class="c-d" x="752" y="272" text-anchor="start">Talk, read, sit, doors, use</text>
          </g>
          <g class="ctl-call" data-act="look">
            <text class="c-k" x="752" y="311" text-anchor="start">Right Stick</text>
            <text class="c-d" x="752" y="328" text-anchor="start">Look around</text>
            <text class="c-sub" x="752" y="344" text-anchor="start">Click: Keep phone up</text>
          </g>

          <!-- Bottom cradle -->
          <g class="ctl-call" data-act="talk">
            <text class="c-k" x="500" y="378" text-anchor="middle">X</text>
            <text class="c-d" x="500" y="396" text-anchor="middle">Talk to the app</text>
          </g>
        </g>
      </g>
    </svg>`;
    return wrap;
  },

  /** Quiet footer hint explaining how to switch between controller and keyboard/mouse. */
  buildPadNote() {
    const p = document.createElement('p');
    p.className = 'ctl-note';
    if (typeof Pad !== 'undefined' && Pad.on) {
      p.textContent = 'Press any key or move the mouse to switch back.';
    } else if (typeof Pad !== 'undefined' && Pad.has) {
      p.textContent = 'Press any button on a controller to switch to it.';
    } else {
      p.textContent = 'A controller needs an address with https.';
    }
    return p;
  },

  /** Touch guidance card when opened on a phone/tablet. */
  buildTouchGuide() {
    const tilts = document.body.classList.contains('tilts');
    const wrap = document.createElement('div');
    wrap.className = 'ctl-touch';
    const items = [
      ['Joystick', 'Walk. Pull it far out to hurry.'],
      [tilts ? 'Turn or drag' : 'Drag', tilts ? 'Turn your phone to look around, or drag anywhere on the picture.' : 'Drag anywhere on the picture to look around.'],
      ['Hand button', 'Opens, takes, talks, reads, sits down, and hides.'],
      ['Cane button', 'Tap or hold to sweep your white cane ahead.'],
      ['App’s phone', 'Tap the phone to bring it up; tap beside it to put it back. With it up you can turn it round: its volume keys and power button work.'],
    ];
    for (const [k, d] of items) {
      const row = document.createElement('div');
      row.className = 'ctl-touch-row';
      row.innerHTML = `<span class="ctl-item-k">${this.esc(k)}</span><span class="ctl-item-d">${this.esc(d)}</span>`;
      wrap.append(row);
    }
    return wrap;
  },

  /** Bi-directional hover highlighting across SVG parts, callouts, leaders and legend items. */
  bindHighlight(scope) {
    const set = act => {
      for (const el of scope.querySelectorAll('.lit')) el.classList.remove('lit');
      if (!act) return;
      for (const el of scope.querySelectorAll(`[data-act="${act}"]`)) el.classList.add('lit');
    };
    const nodes = scope.querySelectorAll('[data-act]');
    for (const el of nodes) {
      el.addEventListener('pointerenter', () => set(el.dataset.act));
      el.addEventListener('pointerleave', () => set(''));
    }
  },
};
