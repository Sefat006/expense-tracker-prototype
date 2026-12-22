import { ensureWebSeeded } from './webStorageAdapter';

export function isWebPlatform(): boolean {
  return true;
}

export async function getDb(): Promise<never> {
  throw new Error('SQLite is not used directly on web preview; use web storage adapter.');
}

export async function initDatabase(): Promise<void> {
  ensureWebSeeded();
}
