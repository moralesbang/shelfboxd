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

Today the case, the search, the IGDB connection and the accounts work. The server can also log a game and return it to the wishlist, but the interface does not use it yet. The rest is planned.

| Need | Choice |
|---|---|
| Web framework | TanStack Start on Vite ([ADR 02](adr/02-build-on-tanstack-start.md)) |
| Runtime, package manager, linter, formatter, type checker and unit tests | Bun ([ADR 01](adr/01-run-the-backend-on-bun.md)) |
| 3D | Three.js, React Three Fiber and Drei |
| Interface components | React Aria (`react-aria-components`), used by the account controls |
| Data validation | Zod |
| End-to-end tests | Playwright with Chromium, [mostly without WebGL](#end-to-end-tests) |
| Hosting | Railway ([ADR 03](adr/03-deploy-on-railway.md)) |
| Game catalog | IGDB ([research](research.md#igdb)) |
| Database | SQLite with Drizzle ORM ([ADR 05](adr/05-store-data-in-sqlite-with-drizzle.md)) |
| Sign-in | Google through Better Auth ([ADR 06](adr/06-sign-in-with-google-through-better-auth.md)) |
| Case animation, undecided | react-spring or GSAP |

## How the interface reaches the server

Components and route loaders call TanStack Start server functions to read or change data. A [loader can run on the server or in the browser](https://tanstack.com/start/latest/docs/framework/react/guide/execution-model), but the [handler of a server function](https://tanstack.com/start/latest/docs/framework/react/guide/server-functions) only runs on the server. That keeps the IGDB credentials out of the browser.

The search works like this today:

```text
GameSearch.tsx → searchGames in games.functions.ts → igdb.server.ts → IGDB
```

Choosing a game puts its identifier in the URL, as in `/?game=elden-ring`. The page loader calls `getGame` with it, and React shows the case. Without a game, the page shows the sample case and needs no credentials.

## Accounts

Better Auth runs on the server, and the interface only calls server functions:

```text
AccountControl.tsx, UsernameForm.tsx → auth.functions.ts → auth.server.ts → Better Auth → SQLite
Google → /api/auth/callback/google → auth.functions.ts → Better Auth
```

- **Sign-in is optional for the server.** It needs the four variables of `.env.example`. If any is missing or not valid, the app works without accounts, hides the sign-in and does not open the database.
- **The root loader reads the account once** and keeps it between pages. After a sign-out or a new username, `router.invalidate` reads it again. Nothing else changes the account, so moving between pages does not ask for it.
- **Every private server function starts with `requireSignedInUserId`**, which takes the person from the session and fails without one.
- **Someone who comes back from Google without signing in returns to the home page.** Better Auth adds `error` to the address, and the page says that the sign-in failed.
- **The `tanstackStartCookies` plugin goes last** in the Better Auth configuration. It sets the cookies of the calls that server functions make.
- **`bunx auth generate` writes the tables of `auth.schema.server.ts`** from the Better Auth configuration. Only `username` is ours.
- **The interface never receives the Google data.** `getAccount` returns only whether there is a session, and the username.
- **Only `chooseUsername` writes the username.** It takes the person from the session. The unique index decides whether the name is free.
- **The Google tokens are encrypted** in the database.

## Planned modules

| Module | Responsibility |
|---|---|
| Catalog | Get game data from IGDB, including covers and platforms. |
| Library | Manage the wishlist, logged games, consoles, main case, ratings, reviews and corrections. |
| Profiles | Prepare the public profile and shelf without exposing the wishlist or personal settings. |

## The database

Each data folder defines its own tables in a `*.schema.server.ts` file, and `src/database` opens the database.

| Folder | Tables |
|---|---|
| `src/auth` | `user`, `session`, `account` and `verification`, as Better Auth defines them, plus `username` |
| `src/items` | `items`: the identity of anything that a person can log |
| `src/games` | `games`: a copy of the IGDB data ([ADR 07](adr/07-keep-provider-data-apart-from-the-library.md)) |
| `src/library` | `entries`, `game_entries`, `game_entry_consoles` and `wishlist` |

```mermaid
erDiagram
  user ||--o{ session : has
  user ||--o{ account : "signs in with"
  user ||--o{ entries : logs
  user ||--o{ wishlist : "wants to play"
  items ||--o{ entries : "is logged in"
  items ||--o{ wishlist : "is wanted in"
  items ||--o| games : "has a copy in"
  entries ||--o| game_entries : "for a game"
  game_entries ||--o{ game_entry_consoles : "played on"
```

- **`entries` holds what is common to all types**, such as the year, the rating and the review. `game_entries` and `game_entry_consoles` hold what only games have.
- **A rating is a whole number from 1 to 10**, in half stars.
- **The database rejects** a second entry for the same game, an invalid rating or month, and a second main console.
- **The library rules must check the rest**: at least one console, exactly one main console, and no game on the shelf and in the wishlist at once.
- **`wishlisted_at` keeps the original date** of a game that came from the wishlist, so that it can return with it.

`saveGame` in `src/games/games.server.ts` saves the copy of a game, or refreshes it, and returns the identifier of its item. `logGame` calls it when someone logs a game. Opening the page of a game saves nothing.

`getDatabase` opens the file of the app on first use: `data/shelfboxd.db`, which Git ignores, or the path in `DATABASE_PATH`. The local file is permanent, so accounts and data stay between restarts. Production will have its own file, with the same schema and separate data. Automated tests never use the local file: unit tests open `:memory:`, and end-to-end tests run without accounts, even when `.env.local` has the credentials, so that they behave as on GitHub, or, for the sign-in, with made-up credentials and `:memory:`.

To look at the data, run `bun run db:studio` and open the address that it shows. Drizzle Studio can also edit and delete the rows of the file. It needs the `@libsql/client` driver, because Drizzle Kit cannot use `bun:sqlite`.

`openDatabase` reads the `drizzle` folder from the working directory, so start the app from the root of the repository.

To change the schema, edit the tables, run `bun run db:generate --name <change>` and review the SQL in `drizzle/`. `openDatabase` applies the pending migrations. It turns the foreign keys off while they run, because a migration that rebuilds a table would delete the rows that refer to it in cascade. Then it turns them on, because the app needs them and SQLite has them off by default.

Two processes can have the same file open, such as the app and a second server. SQLite lets only one write at a time, so `openDatabase` makes the others wait up to 5 seconds before they fail.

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
Persistence          Saves the copy of the game, and then the change in one transaction.
  ↓
React                Receives the result and updates the shelf.
```

- **The library rules are pure functions**, so tests need no network or database. The server function reads the session and the catalog, and passes the data to them. [Product](product.md#rules-for-the-first-version) defines the rules, and `src/library/library.ts` holds them.
- **The move is one transaction.** It saves the status, the year and the consoles, and removes the game from the wishlist. If it fails, the game stays in the wishlist.
- **The transactions of the library are immediate.** They read before they write, so they lock the database from the start. Otherwise, another process could change the rows in between.
- **The consoles that a game supports come from IGDB**, never from the browser. `logGame` asks for the game again and checks the choice of the person against it.
- **A rejected change is an answer, not an error.** `logGame` and `returnToWishlist` say what is wrong, such as a missing console or a rating that would be lost, so that the interface can ask for it.

## The 3D code

Everything that uses Three.js lives in `src/components/3d`, with one folder for each model, such as `case`. A page only imports the scene. The folder decides three things, so a new model needs no configuration:

- **TanStack devtools leaves it alone.** In development, devtools adds a `data-tsd-source` attribute with the file and the line to each JSX element. React Three Fiber accepts it the first time. When an edit changes the line, it fails with `R3F: Cannot set "data-tsd-source"` and the scene disappears. `vite.config.ts` excludes the folder.
- **Only this folder can use Three.js.** The lint rule `no-3d-outside-its-folder` rejects any import of `three` or `@react-three` in another place.
- **Its numbers need no names**, because they are positions, lights and sizes.

**Known limit** (accepted on 2026-12-22): the rule looks at the imports. A component outside the folder that only writes elements such as `<mesh>`, without importing anything from Three.js, passes the linter. If that error appears while someone edits the app, look for such a component and move it to `src/components/3d`.

## The 3D room

The room, from the [room experiment](spikes/entry-room.md), is the home page at `/`. `/room` redirects there, and so do the old links of the game page: `/?game=` and the `?error=` of a failed sign-in go to `/game`. The room uses the same scale as the case, ten units per meter. The player sits at the origin and looks toward negative Z. The menu and search stay in the DOM. During server rendering and without WebGL 2, the flat view shows the name of the current shot.

Each of the seven shots defines a position, a target and a field of view. A change of selection wakes the canvas. Each frame brings the camera closer to the latest shot, lifting it over the player if needed. The open collection shot follows the selected slot in shelf coordinates, or aims at the middle of an empty shelf.

Cases fill the shelf from the top left, with a quarter turn around Y to face spine out. For each console model, `useGLTF` reads the same cached GLB as `GameCase`. Each mesh part and the curved paper spine have one instanced mesh. They share a buffer of transforms, so moving or hiding a slot updates every part together. The shelf uses opaque plastic and draws all the labels into one canvas texture. An offset per instance picks the game's title, spine color and console band from that atlas.

The selected case slides forward a quarter of its width and gets a yellow outline. Enter moves it clear of the shelf before it turns. Escape reverses the movement. Only taking out a game with catalog data loads its cover. Once ready, `GameCase` replaces the moving instance until it slides back to the selected position. Its own entrance animation is disabled. Invented games keep the instanced case throughout.

Each case keeps its own progress so a new selection can slide forward while the previous one returns. With the stereo off, drawing stops when the camera and cases settle. Reduced motion skips both animations.

| File in `src/components` | Contents |
|---|---|
| `room/Room.tsx` | Menu, focus, destination panels and flat view |
| `room/roomMenu.ts` | Menu state, transitions and selection of the shot |
| `room/shelf.ts` | Shelf layout, selection and taking a case out |
| `room/sampleCollection.ts` | Invented collections for `/?shelf=full`, `few` or `empty`, and the 100 most rated PlayStation games from IGDB for `?shelf=igdb` |
| `room/uiSounds.ts` | Interface sounds, synthesized with the Web Audio API, so they need no files or licenses |
| `room/Stereo.tsx` | The radio player, its Music panel, the music toggle and the gate to enter with music or quietly |
| `room/stereoClock.ts` | The clock of the stereo display |
| `3d/hasWebGL.ts` | WebGL 2 check shared with the case |
| `3d/room/RoomScene.tsx` | Canvas, light, shots and camera movement |
| `3d/room/Apartment.tsx` | Grey shapes for the apartment, furniture and player |
| `3d/room/ShelfCases.tsx` | Slot positions, collection shot and selection animation |
| `3d/room/ShelfModels.tsx` | Instanced GLB parts, shared transforms and spine texture atlas |


### The stereo

The stereo plays live internet radio. The stations, with their names and stream addresses, are data in `src/music/station.ts`, and the [research](research.md#radio-stations-for-the-stereo) explains how they were chosen. The audio element belongs to `Room`, so the music goes on when Music closes.

```text
Stereo.tsx → stream of the station, played by the browser
Stereo.tsx → getNowPlaying in music.functions.ts → azuracast.server.ts → AzuraCast API of the station
```

- **The browser blocks sound until someone acts**, so the room opens with a gate: Enter with music, or Enter quietly, which also mutes the effects.
- **Pausing drops the stream**, because a paused live stream keeps downloading and would resume from an old point. Play tunes in again.
- **The blue display** shares the channel, track or genre, status and clock with the DOM panel. Only the text and status reach the model. The meter and cones follow an invented beat during playback, so the browser needs no access to stream samples. Reduced motion leaves the meter still and the tuning message steady.
- **The song in play is optional.** Only stations with an AzuraCast API have it. The server keeps each answer for 15 seconds, as the API asks, and returns nothing when the station fails, so the music never depends on it.

## The 3D case

The game page picks one [case](product.md#the-case) from the ordered definitions in `caseModels.ts`. Each definition supplies the model URL, dimensions in scene units, plastic, disc color, paper height, paper and sleeve margins and print treatment. One unit is 100 mm.

- **The GLB supplies the shell and interior.** Code wraps the shell with printed paper and a clear sleeve. Match the spine radius to the Blender script (2 mm for PS3 and 1.5 mm for the blue case). The wrap uses concentric curves offset by 0.1 mm for paper and 0.4 mm for film. Geometry is cached per definition on first use.
- **The case is centered at the origin**, with the spine on the left (-x) and the front facing +z.
- **The plastic uses simple transparency**, not the `transmission` effect of Three.js. That effect does not see the page background, and it dulls the blue. Each blue surface has about 0.225 opacity, giving about 0.4 per wall. The neutral PS3 surfaces use 0.19 each, about 0.34 per wall.
- **Opaque paper and opaque parts draw first.** The floor shadow and any translucent tray precede the plastic, then the sleeve. The plastic writes no depth, so in another order the shadow would darken it or the shine would end up behind it.
- **The paper and the sleeve are continuous** from the front to the spine and the back, as in a real case. The paper is matte, because all the shine comes from the sleeve. Its texture filter (anisotropy) is at the maximum, so that the print stays sharp from the side.
- **The sleeve only draws reflections.** Its waves are a light effect, because with real relief the sleeve seemed to float. They disappear at the spine, where the film is tight. The brightness is limited so that it does not hide the cover: a high `ior` keeps the streaks of light on the front, and a low `specularIntensity` limits the glare from the side.
- **The colors of the cover stay as they are.** The canvas is `flat`, which turns off the tone mapping of Three.js.
- **A new game gets a new case**, through its `key`, so the entrance animation plays again.
- **Without WebGL, the page shows the flat cover** and everything else works. `GameCaseScene` checks it once, before it draws. Some browsers, computers and privacy settings turn WebGL off.
- **The case says when it is ready.** Once its model and images load, the scene becomes an image with the name of the game for screen readers, such as "Ember Hollow case". The flat cover has the same name, so the end-to-end tests wait for it in both.
- **The scene runs only in the browser**, inside `ClientOnly`, so its code can use `window`.
- **The case turns by itself slowly**, about 100 seconds per turn. It stops when someone moves it and continues 3 seconds later. It respects the reduced motion setting of the system.
- **The front comes from IGDB.** Code draws the spine and the back on a 2D `<canvas>` that becomes a texture. The platform strip is also drawn, because IGDB covers have no platform logos.
- **The cover is cropped**, mostly at the bottom, because it is taller than the front of the case. Many titles are at the bottom, so they get cut: Red Dead Redemption 2 loses "REDEMPTION". The plan is to show it whole and extend its edges at the sides. See the [brief](spikes/room-next-briefs.md#the-full-cover-on-the-front).
- **The cover comes in `t_1080p`**, at most 1080 px high. In `t_original` it went up to 2468 px. When a case left the shelf, it showed plain for a moment and the cover popped in, because the download only started then. In two samples `t_1080p` weighed 144 KB against 625 and 735 KB, and it still looks sharp at the distance of the camera. A cover smaller than 1080 px gets scaled up, but it loses no detail. This is the first of three steps: the others preload the cover of the selected case and fade the cover in if it is late. See the [brief](spikes/room-next-briefs.md#no-pop-when-a-cover-loads). Alternatives kept for later: `t_cover_big_2x` (528 x 748, lighter but soft up close), a small cover first and the large one after, or our own resized copies in a cache.

| File in `src/components/3d/case` | Contents |
|---|---|
| `GameCaseScene.tsx` | Scene, lights, camera and rotation |
| `GameCase.tsx` | The case: plastic, paper and sleeve |
| `caseModels.ts` | Model selection and console-specific settings |
| `caseWrap.ts` | The shape that wraps the front, spine and back |
| `casePaper.ts` | Draws the front, spine and back from the data of a game |

### Covers

The repository is public, so it holds no real covers. The sample case shows "Ember Hollow", an invented game in `public/covers/ember-hollow/`.

To see a real case locally, put `front.jpg`, `spine.jpg` and `back.jpg` in a folder inside `public/covers/local/`, which Git ignores. Then name the folder in `.env.local`, for example `VITE_COVER_DIR=/covers/local/gta-v-ps5`.

### 3D models

PS4 and PS5 share one model, `public/models/blue-case.glb`, because the evidence shows no difference in shape or plastic between their cases. Only the paper margins and the print change. The [PS3 case](ps3-case.md) uses `public/models/ps3-case.glb` for its stepped grip, upper guide and rounded shoulders. It leaves a clear band above the shorter sleeve. Each file has four meshes at the same origin with identity transforms, and the loader caches their geometry. The build scripts in `models/blue-case` and `models/ps3-case` use `models/case_geometry.py` to build the shell, disc, hub and tray. The shell joins its inner and outer skins through tiny openings in the closure groove. The tray is translucent.

See the [PS3 evidence](ps3-case.md), [PS4 evidence](ps4-case.md) and [PS5 evidence](ps5-case.md) before changing the model. From the project root, rebuild with Blender 5.3.1 on macOS and verify the exported file with Bun. Blender is only needed to regenerate the file.

```sh
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup --python-exit-code 1 -P models/blue-case/build.py
/Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup --python-exit-code 1 -P models/ps3-case/build.py
bun run check
```

The unit test welds vertices by position for the connectivity check and counts the triangles incident on each edge. Review the spine, opening and top from both sides in the browser after changing the geometry or transparency.

GLB models live in `public/models/` (decided on 2026-12-18). If they become too heavy for Git, evaluate two options:

- **Railway Buckets.** [Storage costs $0.015 per GB each month, and data leaving the bucket is free](https://docs.railway.com/storage-buckets). Buckets are private, so the app would need signed URLs or would serve the files itself. Railway charges for data that leaves the app.
- **Git LFS.** The files stay linked to the repository but are stored apart.

## End-to-end tests

GitHub has no graphics card, so the processor draws the scene there and slows the whole page. For that reason, `playwright.config.ts` has two projects:

- **`without 3D`** turns WebGL off in the browser and tests what a visitor can do. The app shows the flat cover, as it does for any visitor without WebGL, so it needs no special mode for tests.
- **`3D`** draws the real scene, only in `e2e/scene-3d.spec.ts`. It runs after the others, so that the drawing does not slow them, and it has more time.
