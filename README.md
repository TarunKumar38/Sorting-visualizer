# Sorting Visualizer

Watch sorting algorithms work one step at a time, with pseudocode that
follows along, sound, five themes and a race mode.

The original 2021 version (vanilla JS) is kept in [`legacy/`](legacy/).

## Features

- **22 algorithms** in three groups:
  - Simple: bubble, cocktail shaker, odd-even, comb, gnome, selection,
    insertion, cycle, pancake.
  - Efficient: shell, merge, Timsort, quicksort (last element, random
    and median-of-three pivots, plus 3-way), introsort, heap, bitonic.
  - Distribution: counting, bucket, radix (LSD).
- **Full playback control:** play, pause, step forward and back, jump
  to start or end, a timeline you can drag, and a speed setting from 1
  to 2000 steps per second that works mid-run.
- **Learning panels:** pseudocode with the current line highlighted, a
  plain-English sentence for every step, live counts of comparisons,
  swaps and writes, and complexity, stability and in-place facts.
- **Race mode:** run 2 to 4 algorithms on the same array side by side.
- **Sound:** pitch follows each bar's value, finished sorts play a
  short fanfare, and race lanes are panned left to right.
- **Themes:** Midnight, Daylight, Synthwave, Aurora and Sepia.
- **Inputs:** random, nearly sorted, reversed, sorted and few unique,
  from 5 to 500 values, plus Shuffle and Reverse on whatever is shown.
- **Shareable links:** the URL holds the algorithm, size, input and
  seed, so a link reproduces the exact run.
- Keyboard shortcuts (press `?`), a responsive layout, and support for
  reduced motion and screen readers.

## Setup

You need **Node.js 22.13 or newer** (24 is the tested version, pinned in
`.nvmrc`) and **pnpm 12** (pinned in `package.json`). The steps below
install both with [nvm](https://github.com/nvm-sh/nvm) and Corepack, so
you need no `sudo` and nothing global beyond your user account.

### macOS

Open **Terminal** and run each block in order.

```sh
# 1. Command line tools (git, compilers). Skip if `git --version` already works.
xcode-select --install

# 2. nvm. macOS uses zsh, and the installer needs ~/.zshrc to exist.
touch ~/.zshrc
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.42.0/install.sh | bash
source ~/.zshrc
```

Then continue with [Install and run](#install-and-run).

Using Homebrew instead of nvm also works: `brew install node@24`, then
follow the PATH line that Homebrew prints, since `node@24` is not linked
by default.

### Linux

```sh
# 1. curl and git. Debian/Ubuntu shown; on Fedora use `sudo dnf install curl git`.
sudo apt update && sudo apt install -y curl git

# 2. nvm. The installer adds itself to ~/.bashrc or ~/.zshrc.
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.42.0/install.sh | bash
source ~/.bashrc   # or: source ~/.zshrc
```

Check that `command -v nvm` prints `nvm`. If it prints nothing, open a
new terminal window.

### Install and run

Same commands on macOS and Linux:

```sh
git clone https://github.com/TarunKumar38/Sorting-visualizer.git
cd Sorting-visualizer

nvm install            # installs and switches to the Node version in .nvmrc
corepack enable pnpm   # makes `pnpm` use the version pinned in package.json
pnpm install
pnpm dev
```

Open http://localhost:5173. Edits reload the page instantly. Press
`Ctrl+C` in the terminal to stop the server.

Next time you only need `nvm use` (if your default Node differs) and
`pnpm dev`.

### Commands

| Command          | Does                                  |
|------------------|---------------------------------------|
| `pnpm dev`       | Dev server with hot reload            |
| `pnpm test`      | Unit tests (Vitest)                   |
| `pnpm coverage`  | Tests with a coverage report          |
| `pnpm lint`      | ESLint                                |
| `pnpm typecheck` | TypeScript, strict                    |
| `pnpm build`     | Production build into `dist/`         |
| `pnpm preview`   | Serve the production build locally    |

The build uses relative asset paths, so `dist/` works from any GitHub
Pages URL as is.

### Troubleshooting

| Problem | Fix |
|---|---|
| `nvm: command not found` | Open a new terminal, or run `source ~/.zshrc` (macOS) / `source ~/.bashrc` (Linux). On macOS, make sure `~/.zshrc` existed before installing nvm. |
| `corepack: command not found` | Node 25 and later no longer ship Corepack. Run `npm install -g pnpm@12.30.1` instead, or stay on Node 24 with `nvm install`. |
| `Port 5173 is already in use` | Run `pnpm dev --port 5180` and open that port instead. |
| `Unsupported engine` or syntax errors on install | Your shell is on an older Node. Run `nvm use` in the project folder and check `node -v` shows 22.13 or newer. |
| No sound | Browsers only allow audio after a click or key press. Click the page once, and check the speaker icon is not muted. |

## Deploy to GitHub Pages

`.github/workflows/deploy.yml` runs lint, typecheck and tests, builds,
and publishes `dist/` on every push to `main`. You can also run it by
hand from the Actions tab.

One-time setup in the GitHub repo:

1. **Settings → Pages → Build and deployment → Source:** choose
   **GitHub Actions**. This replaces the old "Deploy from a branch"
   setting that served the 2021 `index.html`.
2. Push to `main`. The site URL appears on the workflow run.

## Hidden link to the 2021 version

The original app can be published at a path only you know, for example
`https://<user>.github.io/Sorting-visualizer/<your-path>/`.

- **On GitHub:** Settings → Secrets and variables → Actions → New
  repository secret, named `LEGACY_PATH`, value e.g. `old-2021-k7q9`
  (letters, digits, `-` and `_`). The next deploy includes it.
- **Locally:** `LEGACY_PATH=old-2021-k7q9 pnpm dev`, or put
  `LEGACY_PATH=old-2021-k7q9` in `.env.local` (git-ignored).

Without the variable, the old app is not built or served at all. The
copied page has a `noindex` tag so search engines skip it. The path is
hidden, not protected: anyone who has the link can open it, and in a
public repo the `legacy/` source itself is visible.

## Keyboard shortcuts

| Key         | Action                         |
|-------------|--------------------------------|
| Space       | Play / pause                   |
| ← / →       | Step back / forward (Shift: 10) |
| Home / End  | Jump to start / end            |
| [ / ]       | Slower / faster                |
| N / S / R   | New array / shuffle / reverse  |
| V           | Switch Visualize / Race        |
| M           | Sound on / off                 |
| T           | Next theme                     |
| ?           | Show shortcuts                 |

## How it works

Each algorithm sorts an instrumented array that records every compare,
swap and write as a step object. The whole run is recorded first, and a
player then replays it, so pausing, stepping back and scrubbing are
simple. The renderer, the sound engine and the UI each observe the
player independently.

[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) covers the tech stack (with
an npm-to-pnpm command table), the layers, the data flow, and each
design pattern used (Strategy, Template Method, Proxy,
Command, Memento, Visitor, State, Observer, Facade, Repository), with
the file that uses it and why.

## Stack

TypeScript (strict), React 19, Vite, Tailwind CSS v4, Canvas 2D, Web
Audio, Vitest, ESLint and Prettier.

## Project layout

```
src/
  core/      framework-free engine (algorithms, steps, player)
    algorithms/simple, efficient, distribution, shared
  app/       facade, composition root, preferences, URL state
  render/    canvas renderer
  audio/     Web Audio synth and sound engine
  theme/     theme tokens and manager
  ui/        React components
legacy/      the 2021 version
tools/       Vite plugin that serves legacy/ at a hidden path
docs/        architecture guide
```

Made by Tarun Kumar.
