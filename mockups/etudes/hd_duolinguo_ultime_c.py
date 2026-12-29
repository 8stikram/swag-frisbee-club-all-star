# -*- coding: utf-8 -*-
# C · LE MAÎTRE D'ÉCOLE : un démon en manteau de plumes, longues pattes, un crayon-lance
# géant, et des téléphones enchaînés qui tournent autour de lui.
from hd_duolinguo_ultime import *
from hd_jingle_ultime import chaine
RAMPES['chaine'] = RAMPES['corne']
NOM = "C · Le maître d'école"


def crayon(S, a, b, z, r=9):
    L = math.hypot(b[0] - a[0], b[1] - a[1]); u = ((b[0] - a[0]) / L, (b[1] - a[1]) / L); n = (-u[1], u[0]); P = lambda s, t=0: (a[0] + u[0] * s + n[0] * t, a[1] + u[1] * s + n[1] * t)
    S.tube([(*P(0), r), (*P(16), r)], z, 'chair'); S.tube([(*P(16), r + 1), (*P(30), r + 1)], z + 1, 'corne', anneaux=4)
    for i, t in enumerate((-.62, 0, .62)): S.plaque([P(30, (t - .34) * r), P(L - 40, (t - .34) * r), P(L - 40, (t + .34) * r), P(30, (t + .34) * r)], z + 6 - abs(t) * 4, 'bec', biseau=1.4, dt=lambda q, w, t=t: 1.2 - t * 1.6)
    S.pointe(P(L - 40, -r), P(L - 40, r), P(L), z + 2, 'os', dz=r); S.pointe(P(L - 14, -r * .4), P(L - 14, r * .4), P(L + 2), z + 9, 'vide')


def dessin(sans=()):
    S = neuf(sans, (450, 400, 150, 196))
    S.calque = 'Telephones lointains'
    chaine(S, [(150, 30), (196, 6), (226, -40), (206, -92)], -70, .8); telephone(S, 226, -46, 1.25, -40, 14); telephone(S, 196, -104, 1.05, -44, -12)
    S.calque = 'Jambe lointaine'; jambe(S, (112, 104), (142, 146), (124, 184), -20, 1.15, 4, 1.2)
    S.calque = 'Manteau'
    for r, (y, n, L, w, h) in enumerate(((112, 13, 82, 9, 60), (84, 12, 72, 9, 58), (54, 11, 62, 8.6, 54), (26, 9, 50, 8, 46))):
        for i in range(n):
            t = i / (n - 1) * 2 - 1; plume(S, 78 + t * h, y - abs(t) * 6, 96 - t * 34, L * (1 - .1 * ((i * 5 + r) % 3)), w, 4 + r * 9 - abs(t) * 7, 'nuit' if (i + r) % 2 else 'vert', 'vert' if (i + r) % 2 else 'clair', -.06 * t, 1, (i + r) % 4 == 0)
    S.calque = 'Corps'
    pelage(S, 96, 62, 27, 52, 34, 'clair', 9, 16, 4.4, 16, 90, 26, 5)
    # la cravate de professeur, nouée trop serré
    S.plaque([(94, 14), (110, 14), (108, 26), (98, 26)], 78, 'rouge', biseau=3); S.plaque([(98, 26), (108, 26), (117, 78), (106, 94), (95, 80)], 74, 'rouge', biseau=4, relief=lambda u, v: (0, 0, -1.2 if (u + v) % 14 < 4 else 0))
    S.calque = 'Jambe proche'; jambe(S, (62, 116), (36, 152), (54, 184), 46, 1.35, 6, 1.2)
    S.calque = 'Bras lointain'
    S.tube([(132, 22, 14), (168, 44, 10), (186, 16, 8)], 10, 'nuit', relief=barbules); herisse(S, [(136, 28), (166, 50), (184, 24)], 8, 8, 34, 104, 'nuit', 9); crayon(S, (166, 118), (214, -124), 14); serre(S, 187, 12, 1.05, 30, -10, 1.0)
    S.calque = 'Col'
    herisse(S, [(20, 34), (24, 2), (60, -12), (120, -10), (142, 24)], 44, 19, 52, lambda s: 206 + s * 126, 'nuit', 6, 7.4); herisse(S, [(34, 22), (90, 24), (136, 18)], 76, 13, 24, lambda s: 138 - s * 92, 'vert', 7, 6)
    pelage(S, 90, -4, 38, 30, 60, 'nuit', 9, 18, 4.6, 14, 90, 40, 9, 'vert')
    S.calque = 'Tete'; tete(S, 94, -38, 1.32, 92, 6, .34, touffe=1.45)
    S.calque = 'Bras proche'
    S.tube([(28, 34, 19), (-6, 76, 14), (22, 110, 10)], 110, 'vert', relief=barbules); pelage(S, 26, 38, 25, 24, 118, 'vert', 9, 19, 4.8, 18, 128, 34, 8, 'nuit'); herisse(S, [(34, 22), (10, 50), (-8, 78), (18, 104)], 128, 13, 40, lambda s: 158 - s * 62, 'vert', 9, 7); serre(S, 26, 112, 1.35, 140, 34, 1.3)
    chaine(S, [(40, 122), (24, 152), (-14, 158), (-40, 132)], 150, .9); telephone(S, -42, 120, 1.55, 156, -16); telephone(S, -76, 34, 1.2, -30, 12); chaine(S, [(-68, 52), (-40, 70), (6, 66)], -40, .8)
    return S.rendu(doux=(2, .4, ('vert', 'clair')))
