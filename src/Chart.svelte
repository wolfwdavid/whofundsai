<script>
  // The home page: a wall poster you scroll. Four stacked bands (products, models, compute, capital), each
  // a set of straight dotted timelines with one organisation per row, newest first, over an engraved
  // octopus. Point at a marker to light up its deals; click, tap or press Enter to pin it and read them.
  import { tick } from 'svelte';
  import { U } from './lib/shim.js';

  let { c } = $props(); // { all, books, links, notes, open(id), sector(b) } from the app logic

  const BANDS = [
    { t: 'Products', cap: 'companies building on the models', groups: [
      { t: 'Coding', shape: 'circle', sectors: ['CODING'] },
      { t: 'Enterprise', shape: 'circle', sectors: ['ENTERPRISE & AGENTS', 'MISC'] },
      { t: 'Data', shape: 'circle', sectors: ['DATA & TOOLING'] },
      { t: 'Media', shape: 'circle', sectors: ['MEDIA GENERATION'] },
      { t: 'Consumer & health', shape: 'circle', sectors: ['SEARCH & CONSUMER', 'HEALTH & SCIENCE'] },
      { t: 'Robotics', shape: 'tri', sectors: ['ROBOTICS & AUTONOMY'] },
      { t: 'Defense', shape: 'tri', sectors: ['DEFENSE'] } ] },
    { t: 'Models', cap: 'labs that train foundation models', groups: [
      { t: 'Labs', shape: 'hex', sectors: ['FOUNDATION MODELS'] } ] },
    { t: 'Compute', cap: 'chips, clouds and the incumbents that own them', groups: [
      { t: 'Chips', shape: 'square', sectors: ['CHIPS'] },
      { t: 'Cloud', shape: 'square', sectors: ['CLOUD & COMPUTE'] },
      { t: 'Big tech', shape: 'block', sectors: ['BIG TECH'] } ] },
    { t: 'Capital', cap: 'the funds the money comes from', groups: [
      { t: 'Investors', shape: 'diamond', sectors: ['VENTURE CAPITAL'] },
      { t: 'State funds', shape: 'diamond', sectors: ['SOVEREIGN & STATE'] } ] }
  ];
  const SECTOR = { 'SOVEREIGN & STATE': 'State fund', 'VENTURE CAPITAL': 'Investor', 'BIG TECH': 'Big tech', 'CHIPS': 'Chips',
    'CLOUD & COMPUTE': 'Cloud', 'FOUNDATION MODELS': 'Lab', 'CODING': 'Coding', 'ENTERPRISE & AGENTS': 'Enterprise',
    'SEARCH & CONSUMER': 'Consumer', 'MEDIA GENERATION': 'Media', 'DATA & TOOLING': 'Data', 'HEALTH & SCIENCE': 'Health',
    'ROBOTICS & AUTONOMY': 'Robotics', 'DEFENSE': 'Defense' };
  const DEAL = { investment: 'Investment', acquisition: 'Acquisition', partnership: 'Partnership', compute: 'Compute deal', spinout: 'Spinout' };
  const ART = { w: 1500, h: 1667 }; // public/octopus.png

  function shapePath(shape, r) {
    if (shape === 'diamond') return `M0 ${-r}L${r} 0 0 ${r} ${-r} 0Z`;
    if (shape === 'block') { const s = r * 0.95; return `M${-s} ${-s}h${2 * s}v${2 * s}h${-2 * s}Z`; }
    if (shape === 'square') { const s = r * 0.8; return `M${-s} ${-s}h${2 * s}v${2 * s}h${-2 * s}Z`; }
    if (shape === 'hex') return 'M' + [0, 1, 2, 3, 4, 5].map((i) => (Math.cos(Math.PI / 3 * i) * r).toFixed(1) + ' ' + (Math.sin(Math.PI / 3 * i) * r).toFixed(1)).join('L') + 'Z';
    if (shape === 'tri') return `M0 ${-r}L${r * 0.95} ${r * 0.78} ${-r * 0.95} ${r * 0.78}Z`;
    return `M${-r} 0a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
  }

  // ---------- layout, in page pixels, for the current width ----------
  let w = $state(0);
  const L = $derived.by(() => {
    const W = Math.max(320, w), pad = W < 700 ? 16 : 40;
    const cols = Math.max(2, Math.min(8, Math.floor((W - pad * 2) / 172))), colW = (W - pad * 2) / cols;
    const row = W < 700 ? 44 : 34, big = Math.max(44, Math.min(118, W * 0.082)), head = big + 74;
    const by = {};
    for (const b of c.all) (by[c.sector(b)] = by[c.sector(b)] || []).push(b);
    const nodes = [], pos = {}, bands = [], rails = [], boxes = [];
    let y = 8;
    for (const band of BANDS) {
      // one running list per band: a boxed label, then that group's organisations, newest first
      const flow = [];
      for (const g of band.groups) {
        const list = g.sectors.flatMap((s) => by[s] || []).sort((p, q) => ((q.year || 0) - (p.year || 0)) || p.title.localeCompare(q.title));
        if (!list.length) continue;
        flow.push({ box: g.t });
        for (const b of list) flow.push({ b, shape: g.shape });
      }
      if (!flow.length) continue;
      let rows = Math.ceil(flow.length / cols);
      const place = (rows) => { // fill columns top to bottom; a label never sits alone at the foot of a column
        const out = []; let ci = 0, ri = 0;
        for (const it of flow) {
          if (ri >= rows || (it.box && ri === rows - 1)) { ci++; ri = 0; }
          out.push({ ...it, ci, ri }); ri++;
        }
        return out;
      };
      let placed = place(rows);
      while (placed[placed.length - 1].ci >= cols) placed = place(++rows);
      const y0 = y + head;
      bands.push({ t: band.t, cap: band.cap, y, big });
      const ext = {};
      for (const it of placed) {
        const x = pad + it.ci * colW + 14, yy = y0 + it.ri * row + row / 2;
        if (it.box) { boxes.push({ t: it.box, x: x - 12, y: yy - 13, w: Math.min(colW - 14, it.box.length * 9.2 + 26) }); continue; }
        const deg = it.b.in.length + it.b.out.length, max = Math.floor((colW - 40) / 7.1);
        const name = it.b.title.length > max ? it.b.title.slice(0, max - 1) + '…' : it.b.title;
        const n = { id: it.b.id, b: it.b, deg, x, y: yy, r: 4.6 + Math.sqrt(Math.min(deg, 60)) * 0.82, shape: it.shape,
          name, pw: Math.min(colW - 6, 36 + name.length * 7.4) };
        nodes.push(n); pos[n.id] = n;
        const e = ext[it.ci] || (ext[it.ci] = { x, a: yy, b: yy }); e.b = yy;
      }
      for (const k in ext) rails.push(ext[k]);
      y = y0 + rows * row + 40;
    }
    const H = y + 20, artW = Math.max(680, Math.min(1500, W * 0.94)), artH = artW * ART.h / ART.w;
    return { W, H, pad, colW, row, bands, rails, boxes, nodes, pos, art: { x: (W - artW) / 2, y: Math.max(40, (H - artH) * 0.42), w: artW, h: artH } };
  });

  const curve = (a, b) => {
    const dx = b.x - a.x, dy = b.y - a.y;
    if (Math.abs(dx) < 40) return `M${a.x} ${a.y}C${a.x - 70} ${a.y} ${b.x - 70} ${b.y} ${b.x} ${b.y}`;
    return `M${a.x} ${a.y}C${a.x + dx * 0.5} ${a.y} ${b.x - dx * 0.5} ${b.y} ${b.x} ${b.y}`;
  };

  // ---------- state ----------
  let hover = $state(null), sel = $state(null), filter = $state(null), q = $state('');
  let sheet, tools, panel;
  const active = $derived(hover || sel);
  const hasType = (from, to) => !filter || !c.notes || (c.notes[from + '|' + to] || []).some((d) => d.t === filter);
  const types = $derived(c.notes ? Object.keys(DEAL).filter((t) => Object.values(c.notes).some((ds) => ds.some((d) => d.t === t))) : []);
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
  // the side panel swaps to the left edge when the pinned marker would sit under it on the right
  const swap = $derived(!!picked && !!sheet && sheet.getBoundingClientRect().left + picked.x - 13 + picked.pw > document.documentElement.clientWidth - 400);
  const deals = (from, to) => (c.notes && c.notes[from + '|' + to]) || [];
  const dealDate = (d) => (/-/.test(d) ? new Date(d + '-01T00:00:00Z').toLocaleDateString('en-US', { timeZone: 'UTC', month: 'short', year: 'numeric' }) : d);
  const byDeg = (a, b) => (L.pos[b]?.deg || 0) - (L.pos[a]?.deg || 0);
  const about = (n) => `${n.b.title}, ${SECTOR[c.sector(n.b)] || 'organisation'}${n.b.year ? ', founded ' + n.b.year : ''}, ${n.b.in.length} backers, backs ${n.b.out.length}`;

  const still = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  // up to 860px wide the panel is a bottom sheet over the lower 62% of the window (see the CSS)
  const narrow = () => window.innerWidth <= 860, sheetTop = () => panel?.offsetTop ?? window.innerHeight * 0.38;
  const bar = () => (parseFloat(getComputedStyle(tools).top) || 0) + tools.offsetHeight; // the toolbar's foot once stuck
  function reveal(id) { // bring a marker to the middle of what the panel leaves visible
    const n = L.pos[id]; if (!n || !sheet) return;
    const at = narrow() ? (bar() + sheetTop()) / 2 : window.innerHeight * 0.42;
    const top = sheet.getBoundingClientRect().top + window.scrollY + n.y - at;
    window.scrollTo({ top: Math.max(0, top), behavior: still() ? 'auto' : 'smooth' });
  }
  const covered = (id) => { // on a narrow screen: behind the toolbar or the bottom sheet
    const y = sheet.getBoundingClientRect().top + L.pos[id].y;
    return narrow() && (y < bar() + L.row / 2 || y > sheetTop() - L.row / 2);
  };
  async function pick(id, scroll = true) {
    sel = id; q = ''; hover = null; byKey = false;
    await tick(); // the open panel is what gets measured, and what makes room to scroll the last rows clear of it
    if (scroll || covered(id)) reveal(id);
  }
  // opened from the keyboard, focus goes into the panel (it sits after every marker in tab order) and comes back on close
  let byKey = false;
  function key(e, id) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(id, false).then(() => { byKey = true; panel?.focus(); }); } }
  function close() { const back = byKey && sheet.querySelector('.node.sel'); sel = null; if (back) back.focus(); }
  $effect(() => {
    const onKey = (e) => { if (e.key === 'Escape') { if (q) q = ''; else close(); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });
</script>

<div class="wall">
  <header class="lead">
    <div class="eyebrow">Who funds AI</div>
    <h1>Every AI company has someone behind it.</h1>
    <p>{c.all.length} organisations and {c.links.length} links between them, each one a dated, sourced deal. Read it from the top down: products, the models under them, the compute under those, and the capital that feeds it all.</p>
    <ul class="legend" aria-label="What the markers mean">
      <li><svg viewBox="-10 -10 20 20" aria-hidden="true"><path d={shapePath('circle', 6)} /></svg>product</li>
      <li><svg viewBox="-10 -10 20 20" aria-hidden="true"><path d={shapePath('tri', 7)} /></svg>machines</li>
      <li><svg viewBox="-10 -10 20 20" aria-hidden="true"><path d={shapePath('hex', 7)} /></svg>lab</li>
      <li><svg viewBox="-10 -10 20 20" aria-hidden="true"><path d={shapePath('square', 7)} /></svg>compute</li>
      <li><svg viewBox="-10 -10 20 20" aria-hidden="true"><path d={shapePath('diamond', 7)} /></svg>funder</li>
      <li><svg viewBox="-10 -10 20 20" aria-hidden="true"><path class="hollow" d={shapePath('circle', 6)} /></svg>hollow = no backers on file</li>
      <li><i class="k in"></i>backed by</li>
      <li><i class="k out"></i>backs</li>
    </ul>
  </header>

  <div class="tools" bind:this={tools}>
    <div class="search">
      <label for="find">Find a company or investor</label>
      <input id="find" type="search" placeholder="Find a company or investor…" autocomplete="off" bind:value={q}
        onkeydown={(e) => { if (e.key === 'Enter' && found[0]) pick(found[0].id); }} />
      {#if found.length}
        <div class="found">
          {#each found as n}
            <button onclick={() => pick(n.id)}><b>{n.b.title}</b><span>{SECTOR[c.sector(n.b)] || ''}{n.b.author ? ' · ' + n.b.author : ''}</span></button>
          {/each}
        </div>
      {/if}
    </div>
    {#if types.length}
      <div class="chips" role="group" aria-label="Show one kind of deal">
        <button aria-pressed={!filter} onclick={() => (filter = null)}>All deals</button>
        {#each types as t}<button aria-pressed={filter === t} onclick={() => (filter = filter === t ? null : t)}>{DEAL[t]}</button>{/each}
      </div>
    {/if}
  </div>

  <!-- svelte-ignore a11y_no_static_element_interactions, a11y_click_events_have_key_events -->
  <div class="sheet" bind:this={sheet} bind:clientWidth={w} onclick={(e) => { if (!e.target.closest('.node')) sel = null; }}>
    {#if w}
      <svg width={L.W} height={L.H} role="group" aria-label="AI organisations by layer, with the deals between them">
        <image class="art" href={U('/octopus.png')} x={L.art.x} y={L.art.y} width={L.art.w} height={L.art.h} aria-hidden="true" />
        <g class:has-active={!!lit} class:has-filter={!!matchSet}>
          {#each L.bands as b}
            <line class="rule" x1={L.pad - 16} x2={L.W - L.pad + 16} y1={b.y} y2={b.y} />
            <text class="band" x={L.pad} y={b.y + b.big * 0.92 + 16} font-size={b.big}>{b.t}</text>
            <text class="band-cap" x={L.pad + 4} y={b.y + b.big + 46}>{b.cap}</text>
          {/each}
          {#each L.rails as r}<line class="rail" x1={r.x} x2={r.x} y1={r.a} y2={r.b} />{/each}
          {#each L.boxes as bx}
            <rect class="box" x={bx.x} y={bx.y} width={bx.w} height="26" />
            <text class="box-t" x={bx.x + 12} y={bx.y + 18}>{bx.t}</text>
          {/each}

          {#if lit}
            {#each lit.ins as id}<path class="link in" d={curve(L.pos[id], lit.n)} />{/each}
            {#each lit.outs as id}<path class="link out" d={curve(lit.n, L.pos[id])} />{/each}
          {/if}

          {#each L.nodes as n (n.id)}
            <g class="node" class:on={lit && lit.n.id === n.id} class:nb={lit && lit.set.has(n.id)} class:off={matchSet && !matchSet.has(n.id)} class:sel={sel === n.id}
              transform="translate({n.x} {n.y})" role="button" tabindex="0" aria-label={about(n)} aria-pressed={sel === n.id}
              onpointerenter={(e) => { if (e.pointerType === 'mouse') hover = n.id; }}
              onpointerleave={() => { if (hover === n.id) hover = null; }}
              onfocus={() => (hover = n.id)} onblur={() => { if (hover === n.id) hover = null; }}
              onclick={() => pick(n.id, false)} onkeydown={(e) => key(e, n.id)}>
              <rect class="hit" x="-14" y={-L.row / 2} width={L.colW - 4} height={L.row} />
              <rect class="plate" x="-13" y="-13" width={n.pw} height="29" />
              <path class="mark" class:solid={n.b.in.length > 0} d={shapePath(n.shape, n.r)} />
              <text class="lab" x="17" y="-1">{n.name}</text>
              <text class="sub" x="17" y="12">{n.b.year ? '(' + n.b.year + ')' : ''}</text>
              <title>{n.b.title}</title>
            </g>
          {/each}
        </g>
      </svg>
    {/if}
  </div>

  <p class="credit">Octopus: Comingio Merculiano, from G. Jatta, <i>I Cefalopodi viventi nel Golfo di Napoli</i> (1896). Public domain, via Wikimedia Commons.</p>

  {#if picked}
    {@const b = picked.b}
    <aside class="panel" class:left={swap} bind:this={panel} tabindex="-1" aria-label={b.title}>
      <button class="x" aria-label="Close" onclick={close}>×</button>
      <div class="eyebrow">{SECTOR[c.sector(b)] || 'Organisation'}{b.year ? ' · founded ' + b.year : ''}</div>
      <h2>{b.title}</h2>
      {#if b.author}<div class="where">{b.author}</div>{/if}
      {#if b.synopsis}<p class="blurb">{b.synopsis}</p>{/if}
      <div class="acts">
        <a class="open" href={U('/' + b.id)} onclick={(e) => { e.preventDefault(); c.open(b.id); }}>Open its page →</a>
        <button onclick={() => reveal(b.id)}>Show on the wall</button>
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
  .wall { --display: 'Open Sans', Helvetica, Arial, sans-serif; --mono: 'IBM Plex Mono', monospace; position: relative; background: var(--paper); color: var(--ink); font-family: var(--display); }

  .lead { max-width: 760px; padding: 44px 40px 8px; }
  .eyebrow { font: 500 11px var(--mono); letter-spacing: .18em; text-transform: uppercase; color: rgb(var(--ink-rgb) / .7); }
  .lead h1 { font-size: clamp(30px, 5vw, 56px); font-weight: 800; line-height: 1.02; letter-spacing: -.02em; margin: 12px 0 14px; text-wrap: balance; }
  .lead p { font-size: 17px; line-height: 1.55; margin: 0 0 18px; color: rgb(var(--ink-rgb) / .88); text-wrap: pretty; }
  .legend { list-style: none; display: flex; flex-wrap: wrap; gap: 8px 18px; margin: 0; padding: 0; font: 500 11.5px var(--mono); text-transform: uppercase; letter-spacing: .06em; color: rgb(var(--ink-rgb) / .86); }
  .legend li { display: flex; align-items: center; gap: 6px; }
  .legend svg { width: 15px; height: 15px; }
  .legend path { fill: var(--ink); stroke: var(--ink); stroke-width: 1.5; }
  .legend .hollow { fill: var(--paper); }
  .k { display: inline-block; width: 20px; border-top: 2px dashed var(--inbound); }
  .k.out { border-color: var(--accent); }

  .tools { position: sticky; top: var(--hdr-vis, 0px); z-index: 20; display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; padding: 12px 40px; margin-top: 18px;
    background: color-mix(in srgb, var(--paper) 92%, transparent); backdrop-filter: blur(8px); border-top: 1.5px solid var(--ink); border-bottom: 1.5px solid var(--ink); }
  .search { position: relative; flex: 0 1 340px; }
  .search label { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  input { width: 100%; height: 44px; box-sizing: border-box; padding: 0 14px; font: 500 16px var(--display); color: var(--ink); background: var(--paper); border: 1.5px solid var(--ink); border-radius: 0; }
  input::placeholder { color: rgb(var(--ink-rgb) / .6); }
  input:focus-visible, button:focus-visible, a:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
  .found { position: absolute; top: 48px; left: 0; right: 0; background: var(--card); border: 1.5px solid var(--ink); max-height: 60vh; overflow: auto; }
  .found button { display: flex; flex-direction: column; gap: 2px; width: 100%; min-height: 44px; padding: 9px 12px; text-align: left; background: none; border: 0; border-bottom: 1px solid rgb(var(--ink-rgb) / .16); color: var(--ink); cursor: pointer; font: inherit; }
  .found button:hover, .found button:first-child { background: rgb(var(--ink-rgb) / .1); }
  .found b { font-size: 15px; }
  .found span { font: 400 11px var(--mono); color: rgb(var(--ink-rgb) / .7); text-transform: uppercase; letter-spacing: .06em; }
  .chips { display: flex; flex-wrap: wrap; gap: 8px; }
  .chips button { min-height: 44px; padding: 0 14px; background: var(--paper); color: var(--ink); border: 1.5px solid var(--ink); font: 500 11.5px var(--mono); letter-spacing: .1em; text-transform: uppercase; cursor: pointer; transition: background .18s, color .18s; }
  .chips button:hover { background: rgb(var(--ink-rgb) / .14); }
  .chips button[aria-pressed='true'] { background: var(--ink); color: var(--paper); }

  .sheet { overflow: hidden; }
  svg { display: block; }
  .art { opacity: .66; pointer-events: none; }
  .rule { stroke: rgb(var(--ink-rgb) / .75); stroke-width: 1.5; stroke-dasharray: 8 7; }
  .band { font-weight: 800; letter-spacing: -.025em; fill: var(--ink); paint-order: stroke; stroke: var(--paper); stroke-width: 10px; stroke-linejoin: round; }
  .band-cap { font-size: 16px; font-style: italic; fill: rgb(var(--ink-rgb) / .86); paint-order: stroke; stroke: var(--paper); stroke-width: 6px; stroke-linejoin: round; }
  .rail { stroke: rgb(var(--ink-rgb) / .55); stroke-width: 1.2; stroke-dasharray: 1.5 4.5; }
  .box { fill: var(--paper); stroke: var(--ink); stroke-width: 1.5; }
  .box-t { font-size: 14px; font-weight: 700; fill: var(--ink); }

  .link { fill: none; stroke-width: 2; stroke-dasharray: 6 5; animation: flow 1.1s linear infinite; pointer-events: none; }
  .link.in { stroke: var(--inbound); }
  .link.out { stroke: var(--accent); }
  @keyframes flow { to { stroke-dashoffset: -22; } }

  .node { cursor: pointer; outline: none; transition: opacity .2s; }
  .hit { fill: transparent; }
  .plate { fill: var(--paper); opacity: .84; }
  .mark { fill: var(--paper); stroke: var(--ink); stroke-width: 1.8; transition: fill .15s, stroke .15s; }
  .mark.solid { fill: var(--ink); }
  .lab { font-size: 12.5px; font-weight: 700; fill: var(--ink); }
  .sub { font: 400 10.5px var(--display); fill: rgb(var(--ink-rgb) / .82); }
  .has-active .node:not(.nb), .has-filter .node.off { opacity: .28; }
  .node:hover .mark, .node.on .mark, .node.sel .mark { stroke: var(--accent); fill: var(--accent); }
  .node.sel .lab, .node.on .lab { fill: var(--accent); }
  .node:focus-visible .hit { stroke: var(--accent); stroke-width: 2; }

  .credit { margin: 0; padding: 18px 40px 40px; font: 400 11.5px/1.5 var(--mono); color: rgb(var(--ink-rgb) / .7); }

  .panel { position: fixed; z-index: 30; top: var(--hdr-vis, 0px); right: 0; bottom: 0; width: min(400px, 100%); box-sizing: border-box; padding: 22px 22px 40px; overflow-y: auto; overscroll-behavior: contain;
    background: color-mix(in srgb, var(--paper) 96%, transparent); backdrop-filter: blur(8px); border-left: 1.5px solid var(--ink); animation: slide .26s var(--ease-out, ease-out) both; }
  @keyframes slide { from { opacity: 0; transform: translateX(16px); } }
  .panel:focus { outline: none; }
  .x { position: absolute; top: 4px; right: 4px; width: 44px; height: 44px; background: none; border: 0; color: var(--ink); font-size: 24px; line-height: 1; cursor: pointer; }
  .x:hover { color: var(--accent); }
  .panel h2 { font-size: 32px; font-weight: 800; line-height: 1.05; letter-spacing: -.02em; margin: 8px 34px 4px 0; }
  .where { font: 500 11.5px var(--mono); text-transform: uppercase; letter-spacing: .08em; color: rgb(var(--ink-rgb) / .72); }
  .blurb { font-size: 15px; line-height: 1.5; margin: 12px 0 0; text-wrap: pretty; }
  .acts { display: flex; flex-wrap: wrap; gap: 8px; margin: 16px 0 6px; }
  .acts a, .acts button { min-height: 44px; padding: 0 16px; display: inline-flex; align-items: center; border: 1.5px solid var(--ink); font: 700 14px var(--display); cursor: pointer; text-decoration: none; transition: background .18s; }
  .acts a { background: var(--ink); color: var(--paper); }
  .acts a:hover { background: var(--accent); border-color: var(--accent); color: var(--paper); }
  .acts button { background: none; color: var(--ink); }
  .acts button:hover { background: rgb(var(--ink-rgb) / .14); }
  h3 { display: flex; align-items: center; gap: 8px; margin: 26px 0 0; padding-bottom: 8px; border-bottom: 1.5px solid var(--ink); font: 500 11.5px var(--mono); letter-spacing: .16em; text-transform: uppercase; }
  h3 i { width: 20px; border-top: 2px dashed var(--inbound); }
  h3.out i { border-color: var(--accent); }
  h3 span { margin-left: auto; color: rgb(var(--ink-rgb) / .7); }
  .rel { list-style: none; margin: 0; padding: 0; }
  .rel li { padding: 8px 0 12px; border-bottom: 1px dashed rgb(var(--ink-rgb) / .28); transition: opacity .2s; }
  .rel li.mute { opacity: .4; }
  .who { min-height: 36px; padding: 0; background: none; border: 0; color: var(--ink); font: 700 16px var(--display); cursor: pointer; text-align: left; }
  .who:hover { color: var(--accent); }
  .deal { margin-top: 5px; padding-left: 10px; border-left: 2px solid rgb(var(--ink-rgb) / .35); }
  .meta { font: 500 10.5px var(--mono); letter-spacing: .08em; text-transform: uppercase; color: rgb(var(--ink-rgb) / .72); }
  .note { margin-top: 2px; font: 400 14px/1.5 var(--display); color: rgb(var(--ink-rgb) / .9); }
  .note a { font: 500 11.5px var(--mono); color: var(--accent); white-space: nowrap; }

  @media (min-width: 861px) { .panel.left { left: 0; right: auto; border-left: 0; border-right: 1.5px solid var(--ink); } }
  @media (max-width: 860px) {
    .wall:has(.panel) { padding-bottom: 62dvh; }
    .panel { top: auto; height: 62dvh; width: 100%; border-left: 0; border-top: 1.5px solid var(--ink); animation-name: rise; }
    @keyframes rise { from { opacity: 0; transform: translateY(16px); } }
  }
  @media (max-width: 700px) {
    .lead { padding: 28px 16px 4px; }
    .tools { padding: 10px 16px; }
    .search { flex-basis: 100%; }
    .chips { flex-wrap: nowrap; overflow-x: auto; margin: 0 -16px; padding: 0 16px; scrollbar-width: none; }
    .chips button { flex: none; }
    .credit { padding: 16px 16px 32px; }
  }
  @media (prefers-reduced-motion: reduce) { .link, .panel { animation: none; } .node, .mark, .chips button { transition: none; } }
</style>
