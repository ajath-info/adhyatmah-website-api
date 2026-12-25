'use client';
import React from 'react';
import dynamic from 'next/dynamic';
import { sum } from 'lodash';
import { useSelector } from 'react-redux';

// mui
import { alpha } from '@mui/material/styles';
import { Toolbar, Stack, AppBar, useMediaQuery, Container, Badge, Button } from '@mui/material';
import { HiOutlineShoppingCart } from 'react-icons/hi';

// components
import Logo from '@/components/logo';
import UserSelect from '@/components/select/user-select';
import NavigationMenu from '@/components/_main/navigation-menu';
import LanguageSwitcher from '@/components/LanguageSwitcher';

// dynamic import
const MobileBar = dynamic(() => import('@/layout/_main/mobile-bar'));

export default function Navbar({ branding }) {

  const { isAuthenticated } = useSelector(({ user }) => user);
  const { checkout } = useSelector(({ product }) => product);
  const cartItemsCount = sum((checkout?.cart || []).map((item) => item.quantity));

  // The server never knows if a user is logged in (no access to localStorage),
  // so it always renders the logged-out "Sign in" button. redux-persist restores
  // the real auth state synchronously on the client, which can make the very
  // first client render disagree with the server HTML -> hydration mismatch.
  // Fix: force the logged-out view until after mount, then switch to the real
  // auth state. The switch happens post-hydration so React handles it safely.
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => {
    setMounted(true);
  }, []);
  const showAuthenticatedUI = mounted && isAuthenticated;

  const isMobile = useMediaQuery('(max-width:992px)');
  const [hoverCart, setHoverCart] = React.useState(false);

  return (
    <>
      <AppBar
        elevation={0}
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: 999,
          borderRadius: 0,
          bgcolor: (theme) => theme.palette.background.paper,
          borderBottom: (theme) => `1px solid ${theme.palette.divider}`,
          display: { md: 'block', xs: 'none' },
          '& .toolbar': {
            justifyContent: 'space-between',
            bgcolor: (theme) => theme.palette.background.paper,
            px: 3,
            py: 1.5,
            minHeight: 88
          }
        }}
      >
        <Container maxWidth="xl">
          <Toolbar disableGutters className="toolbar">

            {/* Left - Logo */}
            <Stack direction="row" alignItems="center" sx={{ flexShrink: 0 }}>
              <Logo branding={branding} />
            </Stack>

            {/* Center - Menu */}
            <Stack
              direction="row"
              alignItems="center"
              justifyContent="center"
              sx={{ flex: 1, px: 2 }}
            >
              <NavigationMenu />
            </Stack>

            {/* Right - Language + Cart + Login/Register */}
            <Stack direction="row" alignItems="center" spacing={1.5} sx={{ flexShrink: 0 }}>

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
                component="a"
                href="/cart"
                alignItems="center"
                justifyContent="center"
                onMouseEnter={() => setHoverCart(true)}
                onMouseLeave={() => setHoverCart(false)}
                sx={{
                  width: 42,
                  height: 42,
                  borderRadius: '50%',
                  border: '1px solid #F9A34A',
                  cursor: 'pointer',
                  transition: 'all .2s',
                  backgroundColor: hoverCart ? '#F9A34A' : 'transparent'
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
                    size={20}
                    color={hoverCart ? '#fff' : '#F9A34A'}
                  />
                </Badge>
              </Stack>

              {/* Login / Register Button */}
              {!showAuthenticatedUI ? (
                <Button
                  variant="contained"
                  href="/auth/sign-in"
                  sx={{
                    bgcolor: '#B85600',
                    color: '#fff',
                    borderRadius: 6,
                    px: 3,
                    py: 1,
                    fontWeight: 700,
                    fontSize: 14,
                    textTransform: 'none',
                    boxShadow: 'none',
                    whiteSpace: 'nowrap',
                    '&:hover': {
                      bgcolor: '#9C4900',
                      boxShadow: 'none'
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

      {/* Mobile Top Bar - Logo + Hamburger (menu drawer holds Cart & Sign in) */}
      <AppBar
        elevation={0}
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: 999,
          borderRadius: 0,
          bgcolor: (theme) => theme.palette.background.paper,
          borderBottom: (theme) => `1px solid ${theme.palette.divider}`,
          display: { xs: 'block', md: 'none' },
          '& .toolbar': {
            justifyContent: 'space-between',
            bgcolor: (theme) => theme.palette.background.paper,
            px: 2,
            py: 1,
            minHeight: 64
          }
        }}
      >
        <Toolbar disableGutters className="toolbar">

          {/* Left - Logo */}
          <Stack direction="row" alignItems="center" sx={{ flexShrink: 0 }}>
            <Logo branding={branding} />
          </Stack>

          {/* Right - Hamburger (Cart & Sign in now live inside the menu drawer) */}
          <Stack direction="row" alignItems="center" sx={{ flexShrink: 0, mr: 1 }}>
            <NavigationMenu />
          </Stack>

        </Toolbar>
      </AppBar>

      {isMobile && <MobileBar />}
    </>
  );
}