import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newGame, deal, completeTurn, crown } from '../game.js';

const D = (id, category) => ({ id, category });
const decks = [
  D('s1','startup'), D('s2','startup'), D('s3','startup'),
  D('c1','conspiracy'), D('c2','conspiracy'), D('c3','conspiracy'),
  D('b1','business'), D('b2','business'), D('b3','business'),
];
const cat = id => decks.find(d => d.id === id).category;
const seq = () => { let i = 0; return () => ((i++ * 0.37) % 1); };

test('newGame puts every deck in the pool', () => {
  const g = newGame(decks);
  assert.equal(g.pool.length, 9);
  assert.deepEqual(g.turns, []);
  assert.equal(g.winner, null);
});

test('deal gives one card per category when all are available', () => {
  const hand = deal(newGame(decks), decks, seq());
  assert.equal(hand.length, 3);
  assert.deepEqual(hand.map(cat).sort(), ['business','conspiracy','startup']);
});

test('deal fills from other categories when one runs out', () => {
  let g = newGame(decks);
  for (const id of ['s1','s2','s3']) g = completeTurn(g, 'x', id);
  const hand = deal(g, decks, seq());
  assert.equal(hand.length, 3);
  assert.equal(new Set(hand).size, 3);
  assert.ok(hand.every(id => cat(id) !== 'startup'));
});

test('deal returns fewer than 3 when the pool is small', () => {
  let g = newGame(decks);
  for (const id of ['s1','s2','s3','c1','c2','c3','b1','b2']) g = completeTurn(g, 'x', id);
  assert.deepEqual(deal(g, decks, seq()), ['b3']);
});

test('deal avoids given ids when enough others remain', () => {
  const g = newGame(decks);
  const first = deal(g, decks, seq());
  const second = deal(g, decks, seq(), first);
  assert.ok(second.every(id => !first.includes(id)));
});

test('deal reuses avoided ids only to fill a short hand', () => {
  let g = newGame(decks);
  for (const id of ['s1','s2','s3','c1','c2','c3','b1']) g = completeTurn(g, 'x', id);
  const hand = deal(g, decks, seq(), ['b2']);
  assert.deepEqual(hand.sort(), ['b2','b3']);
});

test('completeTurn removes the deck and records the presenter', () => {
  const g = completeTurn(newGame(decks), 'Sam', 'c2');
  assert.ok(!g.pool.includes('c2'));
  assert.deepEqual(g.turns, [{ presenter: 'Sam', deckId: 'c2', roundId: null }]);
});

test('crown toggles the winner', () => {
  let g = completeTurn(newGame(decks), 'Sam', 'c2');
  g = crown(g, 0);
  assert.equal(g.winner, 0);
  assert.equal(crown(g, 0).winner, null);
});

test('newGame gets a 4-letter room code', () => {
  assert.match(newGame(decks).room, /^[A-Z]{4}$/);
});

test('completeTurn keeps the voting round id', () => {
  const g = completeTurn(newGame(decks), 'Sam', 'c2', 'r1');
  assert.deepEqual(g.turns, [{ presenter: 'Sam', deckId: 'c2', roundId: 'r1' }]);
});
