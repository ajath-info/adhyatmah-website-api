import React from 'react';

// mui
import { Container } from '@mui/material';

// component
import HeaderBreadcrumbs from '@/components/header-breadcrumbs';
import KundaliGeneration from 'src/components/_main/kundali';
import { canonicalMeta } from 'src/utils/seo';

// SEO
export const metadata = {
    ...canonicalMeta('/kundali'),
    title: 'Kundali Generation | Adhyatmah',
    description:
        'Create a free Janam Kundali online from your date, time and place of birth. See Lagna, Rashi, Nakshatra, planetary positions and Dosha checks on Adhyatmah.'
};

// OPTIONAL
export const dynamic = 'force-dynamic';
export const revalidate = 0;

// PAGE
export default function Page() {
    return (
        <Container maxWidth="xl">
            <HeaderBreadcrumbs
                heading="Kundali Generation"
                headingComponent="h1"
                links={[
                    { name: 'Home', href: '/' },
                    { name: 'Kundali Generation' }
                ]}
            />

            <KundaliGeneration />
        </Container>
    );
}