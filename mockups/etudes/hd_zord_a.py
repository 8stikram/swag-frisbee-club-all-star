# -*- coding: utf-8 -*-
# SWAG FRISBEE ZORD, proposition A : le SUPER-ROBOT. Massif, coque du vaisseau en poitrail-visage,
# épaules et poings énormes, le poing gauche tendu vers l'ennemi.
#   py hd_zord_a.py [sortie.png]
import sys
from hd_zord_outils import *


def tete(S, M):
    """La tête : casque des lapins, regard en biais, deux incisives en grille d'aération."""
    S.aj(coque([(0, 13, 13, 5), (8, 18, 18, 6), (26, 20, 20, 7), (40, 17, 17, 7), (48, 9, 10, 4)]), M, 'blanc', qui='Lapins crétins')
    S.aj(plaque([(-20, 27), (20, 27), (15, 14), (-15, 14)], 8, 20.5, 1), M, 'joint', b=-.10, qui='Lapins crétins')
    for sg in (-1, 1):
        S.aj(plaque([(sg * 2, 16), (sg * 3, 20.5), (sg * 17, 26), (sg * 16.5, 19), (sg * 10, 15.5)], 19, 22, .4), M, 'cyan', lum=.9, motif=lambda c: c.v.__setitem__(c.y < 17.6, .62), qui='Lapins crétins')
        S.aj(plaque([(sg * 13, 16), (sg * 22, 24), (sg * 21, 8), (sg * 11, -1), (sg * 9, 9)], 4, 21, 2), M, 'blanc', b=-.02, qui='Lapins crétins')
        S.aj(plaque([(sg * .6, 8), (sg * 5.6, 8), (sg * 5.2, -3), (sg * 1, -3)], 16, 23, .8), M, 'blanc', b=.14, qui='Lapins crétins')
        oreille(S, M @ T(sg * 13, 42, -4, rz=-sg * 21, rx=-6), 76, 20)
        S.aj(tour([(8, 0), (8, 4), (5, 6), (4, 4)], 16, 'x'), M @ T(sg * 19, 22, -2) @ (np.eye(4) if sg > 0 else T(ry=180)), 'or', env=.4, qui='Lapins crétins')
    S.aj(plaque([(-9, 14.5), (9, 14.5), (7, 7), (-7, 7)], 14, 21.5, 1), M, 'nuit', b=.08, qui='Lapins crétins')
    S.aj(plaque([(0, 25), (22, 33), (20, 41), (0, 34), (-20, 41), (-22, 33)], 10, 23, 1.6), M, 'nuit', b=.08, qui='Lapins crétins')
    couronne(S, M @ T(0, 34, 19, rx=-12), 13, 20)
    antenne_eclair(S, M @ T(-21, 26, -6, rz=28, ry=-20), 34)


def dessiner(sil=False):
    S = Scene(yaw=40, pitch=7, cx=362)
    # ---------------------------------------------------------------- le dos
    R0 = (-52, 268, -74)
    for k, (a, L, w) in enumerate([(100, 168, 34), (82, 196, 36), (64, 206, 37), (46, 196, 35), (28, 168, 31)]):
        plume(S, S.vue((R0[0], R0[1] - k * 6, R0[2]), rz=a, dz=-34 - k * 3), L, w, ton=-.08)
    for k, (a, L, w) in enumerate([(92, 118, 27), (73, 134, 29), (55, 134, 29), (37, 118, 26)]):
        plume(S, S.vue((R0[0], R0[1] - k * 5, R0[2]), rz=a, dz=-16 - k * 2), L, w, ton=.10)
    m = S.vue(R0, rz=64, dz=-6)                                                           # la hanche mécanique de l'aile
    S.aj(plaque([(-20, 20), (-24, 50), (-14, 74), (14, 74), (24, 50), (20, 20)], 0, 9, 3), m, 'blanc', qui='Luminae', riv=[(-14, 62, 9), (14, 62, 9), (0, 66, 9)], motif=bande('y', 50, 55))
    S.aj(plaque([(-10, 26), (-12, 44), (12, 44), (10, 26)], 8, 12, 1.5), m, 'nuit', b=.08, qui='Luminae')
    S.aj(coque([(196, 36, 18, 8), (226, 46, 24, 8), (284, 46, 24, 8), (300, 34, 16, 6)]), T(0, 0, -58), 'nuit', qui='Bâtisseur')
    for dx, dy, q in ((-34, 0, -52), (-8, -12, -40)): fusee(S, S.vue((-70, 214, -60), rz=q, dz=0) @ T(dx * .2, dx * .6 - 34, dx), 96, 15)
    cle(S, S.vue((-10, 330, -84), rz=36) @ T(0, 74, 0), 352)
    frisbee(S, T(0, 316, -74, rx=-4, rz=26), 94)
    # --------------------------------------------------------------- jambes
    J = {-1: ((-30, 152, 0), (-46, 100, 12), (-52, 42, -4)), 1: ((30, 152, 0), (56, 102, 20), (68, 42, 14))}
    for sg in (1, -1):
        h, g, c = J[sg]; M = seg(h, g, (sg * .15, 0, 1)); L = dist(h, g)
        rotule(S, T(*h), 15, 15)
        S.aj(coque([(4, 17, 18, 6), (-6, 25, 25, 8), (-L * .55, 28, 27, 9), (-L * .86, 22, 21, 7)]), M, 'blanc', b=.03, motif=suite(bande('y', -L * .60, -L * .50), panneaux([-L * .18], [], [0], [('dr', -10, -L * .34, 9, 7)])))
        S.aj(plaque([(-15, 0), (15, 0), (18, -L * .34), (9, -L * .46), (-9, -L * .46), (-18, -L * .34)], 16, 26, 2.5), M, 'nuit', b=.05, riv=[(-10, -4, 26), (10, -4, 26)])
        rotule(S, T(*g), 13, 19)
        M = seg(g, c, (sg * .2, 0, 1)); L = dist(g, c)
        S.aj(coque([(-4, 17, 17, 6), (-14, 27, 26, 8), (-L * .72, 32, 30, 10), (-L * .98, 26, 26, 8)]), M, 'nuit', b=.05, motif=panneaux([-L * .30, -L * .84], [], [12]), qui='Massine')
        S.aj(plaque([(-15, -10), (17, -10), (24, -L * .50), (17, -L * .96), (-17, -L * .96), (-24, -L * .50)], 20, 33, 4), M, 'blanc', b=.04, motif=bande('y', -L * .80, -L * .70), l=[[(-19, -L * .62, 33), (19, -L * .62, 33)], [(0, -L * .62, 33), (0, -L * .70, 33)]] + [[(-10, -L * .28, 33), (0, -L * .40, 33), (10, -L * .28, 33)]], riv=[(-14, -L * .56, 33), (14, -L * .56, 33)], qui='Massine')
        m = M @ T(-31, -L * .50, -4) @ FACE['dr']                                   # le caisson de basses, côté visible
        S.aj(plaque([(-25, -27), (-20, -31), (20, -31), (25, -27), (25, 24), (20, 29), (-20, 29), (-25, 24)], -10, 7, 3), m, 'joint', b=.02, env=.15, riv=[(-21, -26, 7), (21, -26, 7), (-21, 24, 7), (21, 24, 7)], qui='Massine')
        basse(S, m @ T(0, -10, 7), 18); basse(S, m @ T(-1, 18, 7), 8, neon='cyan')
        m = T(*g) @ T(0, 2, 15, ry=sg * 10)
        if sg < 0: casque_chantier(S, m @ T(0, 0, 4), 21)
        else: S.aj(plaque([(-15, 14), (15, 14), (19, -2), (0, -20), (-19, -2)], -2, 9, 3), m @ T(0, 0, 4), 'blanc', b=.04); trefle(S, m @ T(0, 0, 13), 9)
        patin(S, T(*c, ry=sg * 7), 102, 24, c[1], R=15, talon=.38)
    # --------------------------------------------------------------- bassin
    S.aj(coque([(138, 20, 20, 8), (150, 34, 28, 9), (172, 40, 32, 10), (180, 36, 28, 9)]), None, 'nuit')
    for sg in (-1, 1): S.aj(plaque([(-17, 20), (17, 20), (21, -4), (12, -22), (-14, -18), (-20, 0)], -3, 5, 3), T(sg * 25, 150, 28, rx=-10, ry=sg * 16), 'blanc', motif=bande('y', -9, -4), riv=[(-11, 15, 5), (11, 15, 5)])
    m = T(-42, 154, 0) @ FACE['dr'] @ T(rx=-10); S.aj(plaque([(-22, 20), (22, 20), (25, -4), (15, -24), (-15, -24), (-25, -4)], -3, 5, 3), m, 'nuit', b=.05); coffre(S, m @ T(0, 0, 5), 17)
    S.aj(coque([(174, 30, 24, 8), (184, 32, 26, 8), (196, 30, 24, 8)]), None, 'joint', b=.03, l=[[(-28, y, 25), (28, y, 25)] for y in (181, 188)])
    casino(S, T(0, 168, 34, rx=-4), 72, 27)
    # ------------------------------------------------- le poitrail : le nez du vaisseau
    def coque_vaisseau(c):
        bande('y', 233, 239)(c); k = (np.abs(c.y - 262) < .5) & (c.z < 20) | (np.abs(c.z - 6) < .5) | (np.abs(c.y - 214) < .5) & (c.z < 26); c.v[k] -= .16
    S.aj(coque([(188, 36, 30, 0), (198, 50, 40, 0), (218, 62, 49, 0), (248, 68, 54, 0), (274, 66, 50, 0), (292, 54, 40, 0), (302, 36, 28, 0)], n=36, e=2.9), None, 'nuit', b=.03, env=.22, motif=coque_vaisseau, qui='Le vaisseau')
    for sg in (-1, 1):                                                                   # les yeux : la verrière cerclée d'orange
        m = T(sg * 29, 260, 47, ry=sg * 14, rx=-4)
        S.aj(plaque([(sg * -23, -14), (sg * -23, 2), (sg * 22, 20), (sg * 27, 2), (sg * 16, -14)], -4, 6, 2), m, 'orange', b=.12, qui='Le vaisseau')
        S.aj(plaque([(sg * -19, -10.5), (sg * -19, 0), (sg * 20, 15), (sg * 22.5, 1), (sg * 13.5, -10.5)], 0, 8, 1), m, 'cyan', motif=verriere, qui='Le vaisseau')
        S.aj(plaque([(sg * -27, 1), (sg * -27, 17), (sg * 28, 38), (sg * 33, 20)], -4, 15, 3.5), m, 'blanc', b=.03, riv=[(sg * -20, 10, 15), (sg * 25, 26, 15)], qui='Le vaisseau')   # sourcils
        S.aj(plaque([(sg * 2, 0), (sg * 26, 0), (sg * 32, -20), (sg * 22, -40), (sg * 12, -40)], -2, 10, 3), T(sg * 30, 236, 40, ry=sg * 24), 'nuit', b=.07, riv=[(sg * 22, -6, 10), (sg * 26, -18, 10)], qui='Le vaisseau')   # joues
    coeur(S, T(0, 283, 57, rx=-8), 12)
    S.aj(plaque([(-37, 6), (37, 6), (34, -6), (-34, -6)], -4, 9, 2), T(0, 235, 49), 'blanc', b=.12, qui='Le vaisseau')
    S.texte(pt(T(0, 235, 58), (-29, 2.6, 0)), 'AEROWORLD', (1, 0, 0), 'nuit', .15)
    S.aj(plaque([(-34, 12), (34, 12), (24, -17), (-24, -17)], -6, 3, 1), T(0, 214, 47, rx=8), 'joint', b=-.14, qui='Le vaisseau')
    for k in range(4):
        x = -24 + 16 * k; g = 1 if k in (1, 2) else .72
        S.aj(plaque([(x - 7.4, 12), (x + 7.4, 12), (x + 6, 12 - 17 * g), (x - 6, 12 - 17 * g)], 0, 9, 2), T(0, 214, 47, rx=8), 'blanc', b=.12, qui='Le vaisseau')
    for x in (-22, 0, 22): S.aj(plaque([(x - 7 + abs(x) * .1, -17), (x, -8), (x + 7 - abs(x) * .1, -17)], 0, 7, 1.5), T(0, 214, 47, rx=8), 'blanc', b=.04, qui='Le vaisseau')
    S.aj(plaque([(-30, 4), (30, 4), (18, -9), (-18, -9)], -8, 10, 2.5), T(0, 194, 44, rx=14), 'nuit', b=.08, qui='Le vaisseau')
    S.aj(coque([(296, 40, 30, 10), (306, 34, 26, 8), (312, 24, 20, 6)]), None, 'joint', b=.05)
    # ---------------------------------------------------------- bras gauche
    s, e, w = (96, 278, -2), (126, 220, 14), (118, 236, 104)
    S.aj(coque([(-24, 16, 16, 6), (24, 16, 16, 6)]), T(74, 274, 0, rz=90), 'joint', env=.3, qui='Zaun')
    M = seg(s, e); S.aj(coque([(0, 16, 16, 6), (-dist(s, e), 15, 15, 6)]), M, 'joint', b=.05, qui='Winston')
    rotule(S, T(*e), 16, 17, qui='Winston')
    M = seg(e, w, (0, 1, 0)); L = dist(e, w); P = bras_tesla(S, M, L, 23, 1, cote=1); eclair(S, P, (26, -2, 26), 6, 3, seed=3); eclair(S, P, (-6, -8, 34), 6, 3, seed=5); main(S, seg(w, (w[0] - 5, w[1] + 5, w[2] + 40), (-1, .4, 0)), 66, 1, 'bleu', env=.15, qui='Winston', plaq='blanc')
    S.aj(coque([(-32, 26, 26, 10), (-20, 35, 34, 12), (10, 38, 37, 13), (26, 30, 30, 11), (32, 18, 18, 7)]), T(100, 282, 0, rz=6), 'blanc', b=0, motif=bande('y', -20, -14), qui='Jinx')
    targon(S, T(100, 280, 37, ry=6), 25)
    for k, (dx, dz) in enumerate(((-16, 24), (-24, 16), (-30, 6))): S.aj(cable([(100 + dx, 306, dz), (84 + dx * .6, 322 - k * 2, dz + 6), (62 + dx * .3, 304, dz + 12), (52, 288 - k * 6, 24 + k * 3)], 3.4, 8), None, 'vert', env=.2, b=.06, qui='Zaun')
    S.aj(coque([(0, 12, 14, 4), (12, 10, 12, 4)]), T(104, 310, 0), 'joint', env=.3, qui='Jinx'); requin(S, T(106, 338, 10, rx=-5), 116, 19)
    # ----------------------------------------------------------- bras droit
    s, e, w = (-108, 268, 6), (-134, 214, -2), (-142, 128, 16)
    S.aj(coque([(-26, 16, 16, 6), (26, 16, 16, 6)]), T(-76, 280, 2, rz=90), 'joint', env=.3)
    M = seg(s, e); S.aj(coque([(6, 15, 15, 6), (-dist(s, e), 16, 16, 6)]), M, 'joint', b=.05, l=[[(-15, -y, 14), (15, -y, 14)] for y in (24, 32, 40)])
    M = seg(e, w); L = dist(e, w); beffroi(S, M, L, 23, -1); main(S, seg(w, (w[0] + 2, w[1] - 40, w[2] + 6)), 74, -1)
    cloche(S, T(-108, 316, 4, rz=-9), 50, 76)
    tete(S, T(0, 300, 10, ry=18, rx=0, s=1.16))
    r = S.peindre(silhouette=sil)
    return r, S


if __name__ == '__main__':
    r, S = dessiner(); r.save(sys.argv[1] if len(sys.argv) > 1 else 'essai_a.png'); print(r.getbbox())
