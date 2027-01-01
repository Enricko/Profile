// The south coast at six in the morning.
import { Canvas, bayer, mix } from '../canvas.js';
import { palm, sky } from '../scenery.js';
import { billow } from '../sky.js';
import { sitting } from '../cat.js';

const SKY = ['#5f86c4', '#86a4d6', '#b6b7de', '#e9c0cf', '#ffcfa8', '#ffe2a0'];

export function beach(w, h) {
  const line = Math.round(h * 0.52), sand = Math.round(h * 0.8), sx = Math.round(w * 0.4), r = Math.max(8, Math.round(Math.min(w, h) * 0.11)), far = new Canvas(w, h);
  sky(far, SKY, line);
  far.glow(sx, line - r * 0.7, r * 4, '#fff6c8', 0.75, 7);
  far.disc(sx, line - r * 0.7, r, '#fff3b8').disc(sx, line - r * 0.7, r - 2, '#fffbe2');
  billow(far, w * 0.56, line - h * 0.27, Math.min(70, w * 0.4), { light: '#fff4e2', main: '#f6c9c4', shade: '#c9a3c8' }, 5, [-0.7, 0.4]);
  billow(far, -w * 0.06, line - h * 0.15, Math.min(56, w * 0.34), { light: '#fff0d2', main: '#f9c7ae', shade: '#d6a0b4' }, 9, [0.7, 0.3]);
  for (let x = Math.round(w * 0.74); x < w; x++) { // the cliffs to the west
    const u = (x - w * 0.74) / (w * 0.26), high = Math.round(h * 0.13 * Math.min(1, u * 2.6) ** 0.6 + Math.sin(x * 0.5) * 0.8 + Math.sin(x * 0.17) * 1.5);
    far.rect(x, line - high, 1, high, '#8089b4').rect(x, line - high, 1, 2, '#9fc0a8').rect(x, line - Math.round(high * (0.3 + 0.2 * Math.sin(x * 0.9))), 1, 2, '#6a6f9c');
  }
  for (let y = line; y < sand; y++) { const u = (y - line) / (sand - line), a = mix('#ffd9a2', '#4fa9b8', Math.min(1, u * 1.9)), b = mix('#8fc0cc', '#2f8ba6', u); for (let x = 0; x < w; x++) far.dot(x, y, bayer(x, y) < 0.35 + u * 0.3 ? b : a); }
  for (let y = sand; y < h; y++) for (let x = 0; x < w; x++) far.dot(x, y, (y - sand) / (h - sand) > bayer(x, y) * 1.4 ? '#e8bb7e' : '#f6d79e');
  return {
    paint(c, t) {
      c.copy(far);
      for (let y = line + 1; y < sand - 1; y++) { // the sun on the water
        const u = (y - line) / (sand - line), half = r * (0.5 + u * 1.3);
        for (let k = 0; k < 3; k++) { const v = Math.sin(y * 2.1 + t * 1.6 + k * 2.2); if (v > -0.1) c.rect(sx + Math.sin(y * 1.7 + k * 3 + t * 0.7) * half * 0.6 - (half * v) / 3, y, (half * v) / 1.6, 1, k ? '#fff3b8' : '#ffffff'); }
      }
      for (let i = 0; i < w / 14; i++) { const y = line + 4 + ((i * 13) % Math.max(4, sand - line - 8)), x = ((i * 37 + t * (2 + (i % 3))) % (w + 12)) - 6; c.rect(x, y, 4 + (i % 3) * 2, 1, '#c9eef0'); }
      for (let x = 0; x < w; x++) { // the wave running up the sand
        const y = sand - 1 + Math.sin(t * 0.8) * 2 + Math.sin(x * 0.13 + t * 0.5) * 1.4 + Math.sin(x * 0.05) * 1.6;
        c.rect(x, sand - 3, 1, Math.max(0, y - sand + 3), '#8fd6d8').rect(x, y, 1, 1, '#ffffff').rect(x, y + 1, 1, 1, '#dba868');
      }
      const bx = w * 0.66 + Math.sin(t * 0.1) * 10, by = line + 6 + Math.round(Math.sin(t * 1.2)); // a jukung, out fishing
      c.rect(bx - 9, by, 19, 1, '#ffffff').rect(bx - 8, by + 1, 17, 2, '#c9504c').rect(bx - 6, by + 3, 13, 1, '#6a2f48').dot(bx - 10, by - 1, '#ffffff').dot(bx + 10, by - 1, '#ffffff').rect(bx, by - 15, 1, 15, '#6a4650');
      for (let j = 0; j < 12; j++) c.rect(bx + 1, by - 14 + j, Math.max(1, j * 0.75), 1, j % 4 === 3 ? '#e0a33f' : '#fff3d6');
      for (let i = 0; i < 3; i++) { const gx = ((t * 5 + i * 41) % (w + 20)) - 10, gy = h * 0.16 + i * 7 + Math.sin(t + i) * 2, up = Math.sin(t * 5 + i * 2) > 0 ? -1 : 0; c.dot(gx, gy, '#ffffff').dot(gx - 1, gy + up, '#ffffff').dot(gx + 1, gy + up, '#ffffff').dot(gx - 2, gy + up, '#e9eef8').dot(gx + 2, gy + up, '#e9eef8'); }
      for (const i of [0, 1]) palm(c, w * 0.13 + i, h - 2, h * 0.56, { trunk: '#7a5248', leaf: '#2f7a5a', leafLight: '#6fbf62' }, 3 + Math.sin(t * 0.8) * 1.4, 4);
      sitting(c, w * 0.8, h - 5, t, { flip: true });
    },
  };
}
