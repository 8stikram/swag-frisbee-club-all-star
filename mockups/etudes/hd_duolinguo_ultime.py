# -*- coding: utf-8 -*-
# DUOLINGUO, FORME ULTIME « tu as raté ta leçon » (ch. 6) : le kit commun aux 3 propositions.
# Ce qui doit rester LUI : la chouette verte, le ventre vert clair, le bec orange, les
# gros yeux ronds, les notifications. Ce qui change : yeux rouges, plumes hérissées, énorme.
import math, random
from hd_giga_sculpt import Sculpt, clamp, _lisse, courbe
from hd_jingle_ultime import tour, flammes
TOILE = (470, 370, 150, 160)
RAMPES = {
    'vert': ['#04140e', '#08281a', '#0e4022', '#175c26', '#267c28', '#3fa02c', '#72c83a', '#c4f06a'],
    'nuit': ['#030a0c', '#061416', '#0a2022', '#10302e', '#18443c', '#265e4c', '#3e8464', '#86c896'],
    'clair': ['#14300e', '#264e16', '#3e7220', '#5c962e', '#82b844', '#aad662', '#d2f08e', '#f6ffd0'],
    'bec': ['#3a0e06', '#66200a', '#983a0c', '#c85a12', '#ee8020', '#ffa63c', '#ffce70', '#fff2c4'],
    'os': ['#1c1414', '#3c2e28', '#665246', '#927c66', '#bca88a', '#dccdac', '#f2e8ce', '#ffffff'],
    'corne': ['#050508', '#0c0c14', '#181822', '#282834', '#3e3e4e', '#5e5e72', '#9090a6', '#e2e2f0'],
    'rouge': ['#1c0206', '#46060e', '#7e0c16', '#bc1a1e', '#ee3a2c', '#ff7048', '#ffb880', '#fff6e0'],
    'chair': ['#1e040c', '#400a18', '#6a1424', '#962234', '#c23c4a', '#e0646a', '#f49a94', '#ffd6cc'],
    'vide': ['#020304', '#050709', '#090c0f', '#0f1418', '#182024', '#263034', '#3a484c', '#58686c'],
}


def neuf(sans=(), toile=TOILE):
    S = Sculpt(*toile, RAMPES); S.sans = set(sans); S.brillant = {'corne': .7, 'bec': .35}; return S


def plume(S, x, y, ang, L, w, z, mat, bout, plie=.12, sg=1, dech=0):
    """Une penne : étroite, pointue, sombre à la racine, barrée comme chez les hiboux, le bout noir ou clair."""
    a = math.radians(ang); c, s = math.cos(a), math.sin(a); px, py = -s, c; w *= .86
    ax = lambda t: (x + c * L * t + px * plie * L * t * t, y + s * L * t + py * plie * L * t * t)
    lar = lambda t: w * (.45 + .55 * math.sin(min(1, t * 1.5) * math.pi / 2)) * (1 if t < .5 else max(0, 1 - ((t - .5) / .5) ** 1.5))
    g, d = [], []
    for i in range(13):
        t = i / 12; X, Y = ax(t); W = lar(t); e = .4 if dech and i in (6, 9) else 1; g.append((X - px * W, Y - py * W)); d.append((X + px * W * e, Y + py * W * e))
    lon = lambda u, v: ((u - x) * c + (v - y) * s) / L
    S.plaque(g + d[::-1], z, mat, biseau=max(2, w * .7), bombe=(-.1, -.12), relief=lambda u, v: (0, 0, -1.0 if L > 40 and .3 < lon(u, v) < .74 and (lon(u, v) * L) % 13 < 3.4 else 0), dt=lambda u, v: -1.5 * clamp(1 - lon(u, v) / .5))
    S.plaque(g[8:] + d[8:][::-1], z + .6, bout, biseau=2); S.ton([ax(.1), ax(.5), ax(.92)], .7)


def barbules(u, v):
    w = math.sin(u / 1.7 + math.sin(v / 8) + v / 5); return (w * .22, .06, -.6 if w > .85 else 0)


def pelage(S, cx, cy, rx, ry, z, mat, pas=11, L=20, w=5, dz=20, ang=90, ouvre=34, graine=1, bout=None):
    """Un volume couvert de plumes en tuiles, qui s'écartent sur les bords (hérissées)."""
    S.boule(cx, cy, rx * .97, ry * .97, z, mat, dz=dz, relief=barbules, dt=lambda u, v: -1.2); r = random.Random(graine)
    n = int(2 * ry / (pas * .72)) + 1
    for i in range(n):                                              # du bas vers le haut : le haut recouvre
        v = 1 - 2 * i / max(1, n - 1); m = max(1, int(2 * rx * math.sqrt(max(.04, 1 - v * v)) / pas))
        for j in range(m + 1):
            u = ((j + (.5 if i % 2 else 0)) / m * 2 - 1) * math.sqrt(max(.04, 1 - v * v)) * .96
            if abs(u) > 1: continue
            x, y = cx + u * rx, cy + v * ry * .94 - L * .3; a = math.radians(ang - u * ouvre + r.uniform(-9, 9)); l = L * r.uniform(.8, 1.25)
            zz = z + dz * math.sqrt(max(0, 1 - min(1, u * u + v * v) * .9)) + i * .35; px, py = -math.sin(a) * w, math.cos(a) * w; tx, ty = x + math.cos(a) * l, y + math.sin(a) * l
            S.pointe((x - px, y - py), (x + px, y + py), (tx, ty), zz, bout if bout and r.random() < .22 else mat, spec=0, dz=3.4, sombre=.8)


def herisse(S, pts, z, n, h, ang, mat='vert', graine=2, w=5.5):
    """Des plumes raides le long d'une ligne ; ang = angle, ou fonction de 0..1."""
    r = random.Random(graine); P = _lisse([(*p, 0) for p in pts], 8) if len(pts) > 2 else [(*p, 0) for p in pts]
    for i in range(n):
        s = (i + .5) / n; q = s * (len(P) - 1); k = min(len(P) - 2, int(q)); f = q - k; x, y = P[k][0] + (P[k + 1][0] - P[k][0]) * f, P[k][1] + (P[k + 1][1] - P[k][1]) * f
        plume(S, x, y, (ang(s) if callable(ang) else ang) + r.uniform(-9, 9), h * r.uniform(.75, 1.25), w, z + (i % 3) * 1.4, mat, 'vert' if mat == 'nuit' else 'nuit', r.uniform(-.14, .14))


def oeil(S, x, y, r, z, sq=1.0, haut=.0):
    """L'œil rouge : l'orbite noire, l'iris en anneaux, la pupille en tête d'épingle."""
    S.boule(x, y, r * 1.28 * sq, r * 1.28, z, 'vide', dz=3)
    def nv(u, v):
        d = math.hypot((u - x) / sq, v - y) / r; a = math.atan2(v - y, u - x)
        if d < .2: return .02
        if d < .3: return 1
        e = .86 - .62 * (d - .3) / .7 + .1 * math.sin(a * 14) * (d > .42); return clamp(e - (.2 if .6 < d < .68 else 0) - (.22 if d > .92 else 0), .12, 1)
    S.disque_lum(x, y, r * sq, r, z + 6, 'rouge', nv); S.disque_lum(x - r * .42 * sq, y - r * .44, r * .17, r * .15, z + 7, 'os', 1)


def disque(S, x, y, rx, ry, z, n=22, graine=1, cote=0):
    """Le disque facial : une assiette de plumes rayonnantes, la collerette noire autour."""
    r = random.Random(graine)
    for i in range(n):
        a = i / n * math.pi * 2 + .1; l = r.uniform(.24, .5); c, s = math.cos(a), math.sin(a); X, Y = x + c * rx * .86, y + s * ry * .86; w = 3.6 * rx / 24
        S.pointe((X - s * w, Y + c * w), (X + s * w, Y - c * w), (x + c * rx * (1 + l), y + s * ry * (1 + l)), z - 3 + (i % 2), 'nuit' if i % 3 else 'vert', spec=0)
    S.boule(x, y, rx, ry, z, 'clair', dz=7, plat=-.5, relief=lambda u, v: (0, 0, (-1.1 if math.sin(math.atan2((v - y) / ry, (u - x) / rx) * 17) > .55 else .2) - 1.5 * clamp(math.hypot((u - x) / rx, (v - y) / ry) - .62) * 2.6))


def tete(S, x, y, k, z, ang=0, ouvre=.6, dents=True, touffe=1.0, graine=1):
    """La tête de chouette, de trois quarts vers la droite. ouvre = le bec (0..1)."""
    a = math.radians(ang); F = lambda u, v: (x + (u * math.cos(a) - v * math.sin(a)) * k, y + (u * math.sin(a) + v * math.cos(a)) * k); Q = lambda P: [F(*p) for p in P]
    for i, (b, t) in enumerate((((-40, 4), 184), ((-42, -8), 194), ((-38, -20), 206), ((-30, -30), 220), ((-18, -37), 238), ((-2, -40), 262), ((14, -38), 284), ((-40, 16), 172), ((-34, 28), 158))):
        plume(S, *F(*b), t + ang, (34 + i % 3 * 12) * k * touffe, 5.6 * k, z - 6 + i % 2, 'nuit' if i % 2 else 'vert', 'vert' if i % 2 else 'nuit', .1)
    S.boule(*F(0, 0), 45 * k, 40 * k, z, 'vert', ang=ang, dz=26 * k, relief=barbules); r = random.Random(graine)
    for rang, (q, n) in enumerate(((39, 9), (31, 8), (23, 6))):
        for i in range(n):
            t = math.radians(188 + (i + rang % 2 * .5) * 158 / n); u, v = math.cos(t) * q * 1.08, math.sin(t) * q; plume(S, *F(u * .8, v * .8), math.degrees(t) + ang - 14, 17 * k, 4.6 * k, z + 27 * k + rang * 2, 'vert', 'nuit' if (i + rang) % 3 == 0 else 'vert', .05)
    disque(S, *F(28, 4), 19 * k, 25 * k, z + 25 * k, 20, graine + 1); disque(S, *F(-10, 4), 26 * k, 28 * k, z + 29 * k, 24, graine)
    oeil(S, *F(29, 2), 12.4 * k, z + 33 * k, .8); oeil(S, *F(-9, 2), 15.5 * k, z + 38 * k)
    # l'intérieur du bec, la langue, les dents qui n'ont rien à faire là
    o = ouvre * 26
    S.plaque(Q([(6, 14), (24, 14), (26, 22 + o * .7), (18, 27 + o), (10, 24 + o)]), z + 40 * k, 'chair', biseau=3, dt=lambda u, v: -1.6)
    if o > 4: S.tube([(*F(15, 20 + o * .5), 3.6 * k), (*F(19, 21 + o * .8), 3 * k), (*F(25, 20 + o * .8), 1.6 * k)], z + 43 * k, 'chair', spec=.6)
    S.plaque(courbe(Q([(5, 20 + o * .55), (12, 24 + o * .8), (20, 25 + o * .86), (25, 20 + o * .72), (23, 29 + o), (15, 34 + o), (7, 28 + o * .8)]), 3), z + 45 * k, 'bec', biseau=5 * k, dt=lambda u, v: -.8)
    if dents and o > 6:
        for u, l in ((9, 7), (14, 8), (19, 7)): S.pointe(F(u - 2, 24 + o * .82), F(u + 2, 24 + o * .82), F(u + .5, 24 + o * .82 - l), z + 46 * k, 'os')
        for u, l in ((7, 9), (12, 7), (25, 8)): S.pointe(F(u - 2, 17), F(u + 2, 17), F(u, 18 + l), z + 46 * k, 'os')
    S.plaque(courbe(Q([(4, 4), (13, -4), (22, 2), (29, 12), (31, 25), (26, 36), (24, 24), (16, 20), (6, 18)]), 3), z + 50 * k, 'bec', biseau=8 * k, spec=.5)
    S.ton(Q([(13, 0), (21, 8), (26, 20)]), 1.6, .9); S.ton(Q([(12, 11), (16, 12)]), -3)
    # les sourcils : deux lames de plumes noires, froncées sur le bec, qui filent en aigrettes
    for P, w in (([(15, 0), (4, -9), (-12, -17), (-30, -26), (-52, -46), (-40, -22), (-24, -11), (-8, -5)], 1), ([(17, -1), (24, -10), (36, -17), (52, -40), (49, -14), (38, -6), (27, -3)], .8)):
        S.plaque(Q(P), z + 53 * k, 'nuit', biseau=5 * k, spec=.15, relief=lambda u, v: (0, 0, -.8 if (u * .6 + v) % 5 < 1 else 0))
    for i, (b, t, l) in enumerate((((-34, -28), 218, 54), ((-30, -31), 228, 46), ((-24, -30), 238, 34), ((40, -22), 300, 42), ((38, -23), 288, 32))): plume(S, *F(*b), t + ang, l * k * touffe, 6 * k, z + (50 if i < 3 else 24) * k + i, 'nuit', 'vert', .16 if i < 3 else -.12)


def serre(S, x, y, k, z, ang=0, ecart=1.0):
    """Une serre : trois doigts écailleux, des faucilles noires."""
    a = math.radians(ang); F = lambda u, v: (x + (u * math.cos(a) - v * math.sin(a)) * k, y + (u * math.sin(a) + v * math.cos(a)) * k)
    S.pointe(F(-4, -5), F(-6, 5), F(-24, 7), z, 'corne')
    for i, v in enumerate((-10, 0, 10)):
        v *= ecart; S.tube([(*F(0, v * .3), 6.4 * k), (*F(13, v * .9 - 3), 5.4 * k), (*F(25, v * 1.15), 4.6 * k)], z + 3 + i * 3, 'bec', anneaux=5)
        P = _lisse([(*F(24, v * 1.15), 4.6 * k), (*F(36, v * 1.25 - 1), 3.6 * k), (*F(45, v * 1.3 + 6), 1 * k)], 6); S.tube(P, z + 7 + i * 3, 'corne')
    S.boule(*F(0, 0), 9 * k, 9 * k, z + 6, 'bec', dz=6 * k)


def jambe(S, h, g, p, z, k=1.0, ang=0, ecart=1.0):
    S.tube([(*g, 7 * k), (*p, 6 * k)], z, 'bec', anneaux=8); serre(S, *p, k, z + 4, ang, ecart)
    S.tube([(*h, 23 * k), ((h[0] + g[0]) / 2, (h[1] + g[1]) / 2, 20 * k), (*g, 10 * k)], z + 5, 'vert', relief=barbules)
    pelage(S, h[0], h[1], 25 * k, 25 * k, z + 8, 'vert', 9 * k, 17 * k, 4.6 * k, 20 * k, math.degrees(math.atan2(g[1] - h[1], g[0] - h[0])), 30, 7, 'nuit')
    for r in range(4):
        q = 1 - r / 4; x, y = h[0] + (g[0] - h[0]) * q, h[1] + (g[1] - h[1]) * q; w = (22 - 11 * q) * k
        for i in range(5): plume(S, x + (i / 2 - 1) * w, y - 5 * k, 90 - (i / 2 - 1) * 30, 23 * k, 5.4 * k, z + 24 * k + r * 2, 'vert', 'nuit', 0)


def aile(S, os, z, prim, sec, cov, mat='vert', bout='nuit', dech=True, os_mat='vert'):
    """Trois rangées de plumes sur un os : (n, t0, t1, angle bout, angle corps, longueur bout, longueur corps, largeur)."""
    P = _lisse(os, 10)
    for k, (n, t0, t1, a0, a1, L0, L1, w) in enumerate((prim, sec, cov)):
        for i in range(n):
            q = i / (n - 1); x, y, _ = P[int((t1 + (t0 - t1) * q) * (len(P) - 1))]; L = (L1 + (L0 - L1) * q) * (1 + .12 * math.sin(q * math.pi)) * (.8 if dech and (i * 7 + k * 3) % 5 == 0 else 1)
            plume(S, x, y, a1 + (a0 - a1) * q, L, w, z + k * 7 + i * .75, ('nuit', mat, mat)[k], (mat, bout, 'clair')[k], .1, 1, dech and i % 3 == 1)
    S.tube(P, z + 23, os_mat, relief=barbules)
    for i in range(0, len(P) - 3, 3):
        x, y, r = P[i]; b = math.degrees(math.atan2(P[i + 1][1] - y, P[i + 1][0] - x)); plume(S, x, y, b + 24, r * 2.6, r * .62, z + 34, mat, 'nuit' if i % 2 else mat)


def pastille(S, x, y, r, z, n=1):
    """La pastille rouge des notifications, avec son chiffre."""
    S.boule(x, y, r, r, z, 'rouge', dz=r * .5, dt=lambda u, v: 1.2); S.ligne([(x - r * .25, y - r * .3), (x + r * .05, y - r * .5), (x + r * .05, y + r * .5)], 'os', 1, None, .8)


def telephone(S, x, y, k, z, ang=0, n=0):
    a = math.radians(ang); F = lambda u, v: (x + (u * math.cos(a) - v * math.sin(a)) * k, y + (u * math.sin(a) + v * math.cos(a)) * k); Q = lambda P: [F(*p) for p in P]
    S.plaque(Q([(-9, -16), (9, -16), (10, -14), (10, 14), (9, 16), (-9, 16), (-10, 14), (-10, -14)]), z, 'corne', biseau=2, spec=.5)
    S.flamme(Q([(-7.6, -12), (7.6, -12), (7.6, 12), (-7.6, 12)]), z + 4, 'clair', lambda u, v: .82 if (v * 1.0) % 7 > 2 else .55)
    S.ligne(Q([(-4, -4), (-2, -2)]), 'vide', .1); S.ligne(Q([(4, -4), (2, -2)]), 'vide', .1); S.ligne(Q([(-4, 5), (0, 2), (4, 5)]), 'vide', .1); pastille(S, *F(9, -15), 5 * k, z + 8)
