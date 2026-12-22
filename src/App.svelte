<!-- Generated from tools/template.html by tools/convert-template.mjs — edit those, not this file. -->
<svelte:options preserveWhitespace={true} />
<script>
  import { onMount, flushSync } from 'svelte';
  import V from './V.svelte';
  import Chart from './Chart.svelte';
  import { createApp } from './lib/app.js';
  import { U, S, hc, cx, arr, ref } from './lib/shim.js';

  let ver = $state(0);
  const app = createApp();
  const v = $derived((ver, app.renderVals()));

  onMount(() => {
    app.$$render = () => { ver++; flushSync(); };
    app.componentDidMount();
    return () => app.componentWillUnmount();
  });
</script>


<div style="min-height:100dvh;">

  {#if v.showChrome}
  <div class="bj-hdr" style="position:sticky;top:0;z-index:60;background:var(--paper);border-bottom:1.5px solid var(--ink);padding-top:env(safe-area-inset-top);">
    <div style={S(v.hdrRow)}>
      <button onclick={v.goHome} aria-label="WhoFundsAI home" style="display:flex;align-items:center;gap:10px;background:none;border:none;cursor:pointer;padding:0;flex:none;">
        <svg width="36" height="21" viewBox="0 0 62 36" style="overflow:visible;">
          <path id="bj-hdr-arc" d="M4 30 Q 30 -8 58 23" fill="none" stroke="var(--ink)" stroke-width="2" stroke-dasharray="3 3.4"></path>
          <path d="M4 30 Q 30 -8 58 23" fill="none" stroke="var(--paper)" stroke-width="5.5" pathLength="100" stroke-dasharray="100" stroke-dashoffset="0">
            <animate attributeName="stroke-dashoffset" values="0;-100" begin="0.25s" dur="1.4s" fill="freeze" calcMode="spline" keySplines="0.45 0 0.55 1"></animate>
          </path>
          <circle cx="4" cy="30" r="2.4" fill="var(--ink)"></circle>
          <g opacity="0">
            <rect x="-4" y="-5.8" width="8" height="11.6" fill="var(--paper)" stroke="var(--ink)" stroke-width="1.9"></rect>
            <line x1="-1.7" y1="-5.8" x2="-1.7" y2="5.8" stroke="var(--ink)" stroke-width="1.5"></line>
            <animate attributeName="opacity" values="0;1" begin="0.25s" dur="0.01s" fill="freeze"></animate>
            <animateMotion begin="0.25s" dur="1.4s" rotate="auto" fill="freeze" calcMode="spline" keyPoints="0;1" keyTimes="0;1" keySplines="0.45 0 0.55 1">
              <mpath href="#bj-hdr-arc"></mpath>
            </animateMotion>
          </g>
        </svg>
        <span style={S(v.hdrWord)}>WhoFundsAI</span>
      </button>
      <div style={S(v.hdrSpacer)}></div>
      {#if v.showHeaderSearch}
        <div style={S(v.hdrSearchWrap)}>
          <input value={v.q ?? ''} oninput={v.onQ} onkeydown={v.onKey} onfocus={v.onFocusHeader} onblur={v.onBlur} placeholder={v.hdrPh} aria-label="Search a company or investor" style={S(v.hdrInput)}>
          {#if v.showHeaderSuggest}
            <div class="sg-pop" style="position:absolute;top:46px;right:0;width:min(380px, calc(100vw - 40px));background:var(--card);border:1.5px solid var(--ink);border-radius:14px;box-shadow:0 18px 40px rgb(var(--ink-rgb) / .18);overflow:hidden;z-index:80;">
              {#each arr(v.suggestions) as s}
                <button onmousedown={s?.go} onmouseenter={s?.hover} class={s?.cls}><span class="sg-cv"><V n={s?.cv} /></span><span class="sg-t"><span class="t"><V n={s?.title} /></span><span class="a"><V n={s?.author} /></span></span><span class="s"><V n={s?.sub} /></span></button>
              {/each}
            </div>
          {/if}
        </div>
      {/if}
      {#if v.navText}
        <div style="display:flex;align-items:center;">
          <button onclick={v.goNetwork} style={S(v.navBtnNetwork)} class={hc("color:var(--accent);")}>Map</button>
          <button onclick={v.goNew} style={S(v.navBtnNew)} class={hc("color:var(--accent);")}>Deals</button>
          <button onclick={v.goStats} style={S(v.navBtnStats)} class={hc("color:var(--accent);")}>Stats</button>
          <button onclick={v.goAbout} style={S(v.navBtnAbout)} class={hc("color:var(--accent);")}>About</button>
        </div>
      {/if}
      {#if v.navIcons}
        <div style="display:flex;gap:2px;">
          <button onclick={v.goNetwork} title="Network" aria-label="Network" style={S(v.hdrNavBtnNetwork)} class={hc("opacity:1;color:var(--accent);")}>
            <svg width="15" height="15" viewBox="0 0 16 16"><circle cx="3" cy="12" r="2" fill="none" stroke="currentColor" stroke-width="1.5"></circle><circle cx="8" cy="4" r="2" fill="none" stroke="currentColor" stroke-width="1.5"></circle><circle cx="13" cy="11" r="2" fill="none" stroke="currentColor" stroke-width="1.5"></circle><line x1="4.2" y1="10.4" x2="6.9" y2="5.7" stroke="currentColor" stroke-width="1.5"></line><line x1="9.5" y1="5.4" x2="11.7" y2="9.6" stroke="currentColor" stroke-width="1.5"></line></svg>
          </button>
          <button onclick={v.goStats} title="Stats" aria-label="Stats" style={S(v.hdrNavBtnStats)} class={hc("opacity:1;color:var(--accent);")}>
            <svg width="15" height="15" viewBox="0 0 16 16"><rect x="2" y="9" width="3" height="5" fill="currentColor"></rect><rect x="6.5" y="5" width="3" height="9" fill="currentColor"></rect><rect x="11" y="2" width="3" height="12" fill="currentColor"></rect></svg>
          </button>
          <button onclick={v.goAbout} title="About" aria-label="About" style={S(v.hdrNavBtnAbout)} class={hc("opacity:1;color:var(--accent);")}>
            <svg width="15" height="15" viewBox="0 0 16 16"><circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" stroke-width="1.5"></circle><text x="8" y="11" text-anchor="middle" font-size="8.5" font-family="Helvetica, Arial, sans-serif" font-weight="bold" fill="currentColor">?</text></svg>
          </button>
        </div>
      {/if}
    </div>
  </div>
  {/if}

  {#if v.pgChart}<Chart c={v.chart} />{/if}

  {#if v.pgHome}
    <div data-screen-label="Home" style="position:relative;min-height:100dvh;overflow:hidden;">
      <div data-wall="1" style={S(v.wallStyle)}>
        {#each arr(v.wallCovers) as w}
          <div onclick={w?.go} data-bk={w?.id} style={S(w?.wrap)} class={hc("z-index:80;")}>
            <div data-hb="1" style={S(w?.inner)} class={hc("transform:translateY(-8px) scale(1.1);box-shadow:0 16px 34px rgb(var(--ink-rgb) / .3);")}>
              <V n={w?.cv} />
            </div>
          </div>
        {/each}
      </div>
      <div style={S(v.wallFade)}></div>
      {#if v.hxCompare}
        <div class="hx-switch" style="position:fixed;z-index:20;">Home
          <a href={U("/?home=classic")} class="on">Classic</a><a href={U("/?home=a")}>A</a><a href={U("/?home=b")}>B</a><a href={U("/?home=c")}>C</a>
        </div>
      {/if}
      <div style={S(v.heroCenter)}>
        <div style={S(v.heroCard)}>
          <div style={S(v.heroArc)}>
            <svg viewBox="0 0 300 44" style="width:100%;max-width:470px;height:auto;display:block;overflow:visible;">
              <path id="bj-home-arc" d="M4 38 Q77 -20 150 38 Q192 2 235 38 Q264 16 292 38" fill="none" stroke="var(--ink)" stroke-width="1.4" stroke-dasharray="2.4 3"></path>
              <path d="M4 38 Q77 -20 150 38 Q192 2 235 38 Q264 16 292 38" fill="none" stroke="var(--card)" stroke-width="4.5" pathLength="100" stroke-dasharray="100" stroke-dashoffset="0">
                <animate attributeName="stroke-dashoffset" values="0;-50;-80;-100;-100" keyTimes="0;0.275;0.44;0.55;1" begin="0.6s" dur="5s" repeatCount="indefinite" calcMode="spline" keySplines="0.2 0.6 0.8 0.4;0.2 0.6 0.8 0.4;0.2 0.6 0.8 0.4;0 0 1 1"></animate>
              </path>
              <circle cx="4" cy="38" r="2.1" fill="var(--ink)"></circle>
              <circle cx="150" cy="38" r="2.1" fill="var(--ink)" opacity="0">
                <animate attributeName="opacity" values="0;0;1;1" keyTimes="0;0.275;0.29;1" begin="0.6s" dur="5s" repeatCount="indefinite"></animate>
              </circle>
              <circle cx="235" cy="38" r="2.1" fill="var(--ink)" opacity="0">
                <animate attributeName="opacity" values="0;0;1;1" keyTimes="0;0.44;0.455;1" begin="0.6s" dur="5s" repeatCount="indefinite"></animate>
              </circle>
              <g opacity="0">
                <rect x="-4.5" y="-6.5" width="9" height="13" fill="var(--card)" stroke="var(--ink)" stroke-width="1.5"></rect>
                <line x1="-2" y1="-6.5" x2="-2" y2="6.5" stroke="var(--ink)" stroke-width="1.2"></line>
                <animate attributeName="opacity" values="0;1" begin="0.6s" dur="0.01s" fill="freeze"></animate>
                <animateMotion begin="0.6s" dur="5s" repeatCount="indefinite" rotate="auto" calcMode="spline" keyPoints="0;0.5;0.8;1;1" keyTimes="0;0.275;0.44;0.55;1" keySplines="0.2 0.6 0.8 0.4;0.2 0.6 0.8 0.4;0.2 0.6 0.8 0.4;0 0 1 1">
                  <mpath href="#bj-home-arc"></mpath>
                </animateMotion>
              </g>
            </svg>
          </div>
          <h1 style={S(v.heroH1)}>Every AI company<br>has someone behind it.</h1>
          <p style={S(v.heroP)}>WhoFundsAI maps AI companies, the investors behind them, and the deals that tie them together. Every link is a dated, sourced deal.<V n={v.introTail} /></p>
          <div style={S(v.heroSearchWrap)}>
            <input value={v.q ?? ''} oninput={v.onQ} onkeydown={v.onKey} onfocus={v.onFocusHome} onblur={v.onBlur} placeholder={v.homePlaceholder} style="width:100%;height:56px;border:1.5px solid var(--ink);border-radius:999px;padding:0 26px;font-size:16.5px;background:var(--paper);color:var(--ink);font-family:inherit;box-sizing:border-box;box-shadow:0 4px 0 rgb(var(--ink-rgb) / .9);">
            {#if v.showHomeSuggest}
              <div class="sg-pop" style="position:absolute;top:64px;left:0;right:0;background:var(--card);border:1.5px solid var(--ink);border-radius:16px;box-shadow:0 18px 40px rgb(var(--ink-rgb) / .2);overflow:hidden;z-index:80;text-align:left;">
                {#each arr(v.suggestions) as s}
                  <button onmousedown={s?.go} onmouseenter={s?.hover} class={s?.cls}><span class="sg-cv"><V n={s?.cv} /></span><span class="sg-t"><span class="t"><V n={s?.title} /></span><span class="a"><V n={s?.author} /></span></span><span class="s"><V n={s?.sub} /></span></button>
                {/each}
              </div>
            {/if}
          </div>
          {#if v.notMobile}
            <div style="display:flex;align-items:center;justify-content:center;gap:8px;margin-top:30px;">
              <span style="font-family:'IBM Plex Mono',monospace;font-size:10.5px;letter-spacing:.16em;text-transform:uppercase;color:var(--mut);">Places to start</span>
              <button onclick={v.shuffleChips} title="Shuffle suggestions" style={S(v.shuffleBtn)} class={hc("opacity:1;border-color:var(--ink);")}>
                <svg width="14" height="14" viewBox="0 0 16 16"><path d="M1.5 4.5 H5 L11 11.5 H13" fill="none" stroke="currentColor" stroke-width="1.6"></path><path d="M1.5 11.5 H5 L11 4.5 H13" fill="none" stroke="currentColor" stroke-width="1.6"></path><polygon points="12.4,2.4 16,4.5 12.4,6.6" fill="currentColor"></polygon><polygon points="12.4,9.4 16,11.5 12.4,13.6" fill="currentColor"></polygon></svg>
              </button>
            </div>
          {/if}
          <div style={S(v.chipsRow)}>
            {#each arr(v.chips) as ch}
              <button onclick={ch?.go} style="border:1.5px solid var(--ink);background:var(--card);border-radius:999px;padding:8px 16px;font-size:13px;cursor:pointer;font-family:inherit;" class={hc("background:var(--ink);color:var(--paper);")}><V n={ch?.label} /></button>
            {/each}
            {#if v.isMobile}
              <button onclick={v.shuffleChips} title="Shuffle suggestions" style={S(v.shuffleBtn)} class={hc("opacity:1;border-color:var(--ink);")}>
                <svg width="14" height="14" viewBox="0 0 16 16"><path d="M1.5 4.5 H5 L11 11.5 H13" fill="none" stroke="currentColor" stroke-width="1.6"></path><path d="M1.5 11.5 H5 L11 4.5 H13" fill="none" stroke="currentColor" stroke-width="1.6"></path><polygon points="12.4,2.4 16,4.5 12.4,6.6" fill="currentColor"></polygon><polygon points="12.4,9.4 16,11.5 12.4,13.6" fill="currentColor"></polygon></svg>
              </button>
            {/if}
          </div>
          <div style={S(v.homeIconsRow)}>
            <button onclick={v.goNetwork} title="Network" aria-label="Network" style={S(v.homeNavBtn)} class={hc("opacity:1;border-color:var(--ink);")}>
              <svg width="16" height="16" viewBox="0 0 16 16"><circle cx="3" cy="12" r="2" fill="none" stroke="currentColor" stroke-width="1.5"></circle><circle cx="8" cy="4" r="2" fill="none" stroke="currentColor" stroke-width="1.5"></circle><circle cx="13" cy="11" r="2" fill="none" stroke="currentColor" stroke-width="1.5"></circle><line x1="4.2" y1="10.4" x2="6.9" y2="5.7" stroke="currentColor" stroke-width="1.5"></line><line x1="9.5" y1="5.4" x2="11.7" y2="9.6" stroke="currentColor" stroke-width="1.5"></line></svg>
            </button>
            <button onclick={v.goStats} title="Stats" aria-label="Stats" style={S(v.homeNavBtn)} class={hc("opacity:1;border-color:var(--ink);")}>
              <svg width="16" height="16" viewBox="0 0 16 16"><rect x="2" y="9" width="3" height="5" fill="currentColor"></rect><rect x="6.5" y="5" width="3" height="9" fill="currentColor"></rect><rect x="11" y="2" width="3" height="12" fill="currentColor"></rect></svg>
            </button>
            <button onclick={v.goAbout} title="About" aria-label="About" style={S(v.homeNavBtn)} class={hc("opacity:1;border-color:var(--ink);")}>
              <svg width="16" height="16" viewBox="0 0 16 16"><circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" stroke-width="1.5"></circle><text x="8" y="11" text-anchor="middle" font-size="8.5" font-family="Helvetica, Arial, sans-serif" font-weight="bold" fill="currentColor">?</text></svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  {/if}

  {#if v.pgHomeX}
    <div data-screen-label="Home" class={v.hxClass} use:ref={v.hxRootRef}>
      <div class="hx-stage" use:ref={v.hxStageRef} aria-hidden="true"></div>
      <div class="hx-vignette"></div>
      <div class="hx-hero" data-hx-band="1">
        <div class="hx-card">
          <div class="hx-x"><div>
            <div class="hx-arc">
              <svg viewBox="0 0 300 44" style="width:100%;height:auto;display:block;overflow:visible;">
                <path id="bj-hx-arc" d="M4 38 Q77 -20 150 38 Q192 2 235 38 Q264 16 292 38" fill="none" stroke="var(--ink)" stroke-width="1.4" stroke-dasharray="2.4 3"></path>
                <path d="M4 38 Q77 -20 150 38 Q192 2 235 38 Q264 16 292 38" fill="none" stroke="var(--card)" stroke-width="4.5" pathLength="100" stroke-dasharray="100" stroke-dashoffset="0">
                  <animate attributeName="stroke-dashoffset" values="0;-50;-80;-100;-100" keyTimes="0;0.275;0.44;0.55;1" begin="0.6s" dur="5s" repeatCount="indefinite" calcMode="spline" keySplines="0.2 0.6 0.8 0.4;0.2 0.6 0.8 0.4;0.2 0.6 0.8 0.4;0 0 1 1"></animate>
                </path>
                <circle cx="4" cy="38" r="2.1" fill="var(--ink)"></circle>
                <g opacity="0">
                  <rect x="-4.5" y="-6.5" width="9" height="13" fill="var(--card)" stroke="var(--ink)" stroke-width="1.5"></rect>
                  <line x1="-2" y1="-6.5" x2="-2" y2="6.5" stroke="var(--ink)" stroke-width="1.2"></line>
                  <animate attributeName="opacity" values="0;1" begin="0.6s" dur="0.01s" fill="freeze"></animate>
                  <animateMotion begin="0.6s" dur="5s" repeatCount="indefinite" rotate="auto" calcMode="spline" keyPoints="0;0.5;0.8;1;1" keyTimes="0;0.275;0.44;0.55;1" keySplines="0.2 0.6 0.8 0.4;0.2 0.6 0.8 0.4;0.2 0.6 0.8 0.4;0 0 1 1">
                    <mpath href="#bj-hx-arc"></mpath>
                  </animateMotion>
                </g>
              </svg>
            </div>
            <h1 class="hx-h1">Every AI company<br>has someone behind it.</h1>
            <p class="hx-p"><V n={v.hxIntro} /></p>
          </div></div>
          <div>
            <div class="hx-bar">
              <button class="hx-logo" onclick={v.hxExpand} aria-label="Show intro" title="Back to the intro">
                <svg width="36" height="21" viewBox="0 0 62 36" style="overflow:visible;flex:none;"><path d="M4 30 Q 30 -8 58 23" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="3 3.4"></path><circle cx="4" cy="30" r="2.4" fill="currentColor"></circle><g transform="translate(57 22) rotate(38)"><rect x="-4" y="-5.8" width="8" height="11.6" fill="var(--card)" stroke="currentColor" stroke-width="1.9"></rect></g></svg>
                <span>WhoFundsAI</span>
              </button>
              <div class="hx-search">
                <input value={v.q ?? ''} oninput={v.onQ} onkeydown={v.onKey} onfocus={v.onFocusHx} onblur={v.onBlurHx} placeholder={v.homePlaceholder} aria-label="Search a company or investor">
                <button class="hx-shuf" onclick={v.shuffleChips} title="Shuffle the wall" aria-label="Shuffle the wall">
                  <svg width="16" height="16" viewBox="0 0 16 16"><path d="M1.5 4.5 H5 L11 11.5 H13" fill="none" stroke="currentColor" stroke-width="1.6"></path><path d="M1.5 11.5 H5 L11 4.5 H13" fill="none" stroke="currentColor" stroke-width="1.6"></path><polygon points="12.4,2.4 16,4.5 12.4,6.6" fill="currentColor"></polygon><polygon points="12.4,9.4 16,11.5 12.4,13.6" fill="currentColor"></polygon></svg>
                </button>
                {#if v.showHomeSuggest}
                  <div class="hx-sugg sg-pop" data-hx-sugg="1">
                    {#each arr(v.suggestions) as s}
                      <button onmousedown={s?.go} onmouseenter={s?.hover} class={s?.cls}><span class="sg-cv"><V n={s?.cv} /></span><span class="sg-t"><span class="t"><V n={s?.title} /></span><span class="a"><V n={s?.author} /></span></span><span class="s"><V n={s?.sub} /></span></button>
                    {/each}
                  </div>
                {/if}
              </div>
            </div>
            <div class="hx-x"><div>
              <div class="hx-chips">
                <span class="lbl">Places to start</span>
                {#each arr(v.chips) as ch}
                  <button onclick={ch?.go}><V n={ch?.label} /></button>
                {/each}
              </div>
            </div></div>
          </div>
        </div>
      </div>
      <div class="hx-nav">
        <button onclick={v.goNetwork} aria-label="Network"><svg width="16" height="16" viewBox="0 0 16 16"><circle cx="3" cy="12" r="2" fill="none" stroke="currentColor" stroke-width="1.5"></circle><circle cx="8" cy="4" r="2" fill="none" stroke="currentColor" stroke-width="1.5"></circle><circle cx="13" cy="11" r="2" fill="none" stroke="currentColor" stroke-width="1.5"></circle><line x1="4.2" y1="10.4" x2="6.9" y2="5.7" stroke="currentColor" stroke-width="1.5"></line><line x1="9.5" y1="5.4" x2="11.7" y2="9.6" stroke="currentColor" stroke-width="1.5"></line></svg><span class="lbl">Network</span></button>
        <button onclick={v.goStats} aria-label="Stats"><svg width="16" height="16" viewBox="0 0 16 16"><rect x="2" y="9" width="3" height="5" fill="currentColor"></rect><rect x="6.5" y="5" width="3" height="9" fill="currentColor"></rect><rect x="11" y="2" width="3" height="12" fill="currentColor"></rect></svg><span class="lbl">Stats</span></button>
        <button onclick={v.goAbout} aria-label="About"><svg width="16" height="16" viewBox="0 0 16 16"><circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" stroke-width="1.5"></circle><text x="8" y="11" text-anchor="middle" font-size="8.5" font-family="Helvetica, Arial, sans-serif" font-weight="bold" fill="currentColor">?</text></svg><span class="lbl">About</span></button>
      </div>
      <div class="hx-hint"><i></i><V n={v.hxHint} /></div>
      {#if v.hxShowSwitch}
        <div class="hx-switch" data-nodrag="1">Home
          <a href={U("/?home=classic")} class={v.hxSw0}>Classic</a><a href={U("/?home=a")} class={v.hxSwA}>A</a><a href={U("/?home=b")} class={v.hxSwB}>B</a><a href={U("/?home=c")} class={v.hxSwC}>C</a>
        </div>
      {/if}
    </div>
  {/if}

  {#if v.pgBook}
    <div data-screen-label="Book page" class="bk" style="max-width:1240px;margin:0 auto;{v.pagePad ?? ''}">
      <V n={v.trail} />
      <div class="bk-hero">
        <div class="bk-cv"><V n={v.b_cv} /></div>
        <div class="bk-head">
          <div class="eyebrow">Organisation<V n={v.b_genreLabel} /></div>
          <h1 class="bk-h1"><V n={v.b_title} /></h1>
          <div class="bk-by">
            {#if v.hasAuthor}based in <a href={U(v.b_authorHref)} onclick={v.b_authorGo} class="lnk"><V n={v.b_author} /></a><V n={v.b_yearSuffix} />{/if}
            {#if v.noAuthor}<V n={v.b_byline} />{/if}
          </div>
        </div>
        <div class="bk-body">
          <p class="bk-syn"><V n={v.b_synopsis} /></p>
          <div class="bk-jumps">
            <button onclick={v.jumpOut} class="pill"><i class="dot out"></i>backs <V n={v.cntOut} /></button>
            <button onclick={v.jumpIn} class="pill"><i class="dot in"></i>backed by <V n={v.cntIn} /></button>
            <button onclick={v.openNetwork} class="pill ghost">see it in the network ↗</button>
          </div>
        </div>
      </div>

      <section class="bk-ng">
        <div class="sec-h">
          <h2>The neighborhood</h2>
          <span class="cap"><V n={v.ngCaption} /></span>
        </div>
        <V n={v.neighborhood} />
      </section>

      <section id="mentions-out" class="bk-sec">
        <div class="sec-h">
          <h2>Backs</h2>
          <span class="cap">organisations <V n={v.b_title} /> funds, owns or supplies</span>
          <span class="count out"><V n={v.cntOut} /></span>
        </div>
        {#if v.hasOut}
          <div class="mc-grid">
            {#each arr(v.cardsOut) as m}
              <article class="mc rv">
                <a href={U(m?.href)} onclick={m?.go} class="mc-cv" data-tilt="1" aria-label={m?.title}><V n={m?.cv} /></a>
                <div class="mc-body">
                  <a href={U(m?.href)} onclick={m?.go} class="mc-t"><V n={m?.title} /></a>
                  <div class="mc-a"><V n={m?.author} /></div>
                  <V n={m?.note} />
                  <div class="mc-sub"><V n={m?.sub} /></div>
                </div>
              </article>
            {/each}
          </div>
          {#if v.moreOut}
            <button onclick={v.showAllOut} class="pill more">Show all <V n={v.cntOut} /></button>
          {/if}
        {/if}
        {#if v.noOut}
          <div class="empty">No outgoing deals on file. <V n={v.b_title} /> hasn&rsquo;t backed another organisation here, or the deal isn&rsquo;t logged yet.</div>
        {/if}
      </section>

      <section id="mentions-in" class="bk-sec">
        <div class="sec-h">
          <h2>Backed by</h2>
          <span class="cap">organisations that fund, own or supply <V n={v.b_title} /></span>
          <span class="count in"><V n={v.cntIn} /></span>
        </div>
        {#if v.hasIn}
          <div class="mc-grid">
            {#each arr(v.cardsIn) as m}
              <article class="mc rv">
                <a href={U(m?.href)} onclick={m?.go} class="mc-cv" data-tilt="1" aria-label={m?.title}><V n={m?.cv} /></a>
                <div class="mc-body">
                  <a href={U(m?.href)} onclick={m?.go} class="mc-t"><V n={m?.title} /></a>
                  <div class="mc-a"><V n={m?.author} /></div>
                  <V n={m?.note} />
                  <div class="mc-sub"><V n={m?.sub} /></div>
                </div>
              </article>
            {/each}
          </div>
          {#if v.moreIn}
            <button onclick={v.showAllIn} class="pill more">Show all <V n={v.cntIn} /></button>
          {/if}
        {/if}
        {#if v.noIn}
          <div class="empty">No backers on file for <V n={v.b_title} /> yet.</div>
        {/if}
      </section>
    </div>
  {/if}

  {#if v.pgAuthor}
    <div data-screen-label="Author page" style="max-width:1240px;margin:0 auto;{v.pagePad ?? ''}">
      <div style="font-family:'IBM Plex Mono',monospace;font-size:10.5px;letter-spacing:.18em;text-transform:uppercase;color:var(--mut);">Based in</div>
      <h1 style="font-family:'Instrument Serif',serif;font-weight:400;font-size:clamp(32px,6vw,46px);line-height:1.06;margin:10px 0 8px;"><V n={v.a_name} /></h1>
      {#if v.a_found}
        <div style="font-family:'IBM Plex Mono',monospace;font-size:12px;opacity:.6;margin-bottom:6px;"><V n={v.a_count} /></div>
        <div style="font-family:'IBM Plex Mono',monospace;font-size:12px;opacity:.6;margin-bottom:34px;"><V n={v.a_net} /></div>
        <div class="au-grid">
          {#each arr(v.a_books) as m}
            <a href={U(m?.href)} onclick={m?.go} data-tilt="1" style={S(m?.btnStyle)}>
              <div style="transition:transform .2s cubic-bezier(.3,1.6,.45,1);" class={hc("transform:translateY(-5px) rotate(-1deg);")}>
                <V n={m?.cv} />
              </div>
              <div class="au-t"><V n={m?.title} /></div>
              <div class="au-s"><V n={m?.sub} /></div>
            </a>
          {/each}
        </div>
        <V n={v.a_story} />
        <V n={v.a_netEl} />
      {/if}
      {#if v.a_none}
        <div style="border:1.5px dashed var(--ink);border-radius:16px;padding:34px;margin-top:20px;font-family:'IBM Plex Mono',monospace;font-size:13px;line-height:1.7;opacity:.75;">No organisations on file for this place yet.</div>
      {/if}
      <div style="margin-top:56px;"><a href={U("/authors")} onclick={v.goAuthors} style="font-family:'IBM Plex Mono',monospace;font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:var(--mut);text-decoration:none;" class={hc("color:var(--ink);")}>All places A&ndash;Z &rarr;</a></div>
    </div>
  {/if}

  {#if v.pgSearch}
    <div data-screen-label="Search results" style="max-width:820px;margin:0 auto;{v.pagePad ?? ''}">
      <div style="font-family:'IBM Plex Mono',monospace;font-size:10.5px;letter-spacing:.18em;text-transform:uppercase;color:var(--mut);">Search</div>
      <h1 style="font-family:'Instrument Serif',serif;font-weight:400;font-size:clamp(30px,6vw,40px);margin:10px 0 6px;">&ldquo;<V n={v.s_query} />&rdquo;</h1>
      <div style="font-family:'IBM Plex Mono',monospace;font-size:12px;opacity:.6;margin-bottom:30px;"><V n={v.s_count} /></div>
      {#if v.s_hasAuthors}
        <div style="font-family:'IBM Plex Mono',monospace;font-size:10.5px;letter-spacing:.18em;text-transform:uppercase;color:var(--mut);margin-bottom:10px;">Places</div>
        <div style="display:flex;flex-direction:column;border-top:1.5px solid var(--ink);margin-bottom:34px;">
          {#each arr(v.s_authors) as r}
            <a href={U(r?.href)} onclick={r?.go} style={S(r?.rowStyle)} class={hc("background:var(--card);")}>
              <div style="width:52px;flex-shrink:0;display:flex;justify-content:center;">
                <V n={r?.cv} />
              </div>
              <div style="flex:1;min-width:0;font-family:'Instrument Serif',serif;font-size:22px;line-height:1.15;"><V n={r?.name} /></div>
              <div style="margin-left:auto;font-family:'IBM Plex Mono',monospace;font-size:11px;opacity:.65;white-space:nowrap;"><V n={r?.sub} /></div>
            </a>
          {/each}
        </div>
      {/if}
      {#if v.s_has}
        {#if v.s_hasAuthors}
          <div style="font-family:'IBM Plex Mono',monospace;font-size:10.5px;letter-spacing:.18em;text-transform:uppercase;color:var(--mut);margin-bottom:10px;">Organisations</div>
        {/if}
        <div style="display:flex;flex-direction:column;border-top:1.5px solid var(--ink);">
          {#each arr(v.s_results) as r}
            <a href={U(r?.href)} onclick={r?.go} style={S(r?.rowStyle)} class={hc("background:var(--card);")}>
              <div style="width:52px;flex-shrink:0;">
                <V n={r?.cv} />
              </div>
              <div style="flex:1;min-width:0;">
                <div style="font-family:'Instrument Serif',serif;font-size:22px;line-height:1.15;"><V n={r?.title} /></div>
                <div style="font-family:'IBM Plex Mono',monospace;font-size:10.5px;text-transform:uppercase;letter-spacing:.08em;opacity:.6;margin-top:3px;"><V n={r?.author} /></div>
              </div>
              <div style="margin-left:auto;font-family:'IBM Plex Mono',monospace;font-size:11px;opacity:.65;white-space:nowrap;"><V n={r?.sub} /></div>
            </a>
          {/each}
        </div>
      {/if}
      {#if v.s_none}
        <div style="border:1.5px dashed var(--ink);border-radius:16px;padding:34px;font-family:'IBM Plex Mono',monospace;font-size:13px;line-height:1.7;opacity:.75;">Nothing by that name in the network yet. Try one of the starting points on the <a href="#/" style="color:var(--ink);">home page</a>.</div>
      {/if}
    </div>
  {/if}

  {#if v.pgStats}
    <div data-screen-label="Stats" class="st-page" style="max-width:1100px;margin:0 auto;{v.pagePad ?? ''}">
      <h1 class="st-h1">The most backed, and the biggest backers</h1>
      <p class="st-lede">Who attracts the most backers, and who backs the most.</p>
      <div class="st-tiles">
        <div class="st-tile">
          <div data-statnum class="n"><V n={v.st_sources} /></div>
          <div class="l">with backers on file</div>
        </div>
        <div class="st-tile">
          <div data-statnum class="n"><V n={v.st_books} /></div>
          <div class="l">in the network</div>
        </div>
        <div class="st-tile">
          <div data-statnum class="n"><V n={v.st_links} /></div>
          <div class="l">links logged</div>
        </div>
      </div>
      {#if v.statsTabs}
        <div class="bkn-tabs st-tabs" role="tablist">
          <button role="tab" onclick={v.statsTabBooks} class={v.statsTabBooksCls}>Most backed</button>
          <button role="tab" onclick={v.statsTabAuthors} class={v.statsTabAuthorsCls}>Backers</button>
        </div>
      {/if}
      <div style={S(v.statsCols)}>
        {#if v.statsShowBooks}
        <div>
          <h2 class="st-h2">Most backed</h2>
          <div class="st-cap">by number of organisations that fund, own or supply them</div>
          <div style="border-top:1.5px solid var(--ink);">
            {#each arr(v.topBooks) as tb}
              <a href={U(tb?.href)} onclick={tb?.go} style="box-sizing:border-box;color:inherit;text-decoration:none;display:block;width:100%;text-align:left;background:none;border:none;border-bottom:1px solid rgb(var(--ink-rgb) / .15);cursor:pointer;padding:12px 4px;font-family:inherit;" class={hc("background:var(--card);")}>
                <div style="display:flex;align-items:baseline;gap:12px;">
                  <span style="font-family:'IBM Plex Mono',monospace;font-size:11px;opacity:.5;width:22px;"><V n={tb?.rank} /></span>
                  <span style={S(v.statTitle)}><V n={tb?.title} /></span>
                  <span style={S(v.statCapBook)}><V n={tb?.author} /></span>
                  <span style="margin-left:auto;font-family:'IBM Plex Mono',monospace;font-size:12px;">&times;<V n={tb?.count} /></span>
                </div>
                <div style="height:6px;background:rgb(var(--ink-rgb) / .08);border-radius:3px;margin:8px 0 0 34px;overflow:hidden;">
                  <div data-statbar style={S(tb?.bar)}></div>
                </div>
              </a>
            {/each}
          </div>
        </div>
        {/if}
        {#if v.statsShowAuthors}
        <div>
          <h2 class="st-h2">Most active backers</h2>
          <div class="st-cap">by number of organisations they fund, own or supply</div>
          <div style="border-top:1.5px solid var(--ink);">
            {#each arr(v.topAuthors) as ta}
              <a href={U(ta?.href)} onclick={ta?.go} style="box-sizing:border-box;color:inherit;text-decoration:none;display:flex;align-items:baseline;gap:12px;width:100%;text-align:left;background:none;border:none;border-bottom:1px solid rgb(var(--ink-rgb) / .15);cursor:pointer;padding:12px 4px;font-family:inherit;" class={hc("background:var(--card);")}>
                <span style="font-family:'IBM Plex Mono',monospace;font-size:11px;opacity:.5;width:22px;"><V n={ta?.rank} /></span>
                <span style={S(v.statTitle)}><V n={ta?.name} /></span>
                <span style={S(v.statCapWorks)}><V n={ta?.works} /></span>
                <span style="margin-left:auto;font-family:'IBM Plex Mono',monospace;font-size:12px;">&times;<V n={ta?.count} /></span>
              </a>
            {/each}
          </div>
        </div>
        {/if}
      </div>
    </div>
  {/if}

  {#if v.pgBookNext}
    <div data-screen-label="Book page" class="bjx bkn"><V n={v.bookNext} /></div>
  {/if}
  {#if v.pgStars}
    <div data-screen-label="Network" class="bjx stars-page"><V n={v.starMap} /></div>
  {/if}
  {#if v.vSwitch}
    <div class="net-switch v-switch">View <a class="on">Classic</a><a href="#" onclick={v.vToNew}>New</a></div>
  {/if}
  {#if v.pgExplorer}
    <div data-screen-label="Network explorer" class="bjx"><V n={v.explorer} /></div>
  {/if}
  {#if v.pgAtlas}
    <div data-screen-label="Network atlas" class="atlas bjx">
      <div class="atlas-map" use:ref={v.atlasHostRef}></div>
      <V n={v.atlasUi} />
    </div>
  {/if}
  {#if v.netCompare}
    <div class="net-switch">Network
      <a href={U(v.netSwMap)} class={v.netSwMapCls}>Map</a><a href={U(v.netSwX)} class={v.netSwXCls}>Explorer</a><a href={U(v.netSwA)} class={v.netSwACls}>Atlas</a><a href={U(v.netSwP)} class={v.netSwPCls}>Explorer+</a>
    </div>
  {/if}
  {#if v.pgNetMap}
    <div data-screen-label="Network" class="bj-constellation" use:ref={v.netHostRef}>
      <div id="wrap"><canvas id="canvas"></canvas></div>
      <div id="hint">dot = book · click to trace a book · shift-click two to thread them · esc to reset</div>
      <div id="pathHint"></div>
      <div class="cstl-topbar">
        <div class="cstl-right">
          <div class="cstl-modes" id="modes">
            <button class="mbtn-compact" id="modesCompact" title="Filter" aria-label="Filter">
              <svg width="14" height="14" viewBox="0 0 16 16"><path d="M2 3h12l-4.5 6.2v3.3l-3 1.5V9.2L2 3z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"></path></svg>
              <span class="dot"></span>
            </button>
            <div class="modes-pop" id="modesPop">
              <button class="row active" data-mode="all">ALL<span class="ck">✓</span></button>
              <button class="row" data-mode="fiction">FICTION<span class="ck">✓</span></button>
              <button class="row" data-mode="nonfiction">NONFICTION<span class="ck">✓</span></button>
            </div>
          </div>
          <div class="cstl-search">
            <input id="search" placeholder="Search a title…">
            <div class="dropdown" id="dropdown"></div>
          </div>
        </div>
        <div class="rail">
          <button class="rbtn" id="zoomIn" title="Zoom in" aria-label="Zoom in">+</button>
          <div class="track" id="rail"><div class="line"></div><div class="thumb" id="railThumb"></div></div>
          <button class="rbtn" id="zoomOut" title="Zoom out" aria-label="Zoom out">−</button>
          <button class="fit" id="fit" title="Fit to view" aria-label="Fit to view">FIT</button>
        </div>
      </div>
      <div class="chip" id="chip"></div>
      <div class="panel" id="panel"></div>
    </div>
  {/if}

  {#if v.pgAuthors}
    <div data-screen-label="Authors A–Z" style="max-width:1100px;margin:0 auto;{v.pagePad ?? ''}"><V n={v.authorsIndex} /></div>
  {/if}

  {#if v.pgNew}
    <div data-screen-label="What's new" style="max-width:820px;margin:0 auto;{v.pagePad ?? ''}"><V n={v.newIndex} /></div>
  {/if}

  {#if v.pgAbout}
    <div data-screen-label="About" style="max-width:660px;margin:0 auto;{v.pagePad ?? ''}">
      <div style="font-family:'IBM Plex Mono',monospace;font-size:10.5px;letter-spacing:.18em;text-transform:uppercase;color:var(--mut);">About</div>
      <h1 style="font-family:'Instrument Serif',serif;font-weight:400;font-size:clamp(34px,6vw,46px);margin:10px 0 18px;">Follow the money behind AI.</h1>
      <p style="font-size:16px;line-height:1.7;text-wrap:pretty;">A lab raises a round. A chipmaker takes a stake in its own customer. A cloud signs a multi-year capacity deal with the company it also invests in. WhoFundsAI collects those ties — <strong>announced deals between AI organisations</strong> — and turns them into a network you can walk.</p>

      <h2 style="font-family:'Instrument Serif',serif;font-weight:400;font-size:26px;margin:44px 0 10px;">What a link means</h2>
      <p style="font-size:16px;line-height:1.7;text-wrap:pretty;">A link runs from the organisation that puts something in to the one that receives it: an investor to the company it funded, an acquirer to what it bought, a chip or cloud supplier to its customer, a parent to its spinout. Partnerships run from the larger party. Each link opens to the deals behind it, with the type, round, date and amount where the source states them.</p>

      <h2 style="font-family:'Instrument Serif',serif;font-weight:400;font-size:26px;margin:44px 0 10px;">What counts</h2>
      <p style="font-size:16px;line-height:1.7;text-wrap:pretty;">A deal has to be announced or reported as closed, and a public source has to say so: a company announcement, a filing, or a major news outlet. Every deal carries a link to that source. Rumours, talks and unconfirmed valuations are left out. Amounts are the round or deal size as reported, not any one investor&rsquo;s share, unless the note says otherwise.</p>

      <h2 style="font-family:'Instrument Serif',serif;font-weight:400;font-size:26px;margin:44px 0 10px;">What it isn&rsquo;t</h2>
      <p style="font-size:16px;line-height:1.7;text-wrap:pretty;">This is not a complete cap table for anyone, and not investment advice. It covers the better-documented part of the AI industry, it is compiled by hand from public sources, and it will lag the news. If a deal is wrong or missing, the source link on each one is there so you can check it yourself.</p>

      <V n={v.aboutFaq} />
      <p style="font-size:16px;line-height:1.7;margin-top:44px;">Looking for a particular hub? <a href={U("/authors")} onclick={v.goAuthors} style="color:var(--accent);">Browse every place A&ndash;Z</a>. Or see <a href={U("/new")} onclick={v.goNew} style="color:var(--accent);">deals by month</a>.</p>
    </div>
  {/if}

  {#if v.showFooter}
  <div style="border-top:1.5px solid var(--ink);margin-top:0;">
    <div style="max-width:1240px;margin:0 auto;padding:18px 24px;display:flex;flex-wrap:wrap;gap:8px 18px;align-items:baseline;font-family:'IBM Plex Mono',monospace;font-size:10.5px;opacity:.6;">
      <span>WhoFundsAI</span>
      <span>&mdash; follow the money behind AI</span>
      <span style="margin-left:auto;"><V n={v.st_links} /> links &amp; counting</span>
    </div>
  </div>
  {/if}
</div>

