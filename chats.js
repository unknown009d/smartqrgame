'use strict';
// Xhatsapp as it happens: who writes when, how long an answer takes, and what one can say. The words are in chat-words.js, the window is in pc.js.
//   A chat keeps [tree]: what one can say now, and what comes back for each of it. Its labels are the chips below the chat.
//   Nobody answers at once: first they read it, then they type, and long lines take longer. Who has just written is quicker.
//   One talk is there in the morning, the others come while the game goes on: two people, a picture of the machine, something in the official group.
const Chats = {
  on: false, KEY: 'sim_chats_day', TIMES: [170, 400, 640, 890, 1160], t: 0, i: 0, line: [], seq: 0, news: [],
  get n() { return Days.n; },
  get gone() { return Days.gone; },
  init() {
    if (typeof Visit !== 'undefined' && Visit.on) return; this.on = true; const D = this;
    for (const [i, [who, l]] of Words.HEARD.entries()) Talk.chats.push({id: 'film' + i, who, l}); PAPERS.push(...Words.PAPERS);
    try { const k = JSON.parse(sessionStorage.getItem(this.KEY) || 'null'); if (k?.n === this.n) { this.i = k.i; this.t = k.t; this.had = !!sessionStorage.getItem('sim_xhatsapp_v1'); } } catch { /* then it's the morning */ }
    const was = Desk.ensureChats; Desk.ensureChats = function () { const first = !this.chats, C = was.call(this); if (first) D.morning(C); return C; };
  },
  keep() { try { sessionStorage.setItem(this.KEY, JSON.stringify({n: this.n, i: this.i, t: round(this.t)})); } catch { /* then they write once more */ } },
  today() { return Words.DAYS[this.n % Words.DAYS.length].filter(([k]) => !(this.gone && (k === 'pintu' || k === 'cricket'))); },
  /** The first look at the chats today: yesterday's talk is yesterday's, and somebody has written. */
  morning(C) {
    const chips = C.pintu?.chips; for (const k of Object.keys(Words.ASK)) if (C[k] && !C[k].tree) this.idle(k, C[k]); if (!this.n && C.pintu && !C.pintu.gitStage && !this.gone) C.pintu.chips = chips; if (this.had || Trap.on) return; this.had = true;
    if (this.n) { const yes = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][(Sky.today().getDay() + 6) % 7]; for (const [k, c] of Object.entries(C)) if (!/^(ngin|self|unknown)$/.test(k)) { for (const q of c.log) if (/^\d\d:\d\d$/.test(q[1]) || q[1] === 'Yesterday') q[1] = yes; c.unread = 0; } }
    const q = this.today()[0]; if (q) { const c = C[q[0]], z = c.log.findLast(l => /^\d\d:/.test(l[1]))?.[1], m = max(300, min(Sky.shown() - 2, max(560 + this.n * 37 % 50, z ? +z.slice(0, 2) * 60 + +z.slice(3) + 18 : 0))); this.say(q[0], c, q[1], `${String(floor(m / 60)).padStart(2, '0')}:${String(floor(m % 60)).padStart(2, '0')}`); } this.i = 1; this.keep();
  },
  // ---- A talk ----
  /** [node]: a line, lines, or [line(s), [say, node], …]. */
  parts(node) { if (typeof node === 'string' || node === null) return [[node], null]; const at = node.findIndex(q => Array.isArray(q) && !this.lines_(q)); if (Array.isArray(node[0])) return [node[0], node.slice(1)]; return at < 0 ? [node, null] : [node.slice(0, at), node.slice(at)]; },
  /** Whether that's a list of lines, and not [what one says, what comes back]. */
  lines_(q) { return q.length < 2; },
  set(c, tree) { c.tree = tree?.length ? tree : null; if (c.tree) c.chips = c.tree.map(q => q[0]); },
  /** Nothing is going on: two things they could begin with. */
  idle(k, c) { const all = Words.ASK[k]; if (!all) { c.tree = null; c.chips = []; return; } const said = c.asked ||= [], n = all.length, free = all.map((q, i) => all[(i + this.n * 2) % n]).filter(q => !said.includes(q[0])); this.set(c, free.slice(0, 2)); if (!free.length) { c.tree = null; c.chips = []; } },
  /** They have written that, without anybody waiting for it. */
  say(k, c, node, at) { const [l, tree] = this.parts(node); for (const t of l) { const [who, text] = this.who(c, t); c.log.push([who, at, text]); c.unread = (c.unread || 0) + 1; } this.set(c, tree); if (!tree) this.idle(k, c); if (k === 'pintu' && c.gitStage === 3) { c.gitStage = 4; c.online = true; c.status = 'online'; } },
  who(c, t) { const m = c.isGroup && /^([A-Z][A-Za-z. 0-9]*): ([^]*)$/.exec(t || ''); return m ? [m[1], m[2]] : [c.name, t]; },
  /** Something one could say was said: what comes back. Null: it wasn't one of those. */
  pick(k, c, text) { const q = c.tree?.find(z => z[0] === text); if (!q) return null; if (Words.ASK[k]?.includes(q) || Words.ASK[k]?.some(z => z[0] === text)) (c.asked ||= []).push(text); const [lines, tree] = this.parts(q[1]); return {lines, tree: tree || 'idle'}; },
  /** They have typed something of their own. */
  own(k, c, text) {
    const s = text.toLowerCase().replace(/’/g, "'"), n = c.said_ = (c.said_ || 0) + 1, turn = (a, z) => { const u = (c.used ||= {}), i = u[z] = ((u[z] ?? -1) + 1) % a.length; return a[i]; };
    if (c.isGroup) { for (const [i, [re, l]] of Words.GROUP_ABOUT.entries()) if (re.test(s)) return {lines: turn(l, 'g' + i)}; return {lines: turn(Words.ELSE[k] || [[null]], 'x')}; }
    for (const [i, [re, l]] of Words.ABOUT.entries()) if (re.test(s) && (l[k] || l[''])) { const a = turn(l[k] || l[''], i); return {lines: [a]}; }
    if (c.back?.length) return {lines: [turn(c.back, 'b')]}; return {lines: turn(Words.ELSE[k] || [['okay'], [null]], 'x'), n};
  },
  // ---- How long it takes ----
  slow(k) { return {ma: 1.7, boss: 2, bikram: 1.4, mr_saha: 1.8}[k] || (/^officer/.test(k) ? 1.6 : 1); },
  typing(k, t) { return t && t[0] === '#' ? 2.5 + 2 * random() : min(10, 1.1 + (t || '').length / 11) * (.8 + .5 * random()) * min(1.5, this.slow(k)); },
  /** An answer: [lines], and what one can say after them. */
  answer(k, c, res) {
    const now = performance.now(), warm = now - (c.last ?? -1e9) < 8e4, old = c.pending?.lines ? c.pending : null; let lines = (old ? old.lines.slice(old.at) : []).concat(res.lines).filter(t => !(this.gone && /^Pintu: /.test(t || ''))); c.last = now;
    if (res.tree === 'idle') this.idle(k, c); else if (res.tree) this.set(c, res.tree); else if (res.chips !== undefined) { c.tree = null; c.chips = res.chips; }
    if (lines.length > 1) lines = lines.filter(t => t !== null); c.typing = false; c.pending = {lines, at: 0, see: (warm ? 1.4 + 3.6 * random() : 5 + 13 * random()) * this.slow(k), gap: 0, t: 0, then: res.then};
  },
  /** One moment of it; true when there's something new to see. */
  step(k, c, dt) {
    const p = c.pending, next = () => { const t = p.lines[p.at]; if (t === undefined || t === null) { c.pending = null; c.typing = false; p.then?.(); Desk.saveChats(); return; } p.gap = (c.isGroup ? 1 + 3 * random() : .5 + 1.4 * random()); p.t = this.typing(k, this.who(c, t)[1]); };
    if (p.see > 0) { if ((p.see -= dt) > 0) return false; for (const q of c.log) if (q[3]) q.length = 3; next(); return true; }
    if (p.gap > 0) { if ((p.gap -= dt) > 0) return false; c.typing = true; c.typist = c.isGroup ? this.who(c, p.lines[p.at])[0] : ''; return true; }
    if ((p.t -= dt) > 0) return false; const [who, t] = this.who(c, p.lines[p.at++]); c.typing = false; c.last = performance.now(); this.came(k, c, who, t); next(); return true;
  },
  /** A line has come: heard where one looks, and shown at the top of the screen everywhere else. */
  came(k, c, who, t) { c.log.push([who, Desk.nowTime(), t]); if (Desk.sees(k)) { Desk.msgSound(true); return; } c.unread = (c.unread || 0) + 1; const s = t[0] === '#' ? 'Photo' : t; if (Desk.on) Desk.toast?.('chats', c.name, c.isGroup ? `${who}: ${s}` : s, k); Desk.ping(c.name, c.isGroup ? `${who}: ${s}` : s, k, true); },
  /** Somebody begins: their lines, one after the other. */
  begin(k, node) { const c = Desk.ensureChats()[k]; if (!c || c.blocked || c.pending || c.typing || c.storyChips || c.cards) return false; const [lines, tree] = this.parts(node); if (k === 'pintu' && c.gitStage) { if (c.gitStage < 3) return false; c.gitStage = 4; c.online = true; c.status = 'online'; } this.answer(k, c, {lines, tree: tree || 'idle'}); c.pending.see = .1; return true; },
  /** A message from somebody of the campus: [node] as above, [back]: what they say to something one types oneself. */
  from(npc, name, node, back) { if (npc === 'Pintu' && this.gone) return; const k = Desk.ensureNpcChat(npc, name), c = Desk.ensureChats()[k]; if (back) c.back = back; if (!this.begin(k, node)) { const [l] = this.parts(node); for (const t of l) this.came(k, c, c.name, t); Desk.syncChats(); } },
  // ---- The official group ----
  /** Lines that come there one after the other: [[who, what], …]. */
  post(l, wait = 0) { this.news.push({l: l.filter(q => !(this.gone && q[0] === 'Pintu')), i: 0, t: wait}); },
  /** The same picture taken now: with the time of now on the screen. */
  machine(l) { const k = l[0][1].slice(7), when = Bio.fmt24Sec(); Desk.STILLS[`x_bio_${k}_now`] = () => Xocial.machine(k, when); return [[l[0][0], l[0][1] + '_now'], ...l.slice(1)]; },
  read(dt) { const q = this.news[0], g = Desk.chat; if (!q || g && !g.out && (g.i || g.t > 1) && g.next?.[g.i] ||  (q.t -= dt) > 0) return; const [who, t] = q.l[q.i] || []; if (who === undefined) { this.news.shift(); return; } if (t === null) { const g = Desk.group(), m = g.log.findLast(z => z[0] === who); if (m) m[2] = null; Desk.syncChats(); } else if (!Desk.pushGroup(who, t)) { q.t = 20; return; } const z = q.l[++q.i]; if (!z) { this.news.shift(); return; } q.t = z[1] === null ? 6 + 4 * random() : z[0] === who ? 2.5 + this.typing('', z[1]) * .7 : 5 + 9 * random() + this.typing('', z[1]) * .5; },
  /** What stands there in the morning. */
  group() {
    const n = this.n, luck = i => { const q = sin((n + 1) * 91.7 + i * 47.3) * 43758.5453; return q - floor(q); }, some = (a, k, s) => a.map((q, i) => [luck(i + s), q]).sort((x, y) => x[0] - y[0]).slice(0, k).map(q => q[1]), min_ = q => +q[1].slice(0, 2) * 60 + +q[1].slice(3), M = Words.MORNING, heaps = []; for (const [i, q] of M.entries()) { const d = i ? min_(q) - min_(M[i - 1]) : 99; d >= 0 && d < 3 ? heaps.at(-1).push(q) : heaps.push([q]); }
    const now = Sky.shown() < 300 ? 1440 : Sky.shown(), pic = Words.MACHINE[(n + 3) % Words.MACHINE.length].map(([who, t], i, l) => { const [h, m] = Xocial.MACHINE[l[0][1].slice(7)][2].split(':'); return [who, `0${h}:${+m + 1 + (i > 1)}`, t]; }), day = [...some(heaps, 5, 3), pic].filter(h => min_(h[0]) < now - 1).sort((a, b) => min_(a[0]) - min_(b[0])).flat().filter(q => !(this.gone && q[0] === 'Pintu')).map(q => [...q]), old = some(Words.BEFORE, 3, 60).flat().map(([who, t]) => [who, 'Yesterday', t]);
    return [['', 'Yesterday', 'Assistant changed the group’s picture'], ...old, ['Assistant', 'Yesterday', '#frame'], ['Assistant', 'Yesterday', 'This year’s. Only one seat is left.'], ['Joy', 'Yesterday', null], ...day];
  },
  /** What comes by itself while they play. Never in the middle of Pintu's bug. */
  tick(dt) {
    if (!this.on || !Desk.chats && Days.quiet) return; if (Days.quiet) return; this.read(dt); this.t += dt; if (this.t < (this.TIMES[this.i - 1] ?? 1e9) || this.i > this.TIMES.length) { if (!this.i) Desk.ensureChats(); return; } if (Backend.started && !Backend.finished || Folk.with || Folk.now) return;
    const T = this.today(), i = this.i, go = () => { this.i++; this.keep(); }, N = this.n;
    if (i === 1 || i === 3) { const q = T[i === 1 ? 1 : 2]; if (!q || this.begin(q[0], q[1])) go(); else if (this.t > this.TIMES[i - 1] + 120) go(); } else if (i === 2) { this.post(this.machine(Words.MACHINE[N % Words.MACHINE.length])); go(); } else if (i === 4) { this.post(Words.LIVE[N % Words.LIVE.length]); go(); } else { const [who, , t] = Days.dm(); if (!(this.gone && who === 'Pintu')) this.from(who, who, [t]); go(); }
  },
  // ---- The list ----
  /** Whoever has written last is at the top. */
  order(keys, meta) { const at = (k, i) => { const m = meta(k), l = m?.log || [], c = k === 'group' ? Desk.group() : Desk.chats[k]; if (!c) return -1e6 - i; if (c.n_ === undefined) { const q = l.findLast(z => z[1]), s = q?.[1] || ''; c.n_ = l.length; c.top = /^\d\d:\d\d$/.test(s) ? +s.slice(0, 2) * 60 + +s.slice(3) - 2000 : s === 'Yesterday' ? -3000 : -4000; if (/^(ngin|self)$/.test(k)) c.top = -5000; } else if (l.length !== c.n_) { c.n_ = l.length; c.top = ++this.seq; } return c.top - i * .001; }; return keys.map((k, i) => [at(k, i), k]).sort((a, b) => b[0] - a[0]).map(q => q[1]); },
};
Chats.init();
