import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { CVS } from '../data/profile.js';
import Icon from './Icon.jsx';
import './Cvs.css';

function Chooser({ onClose }) {
  const dialog = useRef(null);
  useEffect(() => { const el = dialog.current; el.showModal(); return () => el.close(); }, []);
  return (
    <dialog ref={dialog} className="viewer cvs" aria-labelledby="cvs-title" onClose={onClose} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="panel">
        <button type="button" className="tool viewer-close" onClick={onClose}><Icon name="close" /><span className="sr-only">Close</span></button>
        <h2 id="cvs-title">Which CV would you like?</h2>
        <ul>
          {CVS.map((cv) => (
            <li key={cv.id}>
              <a href={cv.url} target="_blank" rel="noreferrer">
                <img src={cv.preview} alt="" width="630" height="891" />
                <span className="cvs-words"><strong>{cv.name}</strong> <span>{cv.text}</span> <span className="cvs-open">Open the PDF <Icon name="out" /></span></span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </dialog>
  );
}

/** The way to both CVs. Until the page runs it is a plain link to the professional one. */
export default function Cvs() {
  const [open, setOpen] = useState(false);
  const choose = (e) => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); setOpen(true); };
  return (
    <>
      <a className="btn is-quiet" href={CVS[0].url} target="_blank" rel="noreferrer" aria-haspopup="dialog" onClick={choose}><Icon name="file" /> Read my CV</a>
      {open && createPortal(<Chooser onClose={() => setOpen(false)} />, document.body)}
    </>
  );
}
