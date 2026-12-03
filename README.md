# Pitch Deck Karaoke

Pitch a startup deck you've never seen. Seven slides, 14 seconds each, no going back. Everyone else scores you 1 to 10 from their phone, and a scoreboard crowns the winner.

- **12 decks** in three categories: Fake Startup, Light-hearted Conspiracy, and Serious Business (which isn't). Each deck has its own deliberately terrible art style.
- **Phone voting:** judges scan a QR code once per game, and their phone switches between "waiting" and the 1–10 buttons on its own.
- **Office safe,** with minimal text on the slides so the presenter has to freestyle.

## Play

Open the site on the laptop that drives the TV. Type a name, hit **Deal**, and pick a card. Tap the timer to skip ahead. After each pitch, close the vote and move on to the next presenter. **Finish & judge** shows the scoreboard.

## Run it locally

```bash
npm test
npm run dev:voting     # http://127.0.0.1:8778/?secs=2, plus a mock voting backend
```

## Deploy your own

Static hosting on GitHub Pages, plus an optional free Supabase project for phone voting. The full steps, written so an agent can follow them, are in **[AGENTS.md](AGENTS.md#deploying-fresh-fork-or-new-owner)**. In short: apply `supabase/schema.sql`, set the `SUPABASE_URL` and `SUPABASE_ANON_KEY` repo variables, set Pages to deploy from GitHub Actions, and push.

## Add a deck

See [AGENTS.md → Adding a deck](AGENTS.md#adding-a-deck). It takes about 4–5 generated images per deck.

## License

Code: MIT. See [LICENSE](LICENSE).

The deck images in `assets/` were AI-generated. Use them as you like, as-is; no warranty about their copyright status in your jurisdiction.
