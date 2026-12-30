"""The clearing behind the footer: a fox between birches, low sun, and mist added afterwards."""

import math
import random

import bpy
import numpy as np
from PIL import Image

from kit import birch, camera, drifts, ground, render, settings, smooth, snow_material, start, sun
from kit.settings import RENDERS

FOX = RENDERS / "downloads" / "Fox.glb"
FAR = 60  # depth that is white in the depth picture


def land(x, y):
    sides = 0.5 * smooth(3, 12, abs(x))
    return 0.35 * drifts(x, y, 0.16, 3) + 0.06 * drifts(x, y, 0.9, 5) + sides


def plant(dice):
    trunks = [
        (-3.6, 1.6, 0.21),
        (3.9, 0.9, 0.25),
        (-6.4, 3.4, 0.2),
        (6.9, 3.1, 0.18),
        (-2.1, 6.2, 0.15),
        (2.5, 7.4, 0.17),
    ]
    while len(trunks) < 95:
        y = dice.uniform(5, 46)
        x = dice.uniform(-1, 1) * (6 + y * 0.75)
        in_the_way = abs(x - 0.03 * y) < 1.1 + y * 0.02
        if in_the_way or any(math.hypot(a - x, b - y) < 1.3 for a, b, _ in trunks):
            continue
        trunks.append((x, y, dice.uniform(0.1, 0.22)))
    return trunks


def paint_sky():
    """Orange at the horizon to blue above. Returns the background, whose colour the depth pass replaces."""
    tree = bpy.context.scene.world.node_tree
    tree.nodes.clear()
    direction = tree.nodes.new("ShaderNodeTexCoord")
    parts = tree.nodes.new("ShaderNodeSeparateXYZ")
    ramp = tree.nodes.new("ShaderNodeValToRGB")
    background = tree.nodes.new("ShaderNodeBackground")
    output = tree.nodes.new("ShaderNodeOutputWorld")
    stops = ramp.color_ramp.elements
    stops[0].position, stops[0].color = 0, (1, 0.50, 0.24, 1)
    stops[1].position, stops[1].color = 0.42, (0.20, 0.33, 0.60, 1)
    stops.new(0.12).color = (0.98, 0.66, 0.48, 1)
    tree.links.new(direction.outputs["Generated"], parts.inputs[0])
    tree.links.new(parts.outputs["Z"], ramp.inputs[0])
    tree.links.new(ramp.outputs[0], background.inputs[0])
    tree.links.new(background.outputs[0], output.inputs[0])
    return background


def place_fox(x, y):
    bpy.ops.import_scene.gltf(filepath=str(FOX))
    fox = next(o for o in bpy.data.objects if o.type == "ARMATURE")
    fox.animation_data_create()
    looking = next(action for action in bpy.data.actions if action.name.startswith("Survey"))
    fox.animation_data.action = looking
    fox.animation_data.action_slot = looking.slots[0]
    for track in fox.animation_data.nla_tracks:
        track.mute = True
    bpy.context.scene.frame_set(30)
    fox.scale = (0.0085,) * 3
    fox.location = (x, y, land(x, y) - 0.01)
    fox.rotation_mode = "XYZ"
    fox.rotation_euler = (0, 0, math.radians(200))
    for placed in bpy.data.objects:
        if placed.name.startswith("Icosphere"):  # shapes of the bones
            placed.hide_render = True
        elif placed.type == "MESH" and "fox" in placed.name:
            for face in placed.data.polygons:
                face.use_smooth = True
            weld = placed.modifiers.new("weld", "WELD")
            weld.merge_threshold = 0.05
            placed.modifiers.move(len(placed.modifiers) - 1, 0)
            placed.modifiers.new("smooth", "SUBSURF").render_levels = 2


def render_depth(background):
    """The same view as distances: black is here, white is far away."""
    scene = bpy.context.scene
    depth = bpy.data.materials.new("depth")
    depth.use_nodes = True
    tree = depth.node_tree
    tree.nodes.clear()
    view = tree.nodes.new("ShaderNodeCameraData")
    scale = tree.nodes.new("ShaderNodeMapRange")
    scale.inputs["From Max"].default_value = FAR
    light = tree.nodes.new("ShaderNodeEmission")
    output = tree.nodes.new("ShaderNodeOutputMaterial")
    tree.links.new(view.outputs["View Z Depth"], scale.inputs["Value"])
    tree.links.new(scale.outputs[0], light.inputs[0])
    tree.links.new(light.outputs[0], output.inputs[0])
    bpy.context.view_layer.material_override = depth
    scene.world.node_tree.links.remove(background.inputs[0].links[0])
    background.inputs[0].default_value = (1, 1, 1, 1)
    scene.cycles.samples = 24
    scene.cycles.use_denoising = False
    scene.view_settings.view_transform = "Raw"
    scene.view_settings.look = "None"
    scene.view_settings.exposure = 0
    render("sunrise-depth")


def glow(shape, middle_y, width, height):
    """Soft light around the sun, which stands in the middle of the picture."""
    rows, columns = shape
    y, x = np.mgrid[0:rows, 0:columns]
    return np.exp(-(((x / columns - 0.5) / width) ** 2 + ((y / rows - middle_y) / height) ** 2))[..., None]


def add_mist(picture, depth):
    distance = depth[..., None] * FAR
    mist = 1 - np.exp(-np.clip(distance - 9, 0, None) * 0.042)
    near_sun = glow(depth.shape, 0.60, 0.30, 0.34)
    color = np.array([0.93, 0.70, 0.60]) * (1 - near_sun) + np.array([1.0, 0.83, 0.62]) * near_sun
    misty = picture * (1 - mist) + color * mist
    return 1 - (1 - misty) * (1 - 0.26 * near_sun * np.array([1, 0.72, 0.45]))


def turn_to_dusk(picture):
    """Darkens everything but the light between the trees, to sit well under pale text."""
    rows, columns = picture.shape[:2]
    y, x = np.mgrid[0:rows, 0:columns]
    dark = picture**2.1 * np.array([0.40, 0.36, 0.46]) + np.array([0.008, 0.012, 0.022])
    dark += glow((rows, columns), 0.56, 0.22, 0.17) * picture**1.6 * np.array([0.40, 0.20, 0.09])
    dark *= 1 - 0.35 * np.abs(x / columns - 0.5)[..., None] ** 2 * 4
    return dark * (1 - 0.25 * np.clip((y / rows - 0.7) / 0.3, 0, 1)[..., None])


def build():
    start((2200, 1100), 90, exposure=0.15)
    background = paint_sky()
    dice = random.Random(12)
    trunks = plant(dice)

    def drift(x, y):
        """Snow lies higher around the trunks."""
        height = land(x, y)
        for a, b, radius in trunks:
            away = ((x - a) ** 2 + (y - b) ** 2) / (0.12 + radius * 2) ** 2
            if away < 5:
                height += (0.08 + radius * 0.6) * math.exp(-away)
        return height

    ground(110, 440, drift, snow_material(), (0, 34, 0))
    for i, (x, y, radius) in enumerate(trunks):
        lean = dice.uniform(-0.03, 0.03), dice.uniform(-0.02, 0.02)
        birch(x, y, radius, 17, lean, i + 60, land(x, y) - 0.3)
    place_fox(0.75, 6.0)
    sun((83, 0, 181.5), 7, 1.2, (1, 0.55, 0.27))
    camera((0, -4.2, 1.35), (0.1, 8, 1.75), 34, 4, (0.7, 6, 0.6))
    render("sunrise-raw")
    render_depth(background)

    picture = np.asarray(Image.open(settings.out / "sunrise-raw.png").convert("RGB")) / 255
    depth = np.asarray(Image.open(settings.out / "sunrise-depth.png").convert("L")) / 255
    dusk = turn_to_dusk(add_mist(picture, depth))
    Image.fromarray((np.clip(dusk, 0, 1) * 255).astype(np.uint8)).save(settings.out / "sunrise.png")
