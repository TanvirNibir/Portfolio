"""Turns the full size pictures in out/ into the files of the site, in public/images.

python publish.py           everything that is in out/
python publish.py weclean   only this
"""

import sys

from kit.settings import PUBLIC, settings
from PIL import Image, ImageOps

IMAGES = PUBLIC / "images"
COVERS = "weclean", "metroeval", "opensound", "cafeteria-simulator", "bookish", "coffee-machine"

# Picture: every file made from it, with its size and quality.
FILES = {
    "mailbox-down": [("mailbox-down.webp", (1200, 1500), 80)],
    "mailbox-up": [("mailbox-up.webp", (1200, 1500), 80)],
    "sunrise": [("sunrise.webp", (2200, 1100), 80), ("sunrise-small.webp", (1000, 500), 78)],
    "bark": [("bark.webp", (512, 1024), 78)],
    "snow-bump": [("snow-bump.webp", (512, 512), 70)],
}
for cover in COVERS:
    FILES[cover] = [
        (f"covers/{cover}.webp", (1800, 1125), 80),
        (f"covers/small/{cover}.webp", (900, 562), 78),
        (f"covers/preview/{cover}.jpg", (1200, 630), 84),  # for links in chats, which can't all show WebP
    ]

if __name__ == "__main__":
    for name in sys.argv[1:] or FILES:
        source = settings.out / f"{name}.png"
        if not source.exists():
            print(f"{name}: not rendered yet")
            continue
        picture = Image.open(source)
        if picture.width < FILES[name][0][1][0]:
            print(f"{name}: skipped, this is only a preview of {picture.width} pixels wide")
            continue
        if picture.mode != "L":
            picture = picture.convert("RGB")
        for file, size, quality in FILES[name]:
            ImageOps.fit(picture, size, Image.LANCZOS).save(IMAGES / file, quality=quality)
            print(f"{name}: {file}")
