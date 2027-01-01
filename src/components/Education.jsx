import { useEffect, useRef, useState } from 'react';
import { CERTIFICATES, SCHOOLS } from '../data/profile.js';
import { temple } from '../art/scenes/temple.js';
import Icon from './Icon.jsx';
import Scene from './Scene.jsx';
import './Education.css';

function Certificate({ cert, onClose }) {
  const dialog = useRef(null);
  useEffect(() => { const el = dialog.current; el.showModal(); return () => el.close(); }, []);
  return (
    <dialog ref={dialog} className="viewer" aria-labelledby="viewer-title" onClose={onClose} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="panel">
        <button type="button" className="tool viewer-close" onClick={onClose}><Icon name="close" /><span className="sr-only">Close</span></button>
        <h3 id="viewer-title">{cert.title}</h3>
        <p>{cert.issuer}, {cert.issued}{cert.number && `, number ${cert.number}`}</p>
        <img src={cert.image} alt={`The certificate: ${cert.title}, ${cert.issuer}`} width={cert.size[0]} height={cert.size[1]} />
        {cert.url && <p><a className="btn" href={cert.url} target="_blank" rel="noreferrer">Check it at {cert.issuer} <Icon name="out" /></a></p>}
      </div>
    </dialog>
  );
}

export default function Education() {
  const [open, setOpen] = useState(null);
  return (
    <section id="education" className="education">
      <div className="education-stage">
        <Scene make={temple} open />
        <div className="wrap on-scene" data-words>
          <h2>Education</h2>
          <ul className="schools">
            {SCHOOLS.map((s) => <li key={s.school}><h3>{s.school}</h3><p>{s.degree}</p><p>{s.period}. {s.tags.join(', ')}.</p></li>)}
          </ul>
        </div>
      </div>
      <div className="wrap">
        <h3 className="wall-title">Certificates and awards</h3>
        <ul className="wall">
          {CERTIFICATES.map((cert) => (
            <li key={cert.id} className={cert.image ? '' : 'is-plain'}>
              {cert.image && (
                <button type="button" className="frame" onClick={() => setOpen(cert)}>
                  <img src={cert.image} alt="" width={cert.size[0]} height={cert.size[1]} loading="lazy" />
                  <span className="sr-only">Show the certificate: {cert.title}</span>
                </button>
              )}
              <h4>{cert.title}</h4>
              <p>{cert.issuer}, {cert.issued}</p>
              {cert.number && <p>Number {cert.number}</p>}
              {cert.url && <p><a href={cert.url} target="_blank" rel="noreferrer" aria-label={`Check the certificate ${cert.title} at ${cert.issuer}`}>Check it at {cert.issuer}</a></p>}
            </li>
          ))}
        </ul>
      </div>
      {open && <Certificate cert={open} onClose={() => setOpen(null)} />}
    </section>
  );
}
