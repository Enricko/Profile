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
  im.src = `${import.meta.env?.BASE_URL ?? '/'}mascots.png`;
}

const EDGE = 12;
/** Run draw, then give the places with words [x, y, w, h] back what was there, fading at the edges. */
export function aside(c, words, draw) {
  if (!words.length) { draw(); return; }
  const was = c.px.slice();
  draw();
  for (const [x, y, w, h] of words) for (let j = Math.max(0, Math.floor(y - EDGE)); j < Math.min(c.h, y + h + EDGE); j++) for (let i = Math.max(0, Math.floor(x - EDGE)); i < Math.min(c.w, x + w + EDGE); i++) {
    const out = Math.max(x - i, i - x - w, y - j, j - y - h, 0) / EDGE;
    if (out < bayer(i, j)) c.px[j * c.w + i] = was[j * c.w + i];
  }
}

export function weather(c, t, kind) {
  const { w, h } = c, rnd = random(77), fall = (speed, size) => { const u = rnd(), v = rnd(); return [u, ((v * (h + size) + t * speed) % (h + size)) - size]; };
  if (kind === 'rain') {
    for (let i = 0; i < (w * h) / 620; i++) { const [u, y] = fall(150 + rnd() * 60, 12), x = (u * (w + 30) - (y * 0.22)) | 0; for (let j = 0; j < 6; j++) c.glaze(x - j * 0.22, y + j, '#cfe0ff', 0.16 + j * 0.06); }
  } else if (kind === 'petals') {
    for (let i = 0; i < (w * h) / 2600; i++) { const s = 7 + rnd() * 9, p = rnd() * 9, [u, y] = fall(s, 6), x = u * (w + 40) + Math.sin(t * 0.9 + p) * 9 - 20 + y * 0.12, flat = Math.sin(t * 2.2 + p * 3) > 0, col = i % 3 ? '#ffd9e6' : '#fff6ee'; c.rect(x, y, flat ? 3 : 2, flat ? 1 : 2, col).dot(x + 1, y, i % 2 ? '#ffb3cd' : '#ffe08a'); }
  } else if (kind === 'paws') {
    for (let i = 0; i < (w * h) / 5200; i++) { const s = 8 + rnd() * 9, p = rnd() * 9, [u, y] = fall(s, 9), x = u * w + Math.sin(t * 0.8 + p) * 6, k = Math.floor(rnd() * COATS.length); c.sprite(x + 1, y + 1, PAW, { X: '#1a1233' }).sprite(x, y, PAW, { X: COATS[k] }); }
  } else if (kind === 'lanterns') {
    for (let i = 0; i < (w * h) / 5600; i++) { const s = 3 + rnd() * 5, p = rnd() * 9, size = 2 + Math.floor(rnd() * 2.2), u = rnd(), v = rnd(), y = h - ((v * (h + 30) + t * s) % (h + 30)); lantern(c, u * w + Math.sin(t * 0.3 + p) * 7, y, size, t, i); }
  } else if (kind === 'mascots') {
    fetchMascots();
    if (!mascots) return;
    const n = Math.max(2, Math.round(w / 90));
    for (let i = 0; i < n; i++) { const s = 7 + rnd() * 6, p = rnd() * 9, [, y] = fall(s, 60), k = Math.floor(rnd() * POSES); c.paste(mascots[k], Math.round(((i + 0.2 + rnd() * 0.6) / n) * w - CELL / 2 + Math.sin(t * 0.7 + p) * 5), Math.round(y)); }
  }
}
