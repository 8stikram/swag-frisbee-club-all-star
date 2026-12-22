# -*- coding: utf-8 -*-
# La planche des 3 SWAG FRISBEE ZORD (ch. 10) : x2 avec étiquettes, kaiju et Léon à la même
# échelle, gros plans x4, contrôle en gris.
#   py planche_zord.py  -> apercus_zord.png
import os, sys
import numpy as np
from PIL import Image, ImageDraw
from concurrent.futures import ProcessPoolExecutor
ICI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, ICI)
OR_ = (255, 200, 90); FOND = (60, 66, 60); ENCRE = (244, 240, 230); GRIS = (176, 182, 174); FONCE = (40, 44, 40)
TITRES = {'a': ('A. Le super-robot', "massif, le vaisseau fait un visage dans le poitrail, poing en avant"),
          'b': ('B. Le robot réaliste', "héroïque, panneaux nets, grande aile, épée rose et disque-bouclier"),
          'c': ('C. Le géant vivant', "élancé, voûté, griffes, muscles sous le blindage, lumière aux joints")}
GRANDS = {'Le vaisseau': 'torse, verrière, bande rose', 'Luminae': 'aile de lumière', 'Luminae (cœur)': 'cristal dans la poitrine', 'Lapins crétins': 'tête, oreilles-antennes, incisives',
          'Neegy': "main d'or massif", 'Gardiens du Nord': 'avant-bras-beffroi', 'Jingle': 'épaulière-cloche', 'Winston': 'bras bleu, bobine tesla', 'Jinx': 'lance-roquettes à dents',
          'Triade de Targon': 'soleil et lune', 'Zaun': 'tuyaux verts', 'Casino': 'ceinture 777', 'Massine': 'mollets caissons de basses', 'Flo, Noé, Mata': 'pieds-rollers néon',
          'Swag Frisbee Club': 'le disque géant', 'Sora': 'clé-épée dans le dos'}
PETITS = {'Bâtisseur': "fusée d'appoint", 'Mr Feast': 'porte de coffre', 'Bulldozer': 'genouillère-casque', 'Pikuriffleur': 'antenne en éclair', 'Alberto': "trèfle d'or", 'Lapin-Roi': 'couronne'}


def police(t, gras=True):
    from PIL import ImageFont
    return ImageFont.truetype('arialbd.ttf' if gras else 'arial.ttf', t)


def un(l):
    """Dessine un robot et cherche où se voit chaque allié."""
    import importlib
    im, S = importlib.import_module('hd_zord_' + l).dessiner(); qs = [p['qui'] for p in S.P]; pts = {}; nbp = {}
    from scipy import ndimage as ndi
    pid = np.roll(S.pid, S.cale, 0); q = np.array(qs + [''], dtype=object)[pid]
    lum = np.array([p['r'] == 'lum' and p['lum'] == .5 for p in S.P] + [False])[pid]            # les plumes
    cr = np.array([p['qui'] == 'Luminae' and p['r'] == 'lum' and p['lum'] is None for p in S.P] + [False])[pid]
    for n in {**GRANDS, **PETITS}:
        m = cr if n == 'Luminae (cœur)' else lum if n == 'Luminae' else (q == n)
        nbp[n] = int(m.sum())
        if not m.any(): continue
        lab, k = ndi.label(ndi.binary_dilation(m)); lab = lab * m; g = 1 + np.argmax(np.bincount(lab.ravel(), minlength=k + 1)[1:]); d = ndi.distance_transform_edt(lab == g); y, x = np.unravel_index(d.argmax(), d.shape); pts[n] = (int(x), int(y))
    a = np.asarray(im); return im, pts, nbp, len(np.unique(a[a[..., 3] > 0][:, :3], axis=0))


def grand(im, k): return im.resize((im.width * k, im.height * k), Image.NEAREST)
def fondu(im, f=FOND): b = Image.new('RGBA', im.size, f + (255,)); b.alpha_composite(im); return b


def leon():
    import hd_anim as A
    A.utiliser('leon'); _, pal, image = A.rig(); im = Image.new('RGBA', (len(image[0]), len(image)), (0, 0, 0, 0)); px = im.load()
    for y, r in enumerate(image):
        for x, ch in enumerate(r):
            if ch != '.' and ch in pal: v = pal[ch].lstrip('#'); px[x, y] = tuple(int(v[i:i + 2], 16) for i in (0, 2, 4)) + (255,)
    return im.crop(im.getbbox())


def planche():
    with ProcessPoolExecutor(3) as ex: R = dict(zip('abc', ex.map(un, 'abc')))
    import hd_kaiju_v3 as K
    kj = K.dessiner().image(); kj = kj.crop(kj.getbbox()); le = leon()
    LE, HT = 330, 210; hm = max(r[0].getbbox()[3] - r[0].getbbox()[1] for r in R.values()) * 2; sol = HT + hm + 20
    larg = {l: (R[l][0].getbbox()[2] - R[l][0].getbbox()[0]) * 2 for l in R}
    L = 40 + sum(larg[l] + 2 * LE + 50 for l in R) + kj.width * 2 + 60 + le.width * 2 + 60
    yz = sol + 130; ZW, ZH = 290, 232; H = yz + ZH * 4 + 170
    P = Image.new('RGB', (L, H), FOND); d = ImageDraw.Draw(P)
    d.text((40, 24), 'Chapitre 10 — SWAG FRISBEE ZORD : 3 propositions', font=police(56), fill=ENCRE)
    d.text((40, 94), "Même plan de fusion, trois robots. Tout est à la même échelle (×2). En orange : les grandes parties. En blanc : les petits détails.", font=police(32, False), fill=GRIS)
    x = 40; centres = {}
    for l in 'abc':
        im, pts, nbp, nc = R[l][:4]; bb = im.getbbox(); g = grand(im.crop(bb), 2); gx = x + LE; gy = sol - g.height; P.paste(g, (gx, gy), g); centres[l] = x
        d.text((gx, HT - 62), TITRES[l][0], font=police(44), fill=OR_)
        P2 = {n: (gx + (p[0] - bb[0]) * 2 + 1, gy + (p[1] - bb[1]) * 2 + 1) for n, p in pts.items()}
        o = sorted(P2, key=lambda n: P2[n][0]); g_, d_ = o[:len(o) // 2], o[len(o) // 2:]
        for cote, ns in (('g', g_), ('d', d_)):
            ns = sorted(ns, key=lambda n: P2[n][1]); pas = 78; ys = [P2[n][1] - 20 for n in ns]
            for i in range(1, len(ys)): ys[i] = max(ys[i], ys[i - 1] + pas)
            exc = ys[-1] + 66 - (sol + 6)
            if exc > 0:
                ys[-1] -= exc
                for i in range(len(ys) - 2, -1, -1): ys[i] = min(ys[i], ys[i + 1] - pas)
            for n, y in zip(ns, ys):
                X, Y = P2[n]; gr = n in GRANDS; c = OR_ if gr else ENCRE; st = (GRANDS.get(n) or PETITS.get(n)); f1, f2 = police(28), police(21, False); w = max(d.textlength(n, font=f1), d.textlength(st, font=f2))
                x0 = x + 4 if cote == 'g' else gx + larg[l] + 22
                d.text((x0, y), n, font=f1, fill=c); d.text((x0, y + 33), st, font=f2, fill=GRIS)
                q = x0 + d.textlength(n, font=f1) + 8 if cote == 'g' else x0 - 8
                d.line([(q, y + 18), (X, Y)], fill=(222, 214, 190), width=1); d.ellipse([X - 4, Y - 4, X + 4, Y + 4], outline=(255, 244, 210), width=2)
        d.text((gx, sol + 14), TITRES[l][1], font=police(26, False), fill=ENCRE); x += larg[l] + 2 * LE + 50
        print(l, nc, 'couleurs', bb, {n: v for n, v in sorted(nbp.items(), key=lambda t: t[1])})
    g = grand(kj, 2); P.paste(g, (x, sol - g.height), g); d.text((x, sol + 14), 'le kaiju de Kael', font=police(28), fill=GRIS); x += g.width + 60
    g = grand(le, 2); P.paste(g, (x, sol - g.height), g); d.text((x - 6, sol + 14), 'Léon', font=police(28), fill=GRIS)
    d.line([(40, sol), (L - 40, sol)], fill=(96, 104, 96), width=2)
    x = 40
    for l, (cx, cy) in zip('abc', BUSTES):
        im = R[l][0]; z = (cx - ZW // 2, cy - ZH // 2, cx + ZW - ZW // 2, cy + ZH - ZH // 2); P.paste(grand(fondu(im, FONCE).crop(z).convert('RGB'), 4), (x, yz)); d.text((x, yz + ZH * 4 + 14), TITRES[l][0] + ', buste ×4', font=police(32), fill=OR_); x += ZW * 4 + 40
    y = yz; d.text((x, y - 50), 'Contrôle en gris, réduit à 25 % (agrandi ×3, puis taille réelle)', font=police(28), fill=GRIS)
    for k, l in enumerate('abck'):
        im = R[l][0] if l != 'k' else kj; im = im.crop(im.getbbox()); b = fondu(im).convert('L'); q = b.resize((b.width // 4, b.height // 4), Image.BOX); q3 = grand(q, 3); X = x + (k % 2) * 700; Yy = y + (k // 2) * 460
        P.paste(q3.convert('RGB'), (X, Yy)); P.paste(q.convert('RGB'), (X + q3.width + 20, Yy + q3.height - q.height)); d.text((X, Yy + q3.height + 6), 'kaiju' if l == 'k' else l.upper(), font=police(28), fill=OR_)
    x += 1420; d.text((x, y - 50), 'Silhouettes seules', font=police(28), fill=GRIS)
    for k, l in enumerate('abck'):
        im = R[l][0] if l != 'k' else kj; im = im.crop(im.getbbox()); n = Image.new('RGBA', im.size, (18, 20, 28, 255)); X = x + (k % 2) * 620; Yy = y + (k // 2) * 525; P.paste(n, (X, Yy), im); d.text((X, Yy + im.height + 4), 'kaiju' if l == 'k' else l.upper(), font=police(28), fill=OR_)
    P.save(os.path.join(ICI, 'apercus_zord.png')); print(P.size)


BUSTES = ((385, 240), (430, 250), (400, 240))
if __name__ == '__main__': planche()
