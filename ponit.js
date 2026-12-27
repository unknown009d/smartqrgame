'use strict';
// Ponit, at the desk beside the player's: a friend, and the one who wrote what finds the way. For him that is the whole app; whoever can't use it holds it
// wrong. The player answers with the people who have to use it, always. He knows nothing of what goes on at night and finds it silly. He is also the only one
// who notices that this place repeats itself, but he never says what that means. Now and then he gets up and, in passing, steps on
// the code inside the room's door, that one and no other; it can be wiped clean. None of this is ever said outright: not what the player does for a living, not what he thinks of it.
Talk.Ponit = {
  hi: [[['', 'Hey. You’re standing in my light.']], [['', 'Oh. The one with the crayons.']], [['', 'Say it in one line. I’m compiling.']], [['', 'Hey. Pull up a chair. Not that one, it has my notes on it.']]],
  // What he starts with by himself. The first is always the first
  own: [[['', 'Hey. Did you finish the project?']], [['', 'So what’s the update? Are you done with your blind vision work, doing it blindly?']], [['', 'Hey. Let’s go play cricket.']], [['', 'I built the A* algorithm.']], [['', 'Are you still choosing between two blues?']], [['', 'Somebody wrote that they can’t find the start button.'], .4, ['', 'I closed the ticket.']], [['', 'What are all these little pauses in the voice? I took them out.']], [['', 'You made a whole campus to test a phone that beeps. And now you walk about in it?']], [['', 'I’m thinking of giving a course. “How to hold a phone.”'], ['', 'Somebody has to teach them.']], [['', 'Cricket. Now. Bring nothing, I have the bat.']], [['', 'I brought you a samosa. I ate it on the way.'], ['', 'The way was longer than I thought.']], [['', 'So? Finished?']]],
  ask: [[['', 'I put a binary heap under the open list last night. With lazy deletion.'], .4, ['', 'It was beautiful.']], [['', 'The answer takes eleven milliseconds now. It was fourteen.']], [['', 'The heuristic is admissible, but is it consistent? That’s what nobody asks.']], [['', 'I’m folding the visited set into a bitmask. You wouldn’t see it. That’s the point.']], [['', 'The backend is done. The rest is stickers.']], [['', 'Everything goes through my function. The voice, the map, your little ball. Take it out and see what moves.']], [['', 'I’d fight anybody who says your app is bad.'], .4, ['', 'Only I can say that.']]],
  // What he has noticed
  odd: [[['', 'Have you ever seen anybody here open a door?'], ['', 'They walk up to it, and it’s open.']], [['', 'There are always five people walking about upstairs. One goes, one comes.'], .4, ['', 'It’s a very tidy number.']], [['', 'What did you have for breakfast?']], [['', 'I walked to town once. Straight on. I came out at our gate.']], [['', 'Sometimes everything stops for a moment. Nobody moves. Then it goes on, and nobody mentions it.']], [['', 'The trees get paler the further away they are. I’d have done the same. Saves half the work.']], [['', 'I asked Joy how the weekend was.'], ['', '“Is it already one?” That’s what I got. Twice.']], [['', 'If this were mine, I wouldn’t have spent it all on the light.']], [['', 'I tried to remember how I got this job.'], .7, ['', 'I remember sitting here. That’s where it starts.']], [['', 'It’s the 27th again.']]],
  /** Somebody else's stories: he makes of them what he can. */
  on: {walk: [['', 'It comes every night at the same minute? That’s not a ghost. That’s a cron job.']], 303: [['', 'Three past three. That’s when backups run. Who’s awake to complain?']], charger: [['', 'I never take mine home. Look, it’s still here.'], .8, ['', 'So am I, come to think of it.']], chair: [['', 'An empty chair is a null. You check for it and go on.']], phone: [['', 'It doesn’t like phones? Show it yours. With all the rounded corners.']], glasses: [['', 'Dark glasses indoors. Finally somebody with a dark theme.']]},
  ritual: [[['', 'What ritual? Is that a framework?']], [['', 'I don’t know anything about that. Who’d come here at night? It’s so useless.'], .4, ['', 'Not even the server is on.']], [['', 'This is from your simulation, isn’t it? You test the project in there, and now you believe it.'], .4, ['', 'That’s so weird. And so bad.']], [['', 'Again? I don’t know. I asked the database. Zero rows.']], [['', 'I still don’t know. Nobody invites me to anything. Which is efficient.']]],
  taunt: [[['', 'I’ll log that. As a warning, not as an error.']], [['', 'I don’t take input here.']], [['', 'Is that feedback? There’s a form. I haven’t connected it.']]],
  me: [[['', 'About you? With you it’s always about “the person”. Now it’s you, and that’s not right either?']], [['', 'You’re one row in a table. I say that as a friend.']]],
  /** Whatever he said, the player thinks of whoever has to use it. */
  any: [['And what does the person hear?', ['', 'A beep. If they’ve earned it.']], ['Can you do that with one hand and a cane?', ['', 'I can do it with no hands. It’s a function.']], ['Say that again, for somebody who’s lost.', ['', 'If they’re lost, they didn’t follow it.']], ['Did you watch anybody use it?', ['', 'I watched the log.']], ['Does it help somebody at the stairs?', ['', 'It finds the stairs. What more do they want?']], ['And if they press the wrong thing?', ['', 'Then they pressed the wrong thing.']], ['I understood “the”.', ['', 'That’s the part you’ll put a shadow on.']]],
};
Talk.Ponit.dark = [...Talk.Ponit.ask, ...Talk.Ponit.odd]; Talk.mine.ritual = [[['Me', 'Do you know anything about a ritual?']], [['Me', 'Somebody is doing something here at night. Do you know what?']], [['Me', 'Really nothing about four in the morning?']], [['Me', 'I’m asking you again. The ritual.']]];
Talk.chats.push({id: 30, who: ['Ponit', 'Mampi'], l: [['Ponit', 'Your button is six kilobytes.'], ['Mampi', 'It’s a nice button.'], ['Ponit', 'My whole search is four.']]}, {id: 31, who: ['Joy', 'Ponit'], l: [['Joy', 'How do I open the file?'], ['Ponit', 'With the command.'], ['Joy', 'Which command?'], ['Ponit', 'It’s in the file.']]}, {id: 32, who: ['Ponit', 'Mampi'], l: [['Ponit', 'Who moved the button?'], ['Mampi', 'People couldn’t reach it.'], ['Ponit', 'People have arms.']]});
Object.assign(Answers, {
  // To these two the answer is always no
  'Hey. Did you finish the project?': [['No.', ['', 'I finished my part in March. It’s waiting for yours. Politely.']], ['No. People still get lost in it.', ['', 'People get lost everywhere. That’s people.']], ['No. And you haven’t either.', ['', 'It returns the right answer. What else is there to finish?']], ['No, I’m watching how somebody holds it.', ['', 'With the hand. Done. Next question.']]],
  'So? Finished?': [['No.', ['', 'I could have written it twice by now.'], .5, ['', 'I have written it twice by now.']], ['No. The turn comes too late.', ['', 'The turn comes when I say so. They walk too early.']], ['No, and stop asking.', ['', 'I’ll ask again in a moment. It’s a loop.']]],
  'Hey. Let’s go play cricket.': [['No.', ['', 'You said that yesterday. I’m caching it now, saves us both time.']], ['No. Not today.', ['', 'Nobody said today. I said cricket.']], ['No. You only want to bat.', ['', 'Batting is the backend of cricket.'], .4, ['', 'The rest is running about.']]],
  'Cricket. Now. Bring nothing, I have the bat.': [['No.', ['', 'Constant time. Always the same answer.']], ['No. I have to test the stairs.', ['', 'They go up. Tested.']], ['No. Ask me tomorrow.', ['', 'I know tomorrow. Tomorrow is also no.']]],
  'So what’s the update? Are you done with your blind vision work, doing it blindly?': [['I walked the corridor with my eyes shut.', ['', 'And?'], ['Me', 'I walked into you.'], ['', 'I was in the right place. Check the data.']], ['I asked six people who’d use it.', ['', 'Six.'], .7, ['', 'I have four thousand edges. Who has the bigger sample?']], ['It says “turn left” when they’ve already passed it.', ['', 'Then they passed it. That’s on them.']], ['Try it with your eyes shut. One minute.', ['', 'Why would I shut my eyes? I can see that it works.']]],
  'I built the A* algorithm.': [
    ['OK. But why is it needed?', ['', 'Why is it…'], 1, ['', 'Why is blood needed?'], {r: [['What does it do for somebody who can’t see?', ['', 'It finds the shortest way.'], ['Me', 'Past the open stairs?'], ['', 'They’re shorter.']], ['So it’s for the map, not for the person.', ['', 'Without the map there is no person. There’s somebody in a field.']], ['Would they miss it?', ['', 'They’d stand still. Forever. With a very nice button.']]]}],
    ['Is that a good grade?', ['', 'It’s the one thing that keeps the whole app alive.'], .4, ['', 'What you do goes on top. Like on a cake. I don’t eat cake.']],
    ['Nice. Who have you shown it to?', ['', 'The compiler. It had no questions.']],
    ['Somebody else built that in 1968.', ['', 'And nobody thanked them either.']]],
  'Are you still choosing between two blues?': [['Some people see a little. They need the contrast.', ['', 'Then they should look a little harder.']], ['It’s three blues now.', ['', 'My nephew has twelve. He’s five. He draws the sun in every one of them.']], ['They have to find the button.', ['', 'There’s a manual. I wrote it. Page one says “read page two”.']]],
  'I closed the ticket.': [['Why?', ['', 'I could find it.']], ['Did you ask where they looked?', ['', 'In the wrong place. That’s what not finding means.']], ['Then it’s the button that’s in the wrong place.', ['', 'The button is where it is. They moved.']]],
  'What are all these little pauses in the voice? I took them out.': [['That’s where people think.', ['', 'They can think before. At home.']], ['Put them back.', ['', 'They’re in the bin. With the rounded corners.']], ['Without them nobody can follow.', ['', 'I can follow. I was faster than it.']]],
  'You made a whole campus to test a phone that beeps. And now you walk about in it?': [['Better than somebody falling down real stairs.', ['', 'I’d have written one line. “Assert stairs.”']], ['It shows me what goes wrong for people.', ['', 'I can tell you what goes wrong. People.']], ['You’re in it, too.', ['', 'Where?'], 1.4, ['', 'Very funny.'], 1.2, ['', 'Where?']], ['It found four mistakes.', ['', 'It’s so useless. Run it once on my machine. If it runs there, it runs.']]],
  'Somebody has to teach them.': [['Or we make it easier.', ['', 'For whom? I can do it already.']], ['Who’d come?', ['', 'Everybody who does it wrong. So, everybody.']], ['Can I come?', ['', 'You can draw the poster.']]],
  'The way was longer than I thought.': [['You, of all people.', ['', 'There was an open edge at the pantry.']], ['Thanks for thinking of me.', ['', 'I did. That’s when I noticed I was hungry.']]],
  'It was beautiful.': [['I heard “beautiful”.', ['', 'It’s the only word you know.']], ['What does it change for somebody at the door?', ['', 'They get the wrong idea faster.'], .4, ['', 'Their own wrong idea. Mine is right.']], ['What does it sound like?', ['', 'Like nothing. That’s how you know it works.']]],
  'The answer takes eleven milliseconds now. It was fourteen.': [['And then the voice talks for nine seconds.', ['', 'Then it should talk faster.']], ['Would anybody notice?', ['', 'I noticed.']], ['When it goes quiet people stop walking.', ['', 'Quiet means everything’s fine. I return nothing when nothing’s wrong.']]],
  'The heuristic is admissible, but is it consistent? That’s what nobody asks.': [['What do people ask?', ['', '“Where is the toilet.” Every day. It hasn’t moved.']], ['Is it kind?', ['', 'Is it what?']], ['Can they tell when it’s wrong?', ['', 'It isn’t wrong. So, no.']]],
  'I’m folding the visited set into a bitmask. You wouldn’t see it. That’s the point.': [['Neither would they.', ['', 'Then we agree. Write that down, with a date.']], ['What if they come back a second time, lost?', ['', 'Visited is visited. I don’t look twice.']]],
  'The backend is done. The rest is stickers.': [['Somebody has to hold the stickers.', ['', 'They’ll learn. I learned.']], ['Without the stickers it’s a black window.', ['', 'A black window is honest.']], ['Show it to my mother.', ['', 'Has she read the documentation?']]],
  'Everything goes through my function. The voice, the map, your little ball. Take it out and see what moves.': [['And who listens to it?', ['', 'That’s outside of my function.']], ['People like the little ball.', ['', 'People like balloons.']]],
  'Only I can say that.': [['That’s almost nice.', ['', 'Don’t tell Mampi.']], ['Is it bad?', ['', 'Not the part you can’t see.']]],
  // What he has noticed
  'They walk up to it, and it’s open.': [['It’s a polite building.', ['', 'It’s a distance check.']], ['That’s how a door should be.', ['', 'Somebody wrote an “if”. An “if” isn’t a feeling.']]],
  'It’s a very tidy number.': [['You counted them?', ['', 'I count everything. It’s the clouds I’m worried about.']], ['Maybe they like walking.', ['', 'They stand, they wait, they pick another spot. I’ve written that. Everybody has written that.']]],
  'What did you have for breakfast?': [['Tea… I think?', ['', 'You don’t know either.'], 1, ['', 'Nobody here does.']], ['Why?', ['', 'No reason. I’m checking something.'], .8, ['', 'It’s empty for me, too.']]],
  'I walked to town once. Straight on. I came out at our gate.': [['You must have turned round.', ['', 'I don’t turn round. I’m optimal.']], ['And what did you do?', ['', 'I respected it. Somebody saved a lot of road there.']]],
  'Sometimes everything stops for a moment. Nobody moves. Then it goes on, and nobody mentions it.': [['When?', ['', 'When you go quiet.'], 1, ['', 'It’s always when you go quiet.']], ['You need sleep.', ['', 'I don’t remember sleeping. I remember ten o’clock.']]],
  'The trees get paler the further away they are. I’d have done the same. Saves half the work.': [['That’s mist, Ponit.', ['', 'That’s what one calls it.']], ['It looks nice.', ['', 'See? That’s what it’s for. So that you don’t ask.']]],
  '“Is it already one?” That’s what I got. Twice.': [['Joy was hungry.', ['', 'In the same words? With the same hand in the air?']], ['Did you ask a third time?', ['', 'The third time it was something else. Then it began again.']]],
  'If this were mine, I wouldn’t have spent it all on the light.': [['If what were yours?', ['', 'Nothing.'], .7, ['', 'The building.']], ['I like the light.', ['', 'Of course you do. Somebody drew it for you.']]],
  'I remember sitting here. That’s where it starts.': [['It’ll come back to you.', ['', 'From where?']], ['You told me you came in March.', ['', 'Did I? What did I say before that?'], 1, ['', 'Never mind. I have a build running.']]],
  'It’s the 27th again.': [['Again?', ['', 'It says 27 in the corner. It said 27 before.'], .6, ['', 'Somebody hard-coded the date. That’s all I’m saying.']], ['It’s once a month.', ['', 'Is it.']]],
  // The nights
  'What ritual? Is that a framework?': [['Every year, at four in the morning. Upstairs.', ['', 'Nobody gets up at four for a meeting without an agenda.']], ['People go up and don’t come down.', ['', 'Then it’s a one-way edge. That’s allowed.']], ['Forget it.', ['', 'Done. I free memory immediately.']]],
  'Not even the server is on.': [['Everybody whispers when I come in.', ['', 'I don’t. I say it to your face.']], ['I’m a little scared.', ['', 'Of what? Write down the steps to reproduce it.'], .8, ['', 'I’d come with you. But at night I have… I don’t know what I have at night.']]],
  'That’s so weird. And so bad.': [['It isn’t in the simulation.', ['', 'How would you know?']], ['It helps people, Ponit.', ['', 'You walk through a drawing with your eyes shut. Whom does that help?']], ['And if this is one?', ['', 'Then somebody spent far too long on the doors.'], 1, ['', 'And I’d like a word about my chair.']]],
  'Again? I don’t know. I asked the database. Zero rows.': [['Maybe somebody deleted them.', ['', 'There are gaps in the numbers. One every year. So? Numbers have gaps.']], ['Ask a person, for once.', ['', 'People have no index.']]],
  'I still don’t know. Nobody invites me to anything. Which is efficient.': [['I’d invite you.', ['', 'To what?'], .6, ['', 'Is there cricket?']], ['Be glad.', ['', 'I’m always glad. It’s a constant.']]],
  'I’ll log that. As a warning, not as an error.': [['You love me.', ['', 'I tolerate your input.']], ['Sorry.', ['', 'Exception handled.']]],
  // The code on the floor
  'Oh. I stepped on it. Now see, you can’t even read it. What kind of system did you make?': [
    ['One that people step on. So it has to survive that.', ['', 'Then make it survive. I’m people, too.']],
    ['Best test of the whole week. Thank you.', ['', 'That wasn’t a test.'], .6, ['', 'Stop writing it down!']],
    ['Then the phone has to say where the next one is.', ['', 'My A* never asked anybody to lie on the floor.']],
    ['Somebody needs that to find the door.', ['', 'The door is there. I can see it from here.'], 1, ['', 'Fine. I’ll bring a cloth. Tomorrow.']]],
  'Oh. Is that still lying here?': [
    ['It lives there, Ponit.', ['', 'Then it should pay rent.']],
    ['You step on it every time.', ['', 'It’s on the shortest path. I don’t choose the path. Well. I did write it.']],
    ['Lift your feet.', ['', 'I lift them exactly as much as needed.']]],
  'Hm. Something’s stuck to my shoe. Was that important?': [
    ['Only for whoever can’t see the door.', ['', 'Ah.'], .8, ['', 'So not for me, then.']],
    ['Yes.', ['', 'You should write that on it.'], ['Me', 'It says so. In the code.'], ['', 'I don’t read frontend.']],
    ['So I’ll put a second one on the wall.', ['', 'Good. I hardly ever walk on walls.']]],
});
const Ponit = {
  wait: 6, n: 0, act: '', t: 0, hits: 0, dirt: new Map(), kick: 0, HIT: .7, next: rnd(100, 260), DOOR: [-12.4, 5.5],
  SAYS: ['Oh. I stepped on it. Now see, you can’t even read it. What kind of system did you make?', 'Oh. Is that still lying here?', 'Hm. Something’s stuck to my shoe. Was that important?'],
  get p() { return Folk.by.Ponit; },
  /** The only one he ever steps on: inside the door of their room. */
  get code() { return CODES.find(c => c.f === 0 && hypot(c.x - this.DOOR[0], c.v - this.DOOR[1]) < 1.2); },
  /** With his shoe on it no camera reads it (main.js, phone.js). */
  dirty(c) { return (this.dirt.get(c.node) || 0) > .5; },
  /** [f]: at once he says something of his own. Everything once, then it begins again: it's a loop. */
  own() {
    const T = Talk.Ponit, odd = this.n > 2 && random() < (Folk.awake ? .45 : .25), all = odd ? T.odd : T.own, key = odd ? 'Ponitodd' : 'Ponitown', left = all.map((q, i) => i).filter(i => !Folk.told.has(key + i)); if (!left.length) { for (const [i, q] of all.entries()) { Folk.told.delete(key + i); const s = q.at(-1)[1]; (Answers[s] || []).forEach((_, k) => Folk.told.delete(s + k)); } return null; }
    const i = odd ? left[floor(random() * left.length)] : this.n < 3 ? left[0] : left[floor(random() * left.length)]; Folk.told.add(key + i); this.n++; return all[i].map(t => Array.isArray(t) ? ['Ponit', t[1]] : t);
  },
  tick(dt, w) {
    const p = this.p, F = Folk; if (!p) return; if (p.off) { this.act = ''; return; } const d = hypot(p.x - w.x, p.v - w.v), level = w.f === p.f && abs(w.y - p.y) < 1, quiet = !F.now && !F.with && !F.lines.length && !Desk.on; this.kick = 0;
    if (this.act) { this.step(dt, w, p, d, level, quiet); return; }
    // Some time or other he gets up, whether anybody is looking or not
    if (p.at === 'ne' && !p.path && !p.legs?.length && quiet && (this.next -= dt) <= 0) { const c = this.code; this.next = rnd(150, 420); if (c && !this.dirt.has(c.node) && hypot(c.x - w.x, c.v - w.v) > .8) { const a = atan2(p.x - c.x, p.v - c.v); this.act = 'goes'; this.t = 0; F.AT.stamp = [c.x + sin(a) * .2, c.v + cos(a) * .2, (a + PI) / RAD, c.f]; p.sent = 'stamp'; return; } }
    const inn = q => q.x > -16.4 && q.x < -7.2 && q.v > 2 && q.v < 6.9; if (!quiet || !level || p.path || p.legs?.length || !(d < 3.4 || d < 8 && inn(w) && inn(p))) { this.wait = max(this.wait, 1.6); return; } if ((this.wait -= dt) > 0) return;
    this.wait = 26 + 30 * random(); const l = this.own(); if (l) F.faces(p, w, 9, ...l); else this.wait = 2;
  },
  /** One step in passing, no more; then he sees what he stands on, and goes back to his desk. */
  step(dt, w, p, d, level, quiet) {
    const F = Folk, c = this.code; this.t += dt; if (!c) { this.done(p); return; } if (this.act === 'goes') { if (p.at === 'stamp' && !p.path && !p.job && !p.legs?.length) { this.act = 'steps'; this.t = 0; } else if (this.t > 60 || !p.sent) this.done(p); return; }
    if (this.act === 'steps') { const k = (this.t - this.HIT) / .3; if (k > -2 && k <= 0) this.kick = .32 * sin(-k / 2 * PI); if (this.t - dt < this.HIT && this.t >= this.HIT) { this.dirt.set(c.node, .6); delete App.seen[c.node]; if (level) Night.step(c.x, c.v); }
      if (this.t > 1.7) { this.act = 'says'; this.t = 0; if (quiet && level && d < 7 && F.free(w, p)) F.faces(p, w, 9, ['Ponit', this.SAYS[this.hits++ % 3]]); } return; }
    if (quiet && this.t > 2) this.done(p);
  },
  done(p) { this.act = ''; this.t = 0; this.wait = max(this.wait, 30); if (p.sent === 'stamp') p.sent = ''; },
  /** By night nothing is left of it: somebody sweeps. */
  swept() { if (this.dirt.size) this.dirt.clear(); this.act = ''; if (this.p?.sent === 'stamp') this.p.sent = ''; },
  offers(w, try_) { for (const n of this.dirt.keys()) { const c = CODES.find(c => c.node === n); if (c && c.f === w.f && !this.act) try_(c.x, c.v, w.y, 1.6, {p: [c.x, w.y + .1, c.v], text: 'Wipe it clean', do: () => { if (Night.c) { const o = Night.from(c.x, c.v, .1); for (const at of [0, .19, .37]) Night.rush(o, 1500, 900, .16, .05, {q: .7, at, soft: .05}); } this.dirt.delete(n); delete App.seen[n]; Folk.say(['', ['Good as new. It has to stand more than that.', 'It should be harder than a shoe.', 'Next time under glass.'][this.wiped = ((this.wiped ?? -1) + 1) % 3]]); }}); } },
  /** At the pitch he holds his bat; at a code he lifts his foot. */
  how(p, t) { if (this.kick) return {stamp: this.kick}; if (p.at !== 'pitch' || p.path || p.legs?.length) return null; const k = Haunt.calm ? 0 : max(0, sin(t * .9)) ** 6; return {arms: s => [[.10 + .02 * s, .98 + .22 * k, .24 + .10 * k], [.27 * s, 1.14, .08]]}; },
  /** What his shoes leave on it. */
  draw(r, w) {
    { const p = this.p; if (p && !p.off && p.at === 'pitch' && !p.path && !p.legs?.length && w.f === 0) { const k = Haunt.calm ? 0 : max(0, sin(Folk.t * .9)) ** 6, s = sin(p.h), c = cos(p.h), at = (a, b, f) => [p.x + a * c + f * s, p.y + b, p.v - a * s + f * c]; r.rise = 0; r.bar(at(.10, 1.04 + .22 * k, .23 + .1 * k), at(.13, .80 + .30 * k, .30 + .22 * k), .017, [.16, .13, .12]); r.bar(at(.13, .80 + .30 * k, .30 + .22 * k), at(.20, .14 + .62 * k, .42 + .58 * k), .052, [.80, .62, .38]); } }
    for (const [n, k] of this.dirt) { const c = CODES.find(c => c.node === n); if (!c || c.f !== w.f || hypot(c.x - w.x, c.v - w.v) > 14) continue; const y = Own.place.ground(c.x, c.v, Own.place.ys[c.f] + .3) + .017, mud = [[.24, .18, .13], [.30, .23, .17], [.20, .15, .11]]; r.rise = 0;
      [[-.05, .02, .5], [.07, -.04, -.35], [0, .05, 1.5]].slice(0, Math.ceil(k * 3)).forEach(([a, b, h], i) => { const s = sin(h), q = cos(h); r.orb(c.x + a + s * .055, y + i * .0015, c.v + b + q * .055, .060, .004, mud[i], .085, h); r.orb(c.x + a - s * .085, y + i * .0015, c.v + b - q * .085, .047, .004, mud[i], .050, h); }); }
  },
};
