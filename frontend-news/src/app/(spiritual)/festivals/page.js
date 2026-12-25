import React from 'react';
import fs from 'fs';
import path from 'path';

// mui
import { Container } from '@mui/material';

// component
import Festivals from 'src/components/_main/festivals';
import { canonicalMeta } from 'src/utils/seo';

// Read the festival photos folder ONCE on the server (build/request time),
// instead of letting the client guess filenames by firing dozens of
// speculative /images/festivals/<slug>.<ext> requests per card (that was
// causing 1000+ parallel 404s and a near-unusable page load). The client
// component just matches against this list — no network trial-and-error.
function getAvailableFestivalImages() {
    try {
        const dir = path.join(process.cwd(), 'public', 'images', 'festivals');
        return fs.readdirSync(dir).filter((f) => /\.(jpe?g|png|webp)$/i.test(f));
    } catch {
        return [];
    }
}

// SEO. The page is rendered per request, so the year in the title follows the
// calendar: from December onwards people search for next year's festivals.
export function generateMetadata() {
    const now = new Date(Date.now() + 5.5 * 60 * 60 * 1000); // IST
    const year = now.getUTCMonth() === 11 ? now.getUTCFullYear() + 1 : now.getUTCFullYear();
    return {
        ...canonicalMeta('/festivals'),
        title: `Hindu Festivals ${year}: Dates, Calendar & Muhurat | Adhyatmah`,
        description: `Hindu festival calendar ${year} with dates, significance and puja vidhi for Diwali, Holi, Navratri, Raksha Bandhan and more, plus the exact muhurat for your city.`
    };
}

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default function Page() {
    const availableImages = getAvailableFestivalImages();
    return (
        <Container maxWidth="xl" sx={{ py: { xs: 2, md: 3 } }}>
            <Festivals availableImages={availableImages} />
        </Container>
    );
}