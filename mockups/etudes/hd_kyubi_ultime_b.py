# -*- coding: utf-8 -*-
# B · LA BÊTE À QUATRE PATTES : le démon-renard de la légende, en machine de guerre.
# Ramassé, prêt à bondir, tête basse, deux canons sur le dos, les neuf queues dressées.
from hd_kyubi_ultime import *
from hd_kyubi_ultime_a import eventail
NOM = 'B · La bête à neuf queues'


def avant(S, e, c, p, z, k):
    """La patte avant : épaule, coude, avant-bras-canon, griffes plantées."""
    S.tube([(*e, 14 * k), (*c, 9 * k)], z, 'metal'); S.boule(e[0], e[1] + 6 * k, 17 * k, 22 * k, z + 2, 'roux', ang=-20, dz=14 * k, relief=poils)
    meches(S, [(e[0] - 14 * k, e[1] + 20 * k), (e[0] + 14 * k, e[1] + 20 * k)], z + 10, 6, 13 * k, 95)
    S.boule(*c, 10 * k, 10 * k, z + 12, 'chrome', dz=8); w = (p[0] - 2, p[1] - 14 * k)
    tour(S, c, w, [(0, 9 * k), (.25, 13 * k), (.7, 11 * k), (1, 9 * k)], z + 8, 'metal', .06, dt=lambda s, q: -2.2 if abs(s - .3) < .03 or abs(s - .74) < .03 else 0)
    S.tube([(c[0] + 8 * k, c[1] + 6, 2.6 * k), (w[0] + 9 * k, w[1] - 4, 2.6 * k)], z + 19, 'chrome'); cable(S, [(c[0] - 8 * k, c[1]), (c[0] - 14 * k, (c[1] + w[1]) / 2), (w[0] - 7 * k, w[1])], z + 14, 2 * k, 'rouge')
    S.boule(p[0] + 3, p[1] - 8 * k, 17 * k, 10 * k, z + 12, 'metal', dz=9)
    for i, o in enumerate((-10, -2, 6)):
        S.tube([(p[0] + o * k, p[1] - 8 * k, 5.4 * k), (p[0] + (o + 13) * k, p[1] - 5 * k, 4.2 * k)], z + 18 + i, 'metal'); S.pointe((p[0] + (o + 13) * k, p[1] - 9 * k), (p[0] + (o + 13) * k, p[1]), (p[0] + (o + 29) * k, p[1] + .5), z + 19 + i, 'chrome')


def dessin(sans=()):
    S = neuf(sans, (500, 330, 170, 122))
    eventail(S, 28, 92, 186, 186, 306, 23)
    S.calque = 'Jambe lointaine'; patte(S, (60, 112), (84, 144), (58, 170), (76, 194), -34, 1.2)
    S.calque = 'Bras lointain'; avant(S, (176, 92), (194, 134), (204, 194), -30, 1.05)
    S.calque = 'Corps'
    vertebres(S, [(22, 100), (44, 74), (86, 62), (128, 52), (166, 48)], 2, 15, 10, 1.1, 1)
    S.boule(46, 104, 38, 31, -4, 'roux', ang=-20, dz=26, relief=poils); plaque_armure(S, [(20, 94), (36, 74), (66, 74), (78, 92), (58, 104), (34, 108)], 26); lentille(S, 48, 90, 5, 34)
    for i in range(4): S.tube([(72 + i * 9, 70, 4), (76 + i * 9, 96, 5), (72 + i * 9, 122 - i, 4)], 6, 'chrome')
    S.boule(92, 98, 30, 24, -14, 'vide', dz=6); S.disque_lum(94, 98, 22, 16, -5, 'chakra', lambda u, v: clamp(1 - math.hypot((u - 94) / 24, (v - 98) / 18), .05, 1))
    cage(S, 138, 92, 44, 42, 8, 5)
    S.plaque(courbe([(98, 62), (130, 42), (170, 42), (186, 62), (180, 84), (168, 72), (158, 92), (146, 74), (132, 90), (122, 72), (108, 82)], 2), 38, 'roux', biseau=5, relief=poils)
    meches(S, [(124, 128), (170, 118)], 34, 8, 20, 95, 'creme', 11)
    S.calque = 'Canons'
    for z, d in ((-6, 16), (44, 0)):
        S.tube([(92 + d, 58, 8), (88 + d, 40 - d * .4, 8)], z - 2, 'metal'); S.boule(88 + d, 34 - d * .5, 15, 13, z, 'metal', dz=11)
        canon(S, (72 + d, 32 - d * .6), (150 + d, 6 - d * .8), 12, z + 4); lentille(S, 86 + d, 32 - d * .5, 4, z + 20)
    pod(S, 52, 44, 1.25, 40, -18, 3, 2)
    S.calque = 'Tete'
    S.tube([(160, 66, 20), (182, 62, 17), (196, 58, 15)], 20, 'metal', anneaux=6); cable(S, [(160, 84), (182, 88), (200, 76)], 42, 2.6, 'rouge')
    tete(S, 208, 58, 1.42, 52, 14, 1.15)
    S.calque = 'Jambe proche'; patte(S, (40, 112), (66, 146), (30, 172), (46, 199), 34, 1.5)
    S.calque = 'Bras proche'; avant(S, (142, 96), (126, 140), (142, 199), 52, 1.25)
    return S.rendu(doux=(2, .4, ('metal', 'chrome')))
