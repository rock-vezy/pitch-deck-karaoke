# Deploying Pitch Deck Karaoke

Static site on GitHub Pages; votes live in a free Supabase project.

## 1. Supabase (once)
1. Create a project at supabase.com.
2. SQL Editor → New query → paste `supabase/schema.sql` → Run.
3. Project Settings → API: copy the Project URL and the anon public key into `config.js`.
   The anon key is meant to be public. The rules in `schema.sql` only allow votes while a round is open.

Leave `config.js` blank to play without phone voting (the laptop shows a tap-to-crown screen instead).

## 2. GitHub Pages
1. Push this folder to a GitHub repo (public, or private on a paid plan).
2. Repo → Settings → Pages → Source: "Deploy from a branch", branch `main`, folder `/ (root)`.
3. The site appears at `https://<user>.github.io/<repo>/` within a minute or two.

## On the night
- Open the site on the laptop that drives the TV. The home screen shows the QR code for judges.
- Judges scan once. Their phones switch between "waiting" and the 1–10 buttons automatically.
- After each pitch: watch the vote count, tap **Close voting**, then **Next presenter**.
- **Finish & judge** shows the scoreboard. **New game** starts a fresh room code.
- Tap the timer to skip to the next slide. `Esc` abandons a pitch (the deck goes back in the pool).
- Add `?secs=3` to the URL for a fast rehearsal.
