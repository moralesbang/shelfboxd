# Next briefs for the room

Prompts for Codex, ready to paste. Each one works on the uncommitted checkout of `feat/room-menu` and leaves the dev server on port 3000 running. Merge [pull request 32](https://github.com/moralesbang/shelfboxd/pull/32), the PS3 case, before the first two, because they touch `src/components/3d/case`.

## The full cover on the front

IGDB covers are 3:4, taller than the art area of the case paper (about 0.92 on PS4). `paintFront` in `src/components/3d/case/casePaper.ts` scales the cover to fill the width and crops 20% from the top and 80% from the bottom, so titles near the bottom are lost: Red Dead Redemption 2 shows "RED DEAD II" without "REDEMPTION".

- Fit the cover to the height of the art area, so the whole cover shows, without distortion.
- Fill the bands left over at the sides with the same image: its edge columns stretched outward, blurred and slightly darkened, so they read as more of the art and not as bars. A wider cover fits the width and fills the top and bottom the same way.
- Keep the console band, the line under it, the spine and the back. Apply it to every case model.
- Done when `bun run check` passes and Red Dead Redemption 2, GTA V and a few more in `/room?shelf=igdb` show their full cover with a natural edge.

## The console band, faithful to the original

The band at the top of the front and the spine is drawn as plain text, such as "PS4". Make it look like the printed band of each console: its gradient, proportions, the white line under it, the PlayStation logo and the console wordmark.

- The logos and wordmarks belong to Sony, so they stay out of Git. Read them as SVG from `public/logos/local/` (ignored by `public/**/local`), for example `playstation.svg` and `ps4.svg`. Put the files there from a faithful source and keep the source in `docs/research.md`.
- When a file is missing, as on GitHub and in the end-to-end tests, draw the current text band. Nothing may fail.
- Compare the result with a photo of a real PS3, PS4 and PS5 box.

## No pop when a cover loads

When a case is taken out, its cover only starts loading then, so the case first shows plain and the cover pops in.

- When the selection rests on a case for about 150 ms, preload the cover of that game and of its neighbors through the loader cache that `GameCase` uses.
- While the cover still loads, the case that comes out looks like the one on the shelf, never a plain block. When the cover arrives, fade the paper in over about 200 ms, or swap it without the fade with reduced motion.
- Done when, with Fast 3G throttling, a case you just moved to shows no pop, and a case you rested on shows its cover from the first frame.

## No blue flash at take out

The owner still sees the case blue for a moment at the start of a take out, even with the cover already in the cache. A headless browser on the same machine did not show it, so it depends on how fast the device builds the case. `GameCase` paints its paper on a canvas and uploads it as a texture when it mounts, and until then the PS5 plastic shows without paper.

- Mount the detailed `GameCase` for the selected case while it peeks, hidden behind its shelf instance, so that its paper is painted and uploaded before Enter.
- At take out, hide the shelf instance only once `GameCase` has drawn its first frame with paper. Until then, the shelf instance moves along the take out path.
- Done when, with CPU throttling at 4x in DevTools, no frame of a take out shows the case without its paper.

## The stereo comes alive

Works on `feat/room-music`, after the live radio of the stereo is committed. Read [the stereo](../architecture.md#the-stereo) first. Today the music plays and the Music panel shows it in the DOM, but the 3D stereo in `Stereo` of `src/components/3d/room/Apartment.tsx` is a grey block with a dark rectangle for a display. Make the stereo look like the one playing the music, a CD stereo from around 2004 with a blue display.

- **The display shows the radio.** Draw it on a canvas texture in a blue display style: station number and name, the song when the station names it or the genre when it does not, and the clock. It shows the same text as `StereoPanel` in `src/components/room/Stereo.tsx`. Pass that text from `Room` to `RoomScene` as plain props, never the audio element, so Three.js stays in `src/components/3d`. Read it at the `music-open` shot.
- **Each status looks different.** Playing: a lit display, a moving level meter and speaker cones that pulse softly. Tuning: the display blinks "TUNING". Off: the display dims and the clock stays frozen. Failed: "NO SIGNAL".
- **The movement is invented, not measured.** Do not read the stream with the Web Audio API: that needs `crossOrigin` and CORS from every station, and adds a way for the music to fail. A pulse driven by time while the status is playing is enough.
- **The scene keeps resting.** The canvas only draws when something changes, and the clock changes once a second, so wake it only for that and for the pulse while playing. With `prefers-reduced-motion`, no pulse and no blinking.
- **The whole stereo is a target.** Hover highlights it, as focus on Music does, and a click opens Music. Nobody needs to hit a small button.
- **Keep the DOM panel.** It is what keyboards, screen readers and the view without WebGL use. Restyle it only if it fights the 3D display.
- Keep the block-out style of the rest of the room: simple shapes, no textures from outside, no logos.

Done when `bun run check` passes, and in a browser the `music` and `music-open` shots show each of the four statuses, the clock ticks while playing and freezes on pause, a change of station updates the display at once, and the frame rate does not drop while the music plays.
