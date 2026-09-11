"""List base/lift/town-related object collections and Y ranges."""
import bpy
from mathutils import Vector

BLEND = r"C:\Users\leandro\Documents\jogo infowayduolingo\public\models\environment\glacier\MapRoot_Resort.blend"
bpy.ops.wm.open_mainfile(filepath=BLEND)

print("ALL_COLS:")
for c in sorted(bpy.data.collections, key=lambda x: x.name):
    if not c.objects:
        continue
    ys = [o.matrix_world.translation.y for o in c.objects]
    print(f"  {c.name}: n={len(c.objects)} Y[{min(ys):.0f}..{max(ys):.0f}]")

# objects near base (y < -350)
baseish = []
for o in bpy.data.objects:
    y = o.matrix_world.translation.y
    if y < -350 and o.type in ("MESH", "EMPTY"):
        cols = [c.name for c in o.users_collection]
        baseish.append((y, o.name, cols))
baseish.sort()
print("BASE_SAMPLE", len(baseish))
for y, n, cols in baseish[:40]:
    print(f"  {y:.1f} {n} {cols}")
print("---")
for y, n, cols in baseish[-20:]:
    print(f"  {y:.1f} {n} {cols}")
