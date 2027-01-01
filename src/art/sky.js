// Clouds with light on them, and stars that stay behind everything.
import { bayer, hex, random } from './canvas.js';
import { starfield } from './scenery.js';

/** A heap of cloud, flat below. `from` is where the light comes from, [x, y]. */
export function billow(c, x, y, w, { light, main, shade }, seed = 1, from = [-0.6, 0.55]) {
  const rnd = random(seed), n = Math.max(4, Math.round(w / 8)), lumps = [], tones = [shade, main, light].map((k) => (typeof k === 'string' ? hex(k) : k));
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n, r = (0.3 + 0.7 * Math.sin(Math.PI * u) ** 0.9) * w * 0.15 * (0.7 + rnd() * 0.6) + 1.5;
    lumps.push([x + u * w, y - r * 0.55, r]);
    if (u > 0.2 && u < 0.8 && rnd() > 0.35) lumps.push([x + u * w + (rnd() - 0.5) * 6, y - r * (1.3 + rnd() * 0.5), r * 0.72]);
  }
  const top = Math.floor(Math.min(...lumps.map(([, cy, r]) => cy - r)));
  for (let yy = top; yy <= y; yy++) for (let xx = Math.floor(x - w * 0.05); xx <= x + w * 1.05; xx++) {
    let high = 0, v = 0;
    for (const [cx, cy, r] of lumps) {
      const dx = (xx + 0.5 - cx) / r, dy = (yy + 0.5 - cy) / r, d = dx * dx + dy * dy;
      if (d < 1) { const z = Math.sqrt(1 - d) * r; if (z > high) { high = z; v = dx * from[0] + dy * from[1] + Math.sqrt(1 - d) * 0.35; } }
    }
    if (!high) continue;
    // half from the lump it belongs to, half from the heap as a whole, so the lumps don't fall apart
    const all = ((xx - x) / w - 0.5) * 1.5 * from[0] + ((yy - top) / Math.max(1, y - top) - 0.5) * 1.3 * from[1] + 0.26;
    const k = v * 0.5 + all * 0.6 + (bayer(xx, yy) - 0.5) * 0.24;
    c.dot(xx, yy, tones[k > 0.42 ? 2 : k > 0.1 ? 1 : 0]);
  }
}

/** Star places that nothing in front covers. Take `bare` (a copy of the sky alone) before drawing the rest. */
export function starsIn(far, bare, h, seed = 3, per = 150) {
  return starfield(far.w, h, seed, per).filter(({ x, y }) => [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].every(([i, j]) => far.get(x + i, y + j) === bare.get(x + i, y + j)));
}
