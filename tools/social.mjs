// The picture that goes with a shared link (public/og-image.png), the logo
// (public/logo.svg, and public/logo.png on lamplight) and the icon of the tab
// (public/favicon.svg), from the same drawings as the page.
//
//   node tools/social.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { BIG, BODY, Canvas, HUGE, width } from '../src/art/canvas.js';
import { home } from '../src/art/scenes/home.js';
import { head } from '../src/art/cat.js';
import { weeksOf } from '../src/art/weeks.js';
import { png } from './png.mjs';

const PUBLIC = path.join(import.meta.dirname, '../public');
const { contributions } = JSON.parse(readFileSync(path.join(import.meta.dirname, '../src/data/contributions-snapshot.json'), 'utf8'));

const c = new Canvas(400, 210);
home(c.w, c.h, { weeks: weeksOf(contributions) }).paint(c, 2.6);
c.title(20, 20, 'Enricko Putra', ['#ffffff', '#ffffff', '#ffe9d6'], { font: BIG, align: 0 });
c.title(20, 42, 'Hartono', ['#fff0b8', '#ffc94d', '#f08a3c'], { font: HUGE, align: 0 });
c.otext(20, 87, 'Software engineer in Yogyakarta', '#fff0b8', '#1a1233', BODY);
c.otext(c.w - 8 - width('lufria.tech'), c.h - 13, 'lufria.tech', '#ffffff', '#3a1a38', BODY);
writeFileSync(path.join(PUBLIC, 'og-image.png'), png(c, 3));

/** A pixel drawing as an SVG, whatever is clear left out. */
function svg(c) {
  const rows = new Map();
  for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w;) {
    const p = c.get(x, y); let n = 1;
    while (x + n < c.w && c.get(x + n, y) === p) n++;
    if (p) rows.set(p, `${rows.get(p) ?? ''}M${x} ${y}h${n}v1h-${n}z`);
    x += n;
  }
  const color = (p) => `#${[p & 255, (p >> 8) & 255, (p >> 16) & 255].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${c.w} ${c.h}" shape-rendering="crispEdges">${[...rows].map(([p, d]) => `<path fill="${color(p)}" d="${d}"/>`).join('')}</svg>\n`;
}

const mark = new Canvas(28, 26);
head(28, 26).paint(mark, 0);
writeFileSync(path.join(PUBLIC, 'logo.svg'), svg(mark));

const tile = new Canvas(32, 32);
tile.rrect(0, 0, 32, 32, '#ffc94d', 4).paste(mark, 2, 4);
writeFileSync(path.join(PUBLIC, 'favicon.svg'), svg(tile));

const square = new Canvas(36, 36);
square.rect(0, 0, 36, 36, '#ffc94d').rect(0, 32, 36, 4, '#8a4352').rect(0, 32, 36, 1, '#f0a58a').paste(mark, 4, 6);
writeFileSync(path.join(PUBLIC, 'logo.png'), png(square, 28));
