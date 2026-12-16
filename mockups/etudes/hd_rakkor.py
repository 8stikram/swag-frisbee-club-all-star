# -*- coding: utf-8 -*-
# LES RAKKORS en 64x80 (16/12/2026) — chapitre 4, « Le Projet Alphonse ».
# Les guerriers des cimes du MONT TARGON : la haute montagne, le froid, et le
# ciel tout proche. De trois quarts, tournés vers la droite, FIERS : le buste
# bombé, le menton haut, campés sur leurs jambes.
# Ce qui les dit de Targon :
#   - l'étoffe INDIGO, couleur de ciel nocturne, semée de petites étoiles ;
#   - le BRONZE et l'OR, bordés de BLEU COSMIQUE ; le disque soleil-étoile ;
#   - la FOURRURE des cimes : col, épaulières, bottes fourrées ;
#   - la LANCE à lame en ÉTOILE, son ruban bleu ;
#   - les longs cheveux noirs en une grosse tresse.
# Deux dessins du même peuple :
#   - « guerrier » (clé rakkor) : casque-bol de bronze à petite étoile,
#     cuirasse simple, le BOUCLIER rond à l'étoile dans le dos ;
#   - « cheffe » (clé cheffe_rakkor) : plus grande (sa fiche la grandit),
#     plus ornée — le CASQUE À CIMIER d'or en éventail de rayons, la CAPE
#     indigo brodée d'une CONSTELLATION, l'astrolabe d'or à la ceinture, les
#     épaulières aux rayons, deux traits de peinture de guerre.
# Retouche de la cheffe (16/12, fiche du JDR : docs/jdr-chapitre4-persos.md) :
# 1 m 90, des MUSCLES saillants (bras plus épais, modelés), une ARMURE DE
# BRONZE LOURD (épaulières et cuirasse de bronze massives) GRAVÉE DE RUNES
# SOLAIRES, et la CICATRICE EN ÉTOILE À 5 BRANCHES qui barre son œil gauche
# (l'œil lointain). Le guerrier (clé rakkor) ne change pas.
# Visages : « normale » (fière), « cri » (le cri de guerre).
import math
from hd_alphonse import Figure, rendre, ton, rampe, uni, capsule, membre_conique

SQUELETTE = {
    'cou': (31.5, 28.5), 'taille': (32.0, 46.5), 'bassin': (32.0, 48.0),
    'epaule_p': (18.5, 32.0), 'coude_p': (15.0, 41.0), 'main_p': (13.5, 49.0),
    'epaule_l': (45.0, 32.0), 'coude_l': (47.5, 41.0), 'main_l': (46.5, 49.5),
    'hanche_p': (27.0, 49.0), 'genou_p': (26.0, 61.0), 'cheville_p': (25.5, 71.0),
    'hanche_l': (37.5, 49.0), 'genou_l': (39.0, 61.0), 'cheville_l': (40.0, 71.0),
    'dos_tete': (24.0, 20.0), 'dos_corps': (31.5, 31.0),
}
PEAU = ('#e2a676', '#b0744a', '#8a5432', '#643a20', '#32190a')
MAT = {
    'bronze':  ton(('#ffe4a0', '#c98a2a', '#8e5a1a', '#5e3a10', '#2e1a06'), seuils=(.3, .58, 9)),
    'or':      ton(('#fff6c0', '#f2c640', '#c8961c', '#8a6210', '#4a3208'), seuils=(.26, .6, 9)),
    'orfin':   ton(('#fff6c0', '#f2c640', '#c8961c', '#8a6210', '#4a3208'), separe=False),
    'cosmos':  ton(('#c8e0ff', '#5a8cff', '#3a5ed8', '#24389a', '#121c56'), separe=False),
    'indigo':  ton(('#5a5ab8', '#34347e', '#262462', '#1a1848', '#0c0a26'), seuils=(.2, .62, 9)),
    'cape':    ton(('#5a5ab8', '#2e2e74', '#222058', '#181640', '#0a0820'), seuils=(.16, .66, 9)),
    'doublure': ton(rampe('#c8961c'), groupe='cape'),
    'etoile':  uni('#fff6c0'),
    'fil':     uni('#6a6ad0'),
    'fourrure': ton(('#ffffff', '#ece6da', '#c8bcaa', '#988a76', '#544a3c'), seuils=(.3, .66, 9)),
    'cuir':    ton(rampe('#4a2e1e', eclat=.14)),
    'peau':    ton(PEAU, seuils=(.16, .66, 9)),
    'cheveux': ton(rampe('#1e1614', eclat=.16), seuils=(.22, .6, 9)),
    'bois':    ton(rampe('#5a3a22'), separe=False),
    'ruban':   uni('#5a8cff'),
    'blanc':   uni('#ffffff'),
    'iris':    uni('#f2b62a'),
    'pupille': uni('#2a1608'),
    'peint':   uni('#3a6aff'),
    'bouche':  uni('#6a2a1e'),
    'dents':   uni('#fffdf6'),
    'cil':     uni('#1a100a'),
    'cicatrice': ton(('#ffd8cc', '#d8605a', '#a8403c', '#7a2a28', '#3a1210'), separe=False),
}
C = {'p': 'peau', 'P': 'peau:shade', 'k': 'peau:deep', 'K': 'peau:out', 'h': 'peau:hi',
     'W': 'blanc', 'i': 'iris', 'o': 'pupille', 'r': 'bouche', 'd': 'dents', 'n': 'cil', 'v': 'peint',
     'x': 'cicatrice', 'X': 'cicatrice:hi', 'q': 'orfin', 'Q': 'orfin:shade', 'G': 'orfin:hi', 'z': 'bronze:shade', 'Z': 'bronze:deep', 'c': 'cheveux:hi',
     's': 'etoile', 'f': 'fil', 'b': 'cosmos', 'B': 'cosmos:shade', 'u': 'ruban'}


def etoile(F, cx, cy, r, mat='or', branches=4, creux=.38):
    """Une étoile à `branches` pointes (la lame de lance, le disque)."""
    pts = []
    for k in range(branches * 2):
        a = math.pi * k / branches - math.pi / 2
        rr = r if k % 2 == 0 else r * creux
        pts.append((cx + math.cos(a) * rr, cy + math.sin(a) * rr))
    F.poly(pts, mat)


def semis(F, zone, pas=5, graine=3):
    """De petites étoiles semées sur l'étoffe indigo (un pixel, posées sur
    l'indigo seulement), au hasard mais toujours le même."""
    x0, y0, x1, y1 = zone
    n = max(1, (x1 - x0 + 1) * (y1 - y0 + 1) // (pas * pas))
    h = graine * 7919
    pris = []
    for _ in range(n * 4):
        h = (h * 1103515245 + 12345) & 0x7fffffff
        x = x0 + h % (x1 - x0 + 1)
        h = (h * 1103515245 + 12345) & 0x7fffffff
        y = y0 + h % (y1 - y0 + 1)
        if any(abs(x - a) + abs(y - b) < 3 for a, b in pris): continue
        pris.append((x, y))
        F.motif(x, y, ["s"], C, sur=('indigo', 'cape'))
        if len(pris) >= n: break


def rune(F, x, y):
    """Une rune solaire gravée dans le bronze : le disque et ses rayons."""
    F.motif(x, y, ["z z z", " ZZZ ", "zZ Zz", " ZZZ ", "z z z"], C, sur=('bronze',))


def cicatrice(F, cx, cy, r):
    """La cicatrice en étoile à cinq branches."""
    for k in range(5):
        a = math.radians(-90 + k * 72)
        F.trait([(cx, cy), (cx + math.cos(a) * r, cy + math.sin(a) * r)], 1.0, 'cicatrice')
    F.motif(int(cx), int(cy), ["X"], C)


def dessin(visage='normale', sans=(), cheffe=True):
    F = Figure(MAT, sans)
    M = 1.5 if cheffe else 0                     # les muscles de la cheffe : des bras plus épais

    # ---- dans le dos
    F.p('dos_corps')
    if cheffe:
        # la cape indigo à constellation, rejetée en arrière par le vent des cimes
        F.poly([(20.0, 31.0), (40.0, 31.0), (38.0, 46.0), (33.0, 62.0), (24.0, 69.4), (14.0, 71.6), (5.0, 69.0),
                (8.6, 60.0), (12.6, 48.0), (16.0, 37.0)], 'cape')
        F.trait([(5.2, 68.6), (14.0, 71.0), (24.0, 68.8), (32.6, 62.0)], 1.3, 'doublure')
        # la constellation : des étoiles reliées par un fil d'argent bleuté
        etoiles = [(10.4, 63.0), (14.6, 56.0), (12.6, 49.6), (18.0, 45.0), (20.6, 60.4), (26.0, 64.0), (16.0, 39.6)]
        for a, b in ((0, 1), (1, 2), (2, 3), (1, 4), (4, 5), (3, 6)):
            F.trait([etoiles[a], etoiles[b]], .6, 'fil')
        for x, y in etoiles:
            F.motif(int(x) - 1, int(y) - 1, [" s ", "sss", " s "], C)
    else:
        # le bouclier rond à l'étoile, qui dépasse derrière l'épaule lointaine
        F.ell(50.0, 31.0, 8.6, 9.0, 'cosmos')
        F.ell(50.0, 31.0, 7.4, 7.8, 'bronze')
        etoile(F, 50.6, 30.4, 5.0, 'or', 8, .45)

    # ---- la grosse tresse noire, dans le dos
    F.p('dos_tete')
    long = 55.0 if cheffe else 46.0
    pts = [(23.6, 19.0), (20.6, 28.0), (19.0, 38.0), (19.6, 48.0), (21.0, 55.0)]
    for i, (a, b) in enumerate(zip(pts, pts[1:])):
        if a[1] >= long: break
        F.trait([a, (b[0], min(b[1], long))], 5.2 - i * .6, 'cheveux')
    for y in range(24, int(long) - 1, 3):
        x = 21.4 - (y - 24) * .06 if y < 40 else 19.4 + (y - 40) * .1
        F.trait([(x - 2.0, y - .6), (x + 1.6, y + .8)], .7, 'cheveux:shade')
    F.motif(19, int(long) - 1, ["bbb", " b "], C)                                 # l'anneau bleu au bout

    # ---- le bras lointain (haut) : l'épaulière bordée de fourrure, le biceps nu
    F.p('bras_l_haut')
    membre_conique(F, (45.0, 33.0), (47.6, 41.0), 7.0 + M, 5.6 + M, 'peau')
    F.ell(45.8, 32.2, 5.6 + M, 4.6, 'fourrure')
    F.ell(45.8, 31.4, 4.6 + M, 3.4 + M * .4, 'bronze')
    if cheffe:
        F.trait([(46.6, 36.0), (48.0, 39.6)], .8, 'peau:hi')                     # le biceps
    F.trait([(41.4, 34.8), (50.2, 34.4)], 1.0, 'cosmos')

    # ---- les jambes : braies indigo étoilées, bottes fourrées
    for c, (hx, gx, cx) in (('l', (37.0, 38.6, 39.6)), ('p', (27.4, 26.2, 25.6))):
        F.p('cuisse_' + c)
        membre_conique(F, (hx, 48.6), (gx, 61.4), 8.4, 6.8, 'indigo')
        semis(F, (int(hx) - 4, 50, int(hx) + 3, 60), 4, 1 if c == 'p' else 3)
        F.p('tibia_' + c)
        F.poly([(gx - 3.8, 60.4), (gx + 3.6, 60.4), (cx + 3.2, 66.0), (cx - 3.2, 66.0)], 'indigo')
        if cheffe:
            F.poly([(gx - 3.4, 60.6), (gx + 3.2, 60.6), (cx + 2.8, 66.4), (cx - 2.8, 66.4)], 'bronze')
            F.trait([(gx - 3.0, 60.8), (gx + 3.0, 60.8)], 1.0, 'cosmos')
            F.trait([(gx - 1.4, 62.6), (cx - 1.2, 65.6)], .8, 'bronze:hi')
        F.p('pied_' + c)
        bx = cx - 4.2
        # la botte fourrée : le revers de fourrure, la tige de cuir, le bout rond
        F.poly([(bx, 68.0), (bx + 7.6, 68.0), (bx + 8.0, 73.4), (bx + 11.2, 74.6), (bx + 11.8, 77.2), (bx, 77.2)], 'cuir')
        F.rect(int(bx), 77, int(bx + 11), 78, 'cuir:out')
        F.poly([(bx - .8, 65.4), (bx + 8.6, 65.4), (bx + 8.8, 69.4), (bx - .8, 69.4)], 'fourrure')
        F.motif(int(bx + 1), 71, ["b  b", " bb "], C)                             # les lanières bleues

    # ---- le buste : tunique indigo étoilée, cuirasse de bronze bordée de bleu
    F.p('torse')
    # les pans de la tunique, sur le haut des cuisses
    F.poly([(21.4, 45.0), (42.6, 45.0), (43.6, 55.0), (36.0, 56.0), (32.0, 52.6), (28.0, 56.0), (20.4, 55.0)], 'indigo')
    F.trait([(20.6, 54.6), (28.0, 55.6), (32.0, 52.4), (36.0, 55.6), (43.4, 54.6)], 1.0, 'orfin')
    semis(F, (22, 47, 42, 53), 5, 2)
    F.poly([(16.6, 33.0), (20.4, 30.2), (27.0, 29.0), (37.0, 29.0), (44.2, 30.2), (47.4, 33.0), (45.0, 39.0),
            (42.0, 44.0), (42.0, 47.0), (22.0, 47.0), (22.0, 44.0), (19.0, 39.0)], 'indigo')
    # la cuirasse de bronze par-dessus, bordée de bleu cosmique
    F.poly([(20.2, 32.0), (27.0, 30.4), (37.0, 30.4), (44.0, 32.0), (42.8, 38.6), (40.4, 44.4), (23.6, 44.4), (21.4, 38.6)], 'bronze')
    F.trait([(20.4, 32.2), (21.6, 38.6), (23.8, 44.2), (40.2, 44.2), (42.6, 38.6), (43.8, 32.2)], 1.0, 'cosmos')
    F.trait([(23.0, 38.8), (27.6, 40.2), (31.4, 38.6)], .8, 'bronze:shade')
    F.trait([(33.0, 38.6), (37.0, 40.2), (41.0, 38.8)], .8, 'bronze:shade')
    if cheffe:
        # le bronze lourd : la cuirasse descend sur le ventre, les runes solaires gravées
        F.poly([(22.0, 42.0), (42.0, 42.0), (41.6, 46.4), (22.4, 46.4)], 'bronze')
        F.trait([(22.2, 44.0), (41.8, 44.0)], .8, 'bronze:shade')
        rune(F, 23, 35)
        rune(F, 37, 35)
    # le disque soleil-étoile sur la poitrine
    F.ell(32.4, 35.0, 3.4, 3.4, 'cosmos')
    etoile(F, 32.4, 35.0, 3.8 if cheffe else 3.0, 'or', 8 if cheffe else 4, .45)
    # le col de fourrure
    F.poly([(22.6, 30.4), (27.0, 28.0), (37.0, 28.0), (41.8, 30.4), (38.0, 32.6), (32.0, 33.4), (26.0, 32.6)], 'fourrure')
    # la ceinture d'or ; l'astrolabe de la cheffe
    F.rect(21, 45, 42, 46, 'or')
    if cheffe:
        F.ell(39.6, 47.6, 3.0, 3.0, 'or')
        F.ell(39.6, 47.6, 1.8, 1.8, 'cosmos')
        F.trait([(37.4, 47.6), (41.8, 47.6)], .7, 'orfin')
        F.trait([(39.6, 45.4), (39.6, 49.8)], .7, 'orfin')
        F.motif(39, 47, ["s"], C)
    else:
        F.motif(30, 45, ["zQQz", "zQQz"], C)

    # ---- la tête : menton haut, le casque de bronze
    F.p('tete')
    F.poly([(27.6, 24.0), (35.0, 24.0), (35.0, 29.6), (27.6, 29.6)], 'peau')
    F.rect(28, 28, 35, 28, 'peau:deep')
    F.poly([(22.4, 14.2), (40.0, 14.0), (40.8, 17.6), (40.8, 21.6), (40.0, 24.6), (37.6, 27.2), (34.0, 28.4),
            (30.4, 28.4), (27.0, 27.0), (24.4, 24.6), (22.8, 21.0)], 'peau')
    F.ell(22.8, 20.8, 1.8, 2.4, 'peau')
    # les cheveux noirs sous le casque, vers la tresse
    F.poly([(20.4, 22.4), (19.6, 15.4), (23.0, 14.0), (25.0, 14.6), (24.2, 19.0), (23.0, 23.0)], 'cheveux')
    if cheffe:
        # LE CIMIER : un éventail de rayons d'or, en demi-soleil, derrière le casque
        pts = [(19.0, 12.0)]
        for k in range(15):
            a = math.radians(-172 + k * (164 / 14))
            r = 11.6 if k % 2 == 0 else 8.6
            pts.append((31.4 + math.cos(a) * r, 12.0 + math.sin(a) * r))
        pts.append((44.0, 12.0))
        F.poly(pts, 'or')
        F.poly([(22.0, 12.0)] + [(31.4 + math.cos(math.radians(-170 + k * 16)) * 7.4,
                                  12.0 + math.sin(math.radians(-170 + k * 16)) * 7.4) for k in range(11)] + [(41.0, 12.0)], 'cosmos')
    # le casque-bol de bronze, son bandeau bleu, ses protège-joues
    F.poly([(20.4, 15.4), (21.6, 10.4), (25.6, 7.0), (31.6, 5.8), (37.4, 7.2), (41.0, 10.6), (42.0, 15.4)], 'bronze')
    F.trait([(20.6, 14.6), (41.8, 14.6)], 1.4, 'cosmos')
    F.trait([(25.0, 8.6), (22.8, 12.2)], .8, 'bronze:hi')
    F.poly([(22.4, 15.0), (25.6, 15.0), (25.2, 22.6), (23.2, 23.6), (22.0, 20.0)], 'bronze')   # la joue proche
    if cheffe:
        etoile(F, 33.6, 10.6, 3.0, 'or', 4, .4)
    else:
        etoile(F, 33.6, 10.6, 2.4, 'or', 4, .4)
    # les sourcils droits et fiers, les yeux d'or
    F.motif(27, 17, ["nnnn"], C)
    F.motif(35, 17, ["nnnn"], C)
    if visage == 'cri':
        F.motif(28, 18, ["Wiio", "Wiio"], C)
        F.motif(35, 18, ["Wiio", "Wiio"], C)
        F.motif(30, 24, ["rddddr", "rrrrrr", " rrrr "], C)
    else:
        F.motif(28, 18, ["nnnn", "Wiio"], C)
        F.motif(35, 18, ["nnnn", "Wiio"], C)
        F.motif(31, 25, ["rrrr"], C)
    if cheffe:
        F.motif(27, 21, ["v v", "v v", "v v"], C, sur=('peau',))                   # la peinture de guerre bleue
        cicatrice(F, 37.0, 19.0, 4.4)                                              # l'étoile qui barre l'œil gauche
    F.motif(34, 20, [" P", "PK"], C, sur=('peau',))

    # ---- le bras lointain (avant) : brassard de bronze bordé de bleu, le poing
    F.p('bras_l_avant')
    membre_conique(F, (47.6, 41.0), (46.8, 48.0), 5.6 + M, 4.8 + M, 'peau')
    F.poly([(44.4 - M / 2, 43.0), (50.4 + M / 2, 43.0), (49.6 + M / 2, 48.2), (44.2 - M / 2, 48.2)], 'bronze')
    if cheffe:
        F.motif(45, 44, ["z z", " Z ", "z z"], C, sur=('bronze',))
    F.trait([(44.4, 43.4), (50.2, 43.4)], .9, 'cosmos')
    F.trait([(44.2, 47.8), (49.6, 47.8)], .9, 'cosmos')
    F.ell(46.6, 50.0, 2.6, 2.6, 'peau')
    F.motif(45, 50, ["  kk", "   k"], C, sur=('peau',))

    # ---- le bras proche, devant : épaulière, biceps, brassard, LA LANCE ÉTOILÉE
    F.p('bras_p_haut')
    membre_conique(F, (18.6, 33.0), (15.0, 41.0), 7.6 + M, 6.0 + M, 'peau')
    F.trait([(18.6, 35.0), (17.6, 38.4)], .8, 'peau:hi')                          # le biceps éclairé
    if cheffe:
        F.trait([(14.0, 37.0), (14.6, 40.0)], .8, 'peau:shade')                   # le creux du muscle
    F.ell(18.2, 32.4, 6.0 + M, 4.8, 'fourrure')
    F.ell(18.4, 31.4, 5.0 + M, 3.6 + M * .4, 'bronze')
    if cheffe:
        rune(F, 16, 29)
        for a in (-2.4, -1.6, -.8):                                               # les rayons de l'épaulière
            F.poly([(18.4 + math.cos(a) * 4.4, 31.4 + math.sin(a) * 3.4), (18.4 + math.cos(a) * 7.4, 31.4 + math.sin(a) * 6.0),
                    (18.4 + math.cos(a + .4) * 4.4, 31.4 + math.sin(a + .4) * 3.4)], 'bronze')
    F.trait([(13.4, 34.6), (23.0, 34.2)], 1.0, 'cosmos')
    F.p('bras_p_avant')
    # la hampe, le ruban bleu, la lame en étoile
    F.rect(12, 10, 13, 77, 'bois')
    F.trait([(12.2, 11.0), (12.2, 76.0)], .7, 'bois:hi')
    etoile(F, 12.6, 5.0, 5.4 if cheffe else 4.6, 'or', 4, .32)
    F.ell(12.6, 5.0, 1.2, 1.2, 'cosmos')
    F.rect(11, 10, 14, 11, 'or')
    F.poly([(13.6, 11.6), (15.0, 11.6), (17.4, 18.0), (15.6, 17.4)], 'ruban')
    F.rect(12, 76, 13, 78, 'or')                                                  # le talon
    membre_conique(F, (15.0, 41.0), (14.0, 47.6), 6.0 + M, 5.0 + M, 'peau')
    F.poly([(11.6 - M / 2, 43.0), (17.6 + M / 2, 43.0), (17.2 + M / 2, 48.0), (11.4 - M / 2, 48.0)], 'bronze')
    if cheffe:
        F.motif(13, 44, ["z z", " Z ", "z z"], C, sur=('bronze',))
    F.trait([(11.6, 43.4), (17.6, 43.4)], .9, 'cosmos')
    F.trait([(11.4, 47.6), (17.2, 47.6)], .9, 'cosmos')
    F.ell(13.6, 49.6, 2.8, 2.6, 'peau')                                            # le poing serré sur la hampe
    F.motif(12, 49, ["hhh", " kk"], C, sur=('peau',))
    return F


def rendu(visage='normale', cheffe=True):
    return rendre(dessin(visage, cheffe=cheffe))


def sans_bras(cheffe=True):
    return rendre(dessin(sans=('bras_p_haut', 'bras_p_avant', 'bras_l_haut', 'bras_l_avant'), cheffe=cheffe))


VISAGES = ['cri']


class Guerrier:
    """Le même module, côté simple guerrier (pour la fiche hd_anim_rakkor)."""
    SQUELETTE = SQUELETTE
    MAT = MAT
    rendu = staticmethod(lambda visage='normale': rendu(visage, cheffe=False))
    sans_bras = staticmethod(lambda: sans_bras(cheffe=False))


if __name__ == '__main__':
    import sys
    from hd_alphonse import planche_dessins
    d = [rendu('normale', False), rendu('cri', False), rendu('normale', True), rendu('cri', True)]
    print(planche_dessins(sys.argv[1] if len(sys.argv) > 1 else 'rakkor.png', d, k=6))
