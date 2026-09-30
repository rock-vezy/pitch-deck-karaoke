import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createApi } from '../api.js';

function fakeFetch(body = [], status = 200) {
  const calls = [];
  const fn = async (url, opts) => {
    calls.push({ url, ...opts });
    return { ok: status < 300, status, json: async () => body, text: async () => (body == null ? '' : JSON.stringify(body)) };
  };
  fn.calls = calls;
  return fn;
}

test('returns null without config', () => {
  assert.equal(createApi({ url: '', key: '' }), null);
});

test('openRound posts to rounds and returns the row', async () => {
  const fetch = fakeFetch([{ id: 'r1' }]);
  const api = createApi({ url: 'https://x.supabase.co/', key: 'k', fetch });
  const row = await api.openRound('ABCD', 'Sam', 'CartPool');
  assert.equal(row.id, 'r1');
  const c = fetch.calls[0];
  assert.equal(c.url, 'https://x.supabase.co/rest/v1/rounds');
  assert.equal(c.method, 'POST');
  assert.equal(c.headers.apikey, 'k');
  assert.deepEqual(JSON.parse(c.body), { room: 'ABCD', presenter: 'Sam', deck_title: 'CartPool' });
});

test('vote upserts on round and voter', async () => {
  const fetch = fakeFetch(null, 201);
  const api = createApi({ url: 'https://x.supabase.co', key: 'k', fetch });
  await api.vote('r1', 'v1', 8);
  const c = fetch.calls[0];
  assert.match(c.url, /votes\?on_conflict=round_id,voter$/);
  assert.match(c.headers.Prefer, /resolution=merge-duplicates/);
  assert.deepEqual(JSON.parse(c.body), { round_id: 'r1', voter: 'v1', score: 8 });
});

test('latestRound asks for the newest round in the room', async () => {
  const fetch = fakeFetch([{ id: 'r9', status: 'open' }]);
  const api = createApi({ url: 'https://x.supabase.co', key: 'k', fetch });
  assert.equal((await api.latestRound('ABCD')).id, 'r9');
  assert.match(fetch.calls[0].url, /rounds\?room=eq\.ABCD&order=created_at\.desc&limit=1$/);
});

test('votes skips the request for no rounds', async () => {
  const fetch = fakeFetch();
  const api = createApi({ url: 'https://x.supabase.co', key: 'k', fetch });
  assert.deepEqual(await api.votes([]), []);
  assert.equal(fetch.calls.length, 0);
});

test('errors carry the status', async () => {
  const api = createApi({ url: 'https://x.supabase.co', key: 'k', fetch: fakeFetch({ message: 'no' }, 401) });
  await assert.rejects(api.latestRound('ABCD'), /401/);
});

test('an empty 200 reply (a changed vote) counts as success', async () => {
  const fetch = async () => ({ ok: true, status: 200, text: async () => '', json: async () => { throw new SyntaxError('Unexpected end of JSON input'); } });
  const api = createApi({ url: 'https://x.supabase.co', key: 'k', fetch });
  assert.equal(await api.vote('r1', 'v1', 6), null);
});
