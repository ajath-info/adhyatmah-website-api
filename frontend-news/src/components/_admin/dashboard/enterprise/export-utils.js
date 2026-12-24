import * as XLSX from 'xlsx';

function csvCell(v) {
  const s = String(v ?? '');
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function exportRowsToCsv(filename, columns, rows) {
  const header = columns.map((c) => csvCell(c.label)).join(',');
  const lines = (rows || []).map((row) => columns.map((c) => csvCell(row[c.key])).join(','));
  const blob = new Blob([`${header}\n${lines.join('\n')}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportRowsToExcel(filename, columns, rows, sheetName = 'Report') {
  const formatted = (rows || []).map((row) => {
    const obj = {};
    for (const c of columns) obj[c.label] = row[c.key] ?? '';
    return obj;
  });
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(formatted);
  XLSX.utils.book_append_sheet(wb, ws, sheetName.slice(0, 31));
  XLSX.writeFile(wb, filename.endsWith('.xlsx') ? filename : `${filename}.xlsx`);
}

export function exportWorkbook(filename, sheets = []) {
  const wb = XLSX.utils.book_new();
  for (const s of sheets) {
    if (!s || !Array.isArray(s.rows) || !s.rows.length) continue;
    const ws = XLSX.utils.json_to_sheet(s.rows);
    XLSX.utils.book_append_sheet(wb, ws, String(s.name || 'Sheet').slice(0, 31));
  }
  if (!wb.SheetNames.length) {
    const ws = XLSX.utils.json_to_sheet([{ Info: 'No data for selected filters' }]);
    XLSX.utils.book_append_sheet(wb, ws, 'Summary');
  }
  XLSX.writeFile(wb, filename.endsWith('.xlsx') ? filename : `${filename}.xlsx`);
}

export function printDashboard() {
  if (typeof window !== 'undefined') window.print();
}
