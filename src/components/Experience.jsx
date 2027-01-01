import { useEffect, useRef, useState } from 'react';
import { JOBS } from '../data/profile.js';
import { sea } from '../art/scenes/sea.js';
import { pixel } from '../lib/pixel.js';
import Scene from './Scene.jsx';
import './Experience.css';

/** Where the islands go: beside each job on a wide screen, above it on a narrow one. */
function chart(section) {
  const S = pixel(), box = section.getBoundingClientRect(), w = box.width / S, wide = matchMedia('(min-width: 900px)').matches;
  const wrap = section.querySelector('.wrap').getBoundingClientRect();
  return {
    lane: Math.round(w / 2),
    from: wide ? -30 : Math.round((section.querySelector('.job').getBoundingClientRect().top - box.top) / S),
    stops: [...section.querySelectorAll('.job')].map((el, i) => {
      const r = el.getBoundingClientRect(), side = i % 2 ? -1 : 1, top = (r.top - box.top) / S;
      return wide
        ? { kind: JOBS[i].island, side, wide, r: 50, y: Math.round(top + r.height / S / 2), x: Math.round(w / 2 + side * (wrap.width / S) * 0.27) }
        : { kind: JOBS[i].island, side, wide, r: 33, y: Math.round(top + 42), x: Math.round(w / 2 + side * w * 0.17) };
    }),
  };
}

export default function Experience() {
  const section = useRef(null), input = useRef({ to: 0 });
  const [options, setOptions] = useState(null);

  useEffect(() => {
    const el = section.current, key = (o) => JSON.stringify(o);
    const lay = () => { const next = chart(el); setOptions((was) => (key(was) === key(next) ? was : next)); };
    const sail = () => { input.current.to = (innerHeight * 0.5 - el.getBoundingClientRect().top) / pixel(); el.querySelector('.scene')?.poke?.(); };
    const sized = new ResizeObserver(() => { lay(); sail(); });
    sized.observe(el);
    addEventListener('scroll', sail, { passive: true });
    return () => { sized.disconnect(); removeEventListener('scroll', sail); };
  }, []);

  return (
    <section id="experience" className="experience" ref={section}>
      {options && <Scene make={sea} options={options} input={input} />}
      <div className="wrap">
        <div className="experience-head on-scene">
          <h2>Where I've been shipping</h2>
          <p className="big">Vessel tracking, field apps and sales reports. The latest port comes first.</p>
        </div>
        <ol className="jobs">
          {JOBS.map((job) => (
            <li key={`${job.company}${job.from}`} className="job">
              <article className="panel">
                <h3>{job.title}</h3>
                <p className="job-at"><strong>{job.company}</strong>, {job.location}</p>
                <p className="job-when">{job.from} to {job.to}{job.freelance && ', freelance'}</p>
                <p>{job.summary}</p>
                <ul className="ticks">{job.highlights.map((h) => <li key={h}>{h}</li>)}</ul>
                <ul className="tags" aria-label="Used here">{job.tags.map((tag) => <li key={tag}>{tag}</li>)}</ul>
              </article>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
