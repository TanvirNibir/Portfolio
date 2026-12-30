"""A lunch tray with the simulator on a tablet, milk and rye bread."""

import math

from kit import (
    area_light, bump, camera, empty, lathe, material, outline, render, ring, slab, start, tablet, world,
)  # fmt: skip

GLASS = (0, 0), (0.21, 0), (0.235, 0.02), (0.275, 0.62), (0.262, 0.62), (0.222, 0.05), (0, 0.045)
MILK = (0, 0.05), (0.219, 0.05), (0.25, 0.47), (0, 0.47)
PLATE = (0, 0), (0.3, 0), (0.33, 0.02), (0.5, 0.06), (0.51, 0.075), (0.48, 0.08), (0.3, 0.045), (0, 0.04)


def build():
    start(exposure=0.05)
    world((0.6, 0.72, 0.9), 0.5)
    slab(
        "table",
        12,
        9,
        0.1,
        0.05,
        bump(material("table", (0.70, 0.70, 0.68), 0.42), 300, 0.05, 0.003),
        None,
        (0, 0, -0.05),
    )

    tray = empty(rot=(0, 0, math.radians(-11)))
    red = material("tray", (0.60, 0.075, 0.022), 0.38)
    slab("tray", 4.4, 3.0, 0.06, 0.42, red, tray, (0, 0, 0.03), bevel=0.025)
    ring([(x, y, 0.11) for x, y in outline(4.42, 3.02, 0.43, 20)], 0.055, red, tray)
    app = tablet("cafeteria-run.webp", 700 / 1200, (-0.42, -0.02, 0.105), (0, 0, 0), 2.75, glow=0.95)
    app.parent = tray

    drink = empty((1.72, 0.86, 0.06), parent=tray)
    lathe(GLASS, material("glass of milk", (1, 1, 1), 0.02, 0, Transmission_Weight=1.0, IOR=1.45), drink)
    lathe(MILK, material("milk", (0.86, 0.84, 0.8), 0.35), drink)

    plate = empty((1.62, -0.55, 0.06), parent=tray)
    lathe(PLATE, material("plate", (0.8, 0.8, 0.78), 0.22), plate)
    rye = bump(material("rye", (0.13, 0.06, 0.028), 0.85), 28, 0.8, 0.03)
    tilt = math.radians(4), 0, 0.5
    slab("bread", 0.5, 0.4, 0.09, 0.12, rye, plate, (-0.03, 0.03, 0.09), tilt, bevel=0.03)
    tilt = math.radians(-7), math.radians(6), 1.2
    slab("bread", 0.48, 0.4, 0.09, 0.12, rye, plate, (0.05, -0.05, 0.17), tilt, bevel=0.03)

    area_light((-5.5, -0.2, 4.6), (0, 0, 0), 1.1, 640, (1, 0.9, 0.78))
    area_light((5, -2, 4), (0, 0, 0), 3, 90, (0.7, 0.82, 1))
    camera((0.55, -4.2, 5.3), (0.12, -0.08, 0), 52, 3.5)
    render("cafeteria-simulator")
