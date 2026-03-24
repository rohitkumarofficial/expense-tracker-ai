'use client';

import React from 'react';
import { ExpenseFilters, Category } from '../types';
import { CATEGORIES } from '../lib/constants';
import { Input } from './ui/Input';
import { Select } from './ui/Select';
import { Button } from './ui/Button';

interface ExpenseFiltersProps {
  filters: ExpenseFilters;
  onChange: (filters: ExpenseFilters) => void;
}

const categoryOptions = [
  { value: 'All', label: 'All Categories' },
  ...CATEGORIES.map((c) => ({ value: c, label: c })),
];

export function ExpenseFiltersBar({ filters, onChange }: ExpenseFiltersProps) {
  const hasActive =
    filters.search || filters.category !== 'All' || filters.dateFrom || filters.dateTo;

  function reset() {
    onChange({ search: '', category: 'All', dateFrom: '', dateTo: '' });
  }

  return (
    <div className="flex flex-wrap gap-3 items-end">
      <div className="flex-1 min-w-48">
        <Input
          placeholder="Search expenses..."
          value={filters.search}
          onChange={(e) => onChange({ ...filters, search: e.target.value })}
        />
      </div>
      <Select
        value={filters.category}
        options={categoryOptions}
        onChange={(e) => onChange({ ...filters, category: e.target.value as Category | 'All' })}
        className="min-w-40"
      />
      <Input
        type="date"
        value={filters.dateFrom}
        onChange={(e) => onChange({ ...filters, dateFrom: e.target.value })}
        className="w-36"
        placeholder="From"
      />
      <Input
        type="date"
        value={filters.dateTo}
        onChange={(e) => onChange({ ...filters, dateTo: e.target.value })}
        className="w-36"
        placeholder="To"
      />
      {hasActive && (
        <Button variant="ghost" size="sm" onClick={reset}>
          Clear
        </Button>
      )}
    </div>
  );
}
