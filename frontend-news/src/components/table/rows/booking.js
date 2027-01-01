import PropTypes from 'prop-types';
import { useRouter } from '@bprogress/next';
import Link from '@/utils/link';
// mui
import {
  Box,
  TableRow,
  Skeleton,
  TableCell,
  Typography,
  Stack,
  IconButton,
  Tooltip,
  Chip,
  Avatar,
  Badge
} from '@mui/material';

// redux
import { fDateShort } from '@/utils/format-time';

// icons
import { MdEdit, MdVideocam } from 'react-icons/md';
import { RecordingRequestButton } from '@/components/booking/recording-request';
import { IoEye } from 'react-icons/io5';

import { useSelector } from '@/redux';
import { useCurrencyFormat } from '@/hooks/use-currency-format';

const getStatusColor = (status) => {
  switch (status) {
    case 'pending':
      return 'warning';
    case 'accept':
      return 'info';
    case 'ongoing':
      return 'primary';
    case 'upcoming':
      return 'secondary';
    case 'completed':
      return 'success';
    case 'cancelled':
      return 'error';
    default:
      return 'default';
  }
};

const getStatusLabel = (status) => {
  switch (status) {
    case 'pending':
      return 'Pending';
    case 'accept':
      return 'Accepted';
    case 'ongoing':
      return 'Ongoing';
    case 'upcoming':
      return 'Upcoming';
    case 'completed':
      return 'Completed';
    case 'cancelled':
      return 'Cancelled';
    default:
      return status;
  }
};

export default function BookingRow({ isLoading, row, handleClickOpen, isVendor, hideVendor, onRecording, onWatch }) {
  const router = useRouter();
  const { currency } = useSelector((state) => state.settings);
  const fCurrency = useCurrencyFormat('base');

  return (
    <TableRow hover key={Math.random()}>
      <TableCell component="th" scope="row" sx={{ maxWidth: 300 }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center'
          }}
        >
          {isLoading ? (
            <Skeleton variant="circular" width={40} height={40} />
          ) : (
            <Avatar
              sx={{
                width: 40,
                height: 40,
                mr: 2,
                bgcolor: 'primary.main',
                fontSize: '16px'
              }}
            >
              {row?.customer?.firstName?.charAt(0) || 'U'}
            </Avatar>
          )}
          <Box>
            <Typography variant="subtitle2" noWrap>
              {isLoading ? (
                <Skeleton variant="text" width={120} />
              ) : (
                `${row?.customer?.firstName || ''} ${row?.customer?.lastName || ''}`.trim()
              )}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {isLoading ? (
                <Skeleton variant="text" width={80} />
              ) : (
                row?.customer?.email || ''
              )}
            </Typography>
          </Box>
        </Box>
      </TableCell>
      
      {/* <TableCell>
        {isLoading ? (
          <Skeleton variant="text" />
        ) : (
          <Typography variant="subtitle2" color="primary">
            {fCurrency(row?.paymentAmount, currency)}
          </Typography>
        )}
      </TableCell> */}

      {!hideVendor && (
        <TableCell>
          {isLoading ? (
            <Skeleton variant="text" />
          ) : (
            <Box>
              <Typography variant="body2" noWrap>
                {`${row?.vendor?.firstName || ''} ${row?.vendor?.lastName || ''}`.trim() || 'N/A'}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {row?.vendor?.email || ''}
              </Typography>
            </Box>
          )}
        </TableCell>
      )}

      <TableCell>
        {isLoading ? (
          <Skeleton variant="text" />
        ) : (
          <Typography variant="subtitle2" color="primary">
            {fCurrency(row?.paymentAmount, currency)}
          </Typography>
        )}
      </TableCell>

      <TableCell>
        {isLoading ? (
          <Skeleton variant="text" />
        ) : (
          <Box>
            <Stack direction="row" spacing={0.75} alignItems="center" flexWrap="wrap" gap={0.5}>
              <Typography variant="body2" noWrap sx={{ maxWidth: 160 }}>
                {row?.poojaType}
              </Typography>
              <Chip
                size="small"
                label={row?.pujaMode === 'online' ? 'Online' : 'Home'}
                sx={{
                  height: 18,
                  fontSize: 10,
                  fontWeight: 700,
                  bgcolor: row?.pujaMode === 'online' ? '#dbeafe' : '#ffedd5',
                  color: row?.pujaMode === 'online' ? '#1d4ed8' : '#c2410c'
                }}
              />
            </Stack>
            <Typography variant="caption" color="text.secondary">
              {row?.package}
            </Typography>
          </Box>
        )}
      </TableCell>

      <TableCell>
        {isLoading ? (
          <Skeleton variant="text" />
        ) : (
          <Typography variant="body2" noWrap>
            {row?.duration}
          </Typography>
        )}
      </TableCell>

      <TableCell>
        {isLoading ? (
          <Skeleton variant="text" />
        ) : (
          <Chip
            size="small"
            label={getStatusLabel(row?.status)}
            color={getStatusColor(row?.status)}
            variant="filled"
          />
        )}
      </TableCell>

      <TableCell>
        {isLoading ? (
          <Skeleton variant="text" />
        ) : (
          <Box>
            <Typography variant="body2">
              {fDateShort(row?.dateTime)}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {row?.bookingID}
            </Typography>
          </Box>
        )}
      </TableCell>

      <TableCell align="right">
        <Stack direction="row" justifyContent="flex-end">
          {isLoading ? (
            <>
              <Skeleton variant="circular" width={34} height={34} sx={{ mr: 1 }} />
              <Skeleton variant="circular" width={34} height={34} />
            </>
          ) : (
            <>
              <Tooltip title="View Details">
                <IconButton
                  component={Link}
                  // href={`/vendor/bookings/${row?._id}`}
                  href={isVendor ? `/vendor/bookings/${row?._id}` : `/admin/bookings/${row?._id}`}
                  size="small"
                >
                  <IoEye />
                </IconButton>
              </Tooltip>
              <Tooltip title={isVendor ? 'Update Status' : 'Reassign Pandit'}>
                <IconButton
                  onClick={() => handleClickOpen(row?._id)}
                  size="small"
                >
                  <MdEdit />
                </IconButton>
              </Tooltip>
              {onRecording && row?.pujaMode === 'online' && row?.status === 'completed' && (
                <Tooltip title="Recording requests">
                  <IconButton onClick={() => onRecording(row._id)} size="small" aria-label="Recording requests">
                    <Badge variant="dot" color="error" invisible={!row.recordingRequests?.some((r) => r.status === 'pending')}>
                      <MdVideocam />
                    </Badge>
                  </IconButton>
                </Tooltip>
              )}
            </>
          )}
        </Stack>
        {!isLoading && isVendor && onWatch && (
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 0.5 }}>
            <RecordingRequestButton booking={row} onWatch={onWatch} />
          </Box>
        )}
      </TableCell>
    </TableRow>
  );
}

BookingRow.propTypes = {
  isLoading: PropTypes.bool.isRequired,
  row: PropTypes.shape({
    _id: PropTypes.string.isRequired,
    bookingID: PropTypes.string.isRequired,
    poojaType: PropTypes.string.isRequired,
    package: PropTypes.string.isRequired,
    dateTime: PropTypes.instanceOf(Date).isRequired,
    duration: PropTypes.string.isRequired,
    status: PropTypes.string.isRequired,
    paymentAmount: PropTypes.number.isRequired,
    customer: PropTypes.shape({
      firstName: PropTypes.string,
      lastName: PropTypes.string,
      email: PropTypes.string
    }),
    createdAt: PropTypes.instanceOf(Date).isRequired
  }).isRequired,
  handleClickOpen: PropTypes.func.isRequired,
  isVendor: PropTypes.bool,
  onRecording: PropTypes.func,
  onWatch: PropTypes.func
};