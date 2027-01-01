import { LINKS, NAME } from '../data/profile.js';
import { morning } from '../art/scenes/morning.js';
import Icon from './Icon.jsx';
import Scene from './Scene.jsx';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <Scene make={morning} />
      <div className="footer-ground">
        <div className="wrap">
          <p>Good morning from Yogyakarta. The hours went by quickly.</p>
          <p className="footer-links">
            <a href={LINKS.github} target="_blank" rel="noreferrer"><Icon name="github" /> GitHub</a>
            <a href={LINKS.linkedin} target="_blank" rel="noreferrer"><Icon name="linkedin" /> LinkedIn</a>
            <a href="#home"><Icon name="up" /> Back to the top</a>
          </p>
          <p>© <span suppressHydrationWarning>{new Date().getFullYear()}</span> {NAME}</p>
        </div>
      </div>
    </footer>
  );
}
