'use client';

import React, { useMemo, useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

// mui
import {
  Box,
  Container,
  Stack,
  Typography,
  Button,
  Paper,
  TextField,
  Grid,
  Chip
} from '@mui/material';
import { alpha } from '@mui/material/styles';

// icons
import { IoSearch, IoCalendarOutline, IoLocationOutline, IoSparkles, IoLanguageOutline, IoArrowForward } from 'react-icons/io5';
import { MdVerified, MdOutlineSecurity, MdLocalShipping, MdElectricBolt } from 'react-icons/md';
import { BsStarFill, BsHeadset } from 'react-icons/bs';
import { FaHome, FaLaptop } from 'react-icons/fa';
import { GiFireBowl, GiSun } from 'react-icons/gi';

// components
import SingleSlideCarousel from '@/components/carousels/single-slide';

const FALLBACK_SLIDES = [
  { image: { _id: 'hero-slide-1', url: '/images/hero-banner1.webp' }, link: null },
  { image: { _id: 'hero-slide-2', url: '/images/hero-banner2.webp' }, link: null },
  { image: { _id: 'hero-slide-3', url: '/images/hero-banner3.webp' }, link: null }
];

const QUICK_CARDS = [
  {
    icon: FaHome,
    title: 'Book Home Puja',
    subtitle: 'Verified Pandit at Doorstep',
    href: '/offline-puja-services'
  },
  {
    icon: FaLaptop,
    title: 'Online Live Puja',
    subtitle: 'Join from Anywhere',
    href: '/online-puja-services'
  },
  {
    icon: MdLocalShipping,
    title: 'Puja Samagri',
    subtitle: 'Authentic Kits Delivered',
    href: '/products'
  }
];

const HERO_HEIGHT = {
  xs: 210,
  sm: 320,
  md: 540,
  lg: 600
};

export default function Hero({
  banners = {},
  stats = {},
  quickMeta = {},
  todayPanchang = null
}) {
  const router = useRouter();
  const [activeSlide, setActiveSlide] = useState(0);

  // Quick booking search bar state
  const [city, setCity] = useState('');
  const [service, setService] = useState('');
  const [date, setDate] = useState('');
  const [language, setLanguage] = useState('');

  useEffect(() => {
    try {
      const savedCity = localStorage.getItem('adhyatmah_selected_city');
      if (savedCity && savedCity !== 'All India') {
        setCity(savedCity);
      }
    } catch {
      // ignore
    }
    const handleCityEvent = (event) => {
      const val = event?.detail;
      if (val) setCity(val === 'All India' ? '' : val);
    };
    window.addEventListener('adhyatmah:city', handleCityEvent);
    return () => window.removeEventListener('adhyatmah:city', handleCityEvent);
  }, []);

  // Use clean atmospheric photography so our foreground headline, CTAs, and
  // trust badges never clash against old baked-in promo/QR banner artwork.
  const slides = useMemo(() => FALLBACK_SLIDES, []);

  const isPromoSlide = Boolean(slides[activeSlide]?.promo);

  const cities = Array.isArray(quickMeta?.cities) && quickMeta.cities.length > 0
    ? quickMeta.cities
    : ['Delhi', 'Noida', 'Greater Noida', 'Ghaziabad', 'Gurgaon', 'Mumbai', 'Pune', 'Jaipur', 'Lucknow', 'Varanasi'];

  const languages = (
    Array.isArray(quickMeta?.languages) && quickMeta.languages.length > 0
      ? quickMeta.languages
      : ['Hindi', 'Sanskrit', 'English', 'Marathi', 'Bengali', 'Gujarati']
  ).filter((lang) => lang && !/^others?$/i.test(String(lang).trim()));

  const serviceOptions = Array.isArray(quickMeta?.services) && quickMeta.services.length > 0
    ? quickMeta.services
    : [];

  const verifiedPanditsCount = Number(stats?.verifiedPandits) || 0;
  const totalBookingsCount = Number(stats?.totalBookings) || 0;
  const avgRating = Number(stats?.avgRating) || 0;

  const trustBadges = [
    verifiedPanditsCount > 0
      ? { icon: MdVerified, label: `${verifiedPanditsCount}+ Verified Pandits` }
      : { icon: MdVerified, label: 'Verified Pandits' },
    totalBookingsCount > 0
      ? { icon: IoSparkles, label: `${totalBookingsCount.toLocaleString('en-IN')}+ Bookings` }
      : { icon: IoSparkles, label: 'Authentic Vedic Vidhi' },
    avgRating > 0
      ? { icon: BsStarFill, label: `${avgRating.toFixed(1)}/5 Rated` }
      : { icon: BsStarFill, label: 'Trusted Reviews' },
    { icon: MdOutlineSecurity, label: 'Razorpay Secured' }
  ];

  const handleQuickBookSubmit = (event) => {
    event.preventDefault();
    if (city) {
      try {
        localStorage.setItem('adhyatmah_selected_city', city);
      } catch {
        // ignore
      }
      window.dispatchEvent(new CustomEvent('adhyatmah:city', { detail: city }));
    }
    const params = new URLSearchParams();
    if (city) params.set('city', city);
    if (service) params.set('service', service);
    if (date) params.set('date', date);
    if (language) params.set('language', language);
    const qs = params.toString();
    router.push(`/book-pandit-online${qs ? `?${qs}` : ''}`);
  };

  return (
    <Box sx={{ position: 'relative', width: '100%', pb: { xs: 1, md: 7 } }}>
      {/* ---------------- Full-width Hero Visual Stage ---------------- */}
      <Box
        sx={{
          position: 'relative',
          width: '100%',
          height: HERO_HEIGHT,
          overflow: 'hidden',
          bgcolor: (theme) => (theme.palette.mode === 'dark' ? '#140d09' : '#f3e4d0')
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            zIndex: 0,
            '& > div': { height: '100% !important' },
            '& img': {
              transition: 'transform 6s ease-out'
            }
          }}
        >
          <SingleSlideCarousel data={slides} onSlideChange={setActiveSlide} />
        </Box>

        {/* Cinematic Gradient Overlay for razor-sharp typography in Light & Dark Mode */}
        {!isPromoSlide && (
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              zIndex: 1,
              background: (theme) =>
                theme.palette.mode === 'dark'
                  ? `linear-gradient(95deg, ${alpha('#0d0805', 0.94)} 0%, ${alpha('#0d0805', 0.78)} 38%, ${alpha('#0d0805', 0.25)} 68%, ${alpha('#0d0805', 0.35)} 100%)`
                  : `linear-gradient(95deg, ${alpha('#fffaf3', 0.95)} 0%, ${alpha('#fffaf3', 0.82)} 34%, ${alpha('#fffaf3', 0.24)} 64%, ${alpha('#1d110a', 0.16)} 100%)`,
              display: { xs: 'none', md: 'block' }
            }}
          />
        )}

        {/* Mobile Bottom Fade */}
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            zIndex: 1,
            display: { xs: 'block', md: 'none' },
            background: 'linear-gradient(180deg, rgba(0,0,0,0.08) 0%, rgba(16,9,4,0.72) 100%)'
          }}
        />

        {/* Mobile Overlay Headline & CTA */}
        {!isPromoSlide && (
          <Box
            sx={{
              position: 'absolute',
              bottom: 16,
              left: 16,
              right: 16,
              zIndex: 2,
              display: { xs: 'flex', md: 'none' },
              flexDirection: 'column',
              gap: 1
            }}
          >
            <Typography
              sx={{
                fontSize: { xs: 20, sm: 26 },
                fontWeight: 800,
                lineHeight: 1.15,
                color: '#fff',
                textShadow: '0 2px 12px rgba(0,0,0,0.45)'
              }}
            >
              Sacred Rituals, <Box component="span" sx={{ color: '#FFB84D' }}>Verified Pandits</Box>
            </Typography>
            <Stack direction="row" spacing={1}>
              <Button
                component={Link}
                href="/book-pandit-online"
                variant="contained"
                size="small"
                sx={{
                  borderRadius: 999,
                  px: 2.25,
                  py: 0.75,
                  bgcolor: '#E87722',
                  color: '#fff',
                  fontWeight: 700,
                  textTransform: 'none',
                  boxShadow: '0 6px 18px rgba(232,119,34,0.4)'
                }}
              >
                Book Pandit Now
              </Button>
              <Button
                component={Link}
                href="/offline-puja-services"
                variant="outlined"
                size="small"
                sx={{
                  borderRadius: 999,
                  px: 2,
                  py: 0.75,
                  borderColor: 'rgba(255,255,255,0.75)',
                  color: '#fff',
                  fontWeight: 600,
                  textTransform: 'none',
                  backdropFilter: 'blur(8px)',
                  bgcolor: 'rgba(0,0,0,0.22)'
                }}
              >
                Explore Pujas
              </Button>
            </Stack>
          </Box>
        )}

        {/* Desktop Foreground Content */}
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            zIndex: 2,
            display: isPromoSlide ? 'none' : { xs: 'none', md: 'flex' },
            alignItems: 'center',
            pb: { md: 5 }
          }}
        >
          <Container maxWidth="xl" sx={{ width: '100%' }}>
            <Stack
              direction="row"
              alignItems="center"
              justifyContent="space-between"
              spacing={4}
            >
              {/* Left Headline + CTAs + Trust Pills */}
              <Stack spacing={2.5} sx={{ maxWidth: 610 }}>
                <Stack direction="row" alignItems="center" spacing={1} flexWrap="wrap">
                  <Chip
                    icon={<GiSun size={15} color="#E87722" />}
                    label={
                      todayPanchang?.tithi?.name
                        ? `Today: ${todayPanchang.tithi.name}${todayPanchang.tithi.paksha ? ` (${todayPanchang.tithi.paksha})` : ''}`
                        : "India's Trusted Vedic Platform"
                    }
                    size="small"
                    component={Link}
                    href="/panchang-muhurat"
                    clickable
                    sx={{
                      bgcolor: (t) =>
                        t.palette.mode === 'dark'
                          ? 'rgba(232,119,34,0.2)'
                          : 'rgba(255,255,255,0.88)',
                      border: '1px solid rgba(232,119,34,0.38)',
                      backdropFilter: 'blur(10px)',
                      fontWeight: 700,
                      fontSize: 12,
                      color: (t) => (t.palette.mode === 'dark' ? '#FFD08A' : '#8A4400'),
                      height: 30,
                      '& .MuiChip-icon': { ml: 1 }
                    }}
                  />
                </Stack>

                <Typography
                  sx={{
                    fontSize: { md: 42, lg: 52 },
                    fontWeight: 800,
                    lineHeight: 1.08,
                    letterSpacing: '-0.025em',
                    color: 'text.primary'
                  }}
                >
                  Your Faith.
                  <br />
                  Our Responsibility.
                  <br />
                  <Box
                    component="span"
                    sx={{
                      background: 'linear-gradient(120deg, #E87722 0%, #D4A017 100%)',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent'
                    }}
                  >
                    Divine Experience.
                  </Box>
                </Typography>

                <Typography
                  sx={{
                    fontSize: 16,
                    color: 'text.secondary',
                    maxWidth: 500,
                    lineHeight: 1.6
                  }}
                >
                  Book verified Vedic Pandits for Home or Online Puja, explore complete Puja Combos, and shop authentic samagri delivered across India.
                </Typography>

                {/* Primary & Secondary CTAs */}
                <Stack direction="row" spacing={1.5} flexWrap="wrap" alignItems="center">
                  <Button
                    component={Link}
                    href="/book-pandit-online"
                    variant="contained"
                    endIcon={<IoArrowForward size={16} />}
                    sx={{
                      borderRadius: 999,
                      px: 3.5,
                      py: 1.25,
                      fontWeight: 700,
                      fontSize: 14.5,
                      textTransform: 'none',
                      bgcolor: '#E87722',
                      color: '#fff',
                      boxShadow: '0 10px 26px rgba(232,119,34,0.38)',
                      '&:hover': {
                        bgcolor: '#C5651D',
                        transform: 'translateY(-1px)',
                        boxShadow: '0 14px 32px rgba(232,119,34,0.48)'
                      }
                    }}
                  >
                    Book a Pandit
                  </Button>

                  <Button
                    component={Link}
                    href="/offline-puja-services"
                    variant="outlined"
                    sx={{
                      borderRadius: 999,
                      px: 3,
                      py: 1.2,
                      fontWeight: 700,
                      fontSize: 14.5,
                      textTransform: 'none',
                      borderWidth: 1.5,
                      borderColor: (t) =>
                        t.palette.mode === 'dark' ? 'rgba(255,255,255,0.35)' : 'rgba(36,21,17,0.25)',
                      color: 'text.primary',
                      bgcolor: (t) =>
                        t.palette.mode === 'dark'
                          ? 'rgba(255,255,255,0.06)'
                          : 'rgba(255,255,255,0.72)',
                      backdropFilter: 'blur(8px)',
                      '&:hover': {
                        borderColor: '#E87722',
                        bgcolor: 'rgba(232,119,34,0.1)'
                      }
                    }}
                  >
                    Explore Pujas
                  </Button>

                  <Button
                    component="a"
                    href="https://wa.me/918800828311?text=I%20need%20urgent%20Pandit%20booking%20assistance"
                    target="_blank"
                    rel="noopener noreferrer"
                    startIcon={<MdElectricBolt size={16} color="#E87722" />}
                    sx={{
                      borderRadius: 999,
                      px: 2,
                      py: 1,
                      fontWeight: 700,
                      fontSize: 13,
                      textTransform: 'none',
                      color: (t) => (t.palette.mode === 'dark' ? '#FFD08A' : '#8A4400'),
                      '&:hover': { bgcolor: 'rgba(232,119,34,0.12)' }
                    }}
                  >
                    Same-Day Assistance
                  </Button>
                </Stack>

                {/* Live Trust Badges */}
                <Stack direction="row" flexWrap="wrap" columnGap={2.75} rowGap={1} sx={{ pt: 0.5 }}>
                  {trustBadges.map(({ icon: Icon, label }) => (
                    <Stack key={label} direction="row" alignItems="center" spacing={0.75}>
                      <Icon size={15} color="#E87722" />
                      <Typography sx={{ fontSize: 12.5, fontWeight: 600, color: 'text.primary' }}>
                        {label}
                      </Typography>
                    </Stack>
                  ))}
                </Stack>
              </Stack>

              {/* Right Glassmorphic Quick Access Cards */}
              <Stack spacing={1.5} sx={{ width: 256, flexShrink: 0 }}>
                {QUICK_CARDS.map(({ icon: Icon, title, subtitle, href }) => (
                  <Paper
                    key={title}
                    component={Link}
                    href={href}
                    elevation={0}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1.5,
                      p: 1.75,
                      borderRadius: 3,
                      border: '1px solid',
                      borderColor: (t) =>
                        t.palette.mode === 'dark'
                          ? 'rgba(255,215,160,0.18)'
                          : 'rgba(255,255,255,0.75)',
                      bgcolor: (t) =>
                        t.palette.mode === 'dark'
                          ? alpha('#1a120d', 0.78)
                          : alpha('#ffffff', 0.85),
                      backdropFilter: 'blur(16px)',
                      WebkitBackdropFilter: 'blur(16px)',
                      boxShadow: '0 10px 30px rgba(0,0,0,0.12)',
                      textDecoration: 'none',
                      transition: 'all 0.25s cubic-bezier(0.22, 1, 0.36, 1)',
                      '&:hover': {
                        transform: 'translateX(-4px)',
                        borderColor: '#E87722',
                        boxShadow: '0 14px 36px rgba(232,119,34,0.22)'
                      }
                    }}
                  >
                    <Stack
                      alignItems="center"
                      justifyContent="center"
                      sx={{
                        width: 44,
                        height: 44,
                        borderRadius: 2.25,
                        background: 'linear-gradient(135deg, #E87722 0%, #D4A017 100%)',
                        flexShrink: 0
                      }}
                    >
                      <Icon size={20} color="#fff" />
                    </Stack>
                    <Box sx={{ minWidth: 0 }}>
                      <Typography sx={{ fontSize: 14, fontWeight: 700, color: 'text.primary', lineHeight: 1.25 }}>
                        {title}
                      </Typography>
                      <Typography sx={{ fontSize: 12, color: 'text.secondary' }}>
                        {subtitle}
                      </Typography>
                    </Box>
                  </Paper>
                ))}

                <Stack
                  component={Link}
                  href="/contact"
                  direction="row"
                  alignItems="center"
                  justifyContent="center"
                  spacing={0.75}
                  sx={{
                    py: 0.9,
                    px: 1.5,
                    borderRadius: 999,
                    bgcolor: (t) => alpha(t.palette.background.paper, 0.8),
                    backdropFilter: 'blur(12px)',
                    border: '1px solid',
                    borderColor: 'divider',
                    textDecoration: 'none',
                    color: 'text.primary',
                    fontSize: 12,
                    fontWeight: 600,
                    '&:hover': { borderColor: '#E87722', color: '#E87722' }
                  }}
                >
                  <BsHeadset size={14} color="#E87722" />
                  <span>Need help? Live Support</span>
                </Stack>
              </Stack>
            </Stack>
          </Container>
        </Box>
      </Box>

      {/* ---------------- Floating Quick Booking Search Bar ---------------- */}
      <Container
        maxWidth="xl"
        sx={{
          position: { xs: 'relative', md: 'absolute' },
          left: { md: '50%' },
          bottom: { md: 10 },
          transform: { md: 'translateX(-50%)' },
          zIndex: 5,
          mt: { xs: 2, md: 0 },
          px: { xs: 2, sm: 3, md: 4, lg: 5 }
        }}
      >
        <Paper
          component="form"
          onSubmit={handleQuickBookSubmit}
          elevation={0}
          sx={{
            p: { xs: 1.75, md: 1.5 },
            borderRadius: { xs: 3, md: 4 },
            bgcolor: 'background.paper',
            border: '1px solid',
            borderColor: (t) =>
              t.palette.mode === 'dark' ? 'rgba(245,193,115,0.22)' : 'rgba(232,119,34,0.18)',
            boxShadow: (t) =>
              t.palette.mode === 'dark'
                ? '0 20px 52px rgba(0,0,0,0.55)'
                : '0 20px 50px rgba(36,21,17,0.14)'
          }}
        >
          <Grid container spacing={1.25} alignItems="center">
            <Grid size={{ xs: 6, sm: 6, md: 2.5 }}>
              <TextField
                select
                fullWidth
                size="small"
                id="hero-quick-city"
                label="City"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                InputLabelProps={{ shrink: true }}
                SelectProps={{ native: true }}
                InputProps={{
                  startAdornment: <IoLocationOutline size={16} color="#E87722" style={{ marginRight: 6, flexShrink: 0 }} />
                }}
                sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2.5 } }}
              >
                <option value="">All Cities</option>
                {cities.map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </TextField>
            </Grid>

            <Grid size={{ xs: 6, sm: 6, md: 3 }}>
              <TextField
                select
                fullWidth
                size="small"
                id="hero-quick-service"
                label="Puja / Service"
                value={service}
                onChange={(e) => setService(e.target.value)}
                InputLabelProps={{ shrink: true }}
                SelectProps={{ native: true }}
                InputProps={{
                  startAdornment: <GiFireBowl size={16} color="#E87722" style={{ marginRight: 6, flexShrink: 0 }} />
                }}
                sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2.5 } }}
              >
                <option value="">Any Puja</option>
                {serviceOptions.map((svc) => (
                  <option key={svc.id || svc.slug} value={svc.name}>{svc.name}</option>
                ))}
              </TextField>
            </Grid>

            <Grid size={{ xs: 6, sm: 6, md: 2.25 }}>
              <TextField
                fullWidth
                size="small"
                id="hero-quick-date"
                type="date"
                label="Preferred Date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                InputLabelProps={{ shrink: true }}
                InputProps={{
                  startAdornment: <IoCalendarOutline size={15} color="#E87722" style={{ marginRight: 6, flexShrink: 0 }} />
                }}
                sx={{
                  '& .MuiOutlinedInput-root': { borderRadius: 2.5 },
                  '& input': {
                    colorScheme: (t) => (t.palette.mode === 'dark' ? 'dark' : 'light')
                  }
                }}
              />
            </Grid>

            <Grid size={{ xs: 6, sm: 6, md: 2 }}>
              <TextField
                select
                fullWidth
                size="small"
                id="hero-quick-language"
                label="Language"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                InputLabelProps={{ shrink: true }}
                SelectProps={{ native: true }}
                InputProps={{
                  startAdornment: <IoLanguageOutline size={15} color="#E87722" style={{ marginRight: 6, flexShrink: 0 }} />
                }}
                sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2.5 } }}
              >
                <option value="">Any Language</option>
                {languages.map((lang) => (
                  <option key={lang} value={lang}>{lang}</option>
                ))}
              </TextField>
            </Grid>

            <Grid size={{ xs: 12, md: 2.25 }}>
              <Button
                fullWidth
                type="submit"
                variant="contained"
                startIcon={<IoSearch size={17} />}
                sx={{
                  height: 42,
                  borderRadius: 2.5,
                  bgcolor: '#E87722',
                  color: '#fff',
                  fontWeight: 700,
                  fontSize: 14,
                  textTransform: 'none',
                  boxShadow: '0 8px 20px rgba(232,119,34,0.34)',
                  '&:hover': { bgcolor: '#C5651D' }
                }}
              >
                Find Pandit
              </Button>
            </Grid>
          </Grid>
        </Paper>
      </Container>
    </Box>
  );
}
