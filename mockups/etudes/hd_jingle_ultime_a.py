# -*- coding: utf-8 -*-
# A · LE CHEVALIER DÉCHAÎNÉ : le Jingle qu'on connaît, immense. Moitié Noël de
# légende (rouge et or), moitié chaîne du Croupier (or noir). Un fléau-cloche.
from hd_jingle_ultime import *
NOM = 'A · Le chevalier déchaîné'


def dessin(sans=()):
    S = neuf(sans)
    S.calque = 'Cape'
    drap(S, courbe([(62, 34), (140, 30), (168, 80), (182, 140), (194, 190), (176, 182), (166, 197), (150, 184), (134, 198), (112, 186), (92, 198), (70, 184), (46, 198), (34, 180), (8, 190), (24, 130), (42, 74), (62, 34)], 3), -70, 'rouge', 8, 21, .75)
    S.calque = 'Bras lointain'
    bras(S, (146, 56), (178, 66), (188, 22), -30, 1.0, 'noir', 'chaine')
    poing(S, 190, 12, 1.1, -14, 184, 'noir', 'chaine', True)
    flammes(S, [(172, -14), (190, -20), (212, -14)], -40, 7, 58, 11, 'lum', .1)
    cloche(S, 192, -66, 20, 36, -30, 'noir'); felure(S, [(186, -58), (190, -50), (185, -42)])
    S.calque = 'Jambe lointaine'
    jambe(S, (122, 118), (134, 150), (140, 199), -24, 1.0, 'noir', 'chaine')
    S.calque = 'Jambe proche'
    jambe(S, (82, 118), (70, 152), (60, 199), -6, 1.1, 'acier', 'or', -1)
    S.calque = 'Corps'
    S.boule(100, 104, 30, 22, -8, 'noir', dz=18, relief=lambda u, v: (0, 0, -1.2 if (int(u) + int(v) * 2) % 5 == 0 else 0))
    for i, y in enumerate((104, 95, 86)): S.boule(100, y, 29 + i * 2, 11, -2 + i * 2, 'acier', dz=17)
    S.boule(84, 64, 26, 28, 4, 'acier', ang=12, dz=20); S.boule(120, 64, 24, 27, 3, 'noir', ang=-12, dz=19)
    S.tube([(102, 38, 2.6), (103, 66, 2.8), (101, 96, 2.4)], 24, 'or', spec=.7)
    for y in (62, 76): S.ton([(62, y - 4), (82, y + 5), (98, y + 6)], -1.6)
    S.boule(102, 66, 10, 10, 26, 'or', dz=5); flocon(S, 102, 66, 8, 60, 'feu')
    S.tube([(70, 113, 5), (100, 120, 5.5), (131, 112, 5)], 14, 'rouge'); S.boule(100, 119, 9, 8, 20, 'or', dz=6)
    # le pan vert de la ceinture et les deux basques du manteau
    drap(S, [(90, 122), (110, 122), (114, 150), (107, 176), (101, 168), (94, 180), (88, 150)], 16, 'vert', 0, 9)
    drap(S, courbe([(66, 114), (86, 120), (84, 146), (74, 172), (60, 164), (50, 174), (44, 152), (54, 130), (66, 114)], 4), 13, 'rouge', 20, 11)
    fourrure(S, [(47, 172), (58, 170), (74, 173)], 17, 5, 4)
    chaine(S, [(140, 40), (118, 66), (92, 86), (66, 100)], 34, .95)
    S.calque = 'Epaules'
    epauliere(S, 142, 32, 26, 30, 10, 'noir', -24, 'chaine')
    epauliere(S, 60, 30, 30, 34, 26, 'or', 26, 'or')
    fourrure(S, [(62, 42), (80, 32), (104, 30), (128, 32), (142, 42)], 22, 7, 2)
    S.calque = 'Tete'
    echarpe(S, [(74, 32), (88, 40), (106, 42), (124, 37), (132, 29)], 36, 8.5)
    echarpe(S, [(80, 37, 7), (66, 54, 7.5), (64, 76, 7.5), (54, 94, 8)], 40, 8); frange(S, 52, 99, 24, 42)
    cloche(S, 104, -50, 40, 82, 40, 'or', -4)
    yeux(S, 108, -6, 1.05, 82)
    felure(S, [(122, -46), (116, -34), (124, -25), (117, -15)], branches=([(124, -25), (133, -20)], [(116, -34), (108, -30)]))
    felure(S, [(136, 24), (128, 14), (133, 6), (126, 0)])
    houx(S, 84, -30, .8, 84)
    S.calque = 'Bras proche'
    bras(S, (56, 56), (28, 84), (22, 118), 40, 1.12)
    poing(S, 20, 132, 1.15, 56, 4)
    S.calque = 'Fleau'
    chaine(S, [(20, 142), (6, 160), (-14, 156), (-28, 134)], 66, 1.2)
    cloche(S, -30, 126, 33, 72, 50, 'noir', 8); felure(S, [(-40, 146), (-34, 158), (-42, 168), (-36, 180)], branches=([(-34, 158), (-26, 162)],))
    return S.rendu(doux=(2, .4, ('acier', 'noir')))
