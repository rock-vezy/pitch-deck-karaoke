// Assemble the public site into a folder (default _site/) and write config.js
// from SUPABASE_URL / SUPABASE_ANON_KEY. Tests, docs and dev tools stay out.
//   node scripts/build.mjs [outDir]
import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

export const SITE_FILES = [
  'index.html', 'styles.css', 'app.js', 'api.js', 'decks.js', 'game.js', 'scores.js', 'slides.js',
  'robots.txt', '.nojekyll', 'assets',
];

export function configSource(env) {
  const url = env.SUPABASE_URL ?? '', key = env.SUPABASE_ANON_KEY ?? '';
  if (Boolean(url) !== Boolean(key)) throw new Error('Set both SUPABASE_URL and SUPABASE_ANON_KEY, or neither.');
  return `// Written by scripts/build.mjs. Blank = play without phone voting.
export const SUPABASE_URL = ${url ? JSON.stringify(url) : "''"};
export const SUPABASE_ANON_KEY = ${key ? JSON.stringify(key) : "''"};
`;
}

export function build(out = '_site', env = process.env) {
  const config = configSource(env); // fail before touching the output folder
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  for (const f of SITE_FILES) cpSync(f, join(out, f), { recursive: true });
  writeFileSync(join(out, 'config.js'), config);
  return { out, voting: config.includes('https://') };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { out, voting } = build(process.argv[2] ?? '_site');
  console.log(`Built ${out}/ — phone voting ${voting ? 'ON' : 'OFF (no Supabase vars set)'}`);
}
