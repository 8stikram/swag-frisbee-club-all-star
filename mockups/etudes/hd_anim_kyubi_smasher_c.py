# -*- coding: utf-8 -*-
# KYUBI-SMASHER, VERSION C (19/12/2026) — la même fusion du chapitre 6 (le
# renard à neuf queues greffé sur un cyborg géant, parodie sans logo),
# REDESSINÉE au niveau de la forme ultime du capitaine :
#   - les NEUF QUEUES en vraies queues de renard : grosses, en fuseau, la
#     fourrure en mèches (bord en pointes, brins clairs et sombres), le bout
#     blanc en touffe ; chacune éclairée comme un volume ;
#   - le torse de cyborg en plaques d'acier poli (pectoraux, abdomen en lames,
#     tubulures), le CŒUR ROUGE qui luit dans son cerclage, la fourrure qui
#     déborde aux épaules et le poitrail blanc en mèches ;
#   - le BRAS-CANON : épaulière à lames, fût à frettes et évents, bouche
#     incandescente qui rougeoie en dégradé ;
#   - la tête refaite : museau long et fin, joue blanche en mèches, nez
#     brillant, œil de renard jaune en amande à pupille fendue, moitié du crâne
#     en plaques rivetées avec l'ŒIL ROUGE cybernétique et l'antenne ;
#   - pattes de renard en fourrure, tibias d'acier à vérin, griffes d'acier.
# Même toile (96 x 120), mêmes pièces, mêmes pivots, mêmes animations que
# hd_anim_kyubi_smasher.py (qui n'est pas touché). Les queues sont des pièces
# à part, remplies derrière le corps et listées dans CAPES (elles ondulent).
import sys, math, copy
import hd_anim_kyubi_smasher as V
from hd_boss_c2 import *

MOI = sys.modules[__name__]
S = 2.0

RAMPES = {
    'orange': ['#2a0c02', '#5a1e04', '#8e3a08', '#c85a10', '#f07a1e', '#ffa040', '#ffd090'],
    'blanc': ['#4c4034', '#8a7a68', '#c8b8a2', '#ece2d2', '#ffffff'],
    'acier': ['#10121a', '#262a38', '#40485c', '#646e86', '#949eb4', '#c8d0e0', '#f4f8ff'],
    'fusil': ['#0a0c12', '#1a1e2a', '#2c3242', '#454e64', '#6a7690', '#a0aac0'],
    'rouge': ['#3a0404', '#901010', '#e01e1e', '#ff5a4a', '#ffc8b0'],
    'jaune': ['#3a2002', '#a86c06', '#ffc62a', '#fff4b0'],
    'noir': ['#08080c', '#1a1a22', '#3a3a48'],
    'gueule': ['#1e0610', '#5a1420', '#a83040'],
}
FAM = {
    **{'queue%d' % i: ('orange',) for i in range(9)},
    **{'bout%d' % i: ('blanc', 'queue%d' % i) for i in range(9)},
    'brasB': ('orange',), 'brassard': ('acier',), 'griffe': ('acier', 'griffe', False),
    'jambeB': ('orange',), 'tibiaB': ('acier',), 'jambeA': ('orange',), 'tibiaA': ('acier',),
    'fourrure': ('orange',), 'ventre': ('blanc',), 'plastron': ('acier',), 'abdo': ('acier',),
    'coeur': ('rouge', 'coeur', False), 'cable': ('noir', 'cable', False),
    'tete': ('orange',), 'oreille': ('orange',), 'oreilleI': ('noir', 'oreille', False), 'museau': ('blanc',),
    'nez': ('noir', 'nez', False), 'crane': ('acier',), 'oeil': ('rouge', 'oeil', False),
    'oeilR': ('jaune', 'oeilR', False), 'pupille': ('noir', 'pup', False), 'gueule': ('gueule', 'gueule', False),
    'dents': ('blanc', 'dents', False),
    'epaule': ('acier',), 'brasP': ('orange',), 'canon': ('fusil',), 'bouche': ('fusil',), 'lueur': ('rouge', 'lueur', False),
}
A = Atelier(S, RAMPES, FAM)
MAT, peint, c = A.MAT, A.peint, A.c

POSES = V.POSES
BRAS, JAMBE = V.BRAS, V.JAMBE
RACINE_Q, ANGLES_Q = V.RACINE_Q, V.ANGLES_Q


# ---------------------------------------------------------------------------
# LES NEUF QUEUES
# ---------------------------------------------------------------------------
def queue(D, a, L, i):
    """Une queue de renard : fine à la racine, gonflée aux deux tiers, le bout
    blanc en touffe ; un volume de tube (claire en haut à gauche), un liseré de
    mèches côté lumière, une mèche sombre côté ombre."""
    x0, y0 = RACINE_Q
    r = math.radians(a)
    sp = []
    for k in range(9):
        u = k / 8
        b = r + .5 * u * u                                      # elle s'enroule
        w = (1.2, 1.8, 2.4, 2.9, 3.2, 3.3, 3.0, 2.2, .4)[k]
        sp.append((x0 + math.cos(b) * L * u, y0 + math.sin(b) * L * u, w))
    m, bt = 'queue%d' % i, 'bout%d' % i
    P = fuseau(sp)
    segs = list(zip(sp, sp[1:]))

    def axe(u, v):
        best = None
        for (xa, ya, wa), (xb, yb, wb) in segs:
            dx, dy = xb - xa, yb - ya
            m2 = dx * dx + dy * dy or 1e-9
            t = clamp(((u - xa) * dx + (v - ya) * dy) / m2)
            d = math.hypot(u - xa - t * dx, v - ya - t * dy)
            if best is None or d < best[0]: best = (d, (xa, ya), (xb, yb), (wa + (wb - wa) * t) / 2)
        return best

    def lum(u, v):
        _, p, q, rr = axe(u, v)
        return cylindre(p, q, max(.7, rr * 1.05), .16, .8)(u, v) + .04 * i / 8
    D.poly(P, peint(m, lum, lo=1))
    # le côté lumière : un liseré de mèches claires ; le côté ombre, une mèche sombre
    def decale(j, off):
        x, y, w = sp[j]
        xa, ya, _ = sp[j - 1]; xb, yb, _ = sp[j + 1]
        tx, ty = xb - xa, yb - ya
        n = math.hypot(tx, ty) or 1
        nx, ny = ty / n, -tx / n
        if nx * L2[0] + ny * L2[1] < 0: nx, ny = -nx, -ny             # vers la lumière
        return x + nx * w * off, y + ny * w * off
    D.trait([decale(j, .28) for j in range(2, 7)], .35, c(m, 6))
    D.trait([decale(j, -.22) for j in range(3, 7)], .3, c(m, 2))
    # la touffe blanche du bout : trois mèches pointues
    (xb, yb, _), (xa, ya, _) = sp[-2], sp[-3]
    ang = math.atan2(sp[-1][1] - ya, sp[-1][0] - xa)
    T = [(xa + 1.6 * math.cos(ang + 1.6), ya + 1.6 * math.sin(ang + 1.6))]
    for k in range(7):
        d = .9 - 1.8 * k / 6
        rr = 2.6 if k % 2 == 0 else 1.2
        T.append((xb + rr * math.cos(ang + d), yb + rr * math.sin(ang + d)))
    T.append((xa + 1.6 * math.cos(ang - 1.6), ya + 1.6 * math.sin(ang - 1.6)))
    D.poly(T, peint(bt, plus(sphere(xb - .8, yb - .9, 3.0, 3.0, .5, .55), relief(T, .4, 0, .15)), lo=2))


# ---------------------------------------------------------------------------
# LES MEMBRES
# ---------------------------------------------------------------------------
def bras_lointain(D):
    (ex, ey), (cx_, cy_), (mx, my) = BRAS['B']
    A.membre_doux(D, [(ex, ey, 5.0), (cx_, cy_, 4.0)], 'brasB', k=.85)
    A.pointes(D, [(ex + 2.2, ey + 1.0), (cx_ + 2.0, cy_)], 'brasB', lambda u, v: .3, long=1.0, pas=1.4, dehors=1)
    # l'avant-bras dans un brassard d'acier
    P = A.membre_metal(D, (cx_, cy_), (mx, my - .6), 4.0, 3.6, 'brassard', k=.85)
    for t in (.3, .65):
        x, y = cx_ + (mx - cx_) * t, cy_ + (my - cy_) * t
        D.trait([(x - 1.9, y + .5), (x + 1.7, y - .5)], .3, c('brassard', 1))
    D.poly(ovale(mx, my + .2, 2.4, 2.1), peint('brasB', sphere(mx - .6, my - .6, 2.6, 2.4, .12, .65), lo=1, hi=5))
    for dx in (-1.4, 0, 1.4):
        G = [(mx - .6 + dx, my + 1.4), (mx + .5 + dx, my + 1.4), (mx + 1.2 + dx, my + 4.2)]
        D.poly(G, peint('griffe', relief(G, .4, .5, .5, .3)))


def jambe(D, pts, cuisse, tibia, w=(6.4, 4.0), loin=False):
    (hx_, hy), (gx, gy), (px_, py_) = pts
    k = .85 if loin else 1.0
    # la cuisse de renard, en fourrure, mèches au bord arrière
    A.membre_doux(D, [(hx_, hy - .6, w[0] + .8), (gx, gy, w[0] * .7)], cuisse, k=k)
    A.pointes(D, [(hx_ - w[0] * .5, hy + 1.0), (gx - w[0] * .32, gy + .2)], cuisse, lambda u, v: .32 * k, long=1.2,
              pas=1.4, dehors=-1)
    A.meches(D, cuisse, [[(hx_ + .4, hy + 1.6), (gx - .2, gy - 1.6)], [(hx_ - 1.4, hy + 2.6), (gx - 1.4, gy - 1.0)]],
             k_sombre=2, k_clair=5 if not loin else 4, e=.3)
    # le tibia d'acier : coque, vérin, genouillère
    A.membre_metal(D, (gx, gy), (px_, py_ - .4), w[1], w[1] * .86, tibia, k=k)
    D.trait([(gx - 1.4, gy + 2.0), (px_ - 1.2, py_ - 1.0)], .45, c(tibia, 1))
    D.trait([(gx - 1.6, gy + 2.0), (px_ - 1.4, py_ - 1.0)], .25, c(tibia, 5 if not loin else 4))
    G = ovale(gx, gy, 2.4, 2.0)
    D.poly(G, peint(tibia, plus(sphere(gx - .5, gy - .5, 2.6, 2.2, .14, .65, .7, 10), k=k)))
    A.rivet(D, gx, gy, tibia, .4)
    # le pied : semelle d'acier, deux griffes
    x = px_
    Pd = [(x - 2.8, 56.0), (x + 3.4, 55.8), (x + 5.4, 58.4), (x + 5.6, 59.8), (x - 3.2, 59.8)]
    D.poly(Pd, peint(tibia, plus(lin(-.03, -.1, .48, x + 1, 57.6), relief(Pd, .6, 0, .35, .3), k=k)))
    D.rect(x - 3.2, 59.3, x + 5.6, 59.9, c(tibia, 0))
    for dx in (4.4, 5.8):
        G = [(x + dx - .8, 58.0), (x + dx + .3, 58.0), (x + dx + 1.6, 59.9), (x + dx - .6, 59.9)]
        D.poly(G, peint('griffe', plus(relief(G, .4, .5, .5, .3), k=k)))


# ---------------------------------------------------------------------------
# LE TORSE DE CYBORG
# ---------------------------------------------------------------------------
def corps(D):
    F = [(15.4, 23.4), (33.6, 23.0), (35.0, 30.0), (33.4, 42.6), (17.0, 42.8), (14.6, 30.0)]
    D.poly(F, peint('fourrure', plus(cylindre((25, 22), (25, 43), 10, .14, .72), relief(F, .8, 0, .2))))
    # le poitrail blanc en mèches, qui déborde sous le plastron
    Vt = ovale(26.6, 37.8, 6.2, 4.6)
    D.poly(Vt, peint('ventre', plus(sphere(25.6, 36.6, 6.6, 5.2, .2, .7), relief(Vt, .5, 0, .15))))
    A.pointes(D, [(20.8, 41.6), (26.6, 42.6), (32.4, 41.4)], 'ventre', lambda u, v: .5, long=1.4, pas=1.6, dehors=-1)
    A.meches(D, 'ventre', [[(22.6, 38.6), (23.4, 41.4)], [(25.6, 39.0), (26.0, 42.0)], [(28.8, 38.8), (29.2, 41.6)]],
             k_sombre=2, k_clair=4, e=.3)
    # la touffe de l'épaule lointaine et le bord de fourrure du flanc
    A.pointes(D, [(33.6, 24.0), (35.0, 30.0), (34.2, 38.0)], 'fourrure', lambda u, v: .28, long=1.3, pas=1.5,
              dehors=1)
    # l'abdomen : trois lames d'acier
    for j in range(3):
        P = lame_pts(20.4 + .4 * j, 32.4 - .3 * j, 32.6 + 1.6 * j, 1.5, .25, -.1)
        A.plaque(D, P, 'abdo', .42 - .06 * j, (-.01, 0), .4, .5, .3, .25)
    # le plastron : deux pectoraux bombés, le sillon du sternum, les évents
    for P, b in (([(19.4, 24.4), (26.2, 24.4), (26.4, 31.6), (23.4, 33.0), (19.8, 31.6)], .55),
                 ([(26.6, 24.4), (33.0, 24.2), (33.4, 30.6), (30.4, 32.6), (26.8, 31.6)], .42)):
        xs = [p[0] for p in P]; ys = [p[1] for p in P]
        cx, cy = sum(xs) / len(xs), sum(ys) / len(ys)
        D.poly(P, peint('plastron', plus(sphere(cx - .6, cy - .8, 4.6, 4.6, .14, b, .6, 8), relief(P, .6, 0, .35),
                                         reflet(-35, -1.0, .7, .3, cx, cy))))
        for p in (P[0], P[1]):
            A.rivet(D, p[0] + (cx - p[0]) * .22, p[1] + (cy - p[1]) * .22, 'plastron', .4)
    for y in (27.6, 28.8, 30.0):
        D.trait([(29.6, y), (32.2, y - .2)], .4, c('plastron', 0))
        D.trait([(29.6, y - .4), (32.2, y - .6)], .25, c('plastron', 5))
    # le cœur rouge, dans son cerclage d'acier, qui luit en dégradé
    D.poly(ovale(26.4, 28.8, 2.5, 2.5), peint('plastron', relief(ovale(26.4, 28.8, 2.5, 2.5), .6, .3, .5, .3)))
    D.poly(ovale(26.4, 28.8, 1.8, 1.8), peint('coeur', lambda u, v: 1.0 - math.hypot(u - 26.0, v - 28.4) / 2.2))
    D.rect(25.8, 28.0, 26.2, 28.4, c('coeur', 4))
    # les câbles qui plongent dans la fourrure
    D.trait([(20.4, 32.4), (19.2, 34.6), (19.6, 38.0)], .6, c('cable', 1))
    D.trait([(20.2, 32.4), (19.0, 34.6)], .25, c('cable', 2))
    D.trait([(22.2, 33.4), (21.4, 36.0), (22.0, 39.0)], .55, c('lueur', 1))
    D.trait([(22.0, 33.6), (21.2, 35.8)], .25, c('lueur', 3))


# ---------------------------------------------------------------------------
# LA TÊTE DE RENARD CYBORG
# ---------------------------------------------------------------------------
def tete(D, rugit):
    # l'oreille lointaine (derrière) et la proche : creux sombre, bord en mèches
    for O, I, k in (([(19.4, 12.4), (18.8, 1.2), (24.8, 8.2)], [(20.2, 10.2), (19.8, 4.0), (23.0, 8.2)], .8),
                    ([(25.6, 9.4), (29.4, .6), (32.0, 10.4)], [(27.2, 9.0), (29.2, 3.4), (30.6, 9.6)], 1.0)):
        D.poly(O, peint('oreille', plus(relief(O, .8, .4, .5), k=k), lo=1))
        D.poly(I, peint('oreilleI', lin(0, .06, .1, 0, 3), hi=2))
        D.trait([I[0], (I[1][0] + .6, I[1][1] + 2.4)], .3, c('museau', 3))
    # le crâne et les joues
    T = ovale(25.6, 14.6, 7.4, 6.6)
    D.poly(T, peint('tete', plus(sphere(24.6, 13.0, 8.0, 7.2, .14, .78, .2), relief(T, .6, 0, .2))))
    # le museau long, la ligne du dessus éclairée
    M = [(28.6, 13.8), (34.0, 14.4), (40.2, 16.2), (41.4, 17.8), (39.8, 19.8), (34.0, 21.2), (30.4, 21.6)]
    D.poly(M, peint('museau', plus(lin(-.01, -.07, .7, 34, 17), relief(M, .6, 0, .25))))
    D.poly([(28.6, 13.6), (34.0, 14.2), (40.0, 16.0), (37.0, 16.6), (31.0, 16.0)],
           peint('tete', lin(-.02, -.06, .6, 33, 15), lo=2))             # le chanfrein orange
    # la joue blanche en mèches
    J = ovale(23.6, 20.2, 4.8, 2.8)
    D.poly(J, peint('museau', plus(sphere(22.6, 19.4, 5.2, 3.2, .2, .66), relief(J, .5, 0, .2))))
    A.pointes(D, [(19.4, 21.2), (22.4, 23.0), (26.6, 22.8)], 'museau', lambda u, v: .45, long=1.2, pas=1.3, dehors=-1)
    # le nez brillant, les moustaches
    D.poly(ovale(40.6, 16.9, 1.3, 1.1), peint('nez', sphere(40.2, 16.5, 1.4, 1.2, .1, .8, .9, 8)))
    for (y0, y1) in ((18.2, 17.2), (19.0, 19.6)):
        D.trait([(37.0, y0), (43.8, y1)], .3, c('museau', 1))
    # la moitié du crâne en plaques de métal, rivetée
    Cr = [(18.4, 10.6), (24.0, 8.4), (28.6, 9.2), (29.6, 13.0), (27.0, 16.6), (21.6, 17.4), (18.4, 15.0)]
    for P in ([(18.4, 10.6), (24.0, 8.4), (23.6, 13.2), (18.6, 13.6)],
              [(24.2, 8.4), (28.6, 9.2), (29.6, 13.0), (23.8, 13.2)],
              [(18.6, 13.8), (23.6, 13.4), (22.8, 17.2), (18.4, 15.0)],
              [(23.8, 13.4), (29.4, 13.2), (27.0, 16.6), (23.0, 17.2)]):
        A.plaque(D, P, 'crane', .46, (-.03, -.03), .5, .55, .3, .3)
    for (x, y) in ((19.6, 11.2), (22.8, 9.4), (25.4, 9.6), (19.8, 14.4), (24.6, 16.0)):
        A.rivet(D, x, y, 'crane', .35)
    # l'antenne et sa diode
    D.trait([(21.0, 9.4), (19.4, 4.8)], .5, c('crane', 2))
    D.trait([(20.8, 9.2), (19.2, 4.8)], .25, c('crane', 5))
    D.poly(ovale(19.3, 4.4, .7, .7), peint('oeil', sphere(19.1, 4.2, .8, .8, .3, .7)))
    # l'œil rouge cybernétique : cerclage, lentille en dégradé, balayage
    D.poly(ovale(27.0, 12.8, 2.0, 1.8), peint('crane', relief(ovale(27.0, 12.8, 2.0, 1.8), .5, .25, .5)))
    D.poly(ovale(27.0, 12.8, 1.3, 1.2), peint('oeil', lambda u, v: 1.0 - math.hypot(u - 26.6, v - 12.4) / 1.7))
    D.rect(26.4, 12.2, 26.8, 12.6, c('oeil', 4))
    D.rect(28.8, 14.4, 30.0, 14.8, c('oeil', 3))
    # l'œil de renard, jaune, en amande, la pupille fendue, le sourcil froncé
    E = [(30.4, 13.4), (32.0, 12.2), (34.0, 12.0), (34.4, 13.2), (32.8, 14.4), (31.0, 14.4)]
    D.poly(E, peint('oeilR', lin(0, .2, .55, 0, 12.4)))
    D.rect(32.4, 12.2, 32.9, 14.2, c('pupille', 0))
    D.rect(31.2, 12.8, 31.6, 13.2, c('oeilR', 3))
    D.trait([(29.8, 12.0), (32.0, 11.0), (34.6, 10.8)], .7, c('pupille', 0))
    D.trait([(30.0, 11.6), (32.0, 10.6)], .3, c('tete', 5))
    # la gueule
    if rugit:
        G = [(30.8, 18.6), (41.0, 18.4), (40.0, 23.4), (31.4, 21.8)]
        D.poly(G, peint('gueule', lin(0, -.2, .9, 35, 19)))
        for x in (32.6, 35.0, 37.4):
            D.poly([(x, 18.5), (x + 1.0, 18.5), (x + .5, 20.0)], peint('dents', lin(0, -.1, .9, 0, 18.5)))
            D.poly([(x + .4, 22.2), (x + 1.4, 22.4), (x + .9, 20.8)], peint('dents', lin(0, .1, .6, 0, 22)))
        D.poly([(30.6, 21.6), (40.2, 23.2), (39.0, 24.4), (31.4, 23.4)], peint('museau', lin(0, -.08, .5, 34, 23)))
    else:
        D.trait([(31.2, 19.8), (34.8, 19.6), (39.6, 19.0)], .55, c('gueule', 0))
        D.poly([(33.8, 19.6), (34.8, 19.6), (34.3, 21.0)], peint('dents', lin(0, .1, .7, 0, 19.6)))
        D.poly([(36.4, 19.4), (37.2, 19.4), (36.8, 20.4)], peint('dents', lin(0, .1, .7, 0, 19.4)))


# ---------------------------------------------------------------------------
# LE BRAS-CANON
# ---------------------------------------------------------------------------
def bras_canon(D):
    (ex, ey), (cx_, cy_), (mx, my) = BRAS['A']
    A.membre_doux(D, [(ex, ey, 6.4), (cx_, cy_, 5.6)], 'brasP')
    A.pointes(D, [(ex - 3.0, ey + 1.6), (cx_ - 2.8, cy_)], 'brasP', lambda u, v: .3, long=1.2, pas=1.5, dehors=-1)
    # le fût : un gros cylindre d'acier de l'épaule à la bouche
    a, b = (cx_, cy_), (30.0, 33.8)
    P = fuseau([(a[0], a[1], 6.2), (b[0], b[1], 6.0)])
    D.poly(P, peint('canon', metal(a, b, 3.1, .12, .52, .5, .22, .2)))
    # la rainure, les frettes, le vérin du dessus, les diodes
    D.trait([(18.6, 31.6), (28.6, 32.6)], .5, c('canon', 1))
    for x in (20.8, 24.2, 27.4):
        Fr = [(x - .7, 30.4), (x + .7, 30.5), (x + .5, 37.0), (x - .9, 36.9)]
        D.poly(Fr, peint('canon', plus(cylindre((x - 3, 33.6), (x + 3, 33.6), 3.4, .1, .6, .5), relief(Fr, .4, 0, .3)),
                         lo=1))
    V_ = [(18.4, 28.2), (26.8, 28.6), (26.6, 29.8), (18.2, 29.6)]
    A.plaque(D, V_, 'canon', .5, (-.02, -.05), .45, .5, .3, .3)
    D.rect(18.0, 27.8, 19.2, 30.0, c('canon', 1))
    for x in (22.6, 25.8):
        D.rect(x, 35.0, x + .6, 35.6, c('lueur', 3))
        D.rect(x, 35.0, x + .3, 35.3, c('lueur', 4))
    # la bouche du canon : un manchon à évents, la gueule qui rougeoie
    Bo = [(29.4, 30.2), (33.8, 30.6), (34.0, 37.2), (29.6, 37.4)]
    A.plaque(D, Bo, 'bouche', .4, (-.03, -.03), .5, .55, .3, .35)
    for y in (31.6, 35.8):
        D.trait([(29.8, y), (33.4, y + .1)], .3, c('bouche', 1))
    D.poly(ovale(33.4, 33.9, 1.3, 2.3), peint('lueur', lambda u, v: 1.05 - math.hypot((u - 33.6) * 1.3, v - 33.7) / 2.2))
    D.rect(33.2, 33.0, 33.8, 33.6, c('lueur', 4))
    # l'épaulière à lames, par-dessus
    for j in (1, 0):
        P = lame_pts(13.6 - .3 * j, 21.0 + .2 * j, 23.6 + 2.0 * j, 2.6, .9, .4)
        A.plaque(D, P, 'epaule', .48 - .07 * j, (-.02, -.04), .5, .6, .3, .35)
    cap = [(13.8, 24.4), (14.8, 22.0), (17.4, 21.2), (20.2, 22.0), (21.2, 24.2), (17.4, 25.0)]
    A.plaque(D, cap, 'epaule', .55, (-.03, -.05), .5, .6, .3, .4)
    A.rivet(D, 17.4, 23.0, 'epaule', .4)


def formes(nom='normale'):
    rugit = POSES[nom]['visage'] == 'rugit'
    D = Dessin(MAT)
    for i, nomq in enumerate(('Queues A', 'Queues B', 'Queues C')):
        D.calque(nomq, nomq)
        for j, a in enumerate(ANGLES_Q[3 * i:3 * i + 3]):
            longueur = 16.5 + 7.5 * math.sin(math.radians(-a)) - 1.8 * ((i + j) % 2)
            queue(D, a, longueur, 3 * i + j)
    D.calque('Bras lointain', 'Bras lointain'); bras_lointain(D)
    D.calque('Jambe lointaine', 'Jambe lointaine'); jambe(D, JAMBE['B'], 'jambeB', 'tibiaB', (6.0, 3.8), True)
    D.calque('Jambe proche', 'Jambe proche'); jambe(D, JAMBE['A'], 'jambeA', 'tibiaA', (6.6, 4.2))
    D.calque('Corps', 'Corps'); corps(D)
    D.calque('Tête', 'Tête'); tete(D, rugit)
    D.calque('Bras proche', 'Bras proche'); bras_canon(D)
    return D


PARTIES, DEVANT, BASE = V.PARTIES, V.DEVANT, V.BASE
F = Fiche(formes, PARTIES, BASE)
rendu = F.rendu


def sans_devant(nom='normale'):
    return F.sans(DEVANT, nom)


CLE = 'kyubi_smasher_c:96x120:normale'
NOM_JS, SORTIE = V.NOM_JS, 'kyubi_smasher_c-hd-anim.donnees.js'
FLOTTANT, VARIANTE_PIECE, REDRESSER = V.FLOTTANT, V.VARIANTE_PIECE, V.REDRESSER
_d, VISAGES = F.charger(MOI, {'rugit': 'rugit'})


def dessin():
    return _d


CONTOURS = F.contours(MAT)
PIECES, RACINE, FANTOME = V.PIECES, V.RACINE, V.FANTOME
REPOS_BRAS, bras = V.REPOS_BRAS, V.bras
CAPES = ('queues_a', 'queues_b', 'queues_c')
GENOU = V.GENOU


def completer(pieces, devant):
    d = dessin()
    B.peindre_dessous(pieces, devant, d, sans_devant('normale'), (('Corps', 'torse'),),
                      lambda n: n.startswith('bras_p'))
    # le haut des membres et la racine des queues, cachés dans le corps
    for calque, piece, regle in (('Bras lointain', 'bras_l_haut', lambda x, y: not V.avant_l(x, y)),
                                 ('Jambe lointaine', 'cuisse_l', lambda x, y: y <= GENOU),
                                 ('Jambe proche', 'cuisse_p', lambda x, y: y <= GENOU),
                                 ('Queues A', 'queues_a', None), ('Queues B', 'queues_b', None),
                                 ('Queues C', 'queues_c', None)):
        paire = (calque, piece, regle) if regle else (calque, piece)
        B.peindre_dessous(pieces, devant, d, F.seul([calque]), (paire,),
                          lambda n: not n.startswith('queues'))


cache_permis = V.cache_permis
ANIMS = copy.deepcopy(V.ANIMS)
TENIR = V.TENIR
disque_dans = V.disque_dans
AU_SOL = copy.deepcopy(V.AU_SOL)
