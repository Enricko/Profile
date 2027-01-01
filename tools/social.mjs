// The picture that goes with a shared link (public/og-image.png) and the icon
// of the tab (public/favicon.svg), from the same drawings as the page.
//
//   node tools/social.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { BIG, BODY, Canvas, HUGE, width } from '../src/art/canvas.js';
import { home } from '../src/art/scenes/home.js';
import { CAT, POSES } from '../src/art/sprites.js';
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

// the head of the cat, on lamplight
const S = 32, icon = new Canvas(S, S);
icon.rrect(0, 0, S, S, '#ffc94d', 4).sprite(2, 4, POSES.SIT.slice(0, 26), CAT);
let svg = '';
for (let y = 0; y < S; y++) for (let x = 0; x < S;) {
  const p = icon.get(x, y); let n = 1;
  while (x + n < S && icon.get(x + n, y) === p) n++;
  if (p) svg += `<path fill="#${[p & 255, (p >> 8) & 255, (p >> 16) & 255].map((v) => v.toString(16).padStart(2, '0')).join('')}" d="M${x} ${y}h${n}v1h-${n}z"/>`;
  x += n;
}
writeFileSync(path.join(PUBLIC, 'favicon.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${S} ${S}" shape-rendering="crispEdges">${svg}</svg>\n`);
