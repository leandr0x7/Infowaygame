"""Etapa 21 — snowcats mid-route laterais + realce material pista corduroy."""
import bpy
import math
import os
from mathutils import Vector
from mathutils.bvhtree import BVHTree

BLEND = r"C:\Users\leandro\Documents\jogo infowayduolingo\public\models\environment\glacier\MapRoot_Resort.blend"
GLB = r"C:\Users\leandro\Documents\jogo infowayduolingo\public\models\environment\glacier\resort-map-root.glb"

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


def ensure_col(name):
    c = bpy.data.collections.get(name)
    if not c:
        c = bpy.data.collections.new(name)
        bpy.context.scene.collection.children.link(c)
    return c


def unlink_all(o):
    for c in list(o.users_collection):
        c.objects.unlink(o)


# clear previous etapa21 cats
for o in list(bpy.data.objects):
    if o.name.startswith("RE_GroomCat_"):
        me = o.data if o.type == "MESH" else None
        bpy.data.objects.remove(o, do_unlink=True)
        if me and me.users == 0:
            bpy.data.meshes.remove(me)

col = ensure_col("COL_ZONE_GROOM")
tpl = (
    bpy.data.objects.get("Master_Snowcat")
    or bpy.data.objects.get("RB_Snowcat")
    or bpy.data.objects.get("RS_Snowcat")
    or bpy.data.objects.get("RT_Snowcat_0")
)
if not tpl:
    raise RuntimeError("no snowcat template")

# Mid-route laterals (fora do eixo |x|>=18), Y down the mountain
spots = [
    (22.0, 40.0, math.radians(-20)),
    (-24.0, -20.0, math.radians(25)),
    (26.0, -100.0, math.radians(-35)),
    (-22.0, -180.0, math.radians(15)),
    (24.0, -260.0, math.radians(-10)),
]
for i, (x, y, rz) in enumerate(spots):
    o = tpl.copy()
    if tpl.type == "MESH" and tpl.data:
        o.data = tpl.data.copy()
    o.name = f"RE_GroomCat_{i}"
    unlink_all(o)
    col.objects.link(o)
    o.location = Vector((x, y, snap(x, y, 0.06)))
    o.rotation_euler = (0.0, 0.0, rz)
    o.scale = Vector((1.05, 1.05, 1.05))
    o.hide_set(False)
    o.hide_viewport = False
    o.hide_render = False

# Brighten piste track materials (corduroy grooves already in RR_PisteTrack*)
mat = bpy.data.materials.get("RE_CorduroyMat")
if not mat:
    mat = bpy.data.materials.new("RE_CorduroyMat")
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = (0.78, 0.86, 0.94, 1)
        bsdf.inputs["Roughness"].default_value = 0.88

n_tracks = 0
for o in bpy.data.objects:
    if not o.name.startswith("RR_PisteTrack"):
        continue
    if o.type != "MESH" or not o.data:
        continue
    # slight lift so grooves read above deck
    o.location.z = snap(o.location.x, o.location.y, 0.04)
    if o.data.materials:
        o.data.materials[0] = mat
    else:
        o.data.materials.append(mat)
    n_tracks += 1

# Zone empty
for name in ("ZONE_GROOM_MID",):
    if name in bpy.data.objects:
        bpy.data.objects.remove(bpy.data.objects[name], do_unlink=True)
z = bpy.data.objects.new("ZONE_GROOM_MID", None)
z.empty_display_type = "PLAIN_AXES"
z.empty_display_size = 4
z.location = Vector((0.0, -80.0, snap(0.0, -80.0, 1.0)))
unlink_all(z)
col.objects.link(z)

print("groomcats", sum(1 for o in bpy.data.objects if o.name.startswith("RE_GroomCat_")))
print("tracks_mat", n_tracks)

bpy.ops.wm.save_as_mainfile(filepath=BLEND)
bpy.ops.object.select_all(action="DESELECT")
n = 0
for o in bpy.data.objects:
    if o.type not in ("MESH", "EMPTY"):
        continue
    if o.hide_viewport or o.hide_render:
        continue
    if any("STASH" in c.name for c in o.users_collection):
        continue
    if "ExportTmp" in o.name or o.name.startswith("Master_"):
        continue
    o.select_set(True)
    n += 1
bpy.ops.export_scene.gltf(
    filepath=GLB,
    use_selection=True,
    export_format="GLB",
    export_apply=True,
    export_yup=True,
    export_animations=False,
)
print("export", n, "glb", os.path.getsize(GLB))
