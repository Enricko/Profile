// Yogyakarta from a roof, at the hour it is there. The city is real too: one
// building for each week of the last year on GitHub, one window for each day.
import { Canvas, mix, random } from '../canvas.js';
import { moon, palm, plume, ridge, sky, trees, twinkle, volcano } from '../scenery.js';
import { daylight } from '../daylight.js';
import { billow, starsIn } from '../sky.js';
import { tiles, tugu } from '../places.js';
import { walker } from '../cat.js';

/** How the weeks become a street: how many fit, and how wide each one is. */
export function street(w, count) {
  const pitch = Math.max(5, Math.min(11, Math.floor(w / Math.max(1, count)))), n = Math.min(count, Math.floor(w / pitch));
  return { pitch, n, x0: Math.round((w - n * pitch) / 2) };
}

function building(c, x, base, bw, h, week, k, light) {
  const wall = light.walls[k % light.walls.length], lite = mix(wall, light.rim, 0.42), dark = mix(wall, '#17123a', 0.4), y = base - h;
  c.rect(x, y, bw, h, wall).rect(x, y, bw, 1, lite).rect(light.east ? x + bw - 1 : x, y, 1, h, lite).rect(light.east ? x : x + bw - 1, y, 1, h, dark);
  const kind = (k * 7) % 5;
  if (kind === 0 && bw > 5) for (let j = 0; j < 3; j++) c.rect(x - 1 + j * 2, y - 1 - j, bw + 2 - j * 4, 1, light.tiles[j ? 1 : 2]);
  if (kind === 1) c.rect(x + 1, y - 4, Math.min(4, bw - 2), 3, mix(wall, '#7f9ad0', 0.5)).rect(x + 1, y - 4, Math.min(4, bw - 2), 1, lite).rect(x + 2, y - 1, 1, 1, wall);
  if (kind === 2) c.rect(x + bw - 2, y - 6, 1, 6, mix(wall, '#8f9ad0', 0.4)).dot(x + bw - 2, y - 7, '#ff6f7d');
  if (kind === 3) c.disc(x + bw / 2, y - 1, 2, mix(light.low[1], '#3f8a5c', 0.5));
  const two = bw >= 7, rows = two ? 4 : 7, step = Math.max(2, Math.floor((h - (two ? 3 : 2)) / rows));
  week.days.forEach((d, i) => {
    if (!d) return;
    const wx = two ? x + 1 + (i % 2) * (bw - 4) + (bw > 8 ? 1 : 0) * (i % 2 ? -1 : 1) : x + 1, wy = y + 2 + (two ? Math.floor(i / 2) : i) * step;
    c.rect(wx, wy, 2, two ? 2 : 1, light.glass[d.level]);
  });
}

const tones = ([light, main, shade]) => ({ light, main, shade });

export function home(w, h, { weeks = [] } = {}) {
  const wide = w > h, roof = h - 30, base = roof - 4, foot = base - 16;
  const tall = wide ? Math.min(h * 0.4, w * 0.3) : Math.min(h * 0.27, w * 0.66), peak = Math.round(w * (wide ? 0.74 : 0.66));
  const { pitch, n, x0 } = street(w, Math.min(53, weeks.length)), shown = weeks.slice(-n), most = Math.max(1, ...shown.map((k) => k.total));
  const highest = wide ? Math.min(64, h * 0.24) : 44, far = new Canvas(w, h);
  let drawn = null, light = null, stars = [];

  /** All that stands still, in the light of one hour. */
  const build = (hour) => {
    light = daylight(hour);
    sky(far, light.sky, foot + 8);
    const at = ({ x, up }) => [w * (wide ? x : 0.1 + x * 0.8), foot + 6 - up * (foot - (wide ? 34 : 26))];
    const bare = new Canvas(w, h).copy(far);
    if (light.sun) { const [x, y] = at(light.sun), r = wide ? 11 : 8, low = 1 - light.sun.up; far.glow(x, y, r * (3.4 + low * 3), mix('#fff6d0', '#ffb070', low), 0.55, 7).disc(x, y, r, mix('#fff0a8', '#ffc070', low)).disc(x, y, r - 2, mix('#fffbe0', '#ffe2a0', low)); }
    if (light.moon) { const [x, y] = at(light.moon); moon(far, x, y, wide ? 11 : 8); }
    const from = light.sun && light.sun.up > 0.55 ? [light.east ? 0.5 : -0.5, -0.6] : [light.east ? 0.6 : -0.6, 0.55];
    billow(far, w * (wide ? 0.5 : 0.05), foot - tall * (wide ? 1.1 : 1.06), Math.min(w * 0.42, 92), tones(light.far), 3, from);
    billow(far, w * (wide ? 0.87 : 0.74), foot - tall * 0.7, Math.min(w * 0.44, 96), tones(light.near), 6, from);
    if (!wide) billow(far, w * -0.1, foot - tall * 0.36, w * 0.5, tones(light.near), 8, from);
    const [p0, p1, p2, p3, haze] = light.peak;
    volcano(far, peak, foot + 6, tall, { light: p0, main: p1, shade: p2, dark: p3, haze, lit: light.east ? 1 : -1 });
    if (light.dark > 0.8) { const k = (light.dark - 0.8) * 5, top = foot + 6 - tall; far.glow(peak, top + 1, wide ? 15 : 10, '#ff7a3c', 0.6 * k, 5); for (let j = 0; j < tall * 0.2; j++) far.glaze(peak + 1 + Math.sin(j * 0.5) * 1.3 + j * 0.16, top + 3 + j, j < 5 ? '#ffc94d' : '#ff6a3c', k * (0.95 - (j / (tall * 0.2)) * 0.8)); }
    ridge(far, foot + 8, { rise: 14, wave: 70, seed: 3, color: light.hill[0], edge: light.hill[1] });
    trees(far, ridge(far, foot + 14, { rise: 12, wave: 46, seed: 8, color: light.mid[0] }), { color: light.mid[0], light: light.mid[1], seed: 5, every: 10, size: 5 });
    shown.forEach((week, i) => building(far, x0 + i * pitch, base + 2, pitch - 1, Math.round(18 + Math.sqrt(week.total / most) * (highest - 18)), week, i, light));
    const where = Math.round(w * (wide ? 0.56 : 0.3)), size = wide ? 84 : 62;
    if (light.dark > 0.1) far.glow(where, base - size * 0.45, size * 0.62, '#ffd9a0', 0.55 * light.dark, 5);
    tugu(far, where, base + 2, size);
    trees(far, ridge(far, base + 8, { rise: 7, wave: 30, seed: 21, color: light.low[0] }), { color: light.low[0], light: light.low[1], seed: 9, every: 12, size: 5 });
    const [face, lit, dark, top, shine] = light.tiles;
    tiles(far, roof, h - roof, { face, light: lit, dark, ridge: top, shine });
    stars = light.dark > 0.12 ? starsIn(far, bare, foot * (0.5 + light.dark * 0.2), 4, 190 / light.dark) : [];
  };

  const rnd = random(5), swifts = Array.from({ length: wide ? 5 : 3 }, () => [rnd(), rnd(), rnd()]);
  const cat = walker(wide ? w * 0.68 : w * 0.72, { min: 24, max: w - 26 });
  return {
    cat,
    paint(c, t, { x = null, hour = 17.75 } = {}) {
      const now = Math.round(hour * 4) / 4; // a new picture every quarter of an hour
      if (now !== drawn) { build(now); drawn = now; }
      c.copy(far);
      twinkle(c, stars, t, '#ffe9d6', light.dark > 0.9 ? '#8f9fd8' : '#8a6ab0');
      plume(c, peak, foot + 6 - tall + 2, t + 20, { size: wide ? 1.05 : 0.7, color: light.smoke[0], shade: light.smoke[1], wind: -0.6, alpha: 0.7 });
      if (light.dark < 0.95) for (const [a, b, d] of swifts) {
        const bx = ((a * w + t * (9 + b * 6)) % (w + 30)) - 15, by = foot - tall * (0.5 + d * 0.8) + Math.sin(t * 1.4 + a * 9) * 4, up = Math.sin(t * 9 + a * 20) > 0, ink = '#2a1d4a';
        c.dot(bx, by, ink).dot(bx - 1, by + (up ? -1 : 0), ink).dot(bx + 1, by + (up ? -1 : 0), ink).dot(bx - 2, by + (up ? -1 : 1), ink).dot(bx + 2, by + (up ? -1 : 1), ink);
      }
      const [trunk, leaf, leafLight] = light.palm;
      if (wide) for (const i of [0, 1]) palm(c, w - 8 + i, roof + 6, h * 0.27, { trunk, leaf, leafLight }, Math.sin(t * 0.9) * 1.6, 2);
      cat.step(c, t, roof - 3, x);
    },
  };
}
