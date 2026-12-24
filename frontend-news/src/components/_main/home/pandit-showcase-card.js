'use client';

import React from 'react';
import Link from 'next/link';
import {
  Box,
  Button,
  Chip,
  IconButton,
  Paper,
  Stack,
  Tooltip,
  Typography
} from '@mui/material';
import { MdVerified, MdLocationOn, MdCompareArrows } from 'react-icons/md';
import { BsStarFill, BsHeart, BsHeartFill } from 'react-icons/bs';
import { IoLanguageOutline } from 'react-icons/io5';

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

const formatPanditName = (vendor) => {
  const raw = `${vendor?.firstName || ''} ${vendor?.lastName || ''}`
    .replace(/\s+/g, ' ')
    .trim();
  if (!raw) return 'Pandit Ji';
  // Collapse consecutive duplicate words (e.g. "मिश्र मिश्र")
  const words = raw.split(' ').filter((w, i, arr) => i === 0 || w.toLowerCase() !== arr[i - 1].toLowerCase());
  const cleaned = words.join(' ');
  const titled = /^[a-z]/.test(cleaned)
    ? cleaned.replace(/\b[a-z]/g, (ch) => ch.toUpperCase())
    : cleaned;
  if (
    /^(pandit|pt\.?|acharya|shri|swami)\b/i.test(titled) ||
    /^(आचार्य|पंडित|पं\.?|स्वामी|श्री)(\s|$)/.test(titled)
  ) {
    return titled;
  }
  return `Pandit ${titled}`;
};

const formatCityLabel = (raw = '') =>
  String(raw)
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/\b[a-z]/g, (ch) => ch.toUpperCase());

export default function PanditShowcaseCard({
  vendor,
  isFavorite = false,
  isCompared = false,
  onToggleFavorite,
  onToggleCompare
}) {
  const displayName = formatPanditName(vendor);
  const imageUrl = vendor?.image?.url || '';
  const slug = createVendorSlug(vendor);
  const profileUrl = `/${slug}`;
  const bookUrl = `/${slug}`;

  const rawLangs = Array.isArray(vendor?.language)
    ? vendor.language
    : typeof vendor?.language === 'string' && vendor.language.trim()
      ? vendor.language.split(',').map((l) => l.trim())
      : [];
  const languages = rawLangs
    .filter((l) => l && !/^others?$/i.test(String(l).trim()))
    .map((l) => formatCityLabel(l))
    .slice(0, 3);
  const cityLabel = vendor?.city ? formatCityLabel(vendor.city) : '';

  const experienceText = vendor?.experience
    ? `${String(vendor.experience).replace(/\D+/g, '') || vendor.experience}+ yrs exp`
    : null;

  const hasRating = Number(vendor?.rating) > 0;
  const completedPujas = Number(vendor?.completedPujas) || 0;
  const minPrice = Number(vendor?.minPrice) > 0 ? Number(vendor.minPrice) : null;
  const serviceCount = Array.isArray(vendor?.services) ? vendor.services.length : 0;

  return (
    <Paper
      elevation={0}
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        borderRadius: 4,
        overflow: 'hidden',
        bgcolor: 'background.paper',
        border: '1px solid',
        borderColor: isCompared ? '#E87722' : 'divider',
        boxShadow: (t) =>
          t.palette.mode === 'dark'
            ? '0 10px 28px rgba(0,0,0,0.36)'
            : '0 8px 26px rgba(36,21,17,0.06)',
        transition: 'all 0.28s cubic-bezier(0.22, 1, 0.36, 1)',
        '&:hover': {
          transform: 'translateY(-6px)',
          borderColor: 'rgba(232,119,34,0.55)',
          boxShadow: (t) =>
            t.palette.mode === 'dark'
              ? '0 18px 40px rgba(0,0,0,0.5)'
              : '0 18px 42px rgba(232,119,34,0.16)',
          '& .pandit-photo': { transform: 'scale(1.05)' }
        }
      }}
    >
      {/* Portrait Image Frame */}
      <Box
        sx={{
          position: 'relative',
          height: 215,
          overflow: 'hidden',
          bgcolor: (t) => (t.palette.mode === 'dark' ? '#241812' : '#F8ECE0')
        }}
      >
        {imageUrl ? (
          <Box
            component="img"
            className="pandit-photo"
            src={imageUrl}
            alt={displayName}
            loading="lazy"
            sx={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: '50% 18%',
              transition: 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)'
            }}
          />
        ) : (
          <Stack alignItems="center" justifyContent="center" sx={{ height: '100%' }}>
            <Typography sx={{ fontSize: 56, fontWeight: 800, color: '#E87722' }}>
              {(vendor?.firstName || 'P').charAt(0).toUpperCase()}
            </Typography>
          </Stack>
        )}

        {/* Bottom Scrim */}
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(180deg, rgba(0,0,0,0.28) 0%, transparent 40%, rgba(18,10,5,0.75) 100%)',
            pointerEvents: 'none'
          }}
        />

        {/* Top-left Verified Pill */}
        <Chip
          icon={<MdVerified size={14} color="#fff" />}
          label="Verified"
          size="small"
          sx={{
            position: 'absolute',
            top: 12,
            left: 12,
            height: 24,
            fontSize: 11,
            fontWeight: 700,
            bgcolor: 'rgba(22,163,74,0.92)',
            color: '#fff',
            backdropFilter: 'blur(6px)'
          }}
        />

        {/* Top-right Favorite & Compare Actions */}
        <Stack direction="row" spacing={0.75} sx={{ position: 'absolute', top: 10, right: 10 }}>
          <Tooltip title={isCompared ? 'Remove from compare' : 'Compare pandit'}>
            <IconButton
              size="small"
              onClick={() => onToggleCompare?.(vendor)}
              aria-label={isCompared ? 'Remove from compare' : 'Compare pandit'}
              sx={{
                width: 32,
                height: 32,
                bgcolor: isCompared ? '#E87722' : 'rgba(0,0,0,0.48)',
                color: '#fff',
                backdropFilter: 'blur(6px)',
                '&:hover': { bgcolor: isCompared ? '#C5651D' : 'rgba(0,0,0,0.72)' }
              }}
            >
              <MdCompareArrows size={16} />
            </IconButton>
          </Tooltip>

          <Tooltip title={isFavorite ? 'Remove favorite' : 'Save favorite'}>
            <IconButton
              size="small"
              onClick={() => onToggleFavorite?.(vendor.id)}
              aria-label={isFavorite ? 'Remove favorite' : 'Save favorite'}
              sx={{
                width: 32,
                height: 32,
                bgcolor: 'rgba(0,0,0,0.48)',
                color: isFavorite ? '#FF5A79' : '#fff',
                backdropFilter: 'blur(6px)',
                '&:hover': { bgcolor: 'rgba(0,0,0,0.72)' }
              }}
            >
              {isFavorite ? <BsHeartFill size={14} /> : <BsHeart size={14} />}
            </IconButton>
          </Tooltip>
        </Stack>

        {/* Bottom Overlay: City & Rating */}
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          sx={{ position: 'absolute', bottom: 10, left: 12, right: 12 }}
        >
          {cityLabel ? (
            <Stack direction="row" alignItems="center" spacing={0.4}>
              <MdLocationOn size={14} color="#FFB84D" />
              <Typography noWrap sx={{ fontSize: 12, fontWeight: 600, color: '#fff' }}>
                {cityLabel}
              </Typography>
            </Stack>
          ) : (
            <span />
          )}

          {hasRating && (
            <Stack
              direction="row"
              alignItems="center"
              spacing={0.4}
              sx={{
                px: 1,
                py: 0.3,
                borderRadius: 999,
                bgcolor: 'rgba(0,0,0,0.62)',
                backdropFilter: 'blur(6px)'
              }}
            >
              <BsStarFill size={11} color="#FBBF24" />
              <Typography sx={{ fontSize: 11.5, fontWeight: 700, color: '#fff' }}>
                {Number(vendor.rating).toFixed(1)}
                {vendor.reviewCount ? ` (${vendor.reviewCount})` : ''}
              </Typography>
            </Stack>
          )}
        </Stack>
      </Box>

      {/* Body */}
      <Stack spacing={1.2} sx={{ p: 2, flex: 1 }}>
        <Box>
          <Typography
            noWrap
            sx={{ fontSize: 16, fontWeight: 800, color: 'text.primary', lineHeight: 1.3 }}
          >
            {displayName}
          </Typography>
          <Stack direction="row" alignItems="center" spacing={1} sx={{ mt: 0.35 }} flexWrap="wrap">
            {experienceText && (
              <Typography sx={{ fontSize: 12, color: 'text.secondary', fontWeight: 500 }}>
                {experienceText}
              </Typography>
            )}
            {completedPujas > 0 && (
              <Typography sx={{ fontSize: 12, color: '#16a34a', fontWeight: 700 }}>
                {completedPujas} {completedPujas === 1 ? 'puja' : 'pujas'} done
              </Typography>
            )}
            {!completedPujas && serviceCount > 0 && (
              <Typography sx={{ fontSize: 12, color: 'text.secondary', fontWeight: 500 }}>
                {serviceCount} rituals offered
              </Typography>
            )}
          </Stack>
        </Box>

        {languages.length > 0 && (
          <Stack direction="row" alignItems="center" spacing={0.5} flexWrap="wrap" useFlexGap>
            <IoLanguageOutline size={13} color="#E87722" />
            {languages.map((lang) => (
              <Chip
                key={lang}
                label={lang}
                size="small"
                sx={{
                  height: 20,
                  fontSize: 10.5,
                  fontWeight: 600,
                  bgcolor: (t) =>
                    t.palette.mode === 'dark'
                      ? 'rgba(232,119,34,0.14)'
                      : 'rgba(232,119,34,0.08)',
                  color: 'text.primary'
                }}
              />
            ))}
          </Stack>
        )}

        <Stack
          direction="row"
          alignItems="baseline"
          justifyContent="space-between"
          sx={{ mt: 'auto !important', pt: 0.5 }}
        >
          {minPrice ? (
            <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>
              Starts from{' '}
              <Box component="span" sx={{ fontSize: 16, fontWeight: 800, color: 'text.primary' }}>
                ₹{minPrice.toLocaleString('en-IN')}
              </Box>
            </Typography>
          ) : (
            <Typography sx={{ fontSize: 12, fontWeight: 600, color: 'text.secondary' }}>
              Custom Dakshina
            </Typography>
          )}
        </Stack>

        <Stack direction="row" spacing={1} sx={{ pt: 0.5 }}>
          <Button
            component={Link}
            href={profileUrl}
            variant="outlined"
            fullWidth
            size="small"
            sx={{
              borderRadius: 999,
              textTransform: 'none',
              fontWeight: 700,
              fontSize: 12.5,
              py: 0.75,
              borderColor: 'rgba(232,119,34,0.45)',
              color: (t) => (t.palette.mode === 'dark' ? '#F7A94B' : '#B35C02'),
              '&:hover': { borderColor: '#E87722', bgcolor: 'rgba(232,119,34,0.08)' }
            }}
          >
            Profile
          </Button>
          <Button
            component={Link}
            href={bookUrl}
            variant="contained"
            fullWidth
            size="small"
            sx={{
              borderRadius: 999,
              textTransform: 'none',
              fontWeight: 700,
              fontSize: 12.5,
              py: 0.75,
              bgcolor: '#E87722',
              color: '#fff',
              boxShadow: 'none',
              '&:hover': { bgcolor: '#C5651D', boxShadow: 'none' }
            }}
          >
            Book Now
          </Button>
        </Stack>
      </Stack>
    </Paper>
  );
}
