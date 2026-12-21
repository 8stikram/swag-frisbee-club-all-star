# -*- coding: utf-8 -*-
# La planche de GIGA-FLOWSER V1 retravaillée (19/12) : avant (hd_giga_flowser_v1)
# et après (hd_giga_flowser_v3) au repos x3, à côté du capitaine ultime ; puis
# la carapace et la crête en feu de l'après en gros plan x5.
#   python planche_giga_flowser_v3.py  -> apercus_giga_flowser_v3.png
import os, sys, importlib
from PIL import Image, ImageDraw, ImageFont

ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ICI)
import hd_anim as A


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

FOND, TXT, OR_, GRIS = (58, 64, 56), (232, 232, 232), (255, 200, 90), (200, 200, 200)
K1, K2, SOL = 3, 5, 240

cap = perso('dark_ganondara_ultime')
fl = perso('flowser_rc')
V = {}
for mod in ('hd_giga_flowser_v1', 'hd_giga_flowser_v3'):
    d = importlib.import_module(mod).dessin()
    V[mod] = (img(d['rows'], d['pal']), d['origine'], len(d['pal']))
apres, (ox, oy), n3 = V['hd_giga_flowser_v3']
carap = apres.crop((ox - 6, oy + 14, ox + 136, oy + 206))
crete = apres.crop((ox + 76, oy - 30, ox + 214, oy + 108))

hs = max(cap.height, V['hd_giga_flowser_v1'][0].height) * K1
L = 24 + fl.width * K1 + 16 + cap.width * K1 + 24 + 2 * (V['hd_giga_flowser_v1'][0].width * K1 + 20) + 24
L = max(L, 24 + carap.width * K2 + 40 + crete.width * K2 + 24)
H = 100 + hs + 60 + max(carap.height, crete.height) * K2 + 60
im = Image.new('RGB', (L, H), FOND)
d = ImageDraw.Draw(im)
d.text((24, 14), 'Chapitre 10 — GIGA-FLOWSER, la V1 retravaillée : avant | après (repos x3, à côté de Flowser et du '
                 'capitaine ultime), puis la carapace et la crête en feu x5', font=police(24), fill=TXT)
d.text((24, 48), 'Carapace en dôme à grosses plaques (rainures, liserés, stries, éraflures, fissures), rebord d’os en '
                 'volume, pointes dans leurs bagues ; flammes en vraies langues (bord sombre, cœur clair, braises) ; '
                 'mâchoire de Giga Bowser qui part sous le crâne, carapace qui remonte sur l’épaule, tube de nuque collé au cou, queue annelée à pointe, lunettes fêlées gardées.',
       font=police(16), fill=GRIS)
sol = 100 + hs
x = 24
for p, nom in ((fl, 'Flowser'), (cap, 'le capitaine ultime')):
    g = grand(p, K1); im.paste(g, (x, sol - g.height), g)
    d.text((x + 4, sol + 8), nom, font=police(15), fill=GRIS)
    x += g.width + 16
x += 8
for mod, nom in (('hd_giga_flowser_v1', 'AVANT (la V1 choisie)'), ('hd_giga_flowser_v3', 'APRÈS')):
    k, (ox_, oy_), n = V[mod]
    g = grand(k, K1); im.paste(g, (x, sol - (oy_ + SOL) * K1), g)
    d.text((x + 60, sol + 8), '%s  (%d couleurs)' % (nom, n), font=police(17), fill=OR_)
    x += g.width + 20
d.line([(24, sol), (L - 24, sol)], fill=(90, 96, 88), width=2)
y = sol + 50
x = 24
for zz, nom in ((carap, 'la carapace x5'), (crete, 'la crête en feu et la tête x5')):
    g = grand(zz, K2)
    bg = Image.new('RGB', g.size, (40, 44, 40)); bg.paste(g, (0, 0), g)
    im.paste(bg, (x, y))
    d.text((x, y + g.height + 8), nom, font=police(16), fill=OR_)
    x += g.width + 40
out = os.path.join(ICI, 'apercus_giga_flowser_v3.png')
im.save(out)
print('planche :', out, im.size)
