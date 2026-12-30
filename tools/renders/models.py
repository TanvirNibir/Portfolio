"""Builds the objects that stand along the path, light enough for a phone.

    python models.py               all of them
    python models.py weclean key   only these

They are written to out/models. See README.md for the last step, which makes them about ten times smaller.
"""

import math
import random
import sys

import bpy  # first, as it brings bmesh and mathutils along
import bmesh
from kit import (
    bean, book, cup, empty, headphones, laptop, lathe, link, material, outline, phone, ring, settings, slab,
    tablet,
)  # fmt: skip
from kit.shapes import to_mesh
from mathutils import Matrix

R = math.radians
SILVER = (0.55, 0.55, 0.56)

MILK = (0, 0.05), (0.42, 0.05), (0.47, 0.95), (0.44, 0.98), (0, 0.98)
GLASS = (0, 0), (0.42, 0), (0.46, 0.03), (0.55, 1.35), (0.525, 1.35), (0.45, 0.06)
PLATE = (0, 0), (0.4, 0), (0.44, 0.02), (0.68, 0.09), (0.69, 0.11), (0.64, 0.11), (0.4, 0.05), (0, 0.045)

GREEN, RED, SAND = (0.035, 0.11, 0.075), (0.62, 0.10, 0.035), (0.72, 0.62, 0.42)
BLUE, OCHRE = (0.02, 0.035, 0.10), (0.55, 0.33, 0.06)
STACK = (
    (2.3, 1.6, 0.42, GREEN, 4), (2.15, 1.5, 0.34, RED, -6), (2.0, 1.45, 0.40, SAND, 7),
    (1.85, 1.35, 0.3, BLUE, -3), (1.6, 1.2, 0.28, OCHRE, 9),
)  # fmt: skip


def weclean():
    """Two phones standing in the snow."""
    lean = R(82), 0, R(16)
    phone("weclean/areas-android.webp", 1212 / 540, (-0.52, 0, 0.8), lean, (0.018, 0.02, 0.022))
    lean = R(80), R(-3), R(-12)
    phone("weclean/keys-ios.webp", 1174 / 540, (0.5, -0.22, 0.78), lean, (0.42, 0.42, 0.43))


def metroeval():
    laptop("metroeval-explain.webp", 800 / 1280, (0, 0, 0), (0, 0, 0), 106, 2.9, (0.3, 0.305, 0.31))


def cafeteria():
    """Tray with a tablet that leans on a glass of milk."""
    red = material("tray", (0.60, 0.075, 0.022), 0.38)
    slab("tray", 4.4, 3.0, 0.06, 0.42, red, None, (0, 0, 0.03), bevel=0.025)
    ring([(x, y, 0.11) for x, y in outline(4.42, 3.02, 0.43, 7)], 0.06, red)
    tablet("cafeteria-run.webp", 700 / 1200, (-0.35, 0.12, 0.88), (R(70), 0, R(6)), 2.6)
    drink = empty((1.35, 0.62, 0.06))
    lathe(MILK, material("milk", (0.86, 0.84, 0.8), 0.35), drink)
    lathe(GLASS, material("tumbler", (0.75, 0.85, 0.9), 0.05), drink)
    plate = empty((1.35, -0.72, 0.06))
    lathe(PLATE, material("plate", (0.8, 0.8, 0.78), 0.22), plate)
    rye = material("bread", (0.13, 0.06, 0.028), 0.85)
    slab("bread", 0.62, 0.5, 0.15, 0.14, rye, plate, (-0.03, 0.03, 0.13), (R(4), 0, 0.5), bevel=0.03)
    slab("bread", 0.6, 0.5, 0.15, 0.14, rye, plate, (0.05, -0.05, 0.27), (R(-7), R(6), 1.2), bevel=0.03)


def bookish():
    paper = material("paper", (0.72, 0.66, 0.54), 0.8)
    covers = {}

    def cloth(color):
        if color not in covers:
            covers[color] = material(f"cloth-{len(covers)}", color, 0.7)
        return covers[color]

    z = 0
    for width, depth, height, color, turn in STACK:
        book(width, depth, height, cloth(color), paper, (-0.9, 0.6, z), turn)
        z += height
    book(1.5, 2.0, 0.3, cloth(RED), paper, (1.75, 0.9, 0), -68)
    tablet("bookish-shelf.webp", 960 / 1440, (0.35, -0.42, 0.79), (R(68), 0, R(-6)), 2.2, SILVER)


def coffee():
    drink = material("coffee", (0.035, 0.012, 0.005), 0.05)
    cup((0.95, 0.35, 0), material("cup", (0.78, 0.75, 0.70), 0.2), drink, 0.95, 1.25, -40)
    tablet("coffee-pos.webp", 960 / 1440, (-0.95, -0.35, 0.72), (R(70), 0, R(14)), 2.05, SILVER)
    roast = bean(material("bean", (0.07, 0.026, 0.010), 0.38), (0.24, 0.17, 0.12), 0.06, 0.035)
    dice = random.Random(9)
    beans = (
        (-1.9, -1.1), (-1.5, -1.35), (-2.2, -0.75), (-0.2, -1.35), (0.5, -1.25),
        (1.2, -1.15), (-2.3, -1.3), (2.2, -0.7), (0.1, -1.7),
    )  # fmt: skip
    for x, y in beans:
        turn = dice.uniform(-0.5, 0.5), dice.uniform(-0.4, 0.4), dice.random() * 6.3
        link("bean", roast, loc=(x, y, 0.12), rot=turn)


def key():
    """Key with a tag, like the key rings in WeClean. Its ring is at the origin, where it hangs."""
    brass = material("brass", (0.75, 0.5, 0.16), 0.3, 1)
    steel = material("steel", (0.6, 0.6, 0.62), 0.25, 1)
    tag = material("tag", (0.70, 0.05, 0.015), 0.4)

    def circle(radius):
        return [(radius * math.cos(i * R(15)), radius * math.sin(i * R(15)), 0) for i in range(24)]

    ring(circle(0.11), 0.012, steel, rot=(R(90), 0, 0))
    ring(circle(0.085), 0.03, brass, loc=(0.03, 0, -0.2), rot=(R(90), 0, 0))
    slab("shaft", 0.045, 0.035, 0.36, 0.01, brass, None, (0.03, 0, -0.45))
    slab("tooth", 0.1, 0.03, 0.045, 0.006, brass, None, (0.085, 0, -0.55), bevel=0.003)
    slab("tooth", 0.075, 0.03, 0.04, 0.006, brass, None, (0.075, 0, -0.48), bevel=0.003)
    slab("tag", 0.17, 0.27, 0.03, 0.04, tag, None, (-0.1, 0.02, -0.25), (R(90), R(18), 0), bevel=0.006)


# File name: how to build it, its scale in the forest, and how deep it sinks into the snow.
MODELS = {
    "weclean": (weclean, 1.42, 0.1),
    "metroeval": (metroeval, 1.2, 0.03),
    "opensound": (headphones, 1.12, 0.12),
    "cafeteria-simulator": (cafeteria, 0.95, 0),
    "bookish": (bookish, 1, 0.04),
    "coffee-machine": (coffee, 1, 0.05),
    "key": (key, 1, 0),
}


def join_by_material():
    """One mesh for each material, as every separate mesh costs time to draw."""
    graph = bpy.context.evaluated_depsgraph_get()
    parts = {}
    for placed in bpy.data.objects:
        if placed.type not in ("MESH", "CURVE") or placed.hide_render:
            continue
        mesh = bpy.data.meshes.new_from_object(placed.evaluated_get(graph))
        mesh.transform(placed.matrix_world)
        if mesh.materials:
            name = mesh.materials[0].name
            # Blender numbers materials with the same name: "metal", "metal.001"
            kind = name if name.startswith("screen:") else name.split(".")[0]
            parts.setdefault(kind, []).append(mesh)
    for placed in list(bpy.data.objects):
        bpy.data.objects.remove(placed)
    return parts


def export(name, scale, sink):
    parts = join_by_material()
    lowest = min(vertex.co.z for meshes in parts.values() for mesh in meshes for vertex in mesh.vertices)
    triangles = 0
    for kind, meshes in parts.items():
        shape = bmesh.new()
        for mesh in meshes:
            shape.from_mesh(mesh)
        bmesh.ops.transform(shape, matrix=Matrix.Translation((0, 0, -lowest - sink)), verts=shape.verts)
        bmesh.ops.scale(shape, vec=(scale,) * 3, verts=shape.verts)
        joined = to_mesh(kind, shape)
        triangles += sum(len(face.vertices) - 2 for face in joined.polygons)
        made = meshes[0].materials[0]
        made.name = kind
        link(kind, joined, made)
    file = settings.out / "models" / f"{name}.glb"
    bpy.ops.export_scene.gltf(filepath=str(file), export_format="GLB", export_animations=False)
    print(f"{name}: {triangles} triangles")


if __name__ == "__main__":
    settings.light = True
    (settings.out / "models").mkdir(parents=True, exist_ok=True)
    for name in sys.argv[1:] or MODELS:
        make, scale, sink = MODELS[name]
        bpy.ops.wm.read_factory_settings(use_empty=True)
        make()
        export(name, scale, sink)
