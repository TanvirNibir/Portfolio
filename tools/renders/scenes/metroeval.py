"""A laptop at night, by a window to the forest."""

import math
import random

from kit import (
    area_light, birch, camera, cup, drifts, ground, laptop, material, render, slab, snow_material, start,
    wood, world,
)  # fmt: skip


def build():
    start(exposure=0.25)
    world((0.18, 0.27, 0.45), 0.45)
    table = wood((0.018, 0.011, 0.008), (0.075, 0.042, 0.026), 1, 0.38)
    slab("table", 9, 3.6, 0.14, 0.05, table, None, (0, 0.1, -0.07), bevel=0.02)
    turn = 0, 0, math.radians(-13)
    laptop(
        "metroeval-explain.webp", 800 / 1280, (-0.25, 0.15, 0.074), turn, 106, 2.9, (0.30, 0.305, 0.31), 1.5
    )
    ceramic = material("ceramic", (0.62, 0.6, 0.56), 0.3)
    cup((2.05, -0.25, 0), ceramic, material("coffee", (0.02, 0.008, 0.004), 0.08), 0.3, 0.62, -35, False)

    frame = material("window", (0.55, 0.54, 0.52), 0.5)
    for x in (-4.6, -1.5, 1.6, 4.7):
        slab("bar", 0.13, 0.14, 7, 0.01, frame, None, (x, 2.25, 2.6), bevel=0.006)
    slab("sill", 12, 0.5, 0.12, 0.02, frame, None, (0, 2.2, -0.12), bevel=0.01)

    ground(26, 300, lambda x, y: -1.5 + 0.25 * drifts(x, y, 0.3, 4), snow_material(), (0, 16, 0))
    dice = random.Random(4)
    for i in range(22):
        place = dice.uniform(-9, 9), dice.uniform(5.5, 20), dice.uniform(0.12, 0.24)
        birch(*place, 14, (dice.uniform(-0.02, 0.02), 0), i + 40, -2)

    area_light((0, 26, 7), (0, 8, 1), 16, 2600, (0.45, 0.6, 1))
    area_light((3.4, -1.6, 3.0), (0.2, 0.1, 0.2), 0.35, 300, (1, 0.70, 0.42))
    area_light((-2.8, -2.6, 2.4), (-0.2, 0, 0.5), 1.8, 150, (0.6, 0.72, 1))
    camera((1.35, -5.3, 2.35), (0.12, 0.15, 0.66), 47, 2.4, (-0.2, 1, 0.9))
    render("metroeval")
