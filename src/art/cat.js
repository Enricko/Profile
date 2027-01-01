// Lufria in every scene: what to do at which moment, and the walk on the roof.
import { pose } from './lufria.js';
import { BLINK, FACE, PORTRAIT } from './sprites.js';

const shut = (t) => t % 4.3 > 4.1;
const breath = (t) => t % 3.4 < 1.7;

/** With the feet at (x, y), x the middle. */
function place(c, x, y, name, how) { const p = pose(name, how); c.paste(p.art, Math.round(x) + p.x, Math.round(y) + p.y); }

/** Standing still, but for the tail and the eyes. */
const idle = (t) => (shut(t) ? 'shut' : ['stand', 'stand1', 'stand', 'stand2'].at(Math.floor(t * 1.6) % 4));
const waving = (t, talks) => `${talks && t % 0.8 < 0.4 ? 'hi' : 'wave'}${Math.floor(t * 5) % 2 ? 1 : 2}`;

/** What it does by itself now and then. Its mouth stays shut: it opens only for an answer (hi, laugh, gasp). */
export const MOODS = ['wave', 'proud', 'shy', 'heart', 'cross'];
export function standingBy(c, x, y, t, { flip = false, mood = null } = {}) {
  const now = mood ?? (t % 6.5 > 4.2 ? MOODS[(Math.floor(t / 6.5) * 3) % MOODS.length] : null);
  if (!now) place(c, x, y, idle(t), { flip });
  else if (now === 'wave' || now === 'hi') place(c, x, y, waving(t, now === 'hi'), { flip });
  else place(c, x, y, now, { flip, sink: now === 'laugh' ? (Math.floor(t * 6) % 2 ? -24 : 0) : breath(t) ? -22 : 0 }); // laughing shakes
}

/** Sitting with its tail in its arms, or with its back to you, busy at a desk or not. */
export function sitting(c, x, y, t, { back = false, busy = false, flip = false } = {}) {
  if (!back) place(c, x, y, shut(t) || t % 13 > 11 ? 'hugshut' : 'hug', { flip, sink: breath(t) ? -24 : 0 });
  else place(c, x, y, busy && t % 5 < 4 ? (Math.floor(t * 7) % 2 ? 'type1' : 'type2') : 'back', { flip, sink: !busy && breath(t) ? -18 : 0 });
}

export function sleeping(c, x, y, t) { place(c, x, y, 'doze', { sink: breath(t) ? -22 : 0 }); }

/** The logo: its head over an edge, 30 x 27. Everything around it stays clear. */
export const head = (w, h) => ({ paint(c, t) { const p = pose(shut(t) ? 'shut' : 'stand'); c.clear().paste(p.art.cut(-p.x - 15, 0, 30, 27), Math.round((w - 30) / 2), h - 27); } });

/** The large portrait, 96 x 96. */
export function portrait(c, x, y, t) {
  const colors = { ...FACE, '.': undefined };
  c.sprite(x, y, PORTRAIT, colors);
  if (shut(t)) for (const [row, at, px] of BLINK) c.sprite(x + at, y + row, [px], colors);
}

/**
 * The walking cat of one scene. `to` is where it should go (null: wherever it
 * likes). Call step() once a frame; box is where it is, for the page's button.
 * hop() makes it jump, and then answer in one of the poses.
 */
export function walker(from, { min, max, speed = 36 }) {
  let x = from, goal = from, flip = false, last = null, rest = 2, hop = -9, answer = 'hi', gone = 0;
  const me = { box: [0, 0, 28, 50], moving: false, hop: (t, how = 'hi') => { hop = t; answer = how; } };
  const inside = (v) => Math.max(min, Math.min(max, v));
  me.step = (c, t, y, to) => {
    const dt = last === null ? 0 : Math.min(0.25, t - last), since = t - hop;
    last = t;
    if (to !== null && to !== undefined) { goal = inside(to); rest = 7; }
    else if (!me.moving && (rest -= dt) < 0) { goal = inside(min + ((Math.sin(t * 12.9) + 1) / 2) * (max - min)); rest = 8 + ((t * 7) % 6); }
    const far = goal - x, up = since > 0 && since < 0.6 ? Math.sin((since / 0.6) * Math.PI) * 13 : 0;
    me.moving = Math.abs(far) > (me.moving ? 1.5 : 14) && !(since > 0 && since < 2.6); // stops to answer
    if (me.moving) { const step = Math.min(Math.abs(far), speed * dt); flip = far < 0; x += Math.sign(far) * step; gone += step; }
    if (up) place(c, x, y - up, 'leap', { flip });
    else if (me.moving) place(c, x, y, `walk${Math.floor(gone / 3.5) % 8}`, { flip }); // eight pictures, 28 pixels: two steps
    else standingBy(c, x, y, t, { flip, mood: since > 0 && since < 2.6 ? answer : null });
    me.box = [x - 14, y - 50 - up, 28, 50];
  };
  return me;
}
