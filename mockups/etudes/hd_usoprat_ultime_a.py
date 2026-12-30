# -*- coding: utf-8 -*-
# A · LE PNEU-OMB : il EST le pneu. La roue entière est son corps, le moyeu est une bombe avec son visage.
from hd_usoprat_ultime import *
NOM = 'A · LE PNEU-OMB'
TOILE = (520, 450, 254, 250)


def dessin(sans=()):
    S = neuf(sans, TOILE)
    S.calque = 'Cle'; cle(S, -112, 20, 1.5, -40, 184)
    S.calque = 'Bras lointain'; S.tube([(104, 6, 13), (146, 24, 11)], -20, 'peau', dz=11, relief=muscle((104, 6), (146, 24))); S.tube([(146, 24, 12), (176, -14, 11)], -18, 'peau', dz=11, relief=muscle((146, 24), (176, -14))); gant(S, 184, -30, 1.45, -14, -62); bobomb(S, 190, -72, 1.35, -10)
    S.calque = 'Jambe lointaine'; S.tube([(46, 104, 17), (62, 144, 15)], -24, 'violet', dz=14, relief=cuir); ressort(S, 64, 146, 200, 15, -18)
    S.calque = 'Crin'; flammes(S, [cerc(6, 6, 106, a) for a in [math.pi * (1.14 + .062 * i) for i in range(12)]], -8, 96, (math.pi * 1.2, math.pi * 1.74), 5)
    S.calque = 'Pneu'; pneu(S, 6, 6, 122, 74, 0)
    S.calque = 'Visage'; S.boule(8, 6, 71, 71, 26, 'noir', dz=46, spec=1, relief=lambda u, v: (0, 0, -.6 if h2(u, v) < .02 else 0))
    visiere(S, 18, -18, 52, 19, 66); yeux(S, 24, -18, 1.18, 92, 14, 12)
    sourire(S, 20, 38, 44, 27, 72); nez(S, 36, 8, 34, 14, -6, 90)
    S.calque = 'Jambe proche'; S.tube([(-34, 104, 20), (-46, 150, 17)], 40, 'violet', dz=16, relief=cuir); S.tube([(-62, 158, 5), (-46, 163, 6), (-30, 159, 5)], 56, 'violet', dt=lambda u, v: 1); botte(S, -46, 200, 1.5, 44, 'bois')
    S.calque = 'Bras proche'; S.boule(-84, 10, 22, 21, 60, 'acier', dz=16, relief=use); S.tube([(-88, 18, 14), (-104, 62, 12)], 58, 'acier', dz=12, anneaux=9, relief=use); S.boule(-104, 64, 14, 14, 70, 'or', dz=9); S.tube([(-104, 66, 12), (-62, 92, 12)], 66, 'acier', dz=12, relief=use); gant(S, -46, 98, 1.5, 72, 24)
    S.calque = 'Meche'; S.tube([(20, -108, 9), (24, -122, 8)], 46, 'acier'); S.tube([(24, -122, 3.4), (34, -140, 3), (22, -156, 2.8), (34, -172, 2.4)], 44, 'bois', anneaux=5); S.flamme([(20, -172), (26, -190), (34, -208), (42, -190), (50, -174), (36, -162)], 50, 'feu', lambda u, v: clamp(1.1 - math.hypot(u - 35, v + 176) / 34, .3, 1))
    return S.rendu(doux=(2, .25, ('noir', 'gomme', 'peau', 'acier')))
