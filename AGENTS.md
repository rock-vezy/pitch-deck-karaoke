# AGENTS.md: Pitch Deck Karaoke

A party game. A presenter is dealt three pitch cards, picks one, and improvises over 7 auto-advancing slides, 14 seconds each. Everyone else scores the pitch 1–10 from their phone, and a scoreboard ranks the presenters at the end.

The site is static (plain ES modules, no build tooling, no dependencies). Phone voting uses an optional free Supabase project. Without Supabase the game still runs, and judges crown the winner on the laptop instead.

Read this file before changing or deploying anything.

## Repo map

| Path | What it is |
|---|---|
| `index.html`, `styles.css` | Page shell and all styling. The meta description and the RVezy credit footer live in `index.html`. |
| `app.js` | Screens, slide timer, host voting flow, and the judge's phone view (`?room=CODE`). DOM only. |
| `game.js` | Pure session logic: room code, deck pool, dealing, turns. |
| `decks.js` | All deck content (`DECKS`) and one art style per deck (`STYLES`). |
| `slides.js` | Pure `renderSlide()` per layout. |
| `scores.js` | Pure scoreboard ranking. |
| `api.js` | Tiny Supabase REST client (fetch, no SDK). |
| `config.js` | Local dev config: **keep it blank in git**. Deploys overwrite it. |
| `assets/<key>.jpg` | One image per image slide, 768px wide JPEG. |
| `supabase/schema.sql` | Tables and row-level security. Safe to run more than once. |
| `scripts/build.mjs` | Copies the public files into `_site/` and writes `config.js` from env vars. |
| `scripts/smoke.mjs` | End-to-end check of a real Supabase project. |
| `scripts/manifest.js` | Prints the image prompt for every image slide (`node scripts/manifest.js [deckId]`). |
| `dev/mock-supabase.py` | Local stand-in for Supabase, used to test voting without a real project. |
| `.github/workflows/deploy.yml` | On every push to `main`: test, build, deploy to GitHub Pages. |
| `tests/` | `node:test` suites. They cover game logic, decks, slides, scores, the API client, the build, and that every asset exists. |
| `docs/superpowers/` | Original design spec and build plan. History only. |

## Commands

```bash
npm test             # all unit tests; must pass before any push
npm run build        # writes _site/ (set SUPABASE_URL + SUPABASE_ANON_KEY to switch voting on)
npm run dev          # static server on http://127.0.0.1:8777, voting off
npm run dev:voting   # site + mock Supabase on http://127.0.0.1:8778, voting on
```

Add `?secs=2` to any URL to shorten slides for testing. Open a second tab at `/?room=<code shown on the host screen>` to act as a judge's phone.

Requirements: Node 22 or newer and Python 3.9 or newer. Nothing to install.

## Deploying (fresh fork or new owner)

Each step is marked **[agent]** or **[human]**. A human must handle account creation, sign-ins, tokens, and dashboard settings. An agent must not enter credentials on anyone's behalf.

1. **[human] Create a Supabase project** at supabase.com (the free tier is fine).
2. **[human or agent with DB access] Apply the schema.** Paste `supabase/schema.sql` into the Supabase SQL Editor and click Run. With a connection string you can instead run `psql "$DATABASE_URL" -f supabase/schema.sql`.
3. **[human] Copy two values** from Project Settings → API: the **Project URL** and the **anon public key**. The anon key is designed to be public; the row-level security in the schema limits what it can do.
4. **[agent] Smoke-test the project:**
   ```bash
   SUPABASE_URL=<url> SUPABASE_ANON_KEY=<anon key> node scripts/smoke.mjs
   ```
   All 8 checks must pass. A failure on "late vote is blocked" means the schema's policies didn't apply.
5. **[human] Make the GitHub repo public.** GitHub Pages is free only for public repos. There is no limit on how many public repos can use Pages.
6. **[human] Repo → Settings → Pages → Source: GitHub Actions.**
7. **[human] Repo → Settings → Secrets and variables → Actions → Variables tab.** Add `SUPABASE_URL` and `SUPABASE_ANON_KEY`. Use **Variables**, not Secrets: both values end up in the public page anyway. Skip this step to deploy without phone voting.
8. **[agent] Push to `main`,** or re-run the "Test and deploy" workflow. It runs the tests, builds `_site/` and publishes it.
9. **[agent] Verify the live site:**
   ```bash
   SITE=https://<owner>.github.io/<repo>/
   curl -s -o /dev/null -w "%{http_code}\n" "$SITE"      # 200
   curl -s "$SITE" | grep -c 'class="credit"'                     # 1 (RVezy credit link)
   curl -s "$SITE/config.js" | grep -c supabase.co                # 1 if voting is on
   curl -s -o /dev/null -w "%{http_code}\n" "$SITE/assets/cartpool-title.jpg"   # 200
   ```
   Then open the site in a browser and play one turn with `?secs=2`, with a second tab open at `?room=<code>`. Check that the vote count goes up, that closing the vote shows the average, and that the scoreboard ranks the presenter.

Search engines: the page is meant to be indexed. It has a meta description, `robots.txt` allows everything, and the footer carries a followed link to rvezy.com. Don't add `noindex`/`nofollow` or a `rel="nofollow"` on that link. (`robots.txt` only takes effect on a custom domain; crawlers ignore it on a `github.io/<repo>/` path.)

## Adding a deck

Each new deck costs about 14–18 image credits. Images run about 3.5 each, 4–5 per deck; charts and diagrams are drawn in code and cost nothing.

1. **Pick a category** (`startup`, `conspiracy` or `business`) and write the deck in `decks.js`. Copy the shape of an existing deck in that category: 7 slides, slide 1 uses the `title` layout, and exactly one slide has `curveball: true`.
2. **Give it its own art style** in `STYLES`. It should make fun of the idea itself; for example, the LinkedIn-for-dogs deck uses earnest '90s motivational-poster photography. Wrap it in `styled(...)` so it ends with the no-text clause. No two decks may share a style.
3. **Generate the images.** Get the prompts with `node scripts/manifest.js <deckId>` (each already includes the deck's style). Use any image generator at a 1:1 aspect ratio. The original set used Higgsfield `gpt_image_2_5`.
4. **Resize each image** into `assets/<key>.jpg`:
   ```bash
   ffmpeg -y -i raw/<key>.png -vf scale=768:-1 -q:v 3 assets/<key>.jpg
   ```
   Keep the source PNGs in `raw/`, which git ignores.
5. **Look at every image** before committing. Regenerate any that contain text, anything off-brief, or anything not office safe. Dark images can be brightened with `-vf "scale=768:-1,eq=gamma=1.6"`.
6. **Run `npm test`.** It fails on a missing image, a headline over 5 words, a duplicate style, or a missing or doubled curveball. Then push; the workflow deploys it.

If a category gets a fifth deck, update the count assertion in `tests/decks.test.js`.

## Content rules (non-negotiable)

- **Office safe:** no politics, religion, real people or real companies, sex, violence, health scares, or anything punching down. Conspiracies stay on harmless targets like pigeons, printers and Mondays.
- **Minimal text:** headlines of 5 words or fewer, no bullet lists. The presenter supplies the story.
- **Images contain no text, logos or signage.** Every style prompt says so.
- **Every deck has its own art style.** That's the joke.

## Behaviour to preserve

- **Slides are 14 seconds** (`SLIDE_MS` in `app.js`). The countdown sits bottom-right and turns red at 5 seconds. **Tapping the timer skips to the next slide** and restarts the countdown. `Esc` abandons a pitch and returns the deck to the pool.
- **The slide clock runs on `setInterval`**, not `requestAnimationFrame`, which freezes when the window is hidden or covered (for example during a screen share).
- **No deck repeats within a game.** "Finish & judge" works after any number of turns, since headcount is unknown.
- **The room code is saved on load,** so the QR code stays the same after a refresh. Judges scan once per game, and phones poll every 2 s.
- **Votes are allowed only while a round is open.** The database enforces this through RLS, not just the UI. One vote per phone per round, changeable until close.
- **Supabase can reply with an empty 2xx body** (inserts, updates, a changed vote). `api.js` treats an empty body as success. Don't call `res.json()` blindly.
- **The page avoids `confirm()`.** "New game" uses a tap-twice button instead.
- **If Supabase is unreachable, the game falls back to the tap-to-crown screen.** Never block a turn on the network.
- **The credit footer stays small, centred and at the bottom.** It reads "Brought to you by the marketing team at RVezy – RV Rental Marketplace", linking to https://www.rvezy.com/. It's in static HTML so crawlers see it without running scripts. The presentation stage covers it, and the game stays the main thing on every screen.
