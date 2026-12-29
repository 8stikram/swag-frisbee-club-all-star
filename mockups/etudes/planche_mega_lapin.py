# -*- coding: utf-8 -*-
# La planche des 3 méga-lapins, à l'échelle de Léon et du Lapin-Roi.
import os, sys, importlib
from concurrent.futures import ProcessPoolExecutor
ICI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, ICI)
from PIL import Image, ImageDraw, ImageFont


def img(rows, pal):
    col = {k: tuple(int(v.lstrip('#')[i:i + 2], 16) for i in (0, 2, 4)) + (255,) for k, v in pal.items()}
    im = Image.new('RGBA', (len(rows[0]), len(rows))); px = im.load()
    for y, r in enumerate(rows):
        for x, c in enumerate(r):
            if c in col: px[x, y] = col[c]
    return im


def bete(v):
    m = importlib.import_module('hd_mega_lapin_' + v); d = m.dessin()
    return v, m.NOM, img(d['rows'], d['pal']), d['origine'], len(d['pal'])


def perso(n):
    import hd_anim as A
    A.utiliser(n); _, pal, image = A.rig()
    im = img(image, pal); return n, im.crop(im.getbbox())


def f(n): return ImageFont.truetype('arialbd.ttf', n)


if __name__ == '__main__':
    K = 3
    with ProcessPoolExecutor(3) as ex:
        B = list(ex.map(bete, 'abc')); P = list(ex.map(perso, ('leon_ombres_c', 'lapinroi_c')))
    TXT = {'a': 'Marche sur les poings. Couronne qui brille dans le ventre.', 'b': 'Plus qu’une bouche. La couronne lui sert de mâchoire.',
           'c': 'Maigre, il bondit. La couronne ressort en épines d’or.'}
    w = B[0][2].width * K; h = B[0][2].height * K; x0 = 460
    im = Image.new('RGB', (x0 + 3 * w + 20, h + 190), (58, 64, 56)); d = ImageDraw.Draw(im)
    d.text((24, 16), 'Transformation du Lapin-Roi : le MÉGA-LAPIN CRÉTIN — 3 propositions', font=f(34), fill=(240, 240, 240))
    sol = 60 + (64 + 200) * K; d.line((20, sol, im.width - 20, sol), fill=(92, 100, 88), width=2)
    x = 24
    for n, p in P:
        g = p.resize((p.width * K, p.height * K), 0); im.paste(g, (x, sol - g.height), g)
        d.text((x, sol + 24), 'Léon' if 'leon' in n else 'Lapin-Roi', font=f(20), fill=(200, 200, 200)); x += g.width + 24
    for i, (v, nom, g, o, n) in enumerate(B):
        g = g.resize((g.width * K, g.height * K), 0); im.paste(g, (x0 + i * w, sol - (o[1] + 200) * K), g)
        d.text((x0 + i * w + 70, sol + 50), nom, font=f(30), fill=(255, 205, 90)); d.text((x0 + i * w + 70, sol + 90), TXT[v], font=f(20), fill=(220, 220, 220))
    im.save(os.path.join(ICI, 'apercus_mega_lapin.png')); print(im.size, [b[4] for b in B])
