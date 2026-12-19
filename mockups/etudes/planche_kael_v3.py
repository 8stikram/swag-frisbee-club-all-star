# -*- coding: utf-8 -*-
# La planche de KAEL UMBRA v3 (chapitre 10) : le mélange A + C. Ses deux
# formes (base : bas du C + haut du A ; torse nu : le C complet), au repos x4
# avec le sabre brandi droit, à côté du capitaine (forme normale), de Léon et
# de Luminae (x4, mêmes pixels), puis les deux visages au choix (V1, V2) x10.
#   python planche_kael_v3.py  -> apercus_kael_v3.png
import os, sys
from PIL import Image, ImageDraw, ImageFont

ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ICI)
import hd_anim as A
import hd_kael_v3 as K
import hd_kael_v3_base as KB

FOND, TXT, OR_, GRIS = (58, 64, 56), (230, 230, 230), (255, 200, 90), (200, 200, 200)
K1, K2 = 4, 10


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


def kael(f, v):
    d = f(v)
    im = img(d['rows'], d['pal'])
    ox, oy = d['origine']
    b = im.getbbox()                      # on rogne le vide de la toile (l'origine suit)
    return im.crop(b), (ox - b[0], oy - b[1]), len(d['pal'])


ECHELLE = [(perso('dark_ganondara_h_ombres_c'), 'le capitaine'), (perso('leon'), 'Léon'), (perso('luminae_rc'), 'Luminae')]
CHOIX = KB.VISAGE
FORMES = [kael(K.dessin_base, CHOIX) + (('forme de base', 'bas du C, haut du A'),),
          kael(K.dessin_torse, CHOIX) + (('torse nu', 'le C complet, avant la transformation'),)]
TETES = []
for v in (1, 3):
    im, (ox, oy), _ = kael(K.dessin_torse, v)
    TETES.append(im.crop((ox + 29, oy - 1, ox + 63, oy + 37)))
LARG_T = TETES[0].width * K2

LE = sum(p.width * K1 + 12 for p, _ in ECHELLE)
LK = sum(f[0].width * K1 + 20 for f in FORMES)
L = max(24 + LE + 30 + LK + 60, 1880)
oy_max = max(f[1][1] for f in FORMES)
DESSUS = (oy_max + 120) * K1
DESSOUS = max((f[0].height - f[1][1] - 120) * K1 for f in FORMES)
H1 = 110 + DESSUS + DESSOUS + 60
HT = TETES[0].height * K2
H = H1 + 50 + HT + 90
im = Image.new('RGB', (L, H), FOND)
d = ImageDraw.Draw(im)
d.text((24, 16), 'Chapitre 10 — KAEL UMBRA v3 : le mélange A + C (grille 96 x 120 comme le capitaine ; repos x4 ; '
                 'le capitaine, Léon et Luminae pour l’échelle)', font=police(26), fill=TXT)
d.text((24, 52), 'Sabre très long brandi droit (flammes noires au cœur pâle), bouclier-disque et griffe d’argent à '
                 'l’autre bras, couronne d’argent fondue, aura violette. Visage posé : V1 corrigé (plus viril).',
       font=police(17), fill=GRIS)
sol = 110 + DESSUS
x = 24
for p, nom in ECHELLE:
    gp = grand(p, K1)
    im.paste(gp, (x, sol - gp.height), gp)
    d.text((x + 8, sol + 8), nom, font=police(16), fill=GRIS)
    x += gp.width + 12
x += 30
for (k, (ox, oy), n, titre) in FORMES:
    g = grand(k, K1)
    im.paste(g, (x, sol - (oy + 120) * K1), g)
    d.text((x, sol + 8), 'Kael · %s' % titre[0], font=police(17), fill=OR_)
    d.text((x, sol + 30), '%s · %d couleurs' % (titre[1], n), font=police(14), fill=GRIS)
    x += g.width + 20
y = H1 + 20
d.text((24, y), 'Le visage V1, avant et après la correction (x10) — menton large et carré, mâchoire marquée, '
                'cou plus épais, sourcils épais et droits, moins de cils, joues creuses',
       font=police(20), fill=TXT)
x = 24
for v, t in zip((1, 3), TETES):
    g = grand(t, K2)
    bg = Image.new('RGB', g.size, (40, 44, 40)); bg.paste(g, (0, 0), g)
    im.paste(bg, (x, y + 40))
    nom = {1: ['V1 « le prince froid » (avant)', 'menton en pointe, longs cils qui filent,', 'sourcils fins'],
           3: ['V1 corrigé (après)', 'menton large et carré, angle de mâchoire net,', 'cou épais, sourcils épais et droits']}[v]
    if v == CHOIX: nom[0] += '  ← posé sur les deux formes'
    for i, t_ in enumerate(nom):
        d.text((x, y + 48 + g.height + i * 20), t_, font=police(15 if i else 17), fill=OR_ if v == CHOIX else GRIS)
    x += g.width + 40
out = os.path.join(ICI, 'apercus_kael_v3.png')
im.save(out)
print('planche :', out, im.size)
