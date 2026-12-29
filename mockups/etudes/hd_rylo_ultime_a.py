# -*- coding: utf-8 -*-
# A. LE FINAL FLASH : super-forme dorée ; deux vrais bras joints pour le Final Flash, deux bras
# de ténèbres qui lui poussent dans le dos, un sabre dans chacun.
from hd_rylo_ultime import *
NOM = "A  L'ÉCLAT FINAL"
TOILE = (520, 420, 210, 190)


def dessin(sans=()):
    S = neuf(sans, TOILE)
    S.calque = 'Aura'; langues(S, [(100 + dx, 192 - abs(dx) * .12, a, l, w) for dx, a, l, w in ((-70, -106, 200, 24), (-34, -97, 285, 30), (36, -84, 280, 30), (74, -74, 205, 24), (-98, -120, 120, 18), (106, -58, 118, 18), (0, -91, 300, 34), (-52, -112, 150, 20), (56, -66, 150, 20), (-116, -138, 62, 11), (126, -40, 60, 11))], -190, 'or', .6)
    S.calque = 'Cape'; lambeau(S, [(82, 34, 22), (50, 84, 26), (10, 130, 26), (-38, 168, 20)], -110, graine=4); lambeau(S, [(108, 40, 16), (112, 100, 24), (134, 150, 20), (156, 178, 13)], -112, graine=7)
    S.calque = 'Bras ombre lointain'; sabre(S, 208, -76, -62, 118, -58, 1.1, 3); bras(S, (128, 22), (176, -14), (202, -56), -70, 1.02, 'violet', 'noir', 'violet'); poing(S, 208, -72, 1.05, -44, -70, 'violet')
    S.calque = 'Bras ombre proche'; sabre(S, -26, -84, -122, 122, -52, 1.15, 8); bras(S, (68, 22), (12, -10), (-20, -62), -64, 1.1, 'violet', 'noir', 'violet'); poing(S, -26, -80, 1.12, -38, -112, 'violet')
    S.calque = 'Jambe lointaine'; jambe(S, (116, 106), (150, 146), (150, 200), -24, .98)
    S.calque = 'Jambe proche'; jambe(S, (84, 106), (56, 148), (38, 200), 2, 1.08, sg=-1)
    S.calque = 'Corps'; F = torse(S, 100, 32, 1.08, 0)
    S.plaque([F(*p) for p in ((-40, -10), (-24, -20), (-10, -14), (-16, 6), (-24, 26), (-22, 54), (-30, 50), (-38, 22))], 19, 'noir', biseau=4, spec=.4); S.ligne([F(-10, -14), F(-16, 6), F(-24, 26), F(-22, 54)], 'or', .8, None, 1.3)
    S.plaque([F(*p) for p in ((40, -10), (26, -20), (20, -8), (30, 8), (27, 30), (34, 26))], 19, 'noir', biseau=3, spec=.4); S.ligne([F(20, -8), F(30, 8), F(27, 30)], 'or', .8, None, 1.3)
    S.ligne([F(8, -4), F(3, 8), F(10, 18), F(5, 30)], 'or', .95, None, 1.1); S.ligne([F(3, 8), F(-6, 12)], 'or', .9, None, 1)
    ceinture(S, F, 22, 1.05)
    S.calque = 'Epaule lointaine'; epauliere(S, 146, 24, .9, 6, 1)
    S.calque = 'Bras lointain'; bras(S, (142, 34), (182, 66), (216, 44), 14, .96, 'peau', 'noir', 'or', False); main(S, 224, 36, 1.05, 30, -34, 'peau', 1)
    S.calque = 'Tete'; tete(S, 106, -16, 1.12, 40, 'or', 'or'); flamme_cheveux(S, 106, -16, 1.12, 44, 'or', 1.16)
    S.calque = 'Soleil'; soleil(S, 248, 48, 19, 70)
    S.calque = 'Bras proche'; bras(S, (60, 38), (110, 86), (196, 74), 58, 1.12, 'peau', 'noir', 'or'); main(S, 218, 68, 1.2, 84, 12, 'peau', -1)
    S.calque = 'Epaule proche'; epauliere(S, 56, 28, 1.05, 74, -1)
    S.calque = 'Eclairs'; eclairs(S, [([(20, 60), (30, 74), (22, 84), (34, 100)], .8), ([(176, 98), (166, 112), (176, 120), (166, 136)], .8), ([(70, -96), (62, -84), (70, -76)], .7)], 200)
    return S.rendu(doux=(3, .5, ('peau', 'violet', 'noir')))
