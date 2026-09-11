"""DELETE protection nets for real + make ski trails unmistakable in viewport."""
import bpy
import os
import math
from mathutils import Vector
from mathutils.bvhtree import BVHTree

BLEND = r"C:\Users\leandro\Documents\jogo infowayduolingo\public\models\environment\glacier\MapRoot_Resort.blend"
GLB = r"C:\Users\leandro\Documents\jogo infowayduolingo\public\models\environment\glacier\resort-map-root.glb"

bpy.ops.wm.open_mainfile(filepath=BLEND)


def is_protection_net(name: str) -> bool:
    if any(k in name for k in ("CliffFence", "RidgeFence", "FenceWood")):
        return False
    return any(
        k in name
        for k in (
            "BNet",
            "ANet",
            "NetB",
            "NetA",
            "SafetyNet",
            "RR_Net",
            "AltNet",
            "Alt2Net",
            "RidgeNet",
            "RidgeANet",
        )
    )


# 1) DELETE nets (not just hide) — mudança óbvia no Outliner
deleted = 0
for o in list(bpy.data.objects):
    if not is_protection_net(o.name):
        continue
    me = o.data if o.type == "MESH" else None
    bpy.data.objects.remove(o, do_unlink=True)
    if me and getattr(me, "users", 1) == 0:
        bpy.data.meshes.remove(me)
    deleted += 1

# Remove empty net collections
for cname in (
    "COL_NETS_STASH",
    "COL_RESORT_ANET",
    "COL_RESORT_BNET",
    "COL_ROUTE_SCALE_FILL",
):
    c = bpy.data.collections.get(cname)
    if c and len(c.objects) == 0 and len(c.children) == 0:
        bpy.data.collections.remove(c)

print("DELETED_NETS", deleted)

# 2) Make piste tracks VERY visible — thicker, darker, slightly raised
deck = bpy.data.objects["BLOCK_MountainDeck"]
deps = bpy.context.evaluated_depsgraph_get()
bvh = BVHTree.FromObject(deck.evaluated_get(deps), deps)


def snap(x, y, lift=0.08):
    hit = bvh.ray_cast(Vector((x, y, 200)), Vector((0, 0, -1)))
    if hit[0] is not None:
        return hit[0].z + lift
    n = bvh.find_nearest(Vector((x, y, 0)))
    return (n[0].z + lift) if n[0] else 0.0


mat = bpy.data.materials.get("RE_SkiTrailMat")
if not mat:
    mat = bpy.data.materials.new("RE_SkiTrailMat")
mat.use_nodes = True
bsdf = mat.node_tree.nodes.get("Principled BSDF")
if bsdf:
    # sulco bem escuro — contraste alto na neve
    bsdf.inputs["Base Color"].default_value = (0.35, 0.45, 0.55, 1)
    bsdf.inputs["Roughness"].default_value = 0.98

tracks = [o for o in bpy.data.objects if o.name.startswith("RR_PisteTrack")]
for o in tracks:
    if o.type != "MESH":
        continue
    o.hide_viewport = False
    o.hide_render = False
    o.hide_set(False)
    # reset then boost scale so change is visible even if already scaled
    # dimensions were ~0.2 x 3 x 0.04 — make wider/taller visually
    o.scale = (2.4, max(o.scale.y, 1.0), 2.8)
    o.location.z = snap(o.location.x, o.location.y, 0.1)
    if o.data.materials:
        o.data.materials[0] = mat
    else:
        o.data.materials.append(mat)

print("TRAILS", len(tracks), "sample_scale", tuple(tracks[0].scale) if tracks else None)

# 3) Frame camera over mid-piste for a saved preview render
cam = bpy.data.objects.get("Camera")
if not cam:
    bpy.ops.object.camera_add()
    cam = bpy.context.active_object
    cam.name = "Camera"
cam.location = Vector((8, -80, 55))
cam.rotation_euler = (math.radians(62), 0, math.radians(10))
bpy.context.scene.camera = cam
bpy.context.scene.render.engine = "BLENDER_EEVEE"
bpy.context.scene.render.resolution_x = 1280
bpy.context.scene.render.resolution_y = 720
preview = r"C:\Users\leandro\Documents\jogo infowayduolingo\docs\refs\snowboard\escala-pass\no-nets-trails-preview.png"
bpy.context.scene.render.filepath = preview
try:
    bpy.ops.render.render(write_still=True)
    print("PREVIEW", preview, os.path.exists(preview))
except Exception as e:
    print("PREVIEW_FAIL", e)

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
print("export", n, "glb", os.path.getsize(GLB))

# Final check
left = sum(
    1
    for o in bpy.data.objects
    if is_protection_net(o.name)
)
print("nets_remaining", left)
