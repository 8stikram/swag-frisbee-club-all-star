# -*- coding: utf-8 -*-
# TORBJARIO ULTIME v2 : le mélange, chaque perso dans sa version ÉVOLUÉE (« on comprend bien les stades évolués »).
#   TORBJÖRN : cœur en fusion (barbe qui brûle, bras de lave) et tourelle niveau 3 (deux longs canons, bouclier, roquettes).
#   STEVE    : l'armure complète en diamant, enchantée (reflets violets), tout en cubes.
#   MARIO    : la tête bloc « ? » sous la casquette AILÉE, l'étoile d'invincibilité en réacteur, les tuyaux verts.
#   FÉLIX    : le marteau doré, géant, avec sa médaille.
from hd_torb_ultime import *
RAMPES['diam'] = ['#04161e', '#08303c', '#0e545e', '#188486', '#2eb4ae', '#5adcd0', '#a2f6ea', '#f0fffc']
RAMPES['magie'] = ['#1c0a3a', '#38166a', '#5c28a0', '#8440d0', '#aa66f0', '#cc94ff', '#e6c4ff', '#fbf0ff']
NOM = 'TORBJARIO, LE CHEF-D’ŒUVRE'
ECH = .74   # « beaucoup trop grand, il faut la taille des autres transformations » (30/12) : même surface que Rylo, le robot-renne et le Pneu-omb
TOILE = (492, 384, 248, 176)


def diam(f, i, j, g):
    """La plaque d'armure en diamant : cadre sombre, facettes, reflets d'enchantement violets."""
    if i in (0, 15) or j in (0, 15): return 'diam', -2, None
    r = (i + j * 2 + g * 5) % 23
    if r in (0, 1) and h2(i + g, j) > .3: return 'magie', 0, .78 if r else .6
    if i in (1, 14) or j in (1, 14): return 'diam', 1 if i == 1 or j == 1 else -.9, None
    return 'diam', _t(i // 2, j // 2, g) + (.8 if (i - j + g) % 11 in (0, 1) else 0), None


def _t(i, j, g): h = h2(i + g * 7, j + g * 13); return -.8 if h < .22 else .5 if h > .78 else 0


def fusion(f, i, j, g):
    """Le roc en fusion : presque tout brûle, des croûtes noires dessus."""
    c = h2((i + g) // 3 + g, (j + i // 5) // 3 + g * 2); b = (i + g) % 3 == 0 or (j + i // 5) % 3 == 0
    if c > .42 and not b: return 'acier', -.6 + _t(i, j, g), None
    return 'feu', 0, clamp(.5 + .42 * h2(i // 2, j // 2 + g) + (.1 if f == 1 else 0) - .03 * abs(j - 8), .2, 1)


def aile(S, x, y, sg, k, z):
    """Une aile blanche de casquette : trois rangs de plumes."""
    for c, (n, L, r) in enumerate(((5, 78, 9), (4, 54, 8), (3, 32, 7))):
        for i in range(n):
            a = math.radians(-22 - i * 17 - c * 5); q = L * (1 - i * .1); ex, ey = x + sg * math.cos(a) * q * k, y + math.sin(a) * q * k
            S.tube([(x, y, r * .7 * k), ((x * .45 + ex * .55), (y * .45 + ey * .55) - 3 * k, r * k), (ex, ey, 2.4 * k)], z + c * 6 - i * .5, 'blanc', dz=5 * k, dt=lambda u, v, c=c, i=i: -.5 + c * .4 - .15 * i)
    S.boule(x, y, 10 * k, 10 * k, z + 22, 'or', dz=6, spec=.8)


def etoile(S, x, y, r, z):
    """L'étoile d'invincibilité, réacteur du robot : ses rayons, ses deux yeux."""
    P = lambda q, o=0: [(x + math.cos(-math.pi / 2 + i * math.pi / 5) * (q if i % 2 == 0 else q * .56), y + o + math.sin(-math.pi / 2 + i * math.pi / 5) * (q if i % 2 == 0 else q * .56)) for i in range(10)]
    S.flamme(P(r * 1.14), z + 3, 'terre', .1); S.flamme(P(r), z + 4, 'or', lambda u, v: clamp(1.06 - math.hypot(u - x + r * .25, v - y + r * .3) / (r * 2.6), .56, 1))
    for sg in (-1, 1): S.flamme([(x + sg * r * .2 - 2.2, y - r * .24), (x + sg * r * .2 + 2.2, y - r * .24), (x + sg * r * .2 + 2.2, y + r * .22), (x + sg * r * .2 - 2.2, y + r * .22)], z + 6, 'acier', .03)


def braise(S, x, y, w, L, z, n=9, graine=4):
    """La barbe en fusion : cuivre en haut, elle prend feu vers le bas."""
    barbe(S, x, y, w, L * .72, z, n, graine); R = random.Random(graine)
    for c, (m, b) in enumerate(((1, .3), (.8, .56), (.58, .84))):
        for i in range(n - 1):
            t = (i + .5) / (n - 1) * 2 - 1; x0 = x + t * w * .74; y0 = y + L * (.36 - .12 * t * t); q = L * m * .66 * (1 - .36 * t * t) * R.uniform(.8, 1.15); r = w / n * (1 - c * .2); e = R.uniform(-5, 5)
            S.flamme([(x0 - r * .3, y0 - 8), (x0 - r, y0 + q * .3), (x0 - r * .5 + e, y0 + q * .66), (x0 + e * 1.6, y0 + q), (x0 + r * .6 + e, y0 + q * .6), (x0 + r, y0 + q * .25), (x0 + r * .3, y0 - 8)], z + 14 + c * 2, 'feu', b)


def dessin(sans=()):
    S = neuf(sans, TOILE); S.brillant.update(diam=.6); S.tf = (0, 200, ECH, 0, 0)
    S.calque = 'Tuyaux'
    for x, y0, y1, r, a, k in ((-74, -118, -186, 18, -12, .95), (92, -118, -176, 16, 12, .8)): tuyau(S, x, y0, y0 - (y1 - y0) * -1, r, -50, a); p = plan(S, x, y0, a)(0, y1 - y0 - r * .8); flamme(S, *p, k, -44, a)
    S.calque = 'Roquettes'; S.tube([(104, -112, 13), (120, -140, 12)], -30, 'acier', dz=10, relief=use); roquettes(S, 132, -172, 74, -20, 6)
    S.calque = 'Cuisse lointaine'; bloc(S, 54, 104, 60, 62, -30, tole, 0, .34, g=2, dt=-.7); S.boule(54, 72, 26, 20, -10, 'acier', dz=12, relief=use); S.calque = 'Botte lointaine'; bloc(S, 66, 166, 92, 68, -20, diam, 0, .34, g=5, dt=-.6)
    S.calque = 'Epaule lointaine'; bloc(S, 122, -76, 72, 66, -20, diam, 6, .34, g=3, dt=-.4); S.calque = 'Canon lointain'; canon(S, 134, -74, -7, 176, 17, -6)
    S.calque = 'Corps'; bloc(S, 0, 52, 124, 60, 0, tole, 0, .3, g=2); bloc(S, 0, -10, 150, 78, 6, fusion, 0, .26, g=1); bloc(S, 0, -72, 204, 84, 14, diam, 0, .3, g=9)
    for sg in (-1, 1): bloc(S, sg * 62, -2, 40, 84, 18, diam, 0, .3, g=6 + sg)
    S.plaque([(-64, 44), (64, 44), (64, 60), (-64, 60)], 30, 'terre', biseau=5, relief=use)
    S.disque_lum(0, 14, 38, 36, 40, 'feu', lambda u, v: clamp(.92 - math.hypot(u, v - 14) / 52 + (.16 if math.sin(math.atan2(v - 14, u) * 10) > .3 else 0), .08, 1)); S.tube([(38 * math.cos(i * .2618), 14 + 36 * math.sin(i * .2618), 6) for i in range(25)], 40, 'or', dz=6, spec=.7, relief=use)
    S.calque = 'Etoile'; etoile(S, 0, 16, 31, 52)
    S.calque = 'Cuisse proche'; bloc(S, -50, 104, 70, 66, 30, tole, 0, .34, g=7); S.boule(-50, 70, 29, 22, 50, 'acier', dz=14, relief=use); S.boule(-50, 70, 14, 11, 62, 'or', dz=8, spec=.8); S.calque = 'Botte proche'; bloc(S, -58, 162, 108, 76, 38, diam, 0, .34, g=1)
    S.calque = 'Marteau'; marteau(S, -206, -128, -20, 2.1, 40, 70)
    S.boule(-222, -221, 26, 26, 76, 'or', ang=-20, dz=9, spec=.8); S.disque_lum(-222, -221, 19, 19, 88, 'rouge', .5); S.plaque([(-227, -233), (-216, -233), (-216, -209), (-227, -209)], 90, 'blanc', biseau=2)   # la médaille de Félix
    S.calque = 'Epaule proche'; bloc(S, -124, -80, 92, 84, 60, diam, -8, .34, g=4); bloc(S, -156, -4, 68, 82, 66, fusion, 16, .34, g=3); S.calque = 'Poing'; bloc(S, -174, -52, 74, 56, 84, fusion, -18, .34, g=8)
    for q in range(4): bloc(S, -207 + q * 20, -42 - q * 6.5, 20, 40, 98, diam, -18, .3, 8, g=q + 3)
    S.calque = 'Canon proche'; S.boule(112, 2, 32, 32, 70, 'rouge', dz=20, relief=use); S.boule(112, 2, 17, 17, 88, 'or', dz=9, spec=.8); canon(S, 116, 4, 4, 196, 23, 84); S.plaque([(130, -58), (168, -42), (178, 30), (142, 58), (120, 4)], 112, 'blanc', biseau=9, relief=use); S.ton([(138, -26), (162, -18), (166, 16)], -1.8, 1.4)
    for p in ((140, -42), (162, -34), (170, 22), (144, 42)): S.boule(*p, 3.2, 3.2, 122, 'acier', dz=2, spec=.9)
    S.calque = 'Barbe'; braise(S, 4, -98, 58, 78, 70)
    for x0, sg in ((-46, -1), (54, 1)): S.calque = 'Tresse proche' if sg < 0 else 'Tresse lointaine'; tresse(S, [(x0, -84, 14), (x0 + sg * 10, -46, 12), (x0 + sg * 6, -14, 10)], 96); flamme(S, x0 + sg * 6, -2, .5, 100, 180)
    S.calque = 'Tete'; bloc(S, 4, -160, 116, 112, 80, quest, 0, .3); visage(S, 4, -154, 1.36, 94, bas=13)
    S.calque = 'Aile proche'; aile(S, -52, -232, -1, 1.12, 84); S.calque = 'Aile lointaine'; aile(S, 62, -236, 1, 1.0, 72)
    S.calque = 'Casquette'; casquette(S, 2, -230, 1.34, 96, -7)
    return S.rendu(doux=(2, .2, ('acier', 'poil', 'rouge')))
