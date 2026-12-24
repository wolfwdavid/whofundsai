# WhoFundsAI

A map of AI companies, the investors behind them, and the deals that tie them together. Every link is a dated deal with a public source.

```
npm install
npm run dev      # builds the data + page, starts a local server
npm run build    # production build in dist/
```

## Editing the data

The dataset is two hand-editable files:

- `data/orgs.json` — organisations: `id`, `name`, `kind` (`lab`, `app`, `infra`, `robotics`, `bigtech`, `investor`), `sector`, `founded`, `hq`, `blurb`, `url`.
- `data/links.json` — deals: `from` (funder / acquirer / supplier / parent), `to`, `type` (`investment`, `acquisition`, `partnership`, `compute`, `spinout`), `date` (`YYYY-MM` or `YYYY`), optional `round` and `amount`, a one-sentence `note`, and the `source` URL that states the fact.

`npm run build` turns them into what the site loads (`tools/build-data.mjs`: nodes, deals, monthly timeline, map layout) and refuses to build a deal without a source.

`data/raw/` holds the research slices the dataset was first assembled from; `tools/merge-raw.mjs` re-merges them (plus `data/meta.json`, headquarters and founding years) and overwrites the two files above, so run it only if you edit the slices rather than the merged files. `data/RESEARCH-BRIEF.md` is the sourcing standard: announced or reported-as-closed deals only, each with a source that was opened and read.

## How it is built

Svelte 5 + Vite. `tools/template.html` is the page markup; `tools/convert-template.mjs` generates `src/App.svelte` from it (do not edit the generated file). `src/lib/app.js` is the application logic, `src/lib/shim.js` connects it to Svelte, `src/Chart.svelte` is the home page: a scrolling wall poster with four bands (products, models, compute, capital), one organisation per row on dotted timelines, over an engraved octopus, and `public/` holds the canvas engine for the sector map, loaded on demand. Colours are tokens in the `:root` rule of `src/app.css`. Internally the engine still calls organisations `books` and links `mentions`.

On the home page the detail panel keeps the pinned marker in view: on wide screens it opens on whichever side leaves the marker clear, and up to 860px wide it is a bottom sheet with the marker scrolled into the gap above it.

Pushing to `main` deploys to GitHub Pages. To preview a build locally under the same path, build with `BASE_PATH=/whofundsai/` (in Git Bash prefix `MSYS_NO_PATHCONV=1`), then `npm run preview`. `BASE_PATH` sets the site root (`/<repo>/` on Pages, `/` on a custom domain).

## Artwork

`public/octopus.png` is made from Comingio Merculiano's plate of *Octopus vulgaris* in G. Jatta, *I Cefalopodi viventi nel Golfo di Napoli* (1896), public domain, via [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Octopus_vulgaris_Merculiano.jpg). `tools/art/engrave.py` converts the colour plate to the white stipple (`uv run --with pillow python tools/art/engrave.py <plate.jpg> public/octopus.png 1500`).
