# -*- coding: utf-8 -*-
# RYLO ZORGETA, FORME ULTIME (ch. 9) : le kit commun aux 3 propositions.
# Demande : super-forme DORÉE + forme des TÉNÈBRES + QUATRE BRAS, plus grand, vraie pose du Final Flash.
# Ce qui doit rester LUI : la chevelure en flamme et sa pointe sur le front, les épaulières d'acier en
# ailes, la ceinture violette, le noir déchiré, les sabres rouges instables, dont un entre les dents.
import math, random
from hd_giga_sculpt import Sculpt, clamp, _lisse, courbe
RAMPES = {
    'peau': ['#2a0e12', '#5a2622', '#8e4a36', '#bc7250', '#dc9a72', '#f0be98', '#fcdcbe', '#fff4e4'],
    'noir': ['#040308', '#0c0a14', '#171424', '#262036', '#3a3250', '#584e74', '#8478a4', '#c4bce0'],
    'acier': ['#0e0e18', '#262838', '#444858', '#687080', '#929aaa', '#bcc4d0', '#e0e6ee', '#ffffff'],
    'violet': ['#0a0216', '#1e0836', '#3a1262', '#5c2094', '#8436c4', '#ac62e6', '#d49cfa', '#f6e6ff'],
    'or': ['#3a1602', '#743204', '#b05c08', '#de8c14', '#fab82a', '#ffda58', '#fff09c', '#fffdea'],
    'argent': ['#1c1a30', '#3c3a58', '#646484', '#8e90ae', '#b6bad0', '#d8dce8', '#f0f2f8', '#ffffff'],
    'feu': ['#28000a', '#640010', '#a80a18', '#e42026', '#ff4a42', '#ff8c7c', '#ffd0c4', '#ffffff'],
}


def neuf(sans=(), toile=(500, 400, 200, 170)):
    S = Sculpt(*toile, RAMPES); S.sans = set(sans); S.brillant = {'acier': .2, 'or': .25}; return S


def rep(x, y, k=1, ang=0, sg=1):
    a = math.radians(ang); c, s = math.cos(a), math.sin(a)
    return lambda u, v: (x + (u * sg * c - v * s) * k, y + (u * sg * s + v * c) * k)


def sabre(S, x, y, ang, L, z, k=1.0, graine=1):
    """Un sabre laser instable : la garde en croix, la lame rouge qui crache, le cœur blanc."""
    a = math.radians(ang); c, s = math.cos(a), math.sin(a); R = random.Random(graine)
    F = lambda u, v: (x + u * c - v * s, y + u * s + v * c)
    n = max(6, int(L / 9)); h, b = [], []
    for i in range(n + 1):
        t = i / n; w = 5.6 * k * (1 - .25 * t) * (1 if i < n else .2)
        h.append(F(12 * k + (L - 12 * k) * t, -w - (R.random() * 4.6 * k if i % 2 else 0))); b.append(F(12 * k + (L - 12 * k) * t, w + (R.random() * 4.6 * k if i % 2 == 0 and i else 0)))
    ax = lambda u, v: abs(-(u - x) * s + (v - y) * c)
    S.flamme(h + b[::-1], z, 'feu', lambda u, v: clamp(1.08 - .62 * max(0, ax(u, v) - 1.7 * k) / (4.4 * k), .28, 1), True)
    for sg in (-1, 1): S.flamme([F(6 * k, sg * 3 * k), F(12 * k, sg * 3 * k), F(10 * k, sg * 17 * k)], z - 1, 'feu', lambda u, v: .8)
    S.tube([(*F(-15 * k, 0), 3.6 * k), (*F(8 * k, 0), 4.2 * k)], z + 1, 'acier', anneaux=5, spec=.7)
    S.tube([(*F(7 * k, -6.5 * k), 2.8 * k), (*F(7 * k, 6.5 * k), 2.8 * k)], z + 3, 'acier', spec=.8)


def poing(S, x, y, k, z, ang=0, mat='noir'):
    """Un poing serré (gant ou peau), les quatre phalanges vers l'avant."""
    F = rep(x, y, k, ang)
    S.boule(*F(0, 0), 10 * k, 9.4 * k, z + 6, mat, ang=ang, dz=8 * k)
    for i in range(4): S.tube([(*F(7, -7 + i * 4.7), 3.1 * k), (*F(10.5, -6.4 + i * 4.3), 3.2 * k), (*F(5, -5 + i * 4), 2.8 * k)], z + 11 + i, mat, spec=.25)
    S.tube([(*F(-3, 7), 3.6 * k), (*F(5, 8.6), 3.4 * k), (*F(9, 5), 2.7 * k)], z + 17, mat, spec=.25)


def main(S, x, y, k, z, ang=0, mat='peau', sg=1, griffe=False):
    """Une main ouverte, doigts écartés, paume en avant."""
    F = rep(x, y, k, ang)
    for i, (u, v, a, l) in enumerate(((7, 6 * sg, 26 * sg, 13), (9, 2 * sg, 8 * sg, 16), (9, -3 * sg, -8 * sg, 16), (7, -7 * sg, -24 * sg, 13), (-1, 8 * sg, 66 * sg, 11))):
        b = math.radians(a); p, q = F(u, v), F(u + math.cos(b) * l * .6, v + math.sin(b) * l * .6); r = F(u + math.cos(b * .7) * l, v + math.sin(b * .7) * l)
        S.tube([(*p, 3.4 * k), (*q, 3.1 * k), (*r, (1 if griffe else 2.3) * k)], z + 3 + i, mat, spec=.3 if griffe else 0)
    S.boule(*F(1, 0), 9.6 * k, 9 * k, z + 5, mat, ang=ang, dz=7 * k)


def bras(S, e, c, m, z, k=1.0, mat='peau', garde='noir', orn='or', delt=True):
    """Un bras de lutteur : deltoïde, biceps, triceps, avant-bras gonflé, brassard."""
    L = math.hypot(c[0] - e[0], c[1] - e[1]) or 1; u = ((c[0] - e[0]) / L, (c[1] - e[1]) / L); n = (-u[1], u[0])
    P = lambda t, d=0: (e[0] + u[0] * L * t + n[0] * d * k, e[1] + u[1] * L * t + n[1] * d * k)
    S.tube([(*P(0), 11.5 * k), (*P(.5), 12 * k), (*P(1), 8.6 * k)], z, mat, dz=10 * k)
    S.tube([(*P(.24, -4), 6 * k), (*P(.55, -5.4), 8.4 * k), (*P(.92, -2), 4.6 * k)], z + 5, mat, dz=8 * k)
    if delt: S.boule(*P(.06), 14 * k, 12.5 * k, z + 6, mat, ang=math.degrees(math.atan2(u[1], u[0])), dz=11 * k)
    L2 = math.hypot(m[0] - c[0], m[1] - c[1]) or 1; w = ((m[0] - c[0]) / L2, (m[1] - c[1]) / L2); q = (-w[1], w[0])
    Q = lambda t, d=0: (c[0] + w[0] * L2 * t + q[0] * d * k, c[1] + w[1] * L2 * t + q[1] * d * k)
    S.tube([(*Q(-.04), 8.4 * k), (*Q(.3), 11.2 * k), (*Q(.68), 8.6 * k), (*Q(1), 6.4 * k)], z + 8, mat, dz=9 * k)
    S.ton([Q(.05, 2), Q(.4, 3), Q(.8, 1)], -1.1, 1)
    if garde:
        S.tube([(*Q(.36), 11.6 * k), (*Q(.62), 10 * k), (*Q(.96), 8.6 * k)], z + 11, garde, dz=10 * k, bout=False, spec=.4)
        for t, r in ((.36, 12), (.95, 9.2)): S.tube([(*Q(t, d), 2.1 * k) for d in (-r, -r * .5, 0, r * .5, r)], z + 21 * k, orn, spec=.8)
    return Q


def torse(S, x, y, k, z, mat='peau'):
    """Le buste : trapèzes, pectoraux, dentelés, abdominaux (la lumière vient d'en haut à gauche)."""
    F = rep(x, y, k)
    S.plaque([F(*p) for p in ((-40, -8), (-22, -20), (22, -20), (40, -8), (36, 22), (24, 50), (20, 72), (-20, 72), (-24, 50), (-36, 22))], z - 8, mat, biseau=12 * k)
    for sg in (-1, 1):
        S.tube([(*F(sg * 6, -24), 7 * k), (*F(sg * 22, -17), 8 * k), (*F(sg * 36, -8), 7 * k)], z - 2, mat, dz=8 * k)
        S.boule(*F(sg * 28, 28), 12 * k, 24 * k, z - 2, mat, ang=sg * 12, dz=9 * k)
        S.boule(*F(sg * 17 + 1, 5), 20 * k, 15.5 * k, z + 5, mat, ang=sg * -9, dz=11 * k, plat=.58)
        for i in range(3): S.boule(*F(sg * (26 - i * 2), 26 + i * 8), 6.4 * k, 3.6 * k, z + 6, mat, ang=sg * -34, dz=4 * k)
        for i in range(4): S.plaque([F(sg * a, 21 + i * 12 + b) for a, b in ((1, 1.6), (13 - i * .7, 0), (15 - i, 5), (13.4 - i, 10.6), (1, 11.4))], z + 5 - i * .6, mat, biseau=4.4 * k, bombe=(sg * .16, .02))
    S.ton([F(1, -6), F(1, 12), F(0, 40), F(0, 72)], -1.7, 1.1)
    for sg in (-1, 1): S.ton([F(sg * 4, 19), F(sg * 18, 21), F(sg * 34, 13)], -1.6, 1.2)
    return F


def jambe(S, h, g, p, z, k=1.0, mat='noir', botte='acier', sg=1, orn='or'):
    """Une jambe : pantalon à plis, genouillère, botte d'acier à pointe relevée."""
    S.tube([(*h, 18 * k), ((h[0] + g[0]) / 2 + sg * 2, (h[1] + g[1]) / 2, 18.5 * k), (*g, 12.5 * k)], z, mat, dz=14 * k,
           relief=lambda u, v: (0, 0, -1.1 if (v * .8 + u * .55 * sg) % 15 < 2.4 else 0))
    S.tube([(*g, 11.5 * k), ((g[0] * .55 + p[0] * .45) - sg * 2, g[1] * .55 + p[1] * .45, 14 * k), (p[0], p[1] - 12 * k, 9.5 * k)], z + 2, botte, dz=12 * k, spec=.15, dt=lambda u, v: -1.0)
    S.boule(p[0] + 7 * k, p[1] - 6 * k, 19 * k, 8.5 * k, z + 8, botte, dz=10 * k, spec=.25, coupe=lambda u, v: v < p[1], dt=lambda u, v: -.8)
    S.pointe((p[0] + 20 * k, p[1] - 11 * k), (p[0] + 22 * k, p[1] - 1), (p[0] + 37 * k, p[1] - 7 * k), z + 9, botte)
    for t in (.3, .55, .78):
        a = (g[0] + (p[0] - g[0]) * t - sg * 2, g[1] + (p[1] - g[1]) * t); S.ton([(a[0] - 14 * k, a[1] - 3 * k), (a[0], a[1] + 2 * k), (a[0] + 14 * k, a[1] - 3 * k)], -2.2, 1); S.ton([(a[0] - 14 * k, a[1] - k), (a[0], a[1] + 4 * k), (a[0] + 14 * k, a[1] - k)], 1, .7)
    S.boule(*g, 11.5 * k, 12.5 * k, z + 16, botte, dz=8 * k, spec=.4, dt=lambda u, v: -.6)
    S.pointe((g[0] - 7 * k, g[1] - 5 * k), (g[0] + 7 * k, g[1] - 5 * k), (g[0] + sg * 5, g[1] - 27 * k), z + 18, botte)
    S.tube([(g[0] - 11 * k, g[1] + 12 * k, 2.2 * k), (g[0], g[1] + 15 * k, 2.6 * k), (g[0] + 11 * k, g[1] + 12 * k, 2.2 * k)], z + 20, orn, spec=.8)


def meche(S, P, r, z, mat, clair=True):
    """Une mèche en flamme : épaisse à la racine, pointe effilée, un reflet le long."""
    n = len(P) - 1; S.tube([(p[0], p[1], max(.6, r * (1 - (i / n) ** 1.5))) for i, p in enumerate(P)], z, mat, dz=r * .8, spec=.2)
    if clair: S.ton([(p[0] - r * .3, p[1]) for p in P[:-1]], 1.1, .9); S.ton([(p[0] + r * .5, p[1]) for p in P[:-1]], -1.0, .9)


def tete(S, x, y, k, z, oeil='or', cheveux='or', sab=True, masque=0, long_=0, sabang=-6, sabL=74):
    """La tête de Rylo, tournée vers la droite : menton carré, regard noir, sabre entre les dents."""
    F = rep(x, y, k)
    S.plaque([F(*p) for p in ((-13, 6), (10, 12), (9, 23), (17, 33), (4, 37), (-10, 36), (-24, 31), (-14, 22))], z - 19, 'peau', biseau=7 * k, dt=lambda u, v: -2.4 * clamp(1 - ((v - y) / k - 17) / 13))
    S.ton([F(8, 19), F(4, 28), F(-1, 35)], -1.5, 1.2); S.ton([F(-9, 20), F(-5, 29), F(-3, 35)], -1.2, 1)
    S.boule(*F(0, -5), 17 * k, 18 * k, z, 'peau', dz=14 * k)
    S.plaque([F(*p) for p in ((-14, -4), (-12, 9), (-3, 19), (6, 21), (13, 15), (17, 4), (16, -8))], z + 9, 'peau', biseau=6 * k, bombe=(-.08, .05))
    S.boule(*F(-14.5, 3), 3.6 * k, 5.4 * k, z + 14, 'peau', dz=3); S.ton([F(-14, 1), F(-14, 5)], -2, .8)
    S.ton([F(-8, 8), F(-4, 14), F(2, 17)], -1.2, 1.2); S.ton([F(9.5, 1), F(12, 7), F(9, 8.6)], -1.7, .8); S.ton([F(15, 5), F(14, 12), F(9, 18)], -1.3, 1)
    if masque:      # les ténèbres mangent la moitié du visage
        for i, m in enumerate(S.M):
            if m == 'peau' and S.Z[i] > z - 3:
                X, Y = (i % S.W - S.ox - x) / k, (i // S.W - S.oy - y) / k
                if Y < 24 and X < masque - 2 + 3.2 * math.sin(Y * .55) + 1.4 * math.sin(Y * 1.7): S.M[i] = 'noir'
        S.ligne([F(masque - 3, -14), F(masque - 6, -4), F(masque - 1, 4), F(masque - 6, 13)], 'violet', .72, None, .9)
    for sg, P, br in ((-1, ((-7, -3), (4, 2.6), (3, 5.6), (-4, 4.4)), ((-10, -9), (5.6, 1.6), (5.4, -3.2))), (1, ((9, 2.6), (15.6, -2), (15, 3.4), (10.4, 5.4)), ((18, -8), (8.2, 1.6), (8.6, -3.2)))):
        S.flamme([F(u * 1.04, v + (.9 if v > 2 else -.9)) for u, v in P], z + 24, 'noir', .03); S.flamme([F(*p) for p in P], z + 25, oeil, .98)
        cx = sum(p[0] for p in P) / 4 + .8; S.disque_lum(*F(cx, 2.4), 1.8 * k, 2.2 * k, z + 26, 'feu' if oeil != 'feu' else 'noir', .3)
        S.plaque([F(*p) for p in br], z + 27, cheveux if cheveux != 'argent' else 'noir', biseau=1.6 * k, dt=lambda u, v: -2.4)
    S.ton([F(6.6, -4), F(7.2, 0)], -2.2, .8)
    if sab:
        S.plaque([F(*p) for p in ((0, 10), (13, 8), (14, 14), (2, 16))], z + 26, 'noir', biseau=1)
        for i in range(5): S.flamme([F(1.4 + i * 2.5, 10.6 - i * .35), F(3.4 + i * 2.5, 10.3 - i * .35), F(3.4 + i * 2.5, 12.6 - i * .35), F(1.4 + i * 2.5, 12.9 - i * .35)], z + 28, 'argent', .92)
        a = F(20, 12); S.calque = 'Sabre dents'; sabre(S, *a, sabang, sabL, z + 30, .82 * k, 5); S.calque = 'Tete'
    else:
        S.flamme([F(*p) for p in ((1, 10), (13, 8), (12, 14), (4, 15.4))], z + 26, 'noir', .02)
        for i in range(4): S.flamme([F(2.4 + i * 2.6, 9.9 - i * .4), F(4.4 + i * 2.6, 9.6 - i * .4), F(4.2 + i * 2.6, 11.6 - i * .4), F(2.6 + i * 2.6, 11.9 - i * .4)], z + 28, 'argent', .95)
    return F


def flamme_cheveux(S, x, y, k, z, mat='or', h=1.0, pointes=None):
    """La chevelure en flamme : une couronne de grandes mèches qui montent, la pointe sur le front."""
    F = rep(x, y, k)
    S.boule(*F(-3, -14), 18.5 * k, 14 * k, z + 8, mat, ang=-8, dz=10 * k, coupe=lambda u, v: (v - y) / k < -9 + abs((u - x) / k - 7) * -.75 + 3 or (u - x) / k < -11)
    for i, (u, v, a, l, r, dz) in enumerate((
            (-15, -4, -158, 26, 7, 2), (-15, -12, -140, 40, 8.5, 6), (13, -14, -28, 26, 6.5, 4), (12, -17, -46, 40, 8, 7), (-12, -18, -122, 54, 10, 10),
            (8, -20, -62, 56, 9.5, 12), (-5, -20, -104, 66, 11, 14), (3, -20, -82, 70, 11, 18), (-10, -12, -132, 34, 7.5, 20), (9, -13, -56, 36, 7, 21), (-1, -13, -96, 44, 8, 24))):
        a = math.radians(a); l *= h; w = .16 * (1 if math.cos(a) < 0 else -1)
        P = [(u, v), (u + math.cos(a) * l * .4 - math.sin(a) * l * w, v + math.sin(a) * l * .4), (u + math.cos(a) * l * .75 - math.sin(a) * l * w * .8, v + math.sin(a) * l * .78), (u + math.cos(a) * l * .92, v + math.sin(a) * l * 1.06)]
        meche(S, [F(*p) for p in P], r * k, z + dz, (pointes or {}).get(i, mat))
    S.pointe(F(-3, -14), F(13, -14), F(7, -4), z + 26, mat, sombre=0)


def epauliere(S, x, y, k, z, sg, mat='acier', orn='violet', n=3):
    """L'épaulière en aile : des lames d'acier superposées qui montent."""
    for i in range(n):
        a = math.radians(-14 - i * 24); L = (44 + i * 5) * k; w = (12 - i) * k; c, s = math.cos(a) * sg, math.sin(a); p = (-s, c)
        P = [(x + p[0] * w, y + p[1] * w), (x + c * L * .6 + p[0] * w, y + s * L * .6 + p[1] * w), (x + c * L, y + s * L), (x + c * L * .55 - p[0] * w, y + s * L * .55 - p[1] * w), (x - p[0] * w, y - p[1] * w)]
        S.plaque(P, z + i * 4, mat, biseau=4 * k, spec=.6, bombe=(-.1, -.12)); S.ligne([(x + c * L * .2, y + s * L * .2), (x + c * L * .86, y + s * L * .86)], orn, .62, None, .9 * k)
    S.boule(x, y, 17 * k, 15 * k, z + 13, mat, dz=11 * k, spec=.7); S.boule(x, y, 6.4 * k, 6.4 * k, z + 25 * k, orn, dz=4, spec=1, amb=.3)
    S.tube([(x + math.cos(t) * 16.5 * k, y + math.sin(t) * 14.5 * k, 1.9 * k) for t in [i * math.pi / 9 for i in range(19)]], z + 15, 'or', spec=.7)


def ceinture(S, F, z, k=1):
    """La ceinture violette, son nœud, les deux pans qui volent."""
    S.tube([(*F(-23, 74), 6 * k), (*F(0, 79), 7 * k), (*F(23, 74), 6 * k)], z, 'violet', dz=6, relief=lambda u, v: (0, 0, -1 if int(v * 1.1) % 5 == 0 else 0))
    for P, d, g in ((((-10, 78, 5), (-22, 98, 8), (-20, 120, 9), (-33, 138, 8)), 5, 3), (((-6, 80, 5), (-6, 104, 8), (-15, 122, 9), (-10, 144, 8)), 8, 6)): lambeau(S, [(*F(u, v), r * k) for u, v, r in P], z - 2 + d, 'violet', 3, g, 'or')
    S.boule(*F(-8, 78), 7.4 * k, 6.6 * k, z + 12, 'violet', dz=6)


def lambeau(S, P, z, mat='noir', dent=7, graine=2, bord='violet'):
    """Un pan de tissu déchiré : P = [(x, y, demi-largeur)] du haut vers le bas."""
    R = random.Random(graine); Q = _lisse([(p[0], p[1], p[2]) for p in P], 8); g, d = [], []
    for i, (x, y, w) in enumerate(Q):
        a = Q[min(i + 1, len(Q) - 1)]; b = Q[max(i - 1, 0)]; L = math.hypot(a[0] - b[0], a[1] - b[1]) or 1; n = (-(a[1] - b[1]) / L, (a[0] - b[0]) / L); f = i / len(Q)
        e = (R.random() * dent * f) if i % 2 else 0
        g.append((x - n[0] * (w - e), y - n[1] * (w - e))); d.append((x + n[0] * (w - e), y + n[1] * (w - e)))
    (x, y, w), (x2, y2, _) = Q[-1], Q[-3]; L = math.hypot(x - x2, y - y2) or 1; u = ((x - x2) / L, (y - y2) / L); n = (-u[1], u[0])
    fr = clamp(w / 12, .25, 1)
    bas = [(x + n[0] * w * (1 - 2 * i / 8) * -1 + u[0] * fr * (R.random() * 8 + 14 if i % 2 else -3), y + n[1] * w * (1 - 2 * i / 8) * -1 + u[1] * fr * (R.random() * 8 + 14 if i % 2 else -3)) for i in range(1, 8)]
    S.plaque(g + bas + d[::-1], z, mat, biseau=4, relief=lambda u_, v_: (.42 * math.sin(u_ * .34 + v_ * .1), 0, 0)); S.ligne(g, bord, .5, None, 1); S.ligne(d, bord, .42, None, 1)


BAY = ((0, .67), (1, .33))


def langues(S, L, z, mat, base=.75):
    """L'aura : des langues en goutte, la base ronde, la pointe qui se tord, un dégradé du cœur au bord."""
    for i, (x, y, a, l, w) in enumerate(L):
        a = math.radians(a); c, s = math.cos(a), math.sin(a); n = (-s, c); o = 1 if i % 2 else -1; g, d = [], []; ax = []
        for q in range(15):
            t = q / 14; r = w * (math.sin(min(1, t * 2.6 + .12) * math.pi / 2)) * (1 - t ** 1.7); dv = o * w * .55 * math.sin(t * 5.2) * t
            X, Y = x + c * l * t + n[0] * dv, y + s * l * t + n[1] * dv; ax.append((X, Y, max(r, .8))); g.append((X + n[0] * r, Y + n[1] * r)); d.append((X - n[0] * r, Y - n[1] * r))
        def nv(u, v, x=x, y=y, c=c, s=s, l=l, w=w, o=o, n=n):
            t = clamp(((u - x) * c + (v - y) * s) / l); r = max(1, w * math.sin(min(1, t * 2.6 + .12) * math.pi / 2) * (1 - t ** 1.7))
            e = abs((u - x) * n[0] + (v - y) * n[1] - o * w * .55 * math.sin(t * 5.2) * t) / r
            return clamp(base + .26 - .5 * t ** 1.3 - .4 * e ** 1.6 + .05 * (BAY[int(v) & 1][int(u) & 1] - .5), .1, 1)
        S.flamme(g + d[::-1], z + (i % 4) * .5, mat, nv)


def eclairs(S, L, z, mat='or', niv=.95):
    for P, e in L: S.ligne(P, mat, niv - .25, z, e * 1.9); S.ligne(P, mat, niv, z + 1, e)


def aile_ombre(S, x, y, sg, k, z, os, L):
    """Une aile de ténèbres : l'os griffu, la voile en lambeaux de fumée, le bord violet."""
    F = lambda p: (x + sg * p[0] * k, y + p[1] * k); O = [F(p) for p in os]
    for i, (a, l) in enumerate(L):
        t = i / (len(L) - 1); q = t * (len(O) - 1); j = min(int(q), len(O) - 2); f = q - j; b = (O[j][0] + (O[j + 1][0] - O[j][0]) * f, O[j][1] + (O[j + 1][1] - O[j][1]) * f)
        a = math.radians(a); c, s = math.cos(a) * sg, math.sin(a); n = (-s, c); w = 15 * k; l *= k
        P = [(b[0] + n[0] * w, b[1] + n[1] * w), (b[0] + c * l * .55 + n[0] * w * .9, b[1] + s * l * .55 + n[1] * w * .9), (b[0] + c * l, b[1] + s * l), (b[0] + c * l * .6 - n[0] * w * .7, b[1] + s * l * .6 - n[1] * w * .7), (b[0] - n[0] * w, b[1] - n[1] * w)]
        S.plaque(courbe(P, 4), z + i, 'noir', biseau=5 * k, dt=lambda u, v, b=b, c=c, s=s, l=l: 1.8 * clamp(((u - b[0]) * c + (v - b[1]) * s) / l - .35)); S.ligne([P[1], P[2]], 'violet', .66, None, 1.1); S.ligne([P[2], P[3]], 'violet', .5, None, 1)
    S.tube([(*p, r * k) for p, r in zip(O, [9, 8, 7, 5.5, 3][:len(O)])], z + 22, 'noir', spec=.5, anneaux=9); p, q = O[-1], O[-2]
    S.pointe((p[0] - 5 * k, p[1]), (p[0] + 5 * k, p[1]), (p[0] + (p[0] - q[0]) * .55, p[1] + (p[1] - q[1]) * .55 - 6), z + 23, 'violet')


def soleil(S, x, y, r, z, mat='or'):
    """La boule du Final Flash : cœur blanc, couronne, éclats en croix."""
    for i in range(12):
        a = i * math.pi / 6 + .15; l = r * (2.3 if i % 3 == 0 else 1.55); S.flamme([(x + math.cos(a + .16) * r * .8, y + math.sin(a + .16) * r * .8), (x + math.cos(a) * l, y + math.sin(a) * l), (x + math.cos(a - .16) * r * .8, y + math.sin(a - .16) * r * .8)], z - 1, mat, .72)
    S.disque_lum(x, y, r * 1.18, r * 1.18, z, mat, .6); S.disque_lum(x, y, r, r, z + 1, mat, lambda u, v: clamp(1.25 - .5 * math.hypot(u - x, v - y) / r, .7, 1))
