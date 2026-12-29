# -*- coding: utf-8 -*-
# B · LA GUEULE : il a tellement gonflé qu'il n'est plus qu'une bouche. La
# couronne est restée coincée : ses pointes d'or sont devenues sa mâchoire.
from hd_mega_lapin import *
from hd_giga_flowser_v3 import langue, FEU_N
NOM = 'B · La gueule'


def dessin(sans=()):
    S = neuf(sans); P = poils(11, 3)
    S.calque = 'Cape'
    cape(S, [(40, 74), (60, 70), (52, 130), (40, 178), (30, 164), (18, 186), (12, 164), (-6, 176), (2, 140), (18, 100)], -70, (5, .2), (3, 9))
    S.calque = 'Oreille lointaine'
    for k, (x, y, h, a) in enumerate(((158, -8, 34, -70), (164, 2, 28, -56), (152, 0, 30, -88))):
        langue(S, (x, y), h, 7, a, 'feu', FEU_N, -60 + k, 11 + k, contour=True)
    oreille(S, [(134, 48, 9), (144, 26, 11), (154, 6, 10), (162, -6, 6)], -30)
    S.calque = 'Bras lointain'
    S.tube([(166, 110, 9), (188, 96, 7.5), (200, 76, 7)], -24, 'poil', dz=6, relief=P)
    S.boule(203, 70, 10, 10, -20, 'creme', dz=7)
    griffes(S, 203, 68, ((-6, -6, -118), (0, -8, -90), (6, -5, -58), (8, 2, -20)), 16, -14, 3.6)
    S.calque = 'Jambe lointaine'
    pied(S, 142, 200, 50, -30, 1.15)
    S.calque = 'Corps'
    S.boule(98, 118, 78, 74, -40, 'poil', dz=52, relief=P)
    touffes(S, 98, 118, 78, 74, 100, 262, 19, 16, -30, penche=-32, larg=7, graine=5)
    touffes(S, 98, 118, 78, 74, -30, 30, 5, 10, -30, penche=30, larg=5, graine=6)
    # les lèvres, la gorge, au fond une lueur
    bo = courbe([(74, 104), (100, 92), (134, 92), (164, 102), (170, 126), (160, 158), (134, 178), (104, 178), (80, 162), (68, 134), (74, 104)], 5)
    S.tube([(x, y, 6) for x, y in bo[::4]] + [(bo[0][0], bo[0][1], 6)], 14, 'creme', dz=8)
    S.plaque(bo, 17, 'bouche', biseau=12)
    S.disque_lum(122, 128, 20, 15, 30, 'bouche', lambda u, v: clamp(1 - math.hypot((u - 122) / 20, (v - 128) / 15)))
    S.boule(122, 128, 4, 10, 34, 'langue', dz=4, spec=.6)
    S.tube([(116, 162, 17), (130, 158, 18), (150, 168, 16), (164, 186, 13), (170, 197, 9)], 36, 'langue', dz=9, spec=.45)
    S.ton(courbe([(118, 158), (134, 158), (152, 172), (164, 190)]), -1.6, ep=1)
    # la couronne : les pointes d'or sont les dents du bas
    for k, (x, y, h, a) in enumerate(((82, 156, 26, -100), (94, 168, 32, -96), (108, 177, 34, -92), (162, 150, 28, -76), (153, 163, 30, -82))):
        t = math.radians(a)
        S.pointe((x - 7.5, y + 2), (x + 7.5, y + 2), (x + math.cos(t) * h, y + math.sin(t) * h), 48 + k, 'or', spec=1, dz=5)
        S.boule(x + math.cos(t) * h, y + math.sin(t) * h, 3.6, 3.6, 58, 'or', dz=3, spec=1)
    S.tube([(72, 142, 5.5), (78, 159, 6.5), (93, 175, 7), (112, 182, 7), (122, 183, 6)], 54, 'or', spec=.8)
    S.tube([(152, 172, 6), (163, 160, 6.5), (170, 144, 5.5)], 46, 'or', spec=.8)
    for x, y, m in ((79, 157, 'gemme'), (92, 173, 'oeil'), (111, 181, 'gemme'), (165, 156, 'gemme')): S.boule(x, y, 4, 4, 62, m, dz=3, spec=1, amb=.3)
    dent(S, 107, 89, 21, 34, 56, 3); dent(S, 131, 89, 21, 34, 57, -3)
    for x, y, h in ((86, 99, 14), (152, 97, 15)): S.pointe((x - 5, y), (x + 5, y), (x, y + h), 54, 'dent', spec=.6)
    bave(S, 92, 108, 24, 60); bave(S, 146, 104, 30, 60)
    S.boule(124, 80, 8, 5, 34, 'rose', dz=5, spec=.7)
    oeil(S, 92, 62, 21, 34, .28, .12, .36); oeil(S, 146, 60, 15, 32, .1, -.3, .42, 30)
    S.plaque([(66, 44), (88, 36), (114, 50), (113, 57), (88, 44), (68, 52)], 74, 'poil', biseau=2.5)
    S.plaque([(132, 52), (152, 38), (166, 40), (166, 46), (152, 46), (135, 59)], 74, 'poil', biseau=2.5)
    S.calque = 'Oreille proche'
    for k, (x, y, h, a) in enumerate(((24, -4, 38, -118), (34, -10, 40, -100), (18, 6, 30, -140))):
        langue(S, (x, y), h, 8, a, 'feu', FEU_N, 10 + k, 21 + k, contour=True)
    oreille(S, [(70, 54, 10), (56, 34, 13), (40, 14, 13), (28, -2, 8)], 20)
    S.calque = 'Bras proche'
    S.tube([(46, 124, 12), (28, 140, 9), (34, 158, 9)], 34, 'poil', dz=8, relief=P)
    ventouse(S, 26, 186, 40, 112, 46, 1.15)
    S.boule(36, 160, 11, 10, 56, 'creme', dz=6)
    for i in range(3): S.boule(41, 154 + i * 6, 5.5, 3.6, 62, 'creme', dz=3)
    S.calque = 'Jambe proche'
    S.boule(70, 180, 24, 17, 40, 'poil', dz=11, relief=P); pied(S, 80, 200, 62, 50, 1.3)
    return S.rendu(doux=(3, .5, ('poil', 'creme')))
