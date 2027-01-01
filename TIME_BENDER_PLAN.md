# The Time Bender: the old man under the tree

Written 2027-01-01 from the owner's drawing and words. **Status (2027-01-01, uncommitted): the place and the old man are built, steps 1 to 3 below, without the changed lines. The smoke doors, the way between and New Game + are not.** Until then the old choice wheel and the fade stay. What is marked *(proposed)* isn't the owner's word yet.

**What is there:** the trodden trail from behind the Admin Building, the way through the khai, the clearing (`behind()` in `campus.js`, campus number 48; `thicket()` in `level.js`), `greattree` and `stoneseat` (`models.js`), and `bender.js`: his pose, hair and dhoti, the light, the sound that goes from the campus noise to silence, the thought when the seat is empty, half as much again from a meditation there, and the leaves that close at night. Round the clearing stands a forest and no wall of leaves (the owner's wish): `thicket()` gets a fourth value, how far one can walk, and puts trunks out to 38 m into the mist; `Bender.day()` and `rays()` make the light beams, by the height of the sun. The owner's corrections of 2027-01-01: the brick ring (`stoneseat`) belongs to the tree, which grew in it; three rows, broken, mossy ("shewla"), with roots through it. The old man sits on its front edge with his back against the tree (changed again the same day), level with the eyes of a player who stands; the player sits and meditates on the ground before him and looks up at him. The forest is dark inside even by day (`gloom()` in the light pass), with fireflies (`flies()`). The tree is the tree of life and is called **Xagdarsil** (after Yggdrasil; the name is cut into the ring): its stem goes up through the roof, its crown has four layers, its roots run over the whole clearing and along the way. The sandy way (`DOWN` in `campus.js`) starts at the end of the tiles at the corner of Admin; nothing may stand in it. The ground falls slowly along it (`relief.way`), and `closing()` in `level.js` thickens the wood beside it, with pairs of leaning trees like doorways and a roof in three layers (`roofed()`) that leaves no sky over the clearing: beams of light only make sense under a closed roof (the owner's words). `gloom()` darkens step by step along the way; dust (`DUST`) and fog banks drift in depth. The owner wanted **an orange dhoti**; that overrides "no orange cloth" below.

**Owner’s latest word (2027-01-01, evening), all built:** no name plate on the ring; no rails or roots along the path; never a smooth dark ball as a filler, neither behind the trunks nor in the roof (leaves only); bark with golden cracks (never green, not too many), wrapped once round the trunk and once along each limb so that no joints show (`bark()` in `bender.js`); at night the tree lights its clearing. The path is on no map and nobody jumps there (`hush`). Under the tree the phone stays in the pocket (`Bender.still`), one only sits, and meditating goes by itself: three breaths, nothing to hold (`Eyes.begin`). Floating over it from a meditation elsewhere: “Ohh! What’s that?” (`Eyes.sees`). The old man’s body never turns, only his head, slowly, at most 90° (`Bender.look`). The tree has an article on Xikipedia with a picture (`xagdarsil.webp`) and the story of how the world began: last in the lists, found by “golden tree”, “tree of life”, “bright tree” or “dark forest”. Xoogle keeps its pills, “More” brings out others; the explore page of news cards is put off.

**The doors, as the owner wants them (2027-01-01), for the next round:** like Thanos arriving in the film, not a clean oval.
1. Dust, leaves and small stones on the ground begin to creep towards one point. Nothing else happens for a while. Slow, full of anticipation, never rushed: about 14 s in all.
2. They rise and turn like a tornado, and out of that dust comes thick, soft, grey-brown smoke. Very smooth.
3. Violet light grows inside the smoke, and short thin violet bolts run through it (theirs are blue).
4. Its middle goes dark and opens. Whoever steps out is first a shape in the dark.
5. Afterwards the smoke stops turning, hangs for a moment and thins, and the dust and stones fall to the ground and stay there.

How: a ray-marched volume over the finished picture with the picture's own depth, hooked in from outside as `calm.js` does it (`Scene.draw` gives the camera, `Ink.end` the moment, `ink.pics[1]` the depth in `w`), drawn at half size; a small 3D noise texture turned round the upright axis; bolts as lit points inside it; the grains as points that fly freely once it stops. With `Haunt.calm` no flashes. First as a page to try, then in the game.

![The owner's drawing](sketches/time-bender.webp)

Read `HANDOVER.md` sections 3 to 5 first. This replaces the old man behind the Admin Building (`Sage` in `folk.js`), which the owner called "really bad and effortless": he stands under some trees, and a choice wheel starts the ending.

## Who he is

A master of meditation. He sits deep in the jungle and can open doors into another time. "Time Bender" is only our name for him. In the game he stays `Old man`, and nobody explains him.

**He belongs to nobody:** not to the people upstairs, not to her. No beads, no mark on the forehead, no orange cloth, no symbol, no prayer (rule: nothing religious).

## The place

After the drawing, seen from where one comes in:

- **The tree** fills the picture. Very old, its trunk wider than he is tall. Right above his head it splits into two great limbs that leave the picture left and right.
- **"Daal pala"** (ডালপালা, branches and twigs): they come down on both sides like curtains. Hanging roots and creepers, some wound round the trunk, some reaching the ground.
- **The seat:** round, of old stone blocks in rows, about 3 m wide and .9 m high. Roots have grown over its left edge and down its side.
- **Him:** in the middle, legs crossed, back straight, arms stretched out to his knees, eyes closed. Grey curls down to the shoulders, a bare chest, a round belly, a plain cloth round the hips.
- **The pot:** a small round water pot on his left, which is the right side of the picture.
- Grass and ferns in front. Dense all round, green light from above, no sky except straight up.

**Where:** in the khai, the overgrown hollow behind the Admin Building, about `x -12, v 90`. Measured: the edge is at v 69, the floor lies 5.2 m lower from v 80 on, and one can walk down the slope and up again. Today only the closed rim at v 70 keeps people out.

**How one gets there:** a narrow trail where the grass is trodden down, from behind the Admin Building to the rim. There one pushes through hanging leaves. Then down, about 20 m, the walls of leaves closer and closer, the campus quieter and quieter, until the clearing opens.

Building it:
- `area.wild.clear` in `behind()` (`campus.js`) keeps lines free of plants. Trail: `[[[-12, 67], [-13.5, 74], [-9.5, 81], [-12, 86]], 1.1]`; clearing: `[[[-12, 90], [-12, 90.5]], 6.5]`.
- `thicket()` (`level.js`) closes the rim with `solids` every 4 m. Leave out those nearer than 1.2 m to a `clear` line. But the existing `clear` line near the hostel must stay shut: mark ours with a third value, `[line, width, true]`.
- Put solids along both sides of the trail and round the clearing, so that nobody walks into the rest of the khai.
- Above the trail and the clearing the crowns (`over(4.6, 13, …)`) must close again, or one sees a hole from the upper floors.
- New models in `models.js`: `greattree` and `stoneseat`. Look at `oldtree` for the way they are made; leaves from `Leaves` (`leaf.js`). No leaf shape repeated in a row, nothing flat.
- The campus has its own number (`made`, 47 now). Look how 46 → 47 was done, and ask whether another chat is raising it too.

## When he isn't there

The place can always be visited, by day. The seat is empty. The pot stands there, and it's full.

- Once per visit, a few seconds after coming in. Me: `It’s so quiet here. Like somebody just got up.` *(proposed; the owner's idea: "This place feels like already blessed")*
- Looking at the pot: `The water is still moving.` *(proposed)*
- No campus sound here: leaves, one bird, water drops. No phone message arrives.
- **The best place to meditate.** One sits down on the edge of the seat (`Seat`), then `Z` as everywhere. Here it gives half as much again (`Calm.got`, `gain` .30 instead of .20), and the breath is more forgiving. Nobody says so. `eyes.js`, `calm.js` and `seat.js` belong to the meditation chat: ask there first.
- From 2:50 on and in the blind walk the leaves don't open.

## When he is there

1. **Pintu was taken** and the player has seen what it did to him (`Endings.isRegretReady()`), as today. Somebody then says `go to the old man in the trees behind Admin` (`folk.js`). New: `Go behind Admin, into the jungle. Somebody sits there, under the old tree. He’s not from this campus.`
2. **An ending is behind them and they want another one** (the owner's second idea, see New Game +).

## The two doors

No choice wheel any more. One walks.

1. They come nearer than 5 m. He doesn't open his eyes.
   - Old man: `You came back for somebody.`
   - Me: `Can I change it?`
   - Old man: `You can go back. You can’t go back twice.` *(all proposed)*
2. He lifts both hands from his knees, slowly. Left and right of the seat, about 3 m from him, two doors open: first a thin upright line, then it widens.
3. **A door:** 1.3 m wide, 2.3 m high, an upright oval. Inside pure black. Round it slow, heavy smoke with a dark violet edge (`#3a1d6e` to `#7b4fd0`), falling down and creeping over the grass. It lights the leaves violet. No swirl, no spiral, no sparks.
4. **What is behind each** one sees in the black, faint and small:
   - left, *I'll take his place*: a row of candles going away, and Pintu with his back to us.
   - right, *I'll save us both*: the open main gate at night, and two people.

   Nearer than 2.5 m, as a thought: `I’ll take his place.` / `I’ll save us both.`
5. At the last step he speaks, without looking: `Careful. It gives you exactly what you ask for.` *(proposed; the owner: "Be careful what you wish for", or something as mystical)*
6. They walk in. Nothing to press. Behind them the door closes to a line and is gone. So does the other one.

Whoever turns round and leaves may come back: the doors close after 10 m and open again next time.

## The way between

A black space without end, and quiet. One walks through it alone, about 15 seconds.

- Small violet points lie on the floor, and only they show that there is one. Round each step they drift apart and settle again.
- On both sides a plain iron railing, like the one in the Admin stairwell. It comes out of the dark and goes into the dark.
- Ahead, one faint light. Halfway, for a moment, the sound of that night: for the left door the chanting, far away; for the right one the chain on the gate.
- Then the points go out from behind, the light grows dark, and the picture goes black. **The ending begins in that same black,** so that there is no cut.

They can stop and turn round, but behind them the way is the same.

## Building it

New file `bender.js`, object `Bender`, loaded after `endings.js` and before `main.js`: `tick(dt, w)`, `draw(r)`, `offer(w)`, state `away | empty | sits | opens | open | inside`. Called where `Loop` is called.

| What | How |
|---|---|
| The old man | take `Sage` out of the day's list in `folk.js` (lines with `sage`, `Sage`) and the wheel under `g.key === 'Sage'`; `Bender` draws him with `Photos.figure`. That has no crossed legs: add a pose. Round fists, no fingers |
| Smoke | the game's own shader, `Coffee.drawWisps` as at the bonfire (`folk.js`), never blobs |
| The space | as the dream builds its own small campus (`Dream.build`), or far away from everything on the same one, with fog in black |
| Going on | `Endings.start('willing', w)` left, `Endings.start('retry', w)` right. Both begin by fading to black. We are black already: right after the call set `Endings.s.fadeT = 1.3; Den.dark(1)`, or the jungle flashes up |
| Motion | with `Haunt.calm`: nothing drifts, the doors fade in, the space is shorter |
| Phone | no key needed anywhere, so touch and controller work by themselves |

The pull request by `303` says for this ending "behind the admin building … ask the old man" (`dev-story.js`). That stays true.

## New Game +

The owner: every day becomes the next day; if nobody was taken, they resign and can walk about freely, with New Game +, or go to the old man because they want another ending.

- After **Last Day** the start screen has **Just visiting** (built) and, new, **New Game +**.
- While just visiting, he sits under his tree, and there is **one** door. Above, one sees the campus in the morning. Old man: `You left. And still you’re here.` *(proposed)* Through it, New Game + begins.
- **What it is:** the normal campus, the next day (`days.js`), with the job back. Kept: the endings seen (`sim_endings`), the best scores, the pull request. Gone: whatever the last ending changed (`Visit.fresh()` does that).
- `LAST_DAY_PLAN.md` says that the old man is switched off during a visit. The owner has changed that, for him only. Everything else there stays.

## In which order

1. The place: trail, clearing, tree, seat, pot. Show the owner a picture next to the drawing **before going on**.
2. The empty place: sounds, thoughts, meditation.
3. Him, his pose, his lines.
4. The two doors.
5. The way between, and into both endings.
6. New Game +.

After each step: does the khai look the same from outside and from the upper floors? Does the picture stay as smooth as before, down there too?
