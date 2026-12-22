---
author: Juan Morales
date: 2026-12-21
description: Remove the comments from the code, and make the linter reject new ones so that they cannot come back.
---

# Agentic coding: first iteration

This iteration makes the repository easier and safer for coding agents. It turns rules that an agent has to remember into checks that fail when someone breaks them.

The first invariant is that **the code has no comments**.

## Enforcement

An invariant counts only when a check enforces it. The enforcement of this one must meet these conditions:

- **It is a lint rule of our own.** It rejects every comment in the TypeScript and JavaScript written by hand.
- **It runs everywhere.** `bun run check`, the pre-commit hook and GitHub all run it.
- **Its message says how to fix the problem.** It names the line and says where the information goes: a name, a type, a test or `docs/`.
- **A comment cannot turn it off.** The only place for an exception is `.oxlintrc.json`, where a reviewer can see it.
- **It starts before the cleanup ends.** A list holds the files that still have comments, and it only gets shorter.
- **A test proves that it fails** when someone adds a comment.

## How we work

The owner and the agent decide each part together before the code changes. Update this file in the same change as the work: mark what is done, and record what is left out or postponed.

## Decisions

- **No comments in the code** (decided on 2026-12-21). They fill the files, and nothing fails when they stop being true. What a comment knows moves to a name, a type, a test or `docs/`.
- **No comments that skip a lint rule** (decided on 2026-12-21). When a rule complains, the code changes. The linter must reject these comments.

## 1. Stop skipping lint rules

The code written by hand had one such comment, in `src/components/case/GameCaseScene.tsx`. It silenced `react/exhaustive-effect-dependencies` on the effect that returns the camera to the front when the game changes. The effect came before the linter, and the comment arrived with the linter.

- [x] Refactor the effect so that it needs no exception. `StartFromFront` mounts again with each game, through its `key`, and resets the camera.
- [x] Check in a browser that the camera returns to the front when the game changes.
- [x] Add a lint rule that rejects the comments that skip lint rules: `no-lint-skips`, in `lint/shelfboxd.js`. It reports each one at the start of the file, because a comment such as `oxlint-disable` also hides the errors on its own line.
- [x] Prove that the new rule fails when someone adds one of these comments, in `lint/shelfboxd.test.ts`.
- [x] Add the rule to `AGENTS.md`.

## 2. Remove the comments

On 2026-12-21 there were 151 comments in 40 TypeScript files, without counting the generated `src/routeTree.gen.ts`. Each category needs its own decision:

- [x] **Comments that repeat the code.** Deleted, because no information was lost. There were 21, and 128 comments remain.
- [x] **Comments that make up for a name or a type.** When a name needs a comment, change the name. When the comment explains how the data works, change the type.
  - [x] First batch of 12. Eleven names now say what the comment said, such as `ratingInHalfStars`. The database columns keep their names. The main console is now apart from the others, in `mainConsole` and `otherConsoles`, instead of being the first one of a list.
  - [x] Second batch of 12. Nine became clearer names or structures, such as the table that names each game type of IGDB. The other three repeated `docs/product.md` or `docs/architecture.md`, so they were deleted.
- [x] **Comments that explain a hidden reason.** The kind of reason decides where it goes. Start with what can break, because a test protects more than a comment. If a comment fits none of these, decide it together.
  - **Something that can break** goes to a test that fails when someone breaks it. Example: a search answer that arrives late must not be shown.
  - **A design decision** goes to `docs/architecture.md` or an ADR. Example: the migrations run with the foreign keys off.
  - **An oddity of a tool** goes to a function whose name says it, with a test if possible. Example: Drizzle skips undefined values.
  - **A visual adjustment** goes to a constant with a name and to the 3D section of `docs/architecture.md`. Example: a high `ior` keeps the streaks of the sleeve.
  - [x] First batch of what can break. Nine comments already had a test that fails without the code they explained, so they were deleted. Six more got a test first: the characters of a slug, the search by slug and by alternative name (two comments), the games without a cover, the folder of the database, and the search answer that arrives late.
  - [x] Move three design decisions to `docs/architecture.md`: the foreign keys that are off during the migrations, the wait for another process, and the immediate transactions. The first one also has a test, because breaking it could delete the data of people.
  - [x] Protect the address that Google errors return to with a test in `auth.server.test.ts`.
  - [x] Visual adjustments of `GameCase.tsx` and `GameCaseScene.tsx`: 19 comments became names, components or lines in the 3D section of `docs/architecture.md`. No value changed.
  - [x] Geometry of `caseWrap.ts`: nine comments became names, small functions or lines in the 3D section of `docs/architecture.md`. The corners always have an even number of segments, because the code doubles `HALF_CORNER_SEGMENTS`. The shape did not change.
  - [x] Accounts: 17 comments in 7 files. A new end-to-end test, with made-up credentials, checks that someone who goes back from Google can sign in again. The rest became names or lines in `docs/architecture.md`, or were already in `docs/`.
  - [x] Data: 15 comments in 10 files of the games, the library and the database. The docs or the tests already said most of them. One became the name `toIgdbSlug`, and one a line in `docs/architecture.md`.
  - [x] Last batch: 20 comments in 9 files of the tests, the configuration and `casePaper.ts`. Sixteen became names or small functions, and four were already in `AGENTS.md` or `docs/`. The paper of the case is drawn exactly as before. No comments remain.
- [x] Add the lint rule that the [enforcement](#enforcement) describes: `no-comments`, in `lint/shelfboxd.js`. The `pendingCleanup` list in `.oxlintrc.json` started with 26 files. While the list existed, the rule also failed when a clean file stayed on it. A test in `lint/shelfboxd.test.ts` proves that the rule fails when someone adds a comment.
- [x] Empty the `pendingCleanup` list. Then delete it, together with its option in the rule.

Our own lint rules use the JavaScript plugins of Oxlint, which are in alpha, so an update can break them. The test shows it if that happens.

## Left as it is

- **The two rules turned off in `.oxlintrc.json`.** They do not fit the project: `react/react-in-jsx-scope` asks for an import that the compiler adds, and `unicorn/no-array-sort` asks for a method newer than ES2022.
- **The comments in `src/routeTree.gen.ts`.** TanStack generates that file.

## For later

- [x] Check where the 3D code lives. The rule was a file name, `GameCase*.tsx`, which would not fit the next models, such as the shelf. Now it is a folder, `src/components/3d`, and the lint rule `no-3d-outside-its-folder` checks it. [Architecture](../architecture.md#the-3d-code) explains the reason and the known limit.
- [x] Turn on the `no-magic-numbers` rule of Oxlint, so that each number has a name. It leaves out the 3D code, where the numbers are positions, lights and sizes, and the tests, where the number is the expected value. It allows -1, 0 and 1, and also 60 and 1000, which convert units of time. With this scope it reported 8 numbers instead of 121, and all of them have a name now. In the 3D case, only the review asks for names.

### Hooks that send the agent back

Decided on 2026-12-22. An agent should get the errors of a check while it can still fix them.

- [x] Add a `Stop` hook for Claude Code, in `.claude/hooks/on-stop.sh`. It runs `bun run check` when there are uncommitted changes. Its exit code decides what happens:
  - **0:** the check passed, or nothing changed. The agent finishes.
  - **2:** the check failed. The agent reads the errors and tries again. On the third failure in a row, the hook warns the owner and exits with 0, so that it does not loop.
  - **1:** the check could not run, for example because Bun is missing. The owner sees an error and the agent finishes.
- [x] Make the `commit-msg` hook show the format, the types and an example. The Git hooks keep exit code 1, because `git commit` returns 1 for any failure of a hook.
- [x] Add a `PreToolUse` hook, in `.claude/hooks/before-bash.sh`, that stops the end-to-end tests with exit code 2 and tells the agent to continue without them. When the owner asks for them, the agent adds `E2E_REQUESTED_BY_OWNER=1` to the command. The hook reads the text of the command, so it prevents a slow run by mistake, not one on purpose. The [testing review](../plan.md#testing-review) will decide when to run them.

The `Stop` hook does not see work that is already committed. The pre-commit hook and GitHub check that.

### End-to-end tests that do not depend on the 3D drawing

GitHub has no graphics card, so the processor draws the scene and slows the whole page. In 4 of the 15 runs checked on 2026-12-21, two of them on `main`, the test that searches for a game failed on its first try. In the fourth, on pull request 12, the retry failed too. The trace shows about 0.7 seconds per frame and two pauses of about 8 seconds. The game was already open when the 30 seconds of the test ran out.

**First step:** each test had 90 seconds instead of 30. It gave the tests time to finish, but the page was as slow as before.

**Solution:** test what a visitor can do apart from how the scene looks. [Architecture](../architecture.md#end-to-end-tests) describes the result.

- [x] Run the end-to-end tests without drawing the scene. The browser of the tests has no WebGL. This showed a bug: without WebGL, the whole page failed for visitors too. Now the app shows the flat cover, so the tests need no special mode.
- [x] Make the scene say when it is ready. It takes the name of the game once its images load, which also helps screen readers.
- [x] Keep one test that draws the real scene, with the sample case and the case of a game. Only this one keeps the 90 seconds.
- [x] Test the logic of the 3D models with unit tests: `casePaper.test.ts` covers how the cover is cropped and how the text fits.
- [x] Decide whether to compare images. Not now, because the current case is a prototype. The [plan of the app](../plan.md#the-case) keeps the idea.
