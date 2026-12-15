# Volt

Free, open-source, interactive CBSE learning in the browser. Predict → explore → solve → understand. No login required.

**Status:** Phase 0 complete — lesson schema v1 frozen, three sample Electrostatics lessons written (draft), validation + tests passing. Player and accounts not built yet. See `docs/lesson-schema.md`.

## Scope (v1)

- **CBSE Class 12 Physics → Electrostatics**, 6 lessons × 8–12 screens:
  1. Charge and conservation *(sample drafted)*
  2. Coulomb's law *(sample drafted)*
  3. Superposition and electric fields *(sample drafted)*
  4. Field lines and flux intuition
  5. Gauss's law I
  6. Gauss's law II
- Each lesson ends with an **Exam Corner** screen: PYQ-inspired / board-pattern questions, adapted in our own words and attributed — never copied verbatim.
- Free and open source. **Code:** AGPL-3.0 (`LICENSE`). **Lessons:** CC BY-SA 4.0 (`content/LICENSE`).
- No-login-first: progress stays in the browser; optional anonymous sync key later.

## Repo layout

```
apps/web/                                              player + teacher mode (phase 1)
packages/schema/                                       zod schema, types, content validator
content/cbse/class12/physics/electrostatics/*.json     lesson data
workers/sync/                                          Worker + D1 sync API (phase 4)
docs/                                                  schema reference
```

## Quick start

```bash
pnpm install        # Node >= 22, pnpm >= 10
pnpm validate       # validate every lesson JSON file in content/
pnpm test           # schema unit tests + sample content checks
pnpm typecheck
```

## Lesson authoring in one minute

Open `docs/lesson-schema.md`. A lesson is one JSON file: metadata, `screens[]`, `sources[]`, and `review`. Authors write **data only** — no code. New screen types and widget kinds are added as app components, not by contributors.

Review rules:

- Every numeric answer, unit and sign is recomputed by a reviewer.
- Every `predict` option has its own explanation; exactly one is correct.
- `commonSlips` must be outside tolerance of the answer.
- Lessons stay `draft` until reviewed; only `published` lessons ship to students.
- No copied textbook text, diagrams or verbatim exam questions — link to NCERT instead.
