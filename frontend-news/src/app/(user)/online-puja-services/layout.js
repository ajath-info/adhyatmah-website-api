import { NOINDEX } from 'src/utils/seo';

// "Coming Soon" page: keep it out of Google until the feature is live.
// Layout-level robots merges with the page's own title/description/canonical.
// When Online Puja goes live, delete this file and re-add the URL in
// src/utils/sitemap-entries.js.
export const metadata = { ...NOINDEX };

export default function Layout({ children }) {
    return children;
}