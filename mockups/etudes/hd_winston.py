# -*- coding: utf-8 -*-
# WINSTON en 64x80 (16/12/2026, refait le même jour) — le gorille savant en
# armure, caméo du mode histoire, qui DANSE. Il doit se reconnaître au premier
# coup d'œil, et c'est la SILHOUETTE qui le fait :
#   - un ÉNORME gorille VOÛTÉ, en appui sur les poings (la marche sur les
#     phalanges) : la tête petite, basse et avancée entre deux épaules
#     massives, des bras immenses aux avant-bras énormes, les poings au sol,
#     de petites jambes arquées ; plus large que haut, ou presque ;
#   - le pelage gris anthracite, la face et les mains gris-noir, l'arcade
#     lourde, le museau ; ses petites LUNETTES aux verres arrondis, monture
#     fine, posées sur le nez ; le regard gentil et malin ;
#   - l'ARMURE de savant blanc cassé, en grosses plaques : les épaulières
#     rondes, le plastron, les gantelets des avant-bras, les genouillères ;
#     des bandes ORANGE-JAUNE et des lignes de panneau, quelques joints
#     sombres ;
#   - le RÉACTEUR dorsal : deux tuyères rondes qui dépassent du dos ;
#   - le canon à arcs sur l'avant-bras lointain, sa pointe qui luit cyan.
# RETOUCHE DU 16/12 (fiche du JDR : docs/jdr-chapitre4-persos.md, « Sujet 89 ») :
# la même silhouette, mais SES couleurs à lui, pas celles d'Overwatch :
#   - l'armure CYBERNÉTIQUE BLEUE (les plaques blanc cassé passent au bleu
#     acier) ; les bandes orange deviennent les TUYAUX DE SHIMMER violets qui
#     luisent, du réacteur à l'épaulière et le long du bras ;
#   - les LARMES AUX YEUX : les yeux mouillés, une larme sur chaque joue.
# Aucun logo. Deux poses du même dessin :
#   A · content : le sourire (celle qu'anime hd_anim_winston.py) ;
#   B · joie : le grand sourire bouche ouverte (aux temps forts de sa danse).
from hd_formes import Dessin, ton, ellipse_pts, membre, rendre
from hd_bestiaire import rendre_sans, Repere, echelle

POIL = ('#7c8094', '#4c5064', '#3a3d50', '#2a2c3c', '#101118')
POIL_LOIN = ('#6a6e82', '#40435a', '#32344a', '#252738', '#101118')
PEAU = ('#6a6876', '#403e4c', '#302e3a', '#24222c', '#0e0d12')
# la face, un ton plus claire que les mains : les lunettes doivent s'y lire
FACE = ('#8a8896', '#565464', '#424050', '#302e3c', '#0e0d12')
ARMURE = ('#d8ecff', '#5c92e2', '#3c6aba', '#284c8c', '#0e1c40')
ARMURE_LOIN = ('#c4dcf8', '#4c7ecc', '#3258a2', '#203e76', '#0e1c40')
# le Shimmer : le violet qui luit dans ses tuyaux (à la place de l'orange)
ORANGE = ('#ffe0ff', '#d470ff', '#a840e2', '#6e22aa', '#2a0848')
LARME = ('#ffffff', '#b0e8ff', '#6ac4f0', '#3a8ac0', '#1a4060')
JOINT = ('#6a7080', '#3a3e4a', '#2c2f38', '#20222a', '#101116')
CYAN = ('#eaffff', '#62eaff', '#2ab0e0', '#1a78a8', '#0a3048')

MAT = {
    # le bras lointain, son gantelet et le canon
    'brasB': ton(*POIL_LOIN, seuils=(.28, .58, .86), groupe='brasB'),
    'gantB': ton(*ARMURE_LOIN, seuils=(.28, .6, .86), groupe='gantB'),
    'poingB': ton(*PEAU, seuils=(.3, .6, .86), groupe='poingB'),
    'canon': ton(*ARMURE, seuils=(.26, .6, .86), groupe='canon'),
    'bobine': ton(*JOINT, separe=False),
    'pointe': ton(*CYAN, separe=False),
    # les jambes arquées
    'jambeB': ton(*POIL_LOIN, seuils=(.28, .6, .86), groupe='jambeB'),
    'genouB': ton(*ARMURE_LOIN, seuils=(.3, .62, .88), groupe='genouB'),
    'piedB': ton(*PEAU, seuils=(.3, .62, .88), groupe='jambeB'),
    'jambeA': ton(*POIL, seuils=(.28, .58, .86), groupe='jambeA'),
    'genouA': ton(*ARMURE, seuils=(.3, .62, .88), groupe='genouA'),
    'piedA': ton(*PEAU, seuils=(.3, .62, .88), groupe='jambeA'),
    # le corps, le réacteur, le plastron
    'tuyere': ton(*ARMURE_LOIN, seuils=(.3, .62, .88), groupe='tuyere'),
    'buse': ton(*JOINT, separe=False),
    'corps': ton(*POIL, seuils=(.24, .54, .82), groupe='corps'),
    'ventre': ton(*POIL, seuils=(.3, .6, .86), groupe='corps'),
    'epauleB': ton(*ARMURE_LOIN, seuils=(.26, .58, .86), groupe='epauleB'),
    'plastron': ton(*ARMURE, seuils=(.26, .6, .86), groupe='plastron'),
    'joint': ton(*JOINT, separe=False),
    'acc': ton(*ORANGE, separe=False),
    'ligne': ton(*ARMURE, separe=False),
    # la tête
    'tete': ton(*POIL, seuils=(.28, .6, .86), groupe='tete'),
    'visage': ton(*FACE, seuils=(.28, .6, .86), groupe='visage'),
    'museau': ton(*FACE, seuils=(.3, .62, .88), groupe='visage'),
    'arcade': ton(*FACE, separe=False),
    'monture': ton('#6a6a7c', '#202028', '#202028', '#202028', '#101016', separe=False),
    'verre': ton('#ffffff', '#cfeeff', '#9ccbe8', '#78a8cc', '#202028', separe=False),
    'oeil': ton('#ffffff', '#16121c', '#16121c', '#16121c', '#16121c', separe=False),
    'bouche': ton('#a03040', '#4a1420', '#36101a', '#260a12', '#160610', separe=False),
    'langue': ton('#ffb4c0', '#f07a8e', '#cc5670', '#9a3450', '#4a1022', separe=False),
    'dents': ton('#ffffff', '#fffcf0', '#e6e0cc', '#c0b8a4', '#6a6050', separe=False),
    'larme': ton(*LARME, separe=False),
    # le bras proche, devant tout
    'brasA': ton(*POIL, seuils=(.26, .56, .84), groupe='brasA'),
    'gantA': ton(*ARMURE, seuils=(.26, .6, .86), groupe='gantA'),
    'poingA': ton(*PEAU, seuils=(.3, .6, .86), groupe='poingA'),
    'epauleA': ton(*ARMURE, seuils=(.24, .58, .86), groupe='epauleA'),
}

POSES = {'content': dict(visage='sourire'), 'joie': dict(visage='joie')}

# épaule, coude, poignet (unités du dessin 48 x 60, le sol en y = 60)
BRAS = {'B': [(31.0, 24.4), (37.2, 34.0), (38.4, 50.6)],
        'A': [(16.6, 24.6), (12.6, 35.0), (14.8, 51.0)]}
JAMBE = {'B': [(28.6, 44.6), (31.8, 50.6), (29.8, 56.8)],
         'A': [(21.0, 45.0), (17.4, 51.0), (19.6, 57.0)]}


def gantelet(D, coude, poignet, m, larg):
    """Le gantelet blindé de l'avant-bras, une bande orange, une ligne de panneau."""
    (ax, ay), (bx, by) = coude, poignet
    p = lambda k: (ax + (bx - ax) * k, ay + (by - ay) * k)
    D.trait([p(.28), p(.9)], larg, m)
    D.trait([p(.4), (p(.4)[0] + .2, p(.4)[1])], larg - 1.6, m)
    q0, q1 = p(.52), p(.6)
    D.trait([(q0[0] - larg / 2 + .5, q0[1]), (q0[0] + larg / 2 - .5, q0[1])], 1.0, 'acc:base')
    D.trait([(q1[0] - larg / 2 + .6, q1[1] + .2), (q1[0] + larg / 2 - .6, q1[1] + .2)], .6, 'acc:shade')
    D.trait([p(.7), p(.86)], .5, m.replace('gant', 'gant') + ':shade')


def poing(D, x, y, m):
    """Un gros poing posé au sol, les phalanges devant."""
    D.poly(ellipse_pts(x, y, 4.0, 3.4), m)
    for i in range(3):
        D.rect(x + 1.0 + i * .0, y - 1.6 + i * 1.2, x + 3.2, y - 1.4 + i * 1.2 + .15, m + ':deep')


def epauliere(D, cx, cy, rx, ry, m):
    """La grosse épaulière ronde, sa bande orange, son joint sombre dessous."""
    D.poly(ellipse_pts(cx, cy, rx, ry), m)
    D.trait([(cx - rx + 1.2, cy + ry * .25), (cx + rx - 1.0, cy + ry * .05)], 1.1, 'acc:base')
    D.trait([(cx - rx * .3, cy - ry + .9), (cx + rx * .4, cy - ry + 1.3)], .5, m + ':hi')


def dessin(nom='content'):
    P = POSES[nom]
    D = Dessin(MAT)

    # ---- au fond : le bras lointain, poing au sol, et le canon à arcs
    D.calque('Bras lointain', 'Bras lointain')
    membre(D, BRAS['B'], (7.2, 8.0), 'brasB')
    gantelet(D, BRAS['B'][1], BRAS['B'][2], 'gantB', 8.4)
    poing(D, 38.8, 55.8, 'poingB')
    # le canon : un gros boîtier sur l'avant-bras, les bobines, la pointe cyan
    D.poly([(38.2, 37.4), (42.6, 38.6), (43.0, 41.0), (43.0, 45.0), (42.4, 46.8), (38.4, 46.6)], 'canon')
    for y in (40.4, 42.6, 44.8):
        D.trait([(39.6, y), (41.8, y)], .8, 'bobine')
    D.trait([(43.0, 40.0), (44.6, 39.4)], .8, 'bobine')               # les deux branches de l'émetteur
    D.trait([(43.0, 45.8), (44.6, 46.4)], .8, 'bobine')
    D.poly(ellipse_pts(43.4, 42.9, 1.6, 2.4), 'pointe:shade')
    D.poly(ellipse_pts(43.5, 42.9, 1.0, 1.6), 'pointe:base')
    D.rect(43.2, 42.2, 43.9, 43.4, 'pointe:hi')
    D.trait([(38.8, 38.6), (43.0, 39.6)], .7, 'acc:base')

    # ---- les petites jambes arquées
    D.calque('Jambe lointaine', 'Jambe lointaine')
    membre(D, JAMBE['B'], (6.4, 5.2), 'jambeB')
    D.poly(ellipse_pts(32.0, 50.8, 2.8, 2.8), 'genouB')
    D.poly(ellipse_pts(31.4, 58.4, 3.8, 1.8), 'piedB')
    D.calque('Jambe proche', 'Jambe proche')
    membre(D, JAMBE['A'], (6.8, 5.6), 'jambeA')
    D.poly(ellipse_pts(17.2, 51.2, 3.0, 3.0), 'genouA')
    D.trait([(15.0, 51.6), (19.4, 51.4)], .7, 'acc:base')
    D.poly(ellipse_pts(21.2, 58.6, 4.0, 1.9), 'piedA')

    # ---- le corps : le réacteur dans le dos, le gros dos rond, le plastron
    D.calque('Corps', 'Corps')
    for (x, y, r) in ((9.8, 21.0, 3.4), (7.6, 29.4, 3.0)):
        D.poly(ellipse_pts(x, y, r, r * 1.1), 'tuyere')
        D.poly(ellipse_pts(x - .9, y + .4, r * .5, r * .6), 'buse:deep')
        D.trait([(x - r + .6, y - r * .3), (x + r - .6, y - r * .5)], .7, 'acc:base')
    D.poly(ellipse_pts(20.4, 28.0, 12.0, 9.6), 'corps')              # le dos énorme
    # les TUYAUX DE SHIMMER, du réacteur vers l'avant, qui luisent violet
    D.trait([(11.6, 22.8), (15.6, 21.0), (20.4, 20.6)], 1.3, 'acc:shade')
    D.trait([(11.6, 22.6), (15.6, 20.8), (20.4, 20.4)], .5, 'acc:hi')
    D.trait([(9.4, 31.6), (14.0, 35.6), (20.0, 37.6), (23.4, 37.0)], 1.3, 'acc:shade')
    D.trait([(9.6, 31.4), (14.0, 35.4), (20.0, 37.4)], .5, 'acc:hi')
    D.poly(ellipse_pts(27.6, 33.6, 9.6, 9.0), 'corps')               # le poitrail
    D.poly(ellipse_pts(24.6, 41.6, 9.2, 5.8), 'ventre')
    epauliere(D, 30.4, 22.6, 6.0, 4.6, 'epauleB')                    # l'épaulière lointaine
    # le plastron, ses bandes orange et ses lignes de panneau
    D.poly([(24.4, 28.6), (33.2, 27.4), (36.0, 31.4), (35.6, 37.6), (31.6, 40.4), (25.6, 40.0), (23.0, 34.0)], 'plastron')
    D.trait([(24.0, 31.6), (35.4, 30.2)], 1.1, 'acc:base')
    D.trait([(27.8, 32.6), (28.6, 39.6)], .5, 'plastron:shade')
    D.trait([(24.6, 36.4), (35.4, 35.2)], .5, 'plastron:shade')
    D.trait([(30.6, 37.6), (33.4, 37.2)], .9, 'acc:base')
    D.trait([(23.4, 40.8), (33.0, 41.6)], 1.0, 'joint')               # la ceinture sombre

    # ---- la petite tête, basse et avancée entre les épaules
    D.calque('Tête', 'Tête')
    T = D
    D = Repere(T, echelle(35.0, 26.0, 1.22, -.6, .4), 1.22)    # un peu grossie : les lunettes se lisent
    D.poly(ellipse_pts(33.6, 25.4, 5.4, 5.0), 'tete')
    D.poly(ellipse_pts(32.2, 21.4, 2.8, 1.8), 'tete')                # le haut du crâne en pointe
    D.poly(ellipse_pts(36.0, 26.0, 4.0, 3.8), 'visage')
    D.poly(ellipse_pts(38.0, 29.0, 4.2, 2.8), 'museau')
    D.trait([(32.6, 23.2), (36.0, 22.4), (40.0, 23.4)], 1.5, 'arcade:deep')     # l'arcade lourde
    # les petites lunettes aux verres arrondis, monture fine
    for (x0, x1, y0, y1) in ((34.2, 37.2, 23.8, 26.4), (37.9, 40.4, 23.6, 25.9)):
        D.poly([(x0 + .5, y0), (x1 - .5, y0), (x1, y0 + .5), (x1, y1 - .5), (x1 - .5, y1), (x0 + .5, y1),
                (x0, y1 - .5), (x0, y0 + .5)], 'monture')
        D.rect(x0 + .45, y0 + .45, x1 - .45, y1 - .45, 'verre')
    D.rect(35.6, 24.8, 36.4, 25.7, 'oeil')
    D.rect(38.9, 24.5, 39.6, 25.3, 'oeil')
    D.rect(34.8, 24.3, 35.3, 24.8, 'verre:hi')
    # LES LARMES AUX YEUX : le bas des verres mouillé, une larme sur chaque joue
    D.rect(34.7, 25.8, 36.8, 26.2, 'larme:base')
    D.rect(38.3, 25.4, 40.0, 25.7, 'larme:base')
    D.trait([(35.2, 26.8), (35.0, 28.2)], .55, 'larme:shade')
    D.rect(34.7, 28.2, 35.4, 28.8, 'larme:hi')
    D.trait([(39.4, 26.4), (39.6, 27.2)], .5, 'larme:shade')
    D.trait([(37.2, 24.8), (37.9, 24.8)], .5, 'monture')
    D.rect(39.8, 27.4, 40.3, 27.9, 'visage:deep')                    # les narines
    D.rect(41.0, 27.2, 41.5, 27.7, 'visage:deep')
    if P['visage'] == 'sourire':
        D.trait([(35.0, 29.8), (38.0, 31.0), (41.2, 30.2), (41.8, 29.2)], .8, 'bouche')
    else:
        D.poly([(34.8, 29.2), (42.2, 28.8), (41.4, 31.6), (38.4, 32.8), (35.4, 31.4)], 'bouche')
        D.rect(35.6, 29.2, 41.4, 30.2, 'dents')
        D.poly(ellipse_pts(38.4, 31.6, 1.8, .7), 'langue')
    D = T

    # ---- le bras proche : l'épaulière, le gantelet, le poing au sol
    D.calque('Bras proche', 'Bras proche')
    membre(D, BRAS['A'], (7.8, 8.6), 'brasA')
    gantelet(D, BRAS['A'][1], BRAS['A'][2], 'gantA', 9.0)
    D.trait([(17.6, 28.0), (15.0, 36.0)], 1.0, 'acc:shade')                      # le tuyau de Shimmer du bras
    poing(D, 15.6, 56.2, 'poingA')
    # ---- l'épaulière proche, devant tout : fixée au harnais, le bras tourne dessous
    D.calque('Epauliere', 'Epauliere')
    D.trait([(12.8, 27.2), (20.4, 26.6)], .9, 'joint')                # le joint sous l'épaulière
    epauliere(D, 16.6, 22.4, 6.8, 5.2, 'epauleA')
    return D


PARTIES = ['Bras lointain', 'Jambe lointaine', 'Jambe proche', 'Corps', 'Tête', 'Bras proche', 'Epauliere']
DEVANT = ('Bras proche', 'Epauliere')


def rendu(nom='content'):
    return rendre(dessin(nom), PARTIES)


def sans_devant(nom='content'):
    return rendre_sans(dessin(nom), PARTIES, DEVANT)


def tous():
    return {'winston:64x80:' + n: rendu(n) for n in POSES}


if __name__ == '__main__':
    for k, d in tous().items(): print(k, len(d['pal']), 'couleurs')
