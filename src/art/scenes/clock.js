// The small sky in the menu bar: the sun goes down on the left, the moon
// crosses, and the sun comes up on the right.
import { mix } from '../canvas.js';

const TIMES = [[17.5, '#a94b76', '#ffb870'], [19, '#2b1b55', '#a94b76'], [21, '#101a47', '#264284'], [26, '#0a0f2e', '#1f2c6d'], [28, '#18285c', '#7a72a8'], [29.25, '#4a66a4', '#ffc58c'], [30.5, '#7cb4e0', '#ffe3a3'], [32, '#8fd0ec', '#d6f0e4']];

export function skyClock(w, h) {
  return {
    paint(c, t, { hour = 17.75 } = {}) {
      let i = 1;
      while (i < TIMES.length - 1 && TIMES[i][0] < hour) i++;
      const [h0, a0, b0] = TIMES[i - 1], [h1, a1, b1] = TIMES[i], u = Math.max(0, Math.min(1, (hour - h0) / (h1 - h0))), top = mix(a0, a1, u), low = mix(b0, b1, u);
      for (let y = 0; y < h; y++) c.rect(0, y, w, 1, mix(top, low, Math.round((y / (h - 1)) * 5) / 5));
      const dark = Math.max(0, Math.min(1, (hour - 18.2) / 1.6, (29.3 - hour) / 1.3));
      if (dark > 0) for (let k = 0; k < w / 5; k++) c.glaze((k * 29) % w, (k * 7) % (h - 5), '#fff4d6', dark * (Math.sin(t * 1.5 + k * 2) > -0.4 ? 0.9 : 0.4));
      const arc = (from, to, x0, x1) => { const q = (hour - from) / (to - from); return q > -0.1 && q < 1.1 ? [x0 + (x1 - x0) * q, h - 2 - Math.sin(Math.max(0, Math.min(1, q)) * Math.PI) * (h - 7)] : null; };
      const moon = arc(18.6, 29, w * 0.08, w * 0.92);
      if (moon) c.disc(moon[0], moon[1], 3, '#fdf3cf').dot(moon[0], moon[1] - 1, '#e2cf9f').dot(moon[0] - 2, moon[1] + 1, '#e2cf9f');
      if (hour < 19) c.disc(w * 0.14, h - 5 + (hour - 17.5) * 5, 4, '#fff0b0');
      if (hour > 29) c.disc(w * 0.84, h - 2 - Math.min(8, (hour - 29.2) * 5), 4, '#fff6c8');
      for (let x = 0; x < w; x++) { const hill = Math.round(Math.max(1.5, 6 * Math.exp(-Math.abs(x - w * 0.45) / 7)) + Math.sin(x * 0.4) * 0.6); c.rect(x, h - hill, 1, hill, hour > 29.6 ? '#3f7068' : '#1d1438'); }
    },
  };
}
