# -*- coding: utf-8 -*-
# C · L'ARCHANGE DU CARILLON : il ne touche plus terre. Des ailes de chaînes où
# pendent des cloches, une roue de flocon derrière la tête, deux sucres d'orge.
from hd_jingle_ultime import *
NOM = "C · L'archange du carillon"


def sucre(S, a, b, r, z):
    """Le sucre d'orge taillé en lame : torsade rouge et blanche, fil d'or."""
    L = math.hypot(b[0] - a[0], b[1] - a[1]); u = ((b[0] - a[0]) / L, (b[1] - a[1]) / L)

    def tw(x, y):
        s = (x - a[0]) * u[0] + (y - a[1]) * u[1]; t = -(x - a[0]) * u[1] + (y - a[1]) * u[0]
        return (s + t * 1.1) % 17 < 8.5
    for mat, ok in (('poil', False), ('rouge', True)):
        S.nouveau(); P = [(a[0], a[1], r), (a[0] + u[0] * L * .8, a[1] + u[1] * L * .8, r * .95), (b[0], b[1], .5)]
        m = Sculpt(S.W, S.H, S.ox, S.oy, RAMPES); m.tube(P, z, mat, spec=.5)
        for i, M in enumerate(m.M):
            if M is None: continue
            X, Y = i % S.W, i // S.W
            if tw(X - S.ox, Y - S.oy) == ok: S._put(X, Y, m.Z[i], m.N[i], mat, None, 0.0, m.opt[i])


def dessin(sans=()):
    S = neuf(sans)
    S.calque = 'Ailes'
    # la roue : deux cercles d'or, le flocon, six clochettes
    for r, e in ((62, 3.2), (50, 1.6)):
        S.tube([(102 + math.cos(t) * r, -14 + math.sin(t) * r, e) for t in [i * math.pi / 18 for i in range(37)]], -80, 'or', spec=.6)
    for i in range(12):
        a = i * math.pi / 6; c, s = math.cos(a), math.sin(a)
        S.pointe((102 + c * 62 - s * 5, -14 + s * 62 + c * 5), (102 + c * 62 + s * 5, -14 + s * 62 - c * 5), (102 + c * (80 if i % 2 else 74), -14 + s * (80 if i % 2 else 74)), -82, 'or')
    flocon(S, 102, -14, 60, -78, 'lum', 6, .8)
    # les ailes : une ossature d'or, des plumes-lames, des chaînes qui pendent
    for sg in (-1, 1):
        X = lambda x: 102 + sg * x
        for i, (x, y, L, a) in enumerate(((44, 24, 62, 64), (62, 10, 78, 52), (78, -8, 84, 40), (92, -28, 80, 26), (104, -46, 66, 10))):
            t = math.radians(a); tx, ty = x + math.sin(math.radians(90 - a)) * L * .62, y + math.cos(math.radians(90 - a)) * L * 1.15
            m = 'noir' if sg > 0 else 'poil'
            S.plaque(courbe([(X(x - 9), y), (X(x + 9), y - 6), (X((x + tx) / 2 + 13), (y + ty) / 2 - 2), (X(tx), ty), (X((x + tx) / 2 - 8), (y + ty) / 2 + 8), (X(x - 9), y)], 4), -70 + i * 2, m, biseau=7, bombe=(.25 * sg, .1), spec=.15, relief=lambda u, v, t=t, sg=sg: (0, 0, -1.3 if (u * math.cos(t) * sg - v * math.sin(t)) % 5 < 1 else 0))
            S.tube([(X(x), y), (X(tx), ty, )][:0] or [(X(x), y, 2.4), (X(tx), ty, .8)], -62 + i * 2, 'or' if sg < 0 else 'chaine', spec=.6)
        S.tube([(X(26), 44, 7), (X(56), 18, 6.5), (X(84), -16, 5.5), (X(108), -52, 4), (X(112), -72, 1.6)], -54, 'or', anneaux=14, spec=.6)
        for x, y, h in ((56, 20, 26), (84, -14, 22), (106, -48, 18)):
            chaine(S, [(X(x), y), (X(x + 1), y + h)], -46, .62); cloche(S, X(x + 1), y + h + 2, 10, 19, -44, 'or' if sg < 0 else 'noir', 0, frise=False)
    S.calque = 'Traine'
    # plus de jambes : le manteau se déchire en chaînes qui tournent
    drap(S, courbe([(76, 88), (128, 88), (152, 116), (172, 158), (156, 152), (150, 182), (132, 164), (118, 196), (100, 170), (82, 194), (72, 164), (50, 178), (52, 122), (76, 88)], 4), -20, 'rouge', 4, 14, .75)
    drap(S, [(92, 96), (114, 96), (120, 140), (112, 180), (103, 162), (94, 178), (86, 136)], 6, 'vert', 0, 10)
    chaine(S, [(56, 122), (84, 146), (126, 146), (154, 120)], 12, 1.35); chaine(S, [(150, 150), (166, 172), (190, 180), (206, 166)], -30, 1.3); chaine(S, [(62, 156), (44, 178), (20, 184), (4, 172)], -30, 1.3)
    fourrure(S, [(74, 94), (100, 101), (128, 94)], 14, 6, 6)
    S.calque = 'Bras lointain'
    bras(S, (140, 54), (166, 76), (178, 50), -10, .95, 'noir', 'chaine'); sucre(S, (170, 66), (214, -72), 7, 4); poing(S, 182, 36, .95, 12, 190, 'noir', 'chaine')
    S.calque = 'Corps'
    for i, y in enumerate((88, 80, 72)): S.boule(101, y, 22 + i * 3, 10, -4 + i * 2, 'acier', dz=15)
    S.boule(86, 56, 23, 23, 2, 'or', ang=14, dz=17); S.boule(118, 56, 21, 22, 1, 'noir', ang=-14, dz=16)
    S.boule(102, 58, 9, 9, 22, 'lum', dz=5, amb=.55); S.tube([(102 + math.cos(t) * 11, 58 + math.sin(t) * 11, 2.2) for t in [i * math.pi / 8 for i in range(17)]], 22, 'or', spec=.6)
    S.calque = 'Epaules'
    epauliere(S, 140, 32, 22, 26, 8, 'noir', -30, 'chaine'); epauliere(S, 64, 32, 24, 28, 22, 'or', 30, 'or')
    S.calque = 'Tete'
    echarpe(S, [(78, 34), (90, 41), (106, 42), (120, 38), (128, 31)], 34, 7.5)
    echarpe(S, [(124, 36, 6), (146, 28, 7), (164, 38, 7), (184, 28, 5)], 30, 7, 10); echarpe(S, [(122, 40, 6), (140, 46, 7), (154, 60, 7), (170, 62, 5)], 28, 7, 10)
    cloche(S, 104, -44, 36, 76, 38, 'or', -3); yeux(S, 107, -4, .95, 78, mat='lum')
    felure(S, [(88, -30), (94, -20), (88, -12), (92, -4)], branches=([(94, -20), (102, -18)],))
    houx(S, 122, -24, .7, 80)
    S.calque = 'Bras proche'
    sucre(S, (30, 74), (-46, 168), 8, 44)
    bras(S, (60, 54), (36, 78), (26, 98), 34, 1.0); sucre(S, (44, 60), (30, 75), 5, 20); poing(S, 22, 108, 1.05, 58, 30)
    return S.rendu(doux=(2, .4, ('acier', 'noir')))
