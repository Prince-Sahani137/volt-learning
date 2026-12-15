# Volt

Free, open-source, interactive CBSE learning in the browser. Predict → explore → solve → understand. No login required.

**Status:** Phase 2 complete — all six CBSE Class 12 Electrostatics lessons are playable end to end and published after review. The player has five physics widgets (`coulombGraph`, `chargeSandbox`, `vectorAdder`, `fluxCanvas`, `gaussSheet`), Volt the mascot, XP/levels/badges/IST streaks, WebAudio SFX + Web Speech voice, dark mode, and installable offline PWA support. See `docs/lesson-schema.md` for the lesson format.

## Scope (v1)

- **CBSE Class 12 Physics → Electrostatics**, 6 lessons × 8–12 screens:
  1. Charge and conservation
  2. Coulomb's law
  3. Superposition and electric fields
  4. Field lines and flux
  5. Gauss's law I
  6. Gauss's law II
- Each lesson ends with an **Exam Corner** screen: PYQ-inspired / board-pattern questions, adapted in our own words and attributed — never copied verbatim.
- Free and open source. **Code:** AGPL-3.0 (`LICENSE`). **Lessons:** CC BY-SA 4.0 (`content/LICENSE`).
- No-login-first: progress stays in the browser; optional anonymous sync key later.

## Repo layout

```
apps/web/                                              Vite + React + TS + Tailwind player + PWA (phase 1)
  plugins/volt-content.ts                              serves content/*.json at /lessons/... in dev and build
  src/screens/                                         Explain, Explore, Predict (MCQ), Order, Numeric, Exam
  src/components/widgets/                              coulombGraph, chargeSandbox, vectorAdder, fluxCanvas, gaussSheet
  src/lib/                                             content loader, Zustand stores, gamification, sound, numeric parser
packages/schema/                                       zod schema, types, content validator
content/cbse/class12/physics/electrostatics/*.json     lesson data
workers/sync/                                          Worker + D1 sync API (phase 4)
docs/                                                  schema reference
```

## Quick start

```bash
pnpm install        # Node >= 22, pnpm >= 10
pnpm dev            # player at http://localhost:5173 (hot reload, lessons from content/)
pnpm validate       # validate every lesson JSON file in content/
pnpm test           # schema + web unit tests
pnpm typecheck
pnpm build          # validate + production build into apps/web/dist (emits lessons + service worker)
pnpm preview        # serve the production build locally
```

## How the player works

- **Lesson data stays data.** Lessons live in `content/` and are served as static JSON at `/lessons/...`; the Vite plugin emits them plus `/lessons/manifest.json` into the build and workbox precaches them so installed copies work offline.
- **One idea per screen.** Volt (inline SVG lightning mascot) speaks each screen's `say` line in a bubble. Screens: `explain`, `explore` (widget + task metric unlock), `predict` (one-tap MCQ), `order` (tap-to-order), `numeric` (friendly parser: decimals, `2.7e6`, `2.7 × 10^-17`, superscripts; tolerance checking + common-slip feedback), `exam` (Exam Corner).
- **Gamification.** XP per screen (explain 5, explore/predict/order 10, numeric 15, exam 20), ×1.5 for first try with no hints, +25 lesson completion bonus. 8 Indian-flavoured levels (`Curious` → `Legend of Volt`), 15 badges including one per lesson topic, IST day streaks with one automatic weekly freeze. No public leaderboard.
- **Sound.** WebAudio synth SFX (tap, correct, wrong, lesson complete) + optional Web Speech read-aloud (prefers `en-IN`). On by default, persistent mute; voice is silently skipped where unavailable. Audio unlocks on the first user gesture.
- **Local-first progress.** `localStorage` keys `volt.progress.v1` (lessons, activity dates, badges, XP) and `volt.settings.v1` (sound, voice, theme). Reset from the home page. No analytics, no PII, no network calls beyond loading static files.

## Deploying to Cloudflare Pages

Static SPA, no server needed in phase 1.

| Setting | Value |
| --- | --- |
| Build command | `pnpm build` |
| Output directory | `apps/web/dist` |
| Node version | 22 or newer |

`apps/web/public/_redirects` (`/* /index.html 200`) provides SPA fallback; `_headers` sets long-lived caching for hashed assets and a short revalidate window for `/lessons/*`. The service worker, web manifest, icons and all lessons are generated into `apps/web/dist`.

## Lesson authoring in one minute

Open `docs/lesson-schema.md`. A lesson is one JSON file: metadata, `screens[]`, `sources[]`, and `review`. Authors write **data only** — no code. New screen types and widget kinds are added as app components, not by contributors.

Review rules:

- Every numeric answer, unit and sign is recomputed by a reviewer.
- Every `predict` option has its own explanation; exactly one is correct.
- `commonSlips` must be outside tolerance of the answer.
- Lessons stay `draft` until reviewed. The production manifest ships only `published` lessons; `pnpm dev` still lists drafts for preview.
- No copied textbook text, diagrams or verbatim exam questions — link to NCERT instead.
