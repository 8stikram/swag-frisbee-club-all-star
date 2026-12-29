# -*- coding: utf-8 -*-
# A · LE GORILLE ROYAL : il marche sur les poings. Tout est dans les épaules et
# les bras ; la couronne avalée brille dans son ventre ; le manteau a craqué.
from hd_mega_lapin import *
# milieu des appuis (x = 118) au milieu de la toile, le sol en bas : le moteur pose le perso par là
TOILE = (304, 264, 34, 64)
NOM = 'A · Le gorille royal'


def dessin(sans=()):
    S = Sculpt(*TOILE, RAMPES); S.sans = set(sans); S.brillant = {'or': .5, 'dent': .3}; P = poils(10, 1)
    S.calque = 'Cape'
    cape(S, [(70, 58), (96, 66), (92, 120), (84, 176), (74, 164), (64, 188), (54, 170), (40, 192), (34, 172), (16, 186), (22, 150),
             (34, 104), (48, 74)], -60, (5.5, .18), None)   # sans ourlet : le bouchage des dessous l'étalait en taches
    S.calque = 'Bras lointain'
    S.tube([(158, 104, 19), (182, 130, 16), (190, 160, 18), (190, 184, 15)], -45, 'poil', dz=11, relief=P)
    S.boule(188, 158, 19, 24, -42, 'poil', ang=-6, dz=11, relief=P)
    touffes(S, 188, 160, 18, 24, -40, 60, 5, 10, -46, penche=50, graine=4)
    poing(S, 192, 194, .95, -34)
    S.calque = 'Jambe lointaine'
    S.boule(142, 174, 17, 15, -34, 'poil', dz=9, relief=P); pied(S, 152, 197, 36, -30, .9)
    S.calque = 'Corps'
    S.boule(82, 100, 50, 46, -26, 'poil', ang=-24, dz=28, relief=P)
    touffes(S, 82, 100, 50, 46, 165, 285, 11, 15, -20, penche=-38, larg=6, graine=8, ang=-24)
    S.boule(100, 142, 40, 40, -20, 'poil', ang=10, dz=26, relief=P)
    S.boule(118, 146, 30, 33, -10, 'creme', ang=8, dz=20, relief=poils(9, 7, .3, 1))
    S.boule(140, 112, 25, 20, -4, 'poil', ang=20, dz=14, relief=P)
    S.boule(112, 112, 27, 20, 0, 'poil', ang=8, dz=15, relief=P)
    lueur(S, 122, 144, 26, 14)
    couronne(S, 122, 150, 30, 17, 18, -8, 5, True)
    for p in (((106, 128), (112, 135), (110, 142)), ((140, 130), (134, 138), (140, 146)), ((104, 160), (112, 164), (118, 172)), ((138, 162), (130, 166))):
        S.ligne(p, 'feu', .8)
    S.calque = 'Jambe proche'
    S.boule(90, 176, 21, 18, 8, 'poil', ang=-16, dz=13, relief=P)
    touffes(S, 90, 176, 21, 18, 30, 110, 4, 8, 6, penche=20, graine=3)
    pied(S, 104, 197, 50, 18, 1.1)
    S.calque = 'Oreille lointaine'
    oreille(S, [(152, 46, 7), (164, 24, 9), (172, 4, 9), (188, -14, 6), (198, -18, 2)], -8)
    S.calque = 'Tete'
    S.boule(142, 72, 35, 30, 14, 'poil', ang=-4, dz=22, relief=poils(9, 12, .35))
    touffes(S, 142, 72, 35, 30, 95, 190, 8, 12, 14, penche=-25, graine=12)
    S.boule(158, 86, 26, 22, 26, 'creme', ang=6, dz=16)
    # BWAAAH : la gueule en haricot, les deux dents devant
    S.plaque(courbe([(140, 84), (156, 78), (178, 80), (184, 92), (180, 105), (158, 108), (142, 103), (138, 94), (140, 84)], 4), 50, 'bouche', biseau=5)
    dent(S, 157, 79, 10, 15, 60, 2); dent(S, 168, 79, 10, 15, 61, -2)
    S.boule(170, 72, 5, 3.6, 50, 'rose', dz=3, spec=.6)
    S.calque = 'Machoire'
    S.plaque(courbe([(140, 98), (160, 101), (182, 97), (179, 108), (160, 116), (145, 110), (140, 98)], 4), 51, 'bouche', biseau=3)
    S.tube([(137, 98, 5.5), (145, 111, 7), (160, 117, 7), (176, 110, 6), (183, 98, 4)], 51, 'creme', dz=6)
    touffes(S, 160, 112, 20, 9, 40, 140, 6, 7, 50, 'creme', 0, 4, 33)
    S.boule(160, 107, 14, 7, 57, 'langue', ang=-10, dz=5, spec=.4)
    for x, y in ((147, 109), (174, 107)): S.pointe((x - 3, y + 2), (x + 3, y + 2), (x, y - 10), 62, 'dent', spec=.5)
    bave(S, 146, 112, 13, 66); bave(S, 172, 110, 8, 66)
    S.calque = 'Tete'
    oeil(S, 136, 60, 12.5, 38, .25, .1); oeil(S, 165, 57, 9.5, 36, .3, -.25, .5, 20)
    S.plaque([(120, 47), (134, 44), (150, 53), (149, 58), (134, 50), (121, 53)], 62, 'poil', biseau=2)
    S.plaque([(155, 53), (168, 44), (178, 45), (178, 50), (168, 50), (157, 58)], 62, 'poil', biseau=2)
    S.calque = 'Oreille proche'
    S.calque = 'Oreille proche'
    oreille(S, [(124, 50, 8), (112, 28, 11), (98, 8, 11.5), (78, -8, 8), (64, -8, 3)], 30)
    S.calque = 'Corps'
    hermine(S, [(56, 62), (70, 76), (88, 94), (108, 109), (132, 119), (156, 121)], 47, 7.5)
    S.calque = 'Bras proche'
    S.boule(72, 98, 31, 33, 34, 'poil', ang=-14, dz=20, relief=P)
    touffes(S, 72, 98, 31, 33, 130, 250, 9, 14, 40, penche=-35, larg=6, graine=21, ang=-14)
    S.tube([(68, 112, 22), (52, 142, 17), (46, 166, 21), (46, 186, 18)], 38, 'poil', dz=15, relief=P)
    S.boule(46, 160, 25, 28, 44, 'poil', ang=8, dz=15, relief=P)
    touffes(S, 46, 160, 25, 28, 110, 220, 7, 12, 44, penche=-45, graine=22)
    S.tube([(24, 176, 4), (34, 182, 4.6), (48, 184, 4.8), (62, 181, 4.6), (71, 175, 4)], 74, 'or', spec=.8)
    S.boule(46, 184, 5, 5, 82, 'gemme', dz=3, spec=1, amb=.3)
    poing(S, 50, 192, 1.2, 62)
    return S.rendu(doux=(3, .55, ('poil', 'creme')))
