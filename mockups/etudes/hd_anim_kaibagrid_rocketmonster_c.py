# -*- coding: utf-8 -*-
# KAIBAGRID ROCKETMONSTER HD — PROPOSITION C « le chasseur en peau de bête » (18/12/2026).
# Chapitre 9, le DRESSEUR de monstres de l'Hydre d'Umbra (salle : la
# ménagerie). APERÇU SEULEMENT : pas enregistré dans persos-hd.js, pas
# exporté. Création originale en parodie (aucun vrai logo). Ici le CHASSEUR
# DE MONSTRES passe devant :
#   - le CHASSEUR : l'armure faite de MORCEAUX DE MONSTRES (plaques de
#     chitine violet-noir, côtes d'os, piquants), le CASQUE-CRÂNE d'une bête,
#     sa mâchoire de dents en visière et ses deux cornes ; l'ÉNORME ÉPÉE-
#     COUPERET d'os et de chitine posée sur l'épaule (le geste du chasseur
#     qui attend son gibier) ; la roulade en guise de dash ;
#   - le DUELLISTE : le manteau BLANC jeté sur les épaules en CAPE, col haut
#     dressé, manches vides qui pendent, pans au vent ; le DISQUE DE DUEL
#     devenu bouclier rond au bras lointain ;
#   - l'ÉQUIPE DE VOYOUS : le tablier blanc frappé du logo d'Umbra (le
#     parapluie violet à l'œil) qui pend sur l'armure, les longs GANTS et les
#     BOTTES noirs ; la bandoulière de CAGE-BALLES en travers du torse ;
#   - le GARDE-CHASSE GÉANT : la carrure, la BARBE brune hirsute qui déborde
#     du casque, le gros nez, les petits yeux noirs.
# Parti pris : silhouette en DIAGONALE, hérissée (cornes, piquants, la lame
# qui monte derrière l'épaule) ; palette sombre de chitine violet-noir et
# d'os, la cape blanche en contraste.
# Dessiné en 96 x 120 (repère 48 x 60, sol en y = 60).
# Deux visages : « normale » (le sourire carnassier du chasseur) et « rage »
# (les dents serrées, les yeux écarquillés : l'attaque chargée).
# Ses gestes (à lui) :
#   - à l'attente il FAIT REBONDIR la lame sur son épaule, lourde, en rythme ;
#   - le lancer : le COUP DE MASSUE, la lame levée au-dessus de la tête puis
#     abattue droit devant, le dos qui plonge ;
#   - la charge : l'ATTAQUE CHARGÉE, accroupi, la lame tenue haut derrière ;
#   - le dash : la ROULADE du chasseur, en boule, un tour complet.
import sys, math
import hd_anim_commun as C
import hd_bestiaire as B
from hd_formes import Dessin, ton, ellipse_pts, membre, rendre

MOI = sys.modules[__name__]

# ---------------------------------------------------------------------------
# LE DESSIN
# ---------------------------------------------------------------------------
CAPE = ('#ffffff', '#eceff8', '#c4c8dc', '#8a8ea8', '#34364c')
CHITINE = ('#a888cc', '#4c3072', '#3a245a', '#28163e', '#0c0614')
CHITINE_LOIN = ('#8e70b0', '#402862', '#301e4c', '#221232', '#09040f')
NOIR = ('#6a6478', '#2a2632', '#1e1b24', '#141218', '#050407')
VIOLET = ('#e6b4ff', '#9a4ad8', '#7430b0', '#4e1c80', '#1e0838')
OR = ('#fff2a8', '#e8b830', '#b88418', '#7a5408', '#2e1e02')
PEAU = ('#ffd8b4', '#e6a47c', '#c47c5c', '#92563c', '#381c0e')
CRIN = ('#9a6a48', '#523222', '#3e2618', '#2a1a10', '#0a0503')
OS = ('#fffbe8', '#e6dcc0', '#c2b496', '#8a7c60', '#2e2618')

MAT = {
    'cape': ton(*CAPE, seuils=(.24, .56, .84), groupe='cape'),
    'doublure': ton(*VIOLET, seuils=(.3, .6, .86), groupe='cape'),
    'crin': ton(*CRIN, seuils=(.26, .58, .86), groupe='crin'),
    'brasB': ton(*CHITINE_LOIN, seuils=(.3, .6, .86), groupe='brasB'),
    'gantB': ton(*NOIR, seuils=(.3, .6, .86), groupe='gantB'),
    'bouclier': ton(*OS, seuils=(.3, .6, .86), groupe='bouclier'),
    'ecran': ton('#d8ffe0', '#5aff8a', '#2ac060', '#0e6a2e', '#04200c', separe=False),
    'jambeB': ton(*CHITINE_LOIN, seuils=(.3, .6, .86), groupe='jambeB'),
    'botteB': ton(*NOIR, seuils=(.3, .62, .88), groupe='botteB'),
    'jambeA': ton(*CHITINE, seuils=(.28, .58, .86), groupe='jambeA'),
    'botteA': ton(*NOIR, seuils=(.3, .62, .88), groupe='botteA'),
    'greve': ton(*OS, seuils=(.3, .6, .86), separe=False),
    'armure': ton(*CHITINE, seuils=(.22, .54, .84), groupe='armure'),
    'cote': ton(*OS, seuils=(.3, .6, .86), groupe='armure'),
    'tablier': ton(*CAPE, seuils=(.26, .58, .86), groupe='tablier'),
    'ceinture': ton(*NOIR, seuils=(.3, .62, .88), groupe='ceinture'),
    'or': ton(*OR, separe=False),
    'umbra': ton(*VIOLET, separe=False),
    'cage': ton(*VIOLET, seuils=(.2, .5, .8), groupe='cage'),
    'cageb': ton(*CAPE, seuils=(.3, .6, .86), groupe='cage'),
    'barbe': ton(*CRIN, seuils=(.3, .6, .86), groupe='barbe'),
    'peau': ton(*PEAU, seuils=(.24, .6, .86), groupe='peau'),
    'crane': ton(*OS, seuils=(.24, .56, .84), groupe='crane'),
    'oeil': ton('#5a5a6a', '#0a0a10', '#0a0a10', '#0a0a10', '#000000', separe=False),
    'blanc': ton('#ffffff', '#ffffff', '#e8e8f0', '#c0c0d0', '#404050', separe=False),
    'bouche': ton('#c04a4a', '#5a1414', '#3a0a0a', '#220404', '#000000', separe=False),
    'brasA': ton(*CHITINE, seuils=(.28, .6, .86), groupe='brasA'),
    'gantA': ton(*NOIR, seuils=(.28, .6, .86), groupe='gantA'),
    'epaule': ton(*CHITINE, seuils=(.2, .5, .82), groupe='epaule'),
    'lame': ton(*CHITINE, seuils=(.26, .58, .86), groupe='lame'),
    'fil': ton(*OS, seuils=(.3, .6, .86), groupe='lame'),
    'poignee': ton(*NOIR, seuils=(.3, .6, .86), groupe='poignee'),
}

POSES = {'normale': dict(visage='normale'), 'rage': dict(visage='rage')}

BRAS = {'B': [(35.2, 23.4), (37.8, 31.0), (38.8, 37.6)],
        'A': [(15.6, 23.6), (12.2, 31.2), (16.8, 26.6)]}
JAMBE = {'B': [(29.6, 41.0), (31.6, 48.8), (32.6, 55.4)],
         'A': [(20.8, 41.2), (18.8, 49.0), (17.8, 55.6)]}
TETE = (28.4, 13.4)
POIGNEE = [(18.0, 29.6), (15.6, 23.8)]           # la poignée de l'épée, du pommeau à la garde


def logo_umbra(D, x, y, k=1.0):
    """Le logo d'Umbra (pas un vrai logo) : le parapluie violet à bord
    festonné, l'œil au centre de la toile, le manche en double hélice."""
    pts = [(x - 3.8 * k, y)] + [(x - 3.8 * k * math.cos(math.radians(a)), y - 2.8 * k * math.sin(math.radians(a)))
                                for a in range(0, 181, 15)]
    D.poly(pts, 'umbra:base')
    D.poly([(x - 3.4 * k, y - .4 * k), (x - 1.0 * k, y - 2.6 * k), (x - .2 * k, y - 2.4 * k), (x - 2.4 * k, y - .4 * k)],
           'umbra:shade')
    for i in range(4):
        cx = x - 2.85 * k + 1.9 * k * i
        D.poly(ellipse_pts(cx, y + .05, .55 * k, .45 * k, 8), 'umbra:deep')
    D.poly(ellipse_pts(x, y - 1.3 * k, 1.5 * k, .8 * k, 12), 'blanc:base')
    D.poly(ellipse_pts(x + .1 * k, y - 1.3 * k, .55 * k, .6 * k, 8), 'oeil:base')
    for j in range(6):
        yy = y + .3 * k + j * .6 * k
        o = .5 * k * math.sin(j * 1.3)
        D.rect(x + o - .25, yy, x + o + .25, yy + .45, 'umbra:hi')
        D.rect(x - o - .25, yy, x - o + .25, yy + .45, 'umbra:deep')
    D.trait([(x, y + 3.8 * k), (x - .9 * k, y + 4.0 * k), (x - 1.1 * k, y + 3.2 * k)], .5, 'umbra:deep')


def cage_balle(D, x, y, r):
    """Une cage-balle de la bandoulière : haut violet, bas blanc, barreaux."""
    D.poly(ellipse_pts(x, y, r, r, 20), 'cageb')
    D.poly([(x - r * math.cos(math.radians(a)), y - r * math.sin(math.radians(a))) for a in range(0, 181, 15)], 'cage')
    for dx in (-.5, .5):
        D.trait([(x + dx * r, y - r * .8), (x + dx * r, y - .1)], .3, 'cage:deep')
    D.trait([(x - r, y), (x + r, y)], .6, 'ceinture:base')
    D.poly(ellipse_pts(x, y, .6, .6, 8), 'cageb:hi')


def botte(D, x, y, m):
    """La botte noire, la grève d'os sur le tibia."""
    D.poly([(x - 3.4, y - 7.0), (x + 3.0, y - 7.2), (x + 3.2, y - 2.6), (x + 6.6, y - 1.2), (x + 6.8, y + 1.8),
            (x - 3.6, y + 1.8)], m)
    D.trait([(x - 2.6, y - 6.4), (x - 2.4, y - 1.0)], .6, m + ':hi')
    D.rect(x - 3.6, y + 1.0, x + 6.8, y + 1.8, m + ':deep')
    D.poly([(x - 1.0, y - 12.6), (x + 3.4, y - 12.0), (x + 3.0, y - 4.6), (x + .8, y - 3.0), (x - 1.4, y - 5.6)],
           'greve:base')                                                                   # la grève d'os
    D.trait([(x - .4, y - 12.0), (x - .6, y - 6.0)], .45, 'greve:hi')
    D.poly([(x + 3.2, y - 10.4), (x + 5.4, y - 11.4), (x + 3.4, y - 8.4)], 'greve:shade')  # le piquant


def formes(nom='normale'):
    P = POSES[nom]
    D = Dessin(MAT)

    # ---- la cape blanche (le manteau jeté sur les épaules), son col haut,
    #      la manche vide qui pend derrière, les pans au vent
    D.calque('Manteau', 'Manteau')
    D.poly([(21.0, 19.6), (14.0, 21.0), (9.6, 29.0), (5.6, 39.0), (2.2, 48.0), (1.2, 54.0), (4.8, 52.0),
            (4.6, 57.4), (8.2, 54.0), (9.6, 58.0), (12.6, 54.2), (15.0, 56.6), (16.6, 48.0), (18.0, 36.0)], 'cape')
    D.poly([(5.6, 39.0), (2.2, 48.0), (1.2, 54.0), (4.8, 52.0), (4.6, 57.4), (6.8, 54.6), (8.0, 45.0),
            (10.0, 37.0)], 'doublure')
    for (a, b) in (((12.0, 30.0), (8.6, 52.4)), ((15.2, 34.0), (13.0, 54.0))):
        D.trait([a, b], .45, 'cape:shade')
    D.trait([(13.6, 23.0), (9.0, 33.0)], .6, 'cape:hi')
    D.trait([(12.8, 24.0), (11.0, 32.0), (11.4, 40.0)], 3.4, 'cape:shade')               # la manche vide
    D.poly([(9.4, 39.0), (13.2, 39.4), (13.0, 41.4), (9.4, 41.0)], 'doublure')
    D.poly([(17.8, 22.0), (16.4, 12.6), (17.6, 7.0), (20.6, 9.6), (22.4, 16.4), (23.0, 21.4)], 'cape')
    D.poly([(18.6, 21.0), (17.8, 12.8), (18.4, 9.0), (20.0, 10.8), (21.4, 16.6), (21.8, 21.0)], 'doublure')

    # ---- le bras lointain : chitine, gant, le disque de duel en bouclier
    D.calque('Bras lointain', 'Bras lointain')
    membre(D, BRAS['B'], (6.2, 5.4), 'brasB')
    D.trait(BRAS['B'][1:], 4.8, 'gantB')
    D.poly(ellipse_pts(39.0, 38.6, 2.5, 2.3), 'gantB')
    D.poly([(38.6, 33.4), (42.8, 35.0), (44.6, 43.8), (42.6, 44.6), (40.0, 39.0)], 'bouclier')   # la lame à cartes
    for k in range(3):
        y0 = 37.0 + 2.2 * k
        D.rect(41.6 + .4 * k, y0, 43.0 + .4 * k, y0 + 1.4, 'bouclier:deep')
    D.poly(ellipse_pts(39.4, 32.2, 4.0, 4.0, 24), 'or:shade')                             # le bouclier rond
    D.poly(ellipse_pts(39.4, 32.2, 3.3, 3.3, 22), 'bouclier')
    D.poly(ellipse_pts(39.4, 32.2, 1.9, 1.9, 16), 'umbra:shade')
    D.rect(38.2, 31.6, 40.6, 32.8, 'ecran')
    D.rect(38.6, 31.8, 39.0, 32.2, 'ecran:hi')
    D.trait([(37.0, 29.2), (38.6, 28.8)], .5, 'bouclier:hi')

    D.calque('Jambe lointaine', 'Jambe lointaine')
    membre(D, JAMBE['B'], (7.0, 6.0), 'jambeB')
    botte(D, 32.6, 57.8, 'botteB')
    D.calque('Jambe proche', 'Jambe proche')
    membre(D, JAMBE['A'], (7.4, 6.4), 'jambeA')
    D.trait([(18.4, 43.0), (17.8, 47.0)], .5, 'jambeA:hi')
    botte(D, 17.8, 58.0, 'botteA')

    # ---- le corps : la cuirasse de chitine aux côtes d'os, la bandoulière
    #      de cage-balles, la ceinture, le tablier blanc au logo d'Umbra
    D.calque('Corps', 'Corps')
    D.poly([(14.4, 21.0), (35.6, 20.8), (38.4, 28.0), (38.0, 35.0), (36.4, 41.6), (15.0, 42.0), (13.0, 33.0),
            (13.4, 26.0)], 'armure')
    for k in range(4):                                                                     # les côtes d'os
        y = 26.6 + 3.0 * k
        D.trait([(17.0 + .6 * k, y), (22.0, y - 1.2), (27.0, y - .6), (35.4 - .4 * k, y + .8)], .8, 'cote')
    D.trait([(15.0, 22.0), (35.0, 21.8)], .6, 'armure:hi')
    D.poly([(33.6, 22.0), (35.6, 21.6), (38.4, 28.0), (38.0, 35.0), (36.4, 41.2), (34.6, 41.2)], 'armure:shade')
    D.trait([(16.0, 21.4), (36.6, 38.4)], 2.0, 'ceinture')                                  # la bandoulière
    D.trait([(16.4, 21.0), (36.8, 37.8)], .4, 'ceinture:hi')
    for t in (.3, .5, .7, .9):
        cage_balle(D, 16.0 + 20.6 * t, 21.4 + 17.0 * t + 1.6, 1.7)
    D.poly([(14.0, 38.2), (37.6, 37.8), (37.0, 41.8), (14.6, 42.2)], 'ceinture')
    D.trait([(14.2, 38.6), (37.4, 38.2)], .4, 'ceinture:hi')
    D.poly([(21.0, 41.0), (35.0, 40.6), (34.4, 50.0), (31.0, 53.0), (28.0, 51.0), (25.0, 53.2), (21.6, 50.4)],
           'tablier')
    D.trait([(21.2, 41.4), (34.8, 41.0)], .5, 'tablier:shade')
    logo_umbra(D, 28.0, 46.0, .95)

    # ---- la tête : la crinière qui s'échappe, le visage, la barbe, le
    #      casque-crâne (la mâchoire de dents en visière, les deux cornes)
    D.calque('Tête', 'Tête')
    cx, cy = TETE
    D.poly([(cx - 6.0, cy - 4.0), (cx - 9.6, cy - 1.0), (cx - 11.4, cy + 4.6), (cx - 9.0, cy + 3.6),
            (cx - 9.8, cy + 8.0), (cx - 6.4, cy + 5.6), (cx - 5.6, cy + 9.0), (cx - 3.0, cy + 3.0)], 'crin')
    D.trait([(cx - 6.6, cy - 1.6), (cx - 9.6, cy + 4.0)], .45, 'crin:shade')
    D.poly(ellipse_pts(cx + .8, cy + .8, 5.2, 5.2), 'peau')
    D.poly(ellipse_pts(cx - 2.8, cy + 1.4, 1.3, 1.8, 10), 'peau:shade')                    # l'oreille
    D.poly([(cx - 3.6, cy + 2.0), (cx - 1.4, cy + 3.8), (cx + 2.4, cy + 4.4), (cx + 4.4, cy + 3.2),
            (cx + 7.2, cy + 3.6), (cx + 7.2, cy + 7.0), (cx + 5.6, cy + 10.0), (cx + 4.0, cy + 12.0),
            (cx + 2.4, cy + 10.4), (cx + .8, cy + 13.0), (cx - 1.0, cy + 10.4), (cx - 2.8, cy + 11.4),
            (cx - 3.2, cy + 8.0), (cx - 4.6, cy + 6.0)], 'barbe')
    for k in range(4):
        D.trait([(cx - 2.2 + 2.0 * k, cy + 6.4), (cx - 1.8 + 1.7 * k, cy + 10.4)], .4, 'barbe:shade')
    D.trait([(cx - 3.0, cy + 4.6), (cx - 3.0, cy + 8.0)], .5, 'barbe:hi')
    D.poly(ellipse_pts(cx + 6.4, cy + 1.8, 1.8, 1.6, 14), 'peau')                         # le gros nez
    D.poly(ellipse_pts(cx + 6.0, cy + 1.2, .7, .5, 8), 'peau:hi')
    # le casque-crâne : le dôme, le museau en visière, la rangée de dents
    D.poly([(cx - 6.4, cy - 2.6), (cx - 5.0, cy - 7.4), (cx - .6, cy - 9.6), (cx + 4.6, cy - 9.0),
            (cx + 8.6, cy - 6.4), (cx + 10.4, cy - 3.6), (cx + 9.2, cy - 2.2), (cx + 4.0, cy - 2.4),
            (cx - 2.0, cy - 1.8)], 'crane')
    for x in range(0, 6):                                                                  # les dents en visière
        xx = cx - 1.4 + 1.8 * x
        D.poly([(xx - .7, cy - 2.6), (xx + .7, cy - 2.6), (xx + .1, cy - .6 - .3 * (x % 2))], 'crane:hi')
    D.trait([(cx - 2.0, cy - 2.2), (cx + 9.2, cy - 2.4)], .5, 'crane:deep')
    D.poly(ellipse_pts(cx + 2.6, cy - 6.0, 1.6, 1.0, 12), 'crane:out')                      # l'orbite de la bête
    D.poly(ellipse_pts(cx + 2.8, cy - 6.0, .8, .5, 8), 'umbra:hi')
    D.trait([(cx + 5.6, cy - 4.6), (cx + 8.6, cy - 4.2)], .4, 'crane:deep')                  # la narine
    D.trait([(cx - 3.4, cy - 7.0), (cx + 2.0, cy - 8.8)], .6, 'crane:hi')
    # les deux cornes qui partent en arrière puis remontent
    D.poly([(cx - 4.6, cy - 6.6), (cx - 9.0, cy - 8.0), (cx - 11.4, cy - 11.2), (cx - 9.2, cy - 10.4),
            (cx - 7.2, cy - 9.8), (cx - 2.6, cy - 8.8)], 'crane')
    D.poly([(cx - 1.0, cy - 9.2), (cx - 3.4, cy - 11.8), (cx - 3.2, cy - 13.4), (cx - 1.4, cy - 11.6),
            (cx + 1.6, cy - 9.8)], 'crane')
    D.trait([(cx - 9.4, cy - 9.2), (cx - 6.6, cy - 8.0)], .45, 'crane:shade')
    ex, ey = round(cx * 2), round(cy * 2)
    k = {'k': 'oeil', 'w': 'blanc', 'b': 'crin:deep', 's': 'peau:shade', 'S': 'peau:deep', 'r': 'bouche',
         'R': 'bouche:hi', 't': 'blanc', 'T': 'blanc:shade'}
    if P['visage'] == 'rage':
        D.motif(96, ex + 2, ey - 1, ["bbb    bbb",
                                     "  bb  bb  ",
                                     " wwk   wk ",
                                     " wkk   kk ",
                                     "  s    s  "], k)
        D.motif(96, ex + 4, ey + 7, ["SSSSSSS",
                                     "TtTtTtT",
                                     "rrrrrrr",
                                     "TtTtTtT",
                                     " SSSSS "], k)
    else:
        D.motif(96, ex + 2, ey - 1, ["bb      bb",
                                     "  bbb bbb ",
                                     "  kw   kw ",
                                     "  kk   kk ",
                                     "   s    s "], k)
        D.motif(96, ex + 4, ey + 7, ["S     S",
                                     "STtTtS ",
                                     " rrrr  ",
                                     "  SS   "], k)

    # ---- le bras proche : l'épaulière à piquants, la chitine, le gant noir
    D.calque('Bras proche', 'Bras proche')
    membre(D, BRAS['A'], (6.6, 5.6), 'brasA')
    D.trait(BRAS['A'][1:], 5.0, 'gantA')
    D.trait([(13.0, 30.0), (16.0, 27.6)], .5, 'gantA:hi')
    D.poly([(9.0, 21.6), (13.4, 19.0), (19.6, 19.4), (21.2, 23.0), (19.4, 27.0), (12.6, 28.0), (8.4, 25.0)],
           'epaule')
    for (x, h) in ((10.4, 4.4), (14.0, 5.6), (17.6, 4.0)):
        D.poly([(x - 1.4, 20.2), (x - .8, 19.8 - h), (x + 1.4, 19.6)], 'epaule')
    D.poly([(9.6, 24.6), (20.0, 23.6), (19.4, 25.6), (10.0, 26.4)], 'cote')               # le liseré d'os

    # ---- l'énorme épée-couperet posée sur l'épaule (elle suit la main)
    D.calque('Arme', 'Arme')
    D.poly([(16.4, 23.0), (12.2, 24.6), (1.6, 6.0), (2.6, 1.2), (6.6, 2.0), (19.0, 21.4)], 'lame')
    D.poly([(6.6, 2.0), (8.0, 2.8), (20.2, 21.0), (19.0, 21.4)], 'fil')                   # le fil d'os
    for t in (.15, .3, .45, .6, .75):                                                     # les dents de scie
        x, y = 7.6 + (19.6 - 7.6) * t, 2.6 + (21.2 - 2.6) * t
        D.poly([(x, y), (x + 2.0, y - .6), (x + 1.0, y + 1.4)], 'fil')
    D.trait([(5.0, 4.6), (14.6, 21.0)], .6, 'umbra:base')                                  # la veine qui luit
    D.trait([(5.2, 4.2), (9.0, 10.6)], .4, 'umbra:hi')
    D.poly(ellipse_pts(13.4, 19.4, 1.3, 1.0, 10), 'blanc:base')                           # l'œil de la bête
    D.poly(ellipse_pts(13.6, 19.4, .5, .6, 8), 'oeil:base')
    D.poly([(11.0, 23.6), (15.4, 21.4), (19.4, 22.0), (17.6, 24.6), (14.0, 25.4)], 'crane')  # la garde-mâchoire
    D.trait(POIGNEE, 1.7, 'poignee')
    D.poly(ellipse_pts(18.2, 30.0, 1.1, 1.1, 10), 'crane')                                # le pommeau
    D.poly(ellipse_pts(16.8, 26.6, 2.3, 2.1), 'gantA')                                    # le poing serré
    D.trait([(15.4, 25.8), (18.0, 25.4)], .4, 'gantA:hi')
    return D


PARTIES = ['Manteau', 'Bras lointain', 'Jambe lointaine', 'Jambe proche', 'Corps', 'Tête', 'Bras proche', 'Arme']
DEVANT = ('Bras proche', 'Arme')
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
CLE = 'kaibagrid_rocketmonster_c:96x120:normale'
NOM_JS = 'KAIBAGRID_ROCKETMONSTER_C_HD'
SORTIE = 'kaibagrid_rocketmonster_c-hd-anim.donnees.js'
FLOTTANT = None
VARIANTE_PIECE = 'tete'
REDRESSER = {'tete': 6}

_D = {}


def _charger():
    if not _D:
        d, vis = B.charger(MOI, 'normale', {'rage': 'rage'})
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
GENOU = 98
TOUT = lambda x, y: True

PIECES = [
    ('manteau',       'torse',        U((19.0, 21.0)), 'Manteau',         TOUT),
    ('bras_l_haut',   'torse',        EP_L,          'Bras lointain',   lambda x, y: not avant_l(x, y)),
    ('bras_l_avant',  'bras_l_haut',  CO_L,          'Bras lointain',   avant_l),
    ('cuisse_l',      'bassin',       U(JAMBE['B'][0]), 'Jambe lointaine', lambda x, y: y <= GENOU),
    ('tibia_l',       'cuisse_l',     U(JAMBE['B'][1]), 'Jambe lointaine', lambda x, y: y > GENOU),
    ('cuisse_p',      'bassin',       U(JAMBE['A'][0]), 'Jambe proche',    lambda x, y: y <= GENOU),
    ('tibia_p',       'cuisse_p',     U(JAMBE['A'][1]), 'Jambe proche',    lambda x, y: y > GENOU),
    ('torse',         'bassin',       U((25.6, 41.0)), 'Corps',           TOUT),
    ('tete',          'torse',        U((28.4, 21.0)), 'Tete',            TOUT),
    ('bras_p_haut',   'torse',        EP_P,          'Bras proche',     lambda x, y: not avant_p(x, y)),
    ('bras_p_avant',  'bras_p_haut',  CO_P,          'Bras proche',     avant_p),
    ('arme',          'bras_p_avant', MA_P,          'Arme',            TOUT),
]
RACINE = ('bassin', U((25.6, 41.0)))
# sa traînée : le violet de la chitine
FANTOME = {'couleur': '#7430b0', 'force': .7, 'opacite': .36}

REPOS_BRAS = {'p': C.repos_bras(EP_P, CO_P, MA_P), 'l': C.repos_bras(EP_L, CO_L, MA_L)}
bras = C.outil_bras(REPOS_BRAS)
RP, RL = REPOS_BRAS['p'], REPOS_BRAS['l']


def completer(pieces, devant):
    B.peindre_dessous(pieces, devant, dessin(), sans_devant('normale'),
                      (('Corps', 'torse'), ('Manteau', 'manteau'), ('Tête', 'tete'), ('Jambe proche', 'cuisse_p')),
                      lambda n: n.startswith('bras_p') or n == 'arme')


def cache_permis(nom, devant):
    if nom in ('torse', 'tete', 'manteau') and (devant.startswith('bras_p') or devant == 'arme'): return False
    if nom.startswith(('cuisse', 'tibia')) and devant in ('torse', 'bras_p_avant', 'bras_p_haut', 'arme'):
        return False
    if nom == 'manteau' and devant.startswith(('cuisse', 'tibia', 'torse', 'bras_l')): return False
    if nom.startswith('bras_p') and devant == 'arme': return False
    return True


def vivant(nom, t):
    """La cape qui claque derrière."""
    s = math.sin(2 * math.pi * t)
    if nom.startswith('attente'): return {'manteau': 3 * math.sin(4 * math.pi * t)}
    if nom.startswith('course'): return {'manteau': 14 + 4 * math.sin(4 * math.pi * t)}
    if nom in ('dash_arriere',): return {'manteau': 22}
    if nom == 'plongeon': return {'manteau': -8}
    if nom == 'etourdi': return {'manteau': 6 * s}
    return {'manteau': 5}


def P(*morceaux, **champs):
    """Une pose : ses décalages sont écrits en pixels du 64x80, comme pour
    tous ; ici ils valent 1,5 pixel du 96x120."""
    for k in ('x', 'y'):
        if k in champs: champs[k] = champs[k] * 1.5
    if 'decal' in champs: champs['decal'] = {n: (a * 1.5, b * 1.5) for n, (a, b) in champs['decal'].items()}
    return C.pose(*morceaux, **champs)


REPOS = (bras('l', RL[0], RL[1]), bras('p', RP[0], RP[1]))


def rebond(i):
    """L'image i (sur 8) de l'attente : la lame soulevée de l'épaule puis
    retombée, lourde, deux fois par tour ; le corps qui encaisse le choc."""
    t = i / 8
    u = abs(math.sin(2 * math.pi * t))                   # 0 au choc, 1 en haut
    choc = 1 - u
    return P({'torse': .8 * choc, 'tete': -2 * u, 'cuisse_p': -2 * choc, 'tibia_p': 3 * choc,
              'cuisse_l': 2 * choc, 'tibia_l': 2 * choc, 'arme': -8 * u},
             bras('p', RP[0] - 6 * u, RP[1] - 10 * u), bras('l', RL[0] + 2 * choc, RL[1] + 3 * choc),
             y=.6 * choc, sx=1 + .015 * choc, sy=1 - .02 * choc)


ATTENTE = [(i / 8, rebond(i)) for i in range(8)]

# Le lancer : le COUP DE MASSUE, la lame levée au-dessus de la tête puis
# abattue droit devant, le dos qui plonge.
LANCER = [
    (0, P({'torse': -10, 'tete': -6, 'cuisse_p': -4, 'tibia_p': 6, 'cuisse_l': 10, 'arme': 30, 'manteau': -6},
          bras('p', -100, -150, -10), bras('l', 60, 20, -10), rot=-4, x=-2, y=-1)),
    (.3, P({'torse': 16, 'tete': 6, 'cuisse_p': -30, 'tibia_p': 20, 'cuisse_l': 24, 'tibia_l': 10, 'arme': 60,
            'manteau': 14}, bras('p', 40, 50, 18), bras('l', 110, 100, 18), rot=8, x=4, y=2)),
    (.65, P({'torse': 14, 'tete': 5, 'cuisse_p': -28, 'tibia_p': 18, 'cuisse_l': 22, 'tibia_l': 8, 'arme': 56,
             'manteau': 10}, bras('p', 50, 60, 16), bras('l', 106, 96, 16), rot=7, x=4, y=2)),
    (1, P({}, *REPOS)),
]

# La charge : l'ATTAQUE CHARGÉE, accroupi, la lame tenue haut derrière.
CHARGE = [
    (0, P({}, *REPOS)),
    (1, P({'torse': -4, 'tete': 4, 'cuisse_p': -30, 'tibia_p': 40, 'cuisse_l': 20, 'tibia_l': 30, 'arme': -20,
           'manteau': 8}, bras('p', -130, -160, -4), bras('l', 40, -10, -4), rot=2, y=5, sx=1.04, sy=.95)),
]

# Le dash : la ROULADE du chasseur, en boule, un tour complet.
_BOULE = {'torse': 20, 'tete': 20, 'cuisse_p': -90, 'tibia_p': 120, 'cuisse_l': -80, 'tibia_l': 110, 'manteau': 30}
DASH = [
    (0, P({'torse': 10, 'tete': 10, 'cuisse_p': -30, 'tibia_p': 40, 'cuisse_l': -10, 'tibia_l': 30},
          bras('l', 100, 60, 10), *REPOS[1:], y=3, sx=1.05, sy=.95)),
    (.25, P(_BOULE, bras('l', 60, -20, 20), bras('p', 60, -40, 20), rot=120, x=5, y=6)),
    (.55, P(_BOULE, bras('l', 60, -20, 20), bras('p', 60, -40, 20), rot=250, x=9, y=6)),
    (.8, P({'torse': 10, 'tete': 6, 'cuisse_p': -40, 'tibia_p': 60, 'cuisse_l': -20, 'tibia_l': 50},
           bras('l', 80, 40, 10), *REPOS[1:], rot=350, x=10, y=3)),
    (1, P({'torse': 3}, *REPOS, rot=360, x=10)),
]

ANIMS, TENIR = C.standard(bras, tenir=bras('l', 40, -10), jambes=.85, vivant=vivant, dash=DASH, attente=ATTENTE,
                          lancer=LANCER, charge=CHARGE, tete_course=-3,
                          bras_course=lambda s, corps: (bras('p', RP[0] + 6 * s, RP[1], corps),
                                                        bras('l', 95 - 36 * s, 62 - 46 * s, corps)))
_vus = set(id(q) for _, q in ATTENTE + LANCER + CHARGE + DASH)
for _n in ('attente_tenir', 'course', 'course_tenir', 'dash_arriere', 'plongeon', 'a_terre', 'etourdi'):
    for _, _q in ANIMS[_n]['cles']:
        if id(_q) in _vus: continue
        _vus.add(id(_q))
        if _n == 'attente_tenir': continue                      # copies des poses déjà passées au 96
        for _k in ('x', 'y'):
            if _k in _q: _q[_k] = _q[_k] * 1.5
        if _q.get('decal'): _q['decal'] = {n: (a * 1.5, b * 1.5) for n, (a, b) in _q['decal'].items()}
ANIMS['attente']['duree'] = ANIMS['attente_tenir']['duree'] = 2.4
ANIMS['lancer']['images'] = [0, .15, .32, .7]
ANIMS['dash']['images'] = [0, .15, .3, .45, .6, .8]
ANIMS['attente']['tete'] = [(0, 'normale')]
ANIMS['lancer']['tete'] = [(.1, 'rage'), (.8, 'normale')]
ANIMS['charge']['tete'] = [(0, 'normale'), (.4, 'rage')]
ANIMS['dash']['tete'] = [(0, 'normale')]


def disque_dans(nom):
    return 'bras_l_avant', MA_L, 2


AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous'),
          ('lancer', 'pas_dessous'), ('attente', 'pas_dessous')]
