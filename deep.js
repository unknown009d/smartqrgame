'use strict';
// By day, once the player has sat down at the desk: what people only tell to one person. Everybody has one or two of these talks, each told
// once. The player begins it, the other one ends with a question (its answers stand in Answers, word for word), and some of them point to
// what can really be found at night: the lamps that go at twelve, the fire before the hostel, the window over it (tales.js, mess.js).
// Never said by anybody: why it is the player.
const Deep = {
  TALKS: {
    Joy: [
      ['Do you really believe in all this?', 'In the daytime, no.', .5, 'At night I’m in my bed and I can hear our corridor. The tube light, the lift, everything.', .7, 'Do you dream about this place too?'],
      ['You said you dream of the corridor.', 'There’s one door more than here. It’s a little open, and there’s light under it.', .6, 'Did you ever stay till the lamps go off at twelve?'],
    ],
    Mampi: [
      ['You’re not laughing about it any more.', 'I laugh when Joy is here. If I stop, he gets scared.', .6, 'Last month I drew the second floor for the app, from memory. At the end of the corridor I drew a chair. There is no chair.', .7, 'Why did my hand draw a chair?'],
      ['Were you ever here when it was dark?', 'Once. I came back for my bag, at half past nine.', .5, 'You know how a room is quiet when somebody just stopped talking? The whole building was like that.', .7, 'Have you ever been here when everybody is gone?'],
    ],
    Bikram: [
      ['Bikram da, who had my desk before me?', 'A good boy. Quiet.', .7, `In the last week of ${Eve.month} he started asking questions too.`, .8, 'You want to know what I did for him?'],
      ['Did you ever stay here at night?', 'Once, in my first year. At ten I heard somebody typing. I thought, good, somebody else is working late.', .6, 'It came from my own desk.', .8, 'What would you do?'],
    ],
    Rupa: [['You see everybody who comes in, right?', 'Everybody. I write who comes in and who goes out.', .5, 'In the evening both numbers must be the same.', .7, 'You know what I do when they’re not the same?']],
    'Mr. Saha': [['Is there a book about this campus?', 'One. It’s not in the list.', .5, 'Every year somebody writes one page in it. I never see who.', .7, 'Do you want to know what is on the pages?']],
    Guard: [['What do you see from here at night?', 'At twelve the lamps go off. Then I don’t see anything. I only listen.', .6, 'I know every sound of this campus. The pump, the dogs, the gate.', .7, 'There’s one I don’t know. Shall I tell you?']],
    Sweeper: [['You’re the first one here every morning.', 'Six o’clock. At that time I can see what the building did at night.', .7, 'You know what I have to clean first?']],
    Tuli: [['Why are you still waiting for this job?', 'They said one place will be free from the first of January.', .8, 'Which desk is yours?']],
    Dipu: [['Are you really that scared of that corridor?', 'Boss, one thing I didn’t tell Rana.', .5, 'When we ran out that night, I looked back once.', .9, 'You know who was standing there?']],
    Rana: [['What’s your best video?', 'It’s not on the channel. I’m telling only you.', .5, 'Twenty minutes of dark corridor. Nothing moves. Then I put the sound on full.', .8, 'Guess what’s on it.']],
  },
  /** The next one this person has, or nothing. */
  next(p) { return p.id && !Folk.cross.has(p.id) ? (this.TALKS[p.id] || []).find(q => !Folk.told.has(`deep${q[0]}`)) : null; },
  /** One more thing to say on the wheel (folk.js). */
  asks(g, l) {
    if (!Folk.awake || Haunt.on || typeof Visit !== 'undefined' && Visit.on) return; const p = g.p, q = this.next(p); if (!q || g.deep) return;
    l.unshift({s: q[0], do: () => { Folk.told.add(`deep${q[0]}`); g.deep = true; g.n++; Folk.words(['Me', q[0]], .3, ...q.slice(1).map(t => typeof t === 'string' ? [p.name, t] : t)); }});
  },
};
Object.assign(Answers, {
  'Do you dream about this place too?': [
    ['Every night.', ['', 'In my dream you’re walking in front of me. I call you.'], .7, ['', 'You don’t turn around.'], {r: [['What do you call me?', ['', 'By your name.'], .9, ['', 'And somebody else turns around.'], {k: 'walk'}], ['Where am I going?', ['', 'I don’t know. I always wake up at the stairs.']]]}],
    ['No, I sleep well.', ['', 'Good.'], .6, ['', 'Bikram da says only the new ones sleep well.']],
    ['It’s only a dream, Joy.', ['', 'Then why does Mampi have the same one?']],
  ],
  'Did you ever stay till the lamps go off at twelve?': [
    ['What happens at twelve?', ['', 'The power goes. The whole campus, every night.'], .6, ['', 'Once I missed my bus and I saw it. Everything went dark. Then one window came on.'], {r: [['Which window?', ['', 'In the boys’ hostel, upstairs. You can see it from the fire.'], .7, ['', 'I’m not telling you to go! I’m only telling you.']], ['Maybe a candle.', ['', 'Who lights a candle in a locked room?']]]}],
    ['No. Should I?', ['', 'No!'], .8, ['', 'But if you do, tell me what you saw. Only me.']],
  ],
  'Why did my hand draw a chair?': [
    ['You saw it in the Boss’s photo.', ['', 'I drew it before I ever saw that photo.'], {k: 'chair'}],
    ['Delete it.', ['', 'I deleted it twice. In the morning it’s there again.'], .6, ['', 'Last saved at 3:03.'], {k: '303'}],
    ['Who is sitting on it?', ['', 'Nobody.'], .9, ['', 'But I also drew the people around it. They’re all looking at it.'], {k: 'chair'}],
  ],
  'Have you ever been here when everybody is gone?': [
    ['Not yet.', ['', 'It’s the same walls and the same doors.'], .7, ['', 'But you feel like you came into somebody’s house.']],
    ['Sometimes I work late.', ['', 'I know. From the bus I can see your light.'], .8, ['', 'Last week I saw two.'], {k: 'walk'}],
    ['Now I want to see it.', ['', 'Don’t.'], .6, ['', 'The last one said the same thing. Same place, same voice.']],
  ],
  'You want to know what I did for him?': [
    ['Yes.', ['', 'Nothing.'], 1, ['', 'I took my bag and caught the six o’clock bus.'], {r: [['Would you do it again?', ['', 'Every evening I hold that bag and think about it.']], ['It’s not your fault.', ['', 'He said that too. The day before.']]]}],
    ['What happened to him?', ['', 'He came back at night for something small.'], .8, ['', 'They always come back for something small.'], {k: 'charger'}],
    ['No, Bikram da.', ['', 'Good. Then let’s have tea.']],
  ],
  'What would you do?': [
    ['Go and see who it is.', ['', 'I went.'], .9, ['', 'Nobody was there. On the screen there was one line. “Go home, Bikram.” So I went home.']],
    ['Run.', ['', 'Right answer. Remember it.']],
    ['Call the guard.', ['', 'I called him. He checked his register.'], .8, ['', 'He said, “Sir, you went home at six.”'], {k: 'walk'}],
  ],
  'You know what I do when they’re not the same?': [
    ['You count again?', ['', 'Three times. Then I write one name more under “out”.'], .8, ['', 'The Boss showed me how. In my first year.'], {r: [['Whose name?', ['', 'You read too much of my register.'], .7, ['', 'Go. Please. I have a phone call.']], ['How often?', ['', 'Once a year.'], {k: 'four'}]]}],
    ['You look for them?', ['', 'After six I don’t go up there. I stand here and call.'], .7, ['', 'Sometimes somebody answers. It’s never the one I called.']],
    ['Don’t tell me.', ['', 'Yes. Better.'], .6, ['', 'But sign out today. In your own handwriting.']],
  ],
  'Do you want to know what is on the pages?': [
    ['Yes, sir.', ['', 'Every page is a way. Straight, left, stairs, left again. Like your phone speaks.'], .8, ['', 'It’s written for somebody who can’t see.'], {k: 'glasses', r: [['Where does it go?', ['', 'I followed it once with my finger on the plan. It ends outside, on the platform.'], {k: 'four'}], ['Who wrote it?', ['', 'Every page has another handwriting. But all of them press very hard.']]]}],
    ['Can I read it?', ['', 'No.'], .9, ['', 'You would read it differently from others.']],
    ['Somebody made that up.', ['', 'I hoped so too. That’s why I keep it under “Stories”.']],
  ],
  'There’s one I don’t know. Shall I tell you?': [
    ['Yes.', ['', 'A phone. It speaks slowly. “Turn left. Walk straight.”'], .9, ['', 'I go and look with my torch. Nobody is walking there.'], {k: 'phone', r: [['That’s my app.', ['', 'That’s what I thought.'], .7, ['', 'But I heard it before you came here.']], ['Where does it come from?', ['', 'From upstairs. It takes somebody up. I never heard it bring anybody down.'], {k: '303'}]]}],
    ['It’s the wind.', ['', 'Wind doesn’t say “turn left”.']],
    ['No, thank you.', ['', 'Good. Then take the six o’clock bus.']],
  ],
  'You know what I have to clean first?': [
    ['The footprints?', ['', 'Yes. One pair with shoes, one pair without.'], .8, ['', 'In the middle of the corridor the shoes stop. The other ones go on.'], {k: 'walk'}],
    ['The stairs?', ['', 'The glass door. There are hands on it, at this height.'], .8, ['', 'On the inside.']],
    ['You should tell the office.', ['', 'I told them. They gave me two hundred rupees and a new mop.'], .7, ['', 'Nobody asked what I saw.']],
  ],
  'Which desk is yours?': [
    ['Startup Centre, on the left.', ['', 'Oh.'], 1, ['', 'They already showed me that one.']],
    ['Why do you ask?', ['', 'They showed me a photo of the desk. There was a charger on it.'], .8, ['', 'White. It’s yours, right?'], {k: 'charger'}],
    ['No place is free there.', ['', 'I told them that. “Somebody is sitting there.”'], .8, ['', 'They looked at the calendar and said, “Not for long.”']],
  ],
  'You know who was standing there?': [
    ['She?', ['', 'No.'], .9, ['', 'You, boss.'], .7, ['', 'With your phone in your hand. And that was before you joined here.'], {r: [['That’s not possible.', ['', 'I know. That’s why I didn’t tell Rana.']], ['What was I doing?', ['', 'Walking. Very slowly, with one hand on the wall.'], {k: 'walk'}]]}],
    ['Nobody. It was dark.', ['', 'It was dark, yes. But one phone was on.'], {k: 'phone'}],
    ['Don’t tell me.', ['', 'Okay, boss. Then ask Haru da, our cook. After ten he sits at the fire in front of our hostel.'], .6, ['', 'He tells it better. And he was there.']],
  ],
  'Guess what’s on it.': [
    ['Your breathing.', ['', 'Right. That’s what I thought.'], .8, ['', 'Then in the video I hold my breath. And it goes on.'], {k: '303'}],
    ['Somebody talking?', ['', 'Counting. Very slowly. “One, two, three.” Like somebody counting steps in the dark.'], {k: 'walk'}],
    ['I don’t want to know.', ['', 'Same. I deleted it.'], .7, ['', 'Next day it was in the folder again. One minute longer.']],
  ],
});
