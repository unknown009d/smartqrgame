'use strict';
// Simulated Docker engine & dev workflow behind the normal Terminal app, with Pintu's debugging conversation
// running exclusively inside Xhatsapp (pc.js). No separate Server window. Everything runs locally in this page.
const Backend = {
  at: 0, t: 0, used: 0, due: [], tested: false, started: false, finished: false, ready: false,
  ver: '1.27', shell: null, busy: false, free: false, walk: 0, steps: 0, stopped: false, pace: 0, nudge: 0,
  termPut: null, termPrompt: null,
  EDGES: [
    ['Main Gate – Fork', 40, 0, 10],
    ['Fork – Roundabout', 12, 1, 20],
    ['Roundabout – Admin', 25, 2, 10],
  ],
  containers: [
    {name: 'smartqrnav-api', id: 'c4f91a2e8b10', image: 'smartqrnav/api:1.27', cmd: 'uvicorn app.main:app --port 8000', up: true, status: 'Up 2 hours (unhealthy)', ports: '0.0.0.0:8000->8000/tcp', cpu: '4.2%', mem: '148MiB / 2GiB'},
    {name: 'smartqrnav-db', id: '8b2c7d41e903', image: 'postgres:16-alpine', cmd: 'docker-entrypoint.sh postgres', up: true, status: 'Up 14 days (healthy)', ports: '5432/tcp', cpu: '1.1%', mem: '92MiB / 2GiB'},
    {name: 'gitea', id: '5a71e03c9f12', image: 'gitea/gitea:1.22', cmd: '/usr/bin/entrypoint', up: true, status: 'Up 14 days (healthy)', ports: '0.0.0.0:3000->3000/tcp, 2222->22/tcp', cpu: '0.8%', mem: '114MiB / 2GiB'},
    {name: 'nginx-proxy', id: '2d90b6a14c55', image: 'nginx:1.27-alpine', cmd: 'nginx -g daemon off;', up: true, status: 'Up 14 days', ports: '80/tcp, 443/tcp', cpu: '0.2%', mem: '18MiB / 2GiB'},
    {name: '303', id: '030303030303', image: '<none>', cmd: '/bin/wait --seat=10', up: true, status: 'Up since 27 Dec 2016', ports: '0.0.0.0:303->303/tcp', cpu: '0.0%', mem: '3.03MiB / 2GiB', eerie: true},
  ],
  // Natural, humble Pintu thread delivered purely inside Xhatsapp
  STEPS: [
    {
      p: ['hey bro, free for two minutes?', 'people are saying the app keeps telling them to walk around the roundabout again'],
      pick: [
        ['Let me check the Docker logs.', 'thanks bro, sitting right beside you if you need anything'],
        ['Did you change the route file?', 'yeah I tweaked the calm bonus line earlier, maybe something broke there'],
      ],
    },
    {p: ['can you check docker logs smartqrnav-api in terminal once? I am not sure what is printing there'], cmd: 'logs'},
    {
      p: ['wait, why is there a minus sign in front of the number on your screen?'],
      pick: [
        ['Look at the route cost.', 'oh… minus four? how did a minus come there'],
        ['The roundabout edge went negative.', 'ohh wait… negative cost means going round looks cheaper!'],
      ],
    },
    {p: ['metres + 5 per turn − calm bonus… which one drops below zero? tap it once na'], sum: true},
    {
      p: ['ohhh, 12 + 5 − 20 is minus 3! no wonder it kept looping', 'how should we fix that?'],
      pick: [
        ['Use calm as a tie-breaker only.', 'okay, that makes way more sense bro'],
        ['Clamp edge cost to at least 1.', 'got it, max(1, cost). nothing goes negative then'],
      ],
    },
    {p: ['I updated that line in my copy', 'can you run docker exec smartqrnav-api pytest once? I always mix up the exec flags'], cmd: 'test'},
    {p: ['302 passed, nice! not sure what that 1 skipped test for 303 is though', 'can you run docker compose up -d --build?'], cmd: 'deploy'},
    {p: ['wait… port 303 is taken by a container running since 2016?', 'try docker stop 303 in terminal once'], cmd: 'stop 303'},
    {p: ['okay it stopped. run docker compose up -d --build again bro'], cmd: 'deploy'},
    {p: ['container is healthy now! check docker logs smartqrnav-api once to confirm routes look normal'], cmd: 'logs'},
    {
      p: ['wait, what is that last line?', '“no phone”, heading to your desk… are you expecting someone?'],
      pick: [
        ['Stop the container.', 'yeah, better stop it right now'],
        ['It says second floor to my desk.', 'weird… nobody is supposed to be on second floor'],
      ],
    },
    {p: ['run docker stop smartqrnav-api once bro, just to be safe'], cmd: 'stop'},
    {
      p: ['stopped at 28 of 29… weird, probably some old test route cached', 'anyway, everything fine na? come for tea in a bit, don’t go without me'],
      pick: [
        ['I’m fine. Go ahead.', 'no yaar, alone is boring. I will wait'],
        ['Good catch on the formula.', 'thanks bro, nice working together'],
        ['Check behind you.', 'nothing there bro, just the plant. everything fine na?'],
      ],
      end: true,
    },
  ],
  get step() { return this.STEPS[this.at]; },
  find(ref) {
    if (!ref) return null;
    const r = String(ref).toLowerCase();
    return this.containers.find(c => c.name.toLowerCase() === r || c.id.startsWith(r)) || null;
  },
  prompt() { return this.shell ? `root@${this.shell}:/app#` : 'C:\\Users\\you>'; },
  attachTerm(put, setPrompt) {
    this.termPut = put;
    this.termPrompt = setPrompt;
    setPrompt?.(this.prompt());
  },
  detachTerm() { this.termPut = null; this.termPrompt = null; },
  emit(t, c = '') { if (this.termPut) this.termPut(t, c); },
  setShell(name) { this.shell = name; this.termPrompt?.(this.prompt()); },
  after(s, f) { this.due.push([this.t + s, f]); },
  slow(lines, then) {
    this.busy = true;
    let s = 0;
    for (const [d, t, c] of lines) { s += d; this.after(s, () => this.emit(t, c)); }
    this.after(s + .35, () => { this.busy = false; then?.(); });
  },

  // ---- Story progression exclusively in Xhatsapp (Desk.ensureChats().pintu) ----
  startStory() {
    if (this.started || this.finished) return;
    this.started = true;
    this.begin();
  },
  sendPintu(lines, then) {
    if (!Array.isArray(lines) || !lines.length) { then?.(); return; }
    let s = .4;
    for (let i = 0; i < lines.length; i++) {
      const q = lines[i], last = i === lines.length - 1;
      const delay = .75 + Math.min(2.2, q.length * .022);
      this.after(s, () => Desk.setTyping?.('pintu', true));
      s += delay;
      this.after(s, () => {
        Desk.setTyping?.('pintu', false);
        Desk.pushFrom?.('pintu', q, {notify: i === 0 || last});
        if (last) then?.();
      });
      s += .28;
    }
  },
  begin() {
    const s = this.step;
    this.ready = false;
    Desk.setStoryUI?.('pintu', null, null);
    if (!s) return;
    this.sendPintu(s.p, () => {
      this.ready = true;
      if (s.pick) {
        const choices = s.pick.map(([label, reply]) => ({
          label,
          on: () => {
            if (!this.ready) return;
            this.ready = false;
            this.sendPintu([reply], () => s.end ? this.done() : this.next());
          },
        }));
        Desk.setStoryUI?.('pintu', choices, null);
      } else if (s.sum) {
        const cards = this.EDGES.map(([name, m, k, calm], i) => ({
          title: name,
          sub: `${m} m, ${k} turn${k === 1 ? '' : 's'}, calm ${calm}`,
          on: () => {
            if (!this.ready) return;
            this.ready = false;
            if (i === 1) {
              Desk.pickStory?.('pintu', name, () => this.next());
            } else {
              const wrong = i === 0
                ? '40 + 0 − 10 is 30, that one stays positive. try another?'
                : '25 + 10 − 10 is 25, still positive. try the roundabout one?';
              Desk.pickStory?.('pintu', name, () => {
                this.sendPintu([wrong], () => {
                  this.ready = true;
                  Desk.setStoryUI?.('pintu', null, cards);
                });
              });
            }
          },
        }));
        Desk.setStoryUI?.('pintu', null, cards);
      } else if (s.cmd) {
        this.nudge = this.t + 26;
      }
    });
  },
  next() { this.at++; this.begin(); },
  did(c) {
    if (!this.started) {
      // Allow starting naturally if player investigates in terminal first
      if (c === 'logs') { this.started = true; this.at = 2; this.begin(); }
      return;
    }
    if (this.step?.cmd === c) {
      this.ready = false;
      this.nudge = 0;
      Desk.setStoryUI?.('pintu', null, null);
      this.next();
    }
  },
  done() {
    this.finished = true;
    this.at = this.STEPS.length;
    Desk.setStoryUI?.('pintu', null, null);
    if (typeof Folk !== 'undefined') Folk.know.add('walk');
    if (typeof Xocial !== 'undefined') {
      Xocial.POSTS.unshift([
        'fix', 'Pintu', 'now',
        'Fixed that roundabout loop on SmartQrNav today! Caught a negative edge cost in the formula. Finally no more walking in circles.',
        'x_cricket', 24,
        [['Joy', 'no more circles?'], ['Mampi', 'nice catch'], ['Pintu', 'Thanks, good team effort!']],
      ]);
      Xocial.note('Pintu', 'mentioned you', 'xocial/u/Pintu');
    }
    if (Desk.CODE && typeof Desk.CODE['commits.log'] === 'string') {
      Desk.CODE['commits.log'] = 'b7e4  fix(route): clamp edge cost >= 1\n' + Desk.CODE['commits.log'];
    }
    if (typeof Talk !== 'undefined' && Talk.Pintu?.hi) {
      Talk.Pintu.hi.unshift([['', 'Hey bro, containers running smoothly na? Everything fine?']]);
    }
  },

  // ---- Real Terminal Docker & Git CLI ----
  exec(raw, put, clear, setPrompt) {
    this.termPut = put;
    this.termPrompt = setPrompt;
    const trimmed = raw.trim();
    if (!trimmed) return true;
    const tokens = trimmed.split(/\s+/);
    const cmd = tokens[0].toLowerCase();

    if (this.busy) { put('One moment…', 'dim_'); return true; }

    // Inside container shell: docker exec -it <name> sh
    if (this.shell) {
      const c = this.find(this.shell);
      if (cmd === 'exit' || cmd === 'logout') { this.setShell(null); put('logout', 'dim_'); return true; }
      if (cmd === 'clear' || cmd === 'cls') { clear(); return true; }
      if (cmd === 'pwd') { put('/app'); return true; }
      if (cmd === 'whoami') { put('root'); return true; }
      if (cmd === 'ls') {
        put(this.shell === 'smartqrnav-api' ? 'Dockerfile  main.py  route.py  requirements.txt  tests/' : this.shell === 'gitea' ? 'conf/  data/  log/' : 'bin/  etc/  var/');
        return true;
      }
      if (cmd === 'ps') {
        put(`PID   USER     COMMAND\n1     root     ${c?.cmd || 'sh'}\n14    root     sh`);
        return true;
      }
      if (cmd === 'env') {
        put(this.shell === 'smartqrnav-api' ? `ROUTES_VERSION=${this.ver}\nDB_HOST=smartqrnav-db\nPORT=8000` : 'PATH=/usr/local/bin:/usr/bin:/bin');
        return true;
      }
      if (cmd === 'cat' && /route\.py$/.test(tokens[1] || '')) {
        put(this.routeCode());
        return true;
      }
      if (cmd === 'pytest' || cmd === 'test') {
        this.runTests(put);
        return true;
      }
      if (cmd === 'help') {
        put('Container shell commands: ls  pwd  whoami  ps  env  cat route.py  pytest  clear  exit');
        return true;
      }
      put(`sh: ${cmd}: not found`);
      return true;
    }

    // Host commands
    if (cmd === 'docker' || cmd === 'docker-compose') {
      const args = cmd === 'docker-compose' ? ['compose', ...tokens.slice(1)] : tokens.slice(1);
      return this.docker(args, put);
    }
    if (cmd === 'git') return this.git(tokens.slice(1), put);
    if (cmd === 'logs') { this.logs('smartqrnav-api', put); return true; }
    if (cmd === 'test' || cmd === 'pytest') { this.runTests(put); return true; }
    if (cmd === 'deploy') { this.deploy(put); return true; }
    if (cmd === 'stop' || cmd === 'kill') { this.stopContainer(tokens[1] || 'smartqrnav-api', put); return true; }
    if (cmd === 'rollback') {
      put(this.ver === '1.27' ? '1.26: image removed.\n1.25: image removed.\nThere is no earlier tag left.' : 'smartqrnav-api 1.28 is healthy. Leave it.');
      return true;
    }
    return false;
  },
  routeCode() {
    if (this.at >= 5 || this.ver === '1.28') {
      return `def edge_cost(metres, turns, calm):\n    # Calm is tie-break only; never let edge cost drop below 1.\n    return max(1, metres + turns * 5)`;
    }
    return `def edge_cost(metres, turns, calm):\n    # BUG: Fork -> Roundabout gives 12 + 5 - 20 = -3\n    return metres + turns * 5 - calm`;
  },
  docker(args, put) {
    const sub = (args[0] || '').toLowerCase();
    if (!sub || sub === 'help' || sub === '--help' || sub === '-h') {
      put([
        'Usage: docker [COMMAND]',
        '  ps [-a]                    List containers',
        '  logs [-f] <container>      Fetch container logs',
        '  exec -it <container> sh    Open shell inside a container',
        '  exec <container> <cmd>     Run command (e.g. pytest)',
        '  compose up -d --build      Rebuild and start stack',
        '  compose ps | logs          Stack status / logs',
        '  stop | start | restart     Control container state',
        '  stats [--no-stream]        Resource usage snapshot',
        '  images                     List local images',
        '  inspect <container>        Show container metadata',
      ].join('\n'));
      return true;
    }
    if (sub === 'ps' || (sub === 'container' && args[1] === 'ls')) {
      const all = args.includes('-a') || args.includes('--all');
      this.printPs(put, all);
      if (!this.started && !this.finished) this.after(.8, () => this.startStory());
      return true;
    }
    if (sub === 'images') {
      put([
        'REPOSITORY       TAG          IMAGE ID       SIZE',
        `smartqrnav/api   ${this.ver}         c4f91a2e8b10   214MB`,
        'postgres         16-alpine    8b2c7d41e903   248MB',
        'gitea/gitea      1.22         5a71e03c9f12   163MB',
        'nginx            1.27-alpine  2d90b6a14c55   47MB',
        '<none>           <none>       030303030303   3.03MB',
      ].join('\n'));
      return true;
    }
    if (sub === 'stats') {
      const rows = ['CONTAINER ID   NAME             CPU %   MEM USAGE / LIMIT'];
      for (const c of this.containers) if (c.up) rows.push(`${c.id.padEnd(14)} ${c.name.padEnd(16)} ${c.cpu.padEnd(7)} ${c.mem}`);
      put(rows.join('\n'));
      return true;
    }
    if (sub === 'inspect') {
      const c = this.find(args[1]);
      if (!c) { put(`Error: No such object: ${args[1] || ''}`, 'bad_'); return true; }
      put(JSON.stringify({
        Id: c.id,
        Name: '/' + c.name,
        Image: c.image,
        State: {Running: c.up, Status: c.status},
        Created: c.eerie ? '2016-12-27T03:03:00Z' : '2026-12-14T09:10:00Z',
        Owner: c.eerie ? null : 'xielit-ngin',
        Ports: c.ports,
      }, null, 2), c.eerie ? 'odd_' : '');
      return true;
    }
    if (sub === 'logs') {
      const clean = args.slice(1).filter(a => !a.startsWith('-'));
      const target = clean.find(a => !/^\d+$/.test(a)) || clean[0] || 'smartqrnav-api';
      this.logs(target, put);
      return true;
    }
    if (sub === 'exec') {
      let i = 1;
      while (i < args.length && args[i].startsWith('-')) i++;
      const name = args[i++];
      const rest = args.slice(i);
      const c = this.find(name);
      if (!c) { put(`Error response from daemon: No such container: ${name || ''}`, 'bad_'); return true; }
      if (!c.up) { put(`Error response from daemon: Container ${c.name} is not running`, 'bad_'); return true; }
      if (c.eerie) { put('Error response from daemon: container 303 has no shell (nobody is supposed to look inside)', 'odd_'); return true; }
      const joined = rest.join(' ').toLowerCase();
      if (!rest.length || /^(sh|bash|\/bin\/sh|\/bin\/bash)$/.test(joined)) {
        this.setShell(c.name);
        put(`Connected to ${c.name} (${c.image}). Type exit to return.`, 'dim_');
        return true;
      }
      if (/pytest|test/.test(joined)) { this.runTests(put); return true; }
      if (/cat\s+.*route\.py/.test(joined)) { put(this.routeCode()); return true; }
      if (joined === 'ls') { put(c.name === 'smartqrnav-api' ? 'Dockerfile  main.py  route.py  requirements.txt  tests/' : 'conf/  data/  log/'); return true; }
      if (joined === 'whoami') { put('root'); return true; }
      if (joined === 'env') { put(c.name === 'smartqrnav-api' ? `ROUTES_VERSION=${this.ver}\nDB_HOST=smartqrnav-db\nPORT=8000` : 'PATH=/usr/local/bin:/usr/bin:/bin'); return true; }
      put(`exec ${c.name}: ${rest.join(' ')} (exit 0)`);
      return true;
    }
    if (sub === 'stop' || sub === 'kill') {
      this.stopContainer(args[1], put);
      return true;
    }
    if (sub === 'start') {
      const c = this.find(args[1]);
      if (!c) { put(`Error response from daemon: No such container: ${args[1] || ''}`, 'bad_'); return true; }
      c.up = true; c.status = c.eerie ? 'Up since 27 Dec 2016' : 'Up less than a second (healthy)';
      put(c.eerie ? '303 started. You probably shouldn’t have done that.' : c.name, c.eerie ? 'odd_' : 'good_');
      return true;
    }
    if (sub === 'restart') {
      const c = this.find(args[1]);
      if (!c) { put(`Error response from daemon: No such container: ${args[1] || ''}`, 'bad_'); return true; }
      c.up = true; c.status = c.eerie ? 'Up since 27 Dec 2016' : 'Up 1 second (healthy)';
      put(c.eerie ? '303 restarted. Still no owner.' : `Restarted ${c.name}`, c.eerie ? 'odd_' : 'good_');
      return true;
    }
    if (sub === 'compose') {
      const csub = (args[1] || '').toLowerCase();
      if (csub === 'ps' || !csub) { this.printPs(put, true); return true; }
      if (csub === 'logs') { this.logs(args[2] || 'smartqrnav-api', put); return true; }
      if (csub === 'up') { this.deploy(put); return true; }
      if (csub === 'restart') {
        const tgt = args[2] || 'smartqrnav-api';
        const c = this.find(tgt);
        if (c) { c.up = true; c.status = 'Up 1 second (healthy)'; put(`Container ${c.name}  Restarted`, 'good_'); }
        else put(`no such service: ${tgt}`, 'bad_');
        return true;
      }
      if (csub === 'stop' || csub === 'down') {
        this.stopContainer(args[2] || 'smartqrnav-api', put);
        return true;
      }
      put(`docker compose: unknown subcommand '${csub}'`);
      return true;
    }
    put(`docker: '${sub}' is not a docker command. Try 'docker --help'.`, 'bad_');
    return true;
  },
  printPs(put, all) {
    const rows = ['CONTAINER ID   IMAGE                STATUS                    PORTS                               NAMES'];
    for (const c of this.containers) {
      if (!all && !c.up) continue;
      rows.push(`${c.id.padEnd(14)} ${c.image.padEnd(20)} ${c.status.padEnd(25)} ${(c.up ? c.ports : '').padEnd(35)} ${c.name}`);
    }
    put(rows.join('\n'));
  },
  logs(ref, put) {
    const c = this.find(ref);
    if (!c) { put(`Error response from daemon: No such container: ${ref}`, 'bad_'); return; }
    if (c.name === 'smartqrnav-api') {
      if (!c.up && this.stopped) {
        put('11:29:03  second floor → your desk       29.0   28 of 29, waiting', 'odd_');
        return;
      }
      if (this.at >= 9 || this.ver === '1.28') {
        put('11:20:41  Main Gate → Reception          61.0   arrived\n11:20:58  Library → Hall                 22.0   arrived\n11:21:12  Bus stop → Canteen (cake)      48.0   arrived');
        if (this.at < 12 && !this.stopped) {
          this.after(.9, () => {
            this.emit('11:21:13  second floor → your desk       29.0   no phone', 'odd_');
            this.walk = 1;
            this.steps = 0;
            this.did('logs');
          });
        } else if (this.stopped) {
          put('11:29:03  second floor → your desk       29.0   28 of 29, waiting', 'odd_');
        }
        return;
      }
      put('10:41:02  Main Gate → Reception          61.0   on the way\n10:41:09  Main Gate → Reception          −4.0   passed the Roundabout again\n10:41:16  Main Gate → Reception          −7.0   passed the Roundabout again\n10:41:23  Main Gate → Reception         −10.0   passed the Roundabout again', 'bad_');
      this.after(.5, () => this.did('logs'));
      return;
    }
    if (c.name === 'gitea') {
      put([
        '2026/12/28 09:48:11 HTTP POST /user/login 401 (pintu) — invalid credentials',
        '2026/12/28 10:12:04 GIT  push pintu/smartqrnav main (p001 update)',
        '2026/12/28 03:03:00 GIT  push pintu/smartqrnav main (303c) from 127.0.0.1',
      ].join('\n'));
      return;
    }
    if (c.name === '303') {
      put('[03:03:00] listening on :303\n[03:03:01] empty seat reserved\n[03:03:03] waiting for ten', 'odd_');
      return;
    }
    if (c.name === 'smartqrnav-db') {
      put('2026-12-28 09:00:00 UTC [1] LOG:  database system is ready to accept connections\n2026-12-28 10:40:12 UTC [42] LOG:  graph nodes=184 edges=312 loaded');
      return;
    }
    put('nginx: 10.0.0.1 - GET /api/health 200\nnginx: git.xielitagt.in -> gitea:3000 (ok)');
  },
  runTests(put) {
    if (this.at < 5) {
      this.slow([
        [.3, 'collecting 303 tests …'],
        [.9, 'tests/test_route.py::route_never_below_zero FAILED', 'bad_'],
        [.4, '301 passed, 1 failed, 1 skipped', 'bad_'],
      ]);
      return;
    }
    this.tested = true;
    this.slow([
      [.3, 'collecting 303 tests …'],
      [.6, 'stairs … ok\nlift … ok\nquiet mode … ok'],
      [.6, 'route_never_below_zero … ok', 'good_'],
      [.6, 'somebody_is_behind_you … skipped (303)', 'dim_'],
      [.35, '302 passed, 1 skipped (303)', 'good_'],
    ], () => this.did('test'));
  },
  deploy(put) {
    if (this.at < 6) {
      put(this.at < 5 ? 'No route changes staged yet.' : 'Run pytest inside smartqrnav-api first.', 'dim_');
      return;
    }
    if (this.ver === '1.28') {
      put('Container smartqrnav-api  Running (1.28 healthy)', 'good_');
      return;
    }
    if (!this.free) {
      this.slow([
        [.3, '[+] Building smartqrnav/api:1.28 …'],
        [.8, '[+] Running 3/4  smartqrnav-db, gitea, nginx-proxy healthy'],
        [.8, 'Error response from daemon: Bind for 0.0.0.0:303 failed: port is already allocated by container 303 (running since 27 Dec 2016)', 'bad_'],
      ], () => this.did('deploy'));
      return;
    }
    const api = this.find('smartqrnav-api');
    this.slow([
      [.3, '[+] Building smartqrnav/api:1.28 …'],
      [.7, '[+] Recreating smartqrnav-api …'],
      [.7, '[+] Container smartqrnav-api  Started (healthy)', 'good_'],
    ], () => {
      this.ver = '1.28';
      if (api) { api.image = 'smartqrnav/api:1.28'; api.status = 'Up 1 second (healthy)'; api.up = true; }
      this.did('deploy');
    });
  },
  stopContainer(ref, put) {
    if (!ref) { put('docker stop: requires at least 1 argument', 'bad_'); return; }
    const c = this.find(ref);
    if (!c) { put(`Error response from daemon: No such container: ${ref}`, 'bad_'); return; }
    if (c.name === '303') {
      if (this.free) { put('303 is already stopped.', 'dim_'); return; }
      this.free = true;
      this.slow([
        [.4, 'stopping 303 …'],
        [1.2, '303: are you sure?', 'odd_'],
        [1.0, '303'],
      ], () => {
        c.up = false;
        c.status = 'Exited (0) just now';
        this.did('stop 303');
      });
      return;
    }
    if (c.name === 'smartqrnav-api' && this.walk && !this.stopped) {
      this.stopped = true;
      this.walk = 0;
      this.slow([
        [.3, 'stopping smartqrnav-api …'],
        [1.4, 'stopped at step 28 of 29', 'odd_'],
        [.4, 'smartqrnav-api'],
      ], () => {
        c.up = false;
        c.status = 'Exited (0) just now';
        this.did('stop');
      });
      return;
    }
    c.up = false;
    c.status = 'Exited (0) just now';
    if (this.shell === c.name) this.setShell(null);
    put(c.name, 'dim_');
  },
  git(args, put) {
    const sub = (args[0] || '').toLowerCase();
    if (sub === 'status') {
      put('On branch main\nYour branch is up to date with origin/main (git.xielitagt.in/pintu/smartqrnav).\nnothing to commit, working tree clean');
    } else if (sub === 'log') {
      put([
        '0beafb3aa3  feat(sim): walkable campus prototype and evening routines  (you)',
        '9d124e8c01  fix(route): restore obstacle checks after merge             (you)',
        'p0029a1f10  fix merge                                                   (pintu)',
        '303c000303  check the last picture                                      (03:03)',
      ].join('\n'));
    } else if (sub === 'branch') {
      put('* main\n  math-draft\n  archive/2025');
    } else if (sub === 'pull') {
      put('Already up to date.');
    } else if (sub === 'push') {
      put('Everything up-to-date');
    } else {
      put('git: try status, log, branch, pull, push (remote: git.xielitagt.in/pintu/smartqrnav)');
    }
    return true;
  },

  /** Called every frame (Desk.frame). */
  tick(dt) {
    this.t += dt;
    if (Desk.on && !Desk.starts && !this.started && !this.finished) {
      this.used += dt;
      if (this.used > 28) this.startStory();
    }
    for (let i = 0; i < this.due.length; i++) {
      if (this.due[i][0] <= this.t) this.due.splice(i--, 1)[0][1]();
    }
    this.due.sort((a, b) => a[0] - b[0]);
    if (this.walk && this.steps < 27 && (this.pace = (this.pace || 0) + dt) > 2.4) {
      this.pace = 0;
      this.steps++;
      this.emit(`          step ${this.steps} of 29`, 'odd_');
    }
    if (this.nudge && this.t > this.nudge && this.step?.cmd && this.ready) {
      this.nudge = 0;
      const hint = {
        logs: 'try “docker logs smartqrnav-api” in Terminal whenever you’re free',
        test: 'try “docker exec smartqrnav-api pytest” in Terminal',
        deploy: 'try “docker compose up -d --build” in Terminal',
        'stop 303': 'try “docker stop 303” in Terminal',
        stop: 'try “docker stop smartqrnav-api” in Terminal',
      }[this.step.cmd];
      if (hint) this.sendPintu([hint]);
    }
  },
};
{ const f = Desk.frame; Desk.frame = function (dt) { f.call(this, dt); Backend.tick(dt); }; }
