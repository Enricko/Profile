import { useEffect, useRef, useState } from 'react';
import { EMAIL, LINKS } from '../data/profile.js';
import { beach } from '../art/scenes/beach.js';
import Icon from './Icon.jsx';
import Scene from './Scene.jsx';
import './Contact.css';

export default function Contact() {
  const [state, setState] = useState(''), timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const tell = (text) => { setState(text); clearTimeout(timer.current); timer.current = setTimeout(() => setState(''), 6000); };
  const copy = async () => {
    try { await navigator.clipboard.writeText(EMAIL); tell('Address copied.'); } catch { tell('Copying is blocked here. Select the address instead.'); }
  };
  const send = (e) => {
    e.preventDefault();
    const { name, email, message } = Object.fromEntries(new FormData(e.currentTarget));
    location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(`Portfolio contact from ${name}`)}&body=${encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`)}`;
    tell('Your mail app should open with the message in it. If it does not, copy the address.');
  };
  return (
    <section id="contact" className="contact" data-place="day">
      <div className="wrap">
        <h2>Write me a postcard</h2>
        <p className="big">A product to build, a hard technical problem, or a question? I'd like to hear about it.</p>
        <div className="postcard">
          <div className="postcard-picture">
            <Scene make={beach} open />
          </div>
          <form className="postcard-back" onSubmit={send}>
            <div className="field"><label htmlFor="from">Your name</label><input id="from" name="name" required autoComplete="name" /></div>
            <div className="field"><label htmlFor="reply">Your email</label><input id="reply" name="email" type="email" required autoComplete="email" /></div>
            <div className="field"><label htmlFor="message">Message</label><textarea id="message" name="message" rows="5" required /></div>
            <button type="submit" className="btn"><Icon name="mail" /> Open it in my mail app</button>
          </form>
        </div>
        <p className="contact-says" role="status">{state}</p>
        <ul className="ways">
          <li><h3>Email</h3><p><a href={`mailto:${EMAIL}`}>{EMAIL}</a></p><p><button type="button" className="btn is-quiet" onClick={copy}><Icon name="copy" /> Copy the address</button></p></li>
          <li><h3>Where I am</h3><p>Yogyakarta, Indonesia. I work remotely with people anywhere.</p></li>
          <li><h3>Like what I make?</h3><p><a href={LINKS.saweria} target="_blank" rel="noreferrer"><Icon name="coffee" /> Buy me a coffee on Saweria</a></p></li>
        </ul>
      </div>
    </section>
  );
}
