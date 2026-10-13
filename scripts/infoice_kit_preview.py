"""
Vitrine do kit (render de conferência, não vai para o jogo).

  blender -b --factory-startup --python scripts/infoice_kit_preview.py -- <saida_dir>

Monta um pedaço de neve com todos os assets do `infoice_kit` e renderiza
algumas vistas (Workbench, cor por vértice) para revisar o visual.
"""

import math
import os
import sys

import bmesh
import bpy
from mathutils import Vector, noise

sys.dont_write_bytecode = True  # sem __pycache__ em scripts/
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import infoice_kit as K  # noqa: E402

OUT = sys.argv[sys.argv.index("--") + 1] if "--" in sys.argv else os.path.abspath("kit-preview")
os.makedirs(OUT, exist_ok=True)

bpy.ops.wm.read_factory_settings(use_empty=True)


class Geo:
    def __init__(self):
        self.v, self.f, self.c = [], [], []

    def face(self, pts, color):
        i0 = len(self.v)
        self.v.extend(pts)
        self.f.append(tuple(range(i0, i0 + len(pts))))
        self.c.append(color)

    def build(self, name):
        me = bpy.data.meshes.new(name)
        me.from_pydata(self.v, [], self.f)
        me.update()
        attr = me.color_attributes.new("Col", "BYTE_COLOR", "CORNER")
        for poly, col in zip(me.polygons, self.c):
            for li in poly.loop_indices:
                attr.data[li].color = (*col, 1.0)
        bm = bmesh.new()
        bm.from_mesh(me)
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.001)
        bm.to_mesh(me)
        bm.free()
        ob = bpy.data.objects.new(name, me)
        bpy.context.collection.objects.link(ob)
        return ob


def chao(x, y):
    return noise.noise(Vector((x / 30, y / 30, 0.3))) * 0.8 - y * 0.06


g = Geo()
# Chão de neve
N, S = 40, 4.0
for i in range(-N, N):
    for j in range(-N, N):
        x0, y0 = i * S, j * S
        pts = [(x0, y0, chao(x0, y0)), (x0 + S, y0, chao(x0 + S, y0)),
               (x0 + S, y0 + S, chao(x0 + S, y0 + S)), (x0, y0 + S, chao(x0, y0 + S))]
        g.face(pts, K.SNOW)

# Lago com ilhota e paredão atrás
K.lago(g, -40, 40, chao(-40, 40) + 0.05, 22, seed=3)
K.paredao(g, -80, 72, -5, 88, chao, 28, prof=8, seed=5)
for k in range(5):
    K.rocha(g, -70 + k * 9, 20 - k * 3, chao(-70 + k * 9, 20 - k * 3) - 0.5, K.KIT.uniform(1.5, 3.5),
            K.KIT.uniform(2, 5), seed=k * 2.3)

# Vila: chalés, cabine, mesas, racks, gente
K.chale(g, 20, 30, chao(20, 30), w=11, d=8, andares=3, yaw=0.1)
K.chale(g, 42, 18, chao(42, 18), w=8, d=6.5, andares=2, yaw=-0.25)
K.chale(g, 8, 6, chao(8, 6), w=7, d=6, andares=1, yaw=0.4, parede=K.hexc("#6f8fa8"))
K.cabine(g, 34, -2, chao(34, -2), yaw=0.2)
for x, y in ((14, 14), (24, 12), (30, 22)):
    K.mesa_guarda_sol(g, x, y, chao(x, y), yaw=K.KIT.uniform(0, 3))
K.rack(g, 4, 20, chao(4, 20), yaw=0.3)
K.rack(g, 38, 6, chao(38, 6), yaw=-0.4)
K.multidao(g, 22, 10, chao, 26, 14)
K.cerca(g, [(-15, -10), (0, -14), (18, -16), (35, -12)], chao)
for x in (2, 26, 48):
    K.poste(g, x, -8, chao(x, -8))

# Estacionamento
for k in range(6):
    x, y = 10 + k * 3.2, -30
    K.carro(g, x, y, chao(x, y), yaw=math.pi / 2 + K.KIT.uniform(-0.05, 0.05))
for k in range(4):
    x, y = 10 + k * 3.2, -40
    K.carro(g, x, y, chao(x, y), yaw=-math.pi / 2)

ob = g.build("Kit")
print("[kit] faces", len(ob.data.polygons))

# Render EEVEE: sol baixo quente + céu azulado (perto do clima do jogo)
mat = bpy.data.materials.new("Kit")
mat.use_nodes = True
nt = mat.node_tree
bsdf = nt.nodes["Principled BSDF"]
bsdf.inputs["Roughness"].default_value = 0.9
ca = nt.nodes.new("ShaderNodeVertexColor")
ca.layer_name = "Col"
nt.links.new(ca.outputs["Color"], bsdf.inputs["Base Color"])
ob.data.materials.append(mat)
ob.data.polygons.foreach_set("use_smooth", [False] * len(ob.data.polygons))

scn = bpy.context.scene
scn.render.engine = "BLENDER_EEVEE"
scn.render.resolution_x, scn.render.resolution_y = 1600, 900
scn.view_settings.view_transform = "AgX"
scn.world = bpy.data.worlds.new("W")
scn.world.use_nodes = True
scn.world.node_tree.nodes["Background"].inputs["Color"].default_value = (0.62, 0.74, 0.92, 1)
scn.world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.9
sun = bpy.data.objects.new("Sol", bpy.data.lights.new("Sol", "SUN"))
sun.data.energy = 3.2
sun.data.color = (1.0, 0.93, 0.82)
sun.data.angle = 0.05
sun.rotation_euler = (math.radians(62), 0, math.radians(-35))
scn.collection.objects.link(sun)
cam = bpy.data.objects.new("Cam", bpy.data.cameras.new("Cam"))
scn.collection.objects.link(cam)
scn.camera = cam
cam.data.lens = 35


def shot(name, pos, alvo):
    cam.location = Vector(pos)
    d = Vector(alvo) - cam.location
    cam.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    scn.render.filepath = os.path.join(OUT, name)
    bpy.ops.render.render(write_still=True)


shot("01-geral.png", (60, -75, 55), (5, 20, 0))
shot("02-vila.png", (40, -18, 14), (22, 14, 3))
shot("03-lago.png", (-20, -5, 22), (-40, 45, 0))
shot("04-carros.png", (25, -50, 8), (16, -34, 0.5))
print("[kit] renders em", OUT)
