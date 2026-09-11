"""C1–C3: Glade L, Pista azul R, Bowl powder R — sculpt + props + tracks + zones."""
import bpy
import math
import os
import random
from mathutils import Vector
from mathutils.bvhtree import BVHTree

BLEND = r"C:\Users\leandro\Documents\jogo infowayduolingo\public\models\environment\glacier\MapRoot_Resort.blend"
GLB = r"C:\Users\leandro\Documents\jogo infowayduolingo\public\models\environment\glacier\resort-map-root.glb"
MARKER = "INFO_ICE_LATERAL_ROUTES_V1"
random.seed(42)

bpy.ops.wm.open_mainfile(filepath=BLEND)

if bpy.data.objects.get(MARKER):
    print("ROUTES_ALREADY — abort")
    raise SystemExit(0)

deck = bpy.data.objects["BLOCK_MountainDeck"]
me = deck.data
if me.users > 1:
    deck.data = me.copy()
    me = deck.data


def ensure_col(name):
    c = bpy.data.collections.get(name)
    if not c:
        c = bpy.data.collections.new(name)
        bpy.context.scene.collection.children.link(c)
    return c


def clear_prefix(prefix):
    for o in list(bpy.data.objects):
        if o.name.startswith(prefix):
            d = o.data if o.type == "MESH" else None
            bpy.data.objects.remove(o, do_unlink=True)
            if d and getattr(d, "users", 1) == 0:
                if hasattr(bpy.data, "meshes") and isinstance(d, bpy.types.Mesh):
                    bpy.data.meshes.remove(d)


def unlink_all(o):
    for c in list(o.users_collection):
        c.objects.unlink(o)


def make_empty(name, col, loc):
    o = bpy.data.objects.new(name, None)
    col.objects.link(o)
    o.location = Vector(loc)
    o.empty_display_size = 4.0
    return o


# —— Sculpt helpers (local ≈ world for deck) ——
def sculpt_corridor(cx, y0, y1, half_w, depth, soften=8.0):
    """Lower verts in a downhill corridor (y from y0 high to y1 low)."""
    for v in me.vertices:
        x, y, z = v.co.x, v.co.y, v.co.z
        if y > y0 or y < y1:
            continue
        dx = abs(x - cx)
        if dx > half_w + soften:
            continue
        # along-track envelope
        t = (y0 - y) / max(1e-3, y0 - y1)
        edge_y = min(1.0, t * 8.0, (1.0 - t) * 8.0)
        if dx <= half_w:
            w = 1.0
        else:
            w = 1.0 - (dx - half_w) / soften
        amt = depth * w * max(0.0, edge_y)
        # slight center groove
        groove = 1.0 + 0.25 * (1.0 - min(1.0, dx / max(0.1, half_w)))
        v.co.z -= amt * groove


def sculpt_bowl(cx, cy, rx, ry, depth):
    for v in me.vertices:
        x, y, z = v.co.x, v.co.y, v.co.z
        u = (x - cx) / rx
        vv = (y - cy) / ry
        r2 = u * u + vv * vv
        if r2 > 1.0:
            continue
        # smooth bowl
        fall = (1.0 - r2) ** 2
        v.co.z -= depth * fall


# C1 Glade L: mid → hub (~Y 60 → -180), center x≈-42
sculpt_corridor(cx=-42.0, y0=70.0, y1=-185.0, half_w=9.0, depth=1.15, soften=7.0)
# C2 Blue R: high → bancada (~Y 95 → -180), center x≈+44
sculpt_corridor(cx=44.0, y0=100.0, y1=-185.0, half_w=11.0, depth=0.55, soften=6.0)
# C3 Powder bowl R: mid→respiro, center ~(+65, -340)
sculpt_bowl(cx=65.0, cy=-340.0, rx=22.0, ry=55.0, depth=3.2)
# approach ramp into bowl
sculpt_corridor(cx=58.0, y0=-220.0, y1=-300.0, half_w=10.0, depth=1.4, soften=8.0)
# exit toward breather/axis
sculpt_corridor(cx=40.0, y0=-390.0, y1=-490.0, half_w=12.0, depth=0.9, soften=10.0)

me.update()
print("sculpt_done")

deps = bpy.context.evaluated_depsgraph_get()
bvh = BVHTree.FromObject(deck.evaluated_get(deps), deps)


def snap(x, y, lift=0.04):
    hit = bvh.ray_cast(Vector((x, y, 280)), Vector((0, 0, -1)))
    if hit[0] is not None:
        return hit[0].z + lift
    n = bvh.find_nearest(Vector((x, y, 0)))
    return (n[0].z + lift) if n[0] else 0.0


# Templates
tpl_pine = None
for n in ("RE_Forest_0", "RE_Forest_10", "PineTall", "Master_Pine"):
    o = bpy.data.objects.get(n)
    if o and o.type == "MESH":
        tpl_pine = o
        break
if not tpl_pine:
    for o in bpy.data.objects:
        if "Forest" in o.name and o.type == "MESH" and not o.hide_viewport:
            tpl_pine = o
            break

tpl_track = None
for o in bpy.data.objects:
    if o.name.startswith("RR_PisteTrack") and o.type == "MESH" and "_S" not in o.name:
        tpl_track = o
        break

tpl_flag = bpy.data.objects.get("RR_Flag_0") or bpy.data.objects.get("RB_Flag_B")
tpl_pole = None
for o in bpy.data.objects:
    if "Pole" in o.name and o.type == "MESH" and "RR_" in o.name:
        tpl_pole = o
        break
if not tpl_pole:
    for o in bpy.data.objects:
        if "pole" in o.name.lower() and o.type == "MESH":
            tpl_pole = o
            break

mat_trail = bpy.data.materials.get("RE_SkiTrailMat")
mat_blue = bpy.data.materials.get("RE_BlueTrailMat")
if not mat_blue:
    mat_blue = bpy.data.materials.new("RE_BlueTrailMat")
    mat_blue.use_nodes = True
    bsdf = mat_blue.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = (0.25, 0.45, 0.85, 1)
        bsdf.inputs["Roughness"].default_value = 0.85


def dup(tpl, name, col, x, y, scale=None, rot_z=0.0, lift=0.04, mat=None):
    if not tpl:
        return None
    o = tpl.copy()
    if tpl.type == "MESH" and tpl.data:
        o.data = tpl.data.copy()
    o.name = name
    unlink_all(o)
    col.objects.link(o)
    o.location = Vector((x, y, snap(x, y, lift)))
    o.rotation_euler = (0.0, 0.0, rot_z)
    if scale:
        o.scale = Vector(scale)
    if mat and o.type == "MESH":
        if o.data.materials:
            o.data.materials[0] = mat
        else:
            o.data.materials.append(mat)
    o.hide_viewport = False
    o.hide_render = False
    o.hide_set(False)
    return o


# Clear previous route props
for pfx in ("RE_Glade", "RR_Glade", "ZONE_GLADE", "RE_Blue", "RR_Blue", "ZONE_BLUE", "RE_PowBowl", "RR_PowBowl", "ZONE_POWBOWL"):
    clear_prefix(pfx)

col_glade = ensure_col("COL_ZONE_GLADE")
col_blue = ensure_col("COL_ZONE_BLUE")
col_bowl = ensure_col("COL_ZONE_POWBOWL")
col_tracks = bpy.data.collections.get("COL_PISTE_TRACKS") or ensure_col("COL_PISTE_TRACKS")

# —— C1 Glade ——
make_empty("ZONE_GLADE_IN", col_glade, (-42.0, 55.0, snap(-42, 55, 1.0)))
make_empty("ZONE_GLADE_OUT", col_glade, (-18.0, -175.0, snap(-18, -175, 1.0)))
# tree walls
gi = 0
for y in range(60, -180, -14):
    yf = float(y) + random.uniform(-2, 2)
    for side, cx in ((-1, -52.0), (1, -32.0)):
        x = cx + random.uniform(-2.5, 2.5)
        if abs(x) < 10:
            continue
        sc = random.uniform(0.85, 1.25)
        dup(tpl_pine, f"RE_GladePine_{gi}", col_glade, x, yf, scale=(sc, sc, sc), rot_z=random.uniform(0, 6.28))
        gi += 1
# 2 track lanes in glade
for lane, ox in enumerate((-46.0, -38.0)):
    for i, y in enumerate(range(55, -170, -11)):
        yf = float(y)
        # funnel toward hub near end
        t = (55.0 - yf) / 225.0
        x = ox * (1.0 - 0.55 * t) + (-12.0) * (0.55 * t)
        o = dup(tpl_track, f"RR_GladeTrack{lane}_{i}", col_tracks, x, yf, scale=(0.7, 2.8, 0.08), mat=mat_trail)
# entry/exit flags
if tpl_flag:
    dup(tpl_flag, "RE_GladeFlag_IN", col_glade, -42.0, 58.0, scale=(1.1, 1.1, 1.1))
    dup(tpl_flag, "RE_GladeFlag_OUT", col_glade, -16.0, -178.0, scale=(1.1, 1.1, 1.1))
print("glade_pines", gi)

# —— C2 Blue piste ——
make_empty("ZONE_BLUE_IN", col_blue, (44.0, 90.0, snap(44, 90, 1.0)))
make_empty("ZONE_BLUE_OUT", col_blue, (22.0, -175.0, snap(22, -175, 1.0)))
for lane, ox in enumerate((38.0, 44.0, 50.0, 56.0)):
    for i, y in enumerate(range(95, -170, -10)):
        yf = float(y)
        t = (95.0 - yf) / 265.0
        x = ox * (1.0 - 0.45 * t) + 18.0 * (0.45 * t)
        dup(tpl_track, f"RR_BlueTrack{lane}_{i}", col_tracks, x, yf, scale=(0.85, 3.0, 0.07), mat=mat_blue)
# blue poles along right edge
bi = 0
if tpl_pole:
    for y in range(90, -170, -22):
        yf = float(y)
        t = (90.0 - yf) / 260.0
        x = 58.0 * (1.0 - 0.4 * t) + 26.0 * (0.4 * t)
        dup(tpl_pole, f"RE_BluePole_{bi}", col_blue, x, yf, scale=(1.0, 1.0, 1.15), rot_z=0.2)
        bi += 1
if tpl_flag:
    dup(tpl_flag, "RE_BlueFlag_IN", col_blue, 44.0, 92.0, scale=(1.2, 1.2, 1.2))
    dup(tpl_flag, "RE_BlueFlag_OUT", col_blue, 20.0, -178.0, scale=(1.2, 1.2, 1.2))
print("blue_poles", bi)

# —— C3 Powder bowl ——
make_empty("ZONE_POWBOWL_IN", col_bowl, (58.0, -240.0, snap(58, -240, 1.0)))
make_empty("ZONE_POWBOWL_OUT", col_bowl, (28.0, -485.0, snap(28, -485, 1.0)))
# rim pines (outside bowl)
pi = 0
for ang in range(0, 360, 28):
    rad = math.radians(ang)
    # skip downhill exit sector (~200–280 deg roughly toward -Y / axis)
    if 200 <= ang <= 280:
        continue
    x = 65.0 + math.cos(rad) * 24.0
    y = -340.0 + math.sin(rad) * 50.0
    if abs(x) < 12:
        continue
    sc = random.uniform(0.9, 1.35)
    dup(tpl_pine, f"RE_PowBowlPine_{pi}", col_bowl, x, y, scale=(sc, sc, sc * 1.05), rot_z=random.uniform(0, 6))
    pi += 1
# few soft tracks in bowl floor
for i, (x, y) in enumerate([
    (60, -280), (68, -310), (70, -340), (62, -370), (50, -400), (38, -440), (30, -470)
]):
    dup(tpl_track, f"RR_PowBowlTrack_{i}", col_tracks, float(x), float(y), scale=(0.55, 2.4, 0.06), mat=mat_trail)
if tpl_flag:
    dup(tpl_flag, "RE_PowBowlFlag_IN", col_bowl, 58.0, -235.0, scale=(1.15, 1.15, 1.15))
    dup(tpl_flag, "RE_PowBowlFlag_OUT", col_bowl, 26.0, -488.0, scale=(1.15, 1.15, 1.15))
print("bowl_pines", pi)

# Marker
mk = bpy.data.objects.new(MARKER, None)
bpy.context.scene.collection.objects.link(mk)
mk.location = Vector((0.0, 0.0, 100.0))

# Zone dump
for n in sorted(o.name for o in bpy.data.objects if o.name.startswith("ZONE_")):
    o = bpy.data.objects[n]
    print(f"ZONE {n}: ({o.location.x:.1f}, {o.location.y:.1f})")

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
print("ROUTES_DONE")
