# -*- coding: utf-8 -*-
# TORBJARIO FÉLISTEVE, FORME ULTIME (ch. 9) : le kit commun aux 3 propositions du ROBOT EN BLOCS.
# Demande du joueur : « robot en bloc, inspi de la tourelle de Torbjörn en forme max, avec la tête de case de Mario ».
# Chaque perso de la fusion doit se lire :
#   TORBJÖRN : la tourelle niveau 3 (anneau rouge, deux longs canons, boucliers blancs, lance-roquettes à 4 tubes jaunes), la barbe tressée.
#   STEVE    : tout est en CUBES à gros pixels (herbe, pierre, TNT, lave).
#   MARIO    : la tête en bloc doré à point d'interrogation, la casquette, la moustache, les tuyaux verts.
#   FÉLIX    : le marteau doré, l'immeuble en briques.
import math, random
from hd_giga_sculpt import Sculpt, clamp, _norm
RAMPES = {
    'or': ['#2c1404', '#5c2c06', '#90520a', '#c07e12', '#e6a820', '#fac83a', '#ffe47c', '#fffadc'],
    'rouge': ['#22040c', '#4a0a16', '#7e1420', '#b42428', '#dc3c34', '#f46450', '#ffa088', '#ffe4d8'],
    'acier': ['#080a12', '#141a28', '#262e40', '#3e485e', '#5c6880', '#8490a4', '#b4bece', '#f0f6fe'],
    'pierre': ['#14141c', '#282a34', '#40424c', '#5c5e66', '#7a7c80', '#9a9c9a', '#bcbeb8', '#e4e6dc'],
    'terre': ['#1a0c08', '#341a10', '#54301c', '#74462a', '#94603a', '#b27e50', '#d0a274', '#ecd0a8'],
    'herbe': ['#06180e', '#0e3018', '#1c5022', '#30762a', '#4c9c34', '#72c040', '#a4de60', '#e0f8a8'],
    'feu': ['#4a0a06', '#8c1c08', '#d03e0c', '#f46a14', '#ff9a24', '#ffc63e', '#ffea82', '#fffbe0'],
    'poil': ['#3a0e06', '#6e240a', '#a44010', '#d4641a', '#f08a2c', '#ffae4c', '#ffd284', '#fff0cc'],
    'blanc': ['#1c2030', '#383f58', '#5c6684', '#8690ac', '#adb6ca', '#cfd6e2', '#e9eef4', '#ffffff'],
}
BAY = ((0, .5), (.75, .25))
h2 = lambda u, v: (lambda h: h - math.floor(h))(math.sin(int(u) * 12.9 + int(v) * 78.2) * 43758.5)


def neuf(sans=(), toile=(520, 440, 250, 226)):
    S = Sculpt(*toile, RAMPES); S.sans = set(sans); S.brillant = {'or': .4, 'acier': .45, 'rouge': .35, 'blanc': .4}; return S


def use(u, v):
    h = h2(u, v); return (0, 0, -.7 if h < .035 else .6 if h > .975 else (-.8 if (u * .8 + v * 1.4) % 41 < .9 and h < .7 else 0))


# ---------------------------------------------------------------- les textures : (matière, ton, lumière propre)
# f = 0 devant, 1 dessus, 2 côté ; i, j = la case (0..n-1) du gros pixel.
QUEST = ('................', '................', '.....######.....', '....########....', '....###..###....', '....###..###....', '.........###....', '........###.....',
         '.......###......', '.......###......', '................', '.......###......', '.......###......', '................', '................', '................')
TNT = ('###.#..#.###', '.#..##.#..#.', '.#..#.##..#.', '.#..#..#..#.')


def _taches(i, j, g): h = h2(i + g * 7, j + g * 13); return -.9 if h < .16 else -.45 if h < .36 else .6 if h > .88 else .2 if h > .7 else 0


def herbe(f, i, j, g):
    if f == 1: return 'herbe', _taches(i, j, g), None
    b = 2 + int(h2(i, g + 5) * 2.6)
    return ('herbe', _taches(i, j, g) + (.4 if j < 1 else 0), None) if j < b else ('terre', _taches(i, j, g) - (1 if j == b else 0), None)


def pierre(f, i, j, g):
    joint = (j % 4 == 3) or ((i + (j // 4) * 3) % 7 == 0 and j % 4 != 3)
    return 'pierre', _taches(i, j, g) * .8 - (1.7 if joint else 0) + (.7 if j % 4 == 0 and not joint else 0), None


def lave(f, i, j, g):
    """La pierre fendue du golem : les fentes brûlent."""
    a, b = (5 + g * 3) % 9 + 3, (g * 5) % 7 + 5; w = abs(i - a - round(1.6 * math.sin(j * .8 + g))); k = abs(j - b - round(1.4 * math.sin(i * .7 + g * 2))) if (i < a) == (g % 2 == 0) else 9; m = min(w, k)
    if m == 0: return 'feu', 0, .95 if h2(i + g, j) > .55 else .68
    if m == 1: return ('feu', 0, .3) if h2(i, j + g) > .62 else ('pierre', -2, None)
    return 'pierre', _taches(i, j, g), None


def brique(f, i, j, g):
    if j % 4 == 3 or (i + (4 if (j // 4) % 2 else 0)) % 8 == 7: return 'pierre', -1.1, None
    return 'rouge', -.9 + _taches((i + (4 if (j // 4) % 2 else 0)) // 8 * 5, j // 4, g) + (.7 if j % 4 == 0 else 0) + (.25 if h2(i, j) > .8 else 0), None


def tole(f, i, j, g, m='rouge', n=16):
    """La tôle peinte de la tourelle : panneau, boulons, peinture écaillée."""
    bord = i in (0, n - 1) or j in (0, n - 1); boul = i in (2, n - 3) and j in (2, n - 3)
    if boul: return 'blanc', -1, None
    if h2(i + g, j * 3 + g) > .965 or (bord and h2(i, j + g) > .7): return 'acier', .9, None
    return m, (-1.3 if i == 1 or j == 1 else .4 if i == 2 or j == 2 else 0) + _taches(i, j, g) * .35, None


def acier(f, i, j, g): return tole(f, i, j, g, 'acier')


def planche(f, i, j, g): return 'terre', .7 + _taches(i // 4, j, g) * .6 - (1.8 if j % 5 == 4 or (i + (j // 5) * 6) % 15 == 0 else 0), None


def tnt(f, i, j, g):
    if f == 1: return ('blanc', -1, None) if 2 < i < 13 and 2 < j < 13 and (i + j) % 3 else ('rouge', 0, None)
    if 5 <= j <= 10:
        if f == 0 and 6 <= j <= 9 and 2 <= i < 14 and TNT[j - 6][i - 2] == '#': return 'acier', -2, None
        return 'blanc', 0, None
    return 'rouge', .4 - (1.4 if i % 4 == 3 else 0), None


def quest(f, i, j, g):
    """Le bloc doré : cadre sombre, quatre rivets, le point d'interrogation blanc avec son ombre."""
    if i in (0, 15) or j in (0, 15): return 'or', -1.8, None
    if i in (2, 13) and j in (2, 13): return 'terre', -1.4, None
    if f == 1: return 'or', _taches(i, j, g) * .3, None
    q = lambda a, b: 0 <= a < 16 and 0 <= b < 16 and QUEST[b][a] == '#'
    if f == 0 and q(i, j): return 'blanc', 1.2, None
    if f == 0 and q(i - 1, j - 1): return 'terre', -1.2, None
    return 'or', _taches(i, j, g) * .35 + (.8 if j == 1 or i == 1 else 0), None


def bloc(S, cx, cy, w, h, z, tex, ang=0, pr=.34, n=16, g=1, dt=0, haut=.55, bosse=0):
    """LE CUBE : devant + dessus + côté droit, à gros pixels, arêtes claires en haut à gauche et sombres en bas."""
    S.nouveau(); a = math.radians(ang); c, s = math.cos(a), math.sin(a); P = min(w, h) * pr; ex, ey = P, -P * haut
    E = (ex * c - ey * s, ex * s + ey * c); R = math.hypot(w, h) / 2 + P + 2; nh = max(1, round(n * h / w)) if h < w else n; nw = max(1, round(n * w / h)) if w < h else n
    fx = lambda q, m: min(m - 1, int(q * m))
    for X, Y, u, v in S._box(cx - R, cy - R, cx + R, cy + R):
        x, y = (u - cx) * c + (v - cy) * s + w / 2, -(u - cx) * s + (v - cy) * c + h / 2; o = (0, None)
        if 0 <= x < w and 0 <= y < h:
            f, i, j, nr, zz, d = 0, fx(x / w, nw), fx(y / h, nh), (-.12 + .24 * x / w, -.16 + .3 * y / h, 1), z + 6, .5 - 1.2 * (y / h)
            if y < 1.6 or x < 1.6: d += 1.3
            elif y > h - 2 or x > w - 2: d -= .9
        else:
            k = -y / -ey if y < 0 else -1; xx = x - ex * k
            if 0 <= k <= 1 and 0 <= xx < w: f, i, j, nr, zz, d = 1, fx(xx / w, nw), fx(1 - k, 6 if n == 16 else 4) * (3 if n == 16 else 2), (-.1, -.8, .7), z + 5 - 9 * k, .1
            else:
                k = (x - w) / ex; yy = y - ey * k
                if 0 <= k <= 1 and 0 <= yy < h: f, i, j, nr, zz, d = 2, fx(k, 6 if n == 16 else 4) * (3 if n == 16 else 2), fx(yy / h, nh), (.55, .1, .82), z + 5 - 9 * k, -.5 - .7 * yy / h
                else: continue
        jj = j if f == 1 or h >= w else j; m, t, e = tex(f, min(i, 15) if nw <= 16 else i % 16, min(jj, 15) if nh <= 16 else jj % 16, g)
        nx, ny = nr[0] * c - nr[1] * s, nr[0] * s + nr[1] * c
        S._put(X, Y, zz + bosse, (0, 0, 1) if e is not None else _norm(nx, ny, nr[2]), m, e, t + d + dt, ('f', False) if e is not None else o)


def plan(S, cx, cy, ang=0):  # repère local d'un bloc tourné
    a = math.radians(ang); return lambda u, v: (cx + u * math.cos(a) - v * math.sin(a), cy + u * math.sin(a) + v * math.cos(a))


def casquette(S, x, y, k, z, ang=0):
    """La casquette rouge de l'ouvrier : bombée, visière à droite, macaron au marteau."""
    P0 = plan(S, x, y, ang); P = lambda u, v: P0(u * k, v * k)
    S.tube([(*P(-30, -4), 13 * k), (*P(-14, -22), 21 * k), (*P(12, -24), 20 * k), (*P(28, -6), 12 * k)], z, 'rouge', dz=20 * k, relief=use)
    S.boule(*P(-2, -12), 36 * k, 25 * k, z + 4, 'rouge', ang=ang, dz=20 * k, relief=lambda u, v: (.1 * math.sin(u * .2 / k), 0, -1.4 if abs((u - x) + 10 * k) < .8 else use(u, v)[2]))
    S.tube([(*P(8, 2), 6 * k), (*P(34, 4), 7 * k), (*P(56, 9), 5 * k)], z + 16 * k, 'rouge', dz=6 * k, dt=lambda u, v: -.6); S.tube([(*P(-34, 4), 5 * k), (*P(0, 6), 5.4 * k), (*P(30, 5), 5 * k)], z + 15 * k, 'rouge', dz=5 * k, dt=lambda u, v: -1.2)
    S.disque_lum(*P(8, -14), 11 * k, 11 * k, z + 27 * k, 'blanc', .92, ang); S.plaque([P(3, -21), P(15, -21), P(15, -14), P(3, -14)], z + 29 * k, 'or', biseau=2); S.plaque([P(7, -14), P(10.6, -14), P(10.6, -5), P(7, -5)], z + 28 * k, 'terre', biseau=1.4)


def visage(S, x, y, k, z, ang=0, moustache=True, oeil='feu', bas=0):
    """Les yeux de colère de part et d'autre du « ? », la grosse moustache brune."""
    P0 = plan(S, x, y, ang); P = lambda u, v: P0(u * k, v * k)
    for sg in (-1, 1):
        S.plaque([P(sg * 17, -9), P(sg * 37, -14), P(sg * 37, 5), P(sg * 19, 5)], z, 'acier', biseau=2, dt=lambda u, v: -2.4)
        S.flamme([P(sg * 20, -4), P(sg * 35, -10), P(sg * 35, 2), P(sg * 21, 2)], z + 3, oeil, lambda u, v: .95 if math.hypot(u - P(sg * 27, -2)[0], v - P(sg * 27, -2)[1]) < 5 * k else .66)
        S.plaque([P(sg * 15, -9), P(sg * 40, -23), P(sg * 41, -15), P(sg * 16, -1)], z + 6, 'terre', biseau=3 * k, relief=use, dt=lambda u, v: -.8)
    if moustache:
        for sg in (-1, 1):
            for q, (h, r) in enumerate(((22 + bas, 8), (26 + bas, 7), (30 + bas, 5.4))): S.tube([(*P(sg * 2, 19 + bas + q), r * k), (*P(sg * 18, h), r * k), (*P(sg * (34 + q * 3), h - 5 + q * 2), 2 * k)], z + 12 - q * 2, 'terre', dz=6 * k, relief=lambda u, v: (.2 * math.sin(v * 1.1 / k), .2 * math.sin(u * .5 / k), 0))


def tresse(S, pts, z, mat='poil', bague=True):
    """Une natte de barbe : des mailles en chevrons, une bague dorée, une touffe au bout."""
    P = [(x, y) for x, y, _ in pts]; n = len(pts)
    for i in range(n - 1):
        (x0, y0, r0), (x1, y1, r1) = pts[i], pts[i + 1]; m = 3
        for q in range(m):
            t = (q + .5) / m; x, y, r = x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, r0 + (r1 - r0) * t; an = math.degrees(math.atan2(y1 - y0, x1 - x0))
            for sg in (-1, 1): S.boule(x - sg * math.sin(math.radians(an)) * r * .42, y + sg * math.cos(math.radians(an)) * r * .42, r * .92, r * .56, z + (q + i * m) * .3 + (1 if sg > 0 else 0), mat, ang=an + sg * 34, dz=r * .7, relief=lambda u, v: (.22 * math.sin((u + v) * 1.3), 0, -.5 if h2(u, v) < .06 else 0))
    x, y, r = pts[-1]; dx, dy = pts[-1][0] - pts[-2][0], pts[-1][1] - pts[-2][1]; L = math.hypot(dx, dy) or 1; dx, dy = dx / L, dy / L
    if bague: S.tube([(x - dy * r, y + dx * r, r * .42), (x + dy * r, y - dx * r, r * .42)], z + 14, 'or', dz=r * .6, spec=.8)
    for h in (-.7, 0, .7): S.pointe((x + dy * r * (h - .5), y - dx * r * (h - .5)), (x + dy * r * (h + .5), y - dx * r * (h + .5)), (x + dx * r * 2.4 + dy * h * r * 1.4, y + dy * r * 2.4 - dx * h * r * 1.4), z + 6, mat)


def barbe(S, x, y, w, L, z, n=9, graine=2, mat='poil'):
    """La masse de barbe : de longues mèches qui se recouvrent."""
    R = random.Random(graine)
    for c, (m, dt) in enumerate(((1, -1.3), (.84, -.3), (.62, .6))):
        for i in range(n - c):
            t = (i + .5) / (n - c) * 2 - 1; q = L * m * (1 - .42 * t * t) * R.uniform(.88, 1.1); x0 = x + t * w * .8; r = w / n * 1.5
            S.tube([(x0, y, r), (x0 + t * w * .22 + R.uniform(-3, 3), y + q * .5, r * 1.05), (x0 + t * w * .1 + R.uniform(-5, 5), y + q * .86, r * .6), (x0 + R.uniform(-6, 6), y + q, .8)], z + c * 5 + (1 - abs(t)) * 5, mat, dz=r, dt=lambda u, v, dt=dt: dt, relief=lambda u, v: (.25 * math.sin(u * 1.5 + v * .12), 0, 0))


def canon(S, x, y, ang, L, r, z):
    """Un long canon de la tourelle : manchon rouge, tube d'acier cerclé, frein de bouche, le bout encore rouge de chaleur."""
    P = plan(S, x, y, ang)
    S.tube([(*P(L * .3, 0), r * .74), (*P(L * .92, 0), r * .62)], z, 'acier', dz=r * .8, relief=use, bout=False)
    for q in (.42, .52, .62): S.tube([(*P(L * q, -r * .8), 2.4), (*P(L * q, r * .8), 2.4)], z + r * .7, 'acier', dz=3, dt=lambda u, v: 1)
    S.plaque([P(0, -r * 1.3), P(L * .26, -r * 1.2), P(L * .36, -r * .7), P(L * .36, r * .7), P(L * .26, r * 1.2), P(0, r * 1.3)], z + 5, 'rouge', biseau=r * .7, relief=use); S.ton([P(L * .06, r * .2), P(L * .3, r * .2)], -1.6, 1.4)
    S.plaque([P(L * .84, -r * .8), P(L * .88, -r * 1.1), P(L, -r * 1.1), P(L, r * 1.1), P(L * .88, r * 1.1), P(L * .84, r * .8)], z + 6, 'acier', biseau=r * .5, relief=use, dt=lambda u, v: -.6)
    S.disque_lum(*P(L, 0), r * .5, r * 1.02, z + r + 6, 'feu', lambda u, v: clamp(.34 + .3 * math.hypot(u - P(L, 0)[0], v - P(L, 0)[1]) / r, 0, .8), ang); S.disque_lum(*P(L + .6, 0), r * .3, r * .68, z + r + 7, 'acier', .03, ang)
    for h in (-.5, .5): S.ton([P(L * .9, r * h), P(L * .97, r * h)], -2, 1.4)


def roquettes(S, x, y, w, z, ang=0):
    """Le lance-roquettes : caisson d'acier, quatre tubes jaunes, une roquette dans chacun."""
    bloc(S, x, y, w, w * .9, z, acier, ang, .5, g=4); P = plan(S, x, y, ang)
    for a in (-1, 1):
        for b in (-1, 1):
            q = P(a * w * .23, b * w * .21); S.disque_lum(*q, w * .185, w * .185, z + 9, 'or', .55); S.disque_lum(*q, w * .15, w * .15, z + 10, 'or', lambda u, v, q=q: clamp(.9 - (v - q[1]) * .05, .5, .95)); S.disque_lum(*q, w * .115, w * .115, z + 11, 'acier', .05); S.boule(*q, w * .08, w * .08, z + 12, 'rouge', dz=5, spec=.9)


def marteau(S, x, y, ang, k, z, bas=34):
    """Le marteau doré de Félix, en deux blocs."""
    P = plan(S, x, y, ang); S.tube([(*P(0, bas * k), 6 * k), (*P(0, -34 * k), 5 * k)], z, 'terre', dz=5 * k, relief=lambda u, v: (.15 * math.sin(u), 0, -.8 if h2(u // 2, v // 9) < .12 else 0))
    for v in (bas - 4, bas - 12, bas - 20): S.tube([(*P(-6 * k, v * k), 2.6 * k), (*P(6 * k, (v - 3) * k), 2.6 * k)], z + 4 * k, 'rouge', dz=3)
    or_ = lambda f, i, j, g: ('or', (-1.6 if i in (0, 15) or j in (0, 15) else 0) + (-1.6 if i in (4, 11) else .7 if i in (5, 12) else 0) + _taches(i // 2, j // 2, g) * .4, None)
    bloc(S, *P(0, -46 * k), 74 * k, 38 * k, z + 8, or_, ang, .34, g=3)


def griffe(S, x, y, ang, k, z):
    """La pince du bras de Torbjörn."""
    P0 = plan(S, x, y, ang); P = lambda d, h: P0(d * k, h * k); S.boule(*P(0, 0), 15 * k, 15 * k, z + 2, 'acier', dz=11 * k, relief=use); S.disque_lum(*P(2, 0), 6 * k, 6 * k, z + 16 * k, 'feu', .8)
    for h in (-1, 0, 1): S.tube([(*P(8, h * 9), 7 * k), (*P(28, h * 24), 7.4 * k), (*P(48, h * 17), 5.4 * k)], z + (5 if h == 0 else 2), 'blanc', dz=7 * k, relief=use, dt=lambda u, v: -.6); a = P(46, h * 17); S.pointe(P(42, h * 17 - 6), P(44, h * 17 + 6), P(70, h * 5), z + 6, 'acier')


def tuyau(S, x, y0, y1, r, z, ang=0, feu=True):
    """Le tuyau vert, avec son gros rebord."""
    P = plan(S, x, y0, ang); L = y1 - y0
    S.tube([(*P(0, 0), r * .84), (*P(0, L), r * .84)], z, 'herbe', dz=r, spec=.7, bout=False); S.plaque([P(-r * 1.1, L - r * .1), P(r * 1.1, L - r * .1), P(r * 1.1, L + r * .8), P(-r * 1.1, L + r * .8)], z + r, 'herbe', biseau=r * .5, spec=.6)
    S.disque_lum(*P(0, L - r * .1), r * 1.04, r * .34, z + r + 6, 'herbe', .75, ang); S.disque_lum(*P(0, L - r * .06), r * .8, r * .24, z + r + 7, 'feu' if feu else 'acier', .55 if feu else .05, ang)


def flamme(S, x, y, k, z, ang=0):
    P0 = plan(S, x, y, ang); P = lambda u, v: P0(u * k, v * k)
    for c, (m, b) in enumerate(((1, .25), (.68, .58), (.4, .95))): S.flamme([P(-12 * m, 4), P(-14 * m, -12 * m), P(-7 * m, -26 * m), P(-9 * m, -40 * m), P(1 * m, -30 * m), P(5 * m, -54 * m), P(11 * m, -28 * m), P(15 * m, -16 * m), P(11 * m, 4)], z + c * 2, 'feu', b)
