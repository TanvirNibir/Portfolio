import math

import bmesh
import bpy

from .settings import settings

ORIGIN = (0, 0, 0)


def link(name, data, made=None, parent=None, loc=ORIGIN, rot=ORIGIN):
    """Puts a mesh, curve, light or camera into the scene."""
    placed = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(placed)
    placed.location = loc
    placed.rotation_euler = rot
    placed.parent = parent
    if made:
        data.materials.append(made)
    return placed


def empty(loc=ORIGIN, rot=ORIGIN, parent=None):
    return link("group", None, None, parent, loc, rot)


def outline(width, height, radius, steps=None):
    """Points of a rectangle with round corners."""
    steps = steps or (7 if settings.light else 14)
    x, y = width / 2 - radius, height / 2 - radius
    points = []
    for corner_x, corner_y, start in ((x, y, 0), (-x, y, 90), (-x, -y, 180), (x, -y, 270)):
        for step in range(steps + 1):
            angle = math.radians(start + 90 * step / steps)
            points.append((corner_x + radius * math.cos(angle), corner_y + radius * math.sin(angle)))
    return points


def soften(placed, bevel):
    """Rounds the edges and keeps the large faces flat."""
    if bevel:
        edges = placed.modifiers.new("edges", "BEVEL")
        edges.width = bevel
        edges.segments = 2 if settings.light else 4
        edges.limit_method = "ANGLE"
    for face in placed.data.polygons:
        face.use_smooth = True
    placed.modifiers.new("normals", "WEIGHTED_NORMAL")
    return placed


def extrude(name, points, direction, made, parent=None, loc=ORIGIN, rot=ORIGIN, bevel=0.004):
    """Solid from a flat outline of 3D points."""
    shape = bmesh.new()
    face = shape.faces.new([shape.verts.new(point) for point in points])
    pulled = bmesh.ops.extrude_face_region(shape, geom=[face])["geom"]
    bmesh.ops.translate(shape, vec=direction, verts=[v for v in pulled if isinstance(v, bmesh.types.BMVert)])
    bmesh.ops.recalc_face_normals(shape, faces=shape.faces)
    return soften(link(name, to_mesh(name, shape), made, parent, loc, rot), bevel)


def slab(
    name, width, height, depth, radius, made, parent=None, loc=ORIGIN, rot=ORIGIN, bevel=0.004, steps=None
):
    """Box with round corners around the origin."""
    points = [(x, y, -depth / 2) for x, y in outline(width, height, radius, steps)]
    return extrude(name, points, (0, 0, depth), made, parent, loc, rot, bevel)


def panel(name, width, height, radius, made, parent=None, loc=ORIGIN, rot=ORIGIN):
    """Flat sheet with round corners that shows a whole picture."""
    points = outline(width, height, radius)
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata([(x, y, 0) for x, y in points], [], [list(range(len(points)))])
    layer = mesh.uv_layers.new()
    for corner in mesh.loops:
        x, y = points[corner.vertex_index]
        layer.data[corner.index].uv = (x / width + 0.5, y / height + 0.5)
    return link(name, mesh, made, parent, loc, rot)


def lathe(profile, made, parent=None, loc=ORIGIN, rot=ORIGIN, squash=1, closed=False):
    """Turns a profile of (radius, height) points around the z axis."""
    around = 40 if settings.light else 96
    shape = bmesh.new()
    angles = [2 * math.pi * i / around for i in range(around)]
    rings = [
        [shape.verts.new((math.cos(a) * radius * squash, math.sin(a) * radius, z)) for a in angles]
        for radius, z in profile
    ]
    bridge(shape, rings)
    if closed:
        shape.faces.new(rings[-1]).smooth = True
    bmesh.ops.recalc_face_normals(shape, faces=shape.faces)
    placed = link("turned", to_mesh("turned", shape), made, parent, loc, rot)
    if not settings.light:
        placed.modifiers.new("smooth", "SUBSURF").render_levels = 1
    return placed


def tube(points, half_width, half_height, made, parent=None):
    """Band with a flat, rounded profile along a smooth line."""
    line = curve("band", "NURBS", points)
    line.splines[0].use_endpoint_u = True
    line.splines[0].order_u = 4
    line.resolution_u = line.splines[0].resolution_u = 3 if settings.light else 24

    corners = outline(half_width * 2, half_height * 2, min(half_width, half_height) * 0.95, 5)
    profile = curve("profile", "NURBS", [(x, y, 0) for x, y in corners])
    profile.dimensions = "2D"
    profile.splines[0].use_cyclic_u = True
    profile.splines[0].order_u = 3
    if settings.light:
        profile.resolution_u = 1
    hidden = link("profile", profile)
    hidden.hide_render = True

    line.bevel_mode = "OBJECT"
    line.bevel_object = hidden
    return link("band", line, made, parent)


def ring(points, thickness, made, parent=None, loc=ORIGIN, rot=ORIGIN):
    """Closed round wire through the points."""
    wire = curve("wire", "POLY", points)
    wire.splines[0].use_cyclic_u = True
    wire.bevel_depth = thickness
    wire.bevel_resolution = 2 if settings.light else 6
    return link("wire", wire, made, parent, loc, rot)


def curve(name, kind, points):
    made = bpy.data.curves.new(name, "CURVE")
    made.dimensions = "3D"
    spline = made.splines.new(kind)
    spline.points.add(len(points) - 1)
    for point, position in zip(spline.points, points):
        point.co = (*position, 1)
    return made


def bridge(shape, rings, closed=True):
    """Connects rows of vertices with smooth faces."""
    count = len(rings[0])
    for a, b in zip(rings, rings[1:]):
        for i in range(count if closed else count - 1):
            j = (i + 1) % count
            shape.faces.new((a[i], a[j], b[j], b[i])).smooth = True


def to_mesh(name, shape):
    mesh = bpy.data.meshes.new(name)
    shape.to_mesh(mesh)
    shape.free()
    return mesh
