// The hours of the page. It begins at the time it is in Yogyakarta and runs on
// as it is scrolled, so that dawn breaks at the temple and the sun is up at the end.

/** The hour in Yogyakarta, 0 to 24. Western Indonesia Time is UTC+7 all year. */
export const yogyaHour = (ms) => (ms / 3600000 + 7) % 24;

/** 25.5 becomes "01:30"; `step` rounds to so many minutes. */
export function clock(hour, step = 1) {
  const m = step === 1 ? Math.floor(hour * 60 + 1e-6) : Math.round((hour * 60) / step) * step, h = Math.floor(m / 60) % 24;
  return `${String(h).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}

/**
 * When each place is reached, if the page begins at `start`. Places with a fixed
 * hour keep it; the ones before share the time until then in the same proportions
 * as in `places`. `after` is the earliest hour that suits a place.
 */
export function schedule(places, start) {
  const first = places.findIndex((p) => p.fixed), from = places[0].hour, to = places[first].hour, begin = start < to - 24 ? start + 24 : start;
  let last = begin;
  return places.map((p, i) => {
    if (i >= first) return { ...p };
    const hour = begin + ((p.hour - from) / (to - from)) * (to - begin);
    last = Math.max(last, Math.min(p.after && begin < p.after ? Math.max(hour, p.after) : hour, to));
    return { ...p, hour: last };
  });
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
