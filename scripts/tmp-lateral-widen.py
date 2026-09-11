"""L1–L2: alargar face X ×1.20 + empurrar laterais; reexport GLB."""
import bpy
import os
from mathutils import Vector
from mathutils.bvhtree import BVHTree

BLEND = r"C:\Users\leandro\Documents\jogo infowayduolingo\public\models\environment\glacier\MapRoot_Resort.blend"
GLB = r"C:\Users\leandro\Documents\jogo infowayduolingo\public\models\environment\glacier\resort-map-root.glb"

SCALE_X = 1.20
MARKER = "INFO_ICE_WIDEN_X_120"
# Não mexer no eixo limpo
AXIS_KEEP = 8.0

bpy.ops.wm.open_mainfile(filepath=BLEND)

if bpy.data.objects.get(MARKER):
    print("ALREADY_WIDENED — skip L1/L2 mesh stretch")
else:
    deck = bpy.data.objects["BLOCK_MountainDeck"]
    bb = [deck.matrix_world @ Vector(c) for c in deck.bound_box]
    xs = [v.x for v in bb]
    print(f"before spanX={max(xs)-min(xs):.2f} X[{min(xs):.2f}..{max(xs):.2f}]")

    me = deck.data
    if me.users > 1:
        deck.data = me.copy()
        me = deck.data
    inv = deck.matrix_world.inverted()
    for v in me.vertices:
        w = deck.matrix_world @ v.co
        w.x *= SCALE_X
        v.co = inv @ w
    me.update()

    # Peaks / long silhouette: scale verts X
    for o in list(bpy.data.objects):
        if o.type != "MESH" or not o.data:
            continue
        if o.name == "BLOCK_MountainDeck":
            continue
        if o.name.startswith("Master_") or "ExportTmp" in o.name:
            continue
        name = o.name
        stretch_mesh = (
            name.startswith("BLOCK_Peak")
            or name.startswith("Peak_")
            or name.startswith("FAR_Peak")
            or name.startswith("BLOCK_Cliff")
        )
        if not stretch_mesh:
            continue
        me2 = o.data
        if me2.users > 1:
            o.data = me2.copy()
            me2 = o.data
        inv2 = o.matrix_world.inverted()
        for v in me2.vertices:
            w = o.matrix_world @ v.co
            w.x *= SCALE_X
            v.co = inv2 @ w
        me2.update()

    # Props / empties: push X if |x| > AXIS_KEEP (keep axis clean)
    moved = 0
    for o in list(bpy.data.objects):
        if o.name == "BLOCK_MountainDeck":
            continue
        if o.name.startswith("Master_") or "ExportTmp" in o.name:
            continue
        if o.type not in ("MESH", "EMPTY", "LIGHT"):
            continue
        # skip peaks already vertex-stretched (location may still need push if offset)
        w = o.matrix_world.translation.copy()
        if abs(w.x) < AXIS_KEEP:
            continue
        new_x = w.x * SCALE_X
        if abs(new_x - w.x) < 1e-4:
            continue
        if o.parent:
            mw = o.matrix_world.copy()
            mw.translation.x = new_x
            o.matrix_world = mw
        else:
            o.location.x = new_x
        moved += 1

    empty = bpy.data.objects.new(MARKER, None)
    bpy.context.scene.collection.objects.link(empty)
    empty.location = Vector((0.0, 145.0, 90.0))
    empty["scale_x"] = SCALE_X
    print(f"props_pushed={moved}")

    bb2 = [deck.matrix_world @ Vector(c) for c in deck.bound_box]
    xs2 = [v.x for v in bb2]
    print(f"after spanX={max(xs2)-min(xs2):.2f} X[{min(xs2):.2f}..{max(xs2):.2f}]")
    bpy.ops.wm.save_as_mainfile(filepath=BLEND)

# Snap ground props lightly
deck = bpy.data.objects["BLOCK_MountainDeck"]
deps = bpy.context.evaluated_depsgraph_get()
bvh = BVHTree.FromObject(deck.evaluated_get(deps), deps)


def snap(x, y, lift=0.04):
    hit = bvh.ray_cast(Vector((x, y, 250)), Vector((0, 0, -1)))
    if hit[0] is not None:
        return hit[0].z + lift
    n = bvh.find_nearest(Vector((x, y, 0)))
    return (n[0].z + lift) if n[0] else None


snapped = 0
for o in bpy.data.objects:
    if o.type != "MESH":
        continue
    if not any(
        o.name.startswith(p)
        for p in (
            "RR_",
            "RE_",
            "RT_",
            "RB_",
            "RL_Pylon",
            "NPC_",
            "RI_",
        )
    ):
        continue
    w = o.matrix_world.translation
    z = snap(w.x, w.y)
    if z is None:
        continue
    if o.parent:
        mw = o.matrix_world.copy()
        mw.translation.z = z
        o.matrix_world = mw
    else:
        o.location.z = z
    snapped += 1
print("snapped", snapped)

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
print("export", n, "glb", os.path.getsize(GLB))
print("WIDEN_DONE")
