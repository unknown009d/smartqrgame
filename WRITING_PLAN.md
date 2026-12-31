# How people and papers talk: plan for the rewrite

Goal: the campus sounds like a real institute in Agartala. Nobody should have to work out what a sentence says. They may still wonder what it means.

**Status, 2026-12-31: all 14 batches are in the game. Papers are in handwriting as before; the typed look for office papers was never decided. The tables in section 4 say "now" for what was there before. Not touched on purpose: what the app says (`phone.js`) and the texts of the presentation tours in `main.js`. This file stays as the guide for new lines.**

| Decided by the owner | Still open (what this plan assumes) |
|---|---|
| Plain Indian English instead of clever one-liners; the first eight samples (section 5, A) are "much better" | The rest of the visit after Last Day in the new tone |
| Hindi and Bengali are both mixed in | Which words, and who says "bhai", "dada", "bro" (section 2) |
| Joy's biscuit jokes are annoying, and one doesn't know what to answer | The other people's profiles (section 3) |
| The clues become a bit easier to understand | Typed look for office papers (section 4) |

Read first: `HANDOVER.md`, sections 2 and 3 (the story and the owner's rules). They win over this file.

---

## 1. Voice guide

**The test for every line:** would somebody say this in the canteen, to a colleague, without thinking? And can one answer it?

Do:
- Short everyday sentences, one thought each. Aim for under 90 characters.
- Ask something back: "Had lunch?", "You're going now?", "What happened?"
- Talk about what people here talk about: lunch, tea, the bus, rain, power cuts, leave, attendance, exams, the slow server, who is absent today.
- Normal habits of Indian English, one at a time: "since morning", "also" at the end, "only" for stress, "na?", "He is on leave today", "Tell me", "Come, sit".
- A joke may come from the situation: "Restart it." / "Three times I did."

Don't:
- No punchline one has to work out ("We call it Tuesday.").
- No poetic or film-trailer lines by day ("One of us will stop one day.").
- No British or German turns: "heading out", "mind the mat", "rather", "one more", "the usual", "I'd like to know", "Good day".
- No caricature: no "do the needful" in talk, not "only" and "na" in the same sentence, no broken grammar for a laugh. Nobody is funny because of how they speak.
- No sentence that explains what one sees. No stage directions, no emojis.
- Never say or write WHY it is the player. That rule stays.

Before and after, the same thought:
- "He's on his second tea." → "He already had tea two times."
- "They said five minutes. They didn't say which five." → "They told me five minutes. It's four hours now."

## 2. Hindi and Bengali

- Latin letters only. (`murmur.js` gives no voice to a line without a-z, and the subtitles are read by everybody.)
- One word in about every third line, never two in one sentence. The line must be clear without knowing the word.
- Only from this list, until the owner adds to it:

| Word | Use |
|---|---|
| arre | surprise, at the start |
| na | at the end, "right?" or "please" |
| accha | "I see", "okay" |
| yaar | among friends |
| chalo / cholo | "come, let's go" (Hindi / Bengali) |
| bas | "enough", "that's all" |
| pakka | "sure", "promise" |
| dada, didi | to somebody older, to staff and guards; "Bikram da", "Rupa di" after a name |
| bhai | among the students |
| bro | Pintu, and students to the player |

- None at all: the Boss, the Assistant in front of him, office papers, news, the app's voice.
- The five Hindi error texts in `bio.js` stay as they are.

## 3. Who talks how

Names in brackets are how the code calls them. Sample lines are the standard for the tone, not a full list.

| Who | How | Three lines |
|---|---|---|
| **Joy** (he) | Lunch, bus, slow laptop, office gossip. Warm, asks a lot. Bengali more than Hindi. Biscuits at most once in the whole game | "Arre, you came! Had lunch?" / "Cholo, before the fish finishes." / "You heard? Tomorrow the server is down again." |
| **Mampi** (she) | Design, dry, but in plain words. Teases Joy | "They want the logo bigger. Again." / "Don't touch the screen na, I just cleaned it." / "Joy, let them sit first." |
| **Bikram** (he) | Older, few words, a bit tired, kind underneath | "Morning." / "Sit. You had tea?" / "Take your charger today. Don't forget." |
| **Pintu** (he) | Very friendly, "bro", worries whether one is fine. Backend, notebook, cricket. Never a technical word that isn't explained by the sentence itself | "Bro, everything fine na? Did you eat?" / "Our app is giving too many turns na?" / "Evening cricket, come!" |
| **Dipu** (he) | Student, talks fast, a bit scared, says "bhai" | "Bhai, attendance is 68 only." / "I'm not going up there." / "Give na, two minutes." |
| **Rana** (he) | Student, films everything, shows off, then backs out | "I'll go, what's there?" / "Wait, let me switch on the camera." / "Today I have fever actually." |
| **Rupa** | Reception. Polite, quick, has said it a hundred times | "Yes, tell me?" / "Please sign here, with time." / "Sir is in a meeting, please sit." |
| **Tuli** (she) | On the sofa, waiting for the interview since morning | "You're also waiting?" / "They told me five minutes. It's four hours now." / "Is there any coffee here?" |
| **Hradhe** | Already sounds right. Small corrections only | |
| **Mr. Saha** (he) | Librarian. Low voice, strict about books, old-fashioned English | "Slowly, please. People are reading." / "This one you had to return last month." / "We close at six. Come tomorrow." |
| **Guard** | Friendly, practical, speaks simple English | "Yes yes, go." / "Everybody has to be out by eleven." / "At night I don't go inside. I check from here." |
| **Hostel guard** | Rules, afraid of the warden | "Hostel ID card?" / "Without card not allowed. Warden will ask me only." / "Visitors Sunday only." |
| **Sweeper** | Like an aunt | "Careful, it's wet there." / "You ate something?" / "Daily I clean, daily it's the same." |
| **Woman** (on the road) | Calm, simple, says "dear". The fortune scene keeps its nonsense words | |
| **Boss** (`Boss`) | Formal, busy, polite at first. Full sentences | "Yes, what is it?" / "Give it to my assistant, please." / "This is not your concern." |
| **Assistant** (she) | "Sir" in nearly every sentence, repeats what he said more politely | "Sir, the car has come." / "Sir is busy now. Please come later." / "I'll note it down, sir." |
| **Officer** | Files, signatures, lunch | "Keep it there." / "One more signature is needed." / "Come after lunch." |
| **Teacher** | Class voice | "Yes? Class is going on." / "Page forty, everybody." / "Attendance is short, please note." |
| **Student, reader** | As Dipu and Rana, but shy | "Is the class cancelled?" / "Exam is on Tuesday. I started today." |
| **Nayan** (new) | Eager, says "sir" to everybody | "Sir, good morning!" / "Sir, I have a small doubt." / "I came at nine, sir." |
| **Ma** (chat) | Food, health, when are you coming | "Did you eat?" / "Don't sit so late." / "When are you coming home?" |
| **Me** (the player) | The same plain English, short: what fits on the wheel, up to about 45 characters | "What happened?" / "Not yet. You?" / "Okay, I'm also leaving." |

**At night** sentences get shorter and the jokes stop. Bengali or Hindi only when somebody is scared ("Arre, who is there?").

**Every line one meets in a talk needs a real answer.** On 2026-12-31, 12 of Joy's 23 own lines, 14 of Mampi's and 14 of Bikram's had none. For each line: write two answers one would really give, each with a reply; or make the line a question the general answers fit; or delete it. Fewer lines that can be answered are better than many that can't.

`AnswersAny` in `answers.js` holds the general answers ("Good to know.", "Really?"). They are used when a line has none of its own, so rewrite them first. `hi` is empty there: that is why nothing can be said to a greeting.

## 4. Papers

A paper is something that really lies about in an Indian government institute. No bets on a form, no tailor's receipts, no "Survey".

**Rules**
- At most 260 characters. A held paper has room for about 19 rows of 26 characters and hides the rest (the five longest models here were tried in the game on 2026-12-31 and fit). Lying on a table it shows only the first 10 rows or so, so the heading and the first sentence must make sense alone.
- Dates only through `Eve`: `${Eve.eve}` is today ("31st"), `${Eve.day}` the morning it happens, `${Eve.eveLong}` "31 December". The text then needs backticks.
- Office papers: complete, polite, a little stiff, `Sd/-` at the end. The strange thing stands there as if it were normal.
- Handwritten chits stay handwritten: half a sentence, no heading.
- The word "sacrifice" goes. "Annual programme" is the office's word for it.
- One strange thing per paper.

**Kinds, each with a model**

| Kind (`who`) | Model text |
|---|---|
| `CIRCULAR` | All concerned are to assemble at the usual place at 4:00 am on `${Eve.day}`. Attendance is compulsory. Shiny items are not allowed. / The person concerned need not be informed. / Sd/- |
| `NOTICE` | It is to inform all that the photo wall is not a list. Taking pictures of it is not allowed. / By order |
| `UNDERTAKING` | I, Rana, was found in the Admin lobby at 3:03 am. It was for a bet of Rs. 200 and one biryani. I will not repeat the same. / Sd/- Rana / Warden: Boy has fever since that night. Parents informed. |
| `REQUISITION SLIP` | 1. Blazer, blue: 1 no. / 2. Dark glasses: 1 no. / 3. Rope, long: 1 no. / Purpose: annual programme / Size: as per ID card photo / To be returned: not required |
| `NIGHT DUTY REGISTER` | 2:10 Light on in 2nd floor. Went up and switched off. / 2:25 Light again on. Switched off. / 2:40 One lady at the window. Told her to come down. / 2:41 She is coming down. / From tomorrow I will do gate duty only. |
| `GATE REGISTER` | 11 persons went up. / 10 persons came down. / Counted two times. |
| `LEAVE APPLICATION` | To the Boss. / Sir, I beg to state that I cannot attend office on `${Eve.day}` due to urgent work at home. Every year I have urgent work on this day. / Kindly grant. |
| `ATTENDANCE` | Present: 30 / Counted: 31 / Counted again: 31 / Written: 30 |
| `COMPLAINT REGISTER` | Complaint: Lift is going to 2nd floor at night by itself. / Action taken: Mechanic came. Mechanic is not picking up phone now. |
| `LOST AND FOUND` | Charger, white / Charger, black / Charger, black / Umbrella / Charger / Nobody came to collect. |
| `MESS NOTICE` | On `${Eve.day}` breakfast will start at 9. / Please note: one plate less. |
| Practical copy (no heading) | Exp. No. 5. A corridor is 24 m long. Somebody is walking behind you at your own speed. / When will you turn back? (2 marks) |
| Printed group message (no heading) | *Forwarded* / Dear all, please carry phone with full charge if working late. Don't ask why. Share with new joiners also. |
| Chit (no heading) | keep phone ON. it doesn't like the light. |

**Typed look (needs the owner's yes).** All papers use a handwriting font on ruled paper. That fits chits and registers, not a circular. If wanted: a field `p: 1` on office papers, and a typewriter-like font without lines for them in `Lore.sheet` (`lore.js`) and `.hr-note` (`bag.css`, `art-ui.css`; `Bag.build3d` sets the class). This is the only code change in this plan.

**What every clue must still say.** `k` stays as it is on every paper.

| `k` | After reading, one must know | Papers that carry it now (first words) → new kind |
|---|---|---|
| `four` | Something happens at 4 in the morning, everybody comes, one person is given away | "Gather at 4" → chit · "The names were read out" → diary page · "Meeting at 4 am" → circular · "Recipe for tea" → pantry note, tea for 30 at 4 am · "If you find this" → chit, own writing · "Canteen" → mess notice · "Went up: 11" → gate register |
| `charger` | People go back for their charger and don't return | "DON'T FORGET" → chit, stays · "Lost and found" → stays, new wording · "Phone message" → printed message from one's own number · "S. was here" → chit |
| `303` | At 3:03 something happens on the second floor; students dare each other | "3:03 3:03" → chit, "it's not the clock" · "Bet" → undertaking |
| `chair` | One chair in this year's photo is empty and meant for somebody | "Photo order" → work order: 10 chairs, 9 persons · "who sits on the last chair?" → chit · "Notice" → notice · "27 = 3 × 3 × 3" → Pintu's rough page, same sums · "Tailor" → requisition slip "Blazer, blue: 1 no. Chair, extra: 1 no." (the one with rope and glasses replaces "Tailor's receipt", which has no `k`) |
| `glasses` | One person a year wears dark glasses, and is gone the next year | "To the photographer" → office note · "Greetings from home!" → inland letter · "Optician" → optician's bill, paid by office · "Why did the office give me a white cane?" → own writing |
| `walk` | Something walks there at night; the office says it's a drunk man | "Security log" → night duty register · "IT IS A DRUNK MAN" → instruction to staff · "The third step" → chit · "Contrast check" → test sheet · "Lift, notice" → complaint register |
| `phone` | It stays away as long as the phone is on | "IT service desk" → complaint register, computer section · "keep the phone ON" → chit · "Test sheet, start button" → test sheet |

The other 32 papers have no `k` and only give the feeling. Every one gets a real kind from the list above or stays a chit. If one has nothing to say in its new form, replace it, but keep 62 papers in all.

**The note on the player's own desk** (`Lore.NOTE_DAY`, `NOTE_NIGHT_ADD` in `lore.js`): keep all four facts: the office gave the cane, nobody else got one, Pintu laughed, the assistant said "Keep it close". At night "You'll need it in the morning." The words "Keep it close." must stay the same in both, the second one is struck through.

**Easier doesn't mean explained.** Right: "11 persons went up, 10 came down. Counted two times." Wrong: "One person did not come back because of the ritual."

The riddles that lead to the key at night (`WHERE`, `WHAT`, `DOES`, `OUT` in `trap.js`) must stay difficult (owner's rule). Only unusual English is replaced, after showing the owner three samples.

## 5. Samples that set the standard

**A. The owner has seen these and finds them much better**

| Where | Now | New |
|---|---|---|
| `talk.js`, friends | It was a thief. They took a tap. / Who breaks in for one tap? / It was back the next day. | Some thief. One washroom tap was missing. / Such a big building and he took one tap? / Next day it was back also. |
| `talk.js`, `eveBye`, `eveByeReply` | Heading out too—goodnight. / Goodnight—see you tomorrow. | Okay, I'm also leaving. / Okay. Message when you reach. |
| Hostel guard | No card, no door. | Without card not allowed. Warden will ask me only. |
| Dipu, Rana | 3:03. Alone. You won't. / He didn't either. He sent a photo from his bed. | Go alone at 3:03, then I'll believe you. / He also didn't go. He sent a photo from his bed. |
| Papers | Bet, tailor's receipt, "Meeting at 4 am", security log | The undertaking, requisition slip, circular and night duty register of section 4 |

**B. Joy and Pintu, confirmed by the owner ("Yes, both")**

| Who | Now | New, with two answers |
|---|---|---|
| Joy | Hey! Guess who found the good biscuits. | Arre, you came! Had lunch? · *Not yet.* → Cholo then, today there is fish. It'll finish. · *Yes, had already.* → Without telling me? Accha, okay. |
| Joy | I closed forty tabs today. I feel so light. | My laptop is hanging since morning yaar. What to do? · *Restart it.* → Three times I did. · *How many tabs are open?* → …Forty. |
| Joy, `phone` | When I'm alone upstairs I call my mother. I don't even talk. I only want the screen to stay on. | If I'm alone upstairs, I call Ma. Not to talk also. Just so the phone stays on. · *Why?* → Seniors told me to. I didn't ask why. · *You're scared?* → You go alone once, then tell me. |
| Pintu | I worked out the turn penalty formula on paper, looks clean. If we put that in the app, can you wire up the API side? | Bro, our app is giving too many turns na? I found one way to fix it, it's in my notebook. You'll put it in the app? |
| Pintu | I pulled the folder, then some CONFLICT text came in red. Not sure which line to keep. | Bro, your code and my code both are showing in one file. Which one I should keep? |
| Pintu, visit | Nobody is touching it. / We walk around it, like a sleeping dog. | Your code is running fine bro. Nobody is touching it. / If it stops, who will fix it? |

---

## 6. What never to touch

**A line and its answers belong together.** `Answers` (`answers.js`, `more.js`, `pintu-talk.js`) finds an answer by the last thing said, letter for letter. Change a line, and its key must change with it in the same edit. In a talk of several people the key is the last person's line. Search the old line in all files first: some are said in `folk.js`, `coffee.js`, `loop.js` or `badminton.js` and have their key in `answers.js`.

**The form**
- Everything that isn't the sentence itself: `k`, `r`, `x`, `end`, `deed`, `dark`, `at`, `id`, `who` in `chats`, numbers (pauses), object keys.
- `''` as a speaker means "whoever is being asked".
- `more.js` writes `'Joy: Hi. | .5 | Mampi: Hey.'`. ` | ` separates, a number is a pause, `Name: ` at the start is the speaker, only from the list `WHO` in line 9.
- `~~…~~` is struck through, `\n` a new row, `null` a deleted message.
- `’` stays the curly one. A straight `'` ends the text.
- For every person and every `k`: at least one line with that `k` must stay, or they no longer answer when asked about it.

**Line endings:** most files here end their lines with CRLF. A script that edits them must keep that.

**Text the code compares with.** Leave it, or change both places together.

| Where | What |
|---|---|
| `folk.js` 1241 | `Hostel ID card?` offers to show the card |
| `dev-mail.js` `calm()` | Pintu's line that begins `I wrote the mail password inside` |
| `folk.js`, `hostel.js`, `loop.js`, `pc.js`, `xocial.js`, `web.js` | speakers and names: `Hostel guard`, `Man on the road`, `You`, `—`, `303`, `Sujit`, `Pintu`, `Boss` |
| `pc.js` 1293 | status `last seen 03:24` |
| `pc.js` 1777 | group message `when is the ritual?` counts as a clue |
| `pc.js` 1148 | a step of a call ending in `ing…` (`Ringing…`) makes the ringing tone |
| `pc.js` 1351 to 1542 | what the player taps or types is searched for words (`cricket`, `samosa`, `otp`, `ritual`, `jacket`, `violet`, …). A new chip must still hold a word of its own rule, and none of an earlier one. The Git help goes by `git add`, `coming in a bit`, `didn't mean`, `gosh` |
| `xocial.js` 256 to 264 | the same for comments |
| `web.js` 105, 141, 145 | the search and its words; the page titles `XIELIT Agartala`, `Group photograph` and the other keys of `WIKI` |
| `desktop.js` 187 | file names with `budget` or `minutes` count as a clue; `nice_try.txt`, `.env` |
| `visit-talk.js` 234, 245, 266 | on the visit, answers are kept by the pattern `SAME`: `badminton`, `volleyball`, `Can I play`, `Play now`, `three-three`, `one game`, `Let’s play`, `okay?`, `Friendly dog`; talk at the fire is dropped if it holds `3:03`, `ghost` or `with you`; `What are you doing here` is hidden |
| `visit-talk.js` 229 | chats 1, 2, 4, 7, 63, 65, 70 are also used on the visit: nothing dark in them |
| `visit-more.js` 18, 19, `visit.js` 122 | `Pick up note`, `Is my letter ready?`, `Sit down` |
| `visit-nayan.js` 99, 100 | comments holding `it’s late`, `like you so much`, `ask that here` |
| `trap.js` 43, 86, 280 | room names on signs |

**Not part of this rewrite:** what the app on the phone says (`phone.js`: it must match the real Android app), `voice.js`, `mumble.js`, `chant.js`, the verses and the fortune teller's nonsense words, `editor.js`, code comments, `Hradhe`'s talk except for small slips. Never write into `levels/`, never show `levels/.edit-key`.

## 7. Order of work

Other chats work in the same files, and nearly everything is uncommitted. Before each edit read those lines again. Small edits only, never replace a whole file, never `git checkout`, `stash` or `commit`.

One batch, then the check, then show the owner two or three of the new lines. Go on when they are fine with them.

| Batch | What | Files |
|---|---|---|
| 1, done | Papers with a `k` (30), the desk note | `talk.js` `PAPERS`, `more.js` `PAPERS.push`, `lore.js` |
| 2, done | The other 32 papers | the same |
| 3, done | General answers, what the player says first, `eveBye` and the like | `answers.js` `AnswersAny`, `talk.js` `mine`, `more.js` `mine` |
| 4, done | Joy, with answers and chat | `talk.js`, `more.js`, `answers.js`, `pc.js` (`joy`, about 1171 and 1527) |
| 5, done | Pintu, with answers and chat | `pintu-talk.js`, `pc.js` (`pintu`), later `pintu.js` |
| 6, done | Mampi, Bikram, the three together (their answers are now in `more.js`, with `reply(…)`) | `talk.js`, `more.js`, `answers.js`, `pc.js` |
| 7, done | Dipu, Rana, students, reader, hostel guard | the same, `hostel.js` |
| 8, done | Rupa, Tuli, guards, Mr. Saha, Sweeper, teacher, Officer, plain | the same |
| 9, done | Boss, Assistant | the same, `folk.js` |
| 10, done | What people say to each other (`Talk.chats`), fire, sports, rain, coffee | `talk.js`, `more.js`, `folk.js`, `coffee.js` |
| 11, done | Computer: groups, files, Ma; Xocial; news, Xikipedia, Xoogle | `pc.js`, `xocial.js`, `web.js` |
| 12, done | The visit after Last Day | `visit-talk.js`, `visit-more.js`, `visit-nayan.js`, `visit.js` |
| 13, done | Night and endings | `trap.js`, `pintu.js`, `endings.js`, `wash.js`, `dawn.js`, `blind.js`, `loop.js`, `bus.js` |
| 14, done | Developer simulator, Git texts | `dev-seed.js`, `desktop.js`, `backend.js`, `shell.js`. Read `DEV_PLAN.md` first; code and settings in it are read by scripts |

## 8. Check after every batch

1. `node --check <file>` for every changed file.
2. The script below, before and after. The numbers must be explained by what you did.
3. Raise `?v=` of every changed file in `index.html` by one. Some lines hold several files, change only the right number.
4. From `simulator/`, in the background: `python serve.py --port 8145 --levels <an empty temporary folder>`. Never use or stop 8123, 8124 or 8444.
5. Open `http://localhost:8145/?campus=original&time=10:30`. Pick up one new paper: is all of it visible? Talk to one changed person: do the answers come? For batch 12 `?visit=1`, for batch 13 a night.
6. No errors in the browser's console. Stop your server.

Save as `text-check.js` outside the project and run it from `simulator/` with `node <path>/text-check.js`:

```js
const fs = require('fs'), vm = require('vm');
const c = vm.createContext({console, URLSearchParams, performance, location: {search: '', protocol: 'file:'}, matchMedia: () => ({matches: false}), document: {}, localStorage: {getItem() {}}});
let s = 'var Folk={by:{},told:new Set(),AT:{}},random=Math.random,floor=Math.floor,rnd=a=>a,PI=Math.PI;';
for (const f of ['sky.js', 'talk.js', 'answers.js', 'more.js', 'pintu-talk.js']) s += '\n;' + fs.readFileSync(f, 'utf8').replace(/^'use strict';/, '');
c.others = fs.readdirSync('.').filter(f => /\.js$/.test(f) && !/^(answers|voice|mumble|chant|models)\.js$/.test(f)).map(f => fs.readFileSync(f, 'utf8')).join('\n');
s += `;{
const said = new Set(), walk = o => { if (typeof o === 'string') said.add(o); else if (o && typeof o === 'object') for (const v of Object.values(o)) walk(v); };
walk(Talk); walk(Object.values(Answers));
// Answers whose line nobody says any more
const lost = Object.keys(Answers).filter(k => !said.has(k) && others.split(k).length < 2); console.log('answers without a line:', lost.length); for (const k of lost) console.log('   ' + k);
// Lines one meets in a talk, and what they are about
for (const [who, T] of Object.entries(Talk)) { if (!T || Array.isArray(T) || !(T.hi || T.ask) || who === 'mine' || who === 'Pintu') continue; let n = 0, none = 0; const ks = {};
  for (const g of ['hi', 'ask', 'dark', 'own', 'show', 'odd']) for (const p of T[g] || []) { const l = p.l || p, last = Array.isArray(l) && l.filter(q => Array.isArray(q)).at(-1); if (p.k) ks[p.k] = (ks[p.k] || 0) + 1; if (last) { n++; if (!Answers[last[1]]) none++; } }
  console.log(who.padEnd(14), 'lines', n, ' without own answer', none, ' about', JSON.stringify(ks)); }
const n = {}; for (const p of PAPERS) n[p.k || '-'] = (n[p.k || '-'] || 0) + 1; console.log('papers', PAPERS.length, JSON.stringify(n));
for (const p of PAPERS) if (p.t.length > 260 || p.t.split('\\n').length > 14) console.log('   too long: ' + (p.who || '') + ' ' + p.t.slice(0, 40)); }`;
vm.runInContext(s, c);
```

Before the rewrite, on 2026-12-31, it says: 1 answer without a line (the badminton one about Pintu, harmless), and 62 papers: `303` 2, `four` 7, `charger` 4, `chair` 5, `glasses` 4, `walk` 5, `phone` 3, 32 without. Lines without an own answer: the three together 21 of 46, Joy 12 of 23, Mampi 14 of 23, Bikram 14 of 24, Pintu 37 of 53, students 20 of 27, readers 18 of 22. The script doesn't know the general answers, so this number need not become 0, but it must go down. The numbers in `about` must not lose a name.
