'use client';

import React from 'react';
import Link from 'next/link';
import { Box, Stack, Typography, Button } from '@mui/material';
import { GiPrayerBeads, GiFireBowl } from 'react-icons/gi';
import { MdVerified, MdLocationCity, MdInventory2 } from 'react-icons/md';
import { BsStarFill } from 'react-icons/bs';
import { IoArrowForward } from 'react-icons/io5';
import { AnimatedCounter } from './motion-primitives';

export default function WhyChooseUs({ stats = {} }) {
  const liveItems = [
    {
      icon: GiPrayerBeads,
      value: Number(stats?.totalBookings) || 0,
      suffix: '+',
      label: 'Puja Bookings'
    },
    {
      icon: MdVerified,
      value: Number(stats?.verifiedPandits) || 0,
      suffix: '+',
      label: 'Verified Pandits'
    },
    {
      icon: GiFireBowl,
      value: Number(stats?.masterServices) || 0,
      suffix: '+',
      label: 'Authentic Rituals'
    },
    {
      icon: MdInventory2,
      value: Number(stats?.totalProducts) || 0,
      suffix: '+',
      label: 'Spiritual Products'
    },
    {
      icon: MdLocationCity,
      value: Number(stats?.citiesCovered) || 0,
      suffix: '+',
      label: 'Cities Served'
    }
  ].filter((item) => item.value > 0);

  if (Number(stats?.avgRating) > 0 && liveItems.length >= 4) {
    liveItems[liveItems.length - 1] = {
      icon: BsStarFill,
      value: Number(stats.avgRating),
      decimals: 1,
      suffix: '/5',
      label: `Rating (${Number(stats?.totalReviews || 0)} reviews)`
    };
  }

  return (
    <Box
      sx={{
        borderRadius: 4,
        px: { xs: 3, md: 5 },
        py: { xs: 3.5, md: 4.5 },
        overflow: 'hidden',
        position: 'relative',
        background:
          'linear-gradient(125deg, #241208 0%, #4A1F08 48%, #B45309 100%)',
        boxShadow: '0 22px 54px rgba(36,18,8,0.28)',
        border: '1px solid rgba(255,204,128,0.22)'
      }}
    >
      {/* Subtle Sacred Gold Aura */}
      <Box
        sx={{
          position: 'absolute',
          top: -90,
          right: -70,
          width: 280,
          height: 280,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255,193,7,0.26) 0%, transparent 70%)',
          pointerEvents: 'none'
        }}
      />
      <Box
        sx={{
          position: 'absolute',
          bottom: -80,
          left: '35%',
          width: 240,
          height: 240,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(232,119,34,0.22) 0%, transparent 70%)',
          pointerEvents: 'none'
        }}
      />

      <Stack
        direction={{ xs: 'column', lg: 'row' }}
        alignItems="center"
        spacing={{ xs: 3, lg: 5 }}
        sx={{ position: 'relative', zIndex: 1 }}
      >
        {/* Left Copy */}
        <Stack
          spacing={1.5}
          alignItems={{ xs: 'center', lg: 'flex-start' }}
          sx={{ maxWidth: { lg: 300 }, flexShrink: 0, textAlign: { xs: 'center', lg: 'left' } }}
        >
          <Typography
            sx={{
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: 1.8,
              textTransform: 'uppercase',
              color: '#FCD34D'
            }}
          >
            Live Platform Metrics
          </Typography>
          <Typography
            sx={{
              fontSize: { xs: 23, md: 27 },
              fontWeight: 800,
              color: '#fff',
              lineHeight: 1.2
            }}
          >
            Why Devotees Trust Adhyatmah
          </Typography>
          <Typography sx={{ fontSize: 13.5, color: 'rgba(255,245,232,0.8)', lineHeight: 1.55 }}>
            Real numbers synced directly with our live bookings, verified pandit network, and spiritual store.
          </Typography>
          <Button
            component={Link}
            href="/about"
            variant="contained"
            endIcon={<IoArrowForward size={14} />}
            sx={{
              mt: 0.5,
              borderRadius: 999,
              px: 2.75,
              py: 0.9,
              bgcolor: '#fff',
              color: '#7C2D12',
              fontWeight: 700,
              fontSize: 13,
              textTransform: 'none',
              boxShadow: 'none',
              '&:hover': { bgcolor: '#FEF3C7', boxShadow: 'none' }
            }}
          >
            Our Story
          </Button>
        </Stack>

        {/* Live Animated Stat Cards */}
        <Box
          sx={{
            flex: 1,
            width: '100%',
            display: 'grid',
            gridTemplateColumns: {
              xs: 'repeat(2, 1fr)',
              sm: 'repeat(3, 1fr)',
              md: `repeat(${Math.min(liveItems.length || 5, 5)}, 1fr)`
            },
            gap: 1.5
          }}
        >
          {liveItems.map(({ icon: Icon, value, decimals = 0, suffix, label }) => (
            <Stack
              key={label}
              alignItems="center"
              justifyContent="center"
              spacing={0.85}
              sx={{
                p: { xs: 2, md: 2.25 },
                borderRadius: 3,
                bgcolor: 'rgba(255,255,255,0.08)',
                border: '1px solid rgba(255,220,170,0.18)',
                backdropFilter: 'blur(8px)',
                textAlign: 'center',
                transition: 'transform 0.25s ease, background-color 0.25s ease',
                '&:hover': {
                  transform: 'translateY(-3px)',
                  bgcolor: 'rgba(255,255,255,0.14)'
                }
              }}
            >
              <Stack
                alignItems="center"
                justifyContent="center"
                sx={{
                  width: 44,
                  height: 44,
                  borderRadius: '50%',
                  bgcolor: 'rgba(252,211,77,0.18)'
                }}
              >
                <Icon size={22} color="#FCD34D" />
              </Stack>
              <Typography
                sx={{
                  fontSize: { xs: 22, md: 28 },
                  fontWeight: 800,
                  color: '#fff',
                  lineHeight: 1.05,
                  letterSpacing: '-0.02em'
                }}
              >
                <AnimatedCounter value={value} decimals={decimals} suffix={suffix} />
              </Typography>
              <Typography
                sx={{
                  fontSize: 12,
                  color: 'rgba(255,245,232,0.82)',
                  fontWeight: 500,
                  lineHeight: 1.3
                }}
              >
                {label}
              </Typography>
            </Stack>
          ))}
        </Box>
      </Stack>
    </Box>
  );
}
