# -*- coding: utf-8 -*-
# B · LE GOLEM DE BLOCS : un colosse de cubes, la lave dans les fentes, la tourelle sur l'épaule.
from hd_torb_ultime import *
NOM = 'B · LE GOLEM DE BLOCS'
TOILE = (600, 510, 286, 306)


def dessin(sans=()):
    S = neuf(sans, TOILE)
    S.calque = 'Bras lointain'; bloc(S, 118, -80, 66, 62, -40, brique, 14, .34, g=3, dt=-.8); bloc(S, 144, -14, 54, 74, -34, lave, -10, .34, g=6, dt=-.6)
    S.calque = 'Marteau'; marteau(S, 190, -92, 18, 1.62, -26, 96); S.calque = 'Poing lointain'; bloc(S, 156, 40, 74, 62, -14, pierre, 10, .34, g=8, dt=-.4)
    for q in range(3): bloc(S, 134 + q * 22, 58 + q * 4, 20, 34, -4, pierre, 10, .3, 8, g=q, dt=-.2)
    S.calque = 'Jambe lointaine'; bloc(S, 52, 112, 62, 58, -30, brique, 0, .34, g=2, dt=-.9); bloc(S, 60, 170, 80, 60, -24, pierre, 0, .34, g=5, dt=-.7)
    S.calque = 'Corps'; bloc(S, 2, 62, 112, 56, 0, acier, 0, .3, g=2); bloc(S, -44, 8, 88, 76, 6, lave, 2, .3, g=1); bloc(S, 46, 6, 92, 80, 8, lave, -2, .3, g=4); bloc(S, 0, -68, 196, 92, 12, lave, 0, .3, g=9)
    S.plaque([(-52, 44), (56, 44), (56, 60), (-52, 60)], 24, 'terre', biseau=5, relief=use); S.plaque([(-14, 38), (18, 38), (18, 66), (-14, 66)], 30, 'or', biseau=5, spec=.7); S.plaque([(-5, 47), (9, 47), (9, 57), (-5, 57)], 34, 'terre', biseau=2)
    S.calque = 'Jambe proche'; bloc(S, -46, 112, 68, 62, 30, herbe, 0, .34, g=2); bloc(S, -52, 168, 92, 64, 36, pierre, 0, .34, g=1)
    S.calque = 'Tourelle'; S.boule(-104, -148, 26, 14, 4, 'acier', dz=12, relief=use); bloc(S, -124, -176, 74, 48, 8, tole, -16, .4, g=3); canon(S, -138, -182, 176, 118, 13, 22); roquettes(S, -152, -216, 46, 4, -16)
    S.calque = 'Bras proche'; bloc(S, -118, -86, 88, 84, 60, herbe, -8, .34, g=5); bloc(S, -146, -8, 66, 76, 66, brique, 8, .34, g=1); bloc(S, -152, 62, 78, 70, 72, lave, 4, .34, g=2); bloc(S, -148, 136, 112, 92, 80, pierre, 0, .34, g=7)
    for q in range(4): bloc(S, -188 + q * 27, 168, 25, 44, 94, pierre, 0, .3, 8, g=q + 3, dt=.2)
    S.calque = 'Tnt'; bloc(S, 116, -136, 60, 56, 14, tnt, 6, .34); S.tube([(122, -172, 2), (130, -184, 1.8), (126, -194, 1.6)], 16, 'terre'); flamme(S, 126, -194, .5, 18)
    S.calque = 'Barbe'; barbe(S, 10, -86, 62, 116, 66, 11); tresse(S, [(-38, -58, 15), (-48, -14, 13), (-42, 24, 11)], 92); tresse(S, [(58, -58, 15), (66, -14, 13), (58, 24, 11)], 92); tresse(S, [(10, -34, 16), (12, 10, 14), (8, 44, 11)], 96)
    S.calque = 'Tete'; bloc(S, 4, -142, 116, 112, 78, quest, 0, .3); visage(S, 4, -136, 1.36, 92, bas=13); casquette(S, 2, -212, 1.34, 94, -7)
    return S.rendu(doux=(2, .2, ('acier', 'poil', 'rouge')))
