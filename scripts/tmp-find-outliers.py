"""Find Y outliers beyond deck after stretch."""
import bpy
from mathutils import Vector

BLEND = r"C:\Users\leandro\Documents\jogo infowayduolingo\public\models\environment\glacier\MapRoot_Resort.blend"
bpy.ops.wm.open_mainfile(filepath=BLEND)

deck = bpy.data.objects["BLOCK_MountainDeck"]
bb = [deck.matrix_world @ Vector(c) for c in deck.bound_box]
ymin, ymax = min(v.y for v in bb), max(v.y for v in bb)
print(f"deck [{ymin:.1f},{ymax:.1f}]")

outliers = []
for o in bpy.data.objects:
    if o.type != "MESH":
        continue
    if o.hide_viewport or any("STASH" in c.name for c in o.users_collection):
        continue
    b = [o.matrix_world @ Vector(c) for c in o.bound_box]
    oy0, oy1 = min(v.y for v in b), max(v.y for v in b)
    if oy1 > ymax + 20 or oy0 < ymin - 20:
        outliers.append((oy0, oy1, o.name, oy1 - oy0))

outliers.sort(key=lambda t: -(t[3]))
print("outliers", len(outliers))
for oy0, oy1, n, sp in outliers[:25]:
    print(f"  {n}: Y[{oy0:.1f}..{oy1:.1f}] span={sp:.1f}")
