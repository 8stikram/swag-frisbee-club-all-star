# -*- coding: utf-8 -*-
# MATA, REDESSINÉ (19/12/2026, alliés paquet 2) : le futur dieu de
# l'algorithme et son iPhone Duo (hd_anim_mata.py, pas touché). Même concept,
# mêmes couleurs, même taille (un peu plus petit), mêmes pièces, pivots et
# gestes ; le DESSIN est refait :
#   - la tête : la mèche balayée en couches (sillons, reflet), la nuque
#     courte, l'air SUFFISANT redessiné (un sourcil haussé, les paupières
#     mi-closes, les cils, le sourire en coin), imberbe ;
#   - le sweat noir : capuche doublée, cordons à embouts, poignets côtelés,
#     plis ; le GILET de laser game : épaulettes, bords surpiqués, et des
#     PISTES DE CIRCUIT vertes qui relient les capteurs (l'entité tech) ;
#   - l'iPhone Duo : coques, écrans à icônes, encoche, reflets, un halo ;
#     la montre connectée au poignet ;
#   - le jean : coutures orangées, rivets, l'usure aux genoux, le revers ;
#     les baskets à virgule rose, semelle épaisse, lacets ;
# puis le modelé riche (hd_boss_c2.Riche) : rampes de 8 tons, plus d'ombre.
import sys, math
from hd_boss_c2 import Riche, copie_de, reprendre, trait_px, poly_px, couture, meche_pointe
from hd_formes import Dessin, ton, ellipse_pts as E, membre

V = copie_de('mata')
L = 64
V.MAT['fil'] = ton('#ffd8a0', '#e0963c', '#b06a20', '#7a4410', '#301a04', separe=False)
V.MAT['doublure'] = ton('#6a6c86', '#26283a', '#1e2030', '#151622', '#07070c', separe=False)
V.MAT['argent'] = ton('#ffffff', '#c8ccd8', '#9096a8', '#5a6070', '#1e2028', separe=False)
BLANC = ('#ffffff', '#f2f2f6', '#d2d4e0', '#a2a6bc', '#4a4e64')
V.MAT['sweat'] = ton(*BLANC, seuils=(.26, .6, .88), groupe='sweat')
V.MAT['brasA'] = ton(*BLANC, seuils=(.28, .6, .86), groupe='brasA')
V.MAT['brasB'] = ton('#f4f4fa', '#e2e4ec', '#c2c6d4', '#9296ae', '#44485e', seuils=(.3, .6, .86), groupe='brasB')
JEAN_CLAIR = ('#e0eeff', '#9cbce8', '#7c9ed2', '#5a7cb0', '#22324e')
V.MAT['jambeA'] = ton(*JEAN_CLAIR, seuils=(.28, .58, .86), groupe='jambeA')
V.MAT['jambeB'] = ton('#d4e4f8', '#8eaedc', '#6e90c4', '#4e6ea0', '#1e2c46', seuils=(.3, .6, .86), groupe='jambeB')
V.MAT['lacet'] = ton('#ffffff', '#e8eaf2', '#c0c4d4', '#8a90a4', '#3a3e50', separe=False)


def rc_basket(D, x, y, m):
    D.poly([(x - 3.2, y - 2.8), (x + 1.4, y - 3.0), (x + 3.8, y - 1.8), (x + 6.0, y - .8), (x + 6.4, y + 1.0),
            (x - 3.4, y + 1.0)], m)
    D.rect(x - 3.4, y + .4, x + 6.4, y + 1.8, 'semelle')
    trait_px(D, L, [(x - 3.2, y + .5), (x + 6.2, y + .5)], .35, 'lacet', sur=('semelle',))
    D.poly([(x + 3.6, y - 1.6), (x + 6.2, y - .6), (x + 6.2, y + .4), (x + 3.4, y + .4)], m + ':shade')
    trait_px(D, L, [(x - 2.6, y - .2), (x - .4, y - 1.0), (x + 2.6, y - .6)], .4, 'semelle', sur=(m,))  # la virgule rose
    for k in range(2):
        trait_px(D, L, [(x - .4 + k * 1.4, y - 2.4 + k * .5), (x + .4 + k * 1.4, y - 2.0 + k * .5)], .35,
                 m + ':deep', sur=(m,))
    trait_px(D, L, [(x - 3.0, y - 2.4), (x - 1.6, y - 2.6)], .4, m + ':hi', sur=(m,))


def rc_jambe(D, pts, eps, m, proche):
    membre(D, pts, eps, m)
    (a, b, c) = pts
    # la couture orangée du côté, l'usure claire du genou, les plis, le revers
    couture(D, L, [(a[0] + 2.2, a[1] + 1.0), (b[0] + 2.0, b[1]), (c[0] + 1.8, c[1] - 1.6)], 'fil:deep', pas=3)
    poly_px(D, L, E(b[0] - .4, b[1] - 1.6, 1.4, 2.2, 10), m + ':hi', sur=(m,))
    trait_px(D, L, [(b[0] - 2.0, b[1] + .6), (b[0] + .6, b[1] + 1.2)], .4, m + ':deep', sur=(m,))
    trait_px(D, L, [(b[0] - 1.8, b[1] + 2.4), (b[0] + .2, b[1] + 2.8)], .35, m + ':shade', sur=(m,))
    trait_px(D, L, [(a[0] - 1.6, a[1] + 1.6), (a[0] + .6, a[1] + 2.2)], .35, m + ':shade', sur=(m,))
    if proche:
        poly_px(D, L, E(a[0] - 1.4, a[1] + 1.2, .4, .4, 6), 'argent', sur=(m,))               # le rivet de poche
    D.rect(c[0] - 3.0, c[1] - 1.6, c[0] + 3.0, c[1] - .2, m + ':hi')                         # le revers
    trait_px(D, L, [(c[0] - 2.8, c[1] - .2), (c[0] + 2.8, c[1] - .2)], .35, m + ':deep', sur=(m,))
    couture(D, L, [(c[0] - 2.6, c[1] - 1.0), (c[0] + 2.6, c[1] - 1.0)], 'fil:deep', pas=3)


def capteur(D, x, y):
    D.poly(E(x, y, 1.5, 1.45, 14), 'capteur:deep')
    poly_px(D, L, E(x, y, 1.05, 1.0, 12), 'capteur', sur=('capteur',))
    poly_px(D, L, [(x - .6, y - .6), (x, y - .6), (x, y), (x - .6, y)], 'capteur:hi', sur=('capteur',))


def rc_telephone(D, x0, y0, ecran, halo=True):
    """Un téléphone de l'iPhone Duo : coque, écran à icônes, encoche, reflet."""
    D.poly([(x0 - .2, y0 - .2), (x0 + 3.4, y0 - .4), (x0 + 3.6, y0 + 7.2), (x0, y0 + 7.4)], 'duo')
    D.rect(x0 + .4, y0 + .5, x0 + 3.0, y0 + 6.6, ecran)
    trait_px(D, L, [(x0 + .2, y0 - .1), (x0 + 3.2, y0 - .3)], .3, 'duo:hi', sur=('duo',))
    s = L / 48
    X0, Y0 = int((x0 + .5) * s) + 1, int((y0 + .7) * s)
    D.px(L, [(X0, Y0, 'duo:deep')], sur=(ecran,))                                               # l'encoche
    D.px(L, [(X0 - 1, Y0 + 4, ecran + ':deep'), (X0, Y0 + 4, ecran + ':deep')], sur=(ecran,))   # une notif
    trait_px(D, L, [(x0 + 2.8, y0 + .8), (x0 + .8, y0 + 3.2)], .3, ecran + ':hi', sur=(ecran,))  # le reflet en biais


def baggy(D, pts, m, w0, w1, bas, couture_vague=None):
    """Une jambe de jean BAGGY : large dès la hanche, qui s'évase et s'empile
    sur la chaussure ; l'arête claire, le pli du genou, les plis empilés en
    bas, et (option) des coutures en vagues."""
    (a, b, c) = pts
    D.poly([(a[0] - w0 / 2, a[1] - .4), (a[0] + w0 / 2, a[1] - .4), (b[0] + (w0 + w1) / 4, b[1]),
            (c[0] + w1 / 2, bas - .8), (c[0] + w1 / 2 - .4, bas), (c[0] - w1 / 2 + .2, bas),
            (c[0] - w1 / 2, bas - .8), (b[0] - (w0 + w1) / 4, b[1])], m)
    trait_px(D, L, [(a[0] - w0 / 2 + 1.2, a[1] + 1.0), (b[0] - (w0 + w1) / 4 + 1.2, b[1]),
                    (c[0] - w1 / 2 + 1.4, bas - 2.6)], .45, m + ':hi', sur=(m,))                  # l'arête claire
    trait_px(D, L, [(b[0] - 2.4, b[1] - 1.0), (b[0] + .8, b[1] + .4)], .4, m + ':deep', sur=(m,))  # le genou
    for j, dy in enumerate((3.4, 2.0, .8)):                                                      # les plis empilés
        y = bas - dy
        trait_px(D, L, [(c[0] - w1 / 2 + .6, y), (c[0] - .6, y + .6 - j * .2), (c[0] + w1 / 2 - .6, y - .2)], .35,
                 m + ':deep', sur=(m,))
    trait_px(D, L, [(c[0] - w1 / 2 + .4, bas - .3), (c[0] + w1 / 2 - .6, bas - .3)], .35, m + ':shade', sur=(m,))
    if couture_vague:
        for k_, off in enumerate((-w0 / 4, w0 / 5)):
            p_ = []
            for i in range(9):
                u_ = i / 8
                x = a[0] + off + (c[0] - a[0]) * u_ + math.sin(u_ * 7 + k_ * 2) * 1.1
                y = a[1] + 1.4 + (bas - 4.0 - a[1] - 1.4) * u_
                p_.append((x, y))
            trait_px(D, L, p_, .3, couture_vague, sur=(m,))


def rc_formes(nom='normale'):
    v = V.POSES[nom]['visage']
    D = Dessin(V.MAT)
    BR, JA = V.BRAS, V.JAMBE

    # ---- le bras lointain : la manche courte, le bras nu, le téléphone magenta
    D.calque('Bras lointain', 'Bras lointain')
    u = lambda a, b, k_: (a[0] + (b[0] - a[0]) * k_, a[1] + (b[1] - a[1]) * k_)
    membre(D, [u(BR['B'][0], BR['B'][1], .3), BR['B'][1], BR['B'][2]], (3.8, 3.4), 'mainB')
    D.trait([BR['B'][0], u(BR['B'][0], BR['B'][1], .45)], 3.8, 'brasB')
    trait_px(D, L, [u(BR['B'][0], BR['B'][1], .5), u(BR['B'][0], BR['B'][1], .62)], .5, 'brasB:deep', sur=('brasB',))
    trait_px(D, L, [(35.4, 30.2), (36.6, 31.4)], .35, 'mainB:shade', sur=('mainB',))
    rc_telephone(D, 37.6, 23.2, 'ecranB')
    D.poly(E(38.6, 29.6, 2.3, 2.1, 16), 'mainB')
    trait_px(D, L, [(37.6, 28.4), (39.8, 28.2)], .3, 'mainB:deep', sur=('mainB',))

    D.calque('Jambe lointaine', 'Jambe lointaine')
    rc_basket(D, 30.2, 57.6, 'piedB')
    baggy(D, JA['B'], 'jambeB', 6.6, 8.2, 57.2)
    D.calque('Jambe proche', 'Jambe proche')
    rc_basket(D, 20.2, 57.8, 'piedA')
    baggy(D, JA['A'], 'jambeA', 7.0, 8.8, 57.4)
    poly_px(D, L, E(19.4, 42.0, .4, .4, 6), 'argent', sur=('jambeA',))                          # le rivet de poche
    trait_px(D, L, [(17.2, 41.0), (19.6, 43.2)], .35, 'jambeA:deep', sur=('jambeA',))           # la poche

    # ---- le corps : le t-shirt blanc, simple, ses plis
    D.calque('Corps', 'Corps')
    D.rect(23.8, 18.8, 28.8, 23.4, 'cou')
    trait_px(D, L, [(24.2, 21.0), (28.4, 21.6)], .6, 'cou:deep', sur=('cou',))
    D.poly([(19.0, 22.6), (31.6, 22.4), (33.4, 23.8), (31.8, 30.0), (31.2, 41.8), (20.4, 42.0), (20.4, 30.0),
            (17.4, 24.2)], 'sweat')
    D.trait([(22.8, 22.6), (26.2, 24.4), (29.6, 22.6)], .9, 'sweat:shade')                      # le col rond
    trait_px(D, L, [(23.2, 23.0), (26.2, 24.8), (29.2, 23.0)], .3, 'sweat:deep', sur=('sweat',))
    for a_, b_ in (((19.6, 26.0), (20.4, 30.6)), ((31.6, 25.6), (31.0, 30.0)), ((21.0, 36.4), (23.4, 41.0)),
                   ((30.8, 36.6), (29.2, 41.2)), ((26.6, 30.0), (27.0, 35.6))):
        trait_px(D, L, [a_, b_], .4, 'sweat:shade', sur=('sweat',))                              # les plis du coton
    trait_px(D, L, [(19.6, 41.4), (32.0, 41.2)], .4, 'sweat:shade', sur=('sweat',))            # l'ourlet
    trait_px(D, L, [(20.0, 32.0), (20.2, 39.0)], .4, 'sweat:deep', sur=('sweat',))

    # ---- la tête : la mèche balayée, l'air suffisant
    D.calque('Tête', 'Tête')
    D.poly(E(26.4, 13.4, 7.4, 7.6, 30), 'visage')
    D.poly(E(27.8, 17.4, 5.6, 4.6, 24), 'visage')
    D.poly(E(21.4, 15.4, 1.7, 2.3, 12), 'visage')                                               # l'oreille
    trait_px(D, L, [(21.2, 14.4), (21.0, 16.4)], .4, 'visage:deep', sur=('visage',))
    trait_px(D, L, [(20.4, 14.0), (20.2, 16.6)], .3, 'visage:hi', sur=('visage',))
    # (19/12) l'ANCIENNE coupe, redemandée : calotte, nuque courte, la grande mèche balayée vers l'avant
    D.poly([(20.8, 17.6), (18.4, 14.6), (18.6, 9.6), (21.4, 6.0), (25.6, 4.0), (30.4, 4.4), (34.2, 6.8),
            (36.4, 10.8), (34.6, 10.2), (35.4, 13.0), (32.2, 10.8), (30.6, 12.6), (29.6, 10.4), (26.6, 12.2),
            (25.0, 10.6), (23.0, 13.4), (22.4, 17.4)], 'cheveux')                                  # la forme d'origine
    # les couches de la mèche : chaque mèche a son sillon et son fil de lumière
    MECHES = [((20.4, 9.0), (26.4, 4.6), (24.0, 9.0)),
              ((24.4, 6.0), (31.4, 5.0), (28.6, 8.8)),
              ((28.4, 6.0), (37.0, 10.6), (32.6, 10.0)),
              ((26.2, 8.6), (32.2, 11.4), (29.6, 10.6)),
              ((32.0, 8.0), (35.4, 13.2), (34.0, 10.6))]
    for b1, tip, b2 in MECHES:
        meche_pointe(D, L, b1, tip, b2, 'cheveux', e=.4, sur=('cheveux',))
    trait_px(D, L, [(20.2, 9.2), (23.0, 6.4), (26.6, 5.0)], .6, 'cheveux:hi', sur=('cheveux',))
    trait_px(D, L, [(27.0, 5.4), (32.8, 7.4)], .45, 'cheveux:hi', sur=('cheveux',))
    trait_px(D, L, [(19.6, 12.0), (21.4, 17.0)], .5, 'cheveux:shade', sur=('cheveux',))       # la nuque
    trait_px(D, L, [(22.4, 12.6), (22.4, 16.8)], .4, 'cheveux:deep', sur=('cheveux',))
    trait_px(D, L, [(25.4, 12.0), (35.0, 11.4)], .45, 'visage:shade', sur=('visage',))           # l'ombre de la mèche
    k = {'W': 'blanc', 'w': 'blanc:shade', 'i': 'iris', 'I': 'iris:hi', 'p': 'iris:deep', 'K': 'trait',
         's': 'visage:shade', 'S': 'visage:deep', 'h': 'visage:hi', 'b': 'bouche', 'B': 'bouche:deep',
         'D': 'divin', 'd': 'divin:shade', 'g': 'divin:deep'}
    # le sourcil lointain haussé (l'air suffisant), le proche droit
    D.motif(L, 35, 15, ["         KK", "KKKK    K  K"], k)
    if v == 'divin':
        D.motif(L, 35, 18, ["KKKKK  KKKKK", "gDDDd  gDDDd", " dDDd   DDd"], k)
        D.motif(L, 39, 25, ["     b", " BBBB", "  bb"], k)
    else:
        D.motif(L, 35, 18, ["KKKKK  KKKKK", "SwWIpK SwIpK", " wWip   Wip"], k)
        D.motif(L, 39, 26, ["   Bb", "BBBB"], k)                                                 # le sourire en coin
    D.motif(L, 44, 22, [" s", "sS"], k)                                                         # le nez
    D.px(L, [(36, 23, 'visage:hi')], sur=('visage',))

    # ---- le bras proche : la manche courte, le bras nu, la montre, le téléphone cyan
    D.calque('Bras proche', 'Bras proche')
    membre(D, [u(BR['A'][0], BR['A'][1], .3), BR['A'][1], BR['A'][2]], (4.0, 3.6), 'mainA')
    D.trait([BR['A'][0], u(BR['A'][0], BR['A'][1], .45)], 4.0, 'brasA')
    trait_px(D, L, [u(BR['A'][0], BR['A'][1], .5), u(BR['A'][0], BR['A'][1], .64)], .5, 'brasA:deep', sur=('brasA',))
    trait_px(D, L, [(16.6, 25.6), (16.0, 27.6)], .4, 'brasA:shade', sur=('brasA',))
    trait_px(D, L, [(15.0, 30.0), (16.0, 32.4)], .35, 'mainA:hi', sur=('mainA',))
    D.rect(19.6, 31.0, 21.0, 34.0, 'duo')                                                       # la montre connectée
    poly_px(D, L, [(19.8, 31.6), (20.8, 31.6), (20.8, 33.2), (19.8, 33.2)], 'capteur', sur=('duo',))
    rc_telephone(D, 22.4, 25.8, 'ecranA')
    D.poly(E(23.4, 32.6, 2.4, 2.2, 16), 'mainA')
    trait_px(D, L, [(22.2, 31.4), (24.4, 31.2)], .3, 'mainA:deep', sur=('mainA',))
    trait_px(D, L, [(22.0, 33.4), (24.0, 33.8)], .3, 'mainA:shade', sur=('mainA',))
    return D


V.formes = rc_formes
R = Riche(V, poids=.5, poids_tete=.7, contraste=1.45, ombre=.06, ombre_mat={'visage': -.07},
          doux=('visage', 'cou', 'mainA', 'mainB'), metal=('argent', 'duo'))
R.brancher()
reprendre(sys.modules[__name__], V, 'mata_rc:64x80:normale')
NOM_JS = 'MATA_RC_HD'
