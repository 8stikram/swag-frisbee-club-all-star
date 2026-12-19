# -*- coding: utf-8 -*-
# TORBJARIO FÉLISTEVE, REDESSINÉ (19/12/2026) : le charpentier nain de l'Hydre
# (Torbjörn × Mario × Félix × Steve ; hd_anim_torbjario_felisteve.py, pas
# touché). Même concept, mêmes couleurs, même taille, même visage, mêmes pièces
# et articulations ; le DESSIN est refait, plus trapu et plus puissant :
#   - la casquette rouge façon Mario (pans cousus, visière, rond blanc) ;
#   - une BARBE énorme en mèches, deux grosses tresses serrées d'ANNEAUX
#     d'acier ;
#   - un torse en tonneau ; un TABLIER DE CUIR de forgeron (rivets, poche,
#     brûlures) par-dessus la salopette ; une CEINTURE D'OUTILS (sacoches,
#     clé, pince) ;
#   - le BRAS-FORGE plus gros : épaulière à plaques rivetées, TUYAUX, foyer à
#     grille où rougeoient les BRAISES, trois griffes d'acier ;
#   - le MARTEAU doré de Félix plus lourd, cerclé d'acier ; la pioche en
#     diamant dans le dos ; des bottes à coque d'acier ;
# puis le modelé riche (hd_boss_c2.Riche) : rampes de 8 tons, plus d'ombre.
import sys
from hd_boss_c2 import Riche, copie_de, reprendre, trait_px, poly_px, couture
from hd_formes import Dessin, ton, ellipse_pts as E, membre
V = copie_de('torbjario_felisteve')
L = 64
V.MAT['cuir'] = ton('#c08a5c', '#7a4424', '#5a2e14', '#3a1a08', '#140602', seuils=(.26, .58, .86), groupe='cuir')
V.MAT['feu'] = ton('#fff2b0', '#ffaa30', '#e86a10', '#a83a04', '#3a1000', separe=False)


def botte(D, x, y, m):
    D.poly(E(x + 1.8, y - .6, 5.6, 3.4), m)
    D.poly(E(x + 4.4, y - .2, 2.8, 2.6, 14), 'forge')                                     # la coque d'acier
    trait_px(D, L, [(x + 3.0, y - 2.0), (x + 5.4, y - 1.6)], .4, 'forge:hi', sur=('forge',))
    D.rect(x - 3.8, y + 1.0, x + 7.4, y + 2.6, m + ':deep')
    trait_px(D, L, [(x - 2.4, y - 2.8), (x + .6, y - 3.4)], .4, m + ':hi', sur=(m,))
    for dx in (-2.6, 0.0, 2.6, 5.2):                                                      # les clous de la semelle
        D.px(L, [(int((x + dx) * 4 / 3), int((y + 2.2) * 4 / 3), 'forge:hi')], sur=(m + '',))


def marteau(D):
    D.trait([(40.2, 40.4), (40.8, 47.0)], 1.6, 'manche')
    D.poly([(34.6, 46.0), (46.6, 45.6), (46.8, 55.6), (34.8, 56.0)], 'marteau')            # la masse, plus lourde
    for x0 in (34.6, 45.0):                                                                # les cercles d'acier
        D.rect(x0, 45.8, x0 + 1.8, 55.8, 'forge')
        trait_px(D, L, [(x0 + .4, 46.4), (x0 + .4, 55.2)], .35, 'forge:hi', sur=('forge',))
    trait_px(D, L, [(37.0, 46.8), (44.4, 46.6)], .6, 'marteau:hi', sur=('marteau',))
    trait_px(D, L, [(37.0, 54.8), (44.4, 54.8)], .6, 'marteau:deep', sur=('marteau',))
    poly_px(D, L, E(40.6, 50.6, 1.6, 1.6, 10), 'marteau:hi', sur=('marteau',))             # l'étoile frappée
    poly_px(D, L, E(40.8, 50.8, .7, .7, 6), 'marteau:shade', sur=('marteau',))


def bras_forge(D):
    BR = V.BRAS['A']
    # les tuyaux, de l'épaule au foyer, par derrière
    for dy, e in ((0.0, 1.1), (2.0, .9)):
        D.trait([(8.4, 29.0 + dy), (6.4, 33.6 + dy), (7.6, 38.6)], e, 'joint')
        trait_px(D, L, [(8.0, 29.2 + dy), (6.2, 33.6 + dy)], .3, 'joint:hi', sur=('joint',))
    membre(D, BR, (6.4, 6.4), 'forge')
    # l'épaulière massive à plaques rivetées
    D.poly(E(13.8, 27.4, 6.2, 4.6), 'forge')
    D.poly([(8.0, 27.6), (19.6, 26.6), (19.4, 29.0), (8.4, 30.2)], 'forge:shade')
    for x, y in ((9.6, 25.4), (13.8, 23.6), (18.0, 25.0), (10.4, 28.8), (17.6, 28.2)):
        poly_px(D, L, E(x, y, .5, .5, 6), 'forge:hi', sur=('forge',))
    trait_px(D, L, [(9.0, 24.6), (13.8, 23.0), (18.6, 24.4)], .4, 'forge:hi', sur=('forge',))
    trait_px(D, L, [(8.6, 30.6), (16.6, 29.8)], .8, 'braise', sur=('forge',))           # le liseré violet d'Umbra
    D.poly(E(11.0, 34.4, 2.0, 2.0, 14), 'joint')                                        # le coude à rotule
    poly_px(D, L, E(10.4, 34.0, .8, .7, 8), 'joint:hi', sur=('joint',))
    # le foyer : la grille, les braises qui rougeoient, la flamme violette au cœur
    D.poly(E(11.2, 38.4, 3.4, 2.9, 18), 'forge:shade')
    D.poly(E(11.2, 38.4, 2.8, 2.3, 16), 'feu')
    poly_px(D, L, E(11.2, 38.6, 1.8, 1.4, 12), 'feu:hi')
    poly_px(D, L, E(11.2, 38.8, .9, .7, 8), 'braise:hi')
    for x in (10.0, 12.4):                                                               # la grille
        trait_px(D, L, [(x, 36.4), (x, 40.4)], .3, 'joint', sur=('feu',))
    D.trait([(7.0, 42.0), (15.4, 41.8)], 2.4, 'joint')                                    # la base des griffes
    for dx, a in ((-3.4, 1), (0, 0), (3.4, -1)):
        x0 = 11.2 + dx
        D.trait([(x0, 42.6), (x0 - a * 1.6, 46.0), (x0 + a * .4, 49.0)], 2.2, 'griffe')
        trait_px(D, L, [(x0 - .6, 43.0), (x0 - a * 1.6 - .6, 46.0)], .35, 'griffe:hi', sur=('griffe',))
        D.poly(E(x0 + a * .4, 49.0, .9, .9, 8), 'griffe:deep')
    # les braises qui s'échappent
    D.motif(L, 18, 47, ["f  ", "   ", " F "], {'f': 'feu:hi', 'F': 'feu'})


def rc_formes(nom='normale'):
    v = V.POSES[nom]['visage']
    D = Dessin(V.MAT)
    BR, JA = V.BRAS, V.JAMBE

    # ---- la pioche en diamant de Steve, dans le dos
    D.calque('Dos', 'Dos')
    D.trait([(15.6, 40.0), (18.0, 12.6)], 1.4, 'manche')
    D.poly([(10.0, 15.2), (13.4, 11.8), (18.0, 10.2), (22.8, 11.8), (25.6, 14.6), (22.2, 13.6), (18.0, 12.8),
            (13.8, 14.0)], 'diamant')
    trait_px(D, L, [(13.4, 12.6), (18.0, 11.2)], .4, 'diamant:hi', sur=('diamant',))
    trait_px(D, L, [(18.0, 11.2), (22.4, 12.4)], .35, 'diamant:deep', sur=('diamant',))

    D.calque('Bras lointain', 'Bras lointain')
    marteau(D)
    membre(D, BR['B'][:2], (5.4,), 'brasB')
    membre(D, BR['B'][1:], (3.8,), 'peauB')
    D.poly([(37.6, 37.6), (42.8, 37.4), (43.0, 42.6), (37.8, 42.8)], 'peauB')               # le poing carré
    trait_px(D, L, [(38.0, 40.0), (42.6, 39.8)], .4, 'peauB:shade', sur=('peauB',))
    trait_px(D, L, [(36.4, 30.4), (38.6, 33.4)], .4, 'brasB:deep', sur=('brasB',))

    D.calque('Jambe lointaine', 'Jambe lointaine')
    membre(D, JA['B'], (6.0, 5.4), 'jambeB')
    botte(D, 30.0, 57.0, 'botteB')
    D.calque('Jambe proche', 'Jambe proche')
    membre(D, JA['A'], (6.4, 5.6), 'jambeA')
    botte(D, 19.0, 57.2, 'botteA')

    # ---- le tonneau : t-shirt, salopette, TABLIER DE CUIR, ceinture d'outils
    D.calque('Corps', 'Corps')
    D.poly(E(24.2, 37.2, 13.6, 12.0, 40), 'tshirt')
    D.poly([(11.0, 40.0), (38.0, 40.0), (37.2, 46.8), (28.0, 49.0), (24.6, 46.4), (21.2, 49.0), (12.0, 46.8)],
           'salopette')
    D.trait([(15.0, 26.4), (18.4, 32.0)], 1.8, 'salopette')                               # les bretelles
    D.trait([(34.2, 26.2), (32.0, 32.0)], 1.6, 'salopette')
    for pts in ([(13.4, 31.0), (15.4, 34.0)], [(35.2, 30.6), (33.4, 33.8)]):
        trait_px(D, L, pts, .4, 'tshirt:deep', sur=('tshirt',))
    # le tablier de cuir : du torse aux genoux, rivets, poche, brûlures
    tab = [(18.4, 30.6), (31.0, 30.2), (31.6, 40.0), (32.0, 48.6), (24.8, 49.6), (17.4, 48.8), (17.6, 40.0)]
    D.poly(tab, 'cuir')
    couture(D, L, [(19.2, 31.4), (18.4, 40.0), (18.2, 47.8)], 'cuir:hi')
    couture(D, L, [(30.2, 31.0), (30.8, 40.0), (31.2, 47.8)], 'cuir:hi')
    for x, y in ((19.2, 31.2), (30.2, 30.8)):
        poly_px(D, L, E(x, y, .6, .6, 6), 'or', sur=('cuir',))
    D.poly([(20.6, 42.6), (28.6, 42.4), (28.4, 47.6), (20.8, 47.8)], 'cuir:shade')         # la poche
    trait_px(D, L, [(20.6, 42.6), (28.6, 42.4)], .45, 'cuir:deep', sur=('cuir',))
    D.trait([(22.4, 42.6), (22.0, 39.8)], .6, 'manche')                                    # un crayon, une lime
    D.trait([(26.6, 42.4), (27.4, 39.4)], .6, 'forge')
    for x, y in ((29.6, 46.0), (18.0, 36.6)):                                              # les brûlures
        poly_px(D, L, E(x, y, 1.0, .6, 8), 'cuir:deep', sur=('cuir',))
    trait_px(D, L, [(18.8, 33.0), (18.4, 46.0)], .5, 'cuir:hi', sur=('cuir',))
    trait_px(D, L, [(24.8, 32.0), (24.6, 41.0)], .4, 'cuir:shade', sur=('cuir',))
    # la ceinture d'outils : la sangle, la boucle, les sacoches, la clé, la pince
    D.trait([(11.2, 41.4), (37.8, 41.4)], 1.8, 'ceinture')
    trait_px(D, L, [(11.6, 40.8), (37.4, 40.8)], .3, 'ceinture:hi', sur=('ceinture',))
    D.rect(22.8, 40.2, 26.8, 42.6, 'or')
    D.rect(23.8, 40.8, 25.8, 42.0, 'ceinture:deep')
    for x0 in (12.4, 33.0):
        D.poly([(x0, 41.8), (x0 + 3.6, 41.8), (x0 + 3.4, 46.0), (x0 + .2, 46.2)], 'cuir')
        D.trait([(x0, 42.4), (x0 + 3.6, 42.4)], .6, 'cuir:deep')
        poly_px(D, L, E(x0 + 1.8, 43.2, .5, .5, 6), 'or', sur=('cuir',))
    D.trait([(30.4, 42.2), (30.8, 47.0)], .9, 'forge')                                     # la clé plate
    D.poly(E(30.9, 47.4, 1.0, .8, 8), 'forge')
    D.trait([(18.4, 42.2), (17.8, 46.4)], .7, 'joint')                                     # la pince
    D.trait([(19.2, 42.2), (19.4, 46.4)], .7, 'joint')

    # ---- la tête : casquette, gros nez, la BARBE immense aux tresses baguées
    D.calque('Tête', 'Tête')
    cx, cy = V.TETE
    D.poly(E(cx, cy, 7.6, 7.0, 34), 'tete')
    D.poly(E(cx - 6.8, cy + .6, 1.5, 2.1, 12), 'tete')                                   # l'oreille
    poly_px(D, L, E(cx - 6.8, cy + .6, .6, 1.0, 8), 'tete:deep')
    D.poly([(cx - 8.0, cy + .2), (cx - 7.0, cy + 7.8), (cx - 4.6, cy + 12.2), (cx + .4, cy + 14.0),
            (cx + 6.0, cy + 13.2), (cx + 9.4, cy + 10.0), (cx + 10.6, cy + 5.4), (cx + 9.4, cy + 1.6),
            (cx + 4.0, cy + 5.6), (cx - 2.0, cy + 4.4), (cx - 5.0, cy + .2)], 'barbe')
    for pts in ([(cx - 6.0, cy + 2.6), (cx - 5.4, cy + 8.0), (cx - 3.4, cy + 11.8)],
                [(cx - 3.0, cy + 5.6), (cx - 1.4, cy + 10.0), (cx + .8, cy + 13.0)],
                [(cx + 2.0, cy + 6.6), (cx + 3.2, cy + 11.4)], [(cx + 6.2, cy + 6.0), (cx + 6.6, cy + 11.4)],
                [(cx + 8.8, cy + 3.6), (cx + 8.8, cy + 8.6)]):
        trait_px(D, L, pts, .45, 'barbe:deep', sur=('barbe',))
        trait_px(D, L, [(x - .7, y) for x, y in pts], .35, 'barbe:hi', sur=('barbe',))
    # les deux grosses tresses, serrées d'anneaux d'acier
    for (x0, x1) in ((cx - 2.4, cx - 4.2), (cx + 5.2, cx + 7.4)):
        D.trait([(x0, cy + 12.0), (x1, cy + 24.6)], 2.8, 'barbe')
        for j in range(5):
            y = cy + 13.0 + j * 2.4
            xm = x0 + (x1 - x0) * j / 5
            trait_px(D, L, [(xm - 1.5, y), (xm + 1.5, y + 1.0)], .5, 'barbe:deep', sur=('barbe',))
            trait_px(D, L, [(xm - 1.2, y - .7), (xm + 1.0, y)], .35, 'barbe:hi', sur=('barbe',))
        for yy in (cy + 16.6, cy + 21.4):                                                  # les anneaux
            xm = x0 + (x1 - x0) * (yy - cy - 12.0) / 12.6
            D.rect(xm - 1.6, yy, xm + 1.6, yy + 1.2, 'forge')
            trait_px(D, L, [(xm - 1.6, yy + .3), (xm + 1.4, yy + .3)], .3, 'forge:hi', sur=('forge',))
        D.poly(E(x1 + .2, cy + 25.6, 1.4, 1.4, 10), 'barbe:shade')                         # le pinceau
    # la casquette rouge de plombier, la visière vers l'avant
    D.poly([(cx - 7.8, cy - 2.6), (cx - 7.2, cy - 7.6), (cx - 2.6, cy - 10.4), (cx + 3.6, cy - 10.2),
            (cx + 7.2, cy - 7.0), (cx + 7.8, cy - 3.0)], 'casquette')
    D.poly([(cx + 4.0, cy - 4.0), (cx + 12.4, cy - 3.2), (cx + 12.0, cy - 1.6), (cx + 4.0, cy - 2.0)],
           'casquette:shade')
    trait_px(D, L, [(cx + 4.4, cy - 1.8), (cx + 11.8, cy - 1.4)], .45, 'casquette:deep', sur=('casquette',))
    D.trait([(cx - 7.6, cy - 2.6), (cx + 7.6, cy - 3.0)], .7, 'casquette:deep')
    for x0, x1 in ((cx - 3.4, cx - 4.8), (cx + 4.2, cx + 5.6)):                           # les pans cousus
        trait_px(D, L, [(x0, cy - 9.6), (x1, cy - 3.6)], .4, 'casquette:deep', sur=('casquette',))
    D.poly(E(cx + .6, cy - 6.6, 2.5, 2.3, 18), 'blanc')                                    # le rond blanc
    trait_px(D, L, [(cx - .6, cy - 5.4), (cx + 1.4, cy - 7.4)], .8, 'casquette:deep', sur=('blanc',))
    poly_px(D, L, [(cx + .6, cy - 8.4), (cx + 2.4, cy - 8.4), (cx + 2.4, cy - 7.0), (cx + .6, cy - 7.0)],
            'casquette:deep', sur=('blanc',))
    poly_px(D, L, E(cx - 3.6, cy - 7.8, 1.4, .8), 'casquette:hi', sur=('casquette',))
    trait_px(D, L, [(cx - 6.8, cy - 1.8), (cx + 1.0, cy - 2.0)], .55, 'tete:shade', sur=('tete',))   # l'ombre de la visière
    # le gros nez rond et la moustache en guidon par-dessus la barbe
    D.trait([(cx + 1.6, cy + 4.8), (cx + 4.6, cy + 3.4), (cx + 7.4, cy + 3.8), (cx + 10.4, cy + 5.8)], 2.6,
            'moustache')
    for x in (cx + 3.4, cx + 5.4, cx + 7.4):
        trait_px(D, L, [(x, cy + 3.8), (x + .6, cy + 5.4)], .3, 'moustache:deep', sur=('moustache',))
    trait_px(D, L, [(cx + 3.2, cy + 3.6), (cx + 6.0, cy + 3.0)], .4, 'moustache:hi', sur=('moustache',))
    D.poly(E(cx + 6.8, cy + 1.2, 2.7, 2.3, 18), 'nez')
    poly_px(D, L, E(cx + 6.4, cy + 2.4, .5, .4, 6), 'nez:deep', sur=('nez',))
    D.px(L, [(35, 24, 'casquette:hi'), (36, 24, 'casquette:hi'), (35, 25, 'casquette:hi')], sur=('tete',))
    V.visage(D, v)
    k = {'k': 'oeil', 'w': 'blanc', 'E': 'barbe:base', 'e': 'barbe:shade', 'h': 'barbe:hi'}
    D.motif(L, 33, 19, ["hEEee", " e"], k)
    D.motif(L, 40, 19, ["hEe"], k)
    if v == 'normale':
        D.motif(L, 35, 20, ["kk", "wk"], k)

    # ---- le bras-forge de Torbjörn, plus gros : tuyaux, foyer, braises
    D.calque('Bras proche', 'Bras proche')
    bras_forge(D)
    return D


V.formes = rc_formes
R = Riche(V, poids=.5, poids_tete=.66, ombre=.08, doux=('nez', 'casquette', 'tete'), poil=('barbe',),
          metal=('forge', 'griffe', 'marteau', 'or', 'diamant', 'joint'))
R.brancher()
reprendre(sys.modules[__name__], V, 'torbjario_felisteve_rc:64x80:normale')
