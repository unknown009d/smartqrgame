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
    // Ensure Home screen app icons & SmartQrNav button fire reliably on coarse touchscreens
    const homeEl = document.getElementById('home');
    if (homeEl) {
      let hTap = null;
      homeEl.addEventListener('pointerdown', e => {
        const btn = e.target.closest('#icons button, #open');
        if (!btn || e.pointerType === 'mouse' || !document.body.classList.contains('raised')) return;
        hTap = {btn, id: e.pointerId, x: e.clientX, y: e.clientY};
      }, true);
      homeEl.addEventListener('pointerup', e => {
        if (!hTap || hTap.id !== e.pointerId) return;
        const t = hTap; hTap = null;
        if (hypot(e.clientX - t.x, e.clientY - t.y) <= 16) {
          e.preventDefault(); e.stopPropagation();
          t.btn.click();
        }
      }, true);
      homeEl.addEventListener('pointercancel', () => { hTap = null; }, true);
    }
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
    const pic = this.apps?.querySelector('.wa-pic-big'); if (pic) { pic.remove(); return true; }
    if (typeof Xocial !== 'undefined' && Xocial.shut?.()) return true;
    if (this.small) { this.small.back(); return true; }
    if (this.activeChat) { const box = this.apps?.querySelector('.body') || this.apps?.firstElementChild; if (box) this.chatList(box); else this.leave(); return true; }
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
// ${Eve.eveShort}: it turned red by itself on the second floor. There is no red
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
    'docker-compose.yml': `services:
  gitea:
    image: gitea/gitea:1.22
    ports: ["3000:3000", "2222:22"]
    restart: unless-stopped
    # Note: reset temporary onboarding passwords before external access

  smartqrnav-api:
    build: ./backend
    depends_on: [postgres]
    restart: unless-stopped

  smartqrnav-mailer:
    build: ./backend
    command: python -m app.mailer
    volumes: ["./.env:/app/.env:ro"]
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
    ['todo.txt', 'Today\n\n- lift: app should say the floor before the door opens\n- portfolio (pending since March)\n- ask Rupa for a new ID card (the photo in the old one is not me)\n- charger!!\n- who is sitting here at night? every morning the chair is warm'], ['minutes_27_12.txt', 'Present: all\nNot informed: the person we discussed\n\n1. The app is good. It will be a loss.\n2. Every year it is a loss.\n3. All agreed. Tea was served.\n\nI didn’t save this file. How is it in my computer?'],
    ['recording_0303.txt', '[automatic transcript, phone in drawer]\n\n03:03:01  (steps)\n03:03:07  (chair)\n03:03:09  VOICE: is this one sleeping?\n03:03:12  VOICE: this one never sleeps\n03:03:15  (typing)\n03:03:41  (the typing is my password)'], ['budget.xls', 'candles ............ 120\nrope ................ 80\nblue lamp ........... 45\nred lamp ............ 45\ngarland ............. 60\nframe, gold ........ 300\ntea, 30 cups ........ 95\n\nbooked under: staff welfare'],
    ['do_not_open.txt', 'You opened this last year also.\n\nYou don’t remember, na?'], ['letter_to_ma.txt', `Ma, everything is fine here. Work is good, and these days everybody is so nice to me. They even took my size for a new jacket.\n\nI’ll come home on the ${Eve.day}.`], ['names.txt', '2016  Partha\n2017  Suman\n2018  Rekha\n2019  Bijoy\n2020  (none, closed)\n2021  two, to make up for it\n2022  Kakoli\n2023  Tapan\n2024  Mitali\n2025  Sujit\n2026  '],
    ['wifi.txt', 'network: XIELIT_guest\npassword: ask Rupa. (she says tomorrow)\n\nnetwork: XIELIT_guest_2\nfirst seen: 03:03. No router here has this name. Full signal near the stairs.'], ['photo_of_the_year.webp', null],
  ],
  // ---- Pictures of the campus itself ----
  /** A place for a photo; the campus draws it as soon as there's a moment. */
  photo(k, badge) {
    const isGit = /^(big_)?pintu_git_(err|pushed)$/.test(k);
    const c = h_('canvas', {class: 'shot', width: /^(wall|big_)/.test(k) ? 1280 : 480, height: /^(wall|big_)/.test(k) ? 720 : 270, role: 'img', 'aria-label': {frame: 'A framed group photograph with an empty chair', corridor: 'A dark corridor, blurred', road: 'An empty road at night', gate: 'The gate of the campus', floor: 'A corridor at night', desk: 'Somebody at a desk, seen from behind', pintu_git_err: 'Terminal showing git commit failed with unstaged changes', pintu_git_pushed: 'Terminal showing git commit -m "<whatever i did>" pushed to main', big_pintu_git_err: 'Terminal showing git commit failed with unstaged changes', big_pintu_git_pushed: 'Terminal showing git commit -m "<whatever i did>" pushed to main'}[k] || ''}), box = h_('div', {class: 'pic'}, c, badge ? h_('em', {}, badge) : null);
    if (isGit) { const had = this.shots.get(k) || this.drawGitShot(k); this.shots.set(k, had); this.copy(had, c); return box; }
    const had = this.shots.get(k); if (had) this.copy(had, c); else this.wait.push([k, c]); return box;
  },
  /** Render Pintu's terminal screenshots directly to a crisp 1280×720 2D canvas. */
  drawGitShot(k) {
    const err = /err$/.test(k), W = 1280, H = 720;
    const c = h_('canvas', {width: W, height: H}), g = c.getContext('2d');
    g.fillStyle = '#0c0f14'; g.fillRect(0, 0, W, H);
    // Title bar
    g.fillStyle = '#1b1f27'; g.fillRect(0, 0, W, 46);
    g.fillStyle = '#2d333e'; g.fillRect(0, 45, W, 1);
    g.fillStyle = '#2b6cb0'; g.fillRect(18, 12, 24, 22);
    g.fillStyle = '#fff'; g.font = 'bold 13px Consolas, "JetBrains Mono", monospace'; g.fillText('>_', 22, 28);
    g.fillStyle = '#d1d5db'; g.font = '500 15px Hind, "Segoe UI", system-ui, sans-serif';
    g.fillText('Windows PowerShell — C:\\Users\\Pintu\\smartqrnav', 54, 28);
    g.fillStyle = '#9ca3af'; g.font = '400 16px "Segoe UI", system-ui, sans-serif';
    g.fillText('—', W - 118, 28); g.fillText('□', W - 76, 28); g.fillText('×', W - 36, 28);
    // Terminal text
    const mono = '500 19px "JetBrains Mono", Consolas, "Cascadia Mono", ui-monospace, monospace';
    g.font = mono; g.textBaseline = 'top';
    let y = 76; const x0 = 32, lh = 31;
    const line = (segs, gap = lh) => {
      let x = x0;
      for (const [text, color] of segs) {
        g.fillStyle = color || '#e2e8f0';
        g.fillText(text, x, y);
        x += g.measureText(text).width;
      }
      y += gap;
    };
    const prompt = (cmd) => line([['PS C:\\Users\\Pintu\\smartqrnav> ', '#7dd3a7'], [cmd, '#f8fafc']]);
    if (err) {
      line([['Windows PowerShell', '#cbd5e1']]);
      line([['Copyright (C) Microsoft Corporation. All rights reserved.', '#94a3b8']], 48);
      prompt('git commit -m "fixed backend"');
      line([['On branch main', '#e2e8f0']]);
      line([["Your branch is up to date with 'origin/main'.", '#e2e8f0']], 46);
      line([['Changes not staged for commit:', '#e2e8f0']]);
      line([['  (use "git add <file>..." to update what will be committed)', '#94a3b8']]);
      line([['  (use "git restore <file>..." to discard changes in working directory)', '#94a3b8']]);
      line([['        modified:   backend/app/services/routing.py', '#f87171']]);
      line([['        modified:   backend/app/api/routes.py', '#f87171']], 48);
      line([['no changes added to commit (use "git add" and/or "git commit -a")', '#fca5a5']], 52);
      prompt('');
      g.fillStyle = '#e2e8f0'; g.fillRect(x0 + g.measureText('PS C:\\Users\\Pintu\\smartqrnav> ').width, y - lh + 2, 11, 22);
    } else {
      prompt('git add .');
      line([["warning: in the working copy of 'backend/app/services/routing.py', LF will be replaced by CRLF", '#fbbf24']]);
      line([["warning: in the working copy of 'backend/app/api/routes.py', LF will be replaced by CRLF", '#fbbf24']], 46);
      prompt('git commit -m "<whatever i did>"');
      line([['[main 7a4c91e] ', '#4ade80'], ['<whatever i did>', '#f8fafc']]);
      line([[' 2 files changed, 14 insertions(+), 6 deletions(-)', '#cbd5e1']], 46);
      prompt('git push');
      line([['Enumerating objects: 11, done.', '#cbd5e1']]);
      line([['Counting objects: 100% (11/11), done.', '#cbd5e1']]);
      line([['Delta compression using up to 8 threads', '#cbd5e1']]);
      line([['Compressing objects: 100% (6/6), done.', '#cbd5e1']]);
      line([['Writing objects: 100% (6/6), 618 bytes | 618.00 KiB/s, done.', '#cbd5e1']]);
      line([['Total 6 (delta 4), reused 0 (delta 0), pack-reused 0', '#cbd5e1']]);
      line([['To https://git.xielitagt.in/pintu/smartqrnav.git', '#e2e8f0']]);
      line([['   0beafb3..7a4c91e  main -> main', '#4ade80']], 46);
      prompt('');
      g.fillStyle = '#e2e8f0'; g.fillRect(x0 + g.measureText('PS C:\\Users\\Pintu\\smartqrnav> ').width, y - lh + 2, 11, 22);
    }
    return c;
  },
  syncPintuGitCommit() { if (typeof Dev !== 'undefined') Dev.whatever(); },
  /** Eagerly queue a still capture (e.g. charger photo while Trap.plug is active). */
  prefetchShot(k) { if (!this.shots.has(k) && !this.wait.some(q => q[0] === k)) this.wait.push([k, h_('canvas', {width: 480, height: 270})]); },
  copy(from, c) { const s = max(c.width / from.width, c.height / from.height), w = from.width * s, h = from.height * s; c.getContext('2d').drawImage(from, (c.width - w) / 2, (c.height - h) / 2, w, h); },
  /** One look from x, v at height y, along h; [q.night]; [q.lamp]: with a light in the hand; [q.who]: draws whoever is there. */
  shoot(q, c) {
    const s = Own.scene, gl = s.gl, W = c.width, H = c.height, y = Own.ys[q.f || 0]; if (gl.canvas.width < W || gl.canvas.height < H) return false; const cam = Renderer.camera(q.x, q.y, q.v, q.h, q.p || 0, q.fov || 1.05, W / H, 0, 0, .1, 260), keep = [Haunt.give, s.ink, Sky.day]; cam.look = q.look ? q.look.slice() : s.sunAt.slice(); const lift = y;
    Haunt.give = (gl, u) => { for (const k of ['cut', 'fire', 'blue', 'red', 'her', 'guide']) if (u[k]) gl.uniform4f(u[k], 0, 0, 0, 0); if (u.dread) gl.uniform4f(u.dread, q.night ? .85 : 0, q.night ? .12 : 1, q.lamp || 0, 1); if (u.beam) { gl.uniform3fv(u.beam, cam.f); gl.uniform3fv(u.beamAt, [cam.eye[0], cam.eye[1] + lift, cam.eye[2]]); } }; s.ink = null; Sky.day = q.night ? Sky.made(-15, 300, 60) : Sky.made(30, 170, 660);
    try { s.draw(cam, W, H, {people: r => { r.rise = 0; q.who?.(r, y); r.rise = 0; }, hide: Haunt.person, codes: false, day: true, mist: q.night ? .02 : .005, lift}); } finally { [Haunt.give, s.ink, Sky.day] = keep; } const g = c.getContext('2d'); g.drawImage(gl.canvas, 0, gl.canvas.height - H, W, H, 0, 0, W, H);
    if (q.hud) q.hud(g, W, H);
    if (q.night) { g.save(); g.globalCompositeOperation = 'overlay'; g.globalAlpha = .34; g.drawImage(Cctv.grain, random() * 100, random() * 80, 256, 160, 0, 0, W, H); g.restore(); } return true;
  },
  HER: {hair: 'hers', skin: '#6d6257', c: '#6f6b62', wear: 'kurta', she: true, wide: .84}, YOU: Photos.YOU_LOOK,
  STILLS: {
    gate: () => ({x: 1, v: -79, y: 1.7, h: .16, fov: .95}), road: () => ({x: 24, v: -73.6, y: 1.6, h: -1.57, night: true, lamp: .9, who: (r, y) => Photos.figure(r, -2, 0, -77.4, Desk.HER, {h: 1.6})}), floor: () => ({f: 2, x: -9.6, v: 9.3, y: 1.7, h: 1.6, night: true, lamp: .8}),
    corridor: () => ({f: 2, x: -8.4, v: 9.2, y: 1.45, h: 1.52, p: .06, night: true, lamp: 1.1, who: (r, y) => Photos.figure(r, 5.2, y, 9.2, Desk.HER, {h: PI / 2})}), desk: () => Desk.behind(false),
    plug_day: () => (typeof Trap !== 'undefined' && Trap.plugShot?.(false)) || Desk.behind(false),
    plug_night: () => (typeof Trap !== 'undefined' && Trap.plugShot?.(true)) || {f: 2, x: -9.6, v: 9.3, y: 1.7, h: 1.6, night: true, lamp: .5},
    badminton: () => Desk.badmFrame(2.4, true),
    volleyball: () => Desk.volleyFrame(2.4, true),
    coffee: () => Desk.coffeeFrame(16.0, true),
    hradhe_room: () => Desk.hradheRoomFrame(2.2, true),
    hradhe_seminar: () => Desk.hradheSeminarFrame(2.2, true),
    hradhe_stage: () => Desk.hradheStageFrame(2.2, true),
  },
  behind(late) { const [x, v] = Lore.mine; return {x: x + .55, v: v + (v > 4.5 ? .85 : -.9), y: 2.35 + .45, h: atan2(-1.1, v > 4.5 ? -.9 : .9), p: .62, fov: 1.25, who: r => { Photos.figure(r, x, Own.place.ground(x + .9, v, .6), v, Desk.YOU, {h: -PI / 2, sit: true}); if (late) Photos.figure(r, x - 2.6, .45, v + (v > 4.5 ? -1.2 : 1.2), Photos.LEAD, {h: atan2(2.6, v > 4.5 ? 1.2 : -1.2)}); }}; },
  /** Called with every picture of the game, before it is drawn. */
  frame(dt) {
    if (!Own.scene) return; this.t += dt; if (this.on) { if (!this.runs()) this.close(); else this.sits(dt); } if (this.clock) { const d = Sky.date(), t = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; if (this.clock.textContent !== t) this.clock.textContent = t; } if (this.orb?.isConnected) this.spin();
    this.calls(dt); this.chatting(dt); const q = this.wait.shift(); if (q) { const [k, c] = q; let had = this.shots.get(k); if (!had) { if (/frame$/.test(k)) { had = Photos.paint(Photos.FROM + Photos.N - 1); } else { const spec = this.STILLS[k.replace('big_', '')]?.(); if (!spec) return; const big = /^(wall|big_)/.test(k) ? 8 / 3 : 1, z = big * min(1, Own.scene.gl.canvas.width / 480 / big, Own.scene.gl.canvas.height / 270 / big), s = h_('canvas', {width: 480 * z | 0, height: 270 * z | 0}); if (!this.shoot(spec, s)) { this.wait.push(q); return; } had = s; } this.shots.set(k, had); } this.copy(had, c); if (/frame$/.test(k)) c.classList.add('whole'); return; }
    const v = this.vid; if (!v) return; if (!v.c.isConnected) { this.vid = null; return; } if (!v.play) return; v.t += dt; if ((v.due -= dt) > 0) return; v.due = 1 / 18; const L = v.long; if (v.t >= L) { v.t = 0; v.play = v.k !== 'corridor'; if (!v.play) { v.box.classList.add('stopped'); v.playBtn?.setAttribute('aria-label', 'Play'); v.playBtn?.replaceChildren(icon('play', 16)); this.watched.add(v.k); return; } } this.fitVidCanvas(v.c, this.vidFs ? 960 : 640, this.vidFs ? 540 : 360); const s = this['clip_' + v.k](v.t, v); if (s) this.shoot(s, v.c); v.done.style.width = `${v.t / L * 100}%`; if (v.timeEl && !Web.VIDEOS[v.k].live) v.timeEl.textContent = `${v.fmtT(v.t)} / ${v.fmtT(L)}`; if (v.t > (v.k === 'road' ? 20 : L * .6)) this.watched.add(v.k); const w = (v.words || []).findLast(q => v.t > q[0]); v.sub.textContent = w && v.t < w[0] + 2.6 ? w[1] : '';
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
    const long = {corridor: 27, road: 36000, app: 34, badminton: 30, volleyball: 30, carrom: 31, coffee: 28, hradhe_room: 26, hradhe_seminar: 24, hradhe_stage: 28, live: 60}[k];
    const fmtT = s => { const h = floor(s / 3600), m = floor(s / 60) % 60, sec = floor(s % 60); return h ? `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}` : `${m}:${String(sec).padStart(2, '0')}`; };
    const c = h_('canvas', {width: 640, height: 360, role: 'img', 'aria-label': Web.VIDEOS[k].t}), done = h_('i'), sub = h_('p');
    const prog = h_('div', {class: 'p-prog'}, h_('div', {class: 'line'}, done));
    const playBtn = h_('button', {type: 'button', class: 'p-play', 'aria-label': 'Pause', title: 'Play / Pause (Space)'}, icon('pause', 16));
    const timeEl = h_('span', {class: 'p-time'}, Web.VIDEOS[k].live ? 'LIVE' : `0:00 / ${fmtT(long)}`);
    const fsBtn = h_('button', {type: 'button', class: 'fs-btn', 'aria-label': 'Fullscreen (F)', title: 'Fullscreen (F)'}, icon('full', 17));
    const bar = h_('div', {class: 'p-bar'}, prog, h_('div', {class: 'p-ctrl'}, playBtn, timeEl, fsBtn));
    const box = h_('div', {class: 'player'}, c, sub, Web.VIDEOS[k].live ? h_('em', {}, 'LIVE') : null, h_('span', {class: 'go'}, icon('play', 44)), bar);
    this.vid = {k, c, of, box, playBtn, timeEl, fsBtn, fmtT, t: 0, due: 0, play: true, long, done, sub, words: {corridor: [[1, 'Rana: Is it on?'], [4, 'Dipu: It’s only a corridor.'], [8, 'Rana: Then you go first.'], [13, 'Dipu: Did you leave that door open?'], [17, 'Rana: Which door?'], [20.4, 'Rana: …Dipu.'], [22.6, 'Dipu: Run. Run!']], app: [[1, '“Good morning! Where would you like to go?”'], [6, '“The gate is right in front of you.”'], [16, '“Keep to the left. The way is clear.”'], [28, '“Somebody is behind you.”']], badminton: [[0.4, 'Dipu: West court — quick look at how we play.'], [4.0, 'POV — tap Space for drops, hold for power clears, look up to lob.'], [8.5, 'High shuttle? Hit Left Click or F for the smash!'], [12.0, 'Wait for the gold ring and smash it down.'], [16.0, 'Wide drop? Sprint with Shift and hit Space to dive save!'], [20.2, 'Right Click or V spins the racket for quick tricks.'], [24.8, 'Walk to the sideline or press B to hand it over.']], volleyball: [[0.4, 'Dipu: North grass court — 3v3, fourth touch is a fault.'], [4.0, 'POV — tap Space to bump or set, hold for a deeper serve.'], [8.5, 'Set near the net? Left Click or F to jump spike!'], [12.0, 'Time it right on the ring — slam it past the block.'], [16.0, 'Spike coming wide? Sprint and hit Space to dive dig!'], [20.2, 'Right Click or V spins the ball before you serve.'], [24.8, 'Walk to the sideline or press B to sub out.']], carrom: [[0.4, 'Dipu: Board outside the hostel. Anybody can sit.'], [4.5, 'POV — A and D slide the striker, the mouse aims.'], [6.4, 'Hold Space: power goes up and down. Let go when you like it.'], [9.2, 'White twenty, black ten, queen fifty.'], [10.8, 'Piece hiding behind its friends? Press E and use the side.'], [16.5, 'Left Click or F for the power shot. Wait for the gold ring.'], [20.4, 'Rana: You broke it?'], [21.6, 'Dipu: I opened it.'], [22.8, 'Right Click or V spins the striker. Does nothing. Looks good.'], [26.8, 'B to get up. Wash your hands, it’s all powder.']], coffee: [[0.4, 'Tuli: Quick look at the bar upstairs — just grab what you need.'], [3.8, 'Pick a roast bag first: Xtarbuks, Xestle, or Xontinental.'], [6.4, 'Pour the beans into the grinder and hit start.'], [9.6, 'Take the portafilter, catch the grounds, and tamp it flat.'], [12.4, 'Lock it straight into the left group head.'], [15.4, 'Pick a cup — Espresso, Mug, or Takeaway — and pull the shot.'], [20.6, 'Grab the wand to froth with the xmul milk if you want it creamy.'], [24.8, 'Knock out the old puck after. Careful, the ceramic mugs break.']], hradhe_room: [[0.8, 'Hradhe: Mic check… one, two.'], [18.5, 'Hradhe: Hope you liked it!']], hradhe_seminar: [[0.8, 'Hradhe: Let me test this once…'], [18.0, 'Hradhe: Okay, sound is good.']], hradhe_stage: [[0.8, 'Host: Please welcome Hradhe!'], [18.5, 'Hradhe: Thank you everyone!']], live: [[9, '(somebody comes in)'], [40, '(nobody has gone out)']], road: []}[k]};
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
    const calm = Haunt.calm, run = max(0, t - 22.4), m = min(t, 20) * .52, k = calm ? 0 : run ? .16 : .028, wob = f => sin(t * f) + .5 * sin(t * f * 2.3 + 1), h = run ? 1.55 + min(1, run / .55) * 3.0 : 1.55 + (t > 13.4 && t < 16 ? .75 * sm(min(1, (t - 13.4) / .8)) * (1 - sm(cl((t - 15.2) / .8))) : 0), x = run ? .4 - max(0, run - .5) * 3 : -10 + m;
    return {f: 2, x: max(-12.5, x), v: 9.25 + .1 * sin(t * .8), y: 1.55 + k * .5 * wob(9), h: h + k * wob(4.1), p: .04 + k * wob(5.3) + (run ? .12 : 0), fov: 1.1, night: true, lamp: t > 19.2 && t < 19.7 ? .05 : 1.1, who: (r, y) => { if (t < 19.6 || run > .9) return; Photos.figure(r, t > 21.6 ? 3.6 : 6.1, y, 9.2, this.HER, {h: t > 21.3 ? -PI / 2 : PI / 2, lean: t > 21.6 ? .25 : 0}); }};
  },
  clip_road(t) { const near = [96, 60, 34, 17][min(3, floor((this.roads = (this.roads || 0) + cl(t - (this.roadT ?? t), 0, .2) * .075))) % 4]; this.roadT = t; return {x: 60, v: -80.9, y: 1.5, h: -1.47, p: .02, fov: .85, night: true, lamp: .75, who: r => { const p = Folk.ready ? [60 - near, -80.9 + near * .125] : null; if (p && !(t % 11 > 10.6)) Photos.figure(r, p[0], 0, p[1] - 3, this.HER, {h: PI / 2}); }}; },
  clip_app(t) { const k = min(1, t / 26), a = [[1.9, -69], [1.9, -59], [3.4, -52], [5.4, -40], [3.8, -29], [-2.2, -16], [0, -5]], i = min(a.length - 2, floor(k * (a.length - 1))), f = k * (a.length - 1) - i, x = mix(a[i][0], a[i + 1][0], f), v = mix(a[i][1], a[i + 1][1], f), b = a[min(a.length - 1, i + 1)], to = i < a.length - 2 ? a[i + 2] : [0, 6], h0 = atan2(b[0] - a[i][0], b[1] - a[i][1]), h1 = atan2(to[0] - b[0], to[1] - b[1]); return {x, v, y: 1.62 + .02 * abs(sin(t * 5)), h: h0 + ang(h1 - h0) * f * f, p: .03, fov: 1.1}; },
  clip_live(t) { return {...this.behind(t > 9), night: false}; },
  clip_badminton(t) { return this.badmFrame(t, false); },
  clip_volleyball(t) { return this.volleyFrame(t, false); },
  clip_coffee(t) { return this.coffeeFrame(t, false); },
  coffeeFrame(t, thumb = false) {
    const calm = typeof Haunt !== 'undefined' && Haunt.calm;
    const tuliLook = (typeof Folk !== 'undefined' && Folk.CAST?.find(p => p.id === 'Tuli')?.look) || {hair: 'long', skin: '#b87f52', c: '#6b4a8c', c2: '#d8c9e6', wear: 'kurta', she: true, wide: .86};
    const skin = colour(tuliLook.skin || '#b87f52'), sleeve = colour(tuliLook.c || '#6b4a8c');
    const phase = t < 3.4 ? -1 : t < 9.0 ? 0 : t < 14.8 ? 1 : t < 20.4 ? 2 : t < 25.0 ? 3 : 4;
    const labels = {'-1': 'Intro', 0: '1. POV · Beans & Grinder', 1: '2. POV · Dose, Tamp & Lock', 2: '3. Cup & Pour', 3: '4. POV · Milk, Steam & Latte Art', 4: 'Finished Cup'};
    // Smooth eased camera path: Intro (Tuli) -> POV Beans -> POV Portafilter/Tamp -> Tuli + Pour -> POV xmul/Steam/Art -> Outro (Tuli)
    const keys = [
      [0.0,  -18.92, 1.50, 11.08, -19.58, 1.24, 12.18],
      [2.8,  -19.25, 1.50, 11.24, -19.65, 1.20, 12.26],
      [4.0,  -20.46, 1.48, 11.82, -20.66, 1.04, 12.72],
      [8.6,  -20.40, 1.47, 11.84, -20.52, 1.04, 12.72],
      [9.6,  -19.86, 1.46, 11.80, -19.86, 1.02, 12.62],
      [14.3, -19.72, 1.44, 11.72, -19.68, 1.04, 12.56],
      [15.4, -19.12, 1.46, 11.34, -19.66, 1.08, 12.48],
      [20.0, -19.18, 1.45, 11.38, -19.62, 1.08, 12.48],
      [21.0, -19.16, 1.48, 11.70, -19.34, 1.02, 12.66],
      [24.9, -19.22, 1.46, 11.72, -19.44, 1.03, 12.60],
      [25.8, -18.95, 1.50, 11.16, -19.52, 1.20, 12.14],
      [28.0, -18.88, 1.52, 11.08, -19.52, 1.22, 12.10],
    ];
    let a = keys[0], b = keys.at(-1), u = 0;
    for (let i = 0; i < keys.length - 1; i++) {
      if (t >= keys[i][0] && t <= keys[i + 1][0]) {
        a = keys[i]; b = keys[i + 1];
        u = sm((t - a[0]) / max(.01, b[0] - a[0]));
        break;
      }
    }
    const cx = mix(a[1], b[1], u), cy = mix(a[2], b[2], u), cv = mix(a[3], b[3], u);
    const tx = mix(a[4], b[4], u), ty = mix(a[5], b[5], u), tv = mix(a[6], b[6], u);
    const dx = tx - cx, dv = tv - cv, dy = ty - cy, horiz = hypot(dx, dv) || 1;
    const camH = atan2(dx, dv);
    const camP = -atan2(dy, horiz); // positive = looking DOWN in Renderer.camera
    // Camera-local basis for crisp first-person POV hands/props inside the video!
    const cp = cos(camP), sp = sin(camP), ch = cos(camH), sh = sin(camH);
    const F = [sh * cp, -sp, ch * cp], R = [ch, 0, -sh], U = [sh * sp, cp, ch * sp];
    const gpx = -19.59, gpv = 12.56;
    const inPovBeans = t >= 3.6 && t < 8.8;
    const inPovPf = t >= 9.2 && t < 14.4;
    const inPovSteam = t >= 20.6 && t < 25.4;
    const outro = t >= 25.6;
    const showBody = (t < 3.4) || (t >= 15.0 && t < 20.4) || outro;
    const pfLocked = t >= 13.2;
    const mugPlaced = t >= 15.0;
    const pouring = t >= 15.4 && t < 20.4;
    const pouringMilk = t >= 20.8 && t < 22.3;
    const steaming = t >= 22.3 && t < 24.1;
    const pouringArt = t >= 24.1 && t < 25.3;
    return {
      f: 2, x: cx, v: cv, y: cy, h: camH, p: camP, fov: .88,
      who: (r, yBase) => {
        const by = yBase + .86, gl = r.gl, u_ = r.lit?.u;
        const eye = [cx, yBase + cy, cv];
        const pt = (lx, ly, lz) => [
          eye[0] + lx * R[0] + ly * U[0] + lz * F[0],
          eye[1] + lx * R[1] + ly * U[1] + lz * F[1],
          eye[2] + lx * R[2] + ly * U[2] + lz * F[2],
        ];
        const savedWisps = typeof Coffee !== 'undefined' ? Coffee.wisps.slice() : null;
        if (typeof Coffee !== 'undefined') Coffee.wisps.length = 0;
        const pushWisp = (wx, wy, wv, size, alpha, col, seed) => {
          if (typeof Coffee !== 'undefined' && !calm) Coffee.wisps.push({x: wx, y: wy, v: wv, size, alpha, col, seed});
        };
        // Three branded bean pouches (Xtarbuks, Xestle, Xontinental)
        for (const [id, bx, bv, col, acc] of [['xtarbuks', -21.02, 12.70, [.09, .36, .24], [.95, .95, .92]], ['xestle', -20.86, 12.74, [.62, .14, .13], [.90, .74, .34]], ['xontinental', -20.70, 12.70, [.30, .17, .10], [.86, .62, .20]]]) {
          r.cube(bx, by, bv, .105, .19, .062, PI, col);
          r.cube(bx, by + .19, bv, .108, .022, .026, PI, acc);
          if (typeof Coffee !== 'undefined' && Coffee.BEANS[id] && gl && u_ && r.quad) {
            const tex = Coffee.bagTex(Coffee.BEANS[id], gl);
            if (tex) {
              gl.bindTexture(gl.TEXTURE_2D, tex);
              gl.uniformMatrix4fv(u_.model, false, matrixOf(bx, by + .098, bv - .032, PI, 0, 0, [.092, .14, 1]));
              gl.uniform3f(u_.stretch, 1, 1, 1); gl.uniform4f(u_.paint, 0, 0, 0, 0);
              gl.bindVertexArray(r.quad.vao); gl.drawArrays(gl.TRIANGLES, 0, r.quad.n);
              gl.bindTexture(gl.TEXTURE_2D, r.sheet);
            }
          }
        }
        // Grinder fill with distinct oval beans, pouring beans & soft translucent roast haze wisps
        const gx = -20.44, gv = 12.76;
        const grinding = t >= 6.4 && t < 9.2;
        const pouringBeans = t >= 4.9 && t < 6.6;
        const gVib = (grinding && !calm) ? sin(t * 58) * .005 : 0;
        const bc = [.17, .085, .04], bc2 = [.26, .13, .06], crease = [.07, .035, .02];
        if (t >= 5.2 && t < 11.5) {
          const topY = by + .33;
          r.orb(gx + gVib, topY, gv + .01, .060, .022, bc);
          for (let i = 0; i < 7; i++) {
            const ang_ = i * 2.39996, rad = i === 0 ? 0 : .032;
            r.orb(gx + gVib + cos(ang_) * rad, topY + .016 + (i === 0 ? .01 : .004), gv + .01 + sin(ang_) * rad, .0115, .0065, i % 2 ? bc2 : bc, .0075, ang_ + .4);
          }
        }
        if (pouringBeans && !calm) {
          for (let i = 0; i < 7; i++) {
            const ph = (t * 3.8 + i * .143) % 1;
            r.orb(gx + sin(i * 2.7 + ph * 4) * .025, by + .56 - ph * .24, gv + .01 + cos(i * 3.1) * .018, .012, .0065, i % 2 ? bc2 : bc, .008, i * 1.1 + ph * 5);
          }
        }
        if (grinding && !calm) {
          r.cube(gx + gVib * 1.4, by + .01, gv - .01, .185, .21, .215, PI, [.18, .19, .21]);
          for (let i = 0; i < 5; i++) {
            const ph = (t * .85 + i * .20) % 1;
            pushWisp(gx + sin(t * 1.8 + i * 2.3) * (.018 + ph * .04), by + .20 + ph * .34, gv - .08 - ph * .06, .065 + ph * .14, sin(ph * PI) * .24, [.80, .74, .67], i * 1.7);
          }
        }
        // Tamping mat, tamper & counter portafilter (when not held in POV!)
        const mx = -20.14, mv = 12.66, tax = -20.02, tav = 12.62;
        r.cube(mx + .06, by, mv, .26, .008, .18, PI, [.11, .11, .13]);
        const tampDown = inPovPf && t >= 10.6 && t < 12.2;
        if (!tampDown) {
          r.bar([tax, by + .008, tav], [tax, by + .024, tav], .028, [.72, .74, .78], .028);
          r.bar([tax, by + .024, tav], [tax, by + .095, tav], .014, [.36, .20, .12], .022);
        }
        if (!pfLocked && !inPovPf) {
          r.bar([mx, by + .012, mv], [mx, by + .044, mv], .032, [.78, .80, .82], .037);
          r.bar([mx + .01, by + .028, mv - .005], [mx + .052, by + .027, mv - .028], .011, [.78, .80, .82], .010);
          r.bar([mx + .048, by + .027, mv - .026], [mx + .145, by + .020, mv - .095], .013, [.11, .11, .13], .016);
        } else if (pfLocked) {
          r.bar([gpx, by + .21, gpv], [gpx, by + .242, gpv], .038, [.78, .80, .82], .040);
          r.bar([gpx + .004, by + .22, gpv - .01], [gpx + .008, by + .215, gpv - .05], .011, [.78, .80, .82], .010);
          r.bar([gpx + .008, by + .215, gpv - .046], [gpx + .014, by + .202, gpv - .168], .013, [.11, .11, .13], .016);
        }
        // "xmul milk" blue-and-white carton matching the live counter
        if (typeof Coffee !== 'undefined' && Coffee.MILK_AT) {
          const [kmx, kmv] = Coffee.MILK_AT, mw = .088, md = .088, mh = .175;
          r.cube(kmx, by, kmv, mw, mh, md, 0, [.95, .96, .98]);
          r.put(Coffee.milkRoof(r), matrixOf(kmx, by, kmv, 0, 0, 0, [1, 1, 1]), [1, 1, 1], [.10, .54, .95]);
          r.cube(kmx, by + mh + .046, kmv, mw + .002, .016, .009, 0, [.09, .50, .91]);
          if (gl && u_ && r.quad) {
            const fTex = Coffee.milkTex(gl, false), sTex = Coffee.milkTex(gl, true);
            if (fTex) {
              gl.bindTexture(gl.TEXTURE_2D, fTex);
              gl.uniformMatrix4fv(u_.model, false, matrixOf(kmx, by + mh / 2, kmv - md / 2 - .0016, PI, 0, 0, [mw * .98, mh * .98, 1]));
              gl.uniform3f(u_.stretch, 1, 1, 1); gl.uniform4f(u_.paint, 0, 0, 0, 0);
              gl.bindVertexArray(r.quad.vao); gl.drawArrays(gl.TRIANGLES, 0, r.quad.n);
            }
            if (sTex) {
              gl.bindTexture(gl.TEXTURE_2D, sTex);
              for (const [ox, ang_] of [[mw / 2 + .0016, PI / 2], [-mw / 2 - .0016, -PI / 2]]) {
                gl.uniformMatrix4fv(u_.model, false, matrixOf(kmx + ox, by + mh / 2, kmv, ang_, 0, 0, [md * .98, mh * .98, 1]));
                gl.uniform3f(u_.stretch, 1, 1, 1); gl.uniform4f(u_.paint, 0, 0, 0, 0);
                gl.bindVertexArray(r.quad.vao); gl.drawArrays(gl.TRIANGLES, 0, r.quad.n);
              }
            }
            gl.bindTexture(gl.TEXTURE_2D, r.sheet);
          }
        }
        // Physical cups on rack (Espresso, Mug, Takeaway)
        for (const [id, cupX, cupV] of [['espresso', -19.16, 12.62], ['mug', -19.01, 12.62], ['takeaway', -18.86, 12.62]]) {
          if (mugPlaced && id === 'mug') continue;
          if (id === 'espresso') {
            r.bar([cupX, by, cupV], [cupX, by + .008, cupV], .044, [.92, .92, .90], .050);
            r.bar([cupX, by + .005, cupV], [cupX, by + .058, cupV], .024, [.96, .96, .94], .033);
          } else if (id === 'mug') {
            r.bar([cupX, by, cupV], [cupX, by + .095, cupV], .034, [.93, .91, .87], .039);
            r.bar([cupX, by + .035, cupV], [cupX, by + .055, cupV], .037, [.18, .20, .24], .038);
          } else {
            r.bar([cupX, by, cupV], [cupX, by + .112, cupV], .030, [.91, .87, .78], .041);
            r.bar([cupX, by + .032, cupV], [cupX, by + .078, cupV], .035, [.56, .35, .20], .038);
            r.bar([cupX, by + .110, cupV], [cupX, by + .124, cupV], .044, [.16, .14, .13], .042);
          }
        }
        // Placed mug under group head (hidden during outro when Tuli holds it!)
        if (mugPlaced && !outro) {
          const slide = sm((t - 15.0) / .5);
          const mx2 = mix(-19.01, gpx, slide), mv2 = mix(12.62, gpv - .01, slide), gy = mix(by, by + .102, slide);
          r.bar([mx2, gy + .004, mv2], [mx2, gy + .095, mv2], .032, [.93, .91, .87], .040);
          r.bar([mx2, gy + .035, mv2], [mx2, gy + .055, mv2], .036, [.18, .20, .24], .037);
          const fill = t < 15.4 ? 0 : cl((t - 15.4) / 5.0, .1, 1);
          if (fill > .03) {
            r.bar([mx2, gy + .012 + .079 * fill, mv2], [mx2, gy + .016 + .079 * fill, mv2], .032, t >= 22.8 ? [.78, .66, .52] : [.16, .08, .04], .034);
          }
          if (pouring) {
            for (const ox of [-.013, .013]) r.bar([gpx + ox, by + .210, mv2], [gpx + ox, by + .115, mv2], .0036, [.24, .11, .05], .0028);
          }
          if (fill > .1 && !calm) {
            for (let i = 0; i < 4; i++) {
              const ph = (t * .8 + i * .25) % 1;
              pushWisp(mx2 + sin(t * 1.6 + i * 2.1) * (.008 + ph * .025), gy + .10 + ph * .26, mv2, .05 + ph * .11, sin(ph * PI) * .22, [.95, .94, .92], i * 2.1);
            }
          }
        }
        // Milk pitcher on counter (hidden while held in POV steaming)
        const wx = -19.40, wv = 12.52;
        if (!inPovSteam) {
          r.bar([-19.32, by, 12.66], [-19.32, by + .10, 12.66], .038, [.74, .76, .80], .034);
        } else if (steaming && !calm) {
          for (let i = 0; i < 7; i++) {
            const ph = (t * 1.7 + i / 7) % 1;
            pushWisp(wx + sin(i * 2.1 + t * 2.8) * (.012 + ph * .045), by + .12 + ph * .28, wv - ph * .10, .062 + ph * .16, sin(ph * PI) * .32, [.96, .95, .93], i * 1.9 + 3.1);
          }
        }
        // ---- First-person POV hands & tools ----
        if (inPovBeans) {
          const tilt = sm((t - 4.7) / .5) * (1 - sm((t - 6.3) / .5));
          const cpos = pt(.10 - tilt * .06, -.10 + tilt * .08, .35 + tilt * .08);
          r.bar(pt(.28, -.28, .22), pt(.14 - tilt * .05, -.13 + tilt * .07, .33 + tilt * .07), .028, sleeve, .024);
          r.orb(...pt(.12 - tilt * .05, -.11 + tilt * .07, .34 + tilt * .07), .026, .024, skin, .026, camH);
          // Handleless dosing cup filled with distinct oval coffee beans
          const dTop = pt(.10 - tilt * .06, -.075 + tilt * .08, .35 + tilt * .08 + tilt * .03);
          r.bar(pt(.104 - tilt * .06, -.135 + tilt * .08, .345 + tilt * .08), dTop, .028, [.24, .25, .28], .040);
          r.bar(dTop, pt(.10 - tilt * .06, -.068 + tilt * .08, .35 + tilt * .08 + tilt * .032), .0415, [.86, .87, .89], .0415);
          r.bar(pt(.10 - tilt * .06, -.08 + tilt * .08, .35 + tilt * .08 + tilt * .028), pt(.10 - tilt * .06, -.072 + tilt * .08, .35 + tilt * .08 + tilt * .03), .035, crease, .035);
          for (let i = 0; i < 10; i++) {
            const ang_ = i * 2.39996, rad = i === 0 ? 0 : .022;
            const bp = pt(.10 - tilt * .06 + cos(ang_) * rad, -.069 + tilt * .08, .35 + tilt * .08 + tilt * .03 + sin(ang_) * rad);
            r.orb(...bp, .009, .006, i % 3 === 0 ? bc2 : bc, .0065, camH + ang_);
          }
        } else if (inPovPf) {
          const slide = sm((t - 12.2) / 1.0);
          const lx = .06 - slide * .04, ly = -.11 + slide * .06, lz = .34 + slide * .08;
          const bAt = (h, ox = 0, oz = 0) => pt(lx + ox, ly + h * .92 + oz * .38, lz - h * .38 + oz * .92);
          // Hand & kurta sleeve holding portafilter
          r.bar(pt(lx + .28, ly - .18, lz - .20), pt(lx + .13, ly - .07, lz - .10), .028, sleeve, .024);
          r.orb(...pt(lx + .13, ly - .07, lz - .095), .028, .024, skin, .026, camH);
          // Properly joined portafilter (basket + rim + ears + spout + solid ferrule + black grip)
          r.bar(bAt(-.026), bAt(-.012), .024, [.54, .57, .60], .0365);
          r.bar(bAt(-.012), bAt(.014), .0365, [.78, .80, .82], .0385);
          r.bar(bAt(.013), bAt(.021), .0425, [.88, .90, .92], .0425);
          r.bar(bAt(.012), bAt(.022), .0345, [.14, .12, .11], .0345);
          for (const s of [-1, 1]) r.bar(bAt(.013, s * .034, 0), bAt(.013, s * .051, 0), .0052, [.88, .90, .92], .0048);
          r.bar(bAt(-.025), bAt(-.036), .010, [.54, .57, .60], .0075);
          r.bar(pt(lx + .012, ly - .004, lz - .006), pt(lx + .056, ly - .022, lz - .030), .0115, [.78, .80, .82], .0105);
          r.bar(pt(lx + .052, ly - .020, lz - .028), pt(lx + .168, ly - .088, lz - .122), .013, [.10, .10, .12], .0175);
          // Grounds -> Tamp press -> Flat puck
          if (t >= 9.4) {
            const tamped = t >= 11.4;
            if (tamped) {
              r.bar(bAt(.012), bAt(.022), .034, bc, .0335);
            } else {
              r.bar(bAt(.012), bAt(.023), .034, bc, .032);
              r.bar(bAt(.022), bAt(.034), .028, bc2, .016);
            }
          }
          if (tampDown) {
            const press = calm ? .5 : max(0, sin((t - 10.6) * 2.8));
            const ty0 = .08 - press * .055;
            r.bar(pt(lx - .18, ly + .14 - press * .04, lz - .08), pt(lx, ly + ty0 + .065, lz - .015), .024, sleeve, .022);
            r.bar(bAt(ty0), bAt(ty0 + .016), .029, [.72, .74, .78], .029);
            r.bar(bAt(ty0 + .016), bAt(ty0 + .085), .014, [.36, .20, .12], .022);
          }
        } else if (inPovSteam) {
          if (pouringMilk) {
            // Tilt xmul carton and pour cold milk into the stainless pitcher on counter
            r.bar(pt(.28, -.20, .20), pt(.14, -.04, .31), .027, sleeve, .023);
            r.orb(...pt(.12, -.02, .33), .024, .022, skin, .024, camH);
            r.cube(...pt(.09, .01, .35), .082, .155, .082, camH, [.10, .54, .95]);
            r.bar([-19.32, by, 12.66], [-19.32, by + .10, 12.66], .038, [.74, .76, .80], .034);
            r.bar([-19.24, by + .26, 12.62], [-19.32, by + .08, 12.66], .0055, [.96, .95, .91], .0045);
          } else if (steaming) {
            // Hold stainless steel pitcher up beneath the steam wand
            const wob = calm ? 0 : sin(t * 14) * .004;
            r.bar(pt(.26, -.24, .22), pt(.10, -.09, .34), .027, sleeve, .023);
            r.orb(...pt(.08, -.08, .35), .025, .023, skin, .025, camH);
            r.bar(pt(.04 + wob, -.12, .37), pt(.04 + wob, -.03, .37), .038, [.74, .76, .80], .034);
            r.bar(pt(.04 + wob, -.036, .37), pt(.04 + wob, -.029, .37), .032, [.95, .94, .90], .032);
          } else if (pouringArt) {
            // Pour steamed frothy milk into the brewed mug showing white latte art circle/heart!
            r.bar(pt(.24, -.20, .20), pt(.08, -.05, .32), .027, sleeve, .023);
            r.orb(...pt(.06, -.03, .33), .024, .022, skin, .024, camH);
            r.bar(pt(.02, -.02, .36), pt(-.02, .05, .35), .036, [.74, .76, .80], .032);
            r.bar([gpx + .04, by + .28, gpv - .02], [gpx, by + .19, gpv - .01], .006, [.97, .95, .91], .0045);
            // White frothy circular art blooming on top of the mug
            r.bar([gpx, by + .194, gpv - .01], [gpx, by + .198, gpv - .01], .020, [.97, .95, .91], .020);
          }
        }
        // ---- Full-body Tuli presenting in Intro, Pour (reaching to button), and Outro (holding mug!) ----
        if (showBody) {
          let tx_ = -19.55, tv_ = 11.98, th_ = atan2(cx - tx_, cv - tv), arms;
          if (phase === -1) {
            // Intro: Tuli faces camera warmly, right hand waves/gestures toward the bar
            const wv = calm ? 0 : sin(t * 4.5) * .05;
            arms = s => s > 0
              ? [[.28, 1.32 + wv, .28], [.26, 1.14, .10]]
              : [[-.22, .98, .18], [-.25, 1.10, .06]];
          } else if (phase === 2) {
            // Pour: Tuli stands left of frame, reaching forward to press the espresso button
            tx_ = -20.14; tv_ = 12.06; th_ = atan2(gpx - tx_, gpv - tv);
            arms = s => s > 0
              ? [[.16, 1.10 + (calm ? 0 : sin(t * 2.2) * .02), .36], [.22, 1.12, .16]]
              : [[-.18, .98, .20], [-.24, 1.10, .06]];
          } else {
            // Outro: Tuli smiles & holds the finished steaming mug toward the camera!
            tx_ = -19.52; tv_ = 11.92; th_ = atan2(cx - tx_, cv - tv);
            arms = s => s > 0
              ? [[.12, 1.24, .34], [.22, 1.14, .14]]
              : [[-.20, .98, .18], [-.24, 1.10, .06]];
          }
          Photos.figure(r, tx_, yBase, tv_, tuliLook, {h: th_, arms, squint: phase === -1 || phase === 4});
          if (outro) {
            const sn = sin(th_), cs = cos(th_);
            const hx = tx_ + .12 * cs + .34 * sn, hy = yBase + 1.24, hv = tv_ - .12 * sn + .34 * cs;
            r.bar([hx, hy - .02, hv], [hx, hy + .075, hv], .032, [.93, .91, .87], .039);
            r.bar([hx, hy + .015, hv], [hx, hy + .035, hv], .036, [.18, .20, .24], .037);
            r.bar([hx, hy + .064, hv], [hx, hy + .070, hv], .032, [.78, .66, .52], .033);
            if (!calm) for (let i = 0; i < 3; i++) {
              const ph = (t * .8 + i * .33) % 1;
              pushWisp(hx + sin(t * 1.6 + i * 2) * .016, hy + .08 + ph * .22, hv, .048 + ph * .09, sin(ph * PI) * .20, [.95, .94, .92], i * 2.5);
            }
          }
        }
        if (typeof Coffee !== 'undefined') {
          Coffee.drawWisps(r);
          Coffee.wisps.length = 0;
          if (savedWisps) Coffee.wisps.push(...savedWisps);
        }
      },
      hud: thumb ? null : (g, W, H) => {
        if (!labels[phase]) return;
        g.save();
        g.fillStyle = 'rgba(28,18,12,0.74)';
        g.beginPath(); g.roundRect(W * .035, H * .045, W * .44, H * .082, 8); g.fill();
        g.fillStyle = '#f5dfb0'; g.font = `600 ${round(H * .034)}px "Segoe UI", system-ui, sans-serif`; g.textBaseline = 'middle';
        g.fillText(`EXECUTIVE BAR · ${labels[phase]}`, W * .055, H * .086);
        g.restore();
      },
    };
  },
  clip_hradhe_room(t) { return this.hradheRoomFrame(t, false); },
  clip_hradhe_seminar(t) { return this.hradheSeminarFrame(t, false); },
  clip_hradhe_stage(t) { return this.hradheStageFrame(t, false); },
  hradheLook() { return (typeof Folk !== 'undefined' && Folk.CAST?.find(p => p.id === 'Hradhe')?.look) || {hair: 'short', skin: '#b67d50', c: '#2e7d6e', wear: 'shirt', legs: '#2c4670', shoes: 'sport', tuck: true, roundGlasses: true, wide: 1.16, chubby: true, tall: -.35}; },
  drawMic(r, x, y, v, h, stand = false) {
    const sn = sin(h), cs = cos(h);
    if (stand) {
      r.bar([x, y, v], [x, y + 1.32, v], .012, [.16, .16, .18]);
      r.orb(x, y + .02, v, .14, .016, [.14, .14, .16], .14, h);
    }
    const hx = x + .08 * cs + .27 * sn, hy = y + 1.28, hv = v - .08 * sn + .27 * cs;
    r.bar([hx, hy - .08, hv], [hx, hy + .07, hv], .015, [.15, .15, .17]);
    r.orb(hx, hy + .095, hv, .026, .030, [.56, .58, .62], .026, h);
  },
  hradheRoomFrame(t) {
    const sway = sin(t * 2.3) * .26;
    const tx = 200, tv = 198.29, ty = 1.62;
    const px = 200, pv = 199.38;
    const micBob = sin(t * 2.3) * .025;
    const handX = -.20 + sin(t * 2.3) * .06;
    const handY = 1.06 + sin(t * 4.6) * .07;
    const mouth = .18 + .52 * abs(sin(t * 5.6)) * (.65 + .35 * sin(t * 1.7));
    return {
      f: 0, x: 200 + (Haunt.calm ? 0 : sin(t * .4) * .06), v: 200.85, y: 1.48, h: PI, p: .02, fov: .92, look: [200, 199],
      who: r => {
        // Plain warm cream home room backdrop (isolated away from campus buildings & shadow map edges)
        r.cube(tx, -.04, 199.7, 7.0, .08, 3.6, 0, [.80, .75, .68]);
        r.cube(tx, 0, 198.2, 7.0, 3.8, .12, 0, [.94, .90, .84]);
        r.cube(tx - 3.4, 0, 199.7, .12, 3.8, 3.6, 0, [.90, .86, .80]);
        r.cube(tx + 3.4, 0, 199.7, .12, 3.8, 3.6, 0, [.90, .86, .80]);
        r.cube(tx, 0, 198.27, 7.0, .10, .04, 0, [.42, .36, .30]);
        // Wall-mounted TV bezel + dark violet screen panel (1.76 x 0.90)
        r.cube(tx, ty - .52, tv, 1.90, 1.04, .06, 0, [.09, .09, .12]);
        r.cube(tx, ty - .45, tv + .035, 1.76, .90, .012, 0, [.13, .06, .24]);
        // Smoothly revolving violet/indigo/magenta screensaver strictly inside 1.76 x 0.90 bounds
        const glow = Offering.glow(r.gl, 'wax');
        const ang = t * 1.45;
        const orbs = [
          [.56, .24, 1.0, .13, [.62, .26, 1.18]],
          [.46, .20, -1.2, .11, [.86, .38, 1.12]],
          [.32, .16, 1.6, .095, [.42, .24, 1.16]],
        ];
        for (let i = 0; i < orbs.length; i++) {
          const [ax, ay, spd, rad, col] = orbs[i];
          for (let j = 0; j < 2; j++) {
            const a = ang * spd + i * 2.1 + j * PI;
            const rx = ax * cos(a);
            const ry = ay * sin(a * 1.3 + j * .7);
            r.orb(tx + rx, ty + ry, tv + .046 + i * .002, rad, rad * .82, col, .010, 0, glow);
          }
        }
        // Two smooth counter-rotating elliptical wave ribbons (well clear of the bezel)
        for (let k = 0; k < 2; k++) {
          const dir = k ? -1 : 1, ax = k ? .58 : .44, ay = k ? .22 : .18, n = 16;
          for (let i = 0; i < n; i++) {
            const a0 = ang * .85 * dir + i * (PI * 2 / n) + k * .5;
            const a1 = a0 + (PI * 2 / n) * .96;
            r.bar([tx + cos(a0) * ax, ty + sin(a0) * ay, tv + .044 + k * .003], [tx + cos(a1) * ax, ty + sin(a1) * ay, tv + .044 + k * .003], k ? .012 : .009, k ? [.74, .42, 1.24] : [.56, .28, 1.12], k ? .012 : .009, glow);
          }
        }
        // Hradhe singing actively with smooth sway, shoulder groove, and animated left hand
        const arms = s => s > 0 ? [[.08, 1.26 + micBob, .26], [.24, 1.10, .10]] : [[handX, handY, .26], [-.25, 1.12, .06]];
        Photos.figure(r, px, 0, pv, this.hradheLook(), {h: 0, face: sway, lean: .03 + sin(t * 2.3) * .035, squint: true, mouth, arms});
        this.drawMic(r, px, micBob, pv, 0, false);
      },
      hud: null,
    };
  },
  hradheSeminarFrame(t) {
    const sway = sin(t * 2.2) * .22;
    const px = -8.35, pv = 14.75;
    const mouth = .20 + .48 * abs(sin(t * 5.2));
    return {
      f: 2, x: -4.95, v: 14.75 + (Haunt.calm ? 0 : sin(t * .35) * .22), y: 1.56, h: -PI / 2, p: .02, fov: .96,
      who: (r, yBase) => {
        const y = yBase + .18;
        const arms = s => s > 0 ? [[.08, 1.26 + sin(t * 2.2) * .02, .27], [.24, 1.10, .11]] : [[-.22 + sin(t * 2.2) * .05, 1.05 + sin(t * 4.4) * .06, .24], [-.26, 1.14, .06]];
        Photos.figure(r, px, y, pv, this.hradheLook(), {h: PI / 2, face: sway, lean: .02 + sin(t * 2.2) * .03, squint: true, mouth, arms});
        this.drawMic(r, px, y, pv, PI / 2, true);
      },
      hud: null,
    };
  },
  hradheStageFrame(t) {
    const sway = sin(t * 2.3) * .24;
    const sx = 8.0, sv = -38.0;
    const mouth = .24 + .46 * abs(sin(t * 5.6));
    return {
      x: sx + (Haunt.calm ? 0 : sin(t * .5) * .35), v: sv - 4.4, y: 1.55, h: 0, p: -.08, fov: .98, night: true, lamp: .95, look: [sx, sv],
      who: r => {
        const glow = Offering.glow(r.gl, 'wax');
        // Simple outdoor wooden stage deck + glowing backdrop lights
        r.cube(sx, 0, sv, 5.4, .42, 3.2, 0, [.24, .16, .11]);
        r.cube(sx, .42, sv + 1.52, 5.2, 2.5, .10, 0, [.16, .12, .24]);
        for (let i = -2; i <= 2; i++) {
          const lx = sx + i * 1.05;
          const col = i % 2 ? [1.25, .72, .30] : [.78, .44, 1.32];
          r.orb(lx, 2.68, sv + 1.40, .14, .14, col, .14, 0, glow);
        }
        const arms = s => s > 0 ? [[.08, 1.26 + sin(t * 2.3) * .02, .27], [.24, 1.10, .10]] : [[-.24 + sin(t * 2.3) * .06, 1.12 + sin(t * 4.6) * .06, .25], [-.25, 1.15, .04]];
        Photos.figure(r, sx, .42, sv, this.hradheLook(), {h: PI, face: sway, lean: .03 + sin(t * 2.3) * .03, squint: true, mouth, arms});
        this.drawMic(r, sx, .42, sv, PI, true);
        // Cheering crowd silhouettes in front of stage
        for (const [dx, dv, k] of [[-1.6, -2.5, 0], [-.7, -2.8, 1], [.3, -2.6, 2], [1.4, -2.7, 3]]) {
          const bob = max(0, sin(t * 4.5 + k)) * .06;
          Photos.figure(r, sx + dx, bob, sv + dv, {hair: 'short', skin: '#2a2220', c: '#1f232b', wear: 'shirt', legs: '#181b22', tall: .35 + (k % 2) * .25}, {h: 0});
        }
      },
      hud: null,
    };
  },
  volleyFrame(t, thumb = false) {
    const calm = typeof Haunt !== 'undefined' && Haunt.calm;
    const dipuLook = {hair: 'short', skin: '#b4784a', c: '#2e6a7c', wear: 'shirt', legs: '#2b3242', tall: .55};
    const stuLook = {hair: 'curly', skin: '#c18556', c: '#b84b36', wear: 'shirt', legs: '#26303d', tall: .5};
    const oppLook = {hair: 'short', skin: '#aa7046', c: '#e0b040', wear: 'shirt', legs: '#2b3242', tall: .5};
    const skin = colour('#b4784a'), sleeve = colour('#2e6a7c');
    // Hard cuts with J-cut (spike sub leads 0.7s before cut at 9.2s) & L-cut (dive sub trails past cut at 19.6s)
    const shot = t < 4.0 ? 0 : t < 9.2 ? 1 : t < 15.2 ? 2 : t < 19.6 ? 3 : t < 24.4 ? 4 : 5;
    const phase = shot <= 1 ? 0 : shot === 2 ? 1 : shot === 3 ? 2 : 3;
    const isPov = shot === 1 || shot === 3 || shot === 4;
    let cam = {x: -25.8, v: 14.5, y: 2.05, h: -PI / 2, p: .02, fov: 1.04};
    let mPos = [-31.2, 14.5, -PI / 2, 0, 0], oPos = [-36.6, 14.5, PI / 2, 0, 0];
    let ball = [-33.5, 2.8, 14.5], blazing = false, slowOn = false, qteU = -1, qteHit = false, powerVal = 0, bank = 0;

    if (shot === 0) {
      // Wide sideline intro cut
      const k = (t / 4.0) % 1;
      ball = [mix(-31.2, -36.5, k), 1.5 + 4 * k * (1 - k) * 2.2, 14.5];
      mPos = [-31.2, 14.5, -PI / 2, k < .2 ? 1 - k / .2 : 0, 0];
      oPos = [-36.6, 14.5, PI / 2, k > .8 ? sm((k - .8) / .2) : 0, 0];
      cam = {x: -25.6, v: 18.6, y: 1.95, h: atan2(-33.5 + 25.6, 14.5 - 18.6), p: .04, fov: 1.04};
    } else if (shot === 1) {
      // HARD CUT -> First-person POV bump & set
      const u = (t - 4.0) / 5.2;
      const k = (u * 1.5) % 1.0, goingW = floor(u * 1.5) % 2 === 0;
      ball = [goingW ? mix(-30.6, -36.5, k) : mix(-36.5, -30.6, k), mix(1.38, 1.65, k) + 4 * k * (1 - k) * 2.1, 14.5 + sin(k * PI) * .35];
      powerVal = goingW ? cl(sin(k * PI), 0, .82) : 0;
      oPos = [-36.6, 14.5, PI / 2, goingW && k > .78 ? sm((k - .78) / .22) : 0, 0];
      cam = {x: -29.8, v: 14.5, y: 1.56, h: -PI / 2, p: -.06 - sin(k * PI) * .08, fov: 1.06};
    } else if (shot === 2) {
      // HARD CUT -> Dramatic low-angle net cam (Jump Spike & Block QTE)
      const u = (t - 9.2) / 6.0;
      slowOn = u > .20 && u < .56;
      if (u < .55) {
        const k = cl(u / .55);
        ball = [mix(-31.4, -32.2, k), 1.9 + 4 * k * (1 - k) * 1.9, 14.5];
        mPos = [-31.6, 14.5, -PI / 2, u > .42 ? 1 : 0, u > .32 ? sm((u - .32) / .2) * .68 : 0];
        qteU = slowOn ? cl((u - .20) / .34) : -1;
        qteHit = u > .50;
      } else {
        const k = cl((u - .55) / .28);
        ball = [mix(-32.2, -37.2, k), mix(2.7, .18, k * k), 14.5 + k * .65];
        blazing = true;
        mPos = [-31.6, 14.5, -PI / 2, max(0, 1 - (u - .55) * 4), max(0, (1 - k) * .68)];
      }
      cam = {x: -32.8, v: 17.8, y: 1.12, h: atan2(-33.2 + 32.8, 14.5 - 17.8), p: -.26, fov: slowOn ? 1.14 : 1.00};
    } else if (shot === 3) {
      // HARD CUT -> First-person POV dive dig dropping laterally to the grass!
      const u = (t - 15.2) / 4.4;
      slowOn = u > .22 && u < .52;
      const diveK = u < .24 ? 0 : u < .58 ? sin(((u - .24) / .34) * PI * .85) : max(0, 1 - (u - .58) / .34) * .45;
      bank = calm ? 0 : diveK * .20;
      ball = u < .46
        ? [mix(-36.4, -30.3, u / .46), mix(2.1, 1.15, (u / .46) ** 1.3), mix(13.8, 15.6, u / .46)]
        : [mix(-30.3, -32.6, (u - .46) / .54), mix(1.15, 3.4, sin(((u - .46) / .54) * PI)), mix(15.6, 14.5, (u - .46) / .54)];
      cam = {x: -29.8, v: mix(14.5, 15.8, diveK), y: mix(1.54, .92, diveK), h: -PI / 2 - .08, p: -.02, fov: slowOn ? 1.14 : 1.05};
    } else if (shot === 4) {
      // HARD CUT -> Close POV spin & toss before serve
      const u = (t - 19.6) / 4.8;
      cam = {x: -29.6, v: 14.5, y: 1.54, h: -PI / 2, p: .18, fov: .96};
      ball = [-30.02, 1.38 + abs(sin(u * PI * 4)) * .16, 14.5];
    } else {
      // HARD CUT -> Sideline wide outro
      const u = (t - 24.4) / 5.6;
      const k = (u * 1.5) % 1.0;
      ball = [mix(-36.4, -30.8, k), 1.45 + 4 * k * (1 - k) * 2.0, 14.5];
      oPos = [-36.6, 14.5, PI / 2, k < .2 ? 1 : 0, 0];
      cam = {x: -25.4, v: 11.2, y: 2.05, h: atan2(-33.5 + 25.4, 14.5 - 11.2), p: .03, fov: 1.02};
    }

    const cp = cos(cam.p), sp = sin(cam.p), ch = cos(cam.h), sh = sin(cam.h);
    const F = [sh * cp, -sp, ch * cp], R = [ch, 0, -sh], U = [sh * sp, cp, ch * sp];
    const pt = (lx, ly, lz) => [cam.x + lx * R[0] + ly * U[0] + lz * F[0], cam.y + lx * R[1] + ly * U[1] + lz * F[1], cam.v + lx * R[2] + ly * U[2] + lz * F[2]];

    return {
      ...cam,
      who: r => {
        const armsM = s => [[.16 * s, 1.2 + .55 * mPos[3], .32], [.25 * s, 1.1, .10]];
        const armsO = s => [[.16 * s, 1.2 + .55 * oPos[3], .32], [.25 * s, 1.1, .10]];
        if (!isPov) Photos.figure(r, mPos[0], mPos[4], mPos[1], dipuLook, {h: mPos[2], arms: armsM, lean: 0});
        Photos.figure(r, oPos[0], oPos[4], oPos[1], oppLook, {h: oPos[2], arms: armsO});
        Photos.figure(r, -31.8, 0, 12.6, stuLook, {h: -PI / 2});
        if (isPov) {
          const swing = shot === 1 ? max(0, sin((t - 4.0) * 2.2)) * .09 : shot === 3 ? .08 : .03 * sin(t * 6);
          for (const s of [-1, 1]) {
            r.bar(pt(s * .28, -.32, .16), pt(s * .07, -.16 + swing, .38), .030, sleeve, .025);
            r.orb(...pt(s * .055, -.145 + swing, .40), .028, .024, skin, .028, cam.h);
          }
          if (shot === 4) {
            const vb = pt(0, -.09 + abs(sin((t - 19.6) * PI * 2)) * .07, .40);
            if (typeof Volleyball !== 'undefined' && Volleyball.drawBall) Volleyball.drawBall(r, vb[0], vb[1], vb[2], t * 8, false);
            else r.orb(vb[0], vb[1], vb[2], .105, .105, [.97, .96, .90], .105, 0);
          }
        }
        if (shot !== 4) {
          if (typeof Volleyball !== 'undefined' && Volleyball.drawBall) Volleyball.drawBall(r, ball[0], ball[1], ball[2], t * 5, blazing);
          else r.orb(ball[0], ball[1], ball[2], .112, .112, [.97, .96, .90], .112, 0);
          r.orb(ball[0], .03, ball[2], .14, .008, [.09, .08, .07], .14, 0);
        }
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
        pill((isPov ? 'POV · ' : '') + titles[phase], W * .04, H * .05, 'rgba(18,26,30,0.82)', '#fff5df', '#e8b63a');
        pill(hints[phase], W * .04, H * .15, 'rgba(246,239,226,0.92)', '#1b282c', '#1b282c');
        if (shot === 1 && powerVal > .05) {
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
    const calm = typeof Haunt !== 'undefined' && Haunt.calm;
    const dipuLook = {hair: 'short', skin: '#9c6238', c: '#d8a62c', wear: 'shirt', legs: '#23304a', tall: .8};
    const stuLook = {hair: 'curly', skin: '#b4784a', c: '#2e6a7c', wear: 'shirt', legs: '#2b3242', tall: .55};
    const skin = colour('#b4784a'), sleeve = colour('#2e6a7c');
    // Hard cuts with J-cut (smash sub leads 0.7s before cut at 9.2s) & L-cut (dive sub trails past cut at 19.6s)
    const shot = t < 4.0 ? 0 : t < 9.2 ? 1 : t < 15.2 ? 2 : t < 19.6 ? 3 : t < 24.4 ? 4 : 5;
    const phase = shot <= 1 ? 0 : shot === 2 ? 1 : shot === 3 ? 2 : 3;
    const isPov = shot === 1 || shot === 3 || shot === 4;
    let cam = {x: -26.2, v: 4.2, y: 1.75, h: -PI / 2, p: .04, fov: 1.02};
    let dPos = [-36.9, 4.2, PI / 2, 0], sPos = [-29.6, 4.2, -PI / 2, 0];
    let shut = [-33.5, 2.2, 4.2], trailCol = [.96, .95, .90], trailPts = [];
    let slowOn = false, qteU = -1, qteHit = false, powerVal = 0, bank = 0, trickSpin = 0;

    if (shot === 0) {
      // Wide sideline intro cut
      const k = (t / 4.0) % 1;
      shut = [mix(-29.7, -36.8, k), 1.35 + 4 * k * (1 - k) * 2.4, 4.2];
      dPos = [-36.9, 4.2, PI / 2, k > .8 ? sm((k - .8) / .2) : 0];
      sPos = [-29.6, 4.2, -PI / 2, k < .2 ? 1 - k / .2 : 0];
      cam = {x: -26.2, v: 8.6, y: 1.88, h: atan2(-33.5 + 26.2, 4.2 - 8.6), p: .05, fov: 1.04};
    } else if (shot === 1) {
      // HARD CUT -> First-person POV rally holding badminton racket!
      const u = (t - 4.0) / 5.2;
      const k = (u * 1.5) % 1.0, goingW = floor(u * 1.5) % 2 === 0;
      const sx = goingW ? mix(-30.0, -36.8, k) : mix(-36.8, -30.0, k);
      const peak = goingW ? 3.9 : 2.9;
      shut = [sx, mix(1.30, 1.40, k) + 4 * k * (1 - k) * (peak - 1.3), 4.2 + sin(k * PI) * (goingW ? .35 : -.25)];
      dPos = [-36.9, 4.2 + sin(u * PI * 2) * .25, PI / 2, goingW && k > .78 ? sm((k - .78) / .22) : 0];
      powerVal = goingW ? cl(k < .3 ? 0 : (1 - k) * 1.4, 0, .92) : cl(sin(k * PI), 0, .85);
      cam = {x: -29.4, v: 4.2, y: 1.58, h: -PI / 2, p: -.05 - sin(k * PI) * .09, fov: 1.05};
    } else if (shot === 2) {
      // HARD CUT -> Dramatic low-angle net cam (Slow-Mo Smash QTE)
      const u = (t - 9.2) / 6.0;
      slowOn = u > .20 && u < .56;
      if (u < .55) {
        const k = cl(u / .55);
        shut = [mix(-36.6, -29.8, k), 1.65 + 4 * k * (1 - k) * 2.1, 4.1];
        dPos = [-36.9, 4.1, PI / 2, k < .18 ? 1 - k / .18 : 0];
        sPos = [-29.6, 4.1, -PI / 2, u > .44 ? sm((u - .44) / .11) : 0];
        qteU = slowOn ? cl((u - .20) / .34) : -1;
        qteHit = u > .50;
      } else {
        const k = cl((u - .55) / .28);
        shut = [mix(-29.8, -37.2, k), mix(2.35, .18, k * k), 4.1 + k * .6];
        trailCol = [1.0, .86, .34];
        for (let i = 1; i <= 5; i++) {
          const kk = max(0, k - i * .06);
          trailPts.push([mix(-29.8, -37.2, kk), mix(2.35, .18, kk * kk), 4.1 + kk * .6]);
        }
        dPos = [-36.9, 4.1, PI / 2, 0];
        sPos = [-29.6, 4.1, -PI / 2, max(0, 1 - (u - .55) * 4)];
      }
      cam = {x: -33.2, v: 7.4, y: 1.05, h: atan2(-33.5 + 33.2, 4.1 - 7.4), p: -.26, fov: slowOn ? 1.15 : 1.00};
    } else if (shot === 3) {
      // HARD CUT -> First-person POV dive save dropping toward the court floor!
      const u = (t - 15.2) / 4.4;
      slowOn = u > .22 && u < .52;
      const diveK = u < .24 ? 0 : u < .58 ? sin(((u - .24) / .34) * PI * .85) : max(0, 1 - (u - .58) / .34) * .45;
      bank = calm ? 0 : diveK * .22;
      shut = u < .46
        ? [mix(-36.5, -30.2, u / .46), mix(1.4, .95, (u / .46) ** 1.3), mix(3.6, 5.8, u / .46)]
        : [mix(-30.2, -36.4, (u - .46) / .54), mix(.95, 3.5, sin(((u - .46) / .54) * PI)), mix(5.8, 4.0, (u - .46) / .54)];
      dPos = [-36.8, 3.6, PI / 2, u < .18 ? 1 - u / .18 : 0];
      cam = {x: -29.5, v: mix(4.2, 5.6, diveK), y: mix(1.54, .88, diveK), h: -PI / 2 - .10, p: .02, fov: slowOn ? 1.14 : 1.05};
    } else if (shot === 4) {
      // HARD CUT -> Tight POV racket trick bounces
      const u = (t - 19.6) / 4.8;
      trickSpin = u * PI * 6;
      cam = {x: -29.4, v: 4.2, y: 1.56, h: -PI / 2, p: .20, fov: .96};
      shut = [-29.88, 1.38 + abs(sin(u * PI * 5)) * .22, 4.2];
    } else {
      // HARD CUT -> Wide court pullout outro
      const u = (t - 24.4) / 5.6;
      const k = (u * 1.5) % 1.0;
      shut = [mix(-36.8, -29.8, k), 1.4 + 4 * k * (1 - k) * 2.2, 4.2];
      dPos = [-36.8, 4.2, PI / 2, k < .2 ? 1 : 0];
      sPos = [-29.6, 4.2, -PI / 2, 0];
      cam = {x: -25.4, v: .8, y: 1.88, h: atan2(-33.5 + 25.4, 4.2 - .8), p: .04, fov: 1.02};
    }

    const cp = cos(cam.p), sp = sin(cam.p), ch = cos(cam.h), sh = sin(cam.h);
    const F = [sh * cp, -sp, ch * cp], R = [ch, 0, -sh], U = [sh * sp, cp, ch * sp];
    const pt = (lx, ly, lz) => [cam.x + lx * R[0] + ly * U[0] + lz * F[0], cam.y + lx * R[1] + ly * U[1] + lz * F[1], cam.v + lx * R[2] + ly * U[2] + lz * F[2]];

    return {
      ...cam,
      who: r => {
        if (typeof Badminton !== 'undefined') Badminton.buildRacketMeshes(r);
        const dp = {x: dPos[0], y: 0, v: dPos[1], h: dPos[2], swing: dPos[3], go: 0, gait: t * 2};
        const sp_ = {x: sPos[0], y: 0, v: sPos[1], h: sPos[2], swing: sPos[3], go: 0, gait: t * 2, lean: bank * .9};
        const armsD = s => s > 0 ? [[.18, 1.02 + .78 * dp.swing, .32 + .12 * sin(dp.swing * PI)], [.26, 1.14, .08]] : null;
        const armsS = s => s > 0 ? [[.18, 1.02 + .78 * sp_.swing, .32 + .12 * sin(sp_.swing * PI)], [.26, 1.14, .08]] : null;
        Photos.figure(r, dp.x, dp.y, dp.v, dipuLook, {h: dp.h, arms: armsD});
        if (!isPov) Photos.figure(r, sp_.x, sp_.y, sp_.v, stuLook, {h: sp_.h, arms: armsS, lean: 0});
        if (typeof Badminton !== 'undefined') {
          Badminton.drawRacket(r, dp, false);
          if (!isPov) Badminton.drawRacket(r, sp_, false);
        }
        // First-person POV right hand + badminton racket!
        if (isPov) {
          const sw = shot === 1 ? sin((t - 4.0) * 3.1) * .16 : shot === 4 ? sin(trickSpin) * .28 : .18;
          const hand = pt(.16 - sw * .15, -.14 + abs(sw) * .08, .30);
          r.bar(pt(.32, -.30, .18), hand, .026, sleeve, .022);
          r.orb(...hand, .024, .022, skin, .024, cam.h);
          const shaftTip = pt(.12 + sw * .25, -.02 + (shot === 4 ? -.06 : .06), .58);
          const headCtr = pt(.11 + sw * .30, .01 + (shot === 4 ? -.07 : .09), .68);
          r.bar(hand, shaftTip, .0055, [.20, .22, .25], .0045);
          r.orb(...headCtr, .072, .008, [.92, .28, .22], .095, cam.h + sw * .5);
          r.orb(...headCtr, .058, .009, [.94, .95, .96], .080, cam.h + sw * .5);
        }
        // Shuttlecock + trail + ground shadow
        if (shot === 4) {
          const bs = pt(.04, -.04 + abs(sin((t - 19.6) * PI * 5)) * .16, .48);
          r.orb(bs[0], bs[1], bs[2], .032, .032, [.97, .96, .90], .032, 0);
        } else {
          r.orb(shut[0], shut[1], shut[2], .038, .038, [.97, .96, .90], .038, 0);
          r.bar([shut[0], shut[1], shut[2]], [shut[0] + .08, shut[1] + .04, shut[2]], .040, [.97, .96, .92]);
          for (let i = 0; i < trailPts.length; i++) {
            const tp = trailPts[i], rad = .028 - i * .004;
            r.orb(tp[0], tp[1], tp[2], max(.008, rad), max(.008, rad), trailCol, max(.008, rad), 0);
          }
          r.orb(shut[0], .03, shut[2], .09, .008, [.09, .08, .07], .09, 0);
        }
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
  start(k, openChat) { if (k === 'chats') this.clearPing(); this.app = k; this.apps.hidden = false; const box = h_('div', {class: 'body'}); this.apps.replaceChildren(box); this.apps.dataset.app = k; const leave = () => this.leave(); if (k === 'web') this.small = new Browser(box, {phone: true, leave}); else if (k === 'xoutube') this.small = new Browser(box, {phone: true, only: true, at: 'xoutube', leave}); else if (k === 'xocial') this.small = new Browser(box, {phone: true, only: true, at: 'xocial', leave}); else if (k === 'weather') this.weatherApp(box); else if (k === 'chats' && openChat) this.talk(openChat, box); else this[k === 'chats' ? 'chatList' : 'callList'](box); },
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
  leave() { this.closeVideoFs(); this.hang(); this.clearPhoneChips(); if (this.vid?.of === this.small) this.vid = null; this.small = null; this.app = ''; this.apps.hidden = true; this.apps.replaceChildren(); this.log_ = null; this.activeChat = null; this.headSub = null; this.chipBox = null; },
  head(t, back, sub) { return h_('header', {class: 'head'}, h_('button', {'aria-label': 'Back', on: back}, icon('back')), h_('div', {}, h_('b', {}, t), sub ? h_('small', {}, sub) : null)); },
  /** A line at the top of the phone's screen. */
  /** [sound]: false when the message has made its sound already. */
  ping(who, t, chatKey = null, keep = false, sound = true) {
    if (typeof Glass !== 'undefined' && Glass.dead) return;
    if (typeof Endings !== 'undefined' && Endings.isPintuTaken?.() && document.body.classList.contains('pintu-taken')) return;
    const e = document.getElementById('ping'); if (!e) return;
    const tx = h_('div', {class: 'ping-tx'}, h_('b', {}, who), h_('span', {}, t));
    e.replaceChildren(h_('span', {class: 'ping-ic'}, icon('chat', 15)), tx);
    e.hidden = false; e.classList.remove('rem'); e.classList.add('on');
    clearTimeout(this.pinged);
    if (keep) {
      if (sound) this.msgSound(true);
      this.pinged = setTimeout(() => { e.classList.remove('on'); e.hidden = true; }, 8500);
    } else {
      this.pinged = setTimeout(() => { tx.lastChild.textContent = 'This message was deleted'; this.pinged = setTimeout(() => { e.classList.remove('on'); e.hidden = true; }, 3500); }, 4200);
    }
    e.onclick = () => { this.clearPing(); this.use?.raise?.(true, true); if (typeof App !== 'undefined' && App.phase !== 'home') App.reset(); this.start('chats', chatKey); };
  },
  clearPing() { clearTimeout(this.pinged); const e = document.getElementById('ping'); if (e) { e.classList.remove('on', 'rem'); e.hidden = true; } },
  remind(title, body, meta = 'now', ms = 9500) { if ((typeof Glass !== 'undefined' && Glass.dead) || (typeof Haunt !== 'undefined' && Haunt.frozen)) return; const e = document.getElementById('ping'); if (!e) return; const head = h_('div', {class: 'rem-h'}, h_('i', {class: 'rem-ic', 'aria-hidden': 'true'}, icon('bell', 12)), h_('b', {}, title), meta ? h_('small', {}, meta) : null); e.replaceChildren(head, h_('span', {}, body)); e.hidden = false; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on', 'rem'); this.msgSound(true); e.onclick = () => this.clearPing(); clearTimeout(this.pinged); this.pinged = setTimeout(() => this.clearPing(), ms); },
  // Calls: fun daytime answers plus the eerie ones
  PEOPLE: [['Unknown', '3 missed calls, 03:03', ['Calling…', 'Ringing…', 'You can hear it ring. It’s in this building.', 'No answer.']], ['Second floor', 'You called today, 03:58', ['Calling…', 'Engaged.', 'The number you have dialled is your own.']], ['Ma', 'Mobile', ['Calling…', 'Ringing…', 'Ma: Did you eat? Call me after reaching home.', 'Call ended.']], ['Bikram', 'Office', ['Calling…', 'Ringing…', 'Cut the call. (Text: in a meeting.)']], ['Pintu', 'Startup Centre', ['Calling…', 'Ringing…', 'Pintu: Hello? Bro I’m two steps away only, why calling?']], ['Joy', 'Mobile', ['Calling…', 'Ringing…', 'Joy: Hello? Hello? Your voice is cutting.', 'Call ended.']], ['Mampi', 'Mobile', ['Calling…', 'Mampi: Tell me you like violet no. 41. Say yes and cut.', 'Call ended.']], ['Dipu', 'Mobile', ['Calling…', 'Ringing…', 'Dipu: Bro tell Rana I’m not going upstairs. I have fever.', 'Call ended.']], ['Canteen', 'Snacks & tea', ['Calling…', 'Ringing…', 'Canteen: Samosa in five minutes. (That means twenty.)']], ['Reception', 'Office', ['Calling…', 'Ringing…', 'Ringing…', 'Somebody picked up and kept it back.']], ['Boss', 'Office', ['Calling…', 'The person you are calling is not taking your call.']], ['Security, gate', 'Main gate', ['Calling…', 'Ringing…', 'Guard: Whose scooter is this? Oh, it’s you. Sorry sir.']], ['Hostel', 'Office', ['Calling…', 'Busy.']], ['Sujit (old developer)', 'Last seen a year ago', ['Calling…', 'Ringing…', 'Somewhere near you a drawer hums.', 'No answer.']], ['Me', 'This phone', ['Calling…', 'Busy. You are already on another call.']]],
  callList(box) {
    const taken = typeof Endings !== 'undefined' && Endings.isPintuTaken();
    const list = h_('div', {class: 'list'}, this.PEOPLE.map(raw => {
      const p = raw[0] === 'Pintu' && taken ? ['Pintu', 'Last seen 03:24', ['Calling…', 'Ringing…', 'Ringing…', 'No answer.']] : raw;
      return h_('button', {class: p[0] === 'Unknown' ? 'missed' : '', on: () => this.dial(p, box)}, h_('i', {style: `background:hsl(${p[0].length * 61 % 360} 38% 44%)`}, p[0][0]), h_('div', {}, h_('b', {}, p[0]), h_('small', {}, p[1])), icon('phone', 20));
    }));
    box.replaceChildren(this.head('Phone', () => this.leave()), list);
  },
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
    if (this.chats) { if (!this._syncingPintu) this.syncPintuAftermath(); return this.chats; }
    this.chats = {
      pintu: {name: 'Pintu', role: 'Startup Incubation Centre', about: 'Maths, cricket, chai.', status: 'online', online: true, canSend: true, unread: 2, typing: false, pending: null, replyIdx: 0, storyChips: null, cards: null,
        log: [['Pintu', '09:44', 'hi bro everything fine na?'], ['Pintu', '09:45', 'did you eat?'], ['You', '09:50', 'yes, fine'], ['Pintu', '09:52', 'pakka na? tell me if any issue is there'], ['Pintu', '10:12', 'bro I typed git push, still showing red error. can you see once when free?'], ['You', '10:14', 'pull first'], ['Pintu', '10:15', 'your lines and my lines both were there so I deleted the extra ones… wait was that yours?'], ['You', '10:16', 'yeah, my fix from yesterday'], ['Pintu', '10:16', 'arre sorry bro haha'], ['Pintu', '12:58', 'wait for me for lunch, 2 mins finishing call with her. don’t go alone']],
        chips: ['Checked your notebook', 'Did pull work?', 'Everything is fine, Pintu'],
        replies: [
          ['Pakka everything is fine na? Tell me freely if any problem is there.', ['I’m fine, really', 'Back to Docker']],
          ['Wait for me at lunch, don’t go without me okay? Two minutes only.', ['It’s been 20 mins', 'Okay waiting']],
          ['On paper it’s so much easier na? I drew the full thing again.', ['Looks neat', 'Keep it safe']],
        ]},
      joy: {name: 'Joy', role: 'Frontend', about: 'Busy. If food came, call me.', status: 'in the pantry', online: true, canSend: true, unread: 1, typing: false, pending: null, replyIdx: 0,
        log: [['Joy', '10:02', 'is it tonight'], ['Joy', '10:02', null], ['Joy', '10:03', 'sorry wrong chat'], ['You', '10:04', 'what’s tonight?'], ['Joy', '10:09', 'cricket'], ['You', '10:09', 'there’s no cricket'], ['Joy', '10:31', null]],
        chips: ['Had lunch?', 'Samosa at canteen?', 'What was tonight about?'],
        replies: [
          ['Canteen is full now. Come after two.', ['Okay, after two', 'I brought from home']],
          ['Samosa came in canteen. Come before Dipu takes all.', ['Keep one for me', 'On my way']],
          ['Mampi is asking which violet is better. To me both are same. What to say?', ['Say the left one', 'They are same only']],
        ]},
      mampi: {name: 'Mampi', role: 'UI / Design', about: 'No, the logo is big enough.', status: 'online', online: true, canSend: true, unread: 1, typing: false, pending: null, replyIdx: 0,
        log: [['Mampi', '09:58', 'I showed the client the new button'], ['Mampi', '09:59', 'they are asking can it rotate and play music also'], ['Mampi', '10:12', 'and the thumb machine rejected me again']],
        chips: ['Show me violet #41', 'Biometric rejected you too?', 'Did Joy finish your tiffin?'],
        replies: [
          ['It’s #5a46b8. Completely different from #5945b7. Obviously.', ['Both are same', 'Very nice']],
          ['SIX TIMES. Guard gave me a wet tissue. Now the machine is wet also.', ['Try the other hand', 'It only likes the Boss']],
          ['Yes, again. Then he asked who cooked it.', ['Classic Joy', 'Lock your drawer']],
        ]},
      dipu: {name: 'Dipu', role: 'Student · Scooter Owner', about: 'I did NOT scream on the second floor.', status: 'online', online: true, canSend: true, unread: 1, typing: false, pending: null, replyIdx: 0,
        log: [['Dipu', '10:18', 'Rana wants to film the 2nd floor at 3 am again'], ['Dipu', '10:19', 'last time he threw the mic and ran. then told everyone it was wind'], ['Dipu', '10:20', 'also I kept my scooter near the Boss’s blue car. it’s okay na?']],
        chips: ['Move your scooter, Guard is mad', 'Don’t go with Rana at 3am', 'Nice bike'],
        replies: [
          ['WAIT I’M RUNNING. LAST TIME HE LOCKED IT FOR TWO DAYS.', ['Run faster', 'I told you']],
          ['I’m staying in my room only. Under three blankets.', ['Good', 'Rana will cry']],
          ['Thanks! Only one scratch. The hedge came in front.', ['How did you hit a hedge', 'Still shiny']],
        ]},
      ma: {name: 'Ma', role: 'Home', about: 'Call after reaching home.', status: 'online', online: true, canSend: true, unread: 0, typing: false, pending: null, replyIdx: 0,
        log: [['Ma', '08:10', 'Did you eat?'], ['You', '08:12', 'yes Ma'], ['Ma', '08:12', 'Not only biscuit. Eat rice.'], ['Ma', '08:15', 'Two people came from your office for your jacket size. Very polite.'], ['Ma', '08:16', `Come home for the ${Eve.day}.`]],
        chips: ['Yes Ma, had samosa', `I’m fine, coming on the ${Eve.day}`, 'Who came for measurements?'],
        replies: [
          ['Samosa is not lunch. Eat proper rice.', ['Okay Ma', 'I’ll eat properly']],
          ['Good. Don’t stay late in that office today.', ['Leaving at 6', 'See you soon']],
          ['Two people in clean shirts. They said it was a surprise jacket.', ['A surprise jacket?', 'Weird']],
        ]},
      ngin: {name: 'NGIN SmartQrNav', role: 'Project Group', about: `You, Sujit (last active ${Eve.eveShort} last year)`, status: 'You, Sujit', online: false, isGroup: true, canSend: false, unread: 0, typing: false, pending: null,
        log: [['You', 'Mon', 'orb looks great now'], ['You', 'Mon', 'are you in today?'], ['You', 'Tue', 'they say you left. you didn’t say anything'], ['You', 'Wed', 'did you push 303a? what is it'], ['Sujit', '03:03', 'check the last picture'], ['You', '03:04', 'where are you??'], ['', '', 'Sujit’s phone is off since last year']], foot: 'Not delivered'},
      self: {name: '+91 ••••• ••303', role: 'Unknown', about: 'This is your own number.', status: 'last seen 03:03', online: false, canSend: true, unread: 0, typing: false, pending: null,
        log: [['You', '03:03', 'come up'], ['You', '03:03', 'you forgot your charger'], ['You', '03:03', 'You: come up'], ['', '', 'This is your own number']], chips: ['hello?', 'stop messaging me']},
    };
    this.loadChats();
    this.syncPintuAftermath();
    return this.chats;
  },
  saveChats() {
    if (!this.chats) return;
    try {
      const data = {};
      for (const [k, c] of Object.entries(this.chats)) {
        data[k] = {
          name: c.name, role: c.role, about: c.about, status: c.status, online: c.online,
          canSend: c.canSend, unread: c.unread || 0, blocked: !!c.blocked, foot: c.foot || '',
          chips: c.chips || null, log: c.log || [], gitStage: c.gitStage || 0,
        };
      }
      sessionStorage.setItem('sim_xhatsapp_v1', JSON.stringify(data));
    } catch {}
  },
  loadChats() {
    if (!this.chats) return;
    try {
      const raw = sessionStorage.getItem('sim_xhatsapp_v1');
      if (!raw) return;
      const data = JSON.parse(raw);
      if (!data || typeof data !== 'object') return;
      for (const [k, saved] of Object.entries(data)) {
        if (!saved || !Array.isArray(saved.log)) continue;
        if (!this.chats[k]) {
          this.chats[k] = {
            name: saved.name || k, role: saved.role || '', about: saved.about || '',
            status: saved.status || 'online', online: !!saved.online, canSend: !!saved.canSend,
            unread: saved.unread || 0, blocked: !!saved.blocked, foot: saved.foot || '',
            typing: false, pending: null, replyIdx: 0, storyChips: null, cards: null,
            chips: saved.chips || null, log: saved.log.slice(),
          };
        } else {
          const c = this.chats[k];
          c.log = saved.log.slice();
          c.unread = saved.unread || 0;
          c.blocked = !!saved.blocked;
          c.canSend = saved.canSend !== undefined ? !!saved.canSend : c.canSend;
          c.foot = saved.foot ?? c.foot;
          if (saved.status !== undefined) c.status = saved.status;
          if (saved.online !== undefined) c.online = !!saved.online;
          if (saved.chips !== undefined) c.chips = saved.chips;
          if (saved.gitStage) c.gitStage = saved.gitStage;
          if (k === 'pintu' && (c.gitStage >= 2 || c.log.some(x => x[2] === '#pintu_git_pushed'))) this.syncPintuGitCommit();
        }
      }
    } catch {}
  },
  /** Persist Pintu's 03:24 AM messages into Xhatsapp (survives Trap.stop() and morning reload). */
  recordPintuNight(live = false) {
    try { localStorage.setItem('pintu_night_msg', '1'); } catch {}
    const c = this.chats?.pintu || this.ensureChats().pintu;
    if (!c) return;
    const msgs = [
      ['Pintu', '03:24', 'bro? you still in the startup room?'],
      ['Pintu', '03:24', 'guard is saying light is on. coming inside to see'],
    ];
    let added = 0;
    for (const m of msgs) {
      if (!c.log.some(x => x[0] === m[0] && x[1] === m[1] && x[2] === m[2])) { c.log.push(m); added++; }
    }
    if (added) c.unread = max(c.unread || 0, 2);
    if (live) { c.chips = [Pal.GO, Pal.HELP]; c.status = 'online'; c.online = true; } else if (c.chips?.includes(Pal.GO)) c.chips = null;
    this.saveChats();
    this.syncChats();
  },
  /** Keep Pintu offline at 03:24 and silence sighted chats during Living Aftermath. */
  syncPintuAftermath() {
    if (!this.chats?.pintu || this._syncingPintu) return;
    this._syncingPintu = true;
    try {
      const c = this.chats.pintu;
      const taken = typeof Endings !== 'undefined' && Endings.isPintuTaken() && !Endings.retryRun;
      if (taken) {
        this.recordPintuNight();
        c.status = 'last seen 03:24';
        c.online = false;
        c.typing = false;
        c.pending = null;
        c.storyChips = null;
        c.cards = null;
        c.chips = ['Pintu, are you okay?', 'Come near my desk', 'I’m sorry'];
      } else if (c.status === 'last seen 03:24') {
        c.status = 'online';
        c.online = true;
        c.chips = ['Checked your notebook', 'Did pull work?', 'Everything is fine, Pintu'];
      }
    } finally {
      this._syncingPintu = false;
    }
  },
  waAvatar(name, size = 40) {
    if (typeof Xocial !== 'undefined' && Xocial.WHO?.[name]) return Xocial.face(name, size, false);
    return h_('i', {class: 'wa-init', style: `width:${size}px;height:${size}px;background:hsl(${name.length * 53 % 360} 36% 42%)`}, name[0]);
  },
  chatKeys() {
    const base = ['group', 'pintu', 'joy', 'mampi', 'dipu'];
    const tail = ['ma', 'ngin', 'self'];
    const extra = Object.keys(this.chats || {}).filter(k => !base.includes(k) && !tail.includes(k) && k !== 'unknown');
    const all = [...base, ...extra, ...tail];
    return this.chats?.unknown?.log?.length ? ['unknown', ...all] : all;
  },
  resetNightChats() {
    for (const k of ['plug_day', 'plug_night', 'big_plug_day', 'big_plug_night']) this.shots.delete(k);
    if (this.chats?.unknown) delete this.chats.unknown;
    if (this.chats) for (const c of Object.values(this.chats)) {
      if (c.blocked) { c.blocked = false; c.canSend = true; c.foot = ''; c.status = 'online'; }
      c.nightCount = 0; c.pending = null; c.typing = false;
    }
    this.saveChats();
  },
  nightMateMsg(key) {
    if (typeof Glass !== 'undefined' && Glass.dead) return;
    const c = this.ensureChats()[key]; if (!c) return;
    const line = 'Forgot to say earlier — I think I saw your charger in one of the rooms before leaving.';
    c.log.push([c.name, this.nowTime(), line]);
    c.log.push([c.name, this.nowTime(), '#plug_day']);
    c.unread = (c.unread || 0) + 1;
    this.saveChats();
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
    this.saveChats();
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
        const cold = ['Whatever is happening there, let it happen.', 'You said yes to the photo, na?', 'Stay inside only.', 'Don’t message me now.', 'I didn’t see this message, okay?'];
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
        return {text: `Sorry, my phone was about to die. It was on ${where}, not near the gate.`};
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
    const weird = ['I’m at home. I didn’t come today only.', 'Stop typing. She can hear the vibration.', 'Wrong number.', 'Why are you online at this time?', 'If it rings, don’t pick up.', 'See behind you once.', 'That gate doesn’t open from inside.'];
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
        unread: g.out ? 0 : (g.unread ?? 1),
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
    this.saveChats();
    this.syncChats();
    fn?.();
  },
  /** Whether that chat is before their eyes now: open on the computer while they sit there, or on the phone. */
  sees(k) { return !!(this.on && this.waDesk?.active === k && !this.wins?.get('chats')?.away) || (this.app === 'chats' && this.activeChat === k); },
  pushFrom(k, text, opts = {}) {
    const c = this.ensureChats()[k]; if (!c) return;
    c.log.push([c.name, this.nowTime(), text]);
    if (opts.chips) c.chips = opts.chips;
    const viewing = this.sees(k);
    if (!viewing) {
      c.unread = (c.unread || 0) + 1;
      if (opts.notify && this.on && typeof this.toast === 'function') this.toast('chats', c.name, text, k);
    }
    this.msgSound(true);
    this.saveChats();
    this.syncChats();
  },
  ensureNpcChat(npcId, name, role = 'XIELIT Staff') {
    const map = {Joy: 'joy', Mampi: 'mampi', Pintu: 'pintu', Dipu: 'dipu'};
    if (map[npcId]) return map[npcId];
    const key = String(npcId || name).toLowerCase().replace(/[^a-z0-9]+/g, '_');
    const chats = this.ensureChats();
    if (!chats[key]) {
      chats[key] = {
        name: name || npcId, role, about: role, status: 'online', online: true,
        canSend: true, unread: 0, typing: false, pending: null, replyIdx: 0,
        storyChips: null, cards: null, log: [],
        chips: ['Sorry!', 'Coming now', 'By mistake it happened'],
        replies: [['Next time put it in the dustbin, na.', ['Okay, sure']], ['Okay.', null]],
      };
    }
    return key;
  },
  pushNpcDm(npcId, name, text, opts = {}) {
    if (npcId === 'Pintu' && typeof Endings !== 'undefined' && Endings.isPintuTaken()) return 'pintu';
    const k = this.ensureNpcChat(npcId, name, opts.role);
    const c = this.ensureChats()[k]; if (!c) return k;
    const viewing = this.sees(k);
    this.pushFrom(k, text, {chips: opts.chips, notify: true});
    if (!viewing && opts.ping !== false) this.ping(c.name, text, k, true, false);
    this.saveChats();
    return k;
  },
  pushGroup(sender, text, opts = {}) {
    const g = this.group(); if (g.out || sender === 'Pintu' && typeof Endings !== 'undefined' && Endings.isPintuTaken()) return false;
    g.log.push([sender, this.nowTime(), text]);
    const viewing = this.sees('group');
    if (!viewing) {
      g.unread = (g.unread || 0) + 1;
      if (opts.ping !== false) this.ping('XIELIT Official Group', `${sender}: ${text}`, 'group', true, false);
    }
    this.msgSound(true);
    this.syncChats();
    return true;
  },
  totalUnread() {
    const g = this.group();
    let n = g.out ? 0 : (g.unread ?? 1);
    for (const c of Object.values(this.ensureChats())) n += c.unread || 0;
    return n;
  },
  smartReply(k, text) {
    const c = this.ensureChats()[k], s = text.toLowerCase();
    if (k === 'ma' && /\bme\.in\b/.test(s) && Dev.forMa) { Dev.post.ma = true; Dev.save(); return {text: 'Very nice. Why is your photo so small?', extra: ['Your father pressed something. Now it is big.'], chips: c.chips}; }
    if (k === 'self') return [`You: ${text}`, null];
    if (k === 'pintu') {
      if (!c.gitStage && /password|1234|gitea|git|commit|merge|conflict|docker|pull|push/.test(s)) {
        c.gitStage = 1;
        return {
          text: 'still red yaar see',
          extra: ['#pintu_git_err'],
          chips: ['git add .\ngit commit -m "<whatever you did>"\ngit push', 'Coming in a bit'],
        };
      }
      if (c.gitStage === 1 && /git\s+add/.test(s)) {
        c.gitStage = 2;
        return {
          text: 'done bro pushed',
          extra: ['#pintu_git_pushed'],
          chips: ['gosh!! i didn’t mean thattt'],
          onSend: () => this.syncPintuGitCommit(),
        };
      }
      if (c.gitStage === 1 && /coming in a bit/.test(s)) {
        return ['okay waiting bro, screenshot is right there', ['git add .\ngit commit -m "<whatever you did>"\ngit push']];
      }
      if (c.gitStage === 2 && /didn.?t mean|gosh/.test(s)) {
        c.gitStage = 3;
        return {
          text: 'aree bhai sorry, you fix it tomorrow',
          chips: [],
          onSend: () => { c.online = false; c.status = 'last seen ' + this.nowTime(); },
        };
      }
      if (c.gitStage === 2) {
        return ['bro what happened? did it work?', ['gosh!! i didn’t mean thattt']];
      }
      if (/otp|code|login|table/.test(s)) return ['One person called, SMS was not coming. So I told them the code from our table. Two seconds bro.', ['Don’t read OTPs', 'Okay…']];
      if (/portfolio|template|site|animat/.test(s)) return ['Nothing like that bro, just doing my work quietly.', ['Okay', 'Good']];
      if (/lunch|call|wait|alone|gf/.test(s)) return ['Two minutes bro promise, don’t go without me okay?', ['Hurry up', 'I’m hungry']];
      if (/fine|ok|okay|leave|go away|stop/.test(s)) return ['Okay okay bro, but you are pakka fine na? Tell me freely if anything.', ['Yes, really', 'I’m working']];
      if (/cricket|over|bat|ball/.test(s)) return ['Nice bro, evening we can play one over together. Wait for me okay?', ['Maybe', 'Don’t break the lamp']];
      if (/samosa|biscuit|food|tea|coffee/.test(s)) return ['Wait for me na, I will come with you for tea. Don’t go alone.', ['Come fast', 'Okay']];
      if (/bio|scanner|thumb|machine/.test(s)) return ['Mine also failed twice and showed server error. Everything okay with yours?', ['Same error', 'Got through']];
      if (/server|bug/.test(s)) return ['In my notebook it’s correct, bro. You see the server once?', ['Send the files', 'Checking now']];
    }
    if (k === 'joy') {
      if (/tonight|3:03|ritual|secret/.test(s)) return ['…haha leave it na. Had tea?', ['Don’t change the topic', 'Okay fine']];
      if (/biscuit|samosa|snack|food|lunch|keep one/.test(s)) return ['Come fast, samosa is still hot. I kept one for you.', ['Coming', 'Give it to Pintu']];
      if (/bio|scanner|thumb/.test(s)) return ['Six times it said try again. Then I tried the other hand.', ['Did it work?', 'Same here']];
    }
    if (k === 'mampi') {
      if (/tiffin|snack|joy/.test(s)) return ['Yes, again. Then he asked who cooked it.', ['Classic Joy', 'Lock your drawer']];
      if (/violet|colou?r|button|spin|gold/.test(s)) return ['If one more person says “make it bigger”, I’ll make every button brown.', ['Please do', 'Don’t listen to them']];
      if (/bio|thumb|scanner/.test(s)) return ['I pressed so hard, now my thumb is red and the machine is also red.', ['Poor machine', 'Same here']];
    }
    if (k === 'dipu') {
      if (/scooter|bike|guard|hatchback|car/.test(s)) return ['I kept it behind the trees! Nobody saw. Pakka.', ['Guard knows', 'Sure bro']];
      if (/rana|3\s*am|corridor|ghost/.test(s)) return ['Last time he filmed one coat hanging there. Then he was fighting in the comments for two hours.', ['Best film', 'Stay in bed']];
    }
    if (k === 'ma') {
      if (/eat|food|samosa|tea/.test(s)) return ['Eat properly. Tea is not food.', ['Promise Ma', 'Love you Ma']];
      if (/jacket|measure|coming on/.test(s)) return ['And don’t forget your charger there. Every time you leave it somewhere.', ['How do you know', 'Okay Ma']];
    }
    const r = c.replies?.[c.replyIdx++ % (c.replies.length || 1)];
    return r ? r : ['haha okay okay', null];
  },
  sendChat(k, text) {
    text = text.trim(); if (!text) return;
    const chats = this.ensureChats(), c = chats[k]; if (!c || !c.canSend) return;
    c.log.push(['You', this.nowTime(), text]);
    this.msgSound(false);
    if (k === 'pintu' && typeof Endings !== 'undefined' && Endings.isPintuTaken() && !Endings.retryRun) {
      c.typing = false; c.pending = null;
      if (this.activeChat === k && this.log_) {
        this.fill({log: c.log, out: false});
        if (this.headSub) this.headSub.textContent = c.status;
      }
      this.syncChats(); return;
    }
    if (typeof Trap !== 'undefined' && Trap.on && k !== 'self') {
      const res = k === 'pintu' && (Pal.texted || Endings.retryRun) ? Pal.reply(text) || {ghostType: true} : this.nightReply(k, text);
      if (res?.block) {
        c.blocked = true; c.canSend = false; c.online = false; c.status = 'blocked'; c.foot = 'You were blocked by ' + c.name + '.';
        c.log.push(['', this.nowTime(), `You were blocked by ${c.name}.`]);
        this.saveChats();
        if (this.activeChat === k && this.apps && !this.apps.hidden) { this.talk(k, this.apps.querySelector('.body') || this.apps); return; }
        this.syncChats(); return;
      }
      if (res?.ghostType) {
        c.typing = true;
        c.pending = {t: 1.8 + random() * 1.4, cancel: true};
      } else if (res?.text) {
        c.typing = true;
        c.pending = {t: 1.4 + random() * 1.4, text: res.text, chips: res.chips ?? null};
      }
      if (this.activeChat === k && this.log_) {
        this.fill({log: c.log, out: false});
        if (this.headSub) this.headSub.textContent = c.typing ? 'typing…' : c.status;
      }
      this.syncChats(); return;
    }
    if (k === 'pintu' && c.gitStage === 3 && !(typeof Trap !== 'undefined' && Trap.on)) {
      c.typing = false; c.pending = null; c.chips = [];
      if (this.activeChat === k && this.log_) {
        this.fill({log: c.log, out: false});
        if (this.headSub) this.headSub.textContent = c.status;
        if (this.chipBox) this.chipBox.replaceChildren();
      }
      this.saveChats(); this.syncChats(); return;
    }
    const res = this.smartReply(k, text);
    if (Array.isArray(res)) {
      c.pending = {t: 1.3 + random() * 1.1, text: res[0], chips: res[1]};
    } else {
      c.pending = {t: 1.3 + random() * 1.1, ...res};
    }
    c.typing = true;
    if (this.activeChat === k && this.log_) {
      this.fill({log: c.log, out: false});
      if (this.headSub) this.headSub.textContent = 'typing…';
      if (this.chipBox && k !== 'self') this.chipBox.replaceChildren();
    }
    this.saveChats();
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
      if (k !== 'group') m.unread = 0; else this.group().unread = 0;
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
      log.scrollTop = log.scrollHeight;
      requestAnimationFrame(() => { if (log.isConnected) log.scrollTop = log.scrollHeight; });
    };
    this.waSelect = openPane;
    const side = h_('aside', {class: 'wa-side'},
      h_('header', {class: 'wa-top'}, h_('div', {class: 'wa-av'}, this.waAvatar('You', 32)), h_('b', {}, 'Xhatsapp'), unreadEl),
      h_('div', {class: 'wa-search'}, icon('search', 15), search),
      filterRow,
      sideList,
    );
    box.replaceChildren(h_('div', {class: 'wa-desk'}, side, main));
    openPane(W.active);
  },
  // The group: [who, when, what]; what null: deleted; what a word with # before it: a picture
  phoneChipsHost() {
    const ph = document.getElementById('phone');
    if (!ph) return null;
    let el = document.getElementById('wa-chips-out');
    if (!el) {
      el = h_('div', {id: 'wa-chips-out', class: 'x-chips wa-chips-out'});
      ph.append(el);
    }
    return el;
  },
  clearPhoneChips() { document.getElementById('wa-chips-out')?.replaceChildren(); },
  chatList(box) {
    this.clearPhoneChips();
    const list = h_('div', {class: 'list'});
    this.renderSideList(list, null, '', 'all', k => this.talk(k, box));
    box.replaceChildren(this.head('Xhatsapp', () => this.leave()), list);
    this.log_ = null; this.activeChat = null; this.headSub = null; this.chipBox = null; this.cardsBox = null;
  },
  /** Other gossip on every visit, always the same end. */
  group() {
    if (this.chat) return this.chat; const pick = (a, n) => a.map(q => [random(), q]).sort((x, y) => x[0] - y[0]).slice(0, n).map(q => q[1]), day = [['Rupa', '09:41', 'Good morning all. Bus is late.'], ['Officer', '09:58', 'Whoever took my stapler.'], ['Mr. Saha', '10:12', 'Yearbook 2019 is not returned. It is pending since 2019.'], ['Joy', '10:20', 'anybody going to canteen?'], ['Mampi', '10:21', 'you just came from there'], ['Dipu', '10:44', 'thumb machine rejected me 4 times. for the office I am absent, for the machine I am dead'], ['Guard', '10:46', 'Whose scooter is behind the Boss’s blue car? Move it now.'], ['Pintu', '10:52', 'hello all, everything fine na? who is coming for tea, ten minutes'], ['Rupa', '11:05', 'Please do not sign the register after six. I am telling again.'], ['Assistant', '11:30', 'Meeting. Please be quiet on the second floor.'], ['Tuli', '12:10', 'coffee. anyone. please'], ['Joy', '12:18', 'samosa or kachori today? tell fast'], ['Officer', '12:31', 'Blue lamp is not working again. We need it for that day.'], ['Bikram', '12:32', 'wrong group'], ['Officer', '12:32', null]], odd = [['Assistant', 'Yesterday', 'Got the jacket size. It will fit.'], ['Assistant', 'Yesterday', null], ['Officer', 'Yesterday', 'did anybody tell him?'], ['Joy', 'Yesterday', null], ['Mr. Saha', 'Yesterday', 'Last year also went smoothly. Every year it goes smoothly.'], ['~ unknown', 'Yesterday', '03:03'], ['Guard', 'Yesterday', 'one went in yesterday. did not come out till now'], ['Rupa', 'Yesterday', null]];
    return this.chat = {out: false, unread: 1, i: 0, t: 0, log: [['', 'Yesterday', 'Assistant changed the group’s picture'], ...pick(odd, 4), ['Assistant', 'Yesterday', '#frame'], ['Assistant', 'Yesterday', 'This year’s. Only one seat is left.'], ['Joy', 'Yesterday', null], ...pick(day, 6).sort((a, b) => a[1] < b[1] ? -1 : 1)], next: [[3.5, 'Officer 2', 'what time is the ritual?'], [4.2, 'Officer 2', null, true], [2.4, 'Rupa', 'This is the BIG group!! Delete it!!'], [3, 'Rupa', null, true], [2.6, 'Bikram', 'they are online'], [2.4, 'Bikram', null, true], [2.2, '', pick(['Assistant removed you', 'Officer removed you', 'Joy removed you', 'Rupa removed you'], 1)[0]]]};
  },
  chatting(dt) {
    // 1. Live 1-on-1 typing & replies
    if (this.chats) for (const [k, c] of Object.entries(this.chats)) {
      if (!c.pending) continue;
      if ((c.pending.t -= dt) <= 0) {
        const p = c.pending; c.pending = null; c.typing = false;
        if (p.cancel || (typeof Glass !== 'undefined' && Glass.dead)) { this.syncChats(); continue; }
        c.log.push([k === 'self' ? 'You' : c.name, this.nowTime(), p.text]);
        if (p.extra?.length) for (const ex of p.extra) c.log.push([k === 'self' ? 'You' : c.name, this.nowTime(), ex]);
        if (p.chips !== undefined) c.chips = p.chips;
        if (p.onSend) p.onSend();
        const viewing = this.sees(k);
        if (viewing) this.msgSound(true);
        else c.unread = (c.unread || 0) + 1;
        this.saveChats();
        this.syncChats();
      }
    }
    // 3. Occasional daytime ambient campus texts so Xhatsapp feels alive
    if (Own.on && !(typeof Haunt !== 'undefined' && Haunt.on) && !this.on && (this.ambientCount || 0) < 3) {
      if (this.ambientChatT === undefined) this.ambientChatT = 150 + random() * 90;
      if ((this.ambientChatT -= dt) <= 0) {
        this.ambientChatT = 190 + random() * 110;
        const pool = [
          ['Joy', 'Joy', 'samosa came in canteen. run'],
          ['Mampi', 'Mampi', 'thumb machine again. five times today'],
          ...(!(typeof Endings !== 'undefined' && Endings.isPintuTaken()) ? [['Pintu', 'Pintu', 'bro coming for tea or still debugging?']] : []),
          ['Dipu', 'Dipu', 'no wind now, west court is free. come fast'],
        ];
        const idx = this.ambientCount || 0;
        this.ambientCount = idx + 1;
        const pick_ = pool[idx % pool.length];
        this.pushNpcDm(pick_[0], pick_[1], pick_[2]);
      }
    }
    // 2. Group script
    const g = this.chat; if (!g || g.out) return;
    const viewingGroup = this.sees('group');
    if (!viewingGroup) return;
    const n = g.next[g.i]; if (!n || (g.t += dt) < n[0]) return;
    g.t = 0; g.i++; const at = this.nowTime();
    if (n[3]) g.log.at(-1)[2] = null; else g.log.push([n[1], at, n[2]]);
    if (g.i === g.next.length) g.out = true;
    if (n[2] === 'what time is the ritual?') Folk.know.add('four');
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
    const list = night && k === 'pintu' && Pal.texted ? c.chips || [] : night ? ['Where is my charger?', 'I’m locked inside', 'Please help'] : [...(k === 'ma' && Dev.forMa ? ['I made a site, Ma. me.in'] : []), ...(c?.chips || [])];
    el.replaceChildren(...list.map(txt => h_('button', {type: 'button', on: () => this.sendChat(k, txt)}, txt)));
  },
  showBigPhoto(key) {
    const deskBox = this.waDesk?.box?.isConnected && !this.wins?.get('chats')?.away ? this.waDesk.box : null;
    const host = deskBox || (this.apps && !this.apps.hidden ? this.apps : null);
    if (!host) return;
    host.querySelector('.wa-pic-big')?.remove();
    const wrap = h_('div', {class: 'wa-pic-big', on: () => wrap.remove()},
      h_('button', {'aria-label': 'Close photo', on: e => { e.stopPropagation(); wrap.remove(); }}, icon('x', 18)),
      this.photo('big_' + key),
    );
    host.append(wrap);
  },
  drawChips(k, c) { this.drawChipsInto(this.chipBox, k, c); },
  fillInto(e, g, isGroup, foot) {
    if (!e) return;
    e.replaceChildren(
      h_('p', {class: 'wa-date'}, 'Today'),
      ...g.log.map(([who, at, t]) => !who ? h_('p', {class: 'note'}, t) : h_('div', {class: who === 'You' ? 'mine' : ''}, who === 'You' ? null : h_('b', {style: `color:hsl(${who.length * 71 % 360} 45% 38%)`}, who), t === null ? h_('span', {class: 'gone'}, icon('ban', 14), 'This message was deleted') : /^#/.test(t) ? (() => { const pk = t.slice(1), el = this.photo(pk); el.onclick = () => this.showBigPhoto(pk); return el; })() : h_('span', {}, t), h_('small', {}, at, who === 'You' ? h_('i', {class: 'ticks'}, ' ✓✓') : null))),
    );
    if (isGroup && foot) foot.replaceChildren(g.out ? 'You can’t send messages to this group because you’re no longer a member.' : 'Only admins can send messages.');
    e.scrollTop = e.scrollHeight;
    requestAnimationFrame(() => { if (e.isConnected) e.scrollTop = e.scrollHeight; });
  },
  fill(g) { this.fillInto(this.log_, g, this.activeChat === 'group', this.foot); },
  talk(k, box) {
    box = this.apps?.querySelector('.body') || box;
    this.clearPhoneChips();
    const log = h_('div', {class: 'log'});
    this.activeChat = k; this.chipBox = null; this.cardsBox = null; this.foot = null;
    if (k === 'group') {
      const g = this.group(); g.unread = 0; const hd = this.head('XIELIT Official Group', () => this.chatList(box), g.out ? '' : 'Assistant, Bikram, Boss, Joy, Mampi, Officer, Rupa, You');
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
        const side = matchMedia('(min-width: 761px)').matches && !document.body.classList.contains('phone-land') && this.phoneChipsHost();
        this.chipBox = side || h_('div', {class: 'x-chips'}); this.drawChipsInto(this.chipBox, k, c);
        const inp = h_('input', {placeholder: `Message ${c.name}`, 'aria-label': `Message ${c.name}`, autocomplete: 'off', maxlength: 160});
        const form = h_('form', {class: 'x-bar'}, inp, h_('button', {type: 'submit', 'aria-label': 'Send'}, icon('send', 16)));
        form.onsubmit = e => { e.preventDefault(); const v = inp.value; inp.value = ''; this.sendChat(k, v); };
        box.replaceChildren(...(side ? [hd, log, this.cardsBox, form] : [hd, log, this.cardsBox, this.chipBox, form]));
      } else {
        this.foot = h_('footer', {}, c.foot || '');
        box.replaceChildren(hd, log, this.foot);
      }
      this.fill({log: c.log, out: false});
    }
    log.scrollTop = log.scrollHeight;
    requestAnimationFrame(() => { if (log.isConnected) log.scrollTop = log.scrollHeight; });
  },
};
