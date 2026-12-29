# -*- coding: utf-8 -*-
# A · LE RAPACE : en plein piqué, les ailes immenses relevées, les serres en avant.
from hd_duolinguo_ultime import *
NOM = 'A · Le rapace'


def dessin(sans=()):
    S = neuf(sans, (600, 440, 246, 236))
    S.calque = 'Aile lointaine'
    aile(S, [(118, 22, 13), (150, -22, 12), (196, -58, 9), (238, -92, 5)], -60, (13, 1, .2, -58, 44, 118, 92, 11.5), (12, .92, .08, -40, 56, 74, 68, 10), (11, .9, .06, -30, 62, 40, 38, 8))
    S.calque = 'Queue'
    for i in range(7): plume(S, 40 + i * 3, 104 - i, 176 - i * 12, 92 - abs(i - 3) * 6, 9, -40 + (3 - abs(i - 3)) * 2, 'nuit' if i % 2 else 'vert', 'clair', .06)
    S.calque = 'Jambe lointaine'; jambe(S, (112, 92), (146, 118), (176, 112), -14, 1.1, 14, 1.3)
    S.calque = 'Corps'
    pelage(S, 82, 60, 50, 56, 0, 'vert', 12, 24, 5.6, 30, 112, 40, 3, 'nuit'); pelage(S, 100, 68, 34, 42, 18, 'clair', 10, 17, 4.6, 18, 100, 30, 5)
    herisse(S, [(44, 26), (30, 60), (44, 98)], 14, 9, 34, lambda s: 196 - s * 34, 'nuit', 4)
    herisse(S, [(60, 26), (92, 40), (132, 28)], 52, 11, 26, lambda s: 124 - s * 60, 'vert', 6)
    S.calque = 'Jambe proche'; jambe(S, (72, 104), (112, 142), (150, 146), 40, 1.35, 10, 1.3)
    S.calque = 'Tete'; tete(S, 112, -10, 1.28, 70, 10, 1.0)
    S.calque = 'Aile proche'
    aile(S, [(52, 34, 18), (6, -14, 16), (-44, -62, 12), (-92, -112, 6)], 60, (15, 1, .16, 234, 134, 142, 116, 14), (14, .94, .08, 220, 124, 92, 84, 12), (13, .92, .04, 210, 116, 52, 50, 9.5))
    return S.rendu(doux=(2, .4, ('vert', 'clair')))
