# Sorting Visualizer revamp plan

The 2021 version lives in `legacy/` and still runs as-is (open
`legacy/index.html`). The new app was rebuilt from scratch; the legacy
code was the reference for behaviour, not a base to refactor.

Status: all phases below are built and verified locally. A GitHub
Actions workflow deploys to Pages; it has not been run yet.

## Decisions

| Question                | Decision                                         |
|-------------------------|--------------------------------------------------|
| Where the work happens  | Locally in this folder, no git commits           |
| Deployment              | GitHub Actions workflow publishes to Pages on push to `main` |
| Framework               | React 19 + TypeScript (strict) + Vite            |
| Styling                 | Tailwind CSS v4, theme tokens as CSS variables   |
| Bars                    | Canvas 2D (smooth at 500 bars)                   |
| Code design             | Explicit LLD patterns, documented in `docs/ARCHITECTURE.md` |
| Sound                   | On by default, toggle and volume, saved          |
| Themes                  | Five themes with a switcher, saved               |
| Race mode               | Included, 2–4 lanes                              |
| Max array size          | 500                                              |
| Legacy app online       | Only at a hidden path set by the `LEGACY_PATH` secret |

## Goals

- Keep everything the old app did: six algorithms, array size, speed,
  New Array, Shuffle, Reverse.
- Fix the old app's bugs by design, not one by one.
- Make it a learning tool: play, pause, step both ways, a timeline,
  live stats, pseudocode with the current line, a sentence per step.
- Use clear low-level design that reads well in an SDE2–3 portfolio.

## How the legacy bugs went away

| Legacy problem                                 | New design                                |
|------------------------------------------------|-------------------------------------------|
| Two sorts can run at once and corrupt the bars | One player; choosing a sort replaces its lanes |
| New Array mid-sort paints the new array green  | Any input change stops and rewinds the player |
| Speed slider ignored during a sort             | Player reads speed every frame            |
| Biased shuffle (`utils.js:43`)                 | Fisher–Yates on a seeded RNG, tested for uniformity |
| Heights stored in and parsed from `style.height` | Data is a `number[]`; the DOM is never read |
| `partition()` copied in two files              | One quicksort with a `PivotStrategy`      |
| Merge sort hides its comparisons               | Merge records compare and write steps     |
| Labels not linked to sliders, no viewport tag  | Labelled controls, responsive layout      |

## Phases

| # | Phase                         | Covers                                                    | State |
|---|-------------------------------|-----------------------------------------------------------|-------|
| 0 | Scaffold                      | Vite, React, TS, Tailwind, ESLint, Prettier, Vitest       | Done  |
| 1 | Engine and algorithms         | Steps, trace, cursor, player, inputs, 11 algorithms, tests | Done  |
| 2 | Visualizer and controls       | Canvas bars, transport, stats, legend, shortcuts, layout  | Done  |
| 3 | Learning panels               | Pseudocode highlight, step sentences, info card           | Done  |
| 4 | Race mode and more algorithms | Heap, shell, cocktail, radix, median-of-three; 2–4 lanes  | Done  |
| 5 | Polish                        | Sound, 5 themes, shareable URLs, a11y, reduced motion, docs | Done  |
| 6 | More algorithms               | Comb, gnome, odd-even, cycle, pancake, Timsort, introsort, 3-way quick, bitonic, counting, bucket; shared helpers; grouped picker | Done  |

## Verification

- `pnpm lint`, `pnpm typecheck`, `pnpm test` (610 tests) and
  `pnpm build` pass.
- Checked in headless Chrome at 1440px, 1024px and 390px across all
  five themes, in single and race mode, at 24 and 500 bars, with no
  console errors.

## After launch (ideas, not planned)

- Full Timsort (run stack invariants, galloping).
- Custom input: type or paste your own numbers.
- A bucket view for radix sort.
- A Playwright smoke test that plays a sort in a real browser.
