// The small sky in the menu bar, looking north: the sun and the moon come up
// on the right and go down on the left.
import { mix } from '../canvas.js';
import { daylight } from '../daylight.js';

export function skyClock(w, h) {
  return {
    paint(c, t, { hour = 17.75 } = {}) {
      const light = daylight(hour), { sky, dark, sun, moon } = light;
      for (let y = 0; y < h; y++) c.rect(0, y, w, 1, sky[Math.min(sky.length - 1, Math.floor((y / h) * sky.length))]);
      if (dark > 0.1) for (let k = 0; k < w / 5; k++) c.glaze((k * 29) % w, (k * 7) % (h - 5), '#fff4d6', dark * (Math.sin(t * 1.5 + k * 2) > -0.4 ? 0.9 : 0.4));
      const place = ({ x, up }, from, to) => [w * (0.08 + 0.84 * ((x - to) / (from - to))), h - 1 - up * (h - 6)];
      if (sun) { const [x, y] = place(sun, 0.96, 0.33); c.glow(x, y, 9, '#fff3b8', 0.45, 4).disc(x, y, 3.5, mix('#fff6c8', '#ffc98a', 1 - sun.up)); }
      if (moon) { const [x, y] = place(moon, 0.95, 0.6); c.disc(x, y, 3, '#fdf3cf').dot(x, y - 1, '#e2cf9f').dot(x - 2, y + 1, '#e2cf9f'); }
      for (let x = 0; x < w; x++) { const hill = Math.round(Math.max(1.5, 6 * Math.exp(-Math.abs(x - w * 0.5) / 7)) + Math.sin(x * 0.4) * 0.6); c.rect(x, h - hill, 1, hill, light.low[0]); }
    },
  };
}
