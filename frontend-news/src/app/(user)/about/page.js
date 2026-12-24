import React from 'react';

// mui
import { Container } from '@mui/material';

// component import
import HeaderBreadcrumbs from '@/components/header-breadcrumbs';
import AboutUs from 'src/components/_main/about';
import { canonicalMeta } from 'src/utils/seo';


// SEO
export const metadata = {
  ...canonicalMeta('/about'),
  title: 'About Adhyatmah | Vedic Rituals & Puja Services',

  description: 'Adhyatmah connects families with verified pandits for Vedic rituals at home and authentic puja samagri. Learn how bookings, samagri and ceremonies are handled.',
};


// OPTIONAL
export const dynamic = 'force-dynamic';
export const revalidate = 0;


// PAGE
export default function Page() {
  return (
    <Container maxWidth="xl">

      <HeaderBreadcrumbs
        heading="About Adhyatmah"
        headingComponent="h1"
        links={[
          {
            name: 'Home',
            href: '/'
          },
          {
            name: 'About us'
          }
        ]}
      />

      <AboutUs />

    </Container>
  );
}