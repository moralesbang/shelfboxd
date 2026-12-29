# Brief — The shelf in 3D

A task for the 3D side of the [room spike](entry-room.md). The camera shots and the block-out exist. This task makes the shelf show a collection and react to the selection.

## What exists

- `src/components/room/shelf.ts` holds the state of the shelf. `RoomScene` already receives `shelf: ShelfView`: the games in order, the `selected` index and `taken`, which is true while the selected case is out. It ignores the prop for now.
- `CASES_PER_ROW` (56) and `SHELF_ROWS` (4) set the layout. `slotOf(index)` gives the row and column of a case: row by row, from the top left.
- `src/components/room/Room.tsx` handles the keys and the wheel, plays the sounds and shows the name of the selected game in the DOM. Arrows move one case or one row, the wheel moves along the shelf, Enter takes the case out and Escape puts it back.
- `/room?shelf=full` (the default), `?shelf=few` and `?shelf=empty` load invented sample collections.

## The task

Work in `src/components/3d/room`. Do not change `src/components/room`, except to read it.

1. **Spines from the data.** Draw one case per game in its slot, with its `spineColor`, at the real size of a case. Leave the slots without a game empty. Remove the grey filler cases.
2. **Selection.** The selected case slides out of its slot by about a quarter of its depth, with a short eased movement. The others stay put. Mark it clearly but simply, for example a thin yellow (#fde047) edge or a light. No text in 3D yet.
3. **The camera follows the selection.** In `collection-open`, the camera moves along the row and between rows so the selected case stays near the center, close enough to read a spine. Changing the case moves the camera from where it is, without waiting or queueing, as the other shots do.
4. **Taking a case out.** When `taken` becomes true, the case slides out of the shelf, turns to show its front and floats toward the camera. When it becomes false, it goes back to the same slot. A simple coloured box is enough for this pass. Reuse `GameCase` from `src/components/3d/case` only if it fits without changing it, because another branch is changing the case.
5. **Empty shelf.** With no games, `collection-open` frames the middle shelf, where the DOM already invites the owner to search for a first game.
6. **Reduced motion.** With `prefers-reduced-motion`, every movement of the case and the camera cuts straight to its end.

Keep drawing on demand (`frameloop="demand"`): invalidate while something moves and stop when it settles. With 180 cases, keep the shelf cheap, for example with one instanced mesh and the selected case drawn apart.

## Done when

- `bun run check` passes.
- In the browser at `/room`, with `full`, `few` and `empty`: the spines match the games, arrows and the wheel move the selection and the camera at once, Enter takes the case out and Escape puts it back in its slot, and a second Escape returns to the room.
- The room is documented in `docs/architecture.md`, with the new files in its table.
