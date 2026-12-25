import React from 'react';

// mui
import { Container, Stack } from '@mui/material';
import BrandsMain from '@/components/_main/brands';
import HeaderBreadcrumbs from '@/components/header-breadcrumbs';
import PageInfoSection from 'src/components/seo/page-info-section';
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
        <PageInfoSection
          heading="Shop Trusted Spiritual Brands on Adhyatmah"
          intro="Compare authentic spiritual and puja product brands curated for home worship, temple rituals and Hindu festivals. Every product listing displays transparent INR pricing so families can pick complete samagri and devotional essentials confidently."
          faqs={[
            {
              q: 'How are products listed under each brand?',
              a: 'Open any brand page to browse its active puja kits, idols, rudraksha or incense listings with pricing in INR and pan-India delivery.'
            }
          ]}
        />
      </Stack>
    </Container>
  );
}