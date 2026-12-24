import React from 'react';

// mui
import { Container } from '@mui/material';

// component
import ContactUsMain from '@/components/_main/contact-us';
import HeaderBreadcrumbs from '@/components/header-breadcrumbs';
import { canonicalMeta } from 'src/utils/seo';

// SEO
export const metadata = {
  ...canonicalMeta('/contact'),
  title: 'Contact Adhyatmah for Pandit Booking & Puja',

  description: 'Contact Adhyatmah to book a pandit, ask about a home puja, or get help with an order. Call, WhatsApp or write to the Noida team for dates, samagri and pricing.',
};

export default function Page() {
  return (
    <Container maxWidth="xl">
      <HeaderBreadcrumbs
        heading="Contact Us"
        links={[
          {
            name: 'Home',
            href: '/'
          },
          {
            name: 'Contact us'
          }
        ]}
      />
      <ContactUsMain />
    </Container>
  );
}
