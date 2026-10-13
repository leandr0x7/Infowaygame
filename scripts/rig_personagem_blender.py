"""
Rig de personagem pronto (ex.: Meshy/FBX parado, braços para baixo) para o
snowboard do INFO ICE.

  blender -b --factory-startup --python scripts/rig_personagem_blender.py -- \
      <entrada.fbx> <saida.glb> [pasta_renders]

- Esqueleto com os nomes do RiderRig (Hips, Spine, Chest, Neck, Head,
  Left/RightArm, Left/RightForeArm, Left/RightUpLeg, Left/RightLeg): o jogo
  anima sozinho conforme a prancha (agacha no carve, torce, abre braços,
  freia, encolhe no ar e no grab) — ver src/features/snowboard-game/lib/riderRig.ts.
- Juntas posicionadas por medidas do próprio mesh (fatias por altura).
- Pesos automáticos (heat); pernas abertas na base (stance de snowboard).
- Texturas reduzidas para 1024 e exportadas em JPEG (leve no celular).
- Personagem olha para −Y (Blender) = +Z (glTF); esquerda do rider = +X.
"""

import math
import os
import sys

import bpy
from mathutils import Matrix, Vector

args = sys.argv[sys.argv.index("--") + 1:]
SRC, OUT = args[0], args[1]
RENDERS = args[2] if len(args) > 2 else None

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.fbx(filepath=SRC)
body = [o for o in bpy.data.objects if o.type == "MESH"][0]
body.name = "Body"
bpy.context.view_layer.objects.active = body
body.select_set(True)
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)

vs = [v.co.copy() for v in body.data.vertices]
H = max(v.z for v in vs)


def fatia(z, cond=lambda v: True, tol=0.015):
    return [v for v in vs if abs(v.z - z) < tol and cond(v)]


def centro(pts):
    n = max(1, len(pts))
    return Vector((sum(p.x for p in pts) / n, sum(p.y for p in pts) / n, sum(p.z for p in pts) / n))


# ---- juntas (medidas do mesh, proporções de um corpo de ~1.9)
def perna(lado, z):
    pts = fatia(z, lambda v: v.x * lado > 0.02)
    c = centro(pts)
    return Vector((c.x, c.y, z))


z_tornoz, z_joelho, z_quadril = 0.055 * H, 0.265 * H, 0.5 * H
JUNTAS = {}
for lado, L in ((1, "Left"), (-1, "Right")):
    JUNTAS[L + "Ankle"] = perna(lado, z_tornoz)
    JUNTAS[L + "Knee"] = perna(lado, z_joelho)
    k = JUNTAS[L + "Knee"]
    JUNTAS[L + "Hip"] = Vector((k.x * 0.85, k.y + 0.02, z_quadril))
    # Braço: o "osso" é o meio da faixa externa nas alturas do cotovelo/pulso
    braco = lambda z: centro(fatia(z, lambda v: v.x * lado > 0.22))  # noqa: E731
    JUNTAS[L + "Shoulder"] = Vector((0.21 * lado, -0.01, 0.765 * H))
    e = braco(0.59 * H)
    JUNTAS[L + "Elbow"] = Vector((e.x, e.y, 0.59 * H))
    w = braco(0.455 * H)
    JUNTAS[L + "Wrist"] = Vector((w.x, w.y, 0.455 * H))

pelvis = Vector((0, 0.0, z_quadril))
BONES = {
    "Hips": (pelvis, pelvis + Vector((0, 0, 0.055 * H)), None),
    "Spine": (pelvis + Vector((0, 0, 0.055 * H)), Vector((0, 0, 0.64 * H)), "Hips"),
    "Chest": (Vector((0, 0, 0.64 * H)), Vector((0, 0, 0.79 * H)), "Spine"),
    "Neck": (Vector((0, 0, 0.79 * H)), Vector((0, 0, 0.85 * H)), "Chest"),
    "Head": (Vector((0, 0, 0.85 * H)), Vector((0, 0, H)), "Neck"),
}
for L in ("Left", "Right"):
    BONES[L + "Arm"] = (JUNTAS[L + "Shoulder"], JUNTAS[L + "Elbow"], "Chest")
    BONES[L + "ForeArm"] = (JUNTAS[L + "Elbow"], JUNTAS[L + "Wrist"], L + "Arm")
    BONES[L + "UpLeg"] = (JUNTAS[L + "Hip"], JUNTAS[L + "Knee"], "Hips")
    BONES[L + "Leg"] = (JUNTAS[L + "Knee"], JUNTAS[L + "Ankle"], L + "UpLeg")

arm_data = bpy.data.armatures.new("Armature")
rig = bpy.data.objects.new("Armature", arm_data)
bpy.context.collection.objects.link(rig)
bpy.ops.object.select_all(action="DESELECT")
bpy.context.view_layer.objects.active = rig
bpy.ops.object.mode_set(mode="EDIT")
eb = {}
for name, (hd, tl, parent) in BONES.items():
    b = arm_data.edit_bones.new(name)
    b.head, b.tail = hd, tl
    b.roll = 0
    if parent:
        b.parent = eb[parent]
        b.use_connect = False
    eb[name] = b
bpy.ops.object.mode_set(mode="OBJECT")

# ---- pesos automáticos
body.select_set(True)
rig.select_set(True)
bpy.context.view_layer.objects.active = rig
bpy.ops.object.parent_set(type="ARMATURE_AUTO")

contagem = {g.name: 0 for g in body.vertex_groups}
for v in body.data.vertices:
    for gr in v.groups:
        if gr.weight > 0.2:
            contagem[body.vertex_groups[gr.group].name] += 1
vazios = [n for n in BONES if contagem.get(n, 0) == 0]
print("[rig] vertices por osso", contagem)
if vazios:
    # Heat falhou em algum osso: refaz por envelope (sempre cobre tudo)
    print("[rig] heat sem pesos em", vazios, "→ envelope")
    for g in list(body.vertex_groups):
        body.vertex_groups.remove(g)
    body.modifiers.clear()
    body.parent = None
    body.select_set(True)
    rig.select_set(True)
    bpy.context.view_layer.objects.active = rig
    bpy.ops.object.parent_set(type="ARMATURE_ENVELOPE")

# ---- braços colados no corpo: o heat divide a manga com o tronco e a manga
# "gruda" na jaqueta ao abrir o braço. Tudo que está fora da largura do
# tronco (medida pelas fatias) vai inteiro para o braço/antebraço.
def largura_tronco(z):
    # mãos/punho rente à barra da jaqueta (0.245) → manga solta (0.215)
    a, b = 0.47 * H, 0.55 * H
    u = min(1.0, max(0.0, (z - a) / (b - a)))
    return 0.245 + (0.215 - 0.245) * u


g = {vg.name: vg for vg in body.vertex_groups}
for L, s in (("Left", 1), ("Right", -1)):
    ze = JUNTAS[L + "Elbow"].z
    ombro_z = JUNTAS[L + "Shoulder"].z - 0.07 * H
    for v in body.data.vertices:
        x, z = v.co.x * s, v.co.z
        if z < 0.36 * H or z > ombro_z or x < largura_tronco(z):
            continue
        for vg in body.vertex_groups:
            vg.remove([v.index])
        # Perto do cotovelo mistura braço/antebraço (dobra suave)
        u = min(1.0, max(0.0, (z - (ze - 0.03 * H)) / (0.06 * H)))
        if u > 0:
            g[L + "Arm"].add([v.index], u, "REPLACE")
        if u < 1:
            g[L + "ForeArm"].add([v.index], 1 - u, "REPLACE")

# ---- stance: abre as pernas (pés ao longo da prancha) e grava como pose base
ABRE = math.radians(9)
bpy.context.view_layer.objects.active = rig
bpy.ops.object.mode_set(mode="POSE")
for L, s in (("Left", 1), ("Right", -1)):
    pb = rig.pose.bones[L + "UpLeg"]
    hd = pb.head.copy()
    R = Matrix.Translation(hd) @ Matrix.Rotation(-s * ABRE, 4, "Y") @ Matrix.Translation(-hd)
    pb.matrix = R @ pb.matrix
    bpy.context.view_layer.update()
bpy.ops.object.mode_set(mode="OBJECT")
bpy.context.view_layer.objects.active = body
bpy.ops.object.modifier_apply(modifier=body.modifiers[0].name)
bpy.context.view_layer.objects.active = rig
bpy.ops.object.mode_set(mode="POSE")
bpy.ops.pose.armature_apply(selected=False)
bpy.ops.object.mode_set(mode="OBJECT")
mod = body.modifiers.new("Armature", "ARMATURE")
mod.object = rig

# ---- material: tecido (sem metal), texturas 1024
for m in body.data.materials:
    if not m or not m.use_nodes:
        continue
    for n in m.node_tree.nodes:
        if n.type == "BSDF_PRINCIPLED":
            met = n.inputs["Metallic"]
            for link in list(met.links):
                m.node_tree.links.remove(link)
            met.default_value = 0.0
for img in bpy.data.images:
    if img.size[0] > 1024:
        img.scale(1024, 1024)

os.makedirs(os.path.dirname(OUT), exist_ok=True)
export = dict(
    filepath=OUT,
    export_format="GLB",
    export_skins=True,
    export_animations=False,
    export_apply=False,
    export_yup=True,
)
try:
    bpy.ops.export_scene.gltf(export_image_format="JPEG", export_image_quality=82, **export)
except TypeError:
    bpy.ops.export_scene.gltf(**export)
print("[rig] wrote", OUT, os.path.getsize(OUT) // 1024, "KB")

# ---- renders de conferência: parado e na pose de carve (como o jogo faz)
if RENDERS:
    os.makedirs(RENDERS, exist_ok=True)
    scn = bpy.context.scene
    scn.render.engine = "BLENDER_EEVEE"
    scn.render.resolution_x, scn.render.resolution_y = 700, 800
    scn.world = bpy.data.worlds.new("W")
    scn.world.use_nodes = True
    scn.world.node_tree.nodes["Background"].inputs["Color"].default_value = (0.8, 0.85, 0.92, 1)
    sun = bpy.data.objects.new("S", bpy.data.lights.new("S", "SUN"))
    sun.data.energy = 3
    sun.rotation_euler = (math.radians(50), 0, math.radians(30))
    scn.collection.objects.link(sun)
    cam = bpy.data.objects.new("C", bpy.data.cameras.new("C"))
    scn.collection.objects.link(cam)
    scn.camera = cam
    cam.data.type = "ORTHO"
    cam.data.ortho_scale = 2.2

    def pose(nome, rot):
        bpy.context.view_layer.objects.active = rig
        bpy.ops.object.mode_set(mode="POSE")
        for pb in rig.pose.bones:
            pb.rotation_mode = "XYZ"
            pb.rotation_euler = rot.get(pb.name, (0, 0, 0))
        bpy.ops.object.mode_set(mode="OBJECT")
        for vista, pos in (("frente", (0, -5, 0.95)), ("lado", (5, 0, 0.95))):
            cam.location = Vector(pos)
            cam.rotation_euler = (Vector((0, 0, 0.9)) - cam.location).to_track_quat("-Z", "Y").to_euler()
            scn.render.filepath = os.path.join(RENDERS, f"{nome}-{vista}.png")
            bpy.ops.render.render(write_still=True)

    pose("base", {})
    # Carve: agacha (coxa à frente, joelho dobra), tronco inclina, braços abrem
    pose("carve", {
        "LeftUpLeg": (-0.7, 0, 0), "RightUpLeg": (-0.7, 0, 0),
        "LeftLeg": (1.3, 0, 0), "RightLeg": (1.3, 0, 0),
        "Spine": (0.35, 0, 0), "Chest": (0.2, 0.3, 0),
        # (roll 0 com osso para baixo: −Z local abre o braço esquerdo para fora)
        "LeftArm": (0, 0, -0.7), "RightArm": (0, 0, 0.7),
        "LeftForeArm": (0.5, 0, 0), "RightForeArm": (0.5, 0, 0),
    })
    print("[rig] renders em", RENDERS)
