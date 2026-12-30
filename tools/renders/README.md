# Pictures and models

Every cover, the mailbox, the clearing behind the footer, the bark of the birches and the objects in the forest are made by these scripts. They show the real screenshots from `public/images/projects`. So when an app gets a new look, replace the screenshot, render again, and the cover is up to date.

You only need this to change pictures. The site itself doesn’t use it.

## Set up

Blender comes as a Python package, so there is nothing else to install. This version needs Python 3.13.

```bash
cd tools/renders
python3.13 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

The clearing has a fox in it. For that scene, download [Fox.glb](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/Fox) into `downloads/`.

## Render

```bash
python render.py weclean --quality 0.3    # a quick preview in out/
python render.py weclean                  # full size
python publish.py weclean                 # out/ to public/images, in all sizes
```

Without a name, `render.py` renders everything. That takes a while, as it only uses the processor.

`python textures.py` draws the bark and the grain of the snow, also into `out/`.

## Models

```bash
python models.py weclean
npx @gltf-transform/cli optimize out/models/weclean.glb ../../public/models/weclean.glb \
  --compress meshopt --prune-attributes false --palette false \
  --flatten false --join false --instance false --simplify false
```

The second step makes the files several times smaller. The options keep the names of the screens, which the site uses to load the right screenshot. The fox went through the same step.

## Files

| File          | What it does                                                    |
| :------------ | :-------------------------------------------------------------- |
| `render.py`   | Renders scenes to `out/`                                        |
| `publish.py`  | Resizes and compresses the results for the site                 |
| `models.py`   | Builds the objects of the forest                                |
| `textures.py` | Draws bark and snow                                             |
| `scenes/`     | One file per picture                                            |
| `kit/`        | What scenes are made of: phones, laptops, birches, snow, lights |

## A new cover

Start from the scene that is closest to what you want.

```python
"""A phone on a wooden table."""

from kit import area_light, camera, phone, render, slab, start, wood, world


def build():
    start()
    world((0.5, 0.6, 0.75), 0.4)
    table = wood((0.20, 0.11, 0.055), (0.42, 0.26, 0.14))
    slab("table", 14, 10, 0.1, 0.05, table, loc=(0, 0, -0.05))
    phone("northwind-home.webp", 2340 / 1080, (0, 0, 0.05), (0, 0, 0.2))
    area_light((-4, 1, 4), (0, 0, 0), 1, 400, (1, 0.85, 0.65))
    camera((0, -4, 4), (0, 0, 0), 52, 2.8)
    render("northwind")
```

Save it as `scenes/northwind.py`, add the name to `COVERS` in `publish.py`, and an object to `MODELS` in `models.py`.

What makes these look real:

- One warm light from the side and a weak, cool one opposite
- Something to anchor the scale, like a cup
- A little depth of field, focused on the screen
- Slight turns. Nothing on a real table is perfectly straight

Run `black .` and `ruff check .` before committing.
