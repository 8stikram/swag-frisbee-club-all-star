# -*- coding: utf-8 -*-
# Petite planche : Mata avant | ancienne coupe redessinée en C (×5), repos et marche.
import os, sys
os.chdir(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, os.getcwd())
from PIL import Image, ImageDraw, ImageFont
F = ImageFont.truetype('arial.ttf', 22); F2 = ImageFont.truetype('arial.ttf', 17)
import hd_anim as A


def hx(h): h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def img(rows, pal, k):
    im = Image.new('RGBA', (len(rows[0]), len(rows)), (0, 0, 0, 0)); px = im.load()
    for y, r in enumerate(rows):
        for x, ch in enumerate(r):
            if ch != '.': px[x, y] = hx(pal[ch]) + (255,)
    im = im.crop(im.getbbox())
    return im.resize((im.width * k, im.height * k), Image.NEAREST)


vues = []
for nom, titre in (('mata', 'avant'), ('mata_rc', 'ancienne coupe, en C')):
    A.utiliser(nom); pieces, pal, image = A.rig()
    vues.append((titre, img(image, pal, 5)))
    if nom == 'mata_rc':
        for t in (.25, .75):
            vues.append(('marche', img(A.image_b('course', A.P.ANIMS['course'], t), pal, 5)))
W = sum(v[1].width for v in vues) + 30 * (len(vues) + 1); H = max(v[1].height for v in vues) + 80
o = Image.new('RGB', (W, H), (58, 66, 58)); d = ImageDraw.Draw(o); x = 30
d.text((30, 8), "Mata : l'ancienne coupe reprise en qualité C (avant | après ×5, marche)", fill=(255, 210, 120), font=F)
for titre, im in vues:
    o.paste(im, (x, 44 + (H - 80 - im.height)), im); d.text((x, H - 28), titre, fill=(220, 220, 220), font=F2); x += im.width + 30
o.save('apercus_mata_coupe.png'); print('planche :', os.path.abspath('apercus_mata_coupe.png'), o.size)
