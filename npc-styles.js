'use strict';
// Temporary v6 NPC style showcase for npc-preview.html.
// Four clean, smooth evolutions of Photos.figure built from turned Catmull-Rom lathes
// and rounded capsules (u.facet = 0) — zero SDF blobs, zero boxy facets, ~18–26 calls,
// ~1,800–2,800 tris per character, cached once per GL context.
const NpcStyles = (() => {
  const {sin, cos, abs, min, max, PI, hypot, sqrt, atan2} = Math;
  const TWO_PI = PI * 2;
  const cl = (x, a = 0, b = 1) => min(b, max(a, x));
  const mix = (a, b, t) => a + (b - a) * t;
  const tintC = (r, g = r, b = r) => [-max(.004, r), -max(.004, g), -max(.004, b)];

  const LIST = [
    {id: 'current', name: 'Current', sub: 'Photos.figure baseline'},
    {id: 'refined', name: '1. Refined Current', sub: 'Same proportions · ears, nose, brows, collars, belt, real suit & pallu'},
    {id: 'soft', name: '2. Warm & Expressive', sub: '5.3-head cozy build · expressive sclera eyes, fuller hair & soft shoes'},
    {id: 'sleek', name: '3. Graphic Novel', sub: '6.7-head lean adult · sculpted shoulders, lidded eyes & tailored suit'},
    {id: 'storybook', name: '4. Clean Storybook', sub: '5.8-head sturdy · bold garment accents & clutter-free pill eyes'},
  ];

  // ---- Color helpers (negative RGB = tinted by u.tint in LEVEL_GLSL) ----
  const rgb = h => colour(h);
  const scaleC = (c, k) => [cl(c[0] * k, .005, 1), cl(c[1] * k, .005, 1), cl(c[2] * k, .005, 1)];
  const blendC = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
  const hasTint = (r) => Boolean(r.lit?.u?.tint);

  // ---- Mesh builders (winding matches r.limb: outward-facing after Mesh.v negates z) ----
  function catmullY(pts, y) {
    let i = 0;
    while (i < pts.length - 2 && pts[i + 1][1] < y) i++;
    const a = pts[max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[min(pts.length - 1, i + 2)];
    const l = max(1e-5, c[1] - b[1]);
    const k = cl((y - b[1]) / l, 0, 1);
    const m = i ? (c[0] - a[0]) / max(1e-5, c[1] - a[1]) * l : c[0] - b[0];
    const n = i < pts.length - 2 ? (d[0] - b[0]) / max(1e-5, d[1] - b[1]) * l : c[0] - b[0];
    return max(0, (2 * k ** 3 - 3 * k * k + 1) * b[0] + (k ** 3 - 2 * k * k + k) * m + (3 * k * k - 2 * k ** 3) * c[0] + (k ** 3 - k * k) * n);
  }

  /** Smooth lathe along y in [y0..y1]. Optional ovalZ scales front-back depth, colFn(u, ang) returns RGB (negative for tint). */
  function lathe(r, pts, {segs, rings = 16, yPow = 1, capBot = true, capTop = true, colFn, ovalZ = 1, zShift = 0, frontDip = null} = {}) {
    const Q = segs || (typeof LIGHT !== 'undefined' && LIGHT ? 10 : 16);
    const m = new Mesh();
    const prof = [];
    const yMin = pts[0][1], yMax = pts[pts.length - 1][1];
    if (capBot) prof.push([0, yMin, -1, 0]);
    for (let i = 0; i <= rings; i++) {
      const f = i / rings;
      const u = mix(yMin, yMax, f ** yPow);
      const du = (yMax - yMin) * .012;
      const rad = catmullY(pts, u);
      const slope = (catmullY(pts, min(yMax, u + du)) - catmullY(pts, max(yMin, u - du))) / max(1e-5, min(yMax, u + du) - max(yMin, u - du));
      const up = -slope / hypot(1, slope);
      prof.push([rad, u, up, f]);
    }
    if (capTop) prof.push([0, yMax, 1, 1]);

    const pt = (pIdx, j) => {
      const [rad, y, up, f] = prof[pIdx];
      const ang = TWO_PI * j / Q;
      const cs = cos(ang), sn = sin(ang);
      const dz = zShift + (frontDip ? frontDip(f, sn) : 0);
      const p = [rad * cs, y, rad * sn * ovalZ + dz];
      const kr = sqrt(max(0, 1 - up * up));
      const nLen = hypot(kr * cs, up, kr * sn / ovalZ) || 1;
      const n = [kr * cs / nLen, up / nLen, (kr * sn / ovalZ) / nLen];
      const c = colFn ? colFn(y, ang, cs, sn, f) : tintC(1, 1, 1);
      return [p, n, c];
    };
    const tri = [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]];
    for (let i = 0; i < prof.length - 1; i++) {
      for (let j = 0; j < Q; j++) {
        for (const [dp, dq] of tri) {
          const [p, n, c] = pt(i + dp, j + dq);
          m.v(p, n, c);
        }
      }
    }
    return r.upload(m);
  }

  /** Smooth tapered capsule from [0,0,0] to [0,1,0] with rounded endcaps (radius 1 at ends or custom ra->rb). */
  function capsuleMesh(r, ra = 1, rb = 1, segs) {
    const Q = segs || (typeof LIGHT !== 'undefined' && LIGHT ? 8 : 10);
    const prof = [
      [0, -.055 * ra, -1],
      [.68 * ra, -.025 * ra, -.65],
      [ra, .05, 0],
      [rb, .95, 0],
      [.68 * rb, 1 + .025 * rb, .65],
      [0, 1 + .055 * rb, 1],
    ];
    const m = new Mesh();
    const tri = [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]];
    for (let i = 0; i < prof.length - 1; i++) {
      for (let j = 0; j < Q; j++) {
        for (const [dp, dq] of tri) {
          const [rad, y, up] = prof[i + dp];
          const b = TWO_PI * (j + dq) / Q;
          const k = sqrt(max(0, 1 - up * up));
          m.v([rad * cos(b), y, rad * sin(b)], [k * cos(b), up, k * sin(b)], [1, 1, 1]);
        }
      }
    }
    return r.upload(m);
  }

  /** Append a transformed ellipsoid onto an existing Mesh with fixed or tint RGB. */
  function addEllipsoid(m, cx, cy, cz, rx, ry, rz, col, latSegs = 8, lonSegs = 12, pitch = 0, yaw = 0, roll = 0) {
    const cp = cos(pitch), sp = sin(pitch), cyw = cos(yaw), syw = sin(yaw), cr = cos(roll), sr = sin(roll);
    const xf = (x, y, z) => {
      // roll (Z) -> pitch (X) -> yaw (Y)
      let x1 = x * cr - y * sr, y1 = x * sr + y * cr, z1 = z;
      let y2 = y1 * cp - z1 * sp, z2 = y1 * sp + z1 * cp;
      return [x1 * cyw + z2 * syw, y2, -x1 * syw + z2 * cyw];
    };
    const at = (i, j) => {
      const a = PI * i / latSegs, b = TWO_PI * j / lonSegs;
      const sx = sin(a) * cos(b), sy = cos(a), sz = sin(a) * sin(b);
      const q = xf(sx * rx, sy * ry, sz * rz);
      const n = xf(sx / max(1e-4, rx), sy / max(1e-4, ry), sz / max(1e-4, rz));
      const nl = hypot(n[0], n[1], n[2]) || 1;
      return [[cx + q[0], cy + q[1], cz + q[2]], [n[0] / nl, n[1] / nl, n[2] / nl]];
    };
    const tri = [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]];
    for (let i = 0; i < latSegs; i++) {
      for (let j = 0; j < lonSegs; j++) {
        for (const [dp, dq] of tri) {
          const [p, n] = at(i + dp, j + dq);
          m.v(p, n, col);
        }
      }
    }
  }

  /** Append a tapered smooth capsule segment onto an existing Mesh. */
  function addSeg(m, a, b, ra, rb, col, segs = 10, caps = true) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const l = hypot(d[0], d[1], d[2]) || .001;
    const yy = [d[0] / l, d[1] / l, d[2] / l];
    const ref = abs(yy[1]) > .95 ? [1, 0, 0] : [0, 1, 0];
    let xx = [yy[1] * ref[2] - yy[2] * ref[1], yy[2] * ref[0] - yy[0] * ref[2], yy[0] * ref[1] - yy[1] * ref[0]];
    const xl = hypot(xx[0], xx[1], xx[2]) || 1;
    xx = [xx[0] / xl, xx[1] / xl, xx[2] / xl];
    const zz = [xx[1] * yy[2] - xx[2] * yy[1], xx[2] * yy[0] - xx[0] * yy[2], xx[0] * yy[1] - xx[1] * yy[0]];
    const prof = caps
      ? [[0, -.38 * ra, -1], [ra, 0, 0], [rb, l, 0], [0, l + .38 * rb, 1]]
      : [[ra, 0, 0], [rb, l, 0]];
    const tri = [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]];
    for (let i = 0; i < prof.length - 1; i++) {
      for (let j = 0; j < segs; j++) {
        for (const [dp, dq] of tri) {
          const [rad, t, up] = prof[i + dp];
          const ang = TWO_PI * (j + dq) / segs;
          const cs = cos(ang), sn = sin(ang), kr = sqrt(max(0, 1 - up * up));
          const p = [
            a[0] + yy[0] * t + (xx[0] * cs + zz[0] * sn) * rad,
            a[1] + yy[1] * t + (xx[1] * cs + zz[1] * sn) * rad,
            a[2] + yy[2] * t + (xx[2] * cs + zz[2] * sn) * rad,
          ];
          const n = [
            yy[0] * up + (xx[0] * cs + zz[0] * sn) * kr,
            yy[1] * up + (xx[1] * cs + zz[1] * sn) * kr,
            yy[2] * up + (xx[2] * cs + zz[2] * sn) * kr,
          ];
          m.v(p, n, col);
        }
      }
    }
  }

  /** Append a curved patch on an ellipsoid head surface (for crisp curved eyes / brows / sclera). */
  function addHeadPatch(m, headFn, u0, u1, v0, v1, nu, nv, out, col, isOval = false) {
    const P = (i, j) => {
      let s = i / nu * 2 - 1, t = j / nv * 2 - 1;
      if (isOval) {
        const l = hypot(s, t);
        if (l > 1e-4) {
          const sq = max(abs(s), abs(t)) / l;
          s *= sq; t *= sq;
        }
      }
      const u = mix(u0, u1, s * .5 + .5);
      const v = mix(v0, v1, t * .5 + .5);
      const [p, n] = headFn(u, v);
      return [[p[0] + n[0] * out, p[1] + n[1] * out, p[2] + n[2] * out], n];
    };
    const tri = [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]];
    for (let i = 0; i < nu; i++) {
      for (let j = 0; j < nv; j++) {
        for (const [di, dj] of tri) {
          const [p, n] = P(i + di, j + dj);
          m.v(p, n, col);
        }
      }
    }
  }

  /** Conforming surface strip on a turned torso profile (matches Photos.suit technique). */
  function addChestStrip(m, Rfn, b0, b1, Lfn, Qfn, outFn, col, nb = 10, na = 4, dScale = .125, wScale = .205, neckLift = 0) {
    const f = (a, b) => {
      const rr = Rfn(b);
      return dScale * rr * sqrt(max(.02, 1 - (a / max(.01, wScale * rr)) ** 2));
    };
    const P = (i, j) => {
      const b = mix(b0, b1, i / nb);
      const a = mix(Lfn(b), Qfn(b), j / na);
      const rr = Rfn(b);
      const dz = outFn(a, b);
      const z = f(a, b) + dz + neckLift * max(0, b - 1.42);
      const nx = a / max(.001, (wScale * rr) ** 2);
      const nz = f(a, b) / max(.001, (dScale * rr) ** 2);
      const nl = hypot(nx, nz) || 1;
      return [[a, b, z], [nx / nl, 0, nz / nl]];
    };
    for (let i = 0; i < nb; i++) {
      for (let j = 0; j < na; j++) {
        const c = [P(i, j), P(i, j + 1), P(i + 1, j + 1), P(i + 1, j)];
        for (const t of [[0, 1, 2], [0, 2, 3]]) {
          for (const z of t) {
            const [p, n] = c[z];
            m.v(p, n, col);
          }
        }
      }
    }
  }

  // ---- Build & cache all shared meshes once per GL context ----
  function getBank(r) {
    const gl = r.gl;
    if (gl.npcV6_) return gl.npcV6_;
    const light = typeof LIGHT !== 'undefined' && LIGHT;
    const S = light ? 9 : 12;

    // 1. Torso lathes (radius profile in local y=[0..1], slightly shaped shoulders & waist)
    const torsoPts = [
      [.72, 0], [.75, .20], [.82, .42], [.93, .66], [.99, .79], [.94, .88], [.74, .95], [.32, 1],
    ];
    const torsoSleekPts = [
      [.66, 0], [.69, .22], [.78, .44], [.95, .70], [1.03, .81], [.96, .89], [.72, .955], [.30, 1],
    ];
    const torsoSoftPts = [
      [.80, 0], [.84, .22], [.90, .44], [.96, .68], [1.00, .80], [.94, .89], [.76, .955], [.35, 1],
    ];
    const torsoBellyPts = [
      [.86, 0], [.96, .18], [1.05, .36], [1.02, .56], [.96, .74], [.94, .86], [.76, .95], [.34, 1],
    ];
    const skirtPts = [
      [.98, 0], [.99, .18], [.93, .46], [.86, .74], [.78, .92], [.71, 1],
    ];
    const skirtHemCol = null;
    const Rtorso = (pts) => (b) => catmullY(pts, cl((b - .84) / .68, 0, 1));

    const torsoBase = lathe(r, torsoPts, {segs: S, rings: 10, yPow: .85});
    const torsoSleek = lathe(r, torsoSleekPts, {segs: S, rings: 10, yPow: .85});
    const torsoSoft = lathe(r, torsoSoftPts, {segs: S, rings: 10, yPow: .85});
    const torsoBelly = lathe(r, torsoBellyPts, {segs: S, rings: 10, yPow: .85, frontDip: (f, sn) => sn > 0 ? sn * .045 * sin(f * PI) : 0});
    const skirtBase = lathe(r, skirtPts, {segs: S, rings: 9});

    // Saree hem border ring (flush wrap around bottom of skirt, tinted by c2!)
    const hemRing = (pts, lo, hi, out) => {
      const sub = [[catmullY(pts, lo) * out, lo], [catmullY(pts, mix(lo, hi, .5)) * out, mix(lo, hi, .5)], [catmullY(pts, hi) * out, hi]];
      return lathe(r, sub, {segs: S, rings: 2, capBot: false, capTop: false});
    };
    const sareeHem = hemRing(skirtPts, .004, .088, 1.012);
    const sareeHemBold = hemRing(skirtPts, .004, .118, 1.016);
    const sareeHemThin = hemRing(skirtPts, .004, .062, 1.010);

    // Subtle saree front pleat strip (sits flush down the front center)
    const sareePleat = (() => {
      const m = new Mesh();
      for (let k = -1; k <= 1; k++) {
        const a0 = k * .045 - .015, a1 = k * .045 + .015;
        addChestStrip(m, y => catmullY(skirtPts, cl((y - .10) / .96, 0, 1)), .105, .98, () => a0, () => a1, () => k === 0 ? .012 : .007, tintC(.88, .88, .88), 8, 1, .172, .225);
      }
      return r.upload(m);
    })();

    // Chest-hugging diagonal saree pallu (wraps smoothly from right waist over chest to left shoulder!)
    const buildPallu = (pts, width, outExtra) => {
      const m = new Mesh();
      const Rfn = Rtorso(pts);
      // Main pallu drape in c2 (negative RGB -> tinted by u.tint = c2)
      const nb = 8, na = 4;
      const center = t => [mix(-.145, .140, t), mix(1.00, 1.46, t)];
      const P = (i, j, lift = 0) => {
        const t = i / nb, s = j / na * 2 - 1;
        const [ca, cb] = center(t);
        // Angle slightly perpendicular to diagonal
        const a = ca + s * width * .78;
        const b = cb - s * width * .32;
        const rr = Rfn(b);
        const w = .205 * rr, d = .125 * rr;
        const ratio = cl(a / max(.01, w), -.94, .94);
        const z = d * sqrt(max(.04, 1 - ratio * ratio)) + .011 + outExtra + lift;
        const nx = ratio / max(.01, w), nz = sqrt(max(.04, 1 - ratio * ratio)) / max(.01, d);
        const nl = hypot(nx, nz) || 1;
        return [[a, b, z], [nx / nl, 0, nz / nl]];
      };
      for (let i = 0; i < nb; i++) for (let j = 0; j < na; j++) {
        const col = (j === 0 || j === na - 1) ? tintC(1.05, 1.05, 1.05) : tintC(.92, .92, .92);
        const c = [P(i, j), P(i, j + 1), P(i + 1, j + 1), P(i + 1, j)];
        for (const tri of [[0, 1, 2], [0, 2, 3]]) {
          for (const z of tri) m.v(c[z][0], c[z][1], col);
        }
      }
      // Smooth wrap over left shoulder back (so side/back angles don't cut off!)
      addSeg(m, [.135, 1.47, .035], [.125, 1.46, -.075], width * .55, width * .52, tintC(.95, .95, .95), 6);
      addSeg(m, [.125, 1.46, -.075], [.085, 1.15, -.115], width * .58, width * .62, tintC(.90, .90, .90), 6);
      return r.upload(m);
    };
    const palluRefined = buildPallu(torsoPts, .062, .003);
    const palluSoft = buildPallu(torsoSoftPts, .066, .004);
    const palluSleek = buildPallu(torsoSleekPts, .052, .002);
    const palluBold = buildPallu(torsoPts, .078, .006);

    // 2. Smooth turned heads (clean jaw taper, no lumpy voxels!)
    const headRefinedPts = [[0, 0], [.42, .04], [.72, .16], [.88, .35], [.96, .58], [.94, .80], [.76, .94], [0, 1]];
    const headSoftPts = [[0, 0], [.52, .05], [.84, .18], [.97, .36], [1.0, .58], [.95, .81], [.76, .94], [0, 1]];
    const headSleekPts = [[0, 0], [.36, .035], [.65, .17], [.84, .36], [.94, .60], [.92, .81], [.74, .945], [0, 1]];

    const buildHeadMesh = (pts, colFn = null, segsOverride = null, ringsOverride = null) => lathe(r, pts, {segs: segsOverride || (light ? 10 : 14), rings: ringsOverride || 9, capBot: true, capTop: true, ovalZ: 1.0, colFn});
    const cheekColFn = (y, ang, cs, sn) => {
      if (sn <= .45) return tintC(1, 1, 1);
      const dy = (y - .41) / .085;
      const dx = (abs(cs) - .46) / .24;
      const d2 = dy * dy + dx * dx;
      const k = d2 < 1 ? (1 - d2) * (1 - d2) * cl((sn - .45) / .35, 0, 1) : 0;
      return tintC(1, mix(1, .89, k), mix(1, .86, k));
    };
    const headRefined = buildHeadMesh(headRefinedPts);
    const headSoft = buildHeadMesh(headSoftPts, cheekColFn, light ? 12 : 18, 14);
    const headSleek = buildHeadMesh(headSleekPts);

    // Helper mapping head normalized (u = yaw around front, v = vertical 0..1) to local head point + normal
    const headSurf = (pts, rx, ry, rz) => (u, v) => {
      const rr = catmullY(pts, cl(v, .05, .95));
      const du = .02;
      const dr = (catmullY(pts, min(.96, v + du)) - catmullY(pts, max(.04, v - du))) / (2 * du);
      const cs = cos(u), sn = sin(u);
      const p = [rr * sn * rx, (v - .5) * 2 * ry, rr * cs * rz];
      const n = [sn / max(.01, rx), -dr / max(.01, ry) * .35, cs / max(.01, rz)];
      const nl = hypot(n[0], n[1], n[2]) || 1;
      return [p, [n[0] / nl, n[1] / nl, n[2] / nl]];
    };

    // 3. Shared capsule & limb meshes
    const capUnit = capsuleMesh(r, 1, 1);
    const capTaper = capsuleMesh(r, 1, .82);
    const capCalf = capsuleMesh(r, 1.02, .76);

    // 4. Crisp folded shirt collar (wraps around neck base in 1 call, tintable by c or white)
    const buildCollar = (rad, h, flare = 1.24) => {
      const m = new Mesh();
      const segs = 12;
      const tri = [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]];
      for (let j = 0; j < segs; j++) {
        const a0 = TWO_PI * j / segs, a1 = TWO_PI * (j + 1) / segs;
        // Leave a small front V notch open
        const mid = (a0 + a1) * .5;
        const front = sin(mid);
        if (front > .88) continue;
        const ring = (a, y, rr, nUp) => [[cos(a) * rr, y, sin(a) * rr], [cos(a), nUp, sin(a)]];
        const c00 = ring(a0, 0, rad * flare, .25);
        const c01 = ring(a1, 0, rad * flare, .25);
        const c11 = ring(a1, h, rad, .35);
        const c10 = ring(a0, h, rad, .35);
        const grid = [[c00, c01], [c10, c11]];
        for (const [dp, dq] of tri) {
          const [p, n] = grid[dp][dq];
          m.v(p, n, tintC(1, 1, 1));
        }
        // Inside darkening
        for (const [dp, dq] of [[0, 0], [1, 1], [0, 1], [0, 0], [1, 0], [1, 1]]) {
          const [p, n] = grid[dp][dq];
          m.v([p[0] * .94, p[1], p[2] * .94], [-n[0], n[1], -n[2]], tintC(.78, .78, .78));
        }
      }
      return r.upload(m);
    };
    const collarMed = buildCollar(.066, .044, 1.32);
    const collarBold = buildCollar(.070, .054, 1.40);

    // 5. Shirt placket + buttons + waist belt + buckle (1 call per shirted character, matched to exact waistW/waistD!)
    const buildShirtAccents = (pts, beltY = .91, beltH = .046, bold = false, wScale = .208, dScale = .128) => {
      const m = new Mesh();
      const Rfn = Rtorso(pts);
      // Placket strip
      const pw = bold ? .019 : .013;
      addChestStrip(m, Rfn, beltY + beltH * .5, 1.48, () => -pw, () => pw, () => .0065, tintC(.88, .88, .88), 5, 1, dScale, wScale);
      // Small fixed crisp buttons
      const btnCol = [.16, .18, .22];
      for (const by of [1.02, 1.12, 1.22, 1.32, 1.41]) {
        const rr = Rfn(by);
        addEllipsoid(m, 0, by, dScale * rr + .009, .0068, .0068, .0038, btnCol, 2, 4);
      }
      // Leather belt ring wrapping snugly OUTSIDE the torso waist
      const bw = Rfn(beltY) * wScale * 1.05, bd = Rfn(beltY) * dScale * 1.06;
      const bSegs = 14;
      const bCol = [.17, .11, .08];
      for (let j = 0; j < bSegs; j++) {
        const a0 = TWO_PI * j / bSegs, a1 = TWO_PI * (j + 1) / bSegs;
        const pt = (a, y) => [cos(a) * bw, y, sin(a) * bd];
        const nr = a => [cos(a) / bw, 0, sin(a) / bd];
        const n0 = nr(a0), n1 = nr(a1);
        const l0 = hypot(n0[0], n0[2]) || 1, l1 = hypot(n1[0], n1[2]) || 1;
        const g = [
          [pt(a0, beltY - beltH * .5), [n0[0] / l0, 0, n0[2] / l0]],
          [pt(a1, beltY - beltH * .5), [n1[0] / l1, 0, n1[2] / l1]],
          [pt(a1, beltY + beltH * .5), [n1[0] / l1, 0, n1[2] / l1]],
          [pt(a0, beltY + beltH * .5), [n0[0] / l0, 0, n0[2] / l0]],
        ];
        for (const idx of [0, 1, 2, 0, 2, 3]) m.v(g[idx][0], g[idx][1], bCol);
      }
      // Metallic brass buckle (centered front, proud of belt!)
      const bkW = bold ? .036 : .028, bkH = beltH * .98;
      addEllipsoid(m, 0, beltY, bd + .007, bkW, bkH * .52, .009, [.82, .68, .34], 2, 6);
      addEllipsoid(m, 0, beltY, bd + .013, bkW * .56, bkH * .28, .005, [.17, .11, .08], 2, 4);
      return r.upload(m);
    };
    const shirtAccRef = buildShirtAccents(torsoPts, .865, .044, false, .208, .128);
    const shirtAccSoft = buildShirtAccents(torsoSoftPts, .865, .050, false, .218, .138);
    const shirtAccSleek = buildShirtAccents(torsoSleekPts, .87, .038, false, .204, .120);
    const shirtAccBold = buildShirtAccents(torsoPts, .865, .060, true, .222, .140);

    // 6. Baked 1-call Director Suit Front (open grey blazer lapels, white shirt V, crisp collar, blue dotted tie, buttons, pocket square, seam)
    const buildSuit = (pts, lapelScale = 1, buttonY = [1.045, .955]) => {
      const m = new Mesh();
      const Rfn = Rtorso(pts);
      const open = b => .074 * max(0, (b - 1.07) / .42) ** .82;
      const tieW = b => b > 1.422 ? .013 + (b - 1.422) * .22 : min(.0115 + (1.422 - b) * .072, open(b) + .001);
      const lapW = b => .058 * lapelScale * cl((b - 1.07) / .24, 0, 1) ** .88;
      const colW = b => .042 * lapelScale - .10 * max(0, b - 1.40);
      const white = [.95, .96, .95];
      const tieBlue = [.17, .37, .66];
      const tieDot = [.92, .95, 1.0];
      const darkBtn = [.14, .14, .17];
      const jacketDark = tintC(.72, .72, .72);
      const jacketMid = tintC(.86, .86, .86);
      const pocketCol = [.94, .95, .97];

      // White shirt V
      addChestStrip(m, Rfn, 1.07, 1.505, b => -open(b), open, () => .005, white, 6, 2, .125, .205, .15);
      // Blue tie blade + knot proud of shirt (no z-fighting!)
      addChestStrip(m, Rfn, 1.08, 1.425, b => -tieW(b), tieW, () => .012, tieBlue, 6, 2, .125, .205, .15);
      addChestStrip(m, Rfn, 1.425, 1.48, b => -tieW(b), tieW, () => .016, tieBlue, 2, 2, .125, .205, .15);
      // Baked tiny white tie dots (eliminates 14 separate orb draw calls!)
      for (let i = 0; i < 8; i++) {
        const b = 1.405 - i * .036;
        if (b < 1.12) continue;
        const rr = Rfn(b);
        const xs = i % 2 ? [-.009, .009] : [0];
        for (const a of xs) {
          if (b < 1.18 && a) continue;
          const z = .125 * rr * sqrt(max(.02, 1 - (a / (.205 * rr)) ** 2)) + .0155 + .15 * max(0, b - 1.42);
          addEllipsoid(m, a, b, z, .0038, .0044, .0022, tieDot, 2, 4);
        }
      }
      // Notched lapels & blazer collar (tinted darker by u.tint = blazer grey!)
      for (const s of [-1, 1]) {
        addChestStrip(m, Rfn, 1.07, 1.33, b => s * (open(b) - .002), b => s * (open(b) + lapW(b)), () => .012, jacketDark, 5, 2, .125, .205, .15);
        addChestStrip(m, Rfn, 1.34, 1.495, b => s * (open(b) - .002), b => s * (open(b) + colW(b)), () => .013, jacketMid, 4, 1, .125, .205, .15);
        // White collar wing tips over tie knot
        addSeg(m, [s * .058, 1.505, .052], [s * .020, 1.448, .112], .016, .010, white, 5, false);
      }
      // Blazer front buttons + center seam + crisp white pocket square + pocket flap accents
      for (const b of buttonY) {
        const rr = Rfn(b);
        addEllipsoid(m, 0, b, .125 * rr + .009, .010, .011, .006, darkBtn, 2, 5);
      }
      addChestStrip(m, Rfn, .86, 1.075, () => -.003, () => .003, () => .0045, jacketDark, 3, 1);
      // Pocket square (viewer's right / character's left chest)
      const pRr = Rfn(1.275);
      const pZ = .125 * pRr * sqrt(max(.02, 1 - (.098 / (.205 * pRr)) ** 2)) + .009;
      addEllipsoid(m, .098, 1.285, pZ, .025, .014, .006, pocketCol, 2, 5);
      addChestStrip(m, Rfn, 1.262, 1.276, () => .072, () => .124, () => .008, jacketDark, 1, 2);
      // Lower hip pockets
      for (const s of [-1, 1]) {
        addChestStrip(m, Rfn, .90, .916, () => s * .092, () => s * .162, () => .008, jacketDark, 1, 2);
      }
      return r.upload(m);
    };
    const suitRef = buildSuit(torsoPts, 1.0);
    const suitSoft = buildSuit(torsoSoftPts, 1.06);
    const suitSleek = buildSuit(torsoSleekPts, 1.04);
    const suitBold = buildSuit(torsoPts, 1.15);

    // 7. Kurta collar + placket (tintable darker by kurta color, 1 call!)
    const kurtaTrim = (() => {
      const m = new Mesh();
      const Rfn = Rtorso(torsoPts);
      addChestStrip(m, Rfn, 1.24, 1.50, () => -.016, () => .016, () => .0055, tintC(.74, .74, .74), 7, 2);
      addChestStrip(m, Rfn, .50, .54, () => -.205, () => .205, () => .004, tintC(.82, .82, .82), 2, 8);
      for (const by of [1.29, 1.36, 1.43]) {
        const rr = Rfn(by);
        addEllipsoid(m, 0, by, .125 * rr + .007, .006, .006, .0035, [.86, .80, .62], 3, 5);
      }
      return r.upload(m);
    })();

    // 8. Clean two-tone shoe (upper tintable + crisp off-white sole, 1 call!) & sleek formal shoe & saree sandal
    const buildShoe = (soleH, soleCol, toeLen = .21, wide = .052, chunky = 1) => {
      const m = new Mesh();
      // Upper foot shell (tinted by shoe color via negative RGB)
      addEllipsoid(m, 0, .048 * chunky, .055 * toeLen / .21, wide * chunky, .042 * chunky, .112 * toeLen / .21, tintC(1, 1, 1), 4, 8);
      addEllipsoid(m, 0, .062 * chunky, -.018, wide * .86 * chunky, .036 * chunky, .055, tintC(.92, .92, .92), 3, 6);
      // Sole (fixed color)
      addEllipsoid(m, 0, soleH * .55, .052 * toeLen / .21, wide * 1.08 * chunky, soleH * .65, .120 * toeLen / .21, soleCol, 3, 8);
      return r.upload(m);
    };
    const shoeSneaker = buildShoe(.022, [.90, .89, .86], .21, .052, 1.0);
    const shoeChunky = buildShoe(.032, [.93, .91, .86], .225, .059, 1.15);
    const shoeFormal = buildShoe(.020, [.11, .09, .09], .225, .048, .96);
    const shoeSandal = (() => {
      const m = new Mesh();
      // Flat brown sole + twin straps (foot skin drawn separately so sandals match every skin tone!)
      addEllipsoid(m, 0, .012, .052, .049, .012, .116, [.26, .16, .10], 4, 10);
      addSeg(m, [-.044, .030, .085], [.044, .030, .085], .012, .012, tintC(.85, .85, .85), 6);
      addSeg(m, [-.042, .040, .018], [.042, .040, .018], .011, .011, tintC(.85, .85, .85), 6);
      return r.upload(m);
    })();

    // 9. Smooth palm + angled thumb hand (replaces ping-pong ball, 1 call!)
    const handMesh = (() => {
      const m = new Mesh();
      addEllipsoid(m, 0, -.018, 0, .034, .044, .021, tintC(1, 1, 1), 4, 7);
      addSeg(m, [.024, -.005, .006], [.042, -.028, .018], .011, .009, tintC(.96, .96, .96), 5);
      addEllipsoid(m, 0, -.054, .002, .029, .020, .016, tintC(.97, .97, .97), 3, 6);
      return r.upload(m);
    })();

    // 10. Crisp facial feature sets (curved onto exact head surface so zero poking or flat cards!)
    const buildEyes = (pts, rx, ry, rz, mode) => {
      const surf = headSurf(pts, rx, ry, rz);
      const mOpen = new Mesh(), mBlink = new Mesh();
      for (const s of [-1, 1]) {
        const uC = s * (mode === 'soft' ? .36 : .34);
        const vC = mode === 'soft' ? .52 : .545;
        const dark = [.07, .055, .055];
        if (mode === 'soft') {
          // Expressive blinking sclera + iris + catchlight + curved upper lash
          addHeadPatch(mOpen, surf, uC - .16, uC + .16, vC - .075, vC + .075, 3, 3, .0035, [.96, .95, .92], true);
          addHeadPatch(mOpen, surf, uC - .095, uC + .095, vC - .068, vC + .068, 3, 3, .0062, [.14, .10, .09], true);
          addHeadPatch(mOpen, surf, uC - .042, uC + .042, vC - .030, vC + .030, 2, 2, .0076, [.04, .03, .03], true);
          // Crisp tiny white highlight
          addHeadPatch(mOpen, surf, uC + .018, uC + .060, vC + .018, vC + .052, 1, 1, .0090, [.99, .99, 1.0], true);
          // Soft curved upper lash
          addHeadPatch(mOpen, surf, uC - .165, uC + .165, vC + .058, vC + .090, 3, 1, .0080, dark, false);
          // Blink line
          addHeadPatch(mBlink, surf, uC - .15, uC + .15, vC - .014, vC + .010, 3, 1, .0055, dark, false);
        } else if (mode === 'sleek') {
          // Graphic novel sleek lidded dark eyes (zero sclera clutter, calm mature look)
          addHeadPatch(mOpen, surf, uC - .13, uC + .13, vC + .018, vC + .048, 3, 1, .0065, dark, false);
          addHeadPatch(mOpen, surf, uC - .072, uC + .072, vC - .052, vC + .030, 3, 3, .0052, dark, true);
          addHeadPatch(mBlink, surf, uC - .13, uC + .13, vC - .008, vC + .016, 3, 1, .0055, dark, false);
        } else {
          // Refined & Storybook: clean vertical-pill dark eyes (no sclera whites!)
          const w = mode === 'bold' ? .085 : .076;
          const h = mode === 'bold' ? .068 : .060;
          addHeadPatch(mOpen, surf, uC - w, uC + w, vC - h, vC + h, 3, 3, .0055, dark, true);
          addHeadPatch(mBlink, surf, uC - w * 1.4, uC + w * 1.4, vC - .012, vC + .012, 3, 1, .0055, dark, false);
        }
      }
      return {open: r.upload(mOpen), blink: r.upload(mBlink)};
    };

    const buildBrows = (pts, rx, ry, rz, mode) => {
      const surf = headSurf(pts, rx, ry, rz);
      const m = new Mesh();
      for (const s of [-1, 1]) {
        const uC = s * (mode === 'soft' ? .36 : .34);
        const vB = mode === 'soft' ? .645 : mode === 'sleek' ? .64 : .645;
        const w = mode === 'soft' ? .16 : mode === 'bold' ? .155 : .145;
        const th = mode === 'bold' ? .024 : mode === 'soft' ? .022 : .018;
        addHeadPatch(m, surf, uC - w, uC + w, vB - th * .5, vB + th * .5, 5, 2, .0060, tintC(.88, .88, .88), true);
      }
      return r.upload(m);
    };

    // Ears & soft button nose (shared smooth shapes tinted by skin!)
    const buildEarsNose = (rx, ry, rz, noseSize = 1, earSize = 1) => {
      const m = new Mesh();
      for (const s of [-1, 1]) {
        addEllipsoid(m, s * rx * .89, -.03 * ry, -.005 * rz, .018 * earSize, .027 * earSize, .019 * earSize, tintC(.93, .90, .89), 4, 6);
      }
      // Subtle soft button nose (slightly tucked for clean ink integration, zero dark hole!)
      addEllipsoid(m, 0, -.010 * ry, rz * .94, .013 * noseSize, .018 * noseSize, .017 * noseSize, tintC(.96, .93, .91), 3, 6);
      return r.upload(m);
    };

    // Small tasteful dark smile/neutral line for warm & expressive (kept tiny & gentle so clean-shaven never looks smudged!)
    const buildMouthLine = (pts, rx, ry, rz) => {
      const surf = headSurf(pts, rx, ry, rz);
      const m = new Mesh();
      addHeadPatch(m, surf, -.14, .14, .295, .322, 6, 2, .0045, [.34, .18, .15], true);
      return r.upload(m);
    };

    // Pre-build the 4 facial kits matching each head silhouette
    const kits = {
      refined: {
        head: headRefined,
        eyes: buildEyes(headRefinedPts, .100, .126, .106, 'pill'),
        brows: buildBrows(headRefinedPts, .100, .126, .106, 'thin'),
        earsNose: buildEarsNose(.100, .126, .106, .95, .95),
        mouth: null,
        headS: [.100, .126, .106],
        eyeY: .011,
        eyeZ: .104,
      },
      soft: {
        head: headSoft,
        eyes: buildEyes(headSoftPts, .118, .134, .120, 'soft'),
        brows: buildBrows(headSoftPts, .118, .134, .120, 'soft'),
        earsNose: buildEarsNose(.118, .134, .120, 1.08, 1.12),
        mouth: buildMouthLine(headSoftPts, .118, .134, .120),
        headS: [.118, .134, .120],
        eyeY: .006,
        eyeZ: .120,
      },
      sleek: {
        head: headSleek,
        eyes: buildEyes(headSleekPts, .094, .124, .102, 'sleek'),
        brows: buildBrows(headSleekPts, .094, .124, .102, 'sleek'),
        earsNose: buildEarsNose(.094, .124, .102, 1.05, .88),
        mouth: null,
        headS: [.094, .124, .102],
        eyeY: .011,
        eyeZ: .099,
      },
      storybook: {
        head: headSoft,
        eyes: buildEyes(headSoftPts, .106, .126, .110, 'bold'),
        brows: buildBrows(headSoftPts, .106, .126, .110, 'bold'),
        earsNose: buildEarsNose(.106, .126, .110, 1.05, 1.06),
        mouth: null,
        headS: [.106, .126, .110],
        eyeY: .011,
        eyeZ: .108,
      },
    };

    // 11. Seamless 360° sculpted hair shell conforming directly to headSoftPts (zero seams, zero bald temple wedges!)
    const smoothstep = (e0, e1, x) => { const t = cl((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };
    const buildHairShell = (headPts, style) => {
      const m = new Mesh();
      const col = tintC(1, 1, 1);
      const colD = tintC(.90, .90, .90);

      if (style === 'bald') {
        // Clean bald crown with continuous U-shaped horseshoe hair band wrapping temple -> ear -> nape -> ear -> temple
        const NA = light ? 14 : 20, NR = 4;
        const a0 = 1.24, a1 = TWO_PI - 1.24; // around back (+z is PI/2; wait: use offset relative to front!)
        // Parameterize angle relative to back center (-PI/2): s in [-1..1] spanning from left temple to right temple
        const maxDev = PI - 1.24; // ~1.90 rad each side from nape
        const ptBand = (s, t, rMul = 1) => {
          const ang = -PI * .5 + s * maxDev;
          const aFront = abs(atan2(cos(ang), sin(ang)));
          const endT = smoothstep(0, .14, 1 - abs(s));
          const vBot = mix(.28, .17, smoothstep(1.24, 2.25, aFront));
          const earArch = .10 * Math.exp(-(((aFront - 1.56) / .24) ** 2));
          const vTop = mix(.43, .48, smoothstep(1.24, 2.30, aFront)) + earArch;
          const v = mix(vBot, vTop, t);
          const rad = catmullY(headPts, cl(v, .04, .98)) * (1.06 + .05 * Math.sin(t * PI) * endT) * rMul;
          return [rad * cos(ang), (v - .5) * 2, rad * sin(ang)];
        };
        const outNorm = (p) => { const l = hypot(p[0], p[1] * .6, p[2]) || 1; return [p[0] / l, p[1] * .6 / l, p[2] / l]; };
        const grid = [];
        for (let i = 0; i <= NR + 1; i++) {
          const row = [];
          const t = i === 0 ? 0 : (i - 1) / NR;
          const rMul = i === 0 ? .95 : (i === NR + 1 ? .95 : 1);
          const tv = i === NR + 1 ? 1 : t;
          for (let j = 0; j <= NA; j++) {
            const s = j / NA * 2 - 1;
            const p = ptBand(s, tv, rMul);
            row.push([p, outNorm(p)]);
          }
          grid.push(row);
        }
        for (let i = 0; i <= NR; i++) {
          const c = i === 0 || i === NR ? colD : col;
          for (let j = 0; j < NA; j++) {
            // Winding matching outward orientation around back (s increases CCW viewed from +y -> opposite to lathe!)
            const p00 = grid[i][j], p01 = grid[i][j + 1], p11 = grid[i + 1][j + 1], p10 = grid[i + 1][j];
            for (const q of [p00, p11, p01, p00, p10, p11]) m.v(q[0], q[1], c);
          }
        }
        // Cap left and right temple ends
        for (const endIdx of [0, NA]) {
          const center = ptBand(endIdx === 0 ? -1 : 1, .5, .98);
          const nSign = endIdx === 0 ? -1 : 1;
          for (let i = 0; i <= NR; i++) {
            const a = grid[i][endIdx][0], b = grid[i + 1][endIdx][0];
            const tri = nSign > 0 ? [center, a, b] : [center, b, a];
            const n = [nSign, 0, .5];
            const nl = hypot(n[0], n[1], n[2]);
            for (const p of tri) m.v(p, [n[0] / nl, n[1] / nl, n[2] / nl], colD);
          }
        }
        return r.upload(m);
      }

      // Full continuous 360° hair shell for short, sleek, spiky, bun, curly
      const Q = light ? 16 : 24;
      const R = 8;
      const hairlineV = (ang) => {
        const aFront = abs(atan2(cos(ang), sin(ang))); // 0 front (+z), PI/2 ears (±x), PI nape (-z)
        // Forehead cleanly above brows (0.656) without looking too tall!
        let v = .72;
        if (style === 'bun') {
          // Gentle center-part dip
          v = mix(.745, .675, smoothstep(0, .58, aFront));
        } else if (style === 'short') {
          // Subtle asymmetric side-fringe wave
          v = .715 + .022 * sin(ang - .55) * (1 - smoothstep(.45, 1.0, aFront));
        } else if (style === 'sleek') {
          v = .72 + .028 * cos(ang - .35) * (1 - smoothstep(.45, 1.0, aFront));
        } else if (style === 'curly') {
          v = .71 + .018 * sin(ang * 5) * (1 - smoothstep(.5, 1.1, aFront));
        }
        // Smooth transition: forehead (0..0.52) -> temples (0.52..1.08) -> sideburns (1.08..1.38)
        v = mix(v, .55, smoothstep(.50, 1.08, aFront));
        v = mix(v, .39, smoothstep(1.06, 1.32, aFront));
        // Arch smoothly over the ears (ear centered at aFront = PI/2, ear top v ≈ 0.56)
        const earArch = .17 * Math.exp(-(((aFront - 1.56) / .20) ** 2));
        v += earArch * smoothstep(1.24, 1.44, aFront) * (1 - smoothstep(1.74, 1.98, aFront));
        // Smooth drop behind ears to cover full nape in ONE continuous piece!
        v = mix(v, .16, smoothstep(1.68, 2.28, aFront));
        return cl(v, .14, .82);
      };

      // Ring 0 is tucked inner rim (radScale = 0.96); rings 1..R+1 run smoothly from vBot(ang) to crown v = 1.0
      const pos = [];
      for (let i = 0; i <= R + 1; i++) {
        const row = [];
        for (let j = 0; j <= Q; j++) {
          const ang = TWO_PI * j / Q;
          const aFront = abs(atan2(cos(ang), sin(ang)));
          const vb = hairlineV(ang);
          const tucked = i === 0;
          const t = tucked ? 0 : (i - 1) / R;
          const v = mix(vb, 1.0, t ** .92);
          const baseRad = catmullY(headPts, cl(v, .04, .995));
          // Sculpted volume profile (swells cleanly above hairline, subtle fringe/wave fullness)
          let rScale = tucked ? .96 : mix(1.07, 1.13, Math.sin(t * PI * .78));
          if (!tucked && (style === 'short' || style === 'sleek')) {
            // Subtle upper-front hair volume sweep
            rScale += .038 * (1 - smoothstep(0, .85, aFront)) * smoothstep(.05, .38, t) * (1 - smoothstep(.55, .95, t));
          }
          if (!tucked && style === 'curly') {
            rScale += .055 * sin(ang * 7) * Math.sin(t * PI);
          }
          if (!tucked && style === 'bun') {
            rScale += .022 * Math.sin(t * PI);
          }
          const crownLift = tucked ? 0 : .065 * (t ** 1.35) + (style === 'curly' ? .025 * Math.cos(ang * 7) * t : 0);
          const rad = t >= .999 ? 0 : baseRad * rScale;
          row.push([rad * cos(ang), (v - .5) * 2 + crownLift, rad * sin(ang)]);
        }
        pos.push(row);
      }

      // Smooth per-vertex outward normals from grid partial derivatives (verified radially outward!)
      const nrm = [];
      for (let i = 0; i <= R + 1; i++) {
        const row = [];
        for (let j = 0; j <= Q; j++) {
          const p = pos[i][j];
          if (i === R + 1) {
            row.push([0, 1, 0]);
            continue;
          }
          const pL = pos[i][(j - 1 + Q) % Q], pR = pos[i][(j + 1) % Q];
          const pD = pos[max(0, i - 1)][j], pU = pos[min(R + 1, i + 1)][j];
          const dA = [pR[0] - pL[0], pR[1] - pL[1], pR[2] - pL[2]];
          const dT = [pU[0] - pD[0], pU[1] - pD[1], pU[2] - pD[2]];
          // Cross product (dT x dA) points radially outward for ang CCW-from-above / t upward
          let nx = dT[1] * dA[2] - dT[2] * dA[1];
          let ny = dT[2] * dA[0] - dT[0] * dA[2];
          let nz = dT[0] * dA[1] - dT[1] * dA[0];
          const dotR = nx * p[0] + ny * (p[1] - .15) + nz * p[2];
          if (dotR < 0) { nx = -nx; ny = -ny; nz = -nz; }
          const nl = hypot(nx, ny, nz);
          if (nl < 1e-5) {
            const rl = hypot(p[0], p[1] - .15, p[2]) || 1;
            row.push([p[0] / rl, (p[1] - .15) / rl, p[2] / rl]);
          } else {
            row.push([nx / nl, ny / nl, nz / nl]);
          }
        }
        nrm.push(row);
      }

      // Emit triangles using lathe-identical outward winding!
      const tri = [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]];
      for (let i = 0; i <= R; i++) {
        const ringCol = i === 0 ? colD : col;
        for (let j = 0; j < Q; j++) {
          for (const [dp, dq] of tri) {
            m.v(pos[i + dp][j + dq], nrm[i + dp][j + dq], ringCol);
          }
        }
      }

      // Style-specific crown additions rooted solidly inside the seamless shell!
      if (style === 'spiky') {
        // 10 short tapered black spikes rooted cleanly inside the upper crown (Director rule!)
        for (let i = 0; i < 10; i++) {
          const a = i * 2.39996, rad = .52 * sqrt((i + .30) / 10);
          const bx = sin(a) * rad, bz = -.04 + cos(a) * rad * .86;
          const by = .80 - rad * .24;
          const tx = bx * 1.40, tz = bz * 1.18 + .18, ty = by + .40 - rad * .12;
          addSeg(m, [bx, by, bz], [tx, ty, tz], .17, .036, col, 4, false);
        }
      } else if (style === 'bun') {
        // High clearly visible rounded bun + warm gold hair-tie ring (Rupa & Fortune Teller!)
        addEllipsoid(m, 0, .84, -.74, .54, .46, .48, col, 5, 10);
        addEllipsoid(m, 0, .64, -.60, .34, .085, .34, [.86, .70, .30], 3, 8, .62);
      }

      return r.upload(m);
    };
    const hair = {
      short: buildHairShell(headSoftPts, 'short'),
      sleek: buildHairShell(headSoftPts, 'sleek'),
      spiky: buildHairShell(headSoftPts, 'spiky'),
      bun: buildHairShell(headSoftPts, 'bun'),
      bald: buildHairShell(headSoftPts, 'bald'),
      curly: buildHairShell(headSoftPts, 'curly'),
    };

    // 12. Neat smooth jaw-hugging beard & mustache (for Ponit only — zero chin smudges on clean-shaven cast!)
    const beardMesh = (() => {
      const m = new Mesh();
      const col = tintC(1, 1, 1);
      // Curved jaw beard hugging lower head shell tightly
      addEllipsoid(m, 0, -.58, .24, .76, .42, .68, col, 5, 10);
      // Clean sideburn connectors
      for (const s of [-1, 1]) addSeg(m, [s * .76, -.10, .10], [s * .68, -.50, .28], .14, .18, col, 4, false);
      // Neat upper-lip mustache
      addEllipsoid(m, 0, -.28, .86, .34, .09, .14, tintC(.92, .92, .92), 3, 6);
      return r.upload(m);
    })();

    // 13. Wire-only rectangular frameless glasses (Director rule: transparent wire-only, NO opaque lens panes!)
    const wireGlasses = (() => {
      const m = new Mesh();
      const metal = [.82, .86, .88];
      const darkRim = [.48, .52, .56];
      for (const s of [-1, 1]) {
        const x0 = s * .014, x1 = s * .065;
        const y0 = -.017, y1 = .018;
        const z0 = .019, z1 = .010;
        // Thin rectangular wire frame bars
        addSeg(m, [x0, y1, z0], [x1, y1, z1], .0024, .0024, metal, 4, false);
        addSeg(m, [x0, y0, z0], [x1, y0, z1], .0019, .0019, darkRim, 4, false);
        addSeg(m, [x0, y0, z0], [x0, y1, z0], .0021, .0021, metal, 4, false);
        addSeg(m, [x1, y0, z1], [x1, y1, z1], .0022, .0022, metal, 4, false);
        // Temple arm back to ear
        addSeg(m, [x1, .006, z1], [s * .099, .003, -.092], .0021, .0019, metal, 4, false);
      }
      // Nose bridge
      addSeg(m, [-.014, .006, .020], [.014, .006, .020], .0023, .0023, metal, 4, false);
      return r.upload(m);
    })();

    // 14. Optional dark sunglasses (for ?dark=1 preview check)
    const darkGlasses = (() => {
      const m = new Mesh();
      const ink = [.02, .02, .025];
      for (const s of [-1, 1]) {
        addEllipsoid(m, s * .040, 0, .012, .031, .024, .010, ink, 5, 10);
        addSeg(m, [s * .069, .004, .006], [s * .099, .003, -.090], .0045, .0035, ink, 5);
      }
      addSeg(m, [-.018, .005, .018], [.018, .005, .018], .0045, .0045, ink, 5);
      return r.upload(m);
    })();

    // 15. Optional smooth props (notebook/pouch/backpack)
    const bank = {
      torsoBase, torsoSleek, torsoSoft, torsoBelly, skirtBase,
      sareeHem, sareeHemBold, sareeHemThin, sareePleat,
      palluRefined, palluSoft, palluSleek, palluBold,
      kits, hair, beardMesh,
      capUnit, capTaper, capCalf,
      collarMed, collarBold,
      shirtAccRef, shirtAccSoft, shirtAccSleek, shirtAccBold,
      suitRef, suitSoft, suitSleek, suitBold,
      kurtaTrim,
      shoeSneaker, shoeChunky, shoeFormal, shoeSandal,
      handMesh,
      wireGlasses, darkGlasses,
    };
    return gl.npcV6_ = bank;
  }

  // ---- Per-style proportion & detail presets (clearly distinct silhouettes!) ----
  const CFG = {
    refined: {
      torsoKey: 'torsoBase', shirtAcc: 'shirtAccRef', suit: 'suitRef', pallu: 'palluRefined', hem: 'sareeHem',
      collar: 'collarMed', kit: 'refined', shoe: 'shoeSneaker',
      scaleH: 1.00, headY: 1.662, headS: [1.02, 1.02, 1.02], shoulderW: .182, armR: .058, foreR: .046,
      thighR: .082, shinR: .070, legX: .094, waistW: .208, waistD: .128, hipY: .90,
      hairScale: 1.0, hairMode: 'short', cheekTint: false,
    },
    soft: {
      torsoKey: 'torsoSoft', shirtAcc: 'shirtAccSoft', suit: 'suitSoft', pallu: 'palluSoft', hem: 'sareeHem',
      collar: 'collarMed', kit: 'soft', shoe: 'shoeSneaker',
      scaleH: .95, headY: 1.678, headS: [1.14, 1.12, 1.12], shoulderW: .190, armR: .062, foreR: .049,
      thighR: .088, shinR: .075, legX: .100, waistW: .218, waistD: .138, hipY: .89,
      hairScale: 1.03, hairMode: 'short', cheekTint: true,
    },
    sleek: {
      torsoKey: 'torsoSleek', shirtAcc: 'shirtAccSleek', suit: 'suitSleek', pallu: 'palluSleek', hem: 'sareeHemThin',
      collar: 'collarMed', kit: 'sleek', shoe: 'shoeFormal',
      scaleH: 1.06, headY: 1.656, headS: [.94, .95, .94], shoulderW: .198, armR: .053, foreR: .041,
      thighR: .075, shinR: .064, legX: .088, waistW: .204, waistD: .120, hipY: .92,
      hairScale: .99, hairMode: 'sleek', cheekTint: false,
    },
    storybook: {
      torsoKey: 'torsoBase', shirtAcc: 'shirtAccBold', suit: 'suitBold', pallu: 'palluBold', hem: 'sareeHemBold',
      collar: 'collarBold', kit: 'storybook', shoe: 'shoeChunky',
      scaleH: .98, headY: 1.670, headS: [1.08, 1.06, 1.06], shoulderW: .200, armR: .066, foreR: .052,
      thighR: .090, shinR: .078, legX: .102, waistW: .222, waistD: .140, hipY: .90,
      hairScale: 1.04, hairMode: 'short', cheekTint: false,
    },
  };

  // ---- Draw helpers ----
  function drawTinted(r, mesh, mat, stretch, tintCol) {
    const gl = r.gl, {u} = r.lit;
    gl.uniformMatrix4fv(u.model, false, mat);
    gl.uniform3f(u.stretch, stretch[0], stretch[1], stretch[2]);
    if (u.tint) {
      gl.uniform3f(u.tint, tintCol[0], tintCol[1], tintCol[2]);
      gl.uniform4f(u.paint, 0, 0, 0, 0);
    } else {
      gl.uniform4f(u.paint, tintCol[0], tintCol[1], tintCol[2], 1);
    }
    gl.bindVertexArray(mesh.vao);
    gl.drawArrays(gl.TRIANGLES, 0, mesh.n);
  }

  function matAt(x, y, v, h, sx, sy, sz, tilt = 0) {
    const cs = cos(h), sn = sin(h);
    return [
      cs * sx, 0, sn * sx, 0,
      sn * tilt * sy, sy, -cs * tilt * sy, 0,
      -sn * sz, 0, cs * sz, 0,
      x, y, -v, 1,
    ];
  }

  function barMesh(r, mesh, a, b, ra, col, rb = ra) {
    const d = [b[0] - a[0], b[1] - a[1], -(b[2] - a[2])];
    const l = hypot(d[0], d[1], d[2]) || .001;
    const yy = [d[0] / l, d[1] / l, d[2] / l];
    const s = abs(yy[1]) > .99 ? [1, 0, 0] : [0, 1, 0];
    let xx = [yy[1] * s[2] - yy[2] * s[1], yy[2] * s[0] - yy[0] * s[2], yy[0] * s[1] - yy[1] * s[0]];
    const xl = hypot(xx[0], xx[1], xx[2]) || 1;
    xx = [xx[0] / xl, xx[1] / xl, xx[2] / xl];
    const zz = [xx[1] * yy[2] - xx[2] * yy[1], xx[2] * yy[0] - xx[0] * yy[2], xx[0] * yy[1] - xx[1] * yy[0]];
    r.put(mesh, [
      xx[0] * ra, xx[1] * ra, xx[2] * ra, 0,
      d[0], d[1], d[2], 0,
      zz[0] * rb, zz[1] * rb, zz[2] * rb, 0,
      a[0], a[1], -a[2], 1,
    ], [ra * ra, l * l, rb * rb], col);
  }

  function drawHand(r, mesh, pos, h, s, col, pitch = 0) {
    const cs = cos(h), sn = sin(h);
    const cp = cos(pitch), sp = sin(pitch);
    // Flip thumb inward by mirroring x for left/right
    const sx = s > 0 ? -1 : 1;
    r.put(mesh, [
      cs * sx, 0, sn * sx, 0,
      sn * sp, cp, -cs * sp, 0,
      -sn * cp, sp, cs * cp, 0,
      pos[0], pos[1], -pos[2], 1,
    ], [1, 1, 1], col);
  }

  function drawStylized(id, r, x, y, v, p, how = {}) {
    const cfg = CFG[id] || CFG.refined;
    const B = getBank(r);
    const gl = r.gl, {u} = r.lit;
    if (u.facet) gl.uniform1f(u.facet, 0);

    const t = (how.sit ? 1 : (.95 + .10 * (p.tall ?? .5))) * cfg.scaleH;
    const low = how.sit ? -.42 : 0;
    const h = how.h ?? PI;
    const sn = sin(h), cs = cos(h);
    const tilt = how.lean || 0;
    const turn = how.face || 0;
    const at = (a, b, f) => {
      if (turn && b > 1.55) [a, f] = [a * cos(turn) + f * sin(turn), f * cos(turn) - a * sin(turn)];
      f += tilt * b;
      return [x + a * cs + f * sn, y + (b + low) * t, v - a * sn + f * cs];
    };
    const dot = q => [x + q[0] * cs + q[2] * sn, y + q[1], v - q[0] * sn + q[2] * cs];

    const c = rgb(p.c);
    const c2 = rgb(p.c2 || p.c);
    const skin = rgb(p.skin);
    const hairCol = p.grey ? [.36, .35, .36] : [.10, .085, .085];
    const w = p.wide || 1;
    const dress = p.wear === 'saree' || p.she;
    const isSaree = p.wear === 'saree';
    const isCoat = p.wear === 'coat' || Boolean(p.shirt);
    const isKurta = p.wear === 'kurta';
    const legs = dress ? scaleC(c, .84) : p.legs ? rgb(p.legs) : [.22, .24, .30];
    const shoeCol = isCoat ? [.14, .12, .12] : (dress ? [.38, .22, .14] : [.20, .17, .16]);
    const shoeMesh = dress ? B.shoeSandal : (isCoat ? B.shoeFormal : B[cfg.shoe]);

    const gaitPhase = (how.gait || 0) * PI / .72;
    const walking = how.go > .05 && !how.sit;
    const bob = walking ? how.go * .016 * abs(cos(gaitPhase)) : 0;

    // 1. Legs & shoes (smooth matching knee radii -> zero overhangs!)
    const drawShoeAt = (footPos, pitch = 0) => {
      const mat = matAt(footPos[0], footPos[1], footPos[2], h, 1, 1, 1, pitch);
      drawTinted(r, shoeMesh, mat, [1, 1, 1], how.bare ? skin : shoeCol);
      if (dress && !how.bare) {
        // Bare foot inside sandal strap
        r.orb(footPos[0] + sn * .045, footPos[1] + .032, footPos[2] + cs * .045, .042, .024, skin, .095, h);
      }
    };

    if (how.sit) {
      for (const s of [-1, 1]) {
        const hip = dot([s * cfg.legX * w, .50, 0]);
        const knee = dot([s * .11, .50, .42]);
        const ankle = dot([s * .102, .065, .445]);
        barMesh(r, B.capTaper, hip, knee, cfg.thighR * w * .98, legs);
        barMesh(r, B.capCalf, knee, ankle, cfg.shinR * 1.02, legs);
        drawShoeAt(dot([s * .102, .005, .445]));
      }
    } else if (walking) {
      for (const s of [-1, 1]) {
        const a = how.go * .33 * sin(gaitPhase) * s;
        const lift = how.go * max(0, cos(gaitPhase) * s) * .075;
        const hip = at(s * cfg.legX * w * .92, cfg.hipY + bob, 0);
        const knee = at(s * cfg.legX, .48 + bob * .5 + lift * .35, a * .54 + .045 * how.go);
        const ankle = at(s * (cfg.legX + .006), .068 + lift, a - .02);
        barMesh(r, B.capTaper, hip, knee, cfg.thighR * w * .96, legs);
        barMesh(r, B.capCalf, knee, ankle, cfg.shinR * 1.02, legs);
        const fp = at(s * (cfg.legX + .006), 0, a - .02);
        drawShoeAt([fp[0], y + lift * t, fp[2]]);
      }
    } else {
      for (const s of [-1, 1]) {
        const hip = at(s * cfg.legX * w * .92, cfg.hipY, 0);
        const knee = at(s * cfg.legX, .48, .01);
        const ankle = at(s * (cfg.legX + .006), .068, -.015);
        barMesh(r, B.capTaper, hip, knee, cfg.thighR * w * .96, legs);
        barMesh(r, B.capCalf, knee, ankle, cfg.shinR * 1.02, legs);
        const fp = at(s * (cfg.legX + .006), 0, -.015);
        drawShoeAt([fp[0], y, fp[2]]);
      }
    }

    // 2. Skirt / Kurta lower / Saree lower + flush gold hem border ring
    if (!how.sit && (dress || isKurta || p.wear === 'dhoti')) {
      const short = isKurta && !p.she;
      const lo = short ? .50 : .095;
      const H = (1.06 - lo) * t;
      const W = (short ? .208 : .226) * w;
      const D = (short ? .142 : .170) * w;
      const basePos = at(0, lo + bob * .6, 0);
      drawTinted(r, B.skirtBase, matAt(basePos[0], basePos[1], basePos[2], h, W, H, D, tilt), [W * W, H * H, D * D], p.wear === 'dhoti' ? c2 : c);
      if (isSaree) {
        drawTinted(r, B[cfg.hem], matAt(basePos[0], basePos[1], basePos[2], h, W, H, D, tilt), [W * W, H * H, D * D], c2);
        drawTinted(r, B.sareePleat, matAt(x, y + bob * .6 * t, v, h, w, t, w, tilt), [w * w, t * t, w * w], c);
      }
    } else if (how.sit && dress) {
      barMesh(r, B.capUnit, dot([0, .50, -.02]), dot([0, .47, .45]), .178 * w, c, .112);
    }

    // 3. Smooth turned torso (Mr. Saha uses integrated single-mesh belly lathe -> zero detached orb outline!)
    const torsoH = .68 * t;
    const torsoW = cfg.waistW * w;
    const torsoD = cfg.waistD * w;
    const torsoPos = at(0, .84 + bob, 0);
    const torsoMesh = p.belly ? B.torsoBelly : B[cfg.torsoKey];
    drawTinted(r, torsoMesh, matAt(torsoPos[0], torsoPos[1], torsoPos[2], h, torsoW, torsoH, torsoD, tilt), [torsoW * torsoW, torsoH * torsoH, torsoD * torsoD], c);

    // 4. Garment details (collar, belt, placket, suit front, saree pallu, kurta trim)
    if (isCoat) {
      // Blazer lower skirt panel when standing
      if (!how.sit) {
        const lo = .70, H = .34 * t, W = (cfg.waistW + .009) * w, D = (cfg.waistD + .010) * w;
        const jPos = at(0, lo + bob, 0);
        drawTinted(r, B.skirtBase, matAt(jPos[0], jPos[1], jPos[2], h, W, H, D, tilt), [W * W, H * H, D * D], c);
      }
      const suitMat = matAt(x, y + (low + bob) * t, v, h, torsoW / .205, t, torsoD / .125, tilt);
      drawTinted(r, B[cfg.suit], suitMat, [(torsoW / .205) ** 2, t * t, (torsoD / .125) ** 2], c);
    } else if (isSaree) {
      const pMat = matAt(x, y + (low + bob) * t, v, h, torsoW / .205, t, torsoD / .125, tilt);
      drawTinted(r, B[cfg.pallu], pMat, [(torsoW / .205) ** 2, t * t, (torsoD / .125) ** 2], c2);
    } else if (isKurta) {
      const kx = p.belly ? torsoW / .205 * 1.12 : torsoW / .205;
      const kz = p.belly ? torsoD / .125 * 1.16 : torsoD / .125;
      const kMat = matAt(x, y + (low + bob) * t, v, h, kx, t, kz, tilt);
      drawTinted(r, B.kurtaTrim, kMat, [kx * kx, t * t, kz * kz], c);
      const colPos = at(0, 1.485 + bob, .005);
      drawTinted(r, B.collarMed, matAt(colPos[0], colPos[1], colPos[2], h, 1, 1, 1, tilt), [1, 1, 1], scaleC(c, .90));
    } else {
      // Collared shirt (Ponit etc.): crisp folded collar + placket + buttons + leather belt + buckle + small neck V
      const sMat = matAt(x, y + (low + bob) * t, v, h, w, t, w, tilt);
      drawTinted(r, B[cfg.shirtAcc], sMat, [w * w, t * t, w * w], c);
      const colPos = at(0, 1.482 + bob, .006);
      drawTinted(r, B[cfg.collar], matAt(colPos[0], colPos[1], colPos[2], h, 1, 1, 1, tilt), [1, 1, 1], scaleC(c, 1.15));
      // Small subtle open collar skin notch
      const vn = at(0, 1.472 + bob, .058);
      r.orb(vn[0], vn[1], vn[2], .024, .030, skin, .016, h);
    }

    // Blue ID lanyard & badge (Ponit & Rupa only — Director NEVER has one!)
    if (how.pass) {
      const badgeZ = torsoD + .018;
      for (const s of [-1, 1]) {
        barMesh(r, B.capUnit, at(s * .072, 1.425 + bob, .085), at(s * .011, 1.13 + bob, badgeZ), .0085, [.14, .28, .58]);
      }
      r.cube(...at(0, 1.055 + bob, badgeZ + .004), .068, .092, .010, h, [.94, .95, .93]);
      r.cube(...at(0, 1.118 + bob, badgeZ + .008), .068, .022, .004, h, [.14, .28, .58]);
    }

    // 1. Fixed collar notch + hide bare neck orb overlap inside collar
    const neckBot = at(0, 1.42 + bob, 0);
    const neckTop = at(0, 1.565 + bob, .010);
    barMesh(r, B.capUnit, neckBot, neckTop, p.belly ? .060 : .048, skin);
    const headBase = at(0, cfg.headY + bob, .015);
    const kit = B.kits[cfg.kit];
    const hYaw = h + turn;
    const hS = [kit.headS[0] * cfg.headS[0], kit.headS[1] * cfg.headS[1], kit.headS[2] * cfg.headS[2]];
    drawTinted(r, kit.head, matAt(headBase[0], headBase[1] - hS[1], headBase[2], hYaw, hS[0], 2 * hS[1], hS[2], tilt), [hS[0] * hS[0], (2 * hS[1]) ** 2, hS[2] * hS[2]], skin);

    // Subtle smooth ears + button nose (same head center, scaled to match headS!)
    const fMat = matAt(headBase[0], headBase[1], headBase[2], hYaw, cfg.headS[0], cfg.headS[1], cfg.headS[2], tilt);
    drawTinted(r, kit.earsNose, fMat, [cfg.headS[0] ** 2, cfg.headS[1] ** 2, cfg.headS[2] ** 2], skin);

    // 6. Eyes, eyebrows, subtle mouth, beard (soft blush is baked in headSoft vertex colors — zero cheek ink rings!)
    const eyeMesh = (how.blink || how.shut) ? kit.eyes.blink : kit.eyes.open;
    if (!how.dark) {
      drawTinted(r, eyeMesh, fMat, [1, 1, 1], [1, 1, 1]);
    }
    drawTinted(r, kit.brows, fMat, [1, 1, 1], hairCol);
    if (kit.mouth && !(how.mouth > .04)) {
      drawTinted(r, kit.mouth, fMat, [1, 1, 1], [1, 1, 1]);
    }
    if (how.mouth > .04) {
      const mp = at(0, cfg.headY + bob - hS[1] * .36, .015 + hS[2] * .90 + (p.beard ? .012 : 0));
      r.orb(mp[0], mp[1], mp[2], .014 + .009 * how.mouth, .006 + .022 * how.mouth, [.10, .035, .035], .014, hYaw);
    }
    if (p.beard) {
      drawTinted(r, B.beardMesh, matAt(headBase[0], headBase[1], headBase[2], hYaw, hS[0], hS[1], hS[2], tilt), [hS[0] * hS[0], hS[1] * hS[1], hS[2] * hS[2]], hairCol);
    }

    // 7. Smooth shaped hair cap (properly seated above brows!)
    const hairKey = p.hair === 'spiky' ? 'spiky'
      : p.hair === 'bun' ? 'bun'
      : p.hair === 'bald' ? 'bald'
      : p.hair === 'curly' ? 'curly'
      : cfg.hairMode;
    const hMesh = B.hair[hairKey] || B.hair.short;
    const hs = cfg.hairScale;
    drawTinted(r, hMesh, matAt(headBase[0], headBase[1], headBase[2], hYaw, hS[0] * hs, hS[1] * hs, hS[2] * hs, tilt), [(hS[0] * hs) ** 2, (hS[1] * hs) ** 2, (hS[2] * hs) ** 2], hairCol);

    // 8. Glasses: wire-only frameless aligned cleanly over eyes (Director) OR dark glasses (?dark=1)
    if (p.glasses && !how.dark) {
      const gPos = at(0, cfg.headY + bob + kit.eyeY * cfg.headS[1], .015 + kit.eyeZ * cfg.headS[2]);
      drawTinted(r, B.wireGlasses, matAt(gPos[0], gPos[1], gPos[2], hYaw, cfg.headS[0], cfg.headS[1], cfg.headS[2], tilt), [cfg.headS[0] ** 2, cfg.headS[1] ** 2, cfg.headS[2] ** 2], [1, 1, 1]);
    }
    if (how.dark) {
      const gPos = at(0, cfg.headY + bob + kit.eyeY * cfg.headS[1], .015 + kit.eyeZ * cfg.headS[2]);
      drawTinted(r, B.darkGlasses, matAt(gPos[0], gPos[1], gPos[2], hYaw, cfg.headS[0], cfg.headS[1], cfg.headS[2], tilt), [cfg.headS[0] ** 2, cfg.headS[1] ** 2, cfg.headS[2] ** 2], [1, 1, 1]);
    }

    // 9. Arms with seamless tucked shoulders, fuller natural proportions, smooth cuffs & palm+thumb hands
    const talkWave = how.mouth > .05 ? sin((how.t || 0) * 5.2) * .045 : 0;
    for (const s of [-1, 1]) {
      const own = how.arms?.(s);
      const sw = walking ? -s * .17 * how.go * sin(gaitPhase) : 0;
      const sh = at(s * (cfg.shoulderW - .026) * w, 1.39 + bob, 0);
      if (own) {
        const [ha, el] = own.map(q => at(...q));
        const wrist = el.map((q, i) => mix(q, ha[i], .60));
        barMesh(r, B.capTaper, sh, el, cfg.armR, c);
        barMesh(r, B.capTaper, el, wrist, cfg.foreR, isCoat ? c : skin);
        drawHand(r, B.handMesh, ha, h, s, skin);
        continue;
      }
      const el = at(s * ((cfg.shoulderW + .046) * w), 1.10 + bob + (s > 0 ? talkWave * .4 : 0), -.02 + sw * .45 + (s > 0 && how.mouth > .05 ? .07 : 0));
      const ha = how.sit
        ? dot([s * .12, .585, .33])
        : at(s * ((cfg.shoulderW + .052) * w), .82 + bob + abs(sw) * .09 + (s > 0 && how.mouth > .05 ? .18 + talkWave : 0), .025 + sw + (s > 0 && how.mouth > .05 ? .17 : 0));

      if (isCoat) {
        // Long blazer sleeve + subtle white shirt cuff peeking at wrist!
        barMesh(r, B.capTaper, sh, el, cfg.armR * 1.04, c);
        const wrist = [mix(el[0], ha[0], .86), mix(el[1], ha[1], .86), mix(el[2], ha[2], .86)];
        barMesh(r, B.capTaper, el, wrist, cfg.foreR * 1.04, c);
        const cuffEnd = [mix(el[0], ha[0], .94), mix(el[1], ha[1], .94), mix(el[2], ha[2], .94)];
        barMesh(r, B.capUnit, wrist, cuffEnd, cfg.foreR * .90, [.94, .95, .94]);
      } else {
        // Short / rolled sleeve ending cleanly above elbow with neat cuff band!
        const sleeveEnd = [mix(sh[0], el[0], .78), mix(sh[1], el[1], .78), mix(sh[2], el[2], .78)];
        barMesh(r, B.capTaper, sh, sleeveEnd, cfg.armR, c);
        // Cuff ring
        const cuffA = [mix(sh[0], el[0], .70), mix(sh[1], el[1], .70), mix(sh[2], el[2], .70)];
        barMesh(r, B.capUnit, cuffA, sleeveEnd, cfg.armR * 1.08, isSaree ? c2 : scaleC(c, 1.08));
        // Bare forearm
        barMesh(r, B.capTaper, sleeveEnd, ha, cfg.foreR, skin);
      }
      drawHand(r, B.handMesh, ha, h, s, skin, how.mouth > .05 && s > 0 ? -.45 : 0);
    }

    // 10. Optional props (toggled by Props button in preview)
    if (how.props && p.prop === 'notebook') {
      r.cube(...at(-.255, .90 + bob, .05), .030, .18, .13, h, [.58, .22, .16]);
    } else if (how.props && p.prop === 'backpack') {
      r.cube(...at(0, 1.24 + bob, -.165 * w), .26, .34, .11, h, [.22, .34, .46]);
    } else if (how.props && p.prop === 'pouch') {
      r.orb(...at(.22, .88 + bob, .08), .062, .072, [.52, .18, .22], .055, h);
    }

    // Always restore clean renderer uniforms
    gl.uniform4f(u.paint, 0, 0, 0, 0);
    if (u.tint) gl.uniform3f(u.tint, 1, 1, 1);
    if (u.facet) gl.uniform1f(u.facet, typeof LOOK !== 'undefined' && LOOK ? 0 : 1);
  }

  function draw(id, r, x, y, v, p, how = {}) {
    if (id === 'current') return Photos.figure(r, x, y, v, p, how);
    return drawStylized(id, r, x, y, v, p, how);
  }

  return {LIST, draw};
})();
