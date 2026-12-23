from math import pi
from pathlib import Path
import sys

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from case_geometry import BASE, Mould, SUPPORT, WALL, build

OUTPUT = Path(__file__).resolve().parents[2] / "public/models/ps3-case.glb"
JOIN_WIDTH, JOIN_X = 0.06, 45
JOIN = (JOIN_X - JOIN_WIDTH, JOIN_X)
SPINE, TOP, BOTTOM = 2, 5, 3.5
GRIP_DEPTH, SHOULDER, RAMP = 2, 53, 2
HALF_GRIP = ((SHOULDER - RAMP, GRIP_DEPTH), (SHOULDER, 0))
TAB_COUNT, TAB_GAP = 3, 0.16
DIAGONAL_GRIPS = pi
TRAY_ALPHA = 0.24
PLASTIC = (0.58, 0.58, 0.58)
SHELL_ALPHA = 0.19
GUIDE_Y, GUIDE_HALF_THICKNESS = 70, 0.35
GUIDE_ROOT, GUIDE_EDGE = (61, 6), (55, 2)
CATCH_CENTER, CATCH_SIZE = (65.5, 62, -3.5), (0.8, 6, 5)
HOOK_CENTER, HOOK_SIZE = (65, 62, -0.6), (1.8, 6, 0.8)
CLIP_Y, SLOT_OFFSET = 55, 8
ROOT_CENTER, ROOT_SIZE = (63, 4.5), (1, 18, 3)
TIP_CENTER, TIP_SIZE = (40, 3), (2, 18, 0.8)
ARM_CENTER, ARM_SIZE = (51.75, 3), (21.5, 2, 0.8)
SPOKE_RADIUS, SPOKE_ANGLE, SPOKE_TOP = 21, 0.28, -3


def add_spokes(hub):
    turn = 2*pi / TAB_COUNT
    for index in range(TAB_COUNT):
        hub.lathe([(SUPPORT, BASE), (SPOKE_RADIUS, BASE),
                   (SPOKE_RADIUS, SPOKE_TOP), (SUPPORT, SPOKE_TOP)],
                  8, index*turn - SPOKE_ANGLE/2, SPOKE_ANGLE)


def add_details(tray):
    lower, upper = [tray.loop((side*width, GUIDE_Y + offset, z)
                             for (width, z), side in ((GUIDE_ROOT, -1), (GUIDE_ROOT, 1),
                                                     (GUIDE_EDGE, 1), (GUIDE_EDGE, -1)))
                    for offset in (-GUIDE_HALF_THICKNESS, GUIDE_HALF_THICKNESS)]
    tray.join(lower, upper)
    tray.faces.extend([lower[::-1], upper])
    for side in (-1, 1):
        for (x, y, z), size in ((CATCH_CENTER, CATCH_SIZE), (HOOK_CENTER, HOOK_SIZE)):
            tray.box(x, side*y, z, *size)
        for (x, z), size in ((ROOT_CENTER, ROOT_SIZE), (TIP_CENTER, TIP_SIZE)):
            tray.box(x, side*CLIP_Y, z, *size)
        x, z = ARM_CENTER
        for offset in (-SLOT_OFFSET, 0, SLOT_OFFSET):
            tray.box(x, side*CLIP_Y + offset, z, *ARM_SIZE)


clear = Mould(
    spine=SPINE,
    inner_spine=SPINE - WALL,
    corners=(TOP, TOP, BOTTOM, BOTTOM),
    grip=tuple((-y, depth) for y, depth in reversed(HALF_GRIP)) + HALF_GRIP,
    shell=(*PLASTIC, SHELL_ALPHA),
    disc=(0.25, 0.25, 0.25, 1),
    hub=(*PLASTIC, 1),
    tray=PLASTIC,
    hub_details=add_spokes,
)

build(OUTPUT, JOIN, JOIN_WIDTH / 2, TAB_COUNT, TAB_GAP, DIAGONAL_GRIPS, add_details,
      TRAY_ALPHA, clear)
