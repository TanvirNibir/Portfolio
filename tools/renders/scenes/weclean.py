"""Two phones lying in the snow, with long birch shadows."""

import math

from kit import birch, camera, drifts, ground, phone, render, smooth, snow_material, start, sun, world

# Middle, turn and length of each phone.
ANDROID = (-0.62, 0.05), math.radians(14), 1.67
IPHONE = (0.55, -0.12), math.radians(-9), 1.62


def distance(x, y, middle, turn, length):
    """Distance to the edge of a phone, negative on the inside."""
    dx, dy = x - middle[0], y - middle[1]
    across = dx * math.cos(turn) + dy * math.sin(turn)
    along = -dx * math.sin(turn) + dy * math.cos(turn)
    return max(abs(across) - 0.78 / 2, abs(along) - length / 2)


def snow(x, y):
    height = 0.16 * drifts(x, y, 0.35) + 0.05 * drifts(x, y, 1.3, 3) + 0.012 * drifts(x, y, 6, 9)
    for place in (ANDROID, IPHONE):
        # The phones have sunk in a little and pushed up a rim.
        d = distance(x, y, *place)
        height = height * smooth(-0.02, 0.5, d) - 0.075 * (1 - smooth(-0.03, 0.05, d))
        height += 0.035 * math.exp(-(((d - 0.09) / 0.06) ** 2))
    return height


def build():
    start(exposure=-0.1)
    world((0.32, 0.45, 0.72), 0.55)
    ground(16, 700, snow, snow_material())
    tilt = math.radians(2), math.radians(-2), ANDROID[1]
    phone("weclean/areas-android.webp", 1212 / 540, (*ANDROID[0], 0), tilt, (0.018, 0.02, 0.022), 1.0)
    tilt = math.radians(-1), math.radians(2.5), IPHONE[1]
    phone("weclean/keys-ios.webp", 1174 / 540, (*IPHONE[0], 0), tilt, (0.42, 0.42, 0.43), 1.0)

    # These trunks stand outside the picture. Only their shadows are seen.
    trunks = (-5.2, 2.2, 0.17), (-6.4, -0.4, 0.13), (-4.6, 4.2, 0.2), (-7.5, 1.1, 0.22), (-5.8, -2.6, 0.12)
    for i, (x, y, radius) in enumerate(trunks):
        birch(x, y, radius, 9, (0.02 * i, 0.01), i)
    sun((0, -66, -14), 5.5, 0.9, (1, 0.74, 0.5))
    camera((0.05, -3.35, 3.9), (0, -0.06, -0.02), 52, 2.8)
    render("weclean")
