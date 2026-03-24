import { Expense, Category } from '../types';
import { v4 as uuidv4 } from 'uuid';
import { format, subMonths, subDays } from 'date-fns';

function d(daysAgo: number) {
  return format(subDays(new Date(), daysAgo), 'yyyy-MM-dd');
}

const raw: Omit<Expense, 'id' | 'createdAt'>[] = [
  // This month
  { date: d(1),  amount: 12.50,  category: 'Food',           description: 'Lunch at Chipotle' },
  { date: d(2),  amount: 4.75,   category: 'Food',           description: 'Morning coffee' },
  { date: d(3),  amount: 89.99,  category: 'Shopping',       description: 'New sneakers' },
  { date: d(4),  amount: 35.00,  category: 'Transportation', description: 'Uber to airport' },
  { date: d(5),  amount: 14.99,  category: 'Entertainment',  description: 'Netflix subscription' },
  { date: d(6),  amount: 62.40,  category: 'Bills',          description: 'Electric bill' },
  { date: d(7),  amount: 27.80,  category: 'Food',           description: 'Groceries — Trader Joe\'s' },
  { date: d(8),  amount: 9.99,   category: 'Entertainment',  description: 'Spotify premium' },
  { date: d(9),  amount: 45.00,  category: 'Transportation', description: 'Monthly bus pass' },
  { date: d(10), amount: 18.30,  category: 'Food',           description: 'Sushi takeout' },
  { date: d(12), amount: 120.00, category: 'Bills',          description: 'Internet bill' },
  { date: d(13), amount: 55.60,  category: 'Shopping',       description: 'Amazon — home supplies' },
  { date: d(14), amount: 7.50,   category: 'Food',           description: 'Bagel & coffee' },
  { date: d(15), amount: 22.00,  category: 'Entertainment',  description: 'Movie tickets' },

  // Last month
  { date: d(32), amount: 310.00, category: 'Bills',          description: 'Rent contribution' },
  { date: d(34), amount: 48.20,  category: 'Food',           description: 'Weekly groceries' },
  { date: d(36), amount: 15.00,  category: 'Transportation', description: 'Parking' },
  { date: d(38), amount: 99.00,  category: 'Shopping',       description: 'Clothes — H&M' },
  { date: d(40), amount: 32.50,  category: 'Entertainment',  description: 'Concert ticket' },
  { date: d(42), amount: 8.99,   category: 'Food',           description: 'Breakfast diner' },
  { date: d(44), amount: 60.00,  category: 'Bills',          description: 'Phone plan' },
  { date: d(46), amount: 19.99,  category: 'Entertainment',  description: 'Video game DLC' },
  { date: d(48), amount: 24.00,  category: 'Transportation', description: 'Gas' },
  { date: d(50), amount: 11.50,  category: 'Food',           description: 'Pizza slice & soda' },

  // 2 months ago
  { date: d(62), amount: 310.00, category: 'Bills',          description: 'Rent contribution' },
  { date: d(64), amount: 75.00,  category: 'Shopping',       description: 'Bookstore haul' },
  { date: d(66), amount: 52.30,  category: 'Food',           description: 'Grocery run' },
  { date: d(68), amount: 14.99,  category: 'Entertainment',  description: 'Netflix subscription' },
  { date: d(70), amount: 30.00,  category: 'Transportation', description: 'Lyft rides' },
  { date: d(72), amount: 88.00,  category: 'Bills',          description: 'Electric bill' },
  { date: d(74), amount: 9.99,   category: 'Entertainment',  description: 'Spotify premium' },
  { date: d(76), amount: 20.00,  category: 'Food',           description: 'Thai takeout' },

  // 3 months ago
  { date: d(93), amount: 310.00, category: 'Bills',          description: 'Rent contribution' },
  { date: d(95), amount: 45.00,  category: 'Food',           description: 'Groceries' },
  { date: d(97), amount: 60.00,  category: 'Entertainment',  description: 'Theatre tickets' },
  { date: d(99), amount: 110.00, category: 'Shopping',       description: 'Winter jacket' },
  { date: d(101),amount: 28.00,  category: 'Transportation', description: 'Train ticket' },
  { date: d(103),amount: 55.00,  category: 'Bills',          description: 'Internet bill' },
  { date: d(105),amount: 13.50,  category: 'Food',           description: 'Sandwich & juice' },
  { date: d(107),amount: 40.00,  category: 'Other',          description: 'Gym day pass x4' },

  // 4 months ago
  { date: d(124),amount: 310.00, category: 'Bills',          description: 'Rent contribution' },
  { date: d(126),amount: 95.00,  category: 'Shopping',       description: 'Desk lamp & organiser' },
  { date: d(128),amount: 22.80,  category: 'Food',           description: 'Brunch with friends' },
  { date: d(130),amount: 14.99,  category: 'Entertainment',  description: 'Netflix subscription' },
  { date: d(132),amount: 50.00,  category: 'Transportation', description: 'Airport taxi' },
  { date: d(134),amount: 9.99,   category: 'Entertainment',  description: 'Spotify premium' },
  { date: d(136),amount: 37.00,  category: 'Bills',          description: 'Water bill' },
  { date: d(138),amount: 18.00,  category: 'Other',          description: 'Charity donation' },

  // 5 months ago
  { date: d(155),amount: 310.00, category: 'Bills',          description: 'Rent contribution' },
  { date: d(157),amount: 65.40,  category: 'Food',           description: 'Weekly groceries' },
  { date: d(159),amount: 29.99,  category: 'Entertainment',  description: 'Board game' },
  { date: d(161),amount: 40.00,  category: 'Transportation', description: 'Car fuel' },
  { date: d(163),amount: 130.00, category: 'Shopping',       description: 'Running shoes' },
  { date: d(165),amount: 60.00,  category: 'Bills',          description: 'Electric bill' },
  { date: d(167),amount: 10.00,  category: 'Other',          description: 'Magazine subscription' },
];

export function generateSampleExpenses(): Expense[] {
  return raw.map((r) => ({
    ...r,
    id: uuidv4(),
    createdAt: new Date().toISOString(),
  }));
}
