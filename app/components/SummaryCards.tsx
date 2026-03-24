'use client';

import React from 'react';
import { Expense } from '../types';
import { computeSummary, formatCurrency } from '../lib/utils';
import { CATEGORY_ICONS } from '../lib/constants';
import { format } from 'date-fns';

interface SummaryCardsProps {
  expenses: Expense[];
}

export function SummaryCards({ expenses }: SummaryCardsProps) {
  const { total, monthly, byCategory, topCategory } = computeSummary(expenses);
  const currentMonth = format(new Date(), 'MMMM yyyy');

  const cards = [
    {
      label: 'Total Expenses',
      value: formatCurrency(total),
      sub: `${expenses.length} transaction${expenses.length !== 1 ? 's' : ''}`,
      icon: '💰',
      color: 'from-indigo-500 to-indigo-600',
    },
    {
      label: currentMonth,
      value: formatCurrency(monthly),
      sub: 'This month',
      icon: '📅',
      color: 'from-violet-500 to-violet-600',
    },
    {
      label: 'Top Category',
      value: topCategory ?? '—',
      sub: topCategory ? formatCurrency(byCategory[topCategory]) : 'No expenses yet',
      icon: topCategory ? CATEGORY_ICONS[topCategory as keyof typeof CATEGORY_ICONS] : '📊',
      color: 'from-pink-500 to-pink-600',
    },
    {
      label: 'Categories',
      value: String(Object.keys(byCategory).length),
      sub: `of 6 used`,
      icon: '🗂️',
      color: 'from-orange-500 to-orange-600',
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className="rounded-2xl bg-white p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
        >
          <div className="flex items-start justify-between mb-3">
            <p className="text-sm font-medium text-gray-500">{card.label}</p>
            <span className="text-xl">{card.icon}</span>
          </div>
          <p className="text-2xl font-bold text-gray-900 truncate">{card.value}</p>
          <p className="text-xs text-gray-400 mt-1">{card.sub}</p>
        </div>
      ))}
    </div>
  );
}
