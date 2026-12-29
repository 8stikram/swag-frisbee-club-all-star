# -*- coding: utf-8 -*-
# LE MÉGA-LAPIN CRÉTIN : la transformation du Lapin-Roi (ch. 3). Il avale sa
# couronne et devient une bête rouge aux yeux fous. Trois propositions, trois
# silhouettes : A le gorille royal, B la gueule, C le lièvre-garou.
# Même sculpteur que Giga-Flowser (hd_giga_sculpt) ; sol en y = 200.
import math, random
from hd_giga_sculpt import Sculpt, bandes, courbe, clamp

TOILE = (274, 276, 34, 64)
SOL = 200
RAMPES = {
    'poil': ['#1c0410', '#3c0818', '#640e1e', '#931822', '#c02a28', '#de4a34', '#f47a4c', '#ffb482'],
    'creme': ['#3c1c24', '#6a3a3c', '#96605a', '#bd8a78', '#d9b098', '#eed0b4', '#fae8d0', '#fffaee'],
    'rose': ['#3a0a1c', '#661830', '#973048', '#c25064', '#e07c86', '#f4aaaa', '#ffd2cc'],
    'cape': ['#0c0418', '#1a0a2c', '#2c1244', '#421c5e', '#5c2a7a', '#7c4298', '#a468ba'],
    'or': ['#2c1404', '#5c2e06', '#94540c', '#c8821a', '#eeb02c', '#ffd85a', '#fff2a8', '#ffffff'],
    'dent': ['#4a3428', '#8a6c50', '#bea27c', '#e2cfa6', '#f8eed0', '#ffffff'],
    'blanc': ['#4a3a58', '#8078a0', '#b4b0cc', '#dcdcec', '#f6f6ff', '#ffffff'],
    'oeil': ['#1a0004', '#7a0408', '#e01410', '#ff6a20', '#ffd040', '#ffffff'],
    'bouche': ['#0a0208', '#1e0510', '#3c0a1a', '#5e1224', '#8a2032'],
    'langue': ['#4a0a24', '#861c3e', '#bc3658', '#e25e78', '#f893a0', '#ffc4c4'],
    'griffe': ['#0c080e', '#241c26', '#443a44', '#6e6268', '#a0948e', '#dcd0bc'],
    'caout': ['#1c0406', '#480a0c', '#7c1414', '#b02420', '#d84434', '#f88a6c'],
    'bois': ['#241008', '#4a2410', '#76401c', '#a0642e', '#c88c4a', '#eabc7c'],
    'feu': ['#4a0404', '#8e1006', '#cc3208', '#f4661a', '#ffa030', '#ffd860', '#fffac8'],
    'gemme': ['#04203c', '#0a4a7c', '#1c86c4', '#5cc4f0', '#c4f4ff', '#ffffff'],
    'bave': ['#4a7c94', '#8cc4d4', '#d0f0f4', '#ffffff'],
}


def poils(pas=9, graine=1, part=.3, fort=1.1):
    """Des touffes éparses : un petit V sombre, clair juste au-dessus. Jamais
    un quadrillage : une touffe sur deux est absente et chacune est décalée."""
    def h(i, j, k): return random.Random(i * 7349 + j * 9151 + k * 131 + graine).random()
    memo = {}

    def f(u, v):
        j = math.floor(v / pas); i = math.floor((u + (j & 1) * pas * .5) / pas)
        c = memo.get((i, j))
        if c is None: c = memo[(i, j)] = (h(i, j, 0), h(i, j, 1), h(i, j, 2))
        if c[0] > part: return 0, 0, 0
        a = ((u + (j & 1) * pas * .5) / pas - i - .3 - .4 * c[1]) * (2.4 + 1.6 * c[2]) + (v / pas - j) * .5
        b = v / pas - j - .15 * c[2]
        e = b - (.75 - abs(a) * .75)
        if abs(a) > 1: return 0, 0, 0
        if -.02 < e < .17: return 0, 0, -fort
        if -.3 < e <= -.02: return 0, 0, fort * .55
        return 0, 0, 0
    return f


def touffes(S, cx, cy, rx, ry, a0, a1, n, h, z, mat='poil', penche=25, larg=5, graine=1, ang=0):
    """Des mèches sur le bord d'une masse : c'est elles qui font la silhouette."""
    r = random.Random(graine)
    ca, sa = math.cos(math.radians(ang)), math.sin(math.radians(ang))
    for k in range(n):
        t = math.radians(a0 + (a1 - a0) * (k + .5) / n + r.uniform(-3, 3))
        a, b = math.cos(t) * rx * .93, math.sin(t) * ry * .93
        x, y = cx + a * ca - b * sa, cy + a * sa + b * ca
        d = math.atan2(math.sin(t) / ry, math.cos(t) / rx) + math.radians(ang + penche + r.uniform(-10, 10))
        L = h * r.uniform(.7, 1.25); w = larg * r.uniform(.8, 1.2)
        qx, qy = -math.sin(d), math.cos(d)
        S.pointe((x - qx * w, y - qy * w), (x + qx * w, y + qy * w), (x + math.cos(d) * L, y + math.sin(d) * L), z, mat,
                 spec=0, dz=2.5)


def oreille(S, pts, z, k=.55, dechire=None):
    S.tube(pts, z, 'poil', dz=5, relief=poils(8, 5, .3))
    S.tube([(x + 1.2, y + .8, r * k) for x, y, r in pts[:-1]] + [(pts[-1][0], pts[-1][1] + 3, pts[-1][2] * .3)], z + 5, 'rose', dz=1.5)


def oeil(S, x, y, r, z, px=.2, py=.0, iris=.46, ang=0):
    """L'œil fou : un globe qui sort de la tête, veiné, l'iris minuscule."""
    S.boule(x, y, r + 1.6, r * .95 + 1.6, z - 3, 'poil', dz=r * .5)
    S.boule(x, y, r, r * .95, z, 'blanc', dz=r * .8, spec=.3, amb=.3)
    for a in (150, 200, 255, 100, 60):
        t = math.radians(a + ang)
        S.ligne([(x + math.cos(t) * r * .92, y + math.sin(t) * r * .85),
                 (x + math.cos(t + .25) * r * .72, y + math.sin(t + .25) * r * .66),
                 (x + math.cos(t) * r * .56, y + math.sin(t) * r * .52)], 'oeil', .42)
    ix, iy, ri = x + px * r, y + py * r, r * iris
    S.disque_lum(ix, iy, ri, ri, z + r + 2, 'oeil', lambda u, v: .4 if math.hypot(u - ix, v - iy) > ri * .72 else .74)
    S.disque_lum(ix, iy, ri * .36, ri * .5, z + r + 4, 'oeil', 0)
    S.px(ix - ri * .5, iy - ri * .6, 'oeil', 1, z=z + r + 9)
    S.px(ix - ri * .5 - 1, iy - ri * .6, 'oeil', 1, z=z + r + 9)


def dent(S, x, y, w, h, z, ang=0):
    a = math.radians(ang)
    F = lambda u, v: (x + u * math.cos(a) - v * math.sin(a), y + u * math.sin(a) + v * math.cos(a))
    S.plaque([F(-w / 2, 0), F(w / 2, 0), F(w / 2 + .6, h * .8), F(w / 2 - 1.2, h), F(-w / 2 + 1.2, h), F(-w / 2 - .6, h * .8)], z, 'dent',
             biseau=2.4, spec=.4, amb=.25)


def griffes(S, x, y, angs, L, z, w=2.8, mat='griffe'):
    for k, (dx, dy, an) in enumerate(angs):
        a = math.radians(an); bx, by = x + dx, y + dy
        S.pointe((bx + math.sin(a) * w, by - math.cos(a) * w), (bx - math.sin(a) * w, by + math.cos(a) * w),
                 (bx + math.cos(a) * L, by + math.sin(a) * L), z + k * .3, mat, spec=.8, dz=2.4)


def poing(S, x, y, k, z):
    """Un poing posé au sol : le dos de la main, quatre phalanges, le pouce."""
    S.boule(x, y - 9 * k, 17 * k, 13 * k, z, 'poil', dz=9, relief=poils(8, 3, .35))
    for i in range(4):
        S.boule(x - 10 * k + i * 7.6 * k, y - 1 * k - abs(i - 1.5) * .8, 5.2 * k, 7 * k, z + 8 + i, 'creme', dz=4, spec=.15)
    S.boule(x + 15 * k, y - 9 * k, 5 * k, 8 * k, z + 6, 'creme', ang=20, dz=4)


def pied(S, x, y, L, z, k=1.0):
    """Le grand pied de lapin : long, plat, trois orteils."""
    S.boule(x, y - 6 * k, L * .55, 8 * k, z, 'poil', dz=7, relief=poils(8, 9, .3))
    S.boule(x + L * .3, y - 5 * k, L * .36, 6.5 * k, z + 3, 'creme', dz=5)
    for i in range(3):
        S.boule(x + L * (.44 + .1 * i), y - (8 - 3 * i) * k, 5 * k, 4.4 * k, z + 6 + i, 'creme', dz=3.5)


def couronne(S, x, y, w, h, z, ang=0, n=5, gemmes=True):
    """La couronne : le bandeau, les pointes à boule, les pierres."""
    a = math.radians(ang)
    F = lambda u, v: (x + u * math.cos(a) - v * math.sin(a), y + u * math.sin(a) + v * math.cos(a))
    for i in range(n):
        u = -w / 2 + w * (i + .5) / n
        S.pointe(F(u - w / n * .52, 0), F(u + w / n * .52, 0), F(u * 1.18, -h * (1.15 if i % 2 == 0 else .85)), z, 'or', spec=.9, dz=3)
        p = F(u * 1.18, -h * (1.15 if i % 2 == 0 else .85))
        S.boule(p[0], p[1], 2.6, 2.6, z + 6, 'or', dz=2, spec=1)
    S.plaque([F(-w / 2, -2), F(w / 2, -2), F(w / 2 - 1, h * .32), F(-w / 2 + 1, h * .32)], z + 4, 'or', biseau=2.2, spec=.6, amb=.2)
    if gemmes:
        for i, u in enumerate((-w * .3, 0, w * .3)):
            p = F(u, h * .12)
            S.boule(p[0], p[1], 3, 2.8, z + 9, 'gemme' if i != 1 else 'oeil', dz=2, spec=1, amb=.3)


def ventouse(S, x0, y0, x1, y1, z, k=1.0):
    """Le sceptre-ventouse : manche de bois bagué d'or, coupole de caoutchouc."""
    S.tube([(x0, y0, 2.8 * k), (x1, y1, 2.8 * k)], z, 'bois', spec=.3)
    a = math.atan2(y1 - y0, x1 - x0); dx, dy = math.cos(a), math.sin(a); d = math.degrees(a)
    for t in (.12, .8):
        S.boule(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, 2.6 * k, 4.4 * k, z + 3, 'or', ang=d, dz=3, spec=.9)
    S.boule(x1 + dx * 6 * k, y1 + dy * 6 * k, 9 * k, 12 * k, z + 2, 'caout', ang=d, dz=9, spec=.5)
    S.boule(x1 + dx * 13 * k, y1 + dy * 13 * k, 4 * k, 15 * k, z + 6, 'caout', ang=d, dz=5, spec=.6)


def cape(S, P, z, plis, lis=True):
    """Le manteau royal en lambeaux : des plis profonds, l'ourlet d'or déchiré."""
    def r(u, v):
        s = math.sin((u + v * plis[1]) / plis[0])
        return s * .55, 0, -.9 if s < -.8 else 0
    S.plaque(P, z, 'cape', biseau=3, relief=r)
    if lis: S.ligne(courbe(P[lis[0]:lis[1]], 4), 'or', .6, ep=1)


def hermine(S, pts, z, r=8, graine=2):
    """Le col d'hermine : un boudin de fourrure blanche, des mèches qui pendent
    au bord, les petites queues noires."""
    rd = random.Random(graine)
    P = courbe(pts, 6); n = len(P)
    S.tube([(x, y, r * (.8 + .2 * math.sin(math.pi * k / (len(pts) - 1)))) for k, (x, y) in enumerate(pts)], z, 'blanc', dz=r * .7, amb=.16,
           relief=poils(6, graine, .45, .9))
    for k in range(1, n - 1):
        dx, dy = P[k + 1][0] - P[k - 1][0], P[k + 1][1] - P[k - 1][1]; m = math.hypot(dx, dy) or 1
        for sg, h in ((1, 3.2), (-1, 2.4)):
            qx, qy = -dy / m * sg, dx / m * sg
            bx, by = P[k][0] + qx * r * .62, P[k][1] + qy * r * .62; h *= rd.uniform(.5, 1.7)
            S.pointe((bx - dx / m * 4.6, by - dy / m * 4.6), (bx + dx / m * 4.6, by + dy / m * 4.6),
                     (bx + qx * (h + r * .4) - dx / m * 4, by + qy * (h + r * .4) - dy / m * 4 + 1), z + 1, 'blanc', spec=0, dz=2)
    for k in range(3, n - 2, 5):
        x, y = P[k][0] + rd.uniform(-2, 2), P[k][1] + rd.uniform(-2, 2)
        S.ligne([(x, y - 2), (x + .5, y + 2)], 'griffe', .1, ep=1); S.ligne([(x + 1, y), (x + 1, y + 2)], 'griffe', .1)


def bave(S, x, y, h, z):
    S.tube([(x, y, 1.5), (x + .6, y + h * .6, 1.0), (x + .4, y + h, 1.9)], z, 'bave', amb=.5, spec=.8)


def lueur(S, x, y, r, z):
    """La couronne avalée brille à travers la peau."""
    bord = [(x + math.cos(t) * r * k, y + math.sin(t) * r * .84 * k) for i in range(36)
            for t, k in ((i * math.pi / 18, 1 + .07 * math.sin(i * 2.1) + .05 * math.sin(i * 5.3)),)]

    def lv(u, v):
        q = math.hypot(u - x, (v - y) / .84) / r
        return clamp(.86 - .5 * q + (((int(u) + int(v)) & 1) - .5) * .07)
    S.flamme(bord, z, 'feu', lv)


def neuf(sans=()):
    S = Sculpt(*TOILE, RAMPES); S.sans = set(sans)
    S.brillant = {'or': .5, 'dent': .3}
    return S
