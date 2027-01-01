# The blind walk: the app must really lead the player

Written 2027-01-01 for a weaker agent. **Status: nothing built. Wait for the owner's go.** The steering in step 1 was tried in the running game, the rest was not.

Read `HANDOVER.md` sections 3 to 5 first. Files: `blind.js` (`Led`), `phone.js` (`App`, `Voice`), `main.js`, `index.html`.

## Why it has to change

The owner, 2027-01-01: "the app is currently not helping me as a blind in the game at all". That is true. A test player who did only what the phone says (turn until the buzzing stops, then walk) started at the gate:

| To | Result |
|---|---|
| Reception | stuck at the front wall, 8 m beside the door |
| Library, Startup Incubation Centre | stuck on a wall in the lobby |
| Academic Building | not there after two minutes, stuck twice |

What is wrong, in the order of importance:

1. **The app doesn't know that they drift sideways.** It only counts steps. The buzzing is silent up to 30° off, so whoever walks 25° wrong is told that all is well.
2. **At a wall it repeats itself for ever.** "Stop. Wall right in front of you. Feel for the way with your cane." came every nine seconds for over a minute, and never which way to go.
3. **It asks "Where would you like to go?", and nothing says how to answer.** The screen shows only Move and Run. `T` is never mentioned.
4. Sentences without a recording are read by the browser's own voice in the middle of the walk (`Voice.missing` lists them).

## Rules

- Only the blind walk changes (`Led.on`). By day the app stays as it is: it has to match the real Android app.
- The player never sees the campus here. No arrows, no map, no explaining text.
- It must work without sound (`Q`), without vibration, and with `Haunt.calm`.
- It must be easy. Nobody may get stuck for more than about five seconds.

## Step 1: steer along the real way (tried, works)

With this, the same test player reached Reception, the Library and the Startup Incubation Centre, in about a minute each, without touching a wall.

Put into `Led`:

```js
/** The way to where they're going, over the real floor. A new one every two seconds; if there's none, the last one stays. */
route(dt, w, to) { // to: {x, v}
  if ((this.re = (this.re ?? 0) - dt) <= 0) { this.re = 2; const q = Own.walk(w.x, w.v, to.x, to.v, {f: 0, y: w.y}); if (q?.length) this.way = q; }
  return this.way;
},
/** The farthest point of it, up to 2.5 m ahead, to which nothing stands in between. Without that test they are led into door frames. */
ahead(w) {
  const K = this.way; let b = 0, near = 1e9; K.forEach((q, i) => { const d = hypot(q[0] - w.x, q[1] - w.v); if (d < near) { near = d; b = i; } });
  let t = K[b], gone = 0, px = w.x, pv = w.v;
  for (let k = b; k < K.length && gone < 2.5; k++) {
    const d = hypot(K[k][0] - px, K[k][1] - pv), n = max(1, Math.ceil(d / .3));
    for (let i = 1; i <= n && gone < 2.5; i++) { const q = [mix(px, K[k][0], i / n), mix(pv, K[k][1], i / n)]; gone += d / n; if (!Own.clearLine(w.x, w.v, q[0], q[1], w.y, .24)) return t; t = q; }
    [px, pv] = K[k];
  }
  return t;
},
```

Each frame while `App.phase === 'go'`: `this.aim = ang(atan2(t[0] - w.x, t[1] - w.v) - w.h)`; positive is right.

`phone.js` must keep out of it. Where `Led.on && App.phase === 'go'`:
- `App.tick`: `err = Led.aim`, and `buzz = cl((abs(err) / RAD - 12) / 40)`, so that it already buzzes at 12° off. Skip "wrongFor" and `astray`.
- `App.moved`, `App.bump`: return at once.
- Less than 1.2 m from the goal: `App.arrive()`.

`phone.js` is loaded before `blind.js`: test with `typeof Led !== 'undefined'`.

Only goals on the ground floor for now. For anything upstairs, lead to the lift or the stairs as today.

## Step 2: what it says

Few words, each at the right moment. Nothing twice within six seconds.

| When | Words |
|---|---|
| A bend of more than 35° comes, 5 m before | `In about 8 steps, turn left.` (the number from `steps(m)`; without a recording leave the sentence out) |
| At the bend | `Turn left.` / `Turn right.` / `Turn around.` |
| Facing the right way again | `Go straight for about 10 steps.` |
| 12° to 60° off for more than 2 s | `A bit more to your left.` |
| Passing a landmark | its name only: `Administrative Building.` |
| On the right way | silence. Silence means: good. |
| Against a wall | `Stop.` and then at once the way out: `Turn left.` Never "Feel for the way". |

Check every sentence: `VOICE_CLIPS[Voice.key(s)]` must exist. All those in the table do, for these distances. After a walk `Voice.missing` has to be empty.

## Step 3: feel, hear and see where the orb is

The orb floats at the point from `ahead()`. Three ways to notice it; each alone must be enough:

1. **Buzzing** in the hand, as today: the more, the farther off. Silent when right.
2. **Sound:** a soft, warm tone from that point, left or right by ear, one every 1.4 s, closer together when they face it. Place it as `Night.patter` places its steps (`haunt.js`). Quieter while the app speaks.
3. **Light:** they still see light and dark. The orb is the only colour left: a large, soft violet glow. Straight ahead it is in the middle; off to the side it moves to that edge and stays there. A `div` under the phone, `radial-gradient`, colour `#8b6cff`, about .35 strong, place `50% + aim / 60° * 50%`. It swells slowly, and doesn't with `Haunt.calm`.

## Step 4: a little help nobody notices

- While they walk, don't touch the mouse, and are less than 40° off: turn them by at most 20° a second towards the orb (`w.h += cl(aim, -.35 * dt, .35 * dt)`).
- Pushed against something for 3 s: take one step back by itself, then `Turn left.` or `Turn right.`

## Step 5: how one answers

After the greeting the app makes the first suggestion itself: "Shall I take you to your desk?" Shown below, like any other key: `Space` Yes, `T` Somewhere else. `T` opens the list as today. On touch, two buttons.

Without an answer it asks once more after 12 s, and after 24 s it sets out for the desk.

## Step 6: what waits at the end

The owner's decision: whoever gives themselves keeps the job. **The contract is renewed.** By day the Boss says about it "We'll see that later" (`answers.js`), so this is the answer.

1. They arrive at their desk. `I walked here. Alone.` stays.
2. A paper lies there. Key `Space`: `Read`. The app reads it out:
   > XIELIT Agartala. Your contract is renewed for one more year. Your desk stays the same. Please sign below the line.
3. Me: `Where is the line?`
4. The app: `A bit more to your left.` Hold `Space` to sign. Black.
5. The ending's card. Proposed title: **One More Year** (ask the owner).
6. Afterwards: go on walking, or New Game + (`TIME_BENDER_PLAN.md`).

Both ways into this ending get it: being caught, and going in Pintu's place. Pintu is well in both. **Never are both of them blind; it's always one or the other.**

## New recordings

`Shall I take you to your desk?` and the three sentences of the paper, each one alone. Voice: the app's own (Supertonic; `make_mumble.py` shows how it is run and turned into Opus, and says that speakers 3 and 5 are the app's). Listen which of the two `voice.js` uses. Until they are recorded, show them without sound (`Voice.still`).

## When is it done

1. The test player from above reaches Reception, Library, Startup Incubation Centre and the Academic Building, from the gate, each in less than three minutes, never stuck for more than 5 s. It may use only `App.buzz` and the side, not the coordinates.
2. The same with the sound off.
3. `Voice.missing` is empty after each walk.
4. By day the app behaves exactly as before.
5. The owner has walked it, with no help. **Only that counts.**

Use your own server and an empty folder: `python serve.py --port 8169 --levels <temporary folder>`, never 8123, 8124 or 8444. To get there quickly, in the console: `sim.roam(); sim.Haunt.w = sim.you; sim.Endings.toBlindMorning('')`. Raise `?v=` in `index.html` for every file you change.
