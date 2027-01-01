import Link from 'next/link';
import { Stack, Box, Typography, Grid, Container } from '@mui/material';
import PoojaCard from 'src/components/cards/service/PoojaCard';
import HeaderBreadcrumbs from '@/components/header-breadcrumbs';
import PujaModeSwitch from '@/components/common/puja-mode-switch';
import { canonicalMeta } from 'src/utils/seo';
import { CITY_PAGES } from 'src/data/city-landings';

const baseUrl = process.env.NEXT_PUBLIC_API_URL;

// SEO
export const metadata = {
    ...canonicalMeta('/offline-puja-services'),

    title: 'Pandit for Puja at Home | Offline Puja Services',

    description:
        'Book a verified pandit for puja at home, including Griha Pravesh, Satyanarayan, havan and grah shanti. Choose the ritual, date and city, then confirm online.',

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
        <Container maxWidth="xl" sx={{ pb: { xs: 5, md: 7 } }}>

            {/* ── BANNER ── */}
            <HeaderBreadcrumbs
                heading="Puja Services"
                headingComponent="h1"
                links={[
                    { name: 'Home', href: '/' },
                    { name: 'Services' }
                ]}
                sx={{ mb: 2 }}
            />

            <PujaModeSwitch activeMode="offline" />

            <Stack gap={4}>

                {/* ── CARDS GRID ── */}
                <Grid container spacing={2.5}>
                    {allServices.map((service, i) => (
                        <Grid size={{ lg: 3, md: 4, sm: 6, xs: 12 }} key={'service-' + i}>
                            <PoojaCard service={service} isLoading={false} mode="offline" />
                        </Grid>
                    ))}
                </Grid>

                <Box>
                    <Typography component="h2" sx={{ fontSize: { xs: 20, md: 24 }, fontWeight: 700, mb: 1.5 }}>
                        Areas we serve
                    </Typography>
                    <Typography sx={{ fontSize: 15, color: 'text.secondary', mb: 1.5, maxWidth: 720 }}>
                        Pandits travel for home pujas across Delhi NCR. Choose your city for local booking details.
                    </Typography>
                    <Stack direction="row" flexWrap="wrap" gap={1.5}>
                        {CITY_PAGES.map((city) => (
                            <Typography
                                key={city.path}
                                component={Link}
                                href={city.path}
                                sx={{
                                    fontSize: 14.5,
                                    fontWeight: 700,
                                    color: 'primary.main',
                                    textDecoration: 'none',
                                    '&:hover': { textDecoration: 'underline' }
                                }}
                            >
                                Pandit for puja at home in {city.name}
                            </Typography>
                        ))}
                    </Stack>
                </Box>
            </Stack>

        </Container>
    );
}