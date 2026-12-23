from math import cos, sin, pi, sqrt
from pathlib import Path

import bpy
import bmesh

WIDTH, HEIGHT, DEPTH = 135, 170, 14
MM_PER_UNIT = 100
WALL = 1
SPINE, OPENING, LIP = 1.5, 0.8, 0.6
INNER_SPINE, INNER_LIP = 0.5, 0.25
LEFT, RIGHT = 2.5, 3.5
RELIEF = (-63, -61)
RELIEF_HALF_DEPTH = 4
SEAM, SEAM_HALF_WIDTH = 0.15, 0.35
GRIP, GRIP_HEIGHT = 0.6, 70
CENTER, DISC_Z = 1.5, -2
DISC_RADIUS, BORE, THICKNESS, BEVEL = 60, 7.5, 1.2, 0.1
RING_IN, RING_OUT = 61, 63
BASE = -DEPTH / 2 + WALL
RING_TOP, DIP = -0.8, 2.4
HUB_RADIUS, SUPPORT, HUB_TOP = 7.3, 12, 1
HUB_BORE, TAB_INNER, TAB_BEVEL = 3, 4, 0.5
TAB_COUNT, TAB_GAP = 8, 0.08
TAB_ANGLE = 2*pi / TAB_COUNT
SEAM_START = -56
LATCH_CENTER, LATCH_SIZE = (65, 60, -3), (2, 6, 6)
GUIDE_CENTER, GUIDE_SIZE = (0, 78, 4.5), (114, 1, 3)
CLIP_Y, CLIP_OFFSET = 58, 5
CLIP_ROOT, ROOT_SIZE = (62, CLIP_Y, 4), (2, 14, 4)
CLIP_TIP, TIP_SIZE = (46, CLIP_Y, 2.5), (2, 14, 1)
CLIP_ARM_X, CLIP_ARM_Z, ARM_SIZE = 54, 2.5, (14, 4, 1)
STEPS, SIDES = 10, 160
OUTPUT = Path(__file__).resolve().parents[2] / "public/models/ps5-case.glb"


class Part:
    def __init__(self):
        self.vertices = []
        self.faces = []

    def loop(self, points):
        start = len(self.vertices)
        self.vertices.extend((x / MM_PER_UNIT, -z / MM_PER_UNIT, y / MM_PER_UNIT)
                             for x, y, z in points)
        return list(range(start, len(self.vertices)))

    def join(self, a, b, skip=()):
        for i in range(len(a)):
            if i not in skip:
                j = (i + 1) % len(a)
                self.faces.append((a[i], a[j], b[j], b[i]))

    def box(self, x, y, z, w, h, d):
        a, b = [self.loop((x + sx * w / 2, y + sy * h / 2, z + sz * d / 2)
                          for sx, sy in ((1, 1), (-1, 1), (-1, -1), (1, -1)))
                for sz in (-1, 1)]
        self.join(a, b)
        self.faces.extend([a[::-1], b])

    def lathe(self, profile, count=SIDES, start=0, span=2*pi):
        closed = span == 2*pi
        loops = []
        for i in range(count + int(not closed)):
            angle = start + span * i / count
            loops.append(self.loop((CENTER + r*cos(angle), r*sin(angle),
                                    z(angle) if callable(z) else z) for r, z in profile))
        for a, b in zip(loops, loops[1:]):
            self.join(a, b)
        if closed:
            self.join(loops[-1], loops[0])
        else:
            self.faces.extend([loops[0], loops[-1][::-1]])

    def finish(self, name, color, smooth=False):
        mesh = bpy.data.meshes.new(name)
        mesh.from_pydata(self.vertices, [], self.faces)
        bm = bmesh.new()
        bm.from_mesh(mesh)
        assert all(e.is_manifold for e in bm.edges)
        bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
        for face in bm.faces:
            face.smooth = smooth
        for edge in bm.edges:
            edge.smooth = edge.calc_face_angle() < pi / 4
        bm.to_mesh(mesh)
        bm.free()
        obj = bpy.data.objects.new(name, mesh)
        bpy.context.collection.objects.link(obj)
        material = bpy.data.materials.new(name)
        material.use_nodes = True
        shader = material.node_tree.nodes.get("Principled BSDF")
        shader.inputs["Base Color"].default_value = color
        shader.inputs["Alpha"].default_value = color[3]
        shader.inputs["Roughness"].default_value = 0.3
        mesh.materials.append(material)


def skin(part, inner):
    wall = WALL if inner else 0
    depth = DEPTH / 2 - wall
    radii = (INNER_SPINE, INNER_LIP, INNER_LIP) if inner else (SPINE, OPENING, LIP)
    levels = {0, SEAM_HALF_WIDTH, RELIEF_HALF_DEPTH, depth}
    for radius in radii:
        levels.update(round(depth - radius * (1 - sin(i*pi/(2*STEPS))), 6)
                      for i in range(STEPS))
    previous = None
    holes = [[], []]
    for z in sorted(levels | {-v for v in levels}):
        def inset(r):
            t = max(0, abs(z) - depth + r)
            return r - sqrt(max(0, r*r - t*t))

        seam = 0 if inner else SEAM * max(0, 1 - abs(z)/SEAM_HALF_WIDTH)
        left, right, lip = map(inset, radii)
        points = []
        slots = []
        for quadrant, (sx, sy) in enumerate(((1, 1), (-1, 1), (-1, -1), (1, -1))):
            corner = RIGHT if sx > 0 else LEFT
            x = sx * (WIDTH/2 - corner)
            y = sy * (HEIGHT/2 - corner)
            rx = corner - wall - (right + seam if sx > 0 else left)
            ry = corner - wall - lip - (seam if sx > 0 else 0)
            for i in range(STEPS + 1):
                theta = (quadrant + i/STEPS)*pi/2
                points.append((x + rx*cos(theta), y + ry*sin(theta), z))
            if quadrant in (0, 2):
                points.append((SEAM_START, sy*(HEIGHT/2-wall-lip-seam), z))
                slots.append(len(points))
                points.extend((xx, sy*(HEIGHT/2-wall-lip), z) for xx in reversed(RELIEF))
                if quadrant == 2:
                    points[-3:] = points[-3:][::-1]
                    slots[-1] -= 1
            if quadrant == 3:
                for i in range(17):
                    yy = GRIP_HEIGHT * (i/16 - 0.5)
                    points.append((x + rx - GRIP*cos(pi*yy/GRIP_HEIGHT)**2, yy, z))
        current = part.loop(points)
        if previous is None:
            part.faces.append(current[::-1])
        elif -RELIEF_HALF_DEPTH < z <= RELIEF_HALF_DEPTH:
            part.join(previous, current, slots)
            for hole, k in zip(holes, slots):
                if not hole:
                    hole.extend([previous[k], previous[k+1]])
                hole.insert(0, current[k])
                hole.append(current[k+1])
        else:
            part.join(previous, current)
        previous = current
    part.faces.append(previous)
    return holes


def ridge(angle):
    return RING_TOP - DIP * max(0, cos(4*angle))**4


bpy.ops.wm.read_factory_settings(use_empty=True)
blue = (0.005, 0.107, 1, 1)
shell = Part()
for outside, inside in zip(skin(shell, False), skin(shell, True)):
    shell.join(outside, inside)
shell.finish("Shell", (*blue[:3], 0.225), True)

disc = Part()
low = DISC_Z - THICKNESS/2
high = DISC_Z + THICKNESS/2
disc.lathe([(BORE, low), (DISC_RADIUS-BEVEL, low), (DISC_RADIUS, low+BEVEL),
            (DISC_RADIUS, high-BEVEL), (DISC_RADIUS-BEVEL, high), (BORE, high)])
disc.finish("Disc", (0.52, 0.56, 0.62, 1), True)

hub = Part()
hub.lathe([(HUB_BORE, BASE), (SUPPORT, BASE), (SUPPORT, low), (HUB_BORE, low)], 64)
for i in range(TAB_COUNT):
    hub.lathe([(TAB_INNER, low), (HUB_RADIUS, low), (HUB_RADIUS, HUB_TOP-TAB_BEVEL),
               (HUB_RADIUS-TAB_BEVEL, HUB_TOP), (TAB_INNER, HUB_TOP)],
              8, i*TAB_ANGLE, TAB_ANGLE-TAB_GAP)
hub.finish("Hub", blue, True)

tray = Part()
tray.lathe([(RING_IN, BASE), (RING_OUT, BASE), (RING_OUT, ridge), (RING_IN, ridge)])
for side in (-1, 1):
    for (x, y, z), size in ((LATCH_CENTER, LATCH_SIZE), (GUIDE_CENTER, GUIDE_SIZE),
                            (CLIP_ROOT, ROOT_SIZE), (CLIP_TIP, TIP_SIZE)):
        tray.box(x, side*y, z, *size)
    for offset in (-CLIP_OFFSET, CLIP_OFFSET):
        tray.box(CLIP_ARM_X, side*CLIP_Y + offset, CLIP_ARM_Z, *ARM_SIZE)
tray.finish("Tray", (0.012, 0.09, 0.52, 1), True)

bpy.ops.export_scene.gltf(filepath=str(OUTPUT), export_format="GLB", export_yup=True,
                          export_texcoords=False, export_cameras=False, export_lights=False)
