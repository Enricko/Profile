import { useEffect, useMemo, useRef, useState } from 'react';
import { LEAD, LINKS } from '../data/profile.js';
import { home } from '../art/scenes/home.js';
import { weeksOf } from '../art/weeks.js';
import { useYogyaTime } from '../lib/useHours.js';
import { useContributions } from '../lib/useContributions.js';
import { pixel } from '../lib/pixel.js';
import Cvs from './Cvs.jsx';
import Icon from './Icon.jsx';
import Scene from './Scene.jsx';
import Visits from './Visits.jsx';
import './Home.css';

const LINES = [ // what Lufria says, and how
  ["Hi, I'm Lufria.", 'hi'],
  ['The smoke up there is Merapi. It does that.', 'gasp'],
  ['The white tower is Tugu Jogja, right in the middle of town.', 'proud'],
  ['Every building is one week on GitHub. The tall ones were busy weeks.', 'laugh'],
  ['Scroll down and the hours go by.', 'heart'],
];

export default function Home() {
  const { days } = useContributions(), time = useYogyaTime();
  const options = useMemo(() => ({ weeks: weeksOf(days) }), [days]);
  const input = useRef({ x: null }), cat = useRef(null), now = useRef(0), idle = useRef(0), scene = useRef(null);
  const [line, setLine] = useState(-1);

  useEffect(() => () => clearTimeout(idle.current), []);

  const point = (e) => {
    if (e.target.closest('a, button')) return;
    const box = e.currentTarget.getBoundingClientRect();
    input.current.x = (e.clientX - box.left) / pixel();
    clearTimeout(idle.current);
    idle.current = setTimeout(() => { input.current.x = null; }, 5000);
  };
  const speak = () => {
    const next = (line + 1) % LINES.length;
    scene.current?.cat.hop(now.current, LINES[next][1]);
    setLine(next);
  };
  const follow = (made, t) => {
    const el = cat.current, S = pixel();
    scene.current = made;
    now.current = t;
    if (!el) return;
    const [x, y, w, h] = made.cat.box, left = Math.round(x * S);
    el.style.transform = `translate(${left}px, ${Math.round(y * S)}px)`;
    el.style.width = `${w * S}px`; el.style.height = `${h * S}px`;
    // the bubble opens to the side with more room, or in the middle when it fits on neither
    const right = left > innerWidth / 2, wide = Math.min(320, innerWidth * 0.72);
    el.dataset.bubble = (right ? left + w * S : innerWidth - left) < wide ? 'middle' : right ? 'right' : 'left';
  };

  return (
    <section id="home" className="home" onPointerMove={(e) => { if (e.pointerType === 'mouse') point(e); }} onPointerDown={point}>
      <div className="home-stage">
        <Scene make={home} options={options} input={input} after={follow} />
        <div ref={cat} className="cat-spot">
          <button type="button" className="cat" onClick={speak} aria-label="Talk to Lufria" />
          <p className="bubble" role="status" hidden={line < 0}>{LINES[line]?.[0]}</p>
        </div>
      </div>

      <div className="wrap home-words on-scene" data-words>
        <h1>Enricko Putra <span>Hartono</span></h1>
        <p className="home-role">Software engineer in Yogyakarta, also known as Lufria.</p>
        <p className="home-lead">{LEAD}</p>
        <p className="home-actions">
          <a className="btn" href="#projects">See my projects</a>
          <Cvs />
          <a className="btn is-quiet" href="#contact"><Icon name="mail" /> Write to me</a>
        </p>
        <ul className="home-facts">
          <li>Available for web, mobile and desktop work, remote too</li>
          <li><a href={LINKS.github} target="_blank" rel="noreferrer"><Icon name="github" /> GitHub</a></li>
          <li><a href={LINKS.linkedin} target="_blank" rel="noreferrer"><Icon name="linkedin" /> LinkedIn</a></li>
          <li><Visits /></li>
        </ul>
      </div>

      <p className="home-note">Yogyakarta right now{time && `, ${time}`}. Every building is a week on my GitHub<span className="home-more">, every window a day</span>.</p>
    </section>
  );
}
