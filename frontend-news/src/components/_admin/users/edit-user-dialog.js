'use client';

import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import toast from 'react-hot-toast';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  Grid,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
  alpha
} from '@mui/material';
import { FiEdit3, FiMapPin, FiPhone, FiUser, FiX } from 'react-icons/fi';
import * as api from 'src/services';

const GENDER_OPTIONS = ['male', 'female', 'other'];
const MARITAL_OPTIONS = ['single', 'married', 'divorced', 'widowed'];

const toDateInput = (val) => {
  if (!val) return '';
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().slice(0, 10);
};

const buildInitialForm = (u) => ({
  firstName: u?.firstName || '',
  lastName: u?.lastName || '',
  email: u?.email || '',
  phone: u?.phone || '',
  gender: u?.gender || '',
  dateOfBirth: toDateInput(u?.dateOfBirth),
  occupation: u?.occupation || '',
  maritalStatus: u?.maritalStatus || '',
  address: u?.address || '',
  city: u?.city || '',
  state: u?.state || '',
  country: u?.country || 'India',
  zip: u?.zip || '',
  emergencyName: u?.emergencyContact?.name || '',
  emergencyPhone: u?.emergencyContact?.phone || '',
  emergencyRelationship: u?.emergencyContact?.relationship || '',
  about: u?.about || '',
  experience: u?.experience || '',
  gotra: u?.gotra || '',
  pravar: u?.pravar || '',
  veda: u?.veda || '',
  shakha: u?.shakha || '',
  pankti: u?.pankti || '',
  sutra: u?.sutra || '',
  aadhar: u?.aadhar || ''
});

function SectionLabel({ icon, title }) {
  return (
    <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
      <Box
        sx={{
          width: 26,
          height: 26,
          borderRadius: 1.5,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          bgcolor: alpha('#FB8B05', 0.14),
          color: '#FB8B05'
        }}
      >
        {icon}
      </Box>
      <Typography variant="subtitle2" fontWeight={700}>
        {title}
      </Typography>
    </Stack>
  );
}

SectionLabel.propTypes = {
  icon: PropTypes.node,
  title: PropTypes.string.isRequired
};

export default function AdminEditUserDialog({ open, user, onClose, onSuccess }) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState(() => buildInitialForm(user));
  const [errors, setErrors] = useState({});

  const isVendor = user?.role === 'vendor';

  useEffect(() => {
    if (open && user) {
      setForm(buildInitialForm(user));
      setErrors({});
    }
  }, [open, user]);

  const setField = (key) => (e) => {
    const value = e.target.value;
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: '' }));
    }
  };

  const { mutate, isPending } = useMutation({
    mutationFn: api.updateUserDetailsByAdmin,
    onSuccess: (res) => {
      toast.success(res?.message || 'User details updated successfully.');
      queryClient.invalidateQueries({ queryKey: ['user'] });
      if (user?._id) {
        queryClient.invalidateQueries({ queryKey: ['user-details', user._id] });
      }
      if (onSuccess) onSuccess(res?.data);
      onClose();
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || 'Failed to update user details.');
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!form.firstName.trim()) nextErrors.firstName = 'First name is required';
    if (!form.lastName.trim()) nextErrors.lastName = 'Last name is required';
    if (!form.email.trim()) {
      nextErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Enter a valid email address';
    }
    if (!form.phone.trim()) nextErrors.phone = 'Phone number is required';

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const payload = {
      id: user._id,
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      email: form.email.trim().toLowerCase(),
      phone: form.phone.trim(),
      gender: form.gender || '',
      dateOfBirth: form.dateOfBirth || '',
      occupation: form.occupation.trim(),
      maritalStatus: form.maritalStatus || '',
      address: form.address.trim(),
      city: form.city.trim(),
      state: form.state.trim(),
      country: form.country.trim(),
      zip: form.zip.trim(),
      emergencyContact: {
        name: form.emergencyName.trim(),
        phone: form.emergencyPhone.trim(),
        relationship: form.emergencyRelationship.trim()
      }
    };

    if (isVendor) {
      payload.about = form.about.trim();
      payload.experience = form.experience.trim();
      payload.gotra = form.gotra.trim();
      payload.pravar = form.pravar.trim();
      payload.veda = form.veda.trim();
      payload.shakha = form.shakha.trim();
      payload.pankti = form.pankti.trim();
      payload.sutra = form.sutra.trim();
      payload.aadhar = form.aadhar.trim();
    }

    mutate(payload);
  };

  return (
    <Dialog
      open={Boolean(open && user)}
      onClose={isPending ? undefined : onClose}
      fullWidth
      maxWidth="md"
      scroll="paper"
      slotProps={{
        paper: {
          sx: { borderRadius: 3 }
        }
      }}
    >
      <form onSubmit={handleSubmit} noValidate>
        <DialogTitle
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            py: 2,
            px: 3,
            borderBottom: '1px solid',
            borderColor: 'divider'
          }}
        >
          <Stack direction="row" spacing={1.25} alignItems="center">
            <Box
              sx={{
                width: 36,
                height: 36,
                borderRadius: 2,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: alpha('#FB8B05', 0.14),
                color: '#FB8B05'
              }}
            >
              <FiEdit3 size={18} />
            </Box>
            <Box>
              <Typography variant="h6" fontWeight={700} sx={{ lineHeight: 1.2 }}>
                Edit {isVendor ? 'Vendor' : 'User'} Profile
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {[user?.firstName, user?.lastName].filter(Boolean).join(' ')} · {user?.email}
              </Typography>
            </Box>
          </Stack>
          <IconButton onClick={onClose} disabled={isPending} size="small">
            <FiX />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={{ p: 3 }}>
          <Stack spacing={3}>
            {/* Personal Details */}
            <Box>
              <SectionLabel icon={<FiUser size={14} />} title="Personal Details" />
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    size="small"
                    required
                    label="First Name"
                    value={form.firstName}
                    onChange={setField('firstName')}
                    error={Boolean(errors.firstName)}
                    helperText={errors.firstName}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    size="small"
                    required
                    label="Last Name"
                    value={form.lastName}
                    onChange={setField('lastName')}
                    error={Boolean(errors.lastName)}
                    helperText={errors.lastName}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    size="small"
                    required
                    type="email"
                    label="Email"
                    value={form.email}
                    onChange={setField('email')}
                    error={Boolean(errors.email)}
                    helperText={errors.email}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    size="small"
                    required
                    label="Phone"
                    value={form.phone}
                    onChange={setField('phone')}
                    error={Boolean(errors.phone)}
                    helperText={errors.phone}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Gender</InputLabel>
                    <Select label="Gender" value={form.gender} onChange={setField('gender')}>
                      <MenuItem value="">Not specified</MenuItem>
                      {GENDER_OPTIONS.map((g) => (
                        <MenuItem key={g} value={g} sx={{ textTransform: 'capitalize' }}>
                          {g}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                  <TextField
                    fullWidth
                    size="small"
                    type="date"
                    label="Date of Birth"
                    InputLabelProps={{ shrink: true }}
                    value={form.dateOfBirth}
                    onChange={setField('dateOfBirth')}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Marital Status</InputLabel>
                    <Select label="Marital Status" value={form.maritalStatus} onChange={setField('maritalStatus')}>
                      <MenuItem value="">Not specified</MenuItem>
                      {MARITAL_OPTIONS.map((m) => (
                        <MenuItem key={m} value={m} sx={{ textTransform: 'capitalize' }}>
                          {m}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                  <TextField
                    fullWidth
                    size="small"
                    label="Occupation"
                    value={form.occupation}
                    onChange={setField('occupation')}
                  />
                </Grid>
              </Grid>
            </Box>

            <Divider />

            {/* Primary Profile Address */}
            <Box>
              <SectionLabel icon={<FiMapPin size={14} />} title="Primary Profile Address" />
              <Grid container spacing={2}>
                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    size="small"
                    label="Street Address"
                    value={form.address}
                    onChange={setField('address')}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                  <TextField fullWidth size="small" label="City" value={form.city} onChange={setField('city')} />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                  <TextField fullWidth size="small" label="State" value={form.state} onChange={setField('state')} />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                  <TextField fullWidth size="small" label="Pincode / ZIP" value={form.zip} onChange={setField('zip')} />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                  <TextField fullWidth size="small" label="Country" value={form.country} onChange={setField('country')} />
                </Grid>
              </Grid>
            </Box>

            <Divider />

            {/* Emergency Contact */}
            <Box>
              <SectionLabel icon={<FiPhone size={14} />} title="Emergency Contact" />
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <TextField
                    fullWidth
                    size="small"
                    label="Contact Name"
                    value={form.emergencyName}
                    onChange={setField('emergencyName')}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <TextField
                    fullWidth
                    size="small"
                    label="Contact Phone"
                    value={form.emergencyPhone}
                    onChange={setField('emergencyPhone')}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <TextField
                    fullWidth
                    size="small"
                    label="Relationship"
                    value={form.emergencyRelationship}
                    onChange={setField('emergencyRelationship')}
                  />
                </Grid>
              </Grid>
            </Box>

            {/* Vendor-specific fields */}
            {isVendor && (
              <>
                <Divider />
                <Box>
                  <SectionLabel icon={<FiUser size={14} />} title="Vendor / Pandit Details" />
                  <Grid container spacing={2}>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField
                        fullWidth
                        size="small"
                        label="Designation / About"
                        value={form.about}
                        onChange={setField('about')}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 3 }}>
                      <TextField
                        fullWidth
                        size="small"
                        label="Experience"
                        value={form.experience}
                        onChange={setField('experience')}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 3 }}>
                      <TextField
                        fullWidth
                        size="small"
                        label="Aadhaar"
                        value={form.aadhar}
                        onChange={setField('aadhar')}
                      />
                    </Grid>
                    <Grid size={{ xs: 6, sm: 4, md: 2 }}>
                      <TextField fullWidth size="small" label="Gotra" value={form.gotra} onChange={setField('gotra')} />
                    </Grid>
                    <Grid size={{ xs: 6, sm: 4, md: 2 }}>
                      <TextField fullWidth size="small" label="Pravar" value={form.pravar} onChange={setField('pravar')} />
                    </Grid>
                    <Grid size={{ xs: 6, sm: 4, md: 2 }}>
                      <TextField fullWidth size="small" label="Veda" value={form.veda} onChange={setField('veda')} />
                    </Grid>
                    <Grid size={{ xs: 6, sm: 4, md: 2 }}>
                      <TextField fullWidth size="small" label="Shakha" value={form.shakha} onChange={setField('shakha')} />
                    </Grid>
                    <Grid size={{ xs: 6, sm: 4, md: 2 }}>
                      <TextField fullWidth size="small" label="Pankti" value={form.pankti} onChange={setField('pankti')} />
                    </Grid>
                    <Grid size={{ xs: 6, sm: 4, md: 2 }}>
                      <TextField fullWidth size="small" label="Sutra" value={form.sutra} onChange={setField('sutra')} />
                    </Grid>
                  </Grid>
                </Box>
              </>
            )}
          </Stack>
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
            sx={{
              borderRadius: 2,
              textTransform: 'none',
              fontWeight: 700,
              px: 3,
              bgcolor: '#FB8B05',
              '&:hover': { bgcolor: '#e07b00' }
            }}
          >
            {isPending ? 'Saving...' : 'Save Changes'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}

AdminEditUserDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  user: PropTypes.object,
  onClose: PropTypes.func.isRequired,
  onSuccess: PropTypes.func
};
