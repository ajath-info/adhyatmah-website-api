'use client';

import PropTypes from 'prop-types';
import Link from 'next/link';
import { styled, alpha } from '@mui/material/styles';
import { Box, Typography, Card, Skeleton, Stack, Button, Chip } from '@mui/material';
import { MdEdit } from 'react-icons/md';
import BlurImageAvatar from '@/components/avatar';
import { fDate } from '@/utils/format-time';

const RootStyle = styled(Card)(({ theme }) => ({
  marginBottom: theme.spacing(3),
  position: 'relative',
  overflow: 'hidden',
  backgroundColor: theme.palette.primary.main,
  '&:before': {
    content: "''",
    position: 'absolute',
    top: '-23%',
    left: '20%',
    transform: 'translateX(-50%)',
    backgroundColor: alpha(theme.palette.primary.light, 0.5),
    height: 130,
    width: 130,
    borderRadius: '100px',
    zIndex: 0
  },
  '&:after': {
    content: "''",
    position: 'absolute',
    top: '50%',
    transform: 'translateY(-50%)',
    right: '-5%',
    backgroundColor: alpha(theme.palette.primary.light, 0.5),
    height: 130,
    width: 130,
    borderRadius: '100px',
    zIndex: 0
  }
}));

const InfoStyle = styled(Box)(({ theme }) => ({
  position: 'relative',
  zIndex: 1,
  padding: theme.spacing(3),
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  textAlign: 'center',
  [theme.breakpoints.up('md')]: {
    flexDirection: 'row',
    alignItems: 'center',
    textAlign: 'left'
  }
}));

export default function AdminUserProfileCard({ user, isLoading, onEdit }) {
  const fullName = [user?.firstName, user?.lastName].filter(Boolean).join(' ') || 'User';
  // `cover.url` is the up-to-date profile photo (same field the vendors/users
  // list uses). `image` is a legacy field used elsewhere (e.g. booking
  // snapshots) and can be stale, so it must not take priority here — that
  // was causing the list and detail views to show different photos for the
  // same vendor.
  const avatarSrc = user?.cover?.url || user?.image || '/images/default-avatar.png';
  const shopSlug = user?.shop?.slug;

  return (
    <RootStyle>
      {!isLoading && user && (onEdit || shopSlug) && (
        <Stack
          direction="row"
          spacing={1}
          sx={{
            position: 'absolute',
            top: 16,
            right: 16,
            zIndex: 2
          }}
        >
          {onEdit && (
            <Button
              onClick={onEdit}
              startIcon={<MdEdit />}
              variant="contained"
              size="small"
              sx={{
                bgcolor: 'common.white',
                color: 'primary.main',
                fontWeight: 700,
                textTransform: 'none',
                borderRadius: 2,
                '&:hover': { bgcolor: 'common.white', opacity: 0.9 }
              }}
            >
              Edit Profile
            </Button>
          )}
          {shopSlug && (
            <Button
              component={Link}
              href={`/admin/shops/edit/${shopSlug}`}
              variant="outlined"
              size="small"
              sx={{
                color: 'common.white',
                borderColor: 'rgba(255,255,255,0.6)',
                fontWeight: 600,
                textTransform: 'none',
                borderRadius: 2,
                '&:hover': { borderColor: 'common.white', bgcolor: 'rgba(255,255,255,0.14)' }
              }}
            >
              Edit Shop
            </Button>
          )}
        </Stack>
      )}
      <InfoStyle>
        {isLoading ? (
          <Skeleton variant="circular" width={128} height={128} />
        ) : (
          <BlurImageAvatar
            src={avatarSrc}
            alt={fullName}
            sx={{
              borderWidth: 2,
              borderStyle: 'solid',
              borderColor: 'common.white',
              width: { xs: 96, md: 128 },
              height: { xs: 96, md: 128 }
            }}
          />
        )}

        <Stack
          spacing={0.5}
          sx={{
            mt: { xs: 2, md: 0 },
            ml: { md: 3 },
            color: 'common.white'
          }}
        >
          <Typography variant="h4">
            {isLoading ? <Skeleton variant="text" width={220} sx={{ bgcolor: 'rgba(255,255,255,0.2)' }} /> : fullName}
          </Typography>
          <Typography sx={{ opacity: 0.9 }}>
            {isLoading ? <Skeleton variant="text" width={200} sx={{ bgcolor: 'rgba(255,255,255,0.2)' }} /> : user?.email}
          </Typography>
          <Typography sx={{ opacity: 0.85 }}>
            {isLoading ? (
              <Skeleton variant="text" width={160} sx={{ bgcolor: 'rgba(255,255,255,0.2)' }} />
            ) : (
              user?.phone || '—'
            )}
          </Typography>
          {user?.createdAt && (
            <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap sx={{ pt: 0.5 }}>
              <Typography variant="body2" sx={{ opacity: 0.85 }}>
                Registered: {fDate(user.createdAt)}
              </Typography>
              {user?.role && (
                <Chip
                  label={user.role}
                  size="small"
                  sx={{
                    height: 20,
                    fontSize: 10.5,
                    fontWeight: 700,
                    textTransform: 'capitalize',
                    bgcolor: 'rgba(255,255,255,0.22)',
                    color: '#fff'
                  }}
                />
              )}
              {user?.status && (
                <Chip
                  label={user.status}
                  size="small"
                  sx={{
                    height: 20,
                    fontSize: 10.5,
                    fontWeight: 700,
                    textTransform: 'capitalize',
                    bgcolor: user.status === 'active' ? 'rgba(16,185,129,0.85)' : 'rgba(239,68,68,0.85)',
                    color: '#fff'
                  }}
                />
              )}
            </Stack>
          )}
        </Stack>
      </InfoStyle>
    </RootStyle>
  );
}

AdminUserProfileCard.propTypes = {
  user: PropTypes.object,
  isLoading: PropTypes.bool,
  onEdit: PropTypes.func
};