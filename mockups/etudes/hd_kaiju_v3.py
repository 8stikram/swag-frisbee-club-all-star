# -*- coding: utf-8 -*-
# LE KAIJU DE KAEL, v3 (ch. 10) : la v2 validée + les boss absents, et le dessin
# rangé en PIÈCES complètes (les parties cachées sont peintes) pour l'animer.
#   py hd_kaiju_v3.py [sortie.png]      l'animation : export_kaiju_v3.py
# Le moteur (première moitié) peint comme à la main :
#   1. une carte de LUMIÈRE des grandes masses, posée à la main (G) ;
#   2. chaque pièce se pose par-dessus la précédente avec son ombre portée ;
#   3. les muscles sont des fuseaux dans la pièce, jamais des boules isolées ;
#   4. tout finit en rampes de 8 tons, bandes nettoyées, sans tramage.
import os, sys, math
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
from scipy.spatial import cKDTree

W, H, SOL = 640, 460, 448
YY, XX = np.mgrid[0:H, 0:W].astype(float)
LUM = np.array([-.56, -.60, .57]); LUM /= np.linalg.norm(LUM)

RAMPES = {
    'peau':   '07060d 100f1c 1b1a2c 292a40 3b3f58 545b76 767f9a a2abc0',
    'cheveu': '12121f 262840 424868 697193 969ebd c0c6dd e1e5f3 ffffff',
    'noir':   '040308 0a0812 13111e 1e1b2e 2d2a42 443f5e 655f84 9590b4',
    'acier':  '0a0a14 181a28 2c3044 464c64 6a728c 969eb6 c8d0e0 ffffff',
    'rouge':  '12030c 2a0616 4c0c20 7a1428 ac2030 dc343c ff6c64 ffc8b8',
    'os':     '1a1420 3a2e3c 5e4e56 8a7874 b4a494 dacdb4 f6eed8',
    'or':     '241408 4c2c12 84561c bc8a2c ecc254 fff0a8',
    'braise': '2c0c18 5c1c1c 9c3a1c d8682c f8a050 ffd890',
    'croco':  '0a0e16 141e22 20322e 30493a 486648 6a8a58 98ae74 ccd8a0',
    'rose':   '1c0614 3c0e28 641c3e 92345a c05c80 e898ac',
    'violet': '0c0418 1e0a3a 3a1462 5a20b0 8940e5 b884f0 e0c4ff ffffff',
    'glace':  '232640 4a5a8c 7898c8 b8dcf0 f0ffff',
    'film':   '0c0c0c 34342f 6c6c64 a8a89e dcdcd0 f8f8ee',
    'toile':  '0c0b14 191822 2a2934 41404c 5e5c68 807e88 a8a5ac d0ccd0',
}
NOMS = list(RAMPES)
COUL = {k: [tuple(int(c[i:i + 2], 16) for i in (0, 2, 4)) for c in v.split()] for k, v in RAMPES.items()}


# ------------------------------------------------------------------ courbes
def ouvert(pts, n=14):
    P = [np.array(p[:2], float) for p in pts]
    P = [2 * P[0] - P[1]] + P + [2 * P[-1] - P[-2]]
    out = []
    for i in range(1, len(P) - 2):
        a, b, c, d = P[i - 1:i + 3]
        for k in range(n):
            t = k / n
            out.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    out.append(P[-2]); return np.array(out)


def ferme(pts, n=8):
    """Contour lissé ; un point (x, y, 1) reste un angle vif."""
    m = len(pts); out = []
    P = [np.array(p[:2], float) for p in pts]; vif = [len(p) > 2 for p in pts]
    for i in range(m):
        b, c = P[i], P[(i + 1) % m]
        a = 2 * b - c if vif[i] else P[i - 1]
        d = 2 * c - b if vif[(i + 1) % m] else P[(i + 2) % m]
        for k in range(n):
            t = k / n
            out.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.array(out)


def remplir(P):
    k = 4; im = Image.new('L', (W * k, H * k), 0)
    ImageDraw.Draw(im).polygon([((x + .5) * k, (y + .5) * k) for x, y in P], fill=255)
    return np.asarray(im.resize((W, H), Image.BOX)) > 127


def forme(pts, n=8): return remplir(ferme(pts, n))
def angles(pts): return remplir(np.array([p[:2] for p in pts], float))


class Ruban:
    """Une bande à largeur variable : masque, u (travers, -1..1), t (long, 0..1), d."""
    def __init__(self, pts, larg, lisse=True, marge=2):
        C = ouvert(pts) if lisse else np.array(pts, float)
        s = np.r_[0, np.cumsum(np.hypot(*np.diff(C, axis=0).T))]
        n = max(4, int(s[-1] * 3)); q = np.linspace(0, s[-1], n)
        C = np.c_[np.interp(q, s, C[:, 0]), np.interp(q, s, C[:, 1])]
        T = np.gradient(C, axis=0); T /= np.maximum(np.hypot(*T.T), 1e-6)[:, None]
        self.C, self.T, self.L = C, T, s[-1]
        lt = np.linspace(0, 1, len(larg)); m = max(larg) + marge
        x0, y0 = np.maximum(np.floor(C.min(0) - m), 0).astype(int)
        x1, y1 = np.ceil(C.max(0) + m).astype(int) + 1
        x1, y1 = min(x1, W), min(y1, H)
        self.d = np.full((H, W), 1e3); self.t = np.zeros((H, W)); self.u = np.full((H, W), 9.)
        self.w = np.ones((H, W))
        if x1 > x0 and y1 > y0:
            g = np.c_[XX[y0:y1, x0:x1].ravel(), YY[y0:y1, x0:x1].ravel()]
            d, i = cKDTree(C).query(g); f = (y1 - y0, x1 - x0)
            t = i / (n - 1); v = g - C[i]
            c = T[i, 0] * v[:, 1] - T[i, 1] * v[:, 0]
            w = np.maximum(np.interp(t, lt, larg), .01)
            sl = (slice(y0, y1), slice(x0, x1))
            self.d[sl] = d.reshape(f); self.t[sl] = t.reshape(f); self.w[sl] = w.reshape(f)
            self.u[sl] = (np.sign(c) * d / w).reshape(f)
        self.m = np.abs(self.u) <= 1

    def dome(self, k=1.0): return self.w * k * np.sqrt(np.clip(1 - self.u ** 2, 0, 1)) * self.m


def boite(m, g=8):
    y, x = np.nonzero(m)
    if not len(y): return (slice(0, 1), slice(0, 1))
    return (slice(max(y.min() - g, 0), y.max() + g + 1), slice(max(x.min() - g, 0), x.max() + g + 1))


def gonfle(m, R, k=1.0):
    """Volume d'un masque : arrondi sur R pixels au bord, plat au centre."""
    o = np.zeros((H, W)); b = boite(m); q = m[b]
    d = np.minimum(ndi.distance_transform_edt(np.pad(q, 1))[1:-1, 1:-1], R) / R
    o[b] = ndi.gaussian_filter(R * k * np.sqrt(1 - (1 - d) ** 2), 1.1) * q; return o


def eclaire(h, m, flou=.8):
    """-1..1 autour de 0 pour une surface de face : + vers la lumière, - à l'opposé."""
    o = np.zeros((H, W)); b = boite(m)
    g = ndi.gaussian_filter(np.where(m[b], h[b], 0), flou)
    if min(g.shape) < 2: return o
    gy, gx = np.gradient(g); n = np.sqrt(gx * gx + gy * gy + 1)
    o[b] = (-gx * LUM[0] - gy * LUM[1] + LUM[2]) / n - LUM[2]; return o


def bosse(x, y, rx, ry, a, ang=0):
    c, s = math.cos(math.radians(ang)), math.sin(math.radians(ang))
    u = (XX - x) * c + (YY - y) * s; v = -(XX - x) * s + (YY - y) * c
    return a * np.exp(-((u / rx) ** 2 + (v / ry) ** 2))


def decale(m, dx, dy): return ndi.shift(m.astype(float), (dy, dx), order=0)


# --------------------------------------------------------------------- toile
# Les pièces, du fond vers l'avant.
ORDRE = ['aura', 'aile_loin'] + ['queue%d' % i for i in range(9)] + ['aile_proche', 'manteau', 'jambe_loin', 'botte_loin', 'canon', 'armure', 'torse',
         'jambe', 'botte', 'tunique', 'cou', 'col', 'corne_loin', 'gueule', 'feu0', 'feu1', 'feu2', 'machoire', 'crane', 'criniere', 'epines', 'crane2', 'dents_bas',
         'bras_av', 'bras_ht', 'cage', 'chaine', 'lame2', 'lame1', 'croco_fond', 'croco_bas', 'croco_haut', 'crochet', 'eclair0', 'eclair1', 'eclair2', 'bulle']
HORS_REPOS = ('feu0', 'feu1', 'feu2', 'eclair1', 'eclair2')      # dessinées, mais absentes de l'image au repos


class Etage:
    def __init__(s):
        s.V = np.zeros((H, W)); s.R = np.full((H, W), -1); s.O = np.zeros((H, W)); s.P = np.zeros((H, W), int)
        s.fixe = np.zeros((H, W), bool); s.rim = np.zeros((H, W), bool)


def _acces(n): return property(lambda s: getattr(s.e, n), lambda s, v: setattr(s.e, n, v))


class Toile:
    """La toile de la v2, mais chaque pièce garde ses propres pixels ; les ombres tombent sur toutes celles du dessous."""
    V, R, O, P, fixe, rim = [_acces(n) for n in ('V', 'R', 'O', 'P', 'fixe', 'rim')]

    def __init__(s): s.G = {}; s.np = 0; s.puces = []; s.tout = np.zeros((H, W), bool)

    def groupe(s, nom):
        assert nom in ORDRE, nom
        s.nom = nom; s.G.setdefault(nom, Etage()); s.e = s.G[nom]

    def _ombre(s, bb, m, o):
        k = ORDRE.index(s.nom); mb = m[bb]
        for n, g in s.G.items():
            if n in HORS_REPOS: continue
            if n == s.nom: g.O[bb] += o
            elif ORDRE.index(n) < k: g.O[bb] += np.where(mb, o * .30, o)      # dessous caché : à peine assombri, il se montrera
    def poser(s, m, v, rampe, ombre=(4, 6, 3, .22), trait=.0, rim=0, fixe=False, contact=.16, lisse=3):
        if not m.any(): return m
        v = np.broadcast_to(np.asarray(v, float), (H, W)).copy()
        bb = boite(m, 22); mb = m[bb].astype(float)
        if s.nom not in HORS_REPOS:
            if ombre:
                dx, dy, fl, fo = ombre
                s._ombre(bb, m, np.clip(ndi.gaussian_filter(ndi.shift(mb, (dy, dx), order=0), fl) * 1.25, 0, 1) * fo)
            if contact: s._ombre(bb, m, ndi.gaussian_filter(mb, 1.6) * contact)
        if lisse and not fixe:
            idx = ndi.distance_transform_edt(~m[bb], return_distances=False, return_indices=True)
            f = v[bb][idx[0], idx[1]]; v[bb] = ndi.median_filter(f, lisse)
        s.O[m] = 0; s.np += 1; s.tout |= m
        s.V[m] = v[m]; s.R[m] = NOMS.index(rampe); s.P[m] = s.np; s.fixe[m] = fixe; s.rim[m] = False
        if trait: s.V[m & ~(decale(m, -1, -1) > .5)] -= trait
        return m

    def ton(s, m, dv): s.V += np.where(s.R >= 0, dv, 0) * m

    def ligne(s, pts, dv=None, rampe=None, v=None, ep=.6, lisse=True, dans=None, fixe=True):
        r = Ruban(pts, [ep] if np.isscalar(ep) else ep, lisse); m = r.m & (s.tout if dv is None else (s.R >= 0))
        if dans is not None: m &= dans
        if dv is not None: s.V[m] += dv
        else: s.V[m] = v; s.R[m] = NOMS.index(rampe); s.fixe[m] = fixe; s.rim[m] = False; s.O[m] = 0
        return m

    def libre(s, m, v, rampe, dessous=False):
        v = np.broadcast_to(np.asarray(v, float), (H, W))
        s.V[m] = v[m]; s.R[m] = NOMS.index(rampe); s.fixe[m] = True; s.rim[m] = False; s.O[m] = 0
        if s.nom not in HORS_REPOS and s.nom != 'aura': s.tout |= m

    def transferer(s, de, vers, m):
        """Range une partie d'une pièce dans une autre, dessous ce qui y sera peint ensuite."""
        a = s.G[de]; s.groupe(vers); b = s.e; q = m & (a.R >= 0)
        for n in ('V', 'R', 'O', 'P', 'fixe', 'rim'): getattr(b, n)[q] = getattr(a, n)[q]
        a.R[q] = -1

    def pieces(s, plafond=90):
        """{nom: image RGBA pleine toile}, même palette pour toutes ; au repos, empilées, elles refont le dessin."""
        sol = YY <= SOL; haut = np.full((H, W), -1)
        for i, n in enumerate(ORDRE):
            if n in s.G and n not in HORS_REPOS: haut[(s.G[n].R >= 0) & sol] = i
        a = haut >= 0; bord = a & ~ndi.binary_erosion(a); vi = COUL['violet']; res = {}
        r2t = np.zeros_like(a); r2t[:, :-2] = bord[:, 1:-1] & ~a[:, 2:]; r2t &= a & ~bord
        for i, n in enumerate(ORDRE):
            if n not in s.G: continue
            g = s.G[n]; ici = (g.R >= 0) & (sol | (n[:5] == 'queue')); T = np.zeros((H, W), int); out = np.zeros((H, W, 4), np.uint8)
            V = np.where(g.fixe, g.V, g.V - .30 * (1 - np.exp(-g.O / .30)))
            for k, nr in enumerate(NOMS):
                q = g.R == k; T[q] = np.clip(np.floor(V[q] * len(COUL[nr])), 0, len(COUL[nr]) - 1)
            cle = g.R * 16 + T
            for _ in range(2):
                nb = sum((np.roll(cle, d, ax) == cle).astype(int) for d in (1, -1) for ax in (0, 1))
                meme = ndi.minimum_filter(g.R, 3) == ndi.maximum_filter(g.R, 3)
                T = np.where((nb == 0) & ~g.fixe & ici & meme, ndi.median_filter(T, 3), T); cle = g.R * 16 + T
            for k, nr in enumerate(NOMS):
                q = (g.R == k) & ici; out[q, :3] = np.array(COUL[nr])[T[q]]
            out[ici, 3] = 255
            vu = haut == i; bg = ici & ~ndi.binary_erosion(ici)             # bord caché au repos : il a aussi son trait
            c = ((vu & bord) | (bg & ~vu)) & ~g.fixe
            m1 = np.where(vu, a, ici)
            for y, x in zip(*np.nonzero(c)):
                out[y, x, :3] = COUL[NOMS[g.R[y, x]]][1 if (y > 0 and x > 0 and (not m1[y - 1, x] or not m1[y, x - 1])) else 0]
            for y, x in zip(*np.nonzero(vu & r2t & ~g.fixe)): out[y, x, :3] = vi[4 if T[y, x] > 1 else 3]
            res[n] = out
        noms = list(res); px = np.concatenate([res[n][res[n][..., 3] > 0] for n in noms])
        px = np.asarray(palette(Image.fromarray(px[None], 'RGBA'), plafond))[0]; k = 0
        for n in noms: q = res[n][..., 3] > 0; res[n][q] = px[k:k + q.sum()]; k += q.sum()
        return {n: Image.fromarray(res[n], 'RGBA') for n in noms}

    def image(s, plafond=90):
        P = s.pieces(plafond); im = Image.new('RGBA', (W, H))
        for n in ORDRE:
            if n in P and n not in HORS_REPOS: im.alpha_composite(P[n])
        return im


def palette(im, n):
    """Pas plus de n couleurs : les plus proches et les plus rares fusionnent."""
    A = np.asarray(im).copy(); a = A[..., 3] > 0
    c, inv, nb = np.unique(A[a][:, :3], axis=0, return_inverse=True, return_counts=True)
    inv = inv.ravel(); c = c.astype(float); nb = nb.astype(float); lien = np.arange(len(c)); viv = np.ones(len(c), bool)
    while viv.sum() > n:
        D = ((c[:, None] - c[None]) ** 2).sum(2) * (1 + np.minimum(nb[:, None], nb[None]) / 60)
        D[~viv] = 1e9; D[:, ~viv] = 1e9; np.fill_diagonal(D, 1e9)
        i, j = np.unravel_index(D.argmin(), D.shape)
        if nb[i] < nb[j]: i, j = j, i
        lien[lien == j] = i; nb[i] += nb[j]; viv[j] = False
    f = A[a]; f[:, :3] = c[lien[inv]]; A[a] = f
    return Image.fromarray(A, 'RGBA')


# ------------------------------------------------------------------- lumière
# Les grandes masses, posées AVANT tout détail : épaule, poitrail, cuisse et
# crâne dans la lumière ; dos, dessous et membres du fond dans l'ombre.
G = (.42 + bosse(262, 192, 46, 40, .22) + bosse(330, 230, 60, 40, .10) + bosse(262, 318, 46, 46, .20)
     + bosse(436, 134, 90, 40, .30) + bosse(262, 306, 40, 16, .16) + bosse(240, 340, 30, 40, .10) + bosse(262, 420, 60, 26, .06)
     - bosse(214, 262, 34, 60, .10) - bosse(340, 360, 60, 34, .18) - bosse(352, 196, 34, 16, .10)
     - bosse(285, 395, 40, 26, .08))


def chair(m, R, muscles=(), kd=.62, k=1.0, dv=0.0, fond=None, fibre=.0):
    """Une masse de chair : volume large, puis fuseaux de muscle qui s'y imbriquent."""
    base = gonfle(m, R, k); h = np.zeros((H, W)); fib = np.zeros((H, W))
    for mu in muscles:
        pts, larg, amp = mu
        r = Ruban(pts, larg); z = amp * np.sqrt(np.clip(1 - r.u ** 2, 0, 1)) * r.m
        # le muscle s'éteint à ses deux attaches
        z = z * np.clip(np.minimum(r.t, 1 - r.t) * 7 + .25, 0, 1)
        q = z > h; h = np.where(q, z, h)
        if fibre: fib = np.where(q, np.sin(r.u * 9) * fibre * (np.abs(r.u) < .8), fib)
    grand = eclaire(base, m, 1.6); petit = eclaire(ndi.gaussian_filter(h, .7) * m, m, .7)
    creux = ndi.gaussian_filter(h, 3) - h             # occlusion entre deux fuseaux
    v = (G if fond is None else fond) + dv + kd * grand + .46 * petit - np.clip(creux, 0, 4) * .035 + fib
    return .17 + np.log1p(np.exp((v - .17) * 14)) / 14   # plancher doux : l'ombre garde ses muscles


# =================================================================== LA BÊTE
def corps_loin(S):
    """Jambe et bras du fond : mêmes formes, dans l'ombre."""
    F = .30 + bosse(385, 330, 28, 40, .16) + bosse(400, 215, 30, 24, .16)
    m = forme([(318, 288), (360, 280), (398, 308), (408, 345), (398, 372), (384, 392), (388, 414), (410, 428),
               (424, 440), (424, 447), (350, 447), (348, 420), (352, 392), (346, 366), (326, 344)])
    v = chair(m, 26, [([(352, 292), (384, 322), (392, 360)], [6, 17, 5], 9),
                      ([(336, 300), (356, 334), (374, 366)], [5, 13, 4], 7),
                      ([(394, 356), (378, 380), (370, 408)], [5, 11, 4], 6)], fond=F)
    S.poser(m, v, 'peau')


def torse(S):
    m = forme([(292, 142), (262, 150), (232, 166), (214, 194), (208, 228), (214, 262), (216, 292), (222, 322), (250, 346),
               (300, 356), (346, 344), (372, 318), (382, 286), (384, 256), (394, 232), (402, 206), (398, 182), (380, 164), (350, 148)])
    mus = [([(300, 176), (340, 192), (392, 206)], [10, 26, 12], 13),          # grand pectoral
           ([(296, 206), (330, 220), (380, 222)], [6, 13, 6], 8),
           ([(236, 176), (226, 220), (232, 276)], [10, 18, 8], 9),            # grand dorsal
           ([(262, 230), (286, 240), (306, 240)], [4, 8, 3], 6),              # dentelés
           ([(256, 246), (282, 257), (303, 258)], [4, 8, 3], 6),
           ([(252, 263), (278, 274), (301, 276)], [4, 8, 3], 6),
           ([(244, 282), (270, 304), (300, 322)], [6, 14, 5], 8)]             # oblique
    v = chair(m, 40, mus)
    S.poser(m, v, 'peau', ombre=(6, 6, 4, .3))


def cou(S):
    m = forme([(280, 186), (278, 158), (300, 136), (336, 116), (376, 110), (410, 134), (420, 170), (408, 196), (386, 212), (336, 214)])
    v = chair(m, 30, [([(314, 142), (350, 166), (388, 204)], [6, 13, 5], 9), ([(344, 124), (376, 154), (404, 188)], [6, 12, 5], 9),
                      ([(292, 164), (322, 186), (358, 206)], [5, 11, 4], 8)], dv=-.08)
    S.poser(m, v, 'peau', ombre=(4, 9, 5, .3))


def jambe(S):
    m = forme([(222, 292), (212, 318), (218, 348), (236, 368), (246, 384), (238, 404), (232, 424), (228, 447), (318, 447),
               (318, 440), (296, 428), (280, 414), (282, 392), (298, 370), (316, 348), (320, 322), (306, 294), (270, 278)])
    mus = [([(246, 288), (272, 322), (304, 356)], [9, 22, 6], 14),            # vaste
           ([(280, 286), (304, 316), (308, 350)], [6, 13, 5], 9),
           ([(226, 300), (232, 336), (258, 366)], [7, 13, 5], 9),             # ischio
           ([(292, 362), (268, 384), (252, 416)], [6, 13, 5], 9),             # mollet
           ([(300, 366), (284, 386), (272, 412)], [3, 7, 3], 6),
           ([(248, 416), (278, 430), (308, 442)], [8, 12, 6], 6)]
    v = chair(m, 34, mus) - bosse(272, 330, 40, 34, .13)
    S.poser(m, v, 'peau', ombre=(7, 5, 4, .34))


def bras(S):
    """Bras avant, jusqu'au poignet : deltoïde, triceps, biceps, avant-bras."""
    a = forme([(248, 160), (228, 172), (220, 196), (222, 222), (216, 252), (216, 282), (228, 300), (250, 312), (276, 328),
               (296, 338), (312, 324), (306, 304), (284, 292), (270, 276), (274, 240), (290, 216), (294, 190), (282, 168)])
    mus = [([(248, 166), (266, 190), (262, 230)], [12, 25, 7], 17),
           ([(232, 178), (228, 206), (236, 238)], [7, 13, 5], 10),
           ([(226, 226), (226, 258), (234, 288)], [6, 12, 6], 10),            # triceps
           ([(262, 226), (258, 256), (246, 284)], [6, 13, 5], 10),            # biceps
           ([(228, 290), (262, 304), (302, 322)], [10, 17, 9], 12),
           ([(256, 280), (282, 294), (306, 308)], [4, 9, 5], 6)]
    v = chair(a, 24, mus, dv=.02)
    v = v + .09 * np.clip((YY - 282) / 14, 0, 1)            # l'avant-bras passe devant : un ton plus clair que la cuisse
    S.groupe('bras_ht'); S.poser(a, v, 'peau', ombre=(9, 8, 5, .36))
    # deux pièces qui se recouvrent en rond au coude
    e = S.G['bras_ht']; S.groupe('bras_av'); f = S.e; rond = np.hypot(XX - 239, YY - 284) < 17; bas = (YY - 284) > -(XX - 239) * .25
    for n in ('V', 'R', 'O', 'P', 'fixe', 'rim'): setattr(f, n, getattr(e, n).copy())
    f.R[~(bas | rond)] = -1; e.R[~(~bas | rond)] = -1


def tete(S):
    """Une seule peau : crâne, museau, mâchoire. La mâchoire s'accroche sous l'oreille."""
    S.groupe('gueule')                                      # plus haute que l'ouverture au repos : elle sert quand la gueule s'ouvre
    gueule = forme([(404, 140), (440, 132), (478, 140), (497, 154), (500, 168), (494, 190), (454, 198), (418, 188)])
    S.poser(gueule, .16 - bosse(414, 180, 20, 20, .1) + bosse(464, 188, 26, 8, .3), 'rose')
    S.groupe('machoire')
    j = forme([(386, 146), (390, 178), (406, 198), (434, 212), (466, 214), (490, 204), (502, 190, 1), (488, 190), (464, 196),
               (440, 192), (422, 178), (414, 156)])
    v = chair(j, 13, [([(398, 154), (408, 182), (432, 200)], [6, 11, 4], 8), ([(424, 200), (460, 206), (492, 196)], [4, 7, 3], 5)], dv=-.02)
    S.poser(j, v, 'peau', ombre=(3, 6, 3, .3))
    S.groupe('crane')
    c = forme([(358, 126), (364, 108), (384, 96), (410, 94), (430, 104), (444, 118), (470, 126), (496, 136), (511, 150), (513, 166, 1),
               (502, 174), (492, 168), (470, 169), (444, 168), (424, 164), (412, 172), (394, 168), (372, 154)])
    mus = [([(402, 108), (428, 114), (454, 130)], [6, 10, 3], 9),               # arcade
           ([(450, 134), (480, 142), (508, 156)], [6, 10, 6], 7),             # museau
           ([(434, 152), (460, 158), (492, 162)], [4, 7, 4], 5),              # lèvre
           ([(376, 118), (388, 138), (406, 160)], [8, 14, 6], 9)]              # joue
    v = chair(c, 20, mus)
    S.poser(c, v, 'peau', ombre=(2, 8, 3, .4))


# ================================================================== OUTILS
def loc(ox, oy, ang=0.0, k=1.0, miroir=1):
    c, s = math.cos(math.radians(ang)), math.sin(math.radians(ang))
    def f(*P):
        out = [(ox + k * (p[0] * c - miroir * p[1] * s), oy + k * (p[0] * s + miroir * p[1] * c)) + tuple(p[2:]) for p in P]
        return out if len(out) > 1 else out[0]
    return f


def volume(r, base, kd=.55, k=1.0):
    return base + kd * eclaire(r.dome(k), r.m, .8)


def griffe(S, pts, w, rampe='os', base=.55, ombre=(2, 2, 1, .2)):
    r = Ruban(pts, [w, w * .82, w * .5, .5])
    S.poser(r.m, volume(r, base, .7) + .1 * (r.t - .5), rampe, ombre=ombre, trait=.12, lisse=0)


def corne(S, pts, larg, base=.52, dv_base=-.28, n=9, loin=False):
    r = Ruban(pts, larg)
    v = volume(r, base, .75) + dv_base * np.clip(1 - r.t * 3, 0, 1)
    an = ((r.t ** .8 * n + .12 * r.u ** 2) % 1)           # anneaux qui se resserrent vers la pointe
    v = v - .16 * (an < .16) * (r.t < .86) + .05 * ((an > .16) & (an < .34)) * (r.t < .86)
    S.poser(r.m, v - (.16 if loin else 0), 'os', ombre=(5, 6, 3, .25), trait=.12, lisse=0)


def plume(S, base, bout, w, ton=.45, rampe='noir', cambre=.12, ombre=(3, 4, 2, .22), n=1):
    b, e = np.array(base, float), np.array(bout, float); d = e - b; p = np.array([-d[1], d[0]])
    pts = [b, b + d * .4 + p * cambre, b + d * .78 + p * cambre * .7, e]
    r = Ruban(pts, [w * .45, w * .85, w, w * .96, w * .7, .4])
    v = ton + .16 * eclaire(r.dome(.7), r.m) - .10 * (r.u * np.sign(cambre + 1e-6) > .1) + .10 * np.clip(r.t - .3, 0, 1)
    ba = (r.t * r.L / 5.5 + np.abs(r.u) * .9) % 1          # barbes
    v = v - .07 * (ba < .22) * (np.abs(r.u) > .2)
    fente = (np.abs(r.t - .62 - .1 * n % .2) < .012 + .02 * np.clip(-r.u, 0, 1)) & (r.u < -.25)
    v = v - .2 * fente
    S.poser(r.m, v, rampe, ombre=ombre, trait=.10, lisse=0)
    S.ton(r.m & (np.abs(r.u * r.w) < .55) & (r.t < .9), .20)
    S.ton(r.m & (r.d > r.w - 1.1) & (r.u * np.sign(cambre + 1e-6) < 0) & (r.t > .2), .16)   # tranche argentée
    return r


def meche(S, pts, w, ton=.55, brins=3, ombre=(4, 5, 2, .24), eclat=.35, graine=0):
    r = Ruban(pts, [w * .55, w, w * .95, w * .7, w * .4, .4])
    v = ton + .38 * eclaire(r.dome(1.0), r.m)
    v = v + .22 * np.exp(-((r.t - eclat) / .10) ** 2) * (1 - np.abs(r.u)) - .16 * np.clip(r.t - .62, 0, 1)
    f = (r.u * (brins + .5) * .5 + .5 + graine * .37 + .25 * np.sin(r.t * 5 + graine)) % 1
    v = v - .15 * (f < .24) + .05 * (f > .8)
    S.poser(r.m, v, 'cheveu', ombre=ombre, trait=.16, lisse=0)
    return r


def puce(S, x, y, ang=0, k=1.0):
    """La puce violette : boîtier noir, œil allumé, pattes plantées dans la couture."""
    S.puces.append((S.nom, x, y)); L = loc(x, y, ang, k)
    for q in (-3.2, 0, 3.2):
        for sg in (-1, 1): S.ligne(L((q, sg * 3), (q * 1.25, sg * 6.8)), rampe='acier', v=.68, ep=.55, lisse=False)
    m = angles(L((-5.5, -4), (5.5, -4), (5.5, 4), (-5.5, 4)))
    S.poser(m, .28 + .22 * ((XX - x) + (YY - y) < -3 * k), 'violet', ombre=(2, 2, 1, .3), fixe=False, lisse=0)
    c = (np.abs(XX - x) <= 1.6 * k) & (np.abs(YY - y) <= 1.2 * k); S.libre(c, .72, 'violet')
    S.libre((np.abs(XX - x) < .6) & (np.abs(YY - y) < .6), .9, 'violet')


def veine(S, pts, ep=(1.2, .9, .5), v=.62):
    S.ligne([(x + 1, y + 1) for x, y in pts], dv=-.12, ep=[e + .5 for e in ep])
    S.ligne(pts, rampe='violet', v=v, ep=list(ep))


def couture(S, pts, pas=6, l=3.2):
    C = Ruban(pts, [1]); S.ligne(pts, dv=-.22, ep=.9)
    for i in range(int(pas), len(C.C) - 3, int(pas * 3)):
        c, t = C.C[i], C.T[i]; n = np.array([-t[1], t[0]])
        S.ligne([c - n * l - t, c + n * l + t], rampe='acier', v=.72, ep=.5, lisse=False)


def flamme(S, base, pts, w, rampe='violet', dessous=True, bas=.12, haut=.8):
    r = Ruban([base] + pts, [w * .7, w, w * .8, w * .45, .4])
    c = (1 - np.abs(r.u)) * (1 - r.t) ** .7
    S.libre(r.m, bas + (haut - bas) * np.floor(c * 4) / 4, rampe, dessous=dessous)


# ================================================================== AILES
def aile_loin(S):
    """Aile de dragon : membrane pourpre sombre, os doré, côté fond."""
    p = (468, 60); D = [(520, 10), (588, 34), (628, 100), (622, 176), (574, 236)]; r0 = (384, 196)
    bord = [r0, (430, 120), p, (494, 28), (520, 10, 1), (552, 32), (588, 34, 1), (600, 72), (628, 100, 1), (618, 140), (622, 176, 1),
            (594, 202), (574, 236, 1), (520, 232), (460, 256)]
    m = forme(bord, 10)
    v = .20 + .0 * XX
    for k, (a, b) in enumerate(zip(D[:-1], D[1:])):        # chaque voile se creuse entre deux doigts
        q = angles([p, a, ((a[0] + b[0]) / 2 + 8, (a[1] + b[1]) / 2 + 4), b]); dist = np.hypot(XX - p[0], YY - p[1])
        an = np.arctan2(YY - p[1], XX - p[0]); a0, a1 = [math.atan2(z[1] - p[1], z[0] - p[0]) for z in (a, b)]
        f = np.clip((an - a0) / (a1 - a0), 0, 1); q = (an >= a0) & (an < a1)
        v = np.where(q, .33 - .25 * f ** .8 + .09 * np.sin(np.clip(dist / 170, 0, 1) * 3.1) * (1 - f), v)
        pli = np.abs(f - (.36 + .10 * np.sin(dist / 40))) < 1.1 / np.maximum(dist * .5, 8)
        v = np.where(q & pli & (dist > 34) & (dist < 120), v + .10, v)
    v = v - bosse(430, 180, 70, 60, .20)
    S.poser(m, v, 'rouge', ombre=None)
    for a in D:                                            # doigts d'os doré
        mid = ((p[0] + a[0]) / 2 + (a[1] - p[1]) * .05, (p[1] + a[1]) / 2 - (a[0] - p[0]) * .06)
        r = Ruban([p, mid, a], [4.2, 3, 2.2, 1.6, .6]); S.poser(r.m, volume(r, .34, .7), 'or', ombre=(4, 6, 3, .26), trait=.15, lisse=0)
    r = Ruban([r0, (420, 124), p], [11, 9, 6, 6]); S.poser(r.m, volume(r, .30, .6), 'peau', ombre=(4, 5, 3, .25))
    r = Ruban([(402, 150), (436, 104), p], [3, 3.4, 4]); S.poser(r.m, volume(r, .36, .7), 'or', trait=.15, lisse=0)
    griffe(S, [p, (458, 44), (462, 26)], 5, 'or', .6)
    couture(S, [(462, 70), (470, 74), (478, 68)], 4, 3); puce(S, 484, 62, 20, 1.1)
    for a, b in [((556, 74), (572, 90)), ((580, 130), (560, 138)), ((540, 190), (556, 200))]:   # accrocs de la membrane
        q = Ruban([a, b], [.6, 2.4, .5], False).m; S.R[q] = -1


def lame_plume(S, b, e, w):
    """Rémige d'énergie rouge : une plume de lumière, effilée, plantée dans une hampe noire."""
    b, e = np.array(b, float), np.array(e, float); d = e - b; p = np.array([-d[1], d[0]])
    r = Ruban([b, b + d * .5 + p * .05, e], [w * .6, w, w, w * .8, .5])
    c = 1 - np.abs(r.u); S.libre(r.m, np.select([c > .62, c > .34], [.93, .70], .54), 'rouge')
    S.libre(Ruban([b, b + d * .16], [w * .9, w * .7], False).m, .35, 'acier')


def oeil(S, x, y, rx, ry, ang=0, k=1.0):
    """Œil d'ambre ouvert dans la chair de l'aile, paupière de duvet."""
    L = loc(x, y, ang)
    m = forme(L((-rx - 3, 1, 1), (-rx * .4, -ry - 3), (rx * .5, -ry - 3), (rx + 3, 0, 1), (rx * .4, ry + 3), (-rx * .5, ry + 3)))
    S.poser(m, .20, 'noir', ombre=(2, 3, 2, .3))
    m = forme(L((-rx, 1, 1), (-rx * .4, -ry), (rx * .5, -ry), (rx, 0, 1), (rx * .4, ry), (-rx * .5, ry)))
    S.libre(m, .86 - .2 * (YY < y - ry * .35), 'or')
    i = np.hypot(XX - x, YY - y); S.libre(m & (i < ry * .95), .62, 'or')
    S.libre(m & (np.abs(XX - x) < max(.7, rx * .13)) & (np.abs(YY - y) < ry), .05, 'noir')
    S.libre((np.abs(XX - x + rx * .35) < .7) & (np.abs(YY - y + ry * .35) < .7), .99, 'or')
    S.ligne(L((-rx - 3, 1), (-rx * .3, -ry - 2.4), (rx * .6, -ry - 2), (rx + 3, 0)), rampe='noir', v=.72, ep=.6)


def aile_proche(S):
    """Aile d'ange déchu : trois rangs de plumes noires, rémiges d'énergie, yeux ouverts."""
    poignet, coude, racine = (156, 92), (196, 150), (240, 206)
    B = [(134, 8), (96, 12), (60, 30), (32, 58), (14, 94), (8, 134), (14, 174), (30, 210), (54, 240)]
    lum = lambda x, y: .16 * math.exp(-(((x - 96) / 60) ** 2 + ((y - 60) / 60) ** 2))
    for i, b in reversed(list(enumerate(B))):
        plume(S, (156 + i * 1.5, 90 + i * 4), b, 13.5, .27 + lum(*b), cambre=-.10, n=i)
        if i in (1, 4, 7):                                   # une rémige sur trois est une lame de lumière rouge
            a = np.array(b, float); c = np.array(B[i + 1] if i < 8 else b, float); e = (a + c) / 2; o = np.array((156., 96.)); e = o + (e - o) * 1.02
            lame_plume(S, o + (e - o) * .30, e, 4.6)
    for i, b in reversed(list(enumerate([(80, 262), (106, 274), (134, 280), (162, 282), (190, 276)]))):
        plume(S, (172 + i * 10, 118 + i * 14), b, 14, .27 - .02 * i, cambre=-.10, n=i)
        if i == 2: lame_plume(S, (178, 170), (120, 272), 4.4)
    for i, b in reversed(list(enumerate([(118, 44), (92, 58), (74, 82), (66, 110), (68, 140), (78, 168), (96, 192), (118, 208), (142, 220), (168, 226)]))):
        plume(S, (156 + max(0, i - 3) * 8, 90 + max(0, i - 2) * 11), b, 11.5, .40 + lum(*b) - .02 * i, 'peau', cambre=-.12, ombre=(5, 6, 3, .34), n=i)
    for i, b in reversed(list(enumerate([(130, 66), (116, 82), (108, 102), (112, 124), (124, 142), (140, 160), (160, 174), (184, 188)]))):
        plume(S, (156 + max(0, i - 2) * 9, 88 + max(0, i - 2) * 14), b, 8.5, .56 + lum(*b) - .035 * i, 'peau', cambre=-.12, ombre=(4, 5, 3, .32), n=i)
    r = Ruban([racine, (214, 178), coude, (178, 116), poignet, (150, 74)], [15, 13, 9, 8, 8, 5])
    S.poser(r.m, .08 + chair(r.m, 9, [([racine, (212, 166), coude], [6, 9, 4], 6), ([coude, (172, 122), poignet], [3, 6, 3], 4)], fond=.44), 'peau', ombre=(6, 7, 4, .3))
    for i in range(9):                                      # duvet sur l'os
        t = i / 8; x = 150 + 74 * t ** 1.1; y = 80 + 100 * t; plume(S, (x + 6, y - 2), (x - 14 + 4 * t, y + 13), 5.5, .66 - .16 * t, 'peau', cambre=-.1)
    griffe(S, [(152, 80), (158, 62), (176, 52)], 6, 'os', .6)
    oeil(S, 120, 104, 11, 6.5, 24); oeil(S, 90, 126, 8, 5, 5); oeil(S, 150, 150, 9, 5.5, 40); oeil(S, 98, 74, 6, 4, 40); oeil(S, 118, 178, 6.5, 4, 30)
    couture(S, [(206, 158), (200, 170), (186, 174)]); puce(S, 204, 160, 50)


# ================================================================== QUEUES
def queue_film(S):
    """Pac-Mickelix : une queue passée en vieux film, grain et rayures ; le bout s'ouvre en part de tarte."""
    r = Ruban([(250, 312), (184, 296), (124, 306), (80, 302), (46, 280)], [7, 9, 12, 13, 12, 13, 13])
    tx, ty = 42, 277; dx, dy = XX - tx, YY - ty; ray = np.hypot(dx, dy); an = np.degrees(np.arctan2(dy, -dx))        # 0 = vers la gauche
    gueule_ = (np.abs(an - 6) < 38 * np.clip((ray + 1) / 9, 0, 1)) & (dx < 5)
    m = (r.m | (ray < 22)) & ~(gueule_ & (ray < 28)); vol = gonfle(m, 13)
    coul = np.clip((190 - XX) / 44 + .16 * np.sin(YY * 1.3), 0, 1) > .5                       # la couleur s'éteint par mèches
    v = .36 + .60 * eclaire(vol, m, 1.2) + .05 * np.sin(r.u * 6 + r.t * 8)
    S.poser(m, v, 'peau', ombre=(5, 7, 4, .32), trait=.08)
    q = m & coul; g = np.random.default_rng(3).random((H, W))
    tete_ = np.clip((ray - 20) / 5, 0, 1)                    # corps noir de pellicule, bout blanc
    f = np.floor((.66 - .42 * tete_ + (.95 - .3 * tete_) * eclaire(vol, m, 1.2)) * 6) / 6 + .02
    S.V[q] = (f + .17 * (g > .955) - .17 * (g < .05))[q]; S.R[q] = NOMS.index('film'); S.fixe[q] = True; S.O[q] = 0
    for x in (66, 97, 98, 131): S.V[q & (XX.astype(int) == x) & (g > .2)] = .9 if x != 97 else .1   # rayures de pellicule
    for k in range(11):                                                                         # perforations le long du dos
        c = r.C[int((.30 + .045 * k) * (len(r.C) - 1))]; t_ = r.T[int((.30 + .045 * k) * (len(r.C) - 1))]
        o = c + np.array([-t_[1], t_[0]]) * 6.5; S.libre(q & (np.abs(XX - o[0]) < 2) & (np.abs(YY - o[1]) < 1.6) & (ray > 26), .95, 'film')
    for a_, l in ((-30, 8), (-30, 13), (-30, 18), (42, 8), (42, 13), (42, 18)):                 # dents d'ombre au bord de la part
        b = (tx - math.cos(math.radians(a_)) * l, ty + math.sin(math.radians(a_)) * l); s_ = 1 if a_ < 0 else -1
        griffe(S, [b, (b[0] - .5, b[1] + s_ * 3), (b[0] - 1, b[1] + s_ * 5)], 2.2, 'film', .92, None)
    couture(S, [(166, 284), (170, 294), (166, 306)], 4, 2.6)


def queues(S):
    """Neuf queues de renard brûlées : poil d'ardoise, bouts de braise, vertèbres d'acier."""
    B = [(230, 300)]
    Q = [([(250, 312), (180, 292), (110, 300), (52, 286), (26, 262)], 15), ([(250, 316), (176, 304), (104, 322), (50, 318), (12, 296)], 16),
         ([(250, 330), (190, 340), (140, 392), (150, 420), (186, 430)], 13),
         ([(250, 322), (180, 322), (112, 346), (56, 350), (14, 334)], 17), ([(250, 330), (180, 342), (120, 374), (62, 384), (18, 374)], 17),
         ([(250, 334), (190, 362), (136, 402), (74, 416), (22, 408)], 17), ([(250, 334), (200, 374), (160, 414), (100, 431), (38, 431)], 14),
         ([(250, 318), (190, 312), (140, 330), (96, 336), (62, 324)], 13), ([(250, 330), (196, 350), (152, 384), (112, 396), (74, 392)], 14)]
    rng = np.random.default_rng(4)
    for i, (P, w) in enumerate(Q):
        S.groupe('queue%d' % i)
        if i == 0: queue_film(S); continue
        r = Ruban(P, [w * .45, w * .6, w * .9, w * 1.05, w * .95, w * .55, .5])
        bord = 1 + .13 * np.sin(r.t * r.L / 3.4 + np.sign(r.u) * 1.3 + i)       # touffes sur les bords
        m = np.abs(r.u) < np.where((r.t > .3), bord, 1); m &= r.d < 60
        poil = .055 * np.sin(r.u * 7 + r.t * 9 + i) * (np.abs(r.u) < .85)
        devant = i >= 7
        v = (.33 if not devant else .39) + .56 * eclaire(gonfle(m, w), m, 1.2) + poil - .12 * np.clip(1 - r.t * 3, 0, 1) + .05 * np.sin(i * 2.4)
        S.poser(m, v, 'peau', ombre=(5, 7, 4, .32), trait=.08)
        lim = .70 + .06 * np.sin(r.u * 11 + i) + .05 * np.abs(r.u)
        bt = m & (r.t > lim); S.V[bt] = (v + .10 + .5 * (r.t - .72))[bt]; S.R[bt] = NOMS.index('braise')
        bb = m & (r.t > lim + .18 + .03 * np.sin(r.u * 9)); S.V[bb] = (v + .34 + .4 * (r.t - .9))[bb]; S.R[bb] = NOMS.index('os')
        if i in (1, 4, 8, 5):                                                 # vertèbres
            for t in np.linspace(.17, .56, 8):
                k = int(t * (len(r.C) - 1)); c, d = r.C[k], r.T[k]; n = np.array([-d[1], d[0]]); z = w * (.50 - .30 * t)
                q = angles([c - n * z - d * 3, c - n * z * 1.5, c - n * z + d * 3, c + n * z * .7 + d * 2.4, c + n * z * .7 - d * 2.4])
                S.poser(q, .46 + .3 * (((XX - c[0]) * n[0] + (YY - c[1]) * n[1]) < -z * .1) - .2 * t, 'acier', ombre=(2, 3, 1, .3), trait=.14, lisse=0)
        if i == 8: puce(S, 118, 394, -14)


# ================================================================== BRAS-FORGE
def bras_canon(S):
    """Bras du fond : la chair devient canon de forge, barillet de gélules, mèche allumée."""
    m = forme([(384, 206), (410, 204), (432, 218), (448, 240), (452, 262), (436, 284), (412, 278), (396, 256), (380, 236)])
    v = chair(m, 18, [([(396, 212), (424, 226), (436, 252)], [7, 15, 6], 10), ([(392, 230), (410, 254), (428, 270)], [5, 9, 4], 7)],
              fond=.40 + bosse(418, 222, 24, 18, .14))
    S.poser(m, v, 'peau', ombre=(5, 6, 4, .3))
    toile(S, [(388, 204), (412, 200), (434, 214), (440, 226, 1), (430, 226), (426, 242, 1), (416, 232), (408, 250, 1), (400, 236), (390, 240, 1), (384, 222)],
          [([(394, 208), (402, 222), (407, 246)], 5, .24), ([(410, 206), (420, 218), (426, 238)], 5, .24)], .46, ombre=(3, 5, 3, .3))
    L = loc(436, 262, 2)
    def cyl(x0, x1, r0, r1, base, rampe, **k):
        q = angles(L((x0, -r0), (x1, -r1), (x1 + 2, 0), (x1, r1), (x0, r0)))
        yy = (YY - L((0, 0))[1] - (XX - L((0, 0))[0]) * .035) / max(r0, r1)
        v = base - .42 * yy - .22 * (yy > .55) + .16 * np.exp(-((yy + .5) / .16) ** 2) + .10 * (yy > .86)
        S.poser(q, v, rampe, ombre=(4, 5, 2, .3), trait=.12, lisse=0); return yy
    cyl(34, 92, 15, 13, .44, 'acier'); cyl(84, 98, 19, 19, .50, 'acier'); cyl(94, 101, 21, 21, .52, 'or')
    cyl(48, 54, 17, 17, .50, 'or'); cyl(66, 71, 16, 16, .50, 'or')
    cyl(2, 36, 24, 24, .40, 'acier'); cyl(0, 6, 26, 25, .5, 'or'); cyl(32, 38, 26, 25, .5, 'or')
    for k, yk in enumerate((-15, -5, 6, 16)):               # gélules violettes et blanches
        a, b = L((9, yk), (29, yk)); r = Ruban([a, b], [4.6, 5, 4.6], False)
        S.poser(r.m, volume(r, .56 - .07 * k, .8), 'violet', ombre=(1, 2, 1, .3), trait=.2, lisse=0)
        q = r.m & (r.t > .5); S.V[q] = volume(r, .78 - .08 * k, .7)[q]; S.R[q] = NOMS.index('cheveu')
    x, y = L((101, 0)); e = ((XX - x) / 6) ** 2 + ((YY - y) / 17) ** 2       # bouche du canon, braise dedans
    S.poser(e < 1, .05, 'noir', ombre=None, contact=0); S.libre(((XX - x - 1) / 4) ** 2 + ((YY - y - 2) / 12) ** 2 < 1, .30, 'braise')
    S.libre(((XX - x - 1) / 2.6) ** 2 + ((YY - y - 5) / 7) ** 2 < 1, .62, 'braise')
    F = [L((20, -26)), L((24, -38)), L((38, -42)), L((44, -54))]             # mèche
    S.ligne(F, rampe='toile', v=.6, ep=1.1); x, y = F[-1]
    r = Ruban(F, [1.1]); S.libre(r.m & (np.sin(r.t * 40) > .3), .75, 'toile')
    for a in range(0, 360, 45): S.libre(Ruban([(x, y), loc(x, y, a)((0, 0), (7 if a % 90 == 0 else 4, 0))[1]], [.8, .4], False).m, .7, 'braise')
    S.libre(np.hypot(XX - x, YY - y) < 2.6, .95, 'braise')
    couture(S, [L((-2, -24)), L((-7, 0)), L((-1, 23))], 5); veine(S, [(410, 246), (416, 254), (424, 256), (430, 264)], (1, .7, .4)); puce(S, *L((-8, -8)), 80)


# ================================================================== VENTRE, TENUE
def ventre(S):
    """Corset lacé de Kael, crevé par une gueule verticale."""
    m = forme([(262, 236, 1), (300, 244), (346, 240), (394, 228, 1), (386, 256), (384, 286), (378, 314, 1), (340, 330), (290, 330), (244, 316, 1), (252, 276)])
    x0 = 340 + (YY - 280) * .02; q = (XX - x0) / 62
    v = .50 + .22 * eclaire(gonfle(m, 40), m, 2) * 2 - .10 * q ** 2 - bosse(392, 290, 14, 50, .10) + bosse(300, 262, 34, 30, .10)
    for k in (-.95, -.68, -.42, .40, .64):                   # baleines
        v = v - .17 * (np.abs(q - k * (1 - .10 * np.cos((YY - 280) / 40))) < .016) + .13 * (np.abs(q - k * (1 - .10 * np.cos((YY - 280) / 40)) - .03) < .016)
    S.poser(m, v, 'noir', ombre=(3, 4, 3, .25), trait=.1)
    S.ligne([(262, 237), (300, 245), (346, 241), (393, 229)], rampe='acier', v=.62, ep=1.0)
    # chair déchirée puis gueule
    t = forme([(344, 226, 1), (358, 238), (362, 262), (360, 288), (350, 312), (342, 326, 1), (330, 310), (322, 286), (322, 258), (330, 238)])
    S.poser(t, .42 + .5 * eclaire(gonfle(t, 9), t), 'rose', ombre=(3, 4, 2, .3), trait=.1)
    g = forme([(344, 236, 1), (353, 250), (355, 272), (350, 298), (342, 316, 1), (333, 298), (329, 272), (333, 250)])
    S.poser(g, .10 + bosse(343, 290, 8, 18, .30), 'rose', ombre=None)
    l = Ruban([(342, 312), (346, 292), (340, 276), (345, 262)], [4, 6, 5.5, 4, 1]); S.poser(l.m, volume(l, .58, .7), 'rose', lisse=0)
    for i, y in enumerate(np.linspace(246, 304, 7)):
        w = 12 - ((y - 274) / 34) ** 2 * 6
        griffe(S, [(342 - w - 2, y - 1), (342 - w * .25, y + 2)], 3.2, 'os', .62, None); griffe(S, [(343 + w + 2, y + 3), (343 + w * .3, y + 6)], 3.2, 'os', .50, None)
    for i, y in enumerate((240, 256, 296, 312)):              # laçage tendu, deux brins rompus
        S.ligne([(318, y), (342, y + 5), (366, y - 1)], rampe='cheveu', v=.66, ep=.75); S.ligne([(318, y + 8), (342, y + 2), (366, y + 7)], rampe='cheveu', v=.5, ep=.75)
    S.ligne([(318, 272), (312, 280), (316, 290)], rampe='cheveu', v=.6, ep=.7); S.ligne([(366, 276), (374, 284), (371, 294)], rampe='cheveu', v=.5, ep=.7)
    for y in (240, 256, 272, 296, 312):
        for x in (317, 367): S.libre(np.hypot(XX - x, YY - y) < 1.6, .7, 'acier')
    puce(S, 377, 258, -8)


def toile(S, pts, plis, base=.44, rampe='toile', ombre=(5, 7, 4, .3), n=8):
    """Tissu tendu : les plis sont des arêtes claires avec leur creux juste dessous."""
    m = forme(pts, n); v = base + .5 * eclaire(gonfle(m, 12), m, 1.5)
    for P, w, a in plis:
        r = Ruban(P, [w * .4, w, w, w * .6]); v = v + r.m * a * (-r.u) * np.clip(np.minimum(r.t, 1 - r.t) * 6 + .3, 0, 1)
    S.poser(m, v, rampe, ombre=ombre, trait=.14); return m


def manteau(S):
    """Lambeau de manteau rouge bordé de fourrure, à la hanche arrière."""
    toile(S, [(236, 296), (206, 316), (194, 352), (184, 392), (190, 404, 1), (198, 394, 1), (202, 414, 1), (212, 398, 1), (220, 410, 1), (232, 380), (250, 330)],
          [([(226, 310), (208, 350), (196, 396)], 8, .22), ([(236, 318), (222, 360), (212, 398)], 7, .22)], .34, 'rouge')
    r = Ruban([(238, 298), (212, 312), (198, 344), (187, 390)], [5, 6, 5.5, 4])
    m = np.abs(r.u) < 1 + .16 * np.sin(r.t * r.L / 2); S.poser(m & (r.d < 12), volume(r, .60, .5), 'toile', trait=.15)
    for t in (.2, .42, .64, .84):
        c = r.C[int(t * (len(r.C) - 1))]; S.ligne([c, c + (1.5, 4)], rampe='noir', v=.2, ep=[1.2, .5], lisse=False)


def tunique(S):
    """La tunique grise drapée de Kael, tendue autour des hanches, en lambeaux."""
    toile(S, [(292, 318), (352, 322), (390, 300), (392, 330), (390, 364), (396, 392, 1), (384, 382, 1), (380, 412, 1), (366, 392, 1), (354, 424, 1), (342, 398, 1), (328, 418, 1), (318, 388), (300, 352)],
          [([(312, 324), (324, 362), (330, 410)], 9, .28), ([(338, 326), (344, 370), (353, 418)], 9, .28), ([(364, 318), (370, 362), (379, 406)], 8, .26), ([(384, 306), (386, 346), (391, 386)], 6, .22)], .46)
    toile(S, [(222, 292), (258, 308), (310, 314), (384, 290, 1), (386, 308), (356, 328), (318, 334), (270, 328), (228, 312)],
          [([(226, 298), (276, 317), (350, 310), (386, 296)], 6, .30), ([(228, 308), (276, 326), (344, 320)], 6, .30)], .52)
    # ceinture et sa cloche fêlée
    r = Ruban([(226, 292), (270, 308), (320, 308), (384, 288)], [4.5, 5, 5, 4.5]); S.poser(r.m, volume(r, .36, .5), 'noir', trait=.12)
    S.ligne([(226, 289), (270, 304.5), (320, 304.5), (384, 285)], dv=.22, ep=.6)
    L = loc(390, 304, 8); S.ligne([L((0, -14)), L((0, -5))], rampe='or', v=.6, ep=1.2)
    m = forme(L((-5, -5), (0, -7), (5, -5), (7, 5), (11, 12, 1), (-11, 12, 1), (-7, 5))); q = (XX - 390) / 11
    S.poser(m, .62 - .32 * q - .2 * (np.abs(YY - 312) < .8), 'or', ombre=(3, 4, 2, .35), trait=.15, lisse=0)
    S.ligne([L((2, -4)), L((-1, 1)), L((3, 5)), L((1, 12))], rampe='noir', v=.1, ep=.6, lisse=False); S.libre(np.hypot(XX - L((0, 14))[0], YY - L((0, 14))[1]) < 2.6, .45, 'or')


def botte(S, dx, loin=False):
    """Botte-plateforme de Kael éclatée : tige ouverte, sangles, semelle fendue, griffes de givre."""
    f = -.12 if loin else 0; L = lambda *P: (lambda q: q if len(q) > 1 else q[0])([(dx + p[0] * 1.2, 448 + (p[1] - 448) * 1.12) + tuple(p[2:]) for p in P])
    for x0, x1, h in ((-46, 4, 15), (9, 46, 14)):           # semelle fendue en deux
        q = angles(L((x0, 448 - h), (x1 - 3, 448 - h), (x1, 448 - h * .5), (x1 - 4, 448), (x0 + 2, 448), (x0 - 2, 448 - h * .5)))
        S.poser(q, .40 + f + .26 * (YY < 449 - h * 1.05) - .10 * ((YY.astype(int) - 448 + 40) % 5 == 0), 'noir', ombre=(2, 1, 1, .3), trait=.1, lisse=0)
    m = forme(L((-44, 436), (-44, 416), (-36, 398), (-30, 384, 1), (-18, 392, 1), (-8, 382, 1), (2, 396, 1), (0, 408), (12, 416), (22, 424, 1), (14, 428, 1), (20, 436, 1)))
    v = .44 + f + .55 * eclaire(gonfle(m, 16), m, 1.4) + bosse(dx - 34, 410, 14, 20, .10)
    S.poser(m, v, 'noir', ombre=(4, 4, 3, .3), trait=.12)
    for y, a in ((404, 6), (416, 9), (428, 6)):
        r = Ruban(L((-44, y), (-20, y + a * .6), (8, y + a * .5)), [2.6, 3, 2.6]); q = r.m & m
        S.poser(q, volume(r, .46 + f, .5), 'acier', ombre=(1, 2, 1, .3), trait=.2, lisse=0)
        b = angles(L((-26, y), (-17, y + 1), (-17, y + 9), (-26, y + 8))); S.poser(b, .74 + f, 'acier', ombre=(1, 2, 1, .3), lisse=0)
        S.libre(angles(L((-23.5, y + 2.6), (-19.5, y + 3), (-19.5, y + 6.4), (-23.5, y + 6))), .12, 'noir')
    for i, (x, y, w) in enumerate(((22, 431, 7), (8, 435, 8), (-7, 438, 8.5))):      # trois orteils, du fond vers l'avant
        o = Ruban(L((x - 14, y - 7), (x - 2, y - 7), (x + 6, y - 2)), [w * .8, w, w * .8]); S.poser(o.m, volume(o, .46 + f + .03 * i, .7), 'peau', ombre=(3, 3, 2, .34), trait=.12)
        griffe(S, L((x + 5, y - 3), (x + 14, y - 3), (x + 21, 447 - (2 - i))), w * .66, 'glace', .60 + f)


def jambe_meca(S):
    """Mollet ouvert : piston de laiton sous la peau ; veines violettes sur la cuisse."""
    m = forme([(270, 344), (288, 352), (286, 376), (272, 398), (254, 398), (252, 374)])
    S.poser(m, .10, 'noir', ombre=None, contact=.0)
    r = Ruban([(280, 350), (264, 384)], [7, 7], False); q = r.m & m; S.poser(q, volume(r, .46, .9), 'or', trait=.15, lisse=0)
    r2 = Ruban([(266, 380), (258, 398)], [3.4, 3.4], False); S.poser(r2.m & m, volume(r2, .66, .9), 'acier', lisse=0)
    for t in (.12, .92): S.ton(q & (np.abs(r.t - t) < .06), .24); S.ton(q & (np.abs(r.t - t - .09) < .035), -.2)
    bd = m & ~ndi.binary_erosion(m, iterations=2); S.V[bd] = np.where((XX + YY) > 646, .60, .30)[bd]; S.R[bd] = NOMS.index('peau'); S.O[bd] = 0
    puce(S, 290, 366, 60)
    veine(S, [(222, 326), (232, 340), (230, 356), (244, 370)]); veine(S, [(232, 340), (246, 350), (252, 366)], (.9, .6, .4))
    veine(S, [(372, 312), (384, 330), (380, 350), (388, 366)], v=.5)


# ================================================================== ARMURE DORSALE
def armure(S):
    """Cage de côtes d'esprit rouge : elle SORT de la colonne, plaque après plaque, et se referme."""
    P = [((286, 146), 250), ((256, 142), 232), ((226, 156), 214), ((204, 182), 194), ((196, 214), 180), ((198, 246), 168), ((208, 276), 154), ((222, 302), 140)]
    LG = [18, 26, 34, 36, 32, 26, 20, 14]; TN = [.54, .60, .56, .48, .40, .34, .29, .26]
    for i in range(7, -1, -1):
        (x, y), a = P[i]; L = loc(x, y, a)                  # x local : vers le dehors ; y local : le long du dos
        k = Ruban(L((-6, 0), (LG[i] * .5, 1), (LG[i] * 1.02, 9)), [9.5, 8, 5, .5])
        S.poser(k.m, volume(k, .48, .85) - .20 * (k.t < .4), 'os', ombre=(4, 5, 3, .3), trait=.14, lisse=0)
        # la plaque : une écaille de homard, pointue en bas, qui couvre la suivante
        m = forme(L((-60, -14), (-20, -20), (2, -17), (9, -6), (13, 8), (17, 21, 1), (4, 18), (-20, 16), (-60, 14)))
        lx = (XX - x) * math.cos(math.radians(a)) + (YY - y) * math.sin(math.radians(a)); ly = -(XX - x) * math.sin(math.radians(a)) + (YY - y) * math.cos(math.radians(a))
        v = TN[i] + .75 * eclaire(gonfle(m, 9), m, 1) - .006 * np.clip(-lx, 0, 60) - .10 * (np.abs(ly - 2 - lx * .1) < 1) + .07 * (np.abs(ly + .2 - lx * .1) < 1)
        S.poser(m, v, 'rouge', ombre=(3, 9, 3, .42), trait=.18)
        S.ligne(L((-50, 13), (-20, 14.5), (4, 16.5), (15, 19)), dv=.22, ep=.8, dans=m)
    # fissures réparées à l'or
    for P in ([(192, 186), (204, 192), (202, 200), (216, 206)], [(202, 200), (194, 206)], [(192, 244), (204, 250), (210, 262)]):
        S.ligne([(x + 1, y + 1) for x, y in P], dv=-.2, ep=.8, lisse=False); S.ligne(P, rampe='or', v=.78, ep=.8, lisse=False)


def cotes(S):
    """Les côtes de l'armure passent sur le flanc et s'agrippent au poitrail."""
    for i, (P, w) in enumerate([([(262, 262), (292, 258), (318, 244), (330, 226)], 7), ([(262, 236), (296, 234), (330, 222), (348, 202)], 7.5),
                                ([(270, 206), (306, 210), (340, 212), (362, 206)], 7)]):
        r = Ruban(P, [w, w, w * .9, w * .7, .6])
        v = .46 + .07 * i + .62 * eclaire(r.dome(), r.m) - .10 * (np.abs((r.t * 7) % 1 - .5) > .44) - .10 * np.clip(.35 - r.t, 0, 1)
        S.poser(r.m, v, 'rouge', ombre=(3, 7, 3, .4), trait=.18, lisse=0)
        S.ton(r.m & (np.abs(r.u - np.sign(1) * -.45) < .12) & (r.t < .85), .10)


def cage_bras(S):
    """Deux côtes de l'armure enjambent le bras et mordent le poitrail : la cage est fermée.
    Os plats : large à la colonne, arête au milieu, bout en griffe."""
    for i, (P, w) in enumerate([([(204, 268), (228, 277), (262, 274), (296, 254), (318, 228)], 7.5), ([(204, 236), (228, 247), (264, 246), (302, 226), (324, 198)], 8.5)]):
        r = Ruban(P, [w * 1.25, w * 1.1, w, w * .8, w * .55, .5])
        haut = r.u < -.12                                    # deux pans : dessus éclairé, dessous dans l'ombre
        v = np.where(haut, .50, .27) + .05 * i - .16 * np.clip(r.t - .45, 0, 1) - .10 * np.clip(.25 - r.t, 0, 1) + .10 * np.exp(-((r.t - .32) / .16) ** 2) * haut
        S.poser(r.m, v, 'rouge', ombre=(3, 9, 3, .46), trait=.12, lisse=0)
        S.ton(r.m & (np.abs(r.u + .12) * r.w < .7) & (r.t < .93), .15)
        for t in (.16, .34, .52, .68):                       # jointures ébréchées
            k = int(t * (len(r.C) - 1)); c, d = r.C[k], r.T[k]; n = np.array([-d[1], d[0]]); z = np.interp(t, np.linspace(0, 1, 6), [w * 1.25, w * 1.1, w, w * .8, w * .55, .5])
            S.ligne([c - n * z, c - n * z * .2 + d * 2, c + n * z], dv=-.17, ep=.8, lisse=False, dans=r.m); S.ligne([c - n * z + d * 1.6, c - n * z * .2 + d * 3.6], dv=.10, ep=.6, lisse=False, dans=r.m)


def epauliere(S):
    """Trois lames bombées, pointues au milieu, qui coiffent le deltoïde ; la chair remonte dessus."""
    LM = [([(222, 192), (227, 214), (246, 227), (258, 238, 1), (270, 226), (287, 210), (293, 188), (258, 180)], .45),
          ([(224, 176), (227, 198), (246, 211), (259, 222, 1), (272, 210), (288, 195), (292, 176), (258, 166)], .51),
          ([(232, 178), (232, 186), (247, 197), (260, 207, 1), (273, 196), (287, 183), (288, 172), (276, 158), (256, 153), (238, 162)], .57)]
    for i, (P, t) in enumerate(LM):
        m = forme(P); v = t + .10 + .30 * eclaire(gonfle(m, 24, 1.1), m, 2) * 1.6 - .0024 * (XX - 246) - .0030 * (YY - 176)
        S.poser(m, v, 'rouge', ombre=(3, 8, 3, .44), trait=.10, lisse=5)
        bas = m & ~(decale(m, 0, -2) > .5) & (YY > 184); S.ton(bas, .26)
        S.ton(m & (decale(bas, 0, -2) > .5) & ~bas, -.18); S.ton(m & (decale(bas, 0, -7) > .5) & ~bas, -.05)
    S.ligne([(259, 160), (261, 180), (260, 206)], dv=.12, ep=.8, dans=S.P == S.np); S.ligne([(261, 160), (263, 180), (262, 204)], dv=-.10, ep=.8, dans=S.P == S.np)
    for x, y, l in ((243, 170, 24), (262, 163, 33), (280, 169, 20)): griffe(S, [(x, y), (x - 3, y - l * .55), (x - 13, y - l)], 6, 'os', .56)
    F = [(270, 176), (266, 186), (273, 194), (268, 204), (274, 212)]
    S.ligne([(x + 1, y + 1) for x, y in F], dv=-.2, ep=.8, lisse=False); S.ligne(F, rampe='or', v=.72, ep=.6, lisse=False)
    for x, y, a in ((229, 222, -8), (243, 235, -4), (277, 229, 8), (290, 208, 14)):   # la chair avale le bord
        q = Ruban([(x, y + 9), (x + a * .1, y), (x - a * .3, y - 8)], [6, 4.5, 2.4, .5]); S.poser(q.m, volume(q, G[int(y), int(x)] - .06, .5), 'peau', ombre=(1, 2, 1, .2))
    puce(S, 258, 236, 0)


def fissures(S):
    """Ducoe Bue : la chair se fend sur un reflet irisé, et des fleurs de cristal en sortent."""
    ARC = ['glace', 'violet', 'rose', 'braise', 'or', 'glace', 'croco', 'violet']
    TON = {'glace': .70, 'violet': .72, 'rose': .80, 'braise': .72, 'or': .80, 'croco': .88}
    def fente(P, w, ph):
        r = Ruban(P, [.6] + [w] * 3 + [.5], False); b = Ruban(P, [1.6] + [w + 1.7] * 3 + [1], False)
        S.V[b.m & (S.R >= 0)] = .10; S.R[b.m & (S.R >= 0)] = NOMS.index('noir'); S.O[b.m] = 0
        z = ((r.t * r.L / 5.0 + r.u * .8 + ph) % len(ARC)).astype(int)
        for i, n in enumerate(ARC): S.libre(r.m & (z == i) & (S.R >= 0), TON[n], n)
    def fleur(x, y, k, ph):
        S.poser(np.hypot(XX - x, YY - y) < 7.5 * k, .06, 'noir', ombre=None, contact=.2, lisse=0)
        for i in range(5):
            a_ = ph + i * 72; L = loc(x, y, a_, k); m = angles(L((0, 0), (5, -3.4), (11, 0), (5, 3.4)))
            S.poser(m, .62 + .24 * math.cos(math.radians(a_ + 130)), ['glace', 'rose', 'glace', 'violet', 'rose'][i], ombre=(1, 2, 1, .25), contact=.1, lisse=0)
        S.libre(np.hypot(XX - x, YY - y) < 1.7 * k, .95, 'or')
    S.groupe('torse')
    fente([(308, 236), (302, 246), (309, 256), (300, 268), (306, 282)], 2.3, 0); fente([(309, 256), (317, 261), (318, 270)], 1.6, 3); fente([(302, 246), (293, 251)], 1.1, 5)
    fleur(311, 243, 1.0, 12)
    S.groupe('jambe')
    fente([(220, 338), (229, 346), (227, 357), (238, 364), (240, 374)], 2.5, 2); fente([(229, 346), (238, 344), (246, 351)], 1.7, 6)
    fleur(228, 334, 1.05, 18)


def epines(S):
    """Les hérissons : une rangée d'épines bleu-violet perce la crinière, de la nuque au haut du dos, avec des blocs décalés."""
    S.groupe('epines')
    E = [(362, 100, 32, 246), (344, 98, 42, 240), (324, 98, 47, 235), (303, 100, 48, 229), (282, 104, 45, 223), (262, 110, 38, 217), (244, 119, 29, 210)]
    for i, (x, y, l, a_) in enumerate(E):
        L = loc(x, y, a_); m = forme(L((-7, -8), (l * .45, -5.4), (l, -2, 1), (l * .42, 6.4), (-7, 9)))
        cote = (YY - y) * math.cos(math.radians(a_)) - (XX - x) * math.sin(math.radians(a_)); lg = (XX - x) * math.cos(math.radians(a_)) + (YY - y) * math.sin(math.radians(a_))
        clair = cote > 0                                     # deux pans, l'arête au milieu
        v = np.where(clair, .60, .34) - .012 * i + .10 * np.clip(lg / l, 0, 1) - .20 * (lg < 5)
        S.poser(m, v, 'violet', ombre=(5, 6, 3, .3), trait=.10, lisse=0); S.ton(m & (np.abs(cote) < .8) & (lg > 4), .16)
        q = m & ~clair & (lg < l * .7); S.V[q] = (.42 + .1 * (lg > l * .35))[q]; S.R[q] = NOMS.index('glace')
    for x in (355, 334, 313, 292, 271, 252):                 # la crinière repasse sur le pied des épines
        meche(S, [(x + 9, 105 + (300 - x) * .06 + 3), (x, 102 + (300 - x) * .10 + 4), (x - 17, 106 + (300 - x) * .15 + 4)], 4, .56, 2, (2, 3, 2, .2))
    # blocs de pixels décalés
    for x, y, w, h, d in ((292, 66, 14, 4, 5), (326, 58, 12, 3, -5), (258, 84, 13, 4, -4), (346, 72, 10, 3, 4)):
        sl = (slice(y, y + h), slice(x - 6, x + w + 6)); g = S.e
        for n in ('V', 'R', 'O', 'fixe'): c = getattr(g, n)[sl].copy(); getattr(g, n)[sl] = np.roll(c, d, 1)
        S.libre((XX >= x + d * 2) & (XX < x + d * 2 + 4) & (YY >= y) & (YY < y + 2), .72, 'violet')


def feux(S):
    """Le souffle qui sort de la gorge, en trois tailles ; le rayon, lui, est un effet du jeu."""
    for n, (long, haut_) in enumerate(((34, 8), (64, 12), (86, 16))):
        S.groupe('feu%d' % n); rng = np.random.default_rng(n + 2); niv = np.zeros((H, W), int)
        for k, f in ((1, 1.0), (2, .74), (3, .50), (4, .28)):
            z = Ruban([(414, 176), (440, 184), (414 + long * f, 186)], [6 * f, haut_ * f, haut_ * f * .8, haut_ * f * .4]).m
            for j in range(3 + 2 * n):
                x = 430 + (long - 20) * j / (2 + 2 * n); sg = 1 if j % 2 else -1; l = haut_ * (1.1 + rng.random() * .6) * f
                z |= Ruban([(x, 184 + sg * haut_ * .2), (x + l * .7, 184 + sg * l * .72), (x + l * 1.5, 184 + sg * l * .60), (x + l * 2.3, 184 + sg * l * .92)], [haut_ * .5 * f, haut_ * .46 * f, haut_ * .28 * f, .4]).m
            niv = np.where(z, k, niv)
        for k, v in ((1, .42), (2, .58), (3, .78), (4, .97)): S.libre(niv == k, v, 'violet')


# ================================================================== CRINIÈRE, TÊTE
def col_givre(S):
    """Col de fourrure givrée à la base du cou."""
    r = Ruban([(286, 170), (304, 198), (340, 218), (384, 220), (404, 206)], [10, 12, 12, 11, 7])
    m = np.abs(r.u) < 1 + .30 * np.abs(np.sin(r.t * r.L / 7)) * (r.u > 0) + .1 * np.sin(r.t * r.L / 2.2)
    m &= r.d < 18; v = .50 + .42 * eclaire(gonfle(m, 9), m) + .10 * np.sin(r.t * r.L / 2.4 + r.u * 2) - bosse(384, 214, 26, 20, .22) - .16 * (r.u < -.4)
    S.poser(m, v, 'toile', ombre=(4, 7, 3, .34), trait=.14)
    for t in np.linspace(.08, .85, 9):
        c = r.C[int(t * (len(r.C) - 1))]; griffe(S, [c + (0, 8), c + (1, 13), c + (1, 19)], 2.3, 'glace', .6, None)


def nuque(S):
    """Épines de la nuque, l'une décalée d'un pixel comme une image abîmée."""
    for i, (x, y, l, a) in enumerate(((352, 116, 26, 214), (334, 122, 30, 208), (318, 134, 32, 203), (302, 146, 30, 198), (288, 160, 24, 192))):
        e = loc(x, y, a)((0, 0), (l * .5, 2), (l, -3)); griffe(S, e, 7, 'violet', .30 - .01 * i)
        if i in (1, 3):
            q = (YY.astype(int) - y + 40) % 9 < 2; s = q & (np.hypot(XX - x, YY - y) < l + 4) & (XX < x); S.V[s] += .14


def criniere(S):
    """Les longs cheveux d'argent de Kael : masse sombre, mèches moyennes, puis les éclats."""
    R0 = (374, 104)
    fond = [([(384, 112), (340, 104), (292, 112), (250, 106), (206, 92)], 15), ([(380, 116), (334, 118), (286, 134), (240, 132), (194, 118)], 16),
            ([(376, 122), (330, 134), (290, 158), (262, 196), (250, 240)], 15), ([(374, 124), (336, 144), (306, 178), (292, 220), (298, 262)], 14)]
    for i, (P, w) in enumerate(fond): meche(S, P, w, .24, 4, (6, 9, 5, .34), graine=i)
    mil = [([(386, 104), (344, 88), (298, 92), (258, 82), (226, 62)], 9), ([(384, 108), (340, 98), (290, 108), (244, 98), (200, 76)], 10),
           ([(382, 112), (334, 110), (284, 126), (236, 122), (186, 104)], 10), ([(380, 114), (330, 122), (282, 146), (244, 152), (204, 142)], 10),
           ([(376, 120), (326, 136), (290, 166), (272, 208), (274, 246)], 9), ([(376, 122), (338, 146), (314, 184), (302, 216), (300, 246)], 9),
           ([(380, 124), (350, 150), (334, 186), (328, 206), (332, 226)], 7.5)]
    for i, (P, w) in enumerate(mil): meche(S, P, w, .50 - .012 * i, 3, eclat=.26 + .03 * i, graine=i * 1.7)
    haut = [([(388, 100), (350, 90), (306, 98), (268, 92), (240, 76)], 5.5), ([(386, 104), (344, 102), (300, 116), (256, 114), (214, 96)], 6),
            ([(384, 108), (342, 112), (300, 134), (262, 142), (226, 134)], 6), ([(380, 114), (338, 128), (302, 160), (288, 198), (286, 232)], 5.5),
            ([(380, 118), (346, 138), (322, 172), (314, 204), (314, 228)], 5), ([(386, 118), (366, 142), (354, 172), (350, 196), (354, 216)], 4.5)]
    for i, (P, w) in enumerate(haut): meche(S, P, w, .68 - .015 * i, 2, (3, 4, 2, .2), eclat=.22 + .05 * i, graine=i * 2.3)


def tete_details(S):
    # crocs du haut puis défenses du bas, plantées dans la gencive
    S.ligne([(424, 167), (450, 169), (478, 170), (500, 172)], rampe='rose', v=.42, ep=1.6)
    for x, y, l, w in ((430, 167, 9, 3), (442, 168, 13, 3.6), (454, 169, 9, 3), (465, 169, 14, 3.8), (477, 169, 9, 3), (489, 171, 13, 3.6)):
        griffe(S, [(x, y - 1), (x + .5, y + l * .55), (x + 2.5, y + l)], w, 'os', .66)
    S.groupe('dents_bas')
    for x, y, l, w in ((437, 193, 14, 4), (456, 197, 13, 3.6), (474, 196, 22, 5), (490, 191, 15, 3.6)):
        griffe(S, [(x, y + 2), (x + 1.5, y - l * .5), (x + 5, y - l)], w, 'os', .72)
    r = Ruban([(420, 188), (450, 197), (480, 196), (500, 188)], [2.4, 3, 3, 1.6]); S.poser(r.m, volume(r, .52, .5), 'peau', ombre=None)
    S.groupe('crane2')
    # narine, plis du museau
    S.ligne([(500, 149), (505, 152), (506, 157)], dv=-.45, ep=1.4); S.ligne([(497, 146), (503, 147)], dv=.18, ep=.7)
    for P in ([(470, 142), (478, 150), (476, 158)], [(458, 138), (467, 147), (464, 156)], [(448, 134), (456, 144), (453, 153)]):
        S.ligne(P, dv=-.16, ep=.7); S.ligne([(x + 1.4, y) for x, y in P], dv=.09, ep=.6)
    # plaque de métal : elle remplace la tempe et l'orbite, bord mangé par la peau
    m = forme([(392, 112), (412, 104, 1), (430, 112), (446, 126, 1), (462, 134, 1), (450, 146), (434, 148, 1), (420, 160, 1), (402, 154), (394, 138, 1), (386, 126)])
    v = .74 + .7 * eclaire(gonfle(m, 5), m) - .0038 * (XX - 392) - .0042 * (YY - 112)
    S.poser(m, v, 'acier', ombre=(2, 3, 2, .34), trait=.22)
    bd = m & ~ndi.binary_erosion(m); S.V[bd & (XX + YY < 556)] = .90; S.V[bd & (XX + YY >= 556)] = .22; S.O[bd] = 0
    for P in ([(398, 122), (416, 118), (430, 112)], [(400, 140), (414, 144), (422, 158)], [(434, 147), (440, 138), (452, 134)]):
        S.ligne(P, dv=-.28, ep=.7, lisse=False); S.ligne([(x + 1, y + 1) for x, y in P], dv=.14, ep=.6, lisse=False)
    for x, y in ((396, 128), (404, 110), (411, 150), (456, 137), (426, 153)): S.libre(np.hypot(XX - x, YY - y) < 1.4, .84, 'acier'); S.ton(np.hypot(XX - x - 1.4, YY - y - 1.4) < 1, -.2)
    # arcade de peau lourde au-dessus de l'œil rouge
    o = forme([(412, 130, 1), (424, 126), (438, 132), (445, 139, 1), (430, 143), (418, 140)]); S.poser(o, .08, 'noir', ombre=None)
    o = forme([(416, 132, 1), (426, 130), (440, 138, 1), (430, 141), (420, 138)]); S.libre(o, .58, 'rouge')
    S.libre(((XX - 429) / 5) ** 2 + ((YY - 135.6) / 3) ** 2 < 1, .80, 'rouge'); S.libre(((XX - 429.5) / 2) ** 2 + ((YY - 135) / 1.6) ** 2 < 1, .95, 'rouge')
    for x in (446, 449, 452, 456, 461): S.libre((XX.astype(int) == x) & (YY.astype(int) == 139 + (x - 446) // 6), .6, 'rouge')
    a = forme([(398, 118), (416, 114), (434, 120), (452, 134, 1), (446, 136), (428, 128), (410, 127)]); S.poser(a, .56 + .6 * eclaire(gonfle(a, 5), a), 'peau', ombre=(1, 4, 2, .4), trait=.1)
    couture(S, [(388, 128), (394, 144), (404, 157)], 5, 2.6); puce(S, 404, 162, 30, .9)
    marque(S)
    S.groupe('dents_bas'); veine(S, [(408, 165), (418, 172), (432, 176)], (.9, .6, .4)); S.groupe('crane2')


def marque(S):
    """Mikratos : la peinture de guerre, une balafre rouge en dents de scie qui traverse l'œil, sur la peau seulement."""
    for P in ([(424, 100, 1), (433, 104, 1), (440, 121, 1), (447, 124, 1), (450, 137, 1), (440, 131, 1), (437, 124, 1), (430, 122, 1)],
              [(447, 146, 1), (455, 143, 1), (458, 153, 1), (464, 155, 1), (466, 168, 1), (459, 167, 1), (456, 158, 1), (450, 157, 1)],
              [(441, 100, 1), (447, 103, 1), (454, 119, 1), (450, 120, 1)], [(465, 140, 1), (470, 141, 1), (476, 156, 1), (471, 154, 1)]):
        m = angles(P) & (S.G['crane'].R >= 0) & ((S.R < 0) | (S.R == NOMS.index('peau')))
        fond = np.where(S.R >= 0, S.V - S.O * .5, S.G['crane'].V - .30 * (1 - np.exp(-S.G['crane'].O / .30)))
        S.V[m] = np.clip(fond * .75 + .26, .30, .68)[m]; S.R[m] = NOMS.index('rouge'); S.O[m] = 0; S.fixe[m] = True


def couronne(S):
    """La couronne de Kael, fondue et soudée au crâne entre les cornes."""
    r = Ruban([(376, 112), (394, 100), (418, 98), (440, 112)], [4, 5, 5, 3.4]); S.poser(r.m, volume(r, .46, .8), 'acier', ombre=(2, 5, 2, .4), trait=.2, lisse=0)
    for P, w in (([(384, 106), (376, 90), (382, 74)], 4), ([(396, 100), (392, 78), (402, 56)], 5), ([(410, 97), (412, 80), (424, 62)], 4.6), ([(424, 100), (430, 86), (444, 76)], 4)):
        k = Ruban(P, [w, w * .8, w * .55, w * .7, .5]); S.poser(k.m, volume(k, .54, .9), 'acier', ombre=(2, 3, 2, .3), trait=.2, lisse=0)
    for x, y, l in ((386, 110, 10), (398, 105, 15), (410, 103, 9), (423, 106, 12)):    # coulures de métal
        k = Ruban([(x, y), (x + .5, y + l)], [2.6, 1.6, 2.2], False); S.poser(k.m, volume(k, .56, .9), 'acier', ombre=(1, 2, 1, .3), trait=.15, lisse=0)
    m = np.abs(XX - 408) / 4 + np.abs(YY - 98) / 5.5 < 1; S.libre(m, .5 + .25 * (XX + YY < 505), 'violet'); S.libre(np.hypot(XX - 407, YY - 96) < 1, .95, 'violet')


# ================================================================== BRAS-CROCODILE, CHAÎNES
def croco(S):
    """Le poing est devenu une gueule de crocodile ; un vortex noir s'ouvre au fond."""
    L = loc(300, 327, 17, 1.12)
    S.groupe('croco_fond')
    g = forme(L((14, -4), (40, -6), (66, -2), (62, 22), (34, 16), (16, 10))); S.poser(g, .10 + .02 * (XX - 316) / 10, 'rose', ombre=(4, 5, 3, .3))
    # vortex
    x, y = L((34, 6)); rr = np.hypot((XX - x), (YY - y) * 1.1); an = np.arctan2(YY - y, XX - x)
    S.libre(rr < 13, .36, 'violet'); S.libre((rr < 12.4) & (np.sin(an * 2 + rr * .75) > .25), .62, 'violet'); S.libre((rr < 11) & (np.sin(an * 2 + rr * .75) > .8), .8, 'violet'); S.libre(rr < 5, .02, 'noir')
    S.groupe('croco_bas')
    b = forme(L((-16, 4), (-4, 20), (18, 26), (44, 36), (72, 46), (88, 46), (92, 38, 1), (74, 34), (50, 24), (30, 14), (18, 4), (0, -4)))
    v = .42 + .8 * eclaire(gonfle(b, 9), b, 1); S.poser(b, v, 'croco', ombre=(6, 8, 4, .36), trait=.12)
    for i in range(6):
        p = L((34 + i * 9, 15.5 + i * 4.0), (36 + i * 9, 7 + i * 4)); griffe(S, p, 3, 'os', .68, None)
    S.groupe('croco_haut')
    h = forme(L((-20, 8), (-22, -10), (-10, -22), (6, -27), (16, -33), (28, -31), (36, -22), (56, -17), (80, -16), (90, -21), (102, -18), (108, -8, 1), (100, -2), (76, -3), (52, -2), (32, 3), (14, 10), (-2, 14)))
    v = .52 + .75 * eclaire(gonfle(h, 13), h, 1.2) + bosse(*L((10, -20)), 26, 12, .10)
    S.poser(h, v, 'croco', ombre=(5, 7, 3, .36), trait=.14)
    for i in range(8):
        p = L((34 + i * 9, -3 - (i > 5) * 1.5), (36 + i * 9, 5 + (i % 2) * 3.5)); griffe(S, p, 2.8 + .5 * (i % 2), 'os', .7)
    # écailles : rangs de plaques sur le dessus du museau
    for i in range(8):
        r = Ruban(L((40 + i * 7.4, -16.5), (44 + i * 7.4, -10), (42 + i * 7.4, -5)), [.8]); q = r.m & h; S.V[q] -= .16; S.ton(np.roll(q, 1, 1) & h, .10)
    for i, x in enumerate((-14, -4, 44, 54, 64, 74)):
        y = -21 + 5 * (x < -8) - 1 * (x > 40) + 5 * (x > 40) - (x > 40) * 1; k = 5 if x < 20 else 3.6
        griffe(S, L((x, y + 2), (x - 1, y - k), (x - 4, y - k * 1.9)), k, 'croco', .60)
    # œil fendu sous sa crête
    x, y = L((21, -22)); S.poser(((XX - x) / 7) ** 2 + ((YY - y) / 5) ** 2 < 1, .14, 'croco', ombre=None); S.libre(((XX - x) / 5) ** 2 + ((YY - y) / 3.2) ** 2 < 1, .82, 'or')
    S.libre((np.abs(XX - x) < .8) & (np.abs(YY - y) < 3.4), .02, 'noir'); r = Ruban(L((10, -27), (20, -29), (32, -25)), [3, 3.6, 2.4]); S.poser(r.m, volume(r, .62, .8), 'croco', ombre=(1, 3, 1, .3), trait=.1)
    S.ligne([L((97, -14)), L((101, -12))], dv=-.4, ep=1.3)
    S.groupe('crochet')
    # crochet d'acier qui sort de la mâchoire du bas
    c = Ruban(L((60, 38), (62, 58), (52, 78), (30, 80), (20, 62), (26, 50)), [4.6, 4.8, 5, 4.6, 3.4, .6]); S.poser(c.m, volume(c, .52, .95), 'acier', ombre=(4, 5, 3, .3), trait=.2, lisse=0)
    r = Ruban(L((52, 34), (70, 41)), [6, 6], False); S.poser(r.m, volume(r, .5, .8), 'or', ombre=(2, 3, 2, .3), trait=.2, lisse=0)
    S.groupe('croco_haut')
    # gantelet : deux bagues d'acier que la peau avale par-dessus
    for x, w, t in ((-31, 5, .40), (-22, 7.5, .50)):
        r = Ruban(L((x + 2, -21), (x + 6, 0), (x, 20)), [w, w * 1.1, w]); v = t + .55 * eclaire(r.dome(), r.m) - .34 * (r.t - .35)
        S.poser(r.m, v, 'acier', ombre=(4, 5, 3, .34), trait=.2, lisse=0); S.ton(r.m & (np.abs(r.u + .55) < .13), .14)
    for t in (.18, .5, .82): c = r.C[int(t * (len(r.C) - 1))]; S.libre(np.hypot(XX - c[0], YY - c[1]) < 1.7, .86 - .4 * t, 'acier')
    for q, w in ((-9, 5.5), (10, 6)):
        r = Ruban(L((-50, q - 1), (-36, q), (-25, q + 1)), [w * .7, w, w * .6, .5]); S.poser(r.m, volume(r, .50 - q * .008, .5), 'peau', ombre=(1, 3, 2, .26))
    puce(S, *L((-6, -6)), 15, 1.1); veine(S, [L((-2, 2)), L((8, 0)), L((18, -10))], (1, .7, .4))


def chaine(S, pts, pas=7.5, k=1.0, base=.52):
    r = Ruban(pts, [1]); n = int(r.L / pas)
    for i in range(n + 1):
        j = min(int(i * pas / r.L * (len(r.C) - 1)), len(r.C) - 1); c, a = r.C[j], math.degrees(math.atan2(r.T[j, 1], r.T[j, 0]))
        L = loc(c[0], c[1], a, k)
        if i % 2:
            q = Ruban(L((-5, 0), (5, 0)), [1.7, 1.7], False); S.poser(q.m, volume(q, base, .6), 'acier', ombre=(2, 3, 1, .3), trait=.2, lisse=0)
        else:
            m = forme(L((-6, 0), (-3, -4), (3, -4), (6, 0), (3, 4), (-3, 4))); t = forme(L((-3.4, 0), (-2, -1.6), (2, -1.6), (3.4, 0), (2, 1.6), (-2, 1.6)))
            S.poser(m & ~t, base + .5 * eclaire(gonfle(m, 3), m), 'acier', ombre=(2, 3, 1, .3), trait=.2, lisse=0)


def lame(S, x, y, ang, k=1.0):
    """Lame de guerre courbe, tranchant rougi à la forge."""
    L = loc(x, y, ang, k)
    m = forme(L((0, -4), (16, -9), (40, -13), (66, -8), (86, 6, 1), (66, 6), (48, 5), (40, 11, 1), (34, 6), (18, 6), (0, 4)))
    dy = ((YY - y) * math.cos(math.radians(ang)) - (XX - x) * math.sin(math.radians(ang))) / k
    v = .46 + .5 * eclaire(gonfle(m, 5), m) + .10 * (dy < -3); S.poser(m, v, 'acier', ombre=(4, 5, 3, .3), trait=.2, lisse=0)
    d = ndi.distance_transform_edt(m); q = m & (d < 3.2) & (dy > 0); S.V[q] = np.where(d < 1.8, .72, .5)[q]; S.R[q] = NOMS.index('braise')
    r = Ruban(L((8, -2), (30, -5), (56, -3)), [1.1, 1.2, .5]); S.V[r.m] = .12
    r = Ruban(L((-16, 0), (0, 0)), [3, 3.4], False); S.poser(r.m, volume(r, .45, .7) - .2 * (np.sin(r.t * 22) > .4), 'noir', trait=.2, lisse=0)
    r = Ruban(L((1, -8), (1, 8)), [2.6, 3, 2.6], False); S.poser(r.m, volume(r, .52, .8), 'or', ombre=(2, 2, 1, .3), trait=.2, lisse=0)


def chaines(S):
    """La chaîne prise dans l'avant-bras, une lame à chaque bout."""
    S.groupe('chaine')
    for P in ([(236, 306), (250, 295), (272, 296)],):
        S.ligne([(a + 1, b + 5) for a, b in P], dv=-.22, ep=[1, 2.4, 1]); chaine(S, P, 7)
    S.groupe('lame2'); chaine(S, [(236, 300), (212, 304), (188, 312), (172, 324)], 7); lame(S, 166, 334, 116, .84)
    S.groupe('lame1'); chaine(S, [(236, 300), (224, 312), (213, 326), (208, 342)], 7); lame(S, 207, 354, 98, .92)


# ================================================================== EFFETS
def effets_fond(S):
    """L'aura de flammes noires de Kael : une seule nappe accrochée au dos, à langues inégales."""
    base = [(172, 236), (180, 196), (204, 160), (240, 136), (280, 122), (320, 104), (352, 92)]
    C = Ruban(base, [1]).C; T = [(.05, 40, -16, 13), (.19, 58, -10, 15), (.33, 50, 6, 15), (.46, 84, -8, 17), (.60, 66, 10, 16), (.73, 88, -4, 17), (.87, 58, 8, 14), (.97, 70, -8, 12)]
    niv = np.zeros((H, W))
    for k, f in ((1, 1.0), (2, .74), (3, .46)):
        nappe = Ruban(base, [16 - k * 3]).m
        for t, l, dx, w in T:
            x, y = C[int(t * (len(C) - 1))]; l2 = l * f; w2 = w * (1.12 - .22 * k)
            r = Ruban([(x, y + 8), (x + dx, y - l2 * .34), (x - dx * .7, y - l2 * .7), (x + dx * .6, y - l2)], [w2, w2, w2 * .66, w2 * .30, .4]); nappe |= r.m
        niv = np.where(nappe, k, niv)
    for k, v in ((1, .16), (2, .30), (3, .45)): S.libre(niv == k, v, 'violet', dessous=True)


def eclair(S, a, b, graine, v=.9):
    """L'éclair de Naviraze ; il fait un détour pour serrer la bulle GPS éteinte."""
    rng = np.random.default_rng(graine); q = np.array(BULLE, float); P = []
    for u, w, n in ((np.array(a, float), q - (8, 1), 4), (q + (8, 2), np.array(b, float), 4)):
        d = w - u; p = np.array([-d[1], d[0]]) / np.hypot(*d)
        P.append([u + d * (i + (rng.uniform(-.25, .25) if 0 < i < n else 0)) / n + p * (0 if i in (0, n) else (-1) ** (i + graine) * rng.uniform(3, 7)) for i in range(n + 1)])
    tour = [q + 9.4 * np.array([math.cos(t), math.sin(t)]) * rng.uniform(.92, 1.12) for t in np.linspace(math.pi, 2 * math.pi, 7)]
    tour2 = [q + 9.4 * np.array([math.cos(t), math.sin(t)]) * rng.uniform(.92, 1.12) for t in np.linspace(math.pi, 0, 7)]
    Q = [P[0] + tour + P[1], tour2]
    for e in Q: S.libre(Ruban(e, [1.3, 1.3], False).m, .62, 'violet')
    for e in Q[:1]: S.libre(Ruban(e, [.6], False).m, .97, 'violet')
    c = P[1][2]; S.libre(Ruban([c, c + (3, 8), c + (-1, 15)], [1.1, .5], False).m, .62, 'violet')


BULLE = (430, 24)


def bulle(S):
    """La petite bulle GPS : verre éteint, flèche morte au milieu."""
    x, y = BULLE; d = np.hypot(XX - x, YY - y); S.groupe('bulle')
    S.libre(d < 7.6, .10, 'cheveu'); S.libre(d < 6.6, .40 - .02 * ((XX - x) + (YY - y)), 'acier')
    S.libre((d < 5.4) & (d > 4.2) & (XX < x) & (YY < y), .80, 'acier')
    S.libre(angles([(x, y - 4), (x + 3.4, y + 3.4), (x, y + 1.6), (x - 3.4, y + 3.4)]), .10, 'noir')
    S.libre(angles([(x, y - 3), (x, y + 1.4), (x - 2.4, y + 2.4)]), .46, 'violet')


def effets(S):
    S.groupe('gueule')                                       # souffle psychique qui couve dans la gorge
    for P, w in (([(420, 180), (440, 184), (462, 180), (486, 184)], 5), ([(424, 186), (446, 190), (470, 187)], 3.4)):
        r = Ruban(P, [w * .8, w, w * .7, .4]); c = 1 - np.abs(r.u); q = r.m & (S.R >= 0); S.libre(q, .5 + .4 * np.floor(c * 3) / 3, 'violet')


def dessiner():
    S = Toile(); g = S.groupe
    g('aile_loin'); aile_loin(S); queues(S); g('aile_proche'); aile_proche(S); g('manteau'); manteau(S)
    g('jambe_loin'); corps_loin(S); S.transferer('jambe_loin', 'botte_loin', YY >= 414); botte(S, 384, True); g('canon'); bras_canon(S)
    g('armure'); armure(S); g('torse'); torse(S); ventre(S); cotes(S)
    g('jambe'); jambe(S); jambe_meca(S); fissures(S); S.transferer('jambe', 'botte', YY >= 414); botte(S, 274); g('tunique'); tunique(S)
    g('cou'); cou(S); g('col'); col_givre(S)
    g('corne_loin'); corne(S, [(424, 100), (430, 74), (450, 50), (480, 38)], [11, 10, 8, 6, 3.5, .5], loin=True)
    tete(S); g('criniere'); criniere(S); epines(S); g('crane2'); tete_details(S); g('crane2'); couronne(S)
    corne(S, [(382, 112), (358, 92), (346, 62), (358, 32), (386, 12)], [13, 13, 11, 8.5, 6, 3.4, .5])
    bras(S); g('cage'); cage_bras(S); epauliere(S); chaines(S); croco(S)
    for n in range(3): g('eclair%d' % n); eclair(S, (386, 14), (480, 38), (7, 12, 23)[n])
    bulle(S); g('aura'); effets_fond(S); effets(S); feux(S)
    return S


if __name__ == '__main__':
    im = dessiner().image()
    im.save(sys.argv[1] if len(sys.argv) > 1 else 'hd_kaiju_v3.png')
    a = np.asarray(im); print(im.getbbox(), len(np.unique(a[a[..., 3] > 0][:, :3], axis=0)), 'couleurs')
