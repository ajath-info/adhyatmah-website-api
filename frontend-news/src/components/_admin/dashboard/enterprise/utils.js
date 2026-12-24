export const PALETTE = [
  '#FB8B05', // Adhyatmah Saffron
  '#1C6BD2', // Enterprise Blue
  '#10B981', // Emerald
  '#8B5CF6', // Violet
  '#F43F5E', // Rose
  '#0EA5E9', // Sky
  '#F59E0B', // Amber
  '#14B8A6', // Teal
  '#EC4899', // Pink
  '#64748B', // Slate
];

export const fmtInr = (val) => {
  const n = Number(val || 0);
  if (!Number.isFinite(n)) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: n >= 1000 ? 0 : 2,
  }).format(n);
};

export const fmtCompactInr = (val) => {
  const n = Number(val || 0);
  if (!Number.isFinite(n)) return '₹0';
  if (Math.abs(n) >= 1e7) return `₹${(n / 1e7).toFixed(2)}Cr`;
  if (Math.abs(n) >= 1e5) return `₹${(n / 1e5).toFixed(2)}L`;
  if (Math.abs(n) >= 1e3) return `₹${(n / 1e3).toFixed(1)}K`;
  return `₹${n.toFixed(0)}`;
};

export const fmtNum = (val) => {
  const n = Number(val || 0);
  if (!Number.isFinite(n)) return '0';
  return new Intl.NumberFormat('en-IN').format(n);
};

export const fmtPct = (val) => {
  if (val === null || val === undefined || !Number.isFinite(Number(val))) return '—';
  return `${Number(val).toFixed(1)}%`;
};

export const fmtDate = (val) => {
  if (!val) return '—';
  const d = new Date(val);
  if (isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

export const fmtDateTime = (val) => {
  if (!val) return '—';
  const d = new Date(val);
  if (isNaN(d.getTime())) return '—';
  return d.toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
};

export const STATUS_COLORS = {
  delivered: 'success',
  completed: 'success',
  paid: 'success',
  successful: 'success',
  active: 'success',
  approved: 'success',
  published: 'success',
  accept: 'info',
  accepted: 'info',
  upcoming: 'info',
  ongoing: 'primary',
  'on-the-way': 'primary',
  pending: 'warning',
  payment_pending: 'warning',
  'low-stock': 'warning',
  draft: 'default',
  inactive: 'default',
  cancelled: 'error',
  canceled: 'error',
  returned: 'error',
  refunded: 'error',
  failed: 'error',
  'out-of-stock': 'error',
  rejected: 'error',
};

export function titleCase(str) {
  return String(str || '')
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export function buildChartOptions(theme, overrides = {}) {
  const isDark = theme.palette.mode === 'dark';
  const textColor = isDark ? '#CBD5E1' : '#475569';
  const gridColor = isDark ? 'rgba(148,163,184,0.14)' : 'rgba(148,163,184,0.22)';

  const base = {
    chart: {
      toolbar: { show: false },
      background: 'transparent',
      fontFamily: theme.typography.fontFamily || 'inherit',
      animations: { enabled: true, speed: 450 },
      zoom: { enabled: false },
    },
    colors: PALETTE,
    theme: { mode: isDark ? 'dark' : 'light' },
    grid: {
      borderColor: gridColor,
      strokeDashArray: 4,
      padding: { left: 8, right: 8, top: 4, bottom: 0 },
    },
    dataLabels: { enabled: false },
    stroke: { curve: 'smooth', width: 2.5 },
    legend: {
      position: 'top',
      horizontalAlign: 'right',
      labels: { colors: textColor },
      fontSize: '12px',
      itemMargin: { horizontal: 10, vertical: 4 },
    },
    xaxis: {
      labels: { style: { colors: textColor, fontSize: '11px' } },
      axisBorder: { show: false },
      axisTicks: { show: false },
    },
    yaxis: {
      labels: { style: { colors: textColor, fontSize: '11px' } },
    },
    tooltip: {
      theme: isDark ? 'dark' : 'light',
      shared: false,
    },
  };

  return {
    ...base,
    ...overrides,
    chart: { ...base.chart, ...(overrides.chart || {}) },
    grid: { ...base.grid, ...(overrides.grid || {}) },
    stroke: { ...base.stroke, ...(overrides.stroke || {}) },
    legend: { ...base.legend, ...(overrides.legend || {}) },
    xaxis: {
      ...base.xaxis,
      ...(overrides.xaxis || {}),
      labels: { ...base.xaxis.labels, ...(overrides.xaxis?.labels || {}) },
    },
    yaxis: Array.isArray(overrides.yaxis)
      ? overrides.yaxis
      : {
          ...base.yaxis,
          ...(overrides.yaxis || {}),
          labels: { ...base.yaxis.labels, ...(overrides.yaxis?.labels || {}) },
        },
    tooltip: { ...base.tooltip, ...(overrides.tooltip || {}) },
  };
}
