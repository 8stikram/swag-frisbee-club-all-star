# -*- coding: utf-8 -*-
# A · LE RENNE-TITAN : debout, la coque en œuf, les bois-canons, un gros barillet à pilules au bras.
from hd_doc_ultime import *
import hd_doc_ultime as K
NOM = 'A · LE RENNE-TITAN'
TOILE = (500, 440, 214, 226)


def jambe(S, noms, h, g, p, z, k):
    S.calque = noms[0]; S.tube([(*h, 13 * k), (*g, 11 * k)], z, 'acier', dz=11 * k, anneaux=9, relief=use); m = ((h[0] + g[0]) / 2, (h[1] + g[1]) / 2)
    S.plaque([(m[0] - 13 * k, m[1] - 17 * k), (m[0] + 11 * k, m[1] - 19 * k), (m[0] + 13 * k, m[1] + 9 * k), (m[0], m[1] + 17 * k), (m[0] - 14 * k, m[1] + 7 * k)], z + 11 * k, 'blanc', biseau=5 * k, relief=use)
    S.calque = noms[1]; b = (p[0], p[1] - 20 * k); piston(S, (g[0] - 13 * k, g[1] + 4), (b[0] - 13 * k, b[1] - 3), 5 * k, z - 2)
    S.tube([(*g, 11 * k), (*b, 15 * k)], z + 1, 'blanc', dz=13 * k, relief=use); S.ton([(g[0] + 2, g[1] + 8), (b[0] + 2, b[1])], -2, 1); S.tube([(b[0] - 14 * k, b[1] - 5, 3 * k), (b[0], b[1] - 1, 3 * k), (b[0] + 14 * k, b[1] - 5, 3 * k)], z + 15 * k, 'or')
    for u, w in ((-13, 15), (13, 19)): S.plaque([(p[0] + (u - 11) * k, b[1] + 1), (p[0] + (u + 10) * k, b[1] + 1), (p[0] + (u + w) * k, p[1]), (p[0] + (u - w + 2) * k, p[1])], z + 14 * k + (u > 0), 'acier', biseau=5 * k, relief=use)
    rotule(S, *g, 13 * k, z + 13 * k, 'rouge')


def dessin(sans=()):
    S = neuf(sans, TOILE)
    S.calque = 'Bois lointain'; bois(S, 74, -92, 1, 1.0, -60)
    S.calque = 'Bras lointain'; S.tube([(112, -18, 12), (142, 14, 11)], -30, 'acier', dz=10, anneaux=9); S.tube([(142, 14, 11), (170, -14, 14)], -26, 'blanc', dz=11, relief=use); rotule(S, 142, 14, 12, -14, 'or'); pince(S, 178, -24, -52, 1.02, -22)
    jambe(S, ('Cuisse lointaine', 'Jambe lointaine'), (76, 104), (98, 142), (102, 200), -30, 1.0); jambe(S, ('Cuisse proche', 'Jambe proche'), (18, 106), (-4, 146), (-12, 200), 4, 1.12)
    S.calque = 'Corps'; S.boule(46, 44, 82, 78, 0, 'blanc', dz=54, relief=use)
    S.tube([(46 + 80 * math.cos(a), 74 + 17 * math.sin(a), 5) for a in [math.pi * (1 - i / 14) for i in range(15)]], 50, 'or', spec=.7)
    S.ton([(-24, 8), (-20, 60), (-2, 98)], -2.4, 1.2); S.ton([(118, 0), (116, 50), (98, 94)], -2.4, 1.2); rivets(S, [(-22 + i * 4 - (i > 3) * 2, 14 + i * 13) for i in range(6)], 48)
    plateau(S, 66, 20, 1.22, 56)
    for i, m in enumerate(('rouge', 'or', 'bleu')): S.disque_lum(-6, 32 + i * 16, 5.4, 5.4, 60, m, lambda u, v, y=32 + i * 16: clamp(1 - math.hypot(u + 8, v - y + 2) / 9, .35, 1))
    S.calque = 'Cou'; S.tube([(50, -26, 27), (56, -50, 22)], 20, 'acier', dz=18, anneaux=8, relief=use); S.tube([(18, -22, 6), (46, -14, 7), (82, -20, 6)], 50, 'or', spec=.7)
    S.calque = 'Tete'; tete(S, 60, -68, 1.3, 44, 9)
    S.calque = 'Verriere'; pilote(S, 44, -116, 1.0, 66)
    S.calque = 'Bois proche'; bois(S, 24, -92, -1, 1.12, 58)
    S.calque = 'Epaule proche'; S.boule(-34, -8, 31, 28, 60, 'blanc', dz=20, relief=use); S.tube([(-60, 4, 4), (-36, 17, 4.6), (-8, 6, 4)], 80, 'or', spec=.7); capsule(S, (-48, -14), (-20, -14), 7, 84, 'rouge', 'blanc')
    S.calque = 'Bras proche'; S.tube([(-38, 14, 15), (-50, 48, 13)], 54, 'acier', dz=13, anneaux=9, relief=use)
    S.boule(-46, 78, 34, 32, 66, 'acier', dz=22, relief=use)                                                              # le barillet
    for i, (p, q) in enumerate((('rouge', 'blanc'), ('or', 'blanc'), ('bleu', 'blanc'), ('rouge', 'or'), ('or', 'bleu'), ('bleu', 'rouge'))): a = i * 1.047 + .4; capsule(S, (-46 + 21 * math.cos(a) - 4, 78 + 19 * math.sin(a) - 3), (-46 + 21 * math.cos(a) + 4, 78 + 19 * math.sin(a) + 3), 6.4, 90, p, q)
    S.boule(-46, 78, 9, 9, 96, 'or', dz=6, spec=.8); canon(S, -18, 84, -5, 158, 20, 78, 'blanc', ('bleu', 'blanc'), 3)
    return S.rendu(doux=(2, .25, ('blanc', 'acier', 'rose')))
