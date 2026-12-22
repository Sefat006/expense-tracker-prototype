import { DailyExpenseSummary, Expense } from '../types/models';
import { getLocalDateISO } from '../utils/dateHelpers';
import { getDb, initDatabase, isWebPlatform } from './database';
import { webStore } from './webStorageAdapter';

export interface AddExpenseInput {
  tracker_id: number;
  title: string;
  amount: number;
  expense_date?: string;
  note?: string;
}

export async function addExpense(input: AddExpenseInput): Promise<Expense> {
  await initDatabase();

  const amount = Math.max(0, Number(input.amount) || 0);
  const expenseDate = input.expense_date || getLocalDateISO();
  const now = new Date().toISOString();

  if (isWebPlatform()) {
    const expenses = webStore.getExpenses();
    const nextId = expenses.reduce((m, e) => Math.max(m, e.id), 0) + 1;
    const item: Expense = {
      id: nextId,
      tracker_id: input.tracker_id,
      title: input.title.trim(),
      amount,
      expense_date: expenseDate,
      note: input.note?.trim() || null,
      created_at: now,
    };
    expenses.unshift(item);
    webStore.setExpenses(expenses);
    return item;
  }

  const db = await getDb();
  const res = await db.runAsync(
    `INSERT INTO expenses (tracker_id, title, amount, expense_date, note)
     VALUES (?, ?, ?, ?, ?)`,
    [
      input.tracker_id,
      input.title.trim(),
      amount,
      expenseDate,
      input.note?.trim() || null,
    ]
  );

  const row = await db.getFirstAsync<Expense>('SELECT * FROM expenses WHERE id = ?', [
    Number(res.lastInsertRowId),
  ]);
  if (!row) throw new Error('Failed to add expense.');
  return row;
}

export async function deleteExpense(expenseId: number): Promise<void> {
  await initDatabase();

  if (isWebPlatform()) {
    const next = webStore.getExpenses().filter((e) => e.id !== expenseId);
    webStore.setExpenses(next);
    return;
  }

  const db = await getDb();
  await db.runAsync('DELETE FROM expenses WHERE id = ?', [expenseId]);
}

export async function getTotalSpentByTracker(trackerId: number): Promise<number> {
  await initDatabase();

  if (isWebPlatform()) {
    return webStore
      .getExpenses()
      .filter((e) => e.tracker_id === trackerId)
      .reduce((sum, e) => sum + e.amount, 0);
  }

  const db = await getDb();
  const row = await db.getFirstAsync<{ total: number | null }>(
    'SELECT SUM(amount) as total FROM expenses WHERE tracker_id = ?',
    [trackerId]
  );
  return Number(row?.total || 0);
}

export async function getExpensesByDate(
  trackerId: number,
  dateISO: string
): Promise<Expense[]> {
  await initDatabase();

  if (isWebPlatform()) {
    return webStore
      .getExpenses()
      .filter((e) => e.tracker_id === trackerId && e.expense_date === dateISO)
      .sort((a, b) => b.id - a.id);
  }

  const db = await getDb();
  return db.getAllAsync<Expense>(
    `SELECT * FROM expenses
     WHERE tracker_id = ? AND expense_date = ?
     ORDER BY id DESC`,
    [trackerId, dateISO]
  );
}

/**
 * Average নয়—প্রতিটি তারিখের আসল মোট খরচ (History স্ক্রিনের জন্য)
 */
export async function getDailyExpenseSummaries(
  trackerId: number
): Promise<DailyExpenseSummary[]> {
  await initDatabase();

  if (isWebPlatform()) {
    const map = new Map<string, { total: number; count: number }>();
    for (const e of webStore.getExpenses()) {
      if (e.tracker_id !== trackerId) continue;
      const cur = map.get(e.expense_date) || { total: 0, count: 0 };
      cur.total += e.amount;
      cur.count += 1;
      map.set(e.expense_date, cur);
    }
    return Array.from(map.entries())
      .map(([expense_date, v]) => ({
        expense_date,
        daily_total: v.total,
        item_count: v.count,
      }))
      .sort((a, b) => b.expense_date.localeCompare(a.expense_date));
  }

  const db = await getDb();
  return db.getAllAsync<DailyExpenseSummary>(
    `SELECT
       expense_date,
       SUM(amount) as daily_total,
       COUNT(*) as item_count
     FROM expenses
     WHERE tracker_id = ?
     GROUP BY expense_date
     ORDER BY expense_date DESC`,
    [trackerId]
  );
}