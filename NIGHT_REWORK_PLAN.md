# Night Pacing, Pintu Warning/Rescue & Story Rework Plan

**Status:** Approved for step-by-step execution (No code changes made yet)  
**Last Updated:** 2026-12-30  
**Purpose:** Single source of truth for fixing night pacing, unfair/accidental Pintu sacrifice triggers, Pintu's warning & store-room rescue, Sage fade transitions, dynamic `today + 1` dates, and parked aftermath ideas. Designed so any agent or fresh chat can pick up and fix items **one by one**.

---

## 1. Corrected Canon Facts (Owner Overrides Earlier Docs)

1. **Dynamic Event Date — NOT 28 December:**
   - The gathering/last day is **always `today + 1`** (current system date + 1 day; eve = `today`).
   - Hardcoded `27 December` / `28 December` / `27th` / `28th` references must be replaced dynamically wherever they appear (`HANDOVER.md`, `answers.js`, `talk.js`, `more.js`, `backend.js`, `desktop.js`, `xocial.js`).
2. **Anticipation Horror, NOT Rushed Stress:**
   - Night (`02:50 AM → 04:00 AM`, 70 game minutes) should last **up to ~20 real minutes max** (steady dread, no sudden `11×` speed-up at `03:13 AM`).
   - Normal stealth hiding (30–90 s waiting for her to pass) must **never** punish the player or force an ending.
3. **Two People Keep Her Away:**
   - While you are **finding Pintu or standing/walking with him**, the ghost generally **stays away** (only appearing if intentionally triggered as a scripted jumpscare/grab). She must never stand awkwardly right next to Pintu ignoring him.
4. **Warning Pintu + Store-Room Rescue (Not Recorded Earlier — Verified Missing):**
   - *Checked all `.md` and `.js` files in `simulator/` — the rescue beat was NOT written anywhere before this file.*
   - Canon beat when you warn Pintu in person: **Pintu listens and tries to walk out → a scream echoes → she pulls Pintu into the store room → player can rescue Pintu** (instead of instant unavoidable `pintuSnatch` at `3.8 m` or forced `pintu` after `75 s`).
5. **Phone Access & Post-Ending Free Roam:**
   - Never fire phone message notifications (`Desk.ping`) claiming *"open your phone"* while the player has no phone (`pintu_taken === '1'`).
   - *Longer-term (see Parked section below):* keep the player's phone available across aftermath routes rather than stripping playable features.

---

## 2. Verified Current Code Bugs (Exact Locations)

| # | Bug | File & Exact Code |
|---|---|---|
| 1 | Night lasts `< 8 min` (6× before `03:13`, **11×** after `03:13`) | `simulator/trap.js:458-464` (`(193 - from_()) / 220` and `dt * .19`) |
| 2 | Hiding sleeps & forces **`pintu`** in **34 s** (blink at 22 s) | `simulator/trap.js:387-406` (`stillHideTime >= 34`) |
| 3 | Sitting at desk sleeps & forces **`calm`** in **22 s** | `simulator/trap.js:401-406` (`deskStillTime >= 22`) |
| 4 | Staying inside one room `>= 45 s` forces **`pintu`** at `04:00 AM` | `simulator/endings.js:463` (`(Trap.roomStayTime \|\| 0) >= 45`) |
| 5 | `pintuIn` spawns unconditionally at `03:28 AM` (`clock >= 208`), even if locked in store room (`Den.locked`) | `simulator/trap.js:425-433` |
| 6 | Approaching Pintu `< 3.8 m` instantly forces **`pintuSnatch`** (no warn option); ignoring him `75 s` forces **`pintu`** | `simulator/trap.js:435-455` |
| 7 | Ghost (`Haunt.her`) ignores `Trap.pintuIn` — they stand side-by-side doing nothing | `simulator/haunt.js` / `simulator/trap.js` (no link between them) |
| 8 | `04:00 AM Shift Change` (Security Guard) is blocked by bugs #5 & #6 | `simulator/endings.js:458-469` + `simulator/trap.js:425-455` |
| 9 | Sage teleport (`willing` & `retry`) cuts straight with **zero fade-out / fade-in** | `simulator/folk.js:1211-1212`, `simulator/endings.js:853-892` |
| 10 | `Desk.ping()` still pops up *"open your phone"* even when `pintu_taken === '1'` | `simulator/pc.js:1270, 1285, 1398, 1408` |
| 11 | Hardcoded `27 / 28 December` / `27th` / `28th` dates across files | `HANDOVER.md`, `answers.js`, `backend.js`, `desktop.js`, `more.js`, `xocial.js` |

---

## 3. Immediate Playability Fixes (Do One by One, In Order)

### Step 1 — Slow, Anticipation-First Night Timer (~20 min max) (`simulator/trap.js`)
- [x] ~~Keep **only the player's own desk monitor ON** at night (`level.js?v=1877` — `devOff = -1` for the closest ground-floor `computer` to `Lore.mine`; every other device stays off) so players naturally spot they can sit down there.~~
- [ ] Replace the rushed `220 s` / `0.19` rate with a steady slow-dread rate so `02:50 AM (170) → 04:00 AM (240)` takes **~18–20 real minutes max**:
  - Target: `70 game min ÷ 1200 real sec` ≈ **`0.0583` game min/sec** (about 1 game min every ~17 s).
  - ~~Keep `Time: Now` (`realClock`) running 1:1 untouched.~~ Changed by the owner on 2026-12-31: the night always runs at this pace, `realClock` is gone.
  - Keep desk-work slight acceleration only when actively on the PC (`Desk.on`).
- [ ] Test mentally / via Node math:
  - `02:50 → 03:03 (bell)`: ~`3 min 43 s` of quiet buildup before the bell.
  - `03:03 → 03:13 (chase)`: ~`2 min 51 s` of escalating dread.
  - `03:13 → 04:00 (dawn)`: ~`13 min 26 s` of tense exploration / hiding / escape (total **~20 min**).

### Step 2 — Fair Hiding & Room-Stay Timers (`simulator/trap.js`, `simulator/endings.js`)
- [ ] Raise `stillHideTime` threshold (same hiding spot continuously) from **`34 s`** to **`210–240 s` (3.5–4 min)**, with the **5D** heavy-blink warning around **`160–180 s`**.
- [ ] Raise `deskStillTime` (sitting motionless at Startup desk, lamp off) from **`22 s`** to **`150–180 s` (2.5–3 min)**.
- [ ] Remove `(Trap.roomStayTime || 0) >= 45` from `Endings.atFour()` (`simulator/endings.js:463`). Normal exploration or being trapped inside a locked room must **not** hijack the player into Ending 4.
- [ ] Lower/tighten the `atFour()` hiding check so **only** genuinely hiding passively through late night (e.g. `Trap.hide` at `04:00 AM` or `lateHideTime >= 210 && lateHideTime / max(1, lateTotalTime) >= 0.70`) triggers `pintu`; otherwise active survival reaches **`shift` (`04:00 AM` Security Guard)**.

### Step 3 — Sage Fade-Out / Fade-In Transition (`simulator/endings.js`, `simulator/folk.js`)
- [ ] Add a smooth **`~0.9–1.2 s` fade-out** (`Den.dark(cl(t / 1.0))`) before moving the player or changing sky time in both `willing` and `retry`, hold black briefly during setup/teleport, then **fade back in** (`Den.dark(1 → 0)`) cleanly.
- [ ] Ensure input is ignored during the fade and `Haunt.calm` uses clean opacity fade.

### Step 4 — Guard `Desk.ping()` When Player Has No Phone (`simulator/pc.js`)
- [ ] Short-circuit `Desk.ping(...)` (or suppress toast/prompt text) whenever `typeof Endings !== 'undefined' && Endings.isPintuTaken()` and no phone is equipped (`document.body.classList.contains('pintu-taken')`), so the player never gets told to open a phone they don't have.

### Step 5 — Stop Accidental Pintu Ambushes + Ghost-Stays-Away Rule (`simulator/trap.js`, `simulator/haunt.js`)
- [x] **Do NOT spawn `pintuIn`** while `Den.locked` (trapped inside store room), `Trap.hide`, or `Haunt.frozen` — pause/defer the check cleanly instead of punishing a locked-in player.
- [x] **Do NOT auto-trigger `pintuSnatch` at `3.8 m`** or auto-trigger **`pintu` at `75 s`** unconditionally!
- [x] **Two people keep her away:** While `Trap.pintuIn` is active and the player is near/finding Pintu (say same floor & `< 14 m`, or actively talking/walking with him), suppress random `Haunt.her` appearances/chases (`Haunt.next = max(Haunt.next, 8); Haunt.chase = false;`) so she never stands right beside him ignoring him.

### Step 6 — Interactive Pintu Warning & Store-Room Rescue Beat (`simulator/trap.js`, `simulator/endings.js`, `simulator/pc.js`)
- [x] **Phone reply (when phone is alive at `03:24 AM` text):** Add a real Xhatsapp reply choice on Pintu's `"guard said light is on. coming inside to check"` text:
  - ***"Don't come in! Go back home!"*** → Pintu stays outside safe; player keeps going for **`Last Day`** or **`4:00 AM Shift Change`**.
  - ***"I'm inside, help" / No reply** → Pintu enters later.
- [x] **In-person interaction when Pintu enters the lobby (`Space` prompt on `pintuIn`):**
  - Give a real prompt to **Warn Pintu** (no instant `pintuSnatch` jump!).
  - When warned about the spirit/danger: **Pintu believes you and starts walking toward the entrance/exit.**
  - **Store-Room Rescue sequence (planned beat):**
    1. A loud scream/bang echoes as Pintu nears the lobby doors — lights snap out.
    2. She pulls/drags Pintu toward the store room (scripted horror moment — clear sightline, never silent/awkward side-by-side).
    3. Player gets a tense rescue objective (break/open the store room door or flash phone to drive her off) and **frees Pintu** so he escapes safely (or fails/leaves him → `pintu` sacrifice ending).
- [x] **If player IS locked in the store room (`Den.locked`) when Pintu is searching:** Either defer spawning until free, or let Pintu hear banging and give you a shout prompt (*"Run! Don't stay in here!"*) so you still have agency.

> Built 2026-12-31 in `simulator/pintu.js` (`Pal`). The old `pintuSnatch` cutscene is gone; the drag happens in the running game.

### Step 7 — Dynamic `today + 1` Date Everywhere (`answers.js`, `talk.js`, `more.js`, `backend.js`, `desktop.js`, `xocial.js`, `HANDOVER.md`)
- [x] Add one tiny shared helper (e.g. `Sky.eveLabel()` / `Sky.lastDayLabel()` returning today's day+month and tomorrow's day+month dynamically, e.g. `"31st"` / `"31 Dec"`).
- [x] Replace hardcoded `27 December`, `28 December`, `27th`, `28th` references across dialogue, papers, desktop files, `backend.js` container status, and `xocial.js` (keeping "last year" posts dynamically anchored to `today` of last year).

---

## 4. Parked Ideas (Do NOT Build Yet — Discuss Later With Owner)

Keep these written down so nothing is forgotten, **do not implement during Steps 1–7**:

- **Reworked *"Last Day"* Free-Roam Aftermath:**
  - Keep ALL playable activities unlocked (coffee making, badminton, volleyball, exploring campus — don't lock the player out of the fun parts).
  - Player's desk is now occupied by a **new hire** sitting in their seat; everyone else greets you with *"Hey, you survived"*, while the new guy asks what's wrong because he's getting bad vibes and keeps hearing *"sacrifice"*.
- **Phone Kept Across Aftermath Routes (`Last Day` & `Pintu`):**
  - Instead of removing the phone completely (`display: none`), keep the phone usable with normal apps — **except** on the *Last Day* route:
    - **SmartQrNav is missing** (uninstalled).
    - You've been **removed from XIELIT Official Group and all other groups** on Xhatsapp.
    - Only 1-on-1 DMs remain (casual *"just came back to visit"* dialogue, no sudden forced clues).
- **Complete Sage Rework:**
  - Owner dislikes the current Sage setup and has better ideas to design later. **For now, ONLY add the fade-out / fade-in transition (Step 3).**

---

## 5. Rules & Constraints Reminder

- **No helper / AI-style explanatory text.** Natural everyday Indian English.
- **No synthetic voices** (subtitles + muffled `Murmur` + WebAudio SFX only; `Q` silent = zero sound).
- **Accessibility:** Respect `Haunt.calm` (`prefers-reduced-motion`).
- **Ink & Paint UI:** Zero glassmorphism, zero hard offset drop shadows, zero `#f2c66d` yellow outlines, zero emojis (Lucide SVGs only). Exclude `pintu.click`.
- **Hygiene:** Never edit `simulator/levels/` or `levels/.edit-key`. Never touch ports `8123`/`8124`/`8444`. Always bump `?v=` tags in `simulator/index.html` (and `editor.html` for shared files). CLI verify (`node --check`).
