# -*- coding: utf-8 -*-
# SWAG FRISBEE ZORD, proposition C : le GÉANT VIVANT. Élancé, voûté, longs bras, muscles sous le
# blindage ; la lumière de Luminae fuit par les joints.
#   py hd_zord_c.py [sortie.png]
import sys
from hd_zord_outils import *


def muscle(S, pts, r, b=0.0, plat=.8, qui='', ramp='nuit', ref=(0, 0, 1)):
    """Un faisceau : fuseau qui s'attache à ses deux bouts, strié dans sa longueur."""
    S.aj(cable(pts, r, 12, 7, plat, ref=ref), None, ramp, b=b + .10, env=.22, qui=qui, grad=.05, ar=0, fil=.5)


def fuite(S, M, r, ep=2.2, qui='Luminae'):
    """La lumière qui sort d'un joint : anneau clair, cœur blanc."""
    S.aj(tour([(r, -ep), (r, ep)], 22), M, 'lum', lum=.8, motif=lambda c: c.v.__setitem__(np.abs(c.y) > ep * .55, .5), qui=qui, ar=0)


def tete(S, M):
    """Tête allongée : museau de lapin en lame, œil fendu, incisives, oreilles couchées en arrière."""
    Q = 'Lapins crétins'; D = M @ PROFIL
    S.aj(plaque([(-22, 6), (-18, 24), (-4, 34), (12, 33), (24, 24), (40, 10), (42, 2), (30, -2), (8, -2), (-10, -6)], -12, 12, 6), D, 'blanc', b=.04, qui=Q)
    S.aj(plaque([(-16, 0), (6, 0), (30, -3), (36, -8), (31, -16), (12, -19), (-8, -12)], -8.5, 8.5, 4), D, 'nuit', b=.10, qui=Q)                    # mâchoire
    for z in (-1, 1):
        S.aj(plaque([(6, 0), (32, -1), (33, -6), (8, -5)], -1, 1, .4), D @ T(0, 0, z * 8.6), 'joint', b=-.15, qui=Q)
        for k in range(3): S.aj(plaque([(12 + 6 * k, 0), (17 + 6 * k, 0), (15 + 6 * k, -5.5), (13 + 6 * k, -5.5)], -1, 1, .4), D @ T(0, 0, z * 9.4), 'blanc', b=.12, qui=Q)
        S.aj(plaque([(0, 19), (12, 16), (32, 8), (29, 5), (8, 6)], -1, 1, .3), D @ T(0, 0, z * 11.8), 'joint', b=-.18, qui=Q); S.aj(plaque([(3, 16), (12, 13.6), (29, 7.6), (10, 8)], -1, 1, .2), D @ T(0, 0, z * 12.8), 'cyan', lum=.95, motif=lambda c: c.v.__setitem__(c.x < 9, .7), qui=Q)
        S.aj(plaque([(-14, 27), (4, 27), (20, 20), (37, 7), (26, 11.5), (12, 16.5), (-2, 20)], -1.6, 3, 1.4), D @ T(0, 0, z * 12.4), 'nuit', b=.14, qui=Q)              # arcade
        oreille(S, M @ T(z * -8, 27, -8, rx=-46 - z * 15, rz=z * 14) @ T(ry=-62), 96, 18)
        boulon(S, M @ T(z * -11.5, 5, -8) @ FACE['dr' if z > 0 else 'ga'], 6, 3, 'or', Q)
    for x in (-3.2, 3.2): S.aj(plaque([(x - 2.7, 1), (x + 2.7, 1), (x + 2.2, -9), (x - 2.2, -9)], 33, 40, 1), M, 'blanc', b=.16, qui=Q)
    S.aj(plaque([(30, 14), (43, 5), (47, 0), (40, -2), (30, 5)], -4.5, 4.5, 2), D, 'nuit', b=.14, qui=Q)
    couronne(S, M @ T(0, 29, 15, rx=-38), 10, 17); antenne_eclair(S, D @ T(-9, 1, 14, rz=98), 40)


def membre(S, P, Q, r0, r1, n=3, b=0.0, qui=''):
    """Paquet de muscles tendu entre deux os : trois à quatre fuseaux décalés, pas un tube."""
    P, Q = np.array(P, float), np.array(Q, float); M = seg(P, Q); L = dist(P, Q); v = lambda x, y, z: pt(M, (x, y, z))
    for (x, z, k, d, dy) in ((.35, -.55, .55, -.05, .1), (-.10, -.75, .60, -.02, 0), (.20, .55, .62, .03, 0), (-.55, .10, .66, .07, .06), (-.35, .62, .46, .10, -.05)):
        muscle(S, [v(x * r0 * .5, 0, z * r0 * .4), v(x * r0, -L * (.30 + dy), z * r0), v(x * r1, -L * .72, z * r1 * .9), v(x * r1 * .5, -L, z * r1 * .3)], [r0 * k * .35, r0 * k, r1 * k * .8, r1 * k * .35], b=b + d, qui=qui)


def dessiner(sil=False):
    S = Scene(yaw=48, pitch=5, cx=372, lum=(-.30, .68, .66))
    # ------------------------------------------ l'aile : longues côtes de lumière
    R0 = (-20, 292, -36)
    for k, (a, L, w) in enumerate([(18, 150, 15), (30, 186, 17), (42, 214, 18), (54, 228, 18), (66, 224, 18), (78, 200, 17), (90, 166, 15), (102, 124, 14)]):
        plume(S, S.vue(R0, rz=a, dz=-50 + k * 4) @ T(0, 26, 0), L, w, ton=(-.04 if k % 2 else .08), galbe=.15)
    for k, a in enumerate((22, 36, 50, 64, 78, 92)):                                       # les doigts mécaniques qui les portent
        m = S.vue(R0, rz=a, dz=-14 + k); S.aj(plaque([(-7, 0), (-5, 62), (-1, 80), (4, 60), (7, 0)], 0, 6, 2), m, 'blanc' if k % 2 else 'nuit', b=.06, qui='Luminae', riv=[(0, 52, 6)])
    m = S.vue(R0, rz=56, dz=0); S.aj(plaque([(-34, -6), (-38, 22), (-16, 40), (16, 40), (36, 20), (30, -6)], 0, 11, 4), m, 'blanc', b=.05, motif=bande('y', 24, 29), riv=[(-26, 14, 11), (26, 14, 11), (-10, 34, 11), (10, 34, 11)], l=[[(-34, 6, 11), (-14, 6, 11), (-8, 16, 11), (8, 16, 11), (14, 6, 11), (32, 6, 11)]], qui='Luminae'); S.aj(tour([(9, 10), (9, 14), (6, 17), (4, 15)], 18, 'z'), m @ T(0, 4, 0), 'or', env=.4, qui='Luminae')
    # -------------------------------------------- le dos : clé en queue, fusées
    cle(S, S.vue((-6, 214, -30), rz=-52, dz=-20) @ T(0, 10, 0), 240)
    for k in range(5):                                                                     # l'échine : vertèbres de tôle et lumière entre elles
        y = 204 + 23 * k; z = -34 + [0, -8, -10, -4, 10][k]; S.aj(plaque([(z + 14, y - 9), (z - 6, y - 9), (z - 26, y + 6), (z - 8, y + 9), (z + 14, y + 10)], -8, 8, 3), T() @ PROFIL, 'nuit', b=.10, qui='Le vaisseau'); S.aj(bloc(-6, 6, y + 9, y + 13, z - 4, z + 14, 1), None, 'lum', lum=.8, qui='Luminae')
    fusee(S, S.vue((-26, 246, -44), rz=-30, dz=16) @ T(-26, -14, 0), 78, 10)
    # --------------------------------------------------------------- jambes
    J = {1: ((15, 172, 2), (26, 108, 48), (28, 38, 34)), -1: ((-15, 172, -4), (-26, 104, 14), (-30, 40, -34))}
    for sg in (1, -1):
        h, g, c = J[sg]; membre(S, h, g, 18, 13, b=.08); M = seg(h, g, (sg * .1, .2, 1)); L = dist(h, g)
        blindage_fuite(S, [(-9, 2), (9, 2), (13, -L * .36), (5, -L * .70), (-5, -L * .70), (-12, -L * .36)], 12, 20, 3, M, b=.05, motif=bande('y', -L * .50, -L * .43), riv=[(-6, -4, 20), (6, -4, 20)])
        blindage_fuite(S, [(-12, 6), (10, 8), (14, -L * .30), (4, -L * .60), (-10, -L * .42)], 14, 20, 3, M @ FACE['dr'], b=.03, l=[[(-10, -L * .16, 20), (12, -L * .16, 20)]])
        if sg > 0: trefle(S, M @ T(0, -L * .20, 20), 6.5)
        rotule(S, T(*g), 11, 12); fuite(S, seg(g, c) @ T(0, -9, -2), 11); M = seg(g, c, (sg * .2, .1, 1)); L = dist(g, c)
        membre(S, pt(M, (0, -4, -4)), c, 16, 8, b=.08)
        blindage_fuite(S, [(-8, 6), (0, 12), (8, 6), (12, -L * .30), (6, -L * .94), (-6, -L * .94), (-12, -L * .30)], 9, 20, 3, M, b=.07, motif=bande('y', -L * .80, -L * .73), l=[[(-10, -L * .42, 20), (0, -L * .52, 20), (10, -L * .42, 20)]], qui='Massine')
        m = M @ T(-13, -L * .36, -8) @ FACE['dr']                                        # le caisson, serti dans le mollet
        S.aj(plaque([(-12, -20), (-18, -2), (-15, 17), (-3, 23), (12, 18), (15, -2), (9, -20)], -8, 5, 3), m, 'nuit', b=.10, riv=[(-11, 13, 5), (8, 14, 5), (-8, -16, 5)], qui='Massine'); basse(S, m @ T(-1, -3, 5), 11.5); basse(S, m @ T(-1, 14, 5), 5, neon='cyan')
        m = T(*g) @ T(0, 3, 10, rx=-8, ry=sg * 6)
        if sg > 0: casque_chantier(S, m, 14)
        else: S.aj(plaque([(-9, 8), (0, 22), (9, 8), (11, -4), (0, -14), (-11, -4)], -2, 8, 3), m, 'nuit', b=.12)
        fuite(S, T(*c) @ T(0, 4, 0), 8.5); patin(S, T(*c, ry=sg * 5), 94, 11, c[1], R=10.5, talon=.30, pointe=2, sangles=(.24, .46) if sg > 0 else (), bout=.80 if sg < 0 else .66)
        if sg < 0: S.texte(pt(T(*c, ry=sg * 5) @ PROFIL, (-19, -8, 11)), 'AEROWORLD', (0, 0, 1), 'nuit', .15)
    # ------------------------------------------------------ bassin et taille
    S.aj(coque([(152, 10, 12, 5), (166, 21, 20, 7), (184, 23, 20, 7), (190, 17, 15, 5)]), None, 'nuit', b=.03)
    blindage_fuite(S, [(-20, 18), (12, 20), (20, -4), (6, -30), (-8, -26), (-22, -4)], -2, 6, 3, T(-24, 172, -2) @ FACE['dr'] @ T(rx=-14), b=.04, motif=bande('y', -18, -13), riv=[(-14, 12, 6), (8, 13, 6)])
    coffre(S, T(-31, 172, -4) @ FACE['dr'] @ T(rx=-14), 11)
    for x, z in ((-8, 13), (2, 16), (11, 12), (-15, 4), (-16, -8)):                       # abdominaux : faisceaux entre bassin et côtes
        muscle(S, [(x, 184, z), (x * 1.2, 194, z + 4), (x * 1.2, 204, z + 5), (x * 1.3, 214, z + 9), (x * 1.6, 236, z + 14)], [4, 6.4, 5, 6.4, 4.5], b=.12 + .04 * (x in (2, -15)))
    for y, z in ((198, 13), (212, 18)): fuite(S, T(0, y, 2, rx=14), 17, 1.4)
    casino(S, T(0, 180, 21, rx=-4), 46, 19, 6)
    # -------------------------------------------------- cage, nez du vaisseau
    B = T(0, 222, 4, rx=24)                                                                # tout le buste bascule vers l'avant
    def hull(c): bande('y', 28, 33)(c); panneaux([14, 46], [], [-8, 12])(c)
    S.aj(coque([(0, 20, 18, 0), (10, 31, 26, 0), (32, 41, 34, 0), (56, 42, 33, 0), (72, 32, 25, 0), (80, 18, 16, 0)], n=32, e=2.7), B, 'nuit', b=.05, env=.18, motif=hull, qui='Le vaisseau')
    F = B @ T(-36, 30, 6) @ FACE['dr']                                                     # le flanc ouvert : le cœur brille entre les côtes
    S.aj(plaque([(-20, 20), (22, 22), (26, 0), (16, -24), (-14, -24), (-22, -2)], -6, 5, 1), F, 'nuit', b=-.25, qui='Luminae'); coeur(S, F @ T(4, 0, 3), 13)
    for y, l in ((19, 25), (-1, 0), (-21, 17)):
        if l: S.aj(plaque([(-l, y + 4), (l, y + 7), (l + 6, y + 1), (l, y - 4), (-l, y - 3)], 3, 15, 3), F, 'blanc', b=.05, qui='Le vaisseau')
    for x in (-19, 26): S.aj(plaque([(x - 4, 18), (x + 4, 18), (x + 3, -20), (x - 3, -20)], 2, 11, 2), F, 'blanc', b=.05, qui='Le vaisseau')
    for sg in (-1, 1):
        blindage_fuite(S, [(sg * 2, 74), (sg * 30, 70), (sg * 38, 54), (sg * 30, 34), (sg * 14, 26), (sg * 4, 36)], 32, 40, 4, B @ T(ry=sg * 10), b=.06, motif=bande('y', 40, 44), riv=[(sg * 26, 64, 39), (sg * 30, 54, 39)], qui='Le vaisseau')
        S.aj(plaque([(sg * 8, 66), (sg * 26, 63), (sg * 30, 54), (sg * 10, 50)], 34, 43, 2), B @ T(ry=sg * 10), 'orange', b=.10, qui='Le vaisseau'); S.aj(plaque([(sg * 10, 64), (sg * 25, 61.5), (sg * 28, 55), (sg * 12, 52)], 36, 44.5, 1), B @ T(ry=sg * 10), 'cyan', motif=verriere, qui='Le vaisseau')
    for x in (-10, 0, 10): muscle(S, [(x * 1.4, 288, 24), (x * 1.1, 300, 38), (x * .7, 312, 54)], [7, 7.5, 6], b=.03)
    # ---------------------------------------- bras gauche, tendu : Winston, Jinx, disque
    s, e, w = (54, 286, 34), (78, 216, 62), (72, 182, 128)
    S.aj(coque([(4, 9, 9, 4), (-6, 15, 15, 6), (-26, 15, 14, 6), (-36, 10, 10, 4)]), seg(s, e) @ T(0, -14, 0), 'bleu', b=.02, motif=bande('y', -20, -16, 'cyan'), qui='Winston'); membre(S, s, e, 15, 11, qui='Winston', b=.10); rotule(S, T(*e), 11, 11, qui='Winston'); fuite(S, seg(s, e) @ T(0, -dist(s, e) + 12, 0), 10)
    M = seg(e, w, (0, 1, .3)); P = bras_tesla(S, M, dist(e, w), 15, 1, cote=1); eclair(S, P, (6, -4, 30), 6, 3, seed=8); eclair(S, P, (4, 14, 16), 5, 3, seed=2)
    H = seg(w, (w[0] - 4, w[1] - 26, w[2] + 24), (-1, .2, 0)); frisbee(S, S.vue(w, dz=-24) @ T(38, -66, 0, ry=-24), 62); main(S, H, 36, 1, 'bleu', env=.15, qui='Winston', plaq='blanc', pose='griffe')
    S.aj(coque([(-20, 11, 11, 4), (16, 11, 11, 4)]), T(44, 288, 30, rz=90), 'joint', env=.3, qui='Zaun')
    S.aj(plaque([(-22, 6), (-12, 20), (8, 22), (22, 12), (26, -8), (12, -30), (-12, -24)], -15, 15, 6), T(64, 282, 38) @ PROFIL, 'blanc', b=.04, motif=bande('y', -8, -3), qui='Jinx'); targon(S, T(72, 278, 66, ry=-8), 18)
    for k in range(2): S.aj(cable([(88, 258, 62 + k * 8), (72, 234 - k * 5, 70 + k * 4), (48, 232 - k * 6, 66), (30, 250 - k * 8, 48)], 2.7, 8), None, 'vert', env=.2, b=.08, qui='Zaun')
    S.aj(coque([(0, 7, 8, 3), (16, 6, 7, 3)]), T(82, 252, 60), 'joint', env=.3, qui='Jinx'); requin(S, T(86, 268, 96, rx=-6), 96, 13)
    # ------------------------------- bras droit, ballant : cloche, beffroi, griffe d'or
    s, e, w = (-54, 284, 18), (-78, 204, -14), (-84, 130, 22)
    S.aj(coque([(-20, 10, 10, 4), (16, 10, 10, 4)]), T(-42, 288, 18, rz=90), 'joint', env=.3)
    membre(S, s, e, 16, 11, b=.10); fuite(S, seg(s, e) @ T(0, -dist(s, e) + 14, 0), 10)
    M = seg(e, w); beffroi(S, M, dist(e, w), 14, -1); fuite(S, M @ T(0, -dist(e, w) + 3, 0), 11, 2)
    main(S, seg(w, (w[0] + 2, w[1] - 40, w[2] + 14)), 42, -1, pose='griffe')
    S.aj(plaque([(-20, 0), (-16, 40), (0, 66), (10, 40), (18, 6), (6, -8), (-10, -8)], -5, 5, 3), T(-46, 300, 8, rz=8) @ PROFIL, 'nuit', b=.10, motif=bande('y', 30, 35), l=[[(-12, 10, -5), (10, 10, -5)]], qui='Jingle')
    cloche(S, T(-60, 318, 18, rz=-14, rx=6), 27, 48)
    tete(S, T(0, 318, 62, ry=14, rx=4))
    return S.peindre(silhouette=sil), S


if __name__ == '__main__':
    r, S = dessiner(); r.save(sys.argv[1] if len(sys.argv) > 1 else 'essai_c.png'); print(r.getbbox())
