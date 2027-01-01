# Cricket: the plan

Agreed on 1 January 2027, from the owner's drawing and words. Build one step at a time; the owner plays each one before the next. What is marked **(open)** is a guess of ours until they have said yes. How far it is: see **Where it stands** at the end.

## The idea
Evening cricket as it really is on this ground: too few people, a drain on one side, a road on the other, one way to hit a six, and an argument about every second ball. The player is new to it. They are sent in first "because there is no pressure", stand in the field the rest of the time, and everybody praises them a little too loudly.

What a good ball feels like: one thing to watch (the ball), one thing to do (now), and then the people. **No replay, no scoreboard, no words like "Perfect" on the screen.** After a good shot the highlight is what they say while somebody fetches the ball.

## House rules (from the owner's drawing)
Everything from the frame `G = frame_(115.5, -40.85, 352)` in `campus.js`: `a` runs to the hostel, `+b` to the drain. Batsman's line a = 14.34, three stumps a = 15.6; bowler's line a = -3.36, one stump a = -4.6. World coordinates below were shown to the owner as a picture and accepted.

| Where the ball goes | What it is |
| --- | --- |
| In the air over the line drain (95.2, -31.5), small goal (91.8, -45.6), kerb (87.4, -57) | **6**, the only one there is. The bus is behind it |
| Along the ground over that line | 4 |
| Straight into the drain, without a bounce | 4 |
| Rolling into the drain | 2 |
| In the air over the drain | **Out** |
| Against the striped kerb by the road without a bounce | 4 |
| Rolling to the kerb by the road | 2 |
| In the air over that kerb | **Out** |
| Off the bat behind, on the drain's side | 4 |
| Off the bat behind, towards the corner of the hostel road | 2 |
| Anything that stays inside | 1 or 2, by running |
| Past everybody without the bat | Byes. Agreed before each match: they count or they don't (about half and half) |

Also out: bowled, caught, run out, stumped. Not out: leg before (nobody would ever agree). Two misses to argue about: wide, and the bowler's foot over the line.

**(open)** Ball under the bus: the 6 stands, the match waits, the player or a student crawls after it. Ball in the khai: nobody goes in; the bowler's side has a second ball, older and worse.

## The people
- Two sides of five, the player among them. **Who plays: faculty (the game's "colleagues"), Pintu and students. Technical officers and anybody higher never play** (the owner, 1 January). The Officer only takes the photo from the window.
- Faculty are known by their subject only ("Physics sir"). Never invent a surname: the institute is real.
- **Pintu** is always there: best bowler, also bats well. He mostly stays with Math sir and mostly takes his side, also when Math sir is wrong.
- **Physics sir and Math sir** banter without end, and they are friends. Nothing between them is ever really meant; after the worst argument they walk back side by side.
- **Chemistry sir** is rather old and enjoys playing. Math sir appreciates that and likes that he plays; the two almost always walk together. Nobody laughs at his age. He bowls slowly and well.
- Too few people, so **everybody fields**, also two of the side that bats. Those sometimes drop a catch on purpose, and badly acted.
- About 40% of the time two or three more sit on the grass by the bags. From there comes the umpire, if there is one.
- About 30% of the time football players come (below).
- Sometimes one from the faculty has to go in the middle of the match, and it goes on with one less. Very rarely somebody has had enough of the arguing and walks off.
- If Pintu was taken, there is no cricket any more. The bat leans on the single stump. **(open)**

## The player's part
1. **Bats first**, mostly: sent in while nothing is at stake. Pintu's first three balls are kind.
2. **Fields** by default. The captain sends them somewhere; most often where the ball never comes, and then it does.
3. **Keeps wicket** now and then.
4. **Bowls** if they say yes when they're asked.

### Controls: the same keys as in the other sports
| Key | Batting | Bowling | Fielding, keeping |
| --- | --- | --- | --- |
| Mouse | where the shot goes; looking up lifts it | the spot on the pitch | look |
| WASD | a step forward, back, aside | bends it in the air while the arm comes over | run |
| Hold Space, let go | bat goes back; let go as the ball arrives | run up; let go at the line | hold and let go to throw where one looks |
| Space, a tap | push it softly | - | catch, pick up |
| F | the big shot in slow motion (ring) | the special ball in slow motion | the hard catch in slow motion |
| E | Focus | Focus | Focus |
| Shift + Space | dive for the line when running | - | dive |
| V | leave it, or tap the bat on the line | turn the ball in the hand: fast, slow, swing, off spin, leg spin | throw it up and catch it |
| B, Esc | leave the match | same | same |

W after a hit runs, S sends the partner back. The partner calls too, and isn't always right.

**The classic** (the owner, 1 January): the runner sets off, the batsman stays where they are, both end up at one end, and the runner is out. It happens to the others by itself ("Why didn't you run?" "Why did you?"), and to the player both ways: as the runner who gets sent back too late, and as the batsman who didn't move (no W) while the partner was already coming. Who called is argued about until the end of the match, and once more on the way back. Pad and touch use the buttons the other sports have (`onSpaceDown`, `onSpaceUp`, `onSmashPress`, `onDive`, `onTrick`, `onFocus`, `handOver`); nothing new to learn.

**Forgiving:** in the first over the timing is 1.4 times as wide, looking roughly the right way is enough, and Tab or Esc never ruins a ball. 

**Key hints** (the owner, 1 January, against their earlier wish: "people need that initial help there. Even gamers get confused and press left click"): a row of keys at the bottom, the same in all sports, from `keys.js`. Each one goes away for good once that key has been used. Only a key and a word or two, no sentences. Esc, B and Tab are never needed to know.
**Left click** is what people press first, so it does the main thing: hold and let go like Space. The slow-motion shot stays on F.

### Batting
**How it must look** (the owner, 1 January, with a photograph through a batsman's eyes: "it's properly playing only", not a bat held up like a stick): knees a little bent, both hands close together low in front, the bat hanging down by the back foot; it lifts back while he runs in; then straight down and **out to where the ball really is**, the blade across the picture, and over the left shoulder. **No gloves** while batting and no fingers (the owner, 1 January, after seeing them): bare round hands like everywhere else in the game. The head goes a little with it and shakes shortly at the hit: subtle, never more. Another of their pictures shows the keeper: one hand and the ball just before it, looking down at the grass; that is how catching and keeping should look (step 2).

- `e` = when the bat meets the ball, minus when it should (seconds). Best to .05, good to .11, an edge to .17, then missed (`Cricket.WIDE`; 1.4 times as wide in the first over, 1.1 after it, about half as wide for the big shot, whose ring runs slowly). Early pulls it to the road side, late lets it go to the drain or behind.
- Power from how long Space was held; lift from how far up one looks; the ball's length changes both (a full one is easy to drive, a short one goes up).
- What the ball will do can be **seen**: the seam upright = fast or swing, the wrist turned = spin, the arm slower = the slow one. That is the skill of cricket simulators without their signs on the screen.
- Off this pitch nothing bounces quite the same twice: worn patches, a leaf, the glove.
- The drain is 8 m away, the road 18 m. The easy shot to the near side is the one that gets you out, and the straight one is the hard one. That is the whole game of this ground.

### The balls (the owner, 1 January)
- Usually a **bright green tennis ball**, matt, never shiny. Sometimes the **white deuce ball** instead (3 of 10 matches, never twice running); then they say how much fun it is with this ball, Pintu most of all.
- The **spare** in Pintu's pocket is an old green one, dirty, a little less lively.
- In the air every ball has a soft **trail** and a little light on it, so that one sees it in time (`streak`).
- **Gone:** hit too far, somebody has to go and get it. Until then all wait and talk, or they go on with the spare, and the good one comes back later.
- **In the khai:** a student looks first. Only if they can't find it easily, whoever bats has to come with the bat and push the leaves aside (`_hunt`). In a match that can be the player, the other batsman or the runner; then the others wait and the player may only watch.

### Bowling
How each of them bowls (the owner, 1 January). Nearly everybody turns the arm all the way over. **Pintu** too, but it looks a little odd; his balls are slow and drift late, and whoever doesn't watch is out. **Math sir** is very fast. **Physics sir** bowls the "dhil ball": the arm isn't turned over, he throws it from below or beside (`arm` for him: no circle). **Chemistry sir** slow and exact. **Wides** happen, about one ball in eleven, never two running: often enough for the banter, not to annoy. A wide is one run and is bowled again.

Five balls (V). Aim at a spot, run up, let go at the scratched line: early = short and slow, a little late = best, too late = over the line and an argument. A/D as the arm comes over = how much it swings or turns. The one who bats remembers: the same ball three times is hit.

### Fielding and keeping
- Places by name, after what stands there, as people say it: "by the drain", "at the kerb", "near the tree", "straight, before the goal", and close in on either side for spin. The captain moves people after a four.
- **Catch** (the owner, 1 January: nearly always something to do in time, at random or with Focus): the ball's shadow on the grass shows where. About 7 of 10 catches are a timed ring that closes, press in time; the other 3, the simple ones, are a tap. **Focus is never needed**, only a help: with Focus (E) or F the ring is slower and wider, and meditation makes Focus last longer. Diving as in badminton (`SportDive`). A dive and a catch is the best moment of the match and must feel like it: short standstill, thud, then all of them at once.
- **Throw** at either end. At the bowler's end there is only one stump to hit, which is why run outs mostly happen at the other one.
- **The throw to the bowler** (the owner, 1 January): when the player bowls and a fielder throws the ball at them, there is always a timed catch. In time: they take it and break the single stump, and the runner who isn't home is out. Too early or too late: it goes past, and the others run one more.
- **Keeping**: stand behind the three stumps, tap for the ball, F for the edge; stumping when the batsman is out of the line.

## One ball
`wait` (field moves, talk) → `ready` → `runup` → `air` → `past` or `hit` → `live` (fetch, run, throw) → `dead` → `claim` (only if there is something to argue about) → `wait`. No more than 8 s from `dead` to `ready`, or it drags.

**The ball is real.** Steps of 1/120 s: weight, air, swing (sideways while the seam is upright), turn on the bounce, bounce by surface (earth .55, grass .35, road .7), rolling on grass, and the slope of the ground (`landAt`). It really meets kerb, drain, both goals (the loose net keeps it), bus, trees, lamps, stumps, people. The rules read only what the ball did (`touched`, `bounced`, `crossed`).

Others decide by the same ball: where will it land, can I be there; each has reach, hands and nerve. No results rolled in advance.

## A match
- **5 or 7 overs a side**, sometimes 4, and 10 if there is time. They agree on it by looking at the light: "How many overs?" "Seven. There's light." Ends too when all are out, or the runs are made. An over takes about a minute and a half.
- **When:** on this campus the clock and the sun are real. Sunset is 16:49 in early January and 18:15 in June. Dark is when the sun is 3 degrees down, about 11 minutes later. With `left` = minutes until dark: over 80 → 10 overs now and then, else 7; over 45 → 7 or 5; over 20 → 5 or 4; less → they only bowl a few balls. After each over the clock goes ahead by `clamp(left / (2 * overs) - 1.5, 0, 6)` minutes (`TimePass.shift`), so that the last over is nearly dark and the bus (17:54) isn't missed.
- **How it starts:** Pintu asks (`Talk.Pintu.pitch` gets a real yes), or one picks up the bat by the stumps. The bat is in the hand at once, right click looks at it. **The toss** (the owner, 1 January; with step 3): nobody has a coin, so somebody asks the player: "You have a coin?" They give it, it's tossed, and it isn't given back; nobody says anything. It really is gone from the bag. Whoever asks later ("Where's my coin?", on the wheel for the one who took it, that day and the next) hears either "Oh, sorry. Here you go." and has it again, or "Oh. I lost it, sorry." Then the line, as they really do it: the bat is laid on the ground from the stumps to measure, and then its toe scrapes the sand away along the line (hold Space). Then it begins.
- **Breaks off:** rain, dark, the bus at 18:00, going away. Never after midnight, in a tour or in the Last Day visit.
- **Dark** (sun below about -3°): the ball is harder and harder to see, for them as well. They drop more, shout "Where is it?", and stop when nobody can see it.
- **Afterwards:** they pack up, the players stand and talk, then go in a group along the path to the Academic building to put the things away, Pintu with the bat. One can walk along. They talk about this match: the drop, the wide, the light.

## Talk
Subtitles with mumbling, plain English after `WRITING_PLAN.md`. In a file of its own, `cricket-talk.js`. Each line has a cause; nothing twice in a match. The match keeps a list of what really happened (`log`: who, ball, what, who disagreed), and all talk later is made from it.

- **Offers across the line:** "Play for us. Two boiled eggs." / "They give eggs. We give paneer." / "Is it for one over or for the full match?"
- **Names of players:** they call each other by great cricketers, mostly after something bad. Parodied like the brands (Xohli, Xhoni, Xumrah).
- **While the ball is fetched**, the highlight: "What a shot that was." / "It's still going." / "Did you see where he hit that from?"
- **About the player:** loud, kind, and with a laugh behind it. "Wah wah! Great catch, great catch." "Of course. He's our main player." The second one always comes after the first. Nobody ever says the player is bad.

**An argument** (wide, line, six or out): the batsman says one thing, the bowler another; a third "didn't see"; a fourth finds it annoying. The player can say what they saw, and it's remembered. In every third argument somebody gets really angry and calls for an umpire: one from the bags comes and stands there from then on. He decides, those by the bags shout the opposite, "Fine. Umpire's call." On the way back they say he was on the other side from the start. The real ball is known to the game, so the umpire can really be wrong.

**After a lost match, Pintu to Math sir** (the owner, 1 January; for step 4, when there are two sides): the balls were too fast to see, and it was too dark. "I didn't even see your balls. They were too fast." / "You were looking at the sky." / "Because it was dark! Nobody can see a ball out here." / "I saw it." "You were the one throwing it."

**The pitch and the ground** (built, `pitch` and `ground` in `cricket-talk.js`): whoever can't play blames the pitch, it is tilted a little. They wish Boss would make a bigger, proper ground; one says no way, another that it's planned: cut the jungle, put sand, make it flat. It is always only planned.

**Football players:** four students with a ball near the big goal. Their ball rolls onto the pitch. One of the cricket players (never the player) tells them to wait until the match is over. "Ok sir." They sit down on the kerb. When it ends it's dark: "We can't see anything. How do we play now?", a few kicks, and they go to the hostel.

## What it gives (`fit.js`)
A whole match, once each: **cricket +40% stamina, volleyball +20%, badminton +10%** (one can run that much longer; together up to +70%). **Carrom +20% Focus.** Cricket and badminton both: **Focus lasts twice as long (open)**. The same sport again adds nothing. Meditation stays as it is, also once.

It lasts for the rest of that day and all of the next, with the night in between, and is kept in `localStorage` with the day's number (`Days.n`), so closing the game loses nothing. Today `Calm.lose()` takes the meditation away after a night: from then on only its waves (`v`) go, `gain` stays until the next day is over. `calm.js` belongs to the meditation chat: tell them before changing it.
Shown only by what is there: the stamina bar is longer, the Focus ring has its marks.

## Chats (`threads.js`)
What is wrong today: in the group a new line comes after 2 to 4 s whatever its length, and is deleted 4 s after it came, read or not. New: a conversation is a list of steps with a cause, and it can branch.

`{who, text, pic, after, type, need, then: 'edit'|'delete', to, if, go}`
- `after`: seconds until somebody starts to write; `type`: how long they write, from the length (about 14 letters a second, 1.5 to 7 s, "typing…").
- **Read** counts only while the chat is open, the line is in view and the phone is up: 1.2 s and .055 s a letter. Whatever is edited or deleted waits for that, so nobody misses it.
- `if`/`go`: other ways on, by what the player answered, did, or knows.
- The old ritual messages in the group go over to this unchanged, only with time to read them.

**The photo from the window** (once, after a match, the next working hour): the Officer posts a picture taken from the corner of a room above the ground, half window frame, the players very small: "People are working here and their job is to play cricket."
Boss: "Kya bhai, you guys have no common sense. Imagine you are fasting and somebody eats shawarma beside you. Would you like it?"
Joy: "Did someone say shawarma?"
Assistant: "Joy, stop! Enough of your eating habits. And make sure you don't carry any packets that morning." As soon as the player has read it, it says "edited" and ends after "habits".

The picture is taken of the real match from a real window (as `cctv.js` does). After some matches somebody posts a clip of the player in Xocial or the group: the catch, or the ball between the legs.

## Pintu's video
On Xoutube, like Dipu's (`Web.VIDEOS`, `INDEX`, `Desk.clip_cricket`), Pintu's first and only one: filmed by Joy, with too much sky. Shows the shot, the line, the catch, and why nobody hits over the drain. After two misses in a match somebody mentions it, as in badminton.

## Not built yet (`soon.js`)
One place for the joke that exists with the chips (`Hostel.SNACK`): table tennis, football, cars, scooters and motorbikes, and whatever else looks usable and isn't. Three to five lines each, never the same twice running. Gone as soon as the thing exists.

## Files
| File | What |
| --- | --- |
| `cricket.js` (new) | ground and rules, ball, match, player's part, drawing; the same shape as `Badminton` (`play`, `play.focusMax`, `play.focusCdMax`, `play.qte`, `onSpaceDown` …) |
| `cricket-talk.js`, `fit.js`, `threads.js`, `soon.js` (new) | as above |
| `main.js` | `activeSport`, stamina use in `Sprint.tick` |
| `pad.js` | the list of sports (about line 213) |
| `calm.js` | the lists in `init` and `ring` |
| `pintu-talk.js`, `folk.js` | the real yes; his evening while a match runs |
| `bag.js`, `inspect.js` | bat and ball in the hand |
| `pc.js`, `web.js` | group messages, the video |
| `index.html` | new scripts, `?v=` |

Models are there: `cricket_bat`, `stumps`, `glove`. Hands are round, without fingers. `cricket.js` changes nothing in `campus.js`; if the ground itself has to change, the owner tells the "Campus layout" chat.

## Steps
Before step 1: `keys.js`, the key hints for badminton, volleyball, carrom and cricket.
1. **One over from Pintu.** Bat in the hand, measuring and scraping the line, his run-up, five kinds of ball, the shot, the real ball on the real ground, the owner's scoring. Two boys fetch. *Check: hit to all sides; 6 only over the line; a ball into the drain, over it, against the kerb, into the net, under the bus. Three overs in a row stay fun.*
2. **Fielding.** Catch, dive, throw, keeping. *Check: a normal catch works the first time for somebody who never played.*
3. **A match.** Sides, running, byes, all ways of getting out, bowling, asking whether one wants to bowl. *Check: played to the end by hand and by `sim.run`, 20 times, no hanging.*
4. **People.** Talk, arguments, umpire, those by the bags, drops on purpose, going away early. *Check: no line without its cause.*
5. **Dusk.** Light, football players, packing up, the walk to the Academic building.
6. **What it gives.** `fit.js`, also after closing and reopening, and in the night after.
7. **Chats.** `threads.js`, the ritual messages moved over, the photo, posts of the player.
8. **Pintu's video.**
9. **Not built yet.** Small, can go in at any time.

Then table tennis, planned the same way.

## Must keep working (after every step)
The other sports and their Focus; Pintu's day and the night he may be taken; people walking and sitting by the ground (`seat.js`); the meditation's match (`meditate-world.js` finds `stumps`; it stays away while `Cricket.play`); rain; tours; the Last Day visit; nothing playable while `Haunt.on`; `Q` = no sound at all; `Haunt.calm` = no shaking, no standstill, slow motion without blur. `node --check` every changed file, raise its `?v=`, bring `HANDOVER.md` up to date.

## Where it stands
**Steps 1, 2 and 3 are built (1 January 2027, uncommitted): a whole match.** The owner played the first version on a phone and disliked nearly everything (the hold "like a kid playing gully cricket", dust, icons, explaining talk, no toss, no teams), so it was reworked. They still have to play this one. Next: what they say about it, then step 4 (arguments, umpire) and the rest. **This section is right where it differs from the plan above or from the older notes below.**

**Since the second test (1 January 2027, evening), after the owner's words:**
- **What the player is** stands as one word at the bottom (`roleWord`: Batting, Bowling, Fielding, Keeper, Umpire). They couldn't tell before, and after they were out the game called them a fielder of the other side. In the field they walk freely; the game only takes them to their place once (`play.sent`).
- **The umpire** (`cricket-ump.js`). Out: "be the umpire" or sit down (the short dark). Or walk up to the single stump while the others play: then they are in neither side (`play.ref`). Only close balls are asked (`claim`, state `claim`): wide, touched, caught, run out, four or two, over the side. The truth is known (`truth`), nobody is told; wrong calls are argued about more, "Are you sure?" lets them change it, captains offer eggs (`bribes`), and at the end they say what they think of the umpire (`errs`, `umpWords`). No answer = "I didn't see it", the ball is bowled again. A new kind of argument: one more `close…` function and its lines `ask_…`, `angry_…`.
- **Nobody hurries** ("it's like they move just because they have to"). `drift` is how everybody goes to a place: one after the other, walking 1.1 to 1.5 m/s, a jog only from 9 m, and a few steps for no reason now and then; `gaze` is where they look, `how` how they stand about. `run` is for a reason: it gathers speed and slows down, and the steps get longer with the speed (never more steps per second than a person makes). Only a ball that counts is sprinted for (4.5 to 5.1). Slow bowlers start from `MARK_`. Don't raise these numbers to save time.
- **The hold** follows the owner's helmet-camera photos: both hands together low in the middle, the bat out to the right and always in the picture (`POSE`). Not hanging down.
- **Batting, they may walk about** (`stay`: 3.4 m down the pitch, 1.7 and 1.1 m to the sides) at any time; with a mouse nothing turns their head.
- **Bowling goes in steps** (the owner: "let me aim my ball first where to throw then the power … and swing or spin"): 1. where it lands, by looking or with W A S D or the left stick (`aims`); while aiming the eyes are over the pitch near the one who bats (`play.aimK`, `camLift`; from the bowler's mark a spot 20 m away can't be seen), a ring of light is the spot and the dots show how it swings and turns (`way_`, drawn in `streak`). 2. Hold for power, it goes up and down, let go (`loading`, `bowlUp`). 3. V, or the small button, at any time before it leaves the hand: straight, swing in, swing out, off spin, leg spin (`KINDS_`: name, ball, slowest, fastest). A press at the line in the run-up makes it exact (`lets`); without one it goes all the same, a little less exactly. After 20 s without anything it goes by itself.
- **The head stays still** when the player has bowled: only the one who bats or runs bobs, only their own swing moves their head, and the eyes don't follow small bounces (`high` in `lead`).
- **Whose ball it is** (`whose`, `soonest`, `ahead`): whoever can be there first, asked again four times a second. Anything that comes past within about 2 m is the player's, and a close race goes to them. Before, it was decided once, right after the hit, by who stood near the bat, and a player with the ball at their feet couldn't pick it up.

**Since the third test (1 January 2027, night), after the owner's words.** Where this differs from anything above, this is right:
- **Bodies** (`cricket-body.js`, new; replaces `batter`, `how` and `shape`): arms, legs and bat have a fixed length (`limb`), nothing may stretch ("like Reed Richards"). Everybody has a walk of their own (`WALK`, one line each, and `PINTU`).
- **Walking and running** ("like penguins", "so robotic and funny"): one foot follows a path, `STEP` walking and `RUN` running (when, how far before the hip, how high, toes down), mixed by speed. The shoulders turn against the hips (`tw`), the head stays steady, the elbows are bent, and they lean into it when setting off. People who come to play walk, jog or sprint (`hurry` in `drift`).
- **The line** is a groove in the earth (`groove`, `lines_`), not things laid on it: "engrave means the soil is scraped off". A small shader multiplies the ground, darker in the furrow, lit on the loose soil beside it, unseen by the ink lines. `level.js` skips the two baked lines by their colour. Worn and broken on arrival, deep and whole where the bat has passed (`cut`), fading ball by ball. `crumbs` and `dust` fly off. Never again: the strong dark and pale stripe, a row of little pieces or dots.
- **High or low** is a switch (`high_`): F or the small button, until it is pressed again; the word at the bottom says which. It counts for swipes too; a long swipe alone no longer goes up. A low shot really stays low.
- **Front or back foot** (`foot`, `wants`, `footK`): W or S while the ball comes, forward for a full one, back for a short one. Right: more time and a little more power. Wrong: less. Nothing pressed (and on a phone): the game takes the right one, without the bonus. While the ball comes, the walking keys don't walk.
- **At the other end** (role `run`, `downK`, `DOWN`): the bat hangs beside the leg, seen only when looking down. They are turned to the pitch once (`toPitch`), after that nobody moves their eyes, also not after the ball.
- **Running** (`runK`, `across`), both ends: the bat across in front, right hand on the handle, left hand under the blade, from side to side with the steps, one end forward and then the other (the owner drew it). Less of it with `Haunt.calm`. A look round is left alone for .8 s (`lookT`), then the head goes back to where they run. Afterwards the batter is turned to the bowler again.
- **The middle** (`cricket-mid.js`, `play.mid`): after every over the two batsmen change places on foot, meet in the middle and tap their bats. The bats hang down and only their toes touch, halfway between the two (`taps`); never a bat held up or across (the owner). Always: "like it's a ritual". Sometimes they swap bats first ("this one is better": `kit` 1 hits 5% harder; the player decides with Space), sometimes one says how many they need, who bowls now or where nobody stands (`advice`, only what is true).
- **The throw** (`cricket-throw.js`, `play.aimT`): whenever the player has the ball and somebody still runs, it slows down (`SLOW`), they turn freely and aim at the stumps or the hands at either end, and a ring closes round it. Stumps: fastest, only sure when exact. Hands: easier, a moment slower. Keeper and bowler squat beside the stumps (`squats`).
- **Places** (`cricket-place.js`): the game never walks the player anywhere ("give them freedom"): not to their place, not to the ball, not to the middle. A ring on the ground shows where (`ringHere`), somebody calls after a moment (`called`), everybody waits; after about 9 s they joke and play all the same. If the player should bowl and doesn't come (16 s), somebody else bowls. Only the run-up and runs they called go by themselves. Their head is turned once to the ring, until they look round themselves.
- **Fielders keep their place** for the whole innings (`posts`, `arrange`): only whoever has bowled takes the place of the one who bowls now. The bowler never fetches a ball that is far out (`whose`).
- **The bowler who waits** takes a few steps and throws the ball up and catches it (`fidgets`); the player too, with Space (`flips`).
- **Coming and going** (`cricket-ways.js`: `WAYS`, `packs`, `sets`, `homeward`): teachers in twos from the Academic building, students in groups down the hostel road, others alone from the path, round the corners or from wherever they are. They start out of sight (`unseen`), jump over the drain (`along`) and go home the way they came (`q.by`). Four are there after about 15 s, the others come later.
- **"Again! Again!"** (`wild` in `throwIn`, `again`): a throw at the stumps sometimes misses with nobody behind it; the batsman shouts and they run once more, at most three times, and can be run out. When the player bats, the partner only shouts and Run is offered: nobody runs for them.
- **The umpire may say anything after every ball** (`claim`, `ruling`, `gives`, `fits`, `rules_`): Out, Not out / Play on, Wide, No ball, Runs (a second wheel: one, two, three, four, six), I didn't see it. `o.T` is what it really was; the answers, the anger and who feels cheated come from comparing with it (`sillyOut`, `sillyWide`, `sillyRuns`, `agree`). After a plain ball (`o.plain`) nobody appeals, and after 6 s of silence what really happened stands.
- While the state is `claim` the ball must not be over: `_live` returns early in `cricket.js`. Without that, hits over the side were never given out.
- **Out** (`cricket-out.js`, `play.off_`): a ball more than 4.5 m up and out over the side (`HIGH`, `top_`): he goes down on his knees. Any other way to be out: "Shit!", a hand on the knee, the head low. Then the next one comes, they meet and the bat goes from hand to hand; only then does the game go on (`settled`, `going`). Nobody is swapped in unseen any more. Not for the player, who is never moved. `holders` says who has a bat to draw.
- **Pintu** is the man of cricket: at `Cricket.hours[0]` he runs from the Startup room straight to the ground (`AT.pitch` in `folk.js`, `Pintu.cricketAt`) and stays until `hours[1]` (17:05 no longer sends him away). When the player stands on the grass while the others play he comes and asks them to play (`cricket-ask.js`: `onGround`, `hosts`, `game.host_`, lines in `Talk.cricket.wantPlay`); after a no he asks again 75 s later. A yes starts the match without a cut.
- **After the line** the player steps back .35 m and turns half a circle over one shoulder (`_turn`, `pl.round`), never a full one.
- **High or low shot** is a picture beside the focus eye, no words (`SHOTS` in `cricket-match.js`, the same two in `CricketTouch.ICONS`).
- **The ball far away** is drawn at most .07 m in radius (`seen`, `ballAt`, `streak`); it used to grow into a football.
- **The joke about the bigger ground** comes at most once a day (`wishes` in `cricket.js`); the owner found it far too much. Don't add more of it.
- **Fallen stumps** (`cricket-stumps.js`, `play.fix_`, `fell.up`, `fell.out`): the nearer batsman, never the player, pulls each one up with the left hand and knocks it in with the bat. Nobody bowls before they stand. If nobody can do it they stand up by themselves.
- **Shouts**: "Fielding! Fielding!" when the player dived and has it, Pintu first and laughing (`fielding`); many lines for a dropped catch (`dropMe`).
- **"I already gave you one"** (`hunts` in `cricket-match.js`, `coins`): from the second toss on there are two answers. They feel in their pockets or look in the grass, and somebody has it or sees it, by turns. When three coins are gone, the player says to whoever is playing that there aren't that many coins and the developer never thought past this.
- **Tapping the bat** on the ground: a short press while waiting (`taps`, `TAP`); a longer hold is still a swing.
- **Fifty and hundred** (`call`, `scored`, `got_`, `CHEER`): the bat goes up, their own side cheers, the others clap.
- **The toss**: they walk about freely while the sides are chosen; the coin is in the open hand and its key is shown in every match. Nobody bowls before all are in place (`settled`).
- **Aiming**: no flying camera, only a closer look from where the bowler stands.
- **The bowler moves the field** (`places`, `shifts`): look at a fielder away from the pitch, press (Space, left click, the big button), look where they shall stand, press again. It stays for the innings (`play.spots`). Not the keeper. B stops it.
- **Fielders watch**: from the run-up on everybody stands still and looks at the ball.
- **Umpire**: every call is the player's (`claim`, `ruling`): out, not out, wide, two, four, six. The bowler squats before them, "Howzat!". Nonsense adds to `cross`: jokes, then anger, then somebody walks off, at last the match ends (`temper`). No-ball: a press after the front foot is over the line (about 7 in 100).
- **Runs**: whoever bats runs at about 5.3 m/s, so ones and twos happen; `spareTime` must use the same speed as `legs`.
- **The pitch** is 1 m nearer to the outside wall than the goals' middle line (frame `G` in `campus.js`; the goals have their own, `O`). 5 m was too much. Along its length it lies 3.9 m towards the small goal, as the owner drew it (1 January). `cricket.js` finds the pitch by the two sets of stumps, also in an edited campus.
- **Not tried:** a real phone, a controller, how it sounds.

**What they must never see again:** badminton's icons in cricket; anybody saying what the player can see or has to do ("we put the line here now"); dust as little solid balls (use `dust()`, which draws with `Coffee.drawWisps`); straight tube arms or the bat across the picture while waiting; people who lean over like a board (bend with `lean` and `drop` in `how()`, drawn through `shape()`).

**Files:** `cricket.js` (ball, house rules, looks, hands), `cricket-match.js` (sides, toss, innings, running, fielding, bowling; added onto the same object `Cricket`), `cricket-touch.js` (phone: one big button that changes, swipes), `cricket-talk.js`, lists in `keys.js`, the end of `touch.css`.

**The match:** `come` (walking there with the bat) → `meet` (two sides of four, overs, coin, toss; a generator, `meeting` and `toss`) → `line` and `turn` (by itself, without a word) → `wait → ready → runup → air → live/past → wait` … → `after` (out, all out, end; generators `rush`, `change`, `finish`). `play.sides[0]` is the player's side. `role` is `bat`, `run`, `bowl` or `field` and decides what keys and buttons do. `ME` is the player in the shape of the others.
- The player opens; the very first ball can't get them out. When they are out, the others' runs go by in a short dark (`rush`); when chasing, the last 4 balls are played. They bowl the second over of their side and field otherwise, every over somewhere else.
- **Shots:** on a phone a swipe: that way, longer is harder, very long goes up, back is a block. On a computer A or D (with S squarer) while Space is held; F the high shot. `shotOf` picks one of six swings (`SHOTS`). Direction is what was meant, timing only turns it a little.
- **Running:** `legs`, `spareTime` (over 0 = safe), `calls` (the player's word), `throwIn` and `flies` (the throw), `caughtShort` (who is out), `settle` (what they ran counts). `play.solo` is the classic where only one runs.
- **Fielding:** legs run by themselves, one button for catch, dive and throw (`grab`), the ring is round the ball. **The keeper only leaves his stumps for balls behind them** (the owner; `cost` in `field`).
- **Nobody may get stuck:** `run` lets somebody step past an obstacle when they get no nearer for 1.3 s; whoever looks for a ball stops when they are needed to bowl or bat; after 34 s without a ball the bowler has one again.
- How hard it is for the others: `plays` (`low`, `big`, `.44` = how often it goes towards the player), `g.nerve` (runs), `skill` in `field` (their hands), `kindly` and `easy` (the player's timing).

**Tried by a script:** about 35 minutes of matches on a phone-sized screen and the evening game for 2 minutes, no errors; the last quarter of an hour without anybody stuck; swipes as real pointer events, Space, D and W on a computer screen, the search in the khai. **Not tried:** a real phone, two thumbs at once, a controller, how it sounds, whether it's fun.

**Older notes, from step 1:**

What there is: "Take the bat" by the three stumps and by both bats with the bags at the drain, **at any time of day** until midnight (see the end), or saying yes to Pintu (`deed: 'cricket'`); the bat laid down to measure and the line scraped (hold Space); then over after over until B or rain. Students and teachers fetch, catch and drop. Runs are only counted in what they say.

**How `cricket.js` hangs together**
- `play.state` goes `line → turn → wait → ready → runup → air → live` (hit) or `past` (not hit) `→ wait`; each has a method with that name and an underscore, called by `tick`. `play.call` is the last decision, `play.last` the last hit (`e` seconds off, `q` how good, `turn` degrees to the right, `rise`, `speed`).
- Places: `out(a, b)` pitch → campus, `in(x, v)` back. `EDGES` is the ground's outline, `judge` the house rules, `RUNS` and `OUT` what they are worth.
- A ball: `choose` (which) → `spot` (where to aim so that it comes past the stumps at `at`) → `aim` (how it leaves the hand) → `step` (moves it, 1/240 s; `dry` = only calculating, no noise, no chance) → `meet` (solid things) → `wicket`.
- A new kind of ball: one more line in `BALLS`, and its name in `choose`. Another bowler needs his own list, run-up and `arm` (`arm(u, odd)`: odd is Pintu's).
- Batting: `release` (Space let go) → `hit` when the ball is there. Looks: `POSE` and `SHOTS` (which pose when), `reach` (where the bat meets the ball), `camLift` (the head).
- Words: `Talk.cricket` in `cricket-talk.js`, said with `tell(key)`.
- Key hints: `SportKeys.LISTS` in `keys.js`; used ones are kept in localStorage `sim_sportkeys` (delete it to see them again).

- A ball that is gone: `missing` decides (wait, spare, search), `other` and `errand` play on with the old one while a student looks, `leaves` puts it into the khai, `_hunt`, `pop` and `goOn` are the search with the bat. Which ball: `play.is`, `KINDS`.

**How to test without playing by hand:** own server on another port with a temporary levels folder, `http://localhost:8165/?campus=original&time=16:40`, "Enter campus", then in the page: `sim.hold(true); Cricket.startMatch(sim.you)`, and `sim.run(.02, false)` in a loop until `Cricket.play.state === 'air'`; `Cricket.onSpaceDown(sim.you)`, on until `Cricket.eta() < .10`, `Cricket.onSpaceUp(sim.you)`: a perfect hit. `sim.run(.1)` draws the picture.

**Tried on 1 January:** about 150 balls by a script (every edge of the ground, sixes only over the line, out over the drain and the kerb, bowled, caught, wides), three balls in real time with left click, the F ring, Focus, V, B and Esc, `Haunt.on` ending it, and one hit each in badminton, volleyball and carrom with left click. **Not tried:** a real phone, touch, a controller, how it sounds, rain during an over, darkness coming during an over.

**Known and left for later:** byes don't count yet, the ball in the bag and right click on the bat (`bag.js`, `inspect.js`) aren't there yet.

**Added on 1 January after the owner's second message:** bare hands, green, old and white balls with a trail, waiting for a lost ball or the spare, the search in the khai, the talk about the pitch and the ground. Tried by a script (55 balls, nothing hangs, the longest wait 28 seconds) and the search once by walking there with W.

**Any time, and every afternoon without the player** (the owner, 1 January: "anytime they can come and play", "just like badminton where we grab the bat and walk in the field and other people spawn", "cricket usually goes on with or without me"). Built the same day:
- **Every afternoon** they play by themselves, from between 15:05 and 15:55 until between 17:30 and 17:50, a little different each day (`hours`). Math sir, Physics sir, Chemistry sir and four students (`WHO`), and Pintu while his day says he is at cricket (until 17:05). Two bat and run between the stumps, one bowls, the others fetch; who is out goes to the field, and after every over somebody else bowls. Same ball, same house rules. They talk among themselves (`Talk.cricket.others`) and answer whoever talks to them (`busy`).
- **The bat in the hand** (`take`, state `come`): the player walks to the three stumps with it. If a game is on, they make room and somebody of them bowls; if not, three students come from the gate. At the stumps comes the line, then the first ball. B puts the bat back; in the afternoon the others then play on.
- **How it works:** `game` is the same kind of object as `play`, with `amb: true` and `bat` and `run` for the two who bat. `within(g, f)` lets ball, rules and fielders work on it as if it were the player's. `gameTick` runs it, `begin` and `stop` start and end it, `pause` is what happens between two balls, `between` lets them run, `plays` decides the shot, `batter` is how it looks. Nobody near (110 m): it stands still.
- **How they bowl:** `arm` in `WHO`: `plain`, `odd` (Pintu) and `dhil` (Physics sir, from below); `pace`: Math sir 1.42 times as fast as Pintu, Chemistry sir the slowest but for Physics sir.
- **Tried by a script:** 28 balls of their game in 400 seconds without a hang, its beginning and its end, joining it and leaving again, three balls in the morning and at 20:10. Not tried: rain in the middle, the walk of Pintu from the ground back into his day, a slow computer with seven more people.
