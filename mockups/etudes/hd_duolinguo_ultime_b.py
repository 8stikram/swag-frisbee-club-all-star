# -*- coding: utf-8 -*-
# B · L'OGRE À PLUMES : hibou-ours debout, énorme, et son ventre s'ouvre en gueule.
from hd_duolinguo_ultime import *
NOM = "B · L'ogre à plumes"


def bras(S, e, c, m, z, k, ang):
    S.tube([(*e, 27 * k), (*c, 19 * k), (*m, 13 * k)], z, 'vert', relief=barbules)
    for r in range(7):
        q = 1 - r / 7; a, b, f = (c, m, (q - .5) * 2) if q > .5 else (e, c, q * 2); x, y = a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f; d = math.degrees(math.atan2(b[1] - a[1], b[0] - a[0])); w = (25 - 13 * q) * k; n = math.radians(d + 90)
        for i in range(5):
            t = i / 2 - 1; plume(S, x + math.cos(n) * t * w, y + math.sin(n) * t * w, d + t * 38, 28 * k, 6 * k, z + 26 * k + r * 1.4 - abs(t) * 5, 'vert' if (i + r) % 3 else 'nuit', 'nuit', 0)
    pelage(S, e[0], e[1] + 4 * k, 29 * k, 27 * k, z + 12 * k, 'vert', 10 * k, 20 * k, 5 * k, 22 * k, math.degrees(math.atan2(c[1] - e[1], c[0] - e[0])), 34, 8, 'nuit')
    d = math.degrees(math.atan2(m[1] - c[1], m[0] - c[0]))
    for i in range(7): q = i / 6; plume(S, c[0] + (m[0] - c[0]) * q, c[1] + (m[1] - c[1]) * q, d + 118 - q * 30, (58 - 16 * q) * k, 7.4 * k, z - 4 + i, 'nuit', 'vert', .1)
    serre(S, *m, 1.5 * k, z + 20 * k, ang, 1.4)


def dessin(sans=()):
    S = neuf(sans, (480, 400, 156, 184))
    S.calque = 'Bras lointain'; bras(S, (148, 22), (206, 50), (232, 6), -50, 1.05, -48)
    S.calque = 'Jambe lointaine'; jambe(S, (122, 128), (146, 164), (146, 180), -10, 1.4, 4, 1.2)
    S.calque = 'Jambe proche'; jambe(S, (54, 130), (56, 166), (54, 176), 22, 1.65, 4, 1.2)
    S.calque = 'Corps'
    pelage(S, 88, 66, 80, 78, 0, 'vert', 14, 28, 6.6, 34, 90, 46, 3, 'nuit')
    herisse(S, [(16, 10), (2, 56), (20, 112)], 10, 12, 40, lambda s: 206 - s * 60, 'nuit', 4, 7)
    # la gueule du ventre : lèvres de chair, crocs, langue, le fond rouge
    C = (104, 80); G = lambda a, k=1: (C[0] + math.cos(a) * 46 * k, C[1] + math.sin(a) * 40 * k)
    pelage(S, 104, 78, 60, 58, 22, 'clair', 11, 16, 5, 18, 90, 40, 5)
    S.boule(*C, 49, 43, 52, 'chair', dz=5, dt=lambda u, v: .6); S.boule(*C, 42, 36, 58, 'vide', dz=1)
    S.disque_lum(C[0] + 2, C[1] + 6, 30, 24, 60, 'rouge', lambda u, v: clamp(.62 - math.hypot(u - C[0], (v - C[1] - 8) * 1.2) / 38, .02, .7))
    S.tube([(96, 104, 13), (112, 98, 12), (130, 112, 10), (138, 136, 8), (130, 150, 4)], 70, 'chair', spec=.7); S.ton([(100, 102), (114, 97), (130, 113), (136, 136)], -1.8)
    for i in range(18):
        a = i / 18 * math.pi * 2 + .12; l = .42 if i % 2 else .62; w = .1; S.pointe(G(a - w, 1.02), G(a + w, 1.02), G(a, 1 - l), 66 + i % 2, 'os')
    herisse(S, [(44, 12), (96, 34), (152, 10)], 60, 13, 30, lambda s: 128 - s * 72, 'vert', 6, 6.4)
    S.calque = 'Tete'; tete(S, 104, -44, 1.5, 78, 4, .7, touffe=1.05)
    S.calque = 'Bras proche'; bras(S, (28, 28), (-8, 88), (30, 138), 84, 1.3, 40)
    for q in ((40, 62), (54, 118), (150, 128)): pastille(S, *q, 7, 150)
    return S.rendu(doux=(2, .4, ('vert', 'clair')))
