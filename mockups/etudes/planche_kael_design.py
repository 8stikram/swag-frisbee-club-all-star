# -*- coding: utf-8 -*-
# La planche du design de KAEL UMBRA (chapitre 10) : les trois propositions
# (hd_kael_a / _b / _c, grille 96 x 120 comme le capitaine), chacune au repos
# x4 avec ses armes, à côté du capitaine (forme normale), de Léon et de
# Luminae (x4, pour l'échelle : mêmes pixels), plus un gros plan de la tête x8.
#   python planche_kael_design.py  -> apercus_kael_design.png
import os, sys, importlib
from PIL import Image, ImageDraw, ImageFont

ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ICI)
import hd_anim as A

FOND, TXT, OR_ = (58, 64, 56), (230, 230, 230), (255, 200, 90)
PROPS = [('hd_kael_a', 'A · « Le Monolithe » — Rick Owens : colonne drapée gris tourterelle sur cuir, bottes à semelle os, feu violet'),
         ('hd_kael_b', 'B · « Le Tailleur des ruines » — Balenciaga : épaules géantes, cuir, pantalon flaque, griffe dorée, feu rouge'),
         ('hd_kael_c', 'C · « L’Alien couture » — Matières Fécales : corset, épaules en pointe, cornes fondues, sabots, feu noir')]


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


cap, leon, lumi = perso('dark_ganondara_h_ombres_c'), perso('leon'), perso('luminae_rc')
ECHELLE = [(cap, 'le capitaine'), (leon, 'Léon'), (lumi, 'Luminae')]
K1, K2 = 4, 8
lignes = []
for mod, titre in PROPS:
    if not os.path.exists(os.path.join(ICI, mod + '.py')): continue
    M = importlib.import_module(mod)
    d = M.dessin()
    k = img(d['rows'], d['pal'])
    ox, oy = d['origine']
    tete = k.crop((ox + 24, oy - 12, ox + 74, oy + 42))
    lignes.append((titre, k, (ox, oy), tete, len(d['pal'])))

LE = sum(p.width * K1 + 10 for p, _ in ECHELLE)
L = 24 + LE + 30 + max(l[1].width for l in lignes) * K1 + 40 + 50 * K2 + 24
# par ligne : la hauteur au-dessus du sol et en dessous
DESSUS = [max((l[2][1] + 120) * K1, cap.height * K1) for l in lignes]
DESSOUS = [max(0, (l[1].height - l[2][1] - 120) * K1) for l in lignes]
Hs = [40 + max(a + b + 26, 54 * K2 + 30) + 30 for a, b in zip(DESSUS, DESSOUS)]
im = Image.new('RGB', (L, 90 + sum(Hs)), FOND)
d = ImageDraw.Draw(im)
d.text((24, 16), 'Chapitre 10 — KAEL UMBRA, le méchant final : 3 propositions de design, grille 96 x 120 comme le '
                 'capitaine (repos x4 avec ses armes ; le capitaine, Léon et Luminae pour l’échelle ; tête x8)',
       font=police(26), fill=TXT)
d.text((24, 52), 'Roi déchu, savant, ancien champion de frisbee, père de Luminae. Couronne fondue, longs cheveux '
                 'd’argent, griffe et pièces d’armure, sabre très long qui brûle, bouclier-disque, aura violette collée au corps.',
       font=police(18), fill=(200, 200, 200))
y = 90
for (titre, k, (ox, oy), tete, npal), h, dessus in zip(lignes, Hs, DESSUS):
    d.text((24, y), titre + '   (%d couleurs)' % npal, font=police(22), fill=OR_)
    sol = y + 40 + dessus
    x = 24
    for p, nom in ECHELLE:
        gp = grand(p, K1)
        im.paste(gp, (x, sol - gp.height), gp)
        d.text((x + 8, sol + 6), nom, font=police(16), fill=(200, 200, 200))
        x += gp.width + 10
    x += 30
    g = grand(k, K1)
    im.paste(g, (x, sol - (oy + 120) * K1), g)
    d.text((x + (ox + 30) * K1, sol + 6), 'Kael (96 x 120)', font=police(16), fill=OR_)
    x += g.width + 40
    gt = grand(tete, K2)
    fond = Image.new('RGB', gt.size, (46, 50, 44)); im.paste(fond, (x, y + 40))
    im.paste(gt, (x, y + 40), gt)
    d.text((x, y + 44 + gt.height), 'la tête (x8)', font=police(16), fill=(200, 200, 200))
    y += h
chemin = os.path.join(ICI, 'apercus_kael_design.png')
im.save(chemin)
print('planche :', chemin, im.size)
