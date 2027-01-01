'use strict';
// More to say, for everybody (added to talk.js and answers.js), so that a second visit hardly repeats the first. One line of this file is one piece:
//   'Hello.'                          whoever is being asked says it
//   'Joy: Hi. | .5 | Mampi: Hey.'     several speak, one after the other; a number is a pause in seconds
//   ['walk', '…']                     it's also one of the things to know (walk, 303, charger, chair, phone, glasses, four)
// [ask] is what they say before the player has sat down at the desk: friendly, nothing dark in it, that part is shown to visitors. [dark] comes after it.
// Nobody ever says why it is the player.
{
  const WHO = /^(Joy|Mampi|Bikram|Pintu|Dipu|Rana|Rupa|Tuli|Boss|Assistant|Officer|Teacher|Guard|Sweeper|Hostel guard|Behind the door|A voice|Another voice|Me): /;
  const piece = s => s.split(' | ').map(t => /^\.?\d+(\.\d+)?$/.test(t) ? +t : WHO.test(t) ? [t.match(WHO)[1], t.replace(WHO, '')] : ['', t]);
  const add = (T, more) => { for (const [k, l] of Object.entries(more)) (T[k] ||= []).push(...l.map(q => Array.isArray(q) ? {k: q[0], l: piece(q[1])} : piece(q))); };
  const all = {
    friends: {
      hi: ['Joy: Come! We kept food for you. | Bikram: He ate it.', 'Mampi: Hi. You look hungry. | Joy: I’m also hungry. | Mampi: You’re always hungry.', 'Joy: Hey! You say. Who makes better tea, me or Mampi?', 'Bikram: You came. Had lunch?', 'Joy: Hi! You want samosa? | Mampi: That one is mine. | Joy: It was yours.', 'Pintu: Hi bro, everything fine? Good you came. | Joy: He means hi.'],
      ask: ['Mampi: Joy wants to put his name in the app. | Joy: A small one. In the corner.', 'Bikram: Somebody kept a plant on my desk. | Joy: It’s a gift, Bikram da! | Bikram: And who will water it?', 'Joy: We’re voting. New year picnic, river or hills? | Mampi: River. | Bikram: Office. | Joy: Now you say.', 'Mampi: Yesterday I walked the corridor with my eyes closed, only with your app. | Joy: And? | Mampi: It said stop. I didn’t stop.', 'Joy: Ma told the whole family I do computers. Now I have to fix everybody’s phone.', 'Bikram: Who kept a meeting from five to six? | Mampi: You did, Bikram da. | Bikram: Then it’s cancelled.', 'Joy: I asked your app the way to the canteen. | Mampi: And? | Joy: It said turn around. I was going to Sir’s room.', 'Mampi: The coffee upstairs is free. Drink it once, you’ll know why.', 'Joy: Yesterday the current went for one full hour. | Mampi: Best hour of the week.', 'Pintu: Bro, this git thing is showing red again. You’ll see once? | Mampi: Again, Pintu? | Pintu: I did the same steps.', 'Pintu: Anyone for tea? | Mampi: You go, Pintu. | Pintu: No, alone it’s boring. I’ll wait for everyone.'],
      dark: [['walk', 'Joy: The sweeper saw wet footprints on the second floor. | Mampi: So? Somebody came from the washroom. | Joy: They were coming from the wall.'], ['303', 'Mampi: Last night my alarm rang at 3:03. I never set it. | Bikram: You got up? | Mampi: No. | Bikram: Don’t get up.'], 'Bikram: Don’t sit with your back to the door. | Joy: Why do you always say that? | Bikram: I told the last one too.', ['chair', 'Joy: Today again they measured the chairs for the photo. | Mampi: Who measures chairs? | Joy: Then they asked me how tall you are.'], ['glasses', 'Mampi: One parcel came at Reception. From an optician. | Joy: Who is getting glasses? | 1 | Mampi: Come, let’s eat.'], ['phone', 'Joy: If it comes near you, show it your phone. Screen on. | Mampi: And if the battery is finished? | Joy: Then run.'], ['four', `Bikram: On the ${Eve.day} I’ll come late. | Joy: Me too. We’ll be up from four. | Mampi: Joy! | 1 | Joy: I mean… we get up early.`], 'Mampi: Did anybody tell… | Bikram: No. | Joy: We said we won’t. | .8 | Joy: Hi! New jacket?', ['charger', 'Joy: I put name stickers on all the chargers. | Mampi: Mine says Mampi. | Joy: On this one somebody wrote “come back”. Not me.'], 'Joy: I’m happy you’re here. | Mampi: Joy. | Joy: What? After today when will I say it?'],
      taunt: ['Joy: Okay, that one hurt. | Mampi: Let us eat in peace, please.', 'Bikram: Somebody needs tea. | Mampi: Somebody needs to go home.'],
      me: ['Joy: You’re the nicest one we had. | Mampi: Joy! | Joy: In the office! The nicest one in the office!', 'Bikram: Take the bus today. | 1 | Bikram: Whichever comes first.'],
    },
    boys: {
      hi: ['Rana: Boss, give me ten rupees? | Dipu: Don’t give. It’s never ten.', 'Dipu: Act normal, act normal. | Rana: I am normal.', 'Rana: Hey. You didn’t see us here.', 'Dipu: Is Sir coming? | Rana: Which sir? | Dipu: Any sir.'],
      ask: ['Dipu: It’s a five-minute break. | Rana: Since morning.', 'Rana: I’m making a film. Dipu is the ghost. | Dipu: And I have no dialogue.', 'Rana: For my project I’m counting bikes. | Dipu: There are eleven. | Rana: Okay. Project is finished.', 'Dipu: Your app can find anything? | Rana: Ask it to find your attendance.', 'Rana: The canteen got a new cook. | Dipu: It’s the same cook. He shaved.', 'Dipu: Exam is on Tuesday and I didn’t even buy the book. | Rana: I bought it. I didn’t open it.'],
      dark: [['303', 'Rana: Somebody wrote on the board: 3:03, one round of the corridor, no light. | Dipu: I thought you wrote it. | Rana: I thought you did.'], ['walk', 'Rana: My video has eleven views. One person watches it every night at three. | Dipu: Block him. | Rana: I blocked him. He’s still watching.'], ['charger', 'Dipu: One senior went back inside at night for his charger. | Rana: And? | Dipu: His bike is still here.'], 'Rana: Count how many we are. | Dipu: Two. | Rana: And behind the tree? | .8 | Dipu: Don’t do this.', ['glasses', 'Rana: I went to buy dark glasses. | Dipu: And? | Rana: The shop man said, for your campus one is already paid. Every year one.'], ['four', `Dipu: On the ${Eve.day} the whole hostel wakes up at half past three. | Rana: Some function, they said. | Dipu: With candles. And no phones.`], ['chair', 'Rana: I carried the chairs for the photo. Ten chairs. | Dipu: So? | Rana: Only nine people sat.']],
      taunt: ['Rana: Write it down, Dipu. | Dipu: I don’t have a pen.', 'Dipu: What happened, boss? You didn’t eat? | Rana: Leave it, come.'],
      me: ['Rana: Dipu, don’t look. | Dipu: I’m not looking. | 1 | Rana: You have a bike? Take it and go. Today.'],
    },
    Dipu: {
      hi: ['Boss! You’re alone today too?', 'Hi! Did you see any teacher on the way?', 'Boss! You have two minutes?'],
      ask: ['Can you talk to Sir about my attendance? You know everybody.', 'My room is next to the washroom. Whole night people are banging the door.', 'How did you get this job? I’m asking seriously.', 'Do you play badminton? Come in the evening.', 'In the mess today there was dal. Yesterday also dal.'],
      dark: [['303', 'I went up there only once, at 3:03. I didn’t see anything. I only heard breathing.'], ['walk', 'Everybody says drunk man, drunk man. Which drunk man walks without any sound?'], ['phone', 'Now I sleep with my phone light on. Rana laughs, but he also does it.'], 'In our hostel there are six rooms. On my old card it says Room 7.'],
      taunt: ['What did I do now, boss?', 'Okay, okay. I’m going. After five minutes.'],
      me: ['Don’t ask me, boss. Ask the seniors. | 1 | No. Don’t ask them either.'],
    },
    Rana: {
      hi: ['Hi. Don’t look at the camera. Okay, now look.', 'Hey. You have a power bank? My camera is at four percent.', 'Do you know video editing?'],
      ask: ['Our channel is growing. Yesterday two people subscribed.', 'I asked Boss for an interview. He said no before I finished.', 'I was walking and filming. Straight into the bush I went.', 'Dipu says I should film birthdays. There is money in that.'],
      dark: [['303', 'I left my camera on in the corridor all night. At 3:03 it recorded four minutes of black.'], ['walk', 'Stop my corridor video near the end. One door is open there. That door is always locked.'], ['chair', 'The photographer told me, every year he has to keep one chair for somebody. The office tells him who.'], 'Don’t tell Dipu, but I’m not going up there again. I’ll say headache.'],
      taunt: ['This is going in the video.', 'Say it again, please. The sound was off.'],
      me: ['Let me take one photo of you. | 1 | For memory. I mean, for the channel.'],
    },
    Joy: {
      hi: ['You came! Had tea?', 'Good you came. Net is working on your side?', 'Hi hi. You look tired. Bus was late again?', 'Hey! One minute, let me save this. Okay, tell me.'],
      ask: ['My laptop has been hanging since morning. Any idea?', 'You heard? Tomorrow also the server will be down.', 'Your salary came?', 'I told your app I’m hungry. It took me straight to the canteen.', 'One bug is there since last month. I fix it here, it comes there.', 'What are you doing on Sunday? We’re going for momo.', 'Tomorrow is Mampi’s birthday. What should I get for her?'],
      dark: [['chair', 'They asked who will sit beside you in the photo. I raised my hand. | .8 | Then they said nobody should sit there.'], ['303', 'On the stairs I looked at my watch. 3:03. But it was evening, not even six.'], ['charger', 'I bought one extra charger for you. Keep it at home. Don’t ask me why.'], ['four', 'I never said yes to them. I only didn’t say no. They wrote it as yes.'], ['phone', 'If I’m alone upstairs, I call Ma. Not even to talk. Just so the phone stays on.'], 'Last year one person was here who used to laugh just like you. Today only I remembered.'],
      taunt: ['What happened to you today?', 'Didn’t you sleep?', 'This is not you. Go eat something.'],
      me: ['Don’t make me lie. I’m very bad at it.', 'It was not my idea. | 1 | The… the new logo, I mean.'],
    },
    Mampi: {
      hi: ['Hi. Quick, this green or that green?', 'Hey. You want something, or you’re just roaming?', 'Good you came. Tell me honestly, is this ugly?', 'Hey. Don’t touch the screen, I just cleaned it.'],
      ask: ['They want the logo bigger. Again.', 'I made that button round. Nobody noticed, but now everybody is pressing it.', 'See this font once. Good or not?', 'Joy dropped tea on my keyboard. Third time this month.', 'Your mother calls daily? Mine calls three times.', 'I showed Pintu how to pick colours. Now his whole page is orange.', 'Yesterday I closed my eyes and used our app only by listening. One full hour.'],
      dark: [['charger', 'Every year somebody came back at night for a charger. I made a list. Then I deleted it.'], ['glasses', 'They gave me the group photo to correct. “Don’t touch the dark glasses,” they said. “Only make the person smile.”'], ['four', `In everybody’s calendar something is there on the ${Eve.day}, four in the morning. I can’t delete it.`], ['phone', 'When I’m late here, I walk with my phone on. Then it stays away. Don’t laugh.'], 'I made the card for your goodbye. | .8 | Birthday. For your birthday.', 'The mirror in the washroom upstairs is slow. You wave, and after some time it waves.'],
      taunt: ['Okay. I wrote that down. In red.', 'Say it again and your button will be brown.', 'What happened to you today?'],
      me: ['I said no to it. | 1 | To the… the new chairs.', 'Go home. And if they want to take your photo, say no.'],
    },
    Bikram: {
      hi: ['Morning.', 'You came. Good.', 'Sit. You had tea?', 'Hm? Ah, you. Tell me.'],
      ask: ['They gave me a new chair. The old one was also bad, but I knew it.', 'Save your work. The current will go again.', 'Tea is at half past four. Not before.', 'I print everything. On the screen I don’t see the mistakes.', 'My daughter wants a phone. She’s sixteen. What do you say?', 'Your app said good morning to me. Nobody else did.', 'This pen is with me since my first day. Don’t take it.'],
      dark: [['chair', 'In the office photo I always stand at the side. Don’t sit in the middle.'], ['four', 'I went once. Four in the morning. I stood at the back. Since then I don’t sleep well.'], ['303', 'Every night I wake up at 3:03. Now I don’t even look at the clock.'], ['walk', 'At night it walks here too. It goes past my desk. It stops at yours.'], 'Everybody is very nice to you these days. | .9 | More than last month.', ['phone', 'Keep your phone on the desk, screen on. The one before you kept it in the drawer.']],
      taunt: ['The printer says better things than you.', 'Okay, okay.', 'I have a daughter of sixteen. This is nothing.'],
      me: ['I already emptied that desk once. | 1.2 | Don’t make me do it again.'],
    },
    Rupa: {
      hi: ['Welcome. Careful, that mat slips.', 'Yes? Visitor or staff? Oh, it’s you.', 'Hello. If it’s about the Wi-Fi, I also don’t have it.'],
      ask: ['Everybody asks me where’s the washroom. Nobody asks how are you.', 'Seven umbrellas in lost and found. When it rains, suddenly everybody remembers.', 'One gentleman came today with a white cane and your app. He found my desk all alone. | .6 | I got so happy, I stood up and clapped. Everybody looked at me.', 'Academic Building? Go where the noise is coming from.', 'I say “please wait” so many times, yesterday I said it to my pressure cooker.', 'A man asked me where Reception is. I sit right under the board.'],
      dark: [['glasses', `Every ${Eve.month} one parcel comes from the spectacles shop. One dark glasses, no name.`], ['chair', 'The photographer called about the group photo. Nine people, ten chairs. Same as every year.'], ['four', 'Half the staff wants the gate key for quarter to four. In the morning! | .7 | I asked why. They said, “morning walk”.'], `Your visitor card is valid till the ${Eve.eve}. | .9 | But you’re staff. Why did they make you a visitor card?`, ['303', 'One night I stayed late. At 3:03 this phone rang. Somebody said, “Rupa, go home.” I ran.']],
      taunt: ['Thank you for your feedback. Next.'], me: ['Please sign out today. | 1 | And really go home. Not only in the register.'],
    },
    Tuli: {
      hi: ['Oh. I thought they’re calling me.', 'Hello. Sit, sit. This sofa is my office now.', 'Hi. Don’t sit that side, you’ll go inside the sofa.'],
      ask: ['They told me five minutes. That was before lunch.', 'My token is 41. Now it’s 12. And I’m the only one here!', 'That plant is plastic. It took me three hours to notice.', 'If anybody is going to the first floor pantry, there’s coffee. I’m just saying.'],
      after: ['They only want a “small signature”, they say. Read it first. Please read it.', ['chair', 'I saw the seating plan for the photo. Everybody’s name is there. On the middle chair, only a height.'], ['four', 'If anybody gives you flowers this week, say you have allergy. Don’t take them.'], 'I asked four people about last year. All four smiled and offered me tea.', ['phone', 'Charge your phone now. Don’t keep it for the night.']],
      taunt: ['I’ve been sitting here for four hours. Nothing hurts me now.', 'Take a token and wait.'], me: ['I’m only waiting here. | .8 | But please go before I do.'],
    },
    'Mr. Saha': {
      hi: ['Slowly, slowly. Hello.', 'Oh, the phone boy. Keep it low, please.', 'Hello. Wipe your shoes first. No water near the books.'],
      ask: ['People fold the pages like it’s their own book. My whole day goes in unfolding.', 'I know who comes to read and who comes for the fan.', 'There’s one good chair here. This one. No.', 'Somebody kept a samosa inside “Computer Networks”. As a bookmark!', 'Thirty years I’m saying “silence please”. At home nobody listens to me.', 'Your app speaks slowly in here. I noticed. Thank you.', 'If you can’t find a book, somebody hid it before exams. Look behind the dictionaries.'],
      late: ['The lights go off by themselves. Then I sit alone.', 'Somebody is reading in the last row. I don’t disturb.', 'Go home by the main road. Not from the platform side.'],
      dark: [['chair', `Every ${Eve.month} the office takes one old yearbook. To see how the photo was arranged.`], ['charger', 'Behind the last shelf there’s a charger in the plug. No phone on it. Every morning it’s warm.'], ['phone', 'I tell everybody, phones off in the library. | .8 | You keep yours on.'], ['walk', 'What walks here at night is older than every photo in this building. | 1 | Nothing. I was reading.'], ['four', `From that window you can see the platform. In the last week of ${Eve.month} I don’t look out of that window.`]],
      taunt: ['Lower. Say it lower.', 'Overdue. That’s what you are.'], me: ['I’ve put a book aside for you. | .9 | Take it with you. Don’t bring it back.'],
    },
    Guard: {
      hi: ['The talking phone! Come, come.', 'Come in, come in. Use the small gate.', 'Hello, hello. You sit whole day, I stand whole day. Let’s exchange.'],
      ask: ['I know every car from its sound. That one needs a mechanic.', 'One dog comes at twelve every day. For my roti.', 'Before, everybody asked me the way. Now they ask your phone. I’m so bored.', 'Bus comes before ten and goes at six. Don’t ask me at five, everybody asks me at five.', 'Twelve years on this gate. No oil also they gave me.', 'The boys’ ball comes over the wall every day. I’ll keep one, for my son.'],
      late: [
        'The office is closed. If you must go in, go. But come out again.',
        ['charger', 'Every year somebody comes back at night for a charger. | .7 | Going in I see them. Coming out, no.'],
        ['phone', 'If you go inside, keep your phone on. | .6 | After twelve the corridor lights don’t work properly.'],
      ],
      dark: [['303', 'At that time you’ll hear a bell. | .8 | We don’t have any bell here.'], ['four', 'One night every year they tell me, look at the road, don’t look inside. So I look at the road.'], ['chair', 'For the photo they take out ten chairs. Nine come back the same day.'], ['phone', 'My torch goes off in there. The phone light doesn’t. So I take the phone.'], 'Every year one person goes in at night. | .8 | Different person. But all walk like that.'],
      taunt: ['Bus drivers shout at me daily. This is nothing.', 'Say, say. Anyway I have to stand here.'], me: ['At night I have to lock it. They check. | 1 | Before that you be on this side.'],
    },
    'Hostel guard': {
      hi: ['Card?', 'Stop, stop. Hostel ID card.'], ask: ['Last week one boy said he’s the plumber. He had a guitar.', 'Everybody forgets the card “today only”. Every day.', 'Even the milk man shows his card.', 'I don’t make the rules. But I like them.'],
      dark: ['The room at the end? There’s no room at the end.', ['four', 'One night every year they all go out at half past three. I have to write “gone for a walk”.'], 'You want to come in. | .8 | The last one was crying to go out.'], taunt: ['Very nice. Do you have your card?', 'I used to do wrestling. Ask anybody.'], me: ['I know you from the photo upstairs. | .8 | No, no. I didn’t see any photo. Go.'],
    },
    Sweeper: {
      hi: ['Not there, it’s wet. There also it’s wet.', 'Hello. Did you eat?', 'From the side, from the side!'],
      ask: ['I know everybody from their shoes. Yours needs a wash.', 'Everybody says keep the campus clean. Nobody uses the dustbin.', 'Those paper codes on my floor are for blind people, right? I clean around them very carefully.', 'Chewing gum under the chair. Big, educated people.', 'This broom is older than your lift. And it never stops working.'],
      dark: [['walk', 'After dark I don’t mop. I clean, I look back, again there are footprints.'], ['chair', 'There are ten chairs in the store. Nine have dust. One is always clean.'], ['glasses', 'Every January I find one dark glasses near the platform. I keep it in the drawer.'], `On the ${Eve.eve} so many flowers come. On the ${Eve.day} I sweep them. | .8 | Nobody tells me whose birthday it was.`, ['four', 'That morning they tell me come late, come at ten. I still come at six. Who will clean it?']],
      taunt: ['Say it again near this broom.', 'Such nice clothes, and see how you talk.'], me: ['Eat something hot today. | .8 | And call your mother. Call her today.'],
    },
    Woman: {hi: ['Side please. Evening walk.'], ask: ['I don’t need that phone. I know the way.'], dark: ['Some mornings one person stands at that gate in dark glasses. I say hello, no answer.'], taunt: ['I have two grandsons. I’m used to it.']},
    Boss: {
      hi: ['Yes? Quickly, please. I have a meeting.', 'Hello. Who sent you in?'],
      ask: ['I saw your report. Very nice graphs. I didn’t read it.', 'Guests are coming on Monday. Can your app tell them good morning?', 'Every morning this laptop asks for the password. Every morning I call IT. That’s you, right?', 'I want that in our institute nobody should ask anybody the way. | .5 | Today morning I myself had to ask.', 'Don’t touch that pen. It’s for signing only one paper.', 'Anything else? | Assistant: One person is waiting outside, sir. | Boss: Let him wait. We should look busy.'],
      dark: [['charger', 'Your charger? How will I know where your charger is? | Assistant: Sir. | Boss: I said I don’t know. Go and look for it yourself. At night, maybe.'], ['303', 'That clock is gone for repair. | Assistant: Since when, sir? | Boss: Since I joined.'], ['walk', 'At night nobody is on this floor. | .8 | Assistant: Almost nobody, sir.'], ['phone', 'For the meeting, please switch off your phone. | 1 | Boss: Whole night, if possible.']],
      taunt: ['Assistant: Should I, sir? | Boss: Not yet.'], me: ['I didn’t sign any paper with your name. | 1 | Assistant: It’s for tomorrow, sir. | Boss: Please go.'],
    },
    Officer: {
      hi: ['Lunch time. Come after lunch.', 'Hm? Keep it there.'], ask: ['This one needs a stamp. The person with the stamp is on leave.', 'Your file is moving. It went from this table to that table.', 'I signed twenty papers in the morning. One was maybe yours.', 'Three photocopies, please. And one photocopy of the photocopy.', 'Now we’re fully digital. I print every email and keep it in the file.'],
      dark: [['chair', 'One chair they ordered. With straps. I asked why straps. They said, “For the photo.”'], ['charger', 'Every year one staff charger comes back to store. In the form, reason is empty.'], ['glasses', 'See this bill. “Dark glasses, one piece.” Under stationery! Every year I pass it.'], `There’s one file with your name. So thin! Last month it was this fat.`],
      taunt: ['For complaints there’s a separate form. It’s finished.', 'The auditors talk to me worse than this.', 'Next, please.'], me: ['I only put the stamp. | .9 | I stamp everything. I didn’t read the name.'],
    },
    teacher: {
      hi: ['Either come in or go out. Don’t stand in the door like my students.'], ask: ['Thirty students and only one pen. It goes round the class.', 'Yesterday they all said “yes sir, understood”. Today I asked. Silence.', 'I asked them what is a loop. They said, “Sir, repeat the question.”'],
      dark: [['chair', 'They told me keep one seat empty this week. For whom, nobody is telling.'], ['four', `No class on the ${Eve.day}. Half the staff will be sleeping. Don’t ask me why.`], 'Somebody from the last bench always gives the right answer. In this class! I got scared.'], taunt: ['Come, come. Say this in front of the whole class.', 'Meet me after class. Both of you.'], me: ['I should have told you long back. | 1 | I’m sorry.'],
    },
    student: {
      hi: ['Hey, you dropped a ten-rupee note. No wait, it’s mine.', 'Hi. If Sir asks, you didn’t see me.'],
      ask: ['I finished the assignment. Last week’s one.', 'Can your app do my assignment? No? Then what’s the use?', 'Cricket at five. The bat is some startup guy’s.', 'They told me come to first floor. Which building, nobody said.', 'I was making a Xiktok of a squirrel. It took my biscuit and ran.', 'That road looks so short on the map. I’m still walking.'],
      dark: [['four', `One guy is asking everybody for a white shirt, for the night of the ${Eve.eve}. He won’t say why.`], ['chair', 'We practised for the group photo. They said, “Leave the middle chair empty.”'], ['charger', 'A senior told me, if you forgot your charger, let it be. Don’t go back at night.'], 'I’m in one club. They gave us some lines to learn. I don’t even know which language. | .7 | Honestly, I don’t even know what club it is.', ['phone', 'When current goes upstairs, everybody quickly puts the phone torch on. Even the teachers.']],
      taunt: ['You talk to your phone whole day, and I’m the weird one?'],
    },
    reader: {
      hi: ['Hi. I came at ten. I’m on page two.', 'Shh. Saha sir is looking.'], ask: ['I came for the silence. Now I can hear all my worries.', 'Whoever wrote this book hates students.', 'The fan keeps turning my page. It’s finishing before me.', 'I underlined the whole book. Now I don’t know what is important.'],
      dark: [['303', 'Page 303 is missing in this book. In that one too. I checked eleven.'], ['walk', 'If you sit till late, the chair in front of you moves a little. Like somebody sat down.'], ['glasses', 'Somebody drew dark glasses on one face in each yearbook. Always the one in the middle.'], 'Somebody returned a book in my name today. I didn’t return anything.'],
      taunt: ['Go away or I’ll read to you.', 'You’re louder than this fan.'],
    },
    plain: {
      hi: ['Hello. You’re from IT, right? My printer is not working.', 'Hi. Three years I’m here, still I go in the wrong room.', 'Oh. Hello.', 'Hi. Careful, wire is there.'],
      ask: ['Meeting was at ten. I’m the only one who came. I also took the minutes.', 'The lift is coming. It’s coming since ten minutes.', 'Somebody heated shutki in the pantry. The whole floor is searching for that person.', 'I pressed “reply all” by mistake. Now the whole institute knows my leave reason.', 'Your app showed me one more staircase. Six years I’m working here!', 'There was cake on the second floor. Was.', 'If you carry a file and walk fast, nobody gives you work. Try it.', 'AC is too cold inside, outside too hot. So I stand in the door.'],
      dark: [['four', 'I put an alarm for quarter past three at night. Only for one night. We all did.'], ['303', 'I stayed late once. The clock showed 3:03. I worked one more hour. Still 3:03.'], ['phone', 'Charge your phone. Below twenty percent don’t stay in this building.'], 'Did they ask your shoe size too? | .7 | Nobody asked mine.', ['walk', 'Last night I was alone in the corridor. I sneezed. Somebody said “bless you”.'], 'They’re collecting money for flowers. I gave fifty. Nobody is telling who died.', ['glasses', 'The boy who had this desk before me is in dark glasses in the photo. | .7 | I knew him. He never wore glasses in his life.'], ['chair', 'One year they told me to sit in the middle chair. That day I had fever. Thank God for that fever.']],
      taunt: ['Who gave you job here?', 'I’ll tell your sir.', 'You didn’t have tea today, did you?'],
    },
    mine: {
      hi: ['Me: Hello.', 'Me: Hey, what’s up?', 'Me: Hi. Busy?', 'Me: Hello, again me.'], ask: ['Me: What are you doing?', 'Me: Tell me something interesting.', 'Me: Everything okay here?', 'Me: What’s the news?', 'Me: You’re busy?'],
      askDark: ['Me: Why did you stop talking when I came in?', `Me: What’s on the ${Eve.day}?`, 'Me: Tell me what you know. Please.', 'Me: Did you ever stay here at night?'], taunt: ['Me: Even my laptop starts faster than you.', 'Me: That chair is doing more work than you.', 'Me: Hello? Network is there inside?', 'Me: Nice shirt. It was free with something?', 'Me: Still loading?', 'Me: Don’t do so much work. You’ll get tired.'], me: ['Me: Why is everybody looking at me?', 'Me: Tell me. It’s me, isn’t it?'],
    },
    hostel: {
      no: ['Hostel guard: Hostel ID card? | .5 | Me: It’s in my other pant. | Hostel guard: Then bring the pant.', 'Hostel guard: Card. | .7 | Me: I only came to meet somebody. | Hostel guard: Then meet him in the garden.'],
      knock: ['Behind the door: Pizza came? | .6 | Behind the door: Wait, we didn’t order.', 'Behind the door: Tell the number. | .8 | Me: What number? | Behind the door: Then go.', 'Behind the door: Somebody knocked twice. | .7 | Me: I only knocked once.', 'Behind the door: From near you look different.'], knockLate: ['Behind the door: It’s time? | .7 | Behind the door: No, no. Shh. It’s… oh no, it’s him.', 'Behind the door: You’re on the wrong side of this door.'],
    },
  };
  for (const [k, more] of Object.entries(all)) add(Talk[k] ||= {}, more);
  add(Talk, {
    coffee: ['This is not coffee, this is sugar.', 'At least it’s hot.', 'So strong! Tonight no sleep.', 'Somebody wrote “Joy” on this cup. Sorry, Joy.'], coffeeDark: ['Somebody already made this one. For me?', 'No taste at all. Since morning nothing has taste.'],
    me: ['Who told you that? | .8 | They were told not to say it.', 'You still have time. | 1 | For… for lunch, I mean.'], working: ['One minute, I’m on a call.', 'Later, please.', 'Sir wants this today. Talk later, okay?'], warning: ['Go home by the bus. Don’t sit late.', 'You’re still here? | .8 | Oh no, no.', 'Keep your phone in your hand. Always.'],
    class: ['Teacher: Yes? If it’s for the projector, it’s still not working.', 'A voice: Sir, class is over? | Teacher: No. | A voice: Now, sir?', 'Teacher: Who will tell me what is a node? | .8 | Teacher: Don’t all look outside.', 'Teacher: Come in, come in. Today they’re learning how to keep quiet.'], classDark: ['A voice: He looks so normal, right? | Another voice: All of them were.', 'Teacher: We kept your seat. | 1 | Teacher: I mean, one seat. For visitors.', 'A voice: How many days more? | Another voice: After the photo.', 'Teacher: Everybody, page forty. We didn’t see anybody.'],
  });
  Talk.PAST.push('Side, side, side.', 'Careful, your feet.', 'A little space, please.', 'You go first. No? Then I’ll go.', 'Hello? I have to go that side.', 'This is a corridor, not your sofa.');
  Talk.follow[0].push('You’re also going this side?', 'Do you need something?'); Talk.follow[1].push('Now it’s not funny.', 'Should I take you to Rupa’s desk?'); Talk.follow[2].push('Guard dada!', 'Enough now!');

  /** What they say to each other when they think nobody listens. */
  const chat = (id, who, l, o) => Talk.chats.push({id, who, l: piece(l), ...o}), fire = {at: [1112, 1440]};
  chat(40, ['Joy', 'Mampi'], 'Joy: See, the lift came just for me. | Mampi: You pressed the button. | Joy: Yes, but see how fast it came.');
  chat(41, ['Joy', 'Mampi'], 'Mampi: What’s the password? | Joy: “password”. | Mampi: Seriously? | Joy: With capital P. We’re professionals.');
  chat(42, ['Joy', 'Mampi'], 'Joy: I got one very good idea while bathing. | Mampi: What? | Joy: Then the water stopped. I forgot.');
  chat(43, ['Joy', 'Mampi'], 'Joy: You told them? | Mampi: Told what? | Joy: Right. Yes. Told what.', {dark: true});
  chat(44, ['Joy', 'Pintu'], 'Joy: Do you like my new mug? | Pintu: Nice mug bro. Where did you buy it? | Joy: Canteen shop. | Pintu: Good, good.');
  chat(45, ['Joy', 'Pintu'], 'Pintu: Evening cricket? | Joy: Yes! | Pintu: Nice, tell everyone else too.');
  chat(46, ['Joy', 'Pintu'], 'Joy: What did you do on Sunday? | Pintu: Went out with friends and worked on my portfolio. | Joy: From a template? | .6 | Pintu: Layout part only bro.');
  chat(47, ['Mampi', 'Pintu'], 'Mampi: Your page only says “error”. | Pintu: Yes. Simple and clear. | Mampi: And what should people do then? | Pintu: Just call me, I will pick up.');
  chat(48, ['Mampi', 'Bikram'], 'Mampi: Why is this file called “final final 2”? | Bikram: Final was not final.');
  chat(49, ['Dipu', 'Rana'], 'Rana: If I sleep in class, I get attendance? | Dipu: If you don’t snore.');
  chat(50, ['Dipu', 'Rana'], 'Dipu: You learnt the lines for four o’clock? | Rana: Some. For the rest I only move my lips. | Dipu: They’ll notice. They notice everything.', {dark: true, k: 'four'});
  chat(51, ['Dipu', 'Rana'], 'Rana: Give me your notes, please. | Dipu: These are your notes.');
  chat(52, ['Boss', 'Assistant'], 'Boss: Where are my glasses? | Assistant: On your face, sir. | Boss: Very good. Note it down.');
  chat(53, ['Boss', 'Assistant'], 'Assistant: Weather is clear today, sir. | Boss: And at four? | Assistant: At four also clear, sir. No rain on the platform.', {dark: true, k: 'four'});
  chat(54, ['Boss', 'Assistant'], 'Boss: What’s next? | Assistant: Meeting about too many meetings, sir. | Boss: How long? | Assistant: For that also there’s a meeting, sir.');
  chat(55, ['Rupa', 'Tuli'], 'Tuli: My turn came? | Rupa: What’s your token number? | Tuli: Forty-one. | Rupa: Oh. That’s last year’s token.');
  chat(56, ['Rupa', 'Tuli'], 'Rupa: You want a magazine? | Tuli: Any new one? | Rupa: One is there with a cover.');
  chat(57, ['Joy', 'Dipu'], `Joy: Sing something. | Dipu: I only know the one for the ${Eve.day}. | 1 | Joy: Then don’t sing.`, {...fire, k: 'four'});
  chat(58, ['Joy', 'Rana'], 'Rana: Sometimes the fire becomes blue. | Joy: It’s the wood. | Rana: It happens when I say one name. | Joy: Which name? | .8 | Rana: I won’t say it again.', fire);
  chat(59, ['Dipu', 'Rana'], 'Dipu: See, that light is still on. | Rana: Whose desk is that? | Dipu: You know whose.', {...fire, k: 'charger'});
  chat(60, ['Bikram', 'Rana'], 'Rana: How was the last one? | Bikram: Funny. Good at work. | 1 | Bikram: Always forgot something.', fire);

  // ---- What the player can answer to some of these: by the last thing that was said ----
  const reply = (said, ...l) => { Answers[said] = [...(Answers[said] || []), ...l.map(([me, back, o]) => [me, ...piece(back), ...(o ? [o] : [])])]; };
  reply('Oh, hi! You’re free now?', ['For five minutes.', 'Joy: Then sit. Five minutes is enough for tea.'], ['I’m never free.', 'Mampi: See, Joy? Learn something.']);
  reply('Hey. You went home yesterday, or you slept here?', ['I went home.', 'Mampi: Then sleep also next time.'], ['I don’t remember.', 'Joy: You’re joking, right? | .6 | Mampi: …Joking.']);
  reply('In the evening also he says that.', ['Good morning, Bikram da.', 'Bikram: Hm. | Joy: He likes you!'], ['Always morning?', 'Bikram: It’s shorter than good afternoon.']);
  reply('Don’t shout, Joy. The whole building heard.', ['Hi, Joy.', 'Joy: See? Somebody is happy to see me.'], ['I heard it from the gate.', 'Mampi: I told you.']);
  reply('He already had tea twice.', ['Any tea left for me?', 'Joy: In the pantry, upstairs. Don’t take the third cup. | Mampi: Joy sneezed in it.'], ['And you call this working?', 'Joy: I’m also thinking. You can’t see it from outside.', {x: 1}]);
  reply('Your screen is blinking since I came. Go and see once.', ['Did you touch it?', 'Bikram: Nobody touches that desk.'], ['Later.', 'Bikram: It won’t stop by itself.']);
  reply('That ball in your app is nice. But why is it always looking at me?', ['It has no eyes.', 'Mampi: I know. Still.'], ['I’ll make it smaller.', 'Mampi: No, leave it. Now I’m used to it.']);
  reply('Lunch is at one. If you come late, only rice will be there.', ['Keep some fish for me.', 'Joy: I’ll try. Mampi counts the pieces.'], ['I like rice.', 'Mampi: Only rice? Nobody likes only rice.']);
  reply('Nobody. It started by itself.', ['What did it print?', 'Joy: One list. | Bikram: Test page.'], ['Good, I need a printout.', 'Bikram: Then go fast, before it stops.']);
  reply('Drunk man without feet?', ['Maybe it was dark.', 'Joy: Uncle had a torch. Everything else he could see.'], ['Did he see the face?', 'Joy: Hair was in front of it. | 1 | Joy: He held his breath. Then it also stopped.'], ['Joy, please.', 'Mampi: Thank you.']);
  reply('Next day the tap was back.', ['Who put it back?', 'Mampi: Some plumber. | .6 | Bikram: We don’t have a plumber.'], ['The thief brought it back?', 'Joy: See! You don’t believe it either.'], ['You’re all mad.', 'Mampi: Only Joy. We just sit near him.', {x: 1}]);
  reply('Just take it.', ['Okay, I’ll take it.', 'Bikram: You say that every day.'], ['And if I forget?', 'Bikram: Then leave it here. Don’t come back for it. Buy a new one, I’ll pay. | .6 | Joy: You’ll pay? You?'], ['It’s only a charger.', 'Bikram: Everybody said that.']);
  reply('Those who went, they don’t talk about it.', ['What happened to them?', 'Joy: One boy didn’t speak for a week. | Mampi: He had throat pain, Joy.'], ['Will you go?', 'Joy: Me? I have a mother at home.'], ['I’ll go. Tonight.', 'Bikram: No. | .8 | Bikram: You won’t.']);
  reply('Talk about something else.', ['For whom?', 'Mampi: For somebody new, maybe. | Joy: But nobody is new.'], ['Okay. Had lunch?', 'Bikram: Yes. Thank you.'], ['Bikram da, you’re sweating.', 'Bikram: It’s hot. | Mampi: It’s December.']);
  reply('Still. Keep yours charged.', ['Who told you this?', 'Bikram: One senior. His phone was always on. | .8 | Bikram: One day it wasn’t.'], ['Mine finishes by evening.', 'Mampi: We know. | .5 | Mampi: I mean, everybody’s does.']);
  reply('From outside I counted the lights on the second floor. One light is extra.', ['Maybe the store room?', 'Bikram: I counted the store room too.'], ['Count again, sir.', 'Bikram: I did. Then two were extra.']);
  reply('I never thought about that. Now I will.', [`What’s on the ${Eve.eve}?`, 'Joy: Nothing! Nothing is there, and still everybody comes.'], ['Then I’ll take leave.', 'Bikram: Take it. | .8 | Mampi: They’ll send the car to your house.']);
  reply('I said it’s the same handwriting.', ['I go home at six.', 'Bikram: I know. You sign out at six. Then you sign in again.'], ['At what time?', 'Mampi: Around three. | .5 | Joy: In the afternoon, right? | .5 | Mampi: No, Joy.', {k: '303'}], ['Somebody is copying me.', 'Bikram: Then that person is very good at it.']);
  reply('Good. You saw nothing.', ['Come for what?', 'Joy: That’s not written. Only a list of names. | Bikram: Joy. | Joy: Your name is not there! So… that’s good, right?'], ['Why did you put it back?', 'Joy: Bikram da’s name was on it. | 1.2 | Bikram: Many people are called Bikram.']);
  reply('I didn’t say anything!', ['You’re a very bad liar, Joy.', 'Joy: I know. They told me too.', {end: 1}], ['Who told you to keep quiet?', 'Mampi: We have work. Please.', {end: 1}]);
  reply('Go home today. Before it gets dark.', ['And tomorrow?', 'Bikram: Tomorrow you can come. Tomorrow it’s finished.', {end: 1}], ['Why are you not looking at me?', 'Bikram: Later I have to look at you.', {end: 1}]);
  reply('Go away from here. Please. I didn’t tell you anything.', ['Tell me what?', 'Mampi: See, I didn’t tell you.', {end: 1}], ['Then you also come.', 'Mampi: I can’t. They count us.', {end: 1}]);
  reply('He ate it.', ['Thanks, Joy.', 'Joy: A little is left. See.'], ['All of it?', 'Bikram: All of it.']);
  reply('You’re always hungry.', ['Is there anything to eat?', 'Mampi: Ask Joy. Everything goes to him.'], ['I already ate.', 'Joy: What did you eat? Tell properly.']);
  reply('Hey! You say. Who makes better tea, me or Mampi?', ['Mampi.', 'Mampi: Thank you. Finished, Joy.'], ['You, Joy.', 'Joy: See! | Mampi: I don’t even make tea.']);
  reply('You came. Had lunch?', ['Not yet.', 'Bikram: Then eat first. Work later.'], ['Yes.', 'Bikram: Good.']);
  reply('It was yours.', ['Give it back to Mampi.', 'Joy: Half is left. | Mampi: Keep it now.'], ['Yes, give.', 'Mampi: You too? | Joy: Come, I’ll get three more.']);
  reply('A small one. In the corner.', ['And my name?', 'Joy: Yours too. A little smaller.'], ['No, Joy.', 'Mampi: Thank you.']);
  reply('And who will water it?', ['I’ll do it.', 'Bikram: You forget your own charger.'], ['Joy will.', 'Joy: Me? I gave it. Now it’s his.']);
  reply('Now you say.', ['River.', 'Joy: Done! Bikram da will bring the rice.'], ['Hills.', 'Mampi: And who will climb? | Joy: If lunch is on top, I’ll climb.']);
  reply('It said stop. I didn’t stop.', ['Are you okay?', 'Mampi: My nose is paining. The app is fine.'], ['Why didn’t you stop?', 'Mampi: I thought it was talking to Joy.'], ['How was it?', 'Mampi: You hear everything. Even Bikram da’s watch.']);
  reply('Ma told the whole family I do computers. Now I have to fix everybody’s phone.', ['Same in my house.', 'Joy: Last week it was a fridge. What do I know about fridge?'], ['Take money for it.', 'Joy: From Ma? Then where will I eat?']);
  reply('Then it’s cancelled.', ['Best meeting ever.', 'Joy: See, everybody is happy now.'], ['What was it about?', 'Bikram: I also don’t remember.']);
  reply('It said turn around. I was going to Sir’s room.', ['So it was right.', 'Joy: Yes! It saved my life.'], ['Why Sir’s room?', 'Joy: He called me. So I went to the canteen.']);
  reply('The coffee upstairs is free. Drink it once, you’ll know why.', ['It’s not that bad.', 'Mampi: You put four sugars. I saw.'], ['I’ll just have tea.', 'Bikram: Correct.']);
  reply('Best hour of the week.', ['What did you do?', 'Joy: We were singing. Bikram da too. | Bikram: I was not.'], ['I lost all my work.', 'Mampi: Just save it. Every time the same thing.']);
  reply('I did the same steps.', ['I’ll come in a minute.', 'Pintu: Thank you bro. I’m not touching anything.'], ['Read what it says.', 'Pintu: I read it, bro. It says error.']);
  reply('No, alone it’s boring. I’ll wait for everyone.', ['I’ll come.', 'Pintu: Nice! See, one person is coming.'], ['Five minutes.', 'Pintu: Okay bro. I’m right here.']);
  reply('They were coming from the wall.', ['Big or small?', 'Joy: Small. Without shoes.'], ['The roof is leaking.', 'Mampi: Yes. Roof. Let’s say it’s the roof.']);
  reply('Don’t get up.', ['Delete the alarm.', 'Mampi: I deleted it last week too.'], ['And if she gets up?', 'Bikram: Then somebody knows she’s awake.']);
  reply('I told the last one too.', ['Which last one?', 'Bikram: Nobody. | .8 | Joy: Same desk as yours.'], ['Okay, I’ll turn my chair.', 'Bikram: Today. Don’t forget.']);
  reply('Then they asked me how tall you are.', ['Me? Why me?', 'Joy: One chair is extra this year. They said it has to fit.', {k: 'chair'}], ['What did you say?', 'Joy: I told them to ask you. | .6 | Joy: They said no need.']);
  reply('Come, let’s eat.', ['For whom?', 'Mampi: No name on it. Dark glasses. | Joy: Every year one pair comes.', {k: 'glasses'}], ['I’m not hungry.', 'Mampi: Come still.']);
  reply('Then run.', ['It’s scared of a phone?', 'Joy: Of the light, maybe. Nobody stood there and asked.'], ['Run where?', 'Bikram: Down. By the stairs, not the lift.']);
  reply('I mean… we get up early.', ['Four in the morning? All of you?', 'Mampi: Yoga. | Bikram: Yes. Yoga.', {k: 'four'}], ['Nobody told me.', 'Bikram: No. | 1 | Bikram: That’s true.']);
  reply('Hi! New jacket?', ['Tell what?', 'Mampi: That the printer is broken. | Bikram: It’s not broken. | Mampi: Thank you, Bikram da.'], ['You were talking about me.', 'Joy: No, no! | 1 | Joy: Only good things.'], ['No, it’s old.', 'Joy: They’ll give you a new one. | Mampi: Joy!']);
  reply('On this one somebody wrote “come back”. Not me.', ['That’s my charger.', 'Joy: I know. | .9 | Joy: Take it home today. Please.', {k: 'charger'}], ['Who wrote it?', 'Mampi: It looks like your handwriting.'], ['Take the sticker off.', 'Joy: I took it off twice.']);
  reply('What? After today when will I say it?', ['Why, what’s after today?', 'Joy: Holiday! It’s New Year. | .8 | Mampi: Yes. Holiday.'], ['I’m also happy, Joy.', 'Joy: Don’t say that. Now I feel worse.']);
  reply('In the office! The nicest one in the office!', ['How many did you have?', 'Mampi: Nobody. Go, we have work.', {end: 1}], ['Thank you, Joy.', 'Joy: Don’t thank me.', {end: 1}]);
  reply('Whichever comes first.', ['To where?', 'Bikram: Home. Anywhere.', {end: 1}], ['My work isn’t finished.', 'Bikram: Leave it. Tomorrow nobody will ask.', {end: 1}]);
  reply('Hi. Careful, the wire.', ['Whose wire is this?', 'Nobody knows. We all just jump over it.'], ['I saw it.', 'Yesterday also you saw it. Then you fell.']);
  reply('I’ve been drawing one button since morning. One.', ['What does it do?', 'It says okay. They want it more friendly.'], ['Show me.', 'No. You’ll say “nice” and go.']);
  reply('Yesterday your app told me to go left. There was a wall.', ['Which wall?', 'Second floor, near the washroom. It said there’s a door. | .5 | Bikram da says there was one, long back.'], ['I’ll fix it.', 'Last week also you said that.'], ['Did you go left?', 'No! I stood there and argued with it.']);
  reply('I don’t believe in all that. I just don’t use the washroom upstairs.', ['Why?', 'The tap. You close it, you come out, it’s running again.'], ['So you do believe it.', 'I believe in the washroom downstairs.']);
  reply('It’s a drunk man. Every night he walks up there, always at the same time. That’s all.', ['Which time?', 'Three past three. Very punctual for a drunk man.', {k: '303'}], ['Who told you that?', 'Everybody. All in the same words.']);
  reply('I counted everybody in the photo. Nobody is missing. Then who is the empty chair for?', ['For the photographer?', 'No, he’s standing. You can see him in the mirror.'], ['Was I in it?', 'No. They said you were sick that day. | 1 | You were not sick, were you?'], ['Maybe for nobody.', 'Then why did they clean only that one?']);
  reply('Somebody told you to ask me?', ['Nobody.', 'Then don’t ask anybody else either.', {end: 1}], ['So it’s true.', '… | 1 | I have to go to the washroom. Downstairs.', {end: 1}]);
  reply('Hi. Quick, this green or that green?', ['That’s the thing. It came from this number.', 'That’s what I also thought. I’ll take the other one.'], ['Both are same.', 'Go. Please go.']);
  reply('Hey. You want something, or you’re just roaming?', ['Just roaming.', 'Lucky. Take Joy with you.'], ['I need help.', 'If it’s the printer, no. Otherwise tell me.']);
  reply('Good you came. Tell me honestly, is this ugly?', ['A little.', 'Thank you. Everybody else says “nice”.'], ['No, it’s nice.', 'You didn’t even look.']);
  reply('Hey. Don’t touch the screen, I just cleaned it.', ['I won’t.', 'Joy also said that. See the samosa mark?'], ['With what?', 'Joy’s handkerchief. Don’t tell him.']);
  reply('They want the logo bigger. Again.', ['How big?', 'Now there’s no place for the page.'], ['Just tell them no.', 'You tell them. I’ll stand behind you.']);
  reply('I made that button round. Nobody noticed, but now everybody is pressing it.', ['So it’s working.', 'Yes. Don’t tell Joy, he’ll want everything round.'], ['I noticed.', 'No, you didn’t. But thank you.']);
  reply('See this font once. Good or not?', ['Good.', 'It took me two days. Say it again.'], ['It’s different from before?', 'I’ll act like I didn’t hear that.']);
  reply('Joy dropped tea on my keyboard. Third time this month.', ['Is it working?', 'Everything except the J.'], ['He should buy you a new one.', 'He did. Then he dropped tea on that too.']);
  reply('Your mother calls daily? Mine calls three times.', ['Once, at night.', 'Lucky. Mine asks every time what I ate.'], ['I should call her.', 'Then call. Don’t only say it.']);
  reply('I showed Pintu how to pick colours. Now his whole page is orange.', ['Let him be happy.', 'He is happy. My eyes are not.'], ['I like orange.', 'Don’t tell him. Please.']);
  reply('Yesterday I closed my eyes and used our app only by listening. One full hour.', ['How was it?', 'Four buttons were there, and all four said “button”. My mistake.'], ['We should all do that.', 'Monday. Everybody. Joy too.'], ['Can I write that in the project?', 'Write it. But not that I got angry with it.']);
  reply('Every year somebody came back at night for a charger. I made a list. Then I deleted it.', ['Why did you delete it?', 'I called the numbers. Nobody picks up.', {k: 'charger'}], ['Who was on it?', 'People from this floor. That’s all I’ll say.']);
  reply('They gave me the group photo to correct. “Don’t touch the dark glasses,” they said. “Only make the person smile.”', ['Who told you that?', 'It was a printed note. No name.'], ['Did you do it?', 'I tried. | .9 | Next day the smile was gone again.', {k: 'glasses'}], ['Which person?', 'Every year it’s a different one. Nobody could tell me the name.', {k: 'glasses'}]);
  reply(`In everybody’s calendar something is there on the ${Eve.day}, four in the morning. I can’t delete it.`, ['What is it called?', '“Annual programme.” Nothing else.', {k: 'four'}], ['It’s not in mine.', '… | .8 | No. In yours it won’t be.']);
  reply('When I’m late here, I walk with my phone on. Then it stays away. Don’t laugh.', ['What stays away?', 'What Joy talks about. I only heard it walking.', {k: 'phone'}], ['I’m not laughing.', 'Good. Then charge yours too.']);
  reply('Birthday. For your birthday.', ['My birthday is in June.', 'Then I’m early. | 1 | Better early.'], ['What did you write?', '“Thank you for everything.” | .8 | It’s a normal thing to write.']);
  reply('The mirror in the washroom upstairs is slow. You wave, and after some time it waves.', ['You’re tired, Mampi.', 'Yes. I also said that.'], ['Did you try again?', 'Second time it waved first.']);
  reply('To the… the new chairs.', ['Which chairs?', 'Nothing. Go, I’m busy.', {end: 1}], ['Thank you for saying no.', '… | .8 | It didn’t help.', {end: 1}]);
  reply('Go home. And if they want to take your photo, say no.', ['Why no photo?', 'Just say no. Please.', {end: 1}], ['They already asked me.', '… | 1 | And you said yes?', {end: 1}]);
  reply('Hm. Come.', ['Everything okay, Bikram da?', 'Hm. My back.'], ['Are you busy?', 'No. Sit.']);
  reply('Same desk, same chair. Four years now.', ['Who was at my desk before?', 'One person. | .8 | Good at work. Talked less than Joy.'], ['Don’t you get bored?', 'Bored is good. Bored people go home at six.']);
  reply('You left your screen on. Something is open there.', ['What is it?', 'I didn’t read. | .7 | Close the third one.'], ['I switched it off.', 'I know. I saw you switch it off.']);
  reply('Don’t forget your charger. People come back for it at night. Next day they’re not there.', ['Who came back?', 'The one before you. I told them too. Same words.'], ['You say this every day.', 'Yes.'], ['Then I’ll buy two.', 'Buy two.']);
  reply('Before you one person was sitting there. Nice person. Same jacket.', ['Where is that person now?', 'Second floor. In a photo.', {k: 'chair'}], ['Everybody has this jacket.', 'The same button was missing.'], ['What was the name?', 'At night I remember it. In the morning it’s gone.']);
  reply('See the photos upstairs. Every year one person is in dark glasses. Next year that person is not there.', ['Maybe they left the job.', 'Nobody gave a resignation.'], ['Who are they?', 'I know the names. I don’t say them here.']);
  reply('If your screen says “saved” and you didn’t save anything, don’t open it.', ['I already opened it.', '… | 1 | Then you know.'], ['Is it a virus?', 'Call it a virus. Only don’t open it.']);
  reply('Go home. Now. The gate is still open.', ['Are you serious?', 'Every year I say it. You’re the first one who asked.', {end: 1}], ['I have work.', 'They all had work.', {end: 1}], ['You also come.', 'My name is on the list. They’ll look for me.', {end: 1}]);
  reply('Morning.', ['Morning, Bikram da.', 'Hm. Tea?'], ['You look tired.', 'It’s the chair.']);
  reply('You came. Good.', ['Why, what happened?', 'Nothing. I only said good.'], ['I always come.', 'Yes. Always five minutes late.']);
  reply('Sit. You had tea?', ['Not yet.', 'Then go. Bring one for me too.'], ['Yes, just now.', 'Then sit quietly.']);
  reply('Hm? Ah, you. Tell me.', ['How are you?', 'Same. Thank you.'], ['Can you check something?', 'Print it and keep it here.']);
  reply('They gave me a new chair. The old one was also bad, but I knew it.', ['Take the old one back.', 'Joy is sitting on it.'], ['You’ll get used to it.', 'Last time that took four years.']);
  reply('Save your work. The current will go again.', ['How do you know?', 'Joy put on the kettle.'], ['It saves by itself.', 'Joy also said that. Ask him.']);
  reply('Tea is at half past four. Not before.', ['And if I come early?', 'Then wait.'], ['Can I also come?', 'Bring your own cup.']);
  reply('I print everything. On the screen I don’t see the mistakes.', ['So much paper!', 'I use both sides.'], ['Any mistakes in mine?', 'Eleven. It’s on your desk.']);
  reply('My daughter wants a phone. She’s sixteen. What do you say?', ['Give her.', 'Hm. She said that too.'], ['After the exams.', 'Hm. My wife also said that.']);
  reply('Your app said good morning to me. Nobody else did.', ['Good morning, Bikram da.', 'Hm. | .8 | The app says it better.'], ['What did you say back?', 'First I looked if anybody is there. Then I said good morning.']);
  reply('This pen is with me since my first day. Don’t take it.', ['Only for one minute.', 'Everybody says one minute.'], ['I won’t touch it.', 'Joy also said that.']);
  reply('In the office photo I always stand at the side. Don’t sit in the middle.', ['Why?', 'That person is in the photo only once.', {k: 'chair'}], ['They already told me to.', '… | 1 | Then be sick that day.']);
  reply('I went once. Four in the morning. I stood at the back. Since then I don’t sleep well.', ['What did you see?', 'Candles. People I know. | .8 | Then I looked only at my shoes.', {k: 'four'}], ['Will you go again?', 'They take attendance.']);
  reply('Every night I wake up at 3:03. Now I don’t even look at the clock.', ['What wakes you up?', 'Somebody walking upstairs. | .8 | My house has no upstairs.', {k: '303'}], ['Go to a doctor.', 'I went. He asked where I work. Then he asked nothing.']);
  reply('At night it walks here too. It goes past my desk. It stops at yours.', ['What does it do there?', 'It stands. | 1 | Like somebody who is reading.'], ['How long?', 'I didn’t wait to see. Now I leave at six.', {k: 'walk'}], ['Then we’ll change desks.', 'No.']);
  reply('More than last month.', ['Is that bad?', 'To the last one also they were very nice.'], ['People can be nice.', 'Yes. | .7 | When they need something.']);
  reply('Keep your phone on the desk, screen on. The one before you kept it in the drawer.', ['What happened?', 'The phone is still in the drawer.', {k: 'phone'}], ['The battery will finish.', 'Then charge it. Don’t sit here without it.']);
  reply('Don’t make me do it again.', ['Whose things were they?', 'Go home. Please.', {end: 1}], ['I’ll empty it myself.', 'Yes. Today. Take everything.', {end: 1}]);
  reply('Boss!', ['No class today?', 'Dipu: Class is there. We’re not.'], ['Don’t call me boss.', 'Dipu: Okay, boss.']);
  reply('Hi. You made that talking app, right?', ['Yes. You tried it?', 'Rana: Dipu tried. It said somebody is in front of him. | Dipu: Nobody was there.'], ['It’s for blind people.', 'Rana: I know. It’s good. My grandfather can’t see properly either.']);
  reply('Mine is 71. I’m the good one.', ['Go to class then.', 'Dipu: Then who will sit here?'], ['What if it stays below 75?', 'Rana: They call his father. | Dipu: My mother will come. That’s worse.']);
  reply('The bus was late again. Quarter to ten, they said.', ['Who drives it?', 'Rana: I never saw his face. | .6 | Dipu: I saw. He only looks straight.'], ['Then walk.', 'Rana: On that road? You walk. | Dipu: You walk and walk, and you’re back at the gate.']);
  reply('I said, who is Dipu?', ['Good friend.', 'Rana: Best friend.'], ['And what did Sir say?', 'Rana: Nothing. He wrote it down.']);
  reply('He also didn’t go. He sent a photo from his bed.', ['Show me the photo.', 'Dipu: I deleted it. | Rana: One more person was in it. | .5 | Dipu: I said I deleted it.'], ['I’ll go if you come.', 'Dipu: Tonight? | .9 | Dipu: Tonight I have fever.'], ['Cowards.', 'Rana: Yes. Living cowards.', {x: 1}]);
  reply('A drunk man has a shadow.', ['I’ll watch it.', 'Rana: Watch it. But not till the end.'], ['Why did you go there?', 'Rana: For views. | .6 | Dipu: Eleven views.'], ['You edited it.', 'Rana: I can’t even cut a video properly.']);
  reply('The guard is sleeping at that time.', ['Then who is it?', 'Dipu: Go and wave. If it waves back, run.'], ['You go there at night?', 'Rana: Only past it. Very fast.']);
  reply('Upstairs my battery went from sixty to zero. In one second.', ['Old battery.', 'Dipu: It’s a new phone. My father is still paying for it.'], ['And then?', 'Dipu: Then it was dark. Then I ran. | .5 | Rana: One shoe he left there.']);
  reply('You found one ID card anywhere? It’s not mine. I also didn’t lose it.', ['Whose is it?', 'Dipu: Mine! I gave it to him for one day.'], ['Where did you have it last?', 'Rana: Near the bikes. Or at lunch. Or near the fire. Somewhere there.']);
  reply('Come, we have to go.', ['Go where?', 'Rana: Practice. For… music.', {end: 1}], ['Dipu, look at me.', 'Dipu: Nice jacket. | .8 | Dipu: It’ll look good. I mean, it looks good.', {end: 1}]);
  reply('Don’t give. It’s never ten.', ['Okay, take.', 'Rana: Tomorrow I’ll return it. | Dipu: He won’t.'], ['What for?', 'Rana: Tea. And one samosa. And Dipu’s samosa.']);
  reply('I am normal.', ['What did you do?', 'Rana: Nothing. | Dipu: That’s the problem. The assignment was for today.'], ['I’m not a teacher.', 'Dipu: Then sit. You scared us.']);
  reply('Hey. You didn’t see us here.', ['Who is looking for you?', 'Dipu: Everybody who has a register.'], ['See whom?', 'Rana: Perfect.']);
  reply('Any sir.', ['No, nobody.', 'Dipu: Then five more minutes.'], ['He’s behind you.', 'Rana: RUN! | .6 | Dipu: Not funny.']);
  reply('Since morning.', ['And the attendance?', 'Dipu: One friend is saying “present” for me. | Rana: He’s saying it for me too.'], ['Which class is it?', 'Rana: Maths, I think. | Dipu: Physics. | Rana: See, that’s why we don’t go.']);
  reply('And I have no dialogue.', ['Can I be in it?', 'Rana: Yes! You’ll be the one who goes up first.'], ['What’s the story?', 'Rana: Two boys go to the second floor. | Dipu: I told him, make a love story.']);
  reply('Okay. Project is finished.', ['That’s the full project?', 'Rana: I’ll also make a graph.'], ['I counted twelve.', 'Dipu: Don’t tell him, he’ll start again.']);
  reply('Ask it to find your attendance.', ['It only finds places.', 'Dipu: Then find me one place where Sir can’t see.'], ['What did you lose?', 'Dipu: My notes. And one shoe.']);
  reply('It’s the same cook. He shaved.', ['How’s the food?', 'Rana: Same. Okay, then it’s the same cook.'], ['I also thought he’s new.', 'Rana: See!']);
  reply('I bought it. I didn’t open it.', ['Study together.', 'Rana: Yesterday we did. We watched two movies.'], ['Start today.', 'Dipu: From tomorrow, promise.']);
  reply('I thought you did.', ['Did anybody go?', 'Dipu: One senior. He even came back. | .6 | Rana: He doesn’t talk to us now.'], ['Then rub it out.', 'Rana: We did. Next day it was there again.']);
  reply('I blocked him. He’s still watching.', ['Who is it?', 'Rana: No name, no photo.'], ['Delete the video.', 'Rana: I pressed delete. It says it’s not my video.']);
  reply('His bike is still here.', ['Nobody came to take it?', 'Rana: Sometimes the horn blows by itself. | Dipu: That’s a cat. | Rana: Which cat blows a horn?', {k: 'charger'}], ['Which bike?', 'Dipu: The one with all the dust. Don’t touch it.'], ['You’re making it up.', 'Dipu: I wish.']);
  reply('Don’t do this.', ['I don’t see anybody.', 'Rana: Now nobody is there.'], ['Stop scaring him.', 'Rana: I’m not joking. I saw a hand.']);
  reply('The shop man said, for your campus one is already paid. Every year one.', ['Who pays?', 'Rana: He said somebody from the office.', {k: 'glasses'}], ['Did you buy one?', 'Dipu: I told him don’t. | .6 | Dipu: Whoever wears them here, next year he’s gone.', {k: 'glasses'}]);
  reply('With candles. And no phones.', ['Did you go?', 'Rana: Last year. Everybody has to go. | .6 | Dipu: And one less comes back.', {k: 'four'}], ['So early?', 'Dipu: Four sharp it starts. If you’re late, they come to your room.', {k: 'four'}]);
  reply('Only nine people sat.', ['Whose was the tenth?', 'Rana: I asked. Everybody was looking at their shoes.', {k: 'chair'}], ['Somebody was late.', 'Rana: No. The photographer said, “Next year it will be full.”']);
  reply('You have a bike? Take it and go. Today.', ['Why today?', 'Dipu: He talks too much. Come, Rana.', {end: 1}], ['I don’t have a bike.', 'Rana: Then ask somebody to drop you. Now, not in the evening.', {end: 1}]);
  reply('Boss! You’re alone today too?', ['Where is Rana?', 'He went to charge his camera. Long back.'], ['I came for some air.', 'Come, stand here. Here nobody asks anything.']);
  reply('Hi! Did you see any teacher on the way?', ['No.', 'Good. Then I’ll stay.'], ['Yes, he’s coming.', 'What?! | .6 | Don’t do this, my heart is weak.']);
  reply('Boss! You have two minutes?', ['Yes, tell me.', 'Nothing. I’m just bored.'], ['No, I’m busy.', 'Everybody is busy. Only I’m free.']);
  reply('Can you talk to Sir about my attendance? You know everybody.', ['What should I tell him?', 'Say I was there. At the back.'], ['Go to class, Dipu.', 'Now you’re talking like my mother.']);
  reply('My room is next to the washroom. Whole night people are banging the door.', ['Change the room.', 'The warden said next year. He said that last year too.'], ['Use earphones.', 'Rana took them. For his film.']);
  reply('How did you get this job? I’m asking seriously.', ['I applied everywhere.', 'How many places? | .5 | No, don’t tell me. I’ll get scared.'], ['Learn one thing properly.', 'Badminton I know properly.']);
  reply('Do you play badminton? Come in the evening.', ['I’ll come.', 'Done! Loser buys samosa.'], ['I can’t play.', 'I’ll teach you. First class is free, then one samosa each.']);
  reply('In the mess today there was dal. Yesterday also dal.', ['And tomorrow?', 'Tomorrow is special. Dal with one egg.'], ['Eat in the canteen.', 'With what money, boss?']);
  reply('I went up there only once, at 3:03. I didn’t see anything. I only heard breathing.', ['Where?', 'Next to my ear.', {k: '303'}], ['That was you.', 'I was not breathing.']);
  reply('Everybody says drunk man, drunk man. Which drunk man walks without any sound?', ['Then how do you know?', 'After that the floor is wet. Small feet.', {k: 'walk'}], ['Maybe in socks.', 'Boss, please. I have to sleep tonight.']);
  reply('Now I sleep with my phone light on. Rana laughs, but he also does it.', ['Does it help?', 'Till now nothing came. So yes.', {k: 'phone'}], ['Your battery will finish.', 'That’s why I have two chargers.']);
  reply('In our hostel there are six rooms. On my old card it says Room 7.', ['Printing mistake.', 'I also said that. Then I counted the doors.'], ['Did you ask the guard?', 'He told me to count again. In the daytime.']);
  reply('No. Don’t ask them either.', ['What do you know?', 'Only that you should go home today.', {end: 1}], ['You’re scared.', 'Yes. You should be too.', {end: 1}]);
  reply('Hi. Don’t look at the camera. Okay, now look.', ['Are you recording?', 'Always. Say something nice.'], ['Don’t film me.', 'Okay, okay. Only your shoes.']);
  reply('Hey. You have a power bank? My camera is at four percent.', ['No, sorry.', 'Nobody has. But everybody wants to be in the film.'], ['What are you filming?', 'One crow. It left.']);
  reply('Do you know video editing?', ['A little.', 'I know less than that. Come sit with me once.'], ['Ask Mampi.', 'I asked. She said my colours are hurting her eyes.']);
  reply('Our channel is growing. Yesterday two people subscribed.', ['Who?', 'My sister. And my sister’s other account.'], ['Nice!', 'You also do it. Then it’s three.']);
  reply('I asked Boss for an interview. He said no before I finished.', ['Ask the Assistant.', 'She said, “Sir already said no.”'], ['Take my interview.', 'Okay. First question. You have ten rupees?']);
  reply('I was walking and filming. Straight into the bush I went.', ['Are you hurt?', 'No, no. And the video is also good.'], ['I saw it on Xocial.', 'Everybody saw. It’s my best video.']);
  reply('Dipu says I should film birthdays. There is money in that.', ['He’s right.', 'But at a birthday nobody runs and screams. | .5 | Okay, some children do.'], ['What do you want to film?', 'Something after which people can’t sleep.']);
  reply('I left my camera on in the corridor all night. At 3:03 it recorded four minutes of black.', ['It was just dark.', 'No. In those four minutes you can hear me talking. I was in my room.', {k: '303'}], ['Show me.', 'I gave it to a friend to clean the sound. He returned it and didn’t say one word.']);
  reply('Stop my corridor video near the end. One door is open there. That door is always locked.', ['Which door?', 'The last one, second floor.'], ['Who opened it?', 'Somebody was walking in front of us. We only saw it at home.', {k: 'walk'}]);
  reply('The photographer told me, every year he has to keep one chair for somebody. The office tells him who.', ['And who is it?', 'Every year a new person. And only once.', {k: 'chair'}], ['And this year?', 'He didn’t say. He asked me if I know you.', {k: 'chair'}]);
  reply('Don’t tell Dipu, but I’m not going up there again. I’ll say headache.', ['I won’t tell.', 'Thanks.'], ['He also doesn’t want to go.', 'Really? | .6 | Then why are we going every time?']);
  reply('For memory. I mean, for the channel.', ['For memory?', 'I said channel.', {end: 1}], ['No photos.', 'Good. Don’t let anybody take one.', {end: 1}]);
  reply('Joy: He means hi.'.slice(5), ['Hi.', 'Pintu: Hey bro, everything fine? Did you eat? | Joy: He asked me too. Five times.'], ['I’m fine, Pintu.', 'Pintu: Okay good, tell me if any problem is there.']);
  reply('Then they said nobody should sit there.', ['So I’ll sit alone?', 'In the middle. | .8 | They said it’s the best place.', {k: 'chair'}], ['You come and sit.', 'I wanted to. | 1 | Really.'], ['I don’t like photos.', 'Then take leave that day. Say you have fever.']);
  reply('You came! Had tea?', ['Not yet.', 'Come, then. I was hoping somebody would ask.'], ['Just now?', 'Without telling me? Fine, okay.']);
  reply('Good you came. Net is working on your side?', ['Yes, working.', 'Then it’s only me. Every time only me.'], ['No, mine also stopped.', 'Okay good. Then it’s not my laptop.']);
  reply('Hi hi. You look tired. Bus was late again?', ['Forty minutes.', 'Mine too. I was standing the whole way.'], ['I came on time today.', 'You? On time? What happened?']);
  reply('Hey! One minute, let me save this. Okay, tell me.', ['Nothing. Just came to say hi.', 'Then sit. Everybody else comes to ask “is it done”.'], ['You’re busy?', 'No no. I was only looking at the screen.']);
  reply('My laptop has been hanging since morning. Any idea?', ['Restart it.', 'Three times I did.'], ['How many tabs are open?', '…Forty.']);
  reply('You heard? Tomorrow also the server will be down.', ['Who told you?', 'Officer sir told Rupa di. So it’s confirmed.'], ['Again?', 'Again. Save everything today.']);
  reply('Your salary came?', ['Not yet.', 'Okay. Then I’ll stop checking every hour.'], ['Yes, yesterday.', 'Yesterday! Then today’s tea is from you.']);
  reply('One bug is there since last month. I fix it here, it comes there.', ['Show me once.', 'After tea. Right now I’m angry with it.'], ['Did you restart the server?', '…No. | .5 | Don’t tell Mampi.']);
  reply('What are you doing on Sunday? We’re going for momo.', ['I’m free. I’ll come.', 'Done! Pintu is also coming. He asked three times.'], ['I have to go home.', 'Okay. Tell your Ma I said hi.']);
  reply('Tomorrow is Mampi’s birthday. What should I get for her?', ['A film she hasn’t seen.', 'There is no film like that.'], ['A cake.', 'Cake is good. Then we’ll also get.']);
  reply('On the stairs I looked at my watch. 3:03. But it was evening, not even six.', ['Battery is finished.', 'I also thought that. But Mampi’s watch was also showing 3:03.'], ['On which floor?', 'Second. It’s always second.']);
  reply('I never said yes to them. I only didn’t say no. They wrote it as yes.', ['Yes to what?', 'To come. At four, in the morning.', {k: 'four'}], ['You can still say no.', 'Then they’ll come and ask why. | .6 | I have a mother.']);
  reply('If I’m alone upstairs, I call Ma. Not even to talk. Just so the phone stays on.', ['Why?', 'Seniors told me to. I didn’t ask why.'], ['You’re scared?', 'You go alone once, then tell me.']);
  reply('Don’t make me lie. I’m very bad at it.', ['Then tell me the truth.', 'Go home before dark. That much I can say.', {end: 1}], ['Okay, leave it.', 'Thank you. Really.', {end: 1}]);
  reply('The… the new logo, I mean.', ['What was not your idea?', 'I have work. Sorry.', {end: 1}], ['There’s no new logo, Joy.', '… | .8 | Okay, I have to go.', {end: 1}]);
  reply('I told your app I’m hungry. It took me straight to the canteen.', ['Good, then it’s working.', 'Working? It’s my best friend now.'], ['Did it tell you about the stairs?', 'Yes, before I even saw them. Very nice.']);
  reply('I bought one extra charger for you. Keep it at home. Don’t ask me why.', ['Why?', 'I just told you, don’t ask.'], ['Thank you, Joy.', 'Don’t say thank you. Just take it home.', {k: 'charger'}], ['I’ll forget it again.', 'I know. | 1 | Everybody knows.']);
  reply('Last year one person was here who used to laugh just like you. Today only I remembered.', ['Where is that person now?', 'Transferred. | .8 | That’s what they told us.'], ['What was the name?', 'See? I should know that.'], ['You were friends?', 'Everybody was. Now nobody talks about it.']);
  reply('I got so happy, I stood up and clapped. Everybody looked at me.', ['What did he say?', 'He said, “Madam, first time nobody held my hand.” | .6 | I had to look the other way for one minute.'], ['Any problem he had?', 'It said “door” when his hand was already on it. He laughed. But please fix it.'], ['That’s why we’re making it.', 'I know. That’s why your files I send first.']);
  reply('Everybody asks me where’s the washroom. Nobody asks how are you.', ['How are you, Rupa?', 'Oh. | .8 | I’m good, thank you! See, now my day is made.'], ['Where’s the washroom?', 'Straight down the corridor. See? Everybody.']);
  reply('But you’re staff. Why did they make you a visitor card?', ['Who made it?', 'It came from the second floor, in an envelope.'], ['Then extend it.', 'I tried. After that date the computer is not taking your name.'], ['Can I see it?', 'It’s just a normal card. | 1 | Nice photo. But why are you in dark glasses?', {k: 'glasses'}]);
  reply(`Every ${Eve.month} one parcel comes from the spectacles shop. One dark glasses, no name.`, ['For whom?', `They don’t tell me. On the ${Eve.eve} somebody from upstairs takes it.`, {k: 'glasses'}], ['Can I open it?', 'No. | .7 | I opened it once. It looked your size.']);
  reply('Hi. Don’t sit that side, you’ll go inside the sofa.', ['Really?', 'My pen went, my earphone went. One man from Accounts needed two people to pull him.'], ['I’m fine standing.', 'I also said that. Four hours before.']);
  reply('I saw the seating plan for the photo. Everybody’s name is there. On the middle chair, only a height.', ['Whose height?', 'How do I know? | .8 | Can you stand up straight once?', {k: 'chair'}], ['Height, for a chair?', 'For who will sit in it. Or how tall the box… leave it.']);
  reply('Your app speaks slowly in here. I noticed. Thank you.', ['It hears how quiet the room is.', 'Better manners than all the students.'], ['It can be fully silent too.', 'You, I like. You can take three books.']);
  reply('Nothing. I was reading.', ['Did it work here once?', 'No. It never worked here, it never studied here. | .8 | It was only kept.', {k: 'walk'}], ['Why doesn’t it leave?', 'It can’t. | .8 | Every year it brings them somebody. And still nobody lets it go.', {k: 'walk'}]);
  reply('You keep yours on.', ['Why?', 'Because I’m telling you. Today keep it on.'], ['Even if it rings?', 'Specially if it rings.', {k: 'phone'}]);
  reply('One dog comes at twelve every day. For my roti.', ['What’s his name?', 'Tiger. He’s scared of cats.'], ['Dogs are allowed inside?', 'No. But you look at that face and tell him.']);
  reply('Before, everybody asked me the way. Now they ask your phone. I’m so bored.', ['It can’t open the gate.', 'Ha! That’s true. | .5 | For that they need me.'], ['You want to try it?', 'I tried. It told me, “You are at the gate.” I know that!'], ['You know more than my app.', 'Yes. The third slab is loose. Put that in your app.']);
  reply('Different person. But all walk like that.', ['Like what?', 'Fast. Like “I’ll just take it and come”.', {k: 'charger'}], ['And who comes out?', 'Before that they send me home.']);
  reply('Those paper codes on my floor are for blind people, right? I clean around them very carefully.', ['They get dirty?', 'Only the one at your door. Somebody steps on it every night.'], ['Thank you for that.', 'Somebody finds the way with it. How can I leave it dirty?'], ['You can take them out again.', 'They’re stuck. You’re the one who stuck them.']);
  reply('Every January I find one dark glasses near the platform. I keep it in the drawer.', ['How many are there?', 'I didn’t count. Now the drawer doesn’t close.', {k: 'glasses'}], ['Can I see?', 'No. | 1 | Please don’t touch those.']);
  reply('Nobody tells me whose birthday it was.', ['What flowers?', 'White ones. Like for a funeral. So many.'], ['You didn’t ask?', 'I asked once. They gave me three days’ leave.']);
  reply('Guests are coming on Monday. Can your app tell them good morning?', ['It can say hello, sir.', 'Hello is good. Can it say “centre of excellence” too?'], ['It tells them where the stairs are.', 'No need. They’ll take the lift.'], ['Should I also come, sir?', 'On Monday? | 1.2 | Assistant: On Monday he won’t be there, sir. | Boss: Yes. No need to come on Monday.']);
  reply('Today morning I myself had to ask.', ['Whom did you ask, sir?', 'My assistant. | Assistant: And I asked the app, sir.'], ['Then you’re also our user, sir!', 'Put my name in the app then. On top. Big.']);
  reply('Whole night, if possible.', ['Which meeting, sir?', 'Assistant: The four o’clock one. | Boss: He means nothing. Thank you.', {k: 'four'}], ['I’ll keep it on, sir.', 'Yes. | 1 | Everybody says that.', {k: 'phone'}]);
  reply('Almost nobody, sir.', ['Then who?', 'The sweeper. | Assistant: She comes at six, sir. | Boss: She comes early.', {k: 'walk'}], ['But I heard footsteps.', 'Old building. It makes sounds.']);
  reply(`There’s one file with your name. So thin! Last month it was this fat.`, ['Can I see it?', 'There’s only one page. “Services completed.” With today’s date.'], ['Why so thin?', 'Every week somebody takes out one page. Now almost nothing is left of you.']);
  reply('I signed twenty papers in the morning. One was maybe yours.', ['Mine was for a chair.', 'Oh. Then I think you got three days’ leave.'], ['What was written?', 'If I read everything, when will I sign?']);
  reply('Meet me after class. Both of you.', ['Both of us?', 'Yes, you and that… | 1 | Where did he go? He was just behind you.'], ['Sorry.', 'Okay. And your friend also should say sorry.']);
  reply('Somebody from the last bench always gives the right answer. In this class! I got scared.', ['Whose voice is it?', 'A boy’s. He was my student. Some years back.'], ['See now who it is.', 'No. Thank you.']);
  reply('Honestly, I don’t even know what club it is.', ['Say one line.', 'No. | .8 | No, no. They said never say it alone.', {k: 'four'}], ['Who teaches you?', 'They give one paper. After practice they take it back.'], ['Then don’t go.', 'Everybody is going. If I don’t go, they’ll notice.']);
  reply('Can your app do my assignment? No? Then what’s the use?', ['It’s for people who can’t see the way.', 'So for me also, before exams.'], ['It shows you the way.', 'I know the way to class. I just don’t want to go.']);
  reply('Cricket at five. The bat is some startup guy’s.', ['I know whose bat it is.', 'Then tell him, we also want to bat.'], ['Who wins?', 'Whoever owns the bat. When he’s out, it’s a no-ball.']);
  reply('If you sit till late, the chair in front of you moves a little. Like somebody sat down.', ['Then what do you do?', 'I say excuse me and I go home.', {k: 'walk'}], ['The floor is not straight, that’s all.', 'Okay. You sit here till ten, then tell me.']);
  reply('Your app showed me one more staircase. Six years I’m working here!', ['You never saw it?', 'I thought it’s a store room.'], ['Did it help you?', 'Yes. Now I can go for tea without passing my sir’s room.']);
  reply('I pressed “reply all” by mistake. Now the whole institute knows my leave reason.', ['I also got it.', 'You read it? | .6 | It’s better now, thank you. Don’t eat outside.'], ['What was the reason?', 'Loose motion. Now you also know.']);
  reply('Nobody asked mine.', ['Yes, for the sports day.', '… | .9 | Sports day is in March.'], ['Why my shoe size?', 'And your height. Leave it. Don’t say I told you.']);
  reply('One year they told me to sit in the middle chair. That day I had fever. Thank God for that fever.', ['Who sat there then?', 'A new boy. He’s there in the photo, in the middle. | 1 | Dark glasses.', {k: 'glasses'}], ['You’re lucky.', 'Yes. But at night I don’t sleep properly.']);
  reply('They’re collecting money for flowers. I gave fifty. Nobody is telling who died.', ['Somebody died?', 'No, no! | .8 | Not yet… I mean, no.'], ['I’ll also give fifty.', 'No, no. From you we can’t take. | 1 | I mean, it’s enough already.']);
  reply('We have a class at two. Or it got cancelled. Nobody told me.', ['Check the group.', 'It’s muted. 340 messages are there.'], ['Cancelled means go home.', 'See, you understand me.']);
  reply('I came down for something. Now I forgot what.', ['Go back up, you’ll remember.', 'I went. There I remembered I’m hungry.'], ['Class?', 'No, no. I’d remember if it was that.']);
  reply('Are the samosas finished?', ['Finished, I think.', 'Then this whole day is waste.'], ['Still there. Run!', 'Hold my bag!']);
  reply('I finished the assignment. Last week’s one.', ['And this week’s?', 'Next week. I have a system.'], ['Can I see?', 'Why, you also didn’t do it?']);
  reply('They told me come to first floor. Which building, nobody said.', ['Use my app.', 'It’s asking me, “Where do you want to go?” I also want to know.'], ['Try Academic first.', 'I went. They said try Admin.']);
  reply('I was making a Xiktok of a squirrel. It took my biscuit and ran.', ['Did you get it on video?', 'No! My front camera was on. It’s only my face.'], ['Good for the squirrel.', 'It was my last one, bro.']);
  reply('That road looks so short on the map. I’m still walking.', ['Where are you going?', 'To the end. Then I’ll come back. If there’s an end.'], ['Take the bus.', 'Now you’re telling me.']);
  reply('My cousin stays in the hostel. He says somebody walks round here every night, alone.', ['Who is it?', 'He looked from the window once. That person looked back.', {k: 'walk'}], ['Must be the guard.', 'The guard was standing next to my cousin.']);
  reply('My timetable says a class at 3:03. At night. Everybody else’s is normal.', ['Printing mistake.', 'I printed it again. Now room is also there. Second floor.', {k: '303'}], ['Don’t go.', 'Who’s going? I don’t go for the ten o’clock one.']);
  reply('One senior came in dark glasses on his last day. After that he never picked up his phone.', ['Did you call him?', 'Many times. It rings. From inside the Admin building.', {k: 'glasses'}], ['Maybe a new number.', 'I hope so.']);
  reply('Seniors tell everybody this on the first day.', ['Why the torch?', 'They said it doesn’t like the light. What “it” is, nobody said.', {k: 'phone'}], ['And if the battery is low?', 'Then don’t go up. Simple.']);
  reply(`One guy is asking everybody for a white shirt, for the night of the ${Eve.eve}. He won’t say why.`, ['What’s the plan that night?', 'Something at four. He said “you’re not on the list, be happy”.', {k: 'four'}], ['Did you give it?', 'I told him it’s in the wash.']);
  reply('We practised for the group photo. They said, “Leave the middle chair empty.”', ['For whom?', 'Sir said, “He’ll come when we call him.”', {k: 'chair'}], ['Who is “they”?', 'The office people. They measured too.']);
  reply('A senior told me, if you forgot your charger, let it be. Don’t go back at night.', ['It’s only a charger.', 'I also said that. He said, “Everybody says that.”', {k: 'charger'}], ['Good senior.', 'Yes. He even bought me a new one.']);
  reply('When current goes upstairs, everybody quickly puts the phone torch on. Even the teachers.', ['Because it’s dark.', 'It went in the daytime once. Everybody still did it.', {k: 'phone'}], ['You too?', 'First, bro. I was first.']);
  reply('Saha sir can hear a chips packet from there. Don’t even try.', ['I have only biscuits.', 'Cream or normal? …No, no. He’ll hear.'], ['Is he that strict?', 'He heard my stomach yesterday. He said “shh”.']);
  reply('I’m not sleeping. I’m revising with my eyes closed.', ['You were snoring.', 'That was the difficult chapter.'], ['Which chapter?', 'The one with the pillow.']);
  reply('You understand pointers? No? Good, sit. Now we are two.', ['I do, a little.', 'Then sit on that side, please.'], ['It points to something.', 'Yes. To my supplementary exam.']);
  reply('I came for the silence. Now I can hear all my worries.', ['Play some music.', 'I did. Now my worries have background music.'], ['Take a break.', 'I started ten minutes back.']);
  reply('Whoever wrote this book hates students.', ['Which book is it?', '“C Programming Made Easy”.'], ['Watch a video.', 'Six hours, bro. And that uncle also hates students.']);
  reply('The fan keeps turning my page. It’s finishing before me.', ['Then let the fan write the exam.', 'It’ll get more than me.'], ['Put something on it.', 'I put my head on it. I slept.']);
  reply('I underlined the whole book. Now I don’t know what is important.', ['Use one more colour.', 'Four colours are there already. It looks like Holi.'], ['Then all of it is.', 'Don’t say that.']);
  reply('Somebody wrote “4 AM” inside the cover. In every book on this shelf.', ['Some student, for a joke.', 'Look at the ink. Some are from before I was born.', {k: 'four'}], ['What’s at four?', 'Ask the office people. See how they stop smiling.']);
  reply('This book is one year late. The boy who took it never came back.', ['Who took it?', 'On the card it says “Startup Room”.', {k: 'glasses'}], ['Then how is it here?', 'That’s what Saha sir also asked.']);
  reply('There’s a good charger in the lost and found. Nobody wants to touch it.', ['I’ll take it.', 'No! One boy borrowed it for ten minutes. He got calls all night.', {k: 'charger'}], ['Whose is it?', 'Somebody who came back for it.']);
  reply('Page 303 is missing in this book. In that one too. I checked eleven.', ['What’s on that page?', 'In the index it says, “What not to do”.', {k: '303'}], ['You checked eleven books?', 'See how much I don’t want to study.']);
  reply('Somebody drew dark glasses on one face in each yearbook. Always the one in the middle.', ['Students do that.', 'I tried to rub it. It’s printed.', {k: 'glasses'}], ['Who are they?', 'Their names are cut. All of them.']);
  reply('Somebody returned a book in my name today. I didn’t return anything.', ['Which book?', '“How to Leave Early”. I never took that one.'], ['Ask Saha sir.', 'He said, “You came at night, right?”']);
  reply('Visitors only on Sunday. With your father’s signature.', ['I’m not a student.', 'Then why do you want to go inside a hostel?'], ['Can I sign it myself?', 'Many boys’ fathers have the same handwriting, I saw.']);
  reply('Last week one boy said he’s the plumber. He had a guitar.', ['Did you let him in?', 'I said, “First fix my tap.” He fixed it! Then I let him in.'], ['I’m the electrician.', 'Then fix that bulb and go.']);
  reply('Everybody forgets the card “today only”. Every day.', ['I really forgot today.', 'See? It’s today.'], ['It’s in my room.', 'And how did you come out of your room?']);
  reply('Even the milk man shows his card.', ['The milk man has a card?', 'I made it for him. With photo.'], ['What about the dog?', 'Dog is staff.']);
  reply('I don’t make the rules. But I like them.', ['Which one do you like most?', '“No.”'], ['Who makes them?', 'The office. At night they make some more.']);
  reply('Then see the hostel from here. Nice, right?', ['Very nice.', 'Okay. Now you saw it. Bye.'], ['Which window is always lit?', 'The last one. I don’t have a key for that room.']);
  reply('The room at the end? There’s no room at the end.', ['I didn’t ask about any room.', '…Good. Then don’t ask.'], ['Then what is that door?', 'That is a wall. With a handle.', {k: 'ritual'}]);
  reply('One night every year they all go out at half past three. I have to write “gone for a walk”.', ['Where do they go?', 'Behind the Admin building. In white clothes. I don’t follow.', {k: 'ritual'}], ['All of them?', 'All. In the morning nobody talks about it.']);
  reply('The last one was crying to go out.', ['What happened to him?', 'They came from the office and took him. Very politely.'], ['Then I’ll go.', 'Good. Go when your legs are still yours.']);
  reply('I know every car from its sound. That one needs a mechanic.', ['Which car is that?', 'Boss’s. Don’t tell him I said.'], ['And the bus?', 'The bus needs a holiday.']);
  reply('Bus comes before ten and goes at six. Don’t ask me at five, everybody asks me at five.', ['When does the bus go?', 'Six! Six!'], ['And after six?', 'After six you have your two legs.']);
  reply('Twelve years on this gate. No oil also they gave me.', ['I’ll bring some oil.', 'Really? You’re a good boy. That’s why I worry.'], ['Twelve years, same gate?', 'They painted it twice.']);
  reply('The boys’ ball comes over the wall every day. I’ll keep one, for my son.', ['How many came?', 'Eleven. I’m opening a shop.'], ['Give it back.', 'I give, I give. Next day again it’s here.']);
  reply('Every year somebody comes back at night for a charger.', ['Who came last year?', 'Same room as you. He gave me one packet of biscuits and went in.', {k: 'charger'}], ['Where do they go?', 'I just look after the gate. Don’t ask me more.']);
  reply('We don’t have any bell here.', ['Then what is it?', 'Three times it rings. After the third one, don’t be inside.', {k: '303'}], ['Somebody’s phone.', 'I also said that, first year.']);
  reply('One night every year they tell me, look at the road, don’t look inside. So I look at the road.', ['What do you hear?', 'Singing. And once somebody shouting “my charger is not even here”.', {k: 'four'}], ['Who tells you?', 'From the second floor.']);
  reply('For the photo they take out ten chairs. Nine come back the same day.', ['And the tenth?', 'Next morning. Washed.', {k: 'chair'}], ['Somebody forgot one.', 'Every year?']);
  reply('My torch goes off in there. The phone light doesn’t. So I take the phone.', ['Change the battery.', 'New battery, new torch. Same thing.', {k: 'phone'}], ['Why the phone?', 'I think it doesn’t like being seen.']);
  reply('I know everybody from their shoes. Yours needs a wash.', ['Whose shoes are cleanest?', 'Mampi’s. And the ones that come at night, those have no shoes.'], ['I’ll wash them.', 'You said that last month too.']);
  reply('Everybody says keep the campus clean. Nobody uses the dustbin.', ['I use it.', 'I know. Your chips packet always falls outside.'], ['Put up a board.', 'They threw something on the board too.']);
  reply('Chewing gum under the chair. Big, educated people.', ['Not me.', 'Your chair.'], ['Whose chair?', 'Second floor. I won’t take the name. Tie he wears.']);
  reply('This broom is older than your lift. And it never stops working.', ['Not even updates?', 'I changed the stick once.'], ['We should hire the broom.', 'First give it a salary. Then me.']);
  reply('After dark I don’t mop. I clean, I look back, again there are footprints.', ['Whose?', 'Small ones. Ladies’ feet. She walks where I just cleaned.', {k: 'walk'}], ['I’ll come with you.', 'You stay home at night. That’s all I want.']);
  reply('There are ten chairs in the store. Nine have dust. One is always clean.', ['Maybe somebody sits there.', 'It’s locked. I have the key.', {k: 'chair'}], ['Who cleans it?', 'Not me.']);
  reply('That morning they tell me come late, come at ten. I still come at six. Who will clean it?', ['Clean what?', 'Flowers, ash, candle wax. And once, a shoe.', {k: 'four'}], ['Did you see anybody?', 'All the big people, washing their hands.']);
  reply('Library is right side, lift is left side. If the lift is not working, stairs.', ['Is the lift working today?', 'Today it’s in a good mood.'], ['And the Startup Room?', 'You’re coming from there, right?']);
  reply('Seven umbrellas in lost and found. When it rains, suddenly everybody remembers.', ['One is mine.', 'Which one? …Everybody says the black one.'], ['Give me any one.', 'Sign here. Everybody signs “black umbrella”.']);
  reply('Academic Building? Go where the noise is coming from.', ['I can’t hear anything.', 'Then it’s exam time. Go straight and left.'], ['And the Library?', 'Go where nobody is going.']);
  reply('I say “please wait” so many times, yesterday I said it to my pressure cooker.', ['Did it wait?', 'No. Dal is on the ceiling now.'], ['You need a holiday.', 'Please wait, I’ll ask sir.']);
  reply('A man asked me where Reception is. I sit right under the board.', ['What did you tell him?', '“Please wait, I’ll find out.”'], ['My app would tell him.', 'He was holding your app.']);
  reply('The photographer called about the group photo. Nine people, ten chairs. Same as every year.', ['Who sits on the tenth?', 'I asked once. They said, “He doesn’t know yet.”', {k: 'chair'}], ['I’ll stand at the back.', 'They’ll not let you stand.']);
  reply('I asked why. They said, “morning walk”.', ['In the dark?', 'With flowers and one long rope. Very nice walk.', {k: 'four'}], ['Did you give the key?', 'Boss signed. What can I do?']);
  reply('One night I stayed late. At 3:03 this phone rang. Somebody said, “Rupa, go home.” I ran.', ['Who was it?', 'A boy’s voice. From the photo wall, I think. He used to sit in your room.', {k: '303'}], ['Good that he told you.', 'Yes. I’m giving it to you too.']);
  reply('They told me five minutes. That was before lunch.', ['Which day’s lunch?', 'Now I’m also not sure.'], ['Go and ask again.', 'I asked. They said five minutes.']);
  reply('My token is 41. Now it’s 12. And I’m the only one here!', ['Take a new token.', 'I took. Now I have 41 and 42.'], ['Who was number 12?', 'Also me. I went to the washroom and it went back.']);
  reply('That plant is plastic. It took me three hours to notice.', ['I gave it water last week.', 'So that’s why the floor was wet!'], ['How did you find out?', 'I was telling it my problems. It didn’t even nod.']);
  reply('If anybody is going to the first floor pantry, there’s coffee. I’m just saying.', ['I may go.', 'I may also be very thankful.'], ['Go yourself.', 'And if they call me? After four hours?']);
  reply('They only want a “small signature”, they say. Read it first. Please read it.', ['What’s written there?', '“I came on my own.” That’s all. Nine pages, and only that is in small letters.'], ['I never sign without reading.', 'Then you’re the first one.']);
  reply('If anybody gives you flowers this week, say you have allergy. Don’t take them.', ['Why flowers?', 'Last year he told his mother on the phone, “They gave me flowers today.” Next day no phone.', {k: 'four'}], ['Nobody gives me flowers.', 'This week they will.']);
  reply('I asked four people about last year. All four smiled and offered me tea.', ['Did you take the tea?', 'No. All four were watching the cup.'], ['They’re nice people.', 'Too nice. Same smile, all four.']);
  reply('Charge your phone now. Don’t keep it for the night.', ['It’s at eighty.', 'Make it hundred. And keep the light on, whatever happens.', {k: 'phone'}], ['Why at night?', 'Because you’ll come back. They’re all sure of it.']);
  reply('People fold the pages like it’s their own book. My whole day goes in unfolding.', ['I use a bookmark.', 'What bookmark? Not a samosa, I hope.'], ['Sorry, that was me.', 'I know. Page 41. I know your fold.']);
  reply('I know who comes to read and who comes for the fan.', ['And me?', 'You? For the charging point.'], ['The fan is good.', 'It’s from 1998. Say thank you to it.']);
  reply('There’s one good chair here. This one. No.', ['I didn’t ask anything.', 'You were looking at it.'], ['Only for five minutes, sir?', 'One professor sat for five minutes in 2009. He’s retired from this chair.']);
  reply('Somebody kept a samosa inside “Computer Networks”. As a bookmark!', ['Which page?', 'Packet loss.'], ['Fresh?', 'What kind of question is that? …Yes.']);
  reply('Thirty years I’m saying “silence please”. At home nobody listens to me.', ['Try whispering at home.', 'I tried. They thought I’m sick.'], ['Here everybody listens.', 'That’s why I don’t go home early.']);
  reply('If you can’t find a book, somebody hid it before exams. Look behind the dictionaries.', ['Who hides them?', 'The toppers. Nobody else knows where the dictionaries are.'], ['Clever.', 'Clever ones hide it in my drawer. Then I read it.']);
  reply('The lights go off by themselves. Then I sit alone.', ['Aren’t you scared?', 'Books don’t bite. The rest, I don’t look at.'], ['Call the electrician.', 'He came once at night. Now he only comes in the morning.']);
  reply('Somebody is reading in the last row. I don’t disturb.', ['I don’t see anybody.', 'Then don’t go near. She doesn’t like the light.', {k: 'walk'}], ['Who is it?', 'No library card. I didn’t ask.']);
  reply('Go home by the main road. Not from the platform side.', ['What’s on that side?', 'These days, flowers. You don’t have to see them.', {k: 'ritual'}], ['It’s shorter.', 'Yes. Too short.']);
  reply(`Every ${Eve.month} the office takes one old yearbook. To see how the photo was arranged.`, ['Can I see it?', 'It comes back in January. With one more page missing.', {k: 'chair'}], ['How was it arranged?', 'Nine sitting happy. One sitting straight.']);
  reply('Behind the last shelf there’s a charger in the plug. No phone on it. Every morning it’s warm.', ['Pull it out.', 'I do, every evening.', {k: 'charger'}], ['Whose is it?', 'He used to study there at night. Good boy. Sat late.']);
  reply('Keep it on the table. Not this table.', ['Which table?', 'That one. No, that’s also mine. Keep it on the chair.'], ['Can you take it?', 'If I take it, I have to sign it.']);
  reply('This one needs a stamp. The person with the stamp is on leave.', ['When is he back?', 'He’s applying for more leave. The form needs a stamp.'], ['Can’t you do it?', 'I only have the ink pad.']);
  reply('Your file is moving. It went from this table to that table.', ['When will it be done?', 'Slowly it’s going. By Holi it’ll reach the window.'], ['I can carry it.', 'No, no! Then what will the peon do?']);
  reply('Three photocopies, please. And one photocopy of the photocopy.', ['The machine is broken.', 'Then give me three photocopies of that notice.'], ['What for?', 'One to file, one to lose, one to give when we lose it.']);
  reply('Now we’re fully digital. I print every email and keep it in the file.', ['Why not only email?', 'And if the current goes?'], ['I’ll send it on Xhatsapp.', 'Good. That also I’ll print.']);
  reply('One chair they ordered. With straps. I asked why straps. They said, “For the photo.”', ['Straps for a photo?', '“So that he sits straight,” they said. I passed it. What could I do?', {k: 'chair'}], ['Did you ask more?', 'I have two years to pension.']);
  reply('Every year one staff charger comes back to store. In the form, reason is empty.', ['Who returns it?', 'The assistant. In a plastic bag.', {k: 'charger'}], ['And the staff?', 'That’s a different form.']);
  reply('See this bill. “Dark glasses, one piece.” Under stationery! Every year I pass it.', ['Who wears them?', 'Every year a different size of head.', {k: 'glasses'}], ['Don’t pass it.', 'One year I didn’t. My increment also didn’t pass.']);
  reply('After class, please.', ['When is it over?', 'Ask them. They finish before me.'], ['Only one minute, sir.', 'One minute of theirs is ten minutes of mine.']);
  reply('Thirty students and only one pen. It goes round the class.', ['Tell them to bring pens.', 'I did. Nobody could write it down.'], ['Take mine.', 'Say goodbye to it.']);
  reply('Yesterday they all said “yes sir, understood”. Today I asked. Silence.', ['Maybe they forgot.', 'In one night? What do they eat?'], ['Ask Dipu.', 'I asked. He said he was absent. He was sitting there!']);
  reply('I asked them what is a loop. They said, “Sir, repeat the question.”', ['That’s a good answer, sir.', '…Wait. Who said that? Full marks!'], ['Maybe it was too loud.', 'I asked five times. Now they’re in the loop.']);
  reply('Every morning somebody writes 3:03 on my board. If it’s your friends, tell them to stop.', ['It’s not us, sir.', 'I know. The room is locked. I only want it to be you.', {k: '303'}], ['Rub it off.', 'I rub. It comes from behind.']);
  reply('They told me keep one seat empty this week. For whom, nobody is telling.', ['Which seat?', 'The one with your height. I mean, that one.', {k: 'chair'}], ['Maybe a new student.', 'In the last week of the year?']);
  reply(`No class on the ${Eve.day}. Half the staff will be sleeping. Don’t ask me why.`, ['New Year party?', 'Party? At four in the morning, with no music?', {k: 'four'}], ['And you, sir?', 'I’ll be sick. I already wrote the application.']);
  reply('I walk here every day. Doctor told me. That side I don’t go.', ['Why not that side?', 'That side somebody walks with me. Same speed.'], ['How many rounds?', 'Four. He said ten. He’s a young doctor.']);
  reply('I don’t need that phone. I know the way.', ['It’s for blind people.', 'Then it’s good. My husband would have liked it.'], ['It counts steps too.', 'My knees are counting.']);
  reply('See those trees. No bird sits there. Not even a crow.', ['Since when?', 'Since they made the platform. Birds have more sense than us.', {k: 'ritual'}], ['Maybe there’s a cat.', 'Every day I wish it’s a cat.']);
  reply('My sister was working in that building. Her photo is still there, upstairs.', ['Where is she now?', 'They sent me her bag and her charger. And a very nice letter.', {k: 'charger'}], ['She must be happy there.', 'In that photo? Look at it properly.']);
  reply('Some mornings one person stands at that gate in dark glasses. I say hello, no answer.', ['Maybe they didn’t hear.', 'They turn the face. Only the feet don’t move.', {k: 'glasses'}], ['Who is it?', 'Every year somebody younger.']);
  reply('I saw your report. Very nice graphs. I didn’t read it.', ['You should read it, sir.', 'I read the last line. “Work completed.” Very good line.'], ['Thank you, sir.', 'Next one, put more colours.']);
  reply('Every morning this laptop asks for the password. Every morning I call IT. That’s you, right?', ['I’m from the app, sir.', 'Same thing. Computer is computer.'], ['Did you write it down?', 'Yes, inside the laptop.']);
  reply('Don’t touch that pen. It’s for signing only one paper.', ['Which paper, sir?', 'It comes once a year. They spelled your name right, didn’t they?'], ['I need a pen.', 'Take the blue one. Blue is for normal things.']);
  reply('Let him wait. We should look busy.', ['Who’s waiting?', 'Assistant: The lady from the newspaper, sir. | Boss: Then I’m not here.'], ['Are you busy, sir?', 'Very. See, two phones.']);
  reply('I said I don’t know. Go and look for it yourself. At night, maybe.', ['Why at night?', 'It’s more… quiet. You’ll find it fast.', {k: 'charger'}], ['I’ll buy a new one.', 'No! …No. Why waste money?']);
  reply('Since I joined.', ['Why does it stop at 3:03?', 'Assistant: He didn’t ask about 3:03, sir. | Boss: He just did.', {k: '303'}], ['When did you join, sir?', 'That day also it was stopped.']);
  reply('Nothing much, just finishing some translation work. A little busy today.', ['What are you translating?', 'One circular. In English it’s two lines, in Hindi one full page.'], ['Okay, carry on.', 'Come at tea time.']);
  reply('Yesterday evening I was upstairs for two minutes… felt like someone clapped from the back. Nobody was there.', ['At least somebody liked it.', 'Haha! One person only claps like that… very slowly.', {k: 'walk'}], ['Don’t sing upstairs.', 'Now I sing only in the bathroom.']);
  reply('One strange comment came on my video at 3 in the morning. Just wrote “nice voice” and no name.', ['Some fan.', 'At 3:03 exactly. And that video was private.', {k: '303'}], ['Delete it.', 'I did. In the morning again it was there.']);
  reply('Don’t sit late today, okay? Finish and go home before dark.', ['Why is everybody saying that?', 'Because we like you. That’s why.'], ['I have some work left.', 'Work will stay. You go.']);
  reply('Hello. Is it lunch time already?', ['Not yet.', 'Then why am I so hungry?'], ['Almost.', 'Almost is enough for me.']);
  reply('Hey, you dropped a ten-rupee note. No wait, it’s mine.', ['No, it’s mine!', 'Then what’s the number on it?'], ['Keep it.', 'Big man now.']);
  reply('Hi. If Sir asks, you didn’t see me.', ['Which sir?', 'Any sir.'], ['I saw everything.', 'Okay, one samosa. Final.']);
  reply('The talking phone! Come, come.', ['It says hello to you.', 'Hello, hello! …It heard me?'], ['How are you?', 'Standing. Same as yesterday.']);
  reply('Hello. Did you eat?', ['Yes, aunty.', 'What did you eat? Maggi is not food.'], ['Not yet.', 'Go, go. Work will not run away.']);
  reply('Hello. If it’s about the Wi-Fi, I also don’t have it.', ['It’s about something else.', 'Then ask. You’re my favourite today.'], ['Then who has it?', 'Some people say second floor. I never saw proof.']);
  reply('Oh, the phone boy. Keep it low, please.', ['It’s on vibration.', 'That also I can hear.'], ['Sorry, sir.', 'Don’t say sorry so loudly.']);
  reply('Second door. If it’s the washroom, then third door.', ['I didn’t ask yet.', 'Everybody asks only that.'], ['Third, thanks.', 'Knock first. The lock is only for show.']);
  reply('Wi-Fi password? They change it every Monday and tell us on Friday.', ['Today is not Friday.', 'Then use your own data, like me.'], ['What’s the old one?', '“password123”. The new one is “password124”.']);
  reply('Startup Centre is downstairs, left side.', ['I work there.', 'Oh! Then why are you up here?'], ['Thank you.', 'If you see two wires on the floor, you reached.']);
  reply('Is it one already? I can smell somebody’s lunch.', ['Ten more minutes.', 'Ten minutes is long when it’s ilish.'], ['That’s from the pantry.', 'Then I have work in the pantry.']);
  reply('Meeting was at ten. I’m the only one who came. I also took the minutes.', ['What was decided?', 'Next meeting. Same time.'], ['Anybody said sorry?', 'They all wrote “joining in 2 mins”.']);
  reply('The lift is coming. It’s coming since ten minutes.', ['Take the stairs.', 'Now? After waiting so much?'], ['Where is it now?', 'On two. Always on two.', {k: 'walk'}]);
  reply('Somebody heated shutki in the pantry. The whole floor is searching for that person.', ['It smells good.', 'So it was you!'], ['Open the window.', 'We opened. Now the campus is also searching.']);
  reply('There was cake on the second floor. Was.', ['Whose birthday?', 'Nobody’s. They said, “for a farewell”. Whose, they didn’t say.'], ['You ate it all?', 'Only four pieces. And one for the road.']);
  reply('If you carry a file and walk fast, nobody gives you work. Try it.', ['What’s in the file?', 'Newspaper. And one more file.'], ['How long have you done this?', 'I got promoted twice.']);
  reply('AC is too cold inside, outside too hot. So I stand in the door.', ['Put it at 25.', 'One sir puts 18, one sir puts 28. They fight with the remote.'], ['You’re letting the air out.', 'Good. Let the garden also enjoy.']);
  reply('I put an alarm for quarter past three at night. Only for one night. We all did.', ['What for?', '…Cricket match. In Australia. Yes.', {k: 'four'}], ['All of you?', 'You didn’t get the message? …Good, good. Leave it.']);
  reply('I stayed late once. The clock showed 3:03. I worked one more hour. Still 3:03.', ['Battery finished.', 'My watch too. And the phone.', {k: '303'}], ['How did you get home?', 'I ran. Outside it was already morning.']);
  reply('Charge your phone. Below twenty percent don’t stay in this building.', ['Why twenty?', 'When mine reached nineteen, the corridor light went off. Only behind me.', {k: 'phone'}], ['It’s only a battery.', 'Yes, yes. Keep it full.']);
  reply('Last night I was alone in the corridor. I sneezed. Somebody said “bless you”.', ['Very polite ghost.', 'I also said thank you. Then I ran.', {k: 'walk'}], ['Who was it?', 'A lady’s voice. From the ceiling.']);
  reply('I knew him. He never wore glasses in his life.', ['Where is he now?', 'They told us “transfer”. His lunch box is still here.', {k: 'glasses'}], ['Then why in the photo?', 'I asked the photographer. He said, “He didn’t ask for them.”']);
}

// Papers to find on top of those in talk.js: more of the other people's small days, a few with something under them, and three in the player's own handwriting
PAPERS.push(
  {t: 'If you are reading this, you wrote it yourself. Last year too.\n\nIt’s at 4 in the morning. I tore off the date so you don’t get scared.', k: 'four', c: '#dfe9f2'},
  {t: 'What is different this year:\n\n1. everybody is offering me tea\n2. nobody is giving me work for next month\n3.', c: '#dfe9f2'},
  {t: 'The third step of the staircase makes a sound when somebody steps on it.\n\nLast night it made that sound. I was alone in the building.', k: 'walk', c: '#dfe9f2'},
  {t: '27 = 3 × 3 × 3\n303 = 3 × 101\n4 am = 2 × 2\n\n10 chairs – 9 persons = 1 chair empty\n\nI checked all the photos. Every year same answer!! Nice, right?', k: 'chair', c: '#f4efe6'},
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
  {who: 'GATE REGISTER', t: '4:00 am  11 persons went up.\n4:40 am  10 persons came down.\n\nCounted twice.', k: 'four'},
  {t: 'I came back for my charger. That was my mistake.\n\nKeep your phone ON, that’s all I know. Tell the next one too.\n\nS.', k: 'charger'},
  {t: 'Why did the office give me a white cane? Nobody else got one.\n\nI asked the Boss’s assistant. She only smiled.\n\nShe said the dark glasses will come later.', k: 'glasses', c: '#dfe9f2'},
);
