# -*- coding: utf-8 -*-
# La planche de GIGA-FLOWSER (ch. 10) : les 3 propositions (hd_giga_flowser_a /
# _b / _c, géant 176 x 220) au repos x3, à côté du Flowser normal, de Léon et du
# capitaine (x3, mêmes pixels), et un gros plan de la tête x6.
#   python planche_giga_flowser.py  -> apercus_giga_flowser.png
import os, sys, importlib
from PIL import Image, ImageDraw, ImageFont

ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ICI)
import hd_anim as A

FOND, TXT, OR_, GRIS = (58, 64, 56), (230, 230, 230), (255, 200, 90), (200, 200, 200)
K1, K2 = 3, 6
PROPS = [('hd_giga_flowser_a', 'A · « Le Roi noirci » — Giga Bowser d’abord : voûté, carapace à pointes, cornes géantes, '
          'mâchoire de monstre ; tube de nuque, queue et aura psy de Mewtwo', (92, -12, 176, 96)),
         ('hd_giga_flowser_b', 'B · « L’Ascendant » — Méga-Mewtwo Y d’abord : élancé, longue crête de nuque, sphères psy ; '
          'carapace, cornes et clous de Bowser', (84, -4, 140, 70)),
         ('hd_giga_flowser_c', 'C · « La Bête d’ombre » — la forme noire à quatre pattes : bête-tortue, brasier psy noir, '
          'tête au ras du sol', (124, 70, 200, 156))]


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


ECHELLE = [(perso('flowser_rc'), 'Flowser'), (perso('leon'), 'Léon'), (perso('dark_ganondara_h_ombres_c'), 'le capitaine')]
lignes = []
for mod, titre, tc in PROPS:
    d = importlib.import_module(mod).dessin()
    k = img(d['rows'], d['pal'])
    ox, oy = d['origine']
    tete = k.crop((ox + tc[0], oy + tc[1], ox + tc[2], oy + tc[3]))
    b = k.getbbox()
    lignes.append((titre, k.crop(b), (ox - b[0], oy - b[1]), tete, len(d['pal'])))

LE = sum(p.width * K1 + 12 for p, _ in ECHELLE)
L = 24 + LE + 30 + max(l[1].width for l in lignes) * K1 + 40 + max(l[3].width for l in lignes) * K2 + 24
Hs = []
for _, k, (ox, oy), t, _ in lignes:
    Hs.append(40 + max((oy + 220) * K1, t.height * K2 + 40) + 40)
H = 70 + sum(Hs)
im = Image.new('RGB', (L, H), FOND)
d = ImageDraw.Draw(im)
d.text((24, 16), 'Chapitre 10 — GIGA-FLOWSER : 3 propositions (géant 176 x 220, repos x3 ; Flowser, Léon et le '
                 'capitaine pour l’échelle ; tête x6)', font=police(22), fill=TXT)
y = 70
for (titre, k, (ox, oy), tete, n), h in zip(lignes, Hs):
    d.text((24, y + 4), titre + '   (%d couleurs)' % n, font=police(19), fill=OR_)
    sol = y + 40 + (oy + 220) * K1
    x = 24
    for p, nom in ECHELLE:
        gp = grand(p, K1)
        im.paste(gp, (x, sol - gp.height), gp)
        d.text((x + 6, sol + 4), nom, font=police(15), fill=GRIS)
        x += gp.width + 12
    x += 30
    g = grand(k, K1)
    im.paste(g, (x, sol - (oy + 220) * K1), g)
    x += g.width + 40
    gt = grand(tete, K2)
    bg = Image.new('RGB', gt.size, (40, 44, 40)); bg.paste(gt, (0, 0), gt)
    im.paste(bg, (x, y + 40))
    d.text((x, y + 44 + gt.height), 'la tête (x6)', font=police(15), fill=GRIS)
    y += h
out = os.path.join(ICI, 'apercus_giga_flowser.png')
im.save(out)
print('planche :', out, im.size)
