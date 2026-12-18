# -*- coding: utf-8 -*-
# DARK GANONDARA NOIRE HD — PROPOSITION E « le Seigneur des abysses » (18/12/2026).
# Deuxième tour, d'après ses retours sur A (crinière, barbe, tricorne à plume,
# armure de A gardés ; visage vert, cape du seigneur noir, plus badass, et le
# ninja légendaire bien reconnaissable).
# APERÇU : pas encore enregistré dans persos-hd.js. Dessin ET fiche
# d'animation complètes (lu par hd_anim.py), son squelette à lui.
# Ici le SEIGNEUR NOIR et le ROI DU DÉSERT dominent (création originale en
# parodie, aucun logo) ; la silhouette est haute, droite, le menton levé — il
# vous regarde de haut :
#   - l'IMMENSE CAPE noire doublée de violet, au haut col dressé ;
#   - le MANTEAU ROUGE de capitaine de A ouvert sur une CUIRASSE noir et or
#     ciselée, la gemme violette, le boîtier de voyants ; les basques en plaques ;
#   - le visage VERT-DE-GRIS, le gros nez busqué, les sourcils roux ;
#   - le ninja légendaire : la longue CRINIÈRE noire hérissée jusqu'aux reins,
#     la MÈCHE sur l'œil, les YEUX ROUGES À MOTIF, l'ÉPAULIÈRE de plaques rouge
#     et la grande FAUX de guerre portée dans le dos, la lame au-dessus du
#     tricorne ;
#   - la BARBE noire et la grimace trouée, le TRICORNE à plume, le CROCHET ;
#   - le SABRE LASER rouge tenu pointe en bas.
# Deux visages : « normale » (le regard d'en haut) et « rage » (la gueule
# ouverte, les yeux qui flambent).
# Ses gestes (à lui) :
#   - à l'attente il RESPIRE, lent et énorme, se grandit encore, et le
#     crochet levé devant la poitrine serre une gorge invisible ;
#   - le lancer : la POUSSÉE, le crochet ramené à l'épaule puis jeté devant,
#     la cape qui gonfle ;
#   - la charge : le SALUT, sabre dressé droit devant le visage ;
#   - le dash : il GLISSE sans faire un pas, la cape tirée en arrière.
import sys, math
import hd_anim_commun as C
import hd_bestiaire as B
from hd_formes import Dessin, ton, ellipse_pts, membre, rendre
from hd_anim_dark_ganondara import (ruban, botte_pirate, crochet, sabre_laser, boitier, tri_or,
                                    NOIR, CRIN, ROUGE, ROUGE_LOIN, OR, VIOLET, VIOLET_NOIR, ACIER, SABRE)

MOI = sys.modules[__name__]

# ---------------------------------------------------------------------------
# LE DESSIN
# ---------------------------------------------------------------------------
VERT = ('#c8d4a8', '#8c9a6e', '#6c7a52', '#4a563a', '#1a2010')       # la peau vert-de-gris
BOIS = ('#6a5a50', '#2e2420', '#221a16', '#16100e', '#060404')       # le manche de la faux

MAT = {
    'cape': ton(*NOIR, seuils=(.26, .58, .86), groupe='cape'),
    'doublure': ton(*VIOLET, seuils=(.3, .6, .86), groupe='cape'),
    'manche': ton(*BOIS, separe=False),
    'faux': ton(*ACIER, seuils=(.3, .6, .86), groupe='faux'),
    'cheveux': ton(*CRIN, seuils=(.26, .58, .86), groupe='cheveux'),
    'plume': ton(*VIOLET, seuils=(.26, .58, .86), groupe='plume'),
    'brasB': ton(*ROUGE_LOIN, seuils=(.3, .6, .86), groupe='brasB'),
    'revB': ton(*OR, seuils=(.3, .6, .86), groupe='revB'),
    'gant': ton(*NOIR, seuils=(.3, .62, .88), groupe='gant'),
    'garde': ton(*ACIER, seuils=(.3, .6, .86), groupe='garde'),
    'sabre': ton(*SABRE, separe=False),
    'jambeB': ton(*NOIR, seuils=(.3, .6, .86), groupe='jambeB'),
    'botteB': ton(*NOIR, seuils=(.3, .62, .88), groupe='botteB'),
    'jambeA': ton(*NOIR, seuils=(.28, .58, .86), groupe='jambeA'),
    'botteA': ton(*NOIR, seuils=(.3, .62, .88), groupe='botteA'),
    'basque': ton(*ROUGE, seuils=(.24, .56, .84), groupe='basque'),
    'manteau': ton(*ROUGE, seuils=(.24, .56, .84), groupe='manteau'),
    'cuirasse': ton(*VIOLET_NOIR, seuils=(.24, .56, .84), groupe='cuirasse'),
    'or': ton(*OR, separe=False),
    'gemme': ton(*VIOLET, separe=False),
    'boitier': ton(ACIER[1], ACIER[3], ACIER[3], ACIER[4], ACIER[4], separe=False),
    'voyant': ton(SABRE[2], '#40e070', '#4aa0ff', SABRE[3], OR[1], separe=False),
    'ceinture': ton(*NOIR, seuils=(.3, .62, .88), groupe='ceinture'),
    'col': ton(*NOIR, seuils=(.3, .6, .86), groupe='col'),
    'visage': ton(*VERT, seuils=(.22, .58, .86), groupe='visage'),
    'barbe': ton(*CRIN, seuils=(.3, .6, .86), groupe='barbe'),
    'meche': ton(*CRIN, seuils=(.3, .6, .86), groupe='meche'),
    'roux': ton('#ffb070', '#e0582a', '#b83e18', '#7e2a10', '#2e0e04', separe=False),
    'oeil': ton('#ffb0a0', SABRE[2], SABRE[4], '#0a0808', '#0a0808', separe=False),
    'dent': ton('#ffffff', '#f2eee0', '#cfc8b0', '#8a8270', '#2a2620', separe=False),
    'gueule': ton('#6a2020', '#3a0c10', '#240608', '#140204', '#060000', separe=False),
    'chapeau': ton(*NOIR, seuils=(.24, .56, .84), groupe='chapeau'),
    'brasA': ton(*ROUGE, seuils=(.28, .6, .86), groupe='brasA'),
    'revA': ton(*OR, seuils=(.3, .6, .86), groupe='revA'),
    'sode': ton(*ROUGE, seuils=(.26, .58, .86), groupe='sode'),
    'lacet': ton(*NOIR, separe=False),
    'crochet': ton(*ACIER, seuils=(.3, .6, .86), groupe='crochet'),
}

POSES = {'normale': dict(visage='normale'), 'rage': dict(visage='rage')}

BRAS = {'B': [(34.8, 24.2), (37.8, 31.0), (37.8, 37.4)],
        'A': [(15.0, 24.4), (12.2, 31.2), (12.8, 37.6)]}
JAMBE = {'B': [(28.8, 41.4), (30.4, 49.2), (31.2, 55.4)],
         'A': [(21.4, 41.6), (20.0, 49.4), (19.2, 55.6)]}
TETE = (27.8, 14.2)
CROCHET = [(12.8, 38.8), (12.8, 41.8), (13.2, 44.0), (15.2, 45.4), (17.4, 44.4), (18.0, 42.2), (17.0, 40.6)]
SABRE_PTS = {'garde': [(37.8, 35.4), (37.8, 40.8)], 'lame': [(37.8, 41.4), (37.8, 56.6)]}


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


def formes(nom='normale'):
    P = POSES[nom]
    rage = P['visage'] == 'rage'
    D = Dessin(MAT)

    # ---- l'immense cape noire doublée de violet, et son haut col dressé
    D.calque('Cape', 'Cape')
    bas = [(44.2, 58.8), (41.0, 56.8), (38.0, 59.4), (33.6, 57.2), (29.0, 59.6), (24.0, 57.4), (19.0, 59.6),
           (14.4, 57.4), (9.6, 59.6), (5.6, 57.2), (1.6, 59.4)]
    D.poly([(14.4, 19.6), (35.0, 19.4), (39.8, 27.6), (42.6, 44.0)] + bas + [(3.8, 44.0), (8.4, 28.6)], 'cape')
    D.poly([(8.4, 28.6), (11.2, 29.4), (7.8, 44.0), (5.6, 57.2), (1.6, 59.4), (3.8, 44.0)], 'doublure')
    D.poly([(39.8, 27.6), (42.6, 44.0), (44.2, 58.8), (41.8, 57.4), (40.4, 44.0), (38.4, 30.0)], 'doublure')
    for (a, b) in (((11.0, 33.0), (9.4, 56.6)), ((35.6, 36.0), (38.0, 56.0))):
        D.trait([a, b], .5, 'cape:deep')
    D.trait([(10.2, 31.0), (6.0, 52.0)], .6, 'cape:hi')
    D.poly([(31.6, 21.2), (37.4, 11.6), (40.2, 12.6), (37.8, 21.6)], 'col')                 # le haut col
    D.poly([(32.6, 20.8), (37.4, 12.8), (38.4, 13.2), (35.4, 21.0)], 'doublure')

    # ---- la grande faux de guerre dans le dos, la lame au-dessus du tricorne
    D.calque('Faux', 'Faux')
    D.trait([(7.0, 54.6), (35.4, 2.0)], 1.1, 'manche')
    D.trait([(7.4, 53.6), (9.6, 49.6)], 1.4, 'or:shade')                                      # la virole du bas
    D.poly([(34.0, 1.2), (36.4, .2), (40.6, .6), (43.8, 3.0), (44.8, 7.6), (42.8, 5.0), (39.6, 3.0), (35.6, 3.0)],
           'faux')
    D.trait([(36.4, .6), (40.6, 1.0), (43.6, 3.4), (44.6, 7.0)], .4, 'faux:hi')
    D.trait([(35.6, 3.0), (39.6, 3.0), (42.8, 5.0)], .4, 'sabre:shade')                      # le fil rougi
    D.rect(33.4, 1.0, 36.2, 3.6, 'or:shade')

    # ---- la longue crinière noire hérissée, jusqu'aux reins
    D.calque('Cheveux', 'Cheveux')
    D.poly([(23.4, 8.0), (16.0, 9.0), (10.6, 8.6), (13.8, 11.6), (6.2, 13.0), (11.4, 15.6), (4.2, 19.6),
            (10.2, 21.0), (4.2, 26.6), (10.2, 27.0), (5.4, 33.0), (11.4, 32.0), (7.6, 38.6), (13.0, 36.2),
            (11.0, 43.0), (15.4, 38.6), (16.6, 44.4), (18.8, 37.0), (21.0, 30.0), (22.8, 22.0), (23.8, 13.0)],
           'cheveux')
    for (a, b) in (((19.2, 11.0), (8.6, 15.0)), ((19.6, 15.0), (7.0, 22.4)), ((20.0, 20.0), (7.6, 29.0)),
                   ((20.4, 25.0), (9.6, 35.4)), ((20.6, 29.0), (13.6, 40.0))):
        D.trait([a, b], .45, 'cheveux:shade')
    for (a, b) in (((18.8, 10.0), (11.8, 11.6)), ((18.0, 15.2), (8.8, 19.2)), ((17.8, 21.0), (8.6, 26.6))):
        D.trait([a, b], .5, 'cheveux:hi')

    D.calque('Plume', 'Plume')
    ruban(D, [(22.4, 4.4), (18.2, 1.8), (13.0, 1.4), (8.8, 3.4), (6.2, 7.0)], (1.6, 3.4, 3.8, 3.0, 1.2), 'plume')
    for (x, y) in ((16.0, 1.0), (12.0, 1.2), (9.4, 2.6)):
        D.trait([(x, y + 1.2), (x - 1.4, y - .2)], .4, 'plume:deep')

    # ---- le bras lointain : manche rouge, revers d'or, gant noir, sabre pointe en bas
    D.calque('Bras lointain', 'Bras lointain')
    membre(D, BRAS['B'], (6.4, 5.8), 'brasB')
    D.trait([(35.8, 26.2), (37.2, 29.6)], .5, 'brasB:hi')
    D.poly([(34.8, 33.6), (40.8, 33.4), (40.6, 37.2), (35.0, 37.6)], 'revB')
    D.trait([(35.2, 35.4), (40.4, 35.2)], .4, 'revB:deep')
    D.poly(ellipse_pts(37.8, 38.6, 2.4, 2.2), 'gant')
    D.calque('Sabre', 'Sabre')
    sabre_laser(D, SABRE_PTS['garde'], SABRE_PTS['lame'], 'garde', 'sabre')
    D.poly(ellipse_pts(38.0, 38.8, 1.8, 1.4), 'gant')

    D.calque('Jambe lointaine', 'Jambe lointaine')
    membre(D, JAMBE['B'], (6.6, 5.4), 'jambeB')
    botte_pirate(D, 31.2, 57.8, 'botteB')
    D.calque('Jambe proche', 'Jambe proche')
    membre(D, JAMBE['A'], (7.0, 5.8), 'jambeA')
    botte_pirate(D, 19.2, 58.0, 'botteA')

    # ---- les basques de A : plaques laquées rouges rivetées d'or
    D.calque('Basques', 'Basques')
    D.poly([(15.2, 40.2), (24.4, 40.4), (23.8, 48.0), (19.8, 48.4), (16.0, 51.0), (12.6, 52.6), (13.4, 46.0)],
           'basque')
    D.poly([(30.8, 40.2), (36.6, 40.0), (37.4, 46.0), (36.2, 48.4), (32.6, 47.6), (31.2, 44.6)], 'basque')
    for y in (43.0, 45.8):
        D.trait([(13.6, y), (24.0, y + .2)], .45, 'basque:deep')
        D.trait([(31.0, y + .2), (36.8, y)], .45, 'basque:deep')
        for x in (16.4, 19.6, 22.6, 33.0, 35.6):
            D.rect(x - .3, y - 1.4, x + .3, y - .9, 'or:hi')
    D.trait([(15.0, 41.0), (23.8, 41.2)], .5, 'basque:hi')
    D.trait([(13.0, 52.2), (16.0, 50.6), (19.8, 48.2), (23.6, 47.8)], .55, 'or:base')
    D.trait([(32.6, 47.4), (36.2, 48.2)], .55, 'or:base')

    # ---- le corps : le manteau rouge ouvert sur la cuirasse noir et or
    D.calque('Corps', 'Corps')
    D.poly([(13.4, 23.2), (19.0, 21.0), (32.0, 20.8), (37.2, 22.8), (37.0, 30.0), (36.2, 41.0), (15.2, 41.2),
            (14.4, 32.0)], 'manteau')
    D.poly([(21.4, 21.2), (31.8, 21.0), (33.0, 30.0), (32.0, 40.8), (21.8, 41.0), (20.8, 30.0)], 'cuirasse')
    D.poly([(22.0, 22.0), (27.4, 21.6), (27.6, 26.0), (22.6, 27.0)], 'cuirasse:hi')
    # les ciselures d'or : le bord du plastron, les arcs des pectoraux, la gemme
    D.trait([(21.2, 21.4), (20.8, 30.0), (21.8, 40.8)], .6, 'or:base')
    D.trait([(31.8, 21.2), (32.8, 30.0), (31.8, 40.6)], .6, 'or:shade')
    D.trait([(21.8, 29.6), (24.4, 27.4), (26.8, 28.8)], .45, 'or:shade')
    D.trait([(27.2, 28.8), (29.8, 27.2), (32.4, 29.4)], .45, 'or:shade')
    D.poly(ellipse_pts(26.8, 32.4, 1.7, 2.1), 'or:shade')
    D.poly(ellipse_pts(26.8, 32.4, 1.1, 1.5), 'gemme:base')
    D.rect(26.4, 31.4, 26.8, 31.9, 'gemme:hi')
    for y in (25.4, 29.6, 33.8):
        D.poly(ellipse_pts(19.2, y, .75, .75, 10), 'or:base')
    D.poly([(14.6, 25.0), (17.6, 23.0), (18.4, 33.0), (16.0, 38.0)], 'manteau:hi')
    D.poly([(34.4, 24.0), (37.0, 23.4), (36.2, 40.6), (33.8, 40.8)], 'manteau:shade')
    boitier(D, 23.4, 35.0)
    D.poly([(15.0, 38.6), (36.4, 38.2), (36.6, 41.6), (15.0, 42.0)], 'ceinture')
    D.trait([(15.2, 39.0), (36.2, 38.6)], .4, 'ceinture:hi')
    D.rect(25.0, 38.4, 29.2, 41.8, 'or:base')
    D.rect(25.8, 39.2, 28.4, 41.0, 'ceinture:deep')

    # ---- la tête levée : visage vert-de-gris, barbe noire, mèche sur l'œil, tricorne
    D.calque('Tête', 'Tête')
    cx, cy = TETE
    D.rect(24.8, 18.6, 30.6, 22.4, 'visage:shade')
    D.poly(ellipse_pts(cx, cy, 6.6, 7.0), 'visage')
    D.poly([(cx - 5.4, cy + 1.0), (cx + 6.6, cy + .6), (cx + 6.2, cy + 6.4), (cx + 2.0, cy + 8.2),
            (cx - 4.4, cy + 6.4)], 'visage')                                                   # la mâchoire carrée
    D.poly(ellipse_pts(cx - 5.8, cy + 1.0, 1.4, 2.2), 'visage:shade')
    D.poly([(cx + 4.0, cy - 1.0), (cx + 8.0, cy + 2.4), (cx + 7.6, cy + 3.8), (cx + 4.6, cy + 3.6)], 'visage')
    D.trait([(cx + 5.2, cy + .4), (cx + 7.6, cy + 2.6)], .5, 'visage:hi')
    D.poly(ellipse_pts(cx - 2.4, cy - 1.6, 2.0, 1.4), 'visage:hi')
    D.poly([(cx - 4.0, cy - 3.4), (cx + 6.4, cy - 3.6), (cx + 6.4, cy - 1.8), (cx - 3.6, cy - 1.6)], 'visage:shade')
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
    bx, by = round((cx + .2) * 2), round((cy + 6.4) * 2)
    if rage:
        D.motif(96, bx - 1, by - 1, ["  kkkkkkkk",
                                     " kddkdkddDk",
                                     " kgggggggk",
                                     " kgggggggk",
                                     " kkddkdDkk",
                                     "   kkkkkk"], cles)
    else:
        D.motif(96, bx, by, ["k        k",
                             " kddkdkddk",
                             "  kkkkkkk"], cles)
    ex, ey = round((cx - .6) * 2), round((cy - 1.2) * 2)
    D.motif(96, ex - 3, ey - 3, ["FFff        ", " FFFfff     ", "    FFFF    "], cles)
    if rage:
        D.motif(96, ex - 2, ey - 1, ["SnnnnnS",
                                     "SnhRRRn",
                                     "SnRnnRn",
                                     " SnRRnS"], cles)
    else:
        D.motif(96, ex - 2, ey - 1, ["SSnnnnS",
                                     "SnRhRRn",
                                     "SnRnnRn",
                                     " SnRRnS"], cles)
    D.motif(96, ex + 6, ey - 2, ["fFF", "FF"], cles)
    # la mèche qui barre l'autre œil
    D.poly([(cx + 1.0, cy - 5.6), (cx + 7.2, cy - 5.8), (cx + 6.6, cy - 1.6), (cx + 7.0, cy + 1.8),
            (cx + 5.4, cy + .2), (cx + 5.0, cy + 5.0), (cx + 3.8, cy + 1.4), (cx + 2.6, cy + 3.8),
            (cx + 2.2, cy - .6)], 'meche')
    D.trait([(cx + 2.8, cy - 5.0), (cx + 3.2, cy + 2.0)], .5, 'meche:hi')
    D.trait([(cx + 5.0, cy - 5.0), (cx + 5.6, cy + .4)], .45, 'meche:hi')
    tricorne(D)

    # ---- le bras proche : manche rouge, épaulière de plaques frangée d'or, crochet
    D.calque('Bras proche', 'Bras proche')
    membre(D, BRAS['A'], (6.6, 6.0), 'brasA')
    D.trait([(14.2, 27.0), (12.8, 30.4)], .5, 'brasA:hi')
    D.poly([(9.6, 33.8), (15.8, 33.6), (15.8, 37.4), (9.8, 37.6)], 'revA')
    D.trait([(10.0, 35.6), (15.4, 35.4)], .4, 'revA:deep')
    D.poly([(9.6, 22.0), (18.8, 20.6), (20.0, 23.0), (18.6, 28.0), (10.6, 29.0), (9.0, 25.6)], 'sode')
    for y in (24.2, 26.6):
        D.trait([(9.2, y), (19.6, y - .8)], .5, 'sode:deep')
        for x in (12.4, 15.6):
            D.rect(x - .3, y - 1.1, x + .3, y - .2, 'lacet:base')
    D.trait([(9.8, 22.0), (18.6, 20.8)], .55, 'or:base')
    for x in (11.0, 13.0, 15.0, 17.0):
        D.trait([(x, 28.6), (x - .2, 30.4)], .5, 'or:shade')
    crochet(D, CROCHET, 'crochet', 'revA')
    return D


PARTIES = ['Cape', 'Faux', 'Cheveux', 'Plume', 'Bras lointain', 'Sabre', 'Jambe lointaine', 'Jambe proche',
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
CLE = 'dark_ganondara_e:96x120:normale'
NOM_JS = 'DARK_GANONDARA_E_HD'
SORTIE = 'dark_ganondara_e-hd-anim.donnees.js'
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
    ('cape',          'torse',        U((25.0, 20.6)), 'Cape',           TOUT),
    ('faux',          'torse',        U((22.0, 26.0)), 'Faux',           TOUT),
    ('cheveux',       'tete',         U((22.0, 10.0)), 'Cheveux',        TOUT),
    ('plume',         'tete',         U((22.4, 4.4)), 'Plume',           TOUT),
    ('bras_l_haut',   'torse',        EP_L,          'Bras lointain',   lambda x, y: not avant_l(x, y)),
    ('bras_l_avant',  'bras_l_haut',  CO_L,          'Bras lointain',   avant_l),
    ('sabre',         'bras_l_avant', MA_L,          'Sabre',           TOUT),
    ('cuisse_l',      'bassin',       U(JAMBE['B'][0]), 'Jambe lointaine', lambda x, y: y <= GENOU),
    ('tibia_l',       'cuisse_l',     U(JAMBE['B'][1]), 'Jambe lointaine', lambda x, y: y > GENOU),
    ('cuisse_p',      'bassin',       U(JAMBE['A'][0]), 'Jambe proche',    lambda x, y: y <= GENOU),
    ('tibia_p',       'cuisse_p',     U(JAMBE['A'][1]), 'Jambe proche',    lambda x, y: y > GENOU),
    ('basques',       'torse',        U((25.0, 40.6)), 'Basques',         TOUT),
    ('torse',         'bassin',       U((25.6, 41.0)), 'Corps',           TOUT),
    ('tete',          'torse',        U((27.4, 21.4)), 'Tete',            TOUT),
    ('bras_p_haut',   'torse',        EP_P,          'Bras proche',     lambda x, y: not avant_p(x, y)),
    ('bras_p_avant',  'bras_p_haut',  CO_P,          'Bras proche',     avant_p),
]
RACINE = ('bassin', U((25.6, 41.0)))
# sa traînée : le violet de la doublure
FANTOME = {'couleur': '#9a4ad8', 'force': .7, 'opacite': .36}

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
                       ('Jambe proche', 'tibia_p'), ('Cheveux', 'cheveux'), ('Cape', 'cape'), ('Faux', 'faux'),
                       ('Tête', 'tete')),
                      lambda n: n.startswith('bras_p'))


def cache_permis(nom, devant):
    if nom in ('torse', 'tete', 'basques', 'cheveux', 'cape', 'faux') and devant.startswith('bras_p'):
        return False
    if nom.startswith(('cuisse', 'tibia')) and devant in ('torse', 'basques', 'bras_p_avant', 'bras_p_haut'):
        return False
    if nom in ('sabre', 'cape', 'faux') and devant.startswith(('cuisse', 'tibia', 'torse', 'basques')):
        return False
    return True


def vivant(nom, t):
    """La cape qui pèse et traîne, la crinière et la plume qui flottent."""
    s = math.sin(2 * math.pi * t)
    if nom.startswith('attente'): return {'cape': 1.5 * s, 'cheveux': 3 * s, 'plume': 4 * math.sin(2 * math.pi * t + 1)}
    if nom.startswith('course'): return {'cape': 7 + 3 * math.sin(4 * math.pi * t), 'cheveux': 12, 'plume': 12,
                                         'basques': 4 * s}
    if nom in ('dash', 'dash_arriere'): return {'cape': 13, 'cheveux': 18, 'plume': 16, 'basques': -5}
    if nom == 'plongeon': return {'cape': 8, 'cheveux': 14, 'plume': 12}
    if nom == 'etourdi': return {'cape': 4 * s, 'cheveux': 8 * s, 'plume': 10 * s}
    return {'cape': 3, 'cheveux': 5, 'plume': 5}


def P(*morceaux, **champs):
    """Une pose : ses décalages sont écrits en pixels du 64x80, comme pour
    tous ; ici ils valent 1,5 pixel du 96x120."""
    for k in ('x', 'y'):
        if k in champs: champs[k] = champs[k] * 1.5
    if 'decal' in champs: champs['decal'] = {n: (a * 1.5, b * 1.5) for n, (a, b) in champs['decal'].items()}
    return C.pose(*morceaux, **champs)


REPOS = (bras('l', RL[0], RL[1]), bras('p', RP[0], RP[1]))


def souffle(i):
    """L'image i (sur 8) de l'attente : une seule respiration, lente et
    énorme — il se grandit (le menton levé, le torse qui monte), redescend ;
    le crochet levé devant lui se serre sur une gorge invisible."""
    t = i / 8
    c = (1 - math.cos(2 * math.pi * t)) / 2              # 0 -> 1 (inspire) -> 0
    return P({'torse': -3 - 2 * c, 'tete': -4 - 4 * c, 'sabre': 0,
              'cuisse_p': -1, 'tibia_p': 2, 'cuisse_l': 2},
             bras('p', 52 - 8 * c, -4 - 14 * c), bras('l', RL[0] - 2 * c, RL[1]),
             y=-.6 * c, sx=1 + .02 * c, sy=1 + .025 * c, decal={'tete': (0, -.6 * c)})


ATTENTE = [(i / 8, souffle(i)) for i in range(8)]

# Le lancer : la POUSSÉE, le crochet ramené à l'épaule puis jeté devant.
LANCER = [
    (0, P({'torse': -10, 'tete': -6, 'cuisse_p': -6, 'tibia_p': 6, 'cuisse_l': 10, 'cape': -4},
          bras('p', 150, -140, -10), bras('l', RL[0] + 10, RL[1] + 10, -10), rot=-3, x=-2)),
    (.3, P({'torse': 10, 'tete': 4, 'cuisse_p': -22, 'tibia_p': 12, 'cuisse_l': 18, 'tibia_l': 8, 'cape': 9},
           bras('p', 30, 10, 14), bras('l', 110, 120, 14), rot=4, x=3)),
    (.65, P({'torse': 8, 'tete': 2, 'cuisse_p': -20, 'tibia_p': 10, 'cuisse_l': 16, 'tibia_l': 6, 'cape': 7},
            bras('p', 40, 22, 12), bras('l', 106, 116, 12), rot=4, x=3)),
    (1, P({}, *REPOS)),
]

# La charge : le SALUT, le sabre dressé droit devant le visage, la cape refermée.
CHARGE = [
    (0, P({}, *REPOS)),
    (1, P({'torse': -3, 'tete': -4, 'cuisse_p': -8, 'tibia_p': 10, 'cuisse_l': 8, 'tibia_l': 6, 'cape': -4,
           'sabre': lame(-90, -92)}, bras('l', 70, -90, -3), bras('p', 120, 96, -3), y=1, sx=.97, sy=1.02)),
]

# Le dash : il GLISSE sans faire un pas, la cape tirée en arrière, le sabre traîné.
DASH = [
    (0, P({'torse': 2, 'cuisse_p': -4, 'tibia_p': 6, 'cuisse_l': 4, 'tibia_l': 2},
          bras('l', 100, 110, 2), bras('p', 40, 20, 2), y=1, sx=1.03, sy=.97)),
    (.25, P({'torse': 4, 'tete': -4, 'cuisse_p': -6, 'tibia_p': 4, 'cuisse_l': 6, 'tibia_l': 2,
             'sabre': lame(150, 165)}, bras('l', 140, 150, 8), bras('p', 16, 0, 8), rot=6, x=6, y=-1)),
    (.6, P({'torse': 4, 'tete': -4, 'cuisse_p': -6, 'tibia_p': 4, 'cuisse_l': 6, 'tibia_l': 2,
            'sabre': lame(146, 160)}, bras('l', 136, 146, 8), bras('p', 18, 2, 8), rot=5, x=7)),
    (1, P({'torse': 2}, *REPOS, rot=2, x=2)),
]

ANIMS, TENIR = C.standard(bras, tenir=bras('p', 30, -30), jambes=.8, vivant=vivant, dash=DASH, attente=ATTENTE,
                          lancer=LANCER, charge=CHARGE, tete_course=-3)
_vus = set(id(q) for _, q in ATTENTE + LANCER + CHARGE + DASH)
for _n in ('attente_tenir', 'course', 'course_tenir', 'dash_arriere', 'plongeon', 'a_terre', 'etourdi'):
    for _, _q in ANIMS[_n]['cles']:
        if id(_q) in _vus: continue
        _vus.add(id(_q))
        if _n == 'attente_tenir': continue                      # copies des poses déjà passées au 96
        for _k in ('x', 'y'):
            if _k in _q: _q[_k] = _q[_k] * 1.5
        if _q.get('decal'): _q['decal'] = {n: (a * 1.5, b * 1.5) for n, (a, b) in _q['decal'].items()}
ANIMS['attente']['duree'] = ANIMS['attente_tenir']['duree'] = 3.0          # la respiration est lente
ANIMS['lancer']['images'] = [0, .15, .32, .7]
ANIMS['attente']['tete'] = [(0, 'normale')]
ANIMS['lancer']['tete'] = [(.1, 'rage'), (.8, 'normale')]
ANIMS['charge']['tete'] = [(0, 'normale'), (.6, 'rage')]
ANIMS['dash']['tete'] = [(0, 'normale')]


def disque_dans(nom):
    """Le disque pend au CROCHET."""
    return 'bras_p_avant', U((15.2, 45.2)), 0


AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous'),
          ('lancer', 'pas_dessous'), ('attente', 'pas_dessous')]
