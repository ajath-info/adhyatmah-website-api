'use client';

import PropTypes from 'prop-types';
import { Card, CardContent, Typography, Stack, Chip, Grid, Button, CircularProgress, Box } from '@mui/material';
import { MdVideocam, MdRefresh } from 'react-icons/md';
import JoinLinkNote from '@/components/booking/join-link-note';

function getStatusColor(status) {
  if (status === 'completed') return 'success';
  if (status === 'upcoming' || status === 'accept') return 'info';
  if (status === 'ongoing') return 'warning';
  if (status === 'pending') return 'default';
  return 'error';
}

function formatPayment(amount) {
  const n = Number(amount);
  if (Number.isNaN(n)) return '0.00';
  return n.toFixed(2);
}

export default function BookingDetailsContent({
  booking,
  showCustomer = true,
  compact = false,
  onRetryZoom = null,
  retryLoading = false
}) {
  if (!booking) return null;

  const customer = booking.customer || {};
  const vendor = booking.vendor || {};
  const cardSx = compact ? { mb: 2, boxShadow: 1 } : { mb: 4, boxShadow: 2 };
  const isOnline = booking.pujaMode === 'online';
  const zoomMeeting = booking.zoomMeeting;

  const pujaKits = booking?.pujaSamagri?.pujaKit || [];
  const instantKits = booking?.pujaSamagri?.instantKit || [];
  const hasSamagri = pujaKits.length > 0 || instantKits.length > 0;

  return (
    <Stack spacing={compact ? 2 : 0}>
      <Card sx={cardSx}>
        <CardContent>
          <Typography variant="h6" sx={{ mb: 3, fontWeight: 'bold' }}>
            Booking Details
          </Typography>

          <Grid container spacing={3}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Stack>
                <Typography variant="caption">Booking Number</Typography>
                <Typography variant="body1" sx={{ fontWeight: 'bold' }}>
                  {booking.bookingID || (booking.id ? `#${String(booking.id).slice(-8)}` : 'N/A')}
                </Typography>
              </Stack>
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <Stack>
                <Typography variant="caption">Booking Date</Typography>
                <Typography variant="body1" sx={{ fontWeight: 'bold' }}>
                  {booking.createdAt
                    ? new Date(booking.createdAt).toLocaleString('en-IN')
                    : 'N/A'}
                </Typography>
              </Stack>
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <Stack>
                <Typography variant="caption">Puja / Service</Typography>
                <Typography variant="body1" sx={{ fontWeight: 'bold' }}>
                  {booking.poojaType || booking.package || 'N/A'}
                </Typography>
              </Stack>
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <Stack>
                <Typography variant="caption">Package</Typography>
                <Typography variant="body1" sx={{ fontWeight: 'bold' }}>
                  {booking.package || 'N/A'}
                </Typography>
              </Stack>
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <Stack>
                <Typography variant="caption">Scheduled Date & Time</Typography>
                <Typography variant="body1" sx={{ fontWeight: 'bold' }}>
                  {booking.dateTime
                    ? new Date(booking.dateTime).toLocaleString('en-IN')
                    : 'N/A'}
                </Typography>
              </Stack>
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <Stack>
                <Typography variant="caption">Duration</Typography>
                <Typography variant="body1" sx={{ fontWeight: 'bold' }}>
                  {booking.duration || 'N/A'}
                </Typography>
              </Stack>
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <Stack>
                <Typography variant="caption">Booking Status</Typography>
                <Chip
                  label={booking.status}
                  size="small"
                  color={getStatusColor(booking.status)}
                />
              </Stack>
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <Stack>
                <Typography variant="caption">Payment Amount</Typography>
                <Typography sx={{ fontWeight: 'bold', color: 'primary.main' }}>
                  ₹{formatPayment(booking.paymentAmount)}
                </Typography>
              </Stack>
            </Grid>

            <Grid size={{ xs: 12, sm: 6 }}>
              <Stack>
                <Typography variant="caption">Puja Mode</Typography>
                <Chip
                  label={isOnline ? 'Online Puja' : 'Home (Offline)'}
                  size="small"
                  sx={{
                    width: 'fit-content',
                    fontWeight: 700,
                    bgcolor: isOnline ? '#dbeafe' : '#ffedd5',
                    color: isOnline ? '#1d4ed8' : '#c2410c',
                    mt: 0.5
                  }}
                />
              </Stack>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* ── Zoom Meeting Card for Online Puja ── */}
      {isOnline && (
        <Card sx={{ ...cardSx, border: '1.5px solid #bfdbfe', bgcolor: '#f8fafc' }}>
          <CardContent>
            <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2 }}>
              <MdVideocam size={24} color="#2563eb" />
              <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#1e40af' }}>
                Zoom Meeting Details
              </Typography>
            </Stack>

            {booking.status === 'payment_pending' ? (
              <Box sx={{ p: 2, bgcolor: '#eff6ff', borderRadius: 1.5, border: '1px dashed #93c5fd' }}>
                <Typography variant="body2" color="#1e40af" fontWeight={500}>
                  Link will be available after payment
                </Typography>
              </Box>
            ) : (
              <Grid container spacing={2}>
                {zoomMeeting?.status !== 'created' && (
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Typography variant="caption">Meeting Status</Typography>
                    <Box sx={{ mt: 0.5 }}>
                      <Chip
                        label={zoomMeeting?.status || (zoomMeeting?.joinUrl ? 'ready' : 'pending')}
                        size="small"
                        color={
                          zoomMeeting?.status === 'ready' || zoomMeeting?.joinUrl
                            ? 'success'
                            : zoomMeeting?.status === 'failed'
                              ? 'error'
                              : 'info'
                        }
                        sx={{ width: 'fit-content', textTransform: 'capitalize', fontWeight: 600 }}
                      />
                    </Box>
                  </Grid>
                )}

                {zoomMeeting?.meetingId && (
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Typography variant="caption">Zoom Meeting ID</Typography>
                    <Typography variant="body1" sx={{ fontWeight: 'bold', letterSpacing: 0.5 }}>
                      {zoomMeeting.meetingId}
                    </Typography>
                  </Grid>
                )}

                {zoomMeeting?.password && (
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Typography variant="caption">Meeting Passcode</Typography>
                    <Typography variant="body1" sx={{ fontWeight: 'bold' }}>
                      {zoomMeeting.password}
                    </Typography>
                  </Grid>
                )}

                <Grid size={{ xs: 12 }}>
                  <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap" sx={{ mt: 1 }}>
                    {!['completed', 'cancel', 'cancelled'].includes(booking?.status) && zoomMeeting?.joinUrl && (
                      <Button
                        variant="contained"
                        startIcon={<MdVideocam size={18} />}
                        onClick={() => window.location.assign(`/puja-live/${booking._id}`)}
                        sx={{
                          bgcolor: '#2563eb',
                          '&:hover': { bgcolor: '#1d4ed8' },
                          textTransform: 'none',
                          fontWeight: 700,
                          px: 3
                        }}
                      >
                        Join on Zoom
                      </Button>
                    )}
                    <JoinLinkNote url={zoomMeeting?.joinUrl} status={booking?.status} />

                    {/* Host Start Link for Vendor or Admin */}
                    {!['completed', 'cancel', 'cancelled'].includes(booking?.status) && zoomMeeting?.startUrl && (
                      <Button
                        variant="contained"
                        color="secondary"
                        startIcon={<MdVideocam size={18} />}
                        onClick={() => window.open(zoomMeeting.startUrl, '_blank', 'noopener,noreferrer')}
                        sx={{ textTransform: 'none', fontWeight: 700, px: 3 }}
                      >
                        Start Zoom Meeting (Host)
                      </Button>
                    )}

                    {(!zoomMeeting?.joinUrl || zoomMeeting?.status === 'failed') && onRetryZoom && (
                      <Button
                        variant="outlined"
                        color="warning"
                        startIcon={<MdRefresh size={18} />}
                        onClick={onRetryZoom}
                        disabled={retryLoading}
                        sx={{ textTransform: 'none' }}
                      >
                        {retryLoading ? <CircularProgress size={16} /> : 'Retry Creating Zoom Meeting'}
                      </Button>
                    )}
                  </Stack>
                  {zoomMeeting?.error && (
                    <Typography variant="caption" color="error" sx={{ display: 'block', mt: 1 }}>
                      {zoomMeeting.error}
                    </Typography>
                  )}
                </Grid>
              </Grid>
            )}
          </CardContent>
        </Card>
      )}

      {(!isOnline || hasSamagri) && (
        <Card sx={cardSx}>
          <CardContent>
            <Typography variant="h6" sx={{ mb: 3, fontWeight: 'bold' }}>
              Puja Samagri
            </Typography>

            {!hasSamagri && (
              <Typography variant="body2" color="text.secondary">
                No Puja Kit or Instant Kit selected for this booking.
              </Typography>
            )}

            {pujaKits.length > 0 && (
              <>
                <Typography variant="subtitle2" sx={{ mb: 1 }}>
                  Puja Kit
                </Typography>
                {pujaKits.map((item, idx) => (
                  <Typography key={item._id || item.id || `puja-${idx}`} variant="body2">
                    • {item.name} — ₹{item.price}
                  </Typography>
                ))}
              </>
            )}

            {instantKits.length > 0 && (
              <>
                <Typography variant="subtitle2" sx={{ mt: pujaKits.length ? 2 : 0, mb: 1 }}>
                  Instant Kit
                </Typography>
                {instantKits.map((item, idx) => (
                  <Typography key={item._id || item.id || `instant-${idx}`} variant="body2">
                    • {item.name} — ₹{item.price}
                  </Typography>
                ))}
              </>
            )}
          </CardContent>
        </Card>
      )}

      <Card sx={cardSx}>
        <CardContent>
          <Typography variant="h6" sx={{ mb: 3, fontWeight: 'bold' }}>
            Pandit Details
          </Typography>

          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography variant="caption">Name</Typography>
              <Typography>
                {vendor.firstName} {vendor.lastName}
              </Typography>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography variant="caption">Email</Typography>
              <Typography>{vendor.email || '—'}</Typography>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography variant="caption">Phone</Typography>
              <Typography>{vendor.phone || '—'}</Typography>
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Typography variant="caption">Languages</Typography>
              <Typography>
                {booking.language?.length
                  ? booking.language.join(', ')
                  : Array.isArray(vendor.language)
                    ? vendor.language.join(', ')
                    : 'Not specified'}
              </Typography>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {showCustomer && (
        <Card sx={cardSx}>
          <CardContent>
            <Typography variant="h6" sx={{ mb: 3, fontWeight: 'bold' }}>
              Customer Information
            </Typography>

            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Typography variant="caption">Name</Typography>
                <Typography>
                  {customer.firstName} {customer.lastName}
                </Typography>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Typography variant="caption">Email</Typography>
                <Typography>{customer.email || '—'}</Typography>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Typography variant="caption">Phone</Typography>
                <Typography>{customer.phone || '—'}</Typography>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      )}

      {!isOnline && booking.address && (
        <Card sx={{ ...cardSx, mb: 0 }}>
          <CardContent>
            <Typography variant="h6" sx={{ mb: 3, fontWeight: 'bold' }}>
              Puja Address
            </Typography>

            <Typography variant="caption" display="block">
              Full Address
            </Typography>
            <Typography>
              {[
                booking.address.streetAddress,
                booking.address.landmark,
                booking.address.city,
                booking.address.district,
                booking.address.state,
                booking.address.country
              ]
                .filter(Boolean)
                .join(', ')}
              {booking.address.zip ? ` — ${booking.address.zip}` : ''}
            </Typography>
          </CardContent>
        </Card>
      )}
    </Stack>
  );
}

BookingDetailsContent.propTypes = {
  booking: PropTypes.object,
  showCustomer: PropTypes.bool,
  compact: PropTypes.bool
};