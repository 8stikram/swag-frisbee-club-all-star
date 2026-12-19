# -*- coding: utf-8 -*-
# LE HÉRISSON-GLITCH, REDESSINÉ (19/12/2026) : la forme transformée du
# hérisson-virus (hd_anim_herisson_glitch.py, pas touché). Même concept, mêmes
# couleurs (violet corrompu, ventre pâle, yeux rouges, glitchs cyan/magenta),
# mêmes pièces et articulations ; le DESSIN est refait pour qu'il fasse plus
# peur que le hérisson-virus :
#   - un crâne anguleux, une crête de piquants plus longs, irréguliers, cassés ;
#   - une GUEULE grande ouverte : mâchoire du haut en museau, mâchoire du bas
#     décrochée, double rangée de crocs, gencive rouge, gorge noire ;
#   - un corps maigre, nerveux, voûté, côtes saillantes, l'échine hérissée ;
#   - des bras secs aux longues GRIFFES en lames, des pattes à serres ;
#   - le BUG dans la silhouette : des tranches de pixels décalées, bordées de
#     bandes d'erreur cyan et magenta, sur la tête, le corps et les membres ;
# puis le modelé riche (hd_boss_c2.Riche) : rampes de 8 tons, plus d'ombre.
import sys, math
from hd_boss_c2 import Riche, copie_de, reprendre, trait_px, poly_px
from hd_formes import Dessin, ellipse_pts as E, membre
V = copie_de('herisson_glitch')
L = 64


def rc_epine(D, x0, y0, ang, lg, larg, cassee=False, arete=True):
    """Un piquant long et effilé ; cassé, il s'arrête net en biseau."""
    a = math.radians(ang)
    c, s = math.cos(a), math.sin(a)
    px, py = -s * larg, c * larg
    if cassee: lg *= .7
    bx, by = x0 + c * lg, y0 + s * lg
    if cassee:
        D.poly([(x0 + px, y0 + py), (bx + px * .4, by + py * .4), (bx - c * 1.2 - px * .3, by - s * 1.2 - py * .3),
                (x0 - px, y0 - py)], 'piquant')
    else:
        D.poly([(x0 + px, y0 + py), (x0 + c * lg * .55 + px * .45, y0 + s * lg * .55 + py * .45), (bx, by),
                (x0 - px, y0 - py)], 'piquant')
    if arete:                                                        # l'arête éclairée, le sillon
        trait_px(D, L, [(x0 + px * .45, y0 + py * .45), (x0 + c * lg * .8 + px * .15, y0 + s * lg * .8 + py * .15)],
                 .45, 'piquant:hi', sur=('piquant',))
        trait_px(D, L, [(x0 - px * .3, y0 - py * .3), (x0 + c * lg * .7, y0 + s * lg * .7)], .4, 'piquant:deep',
                 sur=('piquant',))


def bug(D, x0, y0, x1, y1, dx, m, gauche='glitchC', droite='glitch'):
    """Une tranche de la silhouette décalée de dx, bordée de bandes d'erreur."""
    D.rect(x0 + dx, y0, x1 + dx, y1, m)
    D.rect(x0 + dx - 1.2, y0, x0 + dx, y1, gauche)
    D.rect(x1 + dx, y0, x1 + dx + 1.0, y1, droite)


def griffes(D, x, y, m, sens=1):
    """La main sèche aux trois longues griffes en lames."""
    D.poly(E(x, y, 1.6, 1.5), m)
    for k, (dx, dy) in enumerate(((.4, 1.2), (1.4, .6), (-.6, 1.4))):
        x0, y0 = x + dx, y + dy
        pts = [(x0, y0), (x0 + sens * .9, y0 + 2.4), (x0 + sens * .1, y0 + 4.6 + .4 * (k == 0))]
        D.trait(pts, .6, 'noir')
        trait_px(D, L, pts[1:], .3, 'griffe:shade', sur=('noir',))


def serres(D, x, y, m):
    """Le pied nu et ses serres en crochet."""
    D.poly([(x - 2.4, y - .4), (x + 2.2, y - .8), (x + 4.0, y + 2.2), (x + 4.2, y + 4.0), (x - 2.8, y + 4.2),
            (x - 3.0, y + 2.0)], m)
    for dx in (1.4, 3.2, 5.0):
        D.poly([(x + dx - 1.2, y + 3.0), (x + dx + .2, y + 3.2), (x + dx + 2.2, y + 5.4), (x + dx + .6, y + 5.0),
                (x + dx - 1.0, y + 4.8)], 'noir')
        trait_px(D, L, [(x + dx + .4, y + 4.0), (x + dx + 1.8, y + 5.0)], .3, 'griffe:shade', sur=('noir',))
    D.poly([(x - 3.2, y + 2.6), (x - 2.0, y + 2.8), (x - 4.6, y + 4.8)], 'noir')            # l'ergot
    trait_px(D, L, [(x - 2.0, y), (x + 1.8, y - .4)], .4, m + ':hi', sur=(m,))


def tete_boule(D, x, y):
    for k in range(14):
        a = 360 / 14 * k
        rc_epine(D, x + 8.0 * math.cos(math.radians(a)), y + 8.0 * math.sin(math.radians(a)), a + 18,
                 5.0 + 2.2 * (k % 3 == 0), 2.2, k % 4 == 1, arete=False)
    # la gueule de la forme debout reste dessous : un paquet de piquants cassés la couvre
    D.poly([(x + 4.0, y + .4), (x + 17.0, y - .4), (x + 14.0, y + 3.0), (x + 16.8, y + 5.8), (x + 13.4, y + 7.0),
            (x + 14.8, y + 10.4), (x + 10.4, y + 10.0), (x + 9.8, y + 12.8), (x + 6.0, y + 11.0), (x + 3.0, y + 13.0),
            (x + 1.6, y + 8.0)], 'piquant')
    for a_, l_ in ((5, 15.0), (25, 15.6), (45, 14.6)):
        trait_px(D, L, [(x + 9 * math.cos(math.radians(a_)), y + 9 * math.sin(math.radians(a_))),
                        (x + l_ * math.cos(math.radians(a_)), y + l_ * math.sin(math.radians(a_)))], .4,
                 'piquant:hi', sur=('piquant',))
    D.poly(E(x, y, 9.4, 9.4), 'tete')
    for k in range(6):
        a = math.radians(60 * k)
        D.trait([(x + 1.6 * math.cos(a), y + 1.6 * math.sin(a)), (x + 8.6 * math.cos(a + .8), y + 8.6 * math.sin(a + .8))],
                .8, 'tete:deep')
    bug(D, x - 9.4, y - 2.6, x + .6, y - 1.6, 1.6, 'tete')
    bug(D, x - 1.6, y + 3.0, x + 8.0, y + 3.8, -1.8, 'tete', 'glitch', 'glitchC')
    D.poly(E(x + 4.0, y - 4.0, 1.6, 1.1), 'rouge')
    D.poly(E(x + 4.4, y - 4.2, .5, .4, 6), 'rouge:hi')


def rc_formes(nom='normale'):
    v = V.POSES[nom]['visage']
    D = Dessin(V.MAT)
    BR, JA = V.BRAS, V.JAMBE

    D.calque('Bras lointain', 'Bras lointain')
    membre(D, BR['B'], (2.0, 1.6), 'brasB')
    griffes(D, 33.8, 39.0, 'brasB')
    bug(D, 30.4, 33.0, 32.6, 33.8, 1.0, 'brasB')

    D.calque('Jambe lointaine', 'Jambe lointaine')
    membre(D, JA['B'], (2.4, 1.8), 'jambeB')
    serres(D, 27.6, 54.4, 'jambeB')
    D.calque('Jambe proche', 'Jambe proche')
    membre(D, JA['A'], (2.8, 2.0), 'jambeA')
    serres(D, 22.0, 54.6, 'jambeA')
    bug(D, 19.4, 44.4, 23.0, 45.2, -1.4, 'jambeA')
    trait_px(D, L, [(23.4, 41.0), (22.4, 46.0)], .4, 'jambeA:deep', sur=('jambeA',))

    # ---- le corps : maigre, voûté, l'échine hérissée de piquants irréguliers
    D.calque('Corps', 'Corps')
    for (x0, y0, a, lg, c) in ((21.0, 28.0, 205, 9.0, False), (20.0, 30.6, 192, 11.0, True),
                               (19.6, 33.4, 182, 10.0, False), (19.8, 36.2, 170, 8.6, True),
                               (20.8, 38.8, 156, 7.4, False)):
        rc_epine(D, x0, y0, a, lg, 2.0, c)
    D.poly([(20.6, 27.4), (26.6, 26.0), (29.8, 28.0), (31.0, 33.0), (30.2, 38.4), (27.6, 41.4), (22.4, 41.0),
            (19.4, 37.0), (18.8, 31.4)], 'corps')
    D.poly(E(26.2, 27.0, 3.0, 2.2), 'corps')                                             # le cou tendu
    D.poly([(25.0, 30.0), (29.0, 30.0), (29.8, 35.0), (28.4, 39.4), (25.6, 39.6), (24.4, 35.0)], 'ventre')
    for y in (31.6, 33.6, 35.6):                                                          # les côtes saillantes
        trait_px(D, L, [(24.8, y), (29.2, y - .6)], .45, 'ventre:deep', sur=('ventre',))
        trait_px(D, L, [(25.0, y - .7), (29.0, y - 1.2)], .35, 'ventre:hi', sur=('ventre',))
    trait_px(D, L, [(21.8, 28.4), (19.8, 33.4), (20.6, 38.4)], .45, 'corps:hi', sur=('corps',))
    trait_px(D, L, [(30.4, 30.0), (30.8, 34.0), (29.6, 38.8)], .5, 'corps:deep', sur=('corps',))
    bug(D, 17.6, 31.2, 23.6, 32.0, -1.8, 'corps')
    bug(D, 26.6, 36.6, 30.6, 37.4, 2.0, 'corps', 'glitch', 'glitchC')
    D.rect(29.4, 39.0, 33.0, 39.5, 'glitchC')

    D.calque('Bras proche', 'Bras proche')
    membre(D, BR['A'], (2.2, 1.8), 'brasA')
    trait_px(D, L, [(20.8, 31.0), (19.8, 34.0)], .4, 'brasA:hi', sur=('brasA',))
    griffes(D, 21.2, 39.8, 'brasA', -1)
    bug(D, 18.8, 35.4, 21.6, 36.2, -1.2, 'brasA', 'glitch', 'glitchC')

    D.calque('Tête', 'Tête')
    x, y = V.TETE
    if v == 'boule':
        tete_boule(D, x, y)
        return D
    # la crête : des piquants plus longs, irréguliers, cassés, dressés en arrière
    for (x0, y0, a, lg, c) in ((25.4, 11.6, 266, 13.0, False), (23.2, 12.0, 244, 16.0, True),
                               (20.8, 13.6, 222, 17.4, False), (19.4, 16.4, 200, 16.0, True),
                               (19.2, 19.6, 182, 15.0, False), (19.8, 22.6, 164, 12.6, True),
                               (21.4, 24.6, 146, 9.4, False), (28.4, 11.8, 292, 9.4, True)):
        rc_epine(D, x0, y0, a, lg, 3.2, c)
    # le crâne anguleux
    D.poly([(18.4, 15.0), (21.4, 11.0), (26.4, 9.8), (30.8, 11.2), (33.0, 14.4), (33.4, 18.0), (31.6, 22.4),
            (28.2, 25.8), (22.8, 26.0), (18.8, 22.8), (17.6, 18.6)], 'tete')
    # l'oreille pointue, déchirée de deux encoches
    D.poly([(27.0, 12.2), (30.2, 3.4), (30.8, 6.0), (32.0, 5.6), (31.8, 8.4), (33.0, 8.6), (32.8, 13.0)], 'tete')
    D.poly([(28.6, 11.4), (30.2, 5.8), (31.4, 11.8)], 'oreille')
    # la mâchoire du haut : le long museau
    D.poly([(28.0, 17.4), (37.8, 18.8), (40.6, 20.2), (40.2, 21.6), (37.4, 21.8), (29.0, 22.6)], 'museau')
    D.poly(E(40.0, 19.8, 1.3, 1.0), 'nez')
    # la gueule ouverte : la gorge noire, la gencive rouge
    D.poly([(28.6, 21.8), (39.8, 21.2), (38.8, 23.4), (36.0, 25.0), (29.4, 25.6)], 'noir')
    # la mâchoire du bas, décrochée
    D.poly([(28.6, 24.6), (36.8, 24.4), (39.0, 25.0), (38.2, 27.0), (35.0, 28.6), (29.4, 29.0)], 'museau')
    trait_px(D, L, [(29.6, 27.0), (36.4, 26.4)], .4, 'museau:hi', sur=('museau',))
    k = {'W': 'dent', 'w': 'dent:shade', 'K': 'noir', 'R': 'rouge', 'r': 'rouge:deep', 'G': 'rouge:hi',
         'c': 'glitchC', 'm': 'glitch', 'g': 'rouge:shade'}
    if v == 'normale':
        D.motif(L, 38, 29, [" gggggggggggggg",
                            " WWwWWwWWwWWwWW",
                            "  W  W  W  W  W",
                            "               ",
                            "   W  W  W  W  ",
                            "  WWwWWwWWwWWw ",
                            "  gggggggggggg "], k)
    # l'arcade, les yeux rouges qui brûlent, l'un plus gros (le bug)
    D.motif(L, 32, 15, ["KK          ",
                        " KKK    KK  ",
                        "  KKKK KKK  ",
                        "  RRGK KRGK ",
                        "  RrRR KRrR ",
                        "   RR   RR  ",
                        "            ",
                        " ccccccccc  "], dict(k, K='noir'))
    trait_px(D, L, [(28.6, 23.6), (31.4, 22.6)], .4, 'museau:deep', sur=('museau',))  # la commissure
    trait_px(D, L, [(29.4, 18.2), (37.4, 19.4)], .4, 'museau:hi', sur=('museau',))
    # le BUG : des tranches du crâne décalées, bordées d'erreur
    bug(D, 17.4, 19.6, 26.0, 20.4, -2.6, 'tete')
    bug(D, 22.0, 13.0, 30.0, 13.6, 2.2, 'tete', 'glitch', 'glitchC')
    bug(D, 30.0, 26.2, 36.0, 26.8, 1.8, 'museau')
    D.rect(27.4, 8.6, 33.4, 9.2, 'glitchC')
    return D


V.formes = rc_formes
R = Riche(V, poids=.5, poids_tete=.66)
R.brancher()
reprendre(sys.modules[__name__], V, 'herisson_glitch_rc:64x80:normale')
