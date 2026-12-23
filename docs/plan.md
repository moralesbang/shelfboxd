# Plan

The prototype is finished and published at [shelfboxd.up.railway.app](https://shelfboxd.up.railway.app). It shows a PS5 case in 3D that people can turn, with real games from IGDB and a minimal search. The first version has its database schema and its accounts, which are not in production yet. The server can also log a game and return it to the wishlist, but the interface does not use it yet. Next comes the rest of the library.

## Next steps

1. Write the server functions that add a game to the wishlist, remove it, read the library, and edit an entry with its rating and review.
2. Build the interface that logs a game. It needs the [English labels of the statuses](product.md#open-questions) and the writing guide.
3. Rewrite `README.md`, which is still mostly the template. It matters because this is a portfolio project.

## Foundations

- [x] Data: the schema and the first migration.
- [ ] Data in production: a persistent volume on Railway, `DATABASE_PATH` pointing to it, and backups. Check that the deployment includes the `drizzle` folder. Set the sign-in variables of `.env.example` on Railway only after this: without the volume, each deployment would delete the accounts.
- [ ] Policies: review the terms for storing IGDB data before the launch. It is not urgent (decided on 2026-12-21). See the [research](research.md#igdb).
- [x] Accounts: sign-in, sessions and the username, tested locally with a real Google account on 2026-12-21.
- [ ] Requests: decide whether to use TanStack Query, how to handle errors and what to cache.
- [ ] Components: build our own library on React Aria along with the real features. Then add the lint rule that requires it. The account controls already use React Aria. The current search is part of the prototype and does not.
- [ ] Languages: show the interface in English and Spanish. The current text is only in English, and so are the game summaries from IGDB.
- [ ] Writing guide for the interface: define how its text sounds in English and in Spanish, including the tone, the regional variety and the slang. Write it before the text of the real features.
- [ ] Tests with recorded IGDB answers.

## Phases

- [x] **1. Prototype.** One case in 3D with a cover, which turns with the mouse.
- [ ] **2. Real data from IGDB.** The first version works. The case still says "PS5" for every game, even if the game is not on that console.
- [ ] **3. The shelf.** Its [open questions](product.md#open-questions) come first. Many cases on a shelf, the animation to take one out, a floating card with the game, and a shelf or room made with AI.
- [ ] **4. Users and library.** The [rules for the first version](product.md#rules-for-the-first-version).
  - [x] The database schema and the accounts.
  - [x] The server functions that log a game and return it to the wishlist.
  - [ ] The other server functions of the library and its interface. See the [next steps](#next-steps).
  - [ ] The accounts and the database in production. See the [foundations](#foundations).
- [ ] **5. Social.** The public profile with its shelf, reviews and comments.

Later: books, with Open Library, and films, with TMDB.

## The case

- [ ] **Cases of PS4, PS3, PS2 and PS1.** For each one, check the size and shape, the color of the plastic, the design of the front and spine, and the differences between regions. The app already knows the consoles of each game. The case still has to use them, so that it does not show one that does not exist. *Ghost of Tsushima*, for example, came out first on PS4, and the PS5 version is the Director's Cut.
- [ ] **A better shell.** The current one stays for now, because it is a prototype (decided on 2026-12-19). Its 3D model will be made with AI, with a tool still to be chosen. It should keep what works today: the size, the continuous paper and sleeve, the translucent plastic and the reflections.
- [ ] **Compare images of the case.** When the new shell exists, consider a separate GitHub job that compares images, so that a slow drawing does not block the rest.
- [ ] **Provisional parts.** "PS5" is plain text and not the logo. The back only has the name and the summary in English. The page for a game that is not found has no design.
- [ ] **Spine and back images.** Find a source, or keep drawing them. See the [research](research.md#spine-back-and-disc-images).

**Left out for now: opening the case to see the disc** (decided on 2026-12-18). It works technically, but no source has good discs for most games. The test is only on the owner's computer, in `docs/GameCase-opening.tsx.local`.

## Testing review

The goal is a fast workflow that runs the end-to-end tests only when they are really needed. It is for later (decided on 2026-12-22).

**Today:** in Claude Code, `bun run check` runs each time the agent finishes with uncommitted changes. GitHub runs the end-to-end tests on every pull request and every push to `main`. `AGENTS.md` asks the agent to run them locally only when the owner asks, so that a short task does not take much longer. Nothing enforces it.

- [ ] Decide when the end-to-end tests run in our workflow: which changes need them, and at which moment (while building, before the pull request, or only on GitHub). Then update `AGENTS.md`.
- [ ] Decide whether something must stop the agent from running them on its own. Options:
  - Only the instruction in `AGENTS.md`, as today. The agent can miss it.
  - A deny rule in `.claude/settings.json`. It always blocks, but does not say what to do instead.
  - A `PreToolUse` hook that exits with 2 and explains what to do. [Pull request 28](https://github.com/moralesbang/shelfboxd/pull/28) has a version that works, closed without merging. Its limit: the agent adds `E2E_REQUESTED_BY_OWNER=1` to the command when the owner asks for the tests, but nothing stops it from adding it without being asked. It prevents a slow run by mistake, not one on purpose.
- [ ] Decide whether GitHub needs them on every pull request, or can skip them when a change cannot affect the app, such as one that only touches `docs/`. `main` requires the job to pass, so the skip must still report a result.
- [ ] Measure how long they take locally and on GitHub, and whether a small group of them is enough for most changes. As a reference, two successful runs on `main` on 2026-12-22 took 1m14s and 1m36s for the whole workflow, not only these tests.

## Low priority

- [ ] Check again the first solution for browsers without WebGL (added on 2026-12-22). Try it on a real device without WebGL, review the design of the flat cover, and decide what to show when WebGL fails after the page loads. Check too that one test in 3D is still enough.

## Known bugs

- [ ] If the server answers 502 during a search, the search fails with an internal error instead of showing "The search failed". Seen on 2026-12-19, while Railway changed versions.
