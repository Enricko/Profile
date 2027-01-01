import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { CERTIFICATES, CV, JOBS, NUMBERS, PLACES } from '../data/profile.js';
import { HOSTED } from '../data/hosted.js';
import { PROJECTS } from '../data/projects.js';
import { clock, hourAt } from './night.js';
import { FALLBACK_REPOS, best, ownRepos, showcase } from './repos.js';

test('the clock runs through midnight', () => {
  assert.equal(clock(17.75), '17:45');
  assert.equal(clock(23.99), '00:00');
  assert.equal(clock(25.5), '01:30');
  assert.equal(clock(31), '07:00');
});

test('the hour follows the page and stays inside the night', () => {
  const stops = [{ y: 0, hour: 18 }, { y: 100, hour: 20 }, { y: 100, hour: 20 }, { y: 300, hour: 30 }];
  assert.equal(hourAt(-5, stops), 18);
  assert.equal(hourAt(50, stops), 19);
  assert.equal(hourAt(200, stops), 25);
  assert.equal(hourAt(900, stops), 30);
  assert.ok(PLACES.every((p, i) => i === 0 || p.hour > PLACES[i - 1].hour));
});

test('the numbers match what the page shows', () => {
  const value = (label) => NUMBERS.find((n) => n.label === label).value;
  assert.equal(value('companies'), String(new Set(JOBS.map((j) => j.company)).size));
  assert.equal(value('certificates and awards'), String(CERTIFICATES.length));
});

test('every file the page links to is there', () => {
  const files = [CV, ...CERTIFICATES.map((c) => c.image), ...PROJECTS.map((p) => p.image?.src), ...HOSTED.map((h) => h.image.src), '/logos.png', '/mascots.png', '/og-image.png', '/favicon.svg', '/fonts/lufria-pixel.woff2', '/fonts/lufria-pixel-title.woff2', '/llms.txt', '/sitemap.xml'];
  for (const f of files.filter(Boolean)) assert.ok(existsSync(new URL(`../../public${f.split('?')[0]}`, import.meta.url)), f);
});

test('repositories: forks, empty ones and the profile page stay out', () => {
  const repo = (name, more) => ({ name, description: 'x', stargazers_count: 0, pushed_at: '2026-01-01T00:00:00Z', ...more });
  const list = [repo('a', { stargazers_count: 2 }), repo('b', { fork: true }), repo('c', { description: ' ' }), repo('Enricko'), repo('d', { archived: true }), repo('e', { stargazers_count: 2, pushed_at: '2026-05-01T00:00:00Z' }), repo('f', { pushed_at: '2026-09-01T00:00:00Z' })];
  assert.equal(ownRepos(list).length, 6);
  assert.deepEqual(showcase(list).map((r) => r.name), ['a', 'e', 'f']);
  assert.deepEqual(best(showcase(list), 'stars').map((r) => r.name), ['e', 'a', 'f']);
  assert.deepEqual(best(showcase(list), 'new').map((r) => r.name), ['f', 'e', 'a']);
  assert.ok(showcase(FALLBACK_REPOS).length >= 4);
});
