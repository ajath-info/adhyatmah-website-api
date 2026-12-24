import { CANONICAL_ORIGIN, isBadSlug } from 'src/utils/seo';

// Without this the booking step would inherit the combo page's canonical (a different URL).
export async function generateMetadata({ params }) {
    const { slug } = await params;
    if (isBadSlug(slug)) return {};
    return { alternates: { canonical: `${CANONICAL_ORIGIN}/puja-combos/${slug}/book` } };
}

export default function PujaComboBookLayout({ children }) {
    return children;
}