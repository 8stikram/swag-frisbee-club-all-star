# -*- coding: utf-8 -*-
# B · LE BOURDON : la cloche a tout avalé. Une cloche de cathédrale en guise de
# corps, une gueule fendue dans le bronze, le feu dedans, deux poings énormes.
from hd_jingle_ultime import *
NOM = 'B · Le Bourdon'


def dessin(sans=()):
    S = neuf(sans)
    S.calque = 'Cape'
    drap(S, courbe([(46, 10), (150, 10), (190, 90), (200, 176), (180, 164), (166, 184), (140, 170), (60, 172), (40, 186), (24, 166), (4, 180), (12, 90), (46, 10)], 3), -80, 'rouge', 0, 22, .75)
    S.calque = 'Bras lointain'
    chaine(S, [(150, 40), (176, 34), (196, 14), (200, -14)], -34, 2.0); chaine(S, [(152, 52), (184, 48), (206, 24), (208, -8)], -40, 1.7)
    tour(S, (200, 4), (204, -30), [(0, 17), (.3, 21), (.8, 19), (1, 26)], -26, 'noir', -.06, dt=lambda s, q: -2.2 if abs(s - .3) < .03 or abs(s - .8) < .03 else 0)
    poing(S, 205, -40, 1.65, -12, 184, 'noir', 'or')
    S.calque = 'Jambe lointaine'
    jambe(S, (124, 142), (134, 160), (140, 199), -30, 1.15, 'noir')
    S.calque = 'Jambe proche'
    jambe(S, (76, 142), (66, 161), (58, 199), -22, 1.25, 'acier', 'or', -1)
    S.calque = 'Corps'
    # le feu et le battant, sous le bord
    S.boule(100, 146, 62, 14, -14, 'vide', dz=4); flammes(S, [(52, 158), (100, 164), (150, 158)], -8, 9, 20, 3, 'feu', .3)
    B = cloche(S, 100, 0, 74, 142, -10, 'noir', 0, .09, anneau=False)
    # la gueule : le bronze fendu en dents, la fournaise derrière
    G = [(44, 82), (58, 94), (66, 84), (78, 98), (88, 88), (100, 101), (112, 88), (122, 98), (134, 84), (142, 94), (156, 82), (150, 104), (142, 112), (134, 106), (124, 120), (114, 111), (102, 123), (90, 111), (78, 120), (68, 107), (58, 113), (50, 103)]
    S.plaque([(x + (x - 100) * .05, y + (y - 100) * .14) for x, y in G], 50, 'vide', biseau=1.5)
    S.flamme(G, 54, 'feu', lambda u, v: clamp(.92 - abs(u - 100) / 90 - abs(v - 103) / 60, .25, 1))
    yeux(S, 100, 58, 2.0, 60, 14)
    S.plaque([(56, 38), (88, 52), (90, 60), (58, 47)], 66, 'or', biseau=3); S.plaque([(144, 38), (112, 52), (110, 60), (142, 47)], 66, 'or', biseau=3)
    felure(S, [(60, 26), (68, 36), (62, 48), (54, 60)], branches=([(68, 36), (78, 38)],)); felure(S, [(146, 128), (138, 118), (144, 108)])
    chaine(S, [(36, 128), (66, 142), (100, 146), (136, 142), (166, 126)], 62, 1.25)
    for x, y in ((58, 146), (100, 153), (142, 146)): cloche(S, x, y, 8, 15, 74, 'or', 0, frise=False)
    S.calque = 'Tete'
    fourrure(S, [(52, 20), (72, 10), (100, 6), (130, 10), (148, 20)], 52, 9, 2)
    echarpe(S, [(66, 8), (84, 16), (104, 17), (124, 13), (136, 4)], 64, 9)
    echarpe(S, [(130, 8, 7), (154, -6, 8), (176, -2, 8), (196, -20, 7)], 50, 8, 12)
    cloche(S, 102, -56, 30, 62, 62, 'or', -5); yeux(S, 105, -24, .8, 96)
    felure(S, [(92, -50), (98, -40), (92, -32)])
    # la couronne de bois de cerf en or, chargée de clochettes noires
    for sg in (-1, 1):
        x = 102 + sg * 18
        S.tube([(x, -30, 5), (x + sg * 20, -46, 5), (x + sg * 30, -68, 4), (x + sg * 24, -80, 1.6)], 56, 'or', anneaux=8)
        S.tube([(x + sg * 20, -46, 4), (x + sg * 38, -50, 3.4), (x + sg * 48, -64, 1.5)], 55, 'or', anneaux=5)
        cloche(S, x + sg * 40, -46, 8, 15, 58, 'noir', 0, frise=False)
    S.calque = 'Epaules'
    epauliere(S, 152, 22, 28, 32, 20, 'noir', -34, 'or'); epauliere(S, 46, 24, 34, 38, 44, 'or', 34, 'or')
    S.calque = 'Bras proche'
    chaine(S, [(38, 54), (16, 76), (2, 104), (-6, 134)], 48, 2.1); chaine(S, [(28, 52), (2, 74), (-14, 104), (-18, 132)], 44, 1.8)
    tour(S, (-6, 118), (-12, 160), [(0, 19), (.3, 25), (.8, 22), (1, 31)], 62, 'acier', .08, dt=lambda s, q: -2.2 if abs(s - .3) < .03 or abs(s - .8) < .03 else 0)
    poing(S, -14, 170, 1.85, 78, 4)
    return S.rendu(doux=(2, .4, ('acier', 'noir')))
