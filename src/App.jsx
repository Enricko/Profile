import { useEffect } from 'react';
import { wake } from './lib/settings.js';
import Nav from './components/Nav.jsx';
import Home from './components/Home.jsx';
import About from './components/About.jsx';
import Experience from './components/Experience.jsx';
import Projects from './components/Projects.jsx';
import Hosted from './components/Hosted.jsx';
import Stack from './components/Stack.jsx';
import Education from './components/Education.jsx';
import OpenSource from './components/OpenSource.jsx';
import Contact from './components/Contact.jsx';
import Footer from './components/Footer.jsx';
import Weather from './components/Weather.jsx';

export default function App() {
  useEffect(wake, []);
  return (
    <>
      <a className="skip" href="#about">Skip to the words</a>
      <Nav />
      <main>
        <Home />
        <About />
        <Experience />
        <Projects />
        <Hosted />
        <Stack />
        <Education />
        <OpenSource />
        <Contact />
      </main>
      <Footer />
      <Weather />
    </>
  );
}
