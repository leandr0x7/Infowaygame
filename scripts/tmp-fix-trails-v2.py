"""Verify trail dims; force correct thin scale; camera look-at deck mid."""
import bpy
import os
import math
from mathutils import Vector, Matrix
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


# Target world size for a trail segment: ~0.55 wide, ~3.2 long, ~0.08 tall
TARGET = Vector((0.55, 3.2, 0.08))

mat = bpy.data.materials.get("RE_SkiTrailMat")
if not mat:
    mat = bpy.data.materials.new("RE_SkiTrailMat")
mat.use_nodes = True
bsdf = mat.node_tree.nodes.get("Principled BSDF")
if bsdf:
    bsdf.inputs["Base Color"].default_value = (0.38, 0.48, 0.58, 1)
    bsdf.inputs["Roughness"].default_value = 0.97

fixed = 0
for o in bpy.data.objects:
    if not o.name.startswith("RR_PisteTrack") or o.type != "MESH":
        continue
    # Normalize scale from current mesh local bounds
    o.scale = (1, 1, 1)
    bpy.context.view_layer.update()
    # local bound size
    bb = [Vector(c) for c in o.bound_box]
    sx = max(abs(v.x) for v in bb) * 2 or 1
    sy = max(abs(v.y) for v in bb) * 2 or 1
    sz = max(abs(v.z) for v in bb) * 2 or 1
    o.scale = Vector((TARGET.x / sx, TARGET.y / sy, TARGET.z / sz))
    o.location.z = snap(o.location.x, o.location.y, 0.03)
    o.hide_viewport = False
    o.hide_render = False
    o.hide_set(False)
    if o.data.materials:
        o.data.materials[0] = mat
    else:
        o.data.materials.append(mat)
    fixed += 1

bpy.context.view_layer.update()
o = bpy.data.objects.get("RR_PisteTrackA_50")
print(
    "fixed",
    fixed,
    "scale",
    tuple(round(s, 3) for s in o.scale),
    "dim",
    tuple(round(d, 3) for d in o.dimensions),
)

# Camera look at mid deck from above-side
mid = Vector((5, -100, 40))
cam = bpy.data.objects.get("Camera")
if not cam:
    cam = bpy.data.objects.new("Camera", bpy.data.cameras.new("Camera"))
    bpy.context.scene.collection.objects.link(cam)
cam.location = Vector((60, -220, 160))
direction = mid - cam.location
rot = direction.to_track_quat("-Z", "Y")
cam.rotation_euler = rot.to_euler()
bpy.context.scene.camera = cam
bpy.context.scene.render.filepath = PREVIEW
bpy.context.scene.render.resolution_x = 1280
bpy.context.scene.render.resolution_y = 720
# EEVEE needs world; ensure not empty
if not bpy.context.scene.world:
    bpy.context.scene.world = bpy.data.worlds.new("World")
bpy.ops.render.render(write_still=True)
print("preview", os.path.getsize(PREVIEW) if os.path.exists(PREVIEW) else 0)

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
