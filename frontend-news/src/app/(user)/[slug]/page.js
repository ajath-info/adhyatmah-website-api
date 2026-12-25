import { notFound } from 'next/navigation';
import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';

import VendorProfileClient from './VendorProfileClient';
import BreadcrumbSchema from 'src/components/seo/breadcrumb-schema';
import JsonLd from 'src/components/seo/json-ld';

import * as api from 'src/services';

import panditSeo from 'src/data/panditSeo';
import { CANONICAL_ORIGIN, isBadSlug } from 'src/utils/seo';
import { buildFactualPanditProfile } from 'src/utils/pandit-bio';

const createVendorSlug = (vendor) => {

  if (vendor?.slug) {
    return vendor.slug;
  }

  const fullName = [
    vendor?.firstName || '',
    vendor?.lastName || ''
  ].join(' ');

  let slug = fullName

    .toLowerCase()

    .replace(/[^\x00-\x7F]/g, '')

    .replace(/\./g, '')

    .replace(/[^a-z0-9\s-]/g, '')

    .replace(/\s+/g, '-')

    .replace(/-+/g, '-')

    .replace(/^-|-$/g, '');

  if (!slug) {

    slug = `pandit-${vendor?.id || vendor?._id}`;

  }

  return slug;
};

const decodeSlugParam = (value) => {
  if (typeof value !== 'string') return value;
  try {
    return decodeURIComponent(value).trim();
  } catch (error) {
    return value.trim();
  }
};

// This route is a single-segment catch-all: it matches ANY path that is not a
// real page (/collections, /random-typo, an old campaign URL...). It used to
// render the pandit-profile shell with HTTP 200 for every one of them, which
// Google reports as a Soft 404 and which also fed the "Duplicate without
// user-selected canonical" bucket. Looking the vendor up first and 404-ing when
// there is no match is what stops that.
async function findVendor(slug) {
  if (isBadSlug(slug)) return null;

  try {
    const response = await api.getAllPandit();
    const vendors = response?.payload?.vendors || [];
    return vendors.find((item) => createVendorSlug(item) === slug) || null;
  } catch (error) {
    console.warn('vendor profile: failed to fetch pandit list', error);
    return null;
  }
}

// Fallback meta description for pandits with no hand-written entry in
// src/data/panditSeo.js. Name length varies, so pick the first wording that
// lands in the 150-160 character range Google shows in full.
function buildPanditDescription(fullName) {
  const options = [
    `Book ${fullName}, a verified pandit in Delhi NCR, for puja, havan, grah shanti, griha pravesh and Hindu rituals. Trusted, experienced and easy online booking.`,
    `Book ${fullName}, a verified pandit in Delhi NCR, for puja, havan, grah shanti and Hindu rituals. Trusted, experienced and easy to book online.`,
    `Book ${fullName}, a verified pandit in Delhi NCR, for puja, havan, grah shanti and Hindu rituals. Trusted, experienced and easy online booking with Adhyatmah.`,
    `Book ${fullName}, a verified pandit in Delhi NCR, for puja, havan and Hindu rituals. Experienced, trusted and easy online booking with Adhyatmah.`,
    `Book ${fullName}, a verified pandit in Delhi NCR, for puja and Hindu rituals. Experienced, trusted and easy online booking with Adhyatmah today.`
  ];
  return options.find((text) => text.length >= 150 && text.length <= 160) || options[options.length - 1];
}

export async function generateMetadata({ params }) {

  // const slug = params.slug;
  const { slug: rawSlug } = await params;
  const slug = decodeSlugParam(rawSlug);

  const seoData =
    panditSeo[slug];

  const vendor = await findVendor(slug);

  if (!vendor) {
    return { title: 'Pandit Profile | Adhyatmah' };
  }

  const fullName =
    `${vendor.firstName || ''} ${vendor.lastName || ''}`.trim();

  return {

    title:
      seoData?.title ||
      `${fullName} | Book Verified Pandit Online`,

    description:
      seoData?.description ||
      buildPanditDescription(fullName),

    // The same pandit is also reachable at /shops/[slug] and /vendors/[id].
    // This URL is the one listed in the sitemap, so it is the canonical one.
    alternates: { canonical: `${CANONICAL_ORIGIN}/${slug}` },

    openGraph: {

      title:
        seoData?.title ||
        `${fullName} | Adhyatmah`,

      description:
        seoData?.description ||

        `Book ${fullName} for Vedic puja services.`,

      images: vendor?.image?.url
        ? [{ url: vendor.image.url, alt: fullName }]
        : [{ url: `${CANONICAL_ORIGIN}/logo-light.svg`, alt: 'Adhyatmah' }]
    }

  };

}

export default async function Page({ params }) {

  const { slug: rawSlug } = await params;
  const slug = decodeSlugParam(rawSlug);

  const vendor = await findVendor(slug);

  // Real 404 for anything that is not an actual pandit profile.
  if (!vendor) notFound();

  const vendorName =
    `${vendor.firstName || ''} ${vendor.lastName || ''}`.trim() || 'Pandit Profile';

  const breadcrumbItems = [
    { name: 'Home', url: `${CANONICAL_ORIGIN}/` },
    { name: 'Pandits', url: `${CANONICAL_ORIGIN}/book-pandit-online` },
    { name: vendorName, url: `${CANONICAL_ORIGIN}/${slug}` },
  ];

  // Server-render the profile. VendorProfileClient fetches with React Query on
  // the client, so the raw HTML Google first receives only said "Loading..."
  // (no H1, no bio, no services). Seeding the same query keys here makes the
  // server render the full page; the client hydrates the same data, so there
  // is no visual change and no hydration mismatch.
  const queryClient = new QueryClient();
  queryClient.setQueryData(['vendor-profile', slug], { payload: { vendor } });
  let loadedServices = [];
  if (vendor.id) {
    try {
      const services = await api.getPanditServices(vendor.id);
      loadedServices = services?.payload?.services || [];
      queryClient.setQueryData(['vendor-services', vendor.id], services);
    } catch (error) {
      // Services then load client-side exactly as before.
    }
  }

  const factualProfile = buildFactualPanditProfile(vendor, loadedServices);
  const languages = (Array.isArray(vendor.language) ? vendor.language : [])
    .filter((lang) => lang && !/^others?$/i.test(String(lang)))
    .map((lang) => String(lang).charAt(0).toUpperCase() + String(lang).slice(1).toLowerCase());
  const serviceNames = [...loadedServices, ...(vendor.services || [])]
    .map((svc) => svc?.poojaType || svc?.name)
    .filter(Boolean);

  // Person schema: only facts that are actually on the profile. No ratings
  // (Google does not show self-served review stars for people).
  const personSchema = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': `${CANONICAL_ORIGIN}/${slug}#person`,
    name: vendorName,
    url: `${CANONICAL_ORIGIN}/${slug}`,
    jobTitle: 'Hindu Priest (Pandit)',
    ...(vendor.image?.url ? { image: vendor.image.url } : {}),
    ...(factualProfile.bio ? { description: factualProfile.bio.slice(0, 300) } : {}),
    ...(languages.length ? { knowsLanguage: languages } : {}),
    ...(serviceNames.length ? { knowsAbout: [...new Set(serviceNames)].slice(0, 15) } : {}),
    ...(vendor.city || vendor.state
      ? {
          address: {
            '@type': 'PostalAddress',
            ...(vendor.city ? { addressLocality: vendor.city } : {}),
            ...(vendor.state ? { addressRegion: vendor.state } : {}),
            addressCountry: 'IN'
          }
        }
      : {}),
    worksFor: { '@type': 'Organization', name: 'Adhyatmah', url: `${CANONICAL_ORIGIN}/` }
  };

  return (
    <>
      <BreadcrumbSchema items={breadcrumbItems} />
      <JsonLd data={personSchema} />

      <HydrationBoundary state={dehydrate(queryClient)}>
        <VendorProfileClient />
      </HydrationBoundary>
    </>
  );

}