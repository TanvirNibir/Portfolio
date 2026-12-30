"""Headphones in the snow at dusk."""

import math

from kit import (
    area_light, birch, camera, drifts, ground, headphones, render, smooth, snow_material, start, world,
)  # fmt: skip

TRUNKS = (
    (-3.4, 3.6, 0.24), (-1.2, 5.4, 0.2), (1.6, 4.4, 0.27), (3.7, 6, 0.22), (5, 3.8, 0.25),
    (-5.6, 6.5, 0.28), (0.4, 8, 0.24), (-2.6, 8.5, 0.2), (6.5, 8, 0.26),
)  # fmt: skip


def snow(x, y):
    away = math.hypot(x, y)
    rim = 0.09 * math.exp(-(((away - 1.7) / 0.6) ** 2))
    return -0.5 + 0.2 * drifts(x, y, 0.4, 2) * smooth(0.6, 3, away) + 0.03 * drifts(x, y, 2.4, 4) + rim


def build():
    start(exposure=0.1)
    world((0.05, 0.07, 0.11), 0.5)
    headphones()
    ground(18, 600, snow, snow_material())
    for i, (x, y, radius) in enumerate(TRUNKS):
        birch(x, y, radius, 12, (0.012 * (i % 3 - 1), 0), i + 20, -0.9)
    area_light((3.6, -1.2, 2.6), (0, 0, 0), 0.7, 260, (1, 0.80, 0.6))
    area_light((-3.5, 2.5, 2.2), (0, 0, 0), 1.8, 110, (0.45, 0.62, 1))
    area_light((0, 14, 5), (0, 3, 0.5), 9, 900, (0.5, 0.65, 0.95))
    camera((0.35, -6.6, 1.7), (0, 0, 0.42), 52, 1.8, (0.2, -0.5, 0.1))
    render("opensound")
