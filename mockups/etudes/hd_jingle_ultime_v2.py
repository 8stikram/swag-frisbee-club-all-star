# -*- coding: utf-8 -*-
# L'ARCHANGE DU CARILLON, v2 (« améliore à fond, trouve de vraies inspis »).
#  - Safer Sephiroth : des ailes à la place des jambes, l'anneau penché ;
#  - anges de Bayonetta : porcelaine blanche bordée d'or, joyaux turquoise ;
#  - séraphins : six ailes à trois rangées de plumes ;
#  - ophanim / rosaces de cathédrale : la roue, cassée du côté de la chaîne ;
#  - vraies cloches : la couronne d'anses en haut.
# Une seule idée : la moitié gauche est Noël (ivoire, or), la droite est au
# Croupier (noir, violet). La fêlure descend de la cloche jusqu'au plastron.
from hd_jingle_ultime import *
from hd_giga_sculpt import _lisse
from hd_jingle_ultime_c import sucre
NOM = "L'archange du carillon, v2"
TOILE = (424, 340, 110, 130)
RAMPES.update({
    'ivoire': ['#2c2440', '#574c6c', '#8a7f98', '#b7adb9', '#dbd2cf', '#f2ebdd', '#fdf9ee', '#ffffff'],
    'bronze': ['#0a0616', '#1b1232', '#2e2152', '#463573', '#634f95', '#8a74bc', '#baa6e4', '#f0e6ff'],
    'turq': ['#022028', '#04404a', '#08686e', '#12958f', '#2cc4b0', '#6ce6cc', '#bcfae6', '#ffffff'],
})
CX = 102


def plume(S, x, y, ang, L, w, z, mat, bout, plie=.12, sg=1, dech=0):
    """Une plume : lame courbe, le tuyau clair, le bout coloré ; dech : entailles."""
    a = math.radians(ang); c, s = math.cos(a) * sg, math.sin(a); px, py = -s * sg, c * sg
    ax = lambda t: (x + c * L * t + px * plie * L * t * t * 1.0, y + s * L * t + py * plie * L * t * t)
    lar = lambda t: w * (.5 + .5 * math.sin(min(1, t * 1.25) * math.pi / 2)) * (1 if t < .72 else max(0, 1 - ((t - .72) / .28) ** 1.8))
    T = [i / 12 for i in range(13)]; g, d = [], []
    for i, t in enumerate(T):
        X, Y = ax(t); W = lar(t)
        e = .45 if dech and i in (7, 10) else 1
        g.append((X - px * W, Y - py * W)); d.append((X + px * W * e, Y + py * W * e))
    S.plaque(g + d[::-1], z, mat, biseau=max(2, w * .55), bombe=(-.12, -.1), spec=.12,
             relief=lambda u, v: (0, 0, -.7 if ((u - x) * c + (v - y) * s + abs((u - x) * px + (v - y) * py) * 1.3) % 6 < 1 else 0),
             dt=lambda u, v: -.5 - 1.1 * clamp(1 - ((u - x) * c + (v - y) * s) / (L * .45)))
    S.plaque([p for p in g[9:]] + [q for q in d[9:][::-1]], z + .6, bout, biseau=2, spec=.5)
    S.ton([ax(.05), ax(.5), ax(.9)], 1.4)


def aile(S, os, sg, z, mat, bout, metal, prim, sec, cov, dech=False):
    """Une aile : grandes plumes, moyennes, couvertures, puis l'os cuirassé."""
    P = _lisse([(CX + sg * x, y, r) for x, y, r in os], 10)
    for k, (n, t0, t1, a0, a1, L0, L1, w) in enumerate((prim, sec, cov)):
        for i in range(n):                                          # du corps vers le bout : le bout passe devant
            q = i / (n - 1); t = t1 + (t0 - t1) * q; x, y, _ = P[int(t * (len(P) - 1))]
            L = (L1 + (L0 - L1) * q) * (1 + .12 * math.sin(q * math.pi))
            if dech and (i * 7 + k * 3) % 5 == 0: L *= .8
            plume(S, x, y, a1 + (a0 - a1) * q, L, w, z + k * 7 + i * .75, mat, bout, .1, sg, dech and i % 3 == 1)
    S.tube(P, z + 24, metal, anneaux=len(os) * 3, spec=.6)
    x, y, r = P[-1]; x2, y2, _ = P[-4]; a = math.atan2(y - y2, x - x2)
    S.pointe((x - math.sin(a) * r * 1.3, y + math.cos(a) * r * 1.3), (x + math.sin(a) * r * 1.3, y - math.cos(a) * r * 1.3), (x + math.cos(a) * 20, y + math.sin(a) * 20 - 5), z + 25, metal)


def anneau_plat(S, cx, cy, rx, ry, e, z, mat, de=0, a=360, ang=0, prof=0):
    """Un cercle vu de biais (arc de `de` à `a` degrés) ; prof : l'avant sort."""
    c, s = math.cos(math.radians(ang)), math.sin(math.radians(ang)); n = max(4, int((a - de) / 10))
    pts = [(math.cos(t) * rx, math.sin(t) * ry, math.sin(t)) for t in [math.radians(de + (a - de) * i / n) for i in range(n + 1)]]
    for p, q in zip(pts, pts[1:]):
        S.tube([(cx + p[0] * c - p[1] * s, cy + p[0] * s + p[1] * c, e), (cx + q[0] * c - q[1] * s, cy + q[0] * s + q[1] * c, e)], z + prof * p[2], mat, spec=.6)
    S.g += 1


def rosace(S, cx, cy, R):
    """La roue de cathédrale : jante double, lobes gothiques, cassée à droite."""
    for i in range(12):
        a = -90 + i * 30; t = math.radians(a); c, s = math.cos(t), math.sin(t); noir = c > .05
        casse = i in (2, 4); o = 11 if casse else 0; m = 'noir' if noir else 'or'
        x, y = cx + c * o, cy + s * o
        P = [(x + math.cos(math.radians(b)) * r, y + math.sin(math.radians(b)) * r) for r, L in ((R, range(a - 14, a + 15, 4)), (R - 9, range(a + 14, a - 15, -4))) for b in L]
        S.plaque(P, -96 + (3 if casse else 0), m, biseau=3, spec=.6)
        S.pointe((x + c * R - s * 4.5, y + s * R + c * 4.5), (x + c * R + s * 4.5, y + s * R - c * 4.5), (x + c * (R + (20 if i % 3 == 0 else 11)), y + s * (R + (20 if i % 3 == 0 else 11))), -95, 'chaine' if noir else 'or')
        S.boule(x + c * (R - 4.5), y + s * (R - 4.5), 3, 3, -90, 'chaine' if noir else 'turq', spec=.9, amb=.3)
        if casse: continue
        S.tube([(cx + c * 14, cy + s * 14, 1.6), (cx + c * (R - 10), cy + s * (R - 10), 2)], -99, m, spec=.5)                     # le rayon
        b = t + math.pi / 12; q = R - 19                                                                                     # le lobe entre deux rayons
        S.tube([(cx + math.cos(b) * q + math.cos(u) * 8.5, cy + math.sin(b) * q + math.sin(u) * 8.5, 1.5) for u in [k * math.pi / 5 for k in range(11)]], -98, m, spec=.5)


def bicolore(S, d0, avant, cote):
    """Repeint en noir tout ce qui a été posé en or/ivoire depuis le groupe d0, à droite de la fêlure."""
    for i, m in enumerate(S.M):
        if S.G[i] > d0 and m in avant:
            X, Y = i % S.W - S.ox, i // S.W - S.oy
            if cote(Y) < X: S.M[i] = avant[m]


def bras2(S, e, c, m, z, k, metal, orn, r=11):
    """Le bras en porcelaine : biceps galbé, coudière en éventail, canon à deux lames."""
    S.tube([(e[0], e[1], r * .95 * k), (e[0] * .5 + c[0] * .5, e[1] * .5 + c[1] * .5, r * k), (c[0], c[1], r * .7 * k)], z, 'noir', dz=r * .8)
    L = math.hypot(c[0] - e[0], c[1] - e[1]); u = ((c[0] - e[0]) / L, (c[1] - e[1]) / L)
    tour(S, (e[0] + u[0] * L * .25, e[1] + u[1] * L * .25), (e[0] + u[0] * L * .85, e[1] + u[1] * L * .85), [(0, r * .9 * k), (.4, r * 1.15 * k), (1, r * .8 * k)], z + 3, metal, .1)
    tour(S, c, m, [(0, r * .75 * k), (.3, r * 1.1 * k), (.8, r * .78 * k), (.88, r * 1.15 * k), (1, r * 1.35 * k)], z + 6, metal, .07, dt=lambda s, q: 0)
    L2_ = math.hypot(m[0] - c[0], m[1] - c[1]); v = ((m[0] - c[0]) / L2_, (m[1] - c[1]) / L2_)
    for t, w in ((.2, 1.05), (.86, 1.18)):
        x, y = c[0] + v[0] * L2_ * t, c[1] + v[1] * L2_ * t
        S.tube([(x - v[1] * r * w * q * k + v[0] * 2.5 * math.sqrt(1 - q * q), y + v[0] * r * w * q * k + v[1] * 2.5 * math.sqrt(1 - q * q), 1.9) for q in (-1, -.6, 0, .6, 1)], z + 17, orn, spec=.7)
    a = math.atan2(c[1] - (e[1] + m[1]) / 2, c[0] - (e[0] + m[0]) / 2)
    for o, L3 in ((-.55, 20), (.55, 20), (0, 30)):
        d = (math.cos(a + o), math.sin(a + o)); S.pointe((c[0] - d[1] * 5 * k, c[1] + d[0] * 5 * k), (c[0] + d[1] * 5 * k, c[1] - d[0] * 5 * k), (c[0] + d[0] * L3 * k, c[1] + d[1] * L3 * k), z + 13, orn)
    S.boule(c[0], c[1], r * .72 * k, r * .72 * k, z + 18, 'turq' if orn == 'or' else 'chaine', dz=5, spec=1, amb=.2)


def canne(S, a, b, z, orn):
    """Le sucre d'orge devenu épée : la crosse en garde, l'arête d'or, la pointe."""
    L = math.hypot(b[0] - a[0], b[1] - a[1]); u = ((b[0] - a[0]) / L, (b[1] - a[1]) / L); p = (-u[1], u[0])
    G = (a[0] + u[0] * 16, a[1] + u[1] * 16)
    sucre(S, G, b, 7.5, z)
    S.tube([(G[0] + u[0] * 6, G[1] + u[1] * 6, 1.3), (b[0] - u[0] * 26, b[1] - u[1] * 26, .8)], z + 8, orn, spec=.8)
    S.tube([(a[0] - u[0] * 14, a[1] - u[1] * 14, 3), (G[0], G[1], 3)], z - 1, 'noir')
    for sg, h in ((1, 21), (-1, 21)):
        S.tube([(G[0], G[1], 4.6), (G[0] + p[0] * sg * h * .6 + u[0] * 1, G[1] + p[1] * sg * h * .6 + u[1] * 1, 4), (G[0] + p[0] * sg * h + u[0] * 9, G[1] + p[1] * sg * h + u[1] * 9, 3), (G[0] + p[0] * sg * h * .8 + u[0] * 19, G[1] + p[1] * sg * h * .8 + u[1] * 19, 1)], z + 9, orn, spec=.7)
    S.boule(G[0], G[1], 5.5, 5.5, z + 13, 'turq' if orn == 'or' else 'chaine', dz=4, spec=1, amb=.25)
    S.boule(a[0] - u[0] * 17, a[1] - u[1] * 17, 5, 5, z + 4, orn, spec=.8)


def dessin(sans=()):
    S = neuf(sans, TOILE); S.brillant.update({'ivoire': .35, 'turq': .8}); X = lambda x, sg: CX + sg * x
    S.calque = 'Roue'
    rosace(S, CX, -20, 70)
    for sg, m, b, me, n in ((1, 'noir', 'chaine', 'noir', 'noires'), (-1, 'ivoire', 'or', 'or', 'blanches')):
        d = sg > 0
        S.calque = 'Ailes hautes ' + n
        aile(S, [(12, 46, 9), (40, 16, 9), (62, -26, 8), (92, -58, 6.5), (122, -70, 4)], sg, -78, m, b, me,
             (9, 1, .3, -32, 58, 74, 62, 8.5), (8, .92, .25, -18, 66, 50, 42, 7.5), (8, .85, .2, 0, 74, 28, 26, 6.5), d)
        S.calque = 'Ailes basses ' + n
        aile(S, [(10, 104, 8), (30, 112, 8), (46, 126, 6.5), (54, 140, 4)], sg, -66, m, b, me,
             (7, 1, .15, 42, 94, 62, 58, 8), (6, .85, .1, 50, 96, 42, 40, 7), (5, .7, .1, 58, 98, 24, 24, 6), d)
        S.calque = 'Ailes milieu ' + n
        aile(S, [(12, 62, 8), (42, 56, 8), (74, 46, 7), (104, 52, 4)], sg, -52, m, b, me,
             (8, 1, .3, 8, 74, 66, 48, 8), (7, .9, .25, 20, 80, 44, 34, 7), (7, .8, .2, 34, 86, 24, 22, 6), d)
    # la traîne : le tabard long, effilé, l'ourlet d'or, la chaîne et sa cloche
    S.calque = 'Traine'
    for sg in (-1, 1):
        drap(S, courbe([(X(8, sg), 92), (X(26, sg), 94), (X(34, sg), 118), (X(30, sg), 146), (X(22, sg), 176), (X(17, sg), 158), (X(10, sg), 168), (X(4, sg), 130), (X(8, sg), 92)], 4), -14, 'rouge', 6 * -sg, 11, .7)
        S.tube([(X(26, sg), 96, 1.6), (X(34, sg), 118, 1.8), (X(30, sg), 146, 1.6), (X(22, sg), 176, 1)], -8, 'or' if sg < 0 else 'chaine', spec=.6)
    drap(S, [(90, 94), (114, 94), (117, 130), (110, 166), (102, 192), (94, 166), (87, 130)], 2, 'vert', 0, 9, .5)
    S.tube([(90, 96, 1.7), (87, 130, 1.8), (94, 166, 1.7), (102, 192, 1.4), (110, 166, 1.7), (117, 130, 1.8), (114, 96, 1.7)], 8, 'or', spec=.6)
    flocon(S, 102, 124, 9, 12, 'or', 6, .85); flocon(S, 102, 148, 5, 12, 'or', 6, .8)
    chaine(S, [(68, 100), (80, 122), (102, 131), (126, 121), (138, 100)], 16, .95)
    S.calque = 'Echarpe haute'
    echarpe(S, [(122, 34, 6), (150, 8, 7), (176, 6, 8), (206, -8, 8), (232, 4, 7.5), (258, -6, 7)], -14, 7, 11); frange(S, 262, -8, -110, -12, 5, 11, 14)
    S.calque = 'Echarpe basse'
    echarpe(S, [(120, 40, 6), (138, 72, 7), (164, 98, 8), (194, 100, 8), (220, 118, 7.5), (250, 112, 7)], 0, 7, 11); frange(S, 254, 111, -80, 2, 5, 11, 14)
    S.calque = 'Epee lointaine'
    canne(S, (176, 26), (196, -112), 2, 'chaine')
    S.calque = 'Bras lointain'
    bras2(S, (136, 50), (168, 70), (175, 40), -6, 1.0, 'noir', 'chaine'); poing(S, 177, 26, .85, 18, 188, 'noir', 'chaine')
    # le corps : taille fine, abdominaux en lames, plastron de porcelaine fêlé
    S.calque = 'Corps'; d0 = S.g
    for i, y in enumerate((94, 87, 80, 73)): S.boule(102, y, 17 + i * 1.8, 7.5, -6 + i * 2, 'ivoire', dz=13)
    for y in (90, 83, 76): S.ton([(102, y - 3), (102, y + 2)], -2)
    S.boule(84, 54, 23, 21, 2, 'ivoire', ang=16, dz=16); S.boule(120, 54, 23, 21, 1.5, 'ivoire', ang=-16, dz=16)
    S.tube([(66, 66, 2), (84, 74, 2.4), (102, 70, 2.6), (120, 74, 2.4), (138, 66, 2)], 17, 'or', spec=.7)
    S.tube([(74, 38, 1.8), (86, 48, 2), (92, 58, 2)], 20, 'or', spec=.7); S.tube([(130, 38, 1.8), (118, 48, 2), (112, 58, 2)], 20, 'or', spec=.7)
    S.tube([(82, 96, 3.4), (102, 103, 4.2), (122, 96, 3.4)], 14, 'or', spec=.7)
    bicolore(S, d0, {'ivoire': 'noir', 'or': 'chaine'}, lambda y: 104 + math.sin(y / 5) * 2.5)
    felure(S, [(104, 40), (106, 48), (101, 52)]); felure(S, [(101, 68), (106, 76), (102, 84), (105, 94)])
    S.boule(102, 60, 10.5, 10.5, 24, 'or', dz=5, spec=.8); S.boule(102, 60, 7, 7, 30, 'turq', dz=5, spec=1, amb=.3)
    for i in range(8):
        a = i * math.pi / 4; c, s = math.cos(a), math.sin(a); S.pointe((102 + c * 9 - s * 3, 60 + s * 9 + c * 3), (102 + c * 9 + s * 3, 60 + s * 9 - c * 3), (102 + c * (18 if i % 2 == 0 else 14), 60 + s * (18 if i % 2 == 0 else 14)), 21, 'or' if c < .1 else 'chaine')
    S.boule(102, 102, 7, 7, 20, 'turq', dz=5, spec=1, amb=.25)
    S.calque = 'Epaules'
    for sg, m, o in ((1, 'noir', 'chaine'), (-1, 'ivoire', 'or')):
        # l'épaulière haute (Temperantia) : trois lames qui montent, une clochette
        for i, (dx, dy, L, w) in enumerate(((0, 10, 30, 13), (4, 2, 38, 13), (8, -6, 44, 12))):
            plume(S, X(24 + dx * .4, sg), 46 + dy * .8, -4 - i * 25, L, w, 12 + i * 4, m, o, -.1, sg)
        S.boule(X(35, sg), 42, 15, 14, 24, m, dz=11, spec=.4); S.tube([(X(35 + math.cos(t) * 15, sg), 42 + math.sin(t) * 14, 2) for t in [k * math.pi / 8 for k in range(17)]], 26, o, spec=.7)
        S.boule(X(35, sg), 42, 5.5, 5.5, 36, 'turq' if sg < 0 else 'chaine', dz=4, spec=1, amb=.3)
    S.calque = 'Tete'
    echarpe(S, [(80, 34), (90, 41), (104, 43), (118, 40), (127, 33)], 42, 7.5)
    d0 = S.g
    # la couronne d'anses (les vraies cloches en ont six), posée sur l'épaule de la cloche
    for x, h, w in ((90, 17, 8), (117, 17, 8), (103.5, 25, 9)):
        S.tube([(x - w * .7, -36, 3.4), (x - w, -38 - h * .6, 3), (x, -38 - h, 3.6), (x + w, -38 - h * .6, 3), (x + w * .7, -36, 3.4)], 40 + h * .3, 'or', spec=.7)
        S.boule(x, -38 - h, 3.4, 3.4, 52 + h * .3, 'or', spec=.9)
    cloche(S, 104, -44, 35, 76, 46, 'or', -3, .08, anneau=False)
    felb = lambda y: 113 + (y + 44) * .09 + math.sin(y * .55) * 2.6 + math.sin(y * .21) * 3
    bicolore(S, d0, {'or': 'bronze'}, felb)
    pts = [(felb(y) + .5, y) for y in range(-41, 36, 3)]
    felure(S, pts, branches=([(felb(-24), -24), (102, -20), (97, -26)], [(felb(8), 8), (120, 14), (127, 12)], [(felb(-10), -10), (124, -16)]))
    for sg, m in ((-1, 'feu'), (1, 'lum')):
        cx = 107 + sg * 12; k = 1.02 if sg < 0 else .92; F = lambda P: [(cx + sg * a * k, -4 + b * k) for a, b in P]
        S.plaque(F([(-9, 1), (10, -8), (9, 6), (-5, 7)]), 88, 'vide', biseau=1)
        S.flamme(F([(-6, 2), (8, -4.5), (7, 4), (-3, 5)]), 91, m, lambda u, v, cx=cx: clamp(1 - abs(u - cx) / 9) * .4 + .55)
        S.plaque(F([(-11, -1), (12, -13), (13, -8), (-9, 3)]), 94, 'or' if sg < 0 else 'noir', biseau=2, spec=.5)
    houx(S, 80, -22, .72, 88)
    # l'anneau penché, ses clochettes ; il passe derrière puis devant la couronne
    S.calque = 'Anneau'
    anneau_plat(S, 104, -88, 46, 11, 2.4, 52, 'or', 0, 360, -7, 20)
    for t in (15, 55, 90, 125, 165):
        a = math.radians(t); c, s = math.cos(math.radians(-7)), math.sin(math.radians(-7)); px, py = math.cos(a) * 46, math.sin(a) * 11
        cloche(S, 104 + px * c - py * s, -87 + px * s + py * c, 6.5, 13, 80, 'or' if t > 70 else 'noir', 0, frise=False)
    S.calque = 'Epee proche'
    canne(S, (36, 100), (-72, 176), 50, 'or')
    S.calque = 'Bras proche'
    bras2(S, (66, 52), (42, 76), (33, 94), 36, 1.12, 'ivoire', 'or'); poing(S, 31, 104, .98, 66, 36)
    return S.rendu(doux=(2, .4, ('acier', 'ivoire')))
