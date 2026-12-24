'use client';

import { useState } from 'react';
import PropTypes from 'prop-types';

import { Tabs, Tab, Box } from '@mui/material';

import AdminUserProfileCard from './admin-user-profile-card';
import AdminEditUserDialog from './edit-user-dialog';
import UserAddressesTab from './user-addresses-tab';
import VendorProfileDetails from './vendor-profile-details';
import UserBookingHistory from './user-booking-history';
import UserOrderHistory from './user-order-history';
import PoojaServicesTab from './pooja-services-tab';
import VendorSeoContentTab from './vendor-seo-content-tab';

import * as api from 'src/services';
import { useQuery } from '@tanstack/react-query';

UserProfile.propTypes = { id: PropTypes.string.isRequired };

const tabsSx = {
  minHeight: 44,
  '& .MuiTabs-indicator': { display: 'none' },
  '& .MuiTabs-flexContainer': { gap: 0.5 },
  '& .MuiTab-root': {
    position: 'relative',
    minHeight: 44,
    px: 2,
    marginRight: '0 !important',
    textTransform: 'none',
    fontWeight: 600,
    borderRadius: '8px 8px 0 0',
    '&::after': {
      content: '""',
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: 0,
      height: 3,
      borderRadius: '3px 3px 0 0',
      backgroundColor: 'transparent'
    },
    '&.Mui-selected': {
      color: 'primary.main',
      '&::after': { backgroundColor: '#FB8B05' }
    }
  }
};

function TabPanel({ children, value, index }) {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`vendor-tabpanel-${index}`}
      aria-labelledby={`vendor-tab-${index}`}
    >
      <Box sx={{ pt: 3 }}>{children}</Box>
    </div>
  );
}

TabPanel.propTypes = {
  children: PropTypes.node,
  value: PropTypes.number.isRequired,
  index: PropTypes.number.isRequired
};

export default function UserProfile({ id }) {
  const [tabValue, setTabValue] = useState(0);
  const [editOpen, setEditOpen] = useState(false);

  const { data, isPending: isLoading } = useQuery({
    queryKey: ['user-details', id],
    queryFn: () => api.getUserByAdmin(id),
    enabled: !!id,
    retry: false
  });

  const user = data?.user || null;
  const savedAddresses = data?.savedAddresses || [];
  const derivedAddresses = data?.derivedAddresses || [];
  const isVendor = user?.role === 'vendor';

  return (
    <div>
      <AdminUserProfileCard user={user} isLoading={isLoading} onEdit={() => setEditOpen(true)} />
      <AdminEditUserDialog open={editOpen} user={user} onClose={() => setEditOpen(false)} />

      {isVendor ? (
        <Box sx={{ width: '100%', mt: 3 }}>
          <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
            <Tabs
              value={tabValue}
              onChange={(_, newValue) => setTabValue(newValue)}
              aria-label="vendor details tabs"
              variant="scrollable"
              scrollButtons="auto"
              sx={tabsSx}
            >
              <Tab label="Vendor Details" id="vendor-tab-0" aria-controls="vendor-tabpanel-0" />
              <Tab label={`Addresses (${savedAddresses.length + derivedAddresses.length})`} id="vendor-tab-1" aria-controls="vendor-tabpanel-1" />
              <Tab label="Pooja Services" id="vendor-tab-2" aria-controls="vendor-tabpanel-2" />
              <Tab label="Booking History" id="vendor-tab-3" aria-controls="vendor-tabpanel-3" />
              <Tab label="SEO Content" id="vendor-tab-4" aria-controls="vendor-tabpanel-4" />
            </Tabs>
          </Box>

          <TabPanel value={tabValue} index={0}>
            <VendorProfileDetails user={user} isLoading={isLoading} embedded />
          </TabPanel>
          <TabPanel value={tabValue} index={1}>
            <UserAddressesTab
              user={user}
              userId={id}
              savedAddresses={savedAddresses}
              derivedAddresses={derivedAddresses}
              isLoading={isLoading}
              onEditProfile={() => setEditOpen(true)}
            />
          </TabPanel>
          <TabPanel value={tabValue} index={2}>
            <PoojaServicesTab vendorId={id} />
          </TabPanel>
          <TabPanel value={tabValue} index={3}>
            <UserBookingHistory userId={id} isVendorView embedded />
          </TabPanel>
          <TabPanel value={tabValue} index={4}>
            <VendorSeoContentTab user={user} isLoading={isLoading} />
          </TabPanel>
        </Box>
      ) : (
        <Box sx={{ width: '100%', mt: 3 }}>
          <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
            <Tabs
              value={tabValue}
              onChange={(_, newValue) => setTabValue(newValue)}
              aria-label="user details tabs"
              variant="scrollable"
              scrollButtons="auto"
              sx={tabsSx}
            >
              <Tab label="Profile & Addresses" id="user-tab-0" aria-controls="user-tabpanel-0" />
              <Tab label="Booking History" id="user-tab-1" aria-controls="user-tabpanel-1" />
              <Tab label="Order History" id="user-tab-2" aria-controls="user-tabpanel-2" />
            </Tabs>
          </Box>

          <TabPanel value={tabValue} index={0}>
            <UserAddressesTab
              user={user}
              userId={id}
              savedAddresses={savedAddresses}
              derivedAddresses={derivedAddresses}
              isLoading={isLoading}
              onEditProfile={() => setEditOpen(true)}
              showProfile
            />
          </TabPanel>
          <TabPanel value={tabValue} index={1}>
            <UserBookingHistory userId={id} isVendorView={false} embedded />
          </TabPanel>
          <TabPanel value={tabValue} index={2}>
            <UserOrderHistory userId={id} embedded />
          </TabPanel>
        </Box>
      )}
    </div>
  );
}