// A chart of the sea at night. Every job is an island, and the ship sails from
// one to the next as the page is scrolled.
import { Canvas, MINI, bayer, hex, random } from '../canvas.js';
import { joglo, palm } from '../scenery.js';

export const DEEP = '#0c2340';
const SHOAL = '#123356', REEF = '#1a4d72', SHALLOW = '#2b7f95', FOAM = '#9fe3de';

/** How far (x, y) is from the middle of an island of size r: 1 is its shore. */
function shore(x, y, { cx, cy, r, a, b }) {
  const dx = x - cx, dy = (y - cy) * 1.35, ang = Math.atan2(dy, dx);
  return Math.hypot(dx, dy) / (r * (1 + 0.17 * Math.sin(ang * 3 + a) + 0.09 * Math.sin(ang * 5 + b) + 0.05 * Math.sin(ang * 9 + a * 2)));
}

// -- what stands on each island ------------------------------------------------
const PLACES = {
  // vessel tracking: a harbour with a lighthouse, a radar and a crane
  harbour(c, x, y) {
    c.rect(x - 30, y + 2, 24, 3, '#8a5a48').rect(x - 30, y + 2, 24, 1, '#c98d6a');
    for (let i = 0; i < 4; i++) c.rect(x - 29 + i * 7, y + 5, 2, 4, '#5a3a3c');
    for (let j = 0; j < 26; j++) { const half = 4 - Math.floor(j / 9); c.rect(x + 10 - half, y + 2 - j, half * 2 + 1, 1, Math.floor(j / 5) % 2 ? '#fdf3e4' : '#d2504e').dot(x + 10 + half, y + 2 - j, '#8f3a50'); }
    c.rect(x + 6, y - 25, 9, 2, '#3a2a44').rect(x + 8, y - 30, 5, 5, '#ffe9a8').rect(x + 7, y - 32, 7, 2, '#d2504e').rect(x + 9, y - 34, 3, 2, '#8f3a50');
    c.rect(x - 14, y - 9, 16, 12, '#e7dccb').rect(x - 14, y - 9, 16, 1, '#ffffff').rect(x - 15, y - 11, 18, 3, '#3a6ea5').rect(x - 11, y - 6, 3, 3, '#ffd27a').rect(x - 5, y - 6, 3, 3, '#ffd27a').rect(x - 8, y - 2, 3, 5, '#6a4650');
    c.rect(x - 6, y - 18, 1, 7, '#c9cede').rect(x - 10, y - 20, 9, 2, '#eef1fa');
  },
  // a field app for shops: a little store, and a pin on the spot
  store(c, x, y) {
    c.rect(x - 15, y - 14, 30, 17, '#f4e6dc').rect(x - 15, y - 14, 1, 17, '#ffffff').rect(x + 14, y - 14, 1, 17, '#c9a9a8');
    for (let i = 0; i < 32; i++) c.rect(x - 16 + i, y - 16, 1, 6 + (i % 4 === 3 ? -1 : 0), Math.floor(i / 4) % 2 ? '#ffffff' : '#4b8fd0');
    c.rect(x - 17, y - 18, 34, 3, '#2f5f9a').rect(x - 12, y - 7, 11, 7, '#8fd0e0').rect(x - 12, y - 7, 11, 1, '#d6f3f6').rect(x - 7, y - 7, 1, 7, '#f4e6dc').rect(x + 3, y - 8, 8, 11, '#3a6a94').rect(x + 4, y - 7, 6, 6, '#8fd0e0').dot(x + 9, y - 1, '#ffc94d');
    for (const [i, col] of [[-11, '#e0693f'], [-9, '#5fae58'], [-4, '#ffc94d'], [-2, '#c64d88']]) c.rect(x + i, y - 3, 2, 3, col);
  },
  // sales reports: a board with the numbers on it
  board(c, x, y) {
    c.rect(x - 13, y - 6, 2, 10, '#5a3a3c').rect(x + 11, y - 6, 2, 10, '#5a3a3c').rect(x - 18, y - 27, 36, 22, '#3a2a44').rect(x - 17, y - 26, 34, 20, '#fdf3e4').rect(x - 18, y - 28, 36, 1, '#c98d6a');
    for (const [i, v] of [5, 8, 7, 12, 15].entries()) c.rect(x - 14 + i * 6, y - 8 - v, 4, v, ['#4b8fd0', '#3fa8a0', '#4b8fd0', '#3fa8a0', '#f08a3c'][i]);
    c.rect(x - 15, y - 8, 30, 1, '#3a2a44');
  },
  // an apprenticeship: a workshop with a sign
  workshop(c, x, y) {
    joglo(c, x - 19, y + 3, 38, { roof: '#9a4a4c', roofLight: '#d9786a', roofDark: '#6a2f48', wall: '#d9b48a', wood: '#7a4a3c', glow: true });
    c.rect(x + 21, y - 8, 1, 11, '#5a3a3c').rect(x + 17, y - 14, 12, 8, '#16223a').rect(x + 17, y - 14, 12, 1, '#56536f');
    c.dot(x + 20, y - 11, '#7fe3d4').dot(x + 19, y - 10, '#7fe3d4').dot(x + 20, y - 9, '#7fe3d4').dot(x + 25, y - 11, '#7fe3d4').dot(x + 26, y - 10, '#7fe3d4').dot(x + 25, y - 9, '#7fe3d4').line(x + 22, y - 9, x + 23, y - 11, '#ffc94d');
  },
};

/** A container ship from above, sailing down the page; lean is its slant. */
function ship(c, x, y, lean) {
  const BOXES = ['#e2524f', '#ffc94d', '#3fb8ae', '#f4e6dc', '#4f8df0', '#e2524f'];
  for (let j = -13; j <= 12; j++) {
    const half = j > 7 ? 4 - Math.floor((j - 7) * 0.8) : j < -11 ? 3 : 4, xx = Math.round(x + (j * lean) / 9);
    if (half < 0) continue;
    c.rect(xx - half - 1, y + j, half * 2 + 3, 1, '#0a1a30').rect(xx - half, y + j, half * 2 + 1, 1, j > 6 ? '#c9504c' : '#8f3a50');
    if (j > -5 && j < 7) { const k = Math.floor((j + 4) / 4); c.rect(xx - 3, y + j, 3, 1, (j + 4) % 4 === 3 ? '#4a2440' : BOXES[k * 2]).rect(xx + 1, y + j, 3, 1, (j + 4) % 4 === 3 ? '#4a2440' : BOXES[k * 2 + 1]); }
    if (j >= -11 && j <= -6) c.rect(xx - 3, y + j, 7, 1, j === -6 ? '#8fb0d0' : '#fdf3e4');
  }
}

/** The course: from the top, past every stop, and out at the bottom. */
export function course(w, h, stops, lane, from = -30) {
  const pts = [[lane, from], ...stops.map(({ y, side, wide }) => [wide ? lane - side * 7 : w / 2 + side * -w * 0.2, y]), [lane, h + 24]];
  return (y) => {
    let i = 0;
    while (i < pts.length - 2 && pts[i + 1][1] < y) i++;
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], u = Math.max(0, Math.min(1, (y - y0) / Math.max(1, y1 - y0))), s = u * u * (3 - 2 * u);
    return x0 + (x1 - x0) * s;
  };
}

/** stops: [{ y, x, side, r, kind }]; lane: the middle of the route; from: where it begins. */
export function sea(w, h, { stops = [], lane = w / 2, from = -30, sign = true } = {}) {
  const far = new Canvas(w, h), rnd = random(17), wide = w > 260;
  const lands = stops.map((s, i) => ({ cx: s.x, cy: s.y, r: s.r, a: i * 2.1 + 0.4, b: i * 1.3, kind: s.kind }));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const d = bayer(x, y), swell = Math.sin(x * 0.021 + y * 0.013) + Math.sin(y * 0.031 - x * 0.011 + 2);
    far.px[y * w + x] = hex(swell * 0.5 + d * 0.9 > 0.95 ? SHOAL : DEEP);
  }
  if (wide) { // the lines of the chart, with their degrees
    for (let x = 60; x < w; x += 96) for (let y = 0; y < h; y += 4) far.dot(x, y, '#24507a');
    for (let y = 70, k = 0; y < h; y += 96, k++) { for (let x = 0; x < w; x += 4) far.dot(x, y, '#24507a'); far.text(4, y - 7, `${7 + Math.floor(k / 4)}S ${String((k % 4) * 15).padStart(2, '0')}`, '#4d7ea3', MINI); }
  }
  for (const s of lands) for (let y = Math.max(0, Math.floor(s.cy - s.r * 1.6)); y < Math.min(h, s.cy + s.r * 1.6); y++) for (let x = Math.max(0, Math.floor(s.cx - s.r * 2)); x < Math.min(w, s.cx + s.r * 2); x++) {
    const v = shore(x, y, s), d = (bayer(x, y) - 0.5) * 0.14;
    if (v > 1.62) continue;
    let col = null;
    if (v < 0.72 + d * 0.5) col = v + d < 0.5 ? '#3f8a5c' : '#2f7350';
    else if (v < 0.8) col = '#8fbf6a';
    else if (v < 0.97) col = v + d < 0.9 ? '#f2cf94' : '#d9ad72';
    else if (v < 1.03) col = FOAM;
    else if (v + d < 1.18) col = SHALLOW;
    else if (v + d < 1.38) col = REEF;
    else if (v + d < 1.56) col = SHOAL;
    if (col) far.dot(x, y, col);
  }
  const way = course(w, h, stops, lane, from);
  for (let y = Math.max(0, from); y < h; y++) if (Math.floor(y / 5) % 2 === 0) { const x = way(y); if (lands.every((s) => shore(x, y, s) > 1.06)) far.rect(x, y, 2, 1, '#ffc94d'); }
  for (const s of lands) {
    const n = Math.round(s.r / 9);
    for (let i = 0; i < n * 2; i++) { const a = rnd() * 6.28, q = 0.34 + rnd() * 0.3; far.dot(s.cx + Math.cos(a) * s.r * q, s.cy + Math.sin(a) * s.r * q * 0.7, '#6fbf7a'); }
    PLACES[s.kind]?.(far, Math.round(s.cx), Math.round(s.cy + 4));
  }
  if (wide && sign) { // a compass
    const cx = w - 34, cy = 38;
    for (let a = 0; a < 64; a++) far.dot(cx + Math.cos((a / 64) * 6.283) * 15, cy + Math.sin((a / 64) * 6.283) * 15, '#4d7ea3');
    for (let j = 0; j < 13; j++) { const q = Math.max(0, Math.round(2.4 - j * 0.2)); far.rect(cx - q, cy - j, q * 2 + 1, 1, '#ffc94d').rect(cx - q, cy + j, q * 2 + 1, 1, '#8fb0d0').rect(cx - j, cy - q, 1, q * 2 + 1, '#5f8fb5').rect(cx + j, cy - q, 1, q * 2 + 1, '#5f8fb5'); }
    far.ctext(cx + 1, cy - 23, 'N', '#ffe9b0', MINI);
  }
  const glints = Array.from({ length: Math.round((w * h) / 520) }, () => [Math.floor(rnd() * w), Math.floor(rnd() * h), rnd() * 9, 3 + Math.floor(rnd() * 4)]).filter(([x, y]) => lands.every((s) => shore(x, y, s) > 1.6));
  const palms = lands.flatMap((s, i) => [[s.cx - s.r * 0.56, s.cy + s.r * 0.2, 15 + i], [s.cx + s.r * 0.6, s.cy + s.r * 0.12, 13 + ((i * 3) % 5)]].map(([x, y, hh], k) => ({ x, y, hh, seed: i * 2 + k })));
  let at = null;
  return {
    /** to: how far down the chart the ship should be. */
    paint(c, t, { to = h * 0.1, still = false } = {}) {
      c.copy(far);
      to = Math.max(from + 8, Math.min(h + 20, to));
      at = at === null || still ? to : at + Math.max(-34, Math.min(34, (to - at) * 0.2));
      for (const [x, y, p, n] of glints) { const v = Math.sin(t * 0.9 + p); if (v > 0.35) c.rect(x, y, n, 1, v > 0.8 ? '#3f79a5' : '#245480').rect(x + n, y + 1, 2, 1, '#245480'); }
      for (const s of lands) { // the lamps come on once the ship has come by
        const lit = at > s.cy - 34;
        if (lit) {
          c.glow(s.cx, s.cy - 8, s.r * 1.15, '#ffcf6a', 0.3, 5);
          if (s.kind === 'harbour') { const a = t * 0.9; for (let d = 4; d < 62; d++) for (const k of [-1, 0, 1]) if (bayer(Math.floor(d), k + 1) < 0.66 - d / 100) c.glaze(s.cx + 10 + Math.cos(a + k * 0.07) * d, s.cy - 24 + Math.sin(a + k * 0.07) * d * 0.5, '#fff3c4', 0.55); c.rect(Math.round(s.cx) + 8, Math.round(s.cy) - 26, 5, 5, '#ffffff'); }
          if (s.kind === 'store') { const b = Math.round(Math.sin(t * 2.4) * 2), x = Math.round(s.cx), y = Math.round(s.cy) - 30 + b; c.disc(x + 0.5, y, 5, '#e2524f').disc(x + 0.5, y, 2, '#ffffff').rect(x - 2, y + 4, 5, 1, '#e2524f').rect(x - 1, y + 5, 3, 2, '#e2524f').rect(x, y + 7, 1, 2, '#b83a46'); }
        }
      }
      for (const p of palms) palm(c, p.x, p.y, p.hh, { trunk: '#6a4650', leaf: '#256a4c', leafLight: '#5fb86a' }, Math.sin(t * 0.9 + p.seed) * 1.2, p.seed);
      const y = Math.round(at), x = way(at), lean = (way(at + 9) - way(at - 9)) / 2;
      for (let i = 0; i < 46; i++) { // its wake
        const yy = y - 14 - i, xx = way(yy), s = 3 + i * 0.22 + Math.sin(t * 5 + i) * 0.6;
        if (bayer(i, Math.floor(t * 6) + i) > i / 46) { c.glaze(xx - s, yy, '#bfeaf0', 0.75 - i / 70); c.glaze(xx + s, yy, '#bfeaf0', 0.75 - i / 70); if (i < 20 && i % 2) c.glaze(xx + Math.sin(i * 3) * 2, yy, '#7fb8d0', 0.5); }
      }
      ship(c, x, y, lean);
    },
  };
}
