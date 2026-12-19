# -*- coding: utf-8 -*-
# DR MARIEGGBOULER, REPRISE C (19/12/2026) : le même petit renne (Chopper /
# Dr Mario) dans sa capsule-œuf peinte en plateau de Docteur Maboul
# (hd_anim_dr_marieggbouler_c.py, pas touché). Mêmes formes et couleurs ;
# redessinés à la main par-dessus :
#   - le CHAPEAU rose : bord épais (dessus éclairé, dessous sombre), plis du
#     tissu, creux du fond, croix en X cernée et éclairée, bandeau, OMBRE
#     PORTÉE du bord sur le visage ;
#   - le VISAGE : grands yeux à deux reflets, joues roses, fourrure en touffes ;
#   - la CAPSULE : rivets du rebord, panneaux et leurs joints, reflet ; le
#     PLATEAU : vis aux coins, cerclage des trous, deux boutons ;
# puis le modelé riche (hd_boss_c2.Riche) : rampes de 8 tons, plus d'ombre.
import sys
from hd_boss_c2 import Riche, copie_de, reprendre, effacer_motifs, trait_px, poly_px
V = copie_de('dr_marieggbouler_c')
L = 96
E = V.ellipse_pts


def rc_chapeau(D):
    tx, ty = V.TETE
    # l'ombre portée du bord sur la tête (seulement sur la fourrure)
    poly_px(D, L, [(tx - 6.4, 18.2), (tx + 6.6, 18.2), (tx + 5.8, 19.8), (tx - 5.6, 19.8)], 'tete:deep',
            sur=('tete', 'museau'))
    poly_px(D, L, [(tx - 5.8, 19.6), (tx + 6.0, 19.6), (tx + 5.0, 21.2), (tx - 4.6, 21.2)], 'tete:shade',
            sur=('tete', 'museau'))
    poly_px(D, L, [(tx - 4.6, 18.2), (tx + 6.6, 18.2), (tx + 5.8, 19.8), (tx - 3.8, 19.8)], 'tete:out',
            sur=('tete', 'museau'))
    # le flanc droit du chapeau dans l'ombre
    poly_px(D, L, [(tx + 4.6, 5.4), (tx + 6.6, 5.6), (tx + 7.2, 8.6), (tx + 6.8, 13.2), (tx + 5.2, 13.0)],
            'chapeau:shade', sur=('chapeau',))
    trait_px(D, L, [(tx + 6.4, 5.8), (tx + 7.0, 8.6), (tx + 6.6, 13.0)], .5, 'chapeau:deep', sur=('chapeau',))
    # le bord épais : le dessus éclairé, la tranche, le dessous dans l'ombre
    trait_px(D, L, [(tx - 8.6, 16.6), (tx - 4.0, 15.6), (tx + 4.0, 15.6), (tx + 8.4, 16.4)], .7, 'chapeau:hi')
    trait_px(D, L, [(tx - 9.0, 17.6), (tx + 9.0, 17.6)], .7, 'chapeau:shade')
    trait_px(D, L, [(tx - 8.4, 18.4), (tx + 8.4, 18.4)], .6, 'chapeau:out')
    # le bandeau, sa couture
    trait_px(D, L, [(tx - 6.8, 14.2), (tx + 6.8, 14.2)], 1.6, 'chapeau:deep')
    trait_px(D, L, [(tx - 6.6, 13.5), (tx + 6.6, 13.5)], .45, 'chapeau:base')
    # les plis du tissu : un creux sombre, un fil clair à sa gauche
    for x0, x1 in ((tx - 4.6, tx - 5.2), (tx + 4.4, tx + 5.0), (tx - .4, tx - .2)):
        trait_px(D, L, [(x0, 5.6), (x0 + .6, 9.0), (x1, 12.6)], .55, 'chapeau:shade')
        trait_px(D, L, [(x0 - .6, 6.0), (x0, 9.0), (x1 - .6, 12.2)], .4, 'chapeau:hi')
    # le creux du fond, en haut
    trait_px(D, L, [(tx - 3.6, 5.0), (tx, 5.8), (tx + 3.6, 5.0)], .5, 'chapeau:deep')
    trait_px(D, L, [(tx - 3.0, 4.4), (tx + 2.6, 4.4)], .4, 'chapeau:hi')
    # la croix en X : cernée, pleine, éclairée en haut à gauche
    for a, b in (((tx - 2.4, 7.2), (tx + 3.2, 12.6)), ((tx + 3.2, 7.2), (tx - 2.4, 12.6))):
        trait_px(D, L, [a, b], 2.2, 'chapeau:out')
    for a, b in (((tx - 2.2, 7.4), (tx + 3.0, 12.4)), ((tx + 3.0, 7.4), (tx - 2.2, 12.4))):
        trait_px(D, L, [a, b], 1.4, 'croix:shade')
        trait_px(D, L, [(a[0], a[1] - .2), (b[0], b[1] - .2)], .7, 'croix')
    trait_px(D, L, [(tx - 1.8, 7.4), (tx + .2, 9.2)], .4, 'croix:hi')
    trait_px(D, L, [(tx + 2.6, 7.4), (tx + 1.6, 8.4)], .4, 'croix:hi')
    # le miroir frontal : cerclage, reflet net
    poly_px(D, L, E(tx + 5.2, 14.4, 2.3, 2.2, 16), 'miroir:deep')
    poly_px(D, L, E(tx + 5.2, 14.4, 1.7, 1.6, 16), 'miroir')
    poly_px(D, L, E(tx + 5.6, 14.8, 1.0, .9, 10), 'miroir:shade')
    poly_px(D, L, E(tx + 4.6, 13.8, .7, .5, 8), 'miroir:hi')


def rc_visage(D, nom):
    tx, ty = V.TETE
    k = {'k': 'oeil', 'w': 'blanc', 'b': 'nezbleu:shade', 'p': 'chapeau:base', 'P': 'chapeau:hi', 's': 'tete:shade',
         'm': 'museau:shade'}
    ex, ey = int((tx + .6) * 2), int((ty - 1.0) * 2)
    fx, fy = int((tx + 4.4) * 2), int((ty - 1.2) * 2)
    if nom == 'normale':
        effacer_motifs(D, L, ex - 3, ey - 4, fx + 3, fy + 4, 'Tête')
        # les grands yeux ronds : un cerne bleu nuit, deux reflets
        D.motif(L, ex - 3, ey - 4, ["  kkk ", " kkkkk", "kkwwkkk", "kkwwkkk", "kkkkkkk", "kkkkwkk", " kbbbk ",
                                    "  kkk  "], k)
        D.motif(L, fx - 1, fy - 3, [" kkk ", "kwwkk", "kwkkk", "kkkkk", "kkkwk", " kbk "], k)
    # les joues roses, les touffes de la fourrure
    D.motif(L, ex - 3, ey + 5, ["pPp"], k, sur=('museau', 'tete'))
    D.motif(L, fx + 2, fy + 5, ["pp"], k, sur=('museau', 'tete'))
    for x, y in ((tx - 5.4, ty + 3.4), (tx - 3.6, ty + 5.0), (tx - 6.0, ty + 1.0)):
        trait_px(D, L, [(x, y), (x - .6, y + 1.0)], .45, 'tete:shade', sur=('tete',))
    trait_px(D, L, [(tx - 1.8, ty + 5.4), (tx + 2.0, ty + 6.2), (tx + 5.4, ty + 5.4)], .45, 'museau:shade',
             sur=('museau',))


def rc_capsule(D):
    cx, cy, rx, ry = V.CAPSULE
    haut = cy - ry + 3.0
    # les rivets sous le rebord (là où le plateau ne les cache pas)
    for i in range(12):
        x = cx - rx + 2.2 + i * 2.2
        if 19.0 < x < 38.0: continue
        poly_px(D, L, E(x, haut + 2.6, .45, .45, 6), 'coque:deep', sur=('coque',))
        D.px(L, [(int(x * 2) - 1, int((haut + 2.6) * 2) - 1, 'coque:hi')], sur=('coque',))
    # les panneaux et leurs joints
    for pts in ([(11.6, 36.0), (12.4, 46.6)], [(16.4, 34.2), (16.6, 48.6)], [(11.0, 44.2), (19.0, 45.0)]):
        trait_px(D, L, pts, .5, 'coque:shade', sur=('coque',))
        trait_px(D, L, [(p[0] - .5, p[1] - .5) for p in pts], .35, 'coque:hi', sur=('coque',))
    # le grand reflet du métal poli
    trait_px(D, L, [(cx - rx + 2.0, cy - 3.6), (cx - rx + 1.6, cy + 1.0)], 1.0, 'coque:hi', sur=('coque',))
    # le plateau de Maboul : liseré éclairé, vis aux coins, trous cerclés, boutons
    trait_px(D, L, [(20.0, 35.8), (37.4, 35.4)], .5, 'plateau:hi', sur=('plateau',))
    for x, y in ((20.8, 36.8), (36.4, 36.6), (21.6, 47.6), (33.6, 47.6)):
        poly_px(D, L, E(x, y, .6, .6, 8), 'argent', sur=('plateau',))
        D.px(L, [(int(x * 2), int(y * 2), 'argent:deep')], sur=('argent',))
    for x, y, rx_, ry_ in ((24.0, 41.4, 1.4, 1.0), (27.4, 41.4, 1.1, 1.0)):
        poly_px(D, L, [(p[0], p[1]) for p in E(x, y - .9, rx_ + .2, .5, 10)], 'plateau:deep', sur=('plateau', 'patient'))
    for x, m in ((34.6, 'pilR'), (31.0, 'pilB')):
        poly_px(D, L, E(x, 46.6, .8, .7, 10), m, sur=('plateau',))
        D.px(L, [(int(x * 2) - 1, int(46.6 * 2) - 1, m + ':hi')], sur=(m,))


def rc_details(D, nom):
    D.calque('Corps', 'Corps'); rc_capsule(D)
    D.calque('Tête', 'Tête'); rc_chapeau(D); rc_visage(D, nom)
    return D


R = Riche(V, poids=.5, poids_tete=.66, poil=('tete',),
          metal=('coque', 'bord', 'argent', 'tuyere', 'brasB', 'brasA', 'jointB', 'jointA', 'pinceB', 'pinceA',
                 'miroir'), details=rc_details)
R.brancher()
reprendre(sys.modules[__name__], V, 'dr_marieggbouler_rc:96x120:normale')
