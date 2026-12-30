# -*- coding: utf-8 -*-
# Le Pneu-omb : avant (proposition A) / après (poli), à la même échelle.
import os, sys, importlib
ICI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, ICI)
from concurrent.futures import ProcessPoolExecutor
from PIL import Image, ImageDraw
from planche_mega_lapin import img, perso, f


def bete(n): d = importlib.import_module(n).dessin(); return img(d['rows'], d['pal']), d['origine'], len(d['pal'])


if __name__ == '__main__':
    K = 3
    with ProcessPoolExecutor(3) as ex: A, B, P = ex.submit(bete, 'hd_usoprat_ultime_a'), ex.submit(bete, 'hd_usoprat_ultime_v2'), ex.submit(perso, 'leon_ombres_c'); A, B, P = A.result(), B.result(), P.result()[1]
    sol = (B[1][1] + 200) * K + 60; im = Image.new('RGB', (P.width * K + (A[0].width + B[0].width) * K + 80, sol + 90), (52, 58, 66)); d = ImageDraw.Draw(im); d.text((24, 16), 'BOMB-USOPRAT, le Pneu-omb : avant / après', font=f(34), fill=(240, 240, 240)); d.line((20, sol, im.width - 20, sol), fill=(84, 92, 104), width=2)
    q = P.resize((P.width * K, P.height * K), 0); im.paste(q, (24, sol - q.height), q); x = q.width + 40
    for (g, o, n), t in ((A, 'AVANT'), (B, 'APRÈS')): G = g.resize((g.width * K, g.height * K), 0); im.paste(G, (x, sol - (o[1] + 200) * K), G); d.text((x + o[0] * K - 60, sol + 24), t, font=f(30), fill=(255, 208, 80)); x += G.width
    im.save(sys.argv[1] if len(sys.argv) > 1 else os.path.join(ICI, 'apercus_usoprat_v2.png')); print(im.size, A[2], B[2])
