import bpy

from .settings import settings


def material(name, color, roughness=0.5, metallic=0, **inputs):
    """Principled material. Other inputs are named like in Blender, with underscores for spaces."""
    made = bpy.data.materials.new(name)
    made.use_nodes = True
    shader = made.node_tree.nodes["Principled BSDF"]
    shader.inputs["Base Color"].default_value = (*color, 1)
    shader.inputs["Roughness"].default_value = roughness
    shader.inputs["Metallic"].default_value = metallic
    for key, value in inputs.items():
        shader.inputs[key.replace("_", " ")].default_value = value
    return made


def bump(made, scale, strength, distance=0.01, detail=8):
    """Adds fine unevenness to a material."""
    tree = made.node_tree
    position = tree.nodes.new("ShaderNodeTexCoord")
    grain = tree.nodes.new("ShaderNodeTexNoise")
    grain.inputs["Scale"].default_value = scale
    grain.inputs["Detail"].default_value = detail
    height = tree.nodes.new("ShaderNodeBump")
    height.inputs["Strength"].default_value = strength
    height.inputs["Distance"].default_value = distance
    tree.links.new(position.outputs["Object"], grain.inputs["Vector"])
    tree.links.new(grain.outputs[0], height.inputs["Height"])
    tree.links.new(height.outputs[0], tree.nodes["Principled BSDF"].inputs["Normal"])
    return made


def screen(picture, glow=0.9):
    """Lit display with a screenshot. For the browser, its name says which one to load."""
    if settings.light:
        # The colour is not used. It only keeps the optimizer from merging two screens into one.
        unique = (sum(map(ord, picture)) % 97) / 97
        return material(f"screen:{picture}", (unique, 0, 0), 0.12)

    made = material(f"screen {picture}", (0.004, 0.004, 0.004), 0.08, Emission_Strength=glow)
    tree = made.node_tree
    image = tree.nodes.new("ShaderNodeTexImage")
    image.image = bpy.data.images.load(str(settings.screens / picture))
    image.extension = "EXTEND"
    tree.links.new(image.outputs[0], tree.nodes["Principled BSDF"].inputs["Emission Color"])
    return made


def wood(dark, light, scale=1, roughness=0.45, angle=0):
    made = material("wood", dark, roughness)
    tree = made.node_tree
    shader = tree.nodes["Principled BSDF"]
    position = tree.nodes.new("ShaderNodeTexCoord")
    stretch = tree.nodes.new("ShaderNodeMapping")
    stretch.inputs["Scale"].default_value = (0.35 * scale, 5 * scale, 1)
    stretch.inputs["Rotation"].default_value = (0, 0, angle)
    grain = tree.nodes.new("ShaderNodeTexNoise")
    grain.inputs["Scale"].default_value = 2.2
    grain.inputs["Detail"].default_value = 12
    grain.inputs["Distortion"].default_value = 0.7
    colors = tree.nodes.new("ShaderNodeValToRGB")
    first, last = colors.color_ramp.elements
    first.position, first.color = 0.3, (*dark, 1)
    last.position, last.color = 0.72, (*light, 1)
    height = tree.nodes.new("ShaderNodeBump")
    height.inputs["Strength"].default_value = 0.12
    height.inputs["Distance"].default_value = 0.01
    tree.links.new(position.outputs["Object"], stretch.inputs[0])
    tree.links.new(stretch.outputs[0], grain.inputs["Vector"])
    tree.links.new(grain.outputs[0], colors.inputs[0])
    tree.links.new(colors.outputs[0], shader.inputs["Base Color"])
    tree.links.new(grain.outputs[0], height.inputs["Height"])
    tree.links.new(height.outputs[0], shader.inputs["Normal"])
    return made
