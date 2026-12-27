'use strict';
// Vehicles that people actually take: the Director's dark blue-slate small hatchback, and motorbikes/scooters parked across
// the lawn. When riders arrive in the morning or leave in the evening, the big gate swings open for them and they drive in
// or out along the campus driveway and main road.
const Rides = {
  DIR_COLOR: '#34475a', DIR_AT: [-12.8, -8.8, 170], DIR_SCALE: [.92, .94, .92],
  GATE: [6.2, -59.1], ready: false, by: new Map(), live: [], car: null, gateOpen: 0, hum: 0,

  /** Assign parked vehicles to people who commute on wheels, and create the Director's hatchback. */
  start() {
    if (this.ready || !Own.on || !Own.L) return; this.ready = true;
    this.by.clear(); this.live = []; this.gateOpen = 0;
    const L = Own.L, P = Own.place;
    // Director's dark blue-slate small hatchback parked by the Admin Block west forecourt
    this.car = {
      kind: 'car', id: 'dir-car', m: 'car', c: this.DIR_COLOR, s: this.DIR_SCALE,
      park: {x: this.DIR_AT[0], v: this.DIR_AT[1], h: this.DIR_AT[2] * RAD},
      half: [0.92 * 1.62 / 2, 0.92 * 3.7 / 2], shown: false, o: null,
    };
    const dir = Folk.by.Director;
    if (dir) { dir.ride = this.car; this.by.set(dir, this.car); }

    // Existing parked motorbikes & scooters along the lawn (-26 < x < -14, v < -45)
    const bikes = L.objects.filter(o => /motorbike|scooter/.test(o.m) && o.x > -26 && o.x < -14 && o.v < -45);
    const byId = new Map(bikes.map(o => [o.id, []]));
    for (const q of new Set([...P.cells.values()].flat())) if (byId.has(q.id)) byId.get(q.id).push(q);
    // Rider preference order: officers, Ponit, Mampi, Rupa, then roaming colleagues
    const riders = [
      'Officer', 'Officer 2', 'Ponit', 'Mampi', 'Rupa', 'Officer 3',
      ...Folk.all.filter(p => p.roam !== undefined && !p.bus).slice(0, 2).map(p => p),
    ].map(x => typeof x === 'string' ? Folk.by[x] : x).filter(Boolean);

    // Pair riders to motorbike/scooter matching preference when available
    const wantType = {Mampi: 'scooter', Rupa: 'scooter', 'Officer 3': 'scooter', Ponit: 'motorbike', Officer: 'motorbike', 'Officer 2': 'motorbike'};
    const free = bikes.slice();
    for (const p of riders) {
      if (!free.length || p.ride) continue;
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
    const r = p.ride, d = r.kind === 'car' ? 1.15 : 0.72, h = r.park.h;
    // Left side of the car/bike
    return {x: r.park.x + cos(h) * d, v: r.park.v - sin(h) * d, h: h + PI / 2, f: 0};
  },
  /** Toggle visibility & collision of a parked static bike/scooter. */
  setStatic(r, on) {
    r.shown = on;
    if (!r.o) return;
    if (on) Folk.absent.delete(r.o.id); else Folk.absent.add(r.o.id);
    for (const b of r.boxes || []) b.off = !on;
  },
  /** Build a campus driveway path from the parking spot out through the big gate onto the main road. */
  wayOut(r, dir = 1) {
    const {x, v} = r.park;
    const pts = r.kind === 'car'
      ? [[x, v], [-8.5, -10.4], [-2.8, -16.8], [3.6, -29.2], [6.4, -39.5], [6.2, -50.5], [6.2, -59.1], [6.2, -68.5]]
      : [[x, v], [x + 4, v - 2.4], [-6, -51.5], [5.4, -52.8], [6.2, -59.1], [6.2, -68.5]];
    // Continue along the road outside, east or west
    const road = dir > 0
      ? [[16, -73.8], [38, -76.5], [66, -81.8], [94, -86.5]]
      : [[-6, -72.2], [-28, -71.5], [-52, -72.2], [-72, -76.5]];
    return this.smooth([...pts, ...road]);
  },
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

  /** Called when a rider arrives at their parked vehicle to leave campus. */
  board(p) {
    const r = p.ride; if (!r || p.riding) return;
    if (this.live.some(l => l.r === r)) return;
    p.off = true; p.riding = true; p.path = null; p.legs = null;
    this.setStatic(r, false);
    const dir = p.n % 2 ? 1 : -1;
    const line = this.wayOut(r, dir);
    const speed = r.kind === 'car' ? 6.2 : 7.0;
    this.live.push({p, r, mode: 'out', line, s: 0, go: 0, max: speed, t: 0, horn: 0, hum: 0, x: r.park.x, v: r.park.v, h: r.park.h});
  },
  /** Spawn a rider driving IN from the road to park and walk into campus. */
  arrive(p, target) {
    const r = p.ride; if (!r || p.riding) return false;
    if (this.live.some(l => l.r === r)) return true;
    p.off = true; p.riding = true; p.at = target; p.was = target; p.path = null; p.legs = null;
    this.setStatic(r, false);
    const dir = p.n % 2 ? -1 : 1;
    const line = this.wayIn(r, dir);
    const speed = r.kind === 'car' ? 6.2 : 7.0;
    const st = this.pose(line, 0, r.half[1]);
    this.live.push({p, r, mode: 'in', target, line, s: 0, go: speed * .6, max: speed, t: 0, horn: 0, hum: 0, ...st});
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
    const m = Sky.shown(), dir = Folk.by.Director;
    // Sync static visibility on time jumps / steady state
    for (const [p, r] of this.by) {
      if (this.live.some(l => l.r === r)) continue;
      if (r.kind === 'car') {
        const here = dir && !dir.off && !dir.riding;
        r.shown = !!here;
      } else {
        const want = m >= 555 && m < 1095 && !p.riding;
        if (r.shown !== want) this.setStatic(r, want);
      }
    }
    // Collide with parked Director's hatchback
    if (this.car?.shown && !this.live.some(l => l.r === this.car)) {
      this.pushOut(w, this.car.park.x, this.car.park.v, this.car.park.h, this.car.half[0], this.car.half[1]);
    }

    let needGate = false;
    for (let i = this.live.length - 1; i >= 0; i--) {
      const l = this.live[i], r = l.r; l.t += dt;
      const distGate = hypot(l.x - this.GATE[0], l.v - this.GATE[1]);
      if (distGate < 12.5) needGate = true;
      // Wait smoothly if big gate isn't open enough yet
      let room = l.line.end - l.s;
      if (distGate < 7.5 && this.gateOpen < .55) {
        const before = (l.v - this.GATE[1]) * (l.mode === 'out' ? 1 : -1) > 0;
        if (before) room = min(room, max(0, distGate - 3.6));
      }
      // Brake for the player on the road
      const dx = w.x - l.x, dv = w.v - l.v, fwd = dx * sin(l.h) + dv * cos(l.h), lat = dx * cos(l.h) - dv * sin(l.h);
      if (!w.f && abs(lat) < r.half[0] + 1.0 && fwd > 0 && fwd < 14) {
        room = min(room, max(0, fwd - r.half[1] - 1.7));
        if (room < 1 && !l.horn && Night.c && Voice.on) {
          l.horn = 1;
          const o = Night.from(l.x, l.v, .25);
          Night.tone(o, r.kind === 'car' ? 420 : 510, r.kind === 'car' ? 415 : 500, .18, .09, {type: 'sawtooth', cut: 1400, soft: .01});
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
        const o = Night.from(l.x, l.v, .35), f = (r.kind === 'car' ? 48 : r.kind === 'motorbike' ? 76 : 92) + l.go * 5;
        Night.tone(o, f, f * 1.02, .4, r.kind === 'car' ? .045 : .035, {type: 'sawtooth', cut: r.kind === 'car' ? 210 : 310, soft: .08});
      }
      // Finished driving
      if (l.s >= l.line.end - .15) {
        this.live.splice(i, 1);
        l.p.riding = false;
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
    if (lit && modelName === 'car') {
      const c = cos(h), z = sin(h);
      for (const sd of [-1, 1]) {
        const fx = x + sd * .58 * c + 1.66 * z, fv = v - sd * .58 * z + 1.66 * c;
        r.cube(fx, .54, fv, .22, .09, .05, h, [1.5, 1.45, 1.1]);
      }
    }
  },

  draw(r, w) {
    if (!this.ready || !Folk.here || w.f > 1) return;
    r.rise = 0;
    const lit = Sky.shown() > 1045 || Sky.shown() < 390;
    const gl = r.gl, u = r.lit.u;
    // Parked Director's hatchback
    if (this.car?.shown && !this.live.some(l => l.r === this.car) && hypot(this.car.park.x - w.x, this.car.park.v - w.v) < 110) {
      this.mesh(r, 'car', this.car.park.x, 0, this.car.park.v, this.car.park.h, this.car.s, this.car.c, false);
    }
    // Moving vehicles and riders
    for (const l of this.live) {
      if (hypot(l.x - w.x, l.v - w.v) > 125) continue;
      this.mesh(r, l.r.m, l.x, 0, l.v, l.h, l.r.s, l.r.c, lit);
      gl.uniform3f(u.tint, 1, 1, 1);
      if (l.r.kind === 'car') {
        // Seated driver inside the hatchback
        gl.uniform1f(u.facet, LOOK ? 0 : 1);
        Photos.figure(r, l.x + cos(l.h) * -.30 - sin(l.h) * .12, .22, l.v - sin(l.h) * -.30 - cos(l.h) * .12, l.p.look, {h: l.h, sit: true});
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
