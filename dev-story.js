'use strict';
// What happens after a push (dev.js holds the repositories): the build server, the app on the phone, the pull request by 303,
// and Pintu, who writes when something is gone or broken. The files are only read here (check.js), never run.
Object.defineProperties(Dev, Object.getOwnPropertyDescriptors({
  /** The ways home: which ending, from, to, when it opens, why. Never say more about them than this. */
  WAYS: [['loop', 'the gate', 'the gate', '02:50', 'on foot, without the charger'], ['calm', 'your desk', 'morning', '04:00', "don't get up"], ['shift', 'a corridor', 'the guard', '04:00', "don't sit, don't hide"], ['pintu', 'a cupboard', 'the library', '04:00', 'somebody else goes first'], ['willing', 'behind the admin building', 'the platform', 'after him', 'ask the old man'], ['lastday', 'the lobby', 'the road', 'with both', 'key and charger. nobody left inside']],
  /** The files that do something once they are on the phone. */
  FOUR: ['android-app/Texts.kt', 'android-app/AuraOrb.kt', 'backend/route.py', 'backend/night.py'], NIGHT: 'backend/night.py', ACTIONS: 'gitea/pintu/smartqrnav/actions',
  t: 0, n: 40, builds: [], app: null, good: null, ready: null, asks: 0, askIn: 0, story: {log: []}, once: new Set(), mail: [], sat: 0, worn: null, paths: [], silly: false, trip: 0,

  /** What the server and the phone remember; [d] is the save. */
  load(d) {
    const g = this.repos_.smartqrnav; this.story = {asked: false, merged: false, thanked: 0, log: [], ...d?.story}; this.app = d?.app || null; this.good = d?.good || null; this.n = d?.n || 40; this.builds = (d?.builds || [{n: 40, id: g.full('0beafb3aa3')}]).filter(b => g.all.has(b.id)); g.pushed = (b, id, old) => this.pushed(b, id, old); this.loadMail(d); if (this.off) return;
    if (this.story.log.at(-1) === 'close') this.story.log.push('open'); this.mend(); const b = this.builds.findLast(q => q.mine); if (b && !b.seen && b.n > (this.app?.n || 0) && !this.result(b).bad.length) this.ready = b;
  },
  kept() { return {n: this.n, builds: this.builds.map(({n, id, mine, seen}) => ({n, id, mine, seen})), app: this.app, good: this.good, story: this.story, ...this.keptMail()}; },
  /** Nothing of the story happens now. [scene]: Pintu's own bug counts as well (backend.js). */
  quiet(scene = true) { return this.off || Endings.on || Endings.isPintuTaken() || Trap.on || Haunt.on || Haunt.frozen || scene && Backend.started && !Backend.finished; },
  /** Pintu writes: [key] once per visit, [s] seconds from now at the earliest. */
  tell(key, t, s = 2) { if (this.off || this.once.has(key)) return; this.once.add(key); this.mail.push([this.t + s, t]); },

  // ---- Builds ----
  check(tree) { return [...Check.build(tree), ...this.FOUR.filter(p => !(p in tree)).map(p => [p, 0, 'No such file or directory'])]; },
  /** Does the route run backwards? The bug Pintu's scene is about doesn't count. */
  off_(t = '') { return Check.route(t) === false && t.trim() !== DevSeed.ROUTE.bug.trim(); },
  result(b) { if (!b.res) { const T = this.repos.smartqrnav.tree(b.id); b.res = {bad: this.check(T), tests: Check.tests(T)}; } return b.res; },
  add(b) { this.builds.push(b); if (this.builds.length > 12) this.builds.shift(); return b; },
  /** Somebody has pushed from this computer. What it gives is printed below the push. */
  pushed(branch, id, old) {
    if (this.off) return ''; if (branch !== 'main') return this.side(branch, id, old); if (!id) return ''; const g = this.repos.smartqrnav; if (old && !g.has(id, old)) { const now = new Set(g.past(id)); if (g.past(old).some(k => !now.has(k) && g.all.get(k).who === 'pintu')) this.tell('gone', 'bro where is my commit?? my two lines were there', 4); }
    this.settle(); const b = this.add({n: ++this.n, id, mine: true, runs: true}); Backend.after(7, () => this.done(b)); return `remote: Build #${b.n} started: git.xielitagt.in/pintu/smartqrnav/actions`;
  },
  done(b) {
    b.runs = false; const red = this.result(b).bad.length; if (red) this.tell('red', 'bro the app build is red. I didn\'t touch anything', 4); else if (b.n > (this.app?.n || 0)) { this.ready = b; this.asks = this.askIn = 0; } if (!red) this.readMail(b);
    if (Desk.on) Desk.toast('web', 'Gitea', `Build #${b.n} ${red ? 'failed' : 'passed'}`, () => Desk.go(`${this.ACTIONS}/${b.n}`)); this.save(); this.changed();
  },
  /** The build an .apk is from, or nothing. */
  apk(file) { const n = +file.match(/^smartqrnav-1\.9\.(\d+)\.apk$/)?.[1]; return this.builds.find(b => b.n === n && !b.runs && !this.result(b).bad.length); },
  /** What was pushed last time doesn't work: Pintu has put the last good text back. */
  mend() {
    const g = this.repos_.smartqrnav, main = g.server.main, T = g.tree(main), route = 'backend/route.py', bad = new Set(this.check(T).map(q => q[0])); if (this.off_(T[route])) bad.add(route); if (this.app && this.off_(this.app.tree[route])) this.app = this.good; if (!bad.size) return;
    const fine = (p, t) => t !== undefined && !Check.build({[p]: t}).length && !(p === route && this.off_(t)), past = [...g.past(main), g.full('0beafb3aa3')], set = {}; for (const p of bad) { const k = past.find(q => fine(p, g.tree(q)[p])); set[p] = k ? g.tree(k)[p] : null; }
    if (!Object.keys(T).length) Object.assign(set, g.tree(past.find(q => this.FOUR.every(p => p in g.tree(q)))), set); // everything was gone
    this.pintu('revert', set); const env = g.work['.env']; g.fresh(); g.work['.env'] = env; this.save(); this.tell('revert', 'bro I pressed revert. first time it worked', 12);
  },

  // ---- The app on the phone ----
  install(b) { const T = this.repos.smartqrnav.tree(b.id); this.app = {n: b.n, tree: Object.fromEntries(this.FOUR.map(p => [p, T[p]]))}; if (!this.off_(T['backend/route.py'])) this.good = this.app; b.seen = true; if (this.ready === b) this.ready = null; this.save(); if (App.phase !== 'home') App.reset(); },
  /** Puts what is installed into the app; null: as it came. */
  wear(app) {
    this.worn = app; const o = this.first ??= {where: L.where, guide: L.guide, idle: [...IDLE]}, T = app?.tree || {}, word = k => (T[this.FOUR[0]] || '').match(new RegExp(`^\\s*const\\s+val\\s+${k}\\s*=\\s*"((?:[^"\\\\]|\\\\.)*)"`, 'm'))?.[1].replace(/\\n/g, ' ').replace(/\\(.)/g, '$1').trim().slice(0, 80);
    L.where = word('WHERE') || o.where; L.guide = word('GUIDE') || o.guide; Voice.still = new Set(); for (const [now, was] of [[L.where, o.where], [L.guide, o.guide]]) if (now !== was) this.mute(now);
    const c = (T[this.FOUR[1]] || '').match(/^\s*val\s+CALM\s*=\s*Color\(0xff([0-9a-f]{6})\)/mi)?.[1].toLowerCase(); IDLE.splice(0, 3, ...(c && c !== '8f7bff' ? [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16)) : o.idle));
    const seen = new Set(); this.paths = Check.ways(T[this.NIGHT]).map(w => ({...w, id: this.WAYS.find(q => q[1] === w.a && q[2] === w.b)?.[0]})).filter(w => w.id && !seen.has(w.id) && seen.add(w.id)); this.silly = this.off_(T['backend/route.py']); this.homeStep = 0;
  },
  /** Words nobody has recorded: they can only be read. */
  mute(t) { for (const s of t.split(/(?<=[.!?]) /)) Voice.still.add(s); },
  notice(t, then) { const n = `SmartQrNav 1.9.${this.ready.n}`; Desk.remind(n, t, 'now', 14000); document.getElementById('ping').onclick = () => { Desk.clearPing(); then(); Desk.remind(n, 'Updated', 'now', 3500); }; },
  get walked() { try { const l = JSON.parse(localStorage.getItem('sim_endings') || '[]'); return this.WAYS.map(w => w[0]).filter(k => l.includes(k)); } catch { return []; } },
  /** "Take me home": answered in writing only. true: it was. */
  home(s) {
    const W = this.paths; if (!W.length || !/ home /.test(s) || App.phase === 'go' || Led.on) return false; const had = this.walked, left = W.filter(w => !had.includes(w.id)); if (this.t - (this.homeAt ?? -99) > 90 || this.homeStep > left.length + 1) this.homeStep = 0; this.homeAt = this.t; const i = left.length ? this.homeStep++ : 0, w = left[i - 1];
    const t = !i ? `Home. ${W.length} way${W.length > 1 ? 's' : ''}, ${W.length - left.length} walked.${left.length ? '' : ' Go home.'}` : w ? `From ${w.a}. Opens ${w.opens}. Costs ${w.cost < 1 ? 'nothing. I don\'t believe it' : w.cost}.` : "That's all of them. I think."; Voice.stop(); this.mute(t); App.caption = App.last = t; Voice.beep([[520, .08], [660, .1]]); return true;
  },

  // ---- The pull request ----
  /** 303 opens it, and Pintu pushes something to the same place. */
  knock() {
    const g = this.repos.smartqrnav, main = g.server.main, at = /^WAYS = \[\n/m, now = this.file(this.NIGHT) || '', T = at.test(now) ? now : DevSeed.NIGHT, had = this.walked, put = l => T.replace(at, m => `${m}${l.join('\n')}\n`), d = new Date(g.now()); d.setHours(3, 3, 0, 0); this.story.asked = true; let free = false;
    const rows = [...this.WAYS.filter(w => had.includes(w[0])), ...this.WAYS.filter(w => !had.includes(w[0]))].map(([k, a, b, o, why]) => { const known = had.includes(k), cost = known || free ? 1 : 0; if (!known) free = true; return `    edge("${a}", "${b}", opens="${o}", cost=${cost}),  # ${why}${known ? ' (walked)' : ''}`; });
    g.pulls[15] = g.make('fix(route): there is a way\n\nThere are several. Closes #11.', g.with(g.tree(main), {[this.NIGHT]: put(rows)}), [main], ['303', 'sujit@xielitagt.in'], d.getTime()); this.pintu('update', {[this.NIGHT]: put(['    edge("main gate", "home", opens="always", cost=1),  # pintu: keep it simple'])});
    Desk.toast('web', 'Gitea', '303 opened a pull request', () => Desk.go('gitea/pintu/smartqrnav/pulls/15')); this.tell('who', 'bro who is this 303? he sent one PR. code is so clean, so it\'s not mine', 6);
  },
  /** The way in the pull request that costs nothing. */
  get toll() { const g = this.repos.smartqrnav, id = g.pulls[15]; return id && Check.ways(g.tree(id)[this.NIGHT]).find(w => w.cost < 1); },
  /** Is it in now? And has somebody written what it costs? */
  settle() {
    const g = this.repos.smartqrnav, S = this.story, W = Check.ways(this.file(this.NIGHT)), pr = g.pulls[15]; if (!S.merged && (pr && g.has(g.server.main, pr) || this.WAYS.every(q => W.some(w => w.a === q[1] && w.b === q[2])))) S.merged = true;
    const z = S.merged && !S.thanked && this.toll, w = z && W.find(q => q.a === z.a && q.b === z.b); if (w?.cost >= 1) S.thanked = w.cost;
  },
  shut(close) { this.story.log.push(close ? 'close' : 'open'); this.save(); this.changed(); },
  /** The button on Gitea: what "git merge" and "git push" would do. */
  merge(p) { const g = this.repos.smartqrnav, main = g.server.main, {tree, bad} = g.blend(p.id, g.fork(main, p.id), p.from, g.tree(main)); if (bad.length || this.off) return; g.server[p.to] = g.make(`Merge pull request '${p.title}' (#${p.num}) from ${p.from} into ${p.to}`, tree, [main, p.id]); this.pushed(p.to, g.server[p.to], main); this.save(); this.changed(); },
  /** What is said below a pull request: [who, words, is it only a note]. */
  talk(p) { if (p.mine) return [...(p.mine.said ? [['pintu', 'looks good bro. I didn\'t read it']] : []), ...(p.merged ? [['you', 'merged this', true]] : [])]; if (p.num !== 15) return []; const S = this.story; return [['pintu', 'so clean code. I got scared'], ...S.log.flatMap((k, i) => k === 'open' ? [['303', 'reopened this', true]] : [['you', 'closed this', true], ...(i ? [] : [['303', 'Okay. It will still be true.']])]), ...(p.merged ? [['you', 'merged this', true]] : []), ...(S.thanked ? [['303', `${S.thanked}. That's about right.`]] : [])]; },

  // ---- Every frame (main.js) ----
  /** [w]: what only main.js knows: a tour, the title page, the phone in their hand. */
  tick(dt, w) {
    this.t += dt; if (!this.repos_) { if (this.had === undefined) try { this.had = !!localStorage.getItem(this.KEY); } catch { this.had = false; } if (this.had && Own.on) this.repos; }
    const app = Own.on && !this.off && !w.tour && !Led.on ? this.app : null; if (app !== this.worn) this.wear(app);
    if (this.silly && App.phase === 'go') { this.trip += dt; if (this.trip > 6 && this.trip < 1e6 && !Voice.busy) { this.trip = 1e6; const t = 'You have passed the Roundabout. Again.'; this.mute(t); App.caption = t; } } else this.trip = 0;
    if (!Own.on || !this.repos_ || this.off) return;
    this.chatMail();
    if (this.mail.length && this.mail[0][0] <= this.t && !this.quiet() && !Backend.busy && !w.title) { const [, t] = this.mail.shift(); if (Desk.on) Backend.sendPintu([t]); else Desk.pushNpcDm('Pintu', 'Pintu', t); }
    if (Desk.on) { if (!Desk.starts && !this.story.asked && !this.story.merged && Folk.here && !this.quiet() && (this.sat += dt) > 40) { this.sat = 0; const n = this.walked.length; if (n && n < this.WAYS.length) this.knock(); } return; }
    if (this.ready && (this.askIn -= dt) <= 0 && App.phase !== 'go' && !App.sos && !w.tour && !w.title && w.hand && !this.quiet(false) && document.getElementById('ping').hidden) { const b = this.ready; this.notice('Tap to update', () => this.install(b)); this.askIn = 60; if (++this.asks > 1) { b.seen = true; this.ready = null; this.save(); } }
  },
}));
