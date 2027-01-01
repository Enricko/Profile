// Redraws the logos in tools/logos as pixel art, 24 x 24 with a few colors each,
// all in one picture: public/logos.png. Its order goes to src/data/logos.json.
//
//   CHROME=/usr/bin/google-chrome node tools/logos.mjs
//
// To add a tool, put its official logo (svg or png) in tools/logos, run this,
// and name the file in src/data/tools.js.
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { png } from './png.mjs';

const SIZE = 24, ACROSS = 8, HERE = import.meta.dirname, DIR = path.join(HERE, 'logos');
const files = readdirSync(DIR, { recursive: true }).filter((f) => /\.(svg|png)$/.test(f)).sort();
const sources = files.map((f) => `data:image/${f.endsWith('svg') ? 'svg+xml' : 'png'};base64,${readFileSync(path.join(DIR, f)).toString('base64')}`);

// Chrome only opens the files; what becomes of them is decided below.
const page = `<!doctype html><body><script>
const S = ${SIZE}, K = 12;
(async () => {
  const out = [];
  for (const src of ${JSON.stringify(sources)}) {
    const im = new Image(); im.src = src; await im.decode();
    const c = document.createElement('canvas'); c.width = c.height = S * K;
    const g = c.getContext('2d'), k = Math.min(S * K / im.width, S * K / im.height), w = im.width * k, h = im.height * k;
    g.imageSmoothingQuality = 'high'; g.drawImage(im, (S * K - w) / 2, (S * K - h) / 2, w, h);
    const d = g.getImageData(0, 0, S * K, S * K).data, cells = [];
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      let r = 0, gg = 0, b = 0, a = 0;
      for (let j = 0; j < K; j++) for (let i = 0; i < K; i++) { const p = ((y * K + j) * S * K + x * K + i) * 4, q = d[p + 3]; r += d[p] * q; gg += d[p + 1] * q; b += d[p + 2] * q; a += q; }
      cells.push(a ? [r / a, gg / a, b / a, a / (K * K * 255)].map((v) => +v.toFixed(3)) : 0);
    }
    out.push(cells);
  }
  document.body.textContent = JSON.stringify(out);
})();
</script>`;
const dir = mkdtempSync(path.join(tmpdir(), 'logos-')), html = path.join(dir, 'page.html');
writeFileSync(html, page);
const run = spawnSync(process.env.CHROME ?? 'google-chrome', ['--headless=new', '--no-sandbox', '--disable-gpu', `--user-data-dir=${dir}/chrome`, '--virtual-time-budget=8000', '--dump-dom', `file://${html}`], { encoding: 'utf8', maxBuffer: 1 << 28 });
rmSync(dir, { recursive: true, force: true });
const grids = JSON.parse(/\[\[.*\]\]/s.exec(run.stdout)[0]);

/** At most n colors, each pixel the nearest one. */
function few(cells, n) {
  const solid = cells.filter((c) => c && c[3] > 0.6), far = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
  if (!solid.length) return () => [255, 255, 255];
  const mids = [solid[0]];
  while (mids.length < n) {
    const next = solid.reduce((best, c) => { const d = Math.min(...mids.map((m) => far(m, c))); return d > best[1] ? [c, d] : best; }, [null, 500]);
    if (!next[0]) break;
    mids.push(next[0]);
  }
  for (let k = 0; k < 12; k++) {
    const sums = mids.map(() => [0, 0, 0, 0]);
    for (const c of solid) { const i = mids.reduce((b, m, j) => (far(m, c) < far(mids[b], c) ? j : b), 0); for (let q = 0; q < 3; q++) sums[i][q] += c[q]; sums[i][3]++; }
    sums.forEach((s, i) => { if (s[3]) mids[i] = s.slice(0, 3).map((v) => v / s[3]); });
  }
  return (c) => mids.reduce((b, m) => (far(m, c) < far(b, c) ? m : b));
}

const rows = Math.ceil(files.length / ACROSS), sheet = { w: ACROSS * SIZE, h: rows * SIZE, px: new Uint32Array(ACROSS * SIZE * rows * SIZE) };
grids.forEach((cells, k) => {
  // a logo of thin lines would fall apart, so it keeps the half-covered pixels too
  const pick = few(cells, 7), least = cells.filter((c) => c && c[3] >= 0.42).length < SIZE * SIZE * 0.17 ? 0.24 : 0.42;
  cells.forEach((c, i) => {
    if (!c || c[3] < least) return;
    const [r, g, b] = pick(c).map(Math.round), x = (k % ACROSS) * SIZE + (i % SIZE), y = Math.floor(k / ACROSS) * SIZE + Math.floor(i / SIZE);
    sheet.px[y * sheet.w + x] = (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  });
});
writeFileSync(path.join(HERE, '../public/logos.png'), png(sheet));
writeFileSync(path.join(HERE, '../src/data/logos.json'), `${JSON.stringify({ size: SIZE, across: ACROSS, rows, files }, null, 2)}\n`);
console.log(files.length, 'logos');
