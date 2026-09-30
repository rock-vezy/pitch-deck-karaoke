import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DECKS, STYLES } from '../decks.js';
import { CATEGORIES } from '../game.js';

const LAYOUTS = ['title','image','bignumber','chart','quad','redstring','timeline'];
const words = s => s.trim().split(/\s+/).length;

test('12 decks, 4 per category, unique ids', () => {
  assert.equal(DECKS.length, 12);
  for (const c of CATEGORIES) assert.equal(DECKS.filter(d => d.category === c).length, 4);
  assert.equal(new Set(DECKS.map(d => d.id)).size, 12);
});

for (const d of DECKS) {
  test(`deck ${d.id} is well formed`, () => {
    assert.ok(d.title && d.teaser);
    assert.equal(d.slides.length, 7);
    assert.equal(d.slides[0].layout, 'title');
    assert.equal(d.slides.filter(s => s.curveball).length, 1, 'exactly one curveball');
    for (const s of d.slides) {
      assert.ok(LAYOUTS.includes(s.layout), s.layout);
      assert.ok(words(s.headline) <= 5, `headline too long: ${s.headline}`);
      if (s.layout === 'image' || s.layout === 'title') assert.ok(s.img?.key && s.img?.prompt);
      if (s.layout === 'chart') assert.equal(s.chart.labels.length, s.chart.values.length);
      if (s.layout === 'redstring') assert.equal(s.notes.length, 4);
      if (s.layout === 'quad') assert.ok(s.axes.x.length === 2 && s.axes.y.length === 2 && s.dot);
      if (s.layout === 'timeline') assert.ok(s.points.length >= 2);
    }
  });
}

test('image keys are globally unique', () => {
  const keys = DECKS.flatMap(d => d.slides.filter(s => s.img).map(s => s.img.key));
  assert.equal(new Set(keys).size, keys.length);
});

test('every deck has its own style, and every style forbids text', () => {
  for (const d of DECKS) assert.match(STYLES[d.id] ?? '', /no text/i, d.id);
  assert.equal(new Set(Object.values(STYLES)).size, DECKS.length);
});
