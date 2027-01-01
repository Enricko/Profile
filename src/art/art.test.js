import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import snapshot from '../data/contributions-snapshot.json' with { type: 'json' };
import logos from '../data/logos.json' with { type: 'json' };
import { HOSTED } from '../data/hosted.js';
import * as PROFILE from '../data/profile.js';
import { PROJECTS, PROJECT_FILTERS } from '../data/projects.js';
import { LANGUAGES, LANGUAGE_FILTERS, TOOLS, TOOL_GROUPS, belongs } from '../data/tools.js';
import { BIG, BODY, Canvas, hex } from './canvas.js';
import { COVER, COVERS, cover } from './covers.js';
import { daylight, skyName } from './daylight.js';
import { beach } from './scenes/beach.js';
import { skyClock } from './scenes/clock.js';
import { dawn, fields, terraces } from './scenes/fields.js';
import { home, street } from './scenes/home.js';
import { market } from './scenes/market.js';
import { morning } from './scenes/morning.js';
import { room } from './scenes/room.js';
import { course, sea } from './scenes/sea.js';
import { temple } from './scenes/temple.js';
import LUFRIA from './lufria.json' with { type: 'json' };
import { POSES, pose } from './lufria.js';
import { MOODS, walker } from './cat.js';
import { weather } from './weather.js';
import { weeksOf } from './weeks.js';

const days = snapshot.contributions, weeks = weeksOf(days);
const stops = PROFILE.JOBS.map((job, i) => ({ kind: job.island, side: i % 2 ? -1 : 1, wide: true, r: 40, x: i % 2 ? 80 : 300, y: 60 + i * 100 }));
const SCENES = { home, room, sea, market, temple, dawn, fields, beach, morning, skyClock };

for (const [name, make] of Object.entries(SCENES)) test(`${name} paints every pixel, at every size and hour`, () => {
  for (const [w, h] of [[480, 290], [107, 240], [640, 360], [273, 367]]) for (const options of [{ weeks, stops }, {}]) {
    const scene = make(w, h, options), c = new Canvas(w, h);
    for (const t of [0, 2.6, 61.3]) { scene.paint(c, t, { x: 40, to: 200, hour: [22, 5.5, 12][[0, 2.6, 61.3].indexOf(t)], pick: weeks.length && options.weeks ? [3, 2] : null }); assert.ok(c.px.every((p) => p >>> 24 === 255), `${w} x ${h} at ${t}`); }
  }
});

test('the light changes gently around the clock', () => {
  const bright = (c) => { const n = typeof c === 'string' ? parseInt(c.slice(1), 16) : c; return (n & 255) + ((n >> 8) & 255) + ((n >> 16) & 255); };
  for (let h = 0; h < 24; h += 0.25) {
    const a = daylight(h), b = daylight(h + 0.25);
    assert.equal(a.sky.length, 9);
    assert.ok(a.sky.every((c, i) => Math.abs(bright(c) - bright(b.sky[i])) < 190), `a jump at ${h}`);
    assert.ok(!a.sun || a.dark < 0.9, `sun at ${h}`);
    assert.ok({ day: a.dark < 0.06, night: a.dark > 0.75, dawn: a.dark < 1, dusk: a.dark < 0.95 }[skyName(h)], `${skyName(h)} at ${h}, dark ${a.dark}`);
  }
  assert.deepEqual(daylight(25.5), daylight(1.5));
  assert.ok(bright(daylight(12).sky[0]) > bright(daylight(0).sky[0]) + 200);
});

test('every pose of Lufria is whole, stands on the ground, and has one amber eye on the left', () => {
  const amber = hex('#ffb52e'), blue = hex('#4aa8f0'), middle = (c, ink) => { const at = [...c.px.keys()].filter((i) => c.px[i] === ink).map((i) => i % c.w); return at.reduce((n, x) => n + x, 0) / at.length; };
  for (const name of POSES) {
    const { art, x, y } = pose(name), turned = pose(name, { flip: true }), low = y + art.h;
    assert.ok(low >= 0 && low <= 3, `${name} ends at ${low}`);
    assert.ok(x < -12 && x + art.w > 9 && art.w < 50 && art.h > 42 && art.h < 52, `${name}: ${art.w} x ${art.h}`);
    assert.equal(turned.x + turned.art.w, 1 - x, name);
    assert.equal(pose(name, { sink: -22 }).art.h, art.h);
    if (!/shut|back|type|doze|laugh|heart|leap/.test(name)) for (const c of [art, turned.art]) assert.ok(middle(c, amber) < middle(c, blue), name);
  }
});

test('the mouth of Lufria is shut, unless it answers', () => {
  const red = (row) => row.replace(/[^TDRr]/g, '').length;
  for (const [name, { rows }] of Object.entries(LUFRIA.poses)) {
    if (!/^(stand|shut|walk|wave|hi|doze)/.test(name)) continue;
    const scarf = rows.findIndex((row) => red(row) > 5); // the mouth is in the rows above it
    assert.equal(rows.slice(scarf - 5, scarf - 2).some(red), name.startsWith('hi'), name);
  }
  assert.deepEqual(MOODS.filter((mood) => /hi|laugh|gasp|leap/.test(mood)), []);
});

test('Lufria walks to where you point, jumps when asked, and stays on the roof', () => {
  const c = new Canvas(200, 90), me = walker(150, { min: 24, max: 176 });
  for (const early of [-0.01, 0, 1e6]) me.step(c, early, 88, null);
  let t = 1e6; const go = (seconds, to) => { for (const end = t + seconds; t < end; t += 1 / 12) { me.step(c, t, 88, to); assert.ok(me.box[0] >= 9 && me.box[0] <= 163); } };
  go(1, 60); assert.ok(me.moving); go(4, 60); assert.ok(!me.moving && Math.abs(me.box[0] + 14 - 60) < 15);
  const floor = me.box[1]; me.hop(t); go(0.3, null); assert.ok(me.box[1] < floor - 8); go(1, 170); assert.ok(!me.moving && me.box[1] === floor);
});

test('every project has a cover that moves', () => {
  assert.deepEqual(PROJECTS.map((p) => p.id).filter((id) => !COVERS.includes(id)), []);
  for (const id of COVERS) {
    const scene = cover(id)(COVER.w, COVER.h), a = new Canvas(COVER.w, COVER.h), b = new Canvas(COVER.w, COVER.h);
    scene.paint(a, 1); scene.paint(b, 3.1);
    assert.ok(a.px.every((p) => p >>> 24 === 255), id);
    assert.ok(a.px.some((p, i) => p !== b.px[i]), `${id} stands still`);
  }
});

test('the weeks keep every day, in its place', () => {
  assert.equal(weeks.reduce((n, w) => n + w.total, 0), days.reduce((n, d) => n + d.count, 0));
  assert.deepEqual(weeks.flatMap((w) => w.days).filter(Boolean), days);
  for (const w of weeks) w.days.forEach((d, i) => { if (d) assert.equal(new Date(`${d.date}T00:00:00Z`).getUTCDay(), i); });
  assert.deepEqual(weeksOf([]), []);
});

test('the terraces and the street fit their width', () => {
  for (const w of [90, 110, 130, 200, 273, 320, 373, 400, 560]) {
    const L = terraces(w, 53), [x, y] = L.at(52, 6);
    assert.ok(L.rows * L.per >= 53 && L.x0 >= 0 && L.x0 + L.wide <= w, `terraces in ${w}`);
    assert.ok(x + L.size <= w && y + L.size <= L.h, `last plot in ${w}`);
    const s = street(w, 53);
    assert.ok(s.n > 0 && s.x0 >= 0 && s.n * s.pitch <= w, `street in ${w}`);
  }
});

test('the ship always has a course', () => {
  const way = course(400, 500, stops, 200);
  for (let y = -20; y < 520; y++) assert.ok(way(y) > 0 && way(y) < 400);
});

test('the weather leaves the words alone', () => {
  for (const kind of ['rain', 'petals', 'paws', 'lanterns']) {
    const c = new Canvas(200, 120);
    weather(c, 5, kind, { words: [[20, 20, 100, 60]] });
    assert.ok(c.px.some((p) => p !== 0), `${kind} falls`);
    for (let y = 20; y < 80; y++) for (let x = 20; x < 120; x++) assert.equal(c.px[y * 200 + x], 0);
  }
});

test('the weather scrolls with the page', () => {
  for (const kind of ['petals', 'paws', 'lanterns']) {
    const a = new Canvas(200, 200), b = new Canvas(200, 200);
    weather(a, 5, kind, { top: 300 }); weather(b, 5, kind, { top: 308 });
    for (let y = 45; y < 155; y++) assert.deepEqual(b.px.slice((y - 8) * 200, (y - 7) * 200), a.px.slice(y * 200, (y + 1) * 200), `${kind}, row ${y}`);
  }
});

test('indoors the rain only drips', () => {
  const wet = (place) => { const c = new Canvas(200, 200); weather(c, 5, 'rain', { place: () => place }); return c.px.filter((p) => p).length; };
  assert.ok(wet('indoors') > 0 && wet('indoors') * 5 < wet(null));
});

const source = (dir) => readdirSync(new URL(dir, import.meta.url)).filter((f) => /\.jsx?$/.test(f)).map((f) => [f, readFileSync(new URL(dir + f, import.meta.url), 'utf8')]);
const said = JSON.stringify([PROFILE, PROJECTS, HOSTED, TOOLS, LANGUAGES, TOOL_GROUPS, LANGUAGE_FILTERS, PROJECT_FILTERS]);

test('the pixel letters can write everything the page says', () => {
  for (const ch of new Set(said)) assert.ok(ch in BODY && ch in BIG, `"${ch}" is missing`);
});

test('no long dashes in the words', () => {
  assert.ok(!said.includes('\u2014'));
  for (const [file, text] of [...source('../components/'), ['index.html', readFileSync(new URL('../../index.html', import.meta.url), 'utf8')]]) assert.ok(!text.includes('\u2014'), file);
});

test('every tool has a logo, a group and a filter', () => {
  for (const { name, icon } of [...LANGUAGES, ...TOOLS]) assert.ok(logos.files.includes(icon), name);
  for (const { name, category } of TOOLS) assert.ok(TOOL_GROUPS.some((g) => g.categories.includes(category)), name);
  for (const { id } of LANGUAGE_FILTERS) assert.ok(LANGUAGES.some((l) => belongs(l, id)), id);
  for (const l of LANGUAGES) assert.ok(LANGUAGE_FILTERS.slice(1).some(({ id }) => belongs(l, id)), l.name);
});
