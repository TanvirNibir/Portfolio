"""The coffee shop till on dark stone, with cups and spilled beans."""

import math
import random

from kit import area_light, bean, bump, camera, cup, link, material, render, slab, start, tablet, world


def build():
    start(exposure=0.05)
    world((0.45, 0.5, 0.6), 0.3)
    stone = bump(material("stone", (0.055, 0.052, 0.05), 0.33), 9, 0.12, 0.01)
    slab("table", 14, 10, 0.1, 0.05, stone, None, (0, 0, -0.05))
    turn = 0, 0, math.radians(9)
    tablet("coffee-pos.webp", 960 / 1440, (-0.25, 0.05, 0.045), turn, 2.6, (0.55, 0.55, 0.56), 0.95)
    coffee = material("coffee", (0.035, 0.012, 0.005), 0.05)
    cup((1.85, 0.52, 0), material("white cup", (0.78, 0.75, 0.70), 0.2), coffee, 0.37, 0.4, -50)
    cup((-2.15, -1.25, 0), material("red cup", (0.62, 0.10, 0.03), 0.25), coffee, 0.27, 0.3, 120)

    roast = bean(bump(material("beans", (0.07, 0.026, 0.010), 0.38), 30, 0.2, 0.01))
    dice = random.Random(9)
    for _ in range(46):
        x, y = dice.gauss(0, 0.36), dice.gauss(0, 0.34)
        z = 0.045 + (0.06 if dice.random() < 0.2 else 0)
        flipped = math.pi if dice.random() < 0.3 else 0
        turn = dice.uniform(-0.5, 0.5) + flipped, dice.uniform(-0.4, 0.4), dice.random() * 6.3
        link("bean", roast, loc=(-2.5 + x, 1.45 + y, z), rot=turn)

    area_light((-5.2, -0.3, 3.4), (0, 0, 0), 0.8, 480, (1, 0.78, 0.55))
    area_light((4.8, -1, 3.4), (0, 0, 0), 2.4, 80, (0.6, 0.75, 1))
    camera((0.5, -4.4, 4.5), (0.12, -0.02, 0), 50, 3)
    render("coffee-machine")
