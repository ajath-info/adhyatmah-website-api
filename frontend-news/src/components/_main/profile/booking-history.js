'use client';

import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from '@bprogress/next';
import { Box, Tabs, Tab, Stack, Card, CardContent, Typography, Chip, Grid, Button, CircularProgress } from '@mui/material';
import { MdStar, MdVideocam, MdRefresh } from 'react-icons/md';
import toast from 'react-hot-toast';
import * as api from 'src/services';
import BookingDetailsModal from '@/components/booking/booking-details-modal';
import { RecordingRequestButton, RecordingWatchDialog } from '@/components/booking/recording-request';
import JoinLinkNote from '@/components/booking/join-link-note';

// Mirrors the slug logic already used on the pandit profile page
// (VendorProfileClient's createVendorSlug), so "Write Review" always lands
// on the right profile even when the vendor doc has no explicit slug.
const createVendorSlug = (vendor) => {
  if (vendor?.slug) return vendor.slug;
  const fullName = [vendor?.firstName || '', vendor?.lastName || ''].join(' ');
  let slug = fullName
    .toLowerCase()
    .replace(/[^\x00-\x7F]/g, '')
    .replace(/\./g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  if (!slug) slug = `pandit-${vendor?.id || vendor?._id}`;
  return slug;
};

function BookingCard({ booking, onOpenDetails, showWriteReview, onWatch }) {
  const queryClient = useQueryClient();
  const vendor = booking.vendor || {};
  const customer = booking.customer || {};
  const isOnline = booking.pujaMode === 'online';
  const zoomMeeting = booking.zoomMeeting;

  const retryZoomMutation = useMutation({
    mutationFn: () => api.retryZoomMeeting(booking._id),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['user-bookings'] });
      toast.success(data?.message || 'Zoom meeting created successfully!');
    },
    onError: (error) => {
      console.error('Failed to retry Zoom meeting:', error);
      toast.error(error?.response?.data?.message || 'Failed to create Zoom meeting. Please try again.');
    }
  });

  const handleRetryZoom = (e) => {
    e.stopPropagation();
    retryZoomMutation.mutate();
  };

  const updateStatusMutation = useMutation({
    mutationFn: api.updateBookingStatus,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-bookings'] });
    },
    onError: (error) => {
      console.error('Failed to update booking status:', error);
      alert('Failed to update booking status. Please try again.');
    }
  });

  const handleStatusUpdate = (status, e) => {
    e.stopPropagation();
    updateStatusMutation.mutate({
      bookingId: booking._id,
      status
    });
  };

  const handleViewDetails = (e) => {
    e.stopPropagation();
    onOpenDetails(booking._id);
  };

  const router = useRouter();
  const handleWriteReview = (e) => {
    e.stopPropagation();
    const slug = createVendorSlug(vendor);
    router.push(`/${slug}?openReview=1`);
  };

  const handleCardClick = () => {
    onOpenDetails(booking._id);
  };

  const getActionButton = () => {
    if (booking.status === 'pending') {
      return (
        <Button
          variant="outlined"
          size="small"
          onClick={(e) => handleStatusUpdate('accept', e)}
          disabled={updateStatusMutation.isPending}
          sx={{ minWidth: 80 }}
        >
          {updateStatusMutation.isPending ? <CircularProgress size={16} /> : 'Accept'}
        </Button>
      );
    }
    if (booking.status === 'upcoming') {
      return (
        <Button
          variant="outlined"
          size="small"
          onClick={(e) => handleStatusUpdate('completed', e)}
          disabled={updateStatusMutation.isPending}
          sx={{ minWidth: 80 }}
        >
          {updateStatusMutation.isPending ? <CircularProgress size={16} /> : 'Complete'}
        </Button>
      );
    }
    return (
      <Button
        variant="outlined"
        size="small"
        onClick={handleViewDetails}
        sx={{ minWidth: 80 }}
      >
        View Details
      </Button>
    );
  };

  return (
    <Card
      variant="outlined"
      onClick={handleCardClick}
      sx={{
        cursor: 'pointer',
        height: '100%',
        transition: 'box-shadow 0.2s ease, border-color 0.2s ease',
        '&:hover': {
          boxShadow: 2,
          borderColor: 'primary.light'
        }
      }}
    >
      <CardContent>
        <Stack direction={{ xs: 'column', sm: 'row' }} gap={2} alignItems={{ sm: 'flex-start' }} justifyContent="space-between">
          <Stack direction="row" gap={2} alignItems="center">
            <div>
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5, flexWrap: 'wrap', gap: 0.5 }}>
                <Typography fontWeight={600}>{booking.poojaType}{booking.package && booking.package.trim().toLowerCase() !== booking.poojaType?.trim().toLowerCase() ? ` — ${booking.package}` : ''}</Typography>
                <Chip
                  size="small"
                  label={isOnline ? 'Online Puja' : 'Home'}
                  sx={{
                    height: 20,
                    fontSize: 10,
                    fontWeight: 700,
                    bgcolor: isOnline ? '#dbeafe' : '#ffedd5',
                    color: isOnline ? '#1d4ed8' : '#c2410c'
                  }}
                />
              </Stack>
              <Typography variant="body2" color="text.secondary">Pandit: {vendor.firstName} {vendor.lastName}</Typography>
              <Typography variant="body2" color="text.secondary">Customer: {customer.firstName} {customer.lastName}</Typography>
              {isOnline ? (
                <Typography variant="body2" sx={{ color: '#2563eb', fontWeight: 600, mt: 0.5 }}>
                  Mode: Online Puja
                </Typography>
              ) : (
                <Typography variant="body2" color="text.secondary">Address: {booking.address?.streetAddress}, {booking.address?.city}</Typography>
              )}
            </div>
          </Stack>
          <Stack gap={1} alignItems={{ xs: 'flex-start', sm: 'flex-end' }}>
            <Chip size="small" color="primary" label={booking.bookingID} />
            <Typography variant="body2">{new Intl.DateTimeFormat(undefined, { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(booking.dateTime))}</Typography>
            <Typography variant="subtitle2">₹{booking.paymentAmount}</Typography>
            <Chip size="small" variant="outlined" label={booking.status} />

            {/* Online Zoom Actions */}
            {isOnline && booking.status === 'payment_pending' && (
              <Typography variant="caption" sx={{ color: '#2563eb', fontWeight: 500 }}>
                Link will be available after payment
              </Typography>
            )}

            {isOnline && booking.status !== 'payment_pending' && zoomMeeting?.status === 'failed' && (
              <Button
                variant="outlined"
                size="small"
                color="warning"
                startIcon={<MdRefresh size={16} />}
                onClick={handleRetryZoom}
                disabled={retryZoomMutation.isPending}
                sx={{ minWidth: 120, textTransform: 'none' }}
              >
                {retryZoomMutation.isPending ? <CircularProgress size={14} /> : 'Retry Zoom'}
              </Button>
            )}

            {getActionButton()}
            <RecordingRequestButton booking={booking} onWatch={onWatch} />
            {showWriteReview && (
              <Button
                variant="contained"
                size="small"
                startIcon={<MdStar />}
                onClick={handleWriteReview}
                sx={{ minWidth: 80 }}
              >
                Write Review
              </Button>
            )}
          </Stack>
        </Stack>

        {/* Meeting join section: poori card ki chaudai mein */}
        {isOnline && zoomMeeting?.joinUrl && !['payment_pending', 'completed', 'cancel', 'cancelled'].includes(booking.status) && (
          <Stack gap={1.5} sx={{ mt: 2, pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
            {isOnline && booking.status !== 'payment_pending' && !['completed', 'cancel', 'cancelled'].includes(booking?.status) && zoomMeeting?.joinUrl && (
              <Button
                variant="contained"
                fullWidth
                startIcon={<MdVideocam size={16} />}
                onClick={(e) => {
                  e.stopPropagation();
                  window.location.assign(`/puja-live/${booking._id}`);
                }}
                sx={{
                  py: 1,
                  bgcolor: '#2563eb',
                  '&:hover': { bgcolor: '#1d4ed8' },
                  textTransform: 'none',
                  fontWeight: 600
                }}
              >
                Join on Zoom
              </Button>
            )}
            <JoinLinkNote url={zoomMeeting?.joinUrl} status={booking?.status} />
          </Stack>
        )}
      </CardContent>
    </Card>
  );
}

export default function BookingHistory() {
  const [tab, setTab] = React.useState('pending');
  const [detailsBookingId, setDetailsBookingId] = React.useState(null);

  const { data, isPending } = useQuery({
    queryKey: ['user-bookings'],
    queryFn: api.getUserBookings
  });

  const payload = data?.payload || { ongoing: [], pending: [], upcoming: [], previous: [] };

  const TAB_MAP = {
    pending: payload.pending || [],
    upcoming: payload.upcoming || [],
    previous: payload.previous || []
  };

  const [watchBookingId, setWatchBookingId] = React.useState(null);

  const handleOpenDetails = (id) => setDetailsBookingId(id);
  const handleCloseDetails = () => setDetailsBookingId(null);

  return (
    <Box mt={3}>
      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2 }} allowScrollButtonsMobile variant="scrollable">
        <Tab value="pending" label={`Pending (${TAB_MAP.pending.length})`} />
        <Tab value="upcoming" label={`Upcoming (${TAB_MAP.upcoming.length})`} />
        <Tab value="previous" label={`Previous (${TAB_MAP.previous.length})`} />
      </Tabs>

      {isPending ? (
        <Typography>Loading bookings...</Typography>
      ) : (
        <Grid container spacing={2}>
          {(TAB_MAP[tab] || []).map((bk) => (
            <Grid size={{ xs: 12, sm: 6, md: 4, lg: 4 }} key={bk._id}>
              <BookingCard
                booking={bk}
                onOpenDetails={handleOpenDetails}
                onWatch={setWatchBookingId}
                showWriteReview={tab === 'previous' && bk.status === 'completed'}
              />
            </Grid>
          ))}
          {TAB_MAP[tab].length === 0 && (
            <Grid size={{ xs: 12 }}>
              <Card variant="outlined">
                <CardContent>
                  <Typography>No bookings in this list.</Typography>
                </CardContent>
              </Card>
            </Grid>
          )}
        </Grid>
      )}

      <RecordingWatchDialog bookingId={watchBookingId} onClose={() => setWatchBookingId(null)} />

      <BookingDetailsModal
        open={Boolean(detailsBookingId)}
        bookingId={detailsBookingId}
        onClose={handleCloseDetails}
      />
    </Box>
  );
}