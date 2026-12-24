import React from 'react';

// mui
import { Container, Stack } from '@mui/material';
import BrandsMain from '@/components/_main/brands';
import HeaderBreadcrumbs from '@/components/header-breadcrumbs';
import { canonicalMeta } from 'src/utils/seo';

// SEO
export const metadata = {
  ...canonicalMeta('/brands'),
  title: 'Puja Product Brands in India | Adhyatmah',

  description: 'Shop trusted puja product brands for agarbatti, diya, camphor and spiritual essentials. Compare authentic labels for daily worship, festivals and ceremonies.',
};


export default function BrandPage() {
  return (
    <Container maxWidth="xl">
      <Stack gap={3}>
        <HeaderBreadcrumbs heading="Brands" headingComponent="h1" links={[{ name: 'Home', href: '/' }, { name: 'Brands' }]} />
        <BrandsMain />
      </Stack>
    </Container>
  );
}