# -*- coding: utf-8 -*-
# La planche du SWAG FRISBEE ZORD v2 (ch. 10) : x3 étiqueté, l'ancien A à la même échelle,
# le face-à-face avec le kaiju, quatre gros plans x5, le contrôle en gris.
#   py planche_zord_v2.py  -> apercus_zord_v2.png
import os, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
from concurrent.futures import ProcessPoolExecutor
ICI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, ICI)
from planche_zord import police, grand, fondu, leon, OR_, FOND, ENCRE, GRIS, FONCE
GRANDS = {'Le vaisseau': 'torse-visage, verrière, bande rose', 'Luminae': "l'aile en lames de lumière", 'Luminae (cœur)': 'le cristal, qui éclaire le torse', 'Lapins crétins': 'tête, oreilles, incisives',
          'Neegy': "la main d'or massif", 'Gardiens du Nord': 'avant-bras-beffroi, feu de Susano', 'Jingle': "l'épaule-cloche blindée", 'Winston': 'bras bleu, bobine tesla', 'Jinx': 'lance-roquettes à dents',
          'Triade de Targon': 'le soleil et la lune', 'Zaun': 'les tuyaux verts', 'Casino': 'la ceinture 777', 'Massine': 'mollets caissons de basses', 'Flo, Noé, Mata': 'pieds-rollers néon',
          'Swag Frisbee Club': 'le disque géant, en auréole', 'Sora': 'la clé-épée, en travers du dos'}
PETITS = {'Bâtisseur': 'la fusée du mollet', 'Mr Feast': 'la porte de coffre', 'Bulldozer': 'le genou-casque de chantier', 'Pikuriffleur': "l'antenne en éclair", 'Alberto': "le trèfle d'or", 'Lapin-Roi': 'la couronne'}


def zord(_):
    import hd_zord_v2 as Z
    im, S = Z.dessiner(); pid = np.roll(S.pid, S.cale, 0); q = np.array([p['qui'] for p in S.P] + [''], dtype=object)[pid]
    lame = np.array([p['r'] == 'lame' for p in S.P] + [False])[pid]; cr = np.array([p['qui'] == 'Luminae' and p['r'] == 'lum' for p in S.P] + [False])[pid]; pts, nb = {}, {}
    for n in {**GRANDS, **PETITS}:
        m = cr if n == 'Luminae (cœur)' else lame if n == 'Luminae' else (q == n); nb[n] = int(m.sum())
        if m.any(): lab, k = ndi.label(m); g = 1 + np.argmax(np.bincount(lab.ravel(), minlength=k + 1)[1:]); d = ndi.distance_transform_edt(lab == g); y, x = np.unravel_index(d.argmax(), d.shape); pts[n] = (int(x), int(y))
    return im, pts, nb


def ancien(_): import hd_zord_a as A; return A.dessiner()[0]
def bete(_): import hd_kaiju_v3 as K; return K.dessiner().image()
def rogne(im): return im.crop(im.getbbox())


def planche():
    with ProcessPoolExecutor(3, max_tasks_per_child=1) as ex:
        f = [ex.submit(g, 0) for g in (zord, ancien, bete)]; (zo, pts, nb), va, kj = [q.result() for q in f]
    a = np.asarray(zo); nc = len(np.unique(a[a[..., 3] > 0][:, :3], axis=0)); bb = zo.getbbox(); z, va, kj, le = rogne(zo), rogne(va), rogne(kj), leon()
    LE, HT = 420, 150; gw, gh = z.width * 3, z.height * 3; sol = HT + gh; xa = 30 + LE + gw + LE + 40; L = xa + va.width * 3 + 40
    y2 = sol + 130; h2 = max(z.height, kj.height) * 2; sol2 = y2 + h2; y3 = sol2 + 110; ZW = 5; H = y3 + 176 * 5 + 70
    P = Image.new('RGB', (L, H), FOND); d = ImageDraw.Draw(P)
    d.text((30, 18), 'Chapitre 10 — SWAG FRISBEE ZORD v2 : le super-robot, poussé plus loin', font=police(50), fill=ENCRE)
    d.text((30, 84), 'Repos ×3, mêmes pixels que les autres (%d couleurs). En orange : quel allié fait quelle grande partie. En blanc : les petits détails.' % nc, font=police(28, False), fill=GRIS)
    gx, gy = 30 + LE, HT; g = grand(z, 3); P.paste(g, (gx, gy), g)
    Q = {n: (gx + (p[0] - bb[0]) * 3 + 1, gy + (p[1] - bb[1]) * 3 + 1) for n, p in pts.items()}; o = sorted(Q, key=lambda n: Q[n][0])
    for cote, ns in (('g', o[:len(o) // 2]), ('d', o[len(o) // 2:])):
        ns = sorted(ns, key=lambda n: Q[n][1]); pas = 96; ys = [max(Q[n][1] - 24, HT + 10) for n in ns]
        for i in range(1, len(ys)): ys[i] = max(ys[i], ys[i - 1] + pas)
        if ys[-1] + 76 > sol:
            ys[-1] = sol - 76
            for i in range(len(ys) - 2, -1, -1): ys[i] = min(ys[i], ys[i + 1] - pas)
        for n, y in zip(ns, ys):
            X, Y = Q[n]; f1, f2 = police(32), police(23, False); x0 = 30 if cote == 'g' else gx + gw + 30
            d.text((x0, y), n, font=f1, fill=OR_ if n in GRANDS else ENCRE); d.text((x0, y + 39), GRANDS.get(n) or PETITS[n], font=f2, fill=GRIS); q = x0 + d.textlength(n, font=f1) + 10 if cote == 'g' else x0 - 8
            d.line([(q, y + 20), (X, Y)], fill=(226, 218, 194), width=1); d.ellipse([X - 5, Y - 5, X + 5, Y + 5], outline=(255, 244, 210), width=2)
    g = grand(va, 3); P.paste(g, (xa, sol - g.height), g); d.text((xa, HT + 10), "AVANT : le A, à la même échelle", font=police(36), fill=GRIS)
    d.line([(30, sol), (L - 30, sol)], fill=(96, 104, 96), width=2)
    # face-à-face
    d.text((30, y2 - 70), 'Le face-à-face ×2, avec Léon', font=police(36), fill=OR_); x = 30
    for im in (le, z, kj.transpose(Image.FLIP_LEFT_RIGHT)): g = grand(im, 2); P.paste(g, (x, sol2 - g.height), g); x += g.width + (60 if im is le else 110)
    d.line([(30, sol2), (x - 80, sol2)], fill=(96, 104, 96), width=2)
    x += 20; d.text((x, y2 - 70), 'Contrôle en gris, réduit à 25 % (×3, puis taille réelle)', font=police(30), fill=GRIS); y = y2
    for t, im in (('v2', z), ('avant (A)', va), ('kaiju', kj)):
        b = fondu(im).convert('L'); q = b.resize((b.width // 4, b.height // 4), Image.BOX); q3 = grand(q, 3); P.paste(q3.convert('RGB'), (x, y)); P.paste(q.convert('RGB'), (x + q3.width + 24, y + q3.height - q.height)); d.text((x, y + q3.height + 6), t, font=police(26), fill=OR_)
        if t == 'v2': x += q3.width + q.width + 90
        else: y += q3.height + 70
    # gros plans
    x = 30
    for t, (cx, cy) in GROS:
        w = (L - 60 - 3 * 40) // 4 // 5; r = (cx - w // 2, cy - 88, cx - w // 2 + w, cy + 88); P.paste(grand(fondu(zo, FONCE).crop(r).convert('RGB'), 5), (x, y3)); d.text((x, y3 + 176 * 5 + 12), t + ' ×5', font=police(32), fill=OR_); x += w * 5 + 40
    P.save(os.path.join(ICI, 'apercus_zord_v2.png')); print(P.size, nc, 'couleurs', bb, zo.size); print({k: v for k, v in sorted(nb.items(), key=lambda t: t[1])})


GROS = (('la tête', (478, 222)), ('le visage du torse', (490, 352)), ("l'épaule-cloche et le beffroi", (320, 372)), ("l'aile et le disque", (322, 176)))
if __name__ == '__main__': planche()
