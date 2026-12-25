# Architecture

This document explains how the app is built and why. It doubles as a
study guide: every tool and design pattern used is listed with the file
that uses it and the problem it solves there.

## Tech stack

The stack has three groups: the toolchain that installs, runs and
builds the project; the browser technologies the app is built on; and
the checks and deployment.

### Toolchain

#### Node.js and nvm

Node runs every tool below; the app itself runs in the browser. `.nvmrc`
pins Node 24, `package.json` requires 22.13 or newer (the minimum for
ESLint and Vitest), and CI reads the same `.nvmrc`.

#### pnpm

pnpm does the same job as npm: it reads `package.json`, installs into
`node_modules`, and runs scripts. It differs in two ways:

- **Shared store.** npm copies every dependency into each project.
  pnpm keeps one copy of each package version in a global store and
  links projects to it, so installs are faster and use less disk.
- **Strict imports.** Code can only import packages listed in its own
  `package.json`. With npm, code can accidentally import a dependency
  of a dependency, which breaks when that package changes.

| npm                   | pnpm                                 |
|-----------------------|--------------------------------------|
| `npm install`         | `pnpm install` (or `pnpm i`)         |
| `npm install react`   | `pnpm add react`                     |
| `npm install -D x`    | `pnpm add -D x`                      |
| `npm uninstall react` | `pnpm remove react`                  |
| `npm run dev`         | `pnpm dev` (no `run` needed)         |
| `npx vite`            | `pnpm exec vite`; `pnpm dlx` for one-off tools |
| `npm ci`              | `pnpm install --frozen-lockfile`     |
| `package-lock.json`   | `pnpm-lock.yaml`                     |

#### Corepack

Corepack ships with Node 24 and installs the package manager a project
asks for. `package.json` declares `"packageManager": "pnpm@12.30.1"`;
after `corepack enable pnpm`, typing `pnpm` in this folder runs exactly
that version. It does for pnpm what `.nvmrc` does for Node: every
machine and CI run use the same version. Node 25 and later no longer
bundle Corepack; there, use `npm install -g pnpm@12.30.1`.

#### Vite

Vite is the dev server and bundler (`vite.config.ts`).

- `pnpm dev` serves source files almost unchanged. Saving a file
  reloads only that module in the browser, so changes appear at once.
- `pnpm build` bundles everything into `dist/`: minified JS and CSS
  plus `index.html`, ready for static hosting.

The config sets `base: "./"` so asset paths are relative and the build
works under GitHub Pages' `/Sorting-visualizer/` path. It registers
three plugins: React, Tailwind, and `tools/legacyPlugin.ts`, which
serves the 2021 app at the hidden `LEGACY_PATH` path.

#### TypeScript

JavaScript with types, checked before the code runs. Strict mode
(`tsconfig.app.json`) is what makes the design hold up:

- Adding a step type makes the compiler list every visitor that does
  not handle it yet.
- `this.pseudocode.at.compare` compiles only if that pseudocode line is
  tagged, and a shared helper's `LineMap<"compare" | "swap">` only
  accepts algorithms that tag those lines.
- A wrong import or a misspelled method fails `pnpm typecheck` instead
  of failing in the browser.

Browsers do not run TypeScript. Vite strips the types when it serves or
builds; `tsc -b` only checks them. `tsconfig.app.json` covers `src/`,
and `tsconfig.node.json` covers the Node-side files (`vite.config.ts`,
`tools/`).

### In the app

| Tech | What it does here | Where |
|---|---|---|
| React 19 | Builds the UI from components; re-renders a component when the data it reads changes. | `src/ui/` |
| `useSyncExternalStore` | React hook that lets components watch the plain-TypeScript `Visualizer` and `Observable`s, so the engine never depends on React. | `src/ui/services.tsx` |
| React context | Hands the services built by `createApp()` to components (dependency injection without globals). | `src/ui/services.tsx` |
| Tailwind CSS v4 | Styling with utility classes in the markup (`rounded-xl px-3 text-muted`). No config file; theme colors are declared in CSS with `@theme`. | `src/index.css`, components |
| CSS variables | Each theme is a set of color tokens. `ThemeManager` writes them as `--accent`, `--bg` and so on; Tailwind classes read them, so a theme switch recolors everything at once. | `src/theme/` |
| Canvas 2D | Draws the bars. A canvas is one bitmap painted with code, so 500 bars stay smooth at 60 fps where 500 `<div>`s would not. | `src/render/CanvasBarRenderer.ts` |
| Web Audio API | The browser's built-in synthesizer. Each step creates an oscillator with pitch from the bar's value, a short fade-out and stereo panning, through a compressor. | `src/audio/Synth.ts` |
| `requestAnimationFrame` | Calls back before each screen refresh, about 60 times a second. The player advances on each call, behind the `Clock` interface. | `src/core/player/Clock.ts` |
| `localStorage` | Keeps theme, sound and speed between visits, behind `PreferencesRepository`. | `src/app/PreferencesRepository.ts` |
| URL query string | Holds algorithm, size, input and seed so a link reproduces a run. | `src/app/urlState.ts` |
| `<dialog>` | Native modal for the keyboard shortcuts list (focus trap and Escape for free). | `src/ui/components/ShortcutsDialog.tsx` |
| Fontsource | Inter and JetBrains Mono installed as npm packages and bundled, instead of loaded from Google Fonts. | `src/main.tsx` |
| lucide-react | Icons as React components. | components |

`src/core/` uses none of these. It is plain TypeScript, which is why it
runs in tests without a browser.

### Checks and deployment

| Tech | Role | Command |
|---|---|---|
| Vitest | Test runner, like Jest but sharing Vite's setup, so TypeScript needs no extra config. Runs every `*.test.ts`. | `pnpm test` |
| Coverage (v8) | Reports which lines the tests ran. | `pnpm coverage` |
| ESLint | Finds likely bugs and bad patterns, including React hook mistakes. Config in `eslint.config.js`. | `pnpm lint` |
| Prettier | Formats code so style is never a review topic. | `pnpm format` |
| GitHub Actions | On each push to `main`, a fresh Linux runner installs, lints, type-checks, tests and builds (`.github/workflows/deploy.yml`). | automatic |
| GitHub Pages | Static hosting. The workflow uploads `dist/` and Pages serves it. Requires Pages source "GitHub Actions". | automatic |

### How the tools fit together

```
 source (TypeScript, React, Tailwind)
   │
   ├─ pnpm dev    Vite dev server, hot reload
   ├─ pnpm test   Vitest runs core logic in Node
   ├─ pnpm lint   ESLint
   └─ pnpm build  Vite bundles into dist/
                     │
       GitHub Actions runs all of this on push,
       then GitHub Pages serves dist/
```

## Layers

Dependencies point one way: inward, toward `core`.

```
 ui/        React components, hooks, shortcuts
  │
 app/       Visualizer facade, composition root,
  │         preferences, URL state
  │
 render/  audio/  theme/     browser adapters
  │
 core/      algorithms, steps, traces, player
            (no DOM, no React, no timers)
```

| Layer     | Knows about           | Never imports          |
|-----------|-----------------------|------------------------|
| `core`    | nothing outside itself | React, DOM, `window`  |
| `render`, `audio`, `theme` | `core` | React             |
| `app`     | everything below      | React                  |
| `ui`      | `app` (via context)   | concrete classes' `new` |

Because `core` has no browser dependencies, all of its logic runs in
plain Node under Vitest, including the player, which uses a `Clock`
interface instead of `requestAnimationFrame`.

## How one run works

```
 input array
     │  InputGenerator (Strategy)
     ▼
 SortAlgorithm.record()  ── Template Method
     │  sorts a TrackedArray (Proxy)
     │  which records Step objects (Command)
     ▼
 Trace  = steps + mementos every 512 steps
     │
     ▼
 Lane / Cursor ── seek to any step
     │
     ▼
 Player (State) ── events (Observer)
     │
     ├─▶ CanvasBarRenderer  (HighlightVisitor)
     ├─▶ SoundEngine        (ToneMapper visitor)
     └─▶ Visualizer snapshot (StepDescriber visitor)
             │
             ▼
           React UI
```

1. The `Visualizer` facade builds the input with an `InputGenerator`.
2. Each selected `SortAlgorithm` records a `Trace`: it sorts a
   `TrackedArray`, and every compare, swap and write becomes a `Step`.
3. The `Player` owns a shared step counter. Each frame it moves every
   lane's `Cursor` forward and emits `moved`.
4. The renderer, the sound engine and the facade each observe those
   events. None of them know about each other.
5. React reads the facade's immutable snapshot through
   `useSyncExternalStore`, throttled to 20 updates a second while
   playing. The canvas draws outside React at full frame rate.

Recording the whole run up front is the key decision. It is what makes
pause, step back, the timeline scrubber, exact stats and race mode
simple, and it means algorithms are ordinary loops and recursion with no
`await`, no generators and no timing code.

## Design patterns

| Pattern | Where | Problem it solves |
|---|---|---|
| Strategy | `core/algorithms/SortAlgorithm.ts` and each algorithm class | Every algorithm is interchangeable; the app only sees `SortAlgorithm`. |
| Strategy (nested) | `core/algorithms/efficient/quick/PivotStrategy.ts` | The pivot rule is a parameter. The legacy app copied the whole partition function to get a random pivot; now three pivot rules are three small classes, shared by quicksort, 3-way quicksort and introsort. |
| Strategy | `core/inputs/InputGenerator.ts` | Random, nearly sorted, reversed, sorted and few-unique inputs. |
| Template Method | `SortAlgorithm.record()` | The recording procedure is fixed; subclasses only fill in `sort()`. |
| Composition | `core/algorithms/shared/` and `efficient/quick/partition.ts` | Hybrid sorts reuse the same building blocks as the standalone ones: introsort is partition + heap sort + insertion sort, Timsort is insertion sort + merge, bucket sort ends with insertion sort. |
| Proxy | `core/recording/TrackedArray.ts` | Algorithms use an array-like object that records every operation, so they need no knowledge of animation. |
| Command | `core/steps/Step.ts` | Each step is an object with `apply(state)`. A trace is a list of commands that can be replayed from any point. |
| Memento | `ArrayStateMemento` in `core/model/ArrayState.ts`, stored by `Trace`, restored by `Cursor` | Seeking to step 90,000 restores the nearest snapshot and replays at most 512 steps. |
| Visitor | `StepVisitor` in `Step.ts`; `StepDescriber`, `ToneMapper`, `HighlightVisitor` | Describing, sonifying and colouring steps are separate classes. Adding a step type makes the compiler list every visitor that needs updating. |
| State | `core/player/PlayerState.ts` | What play and pause mean depends on the state (play when finished replays; entering "playing" starts the frame loop). |
| Observer | `core/events/Emitter.ts`, `core/events/Observable.ts` | The player broadcasts; renderer, sound and UI subscribe independently. `Observable` matches React's `useSyncExternalStore`. |
| Registry | `core/util/Registry.ts` | Algorithms and inputs are looked up by id. Adding one is a class and a `register()` call. |
| Facade | `app/Visualizer.ts` | The UI calls `shuffle()` or `selectAlgorithm()`; it never coordinates inputs, traces and the player itself. |
| Repository | `app/PreferencesRepository.ts` | Typed load and save of preferences; storage keys, JSON and corrupt data stay in one place. |
| Dependency inversion | `core/player/Clock.ts`, `audio/Synth.ts`, `KeyValueStore` | Core code depends on small interfaces. Browser implementations are plugged in by the composition root. |
| Composition root | `app/createApp.ts` | The only place that calls `new` on services and wires them together. |

### Patterns deliberately not used

- **Singleton.** Services are created once in `createApp()` and passed
  down through React context. There is no global state, so tests build
  their own instances freely.
- **Abstract factory.** There is one family of implementations per
  interface; a factory would add a layer with nothing to choose between.
- **Redux-style store.** The facade's single immutable snapshot already
  gives one-way data flow without a reducer layer.

## SOLID in this codebase

| Principle | Example |
|---|---|
| Single responsibility | `Trace` stores a run, `Cursor` moves through it, `Player` handles time. |
| Open/closed | New algorithms, pivot rules, inputs and themes are added without editing existing classes. |
| Liskov substitution | Any `SortAlgorithm` passes the same shared test suite (`algorithms.test.ts` runs every registered one). |
| Interface segregation | States see `PlayerContext` (four methods), not the whole `Player`. Renderers see `ArrayView`, a read-only view. |
| Dependency inversion | `Player` depends on `Clock`, `SoundEngine` on `Synth`, `PreferencesRepository` on `KeyValueStore`. |

## Recipes

### Add a sorting algorithm

1. Create a class in `core/algorithms/simple/`, `efficient/` or
   `distribution/` extending `SortAlgorithm`, with `info` (including
   its `family`), a tagged `Pseudocode`, and `sort(a: TrackedArray)`.
2. Reuse helpers from `shared/` where they fit. Each helper names the
   pseudocode tags it needs (for example `LineMap<"compare" | "swap">`),
   so passing `this.pseudocode.at` only compiles if those lines exist.
   To point a helper at differently named lines, pass a mapping object
   such as `{ compare: L.insCompare, swap: L.insSwap }`.
3. Register it in `core/algorithms/index.ts`. Registration order is
   display order, and the picker groups by family.

The shared tests check it automatically: it must sort every fixture,
its steps must replay to the sorted array, every step must point at a
real pseudocode line, and pseudocode lines must fit the panel.

### Add a theme

Add an entry to `THEMES` in `theme/themes.ts`. The picker, the CSS
variables and the canvas palette all read from that list.

### Add a step type

Add the class in `core/steps/Step.ts` and a method to `StepVisitor`.
TypeScript then reports every visitor that does not handle it yet.

## Testing

| Suite | Covers |
|---|---|
| `algorithms.test.ts` | Every registered algorithm on 20 inputs, replay correctness, pseudocode lines, determinism, and known behaviour (Timsort is linear on sorted input, 3-way quicksort wins on duplicates, introsort falls back to heap sort) |
| `Trace.test.ts` | Random-order seeking equals replay from the start |
| `Player.test.ts` | State transitions, speed changes mid-run, race finish order, driven by `ManualClock` |
| `inputs.test.ts` | Generators, Fisher–Yates uniformity |
| `StepDescriber.test.ts` | Step sentences |
| `app.test.ts` | Facade behaviour, URL round trip, preferences validation |

Run `pnpm test`, or `pnpm coverage` for a coverage report.
