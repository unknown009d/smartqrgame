# Invisible Character Fix, Mystic Bonfire Hook & Hradhe Plan

Drafted 2026-12-29. **Status:** Phases C1 & C2 implemented and CLI-verified.

---

## Phase C1 — Invisible Character Glitch Fix & Optional Mystic Bonfire Hook

*Files: `simulator/folk.js`, `simulator/badminton.js`, `simulator/volleyball.js`, `simulator/main.js`, `simulator/talk.js`, `simulator/answers.js`*

### Exact Root Cause (Current Code)

The `Gfx.crowd` optimization (`'story'` and `'low'` modes) skips **drawing** certain NPCs while leaving their **interaction (`offer()`)** lists unfiltered:

- **Badminton / Volleyball courts (`simulator/badminton.js`):**
  - `draw()` sets `sparse = !this.play && !vPlaying && crowdMode === 'story'`, skipping watchers (`isWatch`) and any player past `keptB >= 2` (and `keptV >= 2` on volleyball).
  - `offers()` loops over all of `this.cast` and `this.vcast` without checking `sparse` or visibility—so the player can walk up to empty air on the court and get a `"Talk"` prompt for an invisible player.
- **Campus crowd (`simulator/folk.js` & `simulator/main.js`):**
  - `Folk.draw()` hides `extras`, `olds`, and `classes` when `crowdMode === 'story'` and draws only every 3rd (`i % 3 === 0`) when `crowdMode === 'low'`.
  - `main.js` `crowd()` hides `people` (`Own.place.folk`) when `crowdMode === 'story'` and draws only every 2nd (`i % 2 === 0`) when `crowdMode === 'low'`.
  - `Folk.offer()` still iterates over all of `this.olds`, `Own.place.folk`, `this.extras`, and `this.classes` without checking `crowdMode` or matching the draw filter.

### Part A — Clean Visibility Fix (Sync `draw()` and `offer()`)

- [x] ~~**C1.1 Shared visibility helper:** Added `Folk.isCrowdDrawn(kind, idx, p)` (`folk.js`) and `Badminton.shownCast(list, isVolley)` (`badminton.js`), wired across `folk.js`, `badminton.js`, and `main.js` so `draw()` and `offer()`/`offers()` share the exact same filter.~~
- [x] ~~**C1.2 Never offer `"Talk"` on culled NPCs:** Any NPC skipped by `Gfx.crowd` (`'story'`/`'low'`) no longer triggers a `"Talk"` prompt.~~
- [x] ~~**C1.3 Keep active/nearby court players visible:** Active talkers (`Folk.with`) are always kept visible regardless of `Gfx.crowd`, and `Story only` mode retains 1 joinable sideline player on each court so matches remain joinable.~~

### Part B — Intentional Mystic "Talking to a Ghost" Bonfire Hook

- [x] ~~**C1.4 Subtle court sideline moment (`Folk.awake`-gated):** Added a single rare unseen presence beside the badminton court (`Folk.unseen`, `[-35.6, 0.25]`) during badminton hours once `Folk.awake` is true (`"You can take my turn."`), working identically across all graphics settings.~~
- [x] ~~**C1.5 Reactive NPC tease pointing to the bonfire:** Joining the court after asking the unseen presence triggers a teammate/opponent/Pintu laugh (*"Hey — whom did you ask before joining? A ghost?"*), and passing a visible NPC afterwards triggers a bonfire hint (*"Wait… who were you talking to back there? Not the one they talk about at the bonfire, right?"*).~~
- [x] ~~**C1.6 Strict guardrails:** Gated behind `Folk.awake` (clean in presentation mode), never blocks normal badminton/volleyball play, and adds no visual clutter or extra motion.~~

---

## Phase C2 — Room Rename (`STO, Kokborok` → `Local Language Officer`) & New Character: Hradhe

*Files: `simulator/campus.js`, `simulator/trap.js`, `simulator/folk.js`, `simulator/photos.js`, `simulator/talk.js`, `simulator/answers.js`, `simulator/more.js`, `simulator/web.js`, `simulator/pc.js`, `simulator/xocial.js`*

### Room Rename

- [x] ~~**C2.1 Update nameplate & labels:** Renamed `STO, Kokborok` plaque (`campus.js`) and nav node `r23` to **`Local Language Officer`** (Hindi label: `स्थानीय भाषा अधिकारी`), and updated `PLAIN.kokborok` (`trap.js`) to `'the Local Language Officer’s room'`.~~

### New Character: Hradhe (`Folk.CAST`)

- [x] ~~**C2.2 Appearance & build (`folk.js`, `photos.js`):** Added short, healthy/slightly rounded build (`chubby: true`, `wide: 1.16`, `tall: -.35` — noticeably smaller than Mr. Saha's `1.42`), `roundGlasses: true`, tucked shirt belt accent (`tuck: true`), jeans (`#2c4670`), and light sports shoes (`shoes: 'sport'`).~~
- [x] ~~**C2.3 Personality, dialogue & subtle animation (`folk.js`, `talk.js`, `answers.js`):** Added `Talk.Hradhe` (`hi`, `ask`, `dark`, `taunt`, `me`) and matching `Answers` replies. Subtle warm smile rendered only via gently squinted eyes (`how.squint`) and soft left-right head sway (`hradheSway`, respecting `Haunt.calm`).~~
- [x] ~~**C2.4 Daily schedule (`folk.js`):** Seated in `langOffice` (`[8.53, 1.35, 90, 1, 1]`), visits Reception `sofa2` (`[-5.1, 12.68, -76, 0, 1]`) beside Tuli mid-morning and afternoon, lunches at `lunchE`, leaves at 18:00.~~
- [x] ~~**C2.5 Influencer videos (`web.js`, `pc.js`, `xocial.js`):** Added live 3D `hradhe_room` (revolving violet TV wallpaper screensaver + mic), `hradhe_seminar` (2nd-floor Seminar Hall acoustic session), and `hradhe_stage` (open-air Agartala Cultural Night stage), searchable in Xoogle and cross-posted on both Xoutube and Xocial (with `VIDEO` badge, `Watch` jump button, Hradhe's profile, and stories).~~
