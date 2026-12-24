'use client';
import React from 'react';
import { toast } from 'react-hot-toast';

// mui
import { FormControl, Button, Stack, TextField } from '@mui/material';

// formik
import { Form, FormikProvider, useFormik } from 'formik';

// api
import * as api from 'src/services';
import { useMutation } from '@tanstack/react-query';

export default function NewsLetter() {
  const [loading, setloading] = React.useState(false);

  const formik = useFormik({
    initialValues: { email: '' },
    onSubmit: async (values) => {
      const email = values.email.trim().toLowerCase();
      if (
        email.match(
          /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|.(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
        )
      ) {
        setloading(true);
        mutate({ email });
      } else {
        toast.error('Please enter a valid email address.');
      }
    }
  });

  const { mutate } = useMutation({
    mutationFn: api.sendNewsletter,
    onSuccess: (data) => {
      toast.success(data.message || 'Subscribed successfully!');
      localStorage.setItem('newsletterSubscribed', 'true');
      setloading(false);
      formik.resetForm();
    },
    onError: (err) => {
      setloading(false);
      const status = err?.response?.status;
      const already = Boolean(err?.response?.data?.alreadySubscribed) || status === 409;
      if (already) {
        localStorage.setItem('newsletterSubscribed', 'true');
        toast.success(err?.response?.data?.message || 'You are already subscribed to our newsletter!');
        formik.resetForm();
        return;
      }
      toast.error(err?.response?.data?.message || 'Something went wrong!');
    }
  });

  const { handleSubmit, getFieldProps } = formik;

  return (
    <FormikProvider value={formik}>
      <Form noValidate autoComplete="off" onSubmit={handleSubmit}>
        <Stack sx={{}} direction="row" alignItems="center" spacing={2}>
          <FormControl fullWidth variant="outlined">
            <TextField
              size="large"
              placeholder="Enter your Email"
              {...getFieldProps('email')}
              sx={{ '& .MuiInputBase-root': { bgcolor: (theme) => theme.palette.background.paper } }}
            />
          </FormControl>
          <Button
            variant="contained"
            size="large"
            color="primary"
            type="submit"
            loading={loading}
            sx={{ marginTop: 8, paddingX: 4, minHeight: 56 }}
          >
            Subscribe
          </Button>
        </Stack>
      </Form>
    </FormikProvider>
  );
}
