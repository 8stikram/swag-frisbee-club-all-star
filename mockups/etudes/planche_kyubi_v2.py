# -*- coding: utf-8 -*-
# Avant / après du renard écorché, à l'échelle de Léon et de Kyubi-Smasher.
import os, sys, importlib
from concurrent.futures import ProcessPoolExecutor
ICI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, ICI)
from PIL import Image, ImageDraw
from planche_mega_lapin import img, perso, f


def bete(v):
    d = importlib.import_module('hd_kyubi_ultime_' + v).dessin(); return img(d['rows'], d['pal']), d['origine'], len(d['pal'])


if __name__ == '__main__':
    K = 3; vs = ('a', 'v2')
    with ProcessPoolExecutor(4) as ex:
        FB = [ex.submit(bete, v) for v in vs]; FP = [ex.submit(perso, n) for n in ('leon_ombres_c', 'kyubi_smasher_c')]; B = [x.result() for x in FB]; P = [x.result() for x in FP]
    W = 24 + sum(p.width * K + 24 for _, p in P) + sum(b[0].width for b in B) * K; H = max((b[1][1] + 200) for b in B) * K + 190
    im = Image.new('RGB', (W, H), (52, 58, 66)); d = ImageDraw.Draw(im); d.text((24, 16), 'KYUBI-SMASHER, forme ultime — avant / après', font=f(34), fill=(240, 240, 240))
    sol = H - 120; d.line((20, sol, W - 20, sol), fill=(84, 92, 104), width=2); x = 24
    for (n, p), t in zip(P, ('Léon', 'Kyubi-Smasher')):
        g = p.resize((p.width * K, p.height * K), 0); im.paste(g, (x, sol - g.height), g); d.text((x, sol + 24), t, font=f(20), fill=(200, 200, 200)); x += g.width + 24
    for (g, o, n), t in zip(B, ('AVANT (A)', 'APRÈS')):
        g = g.resize((g.width * K, g.height * K), 0); im.paste(g, (x, sol - (o[1] + 200) * K), g); d.text((x + o[0] * K, sol + 40), t, font=f(34), fill=(255, 170, 70)); x += g.width
    im.save(sys.argv[1] if len(sys.argv) > 1 else os.path.join(ICI, 'apercus_kyubi_v2.png')); B[1][0].resize((B[1][0].width * 3, B[1][0].height * 3), 0).save(sys.argv[2]) if len(sys.argv) > 2 else None; print(im.size, [b[2] for b in B])
