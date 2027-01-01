import { outline } from '../art/icons.js';

/** One icon; `size` is how many screen pixels each of its pixels takes. */
export default function Icon({ name, size = 2 }) {
  const { w, h, d } = outline(name);
  return <svg className="icon" viewBox={`0 0 ${w} ${h}`} width={w * size} height={h * size} shapeRendering="crispEdges" aria-hidden="true" focusable="false"><path d={d} fill="currentColor" /></svg>;
}
