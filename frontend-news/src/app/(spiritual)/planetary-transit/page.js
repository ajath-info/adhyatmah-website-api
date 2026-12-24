import React from 'react';
import PlanetaryTransit from 'src/components/_main/planetary-transit';
import { canonicalMeta } from 'src/utils/seo';

export const metadata = {
    ...canonicalMeta('/planetary-transit'),
    title: 'Planetary Transit: Cosmic Movements & Impact | Adhyatmah',
    description:
        'Track live planetary positions, upcoming transits and retrogrades, and see how they may affect career, finance, relationships, health and spirituality.'
};

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default function Page() {
    return <PlanetaryTransit />;
}