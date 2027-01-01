import { useEffect, useRef, useState } from 'react';
import { PLACES, LINKS } from '../data/profile.js';
import { clock, hourAt } from '../lib/night.js';
import { WEATHER_NAMES, change, nextWeather, useSettings } from '../lib/settings.js';
import { skyClock } from '../art/scenes/clock.js';
import Icon from './Icon.jsx';
import Scene from './Scene.jsx';
import './Nav.css';

const STOPS = PLACES.filter((p) => p.id !== 'home' && p.id !== 'end');

/** Which place is on screen, and what time it is there. */
function useNight() {
  const input = useRef({ hour: PLACES[0].hour });
  const [at, setAt] = useState({ place: 'home', time: clock(PLACES[0].hour) });
  useEffect(() => {
    let due = false;
    const look = () => {
      due = false;
      const line = innerHeight * 0.4, end = document.documentElement.scrollHeight;
      const stops = PLACES.map(({ id, hour }) => ({ id, hour, y: id === 'end' ? end - innerHeight + line : document.getElementById(id)?.getBoundingClientRect().top + scrollY })).filter((s) => Number.isFinite(s.y));
      const y = scrollY + line, hour = hourAt(y, stops);
      input.current.hour = hour;
      const place = stops.filter((s) => s.y <= y && s.id !== 'end').at(-1)?.id ?? 'home', time = clock(hour);
      setAt((was) => (was.place === place && was.time === time ? was : { place, time }));
    };
    const ask = () => { if (!due) { due = true; requestAnimationFrame(look); } };
    look();
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', ask);
    return () => { removeEventListener('scroll', ask); removeEventListener('resize', ask); };
  }, []);
  return [at, input];
}

function Controls() {
  const { weather, paused, plain } = useSettings();
  return (
    <div className="controls">
      <button type="button" className="tool" onClick={nextWeather} title={`Weather: ${WEATHER_NAMES[weather]}`}>
        <Icon name="cloud" /><span className="tool-text">Weather: {WEATHER_NAMES[weather]}</span>
      </button>
      <button type="button" className="tool" onClick={() => change({ paused: !paused })} title={paused ? 'Move the pictures' : 'Stop the pictures'}>
        <Icon name={paused ? 'play' : 'pause'} /><span className="tool-text">{paused ? 'Move the pictures' : 'Stop the pictures'}</span>
      </button>
      <button type="button" className="tool" onClick={() => change({ plain: !plain })} title={plain ? 'Pixel letters' : 'Plain letters'}>
        <span className="aa" aria-hidden="true">Aa</span><span className="tool-text">{plain ? 'Pixel letters' : 'Plain letters'}</span>
      </button>
    </div>
  );
}

export default function Nav() {
  const [{ place, time }, input] = useNight();
  const menu = useRef(null);
  const close = () => menu.current?.close();
  return (
    <header className="bar">
      <a href="#home" className="brand" aria-label="Lufria, to the start of the page">
        <span className="brand-mark" aria-hidden="true">EP</span><span aria-hidden="true">lufria</span>
      </a>
      <div className="hours" aria-hidden="true">
        <Scene make={skyClock} input={input} className="hours-sky" />
        <span className="hours-time">{time}</span>
      </div>
      <nav className="links" aria-label="Main">
        {STOPS.map(({ id, label }) => <a key={id} href={`#${id}`} aria-current={place === id ? 'true' : undefined}>{label}</a>)}
      </nav>
      <div className="bar-tools"><Controls /></div>
      <button type="button" className="tool menu-button" aria-haspopup="dialog" onClick={() => menu.current.showModal()}>
        <Icon name="menu" /><span className="sr-only">Open the menu</span>
      </button>

      <dialog ref={menu} className="menu" aria-label="Menu" onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
        <div className="menu-sheet">
          <button type="button" className="tool menu-close" onClick={close}><Icon name="close" /><span className="sr-only">Close the menu</span></button>
          <nav aria-label="Menu">
            <ol>
              {STOPS.map(({ id, label, hour }) => (
                <li key={id}><a href={`#${id}`} aria-current={place === id ? 'true' : undefined} onClick={close}><span className="menu-hour">{clock(hour)}</span>{label}</a></li>
              ))}
            </ol>
          </nav>
          <Controls />
          <p className="menu-links">
            <a href={LINKS.github} target="_blank" rel="noreferrer"><Icon name="github" /> GitHub</a>
            <a href={LINKS.linkedin} target="_blank" rel="noreferrer"><Icon name="linkedin" /> LinkedIn</a>
          </p>
        </div>
      </dialog>
    </header>
  );
}
