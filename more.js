'use strict';
// More to say, for everybody (added to talk.js and answers.js), so that a second visit hardly repeats the first. One line of this file is one piece:
//   'Hello.'                          whoever is being asked says it
//   'Joy: Hi. | .5 | Mampi: Hey.'     several speak, one after the other; a number is a pause in seconds
//   ['walk', '…']                     it's also one of the things to know (walk, 303, charger, chair, phone, glasses, four)
// [ask] is what they say before the player has sat down at the desk: friendly, nothing dark in it, that part is shown to visitors. [dark] comes after it.
// Nobody ever says why it is the player.
{
  const WHO = /^(Joy|Mampi|Bikram|Pintu|Dipu|Rana|Rupa|Tuli|Director|Boss|Assistant|Officer|Teacher|Guard|Sweeper|Hostel guard|Behind the door|A voice|Another voice|Me): /;
  const piece = s => s.split(' | ').map(t => /^\.?\d+(\.\d+)?$/.test(t) ? +t : WHO.test(t) ? [t.match(WHO)[1], t.replace(WHO, '')] : ['', t]);
  const add = (T, more) => { for (const [k, l] of Object.entries(more)) (T[k] ||= []).push(...l.map(q => Array.isArray(q) ? {k: q[0], l: piece(q[1])} : piece(q))); };
  const all = {
    friends: {
      hi: ['Joy: There you are! We kept your chair warm. | Bikram: I didn’t.', 'Mampi: Hi. Don’t look at my screen, it isn’t finished.', 'Joy: Hey! Say something clever. | .5 | Joy: Too late.', 'Bikram: You’re early. | Mampi: For tomorrow, maybe.', 'Joy: Hi! Samosa? | Mampi: That’s mine. | Joy: It was yours.', 'Pintu: Hi bro, everything fine na? Good you came. | Joy: He means hi.'],
      ask: ['Mampi: Joy wants to call the next version “Joy”. | Joy: It’s short and it’s happy.', 'Bikram: Somebody put a plant on my desk. | Joy: It’s a present. | Bikram: It needs water. That’s work.', 'Joy: We’re voting. Window open or shut? | Mampi: Open. | Bikram: Shut. | Joy: See? That’s how every meeting goes.', 'Mampi: I walked the whole corridor with my eyes shut and your app. | Joy: And? | Mampi: I met the wall. But it had warned me.', 'Joy: My mother asked what I do here. I said computers. So I had to fix the fridge. | .5 | Joy: It works now.', 'Bikram: Who set a meeting for five to six? | Mampi: You did. | Bikram: Then it’s cancelled.', 'Joy: Guess how many steps it is to the canteen. | Mampi: Ask the app. | Joy: I did. It said turn round.', 'Mampi: The coffee upstairs is free. It tastes free, too.', 'Joy: We had a power cut yesterday. Best hour of the week.', 'Pintu: Bro, this git push is showing red again, can you see once? | Mampi: Again, Pintu? | Pintu: I followed the steps only yaar.', 'Pintu: Tea break anyone? | Mampi: Go ahead, Pintu. | Pintu: No, alone is boring, wait for everyone.'],
      dark: [['walk', 'Joy: I asked what the footprints upstairs look like. | Mampi: And? | Joy: “Small.”'], ['303', 'Mampi: My alarm went off at 3:03. I never set it. | Bikram: Did you get up? | Mampi: No. | Bikram: Good.'], 'Bikram: Don’t sit with your back to the door. | Joy: Why do you always say that? | Bikram: I said it to the last one, too.', ['chair', 'Joy: They measured the chairs again today. | Mampi: Who measures chairs? | Joy: Somebody who needs one to fit.'], ['glasses', 'Mampi: There’s a parcel at Reception. From an optician. | Joy: Which of us needs glasses? | 1 | Mampi: Let’s eat.'], ['phone', 'Joy: If it ever comes close, hold up your phone. | Mampi: And then? | Joy: Then hope you’ve charged it.'], ['four', `Bikram: I’m off on the ${Eve.day}. | Joy: Me too. | Mampi: Me too. | 1 | Joy: Oh. You aren’t, are you?`], 'Mampi: Has anybody told… | Bikram: No. | Joy: We said we wouldn’t. | .8 | Joy: Hi! Nice jacket.', ['charger', 'Joy: I put a label on every charger here. | Mampi: Mine says “Mampi”. | Joy: This one says “come back”. I didn’t write that.'], 'Joy: It’s nice that you’re here. | Mampi: Joy. | Joy: What? I’m only saying it while I can.'],
      taunt: ['Joy: Okay. That one hurt. | Mampi: Don’t disturb us, please. We’re eating.', 'Bikram: Somebody needs sugar. | Mampi: Somebody needs a door.'],
      me: ['Joy: You’re the nicest one we’ve had. | Mampi: Joy! | Joy: Here! The nicest one here!', 'Bikram: Take the bus today. | 1 | Bikram: Any bus.'],
    },
    boys: {
      hi: ['Rana: Boss! Lend me ten rupees. | Dipu: Don’t. It’s never ten.', 'Dipu: Act normal. | Rana: I am normal. | Dipu: Then act.', 'Rana: Hey. You didn’t see us.', 'Dipu: Is the sir coming? | Rana: Which sir? | Dipu: Any sir.'],
      ask: ['Dipu: We have a five-minute break. | Rana: Since this morning.', 'Rana: I’m making a film. Dipu plays the wall. | Dipu: I play it well.', 'Rana: If I count all the bikes, is that statistics? | Dipu: It’s eleven bikes. | Rana: That’s my project.', 'Dipu: Can your app find something for me? | Rana: What? | Dipu: My attendance.', 'Rana: They say the canteen has a new cook. | Dipu: It’s the old cook with a new hat.', 'Dipu: I could ride that one with my eyes shut. | Rana: You can’t ride it with them open.'],
      dark: [['303', 'Rana: New rule. Three past three, once down the corridor, no light. | Dipu: Who made that rule? | Rana: It was on the board. I thought it was you.'], ['walk', 'Rana: My video has eleven views. One of them watches it every night at three. | Dipu: Block it. | Rana: I did. It still watches.'], ['charger', 'Dipu: A senior went back in for a charger once. | Rana: And? | Dipu: We still have the bike.'], 'Rana: Count us. | Dipu: Two. | Rana: And the one behind the tree? | .8 | Dipu: Not funny.', ['glasses', 'Rana: I tried on dark glasses in the shop. | Dipu: And? | Rana: The man said they’re already paid for.'], ['four', 'Dipu: The hostel empties at half past three, once a year. | Rana: Fire drill. | Dipu: With candles.'], ['chair', 'Rana: I carried chairs for the photo. Ten, they said. | Dipu: So? | Rana: Nine people sat down. And everybody thanked me for the tenth.']],
      taunt: ['Rana: Write that down, Dipu. | Dipu: I can’t write. That’s why I’m here.', 'Dipu: It talks! | Rana: Let’s go before it does it again.'],
      me: ['Rana: Dipu, don’t look. | Dipu: I’m not looking. | 1 | Rana: Do you have a bike? You should have a bike. Today.'],
    },
    Joy: {
      hi: ['Arre, you came! Had tea?', 'Good you came. Net is working on your side?', 'Hi hi. You look tired. Bus was late again?', 'Hey! One minute, let me save this. Okay, tell me.'],
      ask: ['My laptop is hanging since morning yaar. What to do?', 'You heard? Tomorrow also the server will be down.', 'Your salary came?', 'I told your app I’m hungry. It took me straight to the canteen.', 'One bug is there since last month. I fix it here, it comes there.', 'Sunday what are you doing? We’re going for momo.', 'Tomorrow is Mampi’s birthday. What should I get for her?'],
      dark: [['chair', 'They asked who will sit beside you in the photo. I raised my hand. | .8 | Then they said nobody should sit there.'], ['303', 'On the stairs I looked at my watch. 3:03. But it was evening, not even six.'], ['charger', 'I bought one extra charger for you. Keep it at home. Don’t ask me why.'], ['four', 'I never said yes to them. I only didn’t say no. They wrote it as yes.'], ['phone', 'If I’m alone upstairs, I call Ma. Not to talk also. Just so the phone stays on.'], 'Last year one person was here who used to laugh just like you. Today only I remembered.'],
      taunt: ['Arre, what happened to you today?', 'You didn’t sleep or what?', 'This is not you. Go eat something.'],
      me: ['Don’t make me lie yaar. I’m very bad at it.', 'It was not my idea. | 1 | The… the new logo, I mean.'],
    },
    Mampi: {
      hi: ['Hi. Quick, which green? Too late, I’ve chosen.', 'Hey. You walk like somebody with a question.', 'Oh, good. A second opinion.', 'Hey. Don’t touch the screen. Everybody touches the screen.'],
      ask: ['They want the logo bigger. They always want the logo bigger.', 'I made the button rounder. Nobody noticed. Everybody pressed it.', 'Say something nice about this font. It has had a hard day.', 'Joy waters my keyboard whenever the tea comes.', 'I read the whole notice board once. It’s longer than my thesis.', 'I told Pintu that every colour is only three numbers. I’ve never seen anybody so happy.', 'I turned my screen off and used it by ear for an hour. I’ve been saying sorry to everybody since.'],
      dark: [['charger', 'Four people went back for a charger. I drew a chart. Then I deleted the chart.'], ['glasses', 'I was asked to touch up the group photo. “Leave the glasses,” they said. “Do something about the smile.”'], ['four', `There’s something in everybody’s calendar on the ${Eve.day}. Four in the morning. It’s called “the usual”. I can’t delete it.`], ['phone', 'Whatever walks up there, it goes round anybody with a lit screen. So mine never sleeps.'], 'I made the card for your goodbye. | .8 | Your birthday. I meant your birthday.', 'The mirror in the washroom upstairs is a little late. You wave, and then it waves.'],
      taunt: ['Noted. In red.', 'Say that again and I’ll make your button beige.', 'Hm. No. That doesn’t suit you.'],
      me: ['I voted against it. | 1 | Against the… the new chairs.', 'Go home, and don’t let them take the photo. That’s all I’m saying.'],
    },
    Bikram: {
      hi: ['Morning.', 'You again. Good.', 'Sit, if you have to.', 'Hm? Ah. Yes.'],
      ask: ['I don’t like the new chair. I didn’t like the old one either. But that one I knew.', 'There are two kinds of files. Saved ones, and stories.', 'Tea at half past four. Not before. Not after.', 'I printed it. Then I read it. More people should try that.', 'The young ones ask me how it used to be here. The printer was louder.', 'Your app said good morning to me. It’s the only one here that does.', 'I’ve had this pen since my first day. Don’t touch the pen.'],
      dark: [['chair', 'I always stand at the edge of the photo. From the edge they can’t put you in the middle.'], ['four', 'I went once. I stood at the back. I’ve been tired ever since.'], ['303', 'I’m awake at three past three. Every night. I don’t look at the clock any more.'], ['walk', 'It doesn’t want anything from me. It goes past my desk and stops at yours.'], 'They’re friendly to you, aren’t they? | .9 | More than last month.', ['phone', 'Keep your phone on the desk, screen up. The one before you kept it in the drawer.']],
      taunt: ['I’ve heard better from the printer.', 'Yes, yes.', 'I have a daughter of sixteen. Try harder.'],
      me: ['I’ve cleared out that desk once already. | 1.2 | Don’t make me do it twice.'],
    },
    Rupa: {
      hi: ['Welcome. Mind the mat, it moves.', 'Good day. Visitor or staff? Ah. You.', 'Hello. If it’s about the Wi-Fi, no.'],
      ask: ['Most people ask me for the washroom. A few ask how I am. You can choose.', 'Somebody handed in half an umbrella. I’m waiting for the other half.', 'A man came in this morning with a cane and your app. He found this desk all by himself. | .6 | I stood up for him. He heard that, too.', 'The Academic Building is the one with the noise.', 'I say “please wait” eighty times a day. At home I say it to the rice.', 'Somebody asked for the way to the way out. I liked that one.'],
      dark: [['glasses', `A parcel comes every ${Eve.month}, from an optician. No name on it. I asked once. “It’ll fit,” they said.`], ['chair', 'The photographer rang. I said what I say every year. Ten chairs.'], ['four', 'Half the staff asks me for the gate key. For a quarter to four. In the morning. | .7 | I’ve stopped asking what for.'], `Your visitor card ends on the ${Eve.eve}. | .9 | You’re staff. You shouldn’t have a visitor card.`, ['303', 'The phone rang while I was looking at it. No number. A voice said my shift was over. It wasn’t.']],
      taunt: ['Thank you for your feedback.'], me: ['Please sign out today. | 1 | Really out. Not only in the book.'],
    },
    Tuli: {
      hi: ['Oh. I thought you were my turn.', 'Hello. This sofa is taken. By me, in a way.', 'Hi. Not that side. That side swallows people.'],
      ask: ['They said five minutes. They didn’t say which five.', 'I have number 41. They’re at 12. There’s nobody else here.', 'I know every leaf of that plant now.', 'Coffee. I dream of coffee. It’s in the pantry on the first floor, if anybody asks.'],
      after: ['They called the one before me in for “just a small signature”.', ['chair', 'I saw the plan for the photo. The middle chair has no name on it. It has measurements.'], ['four', 'If somebody gives you flowers this week, say you can’t stand flowers.'], 'They smiled at me the whole interview. All of them. The whole time.', ['phone', 'Charge your phone. Do it now, not later.']],
      taunt: ['I’ve waited here for four hours. You can’t hurt me.', 'Take a number.'], me: ['I’m only waiting here. | .8 | So were you, once.'],
    },
    'Mr. Saha': {
      hi: ['Quietly. Good day.', 'Ah. The one with the phone. Softly, please.', 'Good day. Wipe your feet. Books can smell rain.'],
      ask: ['People fold the corners. I unfold them. That’s the job.', 'I know who comes to read and who comes to sit in the shade.', 'There’s one good chair in here. This one.', 'Somebody left a samosa in “Networks, Volume Two”. As a bookmark.', 'They call it silence. I call it the only thing I own.', 'Your app talks more softly in here. I noticed. Thank you.', 'If you can’t find a book, it isn’t lost. It’s resting.'],
      late: ['The lights go off by themselves. I stay by myself.', 'Sometimes a page turns over there. I let it finish.', 'Take the big path home. Not the one past the platform.'],
      dark: [['chair', `I have every yearbook but one. They borrow that one each ${Eve.month}. To see how it’s done.`], ['charger', 'There was a charger in the socket behind the last shelf. Nothing on the other end. It was warm.'], ['phone', 'I tell everybody to switch their phones off in here. | .8 | You leave yours on.'], ['walk', 'She used to come here to read. | 1 | Nobody. The cat.'], ['four', `From that window you can see the platform. In the last week of ${Eve.month} I don’t look out of that window.`]],
      taunt: ['Lower. Say it lower.', 'Overdue. That’s what you are.'], me: ['I’ve put a book aside for you. | .9 | Take it with you. Don’t bring it back.'],
    },
    Guard: {
      hi: ['Ah, the talking phone. Good day.', 'Come in, come in. Mind the big gate.', 'Good day. I stand, you walk. Everybody has a job.'],
      ask: ['I know every car here by its cough.', 'A dog comes at noon. It never signs.', 'People used to ask me for the way. Now they ask your phone. I’ve never been so bored.', 'The bus brings them before ten and takes them at six. In between I look after the road.', 'Twelve years on this gate. It squeaks in a different way when it’s going to rain.', 'Somebody threw a ball over the wall. I threw it back. It came back.'],
      late: [
        'It’s past closing. Sign the register in the lobby if you’re going in—if it lets you.',
        ['charger', 'Every night someone comes back for a bag or a charger. | .7 | Half of them take until morning to come out.'],
        ['phone', 'Keep your phone on if you go inside. | .6 | The corridor lamps don’t like company after twelve.'],
      ],
      dark: [['303', 'If you’re here at that hour, you’ll hear the bell. | .8 | We haven’t got a bell.'], ['four', 'One night a year I’m told to watch the road and not the yard. So I watch the road.'], ['chair', 'Ten chairs go out for the photo. Nine come back in under somebody’s arm. One they carry with both hands.'], ['phone', 'My torch goes out in there. My phone doesn’t. So I walk with the phone.'], 'Every year the same face goes in at night. | .8 | No. Not the same face. The same walk.'],
      taunt: ['I’ve been shouted at by buses.', 'Say it to the gate. It’s heard worse.'], me: ['I lock it at night. I have to. | 1 | Be on the other side by then.'],
    },
    'Hostel guard': {
      hi: ['Card?', 'Stop there. Hostel ID card.'], ask: ['No card, no stairs. No stairs, no room. It’s simple.', 'Everybody forgot it “just today”.', 'The milk doesn’t get in without a card either.', 'I don’t make the rules. I enjoy them.'],
      dark: ['The room at the end? There is no room at the end.', ['four', 'They sign out at half past three. All of them. I write “gone for a walk”.'], 'You want to get in. | .8 | The last one wanted to get out.'], taunt: ['Nice. Does it have a card?', 'I used to be a wrestler. Ask the door.'], me: ['I know you from the picture upstairs. | .8 | I don’t know any picture. Go.'],
    },
    Sweeper: {
      hi: ['Not there. It’s wet. And there, too.', 'Hello, dear.', 'Walk round. Walk round.'],
      ask: ['I know you all by your shoes.', 'The tree throws them down, I pick them up. One of us will stop one day.', 'Somebody stuck paper squares on my floor. For the blind, they say. So I sweep round them.', 'Chewing gum. Grown people, and chewing gum.', 'This broom is older than the lift. And it’s never been out of order.'],
      dark: [['walk', 'I don’t mop after dark. Something goes over it again behind me.'], ['chair', 'Nine of those chairs have dust on them. The tenth never does.'], ['glasses', 'Every January I find a pair of dark glasses behind the platform. I put them in the drawer. With the others.'], `The flowers come on the ${Eve.eve}. On the ${Eve.day} I sweep them up. | .8 | Nobody tells me who they were for.`, ['four', 'They tell me not to come in that morning. I come anyway. Somebody has to.']],
      taunt: ['My broom can hear you.', 'Such nice shoes, and such a mouth.'], me: ['Eat something warm. | .8 | And call your mother today.'],
    },
    Woman: {hi: ['You’re on my side of the road.'], ask: ['I don’t need a phone. I know the way.'], dark: ['Some mornings somebody stands at that gate and looks right through me.'], taunt: ['I’ve been called worse by better.']},
    Director: {
      hi: ['Yes? Briefly, please.', 'Good day. Did my assistant let you in?'],
      ask: ['I’ve seen the numbers. They’re numbers. Well done.', 'We have guests on Monday. Could your phone say something friendly to them?', 'This laptop asks me for a password every morning. Every morning we start from the beginning.', 'I want this to be the first institute where nobody has to ask for the way. | .5 | I had to ask for the way this morning.', 'Please don’t move the pen. It’s exactly right.', 'Is there anything else? | Assistant: The next one is waiting, sir. | Boss: Let them wait. It makes us look busy.'],
      dark: [['charger', 'Your charger? How should I know anything about your charger? | Assistant: Sir. | Boss: I said I don’t know.'], ['303', 'The clock is being repaired. | Assistant: Since when, sir? | Boss: Since always.'], ['walk', 'There’s nobody up here at night. | .8 | Assistant: Almost nobody, sir.'], ['phone', 'You’ll switch your phone off for the meeting, I hope. | 1 | Boss: For the whole night, if you can.']],
      taunt: ['Assistant: Shall I, sir? | Boss: Not yet.'], me: ['I haven’t signed anything with your name on it. | 1 | Assistant: Not yet, sir. | Boss: Please go.'],
    },
    Officer: {
      hi: ['I’m at lunch.', 'Hm? Put it there.'], ask: ['This stamp needs another stamp.', 'Yours is on top. The pile is upside down.', 'I approved something this morning. I hope it was yours.', 'Three copies. One for me, one for the shelf, one for the rain.', 'We’re digital now. I print every e-mail.'],
      dark: [['chair', 'One chair, new, for outdoors. I asked what it’s for. “For one day,” they said.'], ['charger', 'We order one charger less every year. Nobody has ever complained.'], ['glasses', '“Glasses, dark, one pair.” It’s under office supplies. I’ve stopped asking.'], `There’s a file with your name on it. It’s very thin. They all are, by ${Eve.month}.`],
      taunt: ['There’s a form for complaints. We’ve run out.', 'I’ve been insulted by auditors.', 'Next.'], me: ['I only stamped it. | .9 | I stamp everything.'],
    },
    teacher: {
      hi: ['Come in or stay out. The door can’t decide either.'], ask: ['Thirty students, four calculators, one battery.', 'They understood it yesterday. Today is a new day.', 'I asked them what a loop is. They’ve been answering since this morning.'],
      dark: [['chair', 'I’ve been told to keep one seat free. Nobody has told me for whom.'], ['four', `No class on the ${Eve.day}. Nobody would be awake.`], 'Somebody at the back always knows the answer. I don’t look up any more.'], taunt: ['Would you like to say that at the blackboard?', 'See me after class. Both of you.'], me: ['I never taught you anything that would help. | 1 | I’m sorry.'],
    },
    student: {
      hi: ['Hey. You dropped something. No, that’s mine.', 'Hi. Don’t tell anybody I’m outside.'],
      ask: ['I’ve done the homework. Last week’s.', 'Can your phone do my homework? No? What’s it for, then?', 'There’s cricket at five. The bat belongs to somebody from the startup.', 'First floor, they said. They didn’t say of which building.', 'I followed a squirrel. I don’t want to talk about it.', 'That road looks so short on the map.'],
      dark: [['four', `Somebody wants to borrow my white shirt for the night of the ${Eve.eve}. Only for the night.`], ['chair', 'We practised standing for the photo. “Leave the middle free,” they said.'], ['charger', 'A senior told me: leave the charger, leave the phone, leave your shoes. But leave.'], 'I had to learn something by heart for a club. I don’t know the language. | .7 | I don’t know the club either.', ['phone', 'When the light goes out up there, everybody lifts their phone. Nobody says why. Everybody does it.']],
      taunt: ['Says the one who talks to a phone.'],
    },
    reader: {
      hi: ['Hi. I’m on page two.', 'Shh. He’s looking.'], ask: ['I came for the silence. Now I can hear myself think. It’s awful.', 'Whoever wrote this book doesn’t like people.', 'The fan turns the pages for me. It’s a faster reader than I am.', 'I’ve underlined everything. Now nothing is important.'],
      dark: [['303', 'Page 303 is missing in this one. In that one, too. I’ve looked in eleven.'], ['walk', 'If you stay late, the chair across from you moves. Only a little. As if somebody sat down to read.'], ['glasses', 'Somebody has drawn round dark glasses on every face in this book. With a very steady hand.'], 'I found a library card. Today’s date is stamped on it. “Returned.” I haven’t returned anything.'],
      taunt: ['I’ll underline you.', 'You’re louder than the fan.'],
    },
    plain: {
      hi: ['Hello. Are you from IT?', 'Hi. Don’t mind me, I’m lost in my own department.', 'Oh. Hello.', 'Hi. Mind the wire.'],
      ask: ['I’ve been in this meeting since ten. I’m the only one who came.', 'The lift is thinking. Give it a moment.', 'Somebody warmed up fish in the pantry. We’re looking for them.', 'I press “reply to all” by mistake. Every day. Nobody ever replies.', 'Your phone just told me where the stairs are. I’ve worked here for six years.', 'There’s cake on the second floor. There was.', 'I only carry this file so that nobody asks me anything.', 'It’s cold in here and hot out there. I live in the door.'],
      dark: [['four', 'My alarm is set for a quarter past three. Only for the one night.'], ['303', 'I stayed late once. The clock said three past three. I worked for an hour. It still said three past three.'], ['phone', 'Don’t let it go below twenty percent. Not here.'], 'Did they ask for your shoe size? | .7 | They never asked for mine.', ['walk', 'I say hello to everybody in the corridor. Last night somebody said it back. I was alone.'], 'They’re collecting money for flowers. I gave ten. Nobody says who they’re for.', ['glasses', 'Whoever had this desk before me wears dark glasses in the photo. | .7 | They hated dark glasses.'], ['chair', 'They wanted me on the middle chair once. I had a fever that day. I’ve kept the thermometer.']],
      taunt: ['Is it your first day, or mine?', 'I’ll put that in the minutes.', 'Somebody hasn’t had tea yet.'],
    },
    mine: {
      hi: ['Me: Good day.', 'Me: Hey, you.', 'Me: Hi. Busy?', 'Me: Hello again.'], ask: ['Me: What are you working on?', 'Me: Tell me something.', 'Me: Everything all right here?', 'Me: What’s the news?', 'Me: Am I disturbing you?'],
      askDark: ['Me: Why did you stop talking when I came in?', `Me: What’s on the ${Eve.day}?`, 'Me: Tell me what you know. Please.', 'Me: Have you ever stayed here at night?'], taunt: ['Me: Do you come with a manual?', 'Me: I’ve seen chairs work harder.', 'Me: Is anybody home in there?', 'Me: Nice shirt. Did you lose a bet?', 'Me: Blink if you can hear me.', 'Me: Don’t strain yourself.'], me: ['Me: Everybody looks at me. Why?', 'Me: Say it. It’s me.'],
    },
    hostel: {
      no: ['Hostel guard: Hostel ID card? | .5 | Me: It’s in my other jacket. | Hostel guard: Then send the jacket.', 'Hostel guard: Card. | .7 | Me: I’m only visiting. | Hostel guard: Then visit the garden.'],
      knock: ['Behind the door: Is that the pizza? | .6 | Behind the door: We didn’t order any.', 'Behind the door: Say the number. | .8 | Me: Which number? | Behind the door: Then go away.', 'Behind the door: There were two knocks. | .7 | Me: I knocked once.', 'Behind the door: You look different from up close.'], knockLate: ['Behind the door: Is it time? | .7 | Behind the door: No. Shh. It’s only… oh no.', 'Behind the door: You’re on the wrong side of the door.'],
    },
  };
  for (const [k, more] of Object.entries(all)) add(Talk[k] ||= {}, more);
  add(Talk, {
    coffee: ['Sugar with a little coffee in it.', 'It’s hot. That’s the nice thing about it.', 'Strong. The spoon could stand in it.', 'Somebody has written “Joy” on this cup. Not any more.'], coffeeDark: ['The cup was already poured. For me?', 'It tastes of nothing. Everything does today.'],
    me: ['Who says that? | .8 | Nobody should be saying that.', 'You still have time. | 1 | For… for lunch, I mean.'], working: ['I’m on the phone. Almost.', 'Later. Please.', 'I have to finish this first.'], warning: ['Go home while the bus is running.', 'You’re still here? | .8 | Oh dear.', 'Keep your phone where you can see it.'],
    class: ['Teacher: Yes? If it’s about the projector, it’s still broken.', 'A voice: Is it over? | Teacher: No. | A voice: Now?', 'Teacher: Who can tell me what a node is? | .8 | Teacher: Somebody other than the window.', 'Teacher: Come in. We’re learning to be quiet.'], classDark: ['A voice: They look so normal. | Another voice: They always do.', 'Teacher: We’ve kept your seat. | 1 | Teacher: A seat. For visitors.', 'A voice: How many days? | Another voice: Count the photo.', 'Teacher: Everybody write this down: we didn’t see anybody.'],
  });
  Talk.PAST.push('Coming through.', 'Mind your feet, please.', 'I’ll just squeeze past.', 'After you. No? Then me.', 'Hello. I’d like to be over there.', 'This is a corridor, not a sofa.');
  Talk.follow[0].push('Are we going the same way?', 'You need something or what?'); Talk.follow[1].push('This isn’t funny any more.', 'Shall I walk you to Reception?'); Talk.follow[2].push('Guard!', 'That’s enough now!');

  /** What they say to each other when they think nobody listens. */
  const chat = (id, who, l, o) => Talk.chats.push({id, who, l: piece(l), ...o}), fire = {at: [1112, 1440]};
  chat(40, ['Joy', 'Mampi'], 'Joy: See, the lift came for me only. | Mampi: You pressed the button. | Joy: Yes, but see how fast it came.');
  chat(41, ['Joy', 'Mampi'], 'Mampi: What’s the password? | Joy: “password”. | Mampi: Seriously? | Joy: With a capital P. We’re not amateurs.');
  chat(42, ['Joy', 'Mampi'], 'Joy: I got one very good idea while bathing. | Mampi: What? | Joy: Then the water stopped. I forgot.');
  chat(43, ['Joy', 'Mampi'], 'Joy: Do they know? | Mampi: Know what? | Joy: Right. Yes. Know what.', {dark: true});
  chat(44, ['Joy', 'Pintu'], 'Joy: Do you like my new mug? | Pintu: Nice mug bro. Where you bought it? | Joy: Canteen shop. | Pintu: Good, good.');
  chat(45, ['Joy', 'Pintu'], 'Pintu: Evening cricket? | Joy: Yes! | Pintu: Nice, tell everyone else also.');
  chat(46, ['Joy', 'Pintu'], 'Joy: What did you do on Sunday? | Pintu: Went out with friends and worked on my portfolio. | Joy: From a template? | .6 | Pintu: Layout part only bro.');
  chat(47, ['Mampi', 'Pintu'], 'Mampi: Your error message says “error”. | Pintu: Yes, simple and clear na. | Mampi: What should people do? | Pintu: Just call me, I will pick up.');
  chat(48, ['Mampi', 'Bikram'], 'Mampi: You saved this as “final final two”. | Bikram: The first two weren’t final.');
  chat(49, ['Dipu', 'Rana'], 'Rana: If I sleep in class, does it count? | Dipu: If you snore, yes.');
  chat(50, ['Dipu', 'Rana'], 'Dipu: Did you learn it? | Rana: Some. I move my lips for the rest. | Dipu: They’ll hear that you’re only moving your lips.', {dark: true, k: 'four'});
  chat(51, ['Dipu', 'Rana'], 'Rana: What’s the opposite of homework? | Dipu: You.');
  chat(52, ['Director', 'Assistant'], 'Boss: Where are my glasses? | Assistant: On your face, sir. | Boss: Good. Keep them there.');
  chat(53, ['Director', 'Assistant'], 'Assistant: The weather, sir. Clear until six. | Boss: And at four? | Assistant: Very clear, sir.', {dark: true, k: 'four'});
  chat(54, ['Director', 'Assistant'], 'Boss: What’s next? | Assistant: A meeting about meetings, sir. | Boss: How long? | Assistant: We’ll need a second meeting for that.');
  chat(55, ['Rupa', 'Tuli'], 'Tuli: Is it my turn? | Rupa: Which number do you have? | Tuli: Forty-one. | Rupa: Oh, that’s last year’s.');
  chat(56, ['Rupa', 'Tuli'], 'Rupa: Would you like a magazine? | Tuli: Is there a new one? | Rupa: There’s one with a cover.');
  chat(57, ['Joy', 'Dipu'], `Joy: Sing something. | Dipu: I only know the one for the ${Eve.day}. | 1 | Joy: Then don’t sing.`, {...fire, k: 'four'});
  chat(58, ['Joy', 'Rana'], 'Rana: The fire goes blue sometimes. | Joy: That’s the wood. | Rana: It does it when I say a name. | Joy: Which name? | .8 | Rana: I’m not saying it again.', fire);
  chat(59, ['Dipu', 'Rana'], 'Dipu: Somebody’s light is still on over there. | Rana: Whose desk is that? | Dipu: You know whose.', {...fire, k: 'charger'});
  chat(60, ['Bikram', 'Rana'], 'Rana: What was the last one like? | Bikram: Funny. Good at the job. | 1 | Bikram: Always forgot things.', fire);

  // ---- What the player can answer to some of these: by the last thing that was said ----
  const reply = (said, ...l) => { Answers[said] = [...(Answers[said] || []), ...l.map(([me, back, o]) => [me, ...piece(back), ...(o ? [o] : [])])]; };
  reply('Joy: He means hi.'.slice(5), ['Hi.', 'Pintu: Hey bro, everything fine na? Did you eat? | Joy: I live here.'], ['I’m fine, Pintu.', 'Pintu: Okay good, tell me if any problem is there.']);
  reply('It’s short and it’s happy.', ['And version two?', 'Joy: “More Joy”.'], ['I like it.', 'Mampi: Please don’t feed that.'], ['What does Bikram say?', 'Joy: Bikram says “Bikram”.']);
  reply('I met the wall. But it had warned me.', ['When did it warn you?', 'Mampi: When my hand was on it. | .5 | Mampi: So, a little late. Write that down.'], ['Did you keep your eyes shut?', 'Mampi: The whole way. I heard things in this corridor I’ve never heard.'], ['Does it hurt?', 'Mampi: Only my pride. And my nose.']);
  reply('Oh. You aren’t, are you?', ['Nobody told me about it.', 'Bikram: No. | 1 | Bikram: That’s true.', {k: 'four'}], [`Why, what’s on the ${Eve.day}?`, `Mampi: Nothing. It’s a ${Eve.weekday}. | Joy: It is a ${Eve.weekday}!`], ['I could take it off, too.', 'Joy: Yes! Do that! | Bikram: Joy. | .8 | Joy: If… if they let you.']);
  reply('Hi! Nice jacket.', ['Told whom what?', 'Mampi: That the printer’s broken. | Bikram: It isn’t. | Mampi: Thank you, Bikram.'], ['You were talking about me.', 'Joy: No! | 1 | Joy: Only nice things.'], ['Thanks. It’s old.', 'Joy: They’ll give you a new one. | Mampi: Joy!']);
  reply('This one says “come back”. I didn’t write that.', ['That’s my charger.', 'Joy: I know. | .9 | Joy: Take it home. Take it home today.', {k: 'charger'}], ['Who did?', 'Mampi: It looks like your handwriting.'], ['Peel it off.', 'Joy: I did. Twice.']);
  reply('Then act.', ['What did you do?', 'Rana: Nothing. | Dipu: That’s the problem. It was due today.'], ['I’m not a teacher.', 'Dipu: That’s what a teacher would say.']);
  reply('My attendance.', ['It only finds places.', 'Dipu: Then find me a place in class.'], ['Where did you last see it?', 'Dipu: First semester.']);
  reply('We still have the bike.', ['Nobody came for it?', 'Rana: Somebody rings the bell sometimes. | Dipu: That’s the wind. | Rana: On the bell?', {k: 'charger'}], ['Which one is it?', 'Dipu: The one with the good tyres. Don’t touch it.'], ['You’re making that up.', 'Dipu: I’d make up something with a better end.']);
  reply('Then they said nobody should sit there.', ['So I’ll sit alone?', 'In the middle. | .8 | They said it’s the best place.', {k: 'chair'}], ['You come and sit.', 'I wanted to. | 1 | Really.'], ['I don’t like photos.', 'Then take leave that day. Say you have fever.']);
  reply('Arre, you came! Had tea?', ['Not yet.', 'Cholo then. I was waiting for somebody only.'], ['Just now.', 'Without telling me? Accha, okay.']);
  reply('Good you came. Net is working on your side?', ['Yes, working.', 'Then it’s only me. Every time only me.'], ['No, mine also stopped.', 'Okay good. Then it’s not my laptop.']);
  reply('Hi hi. You look tired. Bus was late again?', ['Forty minutes.', 'Mine also. I was standing the whole way.'], ['I came on time today.', 'You? On time? What happened?']);
  reply('Hey! One minute, let me save this. Okay, tell me.', ['Nothing. Just came to say hi.', 'Then sit. Everybody else comes to ask “is it done”.'], ['You’re busy?', 'No no. I was only looking at the screen.']);
  reply('My laptop is hanging since morning yaar. What to do?', ['Restart it.', 'Three times I did.'], ['How many tabs are open?', '…Forty.']);
  reply('You heard? Tomorrow also the server will be down.', ['Who told you?', 'Officer sir told Rupa di. So it’s confirmed.'], ['Again?', 'Again. Save everything today only.']);
  reply('Your salary came?', ['Not yet.', 'Okay. Then I’ll stop checking every hour.'], ['Yes, yesterday.', 'Yesterday! Then today’s tea is from you.']);
  reply('One bug is there since last month. I fix it here, it comes there.', ['Show me once.', 'After tea. Right now I’m angry with it.'], ['Did you restart the server?', '…No. | .5 | Don’t tell Mampi.']);
  reply('Sunday what are you doing? We’re going for momo.', ['I’m free. I’ll come.', 'Done! Pintu is also coming. He asked three times.'], ['I have to go home.', 'Okay. Tell your Ma I said hi.']);
  reply('Tomorrow is Mampi’s birthday. What should I get for her?', ['Something violet.', 'She’ll say it’s the wrong violet.'], ['A cake.', 'Cake is good. Then we’ll also get.']);
  reply('On the stairs I looked at my watch. 3:03. But it was evening, not even six.', ['Battery is finished.', 'I also thought that. But Mampi’s watch was also showing 3:03.'], ['On which floor?', 'Second. It’s always second.']);
  reply('I never said yes to them. I only didn’t say no. They wrote it as yes.', ['Yes to what?', 'To come. At four, in the morning.', {k: 'four'}], ['You can still say no.', 'Then they’ll come and ask why. | .6 | I have a mother.']);
  reply('If I’m alone upstairs, I call Ma. Not to talk also. Just so the phone stays on.', ['Why?', 'Seniors told me to. I didn’t ask why.'], ['You’re scared?', 'You go alone once, then tell me.']);
  reply('Don’t make me lie yaar. I’m very bad at it.', ['Then tell me the truth.', 'Go home before dark. That much I can say.', {end: 1}], ['Okay, leave it.', 'Thank you. Really.', {end: 1}]);
  reply('The… the new logo, I mean.', ['What was not your idea?', 'I have work. Sorry.', {end: 1}], ['There’s no new logo, Joy.', '… | .8 | I have to go.', {end: 1}]);
  reply('I told your app I’m hungry. It took me straight to the canteen.', ['Good, then it’s working.', 'Working? It’s my best friend now.'], ['Did it tell you about the stairs?', 'Yes, before I saw them only. Very nice.']);
  reply('I bought one extra charger for you. Keep it at home. Don’t ask me why.', ['Why?', 'I just told you, don’t ask.'], ['Thank you, Joy.', 'Don’t say thank you. Just take it home.', {k: 'charger'}], ['I’ll forget it again.', 'I know. | 1 | Everybody knows.']);
  reply('Last year one person was here who used to laugh just like you. Today only I remembered.', ['Where is that person now?', 'Transferred. | .8 | That’s what they told us.'], ['What was the name?', 'See? I should know that.'], ['You were friends?', 'Everybody was. Now nobody talks about it.']);
  reply('I turned my screen off and used it by ear for an hour. I’ve been saying sorry to everybody since.', ['What did you notice?', 'That I’d called four buttons “button”.'], ['Now do it for a day.', 'I’m scared of what I’d find. So, yes. Monday.'], ['Can I use that in the project?', 'Use it. Leave out that I cried at the login.']);
  reply('I was asked to touch up the group photo. “Leave the glasses,” they said. “Do something about the smile.”', ['Who asked for that?', 'It was a printed note. No name.'], ['What did you do?', 'I tried. | .9 | It was back the next day.', {k: 'glasses'}], ['Whose smile?', 'I don’t know. Nobody could tell me the name.']);
  reply('Your birthday. I meant your birthday.', ['My birthday’s in June.', 'Then I’m early. | 1 | I’d rather be early.'], ['What does it say?', '“Thank you for everything.” | .8 | It’s a normal thing to write.']);
  reply('Your app said good morning to me. It’s the only one here that does.', ['Good morning, Bikram.', 'Hm. | .8 | It says it better.'], ['And what did you say?', 'I looked round first. Then I said it back.']);
  reply('It doesn’t want anything from me. It goes past my desk and stops at yours.', ['How long does it stay?', 'Until I go home. So I don’t go home late any more.', {k: 'walk'}], ['What does it do there?', 'It reads. | 1 | I think it reads what you’ve written.'], ['Then we swap desks.', 'No.']);
  reply('More than last month.', ['Is that bad?', 'They were friendly to the last one, too.'], ['People can be nice.', 'Yes. | .7 | It’s usually when they want something. Or when they already have it.']);
  reply('I stood up for him. He heard that, too.', ['What did he say?', '“You don’t have to get up.” | .6 | So I stayed standing.'], ['Did anything go wrong?', 'It said “door” when he already had the handle. He laughed. I’d fix that.'], ['That’s why we do it.', 'I know. That’s why I put your papers on top.']);
  reply('Most people ask me for the washroom. A few ask how I am. You can choose.', ['How are you, Rupa?', 'Oh. | .8 | Well. Thank you. Nobody waits for the answer, usually.'], ['Where’s the washroom?', 'Down the corridor. They always choose that one.']);
  reply('You’re staff. You shouldn’t have a visitor card.', ['Who made it?', 'It came from the second floor. In an envelope.'], ['Then make it longer.', 'The machine won’t take a later date. I’ve tried.'], ['May I see it?', 'It’s only a card. | 1 | The photo’s nice. You’re wearing glasses in it.', {k: 'glasses'}]);
  reply(`A parcel comes every ${Eve.month}, from an optician. No name on it. I asked once. “It’ll fit,” they said.`, ['Who is it for?', `It’s collected on the ${Eve.eve}. I’m at lunch then. I’m always at lunch then.`, {k: 'glasses'}], ['Can I open it?', 'No. | .7 | Would you want to?']);
  reply('Hi. Not that side. That side swallows people.', ['Who did it swallow?', 'A pen, a phone and a man from Accounts.'], ['I’ll stand.', 'That’s what I said, four hours ago.']);
  reply('I saw the plan for the photo. The middle chair has no name on it. It has measurements.', ['Whose?', 'I only saw it upside down. | .8 | But I looked at your shoulders just now. Sorry.', {k: 'chair'}], ['For a chair?', 'For whoever is on it.']);
  reply('Your app talks more softly in here. I noticed. Thank you.', ['It hears how loud the room is.', 'Then it’s better brought up than most of them.'], ['It can also be quite silent.', 'You’re my favourite visitor. Don’t tell the others.']);
  reply('Nobody. The cat.', ['We don’t have a cat.', 'No.'], ['What did she read?', 'Everything about leaving. Trains. Coasts. | 1 | Shh now.', {k: 'walk'}], ['When was that?', 'In the first photo. You’ll have seen it.', {k: 'glasses'}]);
  reply('You leave yours on.', ['Why?', 'Because I say so. It’s my library.'], ['Even if it rings?', 'Even if it sings.', {k: 'phone'}]);
  reply('A dog comes at noon. It never signs.', ['What’s it called?', '“Hey.” It comes to that.'], ['Is it allowed in?', 'Look at that face. You tell it.']);
  reply('People used to ask me for the way. Now they ask your phone. I’ve never been so bored.', ['It still can’t open the gate.', 'Ha! No. | .5 | No, it can’t. Good.'], ['Do you want to try it?', 'I did. It told me I’m at the gate. I said, “I know.”'], ['You know things it doesn’t.', 'That the third slab is loose. Tell it that.']);
  reply('No. Not the same face. The same walk.', ['What kind of walk?', 'Like somebody who’s only going in for a moment.', {k: 'charger'}], ['And who comes out?', 'I’m told to go home before that.']);
  reply('Somebody stuck paper squares on my floor. For the blind, they say. So I sweep round them.', ['Do they get dirty?', 'One of them. The one at your door. Always the same shoe.'], ['Thank you for that.', 'Somebody finds the way with it. So it stays clean.'], ['You can lift them, too.', 'They’re glued, dear. You glued them.']);
  reply('Every January I find a pair of dark glasses behind the platform. I put them in the drawer. With the others.', ['How many others?', 'I don’t count. The drawer doesn’t shut any more.', {k: 'glasses'}], ['Can I see them?', 'No, dear. | 1 | You leave them alone.']);
  reply('Nobody tells me who they were for.', ['Which flowers?', 'White ones. They stay fresh longer than they should.'], ['Don’t you ask?', 'I asked once. They gave me a day off.']);
  reply('We have guests on Monday. Could your phone say something friendly to them?', ['It can say hello.', 'Hello is good. Could it also say “excellence”?'], ['It says where the stairs are.', 'Yes. That’s also friendly, in its way.'], ['Shall I be there?', 'On Monday? | 1.2 | Assistant: It won’t be necessary, sir. | Boss: It won’t be necessary.']);
  reply('I had to ask for the way this morning.', ['Whom did you ask?', 'My assistant. | Assistant: I asked the phone, sir.'], ['Then you’re our first tester.', 'Put my name at the bottom. Small.']);
  reply('For the whole night, if you can.', ['Which meeting?', 'Assistant: Four o’clock, sir means. | Boss: I mean nothing. Thank you.', {k: 'four'}], ['I’d rather leave it on.', 'Yes. | 1 | They always would.', {k: 'phone'}]);
  reply('Almost nobody, sir.', ['Who, then?', 'The cleaner. | Assistant: At six, sir. | Boss: An early cleaner.', {k: 'walk'}], ['I’ve heard steps.', 'Old floors. Old floors walk.']);
  reply(`There’s a file with your name on it. It’s very thin. They all are, by ${Eve.month}.`, ['Can I read it?', 'There’s one page in it. Somebody has signed it. It’s today’s date.'], ['Why thin?', 'They take things out. They never put anything in.']);
  reply('I approved something this morning. I hope it was yours.', ['Mine was a chair.', 'Then somebody else has a chair now.'], ['What did it say?', '“Yes” or “no”. I ticked both.']);
  reply('See me after class. Both of you.', ['Both of us?', 'Yes, you and… | 1 | Where did the other one go?'], ['Sorry.', 'That’s one of you.']);
  reply('Somebody at the back always knows the answer. I don’t look up any more.', ['What does the voice sound like?', 'Like somebody who’s been here longer than I have.'], ['Look now.', 'No. Thank you.']);
  reply('I don’t know the club either.', ['Say a bit of it.', 'No. | .8 | We’re not allowed to say it alone.', {k: 'four'}], ['Who teaches you?', 'They hand out sheets. We have to give them back.'], ['Don’t go, then.', 'Everybody goes. You’d notice if somebody didn’t.']);
  reply('Can your phone do my homework? No? What’s it for, then?', ['For people who can’t see where they’re going.', 'So, for me before an exam.'], ['It finds the way.', 'I know the way. I don’t want to go there.']);
  reply('There’s cricket at five. The bat belongs to somebody from the startup.', ['I know whose it is.', 'Does he always bat first?'], ['Who wins?', 'Whoever has the bat. It’s in his rules.']);
  reply('If you stay late, the chair across from you moves. Only a little. As if somebody sat down to read.', ['What do you do then?', 'I turn my page a little slower.', {k: 'walk'}], ['That’s the floor.', 'I’ll tell it you said so.']);
  reply('Your phone just told me where the stairs are. I’ve worked here for six years.', ['Did you never use them?', 'I thought that was a cupboard.'], ['What else did it tell you?', 'That I should turn round. It was right. In general.']);
  reply('I press “reply to all” by mistake. Every day. Nobody ever replies.', ['I’ve read them.', 'All of them? | .6 | Even the poem?'], ['Lucky you.', 'It’s very quiet in there.']);
  reply('They never asked for mine.', ['They asked for mine in spring.', '… | .9 | It’s probably for the sports day.'], ['Why would they want that?', 'Don’t say I said anything. I collect stamps. That’s what we talked about.']);
  reply('They wanted me on the middle chair once. I had a fever that day. I’ve kept the thermometer.', ['Who sat there instead?', 'You can see it in the photo. Right in the middle. | 1 | Dark glasses.', {k: 'glasses'}], ['Lucky.', 'That’s one word for it. I haven’t slept well since.']);
  reply('They’re collecting money for flowers. I gave ten. Nobody says who they’re for.', ['Has somebody died?', 'No! | .8 | Not… no.'], ['I’ll give ten, too.', 'No. Not you. | 1 | I mean, we already have enough.']);
}

// Papers to find on top of those in talk.js: more of the other people's small days, a few with something under them, and three in the player's own handwriting
PAPERS.push(
  {t: 'If you are reading this, you wrote it yourself. Last year also.\n\nIt’s at 4 in the morning. I tore off the date so you don’t get scared.', k: 'four', c: '#dfe9f2'},
  {t: 'What is different this year:\n\n1. everybody is offering me tea\n2. nobody is giving me work for next month\n3.', c: '#dfe9f2'},
  {t: 'The third step of the staircase makes a sound when somebody steps on it.\n\nLast night it made that sound. I was alone in the building.', k: 'walk', c: '#dfe9f2'},
  {t: '27 = 3 × 3 × 3\n303 = 3 × 101\n4 am = 2 × 2\n\n10 chairs – 9 persons = 1 chair empty\n\nI checked all the photos. Every year same answer!! Nice na?', k: 'chair', c: '#f4efe6'},
  {who: 'CRICKET TEAM', t: '1. Pintu (captain)\n2. Joy (will bring ball)\n3. Dipu\n4. Rana (wants to film only)\n5. Guard dada\n6. one uncle from the bus\n7.\n8.\n9.\n10.\n11. you!! please bro'},
  {who: 'IDEA NO. 41', t: 'What if the app makes one small sound when you’re going the right way?\n\n– Yes, but it should stop when somebody is talking to them.\n\nBro superb idea!!', c: '#f3e58f'},
  {who: 'TEST SHEET, START BUTTON', t: 'Person 1: found it\nPerson 2: found it\nPerson 3: found it\nPerson 4: did not press. In the dark corridor the phone came on by itself, and the footsteps stopped.', k: 'phone'},
  {who: 'COLOUR CHECK', t: 'Violet on black: good\nWhite on violet: good\nLong white dress in dark corridor: very good, I could see it from 40 metres.\n\nWho was that?', k: 'walk'},
  {t: 'What to write on the start button:\n\nGo\nStart\nStart walking\n~~Go home~~\n~~Please go home~~', c: '#f7b8c8'},
  {who: 'CANTEEN', t: `Tea: 10\nSamosa: 15\n\nOn ${Eve.day} canteen will open at 9, as everybody will be up since 4 am.\n\nPlease note: one plate less.`, k: 'four'},
  {who: 'BUS SEATS, 6 PM', t: `1. Mampi\n2. Rupa\n3. Tuli\n4. Officer\n5. Officer\n6. empty\n~~7. you~~\n\nFrom ${Eve.day} only 6 seats are needed.`},
  {who: 'REQUISITION SLIP', t: `1. Blazer, blue: 1 no.\n2. Chair, extra: 1 no.\n\nPurpose: group photo\nNeeded by: ${Eve.eve} evening\n\nPlease do not tell the person. It is a surprise.`, k: 'chair'},
  {who: 'LIBRARY REMINDER', t: 'Book: “How to Say No”, 2 copies\n\n1st copy: not returned since last year.\n2nd copy: with you. Not opened till now.'},
  {who: 'COMPLAINT REGISTER', t: 'Complaint: At night the lift is going to 2nd floor by itself. Somebody gets down there.\n\nAction taken: Mechanic came at night to check. Now he is not picking up the phone.', k: 'walk'},
  {who: 'GATE REGISTER', t: '4:00 am  11 persons went up.\n4:40 am  10 persons came down.\n\nCounted two times.', k: 'four'},
  {t: 'I came back for my charger. That was my mistake.\n\nKeep your phone ON, that’s all I know. Tell the next one also.\n\nS.', k: 'charger'},
  {t: 'Why did the office give me a white cane? Nobody else got one.\n\nI asked the Boss’s assistant. She only smiled.\n\nShe said the dark glasses will come later.', k: 'glasses', c: '#dfe9f2'},
);
