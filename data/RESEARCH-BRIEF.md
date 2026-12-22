# Research brief: AI companies, relationships, funding

Goal: a factual, sourced dataset of AI organisations and the links between them (who funded whom, who acquired whom, who partners with or supplies whom). It is published on a public site, so a wrong claim about a real company is worse than a missing one. Today is 2026-12-22; include developments up to now.

## Output

Write ONE JSON file (path given in your task) shaped exactly:

```json
{
  "orgs": [
    { "id": "openai", "name": "OpenAI", "kind": "lab", "sector": "Foundation models",
      "founded": 2015, "hq": "San Francisco, US",
      "blurb": "One plain sentence, in your own words, saying what the organisation does.",
      "url": "https://openai.com" }
  ],
  "links": [
    { "from": "microsoft", "to": "openai", "type": "investment",
      "date": "2023-01", "round": "Strategic", "amount": "$10B",
      "note": "One sentence in your own words stating the fact, max 25 words.",
      "source": "https://…", "source_title": "Title of the page" }
  ]
}
```

Rules for fields:

- `id`: lowercase common name, hyphens for spaces, no legal suffixes: `openai`, `anthropic`, `google` (use `google` for Alphabet/Google/GV-parent facts; `google-deepmind` only for the lab itself), `gv` (Google Ventures), `microsoft`, `amazon`, `meta`, `nvidia`, `softbank`, `andreessen-horowitz`, `sequoia-capital`, `thrive-capital`, `khosla-ventures`, `founders-fund`, `lightspeed-venture-partners`, `general-catalyst`, `index-ventures`, `accel`, `kleiner-perkins`, `benchmark`, `greylock`, `tiger-global`, `coatue`, `iconiq`, `insight-partners`, `spark-capital`, `menlo-ventures`, `mgx`, `temasek`, `qatar-investment-authority`, `public-investment-fund`, `salesforce-ventures`, `xai`, `mistral-ai`, `cohere`, `coreweave`, `oracle`, `amd`, `tsmc`, `databricks`, `scale-ai`, `hugging-face`, `perplexity`, `anysphere` (maker of Cursor). Use the same rule for anything else.
- `kind`: exactly one of `lab` (builds frontier/foundation models), `app` (AI product or tooling company), `infra` (chips, cloud, data centres, compute), `robotics`, `bigtech` (large public tech company), `investor` (VC, growth, hedge, sovereign fund, corporate venture arm).
- `sector`: a short label, e.g. `Foundation models`, `Coding`, `Search`, `Chips`, `Cloud & compute`, `Robotics`, `Media generation`, `Enterprise`, `Data & evaluation`, `Venture capital`, `Sovereign fund`, `Healthcare`, `Legal`.
- `founded`: year as a number, or null if you cannot confirm it.
- `type`: exactly one of `investment`, `acquisition`, `partnership`, `compute` (from = supplier of chips/cloud/capacity, to = customer), `spinout` (from = parent/origin, to = new company).
- Direction: `from` is the funder / acquirer / supplier / parent; `to` is the company receiving. For `partnership` put the larger party in `from`.
- `date`: `YYYY-MM` of the announcement, or `YYYY` if the month is unclear.
- `round`, `amount`: omit when not stated by the source. `amount` is the round or deal size as reported (say "round total" in the note if it is not that investor's own cheque).
- One link per investor per round. Lead investors first; include other named participants only if the source names them.

## Sourcing rules (strict)

- Every link needs a `source` URL that YOU OPENED in this session and that states the fact. Prefer the company's own announcement, then regulatory filings, then major outlets (Reuters, Bloomberg, FT, WSJ, CNBC, TechCrunch, The Information, The Verge). Wikipedia may be used to find leads but not as the source.
- If you cannot open a page confirming a fact, leave the link out. Do not write a link from memory. Do not invent or guess URLs.
- Rumoured or "in talks" deals are out. Only announced or reported-as-closed deals.
- Write `blurb` and `note` in your own words. Do not copy sentences from sources.
- Every `from` and `to` id must have an entry in `orgs` in your file (include investors as orgs with kind `investor` or `bigtech`).

## Finish

Validate that your file parses as JSON and that every link's ids exist in `orgs`. Reply with: counts of orgs and links, and a short list of facts you looked for but could not confirm (so they are known gaps, not silent omissions).
