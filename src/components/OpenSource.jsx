import { useMemo, useRef, useState } from 'react';
import { GITHUB_URL } from '../lib/contributions.js';
import { useContributions } from '../lib/useContributions.js';
import { useRepos } from '../lib/useRepos.js';
import { best } from '../lib/repos.js';
import { dawn, fields, plot, terraces } from '../art/scenes/fields.js';
import { weeksOf } from '../art/weeks.js';
import { pixel } from '../lib/pixel.js';
import Icon from './Icon.jsx';
import Scene from './Scene.jsx';
import './OpenSource.css';

const date = (d, year = true) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', ...(year && { year: 'numeric' }), timeZone: 'UTC' });
const LEVELS = [0, 1, 2, 3, 4].map((level) => (w, h) => ({ paint(c, t) { c.rect(0, 0, w, h, '#8a6a48'); plot(c, 1, 2, 7, level, t, 2); } }));

function Calendar({ days, live, updatedAt }) {
  const options = useMemo(() => ({ weeks: weeksOf(days) }), [days]), { weeks } = options;
  const input = useRef({ pick: null }), box = useRef(null), made = useRef(null), [told, setTold] = useState(null);
  const total = days.reduce((sum, d) => sum + d.count, 0), active = days.filter((d) => d.count > 0).length;
  const busiest = days.reduce((a, b) => (b.count > a.count ? b : a), days[0]);

  const point = (e) => {
    const L = made.current?.layout, r = box.current.getBoundingClientRect(), S = pixel(), x = (e.clientX - r.left) / S, y = (e.clientY - r.top) / S;
    if (!L) return;
    const week = Math.floor((x - L.x0 - 1) / (L.size + 1)), [, top] = L.at(0, 0), row = Math.floor((y - top + 1) / L.step), day = Math.floor((y - top - row * L.step) / (L.size + 1)), k = row * L.per + week, d = week >= 0 && week < L.per && day >= 0 && day < 7 ? weeks[k]?.days[day] : null;
    input.current.pick = d ? [k, day] : null;
    setTold(d ?? null);
  };
  const leave = () => { input.current.pick = null; setTold(null); };
  const tall = (w) => terraces(w, weeks.length).h;

  return (
    <div className="calendar">
      <div ref={box} className="paddies" role="img" aria-label={`${total.toLocaleString('en-US')} contributions on ${active} days in the year to ${date(days.at(-1).date)}. The busiest day was ${date(busiest.date)}, with ${busiest.count}.`} onPointerMove={point} onPointerDown={point} onPointerLeave={leave}>
        <Scene make={fields} options={options} input={input} onMake={(scene, art) => { made.current = scene; const need = tall(art.w) * pixel(); if (Math.abs(box.current.clientHeight - need) > 1) box.current.style.height = `${need}px`; }} />
      </div>
      <p className="calendar-says">
        {told ? <><strong>{told.count.toLocaleString('en-US')} contribution{told.count === 1 ? '' : 's'}</strong> on {date(told.date)}</>
          : live ? 'One plot is one day, fresh from GitHub. Point at a plot to see its day.' : `One plot is one day, saved from GitHub on ${date(updatedAt)}.`}
      </p>
      <div className="legend"><span>No work</span>{LEVELS.map((make, i) => <Scene key={i} make={make} className="legend-plot" />)}<span>Harvest</span></div>
    </div>
  );
}

export default function OpenSource() {
  const { days, source, updatedAt } = useContributions(), { stats, repos, state } = useRepos(), [by, setBy] = useState('stars');
  const total = days.reduce((sum, d) => sum + d.count, 0), active = days.filter((d) => d.count > 0).length;
  const numbers = [
    [stats?.repos, 'public repositories'], [stats?.stars, 'stars'],
    [days.length ? total : null, 'contributions in a year'], [days.length ? active : null, 'days with work on them'],
  ].filter(([n]) => n !== null && n !== undefined);
  return (
    <section id="contributions" className="open">
      <div className="open-sky">
        <Scene make={dawn} open />
        <div className="wrap on-scene" data-words><h2>A year in the fields</h2><p className="big">What I planted on GitHub, one plot for every day.</p></div>
      </div>
      <div className="wrap">
        {days.length > 0 ? <Calendar days={days} live={source === 'live'} updatedAt={updatedAt} /> : <p className="big">The calendar can't be loaded right now. It is on <a href={GITHUB_URL} target="_blank" rel="noreferrer">my GitHub page</a>.</p>}
        <ul className="harvest">{numbers.map(([n, label]) => <li key={label}><strong>{n.toLocaleString('en-US')}</strong> {label}</li>)}</ul>
        <div className="repos-head">
          <h3>Repositories</h3>
          <div className="filters" role="group" aria-label="Order of the repositories">
            <button type="button" aria-pressed={by === 'stars'} onClick={() => setBy('stars')}>Most stars</button>
            <button type="button" aria-pressed={by === 'new'} onClick={() => setBy('new')}>Latest work</button>
          </div>
        </div>
        <ul className="repos" aria-busy={state === 'loading'}>
          {best(repos, by).map((r) => (
            <li key={r.name}>
              <a href={r.html_url} target="_blank" rel="noreferrer">
                <h4>{r.name.replace(/[-_]+/g, ' ')}</h4>
                <p>{r.description}</p>
                <p className="repo-facts">{r.language && <span>{r.language}</span>}<span><Icon name="star" /> {r.stargazers_count ?? 0}<span className="sr-only"> stars</span></span>{r.pushed_at && <span>{new Date(r.pushed_at).toLocaleDateString('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' })}</span>}</p>
              </a>
            </li>
          ))}
        </ul>
        <p><a className="btn" href={GITHUB_URL} target="_blank" rel="noreferrer"><Icon name="github" /> Follow me on GitHub</a></p>
      </div>
    </section>
  );
}
