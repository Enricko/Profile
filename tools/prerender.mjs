// Puts the words of the page into dist/index.html, so that it can be read
// before any script has run, and by everything that never runs one.
import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const ROOT = path.join(import.meta.dirname, '..'), page = path.join(ROOT, 'dist/index.html'), server = path.join(ROOT, 'dist-ssr');
const { html } = await import(path.join(server, 'entry-server.js'));
const shell = readFileSync(page, 'utf8'), slot = '<div id="root"></div>';
if (!shell.includes(slot)) throw new Error('dist/index.html has no empty root to fill');
const words = html();
writeFileSync(page, shell.replace(slot, () => `<div id="root">${words}</div>`));
rmSync(server, { recursive: true });
console.log(`prerendered ${words.length} characters`);
