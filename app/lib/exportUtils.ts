import { Expense } from '../types';
import { format, parseISO } from 'date-fns';

export type ExportFormat = 'csv' | 'json' | 'pdf';

export interface ExportOptions {
  format: ExportFormat;
  dateFrom: string;
  dateTo: string;
  categories: string[];
  filename: string;
}

export function filterForExport(expenses: Expense[], options: Pick<ExportOptions, 'dateFrom' | 'dateTo' | 'categories'>): Expense[] {
  return expenses.filter((e) => {
    if (options.categories.length > 0 && !options.categories.includes(e.category)) return false;
    if (options.dateFrom && e.date < options.dateFrom) return false;
    if (options.dateTo && e.date > options.dateTo) return false;
    return true;
  });
}

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportCSV(expenses: Expense[], filename: string): void {
  const header = ['Date', 'Category', 'Amount', 'Description'];
  const rows = expenses.map((e) => [
    e.date,
    e.category,
    e.amount.toFixed(2),
    `"${e.description.replace(/"/g, '""')}"`,
  ]);
  const csv = [header, ...rows].map((r) => r.join(',')).join('\n');
  downloadBlob(new Blob([csv], { type: 'text/csv;charset=utf-8;' }), `${filename}.csv`);
}

export function exportJSON(expenses: Expense[], filename: string): void {
  const data = {
    exportedAt: new Date().toISOString(),
    totalRecords: expenses.length,
    totalAmount: parseFloat(expenses.reduce((s, e) => s + e.amount, 0).toFixed(2)),
    expenses: expenses.map((e) => ({
      date: e.date,
      category: e.category,
      amount: e.amount,
      description: e.description,
    })),
  };
  downloadBlob(
    new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }),
    `${filename}.json`,
  );
}

export function exportPDF(expenses: Expense[], filename: string): void {
  const total = expenses.reduce((s, e) => s + e.amount, 0);
  const generatedDate = format(new Date(), 'MMMM d, yyyy');

  const rows = expenses
    .map(
      (e) => `
    <tr>
      <td>${format(parseISO(e.date), 'MMM d, yyyy')}</td>
      <td><span class="badge badge-${e.category.toLowerCase()}">${e.category}</span></td>
      <td>${e.description}</td>
      <td class="amount">₹${e.amount.toFixed(2)}</td>
    </tr>`,
    )
    .join('');

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${filename}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #111827; background: #fff; padding: 40px; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 32px; padding-bottom: 20px; border-bottom: 2px solid #e5e7eb; }
    .title { font-size: 24px; font-weight: 700; color: #111827; }
    .subtitle { font-size: 13px; color: #6b7280; margin-top: 4px; }
    .stats { display: flex; gap: 24px; }
    .stat { text-align: right; }
    .stat-value { font-size: 20px; font-weight: 700; color: #4f46e5; }
    .stat-label { font-size: 11px; color: #9ca3af; text-transform: uppercase; letter-spacing: 0.05em; }
    table { width: 100%; border-collapse: collapse; font-size: 13px; }
    thead th { background: #f9fafb; padding: 10px 14px; text-align: left; font-weight: 600; font-size: 11px; text-transform: uppercase; letter-spacing: 0.05em; color: #6b7280; border-bottom: 1px solid #e5e7eb; }
    tbody td { padding: 10px 14px; border-bottom: 1px solid #f3f4f6; vertical-align: middle; }
    tbody tr:last-child td { border-bottom: none; }
    tbody tr:hover { background: #fafafa; }
    .amount { text-align: right; font-weight: 600; font-variant-numeric: tabular-nums; }
    .badge { display: inline-block; padding: 2px 8px; border-radius: 9999px; font-size: 11px; font-weight: 500; }
    .badge-food { background: #fff7ed; color: #c2410c; }
    .badge-transportation { background: #eff6ff; color: #1d4ed8; }
    .badge-entertainment { background: #faf5ff; color: #7e22ce; }
    .badge-shopping { background: #fdf2f8; color: #be185d; }
    .badge-bills { background: #fff1f2; color: #be123c; }
    .badge-other { background: #f9fafb; color: #374151; }
    .footer-row td { background: #f9fafb; font-weight: 700; border-top: 2px solid #e5e7eb; }
    @media print { body { padding: 20px; } }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="title">💸 Expense Report</div>
      <div class="subtitle">Generated on ${generatedDate}</div>
    </div>
    <div class="stats">
      <div class="stat">
        <div class="stat-value">${expenses.length}</div>
        <div class="stat-label">Records</div>
      </div>
      <div class="stat">
        <div class="stat-value">₹${total.toFixed(2)}</div>
        <div class="stat-label">Total</div>
      </div>
    </div>
  </div>
  <table>
    <thead>
      <tr>
        <th>Date</th>
        <th>Category</th>
        <th>Description</th>
        <th style="text-align:right">Amount</th>
      </tr>
    </thead>
    <tbody>
      ${rows}
      <tr class="footer-row">
        <td colspan="3" style="text-align:right; padding-right:14px">Total</td>
        <td class="amount">₹${total.toFixed(2)}</td>
      </tr>
    </tbody>
  </table>
</body>
</html>`;

  const win = window.open('', '_blank');
  if (win) {
    win.document.write(html);
    win.document.close();
    setTimeout(() => win.print(), 400);
  }
}
