# Volt

Free, open-source, interactive CBSE learning in the browser. Predict → explore → solve → understand. No login required.

**Status:** Phase 3 build complete — all six CBSE Class 12 Electrostatics lessons are published and playable, with teacher mode and per-screen classroom feedback added. The player has five physics widgets (`coulombGraph`, `chargeSandbox`, `vectorAdder`, `fluxCanvas`, `gaussSheet`), Volt the mascot, XP/levels/badges/IST streaks, WebAudio SFX + Web Speech voice, dark mode, installable offline PWA support, and a silent projector mode with arrow-key navigation. See `docs/lesson-schema.md` for the lesson format.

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
apps/web/                                              Vite + React + TS + Tailwind player + PWA
  plugins/volt-content.ts                              serves content/*.json at /lessons/... in dev and build
  src/screens/                                         Explain, Explore, Predict (MCQ), Order, Numeric, Exam + teacher navigation
  src/components/widgets/                              coulombGraph, chargeSandbox, vectorAdder, fluxCanvas, gaussSheet
  src/lib/                                             content loader, Zustand stores, gamification, sound, numeric parser, feedback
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
- **Local-first progress.** `localStorage` keys `volt.progress.v1` (lessons, activity dates, badges, XP), `volt.settings.v1` (sound, voice, theme) and `volt.feedback.v1` (classroom flags). Reset progress from the home page. No analytics, no PII, no network calls beyond loading static files.
- **Classroom feedback.** Every student screen has a quiet **“😕 Something confusing?”** button. A student picks a reason (explanation, wording, widget, checking, other) and can add a short note; it is saved on that device only. No account, no analytics.

## Teacher mode (projector)

Tap **Teach** in a lesson header. It is a click, not a keyboard shortcut, so it cannot be triggered by accident while typing.

- **Silent by default.** SFX and read-aloud are force-muted while teacher mode is on; the header shows a *Silent* pill. Turning teacher mode off restores the normal sound setting.
- **Projector layout.** Wider canvas, larger headings and body text, and a compact teacher bar that stays out of the way.
- **Arrow-key navigation.** `←` / `→` move between screens without solving them. Typing in a numeric answer or a feedback note never triggers navigation.
- **Step-through reveal.** Explain screens show one paragraph at a time with **Show next line**; the widget appears once the whole explanation is visible.
- **Hidden answers.** Correct/wrong feedback shows the verdict first; the explanation sits behind a **Reveal explanation** disclosure so the class can discuss before the answer is given away.
- **Class feedback inbox.** The teacher bar shows how many screens were flagged on this device. Open it to read each reason and note, remove one, or clear the lesson. Feedback is local-only; export/sync is planned for phase 4.
- Teacher mode is **session-only** — reloading the page returns to the student view, so a shared classroom device is not left muted.

## Deploying to Cloudflare Pages

Static SPA, no server needed in v1.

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
