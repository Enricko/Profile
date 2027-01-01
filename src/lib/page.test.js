import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import made from '../data/cv.json' with { type: 'json' };
import { FACTS, STAMP } from '../../cv/facts.js';
import { CERTIFICATES, CVS, JOBS, NUMBERS, PLACES } from '../data/profile.js';
import { HOSTED } from '../data/hosted.js';
import { PROJECTS } from '../data/projects.js';
import { LANGUAGES, TOOLS } from '../data/tools.js';
import { clock, hourAt, schedule, yogyaHour } from './night.js';
import { FALLBACK_REPOS, best, ownRepos, showcase } from './repos.js';

test('the clock runs through midnight', () => {
  assert.equal(clock(17.75), '17:45');
  assert.equal(clock(23.999), '23:59');
  assert.equal(clock(25.5), '01:30');
  assert.equal(clock(31), '07:00');
  assert.equal(clock(23.99, 5), '00:00');
  assert.equal(clock(20 + 32 / 60, 5), '20:30');
});

test('Yogyakarta is seven hours ahead of UTC', () => {
  for (const [utc, here] of [['2027-01-01T09:15:00Z', '16:15'], ['2027-06-30T17:00:00Z', '00:00'], ['2027-06-30T16:59:59Z', '23:59'], ['2027-01-01T00:07:00Z', '07:07']]) {
    assert.equal(clock(yogyaHour(Date.parse(utc))), here);
    assert.equal(new Date(utc).toLocaleTimeString('en-GB', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit' }), here);
  }
});

test('whenever the page begins, its hours only go forward and end at dawn', () => {
  for (let m = 0; m < 24 * 60; m += 7) {
    const plan = schedule(PLACES, m / 60), at = (id) => plan.find((p) => p.id === id).hour;
    assert.equal(clock(plan[0].hour), clock(m / 60));
    assert.ok(plan.every((p, i) => i === 0 || p.hour >= plan[i - 1].hour), clock(m / 60));
    assert.equal(at('education'), 28);
    assert.equal(at('end'), 31);
    assert.ok(at('hosted') >= 19, `the market opens at ${clock(at('hosted'))} from ${clock(m / 60)}`);
  }
  assert.deepEqual(schedule(PLACES, 17.75).map((p) => p.hour), PLACES.map((p) => p.hour));
});

test('the hour follows the page', () => {
  const stops = [{ y: 0, hour: 18 }, { y: 100, hour: 20 }, { y: 100, hour: 20 }, { y: 300, hour: 30 }];
  assert.equal(hourAt(-5, stops), 18);
  assert.equal(hourAt(50, stops), 19);
  assert.equal(hourAt(200, stops), 25);
  assert.equal(hourAt(900, stops), 30);
});

test('the numbers match what the page shows', () => {
  const value = (label) => NUMBERS.find((n) => n.label === label).value;
  assert.equal(value('companies'), String(new Set(JOBS.map((j) => j.company)).size));
  assert.equal(value('certificates and awards'), String(CERTIFICATES.length));
});

test('the CVs are made from what the page says now', () => {
  assert.equal(made.facts, STAMP, 'the facts have changed: run node tools/cv.mjs');
});

test('the CVs leave nothing out', () => {
  const names = (list) => list.map((p) => p.name).sort(), all = [...PROJECTS, ...HOSTED.filter((h) => h.url)];
  assert.deepEqual(names(FACTS.projects.flatMap((g) => g.items)), names(all));
  assert.deepEqual(names(FACTS.skills.flatMap((g) => g.items)), names([...LANGUAGES, ...TOOLS]));
  assert.equal(FACTS.jobs.length, JOBS.length);
  assert.equal(FACTS.certificates.length, CERTIFICATES.length);
});

test('every file the page links to is there', () => {
  const files = [...CVS.flatMap((cv) => [cv.url, cv.preview]), ...CERTIFICATES.map((c) => c.image), ...PROJECTS.map((p) => p.image?.src), ...HOSTED.map((h) => h.image.src), '/logos.png', '/mascots.png', '/og-image.png', '/favicon.svg', '/logo.svg', '/logo.png', '/fonts/lufria-pixel.woff2', '/fonts/lufria-pixel-title.woff2', '/llms.txt', '/sitemap.xml'];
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
