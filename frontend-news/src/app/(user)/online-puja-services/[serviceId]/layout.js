import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import { CANONICAL_ORIGIN, isBadSlug, NOINDEX } from 'src/utils/seo';
import JsonLd from 'src/components/seo/json-ld';
import BreadcrumbSchema from 'src/components/seo/breadcrumb-schema';
import { InitialDataProvider } from 'src/components/seo/initial-data-context';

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
  const canonical = `${CANONICAL_ORIGIN}/online-puja-services/${serviceId}`;
  const service = await findMasterService(serviceId);

  if (!service) return { ...NOINDEX, alternates: { canonical } };

  const name = withPuja(service.name);
  const priceNum = Number(service.onlinePrice ?? service.price);
  const price = priceNum > 0 ? ` from ${inr(priceNum)}` : '';
  const duration = service.onlineDuration || service.duration;
  const title = `Book Online ${name} Live${price ? ` | ${inr(priceNum)}` : ''} | Adhyatmah`.slice(0, 70);
  const description = `Book live online ${name} performed by a verified Vedic pandit over video call${price}${duration ? ` (${duration})` : ''}. Join with family from anywhere.`.slice(0, 160);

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

export default async function OnlinePujaServiceLayout({ children, params }) {
  const { serviceId } = await params;
  const service = await findMasterService(serviceId);
  if (!service) return children;

  const canonical = `${CANONICAL_ORIGIN}/online-puja-services/${serviceId}`;
  const name = withPuja(service.name);
  const priceNum = Number(service.onlinePrice ?? service.price);

  const queryClient = new QueryClient();
  const pandits = await getJson('/api/getAllPandit?mode=online', 300);
  if (pandits) queryClient.setQueryData(['get-vendors', 'online'], pandits);

  const serviceSchema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    '@id': `${canonical}#service`,
    name: `Online ${name} with a verified pandit`,
    serviceType: name,
    url: canonical,
    ...(service.image?.url ? { image: toWww(service.image.url) } : {}),
    provider: { '@type': 'Organization', name: 'Adhyatmah', url: `${CANONICAL_ORIGIN}/` },
    ...(priceNum > 0
      ? { offers: { '@type': 'Offer', price: priceNum, priceCurrency: 'INR', url: canonical } }
      : {})
  };

  return (
    <>
      <JsonLd data={serviceSchema} />
      <BreadcrumbSchema
        items={[
          { name: 'Home', url: `${CANONICAL_ORIGIN}/` },
          { name: 'Online Puja Services', url: `${CANONICAL_ORIGIN}/online-puja-services` },
          { name, url: canonical }
        ]}
      />
      <InitialDataProvider value={{ serviceName: service.name }}>
        <HydrationBoundary state={dehydrate(queryClient)}>{children}</HydrationBoundary>
      </InitialDataProvider>
    </>
  );
}
