export function localDate(date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
    date.getDate(),
  ).padStart(2, "0")}`;
}

function parseIsoDateUtc(isoDate: string): number | null {
  const parts = isoDate.split("-").map(Number);
  if (parts.length !== 3) return null;
  const [year, month, day] = parts;
  if (!year || !month || !day) return null;
  const ms = Date.UTC(year, month - 1, day);
  return Number.isFinite(ms) ? ms : null;
}

export function daysBetween(newerIsoDate: string, olderIsoDate: string): number {
  const newer = parseIsoDateUtc(newerIsoDate);
  const older = parseIsoDateUtc(olderIsoDate);
  if (newer === null || older === null) return -1;
  return Math.round((newer - older) / 86_400_000);
}

export function formatDisplayDate(isoDate: string): string {
  return isoDate.split("-").reverse().join("/");
}

export function formatShortChartDate(isoDate: string): string {
  return isoDate.slice(5).split("-").reverse().join("/");
}
