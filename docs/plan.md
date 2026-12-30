# Plan

The prototype is finished and published at [shelfboxd.up.railway.app](https://shelfboxd.up.railway.app). Its home page is the 3D room, with the shelf, the search and the radio of the stereo. The game page, at `/game`, shows a PS3, PS4 or PS5 case in 3D that people can turn, with real games from IGDB and a minimal search. The first version has its database schema and its accounts, which are not in production yet. The server can also log a game and return it to the wishlist, but the interface does not use it yet. Next comes the rest of the library.

## Next steps

1. Design how a game is seen in detail in the room: from the shelf to the table, with the case, facts, media and ratings. See [the shelf](#phases).
2. Polish the [tests of each console](#the-case).
3. Write the server functions that add a game to the wishlist, remove it, read the library, and edit an entry with its rating and review.
4. Build the interface that logs a game. It needs the [English labels of the statuses](product.md#open-questions) and the writing guide.
5. Rewrite `README.md`, which is still mostly the template. It matters because this is a portfolio project.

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
- [ ] **2. Real data from IGDB.** The first version works. PS3, PS4 and PS5 have their own cases. Earlier consoles still fall back to PS5.
- [ ] **3. The shelf.** Its [open questions](product.md#open-questions) come first. Many cases on a shelf, the animation to take one out, a floating card with the game, and a [studio apartment as the home menu](spikes/entry-room.md). Test keyboard navigation, camera movement on selection, sound effects and how the room feels while idle.
  - [x] The menu of the room, the home page at `/` since 2026-12-30. `/room` redirects there, and `/?game=` to the game page at `/game`. The menu has Collection, Search and Music, with the keys of the spike. Without WebGL it shows a flat placeholder. Search opens the current search.
  - [x] The room blocked out in 3D, with its camera shots. See the [brief](spikes/room-blockout-brief.md).
  - [ ] The shelf, its sounds and the music.
    - [x] First iteration, closed with the pull request of `feat/room-menu`: the 3D shelf with the real case shells, the case taken out with its real cover, and the sounds to move, take out and put back. `/?shelf=igdb` fills it with the 100 most rated PlayStation games.
    - Each item below goes in its own branch and pull request.
    - [x] The PS3 case on the shelf, with [pull request 32](https://github.com/moralesbang/shelfboxd/pull/32).
    - [ ] Show the full IGDB cover on the front, without cropping the title. See the [brief](spikes/room-next-briefs.md#the-full-cover-on-the-front).
    - [ ] Make the console band and its logo faithful to the original, with the logos in `public/logos/local/`. See the [brief](spikes/room-next-briefs.md#the-console-band-faithful-to-the-original).
    - [x] Preload the cover of the selected case and its neighbors, and fade it in if it is late. See the [brief](spikes/room-next-briefs.md#no-pop-when-a-cover-loads). Checked without network throttling. IGDB sends `t_1080p` instead of `t_original`. The [architecture](architecture.md#the-3d-case) explains why.
    - [ ] Avoid the blue flash at the start of a take out. See the [brief](spikes/room-next-briefs.md#no-blue-flash-at-take-out).
    - [ ] The music of the stereo.
      - [x] Live radio with two stations, play, pause, change of station, volume, the song in play when the station gives it, and a gate to enter with music or quietly because browsers block autoplay. See the [architecture](architecture.md#the-stereo).
      - [ ] Make the stereo feel alive in 3D. See the [brief](spikes/room-next-briefs.md#the-stereo-comes-alive).
      - [ ] Before production, read the terms of each station or replace Static. See the [research](research.md#radio-stations-for-the-stereo).
    - [ ] Art pass: the first case of each row shows half the screen of wall, the narrow wide shot has empty space, and the devtools icon covers Music in development.
  - [ ] The game in detail. Design it before building it (noted on 2026-12-29). The shelf works, and the game page already shows a case that people can turn and look at closely. Bring that experience into the room in two steps: taking a case out of the shelf, and then taking it to the table to look at it. At the table the visitor sees the physical case up close, facts about the game, media and ratings. This is where the room meets the main idea of the project, a Letterboxd for video games, so it should lead to logging, rating and reviewing.
  - [x] A custom pointer that fits the room: the skate sticker triangle in `public/cursors/`, with normal, hover and pressed states. The [comparison](spikes/cursors/preview.html) keeps the chrome option that was not chosen.
- [ ] **4. Users and library.** The [rules for the first version](product.md#rules-for-the-first-version).
  - [x] The database schema and the accounts.
  - [x] The server functions that log a game and return it to the wishlist.
  - [ ] The other server functions of the library and its interface. See the [next steps](#next-steps).
  - [ ] The accounts and the database in production. See the [foundations](#foundations).
- [ ] **5. Social.** The public profile with its shelf, reviews and comments.

Later: books, with Open Library, and films, with TMDB.

## The case

- [x] **[PS4 case](ps4-case.md).** It shares the blue single-disc model with PS5, and has its own printed insert. The game page chooses the newest available model from the supported consoles.
- [x] **[PS3 case](ps3-case.md).** The clear single-disc model has a shorter sleeve and a black header with a red rule.
- [ ] **PS2 and PS1 cases.** Research dimensions, moulds, plastic, front and spine printing and regional variants for each. Until then, the page uses PS5 when none of the supported consoles has a model.
- [x] **A better shell.** The [PS5 case](ps5-case.md) and the PS4 case use a hollow Blender mesh with a continuous spine, tray, hub and disc. Paper and sleeve still follow the shell in code. Physical measurements of the mould would refine the estimated radii.
- [ ] **Tests of each console.** The next task (decided on 2026-12-22). Every console with a case should get the same checks, and adding one should not mean writing them again.
  - Today, one loop checks the parts, size and shell of each model. PS3 and PS4 also have tests of their own for the print, and PS3 for its materials, opening and wrap. PS5 has none of its own.
  - The end-to-end tests only use a PS5 game, so nothing opens a PS3 or PS4 game or goes from one console to another.
  - Decide which checks belong to every console and which only to one, and whether the end-to-end tests need a game of each. That last part depends on the [testing review](#testing-review).
- [ ] **Compare images of the case.** Consider a separate GitHub job that compares images, so that a slow drawing does not block the rest.
- [ ] **Provisional parts.** Drawn PS3, PS4 and PS5 headers use plain text. The back only has the name and the summary in English. The page for a game that is not found has no design.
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
