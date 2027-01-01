import { HOSTED } from '../data/hosted.js';
import { hostedAddress } from '../lib/hosted.js';
import { market } from '../art/scenes/market.js';
import Icon from './Icon.jsx';
import Scene from './Scene.jsx';
import './Hosted.css';

/** Things a visitor can open and use. Entries live in src/data/hosted.js. */
export default function Hosted() {
  return (
    <section id="hosted" className="hosted">
      <Scene make={market} open />
      <div className="wrap">
        <div className="hosted-words on-scene" data-words>
          <h2>Open to everyone</h2>
          <p className="big">Things I host for anyone to use, right in the browser. Projects is about the work, this is the part you can try.</p>
        </div>
        {HOSTED.map((entry) => {
          const address = hostedAddress(entry.url);
          return (
            <article key={entry.id} className="panel offer">
              <img src={entry.image.src} alt={entry.image.alt} width={entry.image.width} height={entry.image.height} loading="lazy" />
              <div className="offer-words">
                <h3>{entry.name}</h3>
                <p className="big">{entry.summary}</p>
                {entry.highlights && <ul className="ticks">{entry.highlights.map((h) => <li key={h}>{h}</li>)}</ul>}
                {address
                  ? <p className="offer-open"><a className="btn" href={address.href} target="_blank" rel="noreferrer">Open {entry.name} <Icon name="out" /></a><span>{address.label}</span></p>
                  : <p className="offer-open">Opening soon. The link will be here once it opens.</p>}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
