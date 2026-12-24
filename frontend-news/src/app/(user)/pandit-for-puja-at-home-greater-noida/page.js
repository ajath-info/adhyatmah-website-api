import CityLanding from 'src/components/_main/city-landing';
import { getCityPage } from 'src/data/city-landings';
import { canonicalMeta } from 'src/utils/seo';

const city = getCityPage('greater-noida');

export const metadata = {
  ...canonicalMeta(city.path),
  title: city.title,
  description: city.description
};

export default function Page() {
  return <CityLanding city={city} />;
}
