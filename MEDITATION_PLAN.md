# Meditation: what it is, why, and how it works

Written 2026-12-31 for whoever goes on with it. Files: `meditate.js` (the sitting), `meditate-preview.html` (its playtest page), `calm.js` (what it gives in the game), `calm-preview.html` (playtest of that, in the real game). **The game itself loads none of them yet.** `calm-media.js` holds the videos about it. Where this file and the owner's newest words disagree, the owner is right.

## What the owner asked for

First request:
- Breathing is the main thing, with closed eyes. Nothing but natural sound, some birds; no person's voice or breath. It should be really calm.
- Black for the first moments; more only once they are in a rhythm. As addictive as in Ghost of Tsushima or Assassin's Creed Shadows.
- One artistic thing in the middle to breathe with. At the sides distorted memories: badminton, cricket, everything around, and mystical hints not to come at night, or a glimpse of the ghost.
- Always in the same ink art, but only outlines or greyscale. **Never simple flat shapes.** Slow, subtle, round them or from behind their eyes to the front.

After the first playtest (round 2):
- A mixture of everything. The contour "ink" in the middle made no sense: out. The lotus is good. **At the end a simple dot.**
- The swelling wind was annoying: **no sound may go up and down with the breath.**
- The hints come **all together at once**, and **the more they focus, the clearer** they get.
- **Look around with the mouse**, slowed and very smooth, and focus on one thing.
- Not just wobbling: **real 3-point and 4-point perspective.**
- It should be **useful in the game**: more focus in the sports, and at night they are calmer and **see the sound waves** of where she is.
- Write it down.

Round 3:
- The small planet goes on shrinking: ball, point, black, a deep bass with a sound wave (**3D, like Saturn's rings**), all white with a light warm edge, then their eyes open where they sit. The birds fade with height; a soft whip sound ends the bass and only nature is left.
- No big bang when they leave the campus sideways: everything goes black and they must breathe again.
- Out of the body gives **20% focus**, breathing alone **5%** with an own line that they could have stayed longer. The Focus ring shows the extra part past a **dotted mark at 80%**. No percentages on the screen, a minimal circle in the middle.
- Dipu, Xoutube and Xeels say that it helps.

Round 4:
- The ring stays an **ink outline**; the golden one was tried and rejected.
- The **count gets shorter**: 5, 4, 3, 2, 1, and everything on the screen fades with it. Always counting 5 twice is useless for whoever does it well (the owner, 31 Dec): a good breath goes on to the next number, a sloppy one repeats its number.
- **The lower the number, the slower the ring** (the owner, 1 Jan 2027): in, count, out, the threads and the mist all take longer with every breath (`PACE`, 1 to 1.32 times; it was 1.7, and 2 and 1 dragged; `slow`), and the threads lie closer, so the ring leads the breathing. The tones and the time to answer stretch with it. The pace never changes while they hold. Five good breaths take about a minute and a half.
- Once the outline of the campus is there, **Space pulls them up**, another key down (it was Ctrl; see round 5).
- The point must really be seen. The breathing picture must be calm.

Round 5:
- **A tone like a blade that is turned aside** leads the breathing: one for in, a lower one for out. It is **never made by their own key**. It sounds, and they answer it.
- The tone for in comes while the ring is **still closing** and its threads are nearly apart, not after it stands still.
- **No answer to three tones in a row, or hammering on the key:** the ring comes apart, runs into one point, black, and their eyes open. Being early or late once is no reason for it any more.
- **Holding on too long:** the ring never stops growing, its threads slip a little out of line (very subtle, the orb itself holds its shape), it turns a muted orange, then a muted red (a strong red was too much). Whoever still holds on **dies in the game**: black, then the gate again, cinema bars, the title "Another life", and what they think themselves. That thought must be plain ("I held my breath too long."); a more written one was rejected as AI text.
- **The breath out is very slow and meditative**, never abrupt.
- **It must never feel like a test** (31 Dec, the owner: "this meditation shouldn't be try hard"). Mistakes slow it down, they never throw anybody out. Letting go halfway: the ring sinks slowly, and holding again takes the breath up from there. Only three things end it: hammering on the key, no answer to three tones in a row, holding far too long.
- Hints as words, in the first two breaths and after a tone nobody answered: **Hold [Space]** when it's time to breathe in, **Release [Space]** just before the tone for out (it also comes in any later breath held far too long); later, while they are still in their head, **only Hold [Space] Up**, and once they are out **[W A S D] Fly** and **[C] Down**, each of which goes when it has been used. On a phone Ahead, Hold and Down stay, because they are buttons. Not Ctrl: Ctrl+W closes the tab, and no page can stop that.
- From breathing to the campus without a break: the ring opens and the campus is inside it.
- The last star: its shine fades in and turns. The stars have depth. All of them are drawn into the point, it hangs alone, and the bang comes **out of it**. Nothing in the bang may stand still; it should feel mystical. The rings behind the wave looked stagnant: now they stream outwards over real swells, the inner ones turn faster, and light runs round on them.

Round 6 (the newest):
- After the eyes close it's black first, then the ring **fades in slowly** out of the dark (`rise`, `dawn`); the first tone comes at 3.4 s.
- The bang must **blind** them. Sparks flying back and drawing the campus looked really bad and are out. The start up to the bang is "really great": leave it alone.
- The long swell under the light ("aauuumm") is loved: 2 s to 5.6 s in `wave`, never shorter.
- The campus below is **alive, in slow motion**: cricket and badminton at their real places, somebody in every building, and something that comes near and means something (`meditate-world.js`).
- WASD and the mouse fly freely, and the hint says so.
- The wave in the bang has **smooth, round edges**: slow swells with a soft light (`wall` in the shader). The older one with torn, sharp tongues is out.

## The sitting (`meditate.js`)

| When | What |
|---|---|
| Breath 1 | Black. The ring comes slowly out of the dark, a few fine threads; breathing in, they come to rest in one clean circle with light in it, like a moon. Count 5 in the middle |
| Breaths 2–4 | Count 4, 3, 2. Circle and number fade (`ui`), memories come at the edges |
| Breath 5 (`S.world`) | Count 1. The breath out opens the ring instead of closing it (`opens`, `gate`), and the campus is inside as an outline. From here (`there`) breathing goes on by itself |
| Space held | Out of the body and up; let go: they hang still. C (on a phone "Down") sinks; what is right before the eyes melts away (`soft`), they rise through a tree; low beside the seat they slip back into the body |
| from `S.high` | The campus is a ball with a lit edge before the stars, then one star whose shine comes slowly (`shine`, `spin`) |
| `S.burst` | All stars fall into the point (`fell`, `FALL` 2.5 s, air drawn in); it trembles very finely as it takes in their power (`quake`), stops dead, hangs alone, and bursts (`since` > 0, see The burst) |

- **Rhythm:** hold = in, let go = out. Five good breaths, counted 5, 4, 3, 2, 1, then the place opens (about a minute and a half). One counts as good when they let go up to 1.3 s before the tone or within `S.grace` after it (`full`); otherwise it counts half, and that number comes once more (`half`, `stay`). Two sloppy ones make one good one, so nobody gets stuck. The breath has weight (`air`) and slows softly at the top. The tones go by a clock of their own (`call`, `due`, `LOW`), then there are `S.grace` = 4 s to answer (`ask`, `wait`). Early counts too: from half of the count on for letting go, any time for breathing in. A tone that is due within .6 s still comes (`pend`), an older one stays away.
- **Mistakes:** `part()`: let go before half of the count. The breath can be taken again at any time (`redo`); if the ring was more than three quarters full it counts as `half`, so every calm rhythm of one's own gets there, also without listening to the tones (tried: 3 s in and 3 s out up to 10 and 4). No answer: the tone comes again, twice, and the help with it (`slips`, `stay`); after the third `miss()` breaks it (`broke`). Letting go very late, but before `S.die` = 8 s, counts as half.
- **No press may be lost.** The press that starts it counts as breathing in if they keep holding; and while the ring is already dissolving because nobody answered, a press brings it back (`press`, `torn`, `spark` ease out). Both threw the owner out once.
- **The cosmos** (`field` in the shader, `drift(dt)`): it must never stand still, and it needs real depth (the owner, 31 Dec). Nine depths of stars and two of dust clouds. All of it slowly draws together towards the ball (`cosm`) and turns (`roam`), also while they only hang there; near ones move about six times as fast as far ones. Look, flight and a soft sway of their own (`sway`) shift each depth by its distance. While rising the near stars become short strokes (`rush`), kept small because it should stay calm. Reduced motion: a third of it, no strokes.
- **The burst** (`burst()`, `boom()`, shaders `nova` and `sparks`): the older one was a flat swirl of noise in the middle of the picture and looked made by an AI. The owner wants light that plays. So there is one light (`lum`: flash, two surges, an unsteady fire) and nothing else shines by itself: real smoke in space that throws shadows on itself, two glowing pieces that fly past and light what they pass, shafts out of the smoke, the outline wave, 11,000 sparks. The eyes adapt (`expo`), the camera is pushed back and drifts in. At the end the light grows again, pushes everything outwards and takes the whole picture: seconds 0 flash, .8 and 1.95 surges, 2.55 to 4.5 the white (`white`), full until 6.9 (`LAST`), then the eyes open into the real campus. The sound follows the same times (`wave`). Reduced motion: soft light, no surges, no flicker.
- **Rising** is one long movement: look, ball and shrinking overlap (`planet` 5 to 66 m, `tiny` from about 32 m, starting very slowly). Before, the ball stood still for a second and then dropped away.
- **Tapping around** (`taps`): six presses within 3 s break it. Fewer do no harm, the ring just doesn't fill.
- **Dying** (`harm` 0..1, `shake`, `swell`, `die()`): it must feel like strain, not like a zoom. The owner found a shaking orb too much: **the orb itself never shakes and keeps its shape**. Only its fine threads slip out of line, very subtly: in the first two breaths from the count of 3 on, in all later ones from about 1.7 s before the tone, coming on slowly, and less with every breath, as a sign that they open up inside (`shake`, `lo` in the shader; two threads stay and hold the circle). It grows slowly, a little with every heartbeat, a part of it slipping back. `Med.ondie` is what comes after it. On the playtest page it shows a picture of the gate; in the game it has to be a real new start there (step 6 below).
- **Leaving the campus** (`lost`): black, two good breaths are left, they breathe their way back.
- **Looking:** the mouse moves `aim`, `look` follows as if through water. When the hand rests, the gaze settles on the nearest thing. What they look at gets clear.
- **The night never holds still for them.** `her`, `herback`, `clock` and `words` keep to the corner of the eye and never get clear.
- **Lowest quality** (phones, weak computers): the game has no ink layer there, so `pen` brings one of its own. Without it the meditation is empty.
- `Med.sky` is the light of the sky for the pictures, `Med.there` says that the campus has appeared. Don't mix them up.

### The world below (`meditate-world.js`, `Med.world`)

It only puts figures into the pictures of the campus (`draw`), so they become outlines like everything else. One slow clock for each match; it runs slowest at the moments that count (`pace`).
- **Cricket** (`PITCH`, `match`): bowler, batsman, keeper, umpire, non-striker, fielders. Three balls in turn (`over % 3`): caught in the deep, bowled, an edge to the keeper. In every other one she stands far behind the wicket. The match finds the pitch by itself: from the `stumps` to the `brickpile` (or second stumps) about 20 m away. Move or turn those two and everybody goes along; without stumps nobody plays. After a move, look once whether the fielder in the deep stands somewhere sensible.
- **Badminton** (`RALLY`, `court`): four strokes that go round. In every third round nobody plays on the far side; she only stands there, and the shuttle still comes back.
- **Buildings** (`rooms`, `fill`): somebody stands in the corridor or room ahead of them, the first time always her. She has her back to them, turns round, and is gone before they see her face. Buildings stand on a base .45 m high: take `P.ground`, not `P.ys`.
- **What comes near** (`SIGNS`, `sign`): it hangs beside the look. Looked at for 2.6 s it gets clear and leads the way to where it belongs in the night; there it dissolves, and she stands at the place (`keeper`, `kept`). Key: the gate that will be shut. Charger: its table. Cane and dark glasses: the blue platform. The photo with an empty place in it: the photo wall. Whoever leaves it alone is left alone. No words, no explanation.
- The world is dimmed round such a thing (slot 9 in the ink shader), or it drowns in the lines of the trees.
- **The near cut** in `side()` is 2 m only while they rise through their own tree. Anywhere else, 2 m cuts a black hole into the ground and turns grass into long poles.
- Bat, stumps and shuttle can be heard from where they are (`sound.knock`).
- `S.night = 0`: she never comes.

### For whoever changes the cricket pitch or adds a mini game

The owner is planning a new pitch and more mini games (31 Dec). The meditation shows the campus as it is, so new things appear in it by themselves as outlines. Only the players are its own.
- **New pitch:** keep at least one object `stumps` on the ground floor (`!o.f`). The match finds it by itself (`get PITCH()` in `meditate-world.js`): a second set of `stumps` or a `brickpile` 16 to 24 m away gives the other end; with only one set and no bricks the direction comes from the stumps' own rotation (`r - 90`). No `stumps`, no match and no sounds of it.
- `seat.js` also looks for `stumps` and `brickpile`: the middle of them is what people on the grass look at. With one set of stumps it's only that end.
- **Check afterwards:** sit on the grass by the pitch, meditate, fly there. Is the batsman before the stumps, does the bowler come from the right end, does the fielder in the deep stand on free grass?
- **A new mini game in the vision:** as `court` (badminton) does it in `meditate-world.js`: one slow clock, `pace` slowest at the moment that counts, figures with `Photos.figure`, called from `draw`. Leave it out while the real game runs (`if (Med.Q.Badminton.play) return`). With `S.night > 0` she may be in it now and then, otherwise never.
- **Its Focus:** `Calm.init` in `calm.js` has the list `[Badminton, Volleyball, Carrom]`. A new game with `play.focusMax`, `play.focusCdMax` and `play.qte` only has to be put into it.

### Rooms that were never built (`nowhere.js`, 2027-01-01)
- Whoever flies through a wall into a room with nothing in it, or into the girls’ hostel, reads a line from the developer: one after about a second, another if they stay. Only in the flight, not on foot (the doors are locked there), and without any sound.
- New lines: put them into the lists at the top of the file (`ANY`, `LOW`/`HIGH` by graphics setting, `GIRLS`, `AGAIN`, `BOYS`, `STAFF`). The line about the power of the universe always comes first.
- Once a room gets furniture it is no longer "nowhere" by itself. Upper floors of the hostels and the staff houses are listed in `place()`: take them out there when they are built.

### Why it looks like this
- **Lines come from the surfaces, not from the colours.** `trace` reads what the campus engine keeps for its own ink (which way each surface faces, how far it is) and draws only the lines from it: R = line, G = grey tone, B = how near.
- **Grass draws no lines on grass** (`turf` in `TRACE`). The ground is laid in pieces of 6 m, each a slightly different green, and every seam came out as a long line across the lawn. Plants (bushes, tall grass) are drawn round the outside, faintly within, and more softly the nearer they come; otherwise they turn into big white patches in the flight. Paths, kerbs, drains and bare earth keep their edges: those are real.
- **3-point perspective:** every figure is taken by a camera very close and low (or high) with a very wide lens (`cam: {at, to, fov}`), so that things run together towards the top and reach out at the front.
- **4-point perspective:** the whole surroundings are taken once into a cube (`PLACES`), and each thing hangs in its own direction round the head. Both are shown through a curved lens (`ray` in the shader: `θ = k·atan(r / (k·f))`), so every straight line bends round the middle. Breathing in opens the lens a little.
- The places change every few breaths, one melting into the next.
- One figure's picture is made per frame. Those in view come first, the one looked at gets every second frame.

### Sound
- Air: constant and very quiet, without the breath in it. Pure chords **without detuning** (two tones a little apart beat, and that is a swelling again). **The "aum" is the lowest note of the chord sinking slowly and coming back** (`CH`: 73, 61, 49, 55 Hz, every second breath, also in the flight). The owner loves it; held still it was only an annoying "guun" (1 Jan 2027). The deep tone (`deeps`) always moves with it: when it stayed on D the two beat twelve times a second, like a helicopter. Nothing below about 49 Hz either, that flutters. After the eyes open nobody calls `sound.tick`, so `stop()` runs its own timer: the chord is gone in about 6 s, air and birds in 25 s, then the sound is switched off. Q silences that too. Birds, fainter with height. The two tones are `blade` (D and the A below it); while they hold on too long two heartbeats come faster and faster (`heart`).
- Birds stop while something of the night is near. That is the whole effect.
- In the game: `Q` means no sound at all.

### The last room of the boys' hostel (`Omen` in `nowhere.js`, 2027-01-01)

- The room at the end of the boys' hostel isn't empty in the flight: a board fills its wall. No faces, only seven dots, each joined by a thread to one in the middle, then "LATE NIGHT RITUAL" and "SHE IS STILL UNDER OUR CONTROL". It builds up while they're in the room and goes when they leave.
- It hangs where the real board hangs (`Hostel.BOARD`), but larger, so that it can be read from the door. On foot the real one has the faces.
- The subtitles there are the player's own ("Me"): `SAYS`, or `KNOWN` once they have seen the real board. Each once; they come again after 40 seconds away. No jokes in this room, and none of the vision's people stand in it.
- Writing is made of thin rods (`ABC`), because the lines are drawn from shapes. A new word needs its letters there.
- Not in a tour and not after the last day.

## What it gives in the game (`calm.js`)

`Calm.got({deep, gain})` when they get up: `gain` .20 after the flight, .05 for breathing alone.

- **Badminton, volleyball, carrom:** Focus holds longer (`focusMax / (1 - gain)`), comes back sooner, and the power shot is easier to hit. The ring gets the dotted mark and a warm extra piece, and shows itself for a few seconds after getting up.
- **At night:** every sound that has a place runs out from there as a thin drawn wave over floor and walls. Hers have a trace of red, and even when she stands still a faint one comes every few seconds. Whoever **stands still** sees them clearly. It also works in silent mode.
- Their heart beats softer and the picture is less dazed. It wears off in about 5 minutes of night, four times as fast near her.
- The clock is `Haunt.tick`, not `Folk.tick`: at night the people stand still and `Folk.w` is empty.

`calm-media.js`: two Xoutube videos (`calm`, `breathe`), two Xeels (`sevendays`, `holdit`), three lines for Dipu. Xoutube wants its words as `[from, text]`, Xeels as `[from, to, text]`. The page of Xoutube is a method of `Browser`, not of `Web`.

Both put themselves round what is there, no other file was changed. Playtest: `calm-preview.html` (night, badminton, volleyball, evening).

## In the game (`eyes.js`, since 2026-12-31)

The owner said yes. `eyes.js` joins the game and the two large files; it changes neither the seats nor `main.js`.

- **Starting:** whoever sits (chair, bench, planter, grass) gets `Meditate` over `Get up`: key `Z`, the torch button of a controller, or a tap. The words stand beside the lowered phone, never on it. The phone goes down, the lids close over the real view, and the place later starts from that very seat.
- **Loading:** `meditate.js` and `meditate-world.js` are fetched once somebody sits. **Their version numbers are in `Eyes.FILES`, not in `index.html`:** raise them there and in `meditate-preview.html`.
- **While it lasts:** the campus waits (`sim.hold`) and is silent; out of the body it goes on, so that people walk below. `Q` silences everything, `Esc` or `Z` opens the eyes, on touch the small cross. Midnight opens them too, and the night begins.
- **Afterwards (owner's wish):** bare hands. The phone stays in the pocket and the cane is down until they take the phone out themselves; all there is to do is `Get up`. The Focus ring shows itself above the words, never behind the key hints.
- **Time passes (owner: that's what it's for):** an hour after the flight, twenty minutes for the breathing alone, with their eyes closed (`timepass.js`). It stops at lunch, before six, at dinner and before midnight.
- **Night visions:** only once `Folk.awake` (`Med.S.night`). In tours and in the visit after Last Day there are none, and nothing is gained.
- **Breath held too long:** black, "Another life", they stand at the gate. What the meditation gave is lost, and so is where they were; the time and their things stay. After a night or a sleep the Focus is gone as well (`Calm.lose`).
- **Touch:** the game hides every `kbd` on touch screens; `eyes.js` shows the ones of the meditation again, since they are the words themselves there.
- Not judged yet: how it feels, how it sounds, how smooth it is, a real phone and a real controller.
