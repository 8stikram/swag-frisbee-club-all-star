# -*- coding: utf-8 -*-
# La planche de GIGA-FLOWSER, refait à zéro (19/12) : V1 « plus Bowser » et
# V2 « plus Mewtwo X » (hd_giga_flowser_v1 / _v2, moteur hd_giga_sculpt),
# au repos x3 à côté de Flowser, Léon et du capitaine ULTIME (mêmes pixels),
# puis le torse et la tête de chacune en gros plan x5.
#   python planche_giga_flowser_v2.py  -> apercus_giga_flowser_v2.png
import os, sys, importlib
from PIL import Image, ImageDraw, ImageFont

ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ICI)
import hd_anim as A

FOND, TXT, OR_, GRIS = (58, 64, 56), (232, 232, 232), (255, 200, 90), (200, 200, 200)
K1, K2 = 3, 5
SOL = 240


def police(n):
    for f in ('arialbd.ttf', 'arial.ttf', 'DejaVuSans-Bold.ttf'):
        try: return ImageFont.truetype(f, n)
        except OSError: pass
    return ImageFont.load_default()


def img(rows, pal):
    col = {k: tuple(int(v.lstrip('#')[i:i + 2], 16) for i in (0, 2, 4)) for k, v in pal.items()}
    im = Image.new('RGBA', (len(rows[0]), len(rows)), (0, 0, 0, 0)); px = im.load()
    for y, r in enumerate(rows):
        for x, ch in enumerate(r):
            if ch != '.' and ch in col: px[x, y] = col[ch] + (255,)
    return im


def grand(im, k): return im.resize((im.width * k, im.height * k), Image.NEAREST)


def perso(nom):
    A.utiliser(nom)
    _, pal, image = A.rig()
    return img(image, pal)


ECHELLE = [(perso('flowser_rc'), 'Flowser (64 × 80)'), (perso('leon'), 'Léon'),
           (perso('dark_ganondara_ultime'), 'le capitaine ultime (192 × 240)')]
VERS = []
for mod, titre in (('hd_giga_flowser_v1', 'V1 · plus Bowser (Giga Bowser de Brawl d’abord)'),
                   ('hd_giga_flowser_v2', 'V2 · plus Mewtwo X (épaules, avant-bras, jambes et queue de Mewtwo)')):
    d = importlib.import_module(mod).dessin()
    k = img(d['rows'], d['pal'])
    ox, oy = d['origine']
    gros = k.crop((ox + 80, oy - 20, ox + 236, oy + 150))       # le torse et la tête
    VERS.append((titre, k, oy + SOL, gros, len(d['pal'])))

haut_sol = max(max(p.height for p, _ in ECHELLE), max(v[2] for v in VERS)) * K1
L = 24 + sum(p.width * K1 + 16 for p, _ in ECHELLE) + sum(v[1].width * K1 + 10 for v in VERS) + 24
L = max(L, 24 + sum(v[3].width * K2 + 40 for v in VERS))
H = 110 + haut_sol + 60 + max(v[3].height for v in VERS) * K2 + 70
im = Image.new('RGB', (L, H), FOND)
d = ImageDraw.Draw(im)
d.text((24, 14), 'Chapitre 10 — GIGA-FLOWSER, refait à zéro : 2 versions (perso 192 × 240, repos x3 ; '
                 'Flowser, Léon et le capitaine ultime pour comparer ; torse et tête x5)', font=police(24), fill=TXT)
d.text((24, 50), 'Giga Bowser (Brawl) × Méga-Mewtwo X/Y × Mewtwo Obscur, et toujours Flowser : la crête rouge (en feu), '
                 'le collier clouté, les lunettes cassées. Muscles sculptés en volumes, une lumière en haut à gauche, '
                 'ombres portées, pas d’aplat tramé.', font=police(16), fill=GRIS)
sol = 110 + haut_sol
x = 24
for p, nom in ECHELLE:
    g = grand(p, K1); im.paste(g, (x, sol - g.height), g)
    d.text((x + 4, sol + 8), nom, font=police(15), fill=GRIS)
    x += g.width + 16
for titre, k, s_, gros, n in VERS:
    g = grand(k, K1); im.paste(g, (x, sol - s_ * K1), g)
    d.text((x + 40, sol + 8), titre.split(' (')[0] + '  (%d couleurs)' % n, font=police(16), fill=OR_)
    x += g.width + 10
d.line([(24, sol), (L - 24, sol)], fill=(90, 96, 88), width=2)
y = sol + 60
x = 24
for titre, k, s_, gros, n in VERS:
    g = grand(gros, K2)
    bg = Image.new('RGB', g.size, (40, 44, 40)); bg.paste(g, (0, 0), g)
    im.paste(bg, (x, y))
    d.text((x, y + g.height + 8), titre + ' — torse et tête x5', font=police(16), fill=OR_)
    x += g.width + 40
out = os.path.join(ICI, 'apercus_giga_flowser_v2.png')
im.save(out)
print('planche :', out, im.size)
