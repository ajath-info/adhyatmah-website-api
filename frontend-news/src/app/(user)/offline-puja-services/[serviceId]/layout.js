import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import { CANONICAL_ORIGIN, isBadSlug, NOINDEX } from 'src/utils/seo';
import JsonLd from 'src/components/seo/json-ld';
import BreadcrumbSchema from 'src/components/seo/breadcrumb-schema';
import { InitialDataProvider } from 'src/components/seo/initial-data-context';

// "Pandits for <puja>" listing. The page is a client component that reads the
// puja name from ?name=, which the canonical URL (no query string) does not
// carry — so the canonical page used to show "No Pandits found". This layout
// resolves the puja from its master-service id on the server, so the page can:
//   - render the right pandits at the canonical URL (name passed via context),
//   - ship real HTML (pandit list seeded into React Query), and
//   - carry its own title, description and Service/Breadcrumb schema.
// Rendered per request because the client page reads search params.
export const dynamic = 'force-dynamic';

const baseUrl = process.env.NEXT_PUBLIC_API_URL;

async function getJson(path, revalidate = 300) {
  if (!baseUrl) return null;
  try {
    const res = await fetch(`${baseUrl}${path}`, { next: { revalidate } });
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}

async function findMasterService(serviceId) {
  if (isBadSlug(serviceId)) return null;
  const json = await getJson('/api/getHomepagePoojaServicesAll?page=1&limit=100', 600);
  return (json?.data || []).find((svc) => String(svc?.id) === String(serviceId)) || null;
}

const inr = (n) => `₹${Number(n).toLocaleString('en-IN')}`;
const withPuja = (name) => (/\b(puja|pooja|path|jaap|katha|sanskar|havan|daan)\b/i.test(name) ? name : `${name} Puja`);
const toWww = (url) => (url ? String(url).replace(/^https?:\/\/adhyatmah\.com\//i, `${CANONICAL_ORIGIN}/`) : '');

export async function generateMetadata({ params }) {
  const { serviceId } = await params;
  const canonical = `${CANONICAL_ORIGIN}/offline-puja-services/${serviceId}`;
  const service = await findMasterService(serviceId);

  // Unknown id: keep it out of the index instead of serving a soft 404.
  if (!service) return { ...NOINDEX, alternates: { canonical } };

  const name = withPuja(service.name);
  const price = Number(service.price) > 0 ? ` from ${inr(service.price)}` : '';
  const title = `Book Pandit for ${name} at Home${price ? ` | ${inr(service.price)}` : ''} | Adhyatmah`.slice(0, 70);
  const description = `Book a verified pandit for ${name} at home in Delhi, Noida, Greater Noida, Ghaziabad and Gurugram${price}${service.duration ? ` (${service.duration})` : ''}. Compare pandits, languages and book online.`.slice(0, 160);

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      ...(service.image?.url ? { images: [{ url: toWww(service.image.url), alt: name }] } : {})
    }
  };
}

export default async function OfflinePujaServiceLayout({ children, params }) {
  const { serviceId } = await params;
  const service = await findMasterService(serviceId);
  if (!service) return children;

  const canonical = `${CANONICAL_ORIGIN}/offline-puja-services/${serviceId}`;
  const name = withPuja(service.name);

  // Seed the same React Query key the page uses so the pandit list is in the
  // server HTML. The client hydrates identical data (no visual change).
  const queryClient = new QueryClient();
  const pandits = await getJson('/api/getAllPandit?mode=offline', 300);
  if (pandits) queryClient.setQueryData(['get-vendors', 'offline'], pandits);

  const serviceSchema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    '@id': `${canonical}#service`,
    name: `${name} with a verified pandit`,
    serviceType: name,
    url: canonical,
    ...(service.image?.url ? { image: toWww(service.image.url) } : {}),
    provider: { '@type': 'Organization', name: 'Adhyatmah', url: `${CANONICAL_ORIGIN}/` },
    areaServed: ['Delhi', 'Noida', 'Greater Noida', 'Ghaziabad', 'Gurugram'].map((city) => ({ '@type': 'City', name: city })),
    ...(Number(service.price) > 0
      ? { offers: { '@type': 'Offer', price: Number(service.price), priceCurrency: 'INR', url: canonical } }
      : {})
  };

  return (
    <>
      <JsonLd data={serviceSchema} />
      <BreadcrumbSchema
        items={[
          { name: 'Home', url: `${CANONICAL_ORIGIN}/` },
          { name: 'Puja Services', url: `${CANONICAL_ORIGIN}/offline-puja-services` },
          { name, url: canonical }
        ]}
      />
      <InitialDataProvider value={{ serviceName: service.name }}>
        <HydrationBoundary state={dehydrate(queryClient)}>{children}</HydrationBoundary>
      </InitialDataProvider>
    </>
  );
}
