"""Fix piste tracks: flat grooves (not walls) + overview preview."""
import bpy
import os
import math
from mathutils import Vector
from mathutils.bvhtree import BVHTree

BLEND = r"C:\Users\leandro\Documents\jogo infowayduolingo\public\models\environment\glacier\MapRoot_Resort.blend"
GLB = r"C:\Users\leandro\Documents\jogo infowayduolingo\public\models\environment\glacier\resort-map-root.glb"
PREVIEW = r"C:\Users\leandro\Documents\jogo infowayduolingo\docs\refs\snowboard\escala-pass\no-nets-trails-preview.png"

bpy.ops.wm.open_mainfile(filepath=BLEND)

deck = bpy.data.objects["BLOCK_MountainDeck"]
deps = bpy.context.evaluated_depsgraph_get()
bvh = BVHTree.FromObject(deck.evaluated_get(deps), deps)


def snap(x, y, lift=0.05):
    hit = bvh.ray_cast(Vector((x, y, 200)), Vector((0, 0, -1)))
    if hit[0] is not None:
        return hit[0].z + lift
    n = bvh.find_nearest(Vector((x, y, 0)))
    return (n[0].z + lift) if n[0] else 0.0


mat = bpy.data.materials.get("RE_SkiTrailMat")
if not mat:
    mat = bpy.data.materials.new("RE_SkiTrailMat")
mat.use_nodes = True
bsdf = mat.node_tree.nodes.get("Principled BSDF")
if bsdf:
    bsdf.inputs["Base Color"].default_value = (0.42, 0.52, 0.62, 1)
    bsdf.inputs["Roughness"].default_value = 0.97

fixed = 0
for o in bpy.data.objects:
    if not o.name.startswith("RR_PisteTrack") or o.type != "MESH":
        continue
    # sulco no chão — NÃO muro
    o.scale = (1.85, 1.0, 0.18)
    o.location.z = snap(o.location.x, o.location.y, 0.04)
    o.hide_viewport = False
    o.hide_render = False
    o.hide_set(False)
    if o.data.materials:
        o.data.materials[0] = mat
    else:
        o.data.materials.append(mat)
    fixed += 1

o = bpy.data.objects.get("RR_PisteTrackA_50")
print(
    "fixed",
    fixed,
    "dim",
    tuple(round(d, 2) for d in o.dimensions) if o else None,
)

# Overview
if "Camera" not in bpy.data.objects:
    cam_data = bpy.data.cameras.new("Camera")
    cam = bpy.data.objects.new("Camera", cam_data)
    bpy.context.scene.collection.objects.link(cam)
else:
    cam = bpy.data.objects["Camera"]
cam.location = Vector((20, -140, 140))
cam.rotation_euler = (math.radians(50), 0, math.radians(12))
bpy.context.scene.camera = cam
bpy.context.scene.render.filepath = PREVIEW
bpy.context.scene.render.resolution_x = 1280
bpy.context.scene.render.resolution_y = 720
bpy.ops.render.render(write_still=True)
print("preview", os.path.exists(PREVIEW))

bpy.ops.wm.save_as_mainfile(filepath=BLEND)

bpy.ops.object.select_all(action="DESELECT")
n = 0
for obj in bpy.data.objects:
    if obj.type not in ("MESH", "EMPTY"):
        continue
    if obj.hide_viewport or obj.hide_render:
        continue
    if any("STASH" in c.name for c in obj.users_collection):
        continue
    if "ExportTmp" in obj.name or obj.name.startswith("Master_"):
        continue
    obj.select_set(True)
    n += 1
bpy.ops.export_scene.gltf(
    filepath=GLB,
    use_selection=True,
    export_format="GLB",
    export_apply=True,
    export_yup=True,
    export_animations=False,
)
print("export", n, os.path.getsize(GLB))
print(
    "nets",
    sum(
        1
        for x in bpy.data.objects
        if any(k in x.name for k in ("BNet", "ANet", "AltNet", "RidgeNet", "SafetyNet", "RR_Net"))
    ),
)
