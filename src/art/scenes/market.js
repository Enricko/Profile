// Half past eleven: the angkringan is open, and the cat is selling.
import { Canvas, MINI, mix, random } from '../canvas.js';
import { SKIES, moon, sky, twinkle } from '../scenery.js';
import { starsIn } from '../sky.js';
import { cone, lamp, tree } from '../places.js';
import { POSES, CAT } from '../sprites.js';

export const GROUND = '#1b2048';

function shops(c, base, seed = 7) {
  const rnd = random(seed), SIGNS = ['#d9705f', '#3fa8a0', '#e0a33f', '#8a5fd0', '#4f8df0'];
  for (let x = -6, k = 0; x < c.w; k++) {
    const bw = 34 + Math.floor(rnd() * 22), h = 50 + Math.floor(rnd() * 34), wall = ['#232a5e', '#2b2a62', '#1f2f5e', '#30285c'][k % 4], lite = mix(wall, '#8f9ae0', 0.25), y = base - h;
    c.rect(x, y, bw, h, wall).rect(x, y, bw, 1, lite).rect(x, y, 1, h, lite).rect(x + bw - 1, y, 1, h, '#11163a');
    for (let j = 0; j < 4; j++) c.rect(x - 1 + j * 2, y - 1 - j, bw + 2 - j * 4, 1, j ? '#4a3560' : '#33264c');
    for (let wy = y + 6; wy < base - 28; wy += 13) for (let wx = x + 5; wx < x + bw - 7; wx += 11) { const on = rnd() < 0.3; c.rect(wx, wy, 6, 8, on ? '#d9a05a' : '#161b44').rect(wx, wy, 6, 1, on ? '#ffe2a8' : '#2c3570').rect(wx + 3, wy, 1, 8, wall); }
    const sign = SIGNS[k % 5]; // the shutter, and the sign above it
    c.rect(x + 3, base - 19, bw - 7, 19, '#171c45');
    for (let j = 0; j < 19; j += 3) c.rect(x + 3, base - 19 + j, bw - 7, 1, '#2a3268');
    c.rect(x + 2, base - 25, bw - 5, 5, mix(sign, '#11163a', 0.45)).rect(x + 2, base - 25, bw - 5, 1, mix(sign, '#11163a', 0.15));
    x += bw + 1;
  }
}

export function market(w, h, { at = null } = {}) {
  const wide = w > 260, street = h - (wide ? 52 : 34), far = new Canvas(w, h), x = Math.round(at ?? (wide ? w * 0.24 : w * 0.5)), base = h - (wide ? 24 : 12);
  sky(far, SKIES.night.slice(0, 5), street + 20);
  const bare = new Canvas(w, h).copy(far);
  moon(far, w * (wide ? 0.4 : 0.84), wide ? h * 0.36 : 15, wide ? 11 : 7);
  shops(far, street);
  const stars = starsIn(far, bare, street * 0.5, 8, 120);
  far.rect(0, street, w, h - street, '#2b3168').rect(0, street, w, 1, '#56609c');
  for (let y = street + 4; y < street + 14; y += 5) far.rect(0, y, w, 1, '#232858');
  for (let i = 0; i < w / 9; i++) far.rect(i * 18 + ((i * 7) % 9), street + 1, 1, 13, '#232858');
  far.rect(0, street + 14, w, 3, '#8a8fb8').rect(0, street + 16, w, 2, '#141a40').rect(0, street + 18, w, h, GROUND);
  for (let i = 0; i < w / 22; i++) far.rect(i * 26 + 4, street + 30, 12, 1, '#4a5290');
  if (wide) for (const tx of [0.035, 0.47, 0.985]) tree(far, w * tx, street + 8, 17, { trunk: '#1a1a40', tones: ['#15284a', '#1d3c56', '#2c5a62'], seed: Math.round(tx * 90) });
  for (const lx of wide ? [0.42, 0.72] : [0.06]) lamp(far, w * lx, street + 12, wide ? 62 : 48);

  // the cart, its middle at x
  const W = 50, top = base - 78, table = base - 30;
  far.veil(x - W - 8, base - 1, W * 2 + 16, 4, '#0a0f2e', 0.45);
  return {
    sign: [x, top],
    paint(c, t) {
      c.copy(far);
      twinkle(c, stars, t);
      const flick = 0.9 + Math.sin(t * 9) * 0.03 + Math.sin(t * 23) * 0.03;
      c.glow(x, table - 8, 74, '#ffb454', 0.42 * flick, 7);
      // poles and the sheet
      for (const px of [x - W + 2, x + W - 4]) c.rect(px, top + 8, 2, base - top - 10, '#7a4a3c').rect(px, top + 8, 1, base - top - 10, '#b5754f');
      // the cat behind the counter
      c.sprite(x - 14, table - 32, t % 4.3 > 4.1 ? POSES.SHUT : POSES.SIT, CAT);
      for (let j = 0; j < 15; j++) for (let i = -W - 6 + Math.round(j * -0.5); i <= W + 6 + Math.round(j * 0.5); i++) { const band = Math.floor((i + 300 - j * 0.12 * Math.sign(i)) / 9) % 2; c.dot(x + i, top + j, j === 0 ? '#ffd2a0' : band ? (j > 11 ? '#2f5fa8' : '#3f7fd0') : j > 11 ? '#c75f35' : '#f08a4b'); }
      for (let i = -W - 12; i <= W + 12; i++) { const d = Math.round(1.5 + Math.sin(i * 0.7 + t * 1.5) * 1.2), band = Math.floor((i + 300) / 9) % 2; c.rect(x + i, top + 15, 1, d, band ? '#264f8e' : '#a84c30'); }
      // the lamp under it
      const sway = Math.sin(t * 1.3) * 1.2;
      c.line(x + 26, top + 15, x + 26 + sway, top + 23, '#3a2a44').rect(x + 23 + sway, top + 23, 7, 2, '#3a2a44').rect(x + 24 + sway, top + 25, 5, 6, '#fff3c4').rect(x + 25 + sway, top + 26, 3, 4, '#ffffff').rect(x + 23 + sway, top + 31, 7, 2, '#c07a35');
      cone(c, x + 26 + sway, top + 33, 20, 22, '#ffd98a', 0.45);
      // counter and body
      c.rect(x - W, table, W * 2, 4, '#d9905f').rect(x - W, table, W * 2, 1, '#ffc78f').rect(x - W + 2, table + 4, W * 2 - 4, 20, '#9a4a4c').rect(x - W + 2, table + 4, W * 2 - 4, 1, '#5a2a3c').rect(x - W + 2, table + 22, W * 2 - 4, 2, '#5a2a3c');
      for (let i = 0; i < 5; i++) c.frame(x - W + 6 + i * 18, table + 8, 15, 12, '#c9694c').rect(x - W + 12 + i * 18, table + 12, 3, 4, '#ffc94d');
      for (const px of [x - W + 14, x + W - 15]) { c.disc(px + 0.5, base - 1, 6, '#1a1233').disc(px + 0.5, base - 1, 4, '#4a4468').disc(px + 0.5, base - 1, 1.6, '#c9cede'); const a = 0.4; c.line(px - 3 * Math.cos(a), base - 1 - 3 * Math.sin(a), px + 3, base + 1, '#8a8fb8'); }
      // on the counter: wrapped rice, skewers, and the three kettles
      for (const [i, col] of [[-45, '#5f9a52'], [-38, '#6fae5c'], [-41, '#7fbf66']].entries()) { const [dx, tone] = col; c.rect(x + dx, table - 4 - (i === 2 ? 4 : 0), 6, 4, tone).rect(x + dx, table - 4 - (i === 2 ? 4 : 0), 6, 1, '#b5dc8a').dot(x + dx + 3, table - 5 - (i === 2 ? 4 : 0), '#e7dccb'); }
      c.rect(x - 30, table - 2, 14, 2, '#e7dccb');
      for (let i = 0; i < 5; i++) c.rect(x - 29 + i * 3, table - 5, 2, 3, i % 2 ? '#a85a35' : '#c9783f').rect(x - 28 + i * 3, table - 8, 1, 3, '#e0c08a');
      c.rect(x + 17, table - 3, 31, 3, '#4a4468').rect(x + 17, table - 3, 31, 1, '#77719c');
      for (let i = 0; i < 9; i++) if (Math.sin(t * 6 + i * 2) > -0.3) c.dot(x + 19 + i * 3, table - 2, i % 2 ? '#ff7a3d' : '#ffc94d');
      for (let k = 0; k < 3; k++) {
        const kx = x + 18 + k * 10;
        c.rect(kx, table - 9, 8, 6, '#a9b3cf').rect(kx, table - 9, 2, 6, '#e4e9f6').rect(kx + 6, table - 9, 2, 6, '#77809f').rect(kx + 1, table - 10, 6, 1, '#e4e9f6').rect(kx + 3, table - 12, 2, 2, '#3a2a44').line(kx + 1, table - 11, kx + 3, table - 14, '#56536f').line(kx + 6, table - 11, kx + 4, table - 14, '#56536f').dot(kx - 1, table - 8, '#a9b3cf');
        for (let i = 0; i < 4; i++) { const a = (t * 0.45 + i / 4 + k * 0.3) % 1; if (a < 0.9) c.glaze(kx + 3 + Math.sin(a * 6 + k * 2 + i) * 2, table - 14 - a * 20, '#fff3e0', 0.55 * (1 - a)); }
      }
      // the sign
      c.rect(x - W - 1, top + 17, 1, 5, '#3a2a44').rect(x - W + 21, top + 17, 1, 5, '#3a2a44').rect(x - W - 5, top + 21, 31, 12, '#3a2a44').rect(x - W - 4, top + 22, 29, 10, '#fdf3e4').ctext(x - W + 11, top + 25, 'BUKA', '#b83a46', MINI);
      // two stools
      for (const sx of wide ? [x - 30, x + 30, x + 66] : [x - 30, x + 30]) c.rect(sx - 7, base - 2, 14, 3, '#4f8df0').rect(sx - 7, base - 2, 14, 1, '#a9ccff').rect(sx - 6, base + 1, 2, 8, '#2c4591').rect(sx + 4, base + 1, 2, 8, '#2c4591');
    },
  };
}
