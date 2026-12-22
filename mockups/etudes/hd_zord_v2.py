# -*- coding: utf-8 -*-
# SWAG FRISBEE ZORD v2 (ch. 10) : le SUPER-ROBOT (proposition A choisie), poussé plus loin.
#   py hd_zord_v2.py [sortie.png]
# Par rapport au A : pose de défi (fente avant, buste penché), tête redessinée devant un disque calme,
# requin descendu et armé, cloche et beffroi blindés, clé-épée en grande diagonale, aile en lames de
# lumière, grandes masses d'ombre et vraies lueurs (cœur, verrière, Susano, aile).
# Chaque pièce porte son GROUPE (tête, bras, jambes, aile, disque, requin...) pour l'animation à venir.
import sys, math
import numpy as np
import hd_zord_outils as O

O.W, O.H, O.SOL = 900, 640, 626
O.RAMPES.update({'ambre': '2a1c40 5a3650 9c6440 dc9c44 ffdc88', 'lame': '6c3414 b4641c e89828 ffc440 ffe084 fff4c4 fffff2'})
for k in ('ambre', 'lame'):
    if k not in O.NOMS: O.NOMS.append(k)
    O.IDX[k] = O.NOMS.index(k); O.COUL[k] = np.array([[int(c[i:i + 2], 16) for i in (0, 2, 4)] for c in O.RAMPES[k].split()])
O.NT = np.array([len(O.COUL[k]) for k in O.NOMS])
from hd_zord_outils import *          # noqa  (après le réglage de la toile et des rampes)
IDX = O.IDX


class Scene2(O.Scene):
    """La scène du A, plus : groupes d'animation, masses d'ombre et lueurs colorées."""
    def __init__(s, **k):
        super().__init__(**k); s.gr = ''; s.masse = 0.0; s.lampes = []; s.ombres = []; s.aretes_v2 = True

    def aj(s, f, M=None, r='nuit', b=0.0, **k):
        M = super().aj(f, M, r, b + (0 if k.get('lum') is not None else s.masse), **k); s.P[-1]['gr'] = s.gr; return M

    def lampe(s, p, rayon, force, r, dz=16):
        """Lueur au point p (robot) : r = rampe que prennent les tôles bleu nuit touchées."""
        s.lampes.append((s.R @ np.asarray(p, float) + [0, 0, dz], rayon, force, r))

    def ombre(s, x, y, rx, ry, q, gr=None): s.ombres.append((x, y, rx, ry, q, gr))

    def fin(s, V, N, pid, val, ra, fixe, sh):
        gr = np.array([p['gr'] for p in s.P])[pid]; val = np.where(fixe, val, val - .05 * (1 - sh)); ra = ra.copy()
        for x, y, rx, ry, q, g in s.ombres:
            k = q * np.exp(-((V[:, 0] - x) / rx) ** 2 - ((V[:, 1] - y) / ry) ** 2); val = np.where(fixe | (np.isin(gr, g) == False if g else False), val, val - k)
        val = np.where(fixe, val, .10 + np.log1p(np.exp((val - .10) * 16)) / 16)           # plancher doux : l'ombre reste lisible
        for P, rayon, fo, r in s.lampes:
            D = P - V; d = np.linalg.norm(D, axis=1); g = fo * np.exp(-(d / rayon) ** 2) * np.clip((N * D).sum(1) / (d + 1e-6) * .8 + .25, 0, 1)
            g = np.where(fixe, 0, g); sombre = np.isin(ra, [IDX['nuit'], IDX['joint'], IDX['brique']]) & (g > .20)
            val = val + g * .42; ra = np.where(sombre, IDX[r], ra); val = np.where(sombre, np.clip(.10 + g * .85 + (val - .4) * .45, .05, .92), val)
        return val, ra


def tole(prof, a0, a1, ep=3, n=6):
    """Tôle cintrée : un secteur (degrés) de pièce tournée, avec son épaisseur."""
    V = []; m = len(prof); A = np.radians(np.linspace(a0, a1, n + 1))
    for e in (ep, -1.0):
        for r, y in prof: V += [((r + e) * math.cos(a), y, (r + e) * math.sin(a)) for a in A]
    q = n + 1; I = lambda c, i, k: c * m * q + i * q + k; F = []
    for i in range(m - 1):
        for k in range(n): F += [(I(0, i, k), I(0, i + 1, k), I(0, i + 1, k + 1), I(0, i, k + 1)), (I(1, i, k), I(1, i, k + 1), I(1, i + 1, k + 1), I(1, i + 1, k))]
        F += [(I(0, i, 0), I(1, i, 0), I(1, i + 1, 0), I(0, i + 1, 0)), (I(0, i, n), I(0, i + 1, n), I(1, i + 1, n), I(1, i, n))]
    for k in range(n): F += [(I(0, 0, k), I(0, 0, k + 1), I(1, 0, k + 1), I(1, 0, k)), (I(0, m - 1, k), I(1, m - 1, k), I(1, m - 1, k + 1), I(0, m - 1, k + 1))]
    return Forme(V, F, 34)


# ================================================================== la tête
def tete(S, M):
    Q = 'Lapins crétins'; S.gr = 'tete'
    S.aj(coque([(-12, 13, 13, 5), (4, 15, 15, 5)]), M, 'joint', b=.04, qui=Q)
    S.aj(coque([(0, 15, 17, 6), (10, 24, 25, 8), (34, 28, 28, 9), (52, 25, 26, 9), (65, 14, 16, 6)]), M, 'blanc', b=.03, qui=Q)
    S.aj(plaque([(-26, 37), (26, 37), (20, 12), (-20, 12)], 12, 28.5, 1), M, 'joint', b=-.22, qui=Q)
    for sg in (-1, 1):
        S.aj(plaque([(sg * 3, 19.5), (sg * 4, 26), (sg * 25, 36), (sg * 24.5, 27), (sg * 14, 20)], 26, 31, .4), M, 'cyan', lum=.95, motif=lambda c: c.v.__setitem__(c.y < 21.6, .68), qui=Q)
        S.aj(plaque([(sg * 21, 28), (sg * 34, 38), (sg * 35, 14), (sg * 25, -3), (sg * 15, -2), (sg * 14, 11)], -4, 29, 3), M, 'blanc', b=.0, qui=Q, l=[[(sg * 17, 9, 29), (sg * 33, 18, 29)]])
        S.aj(plaque([(sg * 27, 34), (sg * 37, 42), (sg * 39, 16), (sg * 31, 3), (sg * 28, 16)], -20, 18, 3), M, 'nuit', b=.02, qui=Q)
        S.aj(plaque([(sg * .8, 10), (sg * 8.4, 10), (sg * 7.6, -8), (sg * 1.4, -8)], 20, 33, 1.2), M, 'blanc', b=.16, qui=Q)
        S.aj(tour([(13, 0), (13, 5), (9, 8), (6, 6)], 20, 'x'), M @ T(sg * 37.5, 28, -2) @ (np.eye(4) if sg > 0 else T(ry=180)), 'or', env=.4, qui=Q)
        oreille(S, M @ T(sg * 17, 60, -8, rz=-sg * 19, rx=-9), 104, 28)
    S.aj(plaque([(-13, 19), (13, 19), (10, 7), (-10, 7)], 16, 31, 1.2), M, 'nuit', b=.06, qui=Q)
    S.aj(plaque([(-3.6, 34), (3.6, 34), (2.6, 17), (-2.6, 17)], 20, 34, 1.2), M, 'blanc', b=.08, qui=Q)
    S.aj(plaque([(0, 29), (33, 44.5), (33, 49), (0, 35), (-33, 49), (-33, 44.5)], 14, 34, 1), M, 'or', b=.10, env=.3, qui=Q)       # liseré d'or du front
    S.aj(plaque([(0, 33), (34, 48), (31, 62), (0, 47), (-31, 62), (-34, 48)], 10, 37, 3), M, 'nuit', b=.10, qui=Q, riv=[(-24, 49, 37), (24, 49, 37)])
    couronne(S, M @ T(0, 47, 31, rx=-14), 20, 28)
    antenne_eclair(S, M @ T(-31, 36, 10, ry=-34, rz=58), 58)


# ============================================================ le haut du bras droit
def cloche_blindee(S, M, R, Ht):
    """L'épaule-cloche : bronze d'or cerclé de tôle bleu nuit, sangles rivetées, calotte blanche, anse-charnière."""
    Q = 'Jingle'
    P = [(R * .30, 0), (R * .54, -Ht * .05), (R * .66, -Ht * .20), (R * .72, -Ht * .42), (R * .80, -Ht * .64), (R * .93, -Ht * .82), (R * 1.05, -Ht * .92), (R * 1.06, -Ht), (R * .92, -Ht), (R * .80, -Ht * .84), (R * .3, -Ht * .7)]
    def gr(c): k = (c.y < -Ht * .84) & (c.y > -Ht * .87); c.v[k] -= .16
    S.aj(tour(P, 36, lisse=50), M, 'or', env=.60, motif=gr, qui=Q, b=-.01)
    S.aj(tour([(R * .22, -Ht * .7), (R * .30, -Ht * .9), (R * .30, -Ht * 1.02), (R * .2, -Ht * 1.08)], 16), M, 'joint', env=.4, qui=Q)       # le battant, moyeu du bras
    cer = [(R * .77, -Ht * .56), (R * .80, -Ht * .64), (R * .86, -Ht * .74)]
    S.aj(tour([(r + 1, y) for r, y in cer] + [(r + 4.5, y) for r, y in cer[::-1]], 40, an=True), M, 'nuit', b=.05, env=.12, qui=Q)       # cerclage
    for a in (52, 92, 132, 172, 212): S.points.append((pt(M @ T(ry=-a), (R * .82 + 4.4, -Ht * .65, 0)), len(S.P) - 1))
    san = [(R * .40, -Ht * .01), (R * .56, -Ht * .06), (R * .67, -Ht * .20), (R * .73, -Ht * .42), (R * .80, -Ht * .60)]
    for a in (64, 132, 200):                                                                                                      # sangles verticales
        S.aj(tole(san, a - 9, a + 9, 4), M, 'nuit', b=.05, qui=Q)
        for r, y in ((R * .67, -Ht * .20), (R * .74, -Ht * .44)): S.points.append((pt(M @ T(ry=-a), (r + 4.2, y, 0)), len(S.P) - 1))
        S.aj(tole([(R * .86, -Ht * .74), (R * .94, -Ht * .84)], a - 7, a + 7, 5), M, 'blanc', b=.0, qui=Q)
    S.aj(tour([(R * .50, -Ht * .06), (R * .58, -Ht * .03), (R * .58, Ht * .04), (R * .46, Ht * .07)], 30), M, 'rouge', b=.02, qui=Q,
         motif=lambda c: c.r.__setitem__(np.mod(np.arctan2(c.z, c.x) * 14 / (2 * np.pi), 2) < 1, IDX['vert']))
    S.aj(coque([(Ht * .05, R * .44, R * .44, R * .16), (Ht * .13, R * .44, R * .44, R * .16), (Ht * .22, R * .28, R * .28, R * .10)]), M, 'blanc', b=.04, qui=Q)       # calotte
    a = [(R * .20 * math.cos(t), Ht * .20 + R * .26 * math.sin(t), 0) for t in np.linspace(0, math.pi, 7)]; S.aj(cable(a, R * .075, 8, 4), M @ T(ry=-20), 'or', env=.5, qui=Q)


def beffroi_blinde(S, M, L, w):
    """L'avant-bras-beffroi : la tour de brique prise dans une armature bleu nuit, le feu de Susano aux fenêtres."""
    Q = 'Gardiens du Nord'; br = briques(7, -.10)
    def mur(c):
        br(c); h = np.where(np.abs(c.n[:, 0]) > np.abs(c.n[:, 2]), c.z, c.x)
        for x0 in (-w * .36, w * .36):
            y0 = -L * .70; d = np.minimum(w * .22 - np.abs(h - x0), np.minimum(c.y - (y0 - L * .13), np.where(c.y > y0 + L * .06, w * .22 - np.hypot(h - x0, c.y - y0 - L * .06), 99)))
            q = d > 0; f = np.clip(d / (w * .22), 0, 1); c.r[q] = IDX['rose']; c.v[q] = (.46 + .55 * f - .15 * (c.y - y0) / (L * .15))[q]; c.f[q] = True; q = (d > w * .13); c.r[q] = IDX['blanc']; c.v[q] = .95
            q = (d <= 0) & (d > -1.6); c.v[q] -= .16
    S.aj(coque([(-L * .06, w, w, 4), (-L * .92, w * .94, w * .94, 4)]), M, 'brique', motif=mur, qui=Q, b=.02)
    for a in range(4):                                                                       # quatre montants d'acier, rivetés, sur les arêtes
        m = M @ T(ry=45 + 90 * a) @ T(0, 0, w * 1.30)
        S.aj(coque([(-L * .02, 6, 4, 2), (-L * .94, 6.5, 4, 2)]), m, 'nuit', b=.05, qui=Q, riv=[(0, -L * q, 4) for q in (.16, .34, .52, .70, .86)])
    for y, e, h, r in ((-L * .50, 3.4, 5, 'blanc'), (-L * .98, 6, 10, 'nuit')):
        S.aj(coque([(y + h, w + e - 2, w + e - 2, 5), (y + h - 2, w + e, w + e, 5), (y, w + e, w + e, 5), (y - 1, w + e - 2, w + e - 2, 5)]), M, r, qui=Q, b=.02, motif=bande('y', y + 3, y + 6) if r == 'nuit' else None)
    e = w + 6
    S.aj(coque([(-L * .10, w, w, 4), (-L * .03, e, e, 5), (L * .08, e, e, 5)]), M, 'brique', motif=br, qui=Q, b=.07)
    S.aj(coque([(-L * .035, e + 2, e + 2, 5), (L * .01, e + 2, e + 2, 5)]), M, 'nuit', b=.05, qui=Q)
    for ax in range(4):
        for u in (-.42, 0, .42): S.aj(bloc(-w * .13, w * .13, 0, 7, -2.4, 2.4, 1), M @ T(ry=90 * ax) @ T(u * e, L * .08, e - 2.4), 'brique', qui=Q, b=.10)
    for a in (-1, 1):
        for b in (-1, 1):
            m = M @ T(a * e * .98, 0, b * e * .98); r = w * .27
            S.aj(tour([(r * .3, -L * .18), (r, -L * .08), (r, L * .15), (r * 1.2, L * .16)], 14), m, 'brique', qui=Q, b=.07)
            S.aj(tour([(r * 1.34, L * .16), (r * .9, L * .16 + r), (r * .28, L * .16 + r * 2.7), (.2, L * .16 + r * 3.6)], 12, lisse=35), m, 'nuit', b=.10, env=.2, qui=Q); S.aj(tour([(1, 0), (1, 5), (.1, 6)], 6), m @ T(0, L * .16 + r * 3.3), 'or', b=.2, qui=Q)
    for f in ('dr', 'av'):                                                                    # l'horloge, boulonnée sur ses pattes
        m = M @ FACE[f] @ T(0, -L * .27, w); R = w * .62
        S.aj(plaque([(-R * 1.18, R * .5), (-R * .5, R * 1.18), (R * .5, R * 1.18), (R * 1.18, R * .5), (R * 1.18, -R * .5), (R * .5, -R * 1.18), (-R * .5, -R * 1.18), (-R * 1.18, -R * .5)], -1, 2.4, 1), m, 'nuit', b=.05, qui=Q)
        S.aj(tour([(R, 2), (R, 5), (R * .86, 6), (R * .80, 4.6)], 26, 'z'), m, 'or', env=.35, qui=Q, b=.06)
        def cad(c, R=R):
            c.v[:] = .82; c.r[:] = IDX['blanc']; c.f[:] = True; d = np.hypot(c.x, c.y); a = np.degrees(np.arctan2(c.y, c.x)); k = (d > R * .58) & (np.abs(np.mod(a + 15, 30) - 15) * d < 44); c.v[k] = .22
            q = (np.abs(c.x) < 1.1) & (c.y > -2) & (c.y < R * .56) | (np.abs(c.y - c.x * .45) < 1.1) & (c.x > -2) & (c.x < R * .46); c.r[q] = IDX['nuit']; c.v[q] = .1
        S.aj(tour([(R * .82, 2), (R * .82, 5)], 26, 'z'), m, 'blanc', motif=cad, qui=Q)
    q = w * .36; S.aj(plaque([(-q, -q), (q, -q), (q, q * .1), (q * .2, q * .2), (q * .1, q), (-q, q)], 0, 5, 1.2), M @ FACE['dr'] @ T(0, -L * 1.03, e - 1), 'orange', b=.06, qui=Q)       # le maroilles, cale du poignet
    m = M @ T(-e - 4, -L * .24, -w * 1.05); r = w * .20                                              # la bouteille : cartouche clipsée sur l'arête arrière
    def etiq(c): k = (c.y < -L * .16) & (c.y > -L * .36); c.r[k] = IDX['blanc']; c.v[k] += .10; k = (c.y < -L * .22) & (c.y > -L * .29); c.r[k] = IDX['rouge']
    S.aj(tour([(r * .36, L * .16), (r * .36, L * .08), (r, -L * .02), (r, -L * .44), (r * .7, -L * .46)], 14), m, 'vert', env=.5, motif=etiq, b=.06, qui=Q); S.aj(tour([(r * .5, L * .15), (r * .5, L * .19)], 10), m, 'or', qui=Q)
    for y in (-L * .08, -L * .40): S.aj(tour([(r * 1.25, y), (r * 1.25, y - 4)], 14), m, 'nuit', b=.1, qui=Q)


def flamme(S, M, h, w, seed=0, qui='Gardiens du Nord'):
    """Langue de feu de Susano : trois pointes effilées, cœur clair (face à nous)."""
    def poly(k, dx=0): return [(-w * .5 * k, 0), (-w * .62 * k, h * .22 * k), (-w * .30 * k + dx, h * .52 * k), (-w * .52 * k + dx, h * .80 * k), (-w * .02 + dx, h * .58 * k), (w * .10 + dx * 2, h * k), (w * .34 * k + dx, h * .52 * k), (w * .60 * k + dx, h * .66 * k), (w * .50 * k, h * .24 * k), (w * .5 * k, 0)]
    S.aj(plaque(poly(1, w * .12), 0, 1, .2), M, 'rose', lum=.52, ar=0, ombre=False, qui=qui); S.aj(plaque(poly(.68, w * .10), 1.5, 2.2, .2), M, 'rose', lum=.74, ar=0, ombre=False, qui=qui, fil=False); S.aj(plaque(poly(.38, w * .06), 3, 3.4, .2), M, 'blanc', lum=.96, ar=0, ombre=False, qui=qui, fil=False)


# ======================================================================= aile
def lame_lumiere(S, M, L, w, t=0.0, galbe=-.10):
    """Lame de lumière : fil blanc au bord d'attaque, cœur blanc, dégradé d'or vers le bord de fuite."""
    n = 14; g = lambda q: galbe * L * q * q; Q = np.linspace(0, 1, n)
    att = lambda q: w * .5 * np.where(q < .62, .72 + .28 * np.sin(np.pi * q / 1.24), 1 - np.clip((q - .62) / .38, 0, 1) ** 1.9)
    fui = lambda q: w * .5 * np.where(q < .40, .72 + .28 * np.sin(np.pi * q / .8), np.clip(1 - np.clip((q - .40) / .60, 0, 1) ** 1.25, 0, 1))
    P = [(att(q) + g(q), L * q) for q in Q] + [(-fui(q) + g(q), L * q) for q in Q[::-1][1:]]
    def m(c):
        q = np.clip(c.y / L, 0, 1); x = c.x - g(q); a = np.where(x > 0, x / np.maximum(att(q), .6), x / np.maximum(fui(q), .6))      # +1 attaque, -1 fuite
        v = np.interp(a, [-1, -.72, -.40, -.05, .22, .50, .74, .86, 1], [.10, .26, .44, .68, .97, .74, .56, .97, .97]) + t
        v -= .30 * np.clip(q - .62, 0, 1); v += .16 * np.clip(.30 - q, 0, 1)                    # la pointe refroidit, la racine brûle
        c.v = np.where((a > .22) & (a < .30) & (q > .05), np.maximum(v, .9), v)
    S.aj(plaque(P, 0, 2, .3), M, 'lame', lum=.5, motif=m, qui='Luminae', ar=0, ombre=False)


def aile(S, x, y):
    S.gr = 'aile'
    for k, (a, L, w) in enumerate([(50, 216, 32), (62, 250, 35), (74, 266, 36), (86, 262, 36), (98, 240, 34), (110, 204, 31), (122, 160, 27)]):
        lame_lumiere(S, S.plan(x, y - k * 4, -152 + k * 3, rz=a) @ T(0, 34, 0), L, w, -.10)
    for k, (a, L, w) in enumerate([(56, 148, 28), (69, 172, 30), (82, 180, 31), (95, 170, 30), (108, 144, 28)]):
        lame_lumiere(S, S.plan(x, y - k * 4, -122 + k * 3, rz=a) @ T(0, 30, 0), L, w, .04)
    for k, (a, L, w) in enumerate([(62, 84, 22), (77, 98, 24), (92, 96, 24), (106, 80, 22)]):
        lame_lumiere(S, S.plan(x, y - k * 4, -98 + k * 3, rz=a) @ T(0, 34, 0), L, w, .14)
    for k, a in enumerate((52, 66, 80, 94, 108, 121)):                                          # porte-lames : un fourreau d'acier par lame
        m = S.plan(x, y - k * 3, -86 + k, rz=a); S.aj(plaque([(-11, 14), (-13, 44), (-6, 66), (0, 74), (7, 64), (13, 44), (11, 14)], 0, 8, 3), m, 'nuit' if k % 2 else 'blanc', b=.0, motif=bande('y', 48, 53), riv=[(0, 36, 8)], qui='Luminae')
    m = S.plan(x, y - 6, -74, rz=84); S.aj(plaque([(-40, -20), (-46, 10), (-26, 36), (24, 36), (44, 12), (40, -20)], 0, 14, 5), m, 'nuit', b=.03, l=[[(-30, 14, 14), (28, 14, 14)]], riv=[(-26, 24, 14), (24, 24, 14)], qui='Luminae')


# ==================================================================== disque
def disque(S, M, R):
    """Le disque du club en auréole : jante d'acier, néon rose, plateau sombre et calme derrière la tête."""
    Q = 'Swag Frisbee Club'; S.gr = 'disque'
    S.aj(tour([(R * .90, -6), (R, -3), (R, 4), (R * .96, 8), (R * .87, 10), (R * .85, 7), (R * .85, -6)], 64, 'z', lisse=30, an=True), M, 'blanc', env=.15, qui=Q, b=.0)
    S.aj(tour([(R * .86, 0), (R * .86, 8), (R * .80, 8), (R * .80, 0)], 64, 'z', an=True), M, 'rose', lum=.62, qui=Q)
    def plat(c):
        d = np.hypot(c.x, c.y) / R; c.v[:] = np.interp(d, [0, .45, .80], [.10, .17, .34]) + .06 * (c.y > 0) * d; c.v[(np.abs(d - .62) < .008) | (np.abs(d - .40) < .008)] = .10; a = np.degrees(np.arctan2(c.y, c.x)) % 30
        c.v[(np.abs(a - 15) * d * R < 36) & (d > .63)] = .12
    S.aj(tour([(R * .805, 0), (R * .805, 6), (R * .5, 3), (R * .4, 3)], 56, 'z', lisse=30), M, 'nuit', motif=plat, qui=Q, ar=0)
    for k in (0, 1, 2, 5, 6, 7, 8, 9, 10, 11): S.aj(plaque([(-R * .035, R * .70), (R * .035, R * .70), (R * .055, R * .84), (0, R * 1.045), (-R * .055, R * .84)], 6, 14, 2), M @ T(rz=30 * k), 'or', env=.35, b=-.02, qui=Q)


# ===================================================================== clé
def cle2(S, M, L, e=1.0):
    """La clé-épée de Sora : garde d'or arquée, lame d'acier claire, panneton en couronne. Lame vers -Y."""
    Q = 'Sora'; S.gr = 'cle'; g, h = 30 * e, 74 * e
    S.aj(tour([(8 * e, 0), (8 * e, h)], 12), M, 'nuit', b=.12, qui=Q, motif=lambda c: c.v.__iadd__(-.18 * (np.mod(c.y + c.x * .5, 9) < 2.4)))
    for x in (-1, 1): S.aj(cable([(x * 8 * e, h + 4, 0), (x * g * .95, h * .90, 0), (x * g * 1.12, h * .48, 0), (x * g * .86, h * .08, 0), (x * 8 * e, -8 * e, 0)], [6 * e, 7.5 * e, 8.5 * e, 7.5 * e, 6 * e], 8, 6), M, 'or', env=.42, b=.04, qui=Q)
    S.aj(tour([(.1, h + 16 * e), (9 * e, h + 12 * e), (12 * e, h + 4 * e), (9 * e, h - 3 * e)], 14), M, 'or', env=.4, b=.06, qui=Q)
    S.aj(coque([(-2 * e, 18 * e, 9 * e, 4), (-12 * e, 22 * e, 9 * e, 4), (-26 * e, 12 * e, 8 * e, 4)]), M, 'nuit', b=.10, qui=Q, motif=bande('y', -15 * e, -10 * e)); boulon(S, M @ T(0, -12 * e, 9 * e), 6 * e, 4, 'cyan', Q, .1)
    def ra(c): c.v[np.abs(c.x) < 1.6 * e] -= .20
    S.aj(coque([(-24 * e, 11 * e, 7 * e, 4), (-L * .93, 11 * e, 7 * e, 4), (-L, 2, 2, .5)]), M, 'blanc', b=.10, motif=ra, qui=Q)
    t = L * .93; a, b = 8 * e, 62 * e
    S.aj(plaque([(a, -t + 84 * e), (b * .62, -t + 84 * e), (b, -t + 76 * e), (b, -t + 62 * e), (b * .46, -t + 60 * e), (b * .46, -t + 50 * e), (b * .84, -t + 48 * e), (b * .84, -t + 34 * e), (b * .46, -t + 32 * e), (b * .46, -t + 22 * e), (b, -t + 20 * e), (b, -t + 6 * e), (b * .62, -t - 2 * e), (a, -t - 2 * e)], -6 * e, 6 * e, 2.6), M, 'blanc', b=.12, qui=Q)


# ==================================================================== requin
def requin2(S, M, L, R):
    """Le lance-roquettes : canon, tambour, affût, et une roquette armée dans la gueule."""
    requin(S, M, L, R); Q = 'Jinx'
    S.aj(tour([(R * .62, L * .30), (R * .62, L * .46), (R * .34, L * .58), (.1, L * .64)], 16, 'z'), M, 'rouge', b=.10, env=.15, qui=Q, motif=lambda c: c.r.__setitem__(c.z < L * .40, IDX['blanc']))
    S.aj(tour([(R * 1.05, -L * .30), (R * 1.30, -L * .27), (R * 1.30, -L * .10), (R * 1.05, -L * .07)], 10, 'z', lisse=10), M @ T(0, -R * .1), 'nuit', b=.02, qui=Q)
    S.aj(tour([(R * .7, -L * .52), (R * .95, -L * .60), (R * .85, -L * .62), (R * .4, -L * .54)], 16, 'z'), M, 'joint', env=.4, qui=Q)


def arc(S, A, B, seed, n=7, z=170):
    """Arc électrique de la bobine : trait cyan de deux pixels, cœur blanc (coordonnées d'écran du robot)."""
    g = np.random.default_rng(seed); A, B = np.array(A, float), np.array(B, float); no = np.array([-(B - A)[1], (B - A)[0]]) / np.linalg.norm(B - A)
    q = [A + (B - A) * k / n + (no * g.uniform(3, 7) * (1 if k % 2 else -1) if 0 < k < n else 0) for k in range(n + 1)]; v = lambda p, d=0: S.Ri @ np.array([p[0], p[1] + d, z])
    S.trait([v(p, -1) for p in q], r='cyan', v=.7, libre=True); S.trait([v(p, 1) for p in q[:-2]], r='cyan', v=.5, libre=True); S.trait([v(p) for p in q[:-1]], r='blanc', v=.99, libre=True)
    m = q[n // 2]; S.trait([v(m), v(m + (B - A) * .12 - no * 12), v(m + (B - A) * .26 - no * 14)], r='cyan', v=.95, libre=True)


def targon2(S, M, R):
    """Le soleil d'or de Targon et, dedans, un croissant de lune d'argent."""
    Q = 'Triade de Targon'; ray = [((R if k % 2 == 0 else R * .76) * math.cos(math.pi * k / 12), (R if k % 2 == 0 else R * .76) * math.sin(math.pi * k / 12)) for k in range(24)]
    S.aj(plaque(ray, 0, 3, 1.2), M, 'or', env=.35, b=.05, qui=Q); S.aj(tour([(R * .66, 2), (R * .66, 5), (R * .56, 6), (R * .54, 2)], 28, 'z', an=True), M, 'or', env=.4, b=.08, qui=Q)
    def lune(c): d = np.hypot(c.x, c.y); k = (d < R * .46) & (np.hypot(c.x - R * .20, c.y - R * .10) > R * .37); c.v[:] = .20; c.r[k] = IDX['blanc']; c.v[k] = .90; q = np.abs(c.x - R * .20) + np.abs(c.y - R * .10) < R * .12; c.r[q] = IDX['or']; c.v[q] = .9; c.f[:] = True
    S.aj(tour([(R * .56, 0), (R * .56, 3.6)], 24, 'z'), M, 'nuit', motif=lune, qui=Q)


def casque2(S, M, R):
    """Genouillère du Bulldozer : casque de chantier (dôme vers +Y, visière vers +Z), bandeau noir et jaune."""
    Q = 'Bulldozer'
    S.aj(tour([(R * .92, -R * .52), (R * 1.02, -R * .34), (R * .98, -R * .10)], 24), M, 'vert', b=.04, qui=Q)
    S.aj(tour([(R, -R * .12), (R, R * .20)], 28), M, 'or', b=.10, qui=Q, ar=0, motif=lambda c: (c.r.__setitem__(np.mod(np.arctan2(c.z, c.x) * 13 / math.pi + c.y / R * 1.6, 2) < 1, IDX['joint']), c.v.__iadd__(-.0)))
    S.aj(tour([(R * .99, R * .18), (R * .97, R * .44), (R * .80, R * .76), (R * .46, R * .98), (.1, R * 1.05)], 28, lisse=60), M, 'or', b=.14, env=.08, qui=Q)
    bord = [(R * 1.02 * math.cos(a), R * 1.02 * math.sin(a) if math.sin(a) < .2 else R * (1.02 + .55 * math.sin(a) ** 2) * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 26)[:-1]]
    S.aj(plaque([(x, -z) for x, z in bord], -R * .16, -R * .04, 1.2), M @ T(rx=-90) @ T(0, 0, 0), 'or', b=.18, qui=Q)
    for x in (-.40, 0, .40): h = math.sqrt(1 - x * x); S.aj(cable([(x * R, R * (.22 + .84 * h * math.sin(t)), R * 1.0 * h * math.cos(t)) for t in np.linspace(.05, math.pi - .05, 9)], R * (.13 if x == 0 else .08), 6, 3), M, 'or', b=.22, qui=Q, ar=0)


# ==================================================================== jambe
def jambe(S, h, g, c, sg, cap, masse=0.0):
    S.gr = 'jambe_g' if sg > 0 else 'jambe_d'; S.masse = masse; S.jour = jo = .52 if sg < 0 else .34; fr = (math.sin(math.radians(cap)), .25, math.cos(math.radians(cap)))
    M = seg(h, g, fr); L = dist(h, g); rotule(S, T(*h), 20, 20)
    S.aj(coque([(10, 20, 22, 8), (-8, 31, 32, 11), (-L * .50, 33, 34, 12), (-L * .82, 26, 26, 9), (-L * .96, 19, 19, 7)]), M, 'nuit', b=.0)
    S.aj(plaque([(-20, 4), (20, 4), (27, -L * .30), (19, -L * .72), (-19, -L * .72), (-27, -L * .30)], 24, 40, 5), M, 'blanc', b=.05, motif=bande('y', -L * .56, -L * .45), riv=[(-14, -4, 40), (14, -4, 40)], l=[[(-22, -L * .22, 40), (22, -L * .22, 40)]])
    f = M @ FACE['dr']; S.aj(plaque([(-20, 8), (18, 10), (26, -L * .26), (16, -L * .70), (-14, -L * .70), (-26, -L * .30)], 24, 39, 5), f, 'blanc', b=.0, motif=bande('y', -L * .56, -L * .45), riv=[(-14, 2, 39), (12, 3, 39)])
    if sg < 0:
        S.aj(plaque([(-15, 0), (15, 0), (17, -L * .26), (0, -L * .42), (-17, -L * .26)], 37, 42, 1.5), f, 'nuit', b=.06)
    if sg < 0: S.jour = .8; coffre(S, M @ T(-2, -L * .33, 39), 21); S.jour = jo                 # la porte de coffre de Mr Feast, sur la cuisse
    piston(S, pt(M, (-16, -L * .5, -36)), pt(seg(g, c, fr), (-14, -20, -34)), 5)
    rotule(S, T(*g), 19, 25)
    M = seg(g, c, fr); L = dist(g, c); Q = 'Massine'
    S.aj(coque([(-4, 20, 21, 8), (-16, 31, 31, 11), (-L * .66, 38, 37, 13), (-L * .98, 31, 32, 11)]), M, 'nuit', b=.0, motif=panneaux([-L * .34, -L * .84], [], [14]), qui=Q)
    S.aj(plaque([(-20, -10), (20, -10), (31, -L * .54), (22, -L * .99), (-22, -L * .99), (-31, -L * .54)], 27, 45, 6), M, 'blanc', b=.05, motif=bande('y', -L * .82, -L * .69), l=[[(-26, -L * .60, 45), (26, -L * .60, 45)], [(-13, -L * .26, 45), (0, -L * .40, 45), (13, -L * .26, 45)]], riv=[(-19, -L * .52, 45), (19, -L * .52, 45)], qui=Q)
    for x in (-1, 1): S.aj(plaque([(x * 5, -L * .44), (x * 17, -L * .40), (x * 22, -L * .54), (x * 5, -L * .60)], 43, 49, 2), M, 'nuit', b=.05, qui=Q)       # écailles du tibia
    m = M @ T(-37, -L * .50, -5) @ FACE['dr']                                                 # le caisson de basses, coulé dans le mollet
    S.aj(plaque([(-30, -30), (-24, -36), (24, -36), (30, -30), (32, 20), (22, 34), (-22, 34), (-32, 20)], -12, 9, 4), m, 'joint', b=.0, env=.12, riv=[(-25, -29, 9), (25, -29, 9), (-23, 26, 9), (23, 26, 9)], qui=Q)
    basse(S, m @ T(0, -11, 9), 22); basse(S, m @ T(0, 21, 9), 9.5, neon='cyan')
    k = M @ T(0, 6, 22)
    if sg > 0: casque2(S, T(*g) @ T(0, 6, 12, ry=cap, rx=52), 27)
    if sg < 0: S.aj(plaque([(-22, 16), (0, 30), (22, 16), (27, -4), (0, -30), (-27, -4)], -6, 16, 6), k, 'blanc', b=.05); S.aj(plaque([(-11, 8), (0, 15), (11, 8), (13, -2), (0, -15), (-13, -2)], 12, 20, 2.5), k, 'or', env=.3, b=.04)
    # pied
    Q = 'Flo, Noé, Mata'; m = T(*c, ry=cap); ht = c[1]; b = 27
    S.aj(coque([(12, 25, 26, 9), (0, 29, 30, 10), (-8, 28, 30, 10)]), m, 'joint', b=.04, env=.2, qui=Q)
    patin(S, m, 124, b, ht, R=17, talon=.40, qui=Q, sangles=())
    S.aj(plaque([(-54, -ht + 24), (-34, -ht + 20), (-26, 6), (-46, 10), (-56, -8)], -b - 3, b + 3, 7), m @ PROFIL, 'nuit', b=.06, qui=Q)
    S.aj(plaque([(-10, 10), (12, 8), (40, -14), (36, -22), (4, -8)], -b + 4, b - 4, 6), m @ PROFIL, 'nuit', b=.08, qui=Q); boulon(S, m @ T(-b - 1, -8, -6) @ FACE['dr'], 10, 5, 'or', Q)
    S.masse = S.jour = 0


# ====================================================================== ZORD
def dessiner(sil=False):
    S = Scene2(yaw=40, pitch=7, cx=452, lum=(-.34, .70, .63))
    B = T(0, 206, 2, rx=11, ry=-5) @ T(0, -188, 0); Bc = T(0, 206, 2, rx=11, ry=-5) @ T(s=1.2) @ T(0, -188, 0)       # le buste, penché vers l'ennemi
    bp = lambda x, y, z: tuple(pt(B, (x, y, z)))
    # ------------------------------------------------------------------ le dos
    aile(S, -86, 334)
    S.jour = .7; cle2(S, S.plan(-116, 508, -150, rz=40), 520, 1.0); S.jour = 0
    disque(S, S.plan(24, 380, -112, ry=16, rz=0), 124)
    S.gr = 'torse'; S.masse = -.08
    S.aj(coque([(196, 48, 22, 10), (236, 62, 32, 12), (300, 62, 32, 12), (324, 44, 22, 8)]), B @ T(0, 0, -72), 'nuit', qui='Le vaisseau')
    S.masse = 0; S.gr = 'jambe_g'
    S.jour = .5; m = S.plan(152, 96, -34, rz=-7); fusee(S, m, 108, 15)                                            # la fusée du Bâtisseur, sanglée au mollet
    for y in (-14, 12): S.aj(tour([(16.5, y), (16.5, y + 6)], 16), m, 'nuit', b=.06, qui='Bâtisseur'); S.aj(bloc(-40, -10, y, y + 6, -5, 5, 2), m, 'joint', b=.02, qui='Bâtisseur')
    S.jour = 0
    # ------------------------------------------------------------------ jambes
    jambe(S, (34, 172, 6), (72, 124, 66), (86, 50, 50), 1, 10, -.05)
    jambe(S, (-34, 172, -6), (-70, 110, -36), (-94, 50, -88), -1, -14, -.02)
    # ------------------------------------------------------------------ bassin
    S.gr = 'bassin'; P = T(0, 0, 0, ry=6)
    S.aj(coque([(150, 26, 24, 9), (166, 42, 34, 12), (192, 48, 38, 13), (202, 42, 32, 10)]), P, 'nuit', b=-.02)
    for sg in (-1, 1): S.aj(plaque([(-20, 22), (20, 22), (27, -4), (15, -34), (-17, -28), (-25, 0)], -4, 7, 4), P @ T(sg * 33, 142, 44, rx=-16, ry=sg * 18), 'blanc', b=.03, motif=bande('y', -14, -7), riv=[(-13, 15, 7), (13, 15, 7)])
    m = P @ T(-33, 142, 44, rx=-16, ry=-18); S.jour = .6; S.aj(plaque([(-14, 4), (14, 4), (15, -12), (0, -25), (-15, -12)], 5, 10, 1.5), m, 'nuit', b=.05, qui='Alberto'); trefle(S, m @ T(0, -8, 10), 11); S.jour = 0
    m = P @ T(-50, 170, -2) @ FACE['dr'] @ T(rx=-12)
    S.aj(plaque([(-30, 26), (30, 26), (34, -4), (22, -32), (-22, -32), (-34, -4)], -5, 7, 4), m, 'nuit', b=.05)
    S.aj(coque([(196, 38, 30, 10), (208, 40, 32, 10), (222, 38, 30, 10)]), None, 'joint', b=-.02, l=[[(-34, y, 31), (34, y, 31)] for y in (204, 212)])
    for sg in (-1, 1): piston(S, (sg * 34, 190, 26), bp(sg * 44, 226, 34), 5.5)
    S.jour = .6; casino(S, P @ T(-7, 168, 74, rx=-8), 86, 34, 22); S.jour = 0
    # ----------------------------------------------- le poitrail : le nez du vaisseau
    S.gr = 'torse'; V = 'Le vaisseau'
    def ventre(c): bande('y', 233, 239)(c); k = (np.abs(c.y - 262) < .45) & (c.z < 20) | (np.abs(c.z - 6) < .45) | (np.abs(c.y - 214) < .45) & (c.z < 26); c.v[k] -= .14
    S.aj(coque([(188, 36, 30, 0), (198, 50, 40, 0), (218, 62, 49, 0), (248, 68, 54, 0), (274, 66, 50, 0), (292, 54, 40, 0), (302, 36, 28, 0)], n=40, e=2.9), Bc, 'nuit', b=.03, env=.22, motif=ventre, qui=V)
    for sg in (-1, 1):
        m = Bc @ T(sg * 29, 260, 47, ry=sg * 14, rx=-4)
        S.aj(plaque([(sg * -23, -15), (sg * -23, 2), (sg * 22, 20), (sg * 28, 2), (sg * 16, -15)], -4, 6, 2), m, 'orange', b=.06, qui=V)
        S.aj(plaque([(sg * -19.5, -11.5), (sg * -19.5, 0), (sg * 20, 15.5), (sg * 23.5, 1), (sg * 14, -11.5)], 0, 8, 1), m, 'cyan', motif=verriere, qui=V)
        S.aj(plaque([(sg * -27, -1), (sg * -27, 17), (sg * 30, 41), (sg * 37, 22)], -4, 17, 4), m, 'blanc', b=.04, riv=[(sg * -20, 9, 17), (sg * 27, 28, 17)], qui=V, l=[[(sg * 4, 12, 17), (sg * 1, 27, 17)]])
        S.aj(plaque([(sg * 2, 0), (sg * 27, 0), (sg * 33, -20), (sg * 22, -42), (sg * 11, -42)], -2, 11, 3.5), Bc @ T(sg * 30, 236, 40, ry=sg * 24), 'nuit', b=.04, riv=[(sg * 22, -6, 11), (sg * 26, -18, 11)], qui=V)
        grille(S, Bc @ T(sg * 47, 224, 45, ry=sg * 34), 13, 12, 3, 'or', qui=V)
    coeur(S, Bc @ T(0, 283, 60, rx=-6), 13)
    S.aj(plaque([(-38, 6.5), (38, 6.5), (35, -6), (-35, -6)], -4, 9, 2), Bc @ T(0, 235, 49), 'blanc', b=.17, qui=V)
    S.texte(pt(Bc @ T(0, 235, 58), (-23, 2.0, 0)), 'AEROWORLD', (1, 0, 0), 'nuit', .15)
    m = Bc @ T(0, 214, 47, rx=6)
    S.aj(plaque([(-35, 12), (35, 12), (26, -19), (-26, -19)], -6, 3, 1), m, 'joint', b=-.20, qui=V)
    for k in range(4): x = -25 + 16.7 * k; g = 1 if k in (1, 2) else .70; S.aj(plaque([(x - 7.6, 12), (x + 7.6, 12), (x + 6, 12 - 18 * g), (x - 6, 12 - 18 * g)], 0, 9, 2), m, 'blanc', b=.16, qui=V)
    for x in (-19, 0, 19): S.aj(plaque([(x - 7, -19), (x, -9), (x + 7, -19)], 0, 7, 1.5), m, 'blanc', b=.0, qui=V)
    S.aj(plaque([(-34, 6), (34, 6), (20, -10), (-20, -10)], -8, 11, 3), Bc @ T(0, 192, 43, rx=12), 'nuit', b=.05, qui=V)
    S.aj(coque([(318, 60, 40, 14), (332, 50, 34, 12), (340, 30, 26, 8)]), B @ T(0, -2, -2), 'nuit', b=.02, qui=V)            # col blindé
    # ------------------------------------------------------ bras gauche : le poing
    S.gr = 'bras_g'; s, e, w = bp(116, 296, 0), (148, 246, 4), (144, 264, 146)
    S.masse = -.05; S.aj(coque([(-32, 20, 20, 7), (26, 20, 20, 7)]), B @ T(88, 298, 0, rz=90), 'joint', env=.3, qui='Zaun')
    M = seg(s, e); S.aj(coque([(0, 22, 22, 8), (-dist(s, e), 20, 20, 8)]), M, 'nuit', b=-.04, qui='Winston'); rotule(S, T(*e), 21, 23, qui='Winston'); S.masse = 0
    M = seg(e, w, (0, 1, 0)); L = dist(e, w); Q = 'Winston'
    S.aj(coque([(2, 18, 18, 7), (-10, 29, 28, 9), (-24, 30, 29, 10), (-28, 24, 24, 9)]), M, 'bleu', b=-.02, qui=Q)                  # coudière
    S.jour = .8; S.aj(tour([(17, -20), (17, -62)], 18), M, 'joint', b=.0, env=.3, qui=Q)
    for k in range(4): S.aj(tour([(17, -30 - 8 * k), (26, -31.5 - 8 * k), (26, -35 - 8 * k), (17, -36.5 - 8 * k)], 24), M, 'or', env=.45, b=-.02, qui=Q)       # la bobine tesla enroule l'avant-bras
    S.jour = .4
    S.aj(coque([(-60, 24, 24, 9), (-64, 33, 32, 11), (-L + 6, 37, 36, 12), (-L, 28, 28, 9)]), M, 'bleu', b=.0, env=.1, motif=bande('y', -72, -68, 'cyan', .1), qui=Q)
    for f in ('av', 'dr'):
        m = M @ FACE[f] @ T(0, 0, 34); S.aj(plaque([(-18, -66), (18, -66), (24, -L * .84), (15, -L - 3), (-15, -L - 3), (-24, -L * .84)], -2, 5, 2), m, 'blanc', b=.0, qui=Q)
        S.aj(plaque([(-10, -74), (10, -74), (7, -L + 5), (-7, -L + 5)], 4, 7, 1), m, 'cyan', motif=verriere, qui=Q)
    main(S, seg(w, (w[0] - 7, w[1] + 5, w[2] + 40), (-1, .45, 0)), 84, 1, 'bleu', env=.12, qui=Q, plaq='blanc'); S.jour = 0
    for (x0, y0), (x1, y1), sd in (((168, 224), (272, 212), 3), ((146, 298), (232, 318), 5)): arc(S, (x0, y0), (x1, y1), sd)
    # ------------------------------------------- épaule gauche, tuyaux, requin
    S.gr = 'epaule_g'; m = B @ T(122, 304, 0, rz=6)
    S.aj(coque([(-42, 32, 32, 12), (-26, 43, 41, 15), (12, 46, 44, 16), (32, 36, 36, 13), (40, 20, 20, 8)]), m, 'blanc', b=-.02, motif=bande('y', -28, -20), qui='Jinx')
    S.aj(plaque([(-30, 24), (30, 24), (40, 6), (30, -12), (-30, -12), (-40, 6)], 30, 50, 5), m @ T(0, 0, -2), 'nuit', b=.04, riv=[(-28, 14, 50), (28, 14, 50)], qui='Triade de Targon'); targon2(S, m @ T(0, 2, 46), 30)
    for k in range(3): S.aj(cable([bp(108 - k * 9, 340, 10 + k * 6), bp(88 - k * 8, 352 - k * 3, 20 + k * 6), bp(66 - k * 4, 334, 34 + k * 3), bp(58, 312 - k * 7, 44)], 4.2, 8), None, 'vert', env=.2, b=.02, qui='Zaun')
    S.gr = 'requin'; S.masse = -.03; m = B @ T(152, 344, 6, rx=-44, ry=14)
    S.aj(coque([(-14, 16, 20, 6), (0, 20, 22, 6), (8, 14, 18, 5)]), m @ T(-4, -8, -4), 'joint', env=.3, qui='Jinx'); requin2(S, m @ T(0, 18, 14, rx=9), 116, 18); S.masse = 0
    # ------------------------------------- bras droit : cloche, beffroi, main d'or
    S.gr = 'bras_d'; s, e, w = bp(-128, 292, 4), (-184, 254, -10), (-226, 172, 10)
    S.masse = -.08; S.aj(coque([(-34, 22, 22, 8), (30, 22, 22, 8)]), B @ T(-92, 304, 2, rz=90), 'joint', env=.3); rotule(S, B @ T(-88, 304, 2), 26, 14)
    M = seg(s, e); S.aj(coque([(6, 21, 21, 8), (-dist(s, e), 22, 22, 8)]), M, 'nuit', b=-.05); S.masse = -.03; rotule(S, T(*e), 22, 25); S.masse = 0
    M = seg(e, w, (.25, 0, 1)); L = dist(e, w); beffroi_blinde(S, M @ T(0, -6, 0), L, 30)
    for z in (-14, 16): piston(S, tuple(pt(M, (20, -L * .30, z + 18))), bp(-104, 262, z + 10), 5)
    main(S, seg(w, (w[0] - 4, w[1] - 40, w[2] + 8), (.2, 0, 1)), 94, -1, plaq=None, b=-.02)
    for f, u, h_, dz in (('dr', -11, 26, 3), ('dr', 11, 20, 3), ('av', -11, 20, 3), ('av', 11, 26, 3)):
        p = pt(M @ T(0, -6, 0) @ FACE[f], (u, -L * .69, 31)); flamme(S, S.vue(p, rz=8 if u < 0 else -4, dz=4), h_ + 9, 15)
    S.gr = 'epaule_d'; m = B @ T(-126, 350, 4, rz=-15, rx=-4); cloche_blindee(S, m, 60, 92)
    for z in (-22, 26): piston(S, bp(-66, 330, z), tuple(pt(m, (42, -30, z))), 6)
    # ------------------------------------------------------------------- tête
    tete(S, B @ T(0, 331, 16, ry=17, rx=-6, s=1.13))
    # ------------------------------------------------------- lueurs et grandes masses
    S.lampe(pt(Bc, (0, 283, 70)), 46, .95, 'ambre'); S.lampe(pt(Bc, (0, 283, 70)), 90, .25, 'ambre')
    for sg in (-1, 1): S.lampe(pt(Bc, (sg * 30, 246, 58)), 30, .62, 'cyan', 10)
    S.lampe(S.Ri @ np.array([-112, 344, -40.]), 74, .85, 'ambre', 0)                                   # l'aile éclaire le dos et l'épaule
    S.lampe(pt(M, (-34, -L * .7, 20)), 34, .55, 'rose', 8); S.lampe(pt(M, (16, -L * .7, 40)), 30, .5, 'rose', 8)
    S.ombre(16, 206, 88, 26, .17, ('torse', 'bassin')); S.ombre(-52, 236, 34, 60, .14, ('torse',)); S.ombre(96, 120, 60, 70, .06, ('jambe_g',)); S.ombre(-40, 176, 40, 26, .12, ('jambe_d', 'bassin')); S.ombre(-112, 78, 34, 26, .12, ('jambe_d',))
    S.ombre(150, 214, 90, 26, .12, ('bras_g',)); S.ombre(-150, 236, 44, 26, .16, ('bras_d', 'epaule_d')); S.ombre(-120, 96, 60, 26, .10, ('bras_d',))
    return S.peindre(silhouette=sil), S


if __name__ == '__main__':
    r, S = dessiner(); r.save(sys.argv[1] if len(sys.argv) > 1 else 'essai_v2.png'); print(r.getbbox())
