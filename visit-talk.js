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
        ['How’s the new one?', ['', 'The new boy is good. But he also uses the black screen. I didn’t say anything.'], {r: [['You could tell him.', ['', 'Then he’ll explain it to me for one hour, bro.']], ['Good. Say nothing.', ['', 'See, I’m learning.']]]}],
        ['Still scared of git?', ['', 'I learnt git pull. Only pull.'], {r: [['And push?', ['', 'Push I will learn next year.']], ['I’m proud of you.', ['', 'Bro write that on paper. I’ll show my mother.']]]}],
        ['Is my code still running?', ['', 'Running fine bro. We don’t touch it.'], .3, ['', 'If it stops, who will fix it?']],
        ['What’s new?', ['', 'You tell. New place, they give lunch?'], {r: [['They do.', ['', 'Every day? Free?'], .5, ['', '…Do they need somebody for maths?']], ['No.', ['', 'Then why did you go, bro?']], ['There is no new place.', ['', 'Oh.'], .5, ['', 'Then today’s lunch is from my side. Till eighty rupees.']]]}],
      ],
      so: [['So…', ['', 'So. Tea?']], ['Well…', ['', 'Sit, sit. What’s the hurry?']]],
      bye: 'Message me when you reach home.',
    },
    Joy: {
      hi: [['Hi, Joy.', ['', 'Hey, you survived!'], ['', 'We did your farewell also. You didn’t come. Cake was very good.'], {r: [['What did it say on the cake?', ['', 'Your name. One letter was wrong.']], ['You had it without me?', ['', 'Then what, we should waste the cake?']]]}]],
      again: [['Hi again.', ['', 'You are roaming more than the Guard.']], ['Hi, Joy.', ['', 'Cake is finished, I told you.']]],
      ask: [
        ['Who has my drawer now?', ['', 'Me. They told me to clean it.'], ['', 'I found my own stapler.'], {r: [['I was going to give it back.', ['', 'After two years?']], ['That was my stapler.', ['', 'My name is written on it. I wrote it only because of you.']]]}],
        ['How’s Nayan?', ['', 'He brings tiffin from home.'], .3, ['', 'And he locks it. What did you tell him about me?']],
        ['How are you?', ['', 'Same. How is it there? Free lunch and all?'], {r: [['It’s okay.', ['', 'Okay is good. Okay is very good.']], ['I miss the tea here.', ['', 'I also miss it. You used to pay.']]]}],
      ],
      so: [['So…', ['', 'So what? You came to stand only?']], ['Well…', ['', 'Sit na. Not that chair, that one is broken.']]],
      bye: 'Go, before I get you some work.',
    },
    Mampi: {
      hi: [['Hi, Mampi.', ['', 'Who sends a resignation at four in the morning?'], ['', 'With three spelling mistakes.'], {r: [['I was in a hurry.', ['', 'We saw.']], ['You read it?', ['', 'Everybody read it. First I corrected it.']]]}]],
      again: [['Hi again.', ['', 'See the wire! It’s still there.']], ['Me again.', ['', 'Yes, I can see. New shirt?']]],
      ask: [
        ['What are you drawing?', ['', 'I made the button round. You would have fought with me.'], {r: [['How round?', ['', 'Full round.']], ['I would have lost.', ['', 'Yes. After two days.']]]}],
        ['How’s the new one?', ['', 'Nayan says yes to everything.'], .4, ['', 'Nobody fights with me now. It’s boring.']],
        ['Did they take the violet?', ['', 'They made it blue. Sir likes blue.'], .3, ['', 'The violet I kept for my own work.']],
      ],
      so: [['So…', ['', 'Say na. Or let me work.']], ['Well…', ['', 'You always do this. “Well”, and then nothing.']]],
      bye: 'Bye. Send me what you are making there. I’ll tell you honestly.',
    },
    Bikram: {
      hi: [['Hi, Bikram da.', ['', 'Hm.'], .5, ['', 'You look fresh.'], {r: [['I’m sleeping now.', ['', 'Good. How is it?']], ['Can I sit?', ['', 'Sit.'], .4, ['', 'Not there. That’s his now.']]]}]],
      again: [['Hi again.', ['', 'Hm.']]],
      ask: [
        ['Anything new?', ['', 'Same desk, same chair. Next month five years.'], {r: [['Will there be cake?', ['', 'Don’t tell Joy.']], ['That’s long.', ['', 'Now the chair is good.']]]}],
        ['How’s the new one?', ['', 'He’s okay. He asks before using the printer.']],
        ['Did you miss me?', ['', 'After you left, the printer started working.'], .8, ['', 'Yes. Little bit.']],
      ],
      so: [['So…', ['', 'Hm.']]],
      bye: 'Hm. Go safely.',
    },
    Rupa: {
      hi: [['Hello, Rupa.', ['', 'Hello. Visitor or st…'], .5, ['', 'Ah. Visitor.'], {r: [['For me also it’s strange.', ['', 'I was going to scold you for being late.']], ['I have a pass.', ['', 'Number seven. That one has a good clip.']]]}]],
      again: [['Hello again.', ['', 'Yes, visitor. Now I’ll remember.']]],
      ask: [
        ['Is anything different?', ['', 'Now people come with your app. Nobody asks me the way.'], .4, ['', 'It’s okay. Less talking.'], {r: [['You liked it, no?', ['', 'Yes. I knew every door here.']], ['I’ll ask you something.', ['', 'You will ask ME the way? You worked here!']]]}],
        ['Did anything come for me?', ['', 'One parcel came. I sent it back.'], {r: [['Why?', ['', 'You left. That is the rule.']], ['What was in it?', ['', 'Small box. I shook it once. I think it’s a charger.']]]}],
        ['My old extension?', ['', 'First week four people called for you. After that, one.'], .4, ['', 'The bank. For a loan.']],
      ],
      so: [['So…', ['', 'Please sit. Now you are allowed on the sofa.']]],
      bye: 'Please give the pass back at the gate. They count.',
    },
    Tuli: {
      hi: [['Hi, Tuli. Still waiting?', ['', 'Now thirteen is going. I’m forty-one.'], .3, ['', 'It’s moving.'], {r: [['You should just go in.', ['', 'And if I lose my turn?']], ['They were at twelve when I left.', ['', 'You see? It’s moving.']]]}]],
      again: [['What number now?', ['', 'Still thirteen. That one talks a lot.']]],
      ask: [
        ['How are you?', ['', 'You left, no? How did you do it?'], ['', 'Me they are not even calling inside.'], {r: [['I wrote a mail.', ['', 'That’s all? No token, nothing?']], ['I walked out.', ['', 'From the door? Simply?']]]}],
        ['Shall I bring you a coffee?', ['', 'You are a guest now. How can I send you for coffee?'], .4, ['', 'Two sugar.'], {deed: 'coffee'}],
        ['What’s the interview for?', ['', 'I forgot in March. Now how to ask?']],
      ],
      so: [['So…', ['', 'If they call forty-one, please wake me.']]],
      bye: 'Bye. If there is a job there, tell me.',
    },
    Hradhe: {
      hi: [['Hello, Hradhe.', ['', 'Arre, hello! Long time! All good na?'], {r: [['All good.', ['', 'Good good. Very good. Tell me something!']], ['Not bad. And you?', ['', 'First class! Only cough, cold and back pain.']]]}]],
      again: [['Hello again.', ['', 'Arre, hello! Long time!'], .4, ['', 'Oh, we met just now, no?']]],
      ask: [
        ['Still singing?', ['', 'I uploaded a new song! Seventeen people heard it.'], .4, ['', 'One was me.'], {r: [['Then sixteen.', ['', 'I have two phones. So fifteen.']], ['Sing it.', ['', 'Here? Everybody will come running.'], .4, ['', 'To stop me.']]]}],
        ['Do I look different?', ['', 'You got thin. Or fat.'], .4, ['', 'Something.']],
        ['How’s the language course?', ['', 'They asked, “Sir, will this come in the exam?” I said, life is an exam.'], .4, ['', 'They complained.']],
      ],
      so: [['So…', ['', 'Haan, tell tell!']]],
      bye: 'Okay okay! Subscribe na!',
    },
    'Mr. Saha': {
      hi: [['Hello, Mr. Saha.', ['', 'Shh.'], .7, ['', '…Good to see you.'], {r: [['Good to see you also, sir.', ['', 'Yes. Slowly.']], ['There’s nobody here.', ['', 'The books are there.']]]}]],
      again: [['Hello.', ['', 'Shh. Hello.']]],
      ask: [
        ['Do I still owe you anything?', ['', 'You still have a book.'], {r: [['Which one?', ['', 'If you don’t remember, keep it.']], ['I’ll bring it back.', ['', 'You said that two years ago. It was also winter.']]]}],
        ['Does anybody still come?', ['', 'The new one. He reads standing up.'], .3, ['', 'I brought one chair for him.']],
        ['What are you reading?', ['', 'List of pending books. It’s a very sad story.']],
      ],
      so: [['So…', ['', 'You can also sit and not talk. That’s why there is a library.']]],
      bye: 'Come again. And close the door slowly.',
    },
    Dipu: {
      hi: [['Hey, Dipu.', ['', 'Boss! You came!'], {r: [['Of course.', ['', 'I told Rana you’ll come. Now he has to give me ten rupees.']], ['Who fixes your phone now?', ['', 'I switch it off and on, like you taught me. Now everybody comes to me to get their phone fixed.']]]}]],
      again: [['Hey.', ['', 'Boss! Come, come.']]],
      ask: [
        ['How’s the hostel?', ['', 'Same. New job has a hostel?'], {r: [['No. I pay rent.', ['', 'Rent! And food also?']], ['You have hot water now?', ['', 'We have water.']]]}],
        ['Is Nayan any good?', ['', 'He says sorry to the shuttlecock.'], .3, ['', 'But he won.']],
        ['How are the classes?', ['', 'I go every day. Till the door only.']],
      ],
      so: [['So…', ['', 'So, one round. Loser buys samosa.']]],
      bye: 'Bye boss! One samosa is pending.',
    },
    Rana: {
      hi: [['Hey, Rana.', ['', 'They let you in?'], {r: [['I signed.', ['', 'With your real name? I never do that.']], ['The guard likes me.', ['', 'The guard likes sweets.']]]}]],
      again: [['Hey.', ['', 'Still here? They’ll give you work again.']]],
      ask: [
        ['How’s Dipu?', ['', 'He tells everybody you’re his best friend.'], .3, ['', 'He wants free food.']],
        ['Did you get a helmet?', ['', 'No. But now I have a bike.']],
        ['Did you pass?', ['', 'I have to write it again.'], .4, ['', 'Everybody has to write it again.']],
      ],
      so: [['So…', ['', 'You’ll pay for the tea na?']]],
      bye: 'Bye. Bring food next time.',
    },
    Guard: {
      hi: [['Hello.', ['', 'Hello hello. You have your pass? Good. Now you look like a VIP.']]],
      again: [['Me again.', ['', 'Pass? Joking, joking. Go.']]],
      ask: [
        ['How’s the new boy?', ['', 'He wishes me every morning. You never did.'], {r: [['Good morning.', ['', 'Now it’s afternoon.']], ['I was always late.', ['', 'I know. I have it in the book.']]]}],
        ['Everything all right here?', ['', 'Same gate, same road.'], .3, ['', 'Only, I got a new chair.'], {r: [['Nice chair.', ['', 'It turns. Don’t tell the office.']]]}],
        ['Do you miss me a bit?', ['', 'No. Every day one person less to wait for.'], .4, ['', 'Not nice. I couldn’t sleep properly.']],
      ],
      so: [['So…', ['', 'Go in, go in. They’ll close.']]],
      bye: 'Go, go.',
    },
    'Hostel guard': {
      hi: [['Hello.', ['', 'Visitors only with a student. Where is your student?'], {r: [['I know Dipu.', ['', 'Everybody knows Dipu. That is the problem.']], ['I only want to look.', ['', 'What is there to see? Boys and buckets.']]]}]],
      again: [['Hello.', ['', 'Still no student?']]],
      ask: [['Is it quiet in there?', ['', 'When it’s quiet, they are cooking something. Then I go and check.']], ['Do you ever sleep?', ['', 'I don’t sleep. I only close my eyes and think.']]],
      so: [['So…', ['', 'So.']]],
      bye: 'Hm.',
    },
    Sweeper: {
      hi: [['Hello.', ['', 'New shoes.'], .4, ['', 'So, new job.'], {r: [['You saw that?', ['', 'I only see shoes, all day.']], ['Same job, new shoes.', ['', 'Then they pay you well.']]]}]],
      again: [['Hello.', ['', 'Lift your feet, please.']]],
      ask: [['How’s the new one?', ['', 'He also throws paper on the floor.'], .3, ['', 'Same place where you did.']], ['Much work today?', ['', 'The trees don’t take holiday.']]],
      so: [['So…', ['', 'You are standing where I just cleaned.']]],
      bye: 'Walk on the side.',
    },
    Woman: {
      hi: [['Hello.', ['', 'Hm.'], .5, ['', 'Today you came in time.']]],
      again: [['Hello.', ['', 'Hm.']]],
      ask: [['Still walking here?', ['', 'Doctor told me. For the knees.']]],
      so: [['So…', ['', 'Go inside, child. Now there is tea.']]],
      bye: 'Hm.',
    },
    Boss: {
      hi: [], again: [['Sir.', ['', 'Yes, yes. Good. Which department?'], ['Assistant', 'They resigned, sir.']]],
      ask: [
        ['How’s the app doing, sir?', ['', 'The app is doing well. We have a new person. Same table.'], ['Assistant', 'Nayan, sir.'], ['', 'Him also.']],
        ['Could I come back one day?', ['', 'Why not! There is a form for that.'], ['Assistant', 'There is no form, sir.'], {r: [['Then make one.', ['Boss', 'Write that down.'], ['Assistant', 'No, sir.']], ['I was only asking.', ['Boss', 'Very good. You should always ask.']]]}],
      ],
      so: [['So…', ['', 'Yes. Exactly.']]],
      bye: 'Very good. Carry on.',
    },
    Assistant: {
      hi: [['Hello.', ['', 'One ID card, one lanyard and one stapler are still with you.'], {r: [['Joy has the stapler.', ['', 'I’ll write that down.']], ['You didn’t miss me?', ['', 'I missed one ID card, one lanyard and one stapler.']]]}]],
      again: [['Hello.', ['', 'One ID card. One lanyard.']]],
      ask: [['Does he remember anybody?', ['', 'He remembers me. Because I’m standing here.']]],
      so: [['So…', ['', 'He has a meeting.']]],
      bye: 'The door, please.',
    },
    Officer: {
      hi: [['Hello.', ['', 'Notice period is one month.'], .3, ['', 'You gave us one minute.'], {r: [['Can I give the rest now?', ['', 'In instalments? For that also there is a form.']], ['It was a long minute.', ['', 'Here it is written, 04:00 to 04:01.']]]}]],
      again: [['Hello.', ['', 'Yes? Your name is not in any list.']]],
      ask: [['Is my file closed?', ['', 'It is with one officer.'], .4, ['', 'Me.']], ['Is there anything to sign?', ['', 'There is always something to sign. Sit.']]],
      so: [['So…', ['', 'Keep it on the table. Not that table.']]],
      bye: 'Close the door slowly. One file is behind it.',
    },
    'Officer 2': {
      hi: [['Hello.', ['', 'Oh, it’s you. Your name is still in the lunch list.'], .3, ['', 'I’m eating it.']]], again: [['Hello.', ['', 'You came for the lunch, no?']]],
      ask: [['Who has my lunch now?', ['', 'On paper, you.']]], so: [['So…', ['', 'Please don’t tell anybody about the lunch.']]], bye: 'Bye. Thank you for the rice.',
    },
    'Officer 3': {
      hi: [['Hello.', ['', 'You resigned on a holiday! My full table went wrong.']]], again: [['Hello.', ['', 'Still the total is not matching.']]],
      ask: [['Can I help with the table?', ['', 'You are the mistake in the table.']]], so: [['So…', ['', 'Wait, let me count again.']]], bye: 'Bye. Next time resign on a Monday.',
    },
    // Whoever has no name: anybody of them says any of it, each thing once
    teacher: {
      hi: [['Sorry to disturb.', ['', 'No no, come. They were already sleeping.']]], again: [['Sorry.', ['', 'Come in or go out. The AC is on.']]],
      ask: [['What are you teaching today?', ['', 'Loops.'], .4, ['', 'Again.']], ['Are they any good?', ['', 'One is very good. I don’t know which one.']]], so: [['So…', ['', 'Page forty, everybody.']]], bye: 'The door, please. Thank you.',
    },
    student: {
      hi: [
        ['Hi.', ['', 'Do you work here?'], {r: [['Not any more.', ['', 'Lucky you.']], ['I used to.', ['', 'And you came back? Why?']]]}],
        ['Hello.', ['', 'The app said left, and the lab was really there! Who made this?'], {r: [['No idea.', ['', 'If you find them, say thank you from me.']], ['I did.', ['', 'Haan haan. And I made the bus.']]]}],
        ['Hi there.', ['', 'Hi. Visitor? The clean washroom is on the first floor.']],
      ], again: [['Hi.', ['', 'Hi.']], ['Hello.', ['', 'Oh, the visitor.']]],
      ask: [['Class now?', ['', 'It started already. I’m going slowly.']], ['What’s good in the canteen?', ['', 'The fan.']], ['Is the bus on time these days?', ['', 'It has its own time.']], ['How’s the course?', ['', 'On Tuesday I understood something. Now I forgot.']]],
      so: [['So…', ['', 'Sorry, sir is looking. I have to look busy.']]], bye: 'Bye.',
    },
    reader: {
      hi: [['Hello.', ['', 'Shh. Hi.']], ['Hi.', ['', 'Is this your chair? Somebody was sitting here, it’s warm.']]], again: [['Hello.', ['', 'Shh.']]],
      ask: [['What are you reading?', ['', 'Same line, from lunch time.']], ['Exam?', ['', 'On Tuesday. I’m on page six.']], ['Good book?', ['', 'Very good. I’m sleeping on it.']]], so: [['So…', ['', 'Shh.']]], bye: 'Shh. Bye.',
    },
    plain: {
      hi: [
        ['Hi.', ['', 'Hey! Weren’t you on leave?'], {r: [['I resigned.', ['', 'Oh. That is a long leave.']], ['Something like that.', ['', 'Nice. I’ll also resign soon. Six years I’m saying this.']]]}],
        ['Hello.', ['', 'Oh, you left?'], .3, ['', 'I sent you a mail yesterday.'], {r: [['What about?', ['', 'About your farewell.']], ['I didn’t get it.', ['', 'Oh! That’s why you didn’t reply.']]]}],
        ['Hi there.', ['', 'Hi. New joining?'], .5, ['', 'Wait… you left, no?']],
        ['Hello.', ['', 'I have seen you somewhere. Accounts?']],
      ], again: [['Hi.', ['', 'Hi hi.']], ['Hello.', ['', 'Still here? Good.']]],
      ask: [['What’s new here?', ['', 'The printer.'], .5, ['', 'Sorry, it’s the same one. They only cleaned it.']], ['Busy?', ['', 'If the Boss comes, yes.']], ['How’s the coffee?', ['', 'They changed the machine. Now it’s bad in a new way.']], ['Is the Wi-Fi any better?', ['', 'The password is better. Now nobody knows it.']], ['Does the lift work?', ['', 'Going down, yes.']]],
      so: [['So…', ['', 'So… I have to finish this file.']]], bye: 'Bye. If there is a vacancy, call me.',
    },
  },
  /** Pintu's first words: whether they told him not to come that night, or fetched him, or none of it. */
  pintu() {
    let k = ''; try { k = localStorage.getItem('lastday_pintu') || ''; } catch { /* then as if nothing had been */ }
    const r = {r: [['Sorry, Pintu.', ['', 'Sorry and all, no need. Sit.']], ['I was tired.', ['', 'Tired means you sleep. Who resigns for that?']]]}, me = 'Hi, Pintu.';
    return k === 'warned' ? [me, ['', 'That night you told me, don’t come tomorrow.'], ['', 'I came. You only didn’t come.'], .9, ['', 'Leave it. Did you eat?'], r] : k === 'saved' ? [me, ['', 'I wrote “see you tomorrow”, bro. I came also. I kept your tea.'], .9, ['', 'It got cold.'], r] : [me, ['', 'Bro! No call, no message, straight you came?'], r];
  },
  /** What Pintu says without being asked, when they stand about near him. */
  OWN: [['Bro don’t touch anything. If it breaks, first they’ll blame the guest.'], ['Your chair is still making that noise.'], ['I told Nayan you wrote it all in one night. Don’t spoil it.'], ['Somebody asked me about your code. I said, “It’s art.” After that he didn’t ask.']],
  /** What they hear when they come near people who are among themselves. */
  CHATS: [
    {id: 'v1', who: ['Joy', 'Mampi'], l: [['Joy', 'We should give them something na? Samosa?'], ['Mampi', 'You ate it.']]},
    {id: 'v2', who: ['Joy', 'Bikram'], l: [['Joy', 'At least say you are happy to see them.'], ['Bikram', 'I said hm.']]},
    {id: 'v3', who: ['Mampi', 'Bikram'], l: [['Mampi', 'Nayan asked who is the oldest here.'], ['Bikram', 'What did you say?'], ['Mampi', 'The printer.']]},
    {id: 'v4', who: ['Boss', 'Assistant'], l: [['Boss', 'Who was that?'], ['Assistant', 'The app, sir.'], ['Boss', 'It became so tall.']]},
    {id: 'v5', who: ['Officer', 'Officer 2'], l: [['Officer', 'Can a visitor give a complaint?'], ['Officer 2', 'Only in the book at the gate. Nobody reads it.']]},
    {id: 'v6', who: ['Joy', 'Bikram'], at: [1112, 1440], l: [['Joy', 'What do they do there the whole day?'], ['Bikram', 'Same thing.'], ['Joy', 'So sad.'], .5, ['Bikram', 'Pass the peanuts.']]},
    {id: 'v7', who: ['Dipu', 'Rana'], at: [1112, 1440], l: [['Rana', 'That is your third potato.'], ['Dipu', 'This one is the guest’s share.']]},
  ],
  /** Of the old ones, those which only have to do with themselves. */
  KEEP: new Set([1, 2, 4, 7, 63, 65, 70]),
  TOGETHER: [['Joy', 'Arre, see who came!'], ['Mampi', 'Now we have to be nice?'], ['Bikram', 'Till six.']],
  FIRE: [['Dipu', 'Guest will sit on this side. It’s warm.'], ['Joy', 'The smoke is also going to that side.'], .4, ['Bikram', 'Sit.']],
  DOOR: 'Ah, come, come! Good to see you. Which department?',
  /** On the wheel of the normal campus, and as good here: playing, coffee, somebody who isn't well. */
  SAME: /badminton|volleyball|Can I play|Play now|three-three|one game|Let’s play|okay\?|Friendly dog/,

  over(wrap) {
    const T = Talk, was = new Set(JSON.stringify([T.badminton, T.badmintonPlay, T.volleyball, T.volleyballPlay, T.sportPickup, T.sportSwitch, T.wrongSide]).match(/"(?:[^"\\]|\\.)*"/g).map(q => JSON.parse(q)));
    for (const k of Object.keys(Answers)) if (!was.has(k)) delete Answers[k];
    Answers[this.DOOR] = [['I resigned.', ['Assistant', 'On mail, sir. At four in the morning.'], ['Boss', 'Very good. Carry on.']], ['I made the app, sir.', ['Boss', 'Ah, the app! For that we have one person.'], ['Assistant', 'This is that person, sir.'], ['Boss', 'Very good. Carry on.']]];
    T.chats = [...T.chats.filter(c => this.KEEP.has(c.id)), ...this.CHATS]; T.class = [[['Teacher', 'Please sit at the back. At least one person will listen.']], [['Teacher', 'We have a visitor. Everybody please wake up.']], [['A voice', 'Is that the inspection team?'], ['Teacher', 'No. But sit properly.']]];
    T.follow = [['Yes? Do you want something?', 'You forgot the way? You worked here!'], ['You can walk with me also, no problem.', 'I don’t have your stapler.'], ['Okay, now it’s little strange.']];
    T.eveHi = [[['', 'Good evening. It’s six, I’m going.']]]; T.passBye = ['Bye! Nice to see you.', 'Go home yaar, you don’t even work here!', 'Good night! Come again.', 'Bye, visitor.'];
    T.after630 = [[['', 'You are free now, and still you are here at this time?']], [['', 'Arre, visitor! You’ll play one round?']], [['', 'At six everybody ran home. Only you came back.']]];
    T.eveBye = ['Bye, good night.', 'Good night.']; T.eveByeReply = ['Good night!', 'Bye! Come again.', 'Good night. Go safely.'];
    for (const k of ['stuff', 'phoneWatch', 'phoneAsk']) T.bonfire[k] = T.bonfire[k].filter(q => !/"k":|3:03|ghost|with you/.test(JSON.stringify(q)));
    T.badminton.packUp = ['We are going to the hostel. You also go home now.', 'Packing up. Good game, visitor.'];
    Folk.BOSS_KNOCK_LINES = [['Assistant', 'Visitors only with appointment. Your appointment is over.'], ['Assistant', 'He is telling me he is not here.']]; Folk.BOSS_THROW_LINES = ['You don’t even work here now!', 'And I was telling everybody you were a good person.']; Folk.BOSS_THROW_DARK = Folk.BOSS_THROW_LINES;
    Folk.bossThrowCount = 1; this.P.Pintu.hi = [this.pintu()]; Pintu.own = () => { const q = this.OWN.find((q, i) => !Folk.told.has('own' + i)); if (!q) return null; Folk.told.add('own' + this.OWN.indexOf(q)); return [['Pintu', q[0]]]; };
    // She only takes her walk; the card in the grass and the door without a number are of another time
    Object.defineProperty(Fortune, 'known', {get: () => 0}); Fortune.hailed = true; Fortune.offer = p => ({p: [p.x, p.y + 1.3, p.v], text: 'Talk', do: () => Folk.open(p, Folk.w)}); Hostel.card = 'none';
    Hostel.lines = () => { const g = Hostel.guard; if (g && !g.off) { Folk.open(g, Folk.w, true); this.greet(g); } else Folk.say(['', 'Nobody is opening.']); };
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
    if (empty) { Folk.words(['Me', 'Here. Got you a—'], .25, ['Tuli', 'It’s empty.'], .4, ['Tuli', 'It’s okay. You thought of me.']); return; }
    Folk.errand = 'done'; Folk.words(['Me', 'Here. Your coffee.'], .3, ['Tuli', 'Even now you are bringing coffee for me.'], ['Tuli', 'They should have kept you only.']);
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
  /** The Boss is glad to see them, whoever they are, and nobody throws a guest out for standing there. */
  boss(was, dt, w) {
    const F = Folk, d = F.by.Boss; if (F.bossBanLeft > 0 || F.bossKickSoon > 0 || F.bossFinalKickT > 0 || d.kickedT > 0) { was(dt, w); return; }
    const inn = !d.off && !d.path && w.f === 2 && abs(w.y - d.y) < 1 && (d.at === 'boss' ? w.x > 7 && w.x < 15.6 && w.v > .2 && w.v < 5.1 : d.at === 'head' && w.x > 9.6 && w.v > 5.6 && w.v < 11);
    if (!inn) { this.in = 0; return; } if (F.with || F.now || F.lines.length) return; const t = this.in || 0, n = this.in = t + dt, at = q => t < q && n >= q;
    if (d.at === 'head') { if (at(.6)) F.say(['Boss', 'We are in a meeting. Sit, sit. No, not there.']); return; }
    if (at(.9) && !F.told.has('vboss')) { F.told.add('vboss'); F.faces(d, w, 8, ['Boss', this.DOOR]); }
    if (at(26)) F.say(['Assistant', 'He has a meeting, sir. Sorry, I called you sir.']);
  },
};
