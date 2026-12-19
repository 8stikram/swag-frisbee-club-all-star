# -*- coding: utf-8 -*-
# MASSINE, REDESSINÉ (19/12/2026, alliés paquet 2) : le survivant aux rollers,
# le plus grand des quatre (hd_anim_massine.py, pas touché). Même concept,
# mêmes couleurs, même taille, mêmes pièces, pivots et gestes ; le DESSIN est
# refait :
#   - la peau entre l'arabe et le blanc (un hâle mat et chaud), les cheveux
#     entre le noir et le brun, courts, la mèche relevée devant, le dégradé
#     sur la tempe ;
#   - les LUNETTES rectangulaires plus nettes (reflet, iris, pupille), les
#     sourcils épais, le nez, la PETITE MOUSTACHE fine bien dessinée ;
#   - le T-SHIRT BLANC (gros cœur rouge brillant, lettrage « Swag » en script noir), le cargo beige ;
#     surpiquée, cordons à embouts d'argent, poignets et bas côtelés, plis ;
#   - le CASQUE AUDIO autour du cou (pour la hardstyle) ;
#   - le cargo kaki : poche à rabat et bouton, plis aux genoux, le bas serré ;
#   - les ROLLERS : bottine lacée, sangle à boucle, platine d'alu, quatre roues
#     vert fluo à moyeu, le frein au talon ;
# puis le modelé riche (hd_boss_c2.Riche) : rampes de 8 tons, plus d'ombre.
import sys
from hd_boss_c2 import Riche, copie_de, reprendre, trait_px, poly_px, couture
from hd_formes import Dessin, ton, ellipse_pts as E, membre

V = copie_de('massine')
L = 64
PEAU = ('#f0c49a', '#d6a176', '#b8815a', '#8c5c3c', '#3e200e')
CHEVEUX = ('#5e4434', '#2a1c15', '#1f150f', '#140d09', '#060302')
for n_ in ('visage', 'cou', 'mainA', 'mainB'):
    V.MAT[n_] = ton(*PEAU, seuils=(.24, .6, .88) if n_ == 'visage' else (.3, .62, .88), groupe=n_)
V.MAT['cheveux'] = ton(*CHEVEUX, seuils=(.26, .56, .84), groupe='cheveux')
V.MAT['moust'] = ton('#5a4232', '#33231a', '#2a1c14', '#1c120c', '#0a0604', separe=False)
V.MAT['casque'] = ton('#7a8098', '#2a2e3e', '#20232f', '#161822', '#08090e', seuils=(.3, .6, .86), groupe='casque')
V.MAT['doublure'] = ton('#8a5ac8', '#4a2286', '#3a1a6c', '#2a1050', '#12062a', separe=False)
BLANC = ('#ffffff', '#f2f2f6', '#d2d4e0', '#a2a6bc', '#4a4e64')
CARGO = ('#f4ead0', '#d2c29a', '#b4a27a', '#8a7a56', '#3e3420')
V.MAT['hoodie'] = ton(*BLANC, seuils=(.26, .6, .88), groupe='hoodie')
V.MAT['brasA'] = ton(*BLANC, seuils=(.28, .6, .86), groupe='brasA')
V.MAT['brasB'] = ton('#f4f4fa', '#e2e4ec', '#c2c6d4', '#9296ae', '#44485e', seuils=(.3, .6, .86), groupe='brasB')
for n_ in ('jambeA', 'jambeB', 'poche'):
    V.MAT[n_] = ton(*CARGO, seuils=(.28, .58, .86), groupe=n_)
V.MAT['coeur'] = ton('#ffd0d4', '#e8222e', '#b81420', '#7a0a12', '#300406', separe=False)
V.MAT['encre_t'] = ton('#3a3a44', '#101014', '#101014', '#101014', '#050507', separe=False)
V.MAT['lacet'] = ton('#ffffff', '#e8eaf2', '#c0c4d4', '#8a90a4', '#3a3e50', separe=False)


def rc_roller(D, x, y, m, mr):
    """La bottine de roller lacée, sa sangle, la platine, quatre roues, le frein."""
    D.poly([(x - 3.2, y - 8.0), (x + 2.6, y - 8.0), (x + 3.0, y - 4.8), (x + 5.8, y - 4.0), (x + 6.2, y - 2.4),
            (x - 3.4, y - 2.4)], m)
    D.rect(x - 3.2, y - 8.2, x + 2.6, y - 6.8, m + ':hi')                                   # le col rembourré
    trait_px(D, L, [(x - 3.0, y - 6.8), (x + 2.4, y - 6.8)], .3, m + ':deep', sur=(m,))
    D.motif(L, int((x + .4) * 4 / 3), int((y - 6.4) * 4 / 3), ["l", " L", "l"], {'l': 'lacet:shade', 'L': 'lacet:deep'},
            sur=(m,))                                                                        # les lacets
    trait_px(D, L, [(x - 3.0, y - 4.6), (x + .6, y - 4.6)], .35, mr + ':deep', sur=(m,))   # la sangle à boucle
    D.px(L, [(int((x + 1.0) * 4 / 3), int((y - 4.6) * 4 / 3), 'platine:hi')], sur=(m,))
    trait_px(D, L, [(x - 3.0, y - 3.0), (x + 6.0, y - 3.0)], .35, m + ':deep', sur=(m,))   # la semelle
    trait_px(D, L, [(x + 3.4, y - 4.4), (x + 5.6, y - 3.6)], .35, m + ':hi', sur=(m,))
    D.rect(x - 3.4, y - 2.8, x + 6.2, y - 1.8, 'platine')                                   # la platine d'alu
    trait_px(D, L, [(x - 3.2, y - 2.6), (x + 6.0, y - 2.6)], .3, 'platine:hi', sur=('platine',))
    D.poly([(x - 4.4, y - 2.4), (x - 3.2, y - 2.4), (x - 3.2, y - .4), (x - 4.6, y - .8)], m + ':shade')  # le frein
    for k in range(4):
        cx = x - 2.0 + k * 2.6
        D.poly(E(cx, y - 1.0, 1.15, 1.1, 12), mr)
        poly_px(D, L, E(cx, y - 1.0, .45, .45, 6), 'platine:hi', sur=(mr,))                 # le moyeu
        trait_px(D, L, [(cx - .9, y - 1.7), (cx - .2, y - 1.9)], .3, mr + ':hi', sur=(mr,))


def rc_jambe(D, pts, eps, m, poche):
    membre(D, pts, eps, m)
    (a, b, c) = pts
    if poche:                                                                                  # la poche à rabat
        D.poly([(a[0] - 3.4, a[1] + 3.2), (a[0] + 1.4, a[1] + 3.0), (a[0] + 1.6, a[1] + 8.4),
                (a[0] - 3.2, a[1] + 8.6)], 'poche')
        D.poly([(a[0] - 3.6, a[1] + 3.0), (a[0] + 1.6, a[1] + 2.8), (a[0] + 1.6, a[1] + 4.6),
                (a[0] - 3.6, a[1] + 4.8)], 'poche:hi')
        trait_px(D, L, [(a[0] - 3.6, a[1] + 4.8), (a[0] + 1.6, a[1] + 4.6)], .35, 'poche:deep', sur=('poche',))
        poly_px(D, L, E(a[0] - 1.0, a[1] + 4.0, .45, .45, 6), 'platine', sur=('poche',))
    # les plis au genou, l'arête claire, le bas serré
    trait_px(D, L, [(b[0] - 2.2, b[1] - 1.0), (b[0] + .4, b[1] + .2)], .4, m + ':deep', sur=(m,))
    trait_px(D, L, [(b[0] - 1.8, b[1] + 1.0), (b[0] + 1.0, b[1] + 1.8)], .35, m + ':shade', sur=(m,))
    trait_px(D, L, [(b[0] + 1.2, b[1] + 2.8), (c[0] + .6, c[1] - 3.0)], .35, m + ':hi', sur=(m,))
    trait_px(D, L, [(b[0] + 1.4, b[1] - 6.0), (b[0] + 1.6, b[1] - 1.8)], .35, m + ':hi', sur=(m,))
    D.rect(c[0] - 3.0, c[1] - 2.0, c[0] + 2.8, c[1] - .8, m + ':deep')
    couture(D, L, [(c[0] - 2.6, c[1] - 1.4), (c[0] + 2.4, c[1] - 1.4)], m + ':hi')


# le lettrage du t-shirt : un mot à lui, « Swag », en gros script noir arrondi
GLYPHES = {
    'S': [" KKK", "KK  ", " KK ", "  KK", "KKK ", "    ", "    "],
    'w': ["     ", "     ", "K   K", "K K K", " K K ", "     ", "     "],
    'a': ["   ", "   ", " KK", "K K", " KK", "   ", "   "],
    'g': ["   ", "   ", " KK", "K K", " KK", "  K", "KK "],
}


def lettrage(mot):
    rows = [''] * 7
    for i, ch in enumerate(mot):
        g = GLYPHES[ch]
        w = max(len(r) for r in g)
        for j in range(7):
            rows[j] += g[j].ljust(w) + (' ' if i == 0 else '')
    return rows


COEUR = ["  rrr rrr ",
         " rhhrrrrrr",
         " rhrrrrrrR",
         " rrrrrrrrR",
         "  rrrrrrR ",
         "   rrrrR  ",
         "    rrR   ",
         "     R    "]


def rc_formes(nom='normale'):
    v = V.POSES[nom]['visage']
    D = Dessin(V.MAT)
    BR, JA = V.BRAS, V.JAMBE
    u = lambda a, b, k: (a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k)

    # ---- le bras lointain : la manche courte, le bras nu
    D.calque('Bras lointain', 'Bras lointain')
    membre(D, [u(BR['B'][0], BR['B'][1], .3), BR['B'][1], BR['B'][2]], (3.8, 3.4), 'mainB')
    D.trait([BR['B'][0], u(BR['B'][0], BR['B'][1], .45)], 3.8, 'brasB')
    trait_px(D, L, [u(BR['B'][0], BR['B'][1], .5), u(BR['B'][0], BR['B'][1], .62)], .5, 'brasB:deep', sur=('brasB',))
    trait_px(D, L, [(34.6, 28.6), (35.4, 30.4)], .35, 'mainB:shade', sur=('mainB',))
    D.poly(E(35.0, 35.6, 2.3, 2.3, 16), 'mainB')
    trait_px(D, L, [(33.8, 36.6), (35.8, 37.0)], .3, 'mainB:deep', sur=('mainB',))

    D.calque('Jambe lointaine', 'Jambe lointaine')
    rc_jambe(D, JA['B'], (5.8, 5.2), 'jambeB', False)
    rc_roller(D, 30.2, 60.0, 'rollerB', 'roueB')
    D.calque('Jambe proche', 'Jambe proche')
    rc_jambe(D, JA['A'], (6.2, 5.6), 'jambeA', True)
    rc_roller(D, 20.4, 60.0, 'rollerA', 'roueA')

    # ---- le corps : le t-shirt blanc, le cœur rouge brillant et le lettrage
    D.calque('Corps', 'Corps')
    D.rect(24.0, 15.2, 28.6, 20.0, 'cou')
    trait_px(D, L, [(24.4, 17.4), (28.4, 18.0)], .6, 'cou:deep', sur=('cou',))
    D.poly([(18.6, 19.4), (32.0, 19.2), (34.0, 20.6), (33.2, 27.0), (32.4, 38.4), (19.6, 38.6), (19.4, 27.0),
            (16.8, 21.0)], 'hoodie')
    D.trait([(22.8, 19.2), (26.2, 21.0), (29.8, 19.2)], .9, 'hoodie:shade')                  # le col côtelé
    trait_px(D, L, [(23.4, 19.6), (26.2, 21.4), (29.4, 19.6)], .3, 'hoodie:deep', sur=('hoodie',))
    # les plis du coton : sous les bras, à la taille, l'ourlet
    for a_, b_ in (((19.4, 22.6), (20.2, 27.6)), ((31.8, 22.2), (31.2, 26.8)), ((20.6, 33.6), (22.8, 37.4)),
                   ((31.0, 34.0), (29.6, 37.6))):
        trait_px(D, L, [a_, b_], .4, 'hoodie:shade', sur=('hoodie',))
    trait_px(D, L, [(19.6, 37.8), (32.0, 37.6)], .4, 'hoodie:shade', sur=('hoodie',))
    trait_px(D, L, [(20.0, 30.0), (20.2, 36.0)], .4, 'hoodie:deep', sur=('hoodie',))
    k = {'r': 'coeur', 'R': 'coeur:deep', 'h': 'coeur:hi', 'K': 'encre_t'}
    D.motif(L, 31, 31, COEUR, k, sur=('hoodie',))
    D.motif(L, 27, 35, lettrage('Swag'), k, sur=('hoodie', 'coeur'))

    # ---- la tête : raie au milieu, deux rideaux brun-noir
    D.calque('Tête', 'Tête')
    D.poly(E(26.6, 9.8, 7.0, 7.4, 30), 'visage')
    D.poly(E(28.0, 13.4, 5.4, 4.6, 24), 'visage')
    D.poly(E(21.6, 11.4, 1.7, 2.3, 12), 'visage')
    trait_px(D, L, [(21.4, 10.4), (21.2, 12.4)], .4, 'visage:deep', sur=('visage',))
    trait_px(D, L, [(20.6, 10.2), (20.4, 12.6)], .3, 'visage:hi', sur=('visage',))
    D.poly([(20.8, 13.8), (19.0, 10.4), (19.0, 6.0), (21.2, 2.8), (24.8, 1.0), (29.0, .6), (32.8, 1.6), (35.2, 3.6),
            (36.0, 6.6), (35.8, 9.2), (34.6, 8.2), (33.0, 6.4), (31.2, 4.6), (29.6, 3.4), (28.2, 4.8), (26.4, 6.8),
            (24.6, 8.6), (23.6, 10.0), (22.8, 13.8)], 'cheveux')
    # les deux rideaux : des mèches qui partent de la raie et retombent
    for pts in ([(29.4, 1.6), (32.0, 3.0), (34.4, 5.6), (35.4, 8.4)], [(29.0, 2.2), (31.2, 4.0), (33.4, 6.6)],
                [(28.8, 1.6), (26.0, 3.2), (23.6, 5.8), (21.8, 9.4)], [(28.4, 2.6), (25.8, 4.8), (24.2, 7.6)],
                [(27.0, 1.4), (23.6, 2.8), (20.6, 6.2), (20.2, 10.6)]):
        trait_px(D, L, pts, .35, 'cheveux:deep', sur=('cheveux',))
    trait_px(D, L, [(30.4, 1.4), (33.0, 2.8), (34.6, 4.8)], .4, 'moust:hi', sur=('cheveux',))    # les reflets
    trait_px(D, L, [(27.8, 1.2), (24.8, 2.4), (22.4, 4.8)], .45, 'moust:hi', sur=('cheveux',))
    trait_px(D, L, [(29.3, .8), (29.4, 3.0)], .4, 'visage:shade', sur=('cheveux',))             # la raie
    trait_px(D, L, [(26.6, 7.6), (29.2, 4.6), (32.6, 7.2), (34.6, 8.8)], .4, 'visage:shade', sur=('visage',))
    k = {'M': 'monture', 'W': 'blanc', 'i': 'iris', 'I': 'iris:hi', 'p': 'iris:deep', 'r': 'reflet',
         'v': 'reflet:shade', 'K': 'cheveux:deep', 'k': 'cheveux:base', 's': 'visage:shade', 'S': 'visage:deep', 'b': 'bouche',
         'B': 'bouche:deep', 'o': 'moust', 'd': 'blanc'}
    D.motif(L, 33, 10, [" KKKKk  kKKKK", "K           k"], k)
    if v == 'ambiance':
        D.motif(L, 33, 12, ["MMMMMM MMMMMM", "MrvvvMMMrvvvM", "MKKKvM MKKKvM", "MMMMMM MMMMMM"], k)
        D.motif(L, 39, 19, ["oooo", "", "BBBB", " bdb"], k)
    else:
        D.motif(L, 33, 12, ["MMMMMM MMMMMM", "MrWIpMMMrWIpM", "MvWiiM MvWiiM", "MMMMMM MMMMMM"], k)
        D.motif(L, 39, 19, ["oooo", "", "BBb"], k)                                              # la petite moustache
    D.motif(L, 30, 13, ["MMM"], k)
    D.motif(L, 44, 16, ["s", "sS"], k)

    # ---- le bras proche : la manche courte, le bras nu
    D.calque('Bras proche', 'Bras proche')
    membre(D, [u(BR['A'][0], BR['A'][1], .3), BR['A'][1], BR['A'][2]], (4.0, 3.6), 'mainA')
    D.trait([BR['A'][0], u(BR['A'][0], BR['A'][1], .45)], 4.0, 'brasA')
    trait_px(D, L, [u(BR['A'][0], BR['A'][1], .5), u(BR['A'][0], BR['A'][1], .64)], .5, 'brasA:deep', sur=('brasA',))
    trait_px(D, L, [(16.8, 22.4), (15.8, 24.6)], .4, 'brasA:shade', sur=('brasA',))
    trait_px(D, L, [(14.0, 28.0), (15.6, 30.6)], .35, 'mainA:hi', sur=('mainA',))
    trait_px(D, L, [(16.6, 29.0), (17.4, 31.6)], .35, 'mainA:shade', sur=('mainA',))
    D.poly(E(16.2, 36.0, 2.4, 2.4, 16), 'mainA')
    trait_px(D, L, [(14.8, 37.4), (17.2, 37.8)], .3, 'mainA:deep', sur=('mainA',))
    return D


V.formes = rc_formes
R = Riche(V, poids=.5, poids_tete=.7, contraste=1.45, ombre=.06, ombre_mat={'cheveux': .14, 'visage': -.14, 'cou': -.06},
          doux=('visage', 'cou', 'mainA', 'mainB'), metal=('platine', 'roueA', 'roueB', 'casque'))
R.brancher()
reprendre(sys.modules[__name__], V, 'massine_rc:64x80:normale')
NOM_JS = 'MASSINE_RC_HD'
