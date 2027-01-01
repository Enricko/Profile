// What a visitor can set: the weather, whether the pictures move, and plain
// letters instead of pixel ones. One small store, shared by page and pictures.
import { useSyncExternalStore } from 'react';

export const WEATHERS = ['clear', 'petals', 'rain', 'paws', 'lanterns', 'mascots'];
export const WEATHER_NAMES = { clear: 'Clear', petals: 'Petals', rain: 'Rain', paws: 'Paws', lanterns: 'Sky lanterns', mascots: 'Mascots' };

const KEY = 'lufria:settings:v1';
const START = { weather: 'clear', paused: false, plain: false };
let now = START;
const listeners = new Set();

const saved = () => {
  try { return JSON.parse(globalThis.localStorage?.getItem(KEY) ?? '{}') ?? {}; } catch { return {}; }
};

export const settings = () => now;

export function change(part) {
  now = { ...now, ...part };
  globalThis.document?.documentElement.classList.toggle('plain', now.plain);
  try { globalThis.localStorage?.setItem(KEY, JSON.stringify({ paused: now.paused, plain: now.plain })); } catch { /* the choice still holds for this visit */ }
  for (const tell of listeners) tell();
}

/** Once the page runs: what was chosen last time, and some weather. */
export function wake() {
  const { paused = false, plain = false } = saved();
  change({ paused: paused === true, plain: plain === true, weather: WEATHERS[Math.floor(Math.random() * WEATHERS.length)] });
}

export const nextWeather = () => change({ weather: WEATHERS[(WEATHERS.indexOf(now.weather) + 1) % WEATHERS.length] });

const subscribe = (tell) => { listeners.add(tell); return () => listeners.delete(tell); };
export const useSettings = () => useSyncExternalStore(subscribe, settings, () => START);
export const onSettings = subscribe;
