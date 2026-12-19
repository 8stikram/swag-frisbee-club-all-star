# -*- coding: utf-8 -*-
# KAIBAGRID ROCKETMONSTER, COUPE B : en pointes (barbe de 3 jours) (voir hd_kaiba_coupes.py).
# Le reste est la fiche hd_anim_kaibagrid_rocketmonster_rc.py.
# KAIBAGRID ROCKETMONSTER, REDESSINÉ (19/12/2026) : le dresseur-duelliste
# (hd_anim_kaibagrid_rocketmonster_d.py, pas touché). Même concept, mêmes
# couleurs (blanc, violet d'Umbra, or, noir), même visage, mêmes pièces et
# articulations ; le DESSIN est refait, plus élégant et plus dramatique :
#   - un MANTEAU plus long et plus ample, aux bords qui CLAQUENT en pointes,
#     doublure violette bien visible, galons d'or, grands plis ombrés gris-bleu
#     (pièces de cape « manteau » et « manteau_bas » que le moteur fait onduler) ;
#   - un GRAND COL dressé, cerclé d'or, qui encadre la tête ;
#   - une CEINTURE et des SANGLES croisées (boucles d'or, cage-balles) ;
#   - des BOTTES HAUTES à sangles, boucles, genouillère et bout ferré ;
#   - le DISQUE DE DUEL redessiné : lame en éventail, cinq emplacements de
#     cartes, compteur de points lumineux, cerclage d'or ;
#   - le BÉBÉ MONSTRE plus mignon : grosse tête ronde, grands yeux brillants,
#     joues roses, petit sourire, ombré en volume ;
# puis le modelé riche (hd_boss_c2.Riche) : rampes de 8 tons, plus d'ombre.
import sys, math
from hd_boss_c2 import Riche, copie_de, reprendre, trait_px, poly_px, couture
from hd_formes import Dessin, ellipse_pts as E
V = copie_de('kaibagrid_rocketmonster_d')
L = 96
REFAITS = ('Manteau bas', 'Manteau', 'Col')


def rc_tignasse(lignes):
    """La tignasse en mèches (reflets en haut à gauche, ombre en bas à droite)."""
    g = [list(r) for r in lignes]
    H_ = len(g)
    at = lambda x, y: g[y][x] if 0 <= y < H_ and 0 <= x < len(g[y]) else ' '
    chev = set('GHEI')
    out = [r[:] for r in g]
    for y in range(min(H_, 16)):
        for x in range(len(g[y])):
            if g[y][x] != 'G': continue
            if at(x, y - 1) not in chev or at(x - 1, y) not in chev: out[y][x] = 'E'
            elif at(x + 1, y) == 'H' and y < 12: out[y][x] = 'E'
            elif at(x, y + 1) not in chev or at(x + 1, y) not in chev: out[y][x] = 'H'
            elif x > 14 and (x + y) % 4 == 0: out[y][x] = 'H'
    return [''.join(r) for r in out]


import hd_kaiba_coupes as KC
KC.appliquer(V, 'b')


def rc_botte(D, x, y, m):
    """La botte haute du duelliste : la tige jusqu'au genou, deux sangles à
    boucle d'or, la genouillère, le bout et le talon ferrés."""
    D.poly([(x - 3.2, y - 12.6), (x + 3.0, y - 12.8), (x + 3.0, y - 2.6), (x + 6.2, y - 1.2), (x + 6.6, y + 1.8),
            (x - 3.4, y + 1.8)], m)
    D.poly([(x - 3.8, y - 14.0), (x + 3.6, y - 14.2), (x + 3.2, y - 11.6), (x - 3.4, y - 11.4)], m)     # le revers
    D.poly([(x - 1.2, y - 14.6), (x + 2.4, y - 14.6), (x + 2.6, y - 12.0), (x - 1.0, y - 12.0)], 'disque')  # genouillère
    trait_px(D, L, [(x - .8, y - 14.2), (x + 2.0, y - 14.2)], .35, 'disque:hi', sur=('disque',))
    for yy in (y - 9.0, y - 5.6):                                                          # les sangles
        D.trait([(x - 3.2, yy), (x + 3.0, yy - .3)], .8, m + ':deep')
        D.rect(x + .6, yy - .9, x + 2.0, yy + .5, 'or')
    trait_px(D, L, [(x - 2.2, y - 10.6), (x - 2.0, y - 1.0)], .5, m + ':hi', sur=(m,))
    trait_px(D, L, [(x + 2.2, y - 11.0), (x + 2.2, y - 3.0)], .4, m + ':shade', sur=(m,))
    D.poly([(x + 3.8, y - .6), (x + 6.6, y + .2), (x + 6.6, y + 1.8), (x + 3.6, y + 1.8)], 'disque')    # le bout ferré
    D.rect(x - 3.4, y + .8, x - 1.0, y + 2.4, 'disque:shade')                                         # le talon
    D.rect(x - 1.0, y + 1.2, x + 6.6, y + 1.8, m + ':deep')


def rc_bebe(D, x, y, v):
    """Le bébé monstre, plus mignon : grosse tête ronde, grandes oreilles,
    grands yeux brillants, joues roses, ventre crème, petite queue."""
    D.poly([(x - 1.6, y - 2.2), (x - 3.4, y - 6.2), (x - .2, y - 3.2)], 'bebe')            # les oreilles
    D.poly([(x - 3.4, y - 6.2), (x - 2.8, y - 4.8), (x - 2.0, y - 5.4)], 'oeil')
    D.poly([(x + 1.0, y - 3.0), (x + 2.8, y - 6.6), (x + 2.6, y - 2.2)], 'bebe')
    D.poly([(x + 2.8, y - 6.6), (x + 2.2, y - 5.2), (x + 3.0, y - 5.2)], 'oeil')
    D.poly([(x + 2.6, y + .2), (x + 5.2, y - 1.8), (x + 4.6, y + .8), (x + 5.2, y + 1.8), (x + 2.8, y + 1.4)],
           'umbra:base')                                                                     # l'ailette
    D.trait([(x + 1.8, y + 2.2), (x + 3.8, y + 3.2), (x + 4.6, y + 2.0)], .7, 'bebe')        # la queue
    D.poly(E(x + 4.8, y + 1.8, .7, .7, 8), 'umbra:hi')                                       # sa pointe
    D.poly(E(x, y, 3.2, 2.9, 22), 'bebe')
    D.poly(E(x + .4, y + 1.6, 1.6, 1.1, 14), 'ventre')
    D.poly(E(x - 2.6, y + 1.2, 1.0, .9, 10), 'bebe')                                         # la patte au col
    trait_px(D, L, [(x - 2.2, y - 2.0), (x - .4, y - 2.8)], .4, 'bebe:hi', sur=('bebe',))
    trait_px(D, L, [(x + 2.6, y - .6), (x + 2.4, y + 1.6)], .4, 'bebe:shade', sur=('bebe',))
    ex, ey = round(x * 2), round(y * 2)
    k = {'k': 'oeil', 'w': 'blanc', 'r': 'bouche', 'p': 'levre', 'b': 'iris'}
    if v == 'rire':
        D.motif(L, ex - 3, ey - 2, [" k    k ", "k k  k k", "   rr   ", " p    p "], k)
    else:
        D.motif(L, ex - 3, ey - 3, [" kk  kk", "kwk kwk", "kkb kkb", " k   k ", "p  r  p"], k)


V.botte = rc_botte
V.bebe = rc_bebe


def manteau(D):
    """Le manteau long, ample, aux bords qui claquent en pointes."""
    def pli(m, pts, larg=1.1):
        trait_px(D, L, pts, larg, m + ':shade', sur=(m,))
        trait_px(D, L, pts, .4, m + ':deep', sur=(m,))
        trait_px(D, L, [(x - larg * .9, y) for x, y in pts], .4, m + ':hi', sur=(m,))
    D.calque('Manteau bas', 'Manteau bas')
    bas = [(20.6, 18.0), (16.0, 19.0), (11.6, 26.0), (7.0, 36.0), (2.6, 46.0), (.4, 55.0), (3.4, 53.0),
           (2.6, 59.4), (6.6, 55.4), (8.0, 59.6), (11.0, 55.6), (13.4, 59.4), (15.6, 55.4), (17.6, 58.8),
           (18.6, 50.0), (19.6, 36.0)]
    D.poly(bas, 'manteau')
    D.poly([(7.0, 36.0), (2.6, 46.0), (.4, 55.0), (3.4, 53.0), (2.6, 59.4), (6.6, 55.4), (8.0, 46.0),
            (10.6, 35.0)], 'doublure')
    trait_px(D, L, [(8.6, 40.0), (5.0, 52.0)], .45, 'doublure:hi', sur=('doublure',))
    for i in range(len(bas) - 1):                                                         # le galon d'or au bas
        a, b = bas[i], bas[i + 1]
        if a[1] > 52 and b[1] > 52: D.trait([a, b], .6, 'or')
    pli('manteau', [(14.6, 30.0), (12.0, 42.0), (9.6, 54.0)])
    pli('manteau', [(17.4, 34.0), (16.2, 45.0), (14.6, 55.4)])
    pli('manteau', [(19.0, 40.0), (18.2, 50.0)], .9)
    D.calque('Manteau', 'Manteau')
    D.poly([(20.6, 18.0), (16.0, 19.0), (11.6, 26.0), (7.0, 36.0), (5.4, 40.0), (24.0, 40.0), (24.0, 18.6)],
           'manteau')
    D.poly([(7.0, 36.0), (5.4, 40.0), (9.2, 40.0), (10.6, 35.0)], 'doublure')
    pli('manteau', [(15.0, 28.0), (12.6, 40.0)])
    pli('manteau', [(17.8, 31.0), (16.8, 40.0)])
    trait_px(D, L, [(16.6, 19.8), (11.6, 29.0)], .5, 'manteau:hi', sur=('manteau',))
    poly_px(D, L, [(18.0, 22.0), (21.4, 22.6), (21.6, 34.0), (18.6, 38.0), (16.8, 33.0)], 'manteau:shade',
            sur=('manteau',))                                                               # sous le bras proche
    # le GRAND COL dressé derrière la tête, cerclé d'or
    D.calque('Col', 'Col')
    col = [(18.4, 19.0), (16.0, 10.0), (15.8, 3.0), (17.4, .6), (20.4, 3.4), (22.4, 9.0), (23.4, 13.4),
           (23.6, 18.6)]
    D.poly(col, 'manteau')
    D.poly([(19.2, 18.4), (17.4, 10.0), (17.4, 4.4), (19.6, 5.4), (21.4, 10.0), (22.4, 18.2)], 'doublure')
    D.trait([(16.0, 10.0), (15.8, 3.0), (17.4, .6), (20.4, 3.4)], .6, 'or')
    trait_px(D, L, [(18.2, 6.0), (19.6, 16.6)], .4, 'doublure:deep', sur=('doublure',))
    trait_px(D, L, [(16.8, 4.0), (17.2, 14.0)], .4, 'manteau:shade', sur=('manteau',))


def corps(D):
    """Les ajouts du buste : la grande pointe avant du col, la ceinture, les
    sangles croisées, les ombres portées."""
    D.calque('Corps', 'Corps')
    # la pointe avant du col, plus haute, cerclée d'or, contre la joue
    D.poly([(32.0, 18.8), (32.8, 9.4), (35.6, 10.4), (35.4, 19.0)], 'col')
    D.poly([(32.6, 18.4), (33.4, 11.4), (34.4, 12.0), (34.0, 18.4)], 'doublure')
    D.trait([(32.8, 9.4), (35.6, 10.4), (35.4, 19.0)], .5, 'or')
    # l'ombre portée de la tête et du col sur le haut de l'uniforme
    poly_px(D, L, [(18.6, 18.4), (34.2, 18.2), (34.0, 20.4), (31.0, 21.0), (22.0, 21.2), (18.4, 20.6)],
            'unif:shade', sur=('unif',))
    # la sangle croisée sur le torse : du haut de l'épaule à la hanche, boucle d'or
    D.trait([(31.6, 19.2), (21.0, 32.0)], 1.3, 'ceinture')
    trait_px(D, L, [(31.2, 19.0), (20.8, 31.6)], .3, 'ceinture:hi', sur=('ceinture',))
    D.rect(25.4, 25.0, 27.2, 26.8, 'or')
    D.rect(25.9, 25.5, 26.7, 26.3, 'ceinture:deep')
    # la seconde ceinture, basse, de travers, ses cage-balles
    D.trait([(19.0, 36.4), (33.8, 38.0)], 1.1, 'ceinture')
    for x, y in ((21.6, 37.6), (25.2, 38.0)):
        V.cage_balle(D, x, y + .4, 1.2, lueur=False)
    # les galons d'or le long des pans de devant
    D.trait([(20.8, 19.2), (21.6, 27.0), (21.0, 40.0), (19.8, 52.0)], .45, 'or')
    D.trait([(33.8, 19.0), (34.2, 24.0), (34.4, 32.0), (34.0, 44.0), (34.6, 51.6)], .45, 'or')
    for a, b in (((19.4, 26.0), (18.4, 48.0)), ((36.0, 26.0), (37.0, 48.0))):
        trait_px(D, L, [a, b], .9, 'pan:shade', sur=('pan',))
        trait_px(D, L, [a, b], .35, 'pan:deep', sur=('pan',))
    poly_px(D, L, [(33.8, 20.0), (36.6, 22.4), (37.2, 30.0), (34.4, 29.0)], 'pan:shade', sur=('pan',))


def disque(D):
    """Le disque de duel : la lame en éventail, cinq cartes, le compteur."""
    D.calque('Bras lointain', 'Bras lointain')
    D.poly([(33.0, 23.6), (36.2, 21.6), (44.6, 23.6), (45.4, 26.6), (44.0, 28.2), (36.4, 27.2), (33.4, 27.0)],
           'disque')
    D.trait([(36.2, 21.6), (44.6, 23.6), (45.4, 26.6), (44.0, 28.2)], .6, 'or')
    D.trait([(36.4, 27.2), (44.0, 28.2)], .45, 'disque:deep')
    for k in range(5):                                                                     # les cinq emplacements
        x0 = 36.4 + 1.6 * k
        D.poly([(x0, 22.6 + .4 * k), (x0 + 1.2, 22.9 + .4 * k), (x0 + 1.2, 26.4 + .2 * k), (x0, 26.2 + .2 * k)],
               'disque:shade')
        trait_px(D, L, [(x0, 22.8 + .4 * k), (x0 + 1.0, 23.0 + .4 * k)], .3, 'disque:hi', sur=('disque',))
    D.poly([(39.4, 23.4), (41.2, 24.2), (41.0, 20.8), (39.4, 20.2)], 'cageb')               # la carte posée
    D.rect(39.6, 20.6, 40.8, 21.6, 'umbra:base')
    trait_px(D, L, [(39.6, 22.2), (40.8, 22.6)], .3, 'umbra:shade', sur=('cageb',))
    D.poly(E(34.6, 25.2, 2.6, 2.6, 20), 'or')                                              # le compteur rond
    D.poly(E(34.6, 25.2, 2.0, 2.0, 16), 'disque:deep')
    D.rect(33.4, 24.4, 35.8, 26.0, 'ecran')
    D.px(L, [(67, 49, 'ecran:hi'), (69, 49, 'ecran:hi'), (68, 50, 'ecran:shade'), (70, 50, 'ecran:hi')], sur=('ecran',))
    trait_px(D, L, [(33.0, 23.4), (35.0, 22.6)], .35, 'or:hi', sur=('or',))


_formes_orig = V.formes


def rc_formes(nom='normale'):
    D = KC.filtrer(_formes_orig(nom))
    # le manteau, son bas et le col : redessinés à leur place dans l'ordre
    N = Dessin(V.MAT)
    manteau(N)
    neuves = {}
    for f in N.formes: neuves.setdefault(f[4][1], []).append(f)
    out, faits = [], set()
    for f in D.formes:
        dos = f[4][1]
        if dos in REFAITS:
            if dos not in faits: out.extend(neuves[dos]); faits.add(dos)
            continue
        # le vieux disque (et son compteur) du bras lointain s'en va
        if dos == 'Bras lointain' and f[1].split(':')[0] in ('disque', 'or', 'cageb', 'umbra', 'ecran'):
            continue
        out.append(f)
    D.formes = out
    for L_ in D.retouches:
        D.retouches[L_] = [r for r in D.retouches[L_] if r[3][1] not in REFAITS]
        for r in N.retouches.get(L_, []): D.retouches[L_].append(r)
    for L_, rs in N.retouches.items():
        if L_ not in D.retouches: D.retouches[L_] = list(rs)
    disque(D)
    corps(D)
    D.calque('Bras proche', 'Bras proche')
    trait_px(D, L, [(20.6, 18.0), (21.8, 20.0), (21.2, 21.6)], .3, 'crane:deep', sur=('crane',))
    trait_px(D, L, [(17.4, 26.4), (17.0, 29.0)], .4, 'brasA:hi', sur=('brasA',))
    return D


V.formes = rc_formes
R = Riche(V, poids=.5, poids_tete=.66, poil=('fourrure', 'crin'),
          ombre_mat={'manteau': .22, 'pan': .22, 'col': .18, 'brasA': .1, 'brasB': .1, 'unif': .06},
          metal=('or', 'disque', 'poignee', 'botteA', 'botteB', 'ceinture'))
R.brancher()
reprendre(sys.modules[__name__], V, 'kaibagrid_rocketmonster_rc_b:96x120:normale')
NOM_JS = 'KAIBAGRID_ROCKETMONSTER_RC_B_HD'
