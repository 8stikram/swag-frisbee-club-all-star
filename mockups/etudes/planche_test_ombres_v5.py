# -*- coding: utf-8 -*-
# La planche v5 du TEST D'OMBRES (19/12/2026) : le capitaine C, la LONGUE
# crinière en dents de scie qui tombe derrière lui jusqu'à la taille (d'après le
# dessin de l'utilisateur). Tête et buste ×6 v4 | v5, puis repos, marche,
# lancer, dash ×3. La v4 est relue dans sa copie figée (scratchpad/ombres).
#   python planche_test_ombres_v5.py  -> apercus_test_ombres_v5.png
import os, sys
from PIL import Image, ImageDraw
ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ICI)
os.chdir(ICI)
import hd_anim as A
from planche_ch9_remingo import police, FOND, ENCRE, GRIS

ID = 'dark_ganondara_h_ombres_c'


def hx(h): h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def img(rows, pal):
    col = {k: hx(v) for k, v in pal.items()}
    im = Image.new('RGBA', (len(rows[0]), len(rows)), (0, 0, 0, 0)); px = im.load()
    for y, r in enumerate(rows):
        for x, ch in enumerate(r):
            if ch != '.' and ch in col: px[x, y] = col[ch] + (255,)
    return im


def grand(im, k): return im.resize((im.width * k, im.height * k), Image.NEAREST)


A.utiliser(ID)
M = A.P
v5 = M.rendu('normale')
import importlib.util
_sp = importlib.util.spec_from_file_location(
    'capC_v4_fige2', r'C:\Users\Nono\AppData\Local\Temp\claude\s\905048556115\scratchpad\ombres\capC_v4_fige2.py')
V4 = importlib.util.module_from_spec(_sp); sys.modules['capC_v4_fige2'] = V4; _sp.loader.exec_module(V4)
v4 = V4.rendu('normale')

TETE = (4, 0, 86, 92)
_, pal, _ = A.rig()
poses = [('repos', A.charger()[2], A.charger()[1])]
for lab, a, t in (('marche', 'course', .25), ('marche', 'course', .75), ('lancer', 'lancer', .5),
                  ('dash', 'dash', .3), ('dash', 'dash', .6)):
    poses.append((lab, A.image_b(a, M.ANIMS[a], t), pal))

out = Image.new('RGB', (4000, 1400), FOND)
d = ImageDraw.Draw(out)
d.text((24, 16), 'Capitaine C v5 : longue crinière en dents de scie qui tombe derrière lui, jusqu\'à la taille',
       font=police(28), fill=ENCRE)
y = 70
d.text((24, y), 'tête et buste ×6 : v4 | v5', font=police(22), fill=(255, 200, 90))
x = 24
for lab, r in (('v4', v4), ('v5', v5)):
    g = grand(img(r['rows'], r['pal']).crop(TETE), 6)
    out.paste(g, (x, y + 40), g)
    d.text((x, y + 48 + g.height), lab, font=police(17, False), fill=ENCRE)
    x += g.width + 40
y += 40 + 92 * 6 + 60
d.text((24, y), 'v5 : repos, marche, lancer, dash ×3 (le haut reste sous le chapeau, le bas ondule)', font=police(22), fill=(255, 200, 90))
x = 24
ims = [(lab, img(rows, p)) for lab, rows, p in poses]
ims = [(lab, im.crop(im.getbbox())) for lab, im in ims]
hmax = max(im.height for _, im in ims) * 3
for lab, im in ims:
    g = grand(im, 3)
    out.paste(g, (x, y + 40 + hmax - g.height), g)
    d.text((x, y + 48 + hmax), lab, font=police(17, False), fill=ENCRE)
    x += g.width + 30
y += 40 + hmax + 50
out = out.crop((0, 0, max(x, 24 + 2 * (82 * 6 + 40)) + 20, y))
chemin = os.path.join(ICI, 'apercus_test_ombres_v5.png')
out.save(chemin)
print('planche :', chemin, out.size)
