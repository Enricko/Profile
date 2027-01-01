import { useState } from 'react';
import { LANGUAGES, LANGUAGE_FILTERS, TOOLS, TOOL_GROUPS, belongs } from '../data/tools.js';
import LOGOS from '../data/logos.json';
import './Stack.css';

function Slot({ item, lit = true }) {
  const i = LOGOS.files.indexOf(item.icon), x = i % LOGOS.across, y = Math.floor(i / LOGOS.across);
  return (
    <li className={`slot ${lit ? '' : 'is-off'}`}>
      <span className="slot-logo" aria-hidden="true" style={{ backgroundPosition: `${(x / (LOGOS.across - 1)) * 100}% ${(y / (LOGOS.rows - 1)) * 100}%`, backgroundSize: `${LOGOS.across * 100}% ${LOGOS.rows * 100}%` }} />
      <span className="slot-words"><strong>{item.name}</strong><span>{item.role}</span></span>
      <i className="led" aria-hidden="true" />
    </li>
  );
}

export default function Stack() {
  const [filter, setFilter] = useState('all');
  const lit = LANGUAGES.filter((l) => belongs(l, filter)), rest = LANGUAGES.filter((l) => !belongs(l, filter));
  return (
    <section id="skills" className="stack" data-place="indoors">
      <div className="trays" aria-hidden="true" />
      <div className="wrap">
        <h2>The machines underneath</h2>
        <p className="big">What I build with for the web, phones and the desktop, and the tools that help me design, ship and run it every day.</p>
        <div className="racks">
          <div className="rack">
            <h3>Languages and frameworks</h3>
            <div className="filters" role="group" aria-label="Which languages to light up">
              {LANGUAGE_FILTERS.map(({ id, label }) => <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)}>{label}</button>)}
            </div>
            <p className="sr-only" role="status">{lit.length} of {LANGUAGES.length}: {lit.map((l) => l.name).join(', ')}</p>
            <ul className="slots">{[...lit, ...rest].map((item, i) => <Slot key={item.name} item={item} lit={i < lit.length} />)}</ul>
          </div>
          <div className="rack">
            <h3>Tools</h3>
            {TOOL_GROUPS.map(({ label, categories }) => (
              <div key={label} className="unit">
                <h4>{label}</h4>
                <ul className="slots">{TOOLS.filter((tool) => categories.includes(tool.category)).map((item) => <Slot key={item.name} item={item} />)}</ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
