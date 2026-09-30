# Pitch Deck Karaoke Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A shareable web page where a presenter is dealt 3 pitch cards, picks one, and must improvise over 7 auto-advancing, image-heavy slides at 21 seconds each; judges pick a winner at the end.

**Architecture:** Static site of plain ES modules, with no build step. Pure game logic (`game.js`) and slide rendering (`slides.js`) are unit-tested with Node's built-in test runner. `app.js` wires screens and the timer to the DOM. Deck content lives in `decks.js` as data. Images are pre-generated with Higgsfield, stored as JPEGs in `assets/`, and published as supporting files of a claude.ai Artifact.

**Tech Stack:** HTML/CSS/vanilla JS (ES modules), Node 24 `node:test`, Higgsfield MCP (image generation), ffmpeg (resize), claude.ai Artifact publishing.

## Global Constraints

- 9 decks, exactly 3 per category: `startup`, `conspiracy`, `business`.
- 7 slides per deck, 21 seconds per slide, auto-advance, no pause, no back. `Esc` aborts, and the deck returns to the pool.
- No repeats in a session. Judging can start after any number of turns (headcount unknown).
- Winner is chosen by the judges; the app only shows a recap and a visual crown. No scoring.
- Minimal text: headlines are ≤ 5 words; bullets are not used.
- Countdown counter in the bottom-right of every slide; red and pulsing for the last 5 s. Slide count (n/7) and a progress bar also appear.
- Visual vibe: goofy early-2000s clip art / Encarta-era encyclopedia. Images contain no text.
- Office safe: no politics, religion, real people, real companies, sex, violence, health scares, punching down.
- Never show a broken or placeholder image: a missing image is removed, not stubbed (Rock's "blank over wrong" rule).
- `localStorage` is best-effort only; every access is wrapped in try/catch.
- Project root: `/Users/rocktrembath/Documents/Claude/pitch-deck-karaoke` (all paths below are relative to it).

## File Structure

| File | Responsibility |
|---|---|
| `package.json` | `"type": "module"` + `test` script |
| `game.js` | Pure session logic: pool, deal, turns, crown |
| `decks.js` | Deck data + shared image style prompt |
| `slides.js` | Pure `renderSlide()` → HTML string per layout; `esc()` |
| `app.js` | Screens, timer, keyboard, persistence (DOM only) |
| `styles.css` | Stage, category themes, timer, screens |
| `index.html` | Page shell, fonts, mounts `app.js` |
| `scripts/manifest.js` | Prints every `{key, prompt}` image job from `decks.js` |
| `assets/*.jpg` | Generated images, 768px wide |
| `tests/*.test.js` | Unit tests |

---

### Task 1: Scaffold + game logic

**Files:**
- Create: `package.json`, `game.js`, `tests/game.test.js`, `.gitignore`

**Interfaces:**
- Produces:
  - `CATEGORIES: string[]` = `['startup','conspiracy','business']`
  - `newGame(decks) → {pool: string[], turns: {presenter, deckId}[], winner: number|null}`
  - `deal(state, decks, rng = Math.random, avoid: string[] = []) → string[]` (≤3 deck ids)
  - `completeTurn(state, presenter, deckId) → state`
  - `crown(state, turnIndex) → state` (the same index again un-crowns)

- [ ] **Step 1: Init repo and package**

```bash
cd /Users/rocktrembath/Documents/Claude/pitch-deck-karaoke && git init
```

`package.json`:
```json
{
  "name": "pitch-deck-karaoke",
  "private": true,
  "type": "module",
  "scripts": { "test": "node --test tests/" }
}
```

`.gitignore`:
```
raw/
.DS_Store
```

- [ ] **Step 2: Write the failing tests** — `tests/game.test.js`

```js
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
  assert.deepEqual(g.turns, [{ presenter: 'Sam', deckId: 'c2' }]);
});

test('crown toggles the winner', () => {
  let g = completeTurn(newGame(decks), 'Sam', 'c2');
  g = crown(g, 0);
  assert.equal(g.winner, 0);
  assert.equal(crown(g, 0).winner, null);
});
```

- [ ] **Step 3: Run to verify failure**

Run: `npm test`
Expected: FAIL (`Cannot find module '../game.js'`).

- [ ] **Step 4: Implement** — `game.js`

```js
export const CATEGORIES = ['startup', 'conspiracy', 'business'];

export function newGame(decks) {
  return { pool: decks.map(d => d.id), turns: [], winner: null };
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

export function completeTurn(state, presenter, deckId) {
  return {
    ...state,
    pool: state.pool.filter(id => id !== deckId),
    turns: [...state.turns, { presenter, deckId }],
  };
}

export function crown(state, turnIndex) {
  return { ...state, winner: state.winner === turnIndex ? null : turnIndex };
}
```

- [ ] **Step 5: Run to verify pass**

Run: `npm test`
Expected: 8 tests pass.

- [ ] **Step 6: Commit**

```bash
git add -A && git commit -m "feat: game session logic (deal, turns, crown)"
```

---

### Task 2: Deck content + validation

**Files:**
- Create: `decks.js`, `tests/decks.test.js`, `scripts/manifest.js`

**Interfaces:**
- Consumes: `CATEGORIES` from `game.js`
- Produces:
  - `STYLE: string`: appended to every image prompt
  - `DECKS: Deck[]`, where `Deck = {id, category, title, teaser, slides: Slide[]}`
  - `Slide = {layout, headline, sub?, img?: {key, prompt}, number?, chart?: {type:'bar'|'line', labels, values, y}, axes?: {x:[lo,hi], y:[lo,hi]}, dot?: {label, x, y}, notes?: string[4], points?: {when, what}[], curveball?: true}`
  - Layouts: `title | image | bignumber | chart | quad | redstring | timeline`
  - Image files resolve to `assets/<key>.jpg`

- [ ] **Step 1: Write the failing test** — `tests/decks.test.js`

```js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DECKS, STYLE } from '../decks.js';
import { CATEGORIES } from '../game.js';

const LAYOUTS = ['title','image','bignumber','chart','quad','redstring','timeline'];
const words = s => s.trim().split(/\s+/).length;

test('9 decks, 3 per category, unique ids', () => {
  assert.equal(DECKS.length, 9);
  for (const c of CATEGORIES) assert.equal(DECKS.filter(d => d.category === c).length, 3);
  assert.equal(new Set(DECKS.map(d => d.id)).size, 9);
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

test('style forbids text in images', () => {
  assert.match(STYLE, /no text/i);
});
```

- [ ] **Step 2: Run to verify failure**

Run: `npm test`
Expected: FAIL (`Cannot find module '../decks.js'`).

- [ ] **Step 3: Implement** — `decks.js`

```js
export const STYLE =
  'early-2000s clip art illustration in the style of glossy Microsoft Office clipart and Encarta CD-ROM encyclopedia images, isolated on a plain white background, bright saturated colors, thick outlines, slightly goofy and deadpan, no text, no words, no letters, no logos';

const im = (key, prompt) => ({ key, prompt });
const CONF = 'Confidential — Do Not Distribute';
const HIDE = "They don't want you to see this";

export const DECKS = [
  // ---------- FAKE STARTUP ----------
  {
    id: 'cartpool', category: 'startup', title: 'CartPool',
    teaser: 'Uber, but for returning shopping carts',
    slides: [
      { layout: 'title', headline: 'CartPool', sub: 'Every cart deserves a ride home.', img: im('cartpool-title', 'a cheerful shopping cart wearing a tiny chauffeur cap, waving') },
      { layout: 'image', headline: 'The Problem', img: im('cartpool-problem', 'a lonely shopping cart abandoned on a grassy hill at sunset') },
      { layout: 'image', headline: 'Our Solution', img: im('cartpool-solution', 'a small car towing a line of twelve shopping carts like ducklings') },
      { layout: 'bignumber', headline: 'Market Size', number: '$4.2 Quadrillion', sub: '(carts)' },
      { layout: 'chart', headline: 'Traction', chart: { type: 'bar', labels: ['Jan','Feb','Mar','Apr'], values: [1,2,3,40], y: 'Carts Hugged' } },
      { layout: 'image', headline: 'The Team', img: im('cartpool-team', 'three shopping carts wearing business suits posing for a corporate headshot') },
      { layout: 'image', headline: 'The Ask', curveball: true, img: im('cartpool-ask', 'a goose holding a leather briefcase') },
    ],
  },
  {
    id: 'sockmatch', category: 'startup', title: 'SockMatch',
    teaser: 'Dating app for socks that lost their partner',
    slides: [
      { layout: 'title', headline: 'SockMatch', sub: 'Love is out there. Probably under the dryer.', img: im('sockmatch-title', 'two mismatched socks holding hands surrounded by little red hearts') },
      { layout: 'image', headline: 'The Problem', img: im('sockmatch-problem', 'a single sock sitting alone at a candlelit dinner table') },
      { layout: 'image', headline: 'Our Solution', img: im('sockmatch-solution', 'a smartphone showing a sock with big swipe left and swipe right arrows') },
      { layout: 'bignumber', headline: 'Market Size', number: '11 Billion', sub: 'lonely socks' },
      { layout: 'chart', headline: 'Traction', chart: { type: 'line', labels: ['2024','2025','2026','2027'], values: [3,5,4,97], y: 'Matches (self-reported)' } },
      { layout: 'image', headline: 'The Team', img: im('sockmatch-team', 'a washing machine wearing glasses and a necktie, formal portrait') },
      { layout: 'image', headline: 'The Ask', curveball: true, img: im('sockmatch-ask', 'a red and white lighthouse on a rock') },
    ],
  },
  {
    id: 'plantdash', category: 'startup', title: 'PlantDash',
    teaser: 'Food delivery for houseplants',
    slides: [
      { layout: 'title', headline: 'PlantDash', sub: 'Hungry ficus? We deliver.', img: im('plantdash-title', 'a potted cactus wearing a helmet riding a delivery scooter') },
      { layout: 'image', headline: 'The Problem', img: im('plantdash-problem', 'a sad droopy houseplant staring at an empty dinner plate') },
      { layout: 'image', headline: 'Our Solution', img: im('plantdash-solution', 'a happy fern eating a tiny hamburger') },
      { layout: 'bignumber', headline: 'Market Size', number: '3.8 Trillion', sub: 'leaves' },
      { layout: 'chart', headline: 'Traction', chart: { type: 'bar', labels: ['Ferns','Cacti','Succulents',"Aunt's Orchid"], values: [12,30,45,2], y: 'Orders' } },
      { layout: 'image', headline: 'The Team', curveball: true, img: im('plantdash-team', 'a medieval knight in full armor typing on a laptop') },
      { layout: 'bignumber', headline: 'The Ask', number: '$12', sub: '+ a sunny window' },
    ],
  },

  // ---------- LIGHT-HEARTED CONSPIRACY ----------
  {
    id: 'pigeons', category: 'conspiracy', title: "Birds Aren't Bullish",
    teaser: 'Pigeons are secretly running the stock market',
    slides: [
      { layout: 'title', headline: "Birds Aren't Bullish", sub: HIDE, img: im('pigeons-title', 'a pigeon wearing a tiny necktie in front of a stock market chart screen') },
      { layout: 'image', headline: 'What We Were Told', img: im('pigeons-told', 'an innocent pigeon eating a breadcrumb in a park') },
      { layout: 'chart', headline: 'The Evidence', chart: { type: 'line', labels: ['Mon','Tue','Wed','Thu','Fri'], values: [5,20,8,30,12], y: 'Breadcrumbs vs. Market' } },
      { layout: 'redstring', headline: 'Connecting the Dots', notes: ['Statues','Breadcrumbs','Bell curves','Coo?'] },
      { layout: 'timeline', headline: 'The Timeline', points: [{ when: '1904', what: 'First coo' }, { when: '1987', what: 'Suspicious flapping' }, { when: 'Today', what: '???' }] },
      { layout: 'image', headline: 'Who Benefits?', img: im('pigeons-benefits', 'a smug pigeon sitting on a big pile of gold coins') },
      { layout: 'image', headline: 'Wake Up', curveball: true, img: im('pigeons-wake', 'a toaster wearing sunglasses') },
    ],
  },
  {
    id: 'printer', category: 'conspiracy', title: 'The Printer Knows',
    teaser: 'The office printer is sentient, and holding a grudge',
    slides: [
      { layout: 'title', headline: 'The Printer Knows', sub: HIDE, img: im('printer-title', 'an office printer with angry cartoon eyebrows glaring') },
      { layout: 'image', headline: 'What We Were Told', img: im('printer-told', 'a cheerful office printer giving a thumbs up') },
      { layout: 'chart', headline: 'The Evidence', chart: { type: 'bar', labels: ['Urgent docs','Other docs'], values: [98,2], y: 'Paper jams (%)' } },
      { layout: 'redstring', headline: 'Connecting the Dots', notes: ['Toner','Tuesdays','Your deadline','Tray 2'] },
      { layout: 'timeline', headline: 'The Timeline', points: [{ when: '1978', what: 'First beep' }, { when: '2003', what: 'Learns spite' }, { when: 'Tomorrow', what: 'Paper jam' }] },
      { layout: 'image', headline: 'Who Benefits?', img: im('printer-benefits', 'a stack of printer paper wearing a golden crown sitting on a throne') },
      { layout: 'image', headline: 'Wake Up', curveball: true, img: im('printer-wake', 'a cow riding a skateboard') },
    ],
  },
  {
    id: 'mondays', category: 'conspiracy', title: 'The Long Monday',
    teaser: 'Mondays are secretly three hours longer',
    slides: [
      { layout: 'title', headline: 'The Long Monday', sub: HIDE, img: im('mondays-title', 'a cartoon wall clock sweating nervously') },
      { layout: 'image', headline: 'What We Were Told', img: im('mondays-told', 'a smiling tear-off desk calendar looking innocent') },
      { layout: 'chart', headline: 'The Evidence', chart: { type: 'bar', labels: ['Mon','Tue','Wed','Thu','Fri'], values: [27,24,24,24,19], y: 'Hours (felt)' } },
      { layout: 'redstring', headline: 'Connecting the Dots', notes: ['Coffee','Alarm clocks','Weekends','The number 7'] },
      { layout: 'timeline', headline: 'The Timeline', points: [{ when: 'Sun 11:59pm', what: 'Calm' }, { when: 'Mon 9:00am', what: 'Chaos' }, { when: 'Mon 9:04am', what: 'A year passes' }] },
      { layout: 'image', headline: 'Who Benefits?', img: im('mondays-benefits', 'a smug alarm clock sipping a tropical drink on a beach chair') },
      { layout: 'image', headline: 'Wake Up', curveball: true, img: im('mondays-wake', 'an astronaut holding a baguette') },
    ],
  },

  // ---------- SERIOUS BUSINESS ----------
  {
    id: 'snacks', category: 'business', title: 'Snack Drawer Realignment',
    teaser: 'Q3 synergy realignment of the snack drawer',
    slides: [
      { layout: 'title', headline: 'Snack Drawer Realignment', sub: CONF, img: im('snacks-title', 'an office desk drawer overflowing with snacks') },
      { layout: 'image', headline: 'Executive Summary', img: im('snacks-summary', 'a businessman in a suit shaking hands with a giant pretzel') },
      { layout: 'quad', headline: 'Strategic Framework', axes: { x: ['Crunchy','Soft'], y: ['Healthy','Delicious'] }, dot: { label: 'Us', x: 0.82, y: 0.88 } },
      { layout: 'chart', headline: 'KPIs', chart: { type: 'bar', labels: ['Q1','Q2','Q3','Q4'], values: [40,35,10,0], y: 'Granola bars left' } },
      { layout: 'timeline', headline: 'Roadmap', points: [{ when: 'Q1', what: 'Audit' }, { when: 'Q2', what: 'Pivot to pretzels' }, { when: 'Q4', what: 'Snack singularity' }] },
      { layout: 'image', headline: 'Org Chart', img: im('snacks-org', 'a corporate org chart diagram where every box is a different cookie') },
      { layout: 'image', headline: 'Next Steps', curveball: true, img: im('snacks-next', 'a horse wearing a yellow hard hat') },
    ],
  },
  {
    id: 'microwave', category: 'business', title: 'Project Phoenix',
    teaser: 'A bold rebrand of the break room microwave',
    slides: [
      { layout: 'title', headline: 'Project Phoenix', sub: CONF, img: im('microwave-title', 'an office microwave with a fiery phoenix rising out of it') },
      { layout: 'image', headline: 'Executive Summary', img: im('microwave-summary', 'a long line of office workers waiting at a single microwave') },
      { layout: 'quad', headline: 'Strategic Framework', axes: { x: ['Lukewarm','Lava'], y: ['Smells fine','Fish'] }, dot: { label: 'Us', x: 0.9, y: 0.15 } },
      { layout: 'chart', headline: 'KPIs', chart: { type: 'line', labels: ['8am','12pm','12:05','1pm'], values: [2,40,99,5], y: 'Queue length' } },
      { layout: 'timeline', headline: 'Roadmap', points: [{ when: 'Phase 1', what: 'Wipe it' }, { when: 'Phase 2', what: 'Rename it' }, { when: 'Phase 3', what: 'Ascend' }] },
      { layout: 'image', headline: 'Org Chart', img: im('microwave-org', 'a bag of popcorn wearing a suit at the head of a boardroom table') },
      { layout: 'image', headline: 'Next Steps', curveball: true, img: im('microwave-next', 'a yellow submarine parked in a flower meadow') },
    ],
  },
  {
    id: 'replyall', category: 'business', title: 'Reply-All Reduction Initiative',
    teaser: 'A five-year strategy to defeat Reply-All',
    slides: [
      { layout: 'title', headline: 'Reply-All Reduction Initiative', sub: CONF, img: im('replyall-title', 'an explosion of hundreds of envelopes multiplying out of one envelope') },
      { layout: 'image', headline: 'Executive Summary', img: im('replyall-summary', 'an office worker buried under a mountain of envelopes, only a hand sticking out') },
      { layout: 'quad', headline: 'Strategic Framework', axes: { x: ['Me','Everyone'], y: ['Useful','Thanks!'] }, dot: { label: 'Us', x: 0.88, y: 0.1 } },
      { layout: 'chart', headline: 'KPIs', chart: { type: 'bar', labels: ['Mon','Tue','Wed'], values: [300,4000,90000], y: 'Emails about cake' } },
      { layout: 'timeline', headline: 'Roadmap', points: [{ when: '2026', what: 'Awareness' }, { when: '2027', what: 'Acceptance' }, { when: '2030', what: 'Carrier pigeons' }] },
      { layout: 'image', headline: 'Org Chart', img: im('replyall-org', 'a cat in a business suit sitting at the head of a boardroom table') },
      { layout: 'image', headline: 'Next Steps', curveball: true, img: im('replyall-next', 'a volcano wearing a party hat') },
    ],
  },
];
```

`scripts/manifest.js`:
```js
import { DECKS, STYLE } from '../decks.js';

const only = process.argv[2]; // optional deck id
const jobs = DECKS
  .filter(d => !only || d.id === only)
  .flatMap(d => d.slides.filter(s => s.img).map(s => ({ key: s.img.key, prompt: `${s.img.prompt}, ${STYLE}` })));
console.log(JSON.stringify(jobs, null, 2));
```

- [ ] **Step 4: Run to verify pass**

Run: `npm test && node scripts/manifest.js | grep -c '"key"'`
Expected: all tests pass; count prints `38`.

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: 9 pitch decks and image manifest"
```

---

### Task 3: Slide renderers + styles

**Files:**
- Create: `slides.js`, `styles.css`, `tests/slides.test.js`

**Interfaces:**
- Consumes: `Slide` shape from Task 2
- Produces:
  - `esc(s) → string` (HTML-escape)
  - `renderSlide(slide, base = 'assets') → string` (a `<div class="slide l-<layout>">…</div>`; throws `Error('Unknown layout: x')`)
  - CSS classes used by Task 4: `.stage`, `.theme-startup|conspiracy|business`, `.hud`, `.timer`, `.timer.hot`, `.progress > i`, `.count`, `.screen`, `.btn`, `.card`, `.cards`, `.tile`, `.tile.won`, `.logo`

- [ ] **Step 1: Write the failing test** — `tests/slides.test.js`

```js
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderSlide, esc } from '../slides.js';
import { DECKS } from '../decks.js';

test('esc escapes html', () => {
  assert.equal(esc(`<a href="x">'&'</a>`), '&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;');
});

test('every slide in every deck renders with its headline', () => {
  for (const d of DECKS) for (const s of d.slides) {
    const html = renderSlide(s);
    assert.match(html, new RegExp(`class="slide l-${s.layout}"`));
    assert.ok(html.includes(esc(s.headline)), `${d.id}: ${s.headline}`);
  }
});

test('images point at assets/<key>.jpg and remove themselves on error', () => {
  const html = renderSlide({ layout: 'image', headline: 'X', img: { key: 'k', prompt: 'p' } });
  assert.match(html, /src="assets\/k\.jpg"/);
  assert.match(html, /onerror="this\.remove\(\)"/);
});

test('chart renders one bar per value', () => {
  const html = renderSlide({ layout: 'chart', headline: 'X', chart: { type: 'bar', labels: ['a','b','c'], values: [1,2,3], y: 'y' } });
  assert.equal((html.match(/class="bar"/g) || []).length, 3);
});

test('unknown layout throws', () => {
  assert.throws(() => renderSlide({ layout: 'nope', headline: 'X' }), /Unknown layout: nope/);
});
```

- [ ] **Step 2: Run to verify failure**

Run: `npm test`
Expected: FAIL (`Cannot find module '../slides.js'`).

- [ ] **Step 3: Implement** — `slides.js`

```js
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const art = (img, base) => img
  ? `<img class="art" src="${base}/${esc(img.key)}.jpg" alt="" onerror="this.remove()">`
  : '';

function chartSvg({ type, labels, values, y }) {
  const L = 70, R = 580, T = 20, B = 290;
  const max = Math.max(...values) || 1;
  const step = (R - L) / labels.length;
  const xOf = i => L + step * i + step / 2;
  const yOf = v => B - (v / max) * (B - T);
  let marks;
  if (type === 'line') {
    const pts = values.map((v, i) => `${xOf(i)},${yOf(v)}`).join(' ');
    marks = `<polyline class="line" points="${pts}"/>` +
      values.map((v, i) => `<circle class="pt" cx="${xOf(i)}" cy="${yOf(v)}" r="8"/>`).join('');
  } else {
    const bw = step * 0.6;
    marks = values.map((v, i) =>
      `<rect class="bar" x="${xOf(i) - bw / 2}" y="${yOf(v)}" width="${bw}" height="${B - yOf(v)}"/>`).join('');
  }
  const xl = labels.map((l, i) => `<text class="xl" x="${xOf(i)}" y="${B + 34}">${esc(l)}</text>`).join('');
  return `<svg class="chart" viewBox="0 0 600 340">` +
    `<line class="axis" x1="${L}" y1="${T}" x2="${L}" y2="${B}"/>` +
    `<line class="axis" x1="${L}" y1="${B}" x2="${R}" y2="${B}"/>` +
    `${marks}${xl}<text class="yl" transform="translate(30 ${(T + B) / 2}) rotate(-90)">${esc(y)}</text></svg>`;
}

const NOTE_POS = [[20, 28], [76, 22], [26, 76], [74, 72]];

const RENDER = {
  title: (s, b) => `<div class="text"><h1 class="wordart">${esc(s.headline)}</h1><p class="sub">${esc(s.sub)}</p></div>${art(s.img, b)}`,
  image: (s, b) => `<h2 class="wordart">${esc(s.headline)}</h2>${art(s.img, b)}`,
  bignumber: s => `<h2 class="wordart">${esc(s.headline)}</h2><div class="big">${esc(s.number)}</div><p class="sub">${esc(s.sub)}</p>`,
  chart: s => `<h2 class="wordart">${esc(s.headline)}</h2>${chartSvg(s.chart)}`,
  quad: s => `<h2 class="wordart">${esc(s.headline)}</h2><div class="quad">` +
    `<span class="ax x0">${esc(s.axes.x[0])}</span><span class="ax x1">${esc(s.axes.x[1])}</span>` +
    `<span class="ax y0">${esc(s.axes.y[0])}</span><span class="ax y1">${esc(s.axes.y[1])}</span>` +
    `<span class="dot" style="left:${s.dot.x * 100}%;top:${(1 - s.dot.y) * 100}%">${esc(s.dot.label)}</span></div>`,
  redstring: s => `<h2 class="wordart">${esc(s.headline)}</h2><div class="board">` +
    `<svg viewBox="0 0 100 100" preserveAspectRatio="none"><polyline class="string" points="${
      [0, 3, 1, 2, 0].map(i => NOTE_POS[i].join(',')).join(' ')}"/><line class="string" x1="${NOTE_POS[1][0]}" y1="${NOTE_POS[1][1]}" x2="${NOTE_POS[3][0]}" y2="${NOTE_POS[3][1]}"/></svg>` +
    s.notes.map((n, i) => `<span class="note" style="left:${NOTE_POS[i][0]}%;top:${NOTE_POS[i][1]}%">${esc(n)}</span>`).join('') + `</div>`,
  timeline: s => `<h2 class="wordart">${esc(s.headline)}</h2><ol class="timeline">` +
    s.points.map(p => `<li><b>${esc(p.when)}</b><span>${esc(p.what)}</span></li>`).join('') + `</ol>`,
};

export function renderSlide(slide, base = 'assets') {
  const fn = RENDER[slide.layout];
  if (!fn) throw new Error(`Unknown layout: ${slide.layout}`);
  return `<div class="slide l-${slide.layout}">${fn(slide, base)}</div>`;
}
```

`styles.css`:
```css
:root {
  --bg: #1b1b2f; --fg: #fdfdfd; --muted: #b9b9d0; --accent: #ffcc00; --hot: #ff2d2d;
  --startup-a: #ff5f6d; --startup-b: #ffc371;
  --cork: #b5835a; --manila: #f3dfa2; --string: #d11;
  --beige: #efe6d2; --navy: #1f3a93;
}
@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) { --bg: #10101c; } }
:root[data-theme="dark"] { --bg: #10101c; }

* { box-sizing: border-box; }
html, body { margin: 0; height: 100%; }
body { background: var(--bg); color: var(--fg); font-family: "Trebuchet MS", Verdana, sans-serif; overflow: hidden; }
#app { height: 100%; }

/* ---------- menu screens ---------- */
.screen { min-height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 20px; padding: 24px 16px; text-align: center; }
.logo { font-family: "Bungee", Impact, sans-serif; font-size: clamp(34px, 8vw, 84px); line-height: 1; margin: 0;
  background: linear-gradient(180deg, #fff200, #ff7b00 55%, #ff1e56); -webkit-background-clip: text; background-clip: text; color: transparent;
  filter: drop-shadow(3px 4px 0 #000); }
.muted { color: var(--muted); margin: 0; }
input.name { font: inherit; font-size: 22px; padding: 12px 16px; border-radius: 10px; border: 3px solid var(--accent); width: min(360px, 100%); text-align: center; }
.btn { font: 700 20px "Trebuchet MS", sans-serif; padding: 14px 28px; border: 0; border-radius: 12px; cursor: pointer; color: #222;
  background: linear-gradient(180deg, #fff6a8, var(--accent)); box-shadow: 0 5px 0 #b38f00, 0 8px 18px #0006; }
.btn:active { transform: translateY(3px); box-shadow: 0 2px 0 #b38f00; }
.btn.ghost { background: transparent; color: var(--muted); box-shadow: none; border: 2px solid var(--muted); font-size: 16px; padding: 10px 18px; }
.btn:disabled { opacity: .4; cursor: default; }
.row { display: flex; gap: 12px; flex-wrap: wrap; justify-content: center; }

.cards { display: flex; gap: 18px; flex-wrap: wrap; justify-content: center; }
.card { width: min(280px, 90vw); min-height: 220px; padding: 20px; border-radius: 16px; border: 4px solid #fff; cursor: pointer; text-align: left; color: #111;
  display: flex; flex-direction: column; gap: 10px; box-shadow: 0 10px 24px #0008; animation: flip .5s both; font: inherit; }
.card:nth-child(2) { animation-delay: .12s; } .card:nth-child(3) { animation-delay: .24s; }
.card:hover { transform: translateY(-6px) rotate(-1deg); }
.card .cat { font: 700 13px "Trebuchet MS"; text-transform: uppercase; letter-spacing: .08em; opacity: .7; }
.card h3 { font: 26px/1.1 "Bungee", Impact, sans-serif; margin: 0; }
.card p { margin: 0; font-size: 17px; }
.card.startup { background: linear-gradient(135deg, var(--startup-a), var(--startup-b)); }
.card.conspiracy { background: var(--manila); font-family: "Special Elite", monospace; }
.card.business { background: var(--beige); border-color: var(--navy); }
@keyframes flip { from { transform: rotateY(90deg); opacity: 0; } to { transform: none; opacity: 1; } }

.go { font: 160px "Bungee", Impact, sans-serif; color: var(--accent); animation: pop .7s both; }
@keyframes pop { from { transform: scale(2.5); opacity: 0; } }

.tiles { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 14px; width: min(960px, 100%); }
.tile { background: #ffffff14; border: 3px solid transparent; border-radius: 14px; padding: 16px; cursor: pointer; color: var(--fg); font: inherit; text-align: left; }
.tile b { display: block; font-size: 22px; } .tile span { color: var(--muted); }
.tile.won { border-color: var(--accent); background: #ffcc0026; }
.tile.won b::before { content: "👑 "; }

/* ---------- presentation stage ---------- */
.stagewrap { position: fixed; inset: 0; display: grid; place-items: center; background: #000; }
.stage { position: relative; width: min(100vw, 177.78vh); aspect-ratio: 16 / 9; overflow: hidden; container-type: inline-size; }
.slide { position: absolute; inset: 0; padding: 4cqw 5cqw; display: flex; flex-direction: column; animation: slidein .35s both; }
@keyframes slidein { from { opacity: 0; transform: scale(1.03); } }
.wordart { margin: 0; font: 5.2cqw/1.05 "Bungee", Impact, sans-serif; }
.sub { margin: 0; font-size: 2.4cqw; }
.art { flex: 1; min-height: 0; object-fit: contain; margin-top: 1.5cqw; }
.l-title { flex-direction: row; align-items: center; gap: 3cqw; }
.l-title .text { flex: 1.1; } .l-title .wordart { font-size: 6.6cqw; }
.l-title .art { flex: 1; height: 80%; margin: 0; }
.big { flex: 1; display: grid; place-items: center; font: 10cqw/1 "Bungee", Impact, sans-serif; text-align: center; }
.l-bignumber .sub { text-align: center; font-size: 3cqw; }
.chart { flex: 1; min-height: 0; margin-top: 1.5cqw; }
.chart .axis { stroke: currentColor; stroke-width: 4; }
.chart .bar { fill: var(--c1, #2b6cff); stroke: #000; stroke-width: 3; }
.chart .line { fill: none; stroke: var(--c1, #2b6cff); stroke-width: 7; }
.chart .pt { fill: var(--accent); stroke: #000; stroke-width: 3; }
.chart .xl { font: 700 20px "Trebuchet MS"; text-anchor: middle; fill: currentColor; }
.chart .yl { font: 700 20px "Trebuchet MS"; text-anchor: middle; fill: currentColor; }
.quad { position: relative; flex: 1; margin: 2cqw 8cqw 3cqw; border-left: 4px solid currentColor; border-bottom: 4px solid currentColor;
  background: linear-gradient(currentColor, currentColor) 50% 0 / 2px 100% no-repeat, linear-gradient(currentColor, currentColor) 0 50% / 100% 2px no-repeat; }
.quad .ax { position: absolute; font: 700 2.2cqw "Trebuchet MS"; }
.quad .x0 { bottom: -3.6cqw; left: 0; } .quad .x1 { bottom: -3.6cqw; right: 0; }
.quad .y0 { left: -1cqw; bottom: 0; transform: translateX(-100%); } .quad .y1 { left: -1cqw; top: 0; transform: translateX(-100%); }
.quad .dot { position: absolute; transform: translate(-50%, -50%); background: var(--hot); color: #fff; border-radius: 999px; padding: .6cqw 1.4cqw; font: 2.4cqw "Bungee", Impact; box-shadow: 0 0 0 .5cqw #fff; }
.board { position: relative; flex: 1; margin-top: 1.5cqw; }
.board svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.board .string { fill: none; stroke: var(--string); stroke-width: .6; vector-effect: non-scaling-stroke; stroke-width: 4; }
.note { position: absolute; transform: translate(-50%, -50%) rotate(-3deg); background: #fff59d; color: #222; padding: 1.4cqw 2cqw; font: 2.8cqw "Special Elite", monospace; box-shadow: .4cqw .6cqw 0 #0005; }
.note:nth-child(odd) { transform: translate(-50%, -50%) rotate(4deg); }
.note::before { content: ""; position: absolute; top: -.8cqw; left: 50%; width: 1.4cqw; height: 1.4cqw; border-radius: 50%; background: var(--hot); transform: translateX(-50%); }
.timeline { flex: 1; list-style: none; margin: 0; padding: 0 2cqw; display: flex; align-items: center; justify-content: space-between; gap: 2cqw;
  background: linear-gradient(currentColor, currentColor) 0 50% / 100% .5cqw no-repeat; }
.timeline li { background: var(--tl-bg, #fff); color: #111; border: .4cqw solid currentColor; border-radius: 1cqw; padding: 1.4cqw; text-align: center; min-width: 18cqw; box-shadow: .4cqw .5cqw 0 #0004; }
.timeline b { display: block; font: 2.6cqw "Bungee", Impact; } .timeline span { font-size: 2.2cqw; }

/* category themes */
.theme-startup { background: linear-gradient(135deg, var(--startup-a), var(--startup-b)); color: #fff; --c1: #2b2bff; }
.theme-startup .wordart { color: #fff; -webkit-text-stroke: .25cqw #3a0ca3; text-shadow: .5cqw .5cqw 0 #3a0ca3; }
.theme-startup .art { filter: drop-shadow(.6cqw .8cqw 0 #0003); }
.theme-conspiracy { background: radial-gradient(#0000 40%, #0003), repeating-radial-gradient(circle at 30% 40%, #b98a5e 0 2px, #a8784c 2px 5px), var(--cork); color: #1b1208; --c1: var(--string); }
.theme-conspiracy .wordart { font-family: "Special Elite", monospace; background: var(--manila); padding: .6cqw 1.6cqw; align-self: flex-start; transform: rotate(-1.5deg); box-shadow: .4cqw .5cqw 0 #0005; }
.theme-conspiracy .art { background: #fff; padding: 1cqw 1cqw 3cqw; transform: rotate(2deg); align-self: center; max-width: 60%; box-shadow: .6cqw .8cqw 0 #0005; }
.theme-conspiracy .sub, .theme-conspiracy .big { color: #fff; text-shadow: .3cqw .3cqw 0 #000; }
.theme-business { background: linear-gradient(var(--navy) 0 13cqw, var(--beige) 13cqw); color: #1d2b53; --c1: #3a7bd5; }
.theme-business .slide { padding-top: 3cqw; }
.theme-business .wordart { color: #fff; font-family: "Times New Roman", serif; font-weight: 700; font-size: 5cqw; height: 8cqw; }
.theme-business .l-title .wordart { color: var(--navy); }
.theme-business .l-title { background: var(--beige); }
.theme-business .l-title .sub { color: #b00020; font-weight: 700; text-transform: uppercase; letter-spacing: .1em; font-size: 1.8cqw; }

/* HUD: bottom-right timer */
.hud { position: absolute; right: 2cqw; bottom: 2cqw; display: flex; align-items: center; gap: 1.2cqw; z-index: 5; }
.count { font: 700 1.8cqw "Trebuchet MS"; color: #fff; background: #0008; padding: .5cqw 1cqw; border-radius: 1cqw; }
.timer { width: 7cqw; height: 7cqw; border-radius: 50%; display: grid; place-items: center; font: 3.4cqw "Bungee", Impact; color: #fff; background: #000c; border: .5cqw solid #fff; }
.timer.hot { background: var(--hot); animation: pulse .5s infinite alternate; }
@keyframes pulse { to { transform: scale(1.15); } }
.progress { position: absolute; left: 0; bottom: 0; height: .7cqw; width: 100%; background: #0004; z-index: 5; }
.progress > i { display: block; height: 100%; width: 0; background: var(--accent); }

@media (prefers-reduced-motion: reduce) { .timer.hot, .card, .slide, .go { animation: none; } }
```

- [ ] **Step 4: Run to verify pass**

Run: `npm test`
Expected: all tests pass (game + decks + slides).

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: slide renderers and themed styles"
```

---

### Task 4: App shell, flow, timer

**Files:**
- Create: `index.html`, `app.js`
- Modify: `/Users/rocktrembath/Documents/Claude/.claude/launch.json` (add a static server entry; create the file if it's missing, and keep any existing entries)

**Interfaces:**
- Consumes: `DECKS` (Task 2); `newGame, deal, completeTurn, crown` (Task 1); `renderSlide, esc` (Task 3); CSS classes (Task 3)
- Produces: a working page. The `?secs=N` URL param overrides 21 s per slide (for testing only).

- [ ] **Step 1: Load the `artifact-design` skill** and adjust the `index.html` head below if its page contract requires anything more (title, tokens, allowed font/CDN origins).

- [ ] **Step 2: Write** `index.html`

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Pitch Deck Karaoke</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bungee&family=Special+Elite&display=swap">
  <link rel="stylesheet" href="styles.css">
</head>
<body>
  <main id="app"></main>
  <script type="module" src="app.js"></script>
</body>
</html>
```

- [ ] **Step 3: Write** `app.js`

```js
import { DECKS } from './decks.js';
import { newGame, deal, completeTurn, crown } from './game.js';
import { renderSlide, esc } from './slides.js';

const SLIDE_MS = (Number(new URLSearchParams(location.search).get('secs')) || 21) * 1000;
const HOT_S = 5;
const KEY = 'pdk-game-v1';
const CAT = { startup: 'Fake Startup', conspiracy: 'Light-hearted Conspiracy', business: 'Serious Business' };
const app = document.getElementById('app');
const byId = id => DECKS.find(d => d.id === id);

function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && Array.isArray(s.pool) && s.pool.every(byId) && s.turns.every(t => byId(t.deckId))) return s;
  } catch {}
  return newGame(DECKS);
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(game)); } catch {} }

let game = load();
let stop = null; // cancels the running presentation

const $ = sel => app.querySelector(sel);
const on = (sel, fn) => { const el = $(sel); if (el) el.onclick = fn; };

function home(name = '') {
  if (!game.pool.length) return judge();
  const left = game.pool.length;
  app.innerHTML = `<section class="screen">
    <h1 class="logo">Pitch Deck<br>Karaoke</h1>
    <p class="muted">7 slides · 21 seconds each · no going back · ${left} deck${left === 1 ? '' : 's'} left</p>
    <input class="name" placeholder="Presenter name" maxlength="30" value="${esc(name)}">
    <div class="row">
      <button class="btn" id="deal">Deal</button>
      ${game.turns.length ? '<button class="btn ghost" id="judge">Finish &amp; judge</button>' : ''}
    </div>
  </section>`;
  const input = $('.name');
  input.focus();
  const go = () => hand(input.value.trim() || 'Mystery Founder', deal(game, DECKS), true);
  on('#deal', go);
  input.onkeydown = e => { if (e.key === 'Enter') go(); };
  on('#judge', judge);
}

function hand(name, ids, canReshuffle) {
  app.innerHTML = `<section class="screen">
    <p class="muted">${esc(name)}, pick your pitch</p>
    <div class="cards">${ids.map(id => {
      const d = byId(id);
      return `<button class="card ${d.category}" data-id="${d.id}">
        <span class="cat">${CAT[d.category]}</span><h3>${esc(d.title)}</h3><p>${esc(d.teaser)}</p></button>`;
    }).join('')}</div>
    <div class="row">
      <button class="btn ghost" id="reshuffle" ${canReshuffle && game.pool.length > ids.length ? '' : 'disabled'}>Reshuffle (1 left)</button>
      <button class="btn ghost" id="back">Back</button>
    </div>
  </section>`;
  app.querySelectorAll('.card').forEach(c => { c.onclick = () => countdown(name, byId(c.dataset.id)); });
  on('#reshuffle', () => hand(name, deal(game, DECKS, Math.random, ids), false));
  on('#back', () => home(name));
}

function countdown(name, deck) {
  deck.slides.forEach(s => { if (s.img) new Image().src = `assets/${s.img.key}.jpg`; });
  try { document.documentElement.requestFullscreen?.().catch(() => {}); } catch {}
  let n = 3;
  const tick = () => {
    if (n === 0) return present(name, deck);
    app.innerHTML = `<section class="screen"><p class="muted">${esc(name)} presents</p><div class="go">${n}</div></section>`;
    n--; setTimeout(tick, 800);
  };
  tick();
}

function present(name, deck) {
  const total = deck.slides.length;
  app.innerHTML = `<div class="stagewrap"><div class="stage theme-${deck.category}">
    <div id="slide"></div>
    <div class="hud"><span class="count" id="count"></span><span class="timer" id="timer"></span></div>
    <div class="progress"><i id="bar"></i></div>
  </div></div>`;
  const slideEl = $('#slide'), timerEl = $('#timer'), countEl = $('#count'), barEl = $('#bar');
  const start = performance.now();
  let shown = -1, raf = 0;

  const frame = now => {
    const t = now - start;
    const i = Math.floor(t / SLIDE_MS);
    if (i >= total) return finish();
    if (i !== shown) {
      shown = i;
      slideEl.innerHTML = renderSlide(deck.slides[i]);
      countEl.textContent = `${i + 1}/${total}`;
    }
    const left = Math.ceil((SLIDE_MS - (t % SLIDE_MS)) / 1000);
    timerEl.textContent = left;
    timerEl.classList.toggle('hot', left <= HOT_S);
    barEl.style.width = `${(t / (SLIDE_MS * total)) * 100}%`;
    raf = requestAnimationFrame(frame);
  };
  const onKey = e => { if (e.key === 'Escape') { cleanup(); home(name); } };
  const cleanup = () => { cancelAnimationFrame(raf); removeEventListener('keydown', onKey); stop = null; };
  const finish = () => {
    cleanup();
    try { document.exitFullscreen?.().catch(() => {}); } catch {}
    game = completeTurn(game, name, deck.id); save();
    applause(name, deck);
  };
  addEventListener('keydown', onKey);
  stop = cleanup;
  raf = requestAnimationFrame(frame);
}

function applause(name, deck) {
  app.innerHTML = `<section class="screen">
    <div class="go">👏</div>
    <h1 class="logo">${esc(name)}</h1>
    <p class="muted">presented “${esc(deck.title)}”</p>
    <div class="row">
      ${game.pool.length ? '<button class="btn" id="next">Next presenter</button>' : ''}
      <button class="btn ${game.pool.length ? 'ghost' : ''}" id="judge">Finish &amp; judge</button>
    </div>
  </section>`;
  on('#next', () => home());
  on('#judge', judge);
}

function judge() {
  app.innerHTML = `<section class="screen">
    <h1 class="logo">Judges, pick your winner</h1>
    <div class="tiles">${game.turns.map((t, i) => {
      const d = byId(t.deckId);
      return `<button class="tile ${game.winner === i ? 'won' : ''}" data-i="${i}">
        <b>${esc(t.presenter)}</b><span>${esc(d.title)} · ${CAT[d.category]}</span></button>`;
    }).join('') || '<p class="muted">Nobody has presented yet.</p>'}</div>
    <div class="row">
      ${game.pool.length ? '<button class="btn ghost" id="more">Keep playing</button>' : ''}
      <button class="btn ghost" id="reset">New game</button>
    </div>
  </section>`;
  app.querySelectorAll('.tile').forEach(t => { t.onclick = () => { game = crown(game, Number(t.dataset.i)); save(); judge(); }; });
  on('#more', () => home());
  on('#reset', () => { if (confirm('Start a new game? This clears all presenters.')) { game = newGame(DECKS); save(); home(); } });
}

home();
```

- [ ] **Step 4: Add the preview server.** Read `/Users/rocktrembath/Documents/Claude/.claude/launch.json` if it exists, then add this entry to `configurations`:

```json
{ "name": "pitch-deck-karaoke", "runtimeExecutable": "python3", "runtimeArgs": ["-m", "http.server", "8765", "--directory", "pitch-deck-karaoke"], "port": 8765 }
```

- [ ] **Step 5: Verify in the browser.** Use `preview_start {name: "pitch-deck-karaoke"}`, then navigate to `http://localhost:8765/?secs=2`. Check each of the following:
  - The console has no errors (`read_console_messages onlyErrors`).
  - Type a name, press Deal, and confirm 3 cards appear, one of each category.
  - Press Reshuffle and confirm 3 different cards appear and the button becomes disabled.
  - Pick a card. You should see the countdown, then 7 slides advancing every 2 s, with the timer bottom-right, a red pulse at ≤ 5 s (not reached at 2 s; recheck at `?secs=8`), and the counter going 1/7…7/7.
  - The Applause screen appears. Press Next presenter and confirm the deck count drops by 1.
  - Reload mid-game and confirm the state persists.
  - Press Esc during a presentation. It should return home with the deck count unchanged.
  - Finish & judge: tiles are listed; tapping a tile shows a crown and tapping again removes it; New game resets.
  - Screenshot one slide of each category (images are missing at this point and must be absent, not broken icons).

- [ ] **Step 6: Commit**

```bash
git add -A && git commit -m "feat: app flow, presentation timer, judging recap"
```

---

### Task 5: Image style pilot (CHECKPOINT: Rock approves the style)

**Files:**
- Create: `assets/cartpool-*.jpg` (5 files), `raw/` (gitignored)

- [ ] **Step 1: Check credits and model.** Call `mcp__higgsfield__balance`, then `models_explore(action:'recommend')` for "flat clip-art illustration, white background, no text". Default to GPT Image 2 unless the recommendation is clearly better for clip art. Use a 1:1 aspect ratio.
- [ ] **Step 2: Generate the pilot.** Run `node scripts/manifest.js cartpool` to get 5 jobs. Submit them via `generate_image_batch` with each job's `prompt`, then `jobs_wait`, then `show_generation_by_ids`.
- [ ] **Step 3: Download and resize.** For each result, curl the URL into `raw/<key>.png`, then run:

```bash
cd /Users/rocktrembath/Documents/Claude/pitch-deck-karaoke && mkdir -p assets && for f in raw/cartpool-*.png; do k=$(basename "$f" .png); ffmpeg -y -loglevel error -i "$f" -vf "scale=768:-1" -q:v 3 "assets/$k.jpg"; done && ls -la assets
```

Expected: 5 JPEGs, each < 200 KB.
- [ ] **Step 4: Show the CartPool deck** in the preview at `?secs=4`, take screenshots, and ask Rock to approve the style. If Rock rejects it, adjust `STYLE` in `decks.js`, regenerate, and repeat. Do not continue until Rock approves.
- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: pilot images for CartPool, style locked"
```

---

### Task 6: Generate the remaining images

**Files:**
- Create: `assets/*.jpg` (33 more; 38 total)

- [ ] **Step 1: Submit.** Get the full job list from `node scripts/manifest.js`, drop the 5 cartpool keys, and submit the remaining 33 via `generate_image_batch` (split into batches if the tool caps batch size). Then run `jobs_wait` and `show_generation_by_ids`.
- [ ] **Step 2: Download and resize** every result as in Task 5 Step 3, looping over `raw/*.png`.
- [ ] **Step 3: Verify completeness**

```bash
cd /Users/rocktrembath/Documents/Claude/pitch-deck-karaoke && node -e "import('./decks.js').then(({DECKS})=>{const fs=require('fs');const miss=DECKS.flatMap(d=>d.slides.filter(s=>s.img).map(s=>s.img.key)).filter(k=>!fs.existsSync('assets/'+k+'.jpg'));console.log(miss.length?'MISSING '+miss.join(', '):'ALL 38 PRESENT')})" && du -sh assets
```

Expected: `ALL 38 PRESENT`, total < 8 MB.
- [ ] **Step 4: Review for safety.** View all 38 images (Read tool on the JPEGs). Regenerate any that contain text, anything off-brief, or anything not office safe.
- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: all deck images"
```

---

### Task 7: Publish + wrap-up

- [ ] **Step 1: Run the full test suite.** Run `npm test`. Expected: all pass.
- [ ] **Step 2: Do a final browser pass** at the real 21 s timing for one full deck (about 2.5 min), and check that the red pulse starts at 5 s.
- [ ] **Step 3: Publish as an Artifact.** Use `file_path: index.html` and icon `microphone`, with the description "Pitch deck karaoke party game: pick a card, pitch 7 slides blind at 21 seconds each." In `files`, map `app.js`, `game.js`, `decks.js`, `slides.js`, `styles.css`, and every `assets/*.jpg` to their same relative paths.
- [ ] **Step 4: Open the published link** and verify that images load and a full turn works there. localStorage may be unavailable; the game must still run.
- [ ] **Step 5: Save a memory** (`pitch-deck-karaoke.md` + a `MEMORY.md` line) with the project path, artifact URL, and how to add decks. Add a short hub note to the Marketing Brain vault (operational facts only).
- [ ] **Step 6: Commit**

```bash
git add -A && git commit -m "chore: published artifact"
```
