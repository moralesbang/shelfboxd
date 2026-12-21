# Architecture

This document describes how Shelfboxd is built and how the planned parts fit. The [decision records](adr/) hold the reasons for the main choices, and `package.json` holds the versions.

## Overview

Shelfboxd is a modular monolith: the React interface and the backend are deployed together as one TanStack Start app. Each module covers one feature.

```mermaid
flowchart TB
  subgraph page [Web page]
    scene["3D experience: shelf, case, game card"]
    ui["Interface: search, profile, reviews"]
  end
  backend["Backend: users, library, reviews"]
  models["3D models (GLB)"]
  igdb["IGDB: games and covers"]
  db[("SQLite")]
  models --> scene
  scene <--> backend
  ui <--> backend
  backend <--> igdb
  backend <--> db
```

Today only the case, the search and the IGDB connection exist. The rest is planned.

| Need | Choice |
|---|---|
| Web framework | TanStack Start on Vite ([ADR 02](adr/02-build-on-tanstack-start.md)) |
| Runtime, package manager, linter, formatter, type checker and unit tests | Bun ([ADR 01](adr/01-run-the-backend-on-bun.md)) |
| 3D | Three.js, React Three Fiber and Drei |
| Interface components | React Aria (`react-aria-components`), installed and not used yet |
| Data validation | Zod |
| End-to-end tests | Playwright with Chromium |
| Hosting | Railway ([ADR 03](adr/03-deploy-on-railway.md)) |
| Game catalog | IGDB ([research](research.md#igdb)) |
| Database, planned | SQLite with Drizzle ORM ([ADR 05](adr/05-store-data-in-sqlite-with-drizzle.md)) |
| Sign-in, planned | Google through Better Auth ([ADR 06](adr/06-sign-in-with-google-through-better-auth.md)) |
| Case animation, undecided | react-spring or GSAP |

## How the interface reaches the server

Components and route loaders call TanStack Start server functions to read or change data. A [loader can run on the server or in the browser](https://tanstack.com/start/latest/docs/framework/react/guide/execution-model), but the [handler of a server function](https://tanstack.com/start/latest/docs/framework/react/guide/server-functions) only runs on the server. That keeps the IGDB credentials out of the browser.

The search works like this today:

```text
GameSearch.tsx → searchGames in games.functions.ts → igdb.server.ts → IGDB
```

Choosing a game puts its identifier in the URL, as in `/?game=elden-ring`. The page loader calls `getGame` with it, and React shows the case. Without a game, the page shows the sample case and needs no credentials.

## Planned modules

| Module | Responsibility |
|---|---|
| Authentication | Handle Google sign-in and sessions through Better Auth and a server route. |
| Catalog | Get game data from IGDB, including covers and platforms. |
| Library | Manage the wishlist, logged games, consoles, main case, ratings, reviews and corrections. |
| Profiles | Prepare the public profile and shelf without exposing the wishlist or personal settings. |
| Persistence | Keep the schema and connect Drizzle ORM to SQLite. |

The folders of the backend are not decided yet.

### Logging a game from the wishlist

```text
React                The person chooses a status and a year.
  ↓
Server function      Validates the data with Zod.
  ├─ Authentication  Identifies the owner from the session.
  └─ Catalog         Gets the platforms of the game from IGDB.
  ↓
Library rules        Check the year and the consoles.
  ↓
Persistence          Saves the change in one transaction.
  ↓
React                Receives the result and updates the shelf.
```

- **The library rules are pure functions**, so tests need no network or database. The server function reads the session and the catalog, and passes the data to them. [Product](product.md#rules-for-the-first-version) defines the rules.
- **The move is one transaction.** It saves the status, the year and the consoles, and removes the game from the wishlist. If it fails, the game stays in the wishlist.

## The 3D case

One generic model serves every game: only the images on its faces change.

- **Code draws the case**, without a GLB model: translucent blue plastic, printed paper and a clear plastic sleeve.
- **The plastic uses simple transparency**, not the `transmission` effect of Three.js. That effect does not see the page background, and it dulls the blue.
- **The paper and the sleeve are continuous** from the front to the spine and the back, as in a real case.
- **The sleeve only draws reflections.** Its waves are a light effect, because with real relief the sleeve seemed to float. The brightness is limited so that it does not hide the cover.
- **The case turns by itself slowly**, about 100 seconds per turn. It stops when someone moves it and continues 3 seconds later. It respects the reduced motion setting of the system.
- **The front comes from IGDB.** Code draws the spine and the back on a 2D `<canvas>` that becomes a texture. The PS5 strip is also drawn, because IGDB covers have no platform logos.
- **The cover is cropped**, mostly at the bottom, because it is taller than the front of the case and most titles are at the top.

| File in `src/components/case` | Contents |
|---|---|
| `GameCaseScene.tsx` | Scene, lights, camera and rotation |
| `GameCase.tsx` | The case: plastic, paper and sleeve |
| `caseWrap.ts` | The shape that wraps the front, spine and back |
| `casePaper.ts` | Draws the front, spine and back from the data of a game |

### Covers

The repository is public, so it holds no real covers. The sample case shows "Ember Hollow", an invented game in `public/covers/ember-hollow/`.

To see a real case locally, put `front.jpg`, `spine.jpg` and `back.jpg` in a folder inside `public/covers/local/`, which Git ignores. Then name the folder in `.env.local`, for example `VITE_COVER_DIR=/covers/local/gta-v-ps5`.

### 3D models

GLB models will live in `public/models/`, and the page will load them from `/models/<file>.glb` (decided on 2026-12-18). If they become too heavy for Git, evaluate two options:

- **Railway Buckets.** [Storage costs $0.015 per GB each month, and data leaving the bucket is free](https://docs.railway.com/storage-buckets). Buckets are private, so the app would need signed URLs or would serve the files itself. Railway charges for data that leaves the app.
- **Git LFS.** The files stay linked to the repository but are stored apart.
