'use client';

import React, { useState, useEffect } from 'react';
import { Expense, Category } from '../types';
import { CATEGORIES } from '../lib/constants';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Select } from './ui/Select';
import { format } from 'date-fns';

interface FormData {
  date: string;
  amount: string;
  category: Category;
  description: string;
}

interface FormErrors {
  date?: string;
  amount?: string;
  category?: string;
  description?: string;
}

interface ExpenseFormProps {
  onSubmit: (data: Omit<Expense, 'id' | 'createdAt'>) => void;
  onCancel: () => void;
  initial?: Expense;
}

export function ExpenseForm({ onSubmit, onCancel, initial }: ExpenseFormProps) {
  const [form, setForm] = useState<FormData>({
    date: initial?.date ?? format(new Date(), 'yyyy-MM-dd'),
    amount: initial ? String(initial.amount) : '',
    category: initial?.category ?? 'Food',
    description: initial?.description ?? '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);

  function validate(): boolean {
    const e: FormErrors = {};
    if (!form.date) e.date = 'Date is required';
    if (!form.amount || isNaN(Number(form.amount)) || Number(form.amount) <= 0)
      e.amount = 'Enter a valid positive amount';
    if (!form.description.trim()) e.description = 'Description is required';
    if (form.description.trim().length > 120)
      e.description = 'Description must be 120 characters or less';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 200));
    onSubmit({
      date: form.date,
      amount: parseFloat(parseFloat(form.amount).toFixed(2)),
      category: form.category,
      description: form.description.trim(),
    });
    setSubmitting(false);
  }

  const categoryOptions = CATEGORIES.map((c) => ({ value: c, label: c }));

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-4">
        <Input
          label="Date"
          type="date"
          value={form.date}
          max={format(new Date(), 'yyyy-MM-dd')}
          onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
          error={errors.date}
        />
        <Input
          label="Amount (₹)"
          type="number"
          step="0.01"
          min="0.01"
          placeholder="0.00"
          value={form.amount}
          onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
          error={errors.amount}
        />
      </div>
      <Select
        label="Category"
        value={form.category}
        options={categoryOptions}
        onChange={(e) => setForm((f) => ({ ...f, category: e.target.value as Category }))}
        error={errors.category}
      />
      <Input
        label="Description"
        type="text"
        placeholder="What did you spend on?"
        value={form.description}
        onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
        error={errors.description}
      />
      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" loading={submitting}>
          {initial ? 'Save Changes' : 'Add Expense'}
        </Button>
      </div>
    </form>
  );
}
