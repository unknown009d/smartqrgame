# Performance & Graphics Settings — Master Plan

**Status:** Complete (CLI-Verified — Ready for Phone & No-GPU Playtest)  
**Last Updated:** 2026-12-29  
**Purpose:** Single source of truth for the minimal hand-inked `Pause → Settings` graphics menu and performance optimizations targeting phones and PCs without a dedicated GPU, while preserving the campus's stepped cel-shaded look.

---

## Audited Bottlenecks

1. **No real draw-distance cap (`far = 420 m`):** Camera far plane was 420 m, terrain (`earth`) and building floors (`storeys`) drew with no distance cutoff, and objects culled only by tiny angular ratio.
2. **Heavy `Ink` post-process + per-frame `generateMipmap`:** Even in `LIGHT` mode, `Ink.end()` rendered into an `RGBA16F` MRT, rebuilt mipmaps every frame, and ran a 16-tap painterly `dab` loop + 3-tap bloom + edge pass per pixel.
3. **Wide POV (`66°`, up to `72°–76°`):** Placed ~25–30% more geometry, glass, and NPCs inside the frustum every frame.
4. **High NPC draw-call count:** `Photos.figure` issued ~35–55 draw calls per person out to 95 m outdoors (doubled during phone camera preview).
5. **Phone camera double-render, dense grass & large shadows:** Phone preview ran the full scene + crowd + `Ink` pass a second time; grass generated up to 24,000 clumps (72,000 triangles); `LIGHT` shadows still used 2048×2048 and a 93 m bake radius.

---

## Minimal Settings Layout (`Pause → Settings`)

Styled with the exact torn-paper sheet, hand-inked headings, and dry-brush terracotta highlight from `pause.css`. Saved in `localStorage['sim-gfx']` (with automatic migration from legacy `localStorage['sim-light']` and `?light=0|1`).

| Setting | Options | Auto-default (Phone / no-GPU) | Auto-default (Desktop GPU) | Applies |
|---|---|---|---|---|
| **Graphics** | `Low` · `Medium` · `High` | `Low` | `High` | On reload (`Apply & reload` prompt) |
| **Draw distance** | `Short` (66 m) · `Medium` (130 m) · `Far` (260 m) | `Short` | `Far` | Live immediately |
| **View (POV)** | `Short` (54°) · `Normal` (60°) · `Wide` (66°) | `Short` | `Wide` | Live immediately |
| **Crowd** | `Story only` · `Low` · `Normal` | `Story only` | `Normal` | Live immediately |

---

## Checklist

- [x] ~~**P1. `Gfx` settings store & fast `Low`/`Medium` `Ink` shaders (`simulator/look.js`)** — `Gfx` store with auto-defaults, `sim-light` migration, `DIST_CFG`/`FOV_CFG` presets, `NO_DAB` & `NO_BLOOM` shader flags, and skipped `generateMipmap` on `Medium` / full `Ink` bypass on `Low`.~~
- [x] ~~**P2. Separate `#define INK_MRT` from `#define DRAWN`, mesh LOD & distance culling + horizon fog (`simulator/render.js`, `simulator/level.js`)** — Cel-shaded stepped lighting kept on `Low` with zero MRT overhead; `clipFar` smooth sky-haze blend; sorted cell culling on all tiers; scaled grass & shadow map sizes.~~
- [x] ~~**P3. Crowd control & NPC distance LOD (`simulator/photos.js`, `simulator/folk.js`, `simulator/badminton.js`)** — Skip microscopic sub-parts (eyes, badges, glasses, buttons, hair puffs) past 10 m (`Low`) / 14 m (`Medium`/`High`); respect `Story only` / `Low` / `Normal` crowd modes and `npc` distance caps while keeping named/story NPCs and active matches intact.~~
- [x] ~~**P4. Wire `Gfx` into camera, phone lens & adaptive DPR (`simulator/main.js`)** — Dynamic `far`, `fov`, `dprCap`, `crowd`, phone camera `noInk` + `maxDist` + frame throttling on `Low`, and `window.sim.Gfx` exposure.~~
- [x] ~~**P5. Hand-inked `Pause → Settings` UI & cache-bust tags (`simulator/pause.js`, `simulator/pause.css`, `simulator/index.html`)** — Replace `Lite graphics` button with native torn-paper `Settings` screen, 4 brushed-highlight option rows, keyboard `ArrowLeft`/`ArrowRight` navigation, reload banner only when `Graphics` tier changes, and bumped `?v=` tags.~~
