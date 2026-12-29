# Design spike — The room as the home menu

Can the home menu feel like a game from the first keypress? The design calls for keyboard navigation, a camera that follows the selection, sound effects and a studio apartment that stays alive between inputs. The sketch explores the [shelf and its surroundings](../product.md#open-questions). The shots, keys and sounds below are proposals to test.

![Pencil sketch of the studio. The boy plays with his feet on the coffee table beside an open pizza box. The shelf is on the left and the stereo on the right.](entry-room-sketch.png)

## First 3D pass

Match the wide view from behind the sofa. Keep the boy near the center facing the CRT to his left. Leave both ends of the coffee table visible so the feet and pizza read clearly. Use this single view as the starting point for all camera moves.

Start with plain shapes. Leave the logo, menu artwork, helmet, cap, materials and lighting for later. Use these trial dimensions in meters. The [existing scene scale](../architecture.md#the-3d-code) uses ten scene units per meter.

| Object | Starting size | Placement |
| --- | --- | --- |
| Sofa | 1.65 wide, seat 0.40 high | Center the seated player about 2.2 from the screen. |
| Coffee table | 1.00 × 0.55, top 0.36 high | Start 0.30 from the seat edge. Adjust to support both heels. Leave the right half for a 0.32 pizza box. |
| CRT | 0.55 wide, 0.45 high | Place on a low stand opposite the player. Check that the pizza lid clears the screen in the shoulder shot. |
| Shelf | 0.90 wide, 1.00 high | Angle toward the couch on the left. |
| CD stereo | 0.65 wide including speakers | Place on a separate stand on the right, clear of the steps. |

Keep the raised sleeping area visible beyond the stereo. Lock the furniture and lens while testing camera positions. From behind the sofa, move along its left side for Collection, above the shoulder for Search or around the right armrest for Music. Keep the camera clear of the player's head and the table when moving directly between destinations. Check the wide composition at 16:9.

## A camera left running

The loft is a single lived-in studio apartment. From the couch we can see where someone sleeps, works and plays. A backpack on the floor, an unmade bed and a disc left beside the stereo suggest what happened before we arrived.

Imagine leaving a camera recording for a minute. The boy leans into a turn. Light from the race flickers across the couch. Headlights pass across the ceiling. These events happen at different intervals, independent of the menu. Let the camera settle with a slight natural drift. Keep the menu strip steady and let the action continue when the camera looks away. Returning to the TV should reveal a race already in progress.

## Moving through the menu

The [Crib menu in the Def Jam Fight for NY manual](https://www.gamesdatabase.org/Media/SYSTEM/Sony_Playstation_2/Manual/formated/Def_Jam_Fight_For_Ny_-_2004_-_EA_Games.pdf#page=11) inspired the horizontal icon strip. Each Shelfboxd option corresponds to an object in the apartment.

Open on the wide shot with Collection highlighted. Give the menu keyboard focus. As soon as the selection changes, update the focus indicator, play the navigation sound and begin reframing the shot. Keep the strip visible. If another key arrives mid-move, steer from the current position toward the latest target. Never queue camera moves or make someone wait for the camera to stop.

| Key | Action | Sound to try |
| --- | --- | --- |
| Left or Right | Focus the adjacent option and move the camera | One short click per change |
| Enter | Open the focused destination | A firm mechanical clack |
| Escape | Close the destination and restore focus to its option in the wide shot | A softer release |

| Option | On focus | On confirmation |
| --- | --- | --- |
| Collection | Pan left toward the shelf, keeping the couch in frame | Move close enough to read the spines. Selecting a case opens the case viewer. |
| Search | Frame the TV over the boy’s shoulder | Show the search field and give it keyboard focus. Arrow keys now move the text cursor. |
| Music | Swing right toward the stereo and CDs | Hold the shot and show the track and playback controls. |

Keep effects audible over music at a comfortable level. Give effects and music separate mute controls. **Enter quietly** starts with both muted. Every action should remain clear with sound off.

Test controller equivalents and show hints for the current input. Clicking or tapping an object or menu item can go straight to its destination.

Keep labels in the strip. Hover and keyboard focus should highlight the corresponding object. Make the entire stereo selectable so nobody has to hit a tiny plastic button. Keep a direct way back to the room. For an empty shelf, use the middle shelf to invite the owner to find their first game.

## Music from the CD stereo

Offer **Enter with music** and **Enter quietly** on the first visit, over the room itself. Start playback on the sound choice. If playback fails, leave the room usable and offer Play on the stereo.

Use a small set of freely licensed retro game tracks. Record the title, artist, source, license and required credits before including each track. No tracks are included in this sketch.

Let listeners choose a track, skip forward or back, pause, resume and adjust volume. Show the track number and elapsed time on the blue display. Freeze the timer on pause. Keep a small music control available while browsing cases so changing tracks never costs someone their place.

## Room for books and films

[The first version](../product.md#scope) covers games. Leave room for book spines beside a reading lamp and film cases near the TV. Later, Collection could let someone choose Games, Books or Films and move the camera to the corresponding shelf. Keep Search and Music shared across the apartment. Leave these future choices out of the current menu.

## Next experiment

Block out the boy, couch, table, pizza box and three interactive objects with simple 3D shapes before modeling the props. Try the same tasks with a full shelf and an empty one.

- Ask a first-time visitor to predict what will open before confirming, then find a game and change tracks without hints. Check whether the TV reads as search and whether the stereo competes with the shelf.
- Move quickly from Collection through Search to Music. Press Enter during the move. Check that the stereo opens immediately and Escape restores focus to Music. Repeat with effects muted.
- Watch the room for a minute without touching the controls. Check for obvious loops, distracting camera movement and frozen activity after returning from another shot.
- On a narrow screen, frame the boy and TV and keep Collection, Search and Music visible below it. Compare this with fitting the entire room into the viewport.
- Repeat with keyboard controls and a still image in place of WebGL. Use the same labeled controls in both views. With reduced motion, use fixed shots, disable drift and pause ambient movement.

Keep the layout if people can complete both tasks and return to the same case without help. Otherwise, revise the labels and framing before adding detail.

## Later visual pass

Keep the [earlier color study](entry-room.png) for atmosphere only. Use the pencil sketch for layout and the trial dimensions above for scale.

### Childhood in the 2000s

Picture a school afternoon around 2004. The backpack has landed behind the couch, a wired controller stretches across the floor and a second translucent pad is ready for a friend. Taped-up skate and racing posters echo the game on the silver CRT. A beige desktop computer and a CD stereo with a blue display place the room in the same era.

Aim for the look of a console game from that period. Use angular models, worn textures and strong silhouettes. Let blue light through the blinds and the changing glow of the TV do most of the lighting. The red jersey draws the eye to the player. Reserve the brightest yellow for the selection. Avoid warm decorative lighting and modern RGB strips.
