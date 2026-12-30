# -*- coding: utf-8 -*-
# C · L'IMMEUBLE QUI MARCHE : la façade est un visage, le bloc « ? » en phare sur le toit, marteau d'un côté, pince de l'autre.
from hd_torb_ultime import *
NOM = 'C · L’IMMEUBLE QUI MARCHE'
TOILE = (590, 534, 262, 330)


def fenetre(S, x, y, w, h, z, colere=0):
    S.plaque([(x - w - 4, y - h - 4), (x + w + 4, y - h - 4), (x + w + 4, y + h + 4), (x - w - 4, y + h + 4)], z, 'blanc', biseau=4, relief=use)
    S.flamme([(x - w, y - h), (x + w, y - h), (x + w, y + h), (x - w, y + h)], z + 5, 'feu', lambda u, v: clamp(.95 - math.hypot(u - x, v - y) / (w * 2.6) - .1 * BAY[int(v) & 1][int(u) & 1], .4, 1))
    S.ligne([(x, y - h), (x, y + h)], 'acier', .1, None, 2.4); S.ligne([(x - w, y), (x + w, y)], 'acier', .1, None, 2)
    S.plaque([(x - w - 8, y + h + 3), (x + w + 8, y + h + 3), (x + w + 8, y + h + 10), (x - w - 8, y + h + 10)], z + 8, 'pierre', biseau=3)


def dessin(sans=()):
    S = neuf(sans, TOILE)
    S.calque = 'Cheminees'; tuyau(S, -62, -190, -236, 17, -30, -6); flamme(S, -67, -240, .8, -26, -8); tuyau(S, 84, -184, -218, 14, -30, 6); flamme(S, 88, -222, .62, -26, 8)
    S.calque = 'Marteau'; S.tube([(92, -84, 17), (150, -100, 15), (178, -60, 14)], -30, 'acier', dz=14, anneaux=11, relief=use); marteau(S, 190, -92, 16, 1.7, -22); S.boule(180, -54, 19, 19, 0, 'rouge', dz=14, relief=use)
    S.calque = 'Jambe lointaine'; S.tube([(50, 96, 22), (64, 140, 18)], -30, 'acier', dz=18, anneaux=6, relief=use, dt=lambda u, v: -.6); bloc(S, 72, 172, 92, 56, -26, tole, 0, .34, g=4, dt=-.9)
    S.calque = 'Corps'; bloc(S, 0, 62, 176, 72, 0, pierre, 0, .24, g=2); bloc(S, 0, -30, 168, 128, 6, brique, 0, .24, 24, g=1); bloc(S, 0, -108, 188, 30, 14, planche, 0, .8, g=2); bloc(S, 0, -148, 140, 64, 4, brique, 0, .24, 24, g=3); bloc(S, 0, -184, 158, 20, 10, acier, 0, .8, g=5)
    for x in (-44, 0, 44): fenetre(S, x, -146, 11, 14, 22)
    fenetre(S, -40, -54, 23, 21, 24); fenetre(S, 46, -54, 23, 21, 24)
    for sg in (-1, 1): S.plaque([(3 + sg * 12, -74), (3 + sg * 76, -100), (3 + sg * 78, -84), (3 + sg * 14, -58)], 44, 'herbe', biseau=5, relief=lambda u, v: (0, 0, -1.6 if int(u) % 12 < 2 else 0))
    # la porte-gueule : la forge ouverte, ses dents de créneaux
    S.plaque([(-46, 2), (52, 2), (52, 74), (-46, 74)], 30, 'acier', biseau=6, relief=use); S.flamme([(-37, 11), (43, 11), (43, 66), (-37, 66)], 38, 'feu', lambda u, v: clamp(.12 + .95 * ((v - 8) / 58) ** 1.2 + .16 * math.sin(u * .3 + v * .1), .02, 1))
    for i in range(5): S.plaque([(-37 + i * 16.4, 10), (-24 + i * 16.4, 10), (-26 + i * 16.4, 26), (-35 + i * 16.4, 26)], 42, 'blanc', biseau=3)
    for i in range(4): S.plaque([(-28 + i * 16.4, 66), (-17 + i * 16.4, 66), (-19 + i * 16.4, 50), (-26 + i * 16.4, 50)], 42, 'blanc', biseau=3)
    S.calque = 'Tourelles'
    for x, y, z in ((-112, -112, 26), (118, -114, 22)): S.boule(x, y, 24, 12, z, 'acier', dz=10, relief=use); bloc(S, x - 4, y - 22, 46, 32, z + 4, tole, 0, .36, g=3); canon(S, x + 6, y - 24, -4, 84, 9, z + 16)
    S.calque = 'Barbe'
    for sg in (-1, 1):
        for q in range(4): S.tube([(3 + sg * (52 + q * 4), -14 + q * 14, 13 - q), (3 + sg * (72 + q * 2), 30 + q * 14, 12 - q), (3 + sg * (60 - q * 5), 74 + q * 14, 8), (3 + sg * (48 - q * 10), 96 + q * 12, .8)], 54 + q * 2, 'poil', dz=11, relief=lambda u, v: (.25 * math.sin(u * 1.4 + v * .2), 0, 0), dt=lambda u, v, q=q: .4 * (q % 2) - .3)
        for q, r in enumerate((11, 10, 8)): S.tube([(3 + sg * 2, -8 + q * 2, r), (3 + sg * 34, -4 + q * 4, r), (3 + sg * (70 + q * 6), -16 + q * 6, 2)], 66 - q * 2, 'poil', dz=9, relief=lambda u, v: (0, .25 * math.sin(v * 1.3 + u * .2), 0), dt=lambda u, v: .3)
    barbe(S, 3, 76, 62, 74, 58, 10, 5); tresse(S, [(-34, 98, 13), (-40, 124, 12), (-36, 148, 10)], 84); tresse(S, [(42, 98, 13), (48, 124, 12), (42, 148, 10)], 84)
    S.calque = 'Tete'; bloc(S, 4, -224, 72, 66, 34, quest, 0, .34); casquette(S, 8, -262, 1.04, 46)
    S.calque = 'Jambe proche'; S.tube([(-60, 98, 26), (-76, 142, 21)], 46, 'acier', dz=20, anneaux=6, relief=use); bloc(S, -80, 170, 108, 60, 50, tole, 0, .34, g=6)
    S.calque = 'Pince'; S.boule(-102, -62, 27, 27, 58, 'rouge', dz=18, relief=use); S.tube([(-108, -50, 19), (-158, 8, 17), (-160, 58, 18)], 60, 'acier', dz=16, anneaux=11, relief=use); S.boule(-158, 4, 20, 20, 72, 'or', dz=13, relief=use); griffe(S, -158, 72, 76, 1.42, 70)
    return S.rendu(doux=(2, .2, ('acier', 'poil')))
