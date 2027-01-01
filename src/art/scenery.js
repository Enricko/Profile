// The world outside: sky, moon, a volcano, hills, a village, palms, fireworks.
// Everything takes the size it is given, so a phone, a computer and a share
// picture each get their own framing of the same place.

import { bayer, hex, mix, random } from './canvas.js';

const packed = (c) => (typeof c === 'string' ? hex(c) : c);

export const SKIES = { // top to horizon
  dusk: ['#241a4f', '#46286c', '#7d3a7c', '#c4567a', '#f08463', '#ffc27a'],
  evening: ['#141640', '#262661', '#47337d', '#7a438d', '#b85c8a', '#e98a7c'],
  night: ['#0a0f2e', '#101a47', '#192b66', '#264284', '#3a5f9e', '#5a86b5'],
  deep: ['#070a22', '#0d1238', '#151d52', '#1f2c6d', '#2f4387', '#48649f'],
  teal: ['#061827', '#0a273c', '#0f3d55', '#17586b', '#2b7a80', '#55a08f'],
  violet: ['#110a2e', '#21104a', '#3a1a68', '#5e2a83', '#8a3f97', '#bd62a4'],
  ember: ['#14091f', '#2a0f35', '#4d1642', '#7f2148', '#b8393f', '#ee7040'],
  dawn: ['#33508f', '#5570ab', '#8b8cbd', '#cc9cb8', '#ffb796', '#ffe3a3'],
};

/** A dithered gradient from the top down to y1. */
export function sky(c, stops, y1 = c.h, y0 = 0) {
  const n = stops.length - 1, cs = stops.map(packed), sub = 3, ramp = [];
  for (let i = 0; i < n; i++) for (let k = 0; k < sub; k++) ramp.push(mix(cs[i], cs[i + 1], k / sub));
  ramp.push(cs[n]);
  for (let y = Math.max(0, y0); y < Math.min(c.h, y1); y++) {
    const v = ((y - y0) / (y1 - y0)) * (ramp.length - 1), k = Math.floor(v), f = v - k;
    for (let x = 0; x < c.w; x++) c.px[y * c.w + x] = f > bayer(x, y) ? ramp[Math.min(ramp.length - 1, k + 1)] : ramp[k];
  }
}

/** Star places for a scene; draw them with twinkle(). */
export function starfield(w, h, seed = 3, per = 150) {
  const rnd = random(seed);
  return Array.from({ length: Math.round((w * h) / per) }, () => ({
    x: Math.floor(rnd() * w), y: Math.floor(rnd() ** 1.4 * h), size: rnd() < 0.1 ? 2 : rnd() < 0.4 ? 1 : 0, phase: rnd() * 6, slow: 2 + rnd() * 4,
  }));
}
export function twinkle(c, stars, t, tint = '#fff4d6', dim = '#8f9fd8') {
  for (const s of stars) {
    const v = Math.sin(((t + s.phase) / s.slow) * Math.PI * 2);
    if (s.size === 0) { c.glaze(s.x, s.y, dim, 0.75); continue; }
    if (v < -0.75) { c.glaze(s.x, s.y, tint, 0.35); continue; }
    c.dot(s.x, s.y, tint);
    if (s.size === 2 && v > -0.2) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) c.glaze(s.x + dx, s.y + dy, tint, v > 0.6 ? 0.7 : 0.35);
  }
}

export function moon(c, cx, cy, r, { light = '#fdf3cf', shade = '#e2cf9f', halo = '#cdd8ff' } = {}) {
  c.glow(cx, cy, r * 3.2, halo, 0.34, 6);
  c.disc(cx, cy, r, shade).disc(cx - r * 0.12, cy - r * 0.12, r * 0.88, light);
  for (const [x, y, k] of [[-0.35, -0.2, 0.2], [0.25, 0.3, 0.26], [0.35, -0.38, 0.13], [-0.25, 0.48, 0.12], [0.02, -0.55, 0.1]]) c.disc(cx + x * r, cy + y * r, Math.max(1, k * r), shade);
}

/** A flat-bottomed cloud made of discs, lit from above. */
export function cloud(c, x, y, w, light, main, shade, seed = 1) {
  const rnd = random(seed), n = Math.max(3, Math.round(w / 9)), lumps = [];
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n;
    lumps.push([x + u * w, (0.35 + 0.65 * Math.sin(Math.PI * u) ** 0.8) * w * 0.17 * (0.75 + rnd() * 0.5) + 1.5]);
  }
  for (const [col, up] of [[shade, 0], [main, 1], [light, 3]])
    for (const [cx, r] of lumps) {
      const rr = r - up * 0.7;
      if (rr <= 0) continue;
      for (let yy = Math.floor(y - r * 1.7); yy <= y; yy++) {
        const cy = y - r * 0.6 - up * 0.4, half = Math.sqrt(Math.max(0, rr * rr - (yy + 0.5 - cy) ** 2));
        if (half > 0.5) c.rect(cx - half - (up === 3 ? 0.6 : 0), yy, half * 2, 1, col);
      }
    }
  c.rect(x + 2, y, w - 4, 1, shade);
}

/** The outline of the volcano: height above its foot at x. */
export function cone(x, cx, height, spread) {
  const d = Math.abs(x + 0.5 - cx), rim = height * 0.07;
  const crater = d < rim ? 1 - 0.045 * (1 - d / rim) : 1;
  return height * Math.exp(-Math.max(0, d - rim) / spread) * crater;
}

/** Merapi: a steep cone, lit from one side, with gullies running down. */
export function volcano(c, cx, base, height, { light, main, shade, dark, haze = null, lit = -1, seed = 5 }) {
  const spread = height * 0.72, rnd = random(seed);
  const gully = Array.from({ length: 26 }, () => ({ a: (rnd() - 0.5) * 2.4, w: 0.02 + rnd() * 0.05, from: rnd() * 0.35, deep: 0.35 + rnd() * 0.65 }));
  for (let x = Math.max(0, Math.floor(cx - height * 2.6)); x < Math.min(c.w, cx + height * 2.6); x++) {
    const top = cone(x, cx, height, spread);
    for (let y = Math.max(0, Math.round(base - top)); y < base; y++) {
      const down = 1 - (base - y) / height;                 // 0 at the rim, 1 at the foot
      const half = spread * Math.log(1 / Math.max(0.02, 1 - down)) + height * 0.07;
      const a = (x + 0.5 - cx) / Math.max(3, half);           // -1 to 1 across the cone
      let v = 0.5 - a * 0.55 * lit * -1;                     // the lit side
      for (const g of gully) {
        if (down < g.from) continue;
        const d = Math.abs(a - g.a * (0.6 + 0.4 * down));
        if (d < g.w) v -= 0.22 * g.deep; else if (d < g.w * 2.2 && (a - g.a) * lit > 0) v += 0.12 * g.deep;
      }
      const k = v * 3 + (bayer(x, y) - 0.5) * 0.9;
      let col = k > 2.1 ? light : k > 1.25 ? main : k > 0.5 ? shade : dark;
      if (haze) { const f = Math.max(0, down - 0.45) / 0.55; if (f * 0.95 > bayer(x + 1, y + 2)) col = haze; }
      c.px[y * c.w + x] = typeof col === 'string' ? hex(col) : col;
    }
  }
}

/** Smoke that rises, spreads and leans with the wind. */
export function plume(c, x, y, t, { size = 1, color = '#cfc6dd', shade = '#9a8fb5', wind = 0.5, rate = 1.1, puffs = 9, life = 7, alpha = 0.8 } = {}) {
  for (let i = 0; i < puffs; i++) {
    const age = ((t * rate) / life + i / puffs) % 1, k = Math.floor((t * rate) / life + i / puffs);
    const wob = Math.sin((i * 2.4 + k) * 1.7);
    const r = (1.5 + age * 8) * size, px = x + (wob * 3 * age + wind * age * age * 34) * size, py = y - age * 40 * size;
    const a = alpha * (age < 0.1 ? age * 10 : 1 - Math.max(0, age - 0.35) / 0.65);
    for (let yy = Math.floor(py - r); yy <= py + r; yy++) for (let xx = Math.floor(px - r); xx <= px + r; xx++) {
      const d = Math.hypot(xx + 0.5 - px, yy + 0.5 - py);
      if (d > r || a <= bayer(xx, yy)) continue;
      c.dot(xx, yy, xx - px + (yy - py) * 1.4 > r * 0.5 ? shade : color);
    }
  }
}

/** Rolling ground across the whole width; returns the height function. */
export function ridge(c, base, { rise = 14, wave = 60, seed = 1, color, edge = null, rough = 0 }) {
  const rnd = random(seed), a = rnd() * 9, b = rnd() * 9, col = packed(color), top = edge && packed(edge);
  const at = (x) => base - rise * (0.55 + 0.32 * Math.sin(x / wave + a) + 0.16 * Math.sin(x / (wave * 0.37) + b)) - (rough ? Math.abs(Math.sin(x * 0.9 + a) * Math.sin(x * 0.37 + b)) * rough : 0);
  for (let x = 0; x < c.w; x++) {
    const y = Math.round(at(x));
    c.rect(x, y, 1, c.h - y, col);
    if (top) c.dot(x, y, top);
  }
  return at;
}

/** A Javanese house: a steep middle roof over a wide low one. */
export function joglo(c, x, y, w, { roof, roofLight, roofDark, wall, wood, glow = null, warm = '#ffd27a' }) {
  const h = Math.max(5, Math.round(w * 0.2));
  c.rect(x + 2, y - h, w - 4, h, wall);
  for (let i = 0; i < w - 4; i += Math.max(5, Math.round(w / 6))) c.rect(x + 2 + i, y - h, 1, h, wood);
  c.rect(x + w - 3, y - h, 1, h, wood);
  // openings
  const n = Math.max(1, Math.floor((w - 8) / 8)), step = (w - 4) / n;
  for (let i = 0; i < n; i++) {
    const wx = Math.round(x + 2 + step * (i + 0.5)) - 1;
    c.rect(wx, y - h + 2, 3, h - 3, glow ? warm : wood);
    if (glow) c.dot(wx + 1, y - h + 2, '#fff3c4');
  }
  // the wide skirt
  const skirt = Math.max(3, Math.round(w * 0.13)), body = Math.max(4, Math.round(w * 0.2));
  let ty = y - h - 1;
  for (let j = 0; j < skirt; j++, ty--) c.rect(x - 2 + j, ty, w + 4 - 2 * j, 1, j === 0 ? roofDark : roof);
  const mid = Math.round(w * 0.5), mx = x + Math.round((w - mid) / 2);
  for (let j = 0; j < body; j++, ty--) {
    const k = Math.round((j * mid * 0.2) / body);
    c.rect(mx + k, ty, mid - 2 * k, 1, roof);
    c.rect(mx + k, ty, 1, 1, roofLight);
    c.rect(mx + mid - k - Math.max(2, Math.round(mid * 0.22)), ty, Math.max(2, Math.round(mid * 0.22)), 1, roofDark);
  }
  const k = Math.round(mid * 0.2);
  c.rect(mx + k - 2, ty, mid - 2 * k + 4, 1, roofLight);
  c.dot(mx + k - 2, ty - 1, roofLight).dot(mx + mid - k + 1, ty - 1, roofLight);
  return ty;
}

export function palm(c, x, y, h, { trunk, leaf, leafLight }, sway = 0, seed = 0) {
  const rnd = random(seed + 11), lean = (rnd() - 0.5) * h * 0.3;
  let tx = x, ty = y;
  for (let j = 0; j <= h; j++) {
    const u = j / h;
    tx = x + lean * u * u + sway * u * u;
    ty = y - j;
    c.rect(tx, ty, u < 0.35 && h > 26 ? 2 : 1, 1, trunk);
  }
  const n = 9, len = Math.max(6, h * 0.4);
  for (let i = 0; i < n; i++) {
    const ang = -Math.PI * (0.02 + (i / (n - 1)) * 0.96) + sway * 0.03, l = len * (0.85 + rnd() * 0.3);
    const col = i % 3 === 1 ? leafLight : leaf;
    for (let s = 0; s <= l; s += 0.5) {
      const u = s / l, px = tx + Math.cos(ang) * s, py = ty + Math.sin(ang) * s * 0.8 + u * u * l * (0.34 + 0.5 * Math.abs(Math.cos(ang)));
      c.dot(Math.round(px), Math.round(py), col);
      if (u > 0.15 && u < 0.92) c.dot(Math.round(px), Math.round(py) + 1, leaf);
      if (u > 0.3 && u < 0.8 && Math.round(s * 2) % 3 === 0) c.dot(Math.round(px), Math.round(py) + 2, leaf);
    }
  }
}

/** Leafy round trees as a dark hedge along a line. */
export function trees(c, at, { color, light, seed = 2, every = 9, size = 5 }) {
  const rnd = random(seed);
  for (let x = -4; x < c.w + 6; x += every * (0.6 + rnd() * 0.8)) {
    const r = size * (0.6 + rnd() * 0.7), y = at(x) - r * 0.45;
    c.disc(x, y, r, color);
    if (light) for (let k = 0; k < r * 1.4; k++) c.dot(x - r * 0.6 + rnd() * r * 0.9, y - r * 0.7 + rnd() * r * 0.7, light);
  }
}

/** Rice terraces in the foreground, their water holding the color of the sky. */
export function paddies(c, y0, { bank, bankLight, water, shine, plant }, t = 0, seed = 4) {
  const rnd = random(seed);
  let y = y0, k = 0;
  while (y < c.h + 6) {
    const h = 5 + k * 2.2, off = rnd() * 40, amp = 2 + k * 0.7;
    const edge = (x) => y + Math.sin((x + off) / (26 + k * 7)) * amp + Math.sin((x + off * 2) / (11 + k * 3)) * amp * 0.25;
    for (let x = 0; x < c.w; x++) {
      const top = Math.round(edge(x));
      c.rect(x, top, 1, 1, bankLight).rect(x, top + 1, 1, 1 + (k > 1 ? 1 : 0), bank);
      c.rect(x, top + 2 + (k > 1 ? 1 : 0), 1, c.h - top, water);
    }
    for (let i = 0; i < c.w / 16; i++) {
      const x = Math.floor(rnd() * c.w), yy = Math.round(edge(x)) + 4 + Math.floor(rnd() * Math.max(1, h - 5)), l = 3 + Math.floor(rnd() * (4 + k * 2));
      if (Math.sin(t * 1.3 + i * 1.9) > -0.5) c.rect(x, yy, l, 1, shine);
    }
    if (plant && k > 0) for (let row = 0; row < 1 + (h > 9 ? 1 : 0); row++) for (let x = Math.floor(rnd() * 6); x < c.w; x += 6 + Math.min(4, k)) {
      const yy = Math.round(edge(x)) + 5 + row * 5 + (k > 2 ? 1 : 0);
      c.dot(x, yy, plant).dot(x - 1, yy - 1, plant).dot(x + 1, yy - 1, plant);
    }
    y += h; k++;
  }
}

const SPARKS = [['#fff3c4', '#ffd05a', '#f08a3c'], ['#ffe3ee', '#ff8fb8', '#c64d88'], ['#dcfbff', '#6fe0ea', '#2b8f90'], ['#efe0ff', '#b98af0', '#7049ba'], ['#e6ffd8', '#8be07a', '#3e9553']];
/** Fireworks over an area, one after another, for as long as t runs. */
export function fireworks(c, t, { x = 0, y = 0, w = c.w, h = c.h / 2, every = 0.9, seed = 9, size = 1 } = {}) {
  for (let k = Math.floor(t / every); k > t / every - 3.4 / every && k >= 0; k--) {
    const rnd = random(seed * 131 + k), age = t - k * every;
    const cx = x + w * (0.12 + rnd() * 0.76), cy = y + h * (0.12 + rnd() * 0.6), [hot, mid, cold] = SPARKS[Math.floor(rnd() * SPARKS.length)];
    const rise = 0.7, big = (16 + rnd() * 14) * size, n = 18 + Math.floor(rnd() * 10), ring = rnd() < 0.35;
    if (age < rise) {
      const u = age / rise, yy = cy + (1 - u) ** 1.7 * (c.h * 0.42);
      c.dot(cx, yy, hot).dot(cx, yy + 1, mid);
      for (let j = 2; j < 7; j++) if (rnd() > 0.4) c.glaze(cx + (rnd() - 0.5) * 2, yy + j, cold, 0.8 - j * 0.09);
      continue;
    }
    const a = (age - rise) / 2.4;
    if (a >= 1) continue;
    if (a < 0.08) c.disc(cx, cy, 3 * size, '#ffffff').glow(cx, cy, big * 1.2, hot, 0.4);
    const out = 1 - (1 - a) ** 3;
    for (let i = 0; i < n; i++) {
      const ang = (i / n) * Math.PI * 2 + rnd() * 0.2, reach = ring ? 0.95 : i % 2 ? 1 : 0.55 + rnd() * 0.2;
      for (let j = 0; j < 5; j++) {
        const o = Math.max(0, out - j * 0.055 * (1 - a)), px = cx + Math.cos(ang) * big * reach * o, py = cy + Math.sin(ang) * big * reach * o * 0.95 + a * a * 13 * size;
        if (a > 0.55 && rnd() < (a - 0.55) * 2) continue;
        c.dot(px, py, j === 0 ? (a < 0.4 ? hot : mid) : j < 3 ? (a < 0.6 ? mid : cold) : cold);
      }
    }
  }
}

/** A paper sky lantern, lit from inside. */
export function lantern(c, x, y, size, t = 0, phase = 0) {
  x = Math.round(x); y = Math.round(y);
  const f = Math.sin(t * 5 + phase * 7) > 0.3;
  if (size <= 1) { c.dot(x, y, '#ffd27a').dot(x, y + 1, '#f08a3c'); return; }
  if (size === 2) { c.rect(x - 1, y, 3, 3, '#ffb85c').rect(x - 1, y, 3, 1, '#e2794a').dot(x, y + 2, '#fff3c4').glow(x + 0.5, y + 1.5, 5, '#ff9d5c', 0.25, 3); return; }
  const w = size === 3 ? 5 : 9, h = size === 3 ? 7 : 12;
  c.glow(x + 0.5, y + h * 0.6, w * 1.9, '#ff9d5c', 0.34, 4);
  for (let j = 0; j < h; j++) {
    const u = j / (h - 1), half = (w / 2) * (u < 0.2 ? 0.62 + u * 1.9 : 1 - (u - 0.2) * 0.32);
    const col = u < 0.12 ? '#c95b45' : u < 0.4 ? '#f08a4b' : u < 0.7 ? '#ffb85c' : '#ffd98a';
    c.rect(x + 0.5 - half, y + j, half * 2, 1, col);
    c.dot(x + 0.5 + half - 1, y + j, mix(col, '#a03c45', 0.4));
  }
  c.rect(x - 1, y + h - 2, 3, 1, f ? '#ffffff' : '#fff3c4').rect(x - (size === 3 ? 1 : 2), y + h, size === 3 ? 3 : 5, 1, '#8a4038');
}
