/** The contribution calendar as Sunday-first weeks, like GitHub shows it. Days outside it are null. */
export function weeksOf(days) {
  if (!days.length) return [];
  const first = new Date(`${days[0].date}T00:00:00Z`).getUTCDay(), cells = [...Array(first).fill(null), ...days];
  while (cells.length % 7) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, i) => {
    const list = cells.slice(i * 7, i * 7 + 7);
    return { days: list, total: list.reduce((sum, d) => sum + (d?.count ?? 0), 0) };
  });
}
