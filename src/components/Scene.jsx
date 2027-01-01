import { useEffect, useRef } from 'react';
import { Canvas } from '../art/canvas.js';
import { aside, weather } from '../art/weather.js';
import { pixel } from '../lib/pixel.js';
import { settings, useSettings } from '../lib/settings.js';
import { join, poke } from '../lib/ticker.js';
import { now } from '../lib/useHours.js';

/**
 * A moving pixel picture that fills its box.
 *
 * make:    (width, height, options) => { paint(canvas, seconds, input) }, from src/art
 * options: what make needs to know; a new object draws the picture anew
 * input:   a ref whose current value goes to paint() every frame, with the hour of the page
 * open:    an open sky, so the weather shows, except over [data-words] in the same section
 * after:   called with the picture and the seconds after every frame
 * onMake:  called with the picture and its canvas when it is drawn anew
 */
export default function Scene({ make, options, input, open = false, after, className = '', onMake }) {
  const box = useRef(null), el = useRef(null), later = useRef({});
  const { weather: falling } = useSettings();
  useEffect(() => { later.current = { after, onMake }; });

  useEffect(() => {
    const host = box.current, canvas = el.current, g = canvas.getContext('2d');
    let scene = null, art = null, image = null, leave = null, seen = false, words = [];

    const paint = (t, still) => {
      if (!scene) return;
      scene.paint(art, t, { hour: now.hour, ...input?.current, still });
      if (open && !(still && matchMedia('(prefers-reduced-motion: reduce)').matches)) aside(art, words, () => weather(art, t, settings().weather));
      g.putImageData(image, 0, 0);
      later.current.after?.(scene, t);
    };
    const size = () => {
      const S = pixel(host), w = Math.ceil(host.clientWidth / S), h = Math.ceil(host.clientHeight / S);
      if (open) { // where there are words to read, in drawn pixels from the top left
        const at = host.getBoundingClientRect(), down = h - host.clientHeight / S;
        words = [...host.closest('section').querySelectorAll('[data-words]')].map((el) => {
          const all = [...el.children].map((child) => child.getBoundingClientRect()), x = Math.min(...all.map((r) => r.left)), y = Math.min(...all.map((r) => r.top));
          return [(x - at.left) / S, (y - at.top) / S + down, (Math.max(...all.map((r) => r.right)) - x) / S, (Math.max(...all.map((r) => r.bottom)) - y) / S];
        });
      }
      if (!w || !h || (art && art.w === w && art.h === h)) return;
      canvas.width = w; canvas.height = h;
      canvas.style.width = `${w * S}px`; canvas.style.height = `${h * S}px`;
      art = new Canvas(w, h);
      image = new ImageData(new Uint8ClampedArray(art.px.buffer), w, h);
      scene = make(w, h, options);
      later.current.onMake?.(scene, art);
      poke(paint);
    };
    size();
    host.poke = () => poke(paint);

    const sized = new ResizeObserver(size);
    sized.observe(host);
    const visible = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting === seen) return;
      seen = entry.isIntersecting;
      if (seen) leave = join(paint); else { leave?.(); leave = null; }
    }, { rootMargin: '120px' });
    visible.observe(host);
    return () => { sized.disconnect(); visible.disconnect(); leave?.(); };
  }, [make, options, input, open]);

  useEffect(() => { box.current.poke?.(); }, [falling]);

  return <div ref={box} className={`scene ${className}`} aria-hidden="true"><canvas ref={el} /></div>;
}
