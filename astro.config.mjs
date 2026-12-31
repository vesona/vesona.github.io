import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import { SITE_URL } from './src/data/site';
import internalLinks from './checks/internal-links.mjs';

export default defineConfig({
  site: SITE_URL,
  output: 'static',
  integrations: [internalLinks()],
  vite: {
    plugins: [tailwindcss()],
  },
});
