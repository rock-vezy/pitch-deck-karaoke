// Check a real Supabase project end to end with the app's own client.
//   SUPABASE_URL=... SUPABASE_ANON_KEY=... node scripts/smoke.mjs
// Writes one test round under room "QA-SMOKE" (real games use 4-letter codes, so it never collides).
import { createApi } from '../api.js';

const api = createApi({ url: process.env.SUPABASE_URL, key: process.env.SUPABASE_ANON_KEY });
if (!api) { console.error('Set SUPABASE_URL and SUPABASE_ANON_KEY.'); process.exit(2); }

let failed = 0;
const expect = async (name, fn) => {
  try { await fn(); console.log('PASS', name); } catch (e) { failed++; console.log('FAIL', name, '—', e.message); }
};
const rejects = async (p, code) => {
  try { await p; } catch (e) { if (String(e.message).includes(code)) return; throw e; }
  throw new Error(`expected a ${code} rejection`);
};

const round = await api.openRound('QA-SMOKE', 'Smoke Test', 'CartPool');
await expect('round opens', async () => { if (round?.status !== 'open') throw new Error(JSON.stringify(round)); });
await expect('latest round is found', async () => { if ((await api.latestRound('QA-SMOKE'))?.id !== round.id) throw new Error('not latest'); });
await expect('vote counts', () => api.vote(round.id, 'smoke-a', 8));
await expect('vote can change', () => api.vote(round.id, 'smoke-a', 6));
await expect('score 11 is rejected', () => rejects(api.vote(round.id, 'smoke-b', 11), '23514'));
await expect('round closes', () => api.closeRound(round.id));
await expect('late vote is blocked', () => rejects(api.vote(round.id, 'smoke-c', 9), '42501'));
await expect('only the changed vote remains', async () => {
  const v = await api.votes([round.id]);
  if (v.length !== 1 || v[0].score !== 6) throw new Error(JSON.stringify(v));
});
console.log(failed ? `${failed} check(s) failed` : 'All checks passed');
process.exit(failed ? 1 : 0);
