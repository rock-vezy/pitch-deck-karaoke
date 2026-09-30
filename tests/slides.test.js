import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderSlide, esc } from '../slides.js';
import { DECKS } from '../decks.js';

test('esc escapes html', () => {
  assert.equal(esc(`<a href="x">'&'</a>`), '&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;');
});

test('every slide in every deck renders with its headline', () => {
  for (const d of DECKS) for (const s of d.slides) {
    const html = renderSlide(s);
    assert.match(html, new RegExp(`class="slide l-${s.layout}"`));
    assert.ok(html.includes(esc(s.headline)), `${d.id}: ${s.headline}`);
  }
});

test('images point at assets/<key>.jpg and remove themselves on error', () => {
  const html = renderSlide({ layout: 'image', headline: 'X', img: { key: 'k', prompt: 'p' } });
  assert.match(html, /src="assets\/k\.jpg"/);
  assert.match(html, /onerror="this\.remove\(\)"/);
});

test('chart renders one bar per value', () => {
  const html = renderSlide({ layout: 'chart', headline: 'X', chart: { type: 'bar', labels: ['a','b','c'], values: [1,2,3], y: 'y' } });
  assert.equal((html.match(/class="bar"/g) || []).length, 3);
});

test('unknown layout throws', () => {
  assert.throws(() => renderSlide({ layout: 'nope', headline: 'X' }), /Unknown layout: nope/);
});
