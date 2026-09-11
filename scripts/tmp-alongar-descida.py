"""Alongar descida nevada ×1.35 (Y), preservar vila/lago; reexport GLB."""
import bpy
import os
import math
from mathutils import Vector
from mathutils.bvhtree import BVHTree

BLEND = r"C:\Users\leandro\Documents\jogo infowayduolingo\public\models\environment\glacier\MapRoot_Resort.blend"
GLB = r"C:\Users\leandro\Documents\jogo infowayduolingo\public\models\environment\glacier\resort-map-root.glb"

SCALE = 1.35
# Corte: após respiro, antes do cluster vila/lago (última ~15%)
CUT_Y = -348.0
MARKER = "INFO_ICE_STRETCH_SNOW_135"

bpy.ops.wm.open_mainfile(filepath=BLEND)

# Idempotente
if bpy.data.objects.get(MARKER):
    print("ALREADY_STRETCHED — abort")
    raise SystemExit(0)

deck = bpy.data.objects["BLOCK_MountainDeck"]
bb = [deck.matrix_world @ Vector(c) for c in deck.bound_box]
ys0 = [v.y for v in bb]
PIVOT = max(ys0)
YMIN0 = min(ys0)
print(f"before pivot={PIVOT:.2f} ymin={YMIN0:.2f} span={PIVOT-YMIN0:.2f} cut={CUT_Y}")


def map_y(y: float) -> float:
    if y >= CUT_Y:
        return PIVOT + (y - PIVOT) * SCALE
    cut_new = PIVOT + (CUT_Y - PIVOT) * SCALE
    return cut_new + (y - CUT_Y)


# —— 1) Deck mesh vertices (local ≈ world; loc/scale identity) ——
me = deck.data
# Ensure unique mesh
if me.users > 1:
    deck.data = me.copy()
    me = deck.data

for v in me.vertices:
    co = v.co.copy()
    # world
    w = deck.matrix_world @ co
    w.y = map_y(w.y)
    # back to local
    inv = deck.matrix_world.inverted()
    v.co = inv @ w
me.update()
print("deck_verts_mapped", len(me.vertices))

# Peaks / mountain blocks that are part of silhouette along face
PEAK_PREFIXES = ("BLOCK_Peak", "Peak_", "FAR_Peak", "BLOCK_Cliff", "Cliff")


def should_map_object(o) -> bool:
    if o.name == "BLOCK_MountainDeck":
        return False  # already done via verts
    if o.name.startswith("Master_"):
        return False
    if "ExportTmp" in o.name:
        return False
    if o.type not in ("MESH", "EMPTY", "LIGHT", "CAMERA"):
        # still map Empties / meshes
        pass
    # STASH collections: still move so they stay consistent if unhidden later
    return True


# —— 2) All other objects by location (and mesh verts for long objects) ——
# Long meshes that span snow+town need vertex mapping; others just location.
LONG_HINTS = ("Cable", "Wire", "LiftLine", "SafetyNet", "Net", "Fence", "Road", "Shore")


def is_long_mesh(o) -> bool:
    if o.type != "MESH" or not o.data:
        return False
    bb = [o.matrix_world @ Vector(c) for c in o.bound_box]
    span_y = max(v.y for v in bb) - min(v.y for v in bb)
    if span_y > 40:
        return True
    return any(h in o.name for h in LONG_HINTS)


mapped_loc = 0
mapped_mesh = 0
for o in list(bpy.data.objects):
    if not should_map_object(o):
        continue
    if is_long_mesh(o):
        me2 = o.data
        if me2.users > 1:
            o.data = me2.copy()
            me2 = o.data
        inv = o.matrix_world.inverted()
        for v in me2.vertices:
            w = o.matrix_world @ v.co
            w.y = map_y(w.y)
            v.co = inv @ w
        me2.update()
        mapped_mesh += 1
    else:
        # map world translation Y, keep parent-relative if parented
        w = o.matrix_world.translation.copy()
        new_y = map_y(w.y)
        if abs(new_y - w.y) < 1e-6:
            continue
        if o.parent:
            # set world loc via matrix
            mw = o.matrix_world.copy()
            mw.translation.y = new_y
            o.matrix_world = mw
        else:
            o.location.y = new_y
            # if object uses delta etc — location is fine for unparented
        mapped_loc += 1

print(f"mapped_loc={mapped_loc} mapped_long_mesh={mapped_mesh}")

# Refresh depsgraph / BVH
deps = bpy.context.evaluated_depsgraph_get()
bvh = BVHTree.FromObject(deck.evaluated_get(deps), deps)


def snap_z(x, y, lift=0.04):
    hit = bvh.ray_cast(Vector((x, y, 250)), Vector((0, 0, -1)))
    if hit[0] is not None:
        return hit[0].z + lift
    n = bvh.find_nearest(Vector((x, y, 0)))
    return (n[0].z + lift) if n[0] else None


# Snap ground props after stretch (meshes sitting on snow)
SNAP_PREFIXES = (
    "RR_PisteTrack",
    "RR_Pole",
    "RR_Sign",
    "RR_Flag",
    "RE_Forest",
    "RE_Groom",
    "RE_Park",
    "RE_Alt",
    "RE_Cliff",
    "RE_Ridge",
    "RT_",
    "RB_",
    "RL_Pylon",
    "NPC_",
    "RI_Floe",
    "RE_Lake",
)
snapped = 0
for o in bpy.data.objects:
    if o.type != "MESH":
        continue
    if not any(o.name.startswith(p) for p in SNAP_PREFIXES):
        continue
    w = o.matrix_world.translation
    z = snap_z(w.x, w.y)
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

# —— 3) Densificar piste tracks no trecho nevada (gaps após stretch) ——
col_tracks = bpy.data.collections.get("COL_PISTE_TRACKS")
tracks = [o for o in bpy.data.objects if o.name.startswith("RR_PisteTrack") and o.type == "MESH"]
# Group by lane letter if present: RR_PisteTrackA_12
from collections import defaultdict

lanes = defaultdict(list)
for o in tracks:
    # RR_PisteTrackA_7 or RR_PisteTrack_7
    name = o.name
    if name.startswith("RR_PisteTrack") and len(name) > 13:
        lane = name[13]  # A/B/C...
        if lane.isalpha():
            lanes[lane].append(o)
        else:
            lanes["_"].append(o)
    else:
        lanes["_"].append(o)

mat = bpy.data.materials.get("RE_SkiTrailMat")
added = 0
for lane, objs in lanes.items():
    objs_sorted = sorted(objs, key=lambda o: o.matrix_world.translation.y, reverse=True)
    for i in range(len(objs_sorted) - 1):
        a = objs_sorted[i]
        b = objs_sorted[i + 1]
        ya = a.matrix_world.translation.y
        yb = b.matrix_world.translation.y
        # only fill in snow stretch region (above old cut mapped)
        if ya < map_y(CUT_Y) + 5:
            continue
        gap = abs(ya - yb)
        # after ×1.35, typical old gap ~4–8 becomes ~5–11; fill if > 9
        if gap < 9.0:
            continue
        n_mid = int(gap // 7)
        for k in range(1, n_mid + 1):
            t = k / (n_mid + 1)
            x = a.matrix_world.translation.x * (1 - t) + b.matrix_world.translation.x * t
            y = ya * (1 - t) + yb * t
            if y <= map_y(CUT_Y):
                continue
            o = a.copy()
            if a.data:
                o.data = a.data.copy()
            o.name = f"RR_PisteTrack{lane}_S{added}"
            for c in list(o.users_collection):
                c.objects.unlink(o)
            if col_tracks:
                col_tracks.objects.link(o)
            else:
                bpy.context.scene.collection.objects.link(o)
            z = snap_z(x, y, 0.045) or a.location.z
            o.location = Vector((x, y, z))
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

print("piste_fill_added", added)

# —— 4) Marker + measure ——
empty = bpy.data.objects.new(MARKER, None)
bpy.context.scene.collection.objects.link(empty)
empty.location = Vector((0.0, PIVOT, 80.0))
empty.empty_display_size = 2.0
empty["scale"] = SCALE
empty["cut_y"] = CUT_Y

bb2 = [deck.matrix_world @ Vector(c) for c in deck.bound_box]
ys2 = [v.y for v in bb2]
print(f"after ymin={min(ys2):.2f} ymax={max(ys2):.2f} span={max(ys2)-min(ys2):.2f}")
print(f"cut_new={map_y(CUT_Y):.2f}")

# zone dump for runtime
for n in sorted(o.name for o in bpy.data.objects if o.name.startswith("ZONE_")):
    o = bpy.data.objects[n]
    mw = o.matrix_world.translation
    print(f"ZONE {n}: Y={mw.y:.2f}")

bpy.ops.wm.save_as_mainfile(filepath=BLEND)

# Export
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
    if o.name == MARKER:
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
print("export", n, "glb_bytes", os.path.getsize(GLB))
print("DONE")
