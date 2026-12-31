import React from 'react';
import { ArrowUpRight, Check, Clock } from 'lucide-react';
import { HOSTED } from '../data/hosted';
import { hostedAddress } from '../lib/hosted';
import SectionHead from './SectionHead';
import './Hosted.css';

function HostedCard({ entry }) {
  const address = hostedAddress(entry.url);
  return (
    <article className="card hosted-card reveal-on-scroll delay-100">
      <img
        className="hosted-shot"
        src={entry.image.src}
        alt={entry.image.alt}
        width={entry.image.width}
        height={entry.image.height}
        loading="lazy"
      />

      <div className="hosted-body">
        {address ? (
          <span className="pill pill-accent hosted-status">
            <span className="live-dot" aria-hidden="true" /> Open to everyone
          </span>
        ) : (
          <span className="pill hosted-status">
            <Clock size={12} aria-hidden="true" /> Opening soon
          </span>
        )}

        <span className="hosted-category">{entry.category}</span>
        <h3 className="hosted-name">{entry.name}</h3>
        <p className="hosted-summary">{entry.summary}</p>

        {entry.highlights && (
          <ul className="hosted-highlights">
            {entry.highlights.map((h) => (
              <li key={h}><Check size={15} aria-hidden="true" /> {h}</li>
            ))}
          </ul>
        )}

        {address ? (
          <div className="hosted-action">
            <a href={address.href} target="_blank" rel="noreferrer" className="btn btn-primary">
              Open {entry.name} <ArrowUpRight size={16} aria-hidden="true" />
            </a>
            <span className="hosted-address">{address.label}</span>
          </div>
        ) : (
          <p className="hosted-action hosted-soon">The link will be here once it opens.</p>
        )}
      </div>
    </article>
  );
}

/**
 * Things a visitor can open and use, as opposed to Projects, which explains
 * the work and links to its code. Entries live in src/data/hosted.js.
 */
export default function Hosted() {
  return (
    <section id="hosted" className="hosted">
      <div className="container">
        <SectionHead
          index="04"
          label="Hosted"
          title={<>Made to be <em>used</em></>}
        >
          Things I host for anyone to open and use, right in the browser. Projects is about
          the work and its code; this is the part you can try.
        </SectionHead>

        <div className="hosted-grid">
          {HOSTED.map((entry) => <HostedCard key={entry.id} entry={entry} />)}
        </div>
      </div>
    </section>
  );
}
