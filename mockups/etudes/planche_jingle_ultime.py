# -*- coding: utf-8 -*-
# La planche des 3 Jingle ultimes, à l'échelle de Léon, Jingle et du capitaine ultime.
import os, sys, importlib
from concurrent.futures import ProcessPoolExecutor
ICI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, ICI)
from PIL import Image, ImageDraw
from planche_mega_lapin import img, perso, f


def bete(v):
    m = importlib.import_module('hd_jingle_ultime_' + v); d = m.dessin()
    return v, m.NOM, img(d['rows'], d['pal']), d['origine'], len(d['pal'])


if __name__ == '__main__':
    K = 3; NB = ('leon_ombres_c', 'jingle_c', 'dark_ganondara_ultime')
    with ProcessPoolExecutor(3) as ex:
        B = list(ex.map(bete, 'abc')); P = list(ex.map(perso, NB))
    TXT = {'a': 'Moitié Noël de légende, moitié chaîne noire. Un fléau-cloche.', 'b': 'La cloche a tout avalé. Gueule de bronze, deux poings.',
           'c': 'Il vole. Ailes de chaînes, deux sucres d’orge en lames.'}
    w, h = B[0][2].width * K, B[0][2].height * K; x0 = 24 + sum(p.width * K + 24 for _, p in P)
    im = Image.new('RGB', (x0 + 3 * w + 20, h + 190), (58, 64, 56)); d = ImageDraw.Draw(im)
    d.text((24, 16), 'JINGLE BELLS, forme ultime — 3 propositions', font=f(34), fill=(240, 240, 240))
    sol = 60 + (B[0][3][1] + 200) * K; d.line((20, sol, im.width - 20, sol), fill=(92, 100, 88), width=2); x = 24
    for (n, p), t in zip(P, ('Léon', 'Jingle', 'Capitaine ultime')):
        g = p.resize((p.width * K, p.height * K), 0); im.paste(g, (x, sol - g.height), g)
        d.text((x, sol + 24), t, font=f(20), fill=(200, 200, 200)); x += g.width + 24
    for i, (v, nom, g, o, n) in enumerate(B):
        g = g.resize((g.width * K, g.height * K), 0); im.paste(g, (x0 + i * w, sol - (o[1] + 200) * K), g)
        d.text((x0 + i * w + 120, sol + 50), nom, font=f(30), fill=(255, 205, 90)); d.text((x0 + i * w + 120, sol + 90), TXT[v], font=f(20), fill=(220, 220, 220))
    im.save(os.path.join(ICI, 'apercus_jingle_ultime.png')); print(im.size, [b[4] for b in B])
