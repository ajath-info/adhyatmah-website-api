import { NOINDEX } from 'src/utils/seo';

// Private live Zoom meeting rooms must never be indexed by search engines.
export const metadata = { ...NOINDEX };

export default function PujaLiveLayout({ children }) {
  return children;
}
