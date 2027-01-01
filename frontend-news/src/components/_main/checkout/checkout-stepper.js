'use client';
import React from 'react';
import PropTypes from 'prop-types';
import { Box, Stack, Typography } from '@mui/material';
import { MdCheckCircle, MdEvent, MdLocationOn, MdLock, MdShoppingCart } from 'react-icons/md';

const ORANGE = '#fb8b05';
const BORDER = '#f5dcc0';
const STEPS = [
  { label: 'Cart', Icon: MdShoppingCart },
  { label: 'Address', Icon: MdLocationOn },
  { label: 'Review & Pay', Icon: MdLock }
];

// Combo booking jaisa look, cart aur checkout dono pages par
export const flowSx = {
  '& .MuiCard-root': {
    borderRadius: '20px',
    border: `1px solid ${BORDER}`,
    boxShadow: '0 8px 30px rgba(251,139,5,0.07)',
    backgroundColor: (theme) => (theme.palette.mode === 'light' ? 'rgb(255, 247, 237)' : theme.palette.background.paper)
  }
};

export const orangeBtn = {
  borderRadius: '50px',
  textTransform: 'none',
  fontWeight: 700,
  py: 1.2,
  color: '#fff',
  background: 'linear-gradient(135deg, #ffa43a, #fb8b05)',
  '&:hover': { background: 'linear-gradient(135deg, #fb8b05, #e07b00)' },
  '&.Mui-disabled': { color: '#fff', opacity: 0.5 }
};

export default function CheckoutStepper({ step, onStep, labels }) {
  const steps = labels
    ? STEPS.map((s, i) => ({ label: labels[i], Icon: i === 0 ? MdEvent : s.Icon }))
    : STEPS;
  return (
    <Stack direction="row" alignItems="flex-start" justifyContent="center">
      {steps.map(({ label, Icon }, i) => {
        const done = i < step;
        const active = i <= step;
        return (
          <React.Fragment key={label}>
            <Stack
              alignItems="center"
              spacing={0.8}
              onClick={() => done && onStep?.(i)}
              sx={{ minWidth: { xs: 72, sm: 110 }, cursor: done ? 'pointer' : 'default' }}
            >
              <Stack
                alignItems="center"
                justifyContent="center"
                sx={{
                  width: 42,
                  height: 42,
                  borderRadius: '50%',
                  border: `2px solid ${ORANGE}`,
                  bgcolor: active ? ORANGE : 'background.paper',
                  color: active ? '#fff' : ORANGE
                }}
              >
                {done ? <MdCheckCircle size={22} /> : <Icon size={18} />}
              </Stack>
              <Typography variant="caption" fontWeight={i === step ? 700 : 500} textAlign="center">
                {label}
              </Typography>
            </Stack>
            {i < steps.length - 1 && (
              <Box sx={{ flex: 1, maxWidth: 120, height: 3, mt: '20px', borderRadius: 2, bgcolor: done ? ORANGE : BORDER }} />
            )}
          </React.Fragment>
        );
      })}
    </Stack>
  );
}

CheckoutStepper.propTypes = { step: PropTypes.number.isRequired, onStep: PropTypes.func, labels: PropTypes.arrayOf(PropTypes.string) };