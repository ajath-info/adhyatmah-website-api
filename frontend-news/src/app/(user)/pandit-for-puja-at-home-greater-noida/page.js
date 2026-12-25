import CityLanding from 'src/components/_main/city-landing';
import { getCityPage } from 'src/data/city-landings';
import { CANONICAL_ORIGIN, canonicalMeta, canonicalUrl } from 'src/utils/seo';

const city = getCityPage('greater-noida');

export const metadata = {
  ...canonicalMeta(city.path),
  title: city.title,
  description: city.description,
  openGraph: {
    title: city.title,
    description: city.description,
    url: canonicalUrl(city.path),
    type: 'website',
    images: [{ url: `${CANONICAL_ORIGIN}/opengraph-image.png`, alt: city.title }]
  }
};

export default function Page() {
  return <CityLanding city={city} />;
}
