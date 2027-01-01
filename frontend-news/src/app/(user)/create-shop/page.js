import React from 'react';
// mui
import { Container, Stack, Typography } from '@mui/material';
import Link from 'next/link';
import ShopMain from '@/components/_main/shop';
import HeaderBreadcrumbs from '@/components/header-breadcrumbs';
import { canonicalMeta } from 'src/utils/seo';

// SEO: self-referencing canonical so this URL is never treated as a
// duplicate of another page.
export const metadata = {
  ...canonicalMeta('/create-shop'),
  title: 'Register as a Pandit Ji: Free Profile | Adhyatmah',
  description:
    'Are you a pandit in Delhi NCR? Create a free Adhyatmah profile, list the pujas you perform with your dakshina, and get verified puja bookings from families near you.'
};


export default function Page() {
  return (
    <Container
      maxWidth="xl"
      sx={{
        pb: { xs: 14, md: 10 },
        '& input, & textarea, & [role="combobox"], & .MuiInputBase-root': {
          scrollMarginTop: '120px'
        }
      }}
    >
      <Stack gap={3}>
        <HeaderBreadcrumbs heading="Create a pandit profile" headingComponent="h1" links={[{ name: 'Home', href: '/' }, { name: 'Create pandit profile' }]} />
        <Typography variant="body2" color="text.secondary">
          Only want to sell products, not offer Pandit services?{' '}
          <Link href="/sell-products" style={{ color: 'inherit', fontWeight: 600, textDecoration: 'underline' }}>
            Create a product-selling shop instead
          </Link>
        </Typography>
        <ShopMain />
      </Stack>
    </Container>
  );
}