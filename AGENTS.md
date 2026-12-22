<!-- intent-skills:start -->
## Skill Loading

Use the repository’s installed Intent. If it is unavailable, report the missing dependency instead of downloading a replacement.
Before editing files for a substantial task:
- Run `bunx --no-install --package @tanstack/intent intent list` from the workspace root to see available local skills.
- If a listed skill matches the task, run `bunx --no-install --package @tanstack/intent intent load <package>#<skill>` before changing files.
- Use the loaded `SKILL.md` guidance while making the change.
- Monorepos: when working across packages, run the skill check from the workspace root and prefer the local skill for the package being changed.
- Multiple matches: prefer the most specific local skill for the package or concern you are changing; load additional skills only when the task spans multiple packages or concerns.
<!-- intent-skills:end -->

## Project

Shelfboxd is a public portfolio project: a Letterboxd for video games, with physical cases in 3D. Read the document that matches the task, and update it in the same change when something in it stops being true:

- `docs/product.md`: what the app does, the rules of the first version and the open questions. Read it before planning or building a feature.
- `docs/architecture.md`: how the parts fit and how the 3D case works. Read it before adding a module or changing the case.
- `docs/adr/`: the reasons for the architecture decisions. Read the one that applies before replacing a technology.
- `docs/plan.md`: status, next steps, pending work and known bugs. Read it to choose what to do next.
- `docs/research.md`: what is known about IGDB and the sources of case images. Read it before using an external source.
- `docs/agentic-coding/`: how the repository is being made easier and safer for coding agents, with one plan per iteration. Read it before changing the lint rules, the checks or these instructions.

## Verification

Use Bun 1.5.0 as pinned in `package.json`. Check `bun --version` before installing dependencies with `bun install --frozen-lockfile`.

A change is done when `bun run check` passes: lint, format, types and unit tests. `bun run fix` corrects the format and the simple lint errors. In Claude Code, `.claude/hooks/on-stop.sh` runs the check before you finish with uncommitted changes, and sends you back up to two times if it fails. The 3D scene has no visual tests, so also look at visual changes in a browser.

Leave the end-to-end tests, `bun run test:e2e`, to GitHub, because they are slow. Run them only when the owner asks: a hook of Claude Code, `.claude/hooks/before-bash.sh`, stops them otherwise and says how to run them. When a change affects what a visitor can do, say in your answer that they did not run. They build the app and test it on port 3100, which is safe while port 3000 is running. GitHub runs both commands on every push to `main` and every pull request. `main` only accepts pull requests that pass them.

The owner usually has the app running on port 3000. Use that server and leave it running. A second one would share `node_modules/.vite` and damage its cache.

## Structure

Imports go one way: `src/routes` → `src/components/<topic>` → data folders. The linter enforces it.

- `src/routes` puts pages together.
- `src/components` has one folder per topic of the interface, such as `search`. The 3D models go in `src/components/3d`, with one folder each, such as `case`.
- Each kind of data has its own folder in `src`, such as `games`. Its types, in a file such as `game.ts`, name no provider.

Create a folder when its first file exists.

## Code

- Keep the small parts of a component in its file, so that a change needs few reads. Move one out when another file uses it.
- Each provider has its own adapter, a `*.server.ts` file. It validates every answer with Zod and turns it into the types of the app.
- The interface gets data through the server functions of a `*.functions.ts` file, the only place that imports an adapter.
- Use Three.js and React Three Fiber only in `src/components/3d`. In any other folder, TanStack devtools breaks the scene when a file changes. The linter checks the imports. See the [3D code](docs/architecture.md#the-3d-code) for what it does not see.
- Build interface controls on `react-aria-components`.
- Write code that explains itself, without comments. Put what a comment would say in a name, a type, a test or `docs/`.
- Give each number a name, such as `MAX_SEARCH_LENGTH`. The linter asks for it, except in `src/components/3d` and in the tests.
- When a lint rule complains, change the code. The linter rejects every comment, also those that skip a rule, such as `oxlint-disable`. Our own rules are in `lint/shelfboxd.js`.
- Use `bun:test` for unit tests. Keep them next to the code, as `*.test.ts`. Test what a caller can observe, and replace `fetch` so that they need no network or credentials.
- Put end-to-end tests in `e2e/`, as `*.spec.ts`. They run without WebGL, so they see the flat cover. Only `e2e/scene-3d.spec.ts` draws the scene. Stop the requests to `/_serverFn/`, because GitHub has no credentials. The sign-in tests are the exception: they use `URL_WITH_ACCOUNTS`, a second server on port 3101 with made-up credentials.

## Public repository

- Keep secrets in `.env.local`, out of any output, and read them from `process.env` in a `*.server.ts` file. A name that starts with `VITE_` ends up in the browser.
- Put covers of real games in `public/covers/local/`, which Git ignores: they belong to their publishers.
- Write everything in the repository in English: code, commits, pull requests, docs and file names. Talk with the owner in Spanish.
- Record each architecture decision in `docs/adr/`, as `NN-short-title.md` with a two-digit number. Give it a date and no status. Product rules go in `docs/product.md`.
- Use Conventional Commits, also in the title of a pull request, which becomes the commit on `main`. A Git hook and GitHub check them. The owner is the only author: no co-authors or tool credits. Commit or push only when the owner asks.
- Merge pull requests only with "Squash and merge", so that each one is a single commit on `main`. The repository settings on GitHub allow no other method.
- After a pull request is merged, delete its local branch and worktree. GitHub deletes the remote branch. Squash merges make `git branch -d` refuse, so confirm the merge with `gh pr view <branch>` before using `-D`. Ask the owner before discarding uncommitted work or commits that the pull request does not contain.
