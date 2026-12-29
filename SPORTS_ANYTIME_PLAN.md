# Sports Anytime, Lunch Sessions & Transitional Wind-Down Plan

## Goal
Make campus badminton and volleyball feel natural throughout the day and playable anytime outside midnight haunt hours:
1. Add a **lunchtime** badminton session (`13:00–13:55`) alongside morning and evening sessions.
2. Replace sudden session end despawns with **gradual transitional wind-downs** — players leave solo and in small pairs before nominal end, while the **final 2 players** keep playing singles for a short threshold (e.g., `09:30` wind-down → final 2 until `09:50`).
3. Turn the locked Admin **Ground Floor Store** (`f === 0`, door at `(-17, 11.1)`) into an unlocked **Sports Room** matching the upper-floor Pantry layout (`f === 1, 2` remain `Pantry`).
4. Place interactive **badminton kit (racket & shuttle)** and **volleyball** at **3 Ground Floor locations ONLY** (never upper floors, never inside the Technical Officer room):
   - **Startup inner office** beside Technical Officer room (`f === 0`, desk & almirah)
   - **Admin Ground Floor Sports Room** (`f === 0`, north counter slab)
   - **Court sideline stash** (`f === 0`, beside the badminton & volleyball courts)
5. Allow **Play Anytime** outside scheduled hours (dry, power on, not `Haunt.on`): carrying gear (or picking up the court stash) calls nearby students/colleagues who walk over saying `"Oh, playing? Okay, let’s play!"`, play a full match, and stroll back off afterward.

## Intended Schedule & Thresholds
| Session | Start | Wind-down begins | Nominal end | Final 2 hard end | Clear/walk-off ends |
| --- | --- | --- | --- | --- | --- |
| Morning | `06:00` (`360`) | `09:30` (`570`) | `09:45` (`585`) | `09:50` (`590`) | `10:02` (`602`) |
| Lunch | `13:00` (`780`) | `13:35` (`815`) | `13:50` (`830`) | `13:55` (`835`) | `14:05` (`845`) |
| Evening | `16:45` (`1005`) | `21:30` (`1290`) | `21:45` (`1305`) | `21:50` (`1310`) | `22:02` (`1322`) |

*Colleagues join during Lunch and Evening (strictly departing `18:05–18:25`, gone before `18:30`).*

### Staggered Departure Waves (Badminton)
- **Wave 1 (`wind + 0.5m` to `+3m`):** `bs_sit` (alone), `bc1` (alone), `bs4` (alone)
- **Wave 2 (`wind + 6.5m`, paired):** `bs2` & `bs3` walk off side-by-side (`pairOff: -0.42 / +0.42`); doubles smoothly drops to singles
- **Wave 3 (`wind + 11m`):** `bc0` (during lunch/morning if present)
- **Final 2 Threshold (`hardEnd`):** `bs0` & `bs1` stay playing singles until `hardEnd` (`09:50` / `13:55` / `21:50`), then walk off together as a pair

### Staggered Departure Waves (Volleyball)
- `vs_wait` at `wind + 1m`
- `vs4` & `vs5` (paired) at `wind + 6m`
- `vs2` & `vs3` (paired) at `wind + 11m`
- Final pair `vs0` & `vs1` leave at `hardEnd`

## Checklist
- ~~[x] **Phase 1 — Lunch Session & Gradual Wind-Down**~~
  - ~~[x] Add `SESSIONS` (`morning`, `lunch`, `evening`), `sessionOf(m)`, updated `windowOf(m)` & `isWrapping(m)` in `badminton.js`~~
  - ~~[x] Assign staggered `leaveOff` and lateral `pairOff` in `rollSession()` and apply `pairOff` in `stepLeave()`~~
  - ~~[x] Drop doubles to singles when `m >= s.wind + 6` and let colleagues play during Lunch~~
  - ~~[x] Allow pickup matches (`pl.pickup === true`) to stay active outside scheduled windows in `badminton.js` and `volleyball.js`~~
- ~~[x] **Phase 2 — Sports Room & Ground Floor Gear Locations**~~
  - ~~[x] Unlock Admin Ground Floor door `(-17, 11.1)` (`f === 0`) and relabel plate to `'Sports Room'` (`f > 0` stays `'Pantry'`) in `campus.js`~~
  - ~~[x] Populate Ground Floor Sports Room mirroring upper-floor Pantry layout (`slab` counter, ceiling `panel`, `steelcupboard`, bench/box, décor props)~~
  - ~~[x] Add cel-shaded décor props (`shuttle_tube`, `cricket_bat`, `sport_cone`) in `models.js`~~
- ~~[x] **Phase 3 — Carryable Gear & Play-Anytime Walk-In**~~
  - ~~[x] Add `'racket'` and `'vball'` to `Bag` (`bag.js`: flags, `ITEMS`, `LABEL`, `list`, `take`, `drop`, `clear`, `is3d`, SVG icons, 3D hand visuals, `drawDropped`)~~
  - ~~[x] Add `GEAR_SPOTS` (Startup inner office beside Technical Officer room, Admin Ground Floor Sports Room, Court sideline stash) and `drawGear(r, w)` before distance cull in `badminton.js`~~
  - ~~[x] Add `Talk.sportPickup` lines in `talk.js`~~
  - ~~[x] Implement `pickupWalk` / `startPickup(w, sport)` / `stepPickupWalk(dt, w)` in `badminton.js` and `pickup` support in `volleyball.js` so players walk over saying `"Oh, playing? Okay, let’s play!"` and stroll off naturally afterward~~
- ~~[x] **Phase 4 — Cache-Bust & CLI Verification**~~
  - ~~[x] Bump `?v=` tags in `index.html`~~
  - ~~[x] Run `node --check` + Node assertions (no browser testing)~~
