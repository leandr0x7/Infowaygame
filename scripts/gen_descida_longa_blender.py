"""
Mapa "Descida Longa" (estilo Grand Mountain) — ~3 min de descida.

  blender -b --factory-startup --python scripts/gen_descida_longa_blender.py

Saída:
  public/models/environment/glacier/descida-longa.glb   (runtime)
  public/models/environment/glacier/Descida_Longa.blend (editar à mão)

Contrato com o jogo (ResortMapRoot / propColliders):
  - Deck em tiles `BLOCK_MountainDeck_Txx` (raycast; tiles = culling + raycast barato).
  - Cume em Y=0, descida para −Y. 1 unidade Blender = 1 unidade de jogo
    (RUN_FINISH_SCROLL − START_SCROLL = RUN_LEN).
  - Props mesclados por tile (`Props_Txx`) com cor por vértice e UM material
    → poucas draw calls. Colisores vão em `MAP_COLLIDERS` (extras JSON).
  - Park: `RE_ParkKicker_n` / `RE_ParkBox_n` (nomes lidos pelo runtime).
  - Game X = −Blender X (o runtime gira 180°): lift em Blender X=−45 → jogo +45.
"""

import json
import math
import os
import random

import bmesh
import bpy
from mathutils import noise, Vector

import sys

sys.dont_write_bytecode = True  # sem __pycache__ em scripts/
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import infoice_kit as K  # noqa: E402  (assets: rocha, lago, chalé, gente, carro…)

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# ICE_MAP_OUT: gera em outra pasta (comparar antes de sobrescrever o do jogo)
OUT_DIR = os.environ.get("ICE_MAP_OUT") or os.path.join(ROOT, "public", "models", "environment", "glacier")
GLB = os.path.join(OUT_DIR, "descida-longa.glb")
BLEND = os.path.join(OUT_DIR, "Descida_Longa.blend")

RUN_LEN = 3400.0
HALF_W = 190.0
STEP_X = 4.0
TILE_LEN = 50.0
ROWS_PER_TILE = 12
CORRIDOR = 24.0  # meia-largura da pista tratada (sem árvores)

random.seed(7)

# (t, graus) — perfil de inclinação ao longo da descida.
# Equilíbrio do atrito ≈ 4°: abaixo disso a prancha para (vila).
SLOPE = [
    (0.00, 6), (0.025, 7), (0.04, 18), (0.11, 21), (0.13, 27), (0.21, 25),
    (0.23, 12), (0.29, 13), (0.31, 30), (0.37, 31), (0.39, 8), (0.43, 8),
    (0.45, 16), (0.53, 15), (0.55, 23), (0.65, 21), (0.67, 17), (0.75, 18),
    # Vila em ~5°: a prancha atravessa a vila deslizando devagar até a chegada
    (0.77, 26), (0.85, 24), (0.87, 12), (0.92, 10), (0.94, 5.5), (1.00, 4.6),
]


def slope_deg(t):
    for (t0, a0), (t1, a1) in zip(SLOPE, SLOPE[1:]):
        if t <= t1:
            u = (t - t0) / max(1e-6, t1 - t0)
            return a0 + (a1 - a0) * u
    return SLOPE[-1][1]


# Altura base H(s) integrada a cada 1u
H = [0.0] * (int(RUN_LEN) + 2)
for i in range(1, len(H)):
    H[i] = H[i - 1] - math.tan(math.radians(slope_deg(i / RUN_LEN)))
TOP = -H[-1]


def base_h(s):
    s = min(max(s, 0.0), RUN_LEN)
    i = int(s)
    f = s - i
    return TOP + H[i] * (1 - f) + H[min(i + 1, len(H) - 1)] * f


def win(t, a, b, fade=0.02):
    """Janela suave [a, b] em t."""
    if t < a - fade or t > b + fade:
        return 0.0
    u = min(1.0, (t - (a - fade)) / fade, ((b + fade) - t) / fade)
    return u * u * (3 - 2 * u)


def smooth01(u):
    u = min(1.0, max(0.0, u))
    return u * u * (3 - 2 * u)


# Penhasco com cornija na mata íngreme (Blender +X = esquerda da tela)
CLIFF_S = 2830.0
CLIFF_X = (30.0, 70.0)


def cliff(x, s):
    if s < CLIFF_S - 12 or s > CLIFF_S + 70:
        return 0.0
    wx = smooth01((x - CLIFF_X[0] + 6) / 6) * smooth01((CLIFF_X[1] + 6 - x) / 6)
    if wx <= 0:
        return 0.0
    lip = 0.9 * math.exp(-((s - CLIFF_S + 2.5) / 2.2) ** 2)
    drop = 6.0 * smooth01((s - CLIFF_S) / 3.0) * (1 - smooth01((s - CLIFF_S - 12) / 55))
    return wx * (lip - drop)


def raw_height(x, s):
    t = s / RUN_LEN
    h = base_h(s)
    calm = 1.0 - max(win(t, 0, 0.03), win(t, 0.935, 1.0))
    h += noise.noise(Vector((x / 55, s / 55, 0.3))) * 3.2 * calm
    # Grão fino baixo: em velocidade cada calombo de 14u vira um "degrau"
    h += noise.noise(Vector((x / 14, s / 14, 5.1))) * 0.18 * calm
    # Ondulações (rollers) diagonais
    roll = win(t, 0.13, 0.21) + win(t, 0.67, 0.75)
    h += math.sin((s + 0.35 * x) / 26 * 2 * math.pi) * 1.5 * roll
    # Bowl lateral (lado jogo +X = Blender −X)
    h -= 13 * math.exp(-((x + 85) / 32) ** 2) * win(t, 0.12, 0.22, 0.03)
    # Crista na face íngreme
    h += 9 * math.exp(-((x - 62) / 13) ** 2) * win(t, 0.30, 0.38)
    # Canal raso onde o halfpipe é construído
    h -= 4 * math.exp(-(x / 22) ** 2) * win(t, 0.55, 0.65, 0.025)
    h += cliff(x, s)
    # Paredes do vale: mantém o rider na montanha sem parede invisível
    d = abs(x)
    if d > 110:
        h += ((d - 110) / 80) ** 2 * 48
    return h


# Lombadas transversais: com velocidade o rider decola sozinho (física de voo)
LOMBADAS = [220, 290, 360, 2470, 2510]

# Estradas de neve (caminho de snowcat): pernas em zigue-zague cruzando a encosta.
# Rota alternativa mais plana; a borda de baixo vira um mini-salto.
ESTRADAS = [
    [(100, 455), (-100, 560), (100, 665)],
    [(100, 2560), (-100, 2640), (100, 2720)],
]
ROAD_W = 9.0
ROAD_BLEND = 6.0
_SEGS = []
for est in ESTRADAS:
    for (x0, s0), (x1, s1) in zip(est, est[1:]):
        _SEGS.append((x0, s0, x1, s1, raw_height(x0, s0), raw_height(x1, s1)))


def road_at(x, s):
    """(peso 0..1, nível da estrada, u) do segmento mais próximo."""
    best = (0.0, 0.0, 0.0)
    for x0, s0, x1, s1, h0, h1 in _SEGS:
        dx, ds = x1 - x0, s1 - s0
        L2 = dx * dx + ds * ds
        u = max(0.0, min(1.0, ((x - x0) * dx + (s - s0) * ds) / L2))
        px, ps = x0 + dx * u, s0 + ds * u
        d = math.hypot(x - px, s - ps)
        if d > ROAD_W / 2 + ROAD_BLEND:
            continue
        w = 1.0 if d <= ROAD_W / 2 else 1 - (d - ROAD_W / 2) / ROAD_BLEND
        w = w * w * (3 - 2 * w)
        if w > best[0]:
            # Plana só na largura: segue o terreno ao longo do caminho (sem paredão)
            best = (w, raw_height(px, ps), u)
    return best


# Lago congelado no respiro (Blender X=−80 → jogo +80): bacia plana sob o gelo
LAKE_X, LAKE_S, LAKE_R, LAKE_SEED = -80.0, RUN_LEN * 0.41, 24.0, 3.0
LAKE_Z = raw_height(LAKE_X, LAKE_S)


def lake_w(x, s):
    """Peso 0..1 da bacia do lago (1 dentro da margem, some em 14 u)."""
    dx, dy = x - LAKE_X, LAKE_S - s
    d = math.hypot(dx, dy)
    if d > LAKE_R * 1.45 + 16:
        return 0.0
    rim = K.lago_raio(math.atan2(dy, dx), LAKE_R, LAKE_SEED) + 1.0
    return 1.0 if d < rim else 1 - smooth01((d - rim) / 14)


# Cabana na floresta: clareira ao lado da trilha (Blender +X = esquerda da tela)
CABANA_X, CABANA_S = 90.0, RUN_LEN * 0.262
# Platôs (corta/aterra a encosta de ~12° sob a cabana e o laguinho)
TERRACOS = [(CABANA_X, CABANA_S, 7.5), (CABANA_X + 4, CABANA_S + 16, 7.0)]
TERRACO_Z = [raw_height(x, s) for x, s, _ in TERRACOS]


def height(x, s):
    h = raw_height(x, s)
    lw = lake_w(x, s)
    if lw > 0:
        h += (LAKE_Z - 0.12 - h) * lw
    for (cx, cs, r), zt in zip(TERRACOS, TERRACO_Z):
        d = math.hypot(x - cx, s - cs)
        if d < r + 9:
            w = 1.0 if d < r else 1 - smooth01((d - r) / 9)
            h += (zt - h) * w
    for sr in LOMBADAS:
        h += 1.7 * math.exp(-((s - sr) / 5.5) ** 2) * (0.75 + 0.25 * noise.noise(Vector((x / 30, sr, 2.0))))
    w, lvl, _ = road_at(x, s)
    if w > 0:
        h += (lvl - h) * w
    return h


# ---------------------------------------------------------------- mesh utils

class Geo:
    """Acumula tris/quads com cor por face → um mesh só."""

    def __init__(self):
        self.v, self.f, self.c = [], [], []

    def face(self, pts, color):
        i0 = len(self.v)
        self.v.extend(pts)
        self.f.append(tuple(range(i0, i0 + len(pts))))
        self.c.append(color)

    def build(self, name, material):
        me = bpy.data.meshes.new(name)
        me.from_pydata(self.v, [], self.f)
        me.update()
        attr = me.color_attributes.new("Col", "BYTE_COLOR", "CORNER")
        for poly, col in zip(me.polygons, self.c):
            for li in poly.loop_indices:
                attr.data[li].color = (*col, 1.0)
        # Faces nascem com vértices próprios; funde → GLB bem menor
        bm = bmesh.new()
        bm.from_mesh(me)
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.001)
        bm.to_mesh(me)
        bm.free()
        me.materials.append(material)
        ob = bpy.data.objects.new(name, me)
        bpy.context.collection.objects.link(ob)
        return ob


def hexc(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))


def ring(cx, cy, z, r, n, rot=0.0):
    return [
        (cx + math.cos(rot + i / n * 2 * math.pi) * r,
         cy + math.sin(rot + i / n * 2 * math.pi) * r, z)
        for i in range(n)
    ]


def cone(g, cx, cy, z0, z1, r, n, color, rot=0.0):
    base = ring(cx, cy, z0, r, n, rot)
    tip = (cx, cy, z1)
    for i in range(n):
        g.face([base[i], base[(i + 1) % n], tip], color)


def prism(g, cx, cy, z0, z1, r, n, color, rot=0.0, r_top=None):
    a = ring(cx, cy, z0, r, n, rot)
    b = ring(cx, cy, z1, r if r_top is None else r_top, n, rot)
    for i in range(n):
        j = (i + 1) % n
        g.face([a[i], a[j], b[j], b[i]], color)
    g.face(b[::-1][::-1], color)


def box(g, cx, cy, z0, sx, sy, sz, color, roof=None, yaw=0.0):
    cs, sn = math.cos(yaw), math.sin(yaw)

    def p(x, y, z):
        return (cx + x * cs - y * sn, cy + x * sn + y * cs, z0 + z)

    hx, hy = sx / 2, sy / 2
    c = [p(-hx, -hy, 0), p(hx, -hy, 0), p(hx, hy, 0), p(-hx, hy, 0)]
    t = [p(-hx, -hy, sz), p(hx, -hy, sz), p(hx, hy, sz), p(-hx, hy, sz)]
    for i in range(4):
        j = (i + 1) % 4
        g.face([c[i], c[j], t[j], t[i]], color)
    if roof:
        rh = sz * 0.55
        r0 = p(-hx - 0.4, 0, sz + rh)
        r1 = p(hx + 0.4, 0, sz + rh)
        e = [p(-hx - 0.4, -hy - 0.5, sz), p(hx + 0.4, -hy - 0.5, sz),
             p(hx + 0.4, hy + 0.5, sz), p(-hx - 0.4, hy + 0.5, sz)]
        g.face([e[0], e[1], r1, r0], roof)
        g.face([e[2], e[3], r0, r1], roof)
        g.face([t[0], t[3], r0], color)
        g.face([t[1], r1, t[2]], color)
    else:
        g.face(t, color)


# ------------------------------------------------------------------- scene

bpy.ops.wm.read_factory_settings(use_empty=True)


def color_material(name):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    bsdf.inputs["Roughness"].default_value = 0.85
    ca = nt.nodes.new("ShaderNodeVertexColor")
    ca.layer_name = "Col"
    nt.links.new(ca.outputs["Color"], bsdf.inputs["Base Color"])
    return m


PROPS_MAT = color_material("Props")
SNOW_MAT = bpy.data.materials.new("Snow")
SNOW_MAT.use_nodes = True
SNOW_MAT.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (0.95, 0.97, 1, 1)

# ---- deck em tiles
n_tiles = int(RUN_LEN / TILE_LEN)
xs = [-HALF_W + i * STEP_X for i in range(int(2 * HALF_W / STEP_X) + 1)]
for ti in range(n_tiles):
    s0 = ti * TILE_LEN
    verts, faces = [], []
    for r in range(ROWS_PER_TILE + 1):
        s = s0 + r * TILE_LEN / ROWS_PER_TILE
        for x in xs:
            verts.append((x, -s, height(x, s)))
    w = len(xs)
    for r in range(ROWS_PER_TILE):
        for c in range(w - 1):
            a = r * w + c
            faces.append((a, a + 1, a + w + 1, a + w))
    me = bpy.data.meshes.new(f"BLOCK_MountainDeck_T{ti:02d}")
    me.from_pydata(verts, [], faces)
    me.update()
    me.materials.append(SNOW_MAT)
    ob = bpy.data.objects.new(me.name, me)
    bpy.context.collection.objects.link(ob)

# ---- props por tile
tiles = [Geo() for _ in range(n_tiles + 8)]
colliders = []  # [kind, bx, by, r, h]


def tile_for(s):
    return tiles[max(0, min(len(tiles) - 1, int(s // TILE_LEN)))]


PINE_D = hexc("#2f5d46")
PINE_L = hexc("#3f7a57")
TRUNK = hexc("#6b4a33")
SNOW = hexc("#f2f6fb")
ROCK = hexc("#7d8794")
ROCK_D = hexc("#5d6673")


def snowy_tier(g, x, y, z0, z1, r, n, green, rot):
    """Camada do pinheiro: borda verde embaixo, neve acumulada em cima."""
    base = ring(x, y, z0, r, n, rot)
    mid = ring(x, y, z0 + (z1 - z0) * 0.3, r * 0.78, n, rot + 0.15)
    tip = (x, y, z1)
    for i in range(n):
        j = (i + 1) % n
        g.face([base[i], base[j], mid[j], mid[i]], green)
        g.face([mid[i], mid[j], tip], SNOW)


def pine(x, s, scale):
    g = tile_for(s)
    z = height(x, s) - 0.3
    y = -s
    rot = random.random() * 6.28
    prism(g, x, y, z, z + 1.6 * scale, 0.28 * scale, 4, TRUNK, rot)
    snowy_tier(g, x, y, z + 1.2 * scale, z + 4.6 * scale, 2.4 * scale, 7, PINE_D, rot)
    snowy_tier(g, x, y, z + 3.2 * scale, z + 6.4 * scale, 1.8 * scale, 7, PINE_D, rot + 0.4)
    snowy_tier(g, x, y, z + 5.2 * scale, z + 7.9 * scale, 1.1 * scale, 6, PINE_L, rot + 0.8)
    colliders.append(["Pine", x, y, round(1.2 * scale, 2), round(7.9 * scale, 1)])


def rock(x, s, r):
    g = tile_for(s)
    z = height(x, s) - r * 0.35
    y = -s
    rot = random.random() * 6.28
    random.uniform(-0.3, 0.3)  # sorteio do gerador antigo: mantém a sequência do mapa
    alto = r * random.uniform(0.9, 1.3)
    K.rocha(g, x, y, z, r, alto, seed=x * 0.37 + s * 0.11, n=7, rings=3, yaw=rot,
            ledges=False, snow_min=0.45)
    colliders.append(["Rock", x, y, round(r * 0.9, 2), round(r * 1.2, 1)])


def trilha_x(s):
    """Centro da trilha da floresta (lado esquerdo na tela = Blender +X)."""
    return 70 + 10 * math.sin(s / 35)


TRILHA_T = (0.22, 0.30)


# Estruturas do circuito radical (Blender x, s)
MEGA_S = [1085.0, 1160.0, 1235.0]
PIPE_S = (1890.0, 2190.0)
CAVE_X, CAVE_S = 50.0, (1570.0, 1690.0)
RAILS = [(-5.0, 2925.0, 22.0), (5.0, 2965.0, 22.0), (0.0, 3012.0, 26.0)]


# Paredões de rocha nas encostas do vale: (x0, s0, x1, s1, altura, lado).
# lado: −1 = frente à direita de quem vai de p0→p1 (ver infoice_kit.paredao).
PAREDOES = [
    (150, 170, 158, 250, 26, -1),
    (-150, 820, -162, 905, 30, 1),
    (152, 960, 160, 1040, 34, -1),
    (LAKE_X - 46, LAKE_S - 45, LAKE_X - 52, LAKE_S + 40, 30, 1),
    (-152, 1760, -158, 1850, 28, 1),
    (148, 2280, 156, 2370, 32, -1),
    (-150, 2980, -160, 3070, 24, 1),
]


def perto_paredao(x, s, folga=12.0):
    for x0, s0, x1, s1, _, _ in PAREDOES:
        dx, ds = x1 - x0, s1 - s0
        u = max(0.0, min(1.0, ((x - x0) * dx + (s - s0) * ds) / (dx * dx + ds * ds)))
        if math.hypot(x - (x0 + dx * u), s - (s0 + ds * u)) < folga:
            return True
    return False


def zona_livre(x, s):
    """Sem árvores/pedras: caverna, penhasco, halfpipe, trilhos, lago e paredões."""
    if lake_w(x, s) > 0.05 or perto_paredao(x, s):
        return True
    if math.hypot(x - CABANA_X, s - CABANA_S - 6) < 20:
        return True  # clareira da cabana
    if CAVE_S[0] - 30 < s < CAVE_S[1] + 20 and abs(x - CAVE_X) < 14:
        return True
    if CLIFF_S - 50 < s < CLIFF_S + 70 and CLIFF_X[0] - 8 < x < CLIFF_X[1] + 8:
        return True
    if PIPE_S[0] - 20 < s < PIPE_S[1] + 20 and abs(x) < 26:
        return True
    return 2900 < s < 3080 and abs(x) < 16


def tree_density(x, t):
    s = t * RUN_LEN
    if zona_livre(x, s):
        return 0.0
    if road_at(x, s)[0] > 0.15:
        return 0.0  # estrada limpa
    if TRILHA_T[0] < t < TRILHA_T[1] and 40 < x < 100:
        # Mata fechada com uma trilha estreita sinuosa
        return 0.0 if abs(x - trilha_x(s)) < 4.5 else 0.85
    d = abs(x)
    if d < CORRIDOR:
        return 0.12 * win(t, 0.23, 0.29)  # glade: árvores soltas no meio
    if t < 0.03 or t > 0.935:
        return 0.0
    forest = max(win(t, 0.23, 0.29) * 0.55, win(t, 0.67, 0.75) * 0.4,
                 win(t, 0.77, 0.86) * 0.65)
    cluster = 0.5 + 0.5 * noise.noise(Vector((x / 45, t * RUN_LEN / 45, 9.0)))
    dens = max(forest, 0.22 if cluster > 0.72 else 0.03)
    if d > 140:
        dens = max(dens, 0.45)  # encostas do vale
    return dens


# Árvores (malha jitter 9u)
for s in range(20, int(RUN_LEN) - 10, 9):
    for x in range(-182, 183, 9):
        xx = x + random.uniform(-3.5, 3.5)
        ss = s + random.uniform(-3.5, 3.5)
        if random.random() < tree_density(xx, ss / RUN_LEN):
            pine(xx, ss, random.uniform(0.8, 1.45))

# Pedras: laterais + face íngreme
for _ in range(260):
    s = random.uniform(60, RUN_LEN * 0.93)
    t = s / RUN_LEN
    side = random.choice((-1, 1))
    x = side * random.uniform(CORRIDOR + 6, 175)
    if win(t, 0.30, 0.38) and random.random() < 0.5:
        x = random.uniform(40, 85)  # crista
    if road_at(x, s)[0] > 0.05 or zona_livre(x, s):
        continue
    rock(x, s, random.uniform(1.0, 3.2))

# Balizas da pista (azul/laranja estilo GMA) — sem colisor
POLE_A = hexc("#2563eb")
POLE_B = hexc("#f97316")
for i, s in enumerate(range(60, int(RUN_LEN * 0.93), 45)):
    for side in (-1, 1):
        x = side * (CORRIDOR + 2)
        z = height(x, s)
        prism(tile_for(s), x, -s, z, z + 2.3, 0.09, 4, POLE_A if side < 0 else POLE_B)

# Lago congelado: gelo + ilhota + gente patinando + cabine e mesa na margem


def hfun(x, y):
    return height(x, -y)


gl = tile_for(LAKE_S)
K.lago(gl, LAKE_X, -LAKE_S, LAKE_Z, LAKE_R, seed=LAKE_SEED)
colliders.append(["Rock", round(LAKE_X - LAKE_R * 0.18, 2), round(-LAKE_S + LAKE_R * 0.12, 2),
                  round(LAKE_R * 0.2, 2), 4])
for k in range(9):
    a = K.KIT.uniform(0, 6.28)
    d = K.KIT.uniform(0.3, 0.7) * LAKE_R
    K.pessoa(gl, LAKE_X + math.cos(a) * d, -LAKE_S + math.sin(a) * d, LAKE_Z,
             yaw=K.KIT.uniform(0, 6.28), pose=K.KIT.choice(("em_pe", "acenando", "em_pe")))
cx_, cs_ = LAKE_X + 31, LAKE_S - 14
K.cabine(gl, cx_, -cs_, height(cx_, cs_), yaw=math.pi / 2)
colliders.append(["Ticket", cx_, -cs_, 2.0, 3.5])
K.mesa_guarda_sol(gl, cx_ - 2, -(cs_ + 6), height(cx_ - 2, cs_ + 6))
K.multidao(gl, cx_ - 4, -(cs_ + 3), hfun, 6, 5)

# Paredões de rocha crespa nas encostas (colisor a cada ~9 u)
for i, (x0, s0, x1, s1, alt, lado) in enumerate(PAREDOES):
    K.paredao(tile_for((s0 + s1) / 2), x0, -s0, x1, -s1, hfun, alt, prof=8.0, seed=21 + i * 7, lado=lado)
    n = max(1, int(math.hypot(x1 - x0, s1 - s0) / 9))
    for k in range(n + 1):
        u = k / n
        colliders.append(["Cliff", round(x0 + (x1 - x0) * u, 2), round(-(s0 + (s1 - s0) * u), 2), 5.0, alt])

# ---- Cabana na floresta: fogueira com gente sentada, lenha, trenó e laguinho
gc = tile_for(CABANA_S)
zc = TERRACO_Z[0]
K.cabana(gc, CABANA_X, -CABANA_S, zc, yaw=-math.pi / 2)  # porta para a trilha
colliders.append(["Cabin", CABANA_X, -CABANA_S, 4.5, 5])
K.lenha(gc, CABANA_X + 1.5, -(CABANA_S + 4.6), zc)
K.treno(gc, CABANA_X - 5.2, -(CABANA_S - 3.2), zc, yaw=0.4)
fx, fs_ = CABANA_X - 8.5, CABANA_S + 1.5
K.fogueira(gc, fx, -fs_, height(fx, fs_))
colliders.append(["Rock", fx, -fs_, 1.1, 1.5])
for k in range(3):
    a = 0.6 + k * 2.1
    bx, bs = fx + math.cos(a) * 2.6, fs_ + math.sin(a) * 2.6
    K.banco_tora(gc, bx, -bs, height(bx, bs), yaw=-a + math.pi / 2)
    for o in (-0.55, 0.55):
        px = bx + math.cos(a + math.pi / 2) * o
        ps_ = bs + math.sin(a + math.pi / 2) * o
        # Sentados de frente para o fogo
        K.pessoa(gc, px + math.cos(a) * 0.35, -(ps_ + math.sin(a) * 0.35), height(px, ps_),
                 yaw=-a - math.pi / 2, pose="sentado")
K.multidao(gc, fx - 1, -(fs_ - 5), hfun, 3, 2.5, poses=("em_pe", "acenando"))
K.lago(gc, CABANA_X + 4, -(CABANA_S + 16), TERRACO_Z[1] + 0.05, 5.5, seed=7.0, ilha=False)
for k in range(2):
    K.pessoa(gc, CABANA_X + 3 + k * 2, -(CABANA_S + 15 + k), TERRACO_Z[1] + 0.05,
             yaw=k * 2.0, pose="acenando" if k else "em_pe")
K.poste(gc, CABANA_X - 13, -(CABANA_S - 6), height(CABANA_X - 13, CABANA_S - 6))

# Rocha aparente sob o lábio do PENHASCO (o salto passa por cima)
K.paredao(tile_for(CLIFF_S), CLIFF_X[0] + 2, -(CLIFF_S + 4), CLIFF_X[1] - 2, -(CLIFF_S + 4),
          hfun, 7.5, prof=2.5, seed=31, lado=-1)

# Largada: abrigo + arco
SHELTER = hexc("#8b5a3c")
ROOF_R = hexc("#c2410c")
K.chale(tile_for(12), 22, -12, height(22, 12) - 0.3, w=8, d=6, andares=1, yaw=math.pi / 2,
        parede=SHELTER, varanda=False)
colliders.append(["Shelter", 22, -12, 4.2, 5])


def arch(s, color_a, color_b):
    g = tile_for(s)
    for side in (-1, 1):
        x = side * 10
        z = height(x, s)
        prism(g, x, -s, z, z + 6.5, 0.3, 6, hexc("#334155"))
        colliders.append(["Pylon", x, -s, 0.6, 6.5])
    z = max(height(-10, s), height(10, s)) + 5.2
    for k in range(10):  # faixa quadriculada
        x0 = -10 + k * 2
        col = color_a if k % 2 == 0 else color_b
        g.face([(x0, -s, z), (x0 + 2, -s, z), (x0 + 2, -s, z + 1.3), (x0, -s, z + 1.3)], col)


arch(26, hexc("#22c55e"), hexc("#f8fafc"))  # LARGADA
FINISH_T = 0.988  # depois da vila: dá para atravessar a vila antes de acabar
arch(RUN_LEN * FINISH_T, hexc("#ef4444"), hexc("#f8fafc"))  # CHEGADA

# Vila na base
WALLS = [hexc("#a16207"), hexc("#b45309"), hexc("#9a3412"), hexc("#e7e5e4")]
ROOFS = [hexc("#b91c1c"), hexc("#1d4ed8"), hexc("#334155"), hexc("#15803d")]
for i in range(16):
    s = RUN_LEN * random.uniform(0.945, 0.99)
    side = 1 if i % 2 else -1
    x = side * random.uniform(CORRIDOR + 8, 95)
    if abs(x + 45) < 14:
        x += 22 * side  # longe da linha do lift
    w, d, hgt = random.uniform(6, 10), random.uniform(5, 8), random.uniform(3.5, 5)
    random.choice(WALLS), random.choice(ROOFS)  # sorteios antigos (sequência)
    jit = random.uniform(-0.3, 0.3)
    # Frente (porta) virada para a pista
    K.chale(tile_for(s), x, -s, height(x, s) - 0.3, w=w + 1, d=d + 0.5,
            andares=1 if hgt < 4.3 else 2, yaw=(-math.pi / 2 if x > 0 else math.pi / 2) + jit)
    colliders.append(["Chalet", x, -s, round(max(w, d) * 0.6, 2), hgt + 2])
    if i % 3 == 0:
        rx = x - (1 if x > 0 else -1) * (d / 2 + 2.5)
        K.rack(tile_for(s), rx, -(s + w * 0.3), height(rx, s + w * 0.3), yaw=math.pi / 2)
# Lodge
LS = RUN_LEN * 0.965
# Lodge: chalé grande de 3 andares com terraço, guarda-sóis e gente
K.chale(tile_for(LS), 60, -LS, height(60, LS) - 0.3, w=22, d=12, andares=3, yaw=-math.pi / 2,
        parede=hexc("#e9dcc4"))
colliders.append(["Lodge", 60, -LS, 11, 11])
for k, (dx, ds) in enumerate(((-12, -8), (-14, 0), (-12, 8), (-18, -4), (-18, 5))):
    K.mesa_guarda_sol(tile_for(LS), 60 + dx, -(LS + ds), height(60 + dx, LS + ds), yaw=k * 0.7)
    colliders.append(["Bench", 60 + dx, -(LS + ds), 1.8, 3])
K.multidao(tile_for(LS), 44, -LS, hfun, 38, 13)
K.rack(tile_for(LS), 47, -(LS - 12), height(47, LS - 12), yaw=0.2)
K.rack(tile_for(LS), 47, -(LS + 12), height(47, LS + 12), yaw=-0.2)
# Gente esperando na largada
K.multidao(tile_for(30), 12, -32, hfun, 12, 7, poses=("esqui", "prancha", "em_pe", "acenando"))

# Teleférico (Blender X=−45 → jogo +45): base → cume
LIFT_X = -45.0
PYLON = hexc("#64748b")
CABLE = hexc("#1e293b")
GONDOLA = hexc("#e11d48")
lift_s = [RUN_LEN * 0.955 - i * 150 for i in range(22)] + [30]
tops = []
for s in lift_s:
    z = height(LIFT_X, s)
    prism(tile_for(s), LIFT_X, -s, z - 0.5, z + 13, 0.55, 4, PYLON, 0.785, r_top=0.35)
    box(tile_for(s), LIFT_X, -s, z + 12.6, 6, 0.5, 0.5, PYLON)
    tops.append((s, z + 12.4))
    colliders.append(["Pylon", LIFT_X, -s, 1.1, 13])
for (sa, za), (sb, zb) in zip(tops, tops[1:]):
    g = tile_for(min(sa, sb))
    for off in (-2.6, 2.6):
        x = LIFT_X + off
        g.face([(x, -sa, za), (x + 0.12, -sa, za), (x + 0.12, -sb, zb), (x, -sb, zb)], CABLE)
    # 2 cabines por vão
    for u in (0.3, 0.75):
        s = sa + (sb - sa) * u
        z = za + (zb - za) * u - 3.2
        box(g, LIFT_X + (2.6 if u < 0.5 else -2.6), -s, z, 1.6, 1.6, 2, GONDOLA)
base_s = RUN_LEN * 0.958
K.chale(tile_for(base_s), LIFT_X, -base_s, height(LIFT_X, base_s) - 0.3, w=12, d=9, andares=2,
        yaw=math.pi / 2, parede=hexc("#5b6b80"))
colliders.append(["Lodge", LIFT_X, -base_s, 6, 8])

# ---- pontos de itens (a missão escolhe o que aparece em cada um)
# [tipo, blenderX, blenderY, z absoluto]. ar = precisa pular; trilho = grind;
# pipe = subir a parede; chao = chegar lá (caverna, trilha, estrada).
SPOTS = []


def spot(kind, x, s, above):
    SPOTS.append([kind, round(x, 2), round(-s, 2), round(height(x, s) + above, 2)])


# ---- rampas FÍSICAS: entram no raycast (nome *MountainDeck*), o rider sobe
# nelas de verdade e decola no lábio pela física de voo (sem "boost" falso).
KICK_COUNT = [0]


def kicker(x, s, L=8.0, W=6.5, lip=1.9):
    g = Geo()
    nx, ns = 3, 6
    grid = []
    for k in range(ns + 1):
        u = k / ns
        ss = s + u * L
        rise = lip * u * u  # transição curva → lábio com tan ≈ 2·lip/L
        grid.append([(x - W / 2 + W * j / nx, -ss, height(x - W / 2 + W * j / nx, ss) + rise) for j in range(nx + 1)])
    for k in range(ns):
        for j in range(nx):
            g.face([grid[k][j], grid[k][j + 1], grid[k + 1][j + 1], grid[k + 1][j]], SNOW)
    # laterais e frente do lábio (fecham a rampa)
    for side in (0, nx):
        for k in range(ns):
            a0, a1 = grid[k][side], grid[k + 1][side]
            g.face([a0, a1, (a1[0], a1[1], height(a1[0], -a1[1]) - 0.05), (a0[0], a0[1], height(a0[0], -a0[1]) - 0.05)], SNOW)
    top = grid[ns]
    g.face([top[0], top[nx], (top[nx][0], top[nx][1], height(top[nx][0], -top[nx][1]) - 0.05),
            (top[0][0], top[0][1], height(top[0][0], -top[0][1]) - 0.05)], SNOW)
    KICK_COUNT[0] += 1
    g.build(f"BLOCK_MountainDeck_Kick_{KICK_COUNT[0]:02d}", SNOW_MAT)
    # Bandeirinhas no lábio (leitura de longe)
    lz = height(x, s + L) + lip
    for dx in (-W / 2 - 0.4, W / 2 + 0.4):
        prism(tile_for(s), x + dx, -(s + L), lz - 1.6, lz + 1.4, 0.06, 4, hexc("#f97316"))
        tile_for(s).face([(x + dx, -(s + L), lz + 1.4), (x + dx + (0.9 if dx < 0 else -0.9), -(s + L), lz + 1.15),
                          (x + dx, -(s + L), lz + 0.9)], hexc("#facc15"))


def rail_box(i, x, s):
    g = Geo()
    L = 12.0
    s1 = s + L
    z0, z1 = height(x, s) + 0.7, height(x, s1) + 0.7
    for dx0, dx1, col in ((-0.35, 0.35, hexc("#facc15")),):
        g.face([(x + dx0, -s, z0), (x + dx1, -s, z0), (x + dx1, -s1, z1), (x + dx0, -s1, z1)], col)
        for dx in (dx0, dx1):
            g.face([(x + dx, -s, z0), (x + dx, -s1, z1), (x + dx, -s1, z1 - 0.7), (x + dx, -s, z0 - 0.7)], hexc("#1e293b"))
    g.build(f"RE_ParkBox_{i}", PROPS_MAT)


PARK_S = RUN_LEN * 0.455
for x, ds in [(0, 0), (-9, 70), (9, 140), (0, 210), (-6, 280)]:
    kicker(x, PARK_S + ds, L=9.0, lip=2.2)
    spot("ar", x, PARK_S + ds + 9 + 6, 3.4)
for i, (x, ds) in enumerate([(7, 35), (-7, 105), (0, 245)]):
    rail_box(i + 1, x, PARK_S + ds)
    spot("trilho", x, PARK_S + ds + 6, 0.7 + 1.3)

# Linha de saltos pela descida inteira (fora do park, da vila e das estradas)
for k, sj in enumerate(range(400, int(RUN_LEN * 0.9), 165)):
    if PARK_S - 40 < sj < PARK_S + 330 or 1040 < sj < 1290:
        continue
    if PIPE_S[0] - 30 < sj < PIPE_S[1] + 10 or 2880 < sj < 3080:
        continue
    xj = (0, -13, 13, -6, 7)[k % 5]
    if road_at(xj, sj)[0] > 0 or road_at(xj, sj + 9)[0] > 0:
        continue
    kicker(xj, sj)
    spot("ar", xj, sj + 8 + 3.5, 2.3)  # ápice do voo a ~15 u/s

# ---- MEGA SALTOS: rampas grandes na face de 30° (lábio na horizontal → voo longo)
for k, ms in enumerate(MEGA_S):
    kicker(0.0, ms, L=12.0, W=9.0, lip=3.4)
    # Dois itens no mesmo voo: no meio (alto) e de lado (escolha antes do lábio)
    spot("ar", 0.0, ms + 12 + 9, 4.6)
    spot("ar", (-3.5, 3.5, -3.5)[k], ms + 12 + 5, 3.9)


# ---- HALFPIPE construído (paredes de neve sobre o canal), em blocos p/ raycast
PIPE_R = 7.0
PIPE_FLAT = 6.0
PIPE_TOP_D = 12.6
PIPE_DECK_D = 15.5
PIPE_OUT_D = 19.5
PIPE_H = PIPE_R - math.sqrt(PIPE_R ** 2 - (PIPE_TOP_D - PIPE_FLAT) ** 2)


def pipe_profile(d):
    if d <= PIPE_FLAT:
        return 0.0
    if d <= PIPE_TOP_D:
        u = d - PIPE_FLAT
        return PIPE_R - math.sqrt(max(0.0, PIPE_R ** 2 - u * u))
    if d <= PIPE_DECK_D:
        return PIPE_H
    return PIPE_H * max(0.0, 1 - (d - PIPE_DECK_D) / (PIPE_OUT_D - PIPE_DECK_D))


def _pipe_xs():
    half = []
    d = 0.0
    while d < PIPE_FLAT:
        half.append(d)
        d += 2.0
    d = PIPE_FLAT
    while d < PIPE_TOP_D:
        half.append(d)
        d += 0.4
    for d in (PIPE_TOP_D, PIPE_TOP_D + 1.0, PIPE_DECK_D, PIPE_DECK_D + 2.0, PIPE_OUT_D):
        half.append(d)
    half = sorted(set(round(v, 3) for v in half))
    return [-v for v in reversed(half) if v > 0] + half


PIPE_XS = _pipe_xs()
COPING = hexc("#2563eb")


def pipe_ramp(s):
    a, b = PIPE_S
    return smooth01((s - a) / 18) * smooth01((b - s) / 18)


def halfpipe():
    chunk = 30.0
    s = PIPE_S[0]
    n = 0
    while s < PIPE_S[1] - 1e-3:
        s_end = min(PIPE_S[1], s + chunk)
        rows = []
        ss = s
        while ss <= s_end + 1e-3:
            r = pipe_ramp(ss)
            rows.append([(x, -ss, height(x, ss) + pipe_profile(abs(x)) * r + 0.05) for x in PIPE_XS])
            ss += 2.0
        g = Geo()
        for a, b in zip(rows, rows[1:]):
            for j in range(len(PIPE_XS) - 1):
                g.face([a[j], a[j + 1], b[j + 1], b[j]], SNOW)
        n += 1
        g.build(f"BLOCK_MountainDeck_Pipe_{n:02d}", SNOW_MAT)
        # Coping azul na borda das paredes (leitura)
        for side in (-1, 1):
            x = side * PIPE_TOP_D
            for k in range(len(rows) - 1):
                s0 = s + 2.0 * k
                s1 = s0 + 2.0
                r0, r1 = pipe_ramp(s0), pipe_ramp(s1)
                if r0 < 0.6:
                    continue
                z0 = height(x, s0) + PIPE_H * r0 + 0.08
                z1 = height(x, s1) + PIPE_H * r1 + 0.08
                tile_for(s0).face([(x - 0.25, -s0, z0), (x + 0.25, -s0, z0), (x + 0.25, -s1, z1), (x - 0.25, -s1, z1)], COPING)
        s = s_end


halfpipe()
for k, ps in enumerate(range(int(PIPE_S[0]) + 40, int(PIPE_S[1]) - 20, 45)):
    side = 1 if k % 2 else -1
    # Alto na parede (≈3 m): só chega quem sobe com velocidade
    spot("pipe", side * 11.6, ps, pipe_profile(11.6) * pipe_ramp(ps) + 0.05 + 0.9)


# ---- CAVERNA DE GELO (túnel visual + cristais que brilham; sem colisão no teto)
ICE_A = hexc("#cfeaf8")
ICE_B = hexc("#a9d8f0")
ICE_IN = hexc("#7fc3e6")


def caverna():
    g = Geo()
    glow = Geo()
    n = 9
    r_in, r_out = 6.5, 8.0
    s = CAVE_S[0]
    k = 0
    while s < CAVE_S[1]:
        s1 = s + 4.0
        z0, z1 = height(CAVE_X, s) - 0.4, height(CAVE_X, s1) - 0.4

        def arc(r, ss, z):
            return [(CAVE_X + math.cos(math.pi * i / (n - 1)) * r, -ss, z + math.sin(math.pi * i / (n - 1)) * r) for i in range(n)]

        a_in, b_in = arc(r_in, s, z0), arc(r_in, s1, z1)
        a_out, b_out = arc(r_out, s, z0), arc(r_out, s1, z1)
        for i in range(n - 1):
            col = ICE_A if (i + k) % 2 else ICE_B
            g.face([a_out[i], a_out[i + 1], b_out[i + 1], b_out[i]], col)
            g.face([b_in[i], b_in[i + 1], a_in[i + 1], a_in[i]], ICE_IN)
        if k == 0 or s1 >= CAVE_S[1]:
            ends = (a_in, a_out) if k == 0 else (b_in, b_out)
            for i in range(n - 1):
                g.face([ends[0][i], ends[1][i], ends[1][i + 1], ends[0][i + 1]], ICE_A)
        # Cristais nas paredes internas
        if k % 2 == 0:
            for side, cor in ((-1, hexc("#22d3ee")), (1, hexc("#a78bfa"))):
                cx = CAVE_X + side * (r_in - 0.6)
                cz = height(cx, s) + random.uniform(0.6, 3.2)
                cone(glow, cx, -s - 2, cz, cz + random.uniform(0.9, 1.8), 0.35, 5, cor)
        for side in (-1, 1):
            colliders.append(["Rock", CAVE_X + side * 7.3, -s, 1.0, 6])
        s = s1
        k += 1
    g.build("IceCave", PROPS_MAT)
    glow.build("IceCave_Glow", PROPS_MAT)


caverna()
for cs in (CAVE_S[0] + 22, CAVE_S[0] + 60, CAVE_S[1] - 18):
    spot("chao", CAVE_X, cs, 0.9)


# ---- TRILHOS longos na reta final (grind = item)
def rail_long(i, x, s, L):
    g = Geo()
    s1 = s + L
    z0, z1 = height(x, s) + 0.95, height(x, s1) + 0.95
    w = 0.09
    for dx0, dx1 in ((-w, w),):
        g.face([(x + dx0, -s, z0), (x + dx1, -s, z0), (x + dx1, -s1, z1), (x + dx0, -s1, z1)], hexc("#e2e8f0"))
        for dx in (dx0, dx1):
            g.face([(x + dx, -s, z0), (x + dx, -s1, z1), (x + dx, -s1, z1 - 0.12), (x + dx, -s, z0 - 0.12)], hexc("#94a3b8"))
    g.build(f"RE_ParkRail_{i}", PROPS_MAT)
    for k in range(int(L // 6) + 1):
        ps = s + min(L, k * 6)
        z = height(x, ps)
        prism(tile_for(ps), x, -ps, z, z + 0.9, 0.08, 4, hexc("#475569"))


for i, (rx, rs, rl) in enumerate(RAILS):
    rail_long(i + 1, rx, rs, rl)
    spot("trilho", rx, rs + rl * 0.55, 0.95 + 1.2)


# ---- pontos de chão e ar espalhados pelos caminhos
for (x0, s0), (x1, s1) in zip(ESTRADAS[0], ESTRADAS[0][1:]):
    spot("chao", x0 * 0.92 + x1 * 0.08, s0 + (s1 - s0) * 0.08, 0.9)
    spot("chao", (x0 + x1) / 2, (s0 + s1) / 2, 0.9)
for (x0, s0), (x1, s1) in zip(ESTRADAS[1], ESTRADAS[1][1:]):
    spot("chao", (x0 + x1) / 2, (s0 + s1) / 2, 0.9)
    spot("chao", x1 * 0.92 + x0 * 0.08, s1 - (s1 - s0) * 0.08, 0.9)
for ts in (790, 850, 910, 970):  # trilha da floresta
    spot("chao", trilha_x(ts), ts, 0.9)
for bs in (520, 680):  # fundo do bowl
    spot("chao", -85.0, bs, 0.9)
spot("ar", 50.0, CLIFF_S + 9, 2.2)  # no vazio do penhasco
spot("chao", 50.0, CLIFF_S + 30, 0.9)
for fx, fs in ((-38.0, 2700.0), (34.0, 2760.0), (-30.0, 2860.0)):  # entre as árvores
    spot("chao", fx, fs, 0.9)


# ---- estradas: marcas de esteira do snowcat + balizas nas bordas
TREAD = hexc("#cdd8e6")
for x0, s0, x1, s1, _, _ in _SEGS:
    L = math.hypot(x1 - x0, s1 - s0)
    n = int(L / 4)
    ux, us = (x1 - x0) / L, (s1 - s0) / L
    px, ps = -us, ux  # perpendicular no plano (x, s)
    for k in range(n):
        a_, b_ = k / n, (k + 1) / n
        for off in (-2.2, 2.2):
            pts = []
            for t_, w_ in ((a_, -0.35), (b_, -0.35), (b_, 0.35), (a_, 0.35)):
                xx = x0 + (x1 - x0) * t_ + px * (off + w_)
                ss = s0 + (s1 - s0) * t_ + ps * (off + w_)
                pts.append((xx, -ss, height(xx, ss) + 0.06))
            tile_for(s0 + (s1 - s0) * a_).face(pts, TREAD)
        if k % 4 == 0:
            for side in (-1, 1):
                xx = x0 + (x1 - x0) * a_ + px * side * (ROAD_W / 2 + 0.8)
                ss = s0 + (s1 - s0) * a_ + ps * side * (ROAD_W / 2 + 0.8)
                z = height(xx, ss)
                prism(tile_for(ss), xx, -ss, z, z + 1.6, 0.07, 4, hexc("#f97316") if side < 0 else hexc("#0f172a"))

# ---- vila: estrada de asfalto atravessando a base + carros estacionados
ROAD_S = RUN_LEN * 0.975
ASFALTO = hexc("#3f4652")
FAIXA = hexc("#facc15")
for xk in range(-188, 188, 4):
    pts = []
    for xx, ss in ((xk, ROAD_S - 4.5), (xk + 4, ROAD_S - 4.5), (xk + 4, ROAD_S + 4.5), (xk, ROAD_S + 4.5)):
        pts.append((xx, -ss, height(xx, ss) + 0.08))
    tile_for(ROAD_S).face(pts, ASFALTO)
    if (xk // 4) % 2 == 0:
        tile_for(ROAD_S).face([(xk, -(ROAD_S - 0.15), height(xk, ROAD_S) + 0.1),
                               (xk + 2.5, -(ROAD_S - 0.15), height(xk + 2.5, ROAD_S) + 0.1),
                               (xk + 2.5, -(ROAD_S + 0.15), height(xk + 2.5, ROAD_S) + 0.1),
                               (xk, -(ROAD_S + 0.15), height(xk, ROAD_S) + 0.1)], FAIXA)

CAR_COLORS = [hexc(c) for c in ("#dc2626", "#2563eb", "#16a34a", "#f59e0b", "#f8fafc", "#7c3aed")]


def carro(x, s, cor, yaw=0.0):
    K.carro(tile_for(s), x, -s, height(x, s), yaw=yaw, cor=cor)
    colliders.append(["Car", x, -s, 2.3, 2])


for k in range(9):
    side = 1 if k % 2 else -1
    xc = side * (30 + k * 17)
    if abs(xc - LIFT_X) < 10:
        xc += 12
    carro(xc, ROAD_S + side * 7.5, CAR_COLORS[k % len(CAR_COLORS)], yaw=0.0)
# Estacionamento ao lado da vila: duas fileiras de peruas
for fila, sp in enumerate((ROAD_S + 15, ROAD_S + 22)):
    for k in range(14):
        xp = 118 + k * 3.4
        carro(xp, sp, K.CARS[(k * 3 + fila) % len(K.CARS)], yaw=math.pi / 2 if fila else -math.pi / 2)
K.cerca(tile_for(ROAD_S), [(114, -(ROAD_S + 11)), (170, -(ROAD_S + 11))], hfun)
for xk in range(-170, 175, 26):
    if abs(xk - LIFT_X) > 6:
        K.poste(tile_for(ROAD_S), xk, -(ROAD_S - 5.6), height(xk, ROAD_S - 5.6))
# Limpa-neve laranja
box(tile_for(ROAD_S), -110, -(ROAD_S - 7.5), height(-110, ROAD_S - 7.5) + 0.4, 5.5, 2.4, 2.2, hexc("#ea580c"))
box(tile_for(ROAD_S), -113.6, -(ROAD_S - 7.5), height(-113.6, ROAD_S - 7.5) + 0.2, 0.4, 3.4, 1.2, hexc("#facc15"))
colliders.append(["Car", -110, -(ROAD_S - 7.5), 3, 3])

# ---- placas com texto 3D (texto lido de quem desce: Blender -X = direita da tela)


def texto(g, msg, cx, s, z, size, cor):
    bpy.ops.object.text_add(location=(0, 0, 0))
    t = bpy.context.active_object
    t.data.body = msg
    t.data.size = size
    t.data.align_x = "CENTER"
    t.data.align_y = "CENTER"
    bpy.ops.object.convert(target="MESH")
    me = t.data
    for poly in me.polygons:
        pts = []
        for vi in poly.vertices:
            v = me.vertices[vi].co
            # texto no plano XZ, lido por quem olha para -Y (direita = -X)
            pts.append((cx - v.x, -s + 0.06, z + v.y))
        g.face(pts, cor)
    bpy.data.objects.remove(t, do_unlink=True)


def placa(x, s, msg, cor, seta=0):
    """seta: -1 = direita da tela, +1 = esquerda da tela (Blender +X)."""
    g = tile_for(s)
    z = height(x, s)
    w = 0.9 * len(msg) + 1.6
    prism(g, x - w * 0.35, -s - 0.15, z, z + 4.2, 0.12, 4, hexc("#5b3a1e"))
    prism(g, x + w * 0.35, -s - 0.15, z, z + 4.2, 0.12, 4, hexc("#5b3a1e"))
    box(g, x, -s - 0.15, z + 2.6, w, 0.2, 1.6, cor)
    texto(g, msg, x + (0.6 * seta), s, z + 3.4, 1.0, hexc("#ffffff"))
    if seta:
        ax = x - seta * (w / 2 - 0.7)
        g.face([(ax + seta * 0.5, -s + 0.06, z + 3.75), (ax + seta * 0.5, -s + 0.06, z + 3.05),
                (ax - seta * 0.45, -s + 0.06, z + 3.4)], hexc("#ffffff"))
    colliders.append(["Sign", x, -s, 1.2, 4])


placa(-28, 440, "ESTRADA", hexc("#2563eb"), seta=1)
placa(28, 2545, "ESTRADA", hexc("#2563eb"), seta=1)
placa(-26, MEGA_S[0] - 30, "MEGA SALTOS", hexc("#dc2626"))
placa(26, CAVE_S[0] - 40, "CAVERNA", hexc("#0e7490"), seta=1)
placa(-28, PIPE_S[0] - 25, "HALFPIPE", hexc("#7c3aed"))
placa(24, CLIFF_S - 45, "PENHASCO", hexc("#b91c1c"), seta=1)
placa(-22, 2890, "TRILHOS", hexc("#ca8a04"))
placa(36, RUN_LEN * TRILHA_T[0] - 15, "TRILHA", hexc("#15803d"), seta=1)
placa(40, CABANA_S - 45, "CABANA", hexc("#8a5a3c"), seta=1)
placa(-26, PARK_S - 25, "PARK", hexc("#7c3aed"))
placa(-30, RUN_LEN * 0.94, "VILA", hexc("#b45309"))

# ---- fundo: montanhas com neve (um mesh, sem colisão)
bg = Geo()
BG_ROCK = hexc("#8391a3")
for _ in range(38):
    side = random.choice((-1, 1))
    hgt = random.uniform(220, 520)
    r = hgt * random.uniform(0.6, 0.85)
    # Sempre fora do vale: borda do deck + raio + folga
    x = side * (HALF_W + 50 + r + random.uniform(0, 260))
    s = random.uniform(-300, RUN_LEN + 400)
    base = base_h(min(max(s, 0), RUN_LEN)) - 30
    n = 7
    rot = random.random() * 6.28
    b0 = ring(x, -s, base, r, n, rot)
    snowline = ring(x, -s, base + hgt * 0.6, r * 0.42, n, rot + 0.2)
    tip = (x, -s, base + hgt)
    for i in range(n):
        j = (i + 1) % n
        bg.face([b0[i], b0[j], snowline[j], snowline[i]], BG_ROCK)
        bg.face([snowline[i], snowline[j], tip], SNOW)
# Pico atrás do cume
b0 = ring(0, 420, TOP - 60, 300, 8)
tip = (0, 420, TOP + 340)
for i in range(8):
    bg.face([b0[i], b0[(i + 1) % 8], tip], SNOW if i % 2 else BG_ROCK)
bg.build("Backdrop_Mountains", PROPS_MAT)

for ti, g in enumerate(tiles):
    if g.f:
        g.build(f"Props_T{ti:02d}", PROPS_MAT)

# ---- colisores como extras (o runtime converte para x/scroll)
cols = bpy.data.objects.new("MAP_COLLIDERS", None)
bpy.context.collection.objects.link(cols)
spots_ob = bpy.data.objects.new("MAP_SPOTS", None)
bpy.context.collection.objects.link(spots_ob)
spots_ob["spots"] = json.dumps(SPOTS, separators=(",", ":"))
cols["colliders"] = json.dumps(
    [[k, round(x, 2), round(y, 2), r, h] for k, x, y, r, h in colliders],
    separators=(",", ":"),
)

bpy.ops.wm.save_as_mainfile(filepath=BLEND)
export = dict(
    filepath=GLB,
    export_format="GLB",
    export_extras=True,
    export_apply=True,
    export_yup=True,
    export_animations=False,
    # Sem normais: GLTFLoader liga flatShading (low poly) e o deck recalcula
    export_normals=False,
    export_draco_mesh_compression_enable=True,
    export_draco_mesh_compression_level=6,
)
try:
    bpy.ops.export_scene.gltf(export_vertex_color="MATERIAL", **export)
except TypeError:
    bpy.ops.export_scene.gltf(**export)

faces = sum(len(o.data.polygons) for o in bpy.data.objects if o.type == "MESH")
print(f"[map] top={TOP:.0f} tiles={n_tiles} colliders={len(colliders)} spots={len(SPOTS)} faces={faces}")
print("[map] wrote", GLB)
