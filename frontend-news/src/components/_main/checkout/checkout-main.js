'use client';

import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useRouter } from '@bprogress/next';
import { useDispatch, useSelector } from 'react-redux';
import { useMutation, useQuery } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import { sum } from 'lodash';
import { useFormik, Form, FormikProvider, setNestedObjectValues } from 'formik';

// MUI
import { Box, Collapse, Grid, Button, Typography, Card, CardContent, Stack, Divider } from '@mui/material';

// API & Redux
import * as api from 'src/services';
import { resetCart, getCart } from 'src/redux/slices/product';

// Components
import PayPalPaymentMethod from 'src/components/paypal/paypal';
import CheckoutForm from 'src/components/forms/checkout';
import ShipmentCheckoutForm from '@/components/forms/shipment-address';
import PaymentInfo from '@/components/_main/checkout/payment-info';
import PaymentMethodCard from '@/components/_main/checkout/payment-methods';
import CartItemsCard from '@/components/cards/cart-Items';
import SaveAddressCheck from '@/components/_main/checkout/save-address-check';
import { loadAddress, saveAddress } from '@/utils/saved-address';
import CheckoutStepper, { flowSx, orangeBtn } from './checkout-stepper';
import { useCurrencyFormat } from '@/hooks/use-currency-format';

// Hooks & Data
import { useCurrencyConvert } from '@/hooks/use-currency';
import { PayPalScriptProvider } from '@paypal/react-paypal-js';
import countries from 'src/data/countries.json';
import { checkoutSchema } from '@/validations';
import { fbEvent, FB_CURRENCY } from 'src/utils/fbpixel';

const CheckoutMain = ({ isActiveStripe, isActivePaypal, paypalClientId, isActiveRazorpay, razorpayKeyId }) => {
  const router = useRouter();
  const dispatch = useDispatch();
  const cCurrency = useCurrencyConvert();
  const { currency, rate } = useSelector((state) => state.settings);
  const { checkout } = useSelector((state) => state.product);
  const { user: userData } = useSelector((state) => state.user);
  const { cart, total, shipping } = checkout;

  const fCurrency = useCurrencyFormat();
  const [step, setStep] = useState(1); // 1: Address, 2: Review & Pay
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [rememberAddress, setRememberAddress] = useState(true);
  const [checked, setChecked] = useState(false);
  const [couponCode, setCouponCode] = useState(null);
  const [checkoutError, setCheckoutError] = useState(null);
  const [isProcessing, setProcessingTo] = useState(false);
  const [totalWithDiscount, setTotalWithDiscount] = useState(null);
  const [loading, setLoading] = useState(true);
  const [hasPlacedOrder, setHasPlacedOrder] = useState(false);
  const checkoutTracked = useRef(false);

  // Meta Pixel: InitiateCheckout (once, when the checkout page opens with items)
  useEffect(() => {
    if (checkoutTracked.current || hasPlacedOrder || !cart?.length) return;
    checkoutTracked.current = true;
    fbEvent('InitiateCheckout', {
      content_ids: cart.map((i) => i.pid),
      content_type: 'product',
      contents: cart.map((i) => ({ id: i.pid, quantity: i.quantity })),
      num_items: sum(cart.map((i) => i.quantity)),
      value: sum(cart.map((i) => Number(i.subtotal) || 0)),
      currency: FB_CURRENCY
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cart?.length]);

  // Load Razorpay script
  useEffect(() => {
    if (isActiveRazorpay && !window.Razorpay) {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => {
        console.log('Razorpay script loaded');
      };
      script.onerror = () => {
        console.error('Failed to load Razorpay script');
      };
      document.body.appendChild(script);
    }
  }, [isActiveRazorpay]);

  const { mutate, isPending: isLoading } = useMutation({
    mutationKey: ['order'],
    // Send the shipping address only when "Ship to a different address" is ticked
    mutationFn: (data) => api.placeOrder(checked ? data : { ...data, user: { ...data.user, shippingAddress: {} } }),
    onSuccess: (data, variables) => {
      // Remember this billing address for the next order (the order is already placed, so ignore errors)
      const { address, city, state, zip, country } = variables.user;
      api.updateProfile({ address, city, state, zip, country }).catch(() => {});
      // Also remove the ordered items from the account cart, or the cart page brings them back.
      // One at a time: parallel saves of the same user can fail.
      (async () => {
        for (const item of variables.items) {
          await api.syncRemoveCart(item.pid).catch(() => {});
        }
      })();
      setHasPlacedOrder(true); // ✅ Prevent redirect to home

      toast.success('Order placed successfully!');
      router.push(`/order/${data.orderId}`);
      dispatch(resetCart());
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to place order');
    },
    onSettled: () => {
      setProcessingTo(false);
    }
  });

  // Schema Memoization
  const newAddressSchema = useMemo(() => checkoutSchema(checked), [checked]);

  const formik = useFormik({
    initialValues: {
      firstName: userData?.firstName || '',
      lastName: userData?.lastName || '',
      phone: userData?.phone || '',
      email: userData?.email || '',
      address: userData?.address || '',
      city: userData?.city || '',
      state: userData?.state || '',
      country: 'India',
      zip: userData?.zip || '',
      note: '',
      // Always the same shape: if this changed with the checkbox, Formik would reset the whole form
      shippingAddress: {
        firstName: '',
        lastName: '',
        phone: '',
        email: '',
        address: '',
        city: '',
        state: '',
        country: 'India',
        zip: ''
      }
    },
    enableReinitialize: true,
    validationSchema: newAddressSchema,
    onSubmit: async (values) => {
      const items = cart.map((item) => ({ ...item }));
      const totalItems = sum(items.map((i) => i.quantity));

      // Meta Pixel: AddPaymentInfo (form is valid and a payment method is chosen)
      fbEvent('AddPaymentInfo', {
        content_ids: items.map((i) => i.pid),
        content_type: 'product',
        value: sum(items.map((i) => Number(i.subtotal) || 0)),
        currency: FB_CURRENCY
      });

      const data = {
        paymentMethod,
        items,
        user: values,
        totalItems,
        couponCode,
        currency: 'INR',
        conversionRate: 1,
        shipping: Number(shipping) || 0
      };

      if (paymentMethod === 'stripe') {
        await handleStripePayment(data);
      } else if (paymentMethod === 'razorpay') {
        await handleRazorpayPayment();
      } else {
        mutate(data);
      }
    }
  });

  const { errors, values, touched, handleSubmit, getFieldProps, isValid, setFieldValue } = formik;

  // Fill in the address saved on the account. The login data can be old, so read it fresh.
  const { data: profile } = useQuery({
    queryKey: ['checkout-profile'],
    queryFn: api.getProfile,
    gcTime: 0,
    refetchOnWindowFocus: false
  });

  useEffect(() => {
    const saved = profile?.data;
    if (!saved) return;
    ['address', 'city', 'state', 'zip'].forEach((field) => {
      // Never overwrite something the user has already changed
      if (saved[field] && formik.values[field] === formik.initialValues[field]) {
        setFieldValue(field, saved[field]);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile]);

  const handleStripePayment = useCallback(
    async (data) => {
      if (!isActiveStripe) {
        toast.error('Stripe payment is not available');
        return;
      }

      setProcessingTo(true);
      setCheckoutError(null);

      const selected = countries.find((v) => v.label?.toLowerCase() === values.country?.toLowerCase());

      const billingDetails = {
        name: `${values.firstName} ${values.lastName}`,
        email: values.email,
        address: {
          city: values.city,
          line1: values.address,
          state: values.state,
          postal_code: values.zip,
          country: selected?.code?.toLowerCase() || 'us'
        }
      };

      try {
        const { client_secret: clientSecret } = await api.paymentIntents(
          cCurrency(totalWithDiscount || checkout.total),
          'INR'
        );

        // For now, just process the order without Stripe integration
        // This can be implemented later when Stripe Elements are properly set up
        mutate({ ...data, paymentMethod: 'Stripe', couponCode });
      } catch (err) {
        setCheckoutError(err?.response?.data?.message || 'Payment failed');
      } finally {
        setProcessingTo(false);
      }
    },
    [values, totalWithDiscount, checkout.total, currency, couponCode, mutate, cCurrency, isActiveStripe]
  );

  const onSuccessPaypal = useCallback(
    (paymentId) => {
      const items = cart.map((item) => ({ ...item }));
      const totalItems = sum(items.map((i) => i.quantity));

      mutate({
        paymentMethod: 'PayPal',
        items,
        user: values,
        totalItems,
        couponCode,
        shipping: Number(shipping) || 0,
        paymentId,
        currency: 'INR',
        conversionRate: 1
      });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [cart, values, couponCode]
  );

  const handleRazorpayPayment = useCallback(async () => {
    if (!isActiveRazorpay) {
      toast.error('Razorpay payment is not available');
      return;
    }

    setProcessingTo(true);
    setCheckoutError(null);

    try {
      // Create Razorpay order
      const orderResponse = await api.createRazorpayOrder(cCurrency(totalWithDiscount || checkout.total), 'INR');

      if (orderResponse.success) {
        // Initialize Razorpay payment
        const options = {
          key: razorpayKeyId,
          amount: orderResponse.amount,
          currency: 'INR',
          name: 'Adhyatmah',
          description: 'Order Payment',
          order_id: orderResponse.order_id,
          prefill: {
            name: `${values.firstName} ${values.lastName}`,
            email: values.email,
            contact: values.phone || ''
          },
          theme: {
            color: '#1C6BD2'
          },
          handler: function (response) {
            // Payment successful - Place order immediately like Stripe
            const items = cart.map((item) => ({ ...item }));
            const totalItems = sum(items.map((i) => i.quantity));

            const orderData = {
              paymentMethod: 'Razorpay',
              items,
              user: values,
              totalItems,
              couponCode,
              shipping: Number(shipping) || 0,
              paymentId: response.razorpay_payment_id,
              orderId: response.razorpay_order_id,
              signature: response.razorpay_signature,
              currency: 'INR',
              conversionRate: 1,
              amount: cCurrency(totalWithDiscount || checkout.total)
            };

            // Place order directly like Stripe (without additional verification)
            mutate(orderData);
          },
          modal: {
            ondismiss: function () {
              setProcessingTo(false);
              toast.error('Payment cancelled by user');
            }
          }
        };

        const razorpay = new window.Razorpay(options);

        // Handle payment failure
        razorpay.on('payment.failed', function (response) {
          setProcessingTo(false);
          setCheckoutError('Payment failed: ' + (response.error.description || 'Unknown error'));
          toast.error('Payment failed: ' + (response.error.description || 'Unknown error'));
        });

        razorpay.open();
      } else {
        throw new Error(orderResponse.message || 'Failed to create Razorpay order');
      }
    } catch (err) {
      console.error('Razorpay payment error:', err);
      setCheckoutError(err?.response?.data?.message || err.message || 'Payment failed');
      toast.error(err?.response?.data?.message || err.message || 'Payment failed');
      setProcessingTo(false);
    }
  }, [
    values,
    totalWithDiscount,
    checkout.total,
    currency,
    couponCode,
    mutate,
    cCurrency,
    isActiveRazorpay,
    razorpayKeyId,
    cart,
    shipping,
    rate
  ]);
  const digitalProducts = cart.filter((item) => item.deliveryType === 'digital');

  useEffect(() => {
    formik.validateForm();
    if (!hasPlacedOrder && cart.length < 1) {
      router.push('/');
    } else {
      if (digitalProducts.length) {
        setPaymentMethod('stripe');
      }
      setLoading(false);
      dispatch(getCart({ cart, shipping }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasPlacedOrder]);

  // Saved address pehle se bhar do; user ne kuch badal diya ho to nahi chhedte
  useEffect(() => {
    loadAddress(Boolean(userData)).then((saved) => {
      if (!saved?.street) return;
      formik.setValues((v) => {
        if (v.address && v.address !== (userData?.address || '')) return v;
        return {
          ...v,
          address: saved.street,
          city: saved.city || '',
          state: saved.state || '',
          zip: saved.zip || '',
          country: saved.country || 'India'
        };
      });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userData]);

  const goToStep = (next) => {
    if (next === 0) return router.push('/cart');
    setStep(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const continueToReview = async () => {
    const formErrors = await formik.validateForm();
    if (Object.keys(formErrors).length) {
      formik.setTouched(setNestedObjectValues(formErrors, true));
      toast.error('Please fill all required details');
      return;
    }
    if (rememberAddress) {
      const { address, city, state, zip, country } = formik.values;
      saveAddress({ street: address, city, state, zip, country }, Boolean(userData));
    }
    goToStep(2);
  };

  // Address step par Enter dabane se order place na ho
  const onFormSubmit = (e) => {
    if (step === 1) {
      e.preventDefault();
      continueToReview();
      return;
    }
    handleSubmit(e);
  };

  const fullAddress = (a) => [a.address, a.city, a.state, a.zip, a.country].filter(Boolean).join(', ');
  const show = (n) => ({ display: step === n ? undefined : 'none' });

  return (
    <FormikProvider value={formik}>
      <Form autoComplete="off" noValidate onSubmit={onFormSubmit}>
        <Box py={5} sx={flowSx}>
          <Box mb={4}>
            <CheckoutStepper step={step} onStep={goToStep} />
          </Box>

          {/* Step 2: Address */}
          <Grid container spacing={2} sx={show(1)}>
            <Grid size={{ md: 8, xs: 12 }}>
              <CheckoutForm
                getFieldProps={getFieldProps}
                setFieldValue={setFieldValue}
                touched={touched}
                errors={errors}
                handleChangeShipping={(e) => setChecked(e.target.checked)}
                checked={checked}
                phone={values.phone}
              />
              <SaveAddressCheck checked={rememberAddress} onChange={setRememberAddress} />
              <Collapse in={checked}>
                <ShipmentCheckoutForm getFieldProps={getFieldProps} touched={touched} errors={errors} />
              </Collapse>
            </Grid>

            <Grid size={{ md: 4, xs: 12 }}>
              <CartItemsCard cart={cart} loading={loading} />
              <Card>
                <CardContent>
                  <Stack direction="row" justifyContent="space-between" mb={2}>
                    <Typography variant="subtitle1">Total</Typography>
                    <Typography variant="subtitle1">{fCurrency(cCurrency(totalWithDiscount || total))}</Typography>
                  </Stack>
                  <Button type="button" fullWidth size="large" sx={orangeBtn} disabled={loading} onClick={continueToReview}>
                    Continue
                  </Button>
                  <Button type="button" fullWidth color="inherit" sx={{ mt: 1 }} onClick={() => goToStep(0)}>
                    Back to cart
                  </Button>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          {/* Step 3: Review & Pay (mounted rehta hai taaki coupon na hate) */}
          <Grid container spacing={2} sx={show(2)}>
            <Grid size={{ md: 8, xs: 12 }}>
              <Card sx={{ mb: 2 }}>
                <CardContent>
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Typography variant="h4">Delivery details</Typography>
                    <Button type="button" onClick={() => goToStep(1)}>
                      Edit
                    </Button>
                  </Stack>
                  <Typography variant="subtitle2" mt={1}>
                    {values.firstName} {values.lastName} | {values.phone}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {values.email}
                  </Typography>
                  <Typography variant="body2" mt={1}>
                    {checked ? 'Billing: ' : ''}
                    {fullAddress(values)}
                  </Typography>
                  {checked && (
                    <>
                      <Divider sx={{ my: 1 }} />
                      <Typography variant="body2">
                        Ship to: {values.shippingAddress.firstName} {values.shippingAddress.lastName},{' '}
                        {fullAddress(values.shippingAddress)}
                      </Typography>
                    </>
                  )}
                  {values.note && (
                    <Typography variant="body2" color="text.secondary" mt={1}>
                      Note: {values.note}
                    </Typography>
                  )}
                </CardContent>
              </Card>
              <CartItemsCard cart={cart} loading={loading} />
              <PaymentMethodCard
                isActiveStripe={false}
                isActivePaypal={isActivePaypal}
                isActiveRazorpay={isActiveRazorpay}
                loading={loading}
                value={paymentMethod}
                setValue={setPaymentMethod}
                error={checkoutError}
                isAnyDigital={Boolean(digitalProducts.length)}
              />
            </Grid>

            <Grid size={{ md: 4, xs: 12 }}>
              <PaymentInfo loading={loading} setCouponCode={setCouponCode} setTotal={setTotalWithDiscount} />
              <Collapse in={isActivePaypal && paymentMethod === 'paypal' && paypalClientId}>
                {paypalClientId ? (
                  <PayPalScriptProvider
                    options={{
                      'client-id': paypalClientId,
                      currency: 'INR',
                      'disable-funding': 'paylater',
                      vault: true,
                      intent: 'capture'
                    }}
                  >
                    <PayPalPaymentMethod
                      onSuccess={onSuccessPaypal}
                      values={values}
                      total={cCurrency(totalWithDiscount || total)}
                      isValid={isValid}
                      formik={formik}
                      couponCode={couponCode}
                      currency="INR"
                    />
                  </PayPalScriptProvider>
                ) : (
                  <Typography variant="body2" sx={{ color: 'error.main', p: 2 }}>
                    PayPal is not configured. Please contact support or use a different payment method.
                  </Typography>
                )}
              </Collapse>

              <Collapse in={paymentMethod !== 'paypal'}>
                <Button
                  variant="contained"
                  fullWidth
                  size="large"
                  type="submit"
                  sx={orangeBtn}
                  disabled={isLoading || isProcessing || loading}
                >
                  {isLoading || isProcessing ? 'Processing...' : 'Place Order'}
                </Button>
              </Collapse>
            </Grid>
          </Grid>
        </Box>
      </Form>
    </FormikProvider>
  );
};

export default CheckoutMain;