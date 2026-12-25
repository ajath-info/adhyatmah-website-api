import React from 'react';

// mui
import { Container } from '@mui/material';

// component
import HeaderBreadcrumbs from '@/components/header-breadcrumbs';
import BlogsListing from 'src/components/_main/blogs';
import { canonicalMeta } from 'src/utils/seo';

const baseUrl = process.env.NEXT_PUBLIC_API_URL;

// SEO
export const metadata = {
  ...canonicalMeta('/blogs'),
  title: 'Puja Guidance & Vedic Rituals Blog | Adhyatmah',
  description:
    'Read Adhyatmah articles on Vedic rituals, puja steps, muhurat and spiritual living. Guidance for families booking a pandit and planning a ceremony at home.'
};

export const revalidate = 60;

async function getBlogList() {
  if (!baseUrl) return { data: [], total: 0 };

  try {
    const res = await fetch(`${baseUrl}/api/articles?page=1&limit=12`, {
      next: { revalidate: 60 }
    });
    if (!res.ok) return { data: [], total: 0 };

    const json = await res.json();
    return { data: json?.data || [], total: json?.total || 0 };
  } catch (error) {
    return { data: [], total: 0 };
  }
}

export default async function Page() {
  const { data, total } = await getBlogList();

  return (
    <>
      <Container maxWidth="xl">
        <HeaderBreadcrumbs
          heading="Puja Guides & Vedic Rituals Blog"
          headingComponent="h1"
          links={[
            { name: 'Home', href: '/' },
            { name: 'Blogs' }
          ]}
        />
      </Container>

      <BlogsListing initialArticles={data} initialTotal={total} />
    </>
  );
}
