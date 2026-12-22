// Merges the research slices in data/raw/*.json into data/orgs.json and data/links.json,
// the hand-editable source of truth. Run: node tools/merge-raw.mjs
// Drops anything that fails validation and prints what it dropped, so nothing vanishes silently.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';

const RAW = new URL('../data/raw/', import.meta.url);
const KINDS = ['lab', 'app', 'infra', 'robotics', 'bigtech', 'investor'];
const TYPES = ['investment', 'acquisition', 'partnership', 'compute', 'spinout'];
const orgs = new Map(), links = new Map(), dropped = [];
// Two slices sometimes named the same organisation differently.
const ALIAS = { 'evantic-capital': 'evantic', 'new-enterprise-associates': 'nea', 'redpoint-ventures': 'redpoint' };
// Editorial removals: links whose only source is too thin to publish. [from, to, reason]
const DROP = [['nvidia', 'poolside', 'rests on an investor letter relayed by one outlet; not confirmed by either company']];
// Corrections from the independent source check (data/verify-report.json). Key: from|to|type|date|round.
// A null value removes the row (duplicates and double counts); an object overrides fields.
const FIX = {
  'radical-ventures|world-labs|investment|2024-09|': { note: "Radical Ventures co-led World Labs' launch funding with Andreessen Horowitz and NEA ($230M total funding)." },
  'dragoneer|anthropic|investment|2026-02|Series G': { note: "Dragoneer co-led Anthropic's Series G, which GIC and Coatue led, at a $380 billion valuation ($30B round total)." },
  'google|windsurf|partnership|2025-07|License and hire': { round: 'Reverse acquihire' },
  'microsoft|inflection-ai|investment|2023-06|': { note: "Microsoft co-led Inflection AI's round with Reid Hoffman, Bill Gates, Eric Schmidt and Nvidia at a $4 billion valuation ($1.3B round total)." },
  'microsoft|inflection-ai|partnership|2024-03|': null,          // same deal as the 'License and hire' row
  'meta|scale-ai|investment|2025-06|': null,                     // same deal as the 'Strategic' row
  'amazon|anthropic|investment|2026-05|Series H': null,          // the source calls it previously committed: the 2026-04 $5B
  'nvidia|openai|investment|2025-09|Strategic': { round: 'Letter of intent' },
  'openai|io|acquisition|2025-05|': { note: 'OpenAI bought Jony Ive’s device startup io in an all-equity deal valuing it at $6.5 billion; it already held about 23%, so paid about $5 billion.' }
};
const fixed = new Set();
const id = (s) => { s = String(s || '').toLowerCase(); return ALIAS[s] || s; };
// Optional data/meta.json: { id: { hq, founded } } from the lookup pass; it wins over the slices.
let META = {}; try { META = JSON.parse(readFileSync(new URL('../data/meta.json', import.meta.url), 'utf8')); } catch {}

const filled = (o) => Object.values(o).filter((v) => v != null && v !== '').length;

for (const f of readdirSync(RAW).filter((f) => f.endsWith('.json')).sort()) {
  const d = JSON.parse(readFileSync(new URL(f, RAW), 'utf8'));
  for (const o of d.orgs || []) {
    if (!o.id || !o.name || !KINDS.includes(o.kind)) { dropped.push(`${f}: org ${JSON.stringify(o).slice(0, 80)}`); continue; }
    o.id = id(o.id);
    const prev = orgs.get(o.id);
    // keep the fuller record, but let a non-investor kind win (a company that also invests is a company)
    if (!prev) orgs.set(o.id, o);
    else {
      const best = filled(o) > filled(prev) ? { ...prev, ...o } : { ...o, ...prev };
      if (prev.kind !== o.kind) best.kind = [prev.kind, o.kind].find((k) => k !== 'investor') || 'investor';
      orgs.set(o.id, best);
    }
  }
  for (const l of d.links || []) {
    l.from = id(l.from); l.to = id(l.to);
    if (DROP.some(([a, b]) => a === l.from && b === l.to)) { dropped.push(`${f}: link ${l.from} -> ${l.to} removed editorially`); continue; }
    if (l.to === 'stargate-project' && l.amount) { delete l.amount; } // $500B is the project's planned total, not a cheque
    const fk = [l.from, l.to, l.type, l.date, l.round || ''].join('|');
    if (fk in FIX) { fixed.add(fk); if (!FIX[fk]) { dropped.push(`${f}: link ${fk} removed (duplicate or double count)`); continue; } Object.assign(l, FIX[fk]); }
    const ok = l.from && l.to && l.from !== l.to && TYPES.includes(l.type) && /^\d{4}(-\d{2})?$/.test(l.date || '') &&
      /^https?:\/\/[^\s]+\.[^\s]+/.test(l.source || '') && l.note;
    if (!ok) { dropped.push(`${f}: link ${l.from} -> ${l.to} (${l.type}, ${l.date}) invalid or unsourced`); continue; }
    const key = [l.from, l.to, l.type, l.date.slice(0, 4), (l.round || '').toLowerCase()].join('|');
    const prev = links.get(key);
    if (!prev || (l.date.length > prev.date.length)) links.set(key, l); // same deal from two slices: keep the more precise date
  }
}

const out = [...links.values()].filter((l) => {
  if (orgs.has(l.from) && orgs.has(l.to)) return true;
  dropped.push(`link ${l.from} -> ${l.to}: unknown org id`);
  return false;
}).sort((a, b) => b.date.localeCompare(a.date) || a.to.localeCompare(b.to) || a.from.localeCompare(b.from));

const linked = new Set(out.flatMap((l) => [l.from, l.to]));
const outOrgs = [...orgs.values()].filter((o) => linked.has(o.id) || (dropped.push(`org ${o.id}: no links`), false))
  .map((o) => ({ ...o, ...(META[o.id] || {}) })).sort((a, b) => a.id.localeCompare(b.id));

writeFileSync(new URL('../data/orgs.json', import.meta.url), JSON.stringify(outOrgs, null, 1) + '\n');
writeFileSync(new URL('../data/links.json', import.meta.url), JSON.stringify(out, null, 1) + '\n');
for (const k of Object.keys(FIX)) if (!fixed.has(k)) throw new Error('correction did not match any row: ' + k);
console.log(`${outOrgs.length} orgs, ${out.length} links`);
if (dropped.length) console.log('dropped:\n  ' + dropped.join('\n  '));
