import { useEffect, useState } from 'react';
import { PLACES } from '../data/profile.js';
import { clock, hourAt, schedule, yogyaHour } from './night.js';
import { pokeAll } from './ticker.js';

/** The hour where the page is scrolled to. Every picture gets it. */
export const now = { hour: typeof window === 'undefined' ? PLACES[0].hour : yogyaHour(Date.now()) };

/** Which place is on screen, what time it is there, and when the others are reached. */
export function useHours() {
  const [at, setAt] = useState({ place: 'home', time: '', plan: PLACES });
  useEffect(() => {
    let due = false;
    const look = () => {
      due = false;
      const line = innerHeight * 0.4, end = document.documentElement.scrollHeight - innerHeight, plan = schedule(PLACES, yogyaHour(Date.now()));
      const stops = plan.map(({ id, hour }) => ({ id, hour, y: id === 'home' ? 0 : id === 'end' ? end : document.getElementById(id)?.getBoundingClientRect().top + scrollY - line })).filter((s) => Number.isFinite(s.y));
      const hour = hourAt(scrollY, stops), place = stops.filter((s) => s.y <= scrollY && s.id !== 'end').at(-1)?.id ?? 'home', time = clock(hour);
      const moved = clock(now.hour) !== time;
      now.hour = hour;
      if (moved) pokeAll();
      setAt((was) => (was.place === place && was.time === time ? was : { place, time, plan }));
    };
    const ask = () => { if (!due) { due = true; requestAnimationFrame(look); } };
    look();
    const tick = setInterval(ask, 5000);
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', ask);
    return () => { clearInterval(tick); removeEventListener('scroll', ask); removeEventListener('resize', ask); };
  }, []);
  return at;
}

/** The time in Yogyakarta right now, "16:20"; empty until the page runs. */
export function useYogyaTime() {
  const [time, setTime] = useState('');
  useEffect(() => {
    const tell = () => setTime(clock(yogyaHour(Date.now())));
    tell();
    const tick = setInterval(tell, 5000);
    return () => clearInterval(tick);
  }, []);
  return time;
}
