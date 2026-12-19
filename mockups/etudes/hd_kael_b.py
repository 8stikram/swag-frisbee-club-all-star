# -*- coding: utf-8 -*-
# KAEL UMBRA — PROPOSITION B « LE TAILLEUR DES RUINES » (19/12/2026, ch. 10).
# v2 (sa demande) : de la taille du capitaine, grille 96 x 120 (sol en y = 120),
# pixels de même taille que tout le monde ; allure FINE et élancée (taille
# fine, jambes longues, épaules nettes) ; tenue plus détaillée.
# Inspiration mode : Balenciaga (Demna : épaules géantes carrées, tout en
# noir, pantalons qui s'écrasent au sol, ceintures superposées).
#   - un blouson de cuir court aux ÉPAULES GÉANTES carrées, coutures
#     surpiquées, col relevé, ouvert sur un pull col montant côtelé ;
#   - trois ceintures basses superposées à boucles d'or (le souvenir de
#     Vincent) qui marquent une taille fine ; un pantalon de laine très large
#     et long, plissé, qui s'écrase au sol, d'où sortent les pointes d'or des
#     solerets ;
#   - la GRIFFE d'or articulée jusqu'au coude, le bouclier-disque noir à jante
#     d'or (soleil éteint) ;
#   - la couronne d'or FONDUE, affaissée, qui pleure sur le front ;
#   - le sabre très long posé sur l'épaule (façon Yami), qui brûle d'un feu
#     rouge et noir ; l'aura violette collée au corps.
from hd_kael_outils import (fleuron_fondu, clamp, Toile, rampe, sabre, bouclier, griffe, visage_g, cheveux_g,
                            cheveux_tete_g, meche_devant_g, couture)

NOM = 'B · Le Tailleur des ruines'
BASE = (96, 120)
TOILE = (176, 216, 70, 90)

RAMPES = {
    'peau': rampe('#24121e', '#5e3a4a', '#a8787e', '#dcb6aa', '#f4dccf', '#fff2ea'),
    'cheveux': rampe('#262a44', '#555d80', '#949cba', '#ccd2e6', '#f6f8ff', '#ffffff'),
    'yeux': rampe('#2a0648', '#7a1ed0', '#c070ff', '#f4dcff', n=5),
    'cuir': rampe('#040406', '#0e0e14', '#1c1c26', '#30303e', '#545670', '#9a9cb8'),
    'laine': rampe('#0e0e12', '#1e1e26', '#30303a', '#46464f', '#62626c', '#82828a'),
    'or': rampe('#1e1004', '#4a2e0a', '#8a5e18', '#c8962e', '#f0cc68', '#fff4c4'),
    'lame': rampe('#05050a', '#16161f', '#30303f', '#6a6a86', '#c8ccea', n=6),
    'garde': rampe('#1e1004', '#4a2e0a', '#8a5e18', '#c8962e', '#f0cc68', n=5),
    'flamme': rampe('#0a0204', '#3a080c', '#7a1410', '#c02e12', '#f06a1e', '#ffbc5a', '#fff4d8', n=7),
    'nuit': ['#05030a'],
    'aura_m': rampe('#5a3a10', '#c8962e', '#fff0b0', n=4),
}
AURA = ('#9a4cff', '#5a22b4')


def couronne(T):
    """La couronne d'or FONDUE : le cercle qui s'affaisse vers la gauche, les
    fleurons mous qui retombent en gouttes, l'or qui coule en larmes sur le
    front et dans les cheveux ; une pierre éteinte."""
    m = 'or'
    T.poly('Couronne', m, [(37.0, 5.0), (41.6, 2.6), (46.6, 1.6), (51.8, 2.0), (56.8, 4.0), (57.0, 7.4), (51.8, 5.6),
                           (46.6, 5.2), (41.8, 6.2), (37.2, 8.8)], R=1.8, spec=.55, bande=(80, 3.4, 1.2, .3),
           plis=[{'pts': [(37.6, 7.4), (46.6, 3.8), (56.4, 5.6)], 'fort': .2}])
    for (base, haut, penche, l) in (((38.8, 5.0), 4.6, -2.8, 2.8), ((43.4, 2.8), 6.4, -3.4, 3.0), ((48.4, 1.8), 6.0, 2.4, 3.0),
                                    ((53.6, 2.8), 4.6, 3.0, 2.6)):
        fleuron_fondu(T, m, base, haut, penche, larg=l)
    for (x, y0, y1) in ((40.0, 6.6, 14.0), (44.6, 5.6, 11.6), (50.6, 5.4, 9.6), (55.6, 6.2, 15.6), (37.6, 8.2, 16.2)):
        T.trait('Couronne', m, [(x, y0, 1.6), (x + .2, y1 - 1.2, 1.1)], 1, R=.7, spec=.5)
        T.ellipse('Couronne', m, x + .3, y1 - .4, 1.1, 1.2, R=.7, spec=.7)
    T.ellipse('Couronne', 'nuit', 47.0, 3.4, 1.3, 1.3, lum=lambda x, y: 0)
    T.px(46, 3, 'or', 1)


def jambe(T, P, g, plis):
    T.poly('Jambes', 'laine', P, R=4.5, amb=.24, groupe=g, plis=plis)


def dessin():
    W, H, ox, oy = TOILE
    T = Toile(W, H, ox, oy, RAMPES, aura=AURA)
    cheveux_g(T, dos_bas=82, large=.8)
    # ---- le pantalon de laine très large, qui s'écrase au sol ---------------
    T.poly('Pieds', 'or', [(62.4, 116.0), (70.6, 117.8), (71.8, 120), (62.0, 120)], R=1.2, spec=.7, groupe='soleret_l')
    jambe(T, [(46.6, 60), (55.8, 60), (58.2, 80), (61.0, 100), (63.4, 116.4), (61.6, 120), (46.4, 120), (46.0, 100),
              (46.4, 80)], 'jambe_l',
          [[(50.4, 66), (50.8, 90), (51.0, 116)], [(55.0, 70), (57.6, 92), (59.6, 115)],
           {'pts': [(46.6, 112.4), (53, 114.6), (61, 113.0)], 'fort': .18}, {'pts': [(46.6, 117.0), (54, 118.2), (62.4, 117.2)], 'fort': .16}])
    T.poly('Pieds', 'or', [(46.6, 116.0), (54.8, 117.8), (56.0, 120), (46.2, 120)], R=1.2, spec=.7, groupe='soleret_p')
    jambe(T, [(37.0, 60), (47.0, 60), (47.8, 80), (48.6, 100), (49.6, 116.4), (48.0, 120), (31.0, 120), (31.6, 100),
              (34.0, 80)], 'jambe_p',
          [[(40.6, 66), (39.4, 90), (37.6, 116)], [(45.0, 68), (45.8, 92), (46.4, 115)],
           {'pts': [(31.6, 112.4), (39, 114.6), (48.6, 113.0)], 'fort': .18}, {'pts': [(31.4, 117.0), (40, 118.2), (48.8, 117.2)], 'fort': .16}])
    # le pli marqué, au fer, sur le devant des jambes
    T.ligne([(43.4, 64), (43.0, 90), (42.6, 112)], 'laine', -2, lisse=True)
    T.ligne([(52.4, 64), (53.6, 90), (55.0, 112)], 'laine', -2, lisse=True)
    # ---- le pull col montant, côtelé ----------------------------------------
    T.poly('Corps', 'laine', [(40.6, 27.6), (53.0, 27.6), (55.0, 38), (54.0, 50), (53.2, 61), (39.4, 61), (38.4, 50),
                              (38.6, 38)], R=4, amb=.24, groupe='pull')
    # le col roulé : deux plis en anneau ; les côtes du tricot sur le ventre
    T.ligne([(41.6, 33.6), (46.6, 34.6), (52.4, 33.4)], 'laine', 2, lisse=True)
    T.ligne([(41.0, 36.4), (46.6, 37.4), (53.0, 36.2)], 'laine', 4, lisse=True)
    for x in range(45, 49, 2):
        T.ligne([(x, 42), (x, 55)], 'laine', 2)
    # ---- les trois ceintures basses, boucles d'or ---------------------------
    for (a, b, w) in (((36.0, 57.6), (57.0, 62.4), 2.2), ((36.2, 62.6), (56.8, 58.0), 2.2), ((36.6, 65.4), (56.4, 66.2), 2.0)):
        T.trait('Corps', 'cuir', [a, b], w, R=1, spec=.55, groupe='ceinture%.0f' % a[1])
        couture(T, [a, b], 'cuir', 4, pas=2.5)
    for (x, y) in ((39.6, 58.4), (51.6, 59.2), (45.6, 64.4)):
        T.poly('Corps', 'or', [(x, y), (x + 3.6, y), (x + 3.6, y + 3.0), (x, y + 3.0)], R=1, spec=.8, groupe='boucle%.0f' % x)
        T.px(x + 1.4, y + 1.2, 'cuir', 0); T.px(x + 2.2, y + 1.2, 'cuir', 0)
    # les bouts de ceinture qui pendent
    T.trait('Corps', 'cuir', [(55.6, 62.6), (56.2, 70.6)], 1.8, R=.8, spec=.5, groupe='bout1')
    T.trait('Corps', 'cuir', [(38.0, 66.0), (37.6, 72.4)], 1.8, R=.8, spec=.5, groupe='bout2')
    T.px(56, 68, 'or', 4); T.px(37, 70, 'or', 4)
    # ---- le blouson court aux épaules géantes (deux pans ouverts) -----------
    T.poly('Corps', 'cuir', [(21.6, 31.6), (34.6, 35.0), (41.0, 33.0), (44.6, 42.0), (44.2, 57.4), (36.6, 57.4),
                             (34.8, 48.0), (29.6, 44.6), (22.2, 41.8)], R=4, spec=.6, groupe='blouson_p',
           plis=[[(26, 36.2), (34, 38.8)], [(37, 46), (39.4, 55)], {'pts': [(42.6, 43), (42.6, 56)], 'fort': .14}])
    T.poly('Corps', 'cuir', [(49.0, 42.0), (52.6, 33.0), (59.0, 35.0), (72.4, 31.6), (71.8, 41.8), (64.4, 44.6),
                             (59.2, 48.0), (57.4, 57.4), (49.0, 57.4)], R=4, spec=.6, groupe='blouson_l',
           plis=[[(61, 37.6), (69.6, 35.4)], [(54, 46), (53.4, 55)]])
    couture(T, [(36.8, 56.4), (43.6, 56.4)], 'cuir', 4); couture(T, [(49.6, 56.4), (56.8, 56.4)], 'cuir', 4)
    couture(T, [(23.0, 40.4), (29.8, 43.2), (34.6, 46.6)], 'cuir', 4); couture(T, [(70.8, 40.4), (64.2, 43.2), (59.6, 46.6)], 'cuir', 4)
    # l'arête du haut des épaules, qui accroche la lumière
    T.ligne([(22.4, 32.0), (28, 33.4), (34.6, 35.2)], 'cuir', -1)
    T.ligne([(52.8, 33.4), (60, 35.0), (71.8, 32.0)], 'cuir', -2)
    # le col du blouson, relevé
    T.poly('Corps', 'cuir', [(38.6, 28.4), (42.4, 31.4), (44.0, 40.6), (39.6, 36.6)], R=1.5, spec=.55, groupe='col_p')
    T.poly('Corps', 'cuir', [(55.4, 28.4), (51.4, 31.4), (49.6, 40.6), (54.2, 36.6)], R=1.5, spec=.55, groupe='col_l')
    # la fermeture éclair ouverte, les rivets du col
    for y in range(44, 57, 2):
        T.px(44, y, 'or', 3); T.px(49, y, 'or', 3)
    # ---- le bras lointain : la manche, la griffe d'or jusqu'au coude, le bouclier
    T.trait('Bras', 'cuir', [(65.6, 41.6, 7.4), (66.2, 53.0, 6.4)], 6, R=3, spec=.55, groupe='manche_l')
    T.trait('Bras', 'or', [(66.2, 52.6, 6.2), (67.0, 66.0, 5.0)], 5, R=2.5, spec=.65, groupe='canon_l',
            plis=[{'pts': [(63.4, 56), (69, 56.6)], 'fort': .25}, {'pts': [(63.6, 59.6), (69.4, 60.2)], 'fort': .25},
                  {'pts': [(63.8, 63.0), (69.6, 63.6)], 'fort': .25}])
    T.poly('Bras', 'or', [(63.6, 51.4), (69.4, 51.0), (70.6, 54.0), (66.6, 56.0), (63.0, 54.6)], R=1.5, spec=.7,
           groupe='coudiere')
    bouclier(T, c=(68.6, 61.0), rx=10.6, ry=14.8, mat='or', mat_creux='cuir', mat_embleme='aura_m', k=1.45)
    griffe(T, poignet=(67.6, 71.0), mat='or', long=11.8, k=1.45)
    # ---- la tête ------------------------------------------------------------
    visage_g(T)
    cheveux_tete_g(T)
    couronne(T)
    meche_devant_g(T, bas=56)
    # ---- le bras proche : manche, gant ; le sabre posé sur l'épaule ---------
    T.trait('Bras', 'cuir', [(27.6, 41.4, 7.4), (26.0, 54.0, 6.4)], 6, R=3, spec=.55, groupe='manche_p')
    sabre(T, main=(37.6, 52.0), long=132, graine=7, k=1.4, nf=26)
    T.trait('Bras', 'cuir', [(26.0, 54.0, 6.2), (32.6, 53.0, 5.6), (35.6, 52.4, 5.0)], 5, R=2.5, spec=.55,
            groupe='avant_p', plis=[[(29, 51), (29.6, 56)]])
    T.ellipse('Bras', 'cuir', 37.8, 52.0, 3.4, 3.2, R=2, spec=.55, groupe='main_p')
    T.ligne([(36.4, 50.4), (39.4, 50.6)], 'cuir', 1); T.px(37, 49, 'cuir', -2); T.px(38, 49, 'cuir', -3)
    return T.dessin()
