// Landmarks and street furniture that more than one scene uses.
import { bayer, hex, mix, random } from './canvas.js';

/** Tugu Jogja, the white and gold monument in the middle of Yogyakarta. H is its height. */
export function tugu(c, x, base, H, { white = '#f4e6dc', lit = '#fffaf0', shade = '#b79bb0', gold = '#ffc94d', dark = '#c07a35' } = {}) {
  x = Math.round(x); base = Math.round(base);
  const parts = [ // height and half width from the bottom up, as shares of H
    [0.05, 0.19, 0.19, 0], [0.04, 0.165, 0.165, 0], [0.02, 0.15, 0.15, 1], [0.15, 0.115, 0.115, 2], [0.02, 0.15, 0.15, 1], [0.03, 0.12, 0.1, 0],
    [0.27, 0.092, 0.074, 3], [0.02, 0.11, 0.11, 1], [0.05, 0.08, 0.08, 2], [0.02, 0.1, 0.1, 1], [0.1, 0.062, 0.055, 0], [0.02, 0.085, 0.085, 1], [0.17, 0.062, 0.012, 4], [0.03, 0.006, 0.006, 4],
  ];
  let y = base, sum = 0;
  for (const [share, from, to, kind] of parts) {
    sum += share;
    const top = base - Math.round(sum * H), n = y - top;
    for (let j = 0; j < n; j++) {
      const u = n > 1 ? j / (n - 1) : 0, half = Math.max(kind === 4 && from < 0.01 ? 0 : 1, Math.round((from + (to - from) * u) * H)), yy = y - 1 - j;
      for (let i = -half; i <= half; i++) {
        const side = half ? i / half : 0;
        let col = side < -0.45 ? lit : side < 0.3 ? white : shade;
        if (kind === 1) col = side < 0.3 ? gold : dark;
        if (kind === 4) col = (i + j * 2) % 5 < 2 ? dark : side < 0.2 ? gold : mix(gold, dark, 0.5);
        if (kind === 2 && Math.abs(side) < 0.55 && j > 0 && j < n - 1) col = (i + j) % 2 ? gold : white;
        if (kind === 3 && Math.abs(side) < 0.34 && u > 0.12 && u < 0.88) col = Math.abs(side) < 0.12 ? gold : shade;
        c.dot(x + i, yy, col);
      }
    }
    y = top;
  }
}

/** A street lamp of Malioboro: a dark green post, curled arms and two glass globes. */
export function lamp(c, x, base, H = 38, { on = true, post = '#1f4a50', light = '#3f7a78', globes = 2 } = {}) {
  x = Math.round(x); base = Math.round(base);
  const top = base - H;
  c.rect(x - 2, base - 3, 5, 3, post).rect(x - 1, base - 6, 3, 3, post).rect(x, top + 6, 1, H - 6, post).rect(x - 1, top + 14, 3, 1, light);
  const arm = globes === 2 ? [-6, 6] : [0];
  for (const a of arm) {
    if (a) c.line(x, top + 10, x + a, top + 7, light).dot(x + a, top + 6, light);
    if (on) c.glow(x + a + 0.5, top + 3, 17, '#ffcf6a', 0.34, 4);
    c.disc(x + a + 0.5, top + 3, 3, on ? '#ffe9b0' : '#7c8aa0').rect(x + a, top - 1, 1, 1, light);
    if (on) c.rect(x + a - 1, top + 1, 2, 2, '#ffffff');
  }
  if (globes === 2) c.rect(x, top + 2, 1, 5, post).rect(x - 1, top + 1, 3, 1, '#ffc94d');
}

/** Clay roof tiles over the whole width from y0 down, with a ridge on top. */
/** colors: face, light, dark, ridge, shine. */
export function tiles(c, y0, h, { face = '#8a4352', light = '#b9636a', dark = '#57294a', ridge = '#c97a6c', shine = '#f0a58a' } = {}) {
  for (let y = y0; y < y0 + h; y++) {
    const j = y - y0, row = Math.floor(j / 6), in6 = j % 6, off = (row % 2) * 4;
    for (let x = 0; x < c.w; x++) {
      const i = (x + off) % 8, curve = i === 0 || i === 7 ? 1 : 0;
      let col = in6 >= 5 - curve ? dark : i === 7 ? mix(face, dark, 0.55) : i < 3 && in6 < 3 ? light : face;
      if (in6 === 0) col = mix(dark, '#1a1233', 0.25);
      if ((row * 37 + Math.floor((x + off) / 8) * 17) % 11 === 0 && in6 && in6 < 5) col = mix(col, '#3a2250', 0.28);
      c.dot(x, y, mix(col, '#1a1233', Math.min(0.55, j / (h * 1.7))));
    }
  }
  c.rect(0, y0 - 4, c.w, 5, ridge).rect(0, y0 - 4, c.w, 1, shine).rect(0, y0, c.w, 1, dark);
  for (let x = 5; x < c.w; x += 12) c.rect(x, y0 - 3, 1, 3, mix(ridge, dark, 0.6));
}

/** A round leafy tree with a lit side. */
export function tree(c, x, base, r, { trunk = '#3a2440', tones = ['#2a2350', '#3a2f66', '#5a3f78'], seed = 1, tall = 1.1 } = {}) {
  const rnd = random(seed), cy = base - r * tall - r * 0.5;
  c.rect(x - 1, cy, Math.max(2, Math.round(r / 5)), base - cy, trunk);
  const lumps = Array.from({ length: 7 }, (_, i) => { const a = (i / 7) * Math.PI * 2 + rnd(); return [Math.cos(a) * 0.58, Math.sin(a) * 0.42, 0.4 + rnd() * 0.2]; });
  lumps.push([0, 0, 0.75]);
  tones.forEach((col, i) => { for (const [dx, dy, q] of lumps) { const rr = r * q * (1 - i * 0.22); if (rr > 0.7) c.disc(x + (dx - i * 0.1) * r, cy + (dy - i * 0.13) * r, rr, col); } });
  for (let i = 0; i < r * 2; i++) { const a = rnd() * 6.3, d = Math.sqrt(rnd()) * r * 0.85; c.dot(x + Math.cos(a) * d, cy + Math.sin(a) * d * 0.75, tones[rnd() < 0.5 ? 2 : 0]); }
}

/** Warm light falling in a cone, in dithered steps. */
export function cone(c, x, y, h, spread, color = '#ffcf6a', strength = 0.4) {
  for (let j = 0; j < h; j++) {
    const half = spread * (0.18 + 0.82 * (j / h));
    for (let i = -Math.round(half); i <= half; i++) {
      const v = (1 - j / h) * (1 - Math.abs(i) / (half + 1));
      if (v * 1.5 > bayer(x + i + 99, y + j)) c.glaze(x + i, y + j, hex(color), strength * v);
    }
  }
}
