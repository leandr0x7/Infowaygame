"""
Kit de assets do INFO ICE — resort aconchegante, low poly, cor por face.

Tudo desenha em qualquer `g` com `g.face(pts, color)` (o `Geo` do gerador do
mapa): cada face leva uma cor, o mapa vira poucos meshes com um material só.
Coordenadas Blender: X lateral, Y = −s (descida), Z para cima. yaw em rad.

Usa o próprio `random.Random` (KIT) para não mexer na sequência do mapa.
"""

import math
import random

from mathutils import Vector, noise

KIT = random.Random(2026)


def hexc(h):
    """
    Cor hex → valor que o Geo grava. O Geo escreve em `.color` (linear) de um
    atributo BYTE; o glTF devolve esse número como linear e o three o usa
    direto — então passar o hex cru deixa tudo "lavado". Converter aqui faz a
    cor final na tela bater com o hex.
    """
    h = h.lstrip("#")

    def lin(c):
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4

    return tuple(lin(int(h[i:i + 2], 16) / 255) for i in (0, 2, 4))


# ---------------------------------------------------------------- paleta
SNOW = hexc("#f3f6fb")
SNOW_SHADE = hexc("#dfe8f3")
ROCK_A = hexc("#4f4a47")  # rocha escura quente
ROCK_B = hexc("#6b645e")
ROCK_C = hexc("#857c73")
ICE_D = hexc("#5f7690")
ICE_M = hexc("#7e95ad")
ICE_L = hexc("#a9bccf")
WOOD_D = hexc("#5a3a26")
WOOD = hexc("#8a5a3c")
WOOD_L = hexc("#b98559")
GLASS_WARM = hexc("#ffd36b")
GLASS_DARK = hexc("#2b3a4a")
FRAME = hexc("#3b2618")
SKIN = [hexc(c) for c in ("#f1c9a5", "#d9a47c", "#a8714e", "#7a4b31")]
JACKETS = [hexc(c) for c in ("#e63946", "#2a9d8f", "#f4a261", "#457b9d", "#e9c46a", "#8338ec",
                            "#ff6b9a", "#06b6d4", "#22c55e", "#f97316")]
PANTS = [hexc(c) for c in ("#1f2937", "#334155", "#3f3f46", "#1e3a8a", "#4b5563")]
BOARDS = [hexc(c) for c in ("#ef4444", "#3b82f6", "#facc15", "#10b981", "#a855f7", "#f97316", "#111827")]
CARS = [hexc(c) for c in ("#c0392b", "#2e86c1", "#27ae60", "#e3a008", "#ecf0f1", "#8e44ad",
                         "#6d4c41", "#d35400")]


# ---------------------------------------------------------------- base
def xf(cx, cy, z0, yaw=0.0, pitch=0.0, roll=0.0):
    """Local → mundo: roll (eixo y local), pitch (eixo x local), depois yaw."""
    cy_, sy_ = math.cos(yaw), math.sin(yaw)
    cp, sp = math.cos(pitch), math.sin(pitch)
    cr, sr = math.cos(roll), math.sin(roll)

    def p(x, y, z):
        # roll em torno de y
        x, z = x * cr + z * sr, -x * sr + z * cr
        # pitch em torno de x
        y, z = y * cp - z * sp, y * sp + z * cp
        return (cx + x * cy_ - y * sy_, cy + x * sy_ + y * cy_, z0 + z)

    return p


def cuboid(g, P, x0, x1, y0, y1, z0, z1, color, top=None, bottom=False):
    c = [P(x0, y0, z0), P(x1, y0, z0), P(x1, y1, z0), P(x0, y1, z0)]
    t = [P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1)]
    for i in range(4):
        j = (i + 1) % 4
        g.face([c[i], c[j], t[j], t[i]], color)
    g.face(t, top or color)
    if bottom:
        g.face(c[::-1], color)


def cyl(g, P, x, y, z0, z1, r, n, color, cap=None, r_top=None):
    """Cilindro vertical no espaço local."""
    rt = r if r_top is None else r_top
    a = [P(x + math.cos(i / n * 6.2832) * r, y + math.sin(i / n * 6.2832) * r, z0) for i in range(n)]
    b = [P(x + math.cos(i / n * 6.2832) * rt, y + math.sin(i / n * 6.2832) * rt, z1) for i in range(n)]
    for i in range(n):
        j = (i + 1) % n
        g.face([a[i], a[j], b[j], b[i]], color)
    if rt > 0:
        g.face(b, cap or color)


def wheel(g, P, x, y, z, r, w, color, hub):
    """Roda com eixo em y local."""
    n = 8
    a = [P(x + math.cos(i / n * 6.2832) * r, y - w / 2, z + math.sin(i / n * 6.2832) * r) for i in range(n)]
    b = [P(x + math.cos(i / n * 6.2832) * r, y + w / 2, z + math.sin(i / n * 6.2832) * r) for i in range(n)]
    for i in range(n):
        j = (i + 1) % n
        g.face([a[j], a[i], b[i], b[j]], color)
    g.face(a, hub)
    g.face(b[::-1], hub)


def _normal_z(pts):
    a, b, c = Vector(pts[0]), Vector(pts[1]), Vector(pts[2])
    n = (b - a).cross(c - a)
    return n.z / (n.length or 1)


# ---------------------------------------------------------------- rocha
def rocha(g, cx, cy, z0, r, h, seed=0.0, n=13, rings=9, along=1.0, yaw=0.0,
          snow=True, ledges=True, snow_min=0.55, tons=(ROCK_A, ROCK_B, ROCK_C)):
    """
    Rocha "crespa": anéis com ruído forte (faces quebradas) e degraus
    horizontais onde a neve acumula. along > 1 estica num paredão.
    """
    P = xf(cx, cy, z0, yaw)
    rnd = random.Random(int(seed * 1000) + 17)
    rows = []
    prof = 1.0
    for k in range(rings + 1):
        u = k / rings
        # Afina para cima em degraus IRREGULARES (estratos): alguns anéis
        # recuam de uma vez e viram plataformas onde a neve acumula
        alvo = 1 - 0.6 * u ** 1.15
        if ledges and 0 < k < rings and rnd.random() < 0.45:
            alvo *= rnd.uniform(0.72, 0.88)
        prof = min(prof, alvo) if k else alvo
        z = h * u + (rnd.uniform(-0.05, 0.05) * h if 0 < k < rings else 0)
        row = []
        for i in range(n):
            th = i / n * 6.2832 + rnd.uniform(-0.22, 0.22) / n * 6.2832
            dx, dy = math.cos(th), math.sin(th)
            # Duas oitavas de ruído 3D: forma geral + "crespo" das faces
            q = Vector((dx * 1.3 + seed, dy * 1.3, z / max(1.0, r) * 0.9))
            jit = 1 + noise.noise(q) * 0.3 + noise.noise(q * 3.3) * 0.12 + rnd.uniform(-0.17, 0.17)
            rr = r * prof * max(0.45, jit)
            zj = z + (rnd.uniform(-0.3, 0.3) * h / rings if 0 < k < rings else 0)
            row.append(P(dx * rr * along, dy * rr, zj))
        rows.append(row)
    top = P(rnd.uniform(-0.2, 0.2) * r, rnd.uniform(-0.15, 0.15) * r, h * rnd.uniform(1.02, 1.12))

    def cor(pts, salt):
        nz = _normal_z(pts)
        if snow and nz > snow_min:
            return SNOW if nz > 0.8 else SNOW_SHADE
        v = noise.noise(Vector((pts[0][0] * 0.21, pts[0][1] * 0.21, pts[0][2] * 0.21 + salt)))
        return tons[0] if v < -0.15 else tons[2] if v > 0.3 else tons[1]

    for k in range(rings):
        a, b = rows[k], rows[k + 1]
        for i in range(n):
            j = (i + 1) % n
            # Triângulos: faces quebradas (crespo), não "barril" liso
            for tri in ((a[i], a[j], b[j]), (a[i], b[j], b[i])):
                g.face(list(tri), cor(tri, k))
    last = rows[-1]
    for i in range(n):
        pts = [last[i], last[(i + 1) % n], top]
        g.face(pts, cor(pts, 99))


def paredao(g, x0, y0, x1, y1, hfun, alt, prof=6.0, seed=0.0, passo=2.6, lado=-1):
    """
    Paredão de rocha: UMA face quase vertical e quebrada ao longo da linha
    (frente para `lado`: −1 = direita de quem vai de p0 a p1), com degraus onde
    a neve assenta e um topo de neve que volta para dentro da montanha.
    """
    rnd = random.Random(int(seed * 1000) + 5)
    L = math.hypot(x1 - x0, y1 - y0) or 1.0
    ux, uy = (x1 - x0) / L, (y1 - y0) / L
    nx, ny = -uy * lado, ux * lado  # para fora (frente)
    ncol = max(2, int(L / passo))
    nrow = max(3, int(alt / 2.4))
    grid = []
    for i in range(ncol + 1):
        u = i / ncol
        bx, by = x0 + (x1 - x0) * u, y0 + (y1 - y0) * u
        ponta = min(1.0, u * 5, (1 - u) * 5)
        hloc = alt * (0.75 + 0.4 * noise.noise(Vector((u * 3.2 + seed, 1.7, 0.0)))) * (0.35 + 0.65 * ponta)
        z0 = hfun(bx, by) - 1.2
        col = []
        for k in range(nrow + 1):
            v = k / nrow
            z = z0 + hloc * v + (rnd.uniform(-0.35, 0.35) if 0 < k < nrow else 0)
            # Base sai mais (talude), topo recua; alguns degraus recuados
            out = prof * (0.28 * (1 - v) + 0.2 * noise.noise(Vector((u * 7 + seed, v * 3, 2.2))))
            # Fendas verticais (colunas de rocha) e degraus irregulares
            out += prof * 0.2 * noise.noise(Vector((u * L / 5 + seed, 0.5, 9.1)))
            if 0 < k < nrow and noise.noise(Vector((u * 4 + seed, k * 0.8, 4.4))) > 0.15:
                out -= prof * 0.22  # degrau: vira prateleira de neve
            out += rnd.uniform(-0.3, 0.3)
            sl = rnd.uniform(-0.45, 0.45)
            col.append((bx + nx * out + ux * sl, by + ny * out + uy * sl, z))
        zt = col[-1][2]
        col.append((bx - nx * prof * 0.5, by - ny * prof * 0.5, zt + 0.7))
        col.append((bx - nx * prof * 1.7, by - ny * prof * 1.7, zt + 0.3))
        grid.append(col)

    def cor(tri):
        nz = _normal_z(tri)
        if nz > 0.62:
            return SNOW if nz > 0.82 else SNOW_SHADE
        p = tri[0]
        v = noise.noise(Vector((p[0] * 0.15, p[1] * 0.15, p[2] * 0.35 + seed)))
        return ROCK_A if v < -0.15 else ROCK_C if v > 0.3 else ROCK_B

    for i in range(ncol):
        a_, b_ = grid[i], grid[i + 1]
        for k in range(len(a_) - 1):
            a, b, c, d = a_[k], b_[k], b_[k + 1], a_[k + 1]
            for tri in ((a, b, c), (a, c, d)):
                t = list(tri) if lado < 0 else list(tri)[::-1]
                g.face(t, cor(t))


# ---------------------------------------------------------------- lago
def lago_raio(th, R, seed):
    return R * (1 + 0.2 * noise.noise(Vector((math.cos(th) * 1.4 + seed, math.sin(th) * 1.4, 0.5)))
                + 0.08 * math.sin(2 * th + seed))


def lago(g, cx, cy, zl, R, seed=0.0, ilha=True):
    """Lago congelado: gelo escuro no centro, borda clara, margem de neve e ilhota."""
    n = 44
    th = [i / n * 6.2832 for i in range(n)]
    rr = [lago_raio(t, R, seed) for t in th]

    def ring(f, dz=0.0):
        return [(cx + math.cos(t) * r * f, cy + math.sin(t) * r * f, zl + dz) for t, r in zip(th, rr)]

    c = (cx + R * 0.05, cy, zl)
    r0, r1, r2 = ring(0.45), ring(0.8), ring(1.0)
    for i in range(n):
        j = (i + 1) % n
        g.face([c, r0[i], r0[j]], ICE_D)
        g.face([r0[i], r1[i], r1[j], r0[j]], ICE_M)
        g.face([r1[i], r2[i], r2[j], r1[j]], ICE_L)
    # Margem: neve que sobe do gelo e desce para o terreno
    m1, m2 = ring(1.06, 0.35), ring(1.16, 0.15)
    for i in range(n):
        j = (i + 1) % n
        g.face([r2[i], m1[i], m1[j], r2[j]], SNOW_SHADE)
        g.face([m1[i], m2[i], m2[j], m1[j]], SNOW)
    # Montinhos de neve soprada em cima do gelo
    for _ in range(6):
        a = KIT.uniform(0, 6.2832)
        d = KIT.uniform(0.25, 0.75) * R
        px, py = cx + math.cos(a) * d, cy + math.sin(a) * d
        k = 7
        rad = KIT.uniform(1.2, 3.2)
        pts = [(px + math.cos(t / k * 6.2832) * rad * KIT.uniform(0.7, 1.2),
                py + math.sin(t / k * 6.2832) * rad * KIT.uniform(0.7, 1.2), zl + 0.04) for t in range(k)]
        g.face(pts, SNOW_SHADE)
    if ilha:
        ix, iy = cx - R * 0.18, cy + R * 0.12
        rocha(g, ix, iy, zl - 0.6, R * 0.22, R * 0.16, seed=seed + 11, n=10, rings=4,
              snow_min=0.35, ledges=False)


# ---------------------------------------------------------------- casas
def _janela(g, P, x, y, z, w, h, face_y, luz=True):
    """Janela na parede y=face_y (normal −y se face_y < 0)."""
    s = -1 if face_y < 0 else 1
    yo = face_y + s * 0.04
    yi = face_y + s * 0.06
    fr = [P(x - w / 2 - 0.08, yo, z - 0.08), P(x + w / 2 + 0.08, yo, z - 0.08),
          P(x + w / 2 + 0.08, yo, z + h + 0.08), P(x - w / 2 - 0.08, yo, z + h + 0.08)]
    gl = [P(x - w / 2, yi, z), P(x + w / 2, yi, z), P(x + w / 2, yi, z + h), P(x - w / 2, yi, z + h)]
    if s > 0:
        fr, gl = fr[::-1], gl[::-1]
    g.face(fr, FRAME)
    g.face(gl, GLASS_WARM if luz else GLASS_DARK)
    # Neve no peitoril
    cuboid(g, P, x - w / 2 - 0.12, x + w / 2 + 0.12, face_y + s * 0.02, face_y + s * 0.22, z - 0.18, z - 0.08, SNOW)


def _telhado(g, P, w, d, z, rh, over, esp=0.35, cor_baixo=WOOD_D):
    """Telhado de duas águas (cumeeira em x) com camada grossa de neve."""
    hx, hy = w / 2 + over, d / 2 + over
    for s in (-1, 1):
        e0, e1 = P(-hx, s * hy, z), P(hx, s * hy, z)
        r0, r1 = P(-hx, 0, z + rh), P(hx, 0, z + rh)
        u0, u1 = P(-hx, s * hy, z + esp), P(hx, s * hy, z + esp)
        q0, q1 = P(-hx, 0, z + rh + esp), P(hx, 0, z + rh + esp)
        top = [u0, u1, q1, q0] if s < 0 else [u1, u0, q0, q1]
        bot = [e1, e0, r0, r1] if s < 0 else [e0, e1, r1, r0]
        g.face(top, SNOW)
        g.face(bot, cor_baixo)
        g.face([e0, e1, u1, u0] if s < 0 else [e1, e0, u0, u1], SNOW_SHADE)  # beiral
        g.face([e0, u0, q0, r0] if s < 0 else [r0, q0, u0, e0], SNOW_SHADE)  # ponta
        g.face([r1, q1, u1, e1] if s < 0 else [e1, u1, q1, r1], SNOW_SHADE)


def chale(g, cx, cy, z0, w=9.0, d=7.0, andares=2, parede=None, yaw=0.0, luz=True, varanda=True):
    """Chalé: paredes, janelas acesas, porta com toldo, escada, chaminé e varanda."""
    P = xf(cx, cy, z0, yaw)
    parede = parede or KIT.choice([hexc("#efe3cf"), hexc("#d9c3a0"), hexc("#a8623d"), hexc("#6f8fa8")])
    hz = 2.8 * andares
    # Base de pedra + paredes
    cuboid(g, P, -w / 2 - 0.1, w / 2 + 0.1, -d / 2 - 0.1, d / 2 + 0.1, -0.6, 0.5, ROCK_B)
    cuboid(g, P, -w / 2, w / 2, -d / 2, d / 2, 0.5, hz + 0.5, parede)
    # Empenas
    rh = d * 0.42
    for s in (-1, 1):
        x = s * w / 2
        tri = [P(x, -d / 2, hz + 0.5), P(x, d / 2, hz + 0.5), P(x, 0, hz + 0.5 + rh)]
        g.face(tri if s > 0 else tri[::-1], parede)
    _telhado(g, P, w, d, hz + 0.5, rh, 0.7)
    # Janelas (frente e fundos), porta na frente
    nx = max(2, int(w / 2.6))
    for a in range(andares):
        for k in range(nx):
            x = -w / 2 + (k + 0.5) * w / nx
            if a == 0 and k == nx // 2:
                continue
            for face in (-d / 2, d / 2):
                _janela(g, P, x, face, 1.35 + a * 2.8, 0.95, 1.05, face, luz and KIT.random() < 0.8)
    # Porta + toldo + degraus
    cuboid(g, P, -0.65, 0.65, -d / 2 - 0.08, -d / 2 + 0.02, 0.5, 2.6, WOOD_D)
    cuboid(g, P, -1.1, 1.1, -d / 2 - 1.0, -d / 2, 2.8, 3.0, WOOD, top=SNOW)
    for k in range(3):
        cuboid(g, P, -1.0, 1.0, -d / 2 - 0.45 * (k + 1), -d / 2 - 0.45 * k, -0.4, 0.5 - k * 0.3, WOOD_L)
    # Chaminé
    cuboid(g, P, w * 0.22, w * 0.22 + 0.8, 0.5, 1.3, hz + 0.5, hz + 0.5 + rh + 1.2, ROCK_B, top=SNOW)
    # Varanda no 2º andar
    if varanda and andares > 1:
        cuboid(g, P, -w / 2 + 0.6, w / 2 - 0.6, -d / 2 - 1.3, -d / 2, 3.15, 3.35, WOOD, top=SNOW)
        for k in range(int(w / 1.2)):
            x = -w / 2 + 0.7 + k * 1.2
            cuboid(g, P, x, x + 0.1, -d / 2 - 1.28, -d / 2 - 1.18, 3.35, 4.2, WOOD_D)
        cuboid(g, P, -w / 2 + 0.6, w / 2 - 0.6, -d / 2 - 1.3, -d / 2 - 1.15, 4.2, 4.32, WOOD_D, top=SNOW)
    return max(w, d) * 0.6, hz + rh


def cabine(g, cx, cy, z0, yaw=0.0, cor=None):
    """Guarita/bilheteria pequena com teto de neve grosso."""
    P = xf(cx, cy, z0, yaw)
    cor = cor or hexc("#3a4f7a")
    cuboid(g, P, -1.4, 1.4, -1.1, 1.1, -0.3, 2.6, cor)
    _janela(g, P, 0, 0, 1.2, 1.3, 0.9, -1.1, True)
    cuboid(g, P, -1.8, 1.8, -1.5, 1.5, 2.6, 2.75, WOOD_D)
    cuboid(g, P, -1.75, 1.75, -1.45, 1.45, 2.75, 3.25, SNOW)


# ---------------------------------------------------------------- gente
def pessoa(g, cx, cy, z0, yaw=0.0, pose="em_pe", jaqueta=None, calca=None, gorro=None):
    """
    Pessoa low poly (~1.75): botas, pernas, jaqueta, braços, cabeça e gorro.
    pose: em_pe | acenando | sentado | esqui | prancha
    """
    P = xf(cx, cy, z0, yaw)
    jaq = jaqueta or KIT.choice(JACKETS)
    cal = calca or KIT.choice(PANTS)
    pele = KIT.choice(SKIN)
    gor = gorro or KIT.choice(JACKETS)
    if pose == "esqui":
        for x in (-0.13, 0.13):
            cuboid(g, P, x - 0.05, x + 0.05, -0.85, 0.85, 0.0, 0.04, KIT.choice(BOARDS))
    if pose == "prancha":
        prancha(g, cx, cy, z0, yaw + math.pi / 2, KIT.choice(BOARDS))
    sit = pose == "sentado"
    zp = 0.45 if sit else 0.0
    for x in (-0.12, 0.12):
        cuboid(g, P, x - 0.08, x + 0.08, -0.12, 0.1, 0.02, 0.16, hexc("#1f2937"))  # bota
        if sit:
            cuboid(g, P, x - 0.08, x + 0.08, -0.1, 0.06, 0.16, 0.5, cal)
            cuboid(g, P, x - 0.08, x + 0.08, -0.1, 0.4, 0.42, 0.56, cal)
        else:
            cuboid(g, P, x - 0.08, x + 0.08, -0.08, 0.08, 0.16, 0.86, cal)
    z = 0.86 + (zp - 0.3 if sit else 0)
    cuboid(g, P, -0.24, 0.24, -0.15, 0.15, z, z + 0.62, jaq, top=jaq)
    # Braços
    for s in (-1, 1):
        x = s * 0.31
        if pose == "acenando" and s > 0:
            cuboid(g, P, x - 0.07, x + 0.07, -0.07, 0.07, z + 0.55, z + 1.15, jaq)
            cuboid(g, P, x - 0.06, x + 0.06, -0.06, 0.06, z + 1.15, z + 1.27, pele)
        else:
            cuboid(g, P, x - 0.07, x + 0.07, -0.07, 0.07, z + 0.02, z + 0.6, jaq)
            cuboid(g, P, x - 0.06, x + 0.06, -0.06, 0.06, z - 0.1, z + 0.02, pele)
    # Pescoço/cabeça/gorro
    zh = z + 0.66
    cyl(g, P, 0, 0, zh, zh + 0.27, 0.13, 7, pele)
    cyl(g, P, 0, 0, zh + 0.2, zh + 0.36, 0.145, 7, gor, r_top=0.11)
    cyl(g, P, 0, 0, zh + 0.36, zh + 0.43, 0.05, 5, SNOW)  # pompom


def multidao(g, cx, cy, hfun, n, raio, poses=("em_pe", "em_pe", "acenando", "esqui", "prancha")):
    for _ in range(n):
        a = KIT.uniform(0, 6.2832)
        d = raio * math.sqrt(KIT.random())
        x, y = cx + math.cos(a) * d, cy + math.sin(a) * d
        pessoa(g, x, y, hfun(x, y), yaw=KIT.uniform(0, 6.2832), pose=KIT.choice(poses))


# ---------------------------------------------------------------- equipamento
def prancha(g, cx, cy, z0, yaw, cor, pitch=0.0, dz=0.0):
    """Snowboard com pontas arredondadas (comprimento em x local)."""
    P = xf(cx, cy, z0 + dz, yaw, roll=pitch)
    L, W, e = 0.78, 0.15, 0.03
    out = []
    for k in range(5):  # ponta da frente
        a = -math.pi / 2 + k / 4 * math.pi
        out.append((L - W + math.cos(a) * W, math.sin(a) * W))
    for k in range(5):  # ponta de trás
        a = math.pi / 2 + k / 4 * math.pi
        out.append((-L + W + math.cos(a) * W, math.sin(a) * W))
    top = [P(x, y, e) for x, y in out]
    bot = [P(x, y, 0) for x, y in out]
    g.face(top, cor)
    g.face(bot[::-1], hexc("#1f2937"))
    n = len(out)
    for i in range(n):
        j = (i + 1) % n
        g.face([bot[i], bot[j], top[j], top[i]], hexc("#e5e7eb"))


def rack(g, cx, cy, z0, yaw=0.0, n=6):
    """Suporte de madeira com pranchas e esquis encostados."""
    P = xf(cx, cy, z0, yaw)
    for x in (-1.6, 1.6):
        cuboid(g, P, x - 0.08, x + 0.08, -0.08, 0.08, 0, 1.3, WOOD_D)
    cuboid(g, P, -1.7, 1.7, -0.07, 0.07, 1.2, 1.32, WOOD, top=SNOW)
    cuboid(g, P, -1.7, 1.7, -0.07, 0.07, 0.3, 0.4, WOOD)
    for k in range(n):
        x = -1.3 + k * (2.6 / max(1, n - 1))
        cor = KIT.choice(BOARDS)
        if k % 2:
            prancha(g, *P(x, -0.25, 0)[:2], z0 + 0.8, yaw + math.pi / 2, cor, pitch=-1.25)
        else:  # par de esquis
            for dx in (-0.06, 0.06):
                Q = xf(*P(x + dx, -0.2, 0)[:2], z0, yaw)
                cuboid(g, Q, -0.04, 0.04, -0.05, 0.05, 0, 1.75, cor)


def mesa_guarda_sol(g, cx, cy, z0, yaw=0.0):
    """Mesa com guarda-sol listrado vermelho/branco e dois bancos."""
    P = xf(cx, cy, z0, yaw)
    cyl(g, P, 0, 0, 0, 0.75, 0.9, 8, WOOD, cap=WOOD_L)
    cyl(g, P, 0, 0, 0.75, 2.6, 0.05, 4, hexc("#e5e7eb"))
    n = 10
    rim = [P(math.cos(i / n * 6.2832) * 1.9, math.sin(i / n * 6.2832) * 1.9, 2.25) for i in range(n)]
    tip = P(0, 0, 2.95)
    for i in range(n):
        g.face([rim[i], rim[(i + 1) % n], tip], hexc("#d62828") if i % 2 else hexc("#f8f9fa"))
        g.face([rim[(i + 1) % n], rim[i], P(0, 0, 2.3)], hexc("#9b2226"))  # por baixo
    for s in (-1, 1):
        cuboid(g, P, -1.0, 1.0, s * 1.3 - 0.25, s * 1.3 + 0.25, 0, 0.45, WOOD_L, top=WOOD)


def carro(g, cx, cy, z0, yaw=0.0, cor=None, neve=True):
    """Perua anos 80: capô, cabine com vidros escuros, rodas e neve no teto."""
    P = xf(cx, cy, z0, yaw)
    cor = cor or KIT.choice(CARS)
    cuboid(g, P, -2.25, 2.25, -0.88, 0.88, 0.32, 0.95, cor)
    cuboid(g, P, -2.3, 2.3, -0.9, 0.9, 0.22, 0.38, hexc("#374151"))  # para-choque/saia
    # Cabine (vidro + colunas) puxada para trás
    cuboid(g, P, -2.1, 1.0, -0.8, 0.8, 0.95, 1.55, GLASS_DARK, top=cor)
    for x in (-2.1, -0.6, 0.95):
        cuboid(g, P, x, x + 0.12, -0.82, 0.82, 0.95, 1.55, cor)
    if neve:
        cuboid(g, P, -2.0, 0.9, -0.75, 0.75, 1.55, 1.72, SNOW)
        cuboid(g, P, 1.1, 2.15, -0.8, 0.8, 0.95, 1.02, SNOW_SHADE)
    for y in (-0.6, 0.6):  # faróis e lanternas
        cuboid(g, P, 2.25, 2.3, y - 0.18, y + 0.18, 0.6, 0.8, hexc("#fff3c4"))
        cuboid(g, P, -2.3, -2.25, y - 0.18, y + 0.18, 0.6, 0.8, hexc("#b91c1c"))
    for x in (-1.45, 1.45):
        for y in (-0.88, 0.88):
            wheel(g, P, x, y, 0.38, 0.38, 0.26, hexc("#111827"), hexc("#9ca3af"))


def cerca(g, pts, hfun, alt=1.1, passo=2.2):
    """Cerca de madeira seguindo o terreno por uma polilinha [(x, y), ...]."""
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        L = math.hypot(x1 - x0, y1 - y0)
        n = max(1, int(L / passo))
        yaw = math.atan2(y1 - y0, x1 - x0)
        prev = None
        for k in range(n + 1):
            x = x0 + (x1 - x0) * k / n
            y = y0 + (y1 - y0) * k / n
            z = hfun(x, y)
            cuboid(g, xf(x, y, z, yaw), -0.07, 0.07, -0.07, 0.07, -0.2, alt + 0.1, WOOD_D, top=SNOW)
            if prev:
                px, py, pz = prev
                for hz in (alt * 0.45, alt):
                    a0, a1 = (px, py, pz + hz), (x, y, z + hz)
                    nx, ny = -math.sin(yaw) * 0.05, math.cos(yaw) * 0.05
                    g.face([(a0[0] - nx, a0[1] - ny, a0[2]), (a1[0] - nx, a1[1] - ny, a1[2]),
                            (a1[0] - nx, a1[1] - ny, a1[2] + 0.1), (a0[0] - nx, a0[1] - ny, a0[2] + 0.1)], WOOD)
                    g.face([(a1[0] + nx, a1[1] + ny, a1[2]), (a0[0] + nx, a0[1] + ny, a0[2]),
                            (a0[0] + nx, a0[1] + ny, a0[2] + 0.1), (a1[0] + nx, a1[1] + ny, a1[2] + 0.1)], WOOD)
                    g.face([(a0[0] - nx, a0[1] - ny, a0[2] + 0.1), (a1[0] - nx, a1[1] - ny, a1[2] + 0.1),
                            (a1[0] + nx, a1[1] + ny, a1[2] + 0.1), (a0[0] + nx, a0[1] + ny, a0[2] + 0.1)], SNOW)
            prev = (x, y, z)


def poste(g, cx, cy, z0):
    P = xf(cx, cy, z0)
    cyl(g, P, 0, 0, 0, 4.2, 0.08, 5, hexc("#374151"))
    cuboid(g, P, -0.25, 0.25, -0.25, 0.25, 4.2, 4.6, GLASS_WARM)
    cuboid(g, P, -0.32, 0.32, -0.32, 0.32, 4.6, 4.75, hexc("#374151"), top=SNOW)


# ---------------------------------------------------------------- floresta
FOGO = [hexc(c) for c in ("#ef4444", "#f97316", "#facc15")]
BRASA = hexc("#ffb27a")


def tora(g, P, p0, p1, r, cor, n=6, ponta=None):
    """Tora (cilindro) entre dois pontos locais; pontas com anéis claros."""
    a, b = Vector(p0), Vector(p1)
    d = (b - a).normalized()
    u = d.cross(Vector((0, 0, 1)))
    if u.length < 1e-3:
        u = d.cross(Vector((1, 0, 0)))
    u.normalize()
    v = d.cross(u)
    ra = [a + (u * math.cos(t / n * 6.2832) + v * math.sin(t / n * 6.2832)) * r for t in range(n)]
    rb = [b + (u * math.cos(t / n * 6.2832) + v * math.sin(t / n * 6.2832)) * r for t in range(n)]
    for i in range(n):
        j = (i + 1) % n
        g.face([P(*rb[i]), P(*rb[j]), P(*ra[j]), P(*ra[i])], cor)
    g.face([P(*p) for p in ra[::-1]], ponta or WOOD_L)
    g.face([P(*p) for p in rb], ponta or WOOD_L)


def cabana(g, cx, cy, z0, w=7.0, d=5.6, yaw=0.0):
    """Cabana de toras: paredes empilhadas, telhado de neve, varanda e lanterna."""
    P = xf(cx, cy, z0, yaw)
    cuboid(g, P, -w / 2 - 0.3, w / 2 + 0.3, -d / 2 - 0.3, d / 2 + 0.3, -0.8, 0.3, ROCK_B, top=SNOW_SHADE)
    r = 0.17
    n = 8
    hz = 0.3 + n * 2 * r
    # Miolo (tapa as frestas entre as toras)
    cuboid(g, P, -w / 2 + 0.1, w / 2 - 0.1, -d / 2 + 0.1, d / 2 - 0.1, 0.3, hz, WOOD_D)
    for k in range(n):
        z = 0.3 + r + k * 2 * r
        cor = WOOD if k % 2 else WOOD_L
        for s in (-1, 1):
            tora(g, P, (-w / 2 - 0.3, s * d / 2, z), (w / 2 + 0.3, s * d / 2, z), r, cor)
            tora(g, P, (s * w / 2, -d / 2 - 0.3, z + r), (s * w / 2, d / 2 + 0.3, z + r), r, cor)
    rh = d * 0.45
    for s in (-1, 1):
        x = s * (w / 2 - 0.05)
        tri = [P(x, -d / 2, hz), P(x, d / 2, hz), P(x, 0, hz + rh)]
        g.face(tri if s > 0 else tri[::-1], WOOD)
    _telhado(g, P, w, d, hz, rh, 0.8, esp=0.45)
    # Porta, janelas acesas, chaminé de pedra
    cuboid(g, P, -0.55, 0.55, -d / 2 - r - 0.06, -d / 2 - r + 0.02, 0.3, 2.2, WOOD_D)
    for x in (-w * 0.3, w * 0.3):
        _janela(g, P, x, -d / 2 - r, 1.15, 0.85, 0.8, -d / 2 - r, True)
    cuboid(g, P, w * 0.25, w * 0.25 + 0.9, -0.2, 0.7, hz - 0.5, hz + rh + 1.0, ROCK_A, top=SNOW)
    # Varanda: deque, dois postes e lanterna
    cuboid(g, P, -w / 2, w / 2, -d / 2 - 1.6, -d / 2 - 0.2, 0.0, 0.25, WOOD_L, top=SNOW_SHADE)
    for x in (-w / 2 + 0.2, w / 2 - 0.2):
        cuboid(g, P, x - 0.1, x + 0.1, -d / 2 - 1.5, -d / 2 - 1.3, 0.25, hz, WOOD_D)
    cuboid(g, P, -w / 2, w / 2, -d / 2 - 1.55, -d / 2 - 1.25, hz - 0.1, hz + 0.1, WOOD_D, top=SNOW)
    cuboid(g, P, 0.9, 1.15, -d / 2 - 1.42, -d / 2 - 1.18, 1.7, 2.0, GLASS_WARM)


def lenha(g, cx, cy, z0, yaw=0.0, n=4):
    """Pilha de lenha em pirâmide, com neve em cima."""
    P = xf(cx, cy, z0, yaw)
    r = 0.13
    for camada in range(n):
        for k in range(n - camada):
            x = (k - (n - camada - 1) / 2) * 2 * r
            z = r + camada * r * 1.75
            tora(g, P, (x, -0.6, z), (x, 0.6, z), r, WOOD if (k + camada) % 2 else WOOD_L, n=5)
    top = 2 * r + (n - 1) * r * 1.75
    cuboid(g, P, -0.25, 0.25, -0.62, 0.62, top - 0.02, top + 0.08, SNOW)


def fogueira(g, cx, cy, z0):
    """Fogueira: anel de pedras, toras cruzadas, chamas e o chão iluminado."""
    P = xf(cx, cy, z0)
    k = 14
    g.face([P(math.cos(t / k * 6.2832) * 2.4, math.sin(t / k * 6.2832) * 2.4, 0.03) for t in range(k)], BRASA)
    for t in range(9):
        a = t / 9 * 6.2832
        x, y = math.cos(a) * 0.75, math.sin(a) * 0.75
        Q = xf(*P(x, y, 0)[:2], z0, a)
        cuboid(g, Q, -0.14, 0.14, -0.18, 0.18, 0, 0.24, ROCK_B, top=ROCK_C)
    for a in (0.3, 1.9, 3.6):
        tora(g, P, (math.cos(a) * 0.55, math.sin(a) * 0.55, 0.1), (math.cos(a) * -0.2, math.sin(a) * -0.2, 0.45), 0.08, WOOD_D, n=5)
    # Labaredas desencontradas (não um cone só): laranja, amarela e vermelha
    for (x, y, h, rr, cor) in ((0, 0, 1.15, 0.32, FOGO[1]), (0.17, 0.1, 0.85, 0.22, FOGO[2]),
                               (-0.15, 0.12, 0.7, 0.2, FOGO[0]), (0.02, -0.18, 0.75, 0.2, FOGO[2])):
        cyl(g, P, x, y, 0.15, 0.15 + h, rr, 6, cor, r_top=0.0)


def treno(g, cx, cy, z0, yaw=0.0):
    """Trenó de madeira vermelho com esquis curvos."""
    P = xf(cx, cy, z0, yaw)
    for y in (-0.3, 0.3):
        cuboid(g, P, -0.7, 0.6, y - 0.03, y + 0.03, 0.0, 0.05, hexc("#374151"))
        cuboid(g, P, 0.6, 0.72, y - 0.03, y + 0.03, 0.05, 0.25, hexc("#374151"))
    for k in range(5):
        x = -0.65 + k * 0.3
        cuboid(g, P, x, x + 0.22, -0.38, 0.38, 0.22, 0.28, hexc("#c0392b"))


def banco_tora(g, cx, cy, z0, yaw=0.0, L=2.2):
    """Tronco deitado servindo de banco, com neve por cima."""
    P = xf(cx, cy, z0, yaw)
    tora(g, P, (-L / 2, 0, 0.22), (L / 2, 0, 0.22), 0.24, WOOD, n=7)
    cuboid(g, P, -L / 2 + 0.2, L / 2 - 0.2, -0.12, 0.12, 0.44, 0.5, SNOW)
