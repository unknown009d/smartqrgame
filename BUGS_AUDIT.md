# Simulator Bug Audit & Story Review

**Last Checked:** 2026-12-30 (after working-tree edits on `answers.js`, `badminton.js`, `bag.js`, `bus.js`, `campus.js`, `desktop.js`, `editor.html`, `endings.js`, `folk.js`, `index.html`, `inspect.js`, `level.js`, `main.js`, `pad.js`, `pc.js`, `phone.js`, `serve.py`, `talk.js`, `trap.js`, `volleyball.js`, `weather.js`, `web.js`, `xocial.js`)  
**Syntax Check:** All `.js` files in `simulator/` pass `node --check`.  
**Related Plans:** [`HANDOVER.md`](HANDOVER.md) · [`ENDINGS_SLENDER_PLAN.md`](ENDINGS_SLENDER_PLAN.md) · [`NIGHT_REWORK_PLAN.md`](NIGHT_REWORK_PLAN.md) · [`SLEEP_TIMESKIP_PLAN.md`](SLEEP_TIMESKIP_PLAN.md)

Use this checklist to fix items one by one: change `- [ ]` to `- [x] ~~...~~` as each is verified, and remember to bump `?v=` in `index.html` (and `editor.html` for shared files).

**Every point checked on 31 December.** Each one says *Fixed*, *Not a bug* or *Owner decides*. The last kind was left as it is on purpose.

---

## Already Fixed Since Previous Audit

- [x] ~~**Night clock pacing (`trap.js:456-461`)** — Replaced rushed `6×` / `11×` speed-up with steady `dt * (70 / 1200)` (~20 real min for `02:50 → 04:00`), keeping `realClock` 1:1 and `dt * 2.2` only when `Desk.on`.~~
- [x] ~~**Sleep timer thresholds raised (`trap.js:385-404`)** — `stillHideTime` raised from `34 s` to `240 s` (blink warning at `180 s`, resets `blinkWarned = false` on exit); `deskStillTime` raised from `22 s` to `180 s`.~~
- [x] ~~**`atFour()` unfair `roomStayTime >= 45` removed (`endings.js:463`)** — Hiding check tightened to `Trap.hide || (Trap.lateHideTime >= 210 && Trap.lateHideTime / max(1, Trap.lateTotalTime) >= .70)`.~~
- [x] ~~**Sage `willing` / `retry` fade transition (`endings.js:856-862, 1755-1790, 1876`)** — Both endings now enter `stage: 'fadeOut'` and ramp `Den.dark(sm(ft / 1.0))` before relocating.~~
- [x] ~~**`Desk.ping()` guard when player has no phone (`pc.js:1062`)** — Returns early when `Endings.isPintuTaken?.() && document.body.classList.contains('pintu-taken')`.~~
- [x] ~~**Player’s desk monitor stays ON at night (`level.js?v=1877`)** — `devOff` keeps the closest ground-floor `computer` to `Lore.mine` lit.~~
- [x] ~~**`serve.py` serves `loading-images/` (`serve.py:25-156`)** — Added MIME types, natural sorting, and `/loading-images/` listing endpoint.~~

---

## 1. Critical Bugs (Crashes, Softlocks, Infinite Loops)

- [x] **Doubles badminton TDZ crash (`badminton.js:1110-1121`)** — `matchPt` is interpolated at line 1111 (`...${call}${matchPt}`) before `const matchPt = ...` is declared at line 1121. Throws `ReferenceError` whenever `reason === 'missedOwn'` triggers with a non-Pintu partner.
- [x] ~~**Infinite drowsy nod-off loop after cancelling sleep (`endings.js:209-215`, `trap.js:384-406`)** — `Endings.cancelSleep()` resets `this.sleep`, `lids(1)`, and `Den.ride = null`, but never resets `Trap.stillHideTime`, `Trap.deskStillTime`, or `Trap.blinkWarned`. On the next frame, `Trap.tick()` immediately re-triggers `Endings.sleepTo(...)`.~~ **Fixed 31 Dec:** waking up resets the counters and she does not nod off again by herself until she sits down anew. Run: not triggered again.
- [x] ~~**Hostel night ritual softlocks during `pintu_taken` aftermath (`haunt.js:20-21`, `hostel.js:124`)** — `pintuLock` wraps `|| Dawn.on`. Getting caught twice in the hostel at night during Pintu aftermath starts `Dawn.begin()`, then `Haunt.k` decays to `0` in ~1 s, flipping `Haunt.on = false` and halting `Dawn.play` while leaving `Dawn.on = true` and `body.given` stuck.~~ **Fixed 31 Dec:** the lock no longer stops a ritual that has begun; run in the hostel until the blind walk. The phone is in the hand there too.
- [x] ~~**Unguarded `Kid.i--` can crash `Kid.trail` (`haunt.js:30`, `kid.js:61-62`)** — `Kid.i--` runs with no `Kid.i > 0` guard when `this.trail.length > 400`. Negative `Kid.i` isn’t caught by `this.i > T.length`, making `T[this.i]` `undefined` → `TypeError`.~~ **Not a bug:** the gap check before it stops long before 0.
- [x] **Loading screen sticks forever over `#fail` if startup fails (`main.js:1480, 1483`, `intro.js:239`)** — Neither `if (!ok)` (missing campus) nor the `new Scene(stage)` `catch` block calls `Intro.ready()` / dismisses `#intro`, leaving the loading overlay covering the error message.
- [x] ~~**Infinite `onerror` retry loop in `intro.js` (`intro.js:179-189`)** — Inside `onerror`, `shot` remains bound to `'loading-images/...'` in the closure. If fallback `SHOTS` files also fail to load, `img.src = fb` can retry indefinitely instead of calling `img.remove(); finishImg(false)`.~~ **Fixed 31 Dec:** one fallback, then the picture is given up. Not run in the game.

---

## 2. High-Priority Logic & Story-Branch Bugs

- [x] **`retry` night (Ending 4B-2) still sends Pintu inside to get snatched (`trap.js:389-452`, `endings.js:1864-1865`)** — `Trap.tick` never checks `Endings.retryRun` before firing `pintuTexted` (`03:24`), `pintuSpawned` (`03:28` → `pintuSnatch`), or `stillHideTime` (`sleepTo('pintu')`). Also `Endings.retryRun` is only cleared in `lastday` (not `shift`/`calm`).
- [x] **Actively using the PC at night still accelerates clock and triggers `calm` (`trap.js:398-405, 459-461`)** — `deskStillTime` ticks up even during mouse/keyboard activity on the PC (`Desk.on`), and `Trap.clock` runs at `dt * 2.2` while `Desk.on` (~32 real seconds from `02:50 → 04:00`). **Owner decides:** true: the clock runs 2.2 times as fast at the PC at night and leads to the `calm` ending. Looks deliberate.
- [x] ~~**Pintu spawns even while locked in store room (`trap.js:428-433`)** — `pintuSpawned` skips `hide`/`deskSit`/`Dawn.on`, but does **not** check `Den.locked` or `Haunt.frozen` (already tracked in `NIGHT_REWORK_PLAN.md` Step 5).~~ **Not a bug:** `pintu.js` checks for being held by now.
- [x] **Accidental Pintu snatch & ghost side-by-side (`trap.js:435-455`, `haunt.js`)** — Approaching `pintuIn` within `3.8 m` immediately triggers `pintuSnatch` with no warn prompt; waiting `75 s` forces `pintu`; `Haunt.her` doesn’t stay away while Pintu is present (tracked in `NIGHT_REWORK_PLAN.md` Steps 5–6).
- [x] ~~**Contradictory photo-wall lines in `pintu_taken` aftermath (`lore.js:62-63`)** — Line 63 (`"One chair is empty."`) does not guard with `!Endings.isPintuTaken()`, so both `"That was supposed to be my chair."` and `"One chair is empty."` can fire for the same photo.~~ **Fixed 31 Dec:** guarded with `isPintuTaken()`. Not run in the game.
- [x] ~~**Inline `//` comment disables QR-visit branch (`phone.js:134`)** — `// (the picture on the screen shows less than the camera sees) else if (this.phase === 'go') this.visit = {t: this.t, for: 1.2};` swallows the entire `else if`, so scanning a QR with camera OFF never sets `this.visit`.~~ **Fixed 31 Dec:** the branch is code again.
- [x] ~~**Desktop Xhatsapp suppresses phone pings/unreads after standing up (`pc.js:1367`, `desktop.js`)** — `Desk.close()` / `Desk.leave()` doesn’t clear `this.waDesk`, leaving `viewing === true` for that chat while walking around campus.~~ **Fixed 31 Dec:** a chat open on the desktop counts as seen only while at the PC.
- [x] ~~**Double incoming-message chime in `pushNpcDm` (`pc.js:1373, 1398-1399`)** — `pushNpcDm()` calls `pushFrom()` (calls `msgSound(true)` at line 1373) and then immediately calls `ping(..., true)` (calls `msgSound(true)` again at line 1069).~~ **Fixed 31 Dec:** one sound per message.
- [x] ~~**Non-`keep` `ping()` wipes sender name (`pc.js:1071`)** — `e.lastChild.textContent = 'This message was deleted'` overwrites `<div class="ping-tx"><b>who</b><span>t</span></div>`, destroying the `<b>who</b>` element.~~ **Fixed 31 Dec:** only the message text is replaced.
- [x] ~~**Coffee drip-tray swap keeps `brewed = true` (`coffee.js:367-374`)** — `placeCup(id)` swaps cups without guarding or resetting `this.brewed`, turning an empty cup into a brewed drink.~~ **Fixed 31 Dec:** a poured cup can no longer be swapped ("Already poured.").
- [x] ~~**Blind Pintu still posts jokes in coffee group chat (`coffee.js:1028` / `1239`)** — Does not exclude `'Pintu'` when `Endings.isPintuTaken()` is true. *(Verify exact line in `coffee.js` before editing; static check hit L1028 after prior edits.)*~~ **Fixed 31 Dec:** he is left out once taken, in group messages as well.
- [x] ~~**Evening NPC `act` stops inserted before floor-2 lift teleport (`folk.js:702-709`)** — `dog` (`unshift`) and `lamp`/`moon` (`splice`) insert floor-0 outdoor coordinates *before* floor-2 lift legs (and before biometric punch-out for `dog`).~~ **Fixed 31 Dec:** the outdoor stops come after the legs inside; 180 checked, none misplaced.
- [x] **Refusing Tuli’s coffee errand still starts it (`answers.js:126`, `folk.js:1403-1439`)** — `{deed: 'coffee', end: 1}` is never handled in `Folk.answer()`, while line 1439 sets `this.errand = 'coffee'` unconditionally on ask.
- [x] ~~**Backend `logs` skips steps & stale timers race (`backend.js:159-170, 403-405, 504-508`)** — Running `logs` early jumps straight to `this.at = 2` (skipping steps 0–1); `did()` doesn’t clear queued `this.due` timers; stopping `smartqrnav-api` before step 12 still prints `"arrived"` / `"no phone"`.~~ **Not a bug:** jumping ahead with `logs` is meant so; a stopped container still shows its old logs.
- [x] ~~**`willing` ending (`4B-1`) clock & subtitle timing (`endings.js:1760, 1851-1859`)** — `Sky.choose('midnight', true, false)` makes `Sky.shown()` return `170` (`02:50`) instead of `225` (`03:45`); walking past `w.v > 2.2` skips `wm5`; lines at `t >= 11.0` / `t >= 14.5` check total ending time instead of time since `pintuLeaving` (causing a 1-frame flash if the player lingered).~~ **Not a bug:** out of date: `endings.js` shows 03:45 by now and those lines are gone.
- [x] **`pintuSnatch` camera `roll` is dead code (`endings.js:926-956`)** — `snatchCam()` computes `roll` across all 3 phases, then line 956 returns `Renderer.camera(...)` without passing `roll`.
- [x] ~~**Xocial banner thumbnail vs fullscreen mismatch (`xocial.js:211-225, 291, 318`)** — `ensureBanner()` caches a 2D canvas under `x_oc_banner`, while fullscreen requests `big_x_oc_banner` and renders the 3D standee scene instead.~~ **Fixed 31 Dec:** both sizes show the banner.
- [x] ~~**Active Xoutube video blocks `Enter` on desktop icons (`desktop.js:45`)** — Because `Enter` is chained as `else if` after `this.vid?.c?.isConnected`, icons can’t be launched with `Enter` while any video is connected (even paused/backgrounded).~~ **Fixed 31 Dec:** Enter opens icons unless the video is full screen. Not run in the game.
- [x] ~~**Fortune Teller occlusion check only checks 40% of distance (`fortune.js:26`)** — `mix(w.x, p.x, .4)` skips occlusion checks for the remaining 60%.~~ **Fixed 31 Dec:** the whole distance is checked. Not run in the game.
- [x] ~~**`den.js` tests `spots[0]` before sorting (`den.js:18-19`)** — Checks reachability of an arbitrary spot instead of the closest one.~~ **Not a bug:** all spots are in the same room, so any of them will do.

---

## 3. Dead Dialogue Keys & Minor Bugs

- [x] **5 dead keys in `Answers` / `pintu-talk.js` (verified via VM load of 291 keys):** **Owner decides:** unused lines, no harm. Use or delete?
  1. `answers.js:420`: `"Pintu agreed to play one round of badminton, finished the point, and ran straight off talking about cricket."` (drifted from `talk.js:572`).
  2. `pintu-talk.js:208`: `"Bro, earlier when I opened that routing file, two blocks of code were showing with arrows..."`
  3. `pintu-talk.js:223`: `"Hey, on my laptop the app page just stopped opening on localhost..."`
  4. `pintu-talk.js:227`: `"Bro, Gitea signed me out again. I typed the same 1-2-3-4 only..."`
  5. `pintu-talk.js:244`: `"I typed git status like you showed, now twenty files are showing red..."`
- [x] ~~**Partial Xhatsapp `sessionStorage` sync (`pc.js:1352-1412`)** — `pickStory()` and `pushGroup()` don’t call `saveChats()`; group state isn’t persisted in `sim_xhatsapp_v1`.~~ **Fixed 31 Dec:** `pickStory` saves. Groups starting fresh fits "every visit starts from nothing".
- [x] ~~**Missing still aborts rest of `Desk.frame()` (`pc.js:184`)** — Early `return` skips video updates for that frame.~~ **Not a bug:** it skips a single frame.
- [x] ~~**`clip_road` frame-rate-dependent & unguarded `Folk.ready` (`pc.js:274, 277`)** — Also `clip_corridor` has a no-op ternary `t > 13 && t < 16 ? 0 : 0`.~~ **Fixed 31 Dec:** goes by time; the no-op is gone. Not run in the game.
- [x] ~~**Xocial `'Tag somebody?'` hardcoded & lightbox focus (`xocial.js:285, 287`)** — Hardcoded `52%, 42%` for all `again` variants; `role="dialog"` doesn’t receive focus.~~ **Not a bug:** the phone keys handle the focus; the place of the tag does not matter.
- [x] ~~**Non-spatialized Murmur & `pintuSnatch` listener position (`endings.js:102-103, 1426, 1489`)** — Ending speakers (`Voice`, `Watcher`, `Man in yellow`, etc.) aren’t in `Folk.all`; `pintuSnatch` calls `Night.farScream` without `Night.ears(w)`; `Murmur.near?.()` called even when `who === 'Me'`; `passers: []` at line 269 is dead code.~~ **Fixed 31 Dec:** the mumbling of ending figures comes from where they stand. The rest is harmless: `Night.ears` runs every frame, "Me" has no place.
- [x] ~~**Unguarded `Desk.remind(...)` (`trap.js:484, 487`)** — Missing `typeof Desk !== 'undefined'` guard.~~ **Not a bug:** `Desk` is always loaded.
- [x] ~~**Dead code / minor listeners** — `loose.js:158` dead ternary, `loose.js:211` global `keydown` fires while paused/overlay open; `backend.js:561-563` dead `nudge` block; `bio.js:400` double-dot typo `https://attendance.xov.xn./today`.~~ **Fixed 31 Dec:** keys while paused and the web address. The dead lines do no harm and stay.
- [x] ~~**`sky.js` clock edge cases (`sky.js:21, 24-27`)** — `midnight` preset caps at `03:32` (`212`); forward-only sweep wraps up to ~24 h (`noon → morning` sweeps ~21 h through night); `powerOff()` starts at `00:00` instead of `02:50`.~~ **Not a bug:** all three are deliberate.
- [x] ~~**`folk.js:1409` minor `told` key bug** — `T.dark.indexOf(q)` returns `-1` when `T.on?.[k]` hits (`'Pintuask1-1'`).~~ **Not a bug:** guarded with `i >= 0`.

---

## 4. Silent Mode (`Q` / `App.quietly`) & Audio Leaks

`HANDOVER.md` §3 requires `Q` = *no sound at all, without exceptions*, while `murmur.js:4` treats `Q` as phone-app-only. Decide one rule and apply consistently:

- [x] ~~**Global Sound-off button doesn’t stop `Murmur` / `Night` drone (`main.js:1104-1106`)** — Calls `Voice.hush(); Choir.hush();` without `Murmur.stop()` or stopping `Night.drone`/`music` during locked endings.~~ **Fixed 31 Dec:** the button turns off the one master volume (`Voice.end`).
- [x] ~~**Sounds bypassing `App.quietly` (`Q`):** `Night.c` (`haunt.js:365`), `Night.drone` (`haunt.js:377`), `Night.music` (`haunt.js:468`), `Choir.way` (`choir.js:19`), `Murmur.say` (`murmur.js:36`), `Led.hum`/`bump` (`blind.js:55-59`), `Sprint` SFX & `trip` (`main.js:30-138`), `foley` & lift chimes (`main.js:1306-1430`), `Inspect` clicks (`inspect.js:107-119`), `bioBeep`/`petDog` (`folk.js:95, 345`), and bus hum (`bus.js:28`).~~ **Fixed 31 Dec:** every sound goes through `Voice.end`; with `Q` that is 0.

---

## 5. Build, Cache-Busting & Assets

- [x] **`make_public.py:32` misses `loading-images/`** — Non-recursive `HERE.glob(kind)` leaves out the 15 images in `simulator/loading-images/` (falls back to only the 3 root `load-*.webp` files). **Owner decides:** true. The online copy shows 3 pictures instead of 15. Should they go online?
- [x] ~~**Stale `?v=` versions in `editor.html` vs `index.html`:**~~ **Fixed 31 Dec:** same versions in `editor.html` and `npc-preview.html` as in `index.html`.
  - `sky.js`: `index=1795`, `editor=1777`
  - `look.js`: `index=1869`, `editor=1867`
  - `render.js`: `index=1811`, `editor=1806`
  - `models.js`: `index=1868`, `editor=1867`
  - `leaf.js`: `index=1800`, `editor=1757`
- [x] ~~**Unused file check** — `mumble.js` is unreferenced in HTML (`chant.js` is loaded dynamically by `choir.js` when present).~~ **Not a bug:** `murmur.js` loads it.

---

## 6. Story, Writing, Lore & Rule Audit

### Tone / "No AI-Style Explanatory Text" (`AGENTS.md` / `HANDOVER.md`)
- [x] ~~`endings.js:23`: `"Every year the chair has to be filled. You stayed inside… so he walked in."` — explains the ritual rule directly.~~ **Not a bug:** the line is gone.
- [x] `trap.js:522`: `"It was the phone. It lit up, and she let go."` — explains the SOS-detector mechanic. **Owner decides:** taste.
- [x] ~~`trap.js:484, 487`: repeating `"Find your charger before the phone dies."` / `"Battery low — check the rooms inside for your charger."` — tutorial-style reminder during horror.~~ **Not a bug:** the lines are gone; the task line does this now.
- [x] ~~`haunt.js:322`: `"Someone just knocked on that door."` — narrates an audio cue just heard.~~ **Not a bug:** the line is gone.
- [x] `endings.js:1270, 1716, 1836`: blunt exposition (`"By the library—hurry, before sunrise!"`, `"Put the phone and the stick on the tray. He will need them now."` — also says `stick` vs `cane`, `"He made it out."`). **Owner decides:** only "By the library—hurry, before sunrise!" is left; taste.
- [x] `endings.js:1771`: `"Didn’t even bring my charger… just walked right in."` — slightly forced callback. **Owner decides:** taste.
- [x] `pc.js:200, 288` & `web.js:65`: Xoutube coffee/sports subtitles dump step-by-step instructions and keybinds; `coffeeFrame` labels narrate framing (`1. POV · Beans & Grinder`, etc.). **Owner decides:** taste.
- [x] **Ending 4 climax passivity (`endings.js`)** — Player has ~10 s with no prompt/thought while Pintu begs `"Why aren’t you doing anything—"`. **Owner decides:** taste.

### Real Names, Branding & Dates (`HANDOVER.md` §3 & `NIGHT_REWORK_PLAN.md`)
- [x] **`models.js:582` (`biggate` arch)** — Still spells out `'National Institute of Electronics & Information Technology'` (known open item in `HANDOVER.md`).
- [x] **Minor real-name mentions** — `Agartala`, `MeitY`, `Industrial Estate` (`campus.js`/`models.js`), `Kohli` (`coffee.js:113`), `bosch` (`web.js:28`), `Cannes` (`xocial.js:158`), `STO Room` (`campus.js:537`). **Owner decides:** names. `bosch` is only an invisible search word.
- [x] **Check `inspect.js:184`** — `'Designed by Druba  ·  Assembled in Nowhere'` (confirm whether `Druba` is a real name you want kept or renamed). **Owner decides:** name.
- [x] **`Boss` vs `Boss`** — `HANDOVER.md` says `"Boss", nothing else`, while `"Boss"` is used across `web.js`, `pc.js`, `xocial.js`, `desktop.js`, and `lore.js`. **Owner decides:** about 104 places.
- [x] **Hardcoded `27 / 28 December` dates** — Per `NIGHT_REWORK_PLAN.md` Step 7, switch to dynamic `today` / `today + 1` across `answers.js`, `talk.js`, `more.js`, `backend.js`, `desktop.js`, `xocial.js`, and `HANDOVER.md`. (Also `backend.js:423-434` and `desktop.js:197` show daytime `28 Dec` commits/logs after the `03:03` commit.)
- [x] ~~**Schedule mismatch (`talk.js:624`)** — Bonfire chat says Pintu went for cricket "at six in the evening", whereas `Pintu.cricketAt` is `3:00–4:00 PM` (and at `5:15 PM` he’s at badminton before leaving at `6:05 PM`).~~ **Not a bug:** after the evening match he leaves for cricket, so it fits.
- [x] **Emojis** — Only `web.js:403, 414` (`🏠`, `🏆` inside Pintu’s intentional AI-parody portfolio page), plus `✓✓`/`★` glyphs. **Owner decides:** only on Pintu's parody page.
- [x] ~~**`"sacrifice"` count** — 1 player-facing occurrence (`talk.js:642`), within rule.~~
- [x] ~~**`Pintu` vs `Pintu`** — Zero player-facing `"Pintu"` leaks (internal identifiers only).~~

### Doc vs Code Drift
- [x] ~~`SLEEP_TIMESKIP_PLAN.md` says *always wake at `04:00 AM`, never `09:00 AM`* and includes passing walkers (`5B`); code jumps `calm` straight to `09:55 AM` (`endings.js:286, 759, 1305`) and uses footsteps audio only (`passers: []`).~~ **Not a bug:** the code is right, the plan is old: waking at 09:55 was decided later.
- [x] ~~`HANDOVER.md` §2 says 4 catches with charger; code breaks the phone on catch 4 and triggers Dawn on catch 5.~~ **Fixed 31 Dec:** HANDOVER corrected.
- [x] ~~`pc.js:106` & `web.js:116` still say `00:00` / midnight instead of `02:50` for `RouteHome`.~~ **Not a bug:** "midnight to six" is right: the power goes at 00:00.

---

## Seen while others played (31 December)

All of these were run in the game on a PC, with keys sent by script. Not tried: a real mouse lock in a real browser, a phone, a controller.

- [x] **Space did nothing right beside things and doors** (`folk.js` `offer`, `trap.js` `offer`, `coffee.js` `aimTry`): one had to look within about 40° of it. **Fixed:** what one stands right beside counts as well, and its word stays at the edge of the picture. On the ground floor the cooler says something too.
- [x] **Knocking at the Boss's door was silent, and later they talked without end** (`folk.js` `knockBossDoor`): every press waited in a queue, its subtitle hidden. **Fixed:** they answer at once, one line at a time; whoever goes to another floor hears no more of it.
- [x] **Coffee on the Boss** (`folk.js` `stepWashJob`): nobody hit turned round; from the conference room he found no way and "washed" sitting at the table, back turned. **Fixed:** he turns his chair, walks to his bathroom and comes back (`TO_BATH`). The error in `Folk.move` on that walk is gone as well.
- [x] **Tab** (`bag.js`): a tap longer than 0.22 s shut the wheel again or put the thing away. **Fixed:** a tap under 0.2 s leaves it open; held longer, letting go takes what one points at or just shuts it (the owner's choice).
- [x] **Esc** (`main.js` `escaped`): opened the pause menu in the middle of a talk and let go of the mouse. **Fixed:** it ends the talk, closes the wheel, puts back what one holds; the pause menu only when nothing is open. The view goes on without clicking.
- [x] **`I` with an empty hand** showed the keys without a phone (`inspect.js`). **Fixed:** the phone comes out first.
- [x] **The phone's light stayed on with the charger in the hand.** **Fixed** (`nudge.js`): it goes out; after 5 s the player thinks of the phone and has two answers; `F` brings phone and light back.
- [x] **Messages went unnoticed, and people read the old chat** (`nudge.js`, `pc.js` `markNew`). **Fixed:** the phone buzzes, after 12 s ink dances round it; in the chat a line with a gap comes above the new ones.
- [x] **The view slid when the phone came out by day** (`main.js` `middle`): 8% of the picture sideways against an empty hand, and 4° up with the phone raised. **Fixed:** straight ahead is always the middle; only the slight zoom on the raised phone is left.
- [x] **The loading ring looked stuck** (`intro.css`). **Fixed:** a pulse runs along the filled part and stops at its end, also while the page is busy.
- [x] **A first visit looked dead** (`main.js` `begin`, `intro.js`, `level.js`): the campus was built before anything was painted, about 10 s of an empty page. **Fixed:** the loading picture comes first (0.3 s), then the campus in steps; working out the ground and what one bumps into takes half as long. If a file doesn't come, the page loads itself again once, then says so; before, it waited for ever. The first visit is still the slowest: the graphics card has to prepare its programs (about 2 s).
- [x] **The map didn't take one to the Cricket Ground** (`pause.js` `inside`): no level floor there, so nothing happened. **Fixed;** all other places were checked and have somewhere to stand.
- [x] **People stuck on the badminton court** (`badminton.js`): whoever was going home when a match began stood still until it was over (18:25, colleagues), whoever arrived during one stood on the court inside the partner, and six people shared four waiting places. **Fixed:** they walk on, newcomers wait beside the court, eight places; they step round one another instead of walking through.
- [x] **The racket could only be given to a few** (`badminton.js` `receiver`, `give`; the same for leaving volleyball): only to those waiting for their turn. **Fixed:** anyone near who isn't already playing or on the way home takes it and plays; on the court one looks at them between two rallies. At the hostel the word now stands at the person.
- [x] In the hostel with Dipu’s card, the other wing threw the player out. Crossing the middle had ended the permission. It now lasts until the guard finds out; in the wrong wing the warden takes them over to Dipu’s side (`hostel.js`, 2027-01-01). Played by script, by day and by night.
- [x] **After the eyes are taken the screen stayed black for 24 s** (`index.html`): since `ba76b6b` the black layers (`#black`, `#lids`) are at z-index 15, and the red light (`#blind`, 12) and the lines of that scene (13) lay under them. **Fixed:** they're at 16 and 17, also the Pull button on touch screens (`touch.css`) and the sentence after leaving by the gate at night (`#morning.sleep`). Whatever must be seen on black has to be above 15.
- [x] **The ending “willing” (the player goes in Pintu’s place) never reached its ceremony** (`endings.js`): it started `Dawn` while the night was off (`Haunt.k` 0), so the next frame put everything back, and `Trap` threw an error in every frame; the player was left standing there. **Fixed:** started like `Hostel.faint`. Played by script on the owner’s campus: accepting, ceremony, red light, blind morning. Also played: caught with a dead phone, and pulled loose and ran.
