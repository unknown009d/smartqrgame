'use strict';
// The mail password that stands in backend/settings.py: the container that sends the mails, Pintu's chat about it, and the pull requests
// the player opens. Nothing here is sent anywhere: settings.py and .env are read as text (check.js), the log is written here.
Object.defineProperties(Dev, Object.getOwnPropertyDescriptors({
  MAILER: 'smartqrnav-mailer', MAILS: 'contact@pintu.click', PASS: ['chai bhat momo roti', 'luci chop dosa puri'], SETTINGS: 'backend/settings.py', STACK: [['smartqrnav-db', .7], ['gitea', 1.1], ['smartqrnav-api', 1.4], ['smartqrnav-mailer', 1.6], ['nginx-proxy', 1.9]],
  /** What the player says to Pintu, and what comes back. [6]: he is typing for so long. */
  CHAT: [['Your mail password is in the code.', 'auto generated one bro. nobody can guess it'], ['Nobody has to guess. It’s written there.', 'but server is private only na'], ['Delete it and make a new one. Please.', 'ok ok one sec bro', 6, 'done. old one deleted', 'luci chop dosa puri'], ['Arre not here!', 'why? xhatsapp is end to end encrypted bro. Xeta itself told'], ['Okay. Whatever.']],
  /** seen: they have read the password; at: how far the chat is; fresh: Pintu has made a new one; done: it is out of the code and the mail works. */
  post: {}, prs: [], mailer: null, draft: null, online: false,
  loadMail(d) { this.post = {seen: false, at: 0, fresh: false, done: false, talked: false, ma: false, chat: false, ...d?.post}; this.prs = (d?.prs || []).map(p => ({...p, said: true})); this.online = !!d?.online; this.chatting = false; if (this.post.done) this.calm(); if (this.post.talked) this.told(); },
  keptMail() { if (!this.online && Dev.host('me.in').state === 'up') this.online = true; return {post: this.post, prs: this.prs.map(({num, title, body, from, base, said}) => ({num, title, body, from, base, said})), online: this.online}; },

  // ---- The container ----
  /** settings.py as it was in the last build that went through. */
  get code() { const b = this.builds.findLast(b => !b.runs && !this.result(b).bad.length), g = this.repos.smartqrnav; return g.tree(b ? b.id : g.server.main)[this.SETTINGS] || ''; },
  /** The mail address, so that nobody can read it in the log. */
  masked(m) { return m.split('@').map((s, i) => i ? s.replace(/^[^.]+/, dim) : dim(s)).join('@'); function dim(s) { return s.length < 3 ? '*'.repeat(s.length) : s[0] + '*'.repeat(s.length - 2) + s.at(-1); } },
  /** Starts it: the log grows from now on. [first]: it was running before they came. */
  boot(first) {
    const c = Backend.find(this.MAILER), code = this.code, env = this.repos.smartqrnav.work['.env'], E = Check.env(env), S = Check.secret(code), n = Object.keys(E).length, out = code.match(/^MAIL_USER\s*=\s*os\.(?:getenv\(|environ\.get\(|environ\[)\s*(["'])MAIL_USER\1/m), miss = !S.from && !/^MAIL_PASS\s*=/m.test(code) ? "AttributeError: module 'settings' has no attribute 'MAIL_PASS'" : S.from === 'env' && !('MAIL_PASS' in E) ? "KeyError: 'MAIL_PASS'" : out && !('MAIL_USER' in E) ? "KeyError: 'MAIL_USER'" : '';
    const user = out ? E.MAIL_USER : code.match(/^MAIL_USER\s*=\s*(["'])(.*)\1/m)?.[2] || '', pass = S.from === 'env' ? E.MAIL_PASS : S.pass, ok = !miss && user === this.MAILS && pass === this.PASS[+this.post.fresh], was = first ? [] : this.mailer.log.filter(l => l[0] <= Backend.t);
    const l = ['INFO:     Started server process [1]', 'INFO:     Waiting for application startup.', typeof env === 'string' ? `settings: .env read, ${n} value${n === 1 ? '' : 's'}` : 'settings: no .env', ...(miss ? [miss] : [`settings: MAIL_PASS from ${S.from === 'env' ? 'environment' : 'settings.py'}`, 'mail: connecting to smtp.xmail.com:587', 'mail: starttls ok', ...(ok ? [`mail: signed in as ${this.masked(user)}`, 'INFO:     Application startup complete.', 'mail: queue 3, sending', 'mail: queue 0'] : ['mail: 535 5.7.8 Username and Password not accepted'])])];
    let s = first ? -1e4 : Backend.t; this.mailer = {code, env, ok, from: S.from, miss: !!miss, since: first ? Backend.t - 86400 : Backend.t, log: [...was, ...l.map(t => [s += .15 + random() * .45, t])].slice(-80)}; c.up = true; Backend.after(first ? 0 : s - Backend.t, () => this.finish()); this.clock();
  },
  /** The lines it leaves when it is stopped. */
  halt() { const m = this.mailer; m.log = [...m.log.filter(l => l[0] <= Backend.t), ...(m.miss ? [] : ['INFO:     Shutting down', 'INFO:     Waiting for application shutdown.', 'INFO:     Application shutdown complete.', 'INFO:     Finished server process [1]'].map((t, i) => [Backend.t + i * .12, t]))]; },
  /** How long it has been up, for "docker ps". */
  clock() { const c = Backend.find(this.MAILER), m = this.mailer; if (!c || !m || !c.up) return; const n = Math.max(1, Math.floor(Backend.t - m.since)), s = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`; c.status = m.miss ? `Restarting (1) ${1 + n % 9} seconds ago` : 'Up ' + (n < 60 ? s(n, 'second') : n < 3600 ? s(Math.floor(n / 60), 'minute') : n < 86400 ? s(Math.floor(n / 3600), 'hour') : s(Math.floor(n / 86400), 'day')); },
  /** Is it out of the code, and does the mail work with the new one? */
  finish() { const m = this.mailer, P = this.post, T = this.repos.smartqrnav.tree(this.repos.smartqrnav.server.main); if (P.done || this.off || !P.fresh || !m?.ok || m.from !== 'env' || !Backend.find(this.MAILER)?.up || Check.secret(T[this.SETTINGS]).from !== 'env' || '.env' in T) return; P.done = true; this.calm(); this.save(); },
  /** What docker says about it, and starting everything again. true: answered. */
  dockMail(sub, r, put) {
    if (!this.mailer) this.boot(true); this.clock(); const names = r.filter(q => q[0] !== '-'), is = q => Backend.find(q)?.name === this.MAILER, follow = r.some(q => /^(-f|--follow)$/.test(q)), last_ = +(r.join(' ').match(/(?:--tail|-n)[ =](\d+)/)?.[1] ?? 1e3), up = c => { if (c.name === this.MAILER) this.boot(); else if (!c.box) { c.up = true; c.status = 'Up 1 second (healthy)'; } else c.box.up = true; };
    if (sub === 'compose') {
      const [cs = '', ...all] = r.filter(q => q[0] !== '-').map(q => q.toLowerCase()), name = q => q === 'postgres' ? 'smartqrnav-db' : q, l = this.STACK.filter(q => !all.length || all.map(name).includes(q[0])), odd = all.find(q => !this.STACK.some(s => s[0] === name(q)));
      if (cs === 'logs' && all.some(is)) return this.tail(follow, put, last_); if (/^(stop|start)$/.test(cs) && is(all[0])) return this.dockMail(cs, all, put); if (cs !== 'restart' && (cs !== 'up' || Backend.started && !Backend.finished)) return false; if (odd) { put(`no such service: ${odd}`, 'bad_'); return true; }
      const m = this.mailer, on = n => Backend.find(n).up, again = cs === 'restart', change = m.env !== this.repos.smartqrnav.work['.env'] || m.code !== this.code, todo = n => again || !on(n) ? again ? 'Restarting' : 'Starting' : n === this.MAILER && change ? 'Recreate' : '', plan = l.map(([n, t]) => [n, todo(n), again || l.length > 1 ? t : .7]), last = Math.max(.2, ...plan.filter(q => q[1]).map(q => q[2])), frames = [];
      for (let t = again ? .1 : 0; t < last + .05; t += .1) { const end = q => !q[1] || t >= q[2] - .04, sign = Haunt.calm ? '⠋' : '⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏'[Math.round(t * 10) % 10]; frames.push([.1, `[+] ${again ? 'Restarting' : 'Running'} ${plan.filter(end).length}/${plan.length}\n` + plan.map(q => ` ${end(q) ? '✔' : sign} Container ${q[0].padEnd(18)} ${!q[1] ? 'Running   0.0s' : end(q) ? `Started   ${q[2].toFixed(1)}s` : `${q[1] === 'Recreate' && t > q[2] / 2 ? 'Recreated' : q[1]}   ${t.toFixed(1)}s`}`).join('\n')]); }
      for (const q of plan) if (q[1]) { if (q[0] === this.MAILER && on(q[0])) this.halt(); Backend.after(q[2], () => up(Backend.find(q[0]))); } Backend.live(frames); return true;
    }
    if (sub === 'logs') return names.some(is) ? this.tail(follow, put, last_) : false; if (!names.some(is)) return false;
    if (sub === 'stop' || sub === 'kill') { if (Backend.find(this.MAILER).up) this.halt(); return false; } if (sub === 'start') { if (!Backend.find(this.MAILER).up) this.boot(); put(names[0]); return true; }
    if (sub !== 'restart') return false; if (Backend.find(this.MAILER).up) this.halt(); Backend.busy = true; Backend.after(1.8, () => { Backend.busy = false; for (const n of names) { const c = Backend.find(n); if (!c) Backend.emit(`Error response from daemon: No such container: ${n}`, 'bad_'); else { if (!c.eerie) up(c); Backend.emit(n); } } }); return true;
  },
  /** Its log, the last [k] lines. [on]: and whatever comes, until Ctrl+C or the next command (shell.js). */
  tail(on, put, k) {
    let n = Math.max(0, this.mailer.log.filter(l => l[0] <= Backend.t).length - k); const m = () => this.mailer, more = () => { const all = m().log.filter(l => l[0] <= Backend.t); if (all.length < n) n = 0; if (all.length > n) put(all.slice(n).map(l => l[1]).join('\n'), 'tight_'); n = all.length; }; let was = m(); more(); if (!on) return true;
    const me = Shell.busy = {follow: true}, step = () => { if (Shell.busy !== me) return; if (Backend.termPut !== put) { Shell.busy = null; return; } if (m() !== was) { was = m(); n = Math.min(n, was.log.filter(l => l[0] <= was.since).length); } more(); Backend.after(.1, step); }; Backend.after(0, () => { if (Shell.busy === me) { Backend.termPrompt?.(''); step(); } }); return true;
  },

  // ---- Pintu ----
  /** Something they are reading. */
  saw(t) { if (!this.off && !this.post.seen && this.repos_ && String(t).includes(this.PASS[0])) { this.post.seen = true; this.save(); } },
  /** One step of the chat at a time, whenever nothing else goes on with him. */
  chatMail() {
    const P = this.post, q = this.CHAT[P.at]; if (!P.seen || !q || this.chatting || this.quiet() || Backend.busy || this.mail.length) return; const c = Desk.ensureChats().pintu; if (!c.canSend || c.typing || c.pending || c.storyChips || c.cards) return;
    const [me, ...l] = q, go = i => { if (l[i] === undefined) { this.chatting = false; P.at++; this.save(); return; } if (typeof l[i] === 'number') { Desk.setTyping('pintu', true); Backend.after(l[i], () => go(i + 1)); return; } Backend.sendPintu([l[i]], () => { if (/old one deleted/.test(l[i])) P.fresh = true; go(i + 1); }); };
    Desk.setStoryUI('pintu', [{label: me, on: () => { this.chatting = true; go(0); }}], null);
  },
  /** After a build of what they pushed. */
  readMail(b) { const T = this.repos.smartqrnav.tree(b.id), S = Check.secret(T[this.SETTINGS]); if ('.env' in T) this.tell('env', 'bro what is this .env file? can I delete it?', 3); else if (S.from === 'code' && S.pass === this.PASS[1]) this.tell('same', 'see? you also did same like me only', 3); this.finish(); },
  /** He no longer says that it stands in the settings. */
  calm() { for (const l of Object.values(Talk.Pintu)) if (Array.isArray(l)) for (let i = l.length; i--;) if (Array.isArray(l[i]) && /^I wrote the mail password inside/.test(l[i][0]?.[1])) l.splice(i, 1); },
  /** It was talked through: he has learned something. */
  told() { Talk.Pintu.hi.push([['', 'Bro, I changed my bank password also. Now it’s only in my notebook. Who will hack paper?']]); if (!this.post.chat) Talk.chats.push({id: 'bank', who: ['Joy', 'Mampi'], l: [['Joy', 'Pintu is telling everybody you saved his bank account.'], ['Mampi', 'But his bank was not there only.'], ['Joy', 'Don’t tell him. He bought samosa for everybody.'], () => { this.post.chat = true; this.save(); }]}); },

  // ---- Pull requests of their own ----
  /** Branches on the server that could become one. */
  get spare() { const g = this.repos.smartqrnav, main = g.server.main, open = new Set(this.pulls().filter(p => !p.merged && !p.closed).map(p => p.from)); return this.off ? [] : Object.keys(g.server).filter(b => b !== 'main' && !open.has(b) && !g.has(main, g.server[b]) && !Web.GITEA.PULLS.some(p => p[3] === b)); },
  /** Theirs, as they stand on the server, the newest first. */
  pulls() { const g = this.repos.smartqrnav; return this.off ? [] : this.prs.map(p => { const q = this.pull(g, [p.num, p.title, 'you', p.from, 'main', p.body]); return q && {...q, base: q.merged ? p.base || q.base : p.base = q.base, closed: !q.merged && !g.server[p.from], mine: p}; }).filter(Boolean).reverse(); },
  ask(from, title, body) {
    const g = this.repos.smartqrnav, num = Math.max(...Web.GITEA.ISSUES.map(q => q[0]), ...Web.GITEA.PULLS.map(q => q[0]), ...this.prs.map(q => q.num)) + 1, p = {num, title: title.trim() || from, body: body.trim(), from, said: false}; if (this.off || !g.server[from]) return; g.pulls[num] = g.server[from]; this.prs.push(p); this.draft = null; this.save();
    Backend.after(8, () => { if (Endings.isPintuTaken()) return; p.said = true; this.save(); this.changed(); }); Desk.go('gitea/pintu/smartqrnav/pulls/' + num);
  },
  /** Another branch than main was pushed, or deleted. */
  side(branch, id, old) { const g = this.repos.smartqrnav; for (const p of this.prs) if (p.from === branch && id && !g.has(g.server.main, g.pulls[p.num])) g.pulls[p.num] = id; return !id || old ? '' : `remote: Create a new pull request for '${branch}':\nremote:   git.xielitagt.in/pintu/smartqrnav/compare/main...${branch}`; },
  cut(branch) { delete this.repos.smartqrnav.server[branch]; this.save(); this.changed(); },
}));
Backend.containers.splice(1, 0, {name: Dev.MAILER, id: '91c3e07ab5d4', image: 'smartqrnav/mailer:1.4', cmd: 'python -m app.mailer', up: true, status: 'Up 1 day', ports: '', cpu: '0.4%', mem: '61MiB / 2GiB'});
