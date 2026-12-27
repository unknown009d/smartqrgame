'use strict';
// Their computer in the Startup Incubation Centre, and the apps on their phone. The computer: a code editor with the app
// running beside it, papers nobody was meant to find, a browser (web.js). The phone: the same browser, Xocial, a chat group that
// throws them out while they read, and calls that nobody ever takes. Photos and videos are drawn by the campus itself.
const Desk = {
  on: false, watched: new Set(), shots: new Map(), wait: [], vid: null, chat: null, app: '', t: 0,
  init(use) { this.use = use; this.el = document.getElementById('pc'); this.apps = document.getElementById('apps'); for (const [k, name, i] of [['web', 'Xoogle', 'globe'], ['xocial', 'Xocial', 'users'], ['chats', 'Xhatsapp', 'chat'], ['calls', 'Phone', 'phone']]) document.getElementById('icons').append(h_('button', {class: 'app ' + k, on: e => { e.stopPropagation(); this.start(k); }}, h_('span', {}, icon(i, 26)), name)); this.apps.addEventListener('pointerdown', e => e.stopPropagation()); },
  // ---- The computer ----
  open() {
    if (this.on) return; this.on = true; this.use.free(); document.body.classList.add('atpc'); const icons = [['studio', 'Droid Studio', 'code'], ['web', 'Xoogle', 'globe'], ['files', 'Documents', 'folder']]; this.win = h_('div', {class: 'win'}); this.clock = h_('time'); this.screen = h_('div', {class: 'desk'}, h_('div', {class: 'icons'}, icons.map(([k, n, i]) => h_('button', {on: () => this.run(k)}, icon(i, 34), n))), this.win, h_('div', {class: 'task'}, icons.map(([k, n, i]) => h_('button', {'data-k': k, on: () => this.run(k)}, icon(i, 18), n)), h_('span', {class: 'gap'}), this.clock));
    this.el.replaceChildren(h_('div', {class: 'monitor'}, this.screen), h_('button', {class: 'up', on: () => this.close()}, 'Stand up')); this.el.hidden = false; this.run('studio');
  },
  close() { if (!this.on) return; this.on = false; this.stopVideo(); this.el.hidden = true; this.el.replaceChildren(); this.browser = null; document.body.classList.remove('atpc'); this.use.back(); },
  key(e) { if (e.key === 'Escape') { e.preventDefault(); this.close(); } },
  go(at) { if (!this.on) return; this.run('web'); this.browser.go(at); },
  run(k) { this.stopVideo(); this.browser = null; const box = h_('div', {class: 'inside'}), name = {studio: 'Droid Studio: SmartQrNav', web: 'Xoogle', files: 'Documents'}[k]; this.win.replaceChildren(h_('div', {class: 'title'}, name, h_('button', {'aria-label': 'Close window', on: () => { this.stopVideo(); this.win.replaceChildren(); this.browser = null; }}, icon('x', 18))), box); for (const b of this.screen.querySelectorAll('.task button')) b.setAttribute('aria-pressed', b.dataset.k === k); if (k === 'web') this.browser = new Browser(box, {}); else this[k](box); },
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
    'commits.log': `a91f  fix wording at the lift
7c02  orb: softer wind
303a  "help"                     (03:03, from this computer, nobody in the building)
303b  "it's me"                  (03:03)
303c  "check the last picture"   (03:03)
e5d1  revert 303a to 303c. Not funny, whoever it was.
0b77  I wasn't logged in. Neither was B.`,
    'README.md': `# SmartQrNav

A guide that talks, for people who can't see.

Made by two people of the NGIN group.
~~Made by three people of the NGIN group.~~

Before you go home: charger!`,
  },
  studio(box) {
    const code = h_('pre'), names = Object.keys(this.CODE), list = h_('nav', {}, names.map(n => h_('button', {on: () => open(n)}, n))), open = n => { const t = this.CODE[n]; code.replaceChildren(...t.split(/(\/\*[\s\S]*?\*\/|\/\/[^\n]*|"[^"\n]*"|~~[^~]*~~|\b(?:package|class|fun|val|return|private|if|else|when|enum|null)\b)/g).map(s => /^(\/\*|\/\/)/.test(s) ? h_('i', {}, s) : /^"/.test(s) ? h_('q', {}, s) : /^~~/.test(s) ? h_('s', {}, s.slice(2, -2)) : /^(package|class|fun|val|return|private|if|else|when|enum|null)$/.test(s) ? h_('b', {}, s) : s)); code.scrollTop = 0; for (const b of list.children) b.setAttribute('aria-pressed', b.textContent === n); }; this.orb = h_('canvas', {width: 220, height: 220}); this.says = h_('p', {}, 'Where would you like to go?');
    box.append(h_('div', {class: 'studio'}, list, code, h_('div', {class: 'emu'}, h_('div', {class: 'handset', on: () => { const all = ['Where would you like to go?', 'You’re at the Startup Incubation Centre.', 'The way is clear.', 'Somebody is in front of you.', 'Somebody is behind you.', 'Just kidding. Probably.', 'You haven’t moved for a while. Are you okay?', 'It’s early. You could still go home.']; this.said_ = (this.said_ || 0) + 1; this.says.textContent = all[this.said_ % all.length]; }}, this.orb, this.says), h_('small', {}, 'Emulator: Pixie 9')))); open('SosDetector.kt');
  },
  FILES: [
    ['todo.txt', 'Today\n\n- lift: say the floor before the door opens\n- ask Rupa for a new badge (the old photo isn’t me)\n- charger!!\n- find out who sits here at night. The chair is always warm.'], ['minutes_27_12.txt', 'Present: all\nAbsent: the one it’s about\n\n1. The app is good. It would be a pity.\n2. It’s always a pity.\n3. Agreed.\n\nHow this file came onto my computer: ?'],
    ['recording_0303.txt', '[automatic transcript, phone in drawer]\n\n03:03:01  (steps)\n03:03:07  (chair)\n03:03:09  VOICE: is this one asleep\n03:03:12  VOICE: this one is never asleep\n03:03:15  (typing)\n03:03:41  (the typing is my password)'], ['budget.xls', 'candles ............ 120\nrope ................ 80\nblue lamp ........... 45\nred lamp ............ 45\ngarland ............. 60\nframe, gold ........ 300\nbiscuits ............ 95\n\nbooked under: staff welfare'],
    ['do_not_open.txt', 'You opened it last year, too.\n\nYou don’t remember that, do you.'], ['letter_to_ma.txt', 'Ma, all is well. The work is good and everybody is so kind to me lately. They even took my measurements for a new jacket.\n\nI’ll come home on the 28th.'], ['names.txt', '2016  Partha\n2017  Suman\n2018  Rekha\n2019  Bijoy\n2020  (none, closed)\n2021  two, to make up for it\n2022  Kakoli\n2023  Tapan\n2024  Mitali\n2025  Sujit\n2026  '],
    ['wifi.txt', 'network: XIELIT_guest\npassword: ask again tomorrow\n\nnetwork: XIELIT_guest_2\nfirst seen: 03:03. No router with that name in the house. Full signal at the stairs.'], ['photo_of_the_year.webp', null],
  ],
  files(box) { const view = h_('div', {class: 'view'}), list = h_('nav', {}, this.FILES.map(([n, t]) => h_('button', {on: e => { view.replaceChildren(t === null ? this.photo('frame') : h_('pre', {}, t)); for (const b of list.children) b.setAttribute('aria-pressed', b === e.currentTarget); if (/budget|minutes/.test(n)) Folk.know.add('four'); if (t === null) Folk.know.add('chair'); }}, icon('file', 18), n))); box.append(h_('div', {class: 'files'}, list, view)); view.append(h_('p', {class: 'faint'}, 'Nine files. You remember making four of them.')); },
  // ---- Pictures of the campus itself ----
  /** A place for a photo; the campus draws it as soon as there's a moment. */
  photo(k, badge) { const c = h_('canvas', {class: 'shot', width: 480, height: 270, role: 'img', 'aria-label': {frame: 'A framed group photograph with an empty chair', corridor: 'A dark corridor, blurred', road: 'An empty road at night', gate: 'The gate of the campus', floor: 'A corridor at night', desk: 'Somebody at a desk, seen from behind'}[k] || ''}), box = h_('div', {class: 'pic'}, c, badge ? h_('em', {}, badge) : null), had = this.shots.get(k); if (had) this.copy(had, c); else this.wait.push([k, c]); return box; },
  copy(from, c) { const s = max(c.width / from.width, c.height / from.height), w = from.width * s, h = from.height * s; c.getContext('2d').drawImage(from, (c.width - w) / 2, (c.height - h) / 2, w, h); },
  /** One look from x, v at height y, along h; [q.night]; [q.lamp]: with a light in the hand; [q.who]: draws whoever is there. */
  shoot(q, c) {
    const s = Own.scene, gl = s.gl, W = c.width, H = c.height, y = Own.ys[q.f || 0]; if (gl.canvas.width < W || gl.canvas.height < H) return false; const cam = Renderer.camera(q.x, q.y, q.v, q.h, q.p || 0, q.fov || 1.05, W / H, 0, 0, .1, 260), keep = [Haunt.give, s.ink, Sky.day]; cam.look = s.sunAt.slice(); const lift = y;
    Haunt.give = (gl, u) => { for (const k of ['fire', 'blue', 'red', 'her', 'guide']) if (u[k]) gl.uniform4f(u[k], 0, 0, 0, 0); if (u.dread) gl.uniform4f(u.dread, q.night ? .85 : 0, q.night ? .12 : 1, q.lamp || 0, 1); if (u.beam) { gl.uniform3fv(u.beam, cam.f); gl.uniform3fv(u.beamAt, [cam.eye[0], cam.eye[1] + lift, cam.eye[2]]); } }; s.ink = null; Sky.day = q.night ? Sky.made(-15, 300, 60) : Sky.made(30, 170, 660);
    try { s.draw(cam, W, H, {people: r => { r.rise = 0; q.who?.(r, y); r.rise = 0; }, hide: Haunt.person, codes: false, day: true, mist: q.night ? .02 : .005, lift}); } finally { [Haunt.give, s.ink, Sky.day] = keep; } const g = c.getContext('2d'); g.drawImage(gl.canvas, 0, gl.canvas.height - H, W, H, 0, 0, W, H);
    if (q.night) { g.save(); g.globalCompositeOperation = 'overlay'; g.globalAlpha = .34; g.drawImage(Cctv.grain, random() * 100, random() * 80, 256, 160, 0, 0, W, H); g.restore(); } return true;
  },
  HER: {hair: 'hers', skin: '#6d6257', c: '#6f6b62', wear: 'kurta', she: true, wide: .84}, YOU: {hair: 'yours', skin: '#b87a4c', c: '#2f4a72', wear: 'shirt', legs: '#34405a'},
  STILLS: {
    gate: () => ({x: 1, v: -79, y: 1.7, h: .16, fov: .95}), road: () => ({x: 24, v: -73.6, y: 1.6, h: -1.57, night: true, lamp: .9, who: (r, y) => Photos.figure(r, -2, 0, -77.4, Desk.HER, {h: 1.6})}), floor: () => ({f: 2, x: -9.6, v: 9.3, y: 1.7, h: 1.6, night: true, lamp: .8}),
    corridor: () => ({f: 2, x: -8.4, v: 9.2, y: 1.45, h: 1.52, p: .06, night: true, lamp: 1.1, who: (r, y) => Photos.figure(r, 5.2, y, 9.2, Desk.HER, {h: PI / 2})}), desk: () => Desk.behind(false),
  },
  behind(late) { const [x, v] = Lore.mine; return {x: x + .55, v: v + (v > 4.5 ? .85 : -.9), y: 2.35 + .45, h: atan2(-1.1, v > 4.5 ? -.9 : .9), p: .62, fov: 1.25, who: r => { Photos.figure(r, x, Own.place.ground(x + .9, v, .6), v, Desk.YOU, {h: -PI / 2, sit: true}); if (late) Photos.figure(r, x - 2.6, .45, v + (v > 4.5 ? -1.2 : 1.2), Photos.LEAD, {h: atan2(2.6, v > 4.5 ? 1.2 : -1.2)}); }}; },
  /** Called with every picture of the game, before it is drawn. */
  frame(dt) {
    if (!Own.scene || !Folk.ready) return; this.t += dt; if (this.clock) { const d = Sky.date(), t = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; if (this.clock.textContent !== t) this.clock.textContent = t; } if (this.orb?.isConnected) this.spin();
    this.calls(dt); this.chatting(dt); const q = this.wait.shift(); if (q) { const [k, c] = q; let had = this.shots.get(k); if (!had) { if (k === 'frame') { had = Photos.paint(Photos.FROM + Photos.N - 1); } else { const s = h_('canvas', {width: 480, height: 270}); if (!this.shoot(this.STILLS[k](), s)) { this.wait.push(q); return; } had = s; } this.shots.set(k, had); } this.copy(had, c); if (k === 'frame') c.classList.add('whole'); return; }
    const v = this.vid; if (!v) return; if (!v.c.isConnected) { this.vid = null; return; } if (!v.play) return; v.t += dt; if ((v.due -= dt) > 0) return; v.due = 1 / 18; const L = v.long; if (v.t >= L) { v.t = 0; v.play = v.k !== 'corridor'; if (!v.play) { v.c.parentNode.classList.add('stopped'); this.watched.add(v.k); return; } } const s = this['clip_' + v.k](v.t, v); if (s) this.shoot(s, v.c); v.done.style.width = `${v.t / L * 100}%`; if (v.t > L * .6) this.watched.add(v.k); const w = (v.words || []).findLast(q => v.t > q[0]); v.sub.textContent = w && v.t < w[0] + 2.6 ? w[1] : '';
  },
  video(k, of) { const c = h_('canvas', {width: 640, height: 360, role: 'img', 'aria-label': Web.VIDEOS[k].t}), done = h_('i'), sub = h_('p'), box = h_('div', {class: 'player'}, c, sub, h_('div', {class: 'line'}, done), Web.VIDEOS[k].live ? h_('em', {}, 'LIVE') : null, h_('span', {class: 'go'}, icon('play', 44))); this.vid = {k, c, of, t: 0, due: 0, play: true, long: {corridor: 27, road: 40, app: 34, live: 60}[k], done, sub, words: {corridor: [[1, 'Rana: Is it on?'], [4, 'Dipu: It’s only a corridor.'], [8, 'Rana: Then you go first.'], [13, 'Dipu: Did you leave that door open?'], [17, 'Rana: Which door?'], [20.4, 'Rana: …Dipu.'], [22.6, 'Dipu: Run. Run!']], app: [[1, '“Good morning! Where would you like to go?”'], [6, '“The gate is right in front of you.”'], [16, '“Keep to the left. The way is clear.”'], [28, '“Somebody is behind you.”']], live: [[9, '(somebody comes in)'], [40, '(nobody has gone out)']], road: []}[k]}; const v = this.vid; box.onclick = () => { if (this.vid !== v) this.vid = v; v.play = !v.play; box.classList.toggle('stopped', !v.play); }; return box; },
  stopVideo() { this.vid = null; },
  clip_corridor(t) {
    const calm = Haunt.calm, run = max(0, t - 22.4), m = min(t, 20) * .52 - (t > 13 && t < 16 ? 0 : 0), k = calm ? 0 : run ? .16 : .028, wob = f => sin(t * f) + .5 * sin(t * f * 2.3 + 1), h = run ? 1.55 + min(1, run / .55) * 3.0 : 1.55 + (t > 13.4 && t < 16 ? .75 * sm(min(1, (t - 13.4) / .8)) * (1 - sm(cl((t - 15.2) / .8))) : 0), x = run ? .4 - max(0, run - .5) * 3 : -10 + m;
    return {f: 2, x: max(-12.5, x), v: 9.25 + .1 * sin(t * .8), y: 1.55 + k * .5 * wob(9), h: h + k * wob(4.1), p: .04 + k * wob(5.3) + (run ? .12 : 0), fov: 1.1, night: true, lamp: t > 19.2 && t < 19.7 ? .05 : 1.1, who: (r, y) => { if (t < 19.6 || run > .9) return; Photos.figure(r, t > 21.6 ? 3.6 : 6.1, y, 9.2, this.HER, {h: t > 21.3 ? -PI / 2 : PI / 2, lean: t > 21.6 ? .25 : 0}); }};
  },
  clip_road(t) { const near = [96, 60, 34, 17][min(3, floor((this.roads = (this.roads || 0) + 1 / 720 * .9))) % 4]; return {x: 60, v: -80.9, y: 1.5, h: -1.47, p: .02, fov: .85, night: true, lamp: .75, who: r => { const p = Folk.ready ? [60 - near, -80.9 + near * .125] : null; if (p && !(t % 11 > 10.6)) Photos.figure(r, p[0], 0, p[1] - 3, this.HER, {h: PI / 2}); }}; },
  clip_app(t) { const k = min(1, t / 26), a = [[1.9, -69], [1.9, -59], [3.4, -52], [5.4, -40], [3.8, -29], [-2.2, -16], [0, -5]], i = min(a.length - 2, floor(k * (a.length - 1))), f = k * (a.length - 1) - i, x = mix(a[i][0], a[i + 1][0], f), v = mix(a[i][1], a[i + 1][1], f), b = a[min(a.length - 1, i + 1)], to = i < a.length - 2 ? a[i + 2] : [0, 6], h0 = atan2(b[0] - a[i][0], b[1] - a[i][1]), h1 = atan2(to[0] - b[0], to[1] - b[1]); return {x, v, y: 1.62 + .02 * abs(sin(t * 5)), h: h0 + ang(h1 - h0) * f * f, p: .03, fov: 1.1}; },
  clip_live(t) { return {...this.behind(t > 9), night: false}; },
  spin() { const g = this.orb.getContext('2d'), t = Haunt.calm ? 1 : this.t; g.clearRect(0, 0, 220, 220); for (let i = 0; i < 260; i++) { const y = 1 - 2 * (i + .5) / 260, r = Math.sqrt(1 - y * y), a = i * 2.4 + t * .5, z = cos(a) * r, x = sin(a) * r; g.globalAlpha = .35 + .5 * (z + 1) / 2; g.fillStyle = z > .3 ? '#cfd4ff' : '#8f7bff'; g.beginPath(); g.arc(110 + x * 84, 110 + y * 84, 1.1 + 1.1 * (z + 1), 0, 7); g.fill(); } g.globalAlpha = 1; },

  // ---- The phone ----
  start(k) { this.app = k; this.apps.hidden = false; const box = h_('div', {class: 'body'}); this.apps.replaceChildren(box); this.apps.dataset.app = k; const leave = () => this.leave(); if (k === 'web') this.small = new Browser(box, {phone: true, leave}); else if (k === 'xocial') this.small = new Browser(box, {phone: true, only: true, at: 'xocial', leave}); else this[k === 'chats' ? 'chatList' : 'callList'](box); },
  leave() { this.hang(); if (this.vid?.of === this.small) this.vid = null; this.small = null; this.app = ''; this.apps.hidden = true; this.apps.replaceChildren(); this.log_ = null; },
  head(t, back, sub) { return h_('header', {class: 'head'}, h_('button', {'aria-label': 'Back', on: back}, icon('back')), h_('div', {}, h_('b', {}, t), sub ? h_('small', {}, sub) : null)); },
  /** A line at the top of the phone's screen. */
  ping(who, t) { const e = document.getElementById('ping'); e.replaceChildren(h_('b', {}, who), h_('span', {}, t)); e.hidden = false; e.classList.add('on'); clearTimeout(this.pinged); this.pinged = setTimeout(() => { e.lastChild.textContent = 'This message was deleted'; this.pinged = setTimeout(() => { e.classList.remove('on'); e.hidden = true; }, 3500); }, 4200); if (!this.on) this.use.hint(Touch.on ? 'A message on your phone.' : 'A message on your phone. H opens its home screen.', 6); e.onclick = () => { e.hidden = true; clearTimeout(this.pinged); this.start('chats'); }; },
  // Calls: nobody ever answers
  PEOPLE: [['Unknown', '3 missed calls, 03:03', ['Calling…', 'Ringing…', 'You can hear it ring. It’s in this building.', 'No answer.']], ['Ma', 'Mobile', ['Calling…', 'Ringing…', 'Ringing…', 'No answer.']], ['Bikram', 'Office', ['Calling…', 'Ringing…', 'Declined.']], ['Ponit', 'Desk beside mine', ['Calling…', 'Ringing…', 'Ponit: write me. calls don’t scale']], ['Joy', 'Mobile', ['Calling…', 'Ringing…', 'No answer.', 'Joy: can’t talk. they’re here']], ['Mampi', 'Mobile', ['Calling…', 'The number you’re calling is switched off.']], ['Reception', 'Office', ['Calling…', 'Ringing…', 'Ringing…', 'Zero seconds. Call ended.']], ['Director', 'Office', ['Calling…', 'This number can’t be reached from your line.']], ['Security, gate', 'Emergency', ['Calling…', 'Ringing…', 'Ringing…', 'Ringing…', 'No answer.']], ['Hostel', 'Office', ['Calling…', 'Busy.']], ['Sujit (old developer)', 'Last seen a year ago', ['Calling…', 'Ringing…', 'Somewhere near you a drawer hums.', 'No answer.']], ['Me', 'This phone', ['Calling…', 'Busy. You’re already on a call.']]],
  callList(box) { const list = h_('div', {class: 'list'}, this.PEOPLE.map(p => h_('button', {class: p[0] === 'Unknown' ? 'missed' : '', on: () => this.dial(p, box)}, h_('i', {style: `background:hsl(${p[0].length * 61 % 360} 38% 44%)`}, p[0][0]), h_('div', {}, h_('b', {}, p[0]), h_('small', {}, p[1])), icon('phone', 20)))); box.replaceChildren(this.head('Phone', () => this.leave()), list); },
  dial(p, box) { const what = h_('p', {}, p[2][0]); box.replaceChildren(h_('div', {class: 'dial'}, h_('i', {}, p[0][0]), h_('h2', {}, p[0]), what, h_('button', {'aria-label': 'Hang up', on: () => { this.hang(); this.callList(box); }}, icon('phone', 28)))); this.call = {p, what, i: 0, t: 0, tone: 0, box}; },
  hang() { this.call = null; },
  calls(dt) { const c = this.call; if (!c) return; c.t += dt; const step = c.p[2][c.i], last = c.i === c.p[2].length - 1; if (/ing…$/.test(step) && c.i && (c.tone -= dt) <= 0) { c.tone = 3; this.ring(); } if (!last && c.t > (c.i ? 5.2 : 2.2)) { c.t = 0; c.what.textContent = c.p[2][++c.i]; if (c.i === c.p[2].length - 1) c.p[1] = 'Not answered'; } else if (last && c.t > 4.5) { this.hang(); this.callList(c.box); } },
  ring() { const c = Voice.ctx; if (!c || !Voice.on || App.quietly || c.state !== 'running') return; const g = c.createGain(), t = c.currentTime; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.022, t + .03); g.gain.setValueAtTime(.022, t + 1); g.gain.linearRampToValueAtTime(0, t + 1.05); g.connect(c.destination); for (const f of [400, 450]) { const o = c.createOscillator(); o.frequency.value = f; o.connect(g); o.start(t); o.stop(t + 1.1); } },
  // The group: [who, when, what]; what null: deleted; what a word with # before it: a picture
  chatList(box) { const g = this.group(), rows = [['XIELIT Official Group', g.out ? 'You’re no longer a member' : g.log.at(-1)[2] === null ? 'This message was deleted' : String(g.log.at(-1)[2]).replace(/^#.*/, 'Photo'), () => this.talk('group', box)], ['NGIN SmartQrNav', 'You: did you push 303a?', () => this.talk('ngin', box)], ['Ma', 'Eat something warm.', () => this.talk('ma', box)], ['Joy', 'sorry wrong chat', () => this.talk('joy', box)], ['Ponit', 'cricket?', () => this.talk('ponit', box)], ['+91 ••••• ••303', 'You: You: You:', () => this.talk('self', box)]]; box.replaceChildren(this.head('Xhatsapp', () => this.leave()), h_('div', {class: 'list'}, rows.map(([n, l, f]) => h_('button', {on: f}, h_('i', {style: `background:hsl(${n.length * 53 % 360} 36% 42%)`}, n[0]), h_('div', {}, h_('b', {}, n), h_('small', {}, l)))))); this.log_ = null; },
  /** Other gossip on every visit, always the same end. */
  group() {
    if (this.chat) return this.chat; const pick = (a, n) => a.map(q => [random(), q]).sort((x, y) => x[0] - y[0]).slice(0, n).map(q => q[1]), day = [['Rupa', '09:41', 'Good morning all. Bus is late.'], ['Officer', '09:58', 'Whoever took my stapler.'], ['Mr. Saha', '10:12', 'Yearbook 2019 is overdue. Since 2019.'], ['Joy', '10:20', 'who’s bringing biscuits'], ['Mampi', '10:21', 'you ate them'], ['Rupa', '11:05', 'Please don’t write in the register after six.'], ['Assistant', '11:30', 'Meeting. Please be quiet on the second floor.'], ['Tuli', '12:10', 'coffee. anyone. please'], ['Officer', '12:31', 'The blue lamp is broken again. We need it.'], ['Bikram', '12:32', 'wrong group'], ['Officer', '12:32', null]], odd = [['Assistant', 'Yesterday', 'Measurements received. Jacket fits.'], ['Assistant', 'Yesterday', null], ['Officer', 'Yesterday', 'does he know?'], ['Joy', 'Yesterday', null], ['Mr. Saha', 'Yesterday', 'It was a good year. It’s always a good year.'], ['~ unknown', 'Yesterday', '03:03'], ['Guard', 'Yesterday', 'one came in, nobody went out'], ['Rupa', 'Yesterday', null]];
    return this.chat = {out: false, i: 0, t: 0, log: [['', 'Yesterday', 'Assistant changed the group’s picture'], ...pick(odd, 4), ['Assistant', 'Yesterday', '#frame'], ['Assistant', 'Yesterday', 'This year’s. One seat to go.'], ['Joy', 'Yesterday', null], ...pick(day, 5).sort((a, b) => a[1] < b[1] ? -1 : 1)], next: [[3.5, 'Officer 2', 'when is the ritual?'], [4.2, 'Officer 2', null, true], [2.4, 'Rupa', 'This is the big group!!'], [3, 'Rupa', null, true], [2.6, 'Bikram', 'they’re online'], [2.4, 'Bikram', null, true], [2.2, '', pick(['Assistant removed you', 'Officer removed you', 'Joy removed you', 'Rupa removed you'], 1)[0]]]};
  },
  chatting(dt) { const g = this.chat; if (!g || g.out || !this.log_) return; const n = g.next[g.i]; if ((g.t += dt) < n[0]) return; g.t = 0; g.i++; const d = Sky.date(), at = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; if (n[3]) { g.log.at(-1)[2] = null; } else g.log.push([n[1], at, n[2]]); if (g.i === g.next.length) g.out = true; if (n[2] === 'when is the ritual?') Folk.know.add('four'); this.fill(g); },
  fill(g) { const e = this.log_; e.replaceChildren(...g.log.map(([who, at, t]) => !who ? h_('p', {class: 'note'}, t) : h_('div', {class: who === 'You' ? 'mine' : ''}, who === 'You' ? null : h_('b', {style: `color:hsl(${who.length * 71 % 360} 45% 38%)`}, who), t === null ? h_('span', {class: 'gone'}, icon('ban', 14), 'This message was deleted') : /^#/.test(t) ? this.photo(t.slice(1)) : h_('span', {}, t), h_('small', {}, at)))); if (this.foot) this.foot.replaceChildren(g.out ? 'You can’t send messages to this group because you’re no longer a member.' : 'Only admins can send messages.'); e.scrollTop = 1e6; },
  CHATS: {ngin: ['NGIN SmartQrNav', 'You, Sujit', [['You', 'Mon', 'orb looks great now'], ['You', 'Mon', 'are you in today?'], ['You', 'Tue', 'they say you left. you didn’t say anything'], ['You', 'Wed', 'did you push 303a?'], ['Sujit', '03:03', 'check the last picture'], ['You', '03:04', 'where are you??'], ['', '', 'Sujit’s phone is off since last year']], 'Not delivered'], ma: ['Ma', 'online', [['Ma', '08:10', 'Did you eat?'], ['You', '08:12', 'yes Ma'], ['Ma', '08:12', 'Eat something warm.'], ['Ma', '08:15', 'Somebody from your office was here for your measurements. Very polite people.'], ['Ma', '08:16', 'Come home for the 28th.']], 'Message Ma'], joy: ['Joy', 'typing…', [['Joy', '10:02', 'is it tonight'], ['Joy', '10:02', null], ['Joy', '10:03', 'sorry wrong chat'], ['You', '10:04', 'what’s tonight?'], ['Joy', '10:09', 'cricket'], ['You', '10:09', 'there’s no cricket'], ['Joy', '10:31', null]], 'Message Joy'], ponit: ['Ponit', 'online', [['Ponit', '09:44', 'update?'], ['You', '09:50', 'two people couldn’t find the start button'], ['Ponit', '09:50', 'tell them where it is'], ['You', '09:52', 'that’s what the screen is for'], ['Ponit', '09:53', 'the screen is for the output'], ['Ponit', '10:15', 'I made the graph smaller. you’re welcome'], ['You', '10:16', 'what does that change?'], ['Ponit', '10:16', 'the size'], ['Ponit', '10:31', 'is your moon always this big'], ['Ponit', '10:32', 'cricket?'], ['You', '10:32', 'no']], 'Message Ponit'], self: ['+91 ••••• ••303', 'last seen 03:03', [['You', '03:03', 'come up'], ['You', '03:03', 'you forgot your charger'], ['You', '03:03', 'You: come up'], ['', '', 'This is your own number']], 'You can’t message yourself']},
  talk(k, box) { const log = h_('div', {class: 'log'}), foot = this.foot = h_('footer', {}); if (k === 'group') { const g = this.group(); box.replaceChildren(this.head('XIELIT Official Group', () => this.chatList(box), g.out ? '' : 'Assistant, Bikram, Director, Joy, Mampi, Officer, Rupa, You'), log, foot); this.log_ = log; this.fill(g); } else { const [n, s, l, f] = this.CHATS[k]; box.replaceChildren(this.head(n, () => this.chatList(box), s), log, foot); this.log_ = log; this.fill({log: l, out: false}); this.log_ = null; foot.textContent = f; } log.scrollTop = 1e6; },
};
