"""Etapa 14 — densificar COL_TOWN + COL_ZONE_LAKE (chalés, floes, estrada, luzes, margem)."""
import bpy
import math
import random
from mathutils import Vector
from mathutils.bvhtree import BVHTree

BLEND = r"C:\Users\leandro\Documents\jogo infowayduolingo\public\models\environment\glacier\MapRoot_Resort.blend"
GLB = r"C:\Users\leandro\Documents\jogo infowayduolingo\public\models\environment\glacier\resort-map-root.glb"

random.seed(14)

bpy.ops.wm.open_mainfile(filepath=BLEND)

deck = bpy.data.objects["BLOCK_MountainDeck"]
deps = bpy.context.evaluated_depsgraph_get()
bvh = BVHTree.FromObject(deck.evaluated_get(deps), deps)


def snap(x, y, lift=0.02):
    hit = bvh.ray_cast(Vector((x, y, 200)), Vector((0, 0, -1)))
    if hit[0] is not None:
        return hit[0].z + lift
    n = bvh.find_nearest(Vector((x, y, 0)))
    return (n[0].z + lift) if n[0] else 0.0


def ensure_col(name):
    c = bpy.data.collections.get(name)
    if not c:
        c = bpy.data.collections.new(name)
        bpy.context.scene.collection.children.link(c)
    return c


def unlink_all(o):
    for c in list(o.users_collection):
        c.objects.unlink(o)


def clear_prefix(prefix):
    for o in list(bpy.data.objects):
        if o.name.startswith(prefix):
            me = o.data if o.type == "MESH" else None
            bpy.data.objects.remove(o, do_unlink=True)
            if me and me.users == 0:
                bpy.data.meshes.remove(me)


def dup(tpl, name, col, loc, scale=None, rot_z=0.0, lift=0.02):
    o = tpl.copy()
    if tpl.type == "MESH" and tpl.data:
        o.data = tpl.data.copy()
    o.name = name
    unlink_all(o)
    col.objects.link(o)
    o.location = Vector((loc[0], loc[1], snap(loc[0], loc[1], lift)))
    o.rotation_euler = (0.0, 0.0, rot_z)
    if scale:
        o.scale = Vector(scale)
    o.hide_set(False)
    o.hide_viewport = False
    o.hide_render = False
    return o


col_town = ensure_col("COL_TOWN")
col_lake = ensure_col("COL_ZONE_LAKE")

# Idempotent: clear previous etapa14 densify props
for pfx in ("RT_Chalet_D", "RT_Chalet_E", "RT_Lamp_", "RT_Road_", "RT_Rack_", "RT_Snowcat_", "RE_LakeShore", "RE_LakeFloe_", "RT_PathLight_", "RT_Bush_", "RT_Bench_L"):
    clear_prefix(pfx)

tpl_chalet = bpy.data.objects.get("Master_Chalet") or bpy.data.objects.get("RT_Chalet_A0")
tpl_bench = bpy.data.objects.get("Master_Bench") or bpy.data.objects.get("RT_Bench_0")
tpl_rack = bpy.data.objects.get("Master_SkiRack") or bpy.data.objects.get("RB_Rack_1")
tpl_cat = bpy.data.objects.get("Master_Snowcat") or bpy.data.objects.get("RB_Snowcat")
tpl_floe = bpy.data.objects.get("RI_Floe_0") or bpy.data.objects.get("IceMod_Floe_Mesh_ExportTmp")
tpl_bush = bpy.data.objects.get("BushA") or bpy.data.objects.get("RL_Bush_0")

if not tpl_chalet:
    raise RuntimeError("no chalet template")

# --- Move existing lake floes into COL_ZONE_LAKE ---
for o in list(bpy.data.objects):
    if o.name.startswith("RI_Floe_") and -390 < o.location.y < -350 and 30 < o.location.x < 75:
        unlink_all(o)
        col_lake.objects.link(o)

# Ensure lake sheet in lake col
sheet = bpy.data.objects.get("RE_LakeSheet")
if sheet:
    unlink_all(sheet)
    col_lake.objects.link(sheet)
zl = bpy.data.objects.get("ZONE_LAKE")
if zl:
    unlink_all(zl)
    col_lake.objects.link(zl)

# --- Extra chalets (back/side rows, keep |x| corridor ~±10 clear at finish) ---
# Row D: behind A-line (further downhill / town depth)
chalet_spots = [
    # left cluster densify
    (-38.0, -385.0, 0.95, math.radians(8)),
    (-38.0, -398.0, 0.9, math.radians(-6)),
    (-31.0, -410.0, 1.0, math.radians(12)),
    (-12.0, -412.0, 0.85, math.radians(-4)),
    # right cluster densify (away from lift pylons ~x25)
    (38.0, -385.0, 0.95, math.radians(-10)),
    (38.0, -400.0, 0.9, math.radians(5)),
    (35.0, -412.0, 1.05, math.radians(-8)),
    # mid-back pocket (still off axis)
    (-8.0, -405.0, 0.8, math.radians(15)),
    (8.0, -408.0, 0.8, math.radians(-12)),
]
for i, (x, y, sc, rz) in enumerate(chalet_spots):
    if abs(x) < 6:
        continue
    dup(tpl_chalet, f"RT_Chalet_D{i}", col_town, (x, y), scale=(sc, sc, sc * 0.95), rot_z=rz, lift=0.05)

# --- Ski racks + snowcat + benches near promenade ---
if tpl_rack:
    for i, (x, y) in enumerate([(-5.0, -388.0), (5.0, -390.0), (18.0, -386.0), (-18.0, -386.0)]):
        dup(tpl_rack, f"RT_Rack_{i}", col_town, (x, y), rot_z=math.radians(90 if i % 2 else 0), lift=0.04)
if tpl_cat:
    dup(tpl_cat, "RT_Snowcat_0", col_town, (42.0, -390.0), scale=(1.1, 1.1, 1.1), rot_z=math.radians(-35), lift=0.05)
if tpl_bench:
    for i, (x, y) in enumerate([(40.0, -372.0), (44.0, -378.0), (36.0, -380.0), (-40.0, -372.0)]):
        dup(tpl_bench, f"RT_Bench_L{i}", col_town, (x, y), rot_z=math.radians(90 if x > 0 else -90), lift=0.03)

# --- Short visual road (promenade strips, not gameplay) ---
def make_road_strip(name, x0, y0, x1, y1, width=2.4, z_lift=0.04):
    mx, my = (x0 + x1) * 0.5, (y0 + y1) * 0.5
    length = math.hypot(x1 - x0, y1 - y0)
    yaw = math.atan2(x1 - x0, y1 - y0)
    mesh = bpy.data.meshes.new(name + "_Mesh")
    # simple box
    sx, sy, sz = width * 0.5, length * 0.5, 0.06
    verts = [
        (-sx, -sy, 0), (sx, -sy, 0), (sx, sy, 0), (-sx, sy, 0),
        (-sx, -sy, sz), (sx, -sy, sz), (sx, sy, sz), (-sx, sy, sz),
    ]
    faces = [(0, 1, 2, 3), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    o = bpy.data.objects.new(name, mesh)
    col_town.objects.link(o)
    o.location = Vector((mx, my, snap(mx, my, z_lift)))
    o.rotation_euler = (0.0, 0.0, yaw)
    # dark packed snow / asphalt-ish
    mat = bpy.data.materials.get("RT_RoadMat")
    if not mat:
        mat = bpy.data.materials.new("RT_RoadMat")
        mat.use_nodes = True
        bsdf = mat.node_tree.nodes.get("Principled BSDF")
        if bsdf:
            bsdf.inputs["Base Color"].default_value = (0.22, 0.24, 0.28, 1)
            bsdf.inputs["Roughness"].default_value = 0.92
    if o.data.materials:
        o.data.materials[0] = mat
    else:
        o.data.materials.append(mat)
    return o


# Main promenade along finish (lateral of piste) + spur to lake
make_road_strip("RT_Road_0", -28.0, -382.0, 28.0, -382.0, width=2.8)
make_road_strip("RT_Road_1", 28.0, -382.0, 42.0, -372.0, width=2.2)
make_road_strip("RT_Road_2", -28.0, -382.0, -35.0, -395.0, width=2.0)
make_road_strip("RT_Road_3", 12.0, -382.0, 12.0, -400.0, width=1.8)

# --- Lamp posts (simple cylinder + bulb) ---
lamp_mat = bpy.data.materials.get("RT_LampMat")
if not lamp_mat:
    lamp_mat = bpy.data.materials.new("RT_LampMat")
    lamp_mat.use_nodes = True
    bsdf = lamp_mat.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = (0.85, 0.75, 0.45, 1)
        if "Emission Color" in bsdf.inputs:
            bsdf.inputs["Emission Color"].default_value = (1.0, 0.85, 0.55, 1)
            bsdf.inputs["Emission Strength"].default_value = 4.0
        elif "Emission" in bsdf.inputs:
            bsdf.inputs["Emission"].default_value = (1.0, 0.85, 0.55, 1)


def make_lamp(name, x, y):
    # pole
    bpy.ops.mesh.primitive_cylinder_add(radius=0.08, depth=3.2, location=(x, y, snap(x, y, 1.6)))
    pole = bpy.context.active_object
    pole.name = name
    unlink_all(pole)
    col_town.objects.link(pole)
    # bulb
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.22, location=(x, y, snap(x, y, 3.35)))
    bulb = bpy.context.active_object
    bulb.name = name + "_Bulb"
    unlink_all(bulb)
    col_town.objects.link(bulb)
    if bulb.data.materials:
        bulb.data.materials[0] = lamp_mat
    else:
        bulb.data.materials.append(lamp_mat)
    return pole


lamp_pts = [
    (-26.0, -380.0), (-14.0, -380.0), (14.0, -380.0), (26.0, -380.0),
    (34.0, -374.0), (40.0, -370.0), (-34.0, -390.0), (20.0, -395.0),
    (-20.0, -398.0), (8.0, -402.0),
]
for i, (x, y) in enumerate(lamp_pts):
    make_lamp(f"RT_Lamp_{i}", x, y)

# --- Lake shore walk ring (thin snow shelf around sheet) + more floes ---
shore_mat = bpy.data.materials.get("RE_ShoreMat")
if not shore_mat:
    shore_mat = bpy.data.materials.new("RE_ShoreMat")
    shore_mat.use_nodes = True
    bsdf = shore_mat.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = (0.92, 0.94, 0.97, 1)
        bsdf.inputs["Roughness"].default_value = 0.85

# Shore platforms as flat boxes around lake edge (walkable visual margin)
shore_pts = [
    (38.0, -368.0), (38.0, -378.0), (42.0, -360.0), (48.0, -355.0),
    (55.0, -355.0), (62.0, -360.0), (65.0, -370.0), (62.0, -380.0),
    (55.0, -384.0), (45.0, -384.0),
]
for i, (x, y) in enumerate(shore_pts):
    mesh = bpy.data.meshes.new(f"RE_LakeShore_{i}_Mesh")
    sx, sy, sz = 2.2, 1.6, 0.12
    verts = [
        (-sx, -sy, 0), (sx, -sy, 0), (sx, sy, 0), (-sx, sy, 0),
        (-sx, -sy, sz), (sx, -sy, sz), (sx, sy, sz), (-sx, sy, sz),
    ]
    faces = [(0, 1, 2, 3), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    o = bpy.data.objects.new(f"RE_LakeShore_{i}", mesh)
    col_lake.objects.link(o)
    o.location = Vector((x, y, snap(x, y, 0.03)))
    o.rotation_euler = (0.0, 0.0, random.uniform(-0.3, 0.3))
    o.data.materials.append(shore_mat)

if tpl_floe:
    # densify floes on/near lake sheet
    for i in range(14):
        ang = (i / 14) * math.tau + 0.2
        rx = 50.0 + math.cos(ang) * random.uniform(4.0, 14.0)
        ry = -368.5 + math.sin(ang) * random.uniform(3.0, 11.0)
        sc = random.uniform(0.7, 1.35)
        dup(
            tpl_floe,
            f"RE_LakeFloe_{i}",
            col_lake,
            (rx, ry),
            scale=(sc, sc, sc * 0.6),
            rot_z=random.uniform(0, math.tau),
            lift=-0.05,
        )

# Bushes along road (soft clutter)
if tpl_bush:
    for i, (x, y) in enumerate([
        (-30.0, -378.0), (-24.0, -378.5), (24.0, -378.5), (30.0, -378.0),
        (36.0, -376.0), (40.0, -366.0), (-36.0, -388.0),
    ]):
        dup(tpl_bush, f"RT_Bush_{i}", col_town, (x, y), scale=(2.2, 2.2, 2.0), lift=0.02)

# ZONE markers
zt = bpy.data.objects.get("ZONE_TOWN")
if zt:
    zt.location = Vector((0.0, -390.0, snap(0.0, -390.0, 1.0)))
    unlink_all(zt)
    col_town.objects.link(zt)

print("TOWN", len(col_town.objects), "LAKE", len(col_lake.objects))
print("new chalets", sum(1 for o in bpy.data.objects if o.name.startswith("RT_Chalet_D")))
print("lamps", sum(1 for o in bpy.data.objects if o.name.startswith("RT_Lamp_")))
print("floes_new", sum(1 for o in bpy.data.objects if o.name.startswith("RE_LakeFloe_")))
print("shores", sum(1 for o in bpy.data.objects if o.name.startswith("RE_LakeShore")))
print("roads", sum(1 for o in bpy.data.objects if o.name.startswith("RT_Road_")))

bpy.ops.wm.save_as_mainfile(filepath=BLEND)

# Export GLB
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
import os
print("export", n, "glb", os.path.getsize(GLB))
