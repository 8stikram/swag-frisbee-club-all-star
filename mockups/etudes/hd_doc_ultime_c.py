# -*- coding: utf-8 -*-
# C · LE GRAND CHIRURGIEN : il flotte ; un flacon géant plein de pilules, six bras d'opération, la lampe au front.
from hd_doc_ultime import *
NOM = 'C · LE GRAND CHIRURGIEN'
TOILE = (560, 440, 244, 224)


def bras(S, nom, e, c, m, z, k=1):
    S.calque = nom; S.tube([(*e, 8 * k), (*c, 6.6 * k)], z, 'blanc', dz=7 * k, relief=use); S.tube([(*c, 6.6 * k), (*m, 5.4 * k)], z + 2, 'acier', dz=6 * k, anneaux=7, relief=use); rotule(S, *c, 9 * k, z + 8 * k, 'or')
    return math.degrees(math.atan2(m[1] - c[1], m[0] - c[0]))


def seringue(S, m, ang, k, z):
    a = math.radians(ang); R = lambda d, h=0: (m[0] + (math.cos(a) * d - math.sin(a) * h) * k, m[1] + (math.sin(a) * d + math.cos(a) * h) * k)
    S.tube([(*R(-12), 3 * k), (*R(6), 3 * k)], z, 'acier'); S.tube([(*R(-13, -9), 2.6 * k), (*R(-13, 9), 2.6 * k)], z + 1, 'acier'); S.tube([(*R(4), 10 * k), (*R(46), 10 * k)], z + 2, 'bleu', dz=9 * k, bout=False, spec=.9); S.tube([(*R(18), 8 * k), (*R(44), 8 * k)], z + 5 * k, 'rose', dz=9 * k, bout=False, spec=.6)
    for d in (4, 47): S.tube([(*R(d, -11), 3 * k), (*R(d, 11), 3 * k)], z + 12 * k, 'or')
    S.tube([(*R(48), 4 * k), (*R(56), 2.4 * k)], z + 3, 'acier'); b = R(55); S.pointe((b[0] - 1.6 * k, b[1] - 1.6 * k), (b[0] + 1.6 * k, b[1] + 1.6 * k), R(92), z + 3, 'blanc'); S.ton([R(8, -4), R(42, -4)], 2, 1.6)


def scie(S, m, k, z):
    n = 16; S.plaque([(m[0] + math.cos(i * math.pi / n) * (30 if i % 2 else 23) * k, m[1] + math.sin(i * math.pi / n) * (30 if i % 2 else 23) * k) for i in range(2 * n)], z, 'blanc', biseau=5 * k, relief=lambda u, v: (0, 0, -.8 if int(math.hypot(u - m[0], v - m[1])) % 5 == 0 else 0)); rotule(S, *m, 9 * k, z + 8, 'rouge')


def dessin(sans=()):
    S = neuf(sans, TOILE)
    S.calque = 'Bois lointain'; bois(S, 66, -88, 1, 1.02, -60)
    a = bras(S, 'Bras haut lointain', (88, -10), (142, -46), (168, -84), -50); canon(S, 172, -90, a + 26, 62, 13, -46, 'blanc', ('bleu', 'blanc'), 2)
    a = bras(S, 'Bras milieu lointain', (96, 18), (152, 26), (180, 2), -44); scie(S, (190, -8), 1.0, -40)
    a = bras(S, 'Bras bas lointain', (90, 52), (130, 90), (164, 82), -40); pince(S, 172, 80, -8, .8, -38, 2)
    S.calque = 'Reacteur'; S.flamme([(8, 134), (14, 176), (24, 164), (30, 192), (42, 214), (54, 190), (60, 166), (70, 178), (76, 134)], 6, 'or', lambda u, v: clamp(1.1 - (v - 142) / 74 - .1 * BAY[int(v) & 1][int(u) & 1], .1, 1)); S.tube([(42, 112, 32), (42, 126, 34), (42, 136, 28)], -8, 'acier', dz=20, anneaux=8, relief=use)
    S.calque = 'Corps'                                                                                                   # le flacon, et les pilules qui se tassent dedans
    S.boule(42, 54, 70, 70, 0, 'bleu', dz=40, spec=.5, dt=lambda u, v: -2.2 + (v - 54) * .008)
    R = random.Random(7); C = (('rouge', 'blanc'), ('or', 'blanc'), ('bleu', 'blanc'), ('rouge', 'or'), ('rose', 'blanc'))
    for r in range(5):
        for q in range(8):
            x, y = -16 + q * 17 + (r % 2) * 8 + R.uniform(-3, 3), 112 - r * 13 + R.uniform(-3, 3)
            if ((x - 42) / 55) ** 2 + ((y - 54) / 55) ** 2 < 1: t = R.uniform(0, 3.14); capsule(S, (x - 7 * math.cos(t), y - 7 * math.sin(t)), (x + 7 * math.cos(t), y + 7 * math.sin(t)), 6.6, 46 + r * .4 + q * .2, *R.choice(C))
    S.ligne([(-12, 76), (-18, 46), (-4, 14)], 'blanc', 1, None, 5); S.ligne([(-2, 92), (-8, 84)], 'blanc', 1, None, 3.6); S.ligne([(96, 30), (98, 60), (88, 86)], 'bleu', .95, None, 2.4)
    for yy, w in ((-6, 48), (106, 50)): S.tube([(42 + w * u, yy + (10 if yy > 0 else 7) * (1 - u * u), 8) for u in (-1, -.6, -.2, .2, .6, 1)], 52, 'acier', dz=7, relief=use); rivets(S, [(42 + w * u, yy + (10 if yy > 0 else 7) * (1 - u * u)) for u in (-.8, -.4, 0, .4, .8)], 62, 'or', 2.2)
    S.plaque([(56, 10), (92, 14), (94, 42), (58, 40)], 56, 'blanc', biseau=3, relief=use)                                 # l'étiquette : la croix et la tête de mort
    S.plaque([(72, 15), (79, 16), (79, 23), (87, 24), (87, 31), (79, 30), (79, 38), (72, 37), (72, 30), (64, 29), (64, 22), (72, 23)], 60, 'rouge', biseau=2)
    S.calque = 'Cou'; S.tube([(44, -12, 34), (50, -34, 25)], 30, 'acier', dz=20, anneaux=8, relief=use)
    S.calque = 'Tete'; tete(S, 54, -62, 1.26, 50, 8, 'bleu'); S.tube([(38, -92, 6), (62, -100, 6), (88, -96, 6)], 84, 'acier'); S.boule(94, -92, 15, 12, 86, 'acier', dz=8); S.disque_lum(99, -89, 10, 8.6, 98, 'or', lambda u, v: clamp(1.1 - math.hypot(u - 98, v + 90) / 18, .5, 1))
    S.calque = 'Verriere'; pilote(S, 28, -110, .98, 72)
    S.calque = 'Bois proche'; bois(S, 10, -84, -1, 1.1, 66)
    S.calque = 'Epaules'; S.boule(-14, -4, 27, 21, 66, 'blanc', dz=16, relief=use); S.tube([(-38, 4, 3.6), (-14, 13, 4), (10, 4, 3.6)], 84, 'or'); S.boule(98, -4, 20, 17, 40, 'blanc', dz=13, relief=use)
    a = bras(S, 'Bras bas proche', (-22, 58), (-78, 88), (-72, 130), 70, 1.1); pince(S, -70, 138, 62, .92, 74, 2)
    a = bras(S, 'Bras haut proche', (-22, -8), (-84, -26), (-112, -72), 74, 1.14); scie(S, (-118, -84), 1.24, 80)
    a = bras(S, 'Bras milieu proche', (-22, 28), (-24, 104), (52, 122), 82, 1.14); seringue(S, (66, 122), 3, 1.14, 88)
    return S.rendu(doux=(2, .25, ('blanc', 'acier', 'rose')))
