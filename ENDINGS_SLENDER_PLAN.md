# Endings, Toilet Hiding & Slender Man — Master Plan & Progress Tracker

**Status:** Slender Man rework + Overhaul Phases 1–3 & 3B Complete — Overhaul Phase 4 (`willing`) Pending  
**Last Updated:** 2026-12-30  
**Purpose:** Single source of truth for the multi-ending system, toilet stall hiding, Pintu's sacrifice aftermath, time rewind, and Slender Man (`Still`) redesign. When finishing a task, change `- [ ]` to `- [x] ~~...~~` and update the status header so any AI agent can pick up seamlessly where the previous one stopped.

---

## Verified Canon Timeline (`haunt.js` & `sky.js`)

- **`02:50 AM` (`170` min)** — Haunt begins (`Haunt.START`, `Sky.pick = 'midnight'`). *(NOT 12:00 AM.)*
- **`03:03 AM` (`183` min)** — Bell rings (`Haunt.BELL`).
- **`03:13 AM` (`193` min)** — Relentless chase starts (`Haunt.CHASE`).
- **`03:20 AM` (`200` min)** — Late-night hiding window begins (tracks `Trap.lateHideTime` / `Trap.lateTotalTime`).
- **`04:00 AM` (`240` min)** — Survival dawn cutoff (triggers 4:00 AM endings once the clock cap is removed in Phase 2).
- **`03:45 AM` (`225` min)** — *"The Willing Walk"* time-rewind start.

---

## Canon Lore & Hard Constraints (Do Not Violate)

- Institute name: **XIELIT**. Person in charge: **Director** (or **Boss** in casual dialogue) — grey blazer, frameless rectangular glasses, always with assistant. Never model real people or use real portraits.
- **No synthetic voices:** All dialogue is subtitles + muffled `Murmur` + WebAudio SFX. Player's own thoughts/lines stay silent. Silent mode (`Q`) = zero sound.
- **Art style:** Low-poly cel-shaded ink-and-paint aesthetic. No realistic gore. Horror is stillness, anticipation, and things in the wrong place.
- **Accessibility:** Respect `Haunt.calm` (`prefers-reduced-motion: reduce`) on all camera pans, shakes, blinks, and letterbox bar transitions.
- **Workspace hygiene:** Never edit `simulator/levels/` or `levels/.edit-key`. Never touch ports `8123` or `8124`. Bump `?v=` query strings in `simulator/index.html` on every edited JS/CSS file.
- **Verification:** CLI-only (`node --check` + Node assertions). Never run browser tests unless the user explicitly asks.

---

## Phase 1 — Slender Man Fix, Toilet Hiding & Letterbox Foundation

- [x] ~~**1A. Toilet Stall Hiding Spots (`trap.js`, `haunt.js`, `index.html`)** — Register every `stall` object (`o.m === 'stall'`) in `Trap.hides` as `kind: 'stall'` with `'Hide in stall'` prompt, metallic latch click (`Night.lock`), interior ambient torch handling (`0.34`), and `trek`/`found`/`pry`/`seize`/`seek` parity with `kind: 'in'` (never calling `Wreck.cupboard` on stalls).~~
- [x] ~~**1A. Toilet Stall Peep Overlay (`index.html`)** — Add `body[data-hide=stall] #peep` CSS showing a teal-grey washroom partition door with a vertical latch crack tracking `--at` and a low floor gap (`84vh`–`96vh`) so feet/hem are visible outside.~~
- [x] ~~**1A. Hiding Duration Tracking (`trap.js`)** — Track `hideTime`, `lateHideTime`, and `lateTotalTime` (after `clock >= 200`, i.e., `03:20 AM`) on `Trap` for Phase 2/3 survival-by-hiding branching.~~
- [x] ~~**1A. Cinematic Letterbox Bars Foundation (`index.html`)** — Add `<div id="cinema-bars" aria-hidden="true"><i></i><i></i></div>` + `body.cinema` CSS (`11.5vh` top/bottom black bars, centered subtitles at `13.5vh`, HUD hidden, respects `prefers-reduced-motion`).~~
- [x] ~~**1B. Slender Man (`Still`) Strict Wall/Corner Placement (`kid.js`)** — Rewrite `Still.findCorner()` to spawn strictly indoors behind corridor corner edges/doorframes/pillars (`Lurk.hides`) or wall-flush alcoves (`<= 0.25 m`, `>= 2` adjacent wall hits), never outdoors or floating in open halls.~~
- [x] ~~**1B. Slender Man (`Still`) Zero-Fade & Instant 1-Frame Vanish (`kid.js`)** — Remove `sm(s.k)` fade. Render solid dark silhouette (`0.96`). Vanish abruptly in 1 frame on **2nd torch hit** (`s.hits >= 1` after beam leaves for `>= 0.22 s`) OR **walking into him** (`d < 1.85` or corner anchor exposed at `d < 3.2`).~~
- [x] ~~**1B. Slender Man (`Still`) 4 Anticipation Mechanics (`kid.js`)** — (1) Pre-corner silent vacuum (`this.hush = d < 18` drives `Haunt.hold`), (2) One-pillar closer while unseen (`42%` chance after `0.75 s` out of view/unlit, preserving `hits = 1`), (3) `0.22 s` lingering wall shadow afterimage (`this.shadow`), (4) Dying corridor light buzz-pop (`popLight()` + brief `Haunt.dim = 0.45`).~~
- [x] ~~**1C. Cache-Bust & Verify** — Bump `?v=` for `kid.js?v=1844`, `trap.js?v=1856`, `haunt.js?v=1782` in `index.html`; verify with `node --check` + Node assertions.~~

---

## Phase 2 — Clock Unlock & Core Endings Engine

- [x] ~~**2A. Unlock Night Clock (`trap.js`)** — Remove the `208.9` / `209.9` (`03:28–03:29 AM`) cap on `Trap.clock` so survival runs cleanly from `02:50 AM` (`170`) to `04:00 AM` (`240`) over ~7–8 real minutes (unless `Sky.pick` overrides). Keep `Dawn` on the canon ritual path unchanged.~~
- [x] ~~**2B. Create `simulator/endings.js` (Shared Endings Engine)** — Manage active ending state, `body.cinema` letterbox bars, subtitle queue, camera override, audio cleanup (respecting `Q` silent & `Haunt.calm`), end card UI (`Ending: <title>` + Replay / Return to Morning button), and persistent flags in `localStorage` (`sim_endings`). Wire `<script src="endings.js?v=1">` in `index.html` and hook into `main.js` / `trap.js`.~~
- [x] ~~**2C. Ending 2 — Good Ending: *"Last Day"* (Charger + Key Clean Escape)** — When unlocking the main gate with **both charger AND spare key** (phone still alive) and walking out: play walk-out animation with `body.cinema` letterbox bars → gate shuts → disturbing cry echoes from building → *"I didn’t hear that. Let’s just head back home."* → fade to black → subtitle-only epilogue: *"What a crazy night… damn that. Thank god it’s my last day. I’m over working with this app."* → keyboard typing clicks (`"Subject: Resignation — Effective Immediately."` → `"Thank you for the opportunity. Today will be my last working day."`) → phone tap (`"Mail sent."` → `"Uninstall SmartQrNav?"` → `"Uninstalling…"` → `"SmartQrNav uninstalled."`) → end card.~~
- [x] ~~**2D. Ending 3 — Survival Ending: *"4:00 AM Shift Change"* (Outdoors / Active Survival)** — When reaching `04:00 AM` while NOT hiding indoors and NOT sitting at Startup desk: haunt breaks, pre-dawn blue creeps in → Security Guard walks up (*"Hey, why are you running here and there like that? Didn’t you go home?"*) → player explains (muffled `Murmur` + subtitles) → smooth camera pan up to Director's Room window (`x: 11.3, v: 0.72, f: 2`) where a mystic figure watches, turns to cult figures inside, and says *"Well… we didn’t get him this time."* → end card.~~
- [x] ~~**2E. Ending 5 — Calmness: *"Just Another Shift"* (Startup Desk Survival)** — When sitting calmly at your own Startup Room desk from after the gate locks until `04:00 AM` without panicking/running: wash into 09:00 AM morning light on the monitor → Dipu walks in with chai (*"Wait… you stayed here all night fixing that bug?"* / *"Yeah. Almost done."*) → end card.~~
- [x] ~~**2F. Ending 6 — Restlessness: *"The Gate Was Open"* (No-Charger Loop)** — When unlocking the main gate with the spare key and walking out **without** the charger (*"Just leave"*): quiet road walk with letterbox bars → one pocket vibration (`"Reminder: Charger left inside."`) → fog parts to reveal the XIELIT Main Gate wide open again, clock showing **`02:50 AM`** → *"…Wait. Didn’t I just walk out of here?"* → loops back to `02:50 AM` (or end card with Loop option).~~

---

## Phase 3 — Pintu's Sacrifice, Living Aftermath & Time Rewind

- [x] ~~**3A. Ending 4 — *"In Your Place"* (4:00 AM Hiding Survival)** — When reaching `04:00 AM` with `Trap.lateHideTime / max(1, Trap.lateTotalTime) >= 0.55` (mostly hidden in a toilet stall / cupboard / desk late night):~~
  - ~~Haunt breaks at `04:00 AM`, dim yellow hallway lights flicker on, muffled voices pass outside (*"Come downstairs. Quickly. They caught someone."* / *"By the library. Before sunrise."*).~~
  - ~~Player walks down freely to the Library blue platform. **Pintu** is tied to the pole, eyes shut, no phone on the chalk outline.~~
  - ~~Self-realization subtitles (*"…No. Pintu?"* → *"He came looking for me. Without a phone."* → *"It was always going to be someone. Me, or whoever walked in."* → *"Poor Pintu…"*).~~
  - ~~Interactive crowd confrontation (`Space` on nearby figures): most silently ignore; a few reply flatly (*"Just stand here and pray. Or leave."*, *"Every year the chair has to be filled. How else do you think this institute keeps running?"*, *"It’s your fault, honestly. Why didn’t you let her catch you? You hid… so he walked in instead."*).~~
  - ~~Letterbox handover cutscene: crowd departs, pale dawn arrives, you place **your SmartQrNav phone and white cane** into trembling blind Pintu's hands. Pintu: *"…It’s okay, bro. Just go home."*~~
  - ~~Persist `localStorage.setItem('pintu_taken', '1')` and transition to Living Aftermath morning campus.~~
- [x] ~~**3B. Living Aftermath Campus (`folk.js`, `photos.js`, `lore.js`)** — While `pintu_taken === '1'`:~~
  - ~~**Blind Pintu** walks slowly indoors/outdoors wearing dark round glasses, tapping a white cane, holding the player's SmartQrNav phone. He never goes to the badminton/volleyball courts and never mentions cricket. Short sad lines (*"Hm. I’m fine."*, *"Go work, bro. Don’t stay late again."*).~~
  - ~~**Director's Room 2026 frame (`photos.js`)** is filled with **Pintu** wearing dark round glasses with the man in yellow's hand on his shoulder. Inspecting triggers: *"That was supposed to be my chair."*~~
- [x] ~~**3C. Ending 4B — Regret Dialogue & Spiritual Figure (`folk.js`, `endings.js`)**:~~
  - ~~After talking to blind Pintu OR seeing his photo upstairs, unlock *"If I could change it… I’d take Pintu’s place."* option when speaking to campus NPCs.~~
  - ~~NPC points you to a calm, weathered older **spiritual figure** (`Sage`) sitting cross-legged under the far west trees at `(-44, -8)` (visually distinct from the cult's man in yellow).~~
  - ~~**2-Choice Time Rewind Fork:**~~
    1. ~~***"Send me back. I’ll take his place."*** → ***"The Willing Walk"*** (`03:45 AM` pure walking-sim self-sacrifice): candle-lit path from Admin entrance to Library blue platform, silent cult members step aside, glimpse of Pintu leaving safely outside the glass, player walks themselves onto the pole (letterbox bars) → calm canon ritual → wakes blind (`Led`), Pintu is alive, cheerful, and whole (`pintu_taken` cleared).~~
    2. ~~***"Send me back. I’ll save both of us."*** → Playable redemption night at **`02:50 AM`** with a warning text already sent to Pintu (*"Don’t come inside tonight. I’m fine."*), allowing the player to earn **Ending 2 (*"Last Day"*)** so both survive (`pintu_taken` cleared on escape).~~

---

## File Ownership & Next-Agent Handover Notes

| File | Role |
|---|---|
| `simulator/trap.js` | Toilet stall hiding (`kind: 'stall'`), `hideTime`/`lateHideTime`/`lateTotalTime`, clock unlock (Phase 2), gate escape hooks (Phase 2). |
| `simulator/kid.js` | `Still` (Slender Man) wall/corner peeking, 2-hit torch vanish, walk-into vanish, 4 anticipation mechanics. |
| `simulator/haunt.js` | Haunt timeline (`START: 170` = `02:50 AM`, `BELL: 183`, `CHASE: 193`), torch ambient in `stall`. |
| `simulator/index.html` | `#cinema-bars`, `body.cinema`, `body[data-hide=stall] #peep`, `?v=` cache-busting tags. |
| `simulator/endings.js` | Shared ending engine, letterbox control, Endings 2/3/4/4B/5/6 sequences & end cards. |
| `simulator/folk.js` | Blind Pintu aftermath schedule/rendering, regret confession dialogue, Spiritual Figure (`Sage`) NPC at `(-44, -8)`. |
| `simulator/photos.js` | 2026 group photo showing Pintu in dark round glasses when `pintu_taken === '1'`. |
| `simulator/lore.js` | 2nd-floor Director photo inspection triggering regret flag when `pintu_taken === '1'`. |

### Next Step for Next Agent
All 3 original phases are complete. See the overhaul tracker below for the remaining Ending 4 / 4B polish before moving back to [`IMMERSION_PACING_PLAN.md`](IMMERSION_PACING_PLAN.md).

---

## Endings Overhaul & Polish Tracker (2026-12-30)

- [x] ~~**Overhaul Phase 1 — Foundation, Outfits & World Fixes (`ba76b6b`)** — Boss collar drag-out + fall, player/Pintu (Ujala neel stained short tee, 360° chest lines, black sport shoes)/Security Guard (navy uniform, moustache, stockier build) outfits & unified 3D ball hands, biometric screen redesign, Dawn/lift/note/washroom (instant wash credit, stall/day+night pee limits, water-only bladder with higher capacity)/midnight coffee roasts/Admin top-floor-only Aquaguard/Boss car heading fixes, legacy simulator redirect (`?campus=simulator`) + `New Game -`, `#ending-tag` & `cinema-soft` framing (raised text above bars).~~
- [x] ~~**Overhaul Phase 2 — Endings 2, 3, 5 & 6 + Prompt Guards (`ba76b6b`, `a40c766`)** — Ending 2 (`lastday` clean road walk + redirect to peaceful `?campus=simulator`), Ending 3 (`shift` glitch-free `fadeOut`, guard gaslighting, 23 shadowed believers + real shadow-mapped morning window sunlight & bloom, `09:30 · SHIFT CHANGE` office drop-in), Ending 5 (`calm` night desk-work sleep → random colleague chin-down wake-up, soft horizontal squinting lids & blur, 3D ball-hand eye-rub & desk-brace physical stand-up, empty-handed pocket stow, full-length title card, seamless `Folk.calmWalk` walk-away), Ending 6 (`loop` gear-hidden dark road loop), and suppressed invisible daytime prompts/markers during `Endings.on`.~~
- [x] ~~**Slender Man (`Still`) Long-Path & 1–2 Step Vanish Rework (`kid.js`)** — Curated long walk-path endpoints (prioritizing Library back computer aisle west dead-end `lib_w` at `(-11.20, 16.75)` plus Admin/Academic/Hostel corridors & outdoor straight walkways), custom-level long-corridor fallback, instant 1-frame vanish after 1–2 steps (`1.05–1.55 m`) once spotted (even from far down the corridor), solid inked rendering (`much = 1`) with brief `.14 s` shadow afterimage.~~
- [x] ~~**Overhaul Phase 3 — `pintuSnatch` Jumpscare Drag & Ending 4 (`pintu`) Rework** — Ghost screaming & dragging Pintu in the lobby with echo-wave knockdown (also fires at `03:28 AM` if phone died / text missed, persisting `03:24 AM` messages); Ending 4 no blue entrance lamp, dense 20+ believer semicircle with clear climax camera corridor, soft crowd pushback, chanting climax with Man in yellow stepping up & hands-to-eyes silhouette horror, red cloth & hammered brass offering tray handover (prompt + gear removal), emotional blind Pintu aftermath with cane & dark slate phone attached properly in-hand, seamless `09:30 · IN YOUR PLACE` drop-in, visible Blind Pintu porch/lobby schedule, 3 human morning dialogue choices, and silenced blind Xocial replies.~~
- [x] ~~**Overhaul Phase 3B — Phone-Under-Table, Xhatsapp Sync, Charger Photo & Ending 4 / Aftermath Polish** — Phone usable while hiding under a table without turning on the torch (pauses drowsiness); fixed Xhatsapp Back/`#ping` navigation & added `sessionStorage` Phone↔PC persistence (`sim_xhatsapp_v1`); fixed Joy's charger photo (`Trap.lastPlug` + `Desk.prefetchShot` + removed gate fallback); upgraded Ending 4 with strong warm candle firelight, 8 rim candles + cultist handheld taper candles, repeating 4-spot `Choir` gibberish chanting & `maaao`, hard crowd wall (`r >= 4.25 m`) + walk-speed friction + head-turn pushback lines, flank holders & emotional Pintu climax/aftermath lines, animated 3D-hand tray handover (`placing` stage); added Blind Pintu ground-floor SmartQrNav roaming (cane taps, scan pauses, violet orb dot) + 4 morning dialogue choices; moved `#ending-tag` to top-center.~~
- [ ] **Overhaul Phase 4 — Ending 4B (`willing`) Rework** — Walkable candle path following real walkways, Pintu entrance emotional exchange + road exit, crowd turning to gaze at the player, seamless `06:45 · THE WILLING WALK`.
- [ ] **Parked / Optional — Notes App & Separate Inventory** — Separate notes inventory / discard option + synced Phone ↔ Xindows **Notes** app.
