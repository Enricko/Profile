// What both CVs say. Nearly all of it is what the page says (src/data); only what
// belongs on a CV and not on the page is written here.
import { createHash } from 'node:crypto';
import { CERTIFICATES, EMAIL, JOBS, LEAD, LINKS, NAME, NUMBERS, SCHOOLS, WORK } from '../src/data/profile.js';
import { HOSTED } from '../src/data/hosted.js';
import { PROJECTS, PROJECT_FILTERS } from '../src/data/projects.js';
import { LANGUAGES, LANGUAGE_FILTERS, TOOLS, TOOL_GROUPS, belongs } from '../src/data/tools.js';

const PHONE = '+62 877-6097-0518';
const SPOKEN = [{ name: 'Indonesian', level: 'Native' }, { name: 'English', level: 'Professional working proficiency' }];
const IN_ENGLISH = { 'S1 Informatika (Jalur Profesional IT)': 'Bachelor of Informatics, IT professional track' };
// what the Hosted section leaves out: how the thing is made, and where its code is
const MADE = { 'pixel-year': { tags: ['JavaScript', 'Node.js', 'Canvas'], code: 'https://github.com/Enricko/git-wrapper-pixel' } };

const period = (from, to) => `${from} – ${to === 'now' ? 'Present' : to}`;
const bare = (url) => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
const link = (url) => url && { url, text: bare(url) };

const project = (p) => ({ id: p.id, name: p.name, kind: p.category, text: p.summary, highlights: p.highlights ?? [], tags: p.tags, links: [link(p.links.live), link(p.links.code)].filter(Boolean) });
const hosted = HOSTED.filter((h) => h.url).map((h) => project({ ...h, highlights: [], tags: MADE[h.id].tags, links: { live: h.url, code: MADE[h.id].code } }));
const of = (group) => PROJECTS.filter((p) => p.group === group).map(project);
const open = of('public');
open.splice(3, 0, ...hosted);

// every language once, under the first filter of the page it belongs to
const left = new Set(LANGUAGES), languages = LANGUAGE_FILTERS.filter((f) => f.id !== 'all').map(({ id, label }) => {
  const items = [...left].filter((l) => belongs(l, id));
  for (const l of items) left.delete(l);
  return { label, items };
});

export const FACTS = {
  name: NAME,
  role: 'Software Engineer · Web, Mobile & Desktop',
  contact: [
    { icon: 'phone', text: PHONE, url: `tel:${PHONE.replace(/[^+\d]/g, '')}` },
    { icon: 'mail', text: EMAIL, url: `mailto:${EMAIL}` },
    { icon: 'globe', ...link('https://lufria.tech') },
    { icon: 'github', ...link(LINKS.github) },
    { icon: 'linkedin', ...link(LINKS.linkedin) },
    { icon: 'pin', text: 'Yogyakarta, Indonesia' },
  ],
  lead: LEAD,
  work: WORK,
  numbers: NUMBERS,
  jobs: JOBS.map((j) => ({ title: j.title + (j.freelance ? ' (Freelance)' : ''), company: j.company, where: j.location, when: period(j.from, j.to), text: j.summary, highlights: j.highlights, island: j.island })),
  projects: [{ label: PROJECT_FILTERS[1].label, items: open }, { label: PROJECT_FILTERS[2].label, items: of('private') }],
  skills: [...languages, ...TOOL_GROUPS.map(({ label, categories }) => ({ label, items: TOOLS.filter((t) => categories.includes(t.category)) }))].map(({ label, items }) => ({ label, items: items.map(({ name, icon }) => ({ name, icon })) })),
  schools: SCHOOLS.map((s) => ({ name: s.school, degree: IN_ENGLISH[s.degree] ?? s.degree, original: IN_ENGLISH[s.degree] ? s.degree : null, when: period(...s.period.split(' to ')), about: s.tags.join(', ').replace(/^(.)(.*)$/, (_, a, b) => a + b.toLowerCase()) })),
  certificates: CERTIFICATES.map(({ title, issuer, issued, number, url }) => ({ title, issuer, issued, number, url })),
  spoken: SPOKEN,
};

/** Changes with the facts, so that a test can tell when the CVs are out of date. */
export const STAMP = createHash('sha256').update(JSON.stringify(FACTS)).digest('hex').slice(0, 12);

/** Text for HTML. */
export const esc = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
export const anchor = ({ url, text }, inner = esc(text)) => (url ? `<a href="${esc(url)}">${inner}</a>` : `<span>${inner}</span>`);
