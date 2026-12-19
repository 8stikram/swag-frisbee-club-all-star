# -*- coding: utf-8 -*-
# La planche des 3 COUPES + BARBES proposées pour Kaibagrid (19/12/2026) :
# pour chaque coupe, le perso entier au repos ×5 et un gros plan de la tête ×12,
# avec la coupe actuelle en tête pour comparer. Fiches :
# hd_anim_kaibagrid_rocketmonster_rc_a/_b/_c.py (dessin : hd_kaiba_coupes.py).
#   python planche_kaiba_coupes.py  -> apercus_kaiba_coupes.png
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

FICHES = [('kaibagrid_rocketmonster_rc', 'Actuelle'),
          ('kaibagrid_rocketmonster_rc_a', 'A : « duelliste » + collier fin'),
          ('kaibagrid_rocketmonster_rc_b', 'B : « en pointes » + barbe de 3 jours'),
          ('kaibagrid_rocketmonster_rc_c', 'C : « rideau » + bouc taillé')]
TETE = (40, 0, 76, 40)          # la tête dans le 96x120

cols = []
for nom, titre in FICHES:
    im = repos(nom)
    cols.append((titre, grand(im, 5), grand(im.crop(TETE), 12)))
W = sum(max(c[1].width, c[2].width) for c in cols) + 60 * len(cols) + 40
H = 90 + max(c[1].height for c in cols) + 40 + max(c[2].height for c in cols) + 60
out = Image.new('RGB', (W, H), FOND)
d = ImageDraw.Draw(out)
d.text((24, 16), 'Kaibagrid : 3 coupes de cheveux + barbes (repos ×5, tête ×12)', font=police(28), fill=ENCRE)
x = 30
for titre, corps, tete in cols:
    w = max(corps.width, tete.width)
    d.text((x, 60), titre, font=police(22), fill=(255, 200, 90))
    y = 100
    out.paste(corps, (x + (w - corps.width) // 2, y), corps)
    y += corps.height + 30
    out.paste(tete, (x + (w - tete.width) // 2, y), tete)
    x += w + 60
out.save('apercus_kaiba_coupes.png')
print('planche :', os.path.abspath('apercus_kaiba_coupes.png'), out.size)
