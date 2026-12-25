import { CANONICAL_ORIGIN, isBadSlug, NOINDEX } from 'src/utils/seo';

// The /book step is a checkout form: useful to users but no search value and a
// near-duplicate of the combo page. noindex keeps it out of the index while
// still letting crawlers follow its links; the self canonical stops it from
// inheriting the combo page's canonical.
export async function generateMetadata({ params }) {
    const { slug } = await params;
    if (isBadSlug(slug)) return { ...NOINDEX };
    return {
        ...NOINDEX,
        alternates: { canonical: `${CANONICAL_ORIGIN}/puja-combos/${slug}/book` }
    };
}

export default function PujaComboBookLayout({ children }) {
    return children;
}
