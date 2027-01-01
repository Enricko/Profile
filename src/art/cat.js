// The cat-fox in every pose, and the one that walks where the visitor points.
import { BLINK, CAT, FACE, PORTRAIT, POSES } from './sprites.js';

const tail = (t) => { const beat = (t * 1.25) % 4; return POSES.TAILS[beat < 1.7 ? 0 : beat < 2.1 ? 1 : beat < 3.4 ? 2 : 1]; };
const shut = (t) => t % 4.3 > 4.1;

/** Sitting with its feet at (x, y), x its middle. */
export function sitting(c, x, y, t, { back = false, flip = false } = {}) {
  x = Math.round(x) - 14; y = Math.round(y);
  c.sprite(flip ? x - 13 : x + 23, y - 20, tail(t), CAT, { flip });
  c.sprite(x, y - 34, back ? POSES.BACK : shut(t) ? POSES.SHUT : POSES.SIT, CAT);
}

export function walking(c, x, y, t, flip = false) {
  c.sprite(Math.round(x) - 27, Math.round(y) - 39, POSES.WALK[Math.floor(t * 7) % 4], CAT, { flip });
}

export function sleeping(c, x, y, t) {
  const rows = t % 3.4 < 1.9 ? POSES.SLEEP : POSES.SLEEP_IN;
  c.sprite(Math.round(x) - 21, Math.round(y) - rows.length, rows, CAT);
}

/** The logo: its head over an edge, 28 x 26. Everything around it stays clear. */
export const head = (w, h) => ({ paint(c, t) { c.clear().sprite(Math.round((w - 28) / 2), h - 26, (shut(t) ? POSES.SHUT : POSES.SIT).slice(0, 26), CAT); } });

/** The large portrait, 96 x 96. */
export function portrait(c, x, y, t) {
  const colors = { ...FACE, '.': undefined };
  c.sprite(x, y, PORTRAIT, colors);
  if (shut(t)) for (const [row, at, px] of BLINK) c.sprite(x + at, y + row, [px], colors);
}

/**
 * The walking cat of one scene. `to` is where it should go (null: wherever it
 * likes). Call step() once a frame; box is where it is, for the page's button.
 */
export function walker(from, { min, max, speed = 46 }) {
  let x = from, goal = from, flip = false, last = null, rest = 2, hop = -9;
  const me = { box: [0, 0, 28, 34], moving: false, hop: (t) => { hop = t; } };
  const inside = (v) => Math.max(min, Math.min(max, v));
  me.step = (c, t, y, to) => {
    const dt = last === null ? 0 : Math.min(0.25, t - last);
    last = t;
    if (to !== null && to !== undefined) { goal = inside(to); rest = 4; }
    else if (!me.moving && (rest -= dt) < 0) { goal = inside(min + ((Math.sin(t * 12.9) + 1) / 2) * (max - min)); rest = 5 + ((t * 7) % 5); }
    const far = goal - x;
    me.moving = Math.abs(far) > (me.moving ? 1.5 : 14);
    if (me.moving) { flip = far < 0; x += Math.sign(far) * Math.min(Math.abs(far), speed * dt); }
    const j = (t - hop) / 0.5, up = j > 0 && j < 1 ? Math.sin(j * Math.PI) * 12 : 0;
    if (me.moving) walking(c, x, y - up, t, flip); else sitting(c, x, y - up, t, { flip });
    me.box = me.moving ? [x - 27, y - 39 - up, 54, 39] : [x - 14, y - 34 - up, 28, 34];
  };
  return me;
}
