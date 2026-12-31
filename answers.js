'use strict';
// What the player can answer, by the last thing that was said to them (word for word as in talk.js). Each answer: what the player says, then what comes
// back, as in talk.js ('' is whoever they are talking to; a number is a pause). At the end there may be {r: further answers, k: something to know,
// x: 1, it was rude, end: 1, that was the end of it, deed: something happens (Folk.DEEDS), me: what the player says if it isn't what stands on the wheel}.
const Answers = {
  // ---- The Director ----
  'Yes, good day. Do you need anything?': [
    ['No. Sorry, wrong room.', ['', 'It happens. The door is where it was.'], {end: 1}],
    ['I work here. On the app.', ['', 'Yes. I know who you are.'], 1, ['Assistant', 'Everybody knows, sir.'], {r: [['Everybody?', ['Assistant', 'From the meetings.'], ['Boss', 'From the good reports. Of course.']], ['Nice to hear.', ['', 'Yes. Keep it up. Not much longer now.'], .6, ['', 'Until the holidays.']]]}],
    ['Who are the people in the frames?', ['', 'Staff. Every year one photo.'], .7, ['', 'You’ll be in the next one. In the front.'], {k: 'chair'}],
    [`I need a day off. The ${Eve.eve}.`, ['', 'No.'], 1, ['', 'I mean, that’s a very busy day.'], ['Assistant', 'Very busy.']],
  ],
  'You again. Do you need anything?': [
    ['No. I was just leaving.', ['', 'Good. That’s good.'], {end: 1}], ['Why is everybody whispering?', ['', 'Are they?'], .8, ['', 'Write that down.'], ['Assistant', 'I have, sir.']], ['Do YOU need anything?', ['', '…'], 1.1, ['', 'Not yet.']], ['What’s on your laptop?', ['', 'A list.'], ['Assistant', 'A budget, sir.'], ['Boss', 'A budget.']],
  ],
  'The app. Yes. Very good. Carry on.': [['Have you ever tried it?', ['', 'I had it lead me to my own office. It asked me to turn round.']], ['What happens to it after us?', ['', 'After you? It goes on. Everything goes on.']], ['That’s all you have to say?', ['', 'I’ve said more than I wanted.'], {x: 1}]],
  'Whatever it is, please give it to my assistant.': [['It’s about my contract.', ['Assistant', `It runs until the ${Eve.day}.`], ['Me', 'Of which month?'], ['Boss', 'Thank you. That was all.']], ['It’s nothing.', ['', 'Then please give nothing to my assistant.']]],
  'Leave. Right now.': [['All right. I’m going.', ['', 'Yes. Go.'], {end: 1}], ['Whose chair is it?', ['', 'It will be taken. That’s all you need to know.'], {end: 1}], ['Not before you tell me.', ['', 'Then it’s my colleague who will tell you. At four.'], .5, ['Assistant', 'Sir!'], {k: 'four', x: 1, end: 1}]],
  'Please leave now. I’m working.': [['Sorry.', ['', 'Yes. So am I.'], {end: 1}], ['Why does one of them always wear dark glasses?', ['', 'The flash. It was a strong flash.'], ['Assistant', 'Every year, sir?'], .5, ['Boss', 'Every year.'], {k: 'glasses'}], ['You’re sweating.', ['', 'It’s warm in here.'], ['Assistant', 'It’s nineteen degrees, sir.']]],
  'Sir.': [['What kind of ritual?', ['', 'A small one. With flowers.'], .8, ['', 'You like flowers?'], {k: 'ritual', r: [['I do.', ['', 'Good. That’s good. There’ll be many.']], ['Not really.', ['', 'You won’t have to look at them.']]]}], ['At four in the morning?', ['', 'It’s quieter then.']], ['Can I come?', ['', '…'], 1.4, ['Assistant', 'That was a question, sir. If one can come.'], {end: 1}]],
  'Please go. Now.': [['What did I do?', ['', 'Nothing. That’s what’s so hard about it.'], {end: 1}], ['I’m going.', ['', 'By daylight. Promise me that.'], {end: 1}]],
  'Still here? My car is just coming round. You should head home too.': [
    ['Just wrapping up.', ['', 'Don’t wrap up too long. The gate closes at eleven.'], {end: 1}],
    ['Nice car, sir.', ['', 'Thank you. It knows the road home better than I do.'], {end: 1}],
    ['Could I get a drop to the gate?', ['', 'Walk with the others. It’s only fifty metres.'], {end: 1}],
  ],
  'Good work on SmartQrNav today. Don’t stay back after six.': [
    ['Thank you, sir. Heading out now.', ['', 'Good. See you tomorrow morning.'], {end: 1}],
    ['I left my charger inside.', ['', 'Pick it up quickly. Not after dark.'], {k: 'charger', end: 1}],
  ],
  'Waiting for the bus? Don’t miss it tonight.': [
    ['I’ll catch it.', ['', 'Good. Don’t walk the road alone.'], {end: 1}],
    ['I might stay a bit longer.', ['', 'I wouldn’t advise that.'], {end: 1}],
  ],
  '…Just remember. The night is ours.': [
    ['What night?', ['', 'You’ll find out soon enough.'], {deed: 'bossKickFinal'}],
    ['What do you mean “ours”?', ['', 'Some things don’t belong to the day.'], {deed: 'bossKickFinal'}],
    ['Are you threatening me?', ['', 'No. Just reminding you.'], {deed: 'bossKickFinal'}],
  ],
  // ---- Students outside and in the Library ----
  'Oh, hi. Are you the one with the app?': [['That’s me.', ['', 'It told me good morning. At four in the afternoon.']], ['Did it help you?', ['', 'It found the toilet. That’s more than the teachers do.']]],
  'My phone says turn right. It has said that since the gate.': [['Then you’ve been round four times.', ['', 'Five. I thought it knew something.']], ['Scan a code on the floor.', ['', 'Oh. I thought those were tiles.']]],
  'If you see the bus, tell it that I’m here.': [['Which bus?', ['', 'The one that leaves when I arrive.']], ['I’ll tell it.', ['', 'Thanks. It never listens to me.']]],
  'Exam on Tuesday. I don’t know which one.': [['Read everything, then.', ['', 'That’s what I’m afraid of.']], ['It’s Sunday.', ['', 'It can’t be. I have classes on Sunday?']]],
  'I’ve read this page four times. It gets shorter.': [['What’s it about?', ['', 'Memory. I think.']], ['Try the next one.', ['', 'It says the same, but in a table.']]],
  'It’s a name I’ve heard today.': [['Whose?', ['', 'I’d have to look again.'], .8, ['', 'I’d rather not look again.']], ['Show me the card.', ['', 'I put it back. It was warm.']]],
  'We’re one fewer in class since last winter. The teacher still counts to the old number.': [['Who’s missing?', ['', 'That’s the thing. We went through the list. Nobody is.']], ['Did you ask?', ['', 'He said, “everybody’s here”. And looked at the empty bench.']]],
  // Joy, Mampi and Bikram together, and Mampi and Bikram alone: in more.js, with reply(…)
  // ---- The boys at the bikes ----
  'We closed at six.': [['You’re still here.', ['', 'I’m always here. Somebody has to be.']], ['I only want to look at something.', ['', 'In the dark? What one finds in the dark isn’t catalogued.']]],
  'Still here? So am I. One of us should go home.': [['You first.', ['', 'I can’t. This chair and I are used to each other.']], ['Don’t you have a home?', ['', 'I had. It was quieter there than here, and I couldn’t stand it.']], ['I’m going.', ['', 'By the gate. While it’s only a gate.'], {end: 1}]],
  'I’m waiting for somebody to bring a book back.': [['Who?', ['', 'It’s eleven of them now.'], {k: 'charger'}], ['At this hour?', ['', 'They only come at this hour. I put the lamp on so they find the desk.']]],
  'Yes? We are in the middle of a class.': [['Sorry. Wrong room.', ['', 'It happens. Close the door, please.'], {end: 1}], ['Can I sit in?', ['', 'There’s one seat free.'], .8, ['', 'No. Not that one. Not today.'], {end: 1}], ['Is Dipu here?', ['', 'On paper, yes.'], {end: 1}]],
  '…Can I help you?': [['Which picture?', ['', 'In the textbook. Page twelve.'], ['A voice', 'There’s no page twelve.'], {k: 'chair', end: 1}], ['Were you talking about me?', ['', 'We’re talking about circuits.'], 1, ['', 'Open ones.'], {end: 1}], ['No. Go on.', ['', 'Thank you. Softly with the door.'], {end: 1}]],
  'About the app, I mean.': [['What about it?', ['', 'That it’s for people who can’t see. A fine thing. Very… fitting.'], {k: 'glasses', end: 1}], ['Then why are they staring?', ['', 'They’re young. They haven’t learned to look away yet.'], {end: 1}]],
  'Yo.': [['Yo.', ['Dipu', 'See? It speaks.']], ['No class today?', ['Dipu', 'There’s always a class. It just goes on without us.']]],
  'Hi. You’re the one with the talking phone.': [['It’s an app.', ['Rana', 'It told Dipu there was a person in front of him.'], ['Dipu', 'There was nobody.']], ['It’s for blind people.', ['Rana', 'Yeah. Useful. You never know.'], .6, ['Dipu', 'Rana!']], ['Want to try it?', ['Rana', 'No, thanks. I like walls.']]],
  'From work.': [['Good job so far.', ['Dipu', 'Nobody has stolen a single exam.']], ['Is one of them yours?', ['Rana', 'I have a helmet.']]],
  'The bus was late again. Between a quarter to ten and ten, they say. They say.': [['Who drives it?', ['Rana', 'Nobody ever looks.'], .6, ['Dipu', 'I looked. He looks straight ahead.']], ['Walk, then.', ['Rana', 'On that road? You walk.'], ['Dipu', 'You come out where you went in.']]],
  'Class? What class?': [['The one behind that window. They’re waving.', ['Dipu', 'Don’t wave back!']], ['The teacher is looking for you.', ['Rana', 'He counts thirty-one without us. He’ll live.']]],
  'He didn’t either. He sent a photo from his bed.': [['Show me the photo.', ['Dipu', 'I deleted it.'], ['Rana', 'There was somebody else in it.'], .5, ['Dipu', 'I deleted it, I said.']], ['I’ll come if you come.', ['Dipu', 'Tonight?'], .9, ['Dipu', 'Not tonight.']], ['Cowards.', ['Rana', 'Alive ones.'], {x: 1}]],
  'Drunk men have a shadow.': [['I’ll watch it.', ['Rana', 'Don’t watch it to the end.']], ['Why did you film there at night?', ['Rana', 'I forgot something.'], .6, ['Dipu', 'His courage.']], ['It’s a filter.', ['Rana', 'I wish it were. Filters wear off.']]],
  'The guard sleeps.': [['Then who looks out?', ['Dipu', 'Come at night and wave. If it waves back, that’s worse.']], ['You go there at night?', ['Rana', 'Only past it. Fast.']]],
  'My battery went from sixty to zero up there. In one step.': [['Old battery.', ['Dipu', 'New phone.']], ['And then?', ['Dipu', 'Then it was dark, and then I ran, and then I had one shoe.'], ['Rana', 'We found the shoe. It was tied.']]],
  'I lost my ID card. If you find it, it isn’t mine, I never lost it.': [['The hostel card?', ['Dipu', 'He means mine. He had it. Now nobody has it.']], ['Where did you have it last?', ['Rana', 'At the bikes. Or the lunch. Or the fire. Somewhere on the way to somewhere.']]],
  'We have to go.': [['Go where?', ['Rana', 'To practise. For… music.'], {end: 1}], ['Dipu. Look at me.', ['Dipu', 'Nice jacket.'], .8, ['Dipu', 'It’ll suit you.'], {end: 1}]],
  // ---- Each of them alone ----
  'Hi! Sit, sit. Not there, that chair is Bikram da’s.': [['He’ll get angry?', ['', 'No. He’ll just stand there and look at you.']], ['I’ll stand.', ['', 'Then I also have to stand. Sit na.']]],
  'This thing is beeping since morning. You know anything about it?': [['What is it?', ['', 'Smoke alarm from the lobby. They told me to switch it off for one night.'], .6, ['', 'Don’t ask me why.']], ['Take out the battery.', ['', 'I took it out. See, still beeping.']]],
  'Today canteen has fish. You’re coming or not?': [['Save one piece for me.', ['', 'I’ll try. But Pintu is also going.']], ['I brought food from home.', ['', 'What did Ma give? Show na.']]],
  'Mampi laughs at me. But after five she never takes the stairs alone. Ask her.': [['Okay, I’ll ask her.', ['', 'Don’t say I told you.']], ['Why, what’s there?', ['', 'You go up, and somebody is coming up behind you.'], .6, ['', 'You stop. They take two more steps.']]],
  'Every night I’m seeing the same dream. Our corridor only, but it doesn’t finish.': [['And at the end?', ['', 'You’re standing there.'], 1, ['', 'You’re asking me something. I can’t hear it.']], ['You’re not sleeping properly.', ['', 'Who is sleeping properly this week?']]],
  [`My pen was missing. You know where I got it? In the visitor register, on the page for the ${Eve.day}.`]: [['What was written there?', ['', 'In: 4 am. Out was empty.'], {k: 'four'}], ['That’s tomorrow’s page.', ['', 'I know. That’s why I’m telling you.']]],
  'Don’t sit late today. Okay?': [['Why not today?', ['', 'Just go home na. Please.'], {end: 1}], ['Okay, I won’t.', ['', 'Promise?'], .8, ['', 'Good.'], {end: 1}]],
  // ---- Rupa at the desk ----
  'Good day. How can I help you?': [['I work here.', ['', 'I know. I have to ask everybody. Twice, on some days.']], ['Has anybody asked for me?', ['', 'Not by name.']], ['Just passing.', ['', 'That’s what I write down, then.']]],
  'Hello. Please sign, if you’re staying.': [['I’m not staying.', ['', 'I’ll leave the line empty. Just in case.']], ['Haven’t I signed already?', ['', 'You have. In a much nicer hand.']]],
  'Two persons mainly developed it.': [['Who?', ['', 'I can’t disclose that.'], .7, ['', 'You’re standing very straight for somebody who asks.']], ['Are they still here?', ['', `One of them, at least. Until the ${Eve.eve}.`]], ['It’s a good app.', ['', 'It is. It was made by somebody who thinks a lot about not seeing.']]],
  'Their names? Sorry, I can’t disclose that.': [['It’s my own name.', ['', 'Then you don’t need me for it.']], ['Who can?', ['', 'The second floor. It’s under the picture.']]],
  'We’re open from half past nine to six. Lunch is from one to a quarter to two.': [['And at night?', ['', 'At night we’re closed.'], .7, ['', 'To visitors.']], ['Thanks.', ['', 'You’re welcome. Six. Not later.']]],
  'The Boss is on the second floor. Please knock.': [['What’s the Boss like?', ['', 'Busy. Kind. He sends flowers every year.'], ['', 'To the families.']], ['Can I just go up?', ['', 'You can. You’re expected.'], 1, ['', 'I mean, everybody is.']]],
  'You of all people should know.': [['Is it me?', ['', 'I can neither confirm that nor look at you.']], ['What do you mean by that?', ['', 'Please sign here.']]],
  'Someone calls this desk every night. The log says 03:03. Zero seconds.': [['From which number?', ['', 'This one.']], ['Do you pick up?', ['', 'I’m at home then. Somebody does.'], {k: '303'}], ['A wrong number.', ['', 'Three hundred and sixty-two times.']]],
  'Well. They do come back.': [['Who does?', ['', 'The owners.'], .6, ['', 'For the chargers. What did you think?']], ['Can I see the box?', ['', 'It’s full. We’ve got one place left.']]],
  'Please don’t write in the register after six. It’s kept by somebody else then.': [['By whom?', ['', 'I find it closed in the morning. And wet.']], ['I’ve never done that.', ['', 'It’s your handwriting. I compared.']]],
  'A ghost? We say “a drunk man” to visitors.': [['And to staff?', ['', 'To staff we say “go home”.']], ['So it is a ghost.', ['', 'I said what we say.']]],
  'If you go now, I haven’t seen you today.': [['Then you haven’t.', ['', 'Good luck. I mean, good day.'], {end: 1}], ['What are you not allowed to say?', ['', 'Your name, mostly.'], {end: 1}]],
  // ---- Tuli ----
  'Hi. I’m waiting. For what, I forgot.': [['For the Boss?', ['', 'He sees me through the glass and goes the other way.']], ['How long already?', ['', 'What year is it?'], .5, ['', 'I’m joking. Since ten.']]],
  'I’d do anything for a coffee. The pantry on the first floor has some.': [['It’s free. Go and get one.', ['', 'And lose my seat? People lose seats here.']], ['I’ll think about it.', ['', 'Think with milk.']]],
  'Can you bring me a coffee from the pantry? First floor. Then I’ll tell you something.': [['Sure. Give me a minute.', ['', 'With sugar. And don’t let anybody else touch it.'], {deed: 'coffee', end: 1}], ['Tell me first.', ['', 'No coffee, no story. That’s how it works.']], ['Do I look like a waiter?', ['', 'You look like somebody who’ll need friends tonight.'], {x: 1}]],
  'You came back without spilling it. That’s more than the last one managed.': [['Who was the last one?', ['', 'Somebody nice. They had your chair.']], ['What are you waiting for, really?', ['', `I write about small colleges. Somebody disappears from one every ${Eve.month}. I’m counting.`]]],
  'If they ask you to sit in the middle for a photo, be ill.': [['Why the middle?', ['', 'Look at the frames again. Look at who sits there.'], {k: 'chair'}], ['I hate photos anyway.', ['', 'Good. Hate this one most.']]],
  'I asked for the staff list of last year. They gave me one with a hole in it.': [['A hole?', ['', 'Cut out. With nice, straight edges. Somebody does that every year.']], ['Maybe a mistake.', ['', 'Then it’s a tidy one.']]],
  'Did you come alone today?': [['Yes.', ['', 'Don’t leave alone, then.'], {end: 1}], ['Why?', ['', 'Because everybody else here comes in twos lately. Haven’t you seen?'], {end: 1}]],
  // ---- Mr. Saha ----
  'Shh. Good day.': [['There’s nobody here.', ['', 'Exactly. They’re reading.']], ['Good day. (quietly)', ['', 'Thank you. You’re the first this week.'], {me: 'Good day.'}]],
  'Books come back late here. Some come back wet.': [['Wet? From the rain?', ['', 'We had no rain.']], ['Is there a fine?', ['', 'I don’t know where to send it.']]],
  'If you look for something on circuits, second shelf. If you look for something else, no.': [['And if I look for something old?', ['', 'How old? Last year is already missing.']], ['Second shelf. Thanks.', ['', 'Left to right. Never the other way.']]],
  'I read one page. I won’t read another.': [['What did it say?', ['', '“They were all so kind to me today.”'], 1, ['', 'That was the last entry.']], ['Where is it now?', ['', 'Where it always lies. It doesn’t stay where I put it.']], ['Give it to me.', ['', 'You’ll find it. Everybody it’s meant for does.']]],
  'There’s a gap in the yearbooks. The same gap every year.': [['Which page?', ['', 'The one with the dark glasses.'], {k: 'glasses'}], ['Somebody tore it out?', ['', 'No. It was never printed. The numbers just go on.']]],
  'I used to know them all by name, the ones with the glasses. One a year.': [['Were they blind?', ['', 'Not in January.']], ['Tell me one name.', ['', 'No. They turn round when I say them.']]],
  'The clock over the door stops at three past three. I set it every morning.': [['Get a new one.', ['', 'That is the new one.'], {k: '303'}], ['Why don’t you leave it?', ['', 'Because then it goes on. Backwards.']]],
  'No. Don’t sit down. Go home.': [['You’re the third who says that.', ['', 'Then why are you still counting?'], {end: 1}], ['What’s in that diary?', ['', 'You. A little. Near the end.'], {end: 1, k: 'ritual'}]],
  // ---- The guards ----
  'The night shift just wrapped up. Nothing opens till nine—you can grab your things or come back at daylight.': [
    ['Did anything happen here last night?', ['', 'Quiet as always. Nobody was inside.'], .5, ['', 'Go get some sleep, brother.'], {end: 1}],
    ['Alright, I’ll head back.', ['', 'Smart. Dawn’s coming anyway.'], {end: 1}],
  ],
  'It’s past midnight. What are you doing coming in now?': [
    ['I work here. Just finishing something.', ['', 'At twelve in the night?'], .5, ['', 'Your Startup Centre has been dark since six. Show me your badge, then.'], {r: [
      ['I left my badge inside.', ['', 'Of course you did.'], .6, ['', 'Go on, then. I’m writing your name down.'], {end: 1}],
      ['It’s right here.', ['', 'Hm. All right.'], .5, ['', 'Don’t take the lift to the second floor. Not after twelve.'], {end: 1}],
      ['None of your business.', ['', 'It’s my gate. Remember that when you want back out.'], {x: 1, end: 1}],
    ]}],
    ['Just walking around.', ['', 'Walking around an empty campus at midnight?'], .6, ['', 'You’re either brave or stupid.'], .4, ['', 'Stay on the main road. Don’t go upstairs.'], {end: 1}],
    ['Why are you still awake?', ['', 'Because the last guard who slept at twelve didn’t wake up here.'], .7, ['', 'Now go home before I lock the small gate.'], {k: 'walk', end: 1}],
  ],
  'Everybody left hours ago. What brings you back this late?': [
    ['Is anyone still up?', ['', 'Standing right in front of you, oh and ya don’t go to that bonfire they are weirdos.'], {end: 1}],
    ['Checking the server.', ['', 'You IT people never sleep.'], .5, ['', 'If the lights flicker in the corridor, come straight back out.'], {end: 1}],
    ['Just passing by.', ['', 'Then keep passing. Nothing good stays open after ten.'], {end: 1}],
  ],
  'Back already? Or did you hear something inside?': [
    ['I heard knocking in the corridor.', ['', 'Told you.'], .6, ['', 'Don’t answer any door that knocks from the inside.'], {k: 'walk', end: 1}],
    ['Nothing. Just leaving.', ['', 'Good. Don’t look back until you pass the trees.'], {end: 1}],
    ['Is the gate still open?', ['', 'For now.'], .6, ['', 'Until ten to three. After that it’s not up to me.'], {end: 1}],
  ],
  'ID card? Or did you forget something inside?': [
    ['Is anyone still up?', ['', 'Standing right in front of you, oh and ya don’t go to that bonfire they are weirdos.']],
    ['I’m staff. You saw me this morning.', ['', 'I see a lot of people in the morning.'], .6, ['', 'Not all of them are the same people at night.']],
    ['Just checking the campus.', ['', 'Nobody checks a campus at this hour except me.'], .5, ['', 'Keep your phone light ready.']],
  ],
  'Everybody out by eleven. Look at your phone—what time does it say?': [
    ['I lost track of time.', ['', 'People lose more than time in that building.'], .5, ['', 'Go home.']],
    ['I’ll only be five minutes.', ['', 'That’s what the last one said at twelve.'], .7, ['', 'I found his shoes at four.'], {k: 'four'}],
  ],
  'You’re walking very quietly for someone who works here.': [
    ['I didn’t want to wake anyone.', ['', 'Nobody sleeps here.'], .5, ['', 'And the ones who don’t sleep already heard you at the gate.']],
    ['Just tired.', ['', 'Then go home and sleep. Not here.']],
  ],
  'I’m not opening the gate if it locks itself.': [
    ['Locks itself?', ['', 'Chains and all.'], .6, ['', 'I don’t even keep a key for that chain.'], {k: '303'}],
    ['I’ll be out before then.', ['', 'Make sure you are.']],
  ],
  'Good day. Go in, go in.': [['Busy day?', ['', 'Many in. Many will stay long today.']], ['Is the gate always open?', ['', 'By day. At night it does what it wants.']]],
  'Everybody out by eleven. That’s the rule.': [['And whoever isn’t?', ['', 'I lock up at eleven. I don’t look back.']], ['Who made the rule?', ['', 'Somebody who had stayed.']]],
  'The big gate stays shut. The small one is for people.': [['And the big one?', ['', 'For the bus. For flowers, once a year.']], ['Makes sense.', ['', 'It does until you hear it move.']]],
  'That road goes to town. Eight kilometres of trees.': [['I’d like to walk it.', ['', 'You can. You’ll be back sooner than you think.']], ['No houses?', ['', 'Trees. And one man who says he’s going home.']]],
  'It hasn’t matched since the monsoon.': [['Too many or too few?', ['', 'One too many comes out.']], ['Count me.', ['', 'I have. Twice today. You came in twice.']]],
  'I’ve seen it. From here. I don’t go nearer than here.': [['What did it look like?', ['', 'Like somebody who has all the time in the world.']], ['Why don’t you stop it?', ['', 'I’m paid for the gate.']], ['You were asleep.', ['', 'I haven’t slept since.'], {x: 1}]],
  'Don’t walk that road alone at night. If you hear steps, they’re yours. Keep telling yourself that.': [['And if I stop?', ['', 'Then listen how long they take to stop, too.']], ['I’ll take the bus.', ['', 'Good. Sit in front.']]],
  'They run out, and then they stop there, where you stand. “My charger.” And they turn round.': [['Did you warn them?', ['', 'I opened the gate as wide as it goes. What more can I do?']], ['I won’t turn round.', ['', 'That’s what they say when they stand there.']]],
  'It’s open. Look, it’s open right now.': [['I’m not going anywhere.', ['', 'No.'], .8, ['', 'No, I don’t suppose you are.'], {end: 1}], ['Should I run?', ['', 'I only watch the gate.'], {end: 1}]],
  'Hostel ID card?': [['I don’t have one.', ['', 'Then that was it.'], {end: 1}], ['I left it in my room.', ['', 'Which room?'], {r: [['Three.', ['', 'Three has been asleep since yesterday.'], {end: 1}], ['Seven.', ['', 'There are six.'], 1, ['', 'Who told you seven?'], {end: 1}], ['The one at the end.', ['', 'Go away. Now.'], {end: 1}]]}], ['What are you guarding in there?', ['', 'Sleep.'], {end: 1}]],
  'No card, no entry.': [['Can’t you make an exception?', ['', 'I made one last year.'], .8, ['', 'Never again.']], ['Who’s in there?', ['', 'Students. Mostly.']]],
  'You don’t live here. I know every face.': [['Do you know mine?', ['', 'Yes.'], 1, ['', 'You don’t live here.']], ['I’m new.', ['', `Nobody is new in ${Eve.month}.`]]],
  'Before the exams.': [['The exams are in May.', ['', 'Then they’re very early.']], ['It sounds like singing.', ['', 'They learn better that way.'], {k: 'ritual'}]],
  'Never mind. Card?': [['Which picture?', ['', 'A big one. On a board.'], .8, ['', 'With exam results. Go.']], ['No card.', ['', 'Then I haven’t seen you. And you haven’t seen me.']]],
  'I’m being kind. Go.': [['Kind would be telling me.', ['', 'I’ve got a room here. And a wife. Go.'], {end: 1}], ['Thank you, then.', ['', 'Don’t thank me. Please, not that.'], {end: 1}]],
  // ---- The sweeper, the officers, the teacher ----
  'Mind the wet floor.': [['Sorry!', ['', 'It dries. Everything dries.']], ['It’s always wet here.', ['', 'Yes. And I only mop on Mondays.']]],
  'Leaves. Every day the same leaves.': [['The same ones?', ['', 'I’ve marked one. It comes back.']], ['Do you need help?', ['', 'You? You should be saving your strength.']]],
  'Every morning there are footprints on the second floor. Bare ones. I wipe them. They only go in.': [['Go in where?', ['', 'Into the wall by the frames.']], ['Somebody’s feet are cold, then.', ['', 'They’re small. And they’re wet. And you’re laughing.'], {x: 1}], ['Show me.', ['', 'Come before six, then. But come from outside. Don’t have been here.']]],
  'I start at six. The ashes are still warm then.': [['Which ashes?', ['', 'By the platform. Flowers and ashes. Once a year. I get a sari for it.'], {k: 'ritual'}], ['From the hostel fire?', ['', 'That’s outside, child.']]],
  'I found a tooth-white button, eleven chargers and one shoe. The shoe was mine.': [['Eleven chargers?', ['', 'One a year. They look alike. You’d know yours, wouldn’t you?'], {k: 'charger'}], ['And the button?', ['', 'From a jacket like that one.']]],
  'Poor child.': [['Why poor?', ['', 'I talk too much. I sweep, and I talk.'], {end: 1}], ['Stop looking at me like that.', ['', 'I’m only remembering it.'], {end: 1}]],
  'Yes?': [['Am I disturbing you?', ['', 'A little. It’s nice, actually.']], ['Nothing. Sorry.', ['', 'Fine. That form is quick.']]],
  'There’s a form for that. There’s a form for the form.': [['Can I have both?', ['', 'In April.']], ['And who reads them?', ['', 'You’re the first to ask. I’ll need a form for that.']]],
  'I’m on the list for the 4 o’clock meeting. I’ve asked for a transfer.': [['A meeting at four in the morning?', ['', 'Bring nothing, it says. Wear something bright.'], {k: 'ritual'}], ['Did you get it?', ['', `They said: after the ${Eve.day}.`]]],
  'I signed something years ago. I’ve never been ill since.': [['What did you sign?', ['', 'It was a long page. There was a name on it that wasn’t mine.']], ['Lucky you.', ['', 'Yes. Somebody wasn’t.']]],
  'I mean… good luck with the app.': [['What vote?', ['', 'Hands up, hands down. It was very quick.'], {end: 1}], ['What was your vote?', ['', 'Everybody’s hand was up.'], {end: 1}]],
  'The empty seat? Somebody left the course.': [['When?', ['', `Every ${Eve.month}.`]], ['Who was it?', ['', 'Page twelve, everybody. Page twelve.']]],
  'I mark thirty present. I count thirty-one.': [['Who’s the extra one?', ['', 'The one who doesn’t cast a shadow on the desk. I don’t look there.']], ['Count again.', ['', 'I do it out loud. Somebody counts along.']]],
  'Please go home. Today, if you can.': [['Why does everybody say that?', ['', 'Because we’re not all bad.'], {end: 1}], ['I can’t. The app isn’t finished.', ['', 'It’ll be finished. That’s the terrible part.'], {end: 1}]],
  // ---- Anybody else ----
  'Hello. Looking for someone?': [['Yes. Somebody who tells me what’s going on.', ['', 'Then you want another building.']], ['No, just walking.', ['', 'Nice day for it. Isn’t it.']]],
  'I’m only here for the printer.': [['It works again.', ['', 'That’s what worries me.']], ['What are you printing?', ['', 'Invitations.'], .8, ['', 'Birthday. My aunt’s.']]],
  'It’s a drunk man. Everybody knows it’s a drunk man. We agreed on that.': [['Agreed?', ['', 'I mean, we all think so. Separately.']], ['When did you agree?', ['', `On the ${Eve.day}.`], .5, ['', 'Last one.']], ['Then why are you whispering?', ['', 'Was I whispering?']]],
  'I never stay after six. Neither should you.': [['What happens after six?', ['', 'I don’t know. That’s how I want it.']], ['I often stay late.', ['', 'I know. I mean, I’ve heard.']]],
  'Is that your charger on the desk? Pack it. Pack it now, or you’ll forget.': [['I won’t forget it.', ['', 'You’re exactly the kind who does.']], ['Why does everybody care?', ['', 'Do we? I don’t. It’s a charger.']]],
  'I hear the lift at night. I live eight kilometres away.': [['That’s impossible.', ['', 'Thank you. Could you tell the lift?']], ['Which floor does it stop on?', ['', 'The second. Then somebody gets in.']]],
  'Don’t buy dark glasses. Just… don’t.': [['I wasn’t going to.', ['', 'Good. Don’t let anybody give you some, either.']], ['Why not?', ['', 'You have nice eyes. That’s all.'], 1, ['', 'Sorry. That came out wrong.']]],
  'Somebody has moved my chair again. Always a little nearer to the wall.': [['Move it back.', ['', 'I do. Then I hear it.']], ['Maybe the cleaner?', ['', 'She’s afraid of the chair, too.']]],
  'We were all in the photo. Except… no. Forget it.': [['Except whom?', ['', 'The photographer. Obviously.']], ['Except me?', ['', '…'], 1, ['', 'Is that the time?'], {end: 1}]],
  'I found my own handwriting on a note. “Don’t answer it.” Answer what?': [['The phone?', ['', 'It hasn’t rung.'], .9, ['', 'Do you hear that?']], ['Maybe a joke.', ['', 'I’m not that funny. Ask anybody.']]],
  'Do you have family here?': [['Yes.', ['', 'Call them. Today. Just to talk.'], {end: 1}], ['Why do you ask?', ['', 'They always ask us that. On the form.'], {end: 1}], ['No.', ['', 'Yes. That’s what it said.'], {end: 1}]],
  'Leave the campus.': [['Why?', ['', 'I didn’t say anything. You didn’t hear anything.'], {end: 1}], ['Who’s listening?', ['', 'Everybody who isn’t talking.'], {end: 1}]],
  'What? I… I don’t know what you mean.': [['Yes, you do.', ['', 'Please. I have children.'], {end: 1}], ['Never mind.', ['', 'Thank you.'], 1, ['', 'I’m sorry.'], {end: 1}]],
  // ---- When they stop and ask ----
  'Why are you following me?': [['I’m not. We go the same way.', ['', 'Then go first.'], {end: 1}], ['You look like you know something.', ['', 'I know that I’m late.'], {end: 1}], ['Because I can.', ['', 'I’ll tell the guard.'], {x: 1, end: 1}]],
  'Yes? Do you want something?': [['Where are you going?', ['', 'To work. Like yesterday. Like tomorrow, I hope.'], {end: 1}], ['No. Sorry.', ['', 'All right.'], {end: 1}]],
  'Is there something on my back?': [['Yes. A spider.', ['', 'Where? Where?!'], .8, ['', 'That’s not funny.'], {end: 1}], ['No, nothing.', ['', 'Then what are you looking at?'], {end: 1}]],
  'Stop following me, please.': [['Sorry.', ['', 'It’s all right. Everybody is a bit tense this week.'], {end: 1}], ['What are you hiding?', ['', 'Nothing. That’s what I’ve been told to say.'], {end: 1}]],
  // ---- The man on the road (loop.js) ----
  'There’s nothing that way.': [['There’s the main road.', ['', 'That’s what I said, too.'], .4, ['', 'Go back, or go on. It’s the same.'], {end: 1}], ['Who are you?', ['', 'Somebody on his way home.'], .8, ['', 'It’s not far. It’s never far.'], {end: 1}], ['Out of my way.', ['', 'I’m not in it. Go on. I’ll be here.'], {end: 1}]],
  'There you are again.': [['I went straight on.', ['', 'I know. I did, too.'], .6, ['', 'Don’t still be walking when it gets late. I was.'], {end: 1}], ['You walked round me.', ['', 'I haven’t moved. Have you?'], {end: 1}], ['How do I get out of here?', ['', 'By not coming back for anything.'], {k: 'charger', end: 1}]],
  'Is somebody there?': [['It’s me. We talked. Just now.', ['', 'Just now.'], .8, ['', 'What year is it?'], {end: 1}], ['What happened to your eyes?', ['', 'Nothing. It’s dark, that’s all.'], 1, ['', 'Isn’t it dark?'], {end: 1}], ['(Say nothing)', 1.4, ['', 'You’re wearing the jacket. I can hear it.'], {me: '', end: 1}]],
  'We are in a meeting. Close the door, please.': [['Sorry. I’ll close it.', ['', 'From the outside.'], {end: 1}], ['What’s the meeting about?', ['', 'The budget.'], ['Officer', 'Is that what we call it?'], ['Boss', 'The budget.'], {end: 1}], ['Is it about me?', 1.2, ['Officer', 'Well. That was quick.'], ['Boss', 'Close the door.'], {end: 1}]],
  // ---- After 6:30 PM & badminton court ----
  'Hey, why are you still here? Office closed at six.': [
    ['Left my charger inside.', ['', 'Again? Grab it fast before they latch the grill.'], {k: 'charger', end: 1}],
    ['Just watching for five minutes.', ['', 'Fair enough. Better than sitting in that room alone.'], {end: 1}],
    ['Missed the six o’clock bus.', ['', 'Don’t walk that road alone in the dark, seriously.'], {end: 1}],
    ['Thought I’d play one round.', ['', 'Nice — wait on the side, winner stays on.'], {deed: 'badmQueue', end: 1}],
  ],
  'Wait — you didn’t go home? The bus left half an hour ago.': [
    ['I’ll manage.', ['', 'Don’t walk that road alone after dark.'], {end: 1}],
    ['Just relaxing here a bit.', ['', 'Fair enough — grab a turn if you want.'], {deed: 'badmQueue', end: 1}],
    ['Got held up inside.', ['', 'Most people run out right at six.'], {end: 1}],
  ],
  'Still on campus? Didn’t your work finish?': [
    ['Almost done.', ['', 'Don’t stay too late, the main gate closes eventually.'], {end: 1}],
    ['Left my charger on my desk.', ['', 'Go get it before the grill locks up.'], {k: 'charger', end: 1}],
    ['Just taking a break.', ['', 'Watch a game then, it beats staring at a screen.'], {end: 1}],
  ],
  'Bro, it’s past six-thirty. Won’t you go home?': [
    ['Waiting for my turn.', ['', 'Alright, stand by the side — you’re after this guy.'], {deed: 'badmQueue', end: 1}],
    ['Had a bug to fix.', ['', 'Classic. Even Pintu packed up before six.'], {end: 1}],
    ['Going in a minute.', ['', 'Take the main gate, the side grill’s probably shut by now.'], {end: 1}],
  ],
  'You’re still here? Everyone from the Admin block left ages ago.': [
    ['Just winding down.', ['', 'Alright, just don’t be the last one left in there.'], {end: 1}],
    ['Forgot something inside.', ['', 'Take it and head straight out.'], {k: 'charger', end: 1}],
    ['Waiting for next game.', ['', 'Stick around on the side, you’re in next.'], {deed: 'badmQueue', end: 1}],
  ],
  'Hey, why not come at midnight instead?': [
    ['Don’t tempt me.', ['', 'Haha, relax. Nobody actually comes here at midnight.'], {end: 1}],
    ['Maybe I will.', ['', 'Good luck with the guard. And whatever’s on the second floor.'], {k: 'walk', end: 1}],
    ['I’m heading out soon.', ['', 'Good call. Before the road gets pitch black.'], {end: 1}],
  ],
  'Still here? Even the staff don’t stay past six-thirty.': [
    ['Just catching my breath.', ['', 'Catch it outside the gate, seriously.'], {end: 1}],
    ['Is something wrong after six?', ['', 'Nothing. It’s just quieter than it should be.'], {end: 1}],
    ['I’ll leave soon.', ['', 'Good. Don’t stay till the lights go out.'], {end: 1}],
  ],
  'Hey, why not come at midnight instead? Half the lights are out by then anyway.': [
    ['I was joking.', ['', '…You’re not actually planning to, right?'], {end: 1}],
    ['What happens when they go out?', ['', 'Nothing good. Ask the guard, not me.'], {k: 'walk', end: 1}],
    ['No thanks.', ['', 'Smart.'], {end: 1}],
  ],
  'You’re staying late again? Don’t forget your charger this time.': [
    ['Good catch.', ['', 'Every time, man. Pack it first.'], {k: 'charger', end: 1}],
    ['It’s in my bag.', ['', 'Check again before you leave the gate.'], {k: 'charger', end: 1}],
    ['I’ll come back if I do.', ['', 'No. Just buy a new one.'], {k: 'charger', end: 1}],
  ],
  'Hey, I’m playing right now — don’t disturb!': [
    ['Sorry, carry on.', ['', 'All good — grab the next rotation.'], {end: 1}],
    ['Who’s winning?', ['', 'Me, if you stop standing in my line of sight!'], {end: 1}],
    ['Give me next game.', ['', 'Wait on the sideline, you’re up after this.'], {deed: 'badmQueue', end: 1}],
  ],
  'Hold on, mid-rally! Talk to the guys waiting on the side.': [
    ['Sorry, carry on.', ['', 'Thanks — winner stays on.'], {end: 1}],
    ['Give me next game.', ['', 'Tell the guy on the side, I’ll call you in.'], {deed: 'badmQueue', end: 1}],
  ],
  'Not now, 18–19! Ask me after this point.': [
    ['Oh, sorry — match point!', ['', 'Shh! Watch the serve!'], {end: 1}],
    ['Put me in next.', ['', 'After this game — wait on the side.'], {deed: 'badmQueue', end: 1}],
  ],
  'Watch out, shuttle’s coming — wait till this game finishes!': [
    ['Stepping back!', ['', 'Good, stay clear of the line.'], {end: 1}],
    ['Count me in for next.', ['', 'You got it, stand on the side.'], {deed: 'badmQueue', end: 1}],
  ],
  'Hey, want next game?': [
    ['Yeah, put me in next.', ['', 'Cool, wait on the side — you’re up after this point.'], {deed: 'badmQueue', end: 1}],
    ['Just watching for now.', ['', 'No rush, jump in whenever you feel like it.'], {end: 1}],
  ],
  'Come, one round before it gets too dark.': [
    ['Alright, put me in.', ['', 'Stand by the side — next rotation is yours.'], {deed: 'badmQueue', end: 1}],
    ['Maybe another time.', ['', 'Your loss — it’s getting cooler now.'], {end: 1}],
  ],
  'Nice throw — want next game?': [
    ['Yeah, put me in next.', ['', 'Awesome — wait on the side, next point’s almost done.'], {deed: 'badmQueue', end: 1}],
    ['Just watching for now.', ['', 'Fair enough. Thanks for the shuttle!'], {end: 1}],
  ],
  'Your turn! Step in — take my racket when you’re ready.': [
    ['Let’s play!', ['', 'Alright, take the east side — good luck!'], {deed: 'badmPlay', end: 1}],
    ['Give me a minute, warming up.', ['', 'Take your time — we’ll hold this side for you.'], {end: 1}],
    ['Actually I’ll just watch this one.', ['', 'No worries, next guy in!'], {end: 1}],
  ],
  'Alright, game’s over — you’re up next!': [
    ['Let’s play!', ['', 'Nice, step onto the east side!'], {deed: 'badmPlay', end: 1}],
    ['Give me a minute, warming up.', ['', 'Alright, call when you’re ready.'], {end: 1}],
    ['Actually I’ll just watch this one.', ['', 'Cool, we’ll keep the rotation going.'], {end: 1}],
  ],
  'Hey, we need one more — want to play badminton?': [
    ['Sure, I’m in.', ['', 'Awesome — step onto the east side!'], {deed: 'badmPlay', end: 1}],
    ['Maybe later.', ['', 'No worries, catch you after.'], {end: 1}],
  ],
  'Come, one quick game?': [
    ['Sure, I’m in.', ['', 'Come on then, grab a racket!'], {deed: 'badmPlay', end: 1}],
    ['Maybe later.', ['', 'Alright, call out if you change your mind.'], {end: 1}],
  ],
  'Short one player here — want to play a round?': [
    ['Sure, I’m in.', ['', 'Great, we’ll start with your serve!'], {deed: 'badmPlay', end: 1}],
    ['Maybe later.', ['', 'Fine, we’ll grab someone from the side.'], {end: 1}],
  ],
  'Hey bro, want to play one round? Come come, let’s play!': [
    ['Haan, let’s play!', ['Pintu', 'Haan haan, come! Let’s play one round.'], {deed: 'badmPlayPintu', end: 1}],
    ['Maybe later, Pintu.', ['Pintu', 'Okay okay, no problem. I am watching only.'], {end: 1}],
  ],
  'Hey, are you playing fine? Want me to grab it for you?': [
    ['Yeah, here — take it.', ['', 'Alright, watch and learn!'], {deed: 'badmHandover', end: 1}],
    ['No, I got this!', ['', 'Alright, show us then — don’t miss the next one!'], {end: 1}],
    ['Just warming up, relax.', ['', 'You’ve been warming up for four points, bro.'], {end: 1}],
  ],
  'Bro, rough set — give me the racket, you can watch and learn.': [
    ['Yeah, here — take it.', ['', 'Cool, stand back and watch how it’s done.'], {deed: 'badmHandover', end: 1}],
    ['No, I got this!', ['', 'Okay, let’s see a comeback then!'], {end: 1}],
    ['Just warming up, relax.', ['', 'Sure, sure — keep telling yourself that!'], {end: 1}],
  ],
  'Want to tag out for a bit? I can take this side.': [
    ['Yeah, here — take it.', ['', 'Got it — take a breather!'], {deed: 'badmHandover', end: 1}],
    ['No, I got this!', ['', 'Alright, stay sharp!'], {end: 1}],
    ['Just warming up, relax.', ['', 'Good, because we need points now!'], {end: 1}],
  ],
  'Should I step in? We’re getting cooked here, haha.': [
    ['Yeah, here — take it.', ['', 'Leave it to me, haha!'], {deed: 'badmHandover', end: 1}],
    ['No, I got this!', ['', 'Prove it next serve!'], {end: 1}],
    ['Just warming up, relax.', ['', 'Bro, this set is almost over!'], {end: 1}],
  ],
  'We’re heading back to the hostel. You’re really staying here alone?': [
    ['Heading straight to the main gate.', ['', 'Good. Walk fast.'], {end: 1}],
    ['Just five more minutes.', ['', 'Don’t make it ten. Nobody’s left after this.'], {end: 1}],
  ],
  'Packing up before ten — don’t stay out by that wall.': [
    ['Heading straight to the main gate.', ['', 'See you tomorrow then.'], {end: 1}],
    ['Just five more minutes.', ['', 'Suit yourself. We’re locking up our room.'], {end: 1}],
  ],
  // ---- Bonfire stories & phone watchers ----
  'Nobody went to get it. Two seconds later, it floated right back over.': [
    ['Probably the wind.', ['', 'Wind doesn’t lob a shuttle straight over a net.'], {end: 1}],
    ['Are you sure nobody was there?', ['', 'That corner lamp’s dead. It was pitch black.'], {k: 'walk', end: 1}],
    ['Good reason to stop by ten.', ['', 'Exactly. We leave on time now.'], {end: 1}],
  ],
  'Doors opened, nobody inside, nobody in the corridor.': [
    ['Faulty button panel.', ['', 'Every single night at the exact same minute?'], {k: '303', end: 1}],
    ['I take the stairs anyway.', ['', 'Smart choice.'], {end: 1}],
  ],
  'Dipu’s old card says Room 7. Nobody counts the last door without a number.': [
    ['What’s behind it?', ['', 'Nobody asks. Don’t go looking if you visit the hostel.'], {k: 'ritual', end: 1}],
    ['Maybe just a storeroom.', ['', 'A storeroom doesn’t stay lit at 3 AM.'], {end: 1}],
  ],
  'He told us never to wave back.': [
    ['Has anyone ever waved back?', ['', 'Not that they admitted. Guard quit asking questions after that.'], {k: 'walk', end: 1}],
    ['Good advice.', ['', 'Yeah. Keep your head down if you pass at night.'], {end: 1}],
  ],
  'One senior swore he saw someone in white standing completely still near the Admin gate. Didn’t move, didn’t blink.': [
    ['At 3 AM? Who’d even be there?', ['', 'That’s the point. Don’t go checking at that hour.'], {k: '303', end: 1}],
    ['Sounds like a prank.', ['', 'Sure, bro. You go stand there at 3 and tell me tomorrow.'], {end: 1}],
  ],
  'Not a drunk guy, not a prank. Just don’t be on campus at that hour.': [
    ['Did you actually see it?', ['', 'No thanks. Guard’s face was enough for me.'], {k: 'walk', end: 1}],
    ['I’ll leave before midnight.', ['', 'Good. Go home, sleep, forget about this place till morning.'], {end: 1}],
  ],
  'They turned back from the lobby in ten seconds. Said some pale figure was just standing there watching them.': [
    ['Could’ve been the guard.', ['', 'Guard doesn’t stand in the dark facing nobody at 3 AM.'], {k: '303', end: 1}],
    ['Okay, definitely not coming at three.', ['', 'Smart. Leave it alone.'], {end: 1}],
  ],
  'Some senior uploaded a blurry clip of the second-floor corridor at 3 AM. Probably fake… still creepy though.': [
    ['Show me the clip.', ['', 'Hold on, buffering… yeah, campus Wi-Fi’s dead again. You can just hear footsteps, though.'], {k: 'walk', end: 1}],
    ['Put the phone down and warm up.', ['', 'Haha, fair. My battery’s almost dead anyway.'], {k: 'phone', end: 1}],
    ['Check your battery.', ['', 'Eleven percent. I’m grabbing my charger as soon as we head back.'], {k: 'charger', end: 1}],
  ],
  'Just scrolling reels — wait, let me pause it. Too cold to stay in the room.': [
    ['Anything good?', ['', 'Mostly memes and cricket clips. Want to sit by the fire?'], {end: 1}],
    ['Better than listening to ghost stories.', ['', 'Exactly! They start talking about 3:03 every single night.'], {end: 1}],
  ],
  'Cricket highlights from last night. Pintu kept talking about that last over all day.': [
    ['Classic Pintu.', ['', 'Right? He walked off a badminton game in two minutes just to talk cricket.'], {end: 1}],
    ['Who won?', ['', 'Still watching the last over — no spoilers!'], {end: 1}],
  ],
  'Honestly just staring at my phone so I don’t have to listen to Dipu’s ghost stories.': [
    ['Are they that bad?', ['', 'Every night it’s a new story about the second floor or that dark pole.'], {end: 1}],
    ['Fair enough.', ['', 'Pass me some firewood if it dies out, though.'], {end: 1}],
  ],
  'Dipu was bragging about his jump smash all evening, then hit the tall volleyball pole twice in a row.': [
    ['Sounds like Dipu.', ['', 'He’ll swear the pole moved, just wait.'], {end: 1}],
    ['To be fair, that pole is weirdly placed.', ['', 'Don’t defend him or he’ll play till midnight.'], {end: 1}],
  ],
  'Pintu agreed to play one round of badminton, finished the point, and ran straight off talking about cricket.': [
    ['He loves cricket.', ['', 'He was holding his phone like a bat before the round even ended.'], {end: 1}],
    ['At least he showed up.', ['', 'True, more than I can say for the guys hiding in their rooms.'], {end: 1}],
  ],
  'Nobody took the money.': [
    ['Wait, who offered five hundred?', ['', 'The seniors last semester. They stopped joking about it after winter.'], {k: 'four', end: 1}],
    ['I’d definitely skip that.', ['', 'Yeah, sleep beats five hundred rupees.'], {end: 1}],
  ],
  'Uploaded one small thing last night… if you get time, just see once.': [
    ['Sure, where did you post it?', ['', 'Xoutube and Xocial both. Nothing big, just timepass.'], {end: 1}],
    ['Okay, I’ll check after work.', ['', 'Thank you yaar! Tell me honestly how it is.'], {end: 1}],
  ],
  'Sometimes after work I just switch on the mic and sing for half an hour. Mind becomes fresh.': [
    ['That’s a nice hobby.', ['', 'True na? Full day sitting in front of PC gets tiring.'], {end: 1}],
    ['Do you perform outside too?', ['', 'Sometimes small local programmes. Fun only.'], {end: 1}],
  ],
  'Upstairs hall is so quiet in the afternoon na… voice sounds very nice there.': [
    ['No one stops you?', ['', 'Only five minutes I take. Nobody notices… I hope!'], {end: 1}],
    ['Must feel relaxing.', ['', 'Very relaxing. Best break of the day.'], {end: 1}],
  ],
  'Just came down for five minutes. Sitting inside all day makes the head heavy.': [
    ['True, take a break.', ['', 'Yeah, little fresh mind, then back to files.'], {end: 1}],
  ],
};
/** For whatever has no answers of its own. */
const AnswersAny = {
  hi: [],
  ask: [['Good to know.', ['', 'Is it?']], ['Right. Thanks.', ['', 'Mm. You’re welcome.']], ['Really?', ['', 'Would I make that up?']], ['That’s your whole job?', ['', 'Some of us have one.'], {x: 1}]],
  dark: [['I believe you.', ['', 'Don’t say it so loud.']], ['You’re making that up.', ['', 'I wish I were.']], ['Have you told anybody?', ['', 'I’ve just told you. That was a mistake.']], ['Are you scared?', ['', 'I’m at work. It’s the same thing.']], ['Since when?', ['', 'Since before you. And before the one before you.']], ['What nonsense.', ['', 'Then stay till three.'], {x: 1}]],
  taunt: [['Just kidding.', ['', 'Very funny.']], ['Sorry. Bad day.', ['', 'It happens. We all sleep badly this week.']], ['I meant it.', ['', 'Then we’re done here.'], {x: 1, end: 1}]],
  work: [['Sorry about before.', ['', 'All right.'], .5, ['', 'Forget it. It’s not a good week to be angry with you.'], {deed: 'sorry'}], ['Come on. Don’t be like that.', ['', 'I’m working.']]],
  /** What one can ask about once one has heard of it. */
  about: {walk: 'What walks up there at night?', charger: 'What’s with all the chargers?', 303: 'What happens at 3:03?', chair: 'Who is the empty chair for?', phone: 'Why doesn’t it like phones?', four: 'What’s at four o’clock?', glasses: 'Why the dark glasses?', ritual: 'What kind of ritual?'},
  /** And they know nothing about it, or say so. */
  none: [[['', 'No idea.'], .8, ['', 'Who told you about that?']], [['', 'You’d better ask somebody else.']], [['', 'I haven’t heard that word today. Neither have you.']], [['', 'Not here.']]],
  leave: ['I have to go.', 'See you.', 'Never mind.', 'Bye.'], more: 'Something else.',
};
