// Rank presenters by average judge score. Ties on the top average share the crown.
export function scoreboard(turns, votes) {
  const agg = {};
  for (const v of votes) {
    const a = (agg[v.round_id] ??= { sum: 0, count: 0 });
    a.sum += v.score;
    a.count++;
  }
  const rows = turns.map((t, turn) => {
    const a = agg[t.roundId] ?? { sum: 0, count: 0 };
    return { ...t, turn, count: a.count, avg: a.count ? a.sum / a.count : null };
  });
  rows.sort((a, b) => (b.avg ?? -1) - (a.avg ?? -1) || b.count - a.count || a.turn - b.turn);
  const top = rows[0]?.avg ?? null;
  return rows.map(r => ({ ...r, winner: top !== null && r.avg === top }));
}

export const fmt = avg => (avg == null ? '—' : avg.toFixed(1));
