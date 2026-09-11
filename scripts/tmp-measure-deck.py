"""Measure deck + ZONE_* for stretch plan."""
import bpy
from mathutils import Vector

BLEND = r"C:\Users\leandro\Documents\jogo infowayduolingo\public\models\environment\glacier\MapRoot_Resort.blend"
bpy.ops.wm.open_mainfile(filepath=BLEND)

deck = bpy.data.objects["BLOCK_MountainDeck"]
bb = [deck.matrix_world @ Vector(c) for c in deck.bound_box]
xs = [v.x for v in bb]
ys = [v.y for v in bb]
zs = [v.z for v in bb]
print(f"DECK spanX={max(xs)-min(xs):.2f} spanY={max(ys)-min(ys):.2f} spanZ={max(zs)-min(zs):.2f}")
print(f"DECK Y [{min(ys):.2f} .. {max(ys):.2f}]")
print(f"DECK loc={tuple(round(v,3) for v in deck.location)} scale={tuple(round(v,4) for v in deck.scale)}")

for n in sorted(o.name for o in bpy.data.objects if o.name.startswith("ZONE_")):
    o = bpy.data.objects[n]
    mw = o.matrix_world.translation
    print(f"ZONE {n}: ({mw.x:.1f}, {mw.y:.1f}, {mw.z:.1f})")

for cname in ("COL_TOWN", "COL_ZONE_LAKE", "COL_RESORT_BASE", "COL_LIFT_LINE", "COL_RESORT_HUB"):
    c = bpy.data.collections.get(cname)
    if not c:
        print(f"COL {cname}: MISSING")
        continue
    objs = list(c.objects)
    if not objs:
        print(f"COL {cname}: empty")
        continue
    ys_c = [o.matrix_world.translation.y for o in objs]
    print(f"COL {cname}: n={len(objs)} Y [{min(ys_c):.1f} .. {max(ys_c):.1f}]")

tracks = [o for o in bpy.data.objects if o.name.startswith("RR_PisteTrack")]
print(f"piste_tracks={len(tracks)}")
print("OK")
