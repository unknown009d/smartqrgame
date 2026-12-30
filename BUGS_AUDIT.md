# Simulator Bug Audit & Story Review

**Last Checked:** 2026-12-30 (after working-tree edits on `answers.js`, `badminton.js`, `bag.js`, `bus.js`, `campus.js`, `desktop.js`, `editor.html`, `endings.js`, `folk.js`, `index.html`, `inspect.js`, `level.js`, `main.js`, `pad.js`, `pc.js`, `phone.js`, `serve.py`, `talk.js`, `trap.js`, `volleyball.js`, `weather.js`, `web.js`, `xocial.js`)  
**Syntax Check:** All `.js` files in `simulator/` pass `node --check`.  
**Related Plans:** [`HANDOVER.md`](HANDOVER.md) · [`ENDINGS_SLENDER_PLAN.md`](ENDINGS_SLENDER_PLAN.md) · [`NIGHT_REWORK_PLAN.md`](NIGHT_REWORK_PLAN.md) · [`SLEEP_TIMESKIP_PLAN.md`](SLEEP_TIMESKIP_PLAN.md)

Use this checklist to fix items one by one: change `- [ ]` to `- [x] ~~...~~` as each is verified, and remember to bump `?v=` in `index.html` (and `editor.html` for shared files).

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

- [ ] **Doubles badminton TDZ crash (`badminton.js:1110-1121`)** — `matchPt` is interpolated at line 1111 (`...${call}${matchPt}`) before `const matchPt = ...` is declared at line 1121. Throws `ReferenceError` whenever `reason === 'missedOwn'` triggers with a non-Pintu partner.
- [ ] **Infinite drowsy nod-off loop after cancelling sleep (`endings.js:209-215`, `trap.js:384-406`)** — `Endings.cancelSleep()` resets `this.sleep`, `lids(1)`, and `Den.ride = null`, but never resets `Trap.stillHideTime`, `Trap.deskStillTime`, or `Trap.blinkWarned`. On the next frame, `Trap.tick()` immediately re-triggers `Endings.sleepTo(...)`.
- [ ] **Hostel night ritual softlocks during `pintu_taken` aftermath (`haunt.js:20-21`, `hostel.js:124`)** — `pintuLock` wraps `|| Dawn.on`. Getting caught twice in the hostel at night during Pintu aftermath starts `Dawn.begin()`, then `Haunt.k` decays to `0` in ~1 s, flipping `Haunt.on = false` and halting `Dawn.play` while leaving `Dawn.on = true` and `body.given` stuck.
- [ ] **Unguarded `Kid.i--` can crash `Kid.trail` (`haunt.js:30`, `kid.js:61-62`)** — `Kid.i--` runs with no `Kid.i > 0` guard when `this.trail.length > 400`. Negative `Kid.i` isn’t caught by `this.i > T.length`, making `T[this.i]` `undefined` → `TypeError`.
- [ ] **Loading screen sticks forever over `#fail` if startup fails (`main.js:1480, 1483`, `intro.js:239`)** — Neither `if (!ok)` (missing campus) nor the `new Scene(stage)` `catch` block calls `Intro.ready()` / dismisses `#intro`, leaving the loading overlay covering the error message.
- [ ] **Infinite `onerror` retry loop in `intro.js` (`intro.js:179-189`)** — Inside `onerror`, `shot` remains bound to `'loading-images/...'` in the closure. If fallback `SHOTS` files also fail to load, `img.src = fb` can retry indefinitely instead of calling `img.remove(); finishImg(false)`.

---

## 2. High-Priority Logic & Story-Branch Bugs

- [ ] **`retry` night (Ending 4B-2) still sends Pintu inside to get snatched (`trap.js:389-452`, `endings.js:1864-1865`)** — `Trap.tick` never checks `Endings.retryRun` before firing `pintuTexted` (`03:24`), `pintuSpawned` (`03:28` → `pintuSnatch`), or `stillHideTime` (`sleepTo('pintu')`). Also `Endings.retryRun` is only cleared in `lastday` (not `shift`/`calm`).
- [ ] **Actively using the PC at night still accelerates clock and triggers `calm` (`trap.js:398-405, 459-461`)** — `deskStillTime` ticks up even during mouse/keyboard activity on the PC (`Desk.on`), and `Trap.clock` runs at `dt * 2.2` while `Desk.on` (~32 real seconds from `02:50 → 04:00`).
- [ ] **Pintu spawns even while locked in store room (`trap.js:428-433`)** — `pintuSpawned` skips `hide`/`deskSit`/`Dawn.on`, but does **not** check `Den.locked` or `Haunt.frozen` (already tracked in `NIGHT_REWORK_PLAN.md` Step 5).
- [ ] **Accidental Pintu snatch & ghost side-by-side (`trap.js:435-455`, `haunt.js`)** — Approaching `pintuIn` within `3.8 m` immediately triggers `pintuSnatch` with no warn prompt; waiting `75 s` forces `pintu`; `Haunt.her` doesn’t stay away while Pintu is present (tracked in `NIGHT_REWORK_PLAN.md` Steps 5–6).
- [ ] **Contradictory photo-wall lines in `pintu_taken` aftermath (`lore.js:62-63`)** — Line 63 (`"One chair is empty."`) does not guard with `!Endings.isPintuTaken()`, so both `"That was supposed to be my chair."` and `"One chair is empty."` can fire for the same photo.
- [ ] **Inline `//` comment disables QR-visit branch (`phone.js:134`)** — `// (the picture on the screen shows less than the camera sees) else if (this.phase === 'go') this.visit = {t: this.t, for: 1.2};` swallows the entire `else if`, so scanning a QR with camera OFF never sets `this.visit`.
- [ ] **Desktop Xhatsapp suppresses phone pings/unreads after standing up (`pc.js:1367`, `desktop.js`)** — `Desk.close()` / `Desk.leave()` doesn’t clear `this.waDesk`, leaving `viewing === true` for that chat while walking around campus.
- [ ] **Double incoming-message chime in `pushNpcDm` (`pc.js:1373, 1398-1399`)** — `pushNpcDm()` calls `pushFrom()` (calls `msgSound(true)` at line 1373) and then immediately calls `ping(..., true)` (calls `msgSound(true)` again at line 1069).
- [ ] **Non-`keep` `ping()` wipes sender name (`pc.js:1071`)** — `e.lastChild.textContent = 'This message was deleted'` overwrites `<div class="ping-tx"><b>who</b><span>t</span></div>`, destroying the `<b>who</b>` element.
- [ ] **Coffee drip-tray swap keeps `brewed = true` (`coffee.js:367-374`)** — `placeCup(id)` swaps cups without guarding or resetting `this.brewed`, turning an empty cup into a brewed drink.
- [ ] **Blind Pintu still posts jokes in coffee group chat (`coffee.js:1028` / `1239`)** — Does not exclude `'Pintu'` when `Endings.isPintuTaken()` is true. *(Verify exact line in `coffee.js` before editing; static check hit L1028 after prior edits.)*
- [ ] **Evening NPC `act` stops inserted before floor-2 lift teleport (`folk.js:702-709`)** — `dog` (`unshift`) and `lamp`/`moon` (`splice`) insert floor-0 outdoor coordinates *before* floor-2 lift legs (and before biometric punch-out for `dog`).
- [ ] **Refusing Tuli’s coffee errand still starts it (`answers.js:126`, `folk.js:1403-1439`)** — `{deed: 'coffee', end: 1}` is never handled in `Folk.answer()`, while line 1439 sets `this.errand = 'coffee'` unconditionally on ask.
- [ ] **Backend `logs` skips steps & stale timers race (`backend.js:159-170, 403-405, 504-508`)** — Running `logs` early jumps straight to `this.at = 2` (skipping steps 0–1); `did()` doesn’t clear queued `this.due` timers; stopping `smartqrnav-api` before step 12 still prints `"arrived"` / `"no phone"`.
- [ ] **`willing` ending (`4B-1`) clock & subtitle timing (`endings.js:1760, 1851-1859`)** — `Sky.choose('midnight', true, false)` makes `Sky.shown()` return `170` (`02:50`) instead of `225` (`03:45`); walking past `w.v > 2.2` skips `wm5`; lines at `t >= 11.0` / `t >= 14.5` check total ending time instead of time since `pintuLeaving` (causing a 1-frame flash if the player lingered).
- [ ] **`pintuSnatch` camera `roll` is dead code (`endings.js:926-956`)** — `snatchCam()` computes `roll` across all 3 phases, then line 956 returns `Renderer.camera(...)` without passing `roll`.
- [ ] **Xocial banner thumbnail vs fullscreen mismatch (`xocial.js:211-225, 291, 318`)** — `ensureBanner()` caches a 2D canvas under `x_oc_banner`, while fullscreen requests `big_x_oc_banner` and renders the 3D standee scene instead.
- [ ] **Active Xoutube video blocks `Enter` on desktop icons (`desktop.js:45`)** — Because `Enter` is chained as `else if` after `this.vid?.c?.isConnected`, icons can’t be launched with `Enter` while any video is connected (even paused/backgrounded).
- [ ] **Fortune Teller occlusion check only checks 40% of distance (`fortune.js:26`)** — `mix(w.x, p.x, .4)` skips occlusion checks for the remaining 60%.
- [ ] **`den.js` tests `spots[0]` before sorting (`den.js:18-19`)** — Checks reachability of an arbitrary spot instead of the closest one.

---

## 3. Dead Dialogue Keys & Minor Bugs

- [ ] **5 dead keys in `Answers` / `ponit.js` (verified via VM load of 291 keys):**
  1. `answers.js:420`: `"Pintu agreed to play one round of badminton, finished the point, and ran straight off talking about cricket."` (drifted from `talk.js:572`).
  2. `ponit.js:208`: `"Bro, earlier when I opened that routing file, two blocks of code were showing with arrows..."`
  3. `ponit.js:223`: `"Hey, on my laptop the app page just stopped opening on localhost..."`
  4. `ponit.js:227`: `"Bro, Gitea signed me out again. I typed the same 1-2-3-4 only..."`
  5. `ponit.js:244`: `"I typed git status like you showed, now twenty files are showing red..."`
- [ ] **Partial Xhatsapp `sessionStorage` sync (`pc.js:1352-1412`)** — `pickStory()` and `pushGroup()` don’t call `saveChats()`; group state isn’t persisted in `sim_xhatsapp_v1`.
- [ ] **Missing still aborts rest of `Desk.frame()` (`pc.js:184`)** — Early `return` skips video updates for that frame.
- [ ] **`clip_road` frame-rate-dependent & unguarded `Folk.ready` (`pc.js:274, 277`)** — Also `clip_corridor` has a no-op ternary `t > 13 && t < 16 ? 0 : 0`.
- [ ] **Xocial `'Tag somebody?'` hardcoded & lightbox focus (`xocial.js:285, 287`)** — Hardcoded `52%, 42%` for all `again` variants; `role="dialog"` doesn’t receive focus.
- [ ] **Non-spatialized Murmur & `pintuSnatch` listener position (`endings.js:102-103, 1426, 1489`)** — Ending speakers (`Voice`, `Watcher`, `Man in yellow`, etc.) aren’t in `Folk.all`; `pintuSnatch` calls `Night.farScream` without `Night.ears(w)`; `Murmur.near?.()` called even when `who === 'Me'`; `passers: []` at line 269 is dead code.
- [ ] **Unguarded `Desk.remind(...)` (`trap.js:484, 487`)** — Missing `typeof Desk !== 'undefined'` guard.
- [ ] **Dead code / minor listeners** — `loose.js:158` dead ternary, `loose.js:211` global `keydown` fires while paused/overlay open; `backend.js:561-563` dead `nudge` block; `bio.js:400` double-dot typo `https://attendance.xov.xn./today`.
- [ ] **`sky.js` clock edge cases (`sky.js:21, 24-27`)** — `midnight` preset caps at `03:32` (`212`); forward-only sweep wraps up to ~24 h (`noon → morning` sweeps ~21 h through night); `powerOff()` starts at `00:00` instead of `02:50`.
- [ ] **`folk.js:1409` minor `told` key bug** — `T.dark.indexOf(q)` returns `-1` when `T.on?.[k]` hits (`'Pintuask1-1'`).

---

## 4. Silent Mode (`Q` / `App.quietly`) & Audio Leaks

`HANDOVER.md` §3 requires `Q` = *no sound at all, without exceptions*, while `murmur.js:4` treats `Q` as phone-app-only. Decide one rule and apply consistently:

- [ ] **Global Sound-off button doesn’t stop `Murmur` / `Night` drone (`main.js:1104-1106`)** — Calls `Voice.hush(); Choir.hush();` without `Murmur.stop()` or stopping `Night.drone`/`music` during locked endings.
- [ ] **Sounds bypassing `App.quietly` (`Q`):** `Night.c` (`haunt.js:365`), `Night.drone` (`haunt.js:377`), `Night.music` (`haunt.js:468`), `Choir.way` (`choir.js:19`), `Murmur.say` (`murmur.js:36`), `Led.hum`/`bump` (`blind.js:55-59`), `Sprint` SFX & `trip` (`main.js:30-138`), `foley` & lift chimes (`main.js:1306-1430`), `Inspect` clicks (`inspect.js:107-119`), `bioBeep`/`petDog` (`folk.js:95, 345`), and bus hum (`bus.js:28`).

---

## 5. Build, Cache-Busting & Assets

- [ ] **`make_public.py:32` misses `loading-images/`** — Non-recursive `HERE.glob(kind)` leaves out the 15 images in `simulator/loading-images/` (falls back to only the 3 root `load-*.webp` files).
- [ ] **Stale `?v=` versions in `editor.html` vs `index.html`:**
  - `sky.js`: `index=1795`, `editor=1777`
  - `look.js`: `index=1869`, `editor=1867`
  - `render.js`: `index=1811`, `editor=1806`
  - `models.js`: `index=1868`, `editor=1867`
  - `leaf.js`: `index=1800`, `editor=1757`
- [ ] **Unused file check** — `mumble.js` is unreferenced in HTML (`chant.js` is loaded dynamically by `choir.js` when present).

---

## 6. Story, Writing, Lore & Rule Audit

### Tone / "No AI-Style Explanatory Text" (`AGENTS.md` / `HANDOVER.md`)
- [ ] `endings.js:23`: `"Every year the chair has to be filled. You stayed inside… so he walked in."` — explains the ritual rule directly.
- [ ] `trap.js:522`: `"It was the phone. It lit up, and she let go."` — explains the SOS-detector mechanic.
- [ ] `trap.js:484, 487`: repeating `"Find your charger before the phone dies."` / `"Battery low — check the rooms inside for your charger."` — tutorial-style reminder during horror.
- [ ] `haunt.js:322`: `"Someone just knocked on that door."` — narrates an audio cue just heard.
- [ ] `endings.js:1270, 1716, 1836`: blunt exposition (`"By the library—hurry, before sunrise!"`, `"Put the phone and the stick on the tray. He will need them now."` — also says `stick` vs `cane`, `"He made it out."`).
- [ ] `endings.js:1771`: `"Didn’t even bring my charger… just walked right in."` — slightly forced callback.
- [ ] `pc.js:200, 288` & `web.js:65`: Xoutube coffee/sports subtitles dump step-by-step instructions and keybinds; `coffeeFrame` labels narrate framing (`1. POV · Beans & Grinder`, etc.).
- [ ] **Ending 4 climax passivity (`endings.js`)** — Player has ~10 s with no prompt/thought while Pintu begs `"Why aren’t you doing anything—"`.

### Real Names, Branding & Dates (`HANDOVER.md` §3 & `NIGHT_REWORK_PLAN.md`)
- [ ] **`models.js:582` (`biggate` arch)** — Still spells out `'National Institute of Electronics & Information Technology'` (known open item in `HANDOVER.md`).
- [ ] **Minor real-name mentions** — `Agartala`, `MeitY`, `Industrial Estate` (`campus.js`/`models.js`), `Kohli` (`coffee.js:113`), `bosch` (`web.js:28`), `Cannes` (`xocial.js:158`), `STO Room` (`campus.js:537`).
- [ ] **Check `inspect.js:184`** — `'Designed by Druba  ·  Assembled in Nowhere'` (confirm whether `Druba` is a real name you want kept or renamed).
- [ ] **`Director` vs `Boss`** — `HANDOVER.md` says `"Director", nothing else`, while `"Boss"` is used across `web.js`, `pc.js`, `xocial.js`, `desktop.js`, and `lore.js`.
- [ ] **Hardcoded `27 / 28 December` dates** — Per `NIGHT_REWORK_PLAN.md` Step 7, switch to dynamic `today` / `today + 1` across `answers.js`, `talk.js`, `more.js`, `backend.js`, `desktop.js`, `xocial.js`, and `HANDOVER.md`. (Also `backend.js:423-434` and `desktop.js:197` show daytime `28 Dec` commits/logs after the `03:03` commit.)
- [ ] **Schedule mismatch (`talk.js:624`)** — Bonfire chat says Pintu went for cricket "at six in the evening", whereas `Ponit.cricketAt` is `3:00–4:00 PM` (and at `5:15 PM` he’s at badminton before leaving at `6:05 PM`).
- [ ] **Emojis** — Only `web.js:403, 414` (`🏠`, `🏆` inside Pintu’s intentional AI-parody portfolio page), plus `✓✓`/`★` glyphs.
- [x] ~~**`"sacrifice"` count** — 1 player-facing occurrence (`talk.js:642`), within rule.~~
- [x] ~~**`Ponit` vs `Pintu`** — Zero player-facing `"Ponit"` leaks (internal identifiers only).~~

### Doc vs Code Drift
- [ ] `SLEEP_TIMESKIP_PLAN.md` says *always wake at `04:00 AM`, never `09:00 AM`* and includes passing walkers (`5B`); code jumps `calm` straight to `09:55 AM` (`endings.js:286, 759, 1305`) and uses footsteps audio only (`passers: []`).
- [ ] `HANDOVER.md` §2 says 4 catches with charger; code breaks the phone on catch 4 and triggers Dawn on catch 5.
- [ ] `pc.js:106` & `web.js:116` still say `00:00` / midnight instead of `02:50` for `RouteHome`.
