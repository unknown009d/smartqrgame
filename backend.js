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
    {p: ['hi!! did you eat?', 'your app sends people round and round the roundabout!!', 'this application is so useless. there’s nothing in it'], pick: [['It’s our app, Ponit.', 'then it’s OUR useless app! that’s much nicer!'], ['Did you test it?', 'the logic! in my head! it was all green in there!'], ['Did you change something?', 'me?? no! only a tiny thing. it isn’t that']]},
    {p: ['do we HAVE to look for it? I don’t like looking for mistakes', 'it’s probably the design. can you check in the black window?'], cmd: 'logs'},
    {p: ['so many lines. where do I look?? is it on?', 'I’m not capable of this. I’m really not'], pick: [['Far right. The number.', 'which right? oh. OH. minus four??'], ['You are. Look at the cost.', 'I like costs! …why has it got a line in front of it']]},
    {p: ['it’s a MINUS. a way that costs LESS than nothing!!', 'wait. that’s MY code', 'okay NOW I want to look!! metres, plus 5 for every turn, minus a bonus if it’s calm. which one falls below zero? click on it!'], sum: true},
    {p: ['YES! 12 + 5 − 20! minus THREE!! every time round somebody SAVES something! of course they go round! I would too!', 'you wanted calm ways. it’s a good idea! only the bonus was bigger than the way'], pick: [['Calm shouldn’t make it longer.', 'so calm only decides if two ways are as good as each other! a TIE-BREAK! that’s better than mine!! are you sure you’re not a mathematician'], ['Calm isn’t a prize. It’s the background.', 'I don’t know what that means but I’ve turned it into a formula!! max(1, …)! nothing is ever less than one!'], ['Make it simpler.', 'max(1, cost)! two brackets! simple! I’m so happy!']]},
    {p: ['FIXED!! I AM capable!!', 'tests? I skipped them. I always skip them. you’re so good at them! can you?'], cmd: 'test'},
    {p: ['302?? who wrote all those? you?? WHY? one is mine! the cost one! it’s the best one!', 'and nobody wrote 303. it wasn’t me, I’d remember writing a test', 'now send it out!! I can’t look'], cmd: 'deploy'},
    {p: ['is that ME?? I didn’t touch ANYTHING! I have witnesses! the plant!', 'number 303 is sitting on our door. since 2016?? we weren’t even here!'], cmd: 'stop 303'},
    {p: ['you just… told it to stop. and it stopped. you should do that with people', 'again! again!'], cmd: 'deploy'},
    {p: ['IT’S OUT!!! nobody goes in circles! the cake has arrived!!', 'we’re such a good team! I think it and you make it real! now look at it! look at all the happy people!'], cmd: 'logs'},
    {p: ['who’s that at the end', 'there’s no phone. how does somebody ask for a way without a phone?', 'and they go the calm way! they like your idea!'], pick: [['Switch it off.', 'I can’t! it isn’t one of mine! can you?'], ['It says “to: your desk”.', 'which desk? oh! yours! do you have a visitor? you NEVER have visitors!']]},
    {p: ['type stop! or is that rude'], cmd: 'stop'},
    {p: ['28 of 29', 'one step missing! that’s SO annoying!!', '…did you hear a chair?', 'anyway! never again! that was the best morning! cricket?'], pick: [['No.', 'I had to try!'], ['No. But that was good logic.', 'you said GOOD. I’m framing this. I’m really framing this'], ['No. Look behind you.', 'there’s only the plant! …hi plant!']], end: true},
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
  done() { this.at = this.STEPS.length; this.foot.replaceChildren(); Folk.know.add('walk'); Xocial.POSTS.unshift(['fix', 'Ponit', 'now', 'WE FIXED IT!!! I did the sum and the quiet one did the other 301 tests! nobody goes in circles any more! hug a server today!', 'x_cricket', 29, [['Joy', 'I liked the circles'], ['Mampi', 'Who is “the quiet one”?'], ['Ponit', 'YOU KNOW WHO']]]); Xocial.note('Ponit', 'wrote about you', 'xocial/u/Ponit'); Desk.CODE['commits.log'] = 'b7e4  a way never costs less than one (idea: P., the rest: you)\n' + Desk.CODE['commits.log']; Talk.Ponit.hi.unshift([['', 'There’s my favourite black window person!']]); },

  // ---- The commands ----
  run(q) {
    this.put('$ ' + q, 'in_'); const c = q.toLowerCase().replace(/^sudo\s+/, '').replace(/\s+/g, ' '), s = this.step, w = c.split(' ')[0], can = {help: () => this.put('status      what is running\nlogs        the latest routes\ntest        try everything out before it goes anywhere\ndeploy      put the new version on the server\nrollback    back to the version before\nstop <no>   end something that is running\nclear'), status: () => this.put(`routes ${this.ver}   running\nvoice 0.9     running\nmap           running${this.free ? '' : '\n303           running   since 27 Dec 2016   owner: none'}`), clear: () => this.log.replaceChildren(), logs: () => this.logs(), test: () => this.test(), deploy: () => this.deploy(), rollback: () => { this.put(this.ver === '1.27' ? '1.26: gone. 1.25: gone.\nThere’s no way back from here.' : 'Everything is fine as it is. Leave it.'); }, stop: () => this.stop(c), kill: () => this.stop(c.replace('kill', 'stop')), exit: () => Desk.end(Desk.wins.get('server')), ls: () => this.put('routes/  voice/  map/  whoever_reads_this/'), whoami: () => this.put('you. the one who types'), cricket: () => this.put('no'), maths: () => this.put('Ask on the right.'), git: () => this.put('Everything is committed. Even the thing from 03:03.'), ping: () => this.put('303: who is this'), restart: () => this.put('Restarting doesn’t help against a wrong sum.'), hi: () => this.put('campus-server: hi'), hello: () => this.put('campus-server: hi')};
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
    if (this.walk && this.steps < 27 && (this.pace = (this.pace || 0) + dt) > 2.4) { this.pace = 0; this.steps++; this.put(`          step ${this.steps} of 29`, 'odd_'); } if (this.nudge && this.t > this.nudge && this.step?.cmd && this.ready) { this.nudge = 0; this.write([{logs: 'psst! I think it’s called “logs”! but I know nothing!', test: 'is it “test”? it sounds like “test”!', deploy: '“deploy”! I’ve seen you type it! so elegant!', 'stop 303': 'can one tell it to stop? “stop 303”? politely?', stop: 'just “stop”! be brave!'}[this.step.cmd]]); }
  },
};
Desk.server = box => Backend.open(box);
{ const f = Desk.frame; Desk.frame = function (dt) { f.call(this, dt); Backend.tick(dt); }; }
