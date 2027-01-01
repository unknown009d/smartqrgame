# Xiktok and ads still to build

Four parody ads, written out so that anybody can build them. **Nothing in here is built yet.** The example below and the check at the end were tried and work; the numbers in the shot tables are a plan and have to be looked at. It is an extra and not part of the main game: do it when there is time, one ad at a time, each finished and looked at before the next.

- [ ] 1. Topper Point Classes (the same boy is always first)
- [ ] 2. Xultra Cement (the wall is too good)
- [ ] 3. Xirma washing powder (too white)
- [ ] 4. XIC Insurance (the agent calls inside somebody else's Xiktok video)

## How an ad is made

All ads are entries of `ADS` in `xeels-ads.js`. **Read `xoroline` and `xhandu` there first and copy their way of working.** An entry looks like this:

```js
topper: {who: 'Topper Point Classes', ad: 1, t: 'text under the video', by: 'name of the music', tune: 'comic', likes: 1204, long: 20,
  words: [[.4, 2.6, 'Teacher: What is said.']],   // from second, to second, subtitle
  hits: [[2.6, 'ding']],                          // at second, noise
  talk: [['Joy', 'a comment']],
  f(t) {                                          // t = seconds; gives back the camera and who stands there
    const [n, k, s] = R.cut(t, [3, 3, 14]);       // number of the shot, how far through it (0–1), its own seconds
    return set(200, 1.5, 201.9, 200, 1.2, 199.2, .78, r => { hall(r, [.56, .52, .44]); Photos.figure(r, 200, 0, 199.2, MAN, {h: 0, mouth: say(this, 'Teacher', t)}); });
  }},
```

| Helper | What it does |
|---|---|
| `set(x, height, v, X, Height, V, fov, r => {…})` | camera at the first point, looking at the second, in the empty studio. Its middle is x 200, v 199.2, the floor is height 0 |
| `{...set(…), hud: (g, W, H) => strip(g, W, H, w => {…})}` | writing over the picture. Always inside `strip`, so it also fits the wide picture on Xoutube |
| `text(g, 'words', x, y, widest, size, {c, line, w, rot})` | one line of text, shrinks to fit |
| `burst`, `glint`, `box`, `lin` | star badge, sparkle, rounded box, gradient |
| `hall(r, wallColour)` | floor and back wall |
| `r.cube(x, bottom, v, wide, high, deep, turn, colour)` | a box |
| `r.bar([x, y, v], [x, y, v], thickness, colour)` | a stick or a limb |
| `r.orb(x, y, v, wide, high, colour, deep)` | a ball |
| `Photos.figure(r, x, 0, v, look, {h, mouth, arms, go, gait, lean, nod, face, sit})` | a person. `h: 0` faces the camera |
| `arms: z => [[hand], [elbow]]` | z is 1 or -1 for the two arms, each point is [sideways, height, forward] |
| `say(this, 'Name', t)` | moves the mouth while that person's subtitle shows |
| `slab(…)` | a board that falls over, see `xhandu` |
| `R.cam(x, v, y, X, V, Y, fov, {who})` | a camera out in the real campus. Note the other order: x, v, height |
| `R.smoke(r, [[x, y, v, size, howThick, seed, colour]], t)` | the game's own smoke. Draw it last. Never build smoke out of balls |
| `R.shake(t, k)` | shaking hand, already still when motion is reduced |

Colours are `[red, green, blue]` from 0 to 1. Music: `song calm dance comic chase night`. Noises: `tock crack thud crunch buzz ding sting cheer pour`.

**Then** add the new key to `R.FILL` (between the Xiktok) and to `Ads.LIST` (before Xoutube videos), both in `xeels-ads.js`.

### Mistakes that were already made once

- In the studio the camera looks at people from the front, so **a bigger x is on the left** of the picture. With people the same: `z > 0` in `arms` is the arm on the left.
- The picture is upright and narrow. With the camera at v 201.9 and fov .78 you see only about 55 cm to each side of the middle. For two people or a wall go back to v 203.3 and fov .82, which shows about 1 m to each side.
- Everything in the studio needs height 0 = floor, which `set` does by itself. With `R.cam` outside, take the ground from `R.g(x, v)`.
- With the phone lowered the video stays black in a test. Raise it: `sim.Seat.use.phone(true)`.
- Subtitles stand at 65 % of the height, writing at the top belongs above 25 %, and the lowest 20 % is covered by the name and the title.

### Rules

- Simple English, no filler words, no real brand names. The institute is always XIELIT. No emojis.
- Subtitles only, nobody gets a voice. `Q` must silence everything (the player does this if only `tune` and `hits` are used).
- Nothing eerie in here. No jokes about somebody's body, religion or caste.
- `Haunt.calm` means reduced motion: no shaking and no flashing.

## 1. Topper Point Classes — `topper`, 21 s, tune `comic`

**The joke:** every photo on the wall, in every exam and every year, is the same boy. He has never got away.

Look: `BOY = {hair: 'short', skin: '#b67d50', c: '#dfe6ee', wear: 'shirt', legs: '#2b3a5c', shoes: 'formal', tall: .3, tuck: true}`. Teacher: `MAN` with a tie.

| Shot | Seconds | Picture | Subtitle |
|---|---|---|---|
| 0 | 3 | Teacher in front of a red and yellow wall, one arm up. Top: `RANK 1` very big, with a `burst` | Teacher: Who is first in the whole state? |
| 1 | 3 | The boy faces the camera, stiff, thumb up. Banner: `RANK 1 · 2019` | Teacher: Our student! |
| 2 | 4 | Hard cuts, every .8 s, same boy, same pose, another wall colour and banner: `RANK 1 · 2021`, `RANK 1 · NURSING`, `RANK 1 · ARMY`, `RANK 1 · COOKING`, `RANK 1 · GIRLS` | Teacher: Also our student! |
| 3 | 4 | Close to the boy's face. He now has grey hair (`grey: true`) and speaks without moving anything else | Boy: I finished school in 2009. |
| 4 | 3 | Teacher's hand comes from the side onto his shoulder. The boy looks at the hand (`face`) | Boy: They don't let me go home. |
| 5 | 4 | End board: `TOPPER POINT CLASSES`, below it `100% RESULT*`, very small `*of one student`. The boy stands small at the side, thumb up | Teacher: Admissions open! |

`hits`: `ding` at the start of every cut in shot 2, `sting` at 10, `cheer` at 17.
Title: `Every topper is OUR topper.` Comments: Arnab `he was first when my father was in school` · Mampi `Somebody check on him.` · Topper Point Classes `He is very happy here.` · Riya `rank 1 in GIRLS??` · Joy `he gave me his number and it was just help`

## 2. Xultra Cement — `cement`, 22 s, tune `song`

**The joke:** the cement is so strong that the family forgot the door, and now nobody can get out or in.

Studio with a wall right across it: `r.cube(200, 0, 199.0, 3.2, 2.6, .18, 0, [.66, .65, .62])`, with thin darker lines as bricks. One small hole at x 200.35, height 1.45: do not cut it, put a dark box `.34 × .26` on the wall and draw the face in front of it.

| Shot | Seconds | Picture | Subtitle |
|---|---|---|---|
| 0 | 3.5 | Father (`MAN`) proudly puts his hand on the wall. Top: `XULTRA CEMENT` | Father: I built this house with Xultra Cement. |
| 1 | 3 | A man runs against the wall with his shoulder and falls down. The wall does not move. Small dust with `R.smoke` | Father: Nothing can break it. |
| 2 | 3 | A big hammer (`r.bar`) hits the wall, the head falls off the handle | Father: Nothing! |
| 3 | 4 | Mother's face in the small hole | Mother: Where is the door? |
| 4 | 3 | Father looks at the camera, then slowly at the wall (`face`). No music sound needed, just stillness | (he forgot the door) |
| 5 | 2.5 | A hand comes out of the hole with a lunch box, Father takes it | Mother: Eat. Then call somebody. |
| 6 | 3 | End board over the wall: `XULTRA CEMENT`, `Strong. Too strong.`, small `Please plan the door first.` | |

`hits`: `thud` at 4.6, `crack` and `thud` at 8, `sting` at 13.6, `ding` at 19.
Title: `Xultra Cement. It stays.` Comments: Pintu `My uncle is still inside.` · Bikram `Why did nobody climb over it?` · Rupa `The lunch box part made me cry.` · Xultra Cement `The family is fine. We send food.` · Guard `Finally a safe building.`

## 3. Xirma washing powder — `powder`, 20 s, tune `dance`

**The joke:** the shirt gets so white that nobody can look at it, and in the end it works like the sun.

White shirt look: `c: '#ffffff'`. The glow is drawn in `hud` with a radial gradient around the chest that grows from shot to shot. It must grow slowly and never flash.

| Shot | Seconds | Picture | Subtitle |
|---|---|---|---|
| 0 | 3 | Man with a shirt full of brown spots (small flat `r.orb` on the chest), sad | Man: Tea. Mud. Curry. Tea again. |
| 1 | 3 | Hands over a blue bucket, foam from white orbs, one hand pours powder. Top: `XIRMA` | Woman: One spoon of Xirma! |
| 2 | 3.5 | Man in the white shirt, arms wide, soft glow, some `glint` | Man: So white! |
| 3 | 3.5 | Two people in front of him put an arm before their eyes, the glow is bigger | Woman: I used two spoons. |
| 4 | 4 | Outside at night on the front lawn, camera with `R.cam` and `sky: Sky.made(-20, 180, 1320)`. He stands there and lights up everything, birds think it is morning. Two people sit next to him and read books | Student: Can you stand a little to the left? |
| 5 | 3 | End board: `XIRMA`, `Whiter than it should be.`, small `Do not look at it directly.` | |

`hits`: `pour` at 3.4, `ding` at 6, `cheer` at 6.4, `ding` at 17.
Title: `Xirma. Whiter than white. Then whiter.` Comments: Dipu `we should put him on the cricket ground` · Mr. Saha `I could read until eleven.` · Tuli `my phone turned its brightness down by itself` · Hradhe `Good light! No editing!` · Mampi `Two spoons is too much.`

## 4. XIC Insurance — `insure`, 24 s, tune `calm`

**The joke:** it starts as a normal Xiktok video by somebody else. Then an insurance agent calls into it, and even the person in the video can't get rid of him.

It begins as a real film, so whoever swipes thinks it is one: for the first 4 seconds give back `R.ALL.golden.f.call(R.ALL.golden, t)`. No player code has to be changed. For those seconds it still says "Sponsored", which is fine.

| Shot | Seconds | Picture | Subtitle |
|---|---|---|---|
| 0 | 4 | The start of the film `golden` | |
| 1 | 3 | The same film goes on, but a call card slides in from above (drawn in `hud`): dark rounded box, green and red circle, `XIC Insurance is calling` | |
| 2 | 4 | Studio, close: the agent with a tie, phone at the ear, big smile (`smile`) | Agent: Hello! Are you alive? |
| 3 | 4 | The agent holds a paper towards the camera | Agent: Very good. For how long? |
| 4 | 4 | The toilet door of a corridor or a plain door in the studio, the agent looks out from behind it | Agent: I am only calling for two minutes. |
| 5 | 5 | End board: `XIC INSURANCE`, `We will call again.`, after 2 seconds the call card slides in again over it | |

`hits`: `buzz` at 4.1, 4.9 and 5.7, `ding` at 7, `buzz` at 21.2 and 22.
Title: `XIC Insurance. You can’t miss us.` Comments: Joy `he called me while I was watching him` · Mampi `that was MY sunset` · Bikram `He asked how long I plan to live. I said till Friday.` · XIC Insurance `We tried to call you about this comment.` · Pintu `I have four policies now.`

## How to check one

1. `node --check xeels-ads.js`, then raise its `?v=` in `index.html`.
2. Run a server of your own on a free port: `python serve.py --port 8157 --levels <temporary folder>`. Never use 8123, 8124 or 8444, and never write into `levels/`.
3. Start the game, then paste this into the console. It shows one picture for every second and a half and lists errors:

```js
const K = 'topper', q = sim.Reels.ALL[K], d = document.createElement('div'); d.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#222;display:grid;gap:3px;align-content:start;grid-template-columns:repeat(8,96px)'; document.body.append(d); d.onclick = () => d.remove();
for (let t = .5; t < q.long; t += 1.5) { const c = document.createElement('canvas'); c.width = 230; c.height = 410; c.style.cssText = 'width:96px;height:171px'; d.append(c); try { const s = q.f(t), u = s.hud; s.hud = (g, W, H) => { u?.(g, W, H); sim.Reels.write(q, t, g, W, H); }; sim.Reels.apart(() => sim.Desk.shoot(s, c)); } catch (e) { console.error(t, e); } }
```

4. Look at every picture: is a head cut off, does a hand go through something, can the joke be understood without sound?
5. Look at it once in Xocial (Xiktok tab) and once as an ad before a Xoutube video, on the phone and on the computer. Press `Q`: it must be silent.
6. Tick it off at the top, and add it to the "More Xiktok and advertisements" line in `HANDOVER.md`. Don't commit unless the owner asks.
