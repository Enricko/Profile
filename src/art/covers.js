// A small moving picture for every project, 72 x 48.
import { BODY, Canvas, MINI, bayer, hex, mix, random } from './canvas.js';
import { SKIES, ridge, sky, volcano } from './scenery.js';
import { tugu } from './places.js';
import { CAT, POSES } from './sprites.js';

export const COVER = { w: 72, h: 48 };
const back = (c, a, b) => { for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) c.dot(x, y, y / c.h > bayer(x, y) * 0.7 + 0.15 ? b : a); };
const windowed = (c, x, y, w, h, face, bar = '#4f8df0') => c.rect(x + 1, y + 1, w, h, '#0a1428').rect(x, y, w, h, face).rect(x, y, w, 4, bar).rect(x + w - 3, y + 1, 2, 2, '#ff8a7a').rect(x + w - 6, y + 1, 2, 2, '#ffe08a');
const pointer = (c, x, y) => c.sprite(x, y, ['K.....', 'KK....', 'KWK...', 'KWWK..', 'KWWWK.', 'KWWKK.', 'KKWK..', '..KK..'], { K: '#1a1233', W: '#ffffff' });

const DRAW = {
  // a desktop that lives on a server, and a crab, because it is all Rust
  rast(c, t) {
    back(c, '#173a5c', '#1f5a74');
    c.rect(3, 9, 15, 33, '#1b1a2b').rect(3, 9, 15, 1, '#5c5a78').rect(3, 9, 1, 33, '#45435e');
    for (let k = 0; k < 5; k++) c.rect(5, 12 + k * 6, 11, 4, '#33314d').dot(13, 13 + k * 6, Math.sin(t * 4 + k * 2) > -0.3 ? '#8be07a' : '#3d4a4a').dot(15, 13 + k * 6, Math.sin(t * 7 + k) > 0 ? '#ffc94d' : '#5a4a3a');
    windowed(c, 24, 5, 30, 20, '#f4efe6'); windowed(c, 38, 15, 30, 20, '#16223a', '#3fa8a0');
    for (let i = 0; i < 6; i++) c.rect(27 + (i % 3) * 5, 11 + Math.floor(i / 3) * 6, 4, 4, ['#ffc94d', '#8fc4ff', '#ffc94d', '#ff9fc0', '#ffc94d', '#8fdc6a'][i]);
    for (let i = 0; i < 26; i++) { const v = Math.round(((Math.sin((i + t * 8) * 0.5) + Math.sin((i + t * 8) * 0.21) + 2) / 4) * 9); c.rect(40 + i, 33 - v, 1, v, '#2f6a78').dot(40 + i, 33 - v, '#7fe3d4'); }
    c.rect(22, 41, 48, 4, '#0f2138').rect(24, 42, 2, 2, '#ffc94d').rect(28, 42, 2, 2, '#8fc4ff').rect(32, 42, 2, 2, '#ff8a7a').rect(61, 42, 7, 2, '#3f6a8a');
    const x = 25 + Math.round((Math.sin(t * 0.8) + 1) * 7), step = Math.floor(t * 6) % 2;
    c.sprite(x, 32, ['R..R.....R..R', 'RR.R.....R.RR', '.RR.KR.RK.RR.', '..RRRRRRRRR..', '.RRRrRRRrRRR.', step ? '.R.RRRRRRR.R.' : 'R..RRRRRRR..R', step ? 'R..R.R.R.R..R' : '.R.R.R.R.R.R.'], { R: '#f0703c', r: '#ffb08a', K: '#1a1233' });
  },
  // one computer inside another
  'desktop-remote'(c, t) {
    back(c, '#2c2058', '#4a2f78');
    for (const [x, y, w, h] of [[4, 12, 27, 19], [44, 8, 24, 30]]) c.rect(x - 1, y - 1, w + 2, h + 2, '#14102c').rect(x - 1, y - 1, w + 2, 1, '#6a5fa0');
    c.rect(4, 12, 27, 19, '#2f7fd0').rect(4, 28, 27, 3, '#12365a').rect(5, 29, 2, 1, '#8fc4ff'); windowed(c, 8, 15, 14, 9, '#f4efe6');
    c.rect(15, 32, 5, 4, '#14102c').rect(10, 36, 15, 2, '#3b3468');
    c.rect(44, 8, 24, 30, '#2a1d4a').rect(44, 8, 24, 4, '#e7dccb').rect(46, 9, 2, 2, '#ff8a7a').rect(49, 9, 2, 2, '#ffc94d').rect(53, 9, 13, 2, '#b8a9c0').rect(45, 15, 22, 16, '#2f7fd0').rect(45, 28, 22, 3, '#12365a'); windowed(c, 48, 17, 12, 8, '#f4efe6');
    for (let i = 0; i < 5; i++) { const u = (t * 0.7 + i / 5) % 1; c.rect(32 + u * 11, 21 - Math.sin(u * Math.PI) * 5, 2, 2, i % 2 ? '#7fe3d4' : '#ffc94d'); }
    const a = t * 0.7, px = Math.sin(a) * 6, py = Math.cos(a * 1.3) * 3;
    pointer(c, 14 + px, 19 + py); pointer(c, 53 + px, 20 + py);
  },
  // the power meter of a home server
  'lufria-monitor'(c, t) {
    back(c, '#0f2f38', '#15444a');
    c.rect(4, 5, 64, 38, '#0a1f28').rect(4, 5, 64, 1, '#3a7a80');
    const load = (Math.sin(t * 0.8) + Math.sin(t * 2.3) * 0.4 + 1.4) / 2.8, cx = 22, cy = 26;
    for (let i = 0; i <= 40; i++) { const u = i / 40, a = Math.PI * (1 + u), col = u < 0.5 ? '#5fbf62' : u < 0.78 ? '#ffc94d' : '#e2524f'; for (const r of [13, 12, 11]) c.dot(cx + Math.cos(a) * r, cy + Math.sin(a) * r, u <= load ? col : '#1d4450'); }
    const a = Math.PI * (1 + load); c.line(cx, cy, cx + Math.cos(a) * 9, cy + Math.sin(a) * 9, '#ffffff').disc(cx + 0.5, cy + 0.5, 2, '#ffffff');
    c.ctext(cx + 1, 31, `${Math.round(30 + load * 60)} W`, '#fff3c4', MINI);
    c.sprite(9, 38, ['G.G', 'GGG', '.G.'], { G: '#7fe3d4' });
    for (let i = 0; i < 27; i++) { const v = Math.round(((Math.sin((i + t * 5) * 0.4) + Math.sin((i + t * 5) * 0.17 + 1) + 2) / 4) * 12); c.rect(38 + i, 24 - v, 1, v, '#1f5f6a').dot(38 + i, 24 - v, '#8be07a'); }
    c.rect(38, 25, 27, 1, '#2f6a78').disc(44.5, 35, 6, '#c07a35').disc(44.5, 35, 5, '#ffc94d').text(41, 33, 'RP', '#7a4a1c', MINI);
    for (let j = 0; j < 3; j++) c.rect(54, 30 + j * 4, 5 + ((j * 5 + Math.floor(t)) % 7), 2, ['#7fe3d4', '#ffc94d', '#ff9fc0'][j]);
  },
  'calculator-rebuild'(c, t) {
    back(c, '#5b6bc4', '#8a7fd6');
    c.rect(20, 3, 34, 44, '#2c2a55').rect(19, 2, 34, 44, '#1d1b2c').rect(19, 2, 34, 1, '#6a688a').rect(21, 4, 2, 2, '#ff6f61').rect(24, 4, 2, 2, '#ffc94d').rect(27, 4, 2, 2, '#5fbf62');
    const STEPS = ['7', '7 \u00d7', '7 \u00d7 6', '42', '42', '42 + 8', '50', '50'], k = Math.floor(t * 1.1) % STEPS.length;
    c.rtext(51, 10, STEPS[k], '#ffffff', BODY);
    const press = [0, 3, 6, 15, 15, 11, 15, -1][k];
    for (let j = 0; j < 5; j++) for (let i = 0; i < 4; i++) { const n = j * 4 + i, hot = n === press, op = i === 3, top = j === 0 && !op; c.rect(21 + i * 8, 20 + j * 5, 6, 4, hot ? '#ffffff' : op ? '#ff9f2e' : top ? '#a5a3b8' : '#56546e').rect(21 + i * 8, 20 + j * 5, 6, 1, hot ? '#ffffff' : op ? '#ffd08a' : top ? '#d6d4e4' : '#7a7894'); }
  },
  // a guide to the city: its monument, its volcano, its script
  'saba-jogja'(c, t) {
    sky(c, ['#3a8fb8', '#7cc4cf', '#ffe3b0', '#ffc27a'], 40);
    c.disc(16, 14, 6, '#fff3b8').glow(16, 14, 17, '#fff3b8', 0.5, 4);
    volcano(c, 52, 42, 25, { light: '#a8b4d6', main: '#7f8cc0', shade: '#6570a8', dark: '#525c94', haze: '#c9c4d6' });
    ridge(c, 42, { rise: 5, wave: 16, seed: 4, color: '#4f9f62', edge: '#9bd484' });
    tugu(c, 30, 45, 36);
    c.rect(0, 45, 72, 3, '#8a7a8c').rect(0, 45, 72, 1, '#c9b8c0');
    const x = Math.round(((t * 7) % 96) - 14); // an andong going by
    c.disc(x + 4.5, 43.5, 3, '#5a3026').disc(x + 4.5, 43.5, 1.5, '#e0a33f').rect(x, 36, 9, 5, '#c9504c').rect(x - 1, 32, 11, 2, '#2f6a58').rect(x, 34, 1, 2, '#2f6a58').rect(x + 8, 34, 1, 2, '#2f6a58').rect(x + 10, 39, 9, 4, '#7a4a3c').rect(x + 17, 35, 3, 5, '#7a4a3c').rect(x + 19, 36, 3, 2, '#7a4a3c');
    const s = Math.floor(t * 6) % 2; c.rect(x + 11 + s, 43, 1, 4, '#5a3026').rect(x + 17 - s, 43, 1, 4, '#5a3026');
  },
  // this page, looking at itself
  profile(c, t) {
    back(c, '#f0b8a0', '#e88f94');
    c.rect(7, 5, 60, 40, '#5a2f5c').rect(5, 3, 60, 40, '#1d1438').rect(5, 3, 60, 6, '#fdf3e4').rect(7, 5, 2, 2, '#ff6f61').rect(10, 5, 2, 2, '#ffc94d').rect(13, 5, 2, 2, '#5fbf62').rect(19, 4, 42, 4, '#d9c9c0').text(21, 4, 'LUFRIA', '#7a5a78', MINI);
    const v = new Canvas(58, 33); sky(v, SKIES.dusk, 30); volcano(v, 42, 30, 18, { light: '#c0708f', main: '#8f4f86', shade: '#653a74', dark: '#452a60' }); v.rect(0, 29, 58, 4, '#8a4352').rect(0, 29, 58, 1, '#f0a58a');
    for (let i = 0; i < 9; i++) v.dot((i * 23) % 58, (i * 7) % 13, Math.sin(t * 2 + i) > 0 ? '#ffffff' : '#a07fc0');
    c.paste(v, 6, 9);
    const rows = t % 4.3 > 4.1 ? POSES.SHUT : POSES.SIT;
    c.sprite(13, 15, rows.slice(0, 27), CAT);
  },
  tradingadvisory(c, t) {
    back(c, '#1a1638', '#241c4c');
    for (let y = 8; y < 44; y += 9) for (let x = 0; x < 72; x += 3) c.dot(x, y, '#3b3468');
    const roll = t * 0.9, first = Math.floor(roll); let px = null, py = null;
    for (let i = 0; i < 11; i++) {
      const at = (k) => 24 - Math.sin(k * 0.55) * 9 - Math.sin(k * 0.21 + 1) * 6, k = first + i, a = at(k), b = at(k + 1), rnd = random(k * 31 + 7), up = b < a, x = Math.round(i * 7 - (roll - first) * 7), col = up ? '#4fd08a' : '#ff6f7d';
      c.rect(x + 2, Math.min(a, b) - 2 - rnd() * 3, 1, Math.abs(a - b) + 5 + rnd() * 4, col).rect(x, Math.min(a, b), 5, Math.max(2, Math.abs(a - b)), col).rect(x, Math.min(a, b), 1, Math.max(2, Math.abs(a - b)), mix(col, '#ffffff', 0.45));
      const my = (a + at(k - 2) + at(k - 4)) / 3 + 3; if (px !== null) c.line(px, py, x + 2, my, '#ffc94d'); px = x + 2; py = my;
    }
    if (t % 3 > 1.2) c.rect(44, 4, 24, 11, '#0f0c24').rect(43, 3, 24, 11, '#5b6bf0').rect(43, 3, 24, 1, '#a9b4ff').rect(47, 14, 3, 2, '#5b6bf0').rect(46, 6, 2, 2, '#ffffff').rect(50, 6, 13, 1, '#ffffff').rect(50, 9, 9, 1, '#c9d0ff');
  },
  clipperapps(c, t) {
    back(c, '#4a1f3c', '#6a2f4c');
    const roll = Math.floor(t * 9) % 22;
    c.rect(0, 9, 72, 22, '#17141f');
    for (let x = -roll; x < 76; x += 22) {
      for (let i = 0; i < 4; i++) c.rect(x + 1 + i * 5.5, 11, 3, 2, '#e7dccb').rect(x + 1 + i * 5.5, 27, 3, 2, '#e7dccb');
      c.rect(x + 1, 15, 19, 10, '#4f8df0').rect(x + 1, 21, 19, 4, '#3f9a6f').disc(x + 15.5, 18, 2, '#fff3b8').rect(x + 5, 18, 3, 5, '#ff8a7a').rect(x + 5, 16, 3, 2, '#ffd9b0');
    }
    const open = Math.abs(Math.sin(t * 2.4)) * 4, x = 43;
    for (let j = 0; j < 17; j++) { const d = ((17 - j) / 17) * open + 0.5; c.rect(x - d, 5 + j, 2, 1, j < 1 ? '#8a93ad' : '#e4e9f6').rect(x + d, 5 + j, 2, 1, '#b4bdd4'); }
    c.disc(x - 3, 27, 4.4, '#ffc94d').disc(x - 3, 27, 2, '#17141f').disc(x + 5, 27, 4.4, '#ffc94d').disc(x + 5, 27, 2, '#17141f').rect(x, 21, 2, 2, '#ffffff');
    for (let i = 0; i < 3; i++) { const on = (t * 0.6 + i / 3) % 1; c.rect(6 + i * 22, 36, 17, 9, '#17141f').rect(7 + i * 22, 37, 15, 7, ['#4f8df0', '#f08a4b', '#5fae58'][i]).rect(7 + i * 22, 43, Math.round(15 * on), 1, '#ffffff').sprite(12 + i * 22, 38, ['W..', 'WW.', 'WWW', 'WW.', 'W..'], { W: '#ffffff' }); }
  },
  ticketsystem(c, t) {
    back(c, '#8a5a20', '#b8792c');
    const ticket = (x, y, face, n) => { c.rect(x + 1, y + 1, 42, 20, '#5a3814').rect(x, y, 42, 20, face).rect(x, y, 42, 1, '#ffffff'); for (let j = 2; j < 20; j += 3) c.dot(x + 29, y + j, '#b89a78'); c.rect(x - 1, y + 8, 2, 4, '#a06a26').rect(x + 41, y + 8, 2, 4, '#a06a26').rect(x + 4, y + 4, 14, 2, '#7a5a48').rect(x + 4, y + 8, 21, 1, '#c9b09a').rect(x + 4, y + 11, 18, 1, '#c9b09a').rect(x + 4, y + 14, 20, 1, '#c9b09a').ctext(x + 36, y + 4, String(n), '#b83a46', MINI); };
    ticket(22, 3, '#f0dcc0', 16); ticket(6, 12, '#fdf3e4', 17);
    const done = t % 4 > 1.6; if (done) { c.rect(8, 19, 25, 9, '#fdf3e4').frame(8, 19, 25, 9, '#3e9553').text(11, 21, 'FIXED', '#3e9553', MINI); }
    c.rect(40, 30, 29, 15, '#2c2a55').rect(40, 30, 29, 1, '#6a688a').rect(44, 25, 2, 6, '#c9cede').rect(51, 25, 2, 6, '#c9cede').rect(45, 23, 7, 2, '#c9cede');
    const pin = Math.floor(t * 1.6) % 6; for (let i = 0; i < 4; i++) c.rect(43 + i * 6, 35, 5, 6, '#14122c').rect(45 + i * 6, 37, 2, 2, i < pin ? '#ffc94d' : '#3b3468');
  },
};

export const cover = (id) => () => ({ paint(c, t) { (DRAW[id] ?? ((k) => k.rect(0, 0, k.w, k.h, hex('#2a1d4a'))))(c, t); } });
export const COVERS = Object.keys(DRAW);
