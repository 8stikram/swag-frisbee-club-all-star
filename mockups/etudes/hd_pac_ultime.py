# -*- coding: utf-8 -*-
# PAC-MICKELIX, FORME ULTIME « Power Pellet » (ch. 8) : le kit commun aux 3 propositions.
# Ce qui doit rester LUI : le noir et blanc de vieux cartoon, la tête camembert crème, les
# grandes oreilles rondes, l'œil ovale entaillé, la borne d'arcade au ventre, gants et gros souliers.
# Ce qui change : énorme, affamé, des dents ; la SEULE couleur est l'or de la super-pastille avalée.
import math, random
from hd_giga_sculpt import Sculpt, clamp, _lisse, courbe
RAMPES = {
    'encre': ['#020203', '#08080b', '#121217', '#1e1e25', '#30303a', '#4c4c58', '#7e7e8c', '#dcdce6'],
    'creme': ['#26221e', '#4e4840', '#7c7468', '#a69e90', '#cac2b2', '#e4dece', '#f6f2e6', '#ffffff'],
    'gris': ['#0c0c0e', '#1c1c20', '#303036', '#48484e', '#64646a', '#868688', '#b0b0ae', '#e6e6e0'],
    'gueule': ['#000000', '#060507', '#0e0c10', '#1a161c', '#2a242c', '#40363e', '#5c5058', '#8a7c84'],
    'langue': ['#141014', '#2a2228', '#443a40', '#62565c', '#82747a', '#a4969a', '#c8bcbc', '#f0e8e4'],
    'or': ['#2a1202', '#5a2a04', '#94500a', '#ce7e12', '#f4ac20', '#ffd050', '#ffec9c', '#fffdf0'],
}


def neuf(sans=(), toile=(540, 460, 190, 244)):
    S = Sculpt(*toile, RAMPES); S.sans = set(sans); S.brillant = {'encre': .9}; return S


def rep(x, y, k, ang):
    a = math.radians(ang); c, s = math.cos(a), math.sin(a)
    return lambda u, v: (x + (u * c - v * s) * k, y + (u * s + v * c) * k)


def caoutchouc(S, pts, z, mat='encre'):
    """Un membre de vieux dessin animé : un tuyau souple, laqué, sans os."""
    S.tube(pts, z, mat, spec=.75)


def lueur(S, cx, cy, r, z, fort=1.0):
    """La super-pastille : une boule d'or qui éclaire."""
    S.disque_lum(cx, cy, r * 1.5, r * 1.5, z - 1, 'or', lambda u, v: clamp(.62 - .5 * (math.hypot(u - cx, v - cy) / r - 1) * 2, .04, .6) * fort)
    S.disque_lum(cx, cy, r, r, z, 'or', lambda u, v: clamp(1.02 - .42 * (math.hypot(u - cx + r * .3, v - cy + r * .35) / r) ** 1.5, .3, 1))


def gant(S, x, y, k, z, ang=0, ferme=.0, cote=1):
    """Le gant blanc à quatre doigts : manchette roulée, trois coutures. ferme : 0 ouvert, 1 crispé en griffe."""
    F = rep(x, y, k, ang)
    for i, (u, v, a, l) in enumerate(((10, 12, 38, 19), (15, 5, 14, 23), (15, -4, -8, 23), (10, -11, -32, 20))):
        v *= cote; a *= cote; b = math.radians(a); p = [(u, v)]
        for q in (.5, 1): p.append((u + math.cos(b + ferme * q * 1.3 * cote) * l * q, v + math.sin(b + ferme * q * 1.3 * cote) * l * q))
        S.tube([(*F(*p[0]), 6.6 * k), (*F(*p[1]), 6.8 * k), (*F(*p[2]), 5.2 * k)], z + 4 + i * 2, 'creme')
    S.boule(*F(4, 0), 16 * k, 15 * k, z + 8, 'creme', ang=ang, dz=12 * k)
    S.tube([(*F(0, -9 * cote), 6.6 * k), (*F(5, -20 * cote), 6.8 * k), (*F(14, -25 * cote), 5 * k)], z + 14, 'creme')
    for v in (-5, 0, 5): S.ligne([F(-3, v), F(9, v * 1.2)], 'encre', .12, None, 1.0 * k)
    for i, u in enumerate((-13, -18)): S.tube([(*F(u, -11), 4.6 * k), (*F(u - 1.5, 0), 5.2 * k), (*F(u, 11), 4.6 * k)], z + 18 + i, 'creme')


def soulier(S, x, y, k, z, ang=0):
    """Le gros soulier verni."""
    F = rep(x, y, k, ang)
    S.boule(*F(4, 13), 35 * k, 7 * k, z, 'gris', ang=ang, dz=6 * k)
    S.boule(*F(-10, 0), 19 * k, 14 * k, z + 4, 'encre', ang=ang, dz=14 * k, spec=.6); S.boule(*F(14, 2), 25 * k, 15 * k, z + 8, 'encre', ang=ang, dz=17 * k, spec=.9)
    S.tube([(*F(-20, -10), 5 * k), (*F(-8, -13), 6 * k), (*F(3, -9), 5 * k)], z + 18 * k, 'creme')
    S.ligne([F(8, -7), F(16, -8), F(23, -5)], 'creme', .95, None, 1.5 * k)


def oreille(S, x, y, r, z, ang=0, mord=0):
    """Une oreille ronde, laquée ; mord : un morceau arraché."""
    m = (x + math.cos(math.radians(ang)) * r, y + math.sin(math.radians(ang)) * r)
    S.boule(x, y, r, r, z, 'encre', dz=r * .42, spec=.5, dt=lambda u, v: -2.1, coupe=(lambda u, v: not (mord and (math.hypot(u - m[0], v - m[1]) < r * .4 or math.hypot(u - m[0] - r * .12, v - m[1] + r * .42) < r * .24))))
    S.disque_lum(x - r * .36, y - r * .46, r * .2, r * .11, z + r * .5, 'encre', .84, -38)


def tete(S, x, y, r, z, ang=0, ouvre=50, dents=9, fond='gueule', or_=True, oreilles=True, langue=True, yeux=True):
    """La tête camembert géante, tournée vers la droite : la part manquante EST la gueule."""
    F = rep(x, y, r / 100, ang); o = math.radians(ouvre); ax, ay = -20, 8     # le fond de la charnière
    I = lambda u, v: ((u - x) * math.cos(math.radians(-ang)) - (v - y) * math.sin(math.radians(-ang)), (u - x) * math.sin(math.radians(-ang)) + (v - y) * math.cos(math.radians(-ang)))
    k = r / 100
    def dedans(u, v):                                       # dans la part manquante ?
        a, b = I(u, v); a, b = a / k - ax, b / k - ay; t = math.atan2(b, a); q = math.hypot(a, b)
        return q > 4 and -o * .62 * (1 + .05 * math.sin(q / 9)) < t < o * (1.05 + .05 * math.sin(q / 8))
    if oreilles:
        oreille(S, *F(-66, -92), r * .56, z - 12, 200, 1); oreille(S, *F(46, -112), r * .5, z - 22, -40)
    # le fond de la gueule, creusé
    S.boule(*F(0, 12), r * .66, r * .74, z - 30, fond, ang=ang, dz=6, dt=lambda u, v: -1.5 + 2.2 * clamp(1 - math.hypot(*[a - b for a, b in zip((u, v), F(-10, 16))]) / (r * .6)))
    if langue:
        S.tube([(*F(-14, 40), 20 * k), (*F(22, 38), 22 * k), (*F(58, 58), 19 * k), (*F(86, 82), 12 * k), (*F(98, 104), 6 * k)], z - 14, 'langue', spec=.8); S.ton([F(-6, 34), F(26, 32), F(58, 52), F(84, 78)], -2, 1.6 * k + .4)
    if or_: lueur(S, *F(12, 8), 17 * k, z - 4)
    # la boule crème, la part enlevée
    S.boule(x, y, r, r, z, 'creme', ang=ang, dz=r * .62, coupe=lambda u, v: not dedans(u, v), relief=lambda u, v: (0, 0, -.35 if (int(u * .9) * 7 + int(v * .9) * 13) % 29 == 0 else 0))
    # la gencive : un liseré noir le long des deux bords, puis les crocs
    for sg, a in ((-1, -o * .62), (1, o * 1.05)):
        L = math.sqrt(max(1, 100 ** 2)); P = [(ax + math.cos(a) * q, ay + math.sin(a) * q) for q in (6, 40, 76, 100)]
        S.tube([(*F(*p), 5.4 * k) for p in P], z + r * .5, 'encre', spec=.6)
        for i in range(dents):
            q = 18 + (i + .5) / dents * 84; l = (15 + 12 * math.sin((i + .6) / dents * math.pi)) * (1.25 if i % 3 == 1 else .85); w = 42 / dents
            b = lambda d: F(ax + math.cos(a) * (q + d), ay + math.sin(a) * (q + d)); n = (-sg * -math.sin(a), -sg * math.cos(a))
            T = F(ax + math.cos(a) * (q - 2) + n[0] * l * 1.0, ay + math.sin(a) * (q - 2) + n[1] * l)
            S.pointe(b(-w), b(w), T, z + r * .5 + 4 + i % 2, 'creme', spec=.5, dz=4)
    if yeux:
        # l'œil ovale entaillé, devenu fou : la pupille est une pastille d'or
        for (u, v, w, h, q) in ((-14, -52, 15, 25, 1), (26, -62, 10.5, 19, .8)):
            X, Y = F(u, v); S.boule(X, Y, w * k * 1.15, h * k * 1.12, z + r * .62, 'encre', ang=ang, dz=4, spec=.3)
            S.disque_lum(*F(u + 2, v + 5), 6.4 * k * q, 7.4 * k * q, z + r * .62 + 9, 'or', .62); S.disque_lum(*F(u + 2.5, v + 5.5), 2.4 * k * q, 3 * k * q, z + r * .62 + 10, 'encre', .02)
            S.disque_lum(*F(u - 5, v - 10), 3 * k * q, 4.4 * k * q, z + r * .62 + 10, 'creme', 1)
        for P in ([(-40, -84), (-20, -80), (6, -66)], [(46, -88), (34, -86), (17, -73)]): S.tube([(*F(*P[0]), 3 * k), (*F(*P[1]), 5.6 * k), (*F(*P[2]), 3 * k)], z + r * .7, 'encre', spec=.5)
    return F


ALIEN = ('..#..#..', '..####..', '.##..##.', '########', '#.####.#', '#.#..#.#', '..#..#..')


def alien(S, x, y, p, mat='or', nv=.9, z=500, ang=0):
    F = rep(x, y, p, ang)
    for j, l in enumerate(ALIEN):
        for i, c in enumerate(l):
            if c == '#': a = [F(i - 4 + d, j - 3.5 + e) for d, e in ((0, 0), (1.04, 0), (1.04, 1.04), (0, 1.04))]; S.flamme(a, z, mat, nv)


def coulure(S, x, y, l, w, z):
    """Une goutte d'encre qui coule."""
    S.tube([(x, y, w), (x + .5, y + l * .6, w * .55), (x, y + l * .86, w * .8), (x, y + l, w * 1.05)], z, 'encre', spec=.8)
