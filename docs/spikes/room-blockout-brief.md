# Brief — Block out the room and its camera

A task for the 3D side of the [room spike](entry-room.md). The menu, its state and the `/room` route already exist. This task adds the scene behind them.

## What exists

- `src/components/room/roomMenu.ts` holds the menu state and `shotOf(menu)`, which returns a `RoomShot`: `'wide'`, `'collection'`, `'search'`, `'music'`, `'collection-open'`, `'search-open'` or `'music-open'`.
- `src/components/room/Room.tsx` draws a flat placeholder, `FlatRoom`, that only prints the shot. The menu strip is DOM on `react-aria-components` and stays outside the canvas.

## The task

Create `src/components/3d/room/RoomScene.tsx` with `export function RoomScene({ shot }: { shot: RoomShot })`, and render it from `Room.tsx` in place of `FlatRoom`, inside `ClientOnly`. Keep `FlatRoom` as the view without WebGL, as `GameCaseScene` does with the flat cover.

### Block out

Plain boxes, cylinders and spheres in flat greys, with one simple light. No textures, logos or detail yet. Ten scene units per meter, the scale of the case: the case is 1.35 × 1.7 × 0.14 units.

| Object | Size in meters | Placement |
| --- | --- | --- |
| Sofa | 1.65 wide, seat 0.40 high | Faces the TV. The seated player is about 2.2 from the screen. |
| Player | Seated block figure | Near the center, facing the CRT a little to the left, feet on the table. |
| Coffee table | 1.00 × 0.55, top 0.36 high | 0.30 from the seat edge. The right half holds a 0.32 pizza box. |
| CRT | 0.55 wide, 0.45 high | On a low stand opposite the player. |
| Shelf | 0.90 wide, 1.00 high | On the left, angled toward the couch. Fill it with case spines at the real size of a case. |
| CD stereo | 0.65 wide including speakers | On its own table on the right. |
| Sleeping area | Raised platform with steps and a bed | Visible beyond the stereo. |

Match the wide view of [the sketch](entry-room-sketch.png): from behind the sofa, the shelf on the left, the CRT ahead, the stereo on the right. Check the composition at 16:9 and on a narrow screen.

### Camera

- Define one shot per `RoomShot` as data: position, target and field of view.
- `wide`: behind the sofa. `collection`: along the left side of the sofa toward the shelf, couch still in frame. `search`: over the player's shoulder toward the TV. `music`: around the right armrest toward the stereo.
- Each `*-open` shot moves closer: `collection-open` close enough to read the spines, `search-open` on the TV screen, `music-open` on the stereo display.
- Each frame, damp the position and the target toward the current shot. Never queue moves: a new shot steers from wherever the camera is. The camera must stay clear of the player's head and the table when it moves directly between any two shots.
- With `prefers-reduced-motion`, cut directly to each shot.
- No orbit controls in the room.

### Rules of the repository

Read `AGENTS.md` and [the 3D code](../architecture.md#the-3d-code). In short: all Three.js stays in `src/components/3d/room`, no comments in the code, `bun run check` must pass, and the 3D scene needs a look in a browser. Add the room to `docs/architecture.md` with a table of its files, as the case has.

## Done when

- `/room` opens on the wide shot with Collection focused.
- Left and Right move the camera between the three options at once. Enter moves closer. Escape returns to the wide shot with the same option focused.
- Pressing keys quickly mid-move never waits for the camera.
- Without WebGL, the page shows the flat placeholder and the menu still works.
