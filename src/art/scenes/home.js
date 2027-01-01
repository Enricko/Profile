// Sunset over Yogyakarta, seen from a roof. The city is real: one building for
// each week of the last year on GitHub, one window for each day of it.
import { Canvas, mix, random } from '../canvas.js';
import { palm, plume, ridge, sky, trees, twinkle, volcano } from '../scenery.js';
import { billow, starsIn } from '../sky.js';
import { tiles, tugu } from '../places.js';
import { walker } from '../cat.js';

const SKY = ['#17123a', '#1f1747', '#2b1b55', '#3a2162', '#48266a', '#5f2f70', '#8a3f76', '#c85c6c', '#f08a5f', '#ffb870'];
const WALLS = ['#3f2b62', '#37305f', '#4c2f66', '#332a5a', '#462a5c'];
const LIT = ['#281d47', '#9a5f6c', '#d98d54', '#ffc255', '#fff2b0'];

/** How the weeks become a street: how many fit, and how wide each one is. */
export function street(w, count) {
  const pitch = Math.max(5, Math.min(11, Math.floor(w / Math.max(1, count)))), n = Math.min(count, Math.floor(w / pitch));
  return { pitch, n, x0: Math.round((w - n * pitch) / 2) };
}

function building(c, x, base, bw, h, week, k) {
  const wall = WALLS[k % WALLS.length], lite = mix(wall, '#f08a7c', 0.42), y = base - h;
  c.rect(x, y, bw, h, wall).rect(x, y, 1, h, lite).rect(x, y, bw, 1, lite).rect(x + bw - 1, y, 1, h, mix(wall, '#17123a', 0.5));
  const kind = (k * 7) % 5;
  if (kind === 0 && bw > 5) for (let j = 0; j < 3; j++) c.rect(x - 1 + j * 2, y - 1 - j, bw + 2 - j * 4, 1, j ? '#9a4a5c' : '#6a3350');
  if (kind === 1) c.rect(x + 1, y - 4, Math.min(4, bw - 2), 3, '#5a5f92').rect(x + 1, y - 4, Math.min(4, bw - 2), 1, '#a58ab8').rect(x + 2, y - 1, 1, 1, wall);
  if (kind === 2) c.rect(x + bw - 2, y - 6, 1, 6, '#6a5a92').dot(x + bw - 2, y - 7, '#ff6f7d');
  if (kind === 3) c.disc(x + bw / 2, y - 1, 2, '#3a5a5c');
  const two = bw >= 7, rows = two ? 4 : 7, step = Math.max(2, Math.floor((h - (two ? 3 : 2)) / rows));
  week.days.forEach((d, i) => {
    if (!d) return;
    const wx = two ? x + 1 + (i % 2) * (bw - 4) + (bw > 8 ? 1 : 0) * (i % 2 ? -1 : 1) : x + 1, wy = y + 2 + (two ? Math.floor(i / 2) : i) * step;
    c.rect(wx, wy, 2, two ? 2 : 1, LIT[d.level]);
  });
}

export function home(w, h, { weeks = [] } = {}) {
  const wide = w > h, roof = h - 30, base = roof - 4, far = new Canvas(w, h);
  const tall = wide ? Math.min(h * 0.4, w * 0.3) : Math.min(h * 0.27, w * 0.66), peak = Math.round(w * (wide ? 0.74 : 0.66)), foot = base - 16;
  const { pitch, n, x0 } = street(w, Math.min(53, weeks.length)), shown = weeks.slice(-n), most = Math.max(1, ...shown.map((k) => k.total));
  const highest = wide ? Math.min(64, h * 0.24) : 44;

  sky(far, SKY, foot + 8);
  const bare = new Canvas(w, h).copy(far);
  billow(far, w * (wide ? 0.5 : 0.05), foot - tall * (wide ? 1.1 : 1.06), Math.min(w * 0.42, 92), { light: '#d8708a', main: '#94467c', shade: '#5d2f68' }, 3);
  billow(far, w * (wide ? 0.87 : 0.74), foot - tall * 0.7, Math.min(w * 0.44, 96), { light: '#ffb08a', main: '#d9697f', shade: '#8f4478' }, 6);
  if (!wide) billow(far, w * -0.1, foot - tall * 0.36, w * 0.5, { light: '#ffc79a', main: '#e87d7c', shade: '#a2507e' }, 8);
  volcano(far, peak, foot + 6, tall, { light: '#cf7a8c', main: '#9a5588', shade: '#6c3d78', dark: '#4a2c64', haze: '#b0587e', lit: -1 });
  ridge(far, foot + 8, { rise: 14, wave: 70, seed: 3, color: '#6a3a72', edge: '#a85a86' });
  trees(far, ridge(far, foot + 14, { rise: 12, wave: 46, seed: 8, color: '#4a2c64' }), { color: '#4a2c64', light: '#6a3a72', seed: 5, every: 10, size: 5 });
  shown.forEach((week, i) => building(far, x0 + i * pitch, base + 2, pitch - 1, Math.round(18 + Math.sqrt(week.total / most) * (highest - 18)), week, i));
  const where = Math.round(w * (wide ? 0.56 : 0.3)), size = wide ? 84 : 62;
  far.glow(where, base - size * 0.45, size * 0.62, '#ffd9a0', 0.4, 5);
  tugu(far, where, base + 2, size);
  const at = ridge(far, base + 8, { rise: 7, wave: 30, seed: 21, color: '#2a1d4a' });
  trees(far, at, { color: '#2a1d4a', light: '#452c62', seed: 9, every: 12, size: 5 });
  tiles(far, roof, h - roof);

  const stars = starsIn(far, bare, foot * 0.6, 4, 190), rnd = random(5), bats = Array.from({ length: wide ? 5 : 3 }, () => [rnd(), rnd(), rnd()]);
  const cat = walker(wide ? w * 0.68 : w * 0.72, { min: 24, max: w - 26 });
  return {
    cat,
    paint(c, t, { x = null } = {}) {
      c.copy(far);
      twinkle(c, stars, t, '#ffe9d6', '#8a6ab0');
      plume(c, peak, foot + 6 - tall + 2, t + 20, { size: wide ? 1.05 : 0.7, color: '#e8a0a0', shade: '#a8628f', wind: -0.6, alpha: 0.7 });
      for (const [a, b, d] of bats) { // swifts going home
        const bx = ((a * w + t * (9 + b * 6)) % (w + 30)) - 15, by = foot - tall * (0.5 + d * 0.8) + Math.sin(t * 1.4 + a * 9) * 4, up = Math.sin(t * 9 + a * 20) > 0;
        c.dot(bx, by, '#2a1d4a').dot(bx - 1, by + (up ? -1 : 0), '#2a1d4a').dot(bx + 1, by + (up ? -1 : 0), '#2a1d4a').dot(bx - 2, by + (up ? -1 : 1), '#2a1d4a').dot(bx + 2, by + (up ? -1 : 1), '#2a1d4a');
      }
      if (wide) for (const i of [0, 1]) palm(c, w - 8 + i, roof + 6, h * 0.27, { trunk: '#1d1438', leaf: '#1d1438', leafLight: '#3a2858' }, Math.sin(t * 0.9) * 1.6, 2);
      cat.step(c, t, roof - 3, x);
    },
  };
}
