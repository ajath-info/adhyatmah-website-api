'use client';
import * as React from 'react';
import toast from 'react-hot-toast';
import PropTypes from 'prop-types';
import { Menu, MenuItem, Button } from '@mui/material';
import { IoIosArrowDown } from 'react-icons/io';
import * as api from 'src/services';
import { useMutation, useQueryClient } from '@tanstack/react-query';


const STATUS_OPTIONS = [
  { value: 'pending', label: 'Pending' },
  { value: 'accept', label: 'Accepted' },
  { value: 'ongoing', label: 'Ongoing' },
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' }
];

BookingStatus.propTypes = { data: PropTypes.object };

export default function BookingStatus({ data }) {
  const queryClient = useQueryClient();

  const { mutate, isPending: isLoading } = useMutation({
    mutationFn: (payload) => api.updateBookingByAdmin(payload),
    onSuccess: (res) => {
      toast.success(res?.message || 'Status updated');
      queryClient.invalidateQueries({ queryKey: ['admin-bookings'] });
      queryClient.invalidateQueries({ queryKey: ['admin-all-bookings'] });
      queryClient.invalidateQueries({ queryKey: ['admin-user-bookings'] });
      queryClient.invalidateQueries({ queryKey: ['booking-detail', data?._id || data?.id] });
      queryClient.invalidateQueries({ queryKey: ['booking-detail-admin', data?._id || data?.id] });
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || 'Something went wrong!');
    }
  });

  const [anchorEl, setAnchorEl] = React.useState(null);
  const open = Boolean(anchorEl);

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = (status) => {
    if (status !== data?.status) {
      mutate({ id: data?._id || data?.id, status });
    }
    setAnchorEl(null);
  };

  return (
    <>
      <Button
        id="status-button"
        aria-controls={open ? 'status-menu' : undefined}
        aria-haspopup="true"
        aria-expanded={open ? 'true' : undefined}
        onClick={handleClick}
        variant="outlined"
        endIcon={<IoIosArrowDown />}
        sx={{ ml: 1 }}
        loading={isLoading || !data}
        loadingPosition="end"
      >
        {data?.status?.replace('_', ' ') || 'Loading'}
      </Button>
      <Menu
        id="status-menu"
        anchorEl={anchorEl}
        open={open}
        onClose={() => setAnchorEl(null)}
        MenuListProps={{ 'aria-labelledby': 'status-button' }}
      >
        {STATUS_OPTIONS.map(({ value, label }) => (
          <MenuItem key={value} selected={value === data?.status} onClick={() => handleClose(value)}>
            {label}
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}