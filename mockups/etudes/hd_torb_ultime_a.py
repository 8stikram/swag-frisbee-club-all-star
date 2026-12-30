# -*- coding: utf-8 -*-
# A · LA TOURELLE NIVEAU MAX : la vraie tourelle, géante, sur quatre pattes de blocs ; la tête « ? » dessus.
from hd_torb_ultime import *
NOM = 'A · LA TOURELLE NIVEAU MAX'
TOILE = (560, 480, 246, 276)


def patte(S, a, b, c, k, z, dt=0):
    """Une patte : cuisse rouge pliée, tibia en cubes, gros pied de pierre."""
    d = lambda u, v: dt; an = math.degrees(math.atan2(b[1] - a[1], b[0] - a[0])); L = math.hypot(b[0] - a[0], b[1] - a[1])
    bloc(S, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, L + 22 * k, 34 * k, z + 6, tole, an, .3, g=2, dt=dt)
    an2 = math.degrees(math.atan2(c[1] - b[1], c[0] - b[0])) - 90; m = ((b[0] + c[0]) / 2, (b[1] + c[1]) / 2)
    bloc(S, *m, 30 * k, math.hypot(c[0] - b[0], c[1] - b[1]), z, acier, an2, .34, g=5, dt=dt); bloc(S, c[0], 200 - 17 * k, 56 * k, 34 * k, z + 12, pierre, 0, .34, g=3, dt=dt)
    S.boule(*b, 21 * k, 21 * k, z + 18, 'acier', dz=12, relief=use, dt=d); S.boule(*b, 12 * k, 12 * k, z + 26, 'or', dz=8, spec=.8, dt=d)


def dessin(sans=()):
    S = neuf(sans, TOILE)
    S.calque = 'Pattes lointaines'; patte(S, (30, 34), (70, 34), (72, 180), .9, -60, -1.2); patte(S, (-30, 34), (-66, 34), (-62, 180), .9, -60, -1.2)
    S.calque = 'Marteau'; S.tube([(-52, -30, 12), (-112, -74, 11), (-128, -126, 9)], -50, 'acier', dz=10, anneaux=9, relief=use); griffe(S, -130, -130, -80, .62, -46); marteau(S, -138, -150, -24, 1.06, -40)
    S.calque = 'Canon lointain'; canon(S, 58, -52, -5, 190, 17, -34); S.plaque([(66, -104), (100, -92), (104, -30), (72, -16), (60, -60)], -20, 'blanc', biseau=8, relief=use, dt=lambda u, v: -1.2)
    S.calque = 'Roquettes'; S.tube([(-46, -60, 13), (-58, -112, 12)], -20, 'acier', dz=10, relief=use); roquettes(S, -66, -146, 74, -14, -6)
    S.calque = 'Corps'; S.boule(0, 46, 58, 30, 6, 'acier', dz=30, relief=use); S.boule(0, 60, 34, 26, 16, 'acier', dz=24, relief=use, dt=lambda u, v: -1)
    for i in range(11): a = math.pi * i / 10; S.plaque([(56 * math.cos(a) - 5, 50 + 24 * math.sin(a) - 5), (56 * math.cos(a) + 5, 50 + 24 * math.sin(a) - 5), (56 * math.cos(a) + 5, 50 + 24 * math.sin(a) + 7), (56 * math.cos(a) - 5, 50 + 24 * math.sin(a) + 7)], 30, 'or', biseau=2)
    S.tube([(80 * math.cos(math.pi * (.62 + i * 1.02 / 14)), -22 + 66 * math.sin(math.pi * (.62 + i * 1.02 / 14)), 27) for i in range(15)], 18, 'rouge', dz=24, relief=lambda u, v: (0, 0, use(u, v)[2] - (1.8 if abs((math.degrees(math.atan2(v + 22, u)) % 30) - 15) < .7 else 0)))
    S.boule(6, -18, 66, 58, 10, 'acier', dz=30, relief=use); bloc(S, 6, 6, 96, 62, 40, tole, 0, .22, g=7)
    S.disque_lum(6, 14, 19, 19, 58, 'acier', .1); S.disque_lum(6, 14, 15, 15, 59, 'feu', lambda u, v: clamp(1 - math.hypot(u - 6, v - 14) * .05, .3, 1))
    for q in range(5): S.ligne([(-8, 5 + q * 5), (20, 5 + q * 5)], 'acier', .08, None, 1.6)
    S.calque = 'Pattes proches'; patte(S, (54, 50), (116, 60), (164, 186), 1.16, 62); patte(S, (-52, 50), (-112, 58), (-154, 186), 1.16, 62)
    S.calque = 'Barbe'; barbe(S, 22, -44, 44, 92, 74); tresse(S, [(-14, -20, 12), (-24, 20, 11), (-22, 54, 9)], 92); tresse(S, [(56, -20, 12), (64, 20, 11), (60, 52, 9)], 92)
    S.calque = 'Tete'; bloc(S, 18, -106, 112, 108, 84, quest, 0, .3); visage(S, 18, -100, 1.3, 98, bas=13); casquette(S, 16, -172, 1.3, 100, -7)
    S.calque = 'Canon proche'; S.boule(76, 0, 26, 26, 92, 'acier', dz=18, relief=use); canon(S, 70, 0, 3, 216, 21, 100); S.plaque([(82, -62), (118, -46), (126, 22), (94, 46), (74, 0)], 128, 'blanc', biseau=9, relief=use); S.ton([(90, -30), (112, -22), (116, 10)], -1.8, 1.4)
    for p in ((92, -46), (112, -38), (118, 14), (96, 30)): S.boule(*p, 3, 3, 136, 'acier', dz=2, spec=.9)
    return S.rendu(doux=(2, .2, ('acier', 'poil', 'rouge')))
