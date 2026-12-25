import React from 'react';

// mui
import { Container } from '@mui/material';

// component
import KundaliGeneration from 'src/components/_main/kundali';
import { canonicalMeta } from 'src/utils/seo';

// SEO
export const metadata = {
    ...canonicalMeta('/kundali-generation'),
    title: 'Kundali Generation | Adhyatmah',
    description:
        'Generate your free Kundali (birth chart) online: Lagna, Rashi, Nakshatra, Navamsa, Mangal Dosha and Kaal Sarp Dosha from your birth date, time and place.'
};

// OPTIONAL
export const dynamic = 'force-dynamic';
export const revalidate = 0;

// PAGE
export default function Page() {
    return (
        <Container maxWidth="xl" sx={{ py: { xs: 2, md: 3 } }}>
            <h1
                style={{
                    position: 'absolute',
                    width: 1,
                    height: 1,
                    padding: 0,
                    margin: -1,
                    overflow: 'hidden',
                    clip: 'rect(0, 0, 0, 0)',
                    whiteSpace: 'nowrap',
                    border: 0
                }}
            >
                Kundali Generation
            </h1>
            <KundaliGeneration />
        </Container>
    );
}