import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('page tells search engines not to index it', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(html, /<meta name="robots" content="noindex, nofollow/);
});

test('slides default to 14 seconds', () => {
  const js = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  assert.match(js, /\|\| 14\) \* 1000/);
});
