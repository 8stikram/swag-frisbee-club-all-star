# -*- coding: utf-8 -*-
# Le robot-renne mélangé : à l'échelle, avec le nom de chaque perso de la fusion là où il se voit.
import os, sys
ICI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, ICI)
from concurrent.futures import ProcessPoolExecutor
from PIL import Image, ImageDraw
from planche_mega_lapin import img, perso, f


def bete():
    import hd_doc_ultime_v2 as m; d = m.dessin(); return img(d['rows'], d['pal']), d['origine'], len(d['pal'])


if __name__ == '__main__':
    K = 3
    with ProcessPoolExecutor(3) as ex: B = ex.submit(bete); P = [ex.submit(perso, n) for n in ('leon_ombres_c', 'dr_marieggbouler_rc')]; (g, o, n) = B.result(); P = [p.result()[1] for p in P]
    x0 = 24 + sum(p.width * K + 24 for p in P) + 60; im = Image.new('RGB', (x0 + g.width * K + 560, (o[1] + 200) * K + 150), (52, 58, 66)); d = ImageDraw.Draw(im); d.text((24, 16), 'DR MARIEGGBOULER, robot-renne : le mélange', font=f(34), fill=(240, 240, 240))
    sol = (o[1] + 200) * K + 60; d.line((20, sol, im.width - 20, sol), fill=(84, 92, 104), width=2); x = 24
    for p, t in zip(P, ('Léon', 'Le docteur')): q = p.resize((p.width * K, p.height * K), 0); im.paste(q, (x, sol - q.height), q); d.text((x, sol + 24), t, font=f(20), fill=(200, 200, 200)); x += q.width + 24
    G = g.resize((g.width * K, g.height * K), 0); im.paste(G, (x0, sol - (o[1] + 200) * K), G); U = lambda u, v: (x0 + (u + o[0]) * K, sol + (v - 200) * K); X = x0 + g.width * K + 10
    for (u, v), y, t, s, c in (((98, -146), 130, 'CHOPPER', 'chapeau rose à croix, bois, nez bleu', (255, 140, 192)), ((140, -52), 420, 'EGGMAN', "moustache, lunettes, œuf rouge", (247, 156, 56)), ((94, 18), 660, 'DR MARIO', 'blouse, cravate, stéthoscope, pilules', (124, 200, 250)), ((88, 44), 900, 'DOCTEUR MABOUL', 'le patient à trous, les pinces au fil', (255, 224, 80))):
        a = U(u, v); d.line((*a, X - 14, y + 20), fill=c, width=3); d.ellipse((a[0] - 7, a[1] - 7, a[0] + 7, a[1] + 7), fill=c); d.text((X, y), t, font=f(36), fill=c); d.text((X, y + 46), s, font=f(22), fill=(225, 225, 225))
    im.save(sys.argv[1] if len(sys.argv) > 1 else os.path.join(ICI, 'apercus_doc_v2.png')); G.save(sys.argv[2]) if len(sys.argv) > 2 else None; print(im.size, n)
