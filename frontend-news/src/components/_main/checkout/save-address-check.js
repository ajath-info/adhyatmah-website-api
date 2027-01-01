'use client';
import React from 'react';
import PropTypes from 'prop-types';
import { Checkbox, FormControlLabel } from '@mui/material';

export default function SaveAddressCheck({ checked, onChange }) {
  return (
    <FormControlLabel
      control={<Checkbox checked={checked} onChange={(e) => onChange(e.target.checked)} />}
      label="Save this address for future bookings"
      sx={{ mb: 2 }}
    />
  );
}

SaveAddressCheck.propTypes = { checked: PropTypes.bool.isRequired, onChange: PropTypes.func.isRequired };