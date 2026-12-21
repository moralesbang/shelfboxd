# 01. Run the backend on Bun

**Date:** 2026-12-21

## Context

The first version will store its data in SQLite. Bun includes its own driver, `bun:sqlite`, which only works when Bun runs the app. Until now, Bun installed the dependencies and ran the checks, but Node ran the server.

## Decision

Bun runs the backend in development, in the end-to-end tests and on Railway. The app will access SQLite through `bun:sqlite` and Drizzle ORM.

- `bun run dev` uses `bun --bun vite dev`. Without `--bun`, Vite runs on Node and cannot open `bun:sqlite`.
- Nitro builds with the `bun` preset.
- `bun run start` runs `bun .output/server/index.mjs`.

## Rejected option

**Stay on Node.** Drizzle ORM 0.45.4 has no driver for `node:sqlite`, the one that comes with Node. The app would need `better-sqlite3`, a dependency with native code. The unit tests also run on Bun, so they would use a different runtime from production.

## Verification

These worked locally on 2026-12-21 with Bun 1.5.0, in development and in the production build:

- A real IGDB search, and opening the game it found.
- A Drizzle ORM 0.45.4 migration and queries through `bun:sqlite`.
- Creating an account and its session with Better Auth 1.7.31, stored in SQLite.

Better Auth also generated the Google sign-in URL with test credentials. The full Google sign-in remains to be tested when it is integrated.

## Consequences

- SQLite needs no extra driver.
- Server code can use Bun's own APIs. Going back to Node would mean changing the SQLite driver.
- GitHub Actions still installs Node, because Playwright uses it.
