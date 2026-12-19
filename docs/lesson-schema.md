# Volt lesson schema — v1 (frozen 2026-12-15)

Defined in `packages/schema/src/lesson.ts` (zod). Import the validator:

```ts
import { LessonSchema, withinTolerance } from "@volt/schema";

const result = LessonSchema.safeParse(json);
if (!result.success) console.error(result.error.issues);
```

Run `pnpm validate` from the repo root to check every JSON file under `content/`.

All objects are **strict**: unknown keys are rejected so typos in lesson files fail fast.

## Top-level `Lesson`

| Field | Type | Notes |
|---|---|---|
| `schemaVersion` | `1` | Literal; bump only for breaking changes |
| `id` | kebab-case slug, 2–64 chars | Globally unique; prefix with board/class/subject/chapter |
| `board` | `"cbse"` | More boards are added as enum values (non-breaking) |
| `class` | `9 \| 10 \| 11 \| 12` | |
| `subject` | `"physics" \| "chemistry" \| "maths" \| "biology"` | |
| `chapter` | kebab-case slug | e.g. `electrostatics` |
| `title` | 3–80 chars | |
| `language` | `"en" \| "hi"` | |
| `estimatedMinutes` | integer 3–30 | |
| `screens` | array of **8–12** screens | Last screen must be `exam`; screen ids unique |
| `sources` | 1–6 `{ label, url }` | Link to NCERT chapter; never paste textbook text |
| `review` | `{ status, reviewers[], lastReviewed?, notes? }` | `status`: `draft` → `in-review` → `published` |

XP, streaks and badges are computed by the player — they are **not** fields in lesson data.

## Common screen fields

Every screen has `id` (kebab-case, unique in the lesson), an optional `say` — Volt's speech bubble line in English (max 260 chars) — and an optional `sayHi`, the same line in **Hinglish** (Roman-script Hindi mixed with English physics terms, max 320 chars, never Devanagari). The player has an EN/HI narration toggle: both the speech bubble text and the spoken voice follow it, and the preference is saved locally. Every screen in the corpus ships both `say` and `sayHi`. A Voice settings dialog lists the device's installed voices, auto-selects the most natural voice for the active language (ranking Google/Microsoft/neural/online voices above eSpeak-style basic voices), and stores a manual override in `volt.settings.v1`.

## Screen types

### `explain`

Teaches one idea in a short, interactive screen: a short `body` + animation, a one-tap `check`, then compact takeaways. Longer teaching paragraphs live in `deepDive`, collapsed under "Go deeper" so the screen never feels like a lecture.

```json
{
  "id": "two-kinds",
  "type": "explain",
  "say": "Rub a plastic scale on your hair — it pulls bits of paper.",
  "title": "Two kinds of charge",
  "body": "There are two kinds of charge, positive and negative...",
  "check": {
    "prompt": "What happens when two like charges meet?",
    "hint": "Like charges behave like matching magnet poles.",
    "options": [
      { "id": "opt-repel", "text": "They repel.", "correct": true, "explanation": "Like charges push each other away." },
      { "id": "opt-attract", "text": "They attract.", "correct": false, "explanation": "Opposite charges attract." }
    ]
  },
  "deepDive": ["The full teacher-style explanation continues here..."],
  "cta": "Continue",
  "widget": { "kind": "chargeSandbox" }
}
```

`title`, `cta` and `widget` are optional. `body` should stay short (corpus max 500 chars); `deepDive` holds up to 4 longer paragraphs. `check` is a 2–4 option quick check with exactly one correct option and an explanation for every option, same rules as `predict`. `analogy`, `formula`, `keyPoints` and `workedExample` are revealed after the check as compact cards or inside "Go deeper".

### `predict`

Multiple choice with a specific explanation for **every** option.

```json
{
  "id": "rod-and-silk",
  "type": "predict",
  "prompt": "A glass rod rubbed with silk becomes positively charged. What happened to the silk?",
  "hint": "Think about what is transferred when you rub.",
  "options": [
    { "id": "gained-electrons", "text": "It gained electrons from the rod.", "correct": true, "explanation": "..." },
    { "id": "lost-electrons", "text": "It lost electrons to the rod.", "correct": false, "explanation": "..." }
  ]
}
```

- 2–6 options, unique option ids, exactly **one** `correct: true`.
- Every option needs a non-empty `explanation` (max 400 chars).
- `hint` optional (max 240 chars).

### `explore`

An interactive widget plus an optional declarative completion task.

```json
{
  "id": "coulomb-explorer",
  "type": "explore",
  "prompt": "Explore how the force depends on the charges and their separation.",
  "widget": { "kind": "coulombGraph" },
  "task": {
    "description": "Set both charges to 1 µC and move them close enough that the force reaches at least 9 mN.",
    "metric": "F",
    "op": ">=",
    "value": 0.009
  },
  "successText": "At q₁ = q₂ = 1 µC and r = 1 m, F = 9 mN..."
}
```

A task is evaluated as `metric <op> value` using the live values emitted by the widget. `op` is one of `>=`, `<=`, `>`, `<`, `==`, `!=`. The metric must be one the widget emits (checked by the schema). Without a task, the screen completes after the student interacts with the widget.

### `order` (tap-to-order)

```json
{
  "id": "steps-for-net-field",
  "type": "order",
  "prompt": "Arrange the steps in the right order.",
  "items": [
    { "id": "choose-axes", "text": "Choose axes and locate the point and all charges" },
    { "id": "magnitudes", "text": "Compute E_i = k|q_i|/r_i² for each charge" }
  ],
  "correctOrder": ["choose-axes", "magnitudes"],
  "hint": "Start with the geometry.",
  "explanation": "Components turn a vector sum into simple algebra."
}
```

2–7 items with unique ids. `correctOrder` must contain every item id exactly once.

### `numeric`

Typed answer checked by code, never by an LLM.

```json
{
  "id": "count-electrons",
  "type": "numeric",
  "prompt": "A body carries a charge of −3.2 × 10⁻¹⁷ C. How many excess electrons does it carry?",
  "unit": "electrons",
  "answer": 200,
  "tolerance": { "mode": "relative", "value": 0.01 },
  "hints": [
    "Use Q = ne, so n = |Q| / e.",
    "Divide 3.2 × 10⁻¹⁷ C by 1.6 × 10⁻¹⁹ C."
  ],
  "commonSlips": [
    { "value": -200, "explanation": "Electron count cannot be negative..." }
  ],
  "explanation": "3.2 × 10⁻¹⁷ ÷ 1.6 × 10⁻¹⁹ = 200 electrons."
}
```

- **Tolerance:**
  - `{ "mode": "absolute", "value": 0.01 }` → accepts `answer ± 0.01`
  - `{ "mode": "relative", "value": 0.01 }` → accepts `answer ± 1%` (value is a fraction, max 1)
  - Relative tolerance is rejected when `answer` is `0`; use absolute.
- `hints`: 1–4 step-by-step hints (max 200 chars each), revealed one at a time.
- `commonSlips`: up to 6 `{ value, explanation }` entries for known wrong answers (e.g. forgetting to square `r`, forgetting cm → m). A slip value **must not** fall within tolerance of the answer, and values must be unique.
- `unit`, `hints`, `commonSlips`, `explanation` are optional; `answer` and `tolerance` are required.
- The check helper is exported as `withinTolerance(answer, submitted, tolerance)`.

### `exam` (Exam Corner)

Always the final screen. Holds a board-pattern / PYQ-inspired question plus attribution.

```json
{
  "id": "exam-corner",
  "type": "exam",
  "meta": {
    "source": "pyq-inspired",
    "note": "Adapted from CBSE board-pattern questions on quantisation of charge."
  },
  "question": {
    "kind": "numeric",
    "prompt": "How many electrons must be removed ...?",
    "unit": "electrons",
    "answer": 300,
    "tolerance": { "mode": "relative", "value": 0.01 }
  }
}
```

- `meta.source`: `cbse-board` | `cbse-compartment` | `cbse-sample` | `pyq-inspired`
- `meta.year` optional (2000–2100); `meta.note` required (max 240 chars); `meta.link` optional http(s) URL.
- `question.kind`: `"mcq"` (same fields as `predict`: `prompt`, `options`, optional `hint`) or `"numeric"` (same fields as `numeric` without `id`/`type`/`say`).
- **Never paste exam questions verbatim.** Reword the problem, attribute the pattern, link the paper/syllabus when available.

## Widgets

`explore` and `explain` screens reference a widget by `kind` with an optional `config`.

| `kind` | Config (all optional) | Emits metrics |
|---|---|---|
| `coulombGraph` | `q1Range`, `q2Range`, `rRange` (`{ min, max, step? }`); `initial: { q1?, q2?, r? }` | `q1`, `q2` (µC), `r` (m), `F` (N) |
| `chargeSandbox` | `initialQ1`, `initialQ2` (−10 to 10 µC), `draggable` | `q1`, `q2`, `sameSign` (1 or 0), `distance` |
| `vectorAdder` | `initialAngle` (0–180°) | `resultant` (0–2), `angle` (0–180°) |
| `fluxCanvas` | `initialE` (50–1000 N/C), `initialA` (0.5–5 m²), `initialAngle` (0–180°) | `E`, `A`, `angle`, `flux` (N m²/C) |
| `gaussSheet` | `initialQ` (−10 to 10 nC), `initialRadius` (0.4–1.5 m), `initialEnclosed` | `q` (nC), `enclosed` (1 or 0), `radius` (m), `flux` (N m²/C) |
| `forceBalance` | `mode` (`distance` or `charge`), `left: { q1, q2, r }`, `rightCharge`, `rightR`, `initial`, `range`, `tolerance` | `r` (m), `q` (µC), `leftForce`, `rightForce` (N), `tilt` (°), `balanced` (1 or 0) |
| `chargeShare` | `initialA`, `initialB`, `targetB` (−10 to 10 µC), `tolerance`, `allowGround` | `qA`, `qB`, `total` (µC), `moves`, `solved` (1 or 0) |
| `nullPoint` | `q1`, `q2` (−10 to 10 µC), `separation` (m), `initialX` (m), `tolerance` | `x` (m), `netForce` (N, signed), `leftForce`, `rightForce` (N), `solved` (1 or 0) |
| `fluxTilt` | `E` (N/C), `A` (m²), `targetFlux` (N m²/C), `initialAngle` (0–90°), `tolerance` | `flux` (N m²/C), `angle` (°), `solved` (1 or 0), `E`, `A` |
| `potentialMap` | `q1`, `q2` (−10 to 10 µC, `q2 = 0` for a single charge), `separation` (m), `initialX`, `initialY` (m), `targetV` (V), `tolerance` (V), `showEquipotentials` | `x`, `y` (m), `V` (V), `r` (m), `solved` (1 or 0) |
| `capacitorLab` | `initialA` (m²), `initialD` (mm), `initialK`, `initialV` (V), `targetMetric` (`C`, `Q` or `U`), `targetValue`, `tolerance` | `C` (pF), `Q` (pC), `U` (pJ), `E` (kV/m), `K`, `A`, `d`, `V`, `solved` (1 or 0) |
| `circuitLab` | `mode` (`single`, `series` or `parallel`), `allowModeSwitch`, `initialR1`, `initialR2` (Ω), `initialV` (V), `internalResistance`, `showInternal`, `targetMetric` (`I`, `Req`, `P` or `terminalV`), `targetValue`, `tolerance` | `I` (A), `Req` (Ω, external), `V1`, `V2` (V), `P` (W, external), `terminalV` (V), `solved` (1 or 0) |
| `magneticForce` | `initialSpeed` (10⁶ m/s), `initialField` (T), `targetMetric` (`F` or `r`), `targetValue`, `tolerance` | `F` (N), `r` (m), `speed` (10⁶ m/s), `B` (T), `solved` (1 or 0) |
| `lensLab` | `initialF` (cm), `initialU` (cm), `targetMetric` (`v` or `m`), `targetValue`, `tolerance` | `u`, `v` (cm, signed), `f` (cm), `m`, `solved` (1 or 0) |
| `interferenceLab` | `initialLambda` (nm), `initialSlitSeparation` (mm), `initialScreenDistance` (m), `targetBeta` (mm), `tolerance` | `beta` (mm), `lambda` (nm), `d` (mm), `D` (m), `solved` (1 or 0) |
| `polariserLab` | `initialAngle` (°), `targetIntensity` (% of first polariser), `tolerance` | `intensity` (%), `angle` (°), `solved` (1 or 0) |
| `magnetField` | `moment` (A m²), `initialDistance` (cm), `initialLine` (`axial` or `equatorial`), `targetValue` (µT), `tolerance` | `B` (µT), `r` (cm), `axial` (1 or 0), `solved` (1 or 0) |
| `dipNeedle` | `initialBH`, `initialBV` (µT), `declination` (°), `targetDip` (°), `tolerance` | `BH`, `BV`, `B` (µT), `dip` (°), `solved` (1 or 0) |
| `inductionLab` | `initialTurns`, `initialSpeed` (m/s), `initialDirection` (`towards` or `away`), `targetEmf` (mV, non-zero), `tolerance` | `emf` (mV, signed), `turns`, `speed` (m/s), `direction` (1 or −1), `solved` (1 or 0) |
| `lenzLab` | `initialPole` (`N` or `S`), `initialMotion` (`towards`, `away` or `stationary`), `initialSpeed` (m/s), `targetFace` (`north` or `south`) | `faceNorth` (1 or 0), `repel` (1 or 0), `current` (%), `motion` (1/0/−1), `pole` (1/0), `solved` (1 or 0) |
| `acScope` | `initialPeak` (V), `initialFrequency` (Hz), `initialCursorMs` (ms), `targetRms` (V), `tolerance` | `V0`, `rms`, `instant` (V), `freq` (Hz), `period`, `cursor` (ms), `solved` (1 or 0) |
| `lcrLab` | `resistance` (Ω), `voltage` (V RMS), `initialL` (H), `initialC` (µF), `initialFrequency` (Hz), `targetCurrent` (A), `tolerance` | `I` (A), `Z`, `XL`, `XC` (Ω), `phase` (°), `f0`, `freq` (Hz), `solved` (1 or 0) |
| `emWaveLab` | `initialE0` (V/m), `initialFrequency` (MHz), `targetMetric` (`B0` or `lambda`), `targetValue`, `tolerance` | `E0` (V/m), `B0` (µT), `freq` (MHz), `lambda` (m), `intensity` (W/m²), `solved` (1 or 0) |
| `spectrumLab` | `initialWavelength` (m), `targetBand` (`radio`, `microwave`, `infrared`, `visible`, `ultraviolet`, `xray` or `gamma`) | `lambda` (m), `freq` (Hz), `energyEv` (eV), `band` (0–6), `solved` (1 or 0) |

`forceBalance` is the learn-by-doing widget: a two-pan balance where the student levels the beam by dragging a separation (`distance` mode) or sliding a charge (`charge` mode). Exact force values stay hidden until the beam is level, so the puzzle teaches the inverse-square and charge-product rules before the formula appears.

`magneticForce`, `lensLab`, `interferenceLab`, `polariserLab`, `magnetField`, `dipNeedle`, `inductionLab`, `lenzLab`, `acScope`, `lcrLab`, `emWaveLab` and `spectrumLab` are slider labs as well: the diagram, the ray construction, the wave trace or the fringe pattern redraws as the student moves the controls, and the target relation is only explained on the next screen.

`potentialMap` works the same way with a draggable probe: the student hunts for a target potential (or the zero-potential line of a dipole) before the scalar-addition explanation appears. `capacitorLab` and `circuitLab` put the sliders in the student's hands and hide the target relation until the readout hits it.

`chargeShare`, `nullPoint` and `fluxTilt` follow the same pattern: the student manipulates the diagram until the target is reached, and only then does the explanation appear. Pair each with a task on `solved` (or on the quantity itself):

```json
{ "description": "Level the beam by changing the right separation.", "metric": "balanced", "op": "==", "value": 1 }
{ "description": "Get sphere B to +2 µC.", "metric": "solved", "op": "==", "value": 1 }
{ "description": "Make the flux zero.", "metric": "solved", "op": "==", "value": 1 }
```

Planned widget kinds (`fieldLineExplorer`, `tapDiagram`) will be added to the union as their components are built — additive, no breaking change to `schemaVersion: 1`.

## Explanatory animations

Each `explain` screen includes an `animation` rendered above the body as a live SVG scene on a dark stage. Motion is driven by `requestAnimationFrame` from the current time, so it stays smooth and can be paused, replayed, scrubbed and slowed (0.5×–2×). Scenes pause offscreen and start paused under `prefers-reduced-motion`. Long, teacher-style narrated beats appear below the scene and change in sync with the motion. The 32 kinds are:

- Electricity and circuits: `circuitFlow`, `parallelFlow`, `driftVelocity`, `batteryPump`, `resistanceWire`, `powerBulb`, `acWave`, `phasor`, `lcrResonance`, `capacitorCharge`
- Electrostatics and magnetism: `coulombForce`, `fieldLines`, `fluxSurface`, `potentialHill`, `equipotential`, `magneticField`, `dipoleField`, `magneticDomains`, `hysteresisLoop`, `chargeDeflect`, `cyclotronSpiral`, `magnetCoil`
- Waves and optics: `emWave`, `spectrumBands`, `lensRays`, `lensImage`, `doubleSlit`, `rippleTank`, `singleSlit`, `polarisedWave`, `polariserFilter`
- Chapter introductions: `chargeBasics`

Animations are narrated concept pictures, not interactive labs; widgets remain the place for exploration and practice. New kinds are additive to schema v1.

## Chapter introductions

Each chapter has a short introduction that sits before Lesson 1 and assumes the reader knows nothing yet. It is a separate JSON file under `content/introductions/<board>-<class>-<subject>-<chapter>.json` and is validated by `ChapterIntroSchema`:

- `narration`: 2–5 long teacher-style paragraphs (read aloud in full on the intro page) that explain the topic from everyday life, name the basic quantities and give their units.
- `narrationHi`: the same paragraphs in Roman-script Hinglish (same paragraph count, each ≤900 chars, no Devanagari). The intro page shows and reads whichever language is selected with the EN/HI toggle.
- `animation`: one of the same animation kinds listed above (`chargeBasics` for electrostatics: protons, electrons, coulomb, attraction/repulsion, transfer and `Q = ne`).
- `check`: a 2–4 option quick check shown right after the animated demonstration, so the introduction starts with a tap-to-answer interaction before the narration.
- `concepts`: 4–6 basic ideas, each with a short explanation and optional `unit` and `formula`.
- `terms`: 4–8 vocabulary entries with plain meanings and optional units.
- `sources` and `review` follow the same rules as lessons.

Chapter pages show a "Start here" card linking to `/intro/:introId`, which renders the animated demonstration, narration, concept cards, glossary and a button to start Lesson 1. The manifest exposes these as `intros` alongside `lessons`.

## Correct-answer solution animation

Whenever a student answers correctly (explain `check`, intro `check`, `predict`, `exam` MCQ or numeric, `numeric`, and `order`), the player reveals **How it's solved**: a dark stage card that pops in the answer and then animates the worked explanation one step at a time (sentence-split by `apps/web/src/lib/solution.ts`; `order` also prepends the correct sequence). It plays a soft tick per step, shows a progress bar, offers replay, honours `prefers-reduced-motion`, and reads the solution aloud in the selected EN/HI narration language. In teacher mode the solution stays hidden behind a collapsed "Reveal solution" control and is never auto-played or spoken.

## Authoring conventions

- Write in clear Indian English using NCERT symbols and SI units.
- Numbers in scientific notation with Unicode superscripts are fine for display; numeric answers are plain JSON numbers in SI units.
- Keep a lesson to one idea per screen, and keep explanations interactive: an `explain` body is one short paragraph (corpus max 500 chars) followed immediately by its `check`. Put the remaining teaching paragraphs in `deepDive` (up to 4 paragraphs, collapsed under "Go deeper"). `analogy`, `formula`, `keyPoints` and `workedExample` are optional cards revealed after the check; `formula` shows the expression, a plain-words sentence, an optional reason, and one row per symbol; `workedExample.steps` are shown as a numbered walkthrough.
- Drafts start with `review.status: "draft"` and `reviewers: []`. The production build ships only `published` lessons; `pnpm dev` still lists drafts so authors can preview them.
- Sources must link to official/authoritative material (e.g. NCERT). No copied textbook text, diagrams or verbatim exam questions.

### From-scratch lesson standard

Every lesson must teach a student who has not seen the topic before, not revise it. Follow this arc:

Write as if the reader is a curious ten-year-old who has never heard of the topic (pace and vocabulary of an explanation to a young child, while keeping the physics board-accurate). No step may assume earlier knowledge.

1. **Start with an `explain` screen, never a cold task — and make it interactive.** Open with something the student can see or do at home (a balloon, a torch, a water tap, a bicycle, a mobile charger). Ask the question the lesson answers, then give a one-tap `check` right after the short body so the student does something before reading on. Introduce every new word with "this word just means..." and a comparison to things a child knows (marbles, queues, straws, traffic, stairs).
2. **Use short sentences and everyday words.** One idea per sentence. Prefer "push", "energy", "how much", "each second" over unexplained jargon. Math is fine when it is introduced gently; never drop a formula from the sky. Every `explain` screen carries an `animation` (`{ kind, caption }`) so the idea is shown as well as told, a `check`, and `deepDive` notes for the fuller explanation. At least two screens per lesson have an `analogy` card ("Think of it like this").
3. **Explain every formula symbol by symbol.** Use the `formula` card. `expression` is the formula; `plain` says the whole formula in one simple sentence ("Current is how much charge flows past in one second"); `why` says why the relation makes sense; `symbols` lists each letter with what it means and its unit. Explain the formula's conditions and what each side means physically before asking the student to plug in numbers.
4. **Show a worked example.** Every formula must be applied once in a `workedExample` with no arithmetic skipped: write the formula, rearrange in a separate step, substitute numbers with units, calculate, and state the answer with its unit. A `numeric` question may only appear after a worked example of that kind.
5. **Then practise.** Use `predict` checks (2–4 simple options with per-option explanations) after a concept is taught, `explore` labs once the student knows what every slider means, and `order` drills for processes. Alternate teaching and doing.
6. **Finish the teaching before Exam Corner.** The final `exam` screen is board-pattern practice, not the first place a method appears.
7. **Define prerequisites in-line.** If a lesson uses a previous idea (charge, field, current, energy), add one plain sentence reminding the student what it means; never assume they remember it.
8. **Use `keyPoints`** (2–4 short takeaways) on explanation screens to capture the one rule that should survive.
