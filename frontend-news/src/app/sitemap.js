import { buildSitemapEntries } from 'src/utils/sitemap-entries';

// Serves /sitemap.xml via Next.js's built-in sitemap convention. This is the
// one real URL list. /sitemap-index.xml is a <sitemapindex> that points here
// (see src/app/sitemap-index.xml/route.js); robots.txt advertises the index.
export const revalidate = 3600; // rebuild the sitemap hourly

export default async function sitemap() {
  return buildSitemapEntries();
}
