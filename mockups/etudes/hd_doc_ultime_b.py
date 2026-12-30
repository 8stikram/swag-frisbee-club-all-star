# -*- coding: utf-8 -*-
# B · LE RENNE DE SIÈGE : à quatre pattes, la tête baissée pour charger, deux énormes canons sur le dos.
from hd_doc_ultime import *
NOM = 'B · LE RENNE DE SIÈGE'
TOILE = (600, 400, 262, 188)


def patte(S, noms, h, g, c, p, z, k):
    S.calque = noms[0]; S.tube([(*h, 17 * k), (*g, 12 * k)], z, 'blanc', dz=14 * k, relief=use); S.ton([(h[0] + 3, h[1] + 4), (g[0] + 3, g[1])], -2, 1); piston(S, (h[0] - 14 * k, h[1] + 9), (g[0] - 10 * k, g[1] + 3), 4.6 * k, z + 6)
    S.calque = noms[1]; S.tube([(*g, 10 * k), (*c, 8 * k)], z + 1, 'acier', dz=9 * k, anneaux=8, relief=use); S.tube([(*c, 9 * k), (p[0], p[1] - 16 * k, 10 * k)], z + 2, 'blanc', dz=9 * k, relief=use)
    for u, w in ((-8, 9), (9, 14)): S.plaque([(p[0] + (u - 8) * k, p[1] - 18 * k), (p[0] + (u + 7) * k, p[1] - 18 * k), (p[0] + (u + w) * k, p[1]), (p[0] + (u - w + 2) * k, p[1])], z + 12 * k + (u > 0), 'acier', biseau=4 * k, relief=use)
    rotule(S, *g, 12 * k, z + 12 * k, 'rouge'); rotule(S, *c, 9 * k, z + 11 * k, 'or')


def dessin(sans=()):
    S = neuf(sans, TOILE)
    S.calque = 'Canon lointain'; canon(S, -2, -66, -17, 128, 21, -70, 'blanc', ('bleu', 'blanc'), 3); S.tube([(0, -20, 12), (4, -52, 13)], -66, 'acier', dz=10)
    S.calque = 'Bois lointain'; bois(S, 158, -30, 1, .92, -40)
    patte(S, ('Epaule av lointaine', 'Patte av lointaine'), (108, 66), (146, 104), (134, 146), (152, 200), -40, .98); patte(S, ('Cuisse ar lointaine', 'Patte ar lointaine'), (-58, 66), (-34, 112), (-62, 150), (-40, 200), -44, .98)
    S.calque = 'Queue'; S.tube([(-118, 22, 9), (-140, 4, 7), (-150, -20, 4)], -20, 'acier', anneaux=7); S.boule(-152, -26, 11, 11, -14, 'rouge', dz=8, spec=.9)
    S.calque = 'Corps'                                                                                                   # le corps est une énorme gélule
    S.tube([(-86, 34, 50), (6, 30, 54)], 0, 'rouge', dz=44, relief=use); S.tube([(6, 30, 55), (88, 34, 50)], 1, 'blanc', dz=44, relief=use); S.tube([(4 + 9 * (1 - ((v - 30) / 55) ** 2), v, 5) for v in range(-24, 86, 9)], 46, 'or', spec=.7)
    S.ton([(-96, 4), (-20, -6)], 2, 4); S.ton([(30, -6), (84, 2)], 1.4, 3); rivets(S, [(18 + 3 * (i % 2), -14 + i * 14) for i in range(7)], 48); S.plaque([(-66, 22), (-52, 22), (-52, 8), (-38, 8), (-38, 22), (-24, 22), (-24, 36), (-38, 36), (-38, 50), (-52, 50), (-52, 36), (-66, 36)], 46, 'blanc', biseau=3)
    plateau(S, 58, 40, .98, 50)
    patte(S, ('Cuisse ar proche', 'Patte ar proche'), (-92, 60), (-70, 112), (-104, 152), (-84, 200), 40, 1.16); patte(S, ('Epaule av proche', 'Patte av proche'), (88, 68), (124, 110), (106, 152), (124, 200), 46, 1.1)
    S.calque = 'Cou'; S.tube([(104, 8, 32), (134, -2, 26), (152, 2, 23)], 30, 'acier', dz=22, anneaux=8, relief=use); S.tube([(110, -24, 5), (124, 0, 6), (118, 34, 5)], 58, 'or', spec=.7)
    S.calque = 'Tete'; tete(S, 160, 6, 1.34, 56, 11)
    S.calque = 'Bois proche'; bois(S, 150, -26, -1, 1.02, 60)
    S.calque = 'Verriere'; S.tube([(-84, -20, 14), (-44, -24, 14)], 20, 'acier', dz=10); pilote(S, -72, -58, 1.3, 90)
    S.calque = 'Canon proche'; S.tube([(-2, 2, 15), (6, -30, 14)], 60, 'acier', dz=12, relief=use); canon(S, -20, -26, -10, 138, 25, 66, 'blanc', ('or', 'rouge'), 3); rotule(S, 2, -30, 13, 96, 'rouge')
    return S.rendu(doux=(2, .25, ('blanc', 'acier', 'rose', 'rouge')))
