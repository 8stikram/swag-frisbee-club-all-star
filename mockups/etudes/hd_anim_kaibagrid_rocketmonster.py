# -*- coding: utf-8 -*-
# KAIBAGRID ROCKETMONSTER HD — PROPOSITION A « le duelliste en blanc » (18/12/2026).
# Chapitre 9, le DRESSEUR de monstres de l'Hydre d'Umbra (salle : la
# ménagerie). APERÇU SEULEMENT : pas enregistré dans persos-hd.js, pas
# exporté. Création originale en parodie (aucun vrai logo) :
#   - le DUELLISTE ARROGANT d'abord : le long manteau BLANC à col haut dressé
#     derrière la nuque, les pans qui claquent derrière lui, doublés de
#     violet, les agrafes d'or ; le DISQUE DE DUEL sur l'avant-bras lointain
#     (le compteur rond et la lame à cartes) ; les sourcils hautains, le
#     rictus en coin ;
#   - l'ÉQUIPE DE VOYOUS : l'uniforme blanc, le GRAND SYMBOLE sur la
#     poitrine remplacé par le logo d'Umbra (le parapluie violet à l'œil, au
#     manche en hélice), les longs GANTS et les BOTTES noirs ; sa devise
#     ridicule, il la déclame bras levé (la charge) ;
#   - le GARDE-CHASSE GÉANT : la carrure énorme, la crinière et la BARBE
#     brun-noir hirsutes, le gros nez rond, les petits yeux noirs brillants ;
#   - le CHASSEUR DE MONSTRES : l'épaulière taillée dans un crâne de bête
#     (corne comprise) et l'immense ÉPÉE D'OS en travers du dos.
#   Il tient une CAGE-BALLE (moitié violette, moitié blanche, barreaux, deux
#   yeux de monstre qui luisent dedans) ; trois autres pendent à sa ceinture.
# Parti pris : silhouette en TOUR, haute et droite, toute en blanc ; le
# manteau fait la forme (les pans au vent derrière) ; palette blanc, noir,
# violet d'Umbra, or ; l'os et le brun de la barbe en seuls tons chauds.
# Dessiné en 96 x 120 (repère 48 x 60, sol en y = 60).
# Deux visages : « normale » (le rictus hautain) et « rire » (le grand rire
# de duelliste, les yeux fermés, la bouche grande ouverte dans la barbe).
# Ses gestes (à lui) :
#   - à l'attente il TOISE : le menton qui monte, le torse qui gonfle, le
#     disque de duel levé d'un cran, les pans du manteau qui claquent ;
#   - le lancer : il DÉGAINE comme on pioche une carte, le bras qui part de
#     derrière l'épaule et jette la cage-balle à plat, d'un revers ;
#   - la charge : la DEVISE, le poing levé au ciel, le disque en travers du
#     torse, la tête renversée dans un grand rire ;
#   - le dash : il GLISSE droit comme un roi, penché, les pans à l'horizontale.
import sys, math
import hd_anim_commun as C
import hd_bestiaire as B
from hd_formes import Dessin, ton, ellipse_pts, membre, rendre

MOI = sys.modules[__name__]

# ---------------------------------------------------------------------------
# LE DESSIN
# ---------------------------------------------------------------------------
MANTEAU = ('#ffffff', '#eceff8', '#c4c8dc', '#8a8ea8', '#34364c')
MANTEAU_LOIN = ('#f4f6fc', '#d8dcea', '#b0b4ca', '#7a7e98', '#2a2c40')
UNIF = ('#ffffff', '#f6f4f2', '#d6d2d4', '#9e98a6', '#3a3646')
NOIR = ('#6a6478', '#2a2632', '#1e1b24', '#141218', '#050407')
VIOLET = ('#e6b4ff', '#9a4ad8', '#7430b0', '#4e1c80', '#1e0838')
OR = ('#fff2a8', '#e8b830', '#b88418', '#7a5408', '#2e1e02')
PEAU = ('#ffdcbc', '#eaaa82', '#c88262', '#965a40', '#3a1e10')
CRIN = ('#8a6a52', '#46301f', '#342318', '#231710', '#090403')
OS = ('#fffbe8', '#e6dcc0', '#c2b496', '#8a7c60', '#2e2618')
CHITINE = ('#a888cc', '#4c3072', '#3a245a', '#28163e', '#0c0614')

MAT = {
    'manteau': ton(*MANTEAU_LOIN, seuils=(.24, .56, .84), groupe='manteau'),
    'doublure': ton(*VIOLET, seuils=(.3, .6, .86), groupe='manteau'),
    'lame': ton(*CHITINE, seuils=(.3, .6, .86), groupe='lame'),
    'osl': ton(*OS, seuils=(.3, .6, .86), groupe='lame'),
    'poignee': ton(*NOIR, seuils=(.3, .6, .86), groupe='poignee'),
    'brasB': ton(*MANTEAU_LOIN, seuils=(.3, .6, .86), groupe='brasB'),
    'gantB': ton(*NOIR, seuils=(.3, .6, .86), groupe='gantB'),
    'disque': ton('#e8eaf2', '#a4a8b8', '#7a7e90', '#4e5060', '#16161e', seuils=(.3, .6, .86), groupe='disque'),
    'ecran': ton('#d8ffe0', '#5aff8a', '#2ac060', '#0e6a2e', '#04200c', separe=False),
    'jambeB': ton(*UNIF, seuils=(.3, .6, .86), groupe='jambeB'),
    'botteB': ton(*NOIR, seuils=(.3, .62, .88), groupe='botteB'),
    'jambeA': ton(*UNIF, seuils=(.28, .58, .86), groupe='jambeA'),
    'botteA': ton(*NOIR, seuils=(.3, .62, .88), groupe='botteA'),
    'pan': ton(*MANTEAU, seuils=(.24, .56, .84), groupe='pan'),
    'unif': ton(*UNIF, seuils=(.24, .56, .84), groupe='unif'),
    'maillot': ton(*NOIR, seuils=(.3, .6, .86), groupe='unif'),
    'ceinture': ton(*NOIR, seuils=(.3, .62, .88), groupe='ceinture'),
    'or': ton(*OR, separe=False),
    'umbra': ton(*VIOLET, separe=False),
    'cage': ton(*VIOLET, seuils=(.2, .5, .8), groupe='cage'),
    'cageb': ton('#ffffff', '#f2f2f8', '#c8c8d8', '#8a8aa0', '#2a2a3a', seuils=(.3, .6, .86), groupe='cage'),
    'lueur': ton('#ffffd0', '#d8ff40', '#90e020', '#3a7a0a', '#102a02', separe=False),
    'crin': ton(*CRIN, seuils=(.26, .58, .86), groupe='crin'),
    'barbe': ton(*CRIN, seuils=(.3, .6, .86), groupe='barbe'),
    'peau': ton(*PEAU, seuils=(.24, .6, .86), groupe='peau'),
    'oeil': ton('#5a5a6a', '#0a0a10', '#0a0a10', '#0a0a10', '#000000', separe=False),
    'blanc': ton('#ffffff', '#ffffff', '#e8e8f0', '#c0c0d0', '#404050', separe=False),
    'bouche': ton('#c04a4a', '#5a1414', '#3a0a0a', '#220404', '#000000', separe=False),
    'col': ton(*MANTEAU, seuils=(.24, .56, .84), groupe='col'),
    'brasA': ton(*MANTEAU, seuils=(.28, .6, .86), groupe='brasA'),
    'gantA': ton(*NOIR, seuils=(.28, .6, .86), groupe='gantA'),
    'crane': ton(*OS, seuils=(.26, .58, .86), groupe='crane'),
}

POSES = {'normale': dict(visage='normale'), 'rire': dict(visage='rire')}

BRAS = {'B': [(35.0, 23.6), (37.4, 31.0), (42.4, 33.0)],
        'A': [(15.4, 23.6), (13.4, 32.0), (18.8, 35.4)]}
JAMBE = {'B': [(29.4, 41.0), (30.2, 49.0), (30.6, 55.4)],
         'A': [(21.2, 41.2), (20.6, 49.2), (20.2, 55.6)]}
TETE = (27.6, 12.6)


def logo_umbra(D, x, y, k=1.0):
    """Le logo d'Umbra (pas un vrai logo) : le parapluie violet à bord
    festonné, l'œil au centre de la toile, le manche en double hélice."""
    pts = [(x - 3.8 * k, y)] + [(x - 3.8 * k * math.cos(math.radians(a)), y - 2.8 * k * math.sin(math.radians(a)))
                                for a in range(0, 181, 15)]
    D.poly(pts, 'umbra:base')
    D.poly([(x - 3.4 * k, y - .4 * k), (x - 1.0 * k, y - 2.6 * k), (x - .2 * k, y - 2.4 * k), (x - 2.4 * k, y - .4 * k)],
           'umbra:shade')
    for i in range(4):                                                                  # les festons
        cx = x - 2.85 * k + 1.9 * k * i
        D.poly(ellipse_pts(cx, y + .05, .55 * k, .45 * k, 8), 'umbra:deep')
    D.poly(ellipse_pts(x, y - 1.3 * k, 1.5 * k, .8 * k, 12), 'blanc:base')              # l'œil
    D.poly(ellipse_pts(x + .1 * k, y - 1.3 * k, .55 * k, .6 * k, 8), 'oeil:base')
    for j in range(6):                                                                  # le manche en hélice
        yy = y + .3 * k + j * .6 * k
        o = .5 * k * math.sin(j * 1.3)
        D.rect(x + o - .25, yy, x + o + .25, yy + .45, 'umbra:hi')
        D.rect(x - o - .25, yy, x - o + .25, yy + .45, 'umbra:deep')
    D.trait([(x, y + 3.8 * k), (x - .9 * k, y + 4.0 * k), (x - 1.1 * k, y + 3.2 * k)], .5, 'umbra:deep')


def cage_balle(D, x, y, r, lueur=True):
    """La cage-balle : le haut violet vitré où luisent deux yeux de monstre,
    le bas blanc, la bande noire et son bouton, les barreaux."""
    D.poly(ellipse_pts(x, y, r, r, 24), 'cageb')
    D.poly([(x - r * math.cos(math.radians(a)), y - r * math.sin(math.radians(a))) for a in range(0, 181, 12)],
           'cage')
    if lueur:
        D.rect(x - .5 * r - .2, y - .55 * r, x - .5 * r + .4, y - .3 * r, 'lueur:hi')
        D.rect(x + .1 * r, y - .55 * r, x + .1 * r + .6, y - .3 * r, 'lueur:hi')
    for dx in (-.55, 0, .55):                                                           # les barreaux
        D.trait([(x + dx * r, y - r * math.cos(math.asin(min(.99, abs(dx)))) + .2), (x + dx * r, y - .1)], .3,
                'cage:deep')
    D.trait([(x - r, y), (x + r, y)], .7, 'ceinture:base')
    D.poly(ellipse_pts(x, y, .75, .75, 10), 'cageb:hi')
    D.rect(x - r * .7, y - r * .78, x - r * .45, y - r * .55, 'cage:hi')


def botte(D, x, y, m):
    """La botte noire haute de l'équipe, à revers."""
    D.poly([(x - 3.4, y - 8.6), (x + 3.0, y - 8.8), (x + 3.2, y - 2.6), (x + 6.6, y - 1.2), (x + 6.8, y + 1.8),
            (x - 3.6, y + 1.8)], m)
    D.poly([(x - 3.8, y - 9.6), (x + 3.4, y - 9.8), (x + 3.2, y - 7.8), (x - 3.6, y - 7.6)], m)  # le revers
    D.trait([(x - 3.6, y - 9.4), (x + 3.2, y - 9.6)], .4, m + ':hi')
    D.trait([(x - 2.6, y - 7.0), (x - 2.4, y - 1.0)], .6, m + ':hi')
    D.rect(x - 3.6, y + 1.0, x + 6.8, y + 1.8, m + ':deep')


def formes(nom='normale'):
    P = POSES[nom]
    D = Dessin(MAT)

    # ---- les pans du manteau blanc, au vent derrière lui, doublés de violet,
    #      et le haut col dressé derrière la nuque
    D.calque('Manteau', 'Manteau')
    D.poly([(21.0, 19.6), (16.0, 20.6), (11.6, 28.0), (7.0, 38.0), (2.6, 48.0), (1.0, 53.6), (4.6, 51.6),
            (4.0, 56.8), (7.8, 53.6), (9.0, 57.8), (12.0, 54.4), (14.6, 57.2), (16.6, 50.0), (17.4, 38.0)], 'manteau')
    D.poly([(7.0, 38.0), (2.6, 48.0), (1.0, 53.6), (4.6, 51.6), (4.0, 56.8), (6.6, 54.4), (8.4, 44.0),
            (10.6, 36.0)], 'doublure')
    for (a, b) in (((13.0, 30.0), (8.6, 52.4)), ((15.2, 34.0), (12.6, 54.0))):
        D.trait([a, b], .45, 'manteau:shade')
    D.trait([(15.6, 22.0), (10.4, 32.0)], .6, 'manteau:hi')
    # le col haut, raide, derrière la tête
    D.poly([(17.4, 21.6), (16.0, 12.0), (17.2, 6.6), (20.2, 9.0), (22.0, 16.0), (22.6, 21.0)], 'manteau')
    D.poly([(18.2, 20.6), (17.4, 12.4), (18.0, 8.6), (19.6, 10.4), (21.0, 16.2), (21.4, 20.6)], 'doublure')

    # ---- l'immense épée d'os en travers du dos : la poignée par-dessus
    #      l'épaule de derrière, la lame qui ressort en bas, devant les pans
    D.calque('Arme', 'Arme')
    D.poly([(12.0, 9.0), (17.6, 7.6), (43.6, 47.0), (43.0, 53.0), (38.4, 50.4)], 'lame')
    D.poly([(17.6, 7.6), (19.0, 8.6), (44.4, 47.0), (43.6, 47.0)], 'osl')               # le fil d'os
    for k in range(9):                                                                  # les dents de scie
        t = .1 + k * .1
        px_, py_ = 18.6 + (43.8 - 18.6) * t, 8.4 + (47.0 - 8.4) * t
        D.poly([(px_, py_), (px_ + 2.2, py_ + .2), (px_ + .6, py_ + 1.8)], 'osl')
    D.trait([(14.4, 9.8), (40.6, 49.6)], .5, 'lame:hi')
    D.trait([(8.0, 1.0), (12.0, 7.6)], 1.9, 'poignee')                                  # la poignée
    for k in range(3):
        D.trait([(8.8 + 1.1 * k, 2.4 + 1.8 * k), (10.2 + 1.1 * k, 1.8 + 1.8 * k)], .35, 'poignee:hi')
    D.poly([(9.4, 9.0), (12.6, 6.0), (17.6, 6.4), (20.0, 4.6), (19.4, 8.4), (14.6, 10.4)], 'osl')  # la garde-griffe
    D.poly(ellipse_pts(7.6, .9, 1.1, 1.1, 10), 'osl')

    # ---- le bras lointain levé devant lui : la manche blanche, le gant noir,
    #      le DISQUE DE DUEL couché sur l'avant-bras
    D.calque('Bras lointain', 'Bras lointain')
    membre(D, BRAS['B'], (6.4, 5.4), 'brasB')
    D.trait(BRAS['B'][1:], 4.8, 'gantB')
    D.poly(ellipse_pts(42.4, 33.4, 2.4, 2.4), 'gantB')
    D.poly([(34.0, 28.0), (37.2, 27.0), (44.6, 30.2), (44.4, 32.4), (37.4, 31.4), (34.2, 31.6)], 'disque')
    for k in range(4):                                                                  # les cases à cartes
        x0 = 37.6 + 1.7 * k
        D.poly([(x0, 28.0 + .5 * k), (x0 + 1.3, 28.5 + .5 * k), (x0 + 1.3, 30.4 + .3 * k), (x0, 30.0 + .3 * k)],
               'disque:hi')
    D.trait([(37.2, 27.0), (44.6, 30.2), (44.4, 32.4)], .5, 'or:base')
    D.trait([(37.4, 31.4), (44.4, 32.4)], .4, 'disque:deep')
    D.poly([(40.4, 28.4), (42.4, 29.2), (42.2, 26.4), (40.4, 25.8)], 'cageb')           # la carte posée
    D.trait([(40.6, 26.0), (42.0, 26.6)], .4, 'umbra:base')
    D.poly(ellipse_pts(35.6, 30.0, 2.7, 2.7, 20), 'or:shade')                          # le compteur rond
    D.poly(ellipse_pts(35.6, 30.0, 2.0, 2.0, 16), 'disque')
    D.rect(34.4, 29.4, 36.8, 30.6, 'ecran')
    D.rect(34.8, 29.6, 35.2, 30.0, 'ecran:hi')

    D.calque('Jambe lointaine', 'Jambe lointaine')
    membre(D, JAMBE['B'], (7.0, 6.0), 'jambeB')
    botte(D, 30.6, 57.8, 'botteB')
    D.calque('Jambe proche', 'Jambe proche')
    membre(D, JAMBE['A'], (7.4, 6.4), 'jambeA')
    botte(D, 20.2, 58.0, 'botteA')

    # ---- le corps : l'uniforme blanc, le logo d'Umbra, la ceinture aux
    #      cage-balles, les pans de devant du manteau ouvert
    D.calque('Corps', 'Corps')
    D.poly([(14.6, 21.0), (35.4, 20.8), (38.0, 28.0), (38.4, 35.0), (36.6, 41.6), (15.0, 42.0), (13.2, 33.0),
            (13.4, 26.0)], 'unif')
    D.poly([(22.4, 20.8), (32.8, 20.6), (29.6, 25.6), (26.4, 26.4)], 'maillot')          # le col noir en V
    D.poly([(13.4, 33.4), (38.4, 33.0), (38.2, 37.6), (13.6, 38.0)], 'maillot')          # le maillot noir du ventre
    D.trait([(13.4, 33.4), (38.4, 33.0)], .7, 'unif:deep')                               # le bas du haut court
    D.poly([(33.6, 22.0), (35.4, 21.6), (38.0, 28.0), (38.4, 35.0), (36.6, 41.2), (34.6, 41.2)], 'unif:shade')
    logo_umbra(D, 28.6, 29.2, 1.0)
    D.poly([(14.0, 37.6), (37.6, 37.2), (37.0, 41.4), (14.6, 41.8)], 'ceinture')
    D.trait([(14.2, 38.0), (37.4, 37.6)], .4, 'ceinture:hi')
    D.rect(26.4, 37.2, 30.4, 41.6, 'or:base')                                            # la boucle
    D.rect(27.4, 38.2, 29.4, 40.6, 'ceinture:deep')
    D.rect(27.8, 38.6, 29.0, 40.2, 'umbra:base')
    for cx in (32.6, 36.4):
        cage_balle(D, cx, 42.2, 1.9, lueur=False)
    # les pans de devant, ouverts, doublés de violet, les agrafes d'or
    D.poly([(14.6, 21.0), (17.6, 21.0), (19.0, 30.0), (18.0, 44.0), (16.6, 52.8), (12.4, 51.6), (13.0, 40.0),
            (13.0, 28.0)], 'pan')
    D.trait([(17.6, 21.6), (18.6, 30.0), (17.6, 44.0), (16.4, 52.2)], .7, 'doublure:base')
    D.poly([(35.0, 20.8), (37.6, 24.0), (39.6, 34.0), (40.6, 46.0), (41.6, 53.0), (36.4, 52.0), (35.6, 44.0),
            (36.2, 34.0), (35.6, 27.0)], 'pan')
    D.trait([(35.4, 22.0), (36.0, 28.0), (35.8, 34.0), (35.8, 44.0), (36.6, 51.6)], .7, 'doublure:base')
    D.trait([(41.4, 52.8), (36.6, 52.0)], .5, 'pan:deep')
    for y in (24.6, 28.4):
        D.rect(17.6, y, 19.0, y + .9, 'or:base')
        D.rect(35.6, y, 37.0, y + .9, 'or:base')
    # la pointe avant du col haut, dressée contre la joue
    D.poly([(33.4, 21.2), (34.6, 13.6), (36.4, 14.8), (36.2, 21.6)], 'col')
    D.trait([(34.0, 20.6), (35.0, 15.0)], .5, 'doublure:base')

    # ---- la tête : la crinière hirsute, le visage, le gros nez, la barbe
    D.calque('Tête', 'Tête')
    cx, cy = TETE
    D.poly([(cx - 5.4, cy - 7.4), (cx - 1.0, cy - 9.8), (cx + 4.6, cy - 8.8), (cx + 7.0, cy - 5.6),
            (cx + 6.2, cy - 2.8), (cx - 1.0, cy - 3.0), (cx - 4.4, cy + 2.0), (cx - 7.4, cy + 8.0),
            (cx - 9.0, cy + 5.4), (cx - 10.6, cy + 7.2), (cx - 10.0, cy + 1.6), (cx - 11.4, cy + 2.4),
            (cx - 9.8, cy - 3.2), (cx - 12.6, cy - 3.0), (cx - 10.4, cy - 6.2), (cx - 12.0, cy - 9.0),
            (cx - 8.2, cy - 8.6), (cx - 7.6, cy - 11.4), (cx - 4.6, cy - 9.0)], 'crin')   # la crinière
    D.poly(ellipse_pts(cx + .6, cy + .4, 5.6, 6.0), 'peau')                               # le visage
    D.poly(ellipse_pts(cx + 6.2, cy + 1.6, 1.9, 1.7, 14), 'peau')                         # le gros nez rond
    D.poly(ellipse_pts(cx + 6.0, cy + 1.0, .7, .5, 8), 'peau:hi')
    D.poly(ellipse_pts(cx - 3.0, cy + .6, 1.5, 2.0, 12), 'peau:shade')                    # l'oreille
    # la frange de duelliste, en mèches pointues sur le front
    D.poly([(cx - 4.8, cy - 3.6), (cx + 6.4, cy - 4.0), (cx + 7.4, cy - 1.6), (cx + 5.0, cy - 2.6),
            (cx + 4.6, cy - .6), (cx + 2.6, cy - 2.6), (cx + 1.0, cy - .2), (cx - .4, cy - 2.6),
            (cx - 2.4, cy - .2), (cx - 3.4, cy - 2.4)], 'crin')
    for (a, b) in (((cx - 6.0, cy - 5.6), (cx - 9.6, cy + 4.0)), ((cx - 2.0, cy - 7.6), (cx - 7.0, cy + 2.0)),
                   ((cx + 2.0, cy - 8.0), (cx + 5.6, cy - 4.4))):
        D.trait([a, b], .45, 'crin:shade')
    D.trait([(cx - 3.0, cy - 8.0), (cx + 3.0, cy - 8.4)], .6, 'crin:hi')
    # la barbe hirsute qui mange le bas du visage et tombe sur la poitrine
    D.poly([(cx - 3.6, cy + 1.6), (cx - 1.4, cy + 3.6), (cx + 2.6, cy + 4.4), (cx + 4.4, cy + 2.8),
            (cx + 7.4, cy + 3.4), (cx + 7.6, cy + 6.6), (cx + 6.0, cy + 9.6), (cx + 4.6, cy + 12.6),
            (cx + 2.8, cy + 11.0), (cx + 1.6, cy + 14.2), (cx - .2, cy + 11.4), (cx - 2.0, cy + 13.0),
            (cx - 2.6, cy + 9.4), (cx - 4.6, cy + 10.4), (cx - 4.4, cy + 6.0)], 'barbe')
    for k in range(4):
        D.trait([(cx - 2.6 + 2.2 * k, cy + 6.4), (cx - 2.2 + 1.8 * k, cy + 11.0)], .4, 'barbe:shade')
    D.trait([(cx - 3.2, cy + 4.4), (cx - 3.4, cy + 8.6)], .5, 'barbe:hi')
    D.trait([(cx + 1.0, cy + 5.2), (cx + 3.2, cy + 5.0)], .4, 'barbe:hi')
    D.poly(ellipse_pts(cx + 6.2, cy + 1.6, 1.9, 1.7, 14), 'peau')                         # le nez par-dessus
    D.poly(ellipse_pts(cx + 5.8, cy + 1.0, .7, .5, 8), 'peau:hi')
    # les yeux, les sourcils, la bouche (en pixels du 96 x 120)
    ex, ey = round(cx * 2), round(cy * 2)
    k = {'k': 'oeil', 'w': 'blanc', 'b': 'crin:deep', 'B': 'crin:base', 's': 'peau:shade', 'S': 'peau:deep',
         'r': 'bouche', 'R': 'bouche:hi', 't': 'blanc', 'T': 'blanc:shade'}
    if P['visage'] == 'rire':
        D.motif(96, ex + 1, ey - 5, ["BB        B ",
                                     " bbB    Bbb ",
                                     "   b    b   ",
                                     "            ",
                                     "  bkkb  bkb ",
                                     "   ss    s  "], k)
        D.motif(96, ex + 3, ey + 6, ["SSSSSSSSS",
                                     "STTTTTTTS",
                                     "SrrrrrrrS",
                                     " rrRRRrr ",
                                     "  rrrrr  ",
                                     "   SSS   "], k)
    else:
        D.motif(96, ex + 1, ey - 5, ["B         BB",
                                     "bbB     Bbb ",
                                     "  bbb  bb   ",
                                     "    b  b    ",
                                     "  skw  skw  ",
                                     "  skk  skk  ",
                                     "   ss   ss  "], k)
        D.motif(96, ex + 4, ey + 7, ["      S",
                                     "SSSSSS ",
                                     "rTTTTS ",
                                     " SS    "], k)

    # ---- le bras proche : l'épaulière-crâne, la manche, le gant, la cage-balle
    D.calque('Bras proche', 'Bras proche')
    membre(D, BRAS['A'], (6.6, 5.6), 'brasA')
    D.trait(BRAS['A'][1:], 5.0, 'gantA')
    D.poly([(10.0, 29.8), (16.6, 30.6), (16.2, 33.0), (10.2, 32.4)], 'doublure')          # le revers violet
    D.trait([(10.4, 30.0), (16.4, 30.8)], .5, 'or:base')
    D.trait([(14.4, 33.2), (17.6, 35.0)], .5, 'gantA:hi')
    # l'épaulière taillée dans un crâne de bête, sa corne recourbée
    D.poly([(9.0, 21.0), (13.6, 18.6), (19.4, 19.2), (21.2, 22.6), (20.0, 27.6), (15.0, 29.2), (9.6, 28.0),
            (8.0, 24.6)], 'crane')
    D.poly([(9.6, 21.0), (5.6, 19.6), (2.6, 20.6), (4.4, 18.0), (8.6, 17.8), (12.0, 19.4)], 'crane')  # la corne
    D.trait([(4.0, 19.4), (7.0, 18.6)], .5, 'crane:deep')
    D.poly(ellipse_pts(14.4, 23.2, 1.7, 1.3, 12), 'crane:out')                            # l'orbite vide
    D.poly(ellipse_pts(14.4, 23.4, .8, .6, 8), 'umbra:hi')                                # l'œil violet qui luit
    for x in (11.6, 14.0, 16.4, 18.6):                                                    # les dents
        D.poly([(x - .7, 27.2), (x + .7, 27.0), (x, 29.4)], 'crane:hi')
    D.trait([(10.0, 21.6), (17.6, 19.6)], .6, 'crane:hi')
    D.poly(ellipse_pts(18.8, 35.6, 2.4, 2.2), 'gantA')                                    # le poing
    cage_balle(D, 21.0, 37.0, 3.2)
    D.poly(ellipse_pts(18.4, 35.2, 1.6, 1.2, 10), 'gantA')                                # les doigts qui serrent
    D.poly(ellipse_pts(18.6, 38.4, 1.4, 1.0, 10), 'gantA')
    return D


PARTIES = ['Manteau', 'Arme', 'Bras lointain', 'Jambe lointaine', 'Jambe proche', 'Corps', 'Tête', 'Bras proche']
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
CLE = 'kaibagrid_rocketmonster:96x120:normale'
NOM_JS = 'KAIBAGRID_ROCKETMONSTER_HD'
SORTIE = 'kaibagrid_rocketmonster-hd-anim.donnees.js'
FLOTTANT = None
VARIANTE_PIECE = 'tete'
REDRESSER = {'tete': 6}

_D = {}


def _charger():
    if not _D:
        d, vis = B.charger(MOI, 'normale', {'rire': 'rire'})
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
    ('arme',          'torse',        U((24.0, 24.0)), 'Arme',            TOUT),
    ('bras_l_haut',   'torse',        EP_L,          'Bras lointain',   lambda x, y: not avant_l(x, y)),
    ('bras_l_avant',  'bras_l_haut',  CO_L,          'Bras lointain',   avant_l),
    ('cuisse_l',      'bassin',       U(JAMBE['B'][0]), 'Jambe lointaine', lambda x, y: y <= GENOU),
    ('tibia_l',       'cuisse_l',     U(JAMBE['B'][1]), 'Jambe lointaine', lambda x, y: y > GENOU),
    ('cuisse_p',      'bassin',       U(JAMBE['A'][0]), 'Jambe proche',    lambda x, y: y <= GENOU),
    ('tibia_p',       'cuisse_p',     U(JAMBE['A'][1]), 'Jambe proche',    lambda x, y: y > GENOU),
    ('torse',         'bassin',       U((25.6, 41.0)), 'Corps',           TOUT),
    ('tete',          'torse',        U((27.6, 21.0)), 'Tete',            TOUT),
    ('bras_p_haut',   'torse',        EP_P,          'Bras proche',     lambda x, y: not avant_p(x, y)),
    ('bras_p_avant',  'bras_p_haut',  CO_P,          'Bras proche',     avant_p),
]
RACINE = ('bassin', U((25.6, 41.0)))
# sa traînée : le violet de la doublure
FANTOME = {'couleur': '#9a4ad8', 'force': .7, 'opacite': .36}

REPOS_BRAS = {'p': C.repos_bras(EP_P, CO_P, MA_P), 'l': C.repos_bras(EP_L, CO_L, MA_L)}
bras = C.outil_bras(REPOS_BRAS)
RP, RL = REPOS_BRAS['p'], REPOS_BRAS['l']


def completer(pieces, devant):
    B.peindre_dessous(pieces, devant, dessin(), sans_devant('normale'),
                      (('Corps', 'torse'), ('Manteau', 'manteau'), ('Arme', 'arme'), ('Tête', 'tete'),
                       ('Jambe proche', 'cuisse_p')),
                      lambda n: n.startswith('bras_p'))


def cache_permis(nom, devant):
    if nom in ('torse', 'tete', 'manteau', 'arme') and devant.startswith('bras_p'): return False
    if nom.startswith(('cuisse', 'tibia')) and devant in ('torse', 'bras_p_avant', 'bras_p_haut'):
        return False
    if nom in ('manteau', 'arme') and devant.startswith(('cuisse', 'tibia', 'torse', 'bras_l')): return False
    return True


def vivant(nom, t):
    """Les pans du manteau qui claquent au vent."""
    s = math.sin(2 * math.pi * t)
    if nom.startswith('attente'): return {'manteau': 3 * math.sin(4 * math.pi * t)}
    if nom.startswith('course'): return {'manteau': 14 + 4 * math.sin(4 * math.pi * t)}
    if nom in ('dash', 'dash_arriere'): return {'manteau': 26}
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


def toise(i):
    """L'image i (sur 8) de l'attente : il toise, le menton qui monte, le
    torse qui gonfle, le disque de duel levé d'un cran puis reposé."""
    t = i / 8
    c = (1 - math.cos(2 * math.pi * t)) / 2              # 0 -> 1 -> 0
    return P({'torse': -1.5 * c, 'tete': -6 * c, 'cuisse_p': -1, 'tibia_p': 1},
             bras('l', RL[0] - 10 * c, RL[1] - 22 * c), bras('p', RP[0] + 3 * c, RP[1] + 4 * c),
             y=-.5 * c, sx=1 + .015 * c, sy=1 + .02 * c)


ATTENTE = [(i / 8, toise(i)) for i in range(8)]

# Le lancer : il DÉGAINE comme on pioche une carte, le bras part de derrière
# l'épaule et jette la cage-balle à plat, d'un revers.
LANCER = [
    (0, P({'torse': -8, 'tete': -4, 'cuisse_p': -6, 'tibia_p': 6, 'cuisse_l': 10, 'manteau': -6},
          bras('p', -150, -120, -8), bras('l', 60, 10, -8), rot=-3, x=-2)),
    (.3, P({'torse': 10, 'tete': 4, 'cuisse_p': -24, 'tibia_p': 12, 'cuisse_l': 18, 'tibia_l': 8, 'manteau': 14},
           bras('p', 35, 20, 12), bras('l', 120, 100, 12), rot=5, x=3)),
    (.65, P({'torse': 8, 'tete': 2, 'cuisse_p': -20, 'tibia_p': 10, 'cuisse_l': 16, 'tibia_l': 6, 'manteau': 10},
            bras('p', 50, 60, 10), bras('l', 110, 100, 10), rot=4, x=3)),
    (1, P({}, *REPOS)),
]

# La charge : la DEVISE, le poing levé au ciel, le disque en travers du torse,
# la tête renversée dans un grand rire.
CHARGE = [
    (0, P({}, *REPOS)),
    (1, P({'torse': -6, 'tete': -14, 'cuisse_p': -10, 'tibia_p': 8, 'cuisse_l': 12, 'tibia_l': 4, 'manteau': 8},
          bras('p', -112, -70, -6), bras('l', 30, -40, -6), rot=-3, y=-1, sx=.98, sy=1.03)),
]

# Le dash : il GLISSE droit comme un roi, penché, les pans à l'horizontale.
DASH = [
    (0, P({'torse': 3, 'cuisse_p': -4, 'tibia_p': 6, 'cuisse_l': 4},
          bras('l', 100, 110, 3), bras('p', 120, 100, 3), y=1, sx=1.04, sy=.96)),
    (.25, P({'torse': 6, 'tete': -6, 'cuisse_p': -8, 'tibia_p': 10, 'cuisse_l': 10, 'tibia_l': 6, 'manteau': 40},
            bras('l', 70, 40, 12), bras('p', 150, 160, 12), rot=10, x=6, y=-1)),
    (.6, P({'torse': 5, 'tete': -5, 'cuisse_p': -8, 'tibia_p': 10, 'cuisse_l': 10, 'tibia_l': 6, 'manteau': 34},
           bras('l', 74, 44, 11), bras('p', 146, 156, 11), rot=9, x=7)),
    (1, P({'torse': 2}, *REPOS, rot=2, x=2)),
]

ANIMS, TENIR = C.standard(bras, tenir=bras('l', 40, -10), jambes=.85, vivant=vivant, dash=DASH, attente=ATTENTE,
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
ANIMS['attente']['duree'] = ANIMS['attente_tenir']['duree'] = 2.6
ANIMS['lancer']['images'] = [0, .15, .32, .7]
ANIMS['attente']['tete'] = [(0, 'normale')]
ANIMS['lancer']['tete'] = [(0, 'normale')]
ANIMS['charge']['tete'] = [(0, 'normale'), (.4, 'rire')]
ANIMS['dash']['tete'] = [(0, 'normale')]


def disque_dans(nom):
    return 'bras_l_avant', MA_L, 2


AU_SOL = [('a_terre', 'toutes'), ('plongeon', [-1]), ('plongeon', 'pas_dessous'), ('dash', 'pas_dessous'),
          ('lancer', 'pas_dessous'), ('attente', 'pas_dessous')]
