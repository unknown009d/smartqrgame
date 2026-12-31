# UI Polish, Daily News Portal, Offline Dino & Video Feed Plan

Drafted 2026-12-29. **Status:** Planning only — no UI code edited yet. Implement phase by phase after the invisible-character fix in [`CHARACTERS_AND_MYSTIC_PLAN.md`](CHARACTERS_AND_MYSTIC_PLAN.md).

## Root Causes Found (Screenshot & Code Audit)

1. **Off-center taskbar icon & active underline bar:** `simulator/index.html` sets a global `button { min-height: 44px; padding: 6px 12px }`. `simulator/desktop.css` resets `background` and `border` inside `.desk button`, but **not** `padding` or `min-height`. Inside `42×42px` taskbar buttons, `12px` left padding shifts the `28px` `.tile` icon right while `::after` (`left: 50%`) stays centered—making the active bar look offset to the left.
2. **Global button padding leak across PC chrome:** The same leak skews browser toolbar buttons (`<`, `Home`), Start button, and window titlebar controls (`—`, `□`, `×`).
3. **Desktop icon overlap:** The default browser window opens over column 2 of desktop icons (`Xhatsapp`, `Photos`, `Terminal`), clipping their labels.
4. **Empty `Xoogle` start page:** Opening the browser shows ~65% blank white space with an empty address bar and four pills, hiding the campus web (*The Evening Lamp*, *Xikipedia*, *Canteen Review*, *Cricket Guide*, *Pintu's Portfolio*, *Gitea*, *Xoutube*, *Xocial*).

---

## Phase U1 — Fix Alignment Bugs & Xindows Desktop Polish

*Files: `simulator/desktop.css`, `simulator/desktop.js`, `simulator/pc.css`*

- [ ] **U1.1 Zero global button leak inside `.desk`:** Set `padding: 0; min-height: 0` on `.desk button`, restoring explicit padding only on text buttons (menus, dialog actions, pills). Every taskbar icon, active underline indicator, Start icon, window control, and toolbar button aligns dead-center.
- [ ] **U1.2 Frosted taskbar & tray polish:** Add subtle frosted glass taskbar (`backdrop-filter`), refined active-window pill, subtle depth/highlight on app tiles, crisp hover states, and a compact **live weather + clock** widget synced to `Weather` and `Sky.date()`.
- [ ] **U1.3 Clean window chrome:** Refine window titlebar height, subtle borders/elevation, and crisp close-button hover tint.
- [ ] **U1.4 Tidy desktop icons & window spawn:** Use clean single-column or wider-spaced icons with frosted hover/selection frames and no truncated labels (`Xhatsa…`, `Termin…`). Offset default browser spawn slightly right so desktop icons aren't sliced in half.
- [ ] **U1.5 Restyle `Stand up` button (`#pc .up`):** Match the simulator's warm paper/ink aesthetic with a subtle `Esc` hint instead of a stark floating white pill.

---

## Phase U2 — Browser Chrome & "XIELIT Daily" Start Portal

*Files: `simulator/web.js`, `simulator/pc.css`*

- [ ] **U2.1 Complete browser chrome:**
  - Compact **tab strip** showing active site icon, page title, and a `+` New Tab button returning to the Start Portal.
  - **Back, Forward, Reload, Home** buttons and an address bar with placeholder (`Search Xoogle or enter address`) and site/lock icon.
  - 1-click **Bookmarks bar**: `Daily News`, `Gitea`, `Xoutube`, `Xocial`, `Xikipedia`, `Campus`.
- [ ] **U2.2 Replace blank `Xoogle` home with Daily Update Start Portal:**
  - **Compact search hero:** Sleek `Xoogle` brand + elevated search bar with **live instant dropdown suggestions** matching articles, videos, wiki pages, Gitea, and campus guides.
  - **Live campus pill:** Current `Sky.date()` date/time and `Weather` badge for XIELIT Agartala.
  - **Quick-Dial speed row:** Visual tiles for `git.xielitagt.in`, `Xoutube`, `Xocial`, `The Evening Lamp`, `Xikipedia`, `Canteen Review`, `Badminton Guide`, `Volleyball Guide`.
  - **Daily Update News Feed (*XIELIT Daily · The Evening Lamp*):** 2–3 column editorial card grid with category pills (`CAMPUS`, `AGARTALA`, `TECH`, `SPORTS`, `ARCHIVE`), real in-game `Desk.photo(...)` thumbnails, headline, and short preview, plus category filter tabs (`Top Stories`, `Campus`, `Guides & Tech`, `Local`).
  - **Presentation-mode safety:** Daylight/presentation mode leads with everyday campus stories (biometric scanner, bus, canteen, Dipu's sports guides, Pintu's cricket guide, SmartQrNav repo). Once `Folk.awake` is true (or in late evening), subtly weave in eerie *Evening Lamp* headlines and archive pieces.
  - **Trending strip:** Compact row pulling recent `Xoutube` and `Xocial` cards so the campus web feels connected.
  - **Responsive phone layout:** Collapses cleanly into a 1-column scrollable feed inside the phone browser (`.web.small`).

---

## Phase U3 — Smarter Search Results, Editorial Pages & App Polish

*Files: `simulator/web.js`, `simulator/pc.css`, `simulator/desktop.css`*

- [ ] **U3.1 Smarter `Xoogle` search results:** Filter tabs (`All`, `News`, `Videos`, `Wiki`, `Campus`), colored source-type badges (`News`, `Video`, `Wiki`, `Gitea`, `Xocial`), mini thumbnails on hits, and forgiving fuzzy/keyword matching (e.g. `canteen`, `dipu`, `pintu`, `repo`, `lift`, `bus`, `hradhe`).
- [ ] **U3.2 *The Evening Lamp* redesign:** Authentic newspaper masthead (issue date synced to `Sky.date()`, `AGARTALA EDITION`, category tag), framed lead photo with caption, card-styled reader comments with colored initial avatars, and thumbnail cards for *More from The Evening Lamp*.
- [ ] **U3.3 `Xikipedia` & campus mini-sites:** Right-hand **Xikipedia infobox** (photo + quick facts) with subtle section rules and related-article pills. Give `Canteen Review`, `Cricket Guide`, `Pintu's Portfolio`, and `SmartQrNav` distinct visual identities instead of identical plain white `<p>` dumps.
- [ ] **U3.4 PC apps consistency pass:** Harmonize spacing, hover states, active tabs/sidebar contrast, and duration/view pills across `Explorer`, `Notepad`, `Photos`, `Xoutube`, and `Xocial` (keep Gitea's existing dark UI intact).

---

## Phase U4 — Campus Internet Outage & Offline Dino Mini-Game

*Files: `simulator/web.js`, `simulator/pc.css`, `simulator/desktop.js`*

- [ ] **U4.1 Random 35% work-hour outage:** During working hours (`09:30–18:00`), roll a **35% chance** per work window / browser session that campus internet is temporarily down. Show an offline browser page and update the taskbar Wi-Fi icon to reflect the dropped connection. Provide a **Retry** button and automatic recovery after a short cooldown.
- [x] (2026-12-31, `net.js`; the Wi-Fi menu switches the network off and on) **U4.2 Playable Offline Dino Runner:** Built directly into the browser offline page (canvas runner in one colour and in pixels, like the real one; the owner's wish, not the ink look).
  - Controls: `Space` / `ArrowUp` / tap to jump, `ArrowDown` to duck.
  - Tracks live score and persists high score in `localStorage`.
  - Cleanly pauses/resets when the user leaves the browser, stands up from the desk, or reconnects.

---

## Phase U5 — Expanded Campus Xoutube & Cross-Posted Xocial Videos

*Files: `simulator/web.js`, `simulator/pc.js`, `simulator/xocial.js`*

- [ ] **U5.1 Everyday campus video variety:** Add random student campus videos (campus vlogging walks, casual singing clips, court/corridor moments) drawn using live 3D `Desk.shoot` frames.
- [ ] **U5.2 Cross-posting between Xoutube & Xocial:** Share select videos across both **Xoutube** and **Xocial** (reflecting how students repost clips everywhere), with distinct platform-appropriate captions and comment threads.
- [ ] **U5.3 Hradhe's music & stage clips:** Add **Hradhe's** channel/uploads (tied to [`CHARACTERS_AND_MYSTIC_PLAN.md`](CHARACTERS_AND_MYSTIC_PLAN.md)):
  - Mostly cozy room singing videos with a mic and a **revolving violet TV wallpaper screensaver** behind him.
  - Occasional **Seminar Hall** singing performances.
  - Outside-college stage performances cross-posted on both **Xoutube** and **Xocial**.

---

## Guardrails & Constraints

- Keep institute name **XIELIT** and `X`-prefixed brands (`Xoogle`, `Xikipedia`, `Xoutube`, `Xocial`, `Xhatsapp`, `Xindows`); no real brand/person likenesses; no emojis (use Lucide icons).
- Keep dark/eerie content gated behind `Folk.awake` so presentation mode stays friendly.
- Respect `prefers-reduced-motion` / `Haunt.calm` and `Q` silent mode.
- Check `simulator/index.html` fresh before bumping `?v=` cache-bust tags.
