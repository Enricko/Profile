// Lufria in every scene: what to do at which moment, and the walk on the roof.
import { AT, away, leaping, lying, seated, standing, striding } from './lufria.js';
import { BLINK, FACE, PORTRAIT } from './sprites.js';

const shut = (t) => t % 4.3 > 4.1;
const open = (t) => (shut(t) ? 'shut' : 'open');
const sway = (t) => Math.round(Math.sin(t * 1.5) * 2);
const breath = (t) => (t % 3.4 < 1.7 ? 0 : 1);

// every picture is drawn once and kept
const drawn = new Map([standing, striding, leaping, seated, away, lying].map((draw) => [draw, new Map()]));
function still(draw, ...how) {
  const kept = drawn.get(draw), key = JSON.stringify(how);
  if (!kept.has(key)) kept.set(key, draw(...how));
  return kept.get(key);
}
/** With the feet at (x, y), x the middle. */
const place = (c, x, y, ...what) => c.paste(still(...what), Math.round(x) - AT.x, Math.round(y) - AT.y);

/** What the hands and the face do while standing around: most of the time, nothing. */
const MOODS = [
  { left: 'up', eyes: 'happy', mouth: 'laugh' }, { left: 'hip', right: 'hip' }, { left: 'chin', right: 'chin', eyes: 'happy' },
  { right: 'up' }, { left: 'hip', eyes: 'happy' }, { eyes: 'wide', mouth: 'oh', left: 'chin' },
];
export function standingBy(c, x, y, t, { flip = false, mood = null } = {}) {
  const turn = Math.floor(t / 6.5), now = mood ?? (t % 6.5 > 4.2 ? MOODS[(turn * 5) % MOODS.length] : {}), waves = now.left === 'up' || now.right === 'up';
  place(c, x, y, standing, { sway: sway(t), breath: breath(t), flip, eyes: open(t), ...now, ...(waves && { wave: Math.floor(t * 5) % 2 ? 2 : -1 }) });
}

/** Sitting: with both feet to you, or with its back to you, busy at a desk or not. */
export function sitting(c, x, y, t, { back = false, busy = false, flip = false } = {}) {
  if (back) place(c, x, y, away, { sway: sway(t), breath: breath(t), flip, ...(busy && { busy: t % 5 > 4 ? 0 : Math.floor(t * 7) % 2 ? 1 : -1 }) });
  else place(c, x, y, seated, { sway: sway(t), breath: breath(t), flip, eyes: t % 11 > 9 ? 'happy' : open(t) });
}

export function sleeping(c, x, y, t) { c.paste(still(lying, { breath: breath(t), sway: Math.round(Math.sin(t * 0.6)) }), Math.round(x) - AT.x - 5, Math.round(y) - AT.y); }

/** The logo: its head over an edge, 30 x 27. Everything around it stays clear. */
export const head = (w, h) => ({ paint(c, t) { c.clear().paste(still(standing, { eyes: open(t), tailed: false }).cut(AT.x - 15, AT.y - 50, 30, 27), Math.round((w - 30) / 2), h - 27); } });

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
export function walker(from, { min, max, speed = 40 }) {
  let x = from, goal = from, flip = false, last = null, rest = 2, hop = -9, gone = 0;
  const me = { box: [0, 0, 28, 50], moving: false, hop: (t) => { hop = t; } };
  const inside = (v) => Math.max(min, Math.min(max, v));
  me.step = (c, t, y, to) => {
    const dt = last === null ? 0 : Math.min(0.25, t - last), since = t - hop;
    last = t;
    if (to !== null && to !== undefined) { goal = inside(to); rest = 7; }
    else if (!me.moving && (rest -= dt) < 0) { goal = inside(min + ((Math.sin(t * 12.9) + 1) / 2) * (max - min)); rest = 8 + ((t * 7) % 6); }
    const far = goal - x, up = since > 0 && since < 0.6 ? Math.sin((since / 0.6) * Math.PI) * 13 : 0;
    me.moving = Math.abs(far) > (me.moving ? 1.5 : 14) && !(since > 0 && since < 2.6); // stops to answer
    if (me.moving) { const step = Math.min(Math.abs(far), speed * dt); flip = far < 0; x += Math.sign(far) * step; gone += step; }
    if (up) place(c, x, y - up, leaping, { flip });
    else if (me.moving) place(c, x, y, striding, Math.round((gone / 30) * 10) % 10 / 10, { flip, eyes: open(t) }); // ten pictures, 30 pixels: two steps
    else standingBy(c, x, y, t, { flip, mood: since > 0 && since < 2.6 ? MOODS[0] : null });
    me.box = [x - 14, y - 50 - up, 28, 50];
  };
  return me;
}
