// Sitemap index served at /sitemap-index.xml.
//
// History: nginx used to intercept /sitemap.xml, so this route served a full
// copy of the URL list as a workaround. That nginx block is gone and
// /sitemap.xml (src/app/sitemap.js) now works, which left two identical
// <urlset> files — and a file *named* "index" that was not a sitemap index.
//
// It is now a proper <sitemapindex> pointing at the real sitemap, so anything
// already submitted in Search Console under this URL keeps working, and future
// child sitemaps (e.g. images, a split product sitemap) can be added here.

import { CANONICAL_ORIGIN } from 'src/utils/seo';

export const revalidate = 3600;

const CHILD_SITEMAPS = ['/sitemap.xml'];

export async function GET() {
  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...CHILD_SITEMAPS.map((path) => `<sitemap><loc>${CANONICAL_ORIGIN}${path}</loc></sitemap>`),
    '</sitemapindex>'
  ].join('\n');

  return new Response(body, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=0, s-maxage=3600, must-revalidate'
    }
  });
}
