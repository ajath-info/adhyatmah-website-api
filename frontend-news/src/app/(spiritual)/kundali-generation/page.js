import React from 'react';

// mui
import { Container } from '@mui/material';

// component
import KundaliGeneration from 'src/components/_main/kundali';
import PageInfoSection from 'src/components/seo/page-info-section';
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
            <PageInfoSection
                heading="About Online Janam Kundali (Vedic Birth Chart)"
                intro="A Janam Kundali maps the sky at the exact date, time and place of birth using Vedic astrology. Enter your birth details above to calculate your Lagna (Ascendant), Moon Sign (Rashi), Nakshatra and Pada, along with Rasi and Navamsa charts, planetary positions, Vimshottari Dasha periods, Mangal Dosha and Kaal Sarp Dosha checks."
                faqs={[
                    {
                        q: 'What details do I need to generate my Kundali?',
                        a: 'Provide your full name, date of birth, exact birth time (AM/PM) and birth place (or latitude and longitude coordinates).'
                    },
                    {
                        q: 'Which chart styles are supported?',
                        a: 'You can switch between North Indian, South Indian and East Indian birth chart layouts before generating your chart.'
                    },
                    {
                        q: 'What if Mangal Dosha or Kaal Sarp Dosha appears in my chart?',
                        a: 'You can review the result with an experienced pandit or explore Graha Shanti and dosha nivaran puja services on Adhyatmah.'
                    }
                ]}
            />
        </Container>
    );
}