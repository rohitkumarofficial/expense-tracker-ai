'use client';

import React, { useState } from 'react';
import { Expense, SortField, SortDirection } from '../types';
import { formatCurrency, formatDate, sortExpenses } from '../lib/utils';
import { CATEGORY_COLORS, CATEGORY_ICONS } from '../lib/constants';
import { Button } from './ui/Button';

interface ExpenseListProps {
  expenses: Expense[];
  onEdit: (expense: Expense) => void;
  onDelete: (id: string) => void;
}

function SortIcon({ active, direction }: { active: boolean; direction: SortDirection }) {
  if (!active) return <span className="text-gray-300 ml-1">↕</span>;
  return <span className="text-indigo-600 ml-1">{direction === 'asc' ? '↑' : '↓'}</span>;
}

export function ExpenseList({ expenses, onEdit, onDelete }: ExpenseListProps) {
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortDir, setSortDir] = useState<SortDirection>('desc');
  const [deleteId, setDeleteId] = useState<string | null>(null);

  function handleSort(field: SortField) {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('desc');
    }
  }

  const sorted = sortExpenses(expenses, sortField, sortDir);

  if (expenses.length === 0) {
    return (
      <div className="rounded-2xl bg-white border border-gray-100 shadow-sm p-12 text-center">
        <p className="text-4xl mb-3">📭</p>
        <p className="text-gray-500 font-medium">No expenses found</p>
        <p className="text-gray-400 text-sm mt-1">Try adjusting your filters or add a new expense</p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-white border border-gray-100 shadow-sm overflow-hidden">
      {/* Table header */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50/60">
              {(
                [
                  { field: 'date', label: 'Date' },
                  { field: null, label: 'Description' },
                  { field: 'category', label: 'Category' },
                  { field: 'amount', label: 'Amount' },
                ] as const
              ).map(({ field, label }) => (
                <th
                  key={label}
                  onClick={field ? () => handleSort(field) : undefined}
                  className={`px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 ${
                    field ? 'cursor-pointer select-none hover:text-gray-800' : ''
                  } ${label === 'Amount' ? 'text-right' : ''}`}
                >
                  {label}
                  {field && <SortIcon active={sortField === field} direction={sortDir} />}
                </th>
              ))}
              <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-gray-500">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {sorted.map((expense) => {
              const color = CATEGORY_COLORS[expense.category];
              const icon = CATEGORY_ICONS[expense.category];
              return (
                <tr key={expense.id} className="hover:bg-gray-50/50 transition-colors group">
                  <td className="px-4 py-3.5 text-sm text-gray-600 whitespace-nowrap">
                    {formatDate(expense.date)}
                  </td>
                  <td className="px-4 py-3.5 text-sm text-gray-900 max-w-xs">
                    <span className="truncate block">{expense.description}</span>
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium"
                      style={{
                        backgroundColor: `${color}18`,
                        color,
                      }}
                    >
                      {icon} {expense.category}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-sm font-semibold text-gray-900 text-right whitespace-nowrap">
                    {formatCurrency(expense.amount)}
                  </td>
                  <td className="px-4 py-3.5 text-right whitespace-nowrap">
                    <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => onEdit(expense)}
                        className="rounded-lg p-1.5 text-gray-400 hover:bg-indigo-50 hover:text-indigo-600 transition-colors"
                        title="Edit"
                      >
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                      {deleteId === expense.id ? (
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => { onDelete(expense.id); setDeleteId(null); }}
                            className="rounded-lg px-2 py-1 text-xs bg-red-600 text-white hover:bg-red-700 transition-colors"
                          >
                            Confirm
                          </button>
                          <button
                            onClick={() => setDeleteId(null)}
                            className="rounded-lg px-2 py-1 text-xs bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setDeleteId(expense.id)}
                          className="rounded-lg p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                          title="Delete"
                        >
                          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="border-t border-gray-100 px-4 py-2.5 text-xs text-gray-400">
        Showing {sorted.length} expense{sorted.length !== 1 ? 's' : ''}
      </div>
    </div>
  );
}
