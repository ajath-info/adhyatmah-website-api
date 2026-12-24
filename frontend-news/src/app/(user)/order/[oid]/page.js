import React from 'react';

// next
import { notFound } from 'next/navigation';

// mui
import { Container, Typography, Box, Grid, Stack } from '@mui/material';

import { FaCheck } from 'react-icons/fa';

// components
import OrderDetails from '@/components/_main/orders/order-details';
import TableCard from '@/components/table/order-table';
import PurchaseTracker from '@/components/_main/orders/order-details/purchase-tracker';
import { NOINDEX, isBadSlug } from 'src/utils/seo';

// Meta information
export const metadata = {
  title: 'Order Confirmation | Adhyatmah',
  description:
    'Congratulations! Your order has been successfully placed on adhyatmah. Thank you for choosing us for your shopping needs. Expect fast processing and delivery. Stay tuned for updates on your order status. Shop more with adhyatmah!',
  applicationName: 'adhyatmah',
  authors: 'adhyatmah',
  keywords:
    'order confirmation, adhyatmah, order placed, successful order, order processing, order delivery, order status, order updates, fast delivery, shopping confirmation, shopping success, shopping updates, online shopping',
  // A per-customer confirmation screen must never be indexed. It was previously
  // indexable, which is one of the ways thin, duplicate URLs entered the index.
  ...NOINDEX
};

export default async function OrderMain(props) {
  const params = await props.params;
  const { oid } = params;

  // `notFound` was referenced here but never imported — any falsy response threw
  // a ReferenceError and surfaced as a 500 instead of a 404.
  let response = null;
  if (!isBadSlug(oid)) {
    try {
      response = await fetch(process.env.NEXT_PUBLIC_API_URL + '/api/orders/' + oid).then((res) =>
        res.ok ? res.json() : null
      );
    } catch (err) {
      console.warn('order page: failed to fetch order', err);
      response = null;
    }
  }

  if (!response) {
    notFound();
  }

  const data = response;
  return (
    <Box>
      <PurchaseTracker order={data.data} />
      <Container maxWidth="xl">
        {/* Success card with a marigold garland (toran) along the top */}
        <Box
          sx={{
            maxWidth: 720,
            mx: 'auto',
            mt: { xs: 3, md: 5 },
            mb: 4,
            overflow: 'hidden',
            textAlign: 'center',
            bgcolor: 'background.paper',
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: '16px'
          }}
        >
          <Box
            aria-hidden
            sx={{
              height: 28,
              backgroundImage:
                'radial-gradient(circle at 14px 8px, #FB8C00 9px, transparent 10px), radial-gradient(circle at 42px 14px, #C62828 7px, transparent 8px)',
              backgroundSize: '56px 28px',
              backgroundRepeat: 'repeat-x',
              backgroundPosition: 'center top'
            }}
          />
          <Stack alignItems="center" spacing={1.5} px={{ xs: 2, sm: 5 }} pt={2} pb={4}>
            <Stack
              alignItems="center"
              justifyContent="center"
              sx={{
                width: 72,
                height: 72,
                borderRadius: '50%',
                bgcolor: 'success.main',
                color: '#fff',
                outline: '8px solid rgba(46, 125, 50, 0.14)'
              }}
            >
              <FaCheck size={32} />
            </Stack>
            <Typography variant="h3" component="h1" sx={{ pt: 1 }}>
              Your order is placed
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 460 }}>
              Thank you for shopping with Adhyatmah. We will keep you updated about your order.
            </Typography>
            <Box
              sx={{
                mt: 1,
                px: 4,
                py: 1.25,
                border: '2px dashed',
                borderColor: 'primary.main',
                borderRadius: '10px'
              }}
            >
              <Typography variant="body2" color="text.secondary">
                Order number
              </Typography>
              <Typography variant="h4" component="p" color="primary.main" sx={{ letterSpacing: 2, userSelect: 'all' }}>
                {data.data?.orderNo}
              </Typography>
            </Box>
          </Stack>
        </Box>

        <Grid container direction={{ xs: 'row', md: 'row-reverse' }} spacing={2}>
          <Grid size={{ md: 4, xs: 12 }}>
            <OrderDetails data={data.data} isLoading={false} currency={data.data.currency} />
          </Grid>
          <Grid size={{ md: 8, xs: 12 }}>
            <TableCard data={data?.data} isLoading={false} />
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
}