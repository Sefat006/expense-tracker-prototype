import { BhaatCounter } from '../types/models';
import { getDb, initDatabase, isWebPlatform } from './database';
import { CounterLog, webStore } from './webStorageAdapter';

function getLocalDateISO(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export async function getBhaatCounter(): Promise<BhaatCounter> {
  await initDatabase();

  if (isWebPlatform()) {
    const counters = webStore.getCounters();
    return counters[0];
  }

  const db = await getDb();
  const row = await db.getFirstAsync<BhaatCounter>(
    'SELECT * FROM counters ORDER BY id ASC LIMIT 1'
  );
  if (!row) {
    throw new Error('Bhaat Counter record not found.');
  }
  return row;
}

export async function setBhaatUnitPrice(unitPrice: number): Promise<BhaatCounter> {
  await initDatabase();
  const safePrice = Math.max(0, Number(unitPrice) || 0);
  const now = new Date().toISOString();

  if (isWebPlatform()) {
    const counters = webStore.getCounters();
    counters[0] = { ...counters[0], unit_price: safePrice, updated_at: now };
    webStore.setCounters(counters);
    return counters[0];
  }

  const db = await getDb();
  const current = await getBhaatCounter();
  await db.runAsync(
    `UPDATE counters
     SET unit_price = ?, updated_at = datetime('now', 'localtime')
     WHERE id = ?`,
    [safePrice, current.id]
  );
  return getBhaatCounter();
}

export async function incrementBhaatDay(takenDate = getLocalDateISO()): Promise<BhaatCounter> {
  await initDatabase();

  if (isWebPlatform()) {
    const counters = webStore.getCounters();
    const logs = webStore.getCounterLogs();
    const c = counters[0];
    const nextLogId = logs.reduce((m, l) => Math.max(m, l.id), 0) + 1;
    logs.push({ id: nextLogId, counter_id: c.id, taken_date: takenDate });
    counters[0] = {
      ...c,
      total_count: c.total_count + 1,
      updated_at: new Date().toISOString(),
    };
    webStore.setCounterLogs(logs);
    webStore.setCounters(counters);
    return counters[0];
  }

  const db = await getDb();
  const current = await getBhaatCounter();
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      `UPDATE counters
       SET total_count = total_count + 1,
           updated_at = datetime('now', 'localtime')
       WHERE id = ?`,
      [current.id]
    );
    await db.runAsync(
      'INSERT INTO counter_logs (counter_id, taken_date) VALUES (?, ?)',
      [current.id, takenDate]
    );
  });
  return getBhaatCounter();
}

export async function decrementBhaatDay(): Promise<BhaatCounter> {
  await initDatabase();

  if (isWebPlatform()) {
    const counters = webStore.getCounters();
    const logs = webStore.getCounterLogs();
    const c = counters[0];
    if (c.total_count <= 0) return c;

    const lastIdx = [...logs].map((l) => l.counter_id === c.id).lastIndexOf(true);
    if (lastIdx !== -1) {
      logs.splice(lastIdx, 1);
      webStore.setCounterLogs(logs);
    }
    counters[0] = {
      ...c,
      total_count: Math.max(0, c.total_count - 1),
      updated_at: new Date().toISOString(),
    };
    webStore.setCounters(counters);
    return counters[0];
  }

  const db = await getDb();
  const current = await getBhaatCounter();
  if (current.total_count <= 0) return current;

  await db.withTransactionAsync(async () => {
    await db.runAsync(
      `UPDATE counters
       SET total_count = CASE WHEN total_count > 0 THEN total_count - 1 ELSE 0 END,
           updated_at = datetime('now', 'localtime')
       WHERE id = ?`,
      [current.id]
    );
    await db.runAsync(
      `DELETE FROM counter_logs
       WHERE id = (
         SELECT id FROM counter_logs
         WHERE counter_id = ?
         ORDER BY id DESC
         LIMIT 1
       )`,
      [current.id]
    );
  });
  return getBhaatCounter();
}

export async function resetBhaatCounter(): Promise<BhaatCounter> {
  await initDatabase();
  const now = new Date().toISOString();

  if (isWebPlatform()) {
    const counters = webStore.getCounters();
    const c = counters[0];
    const logs = webStore.getCounterLogs().filter((l: CounterLog) => l.counter_id !== c.id);
    counters[0] = {
      ...c,
      total_count: 0,
      last_reset_at: now,
      updated_at: now,
    };
    webStore.setCounterLogs(logs);
    webStore.setCounters(counters);
    return counters[0];
  }

  const db = await getDb();
  const current = await getBhaatCounter();
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      `UPDATE counters
       SET total_count = 0,
           last_reset_at = datetime('now', 'localtime'),
           updated_at = datetime('now', 'localtime')
       WHERE id = ?`,
      [current.id]
    );
    await db.runAsync('DELETE FROM counter_logs WHERE counter_id = ?', [current.id]);
  });
  return getBhaatCounter();
}

export function calculateBhaatTotal(counter: BhaatCounter): number {
  return counter.total_count * counter.unit_price;
}