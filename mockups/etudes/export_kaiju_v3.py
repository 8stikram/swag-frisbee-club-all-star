# -*- coding: utf-8 -*-
# Export du KAIJU DE KAEL pour le jeu : les pièces de hd_kaiju_v3.py, les poses,
# un atlas PNG à palette et un petit module de données.
#   py export_kaiju_v3.py  ->  js/render/hd/geants/kaiju.png + kaiju.js
# Une pièce qui tourne est retournée ICI, une fois, à chaque angle dont elle a
# besoin (agrandie x8 au Scale2x, tournée, réduite : aucune couleur nouvelle,
# rien ne bave). Tout le reste (respiration, crinière, queues, chaînes) est un
# décalage de rangées ou de colonnes entières, fait par le lecteur geant.js.
import os, sys, math, json, pickle
import numpy as np
from PIL import Image
ICI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, ICI)
import hd_kaiju_v3 as K
SORTIE = os.path.join(ICI, '..', '..', 'js', 'render', 'hd', 'geants')
IPS = 12

# pivots au repos (repère de la toile 640 x 460, sol en y = 448)
EP, CO, PO, HC, TE, MA = (258, 200), (239, 284), (288, 317), (297, 332), (376, 156), (400, 152)
APN, APL, CAN, HP, HL = (228, 196), (392, 186), (396, 216), (264, 304), (362, 300)
PIV = {'aile_loin': APL, 'aile_proche': APN, 'canon': CAN, 'jambe': HP, 'jambe_loin': HL, 'bras_ht': EP, 'bras_av': CO, 'chaine': CO,
       'croco_fond': PO, 'croco_haut': PO, 'croco_bas': HC, 'crochet': HC, 'machoire': MA, 'gueule': MA, 'dents_bas': MA}
for n in ('corne_loin', 'crane', 'crane2', 'feu0', 'feu1', 'feu2'): PIV[n] = TE
PAS = {'aile_loin': 4, 'aile_proche': 4, 'canon': 4, 'jambe': 3, 'jambe_loin': 3, 'bras_ht': 6, 'bras_av': 6, 'chaine': 6, 'croco_fond': 6, 'croco_haut': 6, 'croco_bas': 6, 'crochet': 6}


# ------------------------------------------------------------------ poses
def lisse(x): return x * x * (3 - 2 * x)


def cles(u, *P):
    """Valeur entre des clés (moment, valeur), en douceur."""
    if u <= P[0][0]: return P[0][1]
    for (a, x), (b, y) in zip(P, P[1:]):
        if u <= b: return x + (y - x) * lisse((u - a) / (b - a))
    return P[-1][1]


S_ = lambda u, d=0.0: math.sin(2 * math.pi * (u - d))
BASE = dict(by=0, bx=0, lean=0, ty=0, hx=0, hy=0, ah=0, am=0, ap=0, al=0, a1=0, a2=0, a3=0, cm=0, ac=0, cx=0, av=0, ql=0, qa=5, ma=4, ml=0, pn=(0, 0), pf=(0, 0), feu=-1, vib=0)


def attente(u):
    return dict(ty=1.6 - 1.6 * math.cos(2 * math.pi * u) , hy=1.2 * (1 - math.cos(2 * math.pi * (u - .10))) - 0.2, ah=0 if u < .3 or u > .8 else -3, am=3 * max(0, S_(u, .1)),
                ap=-4 * (.5 - .5 * math.cos(2 * math.pi * u)), al=4 * (.5 - .5 * math.cos(2 * math.pi * u)),
                cm=cles(u, (.50, 0), (.56, 6), (.61, -24), (.66, 6), (.71, -24), (.80, 0)), a3=cles(u, (.48, 0), (.56, -6), (.72, -6), (.84, 0)))


def pas(u):
    """Un cycle = deux appuis ; pied au sol : il recule de FOULEE pendant que le monde avance."""
    def pied(v):
        v %= 1
        if v < .62: return 17 - 34 * v / .62, 0
        w = (v - .62) / .38; return -17 + 34 * lisse(w), -15 * math.sin(math.pi * w) ** .8
    n, l = pied(u + .31), pied(u + .81)
    choc = max(math.exp(-((u - .07) % 1) * 9), math.exp(-((u - .57) % 1) * 9))     # le poids tombe juste après l'appui
    return dict(by=1 + 6 * choc - 2 * abs(S_(u, .07)), bx=2 * S_(u, .3), lean=.03 + .02 * choc, ty=-2 * choc, hy=4 * choc - 1, ah=3 * round(choc), pn=n, pf=l, a1=-6 * S_(u, .1), a2=-6 * S_(u, .16),
                ac=4 * S_(u, .1), ap=-4 + 4 * choc, al=4 - 4 * choc, qa=7, ma=6, cm=-6 * choc)


def rugissement(u):
    o = cles(u, (0, 0), (.22, 0), (.38, 1), (.80, 1), (1, 0)); r = cles(u, (0, 0), (.20, 1), (.36, 0)); t = o > .95
    return dict(ty=3 * r - 5 * o, by=4 * r, lean=.06 * r - .11 * o, hx=-4 * o, hy=9 * r - 9 * o, ah=9 * r - 27 * o, am=27 * o + (3 * (int(u * 48) % 2) if t else 0), ap=-12 * r + 24 * o, al=12 * r - 24 * o,
                a1=6 * r + 12 * o, a2=-12 * o, a3=-6 * o, cm=6 * o, ac=-8 * o, cx=4 * o, ql=.16 * o, qa=5 + 5 * o, ma=4 + 5 * o, vib=1 if t else 0, feu=0 if t else -1)


def souffle(u):
    r = cles(u, (0, 0), (.36, 1), (.44, 1), (.52, 0)); o = cles(u, (.42, 0), (.54, 1), (.84, 1), (1, 0)); t = o > .95
    return dict(ty=-2 * r + 2 * o, by=3 * r + 2 * o, lean=-.12 * r + .10 * o, hx=-8 * r + 8 * o, hy=-3 * r + 6 * o, ah=-12 * r + 3 * o, am=6 * r + 21 * o, ap=8 * r - 8 * o, al=-8 * r + 4 * o,
                a1=12 * r + 6 * o, a2=0, ac=4 * r, cx=-6 * o, ql=.10 * r, qa=5 + 4 * o, ma=4 + 6 * o, ml=.05 * o, feu=-1 if u < .22 else 0 if o < .5 else (2 if int(u * 24) % 2 else 1) if o > .9 else 1, vib=1 if t else 0)


def coup(u):
    r = cles(u, (0, 0), (.30, 1), (.36, 1), (.48, 0)); o = cles(u, (.36, 0), (.50, 1), (.72, 1), (1, 0))
    return dict(bx=-8 * r + 24 * o, by=3 * r + 5 * o, lean=-.10 * r + .16 * o, hx=-2 * r + 4 * o, hy=3 * o, ah=-3 * r + 3 * o, am=6 * r + 12 * o, a1=24 * r - 72 * o, a2=-6 * r, a3=6 * r + 6 * o,
                cm=cles(u, (0, 0), (.30, 12), (.52, 18), (.58, -24), (.74, -24), (.86, 0), (1, 0)), ap=8 * r - 4 * o, al=-4 * r + 4 * o, ac=8 * o, cx=-12 * o, av=-6 * r + 22 * o, ql=.08 * o, qa=7, ma=6, pn=(cles(u, (.34, 0), (.48, 12), (.80, 12), (1, 0)), -5 * math.sin(math.pi * min(1, max(0, (u - .34) / .14))) - 4 * math.sin(math.pi * min(1, max(0, (u - .80) / .20)))))


def touche(u):
    c = cles(u, (0, 0), (.16, 1), (.36, .8), (1, 0))
    return dict(bx=-9 * c, by=3 * c, lean=-.12 * c, ty=2 * c, hx=-6 * c, hy=2 * c, ah=-9 * c, am=15 * c, a1=18 * c, a2=6 * c, a3=6 * c, cm=12 * c, ap=8 * c, al=-8 * c, ac=-8 * c, cx=-4 * c, ql=-.05 * c, qa=6, ma=7, vib=1 if .1 < u < .4 else 0)


ANIMS = [('attente', attente, 24, True), ('pas', pas, 16, True), ('rugissement', rugissement, 26, False), ('souffle', souffle, 26, False), ('coup', coup, 20, False), ('touche', touche, 9, False)]


# ------------------------------------------------------------------ squelette
def tourne(p, piv, a):
    c, s = math.cos(math.radians(a)), math.sin(math.radians(a)); x, y = p[0] - piv[0], p[1] - piv[1]
    return x * c - y * s, x * s + y * c


def angle(nom, a): q = PAS.get(nom, 3); return int(round(a / q)) * q


def pose(p, u, i):
    """Liste de tracés : (pièce, angle, x, y, déformation). x, y = décalage de son pivot ; déformation entière, faite par le jeu."""
    q = dict(BASE); q.update(p); D = {}; ph = 2 * math.pi * u
    vb = (1 if i % 2 else -1) * q['vib']
    B = (q['bx'], q['by']); T = (q['bx'] + vb * .6, q['by'] - q['ty'])
    def tronc(pt): return pt[0] + T[0] - q['lean'] * (pt[1] - 330), pt[1] + T[1]
    def rang(nom, y0, lin, amp=0, k=0, f=0, L=100): return ('r', y0, round(lin, 3), round(amp, 1), round(k, 4), round(f, 2), L)
    def dec(piv, W): return W[0] - piv[0], W[1] - piv[1]
    tr = rang('', 330, -q['lean']); O = {}
    def met(nom, a, d, w=None): O[nom] = (angle(nom, a) if nom in PIV else 0, int(round(d[0])), int(round(d[1])), w)
    for n in ('armure', 'torse', 'cage', 'col'): met(n, 0, T, tr)
    met('aura', 0, T, rang('', 236, -q['lean'], 3.5, .075, ph * 2, 120))
    met('aile_loin', q['al'], dec(APL, tronc(APL)), ('c', APL[0], 0, 2.5, .022, round(ph + 1, 2), 220))
    met('aile_proche', q['ap'], dec(APN, tronc(APN)), ('c', APN[0], 0, -3, -.020, round(ph, 2), 220))
    w = tronc(CAN); met('canon', q['ac'], (w[0] - CAN[0] + q['cx'], w[1] - CAN[1]))
    for n in ('manteau', 'tunique'): met(n, 0, (B[0], B[1] - q['ty'] * .3), rang('', 318, 0, 2.2, .045, ph + (1.5 if n == 'manteau' else 0), 90))
    for j in range(9): met('queue%d' % j, 0, B, ('c', 236, round(q['ql'] * (1 - j * .07), 3), round((q['qa'] + (j % 3)) * (1 if j % 2 else 1.25), 1), -.019, round(ph + j * 1.1, 2), 220))
    # jambes : la cheville suit le pied
    for n, b, h, (fx, fy), ch in (('jambe', 'botte', HP, q['pn'], (262, 404)), ('jambe_loin', 'botte_loin', HL, q['pf'], (370, 404))):
        x, y = ch[0] + fx - (h[0] + B[0]), ch[1] + fy - (h[1] + B[1])
        a = math.degrees(math.atan2(y, x) - math.atan2(ch[1] - h[1], ch[0] - h[0])); a = angle(n, a)
        rx, ry = tourne(ch, h, a); monte = (ch[1] + fy) - (h[1] + ry)      # ce qu'il manque se cache sous la tunique et dans la tige de la botte
        met(n, a, (B[0], B[1] + max(-12, min(3, (monte - B[1]) * .6)))); met(b, 0, (fx, fy))
    # tête
    n0 = tronc((TE[0], 200)); W = (n0[0] + q['hx'] + vb, n0[1] - 200 + TE[1] + q['hy']); dt = dec(TE, W); a = angle('crane', q['ah'])
    dc = dec((TE[0], 200), n0); met('cou', 0, dc, rang('', 206, -(dt[0] - dc[0]) / 60))
    O['cou'] = O['cou'][:2] + (int(round((dc[1] + dt[1]) / 2)), O['cou'][3])
    for n in ('corne_loin', 'crane', 'crane2', 'feu0', 'feu1', 'feu2'): met(n, a, dt)
    x, y = tourne(MA, TE, a); dm = (W[0] + x - MA[0], W[1] + y - MA[1]); am = angle('machoire', q['am'])
    for n in ('machoire', 'gueule', 'dents_bas'): met(n, a + am, dm)
    x, y = tourne((384, 106), TE, a); d = (W[0] + x - 384, W[1] + y - 106); mb = q['ma']
    met('criniere', 0, d, ('c', 382, q['ml'] - round(a * .004, 3), mb * 1.3, -.030, round(ph - .6, 2), 190))
    met('epines', 0, d, ('c', 382, q['ml'] - round(a * .004, 3), mb * .7, -.030, round(ph - .6, 2), 190))
    cn, cl = tourne((386, 14), TE, a), tourne((480, 38), TE, a); x, y = tourne(K.BULLE, TE, a); d = (W[0] + x - K.BULLE[0], W[1] + y - K.BULLE[1])
    pente = (cl[1] - cn[1]) / 94 - 24 / 94
    for n in ('eclair0', 'eclair1', 'eclair2'): met(n, 0, d, ('c', K.BULLE[0], round(pente, 3), 0, 0, 0, 100))
    met('bulle', 0, d)
    # bras avant
    W1 = tronc(EP); W1 = (W1[0] + q['av'], W1[1]); A1 = angle('bras_ht', q['a1']); x, y = tourne(CO, EP, A1); W2 = (W1[0] + x, W1[1] + y); A2 = angle('bras_av', q['a1'] * .5 + q['a2'])
    x, y = tourne(PO, CO, A2); W3 = (W2[0] + x, W2[1] + y); A3 = angle('croco_haut', A2 * .6 + q['a3'])
    x, y = tourne(HC, PO, A3); W4 = (W3[0] + x, W3[1] + y)
    met('bras_ht', A1, dec(EP, W1)); met('bras_av', A2, dec(CO, W2)); met('chaine', A2, dec(CO, W2))
    for n in ('croco_fond', 'croco_haut'): met(n, A3, dec(PO, W3))
    A4 = A3 + angle('croco_bas', q['cm'])
    for n in ('croco_bas', 'crochet'): met(n, A4, dec(HC, W4))
    x, y = tourne((236, 300), CO, A2); d = (W2[0] + x - 236, W2[1] + y - 300); bal = -.004 * (q['bx'] + 200 * q['lean'])
    met('lame1', 0, d, rang('', 300, bal, 4, .012, ph - .8, 130)); met('lame2', 0, d, rang('', 300, bal, 5, .012, ph - .2, 130))
    feu = q['feu']; ec = (i // 2) % 3 if i % 8 < 6 else -1
    vus = [n for n in K.ORDRE if not (n[:3] == 'feu' and n != 'feu%d' % feu) and not (n[:6] == 'eclair' and n != 'eclair%d' % ec)]
    bx, by = tourne((506, 182), TE, a); mx, my = tourne((408, 352), PO, A3)
    pts = dict(bouche=[round(W[0] + bx), round(W[1] + by), a], croco=[round(W3[0] + mx), round(W3[1] + my), A3], canon=[round(538 + O['canon'][1]), round(262 + O['canon'][2]), O['canon'][0]])
    return [(n,) + O[n] for n in vus], pts


# ------------------------------------------------------------------ pièces
def scale2x(a):
    p = np.pad(a, 1, mode='edge'); h, l = a.shape; o = np.zeros((h * 2, l * 2), a.dtype); c = a
    n, s, e, w = p[:-2, 1:-1], p[2:, 1:-1], p[1:-1, 2:], p[1:-1, :-2]; ok = (n != s) & (w != e)
    o[::2, ::2] = np.where(ok & (w == n), w, c); o[::2, 1::2] = np.where(ok & (n == e), e, c)
    o[1::2, ::2] = np.where(ok & (w == s), w, c); o[1::2, 1::2] = np.where(ok & (s == e), e, c); return o


def rogne(a):
    y, x = np.nonzero(a); return a[y.min():y.max() + 1, x.min():x.max() + 1], int(x.min()), int(y.min())


class Tourneur:
    def __init__(s, idx): s.idx = idx; s.grand = {}
    def __call__(s, nom, a):
        """(pixels, x, y) : x, y = coin haut gauche, dans le repère du repos."""
        img = s.idx[nom]
        if not a: return rogne(img)
        px, py = PIV[nom]
        if nom not in s.grand:
            c, x0, y0 = rogne(img); c = np.pad(c, 2); g = scale2x(scale2x(scale2x(c))); s.grand[nom] = (g, x0 - 2, y0 - 2)
        g, x0, y0 = s.grand[nom]; h, l = g.shape; R = int(math.hypot(max(abs(x0 - px), abs(x0 + l // 8 - px)), max(abs(y0 - py), abs(y0 + h // 8 - py)))) + 3
        Y, X = np.mgrid[-R:R + 1, -R:R + 1].astype(float); c, sn = math.cos(math.radians(a)), math.sin(math.radians(a))
        sx, sy = X * c + Y * sn + px - x0, -X * sn + Y * c + py - y0
        ix, iy = np.floor((sx + .5) * 8).astype(int), np.floor((sy + .5) * 8).astype(int); ok = (ix >= 0) & (iy >= 0) & (ix < l) & (iy < h)
        o = np.where(ok, g[np.clip(iy, 0, h - 1), np.clip(ix, 0, l - 1)], 0).astype(np.uint8)
        r, x, y = rogne(o); return r, x - R + px, y - R + py


def main():
    cache = os.path.join(os.environ.get('TEMP', '.'), 'kaiju_v3_pieces.pkl'); src = os.path.getmtime(K.__file__)
    if os.path.exists(cache) and os.path.getmtime(cache) > src: P, puces = pickle.load(open(cache, 'rb'))
    else:
        S = K.dessiner(); P = {n: np.asarray(im) for n, im in S.pieces().items()}; puces = S.puces; pickle.dump((P, puces), open(cache, 'wb'))
    coul = {(0, 0, 0, 0): 0}
    idx = {}
    for n, a in P.items():
        c = a.astype(np.uint32); k = np.where(c[..., 3] > 0, (c[..., 0] << 16) | (c[..., 1] << 8) | c[..., 2], 1 << 24); u, inv = np.unique(k, return_inverse=True)
        t = np.array([0 if z == 1 << 24 else coul.setdefault(int(z), len(coul)) for z in u], np.uint8); idx[n] = t[inv.reshape(k.shape)]
    pal = [(0, 0, 0)] + [((z >> 16) & 255, (z >> 8) & 255, z & 255) for z in list(coul)[1:]]
    tour = Tourneur(idx); images, cle = [], {}; anims = {}; noms = [n for n in K.ORDRE if n in idx]
    for nom, f, n, boucle in ANIMS:
        im = []
        for i in range(n):
            u = i / n if boucle else i / (n - 1); L, pts = pose(f(u), u if boucle else u * 2, i); t = []
            for (pc, a, x, y, w) in L:
                if (pc, a) not in cle: cle[pc, a] = len(images); images.append((pc, a) + tuple(tour(pc, a)))
                t.append([cle[pc, a], x, y] + ([['rc'.index(w[0])] + list(w[1:])] if w and (w[2] or w[3]) else []))
            im.append(dict(t=t, p=pts))
        anims[nom] = dict(boucle=boucle, images=im)
    # atlas : étagères, du plus haut au plus bas
    LA = 2048; o = sorted(range(len(images)), key=lambda k: -images[k][2].shape[0]); pos = {}; x = y = h = 0
    for k in o:
        a = images[k][2]
        if x + a.shape[1] > LA: x, y, h = 0, y + h, 0
        pos[k] = (x, y); x += a.shape[1]; h = max(h, a.shape[0])
    at = np.zeros((y + h, LA), np.uint8)
    for k, (X, Y) in pos.items(): a = images[k][2]; at[Y:Y + a.shape[0], X:X + a.shape[1]] = a
    im = Image.fromarray(at, 'P'); im.putpalette(sum((list(c) for c in pal), []) + [0] * (768 - 3 * len(pal)))
    os.makedirs(SORTIE, exist_ok=True); png = os.path.join(SORTIE, 'kaiju.png'); im.save(png, transparency=0, optimize=True)
    lp = []                                                    # puces, dans le repère de chaque image
    for (pc, a, img, x0, y0) in images:
        q = []
        for (g, x, y) in puces:
            if g == pc:
                if a: d = tourne((x, y), PIV[pc], a); x, y = PIV[pc][0] + d[0], PIV[pc][1] + d[1]
                q.append([int(round(x)) - x0, int(round(y)) - y0])
        lp.append(q)
    d = dict(sol=K.SOL, largeur=K.W, hauteur=K.H, ips=IPS, foulee=55, atlas='kaiju.png', pieces=noms, pivots={n: list(PIV[n]) for n in noms if n in PIV},
             images=[[noms.index(pc), a, *pos[k], img.shape[1], img.shape[0], x0, y0] + ([lp[k]] if lp[k] else []) for k, (pc, a, img, x0, y0) in enumerate(images)], anims=anims,
             eteinte='#%02x%02x%02x' % tuple(K.COUL['violet'][1]))
    js = os.path.join(SORTIE, 'kaiju.js')
    with open(js, 'w', encoding='utf8', newline='\n') as f:
        f.write('// FICHIER FABRIQUÉ par mockups/etudes/export_kaiju_v3.py : ne pas retoucher à la main.\n// Le kaiju de Kael (ch. 10) : où est chaque pièce dans kaiju.png, ses pivots, ses poses. Lu par geant.js.\n')
        f.write('export const KAIJU = ' + json.dumps(d, separators=(',', ':'), ensure_ascii=False) + ';\n')
    print('atlas', im.size, os.path.getsize(png) // 1024, 'Ko ;', 'données', os.path.getsize(js) // 1024, 'Ko ;', len(images), 'images de pièces ;', len(pal) - 1, 'couleurs')


if __name__ == '__main__': main()
