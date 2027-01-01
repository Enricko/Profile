import { useEffect, useState } from 'react';
import { GITHUB_USERNAME } from './contributions.js';
import { FALLBACK_REPOS, ownRepos, showcase } from './repos.js';

/** Repositories and totals from GitHub: { stats, repos, state: 'loading' | 'live' | 'saved' }. */
export function useRepos() {
  const [data, setData] = useState({ stats: null, repos: FALLBACK_REPOS, state: 'loading' });
  useEffect(() => {
    let gone = false;
    (async () => {
      try {
        const [who, list] = await Promise.all(['', '/repos?per_page=100&sort=pushed'].map(async (part) => {
          const res = await fetch(`https://api.github.com/users/${GITHUB_USERNAME}${part}`);
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return res.json();
        }));
        if (!Array.isArray(list)) throw new Error('no list of repositories');
        const own = ownRepos(list), good = showcase(own);
        if (!gone) setData({ stats: { repos: who.public_repos ?? own.length, stars: own.reduce((sum, r) => sum + (r.stargazers_count || 0), 0) }, repos: good.length >= 4 ? good : FALLBACK_REPOS, state: 'live' });
      } catch (err) {
        console.warn('GitHub repositories unavailable:', err.message);
        if (!gone) setData((was) => ({ ...was, state: 'saved' }));
      }
    })();
    return () => { gone = true; };
  }, []);
  return data;
}
