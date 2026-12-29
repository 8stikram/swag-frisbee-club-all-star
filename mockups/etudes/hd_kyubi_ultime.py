# -*- coding: utf-8 -*-
# KYUBI-SMASHER, FORME ULTIME (ch. 6) : le kit commun aux 3 propositions.
# Ce qui doit rester LUI : le renard roux au poitrail crème, l'acier sombre, les
# lentilles rouges, les neuf queues. Ce qui change : le blindage saute, on voit le
# squelette de métal, les queues deviennent du chakra, et il est énorme.
import math, random
from hd_giga_sculpt import Sculpt, clamp, _norm, _lisse, courbe
from hd_jingle_ultime import tour, flammes
TOILE = (430, 330, 150, 122)
RAMPES = {
    'metal': ['#05060a', '#0c0f16', '#161b26', '#242c3a', '#384356', '#566478', '#8494a8', '#d4e0ec'],
    'chrome': ['#141824', '#283040', '#434e62', '#657389', '#8c9bb0', '#b4c1d0', '#dbe4ec', '#ffffff'],
    'roux': ['#2a0c08', '#4e160a', '#7a260c', '#a83c10', '#d45a16', '#f07e24', '#ffa848', '#ffd890'],
    'creme': ['#40281e', '#6a4a38', '#957258', '#bb9a7c', '#d8bfa2', '#eedcc4', '#fbf2e2', '#ffffff'],
    'chakra': ['#5a0c06', '#94200a', '#cc3c0c', '#f0601a', '#ff8a2a', '#ffb648', '#ffe282', '#fffbd8'],
    'rouge': ['#24040a', '#4e0a12', '#86141c', '#c42028', '#f03c38', '#ff7058', '#ffb098', '#fff0e4'],
    'or': ['#2a1206', '#4e2a0a', '#7c4c10', '#a87018', '#d09a28', '#ecc248', '#ffe684', '#fffbd8'],
    'vide': ['#030205', '#080509', '#100a10', '#1a1016', '#28181c', '#3a2424', '#503430', '#6e4c44'],
}


def neuf(sans=(), toile=TOILE):
    S = Sculpt(*toile, RAMPES); S.sans = set(sans)
    S.brillant = {'metal': .6, 'chrome': .6, 'rouge': .6, 'or': .5}
    return S


def queue(S, pts, z, w=17, graine=1, marque=True, bout=None):
    """Une queue de chakra : ventrue, le cœur clair, des langues de feu sur les bords,
    la marque noire qui court au milieu, le bout presque blanc."""
    S.nouveau()
    if S.calque in S.sans: return
    P = _lisse([(p[0], p[1], 0) for p in pts], 26); n = len(P); L = [0.0]
    for a, b in zip(P, P[1:]): L.append(L[-1] + math.hypot(b[0] - a[0], b[1] - a[1]))
    T = L[-1]; ph = graine * 1.7
    prof = lambda s: w * (.34 + .66 * math.sin(math.pi * min(1, s * .78 + .1)) ** 1.1) * (1 if s < .66 else max(0, (1 - s) / .34) ** .72)
    xs = [p[0] for p in P]; ys = [p[1] for p in P]; m = w * 1.5
    for X, Y, u, v in S._box(min(xs) - m, min(ys) - m, max(xs) + m, max(ys) + m):
        best = None
        for i in range(n - 1):
            x1, y1 = P[i][0], P[i][1]; dx, dy = P[i + 1][0] - x1, P[i + 1][1] - y1; l2 = dx * dx + dy * dy or 1e-9
            t = clamp(((u - x1) * dx + (v - y1) * dy) / l2); d = math.hypot(u - x1 - dx * t, v - y1 - dy * t)
            if best is None or d < best[0]: best = (d, (L[i] + (L[i + 1] - L[i]) * t) / T, 1 if (u - x1) * dy - (v - y1) * dx > 0 else -1)
        d, s, sg = best; r = prof(s); r0 = r
        # les langues : le bord ondule, en dents couchées vers le bout
        f = (s * T / 41 + ph + (.5 if sg > 0 else 0)) % 1; r *= 1 + .34 * (f ** 1.6 - .35) * (1 if .12 < s < .9 else .2)
        if r <= .4 or d > r: continue
        q = min(1, d / max(r0, .5)); lum = .86 - .62 * q ** 1.5 + (.06 if sg < 0 else -.05)
        raie = math.sin(q * 8 * sg + math.sin(s * T / 17 + ph) * 1.6 + s * 5); lum += .09 * raie * (1 - .5 * s)
        mat, e = 'chakra', clamp(lum, .08, 1)
        lm = .30 if .16 < s < .62 else 0
        if marque and lm and q < lm * math.sin(math.pi * (s - .16) / .46) * 1.1: mat, e = 'vide', .12 + .1 * (q < .1)
        if mat == 'chakra': e = clamp(e + .34 * max(0, s - .55))
        S._put(X, Y, z + (1 - q) * 5, (0, 0, 1), mat, e, 0.0, ('f', True))


def lentille(S, x, y, r, z):
    S.boule(x, y, r * 1.45, r * 1.45, z, 'metal', dz=3); S.disque_lum(x, y, r, r, z + 6, 'rouge', lambda u, v: clamp(.95 - math.hypot(u - x + r * .3, v - y + r * .3) / r * .55, .3, 1))


def vis(S, x, y, z=None):
    S.px(x, y, 'chrome', .95, 400); S.px(x + 1, y + 1, 'vide', .1, 400)


def vertebres(S, pts, z, r, n, pic=1.0, cote=-1):
    """La colonne chromée : des anneaux emboîtés, une épine par vertèbre."""
    P = _lisse([(p[0], p[1], 0) for p in pts], 40); pas = (len(P) - 1) / n
    for i in range(n):
        a, b = P[int(i * pas)], P[min(len(P) - 1, int((i + 1) * pas))]; mx, my = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
        an = math.atan2(b[1] - a[1], b[0] - a[0]); c, s = math.cos(an), math.sin(an); k = r * (1 - .25 * abs(i / n - .5))
        if pic: S.pointe((mx - c * k * .5, my - s * k * .5), (mx + c * k * .5, my + s * k * .5), (mx - s * -cote * k * 2.3 * pic - c * k * .6, my + c * -cote * k * 2.3 * pic - s * k * .6), z - 1, 'chrome')
        S.boule(mx, my, k * .72, k * 1.1, z + 2, 'chrome', ang=math.degrees(an), dz=k * .8)
        S.disque_lum(mx, my, k * .22, k * .22, z + k + 3, 'chakra', .7)


def cable(S, pts, z, r=2.4, mat='metal'):
    S.tube([(x, y, r) for x, y in pts], z, mat, relief=lambda u, v: (0, 0, -1.4 if int(u * .9 + v * .7) % 4 == 0 else 0))


def pod(S, x, y, k, z, ang=0, nx=3, ny=2):
    """Le caisson à missiles de l'épaule, ogives rouges visibles."""
    a = math.radians(ang); F = lambda u, v: (x + (u * math.cos(a) - v * math.sin(a)) * k, y + (u * math.sin(a) + v * math.cos(a)) * k)
    w, h = nx * 9 + 4, ny * 9 + 4
    S.plaque([F(-w * .5 - 16, -h * .5 - 5), F(w * .5 - 6, -h * .5 - 9), F(w * .5, -h * .5), F(-w * .5, -h * .5)], z - 1, 'chrome', biseau=2)
    S.plaque([F(-w * .5 - 16, -h * .5 - 5), F(-w * .5, -h * .5), F(-w * .5, h * .5), F(-w * .5 - 16, h * .5 - 4)], z - 2, 'metal', biseau=2)
    S.plaque([F(-w * .5, -h * .5), F(w * .5, -h * .5), F(w * .5, h * .5), F(-w * .5, h * .5)], z, 'metal', biseau=3)
    for i in range(nx):
        for j in range(ny):
            cx, cy = F((i - (nx - 1) / 2) * 9, (j - (ny - 1) / 2) * 9)
            S.boule(cx, cy, 4.1 * k, 4.1 * k, z + 3, 'vide', dz=-1); S.boule(cx, cy, 2.9 * k, 2.9 * k, z + 4, 'rouge', dz=3)


def canon(S, a, b, r, z, mat='metal', bouche=True, tubes=0):
    """Un canon : culasse, manchon à fentes, bouche où gronde le chakra."""
    ang = math.atan2(b[1] - a[1], b[0] - a[0]); c, s = math.cos(ang), math.sin(ang)
    if tubes:
        for i in range(tubes):
            o = (i - (tubes - 1) / 2) * r * 1.5 / tubes
            S.tube([(a[0] - s * o, a[1] + c * o, r * .42), (b[0] - s * o, b[1] + c * o, r * .36)], z + 4 - abs(o) * .2, 'chrome')
            S.boule(b[0] - s * o, b[1] + c * o, r * .26, r * .3, z + 12, 'vide', dz=0)
        for k in (.42, .86):
            m = (a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k); S.boule(m[0], m[1], r * .34, r * 1.12, z + 10, mat, ang=math.degrees(ang), dz=5)
        tour(S, a, (a[0] + (b[0] - a[0]) * .34, a[1] + (b[1] - a[1]) * .34), [(0, r * .8), (.3, r * 1.25), (1, r * 1.15)], z + 6, mat, .06)
        return
    tour(S, a, b, [(0, r * .8), (.15, r * 1.15), (.4, r * 1.1), (.46, r * .8), (.82, r * .78), (.86, r * 1.1), (1, r * 1.05)], z, mat, .08,
         dt=lambda t, q: (-2.4 if .5 < t < .8 and int(t * 60) % 4 == 0 and abs(q) < .7 else 0) + (.9 if .87 < t < .9 else 0))
    if bouche:
        x, y = b[0] + c * r * .1, b[1] + s * r * .1; de = math.degrees(ang)
        S.boule(x, y, r * .42, r * .92, z + r * .9, 'vide', ang=de, dz=1)
        S.disque_lum(x, y, r * .28, r * .66, z + r * .9 + 3, 'chakra', lambda u, v: clamp(1 - math.hypot(u - x, v - y) / r * .8, .35, 1), de)


def griffes(S, x, y, k, z, ang=0, mat='metal', ouvert=1.0):
    """La main : paume blindée, quatre doigts à phalanges, griffes chromées."""
    a = math.radians(ang); F = lambda u, v: (x + (u * math.cos(a) - v * math.sin(a)) * k, y + (u * math.sin(a) + v * math.cos(a)) * k)
    S.boule(*F(0, 0), 11 * k, 12 * k, z, mat, ang=ang, dz=8 * k)
    for i, (v, e) in enumerate(((-9, -.55), (-3, -.18), (3.5, .16), (9, .5))):
        e *= ouvert; p1 = F(8, v); p2 = F(19, v + e * 16); p3 = F(28, v + e * 24 + 3)
        S.tube([(*p1, 4 * k), (*p2, 3.4 * k)], z + 5 - i, mat); S.boule(*p2, 3.6 * k, 3.6 * k, z + 8 - i, 'chrome', dz=3)
        t = F(43, v + e * 27 + 8); S.tube([(*p2, 3 * k), (*p3, 2.5 * k)], z + 5 - i, mat)
        L = math.hypot(t[0] - p3[0], t[1] - p3[1]) or 1; nx, ny = -(t[1] - p3[1]) / L * 3.1 * k, (t[0] - p3[0]) / L * 3.1 * k
        S.pointe((p3[0] + nx, p3[1] + ny), (p3[0] - nx, p3[1] - ny), t, z + 9 - i, 'chrome')
    S.disque_lum(*F(0, 0), 4 * k, 4 * k, z + 11 * k, 'chakra', .8)


def patte(S, h, g, c, p, z, k=1.0, fourrure=True):
    """La patte arrière : cuisse rousse déchirée sur le vérin, jarret nu, pied griffu."""
    S.tube([(*h, 10 * k), (*g, 7 * k)], z, 'metal'); cable(S, [(h[0] + 8 * k, h[1]), ((h[0] + g[0]) / 2 + 13 * k, (h[1] + g[1]) / 2), (g[0] + 4 * k, g[1])], z + 9, 1.8 * k, 'rouge')
    if fourrure:
        S.boule((h[0] * .68 + g[0] * .32), (h[1] * .68 + g[1] * .32), 17 * k, 23 * k, z + 1, 'roux', ang=math.degrees(math.atan2(g[1] - h[1], g[0] - h[0])) - 90, dz=13 * k, relief=poils)
        meches(S, [(h[0] + (g[0] - h[0]) * .62 - 11 * k, h[1] + (g[1] - h[1]) * .62), (h[0] + (g[0] - h[0]) * .72 + 11 * k, h[1] + (g[1] - h[1]) * .62)], z + 9, 5, 12 * k, 90)
    tour(S, g, c, [(0, 9 * k), (.3, 10 * k), (.8, 6 * k), (1, 7 * k)], z + 6, 'chrome', .05, dt=lambda s, q: -2 if abs(s - .5) < .03 or abs(q - .3) < .05 else 0)
    S.boule(*g, 9.5 * k, 9.5 * k, z + 12, 'metal', dz=8); lentille(S, g[0], g[1], 2.6 * k, z + 19)
    S.tube([(*c, 6 * k), (p[0] - 6 * k, p[1] - 9 * k, 7 * k)], z + 7, 'metal'); S.boule(*c, 7 * k, 7 * k, z + 12, 'chrome', dz=6)
    S.boule(p[0] + 2 * k, p[1] - 6 * k, 15 * k, 8 * k, z + 9, 'metal', dz=8)
    for i, o in enumerate((-9, 0, 9)):
        S.tube([(p[0] + o * k + 3, p[1] - 6 * k, 4.6 * k), (p[0] + o * k + 12 * k, p[1] - 3.5 * k, 3.4 * k)], z + 14 + i, 'metal'); S.pointe((p[0] + o * k + 13 * k, p[1] - 7 * k), (p[0] + o * k + 13 * k, p[1]), (p[0] + o * k + 24 * k, p[1] + .5), z + 15 + i, 'chrome')


def poils(u, v):
    w = math.sin(u / 1.5 + math.sin(v / 9 + u / 23) * 1.1 + v / 6); g = math.sin(u / 7 + v / 13); return (w * .3 + g * .12, .1, (-.9 if w > .8 and g > -.4 else 0) + (.5 if w < -.85 and g > .2 else 0))


def meches(S, seg, z, n, h, ang, mat='roux', graine=3):
    """Une frange de poils arrachés, du seg vers `ang` (90 = vers le bas)."""
    r = random.Random(graine); (x1, y1), (x2, y2) = seg; L = math.hypot(x2 - x1, y2 - y1) or 1; tx, ty = (x2 - x1) / L, (y2 - y1) / L; w = L / n * .8
    for i in range(n):
        k = (i + .5) / n; x, y = x1 + (x2 - x1) * k, y1 + (y2 - y1) * k; a = math.radians(ang + r.uniform(-20, 20)); l = h * r.uniform(.7, 1.3)
        S.pointe((x - tx * w, y - ty * w), (x + tx * w, y + ty * w), (x + math.cos(a) * l, y + math.sin(a) * l), z + (i % 2) * 2, mat, spec=0)


def tete(S, x, y, k, z, ang=0, gueule=1.0, peau=.5):
    """La tête, tournée à droite : crâne d'acier, moitié encore rousse, long museau,
    la gueule ouverte sur la fournaise, un œil jaune, une lentille rouge."""
    a = math.radians(ang); F = lambda u, v: (x + (u * math.cos(a) - v * math.sin(a)) * k, y + (u * math.sin(a) + v * math.cos(a)) * k)
    Q = lambda L: [F(*p) for p in L]
    # les oreilles : la lointaine rousse, la proche en lame d'acier au creux rouge
    S.plaque(Q([(4, -14), (12, -50), (22, -12)]), z - 6, 'roux', biseau=4); S.plaque(Q([(9, -16), (13, -38), (18, -14)]), z - 1, 'vide', biseau=2)
    S.plaque(Q([(-26, -8), (-24, -36), (-15, -58), (-6, -34), (-2, -14)]), z + 14, 'metal', biseau=4); S.plaque(Q([(-19, -14), (-18, -32), (-14, -46), (-9, -30), (-7, -16)]), z + 19, 'rouge', biseau=3)
    S.ligne(Q([(-15, -57), (-24, -36), (-26, -10)]), 'chrome', .9)
    # la mâchoire du bas, puis la fournaise, puis le haut
    j = 15 * gueule
    S.plaque(Q([(-6, 12), (14, 12 + j * .5), (52, 9 + j), (58, 12 + j), (50, 19 + j), (20, 22 + j * .7), (-8, 22)]), z + 4, 'metal', biseau=4)
    S.flamme(Q([(4, 6), (50, 4), (54, 11 + j), (14, 14 + j * .5), (0, 14)]), z + 3, 'chakra', lambda u, v: clamp(1 - math.hypot(u - F(8, 10)[0], v - F(8, 10)[1]) / (52 * k), .12, 1))
    for i in range(7): S.pointe(F(17 + i * 5.6 - 2.4, 13 + j * (.52 + i * .062)), F(17 + i * 5.6 + 2.4, 13 + j * (.52 + i * .07)), F(18 + i * 5.6, 4 + j * (.52 + i * .06) - (3 if i == 6 else 0)), z + 9, 'chrome')
    S.boule(*F(0, 0), 26 * k, 21 * k, z + 6, 'metal', ang=ang, dz=18 * k)
    # le crâne : trois plaques vissées sur l'acier nu
    S.plaque(Q([(-22, -4), (-16, -14), (-3, -12), (1, -3), (-2, 8), (-10, 13), (-19, 9)]), z + 23, 'metal', biseau=3, bombe=(-.25, -.3), spec=.3)
    S.plaque(Q([(3, 4), (16, 5), (13, 13), (4, 16), (-4, 14)]), z + 22, 'metal', biseau=2.5, bombe=(-.1, .1))
    S.plaque(Q([(6, -13), (28, -9), (56, -3), (66, 1), (66, 6), (58, 9), (30, 11), (6, 12)]), z + 14, 'chrome', biseau=6, bombe=(0, -.25))
    S.plaque(Q([(18, 3), (58, 2), (62, 9), (30, 13), (10, 14)]), z + 15, 'creme', biseau=3)
    for i in range(8): S.pointe(F(17 + i * 5.6 - 2.6, 11), F(17 + i * 5.6 + 2.6, 10.5), F(17 + i * 5.6, 19 + (5 if i == 6 else 0)), z + 17, 'chrome')
    S.boule(*F(65, 0), 5 * k, 4.4 * k, z + 21, 'vide', dz=5, spec=.8)
    # la fourrure arrachée : elle couvre encore l'arrière du crâne et le dessus du museau
    S.plaque(Q([(-24, -12), (-8, -21), (12, -19), (34, -9), (50, -4), (36, 0), (22, -4), (14, 4), (4, -4), (-4, 6), (-12, -2), (-20, 6)]), z + 22, 'roux', biseau=4, relief=poils)
    # l'œil vivant (la braise), la lentille, les plaques, les vis
    S.plaque(Q([(10, -9), (27, -5), (23, 2), (13, 1)]), z + 27, 'vide', biseau=1.5)
    S.flamme(Q([(13, -7), (26, -4), (21, .5), (15, -.5)]), z + 30, 'chakra', .95); S.ligne(Q([(19, -6), (19.4, 0)]), 'vide', .1)
    S.plaque(Q([(6, -13), (29, -8), (28, -5), (8, -9)]), z + 32, 'metal', biseau=2)
    lentille(S, *F(-9, 1), 4.6 * k, z + 25)
    S.ton(Q([(34, -1), (60, 3)]), -2); S.ton(Q([(-2, 14), (12, 12)]), -2)
    # les coutures du crâne et l'impact qui a arraché la peau
    for L in ([(-22, -4), (-14, -8), (-3, -9), (4, -2)], [(-10, 7), (-2, 12), (4, 20)], [(3, 4), (8, 10), (16, 11)], [(-20, 8), (-12, 9), (-8, 17)], [(38, -5), (40, 3)], [(50, -3), (51, 4)]):
        S.ton(Q(L), -2.6); S.ton([(x + .9, y + .9) for x, y in Q(L)], 1.1)
    for p in ((30, 7), (44, 6), (-18, 10), (-5, 16), (9, 14), (-17, -6)): vis(S, *F(*p))
    # la joue : une frange de poils
    meches(S, [F(-24, 2), F(-8, 20)], z + 20, 5, 17 * k, 150 + ang, 'creme', 5); meches(S, [F(-27, -10), F(-18, 12)], z + 18, 5, 20 * k, 170 + ang, 'roux', 8)
    cable(S, Q([(-16, 16), (-6, 26), (10, 22)]), z + 16, 2 * k, 'rouge')


def cage(S, x, y, w, h, z, n=4, ang=0):
    """La cage thoracique d'acier autour du réacteur de chakra."""
    S.boule(x, y, w * .92, h * .95, z - 14, 'vide', dz=6)
    S.disque_lum(x + w * .1, y, w * .52, h * .56, z - 4, 'chakra', lambda u, v: clamp(1.05 - math.hypot((u - x - w * .1) / w, (v - y) / h) * 1.5, .05, 1))
    for i in range(n):
        t = (i + .5) / n * 2 - 1; yy = y + t * h * .82; ww = w * math.sqrt(max(.1, 1 - t * t * .62))
        for sg in (-1, 1):
            S.tube([(x + w * .1 - sg * 0, yy + h * .1, 2.6), (x + w * .1 + sg * ww * .62, yy + h * .16, 4), (x + sg * ww, yy - h * .05, 4.4), (x + sg * ww * .96, yy - h * .2, 3)], z + 4, 'chrome')
    S.tube([(x + w * .1, y - h * .9, 5), (x + w * .12, y, 6), (x + w * .1, y + h * .8, 3.6)], z + 8, 'metal', anneaux=n * 2)


def plaque_armure(S, P, z, mat='metal', bord='chrome'):
    S.plaque(P, z, mat, biseau=4, bombe=(-.1, -.2)); S.ligne(P + [P[0]], bord, .62)
