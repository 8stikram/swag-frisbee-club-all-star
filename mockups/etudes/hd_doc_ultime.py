# -*- coding: utf-8 -*-
# DR MARIEGGBOULER, FORME ULTIME (ch. 9) : le kit commun aux 3 propositions du ROBOT-RENNE.
# Demande du joueur : « robot géant pour sûr », « robot renne qui tire des canons de pilules ».
# Ce qui doit rester LUI : le petit renne au chapeau rose et au nez bleu, la coque blanche en œuf, le
# plateau d'opération jaune au patient rose, les trois couleurs de pilules (rouge, jaune, bleu).
import math, random
from hd_giga_sculpt import Sculpt, clamp
RAMPES = {
    'blanc': ['#1c2030', '#383f58', '#5c6684', '#8690ac', '#adb6ca', '#cfd6e2', '#e9eef4', '#ffffff'],
    'acier': ['#05060a', '#0e1119', '#1a1f2c', '#2a3244', '#414c62', '#616e86', '#8f9cb0', '#d2dae4'],
    'rose': ['#2e0a22', '#5a1440', '#8e2462', '#c03c86', '#e65ea4', '#f98cc0', '#ffb8d8', '#ffe6f2'],
    'or': ['#2e1406', '#5a2e08', '#8e520c', '#c07c14', '#e6a824', '#fbcd44', '#ffe684', '#fff8d0'],
    'rouge': ['#26040a', '#520a14', '#8a141e', '#c42830', '#ee4440', '#ff7860', '#ffb49c', '#fff0e6'],
    'bleu': ['#061024', '#0e2450', '#184486', '#2a70bc', '#48a0e4', '#7cc8fa', '#b4e6ff', '#f0fbff'],
    'poil': ['#1e0c08', '#40200e', '#6a3a18', '#945626', '#ba7a3c', '#d8a262', '#f0cc98', '#fff0d4'],
}
BAY = ((0, .5), (.75, .25))


def neuf(sans=(), toile=(520, 420, 230, 200)):
    S = Sculpt(*toile, RAMPES); S.sans = set(sans); S.brillant = {'blanc': .5, 'acier': .5, 'or': .4, 'rouge': .6, 'bleu': .7, 'rose': .3}
    return S


def h2(u, v): h = math.sin(int(u) * 12.9 + int(v) * 78.2) * 43758.5; return h - math.floor(h)


def use(u, v):
    """La peinture usée : grain, rayures en biais, coulures sales."""
    h = h2(u, v); return (0, 0, -.7 if h < .035 else .6 if h > .975 else (-.9 if (u * .8 + v * 1.4) % 37 < .9 and h < .7 else -.5 if h2(u, 3) > .93 and h < .6 else 0))


def rivets(S, pts, z, mat='acier', r=1.7):
    for x, y in pts: S.boule(x, y, r, r, z, mat, dz=2, spec=.9)


def capsule(S, a, b, r, z, m1, m2):
    """Une gélule en deux couleurs, avec sa jointure et son reflet."""
    c = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); L = math.hypot(b[0] - a[0], b[1] - a[1]) or 1; n = (-(b[1] - a[1]) / L, (b[0] - a[0]) / L); s = 1 if n[1] < 0 else -1
    S.tube([(*a, r), (*c, r)], z, m1, dz=r, spec=.7); S.tube([(*c, r * .94), (*b, r * .94)], z - .5, m2, dz=r, spec=.7)
    S.ton([(c[0] + n[0] * r, c[1] + n[1] * r), (c[0] - n[0] * r, c[1] - n[1] * r)], -2.4, 1)
    k = .5 * r * s; S.ton([(a[0] + n[0] * k, a[1] + n[1] * k), (b[0] + n[0] * k, b[1] + n[1] * k)], 2.2, max(1, r * .16))


def canon(S, x, y, ang, L, r, z, mat='blanc', pil=('rouge', 'blanc'), anneaux=3):
    """Un canon à pilules : culasse carrée, tube cerclé, bouche ouverte vue de trois quarts, la gélule prête à partir."""
    a = math.radians(ang); c, s = math.cos(a), math.sin(a); P = lambda d, h=0: (x + c * d - s * h, y + s * d + c * h)
    S.plaque([P(-r * .9, -r * .7), P(-r * .5, -r * 1.12), P(L * .26, -r * 1.12), P(L * .26, r * 1.12), P(-r * .5, r * 1.12), P(-r * .9, r * .7)], z + 2, 'acier', biseau=r * .8, relief=use)
    S.tube([(*P(L * .24), r * .9), (*P(L * .86), r * .84)], z, mat, dz=r, bout=False, relief=use)
    S.plaque([P(L * .8, -r * .92), P(L * .98, -r * 1.2), P(L * .98, r * 1.2), P(L * .8, r * .92)], z + 3, 'acier', biseau=r * .7, relief=use)
    for i in range(anneaux):
        d = L * (.36 + .15 * i); S.tube([(*P(d + r * .16 * (1 - (h / r) ** 2), h), max(1.3, r * .1)) for h in (-r * .92, -r * .5, 0, r * .5, r * .92)], z + r * .9, 'or', spec=.8)
    S.ton([P(L * .28, -r * .5), P(L * .78, -r * .45)], 1.8, max(1, r * .14))
    if r > 9: rivets(S, [P(d, h * r * .8) for d in (0, L * .18) for h in (-1, 1)], z + r * .8, 'blanc', max(1.4, r * .1))
    m = P(L); S.disque_lum(*m, r * .56, r * 1.24, z + r * 1.1, 'or', lambda u, v: clamp(.62 - .3 * ((u - m[0]) * -s + (v - m[1]) * c) / r, .2, .9), ang)
    S.disque_lum(*m, r * .4, r * .98, z + r * 1.15, 'acier', lambda u, v: .04, ang)
    if pil: q = P(L + r * .55); S.tube([(*P(L + r * .06), r * .66), (*q, r * .66)], z + r * 1.25, pil[0], dz=r * .7, spec=.8); S.ton([P(L + r * .1, -r * .3), P(L + r * .8, -r * .3)], 2, max(1, r * .12)); S.ton([P(L + r * .1, -r * .64), P(L + r * .1, r * .64)], -2, max(.8, r * .1))


def piston(S, a, b, r, z):
    m = (a[0] + (b[0] - a[0]) * .55, a[1] + (b[1] - a[1]) * .55); S.tube([(*a, r), (*m, r)], z, 'acier', dz=r); S.tube([(*m, r * .55), (*b, r * .55)], z - 1, 'blanc', dz=r * .6, spec=.9)


def rotule(S, x, y, r, z, coul='rouge'):
    S.boule(x, y, r, r, z, 'acier', dz=r * .7, relief=use); S.boule(x, y, r * .6, r * .6, z + r * .5, coul, dz=r * .3, spec=.9); rivets(S, [(x + math.cos(i * 1.047) * r * .8, y + math.sin(i * 1.047) * r * .8) for i in range(6)], z + r * .7, 'blanc', 1.3)


def bois(S, x, y, sg, k, z, canons=True, mat='acier'):
    """Les bois du renne : des tuyaux d'acier ; chaque andouiller finit en petit canon chargé."""
    P = lambda u, v: (x + sg * u * k, y + v * k); T = [P(0, 0), P(16, -16), P(36, -26), P(54, -48), P(58, -76)]
    S.tube([(*p, r * k) for p, r in zip(T, (7, 6.6, 6, 5, 4))], z, mat, anneaux=9, spec=.5, relief=use)
    for (u, v), (a, b), r, pil in (((16, -16), (10, -44), 3.8, ('bleu', 'blanc')), ((36, -26), (30, -58), 3.8, ('or', 'blanc')), ((44, -34), (74, -40), 3.8, ('rouge', 'blanc'))):
        p, q = P(u, v), P(a, b); S.tube([(*p, r * 1.2 * k), (*q, r * k)], z + 1, mat, anneaux=8)
        an = math.degrees(math.atan2(q[1] - p[1], q[0] - p[0]))
        if canons: canon(S, *q, an, 20 * k, 5.4 * k, z + 3, 'blanc', pil, 1)
        else: S.pointe((q[0] - 4 * k, q[1]), (q[0] + 4 * k, q[1]), (q[0] + math.cos(math.radians(an)) * 16 * k, q[1] + math.sin(math.radians(an)) * 16 * k), z + 2, mat)
    if canons: canon(S, *P(58, -76), -90 + sg * 6, 24 * k, 6.4 * k, z + 4, 'blanc', ('rouge', 'or'), 1)


def tete(S, x, y, k, z, ouvre=8, oeil='rouge'):
    """La tête de renne mécanique, tournée vers la droite : crâne blanc, museau d'acier, dents, nez-sirène."""
    P = lambda u, v: (x + u * k, y + v * k)
    S.tube([(*P(6, 12 + ouvre * .3), 11 * k), (*P(26, 18 + ouvre * .8), 9 * k), (*P(44, 16 + ouvre), 6.5 * k)], z - 3, 'acier', dz=9 * k, relief=use)            # mâchoire
    for i in range(6): a = P(17 + i * 5, 11 + ouvre * .75 + i * .2); S.pointe((a[0] - 2.4 * k, a[1] + 2), (a[0] + 2.4 * k, a[1] + 2), (a[0], a[1] - 6 * k), z + 1, 'blanc')
    S.boule(*P(0, -4), 23 * k, 21 * k, z, 'blanc', dz=18 * k, relief=use)
    S.tube([(*P(8, -2), 16 * k), (*P(28, 3), 13 * k), (*P(46, 3), 11 * k)], z + 4, 'blanc', dz=13 * k, relief=use)
    S.tube([(*P(12, 11), 4 * k), (*P(30, 13.6), 4 * k), (*P(50, 11), 3.6 * k)], z + 14 * k, 'acier', dz=4)                                                         # gencive
    for i in range(7): a = P(15 + i * 5, 13.4); S.pointe((a[0] - 2.4 * k, a[1]), (a[0] + 2.4 * k, a[1]), (a[0], a[1] + 7 * k), z + 15 * k, 'blanc')
    for u in (20, 33): S.ton([P(u, -13), P(u + 3, 0), P(u, 11)], -2.2, 1); S.ton([P(u + 1.4, -13), P(u + 4.4, 0), P(u + 1.4, 11)], 1, .7)
    S.plaque([P(-14, -21), P(10, -17), P(24, -8), P(20, -4), P(4, -9), P(-16, -11)], z + 20 * k, 'acier', biseau=4 * k, relief=use)                                 # l'arcade, en colère
    S.flamme([P(2, -8), P(19, -3), P(17, 2.6), P(5, 1)], z + 21 * k, 'acier', .05); S.flamme([P(5, -5.6), P(17, -2), P(15, 1.4), P(7, .2)], z + 22 * k, oeil, lambda u, v: clamp(1 - abs(u - P(11, 0)[0]) * .07 / k, .45, 1))
    S.disque_lum(*P(56, 0), 11 * k, 10.5 * k, z + 18 * k, 'rouge', lambda u, v: clamp(1.05 - math.hypot(u - P(53, -3)[0], v - P(53, -3)[1]) / (13 * k), .3, 1))      # le nez qui clignote
    S.plaque([P(-12, -16), P(-22, -30), P(-40, -31), P(-32, -20), P(-18, -9)], z + 6, 'poil', biseau=4 * k, relief=use); S.plaque([P(-17, -16), P(-24, -25), P(-34, -27), P(-27, -19)], z + 9, 'rose', biseau=2 * k)
    rivets(S, [P(-8, 8), P(-2, 12), P(-13, 1), P(40, -5), P(27, -8)], z + 20 * k); return P


def pilote(S, x, y, k, z, verre=True):
    """Le petit docteur aux commandes : chapeau rose à croix, nez bleu, sourire mauvais, sous la verrière."""
    P = lambda u, v: (x + u * k, y + v * k)
    if verre: S.boule(*P(0, -4), 27 * k, 29 * k, z - 8, 'bleu', dz=5, plat=.6, dt=lambda u, v: -2.6)
    S.boule(*P(0, 16), 13 * k, 9 * k, z, 'blanc', dz=6); S.boule(*P(1, 3), 12 * k, 11 * k, z + 3, 'poil', dz=9); S.boule(*P(5, 6), 9 * k, 7.4 * k, z + 8, 'poil', dz=6, dt=lambda u, v: 2)
    S.tube([(*P(-15, -4), 3 * k), (*P(0, -6.4), 3.6 * k), (*P(16, -4), 3 * k)], z + 14, 'rose', dz=4); S.tube([(*P(-1, -8), 10.6 * k), (*P(-1, -21), 11.6 * k)], z + 11, 'rose', dz=9, relief=use)
    for a, b in (((-5, -20), (5, -11)), ((5, -20), (-5, -11))): S.tube([(*P(*a), 1.5 * k), (*P(*b), 1.5 * k)], z + 23 * k, 'blanc')
    for u in (2, 9): S.flamme([P(u - 2.4, -1.4), P(u + 2.6, .4), P(u + 2.2, 4.4), P(u - 2, 4)], z + 18 * k, 'blanc', 1); S.flamme([P(u, .4), P(u + 2, 1), P(u + 1.8, 4), P(u, 3.8)], z + 19 * k, 'acier', .03)
    S.ligne([P(-2, -3), P(4, -.4)], 'acier', .05, None, 1.4); S.ligne([P(13, -3), P(8, -.4)], 'acier', .05, None, 1.4)
    S.boule(*P(7, 6.6), 3 * k, 2.6 * k, z + 19 * k, 'bleu', dz=3, spec=.9); S.ligne([P(0, 9.6), P(5, 12), P(11, 9.4)], 'acier', .06, None, 1.4)
    for sg in (-1, 1): S.tube([(*P(sg * 11, -14), 2 * k), (*P(sg * 20, -18), 1.7 * k), (*P(sg * 22, -25), 1.2 * k)], z + 2, 'poil')
    if verre:
        n = 28; S.tube([(*P(27 * math.cos(i * 2 * math.pi / n), -4 + 29 * math.sin(i * 2 * math.pi / n)), 2.4 * k) for i in range(n + 1)], z + 24 * k, 'acier', spec=.5)
        S.ligne([P(-20, 2), P(-19, -12), P(-11, -24)], 'blanc', 1, None, 1.8); S.ligne([P(-16, 6), P(-15.4, 0)], 'blanc', 1, None, 1.4)


def plateau(S, x, y, k, z):
    """Le plateau d'opération : cadre d'or, le patient rose, ses trous rouges et les organes qui en sortent."""
    P = lambda u, v: (x + u * k, y + v * k)
    S.plaque([P(-27, -33), P(27, -33), P(31, 0), P(25, 33), P(-25, 33), P(-31, 0)], z, 'acier', biseau=4 * k, relief=use); S.plaque([P(-23, -29), P(23, -29), P(27, 0), P(21, 29), P(-21, 29), P(-27, 0)], z + 4, 'or', biseau=3 * k, relief=use)
    for a, b in (((-7, -4), (-19, 4)), ((7, -4), (19, 6)), ((-5, 14), (-10, 26)), ((5, 14), (11, 26))): S.tube([(*P(*a), 4.2 * k), (*P(*b), 3.2 * k)], z + 9, 'rose', dz=4)
    S.boule(*P(0, 4), 10.5 * k, 14 * k, z + 11, 'rose', dz=8); S.boule(*P(0, -17), 9.4 * k, 9.6 * k, z + 13, 'rose', dz=8)
    for u, v, r in ((-3.4, -2, 3.6), (4, 5, 3), (-2, 12, 3.4)): S.disque_lum(*P(u, v), r * k + 1.4, r * k * .8 + 1.4, z + 21 * k, 'or', .55); S.disque_lum(*P(u, v), r * k, r * k * .8, z + 22 * k, 'rouge', .12)
    S.boule(*P(-3.6, -3.4), 2.6 * k, 2.6 * k, z + 23 * k, 'rouge', dz=3, spec=1); S.tube([(*P(2, 3.6), 1.3 * k), (*P(6.6, 6), 1.3 * k)], z + 23 * k, 'blanc')
    for u in (-3.4, 3.4): S.flamme([P(u - 1.6, -20), P(u + 1.6, -20), P(u + 1.4, -16.4), P(u - 1.4, -16.4)], z + 22 * k, 'acier', .05)
    S.disque_lum(*P(0, -12.4), 3 * k, 2.4 * k, z + 23 * k, 'rouge', .95); rivets(S, [P(u, v) for u, v in ((-23, -29), (23, -29), (-27, 0), (27, 0), (-21, 29), (21, 29))], z + 9, 'blanc')


def pince(S, x, y, ang, k, z, n=3):
    a = math.radians(ang); R = lambda d, h: (x + (math.cos(a) * d - math.sin(a) * h) * k, y + (math.sin(a) * d + math.cos(a) * h) * k); S.boule(x, y, 9 * k, 9 * k, z + 2, 'acier', dz=8, relief=use)
    for h in ((-1, 0, 1) if n == 3 else (-1, 1)): S.tube([(*R(4, h * 6), 5 * k), (*R(18, h * 15), 5.4 * k), (*R(34, h * 9), 4 * k)], z + (3 if h == 0 else 1), 'blanc', dz=5 * k, relief=use); b = R(30, h * 9); t = R(48, h * 1.5); S.pointe((b[0] - 3 * k, b[1] - 3 * k), (b[0] + 3 * k, b[1] + 3 * k), t, z + 4, 'acier'); S.boule(*R(18, h * 15), 3 * k, 3 * k, z + 9 * k, 'rouge', dz=2, spec=1)
