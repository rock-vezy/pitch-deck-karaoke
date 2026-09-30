# Pitch Deck Karaoke — Design (Prototype v0)

**Date:** 2026-09-29
**Owner:** Rock
**Format:** Single-page web app, published as a claude.ai Artifact (shareable link, no install)

## Purpose

Team game. A presenter is dealt a deck they have never seen and must pitch it live. Pechakucha pressure (auto-advancing, no going back) with Cards Against Humanity creativity, kept office safe. Non-participants are the judges and pick a winner in the room.

## Prototype scope

- **12 pre-written decks, 4 per category.** No AI generation in v0 — content is hand-written into the app, so it is instant and can't fail.
- **No repeats in a session.** Once a deck is presented it leaves the pool. One session = 1 to 12 presenters; headcount is unknown, so judging can start after any number of turns.
- **Winner is decided by the judges, not the app.** The app shows a recap to help them choose; no scoring, voting or tallying.

## Categories

- **Fake Startup** — e.g. "Uber, but for returning shopping carts"
- **Light-hearted Conspiracy** — e.g. "Pigeons are running the stock market"
- **Serious Business** (not serious) — e.g. "Q3 Synergy Realignment of the Snack Drawer"

## Core flow

1. **Deal** — Presenter enters their name, hits "Deal". Up to three cards flip up from the remaining pool, one per category where available (if a category is used up, fill from the others). Each card shows title + one-line teaser. One **Reshuffle** per turn (swaps in other unused decks where possible).
2. **Pick** — Presenter picks a card. Short "Get ready… 3-2-1" screen.
3. **Present** — 7 slides × 14 seconds, auto-advance, full screen. Bottom-right countdown; last 5 seconds pulse red. No pause, no back. `Esc` aborts (deck returns to the pool).
4. **Applause** — End card with presenter name + deck title, then **Next presenter**. Pool counter shows decks remaining (e.g. "6 decks left").
5. **Judges' recap** — Available any time via a "Finish & judge" button, and automatically after the 9th deck: a grid of every presenter name + deck title (+ category), headed "Judges, pick your winner." Tapping a tile crowns it with a winner badge (purely visual, for the reveal). "New game" resets the pool.

Total talk time: 1m 38s per presenter (changed from 21 s to 14 s per slide on 2026-09-30).

## Slide structures (7 slides each)

| # | Fake Startup | Conspiracy | Serious Business |
|---|---|---|---|
| 1 | Title + tagline | Title + "They don't want you to see this" | Title + "Confidential — Do Not Distribute" |
| 2 | The Problem | What We Were Told | Executive Summary |
| 3 | Our Solution | The Evidence (chart) | Strategic Framework (2×2) |
| 4 | Market Size (absurd number) | Connecting the Dots (red-string board) | KPIs (chart) |
| 5 | Traction (chart) | The Timeline | Roadmap |
| 6 | The Team | Who Benefits? | Org Chart |
| 7 | The Ask | Wake Up | Next Steps / Q&A |

Slides stay sparse: a headline, 0–3 short bullets or one big number/visual. The presenter supplies the story. Each deck has one curveball slide (a caption that doesn't obviously fit) to force improvisation.

## Content rules

Office safe: no politics, religion, real people or real companies, sex, violence, health scares, or anything punching down. Conspiracies target harmless subjects (pigeons, the office printer, Mondays). Tone: absurd, wordy-corporate, deadpan. Decks are stored as a JSON-like data array in the page so more can be added (or AI-generated later) without touching the rendering code.

## Visuals

**Vibe:** goofy clip-art and early-2000s CD-ROM encyclopedia (Encarta-era): glossy stock-photo cutouts, WordArt-ish headlines, beveled buttons, drop shadows, "Did you know?" sidebars.

**Minimal text.** Most slides are a picture + a 1–5 word headline. Bullets are rare and short. The presenter freestyles the rest.

**Images: generated with Higgsfield**, one per image-bearing slide (~5 per deck, ~45 total), pre-generated once and bundled with the artifact (no generation at play time). Style prompt locked across all images so the set looks cohesive: clip-art / encyclopedia illustration, white or simple background, slightly off, deadpan. Office-safe rules apply to images too. Pilot 1 deck first to lock the style before generating the rest.

**Code-drawn slides** (no image needed): `chart` (bar/line SVG with nonsense axes), `bignumber`, `quad` (2×2), `redstring` (over image cutouts), `timeline`.

**Category looks:** startup = bright gradient pitch deck; conspiracy = corkboard/manila, typewriter font; serious business = beige corporate template.

**Timer:** small countdown counter in the bottom-right corner of every slide (21 → 0), turning red and pulsing for the last 5 seconds. Plus a thin progress bar and slide count (e.g. 3/7).

Built for a laptop mirrored to a TV: large type, high contrast, 16:9 stage that letterboxes on other screens.

## State

Session state (pool, presenters, winner) lives in memory with a best-effort `localStorage` backup so an accidental refresh doesn't wipe the game. Nothing shared between devices.

## Out of scope (v0)

AI-generated decks at play time, in-app voting/scoring, accounts, multi-device sync, image generation at play time.

## Later (v1 candidates)

AI-generated cards and decks on demand; RVezy wildcard category.

## Success criteria

- Deal → first slide in under 5 s.
- 9 presenters can play through with no deck repeated.
- Nothing on screen a person would hesitate to show in an all-hands.
