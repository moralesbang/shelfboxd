from math import pi
from pathlib import Path
import sys

sys.dont_write_bytecode = True
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from case_geometry import build

OUTPUT = Path(__file__).resolve().parents[2] / "public/models/blue-case.glb"
JOIN_WIDTH = 0.06
JOIN_X = 45
JOIN = (JOIN_X - JOIN_WIDTH, JOIN_X)
TAB_COUNT, TAB_GAP = 3, 0.16
DIAGONAL_GRIPS = pi
TRAY_ALPHA = 0.16
GUIDE_CENTER, GUIDE_SIZE = (0, 78, 5), (114, 0.7, 2)
CLIP_Y, ARM_OFFSET = 58, 5
ROOT_CENTER, ROOT_SIZE = (62, 4.5), (0.8, 12, 3)
TIP_CENTER, TIP_SIZE = (46, 3), (2, 12, 0.7)
ARM_CENTER, ARM_SIZE = (54.3, 3), (14.6, 2, 0.7)
CATCH_CENTER, CATCH_SIZE = (65.5, 60, -3.5), (0.75, 5, 5)
HOOK_CENTER, HOOK_SIZE = (65, 60, -0.6), (1.75, 5, 0.8)


def add_details(tray):
    for side in (-1, 1):
        for (x, y, z), size in ((CATCH_CENTER, CATCH_SIZE), (HOOK_CENTER, HOOK_SIZE),
                                (GUIDE_CENTER, GUIDE_SIZE)):
            tray.box(x, side*y, z, *size)
        for (x, z), size in ((ROOT_CENTER, ROOT_SIZE), (TIP_CENTER, TIP_SIZE)):
            tray.box(x, side*CLIP_Y, z, *size)
        x, z = ARM_CENTER
        for offset in (-ARM_OFFSET, ARM_OFFSET):
            tray.box(x, side*CLIP_Y + offset, z, *ARM_SIZE)


build(OUTPUT, JOIN, JOIN_WIDTH / 2, TAB_COUNT, TAB_GAP, DIAGONAL_GRIPS, add_details, TRAY_ALPHA)
