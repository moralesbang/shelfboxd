# Build a faithful PS5 game case

Work in this repository with GPT-6.3 Astra. Research the real PS5 game case, record every characteristic in a document, generate a 3D model of it, and put the model in the app in place of the current shell.

Fidelity is the priority. The result must look like the case that we have now, refined with the details of the real one. It is not a redesign.

## Read first

- `AGENTS.md`: the rules of the repository. They apply to everything here.
- `docs/architecture.md`, the sections "The 3D code", "The 3D case" and "3D models".
- `docs/plan.md`, the section "The case".
- `src/components/3d/case/`: `GameCase.tsx` (shell, paper, sleeve and materials), `GameCaseScene.tsx` (camera and lights), `caseWrap.ts` (the curve of the paper and the sleeve) and `casePaper.ts` (the printed art).
- `docs/GameCase-opening.tsx.local`: an old test with a disc and a hub. Use it as a hint for the interior, not as a source of measurements.
- `public/covers/ember-hollow/` and `public/covers/local/gta-v-ps5/`: the front, spine and back that the case shows.
- `docs/cases-prompts/captures.local/ps5/before/`: screenshots of the current case. Open all of them. They are the visual baseline. The rest of this prompt calls that folder `ps5/before/`.

## What is wrong today

1. **The spine looks split.** The shell is three separate `RoundedBox` meshes: a 3 mm spine, a lid and a tray. Each has its own rounded edges, so there is a visible seam where the spine meets the other two, and a groove between the lid and the tray. See `ps5/before/spine-from-above.png`.
2. **The case is empty.** Through the blue plastic at the opening, top and bottom edges there is nothing. See `ps5/before/opening-edge.png` and `ps5/before/opening-edge-from-above.png`.
3. **The rounding is a guess.** Every edge uses the same radius of 1 mm, with no source.

## What must stay

- The size of 135 x 170 x 14 mm, where 1 scene unit is 100 mm. If reliable sources differ by more than 0.5 mm, record it and ask the owner before changing it.
- The axes: centered at the origin, +y up, the spine at -x and the front facing +z.
- The translucent blue, the printed art, the reflections of the sleeve, the lights, the camera, the shadow and the motion.
- The paper and the sleeve stay in code, because each game changes the art. The model replaces only the shell and adds the interior.
- The case does not open. Add no hinge animation and no click.

## Step 1: research

Look for product photos from several angles, close-ups of edges and corners, photos of open cases, teardowns, and dimensions from makers of replacement cases or protectors. Prefer photos of real cases over renders and other people's 3D models. Look for a PS5 case specifically: a PS4 or Blu-ray case is only supporting evidence, and you must say so when you use one.

Answer at least:

- **Rounding, one by one.** The radius of:
  - the two long vertical edges of the spine
  - the vertical edges at the opening
  - the top and bottom edges, along the front and the back
  - the four corners of the outline seen from the front, at the spine and at the opening separately
  - the inner edges that show through the plastic

  For each one, say whether it is a round, a chamfer or a sharp edge.
- **Body.** Wall thickness, how the spine joins the covers, thumb notches, ridges, clips, and where the lid meets the tray.
- **Interior.** The disc tray, the hub, the position of the disc, the clips for leaflets, and which of these a person can see with the case closed.
- **Disc.** Diameter, center hole, thickness, and how its edge looks through blue plastic.
- **Material.** The color, how translucent it is, how glossy, and which parts have a texture.
- **Paper and sleeve.** How far they are from each edge, and how they follow the curve of the spine.

To measure from a photo, use a known length in the same plane, such as the 170 mm of height, correct the perspective, and give an error margin. Compare at least two independent photos for each radius when they exist. Never present an estimate as a measurement. If you find no evidence, write "unknown", and explain the value that you chose.

## Step 2: write the document

Create `docs/ps5-case.md`, in English, before you model. It is the source of truth for the model. Give each characteristic a row with:

| Column | Content |
|---|---|
| ID | A stable name, such as `edge-spine-vertical-radius` |
| Real case | The value in mm, or a short description |
| Evidence | Link, date checked, and whether it is measured, published, estimated or unknown |
| Margin | The error margin |
| Today | What the app does now |
| Model | The value that we use, and the reason if it differs from the real one |
| Where | The node of the model or the constant in the code |
| Checked | How it was verified in the final result |

Group the rows by outline, edges and corners, body, interior, disc, plastic, paper and sleeve. End with the open questions. Link to the photos, but do not add them to the repository, because they belong to other people.

## Step 3: generate the model

**Tool.** Blender, controlled by a Python script that rebuilds the model from the values of the document. Blender was not installed on this computer when this prompt was written. If it is still missing, finish steps 1 and 2, then stop and ask the owner to install it. Do not install it yourself or change to another tool without asking.

**Files.** The script goes in `models/ps5-case/build.py`, with a named value for each measurement and no comments. It exports `public/models/ps5-case.glb`. Running it again must give the same geometry.

**Shell.** One continuous, connected and closed mesh:

- The spine flows into the front and the back with no seam, gap, overlap or crossing faces. Joining the three current boxes in one group does not count.
- The line where the lid meets the tray may exist only as a shallow detail on the top, bottom and opening edges, if the research confirms it. It must never cross the spine or cut the mesh in two.
- It is hollow, with real wall thickness, so that the interior shows through it.
- Each edge has its own radius from the document. Use enough segments for a smooth silhouette at the closest camera distance, and correct normals so that flat faces have no shading marks.

**Interior.** Separate nodes, inside the closed shell: a disc with its center hole and beveled edge, the hub, and the parts of the tray that can be seen. The disc is parallel to the front. It needs to be convincing from the edges, because the paper hides it from the front and the back. Nothing may touch or cross the shell unless the real part does.

**Nodes and materials.** Name the nodes `Shell`, `Disc`, `Hub` and `Tray`, and give each its own material. Apply all transforms. The file has no lights, cameras, textures, logos or brand marks.

**Weight.** Aim for fewer than 40,000 triangles and less than 1 MB, because a shelf will show many cases. Do not use Draco or Meshopt compression, which would make the page download a decoder.

Before you continue, render the model from the angles in `ps5/before/`, plus a close-up of each type of corner. Compare them with the real photos, correct the differences and repeat. List every part that you left out or simplified: do not omit one silently.

## Step 4: put it in the app

- Load the GLB in `src/components/3d/case` and replace the three `Plastic` boxes. Keep `paintPaper`, the paper, the sleeve and the `onLoad` signal.
- **Make the paper and the sleeve follow the new shell.** `createWrapGeometry` uses `spineCornerRadius`, which must equal the outer radius of the model's spine. Paper sits 0.1 mm from the shell and the sleeve 0.4 mm, with no crossing or flicker.
- **Adjust the plastic again.** It has 0.4 opacity for each surface that you look through. A shell with real thickness has an inner and an outer surface, so the same value would look darker. Match the blue of `ps5/before/`, and keep the disc visible but subtle.
- **Keep the drawing order** of `RENDER_ORDER`: shadow, plastic, sleeve. The interior is opaque and is drawn before the plastic. Do not use `transmission`: `docs/architecture.md` explains why.
- The flat cover without WebGL must keep working.

## Step 5: verify

1. Add a unit test that reads the GLB and checks the outer size, the names of the nodes, and that `Shell` is a single connected mesh. Two vertices at the same position count as connected, because the export splits them at hard edges.
2. Run `bun run check`.
3. Use the app on port 3000. If nothing runs there, start it with `bun run dev` and stop it when you finish. Then run `bun docs/cases-prompts/captures.local/capture.mjs ps5/after`, which takes the same views as `ps5/before/`.
4. Open each pair of images. Confirm that:
   - the spine is one piece from every angle
   - the disc and the hub can be seen through the edges
   - the rounding matches the document and the photos
   - the paper and the sleeve follow the spine
   - the color, the art and the reflections still look like `ps5/before/`
5. Open a game from the search as well, because its art is drawn by code and not scanned.
6. Fill in the "Checked" column. Do not mark anything that you did not look at.

Do not run `bun run test:e2e`: GitHub does.

## Finish

- Work in a new branch, `feat/ps5-case-model`. `docs/plan.md` may have uncommitted changes from the owner: keep them.
- Update `docs/architecture.md` and the item "A better shell" in `docs/plan.md` to match the result.
- Do not commit, push or open a pull request. The owner reviews first.
- Answer in Spanish with: what changed, the before and after images, the radius of each edge with its evidence, what is still estimated or unknown, and what you simplified.
