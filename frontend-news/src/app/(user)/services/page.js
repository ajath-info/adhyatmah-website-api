import { Stack, Box, Typography, Grid, Container } from '@mui/material';
import PoojaCard from 'src/components/cards/service/PoojaCard';
import HeaderBreadcrumbs from '@/components/header-breadcrumbs';
import { canonicalMeta } from 'src/utils/seo';

const baseUrl = process.env.NEXT_PUBLIC_API_URL;

// SEO
export const metadata = {
    ...canonicalMeta('/services'),

    title: 'Hindu Ritual Services | Book a Verified Pandit',

    description:
        'Browse Hindu ritual services on Adhyatmah and book a verified pandit for ceremonies at home. Compare the puja, duration and dakshina before you confirm a date.',

};

// Master Service catalog (Admin -> Master Services) is now the single
// source of truth for this listing - was previously a hardcoded array.
// Only ACTIVE master services are returned by this API.
async function getAllServices() {
    try {
        const res = await fetch(
            `${baseUrl}/api/getHomepagePoojaServicesAll?page=1&limit=100`,
            { next: { revalidate: 60 } }
        );

        if (!res.ok) return [];

        const json = await res.json();
        return json?.data || [];
    } catch (error) {
        return [];
    }
}

export default async function ServicesPage() {
    const allServices = await getAllServices();

    return (
        <Container maxWidth="xl">

            {/* ── BANNER ── */}
            <HeaderBreadcrumbs
                heading="Puja Services in Delhi NCR"
                headingComponent="h1"
                links={[
                    { name: 'Home', href: '/' },
                    { name: 'Services' }
                ]}
                sx={{ mb: 3 }}
            />

            <Stack gap={4}>

                {/* ── CARDS GRID ── */}
                <Grid container spacing={2.5}>
                    {allServices.map((service, i) => (
                        <Grid size={{ lg: 3, md: 4, sm: 6, xs: 12 }} key={'service-' + i}>
                            <PoojaCard service={service} isLoading={false} />
                        </Grid>
                    ))}
                </Grid>
            </Stack>

        </Container>
    );
}