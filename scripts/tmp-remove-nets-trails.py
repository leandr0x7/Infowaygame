"""Remove protection nets; keep piste tracks as the path (others already passed)."""
import bpy
import os
from mathutils import Vector
from mathutils.bvhtree import BVHTree

BLEND = r"C:\Users\leandro\Documents\jogo infowayduolingo\public\models\environment\glacier\MapRoot_Resort.blend"
GLB = r"C:\Users\leandro\Documents\jogo infowayduolingo\public\models\environment\glacier\resort-map-root.glb"

bpy.ops.wm.open_mainfile(filepath=BLEND)


def is_protection_net(name: str) -> bool:
    n = name
    # Redes B/A, safety, alt/ridge nets, RR_Net — NÃO cercas de madeira de penhasco
    if "CliffFence" in n or "RidgeFence" in n or "FenceWood" in n:
        return False
    keys = (
        "BNet",
        "ANet",
        "NetB",
        "NetA",
        "SafetyNet",
        "RR_Net",
        "AltNet",
        "Alt2Net",
        "RidgeNet",
        "RidgeANet",
    )
    return any(k in n for k in keys)


def ensure_col(name):
    c = bpy.data.collections.get(name)
    if not c:
        c = bpy.data.collections.new(name)
        bpy.context.scene.collection.children.link(c)
    return c


stash = ensure_col("COL_NETS_STASH")
stash.hide_viewport = True
stash.hide_render = True
stash.hide_select = True

moved = 0
for o in list(bpy.data.objects):
    if not is_protection_net(o.name):
        continue
    for c in list(o.users_collection):
        c.objects.unlink(o)
    if o.name not in stash.objects:
        stash.objects.link(o)
    o.hide_viewport = True
    o.hide_render = True
    o.hide_set(True)
    moved += 1

# Also hide empty net collections
for cname in (
    "COL_RESORT_ANET",
    "COL_RESORT_BNET",
    "COL_ROUTE_SCALE_FILL",
):
    c = bpy.data.collections.get(cname)
    if c:
        c.hide_viewport = True
        c.hide_render = True

print("nets_stashed", moved)

# —— Reforçar rastros de pista (como outros já passaram) ——
deck = bpy.data.objects.get("BLOCK_MountainDeck")
deps = bpy.context.evaluated_depsgraph_get()
bvh = BVHTree.FromObject(deck.evaluated_get(deps), deps) if deck else None


def snap(x, y, lift=0.035):
    if not bvh:
        return 0.0
    hit = bvh.ray_cast(Vector((x, y, 200)), Vector((0, 0, -1)))
    if hit[0] is not None:
        return hit[0].z + lift
    n = bvh.find_nearest(Vector((x, y, 0)))
    return (n[0].z + lift) if n[0] else 0.0


# Material: sulco escurecido de rastro (não rede)
mat = bpy.data.materials.get("RE_SkiTrailMat")
if not mat:
    mat = bpy.data.materials.new("RE_SkiTrailMat")
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = (0.55, 0.64, 0.74, 1)
        bsdf.inputs["Roughness"].default_value = 0.95

tracks = [o for o in bpy.data.objects if o.name.startswith("RR_PisteTrack")]
for o in tracks:
    if o.type != "MESH":
        continue
    o.hide_viewport = False
    o.hide_render = False
    o.hide_set(False)
    o.location.z = snap(o.location.x, o.location.y, 0.045)
    # um pouco mais largo visualmente
    sx, sy, sz = o.scale
    o.scale = (max(sx, 1.0) * 1.35, sy, max(sz, 1.0) * 1.15)
    if o.data.materials:
        o.data.materials[0] = mat
    else:
        o.data.materials.append(mat)

print("piste_tracks", len(tracks))

bpy.ops.wm.save_as_mainfile(filepath=BLEND)

# Export (skip hidden / STASH)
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
