# -*- coding: utf-8 -*-
# B. LE PRINCE DES TÉNÈBRES : il flotte, ailes d'ombre, longue chevelure d'argent aux racines d'or,
# armure noire vivante aux veines dorées, quatre sabres en éventail.
from hd_rylo_ultime import *
NOM = 'B  LE PRINCE DES TÉNÈBRES'
TOILE = (560, 430, 230, 200)


def dessin(sans=()):
    S = neuf(sans, TOILE)
    S.calque = 'Aile lointaine'; aile_ombre(S, 112, 26, 1, 1.0, -170, [(0, 0), (44, -40), (92, -86), (150, -98)], [(98, 96), (84, 118), (68, 134), (52, 138), (36, 124), (18, 104), (2, 72)])
    S.calque = 'Aile proche'; aile_ombre(S, 88, 26, -1, 1.12, -140, [(0, 0), (46, -44), (96, -92), (158, -104)], [(98, 100), (84, 122), (68, 138), (52, 142), (36, 128), (18, 106), (2, 74)])
    S.calque = 'Cheveux longs'
    for i, (a, b, c, r) in enumerate((((60, 30), (14, 40), (-34, 78), 13), ((64, 46), (26, 78), (-14, 128), 13), ((70, 52), (48, 100), (18, 158), 12), ((58, 14), (6, 6), (-48, 30), 11), ((80, 54), (70, 108), (52, 170), 10))): meche(S, [(94, -18), a, b, c], r, -60 + i * 3, 'argent')
    S.calque = 'Bras haut lointain'; sabre(S, 196, -48, -46, 122, -30, 1.1, 3); bras(S, (134, 22), (170, 4), (190, -32), -40, .98, 'noir', 'noir', 'or'); poing(S, 196, -45, 1, -16, -56)
    S.calque = 'Bras bas lointain'; sabre(S, 214, 74, 18, 124, -24, 1.1, 4); bras(S, (132, 42), (172, 72), (200, 68), -34, .98, 'noir', 'noir', 'or'); poing(S, 212, 72, 1, -10, 8)
    S.calque = 'Jambe lointaine'; jambe(S, (114, 106), (140, 136), (118, 176), -22, .94, botte='noir')
    S.calque = 'Jambe proche'; jambe(S, (88, 106), (82, 148), (50, 186), 0, 1.02, botte='noir', sg=-1)
    S.calque = 'Corps'; F = torse(S, 100, 32, 1.04, 0, 'noir')
    for sg in (-1, 1):
        S.ligne([F(sg * 5, 2), F(sg * 14, 12), F(sg * 30, 8), F(sg * 38, -4)], 'or', .82, None, 1.3); S.ligne([F(sg * 3, 30), F(sg * 14, 34), F(sg * 22, 50), F(sg * 14, 70)], 'or', .7, None, 1.1)
        for i in range(3): S.pointe(F(sg * 24, 22 + i * 14), F(sg * 22, 32 + i * 14), F(sg * (42 - i * 3), 20 + i * 14), 4, 'noir')
    S.boule(*F(0, 8), 9, 10, 24, 'or', dz=7, spec=1, amb=.4)
    for i in range(6): a = i * math.pi / 3 + .5; q = F(0, 8); S.pointe((q[0] + math.cos(a + .4) * 9, q[1] + math.sin(a + .4) * 9), (q[0] + math.cos(a - .4) * 9, q[1] + math.sin(a - .4) * 9), (q[0] + math.cos(a) * 20, q[1] + math.sin(a) * 20), 21, 'acier')
    ceinture(S, F, 22, 1.0); lambeau(S, [(112, 116, 13), (122, 144, 16), (116, 172, 12), (128, 190, 7)], -6, graine=9)
    S.calque = 'Epaule lointaine'; epauliere(S, 144, 22, .92, 4, 1, 'noir', 'or')
    S.calque = 'Tete'; tete(S, 104, -16, 1.1, 40, 'or', 'argent', sabang=-2)
    flamme_cheveux(S, 104, -16, 1.1, 44, 'argent', .92, {7: 'or', 10: 'or', 8: 'or'})
    S.calque = 'Bras bas proche'; sabre(S, -22, 96, 160, 126, 34, 1.15, 6); bras(S, (62, 48), (24, 90), (-8, 92), 24, 1.08, 'noir', 'noir', 'or'); poing(S, -18, 94, 1.1, 48, 172)
    S.calque = 'Bras haut proche'; sabre(S, -16, -50, -138, 124, 50, 1.15, 7); bras(S, (62, 28), (18, 14), (-8, -34), 40, 1.1, 'noir', 'noir', 'or'); poing(S, -14, -48, 1.12, 64, -124)
    S.calque = 'Epaule proche'; epauliere(S, 58, 26, 1.05, 72, -1, 'noir', 'or')
    return S.rendu(doux=(3, .5, ('noir',)))
