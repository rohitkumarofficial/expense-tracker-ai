'use client';

import React, { useState } from 'react';
import { useExpenses } from '../hooks/useExpenses';
import { Expense, ExpenseFilters } from '../types';
import { filterExpenses } from '../lib/utils';
import { SummaryCards } from './SummaryCards';
import { Charts } from './Charts';
import { ExpenseFiltersBar } from './ExpenseFilters';
import { ExpenseList } from './ExpenseList';
import { ExpenseForm } from './ExpenseForm';
import { ExportModal } from './ExportModal';
import { Modal } from './ui/Modal';
import { Button } from './ui/Button';

export function AppShell() {
  const { expenses, hydrated, addExpense, updateExpense, deleteExpense, loadSample } = useExpenses();
  const [modalOpen, setModalOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Expense | null>(null);
  const [filters, setFilters] = useState<ExpenseFilters>({
    search: '',
    category: 'All',
    dateFrom: '',
    dateTo: '',
  });

  const filtered = filterExpenses(expenses, filters);

  function openAdd() {
    setEditTarget(null);
    setModalOpen(true);
  }

  function openEdit(expense: Expense) {
    setEditTarget(expense);
    setModalOpen(true);
  }

  function handleSubmit(data: Omit<Expense, 'id' | 'createdAt'>) {
    if (editTarget) {
      updateExpense(editTarget.id, data);
    } else {
      addExpense(data);
    }
    setModalOpen(false);
  }

  if (!hydrated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-gray-400 text-sm animate-pulse">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">💸</span>
            <div>
              <h1 className="text-lg font-bold text-gray-900 leading-tight">ExpenseTracker</h1>
              <p className="text-xs text-gray-400 hidden sm:block">Personal finance made simple</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {expenses.length === 0 && (
              <Button variant="secondary" size="sm" onClick={loadSample}>
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                <span className="hidden sm:inline">Load Sample Data</span>
              </Button>
            )}
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setExportOpen(true)}
              disabled={expenses.length === 0}
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              <span className="hidden sm:inline">Export Data</span>
            </Button>
            <Button size="sm" onClick={openAdd}>
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Add Expense
            </Button>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="mx-auto max-w-6xl px-4 sm:px-6 py-6 flex flex-col gap-6">
        {expenses.length === 0 && (
          <div className="rounded-2xl border-2 border-dashed border-gray-200 bg-white p-12 text-center">
            <p className="text-4xl mb-3">📊</p>
            <p className="text-gray-700 font-semibold text-lg">No expenses yet</p>
            <p className="text-gray-400 text-sm mt-1 mb-5">
              Add your first expense or load sample data to see the dashboard in action.
            </p>
            <div className="flex justify-center gap-3">
              <Button variant="secondary" onClick={loadSample}>
                Load Sample Data
              </Button>
              <Button onClick={openAdd}>Add Expense</Button>
            </div>
          </div>
        )}

        {expenses.length > 0 && (
          <>
            <SummaryCards expenses={expenses} />
            <Charts expenses={expenses} />
          </>
        )}

        {/* Expenses section */}
        {expenses.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-semibold text-gray-900">Transactions</h2>
            </div>
            <div className="flex flex-col gap-4">
              <ExpenseFiltersBar filters={filters} onChange={setFilters} />
              <ExpenseList expenses={filtered} onEdit={openEdit} onDelete={deleteExpense} />
            </div>
          </section>
        )}
      </main>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editTarget ? 'Edit Expense' : 'New Expense'}
      >
        <ExpenseForm
          onSubmit={handleSubmit}
          onCancel={() => setModalOpen(false)}
          initial={editTarget ?? undefined}
        />
      </Modal>

      <ExportModal
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        expenses={expenses}
      />
    </div>
  );
}
