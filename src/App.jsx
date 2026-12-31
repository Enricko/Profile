import React, { Suspense, lazy, useEffect, useState } from 'react'
import Navbar from './components/Navbar'
import { rollRainMode } from './lib/rainModes'
import Hero from './components/Hero'
import About from './components/About'
import Experience from './components/Experience'
import Projects from './components/Projects'
import Hosted from './components/Hosted'
import Skills from './components/Skills'
import Effects from './components/Effects'

const Rain = lazy(() => import('./components/Rain'))
const Education = lazy(() => import('./components/Education'))
const GithubContributions = lazy(() => import('./components/GithubContributions'))
const Contact = lazy(() => import('./components/Contact'))
const Footer = lazy(() => import('./components/Footer'))

function App() {
  const [rainMode, setRainMode] = useState(() => rollRainMode())
  const [rainReady, setRainReady] = useState(false)

  useEffect(() => {
    document.body.classList.toggle('rain-mode', rainReady && rainMode !== 'none')
  }, [rainReady, rainMode])

  useEffect(() => {
    let cancelled = false
    const start = () => {
      if (!cancelled) setRainReady(true)
    }
    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(start, { timeout: 2200 })
      return () => {
        cancelled = true
        window.cancelIdleCallback(id)
      }
    }
    const timer = window.setTimeout(start, 1200)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [])

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });

    const observeAll = () => {
      document.querySelectorAll('.reveal-on-scroll:not(.is-visible)').forEach((el) => observer.observe(el));
    };
    observeAll();

    const mut = new MutationObserver(observeAll);
    mut.observe(document.body, { childList: true, subtree: true });

    return () => {
      mut.disconnect();
      observer.disconnect();
    };
  }, []);

  const handleRandomizeRain = () => {
    setRainReady(true)
    setRainMode((m) => rollRainMode(m))
  }

  return (
    <div className="app-container">
      <Effects />
      {rainReady && (
        <Suspense fallback={null}>
          <Rain mode={rainMode} />
        </Suspense>
      )}
      <Navbar rainActive={rainMode !== 'none'} rainMode={rainMode} onRandomizeRain={handleRandomizeRain} />
      <main>
        <Hero />
        <About />
        <Experience />
        <Projects />
        <Hosted />
        <Skills />
        <Suspense fallback={null}>
          <Education />
          <GithubContributions />
          <Contact />
        </Suspense>
      </main>
      <Suspense fallback={null}>
        <Footer />
      </Suspense>
    </div>
  )
}

export default App
