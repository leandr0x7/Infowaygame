"""
Gera os riders low-poly (estilo Grand Mountain) do snowboard.

  blender -b --factory-startup --python scripts/gen_riders_blender.py

Saída: public/models/characters/rider-*.glb
- Peças rígidas (peso 1 num osso) unidas num mesh skinned.
- Ossos: Hips, Spine, Chest, Neck, Head, LeftArm, LeftForeArm, LeftUpLeg,
  LeftLeg (+ Right*) — lidos por findBones / RiderRig (lib/riderRig.ts).
- Pernas abertas (stance de snowboard): no jogo o rider fica DE LADO na
  prancha, com os pés ao longo dela; o RiderRig agacha, torce e equilibra.
- Personagem olha para -Y (Blender) = +Z (glTF); esquerda do rider = +X.
"""

import math
import os

import bpy
from mathutils import Vector

OUT = os.path.join(
    os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
    "public", "models", "characters",
)

HIP = (0.11, 0.0, 0.92)
KNEE = (0.2, 0.0, 0.5)
ANKLE = (0.29, 0.0, 0.1)
SHOULDER = (0.26, 0.0, 1.34)
ELBOW = (0.37, 0.0, 1.09)
WRIST = (0.45, 0.0, 0.87)


def mirror(p):
    return (-p[0], p[1], p[2])


# (cabeça, cauda, pai)
BONES = {
    "Hips": ((0, 0, 0.92), (0, 0, 1.02), None),
    "Spine": ((0, 0, 1.02), (0, 0, 1.17), "Hips"),
    "Chest": ((0, 0, 1.17), (0, 0, 1.4), "Spine"),
    "Neck": ((0, 0, 1.4), (0, 0, 1.47), "Chest"),
    "Head": ((0, 0, 1.47), (0, 0, 1.88), "Neck"),
    "LeftArm": (SHOULDER, ELBOW, "Chest"),
    "LeftForeArm": (ELBOW, WRIST, "LeftArm"),
    "RightArm": (mirror(SHOULDER), mirror(ELBOW), "Chest"),
    "RightForeArm": (mirror(ELBOW), mirror(WRIST), "RightArm"),
    "LeftUpLeg": (HIP, KNEE, "Hips"),
    "LeftLeg": (KNEE, ANKLE, "LeftUpLeg"),
    "RightUpLeg": (mirror(HIP), mirror(KNEE), "Hips"),
    "RightLeg": (mirror(KNEE), mirror(ANKLE), "RightUpLeg"),
}

RIDERS = [
    dict(id="rider-byte", jacket=(0.05, 0.72, 0.85), pants=(0.9, 0.93, 0.96),
         skin=(0.78, 0.83, 0.88), accent=(0.99, 0.8, 0.1), boots=(0.12, 0.14, 0.2),
         head="robot"),
    dict(id="rider-pixel", jacket=(0.98, 0.45, 0.1), pants=(0.15, 0.3, 0.75),
         skin=(0.93, 0.72, 0.58), accent=(0.1, 0.85, 0.55), boots=(0.1, 0.1, 0.12),
         head="helmet"),
    dict(id="rider-hacker", jacket=(0.5, 0.25, 0.85), pants=(0.12, 0.13, 0.18),
         skin=(0.55, 0.38, 0.28), accent=(0.95, 0.2, 0.55), boots=(0.95, 0.95, 0.95),
         head="hood"),
    dict(id="rider-nuvem", jacket=(0.92, 0.95, 1.0), pants=(0.2, 0.45, 0.85),
         skin=(0.96, 0.8, 0.68), accent=(0.25, 0.65, 1.0), boots=(0.2, 0.25, 0.35),
         head="beanie", hair=(0.35, 0.22, 0.12), puffy=True),
    dict(id="rider-chip", jacket=(0.15, 0.65, 0.3), pants=(0.65, 0.55, 0.38),
         skin=(0.42, 0.28, 0.2), accent=(0.98, 0.85, 0.2), boots=(0.25, 0.18, 0.12),
         head="cap", hair=(0.08, 0.06, 0.05)),
    dict(id="rider-luna", jacket=(0.95, 0.35, 0.65), pants=(0.1, 0.1, 0.14),
         skin=(0.98, 0.84, 0.74), accent=(0.55, 0.9, 1.0), boots=(0.9, 0.9, 0.95),
         head="earmuffs", hair=(0.15, 0.08, 0.05)),
]


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def mat(name, rgb, emit=0.0):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (*rgb, 1)
    bsdf.inputs["Roughness"].default_value = 0.8
    if emit:
        bsdf.inputs["Emission Color"].default_value = (*rgb, 1)
        bsdf.inputs["Emission Strength"].default_value = emit
    return m


def part(kind, loc, scale, material, bone, rot=(0, 0, 0), verts=8):
    if kind == "box":
        bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    elif kind == "cyl":
        bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=0.5, depth=1, location=loc, rotation=rot)
    else:
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=0.5, location=loc)
    ob = bpy.context.active_object
    ob.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    ob.data.materials.append(material)
    vg = ob.vertex_groups.new(name=bone)
    vg.add([v.index for v in ob.data.vertices], 1.0, "REPLACE")
    return ob


def limb(a, b, radius, material, bone):
    va, vb = Vector(a), Vector(b)
    d = vb - va
    rot = d.to_track_quat("Z", "Y").to_euler()
    return part("cyl", (va + vb) / 2, (radius * 2, radius * 2, d.length), material, bone, rot, 6)


def build(r):
    reset()
    jacket = mat("Jacket", r["jacket"])
    pants = mat("Pants", r["pants"])
    skin = mat("Skin", r["skin"])
    accent = mat("Accent", r["accent"], emit=0.5)
    boots = mat("Boots", r["boots"])
    dark = mat("Visor", (0.05, 0.06, 0.09))
    hair = mat("Hair", r.get("hair", (0.1, 0.08, 0.06)))
    white = mat("White", (0.97, 0.97, 0.99))
    puffy = 1.12 if r.get("puffy") else 1.0

    P = []
    # Tronco
    P.append(part("box", (0, 0, 0.97), (0.38, 0.24, 0.17), pants, "Hips"))
    P.append(part("box", (0, 0, 1.11), (0.4 * puffy, 0.26 * puffy, 0.2), jacket, "Spine"))
    P.append(part("box", (0, 0, 1.29), (0.48 * puffy, 0.29 * puffy, 0.25), jacket, "Chest"))
    P.append(part("box", (0, -0.15 * puffy, 1.29), (0.49 * puffy, 0.02, 0.06), accent, "Chest"))
    P.append(part("cyl", (0, 0, 1.43), (0.15, 0.15, 0.1), skin, "Neck"))

    for side, s in (("Left", 1), ("Right", -1)):
        sh = SHOULDER if s > 0 else mirror(SHOULDER)
        el = ELBOW if s > 0 else mirror(ELBOW)
        wr = WRIST if s > 0 else mirror(WRIST)
        hp = HIP if s > 0 else mirror(HIP)
        kn = KNEE if s > 0 else mirror(KNEE)
        an = ANKLE if s > 0 else mirror(ANKLE)
        P.append(part("sphere", sh, (0.17 * puffy,) * 3, jacket, f"{side}Arm"))
        P.append(limb(sh, el, 0.068 * puffy, jacket, f"{side}Arm"))
        P.append(part("sphere", el, (0.13 * puffy,) * 3, jacket, f"{side}ForeArm"))
        P.append(limb(el, wr, 0.062 * puffy, jacket, f"{side}ForeArm"))
        P.append(part("sphere", (wr[0], 0, wr[2] - 0.04), (0.14, 0.14, 0.14), accent, f"{side}ForeArm"))
        P.append(limb(hp, kn, 0.092, pants, f"{side}UpLeg"))
        P.append(part("sphere", kn, (0.17, 0.17, 0.17), pants, f"{side}Leg"))
        P.append(limb(kn, an, 0.08, pants, f"{side}Leg"))
        # Bota apontando pra frente (no jogo = atravessada na prancha)
        P.append(part("box", (an[0], -0.04, 0.07), (0.17, 0.3, 0.14), boots, f"{side}Leg"))

    # Cabeça (maior: lê de longe na câmera)
    h = r["head"]
    HZ = 1.66

    def face(y=-0.19):
        for x in (-0.07, 0.07):
            P.append(part("box", (x, y, HZ + 0.02), (0.05, 0.02, 0.07), dark, "Head"))

    if h == "robot":
        P.append(part("box", (0, 0, HZ), (0.4, 0.36, 0.34), skin, "Head"))
        P.append(part("box", (0, -0.181, HZ + 0.01), (0.31, 0.01, 0.17), dark, "Head"))
        for x in (-0.07, 0.07):
            P.append(part("box", (x, -0.19, HZ + 0.02), (0.06, 0.01, 0.05), accent, "Head"))
        P.append(part("cyl", (0, 0, HZ + 0.25), (0.025, 0.025, 0.16), skin, "Head"))
        P.append(part("sphere", (0, 0, HZ + 0.35), (0.08, 0.08, 0.08), accent, "Head"))
    elif h == "helmet":
        P.append(part("sphere", (0, 0, HZ - 0.02), (0.36, 0.36, 0.36), skin, "Head"))
        P.append(part("sphere", (0, 0.01, HZ + 0.05), (0.41, 0.41, 0.36), accent, "Head"))
        P.append(part("box", (0, -0.18, HZ), (0.33, 0.07, 0.11), dark, "Head"))
    elif h == "hood":
        P.append(part("sphere", (0, 0, HZ - 0.02), (0.35, 0.35, 0.36), skin, "Head"))
        P.append(part("sphere", (0, 0.04, HZ + 0.02), (0.42, 0.41, 0.41), jacket, "Head"))
        P.append(part("box", (0, -0.18, HZ - 0.02), (0.24, 0.04, 0.2), skin, "Head"))
        face(-0.205)
        for x in (-0.21, 0.21):
            P.append(part("cyl", (x, 0, HZ), (0.13, 0.13, 0.07), accent, "Head", (0, math.pi / 2, 0)))
        P.append(part("box", (0, 0, HZ + 0.21), (0.44, 0.05, 0.035), accent, "Head"))
    elif h == "beanie":
        P.append(part("sphere", (0, 0, HZ - 0.02), (0.36, 0.36, 0.38), skin, "Head"))
        face()
        P.append(part("sphere", (0, 0.02, HZ + 0.1), (0.39, 0.39, 0.3), accent, "Head"))
        P.append(part("cyl", (0, 0.02, HZ + 0.02), (0.4, 0.4, 0.07), white, "Head", verts=10))
        P.append(part("sphere", (0, 0.02, HZ + 0.3), (0.13, 0.13, 0.13), white, "Head"))
        P.append(part("box", (0, -0.1, HZ + 0.1), (0.3, 0.08, 0.09), dark, "Head"))  # óculos na testa
    elif h == "cap":
        P.append(part("sphere", (0, 0, HZ - 0.02), (0.36, 0.36, 0.38), skin, "Head"))
        face()
        P.append(part("sphere", (0, 0.02, HZ + 0.09), (0.38, 0.38, 0.25), accent, "Head"))
        P.append(part("box", (0, 0.24, HZ + 0.04), (0.26, 0.2, 0.03), accent, "Head"))  # aba pra trás
        P.append(part("box", (0, 0.13, HZ - 0.12), (0.3, 0.12, 0.12), hair, "Head"))
    else:  # earmuffs + rabo de cavalo
        P.append(part("sphere", (0, 0, HZ - 0.02), (0.36, 0.36, 0.38), skin, "Head"))
        face()
        P.append(part("sphere", (0, 0.03, HZ + 0.07), (0.39, 0.39, 0.3), hair, "Head"))
        for x in (-0.19, 0.19):
            P.append(part("sphere", (x, 0, HZ - 0.02), (0.13, 0.13, 0.13), accent, "Head"))
        P.append(part("box", (0, 0, HZ + 0.17), (0.4, 0.05, 0.035), accent, "Head"))
        P.append(part("sphere", (0, 0.24, HZ - 0.04), (0.13, 0.13, 0.13), hair, "Head"))
        P.append(part("sphere", (0, 0.29, HZ - 0.2), (0.11, 0.11, 0.16), hair, "Head"))

    bpy.ops.object.select_all(action="DESELECT")
    for p in P:
        p.select_set(True)
    bpy.context.view_layer.objects.active = P[0]
    bpy.ops.object.join()
    body = bpy.context.active_object
    body.name = f"{r['id']}_Body"
    bpy.ops.object.shade_flat()

    arm_data = bpy.data.armatures.new("Armature")
    rig = bpy.data.objects.new("Armature", arm_data)
    bpy.context.collection.objects.link(rig)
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

    body.parent = rig
    mod = body.modifiers.new("Armature", "ARMATURE")
    mod.object = rig

    path = os.path.join(OUT, f"{r['id']}.glb")
    bpy.ops.export_scene.gltf(
        filepath=path,
        export_format="GLB",
        export_skins=True,
        export_animations=False,
        export_apply=False,
        export_yup=True,
    )
    print("[riders] wrote", path, len(body.data.polygons), "faces")


for rider in RIDERS:
    build(rider)
