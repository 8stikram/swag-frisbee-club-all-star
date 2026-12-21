# -*- coding: utf-8 -*-
# apercus_kaiju_anim.gif : les 6 animations du kaiju ×2, rejouées depuis les
# FICHIERS DU JEU (rejouer_geant.mjs lit geant.js, kaiju.js et kaiju.png).
import os, json, subprocess, tempfile
import numpy as np
from PIL import Image, ImageDraw
from planche_ch9_remingo import police, FOND
ICI = os.path.dirname(os.path.abspath(__file__)); raw = os.path.join(tempfile.gettempdir(), 'kaiju_anim.raw')
j = json.loads(subprocess.run(['node', os.path.join(ICI, 'rejouer_geant.mjs'), raw], capture_output=True, text=True, check=True).stdout)
assert not j['coupe'], 'des pixels sortent de la toile'
A = np.fromfile(raw, np.uint8).reshape(-1, j['h'], j['l'], 4); os.remove(raw)
al = A[..., 3] > 0; ys, xs = np.nonzero(al.any((0, 2)))[0], np.nonzero(al.any((0, 1)))[0]; HAUT = 26
y0, y1, x0, x1 = ys[0] - HAUT, ys[-1] + 9, xs[0] - 8, xs[-1] + 9
c = (A[..., 0].astype(np.uint32) << 16) | (A[..., 1].astype(np.uint32) << 8) | A[..., 2]; c[~al] = (FOND[0] << 16) | (FOND[1] << 8) | FOND[2]
u, inv = np.unique(c[:, y0:y1, x0:x1], return_inverse=True); I = inv.reshape(-1, y1 - y0, x1 - x0).astype(np.uint8); assert len(u) < 250
pal = sum(([int(v >> 16), int(v >> 8 & 255), int(v & 255)] for v in u), []) + [255, 200, 90]; oc = len(u); pal += [0] * (768 - len(pal))
NOMS = dict(attente='attente', pas='pas', rugissement='rugissement', souffle='souffle (le rayon sera un effet à part)', coup='coup de crocodile', touche='touché')
F, k, avant = [], 0, None                                  # d'une image à l'autre, seuls les pixels changés sont écrits
for n, a in j['anims'].items():
    L = list(range(k, k + a['n'])); k += a['n']
    t = Image.new('1', (I.shape[2] * 2, HAUT * 2)); ImageDraw.Draw(t).text((14, 8), NOMS[n], font=police(26), fill=1); t = np.asarray(t)
    for i in (L * 2 if a['boucle'] else [L[0]] * 2 + L + [L[-1]] * 3):
        g = I[i].repeat(2, 0).repeat(2, 1); g[:HAUT * 2][t] = oc
        ecrit = g if avant is None else np.where(g == avant, 254, g).astype(np.uint8); avant = g.copy(); g = ecrit
        im = Image.fromarray(g, 'P'); im.putpalette(pal); F.append(im)
s = os.path.join(ICI, 'apercus_kaiju_anim.gif'); F[0].save(s, save_all=True, append_images=F[1:], duration=80, loop=0, disposal=1, transparency=254, optimize=False)
print(s, F[0].size, len(F), 'images', os.path.getsize(s) // 1024, 'Ko')
