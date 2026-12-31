'use strict';
// Vehicles that people actually take: the Boss's dark blue-slate small hatchback, and motorbikes/scooters parked across
// the lawn. When riders arrive in the morning or leave in the evening, the big gate swings open for them and they drive in
// or out along the campus driveway and main road.
const Rides = {
  BOSS_COLOR: '#34475a', DIR_AT: [-12.8, -8.8, 92], BOSS_SCALE: [.92, .94, .92],
  DIR_PICKUP: [-2.6, -10.8],
  DRIVER: {hair: 'short', skin: '#9c6238', c: '#d8dadf', wear: 'shirt', legs: '#2b323b', tall: .5},
  GATE: [6.2, -59.1], ready: false, by: new Map(), live: [], car: null, gateOpen: 0, hum: 0, bossCarReady: false,

  /** Assign parked vehicles to people who commute on wheels, and create the Boss's hatchback. */
  start() {
    if (this.ready || !Own.on || !Own.L) return; this.ready = true;
    this.by.clear(); this.live = []; this.gateOpen = 0; this.bossCarReady = false;
    const L = Own.L, P = Own.place;
    // Boss's dark blue-slate small hatchback parked by the Admin Block west forecourt
    this.car = {
      kind: 'car', id: 'boss-car', m: 'car', c: this.BOSS_COLOR, s: this.BOSS_SCALE,
      park: {x: this.DIR_AT[0], v: this.DIR_AT[1], h: this.DIR_AT[2] * RAD},
      half: [0.92 * 1.62 / 2, 0.92 * 3.7 / 2], shown: false, o: null,
    };
    const boss = Folk.by.Boss;
    if (boss) { boss.ride = this.car; this.by.set(boss, this.car); }

    // Existing parked cars/SUVs on the west forecourt/lawn
    const cars = L.objects.filter(o => /^(car|suv)$/.test(o.m) && o.x < -15 && o.v < -5);
    const carById = new Map(cars.map(o => [o.id, []]));
    for (const q of new Set([...P.cells.values()].flat())) if (carById.has(q.id)) carById.get(q.id).push(q);
    const carDrivers = [Folk.by.Officer, Folk.by['Officer 2'], ...Folk.all.filter(p => p.roam !== undefined && !p.bus).slice(2, 3)].filter(Boolean);
    const freeCars = cars.slice().sort((a, b) => hypot(a.x + 21.6, a.v + 8.6) - hypot(b.x + 21.6, b.v + 8.6));
    for (const p of carDrivers) {
      if (!freeCars.length || p.ride) continue;
      const o = freeCars.shift();
      const s = scaleOf(o);
      const rec = {
        kind: o.m, id: o.id, m: o.m, c: o.c || MODELS[o.m]?.c || '#5c6670', s,
        o, boxes: carById.get(o.id) || [],
        park: {x: o.x, v: o.v, h: o.r * RAD},
        half: o.m === 'suv' ? [0.89 * s[0], 2.1 * s[2]] : [0.81 * s[0], 1.85 * s[2]], shown: true,
      };
      p.ride = rec; this.by.set(p, rec);
    }
    // Officer 3 carpools with Officer 2 if Officer 2 has a car
    const o2 = Folk.by['Officer 2'], o3 = Folk.by['Officer 3'];
    if (o2?.ride && /^(car|suv)$/.test(o2.ride.kind) && o3 && !o3.ride) o3.carpool = o2;

    // Existing parked motorbikes & scooters along the lawn (-26 < x < -14, v < -45)
    const bikes = L.objects.filter(o => /motorbike|scooter/.test(o.m) && o.x > -26 && o.x < -14 && o.v < -45);
    const byId = new Map(bikes.map(o => [o.id, []]));
    for (const q of new Set([...P.cells.values()].flat())) if (byId.has(q.id)) byId.get(q.id).push(q);
    // Rider preference order: Pintu, Mampi, Rupa, then officers/colleagues who don't already have a car
    const riders = [
      'Pintu', 'Mampi', 'Rupa', 'Officer', 'Officer 2', 'Officer 3',
      ...Folk.all.filter(p => p.roam !== undefined && !p.bus).slice(0, 2),
    ].map(x => typeof x === 'string' ? Folk.by[x] : x).filter(Boolean);

    // Pair riders to motorbike/scooter matching preference when available
    const wantType = {Mampi: 'scooter', Rupa: 'scooter', 'Officer 3': 'scooter', Pintu: 'motorbike', Officer: 'motorbike', 'Officer 2': 'motorbike'};
    const free = bikes.slice();
    for (const p of riders) {
      if (!free.length || p.ride || p.carpool) continue;
      const pref = wantType[p.id];
      let idx = pref ? free.findIndex(o => o.m === pref) : -1;
      if (idx < 0) idx = 0;
      const o = free.splice(idx, 1)[0];
      const rec = {
        kind: o.m, id: o.id, m: o.m, c: o.c || MODELS[o.m]?.c || '#23262b', s: scaleOf(o),
        o, boxes: byId.get(o.id) || [],
        park: {x: o.x, v: o.v, h: o.r * RAD},
        half: [0.36, 0.92], shown: true,
      };
      p.ride = rec; this.by.set(p, rec);
    }
    // Keep any unused bikes on the old Folk.rides schedule
    Folk.rides = free.map((o, i) => [o, 560 + i * 3.4 % 32, 1075 + i * 5 % 22]);
    for (const q of Folk.rides) q.boxes = byId.get(q[0].id) || [];
  },

  has(p) { return !!p?.ride; },
  /** Where a rider walks to board their parked vehicle. */
  spot(p) {
    const r = p.ride, d = r.kind === 'car' || r.kind === 'suv' ? 1.15 : 0.72, h = r.park.h;
    // Left side of the car/bike
    return {x: r.park.x + cos(h) * d, v: r.park.v - sin(h) * d, h: h + PI / 2, f: 0};
  },
  /** Toggle visibility & collision of a parked static bike/scooter. */
  setStatic(r, on) {
    r.shown = on;
    if (!r.o) return;
    const had = Folk.absent.has(r.o.id);
    if (on) Folk.absent.delete(r.o.id); else Folk.absent.add(r.o.id);
    if (had === on && Own.scene) Own.scene.sunAt = [1e9, 0];
    for (const b of r.boxes || []) b.off = !on;
  },
  /** Build a campus driveway path from any starting point out through the big gate onto the main road. */
  wayOutFrom(x, v, kind, dir = 1) {
    const isCar = kind === 'car' || kind === 'suv';
    let pts;
    if (isCar && x < -44) pts = [[x, v], [-49.5, -24.5], [-45, -28.5], [-44.2, -36], [-39, -43.8], [-32.2, -48.6], [-22, -50.7], [-6, -51.2], [5.4, -52.8], [6.2, -59.1], [6.2, -68.5]]; // out of the parking by the road round the lawn
    else if (isCar && v > -30) {
      pts = [
        [x, v],
        ...(x < -16 ? [[x + 5, min(v - 1.5, -10.5)]] : []),
        ...(x < -7.5 ? [[-8.0, -9.6]] : []),
        ...(x < -1.8 && v > -12.5 ? [[-0.4, -12.4]] : []),
        [-0.8, -16.5], [1.2, -22.0], [4.2, -29.1], [7.2, -38.5], [7.0, -44.0], [6.8, -50.3], [6.2, -59.1], [6.2, -68.5],
      ];
    } else if (isCar) {
      pts = [[x, v], [x + 6, v + 1.5], [-6, -51.5], [5.4, -52.8], [6.2, -59.1], [6.2, -68.5]];
    } else {
      pts = [[x, v], [x + 4, v - 2.4], [-6, -51.5], [5.4, -52.8], [6.2, -59.1], [6.2, -68.5]];
    }
    const road = dir > 0
      ? [[16, -73.8], [38, -76.5], [66, -81.8], [94, -86.5]]
      : [[-6, -72.2], [-28, -71.5], [-52, -72.2], [-72, -76.5]];
    return this.smooth([...pts, ...road]);
  },
  /** Single smooth road path for the Boss's car: from parked forecourt, past the porch, around the island, straight out the gate. */
  bossRoute() {
    const line = this.smooth([
      [this.DIR_AT[0], this.DIR_AT[1]],
      [-8.0, -9.6],
      [-3.2, -10.2],
      [-0.4, -12.4],
      [-0.8, -16.5],
      [1.2, -22.0],
      [4.2, -29.1],
      [7.2, -38.5],
      [7.0, -44.0],
      [6.8, -50.3],
      [6.2, -59.1],
      [6.2, -68.5],
      [16, -73.8],
      [38, -76.5],
      [66, -81.8],
      [94, -86.5],
    ]);
    let stopAt = 10.5, best = 1e9;
    for (let s = 0; s <= min(30, line.end); s += .25) {
      const q = this.sample(line, s);
      const d = hypot(q[0] - this.DIR_PICKUP[0], q[1] - this.DIR_PICKUP[1]);
      if (d < best) { best = d; stopAt = s; }
    }
    return {line, stopAt};
  },
  wayOut(r, dir = 1) { return this.wayOutFrom(r.park.x, r.park.v, r.kind, dir); },
  wayIn(r, dir = -1) {
    const out = this.wayOut(r, dir);
    return this.smooth(out.p.slice().reverse());
  },
  smooth(pts) {
    const out = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], n = max(1, Math.ceil(hypot(b[0] - a[0], b[1] - a[1]) / 1.8));
      for (let j = 1; j <= n; j++) out.push([mix(a[0], b[0], j / n), mix(a[1], b[1], j / n)]);
    }
    for (let k = 0; k < 2; k++) for (let i = 1; i < out.length - 1; i++)
      out[i] = [0, 1].map(c => (out[i - 1][c] + out[i][c] * 2 + out[i + 1][c]) / 4);
    const m = [0]; for (let i = 1; i < out.length; i++) m.push(m[i - 1] + hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]));
    return {p: out, m, end: m.at(-1)};
  },
  sample(line, s) {
    const {p, m} = line; let i = 0; while (i < m.length - 2 && m[i + 1] < s) i++;
    const t = cl((s - m[i]) / (m[i + 1] - m[i] || 1));
    return [mix(p[i][0], p[i + 1][0], t), mix(p[i][1], p[i + 1][1], t)];
  },
  pose(line, s, halfL) {
    const a = this.sample(line, max(0, s - halfL * .5)), b = this.sample(line, min(line.end, s + halfL * .5));
    return {x: (a[0] + b[0]) / 2, v: (a[1] + b[1]) / 2, h: atan2(b[0] - a[0], b[1] - a[1])};
  },

  /** Chauffeur drives the Boss's dark blue-slate hatchback round to the Admin Porch. */
  callBossCar() {
    const boss = Folk.by.Boss;
    if (!boss || !this.car || this.live.some(l => l.r === this.car)) return false;
    this.bossCarReady = false; this.car.shown = false;
    const {line, stopAt} = this.bossRoute();
    const st = this.pose(line, 0, this.car.half[1]);
    this.live.push({p: boss, driver: this.DRIVER, passengers: [], r: this.car, mode: 'pickup', line, stopAt, s: 0, go: 0, max: 4.5, t: 0, horn: 0, hum: 0, hold: 0, ...st});
    return true;
  },
  /** Porch-side boarding spot beside the waiting Boss car. */
  bossDoor() {
    const l = this.live.find(q => q.r === this.car);
    if (l) return {x: l.x - cos(l.h) * 1.15, v: l.v + sin(l.h) * 1.15, h: l.h, f: 0, y: 0};
    return {x: -2.0, v: -9.8, h: PI, f: 0, y: 0};
  },
  /** Boss gets into the waiting hatchback and his driver continues smoothly down the road out through the big gate. */
  boardBoss() {
    const boss = Folk.by.Boss;
    const l = this.live.find(q => q.r === this.car);
    if (!l) { if (boss) { boss.bossLeave = false; this.board(boss); } return; }
    if (!l.passengers.includes(l.p)) l.passengers.push(l.p);
    l.p.bossLeave = false; l.p.bossGone = true; l.p.at = ''; l.p.off = true; l.p.riding = true; l.p.path = null; l.p.legs = null;
    this.bossCarReady = false;
    l.mode = 'out'; l.hold = 0.6; l.max = 7.4;
    if (l.stopAt === undefined) { l.line = this.wayOutFrom(l.x, l.v, 'car', 1); l.s = 0; l.go = 0; }
  },
  /** Called when a rider (or carpool passenger) arrives at their parked vehicle to leave campus. */
  board(p) {
    if (p.carpool) {
      const driver = p.carpool, l = driver.ride && this.live.find(q => q.r === driver.ride);
      if (l && l.mode === 'carpool') {
        if (!l.passengers.includes(p)) l.passengers.push(p);
        p.off = true; p.riding = true; p.path = null; p.legs = null; p.carpoolReady = false;
        l.mode = 'out'; l.hold = 0.9;
      } else if (!driver.off && !driver.riding) {
        p.carpoolReady = true; p.off = false; p.path = null; p.legs = null; p.waitCar = 8;
      } else {
        // Driver already left: passenger walks out normally
        p.carpool = null; p.carpoolReady = false;
        Folk.send(p, '');
      }
      return;
    }
    const r = p.ride; if (!r || p.riding) return;
    if (this.live.some(l => l.r === r)) return;
    p.off = true; p.riding = true; p.path = null; p.legs = null;
    this.setStatic(r, false);
    const dir = p.n % 2 ? 1 : -1;
    const line = this.wayOut(r, dir);
    const isCar = r.kind === 'car' || r.kind === 'suv';
    const speed = isCar ? 6.0 : 7.0;
    const passengers = [];
    let mode = 'out', wait = 0, hold = 0;
    if (isCar) {
      const mate = Folk.all.find(q => q.carpool === p && !q.riding);
      if (mate) {
        if (mate.carpoolReady) {
          passengers.push(mate); mate.off = true; mate.riding = true; mate.carpoolReady = false;
          hold = 0.8;
        } else if (!mate.off && hypot(mate.x - r.park.x, mate.v - r.park.v) < 28) {
          mode = 'carpool'; wait = 7;
        }
      }
    }
    this.live.push({p, passengers, r, mode, wait, hold, line, s: 0, go: 0, max: speed, t: 0, horn: 0, hum: 0, x: r.park.x, v: r.park.v, h: r.park.h});
  },
  /** Spawn a rider driving IN from the road to park and walk into campus. */
  arrive(p, target) {
    const r = p.ride; if (!r || p.riding) return false;
    if (this.live.some(l => l.r === r)) return true;
    p.off = true; p.riding = true; p.at = target; p.was = target; p.path = null; p.legs = null;
    this.setStatic(r, false);
    const dir = p.n % 2 ? -1 : 1;
    const line = this.wayIn(r, dir);
    const speed = r.kind === 'car' || r.kind === 'suv' ? 6.0 : 7.0;
    const st = this.pose(line, 0, r.half[1]);
    this.live.push({p, passengers: [], r, mode: 'in', target, line, s: 0, go: speed * .6, max: speed, t: 0, horn: 0, hum: 0, hold: 0, ...st});
    return true;
  },

  /** Keep player from walking through a vehicle box. */
  pushOut(w, x, v, h, halfW, halfL) {
    if (w.f) return;
    const dx = w.x - x, dv = w.v - v, c = cos(h), z = sin(h);
    const a = dx * c - dv * z, b = dx * z + dv * c;
    if (abs(a) < halfW + .28 && abs(b) < halfL + .28) {
      const px = halfW + .30 - abs(a), pb = halfL + .30 - abs(b);
      if (px < pb) {
        const na = sign(a || 1) * (halfW + .30);
        w.x = x + na * c + b * z; w.v = v - na * z + b * c;
      } else {
        const nb = sign(b || 1) * (halfL + .30);
        w.x = x + a * c + nb * z; w.v = v - a * z + nb * c;
      }
    }
  },

  tick(dt, w) {
    if (!this.ready || !Folk.here) return;
    const m = Sky.shown(), boss = Folk.by.Boss;
    if (m < 1075 || m > 1090) this.bossCarReady = false;
    // If a waiting carpool passenger waits too long, walk out instead
    for (const p of Folk.all) if (p.carpoolReady && (p.waitCar = (p.waitCar || 0) - dt) <= 0) {
      p.carpoolReady = false; p.carpool = null; Folk.send(p, '');
    }
    // Sync static visibility on time jumps / steady state
    for (const [p, r] of this.by) {
      if (this.live.some(l => l.r === r)) continue;
      if (r === this.car) {
        const here = boss && !boss.off && !boss.riding;
        r.shown = !!here;
      } else {
        const want = m >= 555 && m < 1095 && !p.riding;
        if (r.shown !== want) this.setStatic(r, want);
      }
    }
    // Collide with parked Boss's hatchback
    if (this.car?.shown && !this.live.some(l => l.r === this.car)) {
      this.pushOut(w, this.car.park.x, this.car.park.v, this.car.park.h, this.car.half[0], this.car.half[1]);
    }

    let needGate = false;
    for (let i = this.live.length - 1; i >= 0; i--) {
      const l = this.live[i], r = l.r; l.t += dt;
      const dx = w.x - l.x, dv = w.v - l.v;
      if (l.mode === 'wait') {
        l.go = 0; this.pushOut(w, l.x, l.v, l.h, r.half[0], r.half[1]);
        if ((l.hum -= dt) < 0 && hypot(dx, dv) < 20 && Night.c && Voice.on) {
          l.hum = .52;
          Night.tone(Night.from(l.x, l.v, .25), 42, 43, .45, .022, {type: 'sawtooth', cut: 180, soft: .1});
        }
        continue;
      }
      if (l.mode === 'carpool') {
        l.go = 0; this.pushOut(w, l.x, l.v, l.h, r.half[0], r.half[1]);
        if ((l.wait -= dt) <= 0) l.mode = 'out';
        continue;
      }
      if (l.hold > 0) {
        l.hold -= dt; l.go = 0; this.pushOut(w, l.x, l.v, l.h, r.half[0], r.half[1]);
        continue;
      }
      const distGate = hypot(l.x - this.GATE[0], l.v - this.GATE[1]);
      if (distGate < 12.5) needGate = true;
      // Wait smoothly if big gate isn't open enough yet
      let room = (l.mode === 'pickup' && l.stopAt !== undefined ? l.stopAt : l.line.end) - l.s;
      if (distGate < 7.5 && this.gateOpen < .55) {
        const before = (l.v - this.GATE[1]) * (l.mode === 'out' ? 1 : -1) > 0;
        if (before) room = min(room, max(0, distGate - 3.6));
      }
      // Brake for the player on the road
      const fwd = dx * sin(l.h) + dv * cos(l.h), lat = dx * cos(l.h) - dv * sin(l.h);
      if (!w.f && abs(lat) < r.half[0] + 1.0 && fwd > 0 && fwd < 14) {
        room = min(room, max(0, fwd - r.half[1] - 1.7));
        if (room < 1 && !l.horn && Night.c && Voice.on) {
          l.horn = 1;
          const o = Night.from(l.x, l.v, .25);
          Night.tone(o, r.kind === 'car' || r.kind === 'suv' ? 420 : 510, r.kind === 'car' || r.kind === 'suv' ? 415 : 500, .18, .09, {type: 'sawtooth', cut: 1400, soft: .01});
        }
      }
      const want = min(l.max, sqrt(2 * 2.2 * max(0, room)));
      l.go += cl(want - l.go, -7 * dt, 2.2 * dt);
      l.s = min(l.line.end, l.s + l.go * dt);
      const q = this.pose(l.line, l.s, r.half[1]);
      l.x = q.x; l.v = q.v; l.h = q.h;
      this.pushOut(w, l.x, l.v, l.h, r.half[0], r.half[1]);
      // Subtle low engine hum when near (respects silent mode)
      if ((l.hum -= dt) < 0 && hypot(dx, dv) < 28 && l.go > .4 && Night.c && Voice.on) {
        l.hum = .36;
        const o = Night.from(l.x, l.v, .35), f = (r.kind === 'car' || r.kind === 'suv' ? 48 : r.kind === 'motorbike' ? 76 : 92) + l.go * 5;
        Night.tone(o, f, f * 1.02, .4, r.kind === 'car' || r.kind === 'suv' ? .045 : .035, {type: 'sawtooth', cut: r.kind === 'car' || r.kind === 'suv' ? 210 : 310, soft: .08});
      }
      // Finished driving
      if (l.mode === 'pickup' && l.s >= (l.stopAt ?? l.line.end) - .15) {
        l.mode = 'wait'; l.go = 0; this.bossCarReady = true;
        continue;
      }
      if (l.s >= l.line.end - .15) {
        if (l.mode === 'pickup') {
          l.mode = 'wait'; l.go = 0; this.bossCarReady = true;
          continue;
        }
        this.live.splice(i, 1);
        l.p.riding = false;
        for (const q of l.passengers || []) { q.riding = false; q.off = true; }
        if (l.mode === 'out') {
          l.p.off = true;
          this.setStatic(r, false);
        } else {
          this.setStatic(r, true);
          const s = this.spot(l.p);
          Object.assign(l.p, {x: s.x, v: s.v, y: 0, f: 0, h: r.park.h, off: false, was: '', end: null});
          Folk.send(l.p, l.target);
        }
      }
    }

    // Smoothly swing the big gate open when a car or bike passes through
    const target = needGate ? 1 : 0;
    const prev = this.gateOpen;
    this.gateOpen += cl(target - this.gateOpen, -dt * .55, dt * .85);
    if (abs(this.gateOpen - prev) > 1e-4) {
      if ((prev < .05 && target > .5 || prev > .95 && target < .5) && Night.c && Voice.on && hypot(w.x - this.GATE[0], w.v - this.GATE[1]) < 26) {
        Night.creak(this.GATE[0], this.GATE[1], .45);
      }
      for (const g of Own.place.gates) {
        Own.place.bigSwing.set(g.o.id, this.gateOpen);
        if (g.mainBar) g.mainBar.off = this.gateOpen > .5;
      }
    }
  },

  /** Draw a vehicle recipe mesh with exact ink-and-paint shaders. */
  mesh(r, modelName, x, y, v, h, s, col, lit) {
    const gl = r.gl, u = r.lit.u, key = modelName;
    const cached = (this.meshes ??= new Map());
    let e = cached.get(key);
    if (!e || e.gl !== gl) {
      const dummy = {m: modelName, c: '#ffffff', s};
        const raw = made(Own.L, dummy); if (!raw) return;
      e = {gl, e: raw, gpu: r.send(raw.a), parts: {}};
      for (const k in raw.parts) e.parts[k] = r.send(raw.parts[k].a);
      cached.set(key, e);
    }
    const m = matrixOf(x, y, v, h, 0, 0, s), s2 = s.map(q => q * q);
    gl.uniform1f(u.facet, 0);
    gl.uniform4f(u.paint, 0, 0, 0, 0);
    gl.uniform3fv(u.tint, colour(col));
    gl.uniform1f(u.stuff, 0);
    gl.uniform1f(u.clip, 1e6);
    gl.uniform3f(u.glow, 0, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, r.sheet);
    const drawPart = q => { if (!q?.n) return; gl.uniformMatrix4fv(u.model, false, m); gl.uniform3fv(u.stretch, s2); gl.bindVertexArray(q.vao); gl.drawArrays(gl.TRIANGLES, 0, q.n); };
    drawPart(e.gpu);
    for (const k in e.parts) if (!/glass/.test(k)) drawPart(e.parts[k]);
    if (lit && (modelName === 'car' || modelName === 'suv' || modelName === 'van')) {
      const c = cos(h), z = sin(h), zOff = modelName === 'suv' ? 1.92 : 1.66;
      for (const sd of [-1, 1]) {
        const fx = x + sd * .58 * c + zOff * z, fv = v - sd * .58 * z + zOff * c;
        r.cube(fx, .54, fv, .22, .09, .05, h, [1.5, 1.45, 1.1]);
      }
    }
  },

  draw(r, w) {
    if (!this.ready || !Folk.here || w.f > 1) return;
    r.rise = 0;
    const lit = Sky.shown() > 1045 || Sky.shown() < 390;
    const gl = r.gl, u = r.lit.u;
    // Parked Boss's hatchback
    if (this.car?.shown && !this.live.some(l => l.r === this.car) && hypot(this.car.park.x - w.x, this.car.park.v - w.v) < 110) {
      this.mesh(r, 'car', this.car.park.x, 0, this.car.park.v, this.car.park.h, this.car.s, this.car.c, false);
    }
    // Moving vehicles and riders
    for (const l of this.live) {
      if (hypot(l.x - w.x, l.v - w.v) > 125) continue;
      this.mesh(r, l.r.m, l.x, 0, l.v, l.h, l.r.s, l.r.c, lit);
      gl.uniform3f(u.tint, 1, 1, 1);
      if (l.r.kind === 'car' || l.r.kind === 'suv') {
        // Closed-cabin cars/SUVs use opaque tinted glass (like bus.js) so figures don't clip through the roof.
        gl.uniform1f(u.facet, LOOK ? 0 : 1);
      } else {
        // Seated rider leaning slightly forward holding the handlebars
        gl.uniform1f(u.facet, LOOK ? 0 : 1);
        const yOff = l.r.kind === 'scooter' ? .46 : .52;
        Photos.figure(r, l.x - sin(l.h) * .14, yOff, l.v - cos(l.h) * .14, l.p.look, {
          h: l.h, sit: true, lean: .12, pass: l.p.pass,
          arms: q => [[q * .26, 1.00, .42], [q * .26, 1.18, .12]],
        });
      }
    }
    gl.uniform1f(u.facet, LOOK ? 0 : 1);
    gl.uniform4f(u.paint, 0, 0, 0, 0);
  },
};
