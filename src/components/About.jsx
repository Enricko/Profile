import { NUMBERS, PILLARS } from '../data/profile.js';
import { portrait } from '../art/cat.js';
import { room } from '../art/scenes/room.js';
import { SKIES, sky, starfield, twinkle } from '../art/scenery.js';
import Scene from './Scene.jsx';
import './About.css';

function painting(w, h) {
  const stars = starfield(w, h * 0.7, 6, 70);
  return { paint(c, t) { sky(c, SKIES.dusk, h); twinkle(c, stars, t, '#ffe9d6', '#a07fc0'); portrait(c, Math.round((w - 96) / 2), h - 96, t); } };
}

export default function About() {
  return (
    <section id="about" className="about">
      <div className="wrap about-words">
        <figure className="painting"><Scene make={painting} /><figcaption className="sr-only">A pixel portrait of Lufria, a white cat-fox with a red scarf, one amber eye and one blue.</figcaption></figure>
        <div className="about-text">
          <h2>About</h2>
          <p className="big">
            I'm Enricko Putra Hartono, and I often go by Lufria. I'm a software engineer, and I study
            computer science at Universitas AMIKOM Yogyakarta, on its IT professional track.
          </p>
          <p>
            My work runs from a web desktop that is a single Rust file, to remote desktop hosts with
            little delay, video pipelines on the graphics card, and live numbers from real operations.
            I care about the system underneath as much as the screen on top, and I like dense, calm
            interfaces that respect the time of the person using them.
          </p>
          <dl className="notes">
            {NUMBERS.map(({ value, label }) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
          </dl>
        </div>
        <ul className="pillars">
          {PILLARS.map(({ title, text }) => <li key={title}><h3>{title}</h3><p>{text}</p></li>)}
        </ul>
      </div>
      <Scene make={room} className="about-room" />
    </section>
  );
}
