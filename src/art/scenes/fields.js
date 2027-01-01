// Rice terraces at first light. Every plot is one day on GitHub: water when
// nothing happened, seedlings for a little, ripe rice for a lot.
import { Canvas, bayer, hex, mix, random } from '../canvas.js';
import { SKIES, palm, paddies, ridge, sky, trees, volcano } from '../scenery.js';
import { billow } from '../sky.js';

export const GRASS = '#24503f';

/** How the weeks are laid out: plots as big as fit, in as many terraces as needed. */
export function terraces(w, weeks) {
  const size = [7, 6, 5].find((s) => weeks * (s + 1) + 3 <= w) ?? 5, each = Math.min(weeks, Math.floor((w - 3) / (size + 1))), rows = Math.max(1, Math.ceil(weeks / Math.max(1, each)));
  const per = Math.ceil(weeks / rows), wide = per * (size + 1) + 1, tall = 7 * (size + 1) + 1;
  return { size, rows, per, x0: Math.round((w - wide) / 2), wide, tall, step: tall + 9, h: TOP + rows * (tall + 9), at: (week, day) => [Math.round((w - wide) / 2) + 1 + (week % per) * (size + 1), TOP + Math.floor(week / per) * (tall + 9) + 1 + day * (size + 1)] };
}

/** Free rows above the first terrace, for the birds. */
const TOP = 14;
const WATER = ['#4f86a8', '#5f97b4', '#78a9bd'];
/** One plot of rice, `level` from 0 to 4. */
export function plot(c, x, y, s, level, t = 0, seed = 0) {
  const water = WATER[seed % 3];
  c.rect(x, y, s, s, water).rect(x, y, s, 1, mix(water, '#17324a', 0.35));
  const sway = Math.round(Math.sin(t * 1.4 + x * 0.09 + y * 0.05) * 0.8);
  if (level === 0) { const v = Math.sin(t * 0.8 + seed * 1.7); if (v > 0) c.rect(x + 1 + (seed % 3), y + 2 + (seed % (s - 3)), 2, 1, v > 0.6 ? '#ffe3c4' : '#a9cfd8'); return; }
  if (level === 1) { for (const [i, j] of [[1, 2], [4, 2], [2, 5], [5, 5]]) if (i < s && j < s) c.dot(x + i, y + j, '#5fae58').dot(x + i, y + j - 1, '#9be08a'); return; }
  if (level === 2) { for (let j = 1; j < s; j += 2) for (let i = (j >> 1) % 2; i < s; i += 2) c.dot(x + i, y + j, '#3f8f4f').dot(x + Math.max(0, Math.min(s - 1, i + (j < 3 ? sway : 0))), y + j - 1, '#8fdc6a'); return; }
  const [dark, mid, tip] = level === 3 ? ['#2a6a47', '#4fa653', '#b5ec74'] : ['#b8752c', '#eeb03c', '#fff0a8'];
  for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) c.dot(x + i, y + j, (i * 2 + j + seed) % 5 === 0 ? dark : (i + j * 2 + sway + seed) % 4 === 0 ? tip : mid);
  for (let i = 0; i < s; i += 2) { const px = x + Math.max(0, Math.min(s - 1, i + sway)); c.dot(px, y - 1, tip); }
}

/** The fields themselves. weeks: the calendar, from weeksOf(). */
export function fields(w, h, { weeks = [] } = {}) {
  const L = terraces(w, weeks.length || 53), far = new Canvas(w, h), rnd = random(6);
  far.rect(0, 0, w, h, GRASS);
  for (let i = 0; i < (w * h) / 26; i++) { const x = rnd() * w, y = rnd() * h; far.rect(x, y, 1, 2, rnd() > 0.5 ? '#2f6a4c' : '#1c4136'); if (rnd() > 0.985) far.dot(x, y - 1, rnd() > 0.5 ? '#ffe9a8' : '#ffb3d6'); }
  for (let r = 0; r < L.rows; r++) { // the banks between the plots, and the step below them
    const y = TOP + r * L.step;
    far.rect(L.x0 - 2, y - 2, L.wide + 4, L.tall + 4, '#7fb35a').rect(L.x0 - 1, y - 1, L.wide + 2, L.tall + 2, '#8a6a48').rect(L.x0 - 2, y + L.tall + 1, L.wide + 4, 2, '#5f8f48').rect(L.x0 - 2, y + L.tall + 3, L.wide + 4, 3, '#5a4434').rect(L.x0 - 2, y + L.tall + 5, L.wide + 4, 1, '#3a2c2a');
    for (let i = 0; i < L.wide / 3; i++) far.dot(L.x0 + rnd() * L.wide, y + L.tall + 3 + rnd() * 2, '#8a6a48');
  }
  const birds = [[0.22, 1], [0.58, 5], [0.83, 2]].map(([u, d]) => { const k = Math.floor(u * (weeks.length || 53)); return [...L.at(k, d), k]; });
  return {
    layout: L,
    /** pick: [week, day] of the plot to point at. */
    paint(c, t, { pick = null } = {}) {
      c.copy(far);
      weeks.forEach((week, k) => week.days.forEach((d, i) => { const [x, y] = L.at(k, i); if (d) plot(c, x, y, L.size, d.level, t, k * 7 + i); else c.rect(x, y, L.size, L.size, '#7a5c40'); }));
      for (const [i, [x, y]] of birds.entries()) { // egrets, looking for breakfast
        const dip = Math.sin(t * 0.7 + i * 2) > 0.72 ? 3 : 0, f = i % 2 ? -1 : 1;
        c.rect(x + 1, y - 4, 1, 5, '#3a2c3a').rect(x + 3, y - 4, 1, 5, '#3a2c3a').rect(x, y - 8, 6, 4, '#ffffff').rect(x + (f > 0 ? -2 : 6), y - 7, 2, 2, '#dcdbea').rect(x, y - 5, 6, 1, '#c9c8de');
        const hx = f > 0 ? x + 5 : x; c.rect(hx, y - 12 + dip * 2, 1, 5 - dip, '#ffffff').rect(f > 0 ? hx : hx - 1, y - 13 + dip * 2, 2, 2, '#ffffff').rect(f > 0 ? hx + 2 : hx - 3, y - 12 + dip * 2, 2, 1, '#f0a03c');
      }
      if (pick) { const [x, y] = L.at(...pick); c.frame(x - 1, y - 1, L.size + 2, L.size + 2, '#ffffff').frame(x - 2, y - 2, L.size + 4, L.size + 4, '#1a1233'); }
    },
  };
}

/** What is behind them: the same volcano as in the first scene, now with the sun coming. */
export function dawn(w, h) {
  const far = new Canvas(w, h), wide = w > 260, foot = h - 20, tall = wide ? h * 0.62 : h * 0.5, peak = w * 0.7;
  sky(far, ['#2f4a86', '#4a66a4', '#7a80b8', '#b794bc', '#f0a9a4', '#ffc58c', '#ffe3a3'], foot + 4);
  billow(far, w * 0.03, h * 0.72, Math.min(w * 0.34, 90), { light: '#ffe0c0', main: '#f0a9a8', shade: '#a784b8' }, 3, [0.4, 0.7]);
  billow(far, w * 0.86, h * 0.66, Math.min(w * 0.3, 80), { light: '#fff0d2', main: '#ffc0a0', shade: '#d597ac' }, 8, [0.2, 0.8]);
  far.glow(w * 0.34, foot + 2, wide ? 90 : 46, '#fff3c4', 0.7, 7);
  volcano(far, peak, foot + 4, tall, { light: '#b89ac4', main: '#8a7ab4', shade: '#69639e', dark: '#50508a', haze: '#d3a0b4', lit: -1 });
  ridge(far, foot + 4, { rise: 12, wave: 60, seed: 9, color: '#6f86a0', edge: '#a9a8b8' });
  trees(far, ridge(far, foot + 9, { rise: 9, wave: 44, seed: 5, color: '#3f7068' }), { color: '#3f7068', light: '#6fa07c', seed: 8, every: 11, size: 4 });
  paddies(far, foot + 5, { bank: '#2f5f48', bankLight: '#7fb35a', water: '#d9a9a8', shine: '#ffe3c4', plant: '#3f8f4f' }, 0, 6);
  for (let y = h - 7; y < h; y++) for (let x = 0; x < w; x++) if ((y - h + 8) / 7 > bayer(x, y)) far.dot(x, y, hex(GRASS));
  return {
    paint(c, t) {
      c.copy(far);
      for (let i = 0; i < 5; i++) { const x = ((t * 7 + i * 9) % (w + 60)) - 30, y = h * 0.3 + Math.abs(i - 2) * 4 + Math.sin(t * 0.7) * 3, up = Math.sin(t * 6 + i) > 0 ? -1 : 1; c.dot(x, y, '#33406a').dot(x - 1, y + up, '#33406a').dot(x + 1, y + up, '#33406a').dot(x - 2, y + up, '#33406a').dot(x + 2, y + up, '#33406a'); }
      if (wide) for (const i of [0, 1]) palm(c, w * 0.93 + i, h - 4, h * 0.5, { trunk: '#3a3a4c', leaf: '#2f5f54', leafLight: '#6fa07c' }, Math.sin(t * 0.8) * 1.5, 2);
    },
  };
}
