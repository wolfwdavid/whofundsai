# WhoFundsAI

- [x] Fork the BookJumpr Svelte engine into this project
- [x] Data pipeline: `data/raw/*.json` → `tools/merge-raw.mjs` → `data/orgs.json` + `data/links.json` → `tools/build-data.mjs` → `public/*.js`
- [x] Reword engine for companies, backers, sectors, places; deal rows with source links
- [x] One map mode (sector map); book-only modes and generated prose switched off
- [x] Merge the researched data (250 organisations, 699 deals); independent check of 69 deals: 65 OK, 4 minor (fixed), 0 wrong
- [x] Build, check every page in the browser (desktop width)
- [x] New repo + GitHub Pages

## 2026-12-22 to 12-24: pinned marker hidden behind the detail panel

Flaw found on the live site (c6ddcae): pinning a company in the rightmost column (OpenAI) left its marker behind the detail panel.

- [x] Wide screens: the side panel opens on the left edge when the marker would sit under it on the right
- [x] Up to 860px wide: the panel is a bottom sheet; the page scrolls the marker into the gap between the toolbar and the sheet, and gains room below the last rows so they can scroll clear
- [x] Keyboard: Enter or Space on a marker moves focus into the panel; Escape or Close returns it to the marker
- [x] Committed as 1a70138 (`src/Chart.svelte` only)
- [ ] Push to `main` (deploys) — waiting on the owner's go-ahead
- [ ] Re-check on the live site after deploy
- [ ] Real phone / touch device and a screen reader

### Review

Checked on a local build served at `/whofundsai/`, by pinning all 250 markers in a same-origin iframe at each size and comparing the marker's box with the panel's:

| Width | Result |
|---|---|
| 1920, 1440, 1280, 1024, 905, 861 | no marker hidden (side panel) |
| 860, 768, 430, 390 | no marker hidden (bottom sheet) |
| 375 x 667, 320 x 568 | 4 markers overlap the toolbar by 1px, marker still visible |

Also checked: search then Enter pins and shows the marker; Enter, Space and Escape on a marker; Map, Deals, Stats, About and a company page at desktop and phone width (they load, no broken images, no sideways scroll).

Known limits:

- With the panel on the left it covers the search box until closed.
- A "ResizeObserver loop" notice appeared twice in the test window during the desktop page check; not traced.
- Phone sizes were simulated in a desktop browser, not a device.

Notes for next time:

- A local build needs the base path or the preview page is blank: `MSYS_NO_PATHCONV=1 BASE_PATH=/whofundsai/ npm run build` in Git Bash.
- `window.innerWidth` includes the scrollbar, so the panel side is decided from `documentElement.clientWidth` and the sheet's own position, not from the layout width.
- The two local preview servers (ports 4173, 4174) were stopped on 12-23 when the machine ran low on memory; restart with `npm run preview` when needed.
