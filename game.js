export const CATEGORIES = ['startup', 'conspiracy', 'business'];

const ROOM_LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; // no I or O, too easy to misread

export function roomCode(rng = Math.random) {
  return Array.from({ length: 4 }, () => ROOM_LETTERS[Math.floor(rng() * ROOM_LETTERS.length)]).join('');
}

export function newGame(decks, rng = Math.random) {
  return { room: roomCode(rng), pool: decks.map(d => d.id), turns: [], winner: null };
}

function shuffle(arr, rng) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Up to 3 cards: one per category where possible, then fill from the rest.
// `avoid` (e.g. the previous hand on a reshuffle) is used only if needed to fill.
export function deal(state, decks, rng = Math.random, avoid = []) {
  const catOf = id => decks.find(d => d.id === id).category;
  const fresh = shuffle(state.pool.filter(id => !avoid.includes(id)), rng);
  const stale = shuffle(state.pool.filter(id => avoid.includes(id)), rng);
  const hand = [];
  for (const cat of CATEGORIES) {
    const pick = fresh.find(id => catOf(id) === cat);
    if (pick) hand.push(pick);
  }
  for (const id of [...fresh, ...stale]) {
    if (hand.length >= 3) break;
    if (!hand.includes(id)) hand.push(id);
  }
  return hand;
}

export function completeTurn(state, presenter, deckId, roundId = null) {
  return {
    ...state,
    pool: state.pool.filter(id => id !== deckId),
    turns: [...state.turns, { presenter, deckId, roundId }],
  };
}

export function crown(state, turnIndex) {
  return { ...state, winner: state.winner === turnIndex ? null : turnIndex };
}
