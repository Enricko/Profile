// One clock for every picture on the page: twelve frames a second, only for
// pictures on screen, and standing still when the visitor wants that.
import { onSettings, settings } from './settings.js';

const FRAME = 1000 / 12;
const REST = 2.6; // the moment shown when nothing moves
const painters = new Set();
let running = false, last = 0, time = 0, before = 0;

const calm = () => settings().paused || matchMedia('(prefers-reduced-motion: reduce)').matches;

function frame(now) {
  if (!painters.size || calm()) { running = false; return; }
  requestAnimationFrame(frame);
  if (now - last < FRAME - 2) return;
  last = now;
  time += Math.max(0, Math.min(0.25, (now - before) / 1000)); // the first frame can be dated before the start
  before = now;
  for (const paint of painters) paint(time, false);
}

function start() {
  if (running || !painters.size) return;
  if (calm()) { for (const paint of painters) paint(time || REST, true); return; }
  running = true;
  before = performance.now();
  requestAnimationFrame(frame);
}

/** Paint now, for when something other than time has changed. */
export const poke = (paint) => { if (!running && painters.has(paint)) paint(time || REST, true); };

/** The same for every picture on screen. */
export const pokeAll = () => { if (!running) for (const paint of painters) paint(time || REST, true); };

export function join(paint) {
  painters.add(paint);
  if (running) paint(time, false); else start();
  return () => painters.delete(paint);
}

if (typeof window !== 'undefined') {
  onSettings(start);
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', start);
}
