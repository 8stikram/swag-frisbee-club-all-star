# -*- coding: utf-8 -*-
# La planche v3 du TEST D'OMBRES (19/12/2026) : le capitaine C, mèches devant
# (façon anime, qui sortent de sous le bord du chapeau) et crinière calée sous
# le chapeau. Tête ×6 avant | après, puis repos, marche, lancer, dash ×3.
#   python planche_test_ombres_v3.py  -> apercus_test_ombres_v3.png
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
apres = M.rendu('normale')
# l'avant : sans les mèches devant, avec l'ancienne masse de crinière
_mech, _crin = M.MECHES_DEVANT, M.CRIN
M.MECHES_DEVANT = []
M.CRIN = _crin[:-3] + [(16.2, 40.0), (18.2, 28.0), (20.4, 18.0), (23.0, 12.0)]
avant = M.rendu('normale')
M.MECHES_DEVANT, M.CRIN = _mech, _crin

TETE = (14, 0, 86, 50)
_, pal, _ = A.rig()
poses = [('repos', A.charger()[2], A.charger()[1])]
for lab, a, t in (('marche', 'course', .25), ('marche', 'course', .75), ('lancer', 'lancer', .5),
                  ('dash', 'dash', .3), ('dash', 'dash', .6)):
    poses.append((lab, A.image_b(a, M.ANIMS[a], t), pal))

out = Image.new('RGB', (4000, 1100), FOND)
d = ImageDraw.Draw(out)
d.text((24, 16), 'Capitaine C v3 : mèches devant (sortent de sous le chapeau) · crinière calée sous le bord',
       font=police(28), fill=ENCRE)
y = 70
d.text((24, y), 'tête ×6 : avant | après', font=police(22), fill=(255, 200, 90))
x = 24
for lab, r in (('avant', avant), ('après', apres)):
    g = grand(img(r['rows'], r['pal']).crop(TETE), 6)
    out.paste(g, (x, y + 40), g)
    d.text((x, y + 48 + g.height), lab, font=police(17, False), fill=ENCRE)
    x += g.width + 40
y += 40 + 50 * 6 + 60
d.text((24, y), 'repos, marche, lancer, dash ×3 (les mèches suivent la tête)', font=police(22), fill=(255, 200, 90))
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
out = out.crop((0, 0, max(x, 24 + 2 * (72 * 6 + 40)) + 20, y))
chemin = os.path.join(ICI, 'apercus_test_ombres_v3.png')
out.save(chemin)
print('planche :', chemin, out.size)
