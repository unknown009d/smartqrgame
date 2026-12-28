'use strict';
// What the people of the campus say (folk.js). Only ever read, never heard. [ask]: before they have sat down at their desk;
// [dark]: after it. A piece with a k is one of the things to know. '' stands for whoever is being asked.
const Talk = {
  /** From the pantry. */
  coffee: [[['', 'Hot. And far too sweet.']], [['', 'Somebody has already drunk from this one. Next.']], [['', 'Better than nothing. Only just.']], [['', 'Good. I can work again.']]],
  coffeeDark: [[['', 'Four cups. They’re always four.']], [['', 'It’s still warm. There’s nobody here.']]],
  /** What the player says first. */
  mine: {
    hi: [[['Me', 'Hi.']], [['Me', 'Hello.']], [['Me', 'Hey. How are you?']], [['Me', 'Hi there.']], [['Me', 'Oh. Hi.']]],
    ask: [[['Me', 'Can I ask you something?']], [['Me', 'What are you doing here?']], [['Me', 'Anything new?']], [['Me', 'How’s it going today?']], [['Me', 'Got a minute?']]],
    askDark: [[['Me', 'Have you noticed anything strange?']], [['Me', 'What happens here at night?']], [['Me', 'You look worried. What is it?']], [['Me', 'Is there something I should know?']], [['Me', 'What is everybody whispering about?']], [['Me', 'Can I ask you something odd?']]],
    taunt: [[['Me', 'What the hell are you doing here?']], [['Me', 'You look weird.']], [['Me', 'Shut up.']], [['Me', 'Don’t you have any work to do?']], [['Me', 'Did you get dressed in the dark?']], [['Me', 'Is that your face, or are you thinking?']], [['Me', 'Move. You’re in my way.']], [['Me', 'Do they pay you for standing around?']]],
    me: [[['Me', 'Why does it feel like it’s about me?']], [['Me', 'It’s about me, isn’t it?']]],
  },
  /** At the hostel's door and behind it (hostel.js). */
  hostel: {
    no: [[['Hostel guard', 'Hostel ID card?'], .5, ['Me', 'I don’t have one.'], ['Hostel guard', 'Then that was it.']], [['Hostel guard', 'Hostel ID card.'], .8, ['Hostel guard', 'No card, no door.']], [['Hostel guard', 'You again. Card?'], .5, ['Hostel guard', 'I thought so.']]],
    card: [[['Hostel guard', 'Hostel ID card?'], .9, ['Hostel guard', 'Hm. Dipu. Go on.'], .3]],
    knock: [[['Behind the door', 'Leave. You don’t belong here.']], [['Behind the door', 'Go away. Please. They’ll think I talked to you.']], [['Behind the door', 'Wrong room.'], .5, ['Me', 'I haven’t said which one I want.']], [['Behind the door', 'Is he still standing there?'], .6, ['Behind the door', 'Don’t answer.']], [['Behind the door', 'We’re studying.'], .7, ['', 'There’s no light on in there.']], [['Behind the door', 'You should be at home on the 27th.']]],
    knockLate: [[['Behind the door', 'It’s not four yet.']], [['Behind the door', 'Go to sleep.'], .5, ['Behind the door', 'You’ll need it.']], [1.2, ['', 'Somebody holds their breath in there.']], [['Behind the door', 'Leave. You don’t belong here.']]],
    given: [['Me', 'Is this yours?'], .3, ['Dipu', 'My card! Where was it?'], ['Dipu', 'You didn’t go in with it, did you?'], .5, ['Dipu', 'There’s a door without a number at the end. Don’t count the doors.'], .4, ['Dipu', 'They meet there. Before the 28th. Every year.']],
  },
  /** Whoever stands in their way hears one of these. */
  PAST: ['Excuse me.', 'Sorry. Can I get past?', 'You’re standing in my way.', 'Hey.', 'I have to work.'],
  /** At the biometric attendance machine. */
  bioFail: ['Come on… read it.', 'It never works on the first try.', 'My thumb is right there.', 'Says “try again”. I am trying.', 'Every single morning with this thing.', 'Why does it hate my finger?', 'Not reading. Again.', 'Hold still… hold still… nope.'],
  bioWait: ['Try wiping your finger.', 'Press it harder.', 'The other one isn’t reading either.', 'We’re going to be marked late.', 'Blow on it. That never works, either.', 'Put it slightly to the left.'],
  bioPlayer: ['“Try again.”', '“Finger not found.”', '“Please wait.” Nothing happens.', 'A little green light blinks, then goes red.'],
  bioPlayerDark: ['“Not recognised.”', '“Time: 03:03.”', 'The screen flickers. “Try again.”'],
  /** Evening departure greetings and idle activities. */
  eveHi: [[['', 'Good evening! Heading out—goodnight!']], [['', 'Long day, huh? Bye, goodnight!']], [['', 'Goodnight! Don’t stay back too late.']], [['', 'Heading home too? Goodnight, see you tomorrow!']]],
  eveBye: ['Bye, goodnight.', 'Goodnight, see you tomorrow.', 'Heading out too—goodnight.'],
  eveByeReply: ['Goodnight!', 'Bye, goodnight. Get home safe.', 'Goodnight—see you tomorrow.', 'Goodnight! Don’t miss the bus.'],
  passBye: ['Goodnight!', 'Bye, goodnight!', 'Heading home—goodnight!', 'See you tomorrow, goodnight!'],
  actMoon: ['Yeah, yeah—just looking at the moon for a second. We’re moving now. Bye, goodnight!', 'Oh! Sorry, zoned out looking up at the sky. Heading out now—goodnight!', 'Yeah, I’m okay! Nice sky tonight. Moving now, bye, goodnight!'],
  actLamp: ['Yeah, I’m fine—that light keeps flickering, caught my eye. We’re moving now. Bye, goodnight!', 'Oh, didn’t hear you! Just catching my breath under the lamp. Moving now—goodnight!', 'Yeah, all good! Watching the moths around the light. Bye, goodnight!'],
  actDog: ['He’s the best guard on campus. Okay buddy, gotta go—bye, goodnight!', 'Couldn’t leave without saying bye to him. Heading out now—goodnight!'],
  friends: {
    hi: [[['Joy', 'Oh, hi! Free already?']], [['Mampi', 'Hey. You look like you slept here.']], [['Bikram', 'Morning.'], ['Joy', 'He says that all day.']], [['Joy', 'Hi hi.'], ['Mampi', 'One hi is enough, Joy.']]],
    ask: [[['Joy', 'What are we doing? Working.'], ['Mampi', 'He’s on his second tea.']], [['Bikram', 'Your screen has been blinking since I came. Go and sit down for a moment.']], [['Mampi', 'The orb in your app looks nice. It looked at me first, though.']], [['Joy', 'Lunch is at one. If you’re late, there’s only rice.']], [['Bikram', 'The printer works again. Nobody knows why.'], ['Joy', 'Don’t ask it.']]],
    dark: [
      {k: 'walk', l: [['Joy', 'Somebody walks up there at night. My uncle heard it. A ghost.'], ['Mampi', 'It’s a drunk man, Joy.'], ['Joy', 'With no feet?']]},
      {k: 'walk', l: [['Mampi', 'It was a thief. They took a tap.'], ['Joy', 'Who breaks in for one tap?'], ['Bikram', 'It was back the next day.']]},
      {k: 'charger', l: [['Bikram', 'Take your charger home today.'], ['Joy', 'Why always the charger?'], ['Bikram', 'I mean it.']]},
      {k: '303', l: [['Joy', 'They dare each other to come at 3:03. Alone.'], ['Mampi', 'And?'], ['Joy', 'And the ones who came don’t say.']]},
      {k: 'chair', l: [['Mampi', 'Did you visit the Boss’s room? Did you see the frames?'], ['Joy', 'One chair is still empty.'], ['Bikram', 'Can we talk about something else.']]},
      {k: 'phone', l: [['Joy', 'It doesn’t like phones. That’s what they say.'], ['Mampi', 'It should try my network.'], ['Bikram', 'Keep yours charged.']]},
      {l: [['Bikram', 'I counted the lights on the second floor from outside. There’s one more than there are rooms.']]},
      {l: [['Joy', 'Have you noticed nobody here is ever ill on the 27th?'], ['Mampi', 'Now I have. Thank you.']]},
      {l: [['Mampi', 'Someone signs the register every night. In your handwriting, Bikram says.'], ['Bikram', 'I didn’t say that.'], .8, ['Bikram', 'I said it looks like it.']]},
      {k: 'four', l: [['Joy', 'There was a paper on the printer. “Gather at 4.” Four in the morning!'], ['Bikram', 'Put it back.'], ['Joy', 'I did.'], ['Bikram', 'Good.']]}],
    taunt: [[['', 'Don’t disturb us, please go away.'], ['Mampi', 'Come. We have work to do.']], [['Joy', 'That wasn’t nice.'], ['Bikram', 'Don’t disturb us. Please, go away.']], [['Mampi', 'Very funny. Don’t disturb us, please.'], ['Joy', 'I’m going back to my seat.']]],
    me: [[['Joy', 'What? No. Why… why would it be?'], ['Mampi', 'Joy.'], ['Joy', 'I didn’t say anything!']], [['Bikram', 'It’s… it isn’t…'], 1, ['Bikram', 'Go home today. Before it gets dark.']], [['Mampi', 'You… you just work too much.'], .9, ['Mampi', 'Leave the campus. Please. I didn’t tell you.']]],
  },
  boys: {
    hi: [[['Dipu', 'Yo.']], [['Rana', 'Hi. You’re the one with the talking phone.']]],
    ask: [[['Dipu', 'We’re guarding the bikes.'], ['Rana', 'From work.']], [['Rana', 'The bus was late again. Between a quarter to ten and ten, they say. They say.']], [['Dipu', 'Class? What class?']]],
    dark: [{k: '303', l: [['Dipu', '3:03. Alone. You won’t.'], ['Rana', 'He didn’t either. He sent a photo from his bed.']]}, {k: 'walk', l: [['Rana', 'I filmed the corridor. It’s on Xoutube.'], ['Dipu', 'You filmed a drunk man and screamed.'], ['Rana', 'Drunk men have a shadow.']]}, {l: [['Dipu', 'If you look in at the gate at night, somebody looks out.'], ['Rana', 'That’s the guard.'], ['Dipu', 'The guard sleeps.']]}, {k: 'phone', l: [['Dipu', 'My battery went from sixty to zero up there. In one step.']]}, {l: [['Rana', 'I lost my ID card. If you find it, it isn’t mine, I never lost it.']]}],
    taunt: [[['Dipu', 'Says who? Come, Rana.'], ['Rana', 'Don’t disturb us, boss. Go away.']], [['Dipu', 'Funny. Say that at 3:03.']]],
    me: [[['Dipu', 'About you? Ha.'], 1, ['Dipu', 'Ha…'], ['Rana', 'We have to go.']]],
  },
  Joy: {hi: [[['', 'Hi! Sit down for a minute. No, that’s Bikram’s chair.']]], ask: [[['', 'I’m testing something. If it beeps, it wasn’t me.']], [['', 'Is it already one?']]], dark: [{k: 'walk', l: [['', 'Mampi laughs. But she takes the stairs with me, never alone. Ask her why.']]}, {l: [['', 'I dream of a corridor. It’s ours, only longer.']]}, {l: [['', 'My pen was gone last week. It lay in the register, in the line for the 28th. That was yesterday’s tomorrow.']]}], me: [[['', 'I… I have to finish this.'], .8, ['', 'Don’t stay tonight. All right?']]]},
  Mampi: {hi: [[['', 'Hey. Careful, the cable.']]], ask: [[['', 'I’m drawing buttons. All day. Buttons.']], [['', 'Your app told me to turn left into the wall yesterday. Politely.']]], dark: [{l: [['', 'I don’t believe in it. I just don’t use the washroom upstairs. Because of the tap.']]}, {k: 'walk', l: [['', 'It’s a drunk man. A drunk man, every night, at the same minute. That’s all.']]}, {k: 'chair', l: [['', 'I counted them in the photo. Everybody’s there. So who’s the chair for?']]}], me: [[['', 'Why are you asking me that?'], 1.2, ['', 'Who told you to ask me that?']]]},
  Bikram: {hi: [[['', 'Mm.']]], ask: [[['', 'Same desk, same chair, four years. I like it that way.']], [['', 'You left your screen on. There’s something open on it.']]], dark: [{k: 'charger', l: [['', 'Don’t forget your charger. People come back for it. That’s how it starts.']]}, {l: [['', 'I sat beside somebody before you. Nice person. Same jacket.']]}, {k: 'glasses', l: [['', 'In every picture up there one of them wears dark glasses. Look at the year after.']]}, {l: [['', 'If your screen says “saved” and you saved nothing, don’t open it.']]}], me: [[['', '…'], 1, ['', 'Leave the campus. Today. While the gate is open.']]]},
  Rupa: {
    hi: [[['', 'Good day. How can I help you?']], [['', 'Hello. Please sign, if you’re staying.']]],
    ask: [[['', 'SmartQrNav? That’s a startup project from the NGIN group.'], ['', 'Two persons mainly developed it.']], [['', 'Their names? Sorry, I can’t disclose that.']], [['', 'The library is to the right, the lift to the left. The stairs are where they always were.']], [['', 'We’re open from half past nine to six. Lunch is from one to a quarter to two.']], [['', 'The Boss is on the second floor. Please knock.']]],
    dark: [{l: [['', 'The two who made it? I can’t disclose that.'], 1, ['', 'You of all people should know.']]}, {l: [['', 'Someone calls this desk every night. The log says 03:03. Zero seconds.']]}, {k: 'charger', l: [['', 'Lost property? Chargers. Only chargers. Nobody ever comes back for them.'], .8, ['', 'Well. They do come back.']]}, {l: [['', 'Please don’t write in the register after six. It’s kept by somebody else then.']]}, {k: 'walk', l: [['', 'A ghost? We say “a drunk man” to visitors.']]}],
    taunt: [[['', 'I see. Is there anything else?']], [['', 'I’ve written down the time. And your name.']]], me: [[['', 'I’m… I’m not allowed to say.'], .9, ['', 'If you go now, I haven’t seen you today.']]],
  },
  Tuli: {
    hi: [[['', 'Hi. I’m waiting. For what, I forgot.']]], ask: [[['', 'I’d do anything for a coffee. The pantry on the first floor has some.']]],
    dark: [{l: [['', 'Can you bring me a coffee from the pantry? First floor. Then I’ll tell you something.']]}], after: [[['', 'You came back without spilling it. That’s more than the last one managed.']], [['', 'If they ask you to sit in the middle for a photo, be ill.']], [['', 'I asked for the staff list of last year. They gave me one with a hole in it.']]], taunt: [[['', 'Wow. And without coffee, too.']]], me: [[['', 'Ask me something easier.'], 1, ['', 'Did you come alone today?']]],
  },
  'Mr. Saha': {
    hi: [[['', 'Shh. Good day.']]], ask: [[['', 'Books come back late here. Some come back wet.']], [['', 'If you look for something on circuits, second shelf. If you look for something else, no.']]],
    late: [[['', 'We closed at six.']], [['', 'Still here? So am I. One of us should go home.']], [['', 'I’m waiting for somebody to bring a book back.']]],
    dark: [{k: 'four', l: [['', 'Somebody left a diary here. Nobody asks for it.'], ['', 'I read one page. I won’t read another.']]}, {l: [['', 'There’s a gap in the yearbooks. The same gap every year.']]}, {k: 'glasses', l: [['', 'I used to know them all by name, the ones with the glasses. One a year.']]}, {k: '303', l: [['', 'The clock over the door stops at three past three. I set it every morning.']]}],
    taunt: [[['', 'Shh.']]], me: [[['', 'Sit down.'], 1, ['', 'No. Don’t sit down. Go home.']]],
  },
  Guard: {
    hi: [[['', 'Good day. Go in, go in.']]], ask: [[['', 'Everybody out by eleven. That’s the rule.']], [['', 'The big gate stays shut. The small one is for people.']], [['', 'That road goes to town. Eight kilometres of trees.']]],
    late: [
      [['', 'You shouldn’t be on campus at this hour.'], .5, ['', 'ID card? Or did you forget something inside?']],
      [['', 'Everybody out by eleven. Look at your phone—what time does it say?']],
      [['', 'You’re walking very quietly for someone who works here.']],
      [['', 'Don’t stay till ten to three.'], .7, ['', 'I’m not opening the gate if it locks itself.']],
    ],
    dark: [{l: [['', 'I count who goes in and who comes out.'], .8, ['', 'It hasn’t matched since the monsoon.']]}, {k: 'walk', l: [['', 'I’ve seen it. From here. I don’t go nearer than here.']]}, {l: [['', 'Don’t walk that road alone at night. If you hear steps, they’re yours. Keep telling yourself that.']]}, {k: 'charger', l: [['', 'They run out, and then they stop there, where you stand. “My charger.” And they turn round.']]}],
    taunt: [[['', 'Move along.']]], me: [[['', 'I only watch the gate.'], 1, ['', 'It’s open. Look, it’s open right now.']]],
  },
  'Hostel guard': {
    hi: [[['', 'Hostel ID card?']]], ask: [[['', 'No card, no entry.']], [['', 'You don’t live here. I know every face.']], [['', 'Visitors? On Sunday. Which Sunday, they’ll tell you.']]],
    dark: [{l: [['', 'Hostel ID card, please. No?'], ['', 'Then you’ve seen the hostel. This is it.']]}, {l: [['', 'They’re loud up there today. They always are, before.'], .8, ['', 'Before the exams.']]}, {l: [['', 'You look familiar. From a picture.'], 1, ['', 'Never mind. Card?']]}],
    taunt: [[['', 'Try that again and I’ll call the police.']]], me: [[['', 'Go away from this door.'], 1, ['', 'I’m being kind. Go.']]],
  },
  Sweeper: {
    hi: [[['', 'Mind the wet floor.']]], ask: [[['', 'Leaves. Every day the same leaves.']]], dark: [{l: [['', 'Every morning there are footprints on the second floor. Bare ones. I wipe them. They only go in.']]}, {k: 'four', l: [['', 'I start at six. The ashes are still warm then.']]}, {l: [['', 'I found a tooth-white button, eleven chargers and one shoe. The shoe was mine.']]}], taunt: [[['', 'Laugh. I clean up after you, too.']]], me: [[['', 'Poor child.']]],
  },
  Woman: {hi: [[['', 'Hm.']]], ask: [[['', 'I walk here every day. On this side. Not on that one.']]], dark: [{l: [['', 'The trees over there have no birds. Listen.']]}, {l: [['', 'My sister worked in that building. There’s a nice picture of her inside.']]}], taunt: [[['', 'Tch.']]], me: [[['', 'You’re younger than the last one.']]]},
  Director: {
    hi: [[['', 'Yes, good day. Do you need anything?']]], ask: [[['', 'The app. Yes. Very good. Carry on.']], [['', 'Whatever it is, please give it to my assistant.']]],
    porch: [
      [['', 'Still here? My car is just coming round. You should head home too.']],
      [['', 'Good work on SmartQrNav today. Don’t stay back after six.']],
      [['', 'Waiting for the bus? Don’t miss it tonight.']],
    ],
    dark: [{k: 'chair', l: [['', 'The… the chair? Which chair?'], .7, ['', 'That’s… that is not your matter of concern.'], ['Assistant', 'I’ll show you the door.'], ['Boss', 'Leave. Right now.']]}, {k: 'glasses', l: [['', 'They’re… old photographs. People come and go.'], ['Assistant', 'Sir, the time.'], ['Boss', 'Please leave now. I’m working.']]}, {k: 'four', l: [['', 'Who told you four o’clock?'], 1, ['', 'There is some ritual every year. A tradition. Nothing for you.'], ['Assistant', 'Sir.']]}],
    taunt: [[['Assistant', 'I’ll write that down.'], ['Boss', 'Please leave now.']]], me: [[['', 'Because…'], 1.3, ['', 'You… you have worked very well this year. That’s all.'], ['Assistant', 'Please go. Now.']]],
  },
  Officer: {hi: [[['', 'Yes?']]], ask: [[['', 'Leave it on the desk. Not that one.']], [['', 'There’s a form for that. There’s a form for the form.']]], dark: [{k: 'four', l: [['', 'I’m on the list for the 4 o’clock meeting. I’ve asked for a transfer.']]}, {l: [['', 'I signed something years ago. I’ve never been ill since.']]}], me: [[['', 'I… it was a vote.'], 1, ['', 'I mean… good luck with the app.']]]},
  teacher: {hi: [[['', 'Yes? We are in the middle of a class.']]], ask: [[['', 'Ask me after the class, please.']], [['', 'The empty seat? Somebody left the course.']]], dark: [{l: [['', 'I mark thirty present. I count thirty-one.']]}, {k: '303', l: [['', 'Whoever writes 3:03 on my blackboard, please stop.']]}], taunt: [[['', 'Thank you. The door is behind you.']]], me: [[['', 'Class… read page forty.'], 1, ['', 'Please go home. Today, if you can.']]]},
  // Students who walk about outside, and those who sit in the Library
  student: {
    hi: [[['', 'Hey.']], [['', 'Oh, hi. Are you the one with the app?']], [['', 'Hello. Is it one yet?']], [['', 'Hi. I’m not late. I’m early for the next one.']]], ask: [[['', 'We have a class at two. Or we had one.']], [['', 'I walk round here until I remember what I came for.']], [['', 'My phone says turn right. It has said that since the gate.']], [['', 'Does the canteen still have the samosas?']], [['', 'If you see the bus, tell it that I’m here.']]],
    dark: [{k: 'walk', l: [['', 'My cousin’s hostel room looks out on this. Somebody walks here at night, he says. Always the same way round.']]}, {k: '303', l: [['', 'We don’t have a 303 on the timetable. But it’s on mine.']]}, {k: 'glasses', l: [['', 'There was a boy in our year with dark glasses. Nobody has his notes.']]}, {l: [['', 'We’re one fewer in class since last winter. The teacher still counts to the old number.']]}, {k: 'phone', l: [['', 'If your phone goes dark up there, don’t look for the switch.'], .6, ['', 'That’s what the seniors tell you on the first day.']]}],
    taunt: [[['', 'Very funny. Are you a teacher?']], [['', 'I’ll tell my mother.']], [['', 'Wow. And you practised that?']]],
  },
  reader: {
    hi: [[['', 'Shh. Hi.']], [['', 'Is this your chair?']], [['', 'Hello. Quietly.']]], ask: [[['', 'I’ve read this page four times. It gets shorter.']], [['', 'Exam on Tuesday. I don’t know which one.']], [['', 'Mr. Saha hears a page turn from over there.']], [['', 'I’m not asleep. I’m reading with my eyes shut.']], [['', 'Do you understand pointers? No? Good. Sit down.']]],
    dark: [{k: 'four', l: [['', 'Somebody wrote “4” on the inside of the cover. In every book on this shelf.']]}, {k: 'chair', l: [['', 'I looked for the yearbook. There’s a card in its place, and my name isn’t the last one on it.'], .6, ['', 'It’s a name I’ve heard today.']]}, {l: [['', 'This book was due back a year ago. The one who had it never came.']]}, {k: 'charger', l: [['', 'There’s a charger in the lost and found. Nobody dares to take it.']]}],
    taunt: [[['', 'Shh!']], [['', 'Say that to Mr. Saha.']], [['', 'I’m trying to fail this exam in peace.']]],
  },
  after630: [
    [['', 'Hey, why are you still here? Office closed at six.']],
    [['', 'Wait — you didn’t go home? The bus left half an hour ago.']],
    [['', 'Still on campus? Didn’t your work finish?']],
    [['', 'Bro, it’s past six-thirty. Won’t you go home?']],
    [['', 'You’re still here? Everyone from the Admin block left ages ago.']],
    [['', 'Hey, why not come at midnight instead?']],
  ],
  after630Dark: [
    [['', 'Still here? Even the staff don’t stay past six-thirty.']],
    [['', 'Hey, why not come at midnight instead? Half the lights are out by then anyway.']],
    [['', 'You’re staying late again? Don’t forget your charger this time.']],
  ],
  badminton: {
    hi: [[['', 'Hey, want next game?']], [['', 'Come, one round before it gets too dark.']], [['', 'Watch the shuttle!']]],
    ask: [
      [['', 'We share the net with volleyball. A bit high for badminton, you get used to it.']],
      [['', 'No playing at noon, too hot and everyone’s in class. Morning and evening only.']],
      [['', 'Only that one bulb by the post works properly. Rest of the light comes from the road lamp.']],
      [['', 'We wrap up before ten and walk back to the hostel.']],
      [['', 'Dipu takes this way too seriously for a bent pole and half a court.']],
    ],
    dark: [
      {l: [['', 'We leave before ten. Nobody wants to be out by that wall after ten.']]},
      {l: [['', 'Those two lamps by the lawn never turn on. Even the electrician won’t come after dark.']]},
      {k: 'walk', l: [['', 'Sometimes the shuttle lands on the grass and… stays still for a second too long.']]},
    ],
    taunt: [[['', 'Take a racket and try yourself, then.']], [['', 'Better than sitting in front of a screen all evening.']]],
    busy: [
      'Hey, I’m playing right now — don’t disturb!',
      'Hold on, mid-rally! Talk to the guys waiting on the side.',
      'Not now, 18–19! Ask me after this point.',
      'Watch out, shuttle’s coming — wait till this game finishes!',
    ],
    cutIn: [
      'Hey, match is on!',
      'Side, side! You’ll get hit!',
      'Careful — middle of the court!',
      'Hold on, wait till the point finishes!',
    ],
    strayAsk: [
      'Hey, pass that shuttle back!',
      'Mind tossing that shuttle back over?',
      'Shuttle’s right by your feet — toss it back!',
    ],
    strayThanks: [
      'Thanks! Good throw.',
      'Nice throw — want next game?',
      'Cheers! Stand on the side if you want next turn.',
    ],
    lightOff: [
      'Hey! Who turned off the light?!',
      'Bro, switch it back on — can’t see the shuttle!',
      'Arre, leave the switch alone! Match is on!',
    ],
    packUp: [
      'We’re heading back to the hostel. You’re really staying here alone?',
      'Packing up before ten — don’t stay out by that wall.',
    ],
    yourTurn: [
      'Your turn! Step in — take my racket when you’re ready.',
      'Alright, game’s over — you’re up next!',
    ],
  },
  volleyball: {
    hi: [[['', 'Six on the court, wait a minute!']], [['', 'Hey, join the next rotation?']]],
    ask: [
      [['', 'Usually it’s badminton here, tonight enough of us turned up for volleyball.']],
      [['', 'Same net, same bent pipe. Works fine for a budget court.']],
      [['', 'Packing up before ten so everyone gets back to the hostel in time.']],
    ],
    dark: [{l: [['', 'Don’t hit it past the dark corner lamp. Let it go.']]}],
    taunt: [[['', 'Bold talk from outside the court.']]],
  },
  plain: {
    hi: [[['', 'Hi.']], [['', 'Hello. Looking for someone?']], [['', 'Yes?']], [['', 'Good day.']]], ask: [[['', 'I’m only here for the printer.']], [['', 'Second door. Or the third.']], [['', 'The Wi-Fi? Ask for the password. Then ask again tomorrow.']], [['', 'Startup Centre is downstairs, on the left.']], [['', 'Is it one yet?']]],
    dark: [{k: 'walk', l: [['', 'It’s a drunk man. Everybody knows it’s a drunk man. We agreed on that.']]}, {l: [['', 'I never stay after six. Neither should you.']]}, {k: 'charger', l: [['', 'Is that your charger on the desk? Pack it. Pack it now, or you’ll forget.']]}, {l: [['', 'I hear the lift at night. I live eight kilometres away.']]}, {k: 'glasses', l: [['', 'Don’t buy dark glasses. Just… don’t.']]}, {l: [['', 'Somebody has moved my chair again. Always a little nearer to the wall.']]}, {k: 'chair', l: [['', 'We were all in the photo. Except… no. Forget it.']]}, {l: [['', 'I found my own handwriting on a note. “Don’t answer it.” Answer what?']]}],
    taunt: [[['', 'Ha. Ha.']], [['', 'I’m working.']], [['', 'And you get paid for that?']]],
  },
  me: [[['', 'What? I… I don’t know what you mean.']], [['', 'Not here.'], .8, ['', 'Leave the campus.']], [['', 'It isn’t. It’s… it’s about nobody.'], 1, ['', 'Do you have family here?']]],
  working: [[['', 'I’m working.']], [['', 'I’m working. Really.']], [['', 'Not now. I’m working.']]], warning: [[['', 'You shouldn’t be here at night. Be careful.']], [['', 'I’m working.'], 1, ['', 'Take your charger.']]],
  here: [[['', 'Um… nothing, sorry.']], [['', 'Just waiting for somebody. I think.']], [['', 'Checking my phone. No signal.']], [['', 'Wrong room… sorry.']], [['', 'Forgot what I came for.']], [['', 'Oh! I was just leaving.']]],
  hereDark: [[['', 'Nothing. Sorry. Didn’t see you there.']], [['', 'Lost my charger… wait, no.']], [['', 'Counting the chairs. Sorry.']], [['', 'I wasn’t looking at you. Sorry.']], [['', 'Just… checking the time. It isn’t three yet.']], [['', 'Um… I’ll go.']]],
  follow: [['Why are you following me?', 'Yes? Do you want something?', 'Is there something on my back?'], ['Stop following me, please.', 'I said stop.', 'Go and follow your phone.'], ['Get away from me!', 'Leave me alone!']],
  class: [[['Teacher', 'Yes? We are in the middle of a class.']], [['Teacher', 'Please sit down or close the door.'], ['A voice', 'Close it, close it.']], [['Teacher', 'Eyes to the front, everybody.']]],
  classDark: [[['A voice', 'That’s the one.'], ['Another voice', 'Shh.']], [['A voice', 'Did you see the picture?'], ['Teacher', 'Quiet, please.'], .8, ['Teacher', '…Can I help you?']], [['Teacher', 'We were just talking about you.'], 1.2, ['Teacher', 'About the app, I mean.']]],
  /** What they say to each other when they think nobody listens. */
  chats: [
    {id: 1, who: ['Joy', 'Mampi'], l: [['Joy', 'If I were a ghost, I’d haunt a hotel.'], ['Mampi', 'You couldn’t afford it.']]}, {id: 2, who: ['Joy', 'Bikram'], l: [['Joy', 'Did you eat my biscuits?'], ['Bikram', 'No.'], ['Joy', 'Did you see who ate them?'], ['Bikram', 'Yes.']]}, {id: 3, who: ['Mampi', 'Bikram'], l: [['Mampi', 'Does the lift stop on two by itself for you, too?'], ['Bikram', 'I take the stairs.']]},
    {id: 4, who: ['Dipu', 'Rana'], l: [['Rana', 'Lend me your helmet.'], ['Dipu', 'You don’t have a bike.'], ['Rana', 'It’s for the exam.']]}, {id: 5, who: ['Dipu', 'Rana'], at: [560, 1080], l: [['Dipu', 'Tonight, then?'], ['Rana', 'Tonight I have a headache.'], ['Dipu', 'You have it since Monday.']]},
    {id: 6, who: ['Director', 'Assistant'], dark: true, l: [['Assistant', 'The list, sir. For tonight.'], ['Boss', 'Is it still the same name?'], ['Assistant', 'Yes, sir.']]}, {id: 7, who: ['Director', 'Assistant'], l: [['Assistant', 'Your tea is getting cold, sir.'], ['Boss', 'It was cold when it came.']]}, {id: 8, who: ['Director', 'Officer'], dark: true, k: 'four', l: [['Officer', 'Four is early.'], ['Boss', 'Four is when it is.']]}, {id: 9, who: ['Officer', 'Officer 2'], at: [690, 962], l: [['Officer', 'Who takes the minutes?'], ['Officer', 'Nobody takes the minutes.']]},
    {id: 20, who: ['Joy', 'Bikram'], at: [1112, 1440], k: 'walk', l: [['Joy', 'My uncle was a guard here. One night he saw somebody on the second floor. At the window, waving.'], ['Bikram', 'And?'], ['Joy', 'He waved back.'], 1, ['Joy', 'You shouldn’t wave back.']]}, {id: 21, who: ['Dipu', 'Rana'], at: [1112, 1440], k: '303', l: [['Dipu', 'I was in there at three. I only heard the bell.'], ['Rana', 'We don’t have a bell.'], ['Dipu', 'I know.']]},
    {id: 22, who: ['Joy', 'Dipu'], at: [1112, 1440], l: [['Dipu', 'It’s a drunk man.'], ['Joy', 'Then why do you sit with your back to the fire?'], ['Dipu', 'To see him.']]}, {id: 23, who: ['Bikram', 'Rana'], at: [1112, 1440], k: 'phone', l: [['Rana', 'She doesn’t come near a lit phone, they say.'], ['Bikram', 'So keep it lit.'], ['Rana', 'And when it’s empty?'], 1, ['Bikram', 'Put some more wood on.']]}, {id: 24, who: ['Joy', 'Rana'], at: [1112, 1440], l: [['Joy', 'Who’s missing tonight?'], ['Rana', 'Nobody. Why?'], ['Joy', 'I counted five shadows.']]}, {id: 25, who: ['Dipu', 'Bikram'], at: [1300, 1440], l: [['Bikram', 'It’s late. I’m going to sleep.'], ['Dipu', 'Lock the door.'], ['Bikram', 'It locks from outside.']]},
  ],
};
/** What lies about: another handful in other places on every visit. [who]: at the top; [k]: one of the things to know; [c]: the paper's colour. */
const PAPERS = [
  {t: 'Gather at 4.\nBring nothing that shines.', k: 'four', c: '#f3e58f'}, {t: 'The names were read out again.\n\nThank God, I wasn’t the chosen one.\n\nI clapped with the others. I clapped the loudest.', k: 'four'}, {t: 'Meeting at 4 am. Gather for the sacrifice.\n\nThen burn this.', k: 'four', c: '#e9dcc0'},
  {t: 'DON’T FORGET YOUR CHARGER\nDON’T FORGET YOUR CHARGER\nDON’T FORGET YOUR CHA', k: 'charger', c: '#f3e58f'}, {who: 'Lost and found', t: 'Charger, white\nCharger, black\nCharger, black\nCharger, white, cable bitten\nUmbrella\nCharger\n\nNot collected: all', k: 'charger'}, {t: '3:03\n3:03\n3:03\nit isn’t the clock', k: '303', c: '#f7b8c8'},
  {who: 'Bet', t: 'I, Rana, will stand in the lobby at 3:03, alone, for one minute.\n\nStake: 200 and a biryani.\n\nResult: Rana has a headache.', k: '303'}, {who: 'Photo order', t: 'Group picture, as every year.\n10 chairs in front.\n9 people sitting.\n\nPlease don’t ask again whether that is a mistake.', k: 'chair'}, {t: 'who sits on the last chair?', k: 'chair', c: '#bfe3c6'},
  {who: 'To the photographer', t: 'The glasses stay on.\nYes, also indoors.\nNo, the eyes can’t be “added later”.', k: 'glasses'}, {who: 'Security log', t: '02:10  Light on second floor\n02:11  Light off\n02:11  Light on\n02:12  Waved\n02:12  It waved', k: 'walk'}, {t: 'IT IS A DRUNK MAN.\n(please tell visitors)', k: 'walk', c: '#f3e58f'},
  {who: 'IT service desk', t: 'Ticket 303: “My phone switched itself on in the corridor and the noise stopped.”\n\nStatus: closed. Works as designed.', k: 'phone'}, {t: 'keep the phone ON\nkeep it ON\nit doesn’t like the voice', k: 'phone', c: '#bfd9f0'}, {who: 'Cleaning plan, second floor', t: 'Mon  footprints\nTue  footprints\nWed  footprints, small\nThu  nothing\nFri  handprints (ceiling)'},
  {who: 'Library slip', t: '“Circuits for Beginners”\ntaken out: 27 December\ndue back: 27 December\n\nborrower: same as every year'}, {who: 'Shopping list', t: 'milk\nsoap\nbulbs\nblue lamp\nred lamp\nrope (long)\nbiscuits'}, {t: 'Ma, they are very kind to me here.\n\nThey asked for my measurements. They say it’s for a jacket.'}, {who: 'Attendance', t: 'present: 30\ncounted: 31\n\ncounted again: 31\n\nleft it at 30.'},
  {t: 'If you can read this, you’re standing in its place.', c: '#f7b8c8'}, {who: 'Minutes', t: '1. Tea\n2. Parking\n3. The usual\n4. Date of the usual: as usual\n5. Any other business: none, please'}, {who: 'Survey', t: 'Do you feel safe at work?\n\n( ) yes\n( ) mostly\n( ) by day\n(x) who is asking'}, {who: 'Lift, service report', t: 'Called to floor 2 at 03:03 by nobody.\nReplaced button.\nCalled to floor 2 at 03:03 by nobody.\nReplaced technician.'},
  {t: 'All the best from all of us!\n\nyou won’t need the calendar'}, {who: 'Phone message', t: 'For: you\nFrom: you\nTime: 03:03\nMessage: “Don’t come back for it.”', k: 'charger'}, {t: 'My weekend.\n\nI saw my teacher at the hostel fire. He did not see me. He was counting us.'}, {t: 'the washroom mirror is one second late', c: '#bfe3c6'},
  {who: 'Tailor’s receipt', t: '1 jacket, blue\nmeasured from a photograph\nto be worn once'}, {who: 'Notice', t: 'The photo wall is not a list.\nPlease stop taking pictures of it.\n\nThe office', k: 'chair'}, {who: 'Bus timetable', t: 'arrives 09:45 to 10:00\nleaves 18:00\n\nThere is no bus after 18:00.\nIf there is a bus after 18:00, don’t get in.'}, {t: '…always somebody who works late, somebody who is good at what they do, somebody nobody would…'},
  {t: 'Mampi, did you lock up?\n\nM: yes\n\nThen who switched it on again?\n\nM: you wrote this', c: '#bfd9f0'}, {who: 'Weather log', t: 'cold on floor 2\ncold on floor 2\ncold on floor 2\nwarm on floor 2, smells of candles'}, {who: 'Test report, SmartQrNav', t: 'Route from gate to lobby: ok\nRoute from lobby to lift: ok\nRoute home: not found'}, {who: 'Test report, SmartQrNav', t: 'Obstacle detected: person\nObstacle detected: person\nRoom empty, says tester.\nObstacle detected: person, 0.4 m'},
  {t: '5. A corridor is 24 m long. Somebody walks behind you at exactly your speed.\n\nWhen do you turn round? (2 marks)'}, {t: 'they stop talking when I come in\nthey smile\nthey never used to smile', c: '#f7b8c8'}, {who: 'Inventory', t: 'chairs: 41\nchairs last year: 41\nbroken: 1\nbought: 1\nused: 1'}, {who: 'Recipe for tea', t: 'water, milk, two spoons of sugar.\n\nFor thirty people. For four in the morning.', k: 'four'}, {who: 'Seat plan', t: 'Joy: by the wall\nMampi: by the wall\nBikram: by the wall\nyou: by the door\n\n(they moved your desk in spring)'},
  {t: 'Greetings from home! Transfer went through. I sleep again.\n\nDon’t let them take your picture.', k: 'glasses'}, {who: 'Optician', t: '1 pair, dark, no strength\nfor: “the one of this year”\npaid by: office', k: 'glasses'}, {t: 'nothing in here\n(there was)', c: '#f3e58f'}, {t: 'Dear colleagues, this year again one of us has given everything.\n\n~~literally~~'}, {t: 'I’m on leave until the 28th.\nNobody should be here on the night of the 27th.\nNobody told the new one.', c: '#bfd9f0'},
];
