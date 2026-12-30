# -*- coding: utf-8 -*-
# BOMB-USOPRAT, FORME ULTIME (ch. 9) : le kit commun aux 3 propositions.
# Demande du joueur : « il devient l'ulti de Junkrat mais version Bob-omb ».
# Chaque perso de la fusion doit se lire :
#   JUNKRAT   : le pneu à pointes et son moyeu jaune, les cheveux en flammes, le sourire de fou, la jambe-ressort.
#   BOB-OMB   : la boule noire brillante, les yeux blancs tout droits, la clé dans le dos, la mèche.
#   USOPP     : le long nez, la fronde géante, la salopette, la bandoulière.
#   BOMBERMAN : la visière, les pompons roses, les gants, l'explosion en croix.
import math, random
from hd_giga_sculpt import Sculpt, clamp
RAMPES = {
    'noir': ['#04050c', '#0a0d1a', '#141a2e', '#222c48', '#364468', '#566890', '#8ea2c4', '#eaf4ff'],
    'gomme': ['#0a0808', '#151112', '#231d1e', '#352d2d', '#4b4140', '#665957', '#887a74', '#b8aaa0'],
    'acier': ['#0c0e16', '#1c2230', '#343c50', '#525c74', '#76829a', '#9eaabe', '#c8d2de', '#f6faff'],
    'or': ['#2c1404', '#582c06', '#8c500a', '#bc7a10', '#e2a61e', '#f8ca3c', '#ffe47c', '#fff8d0'],
    'feu': ['#4a0a06', '#8c1c08', '#d03e0c', '#f46a14', '#ff9a24', '#ffc63e', '#ffea82', '#fffbe0'],
    'peau': ['#2e100c', '#5c2618', '#8e4228', '#b8643e', '#d68a5e', '#ecb084', '#fad4ae', '#fff0dc'],
    'violet': ['#140a26', '#281848', '#3e2a6a', '#58408e', '#765cb0', '#9880d0', '#c0aeea', '#eee4ff'],
    'rose': ['#3a0a24', '#6c1644', '#a42a68', '#d44a90', '#f474b2', '#ff9ccc', '#ffc8e2', '#fff0f8'],
    'bois': ['#1e0e06', '#3c1e0c', '#603416', '#885022', '#ae7236', '#ce9a58', '#e8c48a', '#fbe8c4'],
}
BAY = ((0, .5), (.75, .25))
h2 = lambda u, v: (lambda h: h - math.floor(h))(math.sin(int(u) * 12.9 + int(v) * 78.2) * 43758.5)


def neuf(sans=(), toile=(520, 440, 250, 226)):
    S = Sculpt(*toile, RAMPES); S.sans = set(sans); S.brillant = {'noir': .8, 'acier': .5, 'or': .5, 'rose': .3}; return S


def use(u, v):
    h = h2(u, v); return (0, 0, -.7 if h < .035 else .6 if h > .975 else (-.8 if (u * .8 + v * 1.4) % 41 < .9 and h < .7 else 0))


def cuir(u, v):
    h = h2(u, v); return (.08 * math.sin(u * .9 + v * .4), .08 * math.sin(v * .8), -.7 if h < .06 else .5 if h > .96 else 0)


def muscle(a, b, pas=5):
    L = math.hypot(b[0] - a[0], b[1] - a[1]) or 1; c, s = (b[0] - a[0]) / L, (b[1] - a[1]) / L
    def r(u, v): t, q = (u - a[0]) * c + (v - a[1]) * s, -(u - a[0]) * s + (v - a[1]) * c; w = math.sin((q + 1.6 * math.sin(t * .1)) / pas * 6.283); return (-s * .22 * w, c * .22 * w, -.6 if w < -.86 else 0)
    return r


cerc = lambda cx, cy, r, a, e=1: (cx + r * math.cos(a), cy + r * e * math.sin(a))


def flammes(S, P, z, h0, dirs, graine=3):
    """Une crinière de feu : des langues plantées sur la ligne P, chacune en trois couches (rouge, orange, blanc)."""
    R = random.Random(graine)
    for c, (m, base) in enumerate(((1, .18), (.74, .52), (.44, .86))):
        for i, (x, y) in enumerate(P):
            t = i / max(1, len(P) - 1); a = dirs[0] + (dirs[1] - dirs[0]) * t + R.uniform(-.14, .14); L = h0 * m * (.72 + .5 * R.random()) * (.7 + .5 * math.sin(math.pi * (.15 + .7 * t))); w = 12 * (1 - c * .24)
            ca, sa = math.cos(a), math.sin(a); q = lambda d, h: (x + ca * d - sa * h, y + sa * d + ca * h); b = R.choice((-1, 1)) * L * .12
            S.flamme([q(-4, -w), q(L * .35, -w * .95 + b * .4), q(L * .7, -w * .3 + b), q(L, b * 1.8), q(L * .62, w * .45 + b), q(L * .3, w + b * .3), q(-4, w)], z + c * 2 + i * .01, 'feu',
                     lambda u, v, x=x, y=y, L=L, ca=ca, sa=sa, base=base: clamp(base + .34 * (1 - ((u - x) * ca + (v - y) * sa) / L) - .12 * BAY[int(v) & 1][int(u) & 1], .04, 1))


def pneu(S, cx, cy, R, r, z, pointes=11, a0=.1, e=1, moyeu=True):
    """Le pneu à pointes de l'ulti : crampons, flanc bombé, chaîne, pointes d'acier, et le moyeu jaune rouillé."""
    P = lambda q, a: cerc(cx, cy, q, a, e); m, w = (R + r) / 2, (R - r) / 2
    for i in range(pointes): a = a0 + i * 2 * math.pi / pointes; S.pointe(P(R - 3, a - .1), P(R - 3, a + .1), P(R + 27, a), z - 2, 'acier', dz=9)
    n = 26
    for i in range(n): a = i * 2 * math.pi / n; b = .085; S.plaque([P(R - 14, a - b), P(R + 7, a - b * .8 + .05), P(R + 7, a + b * .8 + .05), P(R - 14, a + b)], z + 2, 'gomme', biseau=4, relief=cuir)
    S.tube([(*P(m, i * math.pi / 24), w) for i in range(49)], z + 6, 'gomme', dz=w * .8, relief=lambda u, v: (0, 0, cuir(u, v)[2] + (-1.2 if abs(math.hypot(u - cx, (v - cy) / e) - m + w * .35) < 1 or abs(math.hypot(u - cx, (v - cy) / e) - m - w * .4) < 1 else 0)))
    for i in range(n): a = i * 2 * math.pi / n + .12; S.ton([P(m + w * .45, a), P(R - 2, a + .03)], -1.6, 1.4)
    for i in range(pointes): x, y = P(R - 11, a0 + i * 2 * math.pi / pointes); S.boule(x, y, 7, 7, z + w * .8 + 4, 'acier', dz=5, relief=use)
    if moyeu:
        S.boule(cx, cy, r + 4, (r + 4) * e, z + 10, 'acier', dz=5, plat=.9, relief=use); S.boule(cx, cy, r - 3, (r - 3) * e, z + 16, 'or', dz=r * .4, relief=lambda u, v: (0, 0, use(u, v)[2] - (.9 if h2(u // 5, v // 5) > .84 else 0)))
        for i in range(10): x, y = P(r + .5, i * .6283); S.boule(x, y, 3.2, 3.2, z + 18, 'acier', dz=3, spec=.8)


def yeux(S, x, y, k, z, ec=11, h=13, col=True):
    """Les yeux de Bob-omb : deux ovales blancs tout droits, coupés par des sourcils en colère."""
    for sg in (-1, 1): S.disque_lum(x + sg * ec * k, y, 6.6 * k + 1.6, h * k + 1.6, z, 'noir', .02); S.disque_lum(x + sg * ec * k, y, 6.6 * k, h * k, z + 1, 'acier', lambda u, v: 1 if v < y + h * k * .55 else .86); S.disque_lum(x + sg * ec * k + 1.4 * k, y + 2 * k, 2.4 * k, 5.4 * k, z + 2, 'noir', .04)
    if col:
        for sg in (-1, 1): S.plaque([(x + sg * 3 * k, y - 4 * k), (x + sg * 22 * k, y - 17 * k), (x + sg * 23 * k, y - 10 * k), (x + sg * 4 * k, y + 1 * k)], z + 4, 'noir', biseau=2 * k, dt=lambda u, v: -1)


def visiere(S, x, y, w, h, z):
    S.tube([(x - w, y + 3, h * .8), (x - w * .4, y - 1, h), (x + w * .4, y - 1, h), (x + w, y + 3, h * .8)], z, 'acier', dz=h * .8, relief=use)
    S.tube([(x - w * .86, y + 3, h * .56), (x - w * .4, y, h * .74), (x + w * .4, y, h * .74), (x + w * .86, y + 3, h * .56)], z + h * .7, 'noir', dz=4, spec=.6)


def nez(S, x, y, L, r, ang, z):
    """Le nez en patate (« moins Pinocchio ») : court, bosselé, le bout plus gros que la racine."""
    a = math.radians(ang); q = lambda d, h=0: (x + math.cos(a) * d - math.sin(a) * h, y + math.sin(a) * d + math.cos(a) * h); tache = lambda u, v: (0, 0, -.6 if h2(u, v) < .06 else 0)
    S.tube([(*q(0), r * .8), (*q(L * .6), r * .86)], z, 'peau', dz=r, relief=tache); S.boule(*q(L * .86, r * .06), r * 1.3, r * 1.14, z + 3, 'peau', ang=ang, dz=r * 1.1, spec=.5, relief=tache); S.boule(*q(L * .5, -r * .42), r * .74, r * .6, z + r * .8, 'peau', dz=r * .4); S.boule(*q(L * .55, r * .5), r * .6, r * .5, z + r * .7, 'peau', dz=r * .4)
    S.ton([q(L * 1.0, r * .7), q(L * 1.14, r * .5)], -1.4, 1.6)


def sourire(S, x, y, w, h, z, dents=9):
    """Le sourire de fou de Junkrat : gencives, dents mal rangées, une en or, un trou."""
    haut = lambda t: y - h * .5 + 4 * h * .55 * (t - .5) ** 2 * -1; f = lambda t, b: (x - w + 2 * w * t, y - h * .55 * (2 * t - 1) ** 2 * 1.5 + (h * .5 if b else -h * .5) * (1 - abs(2 * t - 1) ** 3))
    P = [f(i / 14, 0) for i in range(15)] + [f(1 - i / 14, 1) for i in range(15)]
    S.flamme(P, z, 'noir', .02); S.plaque([(a, b) for a, b in P], z + 1, 'rose', biseau=2, dt=lambda u, v: -2.6)
    for i in range(dents):
        if i == dents - 3: continue
        t0, t1 = (i + .08) / dents, (i + .94) / dents; j = (h2(i, 9) - .5) * 3; a, b, c, d = f(t0, 0), f(t1, 0), f(t1, 1), f(t0, 1); m = lambda p, q, k: (p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k)
        S.plaque([m(a, d, .1), m(b, c, .1), m(b, c, .47), m(a, d, .47 + j * .012)], z + 4, 'or' if i == 2 else 'acier', biseau=1.6, dt=None if i == 2 else lambda u, v: 1.6); S.plaque([m(a, d, .53 + j * .01), m(b, c, .53), m(b, c, .9), m(a, d, .9)], z + 4, 'acier', biseau=1.6, dt=lambda u, v: 1.1)


def cle(S, x, y, k, z, ang=180):
    a = math.radians(ang); q = lambda d, h: (x + (math.cos(a) * d - math.sin(a) * h) * k, y + (math.sin(a) * d + math.cos(a) * h) * k)
    S.tube([(*q(0, 0), 5 * k), (*q(30, 0), 5 * k)], z, 'or', spec=.6, relief=use)
    for sg in (-1, 1): S.tube([(*q(38 + 13 * math.cos(t * .5236), sg * 17 + 15 * math.sin(t * .5236)), 5.6 * k) for t in range(13)], z + 2, 'or', spec=.6, relief=use)
    S.boule(*q(36, 0), 8 * k, 8 * k, z + 5, 'or', dz=6)


def gant(S, x, y, k, z, ang=0, poing=True):
    a = math.radians(ang); q = lambda d, h: (x + (math.cos(a) * d - math.sin(a) * h) * k, y + (math.sin(a) * d + math.cos(a) * h) * k)
    S.tube([(*q(-13, -8), 5 * k), (*q(-13, 8), 5 * k)], z + 3, 'rose', dz=5); S.boule(*q(2, 0), 14 * k, 13 * k, z, 'rose', dz=11 * k)
    for i in range(4): S.tube([(*q(8, -10 + i * 6.4), 4.4 * k), (*q(16, -9 + i * 6), 4 * k)], z + 8 * k, 'rose', dz=4)
    S.tube([(*q(-2, 9), 4.4 * k), (*q(9, 13), 4 * k)], z + 11 * k, 'rose', dz=4)


def ressort(S, x, y0, y1, r, z):
    """La jambe-ressort de Junkrat."""
    n = 6; S.tube([(x, y0, r * .5), (x, y1 - 6, r * .45)], z - 3, 'acier', dz=4)
    for i in range(n): y = y0 + 6 + (y1 - y0 - 24) * i / (n - 1); S.tube([(x - r, y + 3, 3.4), (x, y - 1, 3.8), (x + r, y - 4, 3.4)], z + r * .5, 'acier', spec=.7)
    S.boule(x, y0, r * 1.2, r * .8, z + 4, 'acier', dz=6, relief=use); S.plaque([(x - r * 1.5, y1), (x - r * 1.1, y1 - 12), (x + r * 1.2, y1 - 12), (x + r * 1.9, y1)], z + 4, 'acier', biseau=4, relief=use)


def botte(S, x, y, k, z, mat='or'):
    S.boule(x - 2 * k, y - 15 * k, 15 * k, 14 * k, z, mat, dz=12 * k, relief=cuir); S.boule(x + 13 * k, y - 10 * k, 18 * k, 11 * k, z + 4, mat, dz=11 * k, relief=cuir); S.plaque([(x - 17 * k, y - 6 * k), (x + 31 * k, y - 6 * k), (x + 30 * k, y), (x - 16 * k, y)], z + 12 * k, 'gomme', biseau=2)


def bobomb(S, x, y, k, z, pied='rose', f=1):
    """Un petit Bob-omb : boule noire, yeux droits, mèche allumée, pieds et clé."""
    for sg in (-1, 1): S.boule(x + sg * 7 * k + f * 2 * k, y + 14 * k, 6.6 * k, 4.4 * k, z + sg, pied, dz=4)
    S.boule(x, y, 15 * k, 15 * k, z + 2, 'noir', dz=13 * k, spec=1); S.tube([(x, y - 14 * k, 4 * k), (x, y - 18 * k, 4 * k)], z + 6, 'acier')
    S.tube([(x, y - 18 * k, 1.4 * k), (x + 4 * k, y - 25 * k, 1.2 * k), (x + 1 * k, y - 31 * k, 1 * k)], z + 5, 'bois'); S.flamme([(x - 5 * k, y - 32 * k), (x + 1 * k, y - 44 * k), (x + 7 * k, y - 32 * k), (x + 1 * k, y - 27 * k)], z + 7, 'feu', lambda u, v: clamp(1 - abs(u - x - k) * .13 / k, .4, 1))
    for d in (1, 9): S.disque_lum(x + f * d * k - (0 if f > 0 else 0), y - 1 * k, 2.6 * k, 5.4 * k, z + 18 * k, 'acier', 1)


def grenade(S, x, y, k, z): S.boule(x, y, 8 * k, 9.6 * k, z, 'gomme', dz=7, relief=lambda u, v: (0, 0, -1.6 if int(u + v) % 6 == 0 or int(u - v) % 6 == 0 else .8)); S.tube([(x, y - 9 * k, 3 * k), (x, y - 12 * k, 3 * k)], z + 4, 'acier'); S.tube([(x + 2 * k, y - 12 * k, 1.4 * k), (x + 9 * k, y - 4 * k, 1.4 * k)], z + 8, 'acier')
