export function getLocalDateISO(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function daysInMonth(year: number, monthIndex0: number): number {
  return new Date(year, monthIndex0 + 1, 0).getDate();
}

/**
 * startDate (যেমন '2026-12-20') দিলে পরের মাসের একই দিন (যেমন '2027-01-20') বের করে।
 * ছোট মাসে (যেমন ৩১ তারিখ) clamp করে নিরাপদ তারিখ দেয়।
 */
export function getNextMonthCycleEndDate(startDateISO: string): string {
  const [y, m, d] = startDateISO.split('-').map(Number);
  const targetYear = m === 12 ? y + 1 : y;
  const targetMonth0 = m === 12 ? 0 : m; // 0-indexed next month
  const maxDay = daysInMonth(targetYear, targetMonth0);
  const safeDay = Math.min(d, maxDay);
  return `${targetYear}-${pad2(targetMonth0 + 1)}-${pad2(safeDay)}`;
}

export function formatShortDate(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  const date = new Date(y, (m || 1) - 1, d || 1);
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
  });
}