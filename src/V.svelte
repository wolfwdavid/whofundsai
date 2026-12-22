<script>
  // Renders a value produced by the app logic: text, a node from h(), or a list of them.
  // A node whose key changes is rebuilt from scratch (the logic relies on that to remount maps).
  import V from './V.svelte';
  import { Fragment, domProps, ref } from './lib/shim.js';
  let { n, svg = false } = $props();
  const NS = 'http://www.w3.org/2000/svg';
</script>

{#if Array.isArray(n)}{#each n as c}<V n={c} {svg} />{/each}{:else if n && typeof n === 'object'}{#if n.tag === Fragment}<V n={n.children} {svg} />{:else}{#key n.props.key}{@const p = domProps(n.props)}{@const s = svg || n.tag === 'svg'}{#if p.html != null}<svelte:element this={n.tag} xmlns={s ? NS : undefined} {...p.attrs} use:ref={p.ref}>{@html p.html}</svelte:element>{:else}<svelte:element this={n.tag} xmlns={s ? NS : undefined} {...p.attrs} use:ref={p.ref}><V n={n.children} svg={s} /></svelte:element>{/if}{/key}{/if}{:else if n != null && typeof n !== 'boolean'}{n}{/if}
