"""The mailbox on the contact page, once with its flag down and once up."""

import math
import random

import bmesh
import bpy
from mathutils import Vector, noise

from kit import (
    area_light, birch, bump, camera, drifts, empty, ground, link, material, render, slab, snow_material, start,
    sun, wood, world,
)  # fmt: skip
from kit.shapes import bridge, extrude, to_mesh

ROOF = [math.pi * k / 24 for k in range(1, 24)]
FRONT = (
    [(-0.3, 0), (0.3, 0), (0.3, 0.36)]
    + [(0.3 * math.cos(a), 0.36 + 0.3 * math.sin(a)) for a in ROOF]
    + [(-0.3, 0.36)]
)


def snow(x, y):
    around_post = 0.12 * math.exp(-(x * x + y * y) / 0.12)
    return 0.22 * drifts(x, y, 0.3, 8) + 0.03 * drifts(x, y, 1.6, 2) + around_post


def box_part(front, back, made, box, grow=0):
    points = [(x * (1 + grow), front, z * (1 + grow) - grow * 0.15) for x, z in FRONT]
    extrude("box", points, (0, back - front, 0), made, box, bevel=0.012)


def snow_cap(box):
    across, along = 26, 34
    shape = bmesh.new()
    rows = []
    for j in range(along + 1):
        row = []
        for i in range(across + 1):
            angle = math.pi * (0.13 + 0.74 * i / across)
            rounding = max(0, math.sin(math.pi * i / across)) ** 0.6 * (min(1, min(j, along - j) / 4)) ** 0.5
            thick = 0.10 * rounding * (1 + 0.35 * noise.noise(Vector((i * 0.2, j * 0.18, 3))))
            x = (0.302 + thick) * math.cos(angle)
            z = 0.36 + (0.302 + thick * 1.25) * math.sin(angle)
            row.append(shape.verts.new((x, -0.60 + 1.14 * j / along, z)))
        rows.append(row)
    bridge(shape, rows, closed=False)
    bmesh.ops.recalc_face_normals(shape, faces=shape.faces)
    link("cap", to_mesh("cap", shape), bpy.data.materials["snow"], box)


def build():
    start((1600, 2000), 90, exposure=0.15)
    world((0.30, 0.42, 0.66), 0.55)
    ground(40, 520, snow, snow_material(), (0, 8, 0))

    post = wood((0.10, 0.07, 0.05), (0.26, 0.19, 0.13), 1.2, 0.8)
    slab("post", 0.16, 0.16, 2.4, 0.015, post, None, (0, 0, 0.35), bevel=0.008)
    slab("arm", 0.5, 0.9, 0.06, 0.02, post, None, (0, -0.02, 1.54), bevel=0.008)

    box = empty((0, 0, 1.57))
    red = bump(material("red", (0.62, 0.055, 0.018), 0.36), 240, 0.04, 0.002)
    box_part(-0.52, 0.52, red, box)
    box_part(-0.56, -0.51, red, box, 0.05)
    brass = material("brass", (0.75, 0.55, 0.25), 0.3, 1)
    slab("knob", 0.12, 0.04, 0.035, 0.015, brass, box, (0, -0.585, 0.52), bevel=0.01)
    name = bpy.data.curves.new("name", "FONT")
    name.body = "NIBIR"
    name.size = 0.15
    name.extrude = 0.004
    name.align_x = "CENTER"
    white = material("white", (0.85, 0.83, 0.78), 0.5)
    link("name", name, white, box, (0, -0.572, 0.22), (math.pi / 2, 0, 0))
    snow_cap(box)

    flag = empty((-0.325, -0.18, 0.34), parent=box)
    yellow = material("flag", (0.80, 0.42, 0.03), 0.4)
    slab("pole", 0.03, 0.03, 0.46, 0.008, yellow, flag, (0, 0, 0.2), bevel=0.004)
    slab("flag", 0.03, 0.2, 0.15, 0.008, yellow, flag, (0, 0.09, 0.37), bevel=0.004)
    slab("pin", 0.05, 0.05, 0.05, 0.02, brass, flag, bevel=0.01)

    dice = random.Random(5)
    for i in range(46):
        y = dice.uniform(4, 26)
        x = dice.uniform(-1, 1) * (3 + y * 0.6)
        if abs(x) < 0.9 and y < 9:
            continue
        birch(x, y, dice.uniform(0.1, 0.2), 14, (dice.uniform(-0.03, 0.03), 0), i + 140, -0.4)

    sun((62, 8, -52), 4.2, 1.3, (1, 0.76, 0.52))
    area_light((-3, -3, 2.5), (0, 0, 1.7), 2, 60, (0.6, 0.75, 1))
    camera((-1.15, -3.9, 1.75), (0.06, 0, 1.62), 52, 2.2, (0, -0.5, 1.8))
    flag.rotation_euler = (math.radians(-90), 0, 0)
    render("mailbox-down")
    flag.rotation_euler = (0, 0, 0)
    render("mailbox-up")
