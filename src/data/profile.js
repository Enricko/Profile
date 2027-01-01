// Everything about Enricko that the page says, apart from the projects, the
// hosted things and the tools, which have files of their own. The CVs are made from
// the same files: after a change here, run tools/cv.mjs.
import MADE from './cv.json' with { type: 'json' };

export const NAME = 'Enricko Putra Hartono';
export const EMAIL = 'enricko.putra028@gmail.com';

// The same facts twice, made by tools/cv.mjs. `rev` changes with every new version,
// because browsers and Cloudflare keep a CV for a month.
export const CVS = [
  { id: 'professional', name: 'Professional', file: '/cv/Enricko-Putra-Hartono-CV.pdf', text: 'Two calm pages, made for printing and job applications.' },
  { id: 'pixel', name: 'Pixel', file: '/cv/Enricko-Putra-Hartono-CV-Pixel.pdf', text: 'The same facts, drawn like this site.' },
].map((cv) => ({ ...cv, url: `${cv.file}?rev=${MADE.rev}`, preview: `/cv/${cv.id}.webp?rev=${MADE.rev}` }));

export const LINKS = {
  github: 'https://github.com/Enricko',
  linkedin: 'https://www.linkedin.com/in/enricko-putra-hartono-744646233/',
  saweria: 'https://saweria.co/Lufria',
};

// The page begins at the time it is in Yogyakarta and runs on from there (see
// schedule() in src/lib/night.js). These are the hours if it is 17:45 now, and
// after midnight they go on counting: 25.5 is half past one. What a `fixed` hour
// shows only happens then, and `after` is the earliest hour that suits a place.
export const PLACES = [
  { id: 'home', label: 'Start', hour: 17.75 },
  { id: 'about', label: 'About', hour: 19 },
  { id: 'experience', label: 'Experience', hour: 21 },
  { id: 'projects', label: 'Projects', hour: 22.5 },
  { id: 'hosted', label: 'Hosted', hour: 23.5, after: 19 },
  { id: 'skills', label: 'Stack', hour: 25.5 },
  { id: 'education', label: 'Education', hour: 28, fixed: true },
  { id: 'contributions', label: 'Open source', hour: 29.25, fixed: true },
  { id: 'contact', label: 'Contact', hour: 30, fixed: true },
  { id: 'end', label: 'End', hour: 31, fixed: true },
];

// Who I am, in a few sentences: first the short version, then the long one.
export const LEAD = 'I build fast systems for the web, the desktop and phones, and I run them on my own servers. AI coding tools are part of my day, and I review what they write.';
export const WORK = 'My work runs from a web desktop that is a single Rust file, to remote desktop hosts with little delay, video pipelines on the graphics card, and live numbers from real operations. I care about the system underneath as much as the screen on top, and I like dense, calm interfaces that respect the time of the person using them.';

// Only claims backed by this page: roles in JOBS, credentials in CERTIFICATES.
export const NUMBERS = [
  { value: '4+', label: 'years of experience' },
  { value: '20+', label: 'projects delivered' },
  { value: '4', label: 'companies' },
  { value: '5', label: 'certificates and awards' },
];

export const PILLARS = [
  { title: 'Web and APIs', text: 'Responsive web apps and the servers behind them, in Rust (Axum), React, TypeScript, FastAPI and Laravel.' },
  { title: 'Desktop and phones', text: 'Windows hosts that are one Rust file, native macOS apps in SwiftUI, and Flutter apps for both phones.' },
  { title: 'My own servers, live data', text: 'Small self-hosted Linux tools, remote desktop streams that adapt to the line, GPU video encoding, and live numbers over WebSocket.' },
];

// summary:    one plain sentence on what the work is.
// highlights: what was built or achieved. Only facts from the CV and public
//             repos; no invented numbers.
// freelance:  a remote freelance collaboration, not staff employment.
// island:     what stands on its island, see src/art/scenes/sea.js.
export const JOBS = [
  {
    title: 'Software Developer',
    company: 'PT. Binav Maju Sejahtera',
    location: 'Indonesia, remote',
    from: 'Aug 2022',
    to: 'now',
    island: 'harbour',
    summary: "AVTS is Binav's vessel tracking system: it shows ships' live positions on a map. I build it, plus the AI tools and servers behind the company's internal systems.",
    highlights: [
      'Built the AVTS app, streaming live vessel positions over WebSocket onto an interactive map with KML overlays',
      'Build AI systems that automate internal operational workflows',
      'Maintain the servers that keep these internal systems running',
    ],
    tags: ['Vessel tracking', 'WebSocket', 'AI systems', 'Servers'],
  },
  {
    title: 'Mobile Application Developer',
    company: 'Cetaphil',
    location: 'Jakarta, remote',
    from: 'Dec 2024',
    to: 'Jan 2026',
    freelance: true,
    island: 'store',
    summary: "Field app for Cetaphil's merchandising team, covering outlet visits, location checks and photo reports.",
    highlights: [
      'Geofenced GPS tracking that confirms staff are at the outlet they report from',
      'Offline photo capture: high-resolution photos sync to the Laravel backend once the device is back online',
      'In-app dashboards and GPS maps of outlet coverage',
    ],
    tags: ['Flutter', 'Laravel', 'GPS geofencing', 'Offline sync'],
  },
  {
    title: 'Mobile Application Developer',
    company: 'IGNICE',
    location: 'Yogyakarta, hybrid',
    from: 'Oct 2024',
    to: 'Dec 2024',
    freelance: true,
    island: 'board',
    summary: 'Sales coverage reporting: which outlets are covered, and how each region is doing against its targets.',
    highlights: [
      'Outlet coverage tracking modules for the mobile app',
      'Target dashboards for outlet and regional KPIs',
      'Automated, database-driven reports on regional distribution',
    ],
    tags: ['Mobile', 'Dashboards', 'KPI reports', 'MySQL'],
  },
  {
    title: 'Full-Stack Developer (Apprentice)',
    company: 'PT Lauwba Techno Indonesia',
    location: 'Yogyakarta',
    from: 'Jun 2022',
    to: 'Sep 2022',
    island: 'workshop',
    summary: 'Full-stack web apprenticeship, building web applications end to end, from the database to the interface.',
    highlights: [
      'Built full-stack web application features in PHP and Laravel',
      'Designed database schemas and integrated REST APIs',
    ],
    tags: ['PHP', 'Laravel', 'REST APIs', 'Databases'],
  },
];

export const SCHOOLS = [
  { school: 'Universitas AMIKOM Yogyakarta', degree: 'S1 Informatika (Jalur Profesional IT)', period: 'Jul 2023 to now', tags: ['Computer science', 'Application development', 'Web and systems'] },
  { school: 'SMKN 1 Bantul', degree: 'Rekayasa Perangkat Lunak (Software Engineering)', period: '2020 to 2023', tags: ['Software engineering', 'Algorithms', 'Databases'] },
];

const CODECADEMY = 'https://www.codecademy.com/profiles/chip9189126907/certificates/';
export const CERTIFICATES = [
  { id: 'dataslayer', title: 'Dataslayer National Competition', issuer: 'Institut Teknologi Telkom Purwokerto', issued: 'Jan 2025' },
  { id: 'backend', title: 'Back-End Engineer Career Path', issuer: 'Codecademy', issued: 'Jul 2024', url: `${CODECADEMY}810f53d14de24b938cc13c7c2af1e686`, image: '/certificates/backend-engineer.webp', size: [1000, 781] },
  { id: 'wdc', title: 'Web Development Competition 2024', issuer: 'Universitas Atma Jaya Yogyakarta', issued: 'Mar 2024', number: '395.18/SF-FTI/2024', image: '/certificates/wdc-2024.webp', size: [1000, 706] },
  { id: 'flask', title: 'Build Python Web Apps with Flask', issuer: 'Codecademy', issued: 'Mar 2024', url: `${CODECADEMY}5ee3bf2c187929001393af70`, image: '/certificates/flask.webp', size: [1000, 792] },
  { id: 'ml', title: 'Machine Learning & AI Fundamentals', issuer: 'Codecademy', issued: 'Nov 2023', url: `${CODECADEMY}5701108f64cd4a02981c161085ccc50e`, image: '/certificates/ml-ai-fundamentals.webp', size: [1000, 785] },
];
