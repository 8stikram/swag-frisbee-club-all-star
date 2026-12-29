# -*- coding: utf-8 -*-
# C · LE LIÈVRE-GAROU : grand, maigre, voûté, des pattes de lièvre prêtes à
# bondir ; la couronne avalée ressort par le crâne et le dos en épines d'or.
from hd_mega_lapin import *
NOM = 'C · Le lièvre-garou'


def dessin(sans=()):
    S = neuf(sans); P = poils(9, 6)
    S.calque = 'Bras lointain'
    S.tube([(140, 84, 12), (168, 98, 9), (184, 90, 8), (198, 74, 6.5)], -40, 'poil', dz=8, relief=P)
    touffes(S, 176, 97, 14, 8, 40, 140, 4, 11, -44, penche=20, graine=2)
    S.boule(202, 68, 10, 9, -34, 'creme', dz=6)
    griffes(S, 202, 66, ((-5, -7, -108), (2, -8, -80), (8, -4, -48), (9, 3, -10)), 22, -28, 4.6)
    S.calque = 'Jambe lointaine'
    S.boule(118, 150, 17, 25, -36, 'poil', ang=-30, dz=9, relief=P)
    S.tube([(128, 164, 9), (112, 180, 7), (124, 194, 6)], -36, 'poil', relief=P); pied(S, 138, 200, 44, -32, .9)
    S.calque = 'Queue'
    S.boule(34, 142, 12, 11, -40, 'creme', dz=8); touffes(S, 34, 142, 12, 11, 100, 300, 9, 8, -42, 'creme', 10, 4, 5)
    S.calque = 'Corps'
    # les épines d'or sur l'échine, derrière le dos
    for k, (x, y, h, a) in enumerate(((48, 116, 20, -160), (46, 98, 25, -152), (50, 80, 29, -142), (60, 64, 31, -130), (76, 52, 28, -118))):
        t = math.radians(a); qx, qy = -math.sin(t) * 6, math.cos(t) * 6
        S.pointe((x - qx, y - qy), (x + qx, y + qy), (x + math.cos(t) * h, y + math.sin(t) * h), -14, 'or', spec=1, dz=4)
    S.boule(64, 136, 27, 27, -24, 'poil', ang=-20, dz=16, relief=P)
    S.boule(88, 116, 25, 34, -22, 'poil', ang=48, dz=16, relief=P)
    S.boule(86, 86, 38, 31, -18, 'poil', ang=-32, dz=22, relief=P)
    touffes(S, 86, 86, 38, 31, 170, 290, 10, 16, -14, penche=-35, larg=6, graine=7, ang=-32)
    S.boule(108, 102, 22, 27, -6, 'creme', ang=20, dz=13, relief=poils(8, 4, .4, 1.2))
    for y in (112, 120, 128): S.ton(courbe([(92 + (y - 112) * -.3, y - 4), (102, y), (116 - (y - 112) * .5, y - 5)]), -2, ep=.8)
    lueur(S, 112, 96, 12, 14)
    S.calque = 'Jambe proche'
    S.boule(72, 148, 23, 33, 8, 'poil', ang=-38, dz=14, relief=P)
    touffes(S, 72, 148, 23, 33, 120, 220, 6, 10, 6, penche=-30, graine=9, ang=-38)
    S.tube([(90, 168, 13), (74, 182, 9), (60, 188, 8), (70, 196, 7)], 10, 'poil', dz=9, relief=P)
    pied(S, 88, 200, 58, 20, 1.1)
    S.calque = 'Oreille lointaine'
    oreille(S, [(136, 42, 7), (130, 18, 9), (118, -4, 9), (102, -20, 6), (94, -24, 2)], -4)
    S.calque = 'Tete'
    touffes(S, 118, 72, 30, 28, 60, 230, 14, 18, 8, penche=-20, larg=6, graine=14)
    S.boule(118, 70, 28, 25, 6, 'poil', dz=16, relief=P)
    S.boule(136, 58, 29, 23, 16, 'poil', ang=10, dz=18, relief=poils(8, 9, .3))
    # la couronne qui perce le crâne
    couronne(S, 136, 36, 36, 17, 26, -4, 5)
    touffes(S, 136, 42, 20, 8, 20, 160, 7, 7, 40, penche=0, larg=3.4, graine=17)
    # le museau long, la gueule fendue jusqu'à l'oreille
    S.plaque(courbe([(126, 72), (150, 68), (178, 72), (180, 82), (168, 98), (146, 102), (130, 92), (126, 72)], 4), 36, 'bouche', biseau=4)
    S.tube([(140, 92, 6), (156, 90, 6.5), (172, 98, 5.5), (182, 112, 4)], 42, 'langue', dz=5, spec=.5)
    S.tube([(124, 84, 8), (136, 102, 8), (156, 106, 7), (172, 98, 5)], 38, 'creme', dz=7)
    for x, y, h in ((134, 97, 9), (144, 101, 10), (164, 100, 10)): S.pointe((x - 2.6, y), (x + 2.6, y), (x + 1, y - h), 50, 'dent', spec=.6)
    S.boule(158, 64, 25, 11, 34, 'creme', ang=8, dz=11)
    S.boule(180, 62, 6, 4.6, 48, 'rose', dz=4, spec=.7)
    dent(S, 163, 73, 8.5, 18, 54, 6); dent(S, 172, 73, 8.5, 18, 55, 2)
    for x in (138, 147, 155): S.pointe((x - 2.6, 73), (x + 2.6, 73), (x, 82), 52, 'dent', spec=.6)
    bave(S, 150, 104, 16, 58); bave(S, 168, 90, 14, 60)
    oeil(S, 136, 54, 11, 40, .35, .1, .4); oeil(S, 160, 50, 8, 38, .3, -.2, .46, 20)
    S.plaque([(121, 44), (134, 42), (150, 52), (149, 57), (133, 48), (122, 50)], 62, 'poil', biseau=2)
    S.plaque([(152, 49), (162, 40), (171, 42), (170, 47), (161, 46), (153, 54)], 62, 'poil', biseau=2)
    S.calque = 'Oreille proche'
    oreille(S, [(116, 48, 8), (96, 30, 11), (74, 18, 11), (50, 16, 8), (36, 22, 2.5)], 20)
    S.calque = 'Corps'
    cape(S, [(66, 74), (80, 84), (72, 104), (62, 128), (54, 118), (44, 136), (38, 120), (24, 130), (34, 104), (48, 84)], 30, (4.5, .3), (2, 9))
    hermine(S, [(56, 68), (70, 82), (88, 94), (108, 103), (124, 106)], 34, 7)
    S.calque = 'Bras proche'
    S.boule(90, 100, 19, 20, 44, 'poil', ang=-20, dz=13, relief=P)
    touffes(S, 90, 100, 19, 20, 140, 240, 5, 11, 46, penche=-35, graine=31)
    S.tube([(92, 108, 13), (100, 134, 9.5), (122, 146, 11), (144, 146, 8)], 46, 'poil', dz=10, relief=P)
    touffes(S, 118, 148, 20, 9, 60, 160, 6, 12, 44, penche=25, graine=32)
    S.tube([(136, 138, 3.4), (139, 147, 3.8), (137, 156, 3.4)], 60, 'or', spec=.9)
    S.boule(152, 146, 11, 10, 60, 'creme', dz=7)
    griffes(S, 154, 146, ((4, -8, -42), (9, -3, -14), (9, 4, 14), (4, 9, 44)), 25, 70, 5)
    return S.rendu(doux=(3, .5, ('poil', 'creme')))
