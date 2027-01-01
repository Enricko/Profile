// Makes both CVs from the data of the site, with a picture of each first page:
// public/cv. Run it after a change to the facts; a test says when it was forgotten.
//
//   CHROME=/usr/bin/google-chrome node tools/cv.mjs
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { weeksOf } from '../src/art/weeks.js';
import { FACTS, STAMP } from '../cv/facts.js';
import { PAGE, chart, pictures, pixel } from '../cv/pixel.js';
import { professional } from '../cv/professional.js';
import { chrome } from './chrome.mjs';
import { png } from './png.mjs';

const ROOT = path.join(import.meta.dirname, '..'), OUT = path.join(ROOT, 'public/cv');
const A4 = { paperWidth: 210 / 25.4, paperHeight: 297 / 25.4, marginTop: 0, marginBottom: 0, marginLeft: 0, marginRight: 0 };
const read = (file) => readFileSync(path.join(ROOT, file));
const data = (type, bytes) => `data:${type};base64,${Buffer.from(bytes).toString('base64')}`;
const face = (name, file, more = '') => `@font-face { font-family: '${name}'; src: url(${data('font/woff2', read(file))}) format('woff2'); ${more}}\n`;
// readers of PDFs blur a small picture as they enlarge it, so each pixel is 5 x 5
const image = (canvas) => data('image/png', png(canvas, 5));

const browser = await chrome(), { ask, send } = browser;
const seen = [];

async function print(id, file, { w, h }) {
  await ask('document.fonts.ready.then(() => 0)');
  const wrong = await ask(`(() => {
    const out = [];
    for (const f of document.fonts) if (f.status === 'error') out.push('no font ' + f.family);
    document.querySelectorAll('.page').forEach((page, i) => {
      const edge = page.getBoundingClientRect();
      for (const el of page.querySelectorAll('p, li, h1, h2, h3, a, span, .card, .job')) { const r = el.getBoundingClientRect(); if (r.width && (r.bottom > edge.bottom - 10 || r.right > edge.right + 0.5 || r.left < edge.left)) out.push('page ' + (i + 1) + ', over the edge: ' + el.textContent.slice(0, 50)); }
    });
    return out;
  })()`);
  const pages = await ask('document.querySelectorAll(".page").length');
  const { data: pdf } = await send('Page.printToPDF', { ...A4, scale: (210 / 25.4) * 96 / w, printBackground: true, generateTaggedPDF: true, generateDocumentOutline: false });
  const bytes = Buffer.from(pdf, 'base64'), printed = (bytes.toString('latin1').match(/\/Type\s*\/Page\b/g) ?? []).length;
  if (printed !== pages) wrong.push(`${printed} sheets for ${pages} pages`);
  writeFileSync(path.join(OUT, file), bytes);
  const shot = await send('Page.captureScreenshot', { format: 'webp', quality: 88, clip: { x: 0, y: 0, width: w, height: (w * PAGE.h) / PAGE.w, scale: PAGE.w / w } });
  writeFileSync(path.join(OUT, `${id}.webp`), Buffer.from(shot.data, 'base64'));
  seen.push(await ask('document.documentElement.outerHTML'));
  console.log(`${file}: ${pages} pages, ${Math.round(bytes.length / 1024)} KB`, wrong.length ? `\n  ${wrong.join('\n  ')}` : '');
  if (wrong.length) process.exitCode = 1;
}

try {
  await browser.open(professional(FACTS, face('Gelasio', 'cv/fonts/gelasio-bold.woff2', 'font-weight: 700;')), 794, 1122);
  await print('professional', 'Enricko-Putra-Hartono-CV.pdf', { w: 794, h: 1122 });

  const { contributions } = JSON.parse(read('src/data/contributions-snapshot.json')), art = pictures(FACTS, weeksOf(contributions)), logos = JSON.parse(read('src/data/logos.json'));
  const fonts = face('Lufria Pixel', 'public/fonts/lufria-pixel.woff2') + face('Lufria Pixel Title', 'public/fonts/lufria-pixel-title.woff2');
  await browser.open(pixel(FACTS, fonts, (name) => image(art[name])), PAGE.w, PAGE.h);
  await ask('document.fonts.ready.then(() => 0)');
  const middles = await ask(`(() => { const top = document.getElementById('sea').getBoundingClientRect().top; return [...document.querySelectorAll('.job')].map((el) => { const r = el.getBoundingClientRect(); return (r.top + r.bottom) / 2 - top; }); })()`);
  await ask(`(async () => {
    const sea = document.getElementById('sea'), sheet = new Image(), { size, across, files } = ${JSON.stringify(logos)}, K = 5;
    sea.src = ${JSON.stringify(image(chart(FACTS, middles)))};
    sheet.src = ${JSON.stringify(data('image/png', read('public/logos.png')))};
    await Promise.all([sea.decode(), sheet.decode()]);
    await Promise.all([...document.querySelectorAll('[data-logo]')].map((img) => {
      const i = files.indexOf(img.dataset.logo), c = Object.assign(document.createElement('canvas'), { width: size * K, height: size * K }), g = c.getContext('2d');
      if (i < 0) throw new Error('no logo ' + img.dataset.logo);
      g.imageSmoothingEnabled = false;
      g.drawImage(sheet, (i % across) * size, Math.floor(i / across) * size, size, size, 0, 0, size * K, size * K);
      img.src = c.toDataURL();
      return img.decode();
    }));
  })()`);
  await print('pixel', 'Enricko-Putra-Hartono-CV-Pixel.pdf', PAGE);
} finally { await browser.close(); }

writeFileSync(path.join(ROOT, 'src/data/cv.json'), `${JSON.stringify({ facts: STAMP, rev: createHash('sha256').update(seen.join('')).digest('hex').slice(0, 12) })}\n`);
