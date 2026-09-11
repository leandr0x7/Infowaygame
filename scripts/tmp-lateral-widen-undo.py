"""Undo extra ×1.2 on deck/peaks — target spanX ~285 (237.5×1.2)."""
import bpy
import os
from mathutils import Vector

BLEND = r"C:\Users\leandro\Documents\jogo infowayduolingo\public\models\environment\glacier\MapRoot_Resort.blend"
GLB = r"C:\Users\leandro\Documents\jogo infowayduolingo\public\models\environment\glacier\resort-map-root.glb"
UNDO = 1.0 / 1.20
MARKER = "INFO_ICE_WIDEN_X_120_OK"

bpy.ops.wm.open_mainfile(filepath=BLEND)

if bpy.data.objects.get(MARKER):
    print("ALREADY_OK")
else:
    deck = bpy.data.objects["BLOCK_MountainDeck"]
    me = deck.data
    if me.users > 1:
        deck.data = me.copy()
        me = deck.data
    for v in me.vertices:
        v.co.x *= UNDO
    me.update()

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
        for v in me2.vertices:
            v.co.x *= UNDO
        me2.update()

    # Remove fix marker so state is clean; add OK marker
    m2 = bpy.data.objects.get("INFO_ICE_WIDEN_X_120_DECK")
    if m2:
        bpy.data.objects.remove(m2, do_unlink=True)
    empty = bpy.data.objects.new(MARKER, None)
    bpy.context.scene.collection.objects.link(empty)
    empty.location = Vector((0.0, 140.0, 93.0))
    empty["target_span"] = 285.0
    bpy.ops.wm.save_as_mainfile(filepath=BLEND)

deck = bpy.data.objects["BLOCK_MountainDeck"]
bb = [deck.matrix_world @ Vector(c) for c in deck.bound_box]
xs = [v.x for v in bb]
print(f"deck spanX={max(xs)-min(xs):.2f} X[{min(xs):.2f}..{max(xs):.2f}]")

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
print("UNDO_DONE")
