import { Platform } from 'react-native';
import * as SQLite from 'expo-sqlite';

const DB_NAME = 'expense_tracker.db';

let nativeDb: SQLite.SQLiteDatabase | null = null;
let initPromise: Promise<void> | null = null;

const SCHEMA_SQL = `
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS trackers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('cycle', 'fund')),
    budget_amount REAL NOT NULL,
    start_date TEXT NOT NULL,
    end_date TEXT NOT NULL,
    is_active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
  );

  CREATE TABLE IF NOT EXISTS expenses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tracker_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    amount REAL NOT NULL,
    expense_date TEXT NOT NULL,
    note TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
    FOREIGN KEY (tracker_id) REFERENCES trackers(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS counters (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL DEFAULT 'Bhaat Counter',
    unit_price REAL NOT NULL DEFAULT 60,
    total_count INTEGER NOT NULL DEFAULT 0,
    last_reset_at TEXT,
    updated_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
  );

  CREATE TABLE IF NOT EXISTS counter_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    counter_id INTEGER NOT NULL,
    taken_date TEXT NOT NULL,
    FOREIGN KEY (counter_id) REFERENCES counters(id) ON DELETE CASCADE
  );

  CREATE INDEX IF NOT EXISTS idx_expenses_tracker_date
    ON expenses(tracker_id, expense_date);
`;

export function isWebPlatform(): boolean {
  return Platform.OS === 'web';
}

export async function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (isWebPlatform()) {
    throw new Error('SQLite is not used directly on web preview; use web storage adapter.');
  }

  if (!nativeDb) {
    nativeDb = await SQLite.openDatabaseAsync(DB_NAME);
  }
  return nativeDb;
}

export async function initDatabase(): Promise<void> {
  if (isWebPlatform()) {
    // Web preview fallback initialization
    const { ensureWebSeeded } = await import('./webStorageAdapter');
    ensureWebSeeded();
    return;
  }

  if (initPromise) {
    return initPromise;
  }

  initPromise = (async () => {
    const db = await getDb();
    await db.execAsync(SCHEMA_SQL);

    // Default Bhaat Counter row ensure করা
    const existingCounter = await db.getFirstAsync<{ id: number }>(
      'SELECT id FROM counters LIMIT 1'
    );
    if (!existingCounter) {
      await db.runAsync(
        `INSERT INTO counters (name, unit_price, total_count, last_reset_at)
         VALUES (?, ?, 0, NULL)`,
        ['Bhaat Counter', 60]
      );
    }

    // Default Charity Fund ensure করা (যদি কোনো fund না থাকে)
    const existingFund = await db.getFirstAsync<{ id: number }>(
      `SELECT id FROM trackers WHERE type = 'fund' LIMIT 1`
    );
    if (!existingFund) {
      const today = new Date().toISOString().slice(0, 10);
      await db.runAsync(
        `INSERT INTO trackers (name, type, budget_amount, start_date, end_date, is_active)
         VALUES (?, 'fund', ?, ?, '2099-12-31', 1)`,
        ['Charity Fund', 100, today]
      );
    }
  })();

  return initPromise;
}