from dataclasses import dataclass
from pathlib import Path

RENDERS = Path(__file__).resolve().parent.parent
PUBLIC = RENDERS.parent.parent / "public"


@dataclass
class Settings:
    out: Path = RENDERS / "out"
    screens: Path = PUBLIC / "images" / "projects"  # the real screenshots, shown on every device
    quality: float = 1.0  # scale of the picture and of the number of samples
    light: bool = False  # simpler shapes, for models that are loaded by a browser


settings = Settings()
