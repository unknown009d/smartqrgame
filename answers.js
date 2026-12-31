'use strict';
// What the player can answer, by the last thing that was said to them (word for word as in talk.js). Each answer: what the player says, then what comes
// back, as in talk.js ('' is whoever they are talking to; a number is a pause). At the end there may be {r: further answers, k: something to know,
// x: 1, it was rude, end: 1, that was the end of it, deed: something happens (Folk.DEEDS), me: what the player says if it isn't what stands on the wheel}.
const Answers = {
  // ---- The Boss ----
  'Yes, yes. You need something?': [
    ['No sir. Sorry, wrong room.', ['', 'It’s okay. Close the door softly.'], {end: 1}],
    ['I work here, sir. On the app.', ['', 'Yes, yes. I know who you are.'], 1, ['Assistant', 'Everybody knows him, sir.'], {r: [['Everybody, sir?', ['Assistant', 'From the meetings.'], ['Boss', 'From your good work. What else?']], ['Thank you, sir.', ['', 'Keep it up. Only few days more.'], .6, ['', 'For the holidays, I mean.']]]}],
    ['Sir, who are the people in the photos?', ['', 'Our staff. Every year we take one group photo.'], .7, ['', 'This year you’ll also be there. In the front, in the middle.'], {k: 'chair'}],
    [`I need a day off. The ${Eve.eve}.`, ['', 'No.'], 1, ['', 'I mean, that day is very important. You must be here.'], ['Assistant', 'He must be here.']],
  ],
  'You again. What happened now?': [
    ['Nothing, sir. I was going only.', ['', 'Good, good.'], {end: 1}], ['Sir, why is everybody whispering?', ['', 'Who is whispering?'], .8, ['', 'Write that down. Slowly.'], ['Assistant', 'Already, sir.']], ['You need something, sir?', ['', '…'], 1.1, ['', 'Not yet.']], ['What’s on your laptop, sir?', ['', 'A list of names.'], ['Assistant', 'The budget, sir.'], ['Boss', 'Yes. The budget.']],
  ],
  'Ah, the app. Very good, very good. Continue.': [['Did you try it, sir?', ['', 'I tried. I was in my chair, and it told me to turn left.']], ['Sir, who will run it after us?', ['', 'After you? Don’t worry. Next year another boy will come.']], ['That’s all, sir?', ['', 'What more? You want a certificate?'], {x: 1}]],
  'Whatever it is, please give it to my assistant.': [['Sir, it’s about my contract.', ['Assistant', `It runs until the ${Eve.day}.`], ['Me', 'Not one year more?'], ['Boss', 'We’ll see that later. Next.']], ['It’s nothing, sir.', ['', 'Then give the nothing to my assistant.']]],
  'Out. Now.': [['Okay, okay. I’m going.', ['', 'Yes. Go.'], {end: 1}], ['Who will sit on it?', ['', 'Somebody will sit. You’ll see it from very close.'], {end: 1}], ['First tell me, sir.', ['', 'You’ll know at four.'], .5, ['Assistant', 'Sir!'], {k: 'four', x: 1, end: 1}]],
  'Please go now. I’m working.': [['Sorry.', ['', 'Yes. I’m also sorry.'], {end: 1}], ['Why is one person always in dark glasses?', ['', 'The camera flash was too strong.'], ['Assistant', 'Every year, sir?'], .5, ['Boss', 'Yes. Every year.'], {k: 'glasses'}], ['Sir, you’re sweating.', ['', 'It’s hot in here.'], ['Assistant', 'AC is on nineteen, sir.']]],
  'Sir.': [['What is this ritual?', ['', 'Small one. Some flowers, some singing.'], .8, ['', 'You like flowers?'], {k: 'ritual', r: [['Yes, sir.', ['', 'Good. There will be a lot.']], ['Not much, sir.', ['', 'No problem. You won’t be seeing them.']]]}], ['At four in the morning, sir?', ['', 'That time nobody disturbs.']], ['Can I also come?', ['', '…'], 1.4, ['Assistant', 'He’s asking if he can come, sir.'], {end: 1}]],
  'Please go now.': [['What did I do, sir?', ['', 'Nothing. You didn’t do anything. That’s the problem.'], {end: 1}], ['I’m going, sir.', ['', 'While it’s day. Promise me.'], {end: 1}]],
  'Still here? My car is coming. You also go home now.': [
    ['Just finishing, sir.', ['', 'Finish fast. The gate closes at eleven.'], {end: 1}],
    ['Nice car, sir.', ['', 'It’s the government’s car. Only the scratches are mine.'], {end: 1}],
    ['Sir, can you drop me till the gate?', ['', 'The gate is there only. Walk with the others.'], {end: 1}],
  ],
  'Good work today. But don’t sit after six.': [
    ['Thank you, sir. I’m leaving now.', ['', 'Good. Come fresh tomorrow.'], {end: 1}],
    ['Sir, I forgot my charger inside.', ['', 'Then take it now. Not after dark.'], {k: 'charger', end: 1}],
  ],
  'Waiting for the bus? Don’t miss it today.': [
    ['I’ll get it, sir.', ['', 'Good. Don’t go walking on that road alone.'], {end: 1}],
    ['I’ll stay a little more, sir.', ['', 'No. Go home, I’m telling you.'], {end: 1}],
  ],
  '…Just remember. The day is yours. The night is ours.': [
    ['What night?', ['', 'You’ll come to know. Very soon.'], {deed: 'bossKickFinal'}],
    ['Whose night, sir?', ['', 'Ask the people in the photos.'], {deed: 'bossKickFinal'}],
    ['Are you threatening me?', ['', 'No. Just reminding you.'], {deed: 'bossKickFinal'}],
  ],
  // ---- Students outside and in the Library ----
  'Oh, hi. Are you the one with the app?': [['That’s me.', ['', 'It said good morning to me. At four in the afternoon.']], ['Did it help you?', ['', 'It found me the toilet. Best app, bro.']]],
  'My phone keeps saying turn right. Since the gate only.': [['So you’ve gone round four times.', ['', 'Five. I thought it’s a shortcut.']], ['Scan a code on the floor.', ['', 'Oh, that’s a code? I thought somebody’s sticker came off.']]],
  'If the bus comes, please ask the driver to wait. Two minutes only.': [['Which bus?', ['', 'The one that always leaves when I reach.']], ['Okay, I’ll tell him.', ['', 'Thank you! He never listens to me.']]],
  'Exam on Tuesday. Which subject, I don’t know.': [['Then read everything.', ['', 'That’s what I’m scared of.']], ['Ask your friends.', ['', 'I asked. Now they’re also scared.']]],
  'I read this page four times. Nothing is going inside.': [['What’s it about?', ['', 'Memory, I think. I forgot.']], ['Try the next page.', ['', 'Same thing is there, in a table.']]],
  'I think I heard that name today only.': [['Whose name?', ['', 'I have to check again.'], .8, ['', 'No. I don’t want to check again.']], ['Show me the card.', ['', 'I kept it back. It was warm, bro.']]],
  'We’re one less in class since last winter. Sir still counts the old number.': [['Who’s missing?', ['', 'That’s the thing. We checked the register. That roll number is blank.']], ['Did you ask Sir?', ['', 'He said “all present”. And he was looking at the empty bench.']]],
  // Joy, Mampi and Bikram, together and alone, and Dipu and Rana: in more.js, with reply(…)
  'Library closed at six.': [['But you’re still here, sir.', ['', 'I’m always here. Somebody has to sit.']], ['I just want to see one book.', ['', 'In the dark? Come tomorrow. In the light.']]],
  'You didn’t go home? I also didn’t. One of us should go.': [['You go first, sir.', ['', 'I can’t. I tried once.']], ['Nobody is waiting at home?', ['', 'Not since long. They think I left. But I’m here only.']], ['I’m going, sir.', ['', 'Good. Go straight to the gate. Don’t stop for anybody.'], {end: 1}]],
  'I’m waiting for some people. They have to return their books.': [['Who?', ['', 'Eleven people. All forgot their charger, went back, and that’s all.'], {k: 'charger'}], ['At this time?', ['', 'They come at this time only. I keep the lamp on for them.']]],
  'Yes? Class is going on.': [['Sorry sir, wrong room.', ['', 'Okay. Close the door. The AC is on.'], {end: 1}], ['Can I sit in the class, sir?', ['', 'There’s one empty seat.'], .8, ['', 'No, no. Not that seat. Please.'], {end: 1}], ['Is Dipu here, sir?', ['', 'In the register, yes.'], {end: 1}]],
  '…Yes? What do you want?': [['Which photo?', ['', 'In the textbook. Page twelve.'], ['A voice', 'There’s no page twelve.'], {k: 'chair', end: 1}], ['Were you talking about me?', ['', 'We’re talking about circuits.'], 1, ['', 'Open ones.'], {end: 1}], ['No. Go on.', ['', 'Thank you. Softly with the door.'], {end: 1}]],
  'About your app, I mean.': [['What about it?', ['', 'That it’s for people who can’t see. A fine thing. Very… fitting.'], {k: 'glasses', end: 1}], ['Then why are they staring?', ['', 'They’re young. They haven’t learned to look away yet.'], {end: 1}]],
  // ---- Each of them alone ----
  'Hi! Sit, sit. Not there, that chair is Bikram da’s.': [['He’ll get angry?', ['', 'No. He’ll just stand there and look at you.']], ['I’ll stand only.', ['', 'Then I also have to stand. Sit na.']]],
  'This thing is beeping since morning. You know anything about it?': [['What is it?', ['', 'Smoke alarm from the lobby. They told me to switch it off for one night.'], .6, ['', 'Don’t ask me why.']], ['Take out the battery.', ['', 'I took it out. See, still beeping.']]],
  'Today canteen has fish. You’re coming or not?': [['Save one piece for me.', ['', 'I’ll try. But Pintu is also going.']], ['I brought food from home.', ['', 'What did Ma give? Show na.']]],
  'Mampi laughs at me. But after five she never takes the stairs alone. Ask her.': [['Okay, I’ll ask her.', ['', 'Don’t say I told you.']], ['Why, what’s there?', ['', 'You go up, and somebody is coming up behind you.'], .6, ['', 'You stop. They take two more steps.']]],
  'Every night I’m seeing the same dream. Our corridor only, but it doesn’t finish.': [['And at the end?', ['', 'You’re standing there.'], 1, ['', 'You’re asking me something. I can’t hear it.']], ['You’re not sleeping properly.', ['', 'Who is sleeping properly this week?']]],
  [`My pen was missing. You know where I got it? In the visitor register, on the page for the ${Eve.day}.`]: [['What was written there?', ['', 'In: 4 am. Out was empty.'], {k: 'four'}], ['That’s tomorrow’s page.', ['', 'I know. That’s why I’m telling you.']]],
  'Don’t sit late today. Okay?': [['Why not today?', ['', 'Just go home na. Please.'], {end: 1}], ['Okay, I won’t.', ['', 'Promise?'], .8, ['', 'Good.'], {end: 1}]],
  // ---- Rupa at the desk ----
  'Hello. How can I help you?': [['I work here.', ['', 'I know. But I have to ask everybody. Even Boss.']], ['Anybody asked for me?', ['', 'One courier. He said “the boy with the app”.']], ['Just passing.', ['', 'Okay. You’re the first person today who doesn’t want the Wi-Fi password.']]],
  'Hello. Please sign in the register.': [['I’m not staying.', ['', 'Going also you have to sign. Rules.']], ['I signed already, na?', ['', 'That was yesterday. Your sign is only one line, by the way.']]],
  'Mainly two people made it.': [['Who?', ['', 'That I can’t tell.'], .7, ['', 'But why are you smiling?']], ['They still work here?', ['', `One of them, yes. Till the ${Eve.eve}.`]], ['It’s a good app.', ['', 'It is. My uncle can’t see. He came till my desk with it, all alone.']]],
  'Their names? Sorry, names I can’t give.': [['But it’s my own name.', ['', 'Then you know it already, na?']], ['Who can tell me?', ['', 'Second floor. Names are written below the photos.']]],
  'We’re open half past nine to six. One to quarter to two is lunch, please don’t come then.': [['And at night?', ['', 'At night it’s closed.'], .7, ['', 'For visitors, I mean.']], ['Thanks.', ['', 'Welcome. Six means six, okay?']]],
  'Boss sits on the second floor. Knock first, please.': [['How is sir as a person?', ['', 'Busy, but nice. Every year he sends flowers.'], ['', 'To the families.']], ['Can I go up directly?', ['', 'You can. They’re waiting for you.'], 1, ['', 'I mean, they’re free now.']]],
  'You should know that better than me.': [['Is it me?', ['', 'I can’t say yes, I can’t say no. Don’t look at me like that.']], ['What do you mean?', ['', 'Nothing. Please sign here.']]],
  'Somebody calls this desk every night. In the phone it shows 3:03 AM, missed call.': [['From which number?', ['', 'That’s the thing. From this number only.']], ['You pick it up?', ['', 'I’m at home that time. But some days it’s not missed. Somebody picks up.'], {k: '303'}], ['Wrong number, must be.', ['', 'Every night? For one year?']]],
  'I mean, they came back at night. After that, no.': [['Who came back?', ['', 'The owners.'], .6, ['', 'And in the morning the charger is on my desk.']], ['Can I see the box?', ['', 'Not now, please. There’s space for one more, that’s all.']]],
  'Please don’t sign my register at night. I close it at six.': [['Who signs at night?', ['', 'I don’t know. In the morning there’s one new name, and the page is wet.']], ['I never did that.', ['', 'It’s your handwriting. I checked two times.']]],
  'Ghost? No, no. To visitors we say it’s a drunk man.': [['And to staff?', ['', 'To staff we say go home early.']], ['So it’s a ghost.', ['', 'I only told you what we say.']]],
  'If you go now, I didn’t see you today.': [['Okay. You didn’t see me.', ['', 'Go by the main road. And don’t come back for anything.'], {end: 1}], ['Not to say what?', ['', 'Your name. They told me not to say your name.'], {end: 1}]],
  // ---- Tuli ----
  'Hi. I’m waiting since so long, I forgot for what.': [['For Boss?', ['', 'Yes. He sees me and takes the other way.']], ['Since when?', ['', 'Which year is it now?'], .5, ['', 'Joking, joking. Since ten.']]],
  'One coffee I need so badly. It’s there in the first floor pantry.': [['It’s free. Go and take.', ['', 'And if they call my name at that time?']], ['I’ll see.', ['', 'With milk, please. While you’re seeing.']]],
  'Can you bring me one coffee? From the first floor pantry. Then I’ll tell you something.': [['Sure. One minute.', ['', 'With sugar! And you carry it yourself, okay? Don’t give it to anybody.'], {deed: 'coffee', end: 1}], ['First tell me.', ['', 'No, no. First coffee, then story.']], ['Am I the canteen boy?', ['', 'Okay, don’t bring. It was about you only.'], {x: 1}]],
  'You really brought it! Last year also one person brought me coffee.': [['Who was that?', ['', 'A very sweet person. Same desk as yours.']], ['Why are you really waiting here?', ['', `I’m from a small newspaper. From this campus one person goes missing every ${Eve.month}.`]]],
  'If they call you for the group photo, say you have fever.': [['Why?', ['', 'See the frames upstairs. See who’s sitting in the middle. Next year that person is not there.'], {k: 'chair'}], ['I don’t like photos only.', ['', 'Good. This one don’t like at all.']]],
  'I asked for last year’s staff list. They gave it, but one name is cut out.': [['Cut out?', ['', 'With scissors, very neatly. The year before also, same thing.']], ['Must be a mistake.', ['', 'Same mistake every year?']]],
  'Did you come alone today?': [['Yes.', ['', 'Then don’t go home alone. Go with somebody you know from outside.'], {end: 1}], ['Why?', ['', 'Because since morning somebody is always behind you. You didn’t see?'], {end: 1}]],
  // ---- Mr. Saha ----
  'Shh. Hello.': [['But there’s nobody here.', ['', 'Exactly. See how nicely they’re reading.']], ['Hello, sir. (softly)', ['', 'Very good. You’re the first person this week who can whisper.'], {me: 'Hello.'}]],
  'Everybody returns books late. Last week one came back wet.': [['Wet? From the rain?', ['', 'What rain? It didn’t rain for one month.']], ['Is there a fine?', ['', 'Two rupees a day. He owes seven hundred and thirty now.']]],
  'Circuits is second shelf. Novels we had one, somebody took it in 2011.': [['And old yearbooks?', ['', 'Same shelf, on top. Last year’s is missing.']], ['Second shelf. Thanks, sir.', ['', 'And keep it back where you took it from. Nobody does.']]],
  'I read one page. After that I couldn’t sleep.': [['What was written?', ['', '“Today everybody was so nice to me.”'], 1, ['', 'After that all pages are empty.']], ['Where is it now?', ['', 'I kept it in my drawer. In the morning it’s again on that table.']], ['Can I have it?', ['', 'You’ll find it. Every year one person finds it.']]],
  'In every yearbook one page is missing. Every year the same page.': [['Which page?', ['', 'The one about the person in dark glasses.'], {k: 'glasses'}], ['Somebody tore it?', ['', 'No. Not torn. They never printed it.']]],
  'The ones in dark glasses, in the photos? I knew all of them. Good readers.': [['They were blind?', ['', 'No, no. They read very well. Till the photo day.']], ['Tell me one name.', ['', 'Not here. If I say the name, somebody looks up from there.']]],
  'That clock stops at three minutes past three every night. I set it every morning.': [['Buy a new one, sir.', ['', 'That is the new one.'], {k: '303'}], ['Then leave it like that.', ['', 'I left it one time. It started going backwards.']]],
  'No. Don’t sit down. Go home.': [['You’re the third who says that.', ['', 'Then why are you still counting?'], {end: 1}], ['What’s in that diary?', ['', 'You. A little. Near the end.'], {end: 1, k: 'ritual'}]],
  // ---- The guards ----
  'Nothing opens before nine. Take your things, or come when it’s day.': [
    ['Did anything happen here last night?', ['', 'Quiet as always. Nobody was inside.'], .5, ['', 'Go get some sleep, brother.'], {end: 1}],
    ['Alright, I’ll head back.', ['', 'Smart. Dawn’s coming anyway.'], {end: 1}],
  ],
  'It’s after twelve. Who comes to office now?': [
    ['I work here. Just finishing something.', ['', 'At twelve in the night?'], .5, ['', 'Your Startup Centre has been dark since six. Show me your badge, then.'], {r: [
      ['I left my badge inside.', ['', 'Of course you did.'], .6, ['', 'Go on, then. I’m writing your name down.'], {end: 1}],
      ['It’s right here.', ['', 'Hm. All right.'], .5, ['', 'Don’t take the lift to the second floor. Not after twelve.'], {end: 1}],
      ['None of your business.', ['', 'It’s my gate. Remember that when you want back out.'], {x: 1, end: 1}],
    ]}],
    ['Just walking around.', ['', 'Walking around an empty campus at midnight?'], .6, ['', 'You’re either brave or stupid.'], .4, ['', 'Stay on the main road. Don’t go upstairs.'], {end: 1}],
    ['Why are you still awake?', ['', 'Because the last guard who slept at twelve didn’t wake up here.'], .7, ['', 'Now go home before I lock the small gate.'], {k: 'walk', end: 1}],
  ],
  'Everybody went home long back. Why did you come again?': [
    ['Anybody else is awake?', ['', 'I am. And don’t go near that bonfire. They’re not our people.'], {end: 1}],
    ['Checking the server.', ['', 'You IT people never sleep.'], .5, ['', 'If the lights flicker in the corridor, come straight back out.'], {end: 1}],
    ['Just passing by.', ['', 'Then keep passing. Nothing good stays open after ten.'], {end: 1}],
  ],
  'So fast you came back? You saw something?': [
    ['I heard knocking in the corridor.', ['', 'Told you.'], .6, ['', 'Don’t answer any door that knocks from the inside.'], {k: 'walk', end: 1}],
    ['Nothing. Just leaving.', ['', 'Good. Don’t look back until you pass the trees.'], {end: 1}],
    ['Is the gate still open?', ['', 'For now.'], .6, ['', 'Until ten to three. After that it’s not up to me.'], {end: 1}],
  ],
  'ID card? Or you forgot something inside?': [
    ['Anybody else is awake?', ['', 'I am. And don’t go near that bonfire. They’re not our people.']],
    ['I work here. You saw me in the morning.', ['', 'In the morning I see everybody.'], .6, ['', 'At night some of them don’t answer me.']],
    ['Just taking a round.', ['', 'At this time only I take rounds.'], .5, ['', 'Keep your torch ready.']],
  ],
  'Everybody out by eleven, I told you. See the time once.': [
    ['I didn’t see the time.', ['', 'Inside there, nobody sees the time.'], .5, ['', 'Go home, beta.']],
    ['Five minutes only.', ['', 'The last one also said five minutes. At twelve.'], .7, ['', 'After four I found only his shoes.'], {k: 'four'}],
  ],
  'Why are you walking so quietly? I thought thief.': [
    ['I didn’t want to wake anybody.', ['', 'Nobody is sleeping here today.'], .5, ['', 'And they already heard you at the gate.']],
    ['I’m just tired.', ['', 'Then go home and sleep. Don’t sleep here.']],
  ],
  'At that time it locks by itself.': [
    ['By itself? How?', ['', 'With chain and all.'], .6, ['', 'And that chain is not mine. I don’t have the key.'], {k: '303'}],
    ['I’ll be out before that.', ['', 'Good. I’ll be looking.']],
  ],
  'Hello, hello. Go in.': [['Busy day?', ['', 'Very busy. One dog, two cycles and you.']], ['The gate is always open?', ['', 'Daytime, yes. At eleven I put the lock.']]],
  'Everybody out by eleven. That’s the rule here.': [['And if somebody is late?', ['', 'Eleven means eleven. I lock and I don’t look back.']], ['Who made this rule?', ['', 'Boss. After one boy stayed.']]],
  'Big gate is closed. Use the small one, please.': [['When does the big one open?', ['', 'For the bus. And once a year for a van full of flowers.']], ['Okay, no problem.', ['', 'Good. Yesterday one car wanted to try the small one.']]],
  'That road goes to town. Eight kilometres, only trees.': [['I’ll walk one day.', ['', 'Many tried. After ten minutes they’re back at this gate only.']], ['No shops, nothing?', ['', 'Nothing. One tea stall was there. He also left.']]],
  'Since the rains it’s not matching.': [['More or less?', ['', 'One more is coming out. Every evening.']], ['Did you count me?', ['', 'I did. Today you came in two times. Only one time you went out.']]],
  'I saw it. From here only. Closer than this I don’t go.': [['How did it look?', ['', 'Like somebody walking after dinner. No hurry. But no face also.']], ['Why didn’t you stop it?', ['', 'My salary is for the gate.']], ['You were sleeping, dada.', ['', 'After that night I’m not sleeping only.'], {x: 1}]],
  'Don’t walk that road alone at night. If you hear steps behind you, keep walking.': [['And if I stop?', ['', 'Then they’ll also stop. A little late.']], ['I’ll take the bus only.', ['', 'Good. Sit in front, near the driver.']]],
  'They come till here. Then they say, “Oh, my charger.” And they go back in.': [['You didn’t stop them?', ['', 'I opened the full gate for them. What more can I do?']], ['I won’t go back.', ['', 'Everybody says that. Standing there only.']]],
  'See, it’s open now. Right now it’s open.': [['I’m not going anywhere.', ['', 'No.'], .8, ['', 'No. That’s what they also told me.'], {end: 1}], ['Should I run?', ['', 'I only look after the gate, beta.'], {end: 1}]],
  'Hostel ID card?': [['I don’t have one.', ['', 'Then no entry.'], {end: 1}], ['I left it in my room.', ['', 'Which room?'], {r: [['Three.', ['', 'Three is sleeping since yesterday. You’re not from there.'], {end: 1}], ['Seven.', ['', 'We have six rooms only.'], 1, ['', 'Who told you seven?'], {end: 1}], ['The one at the end.', ['', 'There’s nothing at the end. Go. Now.'], {end: 1}]]}], ['What are you guarding in there?', ['', 'Their sleep. And my chair.'], {end: 1}]],
  'No card, no entry. Simple.': [['Just this once, dada?', ['', 'Last year I let one go, just this once.'], .8, ['', 'Never again.']], ['Who’s in there?', ['', 'Students. Who else?']]],
  'You don’t stay here. I know every face.': [['You know my face?', ['', 'Yes.'], 1, ['', 'But not from the hostel.']], ['I’m new here.', ['', `Nobody is new in ${Eve.month}.`]]],
  'I mean, before exams.': [['Exams are in May.', ['', 'Then… good students.']], ['It sounds like singing.', ['', 'Yes. They’re practising for the night. For a function.'], {k: 'ritual'}]],
  'Leave it. Card?': [['Which photo?', ['', 'A big one, in a frame.'], .8, ['', 'Must be somebody else. Go.']], ['No card.', ['', 'Then I didn’t see you. And you didn’t see me.']]],
  'I’m saying it for your good.': [['Then tell me why.', ['', 'I have a job here. And two daughters. Please go.'], {end: 1}], ['Thank you, then.', ['', 'Don’t say thank you to me. Not today.'], {end: 1}]],
  // ---- The sweeper, the officers, the teacher ----
  'Careful, floor is wet.': [['Sorry, sorry!', ['', 'No problem. Everybody walks on it.']], ['It’s always wet here.', ['', 'Yes, no? And I mopped on Monday only.']]],
  'Leaves, leaves, leaves. I finish here and it starts there.': [['Every day?', ['', 'Every day. Sunday also the tree is on duty.']], ['Should I help you?', ['', 'You? You first clean your desk, beta.']]],
  'Every morning there are wet footprints on the second floor. No shoes. They go in, they don’t come out.': [['Go in where?', ['', 'Till the wall with the photos. Then finished.']], ['Somebody forgot their slippers.', ['', 'You laugh. I’m the one who has to wipe it.'], {x: 1}], ['Show me.', ['', 'Come at six. But come from home. Don’t stay here for that.']]],
  'I come at six. One morning every year there’s ash on the ground, still hot.': [['Ash from where?', ['', 'Near the platform. Ash and flowers. They give me a new sari and say don’t tell.'], {k: 'ritual'}], ['From the hostel bonfire?', ['', 'No, no. That one is outside, beta.']]],
  'While cleaning I found eleven chargers and one shirt button. Nobody came to ask.': [['Eleven chargers?', ['', 'Every year one. All same type. You check yours once.'], {k: 'charger'}], ['What button?', ['', 'White one. Like from your shirt.']]],
  'Poor boy.': [['Why poor?', ['', 'Nothing, nothing. I talk too much.'], {end: 1}], ['Why are you looking at me like that?', ['', 'Just seeing your face properly, beta.'], {end: 1}]],
  'Yes?': [['You’re busy?', ['', 'Yes. Please continue. I have thirty files here.']], ['Nothing. Sorry.', ['', 'First person who came for nothing. Very good.']]],
  'For that you have to fill a form. For the form, write an application.': [['Give me both, please.', ['', 'Forms are finished. New ones will come in April.']], ['And who reads all this?', ['', 'Read? We file them.']]],
  'My name is there for the 4 o’clock meeting. I applied for transfer.': [['Four in the morning?', ['', 'Yes! “Wear white, don’t bring phone.” What meeting is that?'], {k: 'ritual'}], ['You got the transfer?', ['', `They said, “After the ${Eve.day}. That night we need everybody.”`]]],
  'Years back I signed one paper here. Since then not even one fever.': [['What paper?', ['', 'I didn’t read properly. There was one name on it. Not mine.']], ['What was the reason?', ['', 'I am. That person wasn’t.']]],
  'I mean… all the best for the app.': [['Voting for what?', ['', 'Raise hand, put it down. In one minute it was over.'], {end: 1}], ['What did you vote?', ['', 'Everybody raised. What could I do alone?'], {end: 1}]],
  'That empty seat? One student left the course.': [['When?', ['', `Last ${Eve.month}. The year before also, one left.`]], ['Who was it?', ['', 'Everybody, page twelve! Page twelve.']]],
  'In the register I have thirty. When I count heads, thirty-one.': [['Who’s the extra one?', ['', 'Last bench, corner. I don’t look there now.']], ['Count again, sir.', ['', 'I did, loudly. From behind somebody said “thirty-one, present sir”.']]],
  'Please go home. If you can, today itself.': [['Why is everybody telling me that?', ['', 'Because all of us are not bad people.'], {end: 1}], ['I can’t. The app is not finished.', ['', 'It’s finished, beta. That’s why.'], {end: 1}]],
  // ---- Anybody else ----
  'Hello. You’re looking for somebody?': [['Yes. Somebody who knows what’s going on here.', ['', 'In this office? Nobody.']], ['No, just walking.', ['', 'Very good. Walking is good for gas.']]],
  'I came for the printer only.': [['It’s working now.', ['', 'Quickly, quickly, before it changes its mind.']], ['What are you printing?', ['', 'Railway tickets. For going home.'], .8, ['', 'Don’t tell my sir. It’s in colour.']]],
  'At night it’s only a drunk man. That’s what we all decided.': [['You all decided?', ['', 'I mean, we all think same. Not together.']], ['When did you decide?', ['', `On the ${Eve.day}.`], .5, ['', 'Last one.']], ['Then why are you talking so slowly?', ['', 'Who, me?']]],
  'I never sit after six. You also don’t sit.': [['What happens after six?', ['', 'I don’t know, and I don’t want to know.']], ['I sit late many days.', ['', 'I know. I mean, somebody told me.']]],
  'That charger on the desk is yours? Keep it in your bag now, or you’ll forget.': [['I won’t forget.', ['', 'All of them said that only.']], ['Why is everybody asking about my charger?', ['', 'Everybody? No, no. Who asked?']]],
  'Every night in my dream I hear this lift. My house is eight kilometres from here.': [['It’s only a dream.', ['', 'My wife also heard it.']], ['Which floor does it stop on?', ['', 'Second. The door opens. Then I wake up.']]],
  'If anybody gives you dark glasses, don’t take them.': [['I don’t wear them.', ['', 'Good. Nobody wants to. In the end they make you wear them.']], ['Why?', ['', 'You have nice eyes. That’s why.'], 1, ['', 'Sorry. I didn’t mean it like that.']]],
  'Every morning somebody turned my chair to the wall.': [['Turn it back.', ['', 'I do. By lunch it’s again like that.']], ['Must be the sweeper.', ['', 'I asked her. She said, “I thought you’re doing it.”']]],
  'In last year’s photo, all of us are looking at the camera. Only the middle one is not.': [['Who’s in the middle?', ['', 'He was from your room only. Such a nice boy.']], ['Where is he looking?', ['', '…'], 1, ['', 'He had dark glasses. How will I know? Okay, I’m going.'], {end: 1}]],
  'I found one paper on my desk. “Don’t pick it up.” It’s my own handwriting!': [['Pick up the phone?', ['', 'Which phone? This one is not connected.'], .9, ['', '…You heard it ring just now?']], ['Somebody is joking with you.', ['', 'I locked that drawer myself.']]],
  'You have family here, or alone?': [['Yes.', ['', 'Call them. Today. Just to talk.'], {end: 1}], ['Why do you ask?', ['', 'They always ask us that. On the form.'], {end: 1}], ['No.', ['', 'Yes. That’s what it said.'], {end: 1}]],
  'Go home. Now only.': [['Why?', ['', 'I didn’t say anything. You didn’t hear anything.'], {end: 1}], ['Who’s listening?', ['', 'Everybody who isn’t talking.'], {end: 1}]],
  'What? No, no. Who told you that?': [['Yes, you do.', ['', 'Please. I have children.'], {end: 1}], ['Never mind.', ['', 'Thank you.'], 1, ['', 'I’m sorry.'], {end: 1}]],
  // ---- When they stop and ask ----
  'Why are you following me?': [['I’m not. We go the same way.', ['', 'Then go first.'], {end: 1}], ['You look like you know something.', ['', 'I know that I’m late.'], {end: 1}], ['Because I can.', ['', 'I’ll tell the guard.'], {x: 1, end: 1}]],
  'Yes? You want something?': [['Where are you going?', ['', 'To my table. Where else?'], {end: 1}], ['No. Sorry.', ['', 'Okay.'], {end: 1}]],
  'Something is there on my back?': [['Yes. A lizard.', ['', 'Where? Where?!'], .8, ['', 'Very funny. My heart stopped.'], {end: 1}], ['No, nothing.', ['', 'Then why are you looking?'], {end: 1}]],
  'Please don’t come behind me.': [['Sorry.', ['', 'It’s okay. This week everybody is a little tense.'], {end: 1}], ['What are you hiding?', ['', 'Nothing. They told me to say “nothing”.'], {end: 1}]],
  // ---- The man on the road (loop.js) ----
  'There’s nothing on that side.': [['The main road is there.', ['', 'I also said that.'], .4, ['', 'Go straight or go back. Same place you’ll come.'], {end: 1}], ['Who are you?', ['', 'I’m just going home.'], .8, ['', 'It’s near only. Always it’s near only.'], {end: 1}], ['Side please.', ['', 'Go, go. I’ll be here when you come back.'], {end: 1}]],
  'You came again.': [['But I went straight!', ['', 'I know. I also went straight.'], .6, ['', 'Don’t be on this road when it’s dark. I was.'], {end: 1}], ['You came from the other side.', ['', 'I didn’t move from here.'], {end: 1}], ['How do I get out of here?', ['', 'Go home and don’t come back. Not even for one small thing.'], {k: 'charger', end: 1}]],
  'Who’s there? Somebody is there?': [['It’s me. We talked just now.', ['', 'Just now?'], .8, ['', 'Which year is it now?'], {end: 1}], ['What happened to your eyes?', ['', 'Nothing. It’s just dark.'], 1, ['', 'It’s dark, na?'], {end: 1}], ['(Say nothing)', 1.4, ['', 'They gave you the white shirt? I can smell the flowers.'], {me: '', end: 1}]],
  'Meeting is going on. Close the door, please.': [['Sorry, sir. I’m closing it.', ['', 'From outside, please.'], {end: 1}], ['What’s the meeting for, sir?', ['', 'The budget.'], ['Officer', 'We’re calling it budget now?'], ['Boss', 'The budget.'], {end: 1}], ['Is it about me, sir?', 1.2, ['Officer', 'He’s fast, sir.'], ['Boss', 'Close the door!'], {end: 1}]],
  // ---- After 6:30 PM & badminton court ----
  'Arre, you’re still here? Office closed at six, na?': [
    ['I left my charger inside.', ['', 'Again? Go fast, they’ll lock the grill.'], {k: 'charger', end: 1}],
    ['I’m watching for five minutes.', ['', 'Good. Better than sitting alone in that room.'], {end: 1}],
    ['I missed the six o’clock bus.', ['', 'Then go with somebody. Don’t walk that road alone.'], {end: 1}],
    ['I also want to play one game.', ['', 'Nice! Wait on the side. Who wins will stay.'], {deed: 'badmQueue', end: 1}],
  ],
  'You didn’t go home? The bus left half an hour back!': [
    ['I’ll manage.', ['', 'At night don’t walk that road alone, okay?'], {end: 1}],
    ['I’m relaxing here only.', ['', 'Good. Play one game if you want.'], {deed: 'badmQueue', end: 1}],
    ['Work got late.', ['', 'Work? At six everybody else is already in the bus.'], {end: 1}],
  ],
  'Still here? Your work didn’t finish?': [
    ['Almost finished.', ['', 'Don’t sit very late. Gate closes at eleven.'], {end: 1}],
    ['My charger is on my desk.', ['', 'Then bring it now, before they lock the grill.'], {k: 'charger', end: 1}],
    ['I’m on a break.', ['', 'Then watch our game. Better than your computer.'], {end: 1}],
  ],
  'Bro, it’s six-thirty already. You won’t go home?': [
    ['I’m waiting for my turn.', ['', 'Okay, stand on the side. You’re after him.'], {deed: 'badmQueue', end: 1}],
    ['One bug was there.', ['', 'Kill it tomorrow. Even Pintu left before six.'], {end: 1}],
    ['Going in one minute.', ['', 'Go from the main gate. The side grill is closed now.'], {end: 1}],
  ],
  'You’re still here? From Admin everybody left long back.': [
    ['I’m just taking some air.', ['', 'Okay. But don’t be the last one inside there.'], {end: 1}],
    ['I forgot something inside.', ['', 'Take it and come straight out. Don’t stop anywhere.'], {k: 'charger', end: 1}],
    ['I’m waiting for the next game.', ['', 'Stand on the side. Next you’re in.'], {deed: 'badmQueue', end: 1}],
  ],
  'Six-thirty also? Why don’t you come at midnight only?': [
    ['Don’t give me ideas.', ['', 'Haha, joking. At midnight nobody comes here.'], {end: 1}],
    ['Maybe I’ll come.', ['', 'Then say hi to the guard. And to whoever is on the second floor.'], {k: 'walk', end: 1}],
    ['I’m going soon.', ['', 'Good. Go before the road gets fully dark.'], {end: 1}],
  ],
  'Still here? After six-thirty even the staff don’t stay.': [
    ['I’m resting for some time.', ['', 'Rest outside the gate, na. I’m serious.'], {end: 1}],
    ['What’s the problem after six?', ['', 'Nothing. It’s just too quiet, no? Even the dogs go.'], {end: 1}],
    ['I’ll go soon.', ['', 'Good. Go before the lights go.'], {end: 1}],
  ],
  'Why don’t you come at midnight only? By then half the lights are off.': [
    ['I was joking.', ['', '…You’re not really coming, na?'], {end: 1}],
    ['What happens when they’re off?', ['', 'Ask the guard, not me. I want to sleep tonight.'], {k: 'walk', end: 1}],
    ['No, thank you.', ['', 'Good boy.'], {end: 1}],
  ],
  'Again sitting late? This time don’t forget your charger.': [
    ['Thanks for reminding me.', ['', 'Every time you forget. First keep it in the bag.'], {k: 'charger', end: 1}],
    ['It’s in my bag.', ['', 'Check one more time before the gate.'], {k: 'charger', end: 1}],
    ['If I forget, I’ll come back.', ['', 'No! Buy a new one. Three hundred rupees only.'], {k: 'charger', end: 1}],
  ],
  'Bro, I’m playing! Don’t disturb now!': [
    ['Sorry, sorry. Play.', ['', 'No problem. Play the next one.'], {end: 1}],
    ['Who’s winning?', ['', 'Me, if you move from there!'], {end: 1}],
    ['Next game is mine.', ['', 'Okay, wait on the side. After this one.'], {deed: 'badmQueue', end: 1}],
  ],
  'Not now, not now! Talk to those guys on the side.': [
    ['Sorry, sorry. Play.', ['', 'Thanks!'], {end: 1}],
    ['Next game is mine.', ['', 'Okay, stand there. I’ll call you.'], {deed: 'badmQueue', end: 1}],
  ],
  'Not now, it’s 18–19! After this point!': [
    ['Oh, sorry!', ['', 'Shh! He’s serving!'], {end: 1}],
    ['Next I’ll play.', ['', 'After this game. Wait there.'], {deed: 'badmQueue', end: 1}],
  ],
  'Careful, shuttle is coming! Let this game finish!': [
    ['Moving, moving!', ['', 'Good. Stand behind the line.'], {end: 1}],
    ['Next game I’m also in.', ['', 'Okay, pakka. Stand on the side.'], {deed: 'badmQueue', end: 1}],
  ],
  'Hey, you’ll play next game?': [
    ['Yes, I’ll play.', ['', 'Nice. Wait on the side, after this point you come.'], {deed: 'badmQueue', end: 1}],
    ['Now I’m only watching.', ['', 'No problem. Come when you feel like.'], {end: 1}],
  ],
  'Come, one game before it’s dark.': [
    ['Okay, I’m in.', ['', 'Stand on the side. Next one is yours.'], {deed: 'badmQueue', end: 1}],
    ['Some other day.', ['', 'Every day you say some other day.'], {end: 1}],
  ],
  'Nice throw! You’ll play next game?': [
    ['Yes, I’ll play.', ['', 'Super. Wait on the side, this point is almost over.'], {deed: 'badmQueue', end: 1}],
    ['Now I’m only watching.', ['', 'Okay. Thanks for the shuttle!'], {end: 1}],
  ],
  'Your turn! Come, take my racket.': [
    ['Chalo, let’s play!', ['', 'You take the east side. All the best!'], {deed: 'badmPlay', end: 1}],
    ['One minute, let me warm up.', ['', 'Take your time. We’re here only.'], {end: 1}],
    ['This one I’ll only watch.', ['', 'No problem. Next, next!'], {end: 1}],
  ],
  'Game over! Now your turn!': [
    ['Chalo, let’s play!', ['', 'Nice, go to the east side!'], {deed: 'badmPlay', end: 1}],
    ['One minute, let me warm up.', ['', 'Okay, tell me when you’re ready.'], {end: 1}],
    ['This one I’ll only watch.', ['', 'Okay, then we’ll play.'], {end: 1}],
  ],
  'We need one more. You’ll play badminton?': [
    ['Yes, I’m in.', ['', 'Super! Come to the east side!'], {deed: 'badmPlay', end: 1}],
    ['Later, bro.', ['', 'No problem, later then.'], {end: 1}],
  ],
  'Come, one small game?': [
    ['Yes, I’m in.', ['', 'Then what are you waiting for? Take a racket!'], {deed: 'badmPlay', end: 1}],
    ['Later, bro.', ['', 'Okay. Shout if you change your mind.'], {end: 1}],
  ],
  'One player is less. You’ll play?': [
    ['Yes, I’m in.', ['', 'Great! First serve is yours!'], {deed: 'badmPlay', end: 1}],
    ['Later, bro.', ['', 'Okay, we’ll catch somebody else.'], {end: 1}],
  ],
  'Hey bro, want to play one round? Come come, let’s play!': [
    ['Haan, let’s play!', ['Pintu', 'Haan haan, come! Let’s play one round.'], {deed: 'badmPlayPintu', end: 1}],
    ['Later, Pintu.', ['Pintu', 'Okay okay, no problem. I am watching only.'], {end: 1}],
  ],
  'Bro, are you okay? Should I play for you?': [
    ['Yes, take it.', ['', 'Now see how it’s done!'], {deed: 'badmHandover', end: 1}],
    ['No, no, I’m playing!', ['', 'Okay, show us then!'], {end: 1}],
    ['I’m only warming up, yaar.', ['', 'Since four points you’re warming up, bro.'], {end: 1}],
  ],
  'Bro, give me the racket. You sit and watch for some time.': [
    ['Yes, take it.', ['', 'Good. Stand there and see.'], {deed: 'badmHandover', end: 1}],
    ['No, no, I’m playing!', ['', 'Okay, one last chance!'], {end: 1}],
    ['I’m only warming up, yaar.', ['', 'Yes, yes. Tell the shuttle that.'], {end: 1}],
  ],
  'You’re tired? I can play this side.': [
    ['Yes, take it.', ['', 'Okay, sit. Drink some water.'], {deed: 'badmHandover', end: 1}],
    ['No, no, I’m playing!', ['', 'Okay, okay. Look at the shuttle!'], {end: 1}],
    ['I’m only warming up, yaar.', ['', 'Then warm up fast! We need points!'], {end: 1}],
  ],
  'Should I come in? They’re killing us, haha.': [
    ['Yes, take it.', ['', 'Now see me, haha!'], {deed: 'badmHandover', end: 1}],
    ['No, no, I’m playing!', ['', 'Then show me in the next serve!'], {end: 1}],
    ['I’m only warming up, yaar.', ['', 'Bro, the game is almost over!'], {end: 1}],
  ],
  'We’re going to the hostel now. You’ll stay here alone?': [
    ['No, I’m going to the gate.', ['', 'Good. Walk fast.'], {end: 1}],
    ['Five minutes more.', ['', 'Five only, okay? After this nobody is here.'], {end: 1}],
  ],
  'It’s almost ten, we’re packing up. Don’t stand near that wall.': [
    ['No, I’m going to the gate.', ['', 'Okay, see you tomorrow.'], {end: 1}],
    ['Five minutes more.', ['', 'Your wish. We’re locking our room.'], {end: 1}],
  ],
  // ---- Bonfire stories & phone watchers ----
  'Nobody went to bring it. And it came back. Straight to my racket.': [
    ['Must be the wind.', ['', 'Wind plays better than Dipu then.'], {end: 1}],
    ['Nobody was standing there?', ['', 'That lamp is not working. We didn’t go to see. Would you?'], {k: 'walk', end: 1}],
    ['So you stop before ten.', ['', 'Now at nine-thirty my feet go by themselves.'], {end: 1}],
  ],
  'The door opened. Nobody inside, nobody outside.': [
    ['The button is bad, that’s all.', ['', 'Every night? Same minute?'], {k: '303', end: 1}],
    ['I always take the stairs.', ['', 'Good. But don’t look back on the stairs.'], {end: 1}],
  ],
  'But one old card says Room 7. And at the end there’s one door with no number.': [
    ['What’s behind that door?', ['', 'I heard singing one time. I put my earphones and slept.'], {k: 'ritual', end: 1}],
    ['Must be a store room.', ['', 'With the light on at three at night?'], {end: 1}],
  ],
  'He told us, whatever happens, don’t wave back.': [
    ['Did anybody wave back?', ['', 'One guard did. That’s why we have a new guard.'], {k: 'walk', end: 1}],
    ['Good that he told you.', ['', 'Yes. At night I walk like I lost a coin.'], {end: 1}],
  ],
  'One senior saw somebody in white near the Admin gate. Not moving. Not even the eyes.': [
    ['At three? Who will be there at three?', ['', 'That’s what I’m saying. Nobody normal.'], {k: '303', end: 1}],
    ['Somebody was joking with him.', ['', 'Okay bro. You go and stand there at three. Tell me tomorrow.'], {end: 1}],
  ],
  'The office says it’s a drunk man. Which drunk man wears a sari?': [
    ['Did you see her?', ['', 'No, no. I saw the guard’s face after. That was enough.'], {k: 'walk', end: 1}],
    ['I’ll go before twelve.', ['', 'Good. And if you forgot something, let it be.'], {end: 1}],
  ],
  'In ten seconds they came out running. One left his slippers. He never went back for them.': [
    ['Must be the guard they saw.', ['', 'Our guard? At three? He’s sleeping with his cap on his face.'], {k: '303', end: 1}],
    ['Okay, I’m not coming at three.', ['', 'Nobody plans to come at three, bro. That’s the thing.'], {end: 1}],
  ],
  'One senior put a video of the second-floor corridor, three at night. Must be fake… but why did he delete it?': [
    ['Show me the video.', ['', 'Wait, it’s loading… Wi-Fi went. But hear, hear! Footsteps, no?'], {k: 'walk', end: 1}],
    ['Keep the phone and warm your hands.', ['', 'No, no. Dipu said keep the phone on till the room.'], {k: 'phone', end: 1}],
    ['How much is your battery?', ['', 'Eleven. My charger is in class… no. Tomorrow I’ll bring it.'], {k: 'charger', end: 1}],
  ],
  'Reels only. My room is so cold, so I came here.': [
    ['Anything good is there?', ['', 'One uncle is dancing at a wedding. I saw it nine times. Sit!'], {end: 1}],
    ['Better than ghost stories.', ['', 'Yes! Every night same thing. 3:03, 3:03, 3:03.'], {end: 1}],
  ],
  'Yesterday’s match. Whole day Pintu was telling about the last over.': [
    ['That’s Pintu.', ['', 'He told me the winner also. Before I saw it!'], {end: 1}],
    ['Who won?', ['', 'Don’t tell, don’t tell! Last over is going on!'], {end: 1}],
  ],
  'Nothing. If I look up, Dipu will start one more ghost story.': [
    ['Are they so bad?', ['', 'The stories are good. Then I have to go to the washroom alone.'], {end: 1}],
    ['Okay, okay.', ['', 'Put one more wood there, na.'], {end: 1}],
  ],
  'Whole evening Dipu was talking about his jump smash. Then he hit the pole. Two times.': [
    ['That’s Dipu only.', ['', 'He’s telling everybody the pole moved.'], {end: 1}],
    ['That pole is really in a bad place.', ['', 'Don’t say it in front of him! He’ll play till twelve.'], {end: 1}],
  ],
  'Pintu agreed to play one round of badminton, finished the point, and ran straight off talking about cricket.': [
    ['He loves cricket.', ['', 'He was holding his phone like a bat before the round even ended.'], {end: 1}],
    ['At least he showed up.', ['', 'True, more than I can say for the guys hiding in their rooms.'], {end: 1}],
  ],
  'One boy took the bet. Nobody took the money.': [
    ['Who’s giving five hundred?', ['', 'Seniors. But after that boy, nobody is talking about it now.'], {k: 'four', end: 1}],
    ['I won’t do it.', ['', 'Me also. For five hundred I can’t even buy a new heart.'], {end: 1}],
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
  ask: [['Okay, good.', ['', 'What good? Nothing is good.']], ['Okay, thank you.', ['', 'Welcome, welcome.']], ['Really?', ['', 'Why will I lie to you?']], ['That’s all you do whole day?', ['', 'And you? You’re standing here talking.'], {x: 1}]],
  dark: [['I believe you.', ['', 'Slowly! Somebody will hear.']], ['You’re making it up.', ['', 'I wish it was like that.']], ['Did you tell anybody?', ['', 'Only you. Don’t take my name.']], ['You’re scared?', ['', 'In the daytime, no. Ask me after six.']], ['Since when?', ['', 'Since before you came. Since before the last one also.']], ['What nonsense.', ['', 'Then sit here till three at night. Tell me tomorrow.'], {x: 1}]],
  taunt: [['I was joking.', ['', 'Very funny. Ha ha.']], ['Sorry. Bad day.', ['', 'It’s okay. This week nobody is sleeping properly.']], ['I meant it.', ['', 'Okay. Then don’t talk to me.'], {x: 1, end: 1}]],
  work: [['Sorry for that time.', ['', 'Okay.'], .5, ['', 'Leave it. This week we shouldn’t be angry with you.'], {deed: 'sorry'}], ['Arre, don’t be angry.', ['', 'I’m working.']]],
  /** What one can ask about once one has heard of it. */
  about: {walk: 'Who walks upstairs at night?', charger: 'Why is everybody talking about chargers?', 303: 'What happens at 3:03?', chair: 'Who is the empty chair for?', phone: 'Why should I keep my phone on?', four: 'What’s happening at four o’clock?', glasses: 'Why the dark glasses?', ritual: 'What is this ritual?'},
  /** And they know nothing about it, or say so. */
  none: [[['', 'I don’t know.'], .8, ['', 'Who told you all this?']], [['', 'Ask somebody else, na.']], [['', 'I didn’t hear anything. You also didn’t.']], [['', 'Not here. Walls have ears.']]],
  leave: ['Okay, I have to go.', 'See you.', 'Never mind.', 'Bye.'], more: 'Something else.',
};
