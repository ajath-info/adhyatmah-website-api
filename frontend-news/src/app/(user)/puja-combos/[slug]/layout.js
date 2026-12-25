import { CANONICAL_ORIGIN, isBadSlug } from 'src/utils/seo';
import JsonLd from 'src/components/seo/json-ld';
import BreadcrumbSchema from 'src/components/seo/breadcrumb-schema';
import { InitialDataProvider } from 'src/components/seo/initial-data-context';

// The combo page is a client component that loads its data in useEffect, so
// search engines used to receive the site-wide default title and an empty
// shell. This layout fetches the combo on the server to:
//   1. give every combo its own title, description, canonical and og:image;
//   2. hand the same data to the page so its first render is the full page;
//   3. add Service + BreadcrumbList structured data.

const baseUrl = process.env.NEXT_PUBLIC_API_URL;

async function fetchCombo(slug) {
  if (!baseUrl || isBadSlug(slug)) return null;
  try {
    const res = await fetch(`${baseUrl}/api/puja-combos/${encodeURIComponent(slug)}`, { next: { revalidate: 300 } });
    if (!res.ok) return null;
    const json = await res.json();
    return json?.data || null;
  } catch {
    return null;
  }
}

const plain = (html = '') => String(html).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const inr = (n) => `₹${Number(n).toLocaleString('en-IN')}`;

function clip(text, max) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:\-–|]+$/, '')}…`;
}

function buildDescription(combo) {
  const custom = plain(combo.shortDescription || '');
  if (custom.length >= 80) return clip(custom, 158);
  const price = Number(combo.comboPrice) > 0 ? ` at ${inr(combo.comboPrice)}` : '';
  const duration = combo.duration ? `, ${combo.duration}` : '';
  return clip(
    `Book the ${combo.name}${price}: verified pandit, complete puja samagri kit and havan items delivered together${duration}. Easy online booking in Delhi NCR with Adhyatmah.`,
    158
  );
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  if (isBadSlug(slug)) return {};
  const canonical = `${CANONICAL_ORIGIN}/puja-combos/${slug}`;
  const combo = await fetchCombo(slug);
  if (!combo) return { alternates: { canonical } };

  // Pick the most descriptive title that still fits in ~65 characters rather
  // than cutting a long one mid-phrase.
  const title =
    [`${combo.name}: Pandit + Samagri Package | Adhyatmah`, `${combo.name} with Pandit & Samagri | Adhyatmah`, `${combo.name} | Adhyatmah`].find(
      (t) => t.length <= 65
    ) || combo.name;
  const description = buildDescription(combo);
  const image = combo.image?.url || combo.images?.[0]?.url;

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: { title, description, url: canonical, type: 'website', ...(image ? { images: [{ url: image, alt: combo.name }] } : {}) },
    twitter: { card: 'summary_large_image', title, description, ...(image ? { images: [image] } : {}) }
  };
}

export default async function PujaComboLayout({ children, params }) {
  const { slug } = await params;
  const combo = await fetchCombo(slug);

  const canonical = `${CANONICAL_ORIGIN}/puja-combos/${slug}`;
  const image = combo?.image?.url || combo?.images?.[0]?.url;

  const serviceSchema = combo
    ? {
        '@context': 'https://schema.org',
        '@type': 'Service',
        '@id': `${canonical}#service`,
        name: combo.name,
        serviceType: 'Hindu puja with pandit and samagri',
        url: canonical,
        description: buildDescription(combo),
        ...(image ? { image } : {}),
        provider: { '@type': 'Organization', name: 'Adhyatmah', url: `${CANONICAL_ORIGIN}/` },
        areaServed: ['Delhi', 'Noida', 'Greater Noida', 'Ghaziabad', 'Gurugram'].map((name) => ({ '@type': 'City', name })),
        ...(Number(combo.comboPrice) > 0
          ? { offers: { '@type': 'Offer', price: Number(combo.comboPrice), priceCurrency: 'INR', url: canonical, availability: 'https://schema.org/InStock' } }
          : {})
      }
    : null;

  return (
    <>
      {combo && (
        <>
          <JsonLd data={serviceSchema} />
          <BreadcrumbSchema
            items={[
              { name: 'Home', url: `${CANONICAL_ORIGIN}/` },
              { name: 'Puja Combos', url: `${CANONICAL_ORIGIN}/puja-combos` },
              { name: combo.name, url: canonical }
            ]}
          />
        </>
      )}
      <InitialDataProvider value={combo ? { combo } : undefined}>{children}</InitialDataProvider>
    </>
  );
}
