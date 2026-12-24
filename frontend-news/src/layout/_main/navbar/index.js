'use client';
import React from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { sum } from 'lodash';
import { useDispatch, useSelector } from 'react-redux';

// mui
import { alpha, useTheme } from '@mui/material/styles';
import {
  Toolbar,
  Stack,
  AppBar,
  useMediaQuery,
  Container,
  Badge,
  Button,
  IconButton,
  Tooltip,
  Menu,
  MenuItem,
  Box,
  Typography
} from '@mui/material';
import { HiOutlineShoppingCart, HiOutlineHeart } from 'react-icons/hi';
import { IoSearch, IoLocationOutline, IoSunnyOutline, IoMoonOutline } from 'react-icons/io5';

// components
import Logo from '@/components/logo';
import UserSelect from '@/components/select/user-select';
import NavigationMenu from '@/components/_main/navigation-menu';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import { setThemeMode } from '@/redux/slices/settings';

// dynamic import
const MobileBar = dynamic(() => import('@/layout/_main/mobile-bar'));
const SmartSearchDialog = dynamic(
  () => import('@/components/_main/home/smart-search-dialog'),
  { ssr: false }
);

const DEFAULT_CITIES = [
  'All India',
  'Delhi',
  'Noida',
  'Greater Noida',
  'Ghaziabad',
  'Gurgaon',
  'Mumbai',
  'Pune',
  'Bengaluru',
  'Jaipur',
  'Lucknow',
  'Varanasi'
];

export default function Navbar({ branding }) {
  const theme = useTheme();
  const dispatch = useDispatch();
  const { isAuthenticated } = useSelector(({ user }) => user);
  const { checkout } = useSelector(({ product }) => product);
  const cartItemsCount = sum((checkout?.cart || []).map((item) => item.quantity));

  const [mounted, setMounted] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);
  const [searchOpen, setSearchOpen] = React.useState(false);
  const [cityAnchor, setCityAnchor] = React.useState(null);
  const [selectedCity, setSelectedCity] = React.useState('All India');
  const [hoverCart, setHoverCart] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
    try {
      const savedCity = localStorage.getItem('adhyatmah_selected_city');
      if (savedCity) setSelectedCity(savedCity);
    } catch {
      // ignore
    }

    const onScroll = () => setScrolled(window.scrollY > 12);
    const onKeyDown = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchOpen(true);
      }
    };
    const onCityChanged = (event) => {
      if (event?.detail) setSelectedCity(event.detail);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('adhyatmah:city', onCityChanged);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('adhyatmah:city', onCityChanged);
    };
  }, []);

  const showAuthenticatedUI = mounted && isAuthenticated;
  const isDark = theme.palette.mode === 'dark';
  const isMobile = useMediaQuery('(max-width:992px)');

  const handleToggleTheme = () => {
    const nextMode = isDark ? 'light' : 'dark';
    dispatch(setThemeMode(nextMode));
    try {
      document.cookie = `themeMode=${nextMode}; path=/; max-age=31536000; SameSite=Lax`;
    } catch {
      // ignore
    }
  };

  const handleSelectCity = (city) => {
    setSelectedCity(city);
    setCityAnchor(null);
    try {
      localStorage.setItem('adhyatmah_selected_city', city);
    } catch {
      // ignore
    }
    window.dispatchEvent(new CustomEvent('adhyatmah:city', { detail: city }));
  };

  return (
    <>
      <AppBar
        elevation={0}
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: 999,
          borderRadius: 0,
          bgcolor: (t) =>
            alpha(
              t.palette.background.paper,
              scrolled ? (t.palette.mode === 'dark' ? 0.88 : 0.92) : 0.98
            ),
          backdropFilter: 'blur(16px)',
          WebkitBackdropFilter: 'blur(16px)',
          borderBottom: (t) => `1px solid ${alpha(t.palette.divider, scrolled ? 0.9 : 0.7)}`,
          boxShadow: scrolled
            ? (t) =>
              t.palette.mode === 'dark'
                ? '0 8px 30px rgba(0,0,0,0.45)'
                : '0 8px 28px rgba(36,21,17,0.08)'
            : 'none',
          transition: 'box-shadow 0.25s ease, background-color 0.25s ease',
          display: { md: 'block', xs: 'none' },
          '& .toolbar': {
            justifyContent: 'space-between',
            px: { md: 1.5, lg: 2.5 },
            py: 1.25,
            minHeight: 80
          }
        }}
      >
        <Container maxWidth="xl">
          <Toolbar disableGutters className="toolbar">
            {/* Left - Logo */}
            <Stack direction="row" alignItems="center" spacing={1.5} sx={{ flexShrink: 0 }}>
              <Logo branding={branding} />
            </Stack>

            {/* Center - Menu */}
            <Stack
              direction="row"
              alignItems="center"
              justifyContent="center"
              sx={{ flex: 1, px: 1.5, minWidth: 0 }}
            >
              <NavigationMenu />
            </Stack>

            {/* Right - Search, City, Theme, Wishlist, Language, Cart, Sign In */}
            <Stack direction="row" alignItems="center" spacing={1} sx={{ flexShrink: 0 }}>
              {/* Global Search Trigger */}
              <Tooltip title="Search (Ctrl+K)">
                <IconButton
                  onClick={() => setSearchOpen(true)}
                  aria-label="Open global search"
                  sx={{
                    width: 38,
                    height: 38,
                    border: '1px solid',
                    borderColor: 'divider',
                    color: 'text.primary',
                    transition: 'all 0.2s ease',
                    '&:hover': {
                      borderColor: '#E87722',
                      color: '#E87722',
                      bgcolor: 'rgba(232,119,34,0.08)'
                    }
                  }}
                >
                  <IoSearch size={18} />
                </IconButton>
              </Tooltip>

              {/* City Selector Chip */}
              <Button
                onClick={(e) => setCityAnchor(e.currentTarget)}
                startIcon={<IoLocationOutline size={15} color="#E87722" />}
                aria-label="Select city"
                sx={{
                  display: { md: 'none', lg: 'inline-flex' },
                  borderRadius: 999,
                  px: 1.35,
                  py: 0.65,
                  fontSize: 12.5,
                  fontWeight: 600,
                  textTransform: 'none',
                  color: 'text.primary',
                  border: '1px solid',
                  borderColor: 'divider',
                  whiteSpace: 'nowrap',
                  maxWidth: 132,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  minWidth: 0,
                  '&:hover': {
                    borderColor: '#E87722',
                    bgcolor: 'rgba(232,119,34,0.08)'
                  }
                }}
              >
                {selectedCity}
              </Button>
              <Menu
                anchorEl={cityAnchor}
                open={Boolean(cityAnchor)}
                onClose={() => setCityAnchor(null)}
                PaperProps={{
                  sx: {
                    mt: 1,
                    borderRadius: 2.5,
                    minWidth: 180,
                    maxHeight: 340,
                    boxShadow: '0 16px 40px rgba(0,0,0,0.18)'
                  }
                }}
              >
                <Box sx={{ px: 2, py: 0.75 }}>
                  <Typography sx={{ fontSize: 11, fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase', color: 'text.secondary' }}>
                    Choose Location
                  </Typography>
                </Box>
                {DEFAULT_CITIES.map((city) => (
                  <MenuItem
                    key={city}
                    selected={city === selectedCity}
                    onClick={() => handleSelectCity(city)}
                    sx={{ fontSize: 13.5, fontWeight: city === selectedCity ? 700 : 500 }}
                  >
                    {city}
                  </MenuItem>
                ))}
              </Menu>

              {/* Dark / Light Mode Toggle */}
              {mounted && (
                <Tooltip title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}>
                  <IconButton
                    onClick={handleToggleTheme}
                    aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                    sx={{
                      width: 38,
                      height: 38,
                      border: '1px solid',
                      borderColor: 'divider',
                      color: isDark ? '#F7C948' : 'text.primary',
                      transition: 'all 0.2s ease',
                      '&:hover': {
                        borderColor: '#E87722',
                        bgcolor: 'rgba(232,119,34,0.08)'
                      }
                    }}
                  >
                    {isDark ? <IoSunnyOutline size={18} /> : <IoMoonOutline size={17} />}
                  </IconButton>
                </Tooltip>
              )}

              {/* Wishlist */}
              {showAuthenticatedUI && (
                <Tooltip title="Wishlist">
                  <IconButton
                    component={Link}
                    href="/profile/wishlist"
                    aria-label="Wishlist"
                    sx={{
                      width: 38,
                      height: 38,
                      border: '1px solid',
                      borderColor: 'divider',
                      color: 'text.primary',
                      transition: 'all 0.2s ease',
                      '&:hover': {
                        borderColor: '#E87722',
                        color: '#E87722',
                        bgcolor: 'rgba(232,119,34,0.08)'
                      }
                    }}
                  >
                    <HiOutlineHeart size={18} />
                  </IconButton>
                </Tooltip>
              )}

              {/* Language Switcher */}
              <Stack
                sx={{
                  width: 'auto',
                  flex: '0 0 auto',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                <LanguageSwitcher />
              </Stack>

              {/* Cart */}
              <Stack
                component={Link}
                href="/cart"
                aria-label="Shopping cart"
                alignItems="center"
                justifyContent="center"
                onMouseEnter={() => setHoverCart(true)}
                onMouseLeave={() => setHoverCart(false)}
                sx={{
                  width: 40,
                  height: 40,
                  borderRadius: '50%',
                  border: '1.5px solid #E87722',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  backgroundColor: hoverCart ? '#E87722' : 'transparent'
                }}
              >
                <Badge
                  badgeContent={cartItemsCount}
                  color="error"
                  overlap="circular"
                  sx={{
                    '& .MuiBadge-badge': {
                      fontSize: '0.65rem',
                      minWidth: 16,
                      height: 16,
                      top: -2,
                      right: -2
                    }
                  }}
                >
                  <HiOutlineShoppingCart
                    size={19}
                    color={hoverCart ? '#fff' : '#E87722'}
                  />
                </Badge>
              </Stack>

              {/* Login / Register Button */}
              {!showAuthenticatedUI ? (
                <Button
                  variant="contained"
                  component={Link}
                  href="/auth/sign-in"
                  sx={{
                    bgcolor: '#E87722',
                    color: '#fff',
                    borderRadius: 999,
                    px: 2.75,
                    py: 0.9,
                    fontWeight: 700,
                    fontSize: 13.5,
                    textTransform: 'none',
                    boxShadow: '0 4px 14px rgba(232,119,34,0.3)',
                    whiteSpace: 'nowrap',
                    '&:hover': {
                      bgcolor: '#C5651D',
                      boxShadow: '0 6px 18px rgba(232,119,34,0.42)'
                    }
                  }}
                >
                  Sign in
                </Button>
              ) : (
                <UserSelect />
              )}
            </Stack>
          </Toolbar>
        </Container>
      </AppBar>

      {/* Mobile Top Bar - Logo + Quick Search + Theme + Hamburger */}
      <AppBar
        elevation={0}
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: 999,
          borderRadius: 0,
          bgcolor: (t) => alpha(t.palette.background.paper, scrolled ? 0.92 : 0.98),
          backdropFilter: 'blur(14px)',
          WebkitBackdropFilter: 'blur(14px)',
          borderBottom: (t) => `1px solid ${t.palette.divider}`,
          display: { xs: 'block', md: 'none' },
          '& .toolbar': {
            justifyContent: 'space-between',
            px: 1.5,
            py: 0.75,
            minHeight: 62
          }
        }}
      >
        <Toolbar disableGutters className="toolbar">
          <Stack direction="row" alignItems="center" sx={{ flexShrink: 0 }}>
            <Logo branding={branding} />
          </Stack>

          <Stack direction="row" alignItems="center" spacing={0.5} sx={{ flexShrink: 0 }}>
            <IconButton
              onClick={() => setSearchOpen(true)}
              aria-label="Open search"
              size="small"
              sx={{ color: 'text.primary' }}
            >
              <IoSearch size={20} />
            </IconButton>
            {mounted && (
              <IconButton
                onClick={handleToggleTheme}
                aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                size="small"
                sx={{ color: isDark ? '#F7C948' : 'text.primary' }}
              >
                {isDark ? <IoSunnyOutline size={19} /> : <IoMoonOutline size={18} />}
              </IconButton>
            )}
            <NavigationMenu />
          </Stack>
        </Toolbar>
      </AppBar>

      {isMobile && <MobileBar />}
      {searchOpen && (
        <SmartSearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
      )}
    </>
  );
}