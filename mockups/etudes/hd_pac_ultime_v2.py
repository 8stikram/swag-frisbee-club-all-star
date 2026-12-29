# -*- coding: utf-8 -*-
# PAC-MICKELIX ULTIME, version peaufinée du choix A « La Grande Gueule », découpée pour l'animation.
# La mâchoire est une vraie pièce (elle claque), les coutures rappellent qu'on l'a « recousu » de
# quatre vieilles stars, la borne avalée cache la charnière.
from hd_pac_ultime import *
NOM = 'La Grande Gueule'
TOILE2 = (530, 446, 172, 232)
X0, Y0, R, ANG = 70, 30, 124, -8
CH = (-20, 8)                                              # la charnière, en centièmes de rayon
HAUT, BAS = math.radians(31), math.radians(52.5)
F = rep(X0, Y0, R / 100, ANG)
CHARNIERE = F(*CH)


def polaire(u, v):
    c, s = math.cos(math.radians(-ANG)), math.sin(math.radians(-ANG)); a, b = (u - X0) * c - (v - Y0) * s, (u - X0) * s + (v - Y0) * c
    a, b = a * 100 / R - CH[0], b * 100 / R - CH[1]; return math.atan2(b, a), math.hypot(a, b)


def en_haut(u, v):
    t, q = polaire(u, v); return q <= 4 or t < -HAUT * (1 + .05 * math.sin(q / 9)) or t > math.radians(164)


def en_bas(u, v):
    t, q = polaire(u, v); return q <= 4 or t > BAS * (1 + .04 * math.sin(q / 8)) or t < math.radians(-145)


def boule(S, coupe, z):
    S.boule(X0, Y0, R, R, z, 'creme', ang=ANG, dz=R * .62, coupe=coupe, relief=lambda u, v: (0, 0, -.35 if (int(u * .9) * 7 + int(v * .9) * 13) % 29 == 0 else 0))


def crocs(S, a, sg, n, z):
    k = R / 100; A = lambda q, h=0: F(CH[0] + math.cos(a) * q + sg * math.sin(a) * h, CH[1] + math.sin(a) * q - sg * math.cos(a) * h)
    S.tube([(*A(6), 4 * k), (*A(42), 6 * k), (*A(78), 6 * k), (*A(101), 4 * k)], z, 'encre', spec=.6)
    for i in range(n):
        q = 20 + (i + .5) / n * 84; l = (17 + 13 * math.sin((i + .6) / n * math.pi)) * (1.25 if i % 3 == 1 else .85); w = 43 / n
        S.pointe(A(q - w), A(q + w), A(q - 3, l), z + 5 + i % 2, 'creme', spec=.5, dz=4)
        S.tube([(*A(q - w * .8, 1), 1.9 * k), (*A(q, 5), 2.5 * k), (*A(q + w * .8, 1), 1.9 * k)], z + 8, 'encre', spec=.5)


def couture(S, pts, n):
    """Une cicatrice recousue au gros fil."""
    P = [F(*p) for p in pts]; S.ligne(P, 'encre', .12, None, 1.3)
    from hd_giga_sculpt import _lisse
    L = _lisse([(*p, 0) for p in P], 8)
    for i in range(n):
        j = min(len(L) - 2, int((i + .5) / n * (len(L) - 1))); (x, y, _), (u, v, _) = L[j], L[j + 1]; d = math.hypot(u - x, v - y) or 1; px, py = -(v - y) / d * 6, (u - x) / d * 6
        S.ligne([(x - px, y - py), (x + px + 1, y + py + 1)], 'encre', .16, None, 1.1)


def dessin(sans=()):
    S = neuf(sans, TOILE2); k = R / 100; S.volants = {'Bras proche', 'Borne'}
    S.calque = 'Queue'; caoutchouc(S, [(-14, 112, 6), (-60, 126, 5), (-104, 100, 4.4), (-112, 56, 4), (-86, 40, 3.6), (-78, 60, 3), (-90, 68, 2.4)], -80)
    S.calque = 'Oreille lointaine'; oreille(S, *F(46, -112), R * .5, -22, -40)
    S.calque = 'Oreille proche'; oreille(S, *F(-66, -92), R * .56, -12, 200, 1)
    S.calque = 'Bras lointain'; caoutchouc(S, [(108, 92, 10), (164, 124, 9.5), (222, 128, 9), (246, 108, 8.5)], -70); gant(S, 262, 88, 1.4, -60, -48, .5)
    S.calque = 'Jambe lointaine'; caoutchouc(S, [(104, 126, 11), (124, 148, 10), (122, 170, 9)], -60); soulier(S, 130, 175, 1.1, -50)
    S.calque = 'Jambe proche'; caoutchouc(S, [(38, 132, 12), (22, 152, 11), (32, 170, 10)], -20); soulier(S, 40, 175, 1.25, -8)
    S.calque = 'Fond'
    S.boule(*F(0, 12), R * .66, R * .74, -30, 'gueule', ang=ANG, dz=6, dt=lambda u, v: -1.5 + 2.4 * clamp(1 - math.hypot(u - F(-6, 10)[0], v - F(-6, 10)[1]) / (R * .6)))
    for u, v, q in ((44, -4, 1), (54, 22, .8)):            # les fantômes avalés : il n'en reste que les yeux
        X, Y = F(u, v)
        for d in (-6, 6): S.disque_lum(X + d * q, Y, 5 * q, 6.6 * q, -16, 'creme', .9); S.disque_lum(X + d * q - 1.4, Y + 1, 2.6 * q, 3.4 * q, -15, 'encre', .05)
    S.calque = 'Langue'
    S.tube([(*F(-14, 40), 20 * k), (*F(22, 38), 22 * k), (*F(58, 58), 19 * k), (*F(86, 82), 12 * k), (*F(98, 104), 6 * k)], -14, 'langue', spec=.8)
    S.ton([F(-6, 34), F(26, 32), F(58, 52), F(84, 78)], -2, 1.8)
    for u, v in ((14, 28), (34, 34), (50, 42), (28, 46), (46, 56)): S.disque_lum(*F(u, v), 1.7, 1.4, 20, 'langue', .92)
    S.calque = 'Gorge'; lueur(S, *F(8, 6), 21 * k, -2)
    S.calque = 'Machoire'; boule(S, en_bas, 0); crocs(S, BAS, 1, 9, R * .5)
    # une pièce du vieux short à carreaux, rapportée sous le menton
    Q = [F(*p) for p in ((-22, 62), (14, 70), (10, 96), (-24, 90))]; S.plaque(Q, 74, 'gris', biseau=2.5, relief=lambda u, v: (0, 0, -1.6 if (u + v * .1) % 11 < 1.7 or (v - u * .1) % 10 < 1.7 else 0))
    for a, b in (((-26, 68), (-18, 69)), ((-28, 78), (-19, 79)), ((-14, 58), (-13, 67)), ((0, 61), (-1, 70)), ((18, 76), (9, 75)), ((16, 86), (8, 85))): S.ligne([F(*a), F(*b)], 'encre', .12, None, 1.2)
    S.calque = 'Tete'; boule(S, en_haut, .6); crocs(S, -HAUT, -1, 9, R * .5)
    couture(S, [(-52, -84), (-64, -56), (-60, -30), (-72, -8)], 8); couture(S, [(8, -98), (2, -88), (6, -78)], 3)
    S.boule(*F(87, -47), 10 * k, 8.4 * k, 90, 'encre', dz=7, spec=1)   # la truffe
    S.calque = 'Borne'
    S.plaque([F(*p) for p in ((-78, 2), (-34, -8), (-27, 40), (-72, 50))], 84, 'gris', biseau=6, spec=.4)
    S.flamme([F(*p) for p in ((-72, 8), (-39, .5), (-34, 28), (-68, 36))], 90, 'encre', lambda u, v: .17 if int(v) % 3 else .05); alien(S, *F(-53, 18), 4.3, 'or', .72, 96, -17)
    for u, v in ((-62, 41), (-52, 39)): S.boule(*F(u, v), 3, 3, 92, 'or', dz=2, dt=lambda a, b: 1)
    S.boule(*F(-38, 34), 3.4, 3.4, 92, 'encre', dz=3, spec=1)
    S.calque = 'Yeux'
    for (u, v, w, h, q) in ((-14, -52, 16, 26, 1), (28, -61, 11.5, 20, .82)):
        X, Y = F(u, v); S.boule(X, Y, w * k * 1.15, h * k * 1.12, R * .62, 'encre', ang=ANG, dz=4, spec=.3)
        S.disque_lum(*F(u + 2, v + 5), 8 * k * q, 9.4 * k * q, R * .62 + 9, 'or', lambda a, b, c=F(u + 2, v + 5), r=9 * k * q: clamp(.78 - .4 * math.hypot(a - c[0], b - c[1]) / r, .3, .8)); S.disque_lum(*F(u + 2.5, v + 5.5), 2.8 * k * q, 3.8 * k * q, R * .62 + 10, 'encre', .02)
        S.disque_lum(*F(u - 5, v - 11), 3 * k * q, 4.4 * k * q, R * .62 + 10, 'creme', 1)
    for p in ([(-42, -86), (-20, -82), (6, -66)], [(48, -88), (34, -86), (17, -72)]): S.tube([(*F(*p[0]), 3 * k), (*F(*p[1]), 6.4 * k), (*F(*p[2]), 3.4 * k)], R * .7, 'encre', spec=.5)
    S.calque = 'Bras proche'; caoutchouc(S, [(-22, 74, 11.5), (-62, 98, 10.5), (-86, 62, 10), (-78, 26, 9.5)], 100); gant(S, -76, 0, 1.6, 110, -82, .45, -1)
    return S.rendu()
