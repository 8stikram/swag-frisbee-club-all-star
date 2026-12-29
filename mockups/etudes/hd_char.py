# -*- coding: utf-8 -*-
# LE CHAR DE PARADE DE KAEL (ch. 10) : un char de fête à étages, noir, violet et
# or, qui est aussi un robot. Sur le pont, un buste-statue de Kael (cheveux et
# couronne d'argent, visage de marbre glacial fendu de violet) dont les bras
# sont deux canons à confettis ; derrière lui, l'écran géant de la propagande.
# La fête : drapés, ampoules, fanions, confettis. La peur : la calandre à
# dents, les moyeux à pointes, le visage qui ne bouge pas, les yeux allumés.
# Peint avec l'atelier du Zord (hd_zord_outils.py) : plaques, une lumière, un
# contre-jour, 6 à 8 tons par matière. Il roule vers la GAUCHE.
#   py hd_char.py sortie.png [zoom]      -> l'image de repos
import math, os, sys, json, re
import numpy as np
from PIL import Image
import hd_zord_outils as O
from hd_zord_outils import T, rot, seg, dist, pt, plaque, coque, tour, cable, bloc, courbe, Forme

O.W, O.H, O.SOL = 760, 520, 440
O.RAMPES = {
    'noir':   '06050c 0f0d1a 1a1729 28243c 3b3654 575174 8179a0 b9b2d4',
    'violet': '12062a 260d4e 401878 5f2aa8 8446d6 ab74f0 d2a8ff f0deff',
    'or':     '26100c 58300f 94601a cc922a f2c44c ffe690 fffbd8',
    'argent': '141626 2b3048 4b5472 7480a0 a2aeca cdd6ea eef3fc ffffff',
    'marbre': '1d1a34 3c3a5e 646690 9098b8 b9c2d8 d9e0ee f2f6fc ffffff',
    'joint':  '05050a 101018 1e1e2a 32323f 4e4e5e 777788 aaaabc',
    'lum':    '4a10a0 8a2cf0 c070ff ecc4ff ffffff',
    'feu':    '5a1024 b02a1c f06a1c ffb038 ffe88c fffbe6',
    'rose':   '5c0c48 b01c7c f050b0 ffa8dc',
    'cyan':   '0c3a5c 1c8cc0 60dcf0 d0fcff',
    'fumee':  '14121e 262334 3d394e 5a566c 7f7b92 a9a6b8',
}
O.NOMS[:] = list(O.RAMPES)
O.COUL.clear(); O.COUL.update({k: np.array([[int(c[i:i + 2], 16) for i in (0, 2, 4)] for c in v.split()]) for k, v in O.RAMPES.items()})
O.IDX.clear(); O.IDX.update({k: i for i, k in enumerate(O.NOMS)})
O.NT = np.array([len(O.COUL[k]) for k in O.NOMS]); IDX = O.IDX
CX = 380
YAW, PITCH = -63, 5.5
FLANC = T(ry=90)                                       # une plaque dessinée face à nous, posée sur le flanc visible (+X) ; son x va vers l'arrière
PROF = np.array([[0, 0, 1, 0], [0, 1, 0, 0], [1, 0, 0, 0], [0, 0, 0, 1.]])     # profil (z, y) épaissi en x
P7 = {'A': '01110 10001 10001 11111 10001 10001 10001', 'E': '11111 10000 10000 11110 10000 10000 11111', 'G': '01111 10000 10000 10011 10001 10001 01111',
      'I': '111 010 010 010 010 010 111', 'K': '10001 10010 10100 11000 10100 10010 10001', 'L': '10000 10000 10000 10000 10000 10000 11111', 'O': '01110 10001 10001 10001 10001 10001 01110',
      'R': '11110 10001 10001 11110 10100 10010 10001', 'D': '11110 10001 10001 10001 10001 10001 11110', 'M': '10001 11011 10101 10101 10001 10001 10001', 'N': '10001 11001 10101 10011 10001 10001 10001',
      'S': '01111 10000 10000 01110 00001 00001 11110', 'U': '10001 10001 10001 10001 10001 10001 01110', 'V': '10001 10001 10001 10001 01010 01010 00100', 'F': '11111 10000 10000 11110 10000 10000 10000',
      'T': '11111 00100 00100 00100 00100 00100 00100', 'B': '11110 10001 10001 11110 10001 10001 11110', 'Z': '11111 00001 00010 00100 01000 10000 11111', ' ': '000 000 000 000 000 000 000', '!': '1 1 1 1 1 0 1'}
O.POLICE.clear()
for k, v in P7.items(): O.POLICE[k] = ['.' * len(v.split()[0])] * 2 + [r.replace('1', '#').replace('0', '.') for r in v.split()]
O.POLICE['À'] = ['.#...', '..#..'] + O.POLICE['A'][2:]


def mot(txt):
    """Le mot en grille de 0/1 (7 lignes), pour l'écran."""
    L = [O.POLICE[c][2:] for c in txt]; return np.array([[ch == '#' for g in L for ch in g[y] + '.'] for y in range(7)])


# --------------------------------------------------------------- la scène
class Scene(O.Scene):
    """La scène du char : chaque pièce peut être peinte seule, sous la lumière et l'ombre de tout le char."""
    def __init__(s, **k):
        super().__init__(yaw=YAW, pitch=PITCH, cx=CX, lum=(-.34, .66, .67), **k); s.pc = ''; s.vus = None; s.aretes_v2 = True; s.prof = (150, -150)
    def aj(s, *a, **k):
        M = super().aj(*a, **k); s.P[-1]['pc'] = s.pc; return M
    def _tri(s):
        if s.vus is None or not hasattr(s, '_c'): s._c = super()._tri()
        if s.vus is None: return s._c
        TV, TN, TL, TP, AR = s._c; ids = {i for i, p in enumerate(s.P) if p['pc'] == s.vus}; k = np.isin(TP, list(ids)); return TV[k], TN[k], TL[k], TP[k], [a for a in AR if a[5] in ids]
    def _raster(s, X, Y, Z, w, h):
        if w == 1200 and h == 1200:
            if not hasattr(s, '_z'): s._z = O.Scene._raster(X, Y, Z, w, h)
            return s._z
        return O.Scene._raster(X, Y, Z, w, h)
    def seule(s, nom):
        """La pièce peinte seule, en place, rognée : (pixels RGBA, x, y)."""
        if s.vus is None and not hasattr(s, '_c'): s._c = O.Scene._tri(s)
        if not hasattr(s, '_z'): s._ombres()
        s.vus = nom; im = np.asarray(s.peindre(400)); im = np.roll(im, -s.cale, 0); y, x = np.nonzero(im[..., 3])
        return im[y.min():y.max() + 1, x.min():x.max() + 1].copy(), int(x.min()), int(y.min())
    def _ombres(s):
        TV, _, _, TP, _ = s._c; L = s.L; e1 = np.cross([0, 1, 0], L); e1 /= np.linalg.norm(e1); e2 = np.cross(L, e1)
        om = np.array([p['ombre'] and p['lum'] is None for p in s.P])[TP]; Q = TV[om]; s._z = O.Scene._raster((Q @ e1) + 600, (Q @ e2) + 450, Q @ L, 1200, 1200)


def lisse(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def feston(z0, z1, y, h, n):
    """Le bas d'un drapé : n creux entre z0 et z1."""
    P = []
    for k in range(n):
        for i in range(8): t = (k + i / 8) / n; P.append((z0 + (z1 - z0) * t, y - h * math.sin(math.pi * i / 8) ** .7))
    return P + [(z1, y)]


def drape(S, M, x0, x1, haut, bas, h, n, r='violet', frange=True):
    """Un drapé de velours tendu par des noeuds : les plis descendent du noeud et se courbent vers le creux."""
    pas = (x1 - x0) / n
    def plis(c):
        t = ((c.x - x0) / pas) % 1; k = (haut - c.y) / max(1, haut - bas + h); arc = np.sin(np.pi * t); c.v[:] = .36 + .30 * np.sin((k * 3.1 - arc * 1.15) * 2 * np.pi) * (.45 + .55 * arc) + .16 * (1 - t) - .12 * k
        b = bas - h * arc ** .7
        if frange: q = c.y < b + 4.6; c.r[q] = IDX['or']; c.v[q] = .42 + .3 * (np.mod(c.x, 3) < 1.6)[q] - .1 * t[q]; q = (c.y >= b + 4.6) & (c.y < b + 6); c.v[q] = .1
    S.aj(plaque([(x1, haut), (x0, haut)] + feston(x0, x1, bas, h, n), 0, 3, 1), M, r, motif=plis, grad=0)
    for k in range(n + 1): S.aj(tour([(4.6, 0), (4.6, 3.4), (2.6, 5), (.1, 5.6)], 12, 'z', lisse=60), M @ T(x0 + pas * k, haut - 3, 1.5), 'or', env=.3, b=.08)


def ampoules(S, M, x0, x1, y, n, phase, r=2.3):
    """Un rang d'ampoules de fête : une sur trois éclate, et ça court."""
    for k in range(n):
        on = (k + phase) % 3 == 0; S.aj(tour([(r, 0), (r, 1), (.1, 2.2)], 8, 'z', lisse=80), M @ T(x0 + (x1 - x0) * k / (n - 1), y), 'or' if on else 'violet', lum=.93 if on else .62 if (k + phase) % 3 == 1 else .42, fil=1.2, ombre=False)


def roue(S, M, R, ep, a):
    """Une roue énorme : crampons, flanc de métal noir, huit rayons violets, moyeu d'or à pointe."""
    S.aj(tour([(R * .80, -ep), (R * .95, -ep), (R * .97, -ep * .6), (R * .97, ep * .6), (R * .95, ep), (R * .80, ep)], 32, 'z', lisse=30, an=True), M, 'joint', b=.05, env=.12)
    for k in range(16): S.aj(bloc(-R * .10, R * .10, R * .90, R * 1.03, -ep * 1.04, ep * 1.04, 1.4), M @ T(rz=a + 22.5 * k), 'joint', b=.12, env=.1)
    S.aj(tour([(R * .82, 0), (R * .82, ep + 1.5), (R * .76, ep + 3), (R * .70, ep + 1), (R * .70, 0)], 32, 'z', an=True), M, 'or', env=.45, b=.03)
    S.aj(tour([(R * .71, 0), (R * .71, ep - 9), (.1, ep - 9)], 28, 'z'), M, 'noir', b=-.10)
    for k in range(8): S.aj(plaque([(-2.6, R * .18), (2.6, R * .18), (4.8, R * .72), (-4.8, R * .72)], ep - 10, ep - 1, 2), M @ T(rz=a + 45 * k), 'violet', env=.12, b=.10)
    S.aj(tour([(R * .30, ep - 9), (R * .30, ep + 2), (R * .24, ep + 4), (R * .13, ep + 6), (R * .09, ep + 13), (.1, ep + 24)], 16, 'z', lisse=30), M, 'or', env=.4, b=.05)
    for k in range(8): S.aj(tour([(2.0, 0), (2.0, 2), (1.2, 3)], 8, 'z'), M @ T(rz=a + 22.5 + 45 * k) @ T(0, R * .22, ep + 1), 'noir', b=.2)


ROUES = (-128, -8, 108); RR = 42
ORDRE = ['bras_l', 'ecran', 'guirlande_l', 'base', 'roues', 'ampoules', 'buste', 'tete', 'bras_p', 'guirlande', 'fx']


def base(S, dents=0):
    S.pc = 'base'; X = 64; m = PROF
    # le châssis noir, la coque et sa proue en éperon
    S.aj(bloc(-X + 8, X - 6, 22, 46, -176, 150, 3), None, 'joint', b=-.02, env=.2)
    S.aj(plaque([(-184, 48), (-184, 92), (-176, 100), (150, 100), (184, 93), (194, 84), (194, 50), (184, 38), (160, 38)], -X, X, 6), m, 'noir', env=.18, b=.02)
    f = FLANC @ T(0, 0, X); g = lambda z: -z
    # liserés d'or
    for y, h in ((96, 3.4), (50, 3)): S.aj(plaque([(g(150), y), (182, y), (182, y + h), (g(150), y + h)], -1, 3, 1), f, 'or', env=.4, b=.02)
    S.aj(plaque([(g(150), 96), (g(183), 89), (g(191), 81), (g(191), 52), (g(183), 42), (g(178), 45), (g(186), 54), (g(186), 79), (g(180), 85), (g(150), 91.4)][::-1], -1, 3.4, 1), f, 'or', env=.4, b=.03)
    S.aj(plaque([(g(148), 52), (182, 52), (182, 95), (g(148), 95)], -2, 1, 1), f, 'noir', b=-.05)
    # le grand bandeau : GLOIRE À KAEL
    S.aj(plaque([(g(142), 79), (g(136), 93), (176, 93), (176, 79)], 0, 3, 1.2), f, 'violet', b=-.10, env=.1)
    S.texte(pt(f, (-128, 90.4, 3)), 'GLOIRE À KAEL', (0, 0, -1), 'or', .82); S.texte(pt(f, (-23, 90.4, 3)), 'GLOIRE À KAEL', (0, 0, -1), 'or', .82); S.texte(pt(f, (82, 90.4, 3)), 'GLOIRE À KAEL', (0, 0, -1), 'or', .82)
    for z in (31, -75, -174): S.aj(plaque([(0, 3.4), (3.4, 0), (0, -3.4), (-3.4, 0)], 2, 4.5, 1), f @ T(-z, 86), 'argent', b=.2)
    drape(S, f @ T(0, 0, 2), g(146), 180, 79, 62, 15, 9)
    # la calandre : une gueule d'argent, des dents, deux phares violets
    q = T(0, 64, 194)
    S.aj(plaque([(-60, -20), (60, -20), (62, 18), (56, 22), (-56, 22), (-62, 18)], -4, 3, 2), q, 'joint', b=-.08, env=.2)
    for i in range(8):
        x = -47.2 + 13.5 * i; h = 17 + 4 * (i % 2)
        S.aj(plaque([(x - 6.4, 17), (x + 6.4, 17), (x + 3.4, 17 - h * .55), (x + .6, 17 - h - 3)], 2, 9, 2.6), q, 'argent', b=.16, env=.15)
        if i < 7: x += 6.8; S.aj(plaque([(x - 5.8, -19), (x + 5.8, -19), (x + .4, -19 + h * .8)], 2, 8, 2.4), q, 'argent', b=.08, env=.15)
    S.aj(plaque([(-63, 15), (63, 15), (66, 23), (58, 29), (0, 25), (-58, 29), (-66, 23)], 1, 14, 3), q, 'or', env=.42, b=.05); S.aj(plaque([(-63, -16), (63, -16), (58, -27), (-58, -27)], 1, 13, 3), q, 'or', env=.42, b=.02)
    for x in (-40, 40):                                    # les phares : deux yeux en amande sous une arcade
        k = 1 if x > 0 else -1
        S.aj(plaque([(x - 17 * k, 31), (x + 20 * k, 41), (x + 18 * k, 26), (x - 6 * k, 25)], 2, 13, 1.5), q, 'joint', env=.3, b=.1); S.aj(plaque([(x - 11 * k, 31), (x + 16 * k, 38), (x + 14 * k, 29), (x - 4 * k, 27.6)], 12, 15, 1), q, 'lum', lum=.68)
        S.aj(plaque([(x - 20 * k, 31), (x - 16 * k, 36), (x + 22 * k, 46), (x + 22 * k, 38.6)], 0, 16, 2), q, 'noir', env=.25, b=.12)
    # premier pont et deuxième étage
    S.aj(bloc(-X + 4, X - 4, 99, 103, -178, 144, 1.5), None, 'or', env=.35)
    S.aj(coque([(103, 54, 128, 10, 0, -26), (122, 54, 128, 10, 0, -26), (127, 50, 124, 10, 0, -26)]), None, 'noir', b=.06, env=.15)
    f2 = FLANC @ T(0, 0, 54); drape(S, f2, g(92), 144, 122, 113, 7, 12)
    S.aj(coque([(127, 47, 120, 10, 0, -26), (130, 47, 120, 10, 0, -26)]), None, 'or', env=.35, b=.03)
    # le socle du buste, à huit pans
    S.aj(tour([(56, 128), (56, 133), (50, 136), (48, 141), (52, 144), (52, 147), (44, 148)], 8, angle0=math.pi / 8, lisse=10), T(0, 0, 30), 'violet', b=-.04, env=.15)
    for y in (133, 145): S.aj(tour([(56.6 if y < 140 else 52.6, y - 2), (57 if y < 140 else 53, y), (56.6 if y < 140 else 52.6, y + 2)], 8, angle0=math.pi / 8), T(0, 0, 30), 'or', env=.4, b=.04)
    # tuyaux d'orgue crachant la vapeur, à l'arrière
    for i, (z, h) in enumerate(((-150, 44), (-163, 56), (-176, 36))):
        S.aj(tour([(5, 0), (5, h - 6), (7, h), (5.4, h), (4, h - 6)], 14, lisse=40), T(34 - i * 4, 100, z), 'argent', env=.6, b=-.02); S.aj(tour([(6, 0), (6.4, 3), (6, 6)], 14), T(34 - i * 4, 100 + h * .5, z), 'or', env=.4)


def roues(S, a, debris=0):
    """Les trois roues ; debris (0 à 1) : l'essieu casse, celle de devant se couche, les autres s'ouvrent."""
    S.pc = 'roues'
    for i, z in enumerate(ROUES):
        g = debris * (8, 14, 74)[i]; M = T(66 + debris * (4, 6, 30)[i], RR * math.cos(math.radians(g)) + 11 * math.sin(math.radians(g)), z + debris * (0, 0, 14)[i]) @ T(rz=g) @ FLANC
        roue(S, M, RR, 11, a)
    for z in ROUES: S.aj(bloc(-60, 0, 30, 52, z - 8, z + 8, 3), None, 'joint', b=-.1)


def guirlande(S, A, B, creux, n, ph, amp=3.0, pc='guirlande'):
    """Un fil de fanions tendu de A à B, qui balance."""
    S.pc = pc; A, B = np.array(A, float), np.array(B, float); f = lambda t: A + (B - A) * t + np.array([0, -creux * 4 * t * (1 - t), 0]) + np.array([.6, .35, 0]) * amp * math.sin(ph + t * 5) * math.sin(math.pi * t)
    S.aj(cable([f(t) for t in np.linspace(0, 1, 9)], .8, 5, 4), None, 'joint', b=.2, fil=1)
    for k in range(n):
        p = f((k + .5) / n); s = 8.5 * math.sin(ph + k * .9 + 1) ; M = S.vue(p, rz=s)
        c = ('violet', 'or', 'argent')[k % 3]
        S.aj(plaque([(-5.4, 0), (5.4, 0), (0, -13.5)], -.8, .8, .6), M, c, b=.06 + .06 * math.sin(ph + k), fil=1.2, ombre=False, motif=lambda c_: c_.v.__iadd__(-.18 * (c_.x > .5)))


def mat(S, x, z, h, ph, drapeau=1):
    """Un mât d'or à pointe d'argent et son oriflamme fendue."""
    M = T(x, 100, z); S.aj(tour([(3.4, 0), (3.4, 5), (1.7, 7), (1.7, h), (3, h + 1), (.1, h + 11)], 10, lisse=40), M, 'or', env=.4, b=.08)
    if not drapeau: return
    n = 7; g = lambda t, w: (3 + 40 * t, -w * (1 - .22 * t) - 1 + 2.6 * math.sin(ph + 1 - t * 4.4) * t)
    haut, bas = [g(k / n, 0) for k in range(n + 1)], [g(k / n, 24) for k in range(n + 1)]; m = (g(.72, 12))
    def onde(c): c.v += .16 * np.cos(ph + 1 - c.x / 40 * 4.4); q = np.hypot(c.x - 15, (c.y + 11) * 1.4) < 6.4; c.r[q] = IDX['or']; q = np.hypot((c.x - 15) * 2.4, c.y + 11) < 3.6; c.r[q] = IDX['noir']; c.v[q] = .1
    S.aj(plaque(haut + [m] + bas[::-1], -.8, .8, .5), S.vue((x, 100 + h - 2, z)), 'violet', motif=onde, grad=0, ombre=False)


# ----------------------------------------------------------------- l'écran
_K = {}
def kael_led():
    """Le visage de Kael tiré de son sprite, en niveaux de violet (mur de LED)."""
    if 'k' not in _K:
        t = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'js', 'render', 'hd', 'donnees', 'kael.js'), encoding='utf8').read()
        d = json.loads(re.search(r'export const \w+ = (\{.*?\});\n', t, re.S).group(1)); b, f = d['boite'], d['images']['attente'][0]; G = np.full((b['h'], b['l']), -1.)
        for y, r in enumerate(f['l']):
            for x, c in enumerate(r):
                if c != '.': h = d['pal'][c]; G[y + f['y'], x + f['x']] = (.3 * int(h[1:3], 16) + .59 * int(h[3:5], 16) + .11 * int(h[5:7], 16)) / 255
        _K['k'] = G; _K['o'] = (b['ox'], b['oy'])
    return _K['k'], _K['o']


def image_ecran(mode, k):
    """Ce que montre l'écran : une grille 74 x 48 de (rampe, valeur). mode : kael, mot, oeil, alerte, neige, mort."""
    L, H = 74, 48; V = np.full((H, L), .14); R = np.full((H, L), IDX['violet']); yy, xx = np.mgrid[0:H, 0:L]
    if mode in ('kael', 'alerte'):
        G, (ox, oy) = kael_led(); x0, y0 = ox + 48 + 47 - 37 // 2 - 0, oy + 100 + 2; Z = G[y0:y0 + 48, x0 - 19 + 18 - 18:x0 - 19 + 18 - 18 + 74]
        Z = np.pad(Z, ((0, H - Z.shape[0]), (0, L - Z.shape[1])), constant_values=-1); r = np.hypot(xx - 37, yy - 22); V = np.where(Z >= 0, .16 + .84 * Z, .10 + .16 * (np.mod(np.degrees(np.arctan2(yy - 22, xx - 37)) + k * 5, 30) < 15) * (r > 12))
        if mode == 'alerte': R[:] = IDX['rose']
    if mode == 'mot':
        for j, w in enumerate(('UN SEUL', 'MONDE')):
            m = np.kron(mot(w), np.ones((2, 1))).astype(bool) if False else mot(w); m = np.repeat(np.repeat(m, 2, 0), 1, 1); y, x = 6 + 20 * j, 29 + (40 - m.shape[1]) // 2; V[y:y + 14, x:x + m.shape[1]][m] = 1.0; R[y:y + 14, x:x + m.shape[1]][m] = IDX['or']
        V[(yy == 2) | (yy == H - 3)] = .5; q = ((yy == 2) | (yy == H - 3)) & (np.mod(xx + k * 3, 12) < 6); V[q] = .95
    if mode == 'oeil':
        o = (0.25, .6, 1, 1, .9)[min(k, 4)]; e = np.abs(yy - 24) - 17 * o * np.sqrt(np.clip(1 - ((xx - 37) / 33.) ** 2, 0, 1)); r = np.hypot(xx - 37, yy - 24); d = e < 0; V[d] = .92; R[d] = IDX['violet']
        q = d & (r < 14); V[q] = (.75 - .5 * (r / 14))[q]; q = d & (r < 14) & (np.mod(np.degrees(np.arctan2(yy - 24, xx - 37)) + k * 9, 20) < 7) & (r > 6); V[q] = .9; q = d & (np.hypot((xx - 37) * 2.2, yy - 24) < 11); V[q] = 0; q = (np.abs(e) < 1.6); V[q] = .7
        for a in range(-3, 4): q = (np.abs(xx - 37 - a * 9 - (24 - yy) * a * .12) < 1) & (yy < 8 + abs(a)) & (yy > 1); V[q] = .7
    if mode == 'neige': g = np.random.default_rng(k); V = .1 + .85 * g.random((H, L)) * (np.mod(yy + k * 7, 16) > 2); R[g.random((H, L)) < .1] = IDX['rose']
    if mode == 'mort': V[:] = .05; V[(np.mod(xx + yy, 23) < 2) & (yy > 20)] = .16
    if mode != 'mort': V = V - .10 * (yy % 2)
    return R, np.clip(V, 0, .99)


EC = (4, 128, -92)                                      # pied de l'écran
def ecran(S, mode='kael', k=0, penche=0):
    S.pc = 'ecran'; M = T(*EC, ry=-YAW - 20) @ T(rz=penche); w, h0, h = 82, 16, 106                 # le panneau se tourne vers nous
    for x in (-52, 52): S.aj(bloc(x - 6, x + 6, -2, h0 + 8, -9, 3, 2), M, 'joint', env=.3, b=.05)
    S.aj(plaque([(-w, h0 + 5), (-w + 5, h0), (w - 5, h0), (w, h0 + 5), (w, h0 + h - 12), (w - 12, h0 + h), (-w + 12, h0 + h), (-w, h0 + h - 12)], -12, 3, 3), M, 'noir', env=.2, b=.04)
    S.aj(plaque([(-w + 4, h0 + 4), (w - 4, h0 + 4), (w - 4, h0 + h - 5), (-w + 4, h0 + h - 5)], 2, 4.4, 1.2), M, 'or', env=.45, b=.0)
    R, V = image_ecran(mode, k); x0, x1, y0, y1 = -74, 74, h0 + 5, h0 + h - 5
    def led(c):
        i = np.clip(((c.x - x0) / 2).astype(int), 0, 73); j = np.clip(((y1 - c.y) / 2).astype(int), 0, 47); c.r[:] = R[j, i]; c.v[:] = V[j, i]; c.f[:] = True
        if mode == 'mort':
            for a, b, e in ((.8, 10, -20), (-1.6, 40, 30), (.2, 60, 8)): q = np.abs(c.y - b - a * (c.x - e)) < 1.1; c.r[q] = IDX['argent']; c.v[q] = .5
        else: q = np.abs(c.x + c.y * .8 - 40) < 5; c.v[q] = np.minimum(c.v[q] + .10, .99)
    S.aj(plaque([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], 3, 5, .4), M, 'violet', lum=.5, motif=led, grad=0, ar=0)
    # le fronton : deux ailes-lames d'or et une pointe, comme une couronne
    for s in (-1, 1):
        for i, (x, L, a) in enumerate(((16, 34, 12), (34, 28, 26), (52, 22, 40))): S.aj(plaque([(-5, 0), (5, 0), (2.4, L * .6), (0, L), (-3.4, L * .55)], -3, 2, 1.6), M @ T(s * x, h0 + h - 3, -2) @ T(rz=-s * a), 'violet' if i % 2 else 'or', env=.3, b=.05)
    S.aj(plaque([(-9, 0), (9, 0), (6, 20), (0, 46), (-6, 20)], -3, 4, 3), M @ T(0, h0 + h - 5, -1), 'argent', env=.35, b=.05); S.aj(plaque([(0, 5), (4.4, 13), (0, 23), (-4.4, 13)], 3, 6, 1.4), M @ T(0, h0 + h - 5, 0), 'lum', lum=.62)
    # les colonnes de haut-parleurs
    for s in (-1, 1):
        S.aj(plaque([(-11, h0 - 10), (11, h0 - 10), (11, h0 + 68), (6, h0 + 74), (-6, h0 + 74), (-11, h0 + 68)], -12, 7, 2.5), M @ T(s * (w + 8)), 'noir', b=.08, env=.12)
        for y in (h0 + 6, h0 + 29, h0 + 52):
            m = M @ T(s * (w + 8), y, 7); S.aj(tour([(9, 0), (9, 2), (7.6, 3), (7.2, 1)], 18, 'z', an=True), m, 'or', env=.4); S.aj(tour([(7.4, 0), (3, -1.6), (3, .8), (.1, 1.6)], 16, 'z', lisse=50), m, 'joint', b=.14, env=.2)


# ------------------------------------------------------------------ le buste
BU = (0, 146, 30); TOURNE = 26                          # il se tourne vers nous : 3/4, face à gauche
def repere(lean, tor, bx=0, by=0): return T(BU[0], BU[1] + by, BU[2] + bx, ry=TOURNE + tor) @ T(rx=lean)


def buste(S, B, coeur=.62, casse=0):
    S.pc = 'buste'
    # la taille annelée, puis la redingote noire de Kael sculptée en grandes plaques
    for y in (0, 7, 14): S.aj(tour([(29, y), (32, y + 1.5), (32, y + 5), (29, y + 6.5)], 20, lisse=30), B, 'joint', env=.35, b=.05)
    S.aj(coque([(18, 32, 25, 9, 0, 0), (34, 42, 30, 11, 0, 2), (58, 58, 35, 13, 0, 3), (78, 62, 33, 13, 0, 0), (90, 46, 27, 11, 0, -3), (95, 26, 20, 8, 0, -4)]), B, 'noir', env=.22, b=-.10)
    for s in (-1, 1):
        S.aj(plaque([(3, 22), (30, 27), (45, 52), (50, 78), (34, 90), (12, 84), (4, 66)], 0, 8, 4), B @ T(0, 0, 36, rx=-3) @ T(ry=s * 11) @ np.diag([s, 1, 1, 1.]), 'noir', env=.25, b=-.02, l=[[(8, 30, 8), (16, 50, 8), (14, 76, 8)]])
        S.aj(plaque([(2, 20), (7, 21), (9, 62), (17, 88), (11, 90), (3, 66)], 6, 11, 1.8), B @ T(0, 0, 36, rx=-3) @ T(ry=s * 11) @ np.diag([s, 1, 1, 1.]), 'or', env=.45, b=.03)
        # les côtes de métal, une nervure violette entre elles
        for i in range(3): S.aj(plaque([(14, 27 + i * 8.5), (33 + i * 4, 30 + i * 8.5), (34 + i * 4, 33.4 + i * 8.5), (14, 30.6 + i * 8.5)], 7, 10, 1), B @ T(0, 0, 36, rx=-3) @ T(ry=s * 11) @ np.diag([s, 1, 1, 1.]), 'violet', env=.1, b=-.12)
        # le col haut qui encadre le visage, doublé de violet
        S.aj(plaque([(20, 82), (50, 84), (60, 112), (52, 136), (40, 118), (26, 100)], -3, 3, 2), B @ T(0, 0, -6, ry=s * -26) @ np.diag([s, 1, 1, 1.]), 'violet', b=-.05, env=.1); S.aj(plaque([(47, 84), (51, 84), (62, 112), (53, 139), (50, 134), (57, 112)], -4, 5, 1.6), B @ T(0, 0, -6, ry=s * -26) @ np.diag([s, 1, 1, 1.]), 'or', env=.45, b=.05)
        # l'épaulière : trois lames étagées et des pointes d'argent
        E = B @ T(s * 66, 76, 0)
        for i, (r, y) in enumerate(((27, -8), (24, 1), (19, 9))): S.aj(tour([(r, y - 7), (r + 1.5, y - 3), (r - 2, y + 6), (r - 9, y + 11), (.1, y + 13)], 14, lisse=26), E @ T(rz=-s * 18), 'noir' if i != 1 else 'violet', env=.28, b=.05)
        S.aj(tour([(28.6, -16), (29.4, -13), (28.6, -10)], 14), E @ T(rz=-s * 18), 'or', env=.45, b=.05)
        for a, L in ((-34, 26), (0, 34), (34, 24)): S.aj(tour([(5, 0), (3.6, L * .4), (.2, L)], 8, lisse=50), E @ T(rz=-s * 18) @ T(rx=a) @ T(0, 15, 0), 'argent', env=.4, b=.02)
    # le coeur : un oeil violet dans une monture d'or
    m = B @ T(0, 66, 44); S.aj(tour([(13, -3), (13, 3), (10, 5), (9, 2)], 8, 'z', lisse=10, angle0=math.pi / 8), m, 'or', env=.45, b=.05)
    def oeil(c): d = np.hypot(c.x, c.y); c.v[:] = np.clip(coeur + .3 - d * .06, 0, .99); q = (np.hypot(c.x * 2.6, c.y) < 6.4); c.v[q] = .05
    S.aj(tour([(9.4, 0), (9.4, 3), (.1, 5.4)], 16, 'z', lisse=60), m, 'lum', lum=.6, motif=oeil)


def visage(n=46):
    """Le visage de marbre de Kael : un masque tiré d'un ovale, creusé et bosselé (arcade, nez, pommettes, lèvres, menton)."""
    V, F = [], []; G = lambda x, y, x0, y0, a, b: np.exp(-((x - x0) / a) ** 2 - ((y - y0) / b) ** 2)
    for j in range(n + 1):
        y = -33 + 66 * j / n; t = y / 33
        l = 22.5 * (1 - max(0, t) ** 3.2 * .45) * (1 if y > -6 else 1 - .40 * ((-6 - y) / 27) ** 1.55)                           # largeur : mâchoire carrée
        for i in range(n + 1):
            a = -1 + 2 * i / n; x = l * math.sin(a * math.pi / 2); ax = abs(x)
            z = 22 * math.sqrt(max(0, 1 - (a * .985) ** 2)) ** .82 * (1 - .10 * max(0, -t) ** 2 - .30 * max(0, t) ** 3)
            z += 3.6 * G(ax, y, 9, 9.5, 9, 3.0) - 5.4 * G(ax, y, 9.5, 3.4, 5.4, 3.4) + 1.5 * G(ax, y, 9.5, 3.0, 3.4, 1.8)         # arcade, orbite, paupière
            z += 9.6 * G(x, y, 0, -5.4, 2.9, 3.4) + 6.4 * G(x, y, 0, 1, 2.3, 6.0) + 2.2 * G(ax, y, 3.6, -6.6, 1.8, 1.8) - 1.6 * G(ax, y, 3.4, -9.4, 3, 1.2)       # nez
            z += 3.0 * G(ax, y, 14, -3.6, 4.6, 3.4) - 3.6 * G(ax, y, 13, -13, 4.6, 6)                                              # pommette, joue creuse
            z += 2.6 * G(x, y, 0, -14.4, 6.4, 1.5) + 2.6 * G(x, y, 0, -18.0, 5.2, 1.7) - 1.9 * G(x, y, 0, -16.1, 7.4, .8) - 1.6 * G(x, y, 0, -21.4, 5, 1.6) + 3.6 * G(x, y, 0, -27, 6, 3.6)      # lèvres, menton
            V.append((x, y, z))
    for j in range(n):
        for i in range(n): k = j * (n + 1) + i; F.append((k, k + 1, k + n + 2, k + n + 1))
    f = Forme(V, F, 75)
    c = np.array(f.V)[f.F[len(f.F) // 2][0]]; a, b, d = (f.V[q] for q in f.F[len(f.F) // 2][:3])
    if np.cross(b - a, d - a)[2] < 0: f.F = [q[::-1] for q in f.F]
    return f


VIS = None
TE = (0, 100, 0)                                        # le cou, dans le repère du buste
def tete(S, B, hoche=0, yeux=.5, bouche=0, casse=0, tourne=0, meche=0.0, poil=1.0):
    """La tête : visage, chevelure en grandes mèches, couronne qui a fondu et coule sur le front."""
    global VIS
    S.pc = 'tete'; VIS = VIS or visage(); N = B @ T(*TE)
    if isinstance(tourne, tuple): N, tourne = tourne
    S.aj(coque([(-8, 15, 14, 6), (6, 14, 13, 6), (22, 13, 13, 6)]), N, 'joint', env=.3, b=.05)
    for y in (0, 8): S.aj(tour([(16, y - 2), (17.4, y), (16, y + 2)], 16), N, 'or', env=.4)
    M = N @ T(0, 46, 3) @ T(rx=hoche, ry=tourne)
    def peau(c):
        x, y = c.x, c.y; ax = np.abs(x); jour = c.v.copy()
        c.v[:] = np.clip(.5 + 1.35 * (jour - .55), .10, .93)
        # sourcils droits et durs, yeux sans pupille qui brûlent, cernes d'ombre
        q = (np.abs(y - 9.4 - (ax - 9) * .20) < 1.5) & (ax > 3.4) & (ax < 17); c.r[q] = IDX['argent']; c.v[q] = .14
        q = (np.abs(y - 3.4 - (ax - 9.5) * .10) < 4.0 - .1 * (ax - 9.5) ** 2) & (np.abs(ax - 9.5) < 7); c.v[q] = np.minimum(c.v[q], .08)
        q = (np.abs(y - 3.4 - (ax - 9.5) * .16) < 2.3 - .075 * (ax - 9.5) ** 2) & (np.abs(ax - 9.5) < 5.4); c.r[q] = IDX['lum']; c.v[q] = np.clip(yeux + .34 - .075 * np.abs(ax - 9.5)[q], .05, .99); c.f[q] = True
        # la bouche fermée ; une couture de pantin de chaque côté du menton
        q = (np.abs(y + 16.1 - ax * .05) < .8 + bouche) & (ax < 8.4); c.v[q] = .10
        q = (np.abs(ax - 9.4) < .8) & (y < -15) & (y > -31); c.v[q] = .16; q = (np.abs(ax - 8.4) < .5) & (y < -15) & (y > -31); c.v[q] += .1
        # la fêlure violette, du front à la joue
        ch = [(7, 31), (11, 23), (7.5, 17), (12.5, 9), (11, 1), (15, -6), (12.5, -14), (14.5, -20)]
        ch2 = [(-4, 29), (-8, 24), (-6, 19)] if casse < 1 else [(-4, 30), (-9, 20), (-5, 8), (-13, 0), (-9, -10), (-12, -24)]
        for P in (ch, ch2):
            for (xa, ya), (xb, yb) in zip(P, P[1:]):
                L = math.hypot(xb - xa, yb - ya); t = np.clip(((x - xa) * (xb - xa) + (y - ya) * (yb - ya)) / L ** 2, 0, 1); d = np.hypot(x - xa - t * (xb - xa), y - ya - t * (yb - ya)); q = d < 1.7; c.v[q] = np.minimum(c.v[q], .16); q = d < .85; c.r[q] = IDX['lum']; c.v[q] = min(.9, .10 + yeux * .7); c.f[q] = True
    S.jour = .30; S.aj(VIS, M, 'marbre', motif=peau, grad=.12, ar=0); S.jour = 0
    S.aj(tour([(20, -10), (24, 4), (24, 20), (18, 33), (.1, 38)], 20, lisse=60), M @ T(0, 0, -6), 'argent', b=-.22, env=.2, ar=0)        # le crâne
    # la chevelure : des mèches larges, raie au milieu, qui tombent devant les épaules et dans le dos
    for s in (-1, 1):
        for i in range(8):                                 # derrière et sur les côtés
            u = i / 7; x = s * (10 + 15 * u); z = -4 - 14 * u; L = (74 + 16 * (i % 3)) * poil; w = meche * (1 + .4 * i)
            S.aj(cable([(s * 3, 36, 2 - 4 * u), (x * .95, 30 - 4 * u, z + 6), (s * (25 + 3 * u), 4, z), (s * (27 + 5 * u) + w * .4, -26 * min(1, poil * 1.4), z - 1), (s * (24 + 10 * u) + w, -L * .75, z + 2), (s * (30 + 11 * u) + w * 1.6, -L, z)], [3, 5.6, 6.6, 6.4, 4.8, .5], 8, 4, plat=.62), M, 'argent', env=.42, b=(.06, -.12, 0)[i % 3], grad=0)
        for i, (x1, x2, L, zz) in enumerate(((19, 23.4, 50, 16), (22.6, 27, 78, 17), (25.6, 33, 100, 13), (27, 40, 88, 6))):          # devant, le long des joues
            w = meche * (1.2 + .3 * i); L *= poil
            S.aj(cable([(s * 1.5, 35, 9), (s * 11, 30, 15 - i), (s * x1, 13, zz), (s * x2, -14, zz - 1), (s * (x2 - 1) + w, -L * .66, zz + 8 + 5 * i), (s * (x2 + 4) + w * 1.5, -L, zz + 10 + 7 * i)], [2, 4.2, 5, 5, 4, .4], 8, 4, plat=.6), M, 'argent', env=.38, b=(.12, -.04, .10, -.06)[i], grad=0)
    # la couronne : un bandeau d'argent, des pointes en crocs, et le métal qui a coulé
    ann = [(23.5 * math.sin(a), 24 + 3 * math.cos(a), 21.5 * math.cos(a) - 3) for a in np.linspace(-2.2, 2.2, 13)]
    S.aj(cable(ann, 3.6, 8, 3, plat=.7), M, 'argent', env=.6, b=.06)
    for a, L, q in ((-78, 30, -20), (-46, 40, -9), (-16, 26, -3), (16, 30, 4), (46, 46, 10), (78, 34, 22)):
        r = math.radians(a); p = (23 * math.sin(r), 26, 21 * math.cos(r) - 3); o = (math.sin(r), math.cos(r))
        S.aj(cable([p, (p[0] + o[0] * 7, 26 + L * .42, p[2] + o[1] * 5), (p[0] + o[0] * 6 - q * .1, 26 + L * .78, p[2] + o[1] * 3), (p[0] + o[0] * 1.0 - q * .45, 26 + L, p[2] - 1)], [5, 4.2, 2.6, .3], 8, 5), M, 'argent', env=.55, b=.03)
    for x, L in ((-15, 9), (-5, 15), (4, 7), (13, 12)): z = 21 * math.sqrt(1 - (x / 26) ** 2) + .5; S.aj(cable([(x, 25, z - 1), (x, 25 - L * .5, z + 1.4), (x, 25 - L, z + 1.4)], [2.6, 1.7, 2.3], 7, 3), M, 'argent', env=.6, b=.10)
    S.aj(plaque([(0, -6), (4.4, 0), (0, 9), (-4.4, 0)], 0, 4, 1.8), M @ T(0, 26, 21.5), 'lum', lum=.42 + .4 * yeux)


# -------------------------------------------------------------- les canons
LC = 92
def bras(S, nom, ep, co, di, recul=0, feu=0):
    """Un bras-canon à confettis. ep : épaule (monde) ; co : coude et di : visée, dans le repère de l'écran (x, y, z vers nous)."""
    S.pc = nom; ep = np.array(ep, float); E = ep + S.Ri @ np.array(co, float); d = np.array(di, float); d /= np.linalg.norm(d); Q = E + S.Ri @ (d * LC)
    f = S.Ri @ np.array([0, .35, 1.]); Mh = seg(ep, E, f); L = dist(ep, E)
    S.aj(tour([(12, -13), (15, -10), (15, 10), (12, 13)], 16, 'x'), Mh, 'joint', env=.35, b=.05)
    S.aj(coque([(-4, 11, 11, 4), (-L * .3, 15, 15, 5), (-L * .75, 14, 14, 5), (-L, 10, 10, 4)]), Mh, 'noir', env=.25, b=.06); S.aj(coque([(-L * .42, 16.4, 16.4, 5), (-L * .58, 16.4, 16.4, 5)]), Mh, 'or', env=.45)
    S.aj(tour([(.1, -17), (12, -15), (17, -6), (17, 6), (12, 15), (.1, 17)], 18, 'x', lisse=45), T(*E) @ T(ry=TOURNE), 'violet', env=.25, b=.02); S.aj(tour([(17.6, -2.6), (18.4, 0), (17.6, 2.6)], 18, 'x'), T(*E) @ T(ry=TOURNE), 'or', env=.4)
    Mc = seg(E, Q, f) @ T(0, recul, 0)
    def spirale(c):
        a = np.arctan2(c.z, c.x) / (2 * np.pi); k = np.mod(a * 2 + c.y / 24, 1) < .5; c.r[k] = IDX['noir']; c.v[k] -= .02
        e = np.mod(a * 2 + c.y / 24, .5); q = e < .045; c.r[q] = IDX['or']; c.v[q] += .12
    S.aj(tour([(9, 18), (15, 12), (19, 2), (19, -14)], 22, lisse=40), Mc, 'noir', env=.3, b=.05)
    S.aj(tour([(17, -12), (17, -40), (18.5, -58), (23, -72)], 26, lisse=40), Mc, 'violet', env=.18, b=.05, motif=spirale)
    for y, r in ((-13, 20.6), (-40, 19.4)): S.aj(tour([(r - 1.6, y + 4), (r, y + 2.6), (r, y - 2.6), (r - 1.6, y - 4)], 24), Mc, 'or', env=.5, b=.04)
    def ame(c):
        d = np.hypot(c.x, c.z); c.r[:] = IDX['joint']; c.v[:] = .10; g = (np.floor(c.x / 4.6).astype(int) * 7919 + np.floor(c.z / 3.6).astype(int) * 104729) % 9973
        for j, r in enumerate(('or', 'rose', 'argent', 'violet')): q = (g % 7 == j) & (d < 20); c.r[q] = IDX[r]; c.v[q] = .72
        if feu: q = d < 21; c.r[q] = IDX['feu']; c.v[q] = np.clip(1.15 - d[q] / 22, 0, .99)
        c.f[:] = True
    S.aj(tour([(22, -70), (28, -80), (31, -90), (29, -93), (25, -92), (23, -84)], 28, lisse=36), Mc, 'or', env=.5, b=.05)
    S.aj(tour([(24, -85), (24, -87), (.1, -87)], 26), Mc, 'joint', motif=ame, grad=0, ar=0)
    for k in range(8): S.aj(plaque([(-5, 0), (5, 0), (3, 9), (0, 15), (-3, 9)], -1.4, 1.4, 1), Mc @ T(ry=45 * k) @ T(0, -91, 28) @ T(rx=180 - 24), 'argent' if k % 2 else 'violet', env=.25, b=.08)
    piston_ = [(0, 6, 19), (0, -26, 20)]; S.aj(cable([(-8, 14, 14), (-13, 0, 19), (-12, -20, 18)], 2.2, 6, 3), Mc, 'joint', b=.2, env=.3)
    c = ep * 0; bouche = Mc @ np.array([0, -94, 0, 1.]); return bouche[:3]


REPOS_L = ((-40, -22, 20), (-.90, .16, .30)); REPOS_P = ((16, -44, 40), (-.93, -.10, .42))
POSE = dict(lean=2, tor=0, bx=0, by=0, hoche=4, tourne=0, yeux=.24, meche=0.0, coeur=.45, bl=REPOS_L, bp=REPOS_P, rl=0, rp=0, fl=0, fp=0, roue=0, amp=0, gu=0.0, ecran=('kael', 0), penche=0, bouche=0, casse=0, chute=None, debris=0, poil=1.0)


def construire(p=None):
    q = dict(POSE); q.update(p or {}); S = Scene(); B = repere(q['lean'], q['tor'], q['bx'], q['by'])
    ecran(S, *q['ecran'], q['penche']); base(S); roues(S, q['roue'], q['debris']); S.pc = 'ampoules'
    f = FLANC @ T(0, 0, 66); ampoules(S, f, -140, 178, 98, 40, q['amp']); f2 = FLANC @ T(0, 0, 55); ampoules(S, f2, -90, 142, 127.6, 30, q['amp'] + 1, 2.0)
    N = B @ T(*TE)
    if q['chute']:                                         # la tête arrachée : (dx, dy, dz) à l'écran depuis le cou, puis sa bascule
        dx, dy, dz, ro = q['chute']; N[:3, 3] += S.Ri @ np.array([dx, dy, dz], float); c = N @ np.array([0, 40, 0, 1.]); K = np.eye(4); K[:3, :3] = S.Ri @ rot(0, 0, ro) @ S.R; D = T(*c[:3]) @ K @ T(*-c[:3]); N = D @ N
    buste(S, B, q['coeur']); tete(S, B, q['hoche'], q['yeux'], q['bouche'], q['casse'], (N, q['tourne']), q['meche'], q['poil']); i = {'cou': N[:3, 3].copy()}
    i['epl'], i['epp'] = pt(B, (-70, 72, 0)), pt(B, (70, 72, 0))
    i['canon1'] = bras(S, 'bras_p', i['epp'], *q['bp'], q['rp'], q['fp']); i['canon2'] = bras(S, 'bras_l', i['epl'], *q['bl'], q['rl'], q['fl'])
    i['yeux'] = pt(N @ T(0, 46, 3) @ T(rx=q['hoche'], ry=q['tourne']), (0, 3.4, 24)); i['ecran'] = pt(T(*EC, ry=-YAW - 20) @ T(rz=q['penche']), (0, 69, 6))
    e = T(*EC, ry=-YAW - 20) @ T(rz=q['penche'])
    guirlande(S, pt(e, (-70, 118, 0)), (-46, 182, 140), 20, 10, q['gu'], pc='guirlande_l'); mat(S, -46, 140, 84, q['gu'], 0)
    guirlande(S, (54, 172, 138), (54, 196, -172), 26, 15, q['gu'] + 2); mat(S, 54, 138, 74, q['gu'] + 1, 0); mat(S, 54, -172, 98, q['gu'] + 2)
    return S, i


if __name__ == '__main__':
    import time; t = time.time(); S, i = construire(); im = S.peindre(); print('cale', S.cale, 'boite', im.getbbox(), '%.1f s' % (time.time() - t)); z = int(sys.argv[2]) if len(sys.argv) > 2 else 2
    f = Image.new('RGBA', im.size, (58, 66, 58, 255)); f.alpha_composite(im); b = im.getbbox(); f = f.crop((b[0] - 8, b[1] - 8, b[2] + 8, b[3] + 8)); f.resize((f.width * z, f.height * z), 0).save(sys.argv[1])
