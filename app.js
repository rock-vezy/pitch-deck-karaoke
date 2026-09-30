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

const $ = sel => app.querySelector(sel);
const on = (sel, fn) => { const el = $(sel); if (el) el.onclick = fn; };

function home(name = '') {
  if (!game.pool.length) return judge();
  const left = game.pool.length;
  app.innerHTML = `<section class="screen">
    <h1 class="logo">Pitch Deck<br>Karaoke</h1>
    <p class="muted">7 slides · 21 seconds each · no going back · ${left} deck${left === 1 ? '' : 's'} left</p>
    <input class="name" id="presenter" placeholder="Presenter name" maxlength="30" value="${esc(name)}">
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
      <button class="btn ghost" id="reshuffle" ${canReshuffle && game.pool.length > ids.length ? '' : 'disabled'}>${canReshuffle ? 'Reshuffle (1 left)' : 'No reshuffles left'}</button>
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
  const exitFs = () => { try { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); } catch {} };
  const onKey = e => { if (e.key === 'Escape') { cleanup(); exitFs(); home(name); } };
  const cleanup = () => { cancelAnimationFrame(raf); removeEventListener('keydown', onKey); };
  const finish = () => {
    cleanup(); exitFs();
    game = completeTurn(game, name, deck.id); save();
    applause(name, deck);
  };
  addEventListener('keydown', onKey);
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
  // confirm() is unavailable in artifacts, so the reset takes a second tap.
  const reset = $('#reset');
  reset.onclick = () => {
    if (!reset.classList.contains('armed')) { reset.classList.add('armed'); reset.textContent = 'Tap again to clear everyone'; return; }
    game = newGame(DECKS); save(); home();
  };
}

home();
