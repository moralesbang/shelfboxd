# Shelfboxd

**A Letterboxd for video games, with your collection on a 3D shelf.**

People log the games they have played, rate and review them, and keep a list of games to play. Two ideas set it apart: each person has a shelf of physical cases in 3D that they can take out and turn as if they held them, and Shelfboxd records _how_ someone played a game, not only that they played it.

**Live prototype:** [shelfboxd.up.railway.app](https://shelfboxd.up.railway.app)

> Shelfboxd is in beta. It is a personal, non-commercial portfolio project, built in public. It starts with PlayStation games, and its data is generic so that books and films can follow.

## Where it is

| | Status |
|---|---|
| 3D case of a game, with real data and covers from IGDB, and a search | Done |
| PS3, PS4 and PS5 cases, each modeled from evidence of the real case | Done |
| A 3D room as the home menu: a shelf with up to 100 cases, camera shots, keyboard navigation and interface sounds | Done |
| Live radio on the stereo of the room | In review |
| Accounts with Google and the database schema of the library | Done, not in production yet |
| Logging, rating and reviewing a game | Next |
| Public profiles and the social side | Later |

The [plan](docs/plan.md) has the details, the next steps and the known bugs.

## What comes next

- **The game in detail.** Take a case out of the shelf and bring it to a table, where the visitor sees the case up close with facts, media and ratings, and can log the game.
- **The library.** Status, year played, consoles, rating and review, with the [rules of the first version](docs/product.md#rules-for-the-first-version) already decided.
- **Languages.** The interface in English and Spanish.

## Technical highlights

- **Full-stack TypeScript on Bun.** [TanStack Start](https://tanstack.com/start) for routing, server rendering and server functions, SQLite with Drizzle, sign-in with Google through Better Auth, and deployment on Railway.
- **Procedural 3D cases.** The case shells are built by Python scripts in Blender and exported as GLB. In the browser, React Three Fiber wraps them with paper drawn on a canvas, from the IGDB cover and the game's data, and a clear sleeve that only draws reflections.
- **A shelf that stays fast.** Every case on the shelf shares instanced meshes and one texture atlas for the spines, so 100 cases cost a handful of draw calls. Covers are preloaded for the selected case and its neighbors, and the canvas stops drawing when nothing moves.
- **Works without WebGL.** Browsers without it get a flat cover and the rest of the app works the same. The end-to-end tests run that way, and one suite draws the real scene.
- **Providers kept at the edge.** Each external source has one `*.server.ts` adapter that validates every answer with Zod and turns it into the app's own types. Only server functions import adapters, and the linter enforces it.
- **Sounds with no files.** The interface sounds are synthesized with the Web Audio API, so they need no assets or licenses.

## How it is built

Shelfboxd is built with coding agents, and the repository is designed so that their work stays safe and reviewable. Rules that someone has to remember become checks that fail.

- **Custom lint rules** in [`lint/shelfboxd.js`](lint/shelfboxd.js), each with a test: no comments in the code (what a comment would say goes into a name, a type, a test or the docs), no comments that skip a rule, and no Three.js outside its folder. The linter also enforces the direction of imports and names for numbers.
- **One check for "done".** `bun run check` runs lint, format, types and unit tests. A Git hook runs it on staged files and checks [Conventional Commits](https://www.conventionalcommits.org). In Claude Code, a hook sends the agent back when the check fails.
- **CI as the gate.** GitHub runs the check and the Playwright tests on every pull request. `main` only accepts squashed pull requests that pass.
- **Decisions in writing.** [Architecture decision records](docs/adr/), a [product spec](docs/product.md), an [architecture guide](docs/architecture.md) and the [plan](docs/plan.md) are updated in the same change as the code. [AGENTS.md](AGENTS.md) tells agents which one to read, and [docs/agentic-coding](docs/agentic-coding/) records how the workflow evolves.

## Getting started

Use Node.js 26 and Bun 1.5.0. Run `bun --version` and check that the result
matches the version in the `packageManager` field of [package.json](package.json).
If it differs, install the declared version. `bun upgrade` can install a newer
one, so pass the version to the installer:

```bash
curl -fsSL https://bun.sh/install | bash -s "bun-v1.5.0"
```

Install dependencies and start the development server.

```bash
bun install --frozen-lockfile
bun run dev
```

To search for games, copy `.env.example` to `.env.local` and fill in the IGDB
credentials. They are free for non-commercial use:

1. Create a Twitch account, or use yours, and turn on two-factor authentication.
2. Register an app in the [Twitch developer console](https://dev.twitch.tv/console/apps).
   Use `https://localhost` as the redirect URL and **Confidential** as the client
   type.
3. Generate a client secret. Save it with the client ID in `.env.local`.

Sign-in with Google is optional. [.env.example](.env.example) explains the
variables it needs. The accounts are stored in `data/shelfboxd.db`.

`bun run check` runs the linter, checks formatting and types, and runs the unit
tests. Use `bun run fix` to apply lint fixes and format the code.

`bun install` also turns on a Git hook that checks the lint and format of the
staged files before each commit. Another hook checks that the message follows
Conventional Commits.

To run the browser tests, install Chromium once with
`bunx playwright install --only-shell chromium`, then run `bun run test:e2e`.
Playwright builds the app and starts it on port 3100.

## Building for production

Build the app with Vite and start the Nitro server on Bun.

```bash
bun run build
bun run start
```

The app is deployed on Railway, which detects the package manager and scripts
on its own. Add the entries of `.env.example` as variables of the service. The
[ADR](docs/adr/03-deploy-on-railway.md) explains the choice.
