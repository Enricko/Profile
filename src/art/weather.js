// What falls from the sky, or rises into it.
import { Canvas, bayer, random } from './canvas.js';
import { lantern } from './scenery.js';

const PAW = ['.XX.XX.', '.XX.XX.', 'X.....X', 'X.XXX.X', '.XXXXX.', '.XXXXX.', '..X.X..'];
const COATS = ['#fdf8f1', '#f79a5b', '#5b6bc4', '#ffb3d6', '#ffd27a'];
const CELL = 48, POSES = 12;

let mascots = null, asked = false;
/** The mascots are a picture of their own, fetched the first time they are wanted. */
function fetchMascots() {
  if (asked || typeof Image === 'undefined') return;
  asked = true;
  const im = new Image();
  im.onload = () => {
    const el = document.createElement('canvas');
    el.width = im.width; el.height = im.height;
    const g = el.getContext('2d', { willReadFrequently: true });
    g.drawImage(im, 0, 0);
    mascots = Array.from({ length: POSES }, (_, i) => { const c = new Canvas(CELL, im.height); c.px.set(new Uint32Array(g.getImageData(i * CELL, 0, CELL, im.height).data.buffer)); return c; });
  };
  im.src = `${import.meta.env?.BASE_URL ?? '/'}mascots.png?v=2`;
}

const EDGE = 9;
/** Empty the places with words [x, y, w, h], fading at the edges, so that things fall behind the words. */
function aside(c, words) {
  for (const [x, y, w, h] of words) for (let j = Math.max(0, Math.floor(y - EDGE)); j < Math.min(c.h, y + h + EDGE); j++) for (let i = Math.max(0, Math.floor(x - EDGE)); i < Math.min(c.w, x + w + EDGE); i++) {
    const out = Math.max(x - i, i - x - w, y - j, j - y - h, 0) / EDGE;
    if (out < bayer(i, j)) c.px[j * c.w + i] = 0;
  }
}

/** How much of something at x, y, w by h shows: 0 on words, 1 well away from them. */
function clearOf(words, x, y, w, h) {
  let near = 16;
  for (const [a, b, p, q] of words) near = Math.min(near, Math.max(a - x - w, x - a - p, b - y - h, y - b - q));
  return Math.max(0, Math.min(1, near / 15));
}

/**
 * Draw the weather over c.
 *
 * top:   how far down the page c starts, so that everything scrolls with the page
 * place: what is at height y of c: 'indoors', where rain only drips through the
 *        roof, 'day', where the ground is light, or nothing
 * words: the places with bare words, [x, y, w, h], that stay free
 */
export function weather(c, t, kind, { top = 0, place = () => null, words = [] } = {}) {
  const { w, h } = c, rnd = random(77), within = (a, b) => ((a % b) + b) % b;
  const fall = (speed, size) => { const u = rnd(), v = rnd(); return [u, within(v * (h + size) + t * speed - top, h + size) - size]; };
  if (kind === 'rain') {
    for (let i = 0; i < (w * h) / 620; i++) {
      const [u, y] = fall(150 + rnd() * 60, 12), at = place(y);
      if (at === 'indoors') { if (i % 7 === 0) for (let j = 0; j < 4; j++) c.glaze(u * w, y + j, '#bfe0ff', 0.25 + j * 0.2); continue; }
      const x = (u * (w + 30) - (y * 0.22)) | 0;
      for (let j = 0; j < 6; j++) c.glaze(x - j * 0.22, y + j, at === 'day' ? '#4f78a8' : '#cfe0ff', 0.16 + j * 0.06);
    }
  } else if (kind === 'petals') {
    for (let i = 0; i < (w * h) / 2600; i++) { const s = 7 + rnd() * 9, p = rnd() * 9, [u, y] = fall(s, 6), x = within(u * (w + 40) + t * 1.2, w + 40) + Math.sin(t * 0.9 + p) * 9 - 20, flat = Math.sin(t * 2.2 + p * 3) > 0, col = place(y) === 'day' ? '#f59ab8' : i % 3 ? '#ffd9e6' : '#fff6ee'; c.rect(x, y, flat ? 3 : 2, flat ? 1 : 2, col).dot(x + 1, y, i % 2 ? '#ffb3cd' : '#ffe08a'); }
  } else if (kind === 'paws') {
    for (let i = 0; i < (w * h) / 5200; i++) { const s = 8 + rnd() * 9, p = rnd() * 9, [u, y] = fall(s, 9), x = u * w + Math.sin(t * 0.8 + p) * 6, k = Math.floor(rnd() * COATS.length); c.sprite(x + 1, y + 1, PAW, { X: '#1a1233' }).sprite(x, y, PAW, { X: COATS[k] }); }
  } else if (kind === 'lanterns') {
    for (let i = 0; i < (w * h) / 5600; i++) { const s = 3 + rnd() * 5, p = rnd() * 9, size = 2 + Math.floor(rnd() * 2.2), u = rnd(), v = rnd(), y = h - within(v * (h + 30) + t * s + top, h + 30); lantern(c, u * w + Math.sin(t * 0.3 + p) * 7, y, size, t, i); }
  } else if (kind === 'mascots') {
    fetchMascots();
    if (!mascots) return;
    const n = Math.max(2, Math.round((w * h) / 20000));
    for (let i = 0; i < n; i++) { const s = 7 + rnd() * 6, p = rnd() * 9, [, y] = fall(s, 60), k = Math.floor(rnd() * POSES); const x = Math.round(((i + 0.2 + rnd() * 0.6) / n) * w - CELL / 2 + Math.sin(t * 0.7 + p) * 5), cat = mascots[k], shows = clearOf(words, x + 6, y, CELL - 12, cat.h); // a whole cat fades near words, rather than half of it
      if (shows) for (let b = 0; b < cat.h; b++) for (let a = 0; a < CELL; a++) { const v = cat.px[b * CELL + a]; if (v && bayer(a, b) < shows) c.dot(x + a, Math.round(y) + b, v); } }
    return;
  }
  aside(c, words);
}
