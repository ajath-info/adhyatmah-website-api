'use client';
import React from 'react';
// mui
import { Typography, Card, CardContent, Stack, Fab, Skeleton, Button, CircularProgress, Box, Chip } from '@mui/material';
import { IoPersonSharp } from 'react-icons/io5';
import { HiCurrencyRupee } from 'react-icons/hi2';
import { MdVideocam, MdRefresh } from 'react-icons/md';
import { useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import * as api from 'src/services';

// styled
import { styled, alpha } from '@mui/material/styles';
import { createGradient } from 'src/theme/palette';
import PropTypes from 'prop-types';
import ZoomRecording from './zoom-recording';
import JoinLinkNote from '@/components/booking/join-link-note';

const RootStyled = styled(Stack)(({ theme }) => ({
  marginBottom: theme.spacing(4),
  '& .detail-card': {
    minHeight: 226,
    position: 'relative',
    background: createGradient(theme.palette.primary.main, theme.palette.primary.dark),
    color: theme.palette.common.white,
    zIndex: 0,
    '&:before': {
      content: "''",
      position: 'absolute',
      top: '-20%',
      left: '40%',
      transform: 'translateX(-50%)',
      background: alpha(theme.palette.primary.light, 0.5),
      height: 80,
      width: 80,
      borderRadius: '50px',
      zIndex: 2
    },
    '&:after': {
      content: "''",
      position: 'absolute',
      top: '50%',
      transform: 'translateY(-50%)',
      right: '-14%',
      background: alpha(theme.palette.primary.light, 0.5),
      height: 80,
      width: 80,
      borderRadius: '50px',
      zIndex: 2
    },
    '& .detail-card-content': {
      position: 'relative',
      zIndex: 2,
      '&:before': {
        content: "''",
        position: 'absolute',
        bottom: '-20%',
        left: '50%',
        transform: 'translateX(-50%)',
        background: alpha(theme.palette.primary.light, 0.5),
        height: 80,
        width: 80,
        borderRadius: '50px',
        zIndex: -1
      }
    },
    '& .detail-card-btn': {
      display: 'block',
      minWidth: 50,
      lineHeight: 0,
      minHeight: 50,
      color: theme.palette.common.white,
      background: alpha(theme.palette.primary.light, 0.5),
      boxShadow: 'none',
      '&:hover': {
        background: theme.palette.primary.dark
      },
      '& .email-heading': {
        wordWrap: 'break-word'
      }
    }
  },
  '& .skeleton': {
    marginLeft: 'auto'
  }
}));

BookingDetails.propTypes = {
  data: PropTypes.object,
  isLoading: PropTypes.bool.isRequired,
  hideVendorDetails: PropTypes.bool,
  hidePaymentMethod: PropTypes.bool,
  showMeetingLink: PropTypes.bool
};

export default function BookingDetails({ data, isLoading, hideVendorDetails, hidePaymentMethod, showMeetingLink }) {
  const queryClient = useQueryClient();
  const [retrying, setRetrying] = React.useState(false);
  const customer = data?.customer || {};
  const vendor = data?.vendor || {};
  const isOnline = data?.pujaMode === 'online';
  const zoomMeeting = data?.zoomMeeting;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(zoomMeeting.joinUrl);
      toast.success('Meeting link copied!');
    } catch {
      toast.error('Could not copy the link.');
    }
  };

  const handleRetryZoom = async () => {
    if (!data?._id && !data?.id) return;
    const bId = data._id || data.id;
    setRetrying(true);
    try {
      const res = await api.retryZoomMeeting(bId);
      toast.success(res?.message || 'Zoom meeting created successfully!');
      queryClient.invalidateQueries();
    } catch (err) {
      console.error('Failed to retry zoom:', err);
      toast.error(err?.response?.data?.message || 'Failed to create Zoom meeting.');
    } finally {
      setRetrying(false);
    }
  };

  return (
    <RootStyled gap={2}>
      {/* ── Zoom Meeting Card for Admin (Host) & Pandit ── */}
      {isOnline && (
        <Card
          sx={{
            borderRadius: 2,
            border: '2px solid #3b82f6',
            bgcolor: '#1e293b',
            color: '#fff',
            p: 2.5
          }}
        >
          <Stack spacing={2}>
            <Stack direction="row" spacing={1.5} alignItems="center">
              <Box
                sx={{
                  width: 44,
                  height: 44,
                  borderRadius: '12px',
                  bgcolor: 'rgba(59,130,246,0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#60a5fa'
                }}
              >
                <MdVideocam size={26} />
              </Box>
              <Box>
                <Typography variant="subtitle1" fontWeight={700} color="#fff">
                  Zoom Meeting
                </Typography>
                <Typography variant="caption" sx={{ color: '#94a3b8' }}>
                  Live Video Puja Session
                </Typography>
              </Box>
            </Stack>

            <Stack spacing={1}>
              {zoomMeeting?.status !== 'created' && (
                <Typography variant="body2" sx={{ color: '#cbd5e1' }}>
                  <strong style={{ color: '#fff' }}>Status:</strong>{' '}
                  <span
                    style={{
                      padding: '2px 8px',
                      borderRadius: '8px',
                      fontSize: '11px',
                      fontWeight: 700,
                      textTransform: 'capitalize',
                      backgroundColor:
                        zoomMeeting?.status === 'ready' || zoomMeeting?.joinUrl
                          ? '#166534'
                          : zoomMeeting?.status === 'failed'
                            ? '#991b1b'
                            : '#1e3a8a',
                      color: '#fff'
                    }}
                  >
                    {zoomMeeting?.status || (zoomMeeting?.joinUrl ? 'ready' : 'pending')}
                  </span>
                </Typography>
              )}

              {zoomMeeting?.meetingId && (
                <Typography variant="body2" sx={{ color: '#cbd5e1' }}>
                  <strong style={{ color: '#fff' }}>Meeting ID:</strong> {zoomMeeting.meetingId}
                </Typography>
              )}

              {!(showMeetingLink && data?.status === 'completed') && zoomMeeting?.password && (
                <Typography variant="body2" sx={{ color: '#cbd5e1' }}>
                  <strong style={{ color: '#fff' }}>Passcode:</strong> {zoomMeeting.password}
                </Typography>
              )}

              {showMeetingLink && data?.status === 'completed' && zoomMeeting?.meetingId && (
                <ZoomRecording bookingId={data._id || data.id} />
              )}

              {showMeetingLink && data?.status !== 'completed' && zoomMeeting?.joinUrl && (
                <Box>
                  <Typography variant="body2" sx={{ color: '#cbd5e1', wordBreak: 'break-all' }}>
                    <strong style={{ color: '#fff' }}>Meeting Link:</strong>{' '}
                    <a href={zoomMeeting.joinUrl} style={{ color: '#60a5fa' }}>
                      {zoomMeeting.joinUrl}
                    </a>
                  </Typography>
                  <Button size="small" onClick={handleCopyLink} sx={{ textTransform: 'none', px: 0, color: '#60a5fa' }}>
                    Copy Link
                  </Button>
                </Box>
              )}

              {!showMeetingLink && <JoinLinkNote url={zoomMeeting?.joinUrl} status={data?.status} />}

              {zoomMeeting?.error && (
                <Typography variant="caption" color="error">
                  {zoomMeeting.error}
                </Typography>
              )}
            </Stack>

            <Stack
              direction="row"
              spacing={1}
              flexWrap="wrap"
              justifyContent={showMeetingLink ? 'flex-start' : 'center'}
              sx={{ pt: showMeetingLink ? 1 : 2, borderTop: showMeetingLink ? 0 : '1px solid rgba(255,255,255,0.1)' }}
            >
              {/* Host Start Meeting Button (startUrl is only sent to admin) */}
              {!['completed', 'cancel', 'cancelled'].includes(data?.status) && zoomMeeting?.startUrl && (
                <Button
                  variant="contained"
                  color="warning"
                  startIcon={<MdVideocam size={18} />}
                  onClick={() => window.location.assign(zoomMeeting.startUrl)}
                  sx={{ textTransform: 'none', fontWeight: 700, flex: 1, minWidth: 140 }}
                >
                  Start Meeting (Host)
                </Button>
              )}

              {/* Join as participant if joinUrl is available */}
              {!['completed', 'cancel', 'cancelled'].includes(data?.status) && zoomMeeting?.joinUrl && (
                <Button
                  variant="contained"
                  startIcon={<MdVideocam size={18} />}
                  onClick={() => window.location.assign(`/puja-live/${data._id || data.id}`)}
                  sx={{
                    bgcolor: '#2563eb',
                    '&:hover': { bgcolor: '#1d4ed8' },
                    textTransform: 'none',
                    fontWeight: 700,
                    flex: showMeetingLink ? 1 : 'none',
                    minWidth: showMeetingLink ? 120 : 280,
                    fontSize: showMeetingLink ? undefined : 15,
                    py: showMeetingLink ? undefined : 1.25,
                    borderRadius: showMeetingLink ? undefined : 10
                  }}
                >
                  Join Meeting
                </Button>
              )}

              {/* Retry Zoom Meeting button */}
              {!['completed', 'cancel', 'cancelled'].includes(data?.status) &&
                (!zoomMeeting?.joinUrl || zoomMeeting?.status === 'failed') && (
                <Button
                  variant="outlined"
                  color="warning"
                  startIcon={<MdRefresh size={18} />}
                  onClick={handleRetryZoom}
                  disabled={retrying}
                  sx={{ textTransform: 'none', flex: 1 }}
                >
                  {retrying ? <CircularProgress size={16} /> : 'Retry Zoom'}
                </Button>
              )}
            </Stack>
          </Stack>
        </Card>
      )}

      <Card className="detail-card">
        <CardContent className="detail-card-content">
          <Stack spacing={2} direction="row" justifyContent="flex-start" alignItems="center">
            {isLoading ? (
              <>
                <Skeleton variant="rectangular" width={50} height={50} />
                <Skeleton variant="text" width={150} />
              </>
            ) : (
              <>
                <Fab className="detail-card-btn" variant="contained" color="primary">
                  <IoPersonSharp size={25} />
                </Fab>
                <Typography variant="h6">Customer Details</Typography>
              </>
            )}
          </Stack>
          <Stack spacing={isLoading ? 0 : 1} mt={3}>
            {isLoading ? (
              <>
                <Skeleton variant="text" width={200} />
                <Skeleton variant="text" width={200} />
                <Skeleton variant="text" width={200} />
                <Skeleton variant="text" width={200} />
              </>
            ) : (
              <>
                <Typography variant="body2">
                  <strong>Name</strong>: {customer.firstName && customer.lastName ? `${customer.firstName} ${customer.lastName}` : customer.firstName || customer.lastName || 'N/A'}
                </Typography>
                <Typography variant="body2">
                  <strong>Phone</strong>: {customer.phone || 'N/A'}
                </Typography>
                <Typography className="email-heading" variant="body2">
                  <strong>Email</strong>: {customer.email || 'N/A'}
                </Typography>
                <Typography variant="body2">
                  <strong>Puja Mode</strong>:{' '}
                  <span
                    style={{
                      display: 'inline-block',
                      padding: '2px 8px',
                      borderRadius: '12px',
                      fontSize: '11px',
                      fontWeight: 700,
                      backgroundColor: isOnline ? '#dbeafe' : '#ffedd5',
                      color: isOnline ? '#1d4ed8' : '#c2410c'
                    }}
                  >
                    {isOnline ? 'Online Puja' : 'Home (Offline)'}
                  </span>
                </Typography>
                {!isOnline && (
                  <Typography variant="body2">
                    <strong>Address</strong>: {[
                      data?.address?.streetAddress,
                      data?.address?.landmark,
                      data?.address?.city,
                      data?.address?.state,
                      data?.address?.country,
                      data?.address?.zip
                    ].filter(Boolean).join(', ') || 'N/A'}
                  </Typography>
                )}
              </>
            )}
          </Stack>
        </CardContent>
      </Card>

      {!hideVendorDetails && (
        <Card className="detail-card">
          <CardContent className="detail-card-content">
            <Stack spacing={2} direction="row" justifyContent="flex-start" alignItems="center">
              {isLoading ? (
                <>
                  <Skeleton variant="rectangular" width={50} height={50} />
                  <Skeleton variant="text" width={150} />
                </>
              ) : (
                <>
                  <Fab className="detail-card-btn" variant="contained" color="primary">
                    <IoPersonSharp size={25} />
                  </Fab>
                  <Typography variant="h6">Pandit Details</Typography>
                </>
              )}
            </Stack>
            <Stack spacing={isLoading ? 0 : 1} mt={3}>
              {isLoading ? (
                <>
                  <Skeleton variant="text" width={200} />
                  <Skeleton variant="text" width={200} />
                  <Skeleton variant="text" width={200} />
                </>
              ) : (
                <>
                  <Typography variant="body2">
                    <strong>Name</strong>: {vendor.firstName && vendor.lastName ? `${vendor.firstName} ${vendor.lastName}` : vendor.firstName || vendor.lastName || 'N/A'}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Phone</strong>: {vendor.phone || 'N/A'}
                  </Typography>
                  <Typography className="email-heading" variant="body2">
                    <strong>Email</strong>: {vendor.email || 'N/A'}
                  </Typography>
                  <Typography variant="body2" textTransform="capitalize">
                    <strong>Languages</strong>: {data?.language?.length ? data.language.join(', ') : (Array.isArray(vendor.language) ? vendor.language.join(', ') : 'Not specified')}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Address</strong>: {[
                      vendor.address,
                      vendor.city,
                      vendor.state,
                      vendor.country,
                      vendor.zip
                    ].filter(Boolean).join(', ') || 'N/A'}
                  </Typography>
                </>
              )}
            </Stack>
          </CardContent>
        </Card>
      )}

      {!hidePaymentMethod && (
        <Card className="detail-card">
          <CardContent className="detail-card-content">
            <Stack spacing={2} direction="row" justifyContent="flex-start" alignItems="center">
              {isLoading ? (
                <>
                  <Skeleton variant="rectangular" width={50} height={50} />
                  <Skeleton variant="text" width={150} />
                </>
              ) : (
                <>
                  <Fab className="detail-card-btn" variant="contained" color="primary">
                    <HiCurrencyRupee size={40} />
                  </Fab>
                  <Typography variant="h6">Payment Method</Typography>
                </>
              )}
            </Stack>
            <Stack spacing={isLoading ? 0 : 1} mt={3}>
              {isLoading ? (
                <>
                  <Skeleton variant="text" width={200} />
                  <Skeleton variant="text" width={200} />
                  <Skeleton variant="text" width={200} />
                  <Skeleton variant="text" width={200} />
                </>
              ) : (
                <>
                  <Typography variant="body2">
                    <strong>Booking Number</strong>: {data?.bookingID || (data?._id ? `#${String(data._id).slice(-8)}` : 'N/A')}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Payment Method</strong>: {data?.paymentMethod || 'Online'}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Transaction ID</strong>: {data?.transactionId || 'N/A'}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Notes</strong>: {data?.notes || data?.specialInstructions || 'N/A'}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Amount</strong>: ₹{Number(data?.paymentAmount || 0).toFixed(2)}
                  </Typography>
                  <Typography variant="body2" textTransform="capitalize">
                    <strong>Status</strong>: {data?.status}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Booking Date</strong>:{' '}
                    {data?.createdAt &&
                      new Date(data?.createdAt).toLocaleDateString('en-IN', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        minute: 'numeric',
                        hour: 'numeric'
                      })}
                  </Typography>
                </>
              )}
            </Stack>
          </CardContent>
        </Card>
      )}
    </RootStyled>
  );
}