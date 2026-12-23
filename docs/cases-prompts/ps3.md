# Build a faithful PS3 game case

Work in this repository with GPT-6.3 Astra. Do for the PS3 what you did for the PS5 and the PS4: research the real game case, record every characteristic in a document, generate a 3D model of it, and show it in the app for PS3 games.

Fidelity is the priority. The three cases must look right next to each other on a shelf, with every real difference between them in place.

**Before you start.** The PS4 case must be finished and in `main`. PS4 and PS5 share one model, `public/models/blue-case.glb`. Check that `src/components/3d/case/caseModels.ts` is in `main`. If it is not, stop and tell the owner: another task may be editing the same files.

## Read first

- `AGENTS.md`: the rules of the repository. They apply to everything here.
- `docs/ps5-case.md` and `docs/ps4-case.md`: the documents of the other cases. Use the same format.
- `models/`: the Blender script of the blue case, and the geometry module that it uses.
- `docs/architecture.md`, the sections "The 3D code", "The 3D case" and "3D models". The last one has the command that runs Blender.
- `docs/product.md` and `docs/plan.md`, the sections about the case.
- `src/components/3d/case/`: `caseModels.ts` (what changes between consoles, and which case a game gets), `GameCase.tsx` (model, paper, sleeve and materials), `GameCaseScene.tsx` (camera and lights), `caseWrap.ts` (the curve of the paper and the sleeve), `casePaper.ts` (the printed art) and their tests.

These names come from the work on the PS4. If something moved, follow the code.

Then take the images of the current state, before you change anything. *The Last of Us* is only on PS3 here, and *Bloodborne* only on PS4. Use the app on port 3000. If nothing runs there, start it with `bun run dev` and stop it when you finish.

```sh
bun docs/cases-prompts/captures.local/capture.mjs ps3/before the-last-of-us
bun docs/cases-prompts/captures.local/capture.mjs ps3/ps4-reference bloodborne
bun docs/cases-prompts/captures.local/capture.mjs ps3/ps5-reference
```

The images go in `docs/cases-prompts/captures.local/`, which Git ignores. Open all of them.

## What is wrong today

A game that is only on PS3 gets the blue PS5 case, with "PS5" on the front and the spine.

## What must stay

- The PS4 and PS5 cases, in every view: their model, colors, measurements and printed strips.
- The lights, the camera, the shadow, the reflections of the sleeve and the motion. All the cases share them. If the PS3 plastic looks wrong, adjust its material and not the lights.
- The axes and the scale: 1 scene unit is 100 mm, centered at the origin, +y up, the spine at -x and the front facing +z.
- The paper and the sleeve stay in code, because each game changes the art.
- The case does not open. Add no hinge animation and no click.

## Step 1: research

Do not start from the shape of the PS4 or PS5 case. The PS3 case is a different product, from 2006 onwards. Find out, characteristic by characteristic, what it shares with them.

Look for product photos from several angles, close-ups of edges and corners, photos of open cases, teardowns, and dimensions from makers of replacement cases or protectors. Prefer photos of real cases over renders and other people's 3D models. Photos that show PS3, PS4 and PS5 cases side by side are the best evidence of the differences in size and shape. When you use a Blu-ray or PS4 case as supporting evidence, say so.

The packaging changed during the life of the console, and may differ between regions. Record the variants of the plastic and of the printed design, with their years. Choose the most common standard retail one, and say why. The design must be a real one: do not mix the plastic of one variant with the print of another. Leave out budget reissues, steelbooks, special editions and cases for two discs.

Answer at least:

- **Size.** Width, height and depth.
- **Rounding, one by one.** The two long vertical edges of the spine, the vertical edges at the opening, the top and bottom edges, the four corners of the outline seen from the front, and the inner edges that show through the plastic. For each one, say whether it is a round, a chamfer or a sharp edge.
- **Body.** Wall thickness, how the spine joins the covers, thumb notches, ridges, clips, where the lid meets the tray, and any relief or embossing on the plastic.
- **Interior.** The disc tray, the hub, the position of the disc, the clips for the manual, and which of these a person can see with the case closed.
- **Disc.** Diameter, center hole, thickness, and how its edge looks through the plastic.
- **Plastic.** Whether it is colorless or tinted, how transparent it is, how glossy it is, and how it looks where several layers overlap.
- **Paper and sleeve.** How far they are from each edge, and whether the inner side of the paper shows through the plastic.
- **Printed design.** Where the platform name goes on the front and the spine, the size, colors and lines of any strip, and the position and direction of the text. Do not assume a strip across the top.

To measure from a photo, use a known length in the same plane, correct the perspective, and give an error margin. Compare at least two independent photos for each radius when they exist. Never present an estimate as a measurement. If you find no evidence, write "unknown", and explain the value that you chose.

## Step 2: write the document

Create `docs/ps3-case.md`, in English, before you model. It is the source of truth for the model. Use the groups and the columns of `docs/ps4-case.md`, with the PS4 case as the column to compare with.

After the evidence, add a short list of the differences from the PS4 and PS5 cases that a person can notice. End with the open questions. Link to the photos, but do not add them to the repository, because they belong to other people.

## Step 3: generate the model

**Does it need its own model?** Decide from the evidence. If only the color, the transparency or the print differ, reuse the existing model and change the values in `caseModels.ts`. Make a new model only for a difference in shape that the document supports and that a person can see. Write the decision and its reason in the document. If you reuse a model, go to step 4.

**Files.** The script goes in `models/ps3-case/build.py` and exports `public/models/ps3-case.glb`. Use the shared geometry in `models/` instead of copying it. If you change the shared code, rebuild the blue case and confirm that its GLB is still identical, byte for byte. Give each measurement a named value and write no comments. Running a script again must give the same file.

**Shell.** One continuous, connected and closed mesh, hollow and with real wall thickness. The spine flows into the front and the back with no seam. The line where the lid meets the tray may be only a shallow detail on the top, bottom and opening edges, and never crosses the spine.

**Interior.** Separate nodes, inside the closed shell: the disc with its center hole and beveled edge, the hub, and the parts of the tray that can be seen. If the plastic is clearer than in the other cases, the interior shows more, so its shapes need more care. No part may look like a solid block floating behind the plastic.

**Nodes.** Name them `Shell`, `Disc`, `Hub` and `Tray`, each with its own material. Apply all transforms. The file has no lights, cameras, textures, logos or brand marks.

**Weight.** Aim for fewer than 40,000 triangles and less than 1 MB, with no Draco or Meshopt compression.

Before you continue, render the model from the angles of the captures, plus a close-up of each type of corner. Compare them with the real photos, correct the differences and repeat. List every part that you left out or simplified: do not omit one silently.

## Step 4: put it in the app

- Add the PS3 to `caseModels.ts`. The rule does not change: a game gets the case of its newest console that has one. A game on PS3 and PS4 gets the PS4 case, and one that is only on PS3 gets the PS3 case. Games that are only on PS2 or PS1 stay as they are.
- The rest of the code must not ask which console it is drawing. If the printed design of the PS3 does not fit the current type of the strip, extend the type so that it describes all the designs, and keep the PS4 and PS5 art the same, pixel by pixel.
- `GameCase.tsx` or the GLB may set the colors of the disc, the hub and the tray for blue plastic. Make sure that nothing blue remains inside the PS3 case unless the real one has it.
- Clear plastic has little color of its own, so check that the edges of the case can still be seen against the background of the app. Solve it with the material.
- `createWrapGeometry` must use the size and the spine radius of this case, with no crossing or flicker between the case, the paper and the sleeve.
- Write the name of the platform as plain text, with a common font. Use no logos and do not imitate the lettering of the brand.
- Load only the model that the page needs.
- When a person goes from a PS5 or PS4 game to a PS3 game, the new case appears with its entrance animation, and nothing from the previous one remains.
- The flat cover without WebGL must keep working.

## Step 5: verify

1. Extend the tests: the checks of the model, if there is a new one, the choice of the case, and the printed design.
2. Run `bun run check`.
3. Take the same images again, with `ps3/after the-last-of-us`, `ps3/ps4-after bloodborne` and `ps3/ps5-after`.
4. Open each pair of images. Confirm that:
   - the PS3 case matches the document and the real photos
   - the spine is one piece from every angle, and the disc and the hub can be seen through the edges
   - the front and the spine say the right platform
   - the PS4 and PS5 cases look the same as in their references
5. In the browser, open a game that is on PS3 and PS4, and one that is only on PS2 or PS1. Check that each one gets the case of the rule. Then go between games of the three consoles with the search.
6. Fill in the "Checked" column. Do not mark anything that you did not look at.

Do not run `bun run test:e2e`: GitHub does.

## Finish

- Work in a new branch, `feat/ps3-case-model`, from an updated `main`. This prompt may be uncommitted: keep it.
- Update `docs/architecture.md`, `docs/product.md` and `docs/plan.md` where something stops being true. In the plan, mark only the PS3 as done.
- Do not commit, push or open a pull request. The owner reviews first.
- Answer in Spanish with: what changed, the images of the three cases side by side, whether the PS3 has its own model and why, the differences that you found with their evidence, what is still estimated or unknown, and what you simplified.
