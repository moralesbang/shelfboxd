# Closed PS4 single-disc case

Lengths in mm, checked 2026-12-23 UTC. PS4 and PS5 share the model described here. The PS5 column keeps the values of the [first PS5 model](ps5-case.md), which it replaced, and of the PS5 insert, which is still in use. Model dimensions are design choices. Unknown means no reliable number or profile was found.

## Evidence

- Sony calls blue the [usual retail packaging][H] and identifies the red Hits reissue. Choose the blue single-disc issue, excluding Hits, steelbooks, special editions and multi-disc trays. [F1] and [F3] show different US and bilingual print treatments. [B2] shows PEGI copies of God of War and Ragnarök together. No dated change of tooling could be established.
- [S] Sunshing 12-G04 and [G] Genesys agree on the envelope. Both describe replacements. [G] sells one for both generations. No dimensioned retail teardown found.
- [A2] and [A6] show occupied Bloodborne cases. Compare empty [C0] and [C5] for folds, ribs, leaflet tabs and different hub detail. [D0] exposes a fractured rim, [D3] an opening corner, [D1] a sealed spine end. Sealing film obscures small highlights. [B0] shows a row of spines. [R] is supporting Blu-ray evidence only, table 1.3.1.1.

[S]: https://www.hzsunshing.com/product_detail/81.html
[G]: https://genesysdtp.com/ps4bluray1d14mm.htm
[H]: https://blog.playstation.com/2018/06/19/introducing-playstation-hits-great-games-at-a-great-price/
[R]: https://educypedia.org/library/general_bluraydiscformat-15263.pdf#page=13
[F1]: https://collectorstore.com/cdn/shop/files/IMG_3739.jpg?v=1773168663&width=1946
[F3]: https://i.ebayimg.com/images/g/t10AAOSwdGZjOS9q/s-l1200.jpg
[B2]: https://img.tradera.net/images/405/652500405_e30c8b5a-0fd1-42ee-8874-6d92109336ca.jpg
[B0]: https://gaming-cdn.com/images/news/articles/20544/cover/des-boutiques-specialisees-dans-la-vente-de-jeux-physiques-critiquent-ouvertement-playstation-cover6a464256ed3a1.jpg
[D1]: https://i.ebayimg.com/images/g/Ue4AAOSwq4Nh8PIn/s-l1200.jpg
[D0]: https://static.loombard.pl/library/2026/1/14/11/rscjosLz3WCchOY89h6ylTJSzvKx4JTOntOwdB6c.webp/gra-mafia-definitive-edition-playstation-4-ps4-pudelkowa-stan-11323-2
[D3]: https://i.ebayimg.com/images/g/UucAAOSwFbJneC1q/s-l1200.jpg
[A2]: https://i.ebayimg.com/images/g/yf0AAOSw48Jnz63K/s-l1600.jpg
[A6]: https://pictr.com/images/2018/12/08/0u1bkY.md.jpg
[C0]: https://u-mercari-images.mercdn.net/photos/m33876583516_2.jpg?_=1737270014&quality=75&width=2560
[C5]: https://cdn02.plentymarkets.com/bhgfynjpsi8e/item/images/583682/full/583682-1722958820.jpeg

Resize each Uncharted 4 photo to 480 × 580. Project the straight front sides to their intersections clockwise from top left. Map [F1] (83,68), (385,69), (372,517), (90,511) and [F3] (18,10), (443,10), (453,562), (19,569) by perspective transform to 540 × 680 using the nominal face above. At 4 px/mm the upper tangent runs are roughly 10–12 px left and 12–16 right in both. Lower runs look comparable, with more uncertainty from the stand and reflections. Blue above print takes about 24 and 19 px, below about 12 and 16. The band including rule spans about 68 and 72 px. Allow ±6 px for projection, blur and paper sitting off the reference plane, ±8 at the bottom. These are estimates. No pair resolves calibrated tangents in depth. Do not scale an oblique spine from the front.

## Outline

| ID | Real case | Evidence | Margin | PS5 | Model | Where | Checked |
|---|---|---|---|---|---|---|---|
| size | 135 × 170 × 14 nominal | published [S] [G] | retail unknown | 135 × 170 × 14 | same | Shell | GLB bounds |
| axes | unknown | app convention | — | 100 mm/unit | centered, +y up, +z front, −x spine | Shell | GLB center and front |

## Edges and corners

| ID | Real case | Evidence | Margin | PS5 | Model | Where | Checked |
|---|---|---|---|---|---|---|---|
| edge-spine-vertical-radius | both appear round | [D1] [B0] | unknown | 1.5 | 1.5 round to carry paper | Shell | High spine and bare corners |
| edge-opening-vertical-radius | both profiles unknown | [D0] [D3] | unknown | 0.8 | 0.8 round for slim glints | Shell | Opening and bare corners |
| edge-top-radius | narrow, profile unknown | [D1] [F1] | unknown | 0.6 | 0.6 round to preserve flat rim | Shell | Top and high views |
| edge-bottom-radius | profile unknown | [D0] [D3] | unknown | 0.6 | 0.6 round by symmetry | Shell | Lower corner renders |
| outline-spine-top | round ≈2.5–3 | [F1] [F3] | ±1.5 | 2.5 | 2.5 round | Shell | Upper left render |
| outline-opening-top | round ≈3–4 | [F1] [F3] | ±1.5 | 3.5 | 3.5 round | Shell | Upper right render |
| outline-spine-bottom | round ≈3 | [F1] [F3] | ±2 | 2.5 | 2.5 round | Shell | Lower left render |
| outline-opening-bottom | round ≈4 | [F1] [F3] [D3] | ±2 | 3.5 | 3.5 round | Shell | Lower right render |
| edge-inner | sharp vs chamfer vs round unknown | [C0] [C5] | unknown | 0.5 / 0.25 | small rounds, 0.5 spine and 0.25 other lips to soften highlights | Shell | Bare corner renders, script for radii |

## Body

| ID | Real case | Evidence | Margin | PS5 | Model | Where | Checked |
|---|---|---|---|---|---|---|---|
| wall | thin broken rim | [D0] | unknown | 1 | 1 nominal for clearance | Shell | Script and shell topology test |
| spine-joint | web with two folds | [A2] [C5] | unknown | continuous | continuous, omit covered scores | Shell | Both spine views |
| spine-ends | short web, no pale bar resolved | [D1] [A2] | unknown | 2 × 8 slots | 0.06 square joins inside closure groove at x=45 | Shell | High spine and corner renders |
| closure | split along free edges | [D0] [D3] | unknown | 0.15 | shallow 0.15 × 0.7 groove at mid-depth fading before spine | Shell | Top and opening |
| thumb | long central indentation | [F1] [C5] | unknown | 0.6 over 70 | same smooth recess to clear film | Shell | Opening silhouette |
| latches | two small catches | [C5] [A6] | unknown | blocks | thin hooked catches, tray alpha 0.16 near y ±60 | Tray | High opening |
| ribs | straight guides inside lid | [C0] [C5] | unknown | 114 long | thin rails near y ±78 | Tray | Bare front |

## Interior

| ID | Real case | Evidence | Margin | PS5 | Model | Where | Checked |
|---|---|---|---|---|---|---|---|
| well | right circular ridge with diagonal access scallops | [C0] [C5] | unknown | axial dips | radii 61–63 clear disc, four diagonal dips | Tray | Bare front and script |
| hub | radial release, divided center | [C5] [A2] | unknown | eight sectors | three rigid sectors around bore to suggest [C5] | Hub | Bare front and opening |
| disc-position | near center on right | [A2] [A6] | unknown | (1.5,0,−2) | same, allowing support behind | Disc | Disc bounds |
| leaflet | two open tabs on left | [C5] [A2] | unknown | thick tabs | thin translucent loops at y ±58 | Tray | Bare front |
| closed-view | paper hides broad faces, visibility through rim unknown | [F3] [D1] | unknown | prominent blocks | subdued clips, glimpses of disc and hub | Tray, Hub | Opening and top |

## Disc

| ID | Real case | Evidence | Margin | PS5 | Model | Where | Checked |
|---|---|---|---|---|---|---|---|
| diameter | 120 | [R] | unknown | 120 | 120 | Disc | GLB vertices |
| bore | 15 through | [R] | unknown | 15 | 15 | Disc | GLB vertices |
| thickness | 1.2 | [R] | unknown | 1.2 | 1.2 | Disc | GLB depth |
| rim | bevel and closed tint unknown | [A6] [D1] | unknown | 0.1 | small 0.1 chamfer, silver under blue | Disc | GLB vertices and opening |

## Plastic

| ID | Real case | Evidence | Margin | PS5 | Model | Where | Checked |
|---|---|---|---|---|---|---|---|
| resin | blue, PP on replacements | [S] [G] [B2] | unknown | #0f5cff | same, similar blue on adjacent lower edges | Shell | Front comparison |
| clarity | translucent | [C0] [C5] | unknown | ≈0.225 per surface | same for 0.4 across wall | Shell | Opening and top |
| finish | glossy highlights | [B2] [D1] | unknown | 0.3 | same roughness and clearcoat | Shell | High spine |

Glare on Ragnarök in [B2] changes apparent brightness. There is no controlled evidence of a systematic difference in tint, transmission or gloss. The replacement photos support transparency only qualitatively.

## Paper and sleeve

| ID | Real case | Evidence | Margin | PS5 | Model | Where | Checked |
|---|---|---|---|---|---|---|---|
| paper-trim | top ≈5–6, bottom ≈3–4, right ≈4–5 | [F1] [F3] | ±1.5, bottom ±2 | 4 / 4 / 2 | 5 / 3 / 4 on both faces, keep 162 height | paper | Front and back |
| paper-fold | continuous left | [D1] | unknown | 0.1 | 0.1 gap, 1.6 radius | wrap | Spine and wrap formula |
| sleeve-trim | clear pocket, margins unknown | [S] [F3] | unknown | 1 / 1 / 1.2 | same to cover paper | sleeve | High opening and front |
| sleeve-fold | tight around left | [D1] | unknown | 0.4 | 0.4 gap, 1.9 radius | wrap | High spine and wrap formula |

## Printed strip

| ID | Real case | Evidence | Margin | PS5 | Model | Where | Checked |
|---|---|---|---|---|---|---|---|
| front | dark to bright blue, white mark at upper left, pale bottom rule, ≈17–18 total | [F1] [F3] [B2] | ±1.5 | 15.39 white + 0.81 blue, black text | 17 blue gradient + 0.7 white, horizontal white PS4 | casePaper | Bloodborne front |
| spine | blue block with white rule, platform and title read downwards | [B0] [D1] | unknown | horizontal PS5 on white, title down | 36 solid dark blue + 0.7 white, clockwise white PS4 centered to fill upper fifth | casePaper | Bloodborne spine |

## Visible differences from PS5

- Blue headers, white lettering and rule, longer vertical platform panel on spine. Slightly more blue plastic above and beside the insert.
- The shell, interior and plastic are the same. No source shows a change of mould between generations: the published sizes match, [G] sells one case for both, and the estimated corners agree within their margins. The two models differed only in modelling choices, so the later one now serves both. This is a lack of evidence for a difference, not a measurement of retail cases.

## Reproduction and limits

Use the [Blender instructions](architecture.md#3d-models). The uncompressed file has 19,870 triangles and 409,728 bytes. Two exports matched byte for byte. The first bare render showed a tiny line close to each spine corner. Moving the skin connections to the closure removed it in the second set of seven views and four corner close-ups.

Before the models were unified, browser review covered seven before/after pairs for Bloodborne and seven PS5 reference pairs. The spine stayed continuous and the opening showed the disc and hub most clearly. Four PS5 pairs matched exactly. Front, high spine and back showed small pixel differences with no visible change in the model. Search navigation from Elden Ring to Bloodborne to Metal Gear Solid 4 showed PS5, PS4 and PS5 respectively. Bloodborne also loaded as a flat cover without WebGL.

Omit hinge motion, snap action, fine ribs and gussets, mould marks, grain, booklet, sleeve welds, outer shrink film, disc label and diffraction. Approximate the hub springs, catches and leaflet tabs with fixed geometry. Use plain text without brand symbols, exclusivity claims or regional labels. The game title and back are generated.

## Open questions

Can calipers confirm the retail envelope, wall thickness and radii? How do the hub, clips and sleeve welds vary by plant and region? Can bare cases under controlled lighting resolve the optical properties and edge visibility?
