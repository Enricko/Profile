// The attic under that roof: a desk with too many screens, and the cat at work.
import { Canvas, mix, random } from '../canvas.js';
import { cone } from '../places.js';
import { daylight } from '../daylight.js';
import { moon, sky, volcano } from '../scenery.js';
import { sitting } from '../cat.js';

export const WALL = '#3a2130';
const WOOD = { light: '#b5754f', main: '#8f5640', shade: '#6a3c36', dark: '#45262c' };

/** The wall of planks; the page paints the same colors above the picture. */
function planks(c, y1) {
  c.rect(0, 0, c.w, c.h, WALL);
  for (let x = 0; x < c.w; x += 24) c.rect(x, 0, 1, y1, '#2c1826').rect(x + 1, 0, 1, y1, '#472a39');
  c.rect(0, y1 - 5, c.w, 5, WOOD.shade).rect(0, y1 - 5, c.w, 1, WOOD.light).rect(0, y1, c.w, c.h - y1, WOOD.main);
  const rnd = random(4);
  for (let y = y1 + 1, k = 0; y < c.h; k++) {
    const hh = 5 + k * 2;
    c.rect(0, y, c.w, 1, WOOD.light).rect(0, y + hh - 1, c.w, 1, WOOD.dark);
    for (let x = rnd() * 40; x < c.w; x += 40 + rnd() * 50) c.rect(x, y, 1, hh, WOOD.dark);
    for (let i = 0; i < c.w / 9; i++) c.rect(rnd() * c.w, y + 1 + rnd() * (hh - 2), 3 + rnd() * 7, 1, WOOD.shade);
    y += hh;
  }
  c.rect(0, y1, c.w, 2, '#3a1f28');
}

function shelf(c, x, base, w, h) {
  c.rect(x, base - h, w, h, WOOD.dark).rect(x, base - h, 2, h, WOOD.main).rect(x + w - 2, base - h, 2, h, WOOD.shade).rect(x - 1, base - h - 2, w + 2, 3, WOOD.light);
  const rnd = random(12), SPINES = ['#c9504c', '#3f8f94', '#e0a33f', '#5b6bc4', '#8f5fb5', '#e7dccb', '#4f9f62', '#d9787a'];
  for (let y = base - h + 21; y <= base + 1; y += 20) {
    c.rect(x + 2, y - 2, w - 4, 2, WOOD.main).rect(x + 2, y - 2, w - 4, 1, WOOD.light);
    let bx = x + 3;
    while (bx < x + w - 6) {
      const bw = 2 + Math.floor(rnd() * 3), bh = 10 + Math.floor(rnd() * 5), col = SPINES[Math.floor(rnd() * SPINES.length)];
      if (rnd() < 0.12) { bx += 3; continue; }
      c.rect(bx, y - 2 - bh, bw, bh, col).rect(bx, y - 2 - bh, 1, bh, mix(col, '#ffffff', 0.3));
      if (bw > 2) c.rect(bx, y - 5, bw, 1, mix(col, '#1a1233', 0.4)).rect(bx, y - bh + 1, bw, 1, '#ffe2a8');
      bx += bw + (rnd() < 0.2 ? 1 : 0);
    }
  }
}

function pane(c, x, y, w, h, hour) {
  const v = new Canvas(w, h), light = daylight(hour), at = (p) => [w * (0.1 + 0.8 * p.x), h * (0.94 - 0.74 * p.up)];
  sky(v, light.sky, h + 8);
  if (light.dark > 0.3) for (const [sx, sy] of [[5, 6], [14, 11], [33, 5], [41, 15], [25, 9], [8, 21], [48, 8]]) v.dot(sx % w, sy % h, '#fff4d6');
  if (light.sun) { const [sx, sy] = at(light.sun); v.glow(sx, sy, 20, '#fff3b8', 0.5, 4).disc(sx, sy, 5, '#fff3b8'); }
  if (light.moon) moon(v, ...at(light.moon), 6);
  const [p0, p1, p2, p3] = light.peak;
  volcano(v, w * 0.38, h + 4, h * 0.62, { light: p0, main: p1, shade: p2, dark: p3, lit: light.east ? 1 : -1 });
  c.rect(x - 4, y - 4, w + 8, h + 8, WOOD.shade).rect(x - 4, y - 4, w + 8, 1, WOOD.light).rect(x - 4, y - 4, 1, h + 8, WOOD.light).paste(v, x, y);
  c.rect(x + w / 2 - 1, y, 2, h, WOOD.main).rect(x, y + h / 2 - 1, w, 2, WOOD.main).rect(x - 7, y + h + 3, w + 14, 4, WOOD.main).rect(x - 7, y + h + 3, w + 14, 1, WOOD.light);
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { // curtains, tied at the sides
    const cx = s < 0 ? x - 6 + i : x + w + 5 - i, fall = h - Math.round(i * 2.6);
    c.rect(cx, y - 5, 1, fall, i % 3 === 0 ? '#1f5a62' : i % 3 === 1 ? '#3a8f8f' : '#2b7378');
  }
  c.rect(x - 9, y - 7, w + 18, 2, '#e0a33f');
}

const INK = { code: ['#7fe3d4', '#ffc94d', '#ff8fb8', '#9fb4ff', '#fdf3cf'] };
function screen(c, x, y, w, h, kind, t) {
  c.rect(x - 2, y - 2, w + 4, h + 4, '#1c1a2c').rect(x - 2, y - 2, w + 4, 1, '#56536f').rect(x + w / 2 - 2, y + h + 2, 4, 4, '#2c2a3e').rect(x + w / 2 - 7, y + h + 5, 14, 2, '#3b394f');
  if (kind === 'code') {
    c.rect(x, y, w, h, '#16223a').rect(x, y, 3, h, '#1f3050');
    const roll = Math.floor(t * 1.5);
    for (let j = 0; j < Math.floor(h / 2); j++) {
      const rnd = random((j + roll) * 7 + 3);
      if (rnd() < 0.18) continue;
      let lx = x + 4 + Math.floor(rnd() * 4) * 2;
      for (let k = 0; k < 3 && lx < x + w - 3; k++) { const n = Math.min(x + w - 1 - lx, 2 + Math.floor(rnd() * 8)); c.rect(lx, y + 1 + j * 2, n, 1, INK.code[Math.floor(rnd() * 5)]); lx += n + 2; }
    }
    if (t % 1 < 0.5) c.rect(x + 8, y + h - 2, 2, 1, '#ffffff');
  } else if (kind === 'map') { // ships on a chart
    c.rect(x, y, w, h, '#12365a').disc(x + 5, y + 4, 4, '#3f8a66').disc(x + w - 4, y + h - 3, 5, '#3f8a66').disc(x + w - 9, y + h, 3, '#d9b06a');
    for (let i = 0; i < 4; i++) { const u = (t * 0.05 + i * 0.27) % 1; c.rect(x + 1 + u * (w - 4), y + 3 + ((i * 7) % (h - 5)) + Math.sin(u * 6) * 1.5, 2, 1, i % 2 ? '#ffc94d' : '#ff7f7a'); }
  } else { // a live chart
    c.rect(x, y, w, h, '#1d1738');
    for (let i = 0; i < w; i++) { const v = (Math.sin((i + t * 6) * 0.35) + Math.sin((i + t * 6) * 0.13) + 2) / 4, top = Math.round(v * (h - 5)); c.rect(x + i, y + h - 2 - top, 1, top + 1, '#2f6a78').dot(x + i, y + h - 2 - top, '#7fe3d4'); }
  }
  c.glow(x + w / 2, y + h / 2, w * 0.9, kind === 'chart' ? '#7fe3d4' : '#8fb4ff', 0.16, 4);
}

function rack(c, x, base, h, t) {
  c.rect(x, base - h, 30, h, '#1b1a2b').rect(x, base - h, 30, 1, '#5c5a78').rect(x, base - h, 1, h, '#45435e').rect(x + 2, base, 4, 2, '#0f0e1a').rect(x + 24, base, 4, 2, '#0f0e1a');
  for (let y = base - h + 4, k = 0; y < base - 8; y += 9, k++) {
    c.rect(x + 3, y, 24, 7, '#2f2d47').rect(x + 3, y, 24, 1, '#4b4968');
    for (let i = 0; i < 4; i++) c.rect(x + 5 + i * 3, y + 2, 2, 3, '#1b1a2b');
    for (let i = 0; i < 3; i++) c.dot(x + 20 + i * 2, y + 3, Math.sin(t * (3 + k) + i * 2 + k) > -0.2 ? ['#8be07a', '#8be07a', '#ffc94d'][i] : '#3d4a4a');
  }
}

export function room(w, h) {
  const wide = w > 260, floor = h - 24, far = new Canvas(w, h), mid = Math.round(wide ? w * 0.52 : w * 0.44), half = wide ? 62 : 42;
  planks(far, floor);
  if (wide) shelf(far, Math.round(w * 0.05), floor, 58, 84);
  const desk = floor - 32, lampAt = mid + half - 10;
  // the desk
  far.rect(mid - half, desk, half * 2, 5, WOOD.light).rect(mid - half, desk + 4, half * 2, 2, WOOD.dark);
  for (const x of [mid - half + 4, mid + half - 9]) far.rect(x, desk + 6, 5, floor + 6 - desk - 6, WOOD.main).rect(x, desk + 6, 1, floor - desk, WOOD.light);
  far.rect(mid - half + 9, desk + 6, 20, 15, WOOD.shade).rect(mid - half + 9, desk + 13, 20, 1, WOOD.dark).rect(mid - half + 17, desk + 9, 4, 1, '#e0a33f').rect(mid - half + 17, desk + 16, 4, 1, '#e0a33f');
  // a rug
  for (let j = 0; j < 9; j++) { const r = half * 0.82 + Math.sin((j / 8) * Math.PI) * 8; far.rect(mid - r, floor + 7 + j, r * 2, 1, j % 4 === 0 ? '#e0a33f' : j % 2 ? '#8a3050' : '#a43d5a'); }
  if (wide) { // a plant and a batik cloth on the wall
    const px = Math.round(w * 0.865);
    far.rect(px - 6, floor - 8, 13, 9, '#c9694c').rect(px - 7, floor - 10, 15, 3, '#e08a63');
    for (let i = 0; i < 9; i++) { const a = -Math.PI * (0.08 + i * 0.105), l = 15 + (i % 3) * 6; for (let s = 0; s < l; s++) { const u = s / l; far.rect(px + Math.cos(a) * s, floor - 10 + Math.sin(a) * s + u * u * 7, u > 0.25 && u < 0.8 ? 3 : 1, 2, i % 2 ? '#4f9f62' : '#2f7a5a'); } }
    const bx = Math.round(w * 0.925), by = floor - 84;
    far.rect(bx - 3, by - 3, 34, 2, '#e0a33f');
    for (let y = 0; y < 50; y++) for (let x = 0; x < 28; x++) { const u = (x + y) % 14, v = (x - y + 70) % 14; far.dot(bx + x, by + y, y > 46 && x % 3 === 0 ? '#3a2130' : u < 2 || v < 2 ? '#d9a566' : u === 7 && v === 7 ? '#fff0cf' : Math.abs(u - 7) + Math.abs(v - 7) < 4 ? '#9a5a3a' : '#5a3026'); }
  }
  let drawn = null;
  return {
    paint(c, t, { hour = 19 } = {}) {
      const now = Math.round(hour * 2) / 2;
      if (wide && now !== drawn) { pane(far, Math.round(w * 0.235), floor - 88, 54, 52, now); drawn = now; }
      c.copy(far);
      if (wide) { screen(c, mid - 49, desk - 23, 27, 16, 'map', t); screen(c, mid - 16, desk - 29, 34, 22, 'code', t); screen(c, mid + 24, desk - 21, 20, 14, 'chart', t); rack(c, Math.round(w * 0.715), floor, 66, t); }
      else { screen(c, mid - 31, desk - 29, 36, 22, 'code', t); screen(c, mid + 11, desk - 21, 20, 14, 'map', t); rack(c, w - 34, floor, 58, t); }
      // the lamp
      const lx = lampAt + (wide ? 0 : 2);
      c.rect(lx - 3, desk - 2, 8, 2, '#2c2a3e').line(lx, desk - 2, lx + 3, desk - 13, '#56536f').line(lx + 3, desk - 13, lx - 3, desk - 21, '#56536f').rect(lx - 9, desk - 23, 8, 2, '#e0a33f').rect(lx - 10, desk - 21, 10, 2, '#c07a35').rect(lx - 8, desk - 19, 6, 1, '#fff3c4');
      cone(c, lx - 5, desk - 18, 17, 13, '#ffd98a', 0.5);
      // a mug, still hot
      const mx = mid - half + 7;
      c.rect(mx, desk - 5, 5, 5, '#e7dccb').rect(mx + 5, desk - 4, 1, 3, '#e7dccb').rect(mx, desk - 5, 1, 5, '#ffffff');
      for (let i = 0; i < 3; i++) { const a = (t * 0.5 + i / 3) % 1; if (a < 0.8) c.glaze(mx + 2 + Math.sin(a * 7 + i) * 1.5, desk - 7 - a * 9, '#fff3e0', 0.6 * (1 - a)); }
      // on its stool, back to us
      c.rect(mid - 12, floor - 9, 24, 3, '#c9694c').rect(mid - 12, floor - 9, 24, 1, '#f0a58a').rect(mid - 9, floor - 6, 2, 13, WOOD.dark).rect(mid + 7, floor - 6, 2, 13, WOOD.dark).rect(mid - 9, floor, 18, 1, WOOD.dark);
      sitting(c, mid, floor - 9, t, { back: true, busy: true });
    },
  };
}
