# -*- coding: utf-8 -*-
# LION MÉCANIQUE, VERSION C (19/12/2026) — le même mini-boss du chapitre 6
# (le lion-automate de laiton à tête d'homme moustachu qui bave vert),
# REDESSINÉ au niveau de la forme ultime du capitaine :
#   - le corps en tonneau de laiton poli : des bandes d'armure rivetées qui se
#     chevauchent le long du dos (comme un tatou), une crête de petites lames
#     sur l'échine, la ventrière à grille, la trappe et le tuyau de cuivre ;
#   - le gros ENGRENAGE d'acier à l'épaule (dents, rayons, moyeu poli) ;
#   - la queue articulée en anneaux d'acier, le pompon de fer hérissé ;
#   - la CRINIÈRE en deux couronnes de lames de laiton (derrière plus sombre,
#     devant plus vive), le collier riveté autour du visage ;
#   - le visage d'homme refait : front bombé, gros nez rond, sourcils broussailleux
#     froncés, yeux fous (pupilles minuscules, paupières rougies), moustache en
#     guidon à mèches et bouts roulés, la bave verte qui file du coin des lèvres ;
#   - les pattes de laiton à piston d'acier, rotules en boule, griffes d'acier.
# Même toile (96 x 120), mêmes pièces, mêmes pivots, mêmes animations que
# hd_anim_lion_meca.py (qui n'est pas touché).
import sys, math, copy
import hd_anim_lion_meca as V
from hd_boss_c2 import *

MOI = sys.modules[__name__]
S = 2.0

RAMPES = {
    'laiton': ['#2a1606', '#4e2e0c', '#7a4c14', '#a8721e', '#d09a32', '#ecc458', '#fff0a4'],
    'acier': ['#14161e', '#2c303c', '#4c5262', '#767e90', '#a8b0c0', '#e4e8f0'],
    'cuivre': ['#2a0e08', '#5a2210', '#8c3c1a', '#c0642e', '#e8955a'],
    'peau': ['#4a2014', '#7e3e28', '#b86e4e', '#e09c78', '#f6c29c', '#ffe8d0'],
    'moust': ['#120804', '#2c160a', '#4a2a14', '#6e4626', '#9a6c44'],
    'bave': ['#0a3a02', '#2a9008', '#5ad414', '#a8ff40', '#f0ffb0'],
    'blanc': ['#8a8478', '#d8d4c8', '#ffffff'],
    'gueule': ['#1e0610', '#4a1220', '#8a2a3a', '#c85060'],
}
FAM = {
    'queue': ('acier',), 'pompon': ('acier',),
    'brasB': ('laiton',), 'jambeB': ('laiton',), 'jambeA': ('laiton',), 'brasA': ('laiton',),
    'jointB': ('acier', 'jointB'), 'jointA': ('acier', 'jointA'), 'tigeB': ('acier', 'tigeB'), 'tigeA': ('acier', 'tigeA'),
    'griffe': ('acier', 'griffe', False),
    'corps': ('laiton',), 'plaque': ('laiton',), 'ventre': ('laiton',), 'crete': ('laiton',),
    'engr': ('acier',), 'cuivre': ('cuivre',), 'trappe': ('acier',),
    'crin1': ('laiton',), 'crin2': ('laiton',), 'collier': ('laiton',),
    'visage': ('peau',), 'nez': ('peau', 'visage', False), 'oreille': ('peau',),
    'moust': ('moust',), 'sourcil': ('moust',),
    'blanc': ('blanc', 'blanc', False), 'gueule': ('gueule', 'gueule', False), 'bave': ('bave', 'bave', False),
    'detail': ('moust', 'detail', False), 'rougi': ('gueule', 'rougi', False),
}
A = Atelier(S, RAMPES, FAM)
MAT, peint, c = A.MAT, A.peint, A.c

POSES = V.POSES
BRAS, JAMBE = V.BRAS, V.JAMBE


# ---------------------------------------------------------------------------
# LES PATTES : laiton poli, piston d'acier le long, rotule en boule, pied à
# orteils et griffes d'acier.
# ---------------------------------------------------------------------------
def patte(D, pts, m, joint, tige, larg=(4.4, 3.4), loin=False, avant=True):
    (ex, ey), (gx, gy), (px_, py_) = pts
    k = .8 if loin else 1.0
    A.membre_metal(D, (ex, ey), (gx, gy), larg[0], larg[0] * .86, m, k=k, bande=.5)
    A.membre_metal(D, (gx, gy), (px_, py_), larg[1], larg[1] * .9, m, k=k, bande=.5)
    # les plaques de la cuisse : deux lames en travers, liseré clair
    for t in (.3, .62):
        x, y = ex + (gx - ex) * t, ey + (gy - ey) * t
        D.trait([(x - larg[0] * .46, y + .2), (x + larg[0] * .46, y - .2)], .35, c(m, 1))
        D.trait([(x - larg[0] * .42, y + .6), (x + larg[0] * .42, y + .2)], .3, c(m, 5 if not loin else 4))
    # le piston : une tige d'acier le long du tibia, son fourreau
    sx = 1.3 if avant else -1.3
    a, b = (gx + sx * .9, gy + 1.6), (px_ + sx * .9, py_ - 1.6)
    D.trait([a, b], .8, c(tige, 1))
    D.trait([(a[0] - .2, a[1]), (b[0] - .2, b[1])], .35, c(tige, 4 if not loin else 3))
    f = [(a[0] - .7, a[1] - .2), (a[0] + .7, a[1] - .2), (a[0] + .6, a[1] + 2.6), (a[0] - .6, a[1] + 2.6)]
    D.poly(f, peint(tige, plus(relief(f, .5, .35, .4), k=k)))
    # la rotule : une boule d'acier polie
    D.poly(ovale(gx, gy, 1.6, 1.5), peint(joint, plus(sphere(gx - .4, gy - .5, 1.8, 1.7, .22, .62, .8, 10), k=k)))
    # le pied : le dessus bombé, trois orteils, les griffes
    x, y = px_, py_
    pied = [(x - 2.6, y - .8), (x + 2.2, y - 1.2), (x + 3.6, y + 1.6), (x + 4.2, y + 3.6), (x - 2.8, y + 3.6)]
    D.poly(pied, peint(m, plus(sphere(x, y + .4, 3.6, 3.0, .12, .7, .4, 8), relief(pied, .6, 0, .25), k=k)))
    for i, dx in enumerate((.2, 1.8, 3.2)):
        D.trait([(x + dx - .4, y + 1.2), (x + dx, y + 3.4)], .3, c(m, 1))
        G = [(x + dx, y + 3.0), (x + dx + 1.1, y + 3.1), (x + dx + 1.6, y + 4.4), (x + dx + .4, y + 4.0)]
        D.poly(G, peint('griffe', plus(relief(G, .4, .55, .45, .3), k=k)))
    D.rect(x - 2.8, y + 3.2, x - .4, y + 3.8, c(m, 1))


# ---------------------------------------------------------------------------
# LE CORPS
# ---------------------------------------------------------------------------
QUEUE = [(8.0, 33.0), (5.6, 31.4), (4.0, 28.8), (3.2, 25.8), (3.6, 22.8)]


def queue(D):
    for i, (a, b) in enumerate(zip(QUEUE, QUEUE[1:])):
        w = 1.9 - .14 * i
        A.membre_metal(D, a, b, w, w * .9, 'queue', bande=.5)
        D.poly(ovale(b[0], b[1], w * .62, w * .62), peint('queue', sphere(b[0] - .2, b[1] - .3, w * .62, w * .62,
                                                                          .1, .55, .7, 8)))
    # le pompon de fer : une boule hérissée de pointes
    x, y = 3.8, 20.4
    for k in range(9):
        a = math.radians(40 * k - 90)
        P = [(x + 1.6 * math.cos(a - .38), y + 1.6 * math.sin(a - .38)), (x + 3.4 * math.cos(a), y + 3.4 * math.sin(a)),
             (x + 1.6 * math.cos(a + .38), y + 1.6 * math.sin(a + .38))]
        D.poly(P, peint('pompon', relief(P, .5, .35, .5, .3)))
    D.poly(ovale(x, y, 2.2, 2.2), peint('pompon', sphere(x - .4, y - .5, 2.2, 2.2, .1, .62, .9, 10)))


CORPS = [(7.0, 31.6), (11.0, 29.2), (18.0, 28.2), (26.0, 28.0), (32.4, 29.0), (35.6, 32.6), (35.6, 37.8),
         (32.4, 41.8), (24.0, 43.2), (14.0, 43.0), (8.4, 41.4), (6.0, 36.6)]


def haut_dos(x):
    """La ligne du dos (y du haut du corps) à l'abscisse x."""
    pts = CORPS[:5]
    for (x1, y1), (x2, y2) in zip(pts, pts[1:]):
        if x1 <= x <= x2: return y1 + (y2 - y1) * (x - x1) / (x2 - x1)
    return 29.0


def corps(D):
    queue(D)
    # le tonneau de laiton (son volume d'ensemble : un cylindre couché)
    D.poly(CORPS, peint('corps', plus(cylindre((6, 35.0), (36, 35.0), 7.8, .12, .66, .3, 8), lin(.004, 0, 0, 20, 35),
                                      relief(CORPS, .8, 0, .2))))
    # la ventrière : des lames sombres, une grille d'aération
    V_ = [(9.0, 39.0), (32.6, 38.8), (32.0, 41.8), (24.0, 43.2), (14.0, 43.0), (9.2, 41.4)]
    A.plaque(D, V_, 'ventre', .26, (0, -.03), .35, .6, .2, .2, hi=5)
    for i in range(7):
        x = 13.0 + 2.2 * i
        D.trait([(x, 40.0), (x + .2, 42.0)], .45, c('ventre', 0))
        D.trait([(x - .4, 40.0), (x - .2, 42.0)], .3, c('ventre', 4))
    # les bandes d'armure du dos, qui se chevauchent vers l'avant (tatou)
    xs = [7.6, 12.4, 17.4, 22.4]
    for j, x0 in enumerate(xs):
        x1 = x0 + 5.6
        t0, t1 = haut_dos(x0) - .2, haut_dos(x1) - .2
        P = [(x0, t0 + .4), (x0 + 1.2, t0 - .3), (x1 - .4, t1 - .4), (x1 + .4, t1 + .6), (x1 + .2, 38.8),
             (x0 + .4, 39.2)]
        if j == 0: P = [(x0 + .4, t0 + 1.6), (x0 + 1.6, t0 + .1), (x1 - .4, t1 - .4), (x1 + .4, t1 + .6),
                        (x1 + .2, 38.8), (x0 + .4, 39.0), (x0 - .6, 36.0)]
        A.plaque(D, P, 'plaque', .44 + .03 * j, (-.01, -.035), .45, .7, .3, .3)
        D.trait([(x1 + .1, t1 + .8), (x1 + .1, 38.6)], .35, c('plaque', 1))
        for y in (t0 + 1.4, 37.6):
            A.rivet(D, x0 + 1.4, y + (0 if y > 37 else .2), 'plaque')
            A.rivet(D, x1 - 1.0, y + (0 if y > 37 else (t1 - t0)), 'plaque')
    # le poitrail : une grande plaque bombée vers la tête
    P = [(28.4, 29.2), (32.4, 29.0), (35.6, 32.6), (35.6, 37.8), (33.4, 40.6), (29.0, 39.6), (28.0, 34.0)]
    D.poly(P, peint('plaque', plus(sphere(31.0, 33.0, 6.0, 6.4, .12, .7, .6, 10), relief(P, .7, 0, .3))))
    # la crête de l'échine : de petites lames tournées vers l'arrière
    for i in range(6):
        x = 9.6 + 3.6 * i
        y = haut_dos(x)
        P = [(x - .2, y + .6), (x - 2.0, y - 1.8), (x + 1.6, y + .2)]
        D.poly(P, peint('crete', relief(P, .5, .4, .5, .3), lo=1))
    # la trappe d'accès à grille, sur le flanc arrière
    T = [(7.8, 35.6), (11.8, 35.4), (11.6, 38.6), (8.2, 38.4)]
    A.plaque(D, T, 'trappe', .36, (-.03, -.04), .45, .5, .3, .3)
    for y in (36.4, 37.3):
        D.trait([(8.6, y), (11.0, y - .1)], .35, c('trappe', 0))
    # la cheminée de cuivre sur le dos (la vapeur du moteur)
    ch = [(14.4, 29.4), (14.6, 26.2)]
    Ch = [(13.6, 29.6), (15.4, 29.4), (15.6, 26.6), (13.6, 26.6)]
    D.poly(Ch, peint('cuivre', cylindre((14.6, 29), (14.6, 26), 1.0, .15, .75, .5, 8)))
    Ca = [(13.0, 26.8), (16.2, 26.6), (16.0, 25.6), (13.2, 25.6)]
    D.poly(Ca, peint('cuivre', plus(cylindre((14.6, 27), (14.6, 25), 1.6, .15, .75, .6, 8), lin(0, 0, 0))))
    D.rect(13.6, 25.6, 15.6, 26.0, c('cuivre', 0))
    # l'engrenage d'épaule : couronne dentée, rayons, moyeu poli
    cx, cy = 29.4, 36.0
    for k in range(14):
        a = math.radians(360 / 14 * k + 6)
        P = [(cx + 3.4 * math.cos(a - .15), cy + 3.4 * math.sin(a - .15)),
             (cx + 4.6 * math.cos(a - .09), cy + 4.6 * math.sin(a - .09)),
             (cx + 4.6 * math.cos(a + .09), cy + 4.6 * math.sin(a + .09)),
             (cx + 3.4 * math.cos(a + .15), cy + 3.4 * math.sin(a + .15))]
        D.poly(P, peint('engr', relief(P, .5, .4, .5, .3)))
    G = ovale(cx, cy, 3.8, 3.8)
    D.poly(G, peint('engr', plus(sphere(cx - .8, cy - .9, 4.6, 4.6, .26, .55, .5, 8), relief(G, .6, 0, .3))))
    # le creux entre les rayons
    for k in range(4):
        a = math.radians(90 * k + 45)
        D.poly(ovale(cx + 2.0 * math.cos(a), cy + 2.0 * math.sin(a), .8, .8), c('engr', 1))
    D.poly(ovale(cx, cy, 1.4, 1.4), peint('engr', sphere(cx - .3, cy - .3, 1.4, 1.4, .15, .6, .9, 8)))
    D.rect(cx - .3, cy - .3, cx + .3, cy + .3, c('engr', 1))


# ---------------------------------------------------------------------------
# LA TÊTE : la crinière de lames, le collier, le visage d'homme
# ---------------------------------------------------------------------------
TC = (31.8, 21.0)               # le centre de la crinière


def lame(D, nom, a, r0, r1, dem, k=1.0, lo=0, hi=None):
    cx, cy = TC
    P = [(cx + r0 * math.cos(a - dem), cy + r0 * math.sin(a - dem)),
         (cx + (r0 + r1) / 2 * math.cos(a - dem * .55), cy + (r0 + r1) / 2 * math.sin(a - dem * .55)),
         (cx + r1 * math.cos(a), cy + r1 * math.sin(a)),
         (cx + (r0 + r1) / 2 * math.cos(a + dem * .7), cy + (r0 + r1) / 2 * math.sin(a + dem * .7)),
         (cx + r0 * math.cos(a + dem), cy + r0 * math.sin(a + dem))]
    # la lame est pliée en deux le long de son arête : la moitié tournée vers
    # la lumière est claire, l'autre sombre ; plus vive vers la pointe
    ux, uy = math.cos(a), math.sin(a)
    nx, ny = -uy, ux
    cote = 1 if nx * L2[0] + ny * L2[1] > 0 else -1
    vers = nx * L2[0] + ny * L2[1]

    def lum(u, v):
        s = ((u - cx) * nx + (v - cy) * ny) * cote
        r = (u - cx) * ux + (v - cy) * uy
        t = clamp((r - r0) / (r1 - r0))
        f = .38 + .3 * abs(vers) + .12 * t if s > 0 else .2 + .12 * t - .1 * abs(vers)
        if s > 0 and s < .5: f += .2                              # l'éclat de l'arête
        return k * (f - .1 * (ux * L2[0] + uy * L2[1] < -.3) + .1 * (ux * L2[0] + uy * L2[1]))
    D.poly(P, peint(nom, lum, lo=lo, hi=hi, trame=5.0))


def criniere(D):
    for k in range(14):
        a = math.radians(360 / 14 * k + 2)
        r1 = 11.6 + .7 * math.sin(3.1 * k)
        lame(D, 'crin1', a, 6.4, r1, .3, .92, hi=5)
    for k in range(12):
        a = math.radians(30 * k + 15)
        lame(D, 'crin2', a, 6.0, 9.4 + .5 * math.cos(2.3 * k), .36, 1.0, lo=1)
    # le collier riveté : un anneau de bronze sombre qui encadre le visage
    cx, cy = TC
    Co = ovale(cx + 1.4, cy + .6, 7.8, 8.6)
    D.poly(Co, peint('collier', plus(relief(Co, 1.0, .42, .5, .35), lin(-.022, -.02, 0, cx, cy)), lo=1, hi=5, trame=4.0))
    D.trait([(cx + 1.4 + 7.4 * math.cos(math.radians(d)), cy + .6 + 8.2 * math.sin(math.radians(d))) for d in range(150, 290, 14)], .35, c('collier', 6))
    for k in range(8):
        a = math.radians(360 / 8 * k + 22)
        A.rivet(D, cx + 1.4 + 7.25 * math.cos(a), cy + .6 + 8.05 * math.sin(a), 'collier', .4)




def visage(D, rugit):
    cx, cy = 33.2, 21.0
    # la face : front bombé, joues pleines, mâchoire carrée
    F = [(28.6, 16.0), (30.6, 14.6), (33.6, 14.2), (36.4, 14.8), (38.4, 16.8), (39.2, 20.0), (38.8, 23.6),
         (37.6, 26.4), (35.0, 28.2), (31.6, 28.2), (29.0, 26.4), (27.6, 23.4), (27.4, 19.4)]
    D.poly(F, peint('visage', plus(sphere(cx - 1.0, cy - 1.6, 7.6, 8.6, .4, .58, .2, 12), relief(F, .8, 0, .16), lin(0, -.012, 0, 0, 21))))
    # les joues rougies de colère, en dégradé
    for (x, y) in ((29.4, 22.8), (37.4, 22.6)):
        D.poly(ovale(x, y, 1.4, 1.0), peint('visage', sphere(x - .4, y - .4, 1.8, 1.4, .3, .32), lo=2, hi=3))
    # les rides du front
    for i, y in enumerate((15.8, 16.9)):
        D.trait([(31.0 + .4 * i, y + .2), (33.4, y - .2), (35.8 - .3 * i, y + .2)], .3, c('visage', 2))
        D.trait([(31.2 + .4 * i, y - .3), (33.4, y - .7)], .25, c('visage', 5))
    # les yeux fous : grands blancs, pupilles minuscules, paupières rougies
    for (x0, x1, y) in ((29.4, 32.4, 18.8), (34.4, 37.6, 18.6)):
        E = [(x0, y + .1), (x0 + .7, y - 1.0), (x1 - .6, y - 1.1), (x1, y), (x1 - .5, y + 1.1), (x0 + .6, y + 1.1)]
        D.poly(E, peint('blanc', lin(0, .2, .75, 0, y - 1)))
        D.trait([(x0 + .3, y + 1.3), (x1 - .4, y + 1.3)], .35, c('rougi', 2))
    A.motif(D, 62, 37, ['x', 'x'], {'x': ('moust', 0)})
    A.motif(D, 73, 36, ['x', 'x'], {'x': ('moust', 0)})
    # les sourcils broussailleux, froncés vers le nez (mèches en pointes)
    for pts, sg in (([(28.4, 16.2), (30.6, 15.4), (32.8, 17.2)], -1), ([(34.0, 17.2), (36.4, 15.0), (38.8, 15.8)], 1)):
        sp = [(pts[0][0], pts[0][1], .8), (pts[1][0], pts[1][1], 1.6), (pts[2][0], pts[2][1], 1.0)]
        P = fuseau(sp, False)
        D.poly(P, peint('sourcil', plus(relief(P, .5, .45, .5), lin(0, -.1, 0, 0, pts[1][1])), lo=1))
        for t in (.25, .55):
            x = pts[0][0] + (pts[2][0] - pts[0][0]) * t
            D.trait([(x, pts[1][1] - .5), (x + .8 * sg, pts[1][1] - 1.1)], .3, c('sourcil', 2))
    D.trait([(33.2, 17.2), (33.6, 18.8)], .3, c('visage', 2))           # le pli du froncement
    # le gros nez rond, de trois quarts, éclairé sur l'arête
    N = [(33.4, 18.8), (34.8, 19.0), (36.4, 21.4), (37.0, 22.8), (35.6, 23.8), (33.2, 23.4), (32.6, 22.0)]
    D.poly(N, peint('nez', plus(sphere(34.2, 21.2, 2.8, 2.6, .2, .78, .5, 10), relief(N, .5, 0, .2)), lo=1))
    D.rect(35.4, 22.8, 36.4, 23.4, c('nez', 0))
    D.trait([(33.4, 23.6), (36.6, 23.6)], .35, c('visage', 1))           # l'ombre sous le nez
    # la bouche et la bave
    if rugit:
        M = [(30.0, 25.0), (37.0, 24.8), (36.4, 28.6), (33.6, 29.6), (30.6, 28.4)]
        D.poly(M, peint('gueule', lin(.0, -.25, 1.1, 33, 25.4)))
        D.rect(30.6, 25.0, 36.6, 25.7, c('blanc', 2))
        D.rect(31.4, 28.0, 35.8, 28.6, c('blanc', 1))
        for x in (32.2, 33.8, 35.2):
            D.rect(x, 25.2, x + .3, 25.7, c('blanc', 0))
        D.poly(ovale(33.8, 28.0, 1.8, .7), c('gueule', 3))                # la langue
        for (x, y, l) in ((30.6, 27.2, 3.8), (36.4, 27.4, 4.8), (33.2, 29.2, 2.6)):
            D.trait([(x, y), (x + .1, y + l)], .6, c('bave', 2))
            D.trait([(x - .15, y), (x - .05, y + l * .7)], .3, c('bave', 4))
            D.poly(ovale(x + .1, y + l, .55, .65), c('bave', 3))
        for (x, y) in ((28.6, 25.6), (38.8, 25.0), (40.0, 27.6), (28.0, 28.8)):
            D.poly(ovale(x, y, .5, .5), c('bave', 4))
    else:
        # le rictus serré : une rangée de dents entre les lèvres
        M = [(30.6, 25.2), (36.6, 25.0), (36.2, 26.8), (31.0, 27.0)]
        D.poly(M, c('gueule', 0))
        D.rect(31.0, 25.4, 36.0, 26.3, c('blanc', 2))
        for x in (32.2, 33.4, 34.6):
            D.rect(x, 25.4, x + .3, 26.3, c('blanc', 0))
        D.trait([(31.4, 27.4), (35.8, 27.2)], .35, c('visage', 2))       # la lèvre du bas
        D.trait([(32.8, 28.0), (34.0, 27.9)], .3, c('visage', 5))
        # la bave qui file du coin des lèvres et goutte
        D.trait([(30.8, 26.4), (30.4, 28.4), (30.6, 31.0)], .7, c('bave', 2))
        D.trait([(30.6, 26.6), (30.2, 28.6)], .3, c('bave', 4))
        D.poly(ovale(30.7, 31.4, .6, .7), c('bave', 3))
        D.rect(30.4, 31.0, 30.7, 31.3, c('bave', 4))
    # la moustache en guidon : deux lobes à mèches, les bouts roulés vers le haut
    for sg in (-1, 1):
        x0 = 33.8
        sp = [(x0 + sg * .3, 24.0, 1.8), (x0 + sg * 2.6, 24.5, 1.7), (x0 + sg * 4.6, 23.8, 1.3),
              (x0 + sg * 5.8, 22.4, .9), (x0 + sg * 5.2, 21.2, .4)]
        P = fuseau(sp, False)
        D.poly(P, peint('moust', plus(relief(P, .6, .36, .5), lin(-.015, -.09, 0, x0, 24)), hi=3))
        D.trait([(x0 + sg * 1.0, 23.7), (x0 + sg * 2.8, 24.0), (x0 + sg * 4.4, 23.4)], .28, c('moust', 4))
        D.trait([(x0 + sg * 1.2, 24.7), (x0 + sg * 3.2, 25.0)], .28, c('moust', 1))
    D.poly(ovale(33.8, 23.9, 1.2, .8), peint('moust', sphere(33.4, 23.5, 1.4, 1.0, .2, .5), lo=1))


def formes(nom='normale'):
    rugit = POSES[nom]['visage'] == 'rugit'
    D = Dessin(MAT)
    D.calque('Bras lointain', 'Bras lointain')
    patte(D, BRAS['B'], 'brasB', 'jointB', 'tigeB', (4.2, 3.2), loin=True)
    D.calque('Jambe lointaine', 'Jambe lointaine')
    patte(D, JAMBE['B'], 'jambeB', 'jointB', 'tigeB', (4.8, 3.4), loin=True, avant=False)
    D.calque('Jambe proche', 'Jambe proche')
    patte(D, JAMBE['A'], 'jambeA', 'jointA', 'tigeA', (5.2, 3.6), avant=False)
    D.calque('Corps', 'Corps'); corps(D)
    D.calque('Tête', 'Tête'); criniere(D); visage(D, rugit)
    D.calque('Bras proche', 'Bras proche')
    patte(D, BRAS['A'], 'brasA', 'jointA', 'tigeA', (4.6, 3.4))
    return D


PARTIES, DEVANT, BASE = V.PARTIES, V.DEVANT, V.BASE
F = Fiche(formes, PARTIES, BASE)
rendu = F.rendu


def sans_devant(nom='normale'):
    return F.sans(DEVANT, nom)


CLE = 'lion_meca_c:96x120:normale'
NOM_JS, SORTIE = V.NOM_JS, 'lion_meca_c-hd-anim.donnees.js'
FLOTTANT, VARIANTE_PIECE, REDRESSER = V.FLOTTANT, V.VARIANTE_PIECE, V.REDRESSER
_d, VISAGES = F.charger(MOI, {'rugit': 'rugit'})


def dessin():
    return _d


CONTOURS = F.contours(MAT)
PIECES, RACINE, FANTOME = V.PIECES, V.RACINE, V.FANTOME
REPOS_BRAS, bras = V.REPOS_BRAS, V.bras
G_ = V.GENOU_AV


def completer(pieces, devant):
    d = dessin()
    # le ventre derrière la patte proche
    B.peindre_dessous(pieces, devant, d, sans_devant('normale'), (('Corps', 'torse'),),
                      lambda n: n.startswith('bras_p'))
    # le haut des pattes, caché dans le corps : il ne laisse pas de trou quand
    # la patte se lève
    for calque, piece, regle in (('Bras lointain', 'bras_l_haut', lambda x, y: y <= G_),
                                 ('Jambe lointaine', 'cuisse_l', lambda x, y: y <= G_),
                                 ('Jambe proche', 'cuisse_p', lambda x, y: y <= G_),
                                 ('Bras proche', 'bras_p_haut', lambda x, y: y <= G_)):
        B.peindre_dessous(pieces, devant, d, F.seul([calque]), ((calque, piece, regle),),
                          lambda n: n in ('torse', 'tete', 'cuisse_p', 'tibia_p', 'bras_p_haut', 'bras_p_avant'))


cache_permis = V.cache_permis
ANIMS = copy.deepcopy(V.ANIMS)
TENIR = V.TENIR
disque_dans = V.disque_dans
AU_SOL = copy.deepcopy(V.AU_SOL)
