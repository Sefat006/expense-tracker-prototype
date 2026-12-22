export function formatBDT(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const sign = safe < 0 ? '-' : '';
  const abs = Math.abs(safe);
  const formatted = abs.toLocaleString('en-US', {
    maximumFractionDigits: abs % 1 === 0 ? 0 : 2,
  });
  return `${sign}${formatted} BDT`;
}