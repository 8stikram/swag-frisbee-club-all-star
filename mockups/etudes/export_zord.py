# -*- coding: utf-8 -*-
# Export du SWAG FRISBEE ZORD pour le jeu : les animations (12 images/s), la découpe en
# pièces, un atlas PNG à palette et un module de données lu par geant.js.
#   py export_zord.py                 -> js/render/hd/geants/zord.png + zord.js
#   py export_zord.py voir poing      -> planche-contact d'une animation (rendu 3D complet)
# Le robot est reposé en 3D (hd_zord_poses.py) puis repeint à CHAQUE pose : jamais de sprite tourné.
# Une pièce dont la forme et l'orientation ne changent pas n'est rangée qu'une fois : elle ne fait que se déplacer.
import os, sys, math, json, hashlib
for v in ('OPENBLAS_NUM_THREADS', 'OMP_NUM_THREADS', 'MKL_NUM_THREADS'): os.environ.setdefault(v, '1')      # un seul fil par image : c'est le nombre d'images qui va en parallèle
import numpy as np
from PIL import Image
from concurrent.futures import ProcessPoolExecutor
ICI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, ICI)
import hd_zord_poses as Z
SORTIE = os.path.join(ICI, '..', '..', 'js', 'render', 'hd', 'geants'); IPS = 12; TMP = os.path.join(os.environ.get('TEMP', '.'), 'zord_poses'); os.makedirs(TMP, exist_ok=True)
MG = Z.MARGE; LT, HT = Z.O.W, Z.O.H

# ------------------------------------------------------------------ le temps
DOUX = lambda x: x * x * (3 - 2 * x)
VIF = lambda x: 1 - (1 - x) ** 3                  # part d'un coup, se pose
LOURD = lambda x: x ** 2.2                        # lent à partir, finit vite
DROIT = lambda x: x
ENTIER = {'b', 't', 'te', 'eg', 'ed', 'rq', 'ci', 'ai', 'pg', 'pd'}
PAS = dict(pen=2, tor=6, rx=2, hr=3, tp=2, ty=3, tx=2, rr=2, tl=2, zg=1, zd=1, cl=1, ar=1, cg=2, cd=2, ig=3, id=3, ao=.12)
MARCHE = {'mg', 'md', 'feu', 'arc', 'son', 'arcs', 'dp', 'cp', 'roue'}      # valeurs qui sautent


def fige(c, v):
    if c in ENTIER: return tuple(int(round(x)) for x in v)
    if c in PAS: return round(round(v / PAS[c]) * PAS[c], 3) + 0.0
    return v


def sobre(p):
    """Moins d'images à ranger, sans que cela se voie : les pièces du dos tournent par crans, le bassin et les pieds se posent par pas de 2 et 4 px."""
    pe = p.get('pen', 0)
    for c, n in (('cl', 3), ('ar', 6), ('rr', 4)):
        if c in p or pe: p[c] = round((pe + p.get(c, 0)) / n) * n - pe
    if 'b' in p: p['b'] = tuple(2 * round(v / 2) for v in p['b'])
    for c in ('pg', 'pd'):
        if c in p: p[c] = (4 * round(p[c][0] / 4), 2 * round(p[c][1] / 2), p[c][2])
    return p


def mele(a, b, x, c):
    if x <= 0 or c in MARCHE or a is b: return a if x < 1 else b
    if x >= 1: return b
    if c in ('bg', 'bd'):
        A, B = (Z.BRAS[c[1]] if q is None else q for q in (a, b)); return [np.round(np.asarray(p, float) * (1 - x) + np.asarray(q, float) * x, 1 if i == 0 else 2) for i, (p, q) in enumerate(zip([A[0]] + [Z.norme(k) for k in A[1:]], [B[0]] + [Z.norme(k) for k in B[1:]]))]
    if c == 'dq': return a if a in (None, 'absent') or b in (None, 'absent') or a[0] != b[0] else (a[0],) + tuple(p * (1 - x) + q * x for p, q in zip(a[1:], b[1:]))
    if isinstance(a, tuple): return tuple(p * (1 - x) + q * x for p, q in zip(a, b))
    return a * (1 - x) + b * x


def jouer(cles, i, retard=None):
    """La pose à l'image i. cles : [(image, {canal: valeur}, courbe)]. Chaque canal a ses propres clés, et son retard."""
    p = {}
    for c in {k for _, d, *_ in cles for k in d}:
        t = i - (retard or {}).get(c, 0); K = [(k, d[c], (q[0] if q else DOUX)) for k, d, *q in cles if c in d]
        if K[0][0] > 0: K.insert(0, (0, Z.BASE[c], DOUX))
        v = K[-1][1]
        for (a, x, _), (b, y, f) in zip(K, K[1:]):
            if t < b: v = mele(x, y, f(max(0, (t - a) / (b - a))), c); break
        if t <= K[0][0]: v = K[0][1]
        p[c] = fige(c, v)
    return sobre(p)


sn = lambda u, d=0.0: math.sin(2 * math.pi * (u - d))
# mains : poignet depuis l'épaule, côté du coude, sens de la main, dessus de la main, dessus de l'avant-bras (repère de l'écran)
G_TENDU = [(221, -4, 26), (.1, -1, .2), (1, -.02, .12), (-.1, .55, .8), (0, 1, .15)]
G_ARME = [(6, -30, 74), (-.7, -.8, -.5), (.86, .16, .5), (-.5, .5, .7), (0, 1, .12)]
D_AVANT = [(-20, -146, 70), (-1, .2, -.3), (.35, -1, .25), (.8, .2, .6), (.8, 0, .6)]
D_ARRIERE = [(-118, -104, -6), (-.6, .7, -.4), (-.35, -1, .1), (.8, -.2, .6), (.8, 0, .6)]
D_LEVE = [(-14, 172, 14), (-1, -.2, -.3), (.12, 1, .1), (.3, .1, -1), (.6, 0, -.8)]
D_ECRASE = [(140, -104, 40), (.2, 1, .2), (.50, -.86, .1), (.5, .3, -1), (.6, .6, -.6)]


def attente(i, n=24):
    u = i / n; s = .5 - .5 * math.cos(2 * math.pi * u); m = lambda d: .5 - .5 * math.cos(2 * math.pi * (u - d))
    return dict(t=(0, round(7 * s) - round(2 * m(.52))), te=(0, round(3 * m(.12)) - (0 if u else round(3 * m(.12)))), eg=(0, round(2.4 * m(.10))), ed=(0, round(2.4 * m(.16))), rq=(0, round(3 * m(.24))), ci=(0, round(2 * m(.3))), ai=(0, round(2 * m(.2))),
                aa=0 if i == 0 else 5.5, af=round(2 * math.pi * (i // 2) / 12, 3), feu=i // 2 % 4, arc=(i // 2) % 4, son=(0, 2, 1, 0, 0, 1)[i % 6] if i else 0) if i else {}


TOUR = 45                                          # les roues : 45 degrés par image ; deux tours par cycle


def roule(i, n=16):
    u = i / n
    def pied(v):
        v %= 1
        if v < .50: return 60 - 48 * v / .50, 0, 0
        if v < .74: w = (v - .50) / .24; return 12 - 160 * DOUX(w), 16 * w ** 3, 21 * w ** 2
        w = (v - .74) / .26; return -148 + 208 * DOUX(w), 16 + 34 * math.sin(math.pi * w) - 16 * w, 21 * (1 - w) ** 1.5
    xg, yg, ig = pied(u); xd, yd, id_ = pied(u + .5); pou = max(0, sn(u, .5)) , max(0, sn(u))
    b = -6 + 11 * abs(sn(u, .02)); s = sn(u, .12)
    lerp = lambda A, B, x: [np.round(np.array(p, float) * (1 - x) + np.array(q, float) * x, 1) for p, q in zip(A, B)]
    qx = round((s + 1) / 2 * 6) / 6
    return sobre(dict(b=(22, b), t=(0, 3 * abs(sn(u, .10))), hr=24, pen=14, tor=9 + 6 * round(s * 1.5), te=(2, round(-2 * abs(sn(u, .16)))), tp=4, ty=9, eg=(0, 2 * abs(sn(u, .14))), ed=(0, 2 * abs(sn(u, .18))), rq=(0, round(3 * abs(sn(u, .2)))), ci=(0, 0), cl=2 * s, ai=(-2, 0), ar=-8, aa=5, af=round(2 * math.pi * (i // 2) / 8 * 1, 3), ao=.8,
                pg=(xg - 98 + 8, yg, -16), pd=(xd + 128 + 4, yd, 46), cg=36, cd=54, ig=ig, id=id_, kg=(1, .1, .1), kd=(1, .1, .3), roue=-TOUR * i, feu=i // 2 % 4, arc=i // 2 % 4, son=(2, 1, 0, 0)[i % 4],
                bg=lerp([(70, -60, 96), (-.4, -1, -.6), (.8, .1, .6), (-.6, .5, .7), (0, 1, .1)], [(150, 4, 84), (.1, -1, -.2), (.95, .2, .35), (-.4, .5, .8), (0, 1, .1)], qx), bd=lerp([(-22, -138, 78), (-1, .1, -.2), (.5, -.9, .3), (.8, .3, .6), (.8, 0, .6)], [(-122, -96, -4), (-.5, .8, -.4), (-.5, -.9, .1), (.8, -.3, .6), (.8, 0, .6)], qx)))


FONDS = dict(feu=lambda i: i // 2 % 4, arc=lambda i: i // 2 % 4, ai=lambda i: (0, i // 2 % 2))
def vivant(p, i, n):
    """Le feu et les éclairs vivent pendant l'action ; première et dernière image = le repos."""
    if 0 < i < n - 1: p.update({k: f(i) for k, f in FONDS.items()})
    return p


POING = [(5, dict(b=(-12, -10), t=(-6, -4), pen=-9, tor=24, bg=G_ARME, bd=D_AVANT, pg=(-10, 0, 0), ao=.88, cl=-4, rr=-6, te=(-2, -2)), DOUX), (6, dict(b=(-14, -12), pen=-10, tor=27, tl=0, bg=[(-6, -28, 80)] + G_ARME[1:]), DOUX),
         (8, dict(b=(30, -14), t=(12, 0), pen=11, tor=-27, bg=G_TENDU, tl=46, bd=D_ARRIERE, pg=(52, 0, 0), ao=1.16, ar=6, cl=5, rr=4, te=(2, 0)), VIF), (13, dict(b=(27, -13), t=(10, 0), pen=10, tor=-27, bg=[(218, -4, 34)] + G_TENDU[1:], tl=40, bd=D_ARRIERE, pg=(52, 0, 0), ao=1.12, cl=3), DOUX),
         (18, dict(b=(-3, 2), t=(-2, 1), pen=-2, tor=3, pg=(4, 0, 0), ao=.96, ar=0, cl=-1, rr=0, te=(0, 0), bd=None), DOUX), (16, dict(tl=0), DOUX), (18, dict(bg=None), DOUX), (21, dict(b=(0, 0), t=(0, 0), pen=0, tor=0, pg=(0, 0, 0), ao=1, cl=0), DOUX)]
def poing(i, n=23): return vivant(jouer(POING, i, dict(bd=1, cl=1, ao=1, ar=1, rr=1, te=1)), i, n)


OR = [(4, dict(b=(-8, -12), t=(-4, -2), pen=-4, tor=-9, bd=[(-90, -110, 40), (-1, .5, -.2), (-.3, -1, .1), (.6, .2, .8), (.8, 0, .6)]), DOUX), (9, dict(b=(-6, 4), t=(-2, 6), pen=-12, tor=-24, bd=D_LEVE, md='plat', ao=1.16, rr=8, cl=-5, pg=(-6, 0, 0)), DOUX), (11, dict(b=(-9, 5), t=(-3, 7), pen=-14, tor=-24, bd=[(-34, 168, 8)] + D_LEVE[1:]), DOUX),
      (13, dict(b=(44, -42), t=(14, -8), pen=23, tor=24, bd=D_ECRASE, pg=(2, 0, 0), ao=.84, ar=8, cl=6, rr=-8, te=(3, -4), tp=8), LOURD), (14, dict(b=(44, -47), t=(14, -10)), VIF), (18, dict(b=(43, -41), t=(13, -8), pen=22, tor=24, bd=D_ECRASE, pg=(2, 0, 0), ao=.90, cl=3, rr=0, tp=8, te=(3, -3)), DOUX),
      (23, dict(b=(-2, 3), t=(0, 2), pen=-2, tor=0, bd=None, pg=(3, 0, 0), ao=1.04, ar=0, cl=-1, tp=0, te=(0, 0)), DOUX), (22, dict(md='poing')), (25, dict(b=(0, 0), t=(0, 0), pen=0, pg=(0, 0, 0), ao=1, cl=0), DOUX)]
def ormain(i, n=27): return vivant(jouer(OR, i, dict(ao=1, cl=1, rr=1, ar=1, tp=1, te=1)), i, n)


G_DOS = [(30, 128, -30), (1, .2, .1), (-.35, 1, -.1), (-.5, .2, 1), (.2, .2, 1)]                          # la main bleue saisit la jante, au-dessus de l'épaule
G_CROISE = [(-96, -28, 128), (.7, -.5, .3), (-1, -.1, .15), (0, 1, .1), (0, 1, .1)]
G_LANCE = [(214, 26, 20), (.1, -1, .1), (1, .12, 0), (-.1, .8, .5), (0, 1, .1)]


def prise(p, main):
    """Le décalage main -> disque quand le disque est encore sur le dos : la prise se fait sans saut."""
    S, i = Z.construire(p); k = 'M' + main; d = Z.ecr(i['disque']) - Z.ecr(Z.pt(i[k], (0, -66, 0))); return (main,) + tuple(round(float(x), 1) for x in d) + (16, 0, 0)


_D1 = dict(b=(-4, -6), t=(-2, 2), pen=-4, tor=-6, bg=G_DOS)
DISQUE = [(4, _D1, DOUX), (8, dict(b=(-14, -14), t=(-6, -2), pen=-8, tor=-30, bg=G_CROISE, bd=D_ARRIERE, pg=(-8, 0, 0), ao=.88, cl=-4), DOUX), (10, dict(b=(-17, -16), t=(-7, -3), pen=-10, tor=-33, bg=[(-104, -30, 122)] + G_CROISE[1:]), DOUX),
          (11, dict(b=(6, -14), t=(4, 0), pen=2, tor=-9, bg=[(120, -34, 150), (.2, -1, -.3), (.9, -.1, .4), (0, .9, .4), (0, 1, .1)]), DROIT), (12, dict(b=(24, -12), t=(12, 2), pen=9, tor=15, bg=G_LANCE, bd=D_ARRIERE, pg=(44, 0, 0), ao=1.2, cl=6, ar=5), VIF), (16, dict(b=(22, -11), t=(10, 2), pen=8, tor=12, bg=[(208, 34, 14)] + G_LANCE[1:], bd=D_ARRIERE, pg=(44, 0, 0), ao=1.12, cl=3), DOUX),
          (21, dict(b=(-2, 2), t=(-1, 1), pen=-2, tor=0, bg=None, bd=None, pg=(3, 0, 0), ao=.96, ar=0, cl=-1), DOUX), (23, dict(b=(0, 0), t=(0, 0), pen=0, pg=(0, 0, 0), ao=1, cl=0), DOUX)]
LACHER = {'disque': 12, 'final': 24}                # l'image où le disque quitte la main : le jeu fait partir le disque volant de là
def disque(i, n=25):
    p = jouer(DISQUE, i, dict(bd=1, ao=1, cl=1, ar=1)); TIENT = ('g', -84, -30, -60, 14, 34, 0)
    if 4 <= i <= 10: p['dq'] = mele(prise(jouer(DISQUE, 4), 'g'), TIENT, DOUX((i - 4) / 4) if i < 8 else 1, 'dq')
    if i == 11: p['dq'] = ('g', 66, -66, 0, 10, 52, -40)
    if i == 12: p['dq'] = ('g', 124, 8, 0, 0, 62, -80)
    if i > 12: p['dq'] = 'absent'
    if 5 <= i <= 10: p['zg'] = 240
    return vivant(p, i, n)


G_BOUCLIER = [(84, -48, 96), (.2, -1, -.4), (.35, .9, .2), (-.8, .1, .6), (.6, 0, .8)]
GARDE = [(3, _D1, DOUX), (6, dict(b=(-10, -20), t=(-4, -4), pen=5, tor=12, bg=G_BOUCLIER, bd=D_AVANT, pg=(16, 0, 0), ao=.84, cl=3, te=(-2, -7), rr=-4), VIF), (8, dict(b=(-8, -16), t=(-3, -3), pen=4, tor=12, bg=G_BOUCLIER, bd=D_AVANT, ao=.88, te=(-2, -5)), DOUX)]
GD = ('g', 34, -34, 170, 48, 0, 0)
def garde_pose(i, n=9):
    p = jouer(GARDE, i, dict(bd=1, ao=1, te=1)); 
    if i >= 3: p['dq'] = mele(prise(jouer(GARDE, 3), 'g'), GD, DOUX(min(1, (i - 3) / 3)), 'dq')
    if i > 3: p['dq'] = p['dq'][:3] + (170,) + p['dq'][4:]                     # le disque passe devant le bras
    if i: p.update(feu=i // 2 % 4, arc=i // 2 % 4, af=0.0)
    return p
def garde(i, n=12):
    u = i / n; s = .5 - .5 * math.cos(2 * math.pi * u); p = jouer(GARDE, 12); p.update(t=(-3, round(-3 + 4 * s)), te=(-2, -5 + round(2 * (.5 - .5 * math.cos(2 * math.pi * (u - .12))))), eg=(0, round(1.5 * s)), rq=(0, round(2 * (.5 - .5 * math.cos(2 * math.pi * (u - .2))))), dq=GD, aa=5, af=round(2 * math.pi * (i // 2) / 6, 3), feu=(i // 2 + 0) % 4 if i < 8 else (2, 3, 1, 2)[i - 8], arc=(i // 2) % 3 + 1, son=(2, 1, 0)[i % 3])
    return p


TOUCHE = [(1, dict(b=(-14, -4), t=(-10, 0), pen=-14, tor=12, te=(-7, 1), tp=-20, bg=[(120, 40, 60), (.1, -1, -.4), (.8, .7, .3), (-.6, .3, .7), (0, 1, .2)]), VIF), (2, dict(b=(-24, -10), t=(-14, -2), pen=-18, tor=15, te=(-12, 0), tp=-30, bd=[(-10, -130, 90), (-1, .2, -.2), (.7, -.7, .3), (.6, .5, .6), (.8, 0, .6)], pg=(-20, 0, 0), pd=(-22, 0, 0), ao=1.2, cl=-9, rr=-14, ed=(3, 6), eg=(4, 6)), VIF),
          (5, dict(b=(-26, -16), t=(-12, -4), pen=-13, te=(-6, -2), tp=-14, bd=[(-20, -140, 80), (-1, .2, -.2), (.5, -.9, .3), (.7, .4, .6), (.8, 0, .6)], bg=[(110, -20, 70), (.1, -1, -.4), (.9, .2, .3), (-.6, .3, .7), (0, 1, .2)], pg=(-24, 0, 0), pd=(-26, 0, 0), cl=5, rr=4, ed=(0, 0), eg=(0, 0)), DOUX),
          (9, dict(b=(4, -5), t=(3, 0), pen=5, tor=0, te=(2, 0), tp=5, bd=None, bg=None, ao=.92, cl=2, rr=-2, pg=(2, 0, 0), pd=(0, 0, 0)), DOUX), (12, dict(b=(0, 0), t=(0, 0), pen=0, te=(0, 0), tp=0, ao=1, cl=0, rr=0, pg=(0, 0, 0)), DOUX)]
def touche(i, n=14): return vivant(jouer(TOUCHE, i, dict(cl=1, ao=1, bd=0)), i, n)


D_DOS = [(40, 132, 20), (-1, .3, .1), (.35, 1, -.2), (.3, 0, 1), (.6, 0, .8)]
D_HAUT = [(52, 158, 10), (-1, .1, .1), (.1, 1, -.05), (.3, 0, 1), (.8, 0, .6)]
D_LANCE = [(158, -66, 62), (-.3, 1, .2), (1, -.25, .05), (.2, .6, .8), (.2, .8, .6)]
G_POING = [(70, -26, 90), (-.1, -1, -.5), (.6, .7, .4), (-.7, .2, .7), (0, 1, .1)]
FINAL = [(5, dict(b=(-6, -16), t=(-3, -4), pen=-3, tor=9, bd=D_DOS, bg=G_POING, ao=.84), DOUX), (10, dict(b=(-2, 6), t=(0, 8), pen=-4, tor=0, bd=D_HAUT, bg=[(96, -90, 60), (.6, -.5, -.6), (.5, -.8, .4), (-.7, .3, .7), (.3, .8, .4)], ao=1.72, cl=-6, te=(0, 3), pg=(14, 0, 0), pd=(-8, 0, 0)), DOUX), (20, dict(b=(-2, 4), t=(0, 7), pen=-4, tor=0, bd=D_HAUT, ao=1.72)),
         (23, dict(b=(-16, -8), t=(-8, 4), pen=-17, tor=-24, bd=[(-40, 150, -20), (-1, .2, .1), (-.35, 1, -.1), (.3, 0, 1), (.8, 0, .6)], ao=1.4, cl=-9, te=(-2, 0), tp=-6, pg=(4, 0, 0)), DOUX), (25, dict(b=(34, -20), t=(14, 0), pen=18, tor=24, bd=D_LANCE, bg=[(20, -70, 90), (-.8, -.6, -.4), (.5, -.3, .8), (-.7, .5, .6), (0, 1, .1)], ao=1.5, cl=9, te=(4, -2), tp=8, pg=(62, 0, 0), ar=8), VIF),
         (31, dict(b=(31, -18), t=(12, 0), pen=17, tor=24, bd=[(150, -76, 64)] + D_LANCE[1:], bg=[(20, -70, 90), (-.8, -.6, -.4), (.5, -.3, .8), (-.7, .5, .6), (0, 1, .1)], ao=1.32, cl=4, tp=8, te=(4, -2), pg=(62, 0, 0), ar=6), DOUX), (37, dict(b=(-2, 2), t=(-1, 1), pen=-2, tor=0, bd=None, bg=None, ao=.96, cl=-1, tp=0, te=(0, 0), pg=(3, 0, 0), pd=(0, 0, 0), ar=0), DOUX), (39, dict(b=(0, 0), t=(0, 0), pen=0, pg=(0, 0, 0), ao=1, cl=0), DOUX)]
BOUCLE = (12, 19)                                  # images de charge que le jeu répète
def final(i, n=41):
    ch = BOUCLE[0] <= i <= BOUCLE[1]; p = jouer(FINAL, 12 if ch else i, dict(ao=1, cl=1, te=1, ar=1) if i > 20 or i < 11 else None)
    if i >= 5: p['dq'] = mele(prise(jouer(FINAL, 5, dict(ao=1, cl=1, te=1, ar=1)), 'd'), ('d', 30, 104, -20, 16, 0, 0), DOUX(min(1, (i - 5) / 5)), 'dq')
    if i > 20: p['dq'] = mele(('d', 30, 104, -20, 16, 0, 0), ('d', -10, 112, -14, 20, 0, 0), min(1, (i - 20) / 3), 'dq')
    if i >= 25: p['dq'] = 'absent'
    f = np.interp(i, [6, 12, 25, 33], [0, 1, 1, 0]); f = round(f * 8) / 8; p = vivant(p, i, n)
    if 6 <= i < 33: p.update(co=float(f), cp=i // 1 % 4)
    if 7 <= i < 25: p.update(dc=float(min(1, round((i - 6) / 6 * 4) / 4)), dp=i % 4)
    if ch: k = i - BOUCLE[0]; v = (0, 1, 0, -1)[k % 4]; p.update(aa=5, af=round(math.pi * (k // 2) / 2, 3), feu=k // 2 % 4, arc=k // 2 % 3 + 1, son=(2, 1)[k % 2], b=(p['b'][0], p['b'][1] - (k % 2)), eg=(v, 0), rq=(0, (k // 2) % 2), te=(0, 3 + (k // 2) % 2))
    return p


ANIMS = [('attente', attente, 24, True), ('roule', roule, 16, True), ('poing', poing, 23, False), ('or', ormain, 27, False), ('disque', disque, 25, False), ('garde_pose', garde_pose, 9, False), ('garde', garde, 12, True), ('touche', touche, 14, False), ('final', final, 41, False)]


CALE = -5                                          # le décalage de sol de hd_zord_v2 au repos, gardé pour toutes les poses
def scene(nom, i): return Z.construire({k: g for k, g, *_ in ANIMS}[nom](i))
def rend(a): return peint(scene(*a)[0])


def rendu(a):
    """Rendu complet d'une image, sol fixe."""
    return a, rend(a)


def voir(noms, sel=None, ech=.5):
    from PIL import ImageDraw
    with ProcessPoolExecutor(16) as ex:
        for nom in noms:
            n = {k: c for k, _, c, _ in ANIMS}[nom]; L = sel or list(range(n)); A = [r[1] for r in ex.map(rendu, [(nom, i) for i in L])]
            m = np.any([a[..., 3] > 0 for a in A], 0); ys, xs = np.nonzero(m); bx = (xs.min() - 6, ys.min() - 26, xs.max() + 7, ys.max() + 8); R = [Image.fromarray(a).crop(bx) for a in A]
            l, h = int((bx[2] - bx[0]) * ech), int((bx[3] - bx[1]) * ech); c = max(1, 1900 // l); P = Image.new('RGB', (l * c, h * -(-len(R) // c)), (58, 62, 56)); d = ImageDraw.Draw(P)
            for k, r in enumerate(R):
                r = r.resize((l, h), Image.LANCZOS if ech < 1 else 0); P.paste(r, (k % c * l, k // c * h), r); d.text((k % c * l + 8, k // c * h + 4), '%s %d' % (nom, L[k]), fill=(255, 220, 120)); y = k // c * h + int((Z.O.SOL - bx[1]) * ech); d.line((k % c * l, y, k % c * l + l - 2, y), fill=(90, 96, 88))
            P.save(os.path.join(TMP, 'voir_%s.png' % nom)); print(os.path.join(TMP, 'voir_%s.png' % nom), P.size, bx, flush=True)


# ------------------------------------------------------------------ la découpe
PC = Z.PIECES; H0, W0, S0, CX0 = 640, 900, 626, 452


class SceneX(Z.ScenePose):
    """Peut peindre une pièce seule sous l'ombre et la lumière de tout le robot."""
    def __init__(s, **k): super().__init__(**k); s.vus = None
    def _tri(s):
        if s.vus is None: s._c = super()._tri(); return s._c
        TV, TN, TL, TP, AR = s._c; ids = {i for i, p in enumerate(s.P) if p['pc'] == s.vus}; k = np.isin(TP, list(ids)); return TV[k], TN[k], TL[k], TP[k], [a for a in AR if a[5] in ids]
    def _raster(s, X, Y, Z_, w, h):
        if w == 1200 and h == 1200:                            # la carte d'ombre, vue depuis la lumière : une seule fois
            if s.vus is None: s._z = Z.O.Scene._raster(X, Y, Z_, w, h)
            return s._z
        return Z.O.Scene._raster(X, Y, Z_, w, h)
Z.ScenePose = SceneX


def peint(S): im = np.asarray(S.peindre()); return np.roll(im, CALE - S.cale, 0)


def signature(S, q):
    """Pour chaque pièce : (empreinte de sa forme à l'écran, décalage entier). Même empreinte = même image, déplacée."""
    o = {}
    for n in PC:
        V = [p['f'].V @ p['M'][:3, :3].T + p['M'][:3, 3] for p in S.P if p['pc'] == n]; x = ''.join('%s%s' % (p['r'][:2], '' if p['lum'] is None else round(p['lum'], 2)) for p in S.P if p['pc'] == n)
        if n == 'arcs': V = [a[0] for a in S.traits if a[6]]
        if not V: continue
        V = np.concatenate(V) @ S.R.T; d = np.floor(V[0, :2] + .01); V[:, :2] -= d; V[:, 2] -= V[0, 2]
        if n in ('torse', 'tete'): x += str(round(q.get('co', 0) * 2))
        if n == 'disque': x += str(S.tenu)
        o[n] = (hashlib.md5((x + n).encode() + np.round(V, 1).__add__(0.0).tobytes()).hexdigest(), int(d[0]), -int(d[1]))
    return o


def points(inf):
    e = lambda v: Z.ecr(v); g = lambda v: [round(CX0 + float(e(v)[0])), round(S0 - float(e(v)[1])) + CALE]; an = lambda a, b: round(math.degrees(math.atan2(-(e(b) - e(a))[1], (e(b) - e(a))[0])))
    o = dict(poing=g(inf['poing']) + [an(inf['Mg'][:3, 3], inf['poing'])], **{'or': g(inf['or']) + [an(inf['Md'][:3, 3], inf['or'])]}, requin=g(inf['requin']) + [an(inf['requin2'], inf['requin'])], cloche=g(inf['cloche']) + [0], coeur=g(inf['coeur']) + [0])
    if 'disque' in inf: o['disque'] = g(inf['disque']) + [0]
    return o


def etape1(a): q = {k: g for k, g, *_ in ANIMS}[a[0]](a[1]); S, inf = Z.construire(q); x, y, _ = S.ecran(S.textes[0][0]); return a, signature(S, q), points(inf), (int(x), int(y) + CALE)


def vol(k, c=0):
    """Le disque seul, en vol, vu du dessus d'environ 30 degrés ; son centre est posé sur (milieu, sol)."""
    S = SceneX(yaw=40, pitch=7, cx=CX0 + MG, lum=(-.34, .70, .63)); S.tenu = True
    Z.disque(S, S.plan(0, CALE, 0) @ Z.T(rx=62 if not c else 40, rz=0) @ Z.T(rz=-45 * k if not c else -7.5 * k), 124, c, k); S.prof = PROF; return peint(S)


PROF = None
def etape2(a):
    """Rendu complet d'une image, et les pièces qu'elle est la première à montrer."""
    (nom, i), neuves, prof = a; S, inf = scene(nom, i); S.prof = prof; F = peint(S); dy = CALE; roul = lambda m: np.roll(m, dy, 0)
    pid, zb = S.pid, S.zb; ow = np.full(pid.shape, -1); q = pid >= 0; ow[q] = np.array([PC.index(p['pc']) for p in S.P])[pid[q]]; h_, w_ = pid.shape
    arcs = np.zeros(pid.shape + (4,), np.uint8)
    for pts, _, _, r, v, _, libre in S.traits:
        if not libre: continue
        u = pts @ S.R.T; n = len(Z.O.COUL[r]); co = (*Z.O.COUL[r][min(n - 1, int(v * n))], 255)
        for A, B in zip(u[:-1], u[1:]):
            for x, y, z in S._ligne(A, B):
                if 0 <= x < w_ and 0 <= y < h_:
                    arcs[y, x] = co
                    if zb[y, x] < z + 4: ow[y, x] = PC.index('arcs')
    J = np.full(pid.shape, -1)
    for sy, sx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
        zv, ov = np.roll(zb, (sy, sx), (0, 1)), np.roll(ow, (sy, sx), (0, 1)); k = (ow >= 0) & (ov >= 0) & (ov != ow) & (zv > zb + 2.2) & (ov != PC.index('arcs')) & (ow != PC.index('arcs')); J[k] = ov[k]
    ow, J = roul(ow), roul(J); solo = {}; T_, X_ = S.traits, S.textes; S.traits = [t for t in T_ if not t[6]]
    if nom == 'attente' and i == 0:                              # la planche validée fait foi, au pixel près
        import hd_zord_v2 as V2
        R = np.asarray(Image.open(os.path.join(TMP, 'planche.png'))); G = np.zeros_like(F); G[MG:MG + H0, MG:MG + W0] = R; assert (F != G).any(-1).sum() < 60 and ((F[..., 3] > 0) == (G[..., 3] > 0)).all(); F = G
    for n in neuves:
        if n == 'arcs': solo[n] = roul(arcs); continue
        S.vus = n; S.textes = X_ if n == 'torse' else []; solo[n] = np.array(peint(S))
    halo = np.zeros(pid.shape, bool)
    for n in neuves: k = PC.index(n); halo |= (J == k) & (solo[n][..., 3] == 0)
    out = {}
    for n in neuves:
        k = PC.index(n); s = solo[n]; m = (ow == k) & ~halo; s[m] = F[m]; m = halo & (J == k) & (s[..., 3] == 0); s[m] = F[m]
        y, x = np.nonzero(s[..., 3]); y0, x0 = y.min(), x.min(); out[n] = (s[y0:y.max() + 1, x0:x.max() + 1].copy(), int(x0) - MG, int(y0) - MG)
    y, x = np.nonzero(F[..., 3]); b = (y.min(), y.max() + 1, x.min(), x.max() + 1); return (nom, i), out, b, F[b[0]:b[1], b[2]:b[3]], ow[b[0]:b[1], b[2]:b[3]].astype(np.int8), halo[b[0]:b[1], b[2]:b[3]]


def ordre(C, noms, OW):
    """Du fond vers nous : d'après les pixels où deux pièces se recouvrent dans le rendu 3D."""
    n = len(noms); P = np.array([[(C[j] & (OW == PC.index(noms[k]))).sum() if j != k else 0 for j in range(n)] for k in range(n)]); reste = list(range(n)); o = []
    while reste: k = min(reste, key=lambda k: (sum(P[k][j] for j in reste) - .001 * sum(P[j][k] for j in reste), k)); o.append(k); reste.remove(k)
    return o


def cout(a, mn):
    """Aire serrée des deux moitiés pour chaque coupe horizontale possible : (la meilleure aire, où couper)."""
    h, l = a.shape
    if h < 2 * mn: return 9e9, 0
    v = a.any(1); f = np.where(v, a.argmax(1), l); g = np.where(v, l - 1 - a[:, ::-1].argmax(1), -1); n = np.arange(h); k = np.arange(mn, h - mn + 1, 2)
    hf, hg, bf, bg = np.minimum.accumulate(f), np.maximum.accumulate(g), np.minimum.accumulate(f[::-1])[::-1], np.maximum.accumulate(g[::-1])[::-1]
    der, pre = np.maximum.accumulate(np.where(v, n, -1)), np.minimum.accumulate(np.where(v, n, h)[::-1])[::-1]
    c = np.maximum(0, hg[k - 1] - hf[k - 1] + 1) * (der[k - 1] + 1) + np.maximum(0, bg[k] - bf[k] + 1) * (h - pre[k]); i = int(c.argmin()); return int(c[i]), int(k[i])


def decoupe(a, gain, mn, x=0, y=0):
    """Un dessin en biais laisse beaucoup de vide : on le range en plusieurs rectangles serrés quand on y gagne."""
    Y, X = np.nonzero(a)
    if not len(Y): return []
    y0, x0 = int(Y.min()), int(X.min()); a = a[y0:Y.max() + 1, x0:X.max() + 1]; x += x0; y += y0; h, l = a.shape; (c1, k1), (c2, k2) = cout(a, mn), cout(a.T, mn)
    if h * l - min(c1, c2) < gain: return [(x, y, l, h)]
    if c1 <= c2: return decoupe(a[:k1], gain, mn, x, y) + decoupe(a[k1:], gain, mn, x, y + k1)
    return decoupe(a[:, :k2], gain, mn, x, y) + decoupe(a[:, k2:], gain, mn, x + k2, y)


CACHE = os.path.join(TMP, 'rendus.pkl')
def rendus():
    """Étapes 1 et 2 : toutes les images en 3D (long), gardées dans un cache."""
    import pickle, subprocess, time; t0 = time.time(); import hd_zord_v2
    subprocess.run([sys.executable, hd_zord_v2.__file__, os.path.join(TMP, 'planche.png')], check=True, stdout=subprocess.DEVNULL)
    S, _ = Z.construire(); S.prof = None; S.peindre(); prof = (float(S.zb[S.pid >= 0].max()), float(S.zb[S.pid >= 0].min()))
    J = [(k, i) for k, _, n, _ in ANIMS for i in range(n)]
    with ProcessPoolExecutor(10) as ex:
        sg = {}; mot = {}
        for a, s, p, m in ex.map(etape1, J, chunksize=2): sg[a] = (s, p); mot[a] = m
        vu = set(); T = []; meme = {}; vus = {}
        for a in J:                                              # deux images à la même pose ne sont rendues qu'une fois
            c = json.dumps(sg[a][0], sort_keys=True); meme[a] = vus.setdefault(c, a)
            if meme[a] != a: continue
            nv = [n for n, (h, *_) in sg[a][0].items() if h not in vu]; vu |= {sg[a][0][n][0] for n in nv}; T.append((a, nv, prof))
        print(len(J), 'images,', len(T), 'poses,', len(vu), 'pièces différentes, %d s' % (time.time() - t0), flush=True)
        R = {}                                                   # ce qui n'a pas changé depuis le dernier rendu est repris du cache
        if os.path.exists(CACHE) and '--tout' not in sys.argv:
            _, _, sg0, _, R0, _ = pickle.load(open(CACHE, 'rb')); tx = PC.index('torse')
            for a, nv, _ in T:
                if a in R0 and sg0[a][0] == sg[a][0] and set(nv) <= set(R0[a][0]):
                    b, F, ow, ha = R0[a][1:]; x, y = mot[a]; z = ow[max(0, y - 14 - b[0]):max(0, y + 16 - b[0]), max(0, x - 1 - b[2]):max(0, x + 44 - b[2])]
                    if '--texte' in sys.argv and np.isin(z, [PC.index(n) for n in ('bras_g', 'bras_d', 'disque', 'feu', 'epaule_d', 'epaule_g')]).sum() > 3: continue
                    R[a] = R0[a]
        T2 = [t for t in T if t[0] not in R]; print('à redessiner :', len(T2), sorted({'%s %d' % t[0] for t in T2}), flush=True)
        for r in ex.map(etape2, T2): R[r[0]] = r[1:]
    print('rendus : %d s' % (time.time() - t0), flush=True); pickle.dump((prof, J, sg, T, R, meme), open(CACHE, 'wb'), 5)


def emballe():
    import pickle; from scipy import ndimage as ndi; global PROF
    prof, J, sg, T, R, meme = pickle.load(open(CACHE, 'rb')); PROF = prof; im = {}
    for a, nv, _ in T:
        for n in nv: h, dx, dy = sg[a][0][n]; p, x, y = R[a][0][n]; im[h] = [p, x - dx, y - dy, n]
    zero = ('attente', 0); S0_ = {}; VU = {}                     # la pose de repos a ses propres copies : elle seule doit être exacte au pixel
    for n, (h, dx, dy) in sg[zero][0].items(): im['repos ' + n] = [im[h][0].copy(), *im[h][1:]]; S0_[n] = ('repos ' + n, dx, dy)
    RET = {}                                                     # retouches : ce qu'une pièce partagée montre mal ici (ombre d'une autre pose), repeint par-dessus
    PO = {a: (S0_ if meme[a] == zero else sg[a][0]) for a, _, _ in T}; ORD = {}
    def place(h, dx, dy, champ):
        p, x, y, _ = im[h]; y += dy + MG; x += dx + MG; assert x >= 0 and y >= 0 and x + p.shape[1] <= LT and y + p.shape[0] <= HT, ('pièce coupée par la toile', h); return champ[y:y + p.shape[0], x:x + p.shape[1]]
    def dessus(a, sans=()):
        m = np.full((HT, LT), -1, np.int16)
        for r, n in enumerate(ORD[a]):
            if n not in sans: h, dx, dy = PO[a][n]; place(h, dx, dy, m)[im[h][0][..., 3] > 0] = r
        return m
    def plein(a, v, fond):
        b = R[a][1]; o = np.full((HT, LT) + v.shape[2:], fond, v.dtype); o[b[0]:b[1], b[2]:b[3]] = v; return o
    def compose(a):
        t = np.zeros((HT, LT, 4), np.uint8)
        for n in ORD[a]: h, dx, dy = PO[a][n]; q = im[h][0]; m = q[..., 3] > 0; place(h, dx, dy, t)[m] = q[m]
        if a in RET: b = R[a][1]; m = RET[a] >= 0; t[b[0]:b[1], b[2]:b[3]][m] = R[a][2][m]
        return t
    for a in PO:
        b = R[a][1]; noms = list(PO[a]); C = np.zeros((len(noms), b[1] - b[0], b[3] - b[2]), bool)
        for k, n in enumerate(noms): h, dx, dy = PO[a][n]; c = np.zeros((HT, LT), bool); place(h, dx, dy, c)[:] = im[h][0][..., 3] > 0; C[k] = c[b[0]:b[1], b[2]:b[3]]
        ORD[a] = [noms[k] for k in ordre(C, noms, R[a][3])]
    def tri(final):
        """Retire des pièces ce qui masque à tort (final=False) puis ce qu'aucune image ne montre jamais (final=True)."""
        bon = {h: np.zeros(im[h][0].shape[:2], bool) for h in im}; mal = {h: np.zeros(im[h][0].shape[:2], bool) for h in im}
        for a in PO:
            OW, HA = plein(a, R[a][3], -1), plein(a, R[a][4], False); OK = np.zeros((HT, LT), bool)   # OK : la vraie pièce est bien là, dessous
            for n in ORD[a]: h, dx, dy = PO[a][n]; place(h, dx, dy, OK)[(im[h][0][..., 3] > 0) & (place(h, dx, dy, OW) == PC.index(n))] = True
            for sans in ((), ('disque',)):
                if sans and 'disque' not in PO[a]: continue
                D = dessus(a, sans)
                if a in RET: b = R[a][1]; D[b[0]:b[1], b[2]:b[3]][(RET[a] >= 0) & ((RET[a] != PC.index('disque')) if sans else True)] = -2
                for r, n in enumerate(ORD[a]):
                    if n in sans: continue
                    h, dx, dy = PO[a][n]; k = PC.index(n); d, w, ha, ok = place(h, dx, dy, D) == r, place(h, dx, dy, OW), place(h, dx, dy, HA), place(h, dx, dy, OK)
                    faux = d & ok & (w != k) & (w >= 0) & ~ha & ((w != PC.index('disque')) if sans else True); mal[h] |= faux; bon[h] |= d if final else (d & ~faux) | (w == k)   # un pixel qui sert quelque part reste
        ote = 0
        for h in im: q = im[h][0]; k = (q[..., 3] > 0) & ~bon[h] & (True if final else mal[h]); ote += int(k.sum()); q[k] = 0
        return ote
    for tour in range(6):
        ote = tri(False); print('  pixels qui masquaient à tort :', ote, flush=True)
        if ote < 50: break
    G = plein(zero, R[zero][2], 0)                               # le repos : exact
    for tour in range(20):
        m = (compose(zero) != G).any(-1)
        if not m.any(): break
        D = dessus(zero)
        for r, n in enumerate(ORD[zero]): h, dx, dy = PO[zero][n]; im[h][0][place(h, dx, dy, m & (D == r))] = 0
    assert not m.any(), 'le repos diffère de la planche : %d px' % m.sum()
    for a in PO:
        if a == zero: continue
        b, F, ow = R[a][1:4]; F = F.copy(); R[a] = (R[a][0], b, F, ow, R[a][4]); fo = F[..., 3] > 0
        l, c = ndi.label(fo, np.ones((3, 3))); s = np.bincount(l.ravel()); s[0] = 0; F[np.isin(l, np.nonzero((s > 0) & (s <= 14))[0])] = 0; fo = F[..., 3] > 0
        t = compose(a)[b[0]:b[1], b[2]:b[3]]; d = np.abs(t[..., :3].astype(int) - F[..., :3]).sum(-1); d[~fo] = 0; d[fo & (t[..., 3] == 0)] = 765
        l, c = ndi.label(ndi.binary_closing(d > 90, np.ones((3, 3))), np.ones((3, 3))); s = np.bincount(l[d > 90], minlength=c + 1); s[0] = 0
        RET[a] = np.where(((s[l] >= 40) & (d > 0)) | (d == 765), ow, -1)
    print('  pixels jamais vus retirés :', tri(True), flush=True); assert not (compose(zero) != G).any()
    # poussières : un point isolé loin du robot est effacé
    pou = 0; stats = []
    for a in PO:
        t = compose(a); V = t[..., 3] > 0
        if a != zero:
            l, c = ndi.label(V, np.ones((3, 3))); s = np.bincount(l.ravel()); s[0] = 0; pet = np.isin(l, [k for k in range(1, c + 1) if s[k] <= 14 and s[k] < s.max()])
            if pet.any():
                for n in ORD[a]: h, dx, dy = PO[a][n]; im[h][0][place(h, dx, dy, pet)] = 0
                b = R[a][1]; RET[a][pet[b[0]:b[1], b[2]:b[3]]] = -1; pou += int(pet.sum())
    ou = {}
    for a in PO:
        t = compose(a); g = plein(a, R[a][2], 0); tr = (t[..., 3] == 0) & (g[..., 3] > 0); l, c = ndi.label(tr); s = np.bincount(l.ravel()); s[0] = 0; gros = s.max(); q = np.argwhere(l == s.argmax()) if gros else np.zeros((1, 2)); ou[a] = (int(gros), PC[plein(a, R[a][3], -1)[tuple(q[0].astype(int))]], q.min(0).tolist(), q.max(0).tolist()); stats.append((a, int(tr.sum()), int(gros), int(((t[..., 3] > 0) & (g[..., 3] == 0)).sum()), int((t != g).any(-1).sum())))
    print('poussières effacées :', pou, '; trous (pixels vides ici, pleins dans le rendu 3D), 8 pires :', sorted(stats, key=lambda s: -s[1])[:8]); print('écart moyen au rendu 3D :', sum(s[4] for s in stats) // len(stats), 'px par image')
    for a in sorted(ou, key=lambda a: -ou[a][0])[:14]: print('  plus gros trou', a, ou[a])
    pickle.dump({a: compose(a) for a in sorted(ou, key=lambda a: -ou[a][0])[:14]}, open(os.path.join(TMP, 'trous.pkl'), 'wb'))
    print('surplus (pixels pleins ici, vides dans le rendu 3D), 8 pires :', sorted([(s[3], s[0]) for s in stats], reverse=True)[:8]); PLUS = {}
    for a in RET:
        b, F = R[a][1:3]; PLUS[a] = []
        for k in np.unique(RET[a][RET[a] >= 0]):
            m = RET[a] == k; y, x = np.nonzero(m); y0, y1, x0, x1 = y.min(), y.max() + 1, x.min(), x.max() + 1; h = 'retouche %s %d %d' % (*a, k); im[h] = [np.where(m[y0:y1, x0:x1, None], F[y0:y1, x0:x1], 0).astype(np.uint8), int(b[2] + x0) - MG, int(b[0] + y0) - MG, PC[k]]; PLUS[a].append(h)
    print('retouches :', sum(int((m >= 0).sum()) for m in RET.values()) // len(RET), 'px par image')
    V = {}                                                       # le disque en vol
    for nom, n, c in (('disque_vol', 8, 0), ('disque_lumiere', 4, 1)):
        for k in range(n): f = vol(k, c); y, x = np.nonzero(f[..., 3]); V[nom, k] = nom + str(k); im[nom + str(k)] = [f[y.min():y.max() + 1, x.min():x.max() + 1], int(x.min()) - MG, int(y.min()) - MG, 'disque']
    # rectangles serrés, sans doublon, rangés au plus haut (ligne d'horizon)
    def taille(gain, mn):
        uni, parts, rect = {}, {}, []
        for h, (p, x, y, n) in im.items():
            parts[h] = []
            for (u, v, l, a_) in decoupe(p[..., 3] > 0, *((150, 5) if str(h).startswith('retouche') else (gain, mn))):
                q = p[v:v + a_, u:u + l]; c = hashlib.md5(q.tobytes() + str(q.shape).encode()).hexdigest()
                if c not in uni: uni[c] = len(rect); rect.append((q, x + u, y + v, n))
                k = uni[c]; parts[h].append((k, x + u - rect[k][1], y + v - rect[k][2]))
        return parts, rect
    LA, NF = 4096, 2                                             # au-delà de 4096 px de côté, certains téléphones refusent l'image : deux feuilles
    def range_(rect):
        ciel = np.zeros((NF, LA), int); pos = {}
        for k in sorted(range(len(rect)), key=lambda k: (-rect[k][0].shape[0], -rect[k][0].shape[1])):
            a_, l = rect[k][0].shape[:2]; W_ = np.lib.stride_tricks.sliding_window_view(ciel, l, 1).max(2); f, x = divmod(int(np.argmin(W_)), W_.shape[1]); pos[k] = (f, x, int(W_[f, x])); ciel[f, x:x + l] = W_[f, x] + a_
        return pos, int(ciel.max())
    parts, rect = taille(500, 8); pos, haut = range_(rect); assert haut <= 4096, haut
    at = np.zeros((haut * NF, LA, 4), np.uint8); pos = {k: (x, f * haut + y) for k, (f, x, y) in pos.items()}      # rangées à la suite : geant.js retrouve la feuille par la hauteur
    for k, (x, y) in pos.items(): q = rect[k][0]; at[y:y + q.shape[0], x:x + q.shape[1]] = q
    k = np.where(at[..., 3] > 0, (at[..., 0].astype(np.uint32) << 16) | (at[..., 1].astype(np.uint32) << 8) | at[..., 2], 1 << 24); u, inv = np.unique(k, return_inverse=True); u = list(u); assert len(u) <= 91, len(u)
    ix = inv.reshape(k.shape); nc = len(u) - 1; ix = np.where(ix == nc, 0, ix + 1).astype(np.uint8); pal = [(0, 0, 0)] + [((int(z) >> 16) & 255, (int(z) >> 8) & 255, int(z) & 255) for z in u[:-1]]
    os.makedirs(SORTIE, exist_ok=True); FE = ['zord.png', 'zord2.png'][:NF]
    for f, n in enumerate(FE): I = Image.fromarray(ix[f * haut:(f + 1) * haut], 'P'); I.putpalette(sum((list(c) for c in pal), [])); I.save(os.path.join(SORTIE, n), transparency=0, optimize=True, bits=8)
    anims = {}
    for nom, _, n, b in ANIMS:
        fr = []
        for i in range(n):
            a = meme[nom, i]; t = [[k, x + dx, y + dy] for pc in ORD[a] for h, dx, dy in (PO[a][pc],) for k, x, y in parts[h]] + [list(q) for h in PLUS.get(a, []) for q in parts[h]]; fr.append(dict(t=t, p=sg[nom, i][1]))
        anims[nom] = dict(boucle=b, images=fr)
        if nom in LACHER: anims[nom]['lacher'] = LACHER[nom]
        if nom == 'final': anims[nom]['charge'] = list(BOUCLE)
    for nom, n in (('disque_vol', 8), ('disque_lumiere', 4)): anims[nom] = dict(boucle=True, images=[dict(t=[list(q) for q in parts[V[nom, k]]], p=dict(disque=[CX0, S0, 0])) for k in range(n)])
    d = dict(sol=S0, largeur=W0, hauteur=H0, milieu=CX0, marge=MG, ips=IPS, foulee=FOULEE, atlas='zord.png', feuilles=FE, hauteurFeuille=haut, pieces=PC, images=[[PC.index(r[3]), 0, *pos[k], r[0].shape[1], r[0].shape[0], r[1], r[2]] for k, r in enumerate(rect)], anims=anims)
    js = os.path.join(SORTIE, 'zord.js')
    with open(js, 'w', encoding='utf8', newline='\n') as f:
        f.write("""// FICHIER FABRIQUÉ par mockups/etudes/export_zord.py : ne pas retoucher à la main.
// Le SWAG FRISBEE ZORD (ch. 10) : où est chaque pièce dans zord.png et zord2.png, ses poses, ses points utiles. Lu par geant.js.
//   anims.X.lacher = image où le disque quitte la main (à partir de la suivante, il n'est plus sur le robot) ;
//   anims.final.charge = [première, dernière] image à répéter pendant que les joueurs chargent ;
//   'disque_vol' et 'disque_lumiere' : le disque seul, en boucle, centré sur le (x, ySol) donné à dessinerGeant.
""")
        f.write('export const ZORD = ' + json.dumps(d, separators=(',', ':'), ensure_ascii=False) + ';\n')
    par = {n: (sum(1 for r in rect if r[3] == n), sum(r[0].shape[0] * r[0].shape[1] for r in rect if r[3] == n) // 1000) for n in PC}
    print('atlas', NF, 'x', I.size, [os.path.getsize(os.path.join(SORTIE, n)) // 1024 for n in FE], 'Ko ; données', os.path.getsize(js) // 1024, 'Ko ;', len(im), 'pièces en', len(rect), 'rectangles ;', len(pal) - 1, 'couleurs'); print(par)


FOULEE = 214                                       # deux tours de roue (rayon 17) par cycle
if __name__ == '__main__':
    if len(sys.argv) > 2 and sys.argv[1] == 'voir': voir(sys.argv[2].split(','), [int(k) for k in sys.argv[3].split(',')] if len(sys.argv) > 3 else None, float(sys.argv[4]) if len(sys.argv) > 4 else .5)
    elif sys.argv[1:] == ['emballe']: emballe()          # seulement le rangement, depuis le cache des rendus
    elif len(sys.argv) == 1 or sys.argv[1] == 'rendus': rendus(); len(sys.argv) == 1 and emballe()
