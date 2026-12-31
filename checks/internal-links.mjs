// Fails the build if a page links to another page of the site without the final slash. The server answers such a link
// with a redirect, and search engines then list the address as "Page with redirect".
import { readFile, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

/** @returns {import('astro').AstroIntegration} */
export default function internalLinks() {
  let site;
  return {
    name: 'internal-links',
    hooks: {
      'astro:config:done': ({ config }) => (site = new URL(config.site)),
      'astro:build:done': async ({ dir }) => {
        const root = fileURLToPath(dir);
        const bad = [];
        for (const file of await readdir(root, { recursive: true })) {
          if (!file.endsWith('.html')) continue;
          const html = await readFile(root + file, 'utf8');
          for (const [, href] of html.matchAll(/<(?:a|area)\s[^>]*?\bhref="([^"]*)"/g)) {
            const to = new URL(href, site);
            // Another site, a place on the same page, or a file.
            if (to.origin !== site.origin || href.startsWith('#') || /\.[a-z0-9]+$/i.test(to.pathname)) continue;
            if (!to.pathname.endsWith('/')) bad.push(`${file}: ${href}`);
          }
        }
        if (bad.length) throw new Error(`Links without a final slash:\n${bad.join('\n')}`);
      },
    },
  };
}
