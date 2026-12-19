# -*- coding: utf-8 -*-
# FLO, REDESSINÉ (19/12/2026, alliés paquet 2) : le facteur légendaire du
# Laser Game (hd_anim_flo.py, pas touché). Même concept, mêmes couleurs, même
# taille, mêmes pièces, pivots et gestes ; le DESSIN est refait :
#   - la tête : mèches façon KH en vraies pointes (sillons, reflets), les
#     favoris, les LUNETTES rondes plus fines (verres teintés, reflets), le
#     regard redessiné, le nez, le sourire en coin, la BARBE de trois jours en
#     grain ;
#   - la chemise de facteur : col pointu, patte boutonnée, poche à stylo,
#     plis au ventre et aux coudes, poignets boutonnés, une montre ;
#   - le GILET de laser game : épaulettes rembourrées, panneaux surpiqués,
#     les fils qui relient les capteurs, le boîtier de pile à la ceinture ;
#   - la SACOCHE de facteur : cuir surpiqué, deux sangles à boucle, les
#     LETTRES qui dépassent (timbres rouges), la sangle cousue ;
#   - le pantalon marine à liseré jaune de facteur, plis aux genoux ; les
#     baskets à semelle épaisse, lacets, bout renforcé ;
# puis le modelé riche (hd_boss_c2.Riche) : rampes de 8 tons, plus d'ombre.
import sys
from hd_boss_c2 import Riche, copie_de, reprendre, trait_px, poly_px, couture, meche_pointe
from hd_formes import Dessin, ton, ellipse_pts as E, membre

V = copie_de('flo')
L = 64
V.MAT['lettre'] = ton('#ffffff', '#f4f0e4', '#d8d0bc', '#a89c84', '#4a4234', separe=False)
V.MAT['timbre'] = ton('#ffb4a0', '#e2402c', '#b42a1c', '#7a160c', '#300604', separe=False)
V.MAT['liseré'] = ton('#fff4b0', '#ffd02a', '#d8a010', '#9a6c06', '#3a2802', separe=False)
V.MAT['verre'] = ton('#ffffff', '#dceeff', '#b4cce4', '#8aa4c4', '#3a4a60', separe=False)
V.MAT['pile'] = ton('#6a7088', '#2c3042', '#222534', '#181a26', '#08090e', separe=False)
CREME = ('#fffdf0', '#f6eccc', '#dccfa4', '#aa9a70', '#4a4028')
for n_ in ('chemise', 'brasA'):
    V.MAT[n_] = ton(*CREME, seuils=(.26, .6, .88), groupe=n_)
V.MAT['brasB'] = ton('#faf4e0', '#eadfbc', '#ccbe94', '#9c8c64', '#423820', seuils=(.3, .6, .86), groupe='brasB')
V.MAT['bete'] = ton('#ffe27a', '#ff8a1e', '#e8401a', '#a81a10', '#400604', separe=False)
V.MAT['montre'] = ton('#ffffff', '#c8ccd8', '#9096a8', '#5a6070', '#1e2028', separe=False)


def rc_basket(D, x, y, m):
    D.poly([(x - 3.2, y - 2.8), (x + 1.4, y - 3.0), (x + 3.8, y - 1.8), (x + 6.0, y - .8), (x + 6.4, y + 1.0),
            (x - 3.4, y + 1.0)], m)
    D.rect(x - 3.4, y + .4, x + 6.4, y + 1.8, 'semelle')                                    # la semelle épaisse
    trait_px(D, L, [(x - 3.2, y + .5), (x + 6.2, y + .5)], .35, m + ':hi', sur=('semelle',))
    D.poly([(x + 3.6, y - 1.6), (x + 6.2, y - .6), (x + 6.2, y + .4), (x + 3.4, y + .4)], m + ':shade')  # le bout
    for k in range(3):                                                                       # les lacets
        trait_px(D, L, [(x - .8 + k * 1.2, y - 2.4 + k * .4), (x + .2 + k * 1.2, y - 2.0 + k * .4)], .35,
                 m + ':deep', sur=(m,))
    trait_px(D, L, [(x - 2.8, y - .6), (x + 2.4, y - .4)], .35, 'capteur:shade', sur=(m,))   # la virgule cyan
    trait_px(D, L, [(x - 3.0, y - 2.4), (x - 1.6, y - 2.6)], .4, m + ':hi', sur=(m,))


def rc_jambe(D, pts, eps, m, proche):
    membre(D, pts, eps, m)
    (a, b, c) = pts
    # le liseré jaune du pantalon de facteur, côté extérieur
    trait_px(D, L, [(a[0] + 1.8, a[1] + 1.0), (b[0] + 1.6, b[1]), (c[0] + 1.6, c[1] - .6)], .35, 'liseré',
             sur=(m,))
    # les plis au genou et au creux, le bas qui casse sur la basket
    trait_px(D, L, [(b[0] - 2.0, b[1] - .8), (b[0] + .2, b[1] + .2)], .4, m + ':deep', sur=(m,))
    trait_px(D, L, [(b[0] - 1.6, b[1] + 1.2), (b[0] + .6, b[1] + 1.8)], .35, m + ':shade', sur=(m,))
    trait_px(D, L, [(a[0] - 1.2, a[1] + 2.0), (b[0] - 1.2, b[1] - 2.6)], .4, m + ':hi', sur=(m,))
    D.poly([(c[0] - 3.0, c[1] - 1.4), (c[0] + 3.0, c[1] - 1.4), (c[0] + 3.2, c[1] + .6), (c[0] - 3.2, c[1] + .6)],
           m + ':shade')
    trait_px(D, L, [(c[0] - 2.6, c[1] - .2), (c[0] + 2.0, c[1] - 1.0)], .35, m + ':deep', sur=(m,))


def capteur(D, x, y):
    D.poly(E(x, y, 1.5, 1.45, 14), 'capteur:deep')
    poly_px(D, L, E(x, y, 1.05, 1.0, 12), 'capteur', sur=('capteur',))
    poly_px(D, L, [(x - .6, y - .6), (x, y - .6), (x, y), (x - .6, y)], 'capteur:hi', sur=('capteur',))


def rc_formes(nom='normale'):
    v = V.POSES[nom]['visage']
    D = Dessin(V.MAT)
    BR, JA = V.BRAS, V.JAMBE

    # ---- le bras lointain : la manche de maille, le poignet côtelé, la main
    D.calque('Bras lointain', 'Bras lointain')
    membre(D, BR['B'], (5.0, 4.4), 'brasB')
    trait_px(D, L, [(34.0, 29.6), (36.2, 31.4)], .4, 'brasB:deep', sur=('brasB',))           # le pli du coude
    trait_px(D, L, [(34.4, 31.8), (36.0, 32.8)], .35, 'brasB:shade', sur=('brasB',))
    trait_px(D, L, [(34.2, 25.6), (35.2, 29.0)], .4, 'brasB:hi', sur=('brasB',))
    D.rect(33.2, 35.6, 37.2, 37.4, 'brasB:shade')                                              # le poignet côtelé
    for x in (33.9, 35.1, 36.3):
        trait_px(D, L, [(x, 35.8), (x, 37.2)], .3, 'brasB:deep', sur=('brasB',))
    D.poly(E(35.2, 39.0, 2.3, 2.3, 16), 'mainB')
    trait_px(D, L, [(34.2, 40.0), (36.0, 40.4)], .3, 'mainB:deep', sur=('mainB',))

    D.calque('Jambe lointaine', 'Jambe lointaine')
    rc_jambe(D, JA['B'], (5.6, 4.8), 'jambeB', False)
    rc_basket(D, 30.6, 57.6, 'piedB')
    D.calque('Jambe proche', 'Jambe proche')
    rc_jambe(D, JA['A'], (6.0, 5.2), 'jambeA', True)
    rc_basket(D, 19.6, 57.8, 'piedA')

    # ---- le corps : le PULL en maille crème, la bête orange-rouge à pointes
    # et ses étoiles blanches, la sangle de la sacoche par-dessus
    D.calque('Corps', 'Corps')
    D.rect(23.8, 18.8, 28.8, 23.4, 'cou')
    trait_px(D, L, [(24.2, 21.0), (28.4, 21.6)], .6, 'cou:deep', sur=('cou',))
    D.poly([(16.8, 22.6), (33.8, 22.4), (36.0, 24.8), (35.2, 31.0), (34.0, 41.6), (17.8, 41.8), (16.4, 31.0),
            (14.8, 25.0)], 'chemise')
    D.trait([(22.6, 22.6), (26.2, 24.6), (29.8, 22.6)], 1.2, 'chemise:shade')                 # le col rond côtelé
    trait_px(D, L, [(23.0, 23.2), (26.2, 25.0), (29.4, 23.2)], .3, 'chemise:deep', sur=('chemise',))
    D.rect(17.8, 39.8, 34.0, 41.8, 'chemise:shade')                                            # le bas côtelé
    for x in (19.0, 20.6, 22.2, 23.8, 25.4, 27.0, 28.6, 30.2, 31.8, 33.2):
        trait_px(D, L, [(x, 40.0), (x, 41.6)], .3, 'chemise:deep', sur=('chemise',))
    # la maille : des côtes légères, les plis du tricot
    for a_, b_ in (((17.6, 26.0), (18.8, 31.6)), ((33.4, 25.6), (32.6, 30.6)), ((19.4, 34.6), (22.0, 39.2))):
        trait_px(D, L, [a_, b_], .4, 'chemise:shade', sur=('chemise',))
    k = {'o': 'bete', 'r': 'bete:shade', 'R': 'bete:deep', 'y': 'bete:hi', 'e': 'gilet:deep', 'W': 'blanc',
         's': 'chemise:shade'}
    D.motif(L, 27, 39, ["   r   r   r   ",
                        "    r  r  r    ",
                        "r   roRoRor   r",
                        " rr ooyyyoo rr ",
                        "  rooyyyyyoor  ",
                        "rrooyeyyyeyoorr",
                        "  rooyyyyyoor  ",
                        " rr ooyyyoo rr ",
                        "r   rooooor   r",
                        "     roooR     ",
                        "      rooR     ",
                        "      roor     ",
                        "       ror     ",
                        "       rRo     ",
                        "        RR     "], k, sur=('chemise',))                               # la bête à pointes
    ETOILE = ["   W   ", "   W   ", "  sWs  ", "WWWWWWW", "  sWs  ", "   W   ", "   W   "]
    D.motif(L, 28, 31, ETOILE, k, sur=('chemise',))                                             # les étoiles blanches
    D.motif(L, 39, 46, ["  W  ", " sWs ", "WWWWW", " sWs ", "  W  "], k, sur=('chemise',))
    D.motif(L, 33, 52, [" W ", "WWW", " W "], k, sur=('chemise',))
    # la sangle de la sacoche, cousue, de l'épaule lointaine à la hanche proche
    D.trait([(32.8, 22.6), (18.6, 38.2)], 2.0, 'sangle')
    couture(D, L, [(33.0, 23.6), (19.4, 38.6)], 'sangle:deep')
    trait_px(D, L, [(32.0, 22.2), (18.0, 37.6)], .3, 'sangle:hi', sur=('sangle',))
    D.rect(24.8, 29.6, 26.8, 31.8, 'boucle')
    poly_px(D, L, [(25.2, 30.2), (26.4, 30.2), (26.4, 31.2), (25.2, 31.2)], 'sangle:deep', sur=('boucle',))

    # ---- la sacoche de facteur : cuir surpiqué, deux sangles, les lettres
    D.calque('Sacoche', 'Sacoche')
    D.poly([(11.8, 32.0), (16.0, 30.8), (16.8, 35.4), (12.4, 35.8)], 'lettre')                # les lettres qui dépassent
    D.poly([(15.4, 32.0), (19.6, 32.4), (19.4, 35.8), (15.6, 35.8)], 'lettre')
    poly_px(D, L, [(14.0, 31.4), (15.6, 31.0), (15.8, 32.6), (14.2, 33.0)], 'timbre', sur=('lettre',))
    poly_px(D, L, [(17.8, 32.4), (19.2, 32.6), (19.2, 34.0), (17.8, 34.0)], 'timbre', sur=('lettre',))
    trait_px(D, L, [(12.6, 33.6), (14.6, 33.2)], .3, 'lettre:shade', sur=('lettre',))
    trait_px(D, L, [(16.2, 34.2), (18.2, 34.4)], .3, 'lettre:shade', sur=('lettre',))
    trait_px(D, L, [(15.4, 32.2), (15.6, 35.6)], .35, 'lettre:deep', sur=('lettre',))
    D.poly([(11.4, 35.2), (20.6, 34.8), (21.0, 43.0), (19.8, 43.8), (12.4, 44.0), (11.6, 43.2)], 'sacoche')
    D.poly([(11.2, 34.8), (20.8, 34.4), (20.8, 39.0), (16.0, 40.4), (11.4, 38.8)], 'rabat')
    couture(D, L, [(12.0, 38.2), (16.0, 39.6), (20.0, 38.2)], 'rabat:deep')
    couture(D, L, [(12.2, 43.0), (20.2, 42.8)], 'sacoche:deep')
    couture(D, L, [(12.0, 39.6), (12.4, 42.6)], 'sacoche:deep')
    trait_px(D, L, [(11.6, 35.2), (20.4, 34.8)], .4, 'rabat:hi', sur=('rabat',))
    trait_px(D, L, [(11.8, 36.6), (12.2, 38.4)], .35, 'rabat:hi', sur=('rabat',))
    trait_px(D, L, [(12.6, 39.6), (19.6, 40.6)], .45, 'rabat:deep', sur=('sacoche',))        # l'ombre du rabat
    for x0 in (13.6, 18.2):                                                                   # les deux sangles à boucle
        D.rect(x0 - .6, 36.8, x0 + .6, 41.8, 'sangle:shade')
        D.rect(x0 - .9, 39.6, x0 + .9, 40.8, 'boucle')
        poly_px(D, L, [(x0 - .3, 39.9), (x0 + .3, 39.9), (x0 + .3, 40.5), (x0 - .3, 40.5)], 'sangle:deep',
                sur=('boucle',))
    trait_px(D, L, [(20.4, 36.0), (20.6, 42.6)], .4, 'sacoche:deep', sur=('sacoche', 'rabat'))
    poly_px(D, L, [(15.0, 41.6), (16.8, 41.4), (16.8, 42.6), (15.0, 42.8)], 'capteur', sur=('sacoche',))  # l'étiquette

    # ---- la tête : la FRANGE droite qui tombe sur le front, lunettes rondes
    D.calque('Tête', 'Tête')
    D.poly(E(26.4, 13.4, 7.4, 7.6, 30), 'visage')
    D.poly(E(27.8, 17.4, 5.6, 4.6, 24), 'visage')
    D.poly(E(21.4, 15.4, 1.7, 2.3, 12), 'visage')
    trait_px(D, L, [(21.2, 14.4), (21.0, 16.4)], .4, 'visage:deep', sur=('visage',))
    trait_px(D, L, [(20.4, 14.0), (20.2, 16.6)], .3, 'visage:hi', sur=('visage',))
    D.poly([(20.4, 17.6), (18.4, 13.6), (18.2, 9.0), (20.0, 5.4), (23.8, 3.0), (28.6, 2.6), (32.8, 4.0),
            (35.4, 7.0), (36.0, 10.4), (35.2, 12.2), (34.2, 11.2), (33.2, 12.4), (32.0, 11.2), (30.8, 12.4),
            (29.6, 11.2), (28.4, 12.4), (27.2, 11.2), (26.0, 12.2), (24.8, 11.0), (23.6, 11.8), (22.8, 14.6),
            (22.8, 17.8)], 'cheveux')
    D.poly([(20.2, 8.2), (22.4, 5.2), (26.6, 3.6), (25.4, 5.8), (21.8, 9.4)], 'cheveux:hi')       # la lumière du dessus
    # les mèches : elles partent du sommet et retombent en frange effilée
    for pts in ([(25.4, 3.6), (25.8, 7.4), (25.6, 11.4)], [(27.6, 3.4), (28.6, 7.4), (28.8, 11.6)],
                [(30.0, 3.6), (31.4, 7.6), (32.0, 11.6)], [(32.4, 4.6), (34.0, 8.0), (34.6, 11.4)],
                [(23.2, 4.4), (22.6, 8.0), (23.4, 11.2)], [(20.6, 7.0), (19.6, 11.0), (20.6, 15.6)]):
        trait_px(D, L, pts, .35, 'cheveux:deep', sur=('cheveux',))
        trait_px(D, L, [(x - .8, y) for x, y in pts[:2]], .3, 'cheveux:hi', sur=('cheveux',))
    trait_px(D, L, [(22.0, 12.4), (22.2, 16.8)], .4, 'cheveux:deep', sur=('cheveux',))           # le favori
    trait_px(D, L, [(24.6, 12.0), (34.6, 12.0)], .45, 'visage:shade', sur=('visage',))           # l'ombre de la frange
    k = {'M': 'monture', 'W': 'blanc', 'w': 'blanc:shade', 'i': 'iris', 'I': 'iris:hi', 'p': 'iris:deep',
         'v': 'verre', 'r': 'verre:hi', 'K': 'cheveux:deep', 'k': 'cheveux:shade',
         's': 'visage:shade', 'S': 'visage:deep', 'h': 'visage:hi', 'b': 'bouche', 'B': 'bouche:deep'}
    if v == 'claque':
        yeux = [" kKKK    KKKk",
                "     K  K",
                " MMMMM  MMMMM",
                "MrvvvvMMrvvvvM",
                "MvKKKKMMvKKKKM",
                "MvWIpwMMvWIpvM",
                " MMMMM  MMMMM"]
    else:
        yeux = ["  KKKk  kKKKK",
                " K          K",
                " MMMMM  MMMMM",
                "MrKKKKMMrKKKKM",
                "MWWIpwMMWWIpvM",
                "MvWiiwMMvWiivM",
                " MMMMM  MMMMM"]
    D.motif(L, 31, 17, yeux, k)
    D.motif(L, 29, 20, ["MM"], k)
    D.motif(L, 43, 25, ["s", "S"], k)                                                           # le nez
    D.motif(L, 38, 27, ["    b", "BBBB", " ss"], k)                                             # le sourire en coin

    # ---- le bras proche : la manche de maille, le poignet côtelé, la montre
    D.calque('Bras proche', 'Bras proche')
    membre(D, BR['A'], (5.4, 4.8), 'brasA')
    trait_px(D, L, [(16.4, 26.4), (15.4, 30.6)], .45, 'brasA:hi', sur=('brasA',))
    trait_px(D, L, [(13.4, 31.0), (16.2, 32.8)], .45, 'brasA:deep', sur=('brasA',))
    trait_px(D, L, [(13.8, 33.4), (16.4, 34.6)], .35, 'brasA:shade', sur=('brasA',))
    trait_px(D, L, [(18.0, 27.0), (18.2, 30.4)], .4, 'brasA:shade', sur=('brasA',))
    D.rect(13.6, 35.6, 18.4, 37.4, 'brasA:shade')
    for x in (14.4, 15.6, 16.8, 18.0):
        trait_px(D, L, [(x, 35.8), (x, 37.2)], .3, 'brasA:deep', sur=('brasA',))
    D.poly(E(16.0, 39.4, 2.4, 2.4, 16), 'mainA')
    D.rect(14.0, 37.4, 18.0, 38.2, 'pile')
    poly_px(D, L, [(15.4, 37.2), (16.8, 37.2), (16.8, 38.4), (15.4, 38.4)], 'montre', sur=('pile',))
    trait_px(D, L, [(14.6, 40.8), (17.0, 41.2)], .3, 'mainA:deep', sur=('mainA',))
    trait_px(D, L, [(14.4, 39.0), (15.0, 38.6)], .3, 'mainA:hi', sur=('mainA',))
    return D


V.formes = rc_formes
R = Riche(V, poids=.5, poids_tete=.7, contraste=1.45, ombre=.06,
          doux=('visage', 'cou', 'mainA', 'mainB', 'lettre', 'chemise', 'brasA', 'brasB'), metal=('boucle', 'montre', 'pile'),
          )
R.brancher()
reprendre(sys.modules[__name__], V, 'flo_rc:64x80:normale')
NOM_JS = 'FLO_RC_HD'
