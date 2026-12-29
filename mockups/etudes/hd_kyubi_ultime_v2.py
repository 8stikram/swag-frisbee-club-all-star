# -*- coding: utf-8 -*-
# KYUBI-SMASHER ULTIME v2 : « Le renard écorché », en mieux. Voûté, énorme, la
# crinière hérissée, la gueule de démon-renard, le cœur de chakra qui fuit de partout,
# la gatling nourrie par une bande de cartouches, neuf grandes queues.
from hd_kyubi_ultime import *
from hd_giga_sculpt import _lisse
NOM = 'Kyubi-Smasher ultime'
TOILE2 = (520, 372, 196, 164)


def touffes(S, pts, z, h, ang, mat='roux', n=9, rangs=3, pas=7, graine=1, w=4.2, dz=2):
    """Un vrai pelage : des rangs de mèches en tuiles, le rang du haut couvre celui du bas."""
    r = random.Random(graine); P = _lisse([(p[0], p[1], 0) for p in pts], 12) if len(pts) > 2 else [(*pts[0], 0), (*pts[1], 0)]
    L = [0.0]
    for a, b in zip(P, P[1:]): L.append(L[-1] + math.hypot(b[0] - a[0], b[1] - a[1]))
    def at(s):
        s *= L[-1]; i = next((i for i in range(len(L) - 1) if L[i + 1] >= s), len(L) - 2); t = (s - L[i]) / (L[i + 1] - L[i] or 1)
        return P[i][0] + (P[i + 1][0] - P[i][0]) * t, P[i][1] + (P[i + 1][1] - P[i][1]) * t
    for rg in range(rangs - 1, -1, -1):
        for i in range(n):
            s = clamp((i + (.5 if rg % 2 else .1) + r.uniform(-.15, .15)) / n); x, y = at(s); a0 = ang(s) if callable(ang) else ang
            a = math.radians(a0 + r.uniform(-9, 9)); c, si = math.cos(a), math.sin(a); x, y = x + c * rg * pas, y + si * rg * pas; l = h * r.uniform(.8, 1.25)
            S.pointe((x - si * w - c * 3, y + c * w - si * 3), (x + si * w - c * 3, y - c * w - si * 3), (x + c * l + si * r.uniform(-3, 3), y + si * l), z + (rangs - rg) * dz + (i % 2) * .7, mat, spec=.1, dz=3.4, sombre=.8)


def tete2(S, x, y, k, z, ang=0, g=1.0):
    a = math.radians(ang); F = lambda u, v: (x + (u * math.cos(a) - v * math.sin(a)) * k, y + (u * math.sin(a) + v * math.cos(a)) * k)
    Q = lambda L: [F(*p) for p in L]; f = lambda P, zz, m='metal', b=3, bo=(0, 0), **o: S.plaque(Q(P), z + zz, m, biseau=b, bombe=bo, **o)
    # oreilles couchées vers l'arrière
    S.calque = 'Oreille lointaine'
    f([(0, -16), (-22, -50), (-34, -78), (-4, -52), (20, -18)], -10, 'roux', 4, relief=poils); f([(4, -20), (-14, -46), (-24, -62), (-2, -44), (14, -20)], -6, 'vide', 2)
    S.calque = 'Oreille proche'
    f([(-26, -6), (-48, -40), (-74, -66), (-40, -58), (-14, -36), (0, -18)], 18, 'metal', 4); f([(-20, -14), (-40, -40), (-58, -54), (-36, -48), (-14, -30), (-6, -18)], 23, 'vide', 2); f([(-20, -18), (-38, -40), (-50, -48), (-34, -43), (-16, -28), (-10, -20)], 25, 'rouge', 2)
    S.ligne(Q([(-74, -66), (-40, -58), (-14, -36)]), 'chrome', .95); S.ton(Q([(-34, -22), (-22, -38)]), -2.5); S.ton(Q([(-50, -42), (-34, -54)]), -2.5); S.ton(Q([(-66, -58), (-58, -62)]), -2.5); vis(S, *F(-30, -20)); vis(S, *F(-26, -34))
    # la gueule : mâchoire à vérin, crocs, fournaise
    j = 22 * g; S.calque = 'Machoire'
    f([(-10, 10), (6, 12 + j * .35), (30, 14 + j * .75), (60, 12 + j), (68, 10 + j), (66, 20 + j), (54, 27 + j), (24, 28 + j * .85), (0, 26 + j * .3), (-14, 20)], 6, 'metal', 5, (.05, .3))
    f([(10, 25 + j * .55), (30, 27 + j * .8), (52, 24 + j), (50, 28 + j), (26, 30 + j * .85)], 12, 'chrome', 2)
    S.calque = 'Tete'; S.flamme(Q([(0, 4), (62, 4), (66, 11 + j), (30, 15 + j * .75), (2, 14 + j * .3)]), z + 3, 'chakra', lambda u, v: clamp(1.05 - math.hypot(u - F(14, 16)[0], v - F(14, 16)[1]) / (58 * k), .06, 1))
    S.calque = 'Machoire'; f([(22, 15 + j * .55), (44, 13 + j * .8), (56, 15 + j * .92), (30, 19 + j * .72)], 5, 'rouge', 3)
    for i, h in enumerate((7, 8, 8, 9, 9, 10, 17)):
        u = 16 + i * 8; v = 14 + j * (.42 + i * .088); S.pointe(F(u - 3.2, v + 2), F(u + 3.2, v + 3), F(u + 2, v - h), z + 14, 'chrome')
    # le museau : l'os d'acier, la gencive, les crocs du haut
    S.calque = 'Tete'; f([(4, -12), (30, -11), (56, -5), (70, 0), (74, 5), (68, 11), (44, 12), (18, 14), (2, 12)], 14, 'metal', 7, (0, -.3), spec=.3)
    f([(14, 6), (44, 5), (68, 5), (68, 11), (44, 13), (16, 15)], 18, 'rouge', 3)
    for i, h in enumerate((8, 9, 9, 10, 10, 11, 19, 7)):
        u = 19 + i * 6.8; S.pointe(F(u - 3.4, 9), F(u + 3.4, 9), F(u + 1, 13 + h), z + 21, 'chrome')
    f([(18, -2), (46, -2), (64, 2), (66, 7), (44, 7), (18, 9)], 22, 'chrome', 3, (0, -.1)); S.ton(Q([(32, -2), (33, 8)]), -3); S.ton(Q([(48, 0), (48, 7)]), -3)
    S.boule(*F(72, 1), 6.5 * k, 5 * k, z + 27, 'vide', dz=5, spec=.9)
    # le crâne en facettes
    f([(-30, -8), (-20, -20), (-2, -24), (8, -14), (4, 0), (-10, 4), (-26, 6)], 20, 'metal', 5, (-.2, -.45)); f([(-28, 4), (-10, 2), (6, 0), (14, 8), (10, 20), (-4, 24), (-20, 18)], 21, 'metal', 5, (-.05, .25)); f([(-16, 8), (0, 6), (7, 11), (2, 18), (-10, 18)], 25, 'chrome', 3)
    lentille(S, *F(-5, 12), 5 * k, z + 28)
    # la peau rousse encore accrochée sur le front et le museau
    f([(-14, -20), (4, -25), (24, -17), (44, -9), (62, -3), (48, 0), (38, -3), (30, 3), (20, -3), (10, -6), (0, -10), (-8, -8)], 27, 'roux', 5, relief=poils)
    touffes(S, Q([(-14, -20), (2, -24), (18, -18)]), z + 24, 15 * k, 208 + ang, 'roux', 6, 2, 5, 4, 3.4 * k)
    # l'œil : la marque noire du démon, l'iris de braise, la fente
    f([(-18, -14), (4, -11), (16, -9), (34, -2), (30, 3), (16, 5), (6, 0), (-6, -6)], 33, 'vide', 1.5)
    S.flamme(Q([(8, -6), (18, -7), (29, -1), (20, 2.5), (11, 1)]), z + 37, 'rouge', lambda u, v: clamp(.95 - math.hypot(u - F(19, -2)[0], v - F(19, -2)[1]) / (13 * k), .45, .95)); S.flamme(Q([(18.4, -6), (20.6, -3), (19.6, 2), (17.4, -2)]), z + 40, 'vide', .05); S.px(*F(15, -4), 'chrome', 1, 500)
    f([(2, -14), (18, -13), (33, -5), (31, -1), (17, -8), (4, -9)], 41, 'metal', 2.4, (0, -.4))
    # coutures, vis, tuyau de mâchoire
    for L in ([(-26, -4), (-14, -8), (2, -6)], [(-18, 16), (-8, 20), (6, 18)], [(40, 9), (41, 13)]): S.ton(Q(L), -2.4)
    for p in ((-22, 0), (-16, 14), (10, 9), (26, 3), (56, 4)): vis(S, *F(*p))
    S.calque = 'Machoire'; S.tube([(*F(-12, 20), 4 * k), (*F(8, 28 + j * .35), 3.4 * k)], z + 22, 'chrome'); S.tube([(*F(6, 27 + j * .33), 2 * k), (*F(24, 27 + j * .72), 2 * k)], z + 18, 'metal')
    S.calque = 'Tete'; cable(S, Q([(-20, 12), (-16, 30), (0, 34), (16, 30 + j * .6)]), z + 16, 2.2 * k, 'rouge')


def patte2(S, h, g, c, p, z, k, seed=1):
    """Une vraie patte de bête mécanique : cuisse blindée, vérins, jarret, serres."""
    S.tube([(*h, 17 * k), ((h[0] + g[0]) / 2, (h[1] + g[1]) / 2, 15 * k), (*g, 10 * k)], z, 'metal'); mx, my = h[0] * .6 + g[0] * .4, h[1] * .6 + g[1] * .4; an = math.degrees(math.atan2(g[1] - h[1], g[0] - h[0]))
    S.boule(mx, my, 24 * k, 16 * k, z + 3, 'metal', ang=an, dz=14 * k, spec=.2); S.tube([(h[0] - 8 * k, h[1] + 8 * k, 3.4 * k), (g[0] - 8 * k, g[1], 3 * k)], z + 14, 'chrome')
    touffes(S, [(h[0] - 18 * k, h[1] - 4 * k), (h[0], h[1] - 8 * k), (h[0] + 20 * k, h[1] + 2 * k)], z + 12, 19 * k, an, 'roux', 7, 3, 8 * k, seed, 4.6 * k)
    tour(S, g, c, [(0, 11 * k), (.3, 14 * k), (.75, 9 * k), (1, 9 * k)], z + 6, 'metal', .05, dt=lambda s, q: -2.4 if abs(s - .5) < .03 or abs(q + .25) < .05 else 0)
    S.tube([(g[0] + 8 * k, g[1] + 6 * k, 3 * k), (c[0] + 8 * k, c[1] - 2 * k, 3 * k)], z + 22, 'chrome'); cable(S, [(g[0] - 9 * k, g[1] - 2), ((g[0] + c[0]) / 2 - 15 * k, (g[1] + c[1]) / 2), (c[0] - 6 * k, c[1])], z + 27, 2 * k, 'rouge')
    S.boule(*g, 13 * k, 13 * k, z + 13, 'metal', dz=11 * k); S.boule(*g, 8 * k, 8 * k, z + 20 * k, 'chrome', dz=5); lentille(S, g[0], g[1], 3 * k, z + 26 * k)
    S.pointe((g[0] - 6 * k, g[1] - 10 * k), (g[0] + 8 * k, g[1] - 8 * k), (g[0] + 14 * k, g[1] - 27 * k), z + 12, 'chrome')
    S.tube([(*c, 9 * k), (p[0] - 8 * k, p[1] - 12 * k, 10 * k)], z + 8, 'metal', anneaux=4); S.boule(*c, 9.5 * k, 9.5 * k, z + 15, 'chrome', dz=8)
    S.boule(p[0] - 2 * k, p[1] - 8 * k, 18 * k, 10 * k, z + 11, 'metal', dz=10); S.plaque([(p[0] - 14 * k, p[1] - 15 * k), (p[0] + 4 * k, p[1] - 18 * k), (p[0] + 12 * k, p[1] - 9 * k), (p[0] - 8 * k, p[1] - 7 * k)], z + 20, 'chrome', biseau=3)
    for i, o in enumerate((-12, -1, 10)):
        q = (p[0] + (o + 14) * k, p[1] - 7 * k); t = (p[0] + (o + 24) * k, p[1] - 5 * k); S.tube([(p[0] + o * k, p[1] - 9 * k, 6 * k), (*q, 5.4 * k), (*t, 4 * k)], z + 17 + i, 'metal'); S.boule(*q, 5 * k, 5 * k, z + 19 + i, 'chrome', dz=4); S.pointe((t[0], t[1] - 4 * k), (t[0], t[1] + 4.5 * k), (t[0] + 17 * k, p[1]), z + 21 + i, 'chrome')
    S.pointe((p[0] - 16 * k, p[1] - 12 * k), (p[0] - 14 * k, p[1] - 4 * k), (p[0] - 31 * k, p[1]), z + 10, 'chrome')


def gatling(S, a, b, r, z):
    """Six tubes, deux colliers, le tambour, la gueule qui rougeoie."""
    an = math.atan2(b[1] - a[1], b[0] - a[0]); c, s = math.cos(an), math.sin(an); de = math.degrees(an); T = lambda t, o: (a[0] + (b[0] - a[0]) * t - s * o, a[1] + (b[1] - a[1]) * t + c * o)
    tour(S, a, T(.42, 0), [(0, r * .9), (.12, r * 1.3), (.6, r * 1.35), (.68, r * 1.05), (1, r * 1.1)], z + 8, 'metal', .06, dt=lambda t, q: (-2.4 if abs(t - .2) < .03 or abs(t - .62) < .03 else 0) + (-2 if .28 < t < .52 and int(t * 50) % 4 == 0 and q > .1 else 0))
    S.plaque([T(.08, -r * 1.2), T(.34, -r * 1.25), T(.38, -r * .5), T(.1, -r * .45)], z + 30, 'chrome', biseau=3)
    for o, d in ((-.72, 4), (.72, 4), (-.26, 9), (.26, 9)): S.tube([(*T(.38, o * r), r * .29), (*T(1, o * r), r * .29)], z + d, 'chrome'); S.boule(*T(1.0, o * r), r * .19, r * .24, z + d + 8, 'vide', ang=de, dz=0); S.disque_lum(*T(1.0, o * r), r * .1, r * .15, z + d + 11, 'chakra', .75, de)
    for t in (.62, .9): S.boule(*T(t, 0), r * .26, r * 1.16, z + 16, 'metal', ang=de, dz=5); S.ton([T(t, -r), T(t, r)], -1.2)


def dessin(sans=()):
    S = neuf(sans, TOILE2)
    # ---- les neuf queues, en trois plans
    ox, oy = 62, 108
    for i in range(9):
        S.calque = 'Queue %d' % (i + 1); q = i / 8; a = math.radians(163 + 127 * q); R = (212 + 34 * math.sin(math.pi * q)) * (1 if i % 2 == 0 else .9); c, s = math.cos(a), math.sin(a); v = (q - .46) * 2
        queue(S, [(ox, oy), (ox + c * R * .32 - s * v * 24, oy + s * R * .32 + c * v * 24), (ox + c * R * .7 + s * v * 6, oy + s * R * .7 - c * v * 6), (ox + c * R - s * v * 40, oy + s * R + c * v * 40)], -96 + (9 if i % 2 == 0 else 0) + 2 * (4 - abs(i - 4)), 23, i + 1)
    # ---- le bras lointain, tendu, le chakra dans la paume
    S.calque = 'Bras lointain'
    S.tube([(146, 40, 16), (160, 72, 13), (172, 98, 11)], -26, 'metal', anneaux=5); S.boule(174, 100, 14, 14, -14, 'chrome', dz=9); S.pointe((166, 106), (180, 112), (166, 132), -16, 'chrome')
    tour(S, (178, 101), (224, 98), [(0, 11), (.3, 18), (.8, 14), (1, 11)], -18, 'metal', .06, dt=lambda s, q: -2.4 if abs(s - .4) < .03 or abs(s - .8) < .03 else 0); S.plaque([(188, 82), (214, 80), (222, 88), (194, 95)], 4, 'metal', biseau=3, bombe=(0, -.4)); cable(S, [(166, 108), (194, 124), (228, 110)], -2, 2.4, 'rouge')
    griffes(S, 236, 97, 1.6, -8, -12, 'metal', 1.4)
    flammes(S, [(236, 90), (252, 84), (266, 78)], -14, 7, 30, 4, 'chakra', .3)
    # ---- les pattes
    S.calque = 'Jambe lointaine'; patte2(S, (108, 112), (156, 138), (136, 170), (160, 199), -44, 1.18, 5)
    S.calque = 'Jambe proche'; patte2(S, (62, 112), (82, 146), (34, 168), (48, 199), 22, 1.42, 3)
    # ---- le tronc voûté
    S.calque = 'Corps'
    vertebres(S, [(62, 118), (40, 88), (38, 48), (62, 12), (104, -10), (132, -12)], 0, 17, 11, 1.25)
    S.boule(80, 116, 34, 22, 2, 'metal', dz=18); S.plaque([(58, 104), (98, 104), (108, 118), (84, 134), (60, 124)], 24, 'metal', biseau=4, bombe=(0, -.2)); lentille(S, 86, 117, 6, 32)
    S.flamme([(56, 92), (112, 88), (108, 108), (62, 110)], -2, 'chakra', lambda u, v: clamp(.8 - abs(u - 86) / 40, .1, 1))
    for i in range(4): S.tube([(54 + i * 3, 108 - i * 7, 5.4), (84 + i * 2, 113 - i * 7, 6), (110 + i * 2, 104 - i * 7, 5)], 8 + i, 'chrome')
    cable(S, [(48, 84), (40, 104), (58, 122)], 26, 3, 'rouge'); cable(S, [(118, 78), (124, 98), (106, 118)], 26, 2.8, 'rouge'); cable(S, [(112, 82), (114, 96), (98, 112)], 26, 2)
    cage(S, 102, 48, 54, 46, 12, 6)
    # le réacteur : l'anneau d'acier et le cœur blanc
    S.boule(112, 46, 19, 21, 34, 'metal', dz=6); S.boule(112, 46, 14, 16, 41, 'vide', dz=1); S.disque_lum(112, 46, 12, 14, 45, 'chakra', lambda u, v: clamp(1.1 - math.hypot(u - 112, v - 46) / 17, .3, 1))
    for q in range(8): t = q * math.pi / 4 + .2; vis(S, 112 + math.cos(t) * 16.5, 46 + math.sin(t) * 18.5)
    # les restes du blindage, tordus, le bord brûlant
    for P in ([(136, 40), (156, 30), (160, 52), (150, 72), (140, 78), (142, 60)], [(62, 66), (80, 78), (88, 92), (72, 92), (56, 82)]): S.plaque([((x - sum(p[0] for p in P) / len(P)) * 1.1 + sum(p[0] for p in P) / len(P), (y - sum(p[1] for p in P) / len(P)) * 1.1 + sum(p[1] for p in P) / len(P)) for x, y in P], 44, 'chakra', biseau=2); S.plaque(P, 48, 'metal', biseau=4, bombe=(-.1, -.2))
    # le poitrail et la crinière
    touffes(S, [(72, 14), (104, 20), (140, 14)], 44, 15, lambda s: 118 - s * 50, 'creme', 12, 2, 6, 11, 4)
    touffes(S, [(44, 22), (66, -2), (104, -16), (140, -14)], 52, 22, lambda s: 150 - s * 52, 'roux', 15, 4, 7, 7, 4.6)
    touffes(S, [(34, 40), (46, 8), (80, -20), (122, -28)], 38, 34, lambda s: 178 + s * 52, 'roux', 13, 2, 8, 9, 5.4)
    # ---- la tête, basse, en avant
    S.calque = 'Tete'; tete2(S, 164, -14, 1.4, 84, 12, .9)
    # ---- l'épaule proche, les missiles
    S.calque = 'Epaules'
    S.boule(44, 40, 32, 28, 74, 'metal', ang=-20, dz=22)
    for i, (dx, dy) in enumerate(((0, 14), (-3, 4), (-6, -8))): plaque_armure(S, [(12 + dx, 42 + dy), (22 + dx, 20 + dy), (50 + dx, 12 + dy), (74 + dx, 24 + dy), (72 + dx, 36 + dy), (48 + dx, 30 + dy), (28 + dx, 48 + dy)], 98 + i * 4)
    S.pointe((18, 16), (32, 8), (2, -18), 92, 'chrome'); S.pointe((8, 32), (16, 18), (-20, 8), 90, 'chrome'); lentille(S, 52, 24, 5.4, 114)
    S.tube([(44, 14, 8), (32, -12, 8)], 78, 'metal', anneaux=4); cable(S, [(58, 22), (74, 2), (66, -24), (46, -34)], 108, 2.8, 'rouge'); pod(S, 24, -32, 1.6, 92, -16, 3, 2)
    for L in ([(-20, -52), (4, -60)], [(-19, -26), (-9, -29)], [(-17, -18), (-7, -21)]): S.ton(L, -2.6)
    S.plaque([(-22, -42), (-8, -46), (-6, -38), (-20, -34)], 96, 'or', biseau=1.5)
    # ---- le bras-gatling et sa bande de cartouches
    S.calque = 'Bras proche'
    S.tube([(38, 58, 17), (22, 82, 15), (14, 102, 13)], 92, 'metal', anneaux=5); S.tube([(52, 64, 3.4), (30, 104, 3.4)], 110, 'chrome'); S.boule(14, 106, 17, 17, 104, 'chrome', dz=12); S.boule(14, 106, 9, 9, 117, 'metal', dz=4); lentille(S, 14, 106, 3.6, 122); S.pointe((2, 98), (6, 116), (-22, 112), 100, 'chrome')
    S.calque = 'Bande'
    B = _lisse([(28, 66, 0), (54, 82, 0), (58, 106, 0), (44, 118, 0)], 5)
    for i, (x, y, _) in enumerate(B):
        i2 = min(i + 1, len(B) - 1); d = math.atan2(B[i2][1] - B[i2 - 1][1], B[i2][0] - B[i2 - 1][0]) + math.pi / 2; c, s = math.cos(d), math.sin(d); S.tube([(x - c * 6, y - s * 6, 2.3), (x + c * 4, y + s * 4, 2.3)], 124, 'or', spec=.6); S.pointe((x + c * 4 - s * 2.2, y + s * 4 + c * 2.2), (x + c * 4 + s * 2.2, y + s * 4 - c * 2.2), (x + c * 10, y + s * 10), 125, 'rouge')
    S.calque = 'Bras proche'; gatling(S, (16, 108), (150, 112), 17, 110)
    # ---- le chakra qui fuit
    S.calque = 'Corps'
    flammes(S, [(40, 52), (36, 80), (54, 114)], -4, 8, 26, 5, 'chakra', .3); flammes(S, [(150, 44), (170, 60)], -34, 4, 18, 8, 'chakra', .3)
    return S.rendu(doux=(2, .4, ('metal', 'chrome')))
