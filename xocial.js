'use strict';
// Xocial, on the computer and on the phone: people of the campus, what they post, their photographs, their stories, and the player's own quiet page. One can
// like, comment, post, add friends and look at every picture in full. The photographs are taken in the campus itself (Desk.shoot), so they show the people as
// they really look here. Some of them aren't quite the same the second time (`again`). Nothing leaves this page and nothing is kept after the visit.
Object.assign(LUCIDE, {send: '<path fill="currentColor" stroke="none" d="M3.7 4.4a1.4 1.4 0 0 1 1.9-.6l14.6 7a1.4 1.4 0 0 1 0 2.5l-14.6 7a1.4 1.4 0 0 1-1.9-.6 1.5 1.5 0 0 1-.1-1.1l1.7-5.2a.8.8 0 0 1 .7-.5h6.1a.9.9 0 1 0 0-1.8H6a.8.8 0 0 1-.7-.5L3.6 5.5a1.5 1.5 0 0 1 .1-1.1Z"/>', plus: '<path d="M12 5v14M5 12h14"/>', check: '<path d="M20 6 9 17l-5-5"/>', next: '<path d="m9 18 6-6-6-6"/>', bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0"/>'});
const Xocial = {
  ME: 'You', liked: new Set(), friends: new Set(['Joy', 'Mampi', 'Bikram', 'Pintu', 'Rupa', 'Tuli', 'Hradhe']), seen: new Set(), mine: [], notes: [], extra: new Map(), t: 0, due: [], when: '',
  /** Everybody who has a page: [name on it, who that is, a line about them, friends in common]. */
  WHO: {
    Joy: ['Joy', 'First food, then work. Work also sometimes.', 23], Mampi: ['Mampi', 'I design buttons. No, I will not make it bigger.', 24], Bikram: ['Bikram', 'Bikram.', 22], Pintu: ['Pintu', 'Maths, cricket, tea. Always around if you need company.', 29], Rupa: ['Rupa', 'Reception. If you are reading this, please sign the register.', 26], Tuli: ['Tuli', 'one file, one signature, since August', 11], Hradhe: ['Hradhe', 'Music, tea, and quiet afternoons.', 27],
    'Mr. Saha': ['Mr. Saha', 'Library, back desk. Silence please. Here too.', 17], 'Rana Films': ['Rana', 'we go there at night so you can sleep', 9], Dipu: ['Dipu', 'I did NOT scream', 9], Guard: ['Guard', 'I know when you came.', 28], Boss: ['Boss', 'This page is managed by the office.', 28],
    You: ['you', 'Less talk.', 0], Sujit: ['sujit', `Last here: ${Eve.eveLong}, last year`, 28], '—': ['none', '', 29],
  },
  LOOKS: {you: () => Desk.YOU, sujit: () => ({hair: 'short', skin: '#a8693e', c: '#3b5f57', wear: 'shirt', legs: '#2c3448', tall: .5}), her: () => Desk.HER},
  look(id) { return this.LOOKS[id]?.() || Folk.CAST.find(p => p.id === id)?.look || Photos.someone([...id].reduce((a, c) => a * 31 + c.charCodeAt(0) & 1023, 7)); },
  /** A picture: the camera on [x, v], looking along [deg]; [who]: [person, metres to the side, metres away, turned by, how they stand]. */
  snap(x, v, deg, who = [], q = {}) {
    const f = q.f || 0, P = Own.place, h = deg * RAD, up = q.y || 1.62; return {x, v, f, h, y: P.ground(x, v, P.ys[f] + .6) - Own.ys[f] + up, p: q.p || 0, fov: q.fov || .95, night: q.night, lamp: q.lamp, who: r => { for (const [id, side, far, turn = 0, how = {}] of who) { const X = x + sin(h) * far + cos(h) * side, V = v + cos(h) * far - sin(h) * side; Photos.figure(r, X, P.ground(X, V, P.ys[f] + .6) + (how.up || 0), V, this.look(id), {...how, h: h + PI + turn}); } }};
  },
  /** The attendance machine as people send it round: near, a little crooked, and what it says can be read. [what's on its screen, null: black; from where; when]. [who]: who else is in it: [who, metres along the wall, metres from it, turned by]. */
  MACHINE: {
    real: [{phase: 'neterr', errIdx: 0}, {side: -.10}, '9:46:12 AM'], net: [{phase: 'neterr', errIdx: 0}, {side: .12}, '9:23:41 AM'], net2: [{phase: 'neterr', errIdx: 1}, {side: -.16, far: .60}, '9:31:07 AM'],
    cap: [{phase: 'caperr', capIdx: 0}, {side: .08, far: .56}, '9:25:02 AM'], cap2: [{phase: 'caperr', capIdx: 2}, {side: -.14}, '9:38:20 AM'], low: [{phase: 'err2', errMsg: 'Low quality. Press firmly again.'}, {side: .05, far: .54}, '9:41:55 AM'],
    low2: [{phase: 'err2', errMsg: 'Sensor damp. Wipe thumb and retry.'}, {side: -.08, far: .60}, '9:44:09 AM'], off: [null, {side: .14, far: .62}, '9:36:00 AM'], queue: [{phase: 'neterr', errIdx: 4}, {side: .05, far: 2.6, fov: .60, who: [['Dipu', -.36, .7, .1], ['Joy', .42, .95, -.3], ['Mampi', -.70, .45, .6], ['Rupa', .76, .45, -.6]]}, '9:52:30 AM'],
  },
  /** [when]: another time than the one above. */
  machine(kind, when) {
    const [now_, q, at] = this.MACHINE[kind], st = now_ && {...now_, stampTime: when || at};
    const m = Folk.bio?.[0]; if (!m) return this.snap(2.7, 9.9, 0); const far = q.far || .52, side = q.side || 0, x = m.x + m.nx * far - m.nv * side, v = m.v + m.nv * far + m.nx * side;
    return {x, v, f: 0, y: Own.place.ground(x, v, .6) + (q.y || 1.40), h: atan2(m.x - x, m.v - v) + (q.turn || 0), p: q.p ?? .04, fov: q.fov || .80, set: () => {
      const s = Bio.stateOf(m.o), had = {...s}, now = Bio.fmt12; Bio.dead = !st; if (st) { Object.assign(s, {agreed: true, npc: false, resetAt: 1e9}, st); Bio.fmt12 = () => st.stampTime.replace(/:\d\d /, ' '); } return () => { Bio.dead = false; Bio.fmt12 = now; Object.assign(s, had); };
    }, who: r => { for (const [id, a, b, turn] of q.who || []) { const X = m.x + m.nx * b - m.nv * a, V = m.v + m.nv * b + m.nx * a; Photos.figure(r, X, Own.place.ground(X, V, .6), V, this.look(id), {h: atan2(m.x - X, m.v - V) + turn}); } }};
  },
  /** An arm held up to the camera, like in every picture people take of themselves. */
  arm: k => s => s === k ? [[k * .10, 1.50, .62], [k * .26, 1.30, .34]] : null, bat: s => s > 0 ? [[.10, .98, .26], [.24, 1.12, .10]] : [[.02, .92, .28], [-.20, 1.12, .12]], up: k => s => k && s !== k ? null : [[s * .34, 1.98, .06], [s * .30, 1.68, .02]],
  SHOTS: {
    joy: () => Xocial.snap(5.8, -29, 175, [['Joy', -.16, .92, .15, {arms: Xocial.arm(1), mouth: .3}]]),
    buttons: () => Xocial.snap(-.7, 6.2, 180, [['Mampi', .12, 1.15, -.2, {arms: Xocial.arm(-1)}]]),
    cricket: () => Xocial.snap(1.4, -26, 0, [['Pintu', -.25, 2.3, .5, {arms: Xocial.up(0), mouth: .8}], ['Joy', 1.1, 4.2, -.4], ['Dipu', -1.9, 6, .3], ['Rana', 2.2, 7.5, -.3]]),
    lunch: () => Xocial.snap(-4.4, 9.4, 100, [['Joy', -.75, 1.9, .3, {mouth: .5}], ['Mampi', -.18, 2.1, .1], ['Bikram', .42, 2.2, 0], ['Rupa', 1.0, 2.0, -.3]]),
    lunch2: () => Xocial.snap(-4.4, 9.4, 100, [['Joy', -.75, 1.9, .3, {mouth: .5}], ['Mampi', -.18, 2.1, .1], ['Bikram', .42, 2.2, 0], ['Rupa', 1.0, 2.0, -.3], ['her', .12, 6.2, 0]]),
    gate: () => Xocial.snap(3.2, -61, 200, [['Guard', -.45, 2.2, .1]]), films: () => Xocial.snap(6.4, -12.2, 200, [['Rana', -.28, 1.0, .2, {arms: Xocial.arm(-1)}], ['Dipu', .36, 1.45, -.2, {mouth: .9}]]),
    saha: () => Xocial.snap(...Xocial.AT.saha), bus: () => Xocial.snap(18, -72, -98, [['Pintu', -.45, 1.3, .2, {arms: Xocial.up(1), mouth: .6}], ['p1', .15, 1.7, 0], ['p2', .72, 1.9, -.2], ['p3', 1.4, 2.4, -.2]]),
    clock: () => Xocial.snap(-1.6, -2.6, 170, [['Bikram', 0, 1.5, 0]]), tuli: () => Xocial.snap(3.6, -6.4, 200, [['Tuli', .1, 1.4, .2]]), quiet: () => Xocial.snap(16.4, -30.5, -90, [], {y: 1.5}),
    sujit: () => Xocial.snap(3.6, -75.5, 12, [['sujit', 0, 2.8, 0]]), sujit2: () => Xocial.snap(3.6, -75.5, 12, [['sujit', 0, 2.8, PI], ['her', .95, 5.2, 0]], {night: true, lamp: 1}),
    sky: () => Xocial.snap(16, -40, 40, [], {p: -.38, fov: 1.2}), step: () => Xocial.snap(-9.6, 4.6, 250, [], {p: .95, y: 1.75}), rupa: () => Xocial.snap(.8, 1.7, 185, [['Rupa', -.05, 1.3, .1]]),
    ...Object.fromEntries(['real', 'net', 'net2', 'cap', 'cap2', 'low', 'low2', 'off', 'queue'].map(k => ['bio_' + k, () => Xocial.machine(k)])),
    guard_car: () => {
      // Real 3D Boss's blue hatchback + sideways scooter parked behind it in front of the Admin building
      const [bx, bv, bdeg] = (typeof Rides !== 'undefined' && Rides.DIR_AT) || [-12.8, -8.8, 92];
      const bh = bdeg * RAD, sx = bx - sin(bh) * 2.75, sv = bv - cos(bh) * 2.75;
      const cx = bx - 4.1, cv = bv - 3.9;
      return {x: cx, v: cv, f: 0, y: 1.62, h: atan2(bx - 1.0 - cx, bv - cv), p: .10, fov: .88, who: r => {
        if (typeof Rides !== 'undefined' && Rides.mesh) {
          const gy = Own.place.ground(bx, bv, .6);
          Rides.mesh(r, 'car', bx, gy, bv, bh, Rides.BOSS_SCALE || [.92, .94, .92], Rides.BOSS_COLOR || '#34475a', false);
          Rides.mesh(r, 'scooter', sx, Own.place.ground(sx, sv, .6), sv, bh + PI / 2 + .18, [1, 1, 1], '#c84b31', false);
        }
        const gx = bx - 1.35, gv = bv + 1.55;
        Photos.figure(r, gx, Own.place.ground(gx, gv, .6), gv, Xocial.look('Guard'), {h: atan2(sx - gx, sv - gv), mouth: .1});
      }};
    },
    pintu_desk: () => {
      // Exact side readingdesk slab from campus.js cabin(-7.32, -10.4, 6.88): (-8.04, 6.56)
      // Admin floor is raised (+0.45m plinth), so always offset camera y by ground(dx, dv)!
      const dx = -8.04, dv = 6.56, gy = Own.place.ground(dx, dv, .6), topY = gy + .76;
      const cx = -8.04, cv = 5.96, cy = topY + .72;
      const tx = dx + .02, tv = dv - .04, ty = topY + .014;
      const pitch = atan2(cy - ty, hypot(tx - cx, tv - cv));
      return {x: cx, v: cv, f: 0, y: cy, h: atan2(tx - cx, tv - cv), p: pitch, fov: .68, who: r => {
        // Open ruled notebook + blue pen resting flat ON the wooden desk slab (no coffee cups)
        r.cube(tx, topY + .008, tv, .32, .016, .22, .16, [.96, .95, .90]);
        r.bar([tx - .09, topY + .020, tv - .06], [tx + .09, topY + .020, tv + .05], .006, [.18, .34, .78]);
      }};
    },
    pintu_clock: () => {
      const [dx, dv] = [-8.08, 5.8], gy = Own.place.ground(dx, dv, .6), cx = dx - 1.15, cv = dv + .88;
      return {x: cx, v: cv, f: 0, y: gy + 1.52, h: atan2(dx - cx, dv - cv), p: .16, fov: .78, who: r => {
        Photos.figure(r, dx, gy, dv, Xocial.look('Pintu'), {h: -PI / 2, sit: true});
      }};
    },
    // Off-campus 3D studio sets (built strictly with existing renderer primitives — exact game art style)
    oc_stage: () => {
      const sx = 220, sv = 220;
      return {x: sx + .18, v: sv - 4.7, f: 0, y: 1.72, h: -.04, p: .06, fov: .92, look: [sx - 2.5, sv - 4.0], who: r => {
        // Auditorium dark floor & backwall
        r.cube(sx, -.08, sv, 18, .08, 16, 0, [.22, .19, .21]);
        r.cube(sx, 0, sv + 1.9, 10, 4.4, .22, 0, [.36, .11, .14]);
        // Maroon curtain pleats
        for (let i = -4; i <= 4; i++) r.cube(sx + i * .92, .42, sv + 1.76, .42, 3.6, .08, 0, i % 2 ? [.48, .13, .16] : [.38, .10, .13]);
        // Raised wooden stage platform + trim
        r.cube(sx, 0, sv, 6.4, .46, 3.2, 0, [.42, .26, .15]);
        r.cube(sx, .44, sv, 6.5, .04, 3.3, 0, [.28, .17, .10]);
        // Printed header backdrop board (cream board + blue & gold bands)
        r.cube(sx, 1.85, sv + 1.62, 4.4, 1.25, .06, 0, [.96, .94, .88]);
        r.cube(sx, 2.75, sv + 1.58, 4.4, .34, .05, 0, [.16, .34, .74]);
        r.cube(sx, 2.53, sv + 1.58, 4.4, .08, .05, 0, [.92, .74, .22]);
        // Wooden podium on stage left
        r.cube(sx - 2.35, .46, sv - .2, .56, 1.02, .48, .18, [.30, .18, .12]);
        r.cube(sx - 2.35, 1.48, sv - .2, .68, .07, .58, .18, [.40, .24, .15]);
        // Pintu + two college teammates holding a 3D red-and-gold shield plaque
        const mateA = {hair: 'short', skin: '#b87c52', c: '#2b6cb0', wear: 'shirt', legs: '#283142', tall: .52};
        const mateB = {hair: 'curly', skin: '#a66d46', c: '#2f855a', wear: 'shirt', legs: '#252d3c', tall: .48};
        Photos.figure(r, sx - 1.05, .46, sv + .15, mateA, {h: PI - .12, arms: Xocial.up(1), mouth: .6});
        Photos.figure(r, sx + 1.05, .46, sv + .18, mateB, {h: PI + .14, arms: Xocial.up(-1), mouth: .5});
        Photos.figure(r, sx, .46, sv - .05, Xocial.look('Pintu'), {h: PI, arms: () => [[.09, 1.18, .35], [.24, 1.12, .12]], mouth: .85});
        r.cube(sx, 1.56, sv - .42, .38, .48, .045, PI, [.54, .12, .11]);
        r.cube(sx, 1.56, sv - .45, .28, .36, .04, PI, [.94, .76, .24]);
        // Audience silhouettes in foreground
        for (const [dx, dv, t] of [[-1.9, -2.6, .35], [-.95, -2.9, .45], [.05, -2.8, .38], [1.1, -2.7, .48], [2.0, -2.85, .36]]) {
          Photos.figure(r, sx + dx, 0, sv + dv, {hair: 'short', skin: '#2a2220', c: '#1c2028', wear: 'shirt', legs: '#161920', tall: t}, {h: 0});
        }
      }};
    },
    oc_stall: () => {
      const sx = 245, sv = 220;
      return {x: sx - .2, v: sv - 3.3, f: 0, y: 1.58, h: .06, p: .16, fov: .86, look: [sx - 2, sv - 3], who: r => {
        // Off-campus exhibition hall floor & wall (toned so sunlight never washes it out)
        r.cube(sx, -.08, sv, 14, .08, 12, 0, [.56, .58, .55]);
        r.cube(sx, 0, sv + 1.5, 9, 3.8, .2, 0, [.68, .71, .69]);
        // Pintu & friend standing behind the stall
        const friend = {hair: 'short', skin: '#a96f48', c: '#b83c32', wear: 'shirt', legs: '#28303e', tall: .5};
        Photos.figure(r, sx - .52, 0, sv + .25, Xocial.look('Pintu'), {h: PI + .12, arms: s => s > 0 ? [[.12, 1.24, .30], [.25, 1.12, .10]] : null, mouth: .75});
        Photos.figure(r, sx + .62, 0, sv + .32, friend, {h: PI - .12, arms: Xocial.up(-1), mouth: .6});
        // Blue cloth-draped stall table
        r.cube(sx, 0, sv - .58, 3.2, .78, .92, 0, [.16, .36, .68]);
        r.cube(sx, .76, sv - .58, 3.3, .05, .98, 0, [.94, .95, .96]);
        // Gold cup trophy on left
        r.cube(sx - .92, .81, sv - .56, .20, .09, .20, 0, [.28, .18, .12]);
        r.bar([sx - .92, .90, sv - .56], [sx - .92, 1.06, sv - .56], .032, [.92, .74, .22]);
        r.cube(sx - .92, 1.08, sv - .56, .22, .22, .22, 0, [.94, .76, .24]);
        // White-mode laptop in center (Python badge hint in blue/yellow)
        r.cube(sx + .02, .82, sv - .58, .44, .03, .30, 0, [.86, .89, .92]);
        r.cube(sx + .02, .98, sv - .43, .44, .30, .03, 0, [.98, .99, 1.0]);
        r.cube(sx - .04, 1.02, sv - .45, .10, .10, .02, 0, [.22, .46, .67]);
        r.cube(sx + .06, .95, sv - .45, .10, .10, .02, 0, [.98, .82, .24]);
        // Open ruled notebook + certificates stack on right
        r.cube(sx + .88, .81, sv - .62, .38, .04, .26, -.12, [.98, .96, .90]);
        r.cube(sx + .92, .85, sv - .52, .32, .05, .24, .08, [.96, .92, .80]);
      }};
    },
    oc_banner: () => {
      const sx = 268, sv = 220;
      return {x: sx + .5, v: sv - 3.6, f: 0, y: 1.56, h: -.14, p: -.04, fov: .78, look: [sx - 2, sv - 3], who: r => {
        // Off-campus lobby wall & floor
        r.cube(sx, -.08, sv, 12, .08, 12, 0, [.80, .81, .78]);
        r.cube(sx, 0, sv + 1.2, 8, 3.8, .2, 0, [.92, .90, .86]);
        // Roll-up standee banner frame in royal blue & gold
        r.cube(sx, 0, sv, 1.4, .08, .38, 0, [.25, .27, .30]);
        r.bar([sx - .62, .08, sv], [sx - .62, 2.38, sv], .025, [.72, .75, .78]);
        r.bar([sx + .62, .08, sv], [sx + .62, 2.38, sv], .025, [.72, .75, .78]);
        r.cube(sx, .18, sv - .02, 1.22, 2.18, .03, 0, [.16, .34, .78]);
        r.cube(sx, 1.72, sv - .04, 1.12, .46, .02, 0, [.96, .82, .22]);
        r.cube(sx, 1.04, sv - .04, 1.06, .34, .02, 0, [.96, .96, .98]);
        r.cube(sx + .36, 1.38, sv - .05, .36, .18, .02, .12, [.86, .22, .20]);
        // Pintu standing beside his banner
        Photos.figure(r, sx - 1.08, 0, sv - .12, Xocial.look('Pintu'), {h: PI + .25, arms: s => s > 0 ? [[.12, 1.24, .30], [.25, 1.12, .10]] : null, mouth: .7});
      }};
    },
  },
  AT: {saha: [13.4, 9.2, 60, [['Mr. Saha', 0, 1.6, 0]]]},
  /** What was posted: [id, who, when, text, picture, likes, comments, {again: how the picture looks the second time, tags, album}]. */
  POSTS: [
    ['f1', 'Joy', '4 min', 'Officially I am not in the office today. The machine says so. I am sitting in the pantry, unofficially.', 'x_bio_real', 64, [['Rupa', 'Register is at my desk. Pen is also there.'], ['Mr. Saha', 'In 1998 we had only the register. Nobody was ever “not reachable”.'], ['Joy', 'I will come and sign. after tea']], {poll: [['Go home, you are not here', 41], ['Sign the register', 27], ['Bring a chair, it takes time', 32]]}],
    ['f2', 'Dipu', '18 min', 'Rana told me “act normal” and then he himself walked into a bush. Best film of the year.', 'x_films', 73, [['Rana Films', 'it was in the script'], ['Joy', 'send it for an award'], ['Pintu', 'You are fine na Rana? No scratch?']]],
    ['f3', 'Mampi', '34 min', 'Client feedback today: “Very nice, very simple. Now can you put gold 3D text that rotates, and one welcome sound?”', 'x_buttons', 52, [['Joy', 'put a truck horn also, for every QR scan'], ['Mampi', 'I am going home'], ['Pintu', 'Looks nice, clean colour.']], {poll: [['Do it, do it', 52], ['Please don’t', 31], ['Rotate a samosa instead', 17]]}],
    ['f4', 'Guard', '49 min', 'Somebody kept a scooter behind the Boss’s blue car. Remove it before 5:55. After that don’t come crying to me.', 'x_guard_car', 48, [['Dipu', 'COMING COMING'], ['Pintu', 'Haha Dipu move it fast bro before 5:55.'], ['Guard', 'What is there to laugh? Remove it.']]],
    ['h1', 'Hradhe', '22 min', 'Raat Bhor cover is up!', 'hradhe_room', 89, [['Tuli', 'very soothing da!'], ['Pintu', 'Super voice Hradhe da!!'], ['Hradhe', 'Thank you both!']], {video: 'xoutube/hradhe_room'}],
    ['p1', 'Joy', '12 min', 'Tea break. Don’t tell Mampi.', 'x_joy', 19, [['Mampi', 'I can see you from my desk'], ['Joy', 'I’m thinking about work'], ['Pintu', 'Save one for me too bro, wait, I’m coming.']]],
    ['f5', 'Pintu', '1 h', 'Fresh notebook started today. Clean ruled pages feel nice before touching the code.', 'x_pintu_desk', 38, [['Joy', 'how many notebooks do you have now'], ['Pintu', 'Only four on the desk bro, one for each table.'], ['Mampi', 'Please use dark mode once, my eyes hurt looking across the room']]],
    ['p3', 'Mampi', '1 h', 'They asked for one more button. I asked what it should do. Nobody knew. But it is very pretty.', 'x_buttons', 14, [['Joy', 'I pressed it. nothing happened. very relaxing'], ['Mampi', 'You are my best tester'], ['Pintu', 'All looking very nice to me, Mampi.']]],
    ['p2', 'Pintu', '26 min', 'Evening cricket at 5:00 PM near front lawn. Come all, don’t go home early without telling.', 'x_cricket', 41, [['Joy', 'I’m the stump again?'], ['Pintu', 'Next time batting first for you, promise.'], ['Dipu', 'who hit the lamp'], ['Pintu', 'Oops, just a physics mistake.']], {tags: [['Dipu', 32, 48], ['Pintu', 43, 42], ['Joy', 64, 46]]}],
    ['p4', 'Rupa', '2 h', 'Full team together after so many days! Everybody please smile.', 'x_lunch', 33, [['Bikram', 'I am smiling'], ['Rupa', 'Then please inform your face too.'], ['Joy', 'wait who took this photo? all of us are in it'], ['Rupa', 'I thought you took it']], {again: 'x_lunch2', tags: [['Joy', 28, 40], ['Mampi', 45, 42], ['Bikram', 60, 40], ['Rupa', 77, 42]]}],
    ['h2', 'Hradhe', '3 h', 'Quick mic check before the meeting.', 'hradhe_seminar', 61, [['Dipu', 'echo is too good bro'], ['Joy', 'next time one song in the canteen']], {video: 'xoutube/hradhe_seminar'}],
    ['p5', 'Rana Films', '5 h', 'Me and my sound man. Tonight we are shooting in the corridor. He says he is not scared. See his face.', 'x_films', 58, [['Dipu', 'I was YAWNING'], ['Tuli', 'don’t go up there please. I’m serious'], ['Rana Films', 'very nice dialogue. can I put it in the trailer?']]],
    ['p6', 'Pintu', '6 h', 'Good tea near the bus stop today. Met some nice people too. Everyone is fine?', 'x_bus', 27, [['Joy', 'you went without me?'], ['Pintu', 'Next time wait, we’ll go together.'], ['Mr. Saha', 'You were in the library. Everybody could hear.']]],
    ['p7', 'Campus Life XIELIT', '8 h', 'Reminder: lunch is from 1:00 PM to 1:45 PM. The building closes at 6:00 PM. Please really leave.', null, 31, [['Joy', '“really”?'], ['Campus Life XIELIT', 'really']]],
    ['p8', 'Mr. Saha', '9 h', `Peaceful morning in the library. The ${Eve.year - 7} yearbook is still missing. Whoever took it, please return. No need to cut any photo from it, we already know.`, 'x_saha', 6, [['Tuli', 'cut the photo?? why'], ['Mr. Saha', 'The one before came back with ten chairs and nine faces.']]],
    ['p9', 'Tuli', '10 h', 'Day 131. Still waiting for one signature. Weather is nice. Every day it is the same weather, have you noticed?', 'x_tuli', 12, [['Pintu', 'Tuli, everything fine? Need tea?'], ['Tuli', 'thank you Pintu. that helps'], ['Pintu', 'Anytime!']]],
    ['oc1', 'Pintu', '3 y', 'Proud moment. Founded & led our college Open Source Club — first prize at state tech fest for our custom portal. Big thanks to my vision and clean logic.', 'x_oc_stage', 54, [['Rohan', 'Congrats bro! Drop the repo link, would love to check it out.'], ['Pintu', 'Not available online. Call me if you want a demo.'], ['Arjun', 'Wait, thought it was open source?'], ['Pintu', 'Yes, Open Source Club. We worked hard on it, why would we put it online for everyone to copy?']]],
    ['p10', 'Somebody', '11 h', 'Got this photo in my phone this morning. I stay alone in my room.', 'desk', 303, [['mou', 'that’s your office??'], ['Somebody', 'I don’t have an office']]],
    ['p11', 'Bikram', '1 d', 'Bikram at work.', 'x_clock', 9, [['Joy', 'he posted something!!'], ['Mampi', 'he smiled once in 2024, I have proof'], ['Bikram', 'Delete that.']]],
    ['h3', 'Hradhe', '1 d', 'Sunday night clip — what a crowd!', 'hradhe_stage', 142, [['Rana Films', 'full energy da'], ['Tuli', 'so proud of you Hradhe!']], {video: 'xoutube/hradhe_stage'}],
    ['p12', 'Believers & Sceptics', '1 d', 'Who is walking on the second floor at night?', null, 214, [['sceptic_84', 'just a drunk man. what else'], ['jhuma', 'you only voted 41 times'], ['old_colleague', 'all are asking WHO. ask, FOR WHOM']], {poll: [['A drunk man', 41], ['A thief', 12], ['The wind', 9], ['A ghost', 37], ['My boss', 1]]}],
    ['p13', 'Rana Films', '1 d', 'We tried to cross the corridor. We only got as far as the lift. Photo is not clear because of WIND.', 'corridor', 87, [['Dipu', 'wind? inside the building?'], ['Rana Films', 'strong wind']]],
    ['oc2', 'Pintu', '3 y', 'Grateful for another prize with our Open Source Club team. Portal ran smoothly on Python, glad all our effort paid off.', 'x_oc_stall', 41, [['Kiran', 'Nice! Source code link please?'], ['Pintu', 'It’s not free, we are going to patent it.'], ['Neha', 'Wait… patenting open source?'], ['Pintu', 'Good work should stay protected, right?']]],
    ['p14', 'Dipu', '1 d', 'Who is messaging me “come up” from my own number? Not funny. Stop it.', null, 45, [['Rana Films', 'I also got a call from your number'], ['Dipu', 'bro my phone was dead from six o’clock']]],
    ['p15', 'Campus Life XIELIT', '2 d', 'Practice for this year’s photo! Only one seat is left.', 'frame', 29, [['Rupa', 'Lovely!'], ['Joy', null], ['Pintu', 'One chair empty? Maybe someone got late in traffic.'], ['Campus Life XIELIT', 'Comments are off now.']], {seat: true, shut: true}],
    ['p16', 'Guard', '3 d', 'Gate closed at six. Morning, 215 people came in. Evening, 214 went out.', 'x_gate', 17, [['Pintu', 'Oh, maybe a counting mistake. It happens.'], ['Guard', 'Not with me. Eleven years.']]],
    ['p17', 'Pintu', `${Eve.eveShort} last year`, 'Nice day in office. Tea, lunch, cricket after five. Hope everyone is doing good.', 'x_pintu_clock', 27, [['Pintu', 'Same date showing again? Funny PC clock.'], ['Joy', 'bro check your calendar']]],
    ['p18', 'Old Colleague', `${Eve.eveShort} last year`, 'They took this year’s photo. They told me to sit in the front row. I said I have back pain.', null, 2, [['Old Colleague', 'I don’t have back pain.']]],
    ['oc3', 'Pintu', '4 y', 'Banner ready for our Open Source Club program! Kept it simple and bold in twenty minutes.', 'x_oc_banner', 29, [['Suman', 'Share the repo link so members can join in?'], ['Pintu', 'Message me your number, I will send the zip folder after checking.']]],
    ['m1', 'You', 'Tue', 'Moved it four pixels. Now it’s better.', null, 3, [['Pintu', 'Looks very clean bro.'], ['Mampi', 'I noticed! So nice now.'], ['Pintu', 'Wait which side moved? Still looks nice!']]],
    ['m2', 'You', '14 Nov', 'Quiet.', 'x_quiet', 5, [['Pintu', 'Where are you bro? Everything fine?'], ['You', 'Not today.'], ['Pintu', 'Tell me if you want company, I will come.'], ['You', 'No.']]],
    ['s1', 'Sujit', `${Eve.eveShort} last year`, 'New project, very nice people! They even took my size for a jacket. Last day in this old shirt, haha', 'x_sujit', 29, [['Rupa', 'Now you are family.'], ['Assistant', 'We will see you upstairs.'], ['Pintu', 'Hi Sujit bro, evening tea together?'], ['Sujit', 'sure! tomorrow!']], {again: 'x_sujit2', page: true}],
    ['n1', '—', 'now', '', 'desk', 0, [], {page: true}],
  ],
  /** The little films at the top: [who, their pictures with a line each]. */
  STORIES: [['Hradhe', [['hradhe_room', 'New cover up'], ['hradhe_seminar', 'Mic check']]], ['Pintu', [['x_cricket', 'Evening cricket near lawn'], ['x_bus', 'Tea break with everyone']]], ['Joy', [['x_joy', 'canteen samosa: 10/10'], ['x_joy', 'last one. mine']]], ['Mampi', [['x_buttons', 'it does nothing. I am proud of it']]], ['Rupa', [['x_rupa', 'Please sign the register.']]], ['Rana Films', [['x_films', 'he fell in the bush (deleted)'], ['corridor', 'last night. see till the end'], ['corridor', 'was she there in the first video?']]], ['Dipu', [['x_films', 'today he is going alone']]], ['—', [['desk', 'hello']]]],
  /** What they write back. */
  BACK: {Hradhe: ['Thank you so much!', 'Haha, next time I’ll try a better one.', 'Have tea and take a little break today.', 'All good?'], Joy: ['haha', 'bring samosa', 'you talk here too?? in office you never talk', 'come to the pantry', 'I’m only working. see how much I’m working'], Mampi: ['Thank you!', 'Only you will notice that.', 'The spacing, I know, I know.', 'Finally one person saw it.'], Bikram: ['Yes.', 'OK.', 'Bikram agrees.'], Rupa: ['So nice! And please sign the register.', 'You are so sweet.', 'You work so hard. Everybody says that.'], Tuli: ['you didn’t go home till now?', 'thank you. today take your charger home, okay?', 'you are nice. these days everybody is so nice to you, did you notice'], 'Mr. Saha': ['Silence please.', 'Correct.', 'It is there in one book.'], 'Rana Films': ['can we do one shoot at your desk?', 'subscribe!!', 'you sit below that corridor, right? do you hear anybody walking?'], Dipu: ['I did NOT scream', 'tell him I’m not going', 'my phone is dead again'], Guard: ['Noted.', 'Yesterday you didn’t sign out.'], Pintu: ['Everything fine na bro?', 'Haha nice one!', 'Tea later?', 'Thanks bro, appreciate it.', 'Did that link open fine on your side?'], Somebody: ['who is this', 'don’t use my account please'], 'Old Colleague': [`Isn’t today the ${Eve.eve}?`, 'Tell them you have back pain.']},
  /** What Pintu writes under everything the player posts; the others follow. */
  UNDER: ['Nice post bro, everything fine?', 'Good one! Did you eat?', 'Very clean. Keep it up bro.', 'Wait I am coming to your desk, want tea?', 'Good update!'],
  fact(n) { const prime = n > 1 && !Array.from({length: Math.sqrt(n) | 0}, (_, i) => i + 1).slice(1).some(d => n % d === 0); return prime ? 'that’s PRIME!' : Number.isInteger(Math.sqrt(n)) ? 'a perfect square!!' : n % 2 ? 'odd, but nice!' : 'you can share it with a friend!'; },

  // ---- The pieces ----
  face(id, s = 42, go = true) {
    const e = h_('i', {class: 'face', style: `width:${s}px;height:${s}px;` + (id === '—' ? 'background:#0b0d10' : `background:hsl(${id.length * 47 % 360} 42% 46%)`), ...(go ? {go: 'xocial/u/' + id} : {})}), w = this.WHO[id]; if (!w || id === '—') { e.textContent = id === '—' ? '' : id[0]; return e; }
    const c = h_('canvas', {width: 128, height: 128, 'aria-hidden': 'true'}), k = 'x_face_' + w[0]; Desk.STILLS[k] ??= () => { const p = this.look(w[0]), t = .95 + .10 * (p.tall ?? .5), me = w[0] === 'you'; return this.snap(5.8, -29, 175, [[w[0], 0, .80, .12]], {y: (me ? 1.56 : 1.665) * t, fov: me ? .64 : .52}); }; const had = Desk.shots.get(k); if (had) Desk.copy(had, c); else Desk.wait.push([k, c]); e.append(c); return e;
  },
  posts() { return [...this.mine, ...this.POSTS]; }, of(id) { return this.posts().find(p => p[0] === id); },
  /** The comments under a post: what stood there and what has come since. */
  said(p) { return [...p[6], ...(this.extra.get(p[0]) || [])].map(([who, t]) => h_('div', {class: 'said'}, h_('b', this.WHO[who] ? {go: 'xocial/u/' + who} : {}, who), t === null ? h_('span', {class: 'faint'}, 'This comment was deleted') : h_('span', {}, t))); },
  hearts(p) { return p[5] + this.liked.has(p[0]); },
  /** Render Pintu's single digital launch banner graphic for oc3 (the post itself IS the banner). */
  ensureBanner() {
    if (typeof Desk === 'undefined' || !Desk.shots || Desk.shots.has('x_oc_banner')) return;
    const c = document.createElement('canvas'); c.width = 1440; c.height = 810;
    const g = c.getContext('2d'), w = 480, h = 270, ink = '#191412'; g.scale(3, 3);
    const gr = g.createLinearGradient(0, 0, w, h);
    gr.addColorStop(0, '#1d4ed8'); gr.addColorStop(.6, '#2563eb'); gr.addColorStop(1, '#facc15');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#fff'; g.lineWidth = 7; g.strokeRect(14, 14, w - 28, h - 28);
    g.strokeStyle = ink; g.lineWidth = 3; g.strokeRect(20, 20, w - 40, h - 40);
    g.textAlign = 'center';
    g.fillStyle = '#fde047'; g.strokeStyle = ink; g.lineWidth = 4; g.font = '900 38px Impact,"Arial Black",sans-serif';
    g.strokeText('OPEN SOURCE CLUB', w / 2, 102); g.fillText('OPEN SOURCE CLUB', w / 2, 102);
    g.fillStyle = '#ffffff'; g.font = '900 30px "Segoe UI",sans-serif';
    g.strokeText('LAUNCH DAY', w / 2 - 12, 152); g.fillText('LAUNCH DAY', w / 2 - 12, 152);
    g.save(); g.translate(396, 142); g.rotate(.16);
    g.fillStyle = '#ef4444'; g.strokeStyle = ink; g.lineWidth = 3;
    g.beginPath(); g.roundRect(-48, -24, 96, 48, 10); g.fill(); g.stroke();
    g.fillStyle = '#fff'; g.font = '800 14px "Segoe UI",sans-serif'; g.fillText('FREE ENTRY!', 0, 5);
    g.restore();
    g.fillStyle = '#111827'; g.fillRect(40, 198, w - 80, 36);
    g.fillStyle = '#fef08a'; g.font = '700 15px "Segoe UI",sans-serif';
    g.fillText('Venue: Hall 2   •   Bring Notebook', w / 2, 222);
    Desk.shots.set('x_oc_banner', c); Desk.shots.set('big_x_oc_banner', c); // large it's the same banner
  },
  card(b, p, full) {
    if (p[4] === 'x_oc_banner') this.ensureBanner();
    const [id, who, when, t, shot, , , o = {}] = p, all = h_('div', {class: 'talks', 'data-post': id}, this.said(p)), n = h_('span', {}, String(this.hearts(p))), heart = h_('button', {class: 'like', 'aria-pressed': this.liked.has(id), 'aria-label': 'Like', on: () => { this.liked.has(id) ? this.liked.delete(id) : this.liked.add(id); this.refresh(b, id); if (this.liked.has(id) && who === 'Pintu' && !(typeof Endings !== 'undefined' && Endings.isPintuTaken())) this.later(2, 'Pintu', 'liked that you liked it'); }}, icon('heart', 18), n); heart.dataset.like = id;
    const line = h_('input', {placeholder: 'Write a comment', 'aria-label': 'Write a comment', autocomplete: 'off', maxlength: 160}), form = h_('form', {class: 'write'}, this.face('You', 32), line, h_('button', {'aria-label': 'Send'}, icon('send', 18))); form.onsubmit = e => { e.preventDefault(); const q = line.value.trim(); if (!q) return; line.value = ''; this.comment(id, 'You', q); this.answer(p, q); };
    const qchips = o.shut ? null : h_('div', {class: 'x-qchips'}, ['Haha', 'Same', 'No way'].map(w => h_('button', {type: 'button', on: () => { this.comment(id, 'You', w); this.answer(p, w); }}, w)));
    return h_('article', {class: 'post'}, h_('div', {class: 'who'}, this.face(who), h_('div', {}, h_('b', {go: 'xocial/u/' + who}, who === '—' ? '(no name)' : who), h_('small', {}, when))), t ? h_('p', {}, t) : null, o.poll ? this.poll(p, o.poll) : null, shot && !full ? h_('button', {class: 'shotb', 'aria-label': o.video ? 'Watch video' : 'Open the picture', on: () => o.video ? b.go(o.video) : this.view(b, [[shot, id]], 0)}, Desk.photo(shot, o.video ? 'VIDEO' : '')) : null, h_('div', {class: 'acts'}, heart, h_('button', {class: 'like', on: () => line.focus()}, icon('chat', 18), 'Comment'), o.video ? h_('button', {class: 'like', go: o.video}, icon('play', 18), 'Watch') : null), all, qchips, o.shut ? null : form);
  },
  poll(p, all) {
    const box = h_('div', {class: 'poll'}), react = i => {
      const id = p[0];
      if (id === 'p12') { if (i === 0) this.after(2, () => this.comment(id, 'sceptic_84', 'finally one sensible person')); if (i === 3) this.after(2.4, () => this.comment(id, 'old_colleague', 'Don’t say that from that computer.')); if (i === 4) this.after(2, () => this.comment(id, 'Boss', null)); return; }
      if (id === 'f1') { this.after(1.6, () => this.comment(id, 'Joy', ['thank you. finally a clear order', 'yes yes. after tea', 'I have one. it turns'][i])); return; }
      if (id === 'f3') { this.after(1.6, () => this.comment(id, 'Mampi', ['don’t talk to me', 'thank you. one person has taste', 'Wait… samosa can actually work'][i])); return; }
    };
    const draw = () => box.replaceChildren(...all.map(([n, k], i) => { const mine = p.vote === i, z = k + (mine ? 1 : 0); return h_('button', {'aria-pressed': mine, on: () => { p.vote = i; draw(); react(i); }}, h_('i', {style: `width:${p.vote === undefined ? 0 : z}%`}), h_('span', {}, n), p.vote === undefined ? null : h_('span', {}, z + '%')); })); draw(); return box;
  },
  /** Everything on the page that shows this post is brought up to date where it stands. */
  refresh(b, id) { const p = this.of(id); for (const r of [Desk.el, Desk.apps]) { for (const e of r?.querySelectorAll(`[data-post="${id}"]`) || []) e.replaceChildren(...this.said(p)); for (const e of r?.querySelectorAll(`[data-like="${id}"]`) || []) { e.setAttribute('aria-pressed', this.liked.has(id)); e.lastChild.textContent = this.hearts(p); } } },
  comment(id, who, t) { const l = this.extra.get(id) || []; l.push([who, t]); this.extra.set(id, l); this.refresh(null, id); },
  answer(p, q) {
    const who = p[1], own = this.BACK[who], one = l => l[(this.turn = (this.turn || 0) + 1) % l.length];
    const pTaken = typeof Endings !== 'undefined' && Endings.isPintuTaken();
    if (who === 'Pintu' && pTaken) return;
    if (/\bcricket\b/i.test(q)) { if (!pTaken) this.after(1.6, () => this.comment(p[0], 'Pintu', 'Evening near the lawn bro, come.')); return; }
    if (/biometric|scanner|thumb/i.test(q)) { this.after(1.8, () => this.comment(p[0], 'Joy', 'I signed the register. in my best handwriting')); return; }
    if (/samosa|biscuit|coffee/i.test(q)) { this.after(1.7, () => this.comment(p[0], 'Joy', 'come to the canteen in two minutes')); return; }
    if (/\b(link|repo|github|source|open source|patent)\b/i.test(q) && who === 'Pintu') { this.after(1.7, () => this.comment(p[0], 'Pintu', /patent/i.test(q) ? 'Good work should stay protected.' : 'Call me bro, not uploading it anywhere. It’s private.')); return; }
    if (/portfolio|template/i.test(q)) { if (!pTaken) this.after(1.7, () => this.comment(p[0], 'Pintu', 'Nothing like that bro, just doing my work quietly.')); return; }
    if (/dog|hey/i.test(q)) { if (!pTaken) this.after(1.7, () => this.comment(p[0], 'Pintu', 'Good dog, he always sits near the gate.')); return; }
    if (/scooter|bike|hatchback/i.test(q)) { this.after(1.7, () => this.comment(p[0], 'Dipu', 'it was parked properly')); return; }
    if (/cane|boss/i.test(q)) { this.after(2.0, () => this.comment(p[0], 'Mampi', '…don’t ask that here')); return; }
    if (/ritual|chosen|sacrifice|who.s the tenth|empty chair/i.test(q)) { this.after(2.2, () => { const l = this.extra.get(p[0]), m = l.findLast(c => c[0] === 'You'); if (m) m[1] = null; this.refresh(null, p[0]); this.later(1.2, 'Campus Life XIELIT', 'removed your comment. Please be polite!'); }); return; }
    if (own) this.after(2 + random() * 2, () => this.comment(p[0], who, one(own))); if (!pTaken && who !== 'Pintu' && random() < .55) this.after(4 + random() * 3, () => this.comment(p[0], 'Pintu', one(this.BACK.Pintu)));
  },
  post(b, t) {
    const n = [...t.replace(/\s/g, '')].length, id = 'u' + this.mine.length, p = [id, 'You', 'now', t, null, 0, []]; this.mine.unshift(p); b.go('xocial'); const say = this.UNDER[(this.mine.length - 1) % this.UNDER.length].replace('{n}', n).replace('{fact}', this.fact(n));
    const pTaken = typeof Endings !== 'undefined' && Endings.isPintuTaken();
    if (!pTaken) this.after(1.4, () => { p[5]++; this.comment(id, 'Pintu', say); }); this.after(4, () => { p[5]++; this.comment(id, ...[['Mampi', 'So neat.'], ['Joy', 'you are alive!'], ['Tuli', 'you are still at your desk? it’s late. or is it? here I can’t make out'], ['Rupa', 'We all like you so much.']][(this.mine.length - 1) % 4]); }); if (this.mine.length > 1) this.after(8, () => { p[5]++; this.refresh(null, id); this.note('—', 'liked your post', 'xocial/u/—'); });
  },
  after(s, f) { this.due.push([this.t + s, f]); }, later(s, who, t) { this.after(s, () => this.note(who, t, 'xocial/u/' + who)); },
  /** The bell. */
  note(who, t, go) { this.notes.unshift({who, t, go, fresh: true}); for (const r of [Desk.el, Desk.apps]) for (const e of r?.querySelectorAll('.bell') || []) this.ring(e); },
  ring(e) { const n = this.notes.filter(q => q.fresh).length; e.dataset.n = n || ''; e.setAttribute('aria-label', n ? `${n} new notifications` : 'Notifications'); },
  /** Called with every picture (Desk.frame). */
  tick(dt) { this.t += dt; if (this.open_) { this.used = (this.used || 0) + dt; if (this.used > 25 && !this.asked) { this.asked = true; this.note('Sujit', 'sent you a friend request. 28 friends in common', 'xocial/u/Sujit'); } } for (let i = this.due.length; i--;) if (this.due[i][0] <= this.t) this.due.splice(i, 1)[0][1](); const s = this.film; if (s) { if (!s.el.isConnected) this.film = null; else if (!s.held && (s.t += dt) > 4.2) s.on(1); else s.bar.style.width = `${min(1, s.t / 4.2) * 100}%`; } this.open_ = !!(Desk.on ? Desk.el : Desk.apps)?.querySelector('.xo'); },

  // ---- A picture in full, and the stories ----
  shut() { if (!this.big?.isConnected) return false; this.big.remove(); this.big = this.film = null; return true; },
  view(b, list, i) {
    this.shut(); const [shot, id] = list[i], p = this.of(id), o = p?.[7] || {}, n = this.seen.has(shot), k = n && o.again || shot; this.seen.add(shot); if (o.again && n && k === 'x_lunch2' && !this.told) { this.told = true; this.after(6, () => this.comment(id, 'Joy', 'who is that behind Mampi')); this.after(10, () => { const m = this.extra.get(id).findLast(c => c[0] === 'Joy'); if (m) m[1] = null; this.refresh(null, id); }); } if (o.seat) Folk.know.add('chair');
    const pic = Desk.photo('big_' + k), tags = (o.tags || []).map(([who, x, y]) => h_('button', {class: 'tag', style: `left:${x}%;top:${y}%`, on: () => { this.shut(); b.go('xocial/u/' + who); }}, h_('span', {}, who))); if (k !== shot && o.page !== true) tags.push(h_('span', {class: 'tag', tabindex: '0', style: 'left:52%;top:42%'}, h_('span', {}, 'Tag somebody?'))); if (o.seat) tags.push(h_('button', {class: 'tag', style: 'left:52.4%;top:63%', on: () => { this.shut(); b.go('xocial/u/You'); }}, h_('span', {}, 'You'))); pic.append(...tags); const step = d => this.view(b, list, (i + d + list.length) % list.length);
    this.big = h_('div', {class: 'xo-big', role: 'dialog', 'aria-label': 'Picture'}, h_('div', {class: 'stage'}, pic, list.length > 1 ? [h_('button', {class: 'go l', 'aria-label': 'Previous', on: () => step(-1)}, icon('back', 26)), h_('button', {class: 'go r', 'aria-label': 'Next', on: () => step(1)}, icon('next', 26))] : null), h_('div', {class: 'side'}, p ? this.card(b, p, true) : null), h_('button', {class: 'shut', 'aria-label': 'Close', on: () => this.shut()}, icon('x', 22))); this.big.onclick = e => { const a = e.target.closest('[data-go]'); if (a) { this.shut(); b.go(a.dataset.go); } else if (e.target.classList.contains('stage')) this.shut(); }; b.box.append(this.big);
  },
  story(b, i, j = 0) {
    this.shut(); const all = this.STORIES[i]; if (!all) return; const [who, l] = all, [shot, t] = l[j]; this.seen.add('story' + who); const s = {t: 0, held: false}, bars = l.map((_, q) => h_('i', {}, h_('i', {style: `width:${q < j ? 100 : 0}%`}))); s.bar = bars[j].firstChild; s.on = d => { if (j + d >= 0 && j + d < l.length) this.story(b, i, j + d); else if (this.STORIES[i + d]) this.story(b, i + d); else this.shut(); };
    s.el = this.big = h_('div', {class: 'xo-big film', role: 'dialog', 'aria-label': 'Story of ' + who}, h_('div', {class: 'reel'}, h_('div', {class: 'bars'}, bars), h_('div', {class: 'who'}, this.face(who, 36, false), h_('b', {}, who === '—' ? '(no name)' : who)), Desk.photo('big_' + shot), h_('p', {}, t), h_('button', {class: 'go l', 'aria-label': 'Back', on: () => s.on(-1)}, icon('back', 26)), h_('button', {class: 'go r', 'aria-label': 'Next', on: () => s.on(1)}, icon('next', 26))), h_('button', {class: 'shut', 'aria-label': 'Close', on: () => this.shut()}, icon('x', 22))); this.film = s; b.box.append(this.big); const r = b.page.querySelector(`[data-story="${i}"]`); r?.classList.add('seen');
  },

  // ---- The pages ----
  page(b, k) {
    this.ensureBanner();
    const sub = k.startsWith('u/') ? k.slice(2) : '', bell = h_('button', {class: 'bell', on: () => { const old = b.box.querySelector('.xo-notes'); if (old) { old.remove(); return; } const list = h_('div', {class: 'xo-notes'}, this.notes.length ? this.notes.map(n => h_('button', {class: n.fresh ? 'fresh' : '', on: () => { list.remove(); b.go(n.go); }}, this.face(n.who, 34, false), h_('span', {}, h_('b', {}, n.who === '—' ? '(no name) ' : n.who + ' '), n.t))) : h_('p', {}, 'Nothing new. Enjoy it.')); for (const n of this.notes) n.fresh = false; this.ring(bell); b.box.append(list); }}, icon('bell', 21)); this.ring(bell); b.box.querySelector('.xo-notes')?.remove(); this.shut();
    const tab = (to, i, n) => h_('button', {go: to, 'aria-current': (k ? 'xocial/' + k : 'xocial') === to ? 'page' : undefined}, icon(i, 20), h_('span', {}, n)), head = h_('header', {class: 'xocial'}, b.on.only ? h_('button', {class: 'xo-back', 'aria-label': 'Back', on: () => b.back()}, icon('back', 18)) : null, h_('span', {class: 'mark', go: 'xocial'}, icon('users', 20), 'Xocial'), h_('nav', {}, tab('xocial', 'home', 'Home'), tab('xocial/people', 'users', 'People'), tab('xocial/photos', 'image', 'Photos')), bell, this.face('You', 34));
    const main = sub ? this.home(b, sub) : k === 'people' ? this.people(b) : k === 'photos' ? this.album(b, this.POSTS.filter(p => p[4] && !p[7]?.page)) : this.feed(b, k); return [head, h_('div', {class: 'xo'}, h_('div', {class: 'xo-in' + (sub || k === 'people' || k === 'photos' ? ' alone' : '')}, main))];
  },
  feed(b, k) {
    if (k === 'believers') return [h_('div', {class: 'mid_'}, this.card(b, this.of('p12')), h_('p', {}, h_('a', {go: 'xocial'}, 'All posts')))];
    const line = h_('input', {placeholder: 'What’s on your mind? Few words are fine.', 'aria-label': 'Write a post', autocomplete: 'off', maxlength: 240}), form = h_('form', {class: 'write post'}, this.face('You', 40), line, h_('button', {class: 'main'}, 'Post')); form.onsubmit = e => { e.preventDefault(); const t = line.value.trim(); if (t) this.post(b, t); };
    const films = h_('div', {class: 'films'}, this.STORIES.map(([who], i) => h_('button', {'data-story': i, class: this.seen.has('story' + who) ? 'seen' : '', on: () => this.story(b, i)}, this.face(who, 62, false), h_('span', {}, who === '—' ? '…' : who.split(' ')[0]))));
    return [h_('div', {class: 'mid_'}, films, form, this.posts().filter(p => !p[7]?.page && (p[1] !== 'You' || p[0][0] === 'u')).map(p => this.card(b, p))), h_('aside', {}, h_('h3', {}, 'You may know'), ['Sujit', 'Guard', 'Dipu', '—'].filter(w => !this.friends.has(w)).map(w => this.row(b, w)), h_('h3', {}, 'Online'), [['Hradhe', 'around the office'], ['Pintu', 'wandering around campus'], ['Joy', 'in the pantry'], ['Tuli', 'on the sofa'], ['Sujit', 'last seen 3:03 AM']].map(([w, t]) => h_('div', {class: 'row', go: 'xocial/u/' + w}, this.face(w, 34, false), h_('div', {}, h_('b', {}, w), h_('small', {}, t)))))];
  },
  add(b, w, btn) { if (this.friends.has(w)) return; this.friends.add(w); btn.replaceChildren(icon('check', 17), 'Friends'); btn.disabled = true; if (w === 'Dipu') this.later(3, 'Dipu', 'wrote: “you sit downstairs, right? do you hear it too?”'); else if (w === 'Guard') this.later(3, 'Guard', 'accepted. “I know when you came.”'); else if (w === 'Sujit') { this.later(4, 'Sujit', 'is now your friend. This account was switched off last year'); } else if (w === '—') this.later(3, '—', `has been your friend since ${Eve.eveLong}`); else this.later(3, w, 'accepted your friend request'); },
  befriend(b, w) { if (this.friends.has(w)) return h_('button', {class: 'main soft', disabled: ''}, icon('check', 17), 'Friends'); const e = h_('button', {class: 'main', on: q => { q.stopPropagation(); this.add(b, w, e); }}, icon('plus', 17), w === 'Sujit' && this.asked ? 'Accept' : 'Add friend'); return e; },
  row(b, w) { return h_('div', {class: 'row'}, this.face(w, 40), h_('div', {go: 'xocial/u/' + w}, h_('b', {}, w === '—' ? '(no name)' : w), h_('small', {}, `${this.WHO[w][2]} friends in common`)), this.befriend(b, w)); },
  people(b) { return h_('div', {class: 'crowd'}, Object.keys(this.WHO).filter(w => w !== 'You').map(w => h_('div', {class: 'one_'}, this.face(w, 92), h_('b', {go: 'xocial/u/' + w}, w === '—' ? '(no name)' : w), h_('small', {}, this.WHO[w][1] || 'Follows you'), this.befriend(b, w)))); },
  album(b, l) { const list = l.map(p => [p[4], p[0]]); return h_('div', {class: 'album'}, l.map((p, i) => h_('button', {'aria-label': `Picture by ${p[1]}`, on: () => this.view(b, list, i)}, Desk.photo(p[4]), h_('span', {}, p[1] === '—' ? '(no name)' : p[1])))); },
  home(b, id) {
    const w = this.WHO[id], l = this.posts().filter(p => p[1] === id), shots = l.filter(p => p[4]); if (!w && !l.length) return h_('p', {class: 'mid_'}, 'This page isn’t there any more. It was there this morning.');
    return h_('div', {class: 'mid_ own'}, h_('div', {class: 'cover'}, Desk.photo(id === 'Sujit' ? 'x_quiet' : shots[0]?.[4] || (id === '—' ? 'floor' : 'x_sky'))), h_('div', {class: 'top_'}, this.face(id, 104, false), h_('div', {}, h_('h1', {}, id === '—' ? '(no name)' : id), h_('p', {}, w?.[1] || ''), h_('small', {}, id === 'You' ? `${this.friends.size} friends. You wrote to one of them.` : id === '—' ? '0 posts. 1 picture. Follows: you' : w ? `${w[2]} friends in common` : 'A page')), id === 'You' || !w ? null : this.befriend(b, id)), id === 'Boss' ? h_('p', {class: 'post'}, 'There is nothing to see here. The office reads every message.') : null, l.map(p => this.card(b, p)));
  },
};
/** What the dark screen shows of the room behind them (Desk.light_). */
Desk.STILLS.mirror = () => { const [px, pv] = Lore.mine; return Xocial.snap(px - .62, pv, 90, [['you', 0, .80, 0, {sit: true}], ['her', -.50, 1.22, 0]], {y: 1.46, p: .08, night: true, lamp: .5, fov: 1.15}); };
for (const k of Object.keys(Xocial.SHOTS)) Desk.STILLS['x_' + k] = Xocial.SHOTS[k];
Browser.prototype.at_xocial = function (k) { return Xocial.page(this, k); };
{ const back = Browser.prototype.back; Browser.prototype.back = function () { if (!Xocial.shut()) back.call(this); }; const f = Desk.frame; Desk.frame = function (dt) { f.call(this, dt); Xocial.tick(dt); }; const key = Desk.key; Desk.key = function (e) { if (Xocial.big?.isConnected && this.on) { if (e.key === 'Escape') { e.preventDefault(); Xocial.shut(); return; } const b = {ArrowLeft: '.go.l', ArrowRight: '.go.r'}[e.key]; if (b && e.target.tagName !== 'INPUT') { Xocial.big.querySelector(b)?.click(); return; } } key.call(this, e); }; }
Desk.APPS.xocial = ['Xocial', 'users', '#234f8c'];
