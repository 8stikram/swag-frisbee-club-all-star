# -*- coding: utf-8 -*-
# WINSTON, REDESSINÉ (19/12/2026, alliés paquet 2) : le gorille savant qui
# danse (hd_winston.py et hd_anim_winston.py, pas touchés). Même silhouette
# voûtée sur les poings, mêmes couleurs (armure bleue, tuyaux de Shimmer
# violets, larmes aux yeux), même taille, mêmes pièces, pivots et gestes ;
# le DESSIN est refait :
#   - le PELAGE : des touffes qui hérissent le dos, les épaules et le crâne,
#     des mèches en sillons sur le dos et les bras, le poitrail plus clair ;
#   - l'ARMURE : plaques rivetées, lignes de panneau, rebord des épaulières,
#     gantelets à plaques de phalanges, plastron en deux couches, genouillères
#     cerclées ;
#   - les TUYAUX DE SHIMMER en segments qui luisent, le réacteur à ailettes ;
#   - le canon à arcs : bobines cuivrées éclairées, évents, l'éclat cyan ;
#   - la tête : l'arcade lourde, les lunettes rondes (reflets), les yeux
#     mouillés, les larmes, le museau, les narines, le sourire ;
# puis le modelé riche (hd_boss_c2.Riche) : rampes de 8 tons, plus d'ombre.
import sys, os, importlib.util, math
from hd_boss_c2 import Riche, copie_de, trait_px, poly_px
from hd_formes import Dessin, ton, ellipse_pts as E, membre
import hd_bestiaire as B
from hd_bestiaire import Repere, echelle

V = copie_de('winston')
L = 64
_ici = os.path.dirname(os.path.abspath(__file__))
_spec = importlib.util.spec_from_file_location('hd_winston__rc', os.path.join(_ici, 'hd_winston.py'))
W = importlib.util.module_from_spec(_spec)
sys.modules[_spec.name] = W
_spec.loader.exec_module(W)
W.MAT['rivet'] = ton('#e8f4ff', '#9ab8e0', '#6a88b8', '#45608c', '#1e2a40', separe=False)
W.MAT['cuivre'] = ton('#ffe0a8', '#d08a3a', '#a8642a', '#6e3e18', '#2a1406', separe=False)
W.MAT['poitrail'] = ton('#8a8ea2', '#5a5e72', '#46495c', '#33354a', '#14151e', seuils=(.3, .6, .86),
                        groupe='corps')
F_TETE = echelle(35.0, 26.0, 1.22, -.6, .4)


def touffes(D, cx, cy, rx, ry, a0, a1, n, m, long=1.6):
    """Des touffes de poil en pointes qui hérissent le bord d'une masse ronde."""
    for i in range(n):
        a = math.radians(a0 + (a1 - a0) * (i + .5) / n)
        bx, by = cx + rx * math.cos(a), cy + ry * math.sin(a)
        ta = a + math.radians(14)
        tip = (bx + long * math.cos(ta), by + long * math.sin(ta))
        da = math.radians(9)
        b1 = (cx + (rx - .4) * math.cos(a - da), cy + (ry - .4) * math.sin(a - da))
        b2 = (cx + (rx - .4) * math.cos(a + da), cy + (ry - .4) * math.sin(a + da))
        D.poly([b1, tip, b2], m)


def meches(D, pts_list, m):
    for pts in pts_list:
        trait_px(D, L, pts, .35, m + ':deep', sur=(m,))
        trait_px(D, L, [(x - .6, y - .4) for x, y in pts[:2]], .3, m + ':hi', sur=(m,))


def rivets(D, pts, sur):
    for x, y in pts:
        poly_px(D, L, E(x, y, .45, .45, 6), 'rivet', sur=sur)


def shimmer(D, pts, e=1.3):
    """Un tuyau de Shimmer en segments qui luisent, ses bagues sombres."""
    D.trait(pts, e, 'acc:shade')
    trait_px(D, L, pts, .45, 'acc:base', sur=('acc',))
    for (ax, ay), (bx, by) in zip(pts, pts[1:]):
        mx, my = (ax + bx) / 2, (ay + by) / 2
        nx, ny = -(by - ay), bx - ax
        n_ = math.hypot(nx, ny) or 1
        nx, ny = nx / n_ * e * .6, ny / n_ * e * .6
        trait_px(D, L, [(mx - nx, my - ny), (mx + nx, my + ny)], .35, 'joint:deep', sur=('acc',))


def rc_gantelet(D, coude, poignet, m, larg):
    W.gantelet(D, coude, poignet, m, larg)
    (ax, ay), (bx, by) = coude, poignet
    p = lambda k: (ax + (bx - ax) * k, ay + (by - ay) * k)
    for k_ in (.34, .74):                                                                 # les joints de plaques
        q = p(k_)
        trait_px(D, L, [(q[0] - larg / 2 + .6, q[1]), (q[0] + larg / 2 - .6, q[1] - .2)], .35, m + ':deep', sur=(m,))
    q = p(.44)
    rivets(D, [(q[0] - larg / 2 + 1.2, q[1]), (q[0] + larg / 2 - 1.2, q[1])], (m,))
    q0, q1 = p(.3), p(.88)
    trait_px(D, L, [(q0[0] - larg / 2 + .8, q0[1] + .6), (q1[0] - larg / 2 + .8, q1[1] - .6)], .4, m + ':hi', sur=(m,))


def rc_poing(D, x, y, m, gant):
    W.poing(D, x, y, m)
    D.poly([(x - .4, y - 3.0), (x + 3.4, y - 2.2), (x + 3.8, y + .4), (x - .2, y - .2)], gant)  # la plaque des phalanges
    trait_px(D, L, [(x + .2, y - 2.6), (x + 3.2, y - 1.8)], .3, gant + ':hi', sur=(gant,))
    rivets(D, [(x + 1.6, y - 1.2)], (gant,))
    trait_px(D, L, [(x - 3.0, y + 1.4), (x + 1.0, y + 2.2)], .35, m + ':deep', sur=(m,))


def meche_vol(D, base, tip, larg, m):
    """Une grosse mèche de poil en volume : une lame effilée, sa face éclairée
    en haut, son sillon d'ombre dessous."""
    (bx, by), (tx, ty) = base, tip
    dx, dy = tx - bx, ty - by
    n_ = math.hypot(dx, dy) or 1
    nx, ny = -dy / n_ * larg / 2, dx / n_ * larg / 2
    D.poly([(bx - nx, by - ny), (bx + (dx * .55) - nx * .8, by + dy * .55 - ny * .8), (tx, ty),
            (bx + dx * .5 + nx * .9, by + dy * .5 + ny * .9), (bx + nx, by + ny)], m)
    trait_px(D, L, [(bx - nx * .5, by - ny * .5), (bx + dx * .7 - nx * .3, by + dy * .7 - ny * .3)], .35, m + ':hi',
             sur=(m,))
    trait_px(D, L, [(bx + nx * .7, by + ny * .7), (bx + dx * .75 + nx * .4, by + dy * .75 + ny * .4)], .35,
             m + ':deep', sur=(m,))


def rc_epauliere(D, cx, cy, rx, ry, m):
    """La grosse épaulière ciselée : coque, plaque en relief, rebord épais, la
    fente de Shimmer qui luit, les gravures, les rivets."""
    D.poly(E(cx, cy, rx, ry, 30), m)
    D.poly(E(cx - rx * .2, cy - ry * .3, rx * .5, ry * .4, 20), m + ':hi')               # la plaque en relief
    trait_px(D, L, [(cx - rx * .74, cy - .2), (cx - rx * .2, cy + ry * .5), (cx + rx * .7, cy + ry * .2)], .35,
             m + ':shade', sur=(m,))                                                     # l'arête de la plaque
    D.trait([(cx - rx + .6, cy + ry * .45), (cx, cy + ry - .3), (cx + rx - .6, cy + ry * .4)], 1.2, m + ':deep')  # le rebord
    trait_px(D, L, [(cx - rx + 1.0, cy + ry * .38), (cx, cy + ry - .9), (cx + rx - 1.0, cy + ry * .32)], .3,
             m + ':hi', sur=(m,))
    D.trait([(cx - rx * .55, cy + ry * .12), (cx + rx * .55, cy - ry * .05)], 1.0, 'acc:shade')   # la fente qui luit
    trait_px(D, L, [(cx - rx * .5, cy + ry * .1), (cx + rx * .5, cy - ry * .05)], .35, 'acc:hi', sur=('acc',))
    for a, b in (((cx - rx * .3, cy - ry * .9), (cx - rx * .1, cy - ry * .2)),
                 ((cx + rx * .35, cy - ry * .85), (cx + rx * .3, cy - ry * .25))):
        trait_px(D, L, [a, b], .3, m + ':deep', sur=(m,))                                # les gravures
    trait_px(D, L, [(cx - rx * .6, cy - ry * .55), (cx - rx * .1, cy - ry * .9)], .4, 'rivet:hi', sur=(m,))  # l'éclat
    rivets(D, [(cx - rx + 1.4, cy + ry * .5), (cx + rx - 1.5, cy + ry * .42), (cx - rx * .55, cy - ry * .35),
               (cx + rx * .6, cy - ry * .4)], (m,))


def rc_dessin(nom='content'):
    P = W.POSES[nom]
    D = Dessin(W.MAT)
    BR, JA = W.BRAS, W.JAMBE

    # ---- au fond : le bras lointain, poing au sol, et le GROS canon à arcs
    D.calque('Bras lointain', 'Bras lointain')
    membre(D, BR['B'], (7.4, 8.2), 'brasB')
    for b_, t_ in (((33.4, 26.6), (31.0, 31.0)), ((35.6, 27.4), (34.6, 32.6)), ((34.8, 31.4), (33.4, 35.6))):
        meche_vol(D, b_, t_, 1.8, 'brasB')
    rc_gantelet(D, BR['B'][1], BR['B'][2], 'gantB', 8.8)
    rc_poing(D, 38.8, 55.8, 'poingB', 'gantB')
    D.poly([(37.6, 36.4), (43.4, 37.6), (44.4, 40.2), (44.4, 45.6), (43.4, 48.0), (37.8, 47.8)], 'canon')
    D.poly([(38.2, 37.0), (43.0, 38.0), (43.6, 39.4), (38.4, 38.8)], 'canon:hi')            # le capot
    trait_px(D, L, [(37.8, 47.2), (43.2, 47.4)], .4, 'canon:deep', sur=('canon',))
    for y in (40.0, 41.9, 43.8, 45.7):                                                      # quatre bobines cuivrées
        D.trait([(39.0, y), (42.8, y)], 1.0, 'cuivre')
        trait_px(D, L, [(39.2, y - .3), (42.0, y - .3)], .3, 'cuivre:hi', sur=('cuivre',))
    D.trait([(44.2, 39.6), (46.0, 38.6)], 1.0, 'bobine')                                     # les branches de l'émetteur
    D.trait([(44.2, 46.2), (46.0, 47.2)], 1.0, 'bobine')
    D.poly(E(44.8, 42.9, 1.9, 2.8, 16), 'pointe:shade')
    D.poly(E(45.0, 42.9, 1.2, 1.9, 14), 'pointe:base')
    D.rect(44.6, 42.0, 45.4, 43.4, 'pointe:hi')
    D.trait([(38.0, 37.8), (43.6, 39.0)], .8, 'acc:base')
    rivets(D, [(38.6, 46.4), (43.4, 46.6)], ('canon',))

    # ---- les petites jambes arquées
    D.calque('Jambe lointaine', 'Jambe lointaine')
    membre(D, JA['B'], (6.4, 5.2), 'jambeB')
    meche_vol(D, (28.0, 46.0), (29.6, 49.6), 1.6, 'jambeB')
    D.poly(E(32.0, 50.8, 3.0, 3.0), 'genouB')
    D.poly(E(31.8, 50.4, 1.7, 1.6), 'genouB:hi')
    trait_px(D, L, [(29.6, 51.6), (34.4, 51.4)], .35, 'genouB:deep', sur=('genouB',))
    D.poly(E(31.4, 58.4, 3.8, 1.8), 'piedB')
    trait_px(D, L, [(30.6, 58.2), (34.2, 58.6)], .3, 'piedB:deep', sur=('piedB',))
    D.calque('Jambe proche', 'Jambe proche')
    membre(D, JA['A'], (6.8, 5.6), 'jambeA')
    meche_vol(D, (21.4, 45.6), (19.4, 49.4), 1.8, 'jambeA')
    meche_vol(D, (18.4, 53.0), (19.8, 56.0), 1.4, 'jambeA')
    D.poly(E(17.2, 51.2, 3.3, 3.3), 'genouA')
    D.poly(E(17.0, 50.8, 2.0, 1.9), 'genouA:hi')
    D.trait([(14.6, 51.8), (19.8, 51.6)], .8, 'acc:shade')
    trait_px(D, L, [(15.0, 51.6), (19.4, 51.4)], .3, 'acc:hi', sur=('acc',))
    rivets(D, [(17.2, 49.2)], ('genouA',))
    D.poly(E(21.2, 58.6, 4.0, 1.9), 'piedA')
    for x in (21.4, 23.0):
        trait_px(D, L, [(x, 57.6), (x + .4, 59.2)], .3, 'piedA:deep', sur=('piedA',))

    # ---- le corps : le GROS réacteur dorsal, le dos en mèches, le plastron ciselé
    D.calque('Corps', 'Corps')
    D.poly([(6.4, 17.6), (12.6, 16.6), (14.4, 24.0), (13.8, 32.0), (7.6, 34.0), (4.8, 27.0)], 'tuyere')  # le caisson
    trait_px(D, L, [(6.8, 18.2), (12.2, 17.2)], .4, 'tuyere:hi', sur=('tuyere',))
    for (x, y, r) in ((8.8, 20.8, 3.9), (6.8, 29.6, 3.5)):
        D.poly(E(x, y, r, r * 1.1, 24), 'tuyere')
        D.poly(E(x - .4, y + .2, r * .7, r * .78, 20), 'tuyere:shade')                     # la bague
        D.poly(E(x - 1.0, y + .4, r * .48, r * .56, 16), 'buse:deep')
        D.poly(E(x - 1.2, y + .5, r * .28, r * .34, 10), 'acc:shade')                      # la lueur violette
        poly_px(D, L, E(x - 1.3, y + .4, r * .14, r * .18, 6), 'acc:hi', sur=('acc',))
        for k in range(4):                                                                  # les ailettes
            a = math.radians(-60 + k * 40)
            trait_px(D, L, [(x + r * .8 * math.cos(a), y + r * .8 * math.sin(a)),
                            (x + r * 1.05 * math.cos(a), y + r * 1.05 * math.sin(a))], .4, 'tuyere:deep',
                     sur=('tuyere',))
        trait_px(D, L, [(x - r * .8, y - r * .6), (x - r * .1, y - r * 1.0)], .4, 'tuyere:hi', sur=('tuyere',))
    D.poly(E(20.4, 28.0, 12.0, 9.6), 'corps')
    touffes(D, 20.4, 28.0, 12.0, 9.6, 195, 285, 6, 'corps', 2.2)
    for b_, t_ in (((15.0, 20.4), (12.6, 25.4)), ((18.8, 19.2), (16.8, 24.4)), ((22.6, 19.4), (21.4, 24.6)),
                   ((13.0, 26.6), (11.6, 31.6)), ((16.8, 25.6), (15.4, 30.8)), ((20.6, 25.4), (19.8, 30.4)),
                   ((14.6, 31.8), (14.2, 36.2)), ((18.6, 31.2), (18.6, 35.8))):
        meche_vol(D, b_, t_, 2.4, 'corps')                                                   # le dos en mèches
    shimmer(D, [(12.0, 22.4), (15.6, 21.0), (20.4, 20.6)])
    shimmer(D, [(10.2, 32.0), (14.0, 35.6), (20.0, 37.6), (23.4, 37.0)])
    D.poly(E(27.6, 33.6, 9.6, 9.0), 'corps')
    D.poly(E(24.6, 41.6, 9.2, 5.8), 'ventre')
    D.poly(E(26.0, 42.2, 6.0, 3.6), 'poitrail')
    for b_, t_ in (((21.0, 40.4), (21.6, 44.2)), ((24.6, 41.0), (24.8, 45.0)), ((28.2, 40.8), (28.0, 44.6))):
        meche_vol(D, b_, t_, 1.6, 'ventre')
    rc_epauliere(D, 30.4, 22.2, 6.8, 5.2, 'epauleB')
    # le plastron ciselé : deux couches, la quille, le cœur qui luit
    D.poly([(23.4, 27.8), (33.4, 26.2), (37.0, 30.6), (36.6, 38.2), (32.0, 41.4), (25.0, 41.0), (22.2, 34.2)],
           'plastron')
    D.poly([(25.6, 29.0), (31.6, 28.0), (32.6, 30.0), (26.4, 31.0)], 'plastron:hi')                  # la plaque haute
    D.trait([(23.2, 32.4), (36.4, 30.8)], 1.2, 'acc:shade')
    trait_px(D, L, [(23.6, 32.2), (36.0, 30.6)], .35, 'acc:hi', sur=('acc',))
    trait_px(D, L, [(29.6, 32.6), (30.2, 40.6)], .45, 'plastron:deep', sur=('plastron',))          # la quille
    trait_px(D, L, [(30.4, 32.6), (31.0, 40.2)], .3, 'plastron:hi', sur=('plastron',))
    for a, b in (((23.4, 36.6), (29.4, 36.0)), ((31.4, 35.6), (36.4, 35.0))):
        trait_px(D, L, [a, b], .35, 'plastron:deep', sur=('plastron',))                        # les joints de plaques
    D.poly(E(33.2, 33.8, 1.9, 1.8, 16), 'plastron:deep')                                       # le cœur qui luit
    D.poly(E(33.2, 33.8, 1.25, 1.2, 14), 'pointe:base')
    poly_px(D, L, E(32.9, 33.5, .55, .5, 8), 'pointe:hi', sur=('pointe',))
    rivets(D, [(24.8, 30.0), (34.6, 28.4), (25.6, 39.6), (34.4, 38.0)], ('plastron',))
    D.trait([(23.4, 40.8), (33.0, 41.6)], 1.0, 'joint')
    trait_px(D, L, [(23.6, 40.4), (32.8, 41.2)], .3, 'joint:hi', sur=('joint',))

    # ---- la petite tête, basse et avancée entre les épaules
    D.calque('Tête', 'Tête')
    T = D
    D = Repere(T, F_TETE, 1.22)
    D.poly(E(33.6, 25.4, 5.4, 5.0), 'tete')
    D.poly(E(32.2, 21.4, 2.8, 1.8), 'tete')
    for (b1, tip, b2) in (((29.4, 22.8), (27.8, 20.4), (31.0, 21.2)), ((31.0, 20.4), (31.0, 18.2), (33.2, 20.0)),
                          ((33.0, 20.0), (34.6, 18.6), (34.6, 20.6)), ((28.6, 25.4), (26.8, 24.4), (28.8, 23.2))):
        D.poly([b1, tip, b2], 'tete')                                                       # le crâne hérissé
    D.poly(E(36.0, 26.0, 4.0, 3.8), 'visage')
    D.poly(E(38.0, 29.0, 4.4, 2.9), 'museau')
    D.poly(E(35.6, 27.6, 1.3, .7), 'visage:hi')                                             # la pommette qui remonte
    # l'arcade lourde, mais haussée : il est ému et content
    D.trait([(32.6, 23.0), (34.4, 22.0), (36.6, 22.2), (37.8, 22.8), (39.0, 22.0), (40.4, 22.6)], 1.4, 'arcade:deep')
    # les lunettes rondes, plus grandes, monture fine, reflet
    for (cx, cy, rx, ry) in ((35.7, 25.1, 1.75, 1.55), (39.3, 24.8, 1.35, 1.4)):
        D.poly(E(cx, cy, rx + .35, ry + .35, 20), 'monture')
        D.poly(E(cx, cy, rx, ry, 18), 'verre')
    D.trait([(37.4, 24.7), (37.95, 24.6)], .5, 'monture')                                    # le pont
    D.trait([(33.6, 24.9), (31.8, 24.4)], .45, 'monture')                                    # la branche
    D.rect(35.9, 24.7, 36.6, 25.6, 'oeil')
    D.rect(39.3, 24.4, 39.9, 25.2, 'oeil')
    D.rect(34.7, 25.9, 37.0, 26.3, 'larme:base')
    D.rect(38.2, 25.6, 40.2, 25.9, 'larme:base')
    D.trait([(35.0, 27.0), (34.8, 28.6)], .6, 'larme:shade')
    D.rect(34.5, 28.6, 35.3, 29.2, 'larme:hi')
    D.trait([(39.8, 26.6), (40.0, 27.4)], .5, 'larme:shade')
    D.rect(39.8, 27.6, 40.3, 28.1, 'visage:deep')
    D.rect(41.0, 27.4, 41.5, 27.9, 'visage:deep')
    if P['visage'] == 'sourire':
        # le grand sourire ému, les dents du haut
        D.poly([(34.4, 29.6), (42.0, 29.0), (41.4, 30.6), (38.2, 31.6), (35.2, 30.8)], 'bouche')
        D.poly([(35.2, 29.6), (41.4, 29.2), (41.0, 30.0), (35.6, 30.2)], 'dents')
    else:
        D.poly([(34.4, 29.0), (42.4, 28.6), (41.6, 31.8), (38.4, 33.0), (35.2, 31.6)], 'bouche')
        D.rect(35.4, 29.0, 41.6, 30.0, 'dents')
        D.poly(E(38.4, 31.8, 1.9, .8), 'langue')
    D = T
    f = F_TETE
    # en pixels : les reflets des verres, l'éclat des yeux, les rides, le pli du museau
    for (a, b) in ((f((34.5, 24.4)), f((35.3, 23.8))), (f((38.5, 24.2)), f((39.0, 23.8)))):
        trait_px(D, L, [a, b], .3, 'verre:hi', sur=('verre',))
    trait_px(D, L, [f((30.0, 22.8)), f((32.4, 21.0))], .35, 'tete:hi', sur=('tete',))
    trait_px(D, L, [f((36.6, 28.0)), f((38.6, 28.4))], .3, 'visage:deep', sur=('museau', 'visage'))
    trait_px(D, L, [f((34.6, 31.2)), f((35.4, 30.4))], .3, 'visage:deep', sur=('museau', 'visage'))
    meches(D, [[f((29.6, 25.4)), f((30.4, 27.6))], [f((31.0, 27.2)), f((32.0, 29.2))]], 'tete')

    # ---- le bras proche : mèches, gantelet ciselé, tuyau, poing au sol
    D.calque('Bras proche', 'Bras proche')
    membre(D, BR['A'], (8.0, 8.8), 'brasA')
    touffes(D, 13.6, 31.0, 4.4, 5.4, 120, 200, 3, 'brasA', 1.8)
    for b_, t_ in (((14.8, 27.6), (12.0, 32.2)), ((17.4, 28.4), (15.4, 33.4)), ((12.0, 32.0), (10.6, 36.2)),
                   ((15.4, 33.0), (14.0, 37.0))):
        meche_vol(D, b_, t_, 2.2, 'brasA')
    rc_gantelet(D, BR['A'][1], BR['A'][2], 'gantA', 9.4)
    shimmer(D, [(17.6, 28.0), (15.0, 36.0)], 1.0)
    rc_poing(D, 15.6, 56.2, 'poingA', 'gantA')
    # ---- l'épaulière proche, devant tout : plus grosse, ciselée
    D.calque('Epauliere', 'Epauliere')
    D.trait([(12.6, 27.6), (20.6, 27.0)], 1.0, 'joint')
    rc_epauliere(D, 16.6, 22.0, 7.6, 5.8, 'epauleA')
    return D


# le dessin riche, branché dans la copie du dessin de Winston
W.formes = rc_dessin
W.dessin = rc_dessin
R = Riche(W, poids=.5, poids_tete=.7, contraste=1.45, ombre=.06,
          ombre_mat={'epauleA': .1, 'epauleB': .08, 'plastron': .08, 'gantA': .06, 'gantB': .04, 'genouA': .06},
          doux=('visage', 'museau', 'langue', 'epauleA', 'epauleB', 'plastron', 'gantA'),
          metal=('canon', 'tuyere', 'cuivre'))
R.brancher()

_D = {}


def _charger():
    if not _D:
        d, vis = B.charger(W, 'content', {'joie': 'joie'})
        _D.update(dessin=d, visages=vis)
    return _D


# la fiche reprend tout de la copie de hd_anim_winston, branchée sur ce dessin
moi = sys.modules[__name__]
for n in dir(V):
    if n.startswith('__') or n in ('_D', '_charger', 'dessin', 'completer', 'VISAGES', 'CONTOURS'): continue
    setattr(moi, n, getattr(V, n))
V._D, V._charger = _D, _charger


def dessin():
    return _charger()['dessin']


V.dessin = dessin


def completer(pieces, devant):
    """Le dos, le plastron et la tête que cache le bras proche, repris du dessin rendu sans lui."""
    B.peindre_dessous(pieces, devant, dessin(), W.sans_devant('content'),
                      (('Corps', 'torse'), ('Tête', 'tete')), lambda n: n.startswith(('bras_p', 'epaule_p')))


VISAGES = _charger()['visages']
CONTOURS = B.contours(W, 'content')
CLE = 'winston_rc:64x80:content'
NOM_JS = 'WINSTON_RC_HD'
SORTIE = 'winston_rc-hd-anim.donnees.js'
assert len(dessin()['pal']) <= 62, len(dessin()['pal'])
