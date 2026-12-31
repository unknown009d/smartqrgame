# The simulator and its story: walkthrough for whoever continues

Written 2026-12-27 for another AI agent (or person) who takes over. It says what this is, how the story goes, how it has to look and play, what is built, what is not, and which rules the owner has set. Where this file and the owner's newest words disagree, the owner is right.

Read this whole file before changing anything. It is about `simulator/` only. The Android app, the backend and the admin site have their own rules in [`../CLAUDE.md`](../CLAUDE.md).

> **Active Multi-Ending, Toilet Hiding & Slender Man Plan:** See [`ENDINGS_SLENDER_PLAN.md`](ENDINGS_SLENDER_PLAN.md) for the persistent, ticked/struck-out roadmap and current phase status (`02:50 AM → 04:00 AM` timeline).
>
> **Approved Sleep Time-Skip & Festival-Wake Plan (Ready to Implement):** See [`SLEEP_TIMESKIP_PLAN.md`](SLEEP_TIMESKIP_PLAN.md) for the locked owner decisions (always wakes at `04:00 AM`, real-time `Time: Now` uncapped for active play, `5A`–`5D` approved) and implementation checklist.
>
> **Immersion, Time-Passage, Meditation & Horror Fairness Plan:** See [`IMMERSION_PACING_PLAN.md`](IMMERSION_PACING_PLAN.md) for the 7-phase roadmap (forward-only clock, subtle cinematic transitions, Pintu work-to-break flow, Xocial Reels, meditation visions, fair doors & `R` glimpse haunt, Option A capture overlay, intro loading screen, and diegetic post-ending PR/rumor clues).
>
> **Performance & Graphics Settings Plan:** See [`PERFORMANCE_PLAN.md`](PERFORMANCE_PLAN.md) for the minimal hand-inked `Pause → Settings` menu (`Graphics`, `Draw distance`, `View (POV)`, `Crowd`), shader fast paths, distance culling, and NPC LOD.
>
> **UI Polish, Daily News Portal, Offline Dino & Video Feed Plan:** See [`UI_POLISH_PLAN.md`](UI_POLISH_PLAN.md) for fixing the taskbar/button alignment leak, the XIELIT Daily start portal, 35% work-hour internet outage with playable Dino runner, and expanded cross-posted Xoutube/Xocial videos.
>
> **Invisible Character Fix, Mystic Bonfire Hook & Hradhe Plan:** See [`CHARACTERS_AND_MYSTIC_PLAN.md`](CHARACTERS_AND_MYSTIC_PLAN.md) for syncing `Gfx.crowd` culling between `draw()` and `offer()`, the optional mystic "talking to a ghost" bonfire hook, renaming `STO, Kokborok` to `Local Language Officer`, and adding Hradhe.

---

## 1. What this is

A first-person 3D campus in the browser. One walks about with a phone in the hand, and on the phone runs SmartQrNav, the voice guide for blind people. It is used to present the app.

Behind it hides a game nobody announces: a campus where people hint at something by day, and a horror story after midnight that ends with the player blind and needing the very app they made. **The end is the point of the whole thing: it makes a stranger feel why the app exists.**

Two layers that must never disturb each other:
- **For a presentation** it is a friendly campus. Nothing dark may show until somebody sits down at their own desk. (One exception the owner asked for: the fortune teller on the road.)
- **For a player** it is a mystery that gets darker the more they look.

## 2. The story

**Who the player is.** One of the two people who made SmartQrNav, at a desk in the Startup and Incubation Centre (NGIN). Nobody says so. They forget their charger every day.

**What is really going on.** Every year before sunrise somebody of this campus is given away at the blue platform beside the Library, so that everything can stay as it is. It is always the night after today: every date in the texts comes from `Eve` in `sky.js` (never write one out). Each year has a group photo. In each photo one person wears round dark glasses, and is in no later photo. In this year's photo one chair is still empty. It is the player's.

**Iron rule: WHY it is them is never said and never written, only felt.** People may stammer, go quiet, look too long. Nobody explains.

**The ghost** is the girl with the long black hair, the one with the glasses in the oldest photo. She is a victim, not the cause.

### By day: what one can find out
No piece is needed, and every playthrough finds other ones. Any four of them open the question "Why does it feel like it's about me?".

| Piece | Where it is told |
|---|---|
| Something walks here at night; others say "it's a drunk man" or "a thief" | groups, news, Xocial, comments |
| Dares: be there at 3:03 | Dipu and Rana, scribbles, the corridor video |
| Never forget your charger | desk neighbour, papers, Xikipedia |
| One chair in the photo is empty | Tuli (after the coffee errand), the Boss's room, the chat group |
| Dark glasses, and gone the next year | the photos themselves |
| "Meeting at 4", "thank God I wasn't the chosen one" | papers, diary, a message deleted at once |
| The phone keeps her off as long as it is ON (the SOS detector) | a comment in the code on the player's own computer |
| "It's about me" | the new question; people whisper "leave the campus" |

### After midnight
The night starts at 2:50 (never 12 or 1) and runs to 4:00 in about 20 real minutes, also when the time is set to “Now” (the owner's decision, 2026-12-31: it starts at the real hour, then runs faster; the day stays on real time), 3:03 is the bell, 3:13 the chase.
1. "Just my charger." They go in; the gate is locked behind them, unseen. They need the golden key and the charger.
2. She hunts. Hide in cupboards or under tables, light off and still. Doors can be held shut. With the charger the fourth catch breaks the phone and the fifth ends it; without it the second does. While hiding, the phone is still seen in the hand, beside the slits and never over them (`body.hiding` rules in `index.html` and `touch.css`).
   Under a table she bends over in about one check out of three (`Trap.stoop`; never with `calm`). In the dark she can't see: her face goes past the player, sometimes one hand feels its way ahead. Turning quickly or raising the phone makes her head snap round; still at once is fine, a second time she has them, and the light as well. Afterwards she goes after a sound, or stops a few steps away and waits (`g.trick`): coming out too early where she can see it wakes her.
   In a toilet cubicle (2026-12-31; kind `stall`, all but the ground-floor Ladies, which a pile of things shuts off for the walking grid) one stands before the drawn door. Looking down bends them to the real gap below it (`Trap.duck`, `bend`, `eyes`; body class `ducked`): her feet, her hem, or nobody. The light shines out under the door: from up to 7.5 m, if nothing is in between, she sees it, twice as fast with the phone at the gap. In about one check out of three she bends down to the gap herself (`stoop`, never with `calm`): a face there for more than about a second and a half and she has them; standing up in time is safe. Then she tears the door out (`splinter.js`), and it stays out for that night (`st.torn`, put back by `Wreck.heal`).
   The photo of the charger (`Trap.plugShot`) tries places around it and takes the first from which one really sees it (`Trap.shows` draws it with and without the charger).
3. Every catch: dragged to the store room, a word with one foreign letter, candles. The phone lights up and throws her back. Each time the platform by the Library is further prepared.
4. **There is only one canon ending.** Caught too often, phone dead, or out through the gate: always back to the platform. Tied to a pole, people chanting nonsense that ends in "maaao", two hands from behind close over the eyes, the view hangs and swings, red, sight gone.
5. Then they stand in front of the gate in the morning, blind (blurred light only), and the app leads them in by voice. "I walked here. By myself."

**No power from midnight to 5:00** (`Sky.power`, `Sky.cut`, 2026-12-31): every lamp goes out, inside and outside. What stays: one dim emergency lamp by each staircase, lift and door outside and a few along the corridors (`few` in `level.js`, chosen from the ceiling lights that are there), the glow of the player's own computer, where one can also sit down and work, and the phone's light (`F`, as in the haunted hours). At 2:50 the haunted hours take over with their own darkness (`Haunt.k`) and the emergency lamps die too. The Willing Walk is dark as well; the other endings keep their own light.

**Pintu's night** (`pintu.js`, `Pal`, 2026-12-31): 3:24 he writes that he is coming in. Told "Don’t come!" on the phone in time, he turns round. Otherwise he stands in the lobby from 3:28 and calls. Told to his face to leave, or left there about two minutes, he hears something (“who is that behind you?”) and both run for the door. She is there first: in the player's face wherever they look, screaming; the sound throws them down and they faint (`scare_`, `faint_`; body class `struck` hides the phone and all on-screen elements). When the eyes open she is dragging him off by the ankles, he on his belly and clawing at the floor (`haul_`, drawn by `prone`), down the corridor and up the stairs into the first-floor store room. A player more than 9 m away only hears it. For about 105 s he knocks from inside: `Space` at the door breaks it open and he runs. Nobody comes: the ritual is his (`pintu` ending); the same if they walk out of the gate without him. He never arrives while they are locked in, hidden, at the desk or hunted, she keeps away while the two are together, and 4:00 waits until it is settled. `Pal.safe()` tells the endings that he got away.

**After Last Day** (`visit.js`, `Visit`, 2026-12-31): the ending leads to `index.html?visit=1`, an ordinary visit at 16:00 without the app, the cane or anything dark; “Just visiting” on the start screen brings it back. See [`LAST_DAY_PLAN.md`](LAST_DAY_PLAN.md); all 5 steps (in and out, the phone, what people say: `visit-talk.js`, Nayan at the old desk: `visit-nayan.js`, the mug, the letter, the blind visitor and the hostel as Dipu’s guest: `visit-more.js`) are built. **Carrom** (`carrom.js`): `CarromBoard` is the board, `Carrom` the game with the same keys and methods as Badminton and Volleyball (the mouse moves the point one aims at while the picture stays still, A/D slide, hold Space: power swings up and down until one lets go, E focus, F or left click power shot with the gold ring, V spin, B or the Exit button up). `Carrom.add({at, stand, seat, cast, here, people, words})` puts a table anywhere: one is on the lawn outside the hostel for everybody (`Carrom.yard`, people 12:30 to 22:45, not in rain or haunted hours; at other times they walk over from the hostel when somebody sits down: `T.gang`, `call`, `walk`). The board is built `K` = 1.3 times a real one, one in the hostel room during a visit (`Room.sit`). Its guide on Xoutube is `Desk.carromFrame`.

**Names (owner, 2026-12-31):** one name for one person, also in the code and in file names. The man upstairs is the **Boss** everywhere (`Boss`, `bossEve`, `callBossCar`), the colleague is **Pintu** (`pintu-talk.js`, before that `ponit.js`; object `Pintu`; `pintu.click`). Two patterns still accept the old word on a door sign, because saved campuses in `levels/` have it: `trap.js` and `pause.js`. All talk and papers follow `WRITING_PLAN.md`.

## 3. Rules the owner has set (do not break them)

**Safety and taste**
- No real person's face, name or likeness. The people in this story are made up. The three framed portraits in the Boss's room show real office holders: **they never become part of any line or scene**, and `make_public.py` takes them out of the online copy.
- The person in charge is called **"Boss"**, nothing else: grey blazer, short small spiky hair, rectangular frameless glasses, always at a silver laptop, never without his assistant. He is invented; never model him on the real boss.
- The institute is always **XIELIT** here, never its real name. Other names get an X too: Xoogle, Xikipedia, Xoutube, Xocial, Xhatsapp. Never use the real road's or neighbours' names.
- No real prayer, god, holy symbol or religious figure. Gibberish must be real nonsense.
- No realistic gore, no torn eye seen from outside, nothing sexual. When the player is made to faint: a cloth, a fade to black, no substance named.
- The word "sacrifice" at most once. "The gathering", "the meeting" or silence frighten more.

**How it speaks**
- **Words are only ever in the subtitles.** Whoever speaks mumbles softly (`murmur.js`): flowing talk in no language, muffled. The owner found synthetic voices annoying: never again. The player's own lines and thoughts are silent. (The app on the phone does have its voice.)
- Silent mode (Q) means no sound at all, without exceptions.
- No breathing sounds for her. English in short, plain sentences. No emojis; icons are Lucide icons.
- **No helper / AI-style text:** Never write titles, descriptions, captions, subtitles, or dialogue that narrate or explain what is already visible (e.g. never "from my room", "upstairs", "spinning TV wallpaper", or stage-direction subtitles like `"♪ Soft song ♪"`). Write like a real person in natural everyday Indian English and let the visuals speak for themselves.

**How it plays**
- Every visit starts from nothing, **in front of the gate**. After some visits it sometimes starts at the player's desk with a Xoutube video. The only things kept: number of visits, whether the fortune teller has been met, settings.
- Everything follows the campus clock (`Sky.shown()`); whoever visits at any hour finds what belongs to it.
- Only ONE danger at a time. By day people, after 2:50 only her.
- Keys and hints must stay difficult, and help grows with every failure. Hints are never explained.
- Keyboard, mouse and a wide screen come first; touch and controller must work too.
- **On-screen elements stay; explaining sentences don't** (the owner, 2026-12-31, after they had been taken out for a day). Kept: the task line (`#goal`), item names (`#spot`), stamina, power and focus rings, the key hints of `art-ui.js`, the time-and-place label, the corner buttons, the bag's key bars. Not wanted: sentences that explain how to play or what is happening; `hint()` is only for trouble with the browser itself (gyro, sound, unknown controller). New things should happen by doing something in the world (aim, press, hold, carry), not through a dialogue box.
- **Diegetic / zero-UI gameplay:** New gameplay mechanics inside the 3D world MUST avoid modal overlays, button bars, progress-step cards, or floating control panels. Players interact directly with real 3D physical objects by aiming at them (using only subtle 3D highlight feedback and the single world-projected `#smash` prompt over the aimed object, matching lift buttons, doors, badminton, and volleyball). Communicate state physically in-world (vibration, rising steam, roast dust, pouring streams, dial needles, shattering shards, foley). Teach multi-step mechanics in-world via Xlog posts and Xoutube videos, never pop-up UI panels.
- Everything that shakes or flickers needs a calm version (`Haunt.calm`, reduced motion).
- Variety: many different small texts, so that even the owner thinks "oh, I added that?".

## 4. The art style

**Ink and paint, low poly, slightly crooked.** Think of a painted comic one can walk through.
- Light falls in two or three brushed steps, never as smooth gradients. Warm sun, cool blue-green shade.
- Dark ink lines round shapes, swelling and thinning, fainter with distance (`look.js`).
- Shapes are simple (boxes, rods, balls, turned forms) but have real volume. **Flat sprites are rejected**; so is anything that looks as if it came "from a different universe". Every picture in the world (photos, camera pictures, videos, thumbnails) is rendered by the game itself with its own people.
- Nothing symmetrical, nothing in neat rows. Things people leave lie about in heaps.
- **Plants** (`leaf.js`): leaves painted once onto a sheet, put on folded cards round trunks and branches. Each plant takes light and shade as one round body and has its own number, so the ink runs round the plant and not round each leaf. Fronds are bent strips with folded halves. The owner's reference is Google Street View of the road outside: a closed wall of undergrowth, creepers, hanging fronds, tall thin trees with sky between the crowns. One cannot walk in.
- **People** (`Photos.figure` in `photos.js`): one function draws them all, standing, sitting, walking, with hair, clothes, glasses, a turned head (`face`) and free arms (`arms`).
- **Horror** is slowness, stillness and something in the wrong place, not blood. A few large things, not many small ones. She has to be frightening, never funny; her body breaks to turn to you (`snap.js`).
- On-screen text: large, plain, high contrast. Papers look like paper, the computer like a computer.

## 5. How it is made

Plain JavaScript and WebGL2, no framework, no build step, no downloads. Files are loaded in order by `index.html`. The comment at the top of each file says what it is for.

| Files | What |
|---|---|
| `world.js`, `render.js`, `look.js`, `sky.js`, `weather.js` | geometry, drawing, ink, time of day, weather |
| `level.js`, `models.js`, `leaf.js`, `pictures.js`, `campus.js`, `own.js` | a campus from data: walls, floors, things, plants; `campus.js` is the default campus, `own.js` walks in it |
| `editor.js`, `editor.html`, `import.js`, `serve.py` | the campus editor and its small server |
| `main.js` | the walk, keys, camera, hand and phone |
| `phone.js`, `voice.js`, `inspect.*`, `ear.js` | the app on the phone |
| `touch.*`, `pad.*`, `gyro.js`, `pause.*` | other ways to play, pause menu (its map: drag to move, wheel or two fingers to zoom, a plain click jumps, the khai included) |
| `folk.js`, `talk.js`, `lore.js`, `fortune.js` | **the day**: people and timetables, everything they say, papers and errands, the fortune teller |
| `web.js`, `pc.js`, `pc.css` | **the internet**, the player's computer, the phone's other apps |
| `haunt.js`, `her.js`, `trap.js`, `den.js`, `rite.js`, `offer.js`, `dawn.js`, `gouge.js`, `flesh.js`, `loose.js`, `stray.js`, `pintu.js`, `blind.js` | **the night**, from the first flicker to the blind walk |
| `photos.js`, `cctv.js`, `stare.js`, `shades.js`, `kid.js`, `wash.js`, `gust.js`, `wreck.js`, `splinter.js`, `snap.js`, `waves.js`, `blood.js`, `choir.js`, `chant.js` | single parts of the night |

**Things that cost an hour if one doesn't know them**
- x is right, v is ahead (z = -v), y is up. Headings `h`: x = sin h, v = cos h. `place()` in `main.js` takes degrees, `Folk.put()` radians. Heights of the floors: `Own.ys`.
- **Raise the version** (`?v=…`) in `index.html`, `editor.html` and the strings in `haunt.js` together whenever a script changes, or browsers keep the old one.
- `campus.js`: every change to the default campus goes behind `if (!OLD)` and raises `made`, so that the owner's own edited campus is carried over. **Never write into `levels/`**, and never print, copy or commit `levels/.edit-key`.
- Things get other ids when something is added. Find them by model and place, never by id.
- All scripts share one global space. Two files with the same `const` name break the page (that is why the computer is called `Desk`).
- Surface numbers in the shader of `level.js`: 31 to 33 are ghosts, 34 a wall panel, 36 leaves, 41 a painted face lit like a wall (`skin` on a tag), 45 petals on the ground (no ink round them). Take a new one above that and check `her.js` and `blood.js`.
- `Haunt.on` = the haunted hours. `Trap.on` = the night game is running. `Folk.here` = by day. New things for the day must check `Folk.here`.
- People: `Folk.CAST` says who, how they look, and from which minute of the day they are where (`Folk.AT`). Their words are in `Talk`. Saying something: `Folk.say(['Name', 'words'], 0.6, () => …)`: a line, a pause in seconds, something to do.
- The seat of the player: `Lore.MINE = 'arrow'` (beside "Technical Officer"); `'poster'` is the other reading of the owner's picture.
- For looking around: `window.sim`, `Folk.put(x, v, h)`, `?campus=original&time=10:30`, `Sky.pick`.

**Testing.** The owner's own server runs on port 8123: do not stop it, do not test on it. Use another port and another folder for levels:
`python serve.py --port 8137 --levels <a folder outside the project>` and open `http://localhost:8137/?campus=original&time=10:30`. Check 10:30, 13:15, 19:30 and a night. `node --check file.js` finds typing errors.

## 6. What is built

- The whole night, all endings joined into one, the blind walk.
- The road before the gate after Street View: curve, white lines, leaning poles with wires, solid jungle on the far side; and the way behind the Academic Building to the hostel.
- People with timetables (arrival, work, lunch, two meetings, 18:00 leaving, fire at the hostel way, sleep); greeting, asking, taunting (a taunted group walks to its desks and then only works); being followed; classes that look up; the Boss with his assistant.
- 45 papers that lie elsewhere on every visit; the coffee errand; the player's desk.
- The computer: code editor with the comment about the SOS detector, emulator, hidden documents, browser with search, news, Xikipedia, Xoutube (videos drawn by the game), Xocial.
- The phone's apps (key H): the browser, Xocial, Xhatsapp with the group "XIELIT Official Group" that deletes messages and throws the player out, calls that nobody ever takes.
- **The fortune teller.** First meeting: "If you give me some money, I can tell you your fortune." She mumbles, stops in the middle of a word, looks at the player, looks at the campus, runs, says nothing. On every later visit, even after a reload, she only looks and walks on. Followed: "Please don't follow me. Just do whatever you are doing." / "It's intended for your life. I'm sorry." Then she gives the money back. (`localStorage.fortune`: 1 she has it, 2 returned.)
- **The parking after the owner's photographs** (2026-12-31, `made` 41, `parking()` in `campus.js`, flag `PARK`): the road along the west wall behind it, the open drain and weedy bank, the old white wall with its writing, the kerbed island, the white bus (`cybertruck`), the Kanchan tree with its petals (`kanchan`, `petals`, `petaldrift`), wild grass round the Electric Sub Station. The wall was moved out about 5 m to make room. How the road joins the south road is a guess. `made` 42 (`WHOLE`): the kerb runs all round the big lawn, people step over it, and no road lies under its grass. `made` 43: the paved way runs flush into the wall road, and the big tree (`oldtree`: one slim pale trunk, dense dome) stands beside its end in a bare earth corner with a low kerb round the bend only, as in the owner's photo; never put it back in the way of the path. `made` 44: the last stretch of that way bends gently and opens into the road, its kerbs rounded, at the owner's wish. Next, with the owner's photos: the Academic side, one piece at a time; the Admin side stays as it is.
- **The back of the campus after the owner's satellite picture, video and sketch** (2026-12-31, `made` 45 and 46, `behind()` and `hostels()` in `campus.js`, flag `KHAI`): the khai (an overgrown hollow, 5 m deep, along the whole back), the road round it, two small staff quarters, the girls' hostel (closed) at the bend and the boys' hostel at the far north-west end of the long road, the way along the wall, two parkings by the wall, and the cricket ground. Fitted to the picture to about 5 m; the real live map was not touched.
  - **Ground that isn't level**: `L.relief` in a campus, `landAt(L, x, v)` in `level.js`. Hollows (`deep`, `bank`, `open`: ways and a place without trees) and slants (`lean`; nothing uses those now). Floors, things, walls, trees, grass and feet all follow it. `Own.route` goes through a hollow only when somebody is in it or there's no other way.
  - **No fence round the khai** (the owner's wish): people walk in anywhere. Three trodden ways meet at an open place at (70, 86), kept free for something the owner wants there for the plot; ask them what.
  - **The ground** (`made` 46, after the owner's lines on the satellite picture and five photographs): never sunk. Since the owner's old photographs it is slightly tilted: level at the road, rising to .5 m at the drain by the footpath (`L.tilt`, level.js). It reaches forward to the yard and round the bus; the striped kerb (`KERB_W`, `KERB_E`) runs round three sides, on the fourth is the concrete drain, open from right behind the kerb, with two slabs across. Trees stand only on the ground's side of it and are few; between the drain and the paved footpath (`R1`) to the hostels stand the lamps with dark mushroom heads (`mushlamp`), all after the owner's photograph. No signboard. Along the wall runs the wide road. The pitch is a strip of red earth, the wicket at its near end, a second worn place behind it; everything on it is placed from the frame `G`. Two cheap bamboo goals (`goalnet`), one of them at the end of the kerb by the bus with a solar lamp beside it, as the owner drew it. Only scenery so far: cricket, then football, are to be added later. `area.lift` puts one worn patch on another without flicker.
  - **The drain round the campus** (`GULLY`, campus.js): from the gate along the wall, behind the hostels and down into the khai. On the road's side a flush lip, on the far side old concrete that holds back raised earth (`BANK`) with the trees and solar lamps; the wall behind is .55 higher there. `off_(d)` is a line beside the road, measured from its middle (the drain is at 3.72). No trees beside the road itself. Cars and motorbikes are parked right beside the drain; the old gravel places are gone. The round planter is back with the big tree (`roundtree`), moved a little towards the drain. The back road is 2.1 m wider (`WIDER`, `WIDE`).
  - **Kerbs** on the Academic side are yellow and black (`YELLOW`), as in every photograph; the big lawn on the Admin side is still white and black. Footpaths have low rails (`EDGE_`), open where ways meet; `along_` builds walls along a line with such openings.
  - **The khai's end beside the footpath** is open grass and less deep (`low` in `L.relief`), with two concrete mouths (`outlet`) in the slope; the thicket begins behind it.
  - **`area.deep`** (level.js, `ditches`): a line with a width becomes a real open channel. The flat areas and the land are cut out there; feet go down at most .24 so nobody is caught between the lips; `Own.route` never leads through it, only over the slabs.
  - The jungle behind the wall is 13 m deep to the right of its line. Its last piece used to stand through the wall onto the bank; for this campus a tall hedge closes that gap instead.
  - The round island before the Academic entrance is gone: the long one with the ashokas (`lawn3`) now runs on and ends there in a round tip; at the ground's front end stands a solar lamp where the owner marked it.
  - **`Own.route`** opens each square only once now, so far places are found without hitting its limit.
  - **Both hostels** (`hostels()`, one function run twice; `hostelwing`, `hostelfront`, `hostelback`): rebuilt after the owner's pictures. Raised .48 m, porch, games room (carrom left, table tennis right), one double door, dining with TV, a 4 m wide corridor open to both sides, stairs at both ends, two side doors, a dirty tiled filter corner and a wash trough with three taps, then steps down to the mess. Boys pink inside, girls blue; the girls' kitchen is locked and empty. No iron gate and no outdoor carrom any more. Measures, places and what is open: [`HOSTEL_PLAN.md`](HOSTEL_PLAN.md).
    - Whoever goes past a ±9.7 without a card or a host is dragged out to the porch by the guard (boys) or the warden (girls): `Hostel.houses`, `watch`, `takeOut`. The card, the guard's sleep and Dipu's guest go through without a black cut there.
    - `Hostel.PLANS` holds the old and the new plan, `Hostel.P(x, v)` turns a place on the plan into one on the campus. The wings are 6 m longer than that plan; `wide()` / `narrow()` translate. Don't change the numbers.
  - At night there is still no hiding place in the hostel: only the two big buildings count as houses in `trap.js`.
- The white bus carries graffiti now (`Pictures.cybergraffiti`).

**Tried in a browser on 2026-12-27:** the start at the gate, talking and taunting, a class, papers, the Boss, the computer with search, news, videos and Xocial, the phone's group and calls, the fire at 19:30, the fortune teller's two visits, the first minute after 2:50, the editor.
**Also tried since:** the hostel by day and by night, up to the blind walk; five rounds of the road; the bus in the morning and at six; going home until 2:50; the coffee errand; a copy of an older edited campus.
**Not tried yet:** a whole night played by hand to its end, a controller, a real phone, being followed to the end, the photos in the empty Boss's room during a meeting, how the mumbling voices sound to a real ear. Try these first.
**Open question to the owner:** the arch over the gate still spells out the institute's real long name (`models.js`, search for "National Institute"), against the XIELIT rule.

## 7. Checklist: done and still to do

- [x] **The hostel inside** (`hostel.js`; the walls are in `campus.js`, `hostel()`, in the hollow east wing of the model `quarters`). Going in and out is a short black, there is no real opening in the front. Since `made` 45 the front door opens, and there is no black cut at all in the new hostel.
  - [x] By day: "Hostel ID card?", without one always a dead end. Dipu's card lies in one of five places (`Hostel.LOST`), but only once the player has sat down at the desk.
  - [x] Faces in the doors, "He's here.", doors that shut, knocking, the last door without a number, the board with the player's own face, thrown out.
  - [x] From 22:45 the guard sleeps on his chair; running near him wakes him. First time: the torch and the police. Second time: held, phone taken, cloth, black, and `Dawn.begin(w, 'hostel')`.
- [x] The card as an errand: "Give the hostel card back" to Dipu.
- [x] **Faces one knows at the ritual** (`Dawn.KNOWN`): up to six of those spoken to that day (`Folk.spoken`) stand there in their own clothes. Whoever sent the player away (`Folk.cross`) looks at the floor. Never the Boss, the fortune teller or the sweeper.
- [x] **The bus** (`bus.js`): comes between 9:45 and 10:00, stops before the gate, seven people get out; at 18:01 it takes them home. It brakes for whoever stands on the road.
- [x] **From day to night in one go** (`Home` in `bus.js`): after 18:00, outside the gate, "Go home" or "Take the bus home". Black, three lines, then 2:50 before the gate.
- [x] **The road without an end** (`Road` in `campus.js`, `loop.js`). At both sides of the gate's stretch lies the same double bend through the forest, tree for tree (walls of kind `jungle` with the same `seed`). Halfway round, `Loop.move` shifts the walker to the same place in the other bend, so they come back to the gate from the other side. It only works because the two bends are moved, not turned, against each other: the sun and the shadows stay right. Change one bend and the other must change in the same way, so change only `Road`.
  - Somebody stands there: first he stops them, then he knows them, then he is blind, then only his cane lies there, then somebody in the player's own jacket, then nobody. His face is one of those on the hostel's board; nobody says so.
- [x] **The player's own lines** (`Talk.mine`): what they say comes first, with the name "Me". Thoughts have no name.
- [x] **The mumbling** (`murmur.js`, `mumble.js`): whoever speaks mumbles softly while their line stands there, from where they are. It is invented, flowing talk by four women and four men (Supertonic 3, made offline, 17 sentences each), muffled at 1500 Hz; the sentence chosen fits the length of the words and asks where they ask. The earlier version, put together from single syllables, sounded robotic to the owner: never glue syllables. The whispering of the blind walk is for the night only.
- [x] The talk box closes when one turns away, and other things can be used while nobody speaks. A coffee can always be taken.
- [x] **The choice wheel** (`wheel.js`, `wheel.css`): a flat ring, never tilted, up to six choices left and right of it. The mouse pushes the arrow towards one, click or Space says it; also 1 to 6, arrow keys, right stick or D-pad, and on phones a list to tap. While it is open the mouse doesn't turn the view; walking on closes it. The hand with the phone goes down while they talk (`body.talking`). The lift's floors keep their bar.
- [x] **Answers** (`answers.js`): what the player can say to a line, found by the line word for word (change a line in `talk.js`, change its key there too). Each only once. `r` leads on to further answers, `k` is something learned, `x` was rude, `end` ends it. Lines without answers of their own get general ones. What one has heard of elsewhere can be asked about (`AnswersAny.about`).
- [x] **Others ask first** (`Folk.faces`): the Boss, the teacher, the hostel guard, the man on the road and whoever is followed ask something, and the wheel opens for the answer.
- [x] Mr. Saha, a heavy man, always sits at the desk at the back of the Library, also after closing time (`Talk['Mr. Saha'].late`).
- [x] **People who drift about** (`Folk.ROAM`, `Folk.drift`): five on the first floor, in and out of the glass doors onto the roof of the porch (not in the rain), three outside, from a place to the next at random during working hours.
- [x] **Pintu** (`pintu-talk.js`, more lines in `more.js`), at the desk beside the player's. The owner's words for them: good at backend logic, not at deployment or command line tools (that's the player's part), really helpful with ideas, believes maths is the main thing in life, loves cricket, extrovert, talks to everybody, very friendly, never harsh, but a lot for an introvert. The player answers in few words and in design language. To "did you finish" and "cricket" there is only No. `Talk.Pintu.odd` hints that this place is a simulation and never says so; Pintu knows nothing of the ritual. Now and then, at random, they step in passing on one code: the one inside the door of their room (`Pintu.DOOR`), never any other.
- [x] **Everybody is drawn the same way** (`Photos.figure`) and can be talked to: the persons that lie in the campus as objects (`person`, `sitting`, `Folk.olds`) and the walkers to and fro (`people` in `main.js`). Words: `Talk.student`, `Talk.reader`.
- [x] **The computer** (`desktop.js`, `desktop.css`; the inside of chats, code and photos is in `pc.js`, the browser in `web.js`). Sitting down moves the camera to the monitor that stands on the desk (`Desk.cam`), and the page lies exactly on its screen. The system is called Xindows: X as start button, blue flower wallpaper drawn in `Desk.bloom`, desktop icons (double-click), windows to drag, resize, minimize and maximize, start menu with search, calendar, right-click menu, Recycle Bin, Notepad, Photos, Terminal. No real firm's sign, picture or name. Windows stay open until the page is loaded again. On narrow screens the desktop fills the page.
- [x] The Boss wears an open grey blazer with lapels, a white shirt and a blue dotted tie (`shirt` and `tie` in a look, `Photos.suit`), and no badge. The guard stands beside the gate leaf.
- [x] More words (`more.js`): about three times as many lines as `talk.js` has, with answers. It must load after `pintu-talk.js` and before `folk.js`.
- [x] **The phone's volume** (`Voice.all` in `phone.js`): the app's voice, its beeps and the phone's ringing go through it. Everything else goes to `c.destination`, so the volume keys never touch steps, wind or people. `c.destination` itself is `Voice.end`, the one master volume: `Q` and the sound button turn it to 0 (`Voice.mute`), so nothing can be heard past them.
- [x] **A visit that starts in the chair**: while `Desk.on`, `grab`, `talk` and `tap` in `main.js` do nothing, so there's a cursor and the app stays quiet.
- [x] **The slanted walls of the Administrative Building** (model `fin`): the front edge leans out, 1.5 m further back at the ground, with room to walk past (the owner's photo).
- [x] **Xocial** (`xocial.js`, its look in `desktop.css`), on the computer and on the phone: likes, comments that get answered, own posts, stories, friends, pages of people, a picture viewer with names. Photographs are taken in the campus itself (`Xocial.SHOTS`, `Desk.shoot`). A post with `again` shows another picture the second time it's opened.
- [x] **Git, terminal and editor** (`git.js`, `check.js`, `dev-seed.js`, `dev.js`, `shell.js`; tests: `node dev-test.js`), 2026-12-31. A small real Git inside the page: the Terminal, Xes Code and Gitea all read the two repositories in `Dev.repos`. What is pushed is kept in `sim_dev_v1` ("Start again" wipes it), the rest is gone at the next visit. Nothing typed is ever run. The open rounds (showing the site, the mail password, no internet) are planned in `DEV_PLAN.md`.
- [x] **Portfolio site, containers and domain** (`me-site.js`, `dev.js`, `shell.js`, files in `dev-seed.js`), 2026-12-31. `docker build/run/rm` make a container from the working folder, Xoudflare (`xoudflare.xn`) points `me.in` at it, `localhost:5500` shows the working folder. The site is rebuilt from a whitelist in a shadow tree; scripts never run. Nothing leaves the page. In the site's CSS `img` also means the drawn pictures (canvas, svg). To test in a hidden browser pane, call `Backend.tick(.1)` and `Desk.frame(.05)` by hand: the game's clock stands still there.
- [x] **Builds, the app on the phone and the pull request** (`dev-story.js`; pages in `web.js`, `adb` in `shell.js`), 2026-12-31. A push to `main` starts a build (Gitea, Actions); a green one is offered on the phone, or `adb install`. Four files do something then: the app's first words, the orb's colour, the route, the ways home. With one to five of the six endings walked, `303` opens a pull request after 40 s at the computer. Who `303` is, is never said, and the ways are never explained further. New words of the app are only shown, never spoken (`Voice.still`). Whatever is broken at the end of a visit has been reverted by Pintu at the next.
- [x] **The mail password, own pull requests, showing the site** (`dev-mail.js`, `dev-show.js`), 2026-12-31. Pintu's mail password stands in `backend/settings.py`; nothing points to it. Whoever has read it can tell Pintu in Xhatsapp, move the new one to `.env`, push or open a pull request on Gitea, and restart `smartqrnav-mailer`, which only reads `.env` and the last green build when it starts. Success shows in its log and in `About that password.` on Pintu's wheel, nowhere else. `Can I show you something?` is on everybody's wheel once `me.in` was online. Nobody ever says the mail address or whose the rainbow site is. The chat waits while `Backend.STEPS` runs.
- [x] **Xes Code, vim and nano, MeetKarlo's pictures** (`xes.js`, `vim.js`, `me-mocks.js`), 2026-12-31. Xes Code has a first page with its logo, one project at a time in tabs, completion (`Hints`) and the emulator in its own window (`Desk.emu`). `vim` and `nano` open in the Terminal; in vim, `feed(key)` takes every key, so it can be tested without a browser window. Nano makes the player swear (`Shell.NANO`), because the owner uses vim. Lines on the player's lips while at the computer go through `Desk.mutter(text)`: the usual subtitles are hidden there. MeetKarlo's two pictures are drawn and keep the layout of the owner's own ones; never put the real project's name in.
- [x] **No internet, and Dino** (`net.js`), 2026-12-31. A click on the connected network in the Wi-Fi menu takes the in-game computer offline (`Net.online`), another click connects it. Offline every page except `localhost` is `No internet` with the runner; `ping`, `curl`, `nslookup` and `git push/pull/fetch` fail as they do in reality. The phone's browser isn't touched. The best result is in `localStorage['sim_dino']`. It is in one colour and in pixels like the real one (`Dino.ART`), on purpose: the owner didn't want the ink look here. Every bird can also be jumped over, because a touch screen has no arrow down. From 303 to 333 points somebody stands in the background; nobody mentions it. The random breakdowns (U4.1 in `UI_POLISH_PLAN.md`) are not built; they would only have to call `Net.set(false)`.
- [x] **The Server window** (`backend.js`, `Desk.APPS.server`): commands on the left, Pintu's chat on the right. `Backend.STEPS` is the scene, one step after the other: what Pintu writes, then something to say (`pick`), a command (`cmd`) or a line of the sum to click (`sum`). Pintu blames the application, doesn't want to look for the mistake and doesn't know where to look, until it turns out to be Pintu's own code. The player tests and deploys. It ends with somebody asking for the way to the player's desk without a phone. It starts by a message after 55 s at the desk, from the icon, or with `logs`, `test`, `deploy` in the Terminal. If you add a step, the numbers in `logs()`, `test()`, `deploy()` and `stop()` move with it.
- [x] **Showing Pintu something** ("Look at this." on the wheel, `Talk.Pintu.show`): the owner says Pintu is confused by whatever one shows, even by the game itself; skips nearly all tests except the logic; looks for mistakes only in their own code; if something doesn't work, either "I'm not capable" or "this app is useless, there's nothing in it".
- [x] **People in the rooms until closing** (`folk.js`: `extras`, `seats()`): students in the laboratories and at the Library's tables, more colleagues at desks, classes until 17:30. They come from 9:46, leave one by one between 17:20 and 17:54, never before the player's eyes; a few stay in the classrooms between two lessons.
- [x] **The hostel's front door** sits flat in the wall now (`quarters` in `models.js`, `Hostel.DOOR`).
- [x] **Flaws of the desktop**: Notepad's menus, Photos in large, the quick panel (networks, night light, brightness: nearly dark, the glass shows the player and somebody behind), calendar days, windows in halves, emptying the bin, messages that can be closed, light scroll bars, waking up from black, narrow screens.
- [x] **More clues**: 16 more papers (`PAPERS.push` at the end of `more.js`, three in the player's own handwriting; 30 of all lie around in one visit), the call to the second floor at 03:58 in the phone's list, sentences of the emulator. More are always welcome; the owner likes variety.
- [ ] Try what section 6 still lists as not tried.

Ideas in the spirit of it, not agreed: the emulator on the computer shows where the player really stands; one of the 45 papers is in the player's own handwriting; the last call in the phone's list was made today, from the platform.

## 8. How to work with the owner

- They play every step at once and send screenshots; what they say about looks counts more than any plan. Show behaviour, not only text.
- Small steps that each work alone, tested before the next. Say plainly what was not tested.
- Plain, short words. Commit only when asked, on `main`, no other branches. Never publish anything online without a clear yes.
- For an online copy: `make_public.py`, which leaves out the editor, the chanting recording and the portraits.
