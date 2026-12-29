# -*- coding: utf-8 -*-
# A · LE RENARD ÉCORCHÉ : debout, voûté. Le blindage a sauté, il reste le squelette
# chromé, le réacteur entre les côtes, des lambeaux de fourrure. Un bras-gatling,
# une main griffue, le caisson à missiles sur l'épaule, neuf queues en éventail.
from hd_kyubi_ultime import *
NOM = 'A · Le renard écorché'


def eventail(S, x, y, R, a0, a1, w=17, z=-90, n=9):
    for o in sorted(range(n), key=lambda i: -abs(i - (n - 1) / 2) - (.1 if i % 2 else 0)):
        k = o / (n - 1); a = math.radians(a0 + (a1 - a0) * k); r = R * (.90 + .16 * math.sin(math.pi * k)) * (1 if o % 2 else .92); c, s = math.cos(a), math.sin(a); v = (k - .5) * 1.5
        S.calque = 'Queue %d' % (o + 1)
        queue(S, [(x, y), (x + c * r * .34 - s * v * 14, y + s * r * .34 + c * v * 14), (x + c * r * .72 + s * v * 16, y + s * r * .72 - c * v * 16), (x + c * r - s * v * 46, y + s * r + c * v * 46)], z + 8 * (4 - abs(o - 4)), w, o + 1)


def dessin(sans=()):
    S = neuf(sans)
    eventail(S, 78, 116, 178, 172, 318, 21)
    S.calque = 'Bras lointain'
    S.tube([(140, 46, 11), (156, 72, 9), (170, 92, 8)], -26, 'metal'); S.boule(170, 92, 10, 10, -14, 'chrome')
    tour(S, (172, 92), (208, 82), [(0, 8), (.4, 13), (1, 9)], -20, 'chrome', .06, dt=lambda s, q: -2 if abs(s - .5) < .04 else 0); cable(S, [(162, 98), (182, 106), (204, 92)], -10, 2, 'rouge')
    griffes(S, 218, 79, 1.2, -10, -16, 'metal', 1.35)
    S.calque = 'Jambe lointaine'; patte(S, (112, 122), (138, 148), (120, 174), (140, 199), -30, 1.05)
    S.calque = 'Jambe proche'; patte(S, (80, 124), (98, 152), (70, 176), (84, 199), 24, 1.2)
    S.calque = 'Corps'
    vertebres(S, [(80, 124), (66, 96), (68, 62), (92, 34), (124, 18)], 6, 13, 9)
    S.boule(92, 122, 27, 17, 8, 'metal', dz=14); lentille(S, 98, 122, 5, 26)
    for i in range(3): S.tube([(76 + i * 3, 112 - i * 7, 5), (96, 116 - i * 7, 5.5), (118 - i * 1, 108 - i * 7, 4.5)], 10, 'chrome')
    cable(S, [(76, 100), (70, 112), (80, 124)], 22, 2.4, 'rouge'); cable(S, [(118, 96), (122, 110), (108, 124)], 22, 2.2, 'rouge')
    cage(S, 106, 62, 40, 36, 14, 5)
    # la fourrure qui pend encore : le col et un lambeau de poitrail crème
    S.plaque(courbe([(66, 30), (96, 20), (132, 22), (146, 36), (134, 46), (122, 40), (116, 54), (104, 44), (94, 58), (84, 44), (70, 52), (62, 42)], 2), 40, 'roux', biseau=5, relief=poils)
    meches(S, [(68, 46), (140, 42)], 44, 11, 17, 95, 'creme', 11)
    S.calque = 'Tete'; tete(S, 146, 2, 1.22, 58, 8, 1.0)
    S.calque = 'Epaules'
    S.boule(66, 40, 23, 20, 46, 'metal', ang=-20, dz=16); plaque_armure(S, [(42, 40), (52, 20), (80, 18), (92, 34), (76, 42), (60, 58)], 64); lentille(S, 66, 38, 4, 70)
    cable(S, [(80, 44), (92, 30), (88, 12), (70, 4)], 62, 2.2, 'rouge'); S.tube([(62, 26, 6), (54, 8, 6)], 50, 'metal'); pod(S, 52, -8, 1.5, 58, -14, 3, 2)
    S.boule(142, 40, 15, 14, -8, 'metal', dz=12)
    S.calque = 'Bras proche'
    S.tube([(62, 50, 11), (44, 72, 10), (36, 92, 9)], 66, 'metal'); cable(S, [(72, 54), (62, 74), (44, 94)], 80, 2, 'rouge')
    S.boule(36, 94, 12, 12, 78, 'chrome', dz=9); canon(S, (34, 94), (112, 130), 14, 78, 'metal', tubes=3); lentille(S, 58, 100, 3.6, 104)
    return S.rendu(doux=(2, .4, ('metal', 'chrome')))
