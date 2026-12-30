# -*- coding: utf-8 -*-
# Torbjario ultime à côté des autres transformations, à la taille du jeu.
import os, sys
ICI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, ICI)
from concurrent.futures import ProcessPoolExecutor
from PIL import Image, ImageDraw
from planche_mega_lapin import img, perso, f
import hd_rendu_cache as RC
T = [('hd_rylo_ultime_v2', ('hd_rylo_ultime',), 'RYLO', .78), ('hd_doc_ultime_v2', ('hd_doc_ultime', 'hd_doc_ultime_a', 'hd_doc_ultime_c'), 'ROBOT-RENNE', .69), ('hd_usoprat_ultime_v2', ('hd_usoprat_ultime',), 'PNEU-OMB', .69), ('hd_torb_ultime_v2', ('hd_torb_ultime',), 'TORBJARIO', .69)]
def un(t): d = RC.rendu(t[0], (), t[1]); return d['rows'], d['pal'], d['origine']
if __name__ == '__main__':
    with ProcessPoolExecutor(4) as ex: D = list(ex.map(un, T))
    G = []
    for (r, p, o), t in zip(D, T): g = img(r, p); b = g.getbbox(); k = t[3] * 1.6; G.append((g.crop(b).resize((int((b[2] - b[0]) * k), int((b[3] - b[1]) * k)), 1), (b[3] - o[1] - 200) * k, t[2]))
    im = Image.new('RGB', (sum(g.width + 40 for g, _, _ in G) + 40, max(g.height for g, _, _ in G) + 150), (52, 58, 66)); d = ImageDraw.Draw(im); sol = im.height - 70; x = 40
    d.line((0, sol, im.width, sol), fill=(84, 92, 104), width=2)
    for g, b, n in G: im.paste(g, (x, int(sol - g.height + b)), g); d.text((x + g.width // 2 - 70, sol + 20), n, font=f(28), fill=(255, 208, 80) if n == 'TORBJARIO' else (210, 210, 210)); x += g.width + 40
    im.save(sys.argv[1]); print(im.size)
