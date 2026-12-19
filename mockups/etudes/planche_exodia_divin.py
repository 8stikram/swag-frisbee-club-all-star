# -*- coding: utf-8 -*-
# La planche d'EXODIA DRAGON SUPRÊME, VERSION DIVINE (19/12/2026) : avant
# (hd_anim_monstre_exodia_rc, 128x160) | après (hd_anim_monstre_exodia_div,
# 176x220), à la même échelle (pixels de même taille, ×4), puis la marche, le
# lancer et le dash de l'après (×3).
#   python planche_exodia_divin.py  -> apercus_exodia_divin.png
import os, sys
from PIL import Image, ImageDraw
ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ICI)
os.chdir(ICI)
import hd_anim as A
from planche_ch9_remingo import police, FOND, ENCRE


def hx(h): h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def img(rows, pal):
    col = {k: hx(v) for k, v in pal.items()}
    im = Image.new('RGBA', (len(rows[0]), len(rows)), (0, 0, 0, 0)); px = im.load()
    for y, r in enumerate(rows):
        for x, ch in enumerate(r):
            if ch != '.' and ch in col: px[x, y] = col[ch] + (255,)
    return im


def grand(im, k): return im.resize((im.width * k, im.height * k), Image.NEAREST)


def repos(nom):
    A.utiliser(nom)
    _, pal, rows = A.charger()[:3]
    return img(rows, pal)


avant = repos('monstre_exodia_rc')
apres = repos('monstre_exodia_div')
M = A.P
_, pal, _ = A.rig()
mvt = []
for lab, a, t in (('marche', 'course', .25), ('marche', 'course', .75), ('lancer', 'lancer', .3), ('dash', 'dash', .45)):
    im = img(A.image_b(a, M.ANIMS[a], t), pal)
    mvt.append((lab, im.crop(im.getbbox())))

h = apres.height * 4
W = 24 + avant.width * 4 + 40 + apres.width * 4 + 60 + sum(im.width * 3 + 30 for _, im in mvt) + 20
out = Image.new('RGB', (W, h + 130), FOND)
d = ImageDraw.Draw(out)
d.text((24, 16), 'Exodia Dragon Suprême, version divine : avant | après (même échelle ×4), puis marche, marche, lancer, dash ×3',
       font=police(26), fill=ENCRE)
y, x = 70, 24
for lab, im in (('avant (128 x 160)', avant), ('après (176 x 220)', apres)):
    g = grand(im, 4)
    out.paste(g, (x, y + h - g.height), g)
    d.text((x, y + h + 8), lab, font=police(17, False), fill=ENCRE)
    x += g.width + 40
x += 20
for lab, im in mvt:
    g = grand(im, 3)
    out.paste(g, (x, y + h - g.height), g)
    d.text((x, y + h + 8), lab, font=police(17, False), fill=ENCRE)
    x += g.width + 30
out.save('apercus_exodia_divin.png')
print('planche :', os.path.abspath('apercus_exodia_divin.png'), out.size)
