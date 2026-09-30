// Thin client for Supabase's REST API (PostgREST). No library needed.
export function createApi({ url, key, fetch = globalThis.fetch.bind(globalThis) }) {
  if (!url || !key) return null;
  const base = `${url.replace(/\/$/, '')}/rest/v1`;
  const auth = { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' };

  async function req(path, opts = {}) {
    const res = await fetch(`${base}/${path}`, { ...opts, headers: { ...auth, ...opts.headers } });
    const text = await res.text();
    if (!res.ok) throw new Error(`Supabase ${res.status}: ${text}`);
    return text ? JSON.parse(text) : null; // inserts, updates and closes can reply with no body
  }
  const post = (path, body, prefer) =>
    req(path, { method: 'POST', headers: { Prefer: prefer }, body: JSON.stringify(body) });

  return {
    async openRound(room, presenter, deckTitle) {
      const res = await fetch(`${base}/rounds`, {
        method: 'POST',
        headers: { ...auth, Prefer: 'return=representation' },
        body: JSON.stringify({ room, presenter, deck_title: deckTitle }),
      });
      if (!res.ok) throw new Error(`Supabase ${res.status}: ${await res.text()}`);
      return (await res.json())[0];
    },
    closeRound: id =>
      req(`rounds?id=eq.${id}`, { method: 'PATCH', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ status: 'closed' }) }),
    latestRound: room =>
      req(`rounds?room=eq.${encodeURIComponent(room)}&order=created_at.desc&limit=1`).then(r => r[0] ?? null),
    vote: (roundId, voter, score) =>
      post('votes?on_conflict=round_id,voter', { round_id: roundId, voter, score }, 'resolution=merge-duplicates,return=minimal'),
    votes: roundIds =>
      roundIds.length ? req(`votes?select=round_id,score&round_id=in.(${roundIds.join(',')})`) : Promise.resolve([]),
  };
}
