import { useEffect, useRef, useState } from 'react';
import { PROJECTS, PROJECT_FILTERS } from '../data/projects.js';
import { LINKS } from '../data/profile.js';
import { cover } from '../art/covers.js';
import Icon from './Icon.jsx';
import Scene from './Scene.jsx';
import './Projects.css';

const STATUS = { 'open-source': 'Open source', live: 'Live site', offline: 'Offline', private: 'Private system' };
const MAKERS = Object.fromEntries(PROJECTS.map(({ id }) => [id, cover(id)]));
const shown = (filter) => PROJECTS.filter((p) => filter === 'all' || p.group === filter);

function Details({ project: p }) {
  return (
    <>
      <div className="project-words">
        <p className="project-kind">{STATUS[p.status]}, {p.category.charAt(0).toLowerCase() + p.category.slice(1)}</p>
        <h3>{p.name}</h3>
        <p className="big">{p.summary}</p>
        <ul className="tags" aria-label="Built with">{p.tags.map((tag) => <li key={tag}>{tag}</li>)}</ul>
        {p.note && <p className="project-note"><Icon name="lock" /> {p.note}</p>}
        {(p.links.live || p.links.code) && (
          <p className="project-links">
            {p.links.live && <a className="btn" href={p.links.live} target="_blank" rel="noreferrer">Open {new URL(p.links.live).host} <Icon name="out" /></a>}
            {p.links.code && <a className="btn is-quiet" href={p.links.code} target="_blank" rel="noreferrer"><Icon name="github" /> Read the code</a>}
          </p>
        )}
      </div>
      {(p.image || p.flow) && (
        <div className="project-proof">
          {p.image && (
            <figure className="shot">
              <img src={p.image.src} alt={p.image.alt} width={p.image.width} height={p.image.height} loading="lazy" />
              <figcaption>{p.image.caption}</figcaption>
            </figure>
          )}
          {p.flow && (
            <div className="flow">
              <h4>How it works</h4>
              <ol>{p.flow.map(({ label, detail }) => <li key={label}><strong>{label}</strong>{detail && <span>{detail}</span>}</li>)}</ol>
            </div>
          )}
        </div>
      )}
      {p.highlights && <ul className="ticks">{p.highlights.map((h) => <li key={h}>{h}</li>)}</ul>}
    </>
  );
}

export default function Projects() {
  const [filter, setFilter] = useState('all'), [chosen, setChosen] = useState(PROJECTS[0].id);
  const shelf = useRef(null), panel = useRef(null), [across, setAcross] = useState(5);
  const list = shown(filter), at = Math.max(0, list.findIndex((p) => p.id === chosen)), project = list[at];

  // the details open right under the row of the chosen cover
  useEffect(() => {
    const count = () => setAcross(getComputedStyle(shelf.current).gridTemplateColumns.split(' ').length);
    const sized = new ResizeObserver(count);
    sized.observe(shelf.current);
    return () => sized.disconnect();
  }, []);

  const sift = (id) => { setFilter(id); if (!shown(id).some((p) => p.id === chosen)) setChosen(shown(id)[0].id); };
  const open = (id) => {
    setChosen(id);
    requestAnimationFrame(() => { const top = panel.current.getBoundingClientRect().top; if (top > innerHeight * 0.72) panel.current.scrollIntoView({ block: 'center' }); });
  };

  return (
    <section id="projects" className="projects" data-place="indoors">
      <div className="bulbs" aria-hidden="true">{Array.from({ length: 28 }, (_, i) => <i key={i} />)}</div>
      <div className="wrap">
        <div className="projects-head">
          <div>
            <h2>Projects</h2>
            <p className="big">Pick one from the shelf. Some you can read and run, some are private systems explained by how they work.</p>
          </div>
          <div className="filters" role="group" aria-label="Which projects">
            {PROJECT_FILTERS.map(({ id, label }) => <button key={id} type="button" aria-pressed={filter === id} onClick={() => sift(id)}>{label} ({shown(id).length})</button>)}
          </div>
        </div>
        <div className="shelf" ref={shelf}>
          <div className="games" role="group" aria-label="Projects">
            {list.map((p, i) => (
              <button key={p.id} type="button" className="game" aria-pressed={p.id === project.id} aria-controls="project" style={{ order: i }} onClick={() => open(p.id)}>
                <span className="game-case"><Scene make={MAKERS[p.id]} className="game-cover" /></span>
                <span className="game-name">{p.name}</span>
              </button>
            ))}
          </div>
          <article id="project" ref={panel} className="panel project" aria-live="polite" style={{ order: Math.min(list.length, (Math.floor(at / across) + 1) * across) - 1 }}>
            <Details project={project} />
          </article>
        </div>
        <p className="projects-more"><a href={`${LINKS.github}?tab=repositories`} target="_blank" rel="noreferrer"><Icon name="github" /> All my repositories on GitHub</a></p>
      </div>
    </section>
  );
}
