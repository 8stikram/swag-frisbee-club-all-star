# -*- coding: utf-8 -*-
# RYLO ZORGETA, REDESSINÉ (19/12/2026) : le second de l'Hydre, Vegeta × Sasuke
# × Kylo Ren (hd_anim_rylo_zorgeta_d.py, pas touché). Même concept, mêmes
# couleurs (noir, acier, violet d'Umbra, rouge des lames), même VISAGE validé
# (juste un reflet dans les yeux, l'ombre de l'arcade, la mâchoire plus
# nette), mêmes pièces et articulations ; le DESSIN est refait, plus badass :
#   - une ARMURE ciselée : plastron à arêtes et gravures violettes, plaques du
#     ventre, ÉPAULIÈRES massives en ailes à pointes, rivets ;
#   - une CAPE plus longue, DÉCHIRÉE en bas (lambeaux, trous), doublure violette
#     au bord, grands plis profonds ;
#   - les SABRES redessinés : halo rouge qui luit, lame instable qui crépite,
#     cœur blanc, garde en croix ;
#   - des ombres plus profondes, la flamme noire en mèches ;
# puis le modelé riche (hd_boss_c2.Riche) : rampes de 8 tons, plus d'ombre.
import sys, math
from hd_boss_c2 import Riche, copie_de, reprendre, trait_px, poly_px, couture, meche_pointe
from hd_formes import Dessin, ellipse_pts as E
V = copie_de('rylo_zorgeta_d')
L = 96


def rc_visage(lignes):
    """Le visage validé, retouché : un reflet blanc dans chaque œil, l'ombre
    sous l'arcade, la mâchoire plus nette."""
    g = [list(r) for r in lignes]
    def met(x, y, v):
        if y < len(g) and x < len(g[y]) and g[y][x] != ' ': g[y][x] = v
    if g[10][10] == 'a': met(10, 10, 't')          # le reflet de l'œil noir
    if g[10][17] in 'vk': met(17, 10, 't')          # le reflet de l'œil rouge
    for x, v in ((4, 'K'), (5, 'J'), (18, 'K')): met(x, 10, v)                 # l'ombre sous l'arcade
    met(14, 17, 'K'); met(14, 18, 'L'); met(13, 18, 'K')                       # la mâchoire
    met(5, 13, 'J'); met(6, 14, 'J')                                            # la pommette
    return [''.join(r) for r in g]


V.VISAGE_PX = {k: rc_visage(v) for k, v in V.VISAGE_PX.items()}


def rc_tete(D):
    D.calque('Tête', 'Tête')
    cx, cy = V.TETE
    # la flamme : une mèche par pointe (base, pointe, base)
    for b1, tip, b2 in (((cx - 5.0, cy - 3.4), (cx - 7.6, cy - 8.6), (cx - 3.6, cy - 5.0)),
                        ((cx - 4.4, cy - 6.0), (cx - 5.8, cy - 12.2), (cx - 2.6, cy - 7.0)),
                        ((cx - 2.6, cy - 5.6), (cx - 2.6, cy - 13.0), (cx - .2, cy - 6.0)),
                        ((cx - .4, cy - 5.4), (cx + .8, cy - 13.0), (cx + 2.0, cy - 5.6)),
                        ((cx + 1.8, cy - 5.0), (cx + 4.0, cy - 12.0), (cx + 4.2, cy - 5.4)),
                        ((cx + 3.8, cy - 4.2), (cx + 6.4, cy - 9.0), (cx + 5.0, cy - 4.0))):
        meche_pointe(D, L, b1, tip, b2, 'cheveu', .45, sur=('cheveu',))
    # les mèches d'argent : des fils
    for a, b in (((cx - 4.4, cy - .4), (cx - 7.2, cy + 7.0)), ((cx - 3.8, cy + 1.0), (cx - 4.6, cy + 8.6))):
        trait_px(D, L, [a, b], .35, 'argent:hi', sur=('argent',))
    trait_px(D, L, [(cx - 5.6, cy + 2.0), (cx - 6.2, cy + 9.4)], .35, 'argent:deep', sur=('argent',))



def rc_sabre(D, pommeau, emetteur, pointe):
    """Le sabre laser rouge instable : un halo qui luit, la lame dentelée qui
    crépite, un cœur blanc, la garde en croix, la poignée ciselée."""
    (x0, y0), (x1, y1), (x2, y2) = pommeau, emetteur, pointe
    Lg = math.hypot(x2 - x1, y2 - y1)
    ux, uy = (x2 - x1) / Lg, (y2 - y1) / Lg
    nx, ny = -uy, ux
    D.trait([emetteur, pointe], 3.2, 'sabre:deep')                                        # le halo
    D.trait([emetteur, pointe], 2.0, 'sabre:shade')
    n = int(Lg / 1.4)
    for i in range(1, n):                                                                 # les éclats
        t = i / n
        s = 1 if i % 2 else -1
        cx, cy = x1 + (x2 - x1) * t, y1 + (y2 - y1) * t
        h = 1.8 + .8 * ((i * 7) % 3)
        D.poly([(cx - ux * .6, cy - uy * .6), (cx + nx * s * h + ux * .3, cy + ny * s * h + uy * .3),
                (cx + ux * .7, cy + uy * .7)], 'sabre:shade' if i % 3 else 'sabre:deep')
    D.trait([emetteur, (x2 - ux * .6, y2 - uy * .6)], 1.0, 'sabre:base')
    trait_px(D, L, [emetteur, (x2 - ux * 1.2, y2 - uy * 1.2)], .45, 'sabre:hi', sur=('sabre',))            # le cœur blanc
    gx, gy = x1 - ux * .9, y1 - uy * .9
    D.trait([(gx - nx * 2.8, gy - ny * 2.8), (gx + nx * 2.8, gy + ny * 2.8)], 1.8, 'sabre:deep')
    D.trait([(gx - nx * 2.4, gy - ny * 2.4), (gx + nx * 2.4, gy + ny * 2.4)], 1.0, 'sabre:shade')
    trait_px(D, L, [(gx - nx * 1.2, gy - ny * 1.2), (gx + nx * 1.2, gy + ny * 1.2)], .3, 'sabre:base', sur=('sabre',))
    D.trait([pommeau, (gx, gy)], 1.9, 'poignee')
    D.trait([(gx - nx * 1.0, gy - ny * 1.0), (gx + nx * 1.0, gy + ny * 1.0)], .9, 'poignee:deep')
    for k in (.3, .55, .8):
        x, y = x0 + (gx - x0) * k, y0 + (gy - y0) * k
        trait_px(D, L, [(x - nx * .9, y - ny * .9), (x + nx * .9, y + ny * .9)], .35, 'poignee:deep',
                 sur=('poignee',))


V.sabre = rc_sabre


def cape(D):
    """La cape longue, déchirée en bas, doublée de violet au bord."""
    D.calque('Cape', 'Cape')
    D.poly([(19.0, 20.6), (32.6, 20.4), (34.0, 30.0), (35.6, 44.0), (37.4, 55.6), (35.6, 58.6), (34.4, 55.6),
            (32.2, 59.2), (30.0, 55.0), (27.4, 58.4), (25.6, 54.6), (23.4, 59.4), (21.0, 55.0), (18.4, 58.8),
            (16.6, 54.0), (13.6, 59.0), (12.0, 54.6), (8.6, 57.6), (8.2, 52.0), (5.4, 54.4), (7.6, 44.0),
            (11.6, 28.0), (15.0, 22.6)], 'cape')
    D.poly([(7.6, 44.0), (5.4, 54.4), (8.2, 52.0), (8.6, 57.6), (10.0, 52.0), (11.6, 40.0), (12.6, 30.0),
            (11.6, 28.0)], 'umbra:deep')                                                    # la doublure au bord
    for (a, b, c) in (((15.6, 30.0), (13.0, 44.0), (11.4, 55.0)), ((19.4, 34.0), (18.6, 46.0), (17.6, 56.0)),
                      ((23.4, 42.0), (23.4, 50.0), (23.0, 57.0)), ((32.4, 32.0), (34.0, 44.0), (35.2, 55.0))):
        trait_px(D, L, [a, b, c], 1.0, 'cape:deep', sur=('cape',))
        trait_px(D, L, [(p[0] - .9, p[1]) for p in (a, b, c)], .4, 'cape:hi', sur=('cape',))
    for x, y in ((14.4, 50.6), (28.6, 52.4)):                                               # les trous
        D.poly([(x - .6, y - 1.4), (x + .8, y - .2), (x + .2, y + 1.2), (x - 1.0, y + .2)], 'cape:out')
    D.poly([(19.4, 22.0), (18.2, 17.2), (21.0, 15.6), (24.8, 17.6), (25.0, 21.6)], 'cape')    # la capuche
    trait_px(D, L, [(18.8, 18.4), (21.0, 16.4), (24.0, 18.0)], .4, 'cape:hi', sur=('cape',))
    trait_px(D, L, [(20.0, 19.4), (23.6, 20.6)], .5, 'cape:deep', sur=('cape',))


def epaulieres(D):
    """Les épaulières massives, en ailes à pointes, ciselées et rivetées."""
    D.calque('Bras lointain', 'Bras lointain')
    D.poly([(29.6, 21.0), (33.6, 18.4), (38.4, 16.6), (42.0, 14.6), (41.0, 18.6), (42.2, 20.2), (39.2, 23.6),
            (37.4, 26.4), (31.6, 26.0)], 'epauleB')
    trait_px(D, L, [(30.6, 21.0), (34.6, 18.8), (41.2, 15.4)], .45, 'epauleB:hi', sur=('epauleB',))
    trait_px(D, L, [(31.4, 23.6), (38.6, 21.0)], .45, 'epauleB:deep', sur=('epauleB',))
    trait_px(D, L, [(31.6, 25.0), (37.6, 24.6)], .4, 'umbra', sur=('epauleB',))
    for x, y in ((33.0, 21.6), (37.0, 19.8)):
        D.px(L, [(int(x * 2), int(y * 2), 'epauleB:hi'), (int(x * 2) + 1, int(y * 2) + 1, 'epauleB:deep')], sur=('epauleB',))
    D.calque('Bras proche', 'Bras proche')
    D.poly([(8.0, 16.4), (11.4, 18.0), (15.0, 17.2), (19.8, 17.8), (23.2, 20.0), (22.2, 25.0), (17.2, 27.4),
            (12.0, 26.8), (9.2, 23.4), (10.0, 20.6)], 'epauleA')
    D.poly([(9.6, 21.6), (13.0, 22.0), (20.8, 21.2), (21.6, 23.0), (12.4, 24.6)], 'epauleA:shade')
    trait_px(D, L, [(8.6, 17.2), (11.6, 18.6), (15.0, 17.8), (20.0, 18.4), (22.6, 20.2)], .5, 'epauleA:hi',
             sur=('epauleA',))
    trait_px(D, L, [(10.6, 21.2), (21.6, 20.6)], .5, 'epauleA:deep', sur=('epauleA',))
    trait_px(D, L, [(12.4, 25.6), (21.0, 24.2)], .5, 'umbra', sur=('epauleA',))
    trait_px(D, L, [(13.0, 26.4), (21.4, 25.0)], .5, 'epauleA:deep', sur=('epauleA',))
    for x in (12.6, 16.2, 19.8):
        D.px(L, [(int(x * 2), 39, 'epauleA:hi'), (int(x * 2) + 1, 40, 'epauleA:deep')])


def rc_corps(D):
    D.calque('Corps', 'Corps')
    # le plastron ciselé : l'arête du milieu, les pectoraux, les gravures violettes
    trait_px(D, L, [(25.8, 21.6), (25.8, 34.0)], .45, 'plastron:deep', sur=('plastron',))
    trait_px(D, L, [(25.2, 21.8), (25.2, 33.8)], .35, 'plastron:hi', sur=('plastron',))
    for s in (-1, 1):
        trait_px(D, L, [(25.8 + s * 1.0, 22.4), (25.8 + s * 5.4, 25.2), (25.8 + s * 6.6, 27.6)], .4,
                 'umbra', sur=('plastron',))
        trait_px(D, L, [(25.8 + s * .8, 27.8), (25.8 + s * 6.4, 28.0)], .45, 'plastron:deep', sur=('plastron',))
        trait_px(D, L, [(25.8 + s * .8, 27.2), (25.8 + s * 6.2, 27.4)], .3, 'plastron:hi', sur=('plastron',))
    for y in (30.4, 32.6):                                                                    # les plaques du ventre
        trait_px(D, L, [(19.6, y), (32.2, y - .2)], .45, 'plastron:deep', sur=('plastron',))
        trait_px(D, L, [(19.8, y - .6), (32.0, y - .8)], .3, 'plastron:hi', sur=('plastron',))
    for x, y in ((20.0, 23.2), (31.4, 23.0), (19.6, 29.0), (32.2, 28.8)):
        D.px(L, [(int(x * 2), int(y * 2), 'plastron:hi'), (int(x * 2) + 1, int(y * 2) + 1, 'plastron:deep')],
             sur=('plastron',))
    poly_px(D, L, [(30.4, 21.6), (33.6, 27.0), (31.6, 34.4), (29.0, 34.4), (30.4, 27.6)], 'plastron:shade',
            sur=('plastron',))                                                                 # le flanc dans l'ombre
    couture(D, L, [(19.6, 37.6), (19.4, 41.0)], 'combi:hi')
    couture(D, L, [(32.4, 37.4), (32.8, 41.0)], 'combi:hi')
    for k in range(8):
        D.px(L, [(int((19.8 + k * 1.9) * 2), 71, 'corde:hi')], sur=('corde',))


def rc_bottes(D):
    for (x, y), m, c in (((30.6, 57.8), 'botteB', 'Jambe lointaine'), ((20.2, 58.0), 'botteA', 'Jambe proche')):
        D.calque(c, c)
        trait_px(D, L, [(x - 2.8, y - 4.6), (x + 2.8, y - 4.8)], .4, m + ':deep', sur=(m,))
        trait_px(D, L, [(x - 2.6, y - 4.0), (x + 2.6, y - 4.2)], .3, m + ':hi', sur=(m,))
        trait_px(D, L, [(x - .6, y - 8.6), (x - .4, y - 5.2)], .4, 'umbra', sur=(m,))
        trait_px(D, L, [(x + 3.8, y - .6), (x + 5.4, y)], .35, m + ':hi', sur=(m,))
    D.calque('Jambe proche', 'Jambe proche')
    trait_px(D, L, [(22.6, 42.0), (22.0, 48.0)], .5, 'jambeA:deep', sur=('jambeA',))


_formes_orig = V.formes


def inserer(D, N, calque):
    """Place les formes de N juste après la dernière forme du calque."""
    fs = [f for f in N.formes if f[4][1] == calque]
    i = max(j for j, f in enumerate(D.formes) if f[4][1] == calque)
    D.formes[i + 1:i + 1] = fs


def rc_formes(nom='normale'):
    D = _formes_orig(nom)
    N = Dessin(V.MAT)
    cape(N)
    neuves = [f for f in N.formes if f[4][1] == 'Cape']
    i = [j for j, f in enumerate(D.formes) if f[4][1] == 'Cape']
    D.formes = D.formes[:i[0]] + neuves + [f for f in D.formes[i[0]:] if f[4][1] != 'Cape']
    for L_, rs in N.retouches.items(): D.retouches.setdefault(L_, []).extend(rs)
    N = Dessin(V.MAT)
    epaulieres(N)
    inserer(D, N, 'Bras lointain')
    inserer(D, N, 'Bras proche')
    for L_, rs in N.retouches.items(): D.retouches.setdefault(L_, []).extend(rs)
    rc_bottes(D); rc_corps(D); rc_tete(D)
    return D


V.formes = rc_formes
R = Riche(V, poids=.5, poids_tete=.66, ombre=.08, poil=('cheveu',),
          ombre_mat={'cape': .1, 'combi': .08, 'brasA': .06, 'brasB': .06},
          metal=('plastron', 'epauleA', 'epauleB', 'botteA', 'botteB', 'gantA', 'gantL', 'poignee', 'argent'))
R.brancher()
reprendre(sys.modules[__name__], V, 'rylo_zorgeta_rc:96x120:normale')
