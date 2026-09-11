"""Fast fix: thin ski grooves + save/export. No per-object depsgraph update."""
import bpy
import os
import math
from mathutils import Vector
from mathutils.bvhtree import BVHTree

BLEND = r"C:\Users\leandro\Documents\jogo infowayduolingo\public\models\environment\glacier\MapRoot_Resort.blend"
GLB = r"C:\Users\leandro\Documents\jogo infowayduolingo\public\models\environment\glacier\resort-map-root.glb"

bpy.ops.wm.open_mainfile(filepath=BLEND)

deck = bpy.data.objects["BLOCK_MountainDeck"]
deps = bpy.context.evaluated_depsgraph_get()
bvh = BVHTree.FromObject(deck.evaluated_get(deps), deps)


def snap(x, y, lift=0.04):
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
    bsdf.inputs["Base Color"].default_value = (0.38, 0.48, 0.58, 1)
    bsdf.inputs["Roughness"].default_value = 0.97

# Mesh local size from first track (shared datablocks often)
sample = next(o for o in bpy.data.objects if o.name.startswith("RR_PisteTrackA_0"))
# Temporarily unit scale to read mesh size via vertices
xs = [v.co.x for v in sample.data.vertices]
ys = [v.co.y for v in sample.data.vertices]
zs = [v.co.z for v in sample.data.vertices]
mx = (max(xs) - min(xs)) or 1.0
my = (max(ys) - min(ys)) or 1.0
mz = (max(zs) - min(zs)) or 1.0
# Desired world size
tx, ty, tz = 0.55, 3.2, 0.07
sx, sy, sz = tx / mx, ty / my, tz / mz
print("mesh_local", round(mx, 3), round(my, 3), round(mz, 3), "-> scale", round(sx, 3), round(sy, 3), round(sz, 3))

fixed = 0
for o in bpy.data.objects:
    if not o.name.startswith("RR_PisteTrack") or o.type != "MESH":
        continue
    o.scale = (sx, sy, sz)
    o.location.z = snap(o.location.x, o.location.y, 0.03)
    o.hide_viewport = False
    o.hide_render = False
    o.hide_set(False)
    if o.data.materials:
        o.data.materials[0] = mat
    else:
        o.data.materials.append(mat)
    fixed += 1

o = bpy.data.objects["RR_PisteTrackA_50"]
print("fixed", fixed, "scale", tuple(round(s, 3) for s in o.scale))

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
