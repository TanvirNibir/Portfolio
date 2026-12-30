import math

import bmesh
import bpy

from .materials import bump, material
from .settings import settings
from .shapes import bridge, empty, lathe, link, slab, to_mesh, tube


def cup(loc, ceramic, drink, radius=0.36, height=0.46, turn=20, saucer=True):
    group = empty(loc, (0, 0, math.radians(turn)))
    bottom = 0
    if saucer:
        bottom = 0.045
        plate = [
            (0, 0),
            (0.3, 0),
            (0.32, 0.02),
            (0.62, 0.07),
            (0.64, 0.085),
            (0.62, 0.09),
            (0.34, 0.045),
            (0, 0.04),
        ]
        lathe(plate, ceramic, group)
    r, h = radius, height
    outside = [(0, 0), (r * 0.6, 0), (r * 0.63, 0.02), (r * 0.85, h * 0.45), (r, h)]
    inside = [(r - 0.025, h + 0.004), (r * 0.82, h * 0.47), (r * 0.55, 0.05), (0, 0.045)]
    lathe(outside + inside, ceramic, group, (0, 0, bottom))
    lathe([(r * 0.93, h * 0.82), (r * 0.6, h * 0.822), (0, h * 0.822)], drink, group, (0, 0, bottom))

    handle = bpy.data.curves.new("handle", "CURVE")
    handle.dimensions = "3D"
    handle.bevel_depth = 0.032
    handle.bevel_resolution = 8
    spline = handle.splines.new("BEZIER")
    spline.resolution_u = 24
    spline.bezier_points.add(2)
    stops = [(r * 0.93, 0, h * 0.8), (r + 0.24, 0, h * 0.62), (r * 0.78, 0, h * 0.26)]
    for point, stop in zip(spline.bezier_points, stops):
        point.co = stop
        point.handle_left_type = point.handle_right_type = "AUTO"
    link("handle", handle, ceramic, group, (0, 0, bottom))
    return group


def book(width, depth, height, cloth, paper, loc, turn, lines=None):
    """Closed book. `lines` is a random generator for the edges of its pages."""
    group = empty(loc, (0, 0, math.radians(turn)))
    for z in (0.0175, height - 0.0175):
        slab("cover", width, depth, 0.035, 0.02, cloth, group, (0, 0, z), bevel=0.008)
    spine = -width / 2 + 0.02, 0, height / 2
    slab("spine", 0.05, depth, height, 0.015, cloth, group, spine, bevel=0.015)
    pages = width - 0.09, depth - 0.07, height - 0.07
    slab("pages", *pages, 0.005, paper, group, (-0.01, 0, height / 2), bevel=0)
    if lines:
        shade = material("page edge", (0.5, 0.44, 0.34), 0.9)
        for k in range(9):
            z = 0.04 + (height - 0.08) * (k + lines.random() * 0.6) / 9
            slab("page", width - 0.088, depth - 0.068, 0.002, 0.004, shade, group, (-0.01, 0, z), bevel=0)
    return group


def bean(made, size=(0.105, 0.075, 0.05), cut=0.03, cut_width=0.009):
    """Mesh of a coffee bean, to be placed many times."""
    shape = bmesh.new()
    segments, rows = (16, 10) if settings.light else (40, 24)
    bmesh.ops.create_uvsphere(shape, u_segments=segments, v_segments=rows, radius=1)
    for vertex in shape.verts:
        vertex.co.x *= size[0]
        vertex.co.y *= size[1]
        vertex.co.z *= size[2]
        if vertex.co.z > 0:
            wave = 0 if settings.light else 0.012 * math.sin(vertex.co.x * 40)
            vertex.co.z -= cut * math.exp(-(((vertex.co.y + wave) / cut_width) ** 2))
    for face in shape.faces:
        face.smooth = True
    mesh = to_mesh("bean", shape)
    mesh.materials.append(made)
    return mesh


def headphones():
    """Over-ear headphones, leaning back in the snow."""
    body = bump(material("body", (0.028, 0.029, 0.032), 0.42), 900, 0.08, 0.002)
    soft = bump(material("soft", (0.02, 0.02, 0.021), 0.62), 140, 0.25, 0.006)
    metal = material("arm", (0.5, 0.5, 0.52), 0.28, 1)
    accent = material("accent", (0.75, 0.09, 0.02), 0.4)
    mesh = material("mesh", (0.01, 0.01, 0.01), 0.9)
    group = empty((0, 0, 0.26), (math.radians(90 - 12), 0, math.radians(26)))

    def arc(width, height, angles):
        return [(width * math.cos(a), height * math.sin(a) + 0.1, 0) for a in angles]

    tube(arc(1.02, 1.18, [math.pi * k / 24 for k in range(1, 24)]), 0.045, 0.13, body, group)
    padding = arc(0.93, 1.07, [math.pi * (0.17 + 0.66 * k / 20) for k in range(21)])
    tube(padding, 0.055, 0.125, soft, group)

    for side in (-1, 1):
        arm = [(1.03, 0.32), (1.045, 0.05), (1.06, -0.2), (1.06, -0.36)]
        tube([(side * x, y, 0) for x, y in arm], 0.028, 0.06, metal, group)
        ear = empty((side * 0.98, -0.42, 0), (0, math.radians(90 * side), 0), group)
        shell = [
            (0, -0.12), (0.44, -0.12), (0.5, -0.09), (0.52, -0.02),
            (0.515, 0.05), (0.47, 0.12), (0.36, 0.155), (0.05, 0.165),
        ]  # fmt: skip
        lathe(shell, body, ear, (0, 0, 0.06), squash=0.86, closed=True)
        stripe = [(0.505, 0), (0.512, 0.012), (0.512, 0.026), (0.505, 0.038)]
        lathe(stripe, accent, ear, (0, 0, 0.045), squash=0.862, closed=True)
        link("cushion", cushion(), soft, ear, (0, 0, -0.14))
        lathe([(0.28, -0.01), (0.27, 0), (0, 0)], mesh, ear, (0, 0, -0.12), squash=0.86, closed=True)
    return group


def cushion():
    around, across = (40, 14) if settings.light else (80, 24)
    shape = bmesh.new()
    rings = []
    for i in range(around + 1):
        a = 2 * math.pi * i / around
        if i == around:
            rings.append(rings[0])
            break
        ring = []
        for k in range(across):
            b = 2 * math.pi * k / across
            r = 0.365 + 0.13 * math.cos(b)
            ring.append(shape.verts.new((math.cos(a) * r * 0.86, math.sin(a) * r, 0.115 * math.sin(b))))
        rings.append(ring)
    bridge(shape, rings)
    return to_mesh("cushion", shape)
