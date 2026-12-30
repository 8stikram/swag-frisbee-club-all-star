# -*- coding: utf-8 -*-
# La planche des 3 formes ultimes, à l’échelle de Léon et de Bomb-Usoprat.
import os, sys, importlib
from concurrent.futures import ProcessPoolExecutor
ICI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, ICI)
from PIL import Image, ImageDraw
from planche_mega_lapin import img, perso, f


def bete(v):
    m = importlib.import_module('hd_usoprat_ultime_' + v); d = m.dessin()
    return v, m.NOM, img(d['rows'], d['pal']), d['origine'], len(d['pal'])


if __name__ == '__main__':
    K = 3; NB = ('leon_ombres_c', 'bomb_usoprat_rc'); quoi = sys.argv[2] if len(sys.argv) > 2 else 'abc'
    with ProcessPoolExecutor(5) as ex:
        FB = [ex.submit(bete, v) for v in quoi]; FP = [ex.submit(perso, n) for n in NB]; B = [x.result() for x in FB]; P = [x.result() for x in FP]
    TXT = {'a': "Il EST le pneu. Le moyeu est une bombe avec son visage. Il roule pour de vrai.", 'b': "Une bombe géante debout, le pneu à pointes en ceinture, deux gros gants.",
           'c': "Son torse géant planté dans le pneu, une fronde immense chargée d'un Bob-omb."}
    haut = max(b[3][1] for b in B); h = max(b[2].height for b in B) * K; X = [0];
    for b in B: X.append(X[-1] + b[2].width * K)
    x0 = 24 + sum(p.width * K + 24 for _, p in P)
    im = Image.new('RGB', (x0 + X[-1] + 20, h + 190), (52, 58, 66)); d = ImageDraw.Draw(im)
    d.text((24, 16), 'BOMB-USOPRAT, forme ultime — 3 propositions', font=f(34), fill=(240, 240, 240))
    sol = 60 + (haut + 200) * K; d.line((20, sol, im.width - 20, sol), fill=(84, 92, 104), width=2); x = 24
    for (n, p), t in zip(P, ('Léon', 'Usoprat')):
        g = p.resize((p.width * K, p.height * K), 0); im.paste(g, (x, sol - g.height), g); d.text((x, sol + 24), t, font=f(20), fill=(200, 200, 200)); x += g.width + 24
    for i, (v, nom, g, o, n) in enumerate(B):
        g = g.resize((g.width * K, g.height * K), 0); im.paste(g, (x0 + X[i], sol - (o[1] + 200) * K), g)
        d.text((x0 + X[i] + 240, sol + 50), nom, font=f(30), fill=(255, 208, 80)); d.text((x0 + X[i] + 240, sol + 90), TXT[v], font=f(20), fill=(220, 220, 220))
    im.save(sys.argv[1] if len(sys.argv) > 1 else os.path.join(ICI, 'apercus_usoprat_ultime.png')); print(im.size, [b[4] for b in B], [b[3] for b in B])
