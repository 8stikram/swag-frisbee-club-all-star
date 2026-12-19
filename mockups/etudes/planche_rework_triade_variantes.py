# -*- coding: utf-8 -*-
# La planche des VARIANTES de la Triade en reprise C (19/12/2026) : le repos
# ×4 de chaque tenue, posée sur les fiches _rc validées (alberto, marco, edouard).
#   python planche_rework_triade_variantes.py  -> apercus_rework_triade_variantes.png
import os, sys
from PIL import Image, ImageDraw
ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ICI)
os.chdir(ICI)
import hd_anim as A
from planche_ch9_remingo import police, FOND, ENCRE

OR_ = (255, 200, 90)
LIGNES = [('Alberto', ['alberto_beau', 'alberto_targon']),
          ('Marco', ['marco_targon', 'marco_soude', 'marco_final']),
          ('Édouard', ['edouard_bave', 'edouard_os', 'edouard_poulet'])]
K = 4


def hx(h): h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def img(rows, pal):
    col = {k: hx(v) for k, v in pal.items()}
    im = Image.new('RGBA', (len(rows[0]), len(rows)), (0, 0, 0, 0)); px = im.load()
    for y, r in enumerate(rows):
        for x, ch in enumerate(r):
            if ch != '.' and ch in col: px[x, y] = col[ch] + (255,)
    return im


rendus = []
for perso, ids in LIGNES:
    ligne = []
    for i in ids:
        A.utiliser(i + '_rc')
        _, pal, image = A.rig()
        im = img(image, pal)
        ligne.append((i, im.resize((im.width * K, im.height * K), Image.NEAREST)))
    rendus.append((perso, ligne))
w = max(g.width for _, l in rendus for _, g in l)
h = max(g.height for _, l in rendus for _, g in l)
W = 24 + 3 * (w + 24)
out = Image.new('RGB', (W, 64 + len(rendus) * (h + 70)), FOND)
d = ImageDraw.Draw(out)
d.text((24, 16), 'La Triade, variantes en reprise C (repos ×4)', font=police(28), fill=ENCRE)
y = 64
for perso, ligne in rendus:
    d.text((24, y), perso, font=police(20), fill=OR_)
    x = 24
    for i, g in ligne:
        out.paste(g, (x, y + 28), g)
        d.text((x, y + 30 + h), i, font=police(16, False), fill=ENCRE)
        x += w + 24
    y += h + 70
chemin = os.path.join(ICI, 'apercus_rework_triade_variantes.png')
out.save(chemin)
print('planche :', chemin, out.size)
