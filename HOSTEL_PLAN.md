# Hostels and back road: what is built, what is left

Written 2026-12-31 so that any AI can carry on. Do one small step at a time, look at it in the browser, then go to the next.
Tick the boxes as you go. Also read `HANDOVER.md` (the general notes on the simulator).

## Rules (do not break these)

- Nothing here is committed. **Never** run `git checkout`, `git restore`, `git stash`, `git reset`, never switch branches, never commit or push. That would destroy work that exists nowhere else.
- Other chats edit the same folder. Read a file again right before you change it, and make small exact replacements. Never write back an old copy of a file.
- Do not write into `simulator/levels/`, do not print `levels/.edit-key`, publish nothing online.
- Do not stop or test on ports 8123, 8124 or 8444 (the owner's). Start your own, from `simulator/`:
  `python serve.py --port 8149 --levels <some empty temporary folder>`
  and open `http://localhost:8149/?campus=original&time=11:00`. Stop it afterwards.
- After every change to a `.js` file raise its `?v=` number in `index.html` **and** `editor.html` (for `campus`, `level`, `models` it is the `f === 'campus' ? 1939` style in `index.html`). Otherwise the browser shows the old file.
- Run `node --check <file>.js` after every edit.
- The game says XIELIT, never the real name. Lucide icons, no emojis, no explaining sentences on the screen. Dialogue in natural Indian English. Real people in the owner's photos are not to be copied.
- Old campus versions (21 to 44) must stay the same: only change things inside `behind()` and `hostels()` in `campus.js`, or behind `KHAI`.
- Messages to the owner: short. Show pictures and let them judge.

## Where things are

| What | File, function |
|---|---|
| Both hostels (one function `house(F, girls)`, run twice) | `campus.js`, `hostels()` |
| Roads, drain, bank, trees, footpaths | `campus.js`, `behind()` |
| Wings, front, back block, beds, chairs, water corner, freezer | `models.js`: `hostelwing`, `hostelfront`, `hostelback`, `hostelbed`, `mouldchair`, `watercorner`, `washtrough`, `chestfreezer`, `greenjug`, `degchi`, `platestack`, `kitchenjars`, `ricesacks`, `chipbox` |
| Guard, warden, dragging out, cooks, water drops | `hostel.js`: `houses`, `watch`, `gate`, `toward`, `step`, `takeOut`, `mess`, `COOKS`, `drips` |
| Carrom boards | `carrom.js`: `INSIDE`, `YARD`, `yard()` |
| Visit after Last Day | `visit-more.js` (`Room`) |
| Warden's talk | `talk.js`, `Warden` |

**Local coordinates of a hostel (a, b):** a runs along the corridor, b is depth, **+b is the front (porch)**. Seen from outside, facing the door, +a is on the LEFT.
In the browser console: `sim.Hostel.houses[0].at(a, b)` gives the campus place `[x, v]` (0 = boys, 1 = girls), `.back(x, v)` the other way round.
Floors: hostel .48 m, mess and kitchen .03 m.

| Part | Place |
|---|---|
| Porch | b 14.6 to 18 |
| Games room | a ±5.9, b 8.6 to 14.45 |
| Upper dining (UD) with TV | a ±5.9, b 2 to 8.6 |
| Corridor | b ±2, a ±28.35 |
| Stairs at both ends | a ±25.7 to ±28.35, b .4 to 5.7 |
| Side doors | a ±7.85, b 4.3 |
| Water corner / trough | a +7.63 / −7.63, b −2 to −3.3 |
| Mess (LD), steps down at b −2 to −2.64 | a ±5.6, b −2.64 to −13 |
| First kitchen room, where they eat: one room, no wall in it (boys) | a −.95 to 5.6, b −11.4 to −16 (girls −13 to −17) |
| Store with the chips, opposite, through a door | a −5.6 to −.95, b −11.4 to −16 (girls −13 to −17) |
| Cooking, the last room, through the other door | a ±5.6, b −16 to −20.5 (girls −17) |

The story scenes in `hostel.js` use an older plan. The wings are now 6 m longer; `Hostel.wide()` / `narrow()` translate. Do not change the numbers in `PLANS`.

## Built (seen in pictures by day)

- [x] Round planter with the big tree back, moved a little towards the drain
- [x] Hostels raised, porch with three steps, side doors with steps and a paved path
- [x] One double door between games room and dining (not two)
- [x] Corridor 4 m wide and 6 m longer, no lines or rails across it, no iron gate, stairs at both ends, big end windows with trees outside
- [x] Boys pink inside, girls blue; same structure; the girls' kitchen door is locked and nothing is in there
- [x] Tiled corner with steel cooler, old filter, stains and dripping; wash trough with three taps on the other side
- [x] Rooms with iron beds behind the first doors (boys: right wing only; girls: both wings)
- [x] EXIT signs over the side doors, cafeteria plates, notice boards
- [x] Kitchen door moved to the right, the mess's left side door removed
- [x] First kitchen room: ledge under the window, red fridge, chest freezer, bench, black table, right wall with a shut door
- [x] Back road 2 m wider, drain and bank moved back; footpath and trail end at the road's edge instead of lying on it

## Checked in the browser (2026-12-31)

- [x] Carrom inside: board, three players and stools in the games room, nobody outside. Sitting down, one shot and getting up again work.
- [x] Guard and warden: five runs (both boys' wings, a room, the girls' corridor and back room), always dragged out to the porch, through no wall. (Since then changed, see below: no black any more.)
- [x] Card story by day and the sleeping guard at 23:10: in, last room, caught, thrown out, back on the porch.
- [x] Visit after Last Day: the guard asks, Dipu signs, the way stays open, the carrom room works.
- [x] Walks: porch, games, dining, corridor, steps, mess, kitchen, second room, store, both sides of a side door.
- [x] Nothing stands in the ways of Rana, the fire student and the girls near the hostels; no tree on any path.
- [x] Routes from the gate to Academic, Admin, parking, ground, khai, back road, boys, girls, boys' mess and a side door.
- [x] 22:00 and 03:10 without console errors; 6 to 9 ms a frame; `editor.html` opens.
- [x] Wash trough brought forward; the solar lamp moved off the boys' forecourt.

## Second round (2026-12-31, after the owner's new pictures)

- [x] The drain runs straight on past the boys' hostel and ends in the khai, which now reaches round there (`NOOK`, `B_` in `behind()`). Badminton court beside the left wing, middle at a -19.4, b 16.6: only scenery so far, `badminton.js` still plays on the west lawn.
- [x] Plants along the drain: every clump of `weeds`, `tallgrass` and `bush` with `o: {v: n}` grows from its own number; `wild()` spreads them unevenly.
- [x] Doors: they stand at b 1.97 and the corridor's floor goes to 2.04, so floor, wall and door agree. All rooms have numbers. The door on top of the stairs was turned wrong (`upPut`).
- [x] Toilet at the end of the right wing (a -28.2 to -23.1, b -2 to -8.2) in both hostels: basins and cubicles left, urinals right (boys only), mirror beside the door.
- [x] Dirt: models `grime1` to `grime3` (walls) and `grimefloor`, painted in `pictures.js`.
- [x] Light stripes on walls: a wall lamp's light starts in front of the wall and also reaches it at a flat angle (`level.js`); a roof must end in the middle of an outer wall (`sill` in `hostels()`), not at its face.
- [x] Guard and warden walk by `Hostel.within_()` (a small grid of the house only; never use `Own.walk` for them: it searches the whole campus if there is no way and freezes the game), climb the stairs (`flight`, `climbed`, `come`) and take the player out by the side door on foot (`wayOut`, `takeOut`). No black cut there any more.
- [x] Carrom: round fists without fingers, arms go over the frame.

## Third round (2026-12-31)

- [x] `court.js`: badminton and volleyball on the court beside the boys' hostel, one after the other (they change every few minutes, and walk out of the side door). `badminton.js` and `volleyball.js` still count in places on the west lawn; Court moves everybody there before a call and back afterwards, and turns what is drawn (`turn` in `level.js`). Which court is live depends on which is nearer to the player. In those two files use `Court.ground` and `Court.from`, never `Own.place.ground` or `Night.from`.
- [x] Boys' mess ends at b -11.4 (girls' -13), the kitchen's middle wall is at -16. The room with the black table had a wall of its own at a 1.15 for a while; the owner had it removed (three rooms: eating, store, cooking). The store with racks, chips and the grey fridge (`drinkfridge`), its door opens. Taking chips or a drink: `Hostel.SNACK`, jokes about the unfinished game.
- [x] Room at the end: racks, open and closed cartons, `debris`, `cobweb`, one low lamp (`bulb` with `low`).
- [x] Doors with `o: {way: -1}` open only to that side, here into the rooms. Only boys look out of the doors (`Hostel.boy`); the door is pulled to with `Night.shut`.
- [x] The warden stayed outside because `Folk.hush()` in `onShove` ends the drag before `onDone`: never call it there.

## Fourth round (2027-01-01): going in as Dipu

- [x] Showing the card counts for the whole day (`Hostel.pass`), until the guard finds out; before, it ended as soon as one crossed the middle, and the other wing threw the player out.
- [x] In the left wing the `Hostel warden` (his post `bwarden`) calls “Dipu!” and walks the player over to the right wing (`wrong`, `startDrag` with `soft`). By night he isn't there.
- [x] After the board the guard comes in (`hunt`, `hunted`): “I just checked the records. You aren’t Dipu.” On the way out: everyone looks the same in here; on low graphics the player answers that it's the potato PC (`same`).

## Left to do

1. [ ] The owner looks at everything and says what is still different.

## Waiting for the owner

- More pictures of the pathway outside the hostels.
- Then the Academic Building, piece by piece. The Admin side stays as it is.
