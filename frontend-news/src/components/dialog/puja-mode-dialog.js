'use client';

import React from 'react';
import PropTypes from 'prop-types';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton,
  Typography,
  Stack,
  Box,
  Card,
  CardActionArea,
  Chip
} from '@mui/material';
import { MdClose, MdHomeWork, MdVideocam, MdCheckCircle } from 'react-icons/md';

export default function PujaModeDialog({ open, onClose, serviceName, onSelectMode }) {
  const handleSelect = (mode) => {
    onClose();
    if (onSelectMode) {
      onSelectMode(mode);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      PaperProps={{
        sx: {
          borderRadius: '24px',
          p: { xs: 1, sm: 2 },
          boxShadow: '0 20px 60px rgba(0,0,0,0.18)'
        }
      }}
    >
      <DialogTitle sx={{ pr: 6, pb: 1 }}>
        <Typography variant="h5" component="div" fontWeight={700} sx={{ color: '#2d1a06' }}>
          Choose Puja Mode
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          How would you like to perform {serviceName ? <strong>{serviceName}</strong> : 'this puja'}?
        </Typography>
        <IconButton
          aria-label="close"
          onClick={onClose}
          sx={{ position: 'absolute', right: 14, top: 14, color: '#78716c' }}
        >
          <MdClose size={22} />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ pt: 1, pb: 2 }}>
        <Stack spacing={2} sx={{ mt: 1 }}>
          {/* Option 1: Home (Offline) */}
          <Card
            sx={{
              borderRadius: '18px',
              border: '2px solid #fed7aa',
              bgcolor: '#fffaf5',
              transition: 'all 0.25s ease',
              '&:hover': {
                borderColor: '#fb8b05',
                transform: 'translateY(-2px)',
                boxShadow: '0 8px 24px rgba(251,139,5,0.18)'
              }
            }}
          >
            <CardActionArea
              onClick={() => handleSelect('offline')}
              sx={{ p: 2.5, textAlign: 'left' }}
            >
              <Stack direction="row" spacing={2} alignItems="flex-start">
                <Box
                  sx={{
                    width: 50,
                    height: 50,
                    borderRadius: '14px',
                    bgcolor: '#fff3e0',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#fb8b05',
                    flexShrink: 0
                  }}
                >
                  <MdHomeWork size={28} />
                </Box>

                <Box sx={{ flex: 1 }}>
                  <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 0.5 }}>
                    <Typography variant="subtitle1" fontWeight={700} color="#1c1917">
                      Book a Pandit (Home)
                    </Typography>
                    <Chip
                      label="At Your Home"
                      size="small"
                      sx={{
                        height: 22,
                        fontSize: 11,
                        fontWeight: 700,
                        bgcolor: '#ffedd5',
                        color: '#c2410c'
                      }}
                    />
                  </Stack>

                  <Typography variant="body2" color="#57534e" sx={{ mb: 1, lineHeight: 1.4 }}>
                    Pandit Ji visits your home, office, or event venue to perform the puja with authentic Vedic rituals.
                  </Typography>

                  <Stack direction="row" alignItems="center" spacing={0.75}>
                    <MdCheckCircle size={15} color="#fb8b05" />
                    <Typography variant="caption" sx={{ color: '#78716c', fontWeight: 500 }}>
                      Samagri kit delivery available · In-person sankalp
                    </Typography>
                  </Stack>
                </Box>
              </Stack>
            </CardActionArea>
          </Card>

          {/* Option 2: Online Puja (Zoom) */}
          <Card
            sx={{
              borderRadius: '18px',
              border: '2px solid #bfdbfe',
              bgcolor: '#f8fafc',
              transition: 'all 0.25s ease',
              '&:hover': {
                borderColor: '#2563eb',
                transform: 'translateY(-2px)',
                boxShadow: '0 8px 24px rgba(37,99,235,0.18)'
              }
            }}
          >
            <CardActionArea
              onClick={() => handleSelect('online')}
              sx={{ p: 2.5, textAlign: 'left' }}
            >
              <Stack direction="row" spacing={2} alignItems="flex-start">
                <Box
                  sx={{
                    width: 50,
                    height: 50,
                    borderRadius: '14px',
                    bgcolor: '#eff6ff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#2563eb',
                    flexShrink: 0
                  }}
                >
                  <MdVideocam size={30} />
                </Box>

                <Box sx={{ flex: 1 }}>
                  <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 0.5 }}>
                    <Typography variant="subtitle1" fontWeight={700} color="#1c1917">
                      Book an E-Puja (Online)
                    </Typography>
                    <Chip
                      label="Live Video"
                      size="small"
                      sx={{
                        height: 22,
                        fontSize: 11,
                        fontWeight: 700,
                        bgcolor: '#dbeafe',
                        color: '#1d4ed8'
                      }}
                    />
                  </Stack>

                  <Typography variant="body2" color="#57534e" sx={{ mb: 1, lineHeight: 1.4 }}>
                    Live-streamed interactive puja performed online. Pandit Ji chants your sankalp while your family joins virtually from anywhere.
                  </Typography>

                  <Stack direction="row" alignItems="center" spacing={0.75}>
                    <MdCheckCircle size={15} color="#2563eb" />
                    <Typography variant="caption" sx={{ color: '#78716c', fontWeight: 500 }}>
                      No address required · Instant online join link · Remote family participation
                    </Typography>
                  </Stack>
                </Box>
              </Stack>
            </CardActionArea>
          </Card>
        </Stack>
      </DialogContent>
    </Dialog>
  );
}

PujaModeDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  serviceName: PropTypes.string,
  onSelectMode: PropTypes.func.isRequired
};