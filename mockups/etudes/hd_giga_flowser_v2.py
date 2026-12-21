# -*- coding: utf-8 -*-
# GIGA-FLOWSER V2 — « plus Mewtwo X » (refait à zéro le 19/12 après le refus).
# Même bête, mais le corps de Méga-Mewtwo X : plus droit, la taille fine, des
# ÉPAULES énormes, des avant-bras épais, des cuisses fortes et des jambes de
# Mewtwo (le pied à trois orteils), la longue queue épaisse, le tube de nuque,
# des cornes qui partent en ARRIÈRE ; et la tête-monstre de Giga Bowser
# (mâchoire à crocs, arcade osseuse) sous la crinière de feu. Une petite
# carapace à pointes reste sur le dos, les bracelets sont cloutés.
# Mewtwo Obscur : peau violet-noir, yeux rouges, aura de flammes noires et
# violettes, une sphère psy dans la main, la main levée qui crépite.
# De Flowser : la crête rouge (en feu), le collier clouté, et UN verre de ses
# lunettes, fêlé, resté soudé sous l'arcade (le monocle de la bête).
# Perso 192 x 240 (sol y = 240), pixels de même taille que tout le monde.
import math
from hd_giga_sculpt import Sculpt, ecailles, bandes, stries, courbe
from hd_giga_flowser_v1 import flammes_aura, criniere_feu, griffe, bracelet, cercle, RAMPES as R1

NOM = 'V2 · plus Mewtwo X'
TOILE = (280, 300, 44, 48)

RAMPES = dict(R1)
RAMPES['peau'] = ['#07050e', '#140e22', '#221836', '#302646', '#3e3654', '#4e4c5e', '#686e6c', '#929a84']
RAMPES['ventre'] = ['#221c22', '#3c3236', '#584c4c', '#786c62', '#988e7a', '#b8b096', '#d4ceb2', '#eeead4']


def sphere_psy(S, cx, cy, r, z):
    """La sphère psy de Mewtwo (version Obscur) : un halo violet, des anneaux,
    le cœur blanc, des éclats qui s'échappent."""
    for k, lv in ((1.0, .3), (.82, .5), (.62, .72), (.4, .92), (.22, 1.0)):
        S.disque_lum(cx, cy, r * k, r * k, z + k * -1, 'aura', lv)
    for a in range(0, 360, 45):
        t = math.radians(a + 10)
        S.ligne([(cx + math.cos(t) * r * 1.1, cy + math.sin(t) * r * 1.1),
                 (cx + math.cos(t) * r * 1.55, cy + math.sin(t) * r * 1.55)], 'aura', .75, z=z + 2)


def doigt_mewtwo(S, base, ang, long, r, z):
    """Un doigt de Mewtwo épaissi : deux phalanges, le bout en boule, une
    griffe courte qui en sort (Bowser)."""
    a = math.radians(ang)
    x1, y1 = base[0] + math.cos(a) * long * .55, base[1] + math.sin(a) * long * .55
    x2, y2 = x1 + math.cos(a + .35) * long * .45, y1 + math.sin(a + .35) * long * .45
    S.tube([(base[0], base[1], r), (x1, y1, r * .85), (x2, y2, r * .8)], z, 'peau', dz=r, spec=.2)
    S.boule(x2, y2, r * 1.05, r * 1.05, z + 1, 'peau', dz=r, spec=.3)
    griffe(S, (x2 + math.cos(a + .35) * r * .8, y2 + math.sin(a + .35) * r * .8), ang + 30, 7, 1.8, z + 5)


def dessin():
    W, H, ox, oy = TOILE
    S = Sculpt(W, H, ox, oy, RAMPES)
    S.brillant = {'peau': .22, 'os': .35}
    # -------------------------------------------------------------- l'aura (derrière tout)
    S.calque = 'Aura'
    flammes_aura(S, [(30, 120), (40, 92), (56, 70), (76, 56), (96, 46), (180, 104), (196, 130), (20, 160), (190, 76)],
                 66, 8)
    # -------------------------------------------------------------- la queue de Mewtwo, longue et épaisse
    S.calque = 'Queue'
    S.tube([(98, 162, 15), (70, 190, 14), (40, 214, 12), (14, 222, 10), (-6, 210, 9), (-12, 188, 9), (-4, 170, 10),
            (6, 162, 7)], -80, 'mauve', spec=.3)
    S.ton(courbe([(92, 154), (64, 182), (36, 206), (10, 214), (-6, 200), (-8, 180)]), 1.0, ep=1.2)
    # -------------------------------------------------------------- la carapace (petite, sur le dos)
    S.calque = 'Carapace'
    S.boule(84, 112, 34, 48, -104, 'os', ang=-14, dz=18, spec=.3)
    S.boule(80, 108, 31, 45, -100, 'carapace', ang=-14, dz=24, spec=.55, relief=ecailles(80, 108, 12, .5, 1.5, -14))
    for a in (-160, -132, -104, 176, 150):
        t = math.radians(a - 14)
        ux, uy = math.cos(t), math.sin(t)
        bx, by = 80 + ux * 31 * .62, 108 + uy * 45 * .62
        qx, qy = -uy, ux
        S.boule(bx, by, 6, 5.5, -70, 'os', ang=a, dz=5, spec=.4)
        S.pointe((bx - qx * 4.5, by - qy * 4.5), (bx + qx * 4.5, by + qy * 4.5), (bx + ux * 24, by + uy * 24), -64, 'os',
                 dz=5)
    # -------------------------------------------------------------- le bras lointain, levé, qui crépite
    S.calque = 'Bras lointain'
    S.tube([(164, 82, 15), (184, 96, 12), (200, 88, 11), (212, 82, 9)], -34, 'peau', dz=10)
    S.boule(162, 80, 21, 18, -30, 'peau', ang=30, dz=12, spec=.2)                    # le deltoïde
    S.boule(176, 92, 10, 14, -30, 'peau', ang=-50, dz=8)
    S.boule(198, 88, 16, 11, -28, 'peau', ang=-16, dz=9, relief=stries(-16, 5))     # l'avant-bras épais
    bracelet(S, [(206, 76, 6), (208, 94, 6)], -24, 3, -60, 7)
    S.boule(218, 82, 9, 9, -22, 'peau', spec=.2)
    for a in (-60, -20, 20):
        doigt_mewtwo(S, (218 + math.cos(math.radians(a)) * 5, 82 + math.sin(math.radians(a)) * 5), a, 12, 3.2, -20)
    for k in range(8):                                                               # l'énergie psy qui crépite
        t = math.radians(-100 + k * 26)
        S.ligne([(226 + math.cos(t) * 12, 82 + math.sin(t) * 12), (226 + math.cos(t + .3) * 19, 82 + math.sin(t + .3) * 19)],
                'aura', .7 + .04 * k, z=10)
    # -------------------------------------------------------------- la jambe lointaine (cuisse forte, jambe de Mewtwo)
    S.calque = 'Jambe lointaine'
    S.tube([(150, 160, 18), (156, 188, 12), (150, 214, 8), (160, 234, 6)], -36, 'peau', dz=10)
    S.boule(150, 168, 20, 24, -32, 'peau', ang=-14, dz=12, spec=.15)
    S.boule(154, 198, 9, 14, -32, 'peau', ang=10, dz=6)
    for i, (dx, a) in enumerate(((0, 4), (8, 14), (14, 24))):
        S.boule(164 + dx * .8, 234 + i, 7, 5, -30 + i, 'peau', ang=10, dz=4, spec=.2)
        griffe(S, (170 + dx * .8, 236 + i * .8), a, 8, 2.2, -24 + i)
    # -------------------------------------------------------------- le torse : épaules énormes, taille fine
    S.calque = 'Corps'
    S.boule(112, 74, 26, 14, -12, 'peau', ang=-24)                                    # le trapèze
    S.boule(136, 134, 21, 26, 0, 'ventre', ang=-4, dz=18, relief=bandes(116, 9, -4, 1.5, .45), spec=.14)  # le ventre
    S.boule(118, 132, 12, 24, -2, 'peau', ang=6)                                      # le flanc
    S.boule(150, 132, 9, 22, -4, 'peau', ang=-6)
    S.boule(152, 96, 17, 14, 2, 'peau', ang=-10, spec=.2)                             # le pectoral lointain
    S.boule(128, 98, 24, 16, 8, 'peau', ang=12, dz=16, spec=.25)                      # le pectoral proche
    S.ton(courbe([(108, 108), (128, 113), (146, 108)]), -1.4)
    S.ton(courbe([(142, 86), (144, 100), (144, 112)]), -1.0)
    # les hanches et les cuisses de Mewtwo
    S.calque = 'Jambe proche'
    S.tube([(122, 162, 22), (118, 190, 13), (108, 214, 9), (116, 234, 7)], 12, 'peau', dz=14)
    S.boule(124, 166, 24, 26, 18, 'peau', ang=-14, dz=14, spec=.18)                   # la cuisse
    S.boule(132, 186, 10, 10, 18, 'peau', dz=6)                                       # le genou
    S.boule(112, 200, 10, 15, 16, 'peau', ang=20, dz=7, spec=.12)                     # le mollet
    for i, (dx, a) in enumerate(((0, 4), (9, 14), (16, 24))):
        S.boule(122 + dx, 234 + i, 8, 6, 20 + i, 'peau', ang=10, dz=5, spec=.2)
        griffe(S, (129 + dx, 236 + i * .8), a, 10, 2.6, 26 + i)
    # le cou, le tube de Mewtwo qui part de la nuque
    S.calque = 'Corps'
    S.boule(140, 66, 16, 15, -4, 'peau', ang=-30, relief=stries(-30, 5))
    # -------------------------------------------------------------- la tête
    S.calque = 'Tete'
    S.tf = (146, 46, 1.25, 2, -4)
    criniere_feu(S, [(142, 28), (136, 30), (130, 33), (125, 38), (120, 44), (115, 51)], [30, 36, 40, 38, 32, 24], 9, 2,
                 penche=(-.9, -.8))
    S.tube([(132, 50, 6.5), (116, 56, 7.5), (104, 70, 7.5), (98, 90, 6)], 4, 'mauve', spec=.35, anneaux=5)
    S.boule(142, 44, 17, 15, 6, 'peau', ang=-6, spec=.2)                               # le crâne de Mewtwo
    S.plaque([(140, 52), (170, 52), (168, 62), (144, 66)], 2, 'bouche', biseau=3)     # la gueule
    S.boule(156, 50, 13, 7.5, 10, 'peau', ang=6, dz=9, spec=.25)                       # le museau court
    S.boule(168, 49, 3, 2.6, 16, 'peau', dz=3)
    S.plaque([(138, 62), (154, 60), (172, 56), (174, 62), (168, 70), (152, 74), (140, 70)], 14, 'peau', biseau=4,
             bombe=(.05, .08), spec=.3)                                                # la mâchoire de Bowser
    S.plaque([(142, 67), (158, 65), (173, 59), (172, 64), (162, 71), (150, 75), (142, 72)], 18, 'ventre', biseau=2.5,
             bombe=(0, .3), relief=bandes(66, 3, -14, .9, .2))
    for (x, y, h) in ((147, 63, 8), (155, 62, 10), (163, 60, 9), (170, 57, 6)):      # les crocs qui remontent
        S.pointe((x - 2, y), (x + 2, y - 1), (x + 1, y - h), 26, 'os', spec=.75, dz=2)
    for (x, h) in ((152, 4), (160, 5), (167, 4)):
        S.pointe((x - 1.4, 54), (x + 1.4, 54), (x - .4, 54 + h), 14, 'os', spec=.6, dz=1.5)
    S.ton([(165, 47), (167, 47)], -2.4)
    S.boule(148, 37, 11, 5, 24, 'peau', ang=-12, dz=5, spec=.45)                       # l'arcade osseuse
    S.ton(courbe([(138, 40), (149, 41), (158, 38)]), -1.6)
    # le verre fêlé de Florian, soudé sous l'arcade, l'œil rouge qui brûle derrière
    S.disque_lum(151, 43, 5.4, 4.8, 25, 'oeil', lambda u, v: .55 - .07 * math.hypot(u - 152, v - 43))
    S.disque_lum(152, 43.4, 4.0, 1.8, 26, 'oeil', lambda u, v: 1.0 - .16 * abs(u - 153) - .25 * abs(v - 43.4), ang=-10)
    S.ligne([(153, 41.8), (153, 45)], 'oeil', .2, z=27)
    S.tube([(p[0], p[1], .9) for p in cercle(151, 43, 6.2, 5.6, 20)], 27, 'metal', spec=.9, dz=1.5)
    S.ligne([(149, 39), (152, 42.5), (155, 41), (157, 45)], 'metal', .95, z=29)
    S.ligne([(152, 42.5), (149, 47)], 'metal', .9, z=29)
    S.tube([(145, 44, .8), (139, 46, .8), (133, 45, .7)], 27, 'metal', spec=.6, dz=1)   # la branche tordue
    # les cornes qui partent en arrière (Mewtwo X), énormes
    S.tube([(148, 32, 5.5), (146, 18, 4.8), (138, 8, 3.6), (128, 4, 2), (120, 6, .6)], -6, 'os', spec=.5, anneaux=6)
    S.tube([(136, 34, 8), (124, 22, 7), (108, 16, 5.6), (92, 16, 3.6), (80, 22, 1.6), (74, 30, .6)], 30, 'os', spec=.55,
           anneaux=9)
    S.tf = None
    # le collier clouté
    S.calque = 'Corps'
    S.tube([(120, 78, 6), (138, 86, 6.5), (156, 84, 6), (164, 76, 5)], 14, 'carapace', spec=.4, dz=8)
    for (x, y) in ((126, 81), (137, 85), (148, 86), (158, 82)):
        S.boule(x, y, 2.5, 2.5, 22, 'metal', dz=2, spec=.9)
    # -------------------------------------------------------------- le bras proche : épaule énorme, avant-bras épais
    S.calque = 'Bras proche'
    S.tube([(110, 86, 20), (100, 122, 14), (118, 142, 16), (136, 150, 11)], 22, 'peau', dz=14)
    S.boule(94, 116, 11, 17, 26, 'peau', ang=14, dz=8)                                # le triceps
    S.boule(108, 114, 14, 18, 30, 'peau', ang=-24, dz=10, spec=.2)                    # le biceps
    # l'épaule de Mewtwo X : trois faisceaux (avant, milieu, arrière), pas une boule
    S.boule(96, 88, 18, 22, 24, 'peau', ang=10, dz=14, spec=.25)
    S.boule(122, 90, 17, 21, 25, 'peau', ang=-30, dz=14, spec=.25)
    S.boule(108, 80, 24, 17, 27, 'peau', ang=-14, dz=16, spec=.3)
    for (b1, b2, tip) in (((98, 66), (106, 64), (94, 46)), ((110, 64), (118, 66), (118, 44))):
        S.pointe(b1, b2, tip, 46, 'os', dz=5)
    S.ton(courbe([(86, 92), (100, 104), (118, 108)]), -1.0)
    S.boule(118, 140, 22, 16, 32, 'peau', ang=26, dz=13, spec=.2, relief=stries(116, 5))  # l'avant-bras épais
    bracelet(S, [(130, 136, 6.5), (134, 148, 7), (134, 160, 6.5)], 36, 4, -40, 9)
    S.boule(146, 152, 11, 11, 38, 'peau', spec=.2)                                    # la main
    sphere_psy(S, 170, 152, 13, 50)
    for a in (-30, 10, 50):
        doigt_mewtwo(S, (148 + math.cos(math.radians(a)) * 7, 152 + math.sin(math.radians(a)) * 7), a, 13, 3.6, 42)
    return S.rendu(doux=(3, .6, ('peau',)))
