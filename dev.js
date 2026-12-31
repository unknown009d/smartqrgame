'use strict';
// The two repositories on the player's computer. Terminal (shell.js), editor (desktop.js) and Gitea (web.js) all read them from here.
// Every visit starts with a fresh copy, but the server remembers what was pushed.
const Dev = {
  KEY: 'sim_dev_v1',
  /** On a visit after Last Day the computer belongs to somebody else. */
  get off() { return typeof Visit !== 'undefined' && Visit.on; },
  /** Made when first asked for: the seed needs the clock and the texts of the other files. */
  get repos() {
    if (this.repos_) return this.repos_; let d = null; try { d = JSON.parse(localStorage.getItem(this.KEY)); } catch {}
    const now = () => Sky.date().getTime(), start = this.t0 = d?.t0 || now(), all = {smartqrnav: new Git(DevSeed.smartqrnav(start), now), portfolio: new Git(DevSeed.portfolio(start), now)};
    for (const k in all) try { if (d?.[k]) all[k].unpack(d[k]); } catch { all[k] = new Git(DevSeed[k](start), now); }
    this.images = d?.images || {}; this.boxes = d?.boxes || []; this.dns = d?.dns || ''; all.smartqrnav.work['.env'] = typeof d?.env === 'string' ? d.env : all.smartqrnav.work['.env.example'] || ''; this.repos_ = all; this.load(d); return all;
  },
  save() { if (this.off) return; const r = this.repos; try { localStorage.setItem(this.KEY, JSON.stringify({v: 1, t0: this.t0, smartqrnav: r.smartqrnav.pack(), portfolio: r.portfolio.pack(), env: r.smartqrnav.work['.env'], images: this.images, boxes: this.boxes.map(({name, id, image, port, hello, tree, up}) => ({name, id, image, port, hello, tree, up})), dns: this.dns, ...this.kept()})); } catch {} },
  forget() { try { localStorage.removeItem(this.KEY); } catch {} },
  /** Something has changed: whatever shows it is drawn again. */
  changed() { if (Desk.wins?.has('studio')) Desk.list_?.(); const b = Desk.browser; if (b && /^(gitea|host\/localhost)/.test(b.at)) b.show(b.at, true); },

  // ---- What Pintu does ----
  /** Pintu pushes to main. [id]: the number it gets, if it isn't taken. */
  pintu(msg, set, id) { if (this.off) return; const g = this.repos.smartqrnav; this.add({n: ++this.n, id: g.push_('main', msg, set, ['pintu', 'pintu@xielitagt.in'], undefined, id && !g.full(id) ? id : undefined)}); this.save(); this.changed(); },
  file(p) { const g = this.repos.smartqrnav; return g.tree(g.server.main)[p]; },
  /** From his chat: once a day. */
  whatever() { const g = this.repos.smartqrnav, m = '<whatever i did>', day = t => new Date(t).toDateString(), p = 'android-app/ObstacleDetector.kt'; if (g.past(g.server.main).some(k => g.all.get(k).msg === m && day(g.all.get(k).time) === day(g.now()))) return; this.pintu(m, {[p]: (this.file(p) || '') + '// i pressed something\n'}, '7a4c91ed02'); },
  /** The Roundabout's bug comes back, and goes (backend.js). */
  bug() { if (this.file('backend/route.py') !== DevSeed.ROUTE.bug) this.pintu('update', {'backend/route.py': DevSeed.ROUTE.bug}); },
  fixed() { this.pintu('fix(route): clamp edge cost >= 1', {'backend/route.py': Backend.routeCode() + '\n'}); },

  // ---- Containers of one's own, and the domain ----
  images: {}, boxes: [], dns: '',
  /** Puts the player's containers in the list of all, with how long they've been up. */
  dock() { this.repos; const all = Backend.containers; for (let i = all.length; i--;) if (all[i].box && !this.boxes.includes(all[i].box)) all.splice(i, 1); for (const b of this.boxes) { let c = all.find(q => q.box === b); if (!c) all.push(c = {box: b, name: b.name, id: b.id, image: b.image + (b.image.includes(':') ? '' : ':latest'), cmd: 'nginx -g daemon off;', up: b.up, cpu: '0.0%', mem: '6MiB / 2GiB', ports: b.port ? `0.0.0.0:${b.port}->80/tcp` : '80/tcp'}); if (c.up && (!b.up || b.since === undefined)) b.since = b.fresh ? Backend.t : Backend.t - 7200; b.up = c.up; const n = Math.floor(Backend.t - b.since), t = n < 60 ? `${Math.max(1, n)} second${n > 1 ? 's' : ''}` : n < 7200 ? `${Math.floor(n / 60)} minute${n < 120 ? '' : 's'}` : `${Math.floor(n / 3600)} hours`; c.status = c.up ? 'Up ' + t : 'Exited (0)'; } },
  /** Where me.in goes: a container, by its name or the beginning of its number. */
  get target() { this.dock(); const r = this.dns.toLowerCase(); return r ? Backend.containers.find(c => c.name.toLowerCase() === r || r.length > 3 && c.id.startsWith(r)) || null : null; },
  /** What answers at a name: {state, tree, box}. */
  host(name, phone) {
    this.dock(); const proxy = Backend.find('nginx-proxy'), up = c => ({state: 'up', tree: c.box.tree, hello: c.box.hello, box: c.box}); if (name === 'me.in') { if (!this.dns) return {state: 'nx'}; if (!proxy?.up) return {state: 'refused'}; const c = this.target; return !c?.up ? {state: 'bad'} : c.name === '303' ? {state: '303'} : c.box ? up(c) : {state: 'bad'}; }
    const m = name.match(/^(?:localhost|127\.0\.0\.1)(?::(\d+))?$/); if (!m) return {state: 'nx'}; if (phone) return {state: 'refused'}; const p = +(m[1] || 80), mine = Backend.containers.find(c => c.box?.port === p && c.up), on = n => Backend.find(n)?.up; if (p === 5500) return this.off ? {state: 'refused'} : {state: 'up', tree: this.repos.portfolio.work}; if (mine) return up(mine);
    return p === 8000 && on('smartqrnav-api') ? {state: 'api'} : p === 3000 && on('gitea') ? {state: 'gitea'} : p === 303 && on('303') ? {state: '303'} : {state: 'refused'};
  },
  /** The parts of docker that build and run something of one's own. true: answered. */
  docker(args, put) {
    this.dock(); const [sub, ...r] = args; if (this.dockMail(sub, r, put)) return true; const bad = t => { put(t, 'bad_'); return true; }, daemon = 'Error response from daemon: ';
    if (sub === 'build') {
      let tag = ''; const rest = r.filter((q, i) => { if (/^(-t|--tag)$/.test(q)) { tag = r[i + 1] || ''; return false; } return !/^(-t|--tag)$/.test(r[i - 1]) && q !== '--no-cache'; }); if (!rest.length) return bad('ERROR: docker: \'docker buildx build\' requires 1 argument'); const at = Shell.parts(rest[0]), file = at && Shell.read([...at, 'Dockerfile']); if (typeof file !== 'string') return bad('ERROR: failed to read dockerfile: open Dockerfile: no such file or directory');
      const from = file.match(/^FROM\s+(\S+)/mi)?.[1]; if (!from) return bad('ERROR: failed to solve: dockerfile parse error: no build stage in current context'); if (!/^nginx(:|$)/.test(from)) return bad(`ERROR: failed to solve: ${from}: failed to resolve source metadata: not found on this computer`); tag = tag.replace(/:latest$/, ''); if (tag && !/^[a-z0-9][a-z0-9._/:-]*$/.test(tag)) return bad(`ERROR: invalid tag "${tag}": invalid reference format`);
      const copy = /^COPY\s+\.\/?\s+\/usr\/share\/nginx\/html\/?\s*$/mi.test(file), tree = copy ? Object.fromEntries(Object.entries(Shell.below(at)).filter(([, t]) => typeof t === 'string')) : {}, w = 72, row = (t, n) => ' => ' + t.padEnd(w - 4) + n, L = [row('[internal] load build definition from Dockerfile', '0.0s'), row(`[internal] load metadata for docker.io/library/${from}`, '0.4s'), row('[internal] load build context', '0.1s'), row(`[1/${copy ? 2 : 1}] FROM docker.io/library/${from}`, '0.0s'), ...(copy ? [row('[2/2] COPY . /usr/share/nginx/html', '0.1s')] : []), row('exporting to image', '0.1s'), ...(tag ? [row(`=> naming to docker.io/library/${tag}${tag.includes(':') ? '' : ':latest'}`, '0.0s')] : [])];
      Backend.live(L.map((_, i) => [i === 1 ? .5 : .16, `[+] Building ${(.1 + i * .18).toFixed(1)}s (${i + 1}/${L.length})${i === L.length - 1 ? ' FINISHED' : ''}\n${L.slice(0, i + 1).join('\n')}`]), () => { if (tag) { delete this.images[tag]; this.images[tag] = {tree, hello: !copy}; const all = Object.keys(this.images); if (all.length > 3) delete this.images[all[0]]; } this.save(); }); return true;
    }
    if (sub === 'run') {
      let name = '', port = 0; const rest = []; for (let i = 0; i < r.length; i++) { const q = r[i], [k, v] = q.includes('=') ? [q.slice(0, q.indexOf('=')), q.slice(q.indexOf('=') + 1)] : [q]; if (rest.length || q[0] !== '-') rest.push(q); else if (k === '--name') name = v ?? r[++i] ?? ''; else if (k === '-p' || k === '--publish') port = +(v ?? r[++i] ?? '').split(':').at(-2) || 0; else if (/^(--network|--net|--restart|-e|--env|-v|--volume|-w|-u)$/.test(k) && v === undefined) i++; }
      const image = (rest[0] || '').replace(/:latest$/, ''), own = this.images[image], hello = /^nginx(:1\.27-alpine)?$/.test(image); if (!image) return bad('docker: \'docker run\' requires at least 1 argument'); if (!own && !hello) return bad(`Unable to find image '${image}${image.includes(':') ? '' : ':latest'}' locally\ndocker: ${daemon}pull access denied for ${image.split(':')[0]}, repository does not exist.`);
      if (name && !/^[a-zA-Z0-9][\w.-]+$/.test(name)) return bad(`docker: ${daemon}Invalid container name (${name}), only [a-zA-Z0-9][a-zA-Z0-9_.-] are allowed.`); if (Backend.containers.some(c => c.name === name)) return bad(`docker: ${daemon}Conflict. The container name "/${name}" is already in use. You have to remove (or rename) that container.`);
      if (port && Backend.containers.some(c => c.up && (c.box ? c.box.port === port : new RegExp(`(^|[ :])${port}(->|/)`).test(c.ports)))) return bad(`docker: ${daemon}Bind for 0.0.0.0:${port} failed: port is already allocated`); if (this.boxes.length > 5) return bad(`docker: ${daemon}no space left on device`);
      if (!name) { const a = ['sleepy', 'humble', 'crispy', 'brave', 'lazy', 'late'], b = ['samosa', 'momo', 'biscuit', 'papaya', 'jalebi', 'chanachur']; do name = a[floor(random() * 6)] + '_' + b[floor(random() * 6)]; while (Backend.containers.some(c => c.name === name)); } const id = sha_(name + Date.now()) + sha_(name).slice(0, 24);
      this.boxes.push({name, id: id.slice(0, 12), image, port, hello: !own || own.hello, tree: own ? own.tree : {}, up: true, fresh: true}); this.dock(); put(id); return true;
    }
    if (sub === 'rm') {
      const force = r.some(q => /^(-f|--force)$/.test(q)), names = r.filter(q => q[0] !== '-'); if (!names.length) return bad('docker: \'docker rm\' requires at least 1 argument'); for (const n of names) { const c = Backend.find(n); if (!c) { bad(`${daemon}No such container: ${n}`); continue; } if (c.name === '303') { put('303: no.', 'odd_'); continue; } if (!c.box) { bad(`${daemon}permission denied`); continue; } if (c.up && !force) { bad(`${daemon}cannot remove container "/${c.name}": container is running: stop the container before removing or force remove`); continue; } this.boxes.splice(this.boxes.indexOf(c.box), 1); this.dock(); put(n); } return true;
    }
    if (sub === 'network') { if (r[0] !== 'ls') return bad(`docker network ${r[0] || ''}: permission denied`); put('NETWORK ID     NAME      DRIVER    SCOPE\n7f1c0a93be21   xielit    bridge    local'); return true; }
    if (sub === 'logs') { const c = Backend.find(r.filter(q => q[0] !== '-').at(-1)); if (!c?.box) return false; put(['nginx/1.27', ...(c.box.hits || [])].join('\n')); return true; }
    return false;
  },

  // ---- For Gitea ----
  /** A pull request as it stands on the server. */
  pull(g, [num, title, who, from, to, body]) { const id = g.pulls[num] || g.server[from], main = g.server[to]; if (!id || num === 15 && (this.off || !g.pulls[15])) return null; if (num === 15) { const merged = this.story.merged, at = g.fork(main, id); return {num, title, who, from, to, body, id, merged, base: g.all.get(id).from[0], closed: !merged && this.story.log.at(-1) === 'close', bad: merged ? [] : at ? g.blend(id, at, from, g.tree(main)).bad : [this.NIGHT]}; } const merged = g.has(main, id), base = g.fork(main, id); if (!merged) return {num, title, who, from, to, body, id, base, merged, bad: g.blend(id, base, from, g.tree(main)).bad}; const at = g.past(main).find(k => g.all.get(k).from.length > 1 && g.has(g.all.get(k).from[1], id)); return {num, title, who, from, to, body, id, merged, bad: [], base: (at && g.fork(g.all.get(at).from[0], id)) || base}; },
  ago(t) { const m = Math.max(0, (Sky.date().getTime() - t) / 6e4), s = (n, w) => `${n} ${w}${n === 1 ? '' : 's'} ago`; return m < 1.5 ? 'just now' : m < 60 ? s(Math.floor(m), 'minute') : m < 1440 ? s(Math.floor(m / 60), 'hour') : m < 2880 ? 'yesterday' : m < 10080 ? s(Math.floor(m / 1440), 'day') : m < 20160 ? 'last week' : m < 43200 ? s(Math.floor(m / 10080), 'week') : s(Math.max(1, Math.floor(m / 43200)), 'month'); },
  /** The newest commit that changed [p], a file or a folder. */
  last(g, from, p) { const part = t => Object.keys(t).filter(k => k === p || k.startsWith(p + '/')).map(k => k + '\0' + t[k]).join('\0'), l = g.past(from); return l.find(k => { const c = g.all.get(k), mine = part(c.tree); return mine && c.from.every(f => part(g.tree(f)) !== mine); }) || l[0]; },
  LANG: {js: ['JavaScript', '#f1e05a'], kt: ['Kotlin', '#a97bff'], py: ['Python', '#3572a5'], html: ['HTML', '#e34c26'], css: ['CSS', '#663399'], Makefile: ['Makefile', '#427819'], Dockerfile: ['Dockerfile', '#384d54']},
  langs(tree) { const n = {}; let all = 0; for (const [p, t] of Object.entries(tree)) { const l = this.LANG[p.split(/[./]/).pop()]; if (l) { n[l[0]] = [(n[l[0]]?.[0] || 0) + t.length, l[1]]; all += t.length; } } return Object.entries(n).sort((a, b) => b[1][0] - a[1][0]).map(([k, [v, c]]) => [k, Math.round(v / all * 1000) / 10, c]); },
};
