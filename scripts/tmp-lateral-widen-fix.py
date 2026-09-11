"""Fix L1: widen deck X properly (local verts) + peaks; re-push if needed."""
import bpy
import os
from mathutils import Vector
from mathutils.bvhtree import BVHTree

BLEND = r"C:\Users\leandro\Documents\jogo infowayduolingo\public\models\environment\glacier\MapRoot_Resort.blend"
GLB = r"C:\Users\leandro\Documents\jogo infowayduolingo\public\models\environment\glacier\resort-map-root.glb"
SCALE_X = 1.20
MARKER = "INFO_ICE_WIDEN_X_120"
MARKER2 = "INFO_ICE_WIDEN_X_120_DECK"

bpy.ops.wm.open_mainfile(filepath=BLEND)

deck = bpy.data.objects["BLOCK_MountainDeck"]
bb = [deck.matrix_world @ Vector(c) for c in deck.bound_box]
print(f"open spanX={max(v.x for v in bb)-min(v.x for v in bb):.2f}")

if bpy.data.objects.get(MARKER2):
    print("DECK_ALREADY_FIXED")
else:
    me = deck.data
    if me.users > 1:
        deck.data = me.copy()
        me = deck.data
    # Direct local X scale (deck at origin, identity)
    for v in me.vertices:
        v.co.x *= SCALE_X
    me.update()
    # Force bound box refresh
    bpy.context.view_layer.update()

    for o in list(bpy.data.objects):
        if o.type != "MESH" or not o.data:
            continue
        if not (
            o.name.startswith("BLOCK_Peak")
            or o.name.startswith("Peak_")
            or o.name.startswith("FAR_Peak")
            or o.name.startswith("BLOCK_Cliff")
        ):
            continue
        me2 = o.data
        if me2.users > 1:
            o.data = me2.copy()
            me2 = o.data
        # Scale local X relative to object origin, then also ensure world span grows
        for v in me2.vertices:
            v.co.x *= SCALE_X
        me2.update()

    empty = bpy.data.objects.new(MARKER2, None)
    bpy.context.scene.collection.objects.link(empty)
    empty.location = Vector((0.0, 140.0, 92.0))
    bpy.ops.wm.save_as_mainfile(filepath=BLEND)

bb2 = [deck.matrix_world @ Vector(c) for c in deck.bound_box]
xs = [v.x for v in bb2]
print(f"deck spanX={max(xs)-min(xs):.2f} X[{min(xs):.2f}..{max(xs):.2f}]")

deps = bpy.context.evaluated_depsgraph_get()
bvh = BVHTree.FromObject(deck.evaluated_get(deps), deps)


def snap(x, y, lift=0.04):
    hit = bvh.ray_cast(Vector((x, y, 250)), Vector((0, 0, -1)))
    if hit[0] is not None:
        return hit[0].z + lift
    n = bvh.find_nearest(Vector((x, y, 0)))
    return (n[0].z + lift) if n[0] else None


for o in bpy.data.objects:
    if o.type != "MESH":
        continue
    if not any(o.name.startswith(p) for p in ("RR_", "RE_", "RT_", "RB_", "RL_Pylon", "NPC_", "RI_")):
        continue
    w = o.matrix_world.translation
    z = snap(w.x, w.y)
    if z is None:
        continue
    if not o.parent:
        o.location.z = z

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
    if "ExportTmp" in o.name or o.name.startswith("Master_") or o.name.startswith("INFO_ICE_"):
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
print("export", n, os.path.getsize(GLB))
print("FIX_DONE")
