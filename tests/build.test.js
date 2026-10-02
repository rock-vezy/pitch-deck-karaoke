import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { SITE_FILES, configSource, build } from '../scripts/build.mjs';
import { DECKS } from '../decks.js';

test('every site file exists', () => {
  for (const f of SITE_FILES) assert.ok(existsSync(f), f);
});

test('every image a deck uses is in assets/', () => {
  const missing = DECKS.flatMap(d => d.slides.filter(s => s.img).map(s => `assets/${s.img.key}.jpg`)).filter(p => !existsSync(p));
  assert.deepEqual(missing, []);
});

test('config is blank when no Supabase vars are given', () => {
  assert.match(configSource({}), /SUPABASE_URL = ''/);
});

test('config carries both Supabase vars when given', () => {
  const src = configSource({ SUPABASE_URL: 'https://x.supabase.co', SUPABASE_ANON_KEY: 'abc' });
  assert.match(src, /SUPABASE_URL = "https:\/\/x\.supabase\.co"/);
  assert.match(src, /SUPABASE_ANON_KEY = "abc"/);
});

test('config refuses only one of the two vars', () => {
  assert.throws(() => configSource({ SUPABASE_URL: 'https://x.supabase.co' }), /both/);
});

test('build copies the site and writes config, leaving dev files out', () => {
  const out = mkdtempSync(join(tmpdir(), 'pdk-'));
  build(out, { SUPABASE_URL: 'https://x.supabase.co', SUPABASE_ANON_KEY: 'abc' });
  assert.ok(existsSync(join(out, 'index.html')));
  assert.ok(existsSync(join(out, 'assets', 'cartpool-title.jpg')));
  assert.match(readFileSync(join(out, 'config.js'), 'utf8'), /x\.supabase\.co/);
  assert.ok(!existsSync(join(out, 'tests')));
  assert.ok(!existsSync(join(out, 'docs')));
});
