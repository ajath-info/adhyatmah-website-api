'use client';

import React, { useState } from 'react';
import { Chip, Stack } from '@mui/material';
import ProductsCarousel from '@/components/carousels/products-grid-slider';
import { SectionHeader } from './motion-primitives';

const TABS = [
  { key: 'bestSellers', label: 'Best Sellers', query: '?sort=sold' },
  { key: 'newArrivals', label: 'New Arrivals', query: '?sort=newest' },
  { key: 'topRated', label: 'Top Rated', query: '?sort=rating' }
];

export default function StoreShowcase({ storeHighlights = {} }) {
  const [activeTab, setActiveTab] = useState('bestSellers');

  const currentProducts = Array.isArray(storeHighlights?.[activeTab])
    ? storeHighlights[activeTab]
    : [];

  const hasAnyProducts = TABS.some(
    (tab) => Array.isArray(storeHighlights?.[tab.key]) && storeHighlights[tab.key].length > 0
  );

  if (!hasAnyProducts) return null;

  const activeMeta = TABS.find((t) => t.key === activeTab) || TABS[0];

  return (
    <Stack spacing={2.5}>
      <SectionHeader
        eyebrow="Authentic Spiritual Store"
        title="Curated"
        accent="Sacred Essentials"
        subtitle="Shop Rudraksha, Puja Kits, idols, and daily samagri with INR pricing and doorstep delivery."
        ctaLabel="Explore Store"
        ctaHref="/products"
        align="left"
      />

      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
        {TABS.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <Chip
              key={tab.key}
              label={tab.label}
              clickable
              onClick={() => setActiveTab(tab.key)}
              sx={{
                fontWeight: 700,
                fontSize: 13,
                px: 0.75,
                bgcolor: isActive ? '#E87722' : 'background.paper',
                color: isActive ? '#fff' : 'text.primary',
                border: '1px solid',
                borderColor: isActive ? '#E87722' : 'divider',
                '&:hover': {
                  bgcolor: isActive ? '#C5651D' : 'rgba(232,119,34,0.08)'
                }
              }}
            />
          );
        })}
      </Stack>

      <ProductsCarousel
        data={currentProducts}
        isLoading={false}
        query={activeMeta.query}
        desktopSlides={5}
      />
    </Stack>
  );
}
