'use strict';
// The Server window on their computer: the morning the app sends people in circles. Ponit, in the chat on the right, blames the application until
// it turns out to be Ponit's own sum; from then on it's fun, for that is the maths behind it. The tests are the player's, too. Getting it onto the server is the player's part, in the black window on the left. Everything is made up and runs only in this page. When it
// works again, the log shows somebody who asks for a way without having a phone.
Object.assign(LUCIDE, {server: '<rect width="20" height="8" x="2" y="2" rx="2"/><rect width="20" height="8" x="2" y="14" rx="2"/><path d="M6 6h.01M6 18h.01"/>'});
Desk.APPS.server = ['Server', 'server', '#4a5b66'];
const Backend = {
  at: 0, t: 0, used: 0, due: [], tested: false, ver: '1.27', EDGES: [['Main Gate – Fork', 40, 0, 10], ['Fork – Roundabout', 12, 1, 20], ['Roundabout – Admin', 25, 2, 10]],
  // One after the other: what Ponit writes, then what is needed of the player: something to say, a command, or a line of the sum to point at
  STEPS: [
    {p: ['hi bro, everything fine na? did you eat?', 'one small issue came after I pushed on Gitea. people are going round and round near roundabout', 'I saw some extra lines during merge conflict so I removed them and kept mine'], pick: [['That was my code, Ponit.', 'arre sorry bro! I didn’t know who wrote it, so I thought extra code came'], ['Did you test it?', 'logic was fine in my head bro, rest docker setup you check once na'], ['Did you commit cleanly?', 'I wrote “update” and pushed to main. password 1234 worked smoothly']]},
    {p: ['you know that docker container and black window better than me', 'can you check logs once? I am sitting nearby only'], cmd: 'logs'},
    {p: ['so many lines yaar. where exactly is the problem?', 'tell me which side to look na'], pick: [['Far right. The number.', 'oh… minus four? how minus came there'], ['Look at the route cost.', 'cost has minus in front of it. okay wait, that is from my formula']]},
    {p: ['minus cost means going round becomes cheaper', 'okay good catch bro! metres + 5 per turn − calm bonus. which one drops below zero? click on it'], sum: true},
    {p: ['yes! 12 + 5 − 20 = minus 3. so every time round it saves cost', 'good thing you caught it after my merge conflict'], pick: [['Calm shouldn’t make it longer.', 'oh, so calm works as tie-break only. that makes proper sense bro'], ['Clamp it above zero.', 'okay, max(1, cost). simple formula, nothing goes negative'], ['Restore my guard from git.', 'yes bro, next time I will not delete your lines without asking']]},
    {p: ['nice, formula side is clean now', 'tests part you run once na? I always skip tests, you handle cleanly'], cmd: 'test'},
    {p: ['302 tests? you wrote 301 neatly and I wrote 1. team work bro', 'I don’t know who wrote 303 though', 'now deploy in docker na?'], cmd: 'deploy'},
    {p: ['wait, port 303 is already taken by something since 2016?', 'I didn’t touch that container, promise. check docker maybe'], cmd: 'stop 303'},
    {p: ['good, you stopped it cleanly. now deploy again bro'], cmd: 'deploy'},
    {p: ['nice, running smoothly now. thank you yaar, everything is clean on Gitea also', 'check logs once to confirm'], cmd: 'logs'},
    {p: ['wait, who is that last line?', 'no phone? how someone asks route without phone', 'says “to: your desk”. someone is coming to meet you?'], pick: [['Switch it off.', 'I can’t see that one in my file. you stop it na'], ['It says “to: your desk”.', 'do you have a visitor today? wait, you didn’t tell me']]},
    {p: ['type stop once bro, just to be safe'], cmd: 'stop'},
    {p: ['28 of 29… stopped just outside?', '…okay fine, maybe old log line only', 'anyway bro, everything okay na? come for tea, don’t go without me'], pick: [['I’m fine. Go ahead.', 'no yaar, alone is boring. I will wait'], ['No. Good logic catch though.', 'thank you bro! nice team work'], ['No. Check behind you.', 'nothing there bro, just plant. everything fine na?']], end: true},
  ],
  get step() { return this.STEPS[this.at]; },
  // ---- The window ----
  open(box) {
    if (!this.el) { this.log = h_('div'); this.line = h_('input', {'aria-label': 'Command', autocomplete: 'off', spellcheck: 'false'}); this.line.onkeydown = e => { if (e.key === 'Enter') { const q = this.line.value.trim(); this.line.value = ''; if (q) this.run(q); } }; this.wrap = h_('div', {class: 'term', on: () => { if (!getSelection().toString()) this.line.focus(); }}, this.log, h_('label', {}, 'campus-server $', this.line)); this.chat = h_('div', {class: 'log'}); this.foot = h_('div', {class: 'picks'}); this.keys = h_('div', {class: 'chips'}, ['help', 'status', 'logs', 'test', 'deploy', 'rollback'].map(c => h_('button', {on: () => this.run(c)}, c)));
      this.el = h_('div', {class: 'server'}, h_('div', {class: 'left'}, this.wrap, this.keys), h_('div', {class: 'talk'}, h_('header', {}, Xocial.face('Ponit', 34, false), h_('div', {}, h_('b', {}, 'Ponit'), this.state = h_('small', {}, 'at the next desk'))), this.chat, this.foot)); this.put('campus-server, connected as you\nroutes 1.27 is running. Type help for a list.', 'dim_'); this.begin(); }
    box.append(this.el); setTimeout(() => { this.wrap.scrollTop = this.chat.scrollTop = 1e6; this.line.focus(); });
  },
  put(t, c = '') { this.log.append(h_('p', {class: c}, t)); this.wrap.scrollTop = 1e6; while (this.log.children.length > 90) this.log.firstChild.remove(); },
  after(s, f) { this.due.push([this.t + s, f]); },
  /** Ponit writes: [l], one line after the other, each after a moment of typing. */
  write(l, then) { let s = .5; for (const [i, q] of l.entries()) { this.after(s, () => { this.state.textContent = 'typing…'; }); s += .8 + q.length * .022; this.after(s, () => { this.chat.append(h_('div', {}, h_('span', {}, q))); this.chat.scrollTop = 1e6; if (i === l.length - 1) this.state.textContent = 'at the next desk'; }); s += .35; } this.after(s + .1, () => then?.()); },
  begin() {
    const s = this.step; this.ready = false; this.foot.replaceChildren(); if (!s) return; this.write(s.p, () => {
      this.ready = true; if (s.pick) this.foot.replaceChildren(...s.pick.map(([q, a]) => h_('button', {on: () => { if (!this.ready) return; this.ready = false; this.foot.replaceChildren(); this.chat.append(h_('div', {class: 'mine'}, h_('span', {}, q))); this.chat.scrollTop = 1e6; this.write([a], () => s.end ? this.done() : this.next()); }}, q)));
      if (s.sum) this.foot.replaceChildren(...this.EDGES.map(([n, m, k, c], i) => h_('button', {class: 'edge', on: () => { if (!this.ready) return; if (i === 1) { this.ready = false; this.chat.append(h_('div', {class: 'mine'}, h_('span', {}, n))); this.next(); } else { this.ready = false; this.write([i ? '25 + 10 − 10! that’s 25! five times five! a beautiful way! but not this one' : '40 + 0 − 10 is 30! a lovely number! try another!'], () => { this.ready = true; }); } }}, h_('b', {}, n), h_('span', {}, `${m} m, ${k} turn${k === 1 ? '' : 's'}, calm ${c}`))));
      if (s.cmd) { this.nudge = this.t + 24; this.foot.replaceChildren(h_('p', {}, 'Your turn, in the black window.')); }
    });
  },
  next() { this.at++; this.begin(); },
  /** What was typed did what this step needed. */
  did(c) { if (this.step?.cmd === c) { this.foot.replaceChildren(); this.ready = false; this.next(); } },
  done() { this.at = this.STEPS.length; this.foot.replaceChildren(); Folk.know.add('walk'); Xocial.POSTS.unshift(['fix', 'Ponit', 'now', 'Fixed the roundabout loop on SmartQrNav. Maths formula was mine, Docker deploy and 301 clean tests handled by my teammate. Nice team work.', 'x_cricket', 24, [['Joy', 'no more circles?'], ['Mampi', 'wait who fixed the merge conflict'], ['Ponit', 'Haha my friend handled git neatly.']]]); Xocial.note('Ponit', 'mentioned you', 'xocial/u/Ponit'); Desk.CODE['commits.log'] = 'b7e4  fix(route): clamp cost >= 1 after Ponit merge conflict\n' + Desk.CODE['commits.log']; Talk.Ponit.hi.unshift([['', 'Hey bro, server running smoothly na? Everything fine?']]); },

  // ---- The commands ----
  run(q) {
    this.put('$ ' + q, 'in_'); const c = q.toLowerCase().replace(/^sudo\s+/, '').replace(/\s+/g, ' '), s = this.step, w = c.split(' ')[0], can = {help: () => this.put('status      what is running\ndocker      containers on campus-server\ngitea       self-hosted git status\nlogs        the latest routes\ntest        try everything out before it goes anywhere\ndeploy      put the new version on the server\nrollback    back to the version before\nstop <no>   end something that is running\nclear'), status: () => this.put(`routes ${this.ver}   running\nvoice 0.9     running\nmap           running\ngitea         running (docker)\n${this.free ? '' : '303           running   since 27 Dec 2016   owner: none'}`), docker: () => this.put(`CONTAINER        STATUS\ngitea            up 14d (healthy)\nsmartqrnav-api   up 2h (routes ${this.ver})\npostgres         up 14d${this.free ? '' : '\n303              up since 27 Dec 2016 (unknown image)'}`), gitea: () => this.put('gitea 1.22 (self-hosted, docker)\nrepo: ngin/smartqrnav\nusers: you (admin), ponit (pw: 1234 — please change)\nlast push: "update" by ponit'), clear: () => this.log.replaceChildren(), logs: () => this.logs(), test: () => this.test(), deploy: () => this.deploy(), rollback: () => { this.put(this.ver === '1.27' ? '1.26: gone. 1.25: gone.\nThere’s no way back from here.' : 'Everything is fine as it is. Leave it.'); }, stop: () => this.stop(c), kill: () => this.stop(c.replace('kill', 'stop')), exit: () => Desk.end(Desk.wins.get('server')), ls: () => this.put('docker-compose.yml  routes/  voice/  map/  whoever_reads_this/'), whoami: () => this.put('you. the one who keeps git clean'), cricket: () => this.put('no'), maths: () => this.put('Ask on the right.'), git: () => this.put('gitea: clean on main. (1 uncommitted note from 03:03.)'), ping: () => this.put('303: who is this'), restart: () => this.put('Restarting doesn’t help against a wrong sum.'), hi: () => this.put('campus-server: hi'), hello: () => this.put('campus-server: hi')};
    if (this.busy) { this.put('One moment…', 'dim_'); return; } if (can[w]) can[w](); else this.put(`${w}: not found`);
  },
  logs() {
    if (this.at >= 9) { this.put('11:20:41  Main Gate → Reception          61.0   arrived\n11:20:58  Library → Hall                 22.0   arrived\n11:21:12  Bus stop → Canteen (cake)      48.0   arrived'); if (this.at < 12) this.after(.9, () => { this.put('11:21:13  second floor → your desk       29.0   no phone', 'odd_'); this.walk = 1; this.steps = 0; this.did('logs'); }); else this.put(this.stopped ? '11:29:03  second floor → your desk       29.0   28 of 29, waiting' : '', 'odd_'); return; }
    this.put('10:41:02  Main Gate → Reception          61.0   on the way\n10:41:09  Main Gate → Reception          −4.0   passed the Roundabout again\n10:41:16  Main Gate → Reception          −7.0   passed the Roundabout again\n10:41:23  Main Gate → Reception         −10.0   passed the Roundabout again'); this.after(.6, () => this.did('logs'));
  },
  slow(l, then) { this.busy = true; let s = 0; for (const [d, t, c] of l) { s += d; this.after(s, () => this.put(t, c)); } this.after(s + .4, () => { this.busy = false; then?.(); }); },
  test() { if (this.at < 5) { this.slow([[.3, 'testing …'], [1.1, 'route_never_below_zero … failed', 'bad_'], [.5, '301 passed, 1 failed, 1 skipped']]); return; } this.tested = true; this.slow([[.3, 'testing …'], [.7, 'stairs … ok\nlift … ok\nquiet mode … ok'], [.7, 'route_never_below_zero … ok', 'good_'], [.7, 'somebody_is_behind_you … skipped (303)', 'dim_'], [.4, '302 passed (you wrote 301, Ponit wrote 1), 1 skipped', 'good_']], () => this.did('test')); },
  deploy() {
    if (this.at < 6) { this.put(this.at < 5 ? 'There’s nothing new to send out yet.' : 'Not without the tests.'); return; } if (this.ver === '1.28') { this.put('1.28 is out already.'); return; }
    if (!this.free) { this.slow([[.3, 'packing 1.28 …'], [.9, 'sending ▓▓▓▓▓▓▓▓▓▓ done'], [.9, 'starting …'], [1, 'can’t start: the door is taken by 303 (running since 27 Dec 2016)', 'bad_']], () => this.did('deploy')); return; }
    this.slow([[.3, 'packing 1.28 …'], [.8, 'sending ▓▓▓▓▓▓▓▓▓▓ done'], [.8, 'starting …'], [.8, 'routes 1.28 is running', 'good_']], () => { this.ver = '1.28'; this.did('deploy'); });
  },
  stop(c) {
    if (/303/.test(c) && this.at === 7 || /303/.test(c) && this.free) { if (this.free) { this.put('303 has stopped.'); return; } this.free = true; this.slow([[.4, 'stopping 303 …'], [1.4, '303: are you sure?', 'odd_'], [1.2, 'stopped']], () => this.did('stop 303')); return; }
    if (this.walk && !this.stopped) { this.stopped = true; this.walk = 0; this.slow([[.3, 'stopping the way to your desk …'], [1.6, 'stopped at step 28 of 29', 'odd_']], () => this.did('stop')); return; } if (/303/.test(c)) { this.put('Why? It isn’t doing anything. Yet.'); return; } this.put('Stop what? Say its number.');
  },
  /** Called with every picture (Desk.frame): what is due, and the call for help after a while at the desk. */
  tick(dt) {
    this.t += dt; if (Desk.on && !Desk.starts && !this.asked && !this.el) { this.used += dt; if (this.used > 55) { this.asked = true; Desk.toast('server', 'Ponit', 'your app is broken!! people walk in circles! can you open the server?'); } }
    for (let i = 0; i < this.due.length; i++) if (this.due[i][0] <= this.t) { this.due.splice(i--, 1)[0][1](); } this.due.sort((a, b) => a[0] - b[0]);
    if (this.walk && this.steps < 27 && (this.pace = (this.pace || 0) + dt) > 2.4) { this.pace = 0; this.steps++; this.put(`          step ${this.steps} of 29`, 'odd_'); } if (this.nudge && this.t > this.nudge && this.step?.cmd && this.ready) { this.nudge = 0; this.write([{logs: 'bro try “logs” once? you know docker better', test: 'type “test” na, just to check properly', deploy: 'now “deploy” bro, push it cleanly', 'stop 303': 'maybe “stop 303”? you check docker also', stop: 'just try “stop” once bro'}[this.step.cmd]]); }
  },
};
Desk.server = box => Backend.open(box);
{ const f = Desk.frame; Desk.frame = function (dt) { f.call(this, dt); Backend.tick(dt); }; }
