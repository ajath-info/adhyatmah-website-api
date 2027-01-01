import React from 'react';
import { Stack, Box, Typography, Grid, Container } from '@mui/material';
import PoojaCard from 'src/components/cards/service/PoojaCard';
import HeaderBreadcrumbs from '@/components/header-breadcrumbs';
import PujaModeSwitch from '@/components/common/puja-mode-switch';
import { canonicalMeta } from 'src/utils/seo';

const baseUrl = process.env.NEXT_PUBLIC_API_URL;

// SEO
export const metadata = {
  ...canonicalMeta('/online-puja-services'),
  title: 'Online Puja Services | Live E-Puja by Verified Pandits',
  description:
    'Book online puja performed live by verified Vedic pandits. Participate with your family virtually from anywhere with authentic Vedic rituals and sankalp.'
};

export const dynamic = 'force-dynamic';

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

export default async function OnlinePujaServicesPage() {
  const allServices = await getAllServices();

  return (
    <Container maxWidth="xl" sx={{ pb: { xs: 5, md: 7 } }}>
      {/* ── BANNER ── */}
      <HeaderBreadcrumbs
        heading="Online Puja Services"
        headingComponent="h1"
        links={[
          { name: 'Home', href: '/' },
          { name: 'Online Puja' }
        ]}
        sx={{ mb: 2 }}
      />

      {/* ── 99pandit-style Home / E-Puja Switch ── */}
      <PujaModeSwitch activeMode="online" />

      <Stack gap={4}>
        {/* ── CARDS GRID ── */}
        <Grid container spacing={2.5}>
          {allServices.map((service, i) => (
            <Grid size={{ lg: 3, md: 4, sm: 6, xs: 12 }} key={'online-service-' + i}>
              <PoojaCard service={service} isLoading={false} mode="online" />
            </Grid>
          ))}
        </Grid>
      </Stack>
    </Container>
  );
}