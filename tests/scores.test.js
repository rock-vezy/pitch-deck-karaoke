import { test } from 'node:test';
import assert from 'node:assert/strict';
import { scoreboard, fmt } from '../scores.js';

const turns = [
  { presenter: 'Sam', deckId: 'a', roundId: 'r1' },
  { presenter: 'Alex', deckId: 'b', roundId: 'r2' },
  { presenter: 'Jo', deckId: 'c', roundId: null },
];

test('ranks presenters by average score', () => {
  const rows = scoreboard(turns, [
    { round_id: 'r1', score: 6 }, { round_id: 'r1', score: 8 },
    { round_id: 'r2', score: 9 },
  ]);
  assert.deepEqual(rows.map(r => [r.presenter, r.avg, r.count]), [['Alex', 9, 1], ['Sam', 7, 2], ['Jo', null, 0]]);
  assert.deepEqual(rows.map(r => r.winner), [true, false, false]);
});

test('ties share the crown', () => {
  const rows = scoreboard(turns.slice(0, 2), [{ round_id: 'r1', score: 7 }, { round_id: 'r2', score: 7 }]);
  assert.ok(rows.every(r => r.winner));
});

test('nobody wins when there are no votes', () => {
  assert.ok(scoreboard(turns, []).every(r => !r.winner));
});

test('fmt shows one decimal or a dash', () => {
  assert.equal(fmt(7), '7.0');
  assert.equal(fmt(null), '—');
});
