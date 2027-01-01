'use client';
import React from 'react';
import PropTypes from 'prop-types';
import { Box, Button, Typography } from '@mui/material';
import toast from 'react-hot-toast';
import http from '@/services/http';

export default function ZoomRecording({ bookingId }) {
  const [recording, setRecording] = React.useState(null);
  const [message, setMessage] = React.useState('');
  const [loading, setLoading] = React.useState(true);

  const load = React.useCallback(async () => {
    setLoading(true);
    setMessage('');
    try {
      const { data } = await http.get(`/bookings/${bookingId}/zoom-recording`);
      setRecording(data.payload);
    } catch (e) {
      setMessage(e.response?.data?.message || 'Could not load the recording');
    }
    setLoading(false);
  }, [bookingId]);

  React.useEffect(() => {
    load();
  }, [load]);

  const copy = async () => {
    const text = `Puja recording: ${recording.link}${recording.password ? `\nPasscode: ${recording.password}` : ''}`;
    try {
      await navigator.clipboard.writeText(text);
      toast.success('Recording link copied');
    } catch {
      toast.error('Could not copy');
    }
  };

  const text = { color: '#cbd5e1', wordBreak: 'break-all' };
  const button = { textTransform: 'none', px: 0, mr: 2, color: '#60a5fa' };

  if (loading) return <Typography variant="body2" sx={text}>Loading recording...</Typography>;

  if (!recording?.link || recording.processing) {
    return (
      <Box>
        <Typography variant="body2" sx={text}>{message || 'Recording is still processing'}</Typography>
        <Button size="small" onClick={load} sx={button}>Check again</Button>
      </Box>
    );
  }

  return (
    <Box sx={{ mt: 1, p: 2, borderRadius: 2, bgcolor: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.12)' }}>
      <Typography variant="subtitle2" sx={{ color: '#fff', mb: 1.5 }}>Puja Recording</Typography>

      {recording.password && (
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1, mb: 1.5 }}>
          <Typography variant="body2" sx={{ color: '#94a3b8' }}>Passcode</Typography>
          <Typography variant="body2" sx={{ color: '#fff', fontFamily: 'monospace', fontWeight: 700, wordBreak: 'break-all' }}>
            {recording.password}
          </Typography>
        </Box>
      )}

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        <Button
          variant="contained"
          size="small"
          href={recording.link}
          target="_blank"
          rel="noopener noreferrer"
          sx={{ py: 0.75, textTransform: 'none', whiteSpace: 'nowrap', bgcolor: '#2563eb', color: '#fff', '&:hover': { bgcolor: '#1d4ed8' } }}
        >
          Watch Recording
        </Button>
        <Button
          variant="outlined"
          size="small"
          onClick={copy}
          sx={{ py: 0.75, textTransform: 'none', whiteSpace: 'nowrap', color: '#93c5fd', borderColor: '#475569', '&:hover': { borderColor: '#93c5fd' } }}
        >
          {recording.password ? 'Copy Link & Passcode' : 'Copy Link'}
        </Button>
      </Box>
    </Box>
  );
}

ZoomRecording.propTypes = { bookingId: PropTypes.string.isRequired };