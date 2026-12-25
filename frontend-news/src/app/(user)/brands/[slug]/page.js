// app/brands/[slug]/page.jsx or page.tsx
import React from 'react';
import { notFound } from 'next/navigation';
import { Stack, Container, Typography } from '@mui/material';

import HeaderBreadcrumbs from '@/components/header-breadcrumbs';
import ProductList from 'src/components/_main/products';
import { CANONICAL_ORIGIN } from 'src/utils/seo';
// Static generation with ISR
export const revalidate = 60;

// Base URL
const baseUrl = process.env.NEXT_PUBLIC_API_URL;

export async function generateStaticParams() {
  try {
    if (!baseUrl) return [];
    const res = await fetch(`${baseUrl}/api/brands-slugs`, {
      next: { revalidate: 3600 } // Cache slug list for 1 hour
    });

    if (!res.ok) return [];

    const { data } = await res.json();

    return data?.map((brand) => ({ slug: brand.slug })) || [];
  } catch (err) {
    // eslint-disable-next-line no-console
    console.warn('generateStaticParams: failed to fetch brands-slugs', err);
    return [];
  }
}

// Generate metadata per brand
export async function generateMetadata({ params }) {
  const { slug } = await params;

  try {
    if (!baseUrl) return {};
    const res = await fetch(`${baseUrl}/api/brands/${slug}`, {
      cache: 'force-cache' // Prefer cached
    });

    if (!res.ok) return {};

    const { data: brand } = await res.json();

    if (!brand) return {};

    const cleanName = String(brand.name || '').replace(/^["'“”]+|["'“”]+$/g, '').trim();
    const ogImage = brand?.logo?.url || brand?.cover?.url;
    return {
      title: brand.metaTitle || cleanName,
      description: brand.metaDescription || brand.description,
      alternates: { canonical: `${CANONICAL_ORIGIN}/brands/${slug}` },
      openGraph: {
        title: cleanName,
        description: brand.metaDescription || brand.description,
        ...(ogImage ? { images: [{ url: ogImage, alt: cleanName }] } : {})
      },
      ...(ogImage
        ? {
            twitter: {
              card: 'summary_large_image',
              title: brand.metaTitle || cleanName,
              description: brand.metaDescription || brand.description,
              images: [ogImage]
            }
          }
        : {})
    };
  } catch (err) {
    // eslint-disable-next-line no-console
    console.warn('generateMetadata: failed to fetch brand', err);
    return {};
  }
}

// Main page component
export default async function BrandDetail({ params }) {
  const { slug } = await params;
  try {
    if (!baseUrl) return notFound();

    const res = await fetch(`${baseUrl}/api/brands/${slug}`, {
      next: { revalidate: 60 }
    });

    if (!res.ok) return notFound();

    const response = await res.json();
    if (!response?.success || !response?.data) return notFound();

    const { data: brand } = response;
    const cleanBrandName = String(brand?.name || '').replace(/^["'“”]+|["'“”]+$/g, '').trim();
    const cleanBrandDesc = String(brand?.description || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

    let filters = [];
    try {
      const res2 = await fetch(`${baseUrl}/api/products/filters`, { next: { revalidate: 60 } });
      if (res2.ok) {
        const response2 = await res2.json();
        filters = response2?.data || [];
      }
    } catch (err) {
      // eslint-disable-next-line no-console
      console.warn('BrandDetail: failed to fetch filters', err);
      filters = [];
    }

    return (
      <Container maxWidth="xl">
        <Stack gap={3}>
          <HeaderBreadcrumbs
            heading={cleanBrandName}
            headingComponent="h1"
            links={[{ name: 'Home', href: '/' }, { name: 'Brands', href: '/brands' }, { name: cleanBrandName }]}
          />
          <ProductList brand={brand} filters={filters} />
          {cleanBrandDesc.length >= 60 && (
            <Typography component="p" variant="body2" color="text.secondary" sx={{ pb: 4, maxWidth: 960, lineHeight: 1.75 }}>
              {cleanBrandDesc}
            </Typography>
          )}
        </Stack>
      </Container>
    );
  } catch (err) {
    // eslint-disable-next-line no-console
    console.warn('BrandDetail: failed to fetch brand data', err);
    return notFound();
  }

  return (
    <Container maxWidth="xl">
      <Stack gap={3}>
        <HeaderBreadcrumbs
          heading={brand?.name}
          headingComponent="h1"
          links={[{ name: 'Home', href: '/' }, { name: 'Brands', href: '/brands' }, { name: brand?.name }]}
        />
        <ProductList brand={brand} filters={filters} />
      </Stack>
    </Container>
  );
}
