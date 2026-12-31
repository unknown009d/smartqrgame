'use strict';
// What people say to somebody who used to work here (visit.js), instead of what's in talk.js and answers.js. An entry is written like an answer there:
// what the player says, then what comes back ('' is whoever they are talking to, a number is a pause), at the end perhaps {r: what one can say to that}.
const Reunion = {
  /** [hi]: how they greet, one after the other. [ask]: what one can ask, each thing once. [bye]: how they let one go, and [so]: when there's nothing left to ask. */
  P: {
    Pintu: {
      hi: [], // depends on the last night, see [pintu]
      again: [['You again!', ['', 'Again and again. Come, sit.']], ['Hi, Pintu.', ['', 'Hi hi. You said that already, bro.']]],
      ask: [
        ['How’s the new one?', ['', 'The new boy is good. He uses the black screen. I said nothing.'], {r: [['You could tell him.', ['', 'Then he’ll explain it to me for one hour, bro.']], ['Good. Say nothing.', ['', 'See, I’m learning.']]]}],
        ['Still scared of git?', ['', 'I learnt git pull. Only pull.'], {r: [['And push?', ['', 'Push is next year.']], ['I’m proud of you.', ['', 'Put that in writing, bro. For my mother.']]]}],
        ['Is my code still running?', ['', 'Your code is running fine bro. Nobody is touching it.'], .3, ['', 'If it stops, who will fix it?']],
        ['What’s new?', ['', 'You tell. New place, they give lunch?'], {r: [['They do.', ['', 'Every day? Free?'], .5, ['', '…Do they need somebody for maths?']], ['No.', ['', 'Then why did you go, bro?']], ['There is no new place.', ['', 'Oh.'], .5, ['', 'Then lunch is on me. Up to eighty rupees.']]]}],
      ],
      so: [['So…', ['', 'So. Tea?']], ['Well…', ['', 'Sit, sit. Nobody is chasing you.']]],
      bye: 'Message me when you reach home.',
    },
    Joy: {
      hi: [['Hi, Joy.', ['', 'Hey, you survived!'], ['', 'We did your farewell. You weren’t there. Very good cake.'], {r: [['What did it say on the cake?', ['', 'Your name. Nearly.']], ['You had it without me?', ['', 'It was that or let it go bad. We had a meeting about it.']]]}]],
      again: [['Hi again.', ['', 'You walk around a lot, for a guest.']], ['Hi, Joy.', ['', 'I still don’t have any cake.']]],
      ask: [
        ['Who has my drawer now?', ['', 'They told me to clean it.'], ['', 'I found my own stapler.'], {r: [['I was going to give it back.', ['', 'After two years?']], ['That was my stapler.', ['', 'It has my name on it. I wrote it on because of you.']]]}],
        ['How’s Nayan?', ['', 'He brings tiffin from home.'], .3, ['', 'And he locks it. What did you tell him about me?']],
        ['How are you?', ['', 'Same. Is it nice outside? With the… lunch and everything?'], {r: [['It’s okay.', ['', 'Okay is good. Okay is very good.']], ['I miss the tea here.', ['', 'Tea also misses you. Now I have to pay.']]]}],
      ],
      so: [['So…', ['', 'So this is what you do all day now? Stand?']], ['Well…', ['', 'I’d offer you a chair, but you know the chairs.']]],
      bye: 'Go, before I get you some work.',
    },
    Mampi: {
      hi: [['Hi, Mampi.', ['', 'You sent your resignation at four in the morning.'], ['', 'With three spelling mistakes.'], {r: [['I was in a hurry.', ['', 'We saw.']], ['You read it?', ['', 'Everybody read it. I corrected it first.']]]}]],
      again: [['Hi again.', ['', 'Careful, the wire. It’s still there.']], ['Me again.', ['', 'Yes, I can see. New shirt?']]],
      ask: [
        ['What are you drawing?', ['', 'I made the button round. You would have fought with me.'], {r: [['How round?', ['', 'Full round.']], ['I would have lost.', ['', 'Yes. After two days.']]]}],
        ['How’s the new one?', ['', 'Nayan says yes to everything.'], .4, ['', 'Nobody fights with me now. It’s boring.']],
        ['Did they take the violet?', ['', 'They made it blue. Sir likes blue.'], .3, ['', 'The violet I kept for my own work.']],
      ],
      so: [['So…', ['', 'Say na, or let me work.']], ['Well…', ['', 'You always did this. “Well”, and then nothing.']]],
      bye: 'Bye. Show me what you’re making there. I’ll tell you honestly.',
    },
    Bikram: {
      hi: [['Hi, Bikram da.', ['', 'Hm.'], .5, ['', 'You look fresh.'], {r: [['I’m sleeping now.', ['', 'Good. How is it?']], ['Can I sit?', ['', 'Sit.'], .4, ['', 'Not there. That’s his now.']]]}]],
      again: [['Hi again.', ['', 'Hm.']]],
      ask: [
        ['Anything new?', ['', 'Same desk, same chair. Next month five years.'], {r: [['Will there be cake?', ['', 'Don’t tell Joy.']], ['That’s long.', ['', 'Now the chair is good.']]]}],
        ['How’s the new one?', ['', 'He’s okay. He asks before using the printer.']],
        ['Did you miss me?', ['', 'The printer is working since you left.'], .8, ['', 'Little bit, yes.']],
      ],
      so: [['So…', ['', 'Hm.']]],
      bye: 'Hm. Go carefully.',
    },
    Rupa: {
      hi: [['Good day, Rupa.', ['', 'Good day. Visitor or st…'], .5, ['', 'Ah. Visitor.'], {r: [['It feels funny to me too.', ['', 'I nearly gave you the staff smile.']], ['I have a pass.', ['', 'Number seven. That’s the good one.']]]}]],
      again: [['Hello again.', ['', 'Visitor. I have it now.']]],
      ask: [
        ['Is anything different?', ['', 'People come with your app every week now. They don’t ask me anything.'], .4, ['', 'I don’t mind.'], {r: [['You do.', ['', 'A little. I knew all the doors.']], ['I’ll ask you something.', ['', 'You want to know the way? You?']]]}],
        ['Did anything come for me?', ['', 'A parcel. I sent it back. It said you’d left.'], {r: [['Who said?', ['', 'I said.']], ['What was in it?', ['', 'It was small and it rattled. I think, a charger.']]]}],
        ['My old extension?', ['', 'Four people called for you the first week. Then one.'], .4, ['', 'It was the bank.']],
      ],
      so: [['So…', ['', 'You can sit. The sofa is for visitors.']]],
      bye: 'Give your pass back at the gate, please. They count them.',
    },
    Tuli: {
      hi: [['Hi, Tuli. Still waiting?', ['', 'They’re at thirteen now. I’m forty-one.'], .3, ['', 'It’s moving.'], {r: [['You should just go in.', ['', 'And lose my place?']], ['They were at twelve when I left.', ['', 'You see? It’s moving.']]]}]],
      again: [['What number now?', ['', 'Thirteen. He’s a long one.']]],
      ask: [
        ['How are you?', ['', 'You left, no? How did you do it?'], ['', 'Nobody even calls me in.'], {r: [['I wrote a mail.', ['', 'That’s all? No token?']], ['I walked out.', ['', 'Through the door? Just like that?']]]}],
        ['Shall I bring you a coffee?', ['', 'You’re a guest now. Guests don’t bring coffee.'], .4, ['', 'With sugar.'], {deed: 'coffee'}],
        ['What’s the interview for?', ['', 'I forgot in March. Now it’s too late to ask.']],
      ],
      so: [['So…', ['', 'If they call forty-one, wake me.']]],
      bye: 'Bye. If you get a chair somewhere, think of me.',
    },
    Hradhe: {
      hi: [['Hello, Hradhe.', ['', 'Arre, hello! Long time! All good na?'], {r: [['All good.', ['', 'Good good. Very good. What’s good?']], ['Not bad. And you?', ['', 'First class! I have a cold.']]]}]],
      again: [['Hello again.', ['', 'Arre, hello! Long time!'], .4, ['', 'It was today, no?']]],
      ask: [
        ['Still singing?', ['', 'New song I uploaded! Seventeen people heard.'], .4, ['', 'One was me.'], {r: [['Then sixteen.', ['', 'My phone also. And my other phone.']], ['Sing it.', ['', 'Here? They’ll come running.'], .4, ['', 'To stop me.']]]}],
        ['Do I look different?', ['', 'You got thin. Or fat.'], .4, ['', 'Something.']],
        ['How’s the language course?', ['', 'They asked, “Sir, will this come in the exam?” I said, life is the exam.'], .4, ['', 'They complained.']],
      ],
      so: [['So…', ['', 'Haan, tell tell!']]],
      bye: 'Okay okay! Subscribe na!',
    },
    'Mr. Saha': {
      hi: [['Good day, Mr. Saha.', ['', 'Shh.'], .7, ['', '…Good to see you.'], {r: [['Good to see you too.', ['', 'Yes. Quietly.']], ['There’s nobody here.', ['', 'The books are.']]]}]],
      again: [['Hello.', ['', 'Shh. Hello.']]],
      ask: [
        ['Do I still owe you anything?', ['', 'You still have a book.'], {r: [['Which one?', ['', 'If you don’t remember, keep it.']], ['I’ll bring it back.', ['', 'You said that two years ago. It was also winter.']]]}],
        ['Does anybody still come?', ['', 'The new one. He reads standing up.'], .3, ['', 'I got him a chair.']],
        ['What are you reading?', ['', 'The list of who hasn’t returned what. It’s very moving.']],
      ],
      so: [['So…', ['', 'One can also sit here and say nothing. That’s what it’s for.']]],
      bye: 'Come again. And close the door slowly.',
    },
    Dipu: {
      hi: [['Hey, Dipu.', ['', 'Boss! They let you out?'], {r: [['I let myself out.', ['', 'Legend.']], ['Who fixes your phone now?', ['', 'I switch it off and on, like you taught me. I tell everybody I know coding.']]]}]],
      again: [['Hey.', ['', 'Boss! Come, come.']]],
      ask: [
        ['How’s the hostel?', ['', 'Same. New job has a hostel?'], {r: [['No. Rent.', ['', 'Rent! Who does that?']], ['Has yours got hot water yet?', ['', 'It has water.']]]}],
        ['Is Nayan any good?', ['', 'He plays like he’s saying sorry to the shuttle.'], .3, ['', 'He won, though.']],
        ['How are the classes?', ['', 'I’m there every day. Nearly inside.']],
      ],
      so: [['So…', ['', 'So, one round. Loser buys samosa.']]],
      bye: 'Bye boss! You owe me a samosa.',
    },
    Rana: {
      hi: [['Hey, Rana.', ['', 'They let you in?'], {r: [['I signed.', ['', 'With your real name? Brave.']], ['The guard likes me.', ['', 'The guard likes sweets.']]]}]],
      again: [['Hey.', ['', 'Still here? They’ll give you a desk again.']]],
      ask: [
        ['How’s Dipu?', ['', 'He told the whole wing you’re his best friend.'], .3, ['', 'He wants free food.']],
        ['Did you get a helmet?', ['', 'No. But now I have a bike.']],
        ['Did you pass?', ['', 'There’s a re-exam.'], .4, ['', 'There’s always a re-exam.']],
      ],
      so: [['So…', ['', 'You look like somebody who’ll pay for tea.']]],
      bye: 'Bye. Bring food next time.',
    },
    Guard: {
      hi: [['Hello.', ['', 'Hello hello. Your pass, you have? Good. Show off a little.']]],
      again: [['Me again.', ['', 'Pass? Joking. Go.']]],
      ask: [
        ['How’s the new boy?', ['', 'The new boy says good morning also. You never did.'], {r: [['Good morning.', ['', 'Now it’s afternoon.']], ['I was always late.', ['', 'I know. I have it in the book.']]]}],
        ['Everything all right here?', ['', 'Same gate, same road.'], .3, ['', 'Only, I got a new chair.'], {r: [['Nice chair.', ['', 'It turns. Don’t tell the office.']]]}],
        ['Do you miss me a bit?', ['', 'Every day one person less to wake up for.'], .4, ['', 'I slept very badly.']],
      ],
      so: [['So…', ['', 'Go in, go in. They close.']]],
      bye: 'Go, go.',
    },
    'Hostel guard': {
      hi: [['Good day.', ['', 'Visitors with somebody. You’re with nobody.'], {r: [['I know Dipu.', ['', 'Everybody knows Dipu. That’s not a reference.']], ['I only want to look.', ['', 'It’s a hostel. There’s a bucket and there’s boys.']]]}]],
      again: [['Good day.', ['', 'Still nobody.']]],
      ask: [['Is it quiet in there?', ['', 'It’s only quiet when they’re cooking something.']], ['Do you ever sleep?', ['', 'With one eye. The other one is on contract.']]],
      so: [['So…', ['', 'So.']]],
      bye: 'Hm.',
    },
    Sweeper: {
      hi: [['Hello.', ['', 'New shoes.'], .4, ['', 'So, new job.'], {r: [['You saw that?', ['', 'I only see shoes, all day.']], ['Only new shoes.', ['', 'Then you’ll be back.']]]}]],
      again: [['Hello.', ['', 'Lift your feet.']]],
      ask: [['How’s the new one?', ['', 'The boy at your desk drops paper also.'], .3, ['', 'Same place.']], ['Much work today?', ['', 'The leaves don’t resign.']]],
      so: [['So…', ['', 'You’re standing on the part I did.']]],
      bye: 'Walk on the side.',
    },
    Woman: {
      hi: [['Good day.', ['', 'Hm.'], .5, ['', 'You’re on time today.']]],
      again: [['Good day.', ['', 'Hm.']]],
      ask: [['Still walking here?', ['', 'It’s good for the knees.']]],
      so: [['So…', ['', 'Go in, child. They have tea now.']]],
      bye: 'Hm.',
    },
    Director: {
      hi: [], again: [['Sir.', ['', 'Yes, yes. Good. Which department?'], ['Assistant', 'Resigned, sir.']]],
      ask: [
        ['How’s the app doing, sir?', ['', 'The app is doing well. We have a new person. Same table.'], ['Assistant', 'Nayan, sir.'], ['', 'Him also.']],
        ['Could I come back one day?', ['', 'Of course! If you want to come back, there’s a form.'], ['Assistant', 'There isn’t, sir.'], {r: [['Then make one.', ['Boss', 'Write that down.'], ['Assistant', 'No, sir.']], ['I was only asking.', ['Boss', 'Good. Very good. Always ask.']]]}],
      ],
      so: [['So…', ['', 'Yes. Exactly.']]],
      bye: 'Very good. Carry on.',
    },
    Assistant: {
      hi: [['Hello.', ['', 'You still have one ID card, one lanyard and a stapler.'], {r: [['Joy has the stapler.', ['', 'I’ll write that down.']], ['I thought you’d missed me.', ['', 'I missed one ID card, one lanyard and a stapler.']]]}]],
      again: [['Hello.', ['', 'One ID card. One lanyard.']]],
      ask: [['Does he remember anybody?', ['', 'He remembers me. I stand here.']]],
      so: [['So…', ['', 'He has a meeting.']]],
      bye: 'The door, please.',
    },
    Officer: {
      hi: [['Good day.', ['', 'Notice period is one month.'], .3, ['', 'You gave one minute.'], {r: [['Can I give the rest now?', ['', 'In instalments? There’s a form.']], ['It was a long minute.', ['', 'I have it here as “04:00 to 04:01”.']]]}]],
      again: [['Good day.', ['', 'Yes? You’re not on any list.']]],
      ask: [['Is my file closed?', ['', 'It’s with somebody.'], .4, ['', 'It’s with me.']], ['Is there anything to sign?', ['', 'There’s always something to sign.']]],
      so: [['So…', ['', 'Leave it on the desk. Not that one.']]],
      bye: 'Close the door. There’s a file behind it.',
    },
    'Officer 2': {
      hi: [['Good day.', ['', 'Oh, it’s you. We still have you on the lunch list.'], .3, ['', 'I’ve been eating it.']]], again: [['Good day.', ['', 'It’s about the lunch, no?']]],
      ask: [['Who has my lunch now?', ['', 'Officially, you.']]], so: [['So…', ['', 'Don’t mention the lunch.']]], bye: 'Bye. Thank you for the rice.',
    },
    'Officer 3': {
      hi: [['Good day.', ['', 'You left on a holiday. Do you know what that did to my table?']]], again: [['Good day.', ['', 'The table still doesn’t add up.']]],
      ask: [['Can I help with the table?', ['', 'You ARE the table.']]], so: [['So…', ['', 'Let me count this again.']]], bye: 'Bye. Next time leave on a Monday.',
    },
    // Whoever has no name: anybody of them says any of it, each thing once
    teacher: {
      hi: [['Sorry to disturb.', ['', 'You don’t. They were asleep before you came.']]], again: [['Sorry.', ['', 'Come in or go out. It’s draughty.']]],
      ask: [['What’s it about today?', ['', 'Loops.'], .4, ['', 'Again.']], ['Are they any good?', ['', 'One is. I haven’t found out which.']]], so: [['So…', ['', 'Page forty, everybody.']]], bye: 'The door, please. Thank you.',
    },
    student: {
      hi: [
        ['Hi.', ['', 'Do you work here?'], {r: [['Not any more.', ['', 'Lucky.']], ['I used to.', ['', 'And you came back? Why?']]]}],
        ['Hello.', ['', 'My phone told me left, and there was the lab. Who makes these things?'], {r: [['No idea.', ['', 'Whoever it is, tell them left was right.']], ['I did.', ['', 'Sure. And I built the bus.']]]}],
        ['Hi there.', ['', 'Hi. Visitor? The good toilet is on the first floor.']],
      ], again: [['Hi.', ['', 'Hi.']], ['Hello.', ['', 'Oh, the visitor.']]],
      ask: [['Class now?', ['', 'We have one. I’m walking towards it.']], ['What’s good in the canteen?', ['', 'The chairs.']], ['Is the bus on time these days?', ['', 'It’s on its own time.']], ['How’s the course?', ['', 'I understood something on Tuesday. It passed.']]],
      so: [['So…', ['', 'I should look busy, sorry.']]], bye: 'Bye.',
    },
    reader: {
      hi: [['Hello.', ['', 'Shh. Hi.']], ['Hi.', ['', 'Is this your chair? It’s warm.']]], again: [['Hello.', ['', 'Shh.']]],
      ask: [['What are you reading?', ['', 'The same line since lunch.']], ['Exam?', ['', 'Tuesday. I’m on page six.']], ['Good book?', ['', 'It’s holding up the other book.']]], so: [['So…', ['', 'Shh.']]], bye: 'Shh. Bye.',
    },
    plain: {
      hi: [
        ['Hi.', ['', 'Hey! Weren’t you on leave?'], {r: [['I resigned.', ['', 'Oh. That’s long leave.']], ['Something like that.', ['', 'Nice. Me too, soon. I’ve been saying it for six years.']]]}],
        ['Hello.', ['', 'Oh, you left?'], .3, ['', 'I sent you a mail yesterday.'], {r: [['What about?', ['', 'Your farewell.']], ['I didn’t get it.', ['', 'No. Now I understand why.']]]}],
        ['Hi there.', ['', 'Hi. New here?'], .5, ['', 'No, wait.']],
        ['Good day.', ['', 'You look familiar. Accounts?']],
      ], again: [['Hi.', ['', 'Hi hi.']], ['Hello.', ['', 'Still here? Good.']]],
      ask: [['What’s new here?', ['', 'The printer.'], .5, ['', 'No, it’s the same one. They cleaned it.']], ['Busy?', ['', 'I will be, when he looks.']], ['How’s the coffee?', ['', 'They changed the machine. Now it’s bad in a different way.']], ['Is the Wi-Fi any better?', ['', 'The password is.']], ['Does the lift work?', ['', 'On the way down.']]],
      so: [['So…', ['', 'So. Back to it.']]], bye: 'Bye. Take me with you.',
    },
  },
  /** Pintu's first words: whether they told him not to come that night, or fetched him, or none of it. */
  pintu() {
    let k = ''; try { k = localStorage.getItem('lastday_pintu') || ''; } catch { /* then as if nothing had been */ }
    const r = {r: [['Sorry, Pintu.', ['', 'Sorry and all, no need. Sit.']], ['I was tired.', ['', 'Then sleep, no? Who resigns?']]]}, me = 'Hi, Pintu.';
    return k === 'warned' ? [me, ['', 'That night you told me, don’t come.'], ['', 'Next morning, only you didn’t come.'], .9, ['', 'Leave it. Did you eat?'], r] : k === 'saved' ? [me, ['', 'I wrote “see you tomorrow”, bro. I came also. I kept your tea.'], .9, ['', 'It got cold.'], r] : [me, ['', 'Bro! No call, no message, straight you came?'], r];
  },
  /** What Pintu says without being asked, when they stand about near him. */
  OWN: [['Don’t touch anything, bro. You’re a guest. Guests get blamed first.'], ['Your chair makes the same noise with him.'], ['I told Nayan you wrote it all in one night. Don’t spoil it.'], ['Somebody asked me about your code. I said, “It’s art.” He went away.']],
  /** What they hear when they come near people who are among themselves. */
  CHATS: [
    {id: 'v1', who: ['Joy', 'Mampi'], l: [['Joy', 'We should give them something na? Samosa?'], ['Mampi', 'You ate it.']]},
    {id: 'v2', who: ['Joy', 'Bikram'], l: [['Joy', 'At least say you’re happy to see them.'], ['Bikram', 'I said hm.']]},
    {id: 'v3', who: ['Mampi', 'Bikram'], l: [['Mampi', 'Nayan asked who is the oldest here.'], ['Bikram', 'What did you say?'], ['Mampi', 'The printer.']]},
    {id: 'v4', who: ['Director', 'Assistant'], l: [['Boss', 'Who was that?'], ['Assistant', 'The app, sir.'], ['Boss', 'It has got tall.']]},
    {id: 'v5', who: ['Officer', 'Officer 2'], l: [['Officer', 'Is a visitor allowed to have an opinion?'], ['Officer', 'Only in the book at the gate.']]},
    {id: 'v6', who: ['Joy', 'Bikram'], at: [1112, 1440], l: [['Joy', 'Whole day what do they do in the new place?'], ['Bikram', 'Same thing.'], ['Joy', 'So sad.'], .5, ['Bikram', 'Pass the peanuts.']]},
    {id: 'v7', who: ['Dipu', 'Rana'], at: [1112, 1440], l: [['Rana', 'This is your third potato.'], ['Dipu', 'I’m eating for the guest.']]},
  ],
  /** Of the old ones, those which only have to do with themselves. */
  KEEP: new Set([1, 2, 4, 7, 63, 65, 70]),
  TOGETHER: [['Joy', 'Arre, see who came!'], ['Mampi', 'Now we have to be nice?'], ['Bikram', 'Till six.']],
  FIRE: [['Dipu', 'Guest gets the warm side.'], ['Joy', 'Guest gets the smoke.'], .4, ['Bikram', 'Sit.']],
  DOOR: 'Ah, yes! Good to see you. Which department?',
  /** On the wheel of the normal campus, and as good here: playing, coffee, somebody who isn't well. */
  SAME: /badminton|volleyball|next turn|Step in|3v3|rotation|one round|Let’s play|okay\?|Friendly dog/,

  over(wrap) {
    const T = Talk, was = new Set(JSON.stringify([T.badminton, T.badmintonPlay, T.volleyball, T.volleyballPlay, T.sportPickup, T.sportSwitch, T.wrongSide]).match(/"(?:[^"\\]|\\.)*"/g).map(q => JSON.parse(q)));
    for (const k of Object.keys(Answers)) if (!was.has(k)) delete Answers[k];
    Answers[this.DOOR] = [['I resigned.', ['Assistant', 'By mail, sir.'], ['Boss', 'Very good. Carry on.']], ['I made the app, sir.', ['Boss', 'Ah, the app! We have a person for that.'], ['Assistant', 'This was the person, sir.'], ['Boss', 'Very good. Carry on.']]];
    T.chats = [...T.chats.filter(c => this.KEEP.has(c.id)), ...this.CHATS]; T.class = [[['Teacher', 'Sit at the back if you like. You’ll be the only one listening.']], [['Teacher', 'We have a visitor. Everybody look awake.']], [['A voice', 'Is that the inspector?'], ['Teacher', 'No. Sit straight anyway.']]];
    T.follow = [['Yes? Do you want something?', 'Are you lost? You worked here.'], ['You can also walk beside me, you know.', 'Is this about the stapler?'], ['Okay, now it’s strange.']];
    T.eveHi = [[['', 'Good evening. Six o’clock, I’m gone.']]]; T.passBye = ['Bye! Nice to see you.', 'Go home, you don’t even work here!', 'Good night! Come again.', 'Bye, visitor.'];
    T.after630 = [[['', 'You’re free, and you’re still here at this hour?']], [['', 'Hey, the visitor! Staying for a round?']], [['', 'Everybody ran at six. Only you came back.']]];
    T.eveBye = ['Bye, good night.', 'Good night.']; T.eveByeReply = ['Good night!', 'Bye! Come again.', 'Good night. Get home safe.'];
    for (const k of ['stuff', 'phoneWatch', 'phoneAsk']) T.bonfire[k] = T.bonfire[k].filter(q => !/"k":|3:03|ghost|with you/.test(JSON.stringify(q)));
    T.badminton.packUp = ['We’re off to the hostel. You also go home now.', 'Packing up. Good game, visitor.'];
    Folk.BOSS_KNOCK_LINES = [['Assistant', 'Visitors by appointment. You had one.'], ['Assistant', 'He says he’s not here.']]; Folk.BOSS_THROW_LINES = ['You don’t even work here.', 'And I was nearly going to miss you.']; Folk.BOSS_THROW_DARK = Folk.BOSS_THROW_LINES;
    Folk.bossThrowCount = 1; this.P.Pintu.hi = [this.pintu()]; Ponit.own = () => { const q = this.OWN.find((q, i) => !Folk.told.has('own' + i)); if (!q) return null; Folk.told.add('own' + this.OWN.indexOf(q)); return [['Pintu', q[0]]]; };
    // She only takes her walk; the card in the grass and the door without a number are of another time
    Object.defineProperty(Fortune, 'known', {get: () => 0}); Fortune.hailed = true; Fortune.offer = p => ({p: [p.x, p.y + 1.3, p.v], text: 'Talk', do: () => Folk.open(p, Folk.w)}); Hostel.card = 'none';
    Hostel.lines = () => { const g = Hostel.guard; if (g && !g.off) { Folk.open(g, Folk.w, true); this.greet(g); } else Folk.say(['', 'Nobody opens.']); };
    wrap(Folk, 'ask', w_ => this.ask(w_)); wrap(Folk, 'listen', (w_, dt, w) => { if (!this.meet(w)) w_(dt, w); }); wrap(Folk, 'boss', (w_, dt, w) => this.boss(w_, dt, w));
  },

  // ---- Talking: the wheel holds what they really say, not "Ask something" ----
  id(g, p = g.p) { return this.P[p.id] ? p.id : this.P[g.key] ? g.key : ['badminton', 'volleyball', 'bonfirePhone', 'Sage', 'unseen'].includes(g.key) ? '' : p.name === 'Student' ? 'student' : 'plain'; },
  /** What's left of a list, kept by whose list it is: a second colleague doesn't say the same again. */
  left(id, k) { return this.P[id][k].map((q, i) => [q, `v${id}${k}${i}`]).filter(q => !Folk.told.has(q[1])); },
  say(p, [q, key]) { Folk.sayer = p.name; Folk.answer(q, key); },
  greet(p = Folk.with.p) {
    const g = Folk.with, id = this.id(g, p), l = this.left(id, 'hi'), met = p.seen_; g.hi = p.seen_ = true; for (const q of g.g) if (q.id) Folk.spoken.add(q.id);
    const crowd = !this.P[p.id], a = this.P[id].again; this.say(p, l.length && !(crowd && met) ? l[crowd ? floor(random() * l.length) : 0] : [a[floor(random() * a.length)], '']);
  },
  ask(was) {
    const F = Folk, g = F.with; if (!g) return; if (g.rainChoices) { was(); return; }
    const id = this.id(g), open = Wheel.open; if (!id) { Wheel.open = l => { Wheel.open = open; Wheel.open(l.filter(q => !/rude|ghost|What are you doing here/.test(q.s))); }; try { was(); } finally { Wheel.open = open; } return; }
    const bye = {s: 'Bye.', do: () => { const k = `v${id}bye`, first = !F.told.has(k); if (this.P[g.p.id]) F.told.add(k); g.over = true; F.words(['Me', 'Bye.'], .25, [g.p.name, first ? this.P[id].bye : 'Bye.']); F.say(() => F.close()); }};
    const r = g.next ? g.next.map(q => [q, '']) : F.answers(F.said), to = F.sayer; g.next = null; F.said = ''; g.kind = '';
    if (r.length) { Wheel.open([...r.slice(0, 4).map(([q, k]) => ({s: q[0], do: () => { F.sayer = to; F.answer(q, k); }})), bye]); return; }
    if (g.asked && !g.hi) { F.close(); return; }
    // What the normal campus would offer, for the games
    let same = []; if (!g.asked) { Wheel.open = l => { same = l.filter(q => this.SAME.test(q.s)); }; try { was(); } finally { Wheel.open = open; } if (F.with !== g) return; }
    if (g.p.id === 'Tuli' && Bag.has('coffee')) same.unshift({s: 'Give coffee to Tuli.', do: () => this.coffee()});
    if (g.p.id === 'Nayan') same = Nayan.offers();
    const who = [g.p, ...g.g.filter(p => p !== g.p && this.P[p.id])], asks = who.flatMap(p => this.left(this.id(g, p), 'ask').map(q => ({p, q}))), some = same.slice(0, 2);
    if (!this.P[g.p.id]) asks.sort(() => random() - .5); // a group: something for everybody, the one they look at first
    else if (who.length > 1) { const n = new Map(); for (const a of asks) { a.n = n.get(a.p) || 0; n.set(a.p, a.n + 1); } asks.sort((a, b) => a.n - b.n); }
    const l = [...some, ...(g.hi ? [] : [{s: 'Say hi.', do: () => this.greet()}])], seen = new Set();
    for (const {p, q} of asks) { if (l.length >= (g.hi ? 4 : 3) + some.length || l.length >= 5) break; if (seen.has(q[0][0])) continue; seen.add(q[0][0]); l.push({s: q[0][0], do: () => this.say(p, q)}); }
    if (l.length === some.length && !g.so) { const a = this.P[id].so; l.push({s: 'So…', do: () => { g.so = true; this.say(g.p, [a[floor(random() * a.length)], '']); }}); }
    Wheel.open([...l, bye]);
  },
  coffee() {
    const empty = (Bag.coffeeMeta?.fill ?? 1) <= .05; Bag.drop('coffee');
    if (empty) { Folk.words(['Me', 'Here. Got you a—'], .25, ['Tuli', 'This cup is empty.'], .4, ['Tuli', 'It’s the thought, no?']); return; }
    Folk.errand = 'done'; Folk.words(['Me', 'Here. Your coffee.'], .3, ['Tuli', 'Even now you bring me coffee.'], ['Tuli', 'They should’ve kept you.']);
  },

  // ---- What they say on their own ----
  /** The first time they come in to the three of them, and to the fire. */
  meet(w) {
    if (Folk.with || Folk.now || Folk.lines.length || Desk.on || /\b(title|touring)\b/.test(document.body.className)) return false;
    const by = (...ids) => ids.every(id => { const p = Folk.by[id]; return p && !p.off && !p.path && abs(p.y - w.y) < 1 && hypot(p.x - w.x, p.v - w.v) < 7; });
    for (const [k, l, ids] of [['vthree', this.TOGETHER, ['Joy', 'Mampi', 'Bikram']], ['vfire', this.FIRE, ['Dipu', 'Joy', 'Bikram']]]) {
      if (Folk.told.has(k) || !by(...ids) || !ids.some(id => Folk.canSee(Folk.by[id], w, -1))) continue; Folk.told.add(k); Folk.say(...l); return true;
    }
    return false;
  },
  /** The Director is glad to see them, whoever they are, and nobody throws a guest out for standing there. */
  boss(was, dt, w) {
    const F = Folk, d = F.by.Director; if (F.bossBanLeft > 0 || F.bossKickSoon > 0 || F.bossFinalKickT > 0 || d.kickedT > 0) { was(dt, w); return; }
    const inn = !d.off && !d.path && w.f === 2 && abs(w.y - d.y) < 1 && (d.at === 'boss' ? w.x > 7 && w.x < 15.6 && w.v > .2 && w.v < 5.1 : d.at === 'head' && w.x > 9.6 && w.v > 5.6 && w.v < 11);
    if (!inn) { this.in = 0; return; } if (F.with || F.now || F.lines.length) return; const t = this.in || 0, n = this.in = t + dt, at = q => t < q && n >= q;
    if (d.at === 'head') { if (at(.6)) F.say(['Boss', 'We are in a meeting. Sit, sit. No, don’t.']); return; }
    if (at(.9) && !F.told.has('vboss')) { F.told.add('vboss'); F.faces(d, w, 8, ['Boss', this.DOOR]); }
    if (at(26)) F.say(['Assistant', 'He has a meeting, sir. I mean, not sir. You.']);
  },
};
