'use strict';
// Their computer in the Startup Incubation Centre, and the apps on their phone. The computer (its desktop and windows are in desktop.js): a code editor with the app
// running beside it, papers nobody was meant to find, a browser (web.js). The phone: the same browser, Xocial, a chat group that
// throws them out while they read, and calls that nobody ever takes. Photos and videos are drawn by the campus itself.
const Desk = {
  on: false, watched: new Set(), shots: new Map(), wait: [], vid: null, vidFs: null, chat: null, activeChat: null, chats: null, app: '', t: 0,
  init(use) {
    this.use = use; this.el = document.getElementById('pc'); this.apps = document.getElementById('apps');
    for (const [k, name, i] of [['web', 'Xoogle', 'globe'], ['xoutube', 'Xoutube', 'play'], ['xocial', 'Xocial', 'users'], ['chats', 'Xhatsapp', 'chat'], ['calls', 'Phone', 'phone'], ['weather', 'Weather', 'cloudSun']]) {
      document.getElementById('icons').append(h_('button', {class: 'app ' + k, on: e => { e.stopPropagation(); this.start(k); }}, h_('span', {}, icon(i, 26)), name));
    }
    this.apps.addEventListener('pointerdown', e => { if (document.body.classList.contains('raised')) e.stopPropagation(); });
    document.getElementById('home')?.addEventListener('pointerdown', e => { if (document.body.classList.contains('raised')) e.stopPropagation(); });
    // Ensure Back/header buttons fire reliably on coarse touchscreens even with slight thumb jitter
    let bTap = null;
    this.apps.addEventListener('pointerdown', e => {
      const btn = e.target.closest('.head button, .bar button, .tube-back, .xo-back');
      if (!btn || e.pointerType === 'mouse') return;
      bTap = {btn, id: e.pointerId, x: e.clientX, y: e.clientY};
    }, true);
    this.apps.addEventListener('pointerup', e => {
      if (!bTap || bTap.id !== e.pointerId) return;
      const t = bTap; bTap = null;
      if (hypot(e.clientX - t.x, e.clientY - t.y) <= 16) {
        e.preventDefault(); e.stopPropagation();
        t.btn.click();
      }
    }, true);
    this.apps.addEventListener('pointercancel', () => { bTap = null; }, true);
  },
  goBack() {
    if (this.vidFs) { this.closeVideoFs(); return true; }
    if (typeof Xocial !== 'undefined' && Xocial.shut?.()) return true;
    if (this.small) { this.small.back(); return true; }
    if (this.activeChat) { const box = this.apps?.firstElementChild; if (box) this.chatList(box); else this.leave(); return true; }
    if (this.call) { const box = this.call.box; this.hang(); if (box) this.callList(box); else this.leave(); return true; }
    if (this.app) { this.leave(); return true; }
    return false;
  },
  // ---- The computer ----
  CODE: {
    'SosDetector.kt': `package com.smartqrnav.sos

/**
 * Calls the campus staff when somebody holds the button for two seconds.
 *
 * It does something else, too. We found out by accident.
 * As long as the phone is ON, she can't keep hold of you:
 * the detector hears the voice and throws it back.
 * Phone off, battery empty: nothing. You're alone then.
 *
 * Don't ask how we tested this.
 */
class SosDetector(private val mic: Microphone, private val battery: Battery) {

    fun listen() = mic.onVoice { voice ->
        if (voice.isHuman()) return@onVoice
        if (battery.level > 0) throwBack(voice)
        // TODO: what if she learns to wait until it's empty?
        // re: TODO. She has.
    }

    private fun throwBack(voice: Voice) = speaker.play(voice.reversed())
}`,
    'AuraOrb.kt': `// The orb: violet when it sees the way, pale when it doesn't.
// 27 Dec: it turned red by itself on the second floor. There is no red
// in this file. I looked.

val CALM = Color(0xFF8F7BFF)
val LOST = Color(0xFFB9C4D8)

fun tone(sure: Float) = lerp(LOST, CALM, sure)`,
    'ObstacleDetector.kt': `enum class Obstacle { PERSON, CHAIR, TABLE, BAG, DOG, OTHER }

fun warn(o: Obstacle, metres: Float): String = when (o) {
    Obstacle.PERSON -> "Somebody is in front of you."
    Obstacle.OTHER  -> "Obstacle ahead. Please stop."
    else -> "\${o.name.lowercase()} ahead."
}

// Bug 303: reports PERSON in empty rooms, always at 1.6 m, always
// behind the user. Can't reproduce by day.
// Closed by: me. I don't remember closing it.`,
    'RouteHome.kt': `/** From wherever you are to the gate. */
fun routeHome(from: Node): Route? {
    val gate = graph.find("Main Gate") ?: return null
    return aStar(from, gate)
    // Returns null between midnight and six. The graph is fine.
    // The gate is fine. There just isn't a way.
}`,
    'commits.log': `9d12  feat(sim): walkable campus prototype
8c04  fix(route): restore checks after merge
4f21  feat(docker): self-hosted gitea + api compose
p002  fix merge (Pintu)
p001  update (Pintu)
a91f  fix(lift): announce floor before door opens
7c02  feat(orb): softer wind feedback
303a  "help"                     (03:03, from this computer, nobody in the building)
303b  "it's me"                  (03:03)
303c  "check the last picture"   (03:03)
e5d1  revert 303a to 303c. Not funny, whoever it was.
0b77  I wasn't logged in. Neither was B.`,
    'docker-compose.yml': `services:
  gitea:
    image: gitea/gitea:1.22
    ports: ["3000:3000", "2222:22"]
    restart: unless-stopped
    # Note: reset temporary onboarding passwords before external access

  smartqrnav-api:
    build: ./server
    depends_on: [postgres]
    restart: unless-stopped

  postgres:
    image: postgres:16-alpine
    restart: unless-stopped`,
    'README.md': `# SmartQrNav

A guide that talks, for people who can't see.

Made by two people of the NGIN group.
~~Made by three people of the NGIN group.~~

Before you go home: charger!`,
  },
  FILES: [
    ['todo.txt', 'Today\n\n- lift: say the floor before the door opens\n- ask Rupa for a new badge (the old photo isn’t me)\n- charger!!\n- find out who sits here at night. The chair is always warm.'], ['minutes_27_12.txt', 'Present: all\nAbsent: the one it’s about\n\n1. The app is good. It would be a pity.\n2. It’s always a pity.\n3. Agreed.\n\nHow this file came onto my computer: ?'],
    ['recording_0303.txt', '[automatic transcript, phone in drawer]\n\n03:03:01  (steps)\n03:03:07  (chair)\n03:03:09  VOICE: is this one asleep\n03:03:12  VOICE: this one is never asleep\n03:03:15  (typing)\n03:03:41  (the typing is my password)'], ['budget.xls', 'candles ............ 120\nrope ................ 80\nblue lamp ........... 45\nred lamp ............ 45\ngarland ............. 60\nframe, gold ........ 300\nbiscuits ............ 95\n\nbooked under: staff welfare'],
    ['do_not_open.txt', 'You opened it last year, too.\n\nYou don’t remember that, do you.'], ['letter_to_ma.txt', 'Ma, all is well. The work is good and everybody is so kind to me lately. They even took my measurements for a new jacket.\n\nI’ll come home on the 28th.'], ['names.txt', '2016  Partha\n2017  Suman\n2018  Rekha\n2019  Bijoy\n2020  (none, closed)\n2021  two, to make up for it\n2022  Kakoli\n2023  Tapan\n2024  Mitali\n2025  Sujit\n2026  '],
    ['wifi.txt', 'network: XIELIT_guest\npassword: ask again tomorrow\n\nnetwork: XIELIT_guest_2\nfirst seen: 03:03. No router with that name in the house. Full signal at the stairs.'], ['photo_of_the_year.webp', null],
  ],
  // ---- Pictures of the campus itself ----
  /** A place for a photo; the campus draws it as soon as there's a moment. */
  photo(k, badge) { const c = h_('canvas', {class: 'shot', width: /^(wall|big_)/.test(k) ? 1280 : 480, height: /^(wall|big_)/.test(k) ? 720 : 270, role: 'img', 'aria-label': {frame: 'A framed group photograph with an empty chair', corridor: 'A dark corridor, blurred', road: 'An empty road at night', gate: 'The gate of the campus', floor: 'A corridor at night', desk: 'Somebody at a desk, seen from behind'}[k] || ''}), box = h_('div', {class: 'pic'}, c, badge ? h_('em', {}, badge) : null), had = this.shots.get(k); if (had) this.copy(had, c); else this.wait.push([k, c]); return box; },
  copy(from, c) { const s = max(c.width / from.width, c.height / from.height), w = from.width * s, h = from.height * s; c.getContext('2d').drawImage(from, (c.width - w) / 2, (c.height - h) / 2, w, h); },
  /** One look from x, v at height y, along h; [q.night]; [q.lamp]: with a light in the hand; [q.who]: draws whoever is there. */
  shoot(q, c) {
    const s = Own.scene, gl = s.gl, W = c.width, H = c.height, y = Own.ys[q.f || 0]; if (gl.canvas.width < W || gl.canvas.height < H) return false; const cam = Renderer.camera(q.x, q.y, q.v, q.h, q.p || 0, q.fov || 1.05, W / H, 0, 0, .1, 260), keep = [Haunt.give, s.ink, Sky.day]; cam.look = s.sunAt.slice(); const lift = y;
    Haunt.give = (gl, u) => { for (const k of ['fire', 'blue', 'red', 'her', 'guide']) if (u[k]) gl.uniform4f(u[k], 0, 0, 0, 0); if (u.dread) gl.uniform4f(u.dread, q.night ? .85 : 0, q.night ? .12 : 1, q.lamp || 0, 1); if (u.beam) { gl.uniform3fv(u.beam, cam.f); gl.uniform3fv(u.beamAt, [cam.eye[0], cam.eye[1] + lift, cam.eye[2]]); } }; s.ink = null; Sky.day = q.night ? Sky.made(-15, 300, 60) : Sky.made(30, 170, 660);
    try { s.draw(cam, W, H, {people: r => { r.rise = 0; q.who?.(r, y); r.rise = 0; }, hide: Haunt.person, codes: false, day: true, mist: q.night ? .02 : .005, lift}); } finally { [Haunt.give, s.ink, Sky.day] = keep; } const g = c.getContext('2d'); g.drawImage(gl.canvas, 0, gl.canvas.height - H, W, H, 0, 0, W, H);
    if (q.hud) q.hud(g, W, H);
    if (q.night) { g.save(); g.globalCompositeOperation = 'overlay'; g.globalAlpha = .34; g.drawImage(Cctv.grain, random() * 100, random() * 80, 256, 160, 0, 0, W, H); g.restore(); } return true;
  },
  HER: {hair: 'hers', skin: '#6d6257', c: '#6f6b62', wear: 'kurta', she: true, wide: .84}, YOU: {hair: 'yours', skin: '#b87a4c', c: '#2f4a72', wear: 'shirt', legs: '#34405a'},
  STILLS: {
    gate: () => ({x: 1, v: -79, y: 1.7, h: .16, fov: .95}), road: () => ({x: 24, v: -73.6, y: 1.6, h: -1.57, night: true, lamp: .9, who: (r, y) => Photos.figure(r, -2, 0, -77.4, Desk.HER, {h: 1.6})}), floor: () => ({f: 2, x: -9.6, v: 9.3, y: 1.7, h: 1.6, night: true, lamp: .8}),
    corridor: () => ({f: 2, x: -8.4, v: 9.2, y: 1.45, h: 1.52, p: .06, night: true, lamp: 1.1, who: (r, y) => Photos.figure(r, 5.2, y, 9.2, Desk.HER, {h: PI / 2})}), desk: () => Desk.behind(false),
    plug_day: () => (typeof Trap !== 'undefined' && Trap.plugShot?.(false)) || {x: 1, v: -79, y: 1.7, h: .16, fov: .95},
    plug_night: () => (typeof Trap !== 'undefined' && Trap.plugShot?.(true)) || {f: 2, x: -9.6, v: 9.3, y: 1.7, h: 1.6, night: true, lamp: .5},
    badminton: () => Desk.badmFrame(2.4, true),
    volleyball: () => Desk.volleyFrame(2.4, true),
  },
  behind(late) { const [x, v] = Lore.mine; return {x: x + .55, v: v + (v > 4.5 ? .85 : -.9), y: 2.35 + .45, h: atan2(-1.1, v > 4.5 ? -.9 : .9), p: .62, fov: 1.25, who: r => { Photos.figure(r, x, Own.place.ground(x + .9, v, .6), v, Desk.YOU, {h: -PI / 2, sit: true}); if (late) Photos.figure(r, x - 2.6, .45, v + (v > 4.5 ? -1.2 : 1.2), Photos.LEAD, {h: atan2(2.6, v > 4.5 ? 1.2 : -1.2)}); }}; },
  /** Called with every picture of the game, before it is drawn. */
  frame(dt) {
    if (!Own.scene) return; this.t += dt; if (this.on) { if (typeof Sky !== 'undefined' && Sky.powerOff()) this.close(); else this.sits(dt); } if (this.clock) { const d = Sky.date(), t = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; if (this.clock.textContent !== t) this.clock.textContent = t; } if (this.orb?.isConnected) this.spin();
    this.calls(dt); this.chatting(dt); const q = this.wait.shift(); if (q) { const [k, c] = q; let had = this.shots.get(k); if (!had) { if (/frame$/.test(k)) { had = Photos.paint(Photos.FROM + Photos.N - 1); } else { const spec = this.STILLS[k.replace('big_', '')]?.(); if (!spec) return; const big = /^(wall|big_)/.test(k) ? 8 / 3 : 1, z = big * min(1, Own.scene.gl.canvas.width / 480 / big, Own.scene.gl.canvas.height / 270 / big), s = h_('canvas', {width: 480 * z | 0, height: 270 * z | 0}); if (!this.shoot(spec, s)) { this.wait.push(q); return; } had = s; } this.shots.set(k, had); } this.copy(had, c); if (/frame$/.test(k)) c.classList.add('whole'); return; }
    const v = this.vid; if (!v) return; if (!v.c.isConnected) { this.vid = null; return; } if (!v.play) return; v.t += dt; if ((v.due -= dt) > 0) return; v.due = 1 / 18; const L = v.long; if (v.t >= L) { v.t = 0; v.play = v.k !== 'corridor'; if (!v.play) { v.box.classList.add('stopped'); v.playBtn?.setAttribute('aria-label', 'Play'); v.playBtn?.replaceChildren(icon('play', 16)); this.watched.add(v.k); return; } } this.fitVidCanvas(v.c, this.vidFs ? 960 : 640, this.vidFs ? 540 : 360); const s = this['clip_' + v.k](v.t, v); if (s) this.shoot(s, v.c); v.done.style.width = `${v.t / L * 100}%`; if (v.timeEl && !Web.VIDEOS[v.k].live) v.timeEl.textContent = `${v.fmtT(v.t)} / ${v.fmtT(L)}`; if (v.t > L * .6) this.watched.add(v.k); const w = (v.words || []).findLast(q => v.t > q[0]); v.sub.textContent = w && v.t < w[0] + 2.6 ? w[1] : '';
  },
  fitVidCanvas(c, maxW, maxH) {
    const glC = Own.scene?.gl?.canvas;
    const limW = glC ? min(maxW, glC.width) : maxW;
    const limH = glC ? min(maxH, glC.height) : maxH;
    const w = max(160, floor(min(limW, limH * 16 / 9)));
    const h = max(90, round(w * 9 / 16));
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
  },
  video(k, of) {
    const long = {corridor: 27, road: 40, app: 34, badminton: 30, volleyball: 30, live: 60}[k];
    const fmtT = s => `${floor(s / 60)}:${String(floor(s % 60)).padStart(2, '0')}`;
    const c = h_('canvas', {width: 640, height: 360, role: 'img', 'aria-label': Web.VIDEOS[k].t}), done = h_('i'), sub = h_('p');
    const prog = h_('div', {class: 'p-prog'}, h_('div', {class: 'line'}, done));
    const playBtn = h_('button', {type: 'button', class: 'p-play', 'aria-label': 'Pause', title: 'Play / Pause (Space)'}, icon('pause', 16));
    const timeEl = h_('span', {class: 'p-time'}, Web.VIDEOS[k].live ? 'LIVE' : `0:00 / ${fmtT(long)}`);
    const fsBtn = h_('button', {type: 'button', class: 'fs-btn', 'aria-label': 'Fullscreen (F)', title: 'Fullscreen (F)'}, icon('full', 17));
    const bar = h_('div', {class: 'p-bar'}, prog, h_('div', {class: 'p-ctrl'}, playBtn, timeEl, fsBtn));
    const box = h_('div', {class: 'player'}, c, sub, Web.VIDEOS[k].live ? h_('em', {}, 'LIVE') : null, h_('span', {class: 'go'}, icon('play', 44)), bar);
    this.vid = {k, c, of, box, playBtn, timeEl, fsBtn, fmtT, t: 0, due: 0, play: true, long, done, sub, words: {corridor: [[1, 'Rana: Is it on?'], [4, 'Dipu: It’s only a corridor.'], [8, 'Rana: Then you go first.'], [13, 'Dipu: Did you leave that door open?'], [17, 'Rana: Which door?'], [20.4, 'Rana: …Dipu.'], [22.6, 'Dipu: Run. Run!']], app: [[1, '“Good morning! Where would you like to go?”'], [6, '“The gate is right in front of you.”'], [16, '“Keep to the left. The way is clear.”'], [28, '“Somebody is behind you.”']], badminton: [[0.5, 'Dipu: Quick guide to playing on the XIELIT west court.'], [4.2, 'Tap Space for soft drops, hold for power clears, look up for high lobs.'], [8.5, 'High shuttle? Press Left Click or F for Slow-Mo Smash!'], [12.0, 'Hit Space or Click right on the golden ring for a blazing smash.'], [16.2, 'Ball dropping wide? Sprint toward it (Shift+WASD) and press Space (or B/Circle) to Dive Save!'], [20.0, 'Low balls automatically trigger clutch Slow-Mo if Focus is ready.'], [23.8, 'Press Right Click or V for 360 spins, figure-8s and shuttle bounces.'], [27.0, 'Walk to the sideline or press B to hand over your racket.']], volleyball: [[0.5, 'Dipu: North grass court 3v3 — forgiving campus rules, 4th touch faults.'], [4.2, 'Tap Space to bump or set to a teammate; hold Space for deeper serves.'], [8.5, 'Teammate sets near the net? Left Click or F for Jump Spike QTE!'], [12.0, 'Close to the tape against a spike? Press Smash to Roof Block!'], [16.2, 'Ball dropping wide? Sprint toward it (Shift+WASD) and press Space (or B/Circle) for a Dive Dig!'], [20.0, 'Low falling balls trigger clutch Slow-Mo when Focus is ready.'], [23.8, 'Right Click or V spins the ball before serving.'], [27.0, 'Walk to the sideline watcher or press B to sub out.']], live: [[9, '(somebody comes in)'], [40, '(nobody has gone out)']], road: []}[k]};
    const v = this.vid;
    bar.onclick = e => e.stopPropagation();
    prog.onpointerdown = e => {
      e.stopPropagation();
      const r = prog.getBoundingClientRect();
      if (!r.width) return;
      if (this.vid !== v) this.vid = v;
      v.t = cl((e.clientX - r.left) / r.width, 0, .998) * v.long;
      v.due = 0;
      v.done.style.width = `${v.t / v.long * 100}%`;
      if (!Web.VIDEOS[v.k].live) v.timeEl.textContent = `${v.fmtT(v.t)} / ${v.fmtT(v.long)}`;
    };
    playBtn.onclick = e => { e.stopPropagation(); if (this.vid !== v) this.vid = v; this.toggleVideoPlay(); };
    fsBtn.onclick = e => { e.stopPropagation(); if (this.vid !== v) this.vid = v; this.toggleVideoFs(); };
    box.onclick = () => { if (this.vid !== v) this.vid = v; this.toggleVideoPlay(); };
    box.ondblclick = e => { if (e.target.closest('.p-bar')) return; if (this.vid !== v) this.vid = v; this.toggleVideoFs(); };
    return box;
  },
  toggleVideoPlay() {
    const v = this.vid; if (!v || !v.c?.isConnected) return;
    v.play = !v.play;
    v.box.classList.toggle('stopped', !v.play);
    v.playBtn.setAttribute('aria-label', v.play ? 'Pause' : 'Play');
    v.playBtn.replaceChildren(icon(v.play ? 'pause' : 'play', 16));
    if (v.play) v.due = 0;
  },
  toggleVideoFs() {
    if (this.vidFs) { this.closeVideoFs(); return; }
    const v = this.vid; if (!v || !v.c?.isConnected) return;
    const onPhone = v.of === this.small && this.apps.contains(v.box);
    if (onPhone) {
      this.use?.free?.();
      this.use?.raise?.(true);
      document.body.classList.add('phone-land');
      v.box.classList.add('is-fs');
      this.fitVidCanvas(v.c, 960, 540);
      v.due = 0;
      this.vidFs = {mode: 'phone', v};
    } else {
      const win = v.box.closest('.window');
      if (!win) return;
      this.desk?.classList.add('vid-fs');
      win.classList.add('vid-fs');
      v.box.classList.add('is-fs');
      this.fitVidCanvas(v.c, 960, 540);
      v.due = 0;
      this.vidFs = {mode: 'pc', v, win};
    }
    v.fsBtn.setAttribute('aria-label', 'Exit fullscreen (F)');
    v.fsBtn.title = 'Exit fullscreen (F)';
    v.fsBtn.replaceChildren(icon('unfull', 17));
  },
  closeVideoFs() {
    const f = this.vidFs;
    if (!f) return;
    this.vidFs = null;
    document.body.classList.remove('phone-land');
    this.desk?.classList.remove('vid-fs');
    f.win?.classList.remove('vid-fs');
    f.v.box.classList.remove('is-fs');
    this.fitVidCanvas(f.v.c, 640, 360);
    if (this.vid === f.v) f.v.due = 0;
    f.v.fsBtn.setAttribute('aria-label', 'Fullscreen (F)');
    f.v.fsBtn.title = 'Fullscreen (F)';
    f.v.fsBtn.replaceChildren(icon('full', 17));
  },
  stopVideo() { this.closeVideoFs(); this.vid = null; },
  clip_corridor(t) {
    const calm = Haunt.calm, run = max(0, t - 22.4), m = min(t, 20) * .52 - (t > 13 && t < 16 ? 0 : 0), k = calm ? 0 : run ? .16 : .028, wob = f => sin(t * f) + .5 * sin(t * f * 2.3 + 1), h = run ? 1.55 + min(1, run / .55) * 3.0 : 1.55 + (t > 13.4 && t < 16 ? .75 * sm(min(1, (t - 13.4) / .8)) * (1 - sm(cl((t - 15.2) / .8))) : 0), x = run ? .4 - max(0, run - .5) * 3 : -10 + m;
    return {f: 2, x: max(-12.5, x), v: 9.25 + .1 * sin(t * .8), y: 1.55 + k * .5 * wob(9), h: h + k * wob(4.1), p: .04 + k * wob(5.3) + (run ? .12 : 0), fov: 1.1, night: true, lamp: t > 19.2 && t < 19.7 ? .05 : 1.1, who: (r, y) => { if (t < 19.6 || run > .9) return; Photos.figure(r, t > 21.6 ? 3.6 : 6.1, y, 9.2, this.HER, {h: t > 21.3 ? -PI / 2 : PI / 2, lean: t > 21.6 ? .25 : 0}); }};
  },
  clip_road(t) { const near = [96, 60, 34, 17][min(3, floor((this.roads = (this.roads || 0) + 1 / 720 * .9))) % 4]; return {x: 60, v: -80.9, y: 1.5, h: -1.47, p: .02, fov: .85, night: true, lamp: .75, who: r => { const p = Folk.ready ? [60 - near, -80.9 + near * .125] : null; if (p && !(t % 11 > 10.6)) Photos.figure(r, p[0], 0, p[1] - 3, this.HER, {h: PI / 2}); }}; },
  clip_app(t) { const k = min(1, t / 26), a = [[1.9, -69], [1.9, -59], [3.4, -52], [5.4, -40], [3.8, -29], [-2.2, -16], [0, -5]], i = min(a.length - 2, floor(k * (a.length - 1))), f = k * (a.length - 1) - i, x = mix(a[i][0], a[i + 1][0], f), v = mix(a[i][1], a[i + 1][1], f), b = a[min(a.length - 1, i + 1)], to = i < a.length - 2 ? a[i + 2] : [0, 6], h0 = atan2(b[0] - a[i][0], b[1] - a[i][1]), h1 = atan2(to[0] - b[0], to[1] - b[1]); return {x, v, y: 1.62 + .02 * abs(sin(t * 5)), h: h0 + ang(h1 - h0) * f * f, p: .03, fov: 1.1}; },
  clip_live(t) { return {...this.behind(t > 9), night: false}; },
  clip_badminton(t) { return this.badmFrame(t, false); },
  clip_volleyball(t) { return this.volleyFrame(t, false); },
  volleyFrame(t, thumb = false) {
    const dipuLook = {hair: 'short', skin: '#b4784a', c: '#2e6a7c', wear: 'shirt', legs: '#2b3242', tall: .55};
    const stuLook = {hair: 'curly', skin: '#c18556', c: '#b84b36', wear: 'shirt', legs: '#26303d', tall: .5};
    const oppLook = {hair: 'short', skin: '#aa7046', c: '#e0b040', wear: 'shirt', legs: '#2b3242', tall: .5};
    const phase = t < 7.5 ? 0 : t < 15.5 ? 1 : t < 23.0 ? 2 : 3;
    const u = phase === 0 ? t / 7.5 : phase === 1 ? (t - 7.5) / 8.0 : phase === 2 ? (t - 15.5) / 7.5 : (t - 23.0) / 7.0;
    let cam = {x: -25.8, v: 14.5, y: 2.05, h: -PI / 2, p: .02, fov: 1.04};
    let mPos = [-31.2, 14.5, -PI / 2, 0, 0], oPos = [-36.6, 14.5, PI / 2, 0, 0];
    let ball = [-33.5, 3.0, 14.5], blazing = false, slowOn = false, qteU = -1, qteHit = false, powerVal = 0, bank = 0;

    if (phase === 0) {
      const k = (u * 2.0) % 1.0, goingW = floor(u * 2.0) % 2 === 0;
      const bx = goingW ? mix(-31.2, -36.5, k) : mix(-36.5, -31.2, k);
      const by = mix(1.4, 1.5, k) + 4 * k * (1 - k) * (goingW ? 2.5 : 2.1);
      ball = [bx, by, 14.5 + sin(k * PI) * .45];
      powerVal = goingW ? cl(sin(k * PI), 0, .82) : 0;
      mPos = [-31.2, 14.5, -PI / 2, goingW && k < .22 ? 1 - k / .22 : 0, 0];
      oPos = [-36.6, 14.5, PI / 2, goingW && k > .78 ? sm((k - .78) / .22) : 0, 0];
      cam = {x: -25.6, v: 14.7, y: 2.1, h: -PI / 2 - .06, p: .02 - sin(k * PI) * .08, fov: 1.06};
    } else if (phase === 1) {
      slowOn = u > .20 && u < .56;
      if (u < .55) {
        const k = cl(u / .55);
        ball = [mix(-31.4, -32.2, k), 1.9 + 4 * k * (1 - k) * 1.9, 14.5];
        mPos = [-31.6, 14.5, -PI / 2, u > .42 ? 1 : 0, u > .32 ? sm((u - .32) / .2) * .65 : 0];
        qteU = slowOn ? cl((u - .20) / .34) : -1;
        qteHit = u > .50;
      } else {
        const k = cl((u - .55) / .28);
        ball = [mix(-32.2, -37.2, k), mix(2.7, .18, k * k), 14.5 + k * .7];
        blazing = true;
        mPos = [-31.6, 14.5, -PI / 2, max(0, 1 - (u - .55) * 4), max(0, (1 - k) * .65)];
      }
      cam = {x: -26.5, v: 15.2, y: 1.92, h: -PI / 2 - .12, p: -.04, fov: slowOn ? 1.15 : 1.02};
    } else if (phase === 2) {
      slowOn = u > .26 && u < .54;
      const diveK = u < .30 ? 0 : u < .60 ? sin(((u - .30) / .30) * PI * .85) : max(0, 1 - (u - .60) / .30) * .45;
      bank = diveK * .22;
      ball = u < .46
        ? [mix(-36.4, -29.4, u / .46), mix(2.2, .35, (u / .46) ** 1.3), mix(13.6, 16.4, u / .46)]
        : [mix(-29.4, -32.2, (u - .46) / .54), mix(.35, 3.6, sin(((u - .46) / .54) * PI)), mix(16.4, 14.5, (u - .46) / .54)];
      mPos = [-29.4, mix(14.5, 16.4, diveK), -PI / 2, u > .35 && u < .65 ? 1 : 0, 0];
      cam = {x: -25.8, v: mix(14.6, 16.0, diveK), y: mix(1.85, .98, diveK), h: -PI / 2 - .10, p: .04, fov: slowOn ? 1.14 : 1.04};
    } else {
      const hop = abs(sin(u * PI * 4)) * .30;
      ball = [-29.2, 1.42 + hop, 14.5];
      mPos = [-29.6, 14.5, -PI / 2, abs(sin(u * PI * 4)) * .35, 0];
      cam = {x: -27.2, v: 14.9, y: 1.65, h: -PI / 2 - .14, p: .02, fov: .98};
    }

    return {
      ...cam,
      who: r => {
        const armsM = s => [[.16 * s, 1.2 + .55 * mPos[3], .32], [.25 * s, 1.1, .10]];
        const armsO = s => [[.16 * s, 1.2 + .55 * oPos[3], .32], [.25 * s, 1.1, .10]];
        Photos.figure(r, mPos[0], mPos[4], mPos[1], dipuLook, {h: mPos[2], arms: armsM, lean: phase === 2 ? bank * 1.1 : 0});
        Photos.figure(r, oPos[0], oPos[4], oPos[1], oppLook, {h: oPos[2], arms: armsO});
        Photos.figure(r, -31.8, 0, 12.6, stuLook, {h: -PI / 2});
        if (typeof Volleyball !== 'undefined' && Volleyball.drawBall) Volleyball.drawBall(r, ball[0], ball[1], ball[2], t * 5, blazing);
        else r.orb(ball[0], ball[1], ball[2], .112, .112, [.97, .96, .90], .112, 0);
        r.orb(ball[0], .03, ball[2], .14, .008, [.09, .08, .07], .14, 0);
      },
      hud: thumb ? null : (g, W, H) => {
        if (slowOn) {
          g.save();
          const gr = g.createRadialGradient(W / 2, H / 2, W * .18, W / 2, H / 2, W * .62);
          gr.addColorStop(0, 'rgba(40,110,210,0)'); gr.addColorStop(1, 'rgba(20,75,180,0.44)');
          g.fillStyle = gr; g.fillRect(0, 0, W, H); g.restore();
        }
        const pill = (txt, x, y, bg, fg, bd) => {
          g.save(); g.font = `700 ${round(H * .042)}px "Segoe UI", system-ui, sans-serif`;
          const tw = g.measureText(txt).width, ph = H * .078, px = H * .038;
          g.fillStyle = bg; g.strokeStyle = bd || 'rgba(255,255,255,0.65)'; g.lineWidth = 2;
          g.beginPath(); g.roundRect(x, y, tw + px * 2, ph, 8); g.fill(); g.stroke();
          g.fillStyle = fg; g.textBaseline = 'middle'; g.fillText(txt, x + px, y + ph / 2 + 1); g.restore();
        };
        const titles = ['1 · BUMP, SET & SERVE', '2 · JUMP SPIKE & BLOCK QTE', '3 · DIVE DIG (+ CLUTCH SLOW-MO)', '4 · TRICKS & SUB OUT'];
        const hints = ['SPACE (A)  ·  SOFT TAP = SET TO MATE', 'LEFT CLICK / F (RT / X)', 'SPRINT + SPACE · SIDE BTN · B', 'RIGHT CLICK / V (LB)  ·  B LEAVE'];
        pill(titles[phase], W * .04, H * .05, 'rgba(18,26,30,0.82)', '#fff5df', '#e8b63a');
        pill(hints[phase], W * .04, H * .15, 'rgba(246,239,226,0.92)', '#1b282c', '#1b282c');
        if (phase === 0 && powerVal > .05) {
          const bw = W * .24, bh = H * .032, bx = (W - bw) / 2, by = H * .80;
          g.fillStyle = 'rgba(15,20,24,0.82)'; g.fillRect(bx, by, bw, bh);
          g.fillStyle = powerVal > .8 ? '#ffcf4d' : '#63d8ff'; g.fillRect(bx + 2, by + 2, (bw - 4) * powerVal, bh - 4);
        }
        if (qteU >= 0) {
          const rSweet = H * .10, rNow = H * (.19 - .13 * qteU), ox = W / 2, oy = H * .50;
          g.save();
          g.strokeStyle = '#182226'; g.lineWidth = 10; g.beginPath(); g.arc(ox, oy, rSweet, 0, PI * 2); g.stroke();
          g.strokeStyle = qteHit ? '#ffd452' : '#7ee8ff'; g.lineWidth = 5; g.beginPath(); g.arc(ox, oy, rSweet, 0, PI * 2); g.stroke();
          g.strokeStyle = '#ffffff'; g.lineWidth = 4; g.beginPath(); g.arc(ox, oy, max(12, rNow), 0, PI * 2); g.stroke();
          g.restore();
        }
      },
    };
  },
  badmFrame(t, thumb = false) {
    const dipuLook = {hair: 'short', skin: '#9c6238', c: '#d8a62c', wear: 'shirt', legs: '#23304a', tall: .8};
    const stuLook = {hair: 'curly', skin: '#b4784a', c: '#2e6a7c', wear: 'shirt', legs: '#2b3242', tall: .55};
    const phase = t < 7.5 ? 0 : t < 15.5 ? 1 : t < 23.0 ? 2 : 3;
    const u = phase === 0 ? t / 7.5 : phase === 1 ? (t - 7.5) / 8.0 : phase === 2 ? (t - 15.5) / 7.5 : (t - 23.0) / 7.0;
    const cx = -33.5, cv = 4.2;
    let cam = {x: -26.2, v: 4.2, y: 1.75, h: -PI / 2, p: .04, fov: 1.02};
    let dPos = [-36.9, 4.2, PI / 2, 0], sPos = [-29.6, 4.2, -PI / 2, 0];
    let shut = [-33.5, 2.2, 4.2], trailCol = [.96, .95, .90], trailPts = [];
    let slowOn = false, qteU = -1, qteHit = false, powerVal = 0, bank = 0, trickSpin = 0;

    if (phase === 0) {
      // 1. Hit, power clear & high floating lob across the west court
      const k = (u * 2.0) % 1.0;
      const goingW = floor(u * 2.0) % 2 === 0;
      const sx = goingW ? mix(-29.7, -36.8, k) : mix(-36.8, -29.7, k);
      const sv = 4.2 + sin(k * PI) * (goingW ? .45 : -.35);
      const peak = goingW ? 4.4 : 3.1;
      const sy = mix(1.25, 1.35, k) + 4 * k * (1 - k) * (peak - 1.3);
      shut = [sx, sy, sv];
      dPos = [-36.9, 4.2 + sin(u * PI * 2) * .3, PI / 2, goingW && k > .78 ? sm((k - .78) / .22) : 0];
      sPos = [-29.6, 4.2, -PI / 2, !goingW && k < .22 ? 1 - k / .22 : 0];
      powerVal = goingW ? cl(k < .3 ? 0 : (1 - k) * 1.4, 0, .92) : cl(sin(k * PI), 0, .85);
      cam = {x: -26.0, v: 4.55, y: 1.85, h: -PI / 2 - .06, p: .04 - sin(k * PI) * .10, fov: 1.04};
    } else if (phase === 1) {
      // 2. Bullet-time Slow-Mo Smash QTE
      slowOn = u > .22 && u < .58;
      if (u < .55) {
        const k = cl(u / .55);
        const sx = mix(-36.6, -29.8, k);
        const sy = 1.65 + 4 * k * (1 - k) * 2.1;
        shut = [sx, sy, 4.1];
        dPos = [-36.9, 4.1, PI / 2, k < .18 ? 1 - k / .18 : 0];
        sPos = [-29.6, 4.1, -PI / 2, u > .44 ? sm((u - .44) / .11) : 0];
        qteU = slowOn ? cl((u - .22) / .34) : -1;
        qteHit = u > .51;
      } else {
        const k = cl((u - .55) / .30);
        const sx = mix(-29.8, -37.2, k);
        const sy = mix(2.35, .18, k * k);
        shut = [sx, sy, 4.1 + k * .6];
        trailCol = [1.0, .86, .34];
        for (let i = 1; i <= 5; i++) {
          const kk = max(0, k - i * .06);
          trailPts.push([mix(-29.8, -37.2, kk), mix(2.35, .18, kk * kk), 4.1 + kk * .6]);
        }
        dPos = [-36.9, 4.1, PI / 2, 0];
        sPos = [-29.6, 4.1, -PI / 2, max(0, 1 - (u - .55) * 4)];
      }
      cam = {x: -26.8, v: 4.9, y: 1.72, h: -PI / 2 - .14, p: -.05, fov: slowOn ? 1.16 : 1.00};
    } else if (phase === 2) {
      // 3. Side Dive Save with auto clutch Slow-Mo
      slowOn = u > .26 && u < .54;
      const diveK = u < .30 ? 0 : u < .60 ? sin(((u - .30) / .30) * PI * .85) : max(0, 1 - (u - .60) / .30) * .45;
      bank = diveK * .22;
      const sx = u < .46 ? mix(-36.5, -29.7, u / .46) : mix(-29.7, -36.4, (u - .46) / .54);
      const sv = u < .46 ? mix(3.4, 6.2, u / .46) : mix(6.2, 3.8, (u - .46) / .54);
      const sy = u < .46 ? mix(1.4, .32, (u / .46) ** 1.3) : mix(.32, 3.6, sin(((u - .46) / .54) * PI));
      shut = [sx, sy, sv];
      dPos = [-36.8, 3.6, PI / 2, u < .18 ? 1 - u / .18 : 0];
      sPos = [-29.6, mix(4.2, 6.1, diveK), -PI / 2, u > .35 && u < .62 ? 1 : 0];
      cam = {x: -26.3, v: mix(4.4, 5.8, diveK), y: mix(1.68, .96, diveK), h: -PI / 2 - .12, p: .06 - diveK * .04, fov: slowOn ? 1.14 : 1.04};
    } else {
      // 4. Racket Tricks & Handover
      trickSpin = u * PI * 6;
      const hop = abs(sin(u * PI * 5)) * .34;
      shut = [-29.2, 1.38 + hop, 4.15];
      dPos = [-36.8, 4.2, PI / 2, 0];
      sPos = [-29.6, 4.2, -PI / 2, abs(sin(u * PI * 5)) * .45];
      cam = {x: -27.4, v: 4.55, y: 1.56, h: -PI / 2 - .16, p: .02, fov: .96};
    }

    return {
      ...cam,
      who: r => {
        if (typeof Badminton !== 'undefined') Badminton.buildRacketMeshes(r);
        const dp = {x: dPos[0], y: 0, v: dPos[1], h: dPos[2], swing: dPos[3], go: 0, gait: t * 2};
        const sp = {x: sPos[0], y: 0, v: sPos[1], h: sPos[2], swing: sPos[3], go: 0, gait: t * 2, lean: bank * .9};
        const armsD = s => s > 0 ? [[.18, 1.02 + .78 * dp.swing, .32 + .12 * sin(dp.swing * PI)], [.26, 1.14, .08]] : null;
        const armsS = s => s > 0 ? [[.18, 1.02 + .78 * sp.swing, .32 + .12 * sin(sp.swing * PI)], [.26, 1.14, .08]] : null;
        Photos.figure(r, dp.x, dp.y, dp.v, dipuLook, {h: dp.h, arms: armsD});
        Photos.figure(r, sp.x, sp.y, sp.v, stuLook, {h: sp.h, arms: armsS, lean: phase === 2 ? bank * 1.1 : 0});
        if (typeof Badminton !== 'undefined') {
          Badminton.drawRacket(r, dp, false);
          if (phase === 3) {
            // Subtle trick flourish spin for demo
            Badminton.drawRacket(r, {...sp, h: sp.h + sin(trickSpin) * .35}, false);
          } else Badminton.drawRacket(r, sp, false);
        }
        // Shuttlecock + trail + ground shadow
        r.orb(shut[0], shut[1], shut[2], .038, .038, [.97, .96, .90], .038, 0);
        r.bar([shut[0], shut[1], shut[2]], [shut[0] + .08, shut[1] + .04, shut[2]], .040, [.97, .96, .92]);
        for (let i = 0; i < trailPts.length; i++) {
          const tp = trailPts[i], rad = .028 - i * .004;
          r.orb(tp[0], tp[1], tp[2], max(.008, rad), max(.008, rad), trailCol, max(.008, rad), 0);
        }
        r.orb(shut[0], .03, shut[2], .09, .008, [.09, .08, .07], .09, 0);
      },
      hud: thumb ? null : (g, W, H) => {
        if (slowOn) {
          g.save();
          const gr = g.createRadialGradient(W / 2, H / 2, W * .18, W / 2, H / 2, W * .62);
          gr.addColorStop(0, 'rgba(40,110,210,0)');
          gr.addColorStop(1, 'rgba(20,75,180,0.44)');
          g.fillStyle = gr; g.fillRect(0, 0, W, H);
          g.restore();
        }
        // Clean compact chapter & keycap HUD drawn directly over the live video footage
        const pill = (txt, x, y, bg, fg, bd) => {
          g.save();
          g.font = `700 ${round(H * .042)}px "Segoe UI", system-ui, sans-serif`;
          const tw = g.measureText(txt).width, ph = H * .078, px = H * .038;
          g.fillStyle = bg; g.strokeStyle = bd || 'rgba(255,255,255,0.65)'; g.lineWidth = 2;
          g.beginPath(); g.roundRect(x, y, tw + px * 2, ph, 8); g.fill(); g.stroke();
          g.fillStyle = fg; g.textBaseline = 'middle'; g.fillText(txt, x + px, y + ph / 2 + 1);
          g.restore();
        };
        const titles = ['1 · HIT, POWER & HIGH LOB', '2 · SLOW-MO SMASH QTE', '3 · DIVE SAVE (+ CLUTCH SLOW-MO)', '4 · TRICKS & HANDOVER'];
        const hints = ['SPACE (A)  ·  LOOK UP = LOB', 'LEFT CLICK / F (RT / X)', 'SPRINT + SPACE · SIDE BTN · B', 'RIGHT CLICK / V (LB)  ·  B LEAVE'];
        pill(titles[phase], W * .04, H * .05, 'rgba(18,26,30,0.82)', '#fff5df', '#e8b63a');
        pill(hints[phase], W * .04, H * .15, 'rgba(246,239,226,0.92)', '#1b282c', '#1b282c');
        if (phase === 0 && powerVal > .05) {
          const bw = W * .24, bh = H * .032, bx = (W - bw) / 2, by = H * .80;
          g.fillStyle = 'rgba(15,20,24,0.82)'; g.fillRect(bx, by, bw, bh);
          g.fillStyle = powerVal > .8 ? '#ffcf4d' : '#63d8ff'; g.fillRect(bx + 2, by + 2, (bw - 4) * powerVal, bh - 4);
        }
        if (qteU >= 0) {
          const rSweet = H * .10, rNow = H * (.19 - .13 * qteU), ox = W / 2, oy = H * .50;
          g.save();
          g.strokeStyle = '#182226'; g.lineWidth = 10; g.beginPath(); g.arc(ox, oy, rSweet, 0, PI * 2); g.stroke();
          g.strokeStyle = qteHit ? '#ffd452' : '#7ee8ff'; g.lineWidth = 5; g.beginPath(); g.arc(ox, oy, rSweet, 0, PI * 2); g.stroke();
          g.strokeStyle = '#ffffff'; g.lineWidth = 4; g.beginPath(); g.arc(ox, oy, max(12, rNow), 0, PI * 2); g.stroke();
          g.restore();
        }
      },
    };
  },
  spin() { const g = this.orb.getContext('2d'), t = Haunt.calm ? 1 : this.t; g.clearRect(0, 0, 220, 220); for (let i = 0; i < 260; i++) { const y = 1 - 2 * (i + .5) / 260, r = Math.sqrt(1 - y * y), a = i * 2.4 + t * .5, z = cos(a) * r, x = sin(a) * r; g.globalAlpha = .35 + .5 * (z + 1) / 2; g.fillStyle = z > .3 ? '#cfd4ff' : '#8f7bff'; g.beginPath(); g.arc(110 + x * 84, 110 + y * 84, 1.1 + 1.1 * (z + 1), 0, 7); g.fill(); } g.globalAlpha = 1; },

  // ---- The phone ----
  start(k, openChat) { this.app = k; this.apps.hidden = false; const box = h_('div', {class: 'body'}); this.apps.replaceChildren(box); this.apps.dataset.app = k; const leave = () => this.leave(); if (k === 'web') this.small = new Browser(box, {phone: true, leave}); else if (k === 'xoutube') this.small = new Browser(box, {phone: true, only: true, at: 'xoutube', leave}); else if (k === 'xocial') this.small = new Browser(box, {phone: true, only: true, at: 'xocial', leave}); else if (k === 'weather') this.weatherApp(box); else if (k === 'chats' && openChat) this.talk(openChat, box); else this[k === 'chats' ? 'chatList' : 'callList'](box); },
  weatherApp(box) {
    const MODES = [['auto', 'Auto', 'refresh'], ['clear', 'Clear', 'sun'], ['clouds', 'Clouds', 'cloud'], ['mist', 'Mist', 'mist'], ['rain', 'Rain', 'rain'], ['snow', 'Snow', 'snow']];
    const LABELS = {clear: 'Clear', clouds: 'Cloudy', mist: 'Misty', rain: 'Rain', snow: 'Snow'};
    const activeKind = () => {
      if (Weather.pick !== 'auto') return Weather.pick;
      const g = Weather.goal();
      return g[3] > .1 ? 'snow' : g[2] > .1 ? 'rain' : g[1] > .2 ? 'mist' : g[0] > .45 ? 'clouds' : 'clear';
    };
    const estTemp = kind => {
      const d = Sky.today(), mo = d.getMonth(), m = Sky.shown();
      const base = [18, 21, 26, 30, 31, 30, 29, 29, 29, 27, 23, 19][mo] ?? 26;
      const swing = [7, 7, 7, 6, 5, 3, 2, 2, 3, 4, 6, 7][mo] ?? 5;
      const diurnal = -Math.cos((m - 270) / 1440 * Math.PI * 2) * swing;
      const cool = kind === 'rain' ? -3 : kind === 'mist' ? -2 : kind === 'clouds' ? -1.5 : kind === 'snow' ? -22 : 0;
      return Math.round(base + diurnal + cool);
    };
    const render = () => {
      const kind = activeKind(), up = Sky.sun(Sky.shown()).up, night = up < -4;
      const iconName = {clear: 'sun', clouds: 'cloud', mist: 'mist', rain: 'rain', snow: 'snow'}[kind] || 'cloudSun';
      const wet = kind === 'rain' || (Weather.pick === 'auto' && Weather.v[3] > .25) ? 'Wet ground' : 'Dry ground';
      const sunTxt = up > 0 ? `Sun ${Math.round(up)}°` : 'Below horizon';
      const label = Weather.pick === 'auto' ? `Auto · ${LABELS[kind]}` : LABELS[kind];
      const grid = h_('div', {class: 'wx-grid'}, MODES.map(([k, name, ic]) =>
        h_('button', {class: 'wx-btn', 'aria-pressed': Weather.pick === k, on: () => {
          Weather.choose(k);
          Weather.fresh = true;
          for (const b of document.querySelectorAll('button[data-weather]')) b.setAttribute('aria-pressed', b.dataset.weather === k);
          render();
        }}, icon(ic, 18), name)));
      const body = h_('div', {class: `wx-app is-${night && kind === 'clear' ? 'night' : kind}`},
        h_('div', {class: 'wx-hero'},
          h_('span', {class: 'wx-city'}, 'Agartala · Campus'),
          icon(iconName, 44),
          h_('div', {class: 'wx-temp'}, `${estTemp(kind)}°`),
          h_('div', {class: 'wx-cond'}, label),
          h_('div', {class: 'wx-sub'}, `${sunTxt} · ${wet}`)),
        grid,
        h_('p', {class: 'wx-foot'}, 'Auto shifts with Agartala’s seasons every few minutes.'));
      box.replaceChildren(this.head('Weather', () => this.leave()), body);
    };
    render();
  },
  leave() { this.closeVideoFs(); this.hang(); if (this.vid?.of === this.small) this.vid = null; this.small = null; this.app = ''; this.apps.hidden = true; this.apps.replaceChildren(); this.log_ = null; this.activeChat = null; this.headSub = null; this.chipBox = null; },
  head(t, back, sub) { return h_('header', {class: 'head'}, h_('button', {'aria-label': 'Back', on: back}, icon('back')), h_('div', {}, h_('b', {}, t), sub ? h_('small', {}, sub) : null)); },
  /** A line at the top of the phone's screen. */
  ping(who, t, chatKey = null, keep = false) {
    if (typeof Glass !== 'undefined' && Glass.dead) return;
    const e = document.getElementById('ping'); if (!e) return;
    e.replaceChildren(h_('b', {}, who), h_('span', {}, t));
    e.hidden = false; e.classList.remove('rem'); e.classList.add('on');
    clearTimeout(this.pinged);
    if (keep) {
      this.msgSound(true);
      this.pinged = setTimeout(() => { e.classList.remove('on'); e.hidden = true; }, 8500);
    } else {
      this.pinged = setTimeout(() => { e.lastChild.textContent = 'This message was deleted'; this.pinged = setTimeout(() => { e.classList.remove('on'); e.hidden = true; }, 3500); }, 4200);
    }
    if (!this.on) this.use.hint(Touch.on ? 'A message on your phone.' : 'A message on your phone. H opens its home screen.', 6);
    e.onclick = () => { e.hidden = true; clearTimeout(this.pinged); this.start('chats', chatKey); };
  },
  clearPing() { clearTimeout(this.pinged); const e = document.getElementById('ping'); if (e) { e.classList.remove('on', 'rem'); e.hidden = true; } },
  remind(title, body, meta = 'now', ms = 9500) { if ((typeof Glass !== 'undefined' && Glass.dead) || (typeof Haunt !== 'undefined' && Haunt.frozen)) return; const e = document.getElementById('ping'); if (!e) return; const head = h_('div', {class: 'rem-h'}, h_('i', {class: 'rem-ic', 'aria-hidden': 'true'}, icon('bell', 12)), h_('b', {}, title), meta ? h_('small', {}, meta) : null); e.replaceChildren(head, h_('span', {}, body)); e.hidden = false; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on', 'rem'); this.msgSound(true); e.onclick = () => this.clearPing(); clearTimeout(this.pinged); this.pinged = setTimeout(() => this.clearPing(), ms); },
  // Calls: fun daytime answers plus the eerie ones
  PEOPLE: [['Unknown', '3 missed calls, 03:03', ['Calling…', 'Ringing…', 'You can hear it ring. It’s in this building.', 'No answer.']], ['Second floor', 'You called today, 03:58', ['Calling…', 'Engaged.', 'The number you’ve dialled is your own.']], ['Ma', 'Mobile', ['Calling…', 'Ringing…', 'Ma: Did you eat? Call me after reaching home.', 'Call ended.']], ['Bikram', 'Office', ['Calling…', 'Ringing…', 'Declined. (Text: in a meeting. maybe.)']], ['Pintu', 'Startup Centre', ['Calling…', 'Ringing…', 'Pintu: Hello? Two steps away and calling?']], ['Joy', 'Mobile', ['Calling…', 'Ringing…', 'Joy: If this is about the biscuits I was framed.', 'Call ended.']], ['Mampi', 'Mobile', ['Calling…', 'Mampi: Please say you like violet #41.', 'Call ended.']], ['Dipu', 'Mobile', ['Calling…', 'Ringing…', 'Dipu: Bro I am NOT going up there with Rana.', 'Call ended.']], ['Canteen', 'Snacks & tea', ['Calling…', 'Ringing…', 'Fresh samosas in 5 minutes! (Probably 20.)']], ['Reception', 'Office', ['Calling…', 'Ringing…', 'Ringing…', 'Zero seconds. Call ended.']], ['Boss', 'Office', ['Calling…', 'This number can’t be reached from your line.']], ['Security, gate', 'Main gate', ['Calling…', 'Ringing…', 'Guard: Park properly or walk home. Oh, it’s you.']], ['Hostel', 'Office', ['Calling…', 'Busy.']], ['Sujit (old developer)', 'Last seen a year ago', ['Calling…', 'Ringing…', 'Somewhere near you a drawer hums.', 'No answer.']], ['Me', 'This phone', ['Calling…', 'Busy. You’re already on a call.']]],
  callList(box) { const list = h_('div', {class: 'list'}, this.PEOPLE.map(p => h_('button', {class: p[0] === 'Unknown' ? 'missed' : '', on: () => this.dial(p, box)}, h_('i', {style: `background:hsl(${p[0].length * 61 % 360} 38% 44%)`}, p[0][0]), h_('div', {}, h_('b', {}, p[0]), h_('small', {}, p[1])), icon('phone', 20)))); box.replaceChildren(this.head('Phone', () => this.leave()), list); },
  dial(p, box) { const what = h_('p', {}, p[2][0]); box.replaceChildren(h_('div', {class: 'dial'}, h_('i', {}, p[0][0]), h_('h2', {}, p[0]), what, h_('button', {'aria-label': 'Hang up', on: () => { this.hang(); this.callList(box); }}, icon('phone', 28)))); this.call = {p, what, i: 0, t: 0, tone: 0, box}; },
  hang() { this.call = null; },
  calls(dt) { const c = this.call; if (!c) return; c.t += dt; const step = c.p[2][c.i], last = c.i === c.p[2].length - 1; if (/ing…$/.test(step) && c.i && (c.tone -= dt) <= 0) { c.tone = 3; this.ring(); } if (!last && c.t > (c.i ? 5.2 : 2.2)) { c.t = 0; c.what.textContent = c.p[2][++c.i]; if (c.i === c.p[2].length - 1) c.p[1] = 'Not answered'; } else if (last && c.t > 4.5) { this.hang(); this.callList(c.box); } },
  ring() { const c = Voice.ctx; if (!c || !Voice.on || App.quietly || c.state !== 'running') return; const g = c.createGain(), t = c.currentTime; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.022, t + .03); g.gain.setValueAtTime(.022, t + 1); g.gain.linearRampToValueAtTime(0, t + 1.05); g.connect(Voice.all); for (const f of [400, 450]) { const o = c.createOscillator(); o.frequency.value = f; o.connect(g); o.start(t); o.stop(t + 1.1); } },
  /** Tiny soft message pop (obeys silent mode Q and quiet mode). */
  msgSound(incoming) {
    const c = Voice.ctx; if (!c || !Voice.on || App.quietly || c.state !== 'running') return;
    const t = c.currentTime, o = c.createOscillator(), g = c.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(incoming ? 660 : 520, t); o.frequency.exponentialRampToValueAtTime(incoming ? 880 : 620, t + .06);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.035, t + .008); g.gain.exponentialRampToValueAtTime(.0005, t + .085);
    o.connect(g).connect(Voice.all); o.start(t); o.stop(t + .09);
  },
  nowTime() { const d = Sky.date(); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; },
  /** Stateful interactive 1-on-1 chats shared across Phone & Desktop Xhatsapp. */
  ensureChats() {
    if (this.chats) return this.chats;
    return this.chats = {
      pintu: {name: 'Pintu', role: 'Startup Incubation Centre', about: 'Maths, cricket, chai.', status: 'online', online: true, canSend: true, unread: 2, typing: false, pending: null, replyIdx: 0, storyChips: null, cards: null,
        log: [['Pintu', '09:44', 'hi bro everything fine na?'], ['Pintu', '09:45', 'did you eat?'], ['You', '09:50', 'yes, fine'], ['Pintu', '09:52', 'pakka na? tell me if any issue is there'], ['Pintu', '10:12', 'bro I typed git push, still showing red error. can you see once when free?'], ['You', '10:14', 'pull first'], ['Pintu', '10:15', 'some arrows came in the file so I cleaned out the extra lines… wait was that yours?'], ['You', '10:16', 'yeah, my fix from yesterday'], ['Pintu', '10:16', 'arre sorry bro haha'], ['Pintu', '12:58', 'wait for me for lunch, 2 mins finishing call with her. don’t go alone']],
        chips: ['Checked your portfolio', 'Did pull work?', 'Everything is fine, Pintu'],
        replies: [
          ['Pakka everything is fine na? Tell me freely if any problem is there.', ['I’m fine, really', 'Back to Docker']],
          ['Wait for me at lunch, don’t go without me okay? Two minutes only.', ['It’s been 20 mins', 'Okay waiting']],
          ['Oh nice, animations looked smooth on your phone too?', ['Footer says TemplateCraft', 'Looks clean']],
        ]},
      joy: {name: 'Joy', role: 'Frontend & Snack Patrol', about: 'Biscuits disappear near my desk. Pure coincidence.', status: 'in the pantry', online: true, canSend: true, unread: 1, typing: false, pending: null, replyIdx: 0,
        log: [['Joy', '10:02', 'is it tonight'], ['Joy', '10:02', null], ['Joy', '10:03', 'sorry wrong chat'], ['You', '10:04', 'what’s tonight?'], ['Joy', '10:09', 'cricket'], ['You', '10:09', 'there’s no cricket'], ['Joy', '10:31', null]],
        chips: ['Did you eat my biscuits?', 'Samosa at canteen?', 'What was tonight about?'],
        replies: [
          ['Evidence is gone. Case closed.', ['I saw the crumbs', 'Share next time']],
          ['Samosas just landed. Run before Dipu takes five.', ['Saving me one?', 'On my way']],
          ['Please ask Mampi why there are 41 shades of violet. I am losing sleep.', ['They all look the same', 'Don’t tell her that']],
        ]},
      mampi: {name: 'Mampi', role: 'UI / Design', about: 'Please stop saying “make it pop”.', status: 'online', online: true, canSend: true, unread: 1, typing: false, pending: null, replyIdx: 0,
        log: [['Mampi', '09:58', 'I showed the client the new button'], ['Mampi', '09:59', 'they asked if it can spin and play a horn'], ['Mampi', '10:12', 'also the biometric scanner hated my thumb again']],
        chips: ['Show me violet #41', 'Biometric rejected you too?', 'Did Joy steal your snacks?'],
        replies: [
          ['It’s #5a46b8. Completely different from #5945b7. Obviously.', ['Literally identical', 'Masterpiece']],
          ['SIX TIMES. Guard offered me a wet tissue like that helps.', ['Skill issue', 'It only likes the Boss']],
          ['Joy claims the biscuit tin “opened itself”.', ['Classic Joy', 'Lock your drawer']],
        ]},
      dipu: {name: 'Dipu', role: 'Student · Scooter Owner', about: 'I did NOT scream on the second floor.', status: 'online', online: true, canSend: true, unread: 1, typing: false, pending: null, replyIdx: 0,
        log: [['Dipu', '10:18', 'Rana wants to film the 2nd floor at 3 am again'], ['Dipu', '10:19', 'last time he dropped the mic and blamed wind'], ['Dipu', '10:20', 'also parked my scooter near the Boss’s blue car. fine?']],
        chips: ['Move your scooter, Guard is mad', 'Don’t go with Rana at 3am', 'Nice bike'],
        replies: [
          ['WAIT RUNNING. IF HE LOCKS IT I WALK HOME.', ['Run faster', 'Tell him I warned you']],
          ['I am staying home under three blankets.', ['Smart move', 'Rana will cry']],
          ['Thanks! Zero scratches except the one from the hedge.', ['How did you hit a hedge', 'Still shiny']],
        ]},
      ma: {name: 'Ma', role: 'Home', about: 'Call after reaching home.', status: 'online', online: true, canSend: true, unread: 0, typing: false, pending: null, replyIdx: 0,
        log: [['Ma', '08:10', 'Did you eat?'], ['You', '08:12', 'yes Ma'], ['Ma', '08:12', 'Eat something warm.'], ['Ma', '08:15', 'Somebody from your office was here for your measurements. Very polite people.'], ['Ma', '08:16', 'Come home for the 28th.']],
        chips: ['Yes Ma, had samosa', 'I’m fine, coming on the 28th', 'Who came for measurements?'],
        replies: [
          ['Samosa is not lunch. Eat proper rice.', ['Okay Ma', 'I’ll eat properly']],
          ['Good. Don’t stay late in that office today.', ['Leaving at 6', 'See you soon']],
          ['Two people in clean shirts. They said it was a surprise jacket.', ['A surprise jacket?', 'Weird']],
        ]},
      ngin: {name: 'NGIN SmartQrNav', role: 'Project Group', about: 'You, Sujit (last active 27 Dec last year)', status: 'You, Sujit', online: false, isGroup: true, canSend: false, unread: 0, typing: false, pending: null,
        log: [['You', 'Mon', 'orb looks great now'], ['You', 'Mon', 'are you in today?'], ['You', 'Tue', 'they say you left. you didn’t say anything'], ['You', 'Wed', 'did you push 303a?'], ['Sujit', '03:03', 'check the last picture'], ['You', '03:04', 'where are you??'], ['', '', 'Sujit’s phone is off since last year']], foot: 'Not delivered'},
      self: {name: '+91 ••••• ••303', role: 'Unknown', about: 'This is your own number.', status: 'last seen 03:03', online: false, canSend: true, unread: 0, typing: false, pending: null,
        log: [['You', '03:03', 'come up'], ['You', '03:03', 'you forgot your charger'], ['You', '03:03', 'You: come up'], ['', '', 'This is your own number']], chips: ['hello?', 'stop messaging me']},
    };
  },
  waAvatar(name, size = 40) {
    if (typeof Xocial !== 'undefined' && Xocial.WHO?.[name]) return Xocial.face(name, size, false);
    return h_('i', {class: 'wa-init', style: `width:${size}px;height:${size}px;background:hsl(${name.length * 53 % 360} 36% 42%)`}, name[0]);
  },
  chatKeys() {
    const base = ['group', 'pintu', 'joy', 'mampi', 'dipu', 'ma', 'ngin', 'self'];
    return this.chats?.unknown?.log?.length ? ['unknown', ...base] : base;
  },
  resetNightChats() {
    for (const k of ['plug_day', 'plug_night', 'big_plug_day', 'big_plug_night']) this.shots.delete(k);
    if (this.chats?.unknown) delete this.chats.unknown;
    if (this.chats) for (const c of Object.values(this.chats)) {
      if (c.blocked) { c.blocked = false; c.canSend = true; c.foot = ''; c.status = 'online'; }
      c.nightCount = 0; c.pending = null; c.typing = false;
    }
  },
  nightMateMsg(key) {
    if (typeof Glass !== 'undefined' && Glass.dead) return;
    const c = this.ensureChats()[key]; if (!c) return;
    const line = 'Forgot to say earlier — I think I saw your charger in one of the rooms before leaving.';
    c.log.push([c.name, this.nowTime(), line]);
    c.log.push([c.name, this.nowTime(), '#plug_day']);
    c.unread = (c.unread || 0) + 1;
    this.ping(c.name, 'Sent a photo · ' + line, key, true);
    this.syncChats();
  },
  nightUnknownMsg(room) {
    if (typeof Glass !== 'undefined' && Glass.dead) return;
    const chats = this.ensureChats();
    const u = chats.unknown ||= {
      name: 'Unknown', role: 'No caller ID', about: '', status: 'online',
      online: false, canSend: false, unread: 0, typing: false, pending: null, log: [], foot: 'You can’t reply to this conversation.',
    };
    const msg = `The charger is in ${room}.`;
    u.log.push(['Unknown', this.nowTime(), msg]);
    u.log.push(['Unknown', this.nowTime(), '#plug_night']);
    u.unread = (u.unread || 0) + 1;
    this.ping('Unknown', msg, 'unknown', true);
    this.syncChats();
  },
  nightReply(k, text) {
    const c = this.ensureChats()[k]; if (!c) return null;
    const s = text.toLowerCase();
    const isRude = /\b(fuck|shit|bitch|asshole|idiot|stupid|dumb|hate|die|shut up|useless|wtf|bastard|hell)\b/.test(s);
    const isHelp = /\b(help|charger|where|save|locked|stuck|ghost|scared|police|come|please|door|find|trapped|alone|dark)\b/.test(s);
    if (isHelp && typeof Trap !== 'undefined' && !Trap.plugged) Trap.helpSent = (Trap.helpSent || 0) + 1;
    c.nightCount = (c.nightCount || 0) + 1;
    // Rude text: cold eerie reply, silence, or instant block
    if (isRude) {
      const r = random();
      if (r < .35) return {block: true};
      if (r < .80) {
        const cold = ['Whatever is happening to you is good.', 'Maybe you deserve it.', 'Good. Stay inside.', 'Don’t text me again.', 'Should’ve been nicer.'];
        return {text: cold[floor(random() * cold.length)]};
      }
      return {silent: true};
    }
    // The colleague who sent the day photo stays silent until caught once, then gives one vague floor hint
    if (typeof Trap !== 'undefined' && Trap.mateSent && k === Trap.mateKey && !Trap.plugged) {
      if (Trap.cracks >= 1 && !Trap.mateReplied) {
        Trap.mateReplied = true;
        const fl = Trap.plug?.f || 0;
        const where = fl === 0 ? 'the ground floor' : fl === 1 ? 'the first floor' : 'the second floor';
        return {text: `Sorry, phone almost died. It was on ${where}, not near the gate.`};
      }
      return {ghostType: true};
    }
    // Spamming someone repeatedly risks getting blocked
    if (c.nightCount >= 4 && random() < .35) return {block: true};
    // Most colleagues stay silent (or briefly flicker typing…) when asking for help
    if (isHelp) return random() < .42 ? {ghostType: true} : {silent: true};
    // General unpredictable eerie replies / silence / ghost typing
    const r = random();
    if (r < .48) return {silent: true};
    if (r < .68) return {ghostType: true};
    const weird = ['I’m not on campus.', 'Stop typing. She hears the buzz.', 'Wrong number.', 'Why is your dot green at this hour?', 'Don’t pick up if it rings.', 'Check behind you.', 'The gate doesn’t open from inside.'];
    return {text: weird[floor(random() * weird.length)]};
  },
  chatMeta(k) {
    if (k === 'group') {
      const g = this.group();
      return {
        name: 'XIELIT Official Group',
        isGroup: true,
        online: false,
        status: g.out ? 'removed' : 'Assistant, Bikram, Boss, Joy, Mampi, Officer, Rupa, You',
        about: g.out ? 'You are no longer a member of this group.' : 'Official campus announcements and reminders. Only admins can send messages.',
        log: g.log,
        unread: g.out ? 0 : 1,
        typing: false,
        canSend: false,
      };
    }
    return this.ensureChats()[k];
  },
  setTyping(k, on) {
    const c = this.ensureChats()[k]; if (!c) return;
    c.typing = !!on;
    this.syncChats();
  },
  setStoryUI(k, storyChips, cards) {
    const c = this.ensureChats()[k]; if (!c) return;
    c.storyChips = storyChips || null;
    c.cards = cards || null;
    this.syncChats();
  },
  pickStory(k, label, fn) {
    const c = this.ensureChats()[k]; if (!c) return;
    c.log.push(['You', this.nowTime(), label]);
    c.storyChips = null;
    c.cards = null;
    this.msgSound(false);
    this.syncChats();
    fn?.();
  },
  pushFrom(k, text, opts = {}) {
    const c = this.ensureChats()[k]; if (!c) return;
    c.log.push([c.name, this.nowTime(), text]);
    if (opts.chips) c.chips = opts.chips;
    const viewing = (this.waDesk && this.waDesk.active === k && !this.wins?.get('chats')?.away) || (this.app === 'chats' && this.activeChat === k);
    if (!viewing) {
      c.unread = (c.unread || 0) + 1;
      if (opts.notify && this.on && typeof this.toast === 'function') this.toast('chats', c.name, text, k);
    }
    this.msgSound(true);
    this.syncChats();
  },
  totalUnread() {
    let n = this.group().out ? 0 : 1;
    for (const c of Object.values(this.ensureChats())) n += c.unread || 0;
    return n;
  },
  smartReply(k, text) {
    const c = this.ensureChats()[k], s = text.toLowerCase();
    if (k === 'self') return [`You: ${text}`, null];
    if (k === 'pintu') {
      if (/portfolio|template|site|animat/.test(s)) return ['Arre good you noticed that footer line, I missed it while changing colours. Thanks bro!', ['No worries', 'Looks neat']];
      if (/password|1234|gitea|git|commit|merge|conflict|docker|pull|push/.test(s)) return ['Still showing red text on my terminal yaar. When you get one minute come see my screen na?', ['Try git add first', 'Coming in a bit']];
      if (/lunch|call|wait|alone|gf/.test(s)) return ['Two minutes bro promise, don’t go without me okay?', ['Hurry up', 'I’m hungry']];
      if (/fine|ok|okay|leave|go away|stop/.test(s)) return ['Okay okay bro, but you are pakka fine na? Tell me freely if anything.', ['Yes, really', 'I’m working']];
      if (/cricket|over|bat|ball/.test(s)) return ['Nice bro, evening we can play one over together. Wait for me okay?', ['Maybe', 'Don’t break the lamp']];
      if (/samosa|biscuit|food|tea|coffee/.test(s)) return ['Wait for me na, I will come with you for tea. Don’t go alone.', ['Come fast', 'Okay']];
      if (/bio|scanner|thumb|machine/.test(s)) return ['Mine also failed twice and showed server error. Everything okay with yours?', ['Same error', 'Got through']];
      if (/server|bug/.test(s)) return ['I checked the notebook formula, looks okay there. Can you see the server logs once?', ['Send the files', 'Checking now']];
    }
    if (k === 'joy') {
      if (/tonight|3:03|ritual|secret/.test(s)) return ['…haha look at the time. Want a biscuit?', ['Don’t dodge it', 'Okay fine']];
      if (/biscuit|samosa|snack|food/.test(s)) return ['If you leave food unattended for 4 seconds it belongs to the ecosystem.', ['Unbelievable', 'Fair enough']];
      if (/bio|scanner|thumb/.test(s)) return ['It said “try again” so much we started bonding.', ['Still locked out?', 'Mood']];
    }
    if (k === 'mampi') {
      if (/violet|colou?r|button|spin|gold/.test(s)) return ['One more person says “make it pop” and I’m replacing every button with beige.', ['Please do', 'Stay strong']];
      if (/bio|thumb|scanner/.test(s)) return ['I pressed so hard I think I cracked the screen. Still red.', ['Rip scanner', 'Relatable']];
    }
    if (k === 'dipu') {
      if (/scooter|bike|guard|hatchback|car/.test(s)) return ['Parked it behind the trees! Nobody saw a thing! Definitely!', ['Guard knows', 'Sure bro']];
      if (/rana|3\s*am|corridor|ghost/.test(s)) return ['Last time he filmed a shadow and argued with the comments for two hours.', ['Peak cinema', 'Stay in bed']];
    }
    if (k === 'ma') {
      if (/eat|food|samosa|tea/.test(s)) return ['Eat properly. Don’t survive only on canteen tea.', ['Promise Ma', 'Love you Ma']];
      if (/jacket|measure|28/.test(s)) return ['Don’t forget your charger too! Always leaving it behind.', ['How do you know', 'Okay Ma']];
    }
    const r = c.replies?.[c.replyIdx++ % (c.replies.length || 1)];
    return r ? r : ['haha yeah', null];
  },
  sendChat(k, text) {
    text = text.trim(); if (!text) return;
    const chats = this.ensureChats(), c = chats[k]; if (!c || !c.canSend) return;
    c.log.push(['You', this.nowTime(), text]);
    this.msgSound(false);
    if (typeof Trap !== 'undefined' && Trap.on && k !== 'self') {
      const res = this.nightReply(k, text);
      if (res?.block) {
        c.blocked = true; c.canSend = false; c.online = false; c.status = 'blocked'; c.foot = 'You were blocked by ' + c.name + '.';
        c.log.push(['', this.nowTime(), `You were blocked by ${c.name}.`]);
        if (this.activeChat === k && this.apps && !this.apps.hidden) { this.talk(k, this.apps.querySelector('.body') || this.apps); return; }
        this.syncChats(); return;
      }
      if (res?.ghostType) {
        c.typing = true;
        c.pending = {t: 1.8 + random() * 1.4, cancel: true};
      } else if (res?.text) {
        c.typing = true;
        c.pending = {t: 1.4 + random() * 1.4, text: res.text, chips: null};
      }
      if (this.activeChat === k && this.log_) {
        this.fill({log: c.log, out: false});
        if (this.headSub) this.headSub.textContent = c.typing ? 'typing…' : c.status;
      }
      this.syncChats(); return;
    }
    const [reply, nextChips] = this.smartReply(k, text);
    c.pending = {t: 1.3 + random() * 1.1, text: reply, chips: nextChips};
    c.typing = true;
    if (this.activeChat === k && this.log_) {
      this.fill({log: c.log, out: false});
      if (this.headSub) this.headSub.textContent = 'typing…';
      if (this.chipBox && k !== 'self') this.chipBox.replaceChildren();
    }
    this.syncChats();
  },
  renderSideList(target, active, q, filter, onPick) {
    const query = (q || '').trim().toLowerCase();
    const rows = this.chatKeys().map(k => [k, this.chatMeta(k)]).filter(([, m]) => {
      if (filter === 'unread' && !(m.unread > 0)) return false;
      if (filter === 'groups' && !m.isGroup) return false;
      if (!query) return true;
      return m.name.toLowerCase().includes(query) || m.log.some(x => String(x[2] || '').toLowerCase().includes(query));
    });
    if (!rows.length) { target.replaceChildren(h_('p', {class: 'wa-empty-list'}, 'No chats match your search.')); return; }
    target.replaceChildren(...rows.map(([k, m]) => {
      const last = m.log.at(-1);
      const preview = m.typing ? 'typing…' : !last ? '' : last[2] === null ? 'This message was deleted' : String(last[2]).replace(/^#.*/, 'Photo');
      const time = last?.[1] || '';
      return h_('button', {class: 'wa-row' + (active === k ? ' on' : ''), on: () => onPick(k)},
        h_('div', {class: 'wa-av'}, this.waAvatar(m.name, 40), m.online ? h_('i', {class: 'wa-dot', 'aria-hidden': 'true'}) : null),
        h_('div', {class: 'wa-rm'},
          h_('div', {class: 'wa-rt'}, h_('b', {}, m.name), h_('small', {}, time)),
          h_('div', {class: 'wa-rb'},
            h_('span', {class: m.typing ? 'wa-typing' : ''}, last?.[0] === 'You' && !m.typing ? '✓✓ ' + preview : preview),
            m.unread > 0 ? h_('span', {class: 'badge'}, String(m.unread)) : null,
          ),
        ),
      );
    }));
  },
  syncChats() {
    // 1. Desktop 2-pane Xhatsapp
    const W = this.waDesk;
    if (W?.box) {
      this.renderSideList(W.sideList, W.active, W.query, W.filter, k => this.waSelect(k));
      const u = this.totalUnread();
      if (W.unreadEl) { W.unreadEl.textContent = u ? String(u) : ''; W.unreadEl.hidden = !u; }
      if (W.active) {
        const m = this.chatMeta(W.active);
        if (W.headSub) W.headSub.textContent = m.typing ? 'typing…' : m.status;
        if (W.log) this.fillInto(W.log, {log: m.log, out: W.active === 'group' && this.group().out}, W.active === 'group', W.foot);
        if (W.cardsBox) this.drawCardsInto(W.cardsBox, m);
        if (W.chipBox) this.drawChipsInto(W.chipBox, W.active, m);
      }
    }
    // 2. Phone Xhatsapp
    if (this.app === 'chats' && this.activeChat && this.log_) {
      const m = this.chatMeta(this.activeChat);
      if (this.headSub) this.headSub.textContent = m.typing ? 'typing…' : m.status;
      this.fillInto(this.log_, {log: m.log, out: this.activeChat === 'group' && this.group().out}, this.activeChat === 'group', this.foot);
      if (this.cardsBox) this.drawCardsInto(this.cardsBox, m);
      if (this.chipBox) this.drawChipsInto(this.chipBox, this.activeChat, m);
    }
  },
  /** Full 2-pane WhatsApp-style desktop app. */
  xhatsapp(box, openKey) {
    const W = this.waDesk = {box, active: openKey || 'pintu', query: '', filter: 'all', infoOpen: false};
    const unreadEl = W.unreadEl = h_('span', {class: 'badge wa-ub'});
    const search = h_('input', {placeholder: 'Search chats or messages…', 'aria-label': 'Search chats', autocomplete: 'off'});
    const filterRow = h_('div', {class: 'wa-filters'});
    const sideList = W.sideList = h_('div', {class: 'wa-list'});
    const main = W.main = h_('div', {class: 'wa-main'});
    const drawFilters = () => filterRow.replaceChildren(...[['all', 'All'], ['unread', 'Unread'], ['groups', 'Groups']].map(([id, label]) =>
      h_('button', {class: W.filter === id ? 'on' : '', on: () => { W.filter = id; drawFilters(); this.syncChats(); }}, label)
    ));
    search.oninput = () => { W.query = search.value; this.syncChats(); };
    drawFilters();
    const openPane = k => {
      W.active = k;
      W.infoOpen = false;
      const m = this.chatMeta(k);
      if (k !== 'group') m.unread = 0;
      const log = W.log = h_('div', {class: 'log'});
      const infoBar = h_('div', {class: 'wa-info', hidden: true},
        h_('b', {}, m.name),
        h_('p', {}, m.about || m.role || ''),
        h_('small', {}, m.status),
      );
      const hd = h_('header', {class: 'head'},
        h_('div', {class: 'wa-av'}, this.waAvatar(m.name, 36), m.online ? h_('i', {class: 'wa-dot', 'aria-hidden': 'true'}) : null),
        h_('div', {}, h_('b', {}, m.name), W.headSub = h_('small', {}, m.typing ? 'typing…' : m.status)),
        h_('button', {class: 'wa-ibtn', 'aria-label': 'Chat info', on: () => { W.infoOpen = !W.infoOpen; infoBar.hidden = !W.infoOpen; }}, icon('user', 18)),
      );
      W.cardsBox = h_('div', {class: 'x-cards'});
      W.chipBox = h_('div', {class: 'x-chips'});
      W.foot = null;
      if (m.canSend) {
        const inp = h_('input', {placeholder: `Message ${m.name}`, 'aria-label': `Message ${m.name}`, autocomplete: 'off', maxlength: 180});
        const form = h_('form', {class: 'x-bar'}, inp, h_('button', {type: 'submit', 'aria-label': 'Send'}, icon('send', 16)));
        form.onsubmit = e => { e.preventDefault(); const v = inp.value; inp.value = ''; this.sendChat(k, v); };
        main.replaceChildren(hd, infoBar, log, W.cardsBox, W.chipBox, form);
      } else {
        W.foot = h_('footer', {}, m.foot || '');
        main.replaceChildren(hd, infoBar, log, W.foot);
      }
      this.syncChats();
      log.scrollTop = 1e6;
    };
    this.waSelect = openPane;
    const side = h_('aside', {class: 'wa-side'},
      h_('header', {class: 'wa-top'}, this.waAvatar('You', 32), h_('b', {}, 'Xhatsapp'), unreadEl),
      h_('div', {class: 'wa-search'}, icon('search', 15), search),
      filterRow,
      sideList,
    );
    box.replaceChildren(h_('div', {class: 'wa-desk'}, side, main));
    openPane(W.active);
  },
  // The group: [who, when, what]; what null: deleted; what a word with # before it: a picture
  chatList(box) {
    const list = h_('div', {class: 'list'});
    this.renderSideList(list, null, '', 'all', k => this.talk(k, box));
    box.replaceChildren(this.head('Xhatsapp', () => this.leave()), list);
    this.log_ = null; this.activeChat = null; this.headSub = null; this.chipBox = null; this.cardsBox = null;
  },
  /** Other gossip on every visit, always the same end. */
  group() {
    if (this.chat) return this.chat; const pick = (a, n) => a.map(q => [random(), q]).sort((x, y) => x[0] - y[0]).slice(0, n).map(q => q[1]), day = [['Rupa', '09:41', 'Good morning all. Bus is late.'], ['Officer', '09:58', 'Whoever took my stapler.'], ['Mr. Saha', '10:12', 'Yearbook 2019 is overdue. Since 2019.'], ['Joy', '10:20', 'who’s bringing biscuits'], ['Mampi', '10:21', 'you ate them'], ['Dipu', '10:44', 'biometric machine rejected me 4 times. I am officially a ghost now'], ['Guard', '10:46', 'Who parked sideways behind the blue hatchback? Move it.'], ['Pintu', '10:52', 'Morning all, everything fine na? Anyone going for tea in ten mins?'], ['Rupa', '11:05', 'Please don’t write in the register after six.'], ['Assistant', '11:30', 'Meeting. Please be quiet on the second floor.'], ['Tuli', '12:10', 'coffee. anyone. please'], ['Joy', '12:18', 'samosa vs kachori: reply below (wrong answers removed)'], ['Officer', '12:31', 'The blue lamp is broken again. We need it.'], ['Bikram', '12:32', 'wrong group'], ['Officer', '12:32', null]], odd = [['Assistant', 'Yesterday', 'Measurements received. Jacket fits.'], ['Assistant', 'Yesterday', null], ['Officer', 'Yesterday', 'does he know?'], ['Joy', 'Yesterday', null], ['Mr. Saha', 'Yesterday', 'It was a good year. It’s always a good year.'], ['~ unknown', 'Yesterday', '03:03'], ['Guard', 'Yesterday', 'one came in, nobody went out'], ['Rupa', 'Yesterday', null]];
    return this.chat = {out: false, i: 0, t: 0, log: [['', 'Yesterday', 'Assistant changed the group’s picture'], ...pick(odd, 4), ['Assistant', 'Yesterday', '#frame'], ['Assistant', 'Yesterday', 'This year’s. One seat to go.'], ['Joy', 'Yesterday', null], ...pick(day, 6).sort((a, b) => a[1] < b[1] ? -1 : 1)], next: [[3.5, 'Officer 2', 'when is the ritual?'], [4.2, 'Officer 2', null, true], [2.4, 'Rupa', 'This is the big group!!'], [3, 'Rupa', null, true], [2.6, 'Bikram', 'they’re online'], [2.4, 'Bikram', null, true], [2.2, '', pick(['Assistant removed you', 'Officer removed you', 'Joy removed you', 'Rupa removed you'], 1)[0]]]};
  },
  chatting(dt) {
    // 1. Live 1-on-1 typing & replies
    if (this.chats) for (const [k, c] of Object.entries(this.chats)) {
      if (!c.pending) continue;
      if ((c.pending.t -= dt) <= 0) {
        const p = c.pending; c.pending = null; c.typing = false;
        if (p.cancel || (typeof Glass !== 'undefined' && Glass.dead)) { this.syncChats(); continue; }
        c.log.push([k === 'self' ? 'You' : c.name, this.nowTime(), p.text]);
        if (p.chips) c.chips = p.chips;
        const viewing = (this.waDesk && this.waDesk.active === k && !this.wins?.get('chats')?.away) || (this.app === 'chats' && this.activeChat === k);
        if (viewing) this.msgSound(true);
        else c.unread = (c.unread || 0) + 1;
        this.syncChats();
      }
    }
    // 2. Group script
    const g = this.chat; if (!g || g.out) return;
    const viewingGroup = (this.waDesk?.active === 'group' && !this.wins?.get('chats')?.away) || (this.app === 'chats' && this.activeChat === 'group');
    if (!viewingGroup) return;
    const n = g.next[g.i]; if (!n || (g.t += dt) < n[0]) return;
    g.t = 0; g.i++; const at = this.nowTime();
    if (n[3]) g.log.at(-1)[2] = null; else g.log.push([n[1], at, n[2]]);
    if (g.i === g.next.length) g.out = true;
    if (n[2] === 'when is the ritual?') Folk.know.add('four');
    this.syncChats();
  },
  drawCardsInto(el, c) {
    if (!el) return;
    if (!c?.cards?.length) { el.replaceChildren(); return; }
    el.replaceChildren(...c.cards.map(card => h_('button', {type: 'button', class: 'x-card', on: card.on}, h_('b', {}, card.title), h_('span', {}, card.sub))));
  },
  drawChipsInto(el, k, c) {
    if (!el) return;
    if (c?.storyChips?.length) {
      el.replaceChildren(...c.storyChips.map(ch => h_('button', {type: 'button', class: 'story', on: () => this.pickStory(k, ch.label, ch.on)}, ch.label)));
      return;
    }
    if (c?.typing) { el.replaceChildren(); return; }
    const night = typeof Trap !== 'undefined' && Trap.on && !Trap.plugged && k !== 'self' && c?.canSend;
    const list = night ? ['Where is my charger?', 'I’m locked inside', 'Please help'] : (c?.chips || []);
    el.replaceChildren(...list.map(txt => h_('button', {type: 'button', on: () => this.sendChat(k, txt)}, txt)));
  },
  showBigPhoto(key) {
    if (!this.apps || this.apps.hidden) return;
    this.apps.querySelector('.wa-pic-big')?.remove();
    const wrap = h_('div', {class: 'wa-pic-big', on: () => wrap.remove()},
      h_('button', {'aria-label': 'Close photo', on: e => { e.stopPropagation(); wrap.remove(); }}, icon('x', 18)),
      this.photo('big_' + key),
    );
    this.apps.append(wrap);
  },
  drawChips(k, c) { this.drawChipsInto(this.chipBox, k, c); },
  fillInto(e, g, isGroup, foot) {
    if (!e) return;
    e.replaceChildren(
      h_('p', {class: 'wa-date'}, 'Today'),
      ...g.log.map(([who, at, t]) => !who ? h_('p', {class: 'note'}, t) : h_('div', {class: who === 'You' ? 'mine' : ''}, who === 'You' ? null : h_('b', {style: `color:hsl(${who.length * 71 % 360} 45% 38%)`}, who), t === null ? h_('span', {class: 'gone'}, icon('ban', 14), 'This message was deleted') : /^#/.test(t) ? (() => { const pk = t.slice(1), el = this.photo(pk); el.onclick = () => this.showBigPhoto(pk); return el; })() : h_('span', {}, t), h_('small', {}, at, who === 'You' ? h_('i', {class: 'ticks'}, ' ✓✓') : null))),
    );
    if (isGroup && foot) foot.replaceChildren(g.out ? 'You can’t send messages to this group because you’re no longer a member.' : 'Only admins can send messages.');
    e.scrollTop = 1e6;
  },
  fill(g) { this.fillInto(this.log_, g, this.activeChat === 'group', this.foot); },
  talk(k, box) {
    const log = h_('div', {class: 'log'});
    this.activeChat = k; this.chipBox = null; this.cardsBox = null; this.foot = null;
    if (k === 'group') {
      const g = this.group(), hd = this.head('XIELIT Official Group', () => this.chatList(box), g.out ? '' : 'Assistant, Bikram, Boss, Joy, Mampi, Officer, Rupa, You');
      this.headSub = hd.querySelector('small');
      this.foot = h_('footer', {});
      box.replaceChildren(hd, log, this.foot);
      this.log_ = log; this.fill(g);
    } else {
      const c = this.ensureChats()[k]; c.unread = 0;
      const hd = this.head(c.name, () => this.chatList(box), c.typing ? 'typing…' : c.status);
      this.headSub = hd.querySelector('small');
      this.log_ = log;
      if (c.canSend) {
        this.cardsBox = h_('div', {class: 'x-cards'}); this.drawCardsInto(this.cardsBox, c);
        this.chipBox = h_('div', {class: 'x-chips'}); this.drawChipsInto(this.chipBox, k, c);
        const inp = h_('input', {placeholder: `Message ${c.name}`, 'aria-label': `Message ${c.name}`, autocomplete: 'off', maxlength: 160});
        const form = h_('form', {class: 'x-bar'}, inp, h_('button', {type: 'submit', 'aria-label': 'Send'}, icon('send', 16)));
        form.onsubmit = e => { e.preventDefault(); const v = inp.value; inp.value = ''; this.sendChat(k, v); };
        box.replaceChildren(hd, log, this.cardsBox, this.chipBox, form);
      } else {
        this.foot = h_('footer', {}, c.foot || '');
        box.replaceChildren(hd, log, this.foot);
      }
      this.fill({log: c.log, out: false});
    }
    log.scrollTop = 1e6;
  },
};
