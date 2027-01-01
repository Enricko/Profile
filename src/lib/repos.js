import { GITHUB_USERNAME } from './contributions.js';

// Shown until the live list arrives, and if it can't be fetched.
export const FALLBACK_REPOS = [
  { name: 'Flutter-Realtime-ChattingApp', description: 'A multi-platform real-time messaging application built with Flutter.', html_url: 'https://github.com/Enricko/Flutter-Realtime-ChattingApp', stargazers_count: 4, language: 'Dart', pushed_at: '2023-06-14T00:00:00Z' },
  { name: 'Dino-Run-with-Flutter', description: 'An endless runner game inspired by the classic Dino Game, built with Flutter Flame.', html_url: 'https://github.com/Enricko/Dino-Run-with-Flutter', stargazers_count: 4, language: 'Dart', pushed_at: '2023-05-30T00:00:00Z' },
  { name: 'Saba-Jogja', description: 'An interactive app with comprehensive information about Yogyakarta, built with Flutter.', html_url: 'https://github.com/Enricko/Saba-Jogja-Lomba-Web-Dev-Competition-Feb-2024', stargazers_count: 3, language: 'Dart', pushed_at: '2024-03-05T00:00:00Z' },
  { name: 'Flask-Restx-Template', description: 'A beginner-friendly repository to streamline API development with Python and Flask Rest-X.', html_url: 'https://github.com/Enricko/Flask-Restx-Template', stargazers_count: 3, language: 'Python', pushed_at: '2024-02-27T00:00:00Z' },
  { name: 'lufria-monitor', description: 'Self-hosted monitoring dashboard for a Linux home server: live stats, power use in kWh and Rupiah, passkey sign-in, browser terminal.', html_url: 'https://github.com/Enricko/lufria-monitor', stargazers_count: 1, language: 'TypeScript', pushed_at: '2026-10-29T00:00:00Z' },
];

// Not projects: the profile README, and a repository that calls itself private.
const HIDDEN = new Set([GITHUB_USERNAME, 'hermes-skills']);

export const ownRepos = (list) => list.filter((r) => !r.fork);
/** Most repositories have no description, and a card without one says nothing. */
export const showcase = (list) => list.filter((r) => !r.fork && !r.archived && r.description?.trim() && !HIDDEN.has(r.name));

const pushed = (r) => new Date(r.pushed_at || 0).getTime(), stars = (r) => r.stargazers_count || 0;
/** The first `n`, by stars (the more recent one wins a tie) or by the last push. */
export const best = (repos, by, n = 4) => [...repos].sort((a, b) => (by === 'stars' ? stars(b) - stars(a) : 0) || pushed(b) - pushed(a)).slice(0, n);
