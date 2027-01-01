'use client';
import React from 'react';
import PropTypes from 'prop-types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, Typography } from '@mui/material';
import toast from 'react-hot-toast';
import * as api from 'src/services';
import http from '@/services/http';

// Customer aur pandit dono ke liye: completed online puja par
export function RecordingRequestButton({ booking, onWatch }) {
  const queryClient = useQueryClient();
  const { mutate, isPending } = useMutation({
    mutationFn: () => api.requestRecording(booking._id),
    onSuccess: () => {
      toast.success('Recording request sent');
      queryClient.invalidateQueries({ queryKey: ['user-bookings'] });
      queryClient.invalidateQueries({ queryKey: ['vendor-bookings'] });
    },
    onError: (error) => toast.error(error?.response?.data?.message || 'Could not send the request')
  });

  if (booking.pujaMode !== 'online' || booking.status !== 'completed') return null;

  const status = booking.myRecordingStatus;
  const sx = { textTransform: 'none', whiteSpace: 'nowrap' };

  return (
    // stopPropagation: card par click se details modal na khule
    <Box onClick={(e) => e.stopPropagation()}>
      {status === 'approved' ? (
        <Button size="small" variant="contained" sx={sx} onClick={() => onWatch(booking._id)}>
          Watch Recording
        </Button>
      ) : (
        <Button size="small" variant="outlined" sx={sx} disabled={isPending || status === 'pending'} onClick={() => mutate()}>
          {status === 'pending' ? 'Recording Requested' : status === 'rejected' ? 'Request Again' : 'Request a Recording'}
        </Button>
      )}
      {status === 'rejected' && (
        <Typography variant="caption" color="error" display="block">
          Last request was rejected
        </Typography>
      )}
    </Box>
  );
}

RecordingRequestButton.propTypes = { booking: PropTypes.object.isRequired, onWatch: PropTypes.func.isRequired };

export function RecordingWatchDialog({ bookingId, onClose }) {
  const { data, error, isFetching, refetch } = useQuery({
    queryKey: ['booking-recording', bookingId],
    queryFn: async () => (await http.get(`/bookings/${bookingId}/zoom-recording`)).data.payload,
    enabled: Boolean(bookingId),
    retry: false
  });
  const ready = !error && data?.link && !data.processing;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${data.link}${data.password ? `\nPasscode: ${data.password}` : ''}`);
      toast.success('Recording link copied');
    } catch {
      toast.error('Could not copy');
    }
  };

  return (
    <Dialog open={Boolean(bookingId)} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>Puja Recording</DialogTitle>
      <DialogContent>
        {ready ? (
          <Stack spacing={1.5}>
            {data.password && (
              <Typography variant="body2">
                Passcode: <strong>{data.password}</strong>
              </Typography>
            )}
            <Button variant="contained" href={data.link} target="_blank" rel="noopener noreferrer">
              Watch Recording
            </Button>
            <Button variant="outlined" onClick={copy}>
              Copy Link
            </Button>
          </Stack>
        ) : (
          <Typography variant="body2">
            {isFetching ? 'Loading recording...' : error?.response?.data?.message || 'Recording is still processing'}
          </Typography>
        )}
      </DialogContent>
      <DialogActions>
        {!ready && (
          <Button onClick={() => refetch()} disabled={isFetching}>
            Check again
          </Button>
        )}
        <Button onClick={onClose}>Close</Button>
      </DialogActions>
    </Dialog>
  );
}

RecordingWatchDialog.propTypes = { bookingId: PropTypes.string, onClose: PropTypes.func.isRequired };