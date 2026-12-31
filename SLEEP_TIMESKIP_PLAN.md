# Sleep Time-Skip & Festival-Wake Sequence — Approved Plan

**Status:** All Phases Complete (Verified)  
**Last Updated:** 2026-12-29  
**Purpose:** Finalized, handover-ready implementation blueprint. Start directly at **Phase A** next session — no re-planning needed. Change `- [ ]` to `- [x] ~~...~~` as each task completes and is CLI-verified.

---

## 1. Locked Owner Decisions (Do Not Re-Ask or Override)

1. **Always wake at `04:00 AM` (`240`) — NEVER `09:00 AM`:**
   - Per canon lore, the sacrifice takes place at early morning **`04:00 AM`**, which is when everyone gathers at the Library blue platform.
   - Every sleep time-skip (hidden in toilet stall / cupboard / under desk **or** resting at the Startup desk) wakes at **`04:00 AM`** (`Trap.clock = 240`).
   - Also check `calm` ending in `simulator/endings.js`: keep its sleep wake at `04:00 AM` (no jump straight to `09:00 AM` during the sleep curtain).
2. **Keep 1:1 Real-Time (`Time: Now`) Authentic for Active Players:** (no longer true for the night since 2026-12-31: the owner wants 2:50 to 4:00 in about 20 real minutes with “Now” too)
   - Do **NOT** cap or artificially shorten active/outdoor `Time: Now` gameplay. If a player walks, explores, or evades for 12 min, 30 min, or all the way to `04:00 AM`, real time runs faithfully 1:1.
   - Sleep time-skip triggers **only when the player stays continuously still** in a hiding spot or resting at the Startup desk:
     - **Hiding spot (stall / cupboard / under desk):** ~`90–120 s` continuous stillness (after `03:13 AM` / chase phase) → sleeps in-position → wakes at **`04:00 AM`** → **Ending 4 (*"In Your Place"*)**.
     - **Startup desk (`Trap.deskSit`):** ~`75–90 s` continuous stillness with lamp off → sleeps slumped at desk → wakes at **`04:00 AM`** → **Ending 5 (*"Just Another Shift"*)** (or joins the `04:00 AM` wake/gathering without skipping to `09:00 AM`).
   - Moving, looking sharply, toggling torch (`F`), or exiting cancels sleep immediately.
3. **All 4 Immersion Additions Approved (`5A`–`5D`):**
   - **5A — Missed `03:24 AM` text from Pintu:** When eyes open at `04:00 AM`, phone shows `04:00 AM` + missed `03:24 AM` message from Pintu: *"Bro are you still inside? Gate guy said your bag is here, my phone’s dying I’m coming in to check."*
   - **5B — Passing hurried walkers outside hiding spot:** Spawn 2–3 temporary figures walking past right outside the stall/cupboard as Stage 4 opens — ankles/feet visibly cross the toilet stall bottom floor gap (`84vh–96vh`) and footsteps/shadows pass cupboard slats heading toward stairs/Library.
   - **5C — Soft exhale/sigh on wake-up:** One gentle WebAudio exhale as `#lids` opens (strictly obeys `Q` silent mode).
   - **5D — Early heavy-blink warning:** At ~`70%` of the stillness timer, trigger one subtle slow blink / heavy-lid dip so players intuitively know moving/toggling torch keeps them awake.

---

## 2. Hard Constraints

- **No synthetic voices:** Subtitles + muffled `Murmur` + WebAudio SFX only. Silent mode (`Q`) = zero sound.
- **No loading spinner / text:** Zero *"Loading..."* UI on the black sleep curtain.
- **Accessibility (`Haunt.calm`):** Use clean opacity fades instead of heavy blinking lids or camera nod-off pitch when `prefers-reduced-motion: reduce`.
- **Canon timeline:** `02:50 AM` (`170`) start, `03:03 AM` (`183`) bell, `03:13 AM` (`193`) chase, `04:00 AM` (`240`) sacrifice & wake.
- **Workspace hygiene:** Never edit `simulator/levels/` or `levels/.edit-key`. Never touch ports `8123` or `8124`. Bump `?v=` tags in `simulator/index.html` on every edited JS/CSS file. CLI verification only (`node --check` + Node assertions) — never run browser tests unless asked.

---

## 3. The 4-Stage Sleep → Loading Curtain → Festival-Wake Sequence

1. **Stage 1 — Drowsy Nod-Off (`~3.5 s`, interruptible):**
   - `#lids` gradually droops, gentle camera pitch slump (`Den.ride.pitch`, off if `Haunt.calm`).
   - Silent thought subtitle: *"Just… five minutes. Stay quiet…"* (hiding) or *"Eyes are burning… just rest a second…"* (desk).
   - Any move / sharp look / torch toggle / exit cancels Stage 1 cleanly and restores `#lids` + pitch.
2. **Stage 2 — Blackout Loading Curtain (`~2.8–3.5 s`, committed):**
   - Full black (`Den.dark(1)`), input locked, zero UI text.
   - Silently runs heavy state transition in one pass:
     - Clear haunt entities (`Haunt.her`, `Shades`, `Kid`, `Still`, `Stare`, `Stray`, `Wash`) and `Night.drone(0)`.
     - Set `Trap.clock = 240` (`04:00 AM`), switch sky to `04:00 AM` story dark/pre-dawn, keep `Own.place.empty = true`.
     - Pre-spawn `Endings` actors (tied Pintu, Man in Yellow, 5 crowd members, candle ring, + 2–3 **5B** passing walkers outside the player's hiding spot door).
3. **Stage 3 — "Festival Morning" Audio Wake-Up (while still black, ~`1.5 s` before open):**
   - Layered hurried footsteps (`Night.patter` / multi-tread) + muffled overlapping `Murmur` chatter rising outside like a sudden early-morning gathering.
   - Distant hurried shouts (subtitles + muffled `Murmur`):
     - *"Come downstairs. Quickly. They caught someone."*
     - *"By the library—hurry, before sunrise!"*
     - *"Everyone’s already gathering!"*
4. **Stage 4 — Eyes Open In-Position (`04:00 AM`):**
   - Soft exhale WebAudio SFX (**5C**), `#lids` parts slowly (or opacity fade if `Haunt.calm`).
   - Player wakes **inside the exact same hiding spot** (`Trap.hide` kept active — stall, cupboard, or under desk) or slumped at Startup desk. **Never teleport out prematurely.**
   - **5B:** 2–3 hurried figures walk past right outside the stall floor gap (`84vh–96vh`) / cupboard door.
   - **5A:** Phone clock reads `04:00 AM` with missed `03:24 AM` text from Pintu (via `Desk.ping` / notification cue).
   - Player presses `Space` to exit the hiding spot themselves and walks down freely to the Library blue platform.

---

## 4. Implementation Checklist (Start Directly Here)

### Phase A — Core Sleep Curtain & Timers
- [x] ~~**A1. Stillness & early-blink timers (`simulator/trap.js`)** — Track `stillHideTime` (resets on move/sharp look/torch/exit) and `deskStillTime`. Trigger **5D** subtle blink at `~70%`. Keep `Time: Now` (`realClock`) completely uncapped for active/outdoor play. Trigger `Endings.sleepTo('pintu', w)` after `~105 s` hidden still (`clock >= 193`), and `Endings.sleepTo('calm', w)` after `~80 s` calm at Startup desk (lamp off).~~
- [x] ~~**A2. `Endings.sleepTo(targetId, w, opts)` (`simulator/endings.js`)** — Implement Stages 1–4 (`drowsy`, `curtain`, `wake`, `open`). Wake **always** at **`04:00 AM` (`Trap.clock = 240`)** — remove any `09:00 AM` skip from the sleep curtain and adjust `calm` to wake at `04:00 AM`.~~
- [x] ~~**A3. Lid + `Haunt.calm` styling & cancel input (`simulator/index.html`, `simulator/main.js`)** — Smooth `#lids` droop/part honoring `prefers-reduced-motion`; wire Stage 1 cancel on player movement/look/torch/exit; keep `Trap.hide` peep view active through Stage 4 eye-open.~~

### Phase B — Approved Immersion Additions (`5A`–`5D`)
- [x] ~~**B1. Missed `03:24 AM` text from Pintu (`5A`)** — Trigger notification/message cue at `04:00 AM` wake-up showing Pintu's exact text (`"Bro are you still inside? Gate guy said your bag is here, my phone’s dying I’m coming in to check."`).~~
- [x] ~~**B2. Passing hurried walkers outside stall/cupboard (`5B`)** — Spawn 2–3 timed figures walking past `Trap.hide.out` heading toward stairs/Library so feet cross the `84vh–96vh` stall floor gap as eyes open.~~
- [x] ~~**B3. Wake exhale SFX (`5C`)** — Soft WebAudio filtered-noise exhale on Stage 4 open, strictly obeying `Q` silent mode.~~
- [x] ~~**B4. Early heavy-blink warning (`5D`)** — One slow `#lids` dip at `~70%` stillness threshold.~~

### Phase C — Verify & Cache-Bust
- [x] ~~**C1. Bump `?v=` tags** in `simulator/index.html` for all edited JS/CSS files (`trap.js?v=1858`, `endings.js?v=3`, `main.js?v=1885`).~~
- [x] ~~**C2. CLI verification** — `node --check` on every edited JS file + Node assertion script confirming: wake is always `04:00 AM` (never `09:00 AM`), `realClock` uncapped for active play, Stage 1 cancel works, zero `Voice.say` / zero "Loading..." text, `Trap.hide` preserved across Stage 4, all `5A`–`5D` hooks present, `?v=` tags bumped.~~
- [x] ~~**C3. Update status header & strike out checkboxes** here. Playtest on `https://hp.tail13d1dc.ts.net:8444`.~~

---

## File Ownership Reference

| File | Role |
|---|---|
| `simulator/trap.js` | `stillHideTime`, `deskStillTime`, `5D` warning hook, handoff to `Endings.sleepTo(...)` (never caps `realClock`). |
| `simulator/endings.js` | `sleepTo(...)` 4-stage engine, `04:00 AM` curtain cleanup/pre-spawn, festival-wake audio, `5A` text, `5B` walkers, `5C` exhale, `calm` at `04:00 AM`. |
| `simulator/main.js` | Stage 1 cancel input, keep `Trap.hide` peep view open through Stage 4 eye-open. |
| `simulator/index.html` | `#lids` droop/part CSS (respecting `prefers-reduced-motion`) + `?v=` bumps. |
| `simulator/haunt.js` | Only touch if needed to cleanly clear drone/entities during Stage 2. |
