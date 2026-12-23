# Build a faithful PS4 game case

Work in this repository with GPT-6.3 Astra. Do for the PS4 what you did for the PS5: research the real game case, record every characteristic in a document, generate a 3D model of it, and show it in the app for PS4 games.

Fidelity is the priority. The PS5 case is the standard of quality, and the owner is very happy with it. The PS4 case must look like it belongs next to it on a shelf, with every real difference between the two in place.

## Read first

- `AGENTS.md`: the rules of the repository. They apply to everything here.
- `docs/ps5-case.md`: the document of the PS5 case. Use the same format.
- `models/ps5-case/build.py`: the Blender script of the PS5 case.
- `docs/architecture.md`, the sections "The 3D code", "The 3D case" and "3D models". The last one has the command that runs Blender.
- `docs/plan.md`, the section "The case".
- `src/components/3d/case/`: `GameCase.tsx` (model, paper, sleeve and materials), `GameCaseScene.tsx` (camera and lights), `caseWrap.ts` (the curve of the paper and the sleeve), `casePaper.ts` (the printed art) and `caseModel.test.ts`.
- `src/games/game.ts`: `supportedConsoles` lists the consoles of each game.

Open every image in these folders, inside `docs/cases-prompts/captures.local/`:

- `ps4/before/`: *Bloodborne*, a PS4 game, in the PS5 case that it gets today.
- `ps4/ps5-reference/`: the PS5 case now. It must look the same when you finish.

## What is wrong today

Every game gets the PS5 case, with "PS5" on the front and the spine. *Bloodborne* never came out on PS5, so the app shows a case that does not exist.

## What must stay

- The PS5 case, in every view. Do not change its model, its colors or its measurements.
- The lights, the camera, the shadow, the reflections of the sleeve and the motion. Both cases share them. If the PS4 plastic looks wrong, adjust its material and not the lights.
- The axes and the scale: 1 scene unit is 100 mm, centered at the origin, +y up, the spine at -x and the front facing +z.
- The paper and the sleeve stay in code, because each game changes the art.
- The case does not open. Add no hinge animation and no click.

## Step 1: research

Do not assume that the PS4 case is the PS5 case in another color, or that it is different. Find out, characteristic by characteristic.

Look for product photos from several angles, close-ups of edges and corners, photos of open cases, teardowns, and dimensions from makers of replacement cases or protectors. Prefer photos of real cases over renders and other people's 3D models. Photos that show a PS4 and a PS5 case side by side are the best evidence of the differences. A PS5 or Blu-ray case is only supporting evidence, and you must say so when you use one.

The case may have changed over the years or between regions. If it did, record the variants, choose the most common standard retail one, and say why. Leave out steelbooks, special editions and cases for two discs.

Answer at least:

- **Size.** Width, height and depth.
- **Rounding, one by one.** The two long vertical edges of the spine, the vertical edges at the opening, the top and bottom edges, the four corners of the outline seen from the front, and the inner edges that show through the plastic. For each one, say whether it is a round, a chamfer or a sharp edge.
- **Body.** Wall thickness, how the spine joins the covers, thumb notches, ridges, clips, and where the lid meets the tray.
- **Interior.** The disc tray, the hub, the position of the disc, the clips for leaflets, and which of these a person can see with the case closed.
- **Disc.** Diameter, center hole, thickness, and how its edge looks through the plastic.
- **Plastic.** The color, how translucent it is and how glossy, compared with the PS5 case under the same light.
- **Paper and sleeve.** How far they are from each edge.
- **Printed strip.** On the front and the spine: its height, its colors, its lines, and the position and direction of the text.

To measure from a photo, use a known length in the same plane, correct the perspective, and give an error margin. Compare at least two independent photos for each radius when they exist. Never present an estimate as a measurement. If you find no evidence, write "unknown", and explain the value that you chose.

## Step 2: write the document

Create `docs/ps4-case.md`, in English, before you model. It is the source of truth for the model. Use the groups and the columns of `docs/ps5-case.md`, but replace the column "Today" with "PS5", which holds the value of the PS5 case. Add a group for the printed strip.

After the evidence, add a short list of the differences from the PS5 case that a person can notice. End with the open questions. Link to the photos, but do not add them to the repository, because they belong to other people.

## Step 3: generate the model

**Tool.** Blender is in `/Applications/Blender.app`. Use the command in `docs/architecture.md`, with the new script.

**Files.** The script goes in `models/ps4-case/build.py` and exports `public/models/ps4-case.glb`. Give each measurement a named value and write no comments. If both cases share geometry, move the shared code to one module that both scripts use, instead of copying it. In that case, rebuild the PS5 model and confirm that its GLB is still identical, byte for byte. Running a script again must give the same file.

**Shell.** One continuous, connected and closed mesh, hollow and with real wall thickness. The spine flows into the front and the back with no seam. The line where the lid meets the tray may be only a shallow detail on the top, bottom and opening edges, and never crosses the spine.

**Interior.** Separate nodes, inside the closed shell: the disc with its center hole and beveled edge, the hub, and the parts of the tray that can be seen.

**Improve two details of the PS5 model.** Do not repeat them here, and do not change them in the PS5 case:

- The clips and the latches look like solid blocks through the opening, because they are simplified and opaque. See `ps4/ps5-reference/opening-edge-from-above.png`. Give them their real shape, or make them more subtle.
- The slot at each end of the spine shows as a pale bar. See `ps4/ps5-reference/spine-from-above.png`. The shell must have no visible slot that the real case does not have.

**Nodes.** Name them `Shell`, `Disc`, `Hub` and `Tray`, each with its own material. Apply all transforms. The file has no lights, cameras, textures, logos or brand marks.

**Weight.** Aim for fewer than 40,000 triangles and less than 1 MB, with no Draco or Meshopt compression.

Before you continue, render the model from the angles in `ps4/before/`, plus a close-up of each type of corner. Compare them with the real photos, correct the differences and repeat. List every part that you left out or simplified: do not omit one silently.

## Step 4: put it in the app

**Which case a game gets.** The newest console in `supportedConsoles` that has a model:

| Consoles of the game | Case |
|---|---|
| PS4 only | PS4 |
| PS4 and PS5 | PS5 |
| PS5 only | PS5 |
| Only PS3, PS2 or PS1, or none | PS5, as today, until those cases exist |

Put this rule in a pure function with unit tests, and record it in the section "The case" of `docs/product.md`. Do not add a control to change the console: that is a later step.

**One place for each console.** Gather what changes between the cases, such as the model file, the size, the radius of the spine, the plastic and the printed strip, in one typed value per console. The rest of the code must not ask which console it is drawing. PS3, PS2 and PS1 come later, so adding one should mean adding one value. Do not build anything else for them now.

**The rest:**

- `createWrapGeometry` must use the spine radius of the model that it wraps, with the paper at 0.1 mm and the sleeve at 0.4 mm, and no crossing or flicker. Create the geometry once per console, not on every render.
- `casePaper.ts` draws the strip of the right console on the front and the spine. Write "PS4" as plain text, as "PS5" is today: use no logos.
- `CASE_HEIGHT` also places the shadow on the floor. Keep it right if the heights differ.
- Load only the model that the page needs.
- The sample case, Ember Hollow, stays on PS5.
- When a person goes from a PS5 game to a PS4 game, the new case appears with its entrance animation, and nothing from the previous one remains.
- The flat cover without WebGL must keep working.

## Step 5: verify

1. Extend `caseModel.test.ts` so that the same checks run on both models, each with its own size.
2. Run `bun run check`.
3. Use the app on port 3000. If nothing runs there, start it with `bun run dev` and stop it when you finish. Take the same views as before:

   ```sh
   bun docs/cases-prompts/captures.local/capture.mjs ps4/after bloodborne
   bun docs/cases-prompts/captures.local/capture.mjs ps4/ps5-after
   ```

4. Open each pair of images. Confirm that:
   - the PS4 case matches the document and the real photos
   - its differences from the PS5 case are the ones in the document, and no others
   - the spine is one piece from every angle, and the disc and the hub can be seen through the edges
   - the strip says "PS4" on the front and the spine
   - `ps4/ps5-after/` looks the same as `ps4/ps5-reference/`
5. In the browser, open a game that is on PS4 and PS5, and one that is only on PS3 or older. Check that each one gets the case of the table. Then go from one game to another with the search.
6. Fill in the "Checked" column. Do not mark anything that you did not look at.

Do not run `bun run test:e2e`: GitHub does.

## Finish

- Work in a new branch, `feat/ps4-case-model`. Start it from `main` if the PS5 model is already there, and from `feat/ps5-case-model` if not. This prompt may be uncommitted: keep it.
- Update `docs/architecture.md` and `docs/plan.md` to match the result. In the plan, split the item of the PS4, PS3, PS2 and PS1 cases, so that only the PS4 is marked as done.
- Do not commit, push or open a pull request. The owner reviews first.
- Answer in Spanish with: what changed, the images of both cases side by side, the differences that you found with their evidence, what is still estimated or unknown, and what you simplified.
