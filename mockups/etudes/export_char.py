# -*- coding: utf-8 -*-
# Export du CHAR DE PARADE (ch. 10) pour le jeu : ses animations à 12 images/s, un atlas PNG
# à palette et un module de données lu par geant.js (même format que le kaiju et le Zord).
#   py export_char.py                 -> js/render/hd/geants/char.png + char.js
#   py export_char.py voir            -> planches-contact dans %TEMP%/ch10/char_<anim>.png
# Chaque pièce est repeinte en 3D (hd_char.py) à chaque pose, jamais tournée ; une pièce dont la
# pose revient n'est rangée qu'une fois, elle ne fait que se déplacer. Le feu, la fumée et les
# confettis sont dessinés au pixel ici.
import os, sys, math, json, pickle, hashlib
for v in ('OPENBLAS_NUM_THREADS', 'OMP_NUM_THREADS', 'MKL_NUM_THREADS'): os.environ.setdefault(v, '1')
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
from concurrent.futures import ProcessPoolExecutor
ICI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, ICI)
import hd_char as H
O = H.O; IPS = 12; SOL = 451; MILIEU = 380; MARGE = 60
SORTIE = os.path.join(ICI, '..', '..', 'js', 'render', 'hd', 'geants'); TMP = os.path.join(os.environ.get('TEMP', '.'), 'ch10'); os.makedirs(TMP, exist_ok=True)
R3 = np.diag([1, 1, 1]) @ H.rot(H.PITCH, 0, 0) @ H.rot(0, H.YAW, 0)
ecr = lambda p: (H.CX + (R3 @ np.asarray(p, float))[0], O.SOL - (R3 @ np.asarray(p, float))[1])
DOUX = lambda x: x * x * (3 - 2 * x); VIF = lambda x: 1 - (1 - x) ** 3; LOURD = lambda x: x ** 2.4
PAS = dict(lean=3, tor=3, hoche=3, tourne=3, meche=1.5, yeux=.12, coeur=.15, penche=3, bx=2, by=1, rl=4, rp=4, debris=.25, bouche=.5)
SAUTE = {'poil', 'ecran', 'fl', 'fp', 'casse', 'roue', 'amp', 'gu'}


def mele(a, b, x, c):
    if x <= 0 or c in SAUTE: return a if x < 1 else b
    if x >= 1: return b
    if c in ('bl', 'bp'): return tuple(tuple(p * (1 - x) + q * x for p, q in zip(u, v)) for u, v in zip(a, b))
    if isinstance(a, tuple) or isinstance(b, tuple) or a is None or b is None:
        a, b = a or (0, 0, 0, 0), b or (0, 0, 0, 0); return tuple(p * (1 - x) + q * x for p, q in zip(a, b))
    return a * (1 - x) + b * x


def jouer(cles, i):
    p = {}
    for c in {k for _, d, *_ in cles for k in d}:
        K = [(k, d[c], (q[0] if q else DOUX)) for k, d, *q in cles if c in d]
        if K[0][0] > 0: K.insert(0, (0, H.POSE[c], DOUX))
        v = K[-1][1]
        for (a, x, _), (b, y, f) in zip(K, K[1:]):
            if i < b: v = mele(x, y, f(max(0, (i - a) / (b - a))), c); break
        p[c] = v
    return p


def fige(p):
    q = dict(H.POSE); q.update(p)
    for c, k in PAS.items(): q[c] = round(round(q[c] / k) * k, 3) + 0.0
    q['yeux'] = min(1.0, q['yeux'])
    for c in ('bl', 'bp'): co, di = q[c]; n = math.sqrt(sum(v * v for v in di)); q[c] = (tuple(4 * round(v / 4) for v in co), tuple(round(round(v / n / .05) * .05, 2) for v in di))
    if q['chute']: q['chute'] = tuple(round(v / k) * k for v, k in zip(q['chute'], (1, 1, 1, 6)))
    return q


for _c in ('bl', 'bp'): H.POSE[_c] = fige({})[_c]
for _c in PAS: H.POSE[_c] = fige({})[_c]
sn = lambda u, d=0.0: math.sin(2 * math.pi * (u - d))
def vie(p, i, roule=False):
    """Ce qui vit toujours : les ampoules courent, les fanions flottent ; s'il roule, les roues et la caisse."""
    p.setdefault('amp', i // 2 % 3); p.setdefault('gu', round(2 * math.pi * (i // 2 % 6) / 6, 3)); p['dy'] = 0
    if roule: p['roue'] = (i % 6) * 7.5; p['dy'] = (0, 0, 1, 0, 1, 0)[i % 6]
    return p


KA = lambda k: ('kael', k)
def attente(i, n=24):
    u = i / n; e = [KA(j // 2) for j in range(10)] + [('neige', 1), ('neige', 2)] + [('mot', j // 2) for j in range(10)] + [('neige', 3), ('neige', 4)]
    L, P = H.REPOS_L, H.REPOS_P; s = sn(u); m = .5 - .5 * math.cos(2 * math.pi * u)
    return vie(dict(by=-2 * m, tourne=4.5 * sn(u, 0), meche=2.2 * sn(u, .1), hoche=3 + 3 * m, ecran=e[i], bl=(L[0], (L[1][0], L[1][1] + .06 * s, L[1][2])), bp=(P[0], (P[1][0], P[1][1] - .06 * s, P[1][2]))), i, True)


VL, VP = ((-52, 14, 26), (-.98, .06, .22)), ((-14, -6, 62), (-.95, .06, .34))
CANON = [(5, dict(lean=-6, tor=-3, by=2, hoche=0, bl=VL, bp=VP, meche=-1.5, ecran=('alerte', 0)), DOUX), (6, dict(lean=-6)), (7, dict(lean=-12, tor=-9, bx=-8, hoche=-6, rp=20, meche=4.5, bp=((2, -2, 58), (-.94, .16, .34))), VIF), (9, dict(rp=8, lean=-9, bp=VP, tor=0)), (10, dict(lean=-12, tor=9, bx=-10, rl=20, bl=((-36, 18, 24), (-.97, .16, .22)), rp=4, meche=6), VIF),
         (12, dict(rl=8, bl=VL, tor=3, lean=-6)), (14, dict(rl=0, rp=0, bx=-2, lean=-3, bl=VL, bp=VP, meche=-1.5, ecran=('alerte', 0)), DOUX), (15, dict(ecran=KA(0))), (19, dict(lean=2, tor=0, bx=0, by=0, hoche=4, bl=H.POSE['bl'], bp=H.POSE['bp'], meche=0), DOUX)]
TIRS = {'canon': dict(canon1=7, canon2=10)}
def canon(i, n=20):
    p = jouer(CANON, i)
    if 1 <= i < 15: p['ecran'] = ('alerte', i // 2)
    p['fp'], p['fl'] = int(7 <= i <= 8), int(10 <= i <= 11); return vie(p, i)


HL, HP = ((-34, 62, 20), (-.35, .92, -.10)), ((-20, 60, 50), (-.30, .94, -.05)); BL, BP = ((-104, -96, 40), (-.50, -.86, .10)), ((-80, -100, 70), (-.52, -.84, .15))
ECRASE = [(7, dict(lean=-15, by=4, bx=-10, hoche=-9, bl=HL, bp=HP, meche=-3, yeux=.6, ecran=('alerte', 0)), DOUX), (9, dict(lean=-18, bx=-12, yeux=.72), DOUX), (12, dict(lean=36, by=-14, bx=44, hoche=-15, bl=BL, bp=BP, meche=7.5, yeux=.84), LOURD), (16, dict(lean=33, by=-12, bx=42, hoche=-12, bl=BL, bp=BP, meche=-1.5, yeux=.6), DOUX), (17, dict(ecran=KA(0))),
          (22, dict(lean=0, by=0, bx=-2, hoche=6, bl=((-40, -10, 20), (-.90, .22, .30)), bp=((8, -34, 44), (-.93, 0, .42)), meche=1.5, yeux=.24), DOUX), (25, dict(lean=2, by=0, bx=0, hoche=4, bl=H.POSE['bl'], bp=H.POSE['bp'], meche=0), DOUX)]
def ecrase(i, n=26):
    p = jouer(ECRASE, i)
    if 1 <= i < 17: p['ecran'] = ('alerte', i // 2)
    p = vie(p, i); p['dy'] = {12: 5, 13: -3, 14: 2, 15: -1}.get(i, 0); return p


OL, OP = ((-56, -14, 10), (-.62, -.70, .30)), ((34, -30, 30), (-.40, -.84, .35))
REGARD = [(5, dict(lean=6, hoche=15, bl=OL, bp=OP, yeux=.36, coeur=.6, by=-2), DOUX), (13, dict(lean=9, hoche=18, yeux=.9, coeur=.9, by=-4), DOUX), (15, dict(lean=-6, hoche=-6, bx=-4, yeux=1, coeur=.9, meche=6, by=2), VIF), (21, dict(lean=-6, hoche=-6, bx=-4, yeux=1, coeur=.9, meche=4.5, by=2)), (25, dict(yeux=.36, meche=0), DOUX), (28, dict(lean=2, hoche=4, bx=0, by=0, yeux=.24, coeur=.45, bl=H.POSE['bl'], bp=H.POSE['bp']), DOUX)]
def regard(i, n=29):
    p = jouer(REGARD, i); p['ecran'] = KA(0) if i == 0 or i > 26 else ('neige', i) if i < 3 or i > 24 else ('oeil', min(4, i - 3)) if i < 8 else ('oeil', 2 + i % 2 + (2 if i % 4 > 1 else 0))
    if 15 <= i <= 21: p['meche'] = 4.5 + 1.5 * (i % 2)
    return vie(p, i)


TOUCHE = [(1, dict(lean=-15, bx=-12, tor=9, hoche=-15, meche=7.5, tourne=9, bl=((-30, 6, 20), (-.80, .55, .20)), bp=((30, -28, 30), (-.72, .50, .40))), VIF), (3, dict(lean=-18, bx=-14, hoche=-18, meche=4.5), DOUX), (7, dict(lean=6, bx=2, tor=-3, hoche=9, meche=-3, tourne=0, bl=((-42, -30, 20), (-.88, 0, .30)), bp=((14, -46, 40), (-.90, -.22, .42))), DOUX), (10, dict(lean=2, bx=0, tor=0, hoche=4, meche=0, bl=H.POSE['bl'], bp=H.POSE['bp']), DOUX)]
def touche(i, n=11):
    p = jouer(TOUCHE, i)
    if 0 < i < 8: p['ecran'] = ('neige', i)
    p['yeux'] = 1.0 if i in (1, 2) else .24; p = vie(p, i); p['dy'] = {1: 2, 2: -2, 3: 1}.get(i, 0); return p


# il s'effondre : il se débat, un bras lâche, l'écran se vide, le buste s'affale, la tête tombe devant le char
CASSE = [(2, dict(lean=-18, bx=-10, tor=12, hoche=-18, meche=7.5, yeux=1, bl=((-20, 40, 20), (-.60, .78, .10)), bp=((34, -10, 30), (-.60, .72, .35))), VIF), (6, dict(lean=6, tor=-12, hoche=12, meche=-4.5, tourne=-12, yeux=.6, bl=((-48, -30, 20), (-.70, -.60, .30)), bp=((10, -50, 40), (-.60, -.72, .30))), DOUX), (10, dict(lean=-12, bx=-6, tor=6, hoche=-15, tourne=9, meche=4.5, yeux=1, bp=((22, -52, 34), (-.28, -.92, .28)), bl=((-46, -44, 20), (-.50, -.82, .25)), penche=0), DOUX), (12, dict(debris=0, by=0, chute=(0, 0, 0, 0))),
         (17, dict(lean=30, by=-16, bx=16, tor=-12, debris=1, penche=9, bl=((-50, -50, 24), (-.68, -.70, .22)), bp=((-4, -58, 48), (-.60, -.76, .24)), chute=(-46, 34, 60, 12), coeur=.6, hoche=-27), LOURD), (22, dict(lean=39, by=-24, bx=22, penche=15, coeur=.15, chute=(-150, -174, 110, -18), hoche=-36, tourne=0, meche=-3, yeux=.48), LOURD), (24, dict(chute=(-156, -170, 110, 0), lean=36, yeux=.6), VIF), (26, dict(chute=(-160, -175, 110, -12), lean=39, yeux=.24), LOURD), (30, dict(yeux=.48)), (31, dict(yeux=0.0, coeur=0.0))]
def casse(i, n=34):
    p = jouer(CASSE, i); p['casse'] = int(i >= 6); p['poil'] = .45 if i >= 13 else 1.0; p['ecran'] = KA(0) if i == 0 else ('neige', i) if i < 14 else ('mort', 0)
    if i < 12: p['chute'] = None
    p = vie(p, min(i, 16)); p['dy'] = 0 if i < 13 else round(10 * min(1, (i - 12) / 4) ** 2) - (2 if i == 18 else 0)
    if i >= 14: p['amp'] = 9
    return p


ANIMS = [('attente', attente, 24, True), ('canon', canon, 20, False), ('ecrase', ecrase, 26, False), ('regard', regard, 29, False), ('touche', touche, 11, False), ('casse', casse, 34, False)]
FN = {k: f for k, f, *_ in ANIMS}


# ------------------------------------------------------------------ les pièces
def cle(nom, q):
    """Ce dont dépend l'image d'une pièce."""
    return (nom,) + {'ecran': lambda: (q['ecran'], q['penche']), 'base': lambda: (), 'roues': lambda: (q['roue'], q['debris']), 'ampoules': lambda: (q['amp'],), 'buste': lambda: (q['lean'], q['tor'], q['coeur']),
                     'tete': lambda: (q['lean'], q['tor'], q['hoche'], q['tourne'], q['yeux'], q['bouche'], q['meche'], q['casse'], q['poil'], (q['chute'] or (0, 0, 0, 0))[3]), 'bras_l': lambda: (q['bl'], q['rl'], q['fl']), 'bras_p': lambda: (q['bp'], q['rp'], q['fp']),
                     'guirlande': lambda: (q['gu'],), 'guirlande_l': lambda: (q['gu'],)}[nom]()


def ancres(q):
    """Où se trouve, à l'écran, le point d'attache de chaque pièce mobile."""
    B = H.repere(q['lean'], q['tor'], q['bx'], q['by']); N = H.pt(B, H.TE).copy()
    if q['chute']: N = N + np.linalg.inv(R3) @ np.array(q['chute'][:3], float)
    z = (0, 0); return dict(buste=ecr(H.pt(B, (0, 0, 0))), tete=ecr(N), bras_p=ecr(H.pt(B, (70, 72, 0))), bras_l=ecr(H.pt(B, (-70, 72, 0))), ecran=z, base=z, roues=z, ampoules=z, guirlande=z, guirlande_l=z)


def peindre(a):
    q, noms = a; q = dict(q); q.pop('dy', 0); q['ecran'] = tuple(q['ecran'])
    if q['amp'] == 9: q['amp'] = -1000
    S, inf = H.construire(q); r = {}
    if q['amp'] == -1000:
        for p in S.P:
            if p['pc'] == 'ampoules': p['lum'] = .12
    for n in noms: r[n] = S.seule(n)
    return r


def points(q):
    B = H.repere(q['lean'], q['tor'], q['bx'], q['by']); inv = np.linalg.inv(R3); o = {}
    for nom, x, b, rc in (('canon1', 70, q['bp'], q['rp']), ('canon2', -70, q['bl'], q['rl'])):
        d = np.array(b[1], float); d /= np.linalg.norm(d); m = H.pt(B, (x, 72, 0)) + inv @ (np.array(b[0], float) + d * (94 - rc)); X, Y = ecr(m); o[nom] = [round(X), round(Y), round(math.degrees(math.atan2(-d[1], d[0])))]
    N = B @ H.T(*H.TE)
    if q['chute']:
        N[:3, 3] += inv @ np.array(q['chute'][:3], float); c = N @ np.array([0, 40, 0, 1.]); K = np.eye(4); K[:3, :3] = inv @ H.rot(0, 0, q['chute'][3]) @ R3; N = H.T(*c[:3]) @ K @ H.T(*-c[:3]) @ N
    M = N @ H.T(0, 46, 3) @ H.T(rx=q['hoche'], ry=q['tourne']); X, Y = ecr(H.pt(M, (0, 3.4, 24))); v = R3 @ M[:3, 2]; o['yeux'] = [round(X), round(Y), round(math.degrees(math.atan2(-v[1], v[0])))]
    X, Y = ecr(H.pt(H.T(*H.EC, ry=-H.YAW - 20) @ H.T(rz=q['penche']), (0, 69, 6))); o['ecran'] = [round(X), round(Y), 180]; return o


# ---------------------------------------------------------- feu, fumée, confettis
def vide(): return np.zeros((O.H + 2 * MARGE, O.W + 2 * MARGE, 4), np.uint8)
def coul(r, v): c = O.COUL[r]; return (*c[int(np.clip(v * len(c), 0, len(c) - 1))], 255)
def bruit(h, l, g, e): n = ndi.gaussian_filter(np.random.default_rng(g).random((h, l)), e); return (n - n.min()) / (np.ptp(n) + 1e-9)


def nuage(im, centres, g, feu=1.0, etire=1.0):
    """Une boule de feu qui devient fumée : un seul volume déchiqueté. centres : [(x, y, rayon)] ; feu 1 = brûlant, 0 = fumée froide."""
    xs, ys, rs = zip(*centres); x0, x1, y0, y1 = int(min(x - r * 1.5 for x, r in zip(xs, rs))), int(max(x + r * 1.5 for x, r in zip(xs, rs))), int(min(y - r * 1.5 for y, r in zip(ys, rs))), int(max(y + r * 1.5 for y, r in zip(ys, rs)))
    h, l = y1 - y0, x1 - x0; yy, xx = np.mgrid[0:h, 0:l]; r = max(rs); B = .62 * bruit(h, l, g, max(1.6, r / 5)) + .38 * bruit(h, l, g + 1, max(1, r / 11)); D = np.full((h, l), -9.)
    for x, y, q in centres: D = np.maximum(D, 1 - np.hypot((xx + x0 - x) / etire, yy + y0 - y) / q)
    V = D + (B - .5) * 1.15; m = V > .06; m = ndi.binary_opening(m, iterations=1); lab, n = ndi.label(m)
    if n: t = ndi.sum(m, lab, range(1, n + 1)); m = np.isin(lab, 1 + np.nonzero(t > 14)[0])
    gy, gx = np.gradient(ndi.gaussian_filter(V, 1.2 if feu > .5 else 2.2)); lum = np.clip(.46 + (gx * .55 + gy * .84) * r * .42, 0, 1); bord = m & ~ndi.binary_erosion(m); ch = V * 1.25 + feu * .75 - .62 if feu > .5 else V * 0 - 1
    for y, x in zip(*np.nonzero(m)):
        X, Y = x + x0 + MARGE, y + y0 + MARGE
        if 0 <= X < im.shape[1] and 0 <= Y < im.shape[0]: im[Y, X] = coul('fumee', 0) if bord[y, x] and ch[y, x] < .25 else coul('feu', min(.99, .15 + ch[y, x])) if ch[y, x] > .12 else coul('fumee', .12 + .8 * lum[y, x])


def confettis(im, x, y, ang, k, n, g, force=32, ouvre=26):
    """Une gerbe de confettis et de serpentins, k images après le tir."""
    r = np.random.default_rng(g)
    for j in range(n):
        a = math.radians(ang + r.normal() * ouvre * .55); v = force * (.35 + .9 * r.random()); t = k + .4; d = v * (1 - .80 ** t) / .20; X, Y = x + math.cos(a) * d, y + math.sin(a) * d + .55 * t * t * (.6 + .7 * r.random()); c = ('or', 'violet', 'rose', 'argent', 'or', 'cyan')[j % 6]; f = (k + j) % 4
        X, Y = int(X) + MARGE, int(Y) + MARGE; q = coul(c, .72 - .2 * (f == 2))
        for dx, dy in (((0, 0), (1, 0), (0, 1), (1, 1)), ((0, 0), (1, 0), (2, 0)), ((0, 0), (1, 1), (0, 1)), ((0, 0), (0, 1), (0, 2)))[f]:
            if 1 < X + dx < im.shape[1] - 1 and 1 < Y + dy < SOL + MARGE: im[Y + dy, X + dx] = q
        if j % 9 == 0:                                         # un serpentin
            for s in range(18):
                xx, yy = X - int(math.cos(a) * s * 1.2), Y - int(math.sin(a) * s * 1.2 - 2.4 * math.sin(s * .8 + k))
                if 1 < xx < im.shape[1] - 1 and 1 < yy < SOL + MARGE: im[yy, xx] = q; im[yy + 1, xx] = coul(c, .4)


def eclat(im, x, y, r, br, ro, r2=.34, ramp='feu', plein=True):
    """Une étoile d'impact pleine, à branches inégales."""
    yy, xx = np.mgrid[-int(r) - 2:int(r) + 3, -int(r) - 2:int(r) + 3]; a = np.arctan2(yy, xx) + ro; d = np.hypot(xx, yy); k = np.abs(((a * br / (2 * np.pi)) % 1) * 2 - 1); lim = r * (r2 + (1 - r2) * k ** 2.2 * (1 - .28 * (np.floor(a * br / (2 * np.pi)) % 2)))
    for j, i in zip(*np.nonzero(d < lim)):
        X, Y = int(x) + xx[j, i] + MARGE, int(y) + yy[j, i] + MARGE
        if 0 <= X < im.shape[1] and 0 <= Y < im.shape[0]: im[Y, X] = coul(ramp, 1.05 - .62 * d[j, i] / lim[j, i])


def etincelles(im, x, y, r, n, g, ramp='feu'):
    q = np.random.default_rng(g)
    for _ in range(n):
        a, d, L = q.random() * 6.283, r * (.5 + .7 * q.random()), 3 + int(q.random() * 6)
        for s in range(L): X, Y = int(x + math.cos(a) * (d + s)) + MARGE, int(y + math.sin(a) * (d + s)) + MARGE; im[np.clip(Y, 0, im.shape[0] - 1), np.clip(X, 0, im.shape[1] - 1)] = coul(ramp, .55 + .4 * s / L)


def arc(im, A, B, g, ramp='lum', amp=7):
    q = np.random.default_rng(g); n = 7; P = [(A[0] + (B[0] - A[0]) * k / n + (q.normal() * amp if 0 < k < n else 0), A[1] + (B[1] - A[1]) * k / n + (q.normal() * amp if 0 < k < n else 0)) for k in range(n + 1)]
    for (x0, y0), (x1, y1) in zip(P, P[1:]):
        m = int(max(abs(x1 - x0), abs(y1 - y0))) + 1
        for s in range(m + 1):
            X, Y = int(x0 + (x1 - x0) * s / m) + MARGE, int(y0 + (y1 - y0) * s / m) + MARGE
            if 1 <= X < im.shape[1] - 1 and 1 <= Y < im.shape[0] - 1:
                for dx, dy in ((1, 0), (0, 1)): im[Y + dy, X + dx] = coul(ramp, .3)
                im[Y, X] = coul(ramp, .95)


def effets(nom, i, q, p):
    """Le dessin des effets de l'image i (toile entière), ou None. Rend (dessous, dessus)."""
    im = vide(); bas = vide(); dy = q['dy']; P = {k: (v[0], v[1] + dy, v[2]) for k, v in p.items()}
    def tir(c, k, g):
        x, y, a = P[c]; ca, sa = math.cos(math.radians(a)), math.sin(math.radians(a))
        if k == 0: eclat(im, x + ca * 12, y + sa * 12, 46, 9, .3 + g); etincelles(im, x + ca * 14, y + sa * 14, 40, 14, g)
        if k == 1: nuage(im, [(x + ca * 20, y + sa * 20, 24), (x + ca * 40, y + sa * 40, 17), (x + ca * 6, y + sa * 6, 15)], g, 1.0)
        if k == 2: nuage(im, [(x + ca * 26, y + sa * 26 - 5, 24), (x + ca * 46, y + sa * 46 - 6, 17)], g, .45)
        if k == 3: nuage(im, [(x + ca * 30, y + sa * 30 - 13, 20), (x + ca * 50, y + sa * 50 - 12, 13)], g, .05)
        if k == 4: nuage(im, [(x + ca * 32, y + sa * 32 - 22, 12)], g, 0)
        if 0 <= k < 8: x, y, a = TIR0.get((nom, c), (x, y, a)); confettis(im, x, y, a, k, max(0, 58 - 6 * k), g + 5)
    if nom == 'canon': tir('canon1', i - 7, 3); tir('canon2', i - 10, 11)
    if nom == 'ecrase' and 12 <= i < 19:
        k = i - 12; X = [(P[c][0], SOL) for c in ('canon1', 'canon2')] if k == 0 else IMPACT
        if k == 0: IMPACT[:] = X
        for j, (x, y) in enumerate(X):
            if k == 0: eclat(im, x, y - 6, 58, 11, j + .2); etincelles(im, x, y - 6, 46, 16, j)
            elif k < 5: s = (-1, 1); nuage(im, [(x + d * (14 + 15 * k), y - 6 - 2.5 * k, 15 + k - 2.2 * max(0, k - 2)) for d in s], 40 + j * 7 + k, (.8, .3, 0, 0)[k - 1], 1.35)
            for t in range(16):                               # les éclats du sol
                r = np.random.default_rng(t + 50 * j); a = -math.pi * (.12 + .76 * r.random()); v = 9 + 9 * r.random(); x2, y2 = x + math.cos(a) * v * (k + .6), y + math.sin(a) * v * (k + .6) + 1.5 * (k + .6) ** 2; e = 2 + int(r.random() * 3)
                if y2 < SOL - e and k < 6: Y, X_ = int(y2) + MARGE, int(x2) + MARGE; im[Y:Y + e, X_:X_ + e] = coul('fumee', .7); im[Y + e - 1, X_:X_ + e] = coul('fumee', .2)
            if k < 6:
                for t in range(-3, 4):                        # les fentes, violettes puis noires
                    x1 = x
                    for s in range(9 + 5 * (3 - abs(t))): X_, Y = int(x + t * s * 1.5) + MARGE, SOL + MARGE + (s * (3 - abs(t))) // 6 + (s + t) % 2; bas[Y, X_] = coul('lum', .75 - .11 * k) if k < 4 else coul('joint', 0); bas[Y + 1, X_] = coul('joint', 0)
    if nom == 'regard':
        (x, y, a), (ex, ey, _) = P['yeux'], P['ecran']
        if 5 <= i < 15:                                        # la lumière quitte l'écran et file vers les yeux
            k = i - 5; r = np.random.default_rng(1)
            for j in range(26):
                t = (k * .13 + r.random()) % 1; a0 = r.random() * 6.283; xx, yy = ex + math.cos(a0) * 46 * (1 - t), ey + math.sin(a0) * 30 * (1 - t); X, Y = xx + (x - xx) * t ** 1.5, yy + (y - yy) * t ** 1.5 - 26 * math.sin(math.pi * t); L = 2 + int(6 * t)
                for s in range(L): im[int(Y - s * .35) + MARGE, int(X + s) + MARGE] = coul('lum', .95 - .5 * s / L)
            if i % 2: arc(im, (ex - 20, ey - 30), (x + 14, y - 8), i, amp=5)
            if k > 3: arc(im, (ex + 10, ey + 20), (P['ecran'][0] + 60, ey - 50), i + 30, amp=5)
            h = 3 + k * .9 + (i % 2) * 2
            for dx in (-7, 6): eclat(im, x + dx, y, h, 4, 0, .22, 'lum')
        if 15 <= i <= 22:
            h = (40, 26, 30, 24, 29, 25, 16, 8)[i - 15]
            for dx in (-7, 6): eclat(im, x + dx, y, h, 8 if i == 15 else 4, .1 * i, .24, 'lum')
            etincelles(im, x - 6, y, h + 6, 10 if i < 21 else 3, i, 'lum')
    if nom == 'touche' and i < 5 and i:
        x, y = P['yeux'][0] + 10, P['yeux'][1] + 70
        if i == 1: eclat(im, x, y, 44, 9, .4)
        etincelles(im, x, y, 20 + 16 * i, 14 - 2 * i, i); confettis(im, x, y, -90, i, 34, 21, 22, 70)
    if nom == 'casse':
        B = dict(bu=(372, 250), ep=(425, 235), ec=(505, 230), av=(250, 380), ro=(330, 400))
        for t, c, s in ((1, 'bu', 26), (4, 'ep', 24), (6, 'ec', 28), (9, 'av', 26), (11, 'bu', 40), (12, 'ec', 34), (13, 'ro', 38), (16, 'av', 30)):
            k = i - t; x, y = B[c]
            if k == 0: eclat(im, x, y, s * 1.35, 10, t)
            elif 0 < k < 6: nuage(im, [(x, y - 5 * k, s * (.85, 1.0, 1.0, .85, .55)[k - 1]), (x + s * .7, y - 3 - 6 * k, s * (.55, .6, .6, .5, .3)[k - 1]), (x - s * .7, y + 4 - 4 * k, s * (.5, .6, .5, .4, .2)[k - 1])], t * 9 + k, (1.0, .7, .35, .05, 0)[k - 1])
            if 0 <= k < 4: etincelles(im, x, y, s * (1 + .5 * k), 12 - 3 * k, t + k); confettis(im, x, y, -90, k, 20, t, 24, 80)
        if 22 <= i < 27: x = P['yeux'][0]; k = i - 22; nuage(im, [(x - 28 - 9 * k, SOL - 7, 14 - 2 * k), (x + 28 + 9 * k, SOL - 7, 14 - 2 * k)], 90 + k, .1, 1.3)
        if i >= 17:                                            # l'épave fume, et les derniers confettis retombent
            k = i - 17
            for j, (x, y) in enumerate(((508, 196), (296, 268))):
                s = min(1, .35 + k * .09); v = (k % 6) * 2; nuage(im, [(x + 34 * (t / 20) ** 1.5 + 3.5 * math.sin(t * .55 - k * 1.05) * t / 20, y - 2 - 66 * s * t / 20, (5 + 11 * math.sin(math.pi * min(1, t / 20 * .86 + .06)) ** .8) * s) for t in range(21)], 70 + j * 9, 0)
            r = np.random.default_rng(8)
            for j in range(60):
                x, y0, v = 150 + r.random() * 430, 40 + r.random() * 260, 11 + 8 * r.random(); y = min(SOL - r.random() * 8, y0 + v * k + (0 if k < 16 else 400)); X, Y = int(x + (3 * math.sin(k * .9 + j) if y < SOL - 9 else 0)) + MARGE, int(y) + MARGE - 2; im[Y:Y + 2, X:X + (2 if (k + j) % 3 or y >= SOL - 9 else 1)] = coul(('or', 'violet', 'rose', 'argent')[j % 4], .7)
            for x, y in ((452, 262), (300, 402)):
                if k in (2, 6, 7, 11): arc(im, (x, y), (x + 22, y - 18), k, amp=4)
    return bas, im
TIR0 = {}; IMPACT = []


# ------------------------------------------------------------------ l'atlas
def etat():
    """Poses, clés, images des pièces (longues à peindre : cache)."""
    J = [(n, i, fige(FN[n](i))) for n, _, c, _ in ANIMS for i in range(c)]
    for n, i, q in J: q['dy'] = FN[n](i)['dy']
    vus = {}; T = []
    for n, i, q in J:
        nv = [p for p in H.ORDRE if p != 'fx' and cle(p, q) not in vus]
        for p in nv: vus[cle(p, q)] = ancres(q)[p]
        if nv: T.append((q, nv))
    src = hashlib.md5(open(H.__file__, 'rb').read()).hexdigest(); f = os.path.join(TMP, 'char_pieces.pkl'); C = {}
    if os.path.exists(f): s0, C0 = pickle.load(open(f, 'rb')); C = C0 if s0 == src else {}
    T2 = []
    for q, nv in T:
        r = [p for p in nv if cle(p, q) not in C]
        if r: T2.append((q, r))
    print(len(J), 'images,', len(vus), 'pièces,', sum(len(r) for _, r in T2), 'à peindre en', len(T2), 'scènes', flush=True)
    with ProcessPoolExecutor(16) as ex:
        for (q, r), o in zip(T2, ex.map(peindre, T2)):
            for p in r: C[cle(p, q)] = (o[p], ancres(q)[p])
    pickle.dump((src, C), open(f, 'wb')); return J, C


def monter():
    J, C = etat(); im = []; num = {}; A = {n: dict(boucle=b, images=[]) for n, _, _, b in ANIMS}; vides = 0
    def ranger(k, piece, a, x, y):
        if k not in num: num[k] = len(im); im.append((piece, a, x, y))
        return num[k]
    def fx(z):
        nonlocal vides
        if not z[..., 3].any(): return None
        y, x = np.nonzero(z[..., 3]); a = z[y.min():y.max() + 1, x.min():x.max() + 1]; k = ('fx', hashlib.md5(a.tobytes()).hexdigest()); return [ranger(k, 'fx', a.copy(), 0, 0), int(x.min()) - MARGE, int(y.min()) - MARGE]
    for n, i, q in J:
        p = points(q); t = []; an = ancres(q); dy = q['dy']
        if n == 'canon' and i in (7, 10): c = 'canon1' if i == 7 else 'canon2'; TIR0[n, c] = tuple(p[c])
        bas, haut = effets(n, i, q, p); b = fx(bas)
        if b: t.append(b)
        for pc in H.ORDRE:
            if pc == 'fx': continue
            (a, x, y), (rx, ry) = C[cle(pc, q)]; ax, ay = an[pc]; t.append([ranger(cle(pc, q), pc, a, x, y), round(ax - rx), round(ay - ry) + (0 if pc == 'roues' else dy)])
        h = fx(haut)
        if n == 'casse' and q['chute'] and i >= 18: k = next(j for j, u in enumerate(t) if im[u[0]][0] == 'tete'); t.append(t.pop(k))      # la tête roule devant tout
        if h: t.append(h)
        A[n]['images'].append(dict(t=t, p={k: [v[0], v[1] + dy, v[2]] for k, v in p.items()}))
    return im, A


def compose(im, d):
    z = vide()
    for k, x, y in d['t']: _, a, x0, y0 = im[k]; X, Y = x + x0 + MARGE, y + y0 + MARGE; assert X >= 0 and Y >= 0, ('coupé', im[k][0], X, Y); r = z[Y:Y + a.shape[0], X:X + a.shape[1]]; assert r.shape == a.shape, ('coupé', im[k][0]); m = a[..., 3] > 0; r[m] = a[m]
    return z


def voir(im, A, noms=None, ech=2):
    from PIL import ImageDraw
    for n in noms or A:
        Z = [compose(im, d) for d in A[n]['images']]; m = np.any([z[..., 3] > 0 for z in Z], 0); y, x = np.nonzero(m); b = (x.min() - 4, y.min() - 4, x.max() + 5, y.max() + 5); l, h = (b[2] - b[0]) // ech, (b[3] - b[1]) // ech; c = 6
        P = Image.new('RGB', (l * c, h * -(-len(Z) // c)), (58, 66, 58)); D = ImageDraw.Draw(P)
        for k, z in enumerate(Z): r = Image.fromarray(z).crop(b).resize((l, h), Image.BOX if ech > 1 else 0); P.paste(r, (k % c * l, k // c * h), r); D.text((k % c * l + 4, k // c * h + 2), '%s %d' % (n, k), fill=(255, 220, 120))
        P.save(os.path.join(TMP, 'char_%s.png' % n)); print(n, P.size, 'boîte', [int(v) - MARGE for v in b], flush=True)


def ecrire(im, A):
    pal = [(0, 0, 0)] + sorted({tuple(int(v) for v in c) for r in O.COUL.values() for c in r}); num = {c: k for k, c in enumerate(pal)}
    o = sorted(range(len(im)), key=lambda k: (-im[k][1].shape[0], -im[k][1].shape[1])); LA = 4032; pos = {}; et = []; bas = 0      # étagères : la première où l'image tient sans trop de vide
    for k in o:
        h, l = im[k][1].shape[:2]; e = next((e for e in et if e[2] + l <= LA and h <= e[1] and h > e[1] * .55), None)
        if e is None: e = [bas, h, 0]; et.append(e); bas += h
        pos[k] = (e[2], e[0]); e[2] += l
    assert bas <= 4096, bas; at = np.zeros((bas, LA), np.uint8); lut = np.zeros(1 << 24, np.uint8)
    for (r, g, b), k in num.items():
        if k: lut[(r << 16) | (g << 8) | b] = k
    for k, (X, Y) in pos.items(): a = im[k][1].astype(np.uint32); z = lut[(a[..., 0] << 16) | (a[..., 1] << 8) | a[..., 2]]; assert (z[a[..., 3] > 0] > 0).all(); z[a[..., 3] == 0] = 0; at[Y:Y + z.shape[0], X:X + z.shape[1]] = z
    I = Image.fromarray(at, 'P'); I.putpalette(sum((list(c) for c in pal), []) + [0] * (768 - 3 * len(pal))); png = os.path.join(SORTIE, 'char.png'); I.save(png, transparency=0, optimize=True, bits=8)
    noms = list(H.ORDRE); A['canon'].update(tirs=dict(canon1=7, canon2=10)); A['ecrase'].update(impact=12); A['regard'].update(charge=[5, 14], tir=[15, 21])
    d = dict(sol=SOL, largeur=O.W, hauteur=O.H, marge=MARGE, milieu=MILIEU, ips=IPS, foulee=132, atlas='char.png', pieces=noms, pivots={}, images=[[noms.index(p), 0, *pos[k], a.shape[1], a.shape[0], x, y] for k, (p, a, x, y) in enumerate(im)], anims=A, eteinte='#26104e')
    js = os.path.join(SORTIE, 'char.js')
    with open(js, 'w', encoding='utf8', newline='\n') as f:
        f.write('// FICHIER FABRIQUÉ par mockups/etudes/export_char.py : ne pas retoucher à la main.\n// Le char de parade de Kael (ch. 10) : où est chaque pièce dans char.png, ses poses, ses effets. Lu par geant.js.\n')
        f.write('export const CHAR = ' + json.dumps(d, separators=(',', ':'), ensure_ascii=False) + ';\n')
    print('atlas', I.size, os.path.getsize(png) // 1024, 'Ko ; données', os.path.getsize(js) // 1024, 'Ko ;', len(im), 'images de pièces ;', len(pal) - 1, 'couleurs')


if __name__ == '__main__':
    im, A = monter(); pickle.dump((im, A), open(os.path.join(TMP, 'char_monte.pkl'), 'wb'))
    if 'voir' in sys.argv: voir(im, A, [n for n in sys.argv[2:]] or None)
    else: ecrire(im, A)
