# -*- coding: utf-8 -*-
# La planche de LUMINAE v2 (19/12/2026) : avant | après au repos ×5, le gros
# plan de la tête ×10 (avant, après), puis marche et dash de l'après ×3.
#   python planche_rework_luminae_v2.py  -> apercus_rework_luminae_v2.png
import os, sys
from PIL import Image, ImageDraw
ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ICI)
os.chdir(ICI)
import importlib
import hd_anim as A
from planche_ch9_remingo import police, FOND, ENCRE, GRIS

OR_ = (255, 200, 90)
TETE = (18, 4, 46, 32)


def hx(h): h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def img(rows, pal):
    col = {k: hx(v) for k, v in pal.items()}
    im = Image.new('RGBA', (len(rows[0]), len(rows)), (0, 0, 0, 0)); px = im.load()
    for y, r in enumerate(rows):
        for x, ch in enumerate(r):
            if ch != '.' and ch in col: px[x, y] = col[ch] + (255,)
    return im


def grand(im, k): return im.resize((im.width * k, im.height * k), Image.NEAREST)


d0 = importlib.import_module('hd_anim_luminae').dessin()
avant = img(d0['rows'], d0['pal'])
A.utiliser('luminae_rc')
M = A.P
_, pal, image = A.rig()
apres = img(image, pal)
poses = []
for lab, a, t in (('marche', 'course', .25), ('marche', 'course', .75), ('dash', 'dash', .3)):
    im = img(A.image_b(a, M.ANIMS[a], t), pal)
    poses.append((lab, im.crop(im.getbbox())))

blocs = [('avant ×5', grand(avant, 5)), ('après ×5', grand(apres, 5)),
         ('tête avant ×10', grand(avant.crop(TETE), 10)), ('tête après ×10', grand(apres.crop(TETE), 10))]
blocs += [(lab + ' ×3', grand(im, 3)) for lab, im in poses]
H = max(g.height for _, g in blocs)
W = 24 + sum(g.width + 30 for _, g in blocs)
out = Image.new('RGB', (W, H + 110), FOND)
d = ImageDraw.Draw(out)
d.text((24, 16), 'Luminae v2 (visage redessiné, lisibilité) : avant | après', font=police(28), fill=ENCRE)
x = 24
for lab, g in blocs:
    fond = Image.new('RGB', g.size, (58, 66, 58)) if 'tête' in lab else None
    if fond: out.paste(fond, (x, 64 + H - g.height))
    out.paste(g, (x, 64 + H - g.height), g)
    d.text((x, 64 + H + 6), lab, font=police(16, False), fill=OR_ if 'après' in lab else ENCRE)
    x += g.width + 30
chemin = os.path.join(ICI, 'apercus_rework_luminae_v2.png')
out.save(chemin)
print('planche :', chemin, out.size)
