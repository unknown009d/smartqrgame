'use strict';
// The internet of this world: Xoogle, Xikipedia, Xoutube, Xocial and a small newspaper. The same pages on the computer (pc.js)
// and on the phone. All of it is made up and lives in this file; nothing is ever fetched.
const h_ = (tag, more = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(more)) if (k === 'on') e.onclick = v; else if (k === 'class') e.className = v; else if (k === 'go') e.dataset.go = v; else if (v !== undefined) e.setAttribute(k, v); e.append(...kids.flat(9).filter(q => q !== null && q !== undefined && q !== false)); return e; };
const LUCIDE = {search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>', back: '<path d="m15 18-6-6 6-6"/>', home: '<path d="M3 10a2 2 0 0 1 .7-1.5l7-6a2 2 0 0 1 2.6 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM9 21v-8h6v8"/>', x: '<path d="M18 6 6 18M6 6l12 12"/>', phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>', globe: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20M2 12h20"/>', chat: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>', users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>', folder: '<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>', file: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4M10 9H8M16 13H8M16 17H8"/>', code: '<path d="m16 18 6-6-6-6M8 6l-6 6 6 6"/>', play: '<path d="m6 3 14 9-14 9z"/>', heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>', user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>', ban: '<circle cx="12" cy="12" r="10"/><path d="m4.9 4.9 14.2 14.2"/>', power: '<path d="M12 2v10M18.4 6.6a9 9 0 1 1-12.77.04"/>', video: '<path d="m16 13 5.22 3.48a.5.5 0 0 0 .78-.42V7.87a.5.5 0 0 0-.75-.43L16 10.5"/><rect x="2" y="6" width="14" height="12" rx="2"/>', sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2m-7.07-17.07 1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2m-14.66 6.66-1.41 1.41M17.66 6.34l1.41-1.41"/>', cloud: '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>', rain: '<path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242M16 14v6M8 14v6M12 16v6"/>', mist: '<path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242M16 17H7M17 21H9"/>', snow: '<path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242M8 15h.01M8 19h.01M12 17h.01M12 21h.01M16 15h.01M16 19h.01"/>', cloudSun: '<path d="M12 2v2M4.93 4.93l1.41 1.41M20 12h2m-2.93-7.07-1.41 1.41M15.947 12.65a4 4 0 0 0-5.925-4.128M13 22H7a5 5 0 1 1 4.9-6H13a3 3 0 0 1 0 6Z"/>', refresh: '<path d="M21 12a9 9 0 1 1-2.64-6.36L21 8"/><path d="M21 3v5h-5"/>', full: '<path d="M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3"/>', unfull: '<path d="M8 3v3a2 2 0 0 1-2 2H3M21 8h-3a2 2 0 0 1-2-2V3M3 16h3a2 2 0 0 1 2 2v3M16 21v-3a2 2 0 0 1 2-2h3"/>', pause: '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>'};
const icon = (k, size = 20) => { const s = document.createElement('span'); s.className = 'lu'; s.innerHTML = `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${LUCIDE[k]}</svg>`; return s; };

const Web = {
  /** What Xoogle knows: [where, title, a line of it, words that find it]. */
  INDEX: [
    ['news/ghost', 'Students of XIELIT report “somebody” on the second floor at night | The Evening Lamp', 'Three students say they saw a person in a long pale dress. The office speaks of “a drunk man, as every year”.', 'ghost xielit news night second floor seen student haunted corridor woman'],
    ['news/thief', 'Was it a thief? One tap missing, one tap back | The Evening Lamp', 'Police were called to the campus on Monday. The tap was found the next morning, in its place, running.', 'thief xielit tap police stolen news ghost night'],
    ['news/drunk', 'Drunk man “cleared of everything” | The Evening Lamp', '“I was at my sister’s wedding,” says the man everybody blames. There are photographs.', 'drunk man xielit news ghost night wedding'],
    ['news/bus', 'Bus to the campus late again | The Evening Lamp', 'Between a quarter to ten and ten, says the company. Passengers disagree.', 'bus xielit road news time late'],
    ['news/road', 'Lights on the campus road: “next year” | The Evening Lamp', 'Eight kilometres, not one lamp. “Nobody walks there at night,” says the council. “Nobody who comes back complains.”', 'road light lamp gate jungle night walk news'],
    ['news/old', '1998: Young clerk leaves for home, never arrives | The Evening Lamp, archive', 'Colleagues describe the person as quiet and very good at the job. A group photograph had been taken the same week.', 'missing 1998 clerk photo old archive disappeared xielit chosen gone year chair'],
    ['xikipedia/XIELIT Agartala', 'XIELIT Agartala – Xikipedia', 'XIELIT Agartala is an institute of electronics and information technology. This article has been edited 27 times today.', 'xielit agartala institute campus wiki director boss'],
    ['xikipedia/Ghost', 'Ghost – Xikipedia', 'A ghost is somebody who has not been told. In folklore …', 'ghost spirit wiki what is haunted believe'],
    ['xikipedia/Drunk man', 'Drunk man (explanation) – Xikipedia', 'A drunk man is the most frequent explanation for footsteps at night. See also: thief, wind, pipes.', 'drunk man wiki explanation steps night'],
    ['xikipedia/3:03', '3:03 – Xikipedia', '3:03 is a time of day. It comes after 3:02. On some nights it lasts longer.', '3:03 303 three clock time bell night wiki'],
    ['xikipedia/Group photograph', 'Group photograph – Xikipedia', 'The empty chair in a group photograph is commonly kept for somebody who is late.', 'photo photograph group chair empty frame picture wiki director boss glasses'],
    ['xikipedia/Phone charger', 'Phone charger – Xikipedia', 'A phone charger is a device that people come back for.', 'charger phone battery empty wiki forgot'],
    ['xoutube/corridor', 'we walked the corridor at 3 AM (REAL) (not clickbait) – Xoutube', '4,303 views. rana_films', 'video corridor 3 am students walk ghost real night xielit 3:03'],
    ['xoutube/road', '10 hours of an empty road at night | relaxing – Xoutube', '12 views. The last one just now.', 'video road night empty relax sleep jungle'],
    ['xoutube/app', 'SmartQrNav demo: from the gate to the lobby – Xoutube', '1,204 views. NGIN', 'smartqrnav app demo video navigation blind orb qr ngin startup'],
    ['xoutube/badminton', 'XIELIT Court Badminton Guide — Smashes, Dives & Tricks – Xoutube', '642 views. dipu_plays', 'badminton guide tutorial how to play controls smash dive tricks racket sport court xielit dipu'],
    ['xoutube/volleyball', 'XIELIT Grass Court Volleyball — Sets, Jump Spikes & Dive Digs – Xoutube', '418 views. dipu_plays', 'volleyball guide tutorial how to play controls bump set spike block dive sport court xielit dipu'],
    ['xoutube/carrom', 'XIELIT Hostel Carrom — Aim, Bank Shots & Power Shots – Xoutube', '307 views. dipu_plays', 'carrom guide tutorial how to play controls striker queen bank power shot board game hostel xielit dipu'],
    ['xoutube/coffee', 'Top-Floor Espresso Machine — Real Bean-to-Cup Demo – Xoutube', '219 views. tuli_exec', 'coffee espresso machine guide tutorial how to make grinder portafilter tamp steam xtarbuks xestle xontinental pantry third floor bosch'],
    ['xoutube/hradhe_room', 'Raat Bhor — cover | Hradhe – Xoutube', '1,842 views. hradhe_sings', 'hradhe raat bhor cover song singing music xielit'],
    ['xoutube/hradhe_seminar', 'Bhorer Hawa — unplugged – Xoutube', '934 views. hradhe_sings', 'hradhe bhorer hawa unplugged song singing music xielit'],
    ['xoutube/hradhe_stage', 'Agartala Sunday Night Live – Xoutube', '3,410 views. hradhe_sings', 'hradhe live stage sunday night singing song agartala music'],
    ['xocial/u/Hradhe', 'Hradhe — Xocial', 'Music, tea, and quiet afternoons.', 'hradhe singing music xocial profile'],
    ['xocial', 'Xocial | see what they’re saying', 'Posts from people near you. Nearer than you think.', 'xocial social posts friends people'],
    ['xocial/believers', 'Do you believe in ghosts? 214 answers – Xocial', '“No.” “No.” “Not by day.” “No, but I moved away.”', 'believe ghost poll people talk drunk man thief forum'],
    ['news/biometric', 'Campus biometric scanner achieves 0% accuracy before 6 PM | The Evening Lamp', 'Staff report pressing their thumbs until losing feeling. The scanner only accepts the Boss and vibes.', 'biometric scanner thumb machine login queue attendance fail xielit'],
    ['page/canteen', 'XIELIT Canteen Unofficial Review', 'Which day there is fish, when the samosa is hot, and why the 1st-floor coffee is free.', 'canteen samosa tea biscuit coffee food snack review xielit'],
    ['page/coffee', 'How to Actually Use the 3rd-Floor Espresso Machine | Xlog', 'Beans first, grinder smoke, tamp flat, lock 45°, 9-bar shot and steam wand. Plus which cups shatter.', 'coffee espresso xlog guide blog recipe beans xtarbuks xestle xontinental grinder portafilter tamper steam wand pantry boss'],
    ['page/cricket', 'How to survive Pintu’s 5 PM cricket', 'A four-step guide. Step 1: do not become the stump.', 'cricket pintu lawn stump rules survive fun'],
    ['gitea/pintu/smartqrnav', 'pintu / smartqrnav — Gitea', 'A navigation system based on QR. Self-hosted campus Git server (git.xielitagt.in).', 'git gitea git.xielitagt.in xielitagt smartqrnav repo repository code commits docker'],
    ['page/smartqrnav', 'SmartQrNav | a guide that talks', 'A startup project from the NGIN group. Two people mainly developed it. Names on request. Requests are not answered.', 'smartqrnav developer who made ngin startup app names'],
    ['xdn/scroll', 'Animate on scroll with CSS – XDN Web Docs', 'Keep a section in place, let its content come in, tie it to the scroll bar.', 'scroll animation css animate on scroll xsap gsap about page docs xdn sticky timeline html web'],
    ['xoudflare', 'Xoudflare | DNS', 'Point a name at a container.', 'xoudflare cloudflare dns domain name cname record hosting me.in container'],
    ['page/jacket', 'How to get wax out of a blue jacket', 'Step 1: ask yourself whose jacket it is.', 'jacket blue wax candle how to clean'],
    ['page/leave', 'how to resign so that they really let you go – Xoogle Answers', 'Top answer: “Do it by phone. From far away. In daylight.”', 'leave resign quit job letter how to go home'],
  ],
  MORE: ['Did you mean: ', 'why is everyone nice to me', 'xielit ritual', 'is the drunk man real', 'charger lost 3 am', 'who is late for the photo', 'can a lift call itself', 'dark glasses indoors why', 'xielit ghost', 'road home not found'],
  NEWS: {
    biometric: ['Campus biometric scanner achieves 0% accuracy before 6 PM', 'gate', 'At 10:00 AM the lobby queue stretched past Reception after the attendance machine rejected fourteen consecutive thumbs.', '“I wiped it, breathed on it, and begged,” said one officer. “Then the Boss walked past and it beeped green before he touched it.”', 'The machine’s manual recommends “patience and dry hands”. Staff recommend “replacing it with a friendly dog”.', '', [['Joy', 'give the dog the job'], ['Mampi', '6 tries today. new PB'], ['Guard', 'the dog doesn’t lose his card']]],
    ghost: ['Students of XIELIT report “somebody” on the second floor at night', 'floor', 'Three students say that they were on their way back from the lab when the lights went out one after the other, “politely, like someone going to bed”. At the end of the corridor stood a person in a long pale dress.', '“We said good evening,” says one of them. “You do that, don’t you? She had her back to us. Then we noticed that it wasn’t her back.”', 'The office answers in one sentence: “It is a drunk man, as every year.” Asked what “every year” means, the office hangs up.', 'The three have changed their course since. One of them has changed the state.', [['sceptic_84', 'it’s a drunk man. case closed'], ['M. D.', 'In a dress? Every year? On the same date?'], ['sceptic_84', 'a tidy drunk man'], ['anil_k', 'It was a thief, my cousin works there.'], ['old_colleague', 'They always say second floor. Ask them what’s hanging there.'], ['[deleted]', '[deleted]']]],
    thief: ['Was it a thief? One tap missing, one tap back', 'gate', 'On Monday a tap was missing from a washroom at the XIELIT campus. Police wrote a report. On Tuesday the tap was back, screwed on tightly, and running.', '“We’re looking for a thief with a bad conscience,” says an officer. Nothing else was taken, except all the chargers.', 'The guard at the gate saw nobody go in. He saw somebody come out, he says, “but I don’t have to count those”.', '', [['lokesh', 'who steals chargers'], ['priya.s', 'someone who doesn’t want you to have one'], ['lokesh', 'ok that’s worse']]],
    drunk: ['Drunk man “cleared of everything”', 'road', 'For years he has been blamed for footsteps, open doors and wet floors on the campus. Now the man speaks: “I don’t drink. I have a bad knee. I can’t even climb stairs.”', 'On the night in question he was at his sister’s wedding, 140 kilometres away. This paper has seen the pictures. In the last one, taken at 3:03, he is looking at something behind the camera.', 'The office regrets the mistake and announces that it will be a different drunk man from now on.', '', [['sceptic_84', 'so it’s ANOTHER drunk man'], ['jhuma', 'sceptic, do you work in that office?'], ['sceptic_84', 'no comment']]],
    bus: ['Bus to the campus late again', 'gate', 'The bus reaches the campus between 9:45 and 10:00, says the company. It leaves at 18:00 sharp, “with everybody on it who should be on it”.', 'Readers ask about a second bus, seen at the gate at about four in the morning. The company has only one.', '', '', [['commuter', 'the 4 am one is quite comfortable']]],
    road: ['Lights on the campus road: “next year”', 'road', 'Eight kilometres of trees and not a single lamp. The council has promised lights since 1998.', '“Nobody walks there at night,” says a spokesman. “And nobody who came back has complained.”', 'The electricity poles are there, he adds. They lean a little. “They all lean the same way. Away from the trees.”', '', [['raju', 'walked it once. 8 km there, 11 km back'], ['dee', 'that’s not how roads work'], ['raju', 'I know']]],
    old: ['1998: Young clerk leaves for home, never arrives', 'floor', 'From our archive. The clerk, new to the campus and well liked, left the building at about four in the morning. The gate was locked from the inside.', 'A colleague: “We had taken the group photograph that same week. There was one chair left over, so we said: you sit there.”', 'The parents received a letter, a framed picture and a phone charger.', '', [['archivist', 'There is one of these for every year. I stopped at eleven.']]],
  },
  WIKI: {
    'XIELIT Agartala': ['XIELIT Agartala is an institute of electronics and information technology near Agartala. It has an Administrative Building, an Academic Building, a hostel and a gate that is higher from the inside.[citation needed]', ['History', 'The campus was opened with a group photograph. The tradition has been kept up every year. The number of chairs has never changed.'], ['Buildings', 'The Administrative Building has three storeys. The lift serves four.[dubious]'], ['Traditions', `Every year, before the sun rises on the ${Eve.day} of ${Eve.dayMonth}, `, '██████████', '. Visitors are not invited. One is.'], ['Edit history', '14:02  Office: removed a section\n14:01  Anonymous: added a section (“please read before”)\n13:40  Office: removed a section\n13:39  Anonymous: added a section (“PLEASE”)']],
    Ghost: ['A ghost is somebody who has not been told.', ['Belief', 'In surveys 18% believe in ghosts by day, 71% at night, and 100% in the second-floor corridor.'], ['Explanations', 'Common explanations are a drunk man, a thief, the wind, the pipes, and “you must be tired”. No explanation has been seen together with a ghost.'], ['What to do', 'Do not run. Do not wave. Keep a light on. If you own a phone, see: Phone charger.']],
    'Drunk man': ['The drunk man is the most frequent explanation for footsteps at night.', ['Features', 'He comes every night at the same minute. He takes no bottle and leaves none. He weighs nothing.'], ['Criticism', 'Critics object that he would have to be over a hundred years old by now.'], ['See also', 'Thief; Wind; Ghost']],
    '3:03': ['3:03 is a time of day. It comes after 3:02.', ['Properties', 'On most nights 3:03 lasts for 60 seconds.'], ['Culture', 'Students dare each other to spend it alone. The record is 41 seconds. The holder of the record has not commented.'], ['Bell', 'The bell that is said to ring at this time was sold in 1987.']],
    'Group photograph': ['A group photograph shows people who were in the same place at the same time.', ['The empty chair', 'An empty chair is commonly kept for somebody who is late. In some offices it is kept for somebody who doesn’t know yet.'], ['Dark glasses', 'Sometimes one person wears dark glasses. It is considered impolite to ask what is behind them.'], ['Trivia', 'Compare the picture with the one of the year after.']],
    'Phone charger': ['A phone charger is a device that people come back for.', ['Use', 'It is plugged in, forgotten, and remembered at the gate.'], ['Statistics', 'In 11 of 11 known cases it was a charger.[who?]'], ['Protection', 'A phone that is on is said to keep “it” at arm’s length. A phone that is off is a small black mirror.']],
  },
  VIDEOS: {
    badminton: {t: 'XIELIT Court Badminton Guide — Smashes, Dives & Tricks', by: 'dipu_plays', n: '642 views', d: 'Everyone keeps asking how to hit smashes, dive saves and spin tricks on the west court. Filmed a quick demo before 6 PM.', c: [['rana_films', 'you edited out the 4 times you hit the pole'], ['dipu_plays', 'shut up rana'], ['pintu_dev', 'bro cricket tutorial when'], ['joy.ngin', 'why does that corner lamp STILL not work'], ['bikram', 'good video. still pack up before 10']]},
    volleyball: {t: 'XIELIT Grass Court Volleyball — Sets, Jump Spikes & Dive Digs', by: 'dipu_plays', n: '418 views', d: 'Quick north-court guide: bumping, setting, jump spikes, blocks and sprint+Space dive saves. Forgiving campus rules — only 4th touch faults!', c: [['rana_films', 'tall pole still unbeaten against dipu'], ['dipu_plays', 'that was ONE time'], ['pintu_dev', 'still waiting for cricket tutorial bro'], ['mampi', 'that pancake dive at 0:18 was actually clean'], ['bikram', 'wrap up before 10 please']]},
    carrom: {t: 'XIELIT Hostel Carrom — Aim, Bank Shots & Power Shots', by: 'dipu_plays', n: '307 views', d: 'The board outside the hostel is for everybody. White 20, black 10, queen 50, striker in the pocket minus 10. Bring your own powder.', c: [['rana_films', 'show them the shot where the striker hit the warden'], ['dipu_plays', 'that video is private for a reason'], ['suman_07', 'your elbow is over the line at 0:14'], ['pintu_dev', 'okay but cricket tutorial WHEN'], ['joy.ngin', 'who ate the queen. serious question'], ['bikram', 'nice. now return the powder to the badminton bag']]},
    coffee: {t: 'Top-Floor Espresso Machine — Real Bean-to-Cup Demo', by: 'tuli_exec', n: '219 views', d: 'Everyone kept pressing random switches on the 3rd-floor bar, so I filmed the real workflow: pick a roast bag, grind fresh beans, dose and tamp the portafilter, lock it 45°, choose your cup and pull a 9-bar shot.', c: [['joy.ngin', 'wait you actually grind beans first? I thought it was instant'], ['mampi', 'broke a ceramic mug tripping near reception. never again, takeaway cup for life'], ['tuli_exec', 'Xontinental Bold if you have a deadline. Xtarbuks hits hardest.'], ['bikram', 'rinse the steam wand when you are done please'], ['[deleted]', 'why are there four steaming cups on the counter at 03:03']]},
    app: {t: 'SmartQrNav demo: from the gate to the lobby', by: 'NGIN', n: '1,204 views', d: 'Our guide for blind people, on a normal working day.', c: [['asha', 'This helps my father so much. Thank you!'], ['kiran', 'who are the developers?'], ['NGIN', 'two of us, mostly'], ['kiran', 'I only ever see one of you in the pictures'], ['NGIN', '…']]},
    hradhe_room: {t: 'Raat Bhor — cover | Hradhe', by: 'hradhe_sings', n: '1,842 views', d: 'Late night practice, hope you like it.', c: [['tuli', 'very nice voice Hradhe da!'], ['pintu_dev', 'so peaceful yaar'], ['joy.ngin', 'next song when?'], ['hradhe_sings', 'Haha thank you all!']]},
    hradhe_stage: {t: 'Agartala Sunday Night Live', by: 'hradhe_sings', n: '3,410 views', d: 'Thank you everyone for singing along!', c: [['rana_films', 'full crowd vibe!!'], ['joy.ngin', 'so nice Hradhe da'], ['pintu_dev', 'super performance!'], ['hradhe_sings', 'Still smiling from that evening']]},
    corridor: {t: 'we walked the corridor at 3 AM (REAL) (not clickbait)', by: 'rana_films', n: '4,303 views', d: 'dipu said it’s a drunk man. watch until the end. sorry for the shaking', c: [['dipu', 'I did NOT scream'], ['rana_films', 'you’re the whole soundtrack'], ['sceptic_84', '0:21 is clearly a coat'], ['mou', 'whose coat walks'], ['tuli_', 'why do you still go there. go home'], ['XIELIT Office', 'Please remove this video. Thank you.'], ['night.owl', 'pause at the very end. not at her. at the door on the right']]},
    hradhe_seminar: {t: 'Bhorer Hawa — unplugged', by: 'hradhe_sings', n: '934 views', d: 'Quick mic check before everyone comes.', c: [['dipu_plays', 'bro the echo is too good'], ['mampi', 'clean voice da'], ['tuli', 'keep uploading more!'], ['hradhe_sings', 'Shhh, secret only!']]},
    road: {t: '10 hours of an empty road at night | relaxing', by: 'sleep well', n: '12 views', d: 'For studying, sleeping, waiting.', c: [['ben', 'not empty'], ['sleep well', 'it was when I uploaded it'], ['ben', 'it’s nearer now'], ['raju', 'I know that pole. I was standing behind it.']]},
    live: {t: 'LIVE: Startup and Incubation Centre', by: '—', n: '29 watching', d: '', live: true, c: [['a', 'they’re watching a video'], ['b', 'which one'], ['a', 'this one'], ['c', 'don’t turn round, you’ll spoil it']]},
  },
  POSTS: [
    ['Mampi', '2 h', 'New buttons for the app. Forty shades of violet. Send help.', null, 14, [['Joy', 'the third violet is the same as the second'], ['Mampi', 'I know where you sit']]], ['Rana Films', '5 h', 'We tried to walk the corridor. We got as far as the lift. Photo is blurry because of WIND.', 'corridor', 87, [['dipu', 'indoors?'], ['Rana Films', 'strong wind']]],
    ['Campus Life XIELIT', '8 h', 'Reminder: lunch is from 13:00 to 13:45. The building closes at 18:00. Please really leave.', null, 31, [['Joy', '“really”?'], ['Campus Life XIELIT', 'really']]], ['Somebody', '11 h', 'Found this on my phone this morning. I sleep alone.', 'desk', 303, [['mou', 'that’s your office??'], ['Somebody', 'that isn’t my phone either']]],
    ['Believers & Sceptics', '1 d', 'Poll: what walks on the second floor?\nA drunk man 41%\nA thief 12%\nThe wind 9%\nA ghost 37%\nMy boss 1%', null, 214, [['sceptic_84', 'drunk man. obviously'], ['jhuma', 'you voted 41 times'], ['old_colleague', 'you’re all asking WHAT. ask WHO FOR']]], ['Dipu', '1 d', 'Whoever texts me “come up” from my own number: funny. Stop.', null, 45, [['Rana Films', 'your number called me too'], ['Dipu', 'my phone was empty since six']]],
    ['Old Colleague', `${Eve.eveShort} last year`, 'They’ve taken this year’s photo. I was asked to sit in the front row. I said my back hurts.', null, 2, [['Old Colleague', 'My back is fine.']]], ['Evening Lamp', '2 d', 'Lights on the campus road: “next year”.', 'road', 12, [['raju', 'lol']]],
  ],
  /** The Gitea server (strictly fictional). Its commits and files are in dev.js; here is what people wrote on it. */
  GITEA: {
    ABOUT: {smartqrnav: 'A navigation system based on QR', portfolio: 'My site. Soon.'},
    ISSUES: [
      [14, 'open', 'ObstacleDetector reports PERSON in empty rooms at night', 'you', 'bug', '2 days ago', 'Reports a person standing 1.6 m behind the phone in empty corridors after midnight. Cannot reproduce during daylight hours.'],
      [11, 'open', 'RouteHome returns null between 00:00 and 06:00', 'you', 'bug', '5 days ago', 'The campus graph is valid and Main Gate is reachable from every floor, yet aStar(from, gate) returns null past midnight.'],
      [9, 'open', 'Biometric kiosk API times out before 18:00', 'pintu', 'infra', 'last week', 'Bro it keeps showing server unreachable on the first try. Second try says Goodbye. Everything okay with Docker?'],
    ],
    /** Number, title, who, from, to, text. Whether it is merged or has conflicts comes from the repository (dev.js). */
    PULLS: [
      [12, 'update routing math', 'pintu', 'math-draft', 'main', 'Bro git is showing conflict arrows here, I tried pulling twice. Can you check once when free?'],
      [15, 'fix(route): there is a way', '303', 'way-home', 'main', 'Closes #11. The graph is fine, it was only missing edges. You\'ve walked one already.'],
    ],
    /** Texts of a few files for the repository (dev-seed.js). */
    PREVIEWS: {
      '.env.example': 'DATABASE_URL=postgres://smartqrnav:change_me@postgres:5432/smartqrnav\nAPI_PORT=8000\nGITEA_HOST=git.xielitagt.in\nJWT_SECRET=replace_with_random_bytes\n# Do not reuse short onboarding passwords in production.',
      '.gitignore': 'node_modules/\n__pycache__/\n*.apk\n*.keystore\n.env\nsimulator/levels/.edit-key\n',
      'Makefile': '.PHONY: up down logs migrate\n\nup:\n\tdocker compose up -d --build\n\ndown:\n\tdocker compose down\n\nlogs:\n\tdocker compose logs -f --tail=100\n\nmigrate:\n\tdocker compose exec backend python -m app.migrate\n',
    },
  },
  /** Which pages fit what they typed. */
  find(q) { const w = q.toLowerCase().replace(/[^a-z0-9: ]/g, ' ').split(/\s+/).filter(s => s.length > 1 && !/^(the|of|in|at|a|is|to|and|about|for|on|me|my)$/.test(s)), hits = this.INDEX.map(p => [w.reduce((n, s) => n + (p[3].includes(s) ? 2 : p[1].toLowerCase().includes(s) || s.length > 4 && p[3].includes(s.slice(0, 5)) ? 1 : 0), 0), p]).filter(p => p[0]).sort((a, b) => b[0] - a[0]).map(p => p[1]); return hits.slice(0, 9); },
};

/** A browser in [box]. [on.phone]: narrow, for the phone; [on.only]: a site as an app of its own, without an address bar. */
class Browser {
  constructor(box, on = {}) {
    this.on = on; this.log = []; this.page = h_('div', {class: 'page'}); this.bar = h_('input', {'aria-label': 'Address or search', placeholder: 'xoogle.xn', autocomplete: 'off', spellcheck: 'false'}); const addr = h_('div', {class: 'addr'}, this.bar); const form = h_('form', {class: 'bar'}, h_('button', {type: 'button', 'aria-label': 'Back', on: () => this.back()}, icon('back')), h_('button', {type: 'button', 'aria-label': 'Xoogle', on: () => this.go('xoogle')}, icon('home')), addr); form.onsubmit = e => { e.preventDefault(); this.search(this.bar.value); };
    this.box = h_('div', {class: 'web' + (on.phone ? ' small' : '') + (on.only ? ' only' : '')}, form, this.page); this.page.onclick = e => { const a = e.target.closest('[data-go]'); if (a) this.go(a.dataset.go); }; box.replaceChildren(this.box); this.go(on.at || 'xoogle');
  }
  search(q) {
    q = q.trim(); if (!q) return;
    const s = q.toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '');
    if (/^(git\.xielitagt(\.in)?|gitea(\.\w+)?)(\/.*)?$/.test(s)) {
      const sub = s.replace(/^[^/]+\/?/, '');
      this.go('gitea/' + (sub || 'pintu/smartqrnav'));
      return;
    }
    if (/^punit\.click(\/.*)?$/.test(s)) {
      this.go('punit');
      return;
    }
    const at = q.replace(/^https?:\/\//i, '').replace(/^www\./i, '').match(/^(me\.in|(?:localhost|127\.0\.0\.1)(?::\d+)?|xdn\.xn|xoudflare\.xn)(?:\/(.*))?$/i); if (at) { const n = at[1].toLowerCase(), more = at[2] ? '/' + at[2] : ''; this.go(n === 'xdn.xn' ? 'xdn' + more.toLowerCase() : n === 'xoudflare.xn' ? 'xoudflare' : 'host/' + n + more); return; }
    if (/^(xoogle|xoutube|xocial|xikipedia)(\.\w+)*\/?$/.test(s)) this.go(s.split(/[./]/)[0]);
    else this.go('xoogle/' + q);
  }
  back() { if (this.log.length > 1) { this.log.pop(); this.show(this.log.at(-1)); } else this.on.leave?.(); }
  go(at) { this.log.push(at); if (this.log.length > 40) this.log.shift(); this.show(at); }
  /** [stay]: the same page once more, where they had scrolled to. */
  show(at, stay) {
    const y = this.page.scrollTop;
    const i = at.indexOf('/'), site = i < 0 ? at : at.slice(0, i), rest = i < 0 ? '' : at.slice(i + 1), f = this['at_' + site]; this.at = at; Desk.stopVideo(this); this.page.replaceChildren(...[Net.page(this, at) || (f ? f.call(this, rest) : this.at_xoogle(at))].flat(9).filter(Boolean)); this.page.scrollTop = stay ? y : 0; if (site === 'gitea') Dev.saw(this.page.textContent); this.bar.value = {xoogle: rest ? rest : '', punit: 'https://punit.click', gitea: `https://git.xielitagt.in/${rest || 'pintu/smartqrnav'}`, news: `eveninglamp.example/${rest}`, xikipedia: `xikipedia.example/${rest.replace(/ /g, '_')}`, xoutube: `xoutube.example/${rest}`, xocial: `xocial.example/${rest}`, page: `${rest}.example`, host: (/^me\.in/.test(rest) ? 'https://' : '') + rest, xdn: 'xdn.xn/' + rest, xoudflare: 'xoudflare.xn'}[site] ?? at; this.box.dataset.site = site;
  }
  logo(big) { return h_('div', {class: 'xoogle' + (big ? ' big' : '')}, ...[...'Xoogle'].map((c, i) => h_('span', {style: `color:${['#3f7fe0', '#d8483a', '#e2a92a', '#3f7fe0', '#3c9b55', '#d8483a'][i]}`}, c))); }
  field(v = '') { const i = h_('input', {'aria-label': 'Search', placeholder: 'Search the web', autocomplete: 'off'}); i.value = v; const f = h_('form', {class: 'field'}, icon('search'), i); f.onsubmit = e => { e.preventDefault(); this.search(i.value); }; return f; }
  at_xoogle(q) {
    const ask = t => h_('button', {class: 'try', on: () => this.search(t)}, t); if (!q) return [h_('div', {class: 'mid'}, this.logo(true), this.field(), h_('div', {class: 'tries'}, ['badminton guide', 'volleyball guide', 'carrom guide', 'coffee guide', 'git.xielitagt.in', 'biometric scanner fail'].map(ask)), h_('p', {class: 'faint'}, 'Searched here most this week: “how to leave quietly”'))];
    const hits = Web.find(q), me = /\b(me|my name|chosen|ritual|sacrifice|who is next|director|boss)\b/i.test(q); return [h_('div', {class: 'top'}, this.logo(), this.field(q)), h_('p', {class: 'faint'}, me ? 'About 1 result. It knows you’re looking.' : hits.length ? `About ${hits.length * 303} results` : 'No results. Not even one. That’s unusual.'), me ? h_('article', {class: 'hit'}, h_('small', {}, 'xielit.example › internal'), h_('h3', {}, 'This page has been removed by the office'), h_('p', {}, 'Last seen: today. By: you.')) : null, hits.map(([to, t, d]) => h_('article', {class: 'hit', go: to}, h_('small', {}, to.replace(/\/.*/, '') + '.example › ' + to.replace(/^[^/]*\/?/, '')), h_('h3', {}, t), h_('p', {}, d))), h_('div', {class: 'tries more'}, h_('span', {}, 'People also ask'), Web.MORE.slice(1).filter((_, i) => (i + q.length) % 2).slice(0, 4).map(ask))];
  }
  at_news(k) { const [t, shot, ...p] = Web.NEWS[k] || Web.NEWS.ghost, talk = p.pop(); return [h_('header', {class: 'lamp'}, 'The Evening Lamp'), h_('article', {class: 'text'}, h_('h1', {}, t), Desk.photo(shot), p.filter(Boolean).map(s => h_('p', {}, s)), h_('h2', {}, 'Comments'), this.talk(talk), h_('h2', {}, 'More from this paper'), Object.entries(Web.NEWS).filter(([q]) => q !== k).slice(0, 4).map(([q, n]) => h_('p', {}, h_('a', {go: 'news/' + q, href: '#', onclick: 'return false'}, n[0]))))]; }
  talk(all) { return all.map(([who, t]) => h_('div', {class: 'said'}, h_('b', {}, who), h_('span', {}, t))); }
  at_xikipedia(k) { const a = Web.WIKI[k]; if (!a) return [h_('header', {class: 'wiki'}, 'Xikipedia'), h_('article', {class: 'text'}, h_('h1', {}, k || 'Welcome to Xikipedia'), h_('p', {}, k ? 'There is no article with this name. There was one this morning.' : 'The encyclopedia that anyone can edit. Someone is editing right now.'), Object.keys(Web.WIKI).map(q => h_('p', {}, h_('a', {go: 'xikipedia/' + q}, q))))]; const [lead, ...parts] = a; return [h_('header', {class: 'wiki'}, 'Xikipedia'), h_('article', {class: 'text serif'}, h_('h1', {}, k), k === 'XIELIT Agartala' ? Desk.photo('gate') : k === 'Group photograph' ? Desk.photo('frame') : null, h_('p', {}, lead), parts.map(([t, ...s]) => [h_('h2', {}, t), h_('p', {}, s.map(q => /^█/.test(q) ? h_('span', {class: 'black', title: 'Removed by the office'}, q) : q))]), h_('h2', {}, 'Other articles'), h_('p', {}, Object.keys(Web.WIKI).filter(q => q !== k).map((q, i) => [i ? ' · ' : '', h_('a', {go: 'xikipedia/' + q}, q)])))]; }
  at_xoutube(k) {
    const V = Web.VIDEOS, card = q => h_('article', {class: 'clip', go: 'xoutube/' + q}, Desk.photo({corridor: 'corridor', road: 'road', app: 'gate', badminton: 'badminton', volleyball: 'volleyball', carrom: 'carrom', coffee: 'coffee', hradhe_room: 'hradhe_room', hradhe_seminar: 'hradhe_seminar', hradhe_stage: 'hradhe_stage', live: 'desk'}[q], V[q].live ? 'LIVE' : ''), h_('div', {}, h_('h3', {}, V[q].t), h_('small', {}, `${V[q].by} · ${V[q].n}`))), shown = Object.keys(V).filter(q => q !== k && (q !== 'live' || Desk.watched.has('corridor'))), head = h_('header', {class: 'tube'}, this.on.only ? h_('button', {class: 'tube-back', 'aria-label': 'Back', on: () => this.back()}, icon('back', 18)) : null, icon('play', 18), 'Xoutube'); if (!V[k]) return [head, h_('div', {class: 'clips'}, shown.map(card))];
    const v = V[k]; return [head, h_('div', {class: 'watch'}, h_('div', {}, Desk.video(k, this), h_('h1', {}, v.t), h_('small', {}, `${v.by} · ${v.n}`), v.d ? h_('p', {}, v.d) : null, h_('h2', {}, v.live ? 'Live chat' : `${v.c.length} comments`), this.talk(v.c)), h_('aside', {}, shown.map(card)))];
  }
  at_xocial(k) { return [h_('header', {class: 'xocial'}, icon('users', 18), 'Xocial'), h_('div', {class: 'feed'}, Web.POSTS.filter(p => !k || k !== 'believers' || /Believers/.test(p[0])).map(([who, when, t, shot, n, c]) => h_('article', {}, h_('div', {class: 'who'}, h_('i', {style: `background:hsl(${who.length * 47 % 360} 42% 46%)`}, who[0]), h_('div', {}, h_('b', {}, who), h_('small', {}, when))), h_('p', {}, t), shot ? Desk.photo(shot) : null, h_('div', {class: 'likes'}, icon('heart', 16), String(n)), this.talk(c))), k ? h_('p', {}, h_('a', {go: 'xocial'}, 'All posts')) : null)]; }
  at_gitea(rest) {
    const G = Web.GITEA, R = Dev.repos, [who_ = 'pintu', name = who_.toLowerCase() === 'you' ? 'portfolio' : 'smartqrnav', ...more] = (rest || '').replace(/^\/+|\/+$/g, '').split('/').filter(Boolean), all = who_ === 'explore', key = `${who_}/${name}`.toLowerCase(), g = all ? null : {'pintu/smartqrnav': R.smartqrnav, 'you/portfolio': R.portfolio}[key];
    const sub = all ? '' : more.join('/'), base = 'gitea/' + key, main = g?.server.main, tab = (sub.match(/^(commit|issues|pulls|actions|compare)/)?.[1] || 'code').replace('compare', 'pulls'), cup = h_('span', {class: 'gt-logo', 'aria-hidden': 'true'});
    cup.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22"><rect x="3" y="8" width="13" height="10" rx="2.5" fill="#609926"/><path d="M16 10h2.2a2.2 2.2 0 0 1 0 4.4H16" fill="none" stroke="#609926" stroke-width="2"/><path d="M7.5 11.5v3M10.5 11.5v3M7.5 13h3" stroke="#1d2026" stroke-width="1.3" stroke-linecap="round"/><path d="M8 5.2c0-1 .8-1.4.8-2.2M11.5 5.2c0-1 .8-1.4.8-2.2" fill="none" stroke="#85bf48" stroke-width="1.3" stroke-linecap="round"/></svg>';
    const work = g ? base : 'gitea/pintu/smartqrnav', topbar = h_('header', {class: 'gt-top'}, h_('button', {class: 'gt-brand', go: 'gitea/explore', 'aria-label': 'Gitea'}, cup), h_('nav', {class: 'gt-nav'}, h_('button', {go: `${work}/issues`}, 'Issues'), h_('button', {go: `${work}/pulls`}, 'Pull Requests'), h_('button', {go: `${work}/commits`}, 'Commits'), h_('button', {go: 'gitea/explore'}, 'Explore')), h_('div', {class: 'gt-me'}, h_('span', {class: 'gt-av'}, 'Y')));
    const box = (title, ...l) => h_('div', {class: 'gt-box'}, h_('div', {class: 'gt-box-h'}, title), l), avatar = who => who === '303' ? h_('i', {class: 'gt-who st-nobody'}) : h_('i', {class: 'gt-who', style: `background:${{you: '#2f5f9e', pintu: '#4b5f86', unknown: '#5c1919'}[who] || '#3d6e5e'}`}, who[0].toUpperCase());
    if (all) return [topbar, h_('div', {class: 'gt-wrap'}, box(h_('b', {}, 'Repositories'), Object.values(R).map(q => { const at = q.url.split('/').slice(1).join('/'); return h_('button', {class: 'gt-row', go: 'gitea/' + at}, h_('span', {class: 'gt-ic dir'}, icon('code', 14)), h_('span', {class: 'gt-name'}, at), h_('span', {class: 'gt-msg'}, G.ABOUT[q.name]), h_('small', {class: 'gt-age'}, Dev.ago(q.all.get(q.server.main).time))); })))];
    if (who_ === '303' && !Dev.off) return [topbar, h_('div', {class: 'gt-wrap'}, box([avatar('303'), h_('b', {}, '303')], h_('div', {class: 'gt-item'}, h_('p', {}, 'This user does not exist.'))))];
    if (!g) return [topbar, h_('div', {class: 'gt-wrap'}, box(h_('b', {}, '404'), h_('div', {class: 'gt-item'}, h_('p', {}, 'The page you are trying to reach either does not exist or you are not authorized to view it.'))))];
    const T = g.tree(main), C = id => g.all.get(id), mine = g === R.smartqrnav, issues = (mine ? G.ISSUES : []).map(q => q[0] === 11 && Dev.story.merged && g.pulls[15] && !Dev.off ? [11, 'closed', ...q.slice(2)] : q), pulls = mine ? [...Dev.pulls(), ...G.PULLS.map(p => Dev.pull(g, p)).filter(Boolean)] : [], open = pulls.filter(p => !p.merged && !p.closed), left = issues.filter(q => q[1] === 'open').length, star = this.gtStar?.has(key);
    const head = h_('div', {class: 'gt-head'},
      h_('div', {class: 'gt-title'}, h_('span', {class: 'gt-repo-ic'}, icon('code', 15)), h_('a', {go: base}, who_.toLowerCase()), h_('span', {class: 'gt-slash'}, '/'), h_('a', {class: 'gt-bold', go: base}, g.name)),
      h_('div', {class: 'gt-stats'}, h_('button', {class: 'gt-stat'}, h_('span', {}, 'Watch'), h_('b', {}, '1')), h_('button', {class: 'gt-stat' + (star ? ' on' : ''), on: () => { this.gtStar ??= new Set(); if (!this.gtStar.delete(key)) this.gtStar.add(key); this.show(this.at, true); }}, h_('span', {}, star ? 'Starred' : 'Star'), h_('b', {}, star ? '1' : '0')), h_('button', {class: 'gt-stat'}, h_('span', {}, 'Fork'), h_('b', {}, '0'))));
    const past = g.past(main), tabs = h_('div', {class: 'gt-tabs'}, h_('button', {class: tab === 'code' ? 'on' : '', go: base}, icon('code', 14), 'Code'), h_('button', {class: tab === 'issues' ? 'on' : '', go: `${base}/issues`}, 'Issues', h_('em', {}, String(left))), h_('button', {class: tab === 'pulls' ? 'on' : '', go: `${base}/pulls`}, 'Pull Requests', h_('em', {}, String(open.length))), h_('button', {class: tab === 'commit' ? 'on' : '', go: `${base}/commits`}, 'Commits', h_('em', {}, String(past.length))), mine ? h_('button', {class: tab === 'actions' ? 'on' : '', go: `${base}/actions`}, 'Actions') : null);
    const page = (...l) => [topbar, head, tabs, h_('div', {class: 'gt-wrap'}, l)], row = id => h_('button', {class: 'gt-row gt-cmt st-go', go: `${base}/commit/${id.slice(0, 10)}`}, avatar(C(id).who), h_('div', {class: 'gt-cmt-m'}, h_('b', {}, g.title(id)), h_('small', {}, `${C(id).who} committed ${Dev.ago(C(id).time)}`)), h_('code', {class: 'gt-sha'}, id.slice(0, 10)));
    /** What has changed between two trees, a box for every file. */
    const change = (a, b, note) => { const l = g.changed(a, b); return [h_('p', {class: 'st-sum'}, g.sum(a, b).trim()), l.map(p => { const L = patch_(p, a[p], b[p]).split('\n'), at = L.findIndex(q => /^@@/.test(q)); return box(h_('span', {class: 'gt-crumb'}, p), h_('pre', {class: 'gt-code st-diff'}, at < 0 ? '' : L.slice(at).map(q => h_('span', {class: {'+': 'st-add', '-': 'st-del', '@': 'st-at'}[q[0]] || ''}, q || ' ')).flatMap((e, i, all) => [e, note?.(L[at + i]) || null]))); })]; };
    /** What somebody has said, or done if [did]. */
    const said = ([who, t, did]) => h_('div', {class: 'gt-item st-said' + (did ? ' st-did' : '')}, avatar(who), h_('div', {}, h_(who === '303' ? 'a' : 'b', {class: 'gt-bold', go: who === '303' ? 'gitea/303' : undefined}, who), did ? ' ' + t : h_('p', {}, t)));
    if (/^commits/.test(sub)) { const b = sub.match(/^commits\/branch\/(.+)$/)?.[1], n = b && Object.keys(g.server).find(k => k.toLowerCase() === b.toLowerCase()) || 'main', l = g.past(g.server[n]); return page(box([h_('b', {}, `${l.length} Commit${l.length === 1 ? '' : 's'}`), h_('span', {}, 'branch: ' + n)], l.map(row))); }
    if (/^commit\//.test(sub)) {
      const id = g.full(sub.slice(7).toLowerCase()), known = id && [...Object.values(g.server), ...Object.values(g.pulls)].some(k => g.has(k, id)); if (!known) return page(box(h_('b', {}, '404'), h_('div', {class: 'gt-item'}, h_('p', {}, 'This commit does not exist in this repository.')))); const c = C(id), [t, , ...body] = c.msg.split('\n');
      return page(box([avatar(c.who), h_('b', {}, t)], h_('div', {class: 'gt-item'}, body.length ? h_('p', {}, body.join('\n')) : null, h_('small', {}, `${c.who} committed ${g.date(c.time).replace(/ \+\d+$/, '')} · ${id.slice(0, 10)}`, c.from.map(f => [' · parent ', h_('a', {go: `${base}/commit/${f.slice(0, 10)}`}, f.slice(0, 7))])))), change(c.from[0] ? g.tree(c.from[0]) : {}, c.tree));
    }
    if (sub === 'branches') return page(box(h_('b', {}, `${Object.keys(g.server).length} Branch${Object.keys(g.server).length === 1 ? '' : 'es'}`), Object.entries(g.server).map(([b, id]) => h_('button', {class: 'gt-row', go: `${base}/commits/branch/${b}`}, h_('span', {class: 'gt-ic'}, icon('code', 14)), h_('span', {class: 'gt-name'}, b), h_('span', {class: 'gt-msg'}, g.title(id)), h_('small', {class: 'gt-age'}, Dev.ago(C(id).time))))));
    if (tab === 'issues') return page(box(h_('b', {}, `${left} Open Issue${left === 1 ? '' : 's'}`), issues.map(([num, state, title, who, label, age, body]) => h_('div', {class: 'gt-item'}, h_('div', {class: 'gt-item-h'}, h_('span', {class: 'gt-badge ' + (state === 'open' ? 'open' : 'st-merged')}, state), h_('b', {}, `#${num} ${title}`), h_('span', {class: 'gt-lbl'}, label)), h_('p', {}, body), h_('small', {}, `opened ${age} by ${who}`), num === 11 && g.pulls[15] && !Dev.off ? said(['303', 'The graph is fine. It was only missing edges.']) : null))));
    if (tab === 'actions' && mine) {
      const all = Dev.off ? [] : Dev.builds.slice().reverse(), one = all.find(b => String(b.n) === sub.slice(8)), how = b => b.runs ? 'run' : Dev.result(b).bad.length ? 'bad' : 'ok', dot = b => h_('i', {class: 'st-dot ' + how(b)});
      if (!one) return page(box(h_('b', {}, 'Builds'), all.length ? all.map(b => h_('button', {class: 'gt-row gt-cmt st-go', go: `${base}/actions/${b.n}`}, dot(b), h_('div', {class: 'gt-cmt-m'}, h_('b', {}, g.title(b.id)), h_('small', {}, `#${b.n} pushed by ${b.mine ? 'you' : C(b.id).who}`)), h_('code', {class: 'gt-sha'}, b.id.slice(0, 10)))) : h_('div', {class: 'gt-item'}, h_('p', {}, 'There are no workflow runs yet.'))));
      const r = one.runs ? null : Dev.result(one), bad = r?.tests.filter(q => !q[1]).length, line = (t, c) => h_('span', {class: c}, t); return page(box([dot(one), h_('b', {}, `Build #${one.n} ${{run: 'is running', bad: 'failed', ok: 'passed'}[how(one)]}`), h_('a', {class: 'gt-sha', go: `${base}/commit/${one.id.slice(0, 10)}`}, one.id.slice(0, 10))], h_('pre', {class: 'gt-code st-diff'}, !r ? line('…', '') : r.bad.length ? r.bad.map(([p, n, t]) => line(`${p}${n ? `, line ${n}` : ''}: ${t}`, 'st-del')) : [r.tests.map(([n, ok, t]) => [line(`${ok ? 'ok    ' : 'FAILED'}  ${n}`, ok ? '' : 'st-del'), ok ? null : line('        ' + t, 'st-del')]), line(' ', ''), bad ? line(`${bad} test${bad > 1 ? 's' : ''} failed. Release kept.`, '') : null, line(`smartqrnav-1.9.${one.n}.apk`, 'st-add')])));
    }
    if (tab === 'pulls') {
      const item = (p, link) => h_(link ? 'button' : 'div', {class: 'gt-item' + (link ? ' st-go' : ''), go: link ? `${base}/pulls/${p.num}` : undefined}, h_('div', {class: 'gt-item-h'}, h_('span', {class: 'gt-badge ' + (p.merged ? 'st-merged' : p.closed ? 'st-shut' : 'open')}, p.merged ? 'merged' : p.closed ? 'closed' : 'open'), h_('b', {}, `#${p.num} ${p.title}`), !p.merged && !p.closed && p.bad.length ? h_('span', {class: 'gt-lbl warn'}, 'Merge conflict') : null), h_('small', {}, `${p.from} → ${p.to} · opened ${p.num === 15 ? 'at 03:03' : Dev.ago(C(p.id).time)} by `, p.who === '303' && !link ? h_('a', {go: 'gitea/303'}, '303') : p.who), h_('p', {}, p.body));
      const nb = sub.match(/^compare\/main\.\.\.(.+)$/i)?.[1].toLowerCase(), b = nb && mine && Dev.spare.find(q => q.toLowerCase() === nb);
      if (b) {
        const id = g.server[b], d = Dev.draft?.b === b ? Dev.draft : Dev.draft = {b, t: g.title(id), text: ''}, t = h_('input', {'aria-label': 'Title', autocomplete: 'off'}), s = h_('textarea', {'aria-label': 'Text', rows: '4'}), f = h_('form', {class: 'gt-item st-new'}, t, s, h_('button', {class: 'st-btn go'}, 'Create Pull Request')); t.value = d.t; s.value = d.text; t.oninput = () => { d.t = t.value; }; s.oninput = () => { d.text = s.value; }; f.onkeydown = e => e.stopPropagation(); f.onsubmit = e => { e.preventDefault(); Dev.ask(b, t.value, s.value); };
        return page(box(h_('span', {class: 'gt-crumb'}, `${b} → main`), f), change(g.tree(g.fork(main, id)), g.tree(id)));
      }
      const p = pulls.find(q => String(q.num) === sub.slice(6)); if (!p) return page(box(h_('b', {}, `${open.length} Open Pull Request${open.length === 1 ? '' : 's'}`), pulls.map(q => item(q, true)), mine ? Dev.spare.map(b => h_('div', {class: 'gt-item st-new'}, h_('b', {}, b), h_('button', {class: 'st-btn go', go: `${base}/compare/main...${b}`}, 'New Pull Request'))) : null));
      return page(box(h_('span', {class: 'gt-crumb'}, `${p.from} → ${p.to}`), item(p)), change(g.tree(p.base), g.tree(p.id), p.num === 15 ? l => /^\+.*cost=0\)/.test(l) ? h_('span', {class: 'st-note'}, said(['303', 'It costs something. I didn\'t know what to write.'])) : null : null), Dev.talk(p).length ? h_('div', {class: 'gt-box'}, Dev.talk(p).map(said)) : null,
        p.merged || Dev.off ? null : h_('div', {class: 'gt-box'}, p.closed ? null : p.bad.length ? h_('div', {class: 'gt-item'}, h_('b', {}, 'This branch has conflicts that must be resolved.'), p.num === 15 ? h_('code', {}, 'git fetch origin pull/15/head:way-home') : p.bad.map(q => h_('span', {class: 'gt-crumb'}, q))) : h_('div', {class: 'gt-item'}, h_('button', {class: 'st-btn go', on: () => Dev.merge(p)}, p.mine ? 'Merge Pull Request' : 'Merge')), p.num === 15 ? h_('div', {class: 'gt-item'}, h_('button', {class: 'st-btn', on: () => Dev.shut(!p.closed)}, p.closed ? 'Reopen' : 'Close')) : null), p.mine && p.merged && g.server[p.from] && g.has(main, g.server[p.from]) ? h_('div', {class: 'gt-box'}, h_('div', {class: 'gt-item'}, h_('button', {class: 'st-btn', on: () => Dev.cut(p.from)}, 'Delete Branch'))) : null);
    }
    /** The files below a folder ('' for all), folders first. */
    const files = dir => { const seen = new Map(); for (const p of Object.keys(T).filter(q => q.startsWith(dir)).sort()) { const n = p.slice(dir.length).split('/')[0]; seen.set(n, seen.get(n) || p !== dir + n); } return [...seen].sort((a, b) => b[1] - a[1]).map(([n, folder]) => { const id = Dev.last(g, main, dir + n); return h_('button', {class: 'gt-row', go: `${base}/src/${dir + n}`}, h_('span', {class: 'gt-ic ' + (folder ? 'dir' : 'file')}, icon(folder ? 'folder' : 'file', 14)), h_('span', {class: 'gt-name'}, n), h_('span', {class: 'gt-msg'}, g.title(id)), h_('small', {class: 'gt-age'}, Dev.ago(C(id).time))); }); };
    if (/^src\//.test(sub)) { const s = sub.slice(4).toLowerCase(), p = Object.keys(T).find(q => q.toLowerCase() === s), dir = !p && Object.keys(T).find(q => q.toLowerCase().startsWith(s + '/')), at = p || dir?.slice(0, s.length) || sub.slice(4), up = at.includes('/') ? `${base}/src/${at.slice(0, at.lastIndexOf('/'))}` : base; return page(box([h_('button', {class: 'gt-back', go: up}, '← ' + (at.includes('/') ? at.slice(0, at.lastIndexOf('/')) : g.name)), h_('span', {class: 'gt-crumb'}, '/ ' + at)], p ? h_('pre', {class: 'gt-code'}, T[p].replace(/\n$/, '')) : dir ? files(at + '/') : h_('div', {class: 'gt-item'}, h_('p', {}, 'The requested file path does not exist.')))); }
    const top = C(main), langs = Dev.langs(T), size = Object.values(T).reduce((n, t) => n + t.length, 0), side = h_('aside', {class: 'gt-side'}, h_('h4', {}, 'Description'), h_('p', {}, G.ABOUT[g.name]), h_('div', {class: 'gt-meta'}, T['README.md'] ? h_('button', {class: 'gt-link', go: `${base}/src/README.md`}, icon('file', 13), 'Readme') : h_('span'), h_('span', {}, `${Math.max(1, Math.round(size / 1024))} KiB`)), langs.length ? [h_('h4', {}, 'Languages'), h_('div', {class: 'gt-lbar'}, langs.map(([, pct, col]) => h_('i', {style: `width:${pct}%;background:${col}`}))), h_('div', {class: 'gt-lgd'}, langs.map(([n, pct, col]) => h_('span', {}, h_('i', {style: `background:${col}`}), `${n} ${pct}%`)))] : null);
    return [topbar, head, tabs, h_('div', {class: 'gt-grid'}, h_('div', {class: 'gt-main'},
      h_('div', {class: 'gt-sum'}, h_('button', {go: `${base}/commits`}, h_('b', {}, String(past.length)), past.length === 1 ? ' Commit' : ' Commits'), h_('button', {go: `${base}/branches`}, h_('b', {}, String(Object.keys(g.server).length)), Object.keys(g.server).length === 1 ? ' Branch' : ' Branches'), h_('span', {}, h_('b', {}, '0'), ' Tags')),
      h_('div', {class: 'gt-bar'}, h_('button', {class: 'gt-pill', go: `${base}/branches`}, 'main'), h_('span', {class: 'gt-crumb'}, g.url)),
      h_('div', {class: 'gt-box'}, h_('button', {class: 'gt-headcmt st-go', go: `${base}/commit/${main.slice(0, 10)}`}, avatar(top.who), h_('b', {}, top.who), h_('code', {class: 'gt-sha'}, main.slice(0, 10)), h_('span', {class: 'gt-hmsg'}, g.title(main)), h_('small', {}, Dev.ago(top.time))), files('')),
      T['README.md'] ? h_('article', {class: 'gt-readme'}, h_('div', {class: 'gt-box-h'}, icon('file', 14), h_('b', {}, 'README.md')), h_('div', {class: 'gt-rm-b'}, this.readme(T['README.md']))) : null), side)];
  }
  /** Headings, lists, `code` and ~~struck~~ lines of a README, as nodes. */
  readme(t) { const line = s => s.split(/(`[^`]+`|~~[^~]+~~)/).map((q, i) => !(i % 2) ? q : q[0] === '`' ? h_('code', {}, q.slice(1, -1)) : h_('s', {}, q.slice(2, -2))); return t.trim().split(/\n{2,}/).map(b => { const l = b.split('\n'), m = b.match(/^(#{1,3}) (.*)$/m); if (m && l.length === 1) return h_(['h1', 'h3', 'h3'][m[1].length - 1], {}, line(m[2])); if (l.every(q => /^[-*] /.test(q))) return h_('ul', {}, l.map(q => h_('li', {}, line(q.slice(2))))); return h_('p', {}, l.flatMap((q, i) => [i ? h_('br') : null, ...line(q.replace(/^#+ /, ''))])); }); }
  /** Strictly hidden Easter egg: only opens if the player types "punit.click" directly into the address bar. */
  at_punit() {

    const css = `
      .pc-wrap{min-height:100%;background:#ffffff;background-image:linear-gradient(#eef3fa 1px,transparent 1px),linear-gradient(90deg,#eef3fa 1px,transparent 1px);background-size:28px 28px;color:#111;font:14px/1.45 "Comic Sans MS","Segoe UI",Hind,sans-serif;position:relative;overflow-x:hidden}
      .pc-load{position:absolute;inset:0;z-index:9;background:#fff;display:grid;place-content:center;justify-items:center;gap:10px;padding:24px;transition:opacity .45s}
      .pc-load.gone{opacity:0;pointer-events:none}
      .pc-spin{width:54px;height:54px;border-radius:50%;border:6px solid #eee;border-top-color:#ff3366;border-right-color:#33aaff;animation:pcSpin .75s linear infinite}
      @keyframes pcSpin{to{transform:rotate(360deg)}}
      .pc-rain-bar{height:8px;background:linear-gradient(90deg,#ff2e2e,#ff9900,#ffe100,#1fd15a,#1e90ff,#9b30ff,#ff2e2e)}
      .pc-nav{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;padding:8px 14px;background:#fff8dc;border-bottom:3px solid #1e90ff;font-size:12px;font-weight:700}
      .pc-nav span{padding:3px 7px;background:#fff;border:1px solid #999;cursor:default}
      .pc-nav .pc-cv{margin-left:auto;background:#1e90ff;color:#fff;border:2px solid #000;box-shadow:3px 3px 0 #ff2e2e;transform:rotate(1.6deg)}
      .pc-marq{background:#111;color:#ffee44;font:700 11.5px/1.9 monospace;letter-spacing:.08em;text-align:center;border-bottom:2px dashed #ff44aa}
      .pc-in{max-width:860px;margin:0 auto;padding:18px 14px 36px;display:grid;gap:20px}
      .pc-ai{margin:0 0 -10px;padding:5px 10px;background:#fff3cd;border:1px dashed #b58900;color:#6e5200;font:italic 12px/1.3 "Segoe UI",sans-serif;width:fit-content}
      .pc-hero{display:grid;grid-template-columns:255px 1fr;gap:20px;align-items:center;background:#fff;border:3px solid #111;box-shadow:7px 7px 0 #1e90ff;padding:18px 18px 22px;position:relative}
      @media(max-width:620px){.pc-hero{grid-template-columns:1fr}}
      .pc-pic-box{position:relative;transform:rotate(-2.2deg);border:4px solid #111;background:#fffae6;padding:6px;box-shadow:5px 5px 0 #ff3366}
      .pc-pic-box canvas.shot{display:block;width:100%;height:210px;object-fit:cover;background:#d8e6f5}
      .pc-cap{font-size:10.5px;text-align:center;margin-top:4px;font-weight:700;color:#333}
      .pc-stk{position:absolute;padding:3px 8px;font:800 10px/1.2 "Segoe UI",sans-serif;border:2px solid #000;box-shadow:2px 2px 0 #000;white-space:nowrap;z-index:2}
      .pc-stk.a{top:-12px;left:-10px;background:#ffe100;color:#000;transform:rotate(-8deg)}
      .pc-stk.b{bottom:-10px;right:-16px;background:#22c55e;color:#fff;transform:rotate(6deg)}
      .pc-stk.c{top:10px;right:-18px;background:#ff2e63;color:#fff;transform:rotate(11deg)}
      .pc-rainbow{margin:6px 0 8px;font:900 clamp(24px,3.6vw,38px)/1.03 Impact,"Arial Black","Segoe UI",sans-serif;letter-spacing:.01em;background:linear-gradient(90deg,#ff2222,#ff8800,#d8b800,#17b852,#1e7eff,#8f28ff);-webkit-background-clip:text;background-clip:text;color:transparent;transform:rotate(-.8deg);display:inline-block}
      .pc-hero p{margin:6px 0 0;color:#222;font-size:13.5px}
      .pc-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:10px}
      .pc-stat{border:2px solid #111;padding:8px 6px;text-align:center;background:#fefefe}
      .pc-stat:nth-child(2){transform:translateY(5px) rotate(1deg);background:#fff4f4}
      .pc-stat:nth-child(3){transform:translateY(-3px) rotate(-1deg);background:#f2f8ff}
      .pc-stat b{display:block;font:900 20px/1.05 "Segoe UI",sans-serif;color:#1e56d9}
      .pc-stat small{font:700 9.5px/1.2 "Segoe UI",sans-serif;color:#444}
      .pc-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(235px,1fr));gap:14px;align-items:start}
      .pc-card{background:#fff;border:2.5px solid #111;box-shadow:5px 5px 0 #9b30ff;padding:10px;display:grid;gap:6px}
      .pc-card:nth-child(2){transform:rotate(1.1deg);box-shadow:5px 5px 0 #1fd15a}
      .pc-card:nth-child(3){transform:rotate(-.9deg);box-shadow:5px 5px 0 #ff8800}
      .pc-card canvas.shot{display:block;width:100%;height:132px;object-fit:fill;border:2px solid #333;background:#d8e6f5}
      .pc-broken-img{height:112px;border:2px dashed #999;background:#f4f4f4;display:grid;place-content:center;justify-items:center;gap:4px;font:11px monospace;color:#666}
      .pc-broken-img b{display:inline-grid;place-items:center;width:24px;height:24px;border:2px solid #c00;color:#c00;background:#fff;font:900 14px/1 sans-serif}
      .pc-card h3{margin:0;font:800 15px/1.2 "Segoe UI",sans-serif;color:#111}
      .pc-card p{margin:0;font-size:12.5px;color:#333}
      .pc-tags{display:flex;flex-wrap:wrap;gap:4px;margin:2px -12px 0 0}
      .pc-tags span{font:700 10px/1.4 monospace;padding:2px 6px;background:#111;color:#ffee44;border-radius:3px}
      .pc-skbox{background:#fff;border:3px solid #111;box-shadow:6px 6px 0 #ff8800;padding:14px 16px;overflow:visible}
      .pc-skbox h2{margin:0 0 10px;font:900 18px/1 "Arial Black",sans-serif;color:#1e56d9;text-transform:uppercase}
      .pc-sk{display:grid;gap:10px}
      .pc-row b{display:block;font:700 12.5px/1.2 monospace;color:#111;margin-bottom:2px}
      .pc-track{height:12px;border:2px solid #111;background:#eee;overflow:visible}
      .pc-track i{display:block;height:100%}
      .pc-contact{background:#e9f4ff;border:2.5px solid #1e56d9;padding:12px 14px;display:flex;flex-wrap:wrap;gap:14px 26px;font-size:12.5px}
      .pc-foot{border-top:3px solid #111;background:#222;color:#eee;padding:13px 16px;font:12px/1.4 "Segoe UI",sans-serif;display:flex;flex-wrap:wrap;gap:8px;justify-content:space-between}
      .pc-foot em{color:#9fd8ff;font-style:normal}
    `;
    const skill = (lbl, pct, col) => h_('div', {class: 'pc-row'},
      h_('b', {}, lbl + pct + '%'),
      h_('div', {class: 'pc-track'}, h_('i', {style: `width:${pct}%;background:${col}`})),
    );
    const load = h_('div', {class: 'pc-load'},
      h_('div', {class: 'pc-spin'}),
      h_('small', {}, 'LOADING PORTFOLIO.HTML (99.4%) — DO NOT CLOSE TAB'),
    );
    setTimeout(() => load.classList.add('gone'), 1050);

    return h_('div', {class: 'pc-wrap'},
      h_('style', {}, css),
      load,
      h_('div', {class: 'pc-rain-bar'}),
      h_('div', {class: 'pc-nav'},
        h_('span', {}, '🏠 HOME'),
        h_('span', {}, 'ABOUT'),
        h_('span', {}, 'MY WORKS'),
        h_('span', {}, 'CONTACT ME'),
        h_('span', {class: 'pc-cv'}, 'Download_Resume_FINAL_2(1).pdf'),
      ),
      h_('div', {class: 'pc-marq'}, '★ ONLINE NOW • CALL FOR SOURCE CODE LINK • BEST VIEWED ON LIGHT MODE ★'),
      h_('div', {class: 'pc-in'},
        h_('p', {class: 'pc-ai'}, 'Sure! Here is a catchy rainbow hero section tailored for your personal developer portfolio:'),
        h_('section', {class: 'pc-hero'},
          h_('div', {class: 'pc-pic-box'},
            h_('span', {class: 'pc-stk a'}, '🏆 1ST PRIZE WINNER'),
            h_('span', {class: 'pc-stk b'}, '✓ 100% VERIFIED'),
            h_('span', {class: 'pc-stk c'}, 'PHP GURU'),
            typeof Desk !== 'undefined' && Desk.photo ? Desk.photo('x_oc_stage') : null,
            h_('div', {class: 'pc-cap'}, 'Receiving 1st prize on stage (real photo)'),
          ),
          h_('div', {},
            h_('div', {class: 'pc-rainbow'}, 'WELCOME TO PINTU’S OFFICIAL WEBSITE!!'),
            h_('p', {}, 'Dedicated logic thinker crafting high-impact web portals, end-to-end backend ecosystems, and award-winning digital solutions in bright crisp light mode.'),
            h_('div', {class: 'pc-stats'},
              h_('div', {class: 'pc-stat'}, h_('b', {}, '12+'), h_('small', {}, 'EVENTS & TALKS')),
              h_('div', {class: 'pc-stat'}, h_('b', {style: 'color:#e11d48'}, '6+'), h_('small', {}, 'PORTALS MADE')),
              h_('div', {class: 'pc-stat'}, h_('b', {style: 'color:#15803d'}, '99.9%'), h_('small', {}, 'WORKS ON MY PC')),
            ),
          ),
        ),
        h_('section', {class: 'pc-grid'},
          h_('article', {class: 'pc-card'},
            typeof Desk !== 'undefined' && Desk.photo ? Desk.photo('gate') : null,
            h_('h3', {}, 'Campus Roll Call Portal'),
            h_('p', {}, 'Built end-to-end attendance portal with daily logs, neat database columns, and clean reports.'),
            h_('div', {class: 'pc-tags'}, h_('span', {}, '#DJANGO'), h_('span', {}, '#SOLO_BUILD'), h_('span', {}, '#NO_ERRORS')),
          ),
          h_('article', {class: 'pc-card'},
            typeof Desk !== 'undefined' && Desk.photo ? Desk.photo('x_oc_stall') : null,
            h_('h3', {}, 'Open Source Club Portal'),
            h_('p', {}, '1st prize Python web portal. Not uploaded online — call me for zip folder after approval.'),
            h_('div', {class: 'pc-tags'}, h_('span', {}, '#OPEN_SOURCE_CLUB'), h_('span', {}, '#PYTHON'), h_('span', {}, '#PATENT_SOON')),
          ),
          h_('article', {class: 'pc-card'},
            h_('div', {class: 'pc-broken-img'}, h_('b', {}, '×'), h_('span', {}, 'prize_final_v2_REAL.jpg')),
            h_('h3', {}, 'Smart Login Helper'),
            h_('p', {}, 'Instant back-office OTP lookup whenever SMS takes too long to reach the phone.'),
            h_('div', {class: 'pc-tags'}, h_('span', {}, '#CORE_PHP'), h_('span', {}, '#OTP_READY'), h_('span', {}, '#SECURE_99%')),
          ),
        ),
        h_('section', {class: 'pc-skbox'},
          h_('h2', {}, 'My Skills (Self Rated)'),
          h_('div', {class: 'pc-sk'},
            skill('Core PHP', 94, '#16a34a'),
            skill('MySQL Tables', 91, '#0284c7'),
            skill('Python & Django', 86, '#7c3aed'),
            skill('Git & Branching', 97, '#e11d48'),
            skill('Poster / Banner Design', 106, '#f59e0b'),
          ),
        ),
        h_('section', {class: 'pc-contact'},
          h_('div', {}, h_('b', {}, 'DESK: '), 'Startup Room, Ground Floor'),
          h_('div', {}, h_('b', {}, 'EMAIL: '), 'pintu@xielit.example'),
          h_('div', {}, h_('b', {}, 'HOURS: '), 'Daytime only (no late nights)'),
        ),
      ),
      h_('div', {class: 'pc-rain-bar'}),
      h_('footer', {class: 'pc-foot'},
        h_('span', {}, '© 2026 Pintu. All Rights Reserved.'),
        h_('em', {}, 'Certainly! Here is a clean responsive footer styled with Glassmorphism v4.'),
      ),
    );
  }
  at_page(k) { return {canteen: () => h_('article', {class: 'text'}, h_('h1', {}, 'XIELIT Canteen Unofficial Review'), h_('p', {}, 'Samosas: 9/10 when fresh, 4/10 after Dipu leaves one in his bag. Tea: surprisingly good after 4 PM.'), h_('p', {}, 'Fish: only till 1:15 pm. After that, dal.'), h_('p', {}, 'First-floor pantry coffee: technically free, spiritually expensive.')), coffee: () => h_('article', {class: 'text'}, h_('h1', {}, 'Xlog · How to Actually Use the 3rd-Floor Espresso Machine'), h_('p', {class: 'dim'}, 'Posted by Tuli · Executive Pantry Notes · 3 min read'), Desk.photo('coffee'), h_('h2', {}, '1. Start with the beans'), h_('p', {}, 'Never touch a cup first. On the left marble counter sit three roast pouches: Xtarbuks (dark punch), Xestle (smooth steady blend), and Xontinental (bold all-rounder). Aim at a bag to scoop whole beans.'), h_('h2', {}, '2. Grind fresh'), h_('p', {}, 'Pour the scoop into the grinder hopper and start grinding. The housing vibrates and releases light roast smoke while the burrs crush the beans fine.'), h_('h2', {}, '3. Dose, tamp, and lock 45°'), h_('p', {}, 'Lift the chrome portafilter from the mat, hold it under the grinder chute to catch fresh grounds, set it back, and press down flat with the wooden tamper. Lift it again and twist-lock it 45° into the left group head.'), h_('h2', {}, '4. Optional flush, then choose a cup and pull'), h_('p', {}, 'Press the Shot Button once with no cup under the spout for a quick preheat flush. Then pick a physical cup on the right: Espresso Cup (porcelain), Coffee Mug (ceramic), or Takeaway Cup (paper with lid). Hit the Shot Button to watch the 9-bar dial climb and twin honey-brown streams pour with steam.'), h_('h2', {}, '5. Steam wand and spent puck'), h_('p', {}, 'Tap the steam wand on the right to purge condensation or froth milk in the steel pitcher with billowing steam. When you pick up your drink, knock the spent puck out of the group head for the next person.'), h_('h2', {}, 'Warning: gravity hates porcelain'), h_('p', {}, 'If you sprint and stumble while carrying the ceramic Mug or porcelain Espresso Cup, it shatters into floor shards. Carry the Takeaway Cup if you are running late.'), h_('p', {}, 'Prefer watching it done? ', h_('a', {go: 'xoutube/coffee', href: '#', onclick: 'return false'}, 'Watch the Xoutube demo from the 3rd-floor pantry.')), h_('p', {class: 'dim'}, 'P.S. Do not drink anything that is already steaming on that counter after 03:03.')), cricket: () => h_('article', {class: 'text'}, h_('h1', {}, 'How to survive Pintu’s 5 PM cricket'), h_('p', {}, '1. Do not make eye contact at 16:55.'), h_('p', {}, '2. Never agree to be the stump. You will be the stump twice.'), h_('p', {}, '3. If the ball hits the solar lamp, blame physics.'), h_('p', {}, '4. The black dog is already on the team. His name is Hey.')), smartqrnav: () => h_('article', {class: 'text'}, h_('h1', {}, 'SmartQrNav'), h_('p', {}, 'A guide that talks. You hold the phone, it tells you where to go. For everybody, and first of all for people who can’t see.'), h_('p', {}, 'A startup project from the NGIN group. Two people mainly developed it.'), h_('h2', {}, 'Questions'), h_('p', {}, h_('b', {}, 'Who are they? '), 'Sorry, we can’t disclose that.'), h_('p', {}, h_('b', {}, 'Why does the detector find people in empty rooms? '), 'It is a prototype.'), h_('p', {}, h_('b', {}, 'Is it a prototype? '), 'No.')), jacket: () => h_('article', {class: 'text'}, h_('h1', {}, 'How to get wax out of a blue jacket'), h_('p', {}, 'Step 1: ask yourself whose jacket it is.'), h_('p', {}, 'Step 2: brown paper and a warm iron.'), h_('p', {}, 'Step 3: if there is a name in the collar, and it is yours, stop here and leave the building.')), leave: () => h_('article', {class: 'text'}, h_('h1', {}, 'how to resign so that they really let you go'), this.talk([['asker', 'they say “of course” and then nothing happens. third time now'], ['best answer', 'Do it by phone. From far away. In daylight.'], ['asker', 'they asked me to stay for one photo'], ['best answer', 'are you still there?'], ['best answer', 'hello?']]))}[k]?.() || this.at_xoogle(k); }
}
