"""The camera, the lights and the render itself."""

import math

import bpy
from mathutils import Vector

from .settings import settings
from .shapes import link


def start(size=(1800, 1125), samples=110, exposure=0):
    """Empty scene, ready for a picture of this size."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.render.resolution_x, scene.render.resolution_y = (round(side * settings.quality) for side in size)
    scene.cycles.device = "CPU"
    scene.cycles.samples = max(16, round(samples * settings.quality))
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.03
    scene.cycles.max_bounces = 6
    scene.cycles.use_denoising = True
    scene.cycles.denoiser = "OPENIMAGEDENOISE"
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.look = "AgX - Medium High Contrast"
    scene.view_settings.exposure = exposure
    scene.world = bpy.data.worlds.new("world")
    scene.world.use_nodes = True
    return scene


def world(color, strength):
    """Even light from all sides."""
    nodes = bpy.context.scene.world.node_tree.nodes
    background = nodes.get("Background") or nodes.new("ShaderNodeBackground")
    background.inputs[0].default_value = (*color, 1)
    background.inputs[1].default_value = strength


def aim(loc, target):
    return (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()


def sun(degrees, strength, softness=1.5, color=(1, 0.86, 0.7)):
    lamp = bpy.data.lights.new("sun", "SUN")
    lamp.energy = strength
    lamp.angle = math.radians(softness)
    lamp.color = color
    return link("sun", lamp, rot=[math.radians(angle) for angle in degrees])


def area_light(loc, target, size, power, color=(1, 1, 1)):
    lamp = bpy.data.lights.new("lamp", "AREA")
    lamp.energy = power
    lamp.size = size
    lamp.color = color
    return link("lamp", lamp, loc=loc, rot=aim(loc, target))


def camera(loc, target, lens=50, aperture=None, focus=None):
    lens_data = bpy.data.cameras.new("camera")
    lens_data.lens = lens
    if aperture:
        lens_data.dof.use_dof = True
        lens_data.dof.aperture_fstop = aperture
        lens_data.dof.focus_distance = (Vector(focus or target) - Vector(loc)).length
    bpy.context.scene.camera = link("camera", lens_data, loc=loc, rot=aim(loc, target))


def render(name):
    scene = bpy.context.scene
    scene.render.image_settings.file_format = "PNG"
    scene.render.filepath = str(settings.out / f"{name}.png")
    bpy.ops.render.render(write_still=True)
