# -*- coding: utf-8 -*-
# JINGLE, FORME ULTIME (ch. 5) : le kit commun aux 3 propositions.
# Ce qui doit rester LUI : la cloche à la place de la tête, l'écharpe rouge et
# verte, l'acier, les culottes bouffantes rouges, les souliers à bout d'or.
# Ce qui change : la chaîne violette du Croupier, l'or qui noircit, la taille.
import math, random
from hd_giga_sculpt import Sculpt, clamp, _norm, _lisse, courbe
TOILE = (340, 312, 72, 104)
RAMPES = {
    'or': ['#2a1206', '#4e2408', '#7c420c', '#ab6a12', '#d6951c', '#f2bd34', '#ffe070', '#fffbd0'],
    'noir': ['#05030a', '#0c0914', '#15111f', '#201a2e', '#302842', '#443a5c', '#665884', '#c4b2e8'],
    'acier': ['#10131f', '#222a3c', '#3b465d', '#5b6a83', '#8493aa', '#b0bdce', '#d9e2ec', '#ffffff'],
    'rouge': ['#1e040c', '#3e0812', '#650e1a', '#8f1822', '#b8262a', '#d94436', '#f07050', '#ffb48c'],
    'vert': ['#04140e', '#0a2a1a', '#124426', '#1c6232', '#2c8440', '#4aa650', '#80c86c', '#c4eca0'],
    'gant': ['#0a0c20', '#161c3e', '#252f5e', '#384882', '#5067a6', '#7590c8', '#a6bee6', '#e0ecff'],
    'poil': ['#2e2844', '#56506e', '#827e9c', '#a8a8c0', '#c8ccdc', '#e2e6ee', '#f6f8fa', '#ffffff'],
    'chaine': ['#0e0424', '#220a48', '#3c1474', '#5e26a4', '#8440d0', '#ac6cf0', '#d4a4ff', '#f8e8ff'],
    'feu': ['#3a0410', '#7a0a14', '#c01e16', '#f0501c', '#ff8c2c', '#ffc44c', '#fff08c', '#fffff0'],
    'lum': ['#2a0a50', '#5a1ea0', '#8c3ce0', '#b870ff', '#dca8ff', '#f4dcff', '#ffffff', '#ffffff'],
    'vide': ['#050208', '#0c0614', '#180c22', '#281432', '#3c1e44', '#54305a', '#70486e', '#906888'],
}


def neuf(sans=(), toile=TOILE):
    S = Sculpt(*toile, RAMPES); S.sans = set(sans)
    S.brillant = {'or': .55, 'noir': .6, 'acier': .5, 'chaine': .5, 'gant': .3}
    return S


def tour(S, a, b, prof, z, mat, curv=.06, dz=None, dt=None, spec=0.0, amb=None, trou=None):
    """Un volume tourné (cloche, jambière, canon d'avant-bras) de a vers b ;
    prof = [(s, rayon)] ; curv : l'arrondi des bandes (vue plongeante > 0)."""
    S.nouveau()
    ax, ay = b[0] - a[0], b[1] - a[1]; L = math.hypot(ax, ay); ux, uy = ax / L, ay / L; qx, qy = -uy, ux
    w = max(r for _, r in prof); dz = w * .8 if dz is None else dz; o = (spec, amb); m = w + L * abs(curv) + 2

    def ray(s):
        for (s1, r1), (s2, r2) in zip(prof, prof[1:]):
            if s <= s2:
                k = (s - s1) / max(1e-6, s2 - s1); k = k * k * (3 - 2 * k); return r1 + (r2 - r1) * k
        return prof[-1][1]
    for X, Y, u, v in S._box(min(a[0], b[0]) - m, min(a[1], b[1]) - m, max(a[0], b[0]) + m, max(a[1], b[1]) + m):
        s = ((u - a[0]) * ux + (v - a[1]) * uy) / L; t = (u - a[0]) * qx + (v - a[1]) * qy
        if abs(t) > w: continue
        r0 = ray(clamp(s))                                            # l'arrondi suit le rayon d'ici : pas de bords dentelés
        s -= curv * math.sqrt(max(0, 1 - (t / max(r0, 1)) ** 2)) * r0 / w
        if s < 0 or s > 1: continue
        r = ray(s)
        if r <= 0 or abs(t) > r: continue
        q = t / r
        if trou and trou(s, q): continue
        p = -(ray(min(1, s + .03)) - ray(max(0, s - .03))) / (.06 * L); p = clamp(p, -1.1, 1.1)
        nz = math.sqrt(1 - q * q)
        S._put(X, Y, z + dz * nz, _norm(qx * q + ux * p * .8, qy * q + uy * p * .8, nz + .05), mat, None, dt(s, q) if dt else 0.0, o)


CLOCHE = [(0, .0), (.05, .30), (.14, .47), (.34, .56), (.62, .64), (.80, .76), (.92, .95), (1, 1)]


def cloche(S, x, y, w, h, z, mat='or', ang=0, curv=.07, frise=True, trou=None, anneau=True, bande=None):
    """La cloche : anneau, épaule, robe, deux filets, le bord évasé."""
    a = math.radians(ang); d = (-math.sin(a), math.cos(a))
    A, B = (x, y), (x + d[0] * h, y + d[1] * h)

    def dt(s, q):
        e = 0.0
        for c in ((.17, .20, .72, .885) if frise else (.885,)):
            if abs(s - c) < .7 / h + .006: e -= 2.2
            elif 0 < s - c < 2.2 / h + .008: e += .9
        if frise and .74 < s < .87:                                   # la frise d'étoiles, entre deux filets
            f = (math.asin(clamp(q, -1, 1)) * 5.2 + 40) % 1.0
            if abs(f - .5) + abs(s - .805) * 9 < .34: e += 1.6
        return e
    if anneau:
        r = w * .17
        S.tube([(A[0] + math.cos(t) * r - d[0] * (r * .55 - curv * h * .3), A[1] + math.sin(t) * r - d[1] * (r * .55 - curv * h * .3), max(1.6, w * .05)) for t in [i * math.pi / 6 for i in range(13)]],
               z - 2, mat, spec=.6)
    tour(S, A, B, [(s, r * w) for s, r in CLOCHE], z, mat, curv, dt=dt, trou=trou)
    return B


def gueule_cloche(S, x, y, w, k, z, mat='or'):
    """L'intérieur d'une cloche vue par en dessous : le bord, puis le noir."""
    S.boule(x, y, w, w * k, z, mat, dz=2, spec=.4); S.boule(x, y, w * .86, w * k * .8, z + 3, 'vide', dz=-3, amb=.02)


def felure(S, pts, z=None, branches=(), mat='lum'):
    for p in (pts, *branches):
        S.ligne(p, mat, .35, ep=.7); S.ligne([(a + .9, b) for a, b in p], mat, .35)
        S.ligne(p, mat, .95)


def chaine(S, pts, z, k=1.0, mat='chaine', dz=0.0):
    """Des maillons : un de face (l'anneau), un de profil (la barre)."""
    P = _lisse([(p[0], p[1], 0) for p in pts], 24); pas = 7.6 * k; acc = pas; n = 0
    for i in range(1, len(P)):
        (x1, y1, _), (x2, y2, _) = P[i - 1], P[i]; acc += math.hypot(x2 - x1, y2 - y1)
        if acc < pas: continue
        acc = 0; a = math.atan2(y2 - y1, x2 - x1); c, s = math.cos(a), math.sin(a); zz = z + dz * i / len(P)
        if n % 2 == 0:
            S.tube([(x2 + math.cos(t) * 6.4 * k * c - math.sin(t) * 4.2 * k * s, y2 + math.cos(t) * 6.4 * k * s + math.sin(t) * 4.2 * k * c, 1.9 * k)
                    for t in [j * math.pi / 5 for j in range(11)]], zz, mat, spec=.5)
        else:
            S.tube([(x2 - c * 5.6 * k, y2 - s * 5.6 * k, 2.1 * k), (x2 + c * 5.6 * k, y2 + s * 5.6 * k, 2.1 * k)], zz + 2, mat, spec=.5)
        n += 1


def drap(S, P, z, mat, axe=0, pas=13, fort=.6, bout=None):
    """Un tissu à plis (manteau, cape, pan) : les plis suivent la chute."""
    c, s = math.cos(math.radians(axe)), math.sin(math.radians(axe))

    def r(u, v):
        t = (u * c + v * s) / pas; w = math.sin(t * 2 * math.pi + math.sin(v / 21) * .9)
        return c * w * fort, s * w * fort, (-1.2 if w * w > .95 and math.cos(t * 2 * math.pi) < 0 else 0)
    S.plaque(P, z, mat, biseau=3, relief=r)


def fourrure(S, pts, z, r=7, graine=1):
    rd = random.Random(graine); P = _lisse([(p[0], p[1], 0) for p in pts], 5)
    S.tube([(x, y, r) for x, y, _ in P], z, 'poil', dz=r * .8)
    for i, (x, y, _) in enumerate(P):
        for sg in (-1, 1):
            a = rd.uniform(0, 6.28); q = r * .75
            S.pointe((x + math.cos(a) * q - 2.4, y + math.sin(a) * q), (x + math.cos(a) * q + 2.4, y + math.sin(a) * q + 1), (x + math.cos(a) * r * 1.45, y + math.sin(a) * r * 1.45 + 2), z + 2, 'poil', spec=0)


def echarpe(S, pts, z, r=8, pas=11, dz=None):
    """L'écharpe rouge et verte : des bandes, des mailles."""
    P = _lisse([(p[0], p[1], (p[2] if len(p) > 2 else r)) for p in pts], 8); L = 0; seg = [P[0]]; k = 0
    for a, b in zip(P, P[1:]):
        L += math.hypot(b[0] - a[0], b[1] - a[1]); seg.append(b)
        if L >= pas or b is P[-1]:
            S.tube(seg, z, 'rouge' if k % 2 == 0 else 'vert', dz=dz, relief=lambda u, v: (0, 0, -1.0 if int(u + v) % 4 == 0 else 0))
            seg = [b]; L = 0; k += 1


def frange(S, x, y, ang, z, n=5, h=9, w=16):
    a = math.radians(ang); c, s = math.cos(a), math.sin(a)
    for i in range(n):
        o = (i - (n - 1) / 2) * w / n
        S.tube([(x + c * o, y + s * o, 1.7), (x + c * o * 1.2 - s * h, y + s * o * 1.2 + c * h, 1.1)], z, 'rouge' if i % 2 else 'vert')


def jambe(S, h, g, p, z, k=1.0, metal='acier', orn='or', sens=1):
    """Culotte bouffante, genouillère, jambière, soulier à bout d'or relevé."""
    S.boule((h[0] + g[0]) / 2, (h[1] + g[1]) / 2 - 2, 21 * k, abs(g[1] - h[1]) * .62 + 5, z, 'rouge', ang=(h[0] - g[0]) * .8, dz=17 * k,
            relief=lambda u, v: (math.sin(u / 3.6 + v / 26) * .55, 0, -1 if math.sin(u / 3.6 + v / 26) > .93 else 0))
    tour(S, (g[0], g[1] - 2), (p[0], p[1] - 6), [(0, 14 * k), (.35, 15.5 * k), (.8, 10.5 * k), (1, 12 * k)], z + 4, metal, .08,
         dt=lambda s, q: (-2 if abs(q - .05 * sens) < .06 else 0) + (-2 if abs(s - .5) < .02 or abs(s - .75) < .02 else 0))
    S.tube([(g[0] - 15 * k, g[1] - 1, 3.4 * k), (g[0], g[1] + 4, 3.8 * k), (g[0] + 15 * k, g[1] - 1, 3.4 * k)], z + 12, orn, spec=.6)
    S.boule(g[0] + sens * 2, g[1] - 2, 9.5 * k, 10 * k, z + 13, metal, dz=8)
    S.pointe((g[0] - 5 * k, g[1] - 6), (g[0] + 7 * k, g[1] - 6), (g[0] + sens * 3, g[1] - 21 * k), z + 14, orn)
    S.boule(p[0] + sens * 7 * k, p[1] - 5 * k, 20 * k, 8 * k, z + 8, 'noir', dz=8)
    S.tube([(p[0] + sens * 12 * k, p[1] - 5 * k, 8 * k), (p[0] + sens * 27 * k, p[1] - 5 * k, 5.5 * k), (p[0] + sens * 37 * k, p[1] - 13 * k, 3 * k), (p[0] + sens * 34 * k, p[1] - 20 * k, 1.8 * k)], z + 11, orn, spec=.6)


def bras(S, e, c, m, z, k=1.0, metal='acier', orn='or', r=13):
    """Bras de mailles, coudière à pointe, canon d'avant-bras évasé."""
    S.tube([(e[0], e[1], r * k), ((e[0] + c[0]) / 2, (e[1] + c[1]) / 2, r * 1.05 * k), (c[0], c[1], r * .8 * k)], z, 'noir', dz=r * .8,
           relief=lambda u, v: (0, 0, -1.2 if (int(u) + int(v) * 2) % 5 == 0 else 0))
    tour(S, c, m, [(0, r * .85 * k), (.3, r * 1.2 * k), (.75, r * 1.05 * k), (.9, r * 1.4 * k), (1, r * 1.5 * k)], z + 5, metal, .06,
         dt=lambda s, q: -2.2 if abs(s - .22) < .025 or abs(s - .84) < .025 else (.8 if .86 < s < .92 else 0))
    a = math.atan2(c[1] - (e[1] + m[1]) / 2, c[0] - (e[0] + m[0]) / 2); dx, dy = math.cos(a), math.sin(a)
    S.boule(c[0], c[1], r * .95 * k, r * .95 * k, z + 14, metal, dz=8)
    S.pointe((c[0] - dy * 7 * k, c[1] + dx * 7 * k), (c[0] + dy * 7 * k, c[1] - dx * 7 * k), (c[0] + dx * 24 * k, c[1] + dy * 24 * k), z + 12, orn)


def poing(S, x, y, k, z, ang=0, mat='gant', orn='or', ouvert=False):
    """Le gantelet : dos en plaque, quatre doigts repliés (ou ouverts), le pouce."""
    a = math.radians(ang); F = lambda u, v: (x + (u * math.cos(a) - v * math.sin(a)) * k, y + (u * math.sin(a) + v * math.cos(a)) * k)
    S.boule(*F(0, 0), 15 * k, 13 * k, z, mat, ang=ang, dz=10 * k)
    if ouvert:
        for i, (u, L) in enumerate(((-11, 17), (-4, 22), (4, 22), (11, 17))):
            S.tube([(*F(u, 8), 4.4 * k), (*F(u * 1.5, 8 + L * .55), 3.8 * k), (*F(u * 1.35, 8 + L), 2.2 * k)], z + 5, mat, spec=.3)
            S.boule(*F(u * 1.05, 10), 4 * k, 3.4 * k, z + 9, orn, dz=3)
        S.tube([(*F(-13, 0), 4.6 * k), (*F(-22, 5), 4 * k), (*F(-25, 13), 2.2 * k)], z + 6, mat, spec=.3)
    else:
        for i, u in enumerate((-10.5, -3.5, 3.5, 10.5)):
            S.tube([(*F(u, 4), 4.6 * k), (*F(u * 1.02, 12), 4.4 * k), (*F(u, 17), 3.4 * k)], z + 6, mat, spec=.3)
            S.boule(*F(u, 5), 3.8 * k, 3.4 * k, z + 11, orn, dz=3)
        S.tube([(*F(-14, 3), 4.6 * k), (*F(-8, 14), 4.4 * k), (*F(1, 15), 3.2 * k)], z + 13, mat, spec=.3)


def epauliere(S, x, y, w, h, z, mat, ang, orn='or', pics=True):
    """Une demi-cloche en épaulière, trois lames qui se recouvrent."""
    a = math.radians(ang); d = (-math.sin(a), math.cos(a))
    for i in (2, 1, 0):
        # une calotte lisse, puis deux lames courtes dessous, chacune bordée d'un jonc
        o, W = i * h * .27, w * (.86 + .07 * i); A = (x + d[0] * o, y + d[1] * o); B = (A[0] + d[0] * h * .8, A[1] + d[1] * h * .8)
        tour(S, A, B, [(0, W * .2), (.18, W * .66), (.45, W * .92), (.8, W), (1, W * .98)], z - i * 4, mat, .2, dz=w * .6)
        S.tube([(B[0] + d[1] * W * t + d[0] * h * .16 * math.sqrt(1 - t * t), B[1] - d[0] * W * t + d[1] * h * .16 * math.sqrt(1 - t * t), 2) for t in (-.98, -.8, -.5, 0, .5, .8, .98)], z - i * 4 + w * .45, orn, spec=.6)
    if pics:
        for o in (-32, 0, 32):
            a = math.radians(ang - 90 + o); b = (x + math.cos(a) * -4 + math.cos(math.radians(ang + 90)) * h * .2, y + math.sin(math.radians(ang + 90)) * h * .2)
            q = (-math.sin(a) * w * .13, math.cos(a) * w * .13); L = w * (.95 if o == 0 else .75)
            S.pointe((b[0] - q[0] + math.cos(a) * w * .3, b[1] - q[1] + math.sin(a) * w * .3), (b[0] + q[0] + math.cos(a) * w * .3, b[1] + q[1] + math.sin(a) * w * .3), (b[0] + math.cos(a) * (L + w * .1), b[1] + math.sin(a) * (L + w * .1)), z + 4, orn)


def flammes(S, P, z, n, h, graine, mat='feu', base=.35):
    """Des langues de feu en S le long d'un trait, le cœur clair."""
    r = random.Random(graine); Q = _lisse([(p[0], p[1], 0) for p in P], 10)
    for i in range(n):
        x, y, _ = Q[int((i + .5) / n * (len(Q) - 1))]; H = h * r.uniform(.6, 1.25); w = h * r.uniform(.16, .26); s = r.choice((-1, 1)) * h * .16
        L = lambda k: courbe([(x - w * k, y), (x - w * .8 * k + s, y - H * .4 * k), (x - s * .6, y - H * .75 * k), (x + s, y - H * k), (x + w * .35 * k + s * .2, y - H * .55 * k), (x + w * k + s * .5, y - H * .25 * k), (x + w * k, y)], 4)
        S.flamme(L(1), z, mat, base); S.flamme(L(.68), z + .5, mat, base + .27); S.flamme(L(.38), z + 1, mat, base + .5)


def yeux(S, x, y, k, z, ec=11, mat='feu', ang=0):
    """Deux fentes dans la cloche : le noir, puis la braise."""
    for sg, w in ((-1, 1), (1, .85)):
        cx = x + sg * ec * k; P = [(cx - 7 * k * w, y - (4 if sg < 0 else 0) * k), (cx + 7 * k * w, y - (0 if sg < 0 else 4) * k), (cx + 5 * k * w, y + 4 * k), (cx - 5 * k * w, y + 4 * k)]
        S.plaque([(a + (a - cx) * .35, b + (b - y) * .45) for a, b in P], z, 'vide', biseau=1)
        S.flamme(P, z + 3, mat, lambda u, v, cx=cx: clamp(1 - abs(u - cx) / (8 * k)) * .45 + .5)


def houx(S, x, y, k, z):
    for a in (-160, -20, -90):
        t = math.radians(a); c, s = math.cos(t), math.sin(t)
        S.plaque([(x, y), (x + (c * 6 - s * 5) * k, y + (s * 6 + c * 5) * k), (x + (c * 11 - s * 2) * k, y + (s * 11 + c * 2) * k), (x + c * 20 * k, y + s * 20 * k), (x + (c * 11 + s * 5) * k, y + (s * 11 - c * 5) * k), (x + (c * 5 + s * 4) * k, y + (s * 5 - c * 4) * k)], z, 'vert', biseau=3 * k, spec=.4)
    for dx, dy in ((-4, 0), (4, 1), (0, -5)): S.boule(x + dx * k, y + dy * k, 4 * k, 4 * k, z + 5, 'rouge', spec=.9)


def flocon(S, x, y, r, z, mat='or', n=6, niveau=.75):
    for i in range(n):
        a = i * 2 * math.pi / n - math.pi / 2; c, s = math.cos(a), math.sin(a)
        S.ligne([(x, y), (x + c * r, y + s * r)], mat, niveau, z); S.ligne([(x + .8, y + .5), (x + c * r + .8, y + s * r + .5)], mat, niveau - .2, z)
        for d in (.55, .8):
            for g in (-1, 1):
                b = a + g * .85; S.ligne([(x + c * r * d, y + s * r * d), (x + c * r * d + math.cos(b) * r * .22, y + s * r * d + math.sin(b) * r * .22)], mat, niveau, z)
