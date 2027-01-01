// Saves the last year of GitHub contributions into src/data, for the first
// moment of a visit and for when GitHub can't be reached. Run before a release.
import { writeFileSync } from 'node:fs';
import path from 'node:path';

const username = 'Enricko', file = path.join(import.meta.dirname, '../src/data/contributions-snapshot.json');
const res = await fetch(`https://github-contributions-api.jogruber.de/v4/${username}?y=last`);
if (!res.ok) throw new Error(`HTTP ${res.status}`);
const { contributions } = await res.json();
if (!Array.isArray(contributions) || contributions.length < 360) throw new Error('that is not a year');
writeFileSync(file, `${JSON.stringify({ username, fetchedAt: Date.now(), contributions })}\n`);
console.log(contributions.length, 'days,', contributions.reduce((n, d) => n + d.count, 0), 'contributions');
