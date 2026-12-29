# -*- coding: utf-8 -*-
# Avant / après de l'archange, à l'échelle, sur un fond de nuit polaire.
import os, sys, time
ICI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, ICI)
from concurrent.futures import ProcessPoolExecutor
from PIL import Image, ImageDraw
from planche_mega_lapin import img, perso, f


def fait(n):
    import importlib
    m = importlib.import_module(n); d = m.dessin(); return img(d['rows'], d['pal']), d['origine'], len(d['pal'])


if __name__ == '__main__':
    K = 3
    with ProcessPoolExecutor(3) as ex:
        A, B = ex.map(fait, ('hd_jingle_ultime_c', 'hd_jingle_ultime_v2')); P = list(ex.map(perso, ('leon_ombres_c', 'jingle_c')))
    x0 = 420; W = x0 + (A[0].width + B[0].width) * K + 20; sol = 70 + (B[1][1] + 200) * K; im = Image.new('RGB', (W, sol + 150), (40, 48, 74)); d = ImageDraw.Draw(im)
    d.text((24, 16), 'JINGLE, forme ultime : l’archange du carillon, retravaillé', font=f(34), fill=(240, 240, 240)); d.line((20, sol, W - 20, sol), fill=(74, 84, 116), width=2); x = 24
    for (n, p), t in zip(P, ('Léon', 'Jingle')):
        g = p.resize((p.width * K, p.height * K), 0); im.paste(g, (x, sol - g.height), g); d.text((x, sol + 24), t, font=f(20), fill=(200, 200, 200)); x += g.width + 24
    x = x0
    for (g, o, n), t in ((A, 'AVANT'), (B, 'APRÈS')):
        g = g.resize((g.width * K, g.height * K), 0); im.paste(g, (x, sol - (o[1] + 200) * K), g); d.text((x + (o[0] + 80) * K, sol + 50), t, font=f(34), fill=(255, 205, 90)); x += g.width
    im.save(os.path.join(ICI, 'apercus_jingle_v2.png')); print(im.size, B[2])
    im.crop((x - B[0].width * K, 60, x, sol + 20)).save(sys.argv[1])
