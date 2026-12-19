# Volt

Free, open-source, interactive CBSE learning in the browser. Predict → explore → solve → understand. No login required.

**Status:** all twenty-four CBSE Class 12 Physics lessons across ten chapters are published and playable, with class → subject → chapter → lesson browsing, teacher mode, per-screen classroom feedback, and optional account-free sync. The player has twenty-four physics widgets (`coulombGraph`, `chargeSandbox`, `vectorAdder`, `fluxCanvas`, `gaussSheet`, `forceBalance`, `chargeShare`, `nullPoint`, `fluxTilt`, `potentialMap`, `capacitorLab`, `circuitLab`, `magneticForce`, `lensLab`, `interferenceLab`, `polariserLab`, `magnetField`, `dipNeedle`, `inductionLab`, `lenzLab`, `acScope`, `lcrLab`, `emWaveLab`, `spectrumLab`), Volt the mascot, XP/levels/badges/IST streaks, WebAudio SFX + Web Speech voice, dark mode, installable offline PWA support, and a silent projector mode with arrow-key navigation. See `docs/lesson-schema.md` for the lesson format, `docs/sync-api.md` for the sync API and `docs/security.md` for the security model (CSP, headers, key handling) and `docs/deploy.md` for the Cloudflare Pages + Worker deployment steps.

## Scope (v1)

- **CBSE Class 12 Physics**, 10 chapters, 24 lessons × 8–12 screens:
  - **Electric Charges and Fields**
    1. Charge and conservation
    2. Coulomb's law
    3. Superposition and electric fields
    4. Field lines and flux
    5. Gauss's law I
    6. Gauss's law II
  - **Electrostatic Potential and Capacitance**
    7. Potential and potential energy
    8. Capacitors and dielectrics
  - **Current Electricity**
    9. Ohm's law and resistance
    10. Series, parallel and internal resistance
  - **Moving Charges and Magnetism**
    11. Force on a moving charge
    12. Circular motion and the cyclotron
  - **Magnetism and Matter**
    13. Bar magnets and Earth's magnetism
    14. Magnetic materials and the dip needle
  - **Electromagnetic Induction**
    15. Magnetic flux and Faraday's law
    16. Lenz's law and inductance
  - **Alternating Current**
    17. AC voltage, RMS and phasors
    18. Series LCR circuits and resonance
  - **Electromagnetic Waves**
    19. Displacement current and EM waves
    20. The electromagnetic spectrum
  - **Ray Optics and Optical Instruments**
    21. Lenses and image formation
    22. The magnifying glass and lens power
  - **Wave Optics**
    23. Young's double slit
    24. Diffraction and polarisation
- Each lesson ends with an **Exam Corner** screen: PYQ-inspired / board-pattern questions, adapted in our own words and attributed — never copied verbatim.
- Free and open source. **Code:** AGPL-3.0 (`LICENSE`). **Lessons:** CC BY-SA 4.0 (`content/LICENSE`).
- No-login-first: progress stays in the browser; optional anonymous sync key plus JSON export/import when you want a second device.

## Repo layout

```
apps/web/                                              Vite + React + TS + Tailwind player + PWA
  plugins/volt-content.ts                              serves content/*.json at /lessons/... in dev and build
  src/screens/                                         Explain, Explore, Predict (MCQ), Order, Numeric, Exam + teacher navigation
  src/components/widgets/                              coulombGraph, chargeSandbox, vectorAdder, fluxCanvas, gaussSheet, forceBalance,
                                                      chargeShare, nullPoint, fluxTilt, potentialMap, capacitorLab, circuitLab,
                                                      magneticForce, lensLab, interferenceLab, polariserLab,
                                                      magnetField, dipNeedle, inductionLab, lenzLab, acScope, lcrLab,
                                                      emWaveLab, spectrumLab
  src/lib/                                             content loader, Zustand stores, gamification, sound, numeric parser, feedback, sync
packages/schema/                                       zod schema, types, content validator
content/cbse/class12/physics/*/*.json
                                                      lesson data
workers/sync/                                          Worker + D1 sync API, migrations, tests
docs/                                                  schema reference + sync API
```

## Quick start

```bash
pnpm install        # Node >= 22, pnpm >= 10
pnpm dev            # player at http://localhost:5173 (hot reload, lessons from content/)
pnpm validate       # validate every lesson JSON file in content/
pnpm test           # schema + web + sync worker unit tests
pnpm typecheck
pnpm build          # validate + production build into apps/web/dist (emits lessons + service worker)
pnpm preview        # serve the production build locally
```

## How the player works

- **Browse by class, subject, chapter, lesson.** The home page shows Class 10 / Class 12 shelves, subjects for the selected class, chapters for a subject, and the lesson list for a chapter. All of it is built from `/lessons/manifest.json`, so publishing a lesson in a new class or chapter makes it appear automatically — no navigation code to edit.
- **Lesson data stays data.** Lessons live in `content/` and are served as static JSON at `/lessons/...`; the Vite plugin emits them plus `/lessons/manifest.json` into the build and workbox precaches them so installed copies work offline.
- **One idea per screen, taught from scratch.** Each lesson opens with an animated explanation written for a complete beginner: everyday analogies, terms defined in plain words, every formula broken down symbol by symbol in its own card, and step-by-step worked examples, plus an "Introduction to the chapter" page that explains the basic ideas and units from scratch with a `chargeBasics`-style animation and long read-aloud narration; supported by one of thirty-two live, narrated SVG concept animations (with play/pause, replay, scrubbing and speed controls) before moving to interactive practice. Volt (inline SVG lightning mascot) speaks each screen's `say` line in a bubble. Screens: `explain`, `explore` (widget + task metric unlock), `predict` (one-tap MCQ), `order` (tap-to-order), `numeric` (friendly parser: decimals, `2.7e6`, `2.7 × 10^-17`, superscripts; tolerance checking + common-slip feedback), `exam` (Exam Corner).
- **Gamification.** XP per screen (explain 5, explore/predict/order 10, numeric 15, exam 20), ×1.5 for first try with no hints, +25 lesson completion bonus. 8 Indian-flavoured levels (`Curious` → `Legend of Volt`), 15 badges including one per lesson topic, IST day streaks with one automatic weekly freeze. No public leaderboard.
- **Sound.** WebAudio synth SFX (tap, correct, wrong, step, lesson complete) + optional Web Speech read-aloud in English or Hinglish. A **Voice settings** dialog (microphone button in the header) lists every voice the device exposes, auto-picks the most natural voice for the active language (prefers Google/Microsoft/neural/online voices over basic eSpeak-style voices), lets the user override and preview it, and remembers the choice. On by default, persistent mute; voice is silently skipped where unavailable. Audio unlocks on the first user gesture. On Linux desktops only eSpeak may be installed — use Chrome/Edge on Android/Windows or install a neural voice such as Piper for a natural voice.
- **Local-first progress.** `localStorage` keys `volt.progress.v1` (lessons, activity dates, badges, XP), `volt.settings.v1` (sound, voice, narration language, chosen narrator voice, theme), `volt.feedback.v1` (classroom flags) and `volt.sync.v1` (sync key + last sync time). Reset progress from the home page. No analytics, no PII, no network calls unless you turn on sync.
- **Classroom feedback.** Every student screen has a quiet **“😕 Something confusing?”** button. A student picks a reason (explanation, wording, widget, checking, other) and can add a short note; it is saved on that device and travels with a sync or backup. No account, no analytics.

## Teacher mode (projector)

Tap **Teach** in a lesson header. It is a click, not a keyboard shortcut, so it cannot be triggered by accident while typing.

- **Silent by default.** SFX and read-aloud are force-muted while teacher mode is on; the header shows a *Silent* pill. Turning teacher mode off restores the normal sound setting.
- **Projector layout.** Wider canvas, larger headings and body text, and a compact teacher bar that stays out of the way.
- **Arrow-key navigation.** `←` / `→` move between screens without solving them. Typing in a numeric answer or a feedback note never triggers navigation.
- **Step-through reveal.** Explain screens show one paragraph at a time with **Show next line**; the widget appears once the whole explanation is visible.
- **Hidden answers.** Correct/wrong feedback shows the verdict first; the explanation sits behind a **Reveal explanation** disclosure so the class can discuss before the answer is given away.
- **Class feedback inbox.** The teacher bar shows how many screens were flagged on this device. Open it to read each reason and note, remove one, or clear the lesson. Flags are stored per device: collect them by exporting a backup file or syncing that device to a key. Snapshots are not merged, so one shared class key is not supported yet.
- Teacher mode is **session-only** — reloading the page returns to the student view, so a shared classroom device is not left muted.

## Your data, backup and sync

Open **Your data & sync** on the home page (`/data`).

- **On this device.** XP, screens, completed lessons, badges and flag counts, all from `localStorage`.
- **Backup file.** Download a JSON snapshot or import one back. Import replaces local progress and flags, and asks for confirmation first. Bad files are rejected with a readable message.
- **Sync key.** Create a 43-character random key, or paste one from another device. Save it: the server stores only its SHA-256 hash, so a lost key is unrecoverable. "Send this device" and "Restore from cloud" are manual and last-write-wins; there is no merge.
- **Off switch.** "Delete cloud copy" removes the stored snapshot; "Forget this key" removes the key locally. No name, email, school or device ID is collected, and there is no admin read path.

Sync is optional: without `VITE_SYNC_URL`, the app stays fully local and only export/import are shown. Server setup, endpoints and the payload shape are in [`docs/sync-api.md`](docs/sync-api.md).

## Deploying to Cloudflare Pages

Static SPA, no server needed in v1.

| Setting | Value |
| --- | --- |
| Build command | `pnpm build` |
| Output directory | `apps/web/dist` |
| Node version | 22 or newer |
| Env var (optional) | `VITE_SYNC_URL=https://volt-sync.<account>.workers.dev` |

`apps/web/public/_redirects` (`/* /index.html 200`) provides SPA fallback; `_headers` sets long-lived caching for hashed assets and a short revalidate window for `/lessons/*`. The service worker, web manifest, icons and all lessons are generated into `apps/web/dist`.

The sync Worker is separate: see `workers/sync/` and `docs/sync-api.md` for D1 creation, migrations, `ALLOWED_ORIGIN` and deploy.

## Lesson authoring in one minute

Open `docs/lesson-schema.md`. A lesson is one JSON file: metadata, `screens[]`, `sources[]`, and `review`. Authors write **data only** — no code. New screen types and widget kinds are added as app components, not by contributors.

Review rules:

- Every numeric answer, unit and sign is recomputed by a reviewer.
- Every `predict` option has its own explanation; exactly one is correct.
- `commonSlips` must be outside tolerance of the answer.
- Lessons stay `draft` until reviewed. The production manifest ships only `published` lessons; `pnpm dev` still lists drafts for preview.
- No copied textbook text, diagrams or verbatim exam questions — link to NCERT instead.
