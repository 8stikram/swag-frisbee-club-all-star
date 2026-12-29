# -*- coding: utf-8 -*-
# A · LA GRANDE GUEULE : plus qu'une tête géante qui dévore, montée sur deux petites jambes.
from hd_pac_ultime import *
NOM = 'A · La Grande Gueule'


def dessin(sans=()):
    S = neuf(sans)
    S.calque = 'Queue'; caoutchouc(S, [(-14, 118, 6), (-60, 132, 5), (-104, 104, 4.4), (-112, 60, 4), (-86, 44, 3.6), (-78, 64, 3), (-90, 72, 2.4)], -80)
    S.calque = 'Bras lointain'; caoutchouc(S, [(140, 84, 9), (188, 128, 9), (228, 126, 8), (246, 108, 8)], -70); gant(S, 262, 88, 1.35, -60, -48, .5)
    S.calque = 'Jambe lointaine'; caoutchouc(S, [(104, 128, 11), (124, 152, 10), (122, 178, 9)], -60); soulier(S, 130, 175, 1.1, -50)
    S.calque = 'Jambe proche'; caoutchouc(S, [(38, 134, 12), (22, 158, 11), (32, 178, 10)], -20); soulier(S, 40, 175, 1.25, -8)
    S.calque = 'Tete'; F = tete(S, 70, 30, 124, 0, -8, 46, 9)
    # ce qu'il a déjà avalé : des yeux de fantômes au fond, des petites pastilles qui filent vers la gorge
    for u, v, q in ((38, -10, 1), (50, 30, .8)):
        X, Y = F(u, v)
        for d in (-7, 7): S.disque_lum(X + d * q, Y, 5.4 * q, 7 * q, 8, 'creme', .9); S.disque_lum(X + d * q + 2, Y + 1.5, 2.6 * q, 3.4 * q, 9, 'encre', .05)
    for u, v, q in ((84, 16, 6), (114, 18, 7), (146, 20, 7.5), (180, 22, 8)): lueur(S, *F(u, v), q, 40, .9)
    # la borne d'arcade avalée de travers : l'écran sort dans la joue
    P = [F(*p) for p in ((-78, 4), (-38, -4), (-32, 38), (-72, 46))]; S.plaque(P, 78, 'gris', biseau=5, spec=.4)
    P = [F(*p) for p in ((-73, 9), (-42, 3), (-37, 33), (-68, 40))]; S.flamme(P, 84, 'encre', .1); alien(S, *F(-55, 21), 4, 'or', .85, 90, -17)
    for a, b in (((-80, 0), (-88, -14)), ((-36, -6), (-28, -20)), ((-30, 40), (-20, 52)), ((-74, 48), (-82, 60))): S.ligne([F(*a), F(*b)], 'encre', .1, None, 1.4)
    S.calque = 'Bras proche'; caoutchouc(S, [(-22, 74, 11), (-66, 96, 10), (-84, 58, 9.5), (-78, 26, 9)], 80); gant(S, -76, 0, 1.6, 90, -82, .45, -1)
    return S.rendu()
