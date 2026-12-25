'use client';
import * as React from 'react';
import { toast } from 'react-hot-toast';
import Image from '@/components/blur-image';

// mui
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import { Grid, Typography, Box, Stack, IconButton, TextField, Button } from '@mui/material';

// images and Icons
import { MdClear } from 'react-icons/md';
// formik
import { Form, FormikProvider, useFormik } from 'formik';
// api
import * as api from 'src/services';
import { useMutation } from '@tanstack/react-query';

const ONE_DAY_IN_MS = 24 * 60 * 60 * 1000; // 24 hours in milliseconds

export default function Subscription() {
  const [open, setOpen] = React.useState(false);
  const [loading, setloading] = React.useState(false);

  // eslint-disable-next-line consistent-return
  const handleClose = () => {
    setOpen(false);
    localStorage.setItem('subscriptionDismissedAt', Date.now().toString());
  };
  // useEffect to open the dialog when the component mounts
  React.useEffect(() => {
    if (localStorage.getItem('newsletterSubscribed') === 'true') {
      return;
    }

    const dismissedAt = localStorage.getItem('subscriptionDismissedAt');
    if (dismissedAt) {
      const timeSinceDismissed = Date.now() - parseInt(dismissedAt, 10);
      if (timeSinceDismissed < ONE_DAY_IN_MS) {
        return;
      }
    }

    const timer = setTimeout(() => {
      setOpen(true);
      return;
    }, 10000); //

    return () => clearTimeout(timer);
  }, []);

  //   api integrate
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
      handleClose();
    },
    onError: (err) => {
      setloading(false);
      const status = err?.response?.status;
      const already = Boolean(err?.response?.data?.alreadySubscribed) || status === 409;
      if (already) {
        localStorage.setItem('newsletterSubscribed', 'true');
        toast.success(err?.response?.data?.message || 'You are already subscribed to our newsletter!');
        formik.resetForm();
        handleClose();
        return;
      }
      toast.error(err?.response?.data?.message || 'Something went wrong!');
    }
  });
  const { handleSubmit, getFieldProps } = formik;

  return (
    <React.Fragment>
      <Dialog
        open={open}
        fullWidth
        maxWidth="md"
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
        onClose={handleClose}
      >
        <Grid container justifyContent="center" alignItems="center" spacing={2}>
          <Grid size={{ md: 6, xs: 12 }}>
            <Box
              sx={{
                position: 'relative',
                height: 500,
                width: '100%',
                display: { xs: 'none', md: 'flex' },
                alignItems: 'center',
                justifyContent: 'center',
                background: 'linear-gradient(135deg, #FB8B05 0%, #C96A00 100%)',
              }}
            >
              <Image
                priority
                src="https://res.cloudinary.com/dmtkuwoaf/image/upload/v1775472088/rglg6v0z7ynblkxrdtel.png"
                alt="Adhyatmah"
                width={220}
                height={220}
                style={{ objectFit: 'contain', filter: 'brightness(0) invert(1)' }}
              />
            </Box>
          </Grid>
          <Grid size={{ md: 6, xs: 12 }}>
            <DialogContent>
              <Box sx={{ position: 'absolute', top: 5, right: 5 }}>
                <IconButton onClick={handleClose} aria-label="Close signup popup">
                  <MdClear size={20} />
                </IconButton>
              </Box>
              <Stack spacing={2} textAlign="center" mb={4}>
                <Typography id="alert-dialog-title" variant="h4">Sign up to adhyatmah</Typography>
                <DialogContentText id="alert-dialog-description">
                  Enter your email address to subscribe our notification of our new post & features by email.
                </DialogContentText>
              </Stack>
              <FormikProvider value={formik}>
                <Form noValidate autoComplete="off" onSubmit={handleSubmit}>
                  <Stack spacing={2}>
                    <TextField
                      size="large"
                      placeholder="Enter your Email"
                      inputProps={{ 'aria-label': 'Email address' }}
                      {...getFieldProps('email')}
                    />

                    <Button
                      variant="contained"
                      size="large"
                      color="primary"
                      type="submit"
                      loading={loading}
                      sx={{ marginTop: 8, paddingX: 4 }}
                    >
                      Subscribe
                    </Button>
                    <Button variant="text" size="large" color="inherit" onClick={handleClose}>
                      No Thanks
                    </Button>
                  </Stack>
                </Form>
              </FormikProvider>
            </DialogContent>
          </Grid>
        </Grid>
      </Dialog>
    </React.Fragment>
  );
}