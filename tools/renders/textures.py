"""Draws the birch bark and the fine grain of the snow. Both repeat without a seam.

python textures.py
"""

import numpy as np
from kit.settings import settings
from PIL import Image

WIDTH, HEIGHT = 1024, 2048
dice = np.random.default_rng(5)


def noise(across, down, size=(HEIGHT, WIDTH)):
    """Seamless noise with details of about this many pixels, with a mean of 0 and a spread of 1."""
    y = np.fft.fftfreq(size[0])[:, None]
    x = np.fft.rfftfreq(size[1])[None]
    blur = np.exp(-2 * np.pi**2 * ((x * across) ** 2 + (y * down) ** 2))
    made = np.fft.irfft2(np.fft.rfft2(dice.standard_normal(size)) * blur, size)
    return (made - made.mean()) / made.std()


def step(low, high, x):
    t = np.clip((x - low) / (high - low), 0, 1)
    return t * t * (3 - 2 * t)


def knots():
    """Dark eyes where branches used to be, each with a wide moustache."""
    dark = np.zeros((HEIGHT, WIDTH))
    y, x = np.mgrid[0:HEIGHT, 0:WIDTH]
    for _ in range(9):
        middle_x, middle_y = dice.uniform(0, WIDTH), dice.uniform(0, HEIGHT)
        size = dice.uniform(28, 70)
        dx = (x - middle_x + WIDTH / 2) % WIDTH - WIDTH / 2
        dy = (y - middle_y + HEIGHT / 2) % HEIGHT - HEIGHT / 2
        eye = np.hypot(dx / (size * 1.35), (dy + np.abs(dx) * 0.35) / (size * 0.5))
        eye += 0.16 * noise(8, 5) + 0.1 * noise(3, 3)
        dark = np.maximum(dark, 1 - step(0.75, 1.1, eye))
        moustache = np.hypot(dx / (size * 2.9), (dy + np.abs(dx) * 0.55 + size * 0.1) / (size * 0.16))
        moustache += 0.2 * noise(8, 3)
        dark = np.maximum(dark, 0.85 * (1 - step(0.7, 1.1, moustache)))
    return dark


def bark():
    tone = (
        0.80 + 0.055 * noise(90, 60) + 0.035 * noise(60, 6) + 0.022 * noise(10, 2) + 0.015 * noise(1.5, 1.5)
    )
    warm = step(-0.5, 2.2, noise(110, 70))
    white = np.stack([tone, tone * (0.975 - 0.05 * warm), tone * (0.94 - 0.13 * warm)], -1)
    dashes = step(1.15, 1.75, noise(26, 2.1) + 0.55 * noise(120, 90))
    fine_lines = step(1.7, 2.3, noise(9, 1.1)) * 0.7
    marks = [dashes, fine_lines, knots(), step(1.5, 2.1, noise(34, 17) + 0.4 * noise(6, 5))]
    dark = np.clip(np.maximum.reduce(marks), 0, 1)[..., None]
    ink = np.array([0.085, 0.072, 0.064]) * (1 + 0.35 * noise(3, 2)[..., None])
    return white * (1 - dark) + ink * dark


def snow():
    size = 512, 512
    return 0.5 + 0.12 * noise(6, 6, size) + 0.1 * noise(2, 2, size) + 0.08 * noise(20, 20, size)


def picture(values):
    return Image.fromarray((np.clip(values, 0, 1) * 255).astype(np.uint8))


if __name__ == "__main__":
    settings.out.mkdir(exist_ok=True)
    picture(bark()).resize((512, 1024), Image.LANCZOS).save(settings.out / "bark.png")
    picture(snow()).save(settings.out / "snow-bump.png")
