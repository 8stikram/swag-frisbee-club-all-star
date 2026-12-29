# -*- coding: utf-8 -*-
# B · LA PELLICULE FOLLE : une grande bête de caoutchouc voûtée, quatre bras de tuyau, l'encre qui coule.
from hd_pac_ultime import *
from hd_giga_sculpt import _lisse
NOM = 'B · La Bête de caoutchouc'


def film(S, pts, w, z):
    P = _lisse([(*p, 0) for p in pts], 9); n = len(P)
    for i in range(0, n - 1):
        (x, y, _), (u, v, _) = P[i], P[i + 1]; L = math.hypot(u - x, v - y) or 1; px, py = -(v - y) / L * w, (u - x) / L * w
        e = 1.12; S.flamme([(x - px, y - py), (x + (u - x) * e - px, y + (v - y) * e - py), (x + (u - x) * e + px, y + (v - y) * e + py), (x + px, y + py)], z + i * .02, 'gris', .2 + .26 * clamp(-(v - y) / L * -.6 + .5))
        if i % 3 == 1:
            for s in (-.76, .76): S.disque_lum(x + px * s, y + py * s, 1.5, 1.5, z + 4, 'creme', .7)
        if i % 5 == 2: S.disque_lum(x, y, w * .46, w * .46, z + 4, 'creme', .8); S.disque_lum(x + 1, y, w * .2, w * .28, z + 5, 'encre', .05)


def dessin(sans=()):
    S = neuf(sans)
    S.calque = 'Queue'; caoutchouc(S, [(-6, 100, 9), (-66, 128, 8), (-122, 96, 7), (-128, 34, 6), (-94, 14, 5), (-82, 42, 4), (-100, 52, 3)], -90)
    S.calque = 'Bras lointains'
    caoutchouc(S, [(120, 16, 13), (186, 40, 12), (232, 10, 11), (238, -24, 10)], -80); gant(S, 242, -48, 1.5, -70, -78, .6)
    caoutchouc(S, [(116, 56, 12), (176, 96, 11), (216, 100, 10)], -76); gant(S, 236, 104, 1.3, -66, 10, .75)
    S.calque = 'Jambe lointaine'; caoutchouc(S, [(98, 106, 16), (134, 134, 14), (118, 174, 12)], -60); soulier(S, 130, 175, 1.25, -50)
    S.calque = 'Jambe proche'; caoutchouc(S, [(44, 112, 18), (0, 142, 16), (26, 176, 13)], -20); soulier(S, 32, 175, 1.4, -8)
    S.calque = 'Corps'
    S.boule(70, 54, 66, 74, 0, 'encre', ang=18, dz=48, spec=.8); S.boule(58, 96, 52, 34, 14, 'gris', ang=8, dz=40, relief=lambda u, v: (0, 0, -1.4 if (u + v * .15) % 15 < 1.8 or (v - u * .12) % 13 < 1.8 else 0))
    # la borne : le ventre ouvert, l'écran allumé
    S.plaque([(56, 16), (118, 26), (112, 84), (50, 74)], 58, 'gris', biseau=6, spec=.5); S.flamme([(63, 25), (111, 33), (107, 68), (59, 61)], 66, 'encre', lambda u, v: .16 if int(v) % 3 else .06)
    alien(S, 85, 47, 4.6, 'or', .92, 72, 8)
    for x, y in ((66, 71), (76, 73), (100, 76)): S.boule(x, y, 3.4, 3.4, 70, 'creme', dz=3)
    film(S, [(-10, -4), (20, 34), (30, 80), (76, 104), (132, 92), (150, 62)], 9, 92)
    S.calque = 'Tete'; F = tete(S, 104, -56, 84, 60, 10, 50, 8)
    for u, v, l, w in ((-70, 66, 34, 3.6), (-46, 86, 44, 4.2), (-20, 96, 26, 3.4), (22, 94, 30, 3.8)): coulure(S, *F(u, v), l, w, 116)
    S.calque = 'Bras proches'
    caoutchouc(S, [(10, 14, 16), (-58, 30, 14), (-92, -14, 13), (-86, -54, 12)], 100); gant(S, -84, -82, 1.8, 110, -84, .55, -1)
    caoutchouc(S, [(12, 60, 14), (-40, 104, 13), (-10, 138, 12)], 104); gant(S, 14, 146, 1.5, 116, 14, .9)
    for x, y, l in ((-62, 42, 26), (-30, 34, 18), (-34, 114, 20)): coulure(S, x, y, l, 3.4, 98)
    return S.rendu()
