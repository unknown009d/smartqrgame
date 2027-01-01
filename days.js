'use strict';
// One day after another. Whoever comes back finds a campus that has gone on without them: new posts on Xocial, other stories, other messages, and people who begin with something new.
//   A day is a day on the campus's clock, and a night played through is one as well. ?day=3 in the address shows a later one.
//   Posts: [minute of the day, who, text, picture, likes, comments, {…}] as in Xocial.POSTS. They turn up when their minute has come; the next one a little early for whoever is here now.
//   After the last written day it starts again from the first, which is long out of the feed by then. One of the DAILY ones comes on top, made up new every day.
// Nothing eerie in here, and nothing of it on a tour or in the visit after Last Day.
const Days = {
  KEY: 'sim_days', KEEP: 9, n: 0, kept: null, live: [], t: 0, wait: 240, on: false,
  POSTS: [
    [[700, 'Dipu', 'The dog from the gate came to class today. He sat in the first row. Sir marked him present.', 'x_r_dogday', 214, [['Arnab', 'he has more attendance than Rana'], ['Riya', 'he also left before the questions'], ['Guard', 'He signs in at the gate. Some people don’t.']]],
      [920, 'Campus Life XIELIT', 'The dog at the gate needs a name. We will write it on his bowl. You decide.', null, 167, [['Joy', 'Printer. he works only when he wants to'], ['Bikram', 'I vote for that.'], ['Tuli', 'he will answer to anything if you have food']], {poll: [['Printer', 41], ['Captain', 33], ['Attendance', 26]]}],
      [1050, 'Bikram', 'Somebody put a plant on my desk. I did not ask for a plant.', null, 72, [['Joy', 'you are welcome Bikram da'], ['Mampi', 'Give it water. Not tea.'], ['Bikram', 'It is looking at me.']]]],
    [[530, 'Campus Life XIELIT', 'The votes are counted. His name is Printer. He came when we called him. He also came when we called something else.', 'x_r_dog', 298, [['Dipu', 'PRINTER!!'], ['Bikram', 'A good name.'], ['Rupa', 'He is sitting at my reception now. Is that allowed?']]],
      [750, 'Dipu', 'My drone is still in the tree. At night I can hear it beep. I think it misses me.', 'x_r_drone', 93, [['Rana Films', 'climb'], ['Dipu', 'you climb'], ['Guard', 'Nobody climbs.']]],
      [1000, 'Mampi', 'Logo meeting, day one. They wanted it bigger. I made it bigger. Now they want more empty space around it.', null, 81, [['Joy', 'make the screen bigger'], ['Mampi', 'Please don’t say that in front of them.']]]],
    [[550, 'Bikram', 'The plant has a new leaf. I did nothing.', null, 118, [['Joy', 'he smiled at it. I saw'], ['Bikram', 'I was reading.'], ['Rupa', 'Talk to it! They like that.'], ['Bikram', 'About what?']]],
      [795, 'Rana Films', 'We are looking for actors for “The Missing Bucket”. We need one bucket, and one person who can cry.', null, 66, [['Hostel Boys XIELIT', 'we have the person. the bucket is the problem'], ['Dipu', 'I can cry'], ['Rana Films', 'Dipu, you can only shout']]],
      [1030, 'Riya', 'Exam tomorrow. I have made a very beautiful timetable for studying. It took the whole day.', null, 143, [['Arnab', 'send it. I will also not follow it'], ['Mr. Saha', 'The library is open until six.']]]],
    [[660, 'Arnab', 'Question one was easy. I know because everybody was smiling. I was looking at question two.', null, 187, [['Riya', 'there was a question two?'], ['Dipu', 'I wrote my name very neatly']]],
      [835, 'Hradhe', 'Tomorrow at five I will sing on the lawn. Please bring a chair, or a friend who has a chair.', 'x_r_song', 94, [['Tuli', 'I will bring my file and sit on it'], ['Bikram', 'How long?'], ['Hradhe', 'Only seven songs!']]],
      [985, 'Guard', 'To the person who ties a scooter to the signboard: the arrow now points to the pond.', 'x_guard_car', 109, [['Dipu', 'which person'], ['Guard', 'You.']]]],
    [[560, 'Mampi', 'Logo meeting, day four. They like the first one now. The one from before day one.', 'x_buttons', 156, [['Joy', 'at least it is finished'], ['Mampi', 'They want to see it once in green.']]],
      [765, 'Joy', 'I have started running in the morning. Today I ran to the gate. Tomorrow I will also run back.', 'x_gate', 131, [['Guard', 'He sat with me for twenty minutes.'], ['Mampi', 'He came back on Dipu’s scooter.'], ['Joy', 'it is called resting']]],
      [1075, 'Hradhe', 'Thank you all for coming! Eleven people and Printer. Printer stayed till the last song.', 'x_r_song', 176, [['Dipu', 'he was sleeping sir'], ['Hradhe', 'With closed eyes one hears better.'], ['Tuli', 'song four was really good']], {video: 'xiktok/treesong'}]],
    [[520, 'Pintu', 'Counted the stairs today, going up and coming down. Both times the same number. Nice feeling.', null, 58, [['Mampi', 'What did you expect?'], ['Bikram', 'Good.']]],
      [810, 'Hostel Boys XIELIT', 'The blue bucket is BACK. Nobody knows from where. It is full of oranges. Please don’t ask questions.', null, 205, [['Arnab', 'I have one question'], ['Hostel Boys XIELIT', 'no'], ['Dipu', 'the oranges are very good']]],
      [995, 'Rana Films', 'We had to stop filming. The bucket came back. Our film is about a MISSING bucket.', 'x_films', 149, [['Joy', 'hide it again'], ['Rana Films', 'they are guarding it now. in shifts']]]],
    [[570, 'Rupa', 'A parcel came for “the person with the blue pen”. Till now eleven people came to collect it.', 'x_rupa', 97, [['Joy', 'I have a blue pen'], ['Rupa', 'Twelve.'], ['Mr. Saha', 'It is mine. It is a pen.']]],
      [740, 'Dipu', 'THE DRONE IS DOWN!! The wind did it. There is one leaf inside, and it flies better than before.', 'x_r_drone', 233, [['Rana Films', 'leave the leaf inside'], ['Guard', 'I am watching you.'], ['Riya', 'finally some peace for the tree']]],
      [1040, 'Mr. Saha', 'Today somebody returned a book from 2016. Inside: a bus ticket, a dry flower and a letter saying sorry. I have cancelled the fine.', 'x_saha', 321, [['Tuli', 'sir!!'], ['Riya', 'I am not crying in the library. it is not allowed'], ['Mr. Saha', 'Today it was allowed.']]]],
    [[535, 'Joy', 'One week of running. I know three dogs and one milkman now. I still don’t know how to run.', 'x_r_golden', 138, [['Guard', 'Today he came past me twice.'], ['Joy', 'I had forgotten my phone']]],
      [690, 'Bikram', 'It has a flower.', 'x_flowers', 412, [['Mampi', 'THE PLANT??'], ['Joy', 'I am so proud of both of you'], ['Rupa', 'Please bring it to the reception, for one day!'], ['Bikram', 'No.']]],
      [1010, 'Girls Hostel XIELIT', 'New rule: whoever wakes the whole floor with her alarm brings the tea.', null, 122, [['Riya', 'I have brought tea for five days'], ['Girls Hostel XIELIT', 'And we thank you.']]]],
    [[610, 'Arnab', 'Results are out. I passed! It turns out question two was also easy. For the person beside me.', null, 264, [['Riya', '91. I will not say more. 91.'], ['Mr. Saha', 'Both of you, very good. Now the books, please.']]],
      [780, 'Rana Films', 'We have a new story: “The Bucket Comes Back”. The same actors, but with oranges.', 'x_films', 88, [['Dipu', 'I have six lines now'], ['Rana Films', 'five. one was too loud']]],
      [980, 'Mampi', 'They want to see the logo on a cup, on a bag, on a bus and on a cake. I said yes to the cake.', null, 171, [['Joy', 'when is the cake'], ['Mampi', 'It is only a picture of a cake, Joy.'], ['Joy', 'I had already told everybody']]]],
    [[540, 'Guard', 'A visitor asked me for the reception. I said: go straight. He went very straight. Somebody near the hostel please send him back.', 'x_gate', 126, [['Hostel Boys XIELIT', 'he is here. he is having lunch with us'], ['Rupa', 'He just came. He liked the dal.']]],
      [770, 'Mampi', 'We got new chairs. They turn very well. Nobody has worked since eleven.', 'x_r_race', 242, [['Bikram', 'I have.'], ['Joy', 'he turned twice. I counted'], ['Rana Films', 'full race is on Xiktok']], {video: 'xiktok/race'}],
      [1020, 'Hradhe', 'My new song is ready. It is about a bucket. Rana will use it in the film!', 'hradhe_room', 103, [['Rana Films', 'I said maybe'], ['Hradhe', 'He said maybe!']]]],
    [[670, 'Rana Films', 'PREMIERE today at five, seminar hall. The film is four minutes long. Please be on time, two of them are the titles.', 'x_films', 158, [['Joy', 'is there food'], ['Rana Films', 'there are oranges'], ['Guard', 'One film. Then everybody goes home.']]],
      [860, 'Joy', 'My laptop started again in the middle of the meeting. It said “Good morning” in front of everybody. It was half past two.', null, 147, [['Boss', 'I also said good morning.'], ['Mampi', 'He did.']]],
      [1070, 'Tuli', 'I cried at the bucket film. I did not think that I would.', null, 189, [['Dipu', 'at which part'], ['Tuli', 'when it was empty'], ['Rana Films', 'that is the best thing anybody ever wrote to me']]]],
    [[620, 'Dipu', 'Rana is famous now. At the tea stall one uncle asked him: are you the bucket?', null, 226, [['Rana Films', 'I am the DIRECTOR'], ['Arnab', 'what did you say to him'], ['Dipu', 'he said yes']]],
      [825, 'Pintu', 'One ball is on the roof. Then two, then three. It is a sequence. Does anybody have a ladder?', 'x_r_out', 84, [['Joy', 'the next one is four'], ['Guard', 'The next one is no cricket.']]],
      [990, 'Riya', 'I know now who corrects my notes with the green pen. I will not say it. He told me the library is no place for noise.', null, 278, [['Arnab', 'WHO'], ['Mr. Saha', 'Shh.']]]],
    [[555, 'Bikram', 'I was on leave for one day. Eleven people gave water to the plant. It is swimming.', null, 254, [['Joy', 'I gave only a little. three times'], ['Pintu', 'I also gave, bro, sorry'], ['Rupa', 'It looked thirsty.']]],
      [800, 'Hostel Boys XIELIT', 'We made a rule: whoever finishes the water fills the bottle again. Since then there is always one sip left.', null, 197, [['Arnab', 'I drank it. I filled it. I am a hero'], ['Hostel Boys XIELIT', 'He is. We have a photo.']]],
      [1015, 'Tuli', 'SIGNED. It is signed. I am sitting outside and looking at it.', 'x_r_golden', 534, [['Joy', 'TULI!!!'], ['Rupa', 'I am coming down!'], ['Mr. Saha', 'Congratulations. Now read what it says.'], ['Tuli', 'it says I need one more copy']]]],
    [[525, 'Rupa', 'Three visitors today asked for “the dog named Printer”. Nobody asked for the Boss.', 'x_r_dogday', 307, [['Boss', 'I have seen this.'], ['Rupa', 'Good morning, sir!'], ['Boss', 'Where is the dog?']]],
      [790, 'Joy', 'Today I ran to the gate AND back. Printer came with me. He was faster, but he also had no bag.', 'x_gate', 211, [['Mampi', 'I saw it from the window. It is true.'], ['Bikram', 'Well done.'], ['Joy', 'I am keeping this comment']]],
      [1005, 'Mampi', 'Last logo meeting. They asked if the dog can be in the logo. For the first time I said yes.', null, 366, [['Dipu', 'PRINTER!!'], ['Campus Life XIELIT', 'He has been told. He is sleeping.']]]],
  ],
  /** What people begin with that day: [who, 'hi' or 'ask', line, [what the player says, what comes back], …]. */
  TALK: [
    [['Joy', 'hi', 'You came! Did you see who gave Bikram da a plant?', ['Was it you?', 'Yes. But he must not know. He is happier when he is angry.'], ['A plant? Why?', 'His desk had only a stapler on it. It looked lonely.']], ['Mampi', 'ask', 'The dog at the gate gets a name today. What did you vote for?', ['Printer.', 'Good. Me too. Then he can also stop in the middle.'], ['I didn’t vote.', 'Then don’t complain when he is called Attendance.']]],
    [['Joy', 'hi', 'Did you meet Printer today? He sat down beside me and I got no work done.', ['The dog or the machine?', 'The dog. The machine never sits with me.'], ['And before that you worked?', 'I was about to start.']], ['Mampi', 'ask', 'They want the logo bigger and with more empty space. Both. How?', ['Use a bigger paper.', 'You know, I will really tell them that.'], ['Just say yes.', 'I said yes in the morning. That was the mistake.']]],
    [['Joy', 'hi', 'Quick, look at Bikram da’s plant and say something nice. He is waiting for it.', ['It looks very green.', 'Say it louder. He is pretending to type.'], ['He likes it now?', 'He turned it to the sun twice. I counted.']], ['Bikram', 'ask', 'How much water does a plant need? I’m asking for a friend.', ['A little, every second day.', 'Every second day. Okay. I will tell my friend.'], ['Which friend?', 'The green one. Don’t tell Joy.']]],
    [['Joy', 'hi', 'Tomorrow Hradhe sings on the lawn. Seven songs. Are you coming?', ['Yes, I’ll come.', 'Good. Then sit in front of me, so that I can leave after three.'], ['Seven is a lot.', 'He started with twelve. We talked for a long time.']], ['Mampi', 'ask', 'Did you see the signboard outside? It points to the pond now.', ['Who did that?', 'Dipu’s scooter. It is tied to it every day.'], ['Our app is more correct.', 'For once, yes. I’m proud of us.']]],
    [['Joy', 'hi', 'I went running today. My legs are still at the gate, I think.', ['You ran? Really?', 'To the gate. Nobody said anything about coming back.'], ['Will you go tomorrow?', 'I told everybody, so now I have to. That was not clever.']], ['Mampi', 'ask', 'Four days of logo meetings. They like the first one now. The very first one.', ['Then it’s finished!', 'They want to see it once in green. It’s never finished.'], ['Which one did you like?', 'The first one. I told them that four days ago.']]],
    [['Joy', 'hi', 'You heard it? The blue bucket came back, full of oranges. I got two. Do you want one?', ['Yes, thank you.', 'Take it. Don’t ask where they are from, nobody knows.'], ['Who sends oranges?', 'Somebody with a bad conscience and a tree.']], ['Bikram', 'ask', 'Pintu counted the stairs again today. How many do you think there are?', ['Forty-four?', 'I don’t know. I was hoping you know. Now I have to count.'], ['Why does it matter?', 'It doesn’t. But now I think of it on every step.']]],
    [['Joy', 'hi', 'There is a parcel for the person with the blue pen. Do you have a blue pen? Quick, before Rupa di closes!', ['Mine is black.', 'Then say it was blue once.'], ['What’s in it?', 'A pen. Eleven people fought for a pen.']], ['Mampi', 'ask', 'Dipu’s drone came down from the tree by itself. Did you hear him shout?', ['Everybody heard him.', 'My window was closed, and I still heard him.'], ['Does it still fly?', 'Better than before. It has a leaf inside. Nobody may touch the leaf.']]],
    [['Joy', 'hi', 'The plant has a FLOWER. Come and look. But slowly, he doesn’t like a crowd.', ['The plant or Bikram da?', 'Both, now that you say it.'], ['What colour is it?', 'Pink. He says it’s red. We are not discussing it.']], ['Mampi', 'ask', 'Joy knows the milkman now. From running. Did you ever think you’d hear that?', ['No. Never.', 'Me neither. He gets up before six. Our Joy.'], ['Is he running far?', 'To the gate. But he talks all the way, that counts double.']]],
    [['Joy', 'hi', 'The results came! Riya got 91. She told me three times, and I was only standing near the lift.', ['Good for her!', 'Yes. Say it to her, but bring some time.'], ['And Arnab?', 'He passed. He doesn’t know how, so please don’t ask him.']], ['Bikram', 'ask', 'Mampi promised a cake. Joy told the whole floor. There is no cake, is there?', ['It’s only a picture.', 'I thought so. I didn’t eat lunch.'], ['Maybe we should buy one.', 'Yes. A small one. Before Joy finds out.']]],
    [['Joy', 'hi', 'New chairs! Sit once and push with your foot. But look behind you first. I didn’t.', ['What happened?', 'I met the cupboard. We are fine now.'], ['Is anybody working today?', 'Bikram da. And even he turned twice.']], ['Mampi', 'ask', 'Hradhe wrote a song about a bucket. I can’t get it out of my head. Do you want to hear it?', ['Please don’t.', 'Good. Then only one of us has it.'], ['Is it good?', 'That’s the worst part. Yes.']]],
    [['Joy', 'hi', 'Today is the premiere. Four minutes of film. I’m bringing a cushion. And you?', ['I’ll be there.', 'Come early. Dipu wants us to clap when he comes on.'], ['Four minutes with a cushion?', 'The chairs in the hall are older than the building.']], ['Bikram', 'ask', 'Are you going to this bucket film?', ['Yes. Come with us.', 'I will stand at the back. If it’s bad, I was never there.'], ['Is it any good?', 'Rana showed me the end. I don’t want to talk about it. It was good.']]],
    [['Joy', 'hi', 'Tuli cried at the film. Dipu cried because Tuli cried. Did you like it?', ['Yes, very much.', 'Tell Rana. He asks everybody, and then he asks again.'], ['It was about a bucket.', 'It was about all of us. Hradhe explained it to me for half an hour.']], ['Mampi', 'ask', 'There are three cricket balls on the roof now. Do you have a ladder?', ['No.', 'Good. If somebody has a ladder, somebody will fall.'], ['Ask the Guard.', 'He has one. He says it is not for balls.']]],
    [['Joy', 'hi', 'Don’t give water to the plant! Eleven people already did. Bikram da is drying it with a tissue.', ['Will it live?', 'He says yes. He hasn’t said anything else since the morning.'], ['Were you one of them?', 'Three times. I wanted to be helpful.']], ['Bikram', 'ask', 'One day I was on leave. One day. Did you also give it water?', ['No.', 'Then you are the only one. Thank you.'], ['A little.', 'Everybody says a little.']]],
    [['Joy', 'hi', 'I ran to the gate and back today. Both ways! Mampi saw it. You can ask her.', ['Well done, Joy!', 'Thank you. I’ll sit down until Friday now.'], ['Did somebody chase you?', 'Printer did. But as a friend.']], ['Mampi', 'ask', 'The dog will be in the logo. Should he look left or right?', ['Right.', 'Right is forward. Good. That’s what I’ll tell them.'], ['At us.', 'Then nobody can say no to him. That’s clever.']]],
  ],
  /** What they write by themselves in the course of a day; the talks are in chat-words.js. */
  DMS: [['Dipu', 'no wind now, west court is free. come fast'], ['Joy', 'server is down. we are all in the pantry. come'], ['Pintu', 'bro coming for tea or still debugging?'], ['Dipu', 'somebody left a cricket bat on my scooter. is it yours'], ['Mampi', 'Joy is drawing on the whiteboard. It was my whiteboard.'], ['Joy', 'one seat is free beside me in the canteen. hurry'], ['Pintu', 'bro, cricket at five. we are one player short'], ['Dipu', 'sir is not coming!! FREE HOUR'], ['Joy', 'did you take the good pen? no problem. but did you'], ['Mampi', 'Somebody has changed my desktop to a fish. I like the fish.'], ['Pintu', 'bro I found your bottle. it was behind my notebook'], ['Joy', 'look outside, the sky is pink'], ['Dipu', 'the printer dog is in the lift. he is only going up and down'], ['Mampi', 'I need one honest opinion. Not from Joy.'], ['Pintu', 'I kept one tea for you bro. it is on your desk'], ['Joy', 'whose birthday is it today? there is a balloon'], ['Dipu', 'I can see you from the lawn. wave']],
  STORIES: [
    {Joy: [['x_joy', 'canteen, table four. come']], Mampi: [['x_r_golden', 'the light today']], Hradhe: [['hradhe_seminar', 'testing, testing']], Pintu: [['x_r_out', 'it was not out']], Rupa: [['x_flowers', 'Fresh ones!']]},
    {Joy: [['x_r_race', 'I won. officially']], Mampi: [['x_buttons', 'before lunch'], ['x_buttons', 'after lunch']], Hradhe: [['x_r_song', 'practice under the tree']], Pintu: [['x_pintu_desk', 'new page today']], Rupa: [['x_rupa', 'Eleven visitors before ten.']]},
    {Joy: [['x_r_golden', 'four o’clock break']], Mampi: [['x_r_dance', 'we are not sorry']], Hradhe: [['hradhe_room', 'one more take']], Pintu: [['x_r_tea', 'tea and one small problem']], Rupa: [['x_lost', 'Whose shoe is this?']]},
    {Joy: [['x_r_chips', 'studying']], Mampi: [['x_sky', 'no violet. only blue']], Hradhe: [['x_r_song', 'the tree likes this one']], Pintu: [['x_cricket', 'who has the ball']], Rupa: [['x_flowers', 'Somebody watered them. Thank you.']]},
  ],
  /** Made new every day; [r]: a number from 0 to 1 that stays the same all day. */
  DAILY: [
    (r, d) => { const A = ['rice, dal, fish curry', 'rice, dal, egg curry', 'khichuri with potato fry', 'rice, dal, chicken', 'roti, mixed vegetables'], B = ['pumpkin', 'cabbage', 'beans', 'cauliflower', 'brinjal fry'], a = A[r(1) * A.length | 0], b = B[r(2) * B.length | 0]; return [500, 'Canteen XIELIT', `Today: ${a} and ${b}. ${['Come before one, after that there is only a queue.', 'Second helping is free if you say please.', 'We made more than yesterday, because of yesterday.', 'The cook is in a good mood. Use it.'][r(3) * 4 | 0]}`, null, 60 + r(4) * 60 | 0, [[['Rupa', 'Please keep two plates aside.'], ['Dipu', 'I am already standing here'], ['Riya', 'is there pickle'], ['Bikram', 'Good.']][r(5) * 4 | 0], ['Canteen XIELIT', ['First come, first served.', 'Yes.', 'We will see.'][r(6) * 3 | 0]]], {poll: [[b[0].toUpperCase() + b.slice(1) + ' is fine', 30 + r(7) * 25 | 0], ['Anything but ' + b, 45 + r(8) * 20 | 0], ['I brought food', 9]]}]; },
    r => { const a = 28 + r(1) * 40 | 0, b = max(12, a + [-1, -2, -4, 0, -9][r(2) * 5 | 0]), t = r(3) < .5 ? ['Pintu', 'Dipu'] : ['Dipu', 'Pintu']; return [1068, 'Evening Cricket XIELIT', `Final score: ${t[0]}’s team ${a}, ${t[1]}’s team ${b}.${a === b ? ' Nobody won. Both teams are celebrating.' : ''} ${['One ball is still in the hedge.', 'The light was very bad. So was the bowling.', 'Joy was a very good stump again.', 'The Guard has counted the lamps. All are there.'][r(4) * 4 | 0]}`, 'x_cricket', 50 + r(5) * 70 | 0, [[t[1], ['we had the sun in our eyes', 'tomorrow you will see', 'it was a wide ball'][r(6) * 3 | 0]], [t[0], ['Good match everybody', 'come tomorrow, bring the ball'][r(7) * 2 | 0]]]]; },
    r => { const L = ['one blue umbrella', 'a left glove', 'three pens', 'a lunch box, still warm', 'one earphone', 'a bicycle key', 'half an assignment', 'a very small sock', 'one cricket ball', 'a water bottle with a duck on it'], i = r(1) * 10 | 0, j = (i + 1 + (r(2) * 8 | 0)) % 10; return [970, 'Guard', `Found at the gate today: ${L[i]} and ${L[j]}. ${['Collect before six.', 'Say what it looks like, then you get it.', 'I don’t want to keep it at home.'][r(3) * 3 | 0]}`, 'x_gate', 30 + r(4) * 50 | 0, [[['Dipu', 'both are mine'], ['Riya', 'that is mine!! please keep it'], ['Joy', 'can I have it if nobody comes'], ['Arnab', 'who loses such a thing. (me)']][r(5) * 4 | 0], ['Guard', ['First the register.', 'Everybody says that.'][r(6) * 2 | 0]]]]; },
  ],

  // ---- Which day it is ----
  number(date) { const [y, m, d] = date.split('-').map(Number); return round(Date.UTC(y, m - 1, d) / 864e5); },
  init() {
    let k = null, nights = 0; try { k = JSON.parse(localStorage.getItem(this.KEY) || 'null'); nights = +localStorage.getItem('nights') || 0; } catch { /* then today is the first day */ }
    if (!k?.first) k = {first: Eve.iso, nights, said: {}, chats: []}; this.kept = k; const at = new URLSearchParams(location.search).get('day');
    this.n = at !== null && /^\d{1,3}$/.test(at) ? +at : max(0, this.number(Eve.iso) - this.number(k.first)) + max(0, nights - k.nights); this.test = at !== null; this.save();
    this.on = !(typeof Visit !== 'undefined' && Visit.on); if (!this.on) return; this.posts(); this.stories(); this.words(); this.wrap();
  },
  save() { if (this.test) return; try { localStorage.setItem(this.KEY, JSON.stringify(this.kept)); } catch { /* then every day is the first */ } },
  get quiet() { const b = document.body.classList; return !this.on || !Own.on || b.contains('title') || b.contains('touring') || Haunt.on || Haunt.frozen || Trap.on || typeof Dream !== 'undefined' && Dream.on || typeof Endings !== 'undefined' && Endings.on || typeof Pause !== 'undefined' && !!Pause.on; },
  get gone() { return typeof Endings !== 'undefined' && Endings.isPintuTaken(); },

  // ---- Posts ----
  posts() {
    const len = this.POSTS.length; for (let i = max(0, this.n - this.KEEP); i <= this.n; i++) {
      const r = k => { const q = sin((i + 1) * 127.1 + k * 311.7) * 43758.5453; return q - floor(q); }; [...this.POSTS[i % len], this.DAILY[i % this.DAILY.length](r, i)].forEach((q, j) => this.live.push({day: i, at: q[0], likes: q[4], said: q[5], p: [`d${i}_${j}`, q[1], '', q[2], q[3], q[4], q[5], {...(q[6] || {}), day: i}]}));
    }
    this.old = Xocial.POSTS.map(p => { const m = /^(\d+) (min|h|d|w)$/.exec(p[2]); return m ? [p, +m[1] * {min: 1, h: 60, d: 1440, w: 10080}[m[2]]] : null; }).filter(Boolean);
  },
  ago(m) { m = max(0, round(m)); return m < 2 ? 'now' : m < 60 ? `${m} min` : m < 1440 ? `${floor(m / 60)} h` : m < 10080 ? `${floor(m / 1440)} d` : `${floor(m / 10080)} w`; },
  /** How long ago it was posted, in minutes; below 0: not yet. Between midnight and five it's still the evening before. */
  age(q, m = Sky.shown()) { return (this.n - q.day) * 1440 + (m < 300 ? -1 : m) - (q.came ?? q.at); },
  /** The feed as it is this minute. */
  sync() {
    if (!this.on) return; const X = Xocial, gone = this.gone, l = [];
    for (const q of this.live) { const a = this.age(q); if (a < 0 || gone && q.p[1] === 'Pintu') continue; const k = min(1, .12 + a / 260); q.p[2] = this.ago(a); q.p[5] = round(q.likes * k); q.p[6] = q.said.slice(0, Math.ceil(q.said.length * min(1, a / 35))).filter(c => !gone || c[0] !== 'Pintu'); l.push([a, q.p]); }
    l.sort((a, b) => a[0] - b[0]); if (this.n) for (const [p, a] of this.old) p[2] = this.ago(a + this.n * 1440);
    const own = X.POSTS.filter(p => p[7]?.day === undefined && !(this.n > 10 && /^[nmf]\d/.test(p[0]) && !/^(n1|m1|m2)$/.test(p[0])));
    // On the first day the new ones lie among what was already there; later on top of it
    if (this.n) X.POSTS = [...own.filter(p => p[0] === 'fix'), ...l.map(q => q[1]), ...own.filter(p => p[0] !== 'fix')];
    else { const base = new Map(this.old.map(([p, a]) => [p, a])); let i = 0; const out = []; for (const p of own) { while (i < l.length && p[0] !== 'fix' && (base.get(p) ?? 1e9) > l[i][0]) out.push(l[i++][1]); out.push(p); } X.POSTS = [...out, ...l.slice(i).map(q => q[1])]; }
  },
  /** While they are here: what is due comes, and the next one a little before its time. */
  tick(dt) {
    if (this.quiet) return; if ((this.t += dt) < 1) return; this.wait -= this.t; this.t = 0; const m = Sky.shown(); if (m < 300) return;
    for (const q of this.live) if (q.day === this.n && !q.told && this.age(q, m) >= 0) { const late = this.age(q, m) > 3; q.told = true; if (!late && !(this.gone && q.p[1] === 'Pintu')) this.tell(q); }
    if (this.wait > 0) return; this.wait = 420 + random() * 240; const next = this.live.filter(q => q.day === this.n && this.age(q, m) < 0 && !(this.gone && q.p[1] === 'Pintu')).sort((a, b) => a.at - b.at)[0]; if (next && m > 480) { next.came = m; next.told = true; this.tell(next); }
  },
  tell(q) { this.sync(); Xocial.note(q.p[1], q.p[7].poll ? 'asked everybody something' : 'posted something new', 'xocial/u/' + q.p[1]); },
  stories() { if (!this.n) return; const S = this.STORIES[(this.n - 1) % this.STORIES.length]; Xocial.STORIES = Xocial.STORIES.map(([who, l]) => [who, S[who] || l]); },

  // ---- What is said ----
  words() {
    const day = this.TALK[this.n % this.TALK.length], put = (key, kind, l) => { const T = Talk[key]; if (!T?.[kind]) return; const q = [...l]; q.today = true; T[kind].push(q); };
    for (const [who, kind, line, ...back] of day) { put(who, kind, [['', line]]); put('friends', kind, [[who, line]]); Answers[line] = back.map(([me, t]) => [me, [who, t]]); }
    // What was overheard on an earlier day isn't said again, until most of it has been
    if (this.kept.chats.length > Talk.chats.length * .7) this.kept.chats = []; else for (const id of this.kept.chats) Folk.told.add('chat' + id);
  },
  /** A number for a line, to know it again. */
  mark(q) { const s = JSON.stringify(q.l || q); let h = 7; for (let i = 0; i < s.length; i++) h = h * 31 + s.charCodeAt(i) | 0; return (h >>> 0).toString(36); },
  wrap() {
    const D = this, was = Folk.one; Folk.one = function (key, all) { // first what is new today, then what was never said, then what was said longest ago
      const said = D.kept.said, left = all.map((q, i) => i).filter(i => !this.told.has(key + i)); if (left.length < 2) { const r = was.call(this, key, all); return r; }
      const rank = i => all[i].today ? -2 : said[D.mark(all[i])] ?? -1, best = min(...left.map(rank)), l = left.filter(i => rank(i) === best), i = l[floor(random() * l.length)], off = left.filter(z => z !== i).map(z => key + z); for (const z of off) this.told.add(z); const r = was.call(this, key, all); for (const z of off) this.told.delete(z);
      said[D.mark(all[i])] = D.n; const n = Object.keys(said); if (n.length > 900) for (const z of n.slice(0, 200)) delete said[z]; D.due = true; return r;
    };
    const page = Xocial.page; Xocial.page = function (...a) { D.sync(); return page.apply(this, a); };
    const tick = Xocial.tick; Xocial.tick = function (dt) { tick.call(this, dt); D.tick(dt); if (D.due && (D.hold = (D.hold || 0) + dt) > 3) { D.due = false; D.hold = 0; D.save(); } };
    const listen = Folk.listen; Folk.listen = function (dt, w) { const n = this.told.size; listen.call(this, dt, w); if (this.told.size > n) for (const z of this.told) if (z.startsWith('chat') && !D.kept.chats.includes(z.slice(4))) { D.kept.chats.push(z.slice(4)); D.due = true; } };
  },
  /** The next message somebody sends by themselves. */
  dm() { const i = (this.kept.dm ?? floor(random() * this.DMS.length)) % this.DMS.length; this.kept.dm = i + 1; this.due = true; const [who, t] = this.DMS[i]; return [who, who, t]; },
};
Days.init();
