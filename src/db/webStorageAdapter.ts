import { BhaatCounter, Expense, Tracker } from '../types/models';

const KEYS = {
  trackers: 'et_trackers_v1',
  expenses: 'et_expenses_v1',
  counters: 'et_counters_v1',
  counterLogs: 'et_counter_logs_v1',
};

export interface CounterLog {
  id: number;
  counter_id: number;
  taken_date: string;
}

function readJson<T>(key: string, fallback: T): T {
  if (typeof localStorage === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  if (typeof localStorage === 'undefined') return;
  localStorage.setItem(key, JSON.stringify(value));
}

export function ensureWebSeeded(): void {
  const now = new Date().toISOString();
  const today = now.slice(0, 10);

  const counters = readJson<BhaatCounter[]>(KEYS.counters, []);
  if (counters.length === 0) {
    writeJson<BhaatCounter[]>(KEYS.counters, [
      {
        id: 1,
        name: 'Bhaat Counter',
        unit_price: 60,
        total_count: 0,
        last_reset_at: null,
        updated_at: now,
      },
    ]);
  }

  const trackers = readJson<Tracker[]>(KEYS.trackers, []);
  if (!trackers.some((t) => t.type === 'fund')) {
    const nextId = trackers.reduce((m, t) => Math.max(m, t.id), 0) + 1;
    trackers.push({
      id: nextId,
      name: 'Charity Fund',
      type: 'fund',
      budget_amount: 100,
      start_date: today,
      end_date: '2099-12-31',
      is_active: 1,
      created_at: now,
    });
    writeJson(KEYS.trackers, trackers);
  }

  if (!readJson<Expense[] | null>(KEYS.expenses, null)) {
    writeJson<Expense[]>(KEYS.expenses, []);
  }
  if (!readJson<CounterLog[] | null>(KEYS.counterLogs, null)) {
    writeJson<CounterLog[]>(KEYS.counterLogs, []);
  }
}

export const webStore = {
  getCounters: () => readJson<BhaatCounter[]>(KEYS.counters, []),
  setCounters: (data: BhaatCounter[]) => writeJson(KEYS.counters, data),
  getCounterLogs: () => readJson<CounterLog[]>(KEYS.counterLogs, []),
  setCounterLogs: (data: CounterLog[]) => writeJson(KEYS.counterLogs, data),
  getTrackers: () => readJson<Tracker[]>(KEYS.trackers, []),
  setTrackers: (data: Tracker[]) => writeJson(KEYS.trackers, data),
  getExpenses: () => readJson<Expense[]>(KEYS.expenses, []),
  setExpenses: (data: Expense[]) => writeJson(KEYS.expenses, data),
};