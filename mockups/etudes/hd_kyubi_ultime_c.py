# -*- coding: utf-8 -*-
# C · LE COLOSSE : le côté Smasher gagne. Un torse de char d'assaut, la petite tête de
# renard enfoncée entre les épaules, deux poings énormes. Le chakra fuit par toutes les
# fentes, et les neuf queues sont des câbles de feu qui finissent en pinces et en canons.
from hd_kyubi_ultime import *
NOM = 'C · Le colosse'


def bras(S, e, c, m, z, sg, k):
    S.tube([(*e, 16 * k), (*c, 13 * k)], z, 'metal', anneaux=5); cable(S, [(e[0] + sg * 6, e[1] + 6), (c[0] + sg * 14, (e[1] + c[1]) / 2), (c[0] + sg * 4, c[1])], z + 16, 2.6, 'rouge')
    S.boule(*c, 15 * k, 15 * k, z + 14, 'chrome', dz=11)
    tour(S, c, m, [(0, 14 * k), (.2, 22 * k), (.62, 24 * k), (.7, 19 * k), (1, 21 * k)], z + 10, 'metal', .08, dt=lambda s, q: (-2.4 if abs(s - .24) < .02 or abs(s - .66) < .025 else 0) + (.8 if abs(q + .2) < .04 else 0))
    for t in (.38, .5):
        x, y = c[0] + (m[0] - c[0]) * t, c[1] + (m[1] - c[1]) * t; S.flamme([(x - 11 * k, y - 2), (x + 11 * k, y - 1), (x + 9 * k, y + 2), (x - 9 * k, y + 2)], z + 40, 'chakra', .85)


def dessin(sans=()):
    S = neuf(sans)
    B = [(-122, 96), (-126, 22), (-92, -44), (-36, -92), (100, -112), (236, -92), (262, -40), (270, 24), (262, 96)]
    for i, (x, y) in enumerate(B):
        S.calque = 'Queue %d' % (i + 1); k = i - 4; z = -96 + 6 * abs(k)
        px, py = 100 + k * 9, 92 - abs(k) * 1; mx, my = px + (x - px) * .5 + (y - py) * .16 * (1 if k > 0 else -1), py + (y - py) * .5 - 14
        fx, fy = px + (x - px) * .84, py + (y - py) * .84
        queue(S, [(px, py), (mx, my), (fx, fy), (x, y)], z, 19, i + 1)
        a = math.degrees(math.atan2(y - fy, x - fx)); c, s = math.cos(math.radians(a)), math.sin(math.radians(a)); gx, gy = x - c * 22, y - s * 22
        if i % 2 == 0: canon(S, (gx - c * 14, gy - s * 14), (gx + c * 22, gy + s * 22), 10, z + 14)
        else: tour(S, (gx - c * 14, gy - s * 14), (gx + c * 4, gy + s * 4), [(0, 7), (.6, 11), (1, 9)], z + 12, 'metal', .06); griffes(S, gx + c * 8, gy + s * 8, .72, z + 16, a, 'metal', 1.3)
    S.calque = 'Jambe lointaine'; patte(S, (128, 122), (150, 150), (142, 176), (152, 199), -26, 1.35, False)
    S.calque = 'Jambe proche'; patte(S, (72, 122), (52, 150), (54, 176), (44, 199), -18, 1.45, False)
    S.calque = 'Corps'
    S.boule(100, 118, 34, 20, 0, 'metal', dz=15); lentille(S, 100, 124, 6, 20)
    for i in range(3): S.tube([(74 + i * 2, 108 - i * 9, 6), (100, 113 - i * 9, 7), (126 - i * 2, 108 - i * 9, 6)], 6, 'chrome')
    # le torse : deux grandes plaques, le réacteur fendu au milieu
    S.boule(100, 56, 66, 48, 0, 'metal', dz=30)
    cage(S, 98, 60, 30, 34, 36, 4)
    plaque_armure(S, [(36, 30), (60, 20), (84, 28), (76, 44), (80, 66), (68, 92), (48, 84), (36, 58)], 44); plaque_armure(S, [(164, 30), (140, 20), (116, 28), (124, 44), (120, 66), (132, 92), (152, 84), (164, 58)], 42)
    for P in ([(44, 40), (62, 46), (58, 60), (70, 74)], [(156, 36), (142, 50), (148, 64), (136, 80)]): S.ligne(P, 'chakra', .8, ep=.7); S.ligne([(x + .8, y) for x, y in P], 'chakra', .5)
    S.plaque([(50, 72), (66, 78), (62, 86), (50, 80)], 58, 'or', biseau=2)
    meches(S, [(52, 24), (148, 24)], 60, 13, 22, 92, 'roux', 4); meches(S, [(70, 26), (130, 26)], 63, 8, 24, 90, 'creme', 9)
    S.calque = 'Tete'; tete(S, 88, -12, 1.24, 84, 6, 1.0)
    S.calque = 'Epaules'
    for sg, z in ((1, 4), (-1, 48)):
        x = 100 + sg * 74; S.boule(x, 34, 33, 28, z, 'metal', ang=sg * 14, dz=24)
        P = [(x - sg * 22, 14), (x + sg * 2, 2), (x + sg * 28, 14), (x + sg * 38, 38), (x + sg * 22, 34), (x + sg * 2, 26)]; plaque_armure(S, P, z + 26)
        S.pointe((x + sg * 16, 6), (x + sg * 30, 16), (x + sg * 46, -14), z + 20, 'chrome'); S.pointe((x + sg * 28, 16), (x + sg * 36, 30), (x + sg * 60, 10), z + 18, 'chrome'); lentille(S, x + sg * 4, 42, 5, z + 28)
    pod(S, 10, -14, 1.4, 62, -8, 3, 2); pod(S, 206, -16, 1.3, 20, 10, 3, 2)
    S.calque = 'Bras lointain'; bras(S, (180, 50), (204, 86), (208, 134), 20, 1, 1.0); canon(S, (208, 130), (214, 176), 18, 34)
    S.calque = 'Bras proche'; bras(S, (20, 52), (-12, 80), (-16, 122), 52, -1, 1.08); griffes(S, -15, 137, 1.4, 72, 86, 'metal', 1.0)
    return S.rendu(doux=(2, .4, ('metal', 'chrome')))
