# -*- coding: utf-8 -*-
# GIGA-FLOWSER V1 — « plus Bowser » (refait à zéro le 19/12 après le refus).
# Recherches : Giga Bowser (Smash Brawl) = Bowser plus grand et plus agressif,
# plus musclé, carapace plus pointue en écailles, cornes plus grandes, crocs et
# griffes plus acérés, cheveux en pointes, pieds plus grands, peau plus sombre ;
# Méga-Mewtwo X = massif, musclé, grosses épaules et avant-bras, tube de
# nuque ; Méga-Mewtwo Y = élancé, longue crête derrière la tête ; Mewtwo
# Obscur (Pokkén) = violet-noir, aura noire et violette, yeux rouges.
# V1 : la bête bipède VOÛTÉE de Giga Bowser (cou épais, grosse tête, mâchoire
# inférieure massive à crocs qui remontent, cornes recourbées vers l'avant,
# crinière de feu, carapace vert-noir à pointes, pectoraux, deltoïdes,
# avant-bras épais, bracelets cloutés), avec le tube de nuque et la queue de
# Mewtwo, l'aura de Mewtwo Obscur, et de Flowser : la crête rouge (devenue
# feu), le collier clouté, les LUNETTES cassées qui pendent au collier.
# Perso 192 x 240 (sol y = 240), pixels de même taille que tout le monde.
import math
from hd_giga_sculpt import Sculpt, ecailles, bandes, stries, courbe

NOM = 'V1 · plus Bowser'
TOILE = (280, 300, 44, 48)

RAMPES = {
    'peau': ['#0a0712', '#181226', '#271f38', '#363346', '#434c48', '#566650', '#72845c', '#a2ac74'],
    'ventre': ['#2a2224', '#463c38', '#655a4e', '#857a66', '#a69c80', '#c4bc9c', '#ddd6b8', '#f4efd8'],
    'carapace': ['#040605', '#0a0f0d', '#131a17', '#1d2622', '#28342f', '#3a4842', '#56665e', '#8a9a90'],
    'os': ['#231a12', '#423424', '#64543c', '#8a7856', '#ad9c74', '#cbbd94', '#e4d9b6', '#fbf6e4'],
    'crin': ['#2c0404', '#5e0a06', '#931808', '#c4300c', '#ea5a14', '#ff8c26', '#ffc24c', '#fff0a8'],
    'oeil': ['#400000', '#9a0808', '#ff2a10', '#ff8a50', '#ffe0c0', '#ffffff'],
    'bouche': ['#0c0306', '#2a0810', '#4e1018', '#7a1c24', '#a83038'],
    'metal': ['#0a0a10', '#24242e', '#464652', '#787884', '#b4b4c0', '#f0f0f8'],
    'aura': ['#000000', '#0a0314', '#18082c', '#2c0e4c', '#481878', '#7030b0', '#a466f0', '#e6d0ff'],
    'mauve': ['#0a0510', '#160a20', '#241232', '#341c46', '#48285c', '#5e3a72', '#7c548e', '#a27cb2'],
}


# ---------------------------------------------------------------- pièces communes
def flammes_aura(S, bases, h, graine, z=-300, monte=(-.15, -1), larg=9):
    """L'aura de Mewtwo Obscur : de vraies langues de flamme noires au cœur
    violet, qui s'effilent et se tordent (lumière propre)."""
    import random
    rnd = random.Random(graine)
    for (bx, by) in bases:
        hh = h * (.6 + .6 * rnd.random())
        l = larg * (.8 + .5 * rnd.random())
        dx, dy = monte[0] + rnd.uniform(-.3, .3), monte[1]
        m = math.hypot(dx, dy); dx, dy = dx / m, dy / m
        qx, qy = -dy, dx
        s1, s2 = rnd.uniform(-4, 4), rnd.uniform(-6, 6)
        F = lambda s_, w_: (bx + dx * s_ + qx * w_, by + dy * s_ + qy * w_)
        P = courbe([F(0, -l), F(hh * .25, -l * 1.1), F(hh * .5, -l * .5 + s1), F(hh * .75, -l * .1 + s2 * .5),
                    F(hh, s2), F(hh * .6, l * .3 + s1 * .6), F(hh * .45, l * .9), F(hh * .2, l * 1.05), F(0, l)])
        for sc, lv in ((1.0, .14), (.78, .32), (.56, .55), (.32, .8)):
            Q = [(bx + (q[0] - bx) * sc, by + (q[1] - by) * sc + (1 - sc) * hh * .1) for q in P]
            S.flamme(Q, z + sc * -1, 'aura', lv)
        # une langue qui se détache au-dessus
        tx, ty = F(hh * 1.15, s2 * 1.2)
        S.flamme([(tx - 2, ty + 4), (tx, ty - 5), (tx + 2, ty + 3)], z, 'aura', .4)


def criniere_feu(S, bases, hauteurs, graine, z, penche=(-.6, -1)):
    """La crête rouge de Flowser devenue un feu : des mèches-flammes qui
    montent et se courbent vers l'arrière ; cœur jaune, bout rouge sombre."""
    import random
    rnd = random.Random(graine)
    for (bx, by), h in zip(bases, hauteurs):
        dx, dy = penche[0] + rnd.uniform(-.15, .15), penche[1]
        m = math.hypot(dx, dy); dx, dy = dx / m, dy / m
        qx, qy = -dy, dx
        l = 5.5 + rnd.random() * 2.5
        cb = rnd.uniform(-.35, .1) * h
        F = lambda s_, w_: (bx + dx * s_ + qx * (w_ + cb * (s_ / h) ** 2), by + dy * s_ + qy * (w_ + cb * (s_ / h) ** 2))
        P = courbe([F(0, -l), F(h * .35, -l * .85), F(h * .7, -l * .35), F(h, 0), F(h * .55, l * .45), F(h * .2, l * .9),
                    F(0, l)])
        for sc, lv in ((1.0, .2), (.8, .42), (.6, .66), (.38, .9)):
            Q = [(bx + (q[0] - bx) * sc, by + (q[1] - by) * sc) for q in P]
            S.flamme(Q, z + (1 - sc) * 2, 'crin', lv, contour=(sc == 1.0))


def cercle(cx, cy, r, ry=None, n=18, a0=0, a1=360):
    ry = r if ry is None else ry
    return [(cx + r * math.cos(math.radians(a0 + (a1 - a0) * i / n)), cy + ry * math.sin(math.radians(a0 + (a1 - a0) * i / n)))
            for i in range(n + 1)]


def lunettes_pendantes(S, x, y, z):
    """Les lunettes rondes de Florian, CASSÉES, qui pendent au collier par une
    chaînette : une monture tordue, un verre fendu, l'autre vide."""
    S.calque = 'Lunettes'
    S.tube([(x - 4, y - 14, .8), (x - 6, y - 6, .8), (x - 6, y, .8)], z, 'metal', spec=.6)
    for (cx, cy, r, plein) in ((x - 6, y + 6, 5.5, True), (x + 6, y + 9, 5.0, False)):
        if plein:
            S.disque_lum(cx, cy, r - 1, r - 1.2, z + 1, 'metal', lambda u, v: .3 + .05 * (v - cy))
        S.tube([(p[0], p[1], 1.2) for p in cercle(cx, cy, r, r * .92)], z + 2, 'metal', spec=.8)
    S.tube([(x - .5, y + 6.5, 1.1), (x + 1.5, y + 7.5, 1.1)], z + 2, 'metal', spec=.6)
    S.ligne([(x - 8, y + 3), (x - 5.5, y + 6), (x - 3, y + 5), (x - 4, y + 9)], 'metal', .95, z=z + 4)
    S.ligne([(x - 9, y + 7), (x - 6.5, y + 8)], 'metal', .95, z=z + 4)
    S.px(x - 8.5, y + 4, 'metal', 1.0, z=z + 5)


def griffe(S, base, ang, long, larg, z, mat='os'):
    a = math.radians(ang)
    tip = (base[0] + math.cos(a) * long, base[1] + math.sin(a) * long)
    b1 = (base[0] - math.sin(a) * larg, base[1] + math.cos(a) * larg)
    b2 = (base[0] + math.sin(a) * larg, base[1] - math.cos(a) * larg)
    # la griffe se recourbe : la pointe en deux temps
    mid = (base[0] + math.cos(a) * long * .55, base[1] + math.sin(a) * long * .55)
    S.pointe(b1, b2, (tip[0] + math.cos(a + 1.57) * 1.5, tip[1] + math.sin(a + 1.57) * 1.5), z, mat, spec=.7, dz=2.2)


def bracelet(S, pts, z, n_pic=4, ang_pic=-90, long_pic=9):
    """Un bracelet clouté de Bowser : un anneau de cuir noir, des pointes d'os."""
    S.calque_bk = S.calque
    S.tube([(p[0], p[1], p[2]) for p in pts], z, 'carapace', spec=.4, dz=pts[0][2] * 1.2)
    P = courbe([(p[0], p[1]) for p in pts], 8)
    for k in range(n_pic):
        q = P[int((len(P) - 1) * (k + .5) / n_pic)]
        a = math.radians(ang_pic + (k - (n_pic - 1) / 2) * 14)
        w = 3.2
        S.pointe((q[0] - w * math.sin(a), q[1] + w * math.cos(a)), (q[0] + w * math.sin(a), q[1] - w * math.cos(a)),
                 (q[0] + math.cos(a) * long_pic, q[1] + math.sin(a) * long_pic), z + pts[0][2] * 1.3, 'os', spec=.6)


def pied(S, x, y, z, k=1.0, mat='peau'):
    """Un gros pied de Bowser : le talon, trois orteils bombés posés au sol,
    les griffes recourbées vers l'avant."""
    S.boule(x - 6 * k, y, 14 * k, 8 * k, z, mat, dz=7 * k, spec=.15)
    for i, (dx, dy) in enumerate(((12, 2), (20, 4), (26, 6))):
        S.boule(x + dx * k, y + dy * k - 2, 8 * k, 6 * k, z + 2 + i, mat, ang=10, dz=5 * k, spec=.2)
        griffe(S, (x + (dx + 6) * k, y + (dy + 2) * k - 1), 10 + i * 8, 10 * k, 2.8 * k, z + 8 + i)


def dessin():
    W, H, ox, oy = TOILE
    S = Sculpt(W, H, ox, oy, RAMPES)
    S.brillant = {'peau': .2, 'os': .35}
    # -------------------------------------------------------------- l'aura (derrière tout)
    S.calque = 'Aura'
    flammes_aura(S, [(14, 120), (22, 92), (36, 70), (54, 56), (76, 52), (96, 60), (182, 112), (192, 140), (8, 160)],
                 60, 5)
    # -------------------------------------------------------------- la queue de Mewtwo
    S.calque = 'Queue'
    S.tube([(62, 198, 19), (40, 214, 15), (20, 226, 12), (4, 232, 11), (-10, 228, 12), (-18, 216, 13), (-14, 204, 8)],
           -80, 'mauve', spec=.3)
    S.ton(courbe([(56, 190), (36, 204), (16, 216), (-2, 222), (-12, 214)]), 1.0, ep=1.2)
    # -------------------------------------------------------------- la carapace
    S.calque = 'Carapace'
    S.boule(72, 134, 64, 78, -110, 'os', ang=-12, dz=26, spec=.3)                     # le rebord d'os
    S.boule(66, 128, 60, 74, -100, 'carapace', ang=-12, dz=34, spec=.55, relief=ecailles(66, 128, 15, .5, 1.5, -12))
    for a in (-168, -146, -124, -100, -76, 176, 154, 132, -52):
        t = math.radians(a - 12)
        ux, uy = math.cos(t), math.sin(t)
        bx, by = 66 + ux * 60 * .6, 128 + uy * 74 * .6
        qx, qy = -uy, ux
        L = 30 if a in (-124, -100, -146) else 24
        S.boule(bx, by, 8, 7, -60, 'os', ang=a, dz=6, spec=.4)
        S.pointe((bx - qx * 6, by - qy * 6), (bx + qx * 6, by + qy * 6), (bx + ux * L, by + uy * L), -54, 'os', dz=6)
    # -------------------------------------------------------------- le bras et la jambe lointains
    S.calque = 'Jambe lointaine'
    S.boule(150, 192, 22, 25, -34, 'peau', ang=-8)
    S.boule(160, 216, 13, 15, -36, 'peau', ang=-14)
    pied(S, 160, 232, -32, .85)
    S.calque = 'Bras lointain'
    S.tube([(164, 100, 16), (182, 128, 12), (198, 142, 10), (206, 146, 8)], -34, 'peau', dz=10)
    S.boule(164, 98, 19, 17, -30, 'peau', ang=20, dz=12, spec=.2)                    # le deltoïde
    S.boule(176, 118, 11, 15, -30, 'peau', ang=-30, dz=8)                            # le biceps
    S.boule(192, 136, 15, 11, -28, 'peau', ang=36, dz=8, relief=stries(36, 5))       # l'avant-bras
    bracelet(S, [(196, 132, 6), (200, 148, 6)], -24, 3, -40, 8)
    S.boule(210, 150, 10, 9, -22, 'peau')
    for k in range(4):
        a = -30 + k * 26
        S.tube([(212, 150, 3.6), (212 + math.cos(math.radians(a)) * 9, 150 + math.sin(math.radians(a)) * 9, 3)], -20,
               'peau', dz=3)
        griffe(S, (212 + math.cos(math.radians(a)) * 10, 150 + math.sin(math.radians(a)) * 10), a + 40, 11, 2.4, -16)
    # -------------------------------------------------------------- le torse
    S.calque = 'Corps'
    S.boule(106, 90, 28, 18, -10, 'peau', ang=-24)                                    # le trapèze
    S.boule(100, 156, 15, 30, -2, 'peau', ang=8)                                      # le flanc
    S.boule(132, 158, 33, 42, 0, 'ventre', ang=-6, dz=26, relief=bandes(124, 11, -6, 1.6, .45), spec=.12)
    S.boule(154, 116, 20, 16, 2, 'peau', ang=-10, spec=.2)                            # le pectoral lointain
    S.boule(124, 118, 29, 20, 8, 'peau', ang=12, dz=20, spec=.22)                     # le pectoral proche
    S.ton(courbe([(102, 130), (124, 136), (146, 130)]), -1.4)
    S.ton(courbe([(140, 104), (143, 118), (144, 132)]), -1.0)
    # le cou épais
    S.boule(140, 82, 26, 20, -6, 'peau', ang=-30, relief=stries(-30, 6))
    # -------------------------------------------------------------- la tête
    S.calque = 'Tete'
    S.tf = (150, 60, 1.2, 2, -6)                     # la tête de Giga Bowser : grosse
    criniere_feu(S, [(154, 30), (148, 32), (142, 35), (136, 40), (130, 46), (124, 53), (118, 60), (112, 68), (106, 77)],
                 [34, 40, 46, 46, 42, 38, 32, 26, 20], 3, 4, penche=(-.8, -1))
    S.tube([(142, 56, 6), (122, 58, 6.5), (104, 70, 6), (94, 86, 5)], 2, 'mauve', spec=.35, anneaux=5)  # le tube de Mewtwo
    S.boule(154, 50, 21, 18, 6, 'peau', ang=-6, spec=.18)                              # le crâne
    S.plaque([(144, 60), (194, 60), (194, 80), (150, 88)], 2, 'bouche', biseau=4)      # la gueule ouverte
    S.boule(168, 80, 16, 5, 6, 'bouche', ang=-10, dz=4, spec=.3)                       # la langue
    S.boule(172, 57, 21, 10, 10, 'peau', ang=6, dz=12, spec=.22)                       # le museau
    S.boule(191, 57, 4, 3.5, 18, 'peau', dz=4, spec=.2)                                # le bout du nez
    # la mâchoire inférieure massive, en coin, qui avance (dessous crème en bandes)
    S.plaque([(144, 84), (170, 82), (198, 74), (202, 80), (198, 90), (180, 98), (158, 102), (144, 98)], 14, 'peau',
             biseau=5, bombe=(.05, .08), spec=.3)
    S.plaque([(148, 92), (176, 89), (199, 80), (198, 88), (182, 99), (160, 104), (148, 100)], 18, 'ventre', biseau=3,
             bombe=(0, .3), relief=bandes(88, 4, -14, .9, .2))
    S.ton(courbe([(146, 85), (170, 83), (198, 75)]), 1.6, ep=.6)
    S.boule(150, 86, 14, 11, 12, 'peau', ang=-30)                                      # la joue
    S.ton(courbe([(146, 96), (166, 98), (190, 90)]), -1.4)
    S.ton([(186, 54), (189, 54)], -2.4)                                               # la narine
    for (x, y, h) in ((156, 84, 12), (167, 83, 17), (178, 80, 15), (188, 77, 10)):   # les crocs du bas qui remontent
        S.pointe((x - 2.8, y), (x + 2.8, y - 1), (x + 1.4, y - h), 30, 'os', spec=.75, dz=2.5)
    for (x, h) in ((162, 7), (172, 8), (182, 6)):                                     # les crocs du haut
        S.pointe((x - 1.8, 64), (x + 1.8, 64), (x - .6, 64 + h), 14, 'os', spec=.6, dz=2)
    S.boule(162, 42, 14, 6.5, 24, 'peau', ang=-14, dz=6, spec=.4)                     # l'arcade osseuse
    S.ton(courbe([(150, 46), (162, 47), (174, 43)]), -1.6)
    S.disque_lum(165, 50, 7.0, 3.0, 26, 'oeil', lambda u, v: 1.0 - .14 * abs(u - 166) - .2 * abs(v - 50), ang=-14)
    S.ligne([(166, 48), (166, 52.5)], 'oeil', .25, z=27)                               # la pupille fendue
    S.ton(courbe([(158, 54), (166, 55), (173, 52)]), -1.2)                             # la paupière du bas
    # les cornes énormes recourbées vers l'avant
    S.tube([(166, 36, 7), (172, 22, 6), (182, 12, 4.4), (194, 8, 2.4), (202, 10, .6)], -8, 'os', spec=.5, anneaux=6)
    S.tube([(144, 38, 10), (132, 24, 9), (128, 8, 7.4), (134, -6, 5.2), (146, -14, 3), (158, -14, .8)], 34, 'os',
           spec=.55, anneaux=8)
    S.tf = None
    # le collier clouté de Flowser
    S.calque = 'Corps'
    S.tube([(110, 98, 7), (132, 110, 7.5), (154, 112, 7.5), (170, 106, 6.5)], 12, 'carapace', spec=.4, dz=9)
    for (x, y) in ((116, 102), (128, 108), (141, 112), (154, 112), (165, 108)):
        S.boule(x, y, 2.8, 2.8, 22, 'metal', dz=2, spec=.9)
    lunettes_pendantes(S, 138, 126, 32)
    # -------------------------------------------------------------- la jambe proche
    S.calque = 'Jambe proche'
    S.tube([(112, 180, 24), (102, 212, 16), (100, 228, 13)], 14, 'peau', dz=16)
    S.boule(116, 190, 25, 22, 22, 'peau', ang=-14, dz=12, spec=.15)                   # le quadriceps
    S.boule(124, 204, 12, 12, 22, 'peau', ang=-20, dz=8)                              # le genou
    S.boule(96, 218, 15, 14, 20, 'peau', ang=-24, dz=10, spec=.1)                     # le mollet
    pied(S, 102, 232, 24, 1.0)
    # -------------------------------------------------------------- le bras proche, devant
    S.calque = 'Bras proche'
    S.tube([(108, 100, 21), (96, 136, 15), (120, 158, 15), (142, 168, 11)], 22, 'peau', dz=14)
    S.boule(88, 128, 12, 18, 26, 'peau', ang=14, dz=8)                                # le triceps
    S.boule(104, 124, 15, 19, 30, 'peau', ang=-24, dz=10, spec=.2)                    # le biceps
    # le deltoïde en trois faisceaux (pas une boule)
    S.boule(96, 102, 17, 21, 24, 'peau', ang=10, dz=13, spec=.25)
    S.boule(122, 104, 16, 20, 25, 'peau', ang=-30, dz=13, spec=.25)
    S.boule(108, 94, 23, 16, 27, 'peau', ang=-14, dz=15, spec=.3)
    S.boule(118, 154, 21, 15, 32, 'peau', ang=28, dz=12, spec=.15, relief=stries(118, 5))  # l'avant-bras
    S.ton(courbe([(96, 146), (104, 152), (110, 160)]), -1.0)
    bracelet(S, [(134, 154, 6.5), (139, 166, 7), (140, 178, 6.5)], 36, 4, -40, 10)
    S.boule(152, 174, 15, 13, 38, 'peau', ang=10, spec=.18)                           # la main, griffes ouvertes
    for k, (a, l) in enumerate(((-28, 12), (2, 14), (30, 13), (58, 11))):
        ar = math.radians(a)
        x0, y0 = 156 + math.cos(ar) * 8, 174 + math.sin(ar) * 8
        x1, y1 = x0 + math.cos(ar) * l * .7, y0 + math.sin(ar) * l * .7
        x2, y2 = x1 + math.cos(ar + .6) * l * .5, y1 + math.sin(ar + .6) * l * .5
        S.tube([(x0, y0, 4.6), (x1, y1, 4.0), (x2, y2, 3.4)], 40, 'peau', dz=4, spec=.15)
        griffe(S, (x2 + math.cos(ar + .9) * 1.5, y2 + math.sin(ar + .9) * 1.5), a + 70, 11, 2.8, 46)
    for (b1, b2, tip) in (((92, 82), (100, 80), (84, 60)), ((104, 80), (112, 82), (110, 58))):
        S.pointe(b1, b2, tip, 46, 'os', dz=5)
    return S.rendu(doux=(3, .6, ('peau',)))
