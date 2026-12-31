'use strict';
// Folders, files and Git in the in-game Terminal (desktop.js). Everything is text in this page: dev.js holds the repositories, Desk.FILES the
// documents. Docker and the servers are in backend.js.
const Shell = {
  busy: null, at: ['smartqrnav'], made: new Set(), loose: {}, // where one stands below C:\Users\you; empty folders; files in folders of one's own
  prompt() { return ['C:\\Users\\you', ...this.at].join('\\') + '>'; },
  get repo() { return Dev.repos[this.at[0]] || null; },

  // ---- Files ----
  /** Everything below [at], as {path from there: text}. */
  below(at) {
    if (Dev.repos[at[0]]) { const pre = at.slice(1).map(q => q + '/').join(''); return Object.fromEntries(Object.entries(Dev.repos[at[0]].work).filter(([p]) => p.startsWith(pre)).map(([p, t]) => [p.slice(pre.length), t])); }
    const pre = at.map(q => q + '/').join(''); return Object.fromEntries([...(at.length ? [] : Desk.FILES.map(f => [f[0], f[1]])), ...Object.entries(this.loose).filter(([p]) => p.startsWith(pre)).map(([p, t]) => [p.slice(pre.length), t])]);
  },
  /** What lies in a folder: {name: text}, or {name: true} for a folder. */
  list(at) {
    const out = {}; if (!at.length) for (const r in Dev.repos) out[r] = true; const pre = at.map(q => q + '/').join('');
    for (const [p, t] of Object.entries(this.below(at))) { const i = p.indexOf('/'); if (i < 0) out[p] = t; else out[p.slice(0, i)] = true; }
    for (const p of this.made) if (p.startsWith(pre) && p.length > pre.length) out[p.slice(pre.length).split('/')[0]] = true; return out;
  },
  /** A path as typed becomes the parts below C:\Users\you, in the way they are really written. null: outside of it. */
  parts(s) {
    let p = s.replace(/\\/g, '/'), at = [...this.at]; if (/^(c:)?\/users\/you(\/|$)/i.test(p)) { p = p.replace(/^(c:)?\/users\/you\/?/i, ''); at = []; } else if (/^~(\/|$)/.test(p)) { p = p.slice(1); at = []; } else if (/^([a-z]:|\/)/i.test(p)) return null;
    for (const q of p.split('/')) { if (!q || q === '.') continue; if (q === '..') { if (!at.length) return null; at.pop(); } else at.push(Object.keys(this.list(at)).find(n => n.toLowerCase() === q.toLowerCase()) || q); } return at;
  },
  /** 'dir', 'file' or ''. */
  kind(at) { if (!at) return ''; if (!at.length) return 'dir'; const v = this.list(at.slice(0, -1))[at.at(-1)]; return v === undefined ? '' : v === true ? 'dir' : 'file'; },
  read(at) { return this.list(at.slice(0, -1))[at.at(-1)]; },
  write(at, text) {
    if (at.length === 1) { const f = Desk.FILES.find(q => q[0] === at[0]); if (f) f[1] = text; else Desk.FILES.push([at[0], text]); } else if (Dev.repos[at[0]]) Dev.repos[at[0]].work[at.slice(1).join('/')] = text; else this.loose[at.join('/')] = text; if (at.at(-1) === '.env') Dev.save();
  },
  drop(at) {
    if (at.length === 1) { const i = Desk.FILES.findIndex(q => q[0] === at[0]); if (i >= 0) Desk.GONE.unshift(...Desk.FILES.splice(i, 1)); } else if (Dev.repos[at[0]]) delete Dev.repos[at[0]].work[at.slice(1).join('/')]; else delete this.loose[at.join('/')];
    if (at.length > 1 && !(Dev.repos[at[0]] && at.length === 2)) this.made.add(at.slice(0, -1).join('/')); // the folder stays
  },
  /** Words with a star in them become the files they fit. */
  spread(l) { return l.flatMap(w => { if (!w.includes('*')) return [w]; const cut = Math.max(w.lastIndexOf('/'), w.lastIndexOf('\\')) + 1, at = this.parts(w.slice(0, cut) || '.'), re = new RegExp('^' + w.slice(cut).replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*') + '$', 'i'), hit = at ? Object.entries(this.list(at)).filter(([n, v]) => v !== true && re.test(n)).map(([n]) => w.slice(0, cut) + n) : []; return hit.length ? hit : [w]; }); },

  // ---- One line ----
  /** The words of a line; what stands in quotes stays together. */
  words(s) { return [...s.matchAll(/(?:[^\s"']|"[^"]*"|'[^']*'|["'])+/g)].map(m => m[0].replace(/"([^"]*)"|'([^']*)'/g, (_, a, b) => a ?? b)); },
  /** Cuts at [mark], but not inside quotes. */
  cut(s, mark) { const out = ['']; let q = ''; for (let i = 0; i < s.length; i++) { const c = s[i]; if (q) { if (c === q) q = ''; } else if (c === '"' || c === "'" && s.indexOf("'", i + 1) > 0) q = c; else if (s.startsWith(mark, i)) { out.push(''); i += mark.length - 1; continue; } out[out.length - 1] += c; } return out; },
  /** Answers a line and says true, or leaves it to backend.js and desktop.js. */
  exec(line, put, clear, setPrompt) {
    if (this.busy?.follow) { this.busy = null; setPrompt(Backend.prompt()); }
    if (typeof Backend !== 'undefined' && (Backend.busy || Backend.shell)) return false; const all = this.cut(line, '&&').map(s => s.trim()), mine = s => this['do_' + this.words(s)[0]?.toLowerCase()]; if (!mine(all[0]) && all.length < 2) return false;
    const next = () => {
      const s = all.shift(); if (s === undefined) { setPrompt(this.prompt()); Dev.changed(); return; } if (!mine(s)) { put('&&: one at a time, please.', 'bad_'); setPrompt(this.prompt()); return; }
      const [cmd, ...to] = this.cut(s, '>'), add = to.length > 1 && to[0] === '', file = to.length ? this.words(to.at(-1))[0] : '', w = this.words(cmd); let {ok = true, out = '', wait = 0, look, lines} = mine(s).call(this, w.slice(1), cmd) || {};
      if (to.length) { const at = file && this.parts(file); if (!at || !this.kind(at.slice(0, -1)) || this.kind(at) === 'dir') { ok = false; out = 'The system cannot find the path specified.'; } else { if (ok) { this.write(at, (add ? this.read(at) || '' : '') + (out ? out.replace(/\n?$/, '\n') : '')); out = ''; } } }
      if (lines && typeof Backend !== 'undefined' && !to.length) { this.after(lines, put, () => { if (ok) next(); else setPrompt(this.prompt()); }); return; } if (lines) out = lines.map(q => q[1]).join('\n');
      const show = () => { if (out) this.print(out, ok, look, put); if (ok) next(); else { setPrompt(this.prompt()); Dev.changed(); } };
      if (wait && typeof Backend !== 'undefined') { Backend.busy = true; Backend.after(wait, () => { Backend.busy = false; show(); }); } else show();
    }; next(); return true;
  },
  /** Lines that come one after the other: [[seconds, text]]. Ctrl+C ends them (stop). */
  after(lines, put, then) { const me = this.busy = {}; let s = 0; Backend.busy = true; const end = () => { this.busy = null; Backend.busy = false; then(); }; lines.forEach(([d, t], i) => { s += d; Backend.after(s, () => { if (this.busy !== me) return; put(t || '\u00a0', i < lines.length - 1 ? 'tight_' : ''); if (i === lines.length - 1) end(); }); }); },
  stop(put, setPrompt) { if (!this.busy) return false; this.busy = null; Backend.busy = false; put('^C'); setPrompt(Backend.prompt()); return true; },
  /** [look]: how a line is coloured, by its text and the last heading. */
  print(out, ok, look, put) { Dev.saw(out); if (!ok || !look) { put(out, ok ? '' : 'bad_'); return; } let head = ''; put(out.split('\n').flatMap((l, i) => { if (/^\S.*:$/.test(l)) head = l; const c = look(l, head), br = i ? ['\n'] : []; return Array.isArray(c) ? [...br, h_('span', {class: c[1]}, l.slice(0, c[0])), l.slice(c[0])] : [...br, c ? h_('span', {class: c}, l) : l]; })); },
  /** What Tab makes of a half-written line, or null. */
  tab(line) {
    const m = line.match(/^(.*\s)(\S*)$/); if (!m) return null; const [, front, w] = m, low = w.toLowerCase(); if (/^git\s+(switch|checkout|merge|branch\s+-d)\s+$/i.test(front) && this.repo) { const b = [...new Set([...Object.keys(this.repo.branches), ...Object.keys(this.repo.tracks)])].sort().find(q => q.startsWith(w) && q !== w); if (b) return front + b; }
    const cut = Math.max(w.lastIndexOf('/'), w.lastIndexOf('\\')) + 1, at = this.parts(w.slice(0, cut) || '.'); if (!at || this.kind(at) !== 'dir') return null; const n = Object.entries(this.list(at)).filter(([k, v]) => k.toLowerCase().startsWith(low.slice(cut)) && (!/^cd\s/i.test(front) || v === true)).map(q => q[0]).sort().find(k => w.slice(cut) !== k); return n ? front + w.slice(0, cut) + n : null;
  },

  // ---- The commands: each gives {ok, out} or nothing ----
  NO_PATH: {ok: false, out: 'The system cannot find the path specified.'}, NO_FILE: {ok: false, out: 'The system cannot find the file specified.'}, DENIED: {ok: false, out: 'Access is denied.'}, IN_USE: {ok: false, out: 'The process cannot access the file because it is being used by another process.'}, SYNTAX: {ok: false, out: 'The syntax of the command is incorrect.'},
  do_cd(r) { r = r.filter(q => !/^\/d$/i.test(q)); if (!r.length) return {out: this.prompt().slice(0, -1)}; const at = this.parts(r.join(' ')); if (!at) return /\.\./.test(r[0]) || /^(c:)?[\\/]*$/i.test(r[0]) ? this.DENIED : this.NO_PATH; if (this.kind(at) !== 'dir') return this.NO_PATH; this.at = at; },
  do_pwd() { return {out: this.prompt().slice(0, -1)}; },
  do_dir(r) {
    const at = this.parts(r.find(q => !/^[-/]\w+$/.test(q)) || '.'), k = this.kind(at); if (!k) return at ? {ok: false, out: 'File Not Found'} : this.DENIED; const l = k === 'dir' ? this.list(at) : {[at.at(-1)]: this.read(at)}, n = Object.keys(l).sort((a, b) => (l[b] === true) - (l[a] === true) || a.localeCompare(b)), home = !at.length;
    return {out: [` Directory of ${['C:\\Users\\you', ...(k === 'dir' ? at : at.slice(0, -1))].join('\\')}\n`, ...n.map(q => home ? `${Eve.file}  03:03    ${l[q] === true ? '<DIR>  ' : '       '}${q}` : `${l[q] === true ? '<DIR>' : String((l[q] || '').length).padStart(5)}    ${q}`)].join('\n')};
  },
  do_ls(r) { const all = r.some(q => /^-\w*a/.test(q)), at = this.parts(r.find(q => q[0] !== '-') || '.'), k = this.kind(at); if (!k) return at ? {ok: false, out: `ls: cannot access '${r.find(q => q[0] !== '-')}': No such file or directory`} : this.DENIED; if (k === 'file') return {out: at.at(-1)}; const l = this.list(at); return {out: Object.keys(l).filter(n => all || n[0] !== '.').sort().map(n => l[n] === true ? n + '/' : n).join('  ')}; },
  do_type(r) { if (!r.length) return this.SYNTAX; const at = this.parts(r.join(' ')), k = this.kind(at); if (k === 'dir') return this.DENIED; let t = k ? this.read(at) : [...Desk.FILES, ...Desk.GONE].find(f => f[0].toLowerCase() === r.join(' ').toLowerCase())?.[1]; return t === undefined ? this.NO_FILE : {out: t === null ? 'It’s a picture. Open it and see.' : t.replace(/\n$/, '')}; },
  do_cat(r) { return this.do_type(r); },
  do_echo(r, cmd) { const t = cmd.trim().replace(/^echo\.?\s?/i, ''), q = t.match(/^(["'])(.*)\1$/); return {out: (q ? q[2] : t) || '\n'}; },
  do_mkdir(r) { r = r.filter(q => !/^-/.test(q)); if (!r.length) return this.SYNTAX; for (const q of r) { const at = this.parts(q); if (!at) return this.DENIED; if (this.kind(at)) return {ok: false, out: `A subdirectory or file ${q} already exists.`}; this.made.add(at.join('/')); } },
  do_md(r) { return this.do_mkdir(r); },
  do_touch(r) { if (!r.length) return this.SYNTAX; for (const q of r) { const at = this.parts(q); if (!at) return this.DENIED; if (this.kind(at.slice(0, -1)) !== 'dir') return this.NO_PATH; if (!this.kind(at)) this.write(at, ''); } },
  /** [deep]: folders as well. */
  wipe(r, deep) { r = this.spread(r); if (!r.length) return this.SYNTAX; for (const q of r) { const at = this.parts(q), k = this.kind(at); if (!at || !at.length) return this.DENIED; if (!k) return this.NO_FILE; if (k === 'file') { this.drop(at); continue; } if (!deep) return this.DENIED; if (at.every((n, i) => n === this.at[i]) || Dev.repos[at[0]] && at.length === 1) return this.IN_USE; for (const p of Object.keys(this.below(at))) this.drop([...at, ...p.split('/')]); const pre = at.join('/'); for (const m of [...this.made]) if (m === pre || m.startsWith(pre + '/')) this.made.delete(m); } },
  do_del(r) { return this.wipe(r.filter(q => !/^\/[a-z]$/i.test(q))); }, do_erase(r) { return this.do_del(r); }, do_rm(r) { return this.wipe(r.filter(q => q[0] !== '-'), r.some(q => /^-\w*r/i.test(q))); }, do_rmdir(r) { return this.wipe(r.filter(q => !/^\/[a-z]$/i.test(q)), true); }, do_rd(r) { return this.do_rmdir(r); },
  copy_(r, move) {
    r = this.spread(r.filter(q => !/^-|^\/[a-z]$/i.test(q))); if (r.length < 2) return this.SYNTAX; const to = this.parts(r.pop()), into = this.kind(to) === 'dir'; if (!to) return this.DENIED; if (!into && (r.length > 1 || this.kind(to.slice(0, -1)) !== 'dir')) return this.NO_PATH;
    for (const q of r) { const at = this.parts(q), k = this.kind(at); if (!k) return this.NO_FILE; if (!at.length || k === 'dir' && move && Dev.repos[at[0]] && at.length === 1) return this.IN_USE; const goal = into ? [...to, at.at(-1)] : to; if (goal.join('/') === at.join('/')) return {ok: false, out: 'The file cannot be copied onto itself.'}; if (k === 'dir' && at.every((n, i) => n === goal[i])) return {ok: false, out: 'Cannot perform a cyclic copy.'}; for (const [p, t] of k === 'dir' ? Object.entries(this.below(at)) : [['', this.read(at)]]) { const rest = p ? p.split('/') : []; this.write([...goal, ...rest], t); if (move) this.drop([...at, ...rest]); } if (k === 'dir' && move) this.made.delete(at.join('/')); }
  },
  do_copy(r) { return this.copy_(r); }, do_cp(r) { return this.copy_(r); }, do_move(r) { return this.copy_(r, true); }, do_mv(r) { return this.copy_(r, true); }, do_ren(r) { return this.copy_(r, true); },
  // The network: nothing leaves this page. Who isn't in the list doesn't exist.
  NET: {'xoogle.com': 10, 'xoogle.xn': 10, 'xoutube.com': 11, 'xoutube.example': 11, 'xocial.com': 12, 'xocial.example': 12, 'xhatsapp.com': 13, 'xikipedia.org': 14, 'xikipedia.example': 14, 'eveninglamp.example': 15, 'xdn.xn': 16, 'xoudflare.xn': 17},
  /** A name as typed: [name, address]; the address is '' for nobody and null for a number nobody has. */
  net(q = '') { const n = q.toLowerCase().replace(/^\w+:\/\//, '').replace(/^www\./, '').replace(/[/:].*$/, ''); if (!Net.online && !/^(localhost|127\.0\.0\.1)$/.test(n)) return [n, /^\d{1,3}(\.\d{1,3}){3}$/.test(n) ? null : '']; return [n, n in this.NET ? '203.0.113.' + this.NET[n] : /^(1\.1\.1\.1|1\.0\.0\.1|8\.8\.8\.8|8\.8\.4\.4|10\.0\.0\.[15])$/.test(n) ? n : /^(git\.)?xielitagt\.in$/.test(n) || n === 'me.in' && Dev.repos && Dev.dns ? '10.0.0.5' : /^(localhost|127\.0\.0\.1)$/.test(n) ? '127.0.0.1' : /^\d{1,3}(\.\d{1,3}){3}$/.test(n) ? null : '']; },
  do_ping(r) {
    const q = r.find(w => w[0] !== '-' && w[0] !== '/' && !/^\d{1,2}$/.test(w)); if (!q) return {ok: false, out: 'IP address must be specified.'}; if (/^303$/.test(q)) return {out: 'Pinging 303 ...\nReply from 303: time<1ms\nReply from 303: time<1ms\nReply from 303: who is this'};
    const [n, ip] = this.net(q); if (ip === '') return {ok: false, out: `Ping request could not find host ${n}. Please check the name and try again.`}; const to = ip || n, near = /^(10|127)\./.test(to), ms = [0, 0, 0, 0].map(() => near ? 0 : 11 + floor(random() * (random() < .2 ? 23 : 9))), stat = (got, lost) => [[.3, ''], [0, `Ping statistics for ${to}:`], [0, `    Packets: Sent = 4, Received = ${got}, Lost = ${lost} (${lost * 25}% loss)${got ? ',' : ''}`]];
    if (ip === null && !Net.online) return {lines: [[0, ''], [0, `Pinging ${n} with 32 bytes of data:`], ...ms.map((_, i) => [i ? 1 : .3, 'PING: transmit failed. General failure.']), ...stat(0, 4)]};
    return {lines: [[0, ''], [0, `Pinging ${n}${n === to ? '' : ` [${to}]`} with 32 bytes of data:`], ...(ip ? ms.map((t, i) => [i ? 1 : .3, `Reply from ${to}: bytes=32 time${near ? '<1' : '=' + t}ms TTL=${near ? 64 : 57}`]) : ms.map(() => [1.6, 'Request timed out.'])), ...(ip ? [...stat(4, 0), [0, 'Approximate round trip times in milli-seconds:'], [0, `    Minimum = ${Math.min(...ms)}ms, Maximum = ${Math.max(...ms)}ms, Average = ${floor(ms.reduce((a, b) => a + b) / 4)}ms`]] : stat(0, 4))]};
  },
  do_nslookup(r) { const [n, ip] = this.net(r[0]), at = 'Server:  xielit-router\nAddress:  10.0.0.1\n\n'; if (!Net.online && !ip) return {ok: false, out: 'Server:  UnKnown\nAddress:  10.0.0.1\n\n*** Request to UnKnown timed-out', wait: 1.6}; return n && ip ? {out: `${at}Name:    ${n}\nAddress:  ${ip}`, wait: .3} : {ok: false, out: `${at}*** xielit-router can't find ${n}: Non-existent domain`, wait: .6}; },
  do_tracert(r) { const [n, ip] = this.net(r[0]); return ip ? {lines: [[.2, `Tracing route to ${n}${n === ip ? '' : ` [${ip}]`}`], [.4, ''], ...(/^127/.test(ip) ? [] : [[.5, '  1    <1 ms    10.0.0.1  xielit-router']]), ...(/^(10|127)\./.test(ip) ? [] : [[.8, '  2     3 ms    10.3.0.3  second-floor']]), [.6, `  ${/^127/.test(ip) ? 1 : /^10\./.test(ip) ? 2 : 3}    ${/^(10|127)\./.test(ip) ? '<1' : '17'} ms    ${ip}`], [.2, ''], [0, 'Trace complete.']]} : {ok: false, out: `Unable to resolve target system name ${n}.`}; },
  do_curl(r) {
    const q = r.find(w => w[0] !== '-') || ''; if (!q) return {ok: false, out: "curl: try 'curl --help' for more information"}; const s = q.replace(/^\w+:\/\//, ''), host = s.split('/')[0].toLowerCase(), path = s.slice(host.length + 1) || 'index.html', [n, ip] = this.net(q), wait = .4; if (ip === '') return {ok: false, out: `curl: (6) Could not resolve host: ${n}`, wait}; if (ip === null) return {ok: false, out: `curl: (28) Failed to connect to ${n} port 80: Connection timed out`, wait: 1.5};
    if (/^(me\.in|localhost|127\.0\.0\.1)$/.test(n)) { const h = Dev.host(host); if (h.state === 'refused') return {ok: false, out: `curl: (7) Failed to connect to ${n} port ${host.split(':')[1] || 80}: Connection refused`, wait}; const err = t => `<html>\n<head><title>${t}</title></head>\n<body><h1>${t}</h1><hr>nginx/1.27</body>\n</html>`; return {out: h.state === 'up' ? h.hello ? '<h1>Welcome to nginx!</h1>' : h.tree[path]?.replace(/\n$/, '') ?? err(path === 'index.html' ? '403 Forbidden' : '404 Not Found') : h.state === 'api' ? '{"status":"ok"}' : h.state === '303' ? 'Location: behind you' : h.state === 'gitea' ? '<!doctype html><title>Gitea</title>' : err('502 Bad Gateway'), wait}; }
    return {out: /^(git\.)?xielitagt\.in$/.test(n) ? /^api\/health/.test(path) ? '{"status":"ok"}' : '<!doctype html><title>Gitea</title>' : `<!doctype html><title>${/^\d/.test(n) ? n : n[0].toUpperCase() + n.slice(1).split('.')[0]}</title>`, wait};
  },
  /** Opens a file in Xes Code, a document in the Notepad. */
  do_code(r, cmd) { if (!r.length || r[0] === '.') { Desk.run('studio'); return; } const at = this.parts(r.join(' ')), k = this.kind(at); if (k === 'file' && /^\s*start\b/i.test(cmd) && at[0] === 'portfolio' && /\.html$/.test(at.at(-1))) { Desk.go('host/localhost:5500/' + at.slice(1).join('/')); return; } if (!at || k === 'dir') return this.DENIED; if (!k) { if (!Dev.repos[at[0]] || this.kind(at.slice(0, -1)) !== 'dir') return this.NO_FILE; this.write(at, ''); } if (at.length === 1) { Desk.text(at[0]); return; } if (!Dev.repos[at[0]]) return this.DENIED; Desk.run('studio'); Desk.show_(at.join('/')); },
  do_notepad(r, cmd) { return this.do_code(r, cmd); }, do_start(r, cmd) { if (/^(https?:|www\.)/.test(r[0])) { Desk.run('web'); Desk.browser.search(r[0]); return; } return this.do_code(r, cmd); },
  do_adb(r) {
    const [c, ...l] = r, none = Dev.off || Endings.isPintuTaken(); if (!c) return {out: 'Android Debug Bridge version 1.0.41'}; if (c === 'devices') return {out: 'List of devices attached' + (none ? '' : '\nPIXIE9  device')}; if (c !== 'install') return {ok: false, out: `adb: unknown command ${c}`}; const f = l.find(q => q[0] !== '-'); if (!f) return {ok: false, out: 'adb: install requires an apk argument'};
    if (none) return {ok: false, out: 'adb: no devices/emulators found'}; const b = Dev.apk(f.replace(/^.*[\\/]/, '')); if (!b) return {ok: false, out: `adb: failed to stat ${f}: No such file or directory`}; Dev.install(b); return {lines: [[.2, 'Performing Streamed Install'], [1.6, 'Success']]};
  },
  do_ssh(r) { const h = (r.at(-1) || 'localhost').split('@').pop(); return {ok: false, out: `ssh: connect to host ${h} port 22: Connection refused`}; },
  do_sudo() { return {ok: false, out: 'sudo: this is Xindows.'}; },

  /** Git, in whatever repository one stands. */
  do_git(r) {
    const g = this.repo, c = r[0] || ''; if (/^(--version|version|--help|help|)$/.test(c)) return new Git({name: '', url: '', me: [], commits: [{id: '0000000', time: 0, msg: '', set: {}}], branches: {main: '0000000'}}).run(r); if (!g) return {ok: false, out: 'fatal: not a git repository (or any of the parent directories): .git'};
    if (/^(add|restore|rm|diff|log|show|blame|checkout|reset|commit)$/.test(c)) r = r.map((w, i) => !i || /^-/.test(w) || /^(-a?m|--message|-n)$/.test(r[i - 1]) ? w : this.inside(g, w));
    if (/^(push|pull|fetch)$/.test(c) && !Net.online) return {ok: false, out: `fatal: unable to access '${g.url}': Could not resolve host`, wait: .5};
    const a = g.run(r), look = this.LOOK[c]; if (c === 'push' && a.ok) Dev.save(); return {...a, wait: /^(push|pull|fetch)$/.test(c) ? .7 : 0, look: look && ((l, h) => look(l, h, r))};
  },
  /** A file name as typed where one stands becomes one from the top of the repository. */
  inside(g, w) { const at = this.parts(w); if (!at || at[0] !== this.at[0]) return w; const p = at.slice(1).join('/'); if (!p) return '.'; return [g.work, g.index, g.tree()].some(t => p in t || Object.keys(t).some(k => k.startsWith(p + '/'))) ? p : w; },
  LOOK: (() => {
    const change = l => /^(\+\+\+|---|diff |new file|deleted file)/.test(l) ? 'bold_' : l[0] === '+' ? 'good_' : l[0] === '-' ? 'bad_' : /^@@/.test(l) ? 'blue_' : /^commit [0-9a-f]{40}/.test(l) ? 'odd_' : ''; return {diff: change, show: change, stash: change,
      status: (l, head) => l[0] === '\t' ? /^Changes to be committed/.test(head) ? 'good_' : 'bad_' : /^(\?\?|UU| [MD]) /.test(l) ? 'bad_' : /^[AMD][ MD] /.test(l) ? 'good_' : '',
      log: l => /^commit [0-9a-f]{40}/.test(l) ? 'odd_' : /^[0-9a-f]{7} /.test(l) ? [7, 'odd_'] : '', reflog: l => [7, 'odd_'], branch: l => l[0] === '*' ? 'good_' : /^\s+remotes\//.test(l) ? 'bad_' : ''};
  })(),
};
for (const n of ['vim', 'vi', 'nano', 'python', 'python3', 'pip', 'node', 'npm', 'java', 'gradle', 'make']) Shell['do_' + n] = () => ({ok: false, out: `${n}: not installed on this computer.`});
