# Lufria, Enricko Putra Hartono

[Website: lufria.tech](https://lufria.tech)

Enricko Putra Hartono's portfolio, as pixel art. It starts on a roof in Yogyakarta at the time it is there right now, with Mount Merapi and Tugu Jogja in the light of that hour. As the page is scrolled the hours run on through the night, and it ends on the beach at sunrise. Built with React 19 and Vite 8, without any other runtime package.

## What is where

The hours below are for a visit at 17:45. Until Prambanan they depend on when the page begins (`schedule()` in `src/lib/night.js`), and the last three are always the same. `src/art/daylight.js` has the colors of every hour.

| Time | Place | Content |
| --- | --- | --- |
| now | A roof over the city | Introduction. The city is real data: one building a week, one window a day of the last year on GitHub |
| 19:00 | The attic | About |
| 21:00 | A sea chart | Experience. Every job is an island, and a ship sails from one to the next with the page |
| 22:30 | A shelf of games | Projects |
| 23:30 | An angkringan | Hosted: things anyone can open and use |
| 01:30 | The server racks | Stack |
| 04:00 | Prambanan | Education and certificates |
| 05:15 | Rice fields | Open source. Every plot is one day on GitHub |
| 06:00 | The south coast | Contact |

Visitors can change the weather, stop the pictures, and switch to plain letters. Everything works with a keyboard, without moving pictures (`prefers-reduced-motion`), and the words are in the page before any script runs.

## Run locally

```sh
npm ci
npm run dev -- --host 127.0.0.1 --port 5180
```

```sh
npm test
npm run lint
npm run build
```

`npm run build` writes the static files to `dist/`, with the words already in `index.html` (`tools/prerender.mjs`).

## Change the words

Everything the page says about jobs, schools, certificates and links is in `src/data/profile.js`. The others have files of their own:

- **A project:** `src/data/projects.js`, and a 72 x 48 picture for it in `src/art/covers.js` under the same id.
- **A hosted thing:** `src/data/hosted.js`, with its picture in `public/previews/`. While `url` is `null` the page says "Opening soon" and links nowhere.
- **A language or tool:** `src/data/tools.js`, with its official logo in `tools/logos`, then run `tools/logos.mjs`.

## The CVs

There are two, with the same facts: a professional one and a pixel one, both in `public/cv`. They are made from the files above, so after a change there run:

```sh
CHROME=/usr/bin/google-chrome node tools/cv.mjs
```

`npm test` fails while that is forgotten. What only a CV needs (phone number, spoken languages) is in `cv/facts.js`, and the two designs are `cv/professional.js` and `cv/pixel.js`. The tool complains if something no longer fits on its page.

## How the pictures are drawn

All pictures are code: functions in `src/art` that paint a small canvas, which the page shows three times as big. `src/components/Scene.jsx` puts one in the page, and `src/lib/ticker.js` moves the ones on screen at twelve frames a second. The weather is one layer over the whole page (`src/components/Weather.jsx`), above the pictures and below the words; a section marked `data-place="indoors"` only gets drips when it rains. The drawing tools and the letters come from [Pixel Year](https://github.com/Enricko/git-wrapper-pixel).

Lufria, the character on the page, comes from the drawings in `tools/mascots`. `tools/lufria.py` cuts them into head, arms, legs and tail where a pose needs it (walking, sitting with the back to you), puts the parts together again, shuts the mouth and makes them small: `src/art/lufria.json`. The mouth opens only when Lufria answers a click. `src/art/cat.js` says what Lufria does in which scene. The small ones that fall are the drawings themselves, `public/mascots.png`.

| Tool | Makes |
| --- | --- |
| `node tools/snapshot.mjs` | The saved GitHub calendar, shown until the live one arrives |
| `python3 tools/lufria.py`, `python3 tools/mascots.py` | Lufria in every pose, and the small ones that fall, from `tools/mascots` (need Pillow). With the path of a file, the first one also writes the poses for the room on my GitHub profile |
| `node tools/social.mjs` | The logo (`public/logo.svg`, `public/logo.png`), the tab icon, and the picture for shared links |
| `node tools/cv.mjs` | Both CVs and their previews (needs Chrome) |
| `node tools/logos.mjs` | `public/logos.png` from the official logos (needs Chrome) |
| `python3 tools/mascots.py` | `public/mascots.png` from the mascot pictures (needs Pillow) |
| `python3 tools/fonts.py` | The two pixel fonts (needs fonttools and brotli) |

## Profile visit count

On `lufria.tech` and `www.lufria.tech`, the shared total normally increments once per browser-tab session. Local and preview hosts only read the total. It does not measure unique people, and a blocked request, network failure, or service limit may miss a visit.

To check the total directly, open the [read-only counter response](https://countapi.mileshilliard.com/api/v1/get/lufria-tech-profile-visits) and read its `value`. No account or API key is needed.

## Deploy

Publish the contents of `dist/` with a static host. The current root `vercel.json` redirects every path to `https://lufria.tech`. If deploying this site on Vercel at `lufria.tech`, adjust that redirect first to avoid a redirect loop.
