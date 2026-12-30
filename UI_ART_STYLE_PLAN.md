# Ink & Paint UI Art Style Plan

Drafted 2026-12-30. **Status:** Mobile Home, SmartQrNav (Camera OFF/ON + Orb), and Lyme Phone Back **confirmed in preview.** Desktop & all 6 phone apps previewed in `desktop_and_apps_preview.html` (awaiting sign-off). **No simulator code edited yet.** Implement carefully phase by phase while preserving every existing layout, color role, and interaction.

> **Relationship to other docs:** Works alongside [`UI_POLISH_PLAN.md`](UI_POLISH_PLAN.md) (which handles layout alignment bugs like the `.desk button` padding leak, browser chrome, and offline Dino). This document covers **strictly the visual ink-and-paint art-style layer** matching `simulator/bio.js` and the cel-shaded campus renderer.

---

## Core Design Principles (Owner Rules — Do NOT Violate)

1. **Zero layout redesign:** Keep every existing screen's layout, button positions, app list, colors/mood, and icons identical. Apply the ink-and-paint finish *on top* of the normal UI.
2. **NEVER distort text or icons with SVG displacement:** Apply `filter: url(#bio-ink)` strictly to an isolated `::before` pseudo-element background layer (`position: relative; isolation: isolate;`, `::before { position: absolute; inset: 0; border-radius: inherit; z-index: -1; }`). Text, inputs, labels, and Lucide SVGs must stay razor-sharp sans-serif (never let `SOS` warp into looking serif!).
3. **ZERO hard offset drop shadows anywhere:** Do NOT use comic-style diagonal offset shadows (`2px 2.5px 0 #191410` or `text-shadow: 2px 3px 0 ...`) on buttons, clock, labels, bubbles, tiles, or phone body. Use flat crisp espresso-ink contours (`box-shadow: 0 0 0 1.8px #1f1915`) and uniform centered text ink outlines (`paint-order: stroke fill; -webkit-text-stroke: ...`).
4. **NO glassmorphism / glossy white highlight bars:** Do NOT add shiny white top-edge pills (`::after` gloss strips), frosted-glass shine, or photoreal lens flare on tiles or phone buttons. Keep fills flat, matte, and gouache-painted.
5. **NO stray/awkward border clutter:**
   - Do NOT put boxes or borders around SmartQrNav's top-right `Camera` and `Detection` text toggles.
   - Do NOT draw sharp 90° rectangular borders over rounded phone corners (use rounded-rect ink paths matching the screen radius).
   - Do NOT put triangular corner cross-hatching over status bars or stray viewfinder brackets over the SmartQrNav feed.
   - Do NOT hardcode divider line coordinates on chats — use direct CSS `border-bottom` / `border-top` on `.head` / footer bars.
6. **Keep `punit.click` excluded:** The hidden `punit.click` Easter egg (`simulator/web.js`) must remain a stark bright-white, broken rainbow parody — scope all ink-and-paint overrides to exclude `[data-site=punit]` (or `.punit-raw`).
8. **Dark mode by default + Light mode toggle (wallpaper included):** Both **Phone** and **PC Desktop** must support `Dark` (default!) and `Light` themes via a single attribute/class (e.g. `data-ui-theme="dark"` default, toggleable to `"light"`). **Switching theme must repaint both the Phone Home wallpaper and the PC Desktop wallpaper** (matte painted dark night/dusk vs warm matte morning parchment/sky). Respect Pintu's character quirk — Pintu stays a light-mode user in his Xocial/code notes.
9. **NO emojis anywhere in UI — Lucide SVG icons only:** Replace any emoji or raw Unicode glyph (`🔍`, `‹`, `⏻`, `♡`, `☎`, `➤`, etc.) with crisp inline Lucide `<svg>` icons. Every back button on every app/page uses the uniform matte ink-rimmed rounded button (`.back-btn` with `chevronLeft` SVG), never a bare `‹` character. Phone notifications (`#ping`) display the real originating app's ink-rimmed icon tile (never a stray purple SmartQrNav dot for a Xhatsapp message).
10. **Other web pages (`Gitea`, `Xikipedia`, `Evening Lamp`):** Yes, they all receive the matte ink-and-paint surface tokens too (`Gitea` keeps its dark charcoal `#181a1f` repo aesthetic with ink-rimmed cards & Lucide icons; `Xikipedia` keeps Georgia serif headings with matte paper/ink dividers & infobox; `punit.click` stays strictly excluded as the bright-white broken rainbow parody).

---

## Visual Tokens (Matched to `bio.js`)

| Token | Value | Notes |
| --- | --- | --- |
| UI / Phone / Desktop font | `"Rubik", "Segoe UI", system-ui, sans-serif` | Warm slightly rounded humanist sans (replaced `Hind` / `Trebuchet MS` fallback) |
| Display / brand font | `"Bricolage Grotesque", "Rubik", "Segoe UI", sans-serif` | Clock (`14:22`), `Xoogle`, `Weather` temp, `Lyme` wordmark |
| Editorial font | `Georgia, serif` | `Xikipedia` & *The Evening Lamp* (keep unchanged) |
| Monospace font | `"JetBrains Mono", Consolas, "Courier New", monospace` | `Droid Studio`, `Terminal`, `Gitea` file paths & commits |
| Ink contour | `#1f1915` (or `#191410` for bezel rims) | Warm espresso-brown ink, never harsh `#000` |
| Warm cream text | `#f6efe2` | On dark bars, sky wallpaper, and overlays |
| Paper text | `#211b16` | Inside light apps, chat bubbles, notes, pages |
| Paper surface | `#fbf6ec` (incoming bubble / card) / `#ebe2d2` (bar) | Replaces stark digital `#fff` / `#f4f1ec` |
| Outgoing chat bubble | `#c8dbb9` | Muted cel sage-green (replaces `#d5f2cf`) |
| Header green (Xhatsapp) | `#295c46` | Muted matte green (replaces `#1f6b4a`) |
| Matte tint filter | `saturate(0.78) sepia(0.11) contrast(0.96)` | Subtle warmth on painted backdrops only |
| Paper/watercolor wash | Dual SVG `feTurbulence` data-URI overlay (`mix-blend-mode: multiply`) | Subtle grain; keep `pointer-events: none` |

### Shared SVG Filter (`#bio-ink`)

Mount **once** inside `simulator/index.html` (`<svg width="0" height="0" style="position:absolute" aria-hidden="true">`):

```html
<defs>
  <filter id="bio-ink" x="-25%" y="-25%" width="150%" height="150%">
    <feTurbulence type="fractalNoise" baseFrequency="0.032 0.042" numOctaves="2" seed="11" result="n"/>
    <feDisplacementMap in="SourceGraphic" in2="n" scale="1.05" xChannelSelector="R" yChannelSelector="G"/>
  </filter>
</defs>
```

> **Why `-25%` / `150%` and `baseFrequency="0.032 0.042"` `scale="1.05"`:**
> - Tighter bounds (`-6%`/`112%`) clip the outer `box-shadow: 0 0 0 2px #1f1915` ring flat on small `40–44px` buttons.
> - Higher frequency (`0.06`+) creates tiny pinched notches on horizontal edges of chat bubbles.
> - `0.032 0.042` at `scale="1.05"` gives smooth, gentle hand-drawn wobble with zero notches.

### Safe Background-Only Ink Pattern

```css
.ink-shape { position: relative; isolation: isolate; }
.ink-shape::before {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  z-index: -1;
  pointer-events: none;
  filter: url(#bio-ink);
  box-shadow: 0 0 0 1.8px #1f1915;
}
```

> **Implementation gotcha:** Before adding `::before` to any existing simulator selector (e.g. `#sos` already uses `#sos::after` for its hold ring, `#apps` uses `#apps::before` for the status strip, `#screen` uses `#screen::before` for stains and `::after` for power-off overlay), **check for `::before`/`::after` collisions** and wrap a backdrop `<span>` or use whichever slot is free.

### Typography Treatment

- **Floating over wallpaper / camera feed** (`#clock`, `#date`, `#icons .app`, `#open`, `#toggles button`, `#status`):
  - `font-family: "Rubik", "Segoe UI", system-ui, sans-serif;` (`"Bricolage Grotesque"` for `#clock`)
  - `font-weight: 600` (`700` for `#clock`, with `font-variant-numeric: tabular-nums`)
  - `color: #f6efe2;`
  - `paint-order: stroke fill;`
  - `-webkit-text-stroke: 3.4px #1f1915;` on `#clock` (`~52–64px`), `2px rgba(31,25,21,0.92)` on medium labels, `1.6px rgba(31,25,21,0.9)` on small status text.
  - `text-shadow: none;` (zero diagonal shadow).
- **Inside buttons with solid dark fill** (`#sos`): un-stroked crisp `#f09a8b` / `#ff8a7a` sans-serif (`font-weight: 700`, `letter-spacing: 0.06em`).
- **Inside paper surfaces** (Xhatsapp bubbles, menus, pages, inputs): crisp `#211b16` ink, `text-shadow: none; -webkit-text-stroke: 0;`.

---

## Component-by-Component Implementation Plan

### Phase 1 — Shared Filter, Paper Wash & Phone Chassis (`simulator/index.html`, `simulator/pc.css`)

- [ ] Add hidden `<svg>` containing `#bio-ink` once in `simulator/index.html`.
- [ ] Add matte watercolor + paper grain utility (`.paint-wash`) using dual SVG `feTurbulence` data-URI layers with `mix-blend-mode: multiply; pointer-events: none`.
- [ ] Restyle `#phone` bezel to matte espresso-charcoal (`#231e19`, `box-shadow: 0 0 0 2.5px #191410, 0 18px 40px #0b1f2666`), `#nav-pill` to warm cream `#f2eadb` with `0 0 0 1px #1f1915`.
- [ ] Add a clean rounded-rect hand-inked inner rim `<canvas>` (following `.sim-screen` / `#screen` corner radius `11% / 5.2%` via `inkRoundedRect`) above the screen backdrop — **no sharp corners, no corner cross-hatching**.
- [ ] Keep **Camera / Detection** toggles (`#toggles button`) **completely borderless** with crisp `paint-order: stroke fill` `#f6efe2` text.
- [ ] Keep `#sos` circle inked via a dedicated background layer so `#sos::after` (the 2 s hold-to-call progress ring) stays intact and the inner icon/label stays crisp.
- [ ] Keep `#words` guidance text card subtly inked (`rgba(26,22,18,0.68)` + `0 0 0 1.8px #1f1915` on `::before`).

### Phase 2 — Phone Home Screen (`simulator/index.html`, `simulator/pc.js`, `simulator/pc.css`)

- [ ] Replace `#home`'s smooth CSS gradient with a deterministic hand-painted **gouache dusk wallpaper `<canvas>`** keeping the exact purple → mauve → rose → warm peach mood (`#2c2754 → #5c447e → #a96776 → #cfa078`):
  - Layered horizontal gouache brush-dabs (deterministic seeded PRNG so it never flickers).
  - Soft low-opacity cloud bands with faint bottom ink rim.
  - Warm lower-horizon radial glow behind the SmartQrNav button.
  - Faint distant hill silhouettes along the very bottom.
  - Subtle `Bio.paintPatina()`-style radial vignette and gentle diagonal warm light sheen.
- [ ] Render the **6 real app tiles** (`Xoogle`, `Xoutube`, `Xocial`, `Xhatsapp`, `Phone`, `Weather`) with flat matte muted gouache fills:
  - `Xoogle`: `#f2eadd` / icon `#2c5e9c`
  - `Xoutube`: `#a93c33` / icon `#f6efe2`
  - `Xocial`: `#33577f` / icon `#f6efe2`
  - `Xhatsapp`: `#35825b` / icon `#f6efe2`
  - `Phone`: `#47824e` / icon `#f6efe2`
  - `Weather`: `linear-gradient(155deg,#437ba6,#78a9bd)` / icon `#f6efe2`
- [ ] Apply wobbly `#1f1915` contour strictly on each tile's `::before` layer — **no white gloss bar (`::after`), no offset drop shadow, no warped SVG icon**.
- [ ] Restyle `#open` (SmartQrNav dock circle): flat matte `#171720` inked `::before` circle, subtle `1.4px` faint inner ring (`rgba(226,216,202,0.18)`), warm muted logo gradient (`#ede6d9 → #a89bd8 → #6e63b8`).
- [ ] Apply `"Rubik"` + `"Bricolage Grotesque"` (`#clock`) + `paint-order: stroke fill` typography to `#clock`, `#date`, `#icons .app`, `#open`, and `#status`.

### Phase 3 — SmartQrNav 420-Particle Orb (`simulator/phone.js`)

Keep the **exact existing single Fibonacci sphere** geometry, distance, FOV, and movement math from `Aura` — **do NOT** replace it with a core+shell+ring approximation or add an ink orbit ring around it.

- [ ] **No-camera backdrop (`main.js` `drawPhone()`):** Replace stark `#060814` with matte subtle dark vignette (`radial-gradient(ellipse at 50% 44%, #181a24 0%, #101219 56%, #0b0c12 100%)`) when `camK === 0` (leaving `#screen` readable in horror/dark scenes).
- [ ] **Orb pigment & stroke (`Aura.draw()`):**
  - Keep exact `DEEP [59, 91, 255]` → `PALE [191, 244, 255]` blended 50% with active `this.tone`, exact `R0 = 0.234`, `D = 1.75`, `fov = 58°`, exact `0.35 rad/s` rotation.
  - Switch dot pigment to slightly warmed matte values (`round(base * 0.86 + [26, 23, 19][j])`).
  - Use a softer non-additive radial glow halo (`0.22 → 0.08 → 0`).
  - Sort particles **back-to-front** by depth `pz` (in `rest`/sphere state) and draw a subtle thin `#1b1612` rim (`rc + 0.75`, `al * 0.55`) only behind larger foreground dots (`rc > 1.6 && depthK > 0.45`) so overlapping dots read cleanly like cel-painted spheres.
  - **Performance check:** Test frame rate with `420` sorted particles + `destination-out` speck grain; skip sorting/rims on `LIGHT` mobile mode or far dust particles if frame time spikes.
- [ ] Keep `lead` / path-guiding mode behavior intact (wisps, floor dust, obstacle sliding, `covered()` occlusion, `BLOOD` horror tint).

### Phase 4 — Phone Apps (`simulator/pc.css`)

All 6 real phone apps (`Xoogle`, `Xoutube`, `Xocial`, `Xhatsapp`, `Phone`, `Weather`) must follow the same ink-and-paint tokens and **adapt cleanly between Dark (default) and Light modes**:

- [ ] **Xoogle:** Matte dark `#1c1e22` (light: `#fbf6ec`), crisp search pill with `#bio-ink` `::before` contour, muted brand wordmark, warm chip pills.
- [ ] **Xoutube:** Matte dark `#1a191c` (light: `#fbf6ec`), muted brick-red `#a93c33` header, ink-rimmed video card thumbnails with duration badges, readable comments.
- [ ] **Xocial:** Matte dark `#1c1f24` (light: `#f5efe2`), muted royal-blue `#2c4e7c` header, ink-rimmed feed cards (`::before`), warm avatar rings, flat Like/Comment bar.
- [ ] **Xhatsapp (phone & desktop `.w-chats`):**
  - Header `#295c46` with crisp `border-bottom: 2px solid #1f1915`, footer dark `#211e1b` (light: `#ebe2d2`) with `border-top: 2px solid #1f1915`.
  - Log background dark matte `#191b1a` (light: `#e7decb`) + subtle `.paint-wash`.
  - Incoming bubbles dark `#282a27` / light `#fbf6ec`; outgoing bubbles dark `#274336` / light `#c8dbb9`; `::before` with `#bio-ink` + `0 0 0 1.8px #1f1915`, zero offset shadow.
  - Input pill, send button (`#295c46`), avatar ring: `::before` inked contours, crisp icons/text.
- [ ] **Phone (Calls / Dialer):** Matte charcoal `#181b1e` (light: `#f5efe2`) keypad & call log, matte `#2d464f` header, ink-rimmed call button (`#47824e` / `#a93c33`).
- [ ] **Weather:** Matte gouache sky gradient synced to current `Weather` condition (darker matte wash in Dark mode, lighter warm haze in Light mode), ink-rimmed condition cards.
- [ ] **Strictly exclude** `punit.click` (`.web[data-site=punit]`) so it stays a broken rainbow parody.
- [ ] **Notification ping (`#ping`):** Matte dark `#1d1915e6` (light: `#fbf6ecee`) with `#1f1915` rim.

### Phase 5 — Real Lyme Phone Back (`simulator/inspect.js`, `simulator/inspect.css`)

Preserve **100%** of the real `Lyme` phone back geometry and Easter eggs (vertical triple-camera island `left: 7%; top: 3.6%; width: 26%; height: 31%`, flash outside at `left: 122%; top: 9%`, bitten-lime 8-segment logo, `Lyme`, `Designed by Druba · Assembled in Nowhere`, `Model L-0303 EMC 2812 XCC ID: LYM-XIELIT-04 3.13GHz`, `S/N: MAAA0-NGIN-00 DO NOT FORGET CHARGER 04:00`, regulatory icon row `XC` / wheelie bin / `CE` / `0303` / `!`, crack progression `data-hurt="1..4"`, torch LED glow).

- [ ] Replace glossy `#4b4660 → #38344a → #28253a` backplate with matte plum-charcoal gradient (`#444052 → #333040 → #262330`), diagonal two-tone cel shade band (`rgba(244,235,218,0.065)`), deterministic matte gouache brush dabs (`#4e485c` / `#24202d`), `Bio.paintPatina()` radial vignette, and hand-inked bezel rim (`inkRoundedRect`, `#191410`).
- [ ] Render etched logo, wordmark, fine print, and icons in warm cream `#efe5d2` at low etched opacity (`0.25–0.34`).
- [ ] Restyle `.cams` camera island: matte `#2a2633`, gunmetal outer frame `#625c6e`, outer wobbly ink rim (`ix - 2.2, iy - 2.2` so it wraps *outside* the gunmetal ring without overlapping!).
- [ ] Restyle the 3 lenses as flat matte cel-shaded slate-indigo discs (`#1f2b3d`, pupil `#0e131b`) with painted diagonal cream highlight slashes (`rgba(240,231,214,0.44)`) + dot instead of radial glass gradients; matte cream-amber LED flash (`#d4be86` / `#ede0ba`, `#191410` rim). Keep `.torch .cams u` bright warm beam glow active when torch is on.
- [ ] Restyle side keys (`.key i:nth-child(5)`) matte `#5b5563` with `#191410` rim (zero gloss gradient).
- [ ] Preserve `hurt >= 2..4` cracked lens & crack-run overlay logic.

### Phase 6 — PC Desktop UI & Theme Switching (`simulator/desktop.css`, `simulator/desktop.js`)

*Coordinate with [`UI_POLISH_PLAN.md`](UI_POLISH_PLAN.md) Phase U1 (fix `.desk button` global padding leak first!).*

- [ ] **Default Dark theme + Light toggle:** Add a theme toggle inside Desktop Quick Settings / tray (and Phone Settings/status toggle if desired), defaulting to **Dark**. Store choice in `localStorage` (`uiTheme`).
- [ ] **Theme-reactive painted wallpapers:** Repaint both the **PC Desktop wallpaper canvas** and **Phone Home wallpaper canvas** when toggling theme:
  - **Dark mode (default):** Deep matte slate-indigo & plum dusk hills/trees gouache wash (`#1b1d28 → #292a3d → #3e3347`) with warm faint horizon haze.
  - **Light mode:** Warm matte parchment-sage morning wash (`#9bb3b6 → #cfc7b2 → #e4d6ba`) with soft ink-rimmed distant hills.
- [ ] Window frames (`.window`): dark matte `#1d1e22` interior + `#252429` titlebar (light: `#fbf6ec` + `#e5ddcc`), `border-bottom: 2px solid #151210` / `#1f1915`, `box-shadow: 0 0 0 2px #151210` (no harsh offset drop shadow; soft ambient elevation only on `.window.top`).
- [ ] Taskbar (`.desk .task`): dark matte `#1a191df2` (light: `#ede5d6f0`), `border-top: 2px solid #151210` / `#1f1915`, centered icons, warm `#2e8c68` / `#c25530` active pill underline.
- [ ] Flyouts (`.fly`, Start menu `.begin_`, `.quick`, `.days`, `.toast`): matching dark/light matte surface, `box-shadow: 0 0 0 2px #151210` / `#1f1915`, subtle `.paint-wash`. Preserve all real Quick Settings controls (Wi-Fi networks list, `Night light` toggle, `Brightness` `<input type="range" min="5" max="100">`, `Battery` row) alongside the new `Theme: Dark / Light` toggle. Preserve real `.toast` design (app tile + bold sender + message + `×` close button).
- [ ] Desktop icons & app tiles: matte muted pigments with `#1f1915` contour rings (`::before` safe, no gloss strips) and `paint-order: stroke fill` cream labels.
- [ ] `Stand up` button (`#pc .up`): matte parchment/charcoal with `2px solid #1f1915` ink contour.

---

## Performance & Verification Checklist

- [ ] Check every selector for existing `::before` / `::after` before adding `#bio-ink` layers (`#sos::after`, `#apps::before`, `#screen::before`, `#screen::after`, `#phone::after`).
- [ ] Limit SVG `#bio-ink` filter usage on large scrolling areas (apply to window chrome, bubbles, tiles, cards — NOT huge scrolling containers).
- [ ] Test **touch/mobile performance** (`LIGHT` mode fallback: keep flat `#1f1915` borders + matte colors even if SVG `feDisplacementMap` is skipped on slow devices).
- [ ] Verify **`punit.click`**, **Gitea**, **Terminal**, **Code Studio**, **SOS hold ring**, **blood stains**, **cracked glass / cracked camera lenses**, **phone torch glow**, and **Xoutube landscape fullscreen** are unaffected.
- [ ] Bump `?v=` cache-bust tags in `simulator/index.html` (and `simulator/editor.html` if any shared file changes).
- [ ] Visual check in browser across: Phone Home, SmartQrNav (Camera OFF + ON + all 5 orb states), Xhatsapp, Phone Back (normal + hurt + torch), Desktop + Browser + `punit.click`.

---

## Reference Preview Artifacts

- `ui_style_preview.html` — Confirmed mobile preview (**SmartQrNav + Orb** Camera OFF/ON + 5 states, **Phone Home**, **Xhatsapp**, and **Real Lyme Phone Back**).
- `desktop_and_apps_preview.html` — **PC Desktop** + **all 6 phone apps one by one** with live **Dark (default) / Light** theme toggle and theme-reactive painted wallpapers.

*(Both live in the Antigravity conversation brain directory, not in git. All exact tokens, math, SVG filter params, and colors are captured inline in this markdown file so any model can implement them directly from the repository alone.)*
