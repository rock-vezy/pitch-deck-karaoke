import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

test('page is indexable', () => {
  assert.doesNotMatch(html, /noindex/i);
  assert.doesNotMatch(html, /name="robots"/i);
  assert.match(readFileSync(new URL('../robots.txt', import.meta.url), 'utf8'), /Allow: \//);
});

test('page has a meta description for search snippets', () => {
  assert.match(html, /<meta name="description" content="[^"]{50,160}">/);
});

test('footer credits RVezy with a followed link to the homepage', () => {
  const footer = html.match(/<footer class="credit">([\s\S]*?)<\/footer>/)?.[1] ?? '';
  assert.match(footer, /Brought to you by the marketing team at/);
  assert.match(footer, /<a href="https:\/\/www\.rvezy\.com\/"[^>]*>RVezy – RV Rental Marketplace<\/a>/);
  assert.doesNotMatch(footer, /nofollow|sponsored|ugc/);
});

test('slides default to 14 seconds', () => {
  const js = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
  assert.match(js, /\|\| 14\) \* 1000/);
});
