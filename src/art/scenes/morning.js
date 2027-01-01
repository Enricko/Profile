// Morning in the grass, and time to sleep.
import { Canvas, random } from '../canvas.js';
import { ridge, sky, trees } from '../scenery.js';
import { billow } from '../sky.js';
import { sleeping } from '../cat.js';

export function morning(w, h) {
  const far = new Canvas(w, h), base = h - 15, rnd = random(9);
  sky(far, ['#f6e3bd', '#dfe6cf', '#b9dfdc', '#a5d8e2'], base);
  billow(far, w * 0.1, h * 0.52, Math.min(80, w * 0.34), { light: '#ffffff', main: '#eef4f0', shade: '#b9d3de' }, 5, [0.5, -0.5]);
  billow(far, w * 0.7, h * 0.56, Math.min(78, w * 0.34), { light: '#ffffff', main: '#eef4f0', shade: '#b9d3de' }, 11, [0.5, -0.5]);
  trees(far, ridge(far, base, { rise: 12, wave: 52, seed: 4, color: '#7fbf7a', edge: '#b5dc8a' }), { color: '#5fa868', light: '#9bd484', seed: 3, every: 15, size: 6 });
  ridge(far, base + 4, { rise: 5, wave: 30, seed: 8, color: '#4f9f52', edge: '#9be08a' });
  for (let i = 0; i < w * 0.9; i++) { const x = rnd() * w, y = base + 2 + rnd() * 13; far.rect(x, y, 1, 2, rnd() > 0.5 ? '#3e8a4a' : '#7fcf6a'); }
  for (let i = 0; i < w / 9; i++) { const x = rnd() * w, y = base + 3 + rnd() * 9, col = ['#fff6ee', '#ffd76a', '#ff9fc0'][i % 3]; far.rect(x - 1, y, 3, 1, col).rect(x, y - 1, 1, 3, col).dot(x, y, '#f08a3c').rect(x, y + 2, 1, 2, '#2f7a45'); }
  return {
    paint(c, t) {
      c.copy(far);
      sleeping(c, w * 0.5, base + 7, t);
      for (let i = 0; i < 3; i++) { const a = ((t + i * 1.5) / 4.5) % 1; if (a < 0.9) c.text(w * 0.5 + 18 + a * 7 + Math.sin(a * 9) * 2, base - 31 - a * 14, a < 0.4 ? 'z' : 'Z', '#3a5a78'); }
      for (let i = 0; i < 2; i++) { const x = w * (0.3 + i * 0.42) + Math.sin(t * 0.6 + i * 3) * 24, y = base - 8 + Math.sin(t * 1.7 + i) * 6, open = Math.sin(t * 11 + i) > 0; const col = i ? '#f0803c' : '#4f8df0'; c.dot(x, y, '#2a2233').rect(x - (open ? 2 : 1), y - 1, open ? 2 : 1, 2, col).rect(x + 1, y - 1, open ? 2 : 1, 2, col); }
    },
  };
}
