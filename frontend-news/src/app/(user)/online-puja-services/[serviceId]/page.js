'use client';
import { Suspense } from 'react';
import React, { useMemo } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { Box, Container, Grid, Stack, Typography } from '@mui/material';

import HeaderBreadcrumbs from '@/components/header-breadcrumbs';
import VendorCardLarge from 'src/components/cards/vendor/vendor-card-large';
import PujaModeSwitch from '@/components/common/puja-mode-switch';
import * as api from 'src/services';
import { useInitialData } from 'src/components/seo/initial-data-context';

function OnlinePoojaServicePanditsPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const initialData = useInitialData();
  const serviceId = params.serviceId;
  const serviceName = searchParams.get('name') || initialData?.serviceName || '';
  // Set only when the user picked an option in the puja variants popup.
  const variantKey = searchParams.get('variant') || '';
  const variantLabel = searchParams.get('vname') || '';

  const { data, isPending: isLoading } = useQuery({
    queryKey: ['get-vendors', 'online'],
    queryFn: () => api.getAllPandit('online')
  });

  const vendors = data?.payload?.vendors || [];

  const filteredVendors = useMemo(() => {
    const normalizedQueryName = serviceName.trim().toLowerCase();

    return vendors.filter((vendor) =>
      (vendor?.services || []).some((svc) => {
        const svcId = String(svc?.id || svc?._id || '');
        const matchesId = svcId && svcId === String(serviceId);

        const svcName = String(svc?.poojaType || svc?.name || '').toLowerCase();
        const matchesName = normalizedQueryName && svcName.includes(normalizedQueryName);

        return matchesId || matchesName;
      })
    );
  }, [vendors, serviceId, serviceName]);

  const resolveMatchedService = (vendor) => {
    const normalizedQueryName = serviceName.trim().toLowerCase();
    return (vendor?.services || []).find((svc) => {
      const svcId = String(svc?.id || svc?._id || '');
      const matchesId = svcId && svcId === String(serviceId);

      const svcName = String(svc?.poojaType || svc?.name || '').toLowerCase();
      const matchesName = normalizedQueryName && svcName.includes(normalizedQueryName);

      return matchesId || matchesName;
    });
  };

  return (
    <Container maxWidth="xl">
      <Stack sx={{ gap: 3 }}>
        <HeaderBreadcrumbs
          heading={
            variantLabel
              ? `${variantLabel} — Online Puja Pandits`
              : serviceName
                ? `${serviceName} — Online Puja Pandits`
                : 'Online Puja Pandits'
          }
          links={[
            { name: 'Home', href: '/' },
            { name: 'Online Puja Services', href: '/online-puja-services' },
            { name: variantLabel || serviceName || 'Service' }
          ]}
        />

        {/* 99pandit style Switch */}
        <PujaModeSwitch
          activeMode="online"
          serviceId={serviceId}
          searchParamsString={searchParams.toString()}
          sx={{ my: 1 }}
        />

        <Box>
          <Grid container spacing={2} justifyContent="start" alignItems="center" mb={3}>
            {(isLoading ? Array.from(new Array(12)) : filteredVendors).map((vendor, index) => {
              const matchedService = !isLoading && vendor ? resolveMatchedService(vendor) : null;
              const vendorServiceId = matchedService?.id || matchedService?._id;
              // `mode=online` marks this booking as an online Zoom puja booking.
              const bookingHref =
                !isLoading && vendor
                  ? (vendorServiceId
                    ? `/vendors/${vendor.id}/services/${vendorServiceId}?from=service&mode=online${variantKey ? `&variant=${encodeURIComponent(variantKey)}` : ''
                    }`
                    : `/vendors/${vendor.id}`)
                  : undefined;

              return (
                <React.Fragment key={vendor?.id || index}>
                  <Grid size={{ lg: 3, md: 6, sm: 6, xs: 12 }}>
                    <VendorCardLarge
                      vendor={vendor}
                      isLoading={isLoading}
                      singleActionButton
                      singleActionLabel="Book Online Puja"
                      singleActionHref={bookingHref}
                    />
                  </Grid>
                </React.Fragment>
              );
            })}
          </Grid>

          {!isLoading && !Boolean(filteredVendors.length) && (
            <Typography variant="h3" color="error.main" mb={3} textAlign="center">
              No Pandits found for this online pooja service
            </Typography>
          )}
        </Box>
      </Stack>
    </Container>
  );
}

export default function Page() {
  return (
    <Suspense>
      <OnlinePoojaServicePanditsPage />
    </Suspense>
  );
}