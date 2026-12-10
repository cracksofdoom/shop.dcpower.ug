/** "8 lights, a TV and phone charging" */
export function joinList(items: string[]): string {
  const clean = items.map((item) => item.trim()).filter(Boolean);
  if (clean.length <= 1) return clean[0] ?? '';
  return `${clean.slice(0, -1).join(', ')} and ${clean.at(-1)}`;
}

/** "November 2026", from an ISO date; null when the date is missing or invalid. */
export function monthYear(value: string | null): string | null {
  if (!value) return null;
  const date = new Date(`${value.slice(0, 10)}T12:00:00Z`);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString('en-UG', { month: 'long', year: 'numeric', timeZone: 'UTC' });
}
