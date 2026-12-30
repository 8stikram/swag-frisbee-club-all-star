# -*- coding: utf-8 -*-
# C · LE CAPITAINE SUR ROUE : son torse géant planté dans le pneu, une fronde immense chargée d'un Bob-omb.
from hd_usoprat_ultime import *
NOM = 'C · LE CAPITAINE SUR ROUE'
TOILE = (560, 470, 250, 270)


def dessin(sans=()):
    S = neuf(sans, TOILE)
    S.calque = 'Cle'; cle(S, -88, 122, 1.4, -40, 176)
    S.calque = 'Bras lointain'; S.tube([(66, -72, 17), (128, -66, 15)], -20, 'peau', dz=15, relief=muscle((66, -72), (128, -66))); S.tube([(128, -66, 15), (188, -84, 13)], -18, 'peau', dz=13, relief=muscle((128, -66), (188, -84)))
    S.calque = 'Fronde'; S.tube([(204, -40, 10), (200, -96, 11), (196, -122, 12)], -8, 'bois', dz=9, relief=cuir); S.tube([(196, -122, 11), (178, -152, 9), (176, -190, 9)], -10, 'bois', dz=9, relief=cuir); S.tube([(196, -122, 11), (222, -148, 9), (230, -186, 9)], -6, 'bois', dz=9, relief=cuir); S.tube([(176, -178, 11), (176, -188, 11)], 0, 'acier'); S.tube([(230, -174, 11), (230, -184, 11)], 2, 'acier'); gant(S, 200, -86, 1.5, 4, -10)
    S.calque = 'Elastique'; S.tube([(176, -180, 4), (24, -84, 5)], 104, 'rose', dz=3); S.tube([(230, -178, 4), (28, -66, 5)], 106, 'rose', dz=3)
    S.calque = 'Pneu'; pneu(S, 8, 112, 86, 48, 0, 10, .2)
    S.calque = 'Moyeu'; S.boule(8, 112, 26, 26, 30, 'acier', dz=8, relief=use); S.boule(8, 112, 13, 13, 40, 'rouge' if 'rouge' in RAMPES else 'feu', dz=6, spec=.8)
    S.calque = 'Torse'; S.plaque([(-30, 20), (44, 18), (58, 58), (50, 96), (-32, 98), (-44, 60)], 40, 'violet', biseau=10, relief=cuir); S.tube([(-44, 34, 7), (4, 44, 8), (56, 32, 7)], 62, 'bois', relief=cuir); S.boule(6, 44, 13, 11, 72, 'or', dz=6)
    S.tube([(4, 28, 34), (2, -12, 46), (4, -58, 58)], 34, 'peau', dz=30, relief=lambda u, v: (0, 0, -.5 if h2(u, v) < .03 else 0))
    S.boule(-20, -52, 32, 24, 56, 'peau', ang=10, dz=12, relief=muscle((-46, -52), (6, -46), 8)); S.boule(36, -54, 28, 23, 54, 'peau', ang=-10, dz=12, relief=muscle((10, -48), (62, -54), 8))
    for i in range(3):
        for sg in (-1, 1): S.boule(4 + sg * 13, -16 + i * 16, 12, 8.6, 62, 'peau', dz=6)
    S.tube([(-46, -88, 8), (-6, -36, 9), (44, 22, 8)], 84, 'bois', dz=5, relief=cuir)
    for x, y in ((-34, -74), (-10, -42), (14, -10)): grenade(S, x, y, 1.4, 94)
    S.calque = 'Crin'; flammes(S, [(-26 + i * 9.4, -154 - 28 * math.sin(math.pi * (i + 1) / 12)) for i in range(11)], 60, 72, (math.pi * 1.2, math.pi * 1.74), 11)
    S.calque = 'Tete'; S.tube([(16, -96, 18), (20, -116, 17)], 60, 'peau', dz=14); S.boule(24, -146, 40, 42, 72, 'peau', dz=28, relief=lambda u, v: (0, 0, -.5 if h2(u, v) < .04 else 0)); S.boule(30, -124, 34, 25, 80, 'peau', dz=20)
    S.boule(-14, -140, 9, 12, 84, 'peau', dz=6); visiere(S, 34, -160, 40, 15, 98); yeux(S, 40, -160, .92, 122, 13, 11, False); sourire(S, 40, -122, 30, 21, 104); nez(S, 54, -139, 26, 11.5, -6, 112)
    S.calque = 'Bras proche'; S.boule(-58, -72, 28, 26, 88, 'acier', dz=18, relief=use); S.tube([(-62, -62, 17), (-86, -20, 15)], 84, 'acier', dz=14, anneaux=9, relief=use); S.boule(-86, -18, 16, 16, 98, 'or', dz=10); S.tube([(-86, -20, 14), (-6, -70, 13)], 112, 'acier', dz=13, relief=use); gant(S, 4, -74, 1.5, 126, -14)
    S.calque = 'Projectile'; bobomb(S, 44, -66, 1.6, 138, 'or')
    return S.rendu(doux=(2, .25, ('noir', 'gomme', 'peau', 'acier', 'violet')))
