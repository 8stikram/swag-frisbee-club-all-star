# -*- coding: utf-8 -*-
# SWAG FRISBEE ZORD, proposition B : le ROBOT RÉALISTE. Proportions héroïques, blindage blanc et
# bleu nuit en panneaux nets, grande aile, tuyères, épée rose en garde basse, disque en bouclier.
#   py hd_zord_b.py [sortie.png]
import sys
from hd_zord_outils import *


def tete(S, M):
    Q = 'Lapins crétins'
    S.aj(coque([(-2, 9, 10, 4), (4, 12, 13, 5), (20, 14, 15, 5), (31, 12, 13, 5), (37, 6, 8, 3)]), M, 'blanc', qui=Q)
    S.aj(plaque([(-13, 21), (13, 21), (11, 11), (-11, 11)], 6, 15.5, 1), M, 'joint', b=-.12, qui=Q)
    for sg in (-1, 1):
        S.aj(plaque([(sg * 1.5, 13), (sg * 2.5, 17), (sg * 12.5, 20), (sg * 12, 14.5)], 14, 17, .4), M, 'cyan', lum=.95, qui=Q)
        S.aj(plaque([(sg * 9, 13), (sg * 16, 18), (sg * 15, 4), (sg * 7.5, -3), (sg * 6, 6)], 2, 16, 1.6), M, 'blanc', b=.02, qui=Q)
        S.aj(plaque([(sg * .5, 6), (sg * 4.4, 6), (sg * 4, -4), (sg * .8, -4)], 12, 18, .7), M, 'blanc', b=.16, qui=Q)
        oreille(S, M @ T(sg * 9, 31, -3, rz=-sg * 27, rx=-10), 78, 13)
        S.aj(coque([(-5, 2.5, 5, 1.5), (6, 2.5, 6, 1.5), (9, 1.5, 3, 1)]), M @ T(sg * 14.5, 13, -2), 'nuit', b=.08, qui=Q); boulon(S, M @ T(sg * 17, 14, -2) @ FACE['ga' if sg > 0 else 'dr'], 3.4, 2, 'or', Q)
    S.aj(plaque([(-7, 11.5), (7, 11.5), (5, 5.5), (-5, 5.5)], 10, 16.5, .8), M, 'rose', b=.10, qui=Q)
    S.aj(plaque([(0, 18.5), (15, 24), (13, 31), (0, 27), (-13, 31), (-15, 24)], 8, 18, 1.4), M, 'blanc', b=.06, qui=Q)
    S.aj(plaque([(-4, 24), (4, 24), (3, 36), (-3, 36)], -8, 17, 1.4), M, 'nuit', b=.12, qui=Q)
    couronne(S, M @ T(0, 24.5, 16.5, rx=-16), 9, 15)
    antenne_eclair(S, M @ T(-15, 17, -6, rz=34, ry=-20), 24)


def dessiner(sil=False):
    S = Scene(yaw=40, pitch=6, cx=396, large=1.09)
    # ------------------------------------------------------- la grande aile
    R0 = (-46, 292, -56)
    for k, (a, L, w) in enumerate([(24, 206, 22), (36, 232, 24), (48, 246, 25), (60, 244, 25), (72, 230, 24), (84, 206, 23), (96, 176, 22), (109, 142, 20)]):
        plume(S, S.vue((R0[0], R0[1] - k * 3, R0[2]), rz=a, dz=-60 + k * 3) @ T(0, 24, 0), L, w, ton=-.10, galbe=-.10)
        m = S.vue((R0[0], R0[1] - k * 3, R0[2]), rz=a, dz=-13 + k * .5) @ T(0, 24, 0); e = L * .46; g = -.10 * L * .25      # fourreau de tôle de chaque lame
        S.aj(plaque([(-w * .5, 30), (-w * .62, e * .6), (-w * .50 + g * .7, e * .92), (g, e * 1.16), (w * .42 + g * .8, e * .9), (w * .60, e * .55), (w * .5, 30)], -2, 4, 2), m, 'nuit' if k % 2 else 'blanc', b=.04, motif=bande('y', e * .74, e * .80), l=[[(0, 34, 4), (g * .4, e * .70, 4)]], qui='Luminae')
    for k, (a, L, w) in enumerate([(30, 138, 20), (43, 154, 21), (56, 160, 21), (69, 154, 21), (82, 138, 20), (96, 114, 18)]):
        plume(S, S.vue((R0[0], R0[1] - k * 3, R0[2]), rz=a, dz=-30 + k * 2) @ T(0, 20, 0), L, w, ton=.10, galbe=-.10)
    m = S.vue(R0, rz=58, dz=-6)                                                           # le bras d'aile, en tôle blanche
    S.aj(plaque([(-26, 0), (-34, 34), (-28, 84), (-12, 112), (4, 96), (22, 64), (30, 26), (20, -4)], 0, 8, 3), m, 'nuit', b=.10, qui='Luminae', riv=[(-24, 40, 8), (22, 34, 8), (-12, 98, 8)])
    S.aj(plaque([(-18, 6), (-25, 36), (-20, 78), (-11, 96), (0, 84), (14, 56), (21, 24), (13, 4)], 6, 13, 3), m, 'blanc', b=.05, qui='Luminae', motif=bande('y', 22, 27), l=[[(-22, 58, 13), (12, 58, 13)]])
    S.aj(tour([(13, 6), (13, 15), (9, 18), (6, 16)], 20, 'z'), m @ T(0, 2, 0), 'or', env=.4, qui='Luminae')
    # -------------------------------------------- le dos : réacteurs, clé, fusée
    S.aj(coque([(206, 28, 16, 6), (232, 38, 22, 8), (290, 38, 22, 8), (306, 26, 14, 5)]), T(0, 0, -44), 'nuit', qui='Le vaisseau')
    tuyere(S, S.vue((-30, 236, -72), rz=-38, dz=-6) @ T(2, -58, 0), 19, 36, feu=False); tuyere(S, S.vue((-30, 236, -72), rz=-22, dz=-12) @ T(8, -62, 0), 16, 32, feu=False)
    fusee(S, S.vue((-30, 236, -72), rz=-58, dz=8) @ T(-10, -40, 0), 92, 12)
    cle(S, S.plan(-66, 352, -112, rz=-17), 300)
    # -------------------------------------------------------------- jambes
    J = {-1: ((-21, 170, 0), (-34, 102, 4), (-48, 36, -26)), 1: ((21, 170, 0), (36, 104, 22), (46, 36, 18))}
    for sg in (1, -1):
        h, g, c = J[sg]; M = seg(h, g, (sg * .2, 0, 1)); L = dist(h, g); rotule(S, T(*h), 11, 12)
        S.aj(coque([(2, 11, 13, 5), (-6, 15, 17, 6), (-L * .45, 17, 19, 6), (-L * .84, 13, 15, 5)]), M, 'blanc', b=.03, motif=panneaux([-L * .16, -L * .78], [], [2]))
        S.aj(plaque([(-9, -L * .18), (9, -L * .18), (12, -L * .52), (6, -L * .74), (-6, -L * .74), (-12, -L * .52)], 14, 21, 2), M, 'blanc', b=.07, motif=bande('y', -L * .60, -L * .54))
        S.aj(plaque([(-10, -L * .24), (10, -L * .24), (13, -L * .5), (7, -L * .72), (-7, -L * .72), (-13, -L * .5)], 14, 19, 2), M @ FACE['dr'], 'nuit', b=.05, qui='Alberto' if sg < 0 else '')
        if sg < 0: trefle(S, M @ FACE['dr'] @ T(0, -L * .44, 19), 7)
        rotule(S, T(*g), 10, 13); M = seg(g, c, (sg * .25, 0, 1)); L = dist(g, c)
        S.aj(coque([(-4, 11, 12, 5), (-L * .24, 17, 19, 6), (-L * .62, 20, 21, 7), (-L * .94, 15, 17, 6)]), M, 'blanc', b=.03, motif=panneaux([-L * .22, -L * .84], [], [10], [('dr', 14, -L * .7, 6, 9)]), qui='Massine')
        S.aj(plaque([(-9, -2), (9, -2), (14, -L * .40), (10, -L * .92), (-10, -L * .92), (-14, -L * .40)], 15, 25, 2.5), M, 'blanc', b=.08, motif=bande('y', -L * .84, -L * .77), riv=[(-8, -L * .5, 25), (8, -L * .5, 25)], l=[[(-8, -L * .62, 25), (0, -L * .70, 25), (8, -L * .62, 25)]], qui='Massine')
        S.aj(plaque([(-12, 2), (0, 12), (12, -6), (15, -L * .56), (6, -L * .86), (-10, -L * .74), (-15, -L * .4)], 10, 17, 2.5), M @ T(0, 0, -6) @ FACE['ar'], 'nuit', b=.05, qui='Massine')
        m = M @ T(-19, -L * .46, -3) @ FACE['dr']                                      # le caisson fuselé dans le mollet
        S.aj(plaque([(-14, -24), (-20, -10), (-19, 18), (-11, 27), (13, 23), (19, 6), (15, -24)], -6, 5, 2.5), m, 'nuit', b=.07, riv=[(-14, 16, 5), (11, 18, 5), (-10, -20, 5), (11, -20, 5)], qui='Massine')
        basse(S, m @ T(0, -7, 5), 13); basse(S, m @ T(0, 13, 5), 6.5, neon='cyan')
        m = T(*g) @ T(0, 2, 11, ry=sg * 10)
        if sg < 0: casque_chantier(S, m, 13.5)
        else: S.aj(plaque([(-10, 10), (0, 16), (10, 10), (13, -2), (0, -16), (-13, -2)], -2, 8, 3), m, 'nuit', b=.08); S.aj(plaque([(-5, 5), (5, 5), (6, -2), (0, -8), (-6, -2)], 6, 10, 1), m, 'or', env=.3, b=.05)
        S.aj(coque([(8, 13, 14, 5), (-6, 15, 16, 5)]), T(*c), 'joint', env=.25, b=.05); patin(S, T(*c, ry=sg * 10), 78, 14, c[1], R=12, talon=.36)
    # -------------------------------------------------------- bassin, jupes
    S.aj(coque([(150, 14, 14, 6), (164, 24, 20, 7), (182, 27, 22, 7), (188, 22, 18, 6)]), None, 'nuit')
    for sg in (-1, 1):
        S.aj(plaque([(-12, 15), (12, 15), (15, -6), (8, -30), (-10, -26), (-14, -4)], -2, 5, 2.5), T(sg * 17, 168, 21, rx=-14, ry=sg * 18), 'blanc', b=.06, motif=bande('y', -17, -12), l=[[(-11, 4, 5), (12, 4, 5)]], riv=[(-8, 10, 5), (8, 10, 5)])
    m = T(-28, 170, -2) @ FACE['dr'] @ T(rx=-16); S.aj(plaque([(-17, 16), (17, 16), (22, -10), (14, -40), (-10, -36), (-20, -8)], -2, 6, 3), m, 'blanc', b=.02, motif=bande('y', -30, -25)); coffre(S, m @ T(0, -4, 6), 13)
    S.aj(coque([(184, 18, 15, 6), (196, 19, 16, 6), (210, 22, 18, 6)]), None, 'joint', b=.04, l=[[(-18, y, 17), (18, y, 17)] for y in (192, 199, 206)])
    for sg in (-1, 1): piston(S, (sg * 16, 184, 14), (sg * 22, 214, 16), 3)
    for sg in (-1, 1): S.aj(plaque([(sg * 2, 236), (sg * 26, 240), (sg * 30, 226), (sg * 18, 210), (sg * 2, 208)], 10, 27, 3), T(0, 0, 0, ry=sg * 8), 'blanc', b=.02, l=[[(sg * 5, 222, 27), (sg * 24, 224, 27)]], riv=[(sg * 22, 234, 27)], qui='Le vaisseau')
    F = T(-41, 236, 0) @ FACE['dr']                                                        # le flanc : panneau, ouïes, durite
    S.aj(plaque([(-16, 14), (18, 14), (22, 0), (12, -22), (-10, -22), (-20, -4)], -10, 3, 3), F, 'blanc', b=.0, riv=[(-12, 9, 3), (13, 9, 3), (0, -17, 3)], qui='Le vaisseau'); grille(S, F @ T(1, -4, 3), 20, 12, 3, 'or')
    casino(S, T(0, 178, 24, rx=-4), 54, 21, 6)
    # ------------------------------------------- le buste : veste blindée, nez du vaisseau
    S.aj(coque([(204, 22, 18, 7), (216, 32, 25, 9), (244, 44, 32, 11), (280, 47, 32, 11), (300, 38, 26, 9), (308, 24, 18, 7)]), None, 'nuit', b=.04, env=.1, l=[[(-47, y, -10), (-47, y, 18)] for y in (252, 270)], qui='Le vaisseau')
    for sg in (-1, 1):
        m = T(sg * 25, 262, 28, ry=sg * 16, rx=-6)
        S.aj(plaque([(sg * -17, 18), (sg * 14, 24), (sg * 23, 12), (sg * 21, -14), (sg * 6, -22), (sg * -13, -10)], -4, 11, 4), m, 'blanc', b=.05, riv=[(sg * 15, 14, 11), (sg * 15, -11, 11)], qui='Le vaisseau')
        grille(S, m @ T(sg * 4, 3, 11), 20, 12, 3, 'or'); S.aj(plaque([(sg * 4, 34), (sg * 22, 30), (sg * 26, 20), (sg * -2, 26)], -22, 12, 3), m, 'nuit', b=.12, qui='Le vaisseau')
    def nez(c): bande('y', -16, -12)(c); k = np.abs(c.z - 14) < .5; c.v[k] -= .2; k = np.abs(c.y) < .5; c.v[k & (c.z < 14)] -= .15
    N = T(0, 244, 30, rx=8)
    S.aj(Forme(coque([(-6, 17, 24, 0), (10, 17, 24, 0), (22, 14, 20, 0), (30, 9, 13, 0), (33, 4, 6, 0)], n=28, e=2.5).V[:, [0, 2, 1]], [f[::-1] for f in coque([(-6, 17, 24, 0), (10, 17, 24, 0), (22, 14, 20, 0), (30, 9, 13, 0), (33, 4, 6, 0)], n=28, e=2.5).F], 48), N, 'nuit', b=.12, env=.2, motif=nez, qui='Le vaisseau')
    m = T(0, 261, 56, rx=-12)
    S.aj(plaque([(-15, 9), (15, 9), (18, 0), (9, -12), (-9, -12), (-18, 0)], -8, 6, 2.5), m, 'orange', b=.12, qui='Le vaisseau'); S.aj(plaque([(-12, 6.5), (12, 6.5), (14.5, 0), (7.5, -9), (-7.5, -9), (-14.5, 0)], 2, 8.5, 1.5), m, 'cyan', motif=verriere, qui='Le vaisseau')
    coeur(S, T(0, 289, 38, rx=-10), 10)
    S.aj(plaque([(-20, 308), (20, 308), (13, 294), (-13, 294)], 10, 32, 3), None, 'blanc', b=.06)
    S.aj(coque([(300, 13, 12, 5), (320, 10, 10, 4)]), None, 'joint', b=.05)
    # ----------------------------------------- bras gauche : Winston, Jinx, disque
    s, e, w = (66, 280, -2), (92, 226, 12), (92, 214, 78)
    S.aj(coque([(-22, 11, 11, 4), (16, 11, 11, 4)]), T(52, 282, 0, rz=90), 'joint', env=.3, qui='Zaun')
    M = seg(s, e); S.aj(coque([(0, 12, 12, 5), (-dist(s, e), 11, 11, 4)]), M, 'bleu', b=-.02, qui='Winston'); rotule(S, T(*e), 12, 12, qui='Winston')
    S.jour = .85; frisbee(S, S.plan(150, 204, -76, ry=-22), 74); S.jour = 0
    M = seg(e, w, (0, 1, 0)); P = bras_tesla(S, M, dist(e, w), 17, 1, cote=1); eclair(S, P, (10, 4, 26), 5, 3, seed=3); main(S, seg(w, (w[0] - 4, w[1], w[2] + 40), (-1, .5, 0)), 46, 1, 'bleu', env=.15, qui='Winston', plaq='blanc')
    S.aj(plaque([(-20, 26), (14, 30), (28, 14), (26, -18), (10, -30), (-16, -20)], -22, 22, 6), T(72, 288, 0, rz=0), 'blanc', b=.02, motif=bande('y', -14, -9), qui='Jinx')
    S.texte(S.plan(-149, 325)[:3, 3], 'AEROWORLD', .42, 'nuit', .15)
    targon(S, T(76, 288, 22), 19)
    for k, (dx, dz) in enumerate(((-10, 20), (-16, 12))): S.aj(cable([(74 + dx, 312, dz), (62 + dx * .6, 322, dz + 8), (46, 306, dz + 12), (40, 290 - k * 6, 24)], 2.6, 8), None, 'vert', env=.2, b=.06, qui='Zaun')
    S.aj(coque([(0, 8, 10, 3), (12, 7, 8, 3)]), T(78, 312, -4), 'joint', env=.3, qui='Jinx'); requin(S, T(80, 332, 14, rx=-3), 104, 13)
    # ---------------------------------- bras droit : cloche, beffroi, main d'or, épée
    s, e, w = (-70, 276, 0), (-94, 214, -8), (-102, 148, 14)
    S.aj(coque([(-20, 11, 11, 4), (20, 11, 11, 4)]), T(-52, 282, 0, rz=90), 'joint', env=.3)
    M = seg(s, e); S.aj(coque([(4, 11, 11, 4), (-dist(s, e), 11, 11, 4)]), M, 'joint', b=.05, l=[[(-10, -y, 10), (10, -y, 10)] for y in (30, 38, 46)])
    M = seg(e, w); L = dist(e, w); beffroi(S, M, L, 16, -1)
    H = seg(w, (w[0] - 6, w[1] - 40, w[2] + 14)); main(S, H, 42, -1)
    P = pt(H, (0, -30, 0)); epee_susano(S, S.vue(P, rz=-62, dz=-2) @ T(0, -24, 0), 200, 8)
    cloche(S, T(-70, 312, 2, rz=-12), 33, 54)
    tete(S, T(0, 316, 6, ry=22, rx=2))
    return S.peindre(silhouette=sil), S


if __name__ == '__main__':
    r, S = dessiner(); r.save(sys.argv[1] if len(sys.argv) > 1 else 'essai_b.png'); print(r.getbbox())
