# -*- coding: utf-8 -*-
# KAEL UMBRA — PROPOSITION C « L'ALIEN COUTURE » (19/12/2026, chapitre 10).
# v2 (sa demande) : de la taille du capitaine, grille 96 x 120 (sol en y = 120),
# pixels de même taille que tout le monde ; allure FINE et élancée ; tenue
# plus détaillée.
# Inspiration mode : Matières Fécales (couture gothique, « élégance
# extraterrestre », épaules qui pointent, cornes, corsets, sabots).
#   - un corset de cuir noir lacé d'argent, taille de guêpe, sur le torse nu
#     (clavicules, pectoraux, sternum) ; des épaulettes qui pointent en cornes ;
#   - une longue jupe-pan fendue, asymétrique, ourlée d'une couture, sur un
#     pantalon de cuir collant ; des bottes-SABOTS à plateforme vernies ;
#   - la GRIFFE d'argent en écailles jusqu'à l'épaule, un long gant noir sur
#     l'autre bras nu ;
#   - la couronne d'argent FONDUE qui a coulé en deux CORNES recourbées ;
#   - les cheveux d'argent jusqu'aux genoux ; il brandit droit le sabre très
#     long, qui brûle de FLAMMES NOIRES au cœur pâle ; l'aura violette.
from hd_kael_outils import (fleuron_fondu, clamp, Toile, rampe, sabre, bouclier, griffe, visage_g, cheveux_g,
                            cheveux_tete_g, meche_devant_g, couture)

NOM = 'C · L’Alien couture'
BASE = (96, 120)
TOILE = (150, 226, 48, 100)

RAMPES = {
    'peau': rampe('#22121e', '#5a3a4c', '#a27a84', '#d8b8b2', '#f2e0d8', '#fff4f0'),
    'cheveux': rampe('#262a44', '#555d80', '#949cba', '#ccd2e6', '#f6f8ff', '#ffffff'),
    'yeux': rampe('#2a0648', '#7a1ed0', '#c070ff', '#f4dcff', n=5),
    'cuir': rampe('#030305', '#0a0a10', '#15151e', '#23232e', '#3a3c52', '#8286aa'),
    'argent': rampe('#0a0a12', '#2a2c3a', '#5a5e74', '#9aa0b8', '#d8dcec', '#ffffff'),
    'lame': rampe('#05050a', '#16161f', '#30303f', '#6a6a86', '#c8ccea', n=6),
    'garde': rampe('#0a0a12', '#2a2c3a', '#5a5e74', '#9aa0b8', '#d8dcec', n=5),
    'flamme': rampe('#000000', '#0a0712', '#1a1228', '#34264e', '#6e5aa8', '#c8bcff', '#ffffff', n=7),
    'nuit': ['#05030a'],
    'aura_m': rampe('#5a20b0', '#a050ff', '#e0b8ff', n=4),
}
AURA = ('#9a4cff', '#5a22b4')


def couronne(T):
    """La couronne d'argent FONDUE : le cercle a coulé en deux cornes qui se
    recourbent vers l'arrière ; un fleuron mou au milieu ; des gouttes figées
    qui pendent dans les cheveux ; une gemme violette."""
    m = 'argent'
    T.poly('Couronne', m, [(37.6, 5.2), (42.2, 3.0), (47.0, 2.2), (52.0, 2.6), (56.4, 4.8), (56.4, 8.0), (52.0, 6.2),
                           (47.0, 5.6), (42.2, 6.4), (37.8, 8.6)], R=1.8, spec=.6, bande=(80, 4.0, 1.2, .3))
    T.trait('Couronne', m, [(40.2, 4.6, 4.2), (37.6, -1.6, 3.4), (33.0, -5.6, 2.6), (28.6, -5.6, 1.8), (25.6, -3.0, .7)],
            2, lisse=True, R=1.6, spec=.65, groupe='corne_p', plis=[[(39.4, 2), (34, -3.6), (29, -4.2)]])
    T.trait('Couronne', m, [(54.4, 4.0, 4.2), (56.6, -2.4, 3.4), (60.4, -6.8, 2.6), (64.4, -7.4, 1.8), (67.0, -5.0, .7)],
            2, lisse=True, R=1.6, spec=.65, groupe='corne_l', plis=[[(55.6, 1), (59.4, -4.6), (64, -6)]])
    fleuron_fondu(T, m, (47.2, 2.6), 4.4, 1.6, larg=2.6)
    for (x, y0, y1) in ((42.6, 6.4, 13.2), (51.6, 6.0, 11.4), (37.6, 8.2, 15.6), (56.0, 7.6, 14.6)):
        T.trait('Couronne', m, [(x, y0, 1.6), (x + .2, y1 - 1.2, 1.1)], 1, R=.7, spec=.5)
        T.ellipse('Couronne', m, x + .3, y1 - .4, 1.1, 1.2, R=.7, spec=.7)
    T.ellipse('Couronne', 'aura_m', 47.2, 4.2, 1.2, 1.2, lum=lambda x, y: .9, groupe='gemme')
    T.px(46, 3, 'aura_m', 3)


def dessin():
    W, H, ox, oy = TOILE
    T = Toile(W, H, ox, oy, RAMPES, aura=AURA)
    cheveux_g(T, dos_bas=98, large=.85)
    # ---- le long pan de jupe, derrière les jambes (plus long côté proche) ---
    T.poly('Corps', 'cuir', [(38.6, 60), (55.4, 60), (59.4, 78), (61.6, 96), (55.0, 102.4), (44, 106.6), (34.0, 112.4),
                             (29.6, 111.4), (31.6, 92), (35.0, 76)], R=4, spec=.45, groupe='jupe_dos',
           plis=[[(37.6, 70), (33.4, 108)], [(57.6, 72), (60, 94)], [(46, 90), (45.4, 104)]])
    couture(T, [(30.6, 110.0), (34.4, 110.6), (44, 104.8), (55, 100.6), (60.4, 95.4)], 'cuir', 4, lisse=True)
    # ---- les jambes de cuir collant, les sabots à plateforme ----------------
    T.trait('Jambes', 'cuir', [(51.4, 64, 7.6), (52.2, 78, 6.2), (52.6, 90, 5.2), (53.2, 104, 4.4)], 5, lisse=True, R=2.5,
            spec=.6, groupe='jambe_l')
    T.trait('Jambes', 'cuir', [(42.4, 64, 8.4), (41.4, 78, 6.8), (40.8, 90, 5.6), (40.4, 104, 4.8)], 5, lisse=True, R=2.5,
            spec=.6, groupe='jambe_p', plis=[{'pts': [(38.6, 89.6), (42.8, 90.4)], 'fort': .25}])
    for (x0, g) in ((49.6, 'sabot_l'), (36.4, 'sabot_p')):
        T.poly('Pieds', 'cuir', [(x0 + .4, 102.0), (x0 + 8.2, 102.0), (x0 + 10.4, 107.6), (x0 + 12.0, 113.6), (x0 + 12.2, 120),
                                 (x0 - 1.4, 120), (x0 - 1.4, 113.4), (x0 - .4, 107.4)], R=3.2, spec=.75, groupe=g,
               plis=[{'pts': [(x0 + 6.4, 114), (x0 + 6.4, 119.6)], 'fort': .3}])
        T.ligne([(x0 - .8, 113.8), (x0 + 11.6, 113.8)], 'cuir', 3)
        T.ligne([(x0 + .6, 104), (x0 + 1.4, 111)], 'cuir', -1)
        # les sangles de la cheville, boucle d'argent
        T.trait('Pieds', 'cuir', [(x0 - .4, 104.6), (x0 + 8.8, 103.6)], 1.6, R=.8, spec=.5, groupe=g + 'sg')
        T.px(x0 + 4, 104, 'argent', 4)
    # ---- le pan de devant, fendu (il s'ouvre sur la jambe proche) -----------
    T.poly('Corps', 'cuir', [(46.4, 61), (56.0, 61), (58.4, 74), (58.6, 88), (52.6, 90.4), (48.4, 78.0)], R=3.5,
           spec=.5, groupe='pan_devant', plis=[[(52, 64), (55, 86)]])
    couture(T, [(48.4, 77.4), (52.8, 89.4), (58.0, 87.6)], 'cuir', 4)
    # ---- le buste nu : clavicules, pectoraux, sternum ------------------------
    T.poly('Corps', 'peau', [(34.6, 37.0), (42, 35.0), (51.6, 35.0), (58.6, 37.0), (57.0, 54), (36.4, 54)], R=6,
           amb=.32, groupe='buste')
    T.ligne([(37.4, 38.2), (42.6, 39.4), (45.6, 39.0)], 'peau', 3); T.ligne([(48.4, 39.0), (51.6, 39.4), (56.6, 38.2)], 'peau', 3)
    T.ligne([(37.2, 47.0), (41.4, 48.6), (45.6, 47.8)], 'peau', 3); T.ligne([(48.2, 47.8), (52.4, 48.6), (56.4, 47.0)], 'peau', 3)
    T.ligne([(47.0, 41.0), (47.0, 49.4)], 'peau', 3)
    T.ligne([(38.0, 41.6), (40.4, 44.6)], 'peau', 7); T.ligne([(36.4, 39.6), (36.4, 46)], 'peau', 6)
    # ---- le corset lacé d'argent, taille de guêpe ---------------------------
    T.poly('Corps', 'cuir', [(36.0, 50.4), (41.4, 51.4), (47.0, 53.2), (52.6, 51.4), (58.0, 50.4), (55.4, 57.0),
                             (54.2, 64.4), (39.8, 64.4), (38.6, 57.0)], R=3.5, spec=.7, groupe='corset',
           plis=[[(41.2, 53), (41.8, 63.4)], [(52.6, 53), (52.0, 63.4)], [(38.8, 56), (39.6, 63)], [(55.6, 56), (54.4, 63)]])
    for k in range(5):
        y = 54.4 + k * 1.9
        T.ligne([(45.0, y), (49.0, y + 1.2)], 'argent', 4)
        T.ligne([(49.0, y), (45.0, y + 1.2)], 'argent', 3)
    for y in (54, 56, 58, 60, 62):
        T.px(44, y, 'argent', 5); T.px(50, y, 'argent', 5)
    couture(T, [(36.8, 51.2), (41.4, 52.2), (47, 54.0), (52.6, 52.2), (57.2, 51.2)], 'argent', 2)
    # ---- les épaulettes en cornes ---------------------------------------------
    T.poly('Corps', 'cuir', [(30.0, 45.4), (27.6, 38.6), (21.0, 25.0), (32.0, 34.0), (38.4, 36.8), (37.0, 44.6)],
           lisse=True, R=2.5, spec=.85, groupe='corne_epaule_p', plis=[{'pts': [(26.4, 31.4), (33.6, 40.4)], 'fort': -.2}])
    T.poly('Corps', 'cuir', [(56.6, 44.6), (55.2, 36.8), (61.6, 34.0), (73.0, 25.0), (66.6, 38.6), (64.0, 45.4)],
           lisse=True, R=2.5, spec=.85, groupe='corne_epaule_l', plis=[{'pts': [(68.4, 31.0), (61.6, 39.6)], 'fort': -.2}])
    # ---- le bras lointain : la griffe d'argent en écailles, le bouclier ------
    T.trait('Bras', 'argent', [(61.6, 42.0, 6.6), (64.0, 54.0, 5.6), (65.2, 66.0, 5.0)], 5, R=2.5, spec=.65,
            groupe='bras_l', plis=[{'pts': [(59, 47), (65.4, 46.4)], 'fort': .22}, {'pts': [(59.8, 50.6), (66, 50)], 'fort': .22},
                                    {'pts': [(60.8, 54.2), (66.8, 53.8)], 'fort': .22}, {'pts': [(61.6, 57.8), (67.4, 57.4)], 'fort': .22}])
    bouclier(T, c=(67.6, 62.0), rx=10.6, ry=14.8, mat='argent', mat_creux='cuir', k=1.45)
    griffe(T, poignet=(66.6, 72.0), mat='argent', long=12.6, k=1.45)
    # ---- la tête --------------------------------------------------------------
    visage_g(T, menton=1)
    cheveux_tete_g(T)
    couronne(T)
    meche_devant_g(T, bas=64)
    # ---- le bras proche : nu, long gant noir ; il brandit le sabre droit ------
    T.trait('Bras', 'peau', [(33.4, 40.6, 6.4), (30.2, 49.4, 5.8), (28.4, 54.4, 5.4)], 5, lisse=True, R=2.6, amb=.32,
            groupe='bras_p_haut')
    sabre(T, main=(28.6, 63.0), u=(-0.1, -1.0), long=142, graine=11, courbe_=1.8, k=1.4, nf=28)
    T.trait('Bras', 'cuir', [(28.4, 53.6, 5.8), (28.4, 58.6, 5.4), (28.6, 61.6, 5.0)], 5, R=2.5, spec=.65, groupe='avant_p',
            plis=[[(26, 56.4), (30.8, 56.6)]])
    T.ellipse('Bras', 'cuir', 28.6, 63.0, 3.4, 3.2, R=2, spec=.6, groupe='main_p')
    T.ligne([(27.0, 62.0), (30.4, 62.0)], 'cuir', 1); T.px(28, 61, 'cuir', -2); T.px(29, 61, 'cuir', -3)
    return T.dessin()
