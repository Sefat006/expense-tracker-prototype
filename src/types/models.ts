export type TrackerType = 'cycle' | 'fund';

export interface Tracker {
  id: number;
  name: string;
  type: TrackerType;
  budget_amount: number;
  start_date: string; // 'YYYY-MM-DD'
  end_date: string;   // 'YYYY-MM-DD'
  is_active: number;  // 1 or 0
  created_at: string;
}

export interface Expense {
  id: number;
  tracker_id: number;
  title: string;
  amount: number;
  expense_date: string; // 'YYYY-MM-DD'
  note?: string | null;
  created_at: string;
}

export interface DailyExpenseSummary {
  expense_date: string;
  daily_total: number;
  item_count: number;
}

export interface BhaatCounter {
  id: number;
  name: string;
  unit_price: number;
  total_count: number;
  last_reset_at: string | null;
  updated_at: string;
}