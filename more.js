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
      hi: ['Joy: Arre, come! We kept your chair for you. | Bikram: I was sitting on it.', 'Mampi: Hi. Don’t look at my screen, it’s not finished.', 'Joy: Hey! You say. Who makes better tea, me or Mampi?', 'Bikram: Sit. Why are you standing?', 'Joy: Hi! You want samosa? | Mampi: That one is mine. | Joy: It was yours.', 'Pintu: Hi bro, everything fine na? Good you came. | Joy: He means hi.'],
      ask: ['Mampi: Joy wants to put his name in the app. | Joy: Small only. In the corner.', 'Bikram: Somebody kept a plant on my desk. | Joy: It’s a gift, Bikram da! | Bikram: And who will water it?', 'Joy: We’re voting. Window open or closed? | Mampi: Open. | Bikram: Closed. | Joy: Now you say.', 'Mampi: Yesterday I walked the corridor with my eyes closed, only with your app. | Joy: And? | Mampi: It said stop. I didn’t stop.', 'Joy: Ma told the whole family I do computers. Now I have to fix everybody’s phone.', 'Bikram: Who kept a meeting from five to six? | Mampi: You did, Bikram da. | Bikram: Then it’s cancelled.', 'Joy: I asked your app the way to the canteen. | Mampi: And? | Joy: It said turn around. I was going to Sir’s room.', 'Mampi: The coffee upstairs is free. Drink it once, you’ll know why.', 'Joy: Yesterday the current went for one full hour. | Mampi: Best hour of the week.', 'Pintu: Bro, this git thing is showing red again. You’ll see once? | Mampi: Again, Pintu? | Pintu: I did the same steps only yaar.', 'Pintu: Anyone for tea? | Mampi: You go, Pintu. | Pintu: No, alone it’s boring. I’ll wait for everyone.'],
      dark: [['walk', 'Joy: The sweeper saw wet footprints on the second floor. | Mampi: So? Somebody came from the washroom. | Joy: They were coming from the wall.'], ['303', 'Mampi: Last night my alarm rang at 3:03. I never set it. | Bikram: You got up? | Mampi: No. | Bikram: Don’t get up.'], 'Bikram: Don’t sit with your back to the door. | Joy: Why do you always say that? | Bikram: I told the last one also.', ['chair', 'Joy: Today again they measured the chairs for the photo. | Mampi: Who measures chairs? | Joy: Then they asked me how tall you are.'], ['glasses', 'Mampi: One parcel came at Reception. From an optician. | Joy: Who is getting glasses? | 1 | Mampi: Cholo, let’s eat.'], ['phone', 'Joy: If it comes near you, show it your phone. Screen on. | Mampi: And if the battery is finished? | Joy: Then run.'], ['four', `Bikram: On the ${Eve.day} I’ll come late. | Joy: Me also. We’ll be up since four. | Mampi: Joy! | 1 | Joy: I mean… we get up early.`], 'Mampi: Did anybody tell… | Bikram: No. | Joy: We said we won’t. | .8 | Joy: Hi! New jacket?', ['charger', 'Joy: I put name stickers on all the chargers. | Mampi: Mine says Mampi. | Joy: On this one somebody wrote “come back”. Not me.'], 'Joy: I’m happy you’re here. | Mampi: Joy. | Joy: What? After today when will I say it?'],
      taunt: ['Joy: Okay, that one hurt. | Mampi: Let us eat in peace, please.', 'Bikram: Somebody needs tea. | Mampi: Somebody needs to go home.'],
      me: ['Joy: You’re the nicest one we had. | Mampi: Joy! | Joy: In the office! The nicest one in the office!', 'Bikram: Take the bus today. | 1 | Bikram: Whichever comes first.'],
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
      hi: ['Hi. Quick, this green or that green?', 'Hey. You want something, or you’re just roaming?', 'Good you came. Tell me honestly, is this ugly?', 'Hey. Don’t touch the screen na, I just cleaned it.'],
      ask: ['They want the logo bigger. Again.', 'I made that button round. Nobody noticed, but now everybody is pressing it.', 'See this font once. Good or not?', 'Joy dropped tea on my keyboard. Third time this month.', 'Your mother calls daily? Mine calls three times.', 'I showed Pintu how to pick colours. Now his whole page is orange.', 'Yesterday I closed my eyes and used our app only by listening. One full hour.'],
      dark: [['charger', 'Every year somebody came back at night for a charger. I made a list. Then I deleted it.'], ['glasses', 'They gave me the group photo to correct. “Don’t touch the dark glasses,” they said. “Only make the person smile.”'], ['four', `In everybody’s calendar something is there on the ${Eve.day}, four in the morning. I can’t delete it.`], ['phone', 'When I’m late here, I walk with my phone on. Then it stays away. Don’t laugh.'], 'I made the card for your goodbye. | .8 | Birthday. For your birthday.', 'The mirror in the washroom upstairs is slow. You wave, and after some time it waves.'],
      taunt: ['Okay. I wrote that down. In red.', 'Say it again and your button will be brown.', 'What happened to you today?'],
      me: ['I said no to it. | 1 | To the… the new chairs.', 'Go home. And if they want to take your photo, say no.'],
    },
    Bikram: {
      hi: ['Morning.', 'You came. Good.', 'Sit. You had tea?', 'Hm? Ah, you. Tell me.'],
      ask: ['They gave me a new chair. The old one was also bad, but I knew it.', 'Save your work. The current will go again.', 'Tea is at half past four. Not before.', 'I print everything. On the screen I don’t see the mistakes.', 'My daughter wants a phone. She’s sixteen. What do you say?', 'Your app said good morning to me. Nobody else did.', 'This pen is with me since my first day. Don’t take it.'],
      dark: [['chair', 'In the office photo I always stand at the side. You also don’t sit in the middle.'], ['four', 'I went one time. Four in the morning. I stood at the back. Since then I don’t sleep well.'], ['303', 'Every night I wake up at 3:03. Now I don’t even look at the clock.'], ['walk', 'At night it walks here also. It goes past my desk. It stops at yours.'], 'Everybody is very nice to you these days. | .9 | More than last month.', ['phone', 'Keep your phone on the desk, screen on. The one before you kept it in the drawer.']],
      taunt: ['The printer says better things than you.', 'Okay, okay.', 'I have a daughter of sixteen. This is nothing.'],
      me: ['One time I already emptied that desk. | 1.2 | Don’t make me do it again.'],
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
  chat(41, ['Joy', 'Mampi'], 'Mampi: What’s the password? | Joy: “password”. | Mampi: Seriously? | Joy: With capital P. We’re professionals.');
  chat(42, ['Joy', 'Mampi'], 'Joy: I got one very good idea while bathing. | Mampi: What? | Joy: Then the water stopped. I forgot.');
  chat(43, ['Joy', 'Mampi'], 'Joy: You told them? | Mampi: Told what? | Joy: Right. Yes. Told what.', {dark: true});
  chat(44, ['Joy', 'Pintu'], 'Joy: Do you like my new mug? | Pintu: Nice mug bro. Where you bought it? | Joy: Canteen shop. | Pintu: Good, good.');
  chat(45, ['Joy', 'Pintu'], 'Pintu: Evening cricket? | Joy: Yes! | Pintu: Nice, tell everyone else also.');
  chat(46, ['Joy', 'Pintu'], 'Joy: What did you do on Sunday? | Pintu: Went out with friends and worked on my portfolio. | Joy: From a template? | .6 | Pintu: Layout part only bro.');
  chat(47, ['Mampi', 'Pintu'], 'Mampi: Your page only says “error”. | Pintu: Yes, simple and clear na. | Mampi: And what should people do then? | Pintu: Just call me, I will pick up.');
  chat(48, ['Mampi', 'Bikram'], 'Mampi: Why is this file called “final final 2”? | Bikram: Final was not final.');
  chat(49, ['Dipu', 'Rana'], 'Rana: If I sleep in class, does it count? | Dipu: If you snore, yes.');
  chat(50, ['Dipu', 'Rana'], 'Dipu: Did you learn it? | Rana: Some. I move my lips for the rest. | Dipu: They’ll hear that you’re only moving your lips.', {dark: true, k: 'four'});
  chat(51, ['Dipu', 'Rana'], 'Rana: What’s the opposite of homework? | Dipu: You.');
  chat(52, ['Director', 'Assistant'], 'Boss: Where are my glasses? | Assistant: On your face, sir. | Boss: Good. Keep them there.');
  chat(53, ['Director', 'Assistant'], 'Assistant: The weather, sir. Clear until six. | Boss: And at four? | Assistant: Very clear, sir.', {dark: true, k: 'four'});
  chat(54, ['Director', 'Assistant'], 'Boss: What’s next? | Assistant: A meeting about meetings, sir. | Boss: How long? | Assistant: We’ll need a second meeting for that.');
  chat(55, ['Rupa', 'Tuli'], 'Tuli: Is it my turn? | Rupa: Which number do you have? | Tuli: Forty-one. | Rupa: Oh, that’s last year’s.');
  chat(56, ['Rupa', 'Tuli'], 'Rupa: Would you like a magazine? | Tuli: Is there a new one? | Rupa: There’s one with a cover.');
  chat(57, ['Joy', 'Dipu'], `Joy: Sing something. | Dipu: I only know the one for the ${Eve.day}. | 1 | Joy: Then don’t sing.`, {...fire, k: 'four'});
  chat(58, ['Joy', 'Rana'], 'Rana: Sometimes the fire becomes blue. | Joy: It’s the wood. | Rana: It happens when I say one name. | Joy: Which name? | .8 | Rana: I won’t say it again.', fire);
  chat(59, ['Dipu', 'Rana'], 'Dipu: Somebody’s light is still on over there. | Rana: Whose desk is that? | Dipu: You know whose.', {...fire, k: 'charger'});
  chat(60, ['Bikram', 'Rana'], 'Rana: How was the last one? | Bikram: Funny. Good at work. | 1 | Bikram: Always forgot something.', fire);

  // ---- What the player can answer to some of these: by the last thing that was said ----
  const reply = (said, ...l) => { Answers[said] = [...(Answers[said] || []), ...l.map(([me, back, o]) => [me, ...piece(back), ...(o ? [o] : [])])]; };
  reply('Oh, hi! You’re free now?', ['For five minutes.', 'Joy: Then sit. Five minutes is enough for tea.'], ['I’m never free.', 'Mampi: See, Joy? Learn something.']);
  reply('Hey. You went home yesterday, or you slept here?', ['I went home.', 'Mampi: Then sleep also next time.'], ['I don’t remember.', 'Joy: Joking, na? | .6 | Mampi: …Joking.']);
  reply('In the evening also he says that.', ['Good morning, Bikram da.', 'Bikram: Hm. | Joy: He likes you!'], ['Always morning?', 'Bikram: It’s shorter than good afternoon.']);
  reply('Don’t shout, Joy. The whole building heard.', ['Hi, Joy.', 'Joy: See? Somebody is happy to see me.'], ['I heard it from the gate.', 'Mampi: I told you.']);
  reply('He already had tea two times.', ['Any tea left for me?', 'Joy: In the pantry, upstairs. Don’t take the third cup. | Mampi: Joy sneezed in it.'], ['And you call this working?', 'Joy: I’m thinking also. You can’t see it from outside.', {x: 1}]);
  reply('Your screen is blinking since I came. Go and see once.', ['Did you touch it?', 'Bikram: Nobody touches that desk.'], ['Later.', 'Bikram: It won’t stop by itself.']);
  reply('That ball in your app is nice. But why is it always looking at me?', ['It has no eyes.', 'Mampi: I know. Still.'], ['I’ll make it smaller.', 'Mampi: No, leave it. Now I’m used to it.']);
  reply('Lunch is at one. If you come late, only rice will be there.', ['Keep some fish for me.', 'Joy: I’ll try. Mampi counts the pieces.'], ['I like rice.', 'Mampi: Only rice? Nobody likes only rice.']);
  reply('Nobody. It started by itself.', ['What did it print?', 'Joy: One list. | Bikram: Test page.'], ['Good, I need a printout.', 'Bikram: Then go fast, before it stops.']);
  reply('Drunk man without feet?', ['Maybe it was dark.', 'Joy: Uncle had a torch. Everything else he could see.'], ['Did he see the face?', 'Joy: Hair was in front of it. | 1 | Joy: He held his breath. Then it also stopped.'], ['Joy, please.', 'Mampi: Thank you.']);
  reply('Next day the tap was back.', ['Who put it back?', 'Mampi: Some plumber. | .6 | Bikram: We don’t have a plumber.'], ['The thief brought it back?', 'Joy: See! You also don’t believe it.'], ['You’re all mad.', 'Mampi: Only Joy. We just sit near him.', {x: 1}]);
  reply('Just take it.', ['Okay, I’ll take it.', 'Bikram: You say that every day.'], ['And if I forget?', 'Bikram: Then leave it here. Don’t come back for it. Buy a new one, I’ll pay. | .6 | Joy: You’ll pay? You?'], ['It’s only a charger.', 'Bikram: Everybody said that.']);
  reply('Those who went, they don’t talk about it.', ['What happened to them?', 'Joy: One boy didn’t speak for a week. | Mampi: He had throat pain, Joy.'], ['Will you go?', 'Joy: Me? I have a mother at home.'], ['I’ll go. Tonight.', 'Bikram: No. | .8 | Bikram: You won’t.']);
  reply('Talk about something else.', ['Who is it for?', 'Mampi: For somebody new, maybe. | Joy: But nobody is new.'], ['Okay. Had lunch?', 'Bikram: Yes. Thank you.'], ['Bikram da, you’re sweating.', 'Bikram: It’s hot. | Mampi: It’s December.']);
  reply('Still. Keep yours charged.', ['Who told you this?', 'Bikram: One senior. His phone was always on. | .8 | Bikram: One day it wasn’t.'], ['Mine finishes by evening.', 'Mampi: We know. | .5 | Mampi: I mean, everybody’s does.']);
  reply('From outside I counted the lights on the second floor. One light is extra.', ['Maybe the store room?', 'Bikram: I counted the store room also.'], ['Count again.', 'Bikram: I did. Then two were extra.']);
  reply('I never thought about that. Now I will.', [`What’s on the ${Eve.eve}?`, 'Joy: Nothing! Nothing is there, and still everybody comes.'], ['Then I’ll take leave.', 'Bikram: Take it. | .8 | Mampi: They’ll send the car to your house.']);
  reply('I said it’s the same handwriting.', ['I go home at six.', 'Bikram: I know. You sign out at six. Then you sign in again.'], ['At what time?', 'Mampi: Around three. | .5 | Joy: Afternoon, na? | .5 | Mampi: No, Joy.', {k: '303'}], ['Somebody is copying me.', 'Bikram: Then that person is very good at it.']);
  reply('Good. You saw nothing.', ['Come for what?', 'Joy: That’s not written. Only a list of names. | Bikram: Joy. | Joy: Your name is not there! So… good for you, na?'], ['Why did you put it back?', 'Joy: Bikram da’s name was on it. | 1.2 | Bikram: Many people are called Bikram.']);
  reply('I didn’t say anything!', ['You’re a very bad liar, Joy.', 'Joy: I know. They also told me.', {end: 1}], ['Who told you to keep quiet?', 'Mampi: We have work. Please.', {end: 1}]);
  reply('Go home today. Before it gets dark.', ['And tomorrow?', 'Bikram: Tomorrow you can come. Tomorrow it’s finished.', {end: 1}], ['Why are you not looking at me?', 'Bikram: Later I have to look at you.', {end: 1}]);
  reply('Go away from here. Please. I didn’t tell you anything.', ['Tell me what?', 'Mampi: See, I didn’t tell you.', {end: 1}], ['Then you also come.', 'Mampi: I can’t. They count us.', {end: 1}]);
  reply('I was sitting on it.', ['Thanks, Joy.', 'Joy: See, somebody says thanks.'], ['That’s why it’s warm.', 'Bikram: You’re welcome.']);
  reply('Hi. Don’t look at my screen, it’s not finished.', ['It looks good already.', 'Mampi: So you looked.'], ['When will it be finished?', 'Mampi: When they stop changing it.']);
  reply('Hey! You say. Who makes better tea, me or Mampi?', ['Mampi.', 'Mampi: Thank you. Finished, Joy.'], ['You, Joy.', 'Joy: See! | Mampi: I don’t even make tea.']);
  reply('Sit. Why are you standing?', ['I just came.', 'Bikram: Still. Sit.'], ['My back is paining.', 'Bikram: It’s these chairs. Mine also.']);
  reply('It was yours.', ['Give it back to Mampi.', 'Joy: Half is left. | Mampi: Keep it now.'], ['Yes, give.', 'Mampi: You also? | Joy: Cholo, I’ll get three more.']);
  reply('Small only. In the corner.', ['And my name?', 'Joy: Yours also. Little smaller.'], ['No, Joy.', 'Mampi: Thank you.']);
  reply('And who will water it?', ['I’ll do it.', 'Bikram: You forget your own charger.'], ['Joy will.', 'Joy: Me? I gave it. Now it’s his.']);
  reply('Now you say.', ['Open.', 'Bikram: Hm. I’ll get my muffler.'], ['Closed.', 'Mampi: And the smell of Joy’s fish?']);
  reply('It said stop. I didn’t stop.', ['Are you okay?', 'Mampi: My nose is paining. The app is fine.'], ['Why didn’t you stop?', 'Mampi: I thought it was talking to Joy.'], ['How was it?', 'Mampi: You hear everything. Even Bikram da’s watch.']);
  reply('Ma told the whole family I do computers. Now I have to fix everybody’s phone.', ['Same in my house.', 'Joy: Last week it was a fridge. What do I know about fridge?'], ['Take money for it.', 'Joy: From Ma? Then where will I eat?']);
  reply('Then it’s cancelled.', ['Best meeting ever.', 'Joy: See, everybody is happy now.'], ['What was it about?', 'Bikram: I also don’t remember.']);
  reply('It said turn around. I was going to Sir’s room.', ['So it was right.', 'Joy: Yes! It saved my life.'], ['Why to Sir’s room?', 'Joy: He called me. So I went to the canteen.']);
  reply('The coffee upstairs is free. Drink it once, you’ll know why.', ['It’s not that bad.', 'Mampi: You put four sugars. I saw.'], ['I’ll take tea only.', 'Bikram: Correct.']);
  reply('Best hour of the week.', ['What did you do?', 'Joy: We were singing. Bikram da also. | Bikram: I was not.'], ['I lost all my work.', 'Mampi: Save it na. Every time the same thing.']);
  reply('I did the same steps only yaar.', ['I’ll come in a minute.', 'Pintu: Thank you bro. I’m not touching anything.'], ['Read what it says.', 'Pintu: I read it, bro. It says error.']);
  reply('No, alone it’s boring. I’ll wait for everyone.', ['I’ll come.', 'Pintu: Nice! See, one person is coming.'], ['Five minutes.', 'Pintu: Okay bro. I’m standing here only.']);
  reply('They were coming from the wall.', ['Big or small?', 'Joy: Small. Without shoes.'], ['The roof is leaking.', 'Mampi: Yes. Roof. Let’s say it’s the roof.']);
  reply('Don’t get up.', ['Delete the alarm.', 'Mampi: I deleted it last week also.'], ['And if she gets up?', 'Bikram: Then somebody knows she’s awake.']);
  reply('I told the last one also.', ['Which last one?', 'Bikram: Nobody. | .8 | Joy: Same desk as yours.'], ['Okay, I’ll turn my chair.', 'Bikram: Do it now. I’ll wait.']);
  reply('Then they asked me how tall you are.', ['Me? Why me?', 'Joy: One chair is extra this year. They said it has to fit.', {k: 'chair'}], ['What did you say?', 'Joy: I told them to ask you. | .6 | Joy: They said no need.']);
  reply('Cholo, let’s eat.', ['Who is it for?', 'Mampi: No name on it. Dark glasses. | Joy: Every year one pair comes.', {k: 'glasses'}], ['I’m not hungry.', 'Mampi: Come still.']);
  reply('Then run.', ['It’s scared of a phone?', 'Joy: Of the light, maybe. Nobody stood there and asked.'], ['Run where?', 'Bikram: Down. By the stairs, not the lift.']);
  reply('I mean… we get up early.', ['Four in the morning? All of you?', 'Mampi: Yoga. | Bikram: Yes. Yoga.', {k: 'four'}], ['Nobody told me.', 'Bikram: No. | 1 | Bikram: That’s true.']);
  reply('Hi! New jacket?', ['Tell what?', 'Mampi: That the printer is broken. | Bikram: It’s not broken. | Mampi: Thank you, Bikram da.'], ['You were talking about me.', 'Joy: No! | 1 | Joy: Only good things.'], ['No, it’s old.', 'Joy: They’ll give you a new one. | Mampi: Joy!']);
  reply('On this one somebody wrote “come back”. Not me.', ['That’s my charger.', 'Joy: I know. | .9 | Joy: Take it home today. Please.', {k: 'charger'}], ['Who wrote it?', 'Mampi: It looks like your handwriting.'], ['Take the sticker off.', 'Joy: Two times I took it off.']);
  reply('What? After today when will I say it?', ['Why, what’s after today?', 'Joy: Holiday! New year, na. | .8 | Mampi: Yes. Holiday.'], ['I’m also happy, Joy.', 'Joy: Don’t say that. Now I feel worse.']);
  reply('In the office! The nicest one in the office!', ['How many did you have?', 'Mampi: Nobody. Go, we have work.', {end: 1}], ['Thank you, Joy.', 'Joy: Don’t thank me.', {end: 1}]);
  reply('Whichever comes first.', ['To where?', 'Bikram: Home. Anywhere.', {end: 1}], ['My work isn’t finished.', 'Bikram: Leave it. Tomorrow nobody will ask.', {end: 1}]);
  reply('Hi. Careful, the wire.', ['Whose wire is this?', 'Nobody knows. We all just jump over it.'], ['I saw it.', 'Yesterday also you saw it. Then you fell.']);
  reply('Since morning I’m drawing one button. One.', ['What does it do?', 'It says okay. They want it more friendly.'], ['Show me.', 'No. You’ll say “nice” and go.']);
  reply('Yesterday your app told me to go left. There was a wall.', ['Which wall?', 'Second floor, near the washroom. It said there’s a door. | .5 | Bikram da says there was one, long back.'], ['I’ll fix it.', 'Last week also you said that.'], ['Did you go left?', 'No! I stood there and argued with it.']);
  reply('I don’t believe in all that. I just don’t use the washroom upstairs.', ['Why not?', 'The tap. You close it, you come out, it’s running again.'], ['So you do believe it.', 'I believe in the washroom downstairs.']);
  reply('It’s a drunk man. Every night he walks up there, always at the same time. That’s all.', ['Which time?', 'Three past three. Very punctual for a drunk man.', {k: '303'}], ['Who told you that?', 'Everybody. All in the same words.']);
  reply('I counted everybody in the photo. Nobody is missing. Then who is the empty chair for?', ['For the photographer?', 'No, he’s standing. You can see him in the mirror.'], ['Was I in it?', 'No. They said you were sick that day. | 1 | You were not sick, na?'], ['Maybe for nobody.', 'Then why did they clean only that one?']);
  reply('Somebody told you to ask me?', ['Nobody.', 'Then don’t ask anybody else also.', {end: 1}], ['So it’s true.', '… | 1 | I have to go to the washroom. Downstairs.', {end: 1}]);
  reply('Hi. Quick, this green or that green?', ['This one.', 'That’s what I also thought. I’ll take the other one.'], ['Both are same.', 'Go. Please go.']);
  reply('Hey. You want something, or you’re just roaming?', ['Just roaming.', 'Lucky. Take Joy with you.'], ['I need help.', 'If it’s the printer, no. Otherwise tell me.']);
  reply('Good you came. Tell me honestly, is this ugly?', ['A little.', 'Thank you. Everybody else says “nice”.'], ['No, it’s nice.', 'You didn’t even look.']);
  reply('Hey. Don’t touch the screen na, I just cleaned it.', ['I won’t.', 'Joy also said that. See the samosa mark?'], ['With what?', 'Joy’s handkerchief. Don’t tell him.']);
  reply('They want the logo bigger. Again.', ['How big?', 'Now there’s no place for the page.'], ['Just tell them no.', 'You tell them. I’ll stand behind you.']);
  reply('I made that button round. Nobody noticed, but now everybody is pressing it.', ['So it’s working.', 'Yes. Don’t tell Joy, he’ll want everything round.'], ['I noticed.', 'No, you didn’t. But thank you.']);
  reply('See this font once. Good or not?', ['Good.', 'It took me two days. Say it again.'], ['It’s different from before?', 'I’ll act like I didn’t hear that.']);
  reply('Joy dropped tea on my keyboard. Third time this month.', ['Is it working?', 'Everything except the J.'], ['He should buy you a new one.', 'He did. Then he dropped tea on that also.']);
  reply('Your mother calls daily? Mine calls three times.', ['Once, at night.', 'Lucky. Mine asks every time what I ate.'], ['I should call her.', 'Then call. Don’t only say it.']);
  reply('I showed Pintu how to pick colours. Now his whole page is orange.', ['Let him be happy.', 'He is happy. My eyes are not.'], ['I like orange.', 'Don’t tell him. Please.']);
  reply('Yesterday I closed my eyes and used our app only by listening. One full hour.', ['How was it?', 'Four buttons were there, and all four said “button”. My mistake.'], ['We should all do that.', 'Monday. Everybody. Joy also.'], ['Can I write that in the project?', 'Write it. But not that I got angry with it.']);
  reply('Every year somebody came back at night for a charger. I made a list. Then I deleted it.', ['Why did you delete it?', 'I called the numbers. Nobody picks up.', {k: 'charger'}], ['Who was on it?', 'People from this floor. That’s all I’ll say.']);
  reply('They gave me the group photo to correct. “Don’t touch the dark glasses,” they said. “Only make the person smile.”', ['Who told you that?', 'It was a printed note. No name.'], ['Did you do it?', 'I tried. | .9 | Next day the smile was gone again.', {k: 'glasses'}], ['Which person?', 'Every year it’s a different one. Nobody could tell me the name.', {k: 'glasses'}]);
  reply(`In everybody’s calendar something is there on the ${Eve.day}, four in the morning. I can’t delete it.`, ['What is it called?', '“Annual programme.” Nothing else.', {k: 'four'}], ['It’s not in mine.', '… | .8 | No. In yours it won’t be.']);
  reply('When I’m late here, I walk with my phone on. Then it stays away. Don’t laugh.', ['What stays away?', 'What Joy talks about. I only heard it walking.', {k: 'phone'}], ['I’m not laughing.', 'Good. Then charge yours also.']);
  reply('Birthday. For your birthday.', ['My birthday is in June.', 'Then I’m early. | 1 | Better early.'], ['What did you write?', '“Thank you for everything.” | .8 | It’s a normal thing to write.']);
  reply('The mirror in the washroom upstairs is slow. You wave, and after some time it waves.', ['You’re tired, Mampi.', 'Yes. I also said that.'], ['Did you try again?', 'Second time it waved first.']);
  reply('To the… the new chairs.', ['Which chairs?', 'Nothing. Go, I’m busy.', {end: 1}], ['Thank you for saying no.', '… | .8 | It didn’t help.', {end: 1}]);
  reply('Go home. And if they want to take your photo, say no.', ['Why no photo?', 'Just say no. Please.', {end: 1}], ['They already asked me.', '… | 1 | And you said yes?', {end: 1}]);
  reply('Hm. Come.', ['Everything okay, Bikram da?', 'Hm. My back.'], ['Are you busy?', 'No. Sit.']);
  reply('Same desk, same chair. Four years now.', ['Who was at my desk before?', 'One person. | .8 | Good at work. Talked less than Joy.'], ['Don’t you get bored?', 'Bored is good. Bored people go home at six.']);
  reply('You left your screen on. Something is open there.', ['What is it?', 'I didn’t read. | .7 | Close the third one.'], ['I switched it off.', 'I know. I saw you switch it off.']);
  reply('Don’t forget your charger. People come back for it at night. Next day they’re not there.', ['Who came back?', 'The one before you. I told them also. Same words.'], ['You say this every day.', 'Yes.'], ['Then I’ll buy two.', 'Buy two.']);
  reply('Before you one person was sitting there. Nice person. Same jacket.', ['Where is that person now?', 'Second floor. In a photo.', {k: 'chair'}], ['Everybody has this jacket.', 'The same button was missing.'], ['What was the name?', 'At night I remember it. In the morning it’s gone.']);
  reply('See the photos upstairs. Every year one person is in dark glasses. Next year that person is not there.', ['Maybe they left the job.', 'Nobody gave a resignation.'], ['Who are they?', 'I know the names. I don’t say them here.']);
  reply('If your screen says “saved” and you didn’t save anything, don’t open it.', ['I already opened it.', '… | 1 | Then you know.'], ['Is it a virus?', 'Call it a virus. Only don’t open it.']);
  reply('Go home. Now. The gate is still open.', ['Are you serious?', 'Every year I say it. You’re the first one who asked.', {end: 1}], ['I have work.', 'They all had work.', {end: 1}], ['You also come.', 'My name is on the list. They’ll look for me.', {end: 1}]);
  reply('Morning.', ['Morning, Bikram da.', 'Hm. Tea?'], ['You look tired.', 'It’s the chair.']);
  reply('You came. Good.', ['Why, what happened?', 'Nothing. I only said good.'], ['I always come.', 'Yes. Always five minutes late.']);
  reply('Sit. You had tea?', ['Not yet.', 'Then go. Bring one for me also.'], ['Yes, just now.', 'Then sit quietly.']);
  reply('Hm? Ah, you. Tell me.', ['How are you?', 'Same. Thank you.'], ['Can you check something?', 'Print it and keep it here.']);
  reply('They gave me a new chair. The old one was also bad, but I knew it.', ['Take the old one back.', 'Joy is sitting on it.'], ['You’ll get used to it.', 'Last time that took four years.']);
  reply('Save your work. The current will go again.', ['How do you know?', 'Joy put on the kettle.'], ['It saves by itself.', 'Joy also said that. Ask him.']);
  reply('Tea is at half past four. Not before.', ['And if I come early?', 'Then wait.'], ['Can I also come?', 'Bring your own cup.']);
  reply('I print everything. On the screen I don’t see the mistakes.', ['So much paper!', 'I use both sides.'], ['Any mistakes in mine?', 'Eleven. It’s on your desk.']);
  reply('My daughter wants a phone. She’s sixteen. What do you say?', ['Give her.', 'Hm. She also said that.'], ['After the exams.', 'Hm. My wife also said that.']);
  reply('Your app said good morning to me. Nobody else did.', ['Good morning, Bikram da.', 'Hm. | .8 | The app says it better.'], ['What did you say back?', 'First I looked if anybody is there. Then I said good morning.']);
  reply('This pen is with me since my first day. Don’t take it.', ['Only for one minute.', 'Everybody says one minute.'], ['I won’t touch it.', 'Joy also said that.']);
  reply('In the office photo I always stand at the side. You also don’t sit in the middle.', ['Why not?', 'That person is in the photo only one time.', {k: 'chair'}], ['They already told me to.', '… | 1 | Then be sick that day.']);
  reply('I went one time. Four in the morning. I stood at the back. Since then I don’t sleep well.', ['What did you see?', 'Candles. People I know. | .8 | Then I looked only at my shoes.', {k: 'four'}], ['Will you go again?', 'They take attendance.']);
  reply('Every night I wake up at 3:03. Now I don’t even look at the clock.', ['What wakes you up?', 'Somebody walking upstairs. | .8 | My house has no upstairs.', {k: '303'}], ['Go to a doctor.', 'I went. He asked where I work. Then he asked nothing.']);
  reply('At night it walks here also. It goes past my desk. It stops at yours.', ['What does it do there?', 'It stands. | 1 | Like somebody who is reading.'], ['How long?', 'I didn’t wait to see. Now I leave at six.', {k: 'walk'}], ['Then we’ll change desks.', 'No.']);
  reply('More than last month.', ['Is that bad?', 'To the last one also they were very nice.'], ['People can be nice.', 'Yes. | .7 | When they need something.']);
  reply('Keep your phone on the desk, screen on. The one before you kept it in the drawer.', ['What happened?', 'The phone is still in the drawer.', {k: 'phone'}], ['The battery will finish.', 'Then charge it. Don’t sit here without it.']);
  reply('Don’t make me do it again.', ['Whose things were they?', 'Go home. Please.', {end: 1}], ['I’ll empty it myself.', 'Yes. Today. Take everything.', {end: 1}]);
  reply('Joy: He means hi.'.slice(5), ['Hi.', 'Pintu: Hey bro, everything fine na? Did you eat? | Joy: Me also he asked. Five times.'], ['I’m fine, Pintu.', 'Pintu: Okay good, tell me if any problem is there.']);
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
