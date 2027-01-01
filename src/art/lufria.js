// Lufria, half human and half cat-fox, in every pose: made from Enricko's own
// drawings by tools/lufria.py, in the same way as the small ones that fall.
import { Canvas, hex } from './canvas.js';
import DATA from './lufria.json' with { type: 'json' };

const INK = Object.fromEntries(Object.entries(DATA.colors).map(([letter, color]) => [letter, hex(color)]));
const OTHER = new Map([[INK.E, INK.e], [INK.e, INK.E]]);
const drawn = new Map();

export const POSES = Object.keys(DATA.poses);

/**
 * A pose as { art, x, y }: a canvas, and where its top left is, seen from the feet.
 * flip: the other way round, but the amber eye stays on the left.
 * sink: everything above this row, seen from the feet, one pixel lower, to breathe.
 */
export function pose(name, { flip = false, sink = 0 } = {}) {
  const key = `${name}|${flip}|${sink}`;
  if (drawn.has(key)) return drawn.get(key);
  const { x, y, rows } = DATA.poses[name], w = rows[0].length, art = new Canvas(w, rows.length);
  const put = (j, by) => { for (let i = 0; i < w; i++) { const ink = INK[rows[j][i]]; if (ink) art.dot(flip ? w - 1 - i : i, j + by, flip ? OTHER.get(ink) ?? ink : ink); } };
  const cut = sink ? sink - y : 0;
  for (let j = cut; j < rows.length; j++) put(j, 0);
  if (cut) { art.rect(0, cut, w, 1, 0); for (let j = 0; j < cut; j++) put(j, 1); }
  const made = { art, x: flip ? 1 - x - w : x, y };
  drawn.set(key, made);
  return made;
}
