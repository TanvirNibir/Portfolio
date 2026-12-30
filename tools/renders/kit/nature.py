import math
import random

import bmesh
import bpy
from mathutils import Vector, noise

from .materials import bump, material
from .shapes import bridge, link, to_mesh


def smooth(low, high, x):
    """Eased step from 0 at `low` to 1 at `high`."""
    t = max(0, min(1, (x - low) / (high - low)))
    return t * t * (3 - 2 * t)


def drifts(x, y, scale, seed=0):
    """Natural looking unevenness: five layers of noise, each finer than the last."""
    return sum(
        noise.noise(Vector((x * scale * 2**k, y * scale * 2**k, seed + k * 7))) / 2**k for k in range(5)
    )


def ground(size, cells, height, made, loc=(0, 0, 0)):
    """Square of land. `height(x, y)` gives its shape."""
    count = cells + 1
    points = []
    for row in range(count):
        for column in range(count):
            x, y = (column / cells - 0.5) * size, (row / cells - 0.5) * size
            points.append((x, y, height(x + loc[0], y + loc[1])))
    faces = [
        (row * count + i, row * count + i + 1, (row + 1) * count + i + 1, (row + 1) * count + i)
        for row in range(cells)
        for i in range(cells)
    ]
    mesh = bpy.data.meshes.new("ground")
    mesh.from_pydata(points, [], faces)
    for face in mesh.polygons:
        face.use_smooth = True
    return link("ground", mesh, made, loc=loc)


def snow_material():
    snow = material(
        "snow",
        (0.86, 0.89, 0.93),
        0.55,
        Subsurface_Weight=0.25,
        Subsurface_Radius=(0.12, 0.16, 0.2),
        Subsurface_Scale=0.12,
    )
    return bump(snow, 55, 0.35, 0.02, 10)


def birch(x, y, radius, height=9, lean=(0, 0), seed=0, base=-0.4):
    around, rows = 36, 70
    angles = [2 * math.pi * i / around for i in range(around)]

    def uneven(angle, shift, z):
        return 1 + 0.05 * noise.noise(
            Vector((math.cos(angle) * 2 + shift, math.sin(angle) * 2, z * 2 + seed))
        )

    shape = bmesh.new()
    rings = []
    for row in range(rows + 1):
        t = row / rows
        z = base + t * height
        # Thinner towards the top, and wider where it meets the ground.
        r = radius * (1 - 0.35 * t) * (1 + 0.35 * math.exp(-t * 22))
        middle_x = lean[0] * t * height + 0.12 * radius * math.sin(t * 9 + seed)
        middle_y = lean[1] * t * height + 0.12 * radius * math.cos(t * 7 + seed)
        rings.append(
            [
                shape.verts.new(
                    (
                        middle_x + math.cos(a) * r * uneven(a, 0, z),
                        middle_y + math.sin(a) * r * uneven(a, 5, z),
                        z,
                    )
                )
                for a in angles
            ]
        )
    bridge(shape, rings)
    bark = bpy.data.materials.get("bark") or bark_material()
    turn = random.Random(seed).random() * 6
    return link("birch", to_mesh("birch", shape), bark, loc=(x, y, 0), rot=(0, 0, turn))


def bark_material():
    """White bark with dark lines and patches."""
    made = material("bark", (0.7, 0.68, 0.64), 0.75)
    tree = made.node_tree
    shader = tree.nodes["Principled BSDF"]
    position = tree.nodes.new("ShaderNodeTexCoord")

    def pattern(stretch, scale, detail, low, high):
        mapping = tree.nodes.new("ShaderNodeMapping")
        mapping.inputs["Scale"].default_value = stretch
        texture = tree.nodes.new("ShaderNodeTexNoise")
        texture.inputs["Scale"].default_value = scale
        texture.inputs["Detail"].default_value = detail
        ramp = tree.nodes.new("ShaderNodeValToRGB")
        ramp.color_ramp.elements[0].position = low
        ramp.color_ramp.elements[1].position = high
        tree.links.new(position.outputs["Object"], mapping.inputs[0])
        tree.links.new(mapping.outputs[0], texture.inputs["Vector"])
        tree.links.new(texture.outputs[0], ramp.inputs[0])
        return ramp.outputs[0]

    def mix(amount, dark, light):
        node = tree.nodes.new("ShaderNodeMix")
        node.data_type = "RGBA"
        tree.links.new(amount, node.inputs[0])
        for socket, color in ((node.inputs[6], dark), (node.inputs[7], light)):
            if isinstance(color, tuple):
                socket.default_value = color
            else:
                tree.links.new(color, socket)
        return node.outputs[2]

    lines = pattern((1.6, 1.6, 16), 2.2, 3, 0.33, 0.38)
    patches = pattern((1, 1, 1.5), 2.0, 8, 0.34, 0.42)
    tone = pattern((1, 1, 3), 3, 8, 0.2, 0.8)
    marks = tree.nodes.new("ShaderNodeMath")
    marks.operation = "MULTIPLY"
    tree.links.new(lines, marks.inputs[0])
    tree.links.new(patches, marks.inputs[1])
    white = mix(tone, (0.42, 0.37, 0.32, 1), (0.82, 0.80, 0.76, 1))
    tree.links.new(mix(marks.outputs[0], (0.025, 0.021, 0.018, 1), white), shader.inputs["Base Color"])

    height = tree.nodes.new("ShaderNodeBump")
    height.inputs["Strength"].default_value = 0.6
    height.inputs["Distance"].default_value = 0.02
    tree.links.new(marks.outputs[0], height.inputs["Height"])
    tree.links.new(height.outputs[0], shader.inputs["Normal"])
    return made
