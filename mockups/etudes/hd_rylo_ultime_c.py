# -*- coding: utf-8 -*-
# C. L'ASURA DE L'ÉCLIPSE : fendu en avant, torse nu, une moitié du visage mangée par le noir,
# crinière dorée jusqu'aux genoux dont les pointes noircissent, l'éclipse dans le dos.
from hd_rylo_ultime import *
NOM = "C  L'ASURA DE L'ÉCLIPSE"
TOILE = (580, 430, 230, 200)


def dessin(sans=()):
    S = neuf(sans, TOILE); X, Y = 92, -8
    S.calque = 'Eclipse'
    for i in range(24):
        a = i * math.pi / 12; l = 150 if i % 3 == 0 else 126; S.flamme([(X + math.cos(a + .07) * 100, Y + math.sin(a + .07) * 100), (X + math.cos(a) * l, Y + math.sin(a) * l), (X + math.cos(a - .07) * 100, Y + math.sin(a - .07) * 100)], -192, 'or', .56)
    S.disque_lum(X, Y, 109, 109, -190, 'or', lambda u, v: clamp(1.5 - abs(math.hypot(u - X, v - Y) - 98) * .08, .3, .98)); S.disque_lum(X + 3, Y + 3, 94, 94, -188, 'noir', lambda u, v: clamp(.1 + .3 * (math.hypot(u - X, v - Y) / 94) ** 6, 0, .4))
    S.calque = 'Criniere'
    for i, (P, r) in enumerate(((((40, -30), (-16, -34), (-70, -8)), 13), (((36, -8), (-30, 0), (-92, 42)), 15), (((40, 14), (-20, 44), (-78, 96)), 15), (((48, 30), (2, 78), (-50, 140)), 15), (((58, 40), (26, 100), (-10, 166)), 13))):
        meche(S, [(96, -22), *P], r, -90 + i * 4, 'or'); a, b = P[1], P[2]; q = lambda t: (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t); S.tube([(*q(.62), r * .52), (*q(1.0), .7)], -80 + i * 4, 'noir', dz=r * .5)
    S.calque = 'Bras haut lointain'; sabre(S, 202, -54, -30, 134, -40, 1.15, 3); bras(S, (142, 16), (178, -16), (196, -40), -50, 1.02, 'peau', 'noir', 'or'); poing(S, 204, -51, 1.05, -26, -40, 'peau')
    S.calque = 'Bras bas lointain'; sabre(S, 226, 66, 24, 128, -30, 1.12, 4); bras(S, (140, 40), (186, 66), (212, 60), -44, 1.0, 'violet', 'noir', 'violet'); poing(S, 224, 63, 1.02, -14, 14, 'violet')
    S.calque = 'Jambe lointaine'; jambe(S, (118, 104), (172, 136), (176, 200), -22, 1.02)
    S.calque = 'Jambe proche'; jambe(S, (88, 108), (52, 158), (-10, 200), 0, 1.1, sg=-1)
    S.calque = 'Corps'; F = torse(S, 104, 30, 1.12, 0)
    for i, m in enumerate(S.M):
        if S.C[i] == 'Corps' and m == 'peau':
            u, v = i % S.W - S.ox, i // S.W - S.oy
            if u < 96 + 7 * math.sin(v * .16) + 3 * math.sin(v * .5) - (v - 30) * .12: S.M[i] = 'noir'
    S.ligne([F(-7 + 6 * math.sin((v * 1.12 + 30) * .16) - v * .12, v) for v in range(-18, 74, 6)], 'violet', .78, None, 1.3)
    for P in (((-14, 0), (-26, 6), (-34, 2)), ((-10, 30), (-20, 38), (-26, 34)), ((-9, 52), (-18, 58))): S.ligne([F(*p) for p in P], 'violet', .62, None, 1)
    ceinture(S, F, 22, 1.08); lambeau(S, [(120, 116, 14), (138, 150, 17), (132, 184, 11)], -8, graine=12)
    S.calque = 'Tete'; tete(S, 122, -20, 1.16, 40, 'or', 'or', masque=2, sabang=4, sabL=84); flamme_cheveux(S, 122, -20, 1.16, 44, 'or', 1.0, {0: 'noir', 1: 'noir', 8: 'noir'})
    S.calque = 'Bras bas proche'; sabre(S, -14, 118, 152, 128, 34, 1.2, 6); bras(S, (62, 50), (28, 102), (-2, 112), 24, 1.12, 'violet', 'noir', 'violet'); poing(S, -11, 116, 1.15, 50, 160, 'violet')
    S.calque = 'Bras haut proche'; sabre(S, -4, -58, -152, 134, 54, 1.2, 7); bras(S, (64, 24), (18, 4), (0, -42), 42, 1.18, 'noir', 'noir', 'violet'); poing(S, -4, -56, 1.18, 68, -118, 'noir')
    S.calque = 'Epaule proche'; epauliere(S, 58, 22, .95, 76, -1)
    return S.rendu(doux=(3, .5, ('peau', 'violet', 'noir')))
