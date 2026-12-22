<script>
  // The wall chart: every organisation as a marker on one zoomable sheet. Columns follow the money
  // (capital → big tech → compute → models → products → machines), rows are the era it was founded in.
  // Point at a marker to light up its deals; click to pin it and read them.
  import { U } from './lib/shim.js';

  let { c } = $props(); // { all, books, links, notes, open(id), sector(b) } from the app logic

  const LANES = [
    { t: 'Capital', cap: 'funds that put money in', shape: 'diamond', sectors: ['SOVEREIGN & STATE', 'VENTURE CAPITAL'] },
    { t: 'Big tech', cap: 'incumbents that fund, buy and supply', shape: 'block', sectors: ['BIG TECH'] },
    { t: 'Compute', cap: 'chips, clouds and data centres', shape: 'square', sectors: ['CHIPS', 'CLOUD & COMPUTE'] },
    { t: 'Models', cap: 'labs that train foundation models', shape: 'hex', sectors: ['FOUNDATION MODELS'] },
    { t: 'Products', cap: 'companies building on the models', shape: 'circle',
      sectors: ['CODING', 'ENTERPRISE & AGENTS', 'SEARCH & CONSUMER', 'MEDIA GENERATION', 'DATA & TOOLING', 'HEALTH & SCIENCE'] },
    { t: 'Machines', cap: 'robots, vehicles and defence', shape: 'tri', sectors: ['ROBOTICS & AUTONOMY', 'DEFENSE'] }
  ];
  const SECTOR = { 'SOVEREIGN & STATE': 'State funds', 'VENTURE CAPITAL': 'Investors', 'BIG TECH': 'Big tech', 'CHIPS': 'Chips',
    'CLOUD & COMPUTE': 'Cloud', 'FOUNDATION MODELS': 'Labs', 'CODING': 'Coding', 'ENTERPRISE & AGENTS': 'Enterprise',
    'SEARCH & CONSUMER': 'Consumer', 'MEDIA GENERATION': 'Media', 'DATA & TOOLING': 'Data', 'HEALTH & SCIENCE': 'Health',
    'ROBOTICS & AUTONOMY': 'Robotics', 'DEFENSE': 'Defense' };
  const ERAS = [ // newest at the top, like strata
    { t: 'Generative AI boom', y: '2023 – now', a: 2023, b: 9999 },
    { t: 'Foundation models', y: '2020 – 2022', a: 2020, b: 2022 },
    { t: 'Deep learning', y: '2012 – 2019', a: 2012, b: 2019 },
    { t: 'Cloud & mobile', y: '2004 – 2011', a: 2004, b: 2011 },
    { t: 'The web', y: '1990 – 2003', a: 1990, b: 2003 },
    { t: 'Before the web', y: 'to 1989', a: 1, b: 1989 },
    { t: 'Year not listed', y: '', a: 0, b: 0 }
  ];
  const DEAL = { investment: 'Investment', acquisition: 'Acquisition', partnership: 'Partnership', compute: 'Compute deal', spinout: 'Spinout' };
  const COL = 158, ROW = 30, LEFT = 330, TOP = 190, LANE_GAP = 54, SEC_GAP = 26, MAX_ROWS = 10;

  function shapePath(shape, r) {
    if (shape === 'diamond') return `M0 ${-r}L${r} 0 0 ${r} ${-r} 0Z`;
    if (shape === 'block') { const s = r * 1.05; return `M${-s} ${-s}h${2 * s}v${2 * s}h${-2 * s}Z`; }
    if (shape === 'square') { const s = r * 0.82; return `M${-s} ${-s}h${2 * s}v${2 * s}h${-2 * s}Z`; }
    if (shape === 'hex') return 'M' + [0, 1, 2, 3, 4, 5].map((i) => (Math.cos(Math.PI / 3 * i) * r).toFixed(1) + ' ' + (Math.sin(Math.PI / 3 * i) * r).toFixed(1)).join('L') + 'Z';
    if (shape === 'tri') return `M0 ${-r}L${r * 0.95} ${r * 0.78} ${-r * 0.95} ${r * 0.78}Z`;
    return `M${-r} 0a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
  }

  // ---------- layout (world units) ----------
  const L = $derived.by(() => {
    const all = c.all, eraOf = (b) => ERAS.findIndex((e) => (b.year || 0) >= e.a && (b.year || 0) <= e.b);
    const cell = {}, secs = [];
    for (const b of all) { const k = c.sector(b) + '|' + eraOf(b); (cell[k] = cell[k] || []).push(b); }
    let x = LEFT;
    const lanes = LANES.map((ln) => {
      const x0 = x;
      const ss = ln.sectors.map((name) => {
        const counts = ERAS.map((_, e) => (cell[name + '|' + e] || []).length);
        const cols = Math.max(1, Math.min(5, Math.ceil(Math.max(...counts) / MAX_ROWS)));
        const s = { name, label: SECTOR[name] || name, x, cols, w: cols * COL, shape: ln.shape, counts };
        x += s.w + SEC_GAP; secs.push(s); return s;
      }).filter((s) => s.counts.some(Boolean) || (x -= s.w + SEC_GAP, secs.pop(), false));
      x += LANE_GAP - SEC_GAP;
      return { ...ln, x0, x1: x - LANE_GAP, ss };
    }).filter((ln) => ln.ss.length);
    let y = TOP;
    const eras = ERAS.map((e, i) => {
      const rows = Math.max(0, ...secs.map((s) => Math.ceil(s.counts[i] / s.cols)));
      const band = { ...e, i, y0: y, h: rows ? rows * ROW + 46 : 0 };
      y += band.h; return band;
    }).filter((e) => e.h);
    const W = x - LANE_GAP + 60, H = y + 130;
    const nodes = [], pos = {};
    for (const s of secs) for (const e of eras) {
      const list = (cell[s.name + '|' + e.i] || []).slice().sort((p, q) => (q.in.length + q.out.length) - (p.in.length + p.out.length) || p.title.localeCompare(q.title));
      list.forEach((b, k) => {
        const deg = b.in.length + b.out.length;
        const n = { id: b.id, b, deg, x: s.x + 16 + (k % s.cols) * COL, y: e.y0 + 40 + Math.floor(k / s.cols) * ROW,
          r: 4.2 + Math.sqrt(Math.min(deg, 60)) * 1.05, shape: s.shape, hub: deg >= 13,
          name: b.title.length > 21 ? b.title.slice(0, 20) + '…' : b.title };
        nodes.push(n); pos[b.id] = n;
      });
    }
    const guides = secs.flatMap((s) => Array.from({ length: s.cols }, (_, k) => s.x + 16 + k * COL));
    return { lanes, secs, eras, nodes, pos, guides, W, H };
  });

  const curve = (a, b) => {
    const dx = b.x - a.x, bow = Math.abs(dx) < 60 ? 90 : dx * 0.5;
    return `M${a.x} ${a.y}C${a.x + bow} ${a.y} ${b.x - (Math.abs(dx) < 60 ? -90 : bow)} ${b.y} ${b.x} ${b.y}`;
  };

  // ---------- state ----------
  let w = $state(0), h = $state(0);
  let view = $state({ x: 0, y: 0, z: 0.3 });
  let hover = $state(null), sel = $state(null), filter = $state(null), q = $state(''), intro = $state(true);
  let host;
  const active = $derived(hover || sel);
  const hasType = (from, to) => !filter || !c.notes || (c.notes[from + '|' + to] || []).some((d) => d.t === filter);
  const types = $derived(c.notes ? Object.keys(DEAL).filter((t) => Object.values(c.notes).some((ds) => ds.some((d) => d.t === t))) : []);
  const web = $derived(c.links.filter(([a, b]) => L.pos[a] && L.pos[b] && hasType(a, b)).map(([a, b]) => curve(L.pos[a], L.pos[b])).join(''));
  const lit = $derived.by(() => {
    const n = active && L.pos[active];
    if (!n) return null;
    const ins = n.b.in.filter((id) => L.pos[id] && hasType(id, n.id)), outs = n.b.out.filter((id) => L.pos[id] && hasType(n.id, id));
    return { n, ins, outs, set: new Set([n.id, ...ins, ...outs]) };
  });
  const matchSet = $derived.by(() => {
    if (!filter || !c.notes) return null;
    const s = new Set();
    for (const [a, b] of c.links) if (hasType(a, b)) { s.add(a); s.add(b); }
    return s;
  });
  const found = $derived.by(() => {
    const t = q.trim().toLowerCase();
    if (!t) return [];
    const hit = L.nodes.filter((n) => n.b.title.toLowerCase().includes(t));
    return hit.sort((a, b) => (b.b.title.toLowerCase().startsWith(t) - a.b.title.toLowerCase().startsWith(t)) || b.deg - a.deg).slice(0, 7);
  });
  const picked = $derived(sel && L.pos[sel]);
  const mk = $derived(Math.max(1, Math.min(2.4, 0.62 / view.z)));   // marker scale when zoomed out
  const zStep = $derived(Math.round(view.z * 20) / 20);
  // Names shown while zoomed out: the active organisation and its deals if there is one, else the biggest
  // hubs. Taken in priority order, skipping any that would overlap one already placed.
  const farLabs = $derived.by(() => {
    if (zStep >= 0.62) return [];
    const pool = lit ? [lit.n, ...L.nodes.filter((n) => n.id !== lit.n.id && lit.set.has(n.id)).sort((a, b) => b.deg - a.deg)]
      : L.nodes.filter((n) => n.deg >= 7 && (!matchSet || matchSet.has(n.id))).sort((a, b) => b.deg - a.deg);
    const kept = [];
    for (const n of pool) {
      const fs = (lit && n !== lit.n ? 10.5 : 12.5) / zStep;
      const box = { x: n.x, y: n.y - fs * 0.8, w: n.b.title.length * fs * 0.62 + 24 / zStep, h: fs * 1.45, n, fs };
      if (kept.every((k) => box.x > k.x + k.w || box.x + box.w < k.x || box.y > k.y + k.h || box.y + box.h < k.y)) kept.push(box);
    }
    return kept;
  });
  const deals = (from, to) => (c.notes && c.notes[from + '|' + to]) || [];
  const dealDate = (d) => (/-/.test(d) ? new Date(d + '-01T00:00:00Z').toLocaleDateString('en-US', { timeZone: 'UTC', month: 'short', year: 'numeric' }) : d);
  const byDeg = (a, b) => (L.pos[b]?.deg || 0) - (L.pos[a]?.deg || 0);

  // ---------- camera ----------
  const still = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  let raf = 0;
  function flyTo(t, ms = 520) {
    cancelAnimationFrame(raf);
    if (still() || !ms) { view = t; return; }
    const f = { ...view }, t0 = performance.now();
    const step = (now) => {
      const k = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - k, 3);
      view = { x: f.x + (t.x - f.x) * e, y: f.y + (t.y - f.y) * e, z: f.z + (t.z - f.z) * e };
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }
  const INSET = 96; // room for the tool strip above the sheet
  const fitView = () => {
    const left = intro && w > 1100 ? 410 : 0;                       // keep clear of the introduction card
    const z = Math.min((w - left) / L.W, (h - INSET) / L.H) * 0.98;
    return { z, x: left + (w - left - L.W * z) / 2, y: INSET + (h - INSET - L.H * z) / 2 };
  };
  const panelW = () => (picked && w > 820 ? 400 : 0);
  function focusNode(id, zoom) {
    const n = L.pos[id]; if (!n) return;
    const z = Math.max(view.z, zoom || 0.74);
    flyTo({ z, x: (w - panelW()) / 2 - n.x * z - 60 * z, y: h / 2 - n.y * z });
  }
  function zoomAt(px, py, k) {
    const z = Math.max(0.12, Math.min(3.2, view.z * k));
    view = { z, x: px - (px - view.x) * (z / view.z), y: py - (py - view.y) * (z / view.z) };
  }
  let fitted = false;
  $effect(() => { if (w && h && !fitted) { fitted = true; view = fitView(); } });

  // drag to pan, pinch to zoom, wheel to zoom at the pointer
  const ptrs = new Map();
  let moved = false, pinch = 0;
  function down(e) {
    if (e.target.closest('.panel,.tools,.intro')) return;
    ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); moved = false; cancelAnimationFrame(raf);
    if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = Math.hypot(a.x - b.x, a.y - b.y); }
  }
  function move(e) {
    const p = ptrs.get(e.pointerId); if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    if (ptrs.size === 1) {
      if (!moved && Math.hypot(dx, dy) < 4) return;
      if (!moved) { moved = true; intro = false; host.setPointerCapture(e.pointerId); }
      view = { ...view, x: view.x + dx, y: view.y + dy };
    }
    p.x = e.clientX; p.y = e.clientY;
    if (ptrs.size === 2) {
      const [a, b] = [...ptrs.values()], d = Math.hypot(a.x - b.x, a.y - b.y), r = host.getBoundingClientRect();
      if (pinch) zoomAt((a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top, d / pinch);
      pinch = d; moved = true;
    }
  }
  function up(e) { ptrs.delete(e.pointerId); pinch = 0; }
  $effect(() => {
    const onWheel = (e) => {
      if (e.target.closest('.panel,.found')) return;
      e.preventDefault(); intro = false;
      const r = host.getBoundingClientRect();
      zoomAt(e.clientX - r.left, e.clientY - r.top, Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0016)));
    };
    const onKey = (e) => { if (e.key === 'Escape') { if (q) q = ''; else sel = null; } };
    host.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKey);
    return () => { host.removeEventListener('wheel', onWheel); window.removeEventListener('keydown', onKey); cancelAnimationFrame(raf); };
  });

  function pick(id, fly = true) { sel = id; intro = false; q = ''; hover = null; if (fly) focusNode(id); }
  function clickNode(id) { if (!moved) pick(id, view.z < 0.6); }
  function clickSheet(e) { if (!moved && !e.target.closest('.node,.panel,.tools,.intro')) sel = null; }
</script>

<!-- svelte-ignore a11y_no_static_element_interactions, a11y_click_events_have_key_events -->
<div class="chart" class:far={view.z < 0.62} bind:this={host} bind:clientWidth={w} bind:clientHeight={h}
  onpointerdown={down} onpointermove={move} onpointerup={up} onpointercancel={up} onclick={clickSheet}>
  <svg width={w} height={h} role="img" aria-label="Chart of AI organisations and the deals between them">
    <g transform="translate({view.x} {view.y}) scale({view.z})" style="--mk:{mk}" class:has-active={!!lit} class:has-filter={!!matchSet}>
      <!-- sheet furniture: era bands, lanes, guides -->
      {#each L.eras as e}
        <line class="rule" x1="40" x2={L.W - 30} y1={e.y0} y2={e.y0} />
        <text class="era" x="56" y={e.y0 + 58}>{e.t}</text>
        <text class="era-y" x="56" y={e.y0 + 86}>{e.y}</text>
      {/each}
      <line class="rule" x1="40" x2={L.W - 30} y1={L.H - 130} y2={L.H - 130} />
      {#each L.guides as gx}<line class="guide" x1={gx} x2={gx} y1={TOP} y2={L.H - 130} />{/each}
      {#each L.lanes as ln, i}
        {#if i}<line class="rule" x1={ln.x0 - LANE_GAP / 2} x2={ln.x0 - LANE_GAP / 2} y1="70" y2={L.H - 30} />{/if}
        <text class="lane" x={ln.x0} y="128">{ln.t}</text>
        <text class="lane-cap" x={ln.x0 + 2} y="160">{ln.cap}</text>
        {#each ln.ss as s}
          <rect class="box" x={s.x} y={L.H - 104} width={s.w - 8} height="60" />
          <text class="box-t" x={s.x + (s.w - 8) / 2} y={L.H - 63}>{s.label}</text>
        {/each}
      {/each}

      <!-- every link, faint; then the active organisation's deals on top -->
      <path class="web" d={web} />
      {#if lit}
        {#each lit.ins as id}<path class="link in" d={curve(L.pos[id], lit.n)} />{/each}
        {#each lit.outs as id}<path class="link out" d={curve(lit.n, L.pos[id])} />{/each}
      {/if}

      {#each L.nodes as n (n.id)}
        <g class="node" class:hub={n.hub} class:on={lit && lit.n.id === n.id} class:nb={lit && lit.set.has(n.id)}
          class:off={matchSet && !matchSet.has(n.id)} class:sel={sel === n.id}
          transform="translate({n.x} {n.y})"
          onpointerenter={(e) => { if (e.pointerType === 'mouse' && !ptrs.size) hover = n.id; }}
          onpointerleave={() => { if (hover === n.id) hover = null; }}
          onclick={() => clickNode(n.id)}>
          <rect class="hit" x={-n.r - 4} y="-14" width={COL - 6} height="28" />
          <path class="mark" class:solid={n.b.in.length > 0} d={shapePath(n.shape, n.r)} />
          <text class="lab" x={n.r + 7} y="-1">{n.name}</text>
          <text class="sub" x={n.r + 7} y="10.5">{n.b.year ? '(' + n.b.year + ')' : ''}{n.deg > 1 ? ' ' + n.deg + ' links' : ''}</text>
          <title>{n.b.title}</title>
        </g>
      {/each}
      <!-- hub names stay readable when the sheet is zoomed out -->
      {#if view.z < 0.62}
        {#each farLabs as f (f.n.id)}
          <text class="far-lab" class:on={lit && lit.n === f.n} x={f.n.x + f.n.r * mk + 6 / view.z} y={f.n.y + f.fs * 0.35} font-size={f.fs}>{f.n.b.title}</text>
        {/each}
      {/if}
    </g>
  </svg>

  <div class="tools" class:shift={picked && w > 820}>
    <div class="search">
      <input type="search" placeholder="Find a company or investor…" aria-label="Find a company or investor" bind:value={q}
        onkeydown={(e) => { if (e.key === 'Enter' && found[0]) pick(found[0].id); }} />
      {#if found.length}
        <div class="found">
          {#each found as n}
            <button onclick={() => pick(n.id)}><b>{n.b.title}</b><span>{SECTOR[c.sector(n.b)] || ''}{n.b.author ? ' · ' + n.b.author : ''}</span></button>
          {/each}
        </div>
      {/if}
    </div>
    <div class="zoom">
      <button aria-label="Zoom out" onclick={() => zoomAt(w / 2, h / 2, 1 / 1.5)}>−</button>
      <button aria-label="Zoom in" onclick={() => zoomAt(w / 2, h / 2, 1.5)}>+</button>
      <button class="fit" onclick={() => { sel = null; flyTo(fitView()); }}>Fit</button>
    </div>
    {#if types.length}
      <div class="chips" role="group" aria-label="Show one kind of deal">
        <button class:on={!filter} onclick={() => (filter = null)}>All deals</button>
        {#each types as t}<button class:on={filter === t} onclick={() => (filter = filter === t ? null : t)}>{DEAL[t]}</button>{/each}
      </div>
    {/if}
  </div>

  {#if intro && !picked}
    <aside class="intro">
      <button class="x" aria-label="Hide introduction" onclick={() => (intro = false)}>×</button>
      <div class="eyebrow">Who funds AI</div>
      <h1>Every AI company has someone behind it.</h1>
      <p>{c.all.length} organisations and {c.links.length} links between them, each one a dated, sourced deal. Money runs left to right; the newest companies sit at the top.</p>
      <ul class="legend">
        <li><svg viewBox="-10 -10 20 20"><path d={shapePath('diamond', 7)} /></svg>investor</li>
        <li><svg viewBox="-10 -10 20 20"><path d={shapePath('block', 6)} /></svg>big tech</li>
        <li><svg viewBox="-10 -10 20 20"><path d={shapePath('square', 7)} /></svg>compute</li>
        <li><svg viewBox="-10 -10 20 20"><path d={shapePath('hex', 7)} /></svg>lab</li>
        <li><svg viewBox="-10 -10 20 20"><path d={shapePath('circle', 6)} /></svg>product</li>
        <li><svg viewBox="-10 -10 20 20"><path d={shapePath('tri', 7)} /></svg>machines</li>
      </ul>
      <div class="keys"><span><i class="k in"></i>backed by</span><span><i class="k out"></i>backs</span><span><i class="k fill"></i>filled = has backers on file</span></div>
      <div class="hint">Point at a marker to light up its deals · click to pin · scroll or pinch to zoom · drag to move</div>
    </aside>
  {/if}

  {#if picked}
    {@const b = picked.b}
    <aside class="panel">
      <button class="x" aria-label="Close" onclick={() => (sel = null)}>×</button>
      <div class="eyebrow">{SECTOR[c.sector(b)] || 'Organisation'}{b.year ? ' · founded ' + b.year : ''}</div>
      <h2>{b.title}</h2>
      {#if b.author}<div class="where">{b.author}</div>{/if}
      {#if b.synopsis}<p class="blurb">{b.synopsis}</p>{/if}
      <div class="acts">
        <a class="open" href={U('/' + b.id)} onclick={(e) => { e.preventDefault(); c.open(b.id); }}>Open its page →</a>
        <button onclick={() => focusNode(b.id, 1.25)}>Zoom to it</button>
      </div>
      {#each [['in', 'Backed by', b.in], ['out', 'Backs', b.out]] as [dir, title, ids]}
        {#if ids.length}
          <h3 class={dir}><i></i>{title} <span>{ids.length}</span></h3>
          <ul class="rel">
            {#each ids.slice().sort(byDeg) as id}
              {@const o = c.books[id]}
              {@const ds = dir === 'in' ? deals(id, b.id) : deals(b.id, id)}
              <li class:mute={filter && ds.length && !ds.some((d) => d.t === filter)}>
                <button class="who" onclick={() => pick(id)} onmouseenter={() => (hover = id)} onmouseleave={() => (hover = null)}>{o.title}</button>
                {#each ds as d}
                  <div class="deal">
                    <div class="meta">{[DEAL[d.t] || d.t, d.r, dealDate(d.d), d.a].filter(Boolean).join(' · ')}</div>
                    <div class="note">{d.n} <a href={d.s} target="_blank" rel="noopener noreferrer nofollow" title={d.st || d.s}>Source ↗</a></div>
                  </div>
                {/each}
              </li>
            {/each}
          </ul>
        {/if}
      {/each}
    </aside>
  {/if}
</div>

<style>
  .chart { position: relative; height: calc(100dvh - var(--chart-top, 62px)); overflow: hidden; background: var(--paper); touch-action: none; cursor: grab; user-select: none;
    font-family: 'Archivo', Helvetica, Arial, sans-serif; }
  .chart:active { cursor: grabbing; }
  svg { display: block; }

  .rule { stroke: rgb(var(--ink-rgb) / .34); stroke-width: 1.4; stroke-dasharray: 7 7; }
  .guide { stroke: rgb(var(--ink-rgb) / .13); stroke-width: 1; stroke-dasharray: 2 5; }
  .lane { font-size: 76px; font-weight: 800; fill: var(--ink); letter-spacing: -.02em; }
  .lane-cap { font-size: 19px; font-style: italic; fill: rgb(var(--ink-rgb) / .62); }
  .era { font-size: 33px; font-weight: 700; fill: var(--ink); }
  .era-y { font: 500 18px 'IBM Plex Mono', monospace; fill: rgb(var(--ink-rgb) / .55); letter-spacing: .06em; }
  .box { fill: var(--paper); stroke: var(--ink); stroke-width: 2; }
  .box-t { font-size: 30px; font-weight: 700; fill: var(--ink); text-anchor: middle; }

  .web { fill: none; stroke: rgb(var(--ink-rgb) / .05); stroke-width: 1; vector-effect: non-scaling-stroke; transition: opacity .25s; }
  .has-active .web { opacity: .35; }
  .link { fill: none; stroke-width: 1.7; vector-effect: non-scaling-stroke; stroke-dasharray: 6 5; animation: flow 1.1s linear infinite; }
  .link.in { stroke: var(--inbound); }
  .link.out { stroke: var(--accent); }
  @keyframes flow { to { stroke-dashoffset: -22; } }

  .node { cursor: pointer; transition: opacity .2s; }
  .hit { fill: transparent; }
  .mark { transform: scale(var(--mk, 1)); fill: var(--paper); stroke: var(--ink); stroke-width: 1.5; transition: fill .15s, stroke .15s; }
  .mark.solid { fill: var(--ink); }
  .lab { font-size: 11.5px; font-weight: 700; fill: var(--ink); }
  .sub { font: 400 8.5px 'IBM Plex Mono', monospace; fill: rgb(var(--ink-rgb) / .55); }
  .far .lab, .far .sub { display: none; }
  .far-lab { font-weight: 700; fill: var(--ink); paint-order: stroke; stroke: var(--paper); stroke-width: .28em; pointer-events: none; transition: opacity .2s; }
  .far-lab.on { fill: var(--accent); }
  .has-active .node:not(.nb), .has-filter .node.off { opacity: .16; }
  .node:hover .mark, .node.on .mark, .node.sel .mark { stroke: var(--accent); fill: var(--accent); }
  .node.sel .lab, .node.on .lab { fill: var(--accent); }

  .tools { position: absolute; top: 14px; right: 14px; display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 8px; max-width: min(790px, calc(100% - 28px)); cursor: default; }
  .tools.shift { right: 414px; max-width: min(790px, calc(100% - 428px)); }
  .search { position: relative; flex: 0 1 420px; }
  input { width: 100%; height: 40px; box-sizing: border-box; padding: 0 14px; font: 500 14px 'Archivo', sans-serif; color: var(--ink); background: var(--paper);
    border: 1.5px solid var(--ink); border-radius: 0; }
  input::placeholder { color: rgb(var(--ink-rgb) / .5); }
  .found { position: absolute; top: 44px; left: 0; right: 0; z-index: 3; background: var(--card); border: 1.5px solid var(--ink); max-height: 50vh; overflow: auto; }
  .found button { display: flex; flex-direction: column; gap: 2px; width: 100%; padding: 9px 12px; text-align: left; background: none; border: 0; border-bottom: 1px solid rgb(var(--ink-rgb) / .14); color: var(--ink); cursor: pointer; font: inherit; }
  .found button:hover, .found button:first-child { background: rgb(var(--ink-rgb) / .08); }
  .found b { font-size: 14px; }
  .found span { font: 400 10.5px 'IBM Plex Mono', monospace; color: rgb(var(--ink-rgb) / .6); text-transform: uppercase; letter-spacing: .06em; }
  .zoom { display: flex; }
  .zoom button, .chips button { height: 40px; min-width: 40px; padding: 0 12px; background: var(--paper); color: var(--ink); border: 1.5px solid var(--ink); font: 600 14px 'Archivo', sans-serif; cursor: pointer; }
  .zoom button + button { border-left: 0; }
  .zoom .fit, .chips button { font: 500 11px 'IBM Plex Mono', monospace; letter-spacing: .1em; text-transform: uppercase; }
  .chips { display: flex; flex-wrap: wrap; gap: 6px; flex-basis: 100%; justify-content: flex-end; }
  .chips button { height: 30px; min-width: 0; border-width: 1px; }
  .zoom button:hover, .chips button:hover { background: rgb(var(--ink-rgb) / .12); }
  .chips button.on { background: var(--ink); color: var(--paper); }

  aside { position: absolute; box-sizing: border-box; background: color-mix(in srgb, var(--paper) 94%, transparent); border: 1.5px solid var(--ink); color: var(--ink); cursor: default; user-select: text;
    backdrop-filter: blur(6px); animation: rise .35s var(--ease-out, ease-out) both; }
  @keyframes rise { from { opacity: 0; transform: translateY(8px); } }
  .x { position: absolute; top: 8px; right: 8px; width: 30px; height: 30px; background: none; border: 0; color: var(--ink); font-size: 22px; line-height: 1; cursor: pointer; }
  .x:hover { color: var(--accent); }
  .eyebrow { font: 500 10.5px 'IBM Plex Mono', monospace; letter-spacing: .18em; text-transform: uppercase; color: rgb(var(--ink-rgb) / .62); }

  .intro { left: 14px; bottom: 14px; width: min(390px, calc(100% - 28px)); padding: 20px 22px 16px; }
  .intro h1 { font-size: clamp(26px, 3.4vw, 36px); font-weight: 800; line-height: 1.04; letter-spacing: -.02em; margin: 10px 0 10px; text-wrap: balance; }
  .intro p { font-size: 14.5px; line-height: 1.5; margin: 0 0 14px; color: rgb(var(--ink-rgb) / .86); text-wrap: pretty; }
  .legend { list-style: none; display: flex; flex-wrap: wrap; gap: 6px 14px; margin: 0 0 10px; padding: 0; font: 500 11px 'IBM Plex Mono', monospace; text-transform: uppercase; letter-spacing: .06em; }
  .legend li { display: flex; align-items: center; gap: 5px; }
  .legend svg { width: 15px; height: 15px; }
  .legend path { fill: var(--ink); }
  .keys { display: flex; flex-wrap: wrap; gap: 4px 14px; font: 400 11px 'IBM Plex Mono', monospace; color: rgb(var(--ink-rgb) / .75); }
  .k { display: inline-block; width: 18px; height: 0; border-top: 2px dashed var(--inbound); vertical-align: middle; margin-right: 6px; }
  .k.out { border-color: var(--accent); }
  .k.fill { width: 9px; height: 9px; border: 0; background: var(--ink); }
  .hint { margin-top: 12px; padding-top: 10px; border-top: 1px dashed rgb(var(--ink-rgb) / .3); font: 400 10.5px/1.5 'IBM Plex Mono', monospace; color: rgb(var(--ink-rgb) / .6); }

  .panel { top: 0; right: 0; bottom: 0; width: min(400px, 100%); padding: 22px 22px 40px; overflow-y: auto; border-width: 0 0 0 1.5px; overscroll-behavior: contain; touch-action: pan-y; }
  .panel h2 { font-size: 32px; font-weight: 800; line-height: 1.05; letter-spacing: -.02em; margin: 8px 30px 4px 0; }
  .where { font: 500 11px 'IBM Plex Mono', monospace; text-transform: uppercase; letter-spacing: .08em; color: rgb(var(--ink-rgb) / .65); }
  .blurb { font-size: 14.5px; line-height: 1.5; margin: 12px 0 0; text-wrap: pretty; }
  .acts { display: flex; gap: 8px; margin: 16px 0 6px; }
  .acts a, .acts button { height: 36px; padding: 0 14px; display: inline-flex; align-items: center; border: 1.5px solid var(--ink); font: 600 13px 'Archivo', sans-serif; cursor: pointer; text-decoration: none; }
  .acts a { background: var(--ink); color: var(--paper); }
  .acts a:hover { background: var(--accent); border-color: var(--accent); color: var(--paper); }
  .acts button { background: none; color: var(--ink); }
  .acts button:hover { background: rgb(var(--ink-rgb) / .12); }
  h3 { display: flex; align-items: center; gap: 8px; margin: 26px 0 0; padding-bottom: 8px; border-bottom: 1.5px solid var(--ink); font: 500 11px 'IBM Plex Mono', monospace; letter-spacing: .16em; text-transform: uppercase; }
  h3 i { width: 18px; border-top: 2px dashed var(--inbound); }
  h3.out i { border-color: var(--accent); }
  h3 span { margin-left: auto; color: rgb(var(--ink-rgb) / .6); }
  .rel { list-style: none; margin: 0; padding: 0; }
  .rel li { padding: 11px 0 12px; border-bottom: 1px dashed rgb(var(--ink-rgb) / .22); transition: opacity .2s; }
  .rel li.mute { opacity: .35; }
  .who { padding: 0; background: none; border: 0; color: var(--ink); font: 700 16px 'Archivo', sans-serif; cursor: pointer; text-align: left; }
  .who:hover { color: var(--accent); }
  .deal { margin-top: 7px; padding-left: 10px; border-left: 2px solid rgb(var(--ink-rgb) / .3); }
  .meta { font: 500 9.5px 'IBM Plex Mono', monospace; letter-spacing: .08em; text-transform: uppercase; color: rgb(var(--ink-rgb) / .62); }
  .note { margin-top: 2px; font: 400 13px/1.45 Helvetica, Arial, sans-serif; color: rgb(var(--ink-rgb) / .88); }
  .note a { font: 500 10.5px 'IBM Plex Mono', monospace; color: var(--accent); white-space: nowrap; }

  @media (max-width: 820px) {
    .panel { top: auto; height: 58%; width: 100%; border-width: 1.5px 0 0; }
    .zoom { display: none; }
    .tools { left: 14px; }
    .intro { padding: 16px 16px 12px; }
    .intro p, .keys { display: none; }
  }
  @media (prefers-reduced-motion: reduce) { .link, aside { animation: none; } }
</style>
