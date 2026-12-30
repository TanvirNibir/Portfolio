import math

from .materials import material, screen
from .shapes import empty, panel, slab

BLACK_GLASS = (0.004, 0.004, 0.004)


def phone(picture, ratio, loc, rot, frame=(0.02, 0.021, 0.024), glow=0.9, width=0.72):
    """Phone lying on its back around `loc`. `ratio` is the height of the screenshot divided by its width."""
    group = empty(loc, rot)
    height = width * ratio
    edge = 0.028
    outer = width + edge * 2, height + edge * 2
    slab("body", *outer, 0.082, 0.125, material("metal", frame, 0.32, 1), group, bevel=0.018)
    glass = material("glass", BLACK_GLASS, 0.06)
    slab("glass", outer[0] - 0.022, outer[1] - 0.022, 0.004, 0.115, glass, group, (0, 0, 0.0415), bevel=0.001)
    panel("screen", width, height, 0.095, screen(picture, glow), group, (0, 0, 0.0445))
    buttons = material("buttons", frame, 0.3, 1)
    for y, length in ((0.45, 0.16), (0.2, 0.09)):
        slab("button", 0.012, length, 0.026, 0.005, buttons, group, (outer[0] / 2 + 0.003, y, 0), bevel=0.003)
    return group


def tablet(picture, ratio, loc, rot, width=2.0, frame=(0.03, 0.031, 0.034), glow=0.9):
    group = empty(loc, rot)
    height = width * ratio
    edge = 0.075
    outer = width + edge * 2, height + edge * 2
    slab("body", *outer, 0.07, 0.13, material("tablet", frame, 0.35, 1), group, bevel=0.016)
    glass = material("glass", BLACK_GLASS, 0.06)
    slab("glass", outer[0] - 0.02, outer[1] - 0.02, 0.004, 0.12, glass, group, (0, 0, 0.0355), bevel=0.001)
    panel("screen", width, height, 0.02, screen(picture, glow), group, (0, 0, 0.0385))
    return group


def laptop(picture, ratio, loc, rot, opened=108, width=3.0, color=(0.23, 0.235, 0.24), glow=0.9):
    """Open laptop. The top of its base is at z = 0, and the hinge runs along the back."""
    group = empty(loc, rot)
    depth = width * 0.68
    aluminium = material("aluminium", color, 0.42, 0.25)
    slab("base", width, depth, 0.07, 0.11, aluminium, group, (0, 0, -0.035), bevel=0.012)
    well = material("well", (0.03, 0.03, 0.032), 0.6)
    slab("well", width * 0.9, depth * 0.46, 0.004, 0.03, well, group, (0, depth * 0.17, 0.0005), bevel=0)
    add_keys(group, width, depth)
    pad = material("trackpad", tuple(c * 1.05 for c in color), 0.34, 0.25)
    slab("trackpad", width * 0.4, depth * 0.3, 0.004, 0.03, pad, group, (0, -depth * 0.3, 0.0005), bevel=0)

    lid = empty((0, depth / 2 - 0.01, 0), (math.radians(opened), 0, 0), group)
    lid_height = width * ratio * 0.96 + 0.12
    middle = lid_height / 2
    slab("lid", width, lid_height, 0.045, 0.11, aluminium, lid, (0, middle, -0.022), bevel=0.01)
    bezel = material("bezel", BLACK_GLASS, 0.12)
    slab("bezel", width - 0.03, lid_height - 0.03, 0.004, 0.1, bezel, lid, (0, middle, 0.0015), bevel=0)
    shown = width * 0.955
    panel("screen", shown, shown * ratio, 0.03, screen(picture, glow), lid, (0, middle + 0.012, 0.0045))
    return group


def add_keys(group, width, depth):
    keys = material("keys", (0.012, 0.012, 0.013), 0.55)
    # Widths in each row, as parts of the row. The last row has the space bar.
    rows = [[1 / 14] * 14, [1 / 14] * 14, [1 / 13] * 13, [1 / 12] * 12]
    rows.append([0.07, 0.07, 0.07, 0.09, 0.36, 0.09, 0.08, 0.085, 0.085])
    row_width = width * 0.88
    for number, row in enumerate(rows):
        x = -row_width / 2
        y = depth * (0.34 - number * 0.088)
        for part in row:
            size = row_width * part, depth * 0.074
            place = x + size[0] / 2, y, 0.006
            gap = 0.86 if number < 4 else 0.94
            slab("key", size[0] * gap, size[1], 0.018, 0.014, keys, group, place, bevel=0.004, steps=3)
            x += size[0]
