"""Renders the pictures of the site to out/.

python render.py                          everything, a few hours without a fast processor
python render.py weclean mailbox          only these
python render.py weclean --quality 0.3    a quick, small preview
"""

import argparse
import importlib
from pathlib import Path

from kit import settings

SCENES = sorted(file.stem for file in (Path(__file__).parent / "scenes").glob("[!_]*.py"))

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Renders the pictures of the site.")
    parser.add_argument("scenes", nargs="*", help=f"any of: {', '.join(SCENES)}")
    parser.add_argument("--quality", type=float, default=1.0, help="1 is full size, 0.3 a quick preview")
    chosen = parser.parse_args()
    unknown = set(chosen.scenes) - set(SCENES)
    if unknown:
        parser.error(f"unknown: {', '.join(unknown)}. Choose from: {', '.join(SCENES)}")

    settings.quality = chosen.quality
    settings.out.mkdir(exist_ok=True)
    for name in chosen.scenes or SCENES:
        print(f"Rendering {name}")
        importlib.import_module(f"scenes.{name}").build()
