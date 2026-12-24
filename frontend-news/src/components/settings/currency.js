import * as React from 'react';
import { FormControl, Typography, Select, MenuItem, CircularProgress, Skeleton } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { handleChangeCurrency } from '@/redux/slices/settings';

// tanstack query
import { useQuery } from '@tanstack/react-query';
import * as api from '@/services';

export default function CurrencySelect() {
  const dispatch = useDispatch();

  React.useEffect(() => {
    dispatch(handleChangeCurrency({ currency: 'INR', baseCurrency: 'INR', rate: 1 }));
  }, [dispatch]);

  return (
    <FormControl fullWidth size="large" variant="outlined">
      <Typography variant="overline" color="inherit" gutterBottom>
        Currency
      </Typography>
      <Select
        value="INR"
        disabled
        MenuProps={{ PaperProps: { sx: { maxHeight: 300 } } }}
      >
        <MenuItem value="INR">Indian Rupee (INR ₹)</MenuItem>
      </Select>
    </FormControl>
  );
}
