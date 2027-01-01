'use strict';
// Pintu: a warm, humble, traditional colleague who speaks plain everyday Indian English.
// Character bible (shown subtly through habits and dialogue, never announced directly):
//   - Daytime person (NOT a late-night coder — normal sleep schedule, zero midnight coding lines).
//   - Light-mode user who feels alienated by dark screens, terminals, git, and Docker.
//   - Loves working on paper with ruled notebooks, printed references, and books around his desk.
//   - Good logical thinker from a PHP background; writes patchy, working Django code and keeps strong private mental maps
//     of tables/columns/placement. If it works, don't touch it — quietly prefers nobody else editing his files.
//   - Hardcodes auto-generated passwords directly in code and assumes a private git server keeps it unseen.
//   - Innocently reads OTPs straight from the database table to help callers log in, unaware of user privacy.
//   - Patient and blames himself rather than reporting bugs (e.g. creates a new email ID instead of reporting mail failing).
//   - Treats UX/design as simple poster-making / low-effort work and gets lost when you talk about UX engineering.
//   - College Open Source Club throwbacks live only on older Xocial posts (never mentioned in live dialogue).
//   - Parody portfolio (pintu.click) is strictly a hidden browser URL Easter egg (never plugged in dialogue/search/Xocial).
//   - Warm and humble (never boastful or hostile). Drops by randomly to chat, then quietly drifts back to his desk or
//     outside if conversation slows down. Loves cricket (asks 3–4 PM); warm badminton exit after one round.
Talk.Pintu = {
  hi: [
    [['', 'Hey bro, everything fine? Did you eat?']],
    [['', 'Hi hi. You okay? Anything needed, just tell me.']],
    [['', 'Hello bro. Good you came. Going anywhere now? Tell me, I will come too.']],
    [['', 'Hey, all good? You look a little quiet today.']],
    [['', 'Oh nice, you’re here. I was just checking on you.']],
  ],
  // Sitting on the red visitor chair beside the player in myCabin
  ownCabin: [
    [['', 'Bro, how do you sit in front of that black screen all day? My eyes start watering in five minutes. White is better, like paper.']],
    [['', 'Hey, I wrote the whole fees page in my notebook yesterday. Just four pages. You want to see before I type it?']],
    [['', 'Bro, did you change something in my file yesterday? It was working before too. Next time call me, I’ll do it.']],
    [['', 'From our website mails were not going yesterday. So I made one new Gmail and put that. Maybe the old one got full.']],
    [['', 'Nothing much, just scrolling on phone here. Sitting alone on that side gets quiet.']],
    [['', 'Bro, everything fine? You’ve been very quiet since morning.']],
    [['', 'Are you going for tea in a bit? Tell me when you get up, I don’t feel like going alone.']],
    [['', 'I wrote the mail password inside the code. Relax, it’s a very long one, nobody can guess it.']],
    [['', 'You’ve been moving that one button all afternoon? Just give it a nice bright colour and finish.']],
    [['', 'Hey bro, this git thing I’m not understanding at all. You’ll show me once?']],
    [['', 'One person called, the login code was not coming on phone. So I saw it in our table and told them. They were so happy.']],
    [['', 'Wait for me at lunch today, okay? I have to take a quick call, just five minutes. Don’t go without me.']],
    [['', 'Bro, our app gives too many turns, right? I found a way to fix it, it’s in my notebook. Will you put it in the app?']],
    [['', 'Bro, I got samosas from outside, still hot. Take one, don’t say no.']],
    [['', 'Did you see that cricket highlight yesterday evening? Tomorrow maybe we can play one over near the lawn?']],
    [['', 'Bro, why does Django need five files for one small form? In PHP everything is on one page.']],
  ],
  // Sitting at his own desk (ne)
  ownDesk: [
    [['', 'Wait, are you getting up? Let me know if you go for tea, I will also come.']],
    [['', 'I’m just typing it from my notebook. Once it runs, I’ll close this laptop.']],
    [['', 'Everything okay on your side? So many black windows you have opened.']],
    [['', 'Bro, I made a zip of the full folder and kept it on desktop, with today’s date. Much safer than git.']],
    [['', 'Hey, come this side once? It’s not taking my code. Again red.']],
    [['', 'I write all the table names on the side here. Don’t laugh, this way I don’t forget.']],
  ],
  // Roaming lobby / porch / tea area
  ownRoam: [
    [['', 'Oh nice, bumped into you here! Everything fine?']],
    [['', 'Just stretching my legs a little, staring at the screen too long gives headache. Want tea?']],
    [['', 'I was looking for you. Come, let’s walk back inside.']],
    [['', 'Just spoke to Joy and Dipu for two minutes. All good on your side?']],
  ],
  // What he says when the player presses "Ask something." — split by where he is
  askCabin: [
    [['', 'I drew the full map on paper first, all the short ways. After that, typing is easy.']],
    [['', 'I just like sitting this side while you work. Reading a printed book next to your screen feels calm.']],
    [['', 'Honestly all those commands look same to me. Why we can’t just copy the folder and paste?']],
    [['', 'Bro, don’t give our code to anybody outside, okay? We worked so hard on it.']],
    [['', 'Next time we take lunch together okay? Going down alone feels boring.']],
    [['', 'Everybody keeps saying UX, UX. I sit for half an hour and a nice poster is ready. Same thing, right?']],
  ],
  askDesk: [
    [['', 'Just writing down the next step on paper before touching the file.']],
    [['', 'Bro, your code and my code are both showing in one file. Which one should I keep?']],
    [['', 'Almost done reading this chapter.']],
    [['', 'Everything okay over at your desk? Call me if you want to walk outside.']],
  ],
  askRoam: [
    [['', 'Just roaming a little before coming back to the room. Everything fine?']],
    [['', 'Was checking if canteen samosas came out fresh. Should I pick two?']],
    [['', 'I like walking around once in a while. Gives my mind fresh ideas on paper later.']],
  ],
  // Visiting the badminton/volleyball court sideline (mostly watches & chats; prefers cricket)
  badm: [
    [['', 'Badminton? No bro, I am cricket person. Just watching these guys play for five minutes.']],
    [['', 'This net is at volleyball height. Every smash goes straight into it.']],
    [['', 'Dipu has good serve though. Tell him to play one over of cricket tomorrow.']],
    [['', 'One bulb only for the whole court… budget campus life, bro.']],
    [['', 'Everyone heads back before ten. Good exercise before dinner.']],
  ],
  // Before five he stands outside with his bat. Whoever says yes goes to the ground with him (cricket.js, deed 'cricket').
  pitch: [
    [['', 'Want to come for cricket? I already have the bat.']],
    [['', 'Do you play cricket? We need one more person. Actually, we need nine more.']],
    [['', 'Come, let’s go for cricket. You can bat first.']],
    [['', 'I told everyone cricket at half past four. You’re the first one I see.']],
  ],
  // Found in an Academic Block room after rushing off for cricket (3-4 PM)
  acadCricket: [
    [['', 'Bro you came all the way here? Wait — still wearing formal shoes?']],
    [['', 'They said the bat is in this room. Just checking before I head out.']],
    [['', 'Good you came. Give me two minutes, waiting for Dipu and Joy to bring the ball.']],
  ],
  // Shown something: polite, curious, checks in
  show: [
    [['Me', 'Look at this.'], .5, ['', 'Wait, where should I see? Oh, this screen. Looks really neat bro.']],
    [['Me', 'Look. It’s our campus. You can walk around in it.'], .9, ['', 'You built the whole campus? How do you even have patience for all this? Looks amazing though.']],
    [['Me', 'I’ve put you into it as well. That one there.'], 1.0, ['', 'That’s me? Oh, nice shirt. Wait, why is he standing near the wall like that?']],
    [['Me', 'Here’s the new start. Try it.'], 1.1, ['', 'Wait, which key should I press first? Show me once.']],
    [['Me', 'Which one is better? Left or right?'], 1.1, ['', 'Both are looking nice to me bro. Whichever feels smoother to you.']],
    [['Me', 'I changed something since yesterday. Do you see it?'], 1.2, ['', 'Looks cleaner. Wait, did you move that button or change the colour?']],
    [['Me', 'Can you test this with eyes shut?'], .8, ['', 'Bro it told me turn left and I also turned left. But my left, not the app’s left.']],
    [['Me', 'Can you check the Docker logs?'], 1.0, ['', 'That long text which keeps running? You see it once bro, half of it I can’t read.']],
  ],
  // Casual, grounded observations (no poetic lore-narrator voice)
  odd: [
    [['', 'Funny thing, I saw Joy near reception and then again upstairs in two minutes.']],
    [['', 'Did you notice calendar is showing same date? Maybe office PC clock is wrong.']],
    [['', 'I walked past the main gate road yesterday, felt like it kept going same way.']],
    [['', 'Guard was asking who stays late here. I told him nobody stays after six, right?']],
    [['', 'Sometimes everyone here just stands quietly for few seconds. Maybe network is slow.']],
    [['', 'Bro, on the server something called 303 is running. You started it?']],
  ],
  // Lunch phone call with his girlfriend
  gf: [
    [['', 'One minute bro, just finishing call with her. Wait for me for lunch, don’t go without me.']],
    [['', 'Sorry bro, two more minutes. She is telling me something important. Stay here, okay?']],
    [['', 'Bro, I’m almost done with the call. You didn’t leave already, right? Wait for me.']],
  ],
  on: {
    walk: [['', 'Steps on the second floor at night? Maybe just the watchman or the network guy. Everything fine?']],
    303: [['', 'Something on the server has that number. I didn’t touch it, promise.']],
    charger: [['', 'Keep your charger in bag bro, otherwise again you have to come back.']],
    chair: [['', 'One empty chair in the photo? Maybe someone was late, happens in office.']],
    phone: [['', 'Why it has problem with phones? Maybe signal is weak inside.']],
    glasses: [['', 'Dark glasses inside the building? Maybe eye problem, bro.']],
    four: [['', 'Four in the morning? No bro, I am sleeping properly at four.']],
  },
  ritual: [
    [['', 'What ritual, bro? You okay? You sound a little stressed today.']],
    [['', 'I don’t know about any meeting at night. The office closes at six.']],
    [['', 'Don’t worry about all this, bro. Come have tea, everything will be fine.']],
  ],
  tauntCabin: [
    [['', 'Okay bro, I’ll go back to my chair. Wait, are you fine? Not upset?']],
    [['', 'Sorry if I disturbed you. I’ll be at my desk. Call me if you need anything.']],
    [['', 'Haha okay okay, moving back. Two minutes later tell me if you want tea though.']],
  ],
  tauntDesk: [
    [['', 'Sorry bro, I was just asking. Let me know if anything is there.']],
    [['', 'Okay okay, I’ll keep quiet and look at my screen. Everything fine?']],
  ],
  me: [
    [['', 'You? No bro, you’re fine. You just sit with code too much. Take a little break.']],
    [['', 'Everything okay? Tell me honestly if there is any problem, I’ll listen.']],
  ],
  any: [
    ['Everything is fine, Pintu.', ['', 'Sure? Tell me if anything is bothering you.']],
    ['I need to focus on this.', ['', 'Yes yes, focus properly. I will just scroll quietly here for a bit.']],
    ['Let’s go for tea later.', ['', 'Done! Tell me when you get up, I will not go without you.']],
    ['Mm.', ['', 'Okay good. Tell me if you need anything.']],
  ],
};
Talk.Pintu.own = Talk.Pintu.ownCabin;
Talk.Pintu = Talk.Pintu;
Talk.Pintu.ask = Talk.Pintu.askCabin;
Talk.Pintu.taunt = Talk.Pintu.tauntDesk;
Talk.Pintu.dark = [...Talk.Pintu.askCabin, ...Talk.Pintu.odd];
Talk.mine.ritual = [[['Me', 'You know something about a ritual?']], [['Me', 'At night they’re doing something here. You know what?']], [['Me', 'Really? Nothing about four in the morning?']], [['Me', 'I’m asking one more time. What ritual?']]];
Talk.chats.push(
  {id: 30, who: ['Pintu', 'Mampi'], l: [['Pintu', 'Mampi, everything fine?'], ['Mampi', 'Yes, Pintu.'], ['Pintu', 'Okay good, tell me if you want tea in ten minutes.']]},
  {id: 31, who: ['Joy', 'Pintu'], l: [['Joy', 'How do I push this to Gitea?'], ['Pintu', 'Let us ask him together, I also get stuck on those commands.']]},
  {id: 32, who: ['Rupa', 'Pintu'], l: [['Rupa', 'Someone called — their login OTP isn’t arriving.'], ['Pintu', 'Send me their number, I’ll check inside and tell them.'], ['Rupa', '…okay.']]},
);
Object.assign(Answers, {
  'Hey bro, everything fine? Did you eat?': [
    ['Yes, I ate.', ['', 'Good, good. What was there?']],
    ['Not yet.', ['', 'Eat first! Work will not run away.']],
  ],
  'Hi hi. You okay? Anything needed, just tell me.': [
    ['I’m okay. You?', ['', 'First class, bro.']],
    ['One tea.', ['', 'One tea, coming. No wait, you also come.']],
  ],
  'Hello bro. Good you came. Going anywhere now? Tell me, I will come too.': [
    ['Only to my desk.', ['', 'Okay, I’ll come till there.']],
    ['For a walk.', ['', 'Okay, I’m ready. One minute, my shoe.']],
  ],
  'Hey, all good? You look a little quiet today.': [
    ['Just sleepy.', ['', 'Then tea, bro. There’s no other medicine.']],
    ['I’m thinking.', ['', 'Think, think. I won’t disturb.']],
  ],
  'Oh nice, you’re here. I was just checking on you.': [
    ['I’m always here.', ['', 'That is the problem, bro. Go home on time sometimes.']],
    ['Did something happen?', ['', 'No no, nothing. Something has to happen?']],
  ],
  'Was checking if canteen samosas came out fresh. Should I pick two?': [
    ['Yes, two.', ['', 'Two for you, or one one for both?']],
    ['No, I’m full.', ['', 'Okay. Then both are mine.']],
  ],
  'Next time we take lunch together okay? Going down alone feels boring.': [
    ['Sure, tomorrow.', ['', 'Done! One o’clock. Don’t forget, bro.']],
    ['You’re always on a call then.', ['', 'Two minutes only it takes, bro…']],
  ],
  'Just stretching my legs a little, staring at the screen too long gives headache. Want tea?': [
    ['Yes.', ['', 'Come, I’ll pay. I paid last time too, but it’s okay.']],
    ['Later.', ['', 'Okay. I’ll ask again in ten minutes.']],
  ],
  'Bro, on the server something called 303 is running. You started it?': [
    ['Not me.', ['', 'Then who? See the time, it started at 3:03.']],
    ['Switch it off.', ['', 'I did, bro. Twice.']],
  ],
  'Everybody keeps saying UX, UX. I sit for half an hour and a nice poster is ready. Same thing, right?': [
    ['Don’t let Mampi hear that.', ['', 'No no, I’m telling only you.']],
    ['It’s not the same thing.', ['', 'Okay. Then explain it to me one day, with a drawing.']],
  ],
  'Bro, don’t give our code to anybody outside, okay? We worked so hard on it.': [
    ['Others can help us with it.', ['', 'Or they’ll put their own name on it, bro.']],
    ['Okay, I won’t.', ['', 'Good. You I trust.']],
  ],
  'I drew the full map on paper first, all the short ways. After that, typing is easy.': [
    ['Can I see it?', ['', 'Yes bro, see. This one is the gate, this one is our room.']],
    ['Why not on the computer?', ['', 'The computer is for typing. I think on paper.']],
  ],
  'Bro, I made a zip of the full folder and kept it on desktop, with today’s date. Much safer than git.': [
    ['And if the laptop dies?', ['', 'I made two, bro. One is in my pen drive.']],
    ['How many zips are there now?', ['', 'Don’t ask. I can’t see my desktop any more.']],
  ],
  'I’m just typing it from my notebook. Once it runs, I’ll close this laptop.': [
    ['How much is left?', ['', 'Two pages. My handwriting is bad, so take it as three.']],
    ['Want me to check it?', ['', 'First let it run once, bro. Then you see.']],
  ],
  'Bro, did you change something in my file yesterday? It was working before too. Next time call me, I’ll do it.': [
    ['I only cleaned it a little.', ['', 'No no, it’s okay bro. I wrote that whole thing myself, so I felt a little bad. Next time tell me first, okay?']],
    ['It was very hard to read.', ['', 'If it’s working, why open it again? Let it be.']],
  ],
  'From our website mails were not going yesterday. So I made one new Gmail and put that. Maybe the old one got full.': [
    ['It was a bug. You should have told me.', ['', 'Oh… really? I thought only mine got full. I didn’t want to disturb you for one mail.']],
    ['You changed the office email?!', ['', 'Only for now, bro! But the mail went, right?']],
  ],
  'I wrote the mail password inside the code. Relax, it’s a very long one, nobody can guess it.': [
    ['Everybody can see the code, Pintu.', ['', 'It’s on our own server. Who will come there?']],
    ['Don’t keep it there.', ['', 'Okay okay, then show me where to keep it. I put it there so I don’t lose it.']],
  ],
  'One person called, the login code was not coming on phone. So I saw it in our table and told them. They were so happy.': [
    ['You can see their codes, Pintu?!', ['', 'Yes, it’s written right there. I just looked once, so they don’t stay stuck.']],
    ['That’s not safe.', ['', 'But the SMS was not coming bro, what else to do? Two seconds, finished.']],
  ],
  'You’ve been moving that one button all afternoon? Just give it a nice bright colour and finish.': [
    ['People have to find it easily.', ['', 'Okay okay. You see small things I can’t see. For me, if it works, it’s done.']],
    ['Try using it once without the mouse.', ['', 'Without mouse? Then how will I click, bro?']],
  ],
  'Bro, why does Django need five files for one small form? In PHP everything is on one page.': [
    ['Later, when it’s big, you’ll find things easily.', ['', 'Maybe… I’m still searching, bro.']],
    ['You’ll get used to it.', ['', 'That’s what you said about git too.']],
  ],
  'Bro, how do you sit in front of that black screen all day? My eyes start watering in five minutes. White is better, like paper.': [
    ['Dark mode is easier on the eyes at night.', ['', 'At night maybe… daytime I need it white like my notebook, otherwise I lose track of lines.']],
    ['Fair enough, stick to light mode.', ['', 'Finally somebody doesn’t laugh at my white screen.']],
  ],
  'Hey, I wrote the whole fees page in my notebook yesterday. Just four pages. You want to see before I type it?': [
    ['Sure, show me.', ['', 'Nice! In the notebook nothing comes in red.']],
    ['Send me a photo.', ['', 'Okay. I’ll click all four pages and send.']],
  ],
  'Bro, your code and my code are both showing in one file. Which one should I keep?': [
    ['Don’t delete anything, I’m coming.', ['', 'Okay, I’m not touching. Come fast.']],
    ['Both. I’ll show you.', ['', 'Both?! Okay, you do it. I’ll sit beside and see.']],
  ],
  'Hey bro, this git thing I’m not understanding at all. You’ll show me once?': [
    ['First git pull, then commit and push.', ['', 'Okay wait, let me try…'], .6, ['', 'Still red, bro. Sending a zip was so easy.'], {r: [
      ['Show me your screen.', ['', 'Thank you bro! When you do it, it works every time.']],
      ['You did git add before that?', ['', 'Oh… that one I missed maybe. Wait, I’ll try again.']],
    ]}],
    ['Leave it, send me the zip.', ['', 'Thank you! Sending now. One day I’ll learn it properly.']],
  ],
  'Bro, earlier when I opened that routing file, two blocks of code were showing with arrows. I cleaned out the extra lines I did not recognize and saved… wait, was that your code?': [
    ['Yes. That was my fix from yesterday.', ['', 'Sorry bro! I saw lines I didn’t remember writing, so I thought it was a duplicate.']],
    ['Always ask before clearing conflict lines.', ['', 'Okay okay, next time I will leave it open and call you first.']],
    ['I can restore it from Gitea.', ['', 'Good thing you set up that Gitea server. Sorry again, bro.']],
  ],
  'Bro, everything fine? You’ve been very quiet since morning.': [
    ['I’m fine, Pintu.', ['', 'Sure? You usually talk a little. Tell me if something is wrong.']],
    ['Just tired, focusing on code.', ['', 'Oh okay. Take small break also bro, drink water.']],
    ['Please let me work.', ['', 'Yes yes, sorry. I will just sit quietly here.']],
  ],
  'Are you going for tea in a bit? Tell me when you get up, I don’t feel like going alone.': [
    ['Go ahead, I’m busy.', ['', 'No, going alone is boring. I’ll wait here five minutes.']],
    ['Okay, five minutes.', ['', 'Nice! Finish that line, I am sitting right here.']],
  ],
  'Hey, on my laptop the app page just stopped opening on localhost. I restarted twice also, still saying site cannot be reached.': [
    ['Is the Docker container running?', ['', 'Oh, I have to start that separately? I thought restarting Windows opens it.']],
    ['I’ll check it in a minute.', ['', 'Thanks bro. You always catch it in two seconds.']],
  ],
  'Bro, Gitea signed me out again. I typed the same 1-2-3-4, it still says invalid. Can you check?': [
    ['Maybe try a stronger password after we reset it.', ['', 'Okay okay, I’ll use something else next time. I only took an easy one so I don’t forget.']],
    ['Check if Caps Lock is on.', ['', 'Wait… oh, Caps Lock light is on. Haha, silly me.']],
  ],
  'Wait for me at lunch today, okay? I have to take a quick call, just five minutes. Don’t go without me.': [
    ['Your “five minutes” becomes half an hour.', ['', 'No no, it’s just a quick call today. Please wait, don’t go alone.']],
    ['I’ll eat first if it’s long.', ['', 'No, please wait. I’ll finish fast and come.']],
  ],
  'Bro, our app gives too many turns, right? I found a way to fix it, it’s in my notebook. Will you put it in the app?': [
    ['Sure, leave the notebook on my desk.', ['', 'Nice! When you’re free I’ll explain, step by step.']],
    ['Let’s test it together.', ['', 'Done bro. You walk, I’ll count the turns.']],
  ],
  'Bro, I got samosas from outside, still hot. Take one, don’t say no.': [
    ['Thanks, Pintu.', ['', 'Anytime bro!']],
    ['Maybe after tea.', ['', 'I’ll keep one for you then. Don’t tell the others.']],
  ],
  'I typed git status like you showed, now twenty files are showing red. Did I break something?': [
    ['No, those are just untracked or modified.', ['', 'Oh thank god. Seeing all that red scared me for a second.']],
    ['Come, let’s check together.', ['', 'Yes please, pulling my chair over.']],
  ],
  'Hey, come this side once? It’s not taking my code. Again red.': [
    ['What does it say?', ['', 'It says “rejected”. What did I do to it, bro?']],
    ['Coming in a minute.', ['', 'Okay, I’m waiting here.']],
  ],
  'Nothing much, just scrolling on phone here. Sitting alone on that side gets quiet.': [
    ['Fair enough, just keep volume low.', ['', 'Yes yes, it’s on silent.']],
    ['Need anything?', ['', 'No bro, just giving you company.']],
  ],
  'One minute bro, just finishing call with her. Wait for me for lunch, don’t go without me.': [
    ['I’m already hungry.', ['', 'Two minutes only bro, promise. She gets upset if I cut suddenly.']],
    ['Take your time.', ['', 'Thanks bro! I’ll come right after.']],
  ],
  'Sorry bro, two more minutes. She is telling me something important. Stay here, okay?': [
    ['You’ve been talking for 20 minutes.', ['', 'No bro, just started! Okay okay, hanging up in one minute.']],
    ['Fine, I’ll wait.', ['', 'Nice! You are the best bro.']],
  ],
  'Sorry bro, I stepped on your QR sticker. Does it still scan?': [
    ['I’ll wipe it.', ['', 'Sorry, I was looking at my phone while walking.']],
    ['You always step on this one.', ['', 'It’s right in front of the door, that’s why. I’ll be careful next time.']],
  ],
  'Oops, I stepped on the code again. Everything fine?': [
    ['It’s fine, just a mark.', ['', 'Good, good. Still let me wipe with tissue once.']],
    ['Try looking down once.', ['', 'Haha okay bro, noted.']],
  ],
  'Sorry bro, dirt came on the QR sticker from my shoe.': [
    ['No problem.', ['', 'You always stay calm. I would panic.']],
    ['Needs a tougher cover.', ['', 'True, laminate it properly once.']],
  ],
  'Did you see that cricket highlight yesterday evening? Tomorrow maybe we can play one over near the lawn?': [
    ['Sorry, I’m wearing formal shoes.', ['', 'You always do, bro! Every single day same formal shoes.'], .4, ['', 'Keep sports shoes in your bag one day!']],
    ['Maybe after five.', ['', 'Done! Don’t disappear before five like yesterday.']],
  ],
  'Want to come for cricket? I already have the bat.': [
    ['Yes, let’s go.', ['', 'Good! Come. You bat first.'], {deed: 'cricket'}],
    ['Where is the ball?', ['', 'Joy has it. I don’t know where Joy is.']],
    ['Not today.', ['', 'Okay. But one day you have to come.']],
  ],
  'Do you play cricket? We need one more person. Actually, we need nine more.': [
    ['I can play a little.', ['', 'That’s more than the others. Come.'], {deed: 'cricket'}],
    ['I can only field.', ['', 'Perfect. Nobody wants to field.']],
    ['Then who is playing?', ['', 'Me and Dipu. Dipu doesn’t know yet.']],
  ],
  'Come, let’s go for cricket. You can bat first.': [
    ['Okay, let’s go.', ['', 'Come. The first ball doesn’t count anyway.'], {deed: 'cricket'}],
    ['In these shoes?', ['', 'You and your formal shoes. Okay, then you’re the umpire.']],
    ['I still have work.', ['', 'Work will be there tomorrow. The light goes at half past five.']],
  ],
  'I told everyone cricket at half past four. You’re the first one I see.': [
    ['Then let’s start with two.', ['', 'I like that. Come.'], {deed: 'cricket'}],
    ['I only came to say hello.', ['', 'Hello also counts. Stand here, then it looks like a team.']],
    ['Maybe they forgot.', ['', 'All ten of them? …Yes, possible.']],
  ],
  'Bro, coming for cricket? They’re getting ready near the Academic block.': [
    ['Sorry, I’m wearing formal shoes.', ['', 'You always do, bro! Every single day same formal shoes.'], .35, ['', 'Okay fine, I’m running before batting goes!'], {deed: 'pintuCricketRun'}],
    ['Can’t run in formal shoes, Pintu.', ['', 'You always wear formal shoes.'], .35, ['', 'Fine, I’m rushing — catch you later!'], {deed: 'pintuCricketRun'}],
    ['Go ahead, I’ve got work left.', ['', 'Always work! Okay, I’m running, otherwise they’ll start without me.'], {deed: 'pintuCricketRun'}],
  ],
  'Hey bro, quick cricket match! Come on, don’t just sit here.': [
    ['Sorry, I’m wearing formal shoes.', ['', 'You always do, bro! Every single day same formal shoes.'], .35, ['', 'Okay fine, I’m running before batting goes!'], {deed: 'pintuCricketRun'}],
    ['Can’t run in formal shoes, Pintu.', ['', 'You always wear formal shoes.'], .35, ['', 'Fine, I’m rushing — catch you later!'], {deed: 'pintuCricketRun'}],
    ['Go ahead, I’ve got work left.', ['', 'Always work! Okay, I’m running, otherwise they’ll start without me.'], {deed: 'pintuCricketRun'}],
  ],
  'Cricket time, bro! Coming or not? Everyone is already going to the Academic block.': [
    ['Sorry, I’m wearing formal shoes.', ['', 'You always do, bro! Every single day same formal shoes.'], .35, ['', 'Okay fine, I’m running before batting goes!'], {deed: 'pintuCricketRun'}],
    ['Can’t run in formal shoes, Pintu.', ['', 'You always wear formal shoes.'], .35, ['', 'Fine, I’m rushing — catch you later!'], {deed: 'pintuCricketRun'}],
    ['Go ahead, I’ve got work left.', ['', 'Always work! Okay, I’m running, otherwise they’ll start without me.'], {deed: 'pintuCricketRun'}],
  ],
});
const Pintu = {
  wait: 8, n: 0, act: '', t: 0, hits: 0, dirt: new Map(), kick: 0, HIT: .7, next: rnd(120, 280), DOOR: [-12.4, 5.5],
  awayNext: rnd(70, 125), awayBack: 0, ROAM_SPOTS: ['lobbyB', 'tea', 'porch', 'lobbyA'], VISIT_SPOTS: ['lobbyB', 'tea', 'porch', 'lobbyA', 'myCabin'],
  ACAD_SPOTS: ['acadLab1', 'acadLab3', 'acadFaculty'],
  CRICKET_ASKS: [
    'Bro, coming for cricket? They’re getting ready near the Academic block.',
    'Hey bro, quick cricket match! Come on, don’t just sit here.',
    'Cricket time, bro! Coming or not? Everyone is already going to the Academic block.',
  ],
  cricketAt: 900 + floor(random() * 60), cricketSpot: '', cricketState: '', cricketGone: false, cricketWait: 0,
  SAYS: [
    'Sorry bro, I stepped on your QR sticker. Does it still scan?',
    'Oops, I stepped on the code again. Everything fine?',
    'Sorry bro, dirt came on the QR sticker from my shoe.',
  ],
  get p() { return Folk.by.Pintu; },
  /** The only one he ever steps on: inside the door of their room. */
  get code() { return CODES.find(c => c.f === 0 && hypot(c.x - this.DOOR[0], c.v - this.DOOR[1]) < 1.2); },
  /** With his shoe on it no camera reads it (main.js, phone.js). */
  dirty(c) { return (this.dirt.get(c.node) || 0) > .5; },
  askPool(p) {
    const T = Talk.Pintu;
    if (this.cricketSpot && p?.at === this.cricketSpot) return T.acadCricket;
    if (p?.at === 'pitch') return T.pitch;
    if (p?.at === 'badmPintu') return T.badm;
    if (p?.at === 'ne') return T.askDesk;
    if (p?.at === 'myCabin') return T.askCabin;
    return T.askRoam;
  },
  tauntPool(p) {
    const T = Talk.Pintu;
    return p?.at === 'myCabin' ? T.tauntCabin : T.tauntDesk;
  },
  own(p = this.p) {
    const T = Talk.Pintu, at = p?.at || 'myCabin';
    const odd = this.n > 3 && random() < (Folk.awake ? .36 : .16);
    const kind = this.cricketSpot && at === this.cricketSpot ? 'acadCricket' : at === 'pitch' ? 'pitch' : odd ? 'odd' : at === 'badmPintu' ? 'badm' : at === 'myCabin' ? 'ownCabin' : at === 'ne' ? 'ownDesk' : 'ownRoam';
    const all = T[kind], key = 'Pintu' + kind;
    const left = all.map((_, i) => i).filter(i => !Folk.told.has(key + i));
    if (!left.length) {
      for (const [i, q] of all.entries()) {
        Folk.told.delete(key + i);
        const s = q.at(-1)[1];
        (Answers[s] || []).forEach((_, k) => Folk.told.delete(s + k));
      }
      return null;
    }
    const i = !odd && kind === 'ownCabin' && this.n < 2 ? left[0] : left[floor(random() * left.length)];
    Folk.told.add(key + i); this.n++;
    return all[i].map(t => Array.isArray(t) ? ['Pintu', t[1]] : t);
  },
  tick(dt, w) {
    const p = this.p, F = Folk; if (!p) return; if (p.off || F.pintuBlind()) { this.act = ''; return; }
    const d = hypot(p.x - w.x, p.v - w.v), level = w.f === p.f && abs(w.y - p.y) < 1, quiet = !F.now && !F.with && !F.lines.length && !Desk.on;
    this.kick = 0;
    if (this.act) { this.step(dt, w, p, d, level, quiet); return; }

    // During work hours he stays mostly at his own desk (ne), roams around campus often,
    // and only drops by the red chair beside the player (myCabin) occasionally — even less once things are done.
    const m = Sky.shown(), workHrs = (m >= 590 && m < 772) || (m >= 830 && m < 1012);
    const done = typeof Backend !== 'undefined' && Backend.finished;
    // Reset afternoon cricket rush cleanly if clock jumped back earlier
    if (this.cricketState && m < this.cricketAt - 10) {
      this.cricketState = ''; this.cricketGone = false; this.cricketSpot = ''; this.cricketWait = 0; p.runs = false;
    }
    // Clear running flag once Pintu reaches the Academic Block room
    if (this.cricketGone && p.at === this.cricketSpot && !p.path && !p.legs?.length && p.runs) p.runs = false;
    // Random 3:00–4:00 PM cricket invite and rush to Academic Block
    if (!Folk.pintuBlind() && m >= this.cricketAt && m < 992) {
      if (!this.cricketState) {
        this.cricketSpot = this.ACAD_SPOTS[floor(random() * this.ACAD_SPOTS.length)];
        if (w.f === 0 && hypot(p.x - w.x, p.v - w.v) < 11 && quiet) {
          this.cricketState = 'ask';
          this.cricketWait = 16;
          F.faces(p, w, 10, ['Pintu', this.CRICKET_ASKS[floor(random() * this.CRICKET_ASKS.length)]]);
        } else {
          this.rushCricket(w);
        }
        return;
      }
      if (this.cricketState === 'ask') {
        this.cricketWait -= dt;
        if (this.cricketWait <= 0 || (!F.with?.g.includes(p) && !F.now && !F.lines.length)) this.rushCricket(w);
        return;
      }
      if (this.cricketGone && m < 995) {
        if (this.VISIT_SPOTS.includes(p.sent)) p.sent = '';
        return;
      }
    }
    if (p.at === 'badmPintu' || m >= 1028) {
      if (this.VISIT_SPOTS.includes(p.sent)) p.sent = '';
      return;
    }
    if (!workHrs) {
      if (this.VISIT_SPOTS.includes(p.sent)) p.sent = '';
    } else if (!p.path && !p.legs?.length && !F.with?.g.includes(p)) {
      if (p.at === 'ne' && !p.sent) {
        if ((this.awayNext -= dt) <= 0) {
          if (random() < (done ? .16 : .32)) {
            p.sent = 'myCabin';
            this.awayBack = done ? rnd(18, 28) : rnd(24, 40);
            this.awayNext = done ? rnd(115, 180) : rnd(75, 130);
          } else {
            p.sent = this.ROAM_SPOTS[floor(random() * this.ROAM_SPOTS.length)];
            this.awayBack = rnd(32, 55);
            this.awayNext = done ? rnd(85, 140) : rnd(65, 110);
          }
        }
      } else if (this.VISIT_SPOTS.includes(p.sent)) {
        if ((this.awayBack -= dt) <= 0) p.sent = '';
      }
    }

    // Some time or other he gets up and steps on the code inside the room door
    if ((p.at === 'myCabin' || p.at === 'ne') && !p.path && !p.legs?.length && quiet && (this.next -= dt) <= 0) {
      const c = this.code; this.next = rnd(160, 420);
      if (c && !this.dirt.has(c.node) && hypot(c.x - w.x, c.v - w.v) > .8) {
        const a = atan2(p.x - c.x, p.v - c.v); this.act = 'goes'; this.t = 0;
        F.AT.stamp = [c.x + sin(a) * .2, c.v + cos(a) * .2, (a + PI) / RAD, c.f]; p.sent = 'stamp'; return;
      }
    }
    const inn = q => q.x > -16.4 && q.x < -7.2 && q.v > 2 && q.v < 6.9;
    if (!quiet || !level || p.path || p.legs?.length || !(d < 3.4 || d < 8 && inn(w) && inn(p)) || F.blocked(w, p.x, p.v, p.y)) { this.wait = max(this.wait, 1.8); return; }
    if ((this.wait -= dt) > 0) return;
    this.wait = 28 + 30 * random();
    const l = this.own(p); if (l) F.faces(p, w, 9, ...l); else this.wait = 2;
  },
  step(dt, w, p, d, level, quiet) {
    const F = Folk, c = this.code; this.t += dt; if (!c) { this.done(p); return; }
    if (this.act === 'goes') {
      if (p.at === 'stamp' && !p.path && !p.job && !p.legs?.length) { this.act = 'steps'; this.t = 0; }
      else if (this.t > 60 || !p.sent) this.done(p);
      return;
    }
    if (this.act === 'steps') {
      const k = (this.t - this.HIT) / .3;
      if (k > -2 && k <= 0) this.kick = .32 * sin(-k / 2 * PI);
      if (this.t - dt < this.HIT && this.t >= this.HIT) { this.dirt.set(c.node, .6); delete App.seen[c.node]; if (level) Night.step(c.x, c.v); }
      if (this.t > 1.7) { this.act = 'says'; this.t = 0; if (quiet && level && d < 7 && F.free(w, p)) F.faces(p, w, 9, ['Pintu', this.SAYS[this.hits++ % 3]]); }
      return;
    }
    if (quiet && this.t > 2) this.done(p);
  },
  rushCricket(w) {
    const p = this.p;
    if (!p || this.cricketGone) return;
    if (!this.cricketSpot) this.cricketSpot = this.ACAD_SPOTS[floor(random() * this.ACAD_SPOTS.length)];
    this.cricketState = 'gone';
    this.cricketGone = true;
    this.cricketWait = 0;
    p.sent = '';
    p.runs = true;
    Folk.send(p, this.cricketSpot);
  },
  done(p) { this.act = ''; this.t = 0; this.wait = max(this.wait, 30); if (p.sent === 'stamp') p.sent = ''; },
  swept() { if (this.dirt.size) this.dirt.clear(); this.act = ''; if (this.p?.sent === 'stamp') this.p.sent = ''; },
  offers(w, try_) {
    for (const n of this.dirt.keys()) {
      const c = CODES.find(c => c.node === n);
      if (c && c.f === w.f && !this.act) try_(c.x, c.v, w.y, 1.6, {p: [c.x, w.y + .1, c.v], text: 'Wipe it clean', do: () => {
        if (Night.c) { const o = Night.from(c.x, c.v, .1); for (const at of [0, .19, .37]) Night.rush(o, 1500, 900, .16, .05, {q: .7, at, soft: .05}); }
        this.dirt.delete(n); delete App.seen[n];
        Folk.say(['', ['Good as new. It has to stand more than that.', 'It should be harder than a shoe.', 'Next time under glass.'][this.wiped = ((this.wiped ?? -1) + 1) % 3]]);
      }});
    }
  },
  /** He takes the bat along, there and back: in one hand by the handle, hanging at his side. Standing, its toe rests on the ground. */
  bat(p) { if (p.off || p.sit) this.has = false; else if (p.at === 'pitch') this.has = true; else if (!p.path && !p.legs?.length) this.has = false; return !!this.has; },
  /** Outside he holds his bat; at lunch he talks on the phone; in myCabin he scrolls his phone casually; at a code he lifts his foot. */
  how(p, t) {
    if (this.kick) return {stamp: this.kick};
    if (this.bat(p) && !p.runs) return {arms: s => s > 0 ? [[.31, .80, .10], [.30, 1.10, -.02]] : null};
    if (p.path || p.legs?.length) return null;
    if (p.at === 'gfCall') {
      return {
        arms: s => s > 0 ? [[.16, 1.56, .14], [.28, 1.30, .10]] : null,
        mouth: .25 + .25 * max(0, sin(t * 7.5)),
      };
    }
    if (p.at === 'myCabin' && !Folk.with?.g.includes(p)) {
      const scroll = Haunt.calm ? 0 : .012 * sin(t * 2.1);
      return {
        arms: s => s > 0
          ? [[.042, 1.155 + scroll, .295], [.21, 1.14, .08]]
          : [[-.042, 1.148, .295], [-.21, 1.14, .08]],
      };
    }
    return null;
  },
  /** A flat piece of wood from [A] to [B]: [w] wide towards [side], [d] thick. */
  blade(r, A, B, w, d, side, col) {
    const Y = [B[0] - A[0], B[1] - A[1], A[2] - B[2]], l = hypot(...Y) || .001, y = Y.map(q => q / l), S = [side[0], side[1], -side[2]], k = S[0] * y[0] + S[1] * y[1] + S[2] * y[2]; let x = S.map((q, i) => q - k * y[i]); const m = hypot(...x) || 1; x = x.map(q => q / m); const z = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]];
    r.put(r.block, [x[0] * w, x[1] * w, x[2] * w, 0, ...Y, 0, z[0] * d, z[1] * d, z[2] * d, 0, A[0], A[1], -A[2], 1], [w * w, l * l, d * d], col);
  },
  draw(r, w) {
    {
      const p = this.p;
      if (p && !p.off && p.f === w.f && !p.runs && this.bat(p) && !Folk.pintuBlind()) {
        // Along the arm he holds it with: [e] 0 the top of the handle, 1 the toe. Walking, the toe is off the ground and swings a little.
        const s = sin(p.h), c = cos(p.h), go = min(1, p.go || 0), toe = [.36, .035 + .13 * go, .30 + .05 * go * sin(p.gait * 4)], top = [.305, .91 + .02 * go, .065], at = (e, side = 0) => { const [a, b, f] = [0, 1, 2].map(i => mix(top[i], toe[i], e)); return [p.x + (a + side) * c + f * s, p.y + b, p.v - (a + side) * s + f * c]; };
        r.rise = 0; r.bar(at(0), at(.40), .017, [.16, .13, .12]); r.bar(at(.34), at(.46), .021, [.80, .64, .40]); this.blade(r, at(.42), at(1), .108, .040, [c, 0, -s], [.86, .70, .45]); this.blade(r, at(.50), at(.93), .034, .064, [c, 0, -s], [.80, .64, .40]);
      }
      if (p && !p.off && !p.path && !p.legs?.length && w.f === 0 && !Folk.pintuBlind()) {
        const s = sin(p.h), c = cos(p.h), at = (a, b, f) => [p.x + a * c + f * s, p.y + b, p.v - a * s + f * c];
        if (p.at === 'gfCall') {
          r.rise = 0;
          r.cube(...at(.18, 1.56, .10), .028, .125, .062, p.h, [.10, .11, .14]);
        } else if (p.at === 'myCabin' && !Folk.with?.g.includes(p)) {
          r.rise = 0;
          r.cube(...at(0, .71, .305), .072, .115, .016, p.h, [.08, .09, .12]);
          r.cube(...at(0, .722, .295), .056, .092, .005, p.h, [.26, .42, .62]);
        }
      }
    }
    for (const [n, k] of this.dirt) {
      const c = CODES.find(c => c.node === n);
      if (!c || c.f !== w.f || hypot(c.x - w.x, c.v - w.v) > 14) continue;
      const y = Own.place.ground(c.x, c.v, Own.place.ys[c.f] + .3) + .017, mud = [[.24, .18, .13], [.30, .23, .17], [.20, .15, .11]];
      r.rise = 0;
      [[-.05, .02, .5], [.07, -.04, -.35], [0, .05, 1.5]].slice(0, Math.ceil(k * 3)).forEach(([a, b, h], i) => {
        const s = sin(h), q = cos(h);
        r.orb(c.x + a + s * .055, y + i * .0015, c.v + b + q * .055, .060, .004, mud[i], .085, h);
        r.orb(c.x + a - s * .085, y + i * .0015, c.v + b - q * .085, .047, .004, mud[i], .050, h);
      });
    }
  },
};
