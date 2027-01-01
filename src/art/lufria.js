// Lufria, half human and half cat-fox, after Enricko's own drawings: messy white
// hair, one amber eye and one blue, a red scarf with fringes, paws, and a tail
// as big as the rest. A puppet: the head is drawn by hand, a letter a pixel, and
// arms, legs and tail are soft limbs that can be bent into any pose.
import { Canvas, hex } from './canvas.js';

const INK = {
  W: '#fdf8f1', S: '#dcdaea', s: '#b6b4d2', l: '#8a88b0', O: '#464860',
  K: '#2a2233', E: '#ffb52e', F: '#ffe08a', e: '#4aa8f0', f: '#b5e4ff', H: '#ffffff',
  P: '#eab8bc', N: '#4a3244', M: '#8a3a4a', T: '#f08a8f', B: '#f9bcbd',
  D: '#d2434a', d: '#f0786f', R: '#a32f42', r: '#6f2136',
};

const HEAD = [ // without a face
  '....W..................W....',
  '....WW.......W........WW....',
  '...WWSW...W..WW......WSWW...',
  '...WSPSW..WW.WWW..W.WSPSW...',
  '...WSPPSWWWWWWWWWWWWSPPSW...',
  '..WWSPPSWWWWWWWWWWWWSPPSWW..',
  '..WWWSPsWWWWWsWWWWWWsPSWWW..',
  '..WWWWSWWWWWsSWWWsWWWSWWWW..',
  '..WWWWWWWsWWsSWWsSWWWWsWWW..',
  '..WWWWWWsSWsSWWWsSWWsWWsWW..',
  '..WWWWWWsSWsSWWsSWWWsSWsWW..',
  '.WWWWWWsSWWsWWWsWWWWWsWWWWW.',
  'WWWWWWWsWWWsWWsWWWWWWsWWWWWW',
  '.WWWWWWWWWWWWsWWWWWWWWWWWWW.',
  '..WWWWWWWWWWWWWWWWWWWWWWWW..',
  '.WWWWWWWWWWWWWWWWWWWWWWWWWW.',
  'WWWWWWWWWWWWWWWWWWWWWWWWWWWW',
  '.SWWWWWWWWWWWWWWWWWWWWWWWWS.',
  '..SSWWWWWWWWWWWWWWWWWWWWSS..',
  '.SWSSWWWWWWWWWWWWWWWWWWSSWS.',
  '..SS.SSSWWWWWWWWWWWWSSS.SS..',
  '.......SSSSSSSSSSSSSS.......',
];
const BEHIND = HEAD.map((row, j) => [...row].map((ch, i) => (ch === 'P' ? 'W' : (ch === 's' || ch === 'S') && j < 17 ? (j < 8 && (i + j) % 3 ? 'W' : j < 8 ? 'S' : 'W') : ch)).join(''));
for (const [j, i] of [[5, 13], [6, 12], [7, 12], [6, 16], [7, 15], [8, 15], [9, 9], [10, 8], [11, 8], [10, 19], [11, 18], [12, 18], [12, 13], [13, 13], [14, 12], [16, 10], [17, 10], [16, 17], [17, 16], [18, 16]]) BEHIND[j] = `${BEHIND[j].slice(0, i)}s${BEHIND[j].slice(i + 1)}`;
const EYES = {
  open: ['.KKKK.', 'KKHKKK', '.KHEKK', '.KEEFK', '..KKK.'],
  shut: ['......', '......', 'K....K', '.KKKK.', '......'],
  happy: ['......', '..KK..', '.K..K.', 'K....K', '......'],
  wide: ['.KKKK.', 'KHHKKK', 'KHHEEK', 'KKEEFK', '.KKKK.'],
};
const MOUTHS = {
  smile: ['....NN....', '..........', '..M.MM.M..', '...M..M...'],
  laugh: ['....NN....', '..M....M..', '..MMMMMM..', '...MTTM...', '....MM....'],
  oh: ['....NN....', '..........', '....MM....', '....MM....'],
  calm: ['....NN....', '..........', '...M..M...', '....MM....'],
};

/** Everything of one pose, drawn in layers on a small canvas of its own. */
class Figure {
  constructor(w = 76, h = 72) { this.c = new Canvas(w, h); }

  /** One part: inside(x, y) says what belongs to it. A line sets it off from what lies behind. */
  part(inside, { fill = INK.W, shade = INK.S, line = INK.l, light = null, soft = null } = {}, [x0, y0, x1, y1] = [0, 0, this.c.w, this.c.h]) {
    const { c } = this, left = Math.max(0, Math.floor(x0)), top = Math.max(0, Math.floor(y0)), right = Math.min(c.w, x1), low = Math.min(c.h, y1), put = [];
    const wide = Math.ceil(right - left) + 4, mask = new Uint8Array(wide * (Math.ceil(low - top) + 4)), mine = (x, y) => mask[(y - top + 1) * wide + x - left + 1];
    for (let y = top; y < low; y++) for (let x = left; x < right; x++) if (inside(x + 0.5, y + 0.5)) mask[(y - top + 1) * wide + x - left + 1] = 1;
    for (let y = top; y < low; y++) for (let x = left; x < right; x++) {
      if (mine(x, y)) put.push([x, y, !mine(x + 1, y) || !mine(x, y + 1) || !mine(x + 1, y + 1) ? shade : light && !mine(x - 1, y) ? light : soft && !mine(x + 2, y + 2) ? soft : fill]);
      else if (c.get(x, y) && (mine(x + 1, y) || mine(x - 1, y) || mine(x, y + 1) || mine(x, y - 1))) put.push([x, y, line]);
    }
    for (const [x, y, v] of put) c.dot(x, y, v);
    return this;
  }

  /** A soft limb through points [x, y, radius]. */
  limb(points, look) {
    const edge = (k, way) => points.reduce((v, p) => (way < 0 ? Math.min(v, p[k] - p[2] - 2) : Math.max(v, p[k] + p[2] + 2)), way < 0 ? 999 : -999);
    return this.part((x, y) => {
      for (let i = 1; i < points.length; i++) {
        const [ax, ay, ar] = points[i - 1], [bx, by, br] = points[i], dx = bx - ax, dy = by - ay;
        const u = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
        const r = ar + (br - ar) * u, px = x - ax - dx * u, py = y - ay - dy * u;
        if (px * px + py * py < r * r) return true;
      }
      return false;
    }, look, [edge(0, -1), edge(1, -1), edge(0, 1), edge(1, 1)]);
  }

  /** A drawing in letters. Its line is darker on the scarf than on fur. */
  rows(x, y, rows, { line = INK.l } = {}) {
    const { c } = this, at = (i, j) => rows[j]?.[i] ?? '.', red = [INK.D, INK.R, INK.d, INK.r].map(hex);
    for (let j = -1; j <= rows.length; j++) for (let i = -1; i <= rows[0].length; i++) {
      const v = at(i, j);
      if (v !== '.') c.dot(x + i, y + j, INK[v]);
      else if (line && c.get(x + i, y + j) && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => at(i + a, j + b) !== '.')) c.dot(x + i, y + j, red.includes(c.get(x + i, y + j)) ? INK.r : line);
    }
    return this;
  }

  dot(x, y, color) { this.c.dot(Math.round(x), Math.round(y), color); return this; }
  /** Only where there is white fur. */
  tint(x, y, color) { if (this.c.get(Math.round(x), Math.round(y)) === hex(INK.W)) this.dot(x, y, color); return this; }

  /** The dark edge around it all. */
  done() {
    const { c } = this, was = c.px.slice(), on = (x, y) => x >= 0 && y >= 0 && x < c.w && y < c.h && was[y * c.w + x];
    for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) if (!on(x, y) && (on(x + 1, y) || on(x - 1, y) || on(x, y + 1) || on(x, y - 1))) c.dot(x, y, INK.O);
    return c;
  }
}

const blue = (row) => row.replace(/E/g, 'e').replace(/F/g, 'f');

/** The head, 28 x 22, its middle at x and its chin at y. Look: how far the face is turned. */
function head(f, x, y, { eyes = 'open', mouth = 'smile', look = 0, back = false } = {}) {
  x = Math.round(x) - 14; y = Math.round(y) - 22;
  f.rows(x, y, back ? BEHIND : HEAD);
  if (back) return;
  x += look;
  f.rows(x + 5, y + 11, EYES[eyes], { line: null }).rows(x + 17, y + 11, EYES[eyes].map(blue), { line: null });
  f.rows(x + 9, y + 14, MOUTHS[mouth], { line: null });
  f.rows(x + 3, y + 16, ['BBB'], { line: null }).rows(x + 22, y + 16, ['BBB'], { line: null });
}

const RED = { fill: INK.D, shade: INK.R, line: INK.r, light: INK.d };
/** The loose end of the scarf, from (x, y) to the end at (a, b). */
function fringes(f, x, y, a, b) {
  f.limb([[x, y, 2.3], [(x + a) / 2 + (x - a) * 0.12, (y + b) / 2, 2.4], [a, b, 2.5]], RED);
  const d = Math.hypot(a - x, b - y) || 1, ux = (a - x) / d, uy = (b - y) / d;
  for (const k of [-2, 0, 2]) f.dot(a + ux * 3.4 - uy * k, b + uy * 3.4 + ux * k, INK.D).dot(a + ux * 4.4 - uy * k, b + uy * 4.4 + ux * k, INK.R);
}
function scarf(f, x, y) {
  f.limb([[x - 7.5, y, 3], [x, y + 2, 3.5], [x + 7.5, y, 3]], RED);
  for (const [i, j] of [[-8, 1], [-7, 1], [-6, 2], [-5, 2], [-4, 3], [-3, 3], [1, 3], [2, 3], [3, 2], [4, 2], [5, 1], [-1, 5], [0, 5], [1, 5]]) f.dot(x + i, y + j, INK.R);
}

/** A hand or a foot seen from below, with its pads. */
function pads(f, x, y, big = false) {
  const ink = INK.K;
  if (big) { f.dot(x - 2, y - 2, ink).dot(x, y - 3, ink).dot(x + 2, y - 2, ink); for (const [i, j] of [[-1, 0], [0, 0], [1, 0], [0, 1], [-1, 1], [1, 1], [0, -1]]) f.dot(x + i, y + j, ink); } else f.dot(x - 2, y - 1, ink).dot(x, y - 2, ink).dot(x + 2, y - 1, ink).dot(x - 1, y + 1, ink).dot(x, y + 1, ink).dot(x + 1, y + 1, ink).dot(x, y, ink);
}

/** The tail, from the hips at (x, y) to the side `to` (1 right, -1 left). */
function tail(f, x, y, to, sway = 0, up = 1) {
  const at = ([a, b, r]) => [x + to * a, y - b * up, r], path = [[2, -1, 2.6], [10, -4, 5], [16 + sway, 1, 6.6], [18 + sway * 1.6, 9, 5.4], [16.5 + sway * 2.2, 15, 2.6], [18 + sway * 2.4, 18, 0.8]].map(at);
  f.limb(path, { shade: INK.s, soft: INK.S });
  for (const [a, b, n] of [[13, -5, 4], [15, 0, 5], [20, 4, 4], [17, 8, 4]]) for (let i = 0; i < n; i++) f.tint(x + to * (a + sway * 1.3 + i * 0.5), y - (b + i) * up, INK.S);
}

const CX = 38, FOOT = 64, LEG = 15, BODY = 27;
const leg = (f, x, hip, side, lift = 0) => {
  f.limb([[x + side * 3.2, hip, 3.9], [x + side * 4, hip + 6, 3], [x + side * 3.8, FOOT - 3 - lift, 2.4], [x + side * 5.4, FOOT - 2 - lift, 2.5]]);
  f.dot(x + side * 5 - 1, FOOT - 1 - lift, INK.l).dot(x + side * 5 + 1, FOOT - 1 - lift, INK.l);
};
const trunk = (f, x, neck, hip, lean = 0) => {
  f.limb([[x + lean, neck + 2, 4.8], [x + lean * 0.5, hip - 6, 4.4], [x, hip - 0.5, 5.6]]);
  for (const [i, j] of [[-3, 6], [-2, 7], [-1, 8], [0, 7], [-1, 11], [0, 12]]) f.dot(x + lean + i, neck + j, INK.S);
};
const ARMS = {
  down: [[5.5, 3, 2.3], [8.4, 8, 2.1], [8.6, 13.5, 2.5]],
  hip: [[5.5, 3, 2.3], [11.5, 7.5, 2.1], [7, 12, 2.4]],
  up: [[5.5, 3, 2.3], [12, 3.5, 2.1], [14.5, -3, 3.3]],
  high: [[5.5, 3, 2.3], [12.5, -1, 2.1], [16.5, -8, 3.3]],
  chin: [[5.5, 3, 2.3], [9, 8.5, 2.2], [5, 2.5, 2.6]],
  desk: [[5.5, 3, 2.3], [10.5, 8, 2.2], [9, 11, 2.3]],
};
function arm(f, x, neck, side, how, sway = 0) {
  const path = ARMS[how].map(([a, b, r], i) => [x + side * (a + (i === 2 ? sway : 0)), neck + b, r]);
  f.limb(path);
  if (how === 'up' || how === 'high') pads(f, Math.round(path[2][0] - 0.5), Math.round(path[2][1]));
}

/** Standing and looking at you. */
export function standing({ sway = 0, breath = 0, eyes, mouth, left = 'down', right = 'down', wave = 0, flip = false, tailed = true } = {}) {
  const f = new Figure(), x = CX, hip = FOOT - LEG, neck = FOOT - BODY + breath, to = flip ? -1 : 1;
  if (tailed) tail(f, x, hip, to, sway);
  leg(f, x, hip, -1); leg(f, x, hip, 1);
  trunk(f, x, neck, hip);
  arm(f, x, neck, -1, left, left === 'up' ? wave : 0); arm(f, x, neck, 1, right, right === 'up' ? wave : 0);
  fringes(f, x + to * 4, neck + 1, x + to * (4.5 + sway * 0.4), neck + 13);
  scarf(f, x, neck - 1);
  head(f, x, neck, { eyes, mouth });
  return f.done();
}

/** One moment of a walk to the right, or to the left with flip; p runs from 0 to 1. */
export function striding(p, { eyes, mouth, flip = false } = {}) {
  const f = new Figure(), to = flip ? -1 : 1, x = CX, a = p * Math.PI * 2, bob = Math.abs(Math.sin(a)) * 1.6, hip = FOOT - LEG + 1 - bob, neck = FOOT - BODY + 1 - bob;
  const step = (phase) => {
    const k = a + phase, fx = x + to * (Math.cos(k) * 7.5 + 0.5), up = Math.max(0, -Math.sin(k)) * 4.5, hx = x + to * 0.6;
    f.limb([[hx, hip, 3.9], [(hx + fx) / 2 + to * (1.4 + up * 0.5), hip + 6.5 - up * 0.3, 2.9], [fx - to * 0.6, FOOT - 3.4 - up, 2.4], [fx + to * 2, FOOT - 2.2 - up * 0.8, 2.4]]);
  };
  const swing = (phase) => { const k = a + phase, hx = Math.cos(k) * 6; f.limb([[x + to * 0.5, neck + 3.5, 2.4], [x + to * (hx * 0.4 - 1), neck + 9, 2.2], [x + to * (hx + 1.2), neck + 13 - Math.abs(hx) * 0.25, 2.6]]); };
  swing(0);
  tail(f, x - to * 1, hip, -to, Math.sin(a * 2) * 1.2);
  step(Math.PI);
  trunk(f, x, neck, hip, to);
  step(0);
  fringes(f, x - to * 4, neck + 1, x - to * (9 + Math.sin(a * 2) * 1.5), neck + 10 + Math.cos(a * 2));
  swing(Math.PI);
  scarf(f, x + to, neck - 1);
  head(f, x + to * 1.5, neck, { eyes, mouth, look: to * 2 });
  return f.done();
}

/** In the air, arms up. */
export function leaping({ flip = false } = {}) {
  const f = new Figure(), to = flip ? -1 : 1, x = CX, hip = FOOT - LEG - 2, neck = FOOT - BODY - 2;
  tail(f, x, hip, to, 2);
  f.limb([[x - 3, hip, 3.9], [x - 8, hip + 4, 3], [x - 9, hip + 9, 2.6], [x - 10, hip + 10, 2.5]]);
  f.limb([[x + 3, hip, 3.9], [x + 8, hip + 3, 3], [x + 9, hip + 8, 2.4], [x + 10.5, hip + 8, 3.3]]); pads(f, x + 10, hip + 8);
  trunk(f, x, neck, hip);
  arm(f, x, neck, -1, 'high'); arm(f, x, neck, 1, 'high');
  fringes(f, x - to * 4, neck + 1, x - to * 12, neck + 9);
  scarf(f, x, neck - 1);
  head(f, x, neck, { eyes: 'happy', mouth: 'laugh' });
  return f.done();
}

/** On the ground with the soles of both feet to you. */
export function seated({ sway = 0, breath = 0, eyes, mouth, flip = false, nod = 0 } = {}) {
  const f = new Figure(), to = flip ? -1 : 1, x = CX, hip = FOOT - 6, neck = FOOT - 18 + breath;
  tail(f, x + to * 2, FOOT - 5, to, sway, 0.72);
  f.limb([[x, neck + 2, 4.8], [x, hip - 4, 5], [x, hip - 0.4, 6.4]]);
  for (const side of [-1, 1]) { f.limb([[x + side * 4, hip + 1, 3.8], [x + side * 11, hip + 1.5, 3.4]]); f.limb([[x + side * 12.5, hip - 0.5, 4.2], [x + side * 12, hip + 2, 3.9]]); pads(f, Math.round(x + side * 12.5 - 0.5), hip + 1, true); }
  for (const side of [-1, 1]) f.limb([[x + side * 4.6, neck + 3, 2.3], [x + side * 3.8, neck + 9, 2.1], [x + side * 2.8, FOOT - 2.3, 2.5]]);
  scarf(f, x, neck - 1);
  head(f, x - to * nod, neck + (nod ? 1 : 0), { eyes, mouth });
  return f.done();
}

/** Sitting with its back to you. busy: typing, a moment between 0 and 1. */
export function away({ sway = 0, breath = 0, busy = null, flip = false } = {}) {
  const f = new Figure(), to = flip ? -1 : 1, x = CX, neck = FOOT - 18 + breath, hip = FOOT - 5;
  for (const side of [-1, 1]) f.limb(busy === null ? [[x + side * 5, neck + 3, 2.4], [x + side * 8, neck + 9, 2.2], [x + side * 8.5, FOOT - 2.5, 2.5]] : [[x + side * 5, neck + 3, 2.5], [x + side * 11, neck + 8 - (busy * side > 0 ? 1 : 0), 2.3], [x + side * 10.5, neck + 3 - (busy * side > 0 ? 1.5 : 0), 2.4]]);
  f.limb([[x, neck + 2, 5.2], [x, hip - 6, 5.6], [x, hip - 2.4, 7.4]]);
  for (let j = 7; j < 13; j++) f.dot(x - 1, neck + j, INK.S);
  tail(f, x + to, FOOT - 5, to, sway, 0.72);
  scarf(f, x, neck - 1);
  head(f, x, neck, { back: true });
  return f.done();
}

/** Lying on its stomach, the head on its arms. */
export function lying({ breath = 0, eyes = 'shut', mouth = 'calm', sway = 0 } = {}) {
  const f = new Figure(), x = CX - 12, y = FOOT;
  f.limb([[x + 24, y - 6, 4], [x + 34, y - 9, 5.4], [x + 42 + sway * 0.5, y - 15, 5], [x + 41 + sway, y - 21, 2.4], [x + 42.5 + sway, y - 24, 0.8]], { shade: INK.s, soft: INK.S });
  f.limb([[x + 28, y - 5, 4.6], [x + 36, y - 3.2, 3], [x + 40, y - 2.8, 2.7]]);
  f.limb([[x + 6, y - 7.5 - breath * 0.5, 6.5], [x + 16, y - 7.5 - breath, 6.6], [x + 26, y - 7.5, 7.2]], { soft: INK.S });
  f.limb([[x + 6, y - 2.8, 2.4], [x - 4, y - 2.6, 2.4], [x - 12, y - 2.6, 2.6]]);
  fringes(f, x + 9, y - 5, x + 12, y - 4.5);
  scarf(f, x + 1, y - 6);
  head(f, x - 1, y - 2 - (breath ? 1 : 0), { eyes, mouth });
  return f.done();
}

export const AT = { x: CX, y: FOOT }; // in every picture of it: the middle, and the ground
