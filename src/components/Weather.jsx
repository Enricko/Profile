import { useEffect, useRef } from 'react';
import { Canvas } from '../art/canvas.js';
import { weather } from '../art/weather.js';
import { pixel } from '../lib/pixel.js';
import { settings, useSettings } from '../lib/settings.js';
import { join, poke } from '../lib/ticker.js';
import './Weather.css';

const MORE = 60; // drawn pixels above and below the screen, for scrolling between two frames
const BOXED = '.panel, .rack, .postcard, .notes, .frame, .btn, .filters, .sr-only, dialog'; // has a ground of its own, above the weather

/** Where every line of bare words is, [x, y, w, h] from the top left of the page. */
function bareWords(root) {
  const at = root.getBoundingClientRect(), range = document.createRange(), all = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), found = [];
  while (all.nextNode()) {
    const text = all.currentNode, el = text.parentElement;
    if (!text.data.trim() || !el.closest('.wrap, .home-note') || el.closest(BOXED)) continue;
    range.selectNodeContents(text);
    const r = range.getBoundingClientRect();
    if (r.width) found.push([r.left - at.left, r.top - at.top, r.width, r.height]);
  }
  return found;
}

/**
 * What falls, over the whole page: one canvas as big as the screen, between the
 * pictures and the words. It lies on the page, so it scrolls with it, and moves
 * to where the visitor is with every frame.
 */
export default function Weather() {
  const box = useRef(null), el = useRef(null), again = useRef(null);
  const { weather: falling, plain } = useSettings();

  useEffect(() => {
    const root = box.current.parentElement, canvas = el.current, g = canvas.getContext('2d');
    let S = 3, art = null, image = null, words = [], places = [], empty = true;

    const paint = (t, still) => {
      const kind = settings().weather;
      if (!art) return;
      if (kind === 'clear' || (still && matchMedia('(prefers-reduced-motion: reduce)').matches)) {
        if (!empty) g.clearRect(0, 0, art.w, art.h);
        empty = true;
        return;
      }
      const top = Math.round(scrollY / S / 4) * 4 - MORE; // in steps of the dither pattern, so that light stays calm
      weather(art.clear(), t, kind, {
        top,
        place: (y) => places.find(([from, to]) => y + top >= from && y + top < to)?.[2],
        words: words.map(([x, y, w, h]) => [x, y - top, w, h]).filter(([, y, , h]) => y + h > -80 && y < art.h + 80),
      });
      g.putImageData(image, 0, 0);
      canvas.style.transform = `translateY(${top * S}px)`;
      empty = false;
    };
    const size = () => {
      const was = S;
      S = pixel();
      const w = Math.ceil(root.clientWidth / S), h = Math.ceil(innerHeight / S) + 2 * MORE;
      words = bareWords(root).map((r) => r.map((v) => v / S));
      const start = root.getBoundingClientRect().top;
      places = [...root.querySelectorAll('[data-place]')].map((e) => { const r = e.getBoundingClientRect(); return [(r.top - start) / S, (r.bottom - start) / S, e.dataset.place]; });
      if (!art || art.w !== w || art.h < h || S !== was) { // a phone's address bar comes and goes: that is no reason to start over
        canvas.width = w; canvas.height = h;
        canvas.style.width = `${w * S}px`; canvas.style.height = `${h * S}px`;
        art = new Canvas(w, h);
        image = new ImageData(new Uint8ClampedArray(art.px.buffer), w, h);
        empty = true;
      }
      poke(paint);
    };
    size();
    again.current = size;
    const leave = join(paint), follow = () => poke(paint), sized = new ResizeObserver(size);
    sized.observe(root);
    document.fonts?.ready.then(size);
    addEventListener('resize', size);
    addEventListener('scroll', follow, { passive: true });
    return () => { leave(); sized.disconnect(); removeEventListener('resize', size); removeEventListener('scroll', follow); };
  }, []);

  useEffect(() => { again.current?.(); }, [falling, plain]);

  return <div ref={box} className="weather" aria-hidden="true"><canvas ref={el} /></div>;
}
