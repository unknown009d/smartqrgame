# Executive Pantry, Espresso Simulator, Washroom Contrast & Midnight Horror Plan

> **Status:** Implemented & CLI-verified (Phases 1–6 complete — all recommended `A` options).
> **Handoff note:** Written specifically so another AI agent (e.g., Gemini Helium) can execute phase-by-phase with zero guesswork. Do not edit `simulator/levels/` or touch ports `8123`/`8124`.

---

## 1. Context & Ground Rules

- **Floor numbering in `campus.js`:**
  - `f === 0`: Ground floor (`+0.45 m` raised slab indoors) — **Sports Room** (not Pantry), dirty washrooms, `Xavlon` handwash Easter egg in Gents.
  - `f === 1`: First floor (`Own.ys[1]`) — regular **Pantry** (unchanged stove/fridge), dirty washrooms.
  - `f === 2`: Top / Boss floor (Director's floor, called "third floor" in everyday count, `Own.ys[2]`) — **Posh Executive Pantry** + **spotless executive washrooms**.
- **Style & compliance (`HANDOVER.md`):**
  - Institute name: **XIELIT**. Role: **Director / Boss**.
  - **No real-world brand names:** Use **`Xavlon`** (white rounded bottle, orange pump, cyan/orange cross label inspired by the uploaded handwash reference) and generic **`"tea time"`** red-and-black paper cup (inspired by the uploaded paper cup reference).
  - **Art style:** Low-poly cel-shaded ink-and-paint aesthetic matching existing `models.js` / `bag.js` / `render.js`. No realistic blood/grime photos — keep grime stylized, flat-shaded, and clean in silhouette.
  - **Audio:** WebAudio foley only (no synthetic speech). Always obey `Q` silent mode (`Voice.on && !App.quietly`).
  - **Accessibility / comfort:** Respect `Haunt.calm` (`prefers-reduced-motion`) on curtain sway, steam particles, flickering lights, and liquid slosh.
  - **Verification:** CLI checks (`node --check` + Node assertions) ONLY — **never run browser tools**.
  - **Formatting:** No emojis in UI, subtitles, or code.

---

## 2. Exact World Coordinates & Architecture Map

Verified directly from `simulator/campus.js` and `simulator/models.js`:

| Area | Floor | Coordinates / Bounds | Existing Models / Notes |
| --- | --- | --- | --- |
| Pantry / Sports Room | `f = 0, 1, 2` | `x: -21.4 .. -17.0`, `v: 9.8 .. 13.2` | Door at `(-17, 11.1, r: 90)`. `f = 0` is now **Sports Room** (leave untouched). `f = 1` stays standard **Pantry**. `f = 2` becomes **Posh Executive Pantry**. |
| Pantry north counter | `f = 1, 2` | `slab` × 4 at `x = -20.84 + i * 1.07`, `v = 12.79`, `r = 180` | Countertop surface is `dy = 0.86 m` above `Own.ys[f]`. |
| Pantry fridge spot | `f = 1, 2` | `x = -17.4`, `v = 12.16`, `r = -90` | Replaced on `f = 2` with matte-black double-door fridge. |
| Pantry west/south side | `f = 1, 2` | Sink at `(-21.08, 10.5, r: 90)`, purifier at `(-20.2, 10.11)` | Keep sink functional (for `Wash` dry-tap lore at night!). |
| Ladies washroom | `f = 0, 1, 2` | Stalls at `x ∈ {-17.95, -16.95}`, `v = 17.6`, `r = 180` | Commode at `v = 17.95`. Basins at `(-19.23, 16.4, r: 90)`, mirror at `(-19.49, 16.4)`. |
| Gents washroom | `f = 0, 1, 2` | Stalls at `x ∈ {-15.65, -14.2, -12.75}`, `v = 19.2`, `r = 180` | Commode at `v = 19.6`, cistern top at **`dy = 0.79 m`** above floor (`toilet` box top is `y = 0.76 + 0.03 = 0.79`). Basins at `(-12.37, 17.4, r: -90)`, mirror at `(-12.11, 17.4)`. |
| Ground floor indoor offset | `f = 0` | `Own.place.ground(x, v, .6) === 0.45` | **Always** compute world `y = Own.place.ground(x, v, .6) + dy` on `f === 0` so nothing clips inside desks/commodes. |

---

## 3. Phase 1 — Top-Floor (`f === 2`) Posh Executive Pantry & Curtain

**Files:** `simulator/models.js`, `simulator/campus.js`, `simulator/main.js`

1. **Always-open doorway + sheer white curtain (`posh_curtain`):**
   - On `f === 2`, door at `(-17, 11.1, r: 90)` is replaced by an open doorway frame (or door locked open at `open: true`, `fixed: true` so it can never shut).
   - Add a **sheer translucent white curtain** mesh hanging across the upper 88% of the doorway with subtle vertical pleats and a tie-back gap (walk-through, `solid: 0`).
   - Animate gentle horizontal breeze wave in `drawPoshDetails(r, t)` (skipped when `Haunt.calm`).
   - Subtle upscale door plate: `Executive Pantry` (or `Pantry` in dark charcoal & brass trim).
2. **Upscale interior finishes (NO stove, NO gas cylinder on `f === 2`):**
   - Replace `hob` and `gascylinder` with the two coffee stations (Phase 2).
   - Replace the 4 plain `slab` counters with dark charcoal/espresso marble-look counters (`c: '#26282c'` top, warm walnut wood base cabinets `c: '#5a3a24'`).
   - Add a clean off-white tile backsplash strip along the north wall (`v = 13.06`, `y = 0.86..1.55`), warm-toned ceiling light panels (`#ffe6be` glow instead of sterile white), small potted indoor fern on the counter corner, and brass towel/cup rail.
   - Replace the small maroon `fridge` at `(-17.4, 12.16, r: -90)` with a new **`black_fridge`** model: tall matte-black side-by-side double-door refrigerator (`0.88 × 1.82 × 0.64 m`) with brushed-steel vertical handles, subtle ice/water dispenser recess, and tiny digital temp readout (`4°C`).

---

## 4. Phase 2 — Dual Coffee Machines & 3D Perspective Coffee-Making Simulator

**Files:** `simulator/coffee.js` *(new)*, `simulator/models.js`, `simulator/campus.js`, `simulator/bag.js`, `simulator/main.js`, `simulator/talk.js`, `simulator/index.html`

> Keep **one core coffee drink** (no bloated recipe tree). The delight comes from **tactile 3D first-person craft** and **choosing your cup**.

### 4.1 Machine 1 — 1-Click Automatic Dispenser (`auto_coffee`)
- Placed on the **east side** of the north counter (`x ≈ -18.35, v = 12.76`, facing south `r = 180`).
- Sleek compact black/silver countertop box with glowing brew indicator and small spout.
- **1-click interaction (`Space` / `Tap` → `"Get coffee"`):**
  - Spawns a **red-and-black `"tea time"` paper cup** (matching the uploaded reference — crisp canvas decal texture on a tapered cylinder, crimson wrap, black oval medallion with italic `"tea time"` text, thin white rim).
  - Short `2.4 s` pour animation + WebAudio soft pump hum & trickle.
  - Player picks it up into `Bag` as `coffee` (`cupType: 'paper'`).
  - *Note:* Also optionally leave a quick tea label toggle on the same button (`Get coffee` / `Get tea`) if desired — see Owner Decisions §8.

### 4.2 Machine 2 — Commercial 2-Group Espresso Simulator (`espresso_pro` + `bean_grinder`)
- Placed on the **west/center side** of the north counter (`x ≈ -19.85, v = 12.74`, facing south `r = 180`), modeled directly from the uploaded labeled diagram:
  - **Brushed stainless steel chassis** with rounded top rails and **cup warmer rack** holding stacked white porcelain cups.
  - **Boiler body**, **dual group heads** (left & right), central **hot water wand**, vertical **water-level sight glass** (subtle amber/clear level bar), **pressure/temp dial** (live rotating needle!), **shot button clusters** (glowing tiny dots), **twin spout portafilters** (black ergonomic handle + chrome basket), recessed **grated stainless drip tray** with visible dark crema residue when used, and **dual angled steam wands** with black rubber grip sleeves & rotary steam knobs.
  - Companion **`bean_grinder`** right beside it (`x ≈ -20.65, v = 12.76`) with translucent bean hopper filled with dark cel-shaded beans, grind chute, and portafilter fork.

### 4.3 Three Cup Choices (before pulling a shot)
| Cup ID | Visual Model | Lid / Handle | Spill Resistance on Fall | Perk |
| --- | --- | --- | --- | --- |
| `espresso` | Small rounded white porcelain demitasse + tiny saucer | Open top, side ear handle | **Very easy to spill** (100% spill on stumble) | Instant punchy stamina/focus refill (`+40%` sprint, quick sip) |
| `mug` | Classic tall ceramic executive mug (`XIELIT` minimal band) | Open top, thick handle | **Easy to spill** (spills puddle & empties on stumble) | Steady warm stamina regen (`25 s`), looks classy on desk |
| `takeaway` | Tall paper cup with dark kraft sleeve & fitted black sip lid | **Lidded** | **Spill-resistant** (survives 1 stumble with only a tiny splash; 2nd fall pops lid & spills!) | Portable for campus walks / midnight chases |

### 4.4 First-Person Perspective Coffee-Making Flow
When clicking `"Use espresso machine"` (`Coffee.begin(station)`), the camera smoothly eases into a **close barista view** facing the counter (just like sitting at the PC, `Esc` / `Stand up` exits cleanly anytime, and **holding items uses first-person camera-relative perspective** just like `Bag.draw3d` holds the coffee mug!):

1. **Choose Cup (`1 / 2 / 3` or click/tap directly on the 3 cups lined on the warmer rack):**
   - Selected cup smoothly glides into the player's **perspective right hand** and sets onto the **grated drip tray** directly beneath the active group head.
2. **Grind Beans (Perspective Portafilter Hold):**
   - Player holds the chrome **portafilter** in first-person perspective (tilted handle pointing toward bottom-right of screen, basket facing up/forward so you actually see dark coffee grounds piling up in the basket!).
   - Hold `Space` / Click at the grinder chute → coarse mechanical whir + vibrating portafilter + rising mound of brown grounds inside the basket. Releasing in the sweet spot (`~85–100%`) gives a crisp subtle chime (`perfect dose`).
3. **Tamp & Lock In:**
   - One press/hold performs a satisfying perspective **tamp press** (grounds flatten smoothly).
   - Portafilter moves under the group head and **rotates clockwise `~45°`** with a firm metallic clunk to lock into the bayonet lugs.
4. **Pull Shot (Watch the Pressure Dial & Drip Tray):**
   - Press the **glowing shot button**.
   - **Pressure dial needle** sweeps up to `9 bar` (trembles slightly).
   - Twin thin espresso streams pour with dark cel-shaded crema ripples directly into the chosen cup on the **drip tray**. Subtle rising steam wisps (disabled if `Haunt.calm`).
   - Stop at the sweet-spot timer or auto-stop cleanly when full.
5. **Optional Steam Wand (Quick Froth):**
   - If using `mug` or `takeaway`, optionally tap the rotary **steam control** knob → high-pitched microfoam hiss + small milk pitcher swirls into a pale crema top inside the cup.
6. **Pick Up & Walk Away:**
   - Cup transitions seamlessly into `Bag` (`coffee`, storing `{cupType, fill: 1, hot: true, frothed}`), held in full 3D perspective in the right hand!
   - **Tuli errand bonus:** Bringing Tuli a hand-crafted `espresso`/`mug`/`takeaway` from the boss floor unlocks a funny bonus subtitle line (`"Wait… is that from the Director's floor? How did you get that?!"`).

### 4.5 Spill-on-Fall Physics (`Sprint.fall()` & `main.js`)
- Track `coffeeFill` (`0..1`) and `coffeeCup` (`'paper' | 'espresso' | 'mug' | 'takeaway'`).
- On `Sprint.fall()` while carrying a filled cup (`Bag.has('coffee') && coffeeFill > 0.1`):
  - If `cupType === 'takeaway'` and `!lidPopped`: set `lidPopped = true`, reduce `coffeeFill` by `0.25`, spawn a **small splash** puddle, subtitle: `"Whoa— lid barely saved it."` (or night line).
  - Otherwise (`paper`, `espresso`, `mug`, or `takeaway` with popped lid): **spill all liquid** (`coffeeFill = 0`), spawn a **dark coffee puddle** on the floor (in a capped `coffeeSpills[]` array, **max 8 puddles**, sequential oldest-first shrink & fade just like `bloodSpots` to save memory!), play a wet splash WebAudio sound, and show a subtle dry empty cup in hand (or subtitle: `"Ah, spilled all my coffee."`).
  - Players can throw/rinse the empty cup at any sink or trash bin, or refill it at either pantry machine.

---

## 5. Phase 3 — Openable Toilet Stall Doors (All Floors) + Clean vs. Dirty Contrast

**Files:** `simulator/models.js`, `simulator/campus.js`, `simulator/trap.js`, `simulator/wash.js`

### 5.1 Openable Stall Doors on Every Floor (`f = 0, 1, 2`)
- Currently `models.js:395` builds `stall` with a static door rotated only by creation-time `o.open`.
- **Upgrade `stall` into an interactive hinged door** matching how regular campus doors work:
  - Keep the side partitions, front pilasters, and floor clearances static.
  - Put the door panel inside `b.part('leaf', [-.33, 0, .73])` with a tiny interior bolt latch handle so `Own.place` / door-opening interaction opens and closes ANY stall door in Ladies & Gents on all floors (`f = 0, 1, 2`).
  - **Night compatibility:** Verify `Trap.hides` (`trap.js:55`) still recognizes `o.m === 'stall'` and automatically swings the leaf shut when the player hides inside (and slightly creaks it open when peeking).

### 5.2 Dirty Washrooms (`f = 0` & `f = 1`) vs. Spotless Executive Washroom (`f = 2`)
| Element | `f = 0` & `f = 1` (Public / Staff — Dirty) | `f = 2` (Boss Floor — Spotless) |
| --- | --- | --- |
| Floor tiles & puddles | Subtle low-poly brownish-grey grime patches, damp streaks near urinals & basins, faint shoe scuff marks | Crisp clean bright cream/ivory tiles, zero puddles |
| Lighting | Slightly dim cool-greenish fluorescent tint; occasional subtle flicker on `f = 0` (`!Haunt.calm`) | Bright warm recessed lighting, steady, clean |
| Mirrors (`wash.js`) | Existing foggy/aged green-tinted shader with blind edges & spots | **Executive crystal-clear mode** (when `q.f === 2`): lower blur radius (`0.0022`), neutral silver-blue tint, zero edge spots! |
| Basins & stalls | Slight rust/yellow tint on stall hinges, tiny dark drain rings, one stall door slightly ajar by default | Crisp white porcelain, brushed-steel accents, small potted fern on basin end, wall-mounted hand dryer |
| Details | Paper scrap / empty soap look (and `Xavlon` egg on `f = 0` Gents) | Neat folded hand-towel holder & wall diffuser |

*Keep dirty details tasteful, low-poly cel-shaded, and clearly readable in lighting — no photoreal textures.*

---

## 6. Phase 4 — Ground Floor Men's Toilet `Xavlon` Handwash Easter Egg

**Files:** `simulator/models.js`, `simulator/main.js`, `simulator/folk.js` *(or small helper in `wash.js`)*

- **Location:** Ground floor **Gents** washroom (`f === 0`), resting directly on top of one commode cistern (`v = 19.6`, `x ∈ {-15.65, -14.2, -12.75}`, world **`y = Own.place.ground(x, 19.6, .6) + 0.79`**).
- **Model (`xavlon_wash`):**
  - Compact rounded-shoulder white low-poly bottle (`0.095 × 0.21 × 0.055 m`) with curved grip indentations on the sides, bright orange ribbed collar + curved pump nozzle on top.
  - Crisp canvas decal label on front: sky-blue/cyan wave + stylized orange `+` cross + clean bold **`Xavlon`** wordmark + small `"HANDWASH"` subtitle (visually inspired by the uploaded reference without using the real trademark).
- **Sometimes there, sometimes not:**
  - On every visit / day roll (seeded per session load or time block), give it a **~50% chance to spawn**, picking one of the 3 Ground Floor Gents stalls randomly (most commonly stall 1 or 2).
- **Interactive micro-detail:**
  - Opening that stall door and looking at the bottle offers `Check bottle` / `Press pump`: plays a tiny *squish-pump* WebAudio sound and shows a dry deadpan subtitle (e.g. `"Handwash. On top of the commode. Sure."` / `"Still half full. Nobody asks why it’s here."`).

---

## 7. Phase 5 — Midnight Ghost Story & Horror Hooks (`02:50–04:00 AM`, `Haunt.on`)

All new spaces tie organically into the existing **XIELIT 03:03–04:00 AM** sacrifice lore without breaking current `Trap`, `Wash`, or `Endings` logic:

1. **The Billowing Pantry Curtain (`f === 2`):**
   - Even though every window on the top floor is shut and power is down, the white sheer curtain in the Executive Pantry **sways gently outward into the corridor** as if someone just walked through it two seconds ago.
   - Occasionally at night, a **faint silhouette stands behind the white curtain** when viewed from the far end of the hall; approaching it makes the curtain settle flat with nobody inside.
2. **The Espresso Machine & "Four Cups" Lore Callback:**
   - Remember `Talk.coffeeDark`: *"Four cups. They're always four."*
   - At midnight, **4 warm cups** (one empty, one still steaming gently) appear lined on the marble counter near the espresso machine even though the building is empty.
   - **Risk-Reward Noise Mechanic:** You *can* still use the coffee machine at night to restore sprint stamina during a chase — **but the bean grinder and steam wand are LOUD**, calling `Trap.hear(x, v, 2)` and drawing her straight toward the top floor! (The 1-click machine stays dead/unpowered or softer; the manual portafilter machine has residual boiler pressure.)
   - **Self-triggering scare:** Once per night, as you pass the Executive Pantry doorway, the **steam wand hisses by itself for 1.2 s** and the pressure dial spikes to max before dropping silently to zero.
   - **Eerie water-level glass:** During `Haunt.on`, the espresso machine's vertical water-level sight glass shifts from pale clear blue to a **dark muted crimson-brown** tint.
3. **All-Floor Stall Doors & Dirty vs. Clean Dread:**
   - On `f = 0` & `f = 1`, opening a closed dirty stall door can reveal **wet bare footprints** leading *inward* toward the wall (never back out) — callback to the Sweeper's dialogue (`"Every morning there are footprints... They only go in."`).
   - On `f = 2`, the **spotless washroom** feels eerily *too* clean compared to the rest of the building — heightening tension during the existing `Wash` sticky-key & **mirror-ghost** sequence (which stays **100% preserved**!).
   - With the **crystal-clear `f = 2` mirror**, the ghost appearing behind you is even sharper and more unsettling than on the foggy lower-floor mirrors!
4. **The `Xavlon` Handwash Anomaly (Night):**
   - If you noticed the `Xavlon` bottle missing on entry to Ground Floor Gents at night, turning around after closing a stall door or rinsing at the basin has a small chance of **spawning the bottle right on the commode cistern behind you** with its pump slightly pressed — pure quiet dread, no loud jump scare.
5. **Spilled Coffee at Night:**
   - Stumbling while carrying an open cup of coffee in the dark spills it with a loud splash (`Trap.hear` nearby) and leaves a dark puddle that looks uncomfortably similar to your nosebleed spots under a flickering flashlight.

---

## 8. Design Possibilities & Owner Decisions (Confirm Before Coding)

Pick your preferences (defaults are recommended so any agent can proceed if you say "go with recommended"):

1. **Automatic Machine Drinks (Machine 1):**
   - **A (Recommended):** Single `"Get coffee"` click gives the `"tea time"` paper cup (matches *"We don't need multiple coffee"*).
   - **B:** Two buttons side-by-side (`Get coffee` / `Get tea`), both using the `"tea time"` paper cup with slightly different liquid tint.
2. **Espresso Simulator Depth (Machine 2):**
   - **A (Recommended):** Full tactile 5-step flow (Pick cup → Hold-to-grind → Tamp & twist-lock portafilter → Watch pressure dial & pour → Optional steam wand) right at the 3D machine with perspective-held props.
   - **B:** Streamlined 3-step flow (Pick cup → Dose & lock → Pour).
3. **Top-Floor Washroom Mirror During `Haunt.on`:**
   - **A (Recommended):** Crystal-clear executive mirror on `f = 2` (sharper ghost reveal!) while `f = 0` & `f = 1` stay foggy/aged.
   - **B:** Spotless mirror by day, subtly fogs over at midnight.
4. **Spill Behavior for Lidded Takeaway Cup:**
   - **A (Recommended):** Survives 1 stumble (small splash + lid pops off), spills completely on 2nd stumble.
   - **B:** Never spills at all (strongest perk for choosing takeaway).
5. **`Xavlon` Handwash Spawn Logic:**
   - **A (Recommended):** ~50% chance on each visit/session load, rotating stalls randomly in Ground Floor Gents (`f = 0`).
   - **B:** Also toggles when you walk out of the washroom and come back in.

---

## 9. Implementation Checklist (For Next Session / Gemini Helium)

- [x] **Phase 1 — Top-Floor Posh Pantry (`f === 2`)**
  - [x] Add `posh_curtain` and `black_fridge` models in `simulator/models.js`
  - [x] Update `campus.js` (`f === 2` only): always-open doorway, curtain, marble slabs, backsplash, warm lighting, remove stove & gas cylinder, place `black_fridge`
  - [x] Animate subtle curtain sway in `main.js` (respect `Haunt.calm`)
- [x] **Phase 2 — Dual Coffee Machines & Espresso Simulator**
  - [x] Add `auto_coffee`, `espresso_pro`, `bean_grinder`, and cup models (`cup_paper_tt`, `cup_espresso`, `cup_mug`, `cup_takeaway`) in `simulator/models.js`
  - [x] Create `simulator/coffee.js` with Machine 1 (1-click `"tea time"` paper cup) & Machine 2 (perspective portafilter grind, tamp, twist-lock, live pressure dial, drip-tray pour, optional steam wand, cup choice)
  - [x] Upgrade `Bag` (`simulator/bag.js`) with `coffeeMeta: {cupType, fill, frothed, lidPopped}` & crisp canvas decal `"tea time"` texture + perspective models for all 4 cup types
  - [x] Add `coffeeSpills[]` (max 8, oldest-first decay matching `bloodSpots`) and spill-on-fall hook in `Sprint.fall()` (`simulator/main.js`)
  - [x] Add Tuli bonus line for boss-floor coffee in `simulator/talk.js`
- [x] **Phase 3 — Openable Stall Doors & Clean/Dirty Washrooms**
  - [x] Refactor `stall` in `simulator/models.js` to use interactive hinged `leaf` part across `f = 0, 1, 2`
  - [x] Verify night `Trap` stall hiding works smoothly with hinged `leaf`
  - [x] Add cel-shaded grime/puddle details & dim cool-green light on `f = 0, 1` vs. spotless warm lighting, plant & hand dryer on `f = 2`
  - [x] Upgrade `Wash.make()` / `Wash.draw()` (`simulator/wash.js`) with crisp clear mirror mode on `f === 2`
- [x] **Phase 4 — Ground Floor Gents `Xavlon` Handwash**
  - [x] Add `xavlon_wash` low-poly bottle + canvas decal label in `simulator/models.js`
  - [x] Spawn conditionally (~50%) on top of a Ground Floor Gents commode cistern (`y = ground + 0.79`) with interactive pump squish sound & subtitle
- [x] **Phase 5 — Midnight Ghost Story Hooks (`Haunt.on`)**
  - [x] Pantry curtain billowing outward + rare silhouette behind curtain
  - [x] 4 steaming cups lore prop, self-triggering steam wand hiss, crimson-brown water-level glass, loud grinder/steam noise attracting `Trap.hear`
  - [x] Wet bare footprints leading *inward* inside dirty stalls
  - [x] Night-time `Xavlon` bottle reposition anomaly in Ground Floor Gents
  - [x] Preserve `Wash` sticky-key & mirror-ghost choreography 100%
- [x] **Phase 6 — Cache-Bust & CLI Verification**
  - [x] Bump `?v=` versions in `simulator/index.html` and register `coffee.js`
  - [x] Run `node --check` on every modified JS file + Node assertion script (no browser tools)
