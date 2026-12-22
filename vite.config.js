import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';

// BASE_PATH is '/<repo>/' on GitHub Pages; '/' locally and on a custom domain.
export default defineConfig({
  base: process.env.BASE_PATH || '/',
  plugins: [svelte()]
});
