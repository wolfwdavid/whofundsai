// Converts tools/template.html (the page markup with {{ }} bindings and <sc-if>/<sc-for>
// blocks) into src/App.svelte. Run: node tools/convert-template.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const src = readFileSync(new URL('./template.html', import.meta.url), 'utf8').replace(/<!--[\s\S]*?-->/g, '');
const EVENTS = { onclick: 'onclick', onchange: 'oninput' };
const scope = []; // names introduced by enclosing {#each}

// {{ a.b }} -> v.a?.b (or a?.b when `a` is a loop variable). The template only uses plain paths.
function expr(e) {
  e = e.trim();
  if (/^(true|false|null|undefined|-?\d+(\.\d+)?)$/.test(e)) return e;
  if (!/^[A-Za-z_$][\w$]*(\.[\w$]+)*$/.test(e)) throw new Error('unsupported expression: ' + e);
  const [head, ...rest] = e.split('.');
  return [scope.includes(head) ? head : 'v.' + head, ...rest].join('?.');
}
const whole = (s) => { const m = s.match(/^\s*\{\{([\s\S]+?)\}\}\s*$/); return m && expr(m[1]); };
const mixed = (s) => s.replace(/\{\{([\s\S]+?)\}\}/g, (_, e) => '{' + expr(e) + " ?? ''}");

function tag(name, rawAttrs) {
  const attrs = [...rawAttrs.matchAll(/([^\s=\/]+)(?:="([^"]*)")?/g)].map((m) => [m[1], m[2]]);
  const get = (k) => (attrs.find((a) => a[0] === k) || [])[1] || '';
  if (name === 'chart-view') return '<Chart c={v.chart} />'; // the home page wall chart (src/Chart.svelte)
  if (name === 'sc-if') return '{#if ' + whole(get('value')) + '}';
  if (name === 'sc-for') { const out = '{#each arr(' + whole(get('list')) + ') as ' + get('as') + '}'; scope.push(get('as')); return out; }

  const hover = attrs.filter((a) => a[0] === 'style-hover').map((a) => 'hc(' + JSON.stringify(a[1]) + ')').join(" + ' ' + ");
  let out = '<' + name, sawClass = false;
  for (const [k, val] of attrs) {
    if (k === 'sc-name' || k === 'data-dc-tpl' || k.startsWith('hint-') || k.startsWith('style-')) continue;
    if (val === undefined) { out += ' ' + k; continue; }
    const w = whole(val);
    const lower = k.toLowerCase();
    if (k === 'ref') out += ' use:ref={' + w + '}';
    else if (/^on[A-Z]/.test(k)) out += ' ' + (EVENTS[lower] || lower) + '={' + w + '}';
    else if (k === 'class') {
      sawClass = true;
      if (!hover) out += w ? ' class={' + w + '}' : ' class="' + mixed(val) + '"';
      else out += w ? ' class={cx(' + w + ', ' + hover + ')}' : ' class="' + mixed(val) + ' {' + hover + '}"';
    }
    else if (k === 'href' && (w || /^\/(?!\/)/.test(val))) out += ' href={U(' + (w || JSON.stringify(val)) + ')}';
    else if (k === 'style' && w) out += ' style={S(' + w + ')}';
    else if (k === 'value' && w) out += ' value={' + w + " ?? ''}";
    else out += w ? ' ' + k + '={' + w + '}' : ' ' + k + '="' + mixed(val) + '"';
  }
  if (hover && !sawClass) out += ' class={' + hover + '}';
  return out + '>';
}

const body = src.replace(/<(\/?)([a-zA-Z][\w-]*)([^<>]*)>|([^<]+)/g, (m, close, name, rawAttrs, text) => {
  if (text !== undefined) return text.replace(/\{\{([\s\S]+?)\}\}/g, (_, e) => '<V n={' + expr(e) + '} />');
  if (close) {
    if (name === 'sc-if') return '{/if}';
    if (name === 'sc-for') { scope.pop(); return '{/each}'; }
    return /^(input|br|img|hr|meta|link|chart-view)$/.test(name) ? '' : m; // void elements take no closing tag
  }
  return tag(name, rawAttrs);
});

const head = `<!-- Generated from tools/template.html by tools/convert-template.mjs — edit those, not this file. -->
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

`;
writeFileSync(new URL('../src/App.svelte', import.meta.url), head + body);
console.log('App.svelte written:', body.length, 'chars');
