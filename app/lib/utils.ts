import { Expense, ExpenseFilters, SortField, SortDirection, Category } from '../types';
import { CATEGORY_COLORS } from './constants';
import { format, parseISO, isWithinInterval, startOfDay, endOfDay } from 'date-fns';

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(dateStr: string): string {
  return format(parseISO(dateStr), 'MMM d, yyyy');
}

export function filterExpenses(expenses: Expense[], filters: ExpenseFilters): Expense[] {
  return expenses.filter((e) => {
    if (filters.category !== 'All' && e.category !== filters.category) return false;

    if (filters.search) {
      const q = filters.search.toLowerCase();
      if (!e.description.toLowerCase().includes(q) && !e.category.toLowerCase().includes(q)) {
        return false;
      }
    }

    if (filters.dateFrom) {
      const from = startOfDay(parseISO(filters.dateFrom));
      const expDate = parseISO(e.date);
      if (expDate < from) return false;
    }

    if (filters.dateTo) {
      const to = endOfDay(parseISO(filters.dateTo));
      const expDate = parseISO(e.date);
      if (expDate > to) return false;
    }

    return true;
  });
}

export function sortExpenses(
  expenses: Expense[],
  field: SortField,
  direction: SortDirection,
): Expense[] {
  return [...expenses].sort((a, b) => {
    let cmp = 0;
    if (field === 'date') cmp = a.date.localeCompare(b.date);
    else if (field === 'amount') cmp = a.amount - b.amount;
    else if (field === 'category') cmp = a.category.localeCompare(b.category);
    return direction === 'asc' ? cmp : -cmp;
  });
}

export function computeSummary(expenses: Expense[]) {
  const total = expenses.reduce((s, e) => s + e.amount, 0);

  const now = new Date();
  const monthStr = format(now, 'yyyy-MM');
  const monthly = expenses
    .filter((e) => e.date.startsWith(monthStr))
    .reduce((s, e) => s + e.amount, 0);

  const byCategory: Record<string, number> = {};
  for (const e of expenses) {
    byCategory[e.category] = (byCategory[e.category] ?? 0) + e.amount;
  }

  const topCategory =
    Object.entries(byCategory).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;

  return { total, monthly, byCategory, topCategory };
}

export function categoryChartData(byCategory: Record<string, number>) {
  return Object.entries(byCategory).map(([name, value]) => ({
    name,
    value: parseFloat(value.toFixed(2)),
    color: CATEGORY_COLORS[name as Category] ?? '#6b7280',
  }));
}

export function monthlyChartData(expenses: Expense[]) {
  const map: Record<string, number> = {};
  for (const e of expenses) {
    const month = e.date.slice(0, 7); // YYYY-MM
    map[month] = (map[month] ?? 0) + e.amount;
  }
  return Object.entries(map)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-6)
    .map(([month, amount]) => ({
      month: format(parseISO(`${month}-01`), 'MMM yy'),
      amount: parseFloat(amount.toFixed(2)),
    }));
}

export function exportToCSV(expenses: Expense[]): void {
  const header = ['Date', 'Description', 'Category', 'Amount'];
  const rows = expenses.map((e) => [
    e.date,
    `"${e.description.replace(/"/g, '""')}"`,
    e.category,
    e.amount.toFixed(2),
  ]);
  const csv = [header, ...rows].map((r) => r.join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `expenses_${format(new Date(), 'yyyy-MM-dd')}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
