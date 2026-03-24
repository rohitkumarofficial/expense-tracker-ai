'use client';

import { useState, useEffect, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Expense } from '../types';
import { loadExpenses, saveExpenses } from '../lib/storage';
import { generateSampleExpenses } from '../lib/seedData';

export function useExpenses() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setExpenses(loadExpenses());
    setHydrated(true);
  }, []);

  const addExpense = useCallback(
    (data: Omit<Expense, 'id' | 'createdAt'>) => {
      const newExpense: Expense = {
        ...data,
        id: uuidv4(),
        createdAt: new Date().toISOString(),
      };
      setExpenses((prev) => {
        const updated = [newExpense, ...prev];
        saveExpenses(updated);
        return updated;
      });
    },
    [],
  );

  const updateExpense = useCallback((id: string, data: Omit<Expense, 'id' | 'createdAt'>) => {
    setExpenses((prev) => {
      const updated = prev.map((e) => (e.id === id ? { ...e, ...data } : e));
      saveExpenses(updated);
      return updated;
    });
  }, []);

  const deleteExpense = useCallback((id: string) => {
    setExpenses((prev) => {
      const updated = prev.filter((e) => e.id !== id);
      saveExpenses(updated);
      return updated;
    });
  }, []);

  const loadSample = useCallback(() => {
    const sample = generateSampleExpenses();
    saveExpenses(sample);
    setExpenses(sample);
  }, []);

  return { expenses, hydrated, addExpense, updateExpense, deleteExpense, loadSample };
}
