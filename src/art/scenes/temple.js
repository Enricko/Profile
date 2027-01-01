// Prambanan before dawn, with the mist still on the field.
import { Canvas, bayer, hex, random } from '../canvas.js';
import { ridge, sky, trees, twinkle } from '../scenery.js';
import { billow, starsIn } from '../sky.js';
import { sitting } from '../cat.js';

const SKY = ['#0a1030', '#0f1a44', '#18285c', '#283c78', '#465694', '#7a72a8', '#b892b0', '#eab9a8'];
export const FIELD = '#171a3c';

/** One temple: a stair, a room, and a roof of ever smaller terraces with stone jewels on them. */
function candi(c, x, base, H, tones) {
  const [light, main, shade, dark] = tones;
  const slab = (y0, y1, half) => { for (let y = y0; y < y1; y++) for (let i = -half; i <= half; i++) { const u = i / Math.max(1, half) + (bayer(x + i, y) - 0.5) * 0.3; c.dot(x + i, y, u > 0.62 ? light : u > 0.05 ? main : u > -0.6 ? shade : dark); } };
  const jewel = (jx, y, s) => { c.rect(jx - s, y - s, s * 2 + 1, s, shade).rect(jx, y - s * 2 - 1, Math.max(1, s), s + 1, main).dot(jx + s, y - s, light).dot(jx, y - s * 2 - 2, light); };
  let y = base;
  const step = (share, half, edge = 1) => { const n = Math.max(2, Math.round(share * H)), hw = Math.round(half * H); slab(y - n, y, hw); c.rect(x - hw - edge, y - n, hw * 2 + 1 + edge * 2, 1, light).rect(x - hw - edge, y - n + 1, hw * 2 + 1 + edge * 2, 1, dark); y -= n; return hw; };
  step(0.05, 0.27); step(0.05, 0.25); step(0.03, 0.22);
  const room = Math.round(0.19 * H), rw = step(0.19, 0.17, 0);
  for (const s of [-1, 1]) { const nx = x + Math.round(s * rw * 0.64), nh = Math.round(room * 0.5); c.rect(nx - 1, y + Math.round(room * 0.25), 3, nh, dark).dot(nx, y + Math.round(room * 0.25) - 1, light); }
  const dw = Math.max(2, Math.round(H * 0.034)), dh = Math.round(room * 0.66); // the door, with a light inside
  c.rect(x - dw - 1, y + room - dh - 2, dw * 2 + 3, dh + 2, light).rect(x - dw, y + room - dh, dw * 2 + 1, dh, '#0f0a26').rect(x - 1, y + room - Math.round(dh * 0.55), 3, Math.round(dh * 0.55), '#c9743f').rect(x, y + room - Math.round(dh * 0.4), 1, Math.round(dh * 0.4), '#ffd27a');
  for (let j = 0; j < Math.round(H * 0.13); j++) { const half = Math.round(dw + 1 + j * 0.45); c.rect(x - half, y + room + j, half * 2 + 1, 1, j % 2 ? shade : light); }
  step(0.03, 0.2); step(0.02, 0.215);
  const LEVELS = [[0.085, 0.165], [0.078, 0.138], [0.07, 0.112], [0.062, 0.087], [0.054, 0.063], [0.045, 0.042]], s = Math.max(1, Math.round(H / 62));
  for (const [share, half] of LEVELS) {
    const hw = Math.round(half * H), ledge = y;
    step(share, half * 0.84, 1);
    const n = Math.max(2, Math.round((hw * 2) / (s * 5)));
    for (let i = 0; i <= n; i++) jewel(Math.round(x - hw + (i * hw * 2) / n), ledge, i === 0 || i === n ? s : Math.max(1, s - 1));
  }
  const top = Math.round(H * 0.03);
  c.rect(x - top, y - top * 2, top * 2 + 1, top * 2, main).rect(x + top, y - top * 2, 1, top * 2, light).rect(x - 1, y - top * 4, 3, top * 2, shade).rect(x, y - top * 6, 1, top * 2, light);
}

export function temple(w, h) {
  const wide = w > 260, ground = h - (wide ? 26 : 20), far = new Canvas(w, h), mid = Math.round(w * (wide ? 0.6 : 0.5)), H = Math.round(wide ? Math.min(132, h * 0.5) : Math.min(86, h * 0.4));
  sky(far, SKY, ground + 6);
  const bare = new Canvas(w, h).copy(far), rnd = random(3);
  for (let i = 0; i < w * 2.4; i++) { // the milky way
    const u = rnd(), v = (rnd() + rnd() + rnd() - 1.5) * 0.24, x = w * (0.02 + u * 0.9), y = ground * (0.06 + u * 0.46 + v);
    if (rnd() < 0.62) far.glaze(x, y, rnd() > 0.4 ? '#c9a6e8' : '#8fb4ff', 0.24 + rnd() * 0.3);
  }
  billow(far, w * 0.76, ground - H * 0.62, Math.min(90, w * 0.36), { light: '#f0b8b0', main: '#a98ab8', shade: '#6470a8' }, 4, [0.3, 0.8]);
  billow(far, w * 0.02, ground - H * 0.34, Math.min(110, w * 0.5), { light: '#f6c8b0', main: '#b894b4', shade: '#7478aa' }, 12, [0.4, 0.8]);
  const stars = starsIn(bare, bare, ground * 0.66, 5, 110).filter(({ x, y }) => far.get(x, y) === bare.get(x, y));
  ridge(far, ground + 2, { rise: 12, wave: 74, seed: 2, color: '#5a5590', edge: '#9a86b0' });
  const back = ['#8a7ab0', '#645a98', '#4c4684', '#3a3670'], front = ['#d9a4ae', '#8a6a9c', '#55487f', '#2c2856'];
  for (const [u, k] of wide ? [[-0.95, 0.42], [0.95, 0.42], [-1.5, 0.3], [1.5, 0.3]] : [[-0.78, 0.36], [0.78, 0.36]]) candi(far, Math.round(mid + u * H * 0.86), ground, H * k, back);
  candi(far, Math.round(mid - H * 0.56), ground + 1, H * 0.72, front); candi(far, Math.round(mid + H * 0.56), ground + 1, H * 0.72, front);
  candi(far, mid, ground + 2, H, front);
  const near = ridge(far, ground + 7, { rise: 5, wave: 36, seed: 11, color: '#1f2048' });
  trees(far, (x) => near(x) + 2, { color: '#1f2048', light: '#383a6c', seed: 7, every: wide ? 26 : 34, size: 6 });
  for (let y = ground + 4; y < h; y++) { const u = (y - ground - 4) / (h - ground - 4); for (let x = 0; x < w; x++) if (u > bayer(x, y)) far.dot(x, y, FIELD); }
  return {
    paint(c, t) {
      c.copy(far);
      twinkle(c, stars, t, '#fff0e6', '#8f9fd8');
      for (let k = 0; k < 3; k++) for (let x = 0; x < w; x++) { // the mist
        const y = ground - 7 + k * 5 + Math.sin(x * 0.024 + t * (0.16 + k * 0.05) + k * 2) * 3, n = 2.4 + Math.sin(x * 0.041 - t * 0.2 + k) * 2.2;
        for (let j = 0; j < n; j++) if (bayer(x, Math.round(y + j)) < 0.55) c.glaze(x, y + j, hex('#e8b4c4'), 0.34);
      }
      const u = (t / 19) % 1; // now and then one falls
      if (u < 0.035) { const q = u / 0.035; for (let i = 0; i < 12; i++) c.glaze(w * 0.16 + q * w * 0.2 - i * 1.4, h * 0.1 + q * h * 0.14 - i, '#ffffff', 0.9 - i * 0.075); }
      sitting(c, wide ? w * 0.25 : w * 0.13, ground + 13, t, { back: true });
    },
  };
}
