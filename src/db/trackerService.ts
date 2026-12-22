import { Tracker, TrackerType } from '../types/models';
import { getNextMonthCycleEndDate, getLocalDateISO } from '../utils/dateHelpers';
import { getDb, initDatabase, isWebPlatform } from './database';
import { webStore } from './webStorageAdapter';

export interface CreateTrackerInput {
  name: string;
  type: TrackerType;
  budget_amount: number;
  start_date?: string;
  end_date?: string;
}

export async function createTracker(input: CreateTrackerInput): Promise<Tracker> {
  await initDatabase();

  const startDate = input.start_date || getLocalDateISO();
  const endDate =
    input.end_date ||
    (input.type === 'cycle' ? getNextMonthCycleEndDate(startDate) : '2099-12-31');
  const budget = Math.max(0, Number(input.budget_amount) || 0);
  const now = new Date().toISOString();

  if (isWebPlatform()) {
    const trackers = webStore.getTrackers();
    if (input.type === 'cycle') {
      trackers.forEach((t) => {
        if (t.type === 'cycle') t.is_active = 0;
      });
    }
    const nextId = trackers.reduce((m, t) => Math.max(m, t.id), 0) + 1;
    const created: Tracker = {
      id: nextId,
      name: input.name.trim(),
      type: input.type,
      budget_amount: budget,
      start_date: startDate,
      end_date: endDate,
      is_active: 1,
      created_at: now,
    };
    trackers.unshift(created);
    webStore.setTrackers(trackers);
    return created;
  }

  const db = await getDb();
  let createdId = 0;

  await db.withTransactionAsync(async () => {
    if (input.type === 'cycle') {
      await db.runAsync(`UPDATE trackers SET is_active = 0 WHERE type = 'cycle'`);
    }
    const res = await db.runAsync(
      `INSERT INTO trackers (name, type, budget_amount, start_date, end_date, is_active)
       VALUES (?, ?, ?, ?, ?, 1)`,
      [input.name.trim(), input.type, budget, startDate, endDate]
    );
    createdId = Number(res.lastInsertRowId);
  });

  const row = await db.getFirstAsync<Tracker>('SELECT * FROM trackers WHERE id = ?', [
    createdId,
  ]);
  if (!row) throw new Error('Failed to create tracker.');
  return row;
}

export async function getActiveSalaryCycle(): Promise<Tracker | null> {
  await initDatabase();

  if (isWebPlatform()) {
    return (
      webStore
        .getTrackers()
        .find((t) => t.type === 'cycle' && t.is_active === 1) ?? null
    );
  }

  const db = await getDb();
  return db.getFirstAsync<Tracker>(
    `SELECT * FROM trackers
     WHERE type = 'cycle' AND is_active = 1
     ORDER BY id DESC LIMIT 1`
  );
}

export async function getAllSalaryCycles(): Promise<Tracker[]> {
  await initDatabase();

  if (isWebPlatform()) {
    return webStore
      .getTrackers()
      .filter((t) => t.type === 'cycle')
      .sort((a, b) => b.id - a.id);
  }

  const db = await getDb();
  return db.getAllAsync<Tracker>(
    `SELECT * FROM trackers WHERE type = 'cycle' ORDER BY id DESC`
  );
}

export async function getParallelFunds(): Promise<Tracker[]> {
  await initDatabase();

  if (isWebPlatform()) {
    return webStore
      .getTrackers()
      .filter((t) => t.type === 'fund')
      .sort((a, b) => a.id - b.id);
  }

  const db = await getDb();
  return db.getAllAsync<Tracker>(
    `SELECT * FROM trackers WHERE type = 'fund' ORDER BY id ASC`
  );
}

export async function updateTrackerBudget(
  trackerId: number,
  budgetAmount: number
): Promise<void> {
  await initDatabase();
  const safeBudget = Math.max(0, Number(budgetAmount) || 0);

  if (isWebPlatform()) {
    const trackers = webStore.getTrackers();
    const target = trackers.find((t) => t.id === trackerId);
    if (target) {
      target.budget_amount = safeBudget;
      webStore.setTrackers(trackers);
    }
    return;
  }

  const db = await getDb();
  await db.runAsync('UPDATE trackers SET budget_amount = ? WHERE id = ?', [
    safeBudget,
    trackerId,
  ]);
}

export async function deleteTracker(trackerId: number): Promise<void> {
  await initDatabase();

  if (isWebPlatform()) {
    const trackers = webStore.getTrackers().filter((t) => t.id !== trackerId);
    const expenses = webStore.getExpenses().filter((e) => e.tracker_id !== trackerId);
    webStore.setTrackers(trackers);
    webStore.setExpenses(expenses);
    return;
  }

  const db = await getDb();
  await db.runAsync('DELETE FROM trackers WHERE id = ?', [trackerId]);
}