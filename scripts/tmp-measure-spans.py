"""Compare deck vs full-scene Y span after stretch (export bbox concern)."""
import bpy
from mathutils import Vector

BLEND = r"C:\Users\leandro\Documents\jogo infowayduolingo\public\models\environment\glacier\MapRoot_Resort.blend"
bpy.ops.wm.open_mainfile(filepath=BLEND)

deck = bpy.data.objects["BLOCK_MountainDeck"]
bb = [deck.matrix_world @ Vector(c) for c in deck.bound_box]
print(f"DECK Y [{min(v.y for v in bb):.2f} .. {max(v.y for v in bb):.2f}] span={max(v.y for v in bb)-min(v.y for v in bb):.2f}")

ys = []
for o in bpy.data.objects:
    if o.type != "MESH":
        continue
    if o.hide_viewport or o.hide_render:
        continue
    if any("STASH" in c.name for c in o.users_collection):
        continue
    if o.name.startswith("Master_") or "ExportTmp" in o.name:
        continue
    b = [o.matrix_world @ Vector(c) for c in o.bound_box]
    ys.extend(v.y for v in b)
print(f"SCENE Y [{min(ys):.2f} .. {max(ys):.2f}] span={max(ys)-min(ys):.2f}")
print(f"ratio scene/deck={(max(ys)-min(ys))/(max(v.y for v in bb)-min(v.y for v in bb)):.4f}")
