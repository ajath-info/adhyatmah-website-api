'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { toast } from 'react-hot-toast';
import { Box, Button, Chip, Grid, Paper, Stack, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { GiSun, GiMoon, GiSunrise, GiSunset, GiTempleGate } from 'react-icons/gi';
import { IoArrowForward, IoCopyOutline, IoCheckmarkOutline, IoCalendarOutline } from 'react-icons/io5';
import { MdLocalOffer, MdOutlineVerified } from 'react-icons/md';
import { SectionHeader } from './motion-primitives';

function parseFestivalDate(dateStr) {
  if (!dateStr) return null;
  const [y, m, d] = String(dateStr).split('-').map(Number);
  if (!y || !m || !d) return null;
  // Target 06:00 IST (00:30 UTC) on the festival morning
  return new Date(Date.UTC(y, m - 1, d, 0, 30, 0));
}

function getCountdownParts(targetDate) {
  if (!targetDate) return null;
  const diff = Math.max(0, targetDate.getTime() - Date.now());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds };
}

function formatShortDate(dateStr) {
  if (!dateStr) return '';
  const [y, m, d] = String(dateStr).split('-').map(Number);
  if (!y || !m || !d) return dateStr;
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC'
  });
}

function formatTime(timeVal) {
  if (!timeVal) return '—';
  if (typeof timeVal === 'string' && timeVal.includes('T')) {
    const dt = new Date(timeVal);
    if (!Number.isNaN(dt.getTime())) {
      return dt.toLocaleTimeString('en-IN', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
        timeZone: 'Asia/Kolkata'
      });
    }
  }
  return String(timeVal);
}

const CATEGORY_COLORS = {
  Festival: '#E87722',
  Ekadashi: '#7C3AED',
  'Pradosh Vrat': '#2563EB',
  Vrat: '#059669',
  Purnima: '#D97706',
  Amavasya: '#475569',
  'Shubh Din': '#E11D48'
};

export default function FestivalShowcase({
  upcomingFestivals = [],
  todayPanchang = null,
  activeCoupons = []
}) {
  const festivals = useMemo(
    () => (Array.isArray(upcomingFestivals) ? upcomingFestivals.slice(0, 6) : []),
    [upcomingFestivals]
  );
  const nextFestival = festivals[0] || null;
  const targetDate = useMemo(() => parseFestivalDate(nextFestival?.date), [nextFestival?.date]);

  const [countdown, setCountdown] = useState(null);
  const [copiedCode, setCopiedCode] = useState('');

  useEffect(() => {
    if (!targetDate) return undefined;
    setCountdown(getCountdownParts(targetDate));
    const interval = setInterval(() => {
      setCountdown(getCountdownParts(targetDate));
    }, 1000);
    return () => clearInterval(interval);
  }, [targetDate]);

  if (!festivals.length && !todayPanchang && !activeCoupons.length) {
    return null;
  }

  const handleCopyCoupon = async (code) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      toast.success(`Coupon ${code} copied!`);
      setTimeout(() => setCopiedCode(''), 2200);
    } catch {
      toast.error('Unable to copy coupon code.');
    }
  };

  return (
    <Stack spacing={3}>
      <SectionHeader
        eyebrow="Sacred Calendar & Muhurat"
        title="Upcoming Festivals &"
        accent="Today's Panchang"
        subtitle="Plan your vrats, rituals, and auspicious timings with live calendar updates."
        ctaLabel="View All Festivals"
        ctaHref="/festivals"
        align="left"
      />

      <Grid container spacing={2.5} alignItems="stretch">
        {/* Left: Next Festival Spotlight + Live Countdown */}
        {nextFestival && (
          <Grid size={{ xs: 12, lg: todayPanchang ? 7 : 12 }}>
            <Box
              sx={{
                position: 'relative',
                height: '100%',
                minHeight: 280,
                borderRadius: 4,
                overflow: 'hidden',
                background:
                  'linear-gradient(125deg, #2B1206 0%, #6D2807 52%, #C2410C 100%)',
                p: { xs: 3, md: 4 },
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                boxShadow: '0 22px 54px rgba(43,18,6,0.28)',
                border: '1px solid rgba(255,204,128,0.25)'
              }}
            >
              {nextFestival.image?.url && (
                <Box
                  component="img"
                  src={nextFestival.image.url}
                  alt={nextFestival.name}
                  loading="lazy"
                  sx={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    opacity: 0.24,
                    pointerEvents: 'none'
                  }}
                />
              )}

              <Box
                sx={{
                  position: 'absolute',
                  inset: 0,
                  background:
                    'linear-gradient(95deg, rgba(28,11,3,0.92) 0%, rgba(28,11,3,0.68) 65%, rgba(28,11,3,0.42) 100%)',
                  pointerEvents: 'none'
                }}
              />

              <Stack spacing={1.5} sx={{ position: 'relative', zIndex: 1 }}>
                <Stack direction="row" alignItems="center" spacing={1} flexWrap="wrap">
                  <Chip
                    icon={<GiTempleGate size={14} color="#FCD34D" />}
                    label={nextFestival.category || 'Upcoming Festival'}
                    size="small"
                    sx={{
                      bgcolor: 'rgba(252,211,77,0.18)',
                      color: '#FDE68A',
                      fontWeight: 700,
                      border: '1px solid rgba(252,211,77,0.38)'
                    }}
                  />
                  <Stack direction="row" alignItems="center" spacing={0.5}>
                    <IoCalendarOutline size={14} color="#FCD34D" />
                    <Typography sx={{ fontSize: 13, fontWeight: 600, color: '#FEF3C7' }}>
                      {formatShortDate(nextFestival.date)}
                      {nextFestival.weekday ? ` • ${nextFestival.weekday}` : ''}
                    </Typography>
                  </Stack>
                </Stack>

                <Typography
                  sx={{
                    fontSize: { xs: 24, sm: 30, md: 34 },
                    fontWeight: 800,
                    color: '#fff',
                    lineHeight: 1.15,
                    letterSpacing: '-0.02em'
                  }}
                >
                  {nextFestival.name}
                </Typography>

                {nextFestival.blurb && (
                  <Typography
                    sx={{
                      fontSize: 14,
                      color: 'rgba(255,245,232,0.84)',
                      maxWidth: 540,
                      lineHeight: 1.55
                    }}
                  >
                    {nextFestival.blurb}
                  </Typography>
                )}
              </Stack>

              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                alignItems={{ xs: 'flex-start', sm: 'flex-end' }}
                justifyContent="space-between"
                spacing={2}
                sx={{ position: 'relative', zIndex: 1, mt: 3 }}
              >
                {/* Live Countdown Tiles */}
                <Stack direction="row" spacing={1}>
                  {[
                    { label: 'Days', value: countdown?.days },
                    { label: 'Hrs', value: countdown?.hours },
                    { label: 'Min', value: countdown?.minutes },
                    { label: 'Sec', value: countdown?.seconds }
                  ].map(({ label, value }) => (
                    <Stack
                      key={label}
                      alignItems="center"
                      justifyContent="center"
                      sx={{
                        minWidth: { xs: 56, sm: 66 },
                        py: 1.1,
                        px: 1,
                        borderRadius: 2.5,
                        bgcolor: 'rgba(255,255,255,0.12)',
                        border: '1px solid rgba(255,225,175,0.28)',
                        backdropFilter: 'blur(8px)'
                      }}
                    >
                      <Typography
                        sx={{
                          fontSize: { xs: 19, sm: 23 },
                          fontWeight: 800,
                          color: '#fff',
                          lineHeight: 1,
                          fontVariantNumeric: 'tabular-nums'
                        }}
                      >
                        {value === undefined ? '--' : String(value).padStart(2, '0')}
                      </Typography>
                      <Typography
                        sx={{
                          fontSize: 10,
                          fontWeight: 700,
                          letterSpacing: 1,
                          textTransform: 'uppercase',
                          color: '#FDE68A',
                          mt: 0.4
                        }}
                      >
                        {label}
                      </Typography>
                    </Stack>
                  ))}
                </Stack>

                <Stack direction="row" spacing={1}>
                  <Button
                    component={Link}
                    href="/book-pandit-online"
                    variant="contained"
                    endIcon={<IoArrowForward size={15} />}
                    sx={{
                      borderRadius: 999,
                      px: 2.75,
                      py: 1.05,
                      bgcolor: '#F59E0B',
                      color: '#1F140D',
                      fontWeight: 800,
                      fontSize: 13.5,
                      textTransform: 'none',
                      '&:hover': { bgcolor: '#FBBF24' }
                    }}
                  >
                    Book Festival Puja
                  </Button>
                </Stack>
              </Stack>
            </Box>
          </Grid>
        )}

        {/* Right: Today's Live Panchang Card */}
        {todayPanchang && (
          <Grid size={{ xs: 12, lg: nextFestival ? 5 : 12 }}>
            <Paper
              elevation={0}
              sx={{
                height: '100%',
                p: { xs: 2.5, md: 3 },
                borderRadius: 4,
                bgcolor: 'background.paper',
                border: '1px solid',
                borderColor: (t) =>
                  t.palette.mode === 'dark' ? 'rgba(245,193,115,0.2)' : 'rgba(232,119,34,0.2)',
                boxShadow: (t) =>
                  t.palette.mode === 'dark'
                    ? '0 14px 36px rgba(0,0,0,0.4)'
                    : '0 14px 36px rgba(36,21,17,0.08)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 2
              }}
            >
              <Stack direction="row" alignItems="center" justifyContent="space-between">
                <Stack direction="row" alignItems="center" spacing={1}>
                  <Stack
                    alignItems="center"
                    justifyContent="center"
                    sx={{
                      width: 40,
                      height: 40,
                      borderRadius: 2.25,
                      background: 'linear-gradient(135deg, #F59E0B 0%, #EA580C 100%)'
                    }}
                  >
                    <GiSun size={22} color="#fff" />
                  </Stack>
                  <Box>
                    <Typography sx={{ fontSize: 16, fontWeight: 800, color: 'text.primary', lineHeight: 1.2 }}>
                      Daily Panchang
                    </Typography>
                    <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>
                      {todayPanchang.city || 'New Delhi'} • {formatShortDate(todayPanchang.date)}
                      {todayPanchang.weekday ? `, ${todayPanchang.weekday}` : ''}
                    </Typography>
                  </Box>
                </Stack>
                <Button
                  component={Link}
                  href="/panchang-muhurat"
                  size="small"
                  sx={{ textTransform: 'none', fontWeight: 700, color: '#E87722' }}
                >
                  Full View →
                </Button>
              </Stack>

              <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 1.25 }}>
                {[
                  {
                    label: 'Tithi',
                    value: todayPanchang.tithi?.name || '—',
                    sub: todayPanchang.tithi?.paksha || ''
                  },
                  {
                    label: 'Nakshatra',
                    value: todayPanchang.nakshatra?.name || '—',
                    sub: todayPanchang.yoga?.name ? `Yoga: ${todayPanchang.yoga.name}` : ''
                  },
                  {
                    label: 'Sunrise / Sunset',
                    icon: GiSunrise,
                    value: `${formatTime(todayPanchang.sunrise)} / ${formatTime(todayPanchang.sunset)}`,
                    sub: todayPanchang.ritu ? `${todayPanchang.ritu} Ritu` : ''
                  },
                  {
                    label: 'Abhijit Muhurat',
                    icon: MdOutlineVerified,
                    value: todayPanchang.abhijitMuhurat?.start
                      ? `${formatTime(todayPanchang.abhijitMuhurat.start)} – ${formatTime(todayPanchang.abhijitMuhurat.end)}`
                      : 'Check full chart',
                    sub: todayPanchang.rahuKalam?.start
                      ? `Rahu: ${formatTime(todayPanchang.rahuKalam.start)}`
                      : ''
                  }
                ].map((row) => (
                  <Box
                    key={row.label}
                    sx={{
                      p: 1.5,
                      borderRadius: 2.5,
                      bgcolor: (t) =>
                        t.palette.mode === 'dark'
                          ? alpha('#F59E0B', 0.08)
                          : '#FDF6EC',
                      border: '1px solid',
                      borderColor: (t) =>
                        t.palette.mode === 'dark'
                          ? alpha('#F59E0B', 0.16)
                          : 'rgba(232,119,34,0.14)'
                    }}
                  >
                    <Typography sx={{ fontSize: 10.5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.8, color: 'text.secondary' }}>
                      {row.label}
                    </Typography>
                    <Typography sx={{ fontSize: 13.5, fontWeight: 700, color: 'text.primary', mt: 0.35, lineHeight: 1.3 }}>
                      {row.value}
                    </Typography>
                    {row.sub && (
                      <Typography sx={{ fontSize: 11.5, color: 'text.secondary', mt: 0.2 }}>
                        {row.sub}
                      </Typography>
                    )}
                  </Box>
                ))}
              </Box>

              <Stack direction="row" spacing={1}>
                <Button
                  component={Link}
                  href="/kundali-matching"
                  variant="outlined"
                  fullWidth
                  sx={{
                    borderRadius: 999,
                    textTransform: 'none',
                    fontWeight: 700,
                    fontSize: 12.5,
                    borderColor: 'rgba(232,119,34,0.45)',
                    color: (t) => (t.palette.mode === 'dark' ? '#F7A94B' : '#B35C02')
                  }}
                >
                  Kundali Matching
                </Button>
                <Button
                  component={Link}
                  href="/panchang-muhurat"
                  variant="contained"
                  fullWidth
                  sx={{
                    borderRadius: 999,
                    textTransform: 'none',
                    fontWeight: 700,
                    fontSize: 12.5,
                    bgcolor: '#E87722',
                    color: '#fff',
                    boxShadow: 'none',
                    '&:hover': { bgcolor: '#C5651D', boxShadow: 'none' }
                  }}
                >
                  Check Muhurat
                </Button>
              </Stack>
            </Paper>
          </Grid>
        )}
      </Grid>

      {/* Interactive Horizontal Upcoming Festivals Timeline */}
      {festivals.length > 1 && (
        <Box
          sx={{
            display: 'flex',
            gap: 1.5,
            overflowX: 'auto',
            pb: 1,
            scrollSnapType: 'x mandatory',
            '&::-webkit-scrollbar': { display: 'none' },
            scrollbarWidth: 'none'
          }}
        >
          {festivals.map((fest) => {
            const color = CATEGORY_COLORS[fest.category] || '#E87722';
            return (
              <Paper
                key={fest._id || fest.slug}
                component={Link}
                href="/festivals"
                elevation={0}
                sx={{
                  flex: { xs: '0 0 210px', md: '1 1 0' },
                  minWidth: 185,
                  scrollSnapAlign: 'start',
                  p: 1.75,
                  borderRadius: 3,
                  bgcolor: 'background.paper',
                  border: '1px solid',
                  borderColor: 'divider',
                  textDecoration: 'none',
                  transition: 'all 0.22s ease',
                  '&:hover': {
                    transform: 'translateY(-3px)',
                    borderColor: color,
                    boxShadow: `0 10px 26px ${alpha(color, 0.16)}`
                  }
                }}
              >
                <Stack spacing={0.75}>
                  <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
                    <Typography sx={{ fontSize: 12, fontWeight: 800, color: (t) => (t.palette.mode === 'dark' ? '#FDBA74' : color) }}>
                      {formatShortDate(fest.date)}
                    </Typography>
                    <Chip
                      label={fest.category}
                      size="small"
                      sx={{
                        height: 20,
                        fontSize: 10,
                        fontWeight: 700,
                        bgcolor: (t) => alpha(color, t.palette.mode === 'dark' ? 0.24 : 0.12),
                        color: (t) => (t.palette.mode === 'dark' ? '#FDE68A' : color)
                      }}
                    />
                  </Stack>
                  <Typography
                    sx={{
                      fontSize: 13.5,
                      fontWeight: 700,
                      color: 'text.primary',
                      lineHeight: 1.3,
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden'
                    }}
                  >
                    {fest.name}
                  </Typography>
                  {fest.weekday && (
                    <Typography sx={{ fontSize: 11.5, color: 'text.secondary' }}>
                      {fest.weekday}
                    </Typography>
                  )}
                </Stack>
              </Paper>
            );
          })}
        </Box>
      )}

      {/* Active Non-Expired Coupon Banner (only shown when live DB has valid coupons) */}
      {activeCoupons.length > 0 && (
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} flexWrap="wrap">
          {activeCoupons.map((coupon) => {
            const label =
              coupon.type === 'percent'
                ? `${coupon.discount}% OFF`
                : `₹${Number(coupon.discount).toLocaleString('en-IN')} OFF`;
            const isCopied = copiedCode === coupon.code;
            return (
              <Paper
                key={coupon._id || coupon.code}
                elevation={0}
                sx={{
                  flex: '1 1 280px',
                  px: 2,
                  py: 1.4,
                  borderRadius: 3,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 2,
                  bgcolor: (t) =>
                    t.palette.mode === 'dark' ? alpha('#E87722', 0.12) : '#FFF5E9',
                  border: '1px dashed rgba(232,119,34,0.55)'
                }}
              >
                <Stack direction="row" alignItems="center" spacing={1.25}>
                  <MdLocalOffer size={22} color="#E87722" />
                  <Box>
                    <Typography sx={{ fontSize: 13.5, fontWeight: 800, color: 'text.primary' }}>
                      {label} — {coupon.name}
                    </Typography>
                    <Typography sx={{ fontSize: 11.5, color: 'text.secondary' }}>
                      Valid on {coupon.appliesTo === 'all' ? 'orders & bookings' : coupon.appliesTo}
                    </Typography>
                  </Box>
                </Stack>
                <Button
                  size="small"
                  onClick={() => handleCopyCoupon(coupon.code)}
                  startIcon={isCopied ? <IoCheckmarkOutline size={14} /> : <IoCopyOutline size={14} />}
                  sx={{
                    borderRadius: 999,
                    px: 1.75,
                    fontWeight: 800,
                    fontSize: 12,
                    bgcolor: isCopied ? '#16a34a' : '#E87722',
                    color: '#fff',
                    textTransform: 'none',
                    '&:hover': { bgcolor: isCopied ? '#15803d' : '#C5651D' }
                  }}
                >
                  {isCopied ? 'Copied' : coupon.code}
                </Button>
              </Paper>
            );
          })}
        </Stack>
      )}
    </Stack>
  );
}
