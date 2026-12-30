# -*- coding: utf-8 -*-
# B · LE ROI DES BOMBES : une bombe géante debout, le pneu à pointes en ceinture, bras énormes, prête à écraser.
from hd_usoprat_ultime import *
NOM = 'B · LE ROI DES BOMBES'
TOILE = (540, 450, 266, 250)


def ceinture(S, cx, cy, R, z):
    """Le pneu passé autour de la taille : vu presque de profil, les pointes tout autour."""
    f = lambda a, q=0, d=0: (cx + (R + q) * math.cos(a), cy + (R + q) * .3 * math.sin(a) + d)
    A = [math.pi * i / 13 for i in range(14)]
    for a in A[1:-1]: x, y = f(a); S.pointe((x - 8, y - 4), (x + 8, y + 4), (x + 34 * math.cos(a), y + 16 + 10 * math.sin(a)), z + 40 * math.sin(a) + 16, 'acier', dz=9)
    S.tube([(*f(a), 21) for a in A], z, 'gomme', dz=20, relief=cuir)
    for i in range(26): a = math.pi * (i + .5) / 26; x, y = f(a, 3); S.plaque([(x - 5, y - 19), (x + 5, y - 19), (x + 6, y + 19), (x - 4, y + 19)], z + 12 + 14 * math.sin(a), 'gomme', biseau=3, dt=lambda u, v: .8)
    for a in A[1:-1]: x, y = f(a); S.boule(x, y, 7, 7, z + 44, 'acier', dz=5)


def dessin(sans=()):
    S = neuf(sans, TOILE)
    S.calque = 'Cle'; cle(S, -96, -40, 1.6, -50, 190)
    S.calque = 'Bras lointain'; S.tube([(96, -30, 19), (150, -52, 18)], -26, 'peau', dz=16, relief=muscle((96, -30), (150, -52))); S.tube([(150, -52, 19), (172, -118, 17)], -22, 'peau', dz=16, relief=muscle((150, -52), (172, -118))); gant(S, 176, -142, 2, -16, -84)
    S.calque = 'Jambe lointaine'; S.tube([(54, 98, 24), (68, 142, 20)], -24, 'violet', dz=18, relief=cuir); ressort(S, 70, 144, 200, 20, -18)
    S.calque = 'Crin'; flammes(S, [(-64 + i * 13, -80 - 40 * math.sin(math.pi * (i + 1) / 12)) for i in range(11)], -6, 84, (math.pi * 1.22, math.pi * 1.72), 8)
    S.calque = 'Corps'; S.boule(8, -10, 114, 114, 0, 'noir', dz=80, spec=1, relief=lambda u, v: (0, 0, -.6 if h2(u, v) < .015 else 0))
    S.plaque([(-52, 74), (72, 74), (62, 106), (8, 116), (-42, 106)], 50, 'violet', biseau=8, relief=cuir); S.tube([(-62, -60, 8), (-20, 0, 9), (34, 50, 8)], 84, 'bois', dz=5, relief=cuir)
    for x, y in ((-50, -44), (-24, -8), (6, 24)): grenade(S, x, y, 1.5, 96)
    ceinture(S, 8, 62, 104, 66)
    S.calque = 'Visage'; visiere(S, 34, -58, 62, 21, 92); yeux(S, 42, -58, 1.34, 122, 15, 12); sourire(S, 46, 4, 46, 30, 92); nez(S, 58, -26, 38, 16.5, -5, 116)
    S.calque = 'Jambe proche'; S.tube([(-36, 100, 28), (-46, 148, 22)], 50, 'violet', dz=20, relief=cuir); botte(S, -48, 200, 1.9, 54, 'bois')
    S.calque = 'Bras proche'; S.boule(-88, -26, 30, 28, 90, 'acier', dz=20, relief=use); S.tube([(-94, -14, 20), (-122, 46, 18)], 88, 'acier', dz=17, anneaux=10, relief=use); S.boule(-122, 48, 20, 20, 104, 'or', dz=12, relief=use); S.tube([(-122, 50, 18), (-104, 104, 20)], 94, 'acier', dz=17, relief=use); gant(S, -98, 128, 2.1, 100, 74)
    S.calque = 'Meche'; S.tube([(8, -122, 14), (8, -138, 12)], 40, 'acier', relief=use); S.tube([(8, -138, 4), (22, -156, 4), (8, -174, 3.4), (20, -190, 3)], 38, 'bois', anneaux=5); S.flamme([(4, -188), (12, -208), (22, -230), (30, -208), (38, -190), (22, -178)], 44, 'feu', lambda u, v: clamp(1.1 - math.hypot(u - 21, v + 194) / 38, .3, 1))
    return S.rendu(doux=(2, .25, ('noir', 'gomme', 'peau', 'acier', 'violet')))
