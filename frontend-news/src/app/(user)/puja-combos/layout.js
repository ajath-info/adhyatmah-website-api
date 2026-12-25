import { CANONICAL_ORIGIN, canonicalMeta, canonicalUrl } from 'src/utils/seo';

// puja-combos/page.js is a client component, so it cannot export metadata itself.
// A layout can — this gives /puja-combos a self-referencing canonical, title and description.
export const metadata = {
    ...canonicalMeta('/puja-combos'),
    title: 'Puja Combos: Pandit, Samagri & Havan | Adhyatmah',
    description:
        'Book complete puja combos with a verified pandit, full samagri and havan kit, delivered together for your home. Pick a combo, choose a date and book online.',
    openGraph: {
        title: 'Puja Combos: Pandit, Samagri & Havan | Adhyatmah',
        description:
            'Book complete puja combos with a verified pandit, full samagri and havan kit, delivered together for your home. Pick a combo, choose a date and book online.',
        url: canonicalUrl('/puja-combos'),
        type: 'website',
        images: [{ url: `${CANONICAL_ORIGIN}/opengraph-image.png`, alt: 'Puja Combos: Pandit, Samagri & Havan | Adhyatmah' }]
    }
};

export default function PujaCombosLayout({ children }) {
    return children;
}