# -*- coding: utf-8 -*-
# La v2 de Duolinguo ultime, à côté de la première version.
import os, sys, importlib
ICI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, ICI)
from concurrent.futures import ProcessPoolExecutor
from PIL import Image, ImageDraw
from planche_mega_lapin import img, f


def un(m): M = importlib.import_module(m); d = M.dessin(); return img(d['rows'], d['pal']), d['origine'], len(d['pal'])


if __name__ == '__main__':
    K = 4
    with ProcessPoolExecutor(2) as ex: R = list(ex.map(un, ('hd_duolinguo_ultime_c', 'hd_duolinguo_ultime_v2')))
    W = sum(r[0].width for r in R) * K + 60; h = max(r[0].height for r in R) * K; im = Image.new('RGB', (W, h + 90), (52, 58, 66)); d = ImageDraw.Draw(im); x = 20
    for (g, o, n), t in zip(R, ('AVANT', 'APRÈS')):
        g = g.resize((g.width * K, g.height * K), 0); im.paste(g, (x, 70), g); d.text((x + 20, 20), t, font=f(40), fill=(150, 230, 90)); x += g.width + 20
    im.save(sys.argv[1]); print(im.size, [r[1:] for r in R])
