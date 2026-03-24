# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Start development server at http://localhost:3000
npm run build    # Production build (also type-checks)
npm run lint     # ESLint
```

## Architecture

Single-page Next.js 14 App Router app. All logic lives under `app/`:

- **`types/index.ts`** — shared TypeScript types (`Expense`, `Category`, `ExpenseFilters`, sort types)
- **`lib/constants.ts`** — category lists, colors, emoji icons, localStorage key
- **`lib/storage.ts`** — read/write expenses to `localStorage`
- **`lib/utils.ts`** — pure functions: filter, sort, compute summary stats, chart data, CSV export
- **`hooks/useExpenses.ts`** — `useExpenses()` hook: loads from localStorage on mount, exposes `addExpense / updateExpense / deleteExpense`
- **`components/AppShell.tsx`** — top-level client component; owns modal state, filter state, and wires everything together
- **`components/`** — UI split into `SummaryCards`, `Charts`, `ExpenseList`, `ExpenseFilters`, `ExpenseForm`, and primitive `ui/` components (`Button`, `Input`, `Select`, `Modal`)

Data flow: `useExpenses` → `AppShell` → child components (props down, callbacks up). No external state library.

Charts use **Recharts** (PieChart for categories, BarChart for monthly trend). Dates handled with **date-fns**. IDs generated with **uuid v4**.

All data persists in `localStorage` under the key defined in `lib/constants.ts`. No backend.
