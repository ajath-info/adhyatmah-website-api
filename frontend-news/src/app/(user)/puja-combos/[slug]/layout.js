import { CANONICAL_ORIGIN, isBadSlug } from 'src/utils/seo';

// Client page => canonical via layout. Title/description keep inheriting the site defaults;
// only the canonical (no query string, www host) is declared here.
export async function generateMetadata({ params }) {
    const { slug } = await params;
    if (isBadSlug(slug)) return {};
    return { alternates: { canonical: `${CANONICAL_ORIGIN}/puja-combos/${slug}` } };
}

export default function PujaComboLayout({ children }) {
    return children;
}