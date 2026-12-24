'use client';
import React, { useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Chip,
  Divider,
  InputAdornment,
  MenuItem,
  Pagination,
  Paper,
  Popover,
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
import {
  FiCheck,
  FiChevronDown,
  FiDatabase,
  FiDownload,
  FiFileText,
  FiPrinter,
  FiSearch,
  FiStar,
} from 'react-icons/fi';
import * as api from 'src/services';
import { exportRowsToCsv, exportRowsToExcel, printDashboard } from './export-utils';
import { STATUS_COLORS, fmtDate, fmtInr, titleCase } from './utils';

const TABLE_GROUPS = [
  {
    title: 'Bookings & Orders',
    items: [
      { key: 'bookings', label: 'Recent Bookings' },
      { key: 'pending-bookings', label: 'Pending Bookings' },
      { key: 'orders', label: 'Recent Orders' },
      { key: 'pending-orders', label: 'Pending Orders' },
    ],
  },
  {
    title: 'People & Reviews',
    items: [
      { key: 'users', label: 'Latest Users' },
      { key: 'pandits', label: 'Latest Pandits' },
      { key: 'vendors', label: 'Latest Vendors' },
      { key: 'reviews', label: 'Latest Reviews' },
    ],
  },
  {
    title: 'Inventory & Carts',
    items: [
      { key: 'abandoned-carts', label: 'Abandoned Carts' },
      { key: 'low-stock', label: 'Low Stock Products' },
    ],
  },
  {
    title: 'Other Modules',
    items: [
      { key: 'withdraw-requests', label: 'Withdraw Requests', unsupported: true },
      { key: 'support-tickets', label: 'Support Tickets', unsupported: true },
    ],
  },
];

const TABLE_DEFS = TABLE_GROUPS.flatMap((g) => g.items);

export default function EnterpriseDataTables({ filters, initialTable = 'bookings' }) {
  const [tableType, setTableType] = useState(initialTable);
  const [tableAnchor, setTableAnchor] = useState(null);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortDir, setSortDir] = useState('desc');
  const [localSearch, setLocalSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selected, setSelected] = useState([]);

  const currentDef = TABLE_DEFS.find((t) => t.key === tableType) || TABLE_DEFS[0];
  const isTableMenuOpen = Boolean(tableAnchor);

  const handleSelectTable = (key) => {
    setTableType(key);
    setPage(1);
    setStatusFilter('all');
    setSelected([]);
    setTableAnchor(null);
  };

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
        {/* Header Bar: Dataset Selector Dropdown + Export Actions */}
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          alignItems={{ xs: 'stretch', sm: 'center' }}
          justifyContent="space-between"
          spacing={1.25}
          className="no-print"
        >
          <Stack direction="row" spacing={1.25} alignItems="center" flexWrap="wrap" useFlexGap>
            <Button
              variant="outlined"
              color="inherit"
              onClick={(e) => setTableAnchor(e.currentTarget)}
              aria-haspopup="true"
              aria-expanded={isTableMenuOpen ? 'true' : undefined}
              sx={{
                height: 40,
                px: 1.5,
                borderRadius: 2.25,
                textTransform: 'none',
                gap: 1.25,
                borderColor: isTableMenuOpen ? '#FB8B05' : 'divider',
                bgcolor: (t) =>
                  isTableMenuOpen
                    ? alpha('#FB8B05', t.palette.mode === 'dark' ? 0.14 : 0.08)
                    : t.palette.mode === 'dark'
                      ? alpha('#FFFFFF', 0.03)
                      : '#F8FAFC',
                boxShadow: isTableMenuOpen ? `0 0 0 3px ${alpha('#FB8B05', 0.16)}` : 'none',
                transition: 'all 150ms ease',
                '&:hover': {
                  borderColor: '#FB8B05',
                  bgcolor: (t) => alpha('#FB8B05', t.palette.mode === 'dark' ? 0.12 : 0.06),
                },
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 24,
                  height: 24,
                  borderRadius: 1.25,
                  bgcolor: alpha('#FB8B05', 0.14),
                  color: '#FB8B05',
                }}
              >
                <FiDatabase size={13} />
              </Box>
              <Typography variant="body2" fontWeight={700} sx={{ lineHeight: 1, whiteSpace: 'nowrap' }}>
                {currentDef.label}
              </Typography>
              {!currentDef.unsupported && (
                <>
                  <Divider orientation="vertical" flexItem sx={{ height: 16, alignSelf: 'center', opacity: 0.7 }} />
                  <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ lineHeight: 1, whiteSpace: 'nowrap' }}>
                    {total} {total === 1 ? 'record' : 'records'}
                  </Typography>
                </>
              )}
              <FiChevronDown
                size={15}
                style={{
                  opacity: 0.7,
                  transform: isTableMenuOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                  transition: 'transform 160ms ease',
                }}
              />
            </Button>

            {selected.length > 0 && (
              <Chip
                size="small"
                color="warning"
                label={`${selected.length} selected`}
                onDelete={() => setSelected([])}
                sx={{ fontWeight: 600 }}
              />
            )}
          </Stack>

          <Popover
            open={isTableMenuOpen}
            anchorEl={tableAnchor}
            onClose={() => setTableAnchor(null)}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
            transformOrigin={{ vertical: 'top', horizontal: 'left' }}
            slotProps={{
              paper: {
                sx: {
                  mt: 1,
                  width: 265,
                  maxHeight: 420,
                  overflowY: 'auto',
                  p: 1,
                  borderRadius: 2.75,
                  border: '1px solid',
                  borderColor: 'divider',
                  boxShadow: (t) =>
                    t.palette.mode === 'dark'
                      ? '0 20px 50px rgba(0,0,0,0.55)'
                      : '0 14px 40px rgba(15,23,42,0.14)',
                },
              },
            }}
          >
            <Stack spacing={1}>
              {TABLE_GROUPS.map((group, gi) => (
                <Box key={group.title}>
                  {gi > 0 && <Divider sx={{ mb: 1 }} />}
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    fontWeight={700}
                    sx={{ px: 1.25, py: 0.5, display: 'block', letterSpacing: '0.06em', textTransform: 'uppercase', fontSize: 10.5 }}
                  >
                    {group.title}
                  </Typography>
                  <Stack spacing={0.25}>
                    {group.items.map((t) => {
                      const active = tableType === t.key;
                      return (
                        <Box
                          key={t.key}
                          role="button"
                          tabIndex={0}
                          onClick={() => handleSelectTable(t.key)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              handleSelectTable(t.key);
                            }
                          }}
                          sx={{
                            px: 1.25,
                            py: 0.85,
                            borderRadius: 1.75,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            fontSize: 13,
                            fontWeight: active ? 700 : 500,
                            color: active ? '#FB8B05' : t.unsupported ? 'text.disabled' : 'text.primary',
                            bgcolor: active ? alpha('#FB8B05', 0.1) : 'transparent',
                            transition: 'background-color 120ms ease, color 120ms ease',
                            '&:hover': {
                              bgcolor: active ? alpha('#FB8B05', 0.16) : (th) => alpha(th.palette.text.primary, 0.05),
                            },
                          }}
                        >
                          <Stack direction="row" spacing={0.75} alignItems="center">
                            <span>{t.label}</span>
                            {t.unsupported && (
                              <Chip label="N/A" size="small" sx={{ height: 18, fontSize: 10, fontWeight: 600 }} />
                            )}
                          </Stack>
                          {active && <FiCheck size={14} />}
                        </Box>
                      );
                    })}
                  </Stack>
                </Box>
              ))}
            </Stack>
          </Popover>

          {!currentDef.unsupported && (
            <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
              <Tooltip title={selected.length ? 'Export selected rows as CSV' : 'Export all matching rows as CSV'}>
                <Button
                  size="small"
                  variant="outlined"
                  color="inherit"
                  startIcon={<FiDownload size={14} />}
                  onClick={() => fetchAllAndExport('csv')}
                  sx={{
                    height: 36,
                    borderRadius: 2,
                    borderColor: 'divider',
                    textTransform: 'none',
                    fontWeight: 600,
                    '&:hover': { borderColor: '#FB8B05', color: '#FB8B05', bgcolor: alpha('#FB8B05', 0.06) },
                  }}
                >
                  CSV
                </Button>
              </Tooltip>
              <Tooltip title={selected.length ? 'Export selected rows as Excel' : 'Export all matching rows as Excel'}>
                <Button
                  size="small"
                  variant="outlined"
                  color="inherit"
                  startIcon={<FiFileText size={14} />}
                  onClick={() => fetchAllAndExport('xlsx')}
                  sx={{
                    height: 36,
                    borderRadius: 2,
                    borderColor: 'divider',
                    textTransform: 'none',
                    fontWeight: 600,
                    '&:hover': { borderColor: '#FB8B05', color: '#FB8B05', bgcolor: alpha('#FB8B05', 0.06) },
                  }}
                >
                  Excel
                </Button>
              </Tooltip>
              <Button
                size="small"
                variant="outlined"
                color="inherit"
                startIcon={<FiPrinter size={14} />}
                onClick={printDashboard}
                sx={{
                  height: 36,
                  borderRadius: 2,
                  borderColor: 'divider',
                  textTransform: 'none',
                  fontWeight: 600,
                  '&:hover': { borderColor: '#FB8B05', color: '#FB8B05', bgcolor: alpha('#FB8B05', 0.06) },
                }}
              >
                Print
              </Button>
            </Stack>
          )}
        </Stack>

        <Divider />

        {currentDef.unsupported ? (
          <Alert severity="info" variant="outlined">
            <b>{currentDef.label}</b> is not yet backed by a database collection in this project. No dummy rows are shown. Add the corresponding backend model/module to enable live records automatically.
          </Alert>
        ) : (
          <>
            {/* Search & Filter Row */}
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={1.25}
              alignItems={{ xs: 'stretch', sm: 'center' }}
              className="no-print"
            >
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
                sx={{
                  flex: 1,
                  maxWidth: { sm: 320 },
                  '& .MuiOutlinedInput-root': {
                    height: 38,
                    borderRadius: 2,
                    bgcolor: (t) => (t.palette.mode === 'dark' ? alpha('#FFFFFF', 0.03) : '#F8FAFC'),
                  },
                }}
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
                  sx={{ minWidth: 145, '& .MuiOutlinedInput-root': { height: 38, borderRadius: 2 } }}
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
                sx={{ width: 92, '& .MuiOutlinedInput-root': { height: 38, borderRadius: 2 } }}
              >
                {[10, 25, 50, 100].map((n) => (
                  <MenuItem key={n} value={n}>{n}</MenuItem>
                ))}
              </TextField>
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
