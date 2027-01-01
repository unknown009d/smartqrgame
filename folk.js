'use strict';
// The people of the campus by day: they come, work, eat, sit round a fire and go home by the clock of this world (sky.js), so
// whoever looks in at any hour finds what belongs to it. One can say hi to them, ask, or make fun of them. They only
// ever speak in subtitles. After midnight there is nobody (haunt.js). Nothing is kept from one visit to the next.
const Folk = {
  all: [], by: {}, ready: false, awake: false, // [awake]: they have sat down at their desk, the darker talk begins
  know: new Set(), spoken: new Set(), told: new Set(), lines: [], line: 0, now: null, with: null, t: 0, chatIn: 6, cross: new Set(), errand: '', extras: null, desks: null, jobs: [], due: true,
  unseen: {talked: false, courtAsked: false, passedAsked: false, at: 0, spot: [-35.6, 0.25]},
  get here() { if (!Own.on || Own.L?.base !== 'nielit' || Haunt.on || Haunt.frozen) return false; const m = Sky.shown(); return !(m >= Haunt.START && m < Haunt.END); },
  /** Where somebody can be: x, v, which way (degrees), and on what floor; sit: on something. */
  AT: {
    lobbyA: [2.3, 4.2, 40], lobbyB: [3.1, 4.9, -80], lobbyC: [2.28, 5.3, 130], myCabin: [-9.82, 3.25, 90, 0, 1], ne: [-8.08, 5.8, -90, 0, 1], front: [-15.92, .78, 90, 0, 1], sw: [-15.6, 3.18, 90, 0, 1], nw: [-15.6, 5.8, 90, 0, 1], desk: [-10.15, 12.95, 90, 0, 1], sofa: [-5.1, 13.4, -90, 0, 1], sofa2: [-5.1, 12.68, -76, 0, 1], langOffice: [8.53, 1.35, 90, 1, 1], books: [14.7, 16.95, -112, 0, 1],
    lunchA: [14, -13, 60], lunchB: [15.3, -13.5, -30], lunchC: [14.7, -12, 180], lunchD: [13.4, -11.8, 130], lunchE: [12.6, -13.1, 80], pitch: [112.54, -37.02, 172], bikeA: [-17.6, -50.2, 70], bikeB: [-16.5, -49.9, -100], gate: [3.6, -56.9, 215], porch: [-3, -9, 100], porter: [102.6, 47, 180],
    bossPorch: [-2.2, -6.2, 145], bossAid: [-0.9, -6.5, -50], bossGuest: [-2.6, -7.4, 30], gfCall: [-7.5, -9.2, 130],
    boss: [8.2, 1.85, 90, 2, 1], beside: [7.7, 3.2, 130, 2], head: [12.55, 6.42, 0, 2, 1], tableA: [10.93, 7.45, 90, 2, 1], tableB: [10.93, 8.85, 90, 2, 1], tableC: [14.17, 8.15, -90, 2, 1], tableD: [14.17, 8.85, -90, 2, 1], office2: [-16.02, 6.28, 90, 2, 1], office1: [-15.82, 3.47, 90, 2, 1], office3: [-8.24, 1.45, -90, 2, 1],
    fire1: [-51.5, 1.05, 0, 0, 1], fire2: [-49.85, 2.05, -68, 0, 1], fire3: [-53.15, 2.25, 72, 0, 1], fire4: [-52.75, 4.15, 138, 0, 1], fire5: [-50.45, 4.25, -145, 0, 1], fire6: [-49.45, 3.35, -108, 0, 0], deskWatch: [-10.95, 3.92, 105, 0], tea: [-18.6, 11.6, 0, 1], tea2: [-17.4, 11.45, -30, 1], class1: [24, -3.4, 20],
    street: [-38, -68.9, 90], street2: [40, -73.2, -90], hostel: [104, 47.4, 0], up: [-5, 5.6, 180], sweep0: [2.2, -6.2, -135],
    badmDipu: [-29.6, 5.2, -90], badmPintu: [-26.2, 2.0, -65], sage: [-12, 90.55, 180],
    acadLab1: [56.0, -10.5, 180, 0], acadLab3: [61.5, -2.6, 0, 0], acadFaculty: [72.0, -2.2, 180, 0],
  },
  SWEEP_SPOTS: [
    [2.2, -6.2, -135],    // Admin porch east flank (clear of jeep)
    [-0.8, -10.8, 40],    // Admin forecourt edge
    [-11.5, -5.9, 100],   // West paved path beside Admin block (clear of cars)
    [10.5, -6.0, 90],     // Paved path 1 (Admin → Academic)
    [22.6, -5.9, -90],    // Paved path 2 under Ashoka trees
    [33.0, -5.9, 85],     // Paved path 3 near Academic side door
    [0.0, 4.6, 15],       // Admin ground-floor lobby
    [4.8, 8.9, -75],      // Admin right corridor near Library
    [-5.7, 9.3, 95],      // Admin left corridor near Reception
    [-11.8, 9.3, -85],    // Admin left corridor outside Startup Incubation Centre
    [-3.2, -16.8, 25],    // Admin road lawn corner
    [3.6, -29.2, 165],    // Admin road bend
  ],
  /** Where people drift about for no reason of their own, on the first floor (its hall, the balcony and the roof of the porch) and outside. */
  ROAM: [[[-.7, 6.2, 180, 1], [.8, 1.7, 185, 1], [-1.6, -2.6, 170, 1], [3.6, -6.4, 200, 1], [5.6, -2.4, 240, 1], [-5.4, -6.3, 150, 1], [-4.4, 9.4, 100, 1], [4.6, 9.3, -80, 1], [-8.6, 8.1, 180, 1], [-15.4, 9.1, 60, 1]],
    [[-3.6, -11.4, 160], [6.4, -12.2, 200], [13.2, -17.5, 40], [-9.4, -17, 120], [1.4, -26, 0], [16.4, -30.5, -90], [-1.2, 5.4, 20], [-1.4, -44, 180]]],
  /** Verified 100%-on-road outdoor routes so departing people stay on paved roads/paths instead of lawns or kerbs. */
  OUT_WAYS: [
    [[-1.5, -8], [-3.5, -16.5], [3.6, -29.1], [6.6, -38.5], [5.4, -45], [5.4, -51], [2.4, -56], [1.9, -59.5]],
    [[1.5, -8], [7.8, -17], [11.8, -27], [12.5, -34.5], [7.2, -38.5], [5.4, -45], [5.0, -51.5], [1.9, -59.5]],
    [[1.5, -8], [7.8, -17], [11.8, -27], [14.2, -35], [17.6, -42], [15.5, -49], [9.5, -51.2], [3.4, -53], [1.9, -59.5]],
    [[-4, -8], [-18.9, -10.5], [-35.4, -18.4], [-44, -26], [-44, -36], [-36.7, -42], [-22.4, -49.4], [-6, -50.2], [2.5, -54], [1.9, -59.5]],
    [[1.5, -8], [7.8, -17], [11.8, -27], [14.2, -35], [21.4, -36.4], [19.5, -45.5], [16, -51], [5, -53], [1.9, -59.5]],
  ],
  LAMPS: [
    {stand: [-8.0, -10.2], look: [-8, -13.4]},
    {stand: [2.6, -23.5], look: [6.2, -22.6]},
    {stand: [3.8, -46.2], look: [1.5, -46.2]},
    {stand: [13.5, -53.2], look: [15.4, -54.6]},
    {stand: [18.5, -35.0], look: [20.6, -27.6]},
  ],
  MOON_SPOTS: [[-3.5, -16.5], [11.8, -27], [6.6, -38.5], [17.4, -42.5], [-18.9, -10.5], [-6, -50.2]],
  bunchWays: new Map(),
  HOSTEL_WAYS: [
    [[12, -5.9], [26, -5.9], [40, -5.9], [68, -26], [84, -28.5], [104, -28], [103.5, 4], [104, 46]],
    [[7.8, -17], [12.4, -32], [21.4, -36.4], [39, -39.8], [58.6, -38.2], [68.6, -30.6], [84, -28.5], [104, -28], [103.5, 4], [104, 46]],
  ],
  FIRE_HOSTEL_WAY: [[-44.5, 0.5], [-22.2, -4.45], [-9, -5.9], [12, -5.9], [40, -5.9], [68, -26], [84, -28.5], [104, -28], [103.5, 4], [104, 46]],
  /** Biometric attendance machines in the Admin Block lobby. */
  bio: [],
  initBio() {
    const pads = Own.L.objects.filter(o => o.m === 'facepad' && !o.f);
    const fallback = [{x: 2.06, v: 11, r: 90, f: 0}, {x: 1.3, v: 14.29, r: 180, f: 0}];
    const use = pads.length ? pads : fallback;
    this.bio = use.map((o, i) => {
      const a = o.r * RAD, nx = sin(a), nv = cos(a);
      // Queue tail stretches away from the scanner into the open lobby
      const tx = i === 0 ? nx : 0, tv = i === 0 ? nv : -1;
      return {o, x: o.x, v: o.v, h: atan2(-nx, -nv), nx, nv, tx, tv, sx: o.x + nx * .62, sv: o.v + nv * .62, q: [], led: 0, fail: false};
    });
  },
  isAdminSpot(k) { return !!k && ['lobbyA', 'lobbyB', 'lobbyC', 'myCabin', 'ne', 'front', 'sw', 'nw', 'desk', 'sofa', 'sofa2', 'langOffice', 'books', 'boss', 'beside', 'head', 'tableA', 'tableB', 'tableC', 'tableD', 'office1', 'office2', 'office3', 'tea', 'tea2'].includes(k) || /^roam0/.test(k || ''); },
  bioSlot(m, idx) {
    const d = idx * .85;
    let x = m.sx + m.tx * d, v = m.sv + m.tv * d;
    const y0 = Own.place.ground(x, v, .6);
    if (Own.place.hit(x, v, .28, y0)) {
      for (const s of [.35, -.35, .7, -.7]) {
        const ax = x + m.tx * s, av = v + m.tv * s;
        if (!Own.place.hit(ax, av, .28, Own.place.ground(ax, av, .6))) { x = ax; v = av; break; }
        const px = x - m.tv * s, pv = v + m.tx * s;
        if (!Own.place.hit(px, pv, .28, Own.place.ground(px, pv, .6))) { x = px; v = pv; break; }
      }
    }
    return [x, v];
  },
  bioFree(p) {
    for (const m of this.bio) {
      const i = m.q.indexOf(p);
      if (i >= 0) m.q.splice(i, 1);
    }
    p.bioScan = 0; p.bioAt = null;
  },
  bioBeep(x, v, ok) {
    if (!Night.c || !Voice.on || !this.w || hypot(x - this.w.x, v - this.w.v) > 14) return;
    const o = Night.from(x, v, .18);
    if (ok) Night.tone(o, 1450, 1450, .11, .08, {type: 'sine', soft: .005});
    else { Night.tone(o, 320, 290, .11, .09, {type: 'square', cut: 900, soft: .005}); Night.tone(o, 280, 250, .13, .09, {type: 'square', cut: 900, at: .16, soft: .005}); }
  },
  /** Assign a person to a biometric machine queue. */
  joinBio(p) {
    if (!this.bio.length) return null;
    this.bioFree(p);
    // Usually pick shorter queue, occasionally cluster to create natural queues
    let m = this.bio[0];
    if (this.bio.length > 1) {
      const a = this.bio[0].q.length, b = this.bio[1].q.length;
      m = random() < .28 && abs(a - b) < 2 ? this.bio[0] : (b < a ? this.bio[1] : this.bio[0]);
    }
    m.q.push(p); p.bioAt = m; p.bioT = 0; p.bioFailed = false; p.bioWaitSaid = false; p.bioNeed = 1.8 + random() * .8;
    return m;
  },
  /** Immediately slide every remaining person in queue m forward one slot with no dead pause. */
  advanceBioQueue(m) {
    for (let i = 0; i < m.q.length; i++) {
      const q = m.q[i];
      q.bioRe = 0; q.stuckT = 0; q.bioQStuck = 0; q.bioStuck = 0;
      if (i === 0) { q.bioT = 0; q.bioFailed = false; q.bioWaitSaid = false; q.bioShowLoad = false; }
      if (q.legs?.[0]?.[4] !== 'bio' || q.f !== 0) continue;
      const [bx, bv] = this.bioSlot(m, i);
      q.legs[0][0] = bx; q.legs[0][1] = bv;
      if (hypot(bx - q.x, bv - q.v) > .28) {
        // Use a wider clearance (.26) than the NPC walk radius (.18) so direct steps never clip pillar/desk corners
        if (Own.clearLine(q.x, q.v, bx, bv, q.y + 1.15, .26, .50) && !Own.place.hit(bx, bv, .20, q.y)) { q.job = null; q.path = [[bx, bv]]; }
        else { q.path = null; q.job = Own.route(q.x, q.v, bx, bv, {f: 0}); this.jobs.push(q); }
      }
    }
  },
  tickBio(dt, w) {
    // Smoothly raise/lower every NPC's biometric arm at a steady rate (no snapping or jitter)
    for (const p of this.all) {
      if (p.bioArm || p.bioScan) {
        const tgt = p.bioScan ? 1 : 0, cur = p.bioArm || 0;
        p.bioArm = cl(cur + cl(tgt - cur, -dt * 2.8, dt * 2.8), 0, 1);
        if (!tgt && p.bioArm < .004) p.bioArm = 0;
      }
      if (!p.bioAt) p.bioScan = 0;
    }
    for (const m of this.bio) {
      m.q = m.q.filter(p => !p.off && p.bioAt === m);
      if (!m.q.length) continue;
      const head = m.q[0];
      const d = hypot(head.x - m.sx, head.v - m.sv);
      if (head.f === 0 && !this.busy(head) && !head.path && !head.job) {
        head.bioStuck = (head.bioStuck || 0) + dt;
        if (head.bioStuck > 10 && d < 1.35) {
          this.bioBeep(m.x, m.v, true);
          if (typeof Bio !== 'undefined') Bio.npcOk?.(m.o);
          head.bioStuck = 0; head.bioShowLoad = false; head.path = null; head.job = null;
          this.bioFree(head);
          if (head.legs) head.legs = head.legs.filter(l => l[4] !== 'bio');
          this.advanceBioQueue(m);
          continue;
        } else if (head.bioStuck > 14 && !head.bioRetried) {
          // One clean re-route attempt straight to the scanner before giving up
          head.bioRetried = true; head.bioStuck = 6;
          head.job = Own.route(head.x, head.v, m.sx, m.sv, {f: 0}); this.jobs.push(head);
          continue;
        } else if (head.bioStuck > 14) {
          head.bioStuck = 0; head.bioRetried = false; head.path = null; head.job = null;
          this.bioFree(head);
          if (head.legs) head.legs = head.legs.filter(l => l[4] !== 'bio');
          this.advanceBioQueue(m);
          continue;
        }
      } else {
        head.bioStuck = 0;
      }
      if (head.f === 0 && d < .78 && !this.busy(head) && !head.path) {
        head.bioT = (head.bioT || 0) + dt;
        head.to = m.h;
        // Hysteresis so minor turns near the scanner never toggle the arm on/off
        const facing = abs(ang(m.h - head.h)) < (head.bioScan ? .55 : .36);
        // 35% chance to fail on first try (55% if there's a queue behind them)
        const failAt = .95;
        const retrying = head.bioFailed && head.bioT > failAt + .35 && head.bioT < failAt + 1.45;
        head.bioScan = facing && !retrying ? 1 : 0;
        if (typeof Bio !== 'undefined' && facing && !retrying && !head.bioShowLoad) {
          head.bioShowLoad = true;
          Bio.npcScan?.(m.o);
        }
        if (!head.bioFailed && head.bioT > failAt && head.bioT - dt <= failAt) {
          const chance = m.q.length >= 2 ? .55 : .35;
          if (random() < chance) {
            head.bioFailed = true; head.bioShowLoad = false; head.bioNeed = head.bioT + 3.0 + random() * 1.8;
            this.bioBeep(m.x, m.v, false);
            if (typeof Bio !== 'undefined') Bio.npcFail?.(m.o);
            if (!this.now && !this.lines.length && !this.with && hypot(w.x - m.x, w.v - m.v) < 10 && abs(w.y - head.y) < 1.5) {
              this.say([head.name, Talk.bioFail[floor(random() * Talk.bioFail.length)]]);
            }
          }
        }
        // Person waiting behind sometimes complains too
        if (m.q.length >= 2 && head.bioFailed && !head.bioWaitSaid && head.bioT > failAt + 1.6) {
          head.bioWaitSaid = true;
          const behind = m.q[1];
          if (!this.now && !this.lines.length && !this.with && random() < .65 && hypot(w.x - m.x, w.v - m.v) < 10 && abs(w.y - behind.y) < 1.5) {
            this.say([behind.name, Talk.bioWait[floor(random() * Talk.bioWait.length)]]);
          }
        }
        if (head.bioT >= head.bioNeed) {
          this.bioBeep(m.x, m.v, true);
          if (typeof Bio !== 'undefined') Bio.npcOk?.(m.o);
          head.bioStuck = 0; head.bioRetried = false; head.bioShowLoad = false; head.path = null; head.job = null;
          this.bioFree(head);
          if (head.legs) head.legs = head.legs.filter(l => l[4] !== 'bio');
          if (head.legs?.length && !head.legs[0].length) head.legs.shift();
          this.advanceBioQueue(m);
        }
      } else {
        head.bioScan = 0;
        head.bioShowLoad = false;
      }
      // Waiting people stay in line facing forward until it's their turn — never drop them from the queue
      for (let i = 1; i < m.q.length; i++) {
        const p = m.q[i];
        p.bioScan = 0;
        if (p.f === 0 && !this.busy(p) && !p.path) p.to = atan2(m.sx - p.x, m.sv - p.v);
      }
    }
  },
  jitter(pts, s = 1.15, keepLast = false) {
    return pts.map(([x, v], i) => {
      if (keepLast && i === pts.length - 1) return [x, v];
      for (let t = 0; t < 6; t++) {
        const nx = x + (random() - .5) * 2 * s, nv = v + (random() - .5) * 2 * s;
        if (Own.onRoad(nx, nv) && !Own.place.hit(nx, nv, .30, 0)) return [nx, nv];
      }
      return [x, v];
    });
  },
  LATE_DINNER: {Dipu: 1380, Rana: 1410}, /* the canteen (mess.js) */ FIRE: [-51.5, 2.8], OPEN: 570, CLOSE: 1080,
  /** Who there is: how they look, and from when on they are where. */
  CAST: [
    {id: 'Joy', g: 1, look: {hair: 'curly', skin: '#a8693e', c: '#c2542e', wear: 'shirt', legs: '#2c3448', tall: .4}, day: [[0, 'hostel'], [575, 'lobbyA'], [672, 'sw'], [780, 'lunchA'], [826, 'sw'], [936, 'tea'], [955, 'sw'], [1080.12, 'hostel'], [1114, 'fire1'], [1428, 'hostel']], home: 'sw'},
    {id: 'Mampi', g: 1, look: {she: true, hair: 'plait', skin: '#c08a5c', c: '#2f7f7a', c2: '#e7c25a', wear: 'kurta', tall: .3}, day: [[0, ''], [580, 'lobbyB'], [672, 'nw'], [780, 'lunchB'], [827, 'nw'], [936, 'tea2'], [955, 'nw'], [1080.18, '']], home: 'nw'},
    {id: 'Bikram', g: 1, look: {hair: 'short', skin: '#a8693e', c: '#6f7a3c', wear: 'shirt', legs: '#3a3a3e', tall: .7}, day: [[0, 'hostel'], [585, 'lobbyC'], [672, 'front'], [780, 'lunchC'], [828, 'front'], [1080.28, 'hostel'], [1116, 'fire2'], [1428.05, 'hostel']], home: 'front'},
    {id: 'Pintu', look: Photos.PINTU_LOOK, day: [[0, ''], [577, 'ne'], [780, 'gfCall'], [826, 'ne'], [995, 'pitch'], [1025, 'ne'], [1035, 'badmPintu'], [1085, '']]}, // pintu-talk.js
    {id: 'Rupa', look: {she: true, hair: 'bun', skin: '#c8935f', c: '#8c2f52', c2: '#e2b04a', wear: 'saree', tall: .35}, pass: true, day: [[0, ''], [568, 'desk'], [782, 'lunchD'], [824, 'desk'], [1080.22, '']]},
    {id: 'Tuli', look: {she: true, hair: 'long', skin: '#b87f52', c: '#6b4a8c', c2: '#d8c9e6', wear: 'kurta', tall: .45}, day: [[0, ''], [592, 'sofa'], [1080.25, '']]},
    {id: 'Hradhe', look: {hair: 'short', skin: '#b67d50', c: '#2e7d6e', wear: 'shirt', legs: '#2c4670', shoes: 'sport', tuck: true, roundGlasses: true, wide: 1.16, chubby: true, tall: -.35}, pass: true, day: [[0, ''], [582, 'langOffice'], [665, 'sofa2'], [700, 'langOffice'], [785, 'lunchE'], [825, 'langOffice'], [935, 'sofa2'], [975, 'langOffice'], [1080.24, '']]},
    {id: 'Mr. Saha', look: {hair: 'bald', grey: true, skin: '#a8693e', c: '#8a7a55', wear: 'kurta', tall: .3, wide: 1.42, belly: true}, day: [[0, 'books']]},
    {id: 'Dipu', g: 2, look: {hair: 'short', skin: '#9c6238', c: '#d8a62c', wear: 'shirt', legs: '#23304a', tall: .8}, day: [[0, 'hostel'], [385, 'badmDipu'], [555, 'hostel'], [570, 'bikeA'], [845, 'class1'], [900, 'bikeA'], [960, 'badmDipu'], [1118, 'fire3'], [1380, 'hostel']]},
    {id: 'Rana', g: 2, look: {hair: 'curly', skin: '#8f5a34', c: '#3b3f46', wear: 'shirt', legs: '#6a5a40', tall: .6}, day: [[0, 'hostel'], [574, 'bikeB'], [840, 'hostel'], [1115, 'fire4'], [1410, 'hostel']]},
    {id: 'FireStu1', name: 'Student', like: 'bonfirePhone', phoneWatch: true, look: {hair: 'short', skin: '#b4784a', c: '#2e6a7c', wear: 'shirt', legs: '#2b3242', tall: .52}, day: [[0, 'hostel'], [1113, 'fire5'], [1422, 'hostel']]},
    {id: 'FireStu2', name: 'Student', like: 'bonfirePhone', phoneWatch: true, look: {she: true, hair: 'plait', skin: '#c48d60', c: '#9e4c3f', c2: '#e2cba4', wear: 'kurta', tall: .38}, day: [[0, 'hostel'], [1120, 'fire6'], [1422.05, 'hostel']]},
    {id: 'Guard', look: Photos.GUARD_LOOK, day: [[0, 'gate']]},
    {id: 'Hostel guard', look: {hair: 'bald', skin: '#8f5a34', c: '#5d6a4a', wear: 'shirt', legs: '#2c3226', wide: 1.12, tall: .5}, day: [[0, 'porter']]},
    {id: 'Sweeper', look: {hair: 'scarf', she: true, skin: '#8a5632', c: '#b0573a', c2: '#e0a04a', wear: 'saree', tall: .2}, day: [[0, ''], [400, 'sweep0'], [1062, '']]},
    {id: 'Boss', name: 'Boss', g: 3, look: {hair: 'spiky', skin: '#d0a071', c: '#8b8f95', wear: 'coat', shirt: '#f3f4f2', tie: '#2b5fa8', legs: '#4a4d53', glasses: true, tall: .55}, day: [[0, ''], [588, 'boss'], [690, 'head'], [750, 'boss'], [900, 'head'], [962, 'boss'], [1079, 'bossPorch'], [1088, '']]},
    {id: 'Assistant', g: 3, look: {she: true, hair: 'bun', skin: '#c08a5c', c: '#3a4a5c', wear: 'kurta', c2: '#d9dde2', tall: .5}, pass: true, day: [[0, ''], [586, 'beside'], [690, 'tableA'], [750, 'beside'], [900, 'tableA'], [962, 'beside'], [1079, 'bossAid'], [1088.5, '']]},
    {id: 'Officer', g: 3, look: {hair: 'short', grey: true, skin: '#b87a4c', c: '#2f4a63', wear: 'coat', legs: '#23262b'}, pass: true, day: [[0, ''], [584, 'office2'], [690, 'tableB'], [752, 'office2'], [900, 'tableB'], [963, 'office2'], [1079.2, 'bossGuest'], [1080.55, '']]},
    {id: 'Officer 2', name: 'Officer', g: 3, look: {hair: 'bald', skin: '#a8693e', c: '#6d6250', wear: 'shirt', beard: true, legs: '#2a2c30'}, pass: true, day: [[0, ''], [590, 'office1'], [690, 'tableC'], [751, 'office1'], [900, 'tableC'], [964, 'office1'], [1080.35, '']]},
    {id: 'Officer 3', name: 'Officer', g: 3, look: {she: true, hair: 'long', skin: '#c8935f', c: '#7a3d4c', c2: '#d6b98a', wear: 'saree'}, pass: true, day: [[0, ''], [589, 'office3'], [690, 'tableD'], [753, 'office3'], [900, 'tableD'], [961, 'office3'], [1080.35, '']]},
    {id: 'Woman', look: {she: true, hair: 'bun', skin: '#9c6238', c: '#c2257a', c2: '#e28ab4', wear: 'saree', grey: true, tall: .1}, stroll: [[-52, -69.4], [-8, -68.2]], day: [[0, ''], [370, 'street'], [1035, '']]},
    {id: 'Sage', name: 'Old man', look: {hair: 'short', grey: true, skin: '#8a684e', c: '#8a684e', c2: '#8a684e', belly: true, legs: '#b84f0f', tall: .5}, day: [[0, 'sage']]},
  ],
  pintuBlind() { return typeof Endings !== 'undefined' && Endings.isPintuTaken(); },
  luck: n => { const q = Math.sin(n * 127.1 + 11.7) * 43758.5453; return q - floor(q); },
  SWIVEL: new Set(['officechair', 'redchair', 'confchair']),
  chairAt(x, v, f) { let best = null, least = .45; for (const o of Own.L.objects) if (o.f === f && this.SWIVEL.has(o.m)) { const d = hypot(o.x - x, o.v - v); if (d < least) { least = d; best = o; } } return best; },
  start() {
    if (this.ready) return; this.ready = true; Trap.find(); Hostel.settle(); const L = Own.L, P = Own.place;
    if (typeof Lore !== 'undefined' && Lore.MINE === 'poster') { this.AT.myCabin = [-9.82, 5.73, 90, 0, 1]; this.AT.ne = [-8.08, 3.18, -90, 0, 1]; this.AT.deskWatch = [-10.95, 5.05, 75, 0]; } this.all = this.CAST.map((c, i) => ({...c, n: i, name: c.name || c.id, x: 0, v: 0, y: 0, f: 0, h: 0, eye: 0, chair: null, go: 0, gait: 0, at: undefined, path: null, off: true, kind: 'person', day: c.day.map(([m, p]) => [m ? m + (m >= 1075 && m <= 1090 ? +(random() - .5) * .60 : round((random() - .5) * 8)) : 0, p])})); for (const p of this.all) this.by[p.id] = p;
    this.busAt = 585 + random() * 15; const taken = (x, v, f) => Object.values(this.AT).some(q => (q[3] || 0) === f && hypot(q[0] - x, q[1] - v) < .5) || Lore.SEAT.some(q => !f && hypot(q[0] - x, q[1] - v) < .5) || L.objects.some(o => o.m === 'sitting' && o.f === f && hypot(o.x - x, o.v - v) < .4);
    this.extras = L.objects.filter(o => o.m === 'officechair' && o.x < 16 && o.f < 3 && !taken(o.x, o.v, o.f)).filter(() => random() < .7).map((o, i) => ({name: 'Colleague', x: o.x, v: o.v, f: o.f, y: P.ys[o.f] + upAt(L, o.f, o.x, o.v), h: o.r * RAD, eye: 0, chair: o, look: Photos.someone(200 + i * 7 + floor(random() * 5)), pass: true, sit: true, go: 0, gait: 0, plain: 1 + i, kind: 'person'}));
    // The laboratories and the reading tables of the Library: before every machine, on every stool, or nobody, and in some rooms more than in others
    { const bench = L.objects.filter(o => /table|bench|desk|counter/.test(o.m) && o.x > 30), full = {}, lab = o => o.x > 30 && o.x < 100 && /^(officechair|stool)$/.test(o.m), read = o => o.m === 'visitorchair' && !o.f && o.x > 5 && o.x < 16 && o.v > 5; L.objects.filter(o => (lab(o) || read(o)) && !taken(o.x, o.v, o.f)).forEach((o, i) => {
      const room = `${o.f}|${Math.round(o.x / 9)}|${Math.round(o.v / 8)}`, q = full[room] ??= .42 + .42 * random(); if (random() > (lab(o) ? q : .4)) return; let h = o.r * RAD; if (o.m === 'stool') { const b = bench.filter(b => b.f === o.f).map(b => [hypot(b.x - o.x, b.v - o.v), b]).sort((a, z) => a[0] - z[0])[0]; if (b && b[0] < 2.6) h = atan2(b[1].x - o.x, b[1].v - o.v); }
      const w = Photos.someone(1500 + i * 7 + floor(random() * 6)); this.extras.push({name: 'Student', like: lab(o) ? 'student' : 'reader', x: o.x, v: o.v, f: o.f, y: P.ys[o.f] + upAt(L, o.f, o.x, o.v), h, eye: 0, chair: this.SWIVEL.has(o.m) ? o : null, look: {...w, grey: false, hair: w.hair === 'bald' ? 'short' : w.hair, wear: w.wear === 'saree' ? 'kurta' : w.wear === 'coat' ? 'shirt' : w.wear}, sit: true, go: 0, gait: 0, plain: 2000 + i, kind: 'person'}); }); }
    for (const p of this.extras) Object.assign(p, {in_: 586 + 24 * random(), out: 1040 + 34 * random(), stays: random() < .34, on: undefined});
    // Whoever was put into the campus as a thing, sitting or standing: drawn like everybody else and just as talkative. The walkers to and fro are moved in main.js
    const young = (q, work) => work ? q : {...q, grey: false, hair: q.hair === 'bald' ? 'short' : q.hair, wear: q.wear === 'saree' ? 'kurta' : q.wear === 'coat' ? 'shirt' : q.wear}, who = (x, f, i, c, out) => { const read = !f && x > 8 && x < 16 && !out, work = !out && !read; return {name: work ? 'Colleague' : 'Student', like: work ? '' : read ? 'reader' : 'student', pass: work, plain: 500 + i, look: {...young(Photos.someone(500 + i * 11 + floor(random() * 7)), work), ...(c && c !== '#e4e6e8' ? {c} : null)}, gait: 0, go: 0, eye: 0, kind: 'person'}; };
    const old = L.objects.filter(o => o.m === 'person' || o.m === 'sitting'); this.olds = old.filter(o => o.m === 'person' || !Object.values(this.AT).some(q => (q[3] || 0) === o.f && hypot(q[0] - o.x, q[1] - o.v) < .5)).map((o, i) => ({...who(o.x, o.f, i, o.c, o.m === 'person'), x: o.x, v: o.v, f: o.f, y: P.ys[o.f] + upAt(L, o.f, o.x, o.v), h: o.r * RAD, sit: o.m === 'sitting', chair: o.m === 'sitting' ? this.chairAt(o.x, o.v, o.f) : null, out: o.m === 'person'})); this.stood = old.map(o => o.id); P.folk.forEach((p, i) => Object.assign(p, {...who(p.x, p.f, 60 + i, null, true), gait: p.gait, go: p.go}));
    // Benches that stand together make a class
    const d = L.objects.filter(o => o.m === 'schooldesk' && o.x > 30), left = new Set(d); this.classes = []; for (const o of d) { if (!left.has(o)) continue; const k = [], todo = [o]; left.delete(o); while (todo.length) { const a = todo.pop(); k.push(a); for (const b of [...left]) if (b.f === a.f && b.r === a.r && hypot(a.x - b.x, a.v - b.v) < 3.1) { left.delete(b); todo.push(b); } } if (k.length > 5) this.classes.push(this.klass(k, this.classes.length)); }
    // The bus (bus.js) and the bikes come and go with them
    this.ROAM.forEach((l, f) => l.forEach((q, i) => { this.AT[`roam${f}${i}`] = q; })); for (let i = 0; i < 8; i++) this.all.push({name: i % 3 ? 'Colleague' : 'Student', n: 100 + i, plain: 300 + i, roam: i < 5 ? 0 : 1, from: this.OPEN + 14 + i * 5, till_: this.CLOSE - 24 + i * 3, look: Photos.someone(900 + i * 13 + floor(random() * 9)), pass: i % 3 > 0, x: 0, v: 0, y: 0, f: 0, h: 0, go: 0, gait: 0, path: null, off: true, kind: 'person', day: []});
    this.all.push(...Bus.start()); this.initBio(); this.initDogs(); Rides.start();
    const bPace = new Map();
    for (const p of this.all) {
      if (p.bunchId) {
        let bp = bPace.get(p.bunchId);
        if (bp === undefined) { bp = .90 + random() * .16; bPace.set(p.bunchId, bp); }
        p.pace = bp + (random() - .5) * .06;
      } else p.pace = .86 + random() * .30;
    }
    if (Own.scene) Own.scene.sunAt = [1e9, 0];
  },
  /** Roaming campus dogs (daytime only; hidden completely at midnight). How they look and are stroked: pet.js. */
  dogs: [], dogIds: [],
  initDogs() {
    const stat = Own.L.objects.filter(o => o.m === 'dog');
    this.dogIds = stat.map(o => o.id);
    for (const q of new Set([...Own.place.cells.values()].flat())) if (this.dogIds.includes(q.id)) q.off = true;
    const routes = [
      {name: 'Hey', c: '#2b2a2a', loop: [[9.6, -57.4], [6.8, -50.3], [14.5, -48], [12, -38], [5.5, -36], [3.5, -49]]},
      {name: 'Dog', c: '#8a6a44', loop: [[-54.6, -69.8], [-38, -69], [-20, -67], [-34, -71], [-50, -70.5]]},
      {name: 'Dog', c: '#a87a4c', loop: [[11.8, -27], [14.2, -35], [21.4, -36.4], [17.6, -42], [11.8, -32], [7.8, -17]]},
    ];
    this.dogs = routes.map((rt, i) => {
      const o = stat[i];
      const [sx, sv] = o ? [o.x, o.v] : rt.loop[0];
      return {
        name: rt.name, c: o?.c || rt.c, loop: rt.loop, i: 1 % rt.loop.length,
        x: sx, v: sv, y: Own.place.ground(sx, sv, .2), h: (o?.r ?? 70) * RAD,
        pace: .78 + i * .12, gait: i * 1.4, wag: i * 2.1, wait: 0, sniff: 0, happy: 0, go: 0,
      };
    });
  },
  dogsOn(m = Sky.shown()) { return this.here && !Haunt.on && m >= 360 && m < 1320; },
  tickDogs(dt, w, m) {
    if (!this.dogsOn(m)) return;
    for (const d of this.dogs) {
      d.happy = max(0, d.happy - dt);
      const dw = hypot(w.x - d.x, w.v - d.v), near = !w.f && dw < 6.5;
      d.wag += dt * (d.happy > 0 ? 15 : near ? 9 : 4.2);
      if (d.wait > 0) {
        d.wait -= dt;
        d.go += -d.go * min(1, dt * 6);
        if (near && d.sniff <= 0) {
          const to = atan2(w.x - d.x, w.v - d.v);
          d.h = ang(d.h + cl(ang(to - d.h), -2.2 * dt, 2.2 * dt));
        }
        continue;
      }
      const [tx, tv] = d.loop[d.i], dx = tx - d.x, dv = tv - d.v, dist = hypot(dx, dv);
      if (dist < .75) {
        d.i = (d.i + 1) % d.loop.length;
        if (random() < .6) { d.wait = 2.8 + random() * 4.8; d.sniff = random() < .65 ? 1 : 0; }
        continue;
      }
      const to = atan2(dx, dv);
      d.h = ang(d.h + cl(ang(to - d.h), -2.4 * dt, 2.4 * dt));
      const spd = d.pace * (near && dw < 2.1 ? .35 : 1);
      const nx = d.x + sin(d.h) * spd * dt, nv = d.v + cos(d.h) * spd * dt;
      if (!Own.place.hit(nx, nv, .22, d.y)) { d.x = nx; d.v = nv; }
      else { d.i = (d.i + 1) % d.loop.length; d.wait = 1.2; d.sniff = 0; }
      d.gait += spd * dt;
      d.go += (spd - d.go) * min(1, dt * 6);
      d.y += (Own.place.ground(d.x, d.v, d.y + .2) - d.y) * min(1, dt * 8);
    }
  },
  drawDogs(r, w) {
    if (!this.dogsOn()) return;
    r.rise = 0;
    for (const d of this.dogs) {
      if (hypot(d.x - w.x, d.v - w.v) > 95) continue;
      this.drawDog(r, d);
    }
  },
  klass(desks, n) {
    const o = desks[0], h = o.r * RAD, s = sin(h), c = cos(h), P = Own.place, y = P.ys[o.f] + upAt(Own.L, o.f, o.x, o.v), pupils = []; desks.forEach((q, i) => { const w = (q.s?.[0] || 1) * .3; for (const k of [-1, 1]) if (random() < .72) pupils.push({x: q.x + c * k * w - s * .3, v: q.v - s * k * w - c * .3, y, f: o.f, h, look: Photos.someone(400 + n * 90 + i * 2 + (k > 0 ? 1 : 0)), sit: true}); });
    const on = q => q.x * s + q.v * c, far = max(...desks.map(on)), mx = desks.reduce((a, q) => a + q.x, 0) / desks.length, mv = desks.reduce((a, q) => a + q.v, 0) / desks.length, m = mx * s + mv * c; let t = null; for (let d = 2.6; d > .9 && !t; d -= .15) { const x = mx + s * (far - m + d), v = mv + c * (far - m + d); if (!P.hit(x, v, .3, y)) t = {name: 'Teacher', x, v, y, f: o.f, h: h + PI, look: Photos.someone(700 + n * 3), go: 0, gait: 0, pass: true, kind: 'person', teaches: true}; }
    return {n, f: o.f, x: mx, v: mv, key: [o.x, o.v], pupils, t, seen: 0};
  },
  inClass(k, m) { return (m > 600 && m < 780 || m > 825 && m < 1050) && this.luck(k.n * 3.1 + floor(m / 60)) < .85; },
  /** Who sits at which desk just now. They come and go one by one, and never before the player's eyes. */
  seats(w, m) {
    const near = (p, d) => { if (p.f !== w.f) return false; const dx = p.x - w.x, dv = p.v - w.v, l = hypot(dx, dv); return l < 4 || l < d && dx * sin(w.h) + dv * cos(w.h) > l * .1; }, set = (p, to, d) => { if (p.on !== to && (p.on === undefined || m < 540 || m > 1082 || !near(p, d))) p.on = to; };
    for (const p of this.extras) set(p, m > p.in_ && m < p.out && (p.stays || m < 778 || m > 826), 26); for (const k of this.classes) { set(k, this.inClass(k, m), 30); for (const [i, p] of k.pupils.entries()) { const some = this.luck(k.n * 7.7 + i * 1.9 + floor(m / 60)) < .2 && m > 592 && m < 1064; /* between two lessons a few stay where they are */ set(p, k.on || some, 26); } }
  },
  works(m = Sky.shown()) { return m > 596 && m < 778 || m > 830 && m < 1062; },
  /** What isn't there at this hour: hides it in the picture, and nobody bumps into it. */
  gone(o) { return Haunt.person(o) || this.absent.has(o.id); }, absent: new Set(), stood: [], olds: [],
  get hide() { return Haunt.on && Own.on ? Haunt.person : !this.ready ? null : this.empty ? o => this.gone(o) : this.absent.size ? o => this.absent.has(o.id) : null; },
  /** The girls have a house of their own. */
  bedOf(p, k) { return k === 'hostel' && p.look?.she && this.AT.hostelG ? 'hostelG' : k; },
  spot(k) { const q = this.AT[k], f = q[3] || 0, P = Own.place; return {x: q[0], v: q[1], h: q[2] * RAD, f, sit: !!q[4], y: k === 'sage' ? landAt(Own.L, -12, 93.7) + .85 /* on the brick ring, his back against the tree */ : P.ground(q[0], q[1], P.ys[f] + .1)}; },
  wants(p, m) {
    if (p.id === 'Sage') return this.pintuBlind() ? 'sage' : '';
    if (p.id === 'Woman' && Fortune.left) return '';
    if (p.sent) return p.sent;
    if (p.bossGone) return '';
    if (p.bossLeave) return 'bossBoard';
    if (p.id === 'Pintu' && this.pintuBlind()) {
      let q = ''; for (const [t, k] of [[0, ''], [540, 'porch'], [1040, 'desk'], [1085, '']]) if (t <= m) q = k;
      return q;
    }
    // Cricket is his: he goes when it begins and stays until the last ball (the owner: "he should always stay")
    if (p.id === 'Pintu' && !this.pintuBlind() && typeof Pintu !== 'undefined' && typeof Cricket !== 'undefined' && m >= Pintu.cricketAt && m < Cricket.hours[1] && (Pintu.cricketGone || m >= 992)) return 'pitch';
    if (p.roam !== undefined) return this.drift(p, m);
    let q = ''; for (const [t, k] of p.day) if (t <= m) q = k; return q;
  },
  /** Covered sheds and lobbies where outdoor people huddle together during rain. */
  SHEDS: [
    {id: 'adminPorch', f: 0, mid: [1.6, -4.9], slots: [[-1.5, -5.2], [.2, -6.2], [1.9, -5.6], [3.4, -4.8], [4.9, -5.6], [5.8, -4.2], [-1.8, -3.7], [1.4, -3.8]]},
    {id: 'adminLobby', f: 0, mid: [.0, 5.1], slots: [[-1.8, 4.6], [.2, 4.8], [2.0, 4.4], [-.9, 5.7], [1.4, 5.6], [-2.4, 5.9]]},
    {id: 'acadLobby', f: 0, mid: [73.3, -10.0], slots: [[71.6, -10.8], [73.4, -11.4], [74.9, -10.4], [72.2, -8.8], [74.4, -8.6]]},
    {id: 'workshop', f: 0, mid: [19.0, 55.9], slots: [[17.6, 55.9], [19.1, 55.8], [20.5, 55.9]]},
  ],
  OUTDOOR_SPOTS: new Set(['lunchA', 'lunchB', 'lunchC', 'lunchD', 'lunchE', 'pitch', 'bikeA', 'bikeB', 'porch', 'bossPorch', 'bossAid', 'bossGuest', 'gfCall', 'class1', 'badmDipu', 'badmPintu', 'street', 'street2', 'sweep0', 'fire1', 'fire2', 'fire3', 'fire4', 'fire5', 'fire6']),
  RAIN_SHOUTS: ['Rain! Get under the porch!', 'Rain! Pack up!', 'Come on, inside!', 'Oh no, rain! Run under the shed!'],
  RAIN_CHATTER: ['The weather was so nice.', 'Chai time honestly.', 'Hope it stops before five.', 'Good thing I made it under the shed.', 'Wait kar lo, it’ll slow down.', 'My shoes are gone today.', 'No way I’m playing in this.', 'Smells nice though.'],
  RAIN_REFUSE: {
    any: ['Are you mad? In this rain?', 'Do you want to get wet?', 'Look at the sky bro. Wait till it stops.', 'All mud outside right now. Bad idea.'],
    badminton: ['The racket will be ruined. Wait under the shed.', 'Shuttle will drop like a stone in this rain.'],
    volleyball: ['Slip once on wet grass and done. Wait it out.', 'The ball gets heavy in the rain. No fun.'],
  },
  RAIN_REPLIES: {
    push: ['No chance. Come and stand under the porch.', 'Tu ja, I’m not coming in this rain.', 'No, no. You go and get fever.'],
    wait: ['Me too. Now one hot tea is needed.', 'Good. It’ll stop in some time.', 'Good. Ten minutes more.'],
    tea: ['Now you said something nice.', 'Today’s first good idea.', 'Let’s go! And pakora with it.'],
  },
  rainOn: false, rainChatIn: 10,
  isOutdoorSpot(k) { return !!k && (this.OUTDOOR_SPOTS.has(k) || /^roam1/.test(k)); },
  pickShed(p) {
    const taken = new Set();
    for (const o of this.all) if (o !== p && o.rainKey) taken.add(o.rainKey);
    const ranked = this.SHEDS.map(s => ({s, d: hypot(p.x - s.mid[0], p.v - s.mid[1])})).sort((a, b) => a.d - b.d);
    for (const {s} of ranked) {
      const free = s.slots.map((xy, i) => ({xy, key: s.id + ':' + i})).filter(it => !taken.has(it.key));
      if (free.length) {
        const pick = free[floor(random() * free.length)];
        return {shed: s, x: pick.xy[0], v: pick.xy[1], key: pick.key};
      }
    }
    const s = ranked[0].s, xy = s.slots[floor(random() * s.slots.length)];
    return {shed: s, x: xy[0], v: xy[1], key: s.id + ':x' + (p.n || 0)};
  },
  sendToShelter(p) {
    if (!p || p.off || p.riding || p.sit || p.washJob || p.bossLeave || p.bossGone || this.bossKicking) return;
    if (['Woman', 'Sage', 'Guard', 'Hostel guard', 'Hostel warden', 'Warden'].includes(p.id)) return;
    const slot = this.pickShed(p);
    p.rainFrom ||= p.at;
    p.rainSpot = slot;
    p.rainKey = slot.key;
    p.rainRun = true;
    p.rainWait = false;
    p.legs = []; p.path = null; p.job = null; p.pause = undefined; p.staringDesk = false; p.tailingMe = false;
    const h = ang(atan2(slot.shed.mid[0] - slot.x, slot.shed.mid[1] - slot.v) + (random() - .5) * .4);
    p.end = {x: slot.x, v: slot.v, y: Own.place.ground(slot.x, slot.v, .1), f: slot.shed.f, sit: false, off: false, h, k: ''};
    if ((p.f || 0) !== slot.shed.f) {
      const up = this.AT.up;
      p.legs.push([up[0], up[1], p.f || 0], [slot.x, slot.v, slot.shed.f, true]);
    } else {
      if (p.x > -24 && p.x < -10 && p.v > -8 && p.v < 4 && slot.shed.id === 'adminPorch') {
        p.legs.push([-9, -5.9, 0]);
      } else if (p.x < -20 && slot.shed.id === 'adminPorch') {
        p.legs.push([-22.2, -4.45, 0], [-9, -5.9, 0]);
      }
      p.legs.push([slot.x, slot.v, slot.shed.f]);
    }
    p.was = p.at;
  },
  clearRainNPC(p, m) {
    if (!p.rainSpot && !p.rainRun && !p.rainWait) return;
    p.rainSpot = null; p.rainKey = ''; p.rainRun = false; p.rainWait = false;
    const back = this.wants(p, m) || p.rainFrom;
    p.rainFrom = '';
    if (!p.off && !this.with?.g.includes(p)) {
      if (back !== undefined) this.send(p, back);
    }
  },
  OLDS_RAIN_SLOTS: [[.8, -4.4], [2.4, -3.5], [4.0, -4.5], [-.9, -5.6], [6.2, -3.5]],
  stepOldsRain(dt, w, due) {
    if (!this.olds?.length) return;
    let idx = 0;
    for (const o of this.olds) {
      if (!o.out || o.sit || (o.f || 0) !== 0) continue;
      o.rainHome ||= {x: o.x, v: o.v, h: o.h};
      if (o.rainHome.v < -58) { o.rainOff = this.rainOn; continue; } // off-campus roadside bystander ducks out of view in heavy rain
      o.rainOff = false;
      const slot = this.OLDS_RAIN_SLOTS[idx++ % this.OLDS_RAIN_SLOTS.length];
      if (due) {
        const tx = this.rainOn ? slot[0] : o.rainHome.x, tv = this.rainOn ? slot[1] : o.rainHome.v;
        o.x = tx; o.v = tv; o.y = Own.place.ground(tx, tv, .1); o.go = 0;
        o.h = this.rainOn ? atan2(1.6 - tx, -4.9 - tv) : o.rainHome.h;
        o.rainWait = this.rainOn;
        continue;
      }
      if (this.with?.p === o) { o.go += -o.go * min(1, dt * 8); continue; }
      const tx = this.rainOn ? slot[0] : o.rainHome.x, tv = this.rainOn ? slot[1] : o.rainHome.v;
      const dx = tx - o.x, dv = tv - o.v, d = hypot(dx, dv);
      if (d > .22) {
        const spd = this.rainOn ? 2.65 : 1.35;
        const to = atan2(dx, dv);
        o.h = ang(o.h + cl(ang(to - o.h), -5.2 * dt, 5.2 * dt));
        o.x += (dx / d) * min(d, spd * dt);
        o.v += (dv / d) * min(d, spd * dt);
        o.gait = (o.gait || 0) + spd * dt;
        o.go = (o.go || 0) + (min(1, spd / 1.4) - (o.go || 0)) * min(1, dt * 7);
        o.y = Own.place.ground(o.x, o.v, (o.y || 0) + .2);
        o.rainWait = false;
      } else {
        o.go += -o.go * min(1, dt * 7);
        o.rainWait = this.rainOn;
        const want = this.rainOn ? atan2(1.6 - o.x, -4.9 - o.v) : o.rainHome.h;
        o.h = ang(o.h + cl(ang(want - o.h), -2.4 * dt, 2.4 * dt));
      }
    }
  },
  tickRain(dt, w, m, due) {
    const r = typeof Weather !== 'undefined' ? (Weather.rain || 0) : 0;
    const nowOn = this.rainOn ? r >= .12 : r >= .25;
    if (due) {
      for (const p of this.all) { p.rainSpot = null; p.rainKey = ''; p.rainRun = false; p.rainWait = false; p.rainFrom = ''; }
    }
    if (nowOn && !this.rainOn) {
      this.rainOn = true;
      this.rainChatIn = 9 + random() * 6;
      const shout = this.RAIN_SHOUTS[floor(random() * this.RAIN_SHOUTS.length)];
      let shouted = false;
      if (typeof Badminton !== 'undefined' && Badminton.play) {
        const who = Badminton.play.partner || Badminton.play.opps?.[0];
        Badminton.endMatch('rain');
        if (who) { this.say([who.name, shout]); shouted = true; }
      }
      if (typeof Volleyball !== 'undefined' && Volleyball.play) {
        const who = Volleyball.play.mates?.[0] || Volleyball.play.opps?.[0];
        Volleyball.endMatch('rain');
        if (who && !shouted) { this.say([who.name, shout]); shouted = true; }
      }
      if (typeof Badminton !== 'undefined' && Badminton.inviteWalk) {
        const iw = Badminton.inviteWalk;
        Badminton.cancelInviteWalk(false);
        if (iw.p && !shouted && !this.with) { this.say([iw.p.name, shout]); shouted = true; }
      }
      if (!shouted && !this.with && !this.now && !this.lines.length && !Desk.on) {
        const near = this.all.find(p => !p.off && !p.sit && !Own.place.indoors(p.x, p.v, p.y) && hypot(p.x - w.x, p.v - w.v) < 18 && !['Woman', 'Sage', 'Guard', 'Hostel guard', 'Hostel warden', 'Warden'].includes(p.id));
        if (near) this.say([near.name, shout]);
      }
    } else if (!nowOn && this.rainOn) {
      this.rainOn = false;
      for (const p of this.all) this.clearRainNPC(p, m);
      if (typeof Badminton !== 'undefined') Badminton.onRainClear?.(m);
    }
    this.stepOldsRain(dt, w, due);
    if (!this.rainOn) return;
    for (const p of this.all) {
      if (p.off || p.riding || p.sit || p.washJob || p.bossLeave || p.bossGone || this.bossKicking) continue;
      if (['Woman', 'Sage', 'Guard', 'Hostel guard', 'Hostel warden', 'Warden'].includes(p.id)) continue;
      if (this.drag?.actor === p || (typeof Cricket !== 'undefined' && Cricket.isBusyWith(p)) || (typeof Badminton !== 'undefined' && Badminton.isBusyWith?.(p)) || (typeof Volleyball !== 'undefined' && Volleyball.isBusyWith?.(p))) continue;
      if (p.rainSpot) {
        if (!p.path && !p.job && !p.legs?.length) {
          if (hypot(p.x - p.rainSpot.x, p.v - p.rainSpot.v) < .9) {
            p.rainRun = false;
            p.rainWait = true;
            if (!this.with?.g.includes(p)) p.to = ang(atan2(p.rainSpot.shed.mid[0] - p.x, p.rainSpot.shed.mid[1] - p.v));
          } else {
            this.sendToShelter(p);
          }
        }
        continue;
      }
      const outside = !Own.place.indoors(p.x, p.v, p.y);
      const wantOut = this.isOutdoorSpot(this.wants(p, m));
      if (outside && (p.f || 0) === 0 && (wantOut || !p.legs?.length || this.isOutdoorSpot(p.at))) {
        this.sendToShelter(p);
      }
    }
    if (!this.with && !this.now && !this.lines.length && !Desk.on && (this.rainChatIn -= dt) <= 0) {
      this.rainChatIn = 16 + random() * 10;
      const nearby = this.all.filter(p => p.rainWait && !p.off && abs(p.y - w.y) < 1.5 && hypot(p.x - w.x, p.v - w.v) < 10.5);
      if (nearby.length) {
        const sp = nearby[floor(random() * nearby.length)];
        const line = this.RAIN_CHATTER[floor(random() * this.RAIN_CHATTER.length)];
        this.say([sp.name, line]);
      }
    }
  },
  /** Interactive refusal dialogue when the player asks to play a sport in the rain. */
  askRainPlay(p, sport = '') {
    const g = this.with; if (!g) return;
    const askLine = sport === 'volleyball' ? 'Volleyball?' : sport === 'badminton' ? 'Badminton?' : 'Let’s play?';
    const pool = [...this.RAIN_REFUSE.any, ...(this.RAIN_REFUSE[sport] || [])];
    const refusal = pool[floor(random() * pool.length)];
    const pick = l => l[floor(random() * l.length)];
    g.rainChoices = [
      {s: 'Only one small game?', do: () => { this.words(['Me', 'Only one small game?'], .25, [p.name, pick(this.RAIN_REPLIES.push)]); this.say(() => this.close()); }},
      {s: 'Okay, I’ll also wait.', do: () => { this.words(['Me', 'Okay, I’ll also wait.'], .25, [p.name, pick(this.RAIN_REPLIES.wait)]); this.say(() => this.close()); }},
      {s: 'Tea then?', do: () => { this.words(['Me', 'Tea then?'], .25, [p.name, pick(this.RAIN_REPLIES.tea)]); this.say(() => this.close()); }},
    ];
    this.words(['Me', askLine], .25, [p.name, refusal]);
  },
  /** Somewhere, a while, and on to somewhere else; nobody stands about outside or on the roof in the rain. */
  drift(p, m) {
    if (m < p.from || m > p.till_) return p.goal = ''; if (p.goal) { if (p.at !== p.goal || p.path || p.job || p.legs?.length) return p.goal; p.till ||= this.t + 4 + random() * 15; if (this.t < p.till) return p.goal; }
    p.till = 0; const wet = Weather.v[2] > .25, all = this.ROAM[p.roam].map((q, i) => [`roam${p.roam}${i}`, q]).filter(([k, q]) => k !== p.goal && !(wet && ((q[3] && q[1] < 0) || this.isOutdoorSpot(k))) && !this.all.some(o => o.goal === k)); return p.goal = all.length ? all[floor(random() * all.length)][0] : p.goal || '';
  },
  set(p, k) { this.bioFree(p); p.at = k; p.path = null; p.job = null; p.legs = null; p.go = 0; p.riding = false; p.fireLeave = false; p.off = !k || k === 'hostel' || k === 'within'; p.sit = false; p.chair = null; p.eye = 0; if (!p.off) { Object.assign(p, this.spot(k)); if (p.id === 'Sweeper' && k === 'sweep0') { const [sx, sv, sh] = this.SWEEP_SPOTS[floor(Sky.shown() / 15) % this.SWEEP_SPOTS.length]; Object.assign(p, {x: sx, v: sv, y: Own.place.ground(sx, sv, .1), f: 0, h: sh * RAD, sweepT: undefined, sweepNextH: sh * RAD, sweepPh: 0, sweeping: false}); } if (p.sit) p.chair = this.chairAt(p.x, p.v, p.f); if (p.stroll) { p.x = -40 + random() * 28; p.v = p.stroll[0][1]; } } },
  /** On their way: on foot (varied paths), biometric punch-in/out in the Admin Block lobby, lift where it's another floor, and car/bike when leaving/arriving. */
  send(p, k) {
    const out = !k, was = p.was ?? p.at;
    // Arriving by car/motorbike/scooter from off-campus
    if (p.off && !out && k !== 'hostel' && k !== 'within' && !p.riding && Rides.has(p) && (was === '' || was === undefined || !this.isAdminSpot(was)) && was !== 'hostel' && was !== 'within') {
      if (Rides.arrive(p, k)) return;
    }
    this.bioFree(p);
    const from = {x: p.x, v: p.v, f: p.f};
    const poolDriver = out && p.carpool && (!p.carpool.off || Rides.live.some(l => l.r === p.carpool.ride && l.mode === 'carpool'));
    const riderOut = out && (Rides.has(p) || poolDriver);
    const to = poolDriver ? {...Rides.spot(p.carpool), off: false} : riderOut ? {...Rides.spot(p), off: false} : out ? this.spot(p.bus ? 'bus' : p.n % 2 ? 'street' : 'street2') : this.spot(this.bedOf(p, k)), girl = this.bedOf(p, 'hostel') !== 'hostel', HW = girl ? this.GIRLS_WAYS : this.HOSTEL_WAYS, FW = girl ? this.FIRE_GIRLS_WAY : this.FIRE_HOSTEL_WAY;
    p.at = k; p.sit = false; p.chair = null; p.eye = 0; p.legs = []; p.path = null; p.job = null; p.pause = undefined;
    if (p.off) {
      const s = this.spot(p.was === 'hostel' || p.was === 'within' ? this.bedOf(p, p.was) : p.bus ? 'bus' : p.n % 2 ? 'street' : 'street2');
      Object.assign(p, {x: s.x, v: s.v, y: s.y, f: 0, off: false}); from.x = p.x; from.v = p.v; from.f = 0;
    }
    const adminIn = this.isAdminSpot(k) && (!was || was === 'hostel' || was === 'within' || was === 'bus' || p.riding);
    const adminOut = (out || k === 'hostel') && this.isAdminSpot(was);
    p.was = k;
    p.end = {...to, off: !riderOut && (out || k === 'hostel' || k === 'within'), k, ride: riderOut};
    const up = this.AT.up;
    const addBio = () => {
      const m = this.joinBio(p);
      if (m) {
        const [bx, bv] = this.bioSlot(m, m.q.indexOf(p));
        p.legs.push([bx, bv, 0, false, 'bio']);
      }
    };
    const addOutWay = (dst, isHostel) => {
      if (isHostel && from.f === 0) {
        const w = this.jitter(HW[(p.n + floor(random() * 2)) % HW.length], .6, true);
        for (const q of w) p.legs.push([q[0], q[1], 0]);
        return;
      }
      if (!riderOut) {
        let cfg;
        if (p.bunchId) {
          cfg = this.bunchWays.get(p.bunchId);
          if (!cfg) {
            cfg = {wayIdx: floor(random() * this.OUT_WAYS.length), pauses: random() < .45 ? 2 + random() * 2.4 : 0};
            this.bunchWays.set(p.bunchId, cfg);
          }
        } else {
          cfg = {wayIdx: (p.n + floor(random() * this.OUT_WAYS.length)) % this.OUT_WAYS.length, pauses: random() < .45 ? 2 + random() * 2.4 : 0};
        }
        const base = this.OUT_WAYS[cfg.wayIdx];
        const lat = p.bunchId ? (p.bunchSlot || 0) * .95 : ((p.n % 5) - 2) * .65;
        const pts = this.jitter(base, .75, true).map((q, i) => {
          if (i === base.length - 1) {
            const gx = 1.9 + ((p.n % 3) - 1) * .45, gv = q[1];
            return Own.onRoad(gx, gv) && !Own.place.hit(gx, gv, .30, 0) ? [gx, gv] : q;
          }
          if (!lat) return q;
          const n = base[min(i + 1, base.length - 1)], dx = n[0] - q[0], dv = n[1] - q[1], l = hypot(dx, dv) || 1;
          for (const k of [1, .5]) {
            const nx = q[0] - dv / l * lat * k, nv = q[1] + dx / l * lat * k;
            if (Own.onRoad(nx, nv) && !Own.place.hit(nx, nv, .30, 0)) return [nx, nv];
          }
          return q;
        });
        const outside = p.legs.length; // before that they're still inside, perhaps upstairs
        pts.forEach((q, i) => {
          p.legs.push([q[0], q[1], 0]);
          if (i === 0 && cfg.pauses > 0) p.legs.push([q[0], q[1], 0, false, 'wait', cfg.pauses]);
        });
        // Evening immersion stop: pet a campus dog, pause under a lamp, or look up at the moon
        if (out && Sky.shown() >= 1065 && !isHostel && random() < .60) {
          const canDog = this.dogsOn() && this.dogs.length > 0;
          const picks = canDog ? ['dog', 'lamp', 'moon'] : ['lamp', 'moon'];
          const act = picks[floor(random() * picks.length)];
          if (act === 'dog') {
            const d = this.dogs[random() < .65 ? 0 : min(2, this.dogs.length - 1)];
            if (d && d.x > -30 && d.x < 30 && d.v < -10 && d.v > -62) {
              let best = null, fallback = null;
              for (let k = 0; k < 8; k++) {
                const a = k * PI / 4, dx = d.x + cos(a) * .95, dv = d.v + sin(a) * .95;
                if (Own.place.hit(dx, dv, .28, 0)) continue;
                if (!fallback) fallback = [dx, dv];
                if (Own.onRoad(dx, dv)) { best = [dx, dv]; break; }
              }
              const spot = best || fallback;
              if (spot) p.legs.splice(outside, 0, [spot[0], spot[1], 0], [spot[0], spot[1], 0, false, 'act', 'dog', 4.5 + random() * 2, d]);
            }
          } else if (act === 'lamp') {
            const lm = this.LAMPS[floor(random() * this.LAMPS.length)];
            p.legs.splice(min(outside + 1, p.legs.length), 0, [lm.stand[0], lm.stand[1], 0], [lm.stand[0], lm.stand[1], 0, false, 'act', 'lamp', 7 + random() * 4, lm.look]);
          } else {
            const mn = this.MOON_SPOTS[floor(random() * this.MOON_SPOTS.length)];
            p.legs.splice(min(outside + 1, p.legs.length), 0, [mn[0], mn[1], 0], [mn[0], mn[1], 0, false, 'act', 'moon', 7 + random() * 4, null]);
          }
        }
      }
      p.legs.push([dst.x, dst.v, dst.f]);
    };
    const cabinOf = (x, v, f) => !f && x > -10.5 && x < -7.2 && v > 2.05 && v < 6.9 ? (v < 4.5 ? 's' : 'n') : '';
    const cabinDoor = c => c === 's' ? [-11.2, 3.9, 0] : [-11.2, 5.1, 0];
    const pushFloor0 = (tx, tv, tf) => {
      const fc = cabinOf(from.x, from.v, from.f), tc = cabinOf(tx, tv, tf);
      if (fc && fc !== tc) p.legs.push(cabinDoor(fc));
      if (tc && tc !== fc) p.legs.push(cabinDoor(tc));
      p.legs.push([tx, tv, tf]);
    };
    if (adminOut) {
      if (from.f !== 0) p.legs.push([up[0], up[1], from.f], [2.4, 8.8, 0, true]);
      else { const fc = cabinOf(from.x, from.v, 0); if (fc) p.legs.push(cabinDoor(fc)); }
      addBio();
      if (k === 'hostel') addOutWay(to, true);
      else if (riderOut) p.legs.push([to.x, to.v, 0]);
      else addOutWay(to, false);
    } else if (adminIn) {
      if (was === 'hostel') {
        const rev = this.jitter(HW[(p.n + floor(random() * 2)) % HW.length].slice().reverse(), .5);
        for (const q of rev.slice(1, -1)) p.legs.push([q[0], q[1], 0]);
      } else if (!p.bus && !p.riding && from.x < -10 && from.v < -40) {
        p.legs.push([-4, -38, 0], [0, -10, 0]);
      }
      addBio();
      if (to.f !== 0) p.legs.push([up[0], up[1], 0], [to.x, to.v, to.f, true]);
      else { const tc = cabinOf(to.x, to.v, 0); if (tc) p.legs.push(cabinDoor(tc)); p.legs.push([to.x, to.v, to.f]); }
    } else if (from.f !== to.f) {
      if (!from.f) { const fc = cabinOf(from.x, from.v, 0); if (fc) p.legs.push(cabinDoor(fc)); }
      p.legs.push([up[0], up[1], from.f], [to.x, to.v, to.f, true]);
    } else if (out && !riderOut && from.f === 0 && from.v > -50) {
      const fc = cabinOf(from.x, from.v, 0); if (fc) p.legs.push(cabinDoor(fc));
      addOutWay(to, false);
    } else if (was === 'hostel' && /^fire|badmDipu/.test(k || '')) {
      for (const q of FW.slice().reverse()) p.legs.push([q[0], q[1], 0]);
      p.legs.push([to.x, to.v, to.f]);
    } else if (k === 'hostel' && /^fire|badmDipu/.test(was || '')) {
      p.fireLeave = /^fire/.test(was || '');
      for (const q of FW) p.legs.push([q[0], q[1], 0]);
      p.legs.push([to.x, to.v, to.f]);
    } else if (!from.f && !to.f) {
      pushFloor0(to.x, to.v, to.f);
    } else {
      p.legs.push([to.x, to.v, to.f]);
    }
  },
  /** The nearest place beside [x, v] from which the lift can be reached on foot. */
  beside(x, v, f) {
    const k = `${f} ${x.toFixed(1)} ${v.toFixed(1)}`, up = this.AT.up, y = Own.place.ground(x, v, Own.place.ys[f] + .1);
    if (this.besides.has(k)) return this.besides.get(k);
    let to = null;
    for (const check of [true, false]) {
      for (let r = 0; r < 2 && !to; r += .25) {
        for (let i = 0; i < (r ? 12 : 1) && !to; i++) {
          const X = x + sin(i * PI / 6) * r, V = v + cos(i * PI / 6) * r;
          if (!Own.place.hit(X, V, .2, y) && (!check || Own.clearLine(x, v, X, V, y + 1.15, .08, .50)) && Own.walk(X, V, up[0], up[1], {f})) to = [X, V];
        }
      }
    }
    this.besides.set(k, to); return to;
  }, besides: new Map(),
  moveSweeper(p, dt, w) {
    if (p.path || p.job || p.legs?.length) { p.sweeping = false; return false; }
    if (this.with?.g.includes(p)) {
      p.sweeping = false;
      p.go += -p.go * min(1, dt * 7);
      if (w) p.h = ang(p.h + cl(ang(atan2(w.x - p.x, w.v - p.v) - p.h), -5.5 * dt, 5.5 * dt));
      return true;
    }
    if (p.sweepT === undefined) {
      p.sweepT = 10 + random() * 8;
      p.sweepBaseH = p.sweepNextH ?? p.h;
      p.sweepPh = random() * PI * 2;
      p.sweeping = true;
    }
    if (p.sweepT > 0) {
      p.sweeping = true;
      p.sweepT -= dt;
      p.go += -p.go * min(1, dt * 7);
      p.sweepPh = (p.sweepPh || 0) + dt * 2.35;
      const sw = Haunt.calm ? 0 : sin(p.sweepPh) + .18 * sin(p.sweepPh * 2);
      p.h = p.sweepBaseH + .14 * sw;
      return true;
    }
    const mid = this.SWEEP_SPOTS.filter(s => { const d = hypot(s[0] - p.x, s[1] - p.v); return d >= 5 && d <= 40; });
    const far = this.SWEEP_SPOTS.filter(s => hypot(s[0] - p.x, s[1] - p.v) > 2.5);
    const pool = mid.length ? mid : (far.length ? far : this.SWEEP_SPOTS);
    const [nx, nv, nh] = pool[floor(random() * pool.length)];
    p.sweeping = false;
    p.pace = 1.02;
    p.sweepNextH = nh * RAD;
    p.sweepT = undefined;
    p.legs = [[nx, nv, 0]];
    p.end = {x: nx, v: nv, y: Own.place.ground(nx, nv, .1), f: 0, h: nh * RAD, sit: false, off: false, k: 'sweep0'};
    return false;
  },
  BLIND_PINTU_SPOTS: [
    [-3.0, -9.0, 100, 'Keep straight. Main entrance ahead.'],
    [2.3, 4.2, 40, 'Admin lobby. Pillar on your right.'],
    [3.1, 4.9, -80, 'Clear ahead. Ten metres.'],
    [4.8, 8.9, -75, 'Turn left in three steps. Library ahead.'],
    [-5.7, 9.3, 95, 'Keep straight. Reception ahead.'],
  ],
  moveBlindPintu(p, dt, w) {
    if (p.sit || p.at !== 'porch') return false;
    if (this.with?.g.includes(p)) {
      p.bpScanK = max(0, (p.bpScanK || 0) - dt * 3);
      p.go += -p.go * min(1, dt * 7);
      if (w) p.h = ang(p.h + cl(ang(atan2(w.x - p.x, w.v - p.v) - p.h), -4.5 * dt, 4.5 * dt));
      return true;
    }
    if (p.path || p.job || p.legs?.length) {
      p.bpScanK = max(0, (p.bpScanK || 0) - dt * 3);
      if (p.go > .08 && w && w.f === 0 && hypot(w.x - p.x, w.v - p.v) < 9 && Voice.on && !App.quietly && Voice.ctx?.state === 'running') {
        const half = floor(p.gait / .72);
        if (p.bpTapHalf !== half) {
          p.bpTapHalf = half;
          const c = Voice.ctx, now = c.currentTime, o = c.createOscillator(), g = c.createGain();
          o.type = 'triangle'; o.frequency.setValueAtTime(1450 + random() * 250, now); o.frequency.exponentialRampToValueAtTime(620, now + .025);
          const v = .018 * cl(1 - hypot(w.x - p.x, w.v - p.v) / 9);
          g.gain.setValueAtTime(v, now); g.gain.exponentialRampToValueAtTime(.0004, now + .03);
          o.connect(g).connect(Voice.all || c.destination); o.start(now); o.stop(now + .035);
        }
      }
      return false;
    }
    if (p.bpScanT === undefined) {
      p.bpScanT = 2.6;
      p.bpScanCue = false;
      p.bpNext = p.bpNext ?? 0;
    }
    if (p.bpScanT > 0) {
      p.bpScanT -= dt;
      p.go += -p.go * min(1, dt * 7);
      p.bpScanK = min(1, (p.bpScanK || 0) + dt * 3.5);
      if (!p.bpScanCue && p.bpScanT < 2.2) {
        p.bpScanCue = true;
        const dist = w && w.f === 0 ? hypot(w.x - p.x, w.v - p.v) : 99;
        if (dist < 10 && Voice.on && !App.quietly && Voice.ctx?.state === 'running') {
          const c = Voice.ctx, now = c.currentTime, o = c.createOscillator(), g = c.createGain();
          const k = cl(1 - dist / 10);
          o.type = 'sine'; o.frequency.setValueAtTime(720, now); o.frequency.exponentialRampToValueAtTime(960, now + .09);
          g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(.026 * k, now + .012); g.gain.exponentialRampToValueAtTime(.0005, now + .14);
          o.connect(g).connect(Voice.all || c.destination); o.start(now); o.stop(now + .16);
        }
        if (dist < 3.6 && !this.with && !this.now && !this.lines.length) {
          const line = this.BLIND_PINTU_SPOTS[p.bpNext % this.BLIND_PINTU_SPOTS.length][3];
          this.say(['SmartQrNav', line]);
        }
      }
      return true;
    }
    p.bpScanK = max(0, (p.bpScanK || 0) - dt * 3);
    p.bpNext = ((p.bpNext ?? 0) + 1) % this.BLIND_PINTU_SPOTS.length;
    const [nx, nv, nh] = this.BLIND_PINTU_SPOTS[p.bpNext];
    p.pace = .72;
    p.bpScanT = undefined;
    p.legs = [[nx, nv, 0]];
    p.end = {x: nx, v: nv, y: Own.place.ground(nx, nv, .1), f: 0, h: nh * RAD, sit: false, off: false, k: 'porch'};
    return false;
  },
  move(p, dt, w) {
    if (p.id === 'Woman' && !p.off && !p.legs?.length) { Fortune.move(p, dt, w); return; }
    if (p.washJob && this.stepWashJob(p, dt)) return;
    if (p.id === 'Sweeper' && !p.off && !p.legs?.length && this.moveSweeper(p, dt, w)) return;
    if (p.id === 'Pintu' && this.pintuBlind() && !p.off && this.moveBlindPintu(p, dt, w)) return;
    if (!p.path && !p.job && p.legs?.length) {
      const leg = p.legs[0];
      if (leg[4] === 'act') {
        p.act = leg[5]; p.actTarget = leg[7];
        p.go += -p.go * min(1, dt * 7);
        const talking = this.with?.g.includes(p);
        if (!talking) p.pause = (p.pause ?? leg[6]) - dt;
        if (p.act === 'dog' && p.actTarget) {
          p.actTarget.happy = max(p.actTarget.happy || 0, 2.5);
          p.actTarget.wait = max(p.actTarget.wait || 0, 1.2);
          const want = talking ? atan2(w.x - p.x, w.v - p.v) : atan2(p.actTarget.x - p.x, p.actTarget.v - p.v);
          p.h = ang(p.h + cl(ang(want - p.h), -4 * dt, 4 * dt));
          if (!p.dogSaid && !this.now && !this.lines.length && !talking && hypot(w.x - p.x, w.v - p.v) < 8) {
            p.dogSaid = true;
            this.say([p.name, random() < .5 ? 'Good boy, Hey.' : 'See you tomorrow, buddy.']);
          }
        } else if (p.act === 'lamp' && p.actTarget) {
          const want = talking ? atan2(w.x - p.x, w.v - p.v) : atan2(p.actTarget[0] - p.x, p.actTarget[1] - p.v);
          p.h = ang(p.h + cl(ang(want - p.h), -3 * dt, 3 * dt));
        } else if (p.act === 'moon') {
          const want = talking ? atan2(w.x - p.x, w.v - p.v) : 2.35;
          p.h = ang(p.h + cl(ang(want - p.h), -2.5 * dt, 2.5 * dt));
        }
        if ((p.pause ?? 0) <= 0 && !talking) { p.act = ''; p.actTarget = null; p.pause = undefined; p.legs.shift(); }
        return;
      }
      if (leg[4] === 'wait') {
        p.pause = (p.pause ?? leg[5]) - dt;
        p.go += -p.go * min(1, dt * 7);
        const mate = this.all.find(q => q !== p && !q.off && q.f === p.f && hypot(q.x - p.x, q.v - p.v) < 3.6);
        const want = this.with?.g.includes(p) ? atan2(w.x - p.x, w.v - p.v) : mate ? atan2(mate.x - p.x, mate.v - p.v) : p.h;
        p.h = ang(p.h + cl(ang(want - p.h), -3.5 * dt, 3.5 * dt));
        if (p.pause <= 0) { p.pause = undefined; p.legs.shift(); }
        return;
      }
      const [x, v, f, lift] = leg; if (lift) { p.x = this.AT.up[0]; p.v = this.AT.up[1]; p.f = f; p.y = Own.place.ground(p.x, p.v, Own.ys[f] + .1); } p.job = Own.route(p.x, p.v, x, v, {f}); this.jobs.push(p); return;
    }
    // Clear orphaned biometric legs immediately so nobody pumps in place forever
    if (p.legs?.[0]?.[4] === 'bio' && (!p.bioAt || !p.bioAt.q.includes(p))) {
      p.legs.shift(); p.path = null; p.job = null; p.bioScan = 0; p.stuckT = 0;
      return;
    }
    // General movement watchdog: step clear and re-route instead of visibly teleporting in front of the player.
    // People queued at the biometric scanner wait their turn (tickBio manages the head NPC) so nobody skips punching.
    const onBio = p.legs?.[0]?.[4] === 'bio';
    if (p.legs?.length && !['wait', 'act'].includes(p.legs[0][4]) && !onBio && !this.busy(p)) {
      const movedD = p.lastPos ? hypot(p.x - p.lastPos[0], p.v - p.lastPos[1]) : 1;
      if (movedD > .12) { p.lastPos = [p.x, p.v]; p.stuckT = 0; p.reroutes = 0; }
      else {
        p.stuckT = (p.stuckT || 0) + dt;
        if (p.stuckT > 2.2) {
          p.stuckT = 0; p.lastPos = [p.x, p.v]; p.path = null; p.job = null;
          p.reroutes = (p.reroutes || 0) + 1;
          if (p.reroutes <= 2 && p.legs[0]) {
            // Try a tiny local side-step to a clear adjacent tile (never across walls), then re-route to the same target
            const [lx, lv, lf] = p.legs[0];
            if (p.f === lf) {
              for (const r of [.35, .65, .95]) {
                let moved = false;
                for (let k = 0; k < 8; k++) {
                  const a = k * PI / 4 + p.n * .7, nx = p.x + sin(a) * r, nv = p.v + cos(a) * r;
                  if (!Own.place.hit(nx, nv, .22, p.y) && Own.clearLine(p.x, p.v, nx, nv, p.y + 1.15, .08, .50)) {
                    p.x = nx; p.v = nv; moved = true; break;
                  }
                }
                if (moved) break;
              }
            }
            p.job = Own.route(p.x, p.v, lx, lv, {f: lf});
            this.jobs.push(p);
            return;
          }
          // Still blocked after re-routing: pick a different reachable destination instead of teleporting onto p.end
          p.reroutes = 0;
          const bad = p.end?.k;
          if (p.roam !== undefined && !p.washJob) {
            const pool = this.ROAM[p.roam];
            p.legs = []; p.end = null; p.goal = `roam${p.roam}${floor(random() * pool.length)}`; p.till = 0;
            this.send(p, p.goal);
            return;
          }
          if (p.id === 'Pintu' && !p.washJob) {
            const alt = ['lobbyB', 'lobbyA', 'tea', 'porch', 'ne'].filter(k => k !== bad && k !== p.at);
            const pick = alt[floor(random() * alt.length)] || 'lobbyA';
            p.legs = []; p.end = null; p.sent = pick;
            this.send(p, pick);
            return;
          }
          p.legs.shift();
          if (!p.legs.length && p.end) {
            const e = p.end;
            if (e.rideBoss) Rides.boardBoss();
            else if (e.ride) Rides.board(p);
            else if (p.f !== w.f || hypot(p.x - w.x, p.v - w.v) > 22) {
              Object.assign(p, {x: e.x, v: e.v, y: e.y, f: e.f, sit: e.sit, off: e.off, to: e.h, eye: 0, chair: e.sit ? this.chairAt(e.x, e.v, e.f) : null});
            } else {
              // Nearby and visible: stop cleanly where they are instead of snapping/teleporting
              p.end = null; p.go = 0; p.to = p.h;
            }
          }
          return;
        }
      }
    } else { p.stuckT = 0; p.lastPos = null; }
    if (p.path) {
      // Wait for queue slot to advance while punching biometric
      if (this.busy(p)) {
        const want = atan2(w.x - p.x, w.v - p.v);
        p.h = ang(p.h + cl(ang(want - p.h), -5.5 * dt, 5.5 * dt));
        p.go += -p.go * min(1, dt * 8);
        return;
      }
      const [tx, tv] = p.path[0], dx = tx - p.x, dv = tv - p.v, d = hypot(dx, dv), near = abs(w.y - p.y) < 1.2 ? hypot(w.x - p.x, w.v - p.v) : 99, rests = !!(Seat.on || Seat.going), before = !rests && near < 1.1 && (w.x - p.x) * sin(p.h) + (w.v - p.v) * cos(p.h) > .1, ahead = before && !(p.push > 0);
      // Somebody stands in their way and doesn't move: they wait a moment, then they go past with the shoulder
      if (rests) { p.push = 0; p.stood = 0; } // whoever sits is in nobody's way: they walk round them and say nothing
      if (p.push > 0) { p.push -= dt; if (near < .52) { const c = cos(p.h), z = sin(p.h), q = (w.x - p.x) * c - (w.v - p.v) * z < 0 ? -1 : 1, X = w.x + c * q * dt * 1.1, V = w.v - z * q * dt * 1.1; if (!Own.place.hit(X, V, .25, w.y)) { w.x = X; w.v = V; } } } else if (before && near < .75 && !this.busy(p)) { if ((p.stood = (p.stood || 0) + dt) > 1.3) { p.stood = 0; p.push = 2.2; if (!this.now && !this.lines.length) this.say([p.name, Talk.PAST[floor(random() * Talk.PAST.length)]]); } } else p.stood = 0;
      if (d < (onBio && p.path.length === 1 ? .28 : .22)) {
        p.path.shift();
        p.pathStuck = 0; p.pathLast = null;
        if (!p.path.length) {
          p.path = null;
          const leg = p.legs[0];
          if (leg?.[4] === 'bio') return; // tickBio() pops it when scan succeeds
          p.legs.shift();
          if (!p.legs.length) {
            const e = p.end;
            if (e?.rideBoss) { Rides.boardBoss(); return; }
            if (e?.ride) { Rides.board(p); return; }
            if (!e) return; // on the way to wash a shirt: what comes next is up to stepWashJob
            Object.assign(p, {x: e.x, v: e.v, y: e.y, f: e.f, sit: e.sit, off: e.off, to: e.h, eye: 0, chair: e.sit ? this.chairAt(e.x, e.v, e.f) : null});
            if (e.sit) p.h = e.h;
          }
        }
        return;
      }
      // Recover bio NPCs stuck walking into a pillar/desk corner without ever dropping them from the queue
      if (onBio && !this.busy(p)) {
        const pm = p.pathLast ? hypot(p.x - p.pathLast[0], p.v - p.pathLast[1]) : 1;
        if (pm > .08) { p.pathLast = [p.x, p.v]; p.pathStuck = 0; }
        else if ((p.pathStuck = (p.pathStuck || 0) + dt) > 1.4 && p.bioAt) {
          p.pathStuck = 0; p.pathLast = null; p.path = null;
          const idx = p.bioAt.q.indexOf(p);
          if (idx >= 0) {
            const [bx, bv] = this.bioSlot(p.bioAt, idx);
            p.legs[0][0] = bx; p.legs[0][1] = bv;
            for (const r of [.32, .58, .85]) {
              let freed = false;
              for (let k = 0; k < 8; k++) {
                const a = k * PI / 4, nx = p.x + sin(a) * r, nv = p.v + cos(a) * r;
                if (!Own.place.hit(nx, nv, .22, p.y) && Own.clearLine(p.x, p.v, nx, nv, p.y + 1.15, .08, .50)) { p.x = nx; p.v = nv; freed = true; break; }
              }
              if (freed) break;
            }
            p.job = Own.route(p.x, p.v, bx, bv, {f: 0}); this.jobs.push(p);
          }
          return;
        }
      }
      let sep = 0, slow = 1;
      const sh = sin(p.h), ch = cos(p.h), onR = p.f === 0 && Own.onRoad(p.x, p.v);
      const nearBio = onBio && p.bioAt && hypot(p.x - p.bioAt.sx, p.v - p.bioAt.sv) < 2.4;
      if (!nearBio) for (const q of this.all) {
        if (q === p || q.off || q.sit || q.f !== p.f) continue;
        if (onBio && q.bioAt && q.bioAt === p.bioAt) continue; // keep queue mates from pushing each other past the scanner
        const qx = q.x - p.x, qv = q.v - p.v, fwd = qx * sh + qv * ch, lat = qx * ch - qv * sh;
        if (fwd > -.2 && fwd < 1.5 && abs(lat) < .85) {
          let dir = lat >= 0 ? -1 : 1;
          if (onR) {
            const t1x = p.x + sh * 1.1 + ch * dir * .85, t1v = p.v + ch * 1.1 - sh * dir * .85;
            const t2x = p.x + sh * 1.1 - ch * dir * .85, t2v = p.v + ch * 1.1 + sh * dir * .85;
            if (!Own.onRoad(t1x, t1v) && Own.onRoad(t2x, t2v)) dir = -dir;
          }
          const k = cl((1 - abs(lat) / .85) * (1 - max(0, fwd) / 1.5));
          sep += dir * .85 * k;
          if (p.bunchId && q.bunchId === p.bunchId && fwd > .25 && fwd < 1.4) slow = min(slow, .88);
        }
      }
      sep = cl(sep, -.85, .85);
      const by = ahead ? (p.dodge ||= random() < .5 ? -1 : 1) * 1.15 : ((p.dodge = 0), rests && near < .8 && (w.x - p.x) * sh + (w.v - p.v) * ch > 0 ? ((w.x - p.x) * ch - (w.v - p.v) * sh < 0 ? 1 : -1) * 1.1 : sep);
      const pace = (p.runs ? 4.2 : p.rainRun ? 2.85 : p.look.grey ? .95 : 1.3) * (p.pace || 1) * (p.fireLeave ? .62 : 1) * (p.id === 'Pintu' && this.pintuBlind() ? .55 : 1) * slow;
      const turn = ang(atan2(dx, dv) + by - p.h); p.h = ang(p.h + cl(turn, -4 * dt, 4 * dt));
      const go = pace * (ahead && near < .62 ? 0 : 1) * cl(1.4 - abs(turn), .1, 1);
      let x = p.x + sin(p.h) * go * dt, v = p.v + cos(p.h) * go * dt;
      if (onR && Own.roadPen(x, v) >= 10) {
        const directH = atan2(dx, dv), bx = p.x + sin(directH) * go * dt, bv = p.v + cos(directH) * go * dt;
        x = bx; v = bv; p.h = ang(directH);
      }
      const wallCut = !Own.clearLine(p.x, p.v, x, v, p.y + 1.15, .08, .50), inHit = Own.place.hit(p.x, p.v, .18, p.y);
      if (!wallCut && (!Own.place.hit(x, v, .18, p.y) || inHit) && (!ahead || !Own.place.hit(x, v, .2, p.y))) { p.x = x; p.v = v; }
      else if (!ahead) {
        if (!Own.place.hit(x, p.v, .18, p.y) && Own.clearLine(p.x, p.v, x, p.v, p.y + 1.15, .08, .50)) p.x = x;
        else if (!Own.place.hit(p.x, v, .18, p.y) && Own.clearLine(p.x, p.v, p.x, v, p.y + 1.15, .08, .50)) p.v = v;
      }
      p.gait += go * dt; p.go += (min(1, go / 1.2) - p.go) * min(1, dt * 7); p.y += (Own.place.ground(p.x, p.v, p.y + .05) - p.y) * min(1, dt * 10);
    } else {
      if (p.legs?.[0]?.[4] === 'bio' && p.bioAt) {
        const m = p.bioAt, i = m.q.indexOf(p);
        if (i >= 0) {
          const [bx, bv] = this.bioSlot(m, i);
          p.bioRe = max(0, (p.bioRe || 0) - dt);
          const distSlot = hypot(bx - p.x, bv - p.v);
          // Never re-route the head NPC while already inside scanning range (.78 m) — advance smoothly with direct step only when fully clear
          if (!p.bioScan && (i > 0 ? distSlot > .48 : distSlot > .78) && p.bioRe <= 0) {
            p.bioRe = .45; p.legs[0][0] = bx; p.legs[0][1] = bv;
            if (Own.clearLine(p.x, p.v, bx, bv, p.y + 1.15, .26, .50) && !Own.place.hit(bx, bv, .20, p.y)) { p.path = [[bx, bv]]; }
            else { p.job = Own.route(p.x, p.v, bx, bv, {f: 0}); this.jobs.push(p); }
            return;
          }
          p.go = p.bioScan ? 0 : p.go + -p.go * min(1, dt * 7);
          const want = this.with?.g.includes(p) ? atan2(w.x - p.x, w.v - p.v) : m.h;
          p.h = ang(p.h + cl(ang(want - p.h), -5.5 * dt, 5.5 * dt));
          return;
        }
      }
      if (p.stroll && !p.off && !p.legs?.length) { const t = p.stroll[p.back ? 0 : 1], to = atan2(t[0] - p.x, t[1] - p.v); if (hypot(t[0] - p.x, t[1] - p.v) < .6) p.back = !p.back; const s = this.with?.g.includes(p), want = s ? atan2(w.x - p.x, w.v - p.v) : to; p.h = ang(p.h + cl(ang(want - p.h), -(s ? 5.5 : 2) * dt, (s ? 5.5 : 2) * dt)); const go = this.busy(p) ? 0 : .7; p.x += sin(p.h) * go * dt; p.v += cos(p.h) * go * dt; p.gait += go * dt; p.go += (go / 1.4 - p.go) * min(1, dt * 5); return; }
      p.go += -p.go * min(1, dt * 7); const s = !p.sit && this.with?.g.includes(p); p.want = s ? atan2(w.x - p.x, w.v - p.v) : p.to ?? (p.at && !p.off ? this.AT[p.at]?.[2] * RAD : p.h); if (!p.sit && p.want !== undefined) p.h = ang(p.h + cl(ang(p.want - p.h), -(s ? 5.5 : 2.4) * dt, (s ? 5.5 : 2.4) * dt));
    }
  },
  busy(p) { return !!p.held || this.with?.g.includes(p); },
  tick(dt, w) {
    if (!Own.on || Own.L?.base !== 'nielit') return; if (typeof Home !== 'undefined' && Home.on) return; if (Hostel.fade) Hostel.fading(dt, w); if (!Haunt.on) Night.ears(w); if (typeof Badminton !== 'undefined') Badminton.grillTick(dt, w); if (this.here) Murmur.near(); /* that's how they talk (mumble.js) */ if (!this.here) { if (!Haunt.her) Loop.move(w); /* the road has no end at night either */ if (this.with || this.now || this.lines.length) this.hush(); if (this.ready) { Pintu.swept(); this.due = true; for (const p of this.all) p.off = true; Own.place.gone = false; } return; } if (!this.ready) this.start(); this.t += dt; this.w = w;
    const m = Sky.shown(), sweep = performance.now() - Sky.since < Sky.SWEEP; if (!sweep && Math.floor(m) !== this.min || this.due) { this.min = floor(m); const was = this.empty, prevAbsent = this.absent; this.empty = m < this.OPEN + 20 || m > this.CLOSE + 4; Own.place.gone = this.empty; if (was !== this.empty && !this.empty && this.near_(w)) Own.place.gone = true; this.absent = new Set([...this.stood, ...this.dogIds]); for (const q of this.rides) { const off = m < q[1] || m > q[2]; if (off) this.absent.add(q[0].id); for (const b of q.boxes || []) b.off = off; } if (Own.scene && (was !== this.empty || prevAbsent.size !== this.absent.size || [...this.absent].some(id => !prevAbsent.has(id)))) Own.scene.sunAt = [1e9, 0]; }
    if (sweep) { this.due = true; return; } if (abs(m - (this.last_ ?? m)) > 4) this.due = true; this.last_ = m; const due = this.due; this.due = false;
    const cw = this.calmWalk;
    if (cw) this.calmWalk = null;
    for (const p of this.all) { if (typeof Cricket !== 'undefined' && Cricket.isBusyWith(p)) continue; if ((typeof Badminton !== 'undefined' && Badminton.isBusyWith?.(p)) || (typeof Volleyball !== 'undefined' && Volleyball.isBusyWith?.(p))) continue; if (this.drag?.actor === p) continue; if (cw && p.id === cw.id) { p.off = false; p.x = cw.x; p.v = cw.v; p.y = cw.y; p.f = 0; p.h = cw.h; p.go = .85; p.sit = false; p.chair = null; p.path = null; p.legs = []; p.job = null; p.at = ''; p.was = ''; const k = this.wants(p, m); if (k) this.send(p, k); this.move(p, dt, w); continue; } if (p.tailRecent > 0 && !this.with?.g.includes(p)) p.tailRecent = max(0, p.tailRecent - dt); if (p.tailingMe && !due) continue; const k = this.wants(p, m); if (due) { p.sent = ''; p.staringDesk = false; p.tailingMe = false; p.tailRecent = 0; p.rainSpot = null; p.rainKey = ''; p.rainRun = false; p.rainWait = false; p.rainFrom = ''; this.set(p, this.wants(p, m)); p.was = p.at; } else if (k !== p.at && !this.with?.g.includes(p) && !p.rainSpot && !(this.rainOn && this.isOutdoorSpot(k) && !p.off && !p.sit)) this.send(p, k); if ((!p.off || p.legs?.length) && !p.riding) this.move(p, dt, w); }
    { const t = performance.now(); while (this.jobs.length && performance.now() - t < 2.5) { const p = this.jobs[0]; if (!p.job) { this.jobs.shift(); continue; } const q = p.job.next(); if (q.done) { this.jobs.shift(); p.job = null; if (!p.legs?.length) continue; const [x, v] = p.legs[0]; if (q.value) { p.path = q.value; if (!p.path.length) p.path = [[x, v]]; } else { /* a seat between desk and chair: they step out of it or into it */ const a = this.beside(p.x, p.v, p.legs[0][2]), b = this.beside(x, v, p.legs[0][2]), l = a && b && Own.walk(a[0], a[1], b[0], b[1], {f: p.legs[0][2]}); if (l) p.path = [a, ...l, b, [x, v]]; else { p.legs = []; this.set(p, p.at); } } } } }
    for (const d of Own.place.doors) { d.by = false; if (!d.shut) for (const p of this.all) if (p.path && abs(d.y - p.y) < 1 && hypot(d.o.x - p.x, d.o.v - p.v) < 1.3) { d.by = true; break; } }
    for (const p of this.all) { if (p.mad > 0) p.mad -= dt; if (p.off || !p.sit) continue; const mad = p.mad > 0, to = mad || this.with?.g.includes(p) ? ang(atan2(w.x - p.x, w.v - p.v) - p.h) : 0; if (p.chair && (mad || p.h0 !== undefined)) { /* the chair turns with them, and back again */ p.h0 ??= p.h; const q = mad ? to : ang(p.h0 - p.h); p.h = ang(p.h + cl(q, -3.6 * dt, 3.6 * dt)); if (!mad && abs(q) < .02) { p.h = p.h0; p.h0 = undefined; } } p.eye = (p.eye || 0) + cl(cl(to, -.7, .7) - (p.eye || 0), -2.6 * dt, 2.6 * dt); if (p.chair) Own.place.swivel.set(p.chair.id, ang(p.h + p.eye - p.chair.r * RAD)); }
    for (const p of this.extras) if (p.on) { const to = this.with?.p === p ? ang(atan2(w.x - p.x, w.v - p.v) - p.h) : 0; p.eye = (p.eye || 0) + cl(cl(to, -.8, .8) - (p.eye || 0), -2.6 * dt, 2.6 * dt); if (p.chair) Own.place.swivel.set(p.chair.id, ang(p.h + p.eye - p.chair.r * RAD)); }
    for (const p of this.olds) { const to = this.with?.p === p ? ang(atan2(w.x - p.x, w.v - p.v) - p.h) : 0; p.eye += cl((p.sit ? cl(to, -.8, .8) : to) - p.eye, -2.6 * dt, 2.6 * dt); if (!this.empty && p.chair) Own.place.swivel.set(p.chair.id, ang(p.h + p.eye - p.chair.r * RAD)); }
    this.seats(w, m); this.tickRain(dt, w, m, due); this.tickBio(dt, w); if (typeof Bio !== 'undefined') Bio.tick(dt, w); this.tickDogs(dt, w, m); this.tickSuspicious(dt, w, m); this.tickNosebleed(dt, w); for (const p of this.all) if (p.gestureT > 0 && (p.gestureT -= dt) <= 0) { p.gestureT = 0; p.gesture = ''; } this.speak(dt); this.tickDrag(dt, w); if (this.bossThrowRecent > 0) this.bossThrowRecent = max(0, this.bossThrowRecent - dt); this.follow(dt, w); this.listen(dt, w); this.boss(dt, w); this.school(dt, w, m); this.gate(dt, w, m); this.bossEve(dt, w, m); this.passBye(dt, w, m); this.tickUnseenPass(dt, w); Lore.tick(dt, w); Pintu.tick(dt, w); if (typeof Badminton !== 'undefined') Badminton.tick(dt, w, m); if (typeof Volleyball !== 'undefined') Volleyball.tick(dt, w, m); if (typeof Carrom !== 'undefined') Carrom.tick(dt, w); if (typeof Cricket !== 'undefined') Cricket.tick(dt, w); Bus.tick(dt, w); Rides.tick(dt, w); Loop.tick(dt, w); Hostel.tick(dt, w); if (typeof Mess !== 'undefined') { Mess.tick(dt, w, m); Tales.tick(dt, w, m); } if (Haunt.frozen) return; if (w.f === 2) { Haunt.w = w; Photos.prepare(w); }
    const g = this.with; if (g) { const p = g.p, d = hypot(p.x - w.x, p.v - w.v); g.away = !this.now && !this.lines.length && d > .5 && abs(ang(atan2(p.x - w.x, p.v - w.v) - w.h)) > 1.05 && w.turnTo === undefined ? (g.away || 0) + dt : 0; if (Wheel.on) { g.wait = (g.wait || 0) + dt; g.walk = w.go > .3 && !(w.turnTo !== undefined) ? (g.walk || 0) + dt : 0; } if (d > (g.far || 3.4) || g.walk > (g.asked ? 1.2 : .45) || g.asked && g.wait > 18 || abs(p.y - w.y) > 1.2 || p.off || g.away > .9) /* walked off, or turned away */ this.leave(); }
  },
  near_(w) { return Own.L.objects.some(o => Haunt.person(o) && o.f === w.f && hypot(o.x - w.x, o.v - w.v) < .8); },
  // ---- Words. One line after the other: [who, what], or a pause in seconds ----
  /** The same line again while it's still being said, or waiting to be: once is enough, however often they press. */
  say(...l) { if (l.length === 1 && Array.isArray(l[0])) { const z = this.lines.at(-1) ?? this.now; if ((Array.isArray(z) ? z[1] : z?.what) === l[0][1]) return; } this.lines.push(...l); },
  el: id => document.getElementById(id),
  hush() { Murmur.stop(); this.lines = []; this.line = 0; this.now = null; if (!Trap.on) this.el('lines').hidden = true; this.close(); if (this.drag) { const a = this.drag.actor; if (a) a.dragPose = ''; this.drag = null; this.dragging = false; this.bossKicking = false; } },
  /** Show subtitles only when in the same room, looking directly at the speaker, or actively talking with them. Audio still plays via Murmur. */
  canRead(who, w) {
    if (!who || who === 'Me' || !w) return true;
    if (this.drag || this.bossThrowRecent > 0 || this.t < (this.doorTalk || 0)) return true;
    if ((typeof Badminton !== 'undefined' && Badminton.play) || (typeof Volleyball !== 'undefined' && Volleyball.play) || (typeof Carrom !== 'undefined' && Carrom.play) || (typeof Cricket !== 'undefined' && Cricket.play)) return true;
    if (Hostel.scene || Hostel.fade || Hostel.hunt || Hostel.lead) return true;
    if (this.with && (this.with.asked || this.with.g.some(q => q.id === who || q.name === who))) return true;
    const p = typeof Murmur !== 'undefined' ? Murmur.who(who, w) : null;
    if (!p || p.x === undefined) return true;
    if (abs(p.y - w.y) > 1.2) return false;
    const d = hypot(p.x - w.x, p.v - w.v);
    const wIn = Own.place.indoors(w.x, w.v, w.y), pIn = Own.place.indoors(p.x, p.v, p.y);
    if (!wIn && !pIn) return d < 28;
    if (wIn && pIn) {
      const rm = Own.roomAt(w);
      if (rm?.set?.has(floor(p.x / .25) + ',' + floor(p.v / .25))) return true;
    }
    if (d < 11 && abs(ang(atan2(p.x - w.x, p.v - w.v) - w.h)) < .72) {
      for (let k = .25; k < d - .25; k += .12) {
        if (Own.place.hit(mix(w.x, p.x, k / d), mix(w.v, p.v, k / d), .03, w.y + 1.45, .20)) return false;
      }
      return true;
    }
    return false;
  },
  speak(dt) {
    if ((this.line -= dt) > 0) { if (this.now?.who && !Wheel.on) this.el('lines').hidden = !this.canRead(this.now.who, this.w); return; } const e = this.el('lines'), t = this.lines.shift(); if (t === undefined) { if (this.now) { this.now = null; const q = this.said; if (this.with) this.ask(); e.hidden = !(Wheel.on && q); /* what they are to answer stays there */ } this.line = 0; return; } if (typeof t === 'number') { this.now = {}; e.hidden = true; this.line = t; return; } if (typeof t === 'function') { t(); return; }
    const [who, what] = t; if (/^(Boss|Assistant|Officer)$/.test(who) && !this.with && !this.drag && !(this.bossThrowRecent > 0) && this.w && this.by[who] && !this.by[who].off && abs(this.by[who].y - this.w.y) > 2) return; /* they've gone: nobody talks on to an empty corridor */ this.now = {who, what, t: 0}; Wheel.close(); if (who && who !== 'Me') { this.said = what; this.sayer = who; } e.replaceChildren(...(who ? [Object.assign(document.createElement('b'), {textContent: who})] : []), document.createTextNode(what)); e.hidden = !this.canRead(who, this.w); this.line = 1.5 + what.length * .052; Murmur.say(who, what, this.line, this.w);
  },
  /** On with the next line. */
  skip() { this.line = 0; },
  /** The next one of these that hasn't been said on this visit; when all have, one of them again. */
  one(key, all) { const left = all.map((q, i) => i).filter(i => !this.told.has(key + i)), i = left.length ? left[floor(random() * left.length)] : floor(random() * all.length); this.told.add(key + i); const q = all[i]; if (q.k) this.know.add(q.k); return (q.l || q).map(t => typeof t === 'string' ? ['', t] : t); },
  // ---- Talking ----
  /** [asked]: they were the first to say something. */
  open(p, w, asked) {
    document.body.classList.add('talking'); // the hand with the phone goes down
    const g = p.g ? this.all.filter(q => q.g === p.g && !q.off && !q.path && abs(q.y - p.y) < 1 && hypot(q.x - p.x, q.v - p.v) < 3.2) : [p]; if (!g.includes(p)) g.push(p); this.lines = []; this.now = null; this.line = 0; this.said = ''; const le = this.el('lines'); if (le) { le.hidden = true; le.textContent = ''; } Murmur?.stop?.(); this.with = {p, g, n: 0, key: p.like || (g.length > 1 && p.g === 1 ? 'friends' : g.length > 1 && p.g === 2 ? 'boys' : p.plain ? 'plain' : p.teaches ? 'teacher' : p.id || 'plain')}; const to = atan2(p.x - w.x, p.v - w.v); if (abs(ang(to - w.h)) > .12) w.turnTo = to; if (!asked) this.ask();
  },
  /** Somebody turns to them and asks something: they answer, or walk on. [far]: from how far off that goes. */
  faces(p, w, far, ...l) { this.close(); this.open(p, w, true); this.with.asked = true; this.with.far = far; this.say(...l); },
  /** What's still to be answered to a line, each thing only once. */
  answers(said) { return (Answers[said] || []).map((q, i) => [q, said + i]).filter(q => !this.told.has(q[1])); },
  /** What they can say, on the wheel. */
  /** Which playable sport matches the item currently held in hand ('' if none). */
  heldSport() {
    if (typeof Bag === 'undefined' || !Bag.held) return '';
    if (Bag.held === 'racket') return 'badminton';
    if (Bag.held === 'vball') return 'volleyball';
    return '';
  },
  /** True when the player can ask this person to go play together. */
  canInviteSport(g, sport) {
    return !!sport && !Court.host && this.here && !Haunt.on && typeof Badminton !== 'undefined' && !Badminton.play && !Badminton.inviteWalk && !(typeof Volleyball !== 'undefined' && Volleyball.play) && !!g?.p && !['Woman', 'Sage', 'unseen', 'badminton', 'volleyball'].includes(g.key) && !(g.key === 'Pintu' && this.pintuBlind());
  },
  /** Ask the person to walk together to the court for the held sport item. */
  inviteSport(p, sport) {
    if (typeof Weather !== 'undefined' && (Weather.rain || 0) >= .25) {
      this.askRainPlay(p, sport); return;
    }
    if (typeof Sky !== 'undefined' && Sky.powerOff()) {
      this.words(['Me', 'Let’s play?'], .25, [p.name, 'Now? Outside it’s fully dark.']);
      this.say(() => this.close()); return;
    }
    const declines = {
      Boss: 'In this blazer? No, no. You all play.',
      'Mr. Saha': 'Shh. Who will look after the books?',
      Guard: 'Who will watch the gate if I come?',
      Warden: 'At my age? Go, call the girls.',
      'Hostel warden': 'My knees retired before me. You play.',
      'Hostel guard': 'I’m on duty. Go, play with the boys.',
      Sweeper: 'Let me finish sweeping first.',
    };
    if (declines[p.id]) {
      this.words(['Me', 'Let’s play?'], .25, [p.name, declines[p.id]]);
      this.say(() => this.close()); return;
    }
    const agrees = {
      Pintu: sport === 'volleyball' ? 'Volleyball? Coming, bro!' : 'Okay! One quick game, then back to work.',
      Hradhe: 'Okay! My back needs it too.',
      Tuli: 'Yes! Anything to get up from this sofa!',
      Dipu: 'Finally! Come, let’s go to the court.',
    };
    const pool = ['Okay, let’s go!', 'Come, one quick round!', 'Okay, you go first.', 'Okay, I need a break too.'];
    const reply = agrees[p.id] || pool[floor(random() * pool.length)];
    this.words(['Me', 'Let’s play?'], .25, [p.name, reply]);
    this.say(() => { this.close(); Badminton.startInviteWalk(this.w, p, sport); });
  },
  ask() {
    const g = this.with; if (!g) return;
    if (g.rainChoices) { const ch = g.rainChoices; g.rainChoices = null; Wheel.open(ch); return; }
    const any = AnswersAny, pick = l => l[floor(random() * l.length)], eve = Sky.shown() >= 1065;
    const bye = eve
      ? {s: pick(Talk.eveBye), do: () => { const s = bye.s; g.over = true; this.words(['Me', s], .25, [g.p.name, pick(Talk.eveByeReply)]); this.say(() => this.close()); }}
      : {s: pick(any.leave), do: () => { const s = bye.s; g.over = true; this.words(['Me', s]); this.say(() => this.close()); }};
    if (g.key === 'Woman') { Wheel.open(Fortune.asks().map(([, s, f]) => ({s, do: f}))); return; }
    if (g.key === 'Sage') {
      Wheel.open([
        {s: 'Send me back. I’ll take his place.', do: () => { this.close(); Endings.start('willing', this.w); }},
        {s: 'Send me back. I’ll save both of us.', do: () => { this.close(); Endings.start('retry', this.w); }},
        {s: 'Not yet.', do: () => { this.words(['Me', 'Not yet.'], .25, ['Old man', 'Come when you’re ready. The night will wait for you.']); this.say(() => this.close()); }},
      ]);
      return;
    }
    if (g.key === 'unseen') {
      if (g.unseenDone) { this.close(); return; }
      Wheel.open([
        {s: 'Can I play next?', do: () => { g.unseenDone = true; this.unseen.talked = true; this.unseen.courtAsked = true; this.unseen.at = this.t; if (typeof Badminton !== 'undefined') Badminton.readyStepIn = true; this.words(['Me', 'Can I play next?'], .3, ['…', 'You play. Me nobody counts.']); this.say(() => this.close()); }},
        {s: 'Wait… who’s there?', do: () => { g.unseenDone = true; this.unseen.talked = true; this.unseen.at = this.t; this.know.add('ghost'); this.words(['Me', 'Wait… who’s there?'], .35, ['…', 'You know me. Ask them at the fire tonight.']); this.say(() => this.close()); }},
        {s: 'Never mind.', do: () => { g.unseenDone = true; this.unseen.talked = true; this.unseen.at = this.t; this.words(['Me', 'I heard wrong, I think…']); this.say(() => this.close()); }},
      ]);
      return;
    }
    if (g.key === 'Pintu' && this.pintuBlind()) {
      Endings.markRegretSeen();
      Wheel.open([
        {s: 'Pintu… I’m sorry.', do: () => { this.words(['Me', 'Pintu… I’m sorry.'], .25, ['Pintu', 'Don’t, bro. Sorry won’t bring them back. Just… go to your desk.']); this.say(() => this.close()); }},
        {s: 'How is the app working?', do: () => { this.words(['Me', 'How is the app working?'], .25, ['Pintu', 'It tells me where the pillars are. Funny, right? I couldn’t fix one merge conflict, now I’m your tester.']); this.say(() => this.close()); }},
        {s: 'Come, I’ll take you to our room.', do: () => { this.words(['Me', 'Come, I’ll take you to our room.'], .25, ['Pintu', 'No, let me go alone, bro. If I don’t learn the turns today, what will I do tomorrow?']); this.say(() => this.close()); }},
        {s: 'Who was that lady in yellow?', do: () => { this.words(['Me', 'Who was that lady in yellow?'], .25, ['Pintu', 'I don’t know, bro. When I ask, everybody goes quiet. Like nothing happened.']); this.say(() => this.close()); }},
        bye,
      ]);
      return;
    }
    // An answer to what has just been said, or else something of one's own
    const sport = this.heldSport(), playOpt = this.canInviteSport(g, sport) ? {s: 'Let’s play?', do: () => this.inviteSport(g.p, sport)} : null;
    let r = g.next ? g.next.map((q, i) => [q, '']) : this.answers(this.said); g.next = null; if (!r.length && this.said && g.kind && !g.asked && (Talk[g.key]?.any || any[g.kind]) && !Answers[this.said]) { const l = (Talk[g.key]?.any || any[g.kind]).filter(q => !this.told.has(g.key + q[0])).sort(() => random() - .5).slice(0, 2); r = l.map(q => [q, g.key + q[0]]); } const card = this.said === 'Hostel ID card?' && Hostel.card === 'have'; this.said = ''; g.kind = '';
    const isGuard = g.key === 'Hostel guard' && !Hostel.asleep && !Hostel.inside, isDipu = g.g.some(p => p.id === 'Dipu'), isTuli = g.key === 'Tuli';
    const giveGuard = () => ({s: 'Show Dipu’s ID card.', do: () => { this.close(); Hostel.lines(this.w); }});
    const giveDipu = () => ({s: 'Give Dipu’s ID card back.', do: () => { Hostel.card = 'given'; Bag.drop('card'); this.know.add('ritual'); this.words(...Talk.hostel.given); }});
    const giveCoffee = () => ({s: 'Give coffee to Tuli.', do: () => {
      const m = Bag.coffeeMeta || {}, empty = (m.fill ?? 1) <= .05, boss = !!m.fromBoss && m.cupType !== 'paper';
      Bag.drop('coffee');
      if (empty) { this.words(['Me', 'Here, your cof…'], .25, ['Tuli', 'Wait… this cup is empty. You drank it on the way?!']); return; }
      if (this.awake && this.errand !== 'done') {
        this.errand = 'done'; this.know.add('chair');
        const bonus = boss ? [['Tuli', 'Wait… this is from the Boss’s floor, right? How did you get it?!'], .3] : [];
        this.words(['Me', 'Here, your coffee.'], .3, ...bonus, ['Tuli', 'You really brought it. Nobody does that.'], ['Tuli', 'Then I’ll tell you one thing. You went to the Boss’s room? You saw the photos on the wall?'], ['Tuli', 'In the new one there’s one empty chair.'], .6, ['Tuli', 'You also drink something. You’re looking so tired.']);
      } else if (boss) {
        this.words(['Me', 'Here, I got you a coffee.'], .3, ['Tuli', 'Wait… this is from the Boss’s floor, right? How did you get it?!'], ['Tuli', 'Thank you! In this whole week, this is the best thing.']);
      } else {
        this.words(['Me', 'Here, I got you a coffee.'], .3, ['Tuli', 'Oh! Thank you. You remembered!']);
      }
    }});
    if (r.length || card) { const l = r.slice(0, 4).map(([q, k]) => ({s: q[0], do: () => this.answer(q, k)})); if (playOpt && l.length < 5) l.unshift(playOpt); if (card || isGuard && Hostel.card === 'have') l.unshift(giveGuard()); const no = r.length && r.every(q => /^No\b/.test(q[0][0])); /* to some things there's only one answer */ if (!no) l.push(...(g.asked ? [] : [{s: any.more, do: () => { this.el('lines').hidden = true; this.ask(); }}]), bye); Wheel.open(l); return; }
    if (g.asked) { this.close(); return; }
    const l = [...(g.hi ? [] : [{s: 'Say hi.', do: () => this.choose('hi')}]), {s: 'Ask something.', do: () => this.choose('ask')}], T = Talk[g.key] || Talk.plain;
    if (this.awake) { const left = Object.keys(any.about).filter(k => this.know.has(k) && !this.told.has(`about${g.key}${k}`)), k = left.find(k => T.on?.[k] || T.dark?.some(q => q.k === k)) || (T.on ? '' : left[0]); if (k) l.push({s: any.about[k], do: () => this.about(k)}); if (this.know.size >= 4) l.push({s: 'Why do I feel it’s about me?', do: () => this.choose('me')}); }
    if (g.key === 'Pintu' && (g.shown || 0) < 3 && l.length < 5) l.push({s: 'Look at this.', do: () => { g.shown = (g.shown || 0) + 1; g.n++; g.kind = 'show'; this.words(...this.one('Pintushow', Talk.Pintu.show).map(t => Array.isArray(t) && !t[0] ? [g.p.name, t[1]] : t)); }});
    if (g.key === 'Pintu' && (this.know.has('ritual') || this.know.has('four'))) l.push({s: 'Do you know about the ritual?', do: () => this.ritual()});
    l.push({s: 'Say something rude.', do: () => this.choose('taunt')}); if (l.length < 6) l.splice(Math.ceil((l.length + 1) / 2) - 1, 0, bye);
    if (this.whyHere(g.p)) l.unshift({s: 'What are you doing here?', do: () => this.choose('here')});
    if (/^fire/.test(g.p.at || '') && Sky.shown() > 1110 && Sky.shown() < 1440) {
      if (g.p.phoneWatch) l.unshift({s: 'What are you watching?', do: () => this.choose('firePhone')});
      else l.unshift({s: 'Tell me a ghost story.', do: () => this.choose('fireGhost')}, {s: 'What’s everyone talking about?', do: () => this.choose('fireTalk')});
    }
    if (typeof Deep !== 'undefined') Deep.asks(g, l); if (typeof Tales !== 'undefined') Tales.asks(g, l);
    while (l.length > 6) l.splice(max(1, l.findIndex(q => q.s === 'Say something rude.')), 1);
    if (isGuard && Hostel.card === 'have') l.unshift(giveGuard());
    if (isDipu && Hostel.card === 'have') l.unshift(giveDipu());
    if (isTuli && Bag.has('coffee')) l.unshift(giveCoffee());
    if (playOpt) l.unshift(playOpt);
    if (g.p.act === 'moon' || g.p.act === 'lamp') l.unshift({s: 'Hey, are you okay?', do: () => this.checkAct(g.p)});
    else if (g.p.act === 'dog') l.unshift({s: 'Friendly dog, huh?', do: () => this.checkAct(g.p)});
    if (g.p?.id === 'Pintu' && !this.pintuBlind() && g.p.at === 'badmPintu' && typeof Badminton !== 'undefined' && !Badminton.play && !Badminton.pintuDone && Badminton.windowOf(Sky.shown())) {
      l.unshift({s: 'You’ll play one game?', do: () => { if (typeof Weather !== 'undefined' && (Weather.rain || 0) >= .25) { this.askRainPlay(g.p, 'badminton'); return; } const reply = Badminton.pick(Talk.badmintonPlay.pintuAgree); this.words(['Me', 'You’ll play one game?'], .25, ['Pintu', reply]); this.say(() => { this.close(); Badminton.startMatch(this.w, g.p, true); }); }});
    }
    if (typeof Endings !== 'undefined' && Endings.isRegretReady() && g.key !== 'Pintu' && g.key !== 'Sage') {
      l.unshift({s: 'If I can change it… I’ll take Pintu’s place.', do: () => {
        Endings.mysticKnown = true;
        this.words(
          ['Me', 'If I can change it… I’ll take Pintu’s place.'], .3,
          [g.p.name, 'Don’t say that near this building.'], .35,
          [g.p.name, '…If you really mean it, go behind Admin, down into the jungle. There’s a very old tree. Somebody sits under it. He’s not from this campus.']
        );
        this.say(() => this.close());
      }});
    }
    if ((g.key === 'badminton' || g.p?.at === 'badmDipu') && typeof Badminton !== 'undefined' && !Badminton.play && !(typeof Volleyball !== 'undefined' && Volleyball.play) && Badminton.windowOf(Sky.shown())) {
      const wet = typeof Weather !== 'undefined' && (Weather.rain || 0) >= .25;
      if (wet) {
        l.unshift({s: 'Play badminton anyway?', do: () => this.askRainPlay(g.p, 'badminton')});
      } else {
        if (!Badminton.volleyOn && typeof Volleyball !== 'undefined') {
          l.unshift({s: 'Who’ll play volleyball?', do: () => { const reply = Volleyball.pick(Talk.volleyballPlay.gather); this.words(['Me', 'Who’ll play volleyball?'], .25, [g.p.name, reply]); this.say(() => { this.close(); Volleyball.gatherAndStart(this.w, g.p); }); }});
        }
        if (Badminton.queued || Badminton.readyStepIn) l.unshift({s: 'Play now.', do: () => { this.close(); Badminton.startMatch(this.w, g.p, false); }});
        else l.unshift({s: 'Can I play next?', do: () => { Badminton.joinQueue(g.p); this.words(['Me', 'Can I play next?'], .25, [g.p.name, 'Okay, stand on the side. After this point you come.']); this.say(() => this.close()); }});
      }
    }
    if (g.key === 'volleyball' && typeof Volleyball !== 'undefined' && !Volleyball.play && !(typeof Badminton !== 'undefined' && Badminton.play) && typeof Badminton !== 'undefined' && Badminton.windowOf(Sky.shown())) {
      const wet = typeof Weather !== 'undefined' && (Weather.rain || 0) >= .25;
      if (wet) {
        l.unshift({s: 'Play volleyball anyway?', do: () => this.askRainPlay(g.p, 'volleyball')});
      } else if (Volleyball.queued || Volleyball.readyStepIn) l.unshift({s: 'Play volleyball now.', do: () => { this.close(); Volleyball.startMatch(this.w, g.p); }});
      else {
        l.unshift({s: 'Join three-three now.', do: () => { this.close(); Volleyball.startMatch(this.w, g.p); }});
        l.unshift({s: 'Can I play the next one?', do: () => { Volleyball.joinQueue(g.p); this.words(['Me', 'Can I play the next one?'], .25, [g.p.name, 'Okay, wait on the side. After this point you’re in.']); this.say(() => this.close()); }});
      }
    }
    if (typeof Dev !== 'undefined') l.unshift(...Dev.wheel(g, l.length));
    Wheel.open(l);
  },
  /** True only when asking "What are you doing here?" genuinely fits the situation. */
  whyHere(p) {
    if (!p || p.mess) return false;
    if (p.staringDesk || p.tailingMe || (p.tailRecent || 0) > 0) return true;
    if (p.act === 'lamp' || p.act === 'moon') return true;
    return Sky.shown() > this.CLOSE + 15 && Own.place.indoors(p.x, p.v, p.y) && !['Mr. Saha', 'Guard', 'Hostel guard', 'Hostel warden', 'Warden'].includes(p.id);
  },
  /** True while a bonfire student is standing or sitting by the fire absorbed in their phone. */
  isPhoneWatch(p) {
    return !!p?.phoneWatch && /^fire/.test(p.at || '') && !p.path && !p.legs?.length && !this.with?.g.includes(p);
  },
  /** Subtle office-hour moments where a roaming NPC pauses outside your desk or briefly follows you. */
  tickSuspicious(dt, w, m) {
    if (Haunt.on || m < this.OPEN + 15 || m >= this.CLOSE - 10 || Desk.on || (typeof Carrom !== 'undefined' && Carrom.play) || (typeof Badminton !== 'undefined' && Badminton.play) || document.body.classList.contains('title') || document.body.classList.contains('touring')) return;
    if (this.deskWatchNext === undefined) this.deskWatchNext = 30 + random() * 25;
    if (this.tailMeNext === undefined) this.tailMeNext = 45 + random() * 30;
    const staring = this.all.find(p => p.staringDesk || p.sent === 'deskWatch');
    if (staring) {
      if (staring.at === 'deskWatch' && !staring.path && !staring.legs?.length) {
        if (!staring.staringDesk) { staring.staringDesk = true; staring.stareLeft = 24 + random() * 14; }
        const [mx, mv] = typeof Lore !== 'undefined' ? Lore.mine : [-8.08, 3.18];
        if (!this.with?.g.includes(staring)) {
          staring.to = atan2(mx - staring.x, mv - staring.v);
          if ((staring.stareLeft -= dt) <= 0) { staring.staringDesk = false; staring.sent = ''; staring.till = 0; staring.to = undefined; }
        }
      }
    } else if (!this.with && w.f === 0 && w.x > -22 && w.x < 16 && w.v > -4 && w.v < 18 && (this.deskWatchNext -= dt) <= 0) {
      this.deskWatchNext = 85 + random() * 55;
      const cand = this.all.filter(p => p.roam === 0 && !p.off && !p.sent && !p.tailingMe && p.f === 0);
      if (cand.length) {
        const p = cand[floor(random() * cand.length)];
        p.sent = 'deskWatch'; p.staringDesk = false; p.till = 0;
      }
    }
    const tailer = this.all.find(p => p.tailingMe);
    if (tailer) {
      const d = hypot(tailer.x - w.x, tailer.v - w.v);
      if (tailer.f !== w.f || d > 16 || tailer.off) {
        tailer.tailingMe = false; tailer.tailRecent = 0; tailer.to = undefined;
        return;
      }
      if (this.with?.g.includes(tailer)) {
        tailer.go += -tailer.go * min(1, dt * 8);
        return;
      }
      tailer.tailRecent = 10;
      const looking = d < 9 && abs(ang(atan2(tailer.x - w.x, tailer.v - w.v) - w.h)) < .65;
      if (looking) {
        tailer.go += -tailer.go * min(1, dt * 8);
        tailer.h = ang(tailer.h + cl(ang(atan2(w.x - tailer.x, w.v - tailer.v) - tailer.h), -3 * dt, 3 * dt));
      } else if (d > 2.6) {
        const to = atan2(w.x - tailer.x, w.v - tailer.v), spd = 1.12;
        tailer.h = ang(tailer.h + cl(ang(to - tailer.h), -3.8 * dt, 3.8 * dt));
        const nx = tailer.x + sin(tailer.h) * spd * dt, nv = tailer.v + cos(tailer.h) * spd * dt;
        if (!Own.place.hit(nx, nv, .20, tailer.y) && Own.clearLine(tailer.x, tailer.v, nx, nv, tailer.y + 1.15, .10, .50)) {
          tailer.x = nx; tailer.v = nv;
          tailer.gait += spd * dt;
          tailer.go += (min(1, spd / 1.2) - tailer.go) * min(1, dt * 7);
          tailer.y += (Own.place.ground(tailer.x, tailer.v, tailer.y + .05) - tailer.y) * min(1, dt * 10);
        } else {
          tailer.go += -tailer.go * min(1, dt * 8);
        }
      } else {
        tailer.go += -tailer.go * min(1, dt * 8);
      }
      if ((tailer.tailLeft -= dt) <= 0) {
        tailer.tailingMe = false; tailer.tailRecent = 10; tailer.to = undefined; tailer.till = 0;
      }
    } else if (!this.with && !staring && !Seat.on && (this.tailMeNext -= dt) <= 0) {
      this.tailMeNext = 95 + random() * 60;
      const cand = this.all.filter(p => p.roam !== undefined && !p.off && !p.sent && !p.staringDesk && p.f === w.f && hypot(p.x - w.x, p.v - w.v) > 4.5 && hypot(p.x - w.x, p.v - w.v) < 14);
      if (cand.length) {
        const p = cand[floor(random() * cand.length)];
        p.tailingMe = true; p.tailLeft = 16 + random() * 8; p.tailRecent = 10; p.path = null; p.job = null; p.legs = null;
      }
    }
  },
  /** Respond when the player checks on someone staring at a lamp/moon or petting a dog. */
  checkAct(p) {
    const act = p.act, pool = act === 'dog' ? Talk.actDog : act === 'lamp' ? Talk.actLamp : Talk.actMoon;
    const line = pool[floor(random() * pool.length)];
    p.act = ''; p.actTarget = null; p.pause = undefined;
    if (p.legs?.[0]?.[4] === 'act') p.legs.shift();
    this.words(['Me', act === 'dog' ? 'Friendly dog, huh?' : 'Hey, are you okay?'], .25, [p.name, line]);
    this.say(() => this.close());
  },
  /** Instead of whatever was still to be said. */
  words(...l) { this.lines = []; this.line = 0; this.say(...l); },
  /** One of the answers (answers.js), and what comes back. */
  answer(q, key) {
    const g = this.with, o = typeof q.at(-1) === 'object' && !Array.isArray(q.at(-1)) ? q.at(-1) : {}, l = q.slice(1).filter(t => t !== o), me = this.sayer || g.p.name, mine = o.me ?? q[0]; if (key) this.told.add(key); g.n++; if (g.p?.id === 'Guard' && this.gateAsked === 1) this.gateAsked = 2; if (o.k) this.know.add(o.k); if (o.r) g.next = o.r; if (o.deed === 'coffee' && !this.errand) this.errand = 'coffee'; if (o.deed === 'sorry') for (const p of g.g) { this.cross.delete(p.id); p.cross = 0; } if (o.deed === 'badmQueue' && typeof Badminton !== 'undefined') Badminton.joinQueue(g.p); if (o.x && g.p.id && (g.p.cross = (g.p.cross || 0) + 1) > 2) this.cross.add(g.p.id);
    this.words(...(mine ? [['Me', mine], .25] : []), ...l.map(t => Array.isArray(t) && !t[0] ? [me, t[1]] : t)); if (o.deed === 'cricket' && typeof Cricket !== 'undefined') { this.say(() => { this.close(); Cricket.invite(this.w); }); return; } if (o.deed === 'badmPlay' && typeof Badminton !== 'undefined') { const p_ = g.p; this.say(() => { this.close(); Badminton.startMatch(this.w, p_, false); }); return; } if (o.deed === 'badmPlayPintu' && typeof Badminton !== 'undefined') { const p_ = g.p; this.say(() => { this.close(); Badminton.startMatch(this.w, p_, true); }); return; } if (o.deed === 'badmHandover' && typeof Badminton !== 'undefined') { const p_ = g.p; this.say(() => { this.close(); Badminton.handOver(this.w, p_, true); }); return; } if (o.deed === 'bossKickFinal') { this.bossFinalKickT = 0; this.say(() => { this.close(); this.kickFromBoss(this.w, true); }); return; } if (o.deed === 'pintuCricketRun' && typeof Pintu !== 'undefined') { this.say(() => { this.close(); Pintu.rushCricket(this.w); }); return; } if (o.end) this.say(() => this.close());
  },
  ritual() { const g = this.with; g.n++; g.kind = 'dark'; this.words(...this.one('mineritual', Talk.mine.ritual), .25, ...this.one('Pinturitual', Talk.Pintu.ritual).map(t => Array.isArray(t) ? [g.p.name, t[1]] : t)); },
  /** About something they have heard of elsewhere: whoever knows more says it. */
  about(k) {
    const g = this.with, T = Talk[g.key] || Talk.plain, q = T.on?.[k] ? {l: T.on[k]} : (T.dark || []).find(q => q.k === k && q.l.every(t => !t[0] || !this.by[t[0]] || g.g.some(p => p.id === t[0]))), i = q ? T.dark.indexOf(q) : 0; this.told.add(`about${g.key}${k}`); if (q && i >= 0) this.told.add(g.key + 'ask' + g.g.length + i); g.n++; g.kind = q ? 'dark' : ''; this.words(['Me', AnswersAny.about[k]], .25, ...(q ? q.l : this.one('none', AnswersAny.none)).map(t => Array.isArray(t) && !t[0] ? [g.p.name, t[1]] : t));
  },
  key(k) { if (!this.with) return false; if (k === 'escape') { this.leave(); return true; } return Wheel.key(k); },
  /** The player goes while somebody is still talking: nothing more of it is said or shown. What was to happen after the words still happens. */
  leave() {
    if (!this.with) return; Murmur.stop(); this.lines = this.lines.filter(t => typeof t === 'function'); this.line = 0; this.now = null; this.close();
    if (!(Trap.on && Trap.line > 0)) this.el('lines').hidden = true;
  },
  /** Esc while somebody says something in passing: enough of it. */
  hushed() { Murmur.stop(); this.lines = this.lines.filter(t => typeof t === 'function'); this.line = 0; this.now = null; this.el('lines').hidden = true; },
  close() { if (!this.with) return; for (const p of this.with.g) p.to = undefined; this.with = null; Wheel.close(); document.body.classList.remove('talking'); if (!this.now && !Trap.on) this.el('lines').hidden = true; },
  /** As a group speaks: names in the lines stand for whoever is there. */
  choose(kind) {
    const g = this.with; if (!g) return; for (const p of g.g) if (p.id) this.spoken.add(p.id); this.lines = []; this.line = 0; const T = Talk[g.key] || Talk.plain, me = g.p.name, here = all => { const q = all.filter(q => (q.l || q).every(t => !t[0] || !this.by[t[0]] || g.g.some(p => p.id === t[0]))); return q.length ? q : all; }, /* only those who are there say something */ say = (key, all) => this.say(...this.one(g.key + key + g.g.length, here(all)).map(q => typeof q === 'object' && q.length === 2 && !q[0] ? [me, q[1]] : q)), id = g.g.map(p => p.id || 'x'), late = T.late && (Sky.shown() < this.OPEN || Sky.shown() > this.CLOSE); g.n++; if (kind === 'hi') g.hi = true; g.kind = kind === 'ask' ? this.awake ? 'dark' : 'ask' : kind;
    if (kind === 'here') {
      this.say(['Me', 'What are you doing here?'], .25);
      const caught = g.p.staringDesk || g.p.tailingMe || (g.p.tailRecent || 0) > 0;
      if (caught) {
        const pool = this.awake ? [...Talk.hereDark, ...Talk.here] : Talk.here;
        if (!this.told.has('hereCaught0')) { this.told.add('hereCaught0'); this.say([me, pool[0][0][1]]); }
        else say('here', pool);
        const p = g.p;
        this.say(() => { p.staringDesk = false; p.tailingMe = false; p.tailRecent = 0; p.sent = ''; p.till = 0; p.to = undefined; this.close(); });
      } else say('here', this.awake ? [...Talk.hereDark, ...Talk.here] : Talk.here);
      return;
    }
    if (kind === 'firePhone') { g.kind = 'bonfirePhone'; this.say(['Me', 'What are you watching?'], .25); say('firePhone', Talk.bonfire.phoneWatch); return; }
    if (kind === 'fireGhost') { g.kind = 'ask'; this.say(['Me', 'Tell me a ghost story.'], .25); say('fireGhost', Talk.bonfire.ghost); return; }
    if (kind === 'fireTalk') { g.kind = 'ask'; this.say(['Me', 'What’s everyone talking about?'], .25); say('fireTalk', Talk.bonfire.stuff); return; }
    this.say(...this.one('mine' + kind, kind === 'ask' && this.awake ? Talk.mine.askDark : Talk.mine[kind]), .25);
    if (id.some(q => this.cross.has(q)) && kind !== 'me') { g.kind = 'work'; this.say(...this.one('work', this.awake ? [...Talk.working, ...Talk.warning] : Talk.working).map(q => Array.isArray(q) && !q[0] ? [me, q[1]] : q)); return; }
    if (late && kind !== 'taunt' && kind !== 'me') say('late', T.late);
    else if (g.key === 'bonfirePhone' && kind !== 'me') say('bfp' + kind, kind === 'hi' ? Talk.bonfire.phoneHi : kind === 'taunt' ? Talk.bonfire.phoneTaunt : Talk.bonfire.phoneAsk);
    else if (kind === 'hi' && !this.pintuBlind() && typeof Badminton !== 'undefined' && !Badminton.play && !Haunt.on && this.w?.f === 0 && Badminton.windowOf(Sky.shown()) && (typeof Weather === 'undefined' || (Weather.rain || 0) < .3) && g.p?.id === 'Pintu' && g.p.at === 'badmPintu' && !Badminton.pintuDone && random() < .45) { this.say(['Pintu', Talk.badmintonPlay.pintuInvite]); }
    else if (kind === 'hi' && typeof Badminton !== 'undefined' && !Badminton.play && !Haunt.on && this.w?.f === 0 && Badminton.windowOf(Sky.shown()) && (typeof Weather === 'undefined' || (Weather.rain || 0) < .3) && (g.key === 'badminton' || g.key === 'student' || g.p?.id === 'Dipu' || (g.p?.role === 'colleague' && Sky.shown() < 1105) || (g.p?.pass && Sky.shown() < 1105)) && random() < (hypot(this.w.x - Badminton.CX, this.w.v - Badminton.CV) < 16 ? .50 : .25)) { this.say([me, Badminton.pick(Talk.badmintonPlay.invite)]); }
    else if (g.key === 'Boss' && g.p.at === 'bossPorch' && kind !== 'taunt' && kind !== 'me' && T.porch) say('porch', T.porch); else if (g.key === 'Pintu' && g.p.at === 'gfCall' && kind !== 'taunt' && kind !== 'me' && T.gf) say('gf', T.gf); else if (g.p?.id === 'Dipu' && g.p.at === 'badmDipu' && kind !== 'taunt' && kind !== 'me') { const bt = Talk.badminton; say('badm' + kind, kind === 'ask' && this.awake ? [...bt.dark, ...bt.ask] : (bt[kind] || bt.ask)); } else if (kind === 'hi' && Sky.shown() >= 1110 && Talk.after630 && (g.key === 'badminton' || g.key === 'volleyball' || g.key === 'student' || g.p?.id === 'Dipu')) say('after630', this.awake ? [...Talk.after630, ...Talk.after630Dark] : Talk.after630); else if (kind === 'hi' && Sky.shown() >= 1065 && Talk.eveHi) say('eveHi', Talk.eveHi); else if (kind === 'hi') say('hi', T.hi); else if (kind === 'ask' && g.key === 'Tuli' && this.errand === 'done') say('after', T.after); else if (kind === 'ask' && g.key === 'Pintu') { const pool = Pintu.askPool(g.p); say('ask' + (g.p.at || ''), this.awake ? [...(T.dark || Talk.plain.dark), ...(random() < .35 ? pool : [])] : pool); } else if (kind === 'ask') say('ask', this.awake ? [...(T.dark || Talk.plain.dark), ...(random() < .25 ? T.ask : [])] : T.ask); else if (kind === 'me') { say('me', T.me || Talk.me); this.say(() => { if (!this.answers(this.said).length) this.close(); }); }
    else { say('taunt' + (g.key === 'Pintu' ? g.p.at || '' : ''), g.key === 'Pintu' ? Pintu.tauntPool(g.p) : (T.taunt || Talk.plain.taunt)); if (g.key === 'Pintu' && g.p.at === 'myCabin') { this.say(() => { g.p.sent = 'ne'; this.close(); }); return; } const c = g.g.filter(p => p.home || p.g === 2); if (g.g.length > 1 && c.length) { this.say(() => { for (const p of g.g) { this.cross.add(p.id); if (p.home && p.at !== p.home) p.sent = p.home; else if (p.g === 2 && p.id === 'Rana') p.sent = 'hostel'; } this.close(); }); } else if (g.p.id) { g.p.cross = (g.p.cross || 0) + 1; if (g.p.cross > 1) this.cross.add(g.p.id); } }
  },
  // ---- What happens without being asked ----
  /** They talk among themselves, and whoever is near enough hears it. */
  listen(dt, w) {
    if (this.with || this.now || this.lines.length || Desk.on || (this.chatIn -= dt) > 0) return; this.chatIn = 2;
    const m = Sky.shown();
    const away = Eyes.on || !!Desk.app && document.body.classList.contains('raised'); if (away) return; // eyes shut, or on another app: they hear nobody's talk
    if (!this.awake && !this.deskHinted && !Seat.on && m >= this.OPEN + 20 && m < this.CLOSE - 15 && !document.body.classList.contains('title') && !document.body.classList.contains('touring')) {
      const workers = [
        ...this.all.filter(p => p.sit && !p.off && !p.path && p.name !== 'Student' && !['Hostel guard', 'Hostel warden', 'Warden', 'Woman', 'Dipu', 'Rana', 'Boss'].includes(p.id) && !this.cross.has(p.id)),
        ...this.extras.filter(p => p.on && p.sit && p.name === 'Colleague'),
        ...(!this.empty ? this.olds.filter(p => p.sit && p.name === 'Colleague') : []),
      ];
      const p = workers.find(q => q.f === w.f && abs(q.y - w.y) < 1 && hypot(q.x - w.x, q.v - w.v) < 3.4 && (w.x - q.x) * sin(q.h) + (w.v - q.v) * cos(q.h) > -.2 && !this.blocked(w, q.x, q.v, q.y));
      if (p) {
        this.deskHinted = true;
        const lines = [
          'Don’t you wanna go to your seat and work? It’s inside the Startup Centre, on the left.',
          'Still walking around? Your seat’s inside the Startup Centre, on the left.',
          'Aren’t you sitting down today? Your desk is inside the Startup Centre, on the left.',
        ];
        this.say([p.name, lines[floor(random() * lines.length)]]);
        this.chatIn = 10 + random() * 6;
        return;
      }
    }
    const nearDist = (m > 1110 && m < 1440 && hypot(this.FIRE[0] - w.x, this.FIRE[1] - w.v) < 10) ? 8.2 : 6.5;
    const near = this.all.filter(p => !p.off && !p.path && abs(p.y - w.y) < 1 && hypot(p.x - w.x, p.v - w.v) < nearDist && !this.blocked(w, p.x, p.v, p.y)).map(p => p.id); if (near.length < 2) return;
    if (this.awake && !this.dared && ['Dipu', 'Rana'].every(id => { const q = this.by[id]; return q && !q.off && !q.path && !this.cross.has(id) && abs(q.y - w.y) < 1 && hypot(q.x - w.x, q.v - w.v) < 4.5 && !this.blocked(w, q.x, q.v, q.y); })) {
      this.dared = true; this.know.add('303');
      this.say(['Dipu', '3:03, alone. You won’t go.'], .4, ['Rana', 'He also didn’t go.']);
      this.chatIn = 14 + random() * 8;
      return;
    }
    const all = Talk.chats.filter(c => c.who.every(q => near.includes(q) && !this.cross.has(q)) && (!c.dark || this.awake || m > 1110) && (!c.at || m > c.at[0] && m < c.at[1]) && !this.told.has('chat' + c.id)); if (!all.length) return;
    const darks = this.awake ? all.filter(c => c.dark) : [];
    const pool = darks.length && random() < .5 ? darks : all;
    const c = pool[floor(random() * pool.length)]; this.told.add('chat' + c.id); if (c.k) this.know.add(c.k); this.say(...c.l); this.chatIn = 11 + random() * 10;
  },
  /** Campus NPCs notice if the player is walking around with a bleeding nose. */
  tickNosebleed(dt, w) {
    this.bleedReactT = max(0, (this.bleedReactT || 0) - dt);
    if (Haunt.on || typeof Sprint === 'undefined' || Sprint.bleed <= .25 || this.bleedReactT > 0 || this.with || this.now || this.lines.length || Desk.on || document.body.classList.contains('title') || document.body.classList.contains('touring')) return;
    if (typeof Talk === 'undefined' || !Talk.nosebleed) return;
    const pool = [...this.all, ...(typeof Badminton !== 'undefined' ? [...(Badminton.cast || []), ...(Badminton.vcast || [])] : [])];
    let best = null, bestD = 4.4;
    for (const p of pool) {
      if (p.off || p.leaving || !this.canSee(p, w, .20)) continue;
      const key = p.id || p.name;
      if (Sprint.npcReacted?.has(key)) continue;
      const d = hypot(p.x - w.x, p.v - w.v);
      if (d < bestD) { bestD = d; best = p; }
    }
    if (!best) return;
    Sprint.npcReacted?.add(best.id || best.name);
    this.bleedReactT = 10 + random() * 6;
    const lines = Talk.nosebleed[best.id] || Talk.nosebleed.other;
    const line = lines[floor(random() * lines.length)];
    const busySport = (typeof Badminton !== 'undefined' && Badminton.isBusyWith?.(best)) || (typeof Volleyball !== 'undefined' && Volleyball.isBusyWith?.(best));
    if (busySport || best.path || (best.go || 0) > .5) this.say([best.name, line]);
    else this.faces(best, w, 7, [best.name, line]);
  },
  /** Somebody who walks behind them for long gets noticed. */
  follow(dt, w) {
    let p = null; for (const q of this.all) if (q.path && !q.off && !q.runs && !q.washJob && abs(q.y - w.y) < 1 && hypot(q.x - w.x, q.v - w.v) < 5.5 && w.go > .3 && (w.x - q.x) * sin(q.h) + (w.v - q.v) * cos(q.h) < 0 && !this.blocked(w, q.x, q.v, q.y)) { p = q; break; } for (const q of this.all) if (q.held && (q.held -= dt) <= 0) q.held = 0; if (!p) { this.tail = max(0, (this.tail || 0) - dt); return; } if (this.tailed !== p) { this.tailed = p; this.tail = 0; } this.tail += dt; if (this.tail < 8 || this.now) return; this.tail = 0; p.n_ = (p.n_ || 0) + 1; const late = Sky.shown() > this.CLOSE, l = Talk.follow[min(p.n_, 3) - 1]; p.held = 2.2; p.h = atan2(w.x - p.x, w.v - p.v); { const what = late && p.n_ > 1 ? 'I’m going to sleep. Stop following me.' : l[floor(random() * l.length)]; if (p.n_ < 3 && this.answers(what).length) this.faces(p, w, 7, [p.name, what]); else this.say([p.name, what]); }
    if (p.n_ > 2) { p.held = .5; p.runs = true; this.shove = {t: .32, x: sin(p.h) * 3.4, v: cos(p.h) * 3.4}; }
  },
  /** Boss entry & Conference Room doors locked when banned after throwing cups. */
  BOSS_KNOCK_LINES: [
    ['Assistant', 'You came back, after what you did?'],
    ['Assistant', 'No entry for you. Go to your desk.'],
    ['Assistant', 'Again knocking? Should I call the guard?'],
    ['Assistant', 'Sir doesn’t want to see your face now. Go.'],
    ['Boss', 'Who is it? If it’s that coffee fellow, tell him to go.'],
    ['Boss', 'Stop knocking! This is an office, not a drum.'],
    ['Boss', 'See his courage. He came back again.'],
    ['Assistant', 'No talking, nothing. Please go.'],
  ],
  BOSS_THROW_LINES: [
    'Get used to this.',
    'Today I’m dragging you. Get used to it.',
    'Lie there for some time. It’s good practice for you.',
    'Get up. Go to your desk.',
  ],
  BOSS_THROW_DARK: [
    'Get used to this.',
    'Don’t shout. Next time nobody will leave your hand.',
    'You’re heavy. Tonight we need two more people.',
    'Don’t come up again. Tonight anyway you’ll come.',
  ],
  bossBanLeft: 0, bossLastM: null, bossWarned: false, bossWarnedSaid: false, bossKickSoon: 0, bossFinalKickT: 0, bossStayKick: false, bossCupBan: false, bossKicking: false, bossLastKnock: -1, bossThrowCount: 0, bossThrowLast: '', bossThrowRecent: 0,
  drag: null, dragging: false,
  pickBossThrowLine(finalThrow = false) {
    if (this.bossThrowCount === 0) {
      this.bossThrowCount = 1;
      this.bossThrowLast = 'Get used to this.';
      return this.bossThrowLast;
    }
    const pool = (this.awake || finalThrow) ? [...this.BOSS_THROW_LINES, ...this.BOSS_THROW_DARK] : this.BOSS_THROW_LINES;
    let pick = pool[floor(random() * pool.length)];
    if (pick === this.bossThrowLast && pool.length > 1) {
      pick = pool[(pool.indexOf(pick) + 1) % pool.length];
    }
    this.bossThrowCount++;
    this.bossThrowLast = pick;
    return pick;
  },
  dragSfx(kind, x, v) {
    if (typeof Voice !== 'undefined' && !Voice.on) return;
    if (typeof Night === 'undefined' || !Night.c) return;
    const o = Night.from(x, v, .32);
    if (kind === 'grab') {
      Night.rush?.(o, 750, 380, .11, .28, {q: 1.2, soft: .006});
      Night.tone(o, 130, 68, .12, .22, {type: 'triangle', cut: 360, soft: .005});
    } else if (kind === 'scrape') {
      Night.rush?.(o, 520, 280, .26, .20, {q: .95, soft: .035});
      Night.rush?.(o, 1650, 1100, .14, .065, {q: 2.6, at: .02, soft: .02});
      Night.step?.(x, v, 0);
    } else if (kind === 'shove') {
      Night.rush?.(o, 620, 240, .16, .26, {q: .95, soft: .008});
      Night.tone(o, 110, 48, .16, .28, {type: 'triangle', cut: 320, soft: .004});
    }
  },
  dragLine(pts) {
    const out = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      const [a, b] = pts[i - 1], [c, d] = pts[i];
      const n = max(1, Math.ceil(hypot(c - a, d - b) / .1));
      for (let k = 1; k <= n; k++) out.push([mix(a, c, k / n), mix(b, d, k / n)]);
    }
    return out;
  },
  dragSample(pts, s) {
    const i = cl(s / .1, 0, max(0, pts.length - 1.001));
    const k = floor(i), q = pts[k], z = pts[min(pts.length - 1, k + 1)];
    return [mix(q[0], z[0], i - k), mix(q[1], z[1], i - k)];
  },
  startDrag(opts) {
    const {actor, w, path, shoveTo, shoveDir, f = 0, free = false /* over stairs: heights from where they are */, pace = 1, onDoorOpen, onMidCut, onShove, onDone, onWay, soft = false /* led along, not thrown */} = opts || {};
    if (!actor || !w || !path?.length || this.drag) return false;
    this.close();
    actor.sit = false; actor.off = false; actor.path = null; actor.legs = []; actor.job = null; actor.eye = 0; actor.held = 0;
    actor.f = f; if (!free) actor.y = Own.place.ground(actor.x, actor.v, (Own.ys?.[f] ?? 0) + .6);
    actor.dragPose = '';
    const line = this.dragLine(path);
    const len = max(.2, (line.length - 1) * .1);
    const d0 = hypot(actor.x - w.x, actor.v - w.v);
    this.drag = {
      actor, w, line, len, m: 0, f, free, pace, soft, onWay,
      phase: 'grab', t: 0, grabDur: cl(d0 * .22 + .35, .45, .85),
      startA: [actor.x, actor.v], grabbed: false,
      osc: 0, sinPrev: 0, pull: 0, heave: 0, yank: 0,
      shoveFrom: null, shoveTo: shoveTo || null, shoveDir: shoveDir || null,
      midCut: onMidCut || null, midDone: false, cutT: 0,
      onDoorOpen: onDoorOpen || null, onShove: onShove || null, onDone: onDone || null,
      afterT: 0, afterDur: 1.35, steppedBack: false, afterStart: null,
      lastDir: [sin(w.h), cos(w.h)],
    };
    this.dragging = true;
    if (!soft) this.bossThrowRecent = max(this.bossThrowRecent, 5.5);
    return true;
  },
  dragCam() {
    const s = this.drag;
    if (!s || (s.phase !== 'grab' && s.phase !== 'pull' && s.phase !== 'shove')) return null;
    const calm = s.soft || typeof Haunt !== 'undefined' && Haunt.calm;
    if (s.phase === 'grab') {
      const yk = calm ? 0 : s.yank;
      return {y: 1.56 - .08 * yk, yaw: 0, pitch: -.06 - .06 * yk, fov: calm ? 0 : 2.5 * yk, roll: calm ? 0 : 4.2 * yk};
    }
    if (s.phase === 'pull') {
      const p = calm ? 0 : s.pull, h = calm ? 0 : s.heave, sd = sin(s.osc * PI) >= 0 ? 1 : -1;
      return {y: 1.47 - .04 * p, yaw: 0, pitch: -.07 + .04 * h - .025 * p, fov: calm ? 0 : 2.2 * p, roll: calm ? 0 : sd * (3.8 * p + 2.2 * h)};
    }
    const k = cl(s.t / .28, 0, 1);
    return {y: mix(1.47, 1.54, k), yaw: 0, pitch: mix(-.06, .08, k), fov: calm ? 0 : 3.5 * (1 - k), roll: calm ? 0 : -3.5 * sin(k * PI)};
  },
  tickDrag(dt, w) {
    const s = this.drag;
    if (!s) return;
    const a = s.actor, calm = s.soft || typeof Haunt !== 'undefined' && Haunt.calm;
    s.t += dt;
    s.heave = max(0, s.heave - dt * 3.6);
    s.yank = max(0, s.yank - dt * 4.2);
    const groundY = (x, v, f = s.f) => Own.place.ground(x, v, s.free ? max(a.y, w.y) + .1 : (Own.ys?.[f] ?? 0) + .6);
    const safeShoveStep = (nx, nv, f = s.f) => {
      const y = groundY(nx, nv, f);
      return !Own.place.hit(nx, nv, .25, y);
    };
    if (s.phase === 'grab') {
      const k = cl(s.t / s.grabDur, 0, 1);
      const toW = atan2(w.x - a.x, w.v - a.v);
      const toA = atan2(s.startA[0] - w.x, s.startA[1] - w.v);
      const target = [w.x + sin(toA) * .72, w.v + cos(toA) * .72];
      const walkK = sm(min(1, k / .72));
      a.x = mix(s.startA[0], target[0], walkK);
      a.v = mix(s.startA[1], target[1], walkK);
      a.y = groundY(a.x, a.v);
      a.h = atan2(w.x - a.x, w.v - a.v);
      a.go = walkK < .98 ? .95 : 0;
      a.gait = (a.gait || 0) + (walkK < .98 ? dt * 2.2 : 0);
      if (k > .58 && !s.grabbed) {
        s.grabbed = true;
        a.dragPose = 'grab';
        s.yank = 1;
        if (!s.soft) this.dragSfx('grab', w.x, w.v);
      }
      const lookA = atan2(a.x - w.x, a.v - w.v);
      w.h = ang(w.h + cl(ang(lookA - w.h), -8 * dt, 8 * dt));
      if (k >= 1) {
        s.phase = 'pull';
        s.t = 0;
        s.osc = .15;
        s.sinPrev = sin(s.osc * 2 * PI);
        a.dragPose = 'pull';
      }
      return;
    }
    if (s.phase === 'pull') {
      s.osc += dt * 1.95;
      const sv = sin(s.osc * 2 * PI);
      const pull = calm ? .5 : max(0, sv) ** .75;
      s.pull = pull;
      const spd = calm ? 1.85 : (1.0 + 2.35 * pull);
      s.m = min(s.len, s.m + spd * s.pace * dt);
      const [px, pv] = this.dragSample(s.line, s.m);
      const [ax, av] = this.dragSample(s.line, min(s.len, s.m + .78));
      let dx = ax - px, dv = av - pv, dl = hypot(dx, dv);
      if (dl < .15) { [dx, dv] = s.lastDir; dl = 1; } else { dx /= dl; dv /= dl; s.lastDir = [dx, dv]; }
      w.x = px; w.v = pv; w.f = s.f; w.y = groundY(px, pv); w.go = 0;
      a.x = px + dx * .78; a.v = pv + dv * .78; a.f = s.f; a.y = groundY(a.x, a.v);
      const backToW = atan2(w.x - a.x, w.v - a.v);
      a.h = ang(backToW + (calm ? 0 : .22 * sin(s.osc * PI)));
      a.go = spd > .85 ? .85 : .25;
      a.gait = (a.gait || 0) + spd * dt;
      a.dragPose = 'pull';
      a.dragPull = pull;
      const lookA = atan2(a.x - w.x, a.v - w.v);
      w.h = ang(w.h + cl(ang(lookA - w.h), -6.5 * dt, 6.5 * dt));
      s.onDoorOpen?.(w.x, w.v, a.x, a.v); s.onWay?.(s.m / s.len);
      if (!calm && sv > .2 && s.sinPrev <= .2) {
        s.heave = 1;
        this.dragSfx('scrape', w.x, w.v);
      }
      s.sinPrev = sv;
      if (s.m >= s.len - .02) {
        if (s.soft) { a.dragPose = ''; a.dragPull = 0; a.go = 0; this.drag = null; this.dragging = false; s.onDone?.(w, a); return; }
        if (s.midCut && !s.midDone) {
          if (calm) {
            s.midDone = true;
            const swap = s.midCut(w, a);
            if (swap) {
              if (swap.f !== undefined) s.f = swap.f;
              if (swap.shoveTo) s.shoveTo = swap.shoveTo;
              if (swap.shoveDir) s.shoveDir = swap.shoveDir;
            }
            s.phase = 'shove';
            s.t = 0;
            s.shoveFrom = [w.x, w.v];
            a.dragPose = 'shove';
            this.dragSfx('shove', w.x, w.v);
            return;
          }
          s.phase = 'cut';
          s.t = 0;
          s.cutT = 0;
          return;
        }
        s.phase = 'shove';
        s.t = 0;
        s.shoveFrom = [w.x, w.v];
        if (!s.shoveTo && s.shoveDir) {
          s.shoveTo = [w.x + s.shoveDir[0] * .95, w.v + s.shoveDir[1] * .95];
        }
        a.dragPose = 'shove';
        this.dragSfx('shove', w.x, w.v);
      }
      return;
    }
    if (s.phase === 'cut') {
      const blk = document.getElementById('black');
      const dur = .24;
      if (blk) { blk.style.transition = 'none'; blk.style.opacity = String(cl(s.t < dur / 2 ? s.t / (dur / 2) : 1 - (s.t - dur / 2) / (dur / 2), 0, 1)); }
      if (!s.midDone && s.t >= dur / 2) {
        s.midDone = true;
        const swap = s.midCut(w, a);
        if (swap) {
          if (swap.f !== undefined) s.f = swap.f;
          if (swap.shoveTo) s.shoveTo = swap.shoveTo;
          if (swap.shoveDir) s.shoveDir = swap.shoveDir;
          s.shoveFrom = [w.x, w.v];
        }
        a.dragPose = 'shove';
      }
      if (s.t >= dur) {
        if (blk) { blk.style.opacity = '0'; blk.style.transition = ''; }
        s.phase = 'shove';
        s.t = 0;
        s.shoveFrom = [w.x, w.v];
        this.dragSfx('shove', w.x, w.v);
      }
      return;
    }
    if (s.phase === 'shove') {
      const k = cl(s.t / .28, 0, 1);
      const from = s.shoveFrom || [w.x, w.v];
      const to = s.shoveTo || [from[0] + (s.shoveDir?.[0] || 0) * .95, from[1] + (s.shoveDir?.[1] || -1) * .95];
      const e = 1 - (1 - k) ** 2;
      const nx = mix(from[0], to[0], e), nv = mix(from[1], to[1], e);
      if (safeShoveStep(nx, nv)) {
        w.x = nx; w.v = nv; w.y = groundY(nx, nv);
      }
      a.h = atan2(w.x - a.x, w.v - a.v);
      a.dragPose = 'shove';
      a.go = 0;
      const lookA = atan2(a.x - w.x, a.v - w.v);
      w.h = ang(w.h + cl(ang(lookA - w.h), -8 * dt, 8 * dt));
      if (k >= 1) {
        this.dragging = false;
        s.phase = 'after';
        s.t = 0;
        s.afterStart = [a.x, a.v];
        s.onShove?.(w, a);
        if (typeof Sprint !== 'undefined' && Sprint.trip) Sprint.trip(false, {thrown: true});
      }
      return;
    }
    if (s.phase === 'after') {
      a.go = s.t > 1.0 ? .7 : 0;
      a.dragPose = s.t > .55 ? '' : 'shove';
      if (s.t > 1.0 && s.afterStart) {
        const back = sm((s.t - 1.0) / .35);
        const bx = s.afterStart[0] - sin(a.h) * back * .55, bv = s.afterStart[1] - cos(a.h) * back * .55;
        a.x = bx; a.v = bv; a.y = groundY(bx, bv);
        a.gait = (a.gait || 0) + dt * 1.4;
      }
      if (s.t >= s.afterDur) {
        a.dragPose = ''; a.dragPull = 0;
        const done = s.onDone;
        this.drag = null;
        this.dragging = false;
        done?.(w, a);
      }
    }
  },
  isBossBanned() { return this.bossBanLeft > 0; },
  bossDoors() {
    if (typeof Own === 'undefined' || !Own.place?.doors) return [];
    return Own.place.doors.filter(d => d.f === 2 && (
      (d.o.m === 'doorhalf' && hypot(d.o.x - 8.25, d.o.v - 7.8) < .3) ||
      (d.o.m === 'doorflat' && hypot(d.o.x - 8.25, d.o.v - 5.32) < .3) ||
      (d.o.m === 'doorhalf' && hypot(d.o.x - 9.6, d.o.v - 10.05) < .3)
    ));
  },
  conferenceDoor() {
    if (typeof Own === 'undefined' || !Own.place?.doors) return null;
    return Own.place.doors.find(d => d.f === 2 && d.o.m === 'doorhalf' && hypot(d.o.x - 9.6, d.o.v - 10.05) < .3) || null;
  },
  ensureDoorBar(d) {
    if (d.bar) return d.bar;
    const s = typeof scaleOf === 'function' ? scaleOf(d.o) : [1, 1, 1];
    const w_ = (MODELS[d.o.m]?.cut?.[0] || .95) / 2 * s[0], h_ = (MODELS[d.o.m]?.cut?.[2] || 2.15) * s[1];
    const rad = d.o.r * RAD;
    d.bar = {x: d.o.x, v: d.o.v, c: cos(rad), s: sin(rad), x1: -w_, x2: w_, v1: -.06, v2: .06, y1: d.y, y2: d.y + h_, step: false, mat: 'door', door: true, off: false};
    Own.place.add(d.bar);
    return d.bar;
  },
  setBossLock(on) {
    for (const d of this.bossDoors()) {
      d.shut = !!on;
      d.open = false;
      if (on) {
        this.ensureDoorBar(d).off = false;
        Own.place.swing.set(d.o.id, 0);
      } else {
        d.dayShut = false;
        if (d.bar) d.bar.off = true;
      }
    }
  },
  toggleConferenceDoor() {
    const d = this.conferenceDoor();
    if (!d || d.shut) return;
    const shut = !d.dayShut;
    d.dayShut = shut;
    d.open = !shut;
    d.slow = 0;
    this.ensureDoorBar(d).off = !shut;
    this.bossSfx(shut ? 'close' : 'open');
  },
  bossSfx(kind) {
    if (typeof Voice !== 'undefined' && !Voice.on) return;
    if (typeof Night === 'undefined' || !Night.c) return;
    const o = Night.from(kind === 'close' || kind === 'open' ? 9.6 : 8.25, kind === 'close' || kind === 'open' ? 10.05 : 7.8, .22);
    if (kind === 'slam') {
      Night.tone(o, 110, 42, .22, .35, {type: 'triangle', cut: 420, soft: .004});
      Night.tone(o, 65, 32, .32, .28, {type: 'sine', cut: 220, at: .02, soft: .008});
    } else if (kind === 'knock') {
      for (let i = 0; i < 3; i++) Night.tone(o, 180 + i * 12, 85, .07, .24, {type: 'triangle', cut: 580, at: i * .16, soft: .003});
    } else if (kind === 'close') {
      Night.tone(o, 150, 68, .11, .20, {type: 'triangle', cut: 480, soft: .004});
      Night.tone(o, 320, 210, .05, .12, {type: 'square', cut: 900, at: .09, soft: .002});
    } else if (kind === 'open') {
      Night.tone(o, 290, 190, .05, .11, {type: 'square', cut: 820, soft: .002});
    }
  },
  kickFromBoss(w, finalThrow = false, fromCup = true) {
    if (!w || this.bossKicking || this.drag) return;
    this.bossKicking = true;
    this.close();
    this.bossKickSoon = 0;
    this.bossFinalKickT = 0;
    this.bossStayKick = false;
    this.in_ = 0;
    const d = this.by.Boss, aid = this.by.Assistant;
    if (!aid) { this.bossKicking = false; return; }
    const inConf = d?.at === 'head' || (w.x > 9.55 && w.v > 5.35);
    if (aid.off || aid.f !== 2) this.set(aid, inConf ? 'tableA' : 'beside');
    aid.off = false; aid.sit = false; aid.f = 2;
    aid.y = Own.place.ground(aid.x, aid.v, (Own.ys?.[2] ?? 7) + .6);
    const openNear = (x, v, ax, av) => {
      for (const dr of this.bossDoors()) {
        if (hypot(dr.o.x - x, dr.o.v - v) < 2.2 || hypot(dr.o.x - ax, dr.o.v - av) < 2.2) {
          dr.shut = false; dr.dayShut = false; dr.open = true;
          if (dr.bar) dr.bar.off = true;
        }
      }
    };
    let path, shoveTo, shoveDir;
    if (inConf) {
      path = [[w.x, w.v]];
      if (w.x > 13.6) path.push([14.6, 6.6], [10.25, 6.6]);
      else if (w.x > 10.9 && w.v > 7.2) path.push([10.25, min(w.v, 6.65)]);
      else if (w.x > 10.4) path.push([10.25, cl(w.v, 6.65, 10.05)]);
      path.push([10.25, 10.05], [9.6, 10.05], [8.55, 9.90]);
      shoveDir = [-.96, -.26];
      shoveTo = [7.55, 9.64];
    } else {
      path = [[w.x, w.v]];
      if (w.x > 10.1 && w.v < 3.4) path.push([10.5, 3.8], [8.25, 4.1]);
      else path.push([8.25, max(3.6, min(w.v, 4.6))]);
      path.push([8.25, 5.32], [8.25, 6.55], [8.25, 7.8], [8.25, 8.7]);
      shoveDir = [-.52, .85];
      shoveTo = [7.72, 9.52];
    }
    const line = this.pickBossThrowLine(finalThrow);
    this.startDrag({
      actor: aid, w, f: 2, path, shoveTo, shoveDir,
      onDoorOpen: openNear,
      onShove: () => {
        this.lines = []; this.line = 0; this.now = null;
        this.bossThrowRecent = 6.5;
        this.say([aid.name, line]);
      },
      onDone: () => {
        this.bossSfx('slam');
        this.setBossLock(true);
        this.bossBanLeft = 150; // 2.5 in-game hours
        this.bossCupBan = !!fromCup;
        this.bossLastM = Sky.shown();
        this.set(aid, d?.at === 'head' ? 'tableA' : 'beside');
        this.bossThrowRecent = max(this.bossThrowRecent, 5.0);
        if (finalThrow) {
          this.say(.55, ['Boss', 'Let him enjoy. It’s only for a few days.'], .45, ['Assistant', 'Yes sir. Noted.']);
        }
        this.bossKicking = false;
      },
    });
  },
  knockBossDoor() {
    this.bossSfx('knock');
    // They answer through the door, one line at a time: knocking faster doesn't make them talk for longer
    if (this.now && this.t < (this.doorNext || 0)) return;
    this.doorNext = this.t + 1.7; this.doorTalk = this.t + 6; this.lines = []; this.line = 0; this.now = null;
    const m = Sky.shown();
    if (m > this.CLOSE || m < this.OPEN) {
      this.say(['', 'No answer.']);
      return;
    }
    let idx = floor(random() * this.BOSS_KNOCK_LINES.length);
    if (idx === this.bossLastKnock) idx = (idx + 1) % this.BOSS_KNOCK_LINES.length;
    this.bossLastKnock = idx;
    this.say(this.BOSS_KNOCK_LINES[idx]);
  },
  offerBossDoor(w, try_) {
    if (w.f !== 2) return;
    if (this.isBossBanned()) {
      for (const d of this.bossDoors()) {
        try_(d.o.x, d.o.v, w.y, 1.9, {p: [d.o.x, d.y + 1.15, d.o.v], text: 'Knock', do: () => this.knockBossDoor()});
      }
      return;
    }
    const cd = this.conferenceDoor();
    if (cd && !cd.shut) {
      try_(cd.o.x, cd.o.v, w.y, 1.9, {p: [cd.o.x, cd.y + 1.15, cd.o.v], text: cd.dayShut ? 'Open door' : 'Close door', do: () => this.toggleConferenceDoor()});
    }
  },
  /** He sits at his laptop, never alone, and looks up when somebody comes in. */
  boss(dt, w) {
    const mNow = Sky.shown();
    if (this.bossBanLeft > 0) {
      if (this.bossLastM !== null) {
        const dm = (mNow - this.bossLastM + 1440) % 1440;
        if (dm > 0 && dm < 720) this.bossBanLeft = max(0, this.bossBanLeft - dm);
      }
      this.bossLastM = mNow;
      if (this.bossBanLeft <= 0) {
        this.setBossLock(false);
        if (this.bossCupBan) {
          this.bossWarned = true;
          this.bossWarnedSaid = false;
        }
        this.bossCupBan = false;
      }
    } else {
      this.bossLastM = mNow;
    }
    if (this.bossKickSoon > 0 && (this.bossKickSoon -= dt) <= 0) {
      this.kickFromBoss(w, false, !this.bossStayKick);
      return;
    }
    if (this.bossFinalKickT > 0 && (this.bossFinalKickT -= dt) <= 0) {
      this.kickFromBoss(w, true, true);
      return;
    }
    const d = this.by.Boss, a = this.by.Assistant; if (d.off || d.path || w.f !== 2 || abs(w.y - d.y) > 1) { this.in_ = 0; if (this.bossStayKick) { this.bossKickSoon = 0; this.bossStayKick = false; } return; } const inn = d.at === 'boss' ? w.x > 7 && w.x < 15.6 && w.v > .2 && w.v < 5.1 : w.x > 9.6 && w.v > 5.6 && w.v < 11; if (d.kickedT > 0) { d.kickedT = max(0, d.kickedT - dt); if (!inn) this.in_ = 0; return; } if (!inn) { this.in_ = 0; if (this.bossStayKick) { this.bossKickSoon = 0; this.bossStayKick = false; } return; }
    const holdingCup = typeof Bag !== 'undefined' && Bag.held === 'coffee';
    const holdingWet = holdingCup && (Bag.coffeeMeta?.fill ?? 0) > .05;
    if (this.bossWarned && !this.bossWarnedSaid && holdingWet && !this.now && !this.with) {
      this.bossWarnedSaid = true;
      this.in_ = 13;
      this.say(['Boss', 'You brought coffee again to throw? Do it once more and you’re fired.']);
      return;
    }
    const t = this.in_, n = this.in_ += dt; if (this.with || this.now) { this.in_ = t; /* pause timer while dialogue plays */ return; } const said = at => t < at && n >= at;
    if (d.at === 'head') { if (said(.5)) { holdingCup ? this.say(['Officer', '…'], .4, ['Boss', 'Meeting is going on. Close the door, please.']) : this.faces(d, w, 9, 1.2, ['Officer', '…'], ['Boss', 'Meeting is going on. Close the door, please.']); } if (said(9)) this.say(['Assistant', 'You heard sir.']); if (said(18) && !this.bossKickSoon && !this.bossFinalKickT) { this.say(['Assistant', 'Get out right now. We’re in a meeting.']); this.bossStayKick = true; this.bossKickSoon = 1.9; } return; }
    if (said(.9)) { const line = this.met ? 'You again. What happened now?' : 'Yes, yes. You need something?'; holdingCup ? this.say(['Boss', line]) : this.faces(d, w, 8, ['Boss', line]); this.met = true; } if (said(12)) this.say(['Boss', 'Please go now. I’m working.']); if (said(24)) this.say(['Assistant', 'Sir has a meeting. Come later, please.']); if (said(36)) this.say(['Boss', 'Out. Now.']); if (said(44) && !this.bossKickSoon && !this.bossFinalKickT) { this.say(['Assistant', 'Out. Now. I’m not asking again.']); this.bossStayKick = true; this.bossKickSoon = 1.9; }
  },
  school(dt, w, m) {
    this.class_ = null; if (w.x < 30 || !w.f) return; for (const k of this.classes) if (k.f === w.f && abs(k.x - w.x) + abs(k.v - w.v) < 26 && k.on) { const r = Own.roomAt(w), inn = r?.set?.has(floor(k.key[0] / .25) + ',' + floor(k.key[1] / .25)); k.look = (k.look || 0) + ((inn ? 1 : 0) - (k.look || 0)) * min(1, dt * 3); if (inn && !k.in && this.t - k.seen > 8 && !this.now && !this.with) { const l = this.one('class', this.awake ? [...Talk.class, ...Talk.classDark] : Talk.class), z = l.at(-1); if (k.t && z[0] === 'Teacher' && this.answers(z[1]).length) this.faces(k.t, w, 10, ...l); else this.say(...l); } if (inn) k.seen = this.t; k.in = inn; } else k.in = false;
  },
  /** Send a splashed NPC to wash their shirt at their floor's toilet via real A* pathfinding (Boss on floor 2 uses his locked private toilet). */
  sendToWash(p, w) {
    if (!p || p.off || p.washJob || this.bossKicking || p.id === 'Hostel guard' || p.id === 'Hostel warden' || p.id === 'Warden' || p.id === 'Guard') return;
    const f = p.f ?? 0;
    const isBoss = p.id === 'Boss' && f === 2;
    const washDoor = isBoss ? Own.place?.doors?.find(d => d.f === 2 && hypot(d.o.x - 13.2, d.o.v - .66) < .8) : null;
    p.washJob = {
      phase: 'wait', t: isBoss ? 4.6 : 3.8, f, isBoss,
      origX: p.x, origV: p.v, origH: p.h, origSit: p.sit, origChair: p.chair || null,
      door: washDoor,
    };
  },
  /** Between the sofas and the low table to his own bathroom: too narrow for the walking grid. */
  TO_BATH: [[10.6, 3.4], [10.86, 3.08], [11.0, 2.9], [11.3, 2.72], [12.0, 2.5], [12.0, 1.2], [12.55, .72]],
  setWashDoor(door, open) {
    if (!door) return;
    door.shut = !open;
    door.open = !!open;
    if (door.bar) door.bar.off = !!open;
  },
  stepWashJob(p, dt) {
    const j = p.washJob; if (!j) return false;
    if (p.off) { if (j.isBoss) this.setWashDoor(j.door, false); p.washJob = null; return false; }
    if (j.phase === 'wait') {
      if ((j.t -= dt) <= 0) {
        p.mad = 0; p.h0 = undefined;
        p.sit = false; p.chair = null; p.held = 0; p.end = null;
        p.path = null; p.job = null; p.stuckT = 0; p.reroutes = 0;
        if (j.isBoss) {
          // Keep private toilet locked until he reaches the outside of the door (12.55, 0.72) via Own.route
          this.setWashDoor(j.door, false);
          p.legs = [[...this.TO_BATH[0], 2]];
          j.phase = 'near';
          return false;
        } else {
          // Route cleanly via real doorways and around interior partitions using Own.route
          p.legs = p.look?.she
            ? [[-18.75, 14.3, j.f], [-18.55, 16.4, j.f]]
            : [[-12.9, 14.3, j.f], [-14.0, 15.8, j.f], [-13.05, 17.4, j.f]];
        }
        j.phase = 'go';
        return false;
      }
      p.go = 0;
      if (!p.sit) p.h = ang(p.h + cl(ang(atan2(this.w.x - p.x, this.w.v - p.v) - p.h), -5 * dt, 5 * dt)); // whoever has thrown it is looked at
      return true;
    }
    if (j.phase === 'near' || j.phase === 'go' || j.phase === 'enter' || j.phase === 'exit' || j.phase === 'out' || j.phase === 'back') {
      // Let Folk.move() drive p.legs + Own.route A* pathfinding around every wall, table, and doorway
      if (p.path || p.job || p.legs?.length) return false;
      const there = (x, v) => hypot(p.x - x, p.v - v) < 1.3, stay = () => { if (j.isBoss) this.setWashDoor(j.door, false); p.x = j.origX; p.v = j.origV; p.h = j.origH; p.sit = j.origSit; p.chair = j.origChair; p.go = 0; p.washJob = null; return false; };
      if (j.phase === 'near') {
        if (!there(...this.TO_BATH[0])) return stay(); // no way there: they don't wash in the middle of the room
        p.path = this.TO_BATH.slice(1).map(q => [...q]); p.legs = [[...this.TO_BATH.at(-1), 2]]; j.phase = 'go';
        return false;
      }
      if (j.phase === 'go') {
        if (!(j.isBoss ? there(12.55, .72) : p.look?.she ? there(-18.55, 16.4) : there(-13.05, 17.4))) return stay();
        if (j.isBoss) {
          this.setWashDoor(j.door, true);
          p.legs = [[13.85, .72, 2], [14.75, 1.35, 2]];
          j.phase = 'enter';
          return false;
        }
        j.phase = 'wash'; j.t = 5.0; p.go = 0;
        return true;
      }
      if (j.phase === 'enter') {
        this.setWashDoor(j.door, false);
        j.phase = 'wash'; j.t = 6.0; p.go = 0;
        return true;
      }
      if (j.phase === 'exit') {
        this.setWashDoor(j.door, false);
        p.path = this.TO_BATH.slice(0, -1).reverse().map(q => [...q]); p.legs = [[...this.TO_BATH[0], 2]];
        j.phase = 'out';
        return false;
      }
      if (j.phase === 'out') {
        p.legs = [[j.origX, j.origV, j.f]];
        j.phase = 'back';
        return false;
      }
      // Finished returning to original seat/spot
      if (j.isBoss) this.setWashDoor(j.door, false);
      p.x = j.origX; p.v = j.origV; p.h = j.origH; p.sit = j.origSit; p.chair = j.origChair; p.go = 0;
      p.washJob = null;
      return false;
    }
    if (j.phase === 'wash') {
      p.go = 0;
      const [bx, bv] = j.isBoss ? [15.42, 1.35] : p.look?.she ? [-19.23, 16.4] : [-12.37, 17.4];
      p.h = ang(p.h + cl(ang(atan2(bx - p.x, bv - p.v) - p.h), -4.5 * dt, 4.5 * dt));
      if ((j.t -= dt) <= 0) {
        p.stain = 0; p.stainCol = null;
        p.path = null; p.job = null; p.stuckT = 0; p.reroutes = 0;
        if (j.isBoss) {
          this.setWashDoor(j.door, true);
          p.legs = [[13.85, .72, 2], [12.55, .72, 2]];
          j.phase = 'exit';
        } else {
          p.legs = [[j.origX, j.origV, j.f]];
          j.phase = 'back';
        }
        return false;
      }
      return true;
    }
    return false;
  },
  /** At night (10 PM–5 AM, outside haunt hours) the gate guard watches closely and challenges anyone coming in. */
  gate(dt, w, m) {
    const p = this.by.Guard; if (!p || p.off || p.path) return;
    const night = m >= 1320 || m < 300;
    if (!night) { this.gateAsked = 0; this.gateIn = false; this.gateBack = false; if (!this.with?.g.includes(p)) p.to = undefined; return; }
    if (w.f === 0 && w.v > -35) this.gateIn = true;
    const d = w.f === 0 && !this.blocked(w, p.x, p.v, p.y) ? hypot(p.x - w.x, p.v - w.v) : 99;
    if (!this.with?.g.includes(p)) p.to = d < 8.5 ? atan2(w.x - p.x, w.v - p.v) : undefined;
    if (document.body.classList.contains('title') || document.body.classList.contains('touring') || Desk.on || Lore.reading) return;
    if (!this.gateAsked && d < 5.2 && !this.with && !this.now && !this.lines.length) {
      this.gateAsked = 1;
      if (m >= 210 && m < 300) this.faces(p, w, 7.5, ['Guard', 'So early you came?'], .45, ['Guard', 'Nothing opens before nine. Take your things, or come when it’s day.']);
      else if (m < 170) this.faces(p, w, 7.5, ['Guard', 'Oi! Stop, stop.'], .45, ['Guard', 'It’s after twelve. Who comes to office now?']);
      else this.faces(p, w, 7.5, ['Guard', 'One minute.'], .35, ['Guard', 'Everybody went home long back. Why did you come again?']);
      return;
    }
    if (this.gateAsked === 1 && !this.with && !this.now && !this.lines.length && w.f === 0 && w.v > -49) {
      this.gateAsked = 2;
      if (m >= 210 && m < 300) this.say(['Guard', 'The office opens at nine, I’m telling you.']);
      else this.say(['Guard', 'Hey! Where are you going like that?'], .5, ['Guard', '…Okay, go. Afterwards don’t come running to me.']);
      return;
    }
    if (this.gateIn && !this.gateBack && this.gateAsked === 2 && d < 4.5 && !this.with && !this.now && !this.lines.length) {
      this.gateBack = true;
      if (m >= 210 && m < 300) this.faces(p, w, 6.5, ['Guard', 'Got your things? Go home and sleep now.']);
      else this.faces(p, w, 6.5, ['Guard', 'So fast you came back? You saw something?']);
    }
  },
  /** Around 6 PM the Boss chats with staff on the Admin Porch, then his hatchback drives up to take him home. */
  bossEve(dt, w, m) {
    if (m < 1078 || m > 1089) { this.bossEv = null; for (const id of ['Boss', 'Assistant', 'Officer']) if (this.by[id]) { this.by[id].bossLeave = false; this.by[id].bossGone = false; } return; }
    const boss = this.by.Boss, aid = this.by.Assistant, off = this.by.Officer;
    if (!boss || boss.off || boss.riding || boss.bossGone) {
      if (aid && !aid.off && aid.at === 'bossAid' && !aid.path && !aid.legs?.length && !this.with?.g.includes(aid)) { aid.sent = ''; aid.bossGone = true; }
      if (off && !off.off && off.at === 'bossGuest' && !off.path && !off.legs?.length && !this.with?.g.includes(off)) { off.sent = ''; off.bossGone = true; }
    }
    if (!boss || boss.off || boss.riding || boss.bossLeave || boss.bossGone || boss.at !== 'bossPorch' || boss.path || boss.legs?.length) return;
    const e = this.bossEv ||= {t: 0, seen: false, chatted: false, called: false, boarding: false};
    const talkTo = off && !off.off && off.at === 'bossGuest' ? off : aid && !aid.off && aid.at === 'bossAid' ? aid : null;
    if (!this.with?.g.includes(boss) && talkTo) boss.to = atan2(talkTo.x - boss.x, talkTo.v - boss.v);
    if (aid && !aid.off && aid.at === 'bossAid' && !this.with?.g.includes(aid)) aid.to = atan2(boss.x - aid.x, boss.v - aid.v);
    if (off && !off.off && off.at === 'bossGuest' && !this.with?.g.includes(off)) off.to = atan2(boss.x - off.x, boss.v - off.v);
    const quiet = document.body.classList.contains('title') || document.body.classList.contains('touring') || Desk.on;
    if (!e.seen && !quiet && w.f === 0 && hypot(boss.x - w.x, boss.v - w.v) < 16) e.seen = true;
    if (!e.seen) return;
    e.t += dt;
    if (e.t >= 0.4 && !e.called) {
      e.called = true;
      Rides.callBossCar();
    }
    if (e.t >= 1.0 && !e.chatted && !quiet && !this.with && !this.now && !this.lines.length) {
      e.chatted = true;
      if (w.f === 0 && hypot(boss.x - w.x, boss.v - w.v) < 18) {
        const hasOff = off && !off.off && off.at === 'bossGuest';
        const chats = [
          hasOff
            ? [['Boss', 'I’m late for the Secretariat meeting. Send me the minutes by night.'], .25, ['Assistant', 'Yes, sir. Car is coming, sir.']]
            : [['Boss', 'I’m already late. Send me the minutes by night.'], .25, ['Assistant', 'Yes, sir. Car is coming, sir.']],
          [['Boss', 'Finish by six, everybody. I’m leaving.'], .25, ['Assistant', 'Yes, sir. Car has come, sir.']],
          [['Boss', 'Tell everybody not to sit late. I’m going.'], .25, ['Assistant', 'I’ll put it in the group, sir.']],
        ];
        this.say(...chats[floor(random() * chats.length)]);
      }
    }
    const hasCompany = (aid && !aid.off && aid.at === 'bossAid' && !aid.path) || (off && !off.off && off.at === 'bossGuest' && !off.path);
    if (Rides.bossCarReady && (e.t >= 4.5 || !hasCompany && e.t >= 1.8) && !e.boarding && !this.with?.g.includes(boss)) {
      e.boarding = true;
      if (!quiet && !this.now && !this.lines.length && w.f === 0 && hypot(boss.x - w.x, boss.v - w.v) < 18) {
        this.say(['Boss', 'Car has come. Okay, good evening, everybody.']);
      }
      setTimeout(() => {
        if (aid && !aid.off && aid.at === 'bossAid') { aid.sent = ''; aid.bossGone = true; }
        if (off && !off.off && off.at === 'bossGuest') { off.sent = ''; off.bossGone = true; }
      }, 2000);
      const door = Rides.bossDoor();
      boss.bossLeave = true; boss.at = 'bossBoard'; boss.was = ''; boss.pace = 1.48;
      boss.legs = [[door.x, door.v, 0]];
      boss.end = {...door, off: false, k: '', rideBoss: true};
    }
  },
  /** Passing evening goodnight greetings as people head out between 5:45 PM and 7:00 PM. */
  passBye(dt, w, m) {
    if (m < 1065 || m >= 1140) return;
    if (this.greetCd > 0) this.greetCd -= dt;
    if (this.greetCd > 0 || this.with || this.now || this.lines.length || Desk.on || document.body.classList.contains('title') || document.body.classList.contains('touring')) return;
    for (const p of this.all) {
      if (p.off || p.greeted || !p.path || !p.end?.off || abs(p.y - w.y) > 1.2) continue;
      if (hypot(p.x - w.x, p.v - w.v) < 3.2 && this.canSee(p, w, 0)) {
        p.greeted = true; this.greetCd = 10;
        this.say([p.name, Talk.passBye[floor(random() * Talk.passBye.length)]]);
        break;
      }
    }
  },
  /** True if an ambient crowd NPC should be both drawn and interactable under the current Gfx.crowd preset. */
  isCrowdDrawn(kind, idx, p) {
    if (this.with && (this.with.p === p || this.with.g?.includes(p))) return true;
    const cm = typeof Gfx !== 'undefined' ? Gfx.crowd : 'normal';
    if (cm === 'story') return false;
    if (kind === 'walker') return cm === 'normal' || idx % 2 === 0;
    if (kind === 'extra') return cm === 'normal' || idx % 3 === 0;
    return true;
  },
  /** True only when the single subtle unseen sideline presence is active (Folk.awake-gated, safe for presentation mode). */
  unseenOn(w) {
    return this.awake && this.here && !Haunt.on && !this.unseen.talked && !!w && w.f === 0 && typeof Badminton !== 'undefined' && !Badminton.play && !(typeof Volleyball !== 'undefined' && Volleyball.play) && !!Badminton.windowOf(Sky.shown());
  },
  /** Open the single subtle mystic conversation by the badminton court sideline. */
  openUnseen(w) {
    const [ux, uv] = this.unseen.spot, uy = Own.place.ground(ux, uv, .2);
    const anchor = {x: ux, v: uv, y: uy, f: 0, off: false, name: '…', like: 'unseen', look: {she: true}};
    this.open(anchor, w, true);
    this.say(['…', 'You can take my turn.']);
  },
  /** If the player spoke to the unseen presence, a passing visible person briefly reacts and hints at the bonfire. */
  tickUnseenPass(dt, w) {
    if (!this.unseen.talked || this.unseen.passedAsked) return;
    const elapsed = this.t - this.unseen.at;
    if (elapsed <= 4 || elapsed >= 240) return;
    if (this.with || this.now || this.lines.length || Desk.on || (typeof Carrom !== 'undefined' && Carrom.play) || (typeof Badminton !== 'undefined' && Badminton.play) || (typeof Volleyball !== 'undefined' && Volleyball.play) || document.body.classList.contains('title') || document.body.classList.contains('touring')) return;
    const pool = [...this.all, ...(typeof Badminton !== 'undefined' ? Badminton.shownCast(Badminton.cast, false) : [])];
    for (const p of pool) {
      if (p.off || ['Boss', 'Sage', 'Woman', 'Sweeper'].includes(p.id) || abs((p.y || 0) - w.y) > 1.2) continue;
      if (hypot(p.x - w.x, p.v - w.v) < 4.2 && this.canSee(p, w, 0)) {
        this.unseen.passedAsked = true;
        this.know.add('ghost');
        this.say([p.name, 'Wait… who were you talking to back there? Not the one they talk about at the bonfire, right?']);
        break;
      }
    }
  },
  // ---- In the way, in the picture ----
  things() { return this.here && this.ready ? [...this.all.filter(p => !p.off), ...(typeof Mess !== 'undefined' ? Mess.people() : [])] : []; },
  /** Pushed away: read by main.js. */
  shoved(dt) { const s = this.shove; if (!s) return null; if ((s.t -= dt) <= 0) this.shove = null; return s; },
  offer(w = this.w) {
    if (!this.here || !this.ready || !w || Desk.on || (typeof Endings !== 'undefined' && Endings.on)) return null; if (Lore.reading) return {fixed: true, text: 'Close', do: () => Lore.shut()}; if (this.with && this.now) return {fixed: true, mid: true, text: 'Next', do: () => this.skip()}; if (this.with?.asked) return null; const busy = !!this.with; let best = null, close = null, least = busy ? .4 : .75, wide = 9; /* whoever looks at something else while nobody speaks can use that */ const try_ = (x, v, y, far, q) => { const d = hypot(x - w.x, v - w.v); if (d > far || abs(y - w.y) > 1.3 || this.blocked(w, x, v, y)) return; const a = d < .35 ? 0 : abs(ang(atan2(x - w.x, v - w.v) - w.h)), k = a + d * .1; if (k < least) { least = k; best = q; } else if (!busy && k < wide && d < 1.7 && a < (d < 1 ? 1.75 : 1.2)) { wide = k; close = q; } /* right beside it nobody has to aim */ };
    const m = Sky.shown(), folk = [
      ...this.all, ...(typeof Mess !== 'undefined' ? Mess.people() : []),
      ...(this.empty ? [] : [
        ...this.olds.filter((p, i) => this.isCrowdDrawn('extra', i, p)),
        ...Own.place.folk.filter((p, i) => this.isCrowdDrawn('walker', i, p)),
      ]),
      ...this.extras.filter((p, i) => p.on && p.f === w.f && this.isCrowdDrawn('extra', i, p)),
      ...this.classes.filter(k => k.f === w.f && k.t && k.on && this.isCrowdDrawn('teacher', 0, k.t)).map(k => k.t),
    ]; if (!busy) for (const p of folk) if (p.id === 'Woman') { const q = !p.off && Fortune.offer(p); if (q && this.free(w, p)) try_(p.x, p.v, p.y, 2.6, q); } else if (!p.off && !(p.path && p.runs) && this.free(w, p)) try_(p.x, p.v, p.y, p.id === 'Sage' ? 2.9 : 2.5, {p: [p.x, p.y + (p.id === 'Sage' ? .70 : p.sit ? 1.05 : 1.35), p.v], text: 'Talk', do: () => this.open(p, w)}); if (!busy && this.unseenOn(w)) { const [ux, uv] = this.unseen.spot, uy = Own.place.ground(ux, uv, .2); try_(ux, uv, uy, 2.2, {p: [ux, uy + 1.25, uv], text: 'Talk', do: () => this.openUnseen(w)}); } if (!busy && !w.f && !Sky.powerOff()) for (const b of this.bio) if (!b.q.length) try_(b.x, b.v, w.y, 1.6, {p: [b.x, w.y + 1.25, b.v], text: Bio.label(b), do: () => Bio.press(b, w)}); if (!busy && !w.f && this.dogsOn()) for (const d of this.dogs) try_(d.x, d.v, d.y, 2.0, {p: [d.x, d.y + .65, d.v], text: 'Pet dog', do: () => this.petDog(d)}); if (!busy && typeof Cricket !== 'undefined') Cricket.offers(w, try_); this.offerBossDoor(w, try_); Lore.offers(w, try_); if (typeof Coffee !== 'undefined') Coffee.offers(w, try_); if (typeof Wash !== 'undefined') { Wash.offerStall?.(w, try_); Wash.offerPee?.(w, try_); } Pintu.offers(w, try_); if (typeof Badminton !== 'undefined') Badminton.offers(w, try_); if (typeof Volleyball !== 'undefined') Volleyball.offers(w, try_); if (typeof Carrom !== 'undefined') Carrom.offers(w, try_); Hostel.offers(w, try_); Home.offers(w, try_); best ||= close; if (best && busy) { const f = best.do; best = {...best, do: () => { this.close(); f(); }}; } return best;
  },
  /** True if a wall, pillar, closed door, or cubicle divider (height > 1.17 m) lies between the player and (x, v). Desks (0.76 m) and counters (1.07 m) do not block. */
  blocked(w, x, v, y) {
    const d = hypot(x - w.x, v - w.v);
    if (d < .48) return false;
    const y0 = min(w.y, y ?? w.y) + 1.05;
    for (let k = .22; k < d - .24; k += .10) {
      if (Own.place.hit(mix(w.x, x, k / d), mix(w.v, v, k / d), .04, y0, .50)) return true;
    }
    return false;
  },
  /** True if NPC [p] is on the same floor, roughly facing [w], with no wall/closed door/divider between them. */
  canSee(p, w, minDot = .18) {
    if (!p || !w || (p.f ?? 0) !== w.f || abs((p.y || 0) - w.y) > 1.2) return false;
    const dx = w.x - p.x, dv = w.v - p.v, d = hypot(dx, dv);
    if (d > .55 && (dx * sin(p.h) + dv * cos(p.h)) / d < minDot) return false;
    return !this.blocked(w, p.x, p.v, p.y);
  },
  /** No wall or cubicle divider between them; a desk doesn't count. */
  free(w, p) { const d = hypot(p.x - w.x, p.v - w.v); return d <= 2.6 && !this.blocked(w, p.x, p.v, p.y); },
  draw(r) {
    if (!this.here || !this.ready || !this.w) return; const w = this.w, m = Sky.shown(), t = this.t, eye = w, crowdMode = typeof Gfx !== 'undefined' ? Gfx.crowd : 'normal', npcFar = typeof Gfx !== 'undefined' ? Gfx.distCfg().npc : 95, lens = !!Haunt.lens, see = (p, far) => { const dx = p.x - eye.x, dv = p.v - eye.v, d = hypot(dx, dv); return d < far && (d < 3 || dx * sin(eye.h) + dv * cos(eye.h) > d * .15); }, fig = (p, how) => Photos.figure(r, ...(how.at_ || [p.x, p.y, p.v]), p.look, how); Pintu.draw(r, w); r.rise = 0; const talks = p => this.now?.who && (this.now.who === p.id || this.now.who === p.name && (!this.with || this.with.g.includes(p))) ? .5 + .5 * sin(t * 13 + sin(t * 7)) : 0;
    for (const p of this.all) if (!p.off && see(p, min(w.f || p.f ? 34 : 95, npcFar))) {
      const talking = this.with?.g.includes(p), to = talking ? ang(atan2(w.x - p.x, w.v - p.v) - p.h) : 0, torso = p.sit ? (p.eye || 0) : 0;
      const isHradhe = p.id === 'Hradhe', hradheSway = isHradhe && !Haunt.calm && (talking || p.at === 'sofa2') ? sin(t * 2.15) * .15 : 0;
      const face = talking && p.id !== 'Woman' ? (p.sit ? cl(to - torso + hradheSway, -1.1, 1.1) : cl(to + hradheSway, -.9, .9)) : (isHradhe && hradheSway ? hradheSway : undefined);
      const bioK = p.bioArm > .001 ? sm(p.bioArm) : 0, pw = p.look.wide || 1;
      const phoneW = this.isPhoneWatch(p);
      const scroll = phoneW && !Haunt.calm ? .014 * sin(t * 2.4 + p.n) : 0;
      const isSweeper = p.id === 'Sweeper';
      const isSweeping = isSweeper && p.sweeping && !talking;
      const ph = p.sweepPh || 0;
      const sw = isSweeping && !Haunt.calm ? sin(ph) + .18 * sin(ph * 2) : 0;
      const lift = isSweeping && !Haunt.calm ? max(0, -cos(ph)) * .055 : 0;
      const walkSw = isSweeper && !isSweeping && !talking && p.go > .05 && !Haunt.calm ? sin(p.gait * PI / .72) * p.go : 0;
      const swRH = isSweeping ? [.11 + sw * .15, 1.04 - .025 * abs(sw), .26 + .04 * sw]
        : isSweeper && talking ? [.24, 1.06, .18]
        : [.24, .88 + .02 * abs(walkSw), .12 + .12 * walkSw];
      const swRE = isSweeping ? [.25 + sw * .06, 1.18, .06]
        : isSweeper && talking ? [.27, 1.14, -.02]
        : [.27, 1.12, -.02 + .04 * walkSw];
      const swLH = [-.02 + sw * .23, .83 + lift * .5, .36 + .06 * sw];
      const swLE = [-.20 + sw * .09, 1.06, .14];
      const whatPose = p.gesture === 'what' && (p.gestureT || 0) > 0;
      const shrugBob = whatPose && !Haunt.calm ? .020 * sin(t * 9.5) * min(1, p.gestureT) : 0;
      const dragPose = p.dragPose || '', dp = p.dragPull || 0;
      const scanArms = dragPose === 'grab'
        ? q => q > 0 ? [[.10 * pw, 1.36, .52], [.24 * pw, 1.22, .22]] : [[-.18 * pw, 1.18, .26], [-.25 * pw, 1.12, .06]]
        : dragPose === 'pull'
        ? q => q > 0 ? [[.08 * pw, 1.34 - .03 * dp, .54 + .04 * dp], [.22 * pw, 1.20, .24]] : [[-.20 * pw, 1.16, .34], [-.26 * pw, 1.10, .10]]
        : dragPose === 'shove'
        ? q => [[q * .18 * pw, 1.30, .58], [q * .26 * pw, 1.22, .28]]
        : whatPose
        ? q => q > 0
          ? [[.37 * pw, 1.16 + shrugBob, .24], [.29 * pw, 1.11 + shrugBob, .05]]
          : [[-.35 * pw, 1.24 + shrugBob, .28], [-.27 * pw, 1.12 + shrugBob, .07]]
        : bioK > .01
        ? q => q > 0 ? [[mix(.27 * pw, .12, bioK), mix(.82, 1.22, bioK), mix(.02, .35, bioK)], [mix(.27 * pw, .22, bioK), mix(1.10, 1.08, bioK), mix(-.03, .15, bioK)]] : null
        : isSweeping ? q => q > 0 ? [swRH, swRE] : [swLH, swLE]
        : isSweeper ? q => q > 0 ? [swRH, swRE] : null
        : phoneW ? q => q > 0 ? [[.056, 1.155 + scroll, .295], [.21, 1.14, .08]] : [[-.056, 1.148, .295], [-.21, 1.14, .08]]
        : p.act === 'dog' ? q => q > 0 ? [[.08, .76 + .04 * sin(t * 7), .36], [.18, 1.02, .16]] : [[-.24, .88, .08], [-.26, 1.12, -.02]] : null;
      const actLean = dragPose === 'pull' ? -.08 * dp : dragPose === 'shove' ? .14 : isSweeping ? (.17 + (Haunt.calm ? 0 : .02 * abs(sw))) : phoneW ? (p.sit ? .14 : .11) : p.act === 'dog' ? .24 : (p.act === 'lamp' || p.act === 'moon') ? -.09 : 0;
      const isBP = p.id === 'Pintu' && this.pintuBlind() || !!p.cane; // [cane]: the blind visitor (visit-more.js)
      const isBPWalk = isBP && !p.sit;
      const isSage = p.id === 'Sage';
      const bpTap = isBPWalk && p.go > .08 && !Haunt.calm ? .10 * sin(p.gait * PI / .72) : 0;
      const bpSk = isBPWalk ? (p.bpScanK || 0) : 0;
      const bpLean = isBPWalk ? .06 + .05 * bpSk : isSage ? Bender.LEAN : actLean;
      const bpArms = isBPWalk
        ? q => q < 0
          ? [[-.22 * pw - bpTap * .28, .92, .22], [-.25 * pw, 1.13, .08]]
          : [[.14 * pw, 1.14 - .09 * bpSk, .28 + .08 * bpSk], [.24 * pw, 1.10 - .03 * bpSk, .10]]
        : scanArms;
      fig(p, {lean: p.id === 'Hostel guard' && p.sit ? .16 + .015 * sin(t * 1.1) * !Haunt.calm : bpLean, shut: isSage || p.id === 'Hostel guard' && p.sit, ...(isSage ? Bender.pose(t) : null), ...(isHradhe && (talking || p.at === 'sofa2' || sin(t * .55 + 1.1) > .1) ? {squint: true} : null), dark: isBP, h: p.h + torso, ...(face !== undefined && !isSage ? {face} : null), ...(bpArms ? {arms: bpArms} : null), sit: isSage ? 'floor' : p.sit, gait: p.gait, go: p.go, mouth: talks(p), pass: p.pass, ...(p.stain > .05 ? {stain: p.stain, stainCol: p.stainCol} : null), ...(p.id === 'Pintu' && !isBP ? Pintu.how(p, t) : null), ...(typeof Cricket !== 'undefined' && Cricket.isBusyWith(p) ? Cricket.shape(p) : null), ...(typeof Volleyball !== 'undefined' && Volleyball.isBusyWith(p) ? Volleyball.how(p, t) : (typeof Badminton !== 'undefined' && ((Badminton.isBusyWith(p) || Badminton.isCourtActive?.(p)) && !(p.id === 'Pintu' && isBP)) ? Badminton.how(p, t) : null)), ...(p.id === 'Woman' ? {face: p.face, ...Fortune.how(p)} : null)});
      if (isSage) {
        Bender.locks(r, p);
      }
      if (isSweeper) {
        const sn = sin(p.h), cs = cos(p.h), tall = .95 + .10 * (p.look.tall ?? .5);
        const sweepAt = ([a, b, f]) => { const ff = f + actLean * b; return [p.x + a * cs + ff * sn, p.y + b * tall, p.v - a * sn + ff * cs]; };
        const rhW = sweepAt(swRH);
        let top, tip;
        if (isSweeping) {
          const lhW = sweepAt(swLH);
          const dx = lhW[0] - rhW[0], dy = lhW[1] - rhW[1], dz = lhW[2] - rhW[2];
          const dl = hypot(dx, dy, dz) || 1;
          const dir = [dx / dl, dy / dl, dz / dl];
          top = [rhW[0] - dir[0] * .18, rhW[1] - dir[1] * .18, rhW[2] - dir[2] * .18];
          const gy = p.y + .05 + lift;
          const reach = dir[1] < -.05 ? cl((gy - rhW[1]) / dir[1], .78, 1.18) : 1.02;
          tip = [rhW[0] + dir[0] * reach, max(p.y + .045, rhW[1] + dir[1] * reach), rhW[2] + dir[2] * reach];
        } else if (talking) {
          top = [rhW[0], rhW[1] + .16, rhW[2]];
          tip = [rhW[0], p.y + .04, rhW[2]];
        } else {
          top = [rhW[0] - sn * .14, rhW[1] + .28, rhW[2] - cs * .14];
          tip = [rhW[0] + sn * .34, max(p.y + .08, p.y + .14 + .03 * abs(walkSw)), rhW[2] + cs * .34];
        }
        const neck = top.map((q, i) => mix(q, tip[i], .68));
        const bind = top.map((q, i) => mix(q, tip[i], .65));
        r.bar(top, neck, .016, [.48, .34, .18], .014);
        r.bar(bind, neck, .026, [.24, .18, .12], .028);
        r.bar(neck, tip, .026, [.78, .64, .34], .088);
      }
      if (isBP) {
        const hDraw = p.h + torso, sn = sin(hDraw), cs = cos(hDraw), tall = .95 + .10 * (p.look.tall ?? .5);
        if (p.sit) {
          // Seated at desk: white cane leans neatly beside chair, SmartQrNav phone rests flat on desk
          const cb = [p.x - cs * .36 + sn * .24, p.y + .02, p.v + sn * .36 + cs * .24];
          const ct = [p.x - cs * .28 + sn * .04, p.y + .84, p.v + sn * .28 + cs * .04];
          const on = u => cb.map((q, i) => mix(q, ct[i], u));
          r.bar(cb, on(.18), .010, [.76, .12, .10]);
          r.bar(on(.18), on(.82), .0095, [.94, .94, .92]);
          r.bar(on(.82), ct, .0125, [.06, .06, .07]);
          const px = p.x + sn * .56 - cs * .24, py = p.y + .762, pv = p.v + cs * .56 + sn * .24;
          r.cube(px, py, pv, .072, .012, .138, hDraw + .15, [.08, .09, .13]);
          r.cube(px, py + .009, pv, .060, .004, .118, hDraw + .15, [.14, .17, .23]);
        } else {
          const bpAt = ([a, b, f]) => { const ff = f + bpLean * b; return [p.x + a * cs + ff * sn, p.y + b * tall, p.v - a * sn + ff * cs]; };
          const lh = bpAt([-.22 * pw - bpTap * .28, .92, .22]);
          const tip = [p.x - cs * (.28 * pw + bpTap * .9) + sn * .78, p.y + .035, p.v + sn * (.28 * pw + bpTap * .9) + cs * .78];
          const on = u => lh.map((q, i) => mix(q, tip[i], u));
          r.bar(lh, on(.20), .013, [.06, .06, .07]);
          r.bar(on(.20), on(.86), .010, [.94, .94, .92]);
          r.bar(on(.86), tip, .011, [.76, .12, .10]);
          const rh = bpAt([.14 * pw, 1.14 - .09 * bpSk, .28 + .08 * bpSk]);
          // Cradle the phone on the inner side of Pintu's palm so his hand never pokes through the casing or screen
          const px = rh[0] - cs * .028 - sn * .018, py = rh[1] - .038, pv = rh[2] + sn * .028 - cs * .018;
          r.cube(px, py, pv, .072, .132, .015, hDraw, [.08, .09, .13]);
          r.cube(px - sn * .0095, py + .009, pv - cs * .0095, .058, .114, .003, hDraw, [.12, .16, .24]);
          // Subtle flat inner-screen glow dot (strictly on the side facing Pintu, never poking through the back)
          const pulse = Haunt.calm ? 1 : .82 + .18 * sin(t * 4.5);
          r.cube(px - sn * .0115, py + .056, pv - cs * .0115, .018, .018, .002, hDraw, [.34 * pulse, .34 * pulse, .68 * pulse]);
        }
      }
      if (phoneW) {
        const sn = sin(p.h), cs = cos(p.h), tall = p.sit ? 1 : .95 + .10 * (p.look.tall ?? .5);
        const py = (p.sit ? .715 : 1.148) * tall, fz = .298 + actLean * 1.14, px = p.x + fz * sn, pv = p.v + fz * cs;
        const flick = Haunt.calm ? 1 : .86 + .14 * sin(t * 7.5 + p.n * 2.1);
        r.cube(px, p.y + py - .055, pv, .072, .115, .015, p.h, [.08, .09, .12]);
        // Thin flat screen strictly on the face turned toward the viewer (never bleeding through the back)
        r.cube(px - sn * .0095, p.y + py - .046, pv - cs * .0095, .058, .098, .003, p.h, [.40 * flick, .64 * flick, .96 * flick]);
      }
    }
    { const p = this.all.find(q => q.id === 'Woman'); if (p && !p.off) Fortune.draw(r, p); }
    if (!lens && (crowdMode !== 'story' || this.with)) {
      for (let i = 0; i < this.extras.length; i++) { const p = this.extras[i]; if (!p._courtWalk && this.isCrowdDrawn('extra', i, p) && p.on && p.f === w.f && see(p, min(LIGHT ? 8 : 15, npcFar))) { const talking = this.with?.p === p, to = talking ? ang(atan2(w.x - p.x, w.v - p.v) - p.h) : 0, torso = p.eye || 0; fig(p, {h: p.h + torso, face: talking ? cl(to - torso, -1.1, 1.1) : 0, sit: true, pass: p.pass, mouth: talking ? talks(p) : 0}); } }
      if (!this.empty) for (let i = 0; i < this.olds.length; i++) { const p = this.olds[i]; if (!p._courtWalk && !p.rainOff && this.isCrowdDrawn('extra', i, p) && p.f === w.f && see(p, min(p.out ? npcFar : (LIGHT ? 11 : 20), npcFar))) { const talking = this.with?.p === p, to = talking ? ang(atan2(w.x - p.x, w.v - p.v) - p.h) : 0; fig(p, {h: p.h + p.eye, face: talking ? cl(to - p.eye, -1.1, 1.1) : 0, sit: p.sit, pass: p.pass, mouth: talking ? talks(p) : 0}); } }
      if (w.f && w.x > 30) for (const k of this.classes) if (k.f === w.f) { for (let i = 0; i < k.pupils.length; i++) { const p = k.pupils[i]; if (this.isCrowdDrawn('extra', i, p) && p.on && see(p, min(LIGHT ? 7 : 14, npcFar))) fig(p, {h: p.h + (k.look || 0) * cl(ang(atan2(w.x - p.x, w.v - p.v) - p.h), -.75, .75), sit: true}); } if (k.on && k.t && this.isCrowdDrawn('teacher', 0, k.t) && see(k.t, min(18, npcFar))) fig(k.t, {h: mix(0, 1, 1) && k.look > .3 ? atan2(w.x - k.t.x, w.v - k.t.v) : k.t.h, pass: true, mouth: talks(k.t)}); }
    }
    this.burn(r, w, t, m > 1110 && m < 1392 ? 'lit' : m >= 1392 && m < 1440 ? 'ember' : 'off', 1 - cl((m - 1392) / 48, 0, 1)); if (w.f === 2) Photos.draw(r); Lore.draw(r, w); if (typeof Badminton !== 'undefined') Badminton.draw(r, w); if (typeof Volleyball !== 'undefined') Volleyball.draw(r, w); if (typeof Carrom !== 'undefined') Carrom.draw(r, w); if (typeof Cricket !== 'undefined') Cricket.draw(r, w); Hostel.draw(r, w); Bus.draw(r); Rides.draw(r, w); this.drawDogs(r, w); Loop.draw(r, w);
  },
  /** The bonfire beside the west badminton court, with stones, crossed logs and log seats. */
  burn(r, w, t, state = 'lit', ember = 1, at = null) {
    const [x, v] = at || this.FIRE; if (hypot(x - w.x, v - w.v) > 130) return; const gl = r.gl, calm = Haunt.calm, T = calm ? 0 : t; for (let i = 0; i < 5; i++) { const a = i * 1.257; r.bar([x + sin(a) * .42, .05, v + cos(a) * .42], [x - sin(a) * .06, .30, v - cos(a) * .06], .055, [.17, .11, .08]); } for (let i = 0; i < 9; i++) r.cube(x + sin(i * .698) * .62, 0, v + cos(i * .698) * .62, .2, .13, .16, i, [.36, .35, .33]); if (!at) for (const k of ['fire1', 'fire2', 'fire3', 'fire4', 'fire5']) { const q = this.AT[k]; r.cube(q[0], 0, q[1], .5, .42, .34, q[2] * RAD, [.30, .20, .13]); }
    if (state === 'off') return;
    const fire = Offering.glow(gl, 'flame');
    if (state === 'ember') {
      // Dying glowing coals tucked under the crossed logs (using r.bar with the flame glow texture)
      const k = max(.18, ember);
      for (let i = 0; i < 6; i++) {
        const a = i * 1.047 + .3, rad = i % 2 ? .18 : .09, pulse = calm ? 1 : .82 + .18 * sin(T * 2.4 + i * 1.7);
        const col = [(1.15 * k + .25) * pulse, (.32 * k + .05) * pulse, .05 * pulse];
        const cx = x + sin(a) * rad, cv = v + cos(a) * rad, cy = .055 + (i % 2 ? 0 : .016);
        r.bar([cx, cy, cv], [cx + cos(a) * .04, cy + .042, cv - sin(a) * .04], .055 + .016 * (i % 3), col, .038, fire);
      }
      // Soft translucent curling smoke wisps & low warm heat haze (same shader as coffee grinder smoke)
      if (typeof Coffee !== 'undefined' && Coffee.drawWisps) {
        const smokeK = .45 + .55 * k, smoke = [];
        for (let i = 0; i < 8; i++) {
          const ph = calm ? (i + .5) / 8 : ((T * .16 + i / 8) % 1);
          const sway = calm ? (i % 2 ? .06 : -.06) * ph : sin(T * .85 + i * 2.1 + ph * 2.8) * (.07 + ph * .20);
          smoke.push({
            x: x + sway + ph * .24,
            y: .22 + ph * 2.15,
            v: v + (calm ? 0 : cos(T * .65 + i * 1.7) * (.05 + ph * .14)) - ph * .12,
            size: .42 + ph * 1.05,
            alpha: sin(ph * PI) * .30 * smokeK,
            col: [mix(.68, .44, ph), mix(.61, .46, ph), mix(.55, .49, ph)],
            seed: i * 1.9 + ph * .5,
          });
        }
        for (let i = 0; i < 3; i++) {
          const ph = calm ? (i + .5) / 3 : ((T * .38 + i / 3) % 1);
          smoke.push({
            x: x + (calm ? 0 : sin(T * 1.6 + i * 2.4) * .08),
            y: .14 + ph * .42,
            v: v + (calm ? 0 : cos(T * 1.3 + i * 2.1) * .08),
            size: .34 + ph * .34,
            alpha: sin(ph * PI) * .16 * k,
            col: [.95, .46, .18],
            seed: 9.4 + i * 2.3 + ph * .6,
          });
        }
        const prevRise = r.rise; r.rise = 0;
        Coffee.drawWisps(r, smoke, T);
        r.rise = prevRise;
      }
      return;
    }
    // Tongues of fire, none like the other: orange outside, yellow within
    const low = [1.45, .44, .09], hot = [1.75, 1.20, .42];
    for (const [dx, dv, h, w_, n] of [[.02, -.03, .92, .17, 0], [-.17, .06, .62, .13, 2.1], [.18, .09, .70, .12, 4.4], [.05, .20, .46, .11, 1.2], [-.07, -.19, .54, .12, 3.3]]) {
      const k = 1 + (calm ? 0 : .16 * sin(T * 7.3 + n) * sin(T * 4.1 + n * 2)), a = [x + dx, .10, v + dv], lean = .10 * sin(T * 2.3 + n), b = [x + dx * .6 + lean, .10 + h * k, v + dv * .6 + .07 * sin(T * 1.9 + n * 3)], mid = q => a.map((z, i) => z + (b[i] - z) * q);
      r.bar(a, b, w_, low, w_, fire); r.bar(mid(-.02), mid(.58), w_ * 1.03, hot, w_ * .55, fire);
    }
  },
  /** For the light on everything round it (Rite.fire asks). */
  light() { if (!this.here || !this.ready || !this.w) return null; const own = Hostel.light() || typeof Carrom !== 'undefined' && Carrom.light(this.w) || typeof Tales !== 'undefined' && Tales.light(this.w); if (own) return own; const m = Sky.shown(); if (m < 1110 || m >= 1440 || hypot(this.FIRE[0] - this.w.x, this.FIRE[1] - this.w.v) > 90) return null; const t = this.t; if (m >= 1392) { const k = 1 - cl((m - 1392) / 48, 0, 1); const glow = mix(.28, 1.65, k); return [this.FIRE[0], .55, -this.FIRE[1], Haunt.calm ? glow : glow * (.92 + .08 * sin(t * 3.1))]; } return [this.FIRE[0], .9, -this.FIRE[1], Haunt.calm ? 5 : 5 + .7 * sin(t * 9) + .5 * sin(t * 23)]; },
};
