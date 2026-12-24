'use client';

import React, { useState } from 'react';
import PropTypes from 'prop-types';
import toast from 'react-hot-toast';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Checkbox,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControlLabel,
  Grid,
  IconButton,
  Skeleton,
  Stack,
  TextField,
  Tooltip,
  Typography,
  alpha
} from '@mui/material';
import { FiBookmark, FiEdit2, FiHome, FiMapPin, FiPlus, FiTrash2, FiUser, FiX } from 'react-icons/fi';
import { fDate } from '@/utils/format-time';
import * as api from 'src/services';

const EMPTY_ADDR = {
  firstName: '',
  lastName: '',
  phone: '',
  address1: '',
  address2: '',
  city: '',
  province: '',
  country: 'India',
  zip: '',
  isDefault: false
};

function ProfileField({ label, value }) {
  return (
    <Grid size={{ xs: 12, sm: 6, md: 4 }}>
      <Typography variant="overline" color="text.secondary" sx={{ fontSize: 10.5, letterSpacing: '0.06em' }}>
        {label}
      </Typography>
      <Typography variant="body2" fontWeight={600} sx={{ mt: 0.25, wordBreak: 'break-word' }}>
        {value === null || value === undefined || value === '' ? '—' : String(value)}
      </Typography>
    </Grid>
  );
}

ProfileField.propTypes = {
  label: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number])
};

function AddressDialog({ open, userId, user, editing, initialValues, onClose }) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState(EMPTY_ADDR);
  const [errors, setErrors] = useState({});

  React.useEffect(() => {
    if (!open) return;
    if (editing) {
      setForm({
        firstName: editing.firstName || '',
        lastName: editing.lastName || '',
        phone: editing.phone || '',
        address1: editing.address1 || '',
        address2: editing.address2 || '',
        city: editing.city || '',
        province: editing.province || '',
        country: editing.country || 'India',
        zip: editing.zip || '',
        isDefault: Boolean(editing.isDefault)
      });
    } else if (initialValues) {
      setForm({ ...EMPTY_ADDR, ...initialValues });
    } else {
      setForm({
        ...EMPTY_ADDR,
        firstName: user?.firstName || '',
        lastName: user?.lastName || '',
        phone: user?.phone || ''
      });
    }
    setErrors({});
  }, [open, editing, initialValues, user]);

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['user-details', userId] });
  };

  const addMutation = useMutation({
    mutationFn: api.addUserAddressByAdmin,
    onSuccess: (res) => {
      toast.success(res?.message || 'Address added.');
      invalidate();
      onClose();
    },
    onError: (err) => toast.error(err?.response?.data?.message || 'Failed to add address.')
  });

  const updateMutation = useMutation({
    mutationFn: api.updateUserAddressByAdmin,
    onSuccess: (res) => {
      toast.success(res?.message || 'Address updated.');
      invalidate();
      onClose();
    },
    onError: (err) => toast.error(err?.response?.data?.message || 'Failed to update address.')
  });

  const isPending = addMutation.isPending || updateMutation.isPending;

  const setField = (key) => (e) => {
    const val = key === 'isDefault' ? e.target.checked : e.target.value;
    setForm((prev) => ({ ...prev, [key]: val }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: '' }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = {};
    ['firstName', 'lastName', 'address1', 'city', 'province', 'country', 'zip'].forEach((k) => {
      if (!String(form[k] || '').trim()) errs[k] = 'Required';
    });
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }

    if (editing?._id) {
      updateMutation.mutate({ userId, addressId: editing._id, ...form });
    } else {
      addMutation.mutate({ userId, ...form });
    }
  };

  return (
    <Dialog open={open} onClose={isPending ? undefined : onClose} fullWidth maxWidth="sm" slotProps={{ paper: { sx: { borderRadius: 3 } } }}>
      <form onSubmit={handleSubmit} noValidate>
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', py: 2, px: 3, borderBottom: '1px solid', borderColor: 'divider' }}>
          <Typography variant="h6" fontWeight={700}>
            {editing?._id ? 'Edit Saved Address' : 'Add Saved Address'}
          </Typography>
          <IconButton onClick={onClose} disabled={isPending} size="small">
            <FiX />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ p: 3 }}>
          <Grid container spacing={2} sx={{ mt: 0 }}>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField fullWidth size="small" required label="First Name" value={form.firstName} onChange={setField('firstName')} error={Boolean(errors.firstName)} helperText={errors.firstName} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField fullWidth size="small" required label="Last Name" value={form.lastName} onChange={setField('lastName')} error={Boolean(errors.lastName)} helperText={errors.lastName} />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField fullWidth size="small" label="Phone" value={form.phone} onChange={setField('phone')} />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField fullWidth size="small" required label="Address Line 1" value={form.address1} onChange={setField('address1')} error={Boolean(errors.address1)} helperText={errors.address1} />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField fullWidth size="small" label="Address Line 2 / Landmark" value={form.address2} onChange={setField('address2')} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField fullWidth size="small" required label="City" value={form.city} onChange={setField('city')} error={Boolean(errors.city)} helperText={errors.city} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField fullWidth size="small" required label="State / Province" value={form.province} onChange={setField('province')} error={Boolean(errors.province)} helperText={errors.province} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField fullWidth size="small" required label="Pincode / ZIP" value={form.zip} onChange={setField('zip')} error={Boolean(errors.zip)} helperText={errors.zip} />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <TextField fullWidth size="small" required label="Country" value={form.country} onChange={setField('country')} error={Boolean(errors.country)} helperText={errors.country} />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <FormControlLabel
                control={<Checkbox checked={form.isDefault} onChange={setField('isDefault')} color="warning" />}
                label="Set as default address"
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2, borderTop: '1px solid', borderColor: 'divider' }}>
          <Button onClick={onClose} disabled={isPending} color="inherit" sx={{ borderRadius: 2, textTransform: 'none' }}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={isPending}
            startIcon={isPending ? <CircularProgress size={16} color="inherit" /> : null}
            sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 700, bgcolor: '#FB8B05', '&:hover': { bgcolor: '#e07b00' } }}
          >
            {isPending ? 'Saving...' : 'Save Address'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}

AddressDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  userId: PropTypes.string.isRequired,
  user: PropTypes.object,
  editing: PropTypes.object,
  initialValues: PropTypes.object,
  onClose: PropTypes.func.isRequired
};

export default function UserAddressesTab({
  user,
  userId,
  savedAddresses = [],
  derivedAddresses = [],
  isLoading,
  onEditProfile,
  showProfile = false
}) {
  const queryClient = useQueryClient();
  const [addrDialogOpen, setAddrDialogOpen] = useState(false);
  const [editingAddr, setEditingAddr] = useState(null);
  const [prefillAddr, setPrefillAddr] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const deleteMutation = useMutation({
    mutationFn: api.deleteUserAddressByAdmin,
    onSuccess: (res) => {
      toast.success(res?.message || 'Address deleted.');
      queryClient.invalidateQueries({ queryKey: ['user-details', userId] });
      setDeleteTarget(null);
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || 'Failed to delete address.');
      setDeleteTarget(null);
    }
  });

  const hasPrimaryAddress = Boolean(user?.address || user?.city || user?.state || user?.zip);

  const formatAddressLines = (street, line2, city, state, zip, country) => {
    const line1 = [street, line2].filter(Boolean).join(', ');
    const line3 = [[city, state].filter(Boolean).join(', '), zip].filter(Boolean).join(' - ');
    return [line1, line3, country].filter(Boolean);
  };

  const openAdd = () => {
    setEditingAddr(null);
    setPrefillAddr(null);
    setAddrDialogOpen(true);
  };

  const openEdit = (addr) => {
    setPrefillAddr(null);
    setEditingAddr(addr);
    setAddrDialogOpen(true);
  };

  const promoteDerived = (addr) => {
    setEditingAddr(null);
    setPrefillAddr({
      firstName: addr.firstName || user?.firstName || '',
      lastName: addr.lastName || user?.lastName || '',
      phone: addr.phone || user?.phone || '',
      address1: addr.street || '',
      address2: addr.landmark || addr.address2 || '',
      city: addr.city || '',
      province: addr.state || '',
      country: addr.country || 'India',
      zip: addr.zip || '',
      isDefault: savedAddresses.length === 0
    });
    setAddrDialogOpen(true);
  };

  if (isLoading) {
    return (
      <Stack spacing={2.5}>
        <Skeleton variant="rounded" height={180} sx={{ borderRadius: 2.5 }} />
        <Skeleton variant="rounded" height={220} sx={{ borderRadius: 2.5 }} />
      </Stack>
    );
  }

  return (
    <Stack spacing={3}>
      {/* User Profile Details (optional for regular users) */}
      {showProfile && (
        <Card variant="outlined" sx={{ borderRadius: 2.5 }}>
          <CardHeader
            avatar={
              <Box sx={{ width: 34, height: 34, borderRadius: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: alpha('#FB8B05', 0.14), color: '#FB8B05' }}>
                <FiUser size={16} />
              </Box>
            }
            title={<Typography variant="subtitle1" fontWeight={700}>Profile Details</Typography>}
            subheader="Personal and account information"
            action={
              onEditProfile && (
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<FiEdit2 size={14} />}
                  onClick={onEditProfile}
                  sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 600 }}
                >
                  Edit Profile
                </Button>
              )
            }
          />
          <Divider />
          <CardContent>
            <Grid container spacing={2.5}>
              <ProfileField label="Full Name" value={[user?.firstName, user?.lastName].filter(Boolean).join(' ')} />
              <ProfileField label="Email" value={user?.email} />
              <ProfileField label="Phone" value={user?.phone} />
              <ProfileField label="Gender" value={user?.gender ? user.gender.charAt(0).toUpperCase() + user.gender.slice(1) : ''} />
              <ProfileField label="Date of Birth" value={user?.dateOfBirth ? fDate(user.dateOfBirth) : ''} />
              <ProfileField label="Marital Status" value={user?.maritalStatus ? user.maritalStatus.charAt(0).toUpperCase() + user.maritalStatus.slice(1) : ''} />
              <ProfileField label="Occupation" value={user?.occupation} />
              <ProfileField label="Role" value={user?.role} />
              <ProfileField label="Status" value={user?.status} />
              <ProfileField label="Device" value={user?.deviceType} />
              <ProfileField label="Referral Code" value={user?.referral_code} />
              <ProfileField label="Joined" value={user?.createdAt ? fDate(user.createdAt) : ''} />
              {(user?.emergencyContact?.name || user?.emergencyContact?.phone) && (
                <ProfileField
                  label="Emergency Contact"
                  value={[
                    user?.emergencyContact?.name,
                    user?.emergencyContact?.relationship ? `(${user.emergencyContact.relationship})` : '',
                    user?.emergencyContact?.phone
                  ]
                    .filter(Boolean)
                    .join(' ')}
                />
              )}
            </Grid>
          </CardContent>
        </Card>
      )}

      {/* Primary Profile Address */}
      <Card variant="outlined" sx={{ borderRadius: 2.5 }}>
        <CardHeader
          avatar={
            <Box sx={{ width: 34, height: 34, borderRadius: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: alpha('#2563EB', 0.12), color: '#2563EB' }}>
              <FiHome size={16} />
            </Box>
          }
          title={<Typography variant="subtitle1" fontWeight={700}>Primary Profile Address</Typography>}
          subheader="Stored directly on the user profile"
          action={
            onEditProfile && (
              <Button
                size="small"
                variant="outlined"
                startIcon={<FiEdit2 size={14} />}
                onClick={onEditProfile}
                sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 600 }}
              >
                Edit
              </Button>
            )
          }
        />
        <Divider />
        <CardContent>
          {hasPrimaryAddress ? (
            <Stack spacing={0.5}>
              {formatAddressLines(user?.address, '', user?.city, user?.state, user?.zip, user?.country).map((line, i) => (
                <Typography key={i} variant="body2" fontWeight={i === 0 ? 600 : 400} color={i === 0 ? 'text.primary' : 'text.secondary'}>
                  {line}
                </Typography>
              ))}
            </Stack>
          ) : (
            <Typography variant="body2" color="text.secondary">
              No primary address saved on this profile yet.
            </Typography>
          )}
        </CardContent>
      </Card>

      {/* Saved Address Book */}
      <Card variant="outlined" sx={{ borderRadius: 2.5 }}>
        <CardHeader
          avatar={
            <Box sx={{ width: 34, height: 34, borderRadius: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: alpha('#10B981', 0.12), color: '#10B981' }}>
              <FiBookmark size={16} />
            </Box>
          }
          title={
            <Stack direction="row" spacing={1} alignItems="center">
              <Typography variant="subtitle1" fontWeight={700}>Saved Addresses</Typography>
              <Chip label={savedAddresses.length} size="small" sx={{ height: 20, fontSize: 11, fontWeight: 700 }} />
            </Stack>
          }
          subheader="Checkout & saved address book entries"
          action={
            <Button
              size="small"
              variant="contained"
              startIcon={<FiPlus size={14} />}
              onClick={openAdd}
              sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 700, bgcolor: '#FB8B05', '&:hover': { bgcolor: '#e07b00' } }}
            >
              Add Address
            </Button>
          }
        />
        <Divider />
        <CardContent>
          {savedAddresses.length === 0 ? (
            <Typography variant="body2" color="text.secondary">
              No saved addresses in the address book yet.
            </Typography>
          ) : (
            <Grid container spacing={2}>
              {savedAddresses.map((addr) => (
                <Grid key={addr._id} size={{ xs: 12, md: 6 }}>
                  <Box
                    sx={{
                      p: 2,
                      height: '100%',
                      borderRadius: 2.25,
                      border: '1px solid',
                      borderColor: addr.isDefault ? '#FB8B05' : 'divider',
                      bgcolor: addr.isDefault ? alpha('#FB8B05', 0.04) : 'transparent',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      gap: 1.5
                    }}
                  >
                    <Box>
                      <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={1} sx={{ mb: 0.75 }}>
                        <Typography variant="subtitle2" fontWeight={700}>
                          {[addr.firstName, addr.lastName].filter(Boolean).join(' ') || 'Recipient'}
                        </Typography>
                        {addr.isDefault && (
                          <Chip label="Default" size="small" color="warning" sx={{ height: 20, fontSize: 10.5, fontWeight: 700 }} />
                        )}
                      </Stack>
                      {formatAddressLines(addr.address1, addr.address2, addr.city, addr.province, addr.zip, addr.country).map((line, i) => (
                        <Typography key={i} variant="body2" color={i === 0 ? 'text.primary' : 'text.secondary'}>
                          {line}
                        </Typography>
                      ))}
                      {addr.phone && (
                        <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.75 }}>
                          Phone: {addr.phone}
                        </Typography>
                      )}
                    </Box>

                    <Stack direction="row" spacing={1} justifyContent="flex-end">
                      <Tooltip title="Edit address">
                        <IconButton size="small" onClick={() => openEdit(addr)}>
                          <FiEdit2 size={15} />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete address">
                        <IconButton size="small" color="error" onClick={() => setDeleteTarget(addr)}>
                          <FiTrash2 size={15} />
                        </IconButton>
                      </Tooltip>
                    </Stack>
                  </Box>
                </Grid>
              ))}
            </Grid>
          )}
        </CardContent>
      </Card>

      {/* Addresses Used in Orders & Bookings */}
      <Card variant="outlined" sx={{ borderRadius: 2.5 }}>
        <CardHeader
          avatar={
            <Box sx={{ width: 34, height: 34, borderRadius: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: alpha('#7C3AED', 0.12), color: '#7C3AED' }}>
              <FiMapPin size={16} />
            </Box>
          }
          title={
            <Stack direction="row" spacing={1} alignItems="center">
              <Typography variant="subtitle1" fontWeight={700}>Addresses from Orders & Bookings</Typography>
              <Chip label={derivedAddresses.length} size="small" sx={{ height: 20, fontSize: 11, fontWeight: 700 }} />
            </Stack>
          }
          subheader="Unique past addresses automatically collected from orders & bookings"
        />
        <Divider />
        <CardContent>
          {derivedAddresses.length === 0 ? (
            <Typography variant="body2" color="text.secondary">
              No additional addresses found in past orders or bookings.
            </Typography>
          ) : (
            <Grid container spacing={2}>
              {derivedAddresses.map((addr) => (
                <Grid key={addr.key} size={{ xs: 12, md: 6 }}>
                  <Box
                    sx={{
                      p: 2,
                      height: '100%',
                      borderRadius: 2.25,
                      border: '1px solid',
                      borderColor: 'divider',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      gap: 1.25
                    }}
                  >
                    <Box>
                      <Stack direction="row" spacing={0.75} alignItems="center" flexWrap="wrap" useFlexGap sx={{ mb: 0.75 }}>
                        <Chip
                          label={addr.source}
                          size="small"
                          sx={{
                            height: 20,
                            fontSize: 10.5,
                            fontWeight: 700,
                            bgcolor: addr.source === 'Booking' ? alpha('#7C3AED', 0.12) : alpha('#2563EB', 0.12),
                            color: addr.source === 'Booking' ? '#7C3AED' : '#2563EB'
                          }}
                        />
                        {addr.ref && (
                          <Typography variant="caption" color="text.secondary">
                            #{addr.ref}
                          </Typography>
                        )}
                        {addr.createdAt && (
                          <Typography variant="caption" color="text.secondary">
                            · {fDate(addr.createdAt)}
                          </Typography>
                        )}
                      </Stack>
                      {(addr.firstName || addr.lastName) && (
                        <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 0.25 }}>
                          {[addr.firstName, addr.lastName].filter(Boolean).join(' ')}
                        </Typography>
                      )}
                      {formatAddressLines(addr.street, addr.landmark || addr.address2, addr.city, addr.state, addr.zip, addr.country).map((line, i) => (
                        <Typography key={i} variant="body2" color={i === 0 ? 'text.primary' : 'text.secondary'}>
                          {line}
                        </Typography>
                      ))}
                      {addr.phone && (
                        <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.5 }}>
                          Phone: {addr.phone}
                        </Typography>
                      )}
                    </Box>

                    <Stack direction="row" justifyContent="flex-end">
                      <Button
                        size="small"
                        startIcon={<FiBookmark size={13} />}
                        onClick={() => promoteDerived(addr)}
                        sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 600, color: '#FB8B05' }}
                      >
                        Save to Address Book
                      </Button>
                    </Stack>
                  </Box>
                </Grid>
              ))}
            </Grid>
          )}
        </CardContent>
      </Card>

      {/* Add / Edit Saved Address Dialog */}
      <AddressDialog
        open={addrDialogOpen}
        userId={userId}
        user={user}
        editing={editingAddr}
        initialValues={prefillAddr}
        onClose={() => {
          setAddrDialogOpen(false);
          setEditingAddr(null);
          setPrefillAddr(null);
        }}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog open={Boolean(deleteTarget)} onClose={deleteMutation.isPending ? undefined : () => setDeleteTarget(null)} maxWidth="xs" fullWidth>
        <DialogTitle>Delete Address?</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary">
            This will permanently remove this saved address from the user&apos;s address book.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setDeleteTarget(null)} disabled={deleteMutation.isPending} color="inherit">
            Cancel
          </Button>
          <Button
            color="error"
            variant="contained"
            disabled={deleteMutation.isPending}
            onClick={() => deleteMutation.mutate({ userId, addressId: deleteTarget._id })}
          >
            {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}

UserAddressesTab.propTypes = {
  user: PropTypes.object,
  userId: PropTypes.string.isRequired,
  savedAddresses: PropTypes.array,
  derivedAddresses: PropTypes.array,
  isLoading: PropTypes.bool,
  onEditProfile: PropTypes.func,
  showProfile: PropTypes.bool
};
