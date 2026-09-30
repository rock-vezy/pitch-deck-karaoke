import { DECKS } from './decks.js';
import { newGame, deal, completeTurn, crown } from './game.js';
import { renderSlide, esc } from './slides.js';
import { scoreboard, fmt } from './scores.js';
import { createApi } from './api.js';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';

const params = new URLSearchParams(location.search);
const SLIDE_MS = (Number(params.get('secs')) || 21) * 1000;
const HOT_S = 5;
const POLL_MS = 2000;
const KEY = 'pdk-game-v1';
const CAT = { startup: 'Fake Startup', conspiracy: 'Light-hearted Conspiracy', business: 'Serious Business' };
const app = document.getElementById('app');
const byId = id => DECKS.find(d => d.id === id);
const api = createApi({ url: SUPABASE_URL, key: SUPABASE_ANON_KEY });

// ---------- shared helpers ----------
const $ = sel => app.querySelector(sel);
const on = (sel, fn) => { const el = $(sel); if (el) el.onclick = fn; };

let poller = null;
function stopPoll() { clearInterval(poller); poller = null; }
function poll(fn) { stopPoll(); fn(); poller = setInterval(fn, POLL_MS); }
function show(html) { stopPoll(); app.innerHTML = html; }

const voteUrl = room => `${location.origin}${location.pathname}?room=${room}`;
const shortUrl = room => voteUrl(room).replace(/^https?:\/\//, '');

function drawQr(el, room, size) {
  if (!el || typeof QRCode === 'undefined') return;
  el.innerHTML = '';
  new QRCode(el, { text: voteUrl(room), width: size, height: size, colorDark: '#000000', colorLight: '#ffffff' });
}

function joinBlock(room, size) {
  return api ? `<div class="join">
    <div class="qr" data-size="${size}"></div>
    <p>Judges: scan to vote<br><b>${esc(shortUrl(room))}</b></p>
  </div>` : '';
}
function mountQr() {
  const el = $('.qr');
  if (el) drawQr(el, game.room, Number(el.dataset.size));
}

// ---------- host ----------
function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && s.room && Array.isArray(s.pool) && s.pool.every(byId) && s.turns.every(t => byId(t.deckId))) return s;
  } catch {}
  return newGame(DECKS);
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(game)); } catch {} }

let game;

function home(name = '') {
  if (!game.pool.length) return judge();
  const left = game.pool.length;
  show(`<section class="screen">
    <h1 class="logo">Pitch Deck<br>Karaoke</h1>
    <p class="muted">7 slides · 21 seconds each · no going back · ${left} deck${left === 1 ? '' : 's'} left</p>
    <input class="name" id="presenter" placeholder="Presenter name" maxlength="30" value="${esc(name)}">
    <div class="row">
      <button class="btn" id="deal">Deal</button>
      ${game.turns.length ? '<button class="btn ghost" id="judge">Finish &amp; judge</button>' : ''}
    </div>
    ${joinBlock(game.room, 132)}
  </section>`);
  mountQr();
  const input = $('.name');
  input.focus();
  const go = () => hand(input.value.trim() || 'Mystery Founder', deal(game, DECKS), true);
  on('#deal', go);
  input.onkeydown = e => { if (e.key === 'Enter') go(); };
  on('#judge', judge);
}

function hand(name, ids, canReshuffle) {
  show(`<section class="screen">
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
  </section>`);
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
    show(`<section class="screen"><p class="muted">${esc(name)} presents</p><div class="go">${n}</div></section>`);
    n--; setTimeout(tick, 800);
  };
  tick();
}

function present(name, deck) {
  const total = deck.slides.length;
  show(`<div class="stagewrap"><div class="stage theme-${deck.category}">
    <div id="slide"></div>
    <div class="hud"><span class="count" id="count"></span><button class="timer" id="timer" title="Next slide" aria-label="Next slide"></button></div>
    <div class="progress"><i id="bar"></i></div>
  </div></div>`);
  const slideEl = $('#slide'), timerEl = $('#timer'), countEl = $('#count'), barEl = $('#bar');
  let i = 0, slideStart = performance.now(), shown = -1, tick = 0;

  // An interval (not requestAnimationFrame) so the clock keeps running if the window is covered.
  const frame = () => {
    const now = performance.now();
    while (now - slideStart >= SLIDE_MS) { i++; slideStart += SLIDE_MS; }
    if (i >= total) return finish();
    if (i !== shown) {
      shown = i;
      slideEl.innerHTML = renderSlide(deck.slides[i]);
      countEl.textContent = `${i + 1}/${total}`;
    }
    const t = Math.max(0, now - slideStart);
    const left = Math.ceil((SLIDE_MS - t) / 1000);
    timerEl.textContent = left;
    timerEl.classList.toggle('hot', left <= HOT_S);
    barEl.style.width = `${((i + t / SLIDE_MS) / total) * 100}%`;
  };
  // Tapping the timer skips ahead; the next slide gets a fresh 21 seconds.
  timerEl.onclick = () => { i++; slideStart = performance.now(); frame(); };
  const exitFs = () => { try { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); } catch {} };
  const onKey = e => { if (e.key === 'Escape') { cleanup(); exitFs(); home(name); } };
  const cleanup = () => { clearInterval(tick); removeEventListener('keydown', onKey); };
  const finish = () => { cleanup(); exitFs(); afterPitch(name, deck); };
  addEventListener('keydown', onKey);
  tick = setInterval(frame, 100);
  frame();
}

async function afterPitch(name, deck) {
  if (!api) {
    game = completeTurn(game, name, deck.id); save();
    return applause(name, deck);
  }
  show(`<section class="screen"><p class="muted">Opening the vote…</p></section>`);
  try {
    const round = await api.openRound(game.room, name, deck.title);
    game = completeTurn(game, name, deck.id, round.id); save();
    voting(name, deck, round.id);
  } catch (err) {
    console.error(err);
    game = completeTurn(game, name, deck.id); save();
    applause(name, deck, 'Phone voting is offline, so the judges crown the winner at the end.');
  }
}

function voting(name, deck, roundId) {
  show(`<section class="screen">
    <p class="muted">Voting is open</p>
    <h1 class="logo">${esc(name)}</h1>
    <p class="muted">“${esc(deck.title)}” · score it 1 to 10</p>
    ${joinBlock(game.room, 220)}
    <p class="tally" id="tally">0 votes in</p>
    <button class="btn" id="close">Close voting</button>
  </section>`);
  mountQr();
  const tally = $('#tally');
  poll(async () => {
    try {
      const n = (await api.votes([roundId])).length;
      tally.textContent = `${n} vote${n === 1 ? '' : 's'} in`;
    } catch (err) { console.error(err); }
  });
  on('#close', async () => {
    stopPoll();
    try {
      await api.closeRound(roundId);
      const votes = await api.votes([roundId]);
      const avg = votes.length ? votes.reduce((s, v) => s + v.score, 0) / votes.length : null;
      applause(name, deck, votes.length
        ? `Judges gave it <b>${fmt(avg)}</b> from ${votes.length} vote${votes.length === 1 ? '' : 's'}`
        : 'No votes came in for this one.');
    } catch (err) {
      console.error(err);
      applause(name, deck, 'Couldn’t close the vote. Check the Wi-Fi; scores will still show at the end.');
    }
  });
}

function applause(name, deck, note = '') {
  show(`<section class="screen">
    <div class="go">👏</div>
    <h1 class="logo">${esc(name)}</h1>
    <p class="muted">presented “${esc(deck.title)}”</p>
    ${note ? `<p class="result">${note}</p>` : ''}
    <div class="row">
      ${game.pool.length ? '<button class="btn" id="next">Next presenter</button>' : ''}
      <button class="btn ${game.pool.length ? 'ghost' : ''}" id="judge">Finish &amp; judge</button>
    </div>
  </section>`);
  on('#next', () => home());
  on('#judge', judge);
}

async function judge() {
  let rows = null;
  if (api && game.turns.some(t => t.roundId)) {
    show(`<section class="screen"><p class="muted">Counting the votes…</p></section>`);
    try {
      rows = scoreboard(game.turns, await api.votes(game.turns.map(t => t.roundId).filter(Boolean)));
      if (!rows.some(r => r.count)) rows = null;
    } catch (err) { console.error(err); }
  }
  rows ? scores(rows) : crownPicker();
}

function scores(rows) {
  show(`<section class="screen">
    <h1 class="logo">Scoreboard</h1>
    <ol class="board-list">${rows.map((r, i) => {
      const d = byId(r.deckId);
      return `<li class="${r.winner ? 'won' : ''}">
        <span class="rank">${i + 1}</span>
        <span class="who"><b>${esc(r.presenter)}</b><span>${esc(d.title)}</span></span>
        <span class="avg">${fmt(r.avg)}</span>
        <span class="n">${r.count} vote${r.count === 1 ? '' : 's'}</span>
      </li>`;
    }).join('')}</ol>
    ${endButtons()}
  </section>`);
  wireEnd();
}

function crownPicker() {
  show(`<section class="screen">
    <h1 class="logo">Judges, pick your winner</h1>
    <div class="tiles">${game.turns.map((t, i) => {
      const d = byId(t.deckId);
      return `<button class="tile ${game.winner === i ? 'won' : ''}" data-i="${i}">
        <b>${esc(t.presenter)}</b><span>${esc(d.title)} · ${CAT[d.category]}</span></button>`;
    }).join('') || '<p class="muted">Nobody has presented yet.</p>'}</div>
    ${endButtons()}
  </section>`);
  app.querySelectorAll('.tile').forEach(t => { t.onclick = () => { game = crown(game, Number(t.dataset.i)); save(); crownPicker(); }; });
  wireEnd();
}

function endButtons() {
  return `<div class="row">
    ${game.pool.length ? '<button class="btn ghost" id="more">Keep playing</button>' : ''}
    <button class="btn ghost" id="reset">New game</button>
  </div>`;
}
function wireEnd() {
  on('#more', () => home());
  // confirm() is unavailable in some embeds, so the reset takes a second tap.
  const reset = $('#reset');
  reset.onclick = () => {
    if (!reset.classList.contains('armed')) { reset.classList.add('armed'); reset.textContent = 'Tap again to clear everyone'; return; }
    game = newGame(DECKS); save(); home();
  };
}

// ---------- judge's phone ----------
function voterId() {
  try {
    let id = localStorage.getItem('pdk-voter');
    if (!id) { id = crypto.randomUUID(); localStorage.setItem('pdk-voter', id); }
    return id;
  } catch { return (voterId.mem ??= crypto.randomUUID()); }
}
function myVote(roundId, score) {
  const k = `pdk-vote-${roundId}`;
  try {
    if (score !== undefined) localStorage.setItem(k, String(score));
    return Number(localStorage.getItem(k)) || null;
  } catch { return score ?? null; }
}

function voter(room) {
  document.body.classList.add('voter');
  if (!api) {
    show(`<section class="screen"><h1 class="logo small">Pitch Deck Karaoke</h1><p class="muted">Phone voting isn’t set up for this game.</p></section>`);
    return;
  }
  const me = voterId();
  let key = '';
  const render = round => {
    const state = !round ? 'none' : `${round.id}:${round.status}`;
    if (state === key) return;
    key = state;
    if (!round || round.status !== 'open') {
      app.innerHTML = `<section class="screen">
        <h1 class="logo small">Pitch Deck Karaoke</h1>
        <p class="muted">Room ${esc(room)}</p>
        <p class="wait">${round ? `Voting closed for ${esc(round.presenter)}.<br>` : ''}Waiting for the next pitch…</p>
        <p class="muted">Keep this page open. It switches to voting on its own.</p>
      </section>`;
      return;
    }
    const picked = myVote(round.id);
    app.innerHTML = `<section class="screen">
      <p class="muted">Score the pitch</p>
      <h1 class="logo small">${esc(round.presenter)}</h1>
      <p class="muted">“${esc(round.deck_title)}”</p>
      <div class="scores">${Array.from({ length: 10 }, (_, n) => n + 1).map(n =>
        `<button class="score ${picked === n ? 'on' : ''}" data-n="${n}">${n}</button>`).join('')}</div>
      <p class="muted" id="status">${picked ? 'Vote in. Tap another number to change it.' : 'Tap a number. You can change it until voting closes.'}</p>
    </section>`;
    app.querySelectorAll('.score').forEach(b => {
      b.onclick = async () => {
        const n = Number(b.dataset.n);
        app.querySelectorAll('.score').forEach(x => x.classList.toggle('on', x === b));
        const status = $('#status');
        status.textContent = 'Sending…';
        try {
          await api.vote(round.id, me, n);
          myVote(round.id, n);
          status.textContent = `You gave ${n}. Tap another number to change it.`;
        } catch (err) {
          console.error(err);
          b.classList.remove('on');
          status.textContent = 'That vote didn’t send. Voting may have closed, or the Wi-Fi dropped. Tap again.';
        }
      };
    });
  };
  poll(async () => {
    try { render(await api.latestRound(room)); } catch (err) { console.error(err); }
  });
}

// ---------- boot ----------
const room = params.get('room');
if (room) voter(room.toUpperCase().slice(0, 4));
else { game = load(); save(); home(); } // save now so the room code (and QR) survives a refresh
