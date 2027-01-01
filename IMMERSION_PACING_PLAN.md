# Immersion, Time-Passage, Daily Routine, Meditation & Horror Fairness — Master Plan

**Status:** In Progress — Phase 1A complete (root defaults to `original`, legacy demo at `?campus=simulator`)  
**Last Updated:** 2026-12-29  
**Purpose:** Single source of truth and handover checklist. Every phase stays completely unchecked (`- [ ]`) until built, verified, and approved by the owner. When completing a task, change `- [ ]` to `- [x] ~~...~~` and update the status header.

---

## Strict Workflow & Art Rules

1. **One phase at a time:** Build **only** the phase the owner approves next, keep changes minimal and clean, and pause for owner feedback/playtest before starting the next phase.
2. **Real 3D hand-inked art style:** Every visual (loading screens, thumbnails, videos, cards) must match the game's real WebGL2 low-poly hand-inked cel-shaded world. **Never** use flat clip-art SVGs.
3. **Player identity:** **Contractual employee** on their **last working day** at the Startup and Incubation Centre (NGIN), XIELIT — **never** a student.
4. **Real-time clock (`Sky.pick = 'now'`):** Opening at `13:45` starts at `13:45`. All time-passage transitions are **strictly forward-only** (never jump backward).
5. **Presentation safety:** Eerie meditation visions, eerie Xocial reels, and post-ending clues stay hidden until **`Folk.awake`** (after sitting at your own desk) and stay disabled during guided tours.
6. **Audio & accessibility:** No synthetic voices (`Voice.say`) for humans/thoughts — subtitles + muffled `Murmur` + WebAudio SFX only. Silent mode (`Q`: `Voice.on && !App.quietly`) = zero sound. Respect `Haunt.calm` (`prefers-reduced-motion: reduce`) on all camera pans, shakes, blinks, and transitions.
7. **Workspace hygiene:** Never edit `simulator/levels/` or `levels/.edit-key`. Never touch ports `8123` or `8124`. Bump `?v=` cache-busting tags in `simulator/index.html` on every modified/added JS/CSS file. Keep `make_public.py` regexes intact.

---

## Locked Owner Decisions

1. **Root URL campus default:** Opening `/` (`index.html` without `?campus=`) loads **`original`** (`nielitCampus()`) by default; the legacy demo simulator lives at **`?campus=simulator`**. Explicit `?campus=<id>` still works for the editor.
2. **Loading screen (GTA V style, no character, no logo):** Pure black outer matte with a tilted full-screen trapezoid cutout showing **live real 3D landscapes of the XIELIT campus** rendered from our own WebGL2 `Scene` (slow subtle camera glides across Main Gate, Admin Forecourt, West Lawn Courts, Academic Road, Courtyard). Bottom-left dark hand-inked tip box with circular `(i)` icon. **No player character cutout, no logo.** First-time visitor (`!localStorage.sim_seen_intro`) auto-transitions smoothly to the Title screen (`Enter campus` + `Controls`); returning visitor (`localStorage.sim_seen_intro === '1'`) clicks anywhere to enter campus directly (with subtle corner `Controls` / `Title menu`).
3. **Meditation spots:** Available anywhere sitting in an unoccupied chair/bench around campus **or** sitting directly on open outdoor grass.
4. **Reels / doomscrolling:** Smooth, subtle cinematic vignettes (badminton court, someone working/walking, sky drifting) after watching **2–3 reels** — nudges forward ~`35–55 min` (never 2–3 hours), then quiet delayed thought (*"Oh shit… I’ve been doomscrolling for that long? Didn’t even feel like it."*).
5. **Lunch, Pintu tiffin & funny Xoutube:** Pintu invites you for lunch then randomly wanders off with his phone (*"hey coming"* / leaves without saying why). Your own desk tiffin changes every calendar day; wait for Pintu to eat together while watching a funny Xoutube video (which mentions meditation boosts focus), or eat early so Pintu sometimes comes back with a quiet smile (*"Oh, you ate without me."*) and returns to work.
6. **Coffee, Water, Focus & Washroom:** Sip upstairs coffee at your desk or in hand. Drinking water and meditating increase **Focus**, which makes **Badminton** and **Volleyball** play cleaner and more effectively. End of Dipu's Xoutube tutorials mentions drinking water & meditating. Going to campus toilets/urinals lets you pee (3D stream whose color shifts from dark amber-orange when dehydrated → yellow → pale/nearly clear light yellow when hydrated + meditating), followed by washing hands at the basin.
7. **`"Wasted"` replacement (Option A):** Remove GTA red Impact banner, black stripe, and `"Wait for 10 seconds"` countdown. Keep thin trembling off-white hand-inked single-foreign-letter phrases dissolving naturally into the candle ritual.

---

## Phase 1 (Do First) — Root Default `original` Campus + GTA-Style Real-3D-Landscape Loading Screen

- [x] ~~**1A. Default root URL to `original` campus (`simulator/own.js`, `simulator/index.html`)** — Load `nielitCampus()` (`original`) when no `?campus=` query param is present, route the legacy demo map to `?campus=simulator`, preserve `?campus=<id>` for editor previews, and keep `make_public.py` replacements valid.~~
- [x] **1B. Cached-snapshot tilted loading screen (`simulator/intro.js`, `simulator/intro.css`, `simulator/shots/`, `simulator/main.js`, `simulator/index.html`)** — Starts solid `#0c0b0a` black immediately (zero teal flash), fades in **one** real flat 16:9 campus snapshot per visit inside a tilted CSS trapezoid cutout (never cycling, never repeating `localStorage.lastLoadShot`). Optional bottom-left `GAME_TITLE` placeholder (empty by default), right-side Ink & Paint tip plaque with circular `(i)` icon (no charger tips). First-time visitor auto-fades smoothly to Title screen (`Enter campus` + `Controls`); returning visitor sees `<kbd>Space</kbd> CONTINUE` (or click anywhere) to enter campus directly. Drop flat `1920×1080` or `1280×720` shots in `simulator/shots/load_01.webp`…`load_06.webp`.

## Phase 2 — Forward-Only Clock, Subtle Time-Passage Engine & Pintu Work-to-Break Flow

- [x] *(2026-12-31, as `TimePass.shift` in `timepass.js`)* **2A. Forward-only `Sky.shift`, `Sky.advance(mins)`, `Sky.advanceTo(targetMin)` (`simulator/sky.js`)** — Keep `Time: Now` faithful 1:1 on entry while allowing strictly forward-only time advances.
- [ ] *(the file exists since 2026-12-31 for Xeels and meditation, without camera shots; work is open)* **2B. Create `simulator/timepass.js` (`TimePass`)** — Ultra-smooth, subtle cinematic transitions (`'work'`, `'reel'`, `'meditate'`), easing smoothly into and out of first-person, honoring `Haunt.calm`, with camera/sky drift shots (desk orbit, badminton court, someone walking/working, drifting sky).
- [ ] **2C. Pintu workspace pull & work-to-break flow (`simulator/folk.js`, `simulator/backend.js`, `simulator/main.js`)** — Presentation-safe Xhatsapp ping after ~28s of free walking; after finishing Docker bug work, subtle forward-only transition to Lunch (`13:05`), Tea/Court (`16:48`), or Closing (`18:01`), with choice wheel option `"Not now, we’re testing the app."` to keep demos uninterrupted.

## Phase 3 — Lunch Routine, Pintu Tiffin & Funny Xoutube

- [ ] **3A. Pintu lunch wander (`simulator/folk.js`, `simulator/pintu-talk.js`)** — Pintu asks you for lunch, then randomly wanders off with his phone (*"hey coming"* / leaves without saying what he's going for).
- [ ] **3B. Daily-changing lunch tiffin at your desk (`simulator/lore.js`, `simulator/folk.js`)** — Open your lunch tiffin at your desk during lunchtime with varied meals keyed by calendar day.
- [ ] **3C. Wait for Pintu vs eat early (`simulator/folk.js`, `simulator/pintu-talk.js`, `simulator/pc.js`, `simulator/web.js`)** — Either wait for Pintu to bring his tiffin to your desk to eat together while watching a **funny Xoutube video** on your PC (casually mentioning that meditation boosts focus), or eat early — in which case Pintu sometimes (not always) comes back with a smile (*"Oh, you ate without me."*) and gets back to his work, building quiet sympathy.

## Phase 4 — Desk Coffee & Water, Focus Progression, Sports Boost & Washroom Immersion

- [ ] **4A. Sip upstairs coffee (`simulator/bag.js`, `simulator/lore.js`)** — Allow sipping coffee fetched from the 1st-floor dispenser while held in hand or set on your desk.
- [ ] **4B. Hydration & Focus system (`simulator/lore.js`, `simulator/badminton.js`, `simulator/volleyball.js`, `simulator/pc.js`, `simulator/web.js`)** — Drinking water at your desk or campus water coolers increases **Hydration** and **Focus** (meditation also increases Focus). Higher Focus makes **Badminton** and **Volleyball** play cleaner and more effectively (steadier timing/aim, stronger focus/QTE window).
- [ ] **4C. Dipu tutorial tip (`simulator/pc.js`, `simulator/web.js`)** — End of Dipu's Badminton and Volleyball Xoutube tutorials mentions drinking water and meditating to get better at the game.
- [x] ~~**4D. Washroom / Toilet pee & hand-wash (`simulator/wash.js`, `simulator/folk.js`, `simulator/main.js`)** — Interact with campus toilets/urinals to pee (3D curving stream with free mouse criss-cross aim, slight WASD wiggle, dynamic drying spits/puddles; 3 hydration colors: **pale light-yellow** when hydrated, **yellow** normally, **dark orange / light brown** when dehydrated), drink-driven bladder urgency with dark brown `#pee-vignette`, top-floor auto sensor flush vs `f=0/1` manual flush (~35% spill onto shirt reusing mirror wash stain), ~30% broken tap on `f=0/1` with 90 s slow yellowish stain fade, and random Indian English leave-without-washing self-thoughts.~~

## Phase 5 — Xocial Reels (shown to the player as “Xeels”) & Subtle Doomscroll Time-Pass

- [x] **5A. Xocial Reels tab (`simulator/reels.js`, `reels.css`, tab in `xocial.js`; built 2026-12-31)** — Add `Reels` tab on PC and Phone with lightweight in-engine animated clips (normal campus clips + `Folk.awake`-gated eerie clips).
- [x] *(2026-12-31, `timepass.js`: five Xeels, not two or three)* **5B. Subtle doomscroll skip** *(needs 2A/2B; `Reels.spent` and `Reels.count` are already kept for it)* — After watching 2–3 unique reels (`>= 2.2s` each) by day, advance forward `35–55 min` (capped at `18:02`) via subtle `TimePass` `'reel'` vignette, then trigger delayed self-thought (*"Oh shit… I’ve been doomscrolling for that long? Didn’t even feel like it."*) when looking up.

## Phase 6 — Meditation System (Chairs, Benches & Grass)

- [ ] **6A. Sit anywhere** *(sitting itself is built in `seat.js`, 2026-12-31; meditating is only a playtest so far: `meditate-preview.html` with `meditate.js`, waiting for the owner's yes. It has 6C–6E in its own form; see `MEDITATION_PLAN.md`, which goes before this phase where they differ)* — Offer `"Sit & meditate"` at unoccupied chairs/benches and `"Sit on grass · Meditate"` on open outdoor lawn.
- [ ] **6B. Timer picker** — Dynamic forward-only card (`5 min`, `30 min`, `1 hour`, `Until lunch (13:00)`, `Until office ends (18:00)`).
- [ ] **6C. Breathing click-focus rhythm** — Hand-inked breath ring starting rushed (`3.2s` cycle) and calming to steady deep focus (`6.8s`) via `Click`/`Space` rhythm; boosts **Focus** (feeding Phase 4 sports & hydration state).
- [ ] **6D. Procedural nature audio** — Breeze + bird chirps that warm and slow down as focus deepens (obeys `Q` silent mode).
- [ ] **6E. Grey pencil-outline closed-eye visions** — Wireframe rackets, monitor, `git`/`docker` clutter always; **`Folk.awake`-gated** empty chair (*"…What is that empty chair?"*), Boss's room wall frames, and excluded group-photo viewfinder at deep focus.

## Phase 7 — Night Horror Fairness & Option A Capture Overlay

- [ ] **7A. Remove wall/door phasing (`simulator/haunt.js`, `simulator/trap.js`)** — Disable `phaseStep` so Her respects walls and closed/held doors.
- [ ] **7B. 2–3 smash doors (`simulator/trap.js`)** — Closed/held door holds for 2 smashes while actively leaning/holding; opens after **2nd smash** if player stepped away, and resolves on **3rd smash** if held.
- [ ] **7C. Hold `R` one-time glimpse haunt (`simulator/haunt.js`)** — Safe on 1st `R` look-back while fleeing; triggers randomly on 2nd or 3rd look-back **once per night only**; obscured glimpse + scream + fall/drop items, **never** grabs/catches the player.
- [ ] **7D. Option A Capture Overlay (`simulator/index.html`, `simulator/den.js`)** — Remove GTA red Impact banner, black stripe, and 10s countdown; thin trembling off-white hand-inked single-foreign-letter phrases dissolving naturally into the candle ritual.

## Phase 8 — Diegetic Post-Ending Clues

- [ ] **8A. Record canon blind-walk ending (`simulator/blind.js`)** — Ensure `Led.begin()` records `'canon'` into `localStorage.sim_endings`.
- [ ] **8B. Unknown Gitea PR #303 (`simulator/web.js`, `simulator/backend.js`)** — Appears once `sim_endings.length >= 1` (`unknown` author, `night-routes → main`), mergeable from browser or `git merge 303` in Terminal.
- [ ] **8C. Xocial / Xlog / Xoutube / Xhatsapp rumor threads (`simulator/xocial.js`, `simulator/web.js`, `simulator/pc.js`)** — Speculative comments & shared corridor video links hinting at alternate endings without any fourth-wall `"1/7"` UI counter.

## Phase 9 — Sweeper (Cleaning Lady) Campus Patrol & Sweeping Animation

- [x] ~~**9A. Fix stuck-in-place patrol & widen campus routes (`simulator/folk.js`)** — Fix `moveSweeper()` so routes actually execute via `p.legs` (currently `p.job` is pushed without `p.legs`, leaving her stuck at `sweep0` behind the parked porch SUV), replace spots that overlap parked vehicles, and expand her daytime route across open campus areas (Admin porch flanks, ground-floor lobby/corridor, entrance walkway, Academic approach, courtyard) so she naturally moves around instead of standing in one spot.~~
- [x] ~~**9B. Overhaul sweeping animation & broom grip alignment (`simulator/folk.js`)** — Compute broom handle & bristle positions from the exact same `tall` + `lean` hand coordinates used by `Photos.figure()` (fixing the detached floating hands/broom gap), synchronize arm swing, broom arc, and subtle torso twist to one smooth natural sweeping cycle (respecting `Haunt.calm`), and add a natural carry pose while walking between spots.~~

---

## File Ownership Reference

| File | Role |
|---|---|
| `simulator/own.js` / `make_public.py` | Default root URL to `original` campus |
| `simulator/intro.js` / `intro.css` | GTA V–style live 3D landscape loading screen (no player, no logo) |
| `simulator/sky.js` / `timepass.js` | Forward-only clock & subtle cinematic time-passage vignettes |
| `simulator/folk.js` / `pintu-talk.js` / `lore.js` | Pintu work/lunch flow, daily tiffin, coffee/water hydration & Focus, Sweeper patrol & sweeping animation |
| `simulator/badminton.js` / `volleyball.js` | Focus boost for cleaner timing, aim & QTEs |
| `simulator/wash.js` | Toilet/urinal pee (hydration-colored stream) & hand-wash |
| `simulator/xocial.js` / `desktop.css` | Reels tab, doomscroll skip, post-ending rumors |
| `simulator/meditate.js` / `meditate.css` | Anywhere chair/bench/grass meditation, breath ring, nature audio, visions |
| `simulator/haunt.js` / `trap.js` / `den.js` | No wall-phasing, 2–3 smash doors, one-time `R` glimpse, Option A capture overlay |
| `simulator/web.js` / `pc.js` / `backend.js` / `blind.js` | Dipu tutorial tip, funny lunch Xoutube, Gitea PR #303, `'canon'` ending record |
| `simulator/main.js` / `index.html` | Wiring & `?v=` cache-bust tags |
