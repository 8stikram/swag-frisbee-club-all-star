# -*- coding: utf-8 -*-
# DARK GANONDARA NOIRE HD — PROPOSITION D « le Samouraï-Capitaine » (18/12/2026).
# Deuxième tour, d'après ses retours sur A : il garde la crinière, la barbe,
# le tricorne à plume et l'armure de A ; il veut le VISAGE VERT du roi du
# désert, la CAPE du seigneur noir, un perso plus BADASS, et surtout qu'on
# reconnaisse le NINJA LÉGENDAIRE au premier coup d'œil.
# APERÇU : pas encore enregistré dans persos-hd.js. Dessin ET fiche
# d'animation complètes (lu par hd_anim.py), son squelette à lui.
# Ici le ninja légendaire passe DEVANT (création originale en parodie, aucun logo) :
#   - l'immense CRINIÈRE noire hérissée qui tombe jusqu'aux reins, et la
#     grande MÈCHE qui barre un œil ;
#   - l'ARMURE DE SAMOURAÏ rouge sombre : cuirasse à lames lacées, grandes
#     épaulières carrées en rangs, jupe de plaques jusqu'aux genoux ;
#   - l'ÉVENTAIL DE GUERRE rond sanglé dans le dos, qui dépasse à la hanche ;
#   - les YEUX ROUGES À MOTIF (anneau noir, trois virgules) ;
#   - le visage VERT-DE-GRIS, le nez busqué, les sourcils roux (le roi du
#     désert) ; la grosse BARBE noire et la grimace aux dents manquantes (le
#     pirate des ténèbres) ; le TRICORNE à plume violette et le CROCHET (le
#     capitaine) ; la CAPE noire doublée de violet et le SABRE LASER (le
#     seigneur noir).
# Posture : campé jambes écartées, voûté, la tête basse — il vous fixe sous
# le bord du chapeau.
# Deux visages : « normale » (le regard dur, la grimace) et « crie » (la
# gueule ouverte, les yeux exorbités).
# Ses gestes (à lui) :
#   - à l'attente il RÔDE : il respire fort, les épaules qui roulent, le
#     crochet qui se crispe, la pointe du sabre qui traîne et balance ;
#   - le lancer : le crochet levé haut puis ABATTU comme un marteau ;
#   - la charge : la GARDE BASSE du samouraï, sabre armé derrière l'épaule,
#     crochet pointé ;
#   - le dash : la RUÉE d'épaule, tête baissée, la cape derrière.
import sys, math
import hd_anim_commun as C
import hd_bestiaire as B
from hd_formes import Dessin, ton, ellipse_pts, membre, rendre
from hd_anim_dark_ganondara import (ruban, botte_pirate, crochet, sabre_laser, boitier, tri_or,
                                    NOIR, CRIN, OR, VIOLET, ACIER, SABRE)

MOI = sys.modules[__name__]

# ---------------------------------------------------------------------------
# LE DESSIN
# ---------------------------------------------------------------------------
VERT = ('#c8d4a8', '#8c9a6e', '#6c7a52', '#4a563a', '#1a2010')       # la peau vert-de-gris
SAMOURAI = ('#c4443c', '#9a1e22', '#781418', '#520c10', '#200406')   # le rouge sombre des plaques
CAPE = NOIR

MAT = {
    'cape': ton(*CAPE, seuils=(.26, .58, .86), groupe='cape'),
    'doublure': ton(*VIOLET, seuils=(.3, .6, .86), groupe='cape'),
    'eventail': ton(*SAMOURAI, seuils=(.28, .58, .86), groupe='eventail'),
    'papier': ton('#fffaf0', '#ece2c8', '#cbbd9c', '#9a8a6a', '#3a3020', separe=False),
    'cheveux': ton(*CRIN, seuils=(.26, .58, .86), groupe='cheveux'),
    'plume': ton(*VIOLET, seuils=(.26, .58, .86), groupe='plume'),
    'brasB': ton(*NOIR, seuils=(.3, .6, .86), groupe='brasB'),
    'koteB': ton(*SAMOURAI, seuils=(.3, .6, .86), groupe='koteB'),
    'garde': ton(*ACIER, seuils=(.3, .6, .86), groupe='garde'),
    'sabre': ton(*SABRE, separe=False),
    'jambeB': ton(*NOIR, seuils=(.3, .6, .86), groupe='jambeB'),
    'botteB': ton(*NOIR, seuils=(.3, .62, .88), groupe='botteB'),
    'jambeA': ton(*NOIR, seuils=(.28, .58, .86), groupe='jambeA'),
    'botteA': ton(*NOIR, seuils=(.3, .62, .88), groupe='botteA'),
    'jupe': ton(*SAMOURAI, seuils=(.24, .56, .84), groupe='jupe'),
    'armure': ton(*SAMOURAI, seuils=(.24, .56, .84), groupe='armure'),
    'lacet': ton(*NOIR, separe=False),
    'or': ton(*OR, separe=False),
    'boitier': ton(ACIER[1], ACIER[3], ACIER[3], ACIER[4], ACIER[4], separe=False),
    'voyant': ton(SABRE[2], '#40e070', '#4aa0ff', SABRE[3], OR[1], separe=False),
    'ceinture': ton(*NOIR, seuils=(.3, .62, .88), groupe='ceinture'),
    'visage': ton(*VERT, seuils=(.22, .58, .86), groupe='visage'),
    'barbe': ton(*CRIN, seuils=(.3, .6, .86), groupe='barbe'),
    'meche': ton(*CRIN, seuils=(.3, .6, .86), groupe='meche'),
    'roux': ton('#ffb070', '#e0582a', '#b83e18', '#7e2a10', '#2e0e04', separe=False),
    'oeil': ton('#ffb0a0', SABRE[2], SABRE[4], '#0a0808', '#0a0808', separe=False),
    'dent': ton('#ffffff', '#f2eee0', '#cfc8b0', '#8a8270', '#2a2620', separe=False),
    'gueule': ton('#6a2020', '#3a0c10', '#240608', '#140204', '#060000', separe=False),
    'chapeau': ton(*NOIR, seuils=(.24, .56, .84), groupe='chapeau'),
    'brasA': ton(*NOIR, seuils=(.28, .6, .86), groupe='brasA'),
    'sodeA': ton(*SAMOURAI, seuils=(.26, .58, .86), groupe='sodeA'),
    'koteA': ton(*SAMOURAI, seuils=(.3, .6, .86), groupe='koteA'),
    'crochet': ton(*ACIER, seuils=(.3, .6, .86), groupe='crochet'),
}

POSES = {'normale': dict(visage='normale'), 'crie': dict(visage='crie')}

BRAS = {'B': [(35.0, 24.2), (38.4, 30.8), (39.0, 37.0)],
        'A': [(14.6, 24.4), (11.4, 31.2), (12.0, 37.8)]}
JAMBE = {'B': [(29.4, 41.4), (31.6, 49.0), (33.0, 55.4)],
         'A': [(20.6, 41.6), (18.4, 49.4), (16.8, 55.6)]}
TETE = (28.6, 15.4)
CROCHET = [(12.0, 38.8), (12.0, 41.8), (12.4, 44.0), (14.4, 45.4), (16.6, 44.4), (17.2, 42.2), (16.2, 40.6)]
SABRE_PTS = {'garde': [(38.4, 35.4), (40.0, 40.4)], 'lame': [(40.2, 41.0), (43.4, 53.0)]}


def plaques(D, pts, rangs, m, lacets=()):
    """Un pan d'armure de samouraï : le contour, des rangs de lames (lignes
    sombres + liseré clair) et des lacets noirs posés aux abscisses `lacets`."""
    D.poly(pts, m)
    ys = [p[1] for p in pts]; xs = [p[0] for p in pts]
    for y in rangs:
        D.trait([(min(xs) - .2, y), (max(xs) + .2, y)], .5, m + ':deep')
        D.trait([(min(xs) + .4, y + .6), (max(xs) - .4, y + .6)], .3, m + ':shade')
        for x in lacets:
            D.rect(x - .3, y - 1.1, x + .3, y - .2, 'lacet:base')


def tricorne(D, dx=0.0, dy=0.0):
    """Le tricorne de A (galon d'or, triangle à l'œil violet), déplacé."""
    T = lambda pts: [(x + dx, y + dy) for x, y in pts]
    D.poly(T([(18.6, 8.6), (19.8, 3.8), (24.0, 1.8), (30.6, 2.0), (34.6, 4.0), (36.0, 8.4)]), 'chapeau')
    D.poly(T([(14.0, 7.2), (16.8, 8.0), (22.0, 8.6), (28.0, 8.8), (34.0, 8.0), (38.6, 5.0), (40.0, 6.2),
              (37.6, 10.0), (31.0, 11.0), (24.0, 11.0), (17.0, 10.0)]), 'chapeau')
    D.trait(T([(14.2, 7.4), (17.0, 8.2), (22.0, 8.8), (28.0, 9.0), (34.0, 8.2), (38.8, 5.2)]), .55, 'or:base')
    D.trait(T([(20.4, 4.0), (24.0, 2.2), (30.0, 2.4)]), .6, 'chapeau:hi')
    D.trait(T([(18.0, 10.2), (24.0, 11.0), (31.0, 11.0), (37.4, 10.0)]), .5, 'chapeau:deep')
    tri_or(D, 29.2 + dx, 4.6 + dy)


def gunbai(D, cx, cy, rx, ry, m, face):
    """L'éventail de guerre : une grande palette ovale, cerclée de rouge
    sombre, la face claire, trois virgules noires autour du moyeu (un clin
    d'œil, pas un blason)."""
    D.poly(ellipse_pts(cx, cy, rx, ry), m)
    D.poly(ellipse_pts(cx, cy, rx - 1.0, ry - 1.0), face)
    # les nervures qui rayonnent depuis l'attache du manche (en haut à droite)
    ax, ay = cx + rx * .2, cy + ry * .95
    for k in range(6):
        t = math.radians(-160 + 28 * k)
        D.trait([(ax, ay), (cx + (rx - 1.1) * math.cos(t), cy + (ry - 1.1) * math.sin(t))], .35, face + ':shade')
    D.trait([(cx - rx + .9, cy + ry * .45), (cx + rx - .9, cy + ry * .45)], .9, m)            # la bande rouge
    D.poly(ellipse_pts(ax, ay, 1.0, 1.0, 10), 'or:base')


def formes(nom='normale'):
    P = POSES[nom]
    crie = P['visage'] == 'crie'
    D = Dessin(MAT)

    # ---- la cape noire du seigneur noir, doublée de violet, déchirée en bas
    D.calque('Cape', 'Cape')
    bas = [(42.4, 58.8), (39.4, 56.8), (36.0, 59.4), (31.0, 57.4), (26.0, 59.6), (20.0, 57.4), (14.6, 59.6),
           (10.0, 57.2), (5.6, 59.4)]
    D.poly([(15.0, 20.6), (34.6, 20.4), (38.0, 28.0), (40.6, 44.0)] + bas + [(6.6, 44.0), (10.4, 29.0)], 'cape')
    D.poly([(10.4, 29.0), (12.8, 29.8), (9.6, 44.0), (8.0, 57.6), (5.6, 59.4), (6.6, 44.0)], 'doublure')
    D.poly([(38.0, 28.0), (40.6, 44.0), (42.4, 58.8), (40.4, 57.4), (39.0, 44.0), (36.8, 30.0)], 'doublure')
    for (a, b) in (((14.0, 34.0), (12.0, 56.4)), ((34.6, 36.0), (36.6, 56.0))):
        D.trait([a, b], .5, 'cape:deep')

    # ---- l'éventail de guerre sanglé dans le dos, la palette en bas, le manche
    # qui dépasse au-dessus de l'épaule
    D.calque('Éventail', 'Éventail')
    D.trait([(8.2, 23.0), (7.0, 36.6)], 1.3, 'lacet')                                       # le manche
    D.trait([(7.1, 35.8), (6.9, 37.8)], 1.7, 'or:shade')                                    # le pommeau
    D.trait([(6.9, 38.0), (7.4, 41.6)], .5, 'or:shade')                                     # le cordon
    D.poly(ellipse_pts(7.5, 42.2, .7, .9, 8), 'or:base')
    gunbai(D, 9.0, 16.6, 6.8, 7.8, 'eventail', 'papier')

    # ---- l'immense crinière noire hérissée, jusqu'aux reins
    D.calque('Cheveux', 'Cheveux')
    D.poly([(24.4, 9.0), (17.0, 9.6), (11.4, 8.4), (14.6, 11.8), (6.6, 12.8), (12.0, 15.6), (4.6, 19.0),
            (10.6, 20.8), (4.4, 26.2), (10.6, 26.8), (5.8, 32.4), (11.8, 31.6), (8.4, 38.0), (13.6, 35.6),
            (12.4, 41.8), (16.2, 37.8), (17.8, 43.0), (19.6, 36.0), (21.6, 30.0), (23.6, 22.0), (25.0, 14.0)],
           'cheveux')
    for (a, b) in (((20.0, 11.0), (9.0, 15.0)), ((20.4, 15.0), (7.6, 22.4)), ((20.8, 20.0), (8.0, 29.0)),
                   ((21.0, 25.0), (10.0, 35.0)), ((21.2, 29.0), (14.6, 39.4))):
        D.trait([a, b], .45, 'cheveux:shade')
    for (a, b) in (((19.6, 10.0), (12.6, 11.6)), ((18.8, 15.2), (9.6, 19.2)), ((18.6, 21.0), (9.4, 26.6))):
        D.trait([a, b], .5, 'cheveux:hi')

    # ---- la plume violette du tricorne
    D.calque('Plume', 'Plume')
    ruban(D, [(23.2, 5.2), (19.0, 2.6), (13.8, 2.2), (9.6, 4.2), (7.0, 7.8)], (1.6, 3.4, 3.8, 3.0, 1.2), 'plume')
    for (x, y) in ((16.8, 1.8), (12.8, 2.0), (10.2, 3.4)):
        D.trait([(x, y + 1.2), (x - 1.4, y - .2)], .4, 'plume:deep')

    # ---- le bras lointain : manche noire, brassard de plaques, le sabre
    D.calque('Bras lointain', 'Bras lointain')
    membre(D, BRAS['B'], (6.4, 5.8), 'brasB')
    plaques(D, [(36.0, 31.4), (41.2, 30.8), (41.8, 36.6), (36.6, 37.0)], (33.4, 35.2), 'koteB')
    D.poly(ellipse_pts(39.2, 38.4, 2.4, 2.2), 'brasB')
    D.calque('Sabre', 'Sabre')
    sabre_laser(D, SABRE_PTS['garde'], SABRE_PTS['lame'], 'garde', 'sabre')
    D.poly(ellipse_pts(39.4, 38.6, 1.8, 1.4), 'brasB')                                        # les doigts serrés

    D.calque('Jambe lointaine', 'Jambe lointaine')
    membre(D, JAMBE['B'], (6.6, 5.4), 'jambeB')
    botte_pirate(D, 33.0, 57.8, 'botteB')
    D.calque('Jambe proche', 'Jambe proche')
    membre(D, JAMBE['A'], (7.0, 5.8), 'jambeA')
    botte_pirate(D, 16.8, 58.0, 'botteA')

    # ---- la jupe de plaques jusqu'aux genoux (les basques de A, en samouraï)
    D.calque('Basques', 'Basques')
    plaques(D, [(13.2, 41.0), (24.6, 41.2), (24.0, 46.6), (19.0, 47.2), (13.4, 49.6), (12.2, 45.0)],
            (43.4, 45.8), 'jupe', lacets=(15.6, 19.0, 22.4))
    plaques(D, [(26.4, 41.0), (36.8, 40.8), (38.0, 46.0), (36.6, 47.8), (27.4, 46.8)], (43.2, 45.6), 'jupe',
            lacets=(29.6, 33.4))
    D.trait([(13.4, 49.4), (19.0, 47.0), (24.0, 46.4)], .55, 'or:base')
    D.trait([(27.4, 46.6), (36.6, 47.6)], .55, 'or:base')

    # ---- le corps : la cuirasse de samouraï, rouge sombre lacée de noir
    D.calque('Corps', 'Corps')
    D.poly([(15.4, 21.4), (34.6, 21.2), (36.4, 30.0), (35.4, 41.6), (15.6, 41.8), (14.2, 30.0)], 'armure')
    D.poly([(16.0, 21.8), (34.0, 21.6), (35.0, 28.0), (15.2, 28.2)], 'armure')                 # le plastron
    D.poly([(16.6, 22.2), (25.0, 21.8), (25.0, 25.6), (17.0, 26.2)], 'armure:hi')
    D.trait([(15.2, 28.4), (35.2, 28.2)], .7, 'or:shade')
    for y in (32.0, 35.4):                                                                   # les lames lacées
        D.trait([(14.6, y), (35.8, y - .2)], .5, 'armure:deep')
        for x in (17.4, 21.0, 30.0, 33.4):
            D.rect(x - .3, y - 1.3, x + .3, y - .3, 'lacet:base')
    D.poly([(33.0, 21.8), (34.6, 21.6), (36.4, 30.0), (35.4, 41.4), (33.4, 41.4)], 'armure:shade')
    D.trait([(15.4, 21.4), (34.6, 21.2)], .6, 'or:base')
    # la ceinture noire, la boucle d'or et le boîtier de voyants
    D.poly([(14.6, 38.6), (36.0, 38.2), (36.2, 41.8), (14.6, 42.2)], 'ceinture')
    D.trait([(14.8, 39.0), (35.8, 38.6)], .4, 'ceinture:hi')
    D.rect(25.6, 38.4, 29.6, 42.0, 'or:base')
    D.rect(26.4, 39.2, 28.8, 41.2, 'ceinture:deep')
    boitier(D, 17.6, 38.8)

    # ---- la tête basse : visage vert-de-gris, barbe noire, mèche sur l'œil, tricorne
    D.calque('Tête', 'Tête')
    cx, cy = TETE
    D.rect(25.0, 19.4, 31.0, 23.0, 'visage:shade')                                            # le cou
    D.poly(ellipse_pts(cx, cy, 6.6, 7.0), 'visage')
    D.poly([(cx - 5.4, cy + 1.0), (cx + 6.6, cy + .6), (cx + 6.0, cy + 6.4), (cx + 2.0, cy + 8.0),
            (cx - 4.4, cy + 6.4)], 'visage')                                                 # la mâchoire carrée
    D.poly(ellipse_pts(cx - 5.8, cy + 1.0, 1.4, 2.2), 'visage:shade')                         # l'oreille
    D.poly([(cx + 4.0, cy - 1.0), (cx + 7.8, cy + 2.6), (cx + 7.4, cy + 3.8), (cx + 4.6, cy + 3.6)], 'visage')  # le nez busqué
    D.trait([(cx + 5.2, cy + .4), (cx + 7.4, cy + 2.8)], .5, 'visage:hi')
    D.poly(ellipse_pts(cx - 2.4, cy - 1.6, 2.0, 1.4), 'visage:hi')
    D.poly([(cx - 4.0, cy - 3.4), (cx + 6.4, cy - 3.6), (cx + 6.4, cy - 1.8), (cx - 3.6, cy - 1.6)], 'visage:shade')  # l'arcade lourde
    # la grosse barbe noire et la moustache
    D.poly([(cx - 5.6, cy + 2.4), (cx - 4.8, cy + 6.2), (cx - 5.8, cy + 10.2), (cx - 3.4, cy + 14.2),
            (cx + .4, cy + 15.2), (cx + 4.0, cy + 13.6), (cx + 6.4, cy + 9.4), (cx + 7.0, cy + 4.6),
            (cx + 5.0, cy + 5.4), (cx + 3.4, cy + 4.2), (cx + .6, cy + 4.4), (cx - 2.2, cy + 4.0), (cx - 4.0, cy + 2.4)],
           'barbe')
    for k in range(4):
        D.trait([(cx - 3.0 + 2.2 * k, cy + 7.6), (cx - 3.4 + 2.4 * k, cy + 13.2)], .4, 'barbe:shade')
    D.trait([(cx - 4.4, cy + 6.0), (cx - 4.8, cy + 10.6)], .5, 'barbe:hi')
    D.poly([(cx - 1.4, cy + 4.6), (cx + 2.2, cy + 3.8), (cx + 6.2, cy + 4.6), (cx + 7.6, cy + 6.6),
            (cx + 5.4, cy + 5.8), (cx + 2.0, cy + 5.8), (cx - .4, cy + 6.2)], 'barbe:deep')
    cles = {'k': 'gueule', 'd': 'dent', 'D': 'dent:shade', 'g': 'gueule:hi', 'R': 'oeil:base', 'r': 'oeil:shade',
            'h': 'oeil:hi', 'n': 'oeil:deep', 'f': 'roux', 'F': 'roux:shade', 's': 'visage:shade', 'S': 'visage:deep'}
    # la grimace aux dents manquantes
    bx, by = round((cx + .2) * 2), round((cy + 6.4) * 2)
    if crie:
        D.motif(96, bx - 1, by - 1, ["  kkkkkkkk",
                                     " kddkdkddDk",
                                     " kgggggggk",
                                     " kgggggggk",
                                     " kkddkdDkk",
                                     "   kkkkkk"], cles)
    else:
        D.motif(96, bx, by, ["kkkkkkkkkk",
                             "kddkdkddDk",
                             " kkkkkkkk"], cles)
    # l'œil rouge à motif (anneau noir, trois virgules), les sourcils roux en V
    ex, ey = round((cx - .6) * 2), round((cy - 1.2) * 2)
    D.motif(96, ex - 3, ey - 3, ["FFff        ", " FFFfff     ", "    FFFF    "], cles)
    if crie:
        D.motif(96, ex - 2, ey - 1, [" SnnnnS",
                                     "SnRhRRn",
                                     "SnRnRRn",
                                     " SnnnnS"], cles)
    else:
        D.motif(96, ex - 2, ey - 1, ["SSnnnnS",
                                     "SnRhRRn",
                                     "SnRnnRn",
                                     " SnRRnS"], cles)
    D.motif(96, ex + 6, ey - 2, ["fFF", "FF"], cles)
    # la grande MÈCHE noire qui barre l'autre œil
    D.poly([(cx + 1.0, cy - 5.6), (cx + 7.2, cy - 5.8), (cx + 6.6, cy - 1.6), (cx + 7.0, cy + 1.8),
            (cx + 5.4, cy + .2), (cx + 5.0, cy + 5.0), (cx + 3.8, cy + 1.4), (cx + 2.6, cy + 3.8),
            (cx + 2.2, cy - .6)], 'meche')
    D.trait([(cx + 2.8, cy - 5.0), (cx + 3.2, cy + 2.0)], .5, 'meche:hi')
    D.trait([(cx + 5.0, cy - 5.0), (cx + 5.6, cy + .4)], .45, 'meche:hi')
    tricorne(D, .8, 1.0)

    # ---- le bras proche : la grande épaulière carrée, le brassard, le crochet
    D.calque('Bras proche', 'Bras proche')
    membre(D, BRAS['A'], (6.6, 6.0), 'brasA')
    plaques(D, [(8.6, 31.4), (14.6, 31.0), (15.0, 37.0), (9.0, 37.4)], (33.4, 35.4), 'koteA')
    plaques(D, [(9.8, 22.0), (18.8, 20.6), (20.0, 23.0), (18.6, 27.6), (10.6, 28.6), (9.0, 25.6)],
            (25.0,), 'sodeA', lacets=(12.4, 15.6))
    D.trait([(9.6, 22.0), (18.6, 20.8)], .55, 'or:base')
    crochet(D, CROCHET, 'crochet', 'koteA')
    return D


PARTIES = ['Cape', 'Éventail', 'Cheveux', 'Plume', 'Bras lointain', 'Sabre', 'Jambe lointaine', 'Jambe proche',
           'Basques', 'Corps', 'Tête', 'Bras proche']
DEVANT = ('Bras proche',)
BASE = (96, 120)


def rendu(nom='normale'):
    return rendre(formes(nom), PARTIES, L=BASE[0], H=BASE[1])


def sans_devant(nom='normale', cacher=DEVANT):
    D = formes(nom)
    D.formes = [f for f in D.formes if f[4][0] not in cacher]
    for L_ in D.retouches:
        D.retouches[L_] = [r for r in D.retouches[L_] if r[3][0] not in cacher]
    return rendre(D, [p for p in PARTIES if p not in cacher], L=BASE[0], H=BASE[1])


# ---------------------------------------------------------------------------
# LA FICHE D'ANIMATION
# ---------------------------------------------------------------------------
CLE = 'dark_ganondara_d:96x120:normale'
NOM_JS = 'DARK_GANONDARA_D_HD'
SORTIE = 'dark_ganondara_d-hd-anim.donnees.js'
FLOTTANT = None
VARIANTE_PIECE = 'tete'
REDRESSER = {'tete': 6}

_D = {}


def _charger():
    if not _D:
        d, vis = B.charger(MOI, 'normale', {'crie': 'crie'})
        _D.update(dessin=d, visages=vis)
    return _D


def dessin():
    return _charger()['dessin']


VISAGES = _charger()['visages']
CONTOURS = B.contours(MOI, 'normale')

U = lambda p: (round(p[0] * 2, 1), round(p[1] * 2, 1))        # unités -> pixels du 96x120
EP_L, CO_L, MA_L = U(BRAS['B'][0]), U(BRAS['B'][1]), U(BRAS['B'][2])
EP_P, CO_P, MA_P = U(BRAS['A'][0]), U(BRAS['A'][1]), U(BRAS['A'][2])
avant_l = B.plus_pres((CO_L, MA_L), (EP_L, CO_L))
avant_p = B.plus_pres((CO_P, MA_P), (EP_P, CO_P))
GENOU = 97
TOUT = lambda x, y: True

PIECES = [
    ('cape',          'torse',        U((25.0, 21.0)), 'Cape',           TOUT),
    ('eventail',      'torse',        U((14.0, 22.0)), 'Eventail',       TOUT),
    ('cheveux',       'tete',         U((22.6, 11.0)), 'Cheveux',        TOUT),
    ('plume',         'tete',         U((23.2, 5.2)), 'Plume',           TOUT),
    ('bras_l_haut',   'torse',        EP_L,          'Bras lointain',   lambda x, y: not avant_l(x, y)),
    ('bras_l_avant',  'bras_l_haut',  CO_L,          'Bras lointain',   avant_l),
    ('sabre',         'bras_l_avant', MA_L,          'Sabre',           TOUT),
    ('cuisse_l',      'bassin',       U(JAMBE['B'][0]), 'Jambe lointaine', lambda x, y: y <= GENOU),
    ('tibia_l',       'cuisse_l',     U(JAMBE['B'][1]), 'Jambe lointaine', lambda x, y: y > GENOU),
    ('cuisse_p',      'bassin',       U(JAMBE['A'][0]), 'Jambe proche',    lambda x, y: y <= GENOU),
    ('tibia_p',       'cuisse_p',     U(JAMBE['A'][1]), 'Jambe proche',    lambda x, y: y > GENOU),
    ('basques',       'torse',        U((25.0, 41.0)), 'Basques',         TOUT),
    ('torse',         'bassin',       U((25.4, 41.0)), 'Corps',           TOUT),
    ('tete',          'torse',        U((28.0, 22.2)), 'Tete',            TOUT),
    ('bras_p_haut',   'torse',        EP_P,          'Bras proche',     lambda x, y: not avant_p(x, y)),
    ('bras_p_avant',  'bras_p_haut',  CO_P,          'Bras proche',     avant_p),
]
RACINE = ('bassin', U((25.4, 41.0)))
# sa traînée : le rouge du sabre
FANTOME = {'couleur': '#ff4050', 'force': .7, 'opacite': .36}

REPOS_BRAS = {'p': C.repos_bras(EP_P, CO_P, MA_P), 'l': C.repos_bras(EP_L, CO_L, MA_L)}
bras = C.outil_bras(REPOS_BRAS)
RP, RL = REPOS_BRAS['p'], REPOS_BRAS['l']
LAME0 = C.angle(*SABRE_PTS['lame'])


def lame(avant_ecran, vise):
    """L'angle de la pièce « sabre » pour que la lame pointe vers `vise` (à
    l'écran) quand l'avant-bras lointain pointe vers `avant_ecran`, corps droit."""
    return vise - LAME0 - (avant_ecran - RL[1])


def completer(pieces, devant):
    B.peindre_dessous(pieces, devant, dessin(), sans_devant('normale'),
                      (('Corps', 'torse'), ('Basques', 'basques'), ('Jambe proche', 'cuisse_p'),
                       ('Jambe proche', 'tibia_p'), ('Cheveux', 'cheveux'), ('Cape', 'cape'),
                       ('Éventail', 'eventail'), ('Tête', 'tete')),
                      lambda n: n.startswith('bras_p'))


def cache_permis(nom, devant):
    if nom in ('torse', 'tete', 'basques', 'cheveux', 'cape', 'eventail') and devant.startswith('bras_p'):
        return False
    if nom.startswith(('cuisse', 'tibia')) and devant in ('torse', 'basques', 'bras_p_avant', 'bras_p_haut'):
        return False
    if nom in ('sabre', 'cape', 'eventail') and devant.startswith(('cuisse', 'tibia', 'torse', 'basques')):
        return False
    return True


def vivant(nom, t):
    """La crinière et la plume qui traînent, la cape qui pèse."""
    s = math.sin(2 * math.pi * t)
    if nom.startswith('attente'): return {'cheveux': 3 * s, 'plume': 4 * math.sin(2 * math.pi * t + 1), 'cape': 1.5 * s}
    if nom.startswith('course'): return {'cheveux': 14 + 5 * math.sin(4 * math.pi * t), 'plume': 14, 'basques': 4 * s,
                                         'cape': 7 + 3 * math.sin(4 * math.pi * t)}
    if nom in ('dash', 'plongeon', 'dash_arriere'): return {'cheveux': 20, 'plume': 18, 'basques': -6, 'cape': 12}
    if nom == 'etourdi': return {'cheveux': 8 * s, 'plume': 12 * s, 'cape': 4 * s}
    return {'cheveux': 6, 'plume': 6, 'cape': 3}


def P(*morceaux, **champs):
    """Une pose : ses décalages sont écrits en pixels du 64x80, comme pour
    tous ; ici ils valent 1,5 pixel du 96x120."""
    for k in ('x', 'y'):
        if k in champs: champs[k] = champs[k] * 1.5
    if 'decal' in champs: champs['decal'] = {n: (a * 1.5, b * 1.5) for n, (a, b) in champs['decal'].items()}
    return C.pose(*morceaux, **champs)


REPOS = (bras('l', RL[0], RL[1]), bras('p', RP[0], RP[1]))


def rode(i):
    """L'image i (sur 8) de l'attente : il rôde sur place, voûté, la tête
    basse ; une grosse respiration (le dos qui se gonfle), les épaules qui
    roulent, le crochet qui se crispe devant lui, la pointe du sabre qui
    traîne et balance comme une queue."""
    t = i / 8
    s, c = math.sin(2 * math.pi * t), math.cos(2 * math.pi * t)
    gonfle = (1 - c) / 2
    return P({'torse': 6 + 2 * gonfle, 'tete': 2 - 3 * gonfle + 2 * s, 'sabre': 8 * s,
              'cuisse_p': 4, 'tibia_p': 5, 'cuisse_l': -4, 'tibia_l': 6},
             bras('p', 92 - 8 * gonfle, 28 - 26 * gonfle), bras('l', RL[0] - 4 * s, RL[1] - 6 * s),
             y=.8, sx=1 + .02 * gonfle, sy=1 - .01 * gonfle, decal={'tete': (.4, .6)})


ATTENTE = [(i / 8, rode(i)) for i in range(8)]

# Le lancer : le crochet levé haut puis ABATTU comme un marteau.
LANCER = [
    (0, P({'torse': -12, 'tete': -10, 'cuisse_p': -8, 'tibia_p': 8, 'cuisse_l': 12, 'sabre': 10},
          bras('p', -100, -130, -12), bras('l', 120, 130, -12), rot=-4, x=-2)),
    (.3, P({'torse': 18, 'tete': 6, 'cuisse_p': -30, 'tibia_p': 16, 'cuisse_l': 24, 'tibia_l': 12,
            'sabre': lame(150, 150)}, bras('p', 64, 70, 22), bras('l', 140, 150, 22), rot=6, x=3, y=1)),
    (.65, P({'torse': 16, 'tete': 4, 'cuisse_p': -28, 'tibia_p': 14, 'cuisse_l': 22, 'tibia_l': 10,
             'sabre': lame(146, 140)}, bras('p', 76, 88, 20), bras('l', 136, 146, 20), rot=5, x=3, y=1)),
    (1, P({}, *REPOS)),
]

# La charge : la garde basse du samouraï, sabre armé derrière l'épaule, crochet pointé.
CHARGE = [
    (0, P({}, *REPOS)),
    (1, P({'torse': 8, 'tete': -4, 'cuisse_p': 14, 'tibia_p': 22, 'cuisse_l': -24, 'tibia_l': 34,
           'sabre': lame(-150, -112)}, bras('l', -120, -150, 8), bras('p', 14, -6, 8), rot=2, y=5, sx=1.05, sy=.94)),
]

# Le dash : la ruée d'épaule, tête baissée, la cape derrière.
DASH = [
    (0, P({'torse': 8, 'cuisse_p': -10, 'tibia_p': 20, 'cuisse_l': -4, 'tibia_l': 16},
          bras('l', 110, 120, 8), bras('p', 60, 30, 8), y=2, sx=1.05, sy=.94)),
    (.25, P({'torse': 20, 'tete': -10, 'cuisse_p': -44, 'tibia_p': 46, 'cuisse_l': 32, 'tibia_l': 26,
             'sabre': lame(160, 168)}, bras('l', 150, 160, 26), bras('p', 40, 10, 26), rot=12, x=5, y=1)),
    (.6, P({'torse': 18, 'tete': -10, 'cuisse_p': -38, 'tibia_p': 40, 'cuisse_l': 28, 'tibia_l': 22,
            'sabre': lame(156, 164)}, bras('l', 146, 156, 24), bras('p', 44, 14, 24), rot=11, x=6)),
    (1, P({'torse': 5}, *REPOS, rot=3, x=2)),
]

ANIMS, TENIR = C.standard(bras, tenir=bras('p', 30, -30), jambes=.9, vivant=vivant, dash=DASH, attente=ATTENTE,
                          lancer=LANCER, charge=CHARGE, tete_course=-4)
_vus = set(id(q) for _, q in ATTENTE + LANCER + CHARGE + DASH)
for _n in ('attente_tenir', 'course', 'course_tenir', 'dash_arriere', 'plongeon', 'a_terre', 'etourdi'):
    for _, _q in ANIMS[_n]['cles']:
        if id(_q) in _vus: continue
        _vus.add(id(_q))
        if _n == 'attente_tenir': continue                      # copies des poses déjà passées au 96
        for _k in ('x', 'y'):
            if _k in _q: _q[_k] = _q[_k] * 1.5
        if _q.get('decal'): _q['decal'] = {n: (a * 1.5, b * 1.5) for n, (a, b) in _q['decal'].items()}
ANIMS['attente']['duree'] = ANIMS['attente_tenir']['duree'] = 2.6
ANIMS['lancer']['images'] = [0, .15, .32, .7]
ANIMS['attente']['tete'] = [(0, 'normale')]
ANIMS['lancer']['tete'] = [(.1, 'crie'), (.8, 'normale')]
ANIMS['charge']['tete'] = [(0, 'normale'), (.5, 'crie')]
ANIMS['dash']['tete'] = [(0, 'crie')]


def disque_dans(nom):
    """Le disque pend au CROCHET."""
    return 'bras_p_avant', U((14.4, 45.2)), 0


AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous'),
          ('lancer', 'pas_dessous'), ('attente', 'pas_dessous')]
