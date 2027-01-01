import { CANONICAL_ORIGIN } from 'src/utils/seo';
import { REDIRECTED_PATHS } from 'src/config/legacy-redirects';
import { CITY_PAGES } from 'src/data/city-landings';
import { getListingProductInfo, decideListing } from 'src/utils/listing-redirects';

// Dynamic sitemap, generated from the live API.
//
// The sitemap this replaces was a hand-maintained public/sitemap.xml with 21
// URLs. Two things were wrong with it:
//
//   1. It listed almost nothing — no products, no product categories, no blog
//      posts, no services. Roughly 250 real, indexable URLs were never
//      submitted, which is a large part of the "Crawled/Discovered - currently
//      not indexed" numbers.
//   2. Several pandit URLs in it did not exist. It listed /satyam-mishra,
//      /karan-pandey, /dr-agnivesh-mishra and others, while the real slugs are
//      /pandit-satyam-mishra, /pandit-karan-pandey, /dr.-agniwesh-mishra-mishra.
//      Submitting URLs that do not resolve is a direct way to earn Soft 404s.
//
// Building the list from the same endpoints the pages themselves use means the
// two can no longer drift apart.
//
// The URL list lives in this shared module rather than inside app/sitemap.js
// because the same list is served at two paths — see src/app/sitemap.js and
// src/app/sitemap-index.xml/route.js for the reason.

const baseUrl = process.env.NEXT_PUBLIC_API_URL;

async function getJson(path) {
  if (!baseUrl) return null;

  try {
    const res = await fetch(`${baseUrl}${path}`, { next: { revalidate: 3600 } });
    if (!res.ok) return null;
    return await res.json();
  } catch (err) {
    console.warn(`sitemap: failed to fetch ${path}`, err);
    return null;
  }
}

// `lastModified` is only set when we know the real date. Google ignores
// <lastmod> on sites where it is obviously fake (every URL = build time), so
// an honest omission is better than a misleading timestamp.
const url = (path, priority, changeFrequency = 'weekly', lastModified) => ({
  url: `${CANONICAL_ORIGIN}${path}`,
  ...(lastModified ? { lastModified: new Date(lastModified) } : {}),
  changeFrequency,
  priority
});

// Static routes. These are the canonical URLs only — the old /about-us,
// /contact-us, /puja-products-online-store and /puja-product-brands-online
// aliases now 301 and must not be advertised here.
const STATIC_ROUTES = [
  url('/', 1.0, 'daily'),
  url('/book-pandit-online', 0.95, 'daily'),
  url('/products', 0.9, 'daily'),
  url('/services', 0.9, 'weekly'),
  url('/offline-puja-services', 0.85, 'weekly'),
  url('/puja-combos', 0.85, 'weekly'),
  // /online-puja-services is "Coming Soon" and noindexed - re-add this line when it goes live.
  url('/online-puja-services', 0.7, 'monthly'),
  url('/popular-puja', 0.85, 'weekly'),
  url('/brands', 0.8, 'weekly'),
  url('/blogs', 0.8, 'daily'),
  ...CITY_PAGES.map((city) => url(city.path, 0.8, 'monthly')),
  url('/panchang-muhurat', 0.7, 'daily'),
  url('/festivals', 0.7, 'weekly'),
  url('/home', 0.6, 'daily'),
  url('/calendar', 0.6, 'monthly'),
  url('/vrat-upvas', 0.6, 'monthly'),
  url('/muhurat', 0.6, 'monthly'),
  // /kundali-matching is "Coming Soon" and noindexed - re-add this line when it goes live.
  url('/kundali-generation', 0.5, 'monthly'),
  url('/planetary-transit', 0.5, 'monthly'),
  url('/about', 0.6, 'monthly'),
  url('/contact', 0.6, 'monthly'),
  url('/create-shop', 0.5, 'monthly'),
  url('/sell-products', 0.5, 'monthly'),
  url('/careers', 0.4, 'weekly'),
  url('/privacy-policy', 0.3, 'yearly'),
  url('/terms-and-conditions', 0.3, 'yearly'),
  url('/refund-return-policy', 0.3, 'yearly')
];

// Vendor slug derivation must match src/app/(user)/[slug]/page.js exactly,
// otherwise the sitemap would once again advertise URLs that 404.
const createVendorSlug = (vendor) => {
  if (vendor?.slug) return vendor.slug;

  const fullName = [vendor?.firstName || '', vendor?.lastName || ''].join(' ');

  const slug = fullName
    .toLowerCase()
    .replace(/[^\x00-\x7F]/g, '')
    .replace(/\./g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

  return slug || `pandit-${vendor?.id}`;
};

// Run `task` over `items` at most `size` at a time, so expanding 76
// sub-categories does not fire 76 simultaneous requests at the API.
async function inBatches(items, size, task) {
  const results = [];
  for (let i = 0; i < items.length; i += size) {
    results.push(...(await Promise.all(items.slice(i, i + size).map(task))));
  }
  return results;
}

export async function buildSitemapEntries() {
  const [products, categories, subCategories, articles, pandits, brands, combos, masterServices] =
    await Promise.all([
      getJson('/api/products-slugs'),
      getJson('/api/categories-slugs'),
      getJson('/api/sub-categories-slugs'),
      getJson('/api/articles?limit=500'),
      getJson('/api/getAllPandit'),
      getJson('/api/brands?page=1&limit=200'),
      getJson('/api/puja-combos?limit=100'),
      getJson('/api/getHomepagePoojaServicesAll?page=1&limit=100')
    ]);

  const entries = [...STATIC_ROUTES];

  // Puja combos (pandit + samagri packages). The /book step is a checkout
  // form (noindex) and is deliberately not listed.
  for (const combo of combos?.data || []) {
    if (combo?.slug) entries.push(url(`/puja-combos/${combo.slug}`, 0.85, 'weekly', combo.updatedAt));
  }

  // One page per puja service listing the pandits who perform it
  // (e.g. "Satyanarayan Puja pandits"). Canonical form has no query string.
  for (const service of masterServices?.data || []) {
    if (service?.id) entries.push(url(`/offline-puja-services/${service.id}`, 0.8, 'weekly', service.updatedAt));
  }

  // Pandit profiles — the site's highest-intent pages after the homepage.
  for (const vendor of pandits?.payload?.vendors || []) {
    const slug = createVendorSlug(vendor);
    if (slug) entries.push(url(`/${slug}`, 0.9, 'weekly', vendor.updatedAt));
  }

  // Products.
  for (const product of products?.data || []) {
    if (product?.slug) entries.push(url(`/product/${product.slug}`, 0.8, 'weekly', product.updatedAt));
  }

  // Category listings, level 1.
  for (const category of categories?.data || []) {
    if (category?.slug) entries.push(url(`/products/${category.slug}`, 0.75, 'weekly'));
  }

  // Level 2. /api/sub-categories-slugs already carries the parent, so the
  // two-segment path can be built without an extra request.
  const subCategoryPaths = [];
  // Listings that may turn out to be duplicates/empty (see utils/listing-redirects.js).
  const listingChecks = [];
  for (const sub of subCategories?.data || []) {
    const parentSlug = sub?.parentCategory?.slug;
    if (!sub?.slug || !parentSlug) continue;
    const path = `/products/${parentSlug}/${sub.slug}`;
    subCategoryPaths.push({ slug: sub.slug, path });
    entries.push(url(path, 0.7, 'weekly'));
    listingChecks.push({ kind: 'subcategory', slug: sub.slug, urlStr: `${CANONICAL_ORIGIN}${path}`, isHub: false });
  }

  // Level 3. /api/child-categories-slugs returns only {_id, slug} with no link
  // back to its parent, so the three-segment path cannot be reconstructed from
  // it. The sub-category detail endpoint does return childCategories, so the
  // paths are expanded from there instead — batched to keep the load sane.
  const childPathGroups = await inBatches(subCategoryPaths, 10, async ({ slug, path }) => {
    const detail = await getJson(`/api/sub-categories/${slug}`);
    return (detail?.data?.childCategories || [])
      .filter((child) => child?.slug)
      .map((child) => ({ slug: child.slug, path: `${path}/${child.slug}`, parentSlug: slug }));
  });

  const hubSubs = new Set();
  for (const child of childPathGroups.flat()) {
    entries.push(url(child.path, 0.65, 'weekly'));
    listingChecks.push({ kind: 'childcategory', slug: child.slug, urlStr: `${CANONICAL_ORIGIN}${child.path}`, isHub: false });
    hubSubs.add(child.parentSlug);
  }
  // A sub-category that has child categories is a hub page - never drop it.
  for (const check of listingChecks) {
    if (check.kind === 'subcategory' && hubSubs.has(check.slug)) check.isHub = true;
  }

  // Drop listings that now 301 to /product/<slug> (single product) or are empty
  // (noindex). Same decision function as the pages, so sitemap == page behaviour.
  const dropped = new Set();
  await inBatches(listingChecks.filter((c) => !c.isHub), 10, async (check) => {
    const info = await getListingProductInfo(check.kind, check.slug);
    if (decideListing(info, false).action !== 'keep') dropped.add(check.urlStr);
  });
  for (let i = entries.length - 1; i >= 0; i--) {
    if (dropped.has(entries[i].url)) entries.splice(i, 1);
  }

  // Blog posts.
  for (const article of articles?.data || []) {
    const handle = article?.handle || article?.slug;
    if (!handle) continue;
    entries.push({
      url: `${CANONICAL_ORIGIN}/blogs/${handle}`,
      ...(article.updatedAt || article.publishedAt
        ? { lastModified: new Date(article.updatedAt || article.publishedAt) }
        : {}),
      changeFrequency: 'monthly',
      priority: 0.7
    });
  }

  // Brand listings.
  for (const brand of brands?.data || []) {
    if (brand?.slug) entries.push(url(`/brands/${brand.slug}`, 0.6, 'monthly'));
  }

  // Two final guards:
  //
  //  1. Drop anything that next.config.js 301s. 25 of the CMS sub-category and
  //     child-category listings (e.g. /products/puja-kit/narayan-nagbali-puja-kit)
  //     hold a single product with the same name, so they redirect to that
  //     product. Advertising them here would hand Search Console a fresh batch
  //     of "Page with redirect".
  //  2. De-duplicate, in case two sources produced the same URL.
  const seen = new Set();

  return entries.filter((entry) => {
    const path = entry.url.replace(CANONICAL_ORIGIN, '') || '/';
    if (REDIRECTED_PATHS.has(path)) return false;
    if (seen.has(entry.url)) return false;
    seen.add(entry.url);
    return true;
  });
}