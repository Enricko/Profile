// The page as one night: which hour it is at a place on it.

/** 25.5 becomes "01:30". */
export function clock(hour) {
  const m = Math.round(hour * 12) * 5, h = Math.floor(m / 60) % 24;
  return `${String(h).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}

/** The hour at y, between stops of { y, hour } in order. */
export function hourAt(y, stops) {
  if (!stops.length || y <= stops[0].y) return stops[0]?.hour ?? 0;
  for (let i = 1; i < stops.length; i++) {
    const a = stops[i - 1], b = stops[i];
    if (y < b.y) return a.hour + ((y - a.y) / Math.max(1, b.y - a.y)) * (b.hour - a.hour);
  }
  return stops.at(-1).hour;
}
