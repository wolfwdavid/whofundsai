/** @type {import('@sveltejs/vite-plugin-svelte').SvelteConfig} */
export default {
  compilerOptions: {
    // The markup is converted 1:1 from the original design, so its a11y notes are not actionable here;
    // use: and {@const} still work and are what the ref/lifecycle glue is tested against.
    warningFilter: (w) => !/^a11y|deprecated$/.test(w.code)
  }
};
