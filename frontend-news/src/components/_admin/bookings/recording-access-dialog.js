'use client';
import React from 'react';
import PropTypes from 'prop-types';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Box, Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Divider, Stack, Typography } from '@mui/material';
import toast from 'react-hot-toast';
import * as api from 'src/services';

const STATUS_COLOR = { pending: 'warning', approved: 'success', rejected: 'error' };

export default function RecordingAccessDialog({ booking, onClose }) {
  const queryClient = useQueryClient();
  const { mutate, isPending } = useMutation({
    mutationFn: api.reviewRecordingRequest,
    onSuccess: (res) => {
      toast.success(res.message);
      queryClient.invalidateQueries({ queryKey: ['admin-bookings'] });
    },
    onError: (error) => toast.error(error?.response?.data?.message || 'Could not update the request')
  });

  const requests = booking?.recordingRequests || [];
  const review = (requestId, action) => mutate({ bookingId: booking._id, requestId, action });

  return (
    <Dialog open={Boolean(booking)} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>Recording requests</DialogTitle>
      <DialogContent>
        <Typography variant="body2" color="text.secondary" mb={2}>
          {booking?.poojaType} ({booking?.bookingID})
        </Typography>
        {!requests.length && <Typography variant="body2">No one has requested this recording yet.</Typography>}
        <Stack spacing={2} divider={<Divider />}>
          {requests.map((r) => (
            <Box key={r._id}>
              <Stack direction="row" justifyContent="space-between" alignItems="flex-start" gap={1}>
                <Box>
                  <Typography variant="subtitle2">
                    {`${r.user?.firstName || ''} ${r.user?.lastName || ''}`.trim() || 'Unknown user'} (
                    {r.role === 'vendor' ? 'Pandit' : 'Customer'})
                  </Typography>
                  <Typography variant="caption" color="text.secondary" display="block">
                    {r.user?.email}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Requested {new Date(r.requestedAt).toLocaleString('en-IN')}
                  </Typography>
                </Box>
                <Chip size="small" label={r.status} color={STATUS_COLOR[r.status]} />
              </Stack>
              <Stack direction="row" spacing={1} mt={1}>
                {r.status !== 'approved' && (
                  <Button size="small" variant="contained" disabled={isPending} onClick={() => review(r._id, 'approve')}>
                    Approve access
                  </Button>
                )}
                {r.status !== 'rejected' && (
                  <Button size="small" variant="outlined" color="error" disabled={isPending} onClick={() => review(r._id, 'reject')}>
                    {r.status === 'approved' ? 'Remove access' : 'Reject'}
                  </Button>
                )}
              </Stack>
            </Box>
          ))}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Close</Button>
      </DialogActions>
    </Dialog>
  );
}

RecordingAccessDialog.propTypes = { booking: PropTypes.object, onClose: PropTypes.func.isRequired };