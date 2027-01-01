'use client';
import React from 'react';
import PropTypes from 'prop-types';
import { Box, Button, Typography } from '@mui/material';
import toast from 'react-hot-toast';

export default function JoinLinkNote({ url, status }) {
  if (!url || ['payment_pending', 'completed', 'cancel', 'cancelled'].includes(status)) return null;

  const copy = async (event) => {
    event.stopPropagation();
    try {
      await navigator.clipboard.writeText(url);
      toast.success('Meeting link copied');
    } catch {
      toast.error('Could not copy. Please select the link and copy it.');
    }
  };

  return (
    <Box
      onClick={(event) => event.stopPropagation()}
      sx={{ width: '100%', minWidth: 0, textAlign: 'left', p: 1.5, border: '1px solid', borderColor: 'rgba(59,130,246,0.3)', borderRadius: 2, bgcolor: 'rgba(59,130,246,0.08)' }}
    >
      <Typography variant="subtitle2" color="inherit">Meeting Link</Typography>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, my: 0.5 }}>
        <Typography variant="body2" noWrap sx={{ flex: 1, minWidth: 0 }}>
          <a href={url} target="_blank" rel="noopener noreferrer" title={url} style={{ color: '#3b82f6' }}>
            {url}
          </a>
        </Typography>
        <Button size="small" variant="outlined" onClick={copy} sx={{ textTransform: 'none', flexShrink: 0 }}>
          Copy
        </Button>
      </Box>
      <Typography variant="caption" color="inherit" sx={{ display: 'block', opacity: 0.8 }}>
        Note: If the Join button does not work, copy this link and paste it into the Chrome browser to join the meeting.
      </Typography>
    </Box>
  );
}

JoinLinkNote.propTypes = { url: PropTypes.string, status: PropTypes.string };