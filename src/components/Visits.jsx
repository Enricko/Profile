import { useEffect, useState } from 'react';
import { loadProfileVisits } from '../lib/profileVisits.js';
import Icon from './Icon.jsx';

/** The visit total: a dash while it loads, then the real count, or that it can't be reached. Never a guess. */
export default function Visits() {
  const [{ status, count }, setVisits] = useState({ status: 'loading', count: null });
  useEffect(() => {
    // Unmounting only ignores the result; the shared request carries on, so a
    // remount reuses it instead of counting again.
    let gone = false;
    loadProfileVisits()
      .then((n) => { if (!gone) setVisits({ status: 'ready', count: n }); })
      .catch((err) => { console.warn('Profile visits: counter unavailable:', err.message); if (!gone) setVisits({ status: 'error', count: null }); });
    return () => { gone = true; };
  }, []);
  return (
    <span className="visits" aria-live="polite" aria-atomic="true">
      <Icon name="eye" /> Visits: {status === 'ready' ? count.toLocaleString('en-US') : status === 'error' ? 'not available now' : <><span aria-hidden="true">...</span><span className="sr-only">loading</span></>}
    </span>
  );
}
