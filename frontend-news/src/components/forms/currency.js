'use client';
import React, { useEffect } from 'react';
import PropTypes from 'prop-types';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';

// mui

import {
  Button,
  Stack,
  TextField,
  Typography,
  Box,
  Select,
  FormControl,
  FormHelperText,
  Grid,
  Skeleton,
  RadioGroup,
  Radio,
  FormControlLabel,
  Collapse,
  Tooltip,
  IconButton,
  InputAdornment
} from '@mui/material';
// api
import * as api from 'src/services';
// formik
import { Form, FormikProvider, useFormik } from 'formik';
import { IoInformationCircle } from 'react-icons/io5';
import { currencySchema } from '@/validations';

const currencies = [
  { name: 'Indian Rupee', code: 'INR', country: 'India' }
];

const STATUS_OPTIONS = ['active', 'inactive'];

export default function BrandsForm({ data: currentCurrency, isLoading: currencyLoading, handleClose, handleCancel }) {
  const [value, setValue] = React.useState('default');
  const isCustom = value === 'custom';

  const handleChange = (event) => {
    setValue(event.target.value);
  };
  const mutationFn = currentCurrency ? api.updateCurrencyByAdmin : api.addCurrencyByAdmin;

  const { mutate, isPending: isLoading } = useMutation({
    mutationFn,
    retry: false,
    onSuccess: (data) => {
      toast.success(data.message);
      handleClose();
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || 'Something went wrong!');
    }
  });

  const formik = useFormik({
    initialValues: {
      currency: 'INR',
      rate: 1,
      base: true,
      status: 'active'
    },
    enableReinitialize: true,
    validationSchema: currencySchema,
    onSubmit: async () => {
      try {
        mutate({
          name: 'Indian Rupee',
          code: 'INR',
          country: 'India',
          base: true,
          rate: 1,
          status: 'active',
          ...(currentCurrency && { _id: currentCurrency._id })
        });
      } catch (error) {
        console.error(error);
      }
    }
  });
  const { errors, values, touched, handleSubmit, getFieldProps, setFieldValue } = formik;
  useEffect(() => {
    if (currentCurrency) {
      setValue(Boolean(currentCurrency.rate) ? 'custom' : 'default');
    }
  }, [currentCurrency]);

  return (
    <Box position="relative">
      <FormikProvider value={formik}>
        <Form noValidate autoComplete="off" onSubmit={handleSubmit}>
          <Grid container spacing={2}>
            <Grid size={{ md: 12, xs: 12 }}>
              <Stack spacing={3}>
                <FormControl fullWidth sx={{ select: { textTransform: 'capitalize' } }}>
                  <Stack gap={1}>
                    {currencyLoading ? (
                      <Skeleton variant="text" width={70} />
                    ) : (
                      <Typography variant="overline" htmlFor="currency" color="text.primary" component={'label'}>
                        Currency
                      </Typography>
                    )}

                    {currencyLoading ? (
                      <Skeleton variant="rounded" width="100%" height={56} />
                    ) : (
                      <Select
                        id="currency"
                        native
                        {...getFieldProps('currency')}
                        error={Boolean(touched.currency && errors.currency)}
                      >
                        <option value="" style={{ display: 'none' }} />
                        {currencies.map((currency) => (
                          <option key={currency.code} value={currency.code} style={{ textTransform: 'capitalize' }}>
                            {currency.name} ({currency.code})
                          </option>
                        ))}
                      </Select>
                    )}
                    {touched.currency && errors.currency && (
                      <FormHelperText error sx={{ px: 2, mx: 0 }}>
                        {touched.currency && errors.currency}
                      </FormHelperText>
                    )}
                  </Stack>
                </FormControl>
                <FormControl>
                  <Typography htmlFor="base-type">
                    {currencyLoading ? (
                      <Skeleton variant="text" width={200} />
                    ) : (
                      <>
                        <Typography variant="overline" color="text.primary" component={'label'}>
                          Base Currency
                        </Typography>

                        <Tooltip arrow title={'Base currency is defualt currency'} placement="right">
                          <IconButton size="small" color="inherit" aria-label="info">
                            <IoInformationCircle />
                          </IconButton>
                        </Tooltip>
                      </>
                    )}
                  </Typography>
                  {currencyLoading ? (
                    <Stack direction="row" gap={1}>
                      <Stack direction="row" gap={1} alignItems="center">
                        <Skeleton variant="circular" height={42} width={42} />
                        <Skeleton variant="text" height={22} width={140} />
                      </Stack>
                      <Stack direction="row" gap={1} alignItems="center">
                        <Skeleton variant="circular" height={42} width={42} />
                        <Skeleton variant="text" height={22} width={140} />
                      </Stack>
                    </Stack>
                  ) : (
                    <RadioGroup
                      row
                      id="base-type"
                      value={values.base ? 'yes' : 'no'}
                      onChange={(e) => setFieldValue('base', Boolean(e.target.value === 'yes'))}
                    >
                      <FormControlLabel disabled={currentCurrency?.base} value="yes" control={<Radio />} label="Yes" />
                      <FormControlLabel disabled={currentCurrency?.base} value="no" control={<Radio />} label="No" />
                    </RadioGroup>
                  )}
                </FormControl>
                <Collapse in={!values.base}>
                  <div>
                    <FormControl>
                      <Typography component={'label'}>
                        {currencyLoading ? (
                          <Skeleton variant="text" width={200} />
                        ) : (
                          <Typography variant="overline" htmlFor="rate-type" color="text.primary">
                            Rate Type
                          </Typography>
                        )}
                      </Typography>

                      {currencyLoading ? (
                        <Stack direction="row" gap={1}>
                          <Stack direction="row" gap={1} alignItems="center">
                            <Skeleton variant="circular" height={42} width={42} />
                            <Skeleton variant="text" height={22} width={140} />
                          </Stack>
                          <Stack direction="row" gap={1} alignItems="center">
                            <Skeleton variant="circular" height={42} width={42} />
                            <Skeleton variant="text" height={22} width={140} />
                          </Stack>
                        </Stack>
                      ) : (
                        <RadioGroup row id="rate-type" value={value} onChange={handleChange}>
                          <FormControlLabel value="default" control={<Radio />} label="Default" />
                          <FormControlLabel value="custom" control={<Radio />} label="Custom" />
                        </RadioGroup>
                      )}
                    </FormControl>

                    <Collapse in={isCustom}>
                      <Stack gap={1}>
                        {currencyLoading ? (
                          <Skeleton variant="text" width={140} />
                        ) : (
                          <Typography variant="overline" component={'label'} htmlFor="currency-rate">
                            Currency rate
                          </Typography>
                        )}
                        {currencyLoading ? (
                          <Skeleton variant="rounded" width="100%" height={56} />
                        ) : (
                          <TextField
                            id="currency-rate"
                            fullWidth
                            type="number"
                            {...getFieldProps('rate')}
                            error={Boolean(touched.rate && errors.rate)}
                            helperText={touched.rate && errors.rate}
                            InputProps={{
                              endAdornment: <InputAdornment position="start">{values?.currency}</InputAdornment>
                            }}
                          />
                        )}
                      </Stack>
                    </Collapse>
                  </div>
                </Collapse>

                <FormControl fullWidth sx={{ select: { textTransform: 'capitalize' } }}>
                  <Stack gap={1}>
                    {currencyLoading ? (
                      <Skeleton variant="text" width={70} />
                    ) : (
                      <Typography variant="overline" component={'label'} htmlFor="brand-status">
                        Status
                      </Typography>
                    )}
                    {currencyLoading ? (
                      <Skeleton variant="rounded" width="100%" height={56} />
                    ) : (
                      <Select
                        id="brand-status"
                        native
                        {...getFieldProps('status')}
                        error={Boolean(touched.status && errors.status)}
                      >
                        <option value="" style={{ display: 'none' }} />
                        {STATUS_OPTIONS.map((status) => (
                          <option key={status} value={status} style={{ textTransform: 'capitalize' }}>
                            {status}
                          </option>
                        ))}
                      </Select>
                    )}
                  </Stack>
                  {touched.status && errors.status && (
                    <FormHelperText error sx={{ px: 2, mx: 0 }}>
                      {touched.status && errors.status}
                    </FormHelperText>
                  )}
                </FormControl>
              </Stack>
            </Grid>
            <Box sx={{ ml: 'auto' }}>
              <Stack direction={'row'} gap={2}>
                {currencyLoading ? (
                  <Skeleton variant="rounded" width="151px" height={56} sx={{ mt: 3 }} />
                ) : (
                  <Button variant="outlined" size="large" onClick={handleCancel}>
                    Cancel
                  </Button>
                )}
                {currencyLoading ? (
                  <Skeleton variant="rounded" width="151px" height={56} sx={{ mt: 3 }} />
                ) : (
                  <Button type="submit" variant="contained" size="large" loading={isLoading}>
                    {currentCurrency ? 'Update Currency' : 'Create Curreny'}
                  </Button>
                )}
              </Stack>
            </Box>
          </Grid>
        </Form>
      </FormikProvider>
    </Box>
  );
}
BrandsForm.propTypes = { data: PropTypes.object, isLoading: PropTypes.bool };
