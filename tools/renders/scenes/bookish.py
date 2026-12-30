"""A tablet leaning on a stack of books, with tea."""

import math
import random

from kit import area_light, book, bump, camera, cup, material, render, slab, start, tablet, wood, world

# Width, depth, height, colour and turn, from the bottom up.
STACK = (
    (2.3, 1.6, 0.34, (0.035, 0.11, 0.075), 4),
    (2.15, 1.5, 0.24, (0.62, 0.10, 0.035), -6),
    (2.0, 1.45, 0.30, (0.72, 0.62, 0.42), 7),
    (1.85, 1.35, 0.2, (0.02, 0.035, 0.10), -3),
)


def cloth(color):
    return bump(material("cloth", color, 0.7), 420, 0.25, 0.004)


def build():
    start(exposure=0.3)
    world((0.5, 0.6, 0.75), 0.35)
    table = wood((0.20, 0.11, 0.055), (0.42, 0.26, 0.14), 0.8, 0.5)
    slab("table", 14, 10, 0.1, 0.05, table, None, (0, 0, -0.05))

    paper = material("paper", (0.72, 0.66, 0.54), 0.8)
    dice = random.Random(3)
    z = 0
    for width, depth, height, color, turn in STACK:
        book(width, depth, height, cloth(color), paper, (-1.35, 0.95, z), turn, dice)
        z += height
    book(1.5, 2.0, 0.26, cloth((0.55, 0.33, 0.06)), paper, (2.35, 1.0, 0), -68, dice)
    lean = math.radians(64), 0, math.radians(-7)
    tablet("bookish-shelf.webp", 960 / 1440, (0.42, -0.28, 0.77), lean, 2.35, (0.55, 0.55, 0.56), 1.0)
    tea = material("tea", (0.20, 0.06, 0.012), 0.06)
    cup((-1.75, -1.05, 0), material("ceramic", (0.05, 0.12, 0.09), 0.25), tea, 0.34, 0.42, 205)

    area_light((-4.6, 1.2, 4.4), (0, 0, 0.4), 0.9, 470, (1, 0.80, 0.58))
    area_light((4.5, -3.5, 3), (0, 0, 0.4), 3, 70, (0.65, 0.78, 1))
    camera((1.0, -6.0, 2.25), (0.02, 0, 0.68), 54, 2.6, (0.42, -0.4, 0.8))
    render("bookish")
