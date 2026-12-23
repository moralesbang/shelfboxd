# Closed PS5 single-disc case

All lengths are in mm. Sources checked **2026-12-23 UTC** throughout. Today means the three-box prototype. Model values are design targets. Unknown margins mean there is no defensible tolerance. A photo supports appearance only unless the method below says otherwise.

## Evidence

- [S] Sunshing 12-G15 and [G] ExtremeGripPro describe compatible cases. [K] Katana lists a sealed game at 135 × 171 × 14 before extra protector clearance. Keep 170 pending owner approval of any change. None is a Sony tooling drawing.
- [D] Demon's Souls and [V] Village are independent front photographs. [F] FIFA shows the spine end, [T] and [E] show sealed edges and [W] shows a broken upper corner. Shrink film hides the exact profile. No dimensioned teardown found.
- [H] Horizon and [L] The Last of Us show occupied retail cases. [A] and [B] show empty interiors. Compare [C] and [P] for a different replacement mould and leaflet detail. [R] is the Blu-ray Disc Association general white paper, table 1.3.1.1, supporting disc dimensions only.

[S]: https://www.hzsunshing.com/product_detail/88.html
[G]: https://extremegrippro.com/product/game-case-replacement-for-sony-playstation-5-ps5-empty-box-cover-blue-cartridge/
[K]: https://katanacollectibles.com/k43138/
[D]: https://img.ricardostatic.ch/images/e440c884-0d4c-4f00-b355-5acdf38a76c0/t_1000x750/demons-souls-ps5
[V]: https://media.karousell.com/media/photos/products/2026/1/24/resident_evil_8__ps5_used_1769227147_e45419ef_progressive.jpg
[F]: https://image-cdn.ubuy.com/fifa-23-ps5-new/400_400_100/63632e875f2b6c29d554e370.jpg
[T]: https://i.ebayimg.com/images/g/XNgAAeSwUpVpnAgt/s-l400.jpg
[E]: https://i.ebayimg.com/images/g/xkwAAeSw9w5pyL6F/s-l1600.jpg
[W]: https://bedygames.ca/cdn/shop/products/watch-dogs-legion-for-ps5-445722_1200x1200.jpg?v=1624862108
[H]: https://img.ricardostatic.ch/images/5920bdfc-94a6-4e87-88a1-99c36f8c3399/t_1800x1350/ps5-spiel-horizon-forbidden-west
[L]: https://media.karousell.com/media/photos/products/2025/12/24/the_last_of_us_part_i__ps5_1766554222_1d9f44bc_progressive.jpg
[A]: https://i.ebayimg.com/images/g/mDAAAOSwSA9mSQaZ/s-l1600.jpg
[B]: https://i.ebayimg.com/images/g/6QUAAOSweL9kHwnZ/s-l1200.jpg
[C]: https://extremegrippro.com/wp-content/uploads/2024/07/5-3-510x510.webp
[P]: https://extremegrippro.com/wp-content/uploads/2024/07/7-3-510x510.webp
[R]: https://educypedia.org/library/general_bluraydiscformat-15263.pdf#page=13

For the front outline only, scale each photo to 360 × 480 and map the projected intersections of the straight sides clockwise from upper left to a 270 × 340 rectangle by perspective transform. [D] uses (51,62), (309,66), (326,404), (39,408). [V] uses (52,87), (308,87), (306,413), (49,412), extrapolating the obscured lower right. Inspect the upper silhouette at 3×, hence 6 display pixels/mm. Estimated tangent setbacks are about 15 and 21 display pixels on [D], 15 and 24 on [V]. Allow roughly 1.5 mm for blur, tangency and plane alignment. Bottom symmetry is assumed. The same crops suggest 4 and 3 mm of blue above the paper. No side photo resolves two calibrated tangents. Do not transfer front-plane scale to depth.

## Outline

| ID | Real case | Evidence | Margin | Today | Model | Where | Checked |
|---|---|---|---|---|---|---|---|
| size | 135 × 170 × 14 approx | published [S] [G] [K] | 1 height spread | same | keep app envelope | Shell | GLB bounds test |
| axes | unknown | app convention | — | 100 mm/unit | centered, +y up, front +z, spine −x | Shell | GLB center and front capture |

## Edges and corners

| ID | Real case | Evidence | Margin | Today | Model | Where | Checked |
|---|---|---|---|---|---|---|---|
| edge-spine-vertical-radius | both appear round, radius unknown | estimated [F] [W] | unknown | 1 | 1.5 round for a continuous wrap | Shell, spineCornerRadius | Spine and high spine views |
| edge-opening-vertical-radius | both unknown | unknown [E] [T] | unknown | 1 | 0.8 round for narrow highlight | Shell | Opening close-up |
| edge-top-radius | front and back unknown | unknown [T] [W] | unknown | 1 | 0.6 round to keep flat rim | Shell | High spine and opening views |
| edge-bottom-radius | front and back unknown | unknown [A] [H] | unknown | 1 | 0.6 round by symmetry | Shell | Lower corner renders |
| outline-spine-top | round ≈2.5 | estimated [D] [V] | ±1.5 | 1 | 2.5 round | Shell | Upper left render |
| outline-opening-top | round ≈3.5–4 | estimated [D] [V] | ±1.5 | 1 | 3.5 round | Shell | Upper right render |
| outline-spine-bottom | round, radius unknown | estimated [D] [A] | unknown | 1 | 2.5 round by symmetry | Shell | Lower spine render |
| outline-opening-bottom | round, radius unknown | estimated [D] [B] | unknown | 1 | 3.5 round by symmetry | Shell | Lower opening render |
| edge-inner | profile unknown | unknown [A] [B] | unknown | none | round 0.5 spine, 0.25 other lips for small highlights, inset outline by wall | Shell | Inner opening vertices, other profiles by script |

## Body

| ID | Real case | Evidence | Margin | Today | Model | Where | Checked |
|---|---|---|---|---|---|---|---|
| wall | thin moulding, gauge unknown | unknown [W] | unknown | solid | 1 uniform nominal for stiffness and clearance | Shell | Shell edge incidence and bounds |
| spine-joint | two flexible folds beside narrow web | estimated [A] [H] | unknown | 3 wide separate box | continuous closed curve, omit flex lines under print | Shell | Connectivity test and spine views |
| spine-ends | web stops short of rims | estimated [H] [A] | unknown | solid | small relief slots near fold at both ends to join skins | Shell | Corner renders |
| closure | line between halves, depth unknown | estimated [E] [F] [T] | unknown | two rounded lips | 0.15 shallow recess at z=0 fading before spine | Shell | Top and opening, faint |
| thumb | central recess on opening | estimated [A] [B] [P] | unknown | none | smooth 0.6 inset over 70 height, preserve wrap clearance | Shell | Opening and script profile |
| latches | paired catches near ends | estimated [A] [B] | unknown | none | short blocks at y ±60, omit snap mechanism | Tray | Opening crop |
| ribs | reinforced rims and straight leaflet guides | estimated [A] [H] | unknown | none | two slim rails behind lid, omit small gussets | Tray | Bare front render |

## Interior

| ID | Real case | Evidence | Margin | Today | Model | Where | Checked |
|---|---|---|---|---|---|---|---|
| well | right circular ridge with access dips, four arcs on alternate mould | estimated [A] [B] [C] | unknown | empty | near-continuous ring radii 61–63 with lowered grips | Tray | Bare front and opening |
| hub | radial slits and raised central release | estimated [A] [B] [H] | unknown | none | segmented 7.3 radius core with support below hole, omit moving tabs | Hub | Opening crop |
| disc-position | near center of right panel | estimated [H] [L] | unknown | none | (1.5,0,−2), parallel to cover, leave room for hub | Disc | GLB bounds and front render |
| leaflet | two clips inside left panel | published [G], estimated [H] [P] | unknown | none | two simplified tabs on lid, no booklet | Tray | Bare front render |
| closed-view | paper blocks broad faces, depth visibility unknown | unknown [D] [E] | unknown | empty | rim and hub glimpsed near grazing angles, clips mostly hidden | Tray, Hub | Opening crop and top view |

## Disc

| ID | Real case | Evidence | Margin | Today | Model | Where | Checked |
|---|---|---|---|---|---|---|---|
| diameter | 120 | published [R] | unknown | none | 120 | Disc | GLB vertices |
| bore | 15 diameter | published [R] | unknown | none | 15 through hole | Disc | GLB vertices |
| thickness | 1.2 | published [R] | unknown | none | 1.2 | Disc | GLB depth |
| rim | closed colour and bevel unknown | unknown [H] [E] | unknown | none | 0.1 chamfer, muted silver under blue, omit label and diffraction | Disc | GLB radial steps and opening |

## Plastic

| ID | Real case | Evidence | Margin | Today | Model | Where | Checked |
|---|---|---|---|---|---|---|---|
| resin | blue PP on replacement, original resin unknown | published [S], estimated [A] | unknown | #0f5cff | retain tint | PLASTIC_COLOR | Front and back comparison |
| clarity | translucent, transmission unknown | estimated [A] [C] | unknown | 0.4 per face | start at 0.225 per surface to give 0.4 across two | PLASTIC_OPACITY_PER_SURFACE | Opening and top comparison |
| finish | bright rim highlights, grain unknown | estimated [A] [W] | unknown | roughness 0.3 | keep clearcoat, omit unconfirmed texture and mould marks | Shell | Spine reflections |

## Paper and sleeve

| ID | Real case | Evidence | Margin | Today | Model | Where | Checked |
|---|---|---|---|---|---|---|---|
| paper-trim | top ≈3–4, other margins unknown | estimated [D] [V] | ±1.5 top | 162 high | keep 4 above and below, 2 at opening both faces | PAPER | Front, back and Astro Bot |
| paper-fold | continuous around spine, gap unknown | estimated [F] [H] | unknown | 0.1 offset | 0.1 offset, 1.6 radius for clearance | createWrapGeometry | Spine views and offset formula |
| sleeve-trim | clear pocket, margins unknown | published [G], unknown [W] | unknown | 168 high | keep 1 above and below, 1.2 at opening | SLEEVE_GEOMETRY | Front and opening views |
| sleeve-fold | glossy tight wrap, gap unknown | estimated [F] [D] | unknown | 0.4 offset | 0.4 offset, 1.9 radius, keep optical ripples | createWrapGeometry | High spine and offset formula |

## Reproduction and limits

Follow the [Blender rebuild steps](architecture.md#3d-models). The uncompressed export has 19,820 triangles and 413,976 bytes. Two rebuilds produced identical files. Reviewed seven paired browser views and separate bare-model renders including four corner details. The opening view shows the hub and disc most clearly. The blue varies with the opaque objects behind it. These are visual checks, with no calibrated colour match or independent physical verification of the radii.

The two 2 × 8 reliefs approximate the ends of the fold. The seam is 0.7 wide. The ring drops 2.4 at four grip points. Eight rigid sectors approximate the release. Block catches and open rectangular tabs replace spring hardware. The simplified lid guides, tray and clips share a single opaque material, which makes the tabs stand out at the opening. The sleeve has no weld geometry. The offsets describe the nominal faces and spine, with extra air over recessed details. No opening motion, branding, booklet, disc artwork or fine surface grain.

## Open questions

Can a bare retail case confirm the height, wall gauge and all edge profiles with calipers and square-on macro photos? Which mould and region should define the tray? How much of the hub survives at grazing angles with a dark insert?
