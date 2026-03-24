'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { Expense, Category } from '../types';
import { CATEGORIES, CATEGORY_ICONS, CATEGORY_COLORS } from '../lib/constants';
import { format, parseISO } from 'date-fns';
import { ExportFormat, filterForExport, exportCSV, exportJSON, exportPDF } from '../lib/exportUtils';
import { Button } from './ui/Button';

interface ExportModalProps {
  open: boolean;
  onClose: () => void;
  expenses: Expense[];
}

const FORMAT_OPTIONS: { id: ExportFormat; label: string; description: string; icon: string }[] = [
  { id: 'csv', label: 'CSV', description: 'Spreadsheet compatible', icon: '📊' },
  { id: 'json', label: 'JSON', description: 'Raw structured data', icon: '{}' },
  { id: 'pdf', label: 'PDF', description: 'Printable report', icon: '🖨️' },
];

export function ExportModal({ open, onClose, expenses }: ExportModalProps) {
  const [exportFormat, setExportFormat] = useState<ExportFormat>('csv');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<Category[]>([]);
  const [filename, setFilename] = useState('');
  const [loading, setLoading] = useState(false);
  const [showAll, setShowAll] = useState(false);

  // Reset state when opened
  useEffect(() => {
    if (open) {
      setExportFormat('csv');
      setDateFrom('');
      setDateTo('');
      setSelectedCategories([]);
      setFilename(`expenses_${format(new Date(), 'yyyy-MM-dd')}`);
      setLoading(false);
      setShowAll(false);
    }
  }, [open]);

  const filteredExpenses = useMemo(
    () => filterForExport(expenses, { dateFrom, dateTo, categories: selectedCategories }),
    [expenses, dateFrom, dateTo, selectedCategories],
  );

  const totalAmount = useMemo(
    () => filteredExpenses.reduce((s, e) => s + e.amount, 0),
    [filteredExpenses],
  );

  const previewRows = showAll ? filteredExpenses : filteredExpenses.slice(0, 8);
  const hasMore = filteredExpenses.length > 8 && !showAll;

  function toggleCategory(cat: Category) {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat],
    );
  }

  function selectAllCategories() {
    setSelectedCategories([]);
  }

  async function handleExport() {
    if (filteredExpenses.length === 0) return;
    setLoading(true);
    await new Promise((r) => setTimeout(r, 700));
    const name = filename.trim() || 'expenses';
    if (exportFormat === 'csv') exportCSV(filteredExpenses, name);
    else if (exportFormat === 'json') exportJSON(filteredExpenses, name);
    else exportPDF(filteredExpenses, name);
    setLoading(false);
    onClose();
  }

  if (!open) return null;

  const allSelected = selectedCategories.length === 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-3xl max-h-[90vh] flex flex-col rounded-2xl bg-white shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50">
              <svg className="h-5 w-5 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Export Data</h2>
              <p className="text-xs text-gray-400">{expenses.length} total records available</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto">
          <div className="px-6 py-5 space-y-6">

            {/* Format Selector */}
            <section>
              <h3 className="text-sm font-semibold text-gray-700 mb-3">Export Format</h3>
              <div className="grid grid-cols-3 gap-3">
                {FORMAT_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => setExportFormat(opt.id)}
                    className={`flex flex-col items-center gap-1.5 rounded-xl border-2 px-4 py-3 text-center transition-all ${
                      exportFormat === opt.id
                        ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                        : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    <span className="text-2xl">{opt.icon}</span>
                    <span className="text-sm font-semibold">{opt.label}</span>
                    <span className="text-xs text-gray-400">{opt.description}</span>
                  </button>
                ))}
              </div>
            </section>

            {/* Filters */}
            <section>
              <h3 className="text-sm font-semibold text-gray-700 mb-3">Filters</h3>
              <div className="space-y-4">
                {/* Date Range */}
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-2">Date Range</label>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-gray-400 mb-1">From</label>
                      <input
                        type="date"
                        value={dateFrom}
                        max={dateTo || undefined}
                        onChange={(e) => setDateFrom(e.target.value)}
                        className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-400 mb-1">To</label>
                      <input
                        type="date"
                        value={dateTo}
                        min={dateFrom || undefined}
                        onChange={(e) => setDateTo(e.target.value)}
                        className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                      />
                    </div>
                  </div>
                </div>

                {/* Categories */}
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-2">Categories</label>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={selectAllCategories}
                      className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-all ${
                        allSelected
                          ? 'border-indigo-500 bg-indigo-500 text-white'
                          : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'
                      }`}
                    >
                      All Categories
                    </button>
                    {CATEGORIES.map((cat) => {
                      const active = selectedCategories.includes(cat);
                      const color = CATEGORY_COLORS[cat];
                      return (
                        <button
                          key={cat}
                          onClick={() => toggleCategory(cat)}
                          className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-all ${
                            active
                              ? 'border-transparent text-white'
                              : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'
                          }`}
                          style={active ? { backgroundColor: color, borderColor: color } : {}}
                        >
                          <span>{CATEGORY_ICONS[cat]}</span>
                          {cat}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </section>

            {/* Filename */}
            <section>
              <h3 className="text-sm font-semibold text-gray-700 mb-3">Filename</h3>
              <div className="flex items-center gap-0">
                <input
                  type="text"
                  value={filename}
                  onChange={(e) => setFilename(e.target.value)}
                  placeholder="expenses"
                  className="flex-1 rounded-l-lg border border-r-0 border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                />
                <span className="rounded-r-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-500">
                  .{exportFormat}
                </span>
              </div>
            </section>

            {/* Preview */}
            <section>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-gray-700">Preview</h3>
                <div className="flex items-center gap-3 text-xs text-gray-500">
                  <span className={`font-semibold ${filteredExpenses.length === 0 ? 'text-red-500' : 'text-indigo-600'}`}>
                    {filteredExpenses.length} record{filteredExpenses.length !== 1 ? 's' : ''}
                  </span>
                  <span>·</span>
                  <span className="font-semibold text-gray-700">
                    ₹{totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </div>
              </div>

              {filteredExpenses.length === 0 ? (
                <div className="rounded-xl border-2 border-dashed border-gray-200 py-10 text-center">
                  <p className="text-2xl mb-2">🔍</p>
                  <p className="text-sm text-gray-500 font-medium">No records match your filters</p>
                  <p className="text-xs text-gray-400 mt-1">Try adjusting the date range or categories</p>
                </div>
              ) : (
                <div className="rounded-xl border border-gray-200 overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="bg-gray-50 border-b border-gray-200">
                          <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Date</th>
                          <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Category</th>
                          <th className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Description</th>
                          <th className="px-4 py-2.5 text-right text-xs font-semibold text-gray-500 uppercase tracking-wide">Amount</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {previewRows.map((e) => (
                          <tr key={e.id} className="hover:bg-gray-50 transition-colors">
                            <td className="px-4 py-2.5 text-gray-600 whitespace-nowrap">
                              {format(parseISO(e.date), 'MMM d, yyyy')}
                            </td>
                            <td className="px-4 py-2.5">
                              <span
                                className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium"
                                style={{
                                  backgroundColor: `${CATEGORY_COLORS[e.category]}18`,
                                  color: CATEGORY_COLORS[e.category],
                                }}
                              >
                                {CATEGORY_ICONS[e.category]} {e.category}
                              </span>
                            </td>
                            <td className="px-4 py-2.5 text-gray-700 max-w-[180px] truncate">{e.description}</td>
                            <td className="px-4 py-2.5 text-right font-semibold text-gray-900 tabular-nums">
                              ₹{e.amount.toFixed(2)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {hasMore && (
                    <button
                      onClick={() => setShowAll(true)}
                      className="w-full border-t border-gray-200 py-2.5 text-xs font-medium text-indigo-600 hover:bg-indigo-50 transition-colors"
                    >
                      Show all {filteredExpenses.length} records ↓
                    </button>
                  )}
                </div>
              )}
            </section>

          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-gray-100 px-6 py-4 flex-shrink-0 bg-gray-50/50">
          <div className="text-xs text-gray-400">
            {filteredExpenses.length > 0
              ? `Exporting as ${filename.trim() || 'expenses'}.${exportFormat}`
              : 'No records to export'}
          </div>
          <div className="flex items-center gap-3">
            <Button variant="secondary" size="sm" onClick={onClose} disabled={loading}>
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={handleExport}
              disabled={filteredExpenses.length === 0}
              loading={loading}
            >
              {loading ? 'Exporting…' : (
                <span className="flex items-center gap-1.5">
                  Export {filteredExpenses.length} record{filteredExpenses.length !== 1 ? 's' : ''}
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                </span>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
