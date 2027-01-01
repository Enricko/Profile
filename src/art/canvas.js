// A small pixel canvas. The same code draws the site in the browser and the
// share pictures on the server, so what people save is what they saw.

import { BODY_ROWS, MINI_ROWS } from './glyphs.js';

// ------------------------------------------------------------------ color ---
// Colors are packed the way a canvas wants them: alpha, blue, green, red.
const seen = new Map();

/** "#rrggbb" to a packed number. */
export function hex(s) {
  let v = seen.get(s);
  if (v === undefined) {
    const n = parseInt(s.slice(1), 16);
    v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    seen.set(s, v);
  }
  return v;
}
const num = (c) => (typeof c === 'string' ? hex(c) : c);

/** a moved t of the way to b. */
export function mix(a, b, t) {
  if (typeof a === 'string') a = hex(a);
  if (typeof b === 'string') b = hex(b);
  const r = a & 255, g = (a >>> 8) & 255, l = (a >>> 16) & 255;
  return (0xff000000 | ((l + (((b >>> 16) & 255) - l) * t + 0.5) << 16) | ((g + (((b >>> 8) & 255) - g) * t + 0.5) << 8) | (r + ((b & 255) - r) * t + 0.5)) >>> 0;
}

/** A color at strength a over what may be see-through, as on the weather's canvas. */
function over(under, c, a) {
  const was = (under >>> 24) / 255;
  if (was === 1) return mix(under, c, a);
  const all = a + was * (1 - a), k = all ? a / all : 0;
  return ((mix(under, c, k) & 0xffffff) | (Math.round(all * 255) << 24)) >>> 0;
}

/** Each channel times its own factor, for night and evening light. */
export function tone(a, [r, g, b]) {
  a = num(a);
  const m = (sh, k) => Math.min(255, Math.round(((a >> sh) & 255) * k)) << sh;
  return (0xff000000 | m(16, b) | m(8, g) | m(0, r)) >>> 0;
}

/** A repeatable random number generator: the same seed gives the same picture. */
export function random(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ------------------------------------------------------------------- font ---
const parse = (rows) => Object.fromEntries(Object.entries(rows).map(([k, v]) => [k, v.split(' ').map((r) => [...r].map((c) => c === '#'))]));
export const BODY = parse(BODY_ROWS);
export const MINI = parse(MINI_ROWS);
BODY[' '] = Array.from({ length: 7 }, () => [false, false]);
MINI[' '] = Array.from({ length: 5 }, () => [false, false]);

/** Twice the size with the corners rounded and the diagonals smoothed. Where
 *  two strokes meet squarely nothing is filled in, so t, E and M stay clean. */
function twice(g) {
  const h = g.length, w = g[0].length;
  const at = (x, y) => (y >= 0 && y < h && x >= 0 && x < w ? g[y][x] : false);
  const out = Array.from({ length: h * 2 }, () => new Array(w * 2).fill(false));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++)
    for (const [i, j, dx, dy] of [[0, 0, -1, -1], [1, 0, 1, -1], [0, 1, -1, 1], [1, 1, 1, 1]]) {
      const on = at(x, y), side = at(x + dx, y), above = at(x, y + dy), far = at(x + dx, y + dy);
      let v = on;
      if (on && !side && !above && at(x - dx, y) && at(x, y - dy)) v = false; // round an outer corner
      if (!on && side && above && !far && !at(x - dx, y) && !at(x, y - dy)) v = true; // fill the step of a diagonal
      out[y * 2 + j][x * 2 + i] = v;
    }
  return out;
}
const grown = (font) => Object.fromEntries(Object.entries(font).map(([k, g]) => [k, twice(g)]));
export const BIG = grown(BODY); // capitals 14 tall
// a few letters whose diagonals the smoothing fills in, drawn by hand
const BY_HAND = {
  N: '##....## ###...## ###...## ####..## ####..## ##.#..## ##.##.## ##.##.## ##..#.## ##..#### ##..#### ##...### ##...### ##....##',
  M: '##......## ###....### ####..#### ##.####.## ##..##..## ##..##..## ##......## ##......## ##......## ##......## ##......## ##......## ##......## ##......##',
  W: '##......## ##......## ##......## ##......## ##......## ##......## ##......## ##..##..## ##..##..## ##.####.## ####..#### ###....### ##......## ##......##',
  K: '##....## ##...##. ##..##.. ##..##.. ##.##... ####.... ###..... ###..... ####.... ##.##... ##..##.. ##..##.. ##...##. ##....##',
  X: '##....## ##....## .##..##. .##..##. ..####.. ..####.. ...##... ...##... ..####.. ..####.. .##..##. .##..##. ##....## ##....##',
  k: '##...... ##...... ##...... ##...... ##...##. ##..##.. ##.##... ####.... ###..... ####.... ##.##... ##..##.. ##...##. ##....##',
  x: '...... ...... ...... ...... ##..## ##..## .####. ..##.. ..##.. .####. ##..## ##..## ##..## ##..##',
  w: '.......... .......... .......... .......... ##......## ##......## ##......## ##..##..## ##..##..## ##..##..## ##.####.## .###..###. .##....##. ..........',
  4: '....##.. ...###.. ...###.. ..####.. ..####.. .##.##.. .##.##.. ##..##.. ##..##.. ######## ######## ....##.. ....##.. ....##..',
};
Object.assign(BIG, parse(BY_HAND));
export const HUGE = grown(BIG); // capitals 28 tall
export const GIANT = grown(HUGE); // capitals 56 tall

const GAP = new Map([[BODY, 1], [MINI, 1], [BIG, 2], [HUGE, 4], [GIANT, 7]]);
const CAP = new Map([[BODY, 7], [MINI, 5], [BIG, 14], [HUGE, 28], [GIANT, 56]]);
export const capHeight = (font) => CAP.get(font);

const PLAIN = { '\u2019': "'", '\u2018': "'", '\u201c': '"', '\u201d': '"', '\u2013': '-', '\u2014': '-', '\u2026': '...', '\u00a0': ' ', '\u2022': '\u00b7' };

/** The text in characters the font has: accents dropped, the rest left out. */
export function plain(text, font = BODY) {
  let out = '';
  for (let ch of String(text)) {
    ch = PLAIN[ch] ?? ch;
    if (ch.length === 1 && !(ch in font)) ch = [...ch.normalize('NFKD')].filter((c) => c in font).join('');
    out += ch;
  }
  return out;
}

export function width(text, font = BODY) {
  const gap = GAP.get(font);
  let w = 0;
  for (const ch of text) w += (font[ch]?.[0].length ?? 0) + gap;
  return Math.max(0, w - gap);
}

/** The text, cut with "..." where it is wider than max. */
export function fit(text, max, font = BODY) {
  text = plain(text, font);
  if (width(text, font) <= max) return text;
  while (text && width(`${text}...`, font) > max) text = text.slice(0, -1);
  return `${text.replace(/[ .,:;-]+$/, '')}...`;
}

/** Break text into lines of at most max pixels. */
export function wrap(text, max, font = BODY) {
  const out = [];
  let line = '';
  for (const word of plain(text, font).split(' ')) {
    const trial = line ? `${line} ${word}` : word;
    if (!line || width(trial, font) <= max) line = trial;
    else { out.push(line); line = word; }
  }
  if (line) out.push(line);
  return out;
}

// ----------------------------------------------------------------- canvas ---
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
/** The dither pattern's threshold at a pixel, from 0 to 1. */
export const bayer = (x, y) => BAYER[(y & 3) * 4 + (x & 3)];

export class Canvas {
  constructor(w, h) {
    this.w = w; this.h = h;
    this.px = new Uint32Array(w * h);
    this.fine = null; // a part to show finer than these pixels, see fine.js
  }

  copy(other) { this.px.set(other.px); this.fine = other.fine; return this; }
  clear() { this.px.fill(0); return this; }
  get(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.px[y * this.w + x] : 0; }

  dot(x, y, c) {
    x |= 0; y |= 0;
    if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.px[y * this.w + x] = num(c);
    return this;
  }

  /** Mix a color into what is there already. */
  glaze(x, y, c, a) {
    x |= 0; y |= 0;
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const i = y * this.w + x;
    this.px[i] = over(this.px[i], c, a);
  }

  rect(x, y, w, h, c) {
    c = num(c);
    x = Math.round(x); y = Math.round(y);
    const x1 = Math.min(this.w, x + Math.round(w)), y1 = Math.min(this.h, y + Math.round(h));
    x = Math.max(0, x);
    if (x1 <= x) return this;
    for (let j = Math.max(0, y); j < y1; j++) this.px.fill(c, j * this.w + x, j * this.w + x1);
    return this;
  }

  veil(x, y, w, h, c, a) {
    x = Math.round(x); y = Math.round(y);
    for (let j = Math.max(0, y); j < Math.min(this.h, y + h); j++)
      for (let i = Math.max(0, x); i < Math.min(this.w, x + w); i++) this.glaze(i, j, c, a);
    return this;
  }

  frame(x, y, w, h, c) {
    return this.rect(x, y, w, 1, c).rect(x, y + h - 1, w, 1, c).rect(x, y, 1, h, c).rect(x + w - 1, y, 1, h, c);
  }

  /** A rectangle with r pixels stepped off each corner. */
  rrect(x, y, w, h, c, r = 1) {
    for (let j = 0; j < h; j++) {
      const k = Math.max(0, r - j, r - (h - 1 - j));
      this.rect(x + k, y + j, w - 2 * k, 1, c);
    }
    return this;
  }

  disc(cx, cy, r, c) {
    for (let y = Math.floor(cy - r); y <= cy + r; y++) {
      const half = Math.sqrt(Math.max(0, r * r - (y + 0.5 - cy) ** 2));
      const a = Math.round(cx - half), b = Math.round(cx + half);
      if (b > a) this.rect(a, y, b - a, 1, c);
    }
    return this;
  }

  /** Light around a point, strongest in the middle, in dithered steps. */
  glow(cx, cy, r, c, strength = 0.5, steps = 5) {
    c = num(c);
    const y1 = Math.min(this.h - 1, Math.floor(cy + r)), x1 = Math.min(this.w - 1, Math.floor(cx + r));
    for (let y = Math.max(0, Math.floor(cy - r)); y <= y1; y++)
      for (let x = Math.max(0, Math.floor(cx - r)); x <= x1; x++) {
        const dx = x + 0.5 - cx, dy = y + 0.5 - cy, d = Math.sqrt(dx * dx + dy * dy) / r;
        if (d >= 1) continue;
        const v = (1 - d) * Math.sqrt(1 - d) * steps, f = Math.floor(v), q = v - f > bayer(x, y) ? f + 1 : f;
        if (q > 0) { const i = y * this.w + x; this.px[i] = over(this.px[i], c, (q / steps) * strength); }
      }
    return this;
  }

  line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      this.dot(x0, y0, c);
      if (x0 === x1 && y0 === y1) return this;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
  }

  /** rows of letters, each letter a color of the palette. */
  sprite(x, y, rows, colors, { flip = false, scale = 1 } = {}) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < rows.length; j++) {
      const row = rows[j], n = row.length;
      for (let i = 0; i < n; i++) {
        const c = colors[row[flip ? n - 1 - i : i]];
        if (c === undefined) continue;
        if (scale === 1) this.dot(x + i, y + j, c);
        else this.rect(x + i * scale, y + j * scale, scale, scale, c);
      }
    }
    return this;
  }

  paste(other, dx = 0, dy = 0) {
    for (let y = 0; y < other.h; y++) {
      const ty = y + dy;
      if (ty < 0 || ty >= this.h) continue;
      for (let x = 0; x < other.w; x++) {
        const c = other.px[y * other.w + x];
        const tx = x + dx;
        if (c && tx >= 0 && tx < this.w) this.px[ty * this.w + tx] = c;
      }
    }
    return this;
  }

  /** A part of it, as a canvas of its own. */
  cut(x, y, w, h) { return new Canvas(w, h).paste(this, -x, -y); }

  /** What is left of the last screen, a dither pattern at a time: k from 0 to 1. */
  dissolve(last, k) {
    if (last.w !== this.w || last.h !== this.h) return this;
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (bayer(x >> 1, y >> 1) > k) this.px[y * this.w + x] = last.px[y * this.w + x];
    return this;
  }

  // -- text ---------------------------------------------------------------
  /** Draw s with its top left at (x, y); returns the x after it. */
  text(x, y, s, c, font = BODY) {
    x = Math.round(x); y = Math.round(y);
    const paint = typeof c === 'function' ? c : null, flat = paint ? 0 : num(c), gap = GAP.get(font);
    for (const ch of s) {
      const g = font[ch];
      if (!g) continue;
      for (let j = 0; j < g.length; j++) for (let i = 0; i < g[j].length; i++) if (g[j][i]) this.dot(x + i, y + j, paint ? paint(x + i, j) : flat);
      x += g[0].length + gap;
    }
    return x;
  }

  ctext(x, y, s, c, font = BODY) { return this.text(x - width(s, font) / 2, y, s, c, font); }
  rtext(x, y, s, c, font = BODY) { return this.text(x - width(s, font), y, s, c, font); }

  /** Text with a dark edge, readable over any picture. */
  otext(x, y, s, c, edge = '#141126', font = BODY, align = 0) {
    x = Math.round(x - width(s, font) * align);
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [-1, 1], [1, -1], [0, 2], [1, 2], [-1, 2]]) this.text(x + dx, y + dy, s, edge, font);
    return this.text(x, y, s, c, font);
  }

  /** Game-title lettering: light on top, shaded below, thick edge and a drop. */
  title(x, y, s, colors, { edge = '#1b1433', drop = null, font = BIG, align = 0.5 } = {}) {
    const stamp = titleStamp(s, colors, edge, drop, font);
    return this.paste(stamp, Math.round(x - width(s, font) * align) - PAD, Math.round(y) - PAD);
  }
}

const PAD = 4, stamps = new Map();
/** The lettering is drawn once and kept, since a title stays on screen for a while. */
function titleStamp(s, [light, main, shade], edge, drop, font) {
  const key = [s, light, main, shade, edge, drop, CAP.get(font)].join('|');
  let c = stamps.get(key);
  if (c) return c;
  const cap = CAP.get(font), thick = font === GIANT ? 3 : font === HUGE ? 2 : 1, depth = font === GIANT ? 7 : font === HUGE ? 4 : 2;
  c = new Canvas(width(s, font) + PAD * 2, Math.ceil(cap * 1.36) + PAD * 2 + depth);
  for (let d = depth + thick; d >= 0; d--)
    for (let dx = -thick; dx <= thick; dx++) for (const dy of d ? [thick] : [-thick, 0, thick])
      c.text(PAD + dx, PAD + dy + d - (d ? thick : 0), s, d > thick && drop ? drop : edge, font);
  const l = num(light), m = num(main), k = num(shade);
  c.text(PAD, PAD, s, (px, j) => {
    const t = j / cap;
    if (t < 0.3) return l;
    if (t < 0.42) return bayer(px, j) > (t - 0.3) / 0.12 ? l : m;
    if (t < 0.66) return m;
    if (t < 0.78) return bayer(px, j) > (t - 0.66) / 0.12 ? m : k;
    return k;
  }, font);
  if (stamps.size > 80) stamps.delete(stamps.keys().next().value);
  stamps.set(key, c);
  return c;
}
