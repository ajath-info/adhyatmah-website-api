'use client';

import React from 'react';
import Link from 'next/link';
import { Box, Stack, Typography } from '@mui/material';
import {
  GiFireBowl,
  GiCrystalBall,
  GiPrayerBeads,
  GiTempleGate,
  GiCandleLight,
  GiStarsStack
} from 'react-icons/gi';
import { FaUserTie, FaShoppingBag, FaBoxOpen } from 'react-icons/fa';
import { MdComputer } from 'react-icons/md';

const SERVICES = [
  {
    icon: FaUserTie,
    title: 'Book Pandit',
    subtitle: 'Verified Vedic purohits',
    href: '/book-pandit-online',
    gradient: 'linear-gradient(135deg, #F97316 0%, #EA580C 100%)'
  },
  {
    icon: GiFireBowl,
    title: 'Offline Puja',
    subtitle: 'Sacred rituals at home',
    href: '/offline-puja-services',
    gradient: 'linear-gradient(135deg, #D97706 0%, #B45309 100%)'
  },
  {
    icon: MdComputer,
    title: 'Online Puja',
    subtitle: 'Live video ceremony',
    href: '/online-puja-services',
    gradient: 'linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)'
  },
  {
    icon: FaBoxOpen,
    title: 'Puja Combos',
    subtitle: 'Pandit + full samagri',
    href: '/puja-combos',
    gradient: 'linear-gradient(135deg, #E11D48 0%, #BE123C 100%)'
  },
  {
    icon: GiCandleLight,
    title: 'Instant Puja Kit',
    subtitle: 'Ready-to-use sacred boxes',
    href: '/products?category=instant-puja-kit',
    gradient: 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)'
  },
  {
    icon: GiCrystalBall,
    title: 'Panchang & Muhurat',
    subtitle: 'Tithi, Nakshatra & timing',
    href: '/panchang-muhurat',
    gradient: 'linear-gradient(135deg, #7C3AED 0%, #5B21B6 100%)'
  },
  {
    icon: GiStarsStack,
    title: 'Kundali Matching',
    subtitle: 'Guna milan & astrology',
    href: '/kundali-matching',
    gradient: 'linear-gradient(135deg, #9333EA 0%, #6D28D9 100%)'
  },
  {
    icon: GiPrayerBeads,
    title: 'Rudraksha & Malas',
    subtitle: 'Lab-tested spiritual beads',
    href: '/products?category=rudraksha',
    gradient: 'linear-gradient(135deg, #B45309 0%, #78350F 100%)'
  },
  {
    icon: GiTempleGate,
    title: 'Festivals & Vrats',
    subtitle: 'Upcoming sacred dates',
    href: '/festivals',
    gradient: 'linear-gradient(135deg, #059669 0%, #047857 100%)'
  },
  {
    icon: FaShoppingBag,
    title: 'Spiritual Store',
    subtitle: 'Idols, diyas & samagri',
    href: '/products',
    gradient: 'linear-gradient(135deg, #E87722 0%, #C2410C 100%)'
  }
];

export default function ServiceIcons() {
  return (
    <Box
      sx={{
        display: { xs: 'flex', md: 'grid' },
        gridTemplateColumns: { md: 'repeat(5, 1fr)' },
        gap: { xs: 1.5, md: 2 },
        overflowX: { xs: 'auto', md: 'visible' },
        pb: { xs: 1, md: 0 },
        scrollSnapType: { xs: 'x mandatory', md: 'none' },
        '&::-webkit-scrollbar': { display: 'none' },
        scrollbarWidth: 'none'
      }}
    >
      {SERVICES.map(({ icon: Icon, title, subtitle, href, gradient }) => (
        <Box
          key={title}
          component={Link}
          href={href}
          sx={{
            flex: { xs: '0 0 156px', sm: '0 0 176px', md: 'initial' },
            scrollSnapAlign: 'start',
            textDecoration: 'none',
            p: { xs: 1.75, md: 2.25 },
            borderRadius: 3.5,
            bgcolor: 'background.paper',
            border: '1px solid',
            borderColor: 'divider',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            gap: 1.25,
            boxShadow: (t) =>
              t.palette.mode === 'dark'
                ? '0 8px 24px rgba(0,0,0,0.32)'
                : '0 6px 22px rgba(36,21,17,0.05)',
            transition: 'all 0.28s cubic-bezier(0.22, 1, 0.36, 1)',
            '&:hover': {
              transform: 'translateY(-5px)',
              borderColor: 'rgba(232,119,34,0.55)',
              boxShadow: (t) =>
                t.palette.mode === 'dark'
                  ? '0 16px 36px rgba(232,119,34,0.2)'
                  : '0 16px 34px rgba(232,119,34,0.16)',
              '& .service-icon-wrap': {
                transform: 'scale(1.08) rotate(-2deg)'
              }
            }
          }}
        >
          <Stack
            className="service-icon-wrap"
            alignItems="center"
            justifyContent="center"
            sx={{
              width: 52,
              height: 52,
              borderRadius: 2.75,
              background: gradient,
              boxShadow: '0 8px 18px rgba(0,0,0,0.15)',
              transition: 'transform 0.28s cubic-bezier(0.22, 1, 0.36, 1)'
            }}
          >
            <Icon size={24} color="#fff" />
          </Stack>

          <Stack spacing={0.25}>
            <Typography
              sx={{
                fontSize: { xs: 13.5, md: 14.5 },
                fontWeight: 700,
                color: 'text.primary',
                lineHeight: 1.25
              }}
            >
              {title}
            </Typography>
            <Typography
              sx={{
                fontSize: 12,
                color: 'text.secondary',
                lineHeight: 1.35
              }}
            >
              {subtitle}
            </Typography>
          </Stack>
        </Box>
      ))}
    </Box>
  );
}
