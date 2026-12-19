# -*- coding: utf-8 -*-
# KAEL UMBRA — PROPOSITION A « LE MONOLITHE » (19/12/2026, chapitre 10).
# v2 (sa demande) : de la taille du capitaine, grille 96 x 120 (sol en y = 120),
# pixels de même taille que tout le monde ; une allure FINE et élancée (jambes
# longues, taille fine, épaules nettes), une tenue plus détaillée.
# Inspiration mode : Rick Owens (colonne longue, jersey drapé sur cuir,
# superpositions asymétriques, bottes énormes à semelle claire).
#   - une longue tunique gris tourterelle drapée, ASYMÉTRIQUE, sans manche
#     côté proche, un pan drapé en travers de l'épaule lointaine à la hanche ;
#     dessous, un long pan de cuir noir qui descend plus bas côté proche ;
#   - une large ceinture-obi de cuir qui serre la taille, un harnais de sangles
#     à boucles (le souvenir des ceintures de Vincent), un col cheminée de cuir ;
#   - le bras lointain en armure articulée (épaulière en écailles, brassard,
#     coudière en pointe) et la GRIFFE d'acier noirci ; un long gant de cuir
#     sur le bras proche nu ;
#   - pantalon de cuir étroit, bottes massives lacées à semelle os crantée ;
#   - la couronne de fer FONDUE (pointes molles, coulures de métal violet) ;
#   - il laisse TRAÎNER le sabre très long qui brûle d'un feu violet sombre ;
#     le bouclier-disque à l'éclipse ; l'aura violette collée au corps.
from hd_kael_outils import (clamp, Toile, rampe, sabre, bouclier, griffe, visage_g, cheveux_g, cheveux_tete_g,
                            meche_devant_g, fleuron_fondu, couture)

NOM = 'A · Le Monolithe'
BASE = (96, 120)
TOILE = (220, 150, 104, 24)                  # le coin du 96 x 120 dans la toile (le sabre traîne à gauche)

RAMPES = {
    'peau': rampe('#24121e', '#5e3a4a', '#a8787e', '#dcb6aa', '#f4dccf', '#fff2ea'),
    'cheveux': rampe('#262a44', '#555d80', '#949cba', '#ccd2e6', '#f6f8ff', '#ffffff'),
    'yeux': rampe('#2a0648', '#7a1ed0', '#c070ff', '#f4dcff', n=5),
    'cuir': rampe('#040406', '#0e0e14', '#1c1c26', '#30303e', '#545670', '#9a9cb8'),
    'drape': rampe('#121218', '#26262e', '#3c3c46', '#56565f', '#74747c', '#9a9aa0'),
    'acier': rampe('#07060c', '#1a1824', '#363246', '#625e7a', '#a29fbc', '#e8e6ff'),
    'semelle': rampe('#38342e', '#6e685e', '#a8a092', '#dcd6c8', n=6),
    'couronne': rampe('#0c0a10', '#2e2a36', '#56506a', '#8a84a0', '#c8c2da', '#f2eeff'),
    'braise': rampe('#3a0a5a', '#a040ff', '#f0c8ff', n=4),
    'lame': rampe('#05050a', '#16161f', '#30303f', '#6a6a86', '#c8ccea', n=6),
    'garde': rampe('#08070c', '#2a2634', '#5a5470', '#9a96b0', n=5),
    'flamme': rampe('#08020e', '#1c0530', '#3a0a64', '#6a18b0', '#a840ff', '#e0a8ff', '#fff4ff', n=7),
    'nuit': ['#05030a'],
    'aura_m': rampe('#5a20b0', '#a050ff', '#e0b8ff', n=4),
}
AURA = ('#9a4cff', '#5a22b4')


def couronne(T):
    """La couronne de fer FONDUE, haut sur les cheveux : le cercle affaissé,
    des pointes molles qui retombent en gouttes, des coulures de métal en
    fusion (violet blanc) qui descendent dans les cheveux, des braises."""
    m = 'couronne'
    T.poly('Couronne', m, [(37.4, 4.6), (41.6, 2.6), (46.4, 1.8), (51.6, 2.2), (56.6, 4.4), (56.8, 7.6), (51.8, 5.6),
                           (46.6, 5.0), (41.8, 5.8), (37.6, 8.0)], R=1.8, spec=.4, bande=(80, 3.4, 1.2, .25),
           plis=[{'pts': [(38, 6.6), (46.6, 3.6), (56, 6.0)], 'fort': .18}])
    for (base, haut, penche, l) in (((39.2, 4.2), 4.4, -2.4, 2.6), ((43.6, 2.6), 6.0, -3.0, 2.8), ((48.4, 2.0), 5.2, 1.8, 2.6),
                                    ((53.6, 3.0), 4.2, 2.8, 2.4)):
        fleuron_fondu(T, m, base, haut, penche, larg=l)
    for (x, y0, y1) in ((40.4, 6.4, 12.6), (46.0, 5.2, 9.6), (54.8, 6.6, 14.4), (37.8, 7.6, 13.8), (50.6, 5.4, 8.4)):
        T.trait('Couronne', 'braise', [(x, y0, 1.6), (x + .2, y1 - 1.2, 1.0)], 1,
                lum=lambda u, v, y1=y1: clamp(.95 - (y1 - v) * .09), groupe='coulure')
        T.ellipse('Couronne', 'braise', x + .3, y1 - .4, 1.1, 1.2, lum=lambda u, v: .7, groupe='coulure')
    for (x, y) in ((44, 3), (50, 3), (41, 5), (54, 4), (47, 3)):
        T.px(x, y, 'braise', 2)


def dessin():
    W, H, ox, oy = TOILE
    T = Toile(W, H, ox, oy, RAMPES, aura=AURA)
    cheveux_g(T, dos_bas=84, large=.8)
    # ---- les jambes : pantalon de cuir étroit -------------------------------
    T.trait('Jambes', 'cuir', [(51.6, 64, 8.0), (52.4, 78, 6.8), (52.8, 90, 5.8), (53.6, 106, 5.2)], 6, lisse=True, R=3,
            spec=.45, groupe='jambe_l', plis=[[(51, 88), (54.6, 89.4)], [(51.4, 96), (55, 97)]])
    T.trait('Jambes', 'cuir', [(42.0, 64, 8.6), (41.0, 78, 7.2), (40.4, 90, 6.2), (39.8, 106, 5.6)], 6, lisse=True, R=3,
            spec=.45, groupe='jambe_p', plis=[[(37.6, 89), (42, 90)], [(37.6, 98), (41.6, 99.6)], [(42.8, 70), (42.2, 82)]])
    # ---- les bottes massives lacées, semelle os crantée --------------------
    for (x0, g) in ((49.4, 'botte_l'), (35.0, 'botte_p')):
        T.poly('Pieds', 'cuir', [(x0 + .2, 102.6), (x0 + 9.4, 102.6), (x0 + 10.0, 108.6), (x0 + 13.6, 110.8), (x0 + 16.4, 112.6),
                                 (x0 + 16.8, 115.6), (x0 - .4, 115.6), (x0 - 1.0, 109.6)], R=3.5, spec=.55, groupe=g,
               plis=[[(x0 + 1.6, 107.6), (x0 + 8.6, 108.0)], [(x0 + 10.4, 111.6), (x0 + 14.6, 113.4)]])
        # la languette, les lacets
        T.poly('Pieds', 'cuir', [(x0 + 6.6, 101.6), (x0 + 9.8, 101.6), (x0 + 10.4, 109.6), (x0 + 7.6, 108.6)], R=1.5,
               spec=.6, groupe=g + 'l')
        for k in range(4):
            T.px(x0 + 8 + k * .8, 104 + k * 1.6, 'semelle', 3); T.px(x0 + 9 + k * .8, 104 + k * 1.6, 'semelle', 2)
        T.poly('Pieds', 'semelle', [(x0 - 1.0, 115.0), (x0 + 17.2, 115.0), (x0 + 17.8, 120), (x0 - 1.4, 120)], R=1.5,
               groupe=g + 's')
        for k in range(0, 18, 2): T.px(x0 + k, 119, 'semelle', 1)
        couture(T, [(x0, 114.4), (x0 + 16.4, 114.4)], 'cuir', 4)
    # ---- dessous : le long pan de cuir noir (plus long côté proche) ---------
    T.poly('Corps', 'cuir', [(38.6, 58), (54.0, 58), (55.4, 70), (56.0, 78), (52.6, 81.0), (45, 84.6), (38.6, 90.4),
                             (34.4, 93.4), (34.2, 84), (36.2, 70)], R=4, spec=.5, groupe='pan_cuir',
           plis=[[(38.2, 72), (36.4, 90)], [(43, 72), (42.2, 85)], [(49.6, 70), (49.4, 81)]])
    couture(T, [(35.0, 91.2), (39.2, 88.6), (46, 83.2), (53.4, 79.6)], 'cuir', 4, lisse=True)
    # ---- dessus : la tunique gris tourterelle, taille fine, asymétrique -----
    T.poly('Corps', 'drape', [(34.0, 37.6), (38.6, 34.8), (44, 34.2), (50, 34.2), (54.8, 35.0), (59.4, 38.0), (57.6, 47),
                              (54.2, 55.4), (54.0, 62), (56.0, 68), (56.8, 72.6), (53.6, 74.6), (47, 76.0), (41, 79.4),
                              (36.0, 82.4), (33.4, 81.0), (34.8, 72), (37.8, 63), (38.4, 56), (35.4, 47)], R=5, amb=.24,
           dif=.8, groupe='tunique',
           plis=[[(39.6, 64), (38.0, 72), (36.4, 80)], [(43.4, 64), (42.6, 71), (41.6, 78)],
                 [(47.4, 64), (47.4, 70), (46.6, 75)], [(51.4, 63), (52.4, 68), (52.4, 73)],
                 {'pts': [(38, 40), (44, 44), (51, 43), (57, 39)], 'fort': .16}])
    couture(T, [(34.4, 79.8), (41, 77.8), (47, 74.6), (53.4, 73.2), (56.0, 71)], 'drape', 2, lisse=True)
    # le pan drapé en travers : de l'épaule lointaine à la hanche proche, plis en éventail
    T.poly('Corps', 'drape', [(54.6, 34.6), (59.8, 37.6), (57.0, 46), (50.4, 56.6), (42.4, 66.0), (36.8, 69.6),
                              (35.0, 66.6), (37.8, 60.6), (44.6, 50.4), (51.0, 41.0)], R=4, amb=.32, dif=.8,
           groupe='drape_pan', plis=[[(57.4, 39), (49, 51), (39.4, 63)], {'pts': [(59, 42), (52, 52.6), (43, 63.6)], 'fort': .16},
                                     {'pts': [(55.6, 37), (47.6, 47), (37.6, 62)], 'fort': .14}])
    # ---- la ceinture-obi de cuir, le harnais, les boucles ------------------
    T.poly('Corps', 'cuir', [(37.6, 55.4), (54.8, 55.4), (54.4, 61.6), (38.0, 61.6)], R=2, spec=.55, groupe='obi')
    couture(T, [(38.4, 56.4), (54.0, 56.4)], 'cuir', 4); couture(T, [(38.6, 60.6), (53.8, 60.6)], 'cuir', 4)
    T.trait('Corps', 'cuir', [(34.6, 41.6), (45, 49.6), (56.4, 55.6)], 2.4, R=1, spec=.45, groupe='sangle1')
    T.trait('Corps', 'cuir', [(58.6, 41.0), (50, 47.4), (43.6, 55.6)], 2.4, R=1, spec=.45, groupe='sangle2')
    for (x, y, gg) in ((44.0, 47.6, 'boucle1'), (49.4, 57.0, 'boucle2')):
        T.poly('Corps', 'acier', [(x, y), (x + 3.4, y), (x + 3.4, y + 3.2), (x, y + 3.2)], R=1, spec=.7, groupe=gg)
        T.px(x + 1.4, y + 1.4, 'cuir', 0); T.px(x + 2, y + 1.4, 'cuir', 0)
    # ---- le col cheminée de cuir, jusqu'au menton ---------------------------
    T.poly('Corps', 'cuir', [(38.6, 28.4), (43.4, 31.6), (49.6, 32.6), (53.8, 29.2), (55.4, 38.4), (46.6, 40.6),
                             (37.2, 38.8)], R=3, spec=.5, groupe='col',
           plis=[[(40.6, 32), (41.2, 38)], [(46, 34), (46.2, 39.6)], [(51.6, 32.6), (52.6, 38.4)]])
    # ---- le bras lointain en armure articulée ------------------------------
    T.trait('Bras', 'acier', [(59.4, 38, 7.4), (61.8, 50, 6.0), (62.8, 62, 5.4)], 6, R=2.5, spec=.55, groupe='bras_l',
            plis=[{'pts': [(58.4, 44), (63.6, 44.6)], 'fort': .2}, {'pts': [(59, 47.4), (64, 48)], 'fort': .2}])
    for i, (x, y) in enumerate(((58.8, 35.4), (60.2, 39.4), (61.4, 43.2))):
        T.ellipse('Bras', 'acier', x, y, 6.2 - i * .7, 3.2, ang=20, R=2, spec=.6, groupe='ecaille%d' % i)
        T.px(x - 2, y - 1, 'acier', -1)
    T.poly('Bras', 'acier', [(60.0, 50.6), (65.6, 50.0), (64.4, 54.6), (60.4, 54.2)], R=1.5, spec=.6, groupe='coudiere')
    bouclier(T, c=(65.6, 62.0), rx=10.6, ry=14.8, k=1.45)
    griffe(T, poignet=(64.4, 72.2), long=11.4, ecart=1.6, k=1.45)
    # ---- la tête, la couronne fondue, les cheveux ---------------------------
    visage_g(T)
    cheveux_tete_g(T)
    couronne(T)
    meche_devant_g(T, bas=60)
    # ---- le bras proche : nu, bracelet-sangle, long gant ; le sabre qui traîne
    T.trait('Bras', 'peau', [(33.4, 38.4, 7.0), (31.6, 46, 6.2), (30.6, 52.4, 5.6)], 5, lisse=True, R=2.8, amb=.32,
            groupe='bras_p_haut')
    T.trait('Bras', 'cuir', [(28.4, 45.0), (35.0, 46.6)], 2.0, R=.8, spec=.55, groupe='bracelet')
    sabre(T, main=(31.4, 68.6), u=(-0.93, 0.36), long=112, graine=5, k=1.4, nf=26)
    T.trait('Bras', 'cuir', [(30.6, 52.0, 6.0), (30.8, 60.0, 5.4), (31.2, 66.0, 5.0)], 5, lisse=True, R=2.5, spec=.55,
            groupe='bras_p_avant', plis=[[(28.8, 57), (32.6, 57.6)], [(29, 61), (33, 61.4)]])
    T.ellipse('Bras', 'cuir', 31.4, 68.4, 3.4, 3.2, R=2, spec=.55, groupe='main_p')
    T.ligne([(29.6, 67), (33.0, 67)], 'cuir', 1); T.px(30, 66, 'cuir', -2); T.px(31, 66, 'cuir', -3)
    return T.dessin()
