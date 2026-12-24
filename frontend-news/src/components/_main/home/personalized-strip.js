'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Box, Chip, Paper, Stack, Typography } from '@mui/material';
import { IoSparkles, IoTimeOutline, IoLocationOutline, IoArrowForward } from 'react-icons/io5';

const RECENT_KEY = 'adhyatmah_recently_viewed_v1';

const createVendorSlug = (vendor) => {
  if (vendor?.slug) return vendor.slug;
  const cleaned = `${vendor?.firstName || ''}-${vendor?.lastName || ''}`
    .toLowerCase()
    .replace(/[^\x00-\x7F]/g, '')
    .replace(/\./g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return cleaned || `pandit-${vendor?.id || vendor?._id}`;
};

export default function PersonalizedStrip({ vendors = [], services = [] }) {
  const [city, setCity] = useState('All India');
  const [recentlyViewed, setRecentlyViewed] = useState([]);

  useEffect(() => {
    try {
      const savedCity = localStorage.getItem('adhyatmah_selected_city');
      if (savedCity) setCity(savedCity);
      const savedRecent = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
      if (Array.isArray(savedRecent)) setRecentlyViewed(savedRecent.slice(0, 6));
    } catch {
      // ignore
    }

    const handleCityEvent = (event) => {
      if (event?.detail) setCity(event.detail);
    };
    window.addEventListener('adhyatmah:city', handleCityEvent);
    return () => window.removeEventListener('adhyatmah:city', handleCityEvent);
  }, []);

  const recommendedPandit = useMemo(() => {
    if (!Array.isArray(vendors) || vendors.length === 0) return null;
    if (city && city !== 'All India') {
      const match = vendors.find((v) =>
        String(v.city || '').toLowerCase().includes(city.toLowerCase())
      );
      if (match) return match;
    }
    return vendors[0];
  }, [vendors, city]);

  const recommendedService = useMemo(() => {
    if (!Array.isArray(services) || services.length === 0) return null;
    return [...services].sort((a, b) => (Number(b.views) || 0) - (Number(a.views) || 0))[0];
  }, [services]);

  if (!recommendedPandit && !recommendedService && recentlyViewed.length === 0) {
    return null;
  }

  return (
    <Stack spacing={2}>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            md: recommendedPandit && recommendedService ? 'repeat(2, 1fr)' : '1fr'
          },
          gap: 2
        }}
      >
        {recommendedPandit && (
          <Paper
            component={Link}
            href={`/${createVendorSlug(recommendedPandit)}`}
            elevation={0}
            sx={{
              p: 2.25,
              borderRadius: 3.5,
              textDecoration: 'none',
              display: 'flex',
              alignItems: 'center',
              gap: 2,
              bgcolor: 'background.paper',
              border: '1px solid',
              borderColor: (t) =>
                t.palette.mode === 'dark' ? 'rgba(245,193,115,0.2)' : 'rgba(232,119,34,0.2)',
              boxShadow: (t) =>
                t.palette.mode === 'dark'
                  ? '0 10px 26px rgba(0,0,0,0.34)'
                  : '0 8px 24px rgba(36,21,17,0.06)',
              transition: 'all 0.25s ease',
              '&:hover': {
                transform: 'translateY(-3px)',
                borderColor: '#E87722'
              }
            }}
          >
            <Box
              component="img"
              src={recommendedPandit.image?.url || '/images/hero-banner1.webp'}
              alt={`${recommendedPandit.firstName || ''} ${recommendedPandit.lastName || ''}`}
              loading="lazy"
              sx={{
                width: 68,
                height: 68,
                borderRadius: 3,
                objectFit: 'cover',
                flexShrink: 0,
                border: '2px solid rgba(232,119,34,0.35)'
              }}
            />
            <Stack spacing={0.5} sx={{ flex: 1, minWidth: 0 }}>
              <Stack direction="row" alignItems="center" spacing={0.75} flexWrap="wrap">
                <Chip
                  icon={<IoSparkles size={12} color="#E87722" />}
                  label={city !== 'All India' ? `Top Pick in ${city}` : 'Smart Recommended Pandit'}
                  size="small"
                  sx={{
                    height: 22,
                    fontSize: 10.5,
                    fontWeight: 700,
                    bgcolor: 'rgba(232,119,34,0.12)',
                    color: (t) => (t.palette.mode === 'dark' ? '#F7A94B' : '#B35C02')
                  }}
                />
              </Stack>
              <Typography noWrap sx={{ fontSize: 15.5, fontWeight: 800, color: 'text.primary' }}>
                {(() => {
                  const raw = `${recommendedPandit.firstName || ''} ${recommendedPandit.lastName || ''}`.replace(/\s+/g, ' ').trim();
                  const words = raw.split(' ').filter((w, i, arr) => i === 0 || w.toLowerCase() !== arr[i - 1].toLowerCase());
                  const cleaned = words.join(' ');
                  if (!cleaned) return 'Pandit Ji';
                  return /^(pandit|pt\.?|acharya|shri|swami)\b/i.test(cleaned) ||
                    /^(आचार्य|पंडित|पं\.?|स्वामी|श्री)(\s|$)/.test(cleaned)
                    ? cleaned
                    : `Pandit ${cleaned}`;
                })()}
              </Typography>
              <Stack direction="row" alignItems="center" spacing={1.25} flexWrap="wrap">
                {recommendedPandit.city && !String(recommendedPandit.city).includes(',') && (
                  <Stack direction="row" alignItems="center" spacing={0.35}>
                    <IoLocationOutline size={13} color="#E87722" />
                    <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>
                      {String(recommendedPandit.city).trim().replace(/\b[a-z]/g, (ch) => ch.toUpperCase())}
                    </Typography>
                  </Stack>
                )}
                {recommendedPandit.minPrice && (
                  <Typography sx={{ fontSize: 12, fontWeight: 700, color: '#E87722' }}>
                    From ₹{Number(recommendedPandit.minPrice).toLocaleString('en-IN')}
                  </Typography>
                )}
              </Stack>
            </Stack>
            <IoArrowForward size={18} color="#E87722" style={{ flexShrink: 0 }} />
          </Paper>
        )}

        {recommendedService && (
          <Paper
            component={Link}
            href={`/offline-puja-services/${recommendedService.id}?name=${encodeURIComponent(recommendedService.name || '')}`}
            elevation={0}
            sx={{
              p: 2.25,
              borderRadius: 3.5,
              textDecoration: 'none',
              display: 'flex',
              alignItems: 'center',
              gap: 2,
              bgcolor: 'background.paper',
              border: '1px solid',
              borderColor: (t) =>
                t.palette.mode === 'dark' ? 'rgba(245,193,115,0.2)' : 'rgba(232,119,34,0.2)',
              boxShadow: (t) =>
                t.palette.mode === 'dark'
                  ? '0 10px 26px rgba(0,0,0,0.34)'
                  : '0 8px 24px rgba(36,21,17,0.06)',
              transition: 'all 0.25s ease',
              '&:hover': {
                transform: 'translateY(-3px)',
                borderColor: '#E87722'
              }
            }}
          >
            <Box
              component="img"
              src={recommendedService.image?.url || '/images/hero-banner2.webp'}
              alt={recommendedService.name}
              loading="lazy"
              sx={{
                width: 68,
                height: 68,
                borderRadius: 3,
                objectFit: 'cover',
                flexShrink: 0,
                border: '2px solid rgba(232,119,34,0.35)'
              }}
            />
            <Stack spacing={0.5} sx={{ flex: 1, minWidth: 0 }}>
              <Chip
                icon={<IoSparkles size={12} color="#E87722" />}
                label="Trending Puja Near You"
                size="small"
                sx={{
                  width: 'fit-content',
                  height: 22,
                  fontSize: 10.5,
                  fontWeight: 700,
                  bgcolor: 'rgba(212,160,23,0.14)',
                  color: (t) => (t.palette.mode === 'dark' ? '#FDE68A' : '#92400E')
                }}
              />
              <Typography noWrap sx={{ fontSize: 15.5, fontWeight: 800, color: 'text.primary' }}>
                {recommendedService.name}
              </Typography>
              <Stack direction="row" alignItems="center" spacing={1.5}>
                {recommendedService.price && (
                  <Typography sx={{ fontSize: 12.5, fontWeight: 700, color: '#E87722' }}>
                    ₹{Number(recommendedService.price).toLocaleString('en-IN')}
                  </Typography>
                )}
                {recommendedService.duration && (
                  <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>
                    {recommendedService.duration}
                  </Typography>
                )}
              </Stack>
            </Stack>
            <IoArrowForward size={18} color="#E87722" style={{ flexShrink: 0 }} />
          </Paper>
        )}
      </Box>

      {recentlyViewed.length > 0 && (
        <Stack direction="row" alignItems="center" spacing={1} flexWrap="wrap">
          <Stack direction="row" alignItems="center" spacing={0.5} sx={{ mr: 0.5 }}>
            <IoTimeOutline size={15} color="#E87722" />
            <Typography sx={{ fontSize: 12, fontWeight: 700, color: 'text.secondary' }}>
              Recently Viewed:
            </Typography>
          </Stack>
          {recentlyViewed.map((item) => (
            <Chip
              key={item.href || item.name}
              component={Link}
              href={item.href || '/products'}
              clickable
              size="small"
              label={item.name}
              sx={{ fontWeight: 600, fontSize: 12 }}
            />
          ))}
        </Stack>
      )}
    </Stack>
  );
}
