// The pixel CV: the same facts on the site's night. An A4 page is 630 x 891 pixels
// here, three to a millimeter, and letters and pictures share that one grid.
import { Canvas, mix } from '../src/art/canvas.js';
import { portrait, sitting, sleeping } from '../src/art/cat.js';
import { cover } from '../src/art/covers.js';
import { outline } from '../src/art/icons.js';
import { tree } from '../src/art/places.js';
import { SKIES, moon, sky, starfield, twinkle } from '../src/art/scenery.js';
import { home } from '../src/art/scenes/home.js';
import { sea } from '../src/art/scenes/sea.js';
import { anchor, esc } from './facts.js';

export const PAGE = { w: 630, h: 891 };
const TOP = 196, BAR = 40, SEA = 150, RACK = 196;

const STYLE = `
* { margin: 0; padding: 0; box-sizing: border-box; font-weight: 400; }
:root { --ink: #1a1233; --soft: #574a78; --paper: #fff3e0; --lamp: #ffc94d; --sea: #155a73; }
body { width: ${PAGE.w}px; font: 10px/13px 'Lufria Pixel'; color: var(--ink); text-rendering: geometricPrecision; }
a { color: inherit; text-decoration: none; }
ul { list-style: none; }
img, svg { display: block; }
.page { position: relative; width: ${PAGE.w}px; height: ${PAGE.h}px; overflow: hidden; background: var(--paper); break-after: page; }
.page:last-child { break-after: auto; }
.page > img { position: absolute; }
h1, h2, h3 { font-family: 'Lufria Pixel Title'; }
h2 { display: flex; align-items: center; gap: 8px; font-size: 20px; line-height: 24px; }
h2::after { content: ''; flex: 1; height: 2px; margin-top: 4px; background: repeating-linear-gradient(90deg, #d9a877 0 4px, transparent 4px 8px); }
h3 { font-size: 20px; line-height: 20px; }

h1 { position: absolute; left: 24px; top: 16px; font-size: 40px; line-height: 44px; color: #fff; }
h1 span { display: block; color: var(--lamp); }
.role { position: absolute; left: 24px; top: 110px; color: #fff0b8; }
.contact { position: absolute; left: 0; right: 0; top: ${TOP}px; height: ${BAR}px; padding: 6px 24px 0; display: flex; flex-wrap: wrap; align-content: flex-start; gap: 1px 20px; background: var(--ink); color: #fff3e0; }
.contact li { display: flex; align-items: center; gap: 6px; height: 14px; }
.contact svg { fill: var(--lamp); }

.one { position: absolute; left: ${SEA + 18}px; right: 24px; top: ${TOP + BAR + 10}px; }
.numbers { display: flex; justify-content: space-between; margin: 6px 0 8px; padding: 3px 8px 5px; background: #f6dfba; }
.numbers b { color: #9a3b1f; }
.job { margin-top: 10px; }
.job:nth-of-type(1) { margin-top: 2px; }
.schools { display: flex; justify-content: space-between; margin-top: 3px; }
.one h2:not(:first-child) { margin-top: 12px; }
.numbers + h2 { margin-top: 8px !important; }
.at { color: var(--sea); }
.when { color: var(--soft); }
/* not positioned: that would be painted, and so read, after all the rest */
.ticks li { display: flex; }
.ticks li::before { content: ''; flex: none; width: 4px; height: 4px; margin: 5px 6px 0 1px; background: #d9702f; }

.two { position: absolute; left: 18px; width: ${PAGE.w - RACK - 32}px; top: 10px; }
.two h2:not(:first-child) { margin-top: 8px; }
.project { display: grid; grid-template-columns: 78px 1fr; gap: 0 10px; margin-top: 6px; }
.project h3 { line-height: 20px; }
.case { align-self: start; width: 78px; padding: 3px 3px 7px; background: linear-gradient(var(--ink) 54px, #b5754f 54px 55px, #8a4f3c 55px); }
.case img { width: 72px; height: 48px; }
.project .kind { color: var(--sea); }
.project .more { color: var(--soft); }
.project .more a { color: #9a3b1f; }

.rack { position: absolute; right: 0; top: 0; width: ${RACK}px; height: 100%; padding: 12px 12px 0; background: #0e131d; box-shadow: inset 2px 0 #3a4a63, inset 6px 0 #1a2231; color: #fff3e0; }
.rack h2 { color: var(--lamp); }
.rack h2:not(:first-child) { margin-top: 9px; }
.rack h2::after { background: repeating-linear-gradient(90deg, #3a4a63 0 4px, transparent 4px 8px); }
.slots { display: grid; grid-template-columns: 1fr 1fr; gap: 2px; margin-top: 3px; }
.slots li { display: flex; align-items: center; gap: 5px; height: 26px; padding: 0 2px; line-height: 11px; background: #232d42; box-shadow: inset 0 1px #3a4a63, inset 0 -1px #151c2b; }
.slots img { flex: none; width: 24px; height: 24px; }
.card { margin-top: 5px; line-height: 12px; }
.card b { color: #fff; }
.card p { color: #b5c3dc; }
.cat { position: absolute; left: 6px; right: 0; bottom: 0; height: 39px; background: linear-gradient(transparent 31px, #e0a273 31px 32px, #b5754f 32px); }
.cat img { width: 46px; height: 20px; margin: 11px 0 0 72px; }
`;

const icon = (name) => { const { w, h, d } = outline(name); return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true"><path d="${d}"/></svg>`; };
const ticks = (list) => `<ul class="ticks">${list.map((h) => `<li>${esc(h)}</li>`).join('')}</ul>`;

/** Pixel Year has no cover on the site's shelf, so it gets one here. */
function pixelYear(c) {
  sky(c, SKIES.night, 44);
  moon(c, 17, 13, 7);
  for (const [x, y] of [[36, 6], [30, 18], [64, 30], [8, 29], [45, 12]]) c.dot(x, y, '#fff4d6');
  tree(c, 55, 42, 13, { tones: ['#b8487e', '#f07aa6', '#ffc2d6'], trunk: '#4a2c50', seed: 4 });
  c.rect(0, 41, 72, 7, '#2f7350').rect(0, 41, 72, 1, '#6fbf7a');
  sitting(c, 24, 45, 1);
}

/** Every picture but the sea, which needs to know where the jobs are. */
export function pictures(facts, weeks) {
  const make = (w, h, draw) => { const c = new Canvas(w, h); draw(c); return c; };
  const covers = facts.projects.flatMap((g) => g.items).map(({ id }) => [id, make(72, 48, id === 'pixel-year' ? pixelYear : (c) => cover(id)().paint(c, 2.6))]);
  return {
    roof: make(PAGE.w, TOP, (c) => home(c.w, c.h, { weeks }).paint(c, 2.6, { hour: 17.75 })),
    portrait: make(108, 104, (c) => {
      const inner = make(96, 92, (k) => { sky(k, SKIES.dusk, 92); twinkle(k, starfield(96, 64, 6, 70), 1, '#ffe9d6', '#a07fc0'); portrait(k, 0, -4, 0); });
      c.rect(0, 0, 108, 104, '#1a1233').rect(1, 1, 106, 102, '#c98d4a').rect(1, 1, 106, 1, '#ffe0a0').rect(1, 1, 1, 102, '#ffe0a0').rect(5, 5, 98, 94, '#8a4f3c').paste(inner, 6, 6);
    }),
    cat: make(46, 20, (c) => sleeping(c, 23, 20, 0)),
    ...Object.fromEntries(covers),
  };
}

/** The sea beside the jobs; middles: how far down each job's middle is. */
export function chart(facts, middles) {
  const w = SEA, h = PAGE.h - TOP - BAR, c = new Canvas(w, h);
  const stops = middles.map((y, i) => ({ kind: facts.jobs[i].island, side: i % 2 ? -1 : 1, r: 36, y: Math.round(y), x: Math.round(w / 2 + (i % 2 ? -1 : 1) * 14) }));
  sea(w, h, { stops, from: 112, sign: false }).paint(c, 2.2, { to: h - 16, still: true });
  for (let y = 0; y < h; y++) c.rect(w - 2, y, 1, 1, mix('#0c2340', '#4d7ea3', 0.6)).rect(w - 1, y, 1, 1, '#1a1233');
  return c;
}

/** src: the picture of a name, as the address of an image; logo: the same for a tool. */
export const pixel = (f, fonts, src) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>${esc(f.name)}, pixel CV</title><style>${fonts}${STYLE}</style></head><body>
<div class="page">
  <img src="${src('roof')}" alt="Yogyakarta at sunset in pixels: Mount Merapi, Tugu Jogja and a white cat-fox on a roof." style="left:0;top:0;width:${PAGE.w}px;height:${TOP}px">
  <h1>Enricko Putra <span>Hartono</span></h1>
  <p class="role">${esc(f.role)}</p>
  <ul class="contact">${f.contact.map((c) => `<li>${icon(c.icon)}${anchor(c)}</li>`).join('')}</ul>
  <img id="sea" alt="" style="left:0;top:${TOP + BAR}px;width:${SEA}px;height:${PAGE.h - TOP - BAR}px">
  <img src="${src('portrait')}" alt="Lufria, a white cat-fox with a red scarf." style="left:${(SEA - 108) / 2 - 1}px;top:${TOP + BAR + 12}px;width:108px;height:104px">
  <main class="one">
    <h2>Profile</h2>
    <p>${esc(f.lead)}</p>
    <p class="numbers">${f.numbers.map((n) => `<span><b>${esc(n.value)}</b> ${esc(n.label)}</span>`).join(' ')}</p>
    <h2>Experience</h2>
    ${f.jobs.map((j) => `<article class="job"><h3>${esc(j.title)}</h3><p><span class="at">${esc(j.company)}</span>, ${esc(j.where)}. <span class="when">${esc(j.when)}</span></p><p>${esc(j.text)}</p>${ticks(j.highlights)}</article>`).join('\n    ')}
    <h2>Education</h2>
    <div class="schools">${f.schools.map((s) => `<div><p>${esc(s.name)}</p><p class="at">${esc(s.degree)}</p><p class="when">${esc(s.when)}</p></div>`).join('')}</div>
  </main>
</div>
<div class="page">
  <main class="two">
    ${f.projects.map(({ label, items }, i) => `<h2>${i ? esc(label) : 'Projects'}</h2>${items.map((p) => `<article class="project"><div class="case"><img src="${src(p.id)}" alt=""></div><div><h3>${esc(p.name)}</h3><p>${esc(p.text)}</p><p class="more">${esc(p.tags.join(', '))}${p.links.length ? `<br>${p.links.map((l) => anchor(l)).join(', ')}` : ''}</p></div></article>`).join('\n    ')}`).join('\n    ')}
  </main>
  <aside class="rack">
    <h2>Skills</h2>
    <ul class="slots">${f.skills.flatMap((g) => g.items).map((s) => `<li><img data-logo="${esc(s.icon)}" alt="">${esc(s.name)}</li>`).join(' ')}</ul>
    <h2>Certificates</h2>
    ${f.certificates.map((c) => `<div class="card"><b>${anchor({ url: c.url, text: c.title })}</b><p>${esc(c.issuer)}, ${esc(c.issued).replace(' ', '&nbsp;')}</p></div>`).join('\n    ')}
    <h2>Languages</h2>
    ${f.spoken.map((l) => `<div class="card"><b>${esc(l.name)}</b><p>${esc(l.level)}</p></div>`).join('\n    ')}
    <div class="cat"><img src="${src('cat')}" alt=""></div>
  </aside>
</div>
</body></html>`;
