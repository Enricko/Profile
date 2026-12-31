import test from 'node:test';
import assert from 'node:assert/strict';
import { stat } from 'node:fs/promises';
import { HOSTED } from '../data/hosted.js';
import { PROJECTS } from '../data/projects.js';
import { hostedAddress } from './hosted.js';

test('hostedAddress gives the link and a short label for an https address', () => {
  assert.deepEqual(hostedAddress('https://example.com'), { href: 'https://example.com/', label: 'example.com' });
  assert.deepEqual(hostedAddress('https://example.com/play/'), { href: 'https://example.com/play/', label: 'example.com/play' });
});

test('hostedAddress gives nothing to link to without a usable https address', () => {
  for (const url of [null, undefined, '', 'soon', 'example.com', 'http://example.com', 'javascript:alert(1)']) {
    assert.equal(hostedAddress(url), null, String(url));
  }
});

test('every hosted entry has what its card shows', () => {
  assert.ok(HOSTED.length > 0);
  for (const entry of HOSTED) {
    for (const field of ['id', 'name', 'category', 'summary']) {
      assert.ok(entry[field]?.trim(), `${entry.id ?? 'an entry'} needs ${field}`);
    }
    assert.ok(entry.image.alt.trim(), `${entry.id} needs a picture description`);
    assert.ok(entry.image.width > 0 && entry.image.height > 0, `${entry.id} needs its picture size`);
  }
});

test('a hosted entry is either online with an https address or marked as not yet with null', () => {
  for (const { id, url } of HOSTED) {
    assert.ok(url === null || hostedAddress(url), `${id} has an address that can't be opened: ${url}`);
  }
});

test('hosted ids are unique and none repeats a private project', () => {
  const ids = HOSTED.map((entry) => entry.id);
  assert.equal(new Set(ids).size, ids.length);
  const privateIds = new Set(PROJECTS.filter((p) => p.group === 'private').map((p) => p.id));
  assert.deepEqual(ids.filter((id) => privateIds.has(id)), []);
});

test('every hosted picture exists in public/', async () => {
  for (const { id, image } of HOSTED) {
    assert.match(image.src, /^\/previews\//, `${id} keeps its picture in public/previews/`);
    const file = await stat(new URL(`../../public${image.src}`, import.meta.url));
    assert.ok(file.isFile() && file.size > 0, `${image.src} should be a file`);
  }
});
