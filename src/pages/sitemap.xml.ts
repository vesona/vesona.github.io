import type { APIRoute } from 'astro';
import { SITE_URL } from '../data/site';

// Every page file here, except the error page, plus the Veyra Labs demo (built from the app, in public/) and Viamere,
// which its own repository serves under this address.
const paths = Object.keys(import.meta.glob('./**/*.astro'))
  .map((file) => file.slice(1).replace(/(index)?\.astro$/, '').replace(/\/?$/, '/'))
  .filter((path) => path !== '/404/')
  .concat('/veyra-labs/try/', '/viamere/')
  .sort();

export const GET: APIRoute = () =>
  new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((path) => `  <url><loc>${SITE_URL}${path}</loc></url>`).join('\n')}
</urlset>
`,
    { headers: { 'Content-Type': 'application/xml' } },
  );
