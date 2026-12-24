'use client';
import React, { useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Chip,
  InputAdornment,
  MenuItem,
  Pagination,
  Paper,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableSortLabel,
  TextField,
  Tooltip,
  Typography,
  alpha,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { FiDownload, FiFileText, FiPrinter, FiSearch, FiStar } from 'react-icons/fi';
import * as api from 'src/services';
import { exportRowsToCsv, exportRowsToExcel, printDashboard } from './export-utils';
import { STATUS_COLORS, fmtDate, fmtInr, titleCase } from './utils';

const TABLE_DEFS = [
  { key: 'bookings', label: 'Recent Bookings' },
  { key: 'pending-bookings', label: 'Pending Bookings' },
  { key: 'orders', label: 'Recent Orders' },
  { key: 'pending-orders', label: 'Pending Orders' },
  { key: 'users', label: 'Latest Users' },
  { key: 'pandits', label: 'Latest Pandits' },
  { key: 'vendors', label: 'Latest Vendors' },
  { key: 'reviews', label: 'Latest Reviews' },
  { key: 'abandoned-carts', label: 'Abandoned Carts' },
  { key: 'low-stock', label: 'Low Stock Products' },
  { key: 'withdraw-requests', label: 'Withdraw Requests', unsupported: true },
  { key: 'support-tickets', label: 'Support Tickets', unsupported: true },
];

export default function EnterpriseDataTables({ filters, initialTable = 'bookings' }) {
  const [tableType, setTableType] = useState(initialTable);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortDir, setSortDir] = useState('desc');
  const [localSearch, setLocalSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selected, setSelected] = useState([]);

  const currentDef = TABLE_DEFS.find((t) => t.key === tableType) || TABLE_DEFS[0];

  const queryParams = useMemo(
    () => ({
      ...filters,
      page,
      limit,
      sortBy,
      sortDir,
      search: localSearch || filters.search,
      status: statusFilter,
    }),
    [filters, page, limit, sortBy, sortDir, localSearch, statusFilter]
  );

  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ['admin-analytics-table', tableType, queryParams],
    queryFn: () => api.adminAnalyticsTable(tableType, queryParams),
    enabled: !currentDef.unsupported,
    placeholderData: (prev) => prev,
  });

  const rows = data?.data || [];
  const columns = data?.columns || [];
  const totalPages = data?.totalPages || 1;
  const total = data?.total || 0;

  const statusOptions = useMemo(() => {
    const vals = new Set(rows.map((r) => r.status).filter(Boolean));
    return [...vals];
  }, [rows]);

  const handleSort = (colKey) => {
    if (sortBy === colKey) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else {
      setSortBy(colKey);
      setSortDir('desc');
    }
    setPage(1);
  };

  const toggleAll = (checked) => setSelected(checked ? rows.map((r) => r._id) : []);
  const toggleOne = (id) =>
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const fetchAllAndExport = async (kind) => {
    const rowsToExport = selected.length
      ? rows.filter((r) => selected.includes(r._id))
      : (await api.adminAnalyticsTable(tableType, { ...queryParams, page: 1, limit: 1000 }))?.data || rows;
    if (kind === 'csv') exportRowsToCsv(`adhyatmah-${tableType}`, columns, rowsToExport);
    else exportRowsToExcel(`adhyatmah-${tableType}`, columns, rowsToExport, currentDef.label);
  };

  const renderCell = (col, row) => {
    const val = row[col.key];
    if (col.key === 'amount') return <Typography variant="body2" fontWeight={700}>{fmtInr(val)}</Typography>;
    if (col.key === 'createdAt') return <Typography variant="caption" color="text.secondary">{fmtDate(val)}</Typography>;
    if (col.key === 'status' || col.key === 'paymentStatus') {
      return (
        <Chip
          size="small"
          label={titleCase(val)}
          color={STATUS_COLORS[String(val || '').toLowerCase()] || 'default'}
          sx={{ fontWeight: 600, fontSize: 11, height: 22 }}
        />
      );
    }
    if (col.key === 'rating') {
      return (
        <Stack direction="row" alignItems="center" spacing={0.4}>
          <FiStar size={12} color="#F59E0B" />
          <Typography variant="body2" fontWeight={600}>{Number(val || 0).toFixed(1)}</Typography>
        </Stack>
      );
    }
    return (
      <Typography variant="body2" noWrap sx={{ maxWidth: 240 }}>
        {val === null || val === undefined || val === '' ? '—' : String(val)}
      </Typography>
    );
  };

  return (
    <Paper
      elevation={0}
      sx={{
        p: { xs: 2, sm: 2.5 },
        borderRadius: 3,
        border: '1px solid',
        borderColor: (t) => alpha(t.palette.divider, t.palette.mode === 'dark' ? 0.25 : 0.45),
        bgcolor: 'background.paper',
      }}
    >
      <Stack spacing={2}>
        {/* Table Switcher Chips */}
        <Stack direction="row" spacing={0.75} sx={{ overflowX: 'auto', pb: 0.5 }}>
          {TABLE_DEFS.map((t) => {
            const active = tableType === t.key;
            return (
              <Chip
                key={t.key}
                size="small"
                clickable
                label={t.unsupported ? `${t.label} (N/A)` : t.label}
                onClick={() => {
                  setTableType(t.key);
                  setPage(1);
                  setStatusFilter('all');
                  setSelected([]);
                }}
                sx={{
                  fontWeight: active ? 700 : 500,
                  bgcolor: active ? '#FB8B05' : (th) => alpha(th.palette.text.primary, 0.06),
                  color: active ? '#fff' : t.unsupported ? 'text.disabled' : 'text.primary',
                }}
              />
            );
          })}
        </Stack>

        {currentDef.unsupported ? (
          <Alert severity="info" variant="outlined">
            <b>{currentDef.label}</b> is not yet backed by a database collection in this project. No dummy rows are shown. Add the corresponding backend model/module to enable live records automatically.
          </Alert>
        ) : (
          <>
            {/* Toolbar */}
            <Stack
              direction={{ xs: 'column', md: 'row' }}
              alignItems={{ xs: 'stretch', md: 'center' }}
              justifyContent="space-between"
              spacing={1.25}
              className="no-print"
            >
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} alignItems={{ xs: 'stretch', sm: 'center' }}>
                <TextField
                  size="small"
                  placeholder={`Search ${currentDef.label.toLowerCase()}...`}
                  value={localSearch}
                  onChange={(e) => {
                    setLocalSearch(e.target.value);
                    setPage(1);
                  }}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <FiSearch size={14} />
                      </InputAdornment>
                    ),
                  }}
                  sx={{ minWidth: 220, '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                />

                {columns.some((c) => c.key === 'status') && (
                  <TextField
                    select
                    size="small"
                    label="Status"
                    value={statusFilter}
                    onChange={(e) => {
                      setStatusFilter(e.target.value);
                      setPage(1);
                    }}
                    sx={{ minWidth: 140, '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                  >
                    <MenuItem value="all">All Statuses</MenuItem>
                    {statusOptions.map((s) => (
                      <MenuItem key={s} value={String(s).toLowerCase()}>
                        {titleCase(s)}
                      </MenuItem>
                    ))}
                  </TextField>
                )}

                <TextField
                  select
                  size="small"
                  label="Rows"
                  value={limit}
                  onChange={(e) => {
                    setLimit(Number(e.target.value));
                    setPage(1);
                  }}
                  sx={{ width: 90, '& .MuiOutlinedInput-root': { borderRadius: 2 } }}
                >
                  {[10, 25, 50, 100].map((n) => (
                    <MenuItem key={n} value={n}>{n}</MenuItem>
                  ))}
                </TextField>
              </Stack>

              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap alignItems="center">
                {selected.length > 0 && (
                  <Chip size="small" color="primary" label={`${selected.length} selected`} onDelete={() => setSelected([])} />
                )}
                <Tooltip title={selected.length ? 'Export selected rows as CSV' : 'Export all matching rows as CSV'}>
                  <Button size="small" variant="outlined" startIcon={<FiDownload size={14} />} onClick={() => fetchAllAndExport('csv')} sx={{ borderRadius: 2, textTransform: 'none' }}>
                    CSV
                  </Button>
                </Tooltip>
                <Tooltip title={selected.length ? 'Export selected rows as Excel' : 'Export all matching rows as Excel'}>
                  <Button size="small" variant="outlined" startIcon={<FiFileText size={14} />} onClick={() => fetchAllAndExport('xlsx')} sx={{ borderRadius: 2, textTransform: 'none' }}>
                    Excel
                  </Button>
                </Tooltip>
                <Button size="small" variant="outlined" startIcon={<FiPrinter size={14} />} onClick={printDashboard} sx={{ borderRadius: 2, textTransform: 'none' }}>
                  Print
                </Button>
              </Stack>
            </Stack>

            {isError ? (
              <Alert severity="error" action={<Button color="inherit" size="small" onClick={() => refetch()}>Retry</Button>}>
                Failed to load {currentDef.label}.
              </Alert>
            ) : (
              <TableContainer sx={{ maxHeight: 540 }}>
                <Table size="small" stickyHeader>
                  <TableHead>
                    <TableRow>
                      <TableCell padding="checkbox" className="no-print">
                        <Checkbox
                          size="small"
                          checked={rows.length > 0 && selected.length === rows.length}
                          indeterminate={selected.length > 0 && selected.length < rows.length}
                          onChange={(e) => toggleAll(e.target.checked)}
                        />
                      </TableCell>
                      {columns.map((col) => (
                        <TableCell key={col.key} sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                          <TableSortLabel
                            active={sortBy === col.key}
                            direction={sortBy === col.key ? sortDir : 'asc'}
                            onClick={() => handleSort(col.key)}
                          >
                            {col.label}
                          </TableSortLabel>
                        </TableCell>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {isPending
                      ? Array.from({ length: 6 }).map((_, i) => (
                          <TableRow key={i}>
                            <TableCell colSpan={columns.length + 1 || 6}>
                              <Skeleton height={30} />
                            </TableCell>
                          </TableRow>
                        ))
                      : rows.length === 0
                        ? (
                          <TableRow>
                            <TableCell colSpan={columns.length + 1 || 6} align="center" sx={{ py: 5 }}>
                              <Typography variant="body2" color="text.secondary">
                                No matching records found.
                              </Typography>
                            </TableCell>
                          </TableRow>
                        )
                        : rows.map((row) => (
                          <TableRow key={row._id} hover selected={selected.includes(row._id)}>
                            <TableCell padding="checkbox" className="no-print">
                              <Checkbox size="small" checked={selected.includes(row._id)} onChange={() => toggleOne(row._id)} />
                            </TableCell>
                            {columns.map((col) => (
                              <TableCell key={col.key}>{renderCell(col, row)}</TableCell>
                            ))}
                          </TableRow>
                        ))}
                  </TableBody>
                </Table>
              </TableContainer>
            )}

            <Stack direction={{ xs: 'column', sm: 'row' }} alignItems="center" justifyContent="space-between" spacing={1}>
              <Typography variant="caption" color="text.secondary">
                Showing {rows.length ? (page - 1) * limit + 1 : 0}–{(page - 1) * limit + rows.length} of {total} records
              </Typography>
              <Pagination
                size="small"
                color="primary"
                count={totalPages}
                page={page}
                onChange={(_e, p) => {
                  setPage(p);
                  setSelected([]);
                }}
              />
            </Stack>
          </>
        )}
      </Stack>
    </Paper>
  );
}
