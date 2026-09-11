"""Fill piste track gaps after snow stretch (idempotent via name prefix _S)."""
import bpy
import os
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from collections import defaultdict

BLEND = r"C:\Users\leandro\Documents\jogo infowayduolingo\public\models\environment\glacier\MapRoot_Resort.blend"
GLB = r"C:\Users\leandro\Documents\jogo infowayduolingo\public\models\environment\glacier\resort-map-root.glb"

bpy.ops.wm.open_mainfile(filepath=BLEND)

# Remove previous fill from this script if any
for o in list(bpy.data.objects):
    if "_S" in o.name and o.name.startswith("RR_PisteTrack"):
        me = o.data if o.type == "MESH" else None
        bpy.data.objects.remove(o, do_unlink=True)
        if me and me.users == 0:
            bpy.data.meshes.remove(me)

deck = bpy.data.objects["BLOCK_MountainDeck"]
deps = bpy.context.evaluated_depsgraph_get()
bvh = BVHTree.FromObject(deck.evaluated_get(deps), deps)
cut_new = -520.55  # from stretch log


def snap(x, y, lift=0.045):
    hit = bvh.ray_cast(Vector((x, y, 250)), Vector((0, 0, -1)))
    if hit[0] is not None:
        return hit[0].z + lift
    n = bvh.find_nearest(Vector((x, y, 0)))
    return (n[0].z + lift) if n[0] else 0.0


col_tracks = bpy.data.collections.get("COL_PISTE_TRACKS")
mat = bpy.data.materials.get("RE_SkiTrailMat")
tracks = [o for o in bpy.data.objects if o.name.startswith("RR_PisteTrack") and o.type == "MESH"]
lanes = defaultdict(list)
for o in tracks:
    name = o.name
    lane = name[13] if len(name) > 13 and name[13].isalpha() else "_"
    lanes[lane].append(o)

added = 0
gaps = []
for lane, objs in lanes.items():
    objs_sorted = sorted(objs, key=lambda o: o.matrix_world.translation.y, reverse=True)
    for i in range(len(objs_sorted) - 1):
        a = objs_sorted[i]
        b = objs_sorted[i + 1]
        ya = a.matrix_world.translation.y
        yb = b.matrix_world.translation.y
        if ya < cut_new + 10:
            continue
        gap = abs(ya - yb)
        gaps.append(gap)
        if gap < 6.5:
            continue
        n_mid = max(1, int(gap // 5.5))
        for k in range(1, n_mid + 1):
            t = k / (n_mid + 1)
            x = a.matrix_world.translation.x * (1 - t) + b.matrix_world.translation.x * t
            y = ya * (1 - t) + yb * t
            if y <= cut_new:
                continue
            o = a.copy()
            if a.data:
                o.data = a.data.copy()
            o.name = f"RR_PisteTrack{lane}_S{added}"
            for c in list(o.users_collection):
                c.objects.unlink(o)
            (col_tracks or bpy.context.scene.collection).objects.link(o)
            o.location = Vector((x, y, snap(x, y)))
            o.scale = a.scale.copy()
            o.rotation_euler = a.rotation_euler.copy()
            if mat:
                if o.data.materials:
                    o.data.materials[0] = mat
                else:
                    o.data.materials.append(mat)
            o.hide_viewport = False
            o.hide_render = False
            added += 1

gaps.sort()
if gaps:
    print(f"gap_min={gaps[0]:.2f} gap_med={gaps[len(gaps)//2]:.2f} gap_max={gaps[-1]:.2f} n={len(gaps)}")
print("piste_fill_added", added, "tracks_total", len(tracks) + added)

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
