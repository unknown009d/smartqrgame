'use strict';
// Showing people the site on me.in, and Pintu, who isn't sure what is wrong with a password in the code. What they can say is a tree:
// [what the player says, ...what comes back (a number is a pause), {r: what can be said then, only: nothing else fits, end: 1, that was it}].
Talk.site = {
  Mampi: {l: [['Mampi', 'So clean. So nice. I’m angry that I like it.']], r: [['What would you change?', ['Mampi', 'The button. Two pixels left.']], ['Thank you.', ['Mampi', 'Don’t tell Joy I said that.']]]},
  Joy: {l: [['Joy', 'Arre, this is nice! So much better than that rainbow one.']], again: [['Joy', 'Oh, this is nice!']], r: [['Which rainbow one?', ['Joy', 'Which one? Nothing, nothing. You had lunch?']], ['Thanks.', ['Joy', 'Seriously. My eyes are not paining.']]], both: ['Mampi', [['Mampi', 'Joy.'], ['Joy', 'I said nothing!']]]},
  Bikram: {l: [['Bikram', 'Hm.'], .8, ['Bikram', 'It’s opening fast.']], plus: ['Mampi', [['Mampi', 'From him this is five stars.']]]},
  Pintu: {l: [['Pintu', 'Wow, so good bro! It looks so good. You are the best.']], r: [['me.in.', ['Pintu', 'Yes yes, very nice. Anything you need, you tell me, okay?']], ['Which part do you like?', ['Pintu', 'All of it, bro. Everything.']], ['Thanks, Pintu.', ['Pintu', 'Arre, what thanks. You work so hard.']]]},
  Tuli: {l: [['Tuli', 'ChaiMate is real? I need it now only.']], r: [['Coming soon.', ['Tuli', 'For my coffee also they said that.']]]},
  Rupa: {l: [['Rupa', 'Very nice. This photo is better than your ID card.']]},
  Hradhe: {l: [['Hradhe', 'So peaceful. You can put one song behind it, no?']], r: [['No autoplay.', ['Hradhe', 'You people have no heart.']], ['Which song?', ['Hradhe', 'I’ll send. It’s only eleven minutes.']]]},
  'Mr. Saha': {l: [['Mr. Saha', 'I pressed the button and nothing broke. Very good.']]},
  Dipu: {l: [['Dipu', 'MeetKarlo! Where is the Maybe button?']], r: [['There is no Maybe.', ['Dipu', 'Then I’m not coming.']]]},
  Rana: {l: [['Rana', 'Where is the video? Put one drone shot, it’ll go viral.']]},
  Guard: {l: [['Guard', 'me.in? You are in or out? I have to write in the register.']]},
  Sweeper: {l: [['Sweeper', 'Clean.'], .6, ['Sweeper', 'Finally something clean.']]},
  Boss: {l: [['Boss', 'Very nice. You are searching for a new job?']], plus: ['Assistant', [['Assistant', 'It’s a hobby, sir.']]], r: [['Just a hobby.', ['Boss', 'Good. Then you are staying.']]]},
  any: {l: [['', 'Nice. Will it open in my phone?']], r: [['Try it.', ['', 'My data pack is over.']]]},
  down: {l: [['', 'It’s showing 502. This is the design?']], r: [['One minute.', ['', 'Take your time. It looks very simple.']]]},
  name: {l: [['', 'Who is Your name?'], ['Me', '…I’ll change it.']]},
  moves: {l: [['', 'Arre, it’s moving when I scroll! How many days it took?']], r: [['Three lines.', ['', 'If anybody asks, tell three weeks.']], ['Don’t ask.', ['', 'That long. Okay.']]]},
};
Talk.secret = {l: [['Me', 'The password is out of the code now.'], .25, ['Pintu', 'But the code is hidden only, na? Make it private, then no one can see.']], r: [
  ['It is private. It’s still wrong.', ['Pintu', 'How is it wrong?'], ['Pintu', 'With this password, will my bank account get hacked?'], {only: 1, r: [
    ['No.', ['Pintu', 'No, right? Then why to?'], {r: [
      ['Somebody could write mails as you.', ['Pintu', 'To whom? Even I don’t read my mails.'], {r: [
        ['To the Boss. At three in the night. From you.', .8, ['Pintu', 'Saying what?'], ['Me', 'That you’d like to work on Sundays.'], ['Pintu', 'Bro. Delete everything.']]]}],
      ['Where does your bank send the link for a new password?', ['Pintu', 'To my mail.'], 1.2, ['Pintu', '…To this mail.'], .5, ['Pintu', 'Bro! Say this first, na!'], () => { if (!Dev.post.talked) { Dev.post.talked = true; Dev.told(); Dev.save(); } }]]}]]}],
  ['The old one is still in the history.', ['Pintu', 'Then delete history. Xoogle has a button for that.'], ['Me', 'Git doesn’t.'], ['Pintu', 'Then what’s the use of removing?'], ['Me', 'That’s why you had to make a new one.'], .6, ['Pintu', 'Ohh. I thought you didn’t like the words.']],
  ['Fine. Leave it.', ['Pintu', 'See? I told you. Private.'], {end: 1}]]};
Object.defineProperties(Dev, Object.getOwnPropertyDescriptors({
  /** '': it was never online; 'down': the name leads to nothing; 'up'. */
  get site() { const s = this.off || !this.repos_ ? 'nx' : this.host('me.in').state; if (s === 'up') this.online = true; return !this.online ? '' : s === 'up' ? 'up' : /^(bad|refused)$/.test(s) ? 'down' : ''; },
  /** What can be said to these people about it, for the wheel (folk.js). [n]: how much stands on it already. */
  wheel(g, n) {
    const l = [], m = Sky.shown(); if (this.off || n > 5 || Haunt.on || Trap.on || Endings.on || Folk.pintuBlind() || m < 360 || m >= 1440) return l; if (g.key === 'Pintu' && this.post.done && !this.post.talked) l.push({s: 'About that password.', do: () => { Folk.words(...Talk.secret.l); g.next = this.tree_(Talk.secret.r); }});
    const s = this.site, key = `site ${g.p.name} ${s === 'up' ? this.host('me.in').box.id : 'down'}`; if (s && n < 6 && !Folk.told.has(key)) l.push({s: 'Can I show you something?', do: () => this.show(g, key)}); return l;
  },
  /** Every answer leads on to those that are left. */
  tree_(l, up = []) { return l.map(q => { const o = typeof q.at(-1) === 'object' && !Array.isArray(q.at(-1)) ? q.at(-1) : {}, rest = [...l.filter(k => k !== q), ...up], body = q.filter(t => t !== o); return [...body, o.end ? {end: 1} : {r: o.r ? this.tree_(o.r, rest).slice(0, o.only ? o.r.length : 4) : rest.length ? this.tree_(rest) : undefined}]; }); },
  show(g, key) {
    const S = Talk.site, ids = g.g.map(p => p.id), here = Object.keys(S).filter(k => ids.includes(k)), who = here.includes('Pintu') && here.length === 1 ? 'Pintu' : '', up = this.site === 'up', T = up ? this.host('me.in').box.tree : {}, say = [], r = [], named = (l, n) => l.map(t => Array.isArray(t) && !t[0] ? [n, t[1]] : t), add = (q, n) => { say.push(...named(q.l, n)); for (const a of q.r || []) r.push(named(a, n)); };
    Folk.told.add(key); g.n++; const first = here.find(k => k !== 'Pintu'), name = first ? S[first].l[0][0] : g.p.name;
    if (who || up) for (const k of here.length ? here : ['any']) {
      const q = {...S[k]}; if (q.again) { if (Folk.told.has('rainbow')) { q.l = q.again; q.r = q.r.slice(1); } Folk.told.add('rainbow'); } if (q.both && ids.includes(q.both[0])) q.r = q.r.map(a => a[0] === 'Thanks.' || !q.r[1] ? [...a, ...q.both[1]] : a); if (q.plus && ids.includes(q.plus[0])) q.l = [...q.l, ...q.plus[1]]; add(q, name);
      if (k !== 'Pintu' && (k === first || !first) && !Folk.told.has('site like')) { const more = /<h1[^>]*>\s*Your name\s*</i.test(T['index.html'] || '') ? 'name' : Object.values(MeSite.moves(Object.entries(T).filter(([p]) => /\.css$/.test(p)).map(q => q[1]).join('\n'))).every(Boolean) ? 'moves' : ''; if (more) { Folk.told.add('site like'); add(S[more], name); } }
    } else add(S.down, name);
    Folk.words(['Me', who ? 'I made a site.' : 'I made a site. me.in.'], who ? .05 : .25, ...say); g.kind = ''; g.next = r.length ? this.tree_(r.slice(0, 4)) : null;
  },
  /** What Ma gets to hear, once. */
  get forMa() { return !this.post.ma && this.site === 'up' && !this.quiet(false); },
}));
