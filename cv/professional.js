// The professional CV: two calm A4 pages, for printing and for applications.
import { anchor, esc } from './facts.js';

const STYLE = `
* { margin: 0; padding: 0; box-sizing: border-box; }
:root { --ink: #0f172a; --body: #334155; --muted: #5b687c; --accent: #155e75; --line: #e2e8f0; --side: #f1f5f9; }
body { width: 794px; font: 10.5px/1.5 'Helvetica Neue', 'Liberation Sans', Arial, sans-serif; color: var(--body); }
a { color: inherit; text-decoration: none; }
ul { list-style: none; }
.page { width: 794px; height: 1122px; overflow: hidden; display: flex; flex-direction: column; break-after: page; }
.page:last-child { break-after: auto; }
.whole { white-space: nowrap; }

header { padding: 40px 53px 20px; border-bottom: 3px solid var(--accent); }
h1, .again b { font-family: Georgia, 'Gelasio', serif; font-weight: 700; color: var(--ink); letter-spacing: 0.4px; }
h1 { font-size: 29px; line-height: 1.3; }
.role { margin-top: 2px; font-size: 12.5px; font-weight: 700; letter-spacing: 0.5px; color: var(--accent); }
.contact { display: flex; flex-wrap: wrap; gap: 4px 20px; margin-top: 9px; font-size: 9.8px; color: var(--muted); }
.contact li { display: flex; align-items: center; gap: 7px; }
.contact li::before { content: ''; width: 5px; height: 5px; border-radius: 50%; background: var(--accent); }
.again { display: flex; justify-content: space-between; align-items: baseline; padding: 32px 53px 11px; color: var(--muted); font-size: 9.8px; }
.again b { font-size: 16px; }

.columns { flex: 1; display: flex; min-height: 0; }
main { flex: 1; padding: 20px 30px 0 53px; }
aside { width: 262px; padding: 20px 40px 0 28px; background: var(--side); border-left: 1px solid var(--line); }
h2 { display: flex; align-items: center; gap: 9px; margin: 15px 0 7px; font-size: 13px; line-height: 1.3; font-weight: 700; letter-spacing: 0.3px; color: var(--ink); }
h2:first-child { margin-top: 0; }
h2::after { content: ''; flex: 1; height: 1px; background: #cbd5e1; }
h3 { font-size: 11.5px; line-height: 1.4; font-weight: 700; color: var(--ink); }
.at { font-weight: 700; color: var(--accent); }
.when { font-size: 9.5px; color: var(--muted); }
.job, .school { margin-bottom: 10px; }
.summary { margin-bottom: 4px; }
.ticks { margin-top: 2px; }
/* nothing here may be positioned: it would be painted, and so read, after all the rest */
.ticks li { display: flex; line-height: 1.42; }
.ticks li::before { content: ''; flex: none; width: 4px; height: 4px; margin: 5.5px 7px 0 2px; border-radius: 50%; background: var(--accent); }

.skill { margin-bottom: 7px; }
.skill h3, .cert h3 { font-size: 10px; }
.skill ul { display: flex; flex-wrap: wrap; gap: 3px 4px; margin-top: 2px; }
.skill li { padding: 1px 6px; font-size: 9px; background: #fff; border: 1px solid #d8e0ea; border-radius: 3px; }
.cert { margin-bottom: 6px; font-size: 9.5px; line-height: 1.4; }
.cert .when { font-size: 9px; }
.spoken { font-size: 9.8px; }
.spoken b { color: var(--ink); }

.projects { flex: 1; padding: 20px 53px 0; font-size: 11px; line-height: 1.55; }
.projects h2 { margin-bottom: 12px; }
.projects h3 { font-size: 12.5px; }
.grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px 36px; }
.grid.three { grid-template-columns: repeat(3, 1fr); gap: 24px; }
.grid > .lead { grid-column: 1 / -1; }
.kind { font-weight: 700; color: var(--accent); }
.project p, .project .ticks { margin-top: 3px; }
.project .made { font-size: 10px; color: var(--muted); }
.project .links { display: flex; flex-wrap: wrap; gap: 0 16px; font-size: 10px; color: var(--accent); }
.projects h2:not(:first-child) { margin-top: 34px; }
`;

const ticks = (list) => (list.length ? `<ul class="ticks">${list.map((h) => `<li>${esc(h)}</li>`).join('')}</ul>` : '');

/** "1-click" stays on one line. */
const whole = (s) => s.replace(/\b\d+-\w+/g, '<span class="whole">$&</span>');

const project = (p, lead) => `<article class="project${lead ? ' lead' : ''}"><h3>${esc(p.name)}</h3><div class="kind">${esc(p.kind)}</div><p>${whole(esc(p.text))}</p>${ticks(p.highlights)}
  <p class="made">Built with ${esc(p.tags.join(', '))}</p>${p.links.length ? `<div class="links">${p.links.map((l) => anchor(l)).join('')}</div>` : ''}</article>`;

/** fonts: a style sheet with the font the name is set in. */
export const professional = (f, fonts) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>${esc(f.name)}, CV</title><style>${fonts}${STYLE}</style></head><body>
<div class="page">
  <header><h1>${esc(f.name)}</h1><div class="role">${esc(f.role)}</div><ul class="contact">${f.contact.map((c) => `<li>${anchor(c)}</li>`).join('')}</ul></header>
  <div class="columns">
    <main>
      <h2>Profile</h2>
      <p class="summary">${esc(f.lead)}</p><p>${esc(f.work)}</p>
      <h2>Experience</h2>
      ${f.jobs.map((j) => `<article class="job"><h3>${esc(j.title)}</h3><div><span class="at">${esc(j.company)}</span>, ${esc(j.where)}</div><div class="when">${esc(j.when)}</div><p>${esc(j.text)}</p>${ticks(j.highlights)}</article>`).join('\n      ')}
      <h2>Education</h2>
      ${f.schools.map((s) => `<article class="school"><h3>${esc(s.name)}</h3><div class="at">${esc(s.degree)}</div><div class="when">${esc(s.when)}</div>${s.original ? `<p>${esc(s.original)}</p>` : ''}</article>`).join('\n      ')}
    </main>
    <aside>
      <h2>Skills</h2>
      ${f.skills.map(({ label, items }) => `<div class="skill"><h3>${esc(label)}</h3><ul>${items.map((i) => `<li>${esc(i.name)}</li>`).join(' ')}</ul></div>`).join('\n      ')}
      <h2>Certificates and awards</h2>
      ${f.certificates.map((c) => `<div class="cert"><h3>${anchor({ url: c.url, text: c.title })}</h3><div>${esc(c.issuer)}</div><div class="when">${esc(c.issued)}${c.number ? `, number ${esc(c.number)}` : ''}</div></div>`).join('\n      ')}
      <h2>Languages</h2>
      ${f.spoken.map((l) => `<p class="spoken"><b>${esc(l.name)}</b>, ${esc(l.level.toLowerCase())}</p>`).join('\n      ')}
    </aside>
  </div>
</div>
<div class="page">
  <div class="again"><b>${esc(f.name)}</b><span>CV, page 2 of 2</span></div>
  <div class="projects">
    ${f.projects.map(({ label, items }, i) => `<h2>${i ? esc(label) : 'Projects'}</h2><div class="grid${items.length === 3 ? ' three' : ''}">${items.map((p) => project(p, p.highlights.length > 0)).join('\n    ')}</div>`).join('\n    ')}
  </div>
</div>
</body></html>`;
